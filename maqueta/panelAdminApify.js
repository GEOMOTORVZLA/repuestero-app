/**
 * Apify del panel admin en la maqueta (mismos flujos y reglas que src/components/CargaApifyAdmin.tsx).
 * Requiere: env.local.js, auth.js, vendor/xlsx.full.min.js y apifyUtils.js.
 */
(function (global) {
  var PAGE = 1000;
  var VERTICAL_AUTO = 'auto';
  var VERTICAL_MOTO = 'moto';
  var TIENDAS_SELECT = 'id,user_id,nombre,nombre_comercial,rif,bloqueado,aprobacion_estado,vertical';

  function U() {
    return global.GeomotorApifyUtils;
  }

  function cfg() {
    return global.GEOMOTOR_SUPABASE || null;
  }

  function base() {
    return String(cfg().url).replace(/\/$/, '');
  }

  function auth() {
    return global.GeomotorAuthMaqueta || null;
  }

  function sesion() {
    var a = auth();
    return a && a.leerSesion ? a.leerSesion() : null;
  }

  function enc(valor) {
    return encodeURIComponent(String(valor));
  }

  /* ---------- Supabase REST ---------- */

  async function tokenVigente() {
    var a = auth();
    if (a && typeof a.asegurarSesion === 'function') {
      var r = await a.asegurarSesion();
      if (r && r.ok && r.access_token) return r.access_token;
    }
    if (a && typeof a.tokenVigente === 'function') {
      var tk = await a.tokenVigente();
      if (tk) return tk;
    }
    var s = sesion();
    return s && s.access_token ? s.access_token : null;
  }

  /** Devuelve { data, error, count } con la misma forma que supabase-js. */
  async function llamar(ruta, opciones) {
    var o = opciones || {};
    var c = cfg();
    if (!c || !c.url || !c.anonKey) {
      return { data: null, count: null, error: { message: 'Falta maqueta/env.local.js. Ejecuta: npm run maqueta:env' } };
    }
    var tk = await tokenVigente();
    if (!tk) {
      return { data: null, count: null, error: { message: 'La sesión no está activa. Entra otra vez como administrador.' } };
    }
    var metodo = o.metodo || 'GET';
    var h = { apikey: c.anonKey, Authorization: 'Bearer ' + tk, Accept: 'application/json' };
    if (o.cuerpo !== undefined) h['Content-Type'] = 'application/json';
    if (o.prefer) h.Prefer = o.prefer;
    var res;
    try {
      res = await fetch(base() + ruta, {
        method: metodo,
        headers: h,
        body: o.cuerpo !== undefined ? JSON.stringify(o.cuerpo) : undefined,
      });
    } catch (e) {
      return { data: null, count: null, error: { message: 'No se pudo conectar con Supabase.' } };
    }
    var texto = metodo === 'HEAD' ? '' : await res.text();
    var data = null;
    try {
      data = texto ? JSON.parse(texto) : null;
    } catch (e) {
      data = texto;
    }
    var count = null;
    var rango = res.headers.get('content-range') || '';
    var m = rango.match(/\/(\d+)$/);
    if (m) count = Number(m[1]);
    if (!res.ok) {
      var err = data && typeof data === 'object' ? data : {};
      return {
        data: data && typeof data === 'object' ? data : null,
        count: count,
        error: {
          message:
            err.message ||
            err.msg ||
            (typeof err.error === 'string' ? err.error : '') ||
            err.error_description ||
            (typeof data === 'string' && data ? data.slice(0, 240) : '') ||
            'Error ' + res.status,
          details: err.details || null,
          hint: err.hint || null,
        },
      };
    }
    return { data: data, count: count, error: null };
  }

  function rpc(nombre, args) {
    return llamar('/rest/v1/rpc/' + nombre, { metodo: 'POST', cuerpo: args || {} });
  }

  function actualizarProductos(filtro, patch) {
    return llamar('/rest/v1/productos?' + filtro, { metodo: 'PATCH', cuerpo: patch, prefer: 'return=minimal' });
  }

  /* ---------- Textos y búsqueda ---------- */

  function etiquetaVendedor(v) {
    return (v.nombre_comercial && String(v.nombre_comercial).trim()) || (v.nombre && String(v.nombre).trim()) || v.id;
  }

  function textoParaBuscar(valor) {
    return String(valor).toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
  }

  /** Cada palabra escrita tiene que aparecer en el nombre comercial o en el nombre. */
  function vendedorCoincide(v, consulta) {
    var palabras = textoParaBuscar(consulta).split(/\s+/).filter(function (p) {
      return p.length > 0;
    });
    if (palabras.length === 0) return true;
    var nombre = textoParaBuscar((v.nombre_comercial || '') + ' ' + (v.nombre || ''));
    return palabras.every(function (palabra) {
      return nombre.indexOf(palabra) >= 0;
    });
  }

  function opcionVendedor(v) {
    var rif = v.rif && String(v.rif).trim();
    return rif ? etiquetaVendedor(v) + ' · ' + rif : etiquetaVendedor(v);
  }

  function normalizarCodigo(raw) {
    return String(raw).trim().toUpperCase().replace(/\s+/g, '-');
  }

  function codigoLibre(baseCodigo, ocupados) {
    var limpio = normalizarCodigo(baseCodigo);
    if (!limpio) return '';
    if (!ocupados.has(limpio)) {
      ocupados.add(limpio);
      return limpio;
    }
    for (var n = 2; n < 1000; n += 1) {
      var sufijo = '-' + n;
      var candidato = limpio.slice(0, Math.max(1, 64 - sufijo.length)) + sufijo;
      if (!ocupados.has(candidato)) {
        ocupados.add(candidato);
        return candidato;
      }
    }
    return limpio;
  }

  function verticalDe(v) {
    return (v.vertical || 'auto') === 'moto' ? 'moto' : 'auto';
  }

  function compararEtiqueta(a, b) {
    return etiquetaVendedor(a).localeCompare(etiquetaVendedor(b), 'es');
  }

  /* ---------- Lecturas y escrituras de catálogo ---------- */

  async function idsProductosTienda(tiendaId) {
    var ids = [];
    var from = 0;
    while (true) {
      var r = await llamar(
        '/rest/v1/productos?select=id&tienda_id=eq.' + enc(tiendaId) + '&offset=' + from + '&limit=' + PAGE
      );
      if (r.error) return { ok: false, error: r.error };
      var batch = Array.isArray(r.data) ? r.data : [];
      for (var i = 0; i < batch.length; i += 1) ids.push(batch[i].id);
      if (batch.length < PAGE) break;
      from += PAGE;
    }
    return { ok: true, ids: ids };
  }

  async function vaciarCatalogoVitrina(tiendaId) {
    var leidos = await idsProductosTienda(tiendaId);
    if (!leidos.ok) return leidos.error.message || 'No se pudo vaciar la vitrina.';
    var ids = leidos.ids;
    for (var i = 0; i < ids.length; i += 400) {
      var r = await rpc('admin_eliminar_productos', { p_producto_ids: ids.slice(i, i + 400) });
      if (r.error) return r.error.message || 'No se pudo vaciar la vitrina.';
    }
    return null;
  }

  async function mapaCodigosTienda(tiendaId) {
    var map = new Map();
    var existentes = [];
    var from = 0;
    while (true) {
      var r = await llamar(
        '/rest/v1/productos?select=id,codigo,nombre&tienda_id=eq.' +
          enc(tiendaId) +
          '&codigo=not.is.null&offset=' +
          from +
          '&limit=' +
          PAGE
      );
      if (r.error) {
        return { ok: false, error: r.error.message || 'No se pudieron leer los códigos de la tienda.' };
      }
      var batch = Array.isArray(r.data) ? r.data : [];
      for (var i = 0; i < batch.length; i += 1) {
        var row = batch[i];
        var codigo = normalizarCodigo(String(row.codigo == null ? '' : row.codigo));
        if (!codigo || map.has(codigo)) continue;
        map.set(codigo, row.id);
        existentes.push({ codigo: codigo, nombre: String(row.nombre == null ? '' : row.nombre) });
      }
      if (batch.length < PAGE) break;
      from += PAGE;
    }
    return { ok: true, map: map, existentes: existentes };
  }

  async function filaVitrina(vertical, select) {
    var r = await llamar(
      '/rest/v1/tiendas?select=' + select + '&rif=eq.' + enc(U().rifVitrina(vertical)) + '&limit=1'
    );
    if (r.error) return { ok: false, error: r.error.message || 'No se pudo leer la vitrina.' };
    return { ok: true, fila: Array.isArray(r.data) && r.data[0] ? r.data[0] : null };
  }

  async function buscarVitrina(vertical) {
    var r = await filaVitrina(vertical, 'id,nombre_comercial,nombre');
    if (!r.ok) return r;
    if (!r.fila || !r.fila.id) return { ok: false, error: 'Esta vertical todavía no tiene vitrina con artículos.' };
    var f = r.fila;
    return {
      ok: true,
      id: f.id,
      nombre: (f.nombre_comercial && String(f.nombre_comercial).trim()) || (f.nombre && String(f.nombre).trim()) || 'la vitrina',
    };
  }

  async function leerVitrina(vertical) {
    var r = await filaVitrina(vertical, 'id,user_id,nombre_comercial,nombre,rif');
    if (!r.ok) return r;
    var f = r.fila;
    if (!f || !f.id || !f.user_id) return { ok: true, vitrina: null };
    if (!U().esTiendaVitrina(f.rif)) return { ok: true, vitrina: null };
    var nombre = (f.nombre_comercial && String(f.nombre_comercial).trim()) || (f.nombre && String(f.nombre).trim()) || '';
    return { ok: true, vitrina: { id: f.id, userId: f.user_id, nombre: nombre } };
  }

  async function contarProductos(tiendaId) {
    return llamar('/rest/v1/productos?select=id&tienda_id=eq.' + enc(tiendaId), {
      metodo: 'HEAD',
      prefer: 'count=exact',
    });
  }

  async function listarProductosVitrina(tiendaId) {
    var filas = [];
    var from = 0;
    while (true) {
      var r = await llamar(
        '/rest/v1/productos?select=id,imagen_url,imagenes_extra&tienda_id=eq.' +
          enc(tiendaId) +
          '&offset=' +
          from +
          '&limit=' +
          PAGE
      );
      if (r.error) return { ok: false, error: r.error.message || 'No se pudo leer el catálogo de la vitrina.' };
      var batch = Array.isArray(r.data) ? r.data : [];
      filas.push.apply(filas, batch);
      if (batch.length < PAGE) break;
      from += PAGE;
    }
    return { ok: true, filas: filas };
  }

  function pathsFotoVitrina(productoId, urls) {
    var paths = new Set();
    urls.forEach(function (url) {
      var path = U().pathStorageDesdeUrlPublicaProducto(url);
      if (!path || path.indexOf(productoId + '/') !== 0) return;
      paths.add(path);
      var thumb = U().pathStorageMiniaturaDesdePath(path);
      if (thumb) paths.add(thumb);
    });
    return Array.from(paths);
  }

  async function borrarFotosVitrina(filas) {
    var paths = new Set();
    filas.forEach(function (fila) {
      pathsFotoVitrina(fila.id, U().urlsFotosProducto(fila)).forEach(function (p) {
        paths.add(p);
      });
    });
    var cursor = 0;
    var errorLista = '';
    async function leerCarpeta() {
      while (cursor < filas.length) {
        var fila = filas[cursor];
        cursor += 1;
        var r = await llamar('/storage/v1/object/list/productos', {
          metodo: 'POST',
          cuerpo: { prefix: fila.id, limit: 100, offset: 0, sortBy: { column: 'name', order: 'asc' } },
        });
        if (r.error) {
          errorLista = r.error.message || 'No se pudieron revisar las fotos.';
          return;
        }
        (Array.isArray(r.data) ? r.data : []).forEach(function (item) {
          if (!item || !item.name) return;
          paths.add(fila.id + '/' + item.name);
        });
      }
    }
    var lectores = Math.max(1, Math.min(6, filas.length));
    var trabajos = [];
    for (var i = 0; i < lectores; i += 1) trabajos.push(leerCarpeta());
    await Promise.all(trabajos);
    if (errorLista) return errorLista;
    var lista = Array.from(paths);
    if (lista.length === 0) return null;
    for (var j = 0; j < lista.length; j += 100) {
      var r = await llamar('/storage/v1/object/productos', {
        metodo: 'DELETE',
        cuerpo: { prefixes: lista.slice(j, j + 100) },
      });
      if (r.error) return r.error.message || 'No se pudieron borrar las fotos.';
    }
    return null;
  }

  function esUrlSupabase(url) {
    return url.indexOf('/storage/v1/object/public/') >= 0;
  }

  async function pool(items, limite, fn) {
    var cursor = 0;
    async function worker() {
      while (cursor < items.length) {
        var idx = cursor;
        cursor += 1;
        await fn(items[idx]);
      }
    }
    var n = Math.max(1, Math.min(limite, items.length));
    var trabajos = [];
    for (var i = 0; i < n; i += 1) trabajos.push(worker());
    await Promise.all(trabajos);
  }

  /** Copia enlaces externos al bucket de productos. Si falla, el producto conserva el enlace original. */
  async function copiarFotosExternasDeProductos(items, onProgreso) {
    var pendientes = items.filter(function (item) {
      return item.urls.some(function (u) {
        return u.trim() && !esUrlSupabase(u.trim());
      });
    });
    var fallos = [];
    var copiadas = 0;
    var hechos = 0;
    await pool(pendientes, 3, async function (item) {
      var r = await llamar('/functions/v1/copiar-foto-externa', {
        metodo: 'POST',
        cuerpo: { producto_id: item.productoId, urls: item.urls.slice(0, 4) },
      });
      var data = r.data && typeof r.data === 'object' ? r.data : null;
      hechos += 1;
      if (onProgreso) onProgreso(hechos, pendientes.length);
      if (r.error || (data && data.ok === false)) {
        fallos.push(
          'Fila ' + item.rowNumber + ': ' + ((data && data.error) || (r.error && r.error.message) || 'no se pudo copiar la foto')
        );
        return;
      }
      var avisos = data && Array.isArray(data.avisos) ? data.avisos : [];
      avisos.forEach(function (aviso) {
        fallos.push('Fila ' + item.rowNumber + ': ' + aviso);
      });
      var externas = item.urls.filter(function (u) {
        return u.trim() && !esUrlSupabase(u.trim());
      }).length;
      copiadas += Math.max(0, externas - avisos.length);
    });
    return { copiadas: copiadas, fallos: fallos };
  }

  /** Vendedores reales para Apify: todas las tiendas menos las vitrinas. */
  async function cargarVendedores() {
    if (!sesion()) return { ok: false, error: 'Inicia sesión como administrador para usar Apify.', vendedores: [] };
    var todos = [];
    var from = 0;
    while (true) {
      var r = await llamar(
        '/rest/v1/tiendas?select=' + TIENDAS_SELECT + '&order=nombre_comercial.asc&offset=' + from + '&limit=' + PAGE
      );
      if (r.error) return { ok: false, error: r.error.message || 'No se pudieron leer los vendedores.', vendedores: [] };
      var batch = Array.isArray(r.data) ? r.data : [];
      todos.push.apply(todos, batch);
      if (batch.length < PAGE) break;
      from += PAGE;
    }
    return {
      ok: true,
      vendedores: todos.filter(function (t) {
        return !U().esTiendaVitrina(t.rif);
      }),
    };
  }

  /* ---------- Estado (equivalente a los useState de producción) ---------- */

  var st = {
    vendedores: [],
    vertical: VERTICAL_AUTO,
    destino: 'vitrina',
    nombreVitrina: '',
    visitaLista: null,
    tiendaId: '',
    archivo: null,
    filas: [],
    filasRef: [],
    resumen: '',
    errores: [],
    mensaje: '',
    estado: 'idle',
    pasoTiendaId: '',
    pasoEstado: 'idle',
    pasoMensaje: '',
    pasoCantidad: 0,
    resetEstado: 'idle',
    resetMensaje: '',
    resetCantidad: 0,
    aviso: '',
  };

  var opts = {};
  var raiz = null;
  var buscadores = {};

  function q(sel) {
    return raiz.querySelector(sel);
  }

  function ocupado() {
    return (
      st.estado === 'preparando' ||
      st.estado === 'subiendo' ||
      st.estado === 'confirmar' ||
      st.pasoEstado === 'contando' ||
      st.pasoEstado === 'pasando' ||
      st.pasoEstado === 'confirmar' ||
      st.resetEstado === 'contando' ||
      st.resetEstado === 'confirmar' ||
      st.resetEstado === 'borrando'
    );
  }

  function vendedoresVertical() {
    return st.vendedores
      .filter(function (v) {
        if (U().esTiendaVitrina(v.rif)) return false;
        if ((v.aprobacion_estado || 'aprobado') !== 'aprobado') return false;
        if (v.bloqueado === true) return false;
        return verticalDe(v) === st.vertical;
      })
      .sort(compararEtiqueta);
  }

  function tiendasParaPaso() {
    return st.vendedores
      .filter(function (v) {
        if (U().esTiendaVitrina(v.rif)) return false;
        if (v.bloqueado === true) return false;
        return verticalDe(v) === st.vertical;
      })
      .sort(compararEtiqueta);
  }

  function vendedorElegido() {
    var lista = vendedoresVertical();
    for (var i = 0; i < lista.length; i += 1) if (lista[i].id === st.tiendaId) return lista[i];
    return null;
  }

  function tiendaPasoElegida() {
    var lista = tiendasParaPaso();
    for (var i = 0; i < lista.length; i += 1) if (lista[i].id === st.pasoTiendaId) return lista[i];
    return null;
  }

  function destinoListo() {
    return st.destino === 'vitrina' ? st.nombreVitrina.trim().length >= 2 : Boolean(vendedorElegido());
  }

  function textoVertical() {
    return st.vertical === VERTICAL_MOTO ? 'motocicleta' : 'automóvil';
  }

  function set(cambios) {
    var antes = st.estado;
    Object.assign(st, cambios);
    pintar();
    if (antes !== 'confirmar' && st.estado === 'confirmar') {
      var caja = q('[data-apify-confirmacion]');
      if (caja && caja.scrollIntoView) caja.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  function limpiarLote() {
    st.filasRef = [];
    st.filas = [];
    st.resumen = '';
    st.errores = [];
  }

  /* ---------- Buscador de vendedor (BuscadorVendedor de producción) ---------- */

  function crearBuscador(caja, config) {
    var input = caja.querySelector('input');
    var ul = caja.querySelector('ul');
    var sinResultados = caja.getAttribute('data-sin-resultados') || 'Sin resultados';
    var b = { texto: '', abierto: false };

    function elegido() {
      var id = config.elegidoId();
      var lista = config.lista();
      for (var i = 0; i < lista.length; i += 1) if (lista[i].id === id) return lista[i];
      return null;
    }

    function pintarLista() {
      var consulta = b.texto.trim();
      if (!b.abierto || !consulta) {
        ul.hidden = true;
        ul.innerHTML = '';
        return;
      }
      var coinciden = config.lista().filter(function (v) {
        return vendedorCoincide(v, consulta);
      });
      var visibles = coinciden.slice(0, 12);
      ul.innerHTML = '';
      if (visibles.length === 0) {
        var vacio = document.createElement('li');
        vacio.className = 'apify-buscador-vacio';
        vacio.textContent = sinResultados;
        ul.appendChild(vacio);
      } else {
        visibles.forEach(function (v) {
          var li = document.createElement('li');
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'apify-buscador-opcion' + (v.id === config.elegidoId() ? ' activa' : '');
          btn.textContent = opcionVendedor(v);
          btn.addEventListener('mousedown', function (e) {
            e.preventDefault();
          });
          btn.addEventListener('click', function () {
            b.abierto = false;
            config.onElegir(v.id);
          });
          li.appendChild(btn);
          ul.appendChild(li);
        });
      }
      if (coinciden.length > visibles.length) {
        var mas = document.createElement('li');
        mas.className = 'apify-buscador-mas';
        mas.textContent = 'Hay más. Escribe otra palabra.';
        ul.appendChild(mas);
      }
      ul.hidden = false;
    }

    function pintarB() {
      input.disabled = ocupado();
      if (!b.abierto) {
        var e = elegido();
        input.value = e ? opcionVendedor(e) : '';
      }
      pintarLista();
    }

    input.addEventListener('focus', function () {
      b.texto = '';
      b.abierto = true;
      input.value = '';
      pintarLista();
    });
    input.addEventListener('blur', function () {
      global.setTimeout(function () {
        b.abierto = false;
        pintarB();
      }, 120);
    });
    input.addEventListener('input', function () {
      var valor = input.value;
      b.texto = valor;
      b.abierto = true;
      var lista = valor.trim()
        ? config.lista().filter(function (v) {
            return vendedorCoincide(v, valor);
          })
        : [];
      var id = config.elegidoId();
      if (lista.length === 1) config.onElegir(lista[0].id);
      else if (
        id &&
        !lista.some(function (v) {
          return v.id === id;
        })
      )
        config.onElegir('');
      else pintarLista();
    });

    return { pintar: pintarB };
  }

  /* ---------- Pintado ---------- */

  function nota(el, texto, tipo) {
    if (!el) return;
    el.hidden = !texto;
    el.textContent = texto || '';
    el.classList.toggle('error', tipo === 'error');
    el.classList.toggle('ok', tipo === 'ok');
  }

  function tipoEstado(estado) {
    return estado === 'error' ? 'error' : estado === 'ok' ? 'ok' : '';
  }

  function pintar() {
    if (!raiz) return;
    var oc = ocupado();
    var vVertical = vendedoresVertical();

    nota(q('[data-apify-aviso]'), st.aviso, 'error');

    var selVertical = q('[data-apify-vertical]');
    selVertical.value = st.vertical;
    selVertical.disabled = oc;
    var selDestino = q('[data-apify-destino]');
    selDestino.value = st.destino;
    selDestino.disabled = oc;

    var inNombre = q('[data-apify-nombre]');
    if (inNombre.value !== st.nombreVitrina) inNombre.value = st.nombreVitrina;
    inNombre.disabled = oc;
    q('[data-apify-campo-nombre]').hidden = st.destino !== 'vitrina';
    q('[data-apify-campo-vendedor]').hidden = st.destino === 'vitrina';
    q('[data-apify-sin-vendedores]').hidden = !(st.destino === 'vendedor' && vVertical.length === 0);

    var inArchivo = q('[data-apify-archivo]');
    inArchivo.disabled = oc;

    var bPreparar = q('[data-apify-preparar]');
    bPreparar.disabled = oc || !st.archivo;
    bPreparar.textContent = st.estado === 'preparando' ? 'Preparando...' : 'Preparar archivo';
    q('[data-apify-descargar]').disabled = oc || st.filas.length === 0;
    var bSubir = q('[data-apify-subir]');
    bSubir.disabled = oc || (!st.archivo && st.filas.length === 0);
    bSubir.textContent = st.destino === 'vitrina' ? 'Subir a la vitrina' : 'Subir a la tienda';
    q('[data-apify-abrir-visor]').hidden = !(st.visitaLista && opts.onAbrirVisor);

    var confirmar = st.estado === 'confirmar' && destinoListo();
    q('[data-apify-confirmacion]').hidden = !confirmar;
    q('[data-apify-confirmacion-texto]').textContent = confirmar ? st.mensaje : '';

    nota(q('[data-apify-mensaje]'), st.mensaje && st.estado !== 'confirmar' ? st.mensaje : '', tipoEstado(st.estado));
    nota(q('[data-apify-resumen]'), st.resumen, 'ok');

    var preview = q('[data-apify-preview]');
    preview.hidden = st.filas.length === 0;
    var tbody = preview.querySelector('tbody');
    tbody.innerHTML = '';
    st.filas.slice(0, 8).forEach(function (fila) {
      var tr = document.createElement('tr');
      [fila.codigo, fila.nombre, fila.categoria, fila.precio + ' ' + fila.moneda].forEach(function (valor) {
        var td = document.createElement('td');
        td.textContent = valor;
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    var mas = q('[data-apify-mas]');
    mas.hidden = st.filas.length <= 8;
    mas.textContent = st.filas.length > 8 ? 'Y ' + (st.filas.length - 8) + ' más en el archivo.' : '';

    var cajaErrores = q('[data-apify-errores]');
    cajaErrores.hidden = st.errores.length === 0;
    var ulErrores = cajaErrores.querySelector('ul');
    ulErrores.innerHTML = '';
    st.errores.forEach(function (error) {
      var li = document.createElement('li');
      li.textContent = error;
      ulErrores.appendChild(li);
    });

    var tiendaPaso = tiendaPasoElegida();
    var bPaso = q('[data-apify-pedir-paso]');
    bPaso.disabled = oc || !st.pasoTiendaId;
    bPaso.textContent =
      st.pasoEstado === 'contando' || st.pasoEstado === 'pasando' ? 'Pasando...' : 'Pasar catálogo a esta tienda';
    q('[data-apify-abrir-tienda]').hidden = !(
      st.pasoEstado === 'ok' &&
      tiendaPaso &&
      tiendaPaso.user_id &&
      opts.onAbrirVisor
    );
    var confirmarPaso = st.pasoEstado === 'confirmar' && Boolean(tiendaPaso);
    q('[data-apify-paso-confirmacion]').hidden = !confirmarPaso;
    q('[data-apify-paso-texto]').textContent = confirmarPaso ? st.pasoMensaje : '';
    q('[data-apify-paso-confirmar]').textContent = 'Sí, pasar ' + st.pasoCantidad + ' artículo(s)';
    nota(
      q('[data-apify-paso-mensaje]'),
      st.pasoMensaje && st.pasoEstado !== 'confirmar' ? st.pasoMensaje : '',
      tipoEstado(st.pasoEstado)
    );

    q('[data-apify-texto-vertical]').textContent = textoVertical();
    var bReset = q('[data-apify-pedir-reset]');
    bReset.disabled = oc;
    bReset.textContent =
      st.resetEstado === 'borrando'
        ? 'Borrando...'
        : st.resetEstado === 'contando'
        ? 'Revisando...'
        : 'Borrar catálogo provisional';
    var confirmarReset = st.resetEstado === 'confirmar';
    q('[data-apify-reset-confirmacion]').hidden = !confirmarReset;
    q('[data-apify-reset-texto]').textContent = confirmarReset ? st.resetMensaje : '';
    q('[data-apify-reset-confirmar]').textContent =
      st.resetCantidad > 0 ? 'Sí, borrar ' + st.resetCantidad + ' artículo(s)' : 'Sí, limpiar la vitrina';
    nota(
      q('[data-apify-reset-mensaje]'),
      st.resetMensaje && st.resetEstado !== 'confirmar' ? st.resetMensaje : '',
      tipoEstado(st.resetEstado)
    );

    Object.keys(buscadores).forEach(function (k) {
      buscadores[k].pintar();
    });
  }

  /* ---------- Flujos (mismos que producción) ---------- */

  async function preparar() {
    if (!st.archivo) return false;
    limpiarLote();
    set({ estado: 'preparando', mensaje: 'Leyendo el archivo de Apify...', errores: [] });
    try {
      var buffer = await st.archivo.arrayBuffer();
      var crudas = U().leerFilasExcelApify(buffer);
      var resultado = U().adaptarFilasApify(crudas, st.vertical);
      if (resultado.filas.length === 0) {
        set({
          errores: resultado.errores.slice(0, 20),
          estado: 'error',
          mensaje:
            resultado.errores[0] ||
            (resultado.omitidasSinFoto > 0
              ? 'Ninguna publicación trae foto (' + resultado.omitidasSinFoto + ' sin foto).'
              : 'No hay publicaciones para preparar.'),
        });
        return false;
      }
      var resuelto = U().resolverCodigosRepetidos(resultado.filas, []);
      var textoClase = U().resumenClasificacionImportacion(
        st.vertical,
        resultado.clasificadosPorNombre,
        resultado.quedaronEnRespaldo
      );
      var extras = [
        textoClase,
        resultado.omitidasSinFoto > 0 ? resultado.omitidasSinFoto + ' sin foto quedaron fuera.' : '',
        resultado.descripcionesRecortadas > 0
          ? resultado.descripcionesRecortadas + ' descripciones se recortaron a 2.000 caracteres.'
          : '',
      ].filter(Boolean);
      set({
        filasRef: resuelto.filas,
        filas: resuelto.filas,
        errores: resultado.errores.slice(0, 20),
        resumen:
          resuelto.filas.length +
          ' artículo(s) listos.' +
          (extras.length ? ' ' + extras.join(' ') : '') +
          (resuelto.resumen ? ' ' + resuelto.resumen : ''),
        estado: 'listo',
        mensaje: '',
      });
      return true;
    } catch (e) {
      set({ estado: 'error', mensaje: 'No se pudo leer el Excel.' });
      return false;
    }
  }

  function descargar() {
    if (st.filas.length === 0) return;
    var XLSX = global.XLSX;
    var hoja = XLSX.utils.aoa_to_sheet([U().columnasExcelApify().slice()].concat(U().filasApifyParaExcel(st.filas)));
    hoja['!cols'] = [
      { wch: 18 },
      { wch: 42 },
      { wch: 28 },
      { wch: 42 },
      { wch: 10 },
      { wch: 8 },
      { wch: 10 },
      { wch: 72 },
    ];
    var libro = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(libro, hoja, 'Productos');
    var vendedor = vendedorElegido();
    var nombre =
      st.destino === 'vitrina' ? st.nombreVitrina.trim() || 'vitrina' : vendedor ? etiquetaVendedor(vendedor) : 'apify';
    var slug = nombre
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40);
    XLSX.writeFile(libro, 'geomotor-' + (slug || 'apify') + '.xlsx', { compression: true });
  }

  async function pedirConfirmacion() {
    if (!destinoListo()) {
      set({ estado: 'error', mensaje: 'Escribe el nombre que verá el vendedor, con al menos 2 letras.' });
      return;
    }
    if (!st.archivo && st.filas.length === 0) {
      set({ estado: 'error', mensaje: 'Elige el Excel de Apify.' });
      return;
    }
    if (st.filas.length === 0) {
      var leido = await preparar();
      if (!leido) return;
    }
    var vendedor = vendedorElegido();
    set({
      estado: 'confirmar',
      mensaje:
        st.destino === 'vitrina'
          ? 'Se reemplaza el catálogo de la vitrina de ' +
            (st.vertical === 'moto' ? 'motocicleta' : 'automóvil') +
            ' y se verá como ' +
            st.nombreVitrina.trim() +
            '. No sale en la web ni en la lista de vendedores. El visor sí lo muestra.'
          : 'Se subirán ' +
            st.filas.length +
            ' artículo(s) a ' +
            etiquetaVendedor(vendedor) +
            '. Quedan publicados en esa tienda.',
    });
  }

  async function subir() {
    var lote = st.filas.length > 0 ? st.filas : st.filasRef;
    var destino = st.destino;
    var vertical = st.vertical;
    var nombreVitrina = st.nombreVitrina.trim();
    var vendedor = vendedorElegido();
    if (!sesion()) {
      set({ estado: 'error', mensaje: 'La sesión no está activa. Entra otra vez como administrador.' });
      return;
    }
    if (!destinoListo()) {
      set({ estado: 'error', mensaje: 'Escribe el nombre que verá el vendedor.' });
      return;
    }
    if (lote.length === 0) {
      set({ estado: 'error', mensaje: 'No se leyó el Excel. Vuelve a pulsarlo.' });
      return;
    }
    var rl = U().permitirAccionCliente('apify-admin', {
      maxIntentos: 12,
      ventanaMs: 10 * 60 * 1000,
      bloqueoMs: 3 * 60 * 1000,
    });
    if (!rl.ok) {
      set({ estado: 'error', mensaje: rl.mensaje });
      return;
    }

    set({ estado: 'subiendo' });
    var tiendaDestinoId = vendedor ? vendedor.id : '';
    var etiquetaDestino = vendedor ? etiquetaVendedor(vendedor) : '';
    var userVisita = '';
    if (destino === 'vitrina') {
      set({ mensaje: 'Preparando la vitrina...' });
      var prep = await rpc('admin_preparar_vitrina', {
        p_vertical: vertical,
        p_nombre_comercial: nombreVitrina,
        p_vaciar: false,
      });
      if (prep.error) {
        var detalle = [prep.error.message, prep.error.details, prep.error.hint].filter(Boolean).join(' ');
        set({
          estado: 'error',
          mensaje:
            detalle.toLowerCase().indexOf('schema cache') >= 0
              ? 'Falta crear la vitrina en Supabase. Ejecuta supabase-vitrina-visita.sql en el SQL Editor y vuelve a intentar.'
              : detalle || 'No se pudo preparar la vitrina.',
        });
        return;
      }
      var fila = Array.isArray(prep.data) ? prep.data[0] : prep.data;
      if (!fila || !fila.tienda_id || !fila.user_id) {
        set({ estado: 'error', mensaje: 'No se pudo preparar la vitrina.' });
        return;
      }
      tiendaDestinoId = fila.tienda_id;
      userVisita = fila.user_id;
      etiquetaDestino = nombreVitrina;
      var vacio = await vaciarCatalogoVitrina(tiendaDestinoId);
      if (vacio) {
        set({ estado: 'error', mensaje: vacio });
        return;
      }
    }

    set({ mensaje: 'Revisando códigos de la tienda...' });
    var mapa =
      destino === 'vitrina'
        ? { ok: true, map: new Map(), existentes: [] }
        : await mapaCodigosTienda(tiendaDestinoId);
    if (!mapa.ok) {
      set({ estado: 'error', mensaje: mapa.error });
      return;
    }
    var listos = U().resolverCodigosRepetidos(lote, mapa.existentes).filas;
    var codigos = new Map(mapa.map);
    var okInsert = 0;
    var okUpdate = 0;
    var erroresOp = [];
    var fotosPendientes = [];

    for (var i = 0; i < listos.length; i += 1) {
      var f = listos[i];
      var inv = U().patchDesdeStockActual(f.cantidad);
      var existenteId = codigos.get(f.codigo);
      if (existenteId) {
        var patch = {
          nombre: f.nombre,
          descripcion: f.comentarios,
          comentarios: f.comentarios,
          precio_usd: f.precio,
          moneda: f.moneda,
          stock_actual: inv.stock_actual,
          disponibilidad_aviso: inv.disponibilidad_aviso == null ? null : inv.disponibilidad_aviso,
          pausado_por_stock_vencido: inv.pausado_por_stock_vencido == null ? false : inv.pausado_por_stock_vencido,
          imagen_url: f.imagenesUrl[0],
          imagenes_extra: f.imagenesUrl.length > 1 ? f.imagenesUrl.slice(1) : null,
        };
        if (inv.activo !== undefined) patch.activo = inv.activo;
        if (inv.stock_confirmado_at) patch.stock_confirmado_at = inv.stock_confirmado_at;
        if (destino === 'vendedor') patch.aprobacion_publica = 'aprobado';
        var up = await actualizarProductos('id=eq.' + enc(existenteId), patch);
        if (up.error) {
          erroresOp.push('Fila ' + f.rowNumber + ': ' + (up.error.message || 'No se pudo actualizar.'));
          continue;
        }
        fotosPendientes.push({ rowNumber: f.rowNumber, productoId: existenteId, urls: f.imagenesUrl });
        okUpdate += 1;
        continue;
      }

      var ins = await llamar('/rest/v1/productos?select=id', {
        metodo: 'POST',
        prefer: 'return=representation',
        cuerpo: {
          tienda_id: tiendaDestinoId,
          nombre: f.nombre,
          categoria: f.categoria,
          marca: null,
          modelo: null,
          anio: null,
          descripcion: f.comentarios,
          comentarios: f.comentarios,
          precio_usd: f.precio,
          moneda: f.moneda,
          stock_actual: inv.stock_actual,
          disponibilidad_aviso: inv.disponibilidad_aviso == null ? null : inv.disponibilidad_aviso,
          activo: inv.activo !== undefined ? inv.activo : true,
          aprobacion_publica: destino === 'vendedor' ? 'aprobado' : 'pendiente',
          stock_confirmado_at: inv.stock_confirmado_at || new Date().toISOString(),
          pausado_por_stock_vencido: inv.pausado_por_stock_vencido == null ? false : inv.pausado_por_stock_vencido,
          vertical: vertical,
          codigo: f.codigo,
          imagen_url: f.imagenesUrl[0],
          imagenes_extra: f.imagenesUrl.length > 1 ? f.imagenesUrl.slice(1) : null,
        },
      });
      var inserted = Array.isArray(ins.data) ? ins.data[0] : ins.data;
      if (ins.error || !inserted || !inserted.id) {
        erroresOp.push('Fila ' + f.rowNumber + ': ' + ((ins.error && ins.error.message) || 'No se pudo crear.'));
        continue;
      }
      codigos.set(f.codigo, inserted.id);
      fotosPendientes.push({ rowNumber: f.rowNumber, productoId: inserted.id, urls: f.imagenesUrl });
      okInsert += 1;
    }

    var fotosCopiadas = 0;
    var fallosFoto = [];
    if (fotosPendientes.length) {
      set({ mensaje: 'Copiando fotos (' + fotosPendientes.length + ')...' });
      var copia = await copiarFotosExternasDeProductos(fotosPendientes, function (hechos, total) {
        set({ mensaje: 'Copiando fotos (' + hechos + ' de ' + total + ')...' });
      });
      fotosCopiadas = copia.copiadas;
      fallosFoto = copia.fallos;
    }

    var textoFotos = fotosPendientes.length > 0 ? ' Fotos guardadas: ' + fotosCopiadas + '.' : '';
    var cambios = {};
    if (erroresOp.length || fallosFoto.length) cambios.errores = erroresOp.concat(fallosFoto).slice(0, 20);
    var subidaOk = !(erroresOp.length && okInsert + okUpdate === 0);
    cambios.estado = subidaOk ? 'ok' : 'error';
    if (subidaOk && userVisita) cambios.visitaLista = { userId: userVisita, nombre: etiquetaDestino };
    else if (destino !== 'vitrina') cambios.visitaLista = null;
    cambios.mensaje =
      destino === 'vitrina'
        ? 'Listo en la vitrina de ' +
          etiquetaDestino +
          ': ' +
          okInsert +
          ' artículo(s).' +
          textoFotos +
          ' Ábrelo en el visor. La web no los muestra.'
        : 'Listo en ' +
          etiquetaDestino +
          ': ' +
          okInsert +
          ' nuevo(s) publicado(s), ' +
          okUpdate +
          ' actualizado(s).' +
          textoFotos;
    set(cambios);
    if (okInsert + okUpdate > 0 && opts.onImportado) opts.onImportado();
  }

  async function pedirPaso() {
    var tiendaPaso = tiendaPasoElegida();
    if (!tiendaPaso) {
      set({ pasoEstado: 'error', pasoMensaje: 'Elige la tienda que ya está creada.' });
      return;
    }
    set({ pasoEstado: 'contando', pasoMensaje: 'Revisando la vitrina...' });
    var vitrina = await buscarVitrina(st.vertical);
    if (!vitrina.ok) {
      set({ pasoEstado: 'error', pasoMensaje: vitrina.error });
      return;
    }
    var r = await contarProductos(vitrina.id);
    if (r.error) {
      set({ pasoEstado: 'error', pasoMensaje: r.error.message || 'No se pudo contar el catálogo.' });
      return;
    }
    var total = r.count || 0;
    if (total === 0) {
      set({ pasoEstado: 'error', pasoMensaje: 'La vitrina de ' + vitrina.nombre + ' no tiene artículos para pasar.' });
      return;
    }
    set({
      pasoCantidad: total,
      pasoEstado: 'confirmar',
      pasoMensaje:
        'Se pasarán ' +
        total +
        ' artículo(s) de la vitrina ' +
        vitrina.nombre +
        ' a ' +
        etiquetaVendedor(tiendaPaso) +
        '. No se vuelve a subir el Excel. Quedan publicados en esa tienda.',
    });
  }

  async function pasarATienda() {
    var tiendaPaso = tiendaPasoElegida();
    var vertical = st.vertical;
    if (!sesion() || !tiendaPaso) return;
    var rl = U().permitirAccionCliente('apify-pasar-vitrina', {
      maxIntentos: 8,
      ventanaMs: 10 * 60 * 1000,
      bloqueoMs: 3 * 60 * 1000,
    });
    if (!rl.ok) {
      set({ pasoEstado: 'error', pasoMensaje: rl.mensaje });
      return;
    }
    set({ pasoEstado: 'pasando', pasoMensaje: 'Pasando el catálogo...' });
    var vitrina = await buscarVitrina(vertical);
    if (!vitrina.ok) {
      set({ pasoEstado: 'error', pasoMensaje: vitrina.error });
      return;
    }
    var origen = await mapaCodigosTienda(vitrina.id);
    if (!origen.ok) {
      set({ pasoEstado: 'error', pasoMensaje: origen.error });
      return;
    }
    var destinoCodigos = await mapaCodigosTienda(tiendaPaso.id);
    if (!destinoCodigos.ok) {
      set({ pasoEstado: 'error', pasoMensaje: destinoCodigos.error });
      return;
    }
    var ocupados = new Set(
      destinoCodigos.existentes.map(function (fila) {
        return fila.codigo;
      })
    );
    var cambiosCodigo = [];
    origen.existentes.forEach(function (fila) {
      var id = origen.map.get(fila.codigo);
      if (!id) return;
      var libre = codigoLibre(fila.codigo, ocupados);
      if (libre && libre !== fila.codigo) cambiosCodigo.push({ id: id, codigo: libre });
    });
    for (var c = 0; c < cambiosCodigo.length; c += 1) {
      var rc = await actualizarProductos('id=eq.' + enc(cambiosCodigo[c].id), { codigo: cambiosCodigo[c].codigo });
      if (rc.error) {
        set({ pasoEstado: 'error', pasoMensaje: rc.error.message || 'No se pudo ajustar un código repetido.' });
        return;
      }
    }

    var leidos = await idsProductosTienda(vitrina.id);
    if (!leidos.ok) {
      set({ pasoEstado: 'error', pasoMensaje: leidos.error.message || 'No se pudo leer el catálogo de la vitrina.' });
      return;
    }
    var ids = leidos.ids;
    if (ids.length === 0) {
      set({ pasoEstado: 'error', pasoMensaje: 'La vitrina ya no tiene artículos.' });
      return;
    }

    var pasados = 0;
    for (var i = 0; i < ids.length; i += 80) {
      var lote = ids.slice(i, i + 80);
      var r = await actualizarProductos('id=in.(' + lote.map(enc).join(',') + ')', {
        tienda_id: tiendaPaso.id,
        vertical: vertical,
        aprobacion_publica: 'aprobado',
      });
      if (r.error) {
        set({
          pasoEstado: 'error',
          pasoMensaje:
            pasados > 0
              ? 'Se pasaron ' + pasados + ' y luego falló: ' + (r.error.message || 'no se pudo completar.')
              : r.error.message || 'No se pudo pasar el catálogo.',
        });
        if (pasados > 0 && opts.onImportado) opts.onImportado();
        return;
      }
      pasados += lote.length;
      set({ pasoMensaje: 'Pasando el catálogo (' + pasados + ' de ' + ids.length + ')...' });
    }

    set({
      pasoEstado: 'ok',
      pasoMensaje:
        'Listo: ' +
        pasados +
        ' artículo(s) quedaron publicados en ' +
        etiquetaVendedor(tiendaPaso) +
        '. La vitrina quedó vacía.',
    });
    if (opts.onImportado) opts.onImportado();
  }

  async function pedirReset() {
    var tv = textoVertical();
    set({ resetEstado: 'contando', resetMensaje: 'Revisando la vitrina...' });
    var leida = await leerVitrina(st.vertical);
    if (!leida.ok) {
      set({ resetEstado: 'error', resetMensaje: leida.error });
      return;
    }
    if (!leida.vitrina) {
      set({ resetEstado: 'error', resetMensaje: 'La vitrina de ' + tv + ' no tiene un catálogo provisional.' });
      return;
    }
    var r = await contarProductos(leida.vitrina.id);
    if (r.error) {
      set({ resetEstado: 'error', resetMensaje: r.error.message || 'No se pudo contar el catálogo.' });
      return;
    }
    var total = r.count || 0;
    if (total === 0 && leida.vitrina.nombre.length < 2) {
      set({ resetEstado: 'ok', resetMensaje: 'La vitrina de ' + tv + ' ya está limpia.' });
      return;
    }
    var quien = leida.vitrina.nombre.length >= 2 ? ' «' + leida.vitrina.nombre + '»' : '';
    set({
      resetCantidad: total,
      resetEstado: 'confirmar',
      resetMensaje:
        total > 0
          ? 'Se borran ' +
            total +
            ' artículo(s), las fotos copiadas y el nombre' +
            quien +
            ' de la vitrina de ' +
            tv +
            '. Una tienda ya creada no se toca. Esto no se puede deshacer.'
          : 'Se quita el nombre' + quien + ' de la vitrina de ' + tv + '. No quedan artículos. Esto no se puede deshacer.',
    });
  }

  async function borrarVitrina() {
    var vertical = st.vertical;
    var tv = textoVertical();
    if (!sesion()) {
      set({ resetEstado: 'error', resetMensaje: 'La sesión no está activa. Entra otra vez como administrador.' });
      return;
    }
    var rl = U().permitirAccionCliente('apify-reset-vitrina', {
      maxIntentos: 8,
      ventanaMs: 10 * 60 * 1000,
      bloqueoMs: 3 * 60 * 1000,
    });
    if (!rl.ok) {
      set({ resetEstado: 'error', resetMensaje: rl.mensaje });
      return;
    }
    set({ resetEstado: 'borrando', resetMensaje: 'Leyendo el catálogo provisional...' });
    var leida = await leerVitrina(vertical);
    if (!leida.ok) {
      set({ resetEstado: 'error', resetMensaje: leida.error });
      return;
    }
    if (!leida.vitrina) {
      set({ resetEstado: 'error', resetMensaje: 'La vitrina de ' + tv + ' no tiene un catálogo provisional.' });
      return;
    }
    var productos = await listarProductosVitrina(leida.vitrina.id);
    if (!productos.ok) {
      set({ resetEstado: 'error', resetMensaje: productos.error });
      return;
    }
    if (productos.filas.length > 0) {
      set({ resetMensaje: 'Borrando fotos (' + productos.filas.length + ')...' });
      var fotos = await borrarFotosVitrina(productos.filas);
      if (fotos) {
        set({ resetEstado: 'error', resetMensaje: fotos + ' Los artículos siguen en la vitrina.' });
        return;
      }
      set({ resetMensaje: 'Borrando los artículos...' });
      var vacio = await vaciarCatalogoVitrina(leida.vitrina.id);
      if (vacio) {
        set({
          resetEstado: 'error',
          resetMensaje: vacio + ' Las fotos ya se quitaron. Vuelve a pulsarlo para terminar.',
        });
        return;
      }
    }
    var rn = await llamar(
      '/rest/v1/tiendas?id=eq.' + enc(leida.vitrina.id) + '&rif=eq.' + enc(U().rifVitrina(vertical)),
      {
        metodo: 'PATCH',
        prefer: 'return=minimal',
        cuerpo: {
          nombre: '',
          nombre_comercial: null,
          aviso_normas_productos_eliminados: 0,
          telefono: null,
          email: null,
          estado: null,
          ciudad: null,
          direccion: null,
        },
      }
    );
    if (rn.error) {
      set({
        resetEstado: 'error',
        resetMensaje: rn.error.message || 'Se borró el catálogo, pero no se pudo quitar el nombre.',
      });
      if (opts.onImportado) opts.onImportado();
      return;
    }
    var borrados = productos.filas.length;
    set({
      resetCantidad: 0,
      resetEstado: 'ok',
      visitaLista: null,
      resetMensaje:
        borrados > 0
          ? 'Listo. Se borraron ' +
            borrados +
            ' artículo(s), sus fotos y el nombre de la visita. La vitrina de ' +
            tv +
            ' quedó limpia.'
          : 'Listo. Se quitó el nombre de la visita. La vitrina de ' + tv + ' quedó limpia.',
    });
    if (opts.onImportado) opts.onImportado();
    if (opts.onVitrinaReiniciada) opts.onVitrinaReiniciada({ userId: leida.vitrina.userId });
  }

  /* ---------- Eventos ---------- */

  function enlazar() {
    q('[data-apify-vertical]').addEventListener('change', function (e) {
      limpiarLote();
      set({
        vertical: e.target.value === VERTICAL_MOTO ? VERTICAL_MOTO : VERTICAL_AUTO,
        tiendaId: '',
        pasoTiendaId: '',
        pasoEstado: 'idle',
        pasoMensaje: '',
        resetEstado: 'idle',
        resetMensaje: '',
        resetCantidad: 0,
        visitaLista: null,
        estado: 'idle',
        mensaje: '',
      });
    });
    q('[data-apify-destino]').addEventListener('change', function (e) {
      set({ destino: e.target.value === 'vendedor' ? 'vendedor' : 'vitrina', visitaLista: null });
    });
    q('[data-apify-nombre]').addEventListener('input', function (e) {
      set({ nombreVitrina: e.target.value, visitaLista: null });
    });
    q('[data-apify-archivo]').addEventListener('change', function (e) {
      limpiarLote();
      set({
        archivo: e.target.files && e.target.files[0] ? e.target.files[0] : null,
        visitaLista: null,
        estado: 'idle',
        mensaje: '',
      });
    });
    q('[data-apify-preparar]').addEventListener('click', function () {
      void preparar();
    });
    q('[data-apify-descargar]').addEventListener('click', descargar);
    q('[data-apify-subir]').addEventListener('click', function () {
      void pedirConfirmacion();
    });
    q('[data-apify-abrir-visor]').addEventListener('click', function () {
      if (!st.visitaLista || !opts.onAbrirVisor) return;
      opts.onAbrirVisor({ userId: st.visitaLista.userId, vertical: st.vertical, nombre: st.visitaLista.nombre });
    });
    q('[data-apify-cancelar]').addEventListener('click', function () {
      set({ estado: 'listo', mensaje: 'Subida cancelada. No se modificó la tienda.' });
    });
    q('[data-apify-confirmar]').addEventListener('click', function () {
      void subir();
    });

    q('[data-apify-pedir-paso]').addEventListener('click', function () {
      void pedirPaso();
    });
    q('[data-apify-paso-cancelar]').addEventListener('click', function () {
      set({ pasoEstado: 'idle', pasoMensaje: 'No se movió ningún artículo.' });
    });
    q('[data-apify-paso-confirmar]').addEventListener('click', function () {
      void pasarATienda();
    });
    q('[data-apify-abrir-tienda]').addEventListener('click', function () {
      var t = tiendaPasoElegida();
      if (!t || !t.user_id || !opts.onAbrirVisor) return;
      opts.onAbrirVisor({ userId: t.user_id, vertical: st.vertical, nombre: etiquetaVendedor(t) });
    });

    q('[data-apify-pedir-reset]').addEventListener('click', function () {
      void pedirReset();
    });
    q('[data-apify-reset-cancelar]').addEventListener('click', function () {
      set({ resetEstado: 'idle', resetMensaje: 'No se borró nada.' });
    });
    q('[data-apify-reset-confirmar]').addEventListener('click', function () {
      void borrarVitrina();
    });

    buscadores.vendedor = crearBuscador(q('[data-apify-buscador="vendedor"]'), {
      lista: vendedoresVertical,
      elegidoId: function () {
        return st.tiendaId;
      },
      onElegir: function (id) {
        set({ tiendaId: id });
      },
    });
    buscadores.paso = crearBuscador(q('[data-apify-buscador="paso"]'), {
      lista: tiendasParaPaso,
      elegidoId: function () {
        return st.pasoTiendaId;
      },
      onElegir: function (id) {
        set({ pasoTiendaId: id, pasoEstado: 'idle', pasoMensaje: '' });
      },
    });
  }

  /* ---------- API pública ---------- */

  function init(opciones) {
    var o = opciones || {};
    opts = {
      onAbrirVisor: o.onAbrirVisor || null,
      onImportado: o.onImportado || null,
      onVitrinaReiniciada: o.onVitrinaReiniciada || null,
    };
    var nuevaRaiz = o.raiz || document.querySelector('[data-apify]');
    if (!nuevaRaiz) return false;
    if (raiz === nuevaRaiz) return true;
    raiz = nuevaRaiz;
    if (!U() || !global.XLSX) {
      st.aviso = 'No se cargó SheetJS o apifyUtils.js. Ejecuta: node scripts/gen-apify-maqueta.mjs';
    }
    enlazar();
    pintar();
    return true;
  }

  /** Recibe la lista real de tiendas (sin vitrinas) y repinta. */
  function refrescar(vendedores, aviso) {
    if (Array.isArray(vendedores)) st.vendedores = vendedores;
    st.aviso = aviso || (!U() || !global.XLSX ? st.aviso : '');
    pintar();
  }

  global.GeomotorPanelAdminApify = {
    init: init,
    refrescar: refrescar,
    cargarVendedores: cargarVendedores,
    etiquetaVendedor: etiquetaVendedor,
  };
})(typeof window !== 'undefined' ? window : globalThis);

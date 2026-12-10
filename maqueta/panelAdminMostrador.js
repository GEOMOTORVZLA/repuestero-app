/**
 * Visor de mostrador y descarga de publicaciones activas en la maqueta (datos reales).
 * Mismos criterios que produccion:
 *  - src/components/VisorMostrador.tsx (catalogo publicado de una tienda)
 *  - src/components/DescargarPublicacionesActivas.tsx (Excel de activos aprobados)
 *  - src/components/DashboardAdmin.tsx (buscador de vendedores, vitrinas sin nombre fuera)
 * Requiere: env.local.js, auth.js, busquedaCanon.js y vendor/xlsx.full.min.js.
 * Sin React.
 */
(function (global) {
  var PAGE_TIENDAS = 1000;
  var PAGE_VISOR = 20;
  var PAGE_VISOR_VENDEDOR = 40;
  var PAGE_EXCEL = 1000;
  var DOMINIO_PUBLICO = 'https://geomotorvzla.com';
  var ICONO_COMPARTIR =
    '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">' +
    '<path fill="currentColor" d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z"/>' +
    '</svg>';
  var RIF_VITRINA_AUTO = 'VITRINA-AUTO';
  var RIF_VITRINA_MOTO = 'VITRINA-MOTO';
  var TIENDAS_SELECT = 'id,user_id,nombre,nombre_comercial,rif,bloqueado,aprobacion_estado,vertical';
  var CACHE_MS = 60000;

  var CATEGORIAS_AUTO = [
    'Filtros', 'Frenos', 'Baterías', 'Cauchos y rines', 'Amortiguadores y suspensiones',
    'Correas y bandas', 'Bujías y encendido', 'Aceites y lubricantes', 'Luces y faros', 'Embrague',
    'Aire acondicionado Automotriz', 'Tren Delantero', 'Transmisiones', 'Autosonido', 'Accesorios',
    'Carrocería', 'Motores y componentes', 'Sensores automotrices', 'Conectores', 'Vidrios',
    'Motores a diesel y componentes', 'Cajas y componentes', 'Componentes de tapicería',
    'Componentes de puertas', 'Otros',
  ];
  var CATEGORIAS_MOTO = [
    'Frenos', 'Transmisión', 'Motor', 'Aceites y lubricantes', 'Cauchos y tripas', 'Iluminación',
    'Manubrios y puños', 'Asientos y Carrocería', 'Maletas', 'Cascos y Ropa', 'Alarmas',
    'Amortiguadores', 'Bastones', 'Componentes eléctricos', 'Accesorios',
  ];

  /* ---------- Config, sesion y REST ---------- */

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
    var texto = await res.text();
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
        data: null,
        count: count,
        error: {
          message:
            err.message ||
            err.msg ||
            (typeof err.error === 'string' ? err.error : '') ||
            err.error_description ||
            (typeof data === 'string' && data ? data.slice(0, 240) : '') ||
            'Error ' + res.status,
        },
      };
    }
    return { data: data, count: count, error: null };
  }

  function errorPorColumnaCodigo(msg) {
    var m = String(msg || '').toLowerCase();
    return m.indexOf('codigo') >= 0 && (m.indexOf('does not exist') >= 0 || m.indexOf('column') >= 0);
  }

  /* ---------- Reglas compartidas (utils de produccion) ---------- */

  function esTiendaVitrina(rif) {
    var v = String(rif == null ? '' : rif).trim().toUpperCase();
    return v === RIF_VITRINA_AUTO || v === RIF_VITRINA_MOTO;
  }

  /** Una vitrina sin nombre de visita no debe aparecer en el visor (vitrinaMuestraVisita). */
  function vitrinaMuestraVisita(t) {
    if (!esTiendaVitrina(t.rif)) return true;
    var nombre = String(t.nombre_comercial || '').trim() || String(t.nombre || '').trim();
    return nombre.length >= 2;
  }

  function verticalDe(t) {
    return (t.vertical || 'auto') === 'moto' ? 'moto' : 'auto';
  }

  function nombreTienda(t) {
    return (t.nombre_comercial && String(t.nombre_comercial).trim()) || (t.nombre && String(t.nombre).trim()) || '';
  }

  /** etiquetaVendedorMostrador de DashboardAdmin. */
  function etiquetaMostrador(t) {
    var nom = nombreTienda(t);
    var rif = t.rif && String(t.rif).trim();
    if (nom && rif) return nom + ' · ' + rif;
    return nom || rif || t.user_id || t.id;
  }

  /** Etiqueta del select de descarga en DashboardAdmin. */
  function etiquetaDescarga(t) {
    var nom = nombreTienda(t) || t.id;
    var rif = t.rif && String(t.rif).trim();
    return nom + (rif ? ' · ' + rif : '');
  }

  function normalizar(s) {
    return String(s == null ? '' : s)
      .toLocaleLowerCase('es')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  /** productoCoincideTextoFlexible: terminos AND, sin tildes, plural simple, codigo compacto. */
  function coincideTienda(t, consulta) {
    var q = String(consulta || '').trim();
    if (!q) return true;
    var campos = [t.nombre_comercial, t.nombre, t.rif];
    var fuente = campos
      .filter(function (c) { return c != null && String(c).trim() !== ''; })
      .join(' ');
    if (!fuente.trim()) return false;
    var qCompacto = normalizar(q).replace(/[^a-z0-9]+/g, '');
    var fCompacta = normalizar(fuente).replace(/[^a-z0-9]+/g, '');
    if (qCompacto.length >= 4 && /\d/.test(qCompacto) && fCompacta.indexOf(qCompacto) >= 0) return true;
    var BC = global.BusquedaCanon;
    if (BC && BC.terminosBusquedaProducto(q).length > 0) {
      return BC.textoCoincideCamposCanonico(campos, q);
    }
    return qCompacto.length >= 2 && fCompacta.indexOf(qCompacto) >= 0;
  }

  function esMonedaBolivar(m) {
    if (m == null) return true;
    var t = normalizar(String(m).trim());
    if (!t) return true;
    if (t === 'bs' || t === 'ves' || t === 'bsf') return true;
    if (t.indexOf('bs') === 0 && t.length <= 8) return true;
    if (t.indexOf('bolivar') >= 0) return true;
    return false;
  }

  function etiquetaMoneda(m) {
    return esMonedaBolivar(m) ? 'Bs' : 'USD';
  }

  function formatearPrecio(n) {
    if (n == null || !Number.isFinite(Number(n))) return '';
    var x = Number(n);
    return x.toLocaleString(undefined, {
      minimumFractionDigits: Number.isInteger(x) ? 0 : 2,
      maximumFractionDigits: 2,
    });
  }

  function etiquetaStockActual(stock) {
    if (stock == null || !Number.isFinite(Number(stock))) return 'Sin control de cantidad';
    var n = Number(stock);
    if (n <= 0) return 'Agotado (0)';
    return n + ' disponible' + (n === 1 ? '' : 's');
  }

  function etiquetaDisponibilidad(v) {
    if (v === 'unica') return 'Única disponible';
    if (v === 'pocas') return 'Pocas piezas disponibles';
    if (v === 'muchas') return 'Muchas disponibles';
    return '';
  }

  function diasDesde(iso) {
    if (!iso) return null;
    var ts = Date.parse(iso);
    if (!Number.isFinite(ts)) return null;
    return Math.max(0, Math.floor((Date.now() - ts) / 86400000));
  }

  /** Semaforo de stock: 30 / 45 / 60 dias (stockActualInventario.ts). */
  function semaforoStock(p) {
    var stock = p.stock_actual != null && Number.isFinite(Number(p.stock_actual)) ? Number(p.stock_actual) : null;
    var dias = diasDesde(p.stock_confirmado_at || p.created_at);
    if (stock != null && stock <= 0) return { clase: 'rojo', texto: 'Agotado (0)', dias: dias };
    var clase = null;
    var sufijo = '';
    if (dias != null) {
      if (dias <= 30) clase = 'verde';
      else if (dias <= 45) clase = 'amarillo';
      else clase = 'rojo';
      sufijo = dias <= 0 ? ' · confirmado hoy' : ' · hace ' + dias + (dias === 1 ? ' día' : ' días');
    }
    return { clase: clase, texto: etiquetaStockActual(stock) + sufijo, dias: dias };
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function slugArchivo(texto) {
    var s = String(texto || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    return s.slice(0, 40) || 'vendedor';
  }

  function nota(el, texto, tipo) {
    if (!el) return;
    el.hidden = !texto;
    el.textContent = texto || '';
    el.classList.toggle('error', tipo === 'error');
    el.classList.toggle('ok', tipo === 'ok');
  }

  /* ---------- Lista de tiendas (una carga, compartida por mostrador y descarga) ---------- */

  var cache = { tiendas: null, cargadoEn: 0, promesa: null, error: '' };

  async function cargarTiendas(forzar) {
    if (!sesion()) {
      return { ok: false, error: 'Inicia sesión como administrador para ver datos reales.', tiendas: [] };
    }
    var fresco = cache.tiendas && Date.now() - cache.cargadoEn < CACHE_MS;
    if (!forzar && fresco) return { ok: true, tiendas: cache.tiendas };
    if (cache.promesa) return cache.promesa;
    cache.promesa = (async function () {
      var todas = [];
      var desde = 0;
      while (true) {
        var r = await llamar(
          '/rest/v1/tiendas?select=' + TIENDAS_SELECT +
            '&order=nombre_comercial.asc&offset=' + desde + '&limit=' + PAGE_TIENDAS
        );
        if (r.error) return { ok: false, error: r.error.message || 'No se pudieron leer los vendedores.', tiendas: [] };
        var lote = Array.isArray(r.data) ? r.data : [];
        todas.push.apply(todas, lote);
        if (lote.length < PAGE_TIENDAS) break;
        desde += PAGE_TIENDAS;
      }
      cache.tiendas = todas;
      cache.cargadoEn = Date.now();
      return { ok: true, tiendas: todas };
    })().finally(function () {
      cache.promesa = null;
    });
    return cache.promesa;
  }

  /** Mostrador: una entrada por usuario; fuera vitrinas sin nombre de visita. */
  function tiendasMostrador(todas) {
    var vistos = {};
    var lista = [];
    todas.forEach(function (t) {
      if (!t.user_id || !vitrinaMuestraVisita(t)) return;
      if (vistos[t.user_id]) return;
      vistos[t.user_id] = true;
      lista.push(t);
    });
    return lista.sort(function (a, b) {
      return etiquetaMostrador(a).localeCompare(etiquetaMostrador(b), 'es');
    });
  }

  /** Descarga: vendedores reales (sin vitrinas), aprobados, sin bloqueo y de la vertical. */
  function tiendasDescarga(todas, vertical) {
    return todas
      .filter(function (t) {
        if (esTiendaVitrina(t.rif)) return false;
        if ((t.aprobacion_estado || 'aprobado') !== 'aprobado') return false;
        if (t.bloqueado === true) return false;
        return verticalDe(t) === vertical;
      })
      .sort(function (a, b) {
        return (nombreTienda(a) || '').toLocaleLowerCase('es').localeCompare((nombreTienda(b) || '').toLocaleLowerCase('es'), 'es');
      });
  }

  /* ---------- Buscador generico (misma apariencia que el de Apify) ---------- */

  function crearBuscador(caja, config) {
    var input = caja.querySelector('input');
    var ul = caja.querySelector('ul');
    var sinResultados = caja.getAttribute('data-sin-resultados') || 'Sin resultados';
    var b = { texto: '', abierto: false };

    function elegido() {
      var id = config.elegidoId();
      if (!id) return null;
      var lista = config.lista();
      for (var i = 0; i < lista.length; i += 1) if (config.id(lista[i]) === id) return lista[i];
      return null;
    }

    function filtrar(consulta) {
      return config.lista().filter(function (t) {
        return config.coincide(t, consulta);
      });
    }

    function pintarLista() {
      var consulta = b.texto.trim();
      if (!b.abierto || (!consulta && !config.mostrarSinTexto)) {
        ul.hidden = true;
        ul.innerHTML = '';
        return;
      }
      var coinciden = filtrar(consulta);
      var visibles = coinciden.slice(0, 12);
      ul.innerHTML = '';
      if (visibles.length === 0) {
        var vacio = document.createElement('li');
        vacio.className = 'apify-buscador-vacio';
        vacio.textContent = config.lista().length === 0 && config.sinLista ? config.sinLista() : sinResultados;
        ul.appendChild(vacio);
      } else {
        visibles.forEach(function (t) {
          var li = document.createElement('li');
          li.setAttribute('role', 'option');
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'apify-buscador-opcion' + (config.id(t) === config.elegidoId() ? ' activa' : '');
          btn.textContent = config.etiqueta(t);
          btn.addEventListener('mousedown', function (e) {
            e.preventDefault();
          });
          btn.addEventListener('click', function () {
            b.abierto = false;
            config.onElegir(t);
          });
          li.appendChild(btn);
          ul.appendChild(li);
        });
      }
      if (coinciden.length > visibles.length) {
        var mas = document.createElement('li');
        mas.className = 'apify-buscador-mas';
        mas.textContent =
          (consulta ? coinciden.length + ' coincidencias. ' : coinciden.length + ' vendedores. ') +
          'Hay más. Escribe otra palabra.';
        ul.appendChild(mas);
      }
      ul.hidden = false;
    }

    function pintar() {
      if (!b.abierto) {
        var e = elegido();
        input.value = config.textoElegido
          ? config.textoElegido(e)
          : e
            ? config.etiqueta(e)
            : config.textoSinElegir
              ? config.textoSinElegir()
              : '';
      }
      pintarLista();
    }

    input.addEventListener('focus', function () {
      b.texto = '';
      b.abierto = true;
      input.value = '';
      if (config.alAbrir) config.alAbrir();
      pintarLista();
    });
    input.addEventListener('blur', function () {
      global.setTimeout(function () {
        b.abierto = false;
        pintar();
      }, 120);
    });
    input.addEventListener('input', function () {
      var valor = input.value;
      b.texto = valor;
      b.abierto = true;
      var coinciden = valor.trim() ? filtrar(valor) : [];
      var id = config.elegidoId();
      if (id && !coinciden.some(function (t) { return config.id(t) === id; })) {
        config.onDeseleccionar();
      }
      pintarLista();
    });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        b.abierto = false;
        pintar();
        return;
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        var primero = filtrar(b.texto.trim())[0];
        if (!primero) return;
        b.abierto = false;
        config.onElegir(primero);
      }
    });

    return { pintar: pintar, input: input };
  }

  /* ================= VISOR DE MOSTRADOR ================= */

  var vm = {
    raiz: null,
    buscador: null,
    iniciado: false,
    userId: '',
    nombre: '',
    tituloVisita: '',
    ocultarCompartir: false,
    vertical: 'auto',
    tiendaIds: [],
    tiendas: [],
    filas: [],
    total: null,
    hayMas: false,
    conCodigo: true,
    solo: true,
    texto: '',
    cargando: false,
    seq: 0,
    resSeq: 0,
    temporizador: null,
    avisoLista: '',
    cargaLista: null,
  };

  function qm(sel) {
    return vm.raiz ? vm.raiz.querySelector(sel) : null;
  }

  function listaMostrador() {
    return cache.tiendas ? tiendasMostrador(cache.tiendas) : [];
  }

  function textoVerticalVisor() {
    return vm.vertical === 'moto' ? 'Motocicleta' : 'Automóvil';
  }

  function aplicarFiltroTexto(texto, conCodigo) {
    var BC = global.BusquedaCanon;
    if (!BC || !String(texto || '').trim()) return '';
    var campos = conCodigo ? ['nombre', 'codigo'] : ['nombre'];
    var out = '';
    BC.terminosBusquedaProducto(texto).forEach(function (termino) {
      var formas = BC.variantesFormaPalabra(termino);
      var baseFormas = formas.length > 0 ? formas : [termino];
      var partes = [];
      var vistos = {};
      baseFormas.forEach(function (forma) {
        BC.variantesAcentoParaIlike(forma).forEach(function (v) {
          var limpio = String(v).replace(/[%_]/g, '');
          var pat = '"%' + limpio.replace(/"/g, '""') + '%"';
          if (vistos[pat]) return;
          vistos[pat] = true;
          campos.forEach(function (c) {
            partes.push(c + '.ilike.' + pat);
          });
        });
      });
      if (partes.length) out += '&or=' + enc('(' + partes.join(',') + ')');
    });
    return out;
  }

  function rutaProductosVisor(opts) {
    var cols = vm.conCodigo
      ? 'id,nombre,codigo,descripcion,categoria,marca,modelo,anio,precio_usd,moneda,imagen_url,imagenes_extra,activo,vertical,disponibilidad_aviso,es_oferta,stock_actual,stock_confirmado_at,created_at'
      : 'id,nombre,descripcion,categoria,marca,modelo,anio,precio_usd,moneda,imagen_url,imagenes_extra,activo,vertical,disponibilidad_aviso,es_oferta,stock_actual,stock_confirmado_at,created_at';
    var ruta =
      '/rest/v1/productos?select=' + cols +
      '&tienda_id=in.(' + vm.tiendaIds.map(enc).join(',') + ')' +
      '&vertical=eq.' + enc(vm.vertical);
    if (opts.estado === 'activos') ruta += '&activo=eq.true';
    if (opts.estado === 'pausados') ruta += '&activo=eq.false';
    if (opts.texto) ruta += aplicarFiltroTexto(opts.texto, vm.conCodigo);
    return ruta;
  }

  function normalizarExtrasFotos(extra) {
    if (Array.isArray(extra)) return extra;
    if (typeof extra === 'string' && extra.trim()) {
      try {
        var parsed = JSON.parse(extra);
        return Array.isArray(parsed) ? parsed : [];
      } catch (e) {
        return [];
      }
    }
    return [];
  }

  /** Igual que src/utils/productoImagenesExtra.ts */
  function urlsFotosProducto(p) {
    var out = [];
    var principal = p && typeof p.imagen_url === 'string' ? p.imagen_url.trim() : '';
    if (principal) out.push(principal);
    normalizarExtrasFotos(p && p.imagenes_extra).forEach(function (u) {
      if (typeof u !== 'string') return;
      var t = u.trim();
      if (t && out.indexOf(t) === -1) out.push(t);
    });
    return out;
  }

  /** Miniatura *-thumb.* si existe; si 404, el <img> cae al original vía onerror inline. */
  function urlMiniaturaLista(url) {
    if (!url || typeof url !== 'string') return '';
    var marker = '/storage/v1/object/public/';
    var i = url.indexOf(marker);
    if (i === -1) return url;
    if (/-thumb\./i.test(url)) return url;
    var thumb = url.replace(/(\.[a-z0-9]+)(\?.*)?$/i, '-thumb$1$2');
    return thumb === url ? url : thumb;
  }

  function attrOnErrorFoto() {
    return (
      "this.onerror=null;" +
      "var o=this.getAttribute('data-foto-original');" +
      "if(o&&this.getAttribute('src')!==o){this.setAttribute('src',o);}else{this.remove();}"
    );
  }

  async function contarProductos(estado) {
    var ruta = rutaProductosVisor({ estado: estado, texto: '' }).replace(/select=[^&]*/, 'select=id');
    var r = await llamar(ruta + '&limit=1', { prefer: 'count=exact' });
    if (r.error) return null;
    return r.count != null ? r.count : Array.isArray(r.data) ? r.data.length : 0;
  }

  function fmtNum(n) {
    return n == null ? '—' : new Intl.NumberFormat('es-VE').format(n);
  }

  async function pintarResumen(seq) {
    var el = qm('[data-mostrador-resumen]');
    if (el) el.textContent = 'Resumen: calculando…';
    var userId = vm.userId;
    var resSeq = vm.resSeq;
    var res = await Promise.all([
      contarProductos('todos'),
      contarProductos('pausados'),
      llamar('/rest/v1/rpc/admin_conteo_contactos_vendedor', { metodo: 'POST', cuerpo: { p_user_id: userId } }),
    ]);
    if (resSeq !== vm.resSeq) return;
    var visitas = res[2].error || !res[2].data ? null : Number(res[2].data.total || 0);
    if (el) {
      el.textContent =
        'Resumen · Publicados: ' + fmtNum(res[0]) +
        ' · Pausados: ' + fmtNum(res[1]) +
        ' · Visitas al contacto: ' + fmtNum(visitas);
    }
  }

  function htmlFilaMostrador(p, i, ocultarCompartir) {
    var activo = p.activo !== false;
    var fotos = urlsFotosProducto(p);
    var thumb = fotos[0] ? urlMiniaturaLista(fotos[0]) : '';
    var sem = semaforoStock(p);
    var vehiculo = [p.marca, p.modelo, p.anio]
      .filter(function (x) { return x != null && String(x).trim() !== ''; })
      .join(' · ');
    var aviso = etiquetaDisponibilidad(p.disponibilidad_aviso);
    var badges = '';
    if (!activo) {
      badges += '<span class="visor-mostrador-badge visor-mostrador-badge--pausado">Pausado</span>';
    }
    badges +=
      '<span class="visor-mostrador-badge visor-mostrador-badge--stock">' +
      (sem.clase ? '<i class="semaforo semaforo-' + sem.clase + '"></i>' : '') +
      escapeHtml(sem.texto) +
      '</span>';
    if (aviso) badges += '<span class="visor-mostrador-badge">' + escapeHtml(aviso) + '</span>';
    if (p.es_oferta) {
      badges += '<span class="visor-mostrador-badge visor-mostrador-badge--oferta">OFERTA</span>';
    }
    var codigo = p.codigo && String(p.codigo).trim()
      ? '<p class="visor-mostrador-codigo">Código: ' + escapeHtml(String(p.codigo).trim()) + '</p>'
      : '';
    var desc = p.descripcion && String(p.descripcion).trim()
      ? '<p class="visor-mostrador-descripcion">' + escapeHtml(String(p.descripcion).trim()) + '</p>'
      : '';
    var boton = ocultarCompartir
      ? ''
      : '<button type="button" class="btn-compartir btn-compartir--fila" data-mostrador-compartir-fila="' + i + '"' +
        (activo
          ? ' title="Compartir este artículo por WhatsApp" aria-label="Compartir ' + escapeHtml(p.nombre || 'artículo') + ' por WhatsApp"'
          : ' disabled title="Este artículo está pausado y no se ve en el enlace" aria-label="' + escapeHtml(p.nombre || 'Artículo') + ' está pausado y no se puede compartir"') +
        '>' + ICONO_COMPARTIR + '</button>';
    // Lista: intenta *-thumb.*; si no existe, onerror inline cae al original (como ImagenProducto).
    var srcLista = thumb && thumb !== fotos[0] ? thumb : fotos[0];
    var fotoBtn = fotos[0]
      ? '<button type="button" class="visor-mostrador-foto" data-mostrador-foto="' + i + '" title="Toca para ver la foto grande" aria-label="Ampliar foto de ' + escapeHtml(p.nombre || 'producto') + '">' +
        '<img src="' + escapeHtml(srcLista) + '" alt="" width="160" height="160" loading="lazy" decoding="async" data-foto-original="' + escapeHtml(fotos[0]) + '" onerror="' + attrOnErrorFoto() + '" />' +
        '</button>'
      : '<button type="button" class="visor-mostrador-foto" disabled aria-label="Sin foto"><span class="visor-mostrador-sin-foto">Sin foto</span></button>';
    var fotoConteo = fotos.length
      ? '<span class="visor-mostrador-foto-conteo">1/' + fotos.length + '</span>'
      : '<span class="visor-mostrador-foto-conteo visor-mostrador-foto-conteo--vacio">0/0</span>';
    return (
      '<li class="visor-mostrador-fila' + (activo ? '' : ' visor-mostrador-fila--pausado') + '">' +
      '<div class="visor-mostrador-foto-bloque">' + fotoBtn + fotoConteo + '</div>' +
      '<div class="visor-mostrador-info">' +
      '<p class="visor-mostrador-nombre">' + escapeHtml(p.nombre || 'Producto') + '</p>' +
      codigo +
      (vehiculo ? '<p class="visor-mostrador-vehiculo">' + escapeHtml(vehiculo) + '</p>' : '') +
      (p.categoria ? '<p class="visor-mostrador-categoria">' + escapeHtml(p.categoria) + '</p>' : '') +
      desc +
      '<div class="visor-mostrador-avisos">' + badges + '</div>' +
      '</div>' +
      '<div class="visor-mostrador-precio-bloque">' +
      '<p class="visor-mostrador-precio">' + escapeHtml(etiquetaMoneda(p.moneda) + ' ' + formatearPrecio(p.precio_usd)) + '</p>' +
      boton +
      '</div></li>'
    );
  }

  function pintarListaMostrador(lista, filas, opts) {
    if (!lista) return;
    opts = opts || {};
    var desde = opts.appendDesde;
    if (desde != null && desde > 0 && desde < filas.length) {
      // Solo agrega los nuevos al final; no toca los que ya están arriba.
      var htmlNuevos = filas
        .slice(desde)
        .map(function (p, j) {
          return htmlFilaMostrador(p, desde + j, !!opts.ocultarCompartir);
        })
        .join('');
      lista.insertAdjacentHTML('beforeend', htmlNuevos);
      return;
    }
    if (opts.cargando && filas.length === 0) {
      lista.innerHTML = '<li class="visor-mostrador-vacio">Buscando…</li>';
      return;
    }
    if (filas.length === 0) {
      lista.innerHTML =
        '<li class="visor-mostrador-vacio">' +
        escapeHtml(
          opts.textoVacio ||
            (opts.textoBusqueda
              ? 'No hay productos que coincidan (o están pausados). Prueba otras palabras.'
              : 'No hay productos para mostrar en este catálogo.')
        ) +
        '</li>';
      return;
    }
    lista.innerHTML = filas
      .map(function (p, i) {
        return htmlFilaMostrador(p, i, !!opts.ocultarCompartir);
      })
      .join('');
  }

  function pintarFilas(opts) {
    pintarListaMostrador(qm('[data-mostrador-lista]'), vm.filas, {
      cargando: vm.cargando,
      textoBusqueda: vm.texto.trim(),
      ocultarCompartir: vm.ocultarCompartir,
      appendDesde: opts && opts.appendDesde,
    });
  }

  function pintarPieCargaMostrador() {
    var contador = qm('[data-mostrador-contador]');
    if (contador) {
      contador.textContent = vm.cargando && !vm.filas.length
        ? '…'
        : vm.total != null
          ? fmtNum(vm.filas.length) + '/' + fmtNum(vm.total)
          : fmtNum(vm.filas.length) + (vm.hayMas ? '/…' : '/' + fmtNum(vm.filas.length));
      contador.title =
        vm.total != null
          ? 'Mostrando ' + vm.filas.length + ' de ' + vm.total + ' artículos'
          : 'Artículos cargados en pantalla';
    }
    var bMas = qm('[data-mostrador-mas]');
    if (bMas) {
      bMas.hidden = !vm.hayMas;
      bMas.disabled = vm.cargando;
    }
  }

  function pintarVisor() {
    var visor = qm('[data-mostrador-visor]');
    if (!visor) return;
    visor.hidden = !vm.userId;
    qm('[data-mostrador-vacio]').hidden = !!vm.userId;
    if (!vm.userId) return;
    var titulo = vm.tituloVisita || vm.nombre;
    qm('[data-mostrador-titulo]').textContent = titulo + ' · ' + textoVerticalVisor();
    pintarPieCargaMostrador();
    var bComp = qm('[data-mostrador-compartir]');
    bComp.hidden = vm.ocultarCompartir;
    var tiendaShare = tiendaParaCompartir();
    bComp.disabled = !tiendaShare;
    var nombreShare = tiendaShare ? (nombreTienda(tiendaShare) || 'este vendedor') : 'este vendedor';
    bComp.title = tiendaShare
      ? 'Compartir catálogo completo por WhatsApp'
      : 'No hay tienda para compartir';
    bComp.setAttribute(
      'aria-label',
      tiendaShare
        ? 'Compartir catálogo completo de ' + nombreShare + ' por WhatsApp'
        : 'No hay tienda para compartir'
    );
    qm('[data-mostrador-nota-vitrina]').hidden = !vm.ocultarCompartir;
    var selV = qm('[data-mostrador-vertical]');
    if (selV.value !== vm.vertical) selV.value = vm.vertical;
    pintarFilas();
  }

  async function cargarPagina(reiniciar) {
    if (!vm.userId || vm.tiendaIds.length === 0) {
      vm.filas = [];
      vm.total = vm.tiendaIds.length === 0 ? 0 : null;
      vm.hayMas = false;
      vm.cargando = false;
      pintarVisor();
      return;
    }
    var seq = vm.seq;
    var offset = reiniciar ? 0 : vm.filas.length;
    var prevLen = reiniciar ? 0 : vm.filas.length;
    vm.cargando = true;
    if (reiniciar) {
      vm.filas = [];
      pintarVisor();
    } else {
      pintarPieCargaMostrador();
    }
    var textoUsado = vm.texto.trim();
    var r;
    while (true) {
      r = await llamar(
        rutaProductosVisor({ estado: vm.solo ? 'activos' : 'todos', texto: textoUsado }) +
          '&order=nombre.asc&order=id.asc&limit=' + PAGE_VISOR + '&offset=' + offset,
        { prefer: reiniciar ? 'count=exact' : undefined }
      );
      if (r.error && vm.conCodigo && errorPorColumnaCodigo(r.error.message)) {
        vm.conCodigo = false;
        continue;
      }
      break;
    }
    if (seq !== vm.seq) return;
    vm.cargando = false;
    if (r.error) {
      nota(qm('[data-mostrador-nota]'), r.error.message || 'No se pudo cargar el catálogo.', 'error');
      vm.hayMas = false;
      pintarVisor();
      return;
    }
    nota(qm('[data-mostrador-nota]'), '', '');
    var filas = Array.isArray(r.data) ? r.data : [];
    if (reiniciar) {
      vm.filas = filas;
      vm.total = r.count != null ? r.count : null;
      vm.hayMas = vm.total != null ? vm.filas.length < vm.total : filas.length === PAGE_VISOR;
      pintarVisor();
      return;
    }
    var vistos = {};
    vm.filas.forEach(function (p) { vistos[p.id] = true; });
    vm.filas = vm.filas.concat(filas.filter(function (p) { return !vistos[p.id]; }));
    vm.hayMas = vm.total != null ? vm.filas.length < vm.total : filas.length === PAGE_VISOR;
    pintarFilas({ appendDesde: prevLen });
    pintarPieCargaMostrador();
  }

  async function abrirCatalogo() {
    vm.seq += 1;
    vm.resSeq += 1;
    var seq = vm.seq;
    vm.filas = [];
    vm.total = null;
    vm.hayMas = false;
    vm.tiendaIds = [];
    vm.tiendas = [];
    vm.texto = '';
    vm.conCodigo = true;
    qm('[data-mostrador-texto]').value = '';
    nota(qm('[data-mostrador-nota]'), '', '');
    if (!vm.userId) {
      pintarVisor();
      return;
    }
    vm.cargando = true;
    pintarVisor();
    var r = await llamar(
      '/rest/v1/tiendas?select=id,nombre,nombre_comercial,vertical&user_id=eq.' + enc(vm.userId)
    );
    if (seq !== vm.seq) return;
    if (r.error) {
      vm.cargando = false;
      nota(qm('[data-mostrador-nota]'), r.error.message || 'Error al cargar las tiendas del vendedor.', 'error');
      pintarVisor();
      return;
    }
    vm.tiendas = Array.isArray(r.data) ? r.data : [];
    vm.tiendaIds = vm.tiendas.map(function (t) { return t.id; });
    void pintarResumen(seq);
    await cargarPagina(true);
  }

  function elegirVendedor(t) {
    vm.userId = t ? t.user_id : '';
    vm.nombre = t ? nombreTienda(t) || etiquetaMostrador(t) : '';
    vm.tituloVisita = '';
    vm.ocultarCompartir = false;
    if (t) vm.vertical = verticalDe(t);
    if (vm.buscador) vm.buscador.pintar();
    void abrirCatalogo();
  }

  function tiendaParaCompartir() {
    if (!vm.tiendas.length) return null;
    for (var i = 0; i < vm.tiendas.length; i += 1) {
      if (verticalDe(vm.tiendas[i]) === vm.vertical) return vm.tiendas[i];
    }
    return vm.tiendas[0];
  }

  function abrirWhatsapp(texto) {
    var u = 'https://wa.me/?text=' + enc(texto);
    var browser = global.Capacitor && global.Capacitor.Plugins && global.Capacitor.Plugins.Browser;
    if (browser && typeof browser.open === 'function') {
      browser.open({ url: u, windowName: '_system' });
      return;
    }
    global.open(u, '_blank', 'noopener,noreferrer');
  }

  function rutaVertical(v) {
    return v === 'moto' ? '/motos' : '/';
  }

  /** Mismo texto que src/utils/enlaceCompartirProducto.ts */
  function mensajeWhatsappCompartirCatalogoVendedor(nombreTiendaTxt, url) {
    var n = (nombreTiendaTxt && String(nombreTiendaTxt).trim()) || 'este vendedor';
    return 'Mira el catálogo de repuestos de ' + n + ' en Geomotor (inicia sesión para ver los productos):\n' + url;
  }

  function mensajeWhatsappCompartirRepuesto(nombreProducto, url) {
    var n = (nombreProducto && String(nombreProducto).trim()) || 'este repuesto';
    return 'Mira ' + n + ' en Geomotor:\n' + url;
  }

  function compartirCatalogo() {
    var t = tiendaParaCompartir();
    if (!t || !t.id) return;
    var url = DOMINIO_PUBLICO + rutaVertical(vm.vertical) + '?tienda=' + encodeURIComponent(t.id);
    abrirWhatsapp(mensajeWhatsappCompartirCatalogoVendedor(nombreTienda(t), url));
  }

  function compartirArticulo(p) {
    if (!p || p.activo === false || !p.id) return;
    var v = p.vertical === 'moto' || p.vertical === 'auto' ? p.vertical : vm.vertical;
    var url = DOMINIO_PUBLICO + rutaVertical(v) + '?repuesto=' + encodeURIComponent(p.id);
    abrirWhatsapp(mensajeWhatsappCompartirRepuesto(p.nombre, url));
  }

  function buscarConRetraso(inmediato) {
    if (vm.temporizador) global.clearTimeout(vm.temporizador);
    vm.temporizador = global.setTimeout(function () {
      vm.temporizador = null;
      vm.seq += 1;
      if (vm.userId) void cargarPagina(true);
    }, inmediato ? 0 : 350);
  }

  function iniciarMostrador() {
    if (vm.iniciado) return true;
    vm.raiz = document.querySelector('[data-rol="admin"] [data-admin-mostrador]');
    if (!vm.raiz) return false;
    vm.iniciado = true;

    vm.buscador = crearBuscador(qm('[data-mostrador-buscador]'), {
      mostrarSinTexto: true,
      lista: listaMostrador,
      id: function (t) { return t.user_id; },
      etiqueta: etiquetaMostrador,
      coincide: coincideTienda,
      elegidoId: function () { return vm.userId; },
      textoElegido: function (t) {
        if (!vm.userId) return '';
        if (vm.tituloVisita) return vm.tituloVisita;
        return t ? etiquetaMostrador(t) : vm.nombre;
      },
      sinLista: function () { return vm.avisoLista || 'Cargando vendedores…'; },
      onElegir: elegirVendedor,
      onDeseleccionar: function () {
        vm.userId = '';
        vm.nombre = '';
        vm.tituloVisita = '';
        vm.ocultarCompartir = false;
        vm.seq += 1;
        vm.filas = [];
        pintarVisor();
      },
    });

    qm('[data-mostrador-vertical]').addEventListener('change', function (e) {
      vm.vertical = e.target.value === 'moto' ? 'moto' : 'auto';
      void abrirCatalogo();
    });
    qm('[data-mostrador-solo-activos]').addEventListener('change', function (e) {
      vm.solo = e.target.checked;
      vm.seq += 1;
      void cargarPagina(true);
    });
    qm('[data-mostrador-texto]').addEventListener('input', function (e) {
      vm.texto = e.target.value;
      buscarConRetraso(false);
    });
    qm('[data-mostrador-form]').addEventListener('submit', function (e) {
      e.preventDefault();
      vm.texto = qm('[data-mostrador-texto]').value;
      buscarConRetraso(true);
    });
    qm('[data-mostrador-mas]').addEventListener('click', function () {
      if (!vm.cargando && vm.hayMas) void cargarPagina(false);
    });
    qm('[data-mostrador-compartir]').addEventListener('click', compartirCatalogo);
    qm('[data-mostrador-lista]').addEventListener('click', function (e) {
      var foto = e.target.closest('[data-mostrador-foto]');
      if (foto) {
        var pi = Number(foto.getAttribute('data-mostrador-foto'));
        var prod = vm.filas[pi];
        if (!prod) return;
        var fotos = urlsFotosProducto(prod);
        if (!fotos.length) return;
        if (global.GeomotorVisorFoto && global.GeomotorVisorFoto.abrir) {
          global.GeomotorVisorFoto.abrir(fotos, 0);
        }
        return;
      }
      var b = e.target.closest('[data-mostrador-compartir-fila]');
      if (!b) return;
      compartirArticulo(vm.filas[Number(b.getAttribute('data-mostrador-compartir-fila'))]);
    });
    return true;
  }

  async function prepararMostrador() {
    if (!iniciarMostrador()) return;
    var estado = qm('[data-mostrador-estado]');
    if (!sesion()) {
      vm.avisoLista = 'Inicia sesión como administrador para ver datos reales.';
      nota(estado, vm.avisoLista, 'error');
      pintarVisor();
      return;
    }
    if (vm.cargaLista) return vm.cargaLista;
    nota(estado, cache.tiendas ? '' : 'Cargando vendedores…', '');
    vm.cargaLista = cargarTiendas(false)
      .then(function (r) {
        if (!r.ok) {
          vm.avisoLista = r.error;
          nota(estado, r.error, 'error');
        } else {
          vm.avisoLista = '';
          nota(estado, '', '');
        }
        vm.buscador.pintar();
        pintarVisor();
      })
      .finally(function () {
        vm.cargaLista = null;
      });
    return vm.cargaLista;
  }

  /** Lo llama Apify (onAbrirVisor): abre el catalogo de ese usuario, sin compartir. */
  function abrirVisor(o) {
    if (!iniciarMostrador()) return;
    vm.userId = o.userId;
    vm.nombre = o.nombre || '';
    vm.tituloVisita = o.nombre || '';
    vm.ocultarCompartir = o.ocultarCompartir !== false;
    vm.vertical = o.vertical === 'moto' ? 'moto' : 'auto';
    vm.solo = true;
    qm('[data-mostrador-solo-activos]').checked = true;
    vm.buscador.input.value = vm.nombre;
    void abrirCatalogo();
    void prepararMostrador();
  }

  /** Apify borro una vitrina: se limpia la lista y, si estaba abierta, el visor. */
  function vitrinaReiniciada(o) {
    cache.tiendas = null;
    cache.cargadoEn = 0;
    if (!vm.iniciado) return;
    if (o && o.userId && vm.userId === o.userId) {
      vm.userId = '';
      vm.nombre = '';
      vm.tituloVisita = '';
      vm.ocultarCompartir = false;
      vm.seq += 1;
      vm.filas = [];
      vm.buscador.input.value = '';
      nota(qm('[data-mostrador-nota]'), '', '');
      pintarVisor();
    }
    void prepararMostrador();
  }

  /** Lista de vendedores obsoleta (Apify importo, creo cuentas...): la proxima apertura recarga. */
  function invalidarTiendas() {
    cache.cargadoEn = 0;
  }

  /* ================= DESCARGA DE PUBLICACIONES ACTIVAS ================= */

  var dl = {
    raiz: null,
    buscador: null,
    iniciado: false,
    vertical: 'auto',
    tiendaId: '',
    ocupado: false,
    cargaLista: null,
    avisoLista: '',
  };

  function qd(sel) {
    return dl.raiz ? dl.raiz.querySelector(sel) : null;
  }

  function listaDescarga() {
    return cache.tiendas ? tiendasDescarga(cache.tiendas, dl.vertical) : [];
  }

  function tiendaDescargaElegida() {
    var lista = listaDescarga();
    for (var i = 0; i < lista.length; i += 1) if (lista[i].id === dl.tiendaId) return lista[i];
    return null;
  }

  function pintarDescarga() {
    if (!dl.raiz) return;
    var lista = listaDescarga();
    var sinVendedores = cache.tiendas != null && lista.length === 0;
    qd('[data-descarga-sin-vendedores]').hidden = !sinVendedores;
    qd('[data-descarga-btn]').disabled = dl.ocupado || !tiendaDescargaElegida();
    qd('[data-descarga-btn]').textContent = dl.ocupado ? 'Preparando Excel…' : 'Descargar Excel';
    if (dl.buscador) dl.buscador.pintar();
  }

  function hojaCategorias(vertical) {
    var XLSX = global.XLSX;
    var cats = vertical === 'moto' ? CATEGORIAS_MOTO : CATEGORIAS_AUTO;
    var ws = XLSX.utils.aoa_to_sheet([['categoria']].concat(cats.map(function (c) { return [c]; })));
    ws['!cols'] = [{ wch: Math.max.apply(null, [12].concat(cats.map(function (c) { return c.length; }))) + 2 }];
    return ws;
  }

  function precioParaExcel(valor) {
    if (valor == null || !Number.isFinite(Number(valor))) return '';
    var n = Math.round(Number(valor) * 100) / 100;
    return Number.isInteger(n) ? String(n) : n.toFixed(2);
  }

  function cantidadParaExcel(valor) {
    if (valor == null || !Number.isFinite(Number(valor))) return '';
    return String(Math.max(0, Math.trunc(Number(valor))));
  }

  /** filaPublicacionActivaExcel: codigo, nombre, categoria, comentarios, precio, moneda, cantidad. */
  function filaExcel(p) {
    var comentarios = String(p.comentarios == null ? '' : p.comentarios).trim() || String(p.descripcion == null ? '' : p.descripcion).trim();
    return [
      String(p.codigo == null ? '' : p.codigo).trim(),
      String(p.nombre == null ? '' : p.nombre).trim(),
      String(p.categoria == null ? '' : p.categoria).trim(),
      comentarios,
      precioParaExcel(p.precio_usd),
      esMonedaBolivar(p.moneda) ? 'BS' : 'USD',
      cantidadParaExcel(p.stock_actual),
    ];
  }

  /**
   * Productos activos y aprobados (stock null o >0) de las tiendas dadas, en lotes de 1000.
   * Devuelve { ok, productos } o { ok:false, error }.
   */
  async function leerPublicacionesActivas(tiendaIds, vertical) {
    var productos = [];
    var desde = 0;
    var conCodigo = true;
    while (true) {
      var cols = conCodigo
        ? 'codigo,nombre,categoria,comentarios,descripcion,precio_usd,moneda,stock_actual'
        : 'nombre,categoria,comentarios,descripcion,precio_usd,moneda,stock_actual';
      var ruta =
        '/rest/v1/productos?select=' + cols +
        '&tienda_id=in.(' + tiendaIds.map(enc).join(',') + ')' +
        '&vertical=eq.' + enc(vertical) +
        '&activo=eq.true' +
        '&aprobacion_publica=eq.aprobado' +
        '&or=' + enc('(stock_actual.is.null,stock_actual.gt.0)') +
        '&order=nombre.asc&order=id.asc&offset=' + desde + '&limit=' + PAGE_EXCEL;
      var r = await llamar(ruta);
      if (r.error) {
        if (conCodigo && errorPorColumnaCodigo(r.error.message)) {
          conCodigo = false;
          continue;
        }
        return { ok: false, error: r.error.message || 'No se pudieron leer las publicaciones.' };
      }
      var lote = Array.isArray(r.data) ? r.data : [];
      productos.push.apply(productos, lote);
      if (lote.length < PAGE_EXCEL) break;
      desde += PAGE_EXCEL;
    }
    return { ok: true, productos: productos };
  }

  /** Arma el .xlsx (hojas Productos y Categorias) y lo baja. Devuelve { ok, total, sinCodigo } o { ok:false, error }. */
  function escribirExcel(productos, vertical, nombreArchivo) {
    var XLSX = global.XLSX;
    if (!XLSX || !XLSX.utils) return { ok: false, error: 'Falta vendor/xlsx.full.min.js en la maqueta.' };
    var filas = productos.map(filaExcel);
    var ws = XLSX.utils.aoa_to_sheet(
      [['codigo', 'nombre', 'categoria', 'comentarios', 'precio', 'moneda', 'cantidad']].concat(filas)
    );
    ws['!cols'] = [{ wch: 18 }, { wch: 34 }, { wch: 28 }, { wch: 42 }, { wch: 10 }, { wch: 8 }, { wch: 10 }];
    var wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Productos');
    XLSX.utils.book_append_sheet(wb, hojaCategorias(vertical), 'Categorias');
    XLSX.writeFile(wb, nombreArchivo, { compression: true });
    return {
      ok: true,
      total: filas.length,
      sinCodigo: filas.filter(function (f) { return !f[0]; }).length,
    };
  }

  function mensajeListo(res, deQuien) {
    var quien = deQuien ? ' de ' + deQuien : '';
    return res.sinCodigo > 0
      ? 'Listo: ' + res.total + ' publicación(es) activa(s)' + quien + '. ' + res.sinCodigo +
        ' no tienen código: complétalo antes de volver a subir el archivo en Sincronizar.'
      : 'Listo: ' + res.total + ' publicación(es) activa(s)' + quien +
        '. Puedes modificar el archivo y volver a subirlo en Sincronizar inventario. Las fotos no se cambian.';
  }

  async function descargarAdmin() {
    var t = tiendaDescargaElegida();
    var msg = qd('[data-descarga-mensaje]');
    if (!t) {
      nota(msg, 'Elige el vendedor para bajar su archivo.', 'error');
      return;
    }
    if (dl.ocupado) return;
    dl.ocupado = true;
    pintarDescarga();
    nota(msg, '', '');
    try {
      var etiqueta = dl.vertical === 'moto' ? 'motocicleta' : 'automóvil';
      var vendedor = nombreTienda(t) || t.id;
      var r = await leerPublicacionesActivas([t.id], dl.vertical);
      if (!r.ok) {
        nota(msg, r.error, 'error');
        return;
      }
      if (r.productos.length === 0) {
        nota(msg, vendedor + ' no tiene publicaciones activas de ' + etiqueta + '.', 'error');
        return;
      }
      var sufijo = dl.vertical === 'moto' ? 'motocicleta' : 'automovil';
      var res = escribirExcel(r.productos, dl.vertical, 'publicaciones-activas-' + slugArchivo(vendedor) + '-' + sufijo + '.xlsx');
      if (!res.ok) nota(msg, res.error, 'error');
      else nota(msg, mensajeListo(res, vendedor), 'ok');
    } catch (e) {
      nota(msg, e instanceof Error ? e.message : 'No se pudo generar el Excel.', 'error');
    } finally {
      dl.ocupado = false;
      pintarDescarga();
    }
  }

  function iniciarDescarga() {
    if (dl.iniciado) return true;
    dl.raiz = document.querySelector('[data-rol="admin"] [data-admin-descarga]');
    if (!dl.raiz) return false;
    dl.iniciado = true;

    dl.buscador = crearBuscador(qd('[data-descarga-buscador]'), {
      mostrarSinTexto: true,
      lista: listaDescarga,
      id: function (t) { return t.id; },
      etiqueta: etiquetaDescarga,
      coincide: coincideTienda,
      elegidoId: function () { return dl.tiendaId; },
      textoSinElegir: function () { return ''; },
      sinLista: function () { return dl.avisoLista || 'No hay vendedores activos en esta vertical.'; },
      onElegir: function (t) {
        dl.tiendaId = t.id;
        nota(qd('[data-descarga-mensaje]'), '', '');
        pintarDescarga();
      },
      onDeseleccionar: function () {
        dl.tiendaId = '';
        pintarDescarga();
      },
    });

    qd('[data-descarga-vertical]').addEventListener('change', function (e) {
      dl.vertical = e.target.value === 'moto' ? 'moto' : 'auto';
      dl.tiendaId = '';
      nota(qd('[data-descarga-mensaje]'), '', '');
      pintarDescarga();
    });
    qd('[data-descarga-btn]').addEventListener('click', function () {
      void descargarAdmin();
    });
    return true;
  }

  async function prepararDescarga() {
    if (!iniciarDescarga()) return;
    var msg = qd('[data-descarga-mensaje]');
    if (!sesion()) {
      dl.avisoLista = 'Inicia sesión como administrador para ver datos reales.';
      nota(msg, dl.avisoLista, 'error');
      pintarDescarga();
      return;
    }
    if (dl.cargaLista) return dl.cargaLista;
    dl.cargaLista = cargarTiendas(false)
      .then(function (r) {
        if (!r.ok) {
          dl.avisoLista = r.error;
          nota(msg, r.error, 'error');
        } else {
          dl.avisoLista = '';
          if (msg && msg.classList.contains('error')) nota(msg, '', '');
        }
        pintarDescarga();
      })
      .finally(function () {
        dl.cargaLista = null;
      });
    return dl.cargaLista;
  }

  /* ---------- Descarga del propio vendedor (panel de vendedor) ---------- */

  /**
   * Igual que DescargarPublicacionesActivas (vendedor):
   * todas las tiendas del user_id, productos activo+aprobado de la vertical del panel,
   * stock null o >0, Excel con COLUMNAS_PUBLICACION_ACTIVA (sin fotos).
   */
  async function descargarVendedor(boton, msg) {
    var s = sesion();
    if (!s || !s.user) {
      nota(msg, 'Inicia sesión como vendedor para descargar tus publicaciones.', 'error');
      return;
    }
    var api = global.GeomotorPanelVendedor;
    var vertical =
      api && typeof api.getVertical === 'function' && api.getVertical() === 'moto'
        ? 'moto'
        : 'auto';
    boton.disabled = true;
    boton.textContent = 'Preparando Excel…';
    nota(msg, 'Preparando Excel…', '');
    try {
      var t = await llamar('/rest/v1/tiendas?select=id&user_id=eq.' + enc(s.user.id));
      if (t.error) throw new Error(t.error.message || 'No se pudo cargar tu tienda.');
      var ids = (Array.isArray(t.data) ? t.data : []).map(function (x) { return x.id; });
      if (ids.length === 0) {
        nota(msg, 'No hay una tienda asociada a tu usuario. Completa Mi perfil.', 'error');
        return;
      }
      var r = await leerPublicacionesActivas(ids, vertical);
      if (!r.ok) {
        nota(msg, r.error, 'error');
        return;
      }
      var etiqueta = vertical === 'moto' ? 'motocicleta' : 'automóvil';
      if (r.productos.length === 0) {
        nota(msg, 'No tienes publicaciones activas de ' + etiqueta + ' para descargar.', 'error');
        return;
      }
      var res = escribirExcel(
        r.productos,
        vertical,
        'publicaciones-activas-' + (vertical === 'moto' ? 'motocicleta' : 'automovil') + '.xlsx'
      );
      if (!res.ok) nota(msg, res.error, 'error');
      else nota(msg, mensajeListo(res, ''), 'ok');
    } catch (e) {
      nota(msg, e instanceof Error ? e.message : 'No se pudo generar el Excel.', 'error');
    } finally {
      boton.disabled = false;
      boton.textContent = 'Descargar publicaciones activas (.xlsx)';
    }
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-vendedor-descarga]') : null;
    if (!b) return;
    var panel = b.closest('[data-panel]');
    var msg = panel ? panel.querySelector('[data-vendedor-descarga-mensaje]') : null;
    void descargarVendedor(b, msg);
  });

  /* ================= VISOR DEL PROPIO VENDEDOR ================= */

  var vv = {
    raiz: null,
    iniciado: false,
    userId: '',
    nombre: '',
    vertical: 'auto',
    tiendaIds: [],
    tiendas: [],
    filas: [],
    total: null,
    hayMas: false,
    conCodigo: true,
    solo: true,
    texto: '',
    cargando: false,
    seq: 0,
    resSeq: 0,
    temporizador: null,
  };

  function qv(sel) {
    return vv.raiz ? vv.raiz.querySelector(sel) : null;
  }

  function rutaProductosVendedor(opts) {
    var cols = vv.conCodigo
      ? 'id,nombre,codigo,descripcion,categoria,marca,modelo,anio,precio_usd,moneda,imagen_url,imagenes_extra,activo,vertical,disponibilidad_aviso,es_oferta,stock_actual,stock_confirmado_at,created_at'
      : 'id,nombre,descripcion,categoria,marca,modelo,anio,precio_usd,moneda,imagen_url,imagenes_extra,activo,vertical,disponibilidad_aviso,es_oferta,stock_actual,stock_confirmado_at,created_at';
    var ruta =
      '/rest/v1/productos?select=' + cols +
      '&tienda_id=in.(' + vv.tiendaIds.map(enc).join(',') + ')' +
      '&vertical=eq.' + enc(vv.vertical);
    if (opts.estado === 'activos') ruta += '&activo=eq.true';
    if (opts.estado === 'pausados') ruta += '&activo=eq.false';
    if (opts.texto) ruta += aplicarFiltroTexto(opts.texto, vv.conCodigo);
    return ruta;
  }

  async function contarProductosVendedor(estado) {
    var ruta = rutaProductosVendedor({ estado: estado, texto: '' }).replace(/select=[^&]*/, 'select=id');
    var r = await llamar(ruta + '&limit=1', { prefer: 'count=exact' });
    if (r.error) return null;
    return r.count != null ? r.count : Array.isArray(r.data) ? r.data.length : 0;
  }

  function tiendaParaCompartirVendedor() {
    if (!vv.tiendas.length) return null;
    for (var i = 0; i < vv.tiendas.length; i += 1) {
      if (verticalDe(vv.tiendas[i]) === vv.vertical) return vv.tiendas[i];
    }
    return vv.tiendas[0];
  }

  function pintarFilasVendedor(opts) {
    pintarListaMostrador(qv('[data-vend-mostrador-lista]'), vv.filas, {
      cargando: vv.cargando,
      textoBusqueda: vv.texto.trim(),
      ocultarCompartir: false,
      appendDesde: opts && opts.appendDesde,
    });
  }

  function pintarPieCargaVendedor() {
    var contador = qv('[data-vend-mostrador-contador]');
    if (contador) {
      contador.textContent = vv.cargando && !vv.filas.length
        ? '…'
        : vv.total != null
          ? fmtNum(vv.filas.length) + '/' + fmtNum(vv.total)
          : fmtNum(vv.filas.length) + (vv.hayMas ? '/…' : '/' + fmtNum(vv.filas.length));
      contador.title =
        vv.total != null
          ? 'Mostrando ' + vv.filas.length + ' de ' + vv.total + ' artículos (páginas de 40)'
          : 'Artículos cargados en pantalla';
    }
    var bMas = qv('[data-vend-mostrador-mas]');
    if (bMas) {
      bMas.hidden = !vv.hayMas;
      bMas.disabled = vv.cargando;
      bMas.textContent = vv.cargando ? 'Cargando…' : 'Cargar más (40)';
    }
  }

  function pintarVisorVendedor() {
    // Título/resumen del visor van ocultos: el encabezado del panel ya trae tienda y total.
    var titulo = qv('[data-vend-mostrador-titulo]');
    if (titulo) {
      titulo.hidden = true;
      titulo.textContent = '';
    }
    var resumen = qv('[data-vend-mostrador-resumen]');
    if (resumen) {
      resumen.hidden = true;
      resumen.textContent = '';
    }
    pintarPieCargaVendedor();
    var bComp = qv('[data-vend-mostrador-compartir]');
    if (bComp) {
      var tiendaShare = tiendaParaCompartirVendedor();
      bComp.disabled = !tiendaShare;
      var nombreShare = tiendaShare ? (nombreTienda(tiendaShare) || 'tu tienda') : 'tu tienda';
      bComp.title = tiendaShare
        ? 'Compartir catálogo completo por WhatsApp'
        : 'No hay tienda para compartir';
      bComp.setAttribute(
        'aria-label',
        tiendaShare
          ? 'Compartir catálogo completo de ' + nombreShare + ' por WhatsApp'
          : 'No hay tienda para compartir'
      );
    }
    var selV = qv('[data-vend-mostrador-vertical]');
    if (selV && selV.value !== vv.vertical) selV.value = vv.vertical;
    var cajaVert = qv('[data-vend-mostrador-vertical-caja]');
    if (cajaVert) {
      var verts = {};
      vv.tiendas.forEach(function (t) {
        verts[verticalDe(t)] = true;
      });
      // Solo muestra el selector si el vendedor tiene ambas verticales.
      cajaVert.hidden = !(verts.auto && verts.moto);
    }
    pintarFilasVendedor();
  }

  async function pintarResumenVendedor(seq) {
    // El resumen detallado ya no se pinta en el visor (evita info duplicada).
    var resSeq = vv.resSeq;
    await Promise.all([
      contarProductosVendedor('todos'),
      contarProductosVendedor('pausados'),
      llamar('/rest/v1/rpc/vendedor_conteo_contactos', { metodo: 'POST', cuerpo: {} }),
    ]);
    if (resSeq !== vv.resSeq || seq !== vv.seq) return;
  }

  async function cargarPaginaVendedor(reiniciar) {
    if (!vv.userId || vv.tiendaIds.length === 0) {
      vv.filas = [];
      vv.total = vv.tiendaIds.length === 0 ? 0 : null;
      vv.hayMas = false;
      vv.cargando = false;
      pintarVisorVendedor();
      return;
    }
    var seq = vv.seq;
    var offset = reiniciar ? 0 : vv.filas.length;
    var prevLen = reiniciar ? 0 : vv.filas.length;
    vv.cargando = true;
    if (reiniciar) {
      vv.filas = [];
      pintarVisorVendedor();
    } else {
      pintarPieCargaVendedor();
    }
    var textoUsado = vv.texto.trim();
    var r;
    while (true) {
      r = await llamar(
        rutaProductosVendedor({ estado: vv.solo ? 'activos' : 'todos', texto: textoUsado }) +
          '&order=nombre.asc&order=id.asc&limit=' + PAGE_VISOR_VENDEDOR + '&offset=' + offset,
        { prefer: reiniciar ? 'count=exact' : undefined }
      );
      if (r.error && vv.conCodigo && errorPorColumnaCodigo(r.error.message)) {
        vv.conCodigo = false;
        continue;
      }
      break;
    }
    if (seq !== vv.seq) return;
    vv.cargando = false;
    if (r.error) {
      nota(qv('[data-vend-mostrador-nota]'), r.error.message || 'No se pudo cargar el catálogo.', 'error');
      vv.hayMas = false;
      pintarVisorVendedor();
      return;
    }
    nota(qv('[data-vend-mostrador-nota]'), '', '');
    var filas = Array.isArray(r.data) ? r.data : [];
    if (reiniciar) {
      vv.filas = filas;
      vv.total = r.count != null ? r.count : null;
      vv.hayMas = vv.total != null ? vv.filas.length < vv.total : filas.length === PAGE_VISOR_VENDEDOR;
      pintarVisorVendedor();
      return;
    }
    var vistos = {};
    vv.filas.forEach(function (p) { vistos[p.id] = true; });
    vv.filas = vv.filas.concat(filas.filter(function (p) { return !vistos[p.id]; }));
    vv.hayMas = vv.total != null ? vv.filas.length < vv.total : filas.length === PAGE_VISOR_VENDEDOR;
    pintarFilasVendedor({ appendDesde: prevLen });
    pintarPieCargaVendedor();
  }

  async function abrirCatalogoVendedor() {
    vv.seq += 1;
    vv.resSeq += 1;
    var seq = vv.seq;
    vv.filas = [];
    vv.total = null;
    vv.hayMas = false;
    vv.tiendaIds = [];
    vv.tiendas = [];
    vv.texto = '';
    vv.conCodigo = true;
    var input = qv('[data-vend-mostrador-texto]');
    if (input) input.value = '';
    nota(qv('[data-vend-mostrador-nota]'), '', '');
    if (!vv.userId) {
      pintarVisorVendedor();
      return;
    }
    vv.cargando = true;
    pintarVisorVendedor();
    var r = await llamar(
      '/rest/v1/tiendas?select=id,nombre,nombre_comercial,vertical&user_id=eq.' + enc(vv.userId)
    );
    if (seq !== vv.seq) return;
    if (r.error) {
      vv.cargando = false;
      nota(qv('[data-vend-mostrador-nota]'), r.error.message || 'Error al cargar tu tienda.', 'error');
      pintarVisorVendedor();
      return;
    }
    vv.tiendas = Array.isArray(r.data) ? r.data : [];
    vv.tiendaIds = vv.tiendas.map(function (t) { return t.id; });
    if (!vv.nombre && vv.tiendas[0]) vv.nombre = nombreTienda(vv.tiendas[0]) || 'Tu catálogo';
    void pintarResumenVendedor(seq);
    await cargarPaginaVendedor(true);
  }

  function buscarVendedorConRetraso(inmediato) {
    if (vv.temporizador) global.clearTimeout(vv.temporizador);
    vv.temporizador = global.setTimeout(function () {
      vv.temporizador = null;
      vv.seq += 1;
      if (vv.userId) void cargarPaginaVendedor(true);
    }, inmediato ? 0 : 350);
  }

  function compartirCatalogoVendedor() {
    var t = tiendaParaCompartirVendedor();
    if (!t || !t.id) return;
    var url = DOMINIO_PUBLICO + rutaVertical(vv.vertical) + '?tienda=' + encodeURIComponent(t.id);
    abrirWhatsapp(mensajeWhatsappCompartirCatalogoVendedor(nombreTienda(t), url));
  }

  function compartirArticuloVendedor(p) {
    if (!p || p.activo === false || !p.id) return;
    var v = p.vertical === 'moto' || p.vertical === 'auto' ? p.vertical : vv.vertical;
    var url = DOMINIO_PUBLICO + rutaVertical(v) + '?repuesto=' + encodeURIComponent(p.id);
    abrirWhatsapp(mensajeWhatsappCompartirRepuesto(p.nombre, url));
  }

  function iniciarMostradorVendedor() {
    if (vv.iniciado) return true;
    vv.raiz = document.querySelector('[data-rol="vendedor"] [data-vendedor-mostrador]');
    if (!vv.raiz) return false;
    vv.iniciado = true;

    qv('[data-vend-mostrador-vertical]').addEventListener('change', function (e) {
      vv.vertical = e.target.value === 'moto' ? 'moto' : 'auto';
      void abrirCatalogoVendedor();
    });
    qv('[data-vend-mostrador-solo-activos]').addEventListener('change', function (e) {
      vv.solo = e.target.checked;
      vv.seq += 1;
      void cargarPaginaVendedor(true);
    });
    qv('[data-vend-mostrador-texto]').addEventListener('input', function (e) {
      vv.texto = e.target.value;
      buscarVendedorConRetraso(false);
    });
    qv('[data-vend-mostrador-form]').addEventListener('submit', function (e) {
      e.preventDefault();
      vv.texto = qv('[data-vend-mostrador-texto]').value;
      buscarVendedorConRetraso(true);
    });
    qv('[data-vend-mostrador-mas]').addEventListener('click', function () {
      if (!vv.cargando && vv.hayMas) void cargarPaginaVendedor(false);
    });
    qv('[data-vend-mostrador-compartir]').addEventListener('click', compartirCatalogoVendedor);
    qv('[data-vend-mostrador-lista]').addEventListener('click', function (e) {
      var foto = e.target.closest('[data-mostrador-foto]');
      if (foto) {
        var pi = Number(foto.getAttribute('data-mostrador-foto'));
        var prod = vv.filas[pi];
        if (!prod) return;
        var fotos = urlsFotosProducto(prod);
        if (!fotos.length) return;
        if (global.GeomotorVisorFoto && global.GeomotorVisorFoto.abrir) {
          global.GeomotorVisorFoto.abrir(fotos, 0);
        }
        return;
      }
      var b = e.target.closest('[data-mostrador-compartir-fila]');
      if (!b) return;
      compartirArticuloVendedor(vv.filas[Number(b.getAttribute('data-mostrador-compartir-fila'))]);
    });
    return true;
  }

  async function prepararMostradorVendedor() {
    if (!iniciarMostradorVendedor()) return;
    var estado = qv('[data-vend-mostrador-estado]');
    var s = sesion();
    if (!s || !s.user) {
      nota(estado, 'Inicia sesión como vendedor para ver tu catálogo real.', 'error');
      vv.userId = '';
      vv.filas = [];
      pintarVisorVendedor();
      return;
    }
    nota(estado, '', '');
    vv.userId = s.user.id;
    var api = global.GeomotorPanelVendedor;
    var tienda = api && api.getTienda ? api.getTienda() : null;
    if (tienda) {
      vv.vertical = tienda.vertical === 'moto' ? 'moto' : 'auto';
      vv.nombre = nombreTienda(tienda) || 'Tu catálogo';
    } else if (api && api.refrescar) {
      try {
        var res = await api.refrescar();
        tienda = api.getTienda ? api.getTienda() : null;
        if (tienda) {
          vv.vertical = tienda.vertical === 'moto' ? 'moto' : 'auto';
          vv.nombre = nombreTienda(tienda) || 'Tu catálogo';
        }
        if (res && res.error) nota(estado, res.error, 'error');
      } catch (e) {
        /* sigue con lo que haya */
      }
    }
    await abrirCatalogoVendedor();
  }

  /* ---------- Reinicio al cerrar sesion ---------- */

  function limpiar() {
    cache.tiendas = null;
    cache.cargadoEn = 0;
    vm.userId = '';
    vm.nombre = '';
    vm.filas = [];
    vm.seq += 1;
    vv.userId = '';
    vv.nombre = '';
    vv.filas = [];
    vv.seq += 1;
    dl.tiendaId = '';
    if (vm.iniciado) {
      vm.buscador.input.value = '';
      pintarVisor();
      vm.buscador.pintar();
    }
    if (vv.iniciado) pintarVisorVendedor();
    if (dl.iniciado) pintarDescarga();
  }

  global.GeomotorPanelAdminMostrador = {
    prepararMostrador: prepararMostrador,
    prepararMostradorVendedor: prepararMostradorVendedor,
    prepararDescarga: prepararDescarga,
    abrirVisor: abrirVisor,
    vitrinaReiniciada: vitrinaReiniciada,
    invalidarTiendas: invalidarTiendas,
    limpiar: limpiar,
    // Compartido con otras pantallas de la maqueta.
    leerPublicacionesActivas: leerPublicacionesActivas,
    escribirExcel: escribirExcel,
    vitrinaMuestraVisita: vitrinaMuestraVisita,
  };
})(typeof window !== 'undefined' ? window : globalThis);

/**
 * Gestion de fotos del panel vendedor.
 * Mismo criterio que GestionFotosAdmin / produccion:
 * carga todo el catalogo y filtra en cliente con productoCoincideTextoFlexible.
 */
(function (global) {
  var PAGE_LOAD = 1000;
  var PAGE_VISTA = 60;
  var CHUNK_IDS = 80;
  var MAX_MB = 2;
  var MAX_BYTES = MAX_MB * 1024 * 1024;
  var SELECT_CON = 'id,nombre,codigo,imagen_url,imagenes_extra,vertical,activo';
  var SELECT_SIN = 'id,nombre,imagen_url,imagenes_extra,vertical,activo';

  var ST = {
    listo: false,
    productos: [],
    conCodigo: true,
    busqueda: '',
    alcance: 'sin_foto',
    seleccionados: {},
    archivos: [null, null, null, null],
    previews: [null, null, null, null],
    cargando: false,
    aplicando: false,
    visibles: PAGE_VISTA,
    tiendaIds: [],
    vertical: 'auto',
    filtrarVertical: false,
    errorCarga: '',
    peticion: 0,
  };

  /** Editor de un producto (EditorFotosProductoModal). */
  var EDIT = {
    abierto: false,
    productoId: '',
    principalUrl: null,
    extras: [null, null, null, null],
    nuevaPrincipal: null,
    nuevosExtras: [null, null, null, null],
    previewPrincipal: null,
    previewExtras: [null, null, null, null],
    guardando: false,
  };

  function cfg() {
    return global.GEOMOTOR_SUPABASE || null;
  }

  function sesion() {
    return global.GeomotorAuthMaqueta && global.GeomotorAuthMaqueta.leerSesion
      ? global.GeomotorAuthMaqueta.leerSesion()
      : null;
  }

  function baseUrl() {
    return String(cfg().url).replace(/\/$/, '');
  }

  async function accessToken() {
    var auth = global.GeomotorAuthMaqueta;
    if (auth && typeof auth.tokenVigente === 'function') {
      var tk = await auth.tokenVigente();
      if (tk) return tk;
      tk = await auth.tokenVigente({ forzar: true });
      if (tk) return tk;
      throw new Error('Tu sesión caducó. Cierra sesión y vuelve a iniciar sesión.');
    }
    var s = sesion();
    if (!s || !s.access_token) {
      throw new Error('Sesión o configuración Supabase no disponible.');
    }
    return s.access_token;
  }

  async function headersAuth(extra) {
    var c = cfg();
    var tk = await accessToken();
    if (!c || !c.anonKey) {
      throw new Error('Falta maqueta/env.local.js.');
    }
    var h = {
      apikey: c.anonKey,
      Authorization: 'Bearer ' + tk,
      Accept: 'application/json',
    };
    if (extra) {
      for (var k in extra) h[k] = extra[k];
    }
    return h;
  }

  function esJwtExpired(msg) {
    return /jwt expired|invalid jwt|session.*expired/i.test(String(msg || ''));
  }

  function escapeHtml(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function raiz() {
    return document.querySelector('[data-rol="vendedor"] [data-vendedor-fotos]');
  }

  function errorPorColumnaCodigo(msg) {
    var m = String(msg || '').toLowerCase();
    return m.indexOf('codigo') >= 0 && (m.indexOf('does not exist') >= 0 || m.indexOf('column') >= 0);
  }

  function tieneFotoPrincipal(p) {
    return Boolean(p.imagen_url && String(p.imagen_url).trim());
  }

  function nFotosProducto(p) {
    var n = 0;
    if (tieneFotoPrincipal(p)) n += 1;
    if (Array.isArray(p.imagenes_extra)) {
      for (var i = 0; i < p.imagenes_extra.length; i += 1) {
        if (typeof p.imagenes_extra[i] === 'string' && p.imagenes_extra[i].trim()) n += 1;
      }
    }
    return n;
  }

  /** Mismo criterio que GestionFotosAdmin: solo nombre + codigo. */
  function coincide(p, texto) {
    var BC = global.BusquedaCanon;
    if (!BC) return false;
    if (!String(texto || '').trim()) return true;
    if (typeof BC.productoCoincideTextoFlexible === 'function') {
      return BC.productoCoincideTextoFlexible([p.nombre, p.codigo], texto);
    }
    return BC.textoCoincideCamposCanonico([p.nombre, p.codigo], texto);
  }

  function porBusqueda() {
    var texto = ST.busqueda;
    if (!String(texto || '').trim()) return ST.productos.slice();
    return ST.productos.filter(function (p) {
      return coincide(p, texto);
    });
  }

  function objetivosDe(lista) {
    if (ST.alcance === 'seleccionados') {
      return lista.filter(function (p) {
        return ST.seleccionados[p.id];
      });
    }
    if (ST.alcance === 'sin_foto') {
      return lista.filter(function (p) {
        return !tieneFotoPrincipal(p);
      });
    }
    return lista;
  }

  function listaVisible(porB, objs) {
    return ST.alcance === 'seleccionados' ? porB : objs;
  }

  function nota(texto, clase) {
    var el = raiz() && raiz().querySelector('[data-vf-nota]');
    if (!el) return;
    el.hidden = !texto;
    el.textContent = texto || '';
    el.classList.toggle('error', clase === 'error');
    el.classList.toggle('ok', clase === 'ok');
  }

  function textoEstado(lista, porB, objs) {
    if (ST.cargando) return 'Cargando productos…';
    if (ST.errorCarga) return ST.errorCarga;
    var total = ST.productos.length;
    if (!total) return 'Aún no tienes productos. Publícalos en Publicar y vuelve aquí.';
    var b = ST.busqueda.trim();
    if (b) {
      var sufijo = '.';
      if (ST.alcance === 'sin_foto' && porB.length > 0 && objs.length === 0) {
        sufijo = '. Todos ya tienen foto principal.';
      }
      return 'Búsqueda «' + b + '»: ' + lista.length + ' mostrado(s) de ' + total + sufijo;
    }
    if (ST.alcance === 'sin_foto') return 'Sin foto principal: ' + objs.length + ' de ' + total + '.';
    return 'Catálogo: ' + total + ' producto(s).';
  }

  async function restGet(path, reintento) {
    var res = await fetch(baseUrl() + path, { headers: await headersAuth() });
    var text = await res.text();
    var data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch (e) {
      data = null;
    }
    if (!res.ok) {
      var msg = (data && (data.message || data.error_description || data.msg)) || text || res.status;
      if (!reintento && esJwtExpired(msg) && global.GeomotorAuthMaqueta) {
        await global.GeomotorAuthMaqueta.tokenVigente({ forzar: true });
        return restGet(path, true);
      }
      if (esJwtExpired(msg)) {
        throw new Error('Tu sesión caducó. Cierra sesión y vuelve a iniciar sesión.');
      }
      throw new Error(String(msg).slice(0, 220));
    }
    return data;
  }

  async function restPatch(path, cuerpo, reintento) {
    var res = await fetch(baseUrl() + path, {
      method: 'PATCH',
      headers: await headersAuth({
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      }),
      body: JSON.stringify(cuerpo),
    });
    if (!res.ok) {
      var text = await res.text();
      var data = null;
      try {
        data = text ? JSON.parse(text) : null;
      } catch (e) {
        data = null;
      }
      var msg = (data && (data.message || data.error_description || data.msg)) || text || res.status;
      if (!reintento && esJwtExpired(msg) && global.GeomotorAuthMaqueta) {
        await global.GeomotorAuthMaqueta.tokenVigente({ forzar: true });
        return restPatch(path, cuerpo, true);
      }
      if (esJwtExpired(msg)) {
        throw new Error('Tu sesión caducó. Cierra sesión y vuelve a iniciar sesión.');
      }
      throw new Error(String(msg).slice(0, 220));
    }
  }

  async function subirStorage(path, archivo, reintento) {
    var c = cfg();
    var tk = await accessToken();
    var ruta = path
      .split('/')
      .map(encodeURIComponent)
      .join('/');
    var res = await fetch(baseUrl() + '/storage/v1/object/productos/' + ruta, {
      method: 'POST',
      headers: {
        apikey: c.anonKey,
        Authorization: 'Bearer ' + tk,
        'Content-Type': archivo.type || 'application/octet-stream',
        'cache-control': 'max-age=3600',
        'x-upsert': 'true',
      },
      body: archivo,
    });
    if (!res.ok) {
      var text = await res.text();
      var data = null;
      try {
        data = text ? JSON.parse(text) : null;
      } catch (e) {
        data = null;
      }
      var msg = (data && (data.message || data.error_description || data.msg)) || text || res.status;
      if (!reintento && esJwtExpired(msg) && global.GeomotorAuthMaqueta) {
        await global.GeomotorAuthMaqueta.tokenVigente({ forzar: true });
        return subirStorage(path, archivo, true);
      }
      if (esJwtExpired(msg)) {
        throw new Error('Tu sesión caducó. Cierra sesión y vuelve a iniciar sesión.');
      }
      throw new Error(String(msg).slice(0, 220));
    }
    return baseUrl() + '/storage/v1/object/public/productos/' + ruta + '?v=' + Date.now();
  }

  function extensionArchivo(nombre) {
    var ext = String(nombre || '')
      .split('.')
      .pop()
      .toLowerCase();
    return /^[a-z0-9]{1,5}$/.test(ext) && ext !== String(nombre || '').toLowerCase() ? ext : 'jpg';
  }

  async function cargarTiendas() {
    var s = sesion();
    if (!s || !s.user) throw new Error('Inicia sesion como vendedor.');
    var api = global.GeomotorPanelVendedor;
    var pref =
      api && typeof api.getVertical === 'function' && api.getVertical() === 'moto' ? 'moto' : 'auto';
    var rows = await restGet(
      '/rest/v1/tiendas?select=id,vertical&user_id=eq.' +
        encodeURIComponent(s.user.id) +
        '&order=created_at.asc'
    );
    var lista = Array.isArray(rows) ? rows : [];
    if (!lista.length) throw new Error('Esta cuenta no tiene tienda.');
    ST.tiendaIds = lista.map(function (t) {
      return t.id;
    });
    var match = null;
    for (var i = 0; i < lista.length; i += 1) {
      if ((lista[i].vertical === 'moto' ? 'moto' : 'auto') === pref) {
        match = lista[i];
        break;
      }
    }
    ST.vertical = match
      ? match.vertical === 'moto'
        ? 'moto'
        : 'auto'
      : lista[0].vertical === 'moto'
        ? 'moto'
        : 'auto';
  }

  /**
   * Igual que GestionFotosAdmin: todos los productos de la(s) tienda(s).
   * Sin filtrar por vertical en el servidor (evita catálogo vacío si vertical es null).
   */
  async function cargarTodosProductos() {
    if (!ST.tiendaIds.length) await cargarTiendas();
    var select = ST.conCodigo ? SELECT_CON : SELECT_SIN;
    var acumulado = [];
    var desde = 0;
    while (true) {
      var path =
        '/rest/v1/productos?select=' +
        select +
        '&tienda_id=in.(' +
        ST.tiendaIds.map(encodeURIComponent).join(',') +
        ')&order=nombre.asc&order=id.asc&offset=' +
        desde +
        '&limit=' +
        PAGE_LOAD;
      var lote;
      try {
        lote = await restGet(path);
      } catch (e) {
        var msg = e instanceof Error ? e.message : String(e);
        if (ST.conCodigo && errorPorColumnaCodigo(msg)) {
          ST.conCodigo = false;
          select = SELECT_SIN;
          desde = 0;
          acumulado = [];
          continue;
        }
        throw e;
      }
      var filas = Array.isArray(lote) ? lote : [];
      acumulado = acumulado.concat(filas);
      if (filas.length < PAGE_LOAD) break;
      desde += PAGE_LOAD;
    }
    if (ST.filtrarVertical) {
      acumulado = acumulado.filter(function (p) {
        var v = p.vertical === 'moto' ? 'moto' : 'auto';
        return v === ST.vertical || p.vertical == null || p.vertical === '';
      });
    }
    return acumulado;
  }

  function revocarPreviews() {
    for (var i = 0; i < ST.previews.length; i += 1) {
      if (ST.previews[i]) {
        try {
          URL.revokeObjectURL(ST.previews[i]);
        } catch (e) {
          /* ignore */
        }
        ST.previews[i] = null;
      }
    }
  }

  function limpiarArchivos() {
    revocarPreviews();
    ST.archivos = [null, null, null, null];
    var r = raiz();
    if (!r) return;
    r.querySelectorAll('[data-vf-archivo]').forEach(function (input) {
      input.value = '';
    });
  }

  function pintarSlots() {
    var r = raiz();
    if (!r) return;
    for (var i = 0; i < 4; i += 1) {
      var slot = r.querySelector('[data-vf-slot="' + i + '"]');
      if (!slot) continue;
      var preview = slot.querySelector('.vend-fotos-slot-preview');
      var archivo = ST.archivos[i];
      slot.classList.toggle('llena', !!archivo);
      if (!preview) continue;
      if (archivo) {
        if (!ST.previews[i]) ST.previews[i] = URL.createObjectURL(archivo);
        preview.innerHTML = '<img src="' + escapeHtml(ST.previews[i]) + '" alt="" />';
      } else {
        preview.innerHTML = '<span class="vend-fotos-slot-vacio">+ foto</span>';
      }
    }
  }

  function pintar() {
    var r = raiz();
    if (!r) return;
    var porB = porBusqueda();
    var objs = objetivosDe(porB);
    var lista = listaVisible(porB, objs);

    var cont = r.querySelector('[data-vf-objetivo]');
    if (cont) cont.textContent = 'Productos objetivo: ' + objs.length;

    var resumen = r.querySelector('[data-vf-resumen]');
    if (resumen) resumen.textContent = textoEstado(lista, porB, objs);

    var aplicar = r.querySelector('[data-vf-aplicar]');
    if (aplicar) {
      aplicar.disabled = ST.aplicando || !ST.archivos[0] || objs.length === 0 || ST.cargando;
      aplicar.textContent = ST.aplicando
        ? 'Aplicando…'
        : 'Aplicar fotos a ' + objs.length + ' producto(s)';
    }

    var busqueda = r.querySelector('[data-vf-busqueda]');
    if (busqueda) busqueda.disabled = ST.aplicando || ST.cargando;
    var alcance = r.querySelector('[data-vf-alcance]');
    if (alcance) alcance.disabled = ST.aplicando || ST.cargando;

    var selBox = r.querySelector('[data-vf-seleccion]');
    if (selBox) selBox.hidden = ST.alcance !== 'seleccionados';
    var selTexto = r.querySelector('[data-vf-sel-texto]');
    if (selTexto) {
      selTexto.textContent =
        'Seleccionados: ' + Object.keys(ST.seleccionados).length + '. Marcalos en la lista.';
    }
    var selVis = r.querySelector('[data-vf-sel-visibles]');
    if (selVis) {
      selVis.disabled = ST.aplicando || !porB.length;
      selVis.textContent = 'Seleccionar visibles (' + porB.length + ')';
    }

    var reset = r.querySelector('[data-vf-reset]');
    if (reset) reset.disabled = ST.aplicando || ST.archivos.every(function (a) { return !a; });

    r.querySelectorAll('[data-vf-archivo]').forEach(function (input) {
      input.disabled = ST.aplicando || ST.cargando;
    });

    pintarSlots();

    var cajaLista = r.querySelector('[data-vf-lista]');
    if (!cajaLista) return;

    if (ST.cargando) {
      cajaLista.innerHTML = '<p class="pantalla-texto">Cargando productos…</p>';
      var masLoad = r.querySelector('[data-vf-mas]');
      if (masLoad) masLoad.hidden = true;
      return;
    }

    if (!lista.length) {
      var b = ST.busqueda.trim();
      var vacio =
        b && porB.length === 0
          ? 'Ningún producto coincide con «' + escapeHtml(b) + '» (nombre o código).'
          : ST.alcance === 'sin_foto'
            ? 'No hay productos sin foto principal.'
            : 'No hay productos para mostrar.';
      cajaLista.innerHTML = '<p class="pantalla-texto">' + vacio + '</p>';
      var masVacio = r.querySelector('[data-vf-mas]');
      if (masVacio) masVacio.hidden = true;
      return;
    }

    var idsObj = {};
    objs.forEach(function (p) {
      idsObj[p.id] = true;
    });
    var slice = lista.slice(0, ST.visibles);
    cajaLista.innerHTML =
      '<div class="vend-fotos-lista-grid">' +
      slice
        .map(function (p) {
          var sel = !!ST.seleccionados[p.id];
          var n = nFotosProducto(p);
          var principal = tieneFotoPrincipal(p);
          var checkbox =
            ST.alcance === 'seleccionados'
              ? '<label class="vend-fotos-card-sel" data-vf-stop>' +
                '<input type="checkbox" data-vf-check="' +
                escapeHtml(p.id) +
                '"' +
                (sel ? ' checked' : '') +
                (ST.aplicando ? ' disabled' : '') +
                ' /> Masivo</label>'
              : '';
          var foto = principal
            ? '<img src="' + escapeHtml(String(p.imagen_url)) + '" alt="" loading="lazy" />'
            : '<div class="vend-fotos-card-sin">Sin foto</div>';
          return (
            '<article class="vend-fotos-card' +
            (ST.alcance === 'seleccionados' && sel ? ' seleccionada' : '') +
            '" data-vf-card="' +
            escapeHtml(p.id) +
            '">' +
            checkbox +
            '<div class="vend-fotos-card-foto">' +
            foto +
            '</div>' +
            '<div class="vend-fotos-card-cuerpo">' +
            '<h3>' +
            escapeHtml(p.nombre || 'Producto') +
            '</h3>' +
            (p.codigo ? '<p>Codigo: ' + escapeHtml(String(p.codigo)) + '</p>' : '') +
            '<p>' +
            (n > 0 ? n + ' foto(s)' : 'Sin fotos') +
            (principal ? ' · Con principal' : ' · Sin principal') +
            (idsObj[p.id] ? ' · Objetivo masivo' : '') +
            '</p>' +
            '<p class="vend-fotos-card-hint">Toca para ver / editar fotos</p>' +
            '</div></article>'
          );
        })
        .join('') +
      '</div>';

    var mas = r.querySelector('[data-vf-mas]');
    if (mas) {
      var mostrados = Math.min(ST.visibles, lista.length);
      mas.hidden = false;
      var conteo = r.querySelector('[data-vf-conteo]');
      if (conteo) conteo.textContent = 'Mostrando ' + mostrados + ' de ' + lista.length + '.';
      var btnMas = r.querySelector('[data-vf-cargar-mas]');
      if (btnMas) {
        btnMas.hidden = mostrados >= lista.length;
        btnMas.textContent = 'Mostrar más (' + PAGE_VISTA + ')';
      }
    }
  }

  async function refrescarCatalogo() {
    var peticion = ++ST.peticion;
    ST.cargando = true;
    ST.errorCarga = '';
    ST.visibles = PAGE_VISTA;
    ST.seleccionados = {};
    pintar();
    try {
      var auth = global.GeomotorAuthMaqueta;
      if (auth && typeof auth.asegurarSesion === 'function') {
        var ses = await auth.asegurarSesion();
        if (!ses.ok) throw new Error(ses.error || 'Sesión no válida.');
      }
      await cargarTiendas();
      var productos = await cargarTodosProductos();
      if (peticion !== ST.peticion) return;
      ST.productos = productos;
      ST.cargando = false;
      ST.errorCarga = '';
      if (!productos.length) {
        ST.errorCarga =
          'No se encontraron productos en tus tiendas (' +
          ST.tiendaIds.length +
          '). Revisa la sesión o vuelve a Publicar.';
      }
      nota('', '');
      pintar();
    } catch (e) {
      if (peticion !== ST.peticion) return;
      ST.cargando = false;
      ST.productos = [];
      var msgErr = e instanceof Error ? e.message : String(e);
      if (esJwtExpired(msgErr)) {
        msgErr = 'Tu sesión caducó. Cierra sesión y vuelve a iniciar sesión.';
      }
      ST.errorCarga = msgErr;
      nota(ST.errorCarga, 'error');
      pintar();
    }
  }

  async function aplicarFotos() {
    var s = sesion();
    if (!s || !s.user) return nota('Inicia sesion para aplicar fotos.', 'error');
    if (!ST.archivos[0]) return nota('Sube al menos la foto 1 (principal).', 'error');
    var porB = porBusqueda();
    var objs = objetivosDe(porB);
    if (!objs.length) {
      return nota('No hay productos objetivo con el alcance y busqueda actuales.', 'error');
    }
    if (
      !global.confirm(
        '¿Aplicar estas fotos a ' +
          objs.length +
          ' producto(s)?\n\nLa foto 1 sera principal. Se reemplazan las fotos actuales de esos productos.'
      )
    ) {
      return;
    }

    ST.aplicando = true;
    nota('', '');
    pintar();
    try {
      var lote = String(Date.now());
      var urls = [null, null, null, null];
      for (var i = 0; i < ST.archivos.length; i += 1) {
        var raw = ST.archivos[i];
        if (!raw) continue;
        if (raw.size > MAX_BYTES) {
          throw new Error('La foto ' + (i + 1) + ' no debe superar ' + MAX_MB + ' MB.');
        }
        var path =
          'fotos-masivas-vendedor/' +
          s.user.id +
          '/' +
          lote +
          '/foto-' +
          (i + 1) +
          '.' +
          extensionArchivo(raw.name);
        urls[i] = await subirStorage(path, raw);
      }
      var imagenUrl = urls[0];
      if (!imagenUrl) throw new Error('No se obtuvo URL de la foto principal.');
      var extras = urls.slice(1).filter(function (u) {
        return typeof u === 'string' && u;
      });
      var ids = objs.map(function (p) {
        return p.id;
      });
      for (var offset = 0; offset < ids.length; offset += CHUNK_IDS) {
        var chunk = ids.slice(offset, offset + CHUNK_IDS);
        for (var j = 0; j < chunk.length; j += 1) {
          await restPatch('/rest/v1/productos?id=eq.' + encodeURIComponent(chunk[j]), {
            imagen_url: imagenUrl,
            imagenes_extra: extras.length ? extras : null,
          });
        }
      }
      var idSet = {};
      ids.forEach(function (id) {
        idSet[id] = true;
      });
      ST.productos = ST.productos.map(function (p) {
        if (!idSet[p.id]) return p;
        return Object.assign({}, p, {
          imagen_url: imagenUrl,
          imagenes_extra: extras.length ? extras : null,
        });
      });
      limpiarArchivos();
      nota('Fotos aplicadas a ' + ids.length + ' producto(s).', 'ok');
    } catch (e) {
      nota(e instanceof Error ? e.message : String(e), 'error');
    } finally {
      ST.aplicando = false;
      pintar();
    }
  }

  function notaModal(texto, clase) {
    var el = raiz() && raiz().querySelector('[data-vf-modal-nota]');
    if (!el) return;
    el.hidden = !texto;
    el.textContent = texto || '';
    el.classList.toggle('error', clase === 'error');
    el.classList.toggle('ok', clase === 'ok');
  }

  function limpiarPreviewsEdit() {
    if (EDIT.previewPrincipal) {
      try {
        URL.revokeObjectURL(EDIT.previewPrincipal);
      } catch (e) {
        /* ignore */
      }
      EDIT.previewPrincipal = null;
    }
    for (var i = 0; i < EDIT.previewExtras.length; i += 1) {
      if (EDIT.previewExtras[i]) {
        try {
          URL.revokeObjectURL(EDIT.previewExtras[i]);
        } catch (e) {
          /* ignore */
        }
        EDIT.previewExtras[i] = null;
      }
    }
  }

  function cerrarModal() {
    var fondo = raiz() && raiz().querySelector('[data-vf-modal]');
    if (fondo) fondo.hidden = true;
    limpiarPreviewsEdit();
    EDIT.abierto = false;
    EDIT.productoId = '';
    EDIT.nuevaPrincipal = null;
    EDIT.nuevosExtras = [null, null, null, null];
    EDIT.guardando = false;
    notaModal('', '');
  }

  function urlPreviewPrincipal() {
    if (EDIT.nuevaPrincipal) {
      if (!EDIT.previewPrincipal) EDIT.previewPrincipal = URL.createObjectURL(EDIT.nuevaPrincipal);
      return EDIT.previewPrincipal;
    }
    return EDIT.principalUrl;
  }

  function urlPreviewExtra(i) {
    if (EDIT.nuevosExtras[i]) {
      if (!EDIT.previewExtras[i]) EDIT.previewExtras[i] = URL.createObjectURL(EDIT.nuevosExtras[i]);
      return EDIT.previewExtras[i];
    }
    return EDIT.extras[i];
  }

  function pintarModal() {
    var r = raiz();
    if (!r) return;
    var fondo = r.querySelector('[data-vf-modal]');
    if (!fondo) return;
    fondo.hidden = !EDIT.abierto;
    if (!EDIT.abierto) return;

    var p = ST.productos.find(function (x) {
      return x.id === EDIT.productoId;
    });
    var titulo = r.querySelector('[data-vf-modal-titulo]');
    var codigo = r.querySelector('[data-vf-modal-codigo]');
    if (titulo) titulo.textContent = (p && p.nombre) || 'Producto';
    if (codigo) {
      if (p && p.codigo) {
        codigo.hidden = false;
        codigo.textContent = 'Código: ' + p.codigo;
      } else {
        codigo.hidden = true;
        codigo.textContent = '';
      }
    }

    var grande = r.querySelector('[data-vf-modal-grande]');
    var sin = r.querySelector('[data-vf-modal-sin]');
    var prev = urlPreviewPrincipal() || urlPreviewExtra(0) || urlPreviewExtra(1) || urlPreviewExtra(2) || urlPreviewExtra(3);
    if (grande && sin) {
      if (prev) {
        grande.hidden = false;
        grande.src = prev;
        sin.hidden = true;
      } else {
        grande.hidden = true;
        grande.removeAttribute('src');
        sin.hidden = false;
      }
    }

    var caja = r.querySelector('[data-vf-modal-ranuras]');
    if (caja) {
      var filas = [];
      var prevP = urlPreviewPrincipal();
      filas.push(
        '<div class="vend-fotos-modal-ranura">' +
          '<span>Foto 1 · principal</span>' +
          '<div class="vend-fotos-modal-ranura-preview">' +
          (prevP
            ? '<img src="' + escapeHtml(prevP) + '" alt="" />'
            : '<span class="vend-fotos-card-sin">+</span>') +
          '</div>' +
          '<div class="vend-fotos-modal-ranura-acciones">' +
          '<input type="file" accept="image/*" data-vf-edit-archivo="principal" ' +
          (EDIT.guardando ? 'disabled ' : '') +
          '/>' +
          '<button type="button" class="btn btn-fantasma" data-vf-edit-borrar="principal"' +
          (EDIT.guardando || (!EDIT.principalUrl && !EDIT.nuevaPrincipal) ? ' disabled' : '') +
          '>Borrar</button>' +
          '</div></div>'
      );
      for (var i = 0; i < 4; i += 1) {
        var prevE = urlPreviewExtra(i);
        filas.push(
          '<div class="vend-fotos-modal-ranura">' +
            '<span>Foto ' +
            (i + 2) +
            '</span>' +
            '<div class="vend-fotos-modal-ranura-preview">' +
            (prevE
              ? '<img src="' + escapeHtml(prevE) + '" alt="" />'
              : '<span class="vend-fotos-card-sin">+</span>') +
            '</div>' +
            '<div class="vend-fotos-modal-ranura-acciones">' +
            '<input type="file" accept="image/*" data-vf-edit-archivo="extra" data-vf-edit-idx="' +
            i +
            '" ' +
            (EDIT.guardando ? 'disabled ' : '') +
            '/>' +
            '<button type="button" class="btn btn-fantasma" data-vf-edit-borrar="extra" data-vf-edit-idx="' +
            i +
            '"' +
            (EDIT.guardando || (!EDIT.extras[i] && !EDIT.nuevosExtras[i]) ? ' disabled' : '') +
            '>Borrar</button>' +
            '</div></div>'
        );
      }
      caja.innerHTML =
        '<p class="vend-fotos-modal-kicker">Editar fotos de este producto</p>' +
        '<p class="pantalla-texto">Cambia o borra cada ranura. Guarda para aplicar solo a este artículo.</p>' +
        filas.join('');
    }

    var guardarBtn = r.querySelector('[data-vf-modal-guardar]');
    if (guardarBtn) {
      guardarBtn.disabled = EDIT.guardando;
      guardarBtn.textContent = EDIT.guardando ? 'Guardando…' : 'Guardar fotos';
    }
  }

  function abrirModal(productoId) {
    var p = ST.productos.find(function (x) {
      return x.id === productoId;
    });
    if (!p) return;
    limpiarPreviewsEdit();
    EDIT.abierto = true;
    EDIT.productoId = p.id;
    EDIT.principalUrl =
      typeof p.imagen_url === 'string' && p.imagen_url.trim() ? p.imagen_url.trim() : null;
    var extras = Array.isArray(p.imagenes_extra) ? p.imagenes_extra : [];
    EDIT.extras = [null, null, null, null];
    for (var i = 0; i < 4; i += 1) {
      var u = extras[i];
      EDIT.extras[i] = typeof u === 'string' && u.trim() ? u.trim() : null;
    }
    EDIT.nuevaPrincipal = null;
    EDIT.nuevosExtras = [null, null, null, null];
    EDIT.guardando = false;
    notaModal('', '');
    pintarModal();
  }

  async function guardarModal() {
    if (!EDIT.productoId || EDIT.guardando) return;
    var s = sesion();
    if (!s || !s.user) return notaModal('Inicia sesión para guardar.', 'error');

    var hayCambio =
      !!EDIT.nuevaPrincipal ||
      EDIT.nuevosExtras.some(Boolean) ||
      false;
    // También permitir guardar si borró algo respecto al producto original
    var p0 = ST.productos.find(function (x) {
      return x.id === EDIT.productoId;
    });
    var principalOrig =
      p0 && typeof p0.imagen_url === 'string' && p0.imagen_url.trim() ? p0.imagen_url.trim() : null;
    var extrasOrig = Array.isArray(p0 && p0.imagenes_extra) ? p0.imagenes_extra : [];
    if (!hayCambio) {
      if ((EDIT.principalUrl || null) !== (principalOrig || null)) hayCambio = true;
      for (var i = 0; i < 4; i += 1) {
        var eo =
          typeof extrasOrig[i] === 'string' && extrasOrig[i].trim() ? extrasOrig[i].trim() : null;
        if ((EDIT.extras[i] || null) !== eo) hayCambio = true;
      }
    }
    if (!hayCambio) {
      return notaModal('No hay cambios: selecciona una foto nueva o borra una ranura antes de guardar.', 'error');
    }

    EDIT.guardando = true;
    notaModal('', '');
    pintarModal();
    try {
      var imagenUrl = EDIT.principalUrl;
      if (EDIT.nuevaPrincipal) {
        if (EDIT.nuevaPrincipal.size > MAX_BYTES) {
          throw new Error('La foto principal no debe superar ' + MAX_MB + ' MB.');
        }
        var pathP =
          EDIT.productoId + '/principal.' + extensionArchivo(EDIT.nuevaPrincipal.name);
        imagenUrl = await subirStorage(pathP, EDIT.nuevaPrincipal);
      }
      var slots = EDIT.extras.slice();
      for (var j = 0; j < 4; j += 1) {
        var raw = EDIT.nuevosExtras[j];
        if (!raw) continue;
        if (raw.size > MAX_BYTES) {
          throw new Error('La foto adicional ' + (j + 1) + ' no debe superar ' + MAX_MB + ' MB.');
        }
        var pathE =
          EDIT.productoId + '/extra-' + (j + 1) + '.' + extensionArchivo(raw.name);
        slots[j] = await subirStorage(pathE, raw);
      }
      var extrasLimpios = slots.filter(function (u) {
        return typeof u === 'string' && u.trim();
      });
      await restPatch('/rest/v1/productos?id=eq.' + encodeURIComponent(EDIT.productoId), {
        imagen_url: imagenUrl,
        imagenes_extra: extrasLimpios.length ? extrasLimpios : null,
      });
      ST.productos = ST.productos.map(function (p) {
        if (p.id !== EDIT.productoId) return p;
        return Object.assign({}, p, {
          imagen_url: imagenUrl,
          imagenes_extra: extrasLimpios.length ? extrasLimpios : null,
        });
      });
      cerrarModal();
      nota('Fotos del producto actualizadas.', 'ok');
      pintar();
    } catch (e) {
      notaModal(e instanceof Error ? e.message : String(e), 'error');
      EDIT.guardando = false;
      pintarModal();
    }
  }

  function init() {
    var r = raiz();
    if (!r || r.dataset.vfListo === '1') return;
    r.dataset.vfListo = '1';
    ST.listo = true;

    var busTimer = null;
    r.addEventListener('input', function (ev) {
      if (!ev.target.matches('[data-vf-busqueda]')) return;
      ST.busqueda = ev.target.value || '';
      ST.visibles = PAGE_VISTA;
      if (busTimer) clearTimeout(busTimer);
      busTimer = setTimeout(function () {
        pintar();
      }, 120);
    });

    r.addEventListener('click', function (ev) {
      if (ev.target.closest('[data-vf-modal-cerrar]')) {
        if (!EDIT.guardando) cerrarModal();
        return;
      }
      if (ev.target.closest('[data-vf-modal-guardar]')) {
        void guardarModal();
        return;
      }
      var borrar = ev.target.closest('[data-vf-edit-borrar]');
      if (borrar) {
        var tipoB = borrar.getAttribute('data-vf-edit-borrar');
        if (tipoB === 'principal') {
          if (EDIT.previewPrincipal) {
            try {
              URL.revokeObjectURL(EDIT.previewPrincipal);
            } catch (e) {
              /* ignore */
            }
            EDIT.previewPrincipal = null;
          }
          EDIT.nuevaPrincipal = null;
          EDIT.principalUrl = null;
        } else {
          var bi = Number(borrar.getAttribute('data-vf-edit-idx'));
          if (EDIT.previewExtras[bi]) {
            try {
              URL.revokeObjectURL(EDIT.previewExtras[bi]);
            } catch (e) {
              /* ignore */
            }
            EDIT.previewExtras[bi] = null;
          }
          EDIT.nuevosExtras[bi] = null;
          EDIT.extras[bi] = null;
        }
        pintarModal();
        return;
      }
      if (ev.target.closest('[data-vf-modal]') && ev.target.matches('[data-vf-modal]')) {
        if (!EDIT.guardando) cerrarModal();
        return;
      }
      if (ev.target.closest('[data-vf-cargar-mas]')) {
        ST.visibles += PAGE_VISTA;
        pintar();
        return;
      }
      if (ev.target.closest('[data-vf-reset]')) {
        limpiarArchivos();
        nota('', '');
        pintar();
        return;
      }
      if (ev.target.closest('[data-vf-aplicar]')) {
        void aplicarFotos();
        return;
      }
      if (ev.target.closest('[data-vf-sel-visibles]')) {
        porBusqueda().forEach(function (p) {
          ST.seleccionados[p.id] = true;
        });
        pintar();
        return;
      }
      if (ev.target.closest('[data-vf-sel-limpiar]')) {
        ST.seleccionados = {};
        pintar();
        return;
      }
      if (ev.target.closest('[data-vf-stop]')) return;
      var card = ev.target.closest('[data-vf-card]');
      if (card && !ST.aplicando) {
        abrirModal(card.getAttribute('data-vf-card'));
        return;
      }
    });

    r.addEventListener('change', function (ev) {
      var t = ev.target;
      if (t.matches('[data-vf-edit-archivo]')) {
        var tipo = t.getAttribute('data-vf-edit-archivo');
        var f = (t.files && t.files[0]) || null;
        if (f && !/^image\//i.test(f.type || '')) {
          notaModal('Debe ser una imagen (JPG, PNG o WebP).', 'error');
          t.value = '';
          return;
        }
        if (f && f.size > MAX_BYTES) {
          notaModal('La imagen no debe superar ' + MAX_MB + ' MB.', 'error');
          t.value = '';
          return;
        }
        notaModal('', '');
        if (tipo === 'principal') {
          if (EDIT.previewPrincipal) {
            try {
              URL.revokeObjectURL(EDIT.previewPrincipal);
            } catch (e) {
              /* ignore */
            }
            EDIT.previewPrincipal = null;
          }
          EDIT.nuevaPrincipal = f;
        } else {
          var ei = Number(t.getAttribute('data-vf-edit-idx'));
          if (EDIT.previewExtras[ei]) {
            try {
              URL.revokeObjectURL(EDIT.previewExtras[ei]);
            } catch (e) {
              /* ignore */
            }
            EDIT.previewExtras[ei] = null;
          }
          EDIT.nuevosExtras[ei] = f;
        }
        pintarModal();
        return;
      }
      if (t.matches('[data-vf-alcance]')) {
        ST.alcance = t.value || 'sin_foto';
        ST.visibles = PAGE_VISTA;
        nota('', '');
        pintar();
        return;
      }
      if (t.matches('[data-vf-archivo]')) {
        var idx = Number(t.getAttribute('data-vf-archivo'));
        var f2 = (t.files && t.files[0]) || null;
        if (f2 && !/^image\//i.test(f2.type || '')) {
          nota('La foto ' + (idx + 1) + ' debe ser una imagen (JPG, PNG o WebP).', 'error');
          t.value = '';
          f2 = null;
        } else if (f2 && f2.size > MAX_BYTES) {
          nota(
            'La foto ' +
              (idx + 1) +
              ' pesa ' +
              (f2.size / 1024 / 1024).toFixed(1) +
              ' MB y no debe superar ' +
              MAX_MB +
              ' MB.',
            'error'
          );
          t.value = '';
          f2 = null;
        } else if (f2) {
          nota('', '');
        }
        if (ST.previews[idx]) {
          try {
            URL.revokeObjectURL(ST.previews[idx]);
          } catch (e) {
            /* ignore */
          }
          ST.previews[idx] = null;
        }
        ST.archivos[idx] = f2;
        pintar();
        return;
      }
      if (t.matches('[data-vf-check]')) {
        var id = t.getAttribute('data-vf-check');
        if (t.checked) ST.seleccionados[id] = true;
        else delete ST.seleccionados[id];
        pintar();
      }
    });
  }

  async function preparar() {
    init();
    if (!global.BusquedaCanon || typeof global.BusquedaCanon.productoCoincideTextoFlexible !== 'function') {
      nota('No cargó BusquedaCanon. Recarga la página con ?v=95 (Ctrl+F5).', 'error');
    }
    var r = raiz();
    var busquedaActual = '';
    var alcanceActual = 'todos';
    if (r) {
      var bus = r.querySelector('[data-vf-busqueda]');
      var alc = r.querySelector('[data-vf-alcance]');
      busquedaActual = bus ? bus.value || '' : '';
      alcanceActual = alc ? alc.value || 'todos' : 'todos';
      ST.busqueda = busquedaActual;
      ST.alcance = alcanceActual;
    }
    // Siempre recargar al abrir (como producción).
    await refrescarCatalogo();
    if (r) {
      var bus2 = r.querySelector('[data-vf-busqueda]');
      var alc2 = r.querySelector('[data-vf-alcance]');
      if (bus2) {
        bus2.value = busquedaActual;
        ST.busqueda = busquedaActual;
      }
      if (alc2) {
        alc2.value = alcanceActual;
        ST.alcance = alcanceActual;
      }
      pintar();
    }
  }

  global.GeomotorPanelVendedorFotos = {
    preparar: preparar,
    refrescar: refrescarCatalogo,
  };
})(typeof window !== 'undefined' ? window : globalThis);

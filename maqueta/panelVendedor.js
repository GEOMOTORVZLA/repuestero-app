/**
 * Panel vendedor real en la maqueta (Supabase).
 * Requiere env.local.js + sesion de GeomotoAuthMaqueta.
 */
(function (global) {
  var PAGE_PRODUCTOS = 1000;
  var ESTADO = {
    tienda: null,
    tiendas: [],
    tiendaIds: [],
    vertical: 'auto',
    cargando: false,
    conteos: {
      contactos: null,
      publicados: null,
      activos: null,
      pausados: null,
      proximos: null,
    },
  };

  function cfg() {
    return global.GEOMOTOR_SUPABASE || null;
  }

  function authApi() {
    return global.GeomotorAuthMaqueta || null;
  }

  function sesion() {
    var a = authApi();
    return a && a.leerSesion ? a.leerSesion() : null;
  }

  async function tokenListo() {
    var a = authApi();
    if (a && typeof a.asegurarSesion === 'function') {
      var r = await a.asegurarSesion();
      if (r && r.ok && r.access_token) return r.access_token;
    }
    if (a && typeof a.tokenVigente === 'function') {
      var tk = await a.tokenVigente();
      if (tk) return tk;
    }
    var s = sesion();
    if (s && s.access_token) return s.access_token;
    throw new Error('Tu sesión caducó. Cierra sesión y vuelve a iniciar sesión.');
  }

  function headersAuth(tk, extra) {
    var c = cfg();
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

  function mensajeAuth(msg, status) {
    var s = String(msg || status || '').slice(0, 220);
    if (/jwt expired|invalid jwt|token is expired|pgrst301/i.test(s)) {
      return 'Tu sesión caducó. Cierra sesión y vuelve a iniciar sesión.';
    }
    if (/^no autorizado$/i.test(String(s).trim())) {
      return 'No autorizado. Cierra sesión y vuelve a entrar, o verifica permisos de la cuenta.';
    }
    if (status === 401 && /unauthorized/i.test(s)) {
      return 'Tu sesión caducó. Cierra sesión y vuelve a iniciar sesión.';
    }
    return s;
  }

  function baseUrl() {
    return String(cfg().url).replace(/\/$/, '');
  }

  function etiquetaMoneda(m) {
    if (m == null) return 'Bs';
    var t = String(m).trim().toLowerCase();
    if (!t || t === 'bs' || t.indexOf('bolivar') >= 0 || t === 'ves') return 'Bs';
    return 'USD';
  }

  function formatearPrecio(n) {
    if (n == null || !Number.isFinite(Number(n))) return '';
    var x = Number(n);
    return x.toLocaleString(undefined, {
      minimumFractionDigits: Number.isInteger(x) ? 0 : 2,
      maximumFractionDigits: 2,
    });
  }

  function etiquetaDisponibilidad(v) {
    if (v === 'unica') return 'ÚNICA DISPONIBLE';
    if (v === 'pocas') return 'POCAS PIEZAS DISPONIBLES';
    if (v === 'muchas') return 'MUCHAS DISPONIBLES';
    return 'MUCHAS DISPONIBLES';
  }

  function codigoDisponibilidad(label) {
    var t = String(label || '').toUpperCase();
    if (t.indexOf('ÚNICA') >= 0 || t.indexOf('UNICA') >= 0) return 'unica';
    if (t.indexOf('POCAS') >= 0) return 'pocas';
    return 'muchas';
  }

  function diasDesde(iso) {
    if (!iso) return null;
    var t = Date.parse(iso);
    if (!Number.isFinite(t)) return null;
    return Math.floor((Date.now() - t) / 86400000);
  }

  function textoConfirmado(dias, sinFecha) {
    if (sinFecha) return 'Sin fecha de stock';
    if (dias == null) return 'Sin fecha de stock';
    if (dias <= 0) return 'Hoy';
    if (dias === 1) return 'Hace 1 día';
    return 'Hace ' + dias + ' días';
  }

  function mapProducto(row) {
    var dias = diasDesde(row.stock_confirmado_at);
    var sinFecha = !row.stock_confirmado_at;
    var moneda = etiquetaMoneda(row.moneda);
    var precio = moneda + ' ' + formatearPrecio(row.precio_usd);
    var vehiculo = [row.marca, row.modelo, row.anio]
      .filter(function (x) { return x != null && String(x).trim() !== ''; })
      .join(' · ') || '—';
    var web =
      row.aprobacion_publica === 'aprobado'
        ? 'En la web'
        : row.aprobacion_publica === 'pendiente'
          ? 'Pendiente web'
          : 'No publicado';
    return {
      id: row.id,
      nombre: row.nombre || 'Producto',
      codigo: row.codigo || '—',
      categoria: row.categoria || 'Otros',
      vehiculo: vehiculo,
      marca: row.marca,
      modelo: row.modelo,
      anio: row.anio,
      precio: precio,
      precio_usd: row.precio_usd,
      moneda: moneda,
      descripcion: row.descripcion || row.comentarios || '',
      stock: row.stock_actual,
      disponibilidad: etiquetaDisponibilidad(row.disponibilidad_aviso),
      oferta: !!row.es_oferta,
      activo: row.activo === true,
      web: web,
      confirmado: textoConfirmado(dias, sinFecha),
      dias: dias,
      vencido: !!row.pausado_por_stock_vencido,
      sinFecha: sinFecha,
      contactos: 0,
      foto:
        row.imagen_url ||
        'https://images.pexels.com/photos/3642618/pexels-photo-3642618.jpeg?auto=compress&cs=tinysrgb&w=400',
      _raw: row,
    };
  }

  async function fetchAuth(path, opciones) {
    var o = opciones || {};
    var tk = await tokenListo();
    var res = await fetch(baseUrl() + path, {
      method: o.method || 'GET',
      headers: headersAuth(tk, o.headers || null),
      body: o.body,
    });
    var debeReintentar = res.status === 401;
    if (!debeReintentar && (res.status === 400 || res.status === 403)) {
      try {
        var peek = await res.clone().text();
        debeReintentar = /jwt expired|invalid jwt|token is expired|pgrst301|^"?no autorizado"?$/i.test(
          String((peek && JSON.parse(peek).message) || peek || '').trim()
        );
      } catch (e) {
        /* ignore */
      }
    }
    if (debeReintentar) {
      var a = authApi();
      if (a && typeof a.tokenVigente === 'function') {
        var tk2 = await a.tokenVigente({ forzar: true });
        if (tk2) {
          res = await fetch(baseUrl() + path, {
            method: o.method || 'GET',
            headers: headersAuth(tk2, o.headers || null),
            body: o.body,
          });
        }
      }
    }
    return res;
  }

  async function restGet(path) {
    var res = await fetchAuth(path);
    var text = await res.text();
    var data = null;
    try { data = text ? JSON.parse(text) : null; } catch (e) { data = null; }
    if (!res.ok) {
      var msg = (data && (data.message || data.error_description || data.msg)) || text || res.status;
      throw new Error(mensajeAuth(msg, res.status));
    }
    return data;
  }

  /** Conteo exacto (Prefer: count=exact), sin bajar filas. */
  async function restCount(path) {
    var url = path + (path.indexOf('?') >= 0 ? '&' : '?') + 'limit=1';
    var res = await fetchAuth(url, {
      headers: {
        Prefer: 'count=exact',
        Range: '0-0',
      },
    });
    var cr = res.headers.get('content-range') || '';
    var m = cr.match(/\/(\d+|\*)/);
    if (m && m[1] !== '*') return Number(m[1]);
    if (!res.ok) {
      var text = await res.text();
      var data = null;
      try { data = text ? JSON.parse(text) : null; } catch (e) { data = null; }
      var msg = (data && (data.message || data.error_description || data.msg)) || text || res.status;
      throw new Error(mensajeAuth(msg, res.status));
    }
    return 0;
  }

  function isoHaceDias(dias) {
    return new Date(Date.now() - dias * 86400000).toISOString();
  }

  function comillasIso(iso) {
    return '"' + String(iso).replace(/"/g, '') + '"';
  }

  function rutaBaseProductosVertical() {
    if (!ESTADO.tiendaIds.length) return null;
    return (
      '/rest/v1/productos?tienda_id=in.(' +
      ESTADO.tiendaIds.map(encodeURIComponent).join(',') +
      ')&vertical=eq.' +
      encodeURIComponent(ESTADO.vertical)
    );
  }

  function aplicarFiltroEstado(ruta, estado) {
    if (estado === 'activos') return ruta + '&activo=eq.true';
    if (estado === 'pausados') return ruta + '&activo=eq.false';
    if (estado === 'proximos_stock') {
      var hace30 = comillasIso(isoHaceDias(30));
      var hace60 = comillasIso(isoHaceDias(60));
      return (
        ruta +
        '&activo=eq.true&or=' +
        encodeURIComponent(
          '(and(stock_confirmado_at.not.is.null,stock_confirmado_at.lt.' +
            hace30 +
            ',stock_confirmado_at.gte.' +
            hace60 +
            '),and(stock_confirmado_at.is.null,created_at.lt.' +
            hace30 +
            ',created_at.gte.' +
            hace60 +
            '))'
        )
      );
    }
    return ruta;
  }

  async function restSend(method, path, body) {
    var res = await fetchAuth(path, {
      method: method,
      headers: {
        'Content-Type': 'application/json',
        Prefer: 'return=representation',
      },
      body: body != null ? JSON.stringify(body) : undefined,
    });
    var text = await res.text();
    var data = null;
    try { data = text ? JSON.parse(text) : null; } catch (e) { data = null; }
    if (!res.ok) {
      var msg = (data && (data.message || data.error_description || data.msg)) || text || res.status;
      throw new Error(mensajeAuth(msg, res.status));
    }
    return data;
  }

  function comillasFiltroPostgrest(valor) {
    if (/[",().*[\]\\^$+?{}|%]/.test(valor)) {
      return '"' + String(valor).replace(/"/g, '""') + '"';
    }
    return String(valor);
  }

  /** Filtro servidor MisProductos: cada término AND en nombre/código (ilike + plural/tildes). */
  function appendFiltroTextoMisProductos(ruta, texto) {
    var BC = global.BusquedaCanon;
    var terminos = BC && BC.terminosBusquedaProducto
      ? BC.terminosBusquedaProducto(texto)
      : String(texto || '')
          .trim()
          .split(/\s+/)
          .filter(function (t) { return t.length >= 2; });
    if (!terminos.length) return ruta;

    function orDeTermino(termino) {
      var formas =
        BC && BC.variantesFormaPalabra ? BC.variantesFormaPalabra(termino) : [termino];
      var base = formas.length ? formas : [termino];
      var partes = [];
      var vistos = {};
      for (var i = 0; i < base.length; i += 1) {
        var variantes =
          BC && BC.variantesAcentoParaIlike
            ? BC.variantesAcentoParaIlike(base[i])
            : [base[i]];
        for (var j = 0; j < variantes.length; j += 1) {
          var limpio = String(variantes[j]).replace(/[%_]/g, '');
          if (limpio.length < 2) continue;
          var pat = comillasFiltroPostgrest('%' + limpio + '%');
          if (vistos[pat]) continue;
          vistos[pat] = 1;
          partes.push('nombre.ilike.' + pat);
          partes.push('codigo.ilike.' + pat);
        }
      }
      return partes.join(',');
    }

    if (terminos.length === 1) {
      return ruta + '&or=' + encodeURIComponent('(' + orDeTermino(terminos[0]) + ')');
    }
    var andParts = terminos.map(function (t) {
      return 'or(' + orDeTermino(t) + ')';
    });
    return ruta + '&and=' + encodeURIComponent('(' + andParts.join(',') + ')');
  }

  var SELECT_PRODUCTOS =
    'id,nombre,codigo,categoria,marca,modelo,anio,descripcion,comentarios,precio_usd,moneda,imagen_url,activo,aprobacion_publica,stock_actual,disponibilidad_aviso,es_oferta,stock_confirmado_at,pausado_por_stock_vencido,created_at';
  var PAGE_EDITAR = 20;

  /**
   * Igual que MisProductos en producción: filtros en servidor + página de 20.
   * estado local (vencido/sin-fecha/proximos) se afina en cliente tras la página.
   */
  async function listarProductosFiltrados(opts) {
    var o = opts || {};
    if (!ESTADO.tiendaIds.length) await cargarTienda();
    var base = rutaBaseProductosVertical();
    if (!base) return { items: [], hayMas: false, total: 0, error: null };

    var estadoSrv = o.estado || 'todos';
    if (estadoSrv === 'vencido' || estadoSrv === 'sin-fecha' || estadoSrv === 'proximos') {
      estadoSrv = 'todos';
    }
    var ruta = aplicarFiltroEstado(base + '&select=' + SELECT_PRODUCTOS, estadoSrv);
    var texto = String(o.texto || '').trim();
    if (texto) ruta = appendFiltroTextoMisProductos(ruta, texto);

    var offset = Math.max(0, Number(o.offset) || 0);
    var pedir = PAGE_EDITAR + 1;
    var lote;
    try {
      lote = await restGet(
        ruta +
          '&order=nombre.asc&order=id.asc&offset=' +
          offset +
          '&limit=' +
          pedir
      );
    } catch (e) {
      // Si falta columna codigo, reintentar solo con nombre (como producción).
      var msg = e instanceof Error ? e.message : String(e);
      if (/codigo|column/i.test(msg) && texto) {
        var rutaSin = aplicarFiltroEstado(base + '&select=' + SELECT_PRODUCTOS, estadoSrv);
        // solo nombre: rehacer filtro sin codigo — simplificado: sin texto server, filtro cliente
        lote = await restGet(
          rutaSin +
            '&order=nombre.asc&order=id.asc&offset=' +
            offset +
            '&limit=' +
            pedir
        );
      } else {
        throw e;
      }
    }

    var filas = Array.isArray(lote) ? lote : [];
    var hayMas = filas.length > PAGE_EDITAR;
    if (hayMas) filas = filas.slice(0, PAGE_EDITAR);
    var items = filas.map(mapProducto);

    // Afine cliente para estados que no van al servidor igual que prod (proximos/vencido/sin-fecha).
    var estado = o.estado || 'todos';
    if (estado === 'proximos') {
      items = items.filter(function (p) {
        return p.activo && p.dias != null && p.dias >= 45 && p.dias < 60;
      });
    } else if (estado === 'vencido') {
      items = items.filter(function (p) { return p.vencido; });
    } else if (estado === 'sin-fecha') {
      items = items.filter(function (p) { return p.sinFecha; });
    }

    return { items: items, hayMas: hayMas, total: null, error: null, pageSize: PAGE_EDITAR };
  }

  async function aplicarFiltrosEditar(opts) {
    var o = opts || {};
    ESTADO.cargando = true;
    try {
      await tokenListo();
      if (!ESTADO.tiendaIds.length) await cargarTienda();
      var res = await listarProductosFiltrados({
        texto: o.texto,
        estado: o.estado,
        offset: o.offset || 0,
      });
      if (!(o.offset > 0)) {
        reemplazarPublicaciones(res.items);
      } else if (global.PUBLICACIONES_MAQUETA) {
        for (var i = 0; i < res.items.length; i += 1) {
          global.PUBLICACIONES_MAQUETA.push(res.items[i]);
        }
      }
      return {
        ok: true,
        error: null,
        items: res.items,
        hayMas: res.hayMas,
        pageSize: res.pageSize || PAGE_EDITAR,
        acumulados: global.PUBLICACIONES_MAQUETA ? global.PUBLICACIONES_MAQUETA.length : res.items.length,
      };
    } catch (e) {
      return {
        ok: false,
        error: e instanceof Error ? e.message : String(e),
        items: [],
        hayMas: false,
      };
    } finally {
      ESTADO.cargando = false;
    }
  }

  async function cargarTienda() {
    var s = sesion();
    if (!s || !s.user) throw new Error('No hay sesión.');
    var rows = await restGet(
      '/rest/v1/tiendas?select=id,nombre,nombre_comercial,rif,telefono,telefono_2,telefono_3,telefono_4,estado,ciudad,direccion,metodos_pago,membresia_hasta,vertical,latitud,longitud,created_at&user_id=eq.' +
        encodeURIComponent(s.user.id) +
        '&order=created_at.asc'
    );
    if (!rows || !rows.length) throw new Error('Esta cuenta no tiene tienda.');
    ESTADO.tiendas = rows;
    ESTADO.tiendaIds = rows.map(function (t) { return t.id; });
    // Perfil / publicar: tienda de la vertical actual, o la más antigua.
    var vertPreferida = ESTADO.vertical === 'moto' ? 'moto' : 'auto';
    var match = null;
    for (var i = 0; i < rows.length; i += 1) {
      var v = rows[i].vertical === 'moto' ? 'moto' : 'auto';
      if (v === vertPreferida) {
        match = rows[i];
        break;
      }
    }
    ESTADO.tienda = match || rows[0];
    ESTADO.vertical = ESTADO.tienda.vertical === 'moto' ? 'moto' : 'auto';
    return ESTADO.tienda;
  }

  async function contarProductosEstado(estado) {
    var base = rutaBaseProductosVertical();
    if (!base) return 0;
    return restCount(aplicarFiltroEstado(base + '&select=id', estado));
  }

  async function cargarConteos() {
    var base = rutaBaseProductosVertical();
    if (!base) {
      ESTADO.conteos = { contactos: 0, publicados: 0, activos: 0, pausados: 0, proximos: 0 };
      return ESTADO.conteos;
    }
    var pubs = await Promise.all([
      contarProductosEstado('todos'),
      contarProductosEstado('activos'),
      contarProductosEstado('pausados'),
      contarProductosEstado('proximos_stock'),
    ]);
    var contactos = 0;
    try {
      var c = await restSend('POST', '/rest/v1/rpc/vendedor_conteo_contactos', {});
      contactos = c && c.total != null ? Number(c.total) : 0;
    } catch (e) {
      contactos = 0;
    }
    ESTADO.conteos = {
      contactos: contactos,
      publicados: pubs[0],
      activos: pubs[1],
      pausados: pubs[2],
      proximos: pubs[3],
    };
    return ESTADO.conteos;
  }

  /** Todos los productos de la vertical (paginado). Sin tope artificial. */
  async function cargarProductos() {
    if (!ESTADO.tiendaIds.length) await cargarTienda();
    var base = rutaBaseProductosVertical();
    if (!base) return [];
    var select =
      'id,nombre,codigo,categoria,marca,modelo,anio,descripcion,comentarios,precio_usd,moneda,imagen_url,activo,aprobacion_publica,stock_actual,disponibilidad_aviso,es_oferta,stock_confirmado_at,pausado_por_stock_vencido,created_at';
    var todos = [];
    var offset = 0;
    while (true) {
      var lote = await restGet(
        base +
          '&select=' +
          select +
          '&order=created_at.desc&order=id.desc&offset=' +
          offset +
          '&limit=' +
          PAGE_PRODUCTOS
      );
      var filas = Array.isArray(lote) ? lote : [];
      for (var i = 0; i < filas.length; i += 1) todos.push(mapProducto(filas[i]));
      if (filas.length < PAGE_PRODUCTOS) break;
      offset += PAGE_PRODUCTOS;
    }
    return todos;
  }

  /** Solo los más recientes para la tabla del inicio. */
  async function cargarUltimosProductos(limite) {
    if (!ESTADO.tiendaIds.length) await cargarTienda();
    var base = rutaBaseProductosVertical();
    if (!base) return [];
    var n = Math.max(1, Number(limite) || 8);
    var select =
      'id,nombre,codigo,categoria,marca,modelo,anio,descripcion,comentarios,precio_usd,moneda,imagen_url,activo,aprobacion_publica,stock_actual,disponibilidad_aviso,es_oferta,stock_confirmado_at,pausado_por_stock_vencido,created_at';
    var rows = await restGet(
      base + '&select=' + select + '&order=created_at.desc&order=id.desc&limit=' + n
    );
    return (Array.isArray(rows) ? rows : []).map(mapProducto);
  }

  function reemplazarPublicaciones(items) {
    if (!global.PUBLICACIONES_MAQUETA) return;
    var arr = global.PUBLICACIONES_MAQUETA;
    arr.length = 0;
    for (var i = 0; i < items.length; i++) arr.push(items[i]);
  }

  function fmtFechaMemb(iso) {
    if (!iso) return '—';
    var d = String(iso).slice(0, 10);
    var m = d.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return d;
    return m[3] + '/' + m[2] + '/' + m[1];
  }

  function diasHastaMemb(iso) {
    if (!iso) return null;
    var d = new Date(String(iso).slice(0, 10) + 'T12:00:00');
    if (Number.isNaN(d.getTime())) return null;
    var hoy = new Date();
    hoy.setHours(12, 0, 0, 0);
    return Math.round((d.getTime() - hoy.getTime()) / 86400000);
  }

  function pintarCargaInicial(email) {
    var panel = document.querySelector('[data-rol="vendedor"]');
    if (!panel) return;
    var correo = panel.querySelector('.panel-correo');
    if (correo) correo.textContent = email || (sesion() && sesion().user && sesion().user.email) || '…';
    var kpis = panel.querySelectorAll('[data-panel="inicio"] .kpi strong');
    for (var i = 0; i < kpis.length; i += 1) kpis[i].textContent = '…';
    var hintMem = panel.querySelector('[data-panel="inicio"] .kpi:last-child span');
    if (hintMem) hintMem.textContent = 'Cargando…';
    var aviso = panel.querySelector('[data-panel="inicio"] .aviso-cuenta');
    if (aviso) {
      aviso.classList.remove('error');
      aviso.textContent = 'Cargando datos de tu tienda…';
    }
    var tbody = panel.querySelector('[data-panel="inicio"] .tabla tbody');
    if (tbody) tbody.innerHTML = '<tr><td colspan="5">Cargando…</td></tr>';
  }

  function pintarResumen(itemsInicio, tienda, conteos) {
    var panel = document.querySelector('[data-rol="vendedor"]');
    if (!panel) return;

    var correo = panel.querySelector('.panel-correo');
    var s = sesion();
    if (correo && s && s.user) correo.textContent = s.user.email || '';

    var c = conteos || ESTADO.conteos || {};
    var fmt = function (n) {
      return n == null || Number.isNaN(Number(n)) ? '—' : String(n);
    };

    var kpis = panel.querySelectorAll('[data-panel="inicio"] .kpi strong');
    // order: contactos, publicados, activos, pausados, proximos, membresia
    if (kpis[0]) kpis[0].textContent = fmt(c.contactos);
    if (kpis[1]) kpis[1].textContent = fmt(c.publicados);
    if (kpis[2]) kpis[2].textContent = fmt(c.activos);
    if (kpis[3]) kpis[3].textContent = fmt(c.pausados);
    if (kpis[4]) kpis[4].textContent = fmt(c.proximos);

    var memIso = tienda && tienda.membresia_hasta ? String(tienda.membresia_hasta) : '';
    var memTxt = fmtFechaMemb(memIso);
    if (kpis[5]) kpis[5].textContent = memTxt;
    var hintMem = panel.querySelector('[data-panel="inicio"] .kpis .kpi:nth-child(6) span');
    if (hintMem) {
      var dias = diasHastaMemb(memIso);
      if (dias == null) hintMem.textContent = 'Fecha de vencimiento de tu plan.';
      else if (dias < 0) hintMem.textContent = 'Venció hace ' + Math.abs(dias) + ' día(s).';
      else if (dias === 0) hintMem.textContent = 'Vence hoy.';
      else hintMem.textContent = 'Quedan ' + dias + ' día(s).';
    }

    var aviso = panel.querySelector('[data-panel="inicio"] .aviso-cuenta');
    if (aviso) {
      aviso.classList.remove('error');
      if (memTxt !== '—') {
        var diasAviso = diasHastaMemb(memIso);
        aviso.textContent =
          diasAviso != null && diasAviso >= 0
            ? 'Membresía vigente hasta el ' + memTxt + '. La tienda se ve en el buscador.'
            : 'Membresía registrada hasta el ' + memTxt + '.';
      } else {
        aviso.textContent = 'Cuenta de vendedor conectada. Aún sin fecha de membresía.';
      }
    }

    var tbody = panel.querySelector('[data-panel="inicio"] .tabla tbody');
    if (tbody) {
      var top = itemsInicio || [];
      tbody.innerHTML = top.length
        ? top
            .map(function (p) {
              var sem =
                p.vencido || !p.activo
                  ? 'rojo'
                  : p.dias != null && p.dias >= 45
                    ? 'amarillo'
                    : 'verde';
              var label = sem === 'rojo' ? 'Rojo' : sem === 'amarillo' ? 'Amarillo' : 'Verde';
              return (
                '<tr><td>' +
                escape(p.nombre) +
                '</td><td>' +
                escape(p.vehiculo) +
                '</td><td>' +
                escape(p.precio) +
                '</td><td>' +
                (p.activo ? 'Activo' : 'Pausado') +
                '</td><td><i class="semaforo semaforo-' +
                sem +
                '"></i>' +
                label +
                '</td></tr>'
              );
            })
            .join('')
        : '<tr><td colspan="5">Aún no tienes productos en esta vertical.</td></tr>';
    }
  }

  function escape(v) {
    return String(v ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  async function refrescar() {
    if (!sesion()) return { ok: false, error: 'Sin sesión' };
    ESTADO.cargando = true;
    var tienda = null;
    var conteos = { contactos: 0, publicados: 0, activos: 0, pausados: 0, proximos: 0 };
    var ultimos = [];
    var pagina = { items: [], hayMas: false };
    try {
      await tokenListo();
      tienda = await cargarTienda();
      try {
        conteos = await cargarConteos();
      } catch (_) {
        conteos = { contactos: 0, publicados: 0, activos: 0, pausados: 0, proximos: 0 };
      }
      try {
        ultimos = await cargarUltimosProductos(8);
      } catch (_) {
        ultimos = [];
      }
      pintarResumen(ultimos, tienda, conteos);
      try {
        await cargarPerfilEnFormulario(tienda);
      } catch (_) {
        /* perfil opcional en este paso */
      }
      try {
        pagina = await listarProductosFiltrados({ texto: '', estado: 'todos', offset: 0 });
        reemplazarPublicaciones(pagina.items);
        if (typeof global.pintarPublicacionesMaqueta === 'function') {
          global.pintarPublicacionesMaqueta({ hayMas: pagina.hayMas, pageSize: PAGE_EDITAR });
        }
      } catch (_) {
        reemplazarPublicaciones([]);
        if (typeof global.pintarPublicacionesMaqueta === 'function') {
          global.pintarPublicacionesMaqueta({ hayMas: false, pageSize: PAGE_EDITAR });
        }
      }
      return {
        ok: true,
        error: null,
        items: pagina.items || [],
        hayMas: !!pagina.hayMas,
        tienda: tienda,
        conteos: conteos,
      };
    } catch (e) {
      var msg = e instanceof Error ? e.message : String(e);
      // Aunque falle la tienda, quitar números de ejemplo del HTML.
      pintarResumen([], null, conteos);
      return { ok: false, error: mensajeAuth(msg) };
    } finally {
      ESTADO.cargando = false;
    }
  }

  async function cargarPerfilEnFormulario(tienda) {
    var form = document.querySelector('[data-rol="vendedor"] [data-panel="perfil"] form');
    if (!form || !tienda) return;
    var set = function (name, val) {
      var el = form.querySelector('[name="' + name + '"]');
      if (el) el.value = val != null ? String(val) : '';
    };
    set('nombre', tienda.nombre);
    set('nombre_comercial', tienda.nombre_comercial);
    set('rif', tienda.rif);
    set('telefono', tienda.telefono);
    set('telefono_2', tienda.telefono_2);
    set('estado', tienda.estado);
    set('ciudad', tienda.ciudad);
    set('direccion', tienda.direccion);

    var metodos = Array.isArray(tienda.metodos_pago) ? tienda.metodos_pago : [];
    form.querySelectorAll('[name="metodo_pago"]').forEach(function (chk) {
      chk.checked = metodos.indexOf(chk.value) >= 0;
    });
  }

  async function publicarDesdeForm(form) {
    if (!ESTADO.tienda) await cargarTienda();
    var fd = new FormData(form);
    var nombre = String(fd.get('nombre') || '').trim();
    var codigo = String(fd.get('codigo') || '').trim().toUpperCase();
    var categoria = String(fd.get('categoria') || '').trim();
    var monedaSel = String(fd.get('moneda') || 'USD');
    var precioRaw = String(fd.get('precio') || '').trim().replace(',', '.');
    var stockRaw = String(fd.get('stock') || '').trim();
    var disp = codigoDisponibilidad(fd.get('disponibilidad'));
    var oferta = fd.get('oferta') === 'on';
    var descripcion = String(fd.get('descripcion') || '').trim();

    if (!nombre) throw new Error('Escribe el nombre del repuesto.');
    if (!categoria) throw new Error('Elige una categoría.');
    var precio = Number(precioRaw);
    if (!Number.isFinite(precio) || precio < 0) throw new Error('Precio inválido.');

    var stock_actual = null;
    if (stockRaw !== '') {
      var sn = Number(stockRaw);
      if (!Number.isFinite(sn) || sn < 0 || !Number.isInteger(sn)) {
        throw new Error('Cantidad inválida (entero >= 0 o vacío).');
      }
      stock_actual = sn;
    }

    // Marca/modelo/año ya no se capturan: la búsqueda pública solo mira el nombre.
    var payload = {
      tienda_id: ESTADO.tienda.id,
      nombre: nombre,
      codigo: codigo || null,
      categoria: categoria,
      marca: null,
      modelo: null,
      anio: null,
      descripcion: descripcion || null,
      comentarios: descripcion || null,
      precio_usd: precio,
      moneda: monedaSel === 'Bs' ? 'BS' : 'USD',
      es_oferta: oferta,
      stock_actual: stock_actual,
      disponibilidad_aviso: stock_actual != null ? null : disp,
      activo: stock_actual === 0 ? false : true,
      aprobacion_publica: 'aprobado',
      stock_confirmado_at: new Date().toISOString(),
      pausado_por_stock_vencido: false,
      vertical: ESTADO.vertical,
    };

    await restSend('POST', '/rest/v1/productos', payload);
    return refrescar();
  }

  async function guardarPerfilDesdeForm(form) {
    if (!ESTADO.tienda) await cargarTienda();
    var fd = new FormData(form);
    var metodos = [];
    form.querySelectorAll('[name="metodo_pago"]:checked').forEach(function (chk) {
      metodos.push(chk.value);
    });
    var patch = {
      nombre: String(fd.get('nombre') || '').trim() || null,
      nombre_comercial: String(fd.get('nombre_comercial') || '').trim() || null,
      rif: String(fd.get('rif') || '').trim() || null,
      telefono: String(fd.get('telefono') || '').trim() || null,
      telefono_2: String(fd.get('telefono_2') || '').trim() || null,
      estado: String(fd.get('estado') || '').trim() || null,
      ciudad: String(fd.get('ciudad') || '').trim() || null,
      direccion: String(fd.get('direccion') || '').trim() || null,
      metodos_pago: metodos.length ? metodos : null,
    };
    await restSend(
      'PATCH',
      '/rest/v1/tiendas?id=eq.' + encodeURIComponent(ESTADO.tienda.id),
      patch
    );
    await cargarTienda();
    await cargarPerfilEnFormulario(ESTADO.tienda);
    return { ok: true };
  }

  function actualizarPublicacionEnLista(mapped) {
    var arr = global.PUBLICACIONES_MAQUETA;
    if (!arr || !mapped) return;
    var i = arr.findIndex(function (p) { return p.id === mapped.id; });
    if (i >= 0) arr[i] = mapped;
    else arr.unshift(mapped);
    if (typeof global.pintarPublicacionesMaqueta === 'function') {
      global.pintarPublicacionesMaqueta();
    }
  }

  async function recargarProductoMapeado(id) {
    if (!ESTADO.tiendaIds.length) await cargarTienda();
    var rows = await restGet(
      '/rest/v1/productos?id=eq.' +
        encodeURIComponent(id) +
        '&select=' +
        SELECT_PRODUCTOS +
        '&limit=1'
    );
    var row = Array.isArray(rows) && rows[0] ? rows[0] : null;
    return row ? mapProducto(row) : null;
  }

  async function patchProducto(id, patch) {
    await restSend('PATCH', '/rest/v1/productos?id=eq.' + encodeURIComponent(id), patch);
    var mapped = await recargarProductoMapeado(id);
    if (mapped) actualizarPublicacionEnLista(mapped);
    return { ok: true, item: mapped };
  }

  async function eliminarProducto(id) {
    await restSend('DELETE', '/rest/v1/productos?id=eq.' + encodeURIComponent(id));
    var arr = global.PUBLICACIONES_MAQUETA;
    if (arr) {
      var i = arr.findIndex(function (p) { return p.id === id; });
      if (i >= 0) arr.splice(i, 1);
      if (typeof global.pintarPublicacionesMaqueta === 'function') {
        global.pintarPublicacionesMaqueta();
      }
    }
    return { ok: true };
  }

  async function confirmarStock(id) {
    return patchProducto(id, {
      activo: true,
      pausado_por_stock_vencido: false,
      stock_confirmado_at: new Date().toISOString(),
    });
  }

  async function setActivo(id, activo) {
    var patch = { activo: !!activo };
    if (activo) {
      patch.pausado_por_stock_vencido = false;
      patch.stock_confirmado_at = new Date().toISOString();
    }
    return patchProducto(id, patch);
  }

  var LIMITE_DESCRIPCION = 2000;

  function parsePrecioProducto(valor) {
    var limpio = String(valor || '').trim();
    if (!limpio || !/^\d+(?:[.,]\d{1,2})?$/.test(limpio)) return null;
    var n = Number(limpio.replace(',', '.'));
    if (!Number.isFinite(n) || n < 0) return null;
    return Math.round(n * 100) / 100;
  }

  function parseStockActualInput(raw) {
    var t = String(raw || '').trim();
    if (!t) return { ok: true, value: null };
    if (!/^\d+$/.test(t)) {
      return { ok: false, error: 'La cantidad debe ser un numero entero (0 o mas), o dejala vacia.' };
    }
    var n = Number.parseInt(t, 10);
    if (!Number.isFinite(n) || n < 0 || n > 999999) {
      return { ok: false, error: 'La cantidad no es valida.' };
    }
    return { ok: true, value: n };
  }

  function avisoDesdeStockActual(stock) {
    if (stock <= 0) return null;
    if (stock === 1) return 'unica';
    if (stock <= 3) return 'pocas';
    if (stock >= 6) return 'muchas';
    return null;
  }

  /** Igual que patchDesdeStockActual en produccion. */
  function patchDesdeStockActual(stock, opts) {
    if (stock == null) {
      var patchNull = { stock_actual: null };
      if (opts && Object.prototype.hasOwnProperty.call(opts, 'avisoManualSiSinStock')) {
        patchNull.disponibilidad_aviso = opts.avisoManualSiSinStock ?? null;
      }
      return patchNull;
    }
    if (stock <= 0) {
      return {
        stock_actual: 0,
        disponibilidad_aviso: null,
        activo: false,
        pausado_por_stock_vencido: false,
      };
    }
    return {
      stock_actual: stock,
      disponibilidad_aviso: avisoDesdeStockActual(stock),
      activo: true,
      stock_confirmado_at: new Date().toISOString(),
      pausado_por_stock_vencido: false,
    };
  }

  /** Guardado alineado con EditarProducto.tsx (precio/moneda separados, sin vehiculo/codigo). */
  async function guardarEdicionProducto(id, fd) {
    var nombre = String(fd.get('nombre') || '').trim();
    var categoria = String(fd.get('categoria') || '').trim();
    var monedaRaw = String(fd.get('moneda') || 'USD').trim().toUpperCase();
    var moneda = monedaRaw === 'BS' || monedaRaw === 'BS.' || monedaRaw === 'BOLIVARES' ? 'BS' : 'USD';
    var precioNum = parsePrecioProducto(String(fd.get('precio') || ''));
    var stockParsed = parseStockActualInput(String(fd.get('stock') || ''));
    var dispRaw = String(fd.get('disponibilidad') || '').trim();
    var disp =
      dispRaw === 'unica' || dispRaw === 'pocas' || dispRaw === 'muchas'
        ? dispRaw
        : codigoDisponibilidad(dispRaw);
    var oferta = fd.get('oferta') === 'on' || fd.get('oferta') === 'true';
    var descripcion = String(fd.get('descripcion') || '').trim();

    if (!nombre) throw new Error('Escribe el nombre del repuesto.');
    if (!categoria) throw new Error('Selecciona la categoría del producto.');
    if (precioNum == null) throw new Error('Ingresa un precio válido con máximo 2 decimales.');
    if (descripcion.length > LIMITE_DESCRIPCION) {
      throw new Error('La descripción no puede superar los ' + LIMITE_DESCRIPCION + ' caracteres.');
    }
    if (!stockParsed.ok) throw new Error(stockParsed.error);
    var usaInventario = stockParsed.value != null;
    if (!usaInventario && !(disp === 'unica' || disp === 'pocas' || disp === 'muchas')) {
      throw new Error(
        'Selecciona la disponibilidad del producto, o indica una cantidad para calcularla automáticamente.'
      );
    }

    var inv = patchDesdeStockActual(stockParsed.value, {
      avisoManualSiSinStock: usaInventario
        ? undefined
        : disp === 'unica' || disp === 'pocas' || disp === 'muchas'
          ? disp
          : null,
    });

    var patch = {
      nombre: nombre,
      categoria: categoria,
      descripcion: descripcion || null,
      comentarios: descripcion || null,
      precio_usd: precioNum,
      moneda: moneda,
      es_oferta: oferta,
      stock_actual: inv.stock_actual,
    };
    if (inv.disponibilidad_aviso !== undefined) {
      patch.disponibilidad_aviso = inv.disponibilidad_aviso;
    } else if (!usaInventario) {
      patch.disponibilidad_aviso = disp;
    }
    if (inv.activo !== undefined) patch.activo = inv.activo;
    if (inv.stock_confirmado_at !== undefined) patch.stock_confirmado_at = inv.stock_confirmado_at;
    if (inv.pausado_por_stock_vencido !== undefined) {
      patch.pausado_por_stock_vencido = inv.pausado_por_stock_vencido;
    }

    return patchProducto(id, patch);
  }

  /* ---------- Importar productos: mismas 3 categorías / plantillas que producción ---------- */

  var IMPORT = { modo: 'alta' };
  var PLANTILLA_ALTA = ['nombre', 'comentarios', 'precio', 'moneda', 'cantidad'];
  var PLANTILLA_SYNC = ['codigo', 'nombre', 'comentarios', 'precio', 'moneda', 'cantidad'];
  var PLANTILLA_FM = PLANTILLA_SYNC.concat(['imagen_url']);
  var EJEMPLO_NOMBRE = '(EJEMPLO - borrar esta fila)';
  var EJEMPLO_CODIGO = 'EJEMPLO-001';
  var EJEMPLO_IMG =
    'https://tudominio.com/foto1.jpg;https://tudominio.com/foto2.jpg;https://tudominio.com/foto3.jpg';

  function filaEjemploAlta(vertical) {
    if (vertical === 'moto') {
      return [EJEMPLO_NOMBRE, 'Pastillas delanteras Yamaha YBR 125 2022', '18.50', 'USD', '5'];
    }
    return [EJEMPLO_NOMBRE, 'Filtro de aceite Toyota Corolla 2020', '25.50', 'USD', '10'];
  }

  function nombreArchivoPlantilla(vertical, modo) {
    if (modo === 'freemarket_fotos') {
      return vertical === 'moto'
        ? 'template_freemarket_fotos_url_moto-v3.xlsx'
        : 'template_freemarket_fotos_url_auto-v3.xlsx';
    }
    if (modo === 'sincronizar') {
      return vertical === 'moto'
        ? 'template_sincronizar_inventario_moto-v3.xlsx'
        : 'template_sincronizar_inventario_auto-v3.xlsx';
    }
    return vertical === 'moto' ? 'template_productos_moto-v3.xlsx' : 'template_productos_auto-v3.xlsx';
  }

  function descargarPlantillaImportacion(modo) {
    var X = global.XLSX;
    if (!X || !X.utils) {
      throw new Error('No se cargó la librería de Excel (vendor/xlsx.full.min.js).');
    }
    var vertical = ESTADO.vertical === 'moto' ? 'moto' : 'auto';
    var headers =
      modo === 'freemarket_fotos' ? PLANTILLA_FM : modo === 'sincronizar' ? PLANTILLA_SYNC : PLANTILLA_ALTA;
    var ejemplo =
      modo === 'freemarket_fotos'
        ? [EJEMPLO_CODIGO].concat(filaEjemploAlta(vertical), [EJEMPLO_IMG])
        : modo === 'sincronizar'
          ? [EJEMPLO_CODIGO].concat(filaEjemploAlta(vertical))
          : filaEjemploAlta(vertical);
    var ws = X.utils.aoa_to_sheet([headers, ejemplo]);
    var wb = X.utils.book_new();
    X.utils.book_append_sheet(wb, ws, 'Productos');
    X.writeFile(wb, nombreArchivoPlantilla(vertical, modo), { compression: true });
  }

  function cajaImportar() {
    return document.querySelector('[data-rol="vendedor"] [data-vendedor-importar]');
  }

  function notaImport(texto, clase) {
    var el = cajaImportar() && cajaImportar().querySelector('[data-import-nota]');
    if (!el) return;
    el.hidden = !texto;
    el.textContent = texto || '';
    el.classList.toggle('error', clase === 'error');
    el.classList.toggle('ok', clase === 'ok');
  }

  function pintarModoImport() {
    var caja = cajaImportar();
    if (!caja) return;
    caja.querySelectorAll('[data-import-modo]').forEach(function (b) {
      b.classList.toggle('activo', b.getAttribute('data-import-modo') === IMPORT.modo);
    });
    var archivo = caja.querySelector('[data-import-archivo]');
    var subir = caja.querySelector('[data-import-subir]');
    if (subir) subir.disabled = !(archivo && archivo.files && archivo.files[0]);
  }

  function iniciarImportar() {
    var caja = cajaImportar();
    if (!caja || caja.dataset.listo === '1') return;
    caja.dataset.listo = '1';
    caja.addEventListener('click', function (ev) {
      var modoBtn = ev.target.closest('[data-import-modo]');
      if (modoBtn) {
        IMPORT.modo = modoBtn.getAttribute('data-import-modo') || 'alta';
        pintarModoImport();
        notaImport('', '');
        return;
      }
      if (ev.target.closest('[data-import-plantilla]')) {
        try {
          descargarPlantillaImportacion(IMPORT.modo);
          notaImport('Plantilla descargada. Llénala y súbela con el botón naranja.', 'ok');
        } catch (e) {
          notaImport(e instanceof Error ? e.message : String(e), 'error');
        }
        return;
      }
      if (ev.target.closest('[data-import-subir]')) {
        notaImport(
          'La subida masiva real está en la app de producción. Aquí ya puedes descargar las mismas 3 plantillas.',
          ''
        );
      }
    });
    var archivo = caja.querySelector('[data-import-archivo]');
    if (archivo) {
      archivo.addEventListener('change', function () {
        pintarModoImport();
        notaImport('', '');
      });
    }
    pintarModoImport();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciarImportar);
  } else {
    iniciarImportar();
  }

  global.GeomotorPanelVendedor = {
    refrescar: refrescar,
    pintarCargaInicial: pintarCargaInicial,
    aplicarFiltrosEditar: aplicarFiltrosEditar,
    pageEditar: PAGE_EDITAR,
    publicarDesdeForm: publicarDesdeForm,
    guardarPerfilDesdeForm: guardarPerfilDesdeForm,
    confirmarStock: confirmarStock,
    setActivo: setActivo,
    eliminarProducto: eliminarProducto,
    guardarEdicionProducto: guardarEdicionProducto,
    getTienda: function () { return ESTADO.tienda; },
    getTiendaIds: function () { return ESTADO.tiendaIds.slice(); },
    getVertical: function () { return ESTADO.vertical; },
    getConteos: function () { return Object.assign({}, ESTADO.conteos); },
    activo: function () { return !!sesion() && !!ESTADO.tienda; },
  };
})(typeof window !== 'undefined' ? window : globalThis);
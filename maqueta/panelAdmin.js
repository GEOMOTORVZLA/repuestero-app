/**
 * Resumen admin real en la maqueta (mismos KPIs que produccion).
 */
(function (global) {
  function cfg() {
    return global.GEOMOTOR_SUPABASE || null;
  }

  function auth() {
    return global.GeomotorAuthMaqueta || null;
  }

  function sesion() {
    var a = auth();
    return a && a.leerSesion ? a.leerSesion() : null;
  }

  async function tokenListo() {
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
    if (s && s.access_token) return s.access_token;
    throw new Error('Tu sesión caducó. Cierra sesión y vuelve a iniciar sesión.');
  }

  function headersCon(tk) {
    var c = cfg();
    return {
      apikey: c.anonKey,
      Authorization: 'Bearer ' + tk,
      Accept: 'application/json',
      'Content-Type': 'application/json',
    };
  }

  function base() {
    return String(cfg().url).replace(/\/$/, '');
  }

  function mensajeHttp(data, text, status) {
    var msg = (data && (data.message || data.hint || data.details || data.msg)) || text || status;
    var s = String(msg).slice(0, 240);
    // Solo JWT realmente vencido → pedir re-login.
    if (/jwt expired|invalid jwt|token is expired|pgrst301/i.test(s)) {
      return 'Tu sesión caducó. Cierra sesión y vuelve a iniciar sesión.';
    }
    // RPC admin: "No autorizado" = sin rol admin o auth.uid() null (NO es lo mismo que JWT expired).
    if (/^no autorizado$/i.test(String(s).trim())) {
      return 'No autorizado. Confirma que esta cuenta es admin (app_metadata.role) o cierra sesión y vuelve a entrar.';
    }
    if (status === 401 && /unauthorized/i.test(s)) {
      return 'Tu sesión caducó. Cierra sesión y vuelve a iniciar sesión.';
    }
    return s;
  }

  function cuerpoDiceJwtVencido(data, text) {
    var s = String(
      (data && (data.message || data.msg || data.error_description)) || text || ''
    );
    return /jwt expired|invalid jwt|token is expired|pgrst301/i.test(s);
  }

  function cuerpoDiceNoAutorizado(data, text) {
    var s = String((data && data.message) || text || '').trim();
    return /^no autorizado$/i.test(s);
  }

  async function fetchAuth(ruta, opciones) {
    var o = opciones || {};
    var tk = await tokenListo();
    var res = await fetch(base() + ruta, {
      method: o.method || 'GET',
      headers: Object.assign({}, headersCon(tk), o.headers || {}),
      body: o.body,
    });
    // Reintentar con refresh ante 401 JWT o 400 «No autorizado» (auth.uid() null).
    var peekText = null;
    var peekData = null;
    var debeReintentar = res.status === 401;
    if (!debeReintentar && (res.status === 400 || res.status === 401 || res.status === 403)) {
      peekText = await res.clone().text();
      try {
        peekData = peekText ? JSON.parse(peekText) : null;
      } catch (e) {
        peekData = null;
      }
      debeReintentar =
        cuerpoDiceJwtVencido(peekData, peekText) || cuerpoDiceNoAutorizado(peekData, peekText);
    }
    if (debeReintentar) {
      var a = auth();
      if (a && typeof a.tokenVigente === 'function') {
        var tk2 = await a.tokenVigente({ forzar: true });
        if (tk2) {
          res = await fetch(base() + ruta, {
            method: o.method || 'GET',
            headers: Object.assign({}, headersCon(tk2), o.headers || {}),
            body: o.body,
          });
        }
      }
    }
    return res;
  }

  async function rpc(nombre, args) {
    var res = await fetchAuth('/rest/v1/rpc/' + nombre, {
      method: 'POST',
      body: JSON.stringify(args || {}),
    });
    var text = await res.text();
    var data = null;
    try { data = text ? JSON.parse(text) : null; } catch (e) { data = null; }
    if (!res.ok) throw new Error(mensajeHttp(data, text, res.status));
    return data;
  }

  async function countExact(path) {
    var url = path + (path.indexOf('?') >= 0 ? '&' : '?') + 'limit=1';
    var res = await fetchAuth(url, {
      headers: { Prefer: 'count=exact', Range: '0-0' },
    });
    var cr = res.headers.get('content-range') || '';
    var m = cr.match(/\/(\d+|\*)/);
    if (m && m[1] !== '*') return Number(m[1]);
    if (!res.ok) throw new Error(mensajeHttp(null, '', res.status) || ('No se pudo contar: ' + res.status));
    return 0;
  }

  function setVal(id, n) {
    var el = document.querySelector('[data-admin-resumen] [data-kpi-id="' + id + '"] [data-kpi-val]');
    if (!el) return;
    el.textContent = n == null || Number.isNaN(Number(n)) ? '—' : String(n);
  }

  function setEstado(texto, esError) {
    var el = document.querySelector('[data-admin-resumen-estado]');
    if (!el) return;
    el.textContent = texto || '';
    el.hidden = !texto;
    el.classList.toggle('error', !!esError);
  }

  function isoHaceDias(dias) {
    var d = new Date(Date.now() - dias * 86400000);
    return d.toISOString();
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function pintarTop(tablaAttr, filas, vacio) {
    var tbody = document.querySelector('[data-admin-top="' + tablaAttr + '"] tbody');
    if (!tbody) return;
    var list = Array.isArray(filas) ? filas : [];
    if (!list.length) {
      tbody.innerHTML = '<tr><td colspan="2">' + escapeHtml(vacio) + '</td></tr>';
      return;
    }
    tbody.innerHTML = list
      .map(function (f) {
        return (
          '<tr><td>' +
          escapeHtml((f.nombre && String(f.nombre).trim()) || '—') +
          '</td><td>' +
          (f.total ?? 0) +
          '</td></tr>'
        );
      })
      .join('');
  }

  var ajusteCobro = null;
  var ajustePausa = null;
  var guardandoCobro = false;
  var guardandoPausa = false;

  function leerAjusteCobro(data) {
    if (!data || typeof data !== 'object') return null;
    var modo = data.modo === 'pago' ? 'pago' : data.modo === 'cortesia' ? 'cortesia' : null;
    if (!modo) return null;
    return {
      modo: modo,
      cortesiaHasta: String(data.cortesia_hasta || '2027-06-30').slice(0, 10),
      activa: data.cortesia_activa === true,
    };
  }

  function leerAjustePausa(data) {
    if (!data || typeof data !== 'object') return null;
    if (data.modo !== 'pausar' && data.modo !== 'no_pausar') return null;
    return { modo: data.modo };
  }

  function fechaLegible(iso) {
    var p = String(iso || '').slice(0, 10).match(/^(\d{4})-(\d{2})-(\d{2})$/);
    return p ? p[3] + '/' + p[2] + '/' + p[1] : String(iso || '');
  }

  function avisoAjuste(attr, texto) {
    var el = document.querySelector('[' + attr + ']');
    if (!el) return;
    el.textContent = texto || '';
    el.hidden = !texto;
    el.classList.toggle('error', !!texto);
  }

  function pintarCobro() {
    var el = document.querySelector('[data-admin-cobro-texto]');
    if (el) {
      el.textContent =
        ajusteCobro == null
          ? 'Este control se activa cuando el ajuste ya está en la base de datos.'
          : ajusteCobro.activa
            ? 'Todos vigentes hasta el ' + fechaLegible(ajusteCobro.cortesiaHasta) +
              '. Nadie se oculta por impago. El bloqueo manual sigue igual.'
            : ajusteCobro.modo === 'cortesia'
              ? 'La pausa venció el ' + fechaLegible(ajusteCobro.cortesiaHasta) +
                '. La web ya aplica la modalidad de pago.'
              : 'Modalidad de pago: quien no tenga fecha vigente no se ve en la web.';
    }
    document.querySelectorAll('[data-admin-cobro]').forEach(function (b) {
      b.disabled = guardandoCobro || ajusteCobro == null;
      b.classList.toggle('activo', !!ajusteCobro && ajusteCobro.modo === b.dataset.adminCobro);
    });
  }

  function pintarPausa() {
    var el = document.querySelector('[data-admin-pausa-texto]');
    if (el) {
      el.textContent =
        ajustePausa == null
          ? 'Este control se activa cuando el ajuste ya está en la base de datos.'
          : ajustePausa.modo === 'no_pausar'
            ? 'La pausa automática está apagada. Ningún artículo se pausa por fecha. Los que ya están pausados siguen así hasta que los actives. La pausa manual sigue igual.'
            : 'Modo de pausar artículos: lo que lleve más de 60 días sin confirmar stock se pausa solo.';
    }
    document.querySelectorAll('[data-admin-pausa]').forEach(function (b) {
      b.disabled = guardandoPausa || ajustePausa == null;
      b.classList.toggle('activo', !!ajustePausa && ajustePausa.modo === b.dataset.adminPausa);
    });
  }

  function avisoAjusteFallo(attr, e, sqlHint) {
    var msg = e && e.message ? String(e.message) : String(e || '');
    if (/sesión caducó|jwt|expired|unauthorized|no autorizado/i.test(msg)) {
      avisoAjuste(attr, msg);
      return;
    }
    avisoAjuste(attr, sqlHint);
  }

  async function cargarAjustes() {
    try {
      ajusteCobro = leerAjusteCobro(await rpc('admin_leer_ajuste_cobro'));
      avisoAjuste('data-admin-cobro-aviso', ajusteCobro ? '' : 'No se pudo leer el ajuste de cobro.');
    } catch (e) {
      ajusteCobro = null;
      avisoAjusteFallo(
        'data-admin-cobro-aviso',
        e,
        'Para usar este control, ejecuta el archivo supabase-ajuste-cobro.sql en el editor SQL de Supabase.'
      );
    }
    pintarCobro();
    try {
      ajustePausa = leerAjustePausa(await rpc('admin_leer_ajuste_pausa_articulos'));
      avisoAjuste('data-admin-pausa-aviso', ajustePausa ? '' : 'No se pudo leer el ajuste de pausa de artículos.');
    } catch (e) {
      ajustePausa = null;
      avisoAjusteFallo(
        'data-admin-pausa-aviso',
        e,
        'Para usar este control, ejecuta el archivo supabase-ajuste-pausa-articulos.sql en el editor SQL de Supabase.'
      );
    }
    pintarPausa();
  }

  async function cambiarCobro(modo) {
    if (ajusteCobro == null || ajusteCobro.modo === modo || guardandoCobro) return;
    var hasta = fechaLegible(ajusteCobro.cortesiaHasta);
    var pregunta =
      modo === 'cortesia'
        ? '¿Mantener a todos vigentes hasta el ' + hasta +
          '? Nadie se oculta por impago. El bloqueo manual sigue igual y las fechas de cada cuenta no se borran.'
        : '¿Volver a la modalidad de pago? Quien no tenga fecha vigente deja de verse en la web. Las fechas guardadas no cambian.';
    if (!global.confirm(pregunta)) return;
    guardandoCobro = true;
    avisoAjuste('data-admin-cobro-aviso', '');
    pintarCobro();
    try {
      var leido = leerAjusteCobro(await rpc('admin_set_ajuste_cobro', { p_modo: modo }));
      if (leido) ajusteCobro = leido;
    } catch (e) {
      avisoAjuste('data-admin-cobro-aviso', e.message || String(e));
      return;
    } finally {
      guardandoCobro = false;
      pintarCobro();
    }
    await refrescar();
  }

  async function cambiarPausa(modo) {
    if (ajustePausa == null || ajustePausa.modo === modo || guardandoPausa) return;
    var pregunta =
      modo === 'no_pausar'
        ? '¿Dejar de pausar artículos por fecha? El proceso diario no pausará más. Los que ya están pausados siguen pausados, y la pausa manual sigue igual.'
        : '¿Volver al modo de pausar artículos? Lo que lleve más de 60 días sin confirmar stock se pausará en la próxima corrida automática.';
    if (!global.confirm(pregunta)) return;
    guardandoPausa = true;
    avisoAjuste('data-admin-pausa-aviso', '');
    pintarPausa();
    try {
      var leido = leerAjustePausa(await rpc('admin_set_ajuste_pausa_articulos', { p_modo: modo }));
      if (leido) ajustePausa = leido;
    } catch (e) {
      avisoAjuste('data-admin-pausa-aviso', e.message || String(e));
    } finally {
      guardandoPausa = false;
      pintarPausa();
    }
  }

  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-admin-cobro], [data-admin-pausa]');
    if (!b || b.disabled) return;
    if (b.dataset.adminCobro) void cambiarCobro(b.dataset.adminCobro);
    else void cambiarPausa(b.dataset.adminPausa);
  });

  async function cargarFlujo() {
    var nota = document.querySelector('[data-admin-flujo-nota]');
    try {
      var flujo = await rpc('admin_flujo_contactos');
      var hoy = (flujo && flujo.hoy) || {};
      var d7 = (flujo && flujo.d7) || {};
      var d30 = (flujo && flujo.d30) || {};
      setVal('flujo_hoy_ficha', hoy.modal ?? 0);
      setVal('flujo_hoy_wa', hoy.whatsapp ?? 0);
      setVal('flujo_hoy_total', hoy.total ?? 0);
      setVal('flujo_d7_ficha', d7.modal ?? 0);
      setVal('flujo_d7_wa', d7.whatsapp ?? 0);
      setVal('flujo_d7_total', d7.total ?? 0);
      setVal('flujo_d30_ficha', d30.modal ?? 0);
      setVal('flujo_d30_wa', d30.whatsapp ?? 0);
      setVal('flujo_d30_total', d30.total ?? 0);
      pintarTop('vendedores', flujo && flujo.top_vendedores, 'Aún no hay contactos a vendedores.');
      pintarTop('productos', flujo && flujo.top_productos, 'Aún no hay contactos a productos.');
      pintarTop('talleres', flujo && flujo.top_talleres, 'Aún no hay contactos a talleres.');
      if (nota) nota.hidden = true;
    } catch (e) {
      [
        'flujo_hoy_ficha','flujo_hoy_wa','flujo_hoy_total',
        'flujo_d7_ficha','flujo_d7_wa','flujo_d7_total',
        'flujo_d30_ficha','flujo_d30_wa','flujo_d30_total'
      ].forEach(function (id) { setVal(id, '—'); });
      pintarTop('vendedores', [], 'No disponible');
      pintarTop('productos', [], 'No disponible');
      pintarTop('talleres', [], 'No disponible');
      if (nota) {
        nota.hidden = false;
        nota.textContent =
          'No se pudieron cargar métricas de flujo. ¿Está desplegado supabase-admin-flujo-contactos.sql? ' +
          (e.message || e);
      }
    }
  }

  async function cargarConteoEstado() {
    var tbody = document.querySelector('[data-admin-conteo-estado] tbody');
    var nota = document.querySelector('[data-admin-estado-nota]');
    if (!tbody) return;
    try {
      var rows = await rpc('admin_conteo_por_estado');
      var list = Array.isArray(rows) ? rows : [];
      if (!list.length) {
        tbody.innerHTML = '<tr><td colspan="4">Sin datos de estados todavía.</td></tr>';
        return;
      }
      tbody.innerHTML = list
        .map(function (r) {
          var estado = escapeHtml(r.estado || '—');
          var v = r.vendedores ?? 0;
          var t = r.talleres ?? 0;
          var g = r.gruas ?? 0;
          return (
            '<tr>' +
            '<td data-label="Estado">' + estado + '</td>' +
            '<td data-label="Vend.">' + v + '</td>' +
            '<td data-label="Tall.">' + t + '</td>' +
            '<td data-label="Grúas">' + g + '</td>' +
            '</tr>'
          );
        })
        .join('');
      if (nota) nota.hidden = true;
    } catch (e) {
      tbody.innerHTML = '<tr><td colspan="4">No disponible.</td></tr>';
      if (nota) {
        nota.hidden = false;
        nota.textContent = 'No se pudo cargar conteo por estado: ' + (e.message || e);
      }
    }
  }

  async function refrescar() {
    var s = sesion();
    if (!s || !s.user) {
      setEstado('Inicia sesión como admin para ver los indicadores reales.', true);
      avisoAjuste('data-admin-cobro-aviso', 'Sin sesión admin.');
      avisoAjuste('data-admin-pausa-aviso', 'Sin sesión admin.');
      ajusteCobro = null;
      ajustePausa = null;
      pintarCobro();
      pintarPausa();
      return { ok: false };
    }

    var correo = document.querySelector('[data-rol="admin"] .panel-correo');
    if (correo) correo.textContent = s.user.email || 'admin';

    setEstado('Cargando indicadores reales…', false);

    try {
      await tokenListo();
    } catch (e) {
      var msgSes = e.message || String(e);
      setEstado(msgSes, true);
      avisoAjuste('data-admin-cobro-aviso', msgSes);
      avisoAjuste('data-admin-pausa-aviso', msgSes);
      ajusteCobro = null;
      ajustePausa = null;
      pintarCobro();
      pintarPausa();
      return { ok: false, error: msgSes };
    }

    try {
      var counts = await rpc('admin_dashboard_counts');
      if (!counts || typeof counts !== 'object') throw new Error('RPC sin datos');

      setVal('vendedores_suspendidos_impago', counts.vendedores_suspendidos_impago);
      setVal('talleres_suspendidos_impago', counts.talleres_suspendidos_impago);
      setVal('productos_pendientes_web', counts.productos_pendientes_web);
      // Paridad DashboardAdmin: Usuarios (total) = vendedores + talleres + grúas (no Auth users).
      var nVend = Number(counts.vendedores_total) || 0;
      var nTall = Number(counts.talleres_total) || 0;
      var nGrua = Number(counts.gruas_total) || 0;
      setVal('usuarios_total', nVend + nTall + nGrua);
      setVal('vendedores_total', counts.vendedores_total);
      setVal('talleres_total', counts.talleres_total);
      setVal('gruas_total', counts.gruas_total);
      setVal('productos_total', counts.productos_total);
      setVal('productos_activos', counts.productos_activos);
      setVal('productos_auto', counts.productos_auto);
      setVal('productos_moto', counts.productos_moto);
      setVal('productos_pausados_stock0', counts.productos_pausados_stock0);
      setVal('productos_pausados_fecha', counts.productos_pausados_fecha);
      setVal('productos_pausados_vendedor', counts.productos_pausados_vendedor);

      var desde = isoHaceDias(5);
      try {
        var vn = await countExact(
          '/rest/v1/tiendas?select=id&created_at=gte.' + encodeURIComponent(desde)
        );
        setVal('vendedores_nuevos', vn);
      } catch (e) {
        setVal('vendedores_nuevos', '—');
      }
      try {
        var tn = await countExact(
          '/rest/v1/talleres?select=id&created_at=gte.' + encodeURIComponent(desde)
        );
        setVal('talleres_nuevos', tn);
      } catch (e) {
        setVal('talleres_nuevos', '—');
      }
      try {
        var gn = await countExact(
          '/rest/v1/gruas?select=id&created_at=gte.' + encodeURIComponent(desde)
        );
        setVal('gruas_nuevas', gn);
      } catch (e) {
        setVal('gruas_nuevas', '—');
      }

      await Promise.all([cargarAjustes(), cargarFlujo(), cargarConteoEstado()]);
      setEstado('Indicadores cargados desde Supabase (mismos del panel admin de producción).', false);
      return { ok: true, counts: counts };
    } catch (e) {
      var msg = e.message || String(e);
      setEstado(
        /sesión caducó/i.test(msg)
          ? msg
          : 'No se pudieron cargar los KPIs admin. ¿La cuenta es admin y existe admin_dashboard_counts? ' + msg,
        true
      );
      // No dejar cobro/pausa en «Leyendo…» si falló el KPI.
      try {
        await cargarAjustes();
      } catch (_) {
        ajusteCobro = null;
        ajustePausa = null;
        pintarCobro();
        pintarPausa();
      }
      return { ok: false, error: msg };
    }
  }


  function etiquetaClaseFicha(clase) {
    if (clase === 'taller') return 'Taller';
    if (clase === 'vendedor') return 'Vendedor';
    return 'Producto';
  }

  function cajaDetalleKpi() {
    return document.querySelector('[data-admin-resumen] [data-kpi-detalle]');
  }

  async function abrirDetalleKpi(kpiId, titulo, texto) {
    var detalle = cajaDetalleKpi();
    if (!detalle) return;
    detalle.hidden = false;
    var tEl = detalle.querySelector('[data-kpi-titulo-vista]');
    var xEl = detalle.querySelector('[data-kpi-texto-vista]');
    var mEl = detalle.querySelector('[data-kpi-meta-vista]');
    var tabla = detalle.querySelector('[data-kpi-tabla-vista]');
    if (tEl) tEl.textContent = titulo || '';
    if (xEl) xEl.textContent = texto || '';
    if (mEl) {
      mEl.hidden = true;
      mEl.textContent = '';
    }
    if (tabla) tabla.innerHTML = '';

    try {
      detalle.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } catch (_) { /* ignore */ }

    if (kpiId !== 'flujo_hoy_ficha' && kpiId !== 'flujo_hoy_fichas') {
      if (tabla) {
        tabla.innerHTML =
          '<p class="pantalla-texto">Este indicador no tiene listado detallado aquí. El de «Hoy · abrió ficha» sí muestra producto, vendedor o taller.</p>';
      }
      return;
    }

    if (tabla) tabla.innerHTML = '<p class="pantalla-texto">Cargando fichas de hoy…</p>';
    try {
      var filas = await rpc('admin_flujo_fichas_hoy');
      var list = Array.isArray(filas) ? filas : [];
      if (!list.length) {
        if (tabla) {
          tabla.innerHTML =
            '<p class="pantalla-texto">El contador marca aperturas de hoy, pero no hay filas con producto/tienda/taller vinculado. Puede ser un contacto incompleto o hay que actualizar <code>admin_flujo_fichas_hoy</code> en Supabase.</p>';
        }
        return;
      }
      if (tabla) {
        tabla.innerHTML =
          '<table class="tabla"><thead><tr><th>Tipo</th><th>Nombre</th><th>De quién</th><th>Veces</th></tr></thead><tbody>' +
          list
            .map(function (fila) {
              return (
                '<tr><td>' +
                escapeHtml(etiquetaClaseFicha(fila.clase)) +
                '</td><td>' +
                escapeHtml((fila.nombre && String(fila.nombre).trim()) || '—') +
                '</td><td>' +
                escapeHtml((fila.dueno && String(fila.dueno).trim()) || '—') +
                '</td><td>' +
                escapeHtml(fila.veces == null ? 0 : fila.veces) +
                '</td></tr>'
              );
            })
            .join('') +
          '</tbody></table>';
      }
    } catch (e) {
      if (tabla) {
        tabla.innerHTML =
          '<p class="form-nota error">No se pudo cargar el listado. Ejecuta en Supabase <code>supabase-admin-flujo-contactos.sql</code> y recarga. Detalle: ' +
          escapeHtml(e.message || e) +
          '</p>';
      }
    }
  }

  global.GeomotorPanelAdmin = {
    refrescar: refrescar,
    abrirDetalleKpi: abrirDetalleKpi,
    /** null mientras no se haya leído el ajuste de cobro. */
    cobroCortesiaActiva: function () {
      return ajusteCobro ? ajusteCobro.activa : null;
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
/**
 * Listados y acciones reales del panel admin en la maqueta
 * (mismos RPC y criterios que src/components/DashboardAdmin.tsx).
 * Requiere: env.local.js y auth.js. Usa GeomotorPanelAdmin (panelAdmin.js) si está cargado.
 */
(function (global) {
  var PAGE = 100;
  var DIAS_REGISTRO_NUEVO = 5;
  var DIAS_PRODUCTO_RECIENTE = 5;
  var RIF_VITRINAS = ['VITRINA-AUTO', 'VITRINA-MOTO'];
  var EMAIL_VITRINA_SUFIJO = '@interno.geomotor';

  var TIENDAS_SELECT =
    'id,user_id,nombre,nombre_comercial,rif,telefono,email,estado,ciudad,latitud,longitud,bloqueado,aprobacion_estado,created_at,membresia_hasta,vertical';
  var TALLERES_SELECT =
    'id,user_id,nombre,nombre_comercial,rif,especialidad,telefono,email,estado,ciudad,latitud,longitud,bloqueado,aprobacion_estado,created_at,membresia_hasta';
  var GRUAS_SELECT =
    'id,user_id,nombre,nombre_comercial,rif,tipos,servicio_24h,auxilio_vial,telefono,email,estado,ciudad,latitud,longitud,bloqueado,aprobacion_estado,created_at,membresia_hasta';
  var PRODUCTOS_SELECT =
    'id,nombre,codigo,tienda_id,categoria,marca,modelo,anio,precio_usd,moneda,activo,aprobacion_publica,imagen_url,created_at,stock_confirmado_at,pausado_por_stock_vencido,stock_actual,vertical,tiendas(id,nombre,nombre_comercial)';
  var PRODUCTOS_SELECT_SIN_CODIGO = PRODUCTOS_SELECT.replace('codigo,', '');

  var TIPOS_GRUA = {
    plataforma: 'Plataforma (cama baja)',
    tiro_gancho: 'Gancho / tiro',
    motos: 'Especial para motos',
    pesada: 'Pesada (camiones y gandolas)',
  };

  /* ---------- Supabase REST ---------- */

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

  function debeReintentarAuth(status, data) {
    if (status === 401) return true;
    var msg = String((data && data.message) || '').trim();
    return /jwt expired|invalid jwt|token is expired|pgrst301|^no autorizado$/i.test(msg);
  }

  function mensajeErrorHttp(data, status) {
    var err = data && typeof data === 'object' ? data : {};
    var msg =
      err.message ||
      err.msg ||
      (typeof err.error === 'string' ? err.error : '') ||
      (typeof data === 'string' && data ? data.slice(0, 240) : '') ||
      'Error ' + status;
    msg = String(msg);
    if (/jwt expired|invalid jwt|token is expired|pgrst301/i.test(msg)) {
      return 'Tu sesión caducó. Cierra sesión y vuelve a iniciar sesión.';
    }
    if (/^no autorizado$/i.test(msg.trim())) {
      return 'No autorizado. Confirma que esta cuenta es admin o cierra sesión y vuelve a entrar.';
    }
    return msg;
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
    function headersCon(token) {
      var h = { apikey: c.anonKey, Authorization: 'Bearer ' + token, Accept: 'application/json' };
      if (o.cuerpo !== undefined) h['Content-Type'] = 'application/json';
      if (o.prefer) h.Prefer = o.prefer;
      return h;
    }
    var res;
    try {
      res = await fetch(base() + ruta, {
        method: metodo,
        headers: headersCon(tk),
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
    if (!res.ok && debeReintentarAuth(res.status, data)) {
      var a = auth();
      var tk2 = a && a.tokenVigente ? await a.tokenVigente({ forzar: true }) : null;
      if (tk2) {
        try {
          res = await fetch(base() + ruta, {
            method: metodo,
            headers: headersCon(tk2),
            body: o.cuerpo !== undefined ? JSON.stringify(o.cuerpo) : undefined,
          });
          texto = await res.text();
          try {
            data = texto ? JSON.parse(texto) : null;
          } catch (e2) {
            data = texto;
          }
        } catch (e3) {
          return { data: null, count: null, error: { message: 'No se pudo conectar con Supabase.' } };
        }
      }
    }
    var count = null;
    var m = (res.headers.get('content-range') || '').match(/\/(\d+)$/);
    if (m) count = Number(m[1]);
    if (!res.ok) {
      return { data: null, count: count, error: { message: mensajeErrorHttp(data, res.status) } };
    }
    return { data: data, count: count, error: null };
  }

  function rpc(nombre, args) {
    return llamar('/rest/v1/rpc/' + nombre, { metodo: 'POST', cuerpo: args || {} });
  }

  function errorFuncionInexistente(error) {
    var m = String((error && error.message) || '').toLowerCase();
    return m.indexOf('function') >= 0 || m.indexOf('could not find') >= 0;
  }

  /* ---------- Criterios compartidos con producción ---------- */

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function txt(v) {
    var s = v == null ? '' : String(v).trim();
    return s || '—';
  }

  function esTiendaVitrina(rif) {
    return RIF_VITRINAS.indexOf(String(rif || '').trim().toUpperCase()) >= 0;
  }

  function esUsuarioVitrina(email) {
    return String(email || '').trim().toLowerCase().slice(-EMAIL_VITRINA_SUFIJO.length) === EMAIL_VITRINA_SUFIJO;
  }

  function fechaCalendarioUtc(d) {
    d = d || new Date();
    return (
      d.getUTCFullYear() +
      '-' +
      String(d.getUTCMonth() + 1).padStart(2, '0') +
      '-' +
      String(d.getUTCDate()).padStart(2, '0')
    );
  }

  function fechaMembresiaDesdeHoyUtc(dias) {
    var d = new Date();
    d.setUTCDate(d.getUTCDate() + dias);
    return fechaCalendarioUtc(d);
  }

  function isoHaceDias(dias) {
    return new Date(Date.now() - dias * 86400000).toISOString();
  }

  function fmtFechaCorta(v) {
    if (!v) return '—';
    var p = String(v).trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (p) return p[3] + '/' + p[2] + '/' + p[1];
    return String(v);
  }

  var cobroCortesiaActiva = false;

  function membresiaVencidaOSinFecha(hasta) {
    if (hasta == null || String(hasta).trim() === '') return true;
    var p = String(hasta).trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!p) return true;
    return p[1] + '-' + p[2] + '-' + p[3] < fechaCalendarioUtc();
  }

  function ocultarPorFechaMembresia(hasta) {
    if (cobroCortesiaActiva) return false;
    return membresiaVencidaOSinFecha(hasta);
  }

  function aprobacion(p) {
    return String(p.aprobacion_estado || 'aprobado').toLowerCase();
  }

  function perfilSuspendidoPorImpago(p) {
    if (aprobacion(p) !== 'aprobado') return false;
    if (p.bloqueado === true) return true;
    return ocultarPorFechaMembresia(p.membresia_hasta);
  }

  function etiquetaPago(p) {
    if (!perfilSuspendidoPorImpago(p)) return { texto: 'OK', clase: 'ok', title: 'Al día' };
    var title =
      p.bloqueado === true
        ? 'Suspendido — bloqueo admin'
        : p.membresia_hasta == null || String(p.membresia_hasta).trim() === ''
          ? 'Suspendido — sin fecha membresía'
          : 'Suspendido — membresía vencida';
    return { texto: 'NO', clase: 'rechazado', title: title };
  }

  function etiquetaVisibilidad(p) {
    if (aprobacion(p) !== 'aprobado') return { texto: '—', clase: '', title: 'Sin autorización web' };
    if (p.bloqueado === true) return { texto: 'Oculta', clase: 'pendiente', title: 'Oculta (bloqueo admin)' };
    if (ocultarPorFechaMembresia(p.membresia_hasta)) {
      return { texto: 'Oculta', clase: 'pendiente', title: 'Oculta (sin membresía vigente)' };
    }
    return { texto: 'Visible', clase: 'ok', title: 'Visible en web' };
  }

  function etiquetaAprobacion(estado) {
    var e = String(estado || 'aprobado').toLowerCase();
    if (e === 'pendiente') return { texto: 'Pendiente', clase: 'pendiente' };
    if (e === 'rechazado') return { texto: 'Rechazado', clase: 'rechazado' };
    return { texto: 'Aprobado', clase: 'ok' };
  }

  function esRegistroNuevo(createdAt) {
    if (!createdAt) return false;
    var t = new Date(createdAt).getTime();
    if (Number.isNaN(t)) return false;
    return Date.now() - t <= DIAS_REGISTRO_NUEVO * 86400000;
  }

  function cmpIsoDesc(a, b) {
    return (b ? Date.parse(b) : 0) - (a ? Date.parse(a) : 0);
  }

  function coord(v) {
    if (v == null) return null;
    var n = parseFloat(String(v).trim().replace(',', '.'));
    return Number.isFinite(n) ? n : null;
  }

  function coordenadaValida(lat, lng) {
    if (lat == null || lng == null) return false;
    if (Math.abs(lat) < 0.0001 && Math.abs(lng) < 0.0001) return false;
    return lat >= 0.5 && lat <= 12.6 && lng >= -73.4 && lng <= -59.8;
  }

  function telefonoValido(tel) {
    var d = String(tel || '').replace(/\D/g, '');
    if ((d.length === 10 || d.length === 11) && d.charAt(0) === '0') return true;
    if (d.length === 10 && /^[24]/.test(d)) return true;
    if (d.indexOf('58') === 0 && (d.length === 12 || d.length === 13)) return true;
    return false;
  }

  /** Mismo mensaje que mensajeNegocioNoListoParaAprobar (validarDatosNegocio.ts). */
  function mensajeNoListoParaAprobar(n) {
    if (String(n.nombre || '').trim().length < 2 && String(n.nombre_comercial || '').trim().length < 2) {
      return 'Indica el nombre jurídico o comercial del negocio (mínimo 2 caracteres).';
    }
    if (!telefonoValido(n.telefono)) return 'Indica un teléfono de empresa válido (código de área + 7 dígitos).';
    if (!String(n.estado || '').trim()) return 'Selecciona el estado.';
    if (!String(n.ciudad || '').trim()) return 'Selecciona la ciudad o municipio.';
    if (!coordenadaValida(coord(n.latitud), coord(n.longitud))) {
      return 'Indica la ubicación en el mapa o con GPS (coordenadas válidas en Venezuela; no se acepta 0,0).';
    }
    return null;
  }

  function nombreNegocio(n) {
    var c = String(n.nombre_comercial || '').trim();
    var j = String(n.nombre || '').trim();
    if (c && j && c.toLowerCase() !== j.toLowerCase()) return c + ' · ' + j;
    return c || j || '—';
  }

  function nombreCorto(n) {
    return String(n.nombre_comercial || '').trim() || String(n.nombre || '').trim() || n.id;
  }

  function celdaGps(n) {
    var lat = coord(n.latitud);
    var lng = coord(n.longitud);
    if (lat == null || lng == null) return '—';
    if (Math.abs(lat) < 0.0001 && Math.abs(lng) < 0.0001) return '0, 0 (sin ubicación)';
    return lat.toFixed(5) + ', ' + lng.toFixed(5);
  }

  /** Quita los caracteres reservados de los filtros or/and de PostgREST. */
  function limpiarBusqueda(t) {
    return String(t || '')
      .replace(/[\\"*%(),]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function filtroOrIlike(campos, t) {
    var v = limpiarBusqueda(t);
    if (!v) return '';
    return (
      '&or=' +
      encodeURIComponent(
        '(' +
          campos
            .map(function (c) {
              return c + '.ilike.*' + v + '*';
            })
            .join(',') +
          ')'
      )
    );
  }

  /** Cada palabra debe aparecer en alguno de los campos (como aplicarTerminosTextoAMisProductos). */
  function filtroPalabras(campos, t) {
    var palabras = limpiarBusqueda(t).split(' ').filter(Boolean);
    if (!palabras.length) return '';
    var partes = palabras.map(function (w) {
      return (
        'or(' +
        campos
          .map(function (c) {
            return c + '.ilike.*' + w + '*';
          })
          .join(',') +
        ')'
      );
    });
    return '&and=' + encodeURIComponent('(' + partes.join(',') + ')');
  }

  function chip(texto, clase, title) {
    return (
      '<span class="pub-chip' +
      (clase ? ' ' + clase : '') +
      '"' +
      (title ? ' title="' + escapeHtml(title) + '"' : '') +
      '>' +
      escapeHtml(texto) +
      '</span>'
    );
  }

  function boton(op, etiqueta, datos, clase, title) {
    var attrs = '';
    Object.keys(datos || {}).forEach(function (k) {
      attrs += ' data-' + k + '="' + escapeHtml(datos[k]) + '"';
    });
    return (
      '<button type="button" data-op="' +
      op +
      '"' +
      attrs +
      (clase ? ' class="' + clase + '"' : '') +
      (title ? ' title="' + escapeHtml(title) + '"' : '') +
      '>' +
      escapeHtml(etiqueta) +
      '</button>'
    );
  }

  /* ---------- Estado y utilidades de pantalla ---------- */

  var st = {};

  function estado(key) {
    if (!st[key]) {
      st[key] = { filas: [], offset: 0, hayMas: false, cargado: false, cargando: false, ocupado: null, total: null };
    }
    return st[key];
  }

  function raiz(key) {
    return document.querySelector('[data-rol="admin"] [data-admin-ops="' + key + '"]');
  }

  function q(key, sel) {
    var r = raiz(key);
    return r ? r.querySelector(sel) : null;
  }

  function nota(key, texto, tipo) {
    var el = q(key, '[data-ops-nota]');
    if (!el) return;
    el.textContent = texto || '';
    el.hidden = !texto;
    el.classList.toggle('error', tipo === 'error');
    el.classList.toggle('ok', tipo === 'ok');
  }

  function valorFiltro(key, nombre) {
    var r = raiz(key);
    var el = r ? r.querySelector('[data-ops-filtros] [name="' + nombre + '"]') : null;
    return el ? String(el.value || '') : '';
  }

  function pintarCuerpo(key, html, columnas, vacio) {
    var tbody = q(key, '[data-ops-tbody]');
    if (!tbody) return;
    tbody.innerHTML = html || '<tr><td colspan="' + columnas + '">' + escapeHtml(vacio) + '</td></tr>';
  }

  function pintarPie(key, mostrados, total) {
    var s = estado(key);
    var conteo = q(key, '[data-ops-conteo]');
    if (conteo) {
      if (!s.cargado) {
        conteo.textContent = '';
      } else if (total != null) {
        conteo.textContent = mostrados + '/' + total;
      } else {
        conteo.textContent = mostrados + (s.hayMas ? '/…' : '/' + mostrados);
      }
      conteo.title = total != null
        ? 'Mostrando ' + mostrados + ' de ' + total
        : 'Mostrando ' + mostrados;
    }
    var mas = q(key, '[data-op="mas"]');
    if (mas) {
      mas.hidden = !s.hayMas;
      mas.disabled = s.cargando;
      mas.textContent = s.cargando ? 'Cargando…' : 'Cargar más (' + PAGE + ')';
    }
  }

  function esAdminEnJwt(user) {
    if (!user) return false;
    var a = auth();
    if (a && typeof a.esAdmin === 'function') return a.esAdmin(user);
    var r = (user.app_metadata && user.app_metadata.role) || '';
    return String(r).trim().toLowerCase() === 'admin';
  }

  function esAdminActivo() {
    var s = sesion();
    if (!s || !s.user) return false;
    var perfil = global.__geomotorPerfilMaqueta;
    if (perfil && perfil.rol === 'admin') return true;
    if (esAdminEnJwt(s.user)) return true;
    return !perfil;
  }

  async function sincronizarCobro() {
    var pa = global.GeomotorPanelAdmin;
    if (pa && typeof pa.cobroCortesiaActiva === 'function') {
      var v = pa.cobroCortesiaActiva();
      if (v != null) {
        cobroCortesiaActiva = v === true;
        return;
      }
    }
    var r = await rpc('admin_leer_ajuste_cobro');
    cobroCortesiaActiva = !r.error && r.data && r.data.cortesia_activa === true;
  }

  function refrescarKpis() {
    var pa = global.GeomotorPanelAdmin;
    if (pa && typeof pa.refrescar === 'function') void pa.refrescar();
  }

  /* ---------- Perfiles: vendedores, talleres y grúas ---------- */

  var PERFILES = {
    vendedores: {
      tabla: 'tiendas',
      select: TIENDAS_SELECT,
      rpcAprob: 'admin_set_tienda_aprobacion',
      rpcBloq: 'admin_set_tienda_bloqueada',
      rpcMemb: 'admin_set_tienda_membresia_hasta',
      rpcSuspendidos: 'admin_list_tiendas_suspendidas_impago',
      paramId: 'p_tienda_id',
      paramBloq: 'p_bloqueada',
      excluirVitrinas: true,
      singular: 'vendedor',
      plural: 'vendedores',
      columnas: 13,
      extraTitulo: 'Vertical',
      extra: function (v) {
        return String(v.vertical || 'auto') === 'moto' ? 'Moto' : 'Auto';
      },
    },
    talleres: {
      tabla: 'talleres',
      select: TALLERES_SELECT,
      rpcAprob: 'admin_set_taller_aprobacion',
      rpcBloq: 'admin_set_taller_bloqueado',
      rpcMemb: 'admin_set_taller_membresia_hasta',
      rpcSuspendidos: 'admin_list_talleres_suspendidos_impago',
      paramId: 'p_taller_id',
      paramBloq: 'p_bloqueado',
      singular: 'taller',
      plural: 'talleres',
      columnas: 13,
      extraTitulo: 'Especialidad',
      extra: function (t) {
        var e = t.especialidad;
        if (Array.isArray(e)) return e.filter(Boolean).join(', ') || '—';
        return txt(e);
      },
    },
    gruas: {
      tabla: 'gruas',
      select: GRUAS_SELECT,
      rpcAprob: 'admin_set_grua_aprobacion',
      rpcBloq: 'admin_set_grua_bloqueada',
      rpcMemb: 'admin_set_grua_membresia_hasta',
      rpcSuspendidos: null,
      paramId: 'p_grua_id',
      paramBloq: 'p_bloqueada',
      singular: 'grúa',
      plural: 'grúas',
      columnas: 13,
      extraTitulo: 'Tipos · servicio',
      extra: function (g) {
        var tipos = (Array.isArray(g.tipos) ? g.tipos : []).map(function (id) {
          return TIPOS_GRUA[id] || id;
        });
        var serv = [];
        if (g.servicio_24h) serv.push('24 h');
        if (g.auxilio_vial) serv.push('Auxilio');
        return (tipos.join(', ') || '—') + (serv.length ? ' · ' + serv.join(' · ') : '');
      },
    },
  };

  function filtrarVitrinas(cfgP, rows) {
    return cfgP.excluirVitrinas
      ? rows.filter(function (r) {
          return !esTiendaVitrina(r.rif);
        })
      : rows;
  }

  function coincideBusquedaPerfil(r, t) {
    var v = limpiarBusqueda(t).toLowerCase();
    if (!v) return true;
    return [r.rif, r.nombre, r.nombre_comercial, r.telefono, r.email].some(function (x) {
      return String(x || '').toLowerCase().indexOf(v) >= 0;
    });
  }

  async function pedirPaginaPerfiles(key, offset) {
    var c = PERFILES[key];
    var buscar = valorFiltro(key, 'buscar');
    var filtro = valorFiltro(key, 'filtro') || 'todos';

    if (filtro === 'suspendidos') {
      if (c.rpcSuspendidos) {
        var r = await rpc(c.rpcSuspendidos, { p_limit: 2000 });
        if (!r.error) {
          var lista = filtrarVitrinas(c, Array.isArray(r.data) ? r.data : []).filter(function (x) {
            return coincideBusquedaPerfil(x, buscar);
          });
          return { filas: lista, hayMas: false, error: null };
        }
      }
      var fb = await llamar(
        '/rest/v1/' + c.tabla + '?select=' + c.select + '&order=created_at.desc,id.desc&limit=2000' +
          filtroOrIlike(['rif', 'nombre', 'nombre_comercial', 'telefono', 'email'], buscar)
      );
      if (fb.error) return { filas: [], hayMas: false, error: fb.error.message };
      return {
        filas: filtrarVitrinas(c, fb.data || []).filter(perfilSuspendidoPorImpago),
        hayMas: false,
        error: null,
      };
    }

    var ruta =
      '/rest/v1/' + c.tabla + '?select=' + c.select + '&order=created_at.desc,id.desc' +
      '&offset=' + offset + '&limit=' + PAGE +
      filtroOrIlike(['rif', 'nombre', 'nombre_comercial', 'telefono', 'email'], buscar);
    if (filtro === 'nuevos_5d') ruta += '&created_at=gte.' + encodeURIComponent(isoHaceDias(DIAS_REGISTRO_NUEVO));
    var res = await llamar(ruta);
    if (res.error) return { filas: [], hayMas: false, error: res.error.message };
    var crudas = Array.isArray(res.data) ? res.data : [];
    return { filas: filtrarVitrinas(c, crudas), hayMas: crudas.length === PAGE, crudas: crudas.length, error: null };
  }

  function filaPerfil(key, n) {
    var c = PERFILES[key];
    var s = estado(key);
    var ocupado = s.ocupado === n.id;
    var aprob = aprobacion(n);
    var ea = etiquetaAprobacion(aprob);
    var pago = etiquetaPago(n);
    var vis = etiquetaVisibilidad(n);
    var dis = ocupado ? ' disabled' : '';

    var botonesAprob = '';
    if (aprob !== 'aprobado') botonesAprob += boton('aprob', 'Autorizar', { id: n.id, estado: 'aprobado' }, 'ok');
    if (aprob !== 'rechazado') botonesAprob += boton('aprob', 'Rechazar', { id: n.id, estado: 'rechazado' }, 'peligro');
    if (aprob !== 'pendiente') botonesAprob += boton('aprob', 'Pendiente', { id: n.id, estado: 'pendiente' });

    var acciones =
      n.bloqueado === true
        ? boton('bloq', 'Quitar', { id: n.id, valor: '0' }, 'ok', 'Quitar bloqueo: vuelve a verse si la membresía está vigente')
        : boton('bloq', 'Ocultar', { id: n.id, valor: '1' }, 'peligro', 'Anula la visibilidad: no se muestra en web ni app');
    if (aprob === 'aprobado') {
      acciones +=
        boton('memb', '+30d', { id: n.id, dias: '30' }, 'ok', 'Extender membresía 30 días desde hoy') +
        boton('memb', '+1a', { id: n.id, dias: '365' }, 'ok', 'Extender membresía 1 año desde hoy');
    }
    if (key === 'vendedores') {
      acciones += boton('ver-productos', 'Productos', { id: n.id }, '', 'Ver productos de este vendedor');
    }
    if (dis) {
      botonesAprob = botonesAprob.replace(/<button /g, '<button disabled ');
      acciones = acciones.replace(/<button /g, '<button disabled ');
    }

    return (
      '<tr' + (perfilSuspendidoPorImpago(n) ? ' class="fila-impago"' : '') + '>' +
      '<td title="User ID: ' + escapeHtml(n.user_id || '') + '"><strong>' + escapeHtml(nombreNegocio(n)) + '</strong>' +
      (esRegistroNuevo(n.created_at) ? ' ' + chip('Nuevo', 'pendiente') : '') + '</td>' +
      '<td>' + escapeHtml(c.extra(n)) + '</td>' +
      '<td class="nowrap">' + escapeHtml(txt(n.rif)) + '</td>' +
      '<td class="nowrap">' + escapeHtml(txt(n.telefono)) + '</td>' +
      '<td>' + escapeHtml(txt(n.email)) + '</td>' +
      '<td>' + escapeHtml(txt(n.estado)) + (n.ciudad ? ' · ' + escapeHtml(n.ciudad) : '') + '</td>' +
      '<td class="nowrap">' + escapeHtml(celdaGps(n)) + '</td>' +
      '<td>' + chip(ea.texto, ea.clase) + '<div class="acciones-auth">' + botonesAprob + '</div></td>' +
      '<td>' + chip(pago.texto, pago.clase, pago.title) + '</td>' +
      '<td>' + chip(vis.texto, vis.clase, vis.title) + '</td>' +
      '<td class="nowrap">' + escapeHtml(fmtFechaCorta(n.membresia_hasta)) + '</td>' +
      '<td class="nowrap">' + escapeHtml(fmtFechaCorta(n.created_at)) + '</td>' +
      '<td><div class="acciones-auth">' + acciones + '</div></td>' +
      '</tr>'
    );
  }

  function pintarPerfiles(key) {
    var c = PERFILES[key];
    var s = estado(key);
    var lista = s.filas.slice().sort(function (a, b) {
      var sa = perfilSuspendidoPorImpago(a) ? 0 : 1;
      var sb = perfilSuspendidoPorImpago(b) ? 0 : 1;
      if (sa !== sb) return sa - sb;
      return cmpIsoDesc(a.created_at, b.created_at);
    });
    var filtro = valorFiltro(key, 'filtro') || 'todos';
    var vacio =
      filtro === 'suspendidos'
        ? 'Ningún ' + c.singular + ' suspendido por impago.'
        : filtro === 'nuevos_5d'
          ? 'Ningún ' + c.singular + ' nuevo en los últimos 5 días.'
          : 'No hay ' + c.plural + ' en el listado.';
    pintarCuerpo(
      key,
      lista
        .map(function (n) {
          return filaPerfil(key, n);
        })
        .join(''),
      c.columnas,
      s.cargado ? vacio : 'Cargando…'
    );
    var pend = s.filas.filter(function (n) {
      return aprobacion(n) === 'pendiente';
    }).length;
    var bulk = q(key, '[data-op="aprobar-pendientes"]');
    if (bulk) {
      bulk.hidden = pend === 0;
      bulk.disabled = s.ocupado === 'bulk';
      bulk.textContent = 'Autorizar pendientes residuales (' + pend + ')';
    }
    pintarPie(key, lista.length, s.hayMas ? null : lista.length);
  }

  async function cargarPerfiles(key, mas) {
    var s = estado(key);
    if (s.cargando) return;
    s.cargando = true;
    if (!mas) {
      s.filas = [];
      s.offset = 0;
      s.hayMas = false;
      s.cargado = false;
      nota(key, '');
      pintarPerfiles(key);
    } else {
      pintarPie(key, s.filas.length, null);
    }
    try {
      await sincronizarCobro();
      var r = await pedirPaginaPerfiles(key, s.offset);
      if (r.error) {
        nota(key, 'No se pudo cargar el listado: ' + r.error, 'error');
      } else {
        var vistos = {};
        s.filas.forEach(function (f) {
          vistos[f.id] = true;
        });
        s.filas = s.filas.concat(
          r.filas.filter(function (f) {
            return !vistos[f.id];
          })
        );
        s.offset += r.crudas != null ? r.crudas : r.filas.length;
        s.hayMas = r.hayMas;
      }
    } finally {
      s.cargando = false;
      s.cargado = true;
      pintarPerfiles(key);
    }
  }

  function buscarFila(key, id) {
    return estado(key).filas.find(function (f) {
      return f.id === id;
    });
  }

  async function ejecutarPerfil(key, id, trabajo) {
    var s = estado(key);
    s.ocupado = id;
    pintarPerfiles(key);
    try {
      await trabajo();
    } finally {
      s.ocupado = null;
      pintarPerfiles(key);
    }
  }

  async function setAprobacionPerfil(key, id, estadoNuevo) {
    var c = PERFILES[key];
    var fila = buscarFila(key, id);
    if (!fila) return;
    if (estadoNuevo === 'aprobado') {
      var err = mensajeNoListoParaAprobar(fila);
      if (err) {
        nota(key, 'No se puede aprobar: ' + nombreCorto(fila) + '. ' + err, 'error');
        return;
      }
    }
    if (estadoNuevo === 'rechazado' && !global.confirm('¿Rechazar a «' + nombreCorto(fila) + '»? No saldrá en la web.')) {
      return;
    }
    await ejecutarPerfil(key, id, async function () {
      var args = {};
      args[c.paramId] = id;
      args.p_estado = estadoNuevo;
      var r = await rpc(c.rpcAprob, args);
      if (r.error) {
        nota(key, 'No se pudo actualizar el ' + c.singular + '. ¿Ejecutaste supabase-aprobacion-contenido.sql? ' + r.error.message, 'error');
        return;
      }
      fila.aprobacion_estado = estadoNuevo;
      nota(key, nombreCorto(fila) + ': autorización web en «' + etiquetaAprobacion(estadoNuevo).texto + '».', 'ok');
      refrescarKpis();
    });
  }

  async function setBloqueoPerfil(key, id, bloqueado) {
    var c = PERFILES[key];
    var fila = buscarFila(key, id);
    if (!fila) return;
    if (bloqueado && !global.confirm('¿Ocultar a «' + nombreCorto(fila) + '»? No se mostrará en la web ni en la app.')) return;
    await ejecutarPerfil(key, id, async function () {
      var args = {};
      args[c.paramId] = id;
      args[c.paramBloq] = bloqueado;
      var r = await rpc(c.rpcBloq, args);
      if (r.error) {
        nota(key, 'No se pudo actualizar el ' + c.singular + ': ' + r.error.message, 'error');
        return;
      }
      fila.bloqueado = bloqueado;
      nota(key, nombreCorto(fila) + (bloqueado ? ' quedó oculto (bloqueo admin).' : ': se quitó el bloqueo.'), 'ok');
      refrescarKpis();
    });
  }

  async function setMembresiaPerfil(key, id, dias) {
    var c = PERFILES[key];
    var fila = buscarFila(key, id);
    if (!fila) return;
    var hasta = fechaMembresiaDesdeHoyUtc(dias);
    await ejecutarPerfil(key, id, async function () {
      var args = {};
      args[c.paramId] = id;
      args.p_membresia_hasta = hasta;
      var r = await rpc(c.rpcMemb, args);
      if (r.error) {
        nota(key, 'No se pudo actualizar la membresía: ' + r.error.message + '. ¿Existe ' + c.rpcMemb + ' en Supabase?', 'error');
        return;
      }
      fila.membresia_hasta = hasta;
      nota(key, nombreCorto(fila) + ': membresía hasta el ' + fmtFechaCorta(hasta) + '.', 'ok');
      refrescarKpis();
    });
  }

  async function aprobarPendientesPerfil(key) {
    var c = PERFILES[key];
    var s = estado(key);
    var pendientes = s.filas.filter(function (n) {
      return aprobacion(n) === 'pendiente';
    });
    if (!pendientes.length) return;
    if (!global.confirm('¿Autorizar ' + pendientes.length + ' ' + c.plural + ' pendiente(s) visibles?')) return;
    s.ocupado = 'bulk';
    pintarPerfiles(key);
    var ok = 0;
    var errores = [];
    try {
      for (var i = 0; i < pendientes.length; i++) {
        var n = pendientes[i];
        var errDatos = mensajeNoListoParaAprobar(n);
        if (errDatos) {
          errores.push(nombreCorto(n) + ': ' + errDatos);
          continue;
        }
        var args = {};
        args[c.paramId] = n.id;
        args.p_estado = 'aprobado';
        var r = await rpc(c.rpcAprob, args);
        if (r.error) errores.push(nombreCorto(n) + ': ' + r.error.message);
        else {
          n.aprobacion_estado = 'aprobado';
          ok++;
        }
      }
    } finally {
      s.ocupado = null;
      pintarPerfiles(key);
    }
    if (errores.length) {
      nota(key, 'Se aprobaron ' + ok + ', pero fallaron ' + errores.length + ': ' + errores.slice(0, 3).join(' | '), 'error');
    } else {
      nota(key, 'Se aprobaron ' + ok + ' ' + c.plural + '.', 'ok');
    }
    if (ok) refrescarKpis();
  }

  /* ---------- Productos ---------- */

  var conCodigo = true;
  var tiendasFiltroCargadas = false;

  function primeraTienda(p) {
    var t = p.tiendas;
    if (!t) return null;
    return Array.isArray(t) ? t[0] || null : t;
  }

  function motivoPausa(p) {
    if (p.activo === true) return null;
    if (p.pausado_por_stock_vencido === true) return 'fecha';
    if (p.stock_actual === 0) return 'inventario 0';
    return 'vendedor';
  }

  function esBolivar(m) {
    if (m == null) return true;
    var t = String(m).trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (!t) return true;
    if (t === 'bs' || t === 'ves' || t === 'bsf') return true;
    if (t.indexOf('bs') === 0 && t.length <= 8) return true;
    return t.indexOf('bolivar') >= 0;
  }

  function precioTexto(p) {
    if (p.precio_usd == null) return '—';
    var n = Number(p.precio_usd);
    return (
      n.toLocaleString('es-VE', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 }) +
      ' ' +
      (esBolivar(p.moneda) ? 'Bs' : 'USD')
    );
  }

  async function cargarTiendasFiltroProductos() {
    if (tiendasFiltroCargadas) return;
    var sel = q('productos', '[data-ops-filtros] [name="tienda"]');
    if (!sel) return;
    var r = await llamar('/rest/v1/tiendas?select=id,nombre,nombre_comercial,rif&order=nombre_comercial.asc.nullslast&limit=1000');
    if (r.error) return;
    tiendasFiltroCargadas = true;
    var previo = sel.value;
    var opciones = ['<option value="">Todos los vendedores</option>'];
    (r.data || [])
      .map(function (t) {
        var etiqueta = esTiendaVitrina(t.rif)
          ? 'Vitrina ' + (String(t.rif).toUpperCase() === 'VITRINA-MOTO' ? 'moto' : 'auto') + ' · ' + nombreCorto(t)
          : nombreCorto(t) + (t.rif ? ' · ' + t.rif : '');
        return { id: t.id, etiqueta: etiqueta };
      })
      .sort(function (a, b) {
        return a.etiqueta.localeCompare(b.etiqueta, 'es');
      })
      .forEach(function (t) {
        opciones.push('<option value="' + escapeHtml(t.id) + '">' + escapeHtml(t.etiqueta) + '</option>');
      });
    sel.innerHTML = opciones.join('');
    if (previo) sel.value = previo;
  }

  function rutaProductos(offset) {
    var estadoF = valorFiltro('productos', 'estado') || 'todos';
    var vertical = valorFiltro('productos', 'vertical') || 'todos';
    var tienda = valorFiltro('productos', 'tienda');
    var buscar = valorFiltro('productos', 'buscar');
    var ruta =
      '/rest/v1/productos?select=' + (conCodigo ? PRODUCTOS_SELECT : PRODUCTOS_SELECT_SIN_CODIGO) +
      '&order=created_at.desc,id.desc&offset=' + offset + '&limit=' + PAGE;
    if (vertical === 'auto' || vertical === 'moto') ruta += '&vertical=eq.' + vertical;
    if (tienda) ruta += '&tienda_id=eq.' + encodeURIComponent(tienda);
    if (estadoF === 'activos') ruta += '&activo=eq.true';
    else if (estadoF === 'pausados') ruta += '&activo=eq.false';
    else if (estadoF === 'por_aprobar') ruta += '&aprobacion_publica=eq.pendiente';
    else if (estadoF === 'agregado_reciente') {
      ruta += '&created_at=gte.' + encodeURIComponent(isoHaceDias(DIAS_PRODUCTO_RECIENTE));
    }
    ruta += filtroPalabras(conCodigo ? ['nombre', 'codigo'] : ['nombre'], buscar);
    return ruta;
  }

  function filaProducto(p) {
    var s = estado('productos');
    var ocupado = s.ocupado === p.id;
    var aprob = String(p.aprobacion_publica || 'aprobado').toLowerCase();
    var ea = etiquetaAprobacion(aprob);
    var t = primeraTienda(p);
    var motivo = motivoPausa(p);

    var botonesWeb = '';
    if (aprob !== 'aprobado') botonesWeb += boton('prod-aprob', 'Autorizar web', { id: p.id, estado: 'aprobado' }, 'ok');
    if (aprob !== 'rechazado') botonesWeb += boton('prod-aprob', 'Rechazar web', { id: p.id, estado: 'rechazado' }, 'peligro');
    if (aprob !== 'pendiente') botonesWeb += boton('prod-aprob', 'Dejar pendiente', { id: p.id, estado: 'pendiente' });
    var botonVenta =
      p.activo === true
        ? boton('prod-activo', 'Pausar', { id: p.id, valor: '0' }, 'peligro')
        : boton('prod-activo', 'Activar', { id: p.id, valor: '1' }, 'ok');
    if (ocupado) {
      botonesWeb = botonesWeb.replace(/<button /g, '<button disabled ');
      botonVenta = botonVenta.replace(/<button /g, '<button disabled ');
    }

    var vehiculo = [p.marca, p.modelo, p.anio].filter(Boolean).join(' ');
    return (
      '<tr>' +
      '<td>' + (p.imagen_url
        ? '<img class="admin-miniatura" src="' + escapeHtml(p.imagen_url) + '" alt="" loading="lazy" />'
        : '<span class="admin-miniatura admin-miniatura-vacia">Sin foto</span>') + '</td>' +
      '<td><strong>' + escapeHtml(txt(p.nombre)) + '</strong>' +
      (p.codigo ? '<br /><small>Código: ' + escapeHtml(p.codigo) + '</small>' : '') +
      (vehiculo ? '<br /><small>' + escapeHtml(vehiculo) + '</small>' : '') + '</td>' +
      '<td>' + escapeHtml(t ? nombreCorto(t) : '—') + '</td>' +
      '<td>' + escapeHtml(txt(p.categoria)) + '<br /><small>' + (p.vertical === 'moto' ? 'Moto' : 'Auto') + '</small></td>' +
      '<td class="nowrap">' + escapeHtml(precioTexto(p)) + '</td>' +
      '<td>' + chip(ea.texto, ea.clase) + '<div class="acciones-auth">' + botonesWeb + '</div></td>' +
      '<td>' + (motivo ? chip('Pausado · ' + motivo, 'pausado') : chip('Activo', 'ok')) +
      '<div class="acciones-auth">' + botonVenta + '</div></td>' +
      '<td>' + (p.stock_actual == null ? '—' : escapeHtml(p.stock_actual)) + '</td>' +
      '<td class="nowrap">' + escapeHtml(fmtFechaCorta(p.created_at)) + '</td>' +
      '</tr>'
    );
  }

  function pintarProductos() {
    var s = estado('productos');
    pintarCuerpo(
      'productos',
      s.filas.map(filaProducto).join(''),
      9,
      s.cargado ? 'Ningún producto con estos filtros.' : 'Cargando…'
    );
    var pend = s.filas.filter(function (p) {
      return String(p.aprobacion_publica || 'aprobado').toLowerCase() === 'pendiente';
    }).length;
    var bulk = q('productos', '[data-op="aprobar-pendientes"]');
    if (bulk) {
      bulk.hidden = pend === 0;
      bulk.disabled = s.ocupado === 'bulk';
      bulk.textContent = 'Autorizar pendientes visibles (' + pend + ')';
    }
    pintarPie('productos', s.filas.length, s.total);
  }

  async function cargarProductos(mas) {
    var s = estado('productos');
    if (s.cargando) return;
    s.cargando = true;
    if (!mas) {
      s.filas = [];
      s.offset = 0;
      s.hayMas = false;
      s.total = null;
      s.cargado = false;
      nota('productos', '');
      pintarProductos();
    } else {
      pintarPie('productos', s.filas.length, s.total);
    }
    try {
      void cargarTiendasFiltroProductos();
      var r = await llamar(rutaProductos(s.offset));
      if (r.error && conCodigo && /codigo/i.test(r.error.message)) {
        conCodigo = false;
        r = await llamar(rutaProductos(s.offset));
      }
      if (!mas && !r.error) {
        s.rutaBase = rutaProductos(0);
        void contarProductos();
      }
      if (r.error) {
        nota('productos', 'No se pudieron cargar los productos: ' + r.error.message, 'error');
      } else {
        var filas = Array.isArray(r.data) ? r.data : [];
        var vistos = {};
        s.filas.forEach(function (f) {
          vistos[f.id] = true;
        });
        s.filas = s.filas.concat(
          filas.filter(function (f) {
            return !vistos[f.id];
          })
        );
        s.offset += filas.length;
        s.hayMas = s.total != null ? s.offset < s.total : filas.length === PAGE;
      }
    } finally {
      s.cargando = false;
      s.cargado = true;
      pintarProductos();
    }
  }

  /** Conteo aparte (como contarProductosAdmin): si tarda o falla, el listado ya se ve igual. */
  async function contarProductos() {
    var s = estado('productos');
    var ruta = rutaProductos(0).replace(/select=[^&]+/, 'select=id').replace(/&limit=\d+/, '&limit=1');
    var r = await llamar(ruta, { prefer: 'count=exact' });
    if (r.error || r.count == null || rutaProductos(0) !== s.rutaBase) return;
    s.total = r.count;
    s.hayMas = s.offset < s.total;
    pintarProductos();
  }

  async function ejecutarProducto(id, trabajo) {
    var s = estado('productos');
    s.ocupado = id;
    pintarProductos();
    try {
      await trabajo();
    } finally {
      s.ocupado = null;
      pintarProductos();
    }
  }

  async function setProductoAprobacion(id, estadoNuevo) {
    var fila = buscarFila('productos', id);
    if (!fila) return;
    await ejecutarProducto(id, async function () {
      var r = await rpc('admin_set_producto_aprobacion_publica', { p_producto_id: id, p_estado: estadoNuevo });
      if (r.error) {
        nota('productos', 'No se pudo actualizar el producto. ¿Ejecutaste supabase-aprobacion-contenido.sql? ' + r.error.message, 'error');
        return;
      }
      fila.aprobacion_publica = estadoNuevo;
      nota('productos', '«' + txt(fila.nombre) + '»: en la web queda «' + etiquetaAprobacion(estadoNuevo).texto + '».', 'ok');
      refrescarKpis();
    });
  }

  async function setProductoActivo(id, activo) {
    var fila = buscarFila('productos', id);
    if (!fila) return;
    await ejecutarProducto(id, async function () {
      var r = await rpc('admin_set_producto_activo', { p_producto_id: id, p_activo: activo });
      if (r.error) {
        nota('productos', 'No se pudo actualizar el producto: ' + r.error.message, 'error');
        return;
      }
      fila.activo = activo;
      if (activo) fila.pausado_por_stock_vencido = false;
      nota('productos', '«' + txt(fila.nombre) + '» quedó ' + (activo ? 'activo.' : 'pausado.'), 'ok');
      refrescarKpis();
    });
  }

  async function aprobarPendientesProductos() {
    var s = estado('productos');
    var pendientes = s.filas.filter(function (p) {
      return String(p.aprobacion_publica || 'aprobado').toLowerCase() === 'pendiente';
    });
    if (!pendientes.length) return;
    if (!global.confirm('¿Autorizar ' + pendientes.length + ' producto(s) pendiente(s) visibles en esta lista?')) return;
    s.ocupado = 'bulk';
    pintarProductos();
    var ok = 0;
    var errores = [];
    try {
      for (var i = 0; i < pendientes.length; i++) {
        var p = pendientes[i];
        var r = await rpc('admin_set_producto_aprobacion_publica', { p_producto_id: p.id, p_estado: 'aprobado' });
        if (r.error) errores.push(txt(p.nombre) + ': ' + r.error.message);
        else {
          p.aprobacion_publica = 'aprobado';
          ok++;
        }
      }
    } finally {
      s.ocupado = null;
      pintarProductos();
    }
    if (errores.length) {
      nota('productos', 'Se aprobaron ' + ok + ' producto(s), pero fallaron ' + errores.length + ': ' + errores.slice(0, 3).join(' | '), 'error');
    } else {
      nota('productos', 'Se aprobaron ' + ok + ' producto(s).', 'ok');
    }
    if (ok) refrescarKpis();
  }

  /* ---------- Usuarios y compradores (RPC con p_offset; fallback sin offset) ---------- */

  async function listarConOffset(nombre, buscar, offset) {
    var r = await rpc(nombre, { p_buscar: buscar, p_limit: PAGE, p_offset: offset });
    if (r.error && errorFuncionInexistente(r.error) && offset === 0) {
      var viejo = await rpc(nombre, { p_buscar: buscar, p_limit: PAGE });
      return { data: viejo.data, error: viejo.error, sinOffset: true };
    }
    return { data: r.data, error: r.error, sinOffset: false };
  }

  async function cargarListaRpc(key, nombre, filtrar, mas) {
    var s = estado(key);
    if (s.cargando) return;
    s.cargando = true;
    if (!mas) {
      s.filas = [];
      s.offset = 0;
      s.hayMas = false;
      s.cargado = false;
      nota(key, '');
      pintar(key);
    } else {
      pintarPie(key, s.filas.length, null);
    }
    try {
      var r = await listarConOffset(nombre, valorFiltro(key, 'buscar').trim(), s.offset);
      if (r.error) {
        nota(key, 'Listado: ' + r.error.message + '. ¿Script SQL del panel actualizado (supabase-admin-panel.sql)?', 'error');
      } else {
        var crudas = Array.isArray(r.data) ? r.data : [];
        var vistos = {};
        s.filas.forEach(function (f) {
          vistos[f.user_id] = true;
        });
        s.filas = s.filas.concat(
          crudas.filter(function (f) {
            return !vistos[f.user_id] && (!filtrar || filtrar(f));
          })
        );
        s.offset += crudas.length;
        s.hayMas = !r.sinOffset && crudas.length === PAGE;
      }
    } finally {
      s.cargando = false;
      s.cargado = true;
      pintar(key);
    }
  }

  function buscarPorUser(key, userId) {
    return estado(key).filas.find(function (f) {
      return f.user_id === userId;
    });
  }

  function fmtFechaTooltip(v) {
    if (!v) return '';
    try {
      return new Date(v).toLocaleString('es-VE');
    } catch (e) {
      return String(v);
    }
  }

  /** Conf. / Env. como en DashboardAdmin (Auth: email_confirmed_at + confirmation_sent_at). */
  function marcasCorreo(u) {
    if (u.email_confirmed_at === undefined && u.confirmation_sent_at === undefined) return '';
    var conf = !!u.email_confirmed_at;
    var env = !!u.confirmation_sent_at;
    var tConf = conf
      ? 'Confirmó el correo el ' + fmtFechaTooltip(u.email_confirmed_at)
      : 'Aún no confirmó el correo de registro';
    var tEnv = env
      ? 'Supabase registró el envío el ' +
        fmtFechaTooltip(u.confirmation_sent_at) +
        ' (no garantiza entrega en el buzón)'
      : 'No consta envío del correo de confirmación (Google u otro método, o el envío no quedó registrado)';
    return (
      '<span class="correo-marcas">' +
      chip(conf ? 'Conf.' : 'Sin conf.', conf ? 'ok' : 'rechazado', tConf) +
      chip(env ? 'Env.' : 'Sin envío', env ? 'ok' : 'warn', tEnv) +
      '</span>'
    );
  }

  function pintarUsuarios() {
    var s = estado('usuarios');
    var yo = (sesion() || {}).user || {};
    var html = s.filas
      .map(function (u) {
        var ocupado = s.ocupado === u.user_id;
        var esMiCuenta = u.user_id === yo.id;
        var esAdmin = u.role === 'admin';
        var bRol = esAdmin
          ? boton('rol', '−Admin', { id: u.user_id, valor: '' }, 'peligro', 'Quitar rol admin')
          : boton('rol', '+Admin', { id: u.user_id, valor: 'admin' }, '', 'Hacer admin');
        var bDel = boton(
          'eliminar-usuario',
          ocupado && s.ocupadoAccion === 'eliminar' ? '…' : 'Eliminar',
          { id: u.user_id },
          'peligro',
          esMiCuenta
            ? 'No puedes eliminar la cuenta con la que estás conectado'
            : 'Eliminar usuario (Auth + tiendas/talleres/productos)'
        );
        if (ocupado) {
          bRol = bRol.replace('<button ', '<button disabled ');
          bDel = bDel.replace('<button ', '<button disabled ');
        } else if (esMiCuenta) {
          bDel = bDel.replace('<button ', '<button disabled ');
        }
        return (
          '<tr>' +
          '<td>' +
          escapeHtml(txt(u.email)) +
          (esMiCuenta ? ' ' + chip('Tú', 'pendiente') : '') +
          ' ' +
          marcasCorreo(u) +
          '</td>' +
          '<td>' + escapeHtml(txt(u.nombre)) + '</td>' +
          '<td class="nowrap">' + escapeHtml(txt(u.telefono)) + '</td>' +
          '<td>' + escapeHtml(u.tipo_cuenta || 'sin tipo') + '</td>' +
          '<td>' + (esAdmin ? chip('admin', 'ok') : escapeHtml(txt(u.role))) + '</td>' +
          '<td class="nowrap">' + escapeHtml(fmtFechaCorta(u.creado_en)) + '</td>' +
          '<td title="' + escapeHtml(u.user_id) + '"><code>' + escapeHtml(String(u.user_id).slice(0, 8)) + '…</code></td>' +
          '<td><div class="acciones-auth">' + bRol + bDel + '</div></td>' +
          '</tr>'
        );
      })
      .join('');
    pintarCuerpo('usuarios', html, 8, s.cargado ? 'No hay usuarios con esa búsqueda.' : 'Cargando…');
    pintarPie('usuarios', s.filas.length, s.hayMas ? null : s.filas.length);
  }

  async function setRolUsuario(userId, rol) {
    var s = estado('usuarios');
    var u = buscarPorUser('usuarios', userId);
    if (!u) return;
    var yo = (sesion() || {}).user || {};
    var etiqueta = u.email || userId;
    var pregunta = rol === 'admin'
      ? '¿Dar rol admin a «' + etiqueta + '»? Tendrá acceso completo al panel.'
      : u.user_id === yo.id
        ? '¿Quitarte el rol admin a ti mismo? Perderás el acceso al panel al volver a entrar.'
        : '¿Quitar el rol admin a «' + etiqueta + '»?';
    if (!global.confirm(pregunta)) return;
    s.ocupado = userId;
    s.ocupadoAccion = 'rol';
    pintarUsuarios();
    try {
      var r = await rpc('admin_set_user_role', { p_user_id: userId, p_role: rol });
      if (r.error) {
        nota('usuarios', 'No se pudo actualizar el rol: ' + r.error.message, 'error');
        return;
      }
      u.role = rol === 'admin' ? 'admin' : null;
      nota('usuarios', etiqueta + (rol === 'admin' ? ' ahora es admin.' : ' ya no es admin.'), 'ok');
    } finally {
      s.ocupado = null;
      s.ocupadoAccion = null;
      pintarUsuarios();
    }
  }

  async function eliminarUsuario(userId) {
    var s = estado('usuarios');
    var u = buscarPorUser('usuarios', userId);
    if (!u) return;
    var yo = (sesion() || {}).user || {};
    if (u.user_id === yo.id) {
      nota('usuarios', 'No puedes eliminar tu propia cuenta desde aquí.', 'error');
      return;
    }
    var etiqueta = u.email || userId;
    var extraAdmin = u.role === 'admin' ? '\n\nATENCIÓN: este usuario es administrador.' : '';
    if (
      !global.confirm(
        '¿Eliminar definitivamente la cuenta "' +
          etiqueta +
          '"?\n\nSe borrarán sus tiendas, talleres, productos publicados e historial de contactos. Esta acción no se puede deshacer.' +
          extraAdmin
      )
    ) {
      return;
    }
    if (!global.confirm('Segunda confirmación: ¿borrar para siempre a "' + etiqueta + '"?')) return;

    s.ocupado = userId;
    s.ocupadoAccion = 'eliminar';
    nota('usuarios', '');
    pintarUsuarios();
    try {
      var r = await rpc('admin_eliminar_usuario', { p_user_id: userId });
      if (r.error) {
        nota(
          'usuarios',
          'No se pudo eliminar el usuario. Ejecuta en Supabase supabase-admin-eliminar-usuario.sql si falta la RPC. Detalle: ' +
            r.error.message,
          'error'
        );
        return;
      }
      s.filas = s.filas.filter(function (f) {
        return f.user_id !== userId;
      });
      nota('usuarios', 'Se eliminó «' + etiqueta + '».', 'ok');
      refrescarKpis();
      // Limpiar otras pestañas por si el perfil queda fantasma (como en producción).
      ['vendedores', 'talleres', 'gruas', 'compradores', 'productos', 'inventario'].forEach(function (k) {
        if (st[k]) {
          st[k].filas = [];
          st[k].cargado = false;
          st[k].offset = 0;
          st[k].hayMas = false;
        }
      });
    } finally {
      s.ocupado = null;
      s.ocupadoAccion = null;
      pintarUsuarios();
    }
  }

  function pintarCompradores() {
    var s = estado('compradores');
    var html = s.filas
      .map(function (c) {
        var susp = c.suspendido_membresia === true;
        var b = susp
          ? boton('comp-susp', 'Reactivar', { id: c.user_id, valor: '0' }, 'ok', 'Reactivar membresía')
          : boton('comp-susp', 'Suspender', { id: c.user_id, valor: '1' }, 'peligro', 'Suspender por impago');
        if (s.ocupado === c.user_id) b = b.replace('<button ', '<button disabled ');
        return (
          '<tr>' +
          '<td>' + escapeHtml(txt(c.email)) + '</td>' +
          '<td>' + escapeHtml(txt(c.nombre_comercial || c.nombre)) + '</td>' +
          '<td class="nowrap">' + escapeHtml(txt(c.telefono)) + '</td>' +
          '<td>' + escapeHtml(txt(c.estado)) + '</td>' +
          '<td>' + escapeHtml(txt(c.ciudad)) + '</td>' +
          '<td>' + chip(susp ? 'NO' : 'OK', susp ? 'rechazado' : 'ok', susp ? 'Suspendido (impago)' : 'Activo') + '</td>' +
          '<td class="nowrap">' + escapeHtml(fmtFechaCorta(c.creado_en)) + '</td>' +
          '<td><div class="acciones-auth">' + b + '</div></td>' +
          '</tr>'
        );
      })
      .join('');
    pintarCuerpo('compradores', html, 8, s.cargado ? 'No hay compradores con esa búsqueda.' : 'Cargando…');
    pintarPie('compradores', s.filas.length, s.hayMas ? null : s.filas.length);
  }

  async function setCompradorSuspendido(userId, suspendido) {
    var s = estado('compradores');
    var c = buscarPorUser('compradores', userId);
    if (!c) return;
    var etiqueta = c.email || c.nombre || userId;
    if (suspendido && !global.confirm('¿Suspender a «' + etiqueta + '» por impago?')) return;
    s.ocupado = userId;
    pintarCompradores();
    try {
      var r = await rpc('admin_set_comprador_suspendido_membresia', { p_user_id: userId, p_suspendido: suspendido });
      if (r.error) {
        nota('compradores', 'No se pudo actualizar la membresía del comprador: ' + r.error.message, 'error');
        return;
      }
      c.suspendido_membresia = suspendido;
      nota('compradores', etiqueta + (suspendido ? ' quedó suspendido.' : ' quedó reactivado.'), 'ok');
    } finally {
      s.ocupado = null;
      pintarCompradores();
    }
  }

  /* ---------- Inventario por vendedor ---------- */

  function itemsCargados(row) {
    if (typeof row.items_cargados === 'number') return row.items_cargados;
    var p = row.productos;
    if (Array.isArray(p) && p[0] && typeof p[0].count === 'number') return p[0].count;
    if (p && !Array.isArray(p) && typeof p.count === 'number') return p.count;
    return 0;
  }

  async function cargarInventario(mas) {
    var key = 'inventario';
    var s = estado(key);
    if (s.cargando) return;
    s.cargando = true;
    if (!mas) {
      s.filas = [];
      s.offset = 0;
      s.hayMas = false;
      s.cargado = false;
      nota(key, '');
      pintarInventario();
    } else {
      pintarPie(key, s.filas.length, null);
    }
    var buscar = valorFiltro(key, 'buscar').trim();
    var filtro = valorFiltro(key, 'filtro') || 'todos';
    try {
      var r = await rpc('admin_inventario_por_vendedor', {
        p_buscar: buscar,
        p_filtro: filtro,
        p_limit: PAGE,
        p_offset: s.offset,
      });
      var crudas;
      if (!r.error) {
        crudas = Array.isArray(r.data) ? r.data : [];
      } else {
        var fb = await llamar(
          '/rest/v1/tiendas?select=' + TIENDAS_SELECT + ',productos(count)&order=created_at.desc,id.desc' +
            '&offset=' + s.offset + '&limit=' + PAGE +
            filtroOrIlike(['rif', 'nombre', 'nombre_comercial', 'telefono', 'estado', 'ciudad'], buscar)
        );
        if (fb.error) {
          nota(key, r.error.message + ' Alternativa: ' + fb.error.message + '. Ejecuta supabase-admin-inventario-vendedor.sql en el SQL Editor.', 'error');
          return;
        }
        crudas = Array.isArray(fb.data) ? fb.data : [];
        nota(key, 'Sin RPC admin_inventario_por_vendedor: conteo vía tiendas (el filtro se aplica a esta página).', '');
      }
      var filas = crudas
        .map(function (x) {
          x.items_cargados = itemsCargados(x);
          return x;
        })
        .filter(function (x) {
          if (esTiendaVitrina(x.rif)) return false;
          if (r.error && filtro === 'sin_items') return x.items_cargados === 0;
          if (r.error && filtro === 'con_items') return x.items_cargados > 0;
          return true;
        });
      var vistos = {};
      s.filas.forEach(function (f) {
        vistos[f.id] = true;
      });
      s.filas = s.filas.concat(
        filas.filter(function (f) {
          return !vistos[f.id];
        })
      );
      s.offset += crudas.length;
      s.hayMas = crudas.length === PAGE;
    } finally {
      s.cargando = false;
      s.cargado = true;
      pintarInventario();
    }
  }

  function pintarInventario() {
    var s = estado('inventario');
    var html = s.filas
      .map(function (v) {
        var ubic = [v.estado, v.ciudad].filter(function (x) {
          return x && String(x).trim();
        }).join(', ');
        return (
          '<tr' + (v.items_cargados === 0 ? ' class="fila-impago"' : '') + '>' +
          '<td><strong>' + escapeHtml(nombreNegocio(v)) + '</strong></td>' +
          '<td class="nowrap">' + escapeHtml(txt(v.telefono)) + '</td>' +
          '<td>' + escapeHtml(ubic || '—') + '</td>' +
          '<td><strong>' + escapeHtml(v.items_cargados) + '</strong></td>' +
          '<td class="nowrap">' + escapeHtml(fmtFechaCorta(v.created_at)) + '</td>' +
          '<td><div class="acciones-auth">' + boton('ver-productos', 'Ver productos', { id: v.id }) + '</div></td>' +
          '</tr>'
        );
      })
      .join('');
    var filtro = valorFiltro('inventario', 'filtro') || 'todos';
    pintarCuerpo(
      'inventario',
      html,
      6,
      s.cargado
        ? filtro === 'sin_items'
          ? 'Ningún vendedor sin inventario en este bloque.'
          : 'No hay vendedores en el listado.'
        : 'Cargando…'
    );
    pintarPie('inventario', s.filas.length, s.hayMas ? null : s.filas.length);
  }

  /* ---------- Enrutado ---------- */

  var CARGAS = {
    vendedores: function (mas) { return cargarPerfiles('vendedores', mas); },
    talleres: function (mas) { return cargarPerfiles('talleres', mas); },
    gruas: function (mas) { return cargarPerfiles('gruas', mas); },
    productos: cargarProductos,
    usuarios: function (mas) {
      return cargarListaRpc('usuarios', 'admin_list_usuarios', function (u) {
        return !esUsuarioVitrina(u.email);
      }, mas);
    },
    compradores: function (mas) { return cargarListaRpc('compradores', 'admin_list_compradores', null, mas); },
    inventario: cargarInventario,
  };

  function pintar(key) {
    if (PERFILES[key]) return pintarPerfiles(key);
    if (key === 'productos') return pintarProductos();
    if (key === 'usuarios') return pintarUsuarios();
    if (key === 'compradores') return pintarCompradores();
    if (key === 'inventario') return pintarInventario();
  }

  function sinSesion(key) {
    var s = estado(key);
    s.filas = [];
    s.cargado = false;
    var tbody = q(key, '[data-ops-tbody]');
    if (tbody) {
      var cols = (q(key, 'thead tr') || { children: [] }).children.length || 1;
      tbody.innerHTML = '<tr><td colspan="' + cols + '">Inicia sesión como administrador para ver los datos reales.</td></tr>';
    }
    nota(key, '');
    pintarPie(key, 0, 0);
  }

  function abrir(key) {
    if (!CARGAS[key] || !raiz(key)) return;
    if (!esAdminActivo()) {
      sinSesion(key);
      return;
    }
    var s = estado(key);
    if (s.cargado && !s.sucio) return;
    s.sucio = false;
    void CARGAS[key](false);
  }

  function verProductosDeTienda(tiendaId) {
    var sel = q('productos', '[data-ops-filtros] [name="tienda"]');
    if (sel) {
      if (![].some.call(sel.options, function (o) { return o.value === tiendaId; })) {
        var fila = buscarFila('vendedores', tiendaId) || buscarFila('inventario', tiendaId);
        sel.add(new Option(fila ? nombreCorto(fila) : tiendaId, tiendaId));
      }
      sel.value = tiendaId;
    }
    ['buscar', 'estado', 'vertical'].forEach(function (n) {
      var el = q('productos', '[data-ops-filtros] [name="' + n + '"]');
      if (el) el.value = n === 'buscar' ? '' : 'todos';
    });
    estado('productos').sucio = true;
    var tab = document.querySelector('[data-rol="admin"] [data-tab="productos"]');
    if (tab) tab.click();
    else abrir('productos');
  }

  function manejarClick(key, ev) {
    var b = ev.target.closest('[data-op]');
    if (!b || b.disabled) return;
    var op = b.dataset.op;
    var id = b.dataset.id;
    if (op === 'mas') return void CARGAS[key](true);
    if (op === 'recargar') return void CARGAS[key](false);
    if (op === 'ver-productos') return verProductosDeTienda(id);
    if (PERFILES[key]) {
      if (op === 'aprob') return void setAprobacionPerfil(key, id, b.dataset.estado);
      if (op === 'bloq') return void setBloqueoPerfil(key, id, b.dataset.valor === '1');
      if (op === 'memb') return void setMembresiaPerfil(key, id, Number(b.dataset.dias));
      if (op === 'aprobar-pendientes') return void aprobarPendientesPerfil(key);
    }
    if (key === 'productos') {
      if (op === 'prod-aprob') return void setProductoAprobacion(id, b.dataset.estado);
      if (op === 'prod-activo') return void setProductoActivo(id, b.dataset.valor === '1');
      if (op === 'aprobar-pendientes') return void aprobarPendientesProductos();
    }
    if (key === 'usuarios' && op === 'rol') return void setRolUsuario(id, b.dataset.valor);
    if (key === 'usuarios' && op === 'eliminar-usuario') return void eliminarUsuario(id);
    if (key === 'compradores' && op === 'comp-susp') return void setCompradorSuspendido(id, b.dataset.valor === '1');
  }

  function init() {
    Object.keys(CARGAS).forEach(function (key) {
      var r = raiz(key);
      if (!r || r.dataset.opsListo) return;
      r.dataset.opsListo = '1';
      r.addEventListener('click', function (ev) {
        manejarClick(key, ev);
      });
      var form = r.querySelector('[data-ops-filtros]');
      if (form) {
        form.addEventListener('submit', function (ev) {
          ev.preventDefault();
          if (!esAdminActivo()) return sinSesion(key);
          void CARGAS[key](false);
        });
        form.querySelectorAll('select').forEach(function (sel) {
          sel.addEventListener('change', function () {
            if (!esAdminActivo()) return sinSesion(key);
            void CARGAS[key](false);
          });
        });
      }
    });
  }

  /** Tras login/logout: vacía listados y recarga la pestaña visible si es de este módulo. */
  function reiniciar() {
    st = {};
    tiendasFiltroCargadas = false;
    Object.keys(CARGAS).forEach(function (key) {
      var r = raiz(key);
      if (!r) return;
      if (!r.hidden) abrir(key);
      else if (!esAdminActivo()) sinSesion(key);
    });
  }

  init();

  global.GeomotorPanelAdminOps = {
    abrir: abrir,
    reiniciar: reiniciar,
    secciones: Object.keys(CARGAS),
  };
})(typeof window !== 'undefined' ? window : globalThis);

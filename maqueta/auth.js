/**
 * Auth real en la maqueta: login Supabase y sesion local (sin saltar a :5173).
 */
(function (global) {
  var STORAGE_KEY = 'geomotor_maqueta_session';

  function cfg() {
    return global.GEOMOTOR_SUPABASE || null;
  }

  function headersUsuario(accessToken) {
    var c = cfg();
    return {
      apikey: c.anonKey,
      Authorization: 'Bearer ' + accessToken,
      Accept: 'application/json',
    };
  }

  /** Exp (unix s) desde el JWT si falta expires_at en la sesión guardada. */
  function expDesdeJwt(accessToken) {
    try {
      var parts = String(accessToken || '').split('.');
      if (parts.length < 2) return 0;
      var b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      while (b64.length % 4) b64 += '=';
      var payload = JSON.parse(atob(b64));
      return Number(payload && payload.exp) || 0;
    } catch (e) {
      return 0;
    }
  }

  function normalizarSesion(session) {
    if (!session || !session.access_token) return session;
    var s = Object.assign({}, session);
    var expAt = Number(s.expires_at);
    if (!Number.isFinite(expAt) || expAt <= 0) {
      if (typeof s.expires_at === 'string' && String(s.expires_at).trim()) {
        var ms = Date.parse(s.expires_at);
        if (Number.isFinite(ms)) expAt = Math.floor(ms / 1000);
      } else {
        expAt = 0;
      }
    }
    // Algunas respuestas traen ms en vez de segundos.
    if (expAt > 1e12) expAt = Math.floor(expAt / 1000);
    var expIn = Number(s.expires_in) || 0;
    if (expAt <= 0 && expIn > 0) {
      expAt = Math.floor(Date.now() / 1000) + expIn;
    }
    if (expAt <= 0) expAt = expDesdeJwt(s.access_token);
    if (expAt > 0) s.expires_at = expAt;
    return s;
  }

  function guardarSesion(session) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(normalizarSesion(session)));
    } catch (e) {}
  }

  function leerSesion() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      var data = JSON.parse(raw);
      if (!data || !data.access_token || !data.user) return null;
      return normalizarSesion(data);
    } catch (e) {
      return null;
    }
  }

  function borrarSesion() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {}
  }

  var renovando = null;

  /** Como supabase.auth: renueva access_token con refresh_token. */
  async function renovarSesion(s) {
    var c = cfg();
    if (!c || !c.url || !c.anonKey || !s || !s.refresh_token) return null;
    var base = String(c.url).replace(/\/$/, '');
    try {
      var res = await fetch(base + '/auth/v1/token?grant_type=refresh_token', {
        method: 'POST',
        headers: {
          apikey: c.anonKey,
          Authorization: 'Bearer ' + c.anonKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refresh_token: s.refresh_token }),
      });
      var data = null;
      try {
        data = await res.json();
      } catch (e) {
        data = null;
      }
      if (!res.ok || !data || !data.access_token) return null;
      // Conservar refresh_token / user si la respuesta no los trae.
      if (!data.refresh_token && s.refresh_token) data.refresh_token = s.refresh_token;
      if (!data.user && s.user) data.user = s.user;
      if (!data.user) return null;
      guardarSesion(data);
      return leerSesion();
    } catch (e) {
      return null;
    }
  }

  /**
   * Devuelve un access_token usable (renueva si vence en < 60s).
   * Si el refresh falla pero el access aún sirve, NO lo tira (evita falsos «sesión caducó»).
   */
  async function tokenVigente(opts) {
    var forzar = opts && opts.forzar;
    var s = leerSesion();
    if (!s || !s.access_token) return null;
    s = normalizarSesion(s);
    var vence = Number(s.expires_at) || 0;
    var msRestantes = vence > 0 ? vence * 1000 - Date.now() : Number.POSITIVE_INFINITY;
    var necesitaRefresh = !!forzar || (vence > 0 && msRestantes <= 60000);
    if (!necesitaRefresh) return s.access_token;

    if (!s.refresh_token) {
      return msRestantes <= 0 ? null : s.access_token;
    }

    if (!renovando) {
      renovando = renovarSesion(s).finally(function () {
        renovando = null;
      });
    }
    var nueva = await renovando;
    if (nueva && nueva.access_token) return nueva.access_token;

    // Refresh falló (red, token ya rotado, etc.): seguir con access si aún no venció.
    var s2 = leerSesion();
    if (s2 && s2.access_token) {
      s2 = normalizarSesion(s2);
      var v2 = Number(s2.expires_at) || 0;
      var rest2 = v2 > 0 ? v2 * 1000 - Date.now() : Number.POSITIVE_INFINITY;
      if (rest2 > 0) return s2.access_token;
    }
    return msRestantes > 0 ? s.access_token : null;
  }

  async function asegurarSesion() {
    var s = leerSesion();
    if (!s || !s.access_token) {
      return { ok: false, error: 'No hay sesión. Inicia sesión otra vez.' };
    }
    s = normalizarSesion(s);
    try {
      guardarSesion(s);
    } catch (e) { /* ignore */ }
    var vence = Number(s.expires_at) || 0;
    var msRestantes = vence > 0 ? vence * 1000 - Date.now() : Number.POSITIVE_INFINITY;
    var tk = await tokenVigente({ forzar: vence > 0 && msRestantes <= 60000 });
    if (!tk) {
      return {
        ok: false,
        error: 'Tu sesión caducó. Cierra sesión y vuelve a iniciar sesión.',
      };
    }
    return { ok: true, error: null, access_token: tk, session: leerSesion() };
  }

  function esAdmin(user) {
    if (!user) return false;
    var app = user.app_metadata || {};
    var r = app.role;
    if (r === 'admin') return true;
    if (typeof r === 'string' && r.trim().toLowerCase() === 'admin') return true;
    return false;
  }

  function tipoDesdeMetadata(user) {
    if (!user) return 'comprador';
    var md = user.user_metadata || {};
    var raw = md.tipo_cuenta;
    if (raw === 'comprador' || raw === 'usuario') return 'comprador';
    if (raw === 'taller') return 'taller';
    if (raw === 'vendedor') return 'vendedor';
    if (raw === 'grua') return 'grua';
    if (md.perfil_vendedor) return 'vendedor';
    if (md.perfil_taller) return 'taller';
    if (md.perfil_grua) return 'grua';
    return 'comprador';
  }

  async function fetchUnaFila(path, accessToken) {
    var c = cfg();
    var base = String(c.url).replace(/\/$/, '');
    var res = await fetch(base + path, { headers: headersUsuario(accessToken) });
    if (!res.ok) return null;
    var data = await res.json();
    return Array.isArray(data) && data[0] ? data[0] : null;
  }

  async function resolverPerfilPanel(session) {
    var user = session.user;
    var email = (user && user.email) || '';
    if (esAdmin(user)) {
      return {
        rol: 'admin',
        email: email,
        titulo: 'Panel admin',
        subtitulo: email + ' · control Geomotor',
      };
    }

    var desdeMeta = tipoDesdeMetadata(user);
    var uid = user.id;
    var accessToken = session.access_token;

    if (desdeMeta === 'vendedor' || desdeMeta === 'comprador') {
      var tienda = await fetchUnaFila(
        '/rest/v1/tiendas?select=nombre_comercial,nombre&user_id=eq.' +
          encodeURIComponent(uid) +
          '&limit=1',
        accessToken
      );
      if (tienda) {
        var nom =
          (tienda.nombre_comercial && String(tienda.nombre_comercial).trim()) ||
          (tienda.nombre && String(tienda.nombre).trim()) ||
          'Tu tienda';
        return {
          rol: 'vendedor',
          email: email,
          titulo: 'Panel de vendedor',
          subtitulo: nom + ' · ' + email,
          nombreNegocio: nom,
        };
      }
    }

    if (desdeMeta === 'taller' || desdeMeta === 'comprador') {
      var taller = await fetchUnaFila(
        '/rest/v1/talleres?select=nombre_comercial,nombre&user_id=eq.' +
          encodeURIComponent(uid) +
          '&limit=1',
        accessToken
      );
      if (taller) {
        var nomT =
          (taller.nombre_comercial && String(taller.nombre_comercial).trim()) ||
          (taller.nombre && String(taller.nombre).trim()) ||
          'Tu taller';
        return {
          rol: 'taller',
          email: email,
          titulo: 'Panel de taller',
          subtitulo: nomT + ' · ' + email,
          nombreNegocio: nomT,
        };
      }
    }

    if (desdeMeta === 'grua' || desdeMeta === 'comprador') {
      var grua = await fetchUnaFila(
        '/rest/v1/gruas?select=nombre_comercial,nombre&user_id=eq.' +
          encodeURIComponent(uid) +
          '&limit=1',
        accessToken
      );
      if (grua) {
        var nomG =
          (grua.nombre_comercial && String(grua.nombre_comercial).trim()) ||
          (grua.nombre && String(grua.nombre).trim()) ||
          'Tu grua';
        return {
          rol: 'grua',
          email: email,
          titulo: 'Panel de grua',
          subtitulo: nomG + ' · ' + email,
          nombreNegocio: nomG,
        };
      }
    }

    if (desdeMeta === 'taller') {
      return {
        rol: 'taller',
        email: email,
        titulo: 'Panel de taller',
        subtitulo: email,
      };
    }
    if (desdeMeta === 'grua') {
      return {
        rol: 'grua',
        email: email,
        titulo: 'Panel de grua',
        subtitulo: email,
      };
    }
    if (desdeMeta === 'vendedor') {
      return {
        rol: 'vendedor',
        email: email,
        titulo: 'Panel de vendedor',
        subtitulo: email,
      };
    }

    return {
      rol: 'comprador',
      email: email,
      titulo: 'Cuenta',
      subtitulo: email + ' · sin negocio registrado',
    };
  }

  async function signInConPassword(email, password) {
    var c = cfg();
    if (!c || !c.url || !c.anonKey) {
      return {
        ok: false,
        error: 'Falta maqueta/env.local.js. Ejecuta: npm run maqueta:env',
      };
    }
    var base = String(c.url).replace(/\/$/, '');
    var res;
    try {
      res = await fetch(base + '/auth/v1/token?grant_type=password', {
        method: 'POST',
        headers: {
          apikey: c.anonKey,
          Authorization: 'Bearer ' + c.anonKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: email, password: password }),
      });
    } catch (e) {
      return { ok: false, error: 'No se pudo conectar con Supabase.' };
    }

    var data = null;
    try {
      data = await res.json();
    } catch (e) {
      data = null;
    }

    if (!res.ok) {
      var msg =
        (data && (data.error_description || data.msg || data.error || data.message)) ||
        'Correo o contrasena incorrectos.';
      return { ok: false, error: String(msg) };
    }

    if (!data || !data.access_token || !data.user) {
      return { ok: false, error: 'Supabase no devolvio una sesion valida.' };
    }

    guardarSesion(data);
    var perfil = await resolverPerfilPanel(data);
    return { ok: true, error: null, session: data, perfil: perfil };
  }

  function cerrarSesion() {
    borrarSesion();
  }

  /** Misma regla que src/utils/authRedirect.ts (web). */
  function authEmailRedirectTo() {
    try {
      return new URL(window.location.pathname || '/', window.location.origin).href;
    } catch (e) {
      return window.location.origin + '/maqueta/';
    }
  }

  /** Misma lógica que mensajeErrorCorreoAuth en producción. */
  function mensajeErrorCorreoAuth(error) {
    var n = String(error || '').toLowerCase();
    if (n.indexOf('rate limit') >= 0) {
      return 'Se enviaron demasiados correos en poco tiempo. Espera unos minutos e intenta de nuevo.';
    }
    if (n.indexOf('error sending confirmation email') >= 0 || n.indexOf('error sending email') >= 0) {
      return 'No pudimos enviar el correo de confirmación. Revisa la carpeta de spam o intenta más tarde. Si el problema continúa, contacta a soporte.';
    }
    if (n.indexOf('email not confirmed') >= 0) {
      return 'Debes confirmar tu correo antes de iniciar sesión. Revisa tu bandeja de entrada (y spam) y abre el enlace que te enviamos.';
    }
    if (n.indexOf('invalid login credentials') >= 0) {
      return 'Correo o contraseña incorrectos. Si no recuerdas tu contraseña, usa «Olvidaste tu contraseña».';
    }
    if (n.indexOf('database error saving new user') >= 0) {
      return 'No se pudo crear la cuenta. Es posible que estos datos (RIF o correo) ya estén registrados. Inicia sesión o recupera la contraseña.';
    }
    return String(error || 'No se pudo completar la operación.');
  }

  function errorDesdeBody(data, fallback) {
    if (!data) return fallback;
    return String(data.error_description || data.msg || data.error || data.message || fallback);
  }

  async function fetchUserConToken(accessToken) {
    var c = cfg();
    if (!c || !accessToken) return null;
    var base = String(c.url).replace(/\/$/, '');
    try {
      var res = await fetch(base + '/auth/v1/user', {
        headers: headersUsuario(accessToken),
      });
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      return null;
    }
  }

  /**
   * Alta real (paridad FormRegistro / AuthContext.signUp).
   * metadata → user_metadata (perfil_* + tipo_cuenta) para ensureNegocio tras confirmar.
   */
  async function signUp(email, password, metadata) {
    var c = cfg();
    if (!c || !c.url || !c.anonKey) {
      return { ok: false, error: 'Falta maqueta/env.local.js. Ejecuta: npm run maqueta:env', session: null };
    }
    var base = String(c.url).replace(/\/$/, '');
    var redirectTo = authEmailRedirectTo();
    var res;
    try {
      res = await fetch(base + '/auth/v1/signup', {
        method: 'POST',
        headers: {
          apikey: c.anonKey,
          Authorization: 'Bearer ' + c.anonKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: String(email || '').trim(),
          password: String(password || ''),
          data: metadata && typeof metadata === 'object' ? metadata : {},
          email_redirect_to: redirectTo,
          gotrue_meta_security: {},
        }),
      });
    } catch (e) {
      return { ok: false, error: 'No se pudo conectar con Supabase.', session: null };
    }
    var data = null;
    try {
      data = await res.json();
    } catch (e) {
      data = null;
    }
    if (!res.ok) {
      return { ok: false, error: mensajeErrorCorreoAuth(errorDesdeBody(data, 'No se pudo registrar.')), session: null };
    }
    // Respuesta GoTrue: { access_token?, user, ... } o { id, email... } sin sesión.
    var session = null;
    var user = null;
    if (data && data.access_token && data.user) {
      session = data;
      user = data.user;
      guardarSesion(data);
    } else if (data && data.user && data.user.id) {
      user = data.user;
    } else if (data && data.id && data.email) {
      user = data;
    }
    // Supabase: correo ya registrado → 200 con identities vacío.
    if (user && Array.isArray(user.identities) && user.identities.length === 0) {
      return {
        ok: false,
        error: 'Este correo ya está registrado. Inicia sesión o recupera la contraseña.',
        session: null,
        user: null,
      };
    }
    return { ok: true, error: null, session: session, user: user };
  }

  /** Paridad AuthContext.resetPassword → correo de recuperación. */
  async function resetPasswordForEmail(email) {
    var c = cfg();
    if (!c || !c.url || !c.anonKey) {
      return { ok: false, error: 'Falta maqueta/env.local.js. Ejecuta: npm run maqueta:env' };
    }
    var base = String(c.url).replace(/\/$/, '');
    var redirectTo = encodeURIComponent(authEmailRedirectTo());
    var res;
    try {
      res = await fetch(base + '/auth/v1/recover?redirect_to=' + redirectTo, {
        method: 'POST',
        headers: {
          apikey: c.anonKey,
          Authorization: 'Bearer ' + c.anonKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: String(email || '').trim() }),
      });
    } catch (e) {
      return { ok: false, error: 'No se pudo conectar con Supabase.' };
    }
    var data = null;
    try {
      data = await res.json();
    } catch (e) {
      data = null;
    }
    if (!res.ok) {
      return { ok: false, error: mensajeErrorCorreoAuth(errorDesdeBody(data, 'No se pudo enviar el correo.')) };
    }
    return { ok: true, error: null };
  }

  /** Paridad AuthContext.updatePassword (tras enlace de recuperación). */
  async function updatePassword(password) {
    var s = await tokenVigente({ forzar: true });
    if (!s || !s.access_token) {
      return { ok: false, error: 'Abre el enlace del correo de recuperación antes de cambiar la clave.' };
    }
    var c = cfg();
    var base = String(c.url).replace(/\/$/, '');
    var res;
    try {
      res = await fetch(base + '/auth/v1/user', {
        method: 'PUT',
        headers: {
          apikey: c.anonKey,
          Authorization: 'Bearer ' + s.access_token,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ password: String(password || '') }),
      });
    } catch (e) {
      return { ok: false, error: 'No se pudo conectar con Supabase.' };
    }
    var data = null;
    try {
      data = await res.json();
    } catch (e) {
      data = null;
    }
    if (!res.ok) {
      return { ok: false, error: mensajeErrorCorreoAuth(errorDesdeBody(data, 'No se pudo actualizar la contraseña.')) };
    }
    return { ok: true, error: null };
  }

  /**
   * Consume el hash/query que deja el enlace del correo (confirmación o recuperación).
   * Limpia la URL y guarda la sesión. type: signup | recovery | invite | ...
   */
  async function consumirEnlaceCorreo() {
    var hash = String(window.location.hash || '');
    var search = String(window.location.search || '');
    var type = null;
    var access = null;
    var refresh = null;
    var expiresIn = 3600;

    if (hash.indexOf('access_token=') >= 0) {
      var hp = new URLSearchParams(hash.replace(/^#/, ''));
      access = hp.get('access_token');
      refresh = hp.get('refresh_token');
      type = hp.get('type');
      expiresIn = Number(hp.get('expires_in')) || 3600;
    } else if (search.indexOf('access_token=') >= 0) {
      var sp = new URLSearchParams(search.replace(/^\?/, ''));
      access = sp.get('access_token');
      refresh = sp.get('refresh_token');
      type = sp.get('type');
      expiresIn = Number(sp.get('expires_in')) || 3600;
    }

    if (!access) return { ok: false, type: null, session: null };

    var user = await fetchUserConToken(access);
    if (!user) return { ok: false, type: type, session: null };

    var session = {
      access_token: access,
      refresh_token: refresh || undefined,
      expires_in: expiresIn,
      expires_at: Math.floor(Date.now() / 1000) + expiresIn,
      user: user,
      token_type: 'bearer',
    };
    guardarSesion(session);

    try {
      var limpia = window.location.pathname + (type === 'recovery' ? '' : '');
      window.history.replaceState(null, '', limpia);
    } catch (e) {}

    return { ok: true, type: type || 'signup', session: session };
  }

  async function allowGoogleEmail(email) {
    var c = cfg();
    if (!c || !c.url || !c.anonKey) return;
    var base = String(c.url).replace(/\/$/, '');
    try {
      await fetch(base + '/rest/v1/rpc/allow_google_email', {
        method: 'POST',
        headers: {
          apikey: c.anonKey,
          Authorization: 'Bearer ' + c.anonKey,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal',
        },
        body: JSON.stringify({ p_email: String(email || '').trim().toLowerCase() }),
      });
    } catch (e) {
      /* igual que FormRegistro: no bloquea el alta */
    }
  }

  function parseCoordMeta(v) {
    if (v == null) return null;
    var n = parseFloat(String(v).replace(',', '.').trim());
    return Number.isFinite(n) ? n : null;
  }

  function verticalDesdePerfil(perfil) {
    var v = perfil && perfil.vertical != null ? String(perfil.vertical) : 'auto';
    return v === 'moto' ? 'moto' : 'auto';
  }

  /** Paridad ensureNegocioTrasRegistro: crea tienda/taller/grúa desde user_metadata si falta. */
  async function ensureNegocioDesdeMetadata(session) {
    var s = session || leerSesion();
    if (!s || !s.access_token || !s.user) return { ok: false, creado: false };
    var md = (s.user.user_metadata || s.user.raw_user_meta_data || {}) ;
    var tipo = md.tipo_cuenta;
    var c = cfg();
    var base = String(c.url).replace(/\/$/, '');
    var uid = s.user.id;

    async function rest(path, opts) {
      var res = await fetch(base + path, {
        method: (opts && opts.method) || 'GET',
        headers: Object.assign(
          {
            apikey: c.anonKey,
            Authorization: 'Bearer ' + s.access_token,
            Accept: 'application/json',
            'Content-Type': 'application/json',
            Prefer: 'return=minimal',
          },
          (opts && opts.headers) || {}
        ),
        body: opts && opts.body ? JSON.stringify(opts.body) : undefined,
      });
      return res;
    }

    async function yaExiste(tabla) {
      var res = await rest(
        '/rest/v1/' + tabla + '?select=id&user_id=eq.' + encodeURIComponent(uid) + '&limit=1'
      );
      if (!res.ok) return true;
      var rows = await res.json().catch(function () {
        return [];
      });
      return Array.isArray(rows) && rows.length > 0;
    }

    if (tipo === 'vendedor') {
      var pv = md.perfil_vendedor;
      if (!pv || typeof pv !== 'object') return { ok: true, creado: false };
      if (await yaExiste('tiendas')) return { ok: true, creado: false };
      var lat = parseCoordMeta(pv.latitud);
      var lng = parseCoordMeta(pv.longitud);
      var body = {
        user_id: uid,
        nombre: String(pv.nombre || pv.nombre_comercial || 'Mi tienda').trim() || 'Mi tienda',
        nombre_comercial: String(pv.nombre_comercial || pv.nombre || 'Mi tienda').trim() || 'Mi tienda',
        vertical: verticalDesdePerfil(pv),
        rif: pv.rif || null,
        estado: pv.estado || null,
        ciudad: pv.ciudad || null,
        telefono: pv.telefono || null,
        telefono_2: pv.telefono_2 || null,
        telefono_3: pv.telefono_3 || null,
        telefono_4: pv.telefono_4 || null,
        latitud: lat,
        longitud: lng,
        metodos_pago: pv.metodos_pago && pv.metodos_pago.length ? pv.metodos_pago : null,
        politica_divulgacion_aceptada: pv.politica_divulgacion_aceptada === true,
        politica_divulgacion_version: pv.politica_divulgacion_version || null,
        politica_divulgacion_aceptada_en: pv.politica_divulgacion_aceptada_en || null,
      };
      var r = await rest('/rest/v1/tiendas', { method: 'POST', body: body });
      return { ok: r.ok, creado: r.ok };
    }

    if (tipo === 'taller') {
      var pt = md.perfil_taller;
      if (!pt || typeof pt !== 'object') return { ok: true, creado: false };
      if (await yaExiste('talleres')) return { ok: true, creado: false };
      var latT = parseCoordMeta(pt.latitud);
      var lngT = parseCoordMeta(pt.longitud);
      var esp = Array.isArray(pt.especialidad)
        ? pt.especialidad.filter(function (x) {
            return typeof x === 'string' && x.trim();
          })
        : [];
      var bodyT = {
        user_id: uid,
        nombre: String(pt.nombre || pt.nombre_comercial || 'Mi taller').trim() || 'Mi taller',
        nombre_comercial: String(pt.nombre_comercial || pt.nombre || 'Mi taller').trim() || 'Mi taller',
        vertical: verticalDesdePerfil(pt),
        tipo_persona: pt.tipo_persona === 'juridico' ? 'juridico' : 'natural',
        rif: pt.rif || null,
        especialidad: esp,
        marca_vehiculo: pt.marca_vehiculo || null,
        acerca_de: pt.acerca_de || null,
        estado: pt.estado || null,
        ciudad: pt.ciudad || null,
        telefono: pt.telefono || null,
        telefono_2: pt.telefono_2 || null,
        telefono_3: pt.telefono_3 || null,
        telefono_4: pt.telefono_4 || null,
        email: pt.email || s.user.email || null,
        latitud: latT,
        longitud: lngT,
        metodos_pago: pt.metodos_pago && pt.metodos_pago.length ? pt.metodos_pago : null,
        politica_divulgacion_aceptada: pt.politica_divulgacion_aceptada === true,
        politica_divulgacion_version: pt.politica_divulgacion_version || null,
        politica_divulgacion_aceptada_en: pt.politica_divulgacion_aceptada_en || null,
      };
      var rT = await rest('/rest/v1/talleres', { method: 'POST', body: bodyT });
      return { ok: rT.ok, creado: rT.ok };
    }

    if (tipo === 'grua') {
      var pg = md.perfil_grua;
      if (!pg || typeof pg !== 'object') return { ok: true, creado: false };
      if (await yaExiste('gruas')) return { ok: true, creado: false };
      var latG = parseCoordMeta(pg.latitud);
      var lngG = parseCoordMeta(pg.longitud);
      var tipos = Array.isArray(pg.tipos)
        ? pg.tipos.filter(function (x) {
            return typeof x === 'string' && x.trim();
          })
        : [];
      var bodyG = {
        user_id: uid,
        nombre: String(pg.nombre || pg.nombre_comercial || 'Mi grúa').trim() || 'Mi grúa',
        nombre_comercial: String(pg.nombre_comercial || pg.nombre || 'Mi grúa').trim() || 'Mi grúa',
        tipo_persona: pg.tipo_persona === 'juridico' ? 'juridico' : 'natural',
        rif: pg.rif || null,
        tipos: tipos,
        servicio_24h: pg.servicio_24h === true,
        auxilio_vial: pg.auxilio_vial === true,
        acerca_de: pg.acerca_de || null,
        estado: pg.estado || null,
        ciudad: pg.ciudad || null,
        telefono: pg.telefono || null,
        telefono_2: pg.telefono_2 || null,
        telefono_3: pg.telefono_3 || null,
        telefono_4: pg.telefono_4 || null,
        email: pg.email || s.user.email || null,
        latitud: latG,
        longitud: lngG,
        metodos_pago: pg.metodos_pago && pg.metodos_pago.length ? pg.metodos_pago : null,
        politica_divulgacion_aceptada: pg.politica_divulgacion_aceptada === true,
        politica_divulgacion_version: pg.politica_divulgacion_version || null,
        politica_divulgacion_aceptada_en: pg.politica_divulgacion_aceptada_en || null,
      };
      var rG = await rest('/rest/v1/gruas', { method: 'POST', body: bodyG });
      return { ok: rG.ok, creado: rG.ok };
    }

    return { ok: true, creado: false };
  }

  global.GeomotorAuthMaqueta = {
    signInConPassword: signInConPassword,
    signUp: signUp,
    resetPasswordForEmail: resetPasswordForEmail,
    updatePassword: updatePassword,
    consumirEnlaceCorreo: consumirEnlaceCorreo,
    allowGoogleEmail: allowGoogleEmail,
    ensureNegocioDesdeMetadata: ensureNegocioDesdeMetadata,
    authEmailRedirectTo: authEmailRedirectTo,
    mensajeErrorCorreoAuth: mensajeErrorCorreoAuth,
    leerSesion: leerSesion,
    cerrarSesion: cerrarSesion,
    resolverPerfilPanel: resolverPerfilPanel,
    guardarSesion: guardarSesion,
    tokenVigente: tokenVigente,
    asegurarSesion: asegurarSesion,
    renovarSesion: renovarSesion,
    esAdmin: esAdmin,
  };
})(typeof window !== 'undefined' ? window : globalThis);
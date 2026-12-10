/**
 * Gestión de fotos, Crear usuario y Crear talleres y grúas del panel admin en la maqueta
 * (mismos RPC, Edge Functions y validaciones que GestionFotosAdmin.tsx, CrearUsuarioAdmin.tsx
 * y DirectorioTalleresGruasAdmin.tsx).
 * Requiere: env.local.js, auth.js y vendor/xlsx.full.min.js (solo para el directorio).
 */
(function (global) {
  var SECCIONES = ['fotos', 'crear', 'directorio'];
  var RIF_VITRINAS = ['VITRINA-AUTO', 'VITRINA-MOTO'];
  var DOMINIO_ACCESO_INTERNO = 'acceso.geomotor';

  /* ---------- Catálogos (src/data/ciudadesVenezuela, registroVenezuela y tiposGrua) ---------- */

  var ESTADOS_VENEZUELA = [
    'Distrito Capital', 'Amazonas', 'Anzoátegui', 'Apure', 'Aragua', 'Barinas', 'Bolívar', 'Carabobo',
    'Cojedes', 'Delta Amacuro', 'Falcón', 'Guárico', 'La Guaira', 'Lara', 'Mérida', 'Miranda', 'Monagas',
    'Nueva Esparta', 'Portuguesa', 'Sucre', 'Táchira', 'Trujillo', 'Yaracuy', 'Zulia',
  ];

  var CIUDADES_POR_ESTADO = {
    'Distrito Capital': ['Caracas'],
    Amazonas: ['Puerto Ayacucho', 'San Carlos de Río Negro', 'Maroa', 'San Juan de Manapiare', 'Isla Ratón', 'San Fernando de Atabapo', 'La Esmeralda'],
    Anzoátegui: ['Barcelona', 'Puerto La Cruz', 'Lechería', 'El Tigre', 'Anaco', 'Cantaura', 'Pariaguán', 'Guanta', 'Píritu', 'Aragua de Barcelona', 'Clarines', 'San José de Guanipa'],
    Apure: ['San Fernando de Apure', 'Elorza', 'Guasdualito', 'Biruaca', 'Achaguas', 'San Juan de Payara'],
    Aragua: ['Maracay', 'Turmero', 'La Victoria', 'Cagua', 'Villa de Cura', 'El Limón', 'Palo Negro', 'Las Tejerías', 'El Consejo', 'Ocumare de la Costa', 'Colonia Tovar', 'San Mateo', 'Santa Cruz de Aragua'],
    Barinas: ['Barinas', 'Socopó', 'Barinitas', 'Santa Bárbara', 'Sabaneta', 'Ciudad Bolivia', 'Nutrias'],
    Bolívar: ['Ciudad Guayana', 'Ciudad Bolívar', 'Upata', 'Santa Elena de Uairén', 'El Callao', 'El Dorado', 'Caicara del Orinoco', 'Guasipati', 'Maripa'],
    Carabobo: ['Valencia', 'Puerto Cabello', 'Guacara', 'Naguanagua', 'Los Guayos', 'Mariara', 'San Diego', 'Tocuyito', 'Morón', 'Bejuma', 'Güigüe'],
    Cojedes: ['San Carlos', 'Tinaquillo', 'Tinaco', 'El Baúl'],
    'Delta Amacuro': ['Tucupita', 'Pedernales', 'Curiapo'],
    Falcón: ['Coro', 'Punto Fijo', 'La Vela de Coro', 'Chichiriviche', 'Tucacas', 'Dabajuro', 'Churuguara', 'Puerto Cumarebo', 'San Juan de los Cayos'],
    Guárico: ['San Juan de los Morros', 'Calabozo', 'Valle de La Pascua', 'Altagracia de Orituco', 'Zaraza', 'Ortiz', 'Camaguán', 'El Sombrero'],
    'La Guaira': ['La Guaira', 'Catia La Mar', 'Maiquetía', 'Caraballeda', 'Macuto'],
    Lara: ['Barquisimeto', 'Carora', 'Cabudare', 'El Tocuyo', 'Quíbor', 'Duaca', 'Sarare', 'Sanare'],
    Mérida: ['Mérida', 'El Vigía', 'Tovar', 'Ejido', 'Lagunillas', 'Santo Domingo', 'Bailadores', 'Tucaní', 'La Azulita'],
    Miranda: ['Los Teques', 'Guatire', 'Guarenas', 'Petare', 'Ocumare del Tuy', 'Santa Teresa del Tuy', 'Charallave', 'Cúa', 'Higuerote', 'Caucagua', 'Baruta', 'Chacao', 'El Hatillo', 'San Antonio de los Altos'],
    Monagas: ['Maturín', 'Punta de Mata', 'Caripito', 'Caripe', 'Temblador', 'Barrancas del Orinoco', 'Quiriquire', 'Aragua de Maturín'],
    'Nueva Esparta': ['Porlamar', 'La Asunción', 'Juan Griego', 'Pampatar', 'Santa Ana', 'El Valle del Espíritu Santo', 'San Juan Bautista'],
    Portuguesa: ['Guanare', 'Acarigua', 'Araure', 'Guanarito', 'Ospino', 'Villa Bruzual', 'Biscucuy'],
    Sucre: ['Cumaná', 'Carúpano', 'Güiria', 'Cariaco', 'Cumanacoa', 'Río Caribe', 'Yaguaraparo', 'Irapa'],
    Táchira: ['San Cristóbal', 'Rubio', 'La Grita', 'Táriba', 'Ureña', 'Colón', 'Palmira', 'Capacho Nuevo', 'Michelena', 'La Fría', 'Santa Ana del Táchira', 'San Antonio del Táchira'],
    Trujillo: ['Valera', 'Trujillo', 'Boconó', 'Betijoque', 'Motatán', 'Escuque', 'Pampán', 'Carache', 'Sabana de Mendoza'],
    Yaracuy: ['San Felipe', 'Chivacoa', 'Yaritagua', 'Nirgua', 'Cocorote', 'Guama', 'Aroa'],
    Zulia: ['Maracaibo', 'Cabimas', 'Ciudad Ojeda', 'Santa Rita', 'San Francisco', 'Machiques', 'La Villa del Rosario', 'Encontrados', 'Sinamaica', 'Bachaquero', 'San Carlos del Zulia'],
  };

  var ESPECIALIDADES_TALLER = [
    'Mecánica Ligera', 'Mecánica Pesada', 'Frenos', 'Inyección', 'Latonería y Pintura', 'Reparación de Cajas AT/Sinc',
    'Electroauto', 'Suspensiones', 'Cajetines de dirección', 'Personalización', 'Camiones', 'Tapicería automotriz',
    'Aire acondicionado', 'Autolavados', 'Reparación de computadoras', 'Codificación de llaves', 'Instalación de sonido',
    'Alineación y balanceo de cauchos', 'Reparación de chasis y compacto', 'Reparación de mecanismos eleva vidrios',
  ];
  var ESPECIALIDADES_TALLER_MOTO = ['Mecánica Ligera', 'Mecánica Pesada', 'Electroauto', 'Latonería y Pintura'];

  var TIPOS_GRUA = [
    { id: 'plataforma', nombre: 'Plataforma (cama baja)' },
    { id: 'tiro_gancho', nombre: 'Gancho / tiro' },
    { id: 'motos', nombre: 'Especial para motos' },
    { id: 'pesada', nombre: 'Pesada (camiones y gandolas)' },
  ];

  var TIPOS_RIF = ['J', 'G', 'P', 'V', 'E'];
  var CODIGOS_TELEFONO = ['0412', '0422', '0414', '0416', '0424', '0426'];

  function ciudadesDe(estado) {
    return CIUDADES_POR_ESTADO[estado] || [];
  }

  function especialidadesDe(vertical) {
    return vertical === 'moto' ? ESPECIALIDADES_TALLER_MOTO : ESPECIALIDADES_TALLER;
  }

  /* ---------- Supabase REST (mismo patrón que panelAdminOps.js) ---------- */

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

  var ERROR_SIN_ENV = 'Falta maqueta/env.local.js. Ejecuta: npm run maqueta:env';
  var ERROR_SIN_SESION = 'La sesión no está activa. Entra otra vez como administrador.';

  function leerJson(texto) {
    try {
      return texto ? JSON.parse(texto) : null;
    } catch (e) {
      return texto;
    }
  }

  function mensajeDeRespuesta(data, status) {
    var err = data && typeof data === 'object' ? data : {};
    return (
      err.message ||
      err.msg ||
      (typeof err.error === 'string' ? err.error : '') ||
      (typeof data === 'string' && data ? data.slice(0, 240) : '') ||
      'Error ' + status
    );
  }

  function debeReintentarAuth(status, data) {
    if (status === 401) return true;
    var msg = String((data && data.message) || '').trim();
    return /jwt expired|invalid jwt|token is expired|pgrst301|^no autorizado$/i.test(msg);
  }

  /** Devuelve { data, error } con la misma forma que supabase-js. */
  async function llamar(ruta, opciones) {
    var o = opciones || {};
    var c = cfg();
    if (!c || !c.url || !c.anonKey) return { data: null, error: { message: ERROR_SIN_ENV } };
    var tk = await tokenVigente();
    if (!tk) return { data: null, error: { message: ERROR_SIN_SESION } };
    function headersCon(token) {
      var h = { apikey: c.anonKey, Authorization: 'Bearer ' + token, Accept: 'application/json' };
      if (o.cuerpo !== undefined) h['Content-Type'] = 'application/json';
      if (o.prefer) h.Prefer = o.prefer;
      return h;
    }
    var res;
    try {
      res = await fetch(base() + ruta, {
        method: o.metodo || 'GET',
        headers: headersCon(tk),
        body: o.cuerpo !== undefined ? JSON.stringify(o.cuerpo) : undefined,
      });
    } catch (e) {
      return { data: null, error: { message: 'No se pudo conectar con Supabase.' } };
    }
    var data = leerJson(await res.text());
    if (!res.ok && debeReintentarAuth(res.status, data)) {
      var a = auth();
      var tk2 = a && a.tokenVigente ? await a.tokenVigente({ forzar: true }) : null;
      if (tk2) {
        try {
          res = await fetch(base() + ruta, {
            method: o.metodo || 'GET',
            headers: headersCon(tk2),
            body: o.cuerpo !== undefined ? JSON.stringify(o.cuerpo) : undefined,
          });
          data = leerJson(await res.text());
        } catch (e2) {
          return { data: null, error: { message: 'No se pudo conectar con Supabase.' } };
        }
      }
    }
    if (!res.ok) {
      var msg = mensajeDeRespuesta(data, res.status);
      if (/^no autorizado$/i.test(String(msg).trim())) {
        msg =
          'No autorizado. Confirma que esta cuenta es admin o cierra sesión y vuelve a entrar.';
      } else if (/jwt expired|invalid jwt|token is expired|pgrst301/i.test(msg)) {
        msg = 'Tu sesión caducó. Cierra sesión y vuelve a iniciar sesión.';
      }
      return { data: null, error: { message: msg } };
    }
    return { data: data, error: null };
  }

  function rpc(nombre, args) {
    return llamar('/rest/v1/rpc/' + nombre, { metodo: 'POST', cuerpo: args || {} });
  }

  /** Como bucket.upload(path, file, { upsert: true }) + getPublicUrl con cache-bust. */
  async function subirStorage(bucket, path, archivo) {
    var c = cfg();
    if (!c || !c.url || !c.anonKey) return { error: ERROR_SIN_ENV };
    var tk = await tokenVigente();
    if (!tk) return { error: ERROR_SIN_SESION };
    var ruta = path.split('/').map(encodeURIComponent).join('/');
    var res;
    try {
      res = await fetch(base() + '/storage/v1/object/' + bucket + '/' + ruta, {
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
    } catch (e) {
      return { error: 'No se pudo conectar con Supabase Storage.' };
    }
    if (!res.ok) return { error: mensajeDeRespuesta(leerJson(await res.text()), res.status) };
    return { url: base() + '/storage/v1/object/public/' + bucket + '/' + ruta + '?v=' + Date.now() };
  }

  /** Como supabase.functions.invoke + mensajeErrorFuncion (correoAcceso.ts). */
  async function invocarFuncion(nombre, cuerpo) {
    var c = cfg();
    if (!c || !c.url || !c.anonKey) return { data: null, error: ERROR_SIN_ENV };
    var tk = await tokenVigente();
    if (!tk) return { data: null, error: ERROR_SIN_SESION };
    var res;
    try {
      res = await fetch(base() + '/functions/v1/' + nombre, {
        method: 'POST',
        headers: {
          apikey: c.anonKey,
          Authorization: 'Bearer ' + tk,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(cuerpo || {}),
      });
    } catch (e) {
      return { data: null, error: 'La función todavía no está publicada en Supabase (o no responde).' };
    }
    var data = leerJson(await res.text());
    if (data && typeof data === 'object' && typeof data.error === 'string' && data.error) {
      return { data: data, error: data.error };
    }
    if (!res.ok) {
      if (res.status === 404) return { data: null, error: 'La función todavía no está publicada en Supabase.' };
      return { data: null, error: mensajeDeRespuesta(data, res.status) };
    }
    return { data: data && typeof data === 'object' ? data : {}, error: null };
  }

  /* ---------- Utilidades ---------- */

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function plano(v) {
    return String(v == null ? '' : v)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }

  function esTiendaVitrina(rif) {
    return RIF_VITRINAS.indexOf(String(rif || '').trim().toUpperCase()) >= 0;
  }

  function nombreCorto(n) {
    return String(n.nombre_comercial || '').trim() || String(n.nombre || '').trim() || n.id;
  }

  function chip(texto, clase, title) {
    return (
      '<span class="pub-chip' + (clase ? ' ' + clase : '') + '"' +
      (title ? ' title="' + escapeHtml(title) + '"' : '') + '>' + escapeHtml(texto) + '</span>'
    );
  }

  function opciones(lista, vacio) {
    return (
      (vacio != null ? '<option value="">' + escapeHtml(vacio) + '</option>' : '') +
      lista
        .map(function (o) {
          var valor = typeof o === 'string' ? o : o.valor;
          var etiqueta = typeof o === 'string' ? o : o.etiqueta;
          return '<option value="' + escapeHtml(valor) + '">' + escapeHtml(etiqueta) + '</option>';
        })
        .join('')
    );
  }

  function pintarChecks(caja, lista, nombre, marcados) {
    if (!caja) return;
    caja.innerHTML = lista
      .map(function (o) {
        var valor = typeof o === 'string' ? o : o.id;
        var etiqueta = typeof o === 'string' ? o : o.nombre;
        return (
          '<label><input type="checkbox" name="' + nombre + '" value="' + escapeHtml(valor) + '"' +
          ((marcados || []).indexOf(valor) >= 0 ? ' checked' : '') + ' /> ' + escapeHtml(etiqueta) + '</label>'
        );
      })
      .join('');
  }

  function marcados(form, nombre) {
    return [].map.call(form.querySelectorAll('input[name="' + nombre + '"]:checked'), function (i) {
      return i.value;
    });
  }

  function llenarCiudades(sel, estado, actual, vacioSinEstado, vacioConEstado) {
    var lista = ciudadesDe(estado).slice();
    if (actual && lista.indexOf(actual) < 0) lista.unshift(actual);
    sel.innerHTML = opciones(lista, estado ? vacioConEstado : vacioSinEstado);
    sel.value = actual || '';
  }

  function mensajeError(e, fallback) {
    if (e && e.message && String(e.message).trim()) return String(e.message).trim();
    if (typeof e === 'string' && e.trim()) return e.trim();
    return fallback;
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

  function refrescarKpis() {
    var pa = global.GeomotorPanelAdmin;
    if (pa && typeof pa.refrescar === 'function') void pa.refrescar();
  }

  function raiz(key) {
    return document.querySelector('[data-rol="admin"] [data-admin-extras="' + key + '"]');
  }

  function q(key, sel) {
    var r = raiz(key);
    return r ? r.querySelector(sel) : null;
  }

  function notaEn(el, texto, tipo) {
    if (!el) return;
    el.textContent = texto || '';
    el.hidden = !texto;
    el.classList.toggle('error', tipo === 'error');
    el.classList.toggle('ok', tipo === 'ok');
  }

  function nota(key, texto, tipo) {
    notaEn(q(key, '[data-extras-nota]'), texto, tipo);
  }

  /* ---------- Validación de negocio (validarDatosNegocio.ts) ---------- */

  function parseCoordenada(v) {
    if (v == null) return null;
    var raw = String(v).trim().replace(',', '.');
    if (!raw) return null;
    var n = parseFloat(raw);
    return Number.isFinite(n) ? n : null;
  }

  function coordenadaNegocioValida(lat, lng) {
    if (lat == null || lng == null) return false;
    if (Math.abs(lat) < 0.0001 && Math.abs(lng) < 0.0001) return false;
    return lat >= 0.5 && lat <= 12.6 && lng >= -73.4 && lng <= -59.8;
  }

  function telefonoVenezuelaValido(tel) {
    var d = String(tel || '').replace(/\D/g, '');
    if ((d.length === 10 || d.length === 11) && d.charAt(0) === '0') return true;
    if (d.length === 10 && /^[24]/.test(d)) return true;
    if (d.indexOf('58') === 0 && (d.length === 12 || d.length === 13)) return true;
    return false;
  }

  function mensajeValidacionDatosNegocio(d) {
    if (String(d.nombre || '').trim().length < 2 && String(d.nombre_comercial || '').trim().length < 2) {
      return 'Indica el nombre jurídico o comercial del negocio (mínimo 2 caracteres).';
    }
    if (!telefonoVenezuelaValido(d.telefono)) return 'Indica un teléfono de empresa válido (código de área + 7 dígitos).';
    if (!String(d.estado || '').trim()) return 'Selecciona el estado.';
    if (!String(d.ciudad || '').trim()) return 'Selecciona la ciudad o municipio.';
    if (!coordenadaNegocioValida(d.latitud, d.longitud)) {
      return 'Indica la ubicación en el mapa o con GPS (coordenadas válidas en Venezuela; no se acepta 0,0).';
    }
    return null;
  }

  /* ---------- Buscador de vendedores (misma apariencia que el de Apify) ---------- */

  function crearBuscador(caja, config) {
    var input = caja.querySelector('input');
    var ul = caja.querySelector('ul');
    var sinResultados = caja.getAttribute('data-sin-resultados') || 'Sin resultados';
    var b = { texto: '', abierto: false };

    function elegido() {
      var id = config.elegidoId();
      if (!id) return null;
      var lista = config.lista();
      for (var i = 0; i < lista.length; i += 1) if (lista[i].id === id) return lista[i];
      return null;
    }

    function filtrar(consulta) {
      return config.lista().filter(function (t) {
        return config.coincide(t, consulta);
      });
    }

    function pintarLista() {
      var consulta = b.texto.trim();
      if (!b.abierto) {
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
        vacio.textContent = config.lista().length === 0 ? config.sinLista() : sinResultados;
        ul.appendChild(vacio);
      } else {
        visibles.forEach(function (t) {
          var li = document.createElement('li');
          li.setAttribute('role', 'option');
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'apify-buscador-opcion' + (t.id === config.elegidoId() ? ' activa' : '');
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
        input.value = e ? config.etiqueta(e) : '';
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
      b.texto = input.value;
      b.abierto = true;
      pintarLista();
    });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        b.abierto = false;
        input.blur();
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

    return {
      pintar: pintar,
      input: input,
      abierto: function () {
        return b.abierto;
      },
    };
  }

  /* ================= GESTIÓN DE FOTOS (GestionFotosAdmin) ================= */

  var PAGE_PRODUCTOS = 1000;
  var PAGE_VISTA = 60;
  var CHUNK_IDS_FOTOS = 80;
  var MAX_MB_FOTO = 2;
  var MAX_BYTES_FOTO = MAX_MB_FOTO * 1024 * 1024;
  var SELECT_CON_CODIGO = 'id,nombre,codigo,imagen_url,imagenes_extra,tienda_id';
  var SELECT_SIN_CODIGO = 'id,nombre,imagen_url,imagenes_extra,tienda_id';
  var MARKER_OBJECT_PUBLIC = '/storage/v1/object/public/';

  var fo = estadoFotosInicial();

  function estadoFotosInicial() {
    return {
      vendedores: [],
      vendedoresCargados: false,
      cargandoVendedores: null,
      errorVendedores: '',
      tiendaId: '',
      productos: [],
      cargando: false,
      error: '',
      busqueda: '',
      alcance: 'sin_foto',
      seleccionados: {},
      archivos: [null, null, null, null],
      aplicando: false,
      visibles: PAGE_VISTA,
      peticion: 0,
    };
  }

  var buscadorFotos = null;

  function etiquetaVendedor(t) {
    var nombre = nombreCorto(t);
    return t.rif ? nombre + ' · ' + t.rif : nombre;
  }

  function errorPorColumnaCodigo(msg) {
    var m = String(msg || '').toLowerCase();
    return m.indexOf('codigo') >= 0 && (m.indexOf('does not exist') >= 0 || m.indexOf('column') >= 0);
  }

  /** Foto principal o extras apuntan fuera de Supabase Storage (imgbb, ibb.co, etc.). */
  function productoConEnlaceFotoExterno(p) {
    var urls = [];
    if (typeof p.imagen_url === 'string' && p.imagen_url.trim()) urls.push(p.imagen_url.trim());
    if (Array.isArray(p.imagenes_extra)) {
      p.imagenes_extra.forEach(function (u) {
        if (typeof u === 'string' && u.trim()) urls.push(u.trim());
      });
    }
    return urls.some(function (u) {
      if (u.indexOf(MARKER_OBJECT_PUBLIC) >= 0) return false;
      return /^https?:\/\//i.test(u);
    });
  }

  function tieneFotoPrincipal(p) {
    return Boolean(p.imagen_url && String(p.imagen_url).trim());
  }

  /** Mismo criterio que GestionFotosAdmin / panel vendedor (BusquedaCanon). */
  function coincideTextoFotos(campos, texto) {
    var BC = global.BusquedaCanon;
    if (BC && typeof BC.productoCoincideTextoFlexible === 'function') {
      return BC.productoCoincideTextoFlexible(campos, texto);
    }
    var t = String(texto || '').trim();
    if (!t) return true;
    var fuente = campos
      .filter(function (c) {
        return c != null && String(c).trim() !== '';
      })
      .join(' ');
    if (!fuente.trim()) return false;
    var queryCompacto = plano(t).replace(/[^a-z0-9]+/g, '');
    var fuentePlano = plano(fuente);
    var fuenteCompacta = fuentePlano.replace(/[^a-z0-9]+/g, '');
    if (queryCompacto.length >= 4 && /\d/.test(queryCompacto) && fuenteCompacta.indexOf(queryCompacto) >= 0) return true;
    var palabras = plano(t)
      .split(/[^a-z0-9]+/)
      .filter(function (w) {
        return w.length >= 2;
      });
    if (!palabras.length) return queryCompacto.length >= 2 && fuenteCompacta.indexOf(queryCompacto) >= 0;
    return palabras.every(function (w) {
      if (fuentePlano.indexOf(w) >= 0) return true;
      return w.length > 3 && /s$/.test(w) && fuentePlano.indexOf(w.replace(/e?s$/, '')) >= 0;
    });
  }

  function porBusquedaFotos() {
    return fo.productos.filter(function (p) {
      return coincideTextoFotos([p.nombre, p.codigo], fo.busqueda);
    });
  }

  function objetivosFotos(lista) {
    if (fo.alcance === 'seleccionados') {
      return lista.filter(function (p) {
        return fo.seleccionados[p.id];
      });
    }
    if (fo.alcance === 'sin_foto') {
      return lista.filter(function (p) {
        return !tieneFotoPrincipal(p);
      });
    }
    if (fo.alcance === 'enlaces_externos') return lista.filter(productoConEnlaceFotoExterno);
    return lista;
  }

  function nSeleccionados() {
    return Object.keys(fo.seleccionados).length;
  }

  async function cargarVendedoresFotos() {
    if (fo.vendedoresCargados) return;
    if (fo.cargandoVendedores) return fo.cargandoVendedores;
    fo.errorVendedores = '';
    pintarFotos();
    fo.cargandoVendedores = (async function () {
      var todas = [];
      var desde = 0;
      while (true) {
        var r = await llamar(
          '/rest/v1/tiendas?select=id,nombre,nombre_comercial,rif&order=created_at.desc,id.desc&offset=' + desde + '&limit=1000'
        );
        if (r.error) {
          fo.errorVendedores = 'No se pudieron cargar los vendedores: ' + r.error.message;
          return;
        }
        var lote = Array.isArray(r.data) ? r.data : [];
        todas = todas.concat(lote);
        if (lote.length < 1000) break;
        desde += 1000;
      }
      fo.vendedores = todas
        .filter(function (t) {
          return !esTiendaVitrina(t.rif);
        })
        .sort(function (a, b) {
          return nombreCorto(a).toLocaleLowerCase('es').localeCompare(nombreCorto(b).toLocaleLowerCase('es'), 'es');
        });
      fo.vendedoresCargados = true;
    })().finally(function () {
      fo.cargandoVendedores = null;
      pintarFotos();
      if (buscadorFotos && buscadorFotos.abierto()) buscadorFotos.pintar();
    });
    return fo.cargandoVendedores;
  }

  async function productosDeTienda(tiendaId) {
    var acumulado = [];
    var desde = 0;
    var select = SELECT_CON_CODIGO;
    while (true) {
      var r = await llamar(
        '/rest/v1/productos?select=' + select + '&tienda_id=eq.' + encodeURIComponent(tiendaId) +
          '&order=nombre.asc,id.asc&offset=' + desde + '&limit=' + PAGE_PRODUCTOS
      );
      if (r.error) {
        if (select === SELECT_CON_CODIGO && errorPorColumnaCodigo(r.error.message)) {
          select = SELECT_SIN_CODIGO;
          desde = 0;
          acumulado = [];
          continue;
        }
        return { productos: [], error: r.error.message || 'Error al cargar productos.' };
      }
      var lote = Array.isArray(r.data) ? r.data : [];
      acumulado = acumulado.concat(lote);
      if (lote.length < PAGE_PRODUCTOS) break;
      desde += PAGE_PRODUCTOS;
    }
    return { productos: acumulado, error: null };
  }

  async function cargarProductosFotos() {
    var tiendaId = fo.tiendaId;
    var peticion = ++fo.peticion;
    if (!tiendaId) {
      fo.productos = [];
      fo.cargando = false;
      pintarFotos();
      return;
    }
    fo.cargando = true;
    fo.error = '';
    pintarFotos();
    var r = await productosDeTienda(tiendaId);
    if (peticion !== fo.peticion) return;
    fo.cargando = false;
    fo.productos = r.productos;
    fo.error = r.error || '';
    pintarFotos();
  }

  function limpiarArchivosFotos() {
    fo.archivos = [null, null, null, null];
    var r = raiz('fotos');
    if (!r) return;
    r.querySelectorAll('[data-fotos-archivo]').forEach(function (input) {
      input.value = '';
    });
  }

  function elegirTiendaFotos(id) {
    if (fo.aplicando) return;
    if (id === fo.tiendaId) {
      if (buscadorFotos) buscadorFotos.pintar();
      return;
    }
    fo.tiendaId = id;
    fo.busqueda = '';
    fo.alcance = 'sin_foto';
    fo.seleccionados = {};
    fo.visibles = PAGE_VISTA;
    fo.productos = [];
    fo.error = '';
    var busqueda = q('fotos', '[data-fotos-busqueda]');
    if (busqueda) busqueda.value = '';
    var alcance = q('fotos', '[data-fotos-alcance]');
    if (alcance) alcance.value = 'sin_foto';
    nota('fotos', '');
    if (buscadorFotos) buscadorFotos.pintar();
    void cargarProductosFotos();
  }

  function textoEstadoFotos(lista, porBusqueda, objetivos) {
    if (!esAdminActivo()) return 'Inicia sesión como administrador para cargar los vendedores reales.';
    if (fo.errorVendedores) return fo.errorVendedores;
    if (!fo.vendedoresCargados) return 'Cargando vendedores…';
    if (!fo.vendedores.length) return 'No hay vendedores cargados. Actualiza el panel e inténtalo de nuevo.';
    if (!fo.tiendaId) return 'Selecciona un vendedor para cargar sus productos.';
    if (fo.cargando) return 'Cargando productos del vendedor…';
    var total = fo.productos.length;
    var b = fo.busqueda.trim();
    if (b) {
      var sufijo = '.';
      if (fo.alcance === 'sin_foto' && porBusqueda.length > 0 && objetivos.length === 0) sufijo = '. Todos ya tienen foto principal.';
      else if (fo.alcance === 'enlaces_externos' && porBusqueda.length > 0 && objetivos.length === 0) {
        sufijo = '. No hay enlaces externos en esta búsqueda.';
      }
      return 'Búsqueda «' + b + '»: ' + lista.length + ' mostrado(s) de ' + total + sufijo;
    }
    if (fo.alcance === 'sin_foto') return 'Sin foto principal: ' + objetivos.length + ' de ' + total + '.';
    if (fo.alcance === 'enlaces_externos') return 'Con enlace externo: ' + objetivos.length + ' de ' + total + '.';
    return 'Catálogo del vendedor: ' + total + ' producto(s).';
  }

  function filaFotos(p, modoSel, esObjetivo) {
    var sel = Boolean(fo.seleccionados[p.id]);
    var urls = [p.imagen_url].concat(Array.isArray(p.imagenes_extra) ? p.imagenes_extra : []).filter(function (u) {
      return typeof u === 'string' && u.trim();
    });
    var externo = productoConEnlaceFotoExterno(p);
    return (
      '<tr class="fotos-fila-editable' + (modoSel && sel ? ' extras-fila-sel' : '') + '" data-fotos-edit="' + escapeHtml(p.id) + '" title="Toca para ver / editar fotos de este producto">' +
      (modoSel
        ? '<td data-fotos-stop><input type="checkbox" data-fotos-sel="' + escapeHtml(p.id) + '"' + (sel ? ' checked' : '') +
          (fo.aplicando ? ' disabled' : '') + ' aria-label="Incluir en el masivo" /></td>'
        : '') +
      '<td>' + (tieneFotoPrincipal(p)
        ? '<img class="admin-miniatura" src="' + escapeHtml(p.imagen_url) + '" alt="" loading="lazy" />'
        : '<span class="admin-miniatura admin-miniatura-vacia">Sin foto</span>') + '</td>' +
      '<td><strong>' + escapeHtml(p.nombre || '—') + '</strong>' +
      (p.codigo ? '<br /><small>Código: ' + escapeHtml(p.codigo) + '</small>' : '') +
      '<br /><small class="fotos-edit-hint">Toca para ver / editar fotos</small></td>' +
      '<td>' + escapeHtml(urls.length > 0 ? urls.length + ' foto(s)' : 'Sin fotos') + '<br />' +
      (tieneFotoPrincipal(p) ? chip('Con principal', 'ok') : chip('Sin principal', 'pendiente')) +
      (externo ? ' ' + chip('Enlace externo', 'rechazado', 'La foto está fuera de Supabase Storage') : '') +
      (esObjetivo ? ' ' + chip('Objetivo masivo', '') : '') +
      '</td></tr>'
    );
  }

  function pintarFotos() {
    var r = raiz('fotos');
    if (!r) return;
    var admin = esAdminActivo();
    var porBusqueda = porBusquedaFotos();
    var objetivos = objetivosFotos(porBusqueda);
    var modoSel = fo.alcance === 'seleccionados';
    var lista = modoSel ? porBusqueda : objetivos;
    var idsObjetivo = {};
    objetivos.forEach(function (p) {
      idsObjetivo[p.id] = true;
    });
    var conTienda = admin && Boolean(fo.tiendaId);

    var buscar = r.querySelector('[data-fotos-busqueda]');
    if (buscar) buscar.disabled = fo.aplicando || !conTienda || fo.cargando;
    var alcance = r.querySelector('[data-fotos-alcance]');
    if (alcance) alcance.disabled = fo.aplicando || !conTienda;
    if (buscadorFotos) buscadorFotos.input.disabled = fo.aplicando || !admin;
    r.querySelectorAll('[data-fotos-archivo]').forEach(function (input) {
      input.disabled = fo.aplicando || !conTienda;
    });

    var objetivoTxt = r.querySelector('[data-fotos-objetivo]');
    if (objetivoTxt) objetivoTxt.textContent = 'Productos objetivo: ' + (conTienda ? objetivos.length : 0);
    var estado = r.querySelector('[data-fotos-estado]');
    if (estado) estado.textContent = textoEstadoFotos(lista, porBusqueda, objetivos);
    notaEn(r.querySelector('[data-fotos-error]'), fo.error, 'error');

    var bloqueSel = r.querySelector('[data-fotos-seleccion]');
    if (bloqueSel) bloqueSel.hidden = !(modoSel && conTienda);
    var conteoSel = r.querySelector('[data-fotos-sel-conteo]');
    if (conteoSel) conteoSel.textContent = 'Seleccionados: ' + nSeleccionados() + '. Márcalos en la lista.';
    var selVisibles = r.querySelector('[data-fotos-op="sel-visibles"]');
    if (selVisibles) {
      selVisibles.disabled = fo.aplicando || !porBusqueda.length;
      selVisibles.textContent = 'Seleccionar visibles (' + porBusqueda.length + ')';
    }
    var selLimpiar = r.querySelector('[data-fotos-op="sel-limpiar"]');
    if (selLimpiar) selLimpiar.disabled = fo.aplicando || nSeleccionados() === 0;

    var reset = r.querySelector('[data-fotos-op="reset"]');
    if (reset) {
      reset.disabled = fo.aplicando || fo.archivos.every(function (a) {
        return !a;
      });
    }
    var aplicar = r.querySelector('[data-fotos-op="aplicar"]');
    if (aplicar) {
      aplicar.disabled = fo.aplicando || !conTienda || !fo.archivos[0] || objetivos.length === 0;
      aplicar.textContent = fo.aplicando ? 'Aplicando…' : 'Aplicar fotos a ' + objetivos.length + ' producto(s)';
    }

    var tabla = r.querySelector('[data-fotos-tabla]');
    var pie = r.querySelector('[data-fotos-pie]');
    var mostrarTabla = conTienda && !fo.cargando && !fo.error;
    if (tabla) tabla.hidden = !mostrarTabla;
    if (pie) pie.hidden = !mostrarTabla;
    if (!mostrarTabla) return;

    var thead = r.querySelector('[data-fotos-thead]');
    if (thead) {
      thead.innerHTML = '<tr>' + (modoSel ? '<th>Masivo</th>' : '') + '<th>Foto</th><th>Producto</th><th>Fotos</th></tr>';
    }
    var tbody = r.querySelector('[data-fotos-tbody]');
    var columnas = modoSel ? 4 : 3;
    if (tbody) {
      if (!lista.length) {
        var b = fo.busqueda.trim();
        var vacio =
          b && porBusqueda.length === 0
            ? 'Ningún producto coincide con «' + b + '» (nombre o código).'
            : fo.alcance === 'sin_foto'
              ? 'No hay productos sin foto principal.'
              : fo.alcance === 'enlaces_externos'
                ? 'No hay productos con fotos en enlaces externos.'
                : 'No hay productos para mostrar.';
        tbody.innerHTML = '<tr><td colspan="' + columnas + '">' + escapeHtml(vacio) + '</td></tr>';
      } else {
        tbody.innerHTML = lista
          .slice(0, fo.visibles)
          .map(function (p) {
            return filaFotos(p, modoSel, Boolean(idsObjetivo[p.id]));
          })
          .join('');
      }
    }
    var mostrados = Math.min(fo.visibles, lista.length);
    var conteo = r.querySelector('[data-fotos-conteo]');
    if (conteo) conteo.textContent = lista.length ? 'Mostrando ' + mostrados + ' de ' + lista.length + '.' : '';
    var mas = r.querySelector('[data-fotos-op="mas"]');
    if (mas) {
      mas.hidden = mostrados >= lista.length;
      mas.textContent = 'Mostrar más (' + PAGE_VISTA + ')';
    }
  }

  function extensionArchivo(nombre) {
    var ext = String(nombre || '').split('.').pop().toLowerCase();
    return /^[a-z0-9]{1,5}$/.test(ext) && ext !== String(nombre || '').toLowerCase() ? ext : 'jpg';
  }

  function elegirArchivoFoto(input) {
    var i = Number(input.getAttribute('data-fotos-archivo'));
    var f = (input.files && input.files[0]) || null;
    if (f && !/^image\//i.test(f.type || '')) {
      nota('fotos', 'La foto ' + (i + 1) + ' debe ser una imagen (JPG, PNG o WebP).', 'error');
      input.value = '';
      f = null;
    } else if (f && f.size > MAX_BYTES_FOTO) {
      nota(
        'fotos',
        'La foto ' + (i + 1) + ' pesa ' + (f.size / 1024 / 1024).toFixed(1) + ' MB y no debe superar ' + MAX_MB_FOTO +
          ' MB. Reduce el tamaño de la imagen antes de subirla.',
        'error'
      );
      input.value = '';
      f = null;
    } else if (f) {
      nota('fotos', '');
    }
    fo.archivos[i] = f;
    pintarFotos();
  }

  async function aplicarFotos() {
    nota('fotos', '');
    fo.error = '';
    if (!fo.tiendaId) return nota('fotos', 'Selecciona un vendedor.', 'error');
    if (!fo.archivos[0]) return nota('fotos', 'Sube al menos la foto 1 (principal).', 'error');
    var objetivos = objetivosFotos(porBusquedaFotos());
    if (!objetivos.length) return nota('fotos', 'No hay productos objetivo con el alcance y búsqueda actuales.', 'error');
    var tienda = fo.vendedores.find(function (v) {
      return v.id === fo.tiendaId;
    });
    var etiqueta = tienda ? nombreCorto(tienda) : 'este vendedor';
    if (
      !global.confirm(
        '¿Aplicar estas fotos a ' + objetivos.length + ' producto(s) de "' + etiqueta + '"?\n\n' +
          'La foto 1 será principal. Se reemplazan las fotos actuales de esos productos.'
      )
    ) {
      return;
    }

    fo.aplicando = true;
    pintarFotos();
    try {
      var tiendaId = fo.tiendaId;
      var lote = String(Date.now());
      var urls = [];
      for (var i = 0; i < fo.archivos.length; i += 1) {
        var raw = fo.archivos[i];
        if (!raw) continue;
        if (raw.size > MAX_BYTES_FOTO) throw new Error('La foto ' + (i + 1) + ' no debe superar ' + MAX_MB_FOTO + ' MB.');
        var path = 'admin-fotos-masivas/' + tiendaId + '/' + lote + '/foto-' + (i + 1) + '.' + extensionArchivo(raw.name);
        var subida = await subirStorage('productos', path, raw);
        if (subida.error) throw new Error('Error al subir la foto ' + (i + 1) + ' a Storage: ' + subida.error);
        urls[i] = subida.url;
      }

      var imagenUrl = urls[0];
      if (!imagenUrl) throw new Error('No se obtuvo URL pública de la foto principal tras subirla.');
      var extras = urls.slice(1).filter(function (u) {
        return typeof u === 'string' && u;
      });
      var ids = objetivos.map(function (p) {
        return p.id;
      });
      var actualizados = 0;

      for (var offset = 0; offset < ids.length; offset += CHUNK_IDS_FOTOS) {
        var chunk = ids.slice(offset, offset + CHUNK_IDS_FOTOS);
        var r = await rpc('admin_set_productos_fotos_masivas', {
          p_producto_ids: chunk,
          p_imagen_url: imagenUrl,
          p_imagenes_extra: extras.length ? extras : null,
        });
        if (r.error) {
          var upd = await llamar('/rest/v1/productos?id=in.(' + chunk.map(encodeURIComponent).join(',') + ')', {
            metodo: 'PATCH',
            cuerpo: { imagen_url: imagenUrl, imagenes_extra: extras.length ? extras : null },
            prefer: 'return=minimal',
          });
          if (upd.error) {
            throw new Error(
              'No se pudo asignar fotos (lote ' + (offset + 1) + '–' + (offset + chunk.length) + '). ' +
                'RPC: ' + r.error.message + '. Update: ' + upd.error.message
            );
          }
          actualizados += chunk.length;
        } else {
          actualizados += typeof r.data === 'number' ? r.data : chunk.length;
        }
      }

      var idsSet = {};
      ids.forEach(function (id) {
        idsSet[id] = true;
      });
      fo.productos = fo.productos.map(function (p) {
        if (!idsSet[p.id]) return p;
        var copia = Object.assign({}, p);
        copia.imagen_url = imagenUrl;
        copia.imagenes_extra = extras.length ? extras : null;
        return copia;
      });
      limpiarArchivosFotos();
      nota('fotos', 'Fotos aplicadas a ' + actualizados + ' producto(s).', 'ok');
    } catch (e) {
      var msg = mensajeError(e, 'No se pudieron aplicar las fotos.');
      nota('fotos', msg, 'error');
      try {
        global.alert('No se pudieron aplicar las fotos:\n\n' + msg);
      } catch (err) {
        /* ignore */
      }
    } finally {
      fo.aplicando = false;
      pintarFotos();
    }
  }

  /* ---------- Editor individual (EditorFotosProductoModal modo admin) ---------- */

  var EDIT_FOTOS = {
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

  function notaModalFotos(texto, clase) {
    var el = q('fotos', '[data-fotos-modal-nota]');
    if (!el) return;
    el.hidden = !texto;
    el.textContent = texto || '';
    el.classList.toggle('error', clase === 'error');
    el.classList.toggle('ok', clase === 'ok');
  }

  function limpiarPreviewsEditFotos() {
    if (EDIT_FOTOS.previewPrincipal) {
      try {
        URL.revokeObjectURL(EDIT_FOTOS.previewPrincipal);
      } catch (e) {
        /* ignore */
      }
      EDIT_FOTOS.previewPrincipal = null;
    }
    for (var i = 0; i < 4; i += 1) {
      if (EDIT_FOTOS.previewExtras[i]) {
        try {
          URL.revokeObjectURL(EDIT_FOTOS.previewExtras[i]);
        } catch (e) {
          /* ignore */
        }
        EDIT_FOTOS.previewExtras[i] = null;
      }
    }
  }

  function cerrarModalFotos() {
    var fondo = q('fotos', '[data-fotos-modal]');
    if (fondo) fondo.hidden = true;
    limpiarPreviewsEditFotos();
    EDIT_FOTOS.abierto = false;
    EDIT_FOTOS.productoId = '';
    EDIT_FOTOS.nuevaPrincipal = null;
    EDIT_FOTOS.nuevosExtras = [null, null, null, null];
    EDIT_FOTOS.guardando = false;
    notaModalFotos('', '');
  }

  function urlPreviewPrincipalEdit() {
    if (EDIT_FOTOS.nuevaPrincipal) {
      if (!EDIT_FOTOS.previewPrincipal) {
        EDIT_FOTOS.previewPrincipal = URL.createObjectURL(EDIT_FOTOS.nuevaPrincipal);
      }
      return EDIT_FOTOS.previewPrincipal;
    }
    return EDIT_FOTOS.principalUrl;
  }

  function urlPreviewExtraEdit(i) {
    if (EDIT_FOTOS.nuevosExtras[i]) {
      if (!EDIT_FOTOS.previewExtras[i]) {
        EDIT_FOTOS.previewExtras[i] = URL.createObjectURL(EDIT_FOTOS.nuevosExtras[i]);
      }
      return EDIT_FOTOS.previewExtras[i];
    }
    return EDIT_FOTOS.extras[i];
  }

  function pintarModalFotos() {
    var r = raiz('fotos');
    if (!r) return;
    var fondo = r.querySelector('[data-fotos-modal]');
    if (!fondo) return;
    fondo.hidden = !EDIT_FOTOS.abierto;
    if (!EDIT_FOTOS.abierto) return;

    var p = fo.productos.find(function (x) {
      return x.id === EDIT_FOTOS.productoId;
    });
    var titulo = r.querySelector('[data-fotos-modal-titulo]');
    var codigo = r.querySelector('[data-fotos-modal-codigo]');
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

    var grande = r.querySelector('[data-fotos-modal-grande]');
    var sin = r.querySelector('[data-fotos-modal-sin]');
    var prev =
      urlPreviewPrincipalEdit() ||
      urlPreviewExtraEdit(0) ||
      urlPreviewExtraEdit(1) ||
      urlPreviewExtraEdit(2) ||
      urlPreviewExtraEdit(3);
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

    var caja = r.querySelector('[data-fotos-modal-ranuras]');
    if (caja) {
      var filas = [];
      var prevP = urlPreviewPrincipalEdit();
      filas.push(
        '<div class="vend-fotos-modal-ranura">' +
          '<span>Foto 1 · principal</span>' +
          '<div class="vend-fotos-modal-ranura-preview">' +
          (prevP ? '<img src="' + escapeHtml(prevP) + '" alt="" />' : '<span>+</span>') +
          '</div>' +
          '<div class="vend-fotos-modal-ranura-acciones">' +
          '<input type="file" accept="image/*" data-fotos-edit-archivo="principal" ' +
          (EDIT_FOTOS.guardando ? 'disabled ' : '') +
          '/>' +
          '<button type="button" class="btn btn-fantasma" data-fotos-edit-borrar="principal"' +
          (EDIT_FOTOS.guardando || (!EDIT_FOTOS.principalUrl && !EDIT_FOTOS.nuevaPrincipal)
            ? ' disabled'
            : '') +
          '>Borrar</button></div></div>'
      );
      for (var i = 0; i < 4; i += 1) {
        var prevE = urlPreviewExtraEdit(i);
        filas.push(
          '<div class="vend-fotos-modal-ranura">' +
            '<span>Foto ' +
            (i + 2) +
            '</span>' +
            '<div class="vend-fotos-modal-ranura-preview">' +
            (prevE ? '<img src="' + escapeHtml(prevE) + '" alt="" />' : '<span>+</span>') +
            '</div>' +
            '<div class="vend-fotos-modal-ranura-acciones">' +
            '<input type="file" accept="image/*" data-fotos-edit-archivo="extra" data-fotos-edit-idx="' +
            i +
            '" ' +
            (EDIT_FOTOS.guardando ? 'disabled ' : '') +
            '/>' +
            '<button type="button" class="btn btn-fantasma" data-fotos-edit-borrar="extra" data-fotos-edit-idx="' +
            i +
            '"' +
            (EDIT_FOTOS.guardando || (!EDIT_FOTOS.extras[i] && !EDIT_FOTOS.nuevosExtras[i])
              ? ' disabled'
              : '') +
            '>Borrar</button></div></div>'
        );
      }
      caja.innerHTML =
        '<p class="vend-fotos-modal-kicker">Editar fotos de este producto</p>' +
        '<p class="pantalla-texto">Cambia o borra cada ranura. Guarda para aplicar solo a este artículo.</p>' +
        filas.join('');
    }

    var guardarBtn = r.querySelector('[data-fotos-modal-guardar]');
    if (guardarBtn) {
      guardarBtn.disabled = EDIT_FOTOS.guardando;
      guardarBtn.textContent = EDIT_FOTOS.guardando ? 'Guardando…' : 'Guardar fotos';
    }
  }

  function abrirModalFotos(productoId) {
    var p = fo.productos.find(function (x) {
      return x.id === productoId;
    });
    if (!p || fo.aplicando) return;
    limpiarPreviewsEditFotos();
    EDIT_FOTOS.abierto = true;
    EDIT_FOTOS.productoId = p.id;
    EDIT_FOTOS.principalUrl =
      typeof p.imagen_url === 'string' && p.imagen_url.trim() ? p.imagen_url.trim() : null;
    var extras = Array.isArray(p.imagenes_extra) ? p.imagenes_extra : [];
    EDIT_FOTOS.extras = [null, null, null, null];
    for (var i = 0; i < 4; i += 1) {
      var u = extras[i];
      EDIT_FOTOS.extras[i] = typeof u === 'string' && u.trim() ? u.trim() : null;
    }
    EDIT_FOTOS.nuevaPrincipal = null;
    EDIT_FOTOS.nuevosExtras = [null, null, null, null];
    EDIT_FOTOS.guardando = false;
    notaModalFotos('', '');
    pintarModalFotos();
  }

  async function guardarModalFotos() {
    if (!EDIT_FOTOS.productoId || EDIT_FOTOS.guardando) return;
    if (!fo.tiendaId) return notaModalFotos('Selecciona un vendedor.', 'error');

    var p0 = fo.productos.find(function (x) {
      return x.id === EDIT_FOTOS.productoId;
    });
    var principalOrig =
      p0 && typeof p0.imagen_url === 'string' && p0.imagen_url.trim() ? p0.imagen_url.trim() : null;
    var extrasOrig = Array.isArray(p0 && p0.imagenes_extra) ? p0.imagenes_extra : [];
    var hayCambio = !!EDIT_FOTOS.nuevaPrincipal || EDIT_FOTOS.nuevosExtras.some(Boolean);
    if (!hayCambio) {
      if ((EDIT_FOTOS.principalUrl || null) !== (principalOrig || null)) hayCambio = true;
      for (var i = 0; i < 4; i += 1) {
        var eo =
          typeof extrasOrig[i] === 'string' && extrasOrig[i].trim() ? extrasOrig[i].trim() : null;
        if ((EDIT_FOTOS.extras[i] || null) !== eo) hayCambio = true;
      }
    }
    if (!hayCambio) {
      return notaModalFotos(
        'No hay cambios: selecciona una foto nueva o borra una ranura antes de guardar.',
        'error'
      );
    }

    EDIT_FOTOS.guardando = true;
    notaModalFotos('', '');
    pintarModalFotos();
    try {
      var lote = String(Date.now());
      var prefijo = 'admin-fotos-masivas/' + fo.tiendaId + '/' + lote;
      var imagenUrl = EDIT_FOTOS.principalUrl;
      if (EDIT_FOTOS.nuevaPrincipal) {
        if (EDIT_FOTOS.nuevaPrincipal.size > MAX_BYTES_FOTO) {
          throw new Error('La foto principal no debe superar ' + MAX_MB_FOTO + ' MB.');
        }
        var subP = await subirStorage(
          'productos',
          prefijo + '/principal.' + extensionArchivo(EDIT_FOTOS.nuevaPrincipal.name),
          EDIT_FOTOS.nuevaPrincipal
        );
        if (subP.error) throw new Error(subP.error);
        imagenUrl = subP.url;
      }
      var slots = EDIT_FOTOS.extras.slice();
      for (var j = 0; j < 4; j += 1) {
        var raw = EDIT_FOTOS.nuevosExtras[j];
        if (!raw) continue;
        if (raw.size > MAX_BYTES_FOTO) {
          throw new Error('La foto adicional ' + (j + 1) + ' no debe superar ' + MAX_MB_FOTO + ' MB.');
        }
        var subE = await subirStorage(
          'productos',
          prefijo + '/extra-' + (j + 1) + '.' + extensionArchivo(raw.name),
          raw
        );
        if (subE.error) throw new Error(subE.error);
        slots[j] = subE.url;
      }
      var extrasLimpios = slots.filter(function (u) {
        return typeof u === 'string' && u.trim();
      });

      var r = await rpc('admin_set_productos_fotos_masivas', {
        p_producto_ids: [EDIT_FOTOS.productoId],
        p_imagen_url: imagenUrl,
        p_imagenes_extra: extrasLimpios.length ? extrasLimpios : null,
      });
      if (r.error) {
        var upd = await llamar('/rest/v1/productos?id=eq.' + encodeURIComponent(EDIT_FOTOS.productoId), {
          metodo: 'PATCH',
          cuerpo: {
            imagen_url: imagenUrl,
            imagenes_extra: extrasLimpios.length ? extrasLimpios : null,
          },
          prefer: 'return=minimal',
        });
        if (upd.error) throw new Error(upd.error.message || 'No se pudo guardar.');
      }

      fo.productos = fo.productos.map(function (p) {
        if (p.id !== EDIT_FOTOS.productoId) return p;
        return Object.assign({}, p, {
          imagen_url: imagenUrl,
          imagenes_extra: extrasLimpios.length ? extrasLimpios : null,
        });
      });
      cerrarModalFotos();
      nota('fotos', 'Fotos del producto actualizadas.', 'ok');
      pintarFotos();
    } catch (e) {
      notaModalFotos(mensajeError(e, 'No se pudieron guardar las fotos.'), 'error');
      EDIT_FOTOS.guardando = false;
      pintarModalFotos();
    }
  }

  function initFotos() {
    var r = raiz('fotos');
    if (!r || r.dataset.extrasListo) return;
    r.dataset.extrasListo = '1';
    var caja = r.querySelector('[data-fotos-buscador]');
    if (caja) {
      buscadorFotos = crearBuscador(caja, {
        lista: function () {
          return fo.vendedores;
        },
        etiqueta: etiquetaVendedor,
        coincide: function (t, consulta) {
          var palabras = plano(consulta).split(/\s+/).filter(Boolean);
          var fuente = plano([t.nombre_comercial, t.nombre, t.rif].join(' '));
          return palabras.every(function (w) {
            return fuente.indexOf(w) >= 0;
          });
        },
        elegidoId: function () {
          return fo.tiendaId;
        },
        onElegir: function (t) {
          elegirTiendaFotos(t.id);
        },
        sinLista: function () {
          if (fo.errorVendedores) return fo.errorVendedores;
          return fo.vendedoresCargados ? 'No hay vendedores registrados.' : 'Cargando vendedores…';
        },
        alAbrir: function () {
          if (esAdminActivo()) void cargarVendedoresFotos();
        },
      });
    }
    r.addEventListener('click', function (ev) {
      if (ev.target.closest('[data-fotos-modal-cerrar]')) {
        if (!EDIT_FOTOS.guardando) cerrarModalFotos();
        return;
      }
      if (ev.target.closest('[data-fotos-modal-guardar]')) {
        void guardarModalFotos();
        return;
      }
      var borrar = ev.target.closest('[data-fotos-edit-borrar]');
      if (borrar) {
        var tipoB = borrar.getAttribute('data-fotos-edit-borrar');
        if (tipoB === 'principal') {
          if (EDIT_FOTOS.previewPrincipal) {
            try {
              URL.revokeObjectURL(EDIT_FOTOS.previewPrincipal);
            } catch (e) {
              /* ignore */
            }
            EDIT_FOTOS.previewPrincipal = null;
          }
          EDIT_FOTOS.nuevaPrincipal = null;
          EDIT_FOTOS.principalUrl = null;
        } else {
          var bi = Number(borrar.getAttribute('data-fotos-edit-idx'));
          if (EDIT_FOTOS.previewExtras[bi]) {
            try {
              URL.revokeObjectURL(EDIT_FOTOS.previewExtras[bi]);
            } catch (e) {
              /* ignore */
            }
            EDIT_FOTOS.previewExtras[bi] = null;
          }
          EDIT_FOTOS.nuevosExtras[bi] = null;
          EDIT_FOTOS.extras[bi] = null;
        }
        pintarModalFotos();
        return;
      }
      if (ev.target.closest('[data-fotos-modal]') && ev.target.matches('[data-fotos-modal]')) {
        if (!EDIT_FOTOS.guardando) cerrarModalFotos();
        return;
      }
      if (ev.target.closest('[data-fotos-stop]')) return;
      var filaEdit = ev.target.closest('[data-fotos-edit]');
      if (filaEdit && !ev.target.closest('[data-fotos-sel]')) {
        abrirModalFotos(filaEdit.getAttribute('data-fotos-edit'));
        return;
      }
      var b = ev.target.closest('[data-fotos-op]');
      if (!b || b.disabled) return;
      var op = b.getAttribute('data-fotos-op');
      if (op === 'aplicar') return void aplicarFotos();
      if (op === 'reset') {
        limpiarArchivosFotos();
        nota('fotos', '');
      } else if (op === 'mas') {
        fo.visibles += PAGE_VISTA;
      } else if (op === 'sel-visibles') {
        porBusquedaFotos().forEach(function (p) {
          fo.seleccionados[p.id] = true;
        });
      } else if (op === 'sel-limpiar') {
        fo.seleccionados = {};
      }
      pintarFotos();
    });
    r.addEventListener('change', function (ev) {
      var t = ev.target;
      if (t.matches('[data-fotos-edit-archivo]')) {
        var tipo = t.getAttribute('data-fotos-edit-archivo');
        var f = (t.files && t.files[0]) || null;
        if (f && !/^image\//i.test(f.type || '')) {
          notaModalFotos('Debe ser una imagen (JPG, PNG o WebP).', 'error');
          t.value = '';
          return;
        }
        if (f && f.size > MAX_BYTES_FOTO) {
          notaModalFotos('La imagen no debe superar ' + MAX_MB_FOTO + ' MB.', 'error');
          t.value = '';
          return;
        }
        notaModalFotos('', '');
        if (tipo === 'principal') {
          if (EDIT_FOTOS.previewPrincipal) {
            try {
              URL.revokeObjectURL(EDIT_FOTOS.previewPrincipal);
            } catch (e) {
              /* ignore */
            }
            EDIT_FOTOS.previewPrincipal = null;
          }
          EDIT_FOTOS.nuevaPrincipal = f;
        } else {
          var ei = Number(t.getAttribute('data-fotos-edit-idx'));
          if (EDIT_FOTOS.previewExtras[ei]) {
            try {
              URL.revokeObjectURL(EDIT_FOTOS.previewExtras[ei]);
            } catch (e) {
              /* ignore */
            }
            EDIT_FOTOS.previewExtras[ei] = null;
          }
          EDIT_FOTOS.nuevosExtras[ei] = f;
        }
        pintarModalFotos();
        return;
      }
      if (t.matches('[data-fotos-archivo]')) return elegirArchivoFoto(t);
      if (t.matches('[data-fotos-sel]')) {
        var id = t.getAttribute('data-fotos-sel');
        if (t.checked) fo.seleccionados[id] = true;
        else delete fo.seleccionados[id];
        return pintarFotos();
      }
      if (t.matches('[data-fotos-alcance]')) {
        fo.alcance = t.value;
        fo.visibles = PAGE_VISTA;
        nota('fotos', '');
        pintarFotos();
      }
    });
    r.addEventListener('input', function (ev) {
      if (!ev.target.matches('[data-fotos-busqueda]')) return;
      fo.busqueda = ev.target.value;
      fo.visibles = PAGE_VISTA;
      pintarFotos();
    });
  }

  function abrirFotos() {
    pintarFotos();
    if (buscadorFotos) buscadorFotos.pintar();
    if (esAdminActivo()) void cargarVendedoresFotos();
  }

  /* ================= CREAR USUARIO (CrearUsuarioAdmin) ================= */

  var ETIQUETA_TIPO = { vendedor: 'tienda', taller: 'taller', grua: 'grúa' };
  var RATE = { maxIntentos: 12, ventanaMs: 10 * 60 * 1000, bloqueoMs: 3 * 60 * 1000 };

  var cu = estadoCrearInicial();

  function estadoCrearInicial() {
    return {
      lista: [],
      listaCargada: false,
      cargandoLista: false,
      errorLista: '',
      editando: null,
      ocupado: false,
      usuarioTocado: false,
      intentos: [],
      bloqueoHasta: 0,
    };
  }

  function formCrear() {
    return q('crear', '[data-crear-form]');
  }

  function campo(form, nombre) {
    return form ? form.elements.namedItem(nombre) : null;
  }

  function usuarioAccesoDesdeNombre(nombre) {
    var slug = plano(nombre)
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40);
    return slug || 'negocio';
  }

  function permitirIntento() {
    var ahora = Date.now();
    if (cu.bloqueoHasta > ahora) {
      return 'Demasiados intentos. Intenta de nuevo en ' + Math.ceil((cu.bloqueoHasta - ahora) / 1000) + ' s.';
    }
    cu.intentos = cu.intentos.filter(function (t) {
      return ahora - t < RATE.ventanaMs;
    });
    if (cu.intentos.length >= RATE.maxIntentos) {
      cu.bloqueoHasta = ahora + RATE.bloqueoMs;
      cu.intentos = [];
      return 'Demasiados intentos. Intenta de nuevo en ' + Math.ceil(RATE.bloqueoMs / 60000) + ' min.';
    }
    cu.intentos.push(ahora);
    return null;
  }

  function partirTelefono(telefono) {
    var digitos = String(telefono || '').replace(/\D/g, '');
    var codigo = CODIGOS_TELEFONO.slice()
      .sort(function (a, b) {
        return b.length - a.length;
      })
      .find(function (c) {
        return digitos.indexOf(c) === 0;
      });
    if (!codigo) return { codigo: CODIGOS_TELEFONO[0], resto: digitos.slice(0, 7) };
    return { codigo: codigo, resto: digitos.slice(codigo.length, codigo.length + 7) };
  }

  function partirRif(rif) {
    var limpio = String(rif || '').trim().toUpperCase();
    var tipo =
      TIPOS_RIF.find(function (t) {
        return limpio.indexOf(t) === 0;
      }) || TIPOS_RIF[0];
    return { tipo: tipo, numero: limpio.indexOf(tipo) === 0 ? limpio.slice(tipo.length) : limpio };
  }

  function comoLista(v) {
    if (Array.isArray(v)) {
      return v.filter(function (x) {
        return typeof x === 'string';
      });
    }
    if (typeof v === 'string' && v.trim()) return [v.trim()];
    return [];
  }

  function pintarChecksCrear(form, especialidades, tiposGrua) {
    var r = raiz('crear');
    pintarChecks(r.querySelector('[data-crear-chips-especialidad]'), especialidadesDe(campo(form, 'vertical').value), 'especialidad', especialidades);
    pintarChecks(r.querySelector('[data-crear-chips-grua]'), TIPOS_GRUA, 'tipos', tiposGrua);
  }

  function pintarFormCrear() {
    var r = raiz('crear');
    var form = formCrear();
    if (!r || !form) return;
    var tipo = campo(form, 'tipo').value;
    var editando = cu.editando;

    r.querySelector('[data-crear-campo-vertical]').hidden = tipo === 'grua';
    r.querySelector('[data-crear-especialidades]').hidden = tipo !== 'taller';
    r.querySelector('[data-crear-tipos-grua]').hidden = tipo !== 'grua';

    var usuario = campo(form, 'usuario');
    var dominio = r.querySelector('[data-crear-dominio]');
    if (editando) {
      usuario.value = editando.email || '';
      if (dominio) dominio.hidden = true;
    } else {
      if (!cu.usuarioTocado) usuario.value = usuarioAccesoDesdeNombre(campo(form, 'nombre_comercial').value || campo(form, 'nombre').value);
      if (dominio) dominio.hidden = false;
    }

    [].forEach.call(form.elements, function (el) {
      if (el.tagName === 'FIELDSET') return;
      el.disabled = cu.ocupado;
    });
    campo(form, 'tipo').disabled = cu.ocupado || Boolean(editando);
    usuario.disabled = cu.ocupado || Boolean(editando);
    campo(form, 'ciudad').disabled = cu.ocupado || !campo(form, 'estado').value;

    var etiquetaClave = r.querySelector('[data-crear-label-clave]');
    if (etiquetaClave) etiquetaClave.textContent = editando ? 'Nueva clave' : 'Clave';
    campo(form, 'password').placeholder = editando ? 'Vacía si no cambia' : 'Mínimo 6 caracteres';
    campo(form, 'password2').placeholder = editando ? 'Vacía si no cambia' : '';

    var aviso = r.querySelector('[data-crear-editando]');
    if (aviso) {
      aviso.hidden = !editando;
      aviso.textContent = editando
        ? 'Modificando «' + (editando.nombre_comercial || editando.nombre || editando.email) + '» (' + editando.email + ').'
        : '';
    }
    var nuevo = r.querySelector('[data-crear-op="nuevo"]');
    if (nuevo) nuevo.hidden = !editando;
    var enviar = r.querySelector('[data-crear-submit]');
    if (enviar) {
      enviar.textContent = cu.ocupado ? 'Guardando...' : editando ? 'Guardar cambios' : 'Crear ' + ETIQUETA_TIPO[tipo];
    }
  }

  function listaCreadosFiltrada() {
    var buscar = q('crear', '[data-crear-buscar]');
    var t = buscar ? buscar.value.trim().toLowerCase() : '';
    if (!t) return cu.lista;
    return cu.lista.filter(function (f) {
      return [f.nombre, f.nombre_comercial, f.telefono, f.rif, f.email, ETIQUETA_TIPO[f.tipo]]
        .join(' ')
        .toLowerCase()
        .indexOf(t) >= 0;
    });
  }

  function pintarListaCreados() {
    var tbody = q('crear', '[data-crear-tbody]');
    if (!tbody) return;
    if (!esAdminActivo()) {
      tbody.innerHTML = '<tr><td colspan="5">Inicia sesión como administrador para ver los negocios creados.</td></tr>';
      return;
    }
    if (!cu.listaCargada) {
      tbody.innerHTML = '<tr><td colspan="5">' + (cu.cargandoLista ? 'Cargando…' : 'Abre la pestaña para cargar.') + '</td></tr>';
      return;
    }
    if (cu.errorLista) {
      tbody.innerHTML = '<tr><td colspan="5">No se pudo cargar la lista: ' + escapeHtml(cu.errorLista) + '</td></tr>';
      return;
    }
    var lista = listaCreadosFiltrada();
    if (!lista.length) {
      tbody.innerHTML =
        '<tr><td colspan="5">' +
        (cu.lista.length ? 'Ningún negocio coincide con esa búsqueda.' : 'Todavía no hay negocios creados desde esta sección.') +
        '</td></tr>';
      return;
    }
    tbody.innerHTML = lista
      .map(function (f) {
        return (
          '<tr' + (cu.editando && cu.editando.id === f.id ? ' class="extras-fila-sel"' : '') + '>' +
          '<td><strong>' + escapeHtml(f.nombre_comercial || f.nombre || '—') + '</strong></td>' +
          '<td>' + escapeHtml(ETIQUETA_TIPO[f.tipo] || f.tipo || '—') + '</td>' +
          '<td class="nowrap">' + escapeHtml(f.telefono || '—') + '</td>' +
          '<td>' + escapeHtml(f.email || '—') + '</td>' +
          '<td><div class="acciones-auth"><button type="button" data-crear-editar="' + escapeHtml(f.id) + '"' +
          (cu.ocupado ? ' disabled' : '') + '>Modificar</button></div></td>' +
          '</tr>'
        );
      })
      .join('');
  }

  async function cargarListaCreados() {
    if (cu.cargandoLista) return;
    cu.cargandoLista = true;
    pintarListaCreados();
    try {
      var r = await invocarFuncion('admin-negocios-creados', { accion: 'listar' });
      if (r.error || (r.data && r.data.ok === false)) {
        cu.errorLista = r.error || 'Error desconocido.';
        cu.lista = [];
      } else {
        cu.errorLista = '';
        cu.lista = Array.isArray(r.data.filas) ? r.data.filas : [];
      }
      cu.listaCargada = true;
    } finally {
      cu.cargandoLista = false;
      pintarListaCreados();
    }
  }

  function limpiarAlta() {
    var form = formCrear();
    if (!form) return;
    cu.editando = null;
    cu.usuarioTocado = false;
    form.reset();
    campo(form, 'tipo').value = 'vendedor';
    campo(form, 'vertical').value = 'auto';
    campo(form, 'codigo_tel').value = CODIGOS_TELEFONO[0];
    campo(form, 'tipo_rif').value = TIPOS_RIF[0];
    llenarCiudades(campo(form, 'ciudad'), '', '', 'Primero el estado', 'Selecciona la ciudad');
    pintarChecksCrear(form, [], []);
    nota('crear', '');
    pintarFormCrear();
    pintarListaCreados();
  }

  function abrirEdicion(id) {
    var fila = cu.lista.find(function (f) {
      return f.id === id;
    });
    var form = formCrear();
    if (!fila || !form) return;
    var tel = partirTelefono(fila.telefono);
    var rif = partirRif(fila.rif);
    var tipo = fila.tipo === 'taller' || fila.tipo === 'grua' ? fila.tipo : 'vendedor';
    cu.editando = fila;
    cu.usuarioTocado = true;
    campo(form, 'tipo').value = tipo;
    campo(form, 'vertical').value = fila.vertical === 'moto' ? 'moto' : 'auto';
    campo(form, 'nombre').value = fila.nombre || '';
    campo(form, 'nombre_comercial').value = fila.nombre_comercial || '';
    campo(form, 'codigo_tel').value = tel.codigo;
    campo(form, 'resto_tel').value = tel.resto;
    campo(form, 'tipo_rif').value = rif.tipo;
    campo(form, 'numero_rif').value = rif.numero;
    campo(form, 'estado').value = fila.estado || '';
    llenarCiudades(campo(form, 'ciudad'), fila.estado || '', fila.ciudad || '', 'Primero el estado', 'Selecciona la ciudad');
    campo(form, 'latitud').value = fila.latitud == null ? '' : String(fila.latitud);
    campo(form, 'longitud').value = fila.longitud == null ? '' : String(fila.longitud);
    campo(form, 'password').value = '';
    campo(form, 'password2').value = '';
    var idsGrua = TIPOS_GRUA.map(function (t) {
      return t.id;
    });
    pintarChecksCrear(
      form,
      comoLista(fila.especialidad),
      comoLista(fila.tipos).filter(function (t) {
        return idsGrua.indexOf(t) >= 0;
      })
    );
    campo(form, 'servicio_24h').checked = fila.servicio_24h === true;
    campo(form, 'auxilio_vial').checked = fila.auxilio_vial === true;
    nota('crear', '');
    pintarFormCrear();
    pintarListaCreados();
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function leerFormCrear(form) {
    var restoTel = String(campo(form, 'resto_tel').value || '');
    var tipoRif = String(campo(form, 'tipo_rif').value || '');
    var numeroRif = String(campo(form, 'numero_rif').value || '');
    var rif = (tipoRif.trim() + numeroRif.trim()).trim() || null;
    return {
      tipo: campo(form, 'tipo').value,
      vertical: campo(form, 'vertical').value === 'moto' ? 'moto' : 'auto',
      nombre: String(campo(form, 'nombre').value || ''),
      nombre_comercial: String(campo(form, 'nombre_comercial').value || ''),
      restoTel: restoTel,
      telefono: campo(form, 'codigo_tel').value + restoTel.replace(/\D/g, ''),
      rifValido: Boolean(rif && /[a-zA-Z0-9]/.test(rif)),
      rif: rif,
      estado: campo(form, 'estado').value,
      ciudad: campo(form, 'ciudad').value,
      latitud: parseCoordenada(campo(form, 'latitud').value),
      longitud: parseCoordenada(campo(form, 'longitud').value),
      especialidad: marcados(form, 'especialidad'),
      tipos: marcados(form, 'tipos'),
      servicio_24h: campo(form, 'servicio_24h').checked,
      auxilio_vial: campo(form, 'auxilio_vial').checked,
      usuario: String(campo(form, 'usuario').value || '').trim().toLowerCase(),
      password: String(campo(form, 'password').value || ''),
      password2: String(campo(form, 'password2').value || ''),
    };
  }

  function validarCrear(d, edicion) {
    if (!/^\d{7}$/.test(d.restoTel.replace(/\D/g, ''))) return 'Indica el teléfono completo (7 dígitos después del código).';
    if (!d.rifValido) return 'Indica el RIF.';
    var errorDatos = mensajeValidacionDatosNegocio(d);
    if (errorDatos) return errorDatos;
    if (d.tipo === 'taller' && d.especialidad.length === 0) return 'Selecciona al menos una especialidad del taller.';
    if (d.tipo === 'grua' && d.tipos.length === 0) return 'Selecciona al menos un tipo de grúa.';
    if (edicion) {
      if ((d.password || d.password2) && d.password.length < 6) return 'La clave nueva debe tener al menos 6 caracteres.';
    } else if (d.password.length < 6) {
      return 'La clave debe tener al menos 6 caracteres.';
    }
    if (d.password !== d.password2) return 'Las claves no coinciden.';
    if (!edicion && !/^[a-z0-9][a-z0-9._-]{1,46}$/.test(d.usuario)) {
      return 'El usuario debe usar letras, números o guiones, sin espacios.';
    }
    return null;
  }

  function cuerpoNegocio(d) {
    return {
      tipo: d.tipo,
      vertical: d.vertical,
      nombre: d.nombre.trim(),
      nombre_comercial: d.nombre_comercial.trim(),
      telefono: d.telefono,
      rif: d.rif,
      estado: d.estado,
      ciudad: d.ciudad,
      latitud: d.latitud,
      longitud: d.longitud,
      especialidad: d.especialidad,
      tipos: d.tipos,
      servicio_24h: d.servicio_24h,
      auxilio_vial: d.auxilio_vial,
    };
  }

  async function enviarCrear(ev) {
    ev.preventDefault();
    var form = formCrear();
    if (!form || cu.ocupado) return;
    nota('crear', '');
    var editando = cu.editando;
    var d = leerFormCrear(form);
    var error = validarCrear(d, Boolean(editando));
    if (!error && !editando) error = permitirIntento();
    if (error) return nota('crear', error, 'error');

    var cuerpo = cuerpoNegocio(d);
    var funcion;
    if (editando) {
      funcion = 'admin-negocios-creados';
      cuerpo.accion = 'actualizar';
      cuerpo.userId = editando.user_id;
      cuerpo.negocioId = editando.id;
      cuerpo.password = d.password;
    } else {
      funcion = 'admin-crear-negocio';
      cuerpo.usuario = d.usuario;
      cuerpo.password = d.password;
    }

    cu.ocupado = true;
    pintarFormCrear();
    pintarListaCreados();
    var r;
    try {
      r = await invocarFuncion(funcion, cuerpo);
    } finally {
      cu.ocupado = false;
      pintarFormCrear();
    }
    var data = r.data || {};
    if (r.error || data.ok === false || (!editando && !data.email)) {
      nota('crear', r.error || data.error || 'No se pudo completar la acción.', 'error');
      pintarListaCreados();
      return;
    }
    campo(form, 'password').value = '';
    campo(form, 'password2').value = '';
    var nombre = data.nombre || d.nombre_comercial || d.nombre;
    if (editando) {
      nota('crear', 'Listo. ' + nombre + ' quedó actualizado.' + (d.password ? ' La clave también cambió.' : ''), 'ok');
    } else {
      nota(
        'crear',
        'Listo. ' + nombre + ' ya está en la página. Usuario: ' + data.email + '. Clave: ' + d.password +
          '. Entrégale esos datos. Cuando tengan su correo, lo cambian en el perfil.',
        'ok'
      );
    }
    refrescarKpis();
    void cargarListaCreados();
  }

  function initCrear() {
    var r = raiz('crear');
    var form = formCrear();
    if (!r || !form || r.dataset.extrasListo) return;
    r.dataset.extrasListo = '1';
    campo(form, 'codigo_tel').innerHTML = opciones(CODIGOS_TELEFONO);
    campo(form, 'tipo_rif').innerHTML = opciones(TIPOS_RIF);
    campo(form, 'estado').innerHTML = opciones(ESTADOS_VENEZUELA, 'Selecciona el estado');
    campo(form, 'usuario').maxLength = 48;
    var dominio = r.querySelector('[data-crear-dominio]');
    if (dominio) dominio.textContent = '@' + DOMINIO_ACCESO_INTERNO;
    limpiarAlta();

    form.addEventListener('submit', enviarCrear);
    form.addEventListener('change', function (ev) {
      var t = ev.target;
      if (t.name === 'tipo' || t.name === 'vertical') {
        pintarChecksCrear(form, [], t.name === 'vertical' ? marcados(form, 'tipos') : []);
        pintarFormCrear();
      } else if (t.name === 'estado') {
        llenarCiudades(campo(form, 'ciudad'), t.value, '', 'Primero el estado', 'Selecciona la ciudad');
        pintarFormCrear();
      }
    });
    form.addEventListener('input', function (ev) {
      var t = ev.target;
      if (t.name === 'resto_tel') {
        t.value = t.value.replace(/\D/g, '').slice(0, 7);
      } else if (t.name === 'usuario') {
        cu.usuarioTocado = true;
        t.value = t.value.toLowerCase().replace(/[^a-z0-9._-]/g, '');
      } else if ((t.name === 'nombre' || t.name === 'nombre_comercial') && !cu.usuarioTocado && !cu.editando) {
        pintarFormCrear();
      }
    });
    r.addEventListener('click', function (ev) {
      var editar = ev.target.closest('[data-crear-editar]');
      if (editar && !editar.disabled) return abrirEdicion(editar.getAttribute('data-crear-editar'));
      var b = ev.target.closest('[data-crear-op]');
      if (!b || b.disabled) return;
      var op = b.getAttribute('data-crear-op');
      if (op === 'nuevo') return limpiarAlta();
      if (op === 'recargar') {
        if (!esAdminActivo()) return pintarListaCreados();
        return void cargarListaCreados();
      }
      if (op === 'gps') {
        return usarGps(form, function (texto, tipo) {
          nota('crear', texto, tipo);
        });
      }
    });
    var buscar = r.querySelector('[data-crear-buscar]');
    if (buscar) buscar.addEventListener('input', pintarListaCreados);
  }

  function usarGps(form, avisar) {
    if (!navigator.geolocation) return avisar('Este navegador no permite leer la ubicación.', 'error');
    avisar('Leyendo la ubicación del dispositivo…');
    navigator.geolocation.getCurrentPosition(
      function (pos) {
        campo(form, 'latitud').value = pos.coords.latitude.toFixed(6);
        campo(form, 'longitud').value = pos.coords.longitude.toFixed(6);
        avisar('');
      },
      function () {
        avisar('No se pudo leer la ubicación. Escribe la latitud y la longitud a mano.', 'error');
      },
      { enableHighAccuracy: true, timeout: 15000 }
    );
  }

  function abrirCrear() {
    pintarFormCrear();
    if (!esAdminActivo()) return pintarListaCreados();
    if (!cu.listaCargada) void cargarListaCreados();
    else pintarListaCreados();
  }

  /* ================= DIRECTORIO (DirectorioTalleresGruasAdmin + directorioTalleresGruas.ts) ================= */

  var MAX_FILAS_DIRECTORIO = 1000;
  var COLUMNAS_TALLER = ['nombre', 'especialidad', 'vertical', 'estado', 'ciudad', 'direccion', 'latitud', 'longitud', 'telefono', 'telefono_2', 'telefono_3', 'telefono_4'];
  var COLUMNAS_GRUA = ['nombre', 'tipos', 'servicio_24h', 'auxilio_vial', 'estado', 'ciudad', 'direccion', 'latitud', 'longitud', 'telefono', 'telefono_2', 'telefono_3', 'telefono_4'];

  var di = estadoDirectorioInicial();

  function estadoDirectorioInicial() {
    return { tipo: 'taller', lote: [], errores: [], archivoNombre: '', ocupado: false };
  }

  function textoCelda(v) {
    if (v == null) return '';
    if (typeof v === 'number' && Number.isFinite(v)) {
      if (Number.isInteger(v)) return String(v);
      return String(Math.round(v * 1000000) / 1000000);
    }
    if (typeof v === 'string') return v.trim();
    return '';
  }

  function encabezados(fila) {
    var mapa = {};
    (fila || []).forEach(function (celda, i) {
      var clave = plano(textoCelda(celda)).replace(/\s+/g, '_');
      if (clave) mapa[clave] = i;
    });
    return mapa;
  }

  function leerCelda(fila, mapa, columna) {
    var i = mapa[columna];
    if (i == null) return '';
    return textoCelda(fila[i]);
  }

  function telefonoDirectorio(raw) {
    var d = String(raw || '').replace(/\D/g, '');
    if (!d || d.length < 10 || d.length > 11) return null;
    return d;
  }

  function siNo(raw) {
    var v = plano(raw);
    return v === 'si' || v === '1' || v === 'true' || v === 'x' || v === 'yes';
  }

  function estadoCanonico(raw) {
    var b = plano(raw);
    return ESTADOS_VENEZUELA.find(function (e) {
      return plano(e) === b;
    }) || null;
  }

  function ciudadCanonica(estado, raw) {
    var b = plano(raw);
    return ciudadesDe(estado).find(function (c) {
      return plano(c) === b;
    }) || null;
  }

  function coordenadaRango(raw, minimo, maximo) {
    var s = String(raw || '').replace(',', '.');
    if (!s.trim()) return null;
    var n = Number(s);
    if (!Number.isFinite(n) || n < minimo || n > maximo) return null;
    return n;
  }

  function puntoVenezuela(lat, lng) {
    return lat >= 0.5 && lat <= 16 && lng >= -73.5 && lng <= -59.5;
  }

  function leerUbicacion(cruda, mapa, numero) {
    var estado = estadoCanonico(leerCelda(cruda, mapa, 'estado'));
    if (!estado) return { error: 'Fila ' + numero + ': el estado no coincide con la lista de Venezuela.' };
    var ciudad = ciudadCanonica(estado, leerCelda(cruda, mapa, 'ciudad'));
    if (!ciudad) return { error: 'Fila ' + numero + ': la ciudad no está en ' + estado + '.' };
    var direccion = leerCelda(cruda, mapa, 'direccion');
    if (!direccion) return { error: 'Fila ' + numero + ': falta la dirección.' };
    var latitud = coordenadaRango(leerCelda(cruda, mapa, 'latitud'), -90, 90);
    var longitud = coordenadaRango(leerCelda(cruda, mapa, 'longitud'), -180, 180);
    if (latitud == null || longitud == null || !puntoVenezuela(latitud, longitud)) {
      return { error: 'Fila ' + numero + ': la latitud o la longitud no cae en Venezuela.' };
    }
    return { ubicacion: { estado: estado, ciudad: ciudad, direccion: direccion, latitud: latitud, longitud: longitud } };
  }

  function leerTelefonos(cruda, mapa, numero) {
    var principal = telefonoDirectorio(leerCelda(cruda, mapa, 'telefono'));
    if (!principal) return { error: 'Fila ' + numero + ': el teléfono debe tener 10 u 11 dígitos.' };
    var extras = [];
    for (var i = 2; i <= 4; i += 1) {
      var raw = leerCelda(cruda, mapa, 'telefono_' + i);
      if (!raw) {
        extras.push(null);
        continue;
      }
      var tel = telefonoDirectorio(raw);
      if (!tel) return { error: 'Fila ' + numero + ': un teléfono adicional no tiene 10 u 11 dígitos.' };
      extras.push(tel);
    }
    return { telefonos: { telefono: principal, telefono_2: extras[0], telefono_3: extras[1], telefono_4: extras[2] } };
  }

  function unicos(lista) {
    return lista.filter(function (x, i) {
      return lista.indexOf(x) === i;
    });
  }

  function partes(raw) {
    return String(raw || '')
      .split(/[;,]/)
      .map(function (p) {
        return p.trim();
      })
      .filter(Boolean);
  }

  function leerTaller(cruda, mapa, numero) {
    var nombre = leerCelda(cruda, mapa, 'nombre');
    if (!nombre) return { error: 'Fila ' + numero + ': falta el nombre.' };
    var verticalRaw = plano(leerCelda(cruda, mapa, 'vertical'));
    if (verticalRaw && verticalRaw !== 'auto' && verticalRaw !== 'moto') {
      return { error: 'Fila ' + numero + ': vertical debe ser auto o moto.' };
    }
    var vertical = verticalRaw === 'moto' ? 'moto' : 'auto';
    var catalogo = especialidadesDe(vertical);
    var especialidad = partes(leerCelda(cruda, mapa, 'especialidad')).map(function (p) {
      return catalogo.find(function (o) {
        return plano(o) === plano(p);
      }) || '';
    });
    if (especialidad.length === 0 || especialidad.some(function (p) { return !p; })) {
      return { error: 'Fila ' + numero + ': la especialidad no coincide con las de la app.' };
    }
    var ubic = leerUbicacion(cruda, mapa, numero);
    if (ubic.error) return ubic;
    var tels = leerTelefonos(cruda, mapa, numero);
    if (tels.error) return tels;
    return {
      fila: Object.assign(
        { nombre: nombre, nombre_comercial: nombre, especialidad: unicos(especialidad), vertical: vertical },
        ubic.ubicacion,
        tels.telefonos
      ),
    };
  }

  function leerGrua(cruda, mapa, numero) {
    var nombre = leerCelda(cruda, mapa, 'nombre');
    if (!nombre) return { error: 'Fila ' + numero + ': falta el nombre.' };
    var tipos = partes(leerCelda(cruda, mapa, 'tipos')).map(function (p) {
      var b = plano(p);
      var t = TIPOS_GRUA.find(function (o) {
        return o.id === b || plano(o.nombre) === b;
      });
      return t ? t.id : '';
    });
    if (tipos.length === 0 || tipos.some(function (p) { return !p; })) {
      return { error: 'Fila ' + numero + ': el tipo de grúa no coincide (plataforma, tiro_gancho, motos, pesada).' };
    }
    var ubic = leerUbicacion(cruda, mapa, numero);
    if (ubic.error) return ubic;
    var tels = leerTelefonos(cruda, mapa, numero);
    if (tels.error) return tels;
    return {
      fila: Object.assign(
        {
          nombre: nombre,
          nombre_comercial: nombre,
          tipos: unicos(tipos),
          servicio_24h: siNo(leerCelda(cruda, mapa, 'servicio_24h')),
          auxilio_vial: siNo(leerCelda(cruda, mapa, 'auxilio_vial')),
        },
        ubic.ubicacion,
        tels.telefonos
      ),
    };
  }

  /** Igual que leerExcelDirectorio, a partir de la matriz (fila 0 = encabezados). */
  function leerMatrizDirectorio(matriz, tipo) {
    if (!matriz || matriz.length < 2) return { filas: [], errores: ['El archivo no tiene filas.'] };
    var mapa = encabezados(matriz[0]);
    var requeridas =
      tipo === 'taller'
        ? ['nombre', 'especialidad', 'estado', 'ciudad', 'direccion', 'latitud', 'longitud', 'telefono']
        : ['nombre', 'tipos', 'estado', 'ciudad', 'direccion', 'latitud', 'longitud', 'telefono'];
    var faltan = requeridas.filter(function (c) {
      return mapa[c] == null;
    });
    if (faltan.length) return { filas: [], errores: ['Faltan columnas: ' + faltan.join(', ') + '.'] };

    var filas = [];
    var errores = [];
    var vistas = {};
    var conDatos = 0;
    for (var i = 1; i < matriz.length; i += 1) {
      var cruda = matriz[i] || [];
      if (!cruda.some(function (c) { return textoCelda(c) !== ''; })) continue;
      conDatos += 1;
      if (conDatos > MAX_FILAS_DIRECTORIO) {
        errores.push('Hay más de ' + MAX_FILAS_DIRECTORIO + ' filas. Parte el estado en lotes de ' + MAX_FILAS_DIRECTORIO + '.');
        break;
      }
      var r = tipo === 'taller' ? leerTaller(cruda, mapa, i + 1) : leerGrua(cruda, mapa, i + 1);
      if (r.error) {
        errores.push(r.error);
        continue;
      }
      var clave = plano(r.fila.nombre) + '|' + plano(r.fila.estado) + '|' + r.fila.telefono;
      if (vistas[clave]) {
        errores.push('Fila ' + (i + 1) + ': está repetida en el archivo (' + r.fila.nombre + ').');
        continue;
      }
      vistas[clave] = true;
      filas.push(r.fila);
    }
    if (conDatos === 0) errores.push('El archivo no tiene filas.');
    return { filas: filas, errores: errores };
  }

  function xlsx() {
    return global.XLSX || null;
  }

  function descargarPlantilla() {
    var X = xlsx();
    if (!X) return notaEn(q('directorio', '[data-dir-nota="archivo"]'), 'No se cargó la librería de Excel (vendor/xlsx.full.min.js).', 'error');
    var columnas = di.tipo === 'taller' ? COLUMNAS_TALLER : COLUMNAS_GRUA;
    var ejemplo =
      di.tipo === 'taller'
        ? ['Taller El Ejemplo', 'Mecánica Ligera; Frenos', 'auto', 'Distrito Capital', 'Caracas', 'Av. Ejemplo, Caracas', '10.4806', '-66.9036', '02125550100', '', '', '']
        : ['Grúa El Ejemplo', 'plataforma', 'si', 'si', 'Distrito Capital', 'Caracas', 'Av. Ejemplo, Caracas', '10.4806', '-66.9036', '04145550100', '', '', ''];
    var libro = X.utils.book_new();
    X.utils.book_append_sheet(libro, X.utils.aoa_to_sheet([columnas, ejemplo]), 'Data');
    X.writeFile(libro, di.tipo === 'taller' ? 'plantilla-talleres.xlsx' : 'plantilla-gruas.xlsx');
  }

  function formDir() {
    return q('directorio', '[data-dir-form]');
  }

  function notaDir(origen, texto, tipo) {
    notaEn(q('directorio', '[data-dir-nota="' + origen + '"]'), texto, tipo);
  }

  function limpiarManualDir() {
    var form = formDir();
    if (!form) return;
    var vertical = campo(form, 'vertical').value;
    form.reset();
    campo(form, 'vertical').value = vertical;
    llenarCiudades(campo(form, 'ciudad'), '', '', 'Selecciona', 'Selecciona');
    pintarChecksDir();
  }

  function limpiarArchivoDir() {
    di.lote = [];
    di.errores = [];
    di.archivoNombre = '';
    var input = q('directorio', '[data-dir-archivo]');
    if (input) input.value = '';
  }

  function pintarChecksDir() {
    var form = formDir();
    var r = raiz('directorio');
    if (!form || !r) return;
    pintarChecks(r.querySelector('[data-dir-chips-especialidad]'), especialidadesDe(campo(form, 'vertical').value), 'especialidad', []);
    pintarChecks(r.querySelector('[data-dir-chips-grua]'), TIPOS_GRUA, 'tipos', []);
  }

  function pintarDirectorio() {
    var r = raiz('directorio');
    var form = formDir();
    if (!r || !form) return;
    var taller = di.tipo === 'taller';
    r.querySelectorAll('[data-dir-tipo]').forEach(function (b) {
      var activo = b.getAttribute('data-dir-tipo') === di.tipo;
      b.classList.toggle('activo', activo);
      b.setAttribute('aria-pressed', activo ? 'true' : 'false');
      b.disabled = di.ocupado;
    });
    r.querySelector('[data-dir-campo-vertical]').hidden = !taller;
    r.querySelector('[data-dir-especialidades]').hidden = !taller;
    r.querySelector('[data-dir-tipos]').hidden = taller;
    [].forEach.call(form.elements, function (el) {
      if (el.tagName === 'FIELDSET') return;
      el.disabled = di.ocupado;
    });
    campo(form, 'ciudad').disabled = di.ocupado || !campo(form, 'estado').value;
    var crear = r.querySelector('[data-dir-crear]');
    if (crear) crear.textContent = di.ocupado ? 'Guardando…' : 'Crear ficha';

    var columnas = r.querySelector('[data-dir-columnas]');
    if (columnas) {
      columnas.textContent = taller
        ? 'Columnas: nombre, especialidad, vertical, estado, ciudad, direccion, latitud, longitud, telefono. La especialidad se separa con punto y coma y tiene que ser una de la app.'
        : 'Columnas: nombre, tipos, servicio_24h, auxilio_vial, estado, ciudad, direccion, latitud, longitud, telefono. Los tipos se separan con punto y coma: plataforma, tiro_gancho, motos, pesada.';
    }
    r.querySelectorAll('[data-dir-op]').forEach(function (b) {
      b.disabled = di.ocupado;
    });
    var subir = r.querySelector('[data-dir-op="subir"]');
    if (subir) {
      subir.disabled = di.ocupado || di.lote.length === 0 || di.errores.length > 0;
      subir.textContent = di.ocupado ? 'Subiendo…' : 'Subir lote';
    }
    var resumen = r.querySelector('[data-dir-resumen]');
    if (resumen) {
      resumen.hidden = !di.archivoNombre;
      resumen.textContent = di.archivoNombre
        ? di.archivoNombre + ': ' + di.lote.length + ' listas para subir' +
          (di.errores.length ? ', ' + di.errores.length + ' con error' : '') + '.'
        : '';
    }
    var cajaErr = r.querySelector('[data-dir-errores]');
    if (cajaErr) {
      cajaErr.hidden = di.errores.length === 0;
      cajaErr.querySelector('ul').innerHTML = di.errores
        .slice(0, 12)
        .map(function (e) {
          return '<li>' + escapeHtml(e) + '</li>';
        })
        .join('') + (di.errores.length > 12 ? '<li>… y ' + (di.errores.length - 12) + ' más.</li>' : '');
    }
  }

  async function publicarDirectorio(filas, origen) {
    di.ocupado = true;
    notaDir('manual', '');
    notaDir('archivo', '');
    pintarDirectorio();
    var funcion = di.tipo === 'taller' ? 'admin_cargar_directorio_talleres' : 'admin_cargar_directorio_gruas';
    var r;
    try {
      r = await rpc(funcion, { p_filas: filas });
    } finally {
      di.ocupado = false;
    }
    if (r.error) {
      notaDir(
        origen,
        r.error.message || 'No se pudo guardar. Si la función no existe, hay que correr el SQL del directorio en Supabase.',
        'error'
      );
      pintarDirectorio();
      return;
    }
    var resp = r.data && typeof r.data === 'object' ? r.data : {};
    var insertados = resp.insertados || 0;
    var omitidos = resp.omitidos || 0;
    var duplicados = (Array.isArray(resp.duplicados) ? resp.duplicados : []).slice(0, 8);
    notaDir(
      origen,
      'Quedaron ' + insertados + ' en el directorio.' +
        (omitidos ? ' ' + omitidos + ' ya estaban y no se repitieron.' : '') +
        (duplicados.length ? ' ' + duplicados.join(', ') + '.' : ''),
      'ok'
    );
    if (insertados > 0) refrescarKpis();
    if (origen === 'manual') limpiarManualDir();
    else limpiarArchivoDir();
    pintarDirectorio();
  }

  function guardarManualDir(ev) {
    ev.preventDefault();
    var form = formDir();
    if (!form || di.ocupado) return;
    notaDir('manual', '');
    var v = function (n) {
      return String(campo(form, n).value || '');
    };
    var matriz =
      di.tipo === 'taller'
        ? [
            COLUMNAS_TALLER,
            [v('nombre'), marcados(form, 'especialidad').join('; '), v('vertical'), v('estado'), v('ciudad'), v('direccion'),
              v('latitud'), v('longitud'), v('telefono'), v('telefono_2'), v('telefono_3'), v('telefono_4')],
          ]
        : [
            COLUMNAS_GRUA,
            [v('nombre'), marcados(form, 'tipos').join('; '), campo(form, 'servicio_24h').checked ? 'si' : 'no',
              campo(form, 'auxilio_vial').checked ? 'si' : 'no', v('estado'), v('ciudad'), v('direccion'),
              v('latitud'), v('longitud'), v('telefono'), v('telefono_2'), v('telefono_3'), v('telefono_4')],
          ];
    var leido = leerMatrizDirectorio(matriz, di.tipo);
    if (leido.errores.length || leido.filas.length !== 1) {
      return notaDir('manual', (leido.errores[0] || 'Revisa los datos.').replace(/^Fila 2: (.)/, function (m, c) {
        return c.toUpperCase();
      }), 'error');
    }
    void publicarDirectorio(leido.filas, 'manual');
  }

  async function elegirExcelDir(archivo) {
    limpiarArchivoDir();
    notaDir('archivo', '');
    notaDir('manual', '');
    if (!archivo) return pintarDirectorio();
    di.archivoNombre = archivo.name;
    var X = xlsx();
    if (!X) {
      di.errores = ['No se cargó la librería de Excel (vendor/xlsx.full.min.js).'];
      return pintarDirectorio();
    }
    try {
      var buffer = await archivo.arrayBuffer();
      var libro = X.read(buffer, { type: 'array' });
      var hoja = libro.SheetNames[0];
      if (!hoja) {
        di.errores = ['El archivo no tiene hojas.'];
      } else {
        var matriz = X.utils.sheet_to_json(libro.Sheets[hoja], { header: 1, defval: '' });
        var leido = leerMatrizDirectorio(matriz, di.tipo);
        di.lote = leido.filas;
        di.errores = leido.errores;
      }
    } catch (e) {
      di.lote = [];
      di.errores = ['No se pudo leer el archivo: ' + mensajeError(e, 'formato no válido') + '.'];
    }
    pintarDirectorio();
  }

  function cambiarTipoDir(tipo) {
    if (di.ocupado || tipo === di.tipo) return;
    di.tipo = tipo;
    pintarChecksDir();
    limpiarArchivoDir();
    notaDir('manual', '');
    notaDir('archivo', '');
    pintarDirectorio();
  }

  function initDirectorio() {
    var r = raiz('directorio');
    var form = formDir();
    if (!r || !form || r.dataset.extrasListo) return;
    r.dataset.extrasListo = '1';
    campo(form, 'estado').innerHTML = opciones(ESTADOS_VENEZUELA, 'Selecciona');
    llenarCiudades(campo(form, 'ciudad'), '', '', 'Selecciona', 'Selecciona');
    pintarChecksDir();
    form.addEventListener('submit', guardarManualDir);
    form.addEventListener('change', function (ev) {
      var t = ev.target;
      if (t.name === 'estado') {
        llenarCiudades(campo(form, 'ciudad'), t.value, '', 'Selecciona', 'Selecciona');
        pintarDirectorio();
      } else if (t.name === 'vertical') {
        pintarChecksDir();
      }
    });
    var input = r.querySelector('[data-dir-archivo]');
    if (input) {
      input.addEventListener('change', function () {
        void elegirExcelDir((input.files && input.files[0]) || null);
      });
    }
    r.addEventListener('click', function (ev) {
      var t = ev.target.closest('[data-dir-tipo]');
      if (t) return cambiarTipoDir(t.getAttribute('data-dir-tipo'));
      var b = ev.target.closest('[data-dir-op]');
      if (!b || b.disabled) return;
      var op = b.getAttribute('data-dir-op');
      if (op === 'plantilla') return descargarPlantilla();
      if (op === 'elegir' && input) {
        input.value = '';
        return input.click();
      }
      if (op === 'subir' && di.lote.length && !di.errores.length) return void publicarDirectorio(di.lote, 'archivo');
      if (op === 'gps') {
        return usarGps(form, function (texto, tipo) {
          notaDir('manual', texto, tipo);
        });
      }
    });
    pintarDirectorio();
  }

  function abrirDirectorio() {
    pintarDirectorio();
  }

  /* ---------- Enrutado ---------- */

  var ABRIR = { fotos: abrirFotos, crear: abrirCrear, directorio: abrirDirectorio };

  function init() {
    initFotos();
    initCrear();
    initDirectorio();
  }

  function abrir(tab) {
    if (!ABRIR[tab] || !raiz(tab)) return;
    init();
    ABRIR[tab]();
  }

  /** Tras login/logout: vacía datos y formularios, y recarga la pestaña visible si es de este módulo. */
  function reiniciar() {
    fo.peticion += 1;
    fo = Object.assign(estadoFotosInicial(), { peticion: fo.peticion });
    var buscar = q('fotos', '[data-fotos-busqueda]');
    if (buscar) buscar.value = '';
    var alcance = q('fotos', '[data-fotos-alcance]');
    if (alcance) alcance.value = 'sin_foto';
    limpiarArchivosFotos();
    nota('fotos', '');
    if (buscadorFotos) buscadorFotos.pintar();

    cu = estadoCrearInicial();
    var buscarCreados = q('crear', '[data-crear-buscar]');
    if (buscarCreados) buscarCreados.value = '';
    limpiarAlta();

    di = estadoDirectorioInicial();
    pintarChecksDir();
    limpiarManualDir();
    limpiarArchivoDir();
    notaDir('manual', '');
    notaDir('archivo', '');

    SECCIONES.forEach(function (key) {
      var r = raiz(key);
      if (!r) return;
      if (!r.hidden) abrir(key);
      else if (key === 'fotos') pintarFotos();
      else if (key === 'crear') pintarListaCreados();
      else pintarDirectorio();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  global.GeomotorPanelAdminExtras = {
    abrir: abrir,
    reiniciar: reiniciar,
    secciones: SECCIONES.slice(),
  };
})(typeof window !== 'undefined' ? window : globalThis);

/**
 * Catalogo real (vista productos_publicos) para el listado de piezas de la maqueta.
 * Requiere maqueta/env.local.js (node scripts/gen-maqueta-env.mjs).
 */
(function (global) {
  var PAGE = 24;
  var SELECT =
    'id,nombre,descripcion,comentarios,precio_usd,moneda,marca,modelo,anio,imagen_url,imagenes_extra,disponibilidad_aviso,es_oferta,tiendas';

  var ALIAS_CATEGORIA = {
    'Cauchos y rines': ['Cauchos y rines', 'Cauchos'],
  };

  function categoriasEquivalentes(categoria) {
    return ALIAS_CATEGORIA[categoria] || [categoria];
  }

  function esMonedaBolivar(m) {
    if (m == null) return true;
    var t = String(m)
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    if (!t) return true;
    if (t === 'bs' || t === 'ves' || t === 'bsf') return true;
    if (t.startsWith('bs') && t.length <= 8) return true;
    if (t.includes('bolivar')) return true;
    return false;
  }

  function formatearPrecio(precio) {
    if (precio == null || !Number.isFinite(Number(precio))) return '';
    var n = Number(precio);
    return n.toLocaleString(undefined, {
      minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
      maximumFractionDigits: 2,
    });
  }

  function etiquetaDisponibilidad(v) {
    if (v === 'unica') return 'Unica disponible';
    if (v === 'pocas') return 'Pocas unidades';
    if (v === 'muchas') return 'Disponible';
    return null;
  }

  function normalizarTienda(raw) {
    if (!raw) return null;
    var t = Array.isArray(raw) ? raw[0] : raw;
    if (!t || typeof t !== 'object') return null;
    return t;
  }

  function fotosProducto(row, fotoFallback) {
    var fotos = [];
    if (row.imagen_url) fotos.push(row.imagen_url);
    if (Array.isArray(row.imagenes_extra)) {
      for (var i = 0; i < row.imagenes_extra.length; i++) {
        var u = row.imagenes_extra[i];
        if (u && fotos.indexOf(u) < 0) fotos.push(u);
      }
    }
    if (!fotos.length && fotoFallback) fotos.push(fotoFallback);
    return fotos;
  }

  function mapFila(row, fotoFallback, verticalOpt) {
    var fotos = fotosProducto(row, fotoFallback);
    var vertical =
      verticalOpt === 'moto' || row.vertical === 'moto' ? 'moto' : 'auto';
    var avisos = [];
    var stock = etiquetaDisponibilidad(row.disponibilidad_aviso);
    if (stock) avisos.push(stock);
    else avisos.push('Disponible');
    if (row.es_oferta) avisos.push('Oferta');

    var partes = [];
    if (row.marca != null && String(row.marca).trim() !== '') partes.push(row.marca);
    if (row.modelo != null && String(row.modelo).trim() !== '') partes.push(row.modelo);
    if (row.anio != null && String(row.anio).trim() !== '') partes.push(row.anio);
    var vehiculo = partes.length ? partes.join(' · ') : 'Consulta con el vendedor';

    var moneda = esMonedaBolivar(row.moneda) ? 'Bs' : 'USD';
    var precioNum = formatearPrecio(row.precio_usd);
    var precio = precioNum ? moneda + ' ' + precioNum : moneda;

    var tienda = normalizarTienda(row.tiendas);
    var nombreContacto =
      (tienda && (tienda.nombre_comercial || tienda.nombre)) || 'Vendedor';
    var rif =
      (tienda && tienda.rif != null && String(tienda.rif).trim() !== '')
        ? String(tienda.rif).trim()
        : '';
    var direccion = '';
    if (tienda) {
      var partesDir = [];
      if (tienda.direccion && String(tienda.direccion).trim()) partesDir.push(String(tienda.direccion).trim());
      else {
        if (tienda.ciudad && String(tienda.ciudad).trim()) partesDir.push(String(tienda.ciudad).trim());
        if (tienda.estado && String(tienda.estado).trim()) partesDir.push(String(tienda.estado).trim());
      }
      direccion = partesDir.join(', ');
    }
    function telCampo(obj, key) {
      return obj && obj[key] != null && String(obj[key]).trim() !== ''
        ? String(obj[key]).trim()
        : '';
    }
    var telefono = telCampo(tienda, 'telefono');
    var telefono2 = telCampo(tienda, 'telefono_2');
    var telefono3 = telCampo(tienda, 'telefono_3');
    var telefono4 = telCampo(tienda, 'telefono_4');
    var lat =
      tienda && tienda.latitud != null && Number.isFinite(Number(tienda.latitud))
        ? Number(tienda.latitud)
        : null;
    var lng =
      tienda && tienda.longitud != null && Number.isFinite(Number(tienda.longitud))
        ? Number(tienda.longitud)
        : null;
    var metodosPago = Array.isArray(tienda && tienda.metodos_pago) ? tienda.metodos_pago : [];

    var detalle =
      (row.descripcion && String(row.descripcion).trim()) ||
      (row.comentarios && String(row.comentarios).trim()) ||
      'Confirma la disponibilidad del articulo por WhatsApp. La venta la cierras directo con la tienda.';

    return {
      id: row.id,
      vertical: vertical,
      nombre: row.nombre || 'Producto',
      vehiculo: vehiculo,
      detalle: detalle,
      precio: precio,
      avisos: avisos,
      oferta: !!row.es_oferta,
      foto: fotos[0] || fotoFallback || '',
      fotos: fotos,
      nombreContacto: nombreContacto,
      rif: rif,
      direccion: direccion,
      telefono: telefono,
      telefono_2: telefono2,
      telefono_3: telefono3,
      telefono_4: telefono4,
      lat: lat,
      lng: lng,
      metodosPago: metodosPago,
    };
  }

  function inFilter(valores) {
    return (
      'in.(' +
      valores
        .map(function (v) {
          return '"' + String(v).replace(/"/g, '') + '"';
        })
        .join(',') +
      ')'
    );
  }

  function parseTotalRange(res) {
    var cr = res.headers.get('content-range') || '';
    var m = /\/(\d+|\*)/.exec(cr);
    if (m && m[1] !== '*') return Number(m[1]);
    return null;
  }

  function quoteIlike(v) {
    return '%' + String(v).replace(/[%_]/g, '') + '%';
  }

  /** Misma lógica que producción / guía: AND de términos sobre nombre (ILIKE + plural + tildes). */
  function aplicarTerminosNombre(params, texto) {
    var BC = global.BusquedaCanon;
    var terminos =
      BC && BC.terminosBusquedaProducto ? BC.terminosBusquedaProducto(texto) : [];
    if (!terminos.length) return;
    terminos.forEach(function (termino) {
      var formas = BC && BC.variantesFormaPalabra ? BC.variantesFormaPalabra(termino) : [termino];
      var base = formas.length ? formas : [termino];
      var partes = [];
      var vistos = {};
      base.forEach(function (forma) {
        var vars =
          BC && BC.variantesAcentoParaIlike ? BC.variantesAcentoParaIlike(forma) : [forma];
        vars.forEach(function (variante) {
          var pat = 'nombre.ilike.' + quoteIlike(variante);
          if (vistos[pat]) return;
          vistos[pat] = true;
          partes.push(pat);
        });
      });
      if (partes.length) params.append('or', '(' + partes.join(',') + ')');
    });
  }

  function textoCodigoEnBusqueda(texto) {
    var BC = global.BusquedaCanon;
    var terminos =
      BC && BC.terminosBusquedaProducto ? BC.terminosBusquedaProducto(texto) : [];
    var codigos = terminos.filter(function (t) {
      if (!/\d/.test(t) || /^\d{4}$/.test(t)) return false;
      return /[a-z]/i.test(t) || /[-/]/.test(t);
    });
    if (!codigos.length || codigos.length === terminos.length) return null;
    return codigos.join(' ');
  }

  async function fetchProductosPublicos(params, offset, limit, conTotal) {
    var cfg = global.GEOMOTOR_SUPABASE;
    if (!cfg || !cfg.url || !cfg.anonKey) {
      return {
        ok: false,
        error:
          'Falta maqueta/env.local.js. En la raiz del proyecto ejecuta: npm run maqueta:env',
        filas: [],
        total: null,
        hayMas: false,
      };
    }
    var base = String(cfg.url).replace(/\/$/, '');
    var url = base + '/rest/v1/productos_publicos?' + params.toString();
    var headers = {
      apikey: cfg.anonKey,
      Authorization: 'Bearer ' + cfg.anonKey,
      Accept: 'application/json',
      Range: offset + '-' + (offset + limit),
    };
    if (conTotal) headers.Prefer = 'count=exact';
    var res;
    try {
      res = await fetch(url, { headers: headers });
    } catch (e) {
      return {
        ok: false,
        error: 'No se pudo conectar con Supabase. Revisa la red o la URL del proyecto.',
        filas: [],
        total: null,
        hayMas: false,
      };
    }
    if (!res.ok) {
      var cuerpo = await res.text().catch(function () {
        return '';
      });
      return {
        ok: false,
        error: 'Error del catalogo (' + res.status + '). ' + cuerpo.slice(0, 160),
        filas: [],
        total: null,
        hayMas: false,
      };
    }
    var data = await res.json();
    var filas = Array.isArray(data) ? data : [];
    var hayMas = filas.length > limit;
    return {
      ok: true,
      error: null,
      filas: hayMas ? filas.slice(0, limit) : filas,
      total: conTotal ? parseTotalRange(res) : null,
      hayMas: hayMas,
    };
  }

  /** Página de 24 (como producción). En offset 0 pide count exacto. textoOpt refina como ListaRepuestosPorCategoria. */
  async function cargarProductosCategoria(nombreCategoria, esMoto, fotoFallback, offsetOpt, textoOpt) {
    var offset = Math.max(0, Number(offsetOpt) || 0);
    var vertical = esMoto ? 'moto' : 'auto';
    var cats = categoriasEquivalentes(nombreCategoria);
    var params = new URLSearchParams();
    params.set('select', SELECT);
    params.set('activo', 'eq.true');
    params.set('aprobacion_publica', 'eq.aprobado');
    params.set('vertical', 'eq.' + vertical);
    params.set('categoria', inFilter(cats));
    params.set('order', 'nombre.asc,id.asc');
    if (textoOpt && String(textoOpt).trim()) aplicarTerminosNombre(params, textoOpt);

    var res = await fetchProductosPublicos(params, offset, PAGE, offset === 0);
    if (!res.ok) {
      return {
        ok: false,
        error: res.error,
        items: [],
        total: null,
        hayMas: false,
      };
    }
    return {
      ok: true,
      error: null,
      items: res.filas.map(function (row) {
        return mapFila(row, fotoFallback, vertical);
      }),
      total: offset === 0 ? res.total : null,
      hayMas: res.hayMas,
    };
  }

  /**
   * Búsqueda libre de productos (BusquedaRepuestos en producción).
   * opts: { vertical, texto, offset, limit }
   */
  async function buscarProductosTexto(opts) {
    opts = opts || {};
    var vertical = verticalBd(opts.vertical);
    var offset = Math.max(0, Number(opts.offset) || 0);
    var limit = Math.max(1, Number(opts.limit) || PAGE);
    var texto = String(opts.texto || '').trim();
    var params = new URLSearchParams();
    params.set('select', SELECT);
    params.set('activo', 'eq.true');
    params.set('aprobacion_publica', 'eq.aprobado');
    params.set('vertical', 'eq.' + vertical);
    params.set('order', 'nombre.asc,id.asc');
    if (texto) aplicarTerminosNombre(params, texto);

    var res = await fetchProductosPublicos(params, offset, limit, offset === 0);
    if (!res.ok) {
      return { ok: false, error: res.error, items: [], total: null, hayMas: false, nota: null };
    }
    if (res.filas.length || !texto || offset > 0) {
      return {
        ok: true,
        error: null,
        items: res.filas.map(function (row) {
          return mapFila(row, '', vertical);
        }),
        total: offset === 0 ? res.total : null,
        hayMas: res.hayMas,
        nota: null,
        textoUsado: texto,
      };
    }
    var codigo = textoCodigoEnBusqueda(texto);
    if (!codigo) {
      return {
        ok: true,
        error: null,
        items: [],
        total: null,
        hayMas: false,
        nota: null,
        textoUsado: texto,
      };
    }
    var paramsCodigo = new URLSearchParams();
    paramsCodigo.set('select', SELECT);
    paramsCodigo.set('activo', 'eq.true');
    paramsCodigo.set('aprobacion_publica', 'eq.aprobado');
    paramsCodigo.set('vertical', 'eq.' + vertical);
    paramsCodigo.set('order', 'nombre.asc,id.asc');
    aplicarTerminosNombre(paramsCodigo, codigo);
    var porCodigo = await fetchProductosPublicos(paramsCodigo, 0, limit, true);
    if (!porCodigo.ok) {
      return { ok: false, error: porCodigo.error, items: [], total: null, hayMas: false, nota: null };
    }
    return {
      ok: true,
      error: null,
      items: porCodigo.filas.map(function (row) {
        return mapFila(row, '', vertical);
      }),
      total: porCodigo.total,
      hayMas: porCodigo.hayMas,
      nota: porCodigo.filas.length
        ? 'No coincidió todo el texto. Estos resultados son por el código ' + codigo + '.'
        : null,
      textoUsado: codigo,
    };
  }

  /** Sugerencias del dropdown (página 20, como producción). */
  async function sugerenciasProductos(opts) {
    opts = opts || {};
    var vertical = verticalBd(opts.vertical);
    var offset = Math.max(0, Number(opts.offset) || 0);
    var limit = Math.max(1, Number(opts.limit) || 20);
    var texto = String(opts.texto || '').trim();
    if (texto.length < 2) {
      return { ok: true, error: null, items: [], total: null, hayMas: false };
    }
    var params = new URLSearchParams();
    params.set('select', 'id,nombre,marca,modelo');
    params.set('activo', 'eq.true');
    params.set('aprobacion_publica', 'eq.aprobado');
    params.set('vertical', 'eq.' + vertical);
    params.set('order', 'nombre.asc,id.asc');
    aplicarTerminosNombre(params, texto);
    var res = await fetchProductosPublicos(params, offset, limit, offset === 0);
    if (!res.ok) return { ok: false, error: res.error, items: [], total: null, hayMas: false };
    return {
      ok: true,
      error: null,
      items: res.filas.map(function (row) {
        var detalle = [row.marca, row.modelo].filter(Boolean).join(' · ');
        return {
          id: String(row.id),
          nombre: String(row.nombre || ''),
          detalle: detalle,
        };
      }),
      total: offset === 0 ? res.total : null,
      hayMas: res.hayMas,
    };
  }
  var PAGE_VEND = 30;
  var PAGE_TIENDA_PROD = 24;
  var TIENDAS_SELECT =
    'id,user_id,nombre,nombre_comercial,rif,estado,ciudad,latitud,longitud,telefono,telefono_2,telefono_3,telefono_4,direccion,metodos_pago';

  function verticalBd(verticalUi) {
    return verticalUi === 'motos' || verticalUi === 'moto' ? 'moto' : 'auto';
  }

  function valoresCiudadFiltroBd(estado, ciudad) {
    if (!ciudad) return [];
    if (estado === 'Distrito Capital' && ciudad === 'Caracas') return ['Caracas', 'Libertador'];
    return [ciudad];
  }

  function cfgOk() {
    var cfg = global.GEOMOTOR_SUPABASE;
    if (!cfg || !cfg.url || !cfg.anonKey) {
      return {
        ok: false,
        cfg: null,
        error: 'Falta maqueta/env.local.js. En la raiz del proyecto ejecuta: npm run maqueta:env',
      };
    }
    return { ok: true, cfg: cfg, error: null };
  }

  function mapTienda(row) {
    var lat =
      row.latitud != null && Number.isFinite(Number(row.latitud)) ? Number(row.latitud) : null;
    var lng =
      row.longitud != null && Number.isFinite(Number(row.longitud)) ? Number(row.longitud) : null;
    var nombre =
      (row.nombre_comercial && String(row.nombre_comercial).trim()) ||
      (row.nombre && String(row.nombre).trim()) ||
      'Sin nombre';
    var direccion = '';
    if (row.direccion && String(row.direccion).trim()) direccion = String(row.direccion).trim();
    else {
      var partesDir = [];
      if (row.ciudad && String(row.ciudad).trim()) partesDir.push(String(row.ciudad).trim());
      if (row.estado && String(row.estado).trim()) partesDir.push(String(row.estado).trim());
      direccion = partesDir.join(', ');
    }
    return {
      id: row.id,
      nombre: nombre,
      nombreLegal: row.nombre || '',
      estado: row.estado || '',
      ciudad: row.ciudad || '',
      rif: row.rif != null ? String(row.rif).trim() : '',
      telefono: row.telefono != null ? String(row.telefono).trim() : '',
      telefono_2: row.telefono_2 != null ? String(row.telefono_2).trim() : '',
      telefono_3: row.telefono_3 != null ? String(row.telefono_3).trim() : '',
      telefono_4: row.telefono_4 != null ? String(row.telefono_4).trim() : '',
      direccion: direccion,
      lat: lat,
      lng: lng,
      metodosPago: Array.isArray(row.metodos_pago) ? row.metodos_pago : [],
      km: null,
    };
  }

  function aplicarFiltroNombreTienda(params, texto) {
    var BC = global.BusquedaCanon;
    var terminos = BC && BC.terminosBusquedaProducto ? BC.terminosBusquedaProducto(texto) : [];
    if (!terminos.length && texto && String(texto).trim()) terminos = [String(texto).trim()];
    terminos.forEach(function (termino) {
      var formas = BC && BC.variantesFormaPalabra ? BC.variantesFormaPalabra(termino) : [termino];
      var base = formas.length ? formas : [termino];
      var partes = [];
      var vistos = {};
      base.forEach(function (forma) {
        var vars = BC && BC.variantesAcentoParaIlike ? BC.variantesAcentoParaIlike(forma) : [forma];
        vars.forEach(function (v) {
          var limpio = String(v).replace(/[%_]/g, '');
          if (limpio.length < 2 || vistos[limpio]) return;
          vistos[limpio] = true;
          var pat = '%' + limpio + '%';
          partes.push('nombre.ilike.' + pat);
          partes.push('nombre_comercial.ilike.' + pat);
        });
      });
      if (partes.length) params.append('or', '(' + partes.join(',') + ')');
    });
  }

  async function cargarVendedoresZona(opts) {
    opts = opts || {};
    var check = cfgOk();
    if (!check.ok) return { ok: false, error: check.error, items: [], total: null, hayMas: false };

    var offset = Math.max(0, Number(opts.offset) || 0);
    var limit = Math.max(1, Number(opts.limit) || PAGE_VEND);
    var base = String(check.cfg.url).replace(/\/$/, '');
    var params = new URLSearchParams();
    params.set('select', TIENDAS_SELECT);
    params.set('vertical', 'eq.' + verticalBd(opts.vertical));
    params.set('order', 'estado.asc.nullslast,ciudad.asc.nullslast,nombre_comercial.asc.nullslast,id.asc');
    if (opts.estado) params.set('estado', 'eq.' + opts.estado);
    var ciudades = valoresCiudadFiltroBd(opts.estado || '', opts.ciudad || '');
    if (ciudades.length === 1) params.set('ciudad', 'eq.' + ciudades[0]);
    else if (ciudades.length > 1) params.set('ciudad', inFilter(ciudades));
    if (opts.nombre && String(opts.nombre).trim()) aplicarFiltroNombreTienda(params, opts.nombre);

    var url = base + '/rest/v1/tiendas?' + params.toString();
    var res;
    try {
      res = await fetch(url, {
        headers: {
          apikey: check.cfg.anonKey,
          Authorization: 'Bearer ' + check.cfg.anonKey,
          Accept: 'application/json',
          Prefer: 'count=exact',
          Range: offset + '-' + (offset + limit),
        },
      });
    } catch (e) {
      return {
        ok: false,
        error: 'No se pudo conectar con Supabase. Revisa la red.',
        items: [],
        total: null,
        hayMas: false,
      };
    }

    if (!res.ok) {
      var cuerpo = await res.text().catch(function () { return ''; });
      return {
        ok: false,
        error: 'Error al cargar vendedores (' + res.status + '). ' + cuerpo.slice(0, 160),
        items: [],
        total: null,
        hayMas: false,
      };
    }

    var data = await res.json();
    var filas = Array.isArray(data) ? data : [];
    var hayMas = filas.length > limit;
    var items = (hayMas ? filas.slice(0, limit) : filas).map(mapTienda);
    var total = null;
    var cr = res.headers.get('content-range') || '';
    var m = /\/(\d+|\*)/.exec(cr);
    if (m && m[1] !== '*') total = Number(m[1]);

    return { ok: true, error: null, items: items, total: total, hayMas: hayMas };
  }

  async function cargarProductosTienda(opts) {
    opts = opts || {};
    var check = cfgOk();
    if (!check.ok) return { ok: false, error: check.error, items: [], total: null, hayMas: false };
    if (!opts.tiendaId) return { ok: false, error: 'Falta el id de la tienda.', items: [], total: null, hayMas: false };

    var offset = Math.max(0, Number(opts.offset) || 0);
    var limit = Math.max(1, Number(opts.limit) || PAGE_TIENDA_PROD);
    var base = String(check.cfg.url).replace(/\/$/, '');
    var params = new URLSearchParams();
    params.set('select', SELECT);
    params.set('tienda_id', 'eq.' + opts.tiendaId);
    params.set('activo', 'eq.true');
    params.set('aprobacion_publica', 'eq.aprobado');
    params.set('vertical', 'eq.' + verticalBd(opts.vertical));
    params.set('order', 'nombre.asc,id.asc');

    var url = base + '/rest/v1/productos_publicos?' + params.toString();
    var headers = {
      apikey: check.cfg.anonKey,
      Authorization: 'Bearer ' + check.cfg.anonKey,
      Accept: 'application/json',
      Range: offset + '-' + (offset + limit),
    };
    if (offset === 0) headers.Prefer = 'count=exact';

    var res;
    try {
      res = await fetch(url, { headers: headers });
    } catch (e) {
      return { ok: false, error: 'No se pudo conectar con Supabase.', items: [], total: null, hayMas: false };
    }
    if (!res.ok) {
      var cuerpo = await res.text().catch(function () { return ''; });
      return {
        ok: false,
        error: 'Error al cargar productos (' + res.status + '). ' + cuerpo.slice(0, 160),
        items: [],
        total: null,
        hayMas: false,
      };
    }
    var data = await res.json();
    var filas = Array.isArray(data) ? data : [];
    var hayMas = filas.length > limit;
    var pageRows = hayMas ? filas.slice(0, limit) : filas;
    var snap = opts.tienda || null;
    var verticalTienda = verticalBd(opts.vertical);
    var items = pageRows.map(function (row) {
      var item = mapFila(row, opts.fotoFallback || '', verticalTienda);
      if (snap) {
        if (!item.nombreContacto || item.nombreContacto === 'Vendedor') item.nombreContacto = snap.nombre;
        if (!item.rif && snap.rif) item.rif = snap.rif;
        if (!item.direccion && snap.direccion) item.direccion = snap.direccion;
        if (!item.telefono && snap.telefono) item.telefono = snap.telefono;
        if (!item.telefono_2 && snap.telefono_2) item.telefono_2 = snap.telefono_2;
        if (!item.telefono_3 && snap.telefono_3) item.telefono_3 = snap.telefono_3;
        if (!item.telefono_4 && snap.telefono_4) item.telefono_4 = snap.telefono_4;
        if (item.lat == null && snap.lat != null) item.lat = snap.lat;
        if (item.lng == null && snap.lng != null) item.lng = snap.lng;
      }
      return item;
    });
    return {
      ok: true,
      error: null,
      items: items,
      total: offset === 0 ? parseTotalRange(res) : null,
      hayMas: hayMas,
    };
  }
  /** Un producto público por id (deep link ?repuesto=). */
  async function cargarProductoPorId(id, verticalOpt) {
    var check = cfgOk();
    if (!check.ok) return { ok: false, error: check.error, item: null };
    var idLimpio = String(id || '').trim();
    if (!idLimpio) return { ok: false, error: 'Falta id', item: null };
    var vertical = verticalBd(verticalOpt);
    var params = new URLSearchParams();
    params.set('select', SELECT);
    params.set('id', 'eq.' + idLimpio);
    params.set('activo', 'eq.true');
    params.set('aprobacion_publica', 'eq.aprobado');
    params.set('vertical', 'eq.' + vertical);
    var res = await fetchProductosPublicos(params, 0, 1, false);
    if (!res.ok) return { ok: false, error: res.error, item: null };
    if (!res.filas.length) {
      // Reintento sin filtrar vertical (enlace antiguo / vertical distinta).
      var params2 = new URLSearchParams();
      params2.set('select', SELECT);
      params2.set('id', 'eq.' + idLimpio);
      params2.set('activo', 'eq.true');
      params2.set('aprobacion_publica', 'eq.aprobado');
      res = await fetchProductosPublicos(params2, 0, 1, false);
      if (!res.ok) return { ok: false, error: res.error, item: null };
    }
    var row = res.filas[0];
    if (!row) return { ok: true, error: null, item: null };
    var vert = row.vertical === 'moto' ? 'moto' : vertical;
    return { ok: true, error: null, item: mapFila(row, '', vert) };
  }

  global.GeomotorCatalogoMaqueta = {
    cargarProductosCategoria: cargarProductosCategoria,
    buscarProductosTexto: buscarProductosTexto,
    sugerenciasProductos: sugerenciasProductos,
    textoCodigoEnBusqueda: textoCodigoEnBusqueda,
    cargarProductoPorId: cargarProductoPorId,
    cargarVendedoresZona: cargarVendedoresZona,
    cargarProductosTienda: cargarProductosTienda,
  };
})(typeof window !== 'undefined' ? window : globalThis);
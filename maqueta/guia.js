/**
 * Búsqueda personalizada inteligente (paridad con src/services/consultaPiezasGuia.ts).
 */
(function (global) {
  var PAGE_SIZE_GUIA = 24;
  var RESULTADOS_GUIA_MIN = 5;
  var MUESTRA_CERCANIA_UNO = 80;
  var SELECT =
    'id,activo,nombre,descripcion,comentarios,precio_usd,moneda,marca,modelo,anio,imagen_url,imagenes_extra,disponibilidad_aviso,es_oferta,tiendas';

  function data() {
    return global.GeomotorGuiaData || {};
  }

  function BC() {
    return global.BusquedaCanon || {};
  }

  function cfgOk() {
    var cfg = global.GEOMOTOR_SUPABASE;
    if (!cfg || !cfg.url || !cfg.anonKey) {
      return { ok: false, error: 'Falta maqueta/env.local.js (npm run maqueta:env)' };
    }
    return { ok: true, cfg: cfg };
  }

  function verticalBd(v) {
    return v === 'motos' || v === 'moto' ? 'moto' : 'auto';
  }

  function top15(vertical) {
    var d = data();
    return verticalBd(vertical) === 'moto' ? d.PIEZAS_TOP15_MOTO || [] : d.PIEZAS_TOP15_AUTO || [];
  }

  function catalogoPiezas(vertical) {
    var d = data();
    return verticalBd(vertical) === 'moto' ? d.PIEZAS_GUIA_MOTO || [] : d.PIEZAS_GUIA_AUTO || [];
  }

  function relaciones(vertical) {
    var d = data();
    return verticalBd(vertical) === 'moto' ? d.RELACIONES_PIEZAS_MOTO || {} : d.RELACIONES_PIEZAS_AUTO || {};
  }

  function marcasMap(vertical) {
    var d = data();
    return verticalBd(vertical) === 'moto' ? d.MARCAS_MODELOS_MOTO || {} : d.MARCAS_MODELOS || {};
  }

  function anos() {
    return data().ANOS || [];
  }

  function piezaPorId(id, vertical) {
    return catalogoPiezas(vertical).find(function (p) { return p.id === id; }) || null;
  }

  function distanciaKm(lat1, lon1, lat2, lon2) {
    var R = 6371;
    var dLat = ((lat2 - lat1) * Math.PI) / 180;
    var dLon = ((lon2 - lon1) * Math.PI) / 180;
    var a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function ordenarPorCercania(lista, u) {
    if (!u) return lista.slice();
    return lista.slice().sort(function (a, b) {
      var hasA = a.lat != null && a.lng != null;
      var hasB = b.lat != null && b.lng != null;
      if (!hasA && !hasB) return 0;
      if (!hasA) return 1;
      if (!hasB) return -1;
      return distanciaKm(u.lat, u.lng, a.lat, a.lng) - distanciaKm(u.lat, u.lng, b.lat, b.lng);
    });
  }

  function filtrarAnio(filas, anio) {
    if (anio == null || anio === '') return filas;
    var n = Number(anio);
    return filas.filter(function (p) { return p.anio == null || Number(p.anio) === n; });
  }

  function normalizarTienda(raw) {
    if (!raw) return null;
    var t = Array.isArray(raw) ? raw[0] : raw;
    return t && typeof t === 'object' ? t : null;
  }

  function esMonedaBolivar(m) {
    if (m == null) return true;
    var t = String(m).trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (!t || t === 'bs' || t === 'ves' || t === 'bsf') return true;
    if (t.startsWith('bs') && t.length <= 8) return true;
    return t.includes('bolivar');
  }

  function formatearPrecio(precio) {
    if (precio == null || !Number.isFinite(Number(precio))) return '';
    var n = Number(precio);
    return n.toLocaleString(undefined, {
      minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
      maximumFractionDigits: 2,
    });
  }

  function mapProducto(row, vertical) {
    var tienda = normalizarTienda(row.tiendas);
    var vert = vertical === 'moto' || vertical === 'motos' ? 'moto' : 'auto';
    var fotos = [];
    if (row.imagen_url) fotos.push(row.imagen_url);
    if (Array.isArray(row.imagenes_extra)) {
      row.imagenes_extra.forEach(function (u) {
        if (u && fotos.indexOf(u) < 0) fotos.push(u);
      });
    }
    var partes = [];
    if (row.marca) partes.push(row.marca);
    if (row.modelo) partes.push(row.modelo);
    if (row.anio != null && String(row.anio).trim() !== '') partes.push(row.anio);
    var moneda = esMonedaBolivar(row.moneda) ? 'Bs' : 'USD';
    var precioNum = formatearPrecio(row.precio_usd);
    var tel = function (k) {
      return tienda && tienda[k] != null && String(tienda[k]).trim() !== '' ? String(tienda[k]).trim() : '';
    };
    var avisos = [];
    if (row.disponibilidad_aviso === 'unica') avisos.push('Unica disponible');
    else if (row.disponibilidad_aviso === 'pocas') avisos.push('Pocas unidades');
    else avisos.push('Disponible');
    if (row.es_oferta) avisos.push('Oferta');
    var direccion = '';
    if (tienda) {
      if (tienda.direccion && String(tienda.direccion).trim()) direccion = String(tienda.direccion).trim();
    }
    var lat =
      tienda && tienda.latitud != null && Number.isFinite(Number(tienda.latitud))
        ? Number(tienda.latitud)
        : null;
    var lng =
      tienda && tienda.longitud != null && Number.isFinite(Number(tienda.longitud))
        ? Number(tienda.longitud)
        : null;
    return {
      id: row.id,
      vertical: vert,
      nombre: row.nombre || 'Producto',
      vehiculo: partes.length ? partes.join(' · ') : 'Consulta con el vendedor',
      detalle:
        (row.descripcion && String(row.descripcion).trim()) ||
        (row.comentarios && String(row.comentarios).trim()) ||
        'Confirma la disponibilidad por WhatsApp.',
      precio: precioNum ? moneda + ' ' + precioNum : moneda,
      avisos: avisos,
      oferta: !!row.es_oferta,
      foto: fotos[0] || '',
      fotos: fotos,
      nombreContacto:
        (tienda && (tienda.nombre_comercial || tienda.nombre)) || 'Vendedor',
      rif: tienda && tienda.rif != null ? String(tienda.rif).trim() : '',
      direccion: direccion,
      telefono: tel('telefono'),
      telefono_2: tel('telefono_2'),
      telefono_3: tel('telefono_3'),
      telefono_4: tel('telefono_4'),
      lat: lat,
      lng: lng,
      anio: row.anio != null ? Number(row.anio) : null,
      marca: row.marca || '',
      modelo: row.modelo || '',
    };
  }

  function quoteIlike(v) {
    return '%' + String(v).replace(/[%_]/g, '') + '%';
  }

  function variantesIlikeNombre(termino) {
    var b = BC();
    var formas = b.variantesFormaPalabra ? b.variantesFormaPalabra(termino) : [termino];
    var base = formas.length ? formas : [termino];
    var partes = [];
    var vistos = {};
    base.forEach(function (forma) {
      var vars = b.variantesAcentoParaIlike ? b.variantesAcentoParaIlike(forma) : [forma];
      vars.forEach(function (variante) {
        var pat = 'nombre.ilike.' + quoteIlike(variante);
        if (vistos[pat]) return;
        vistos[pat] = true;
        partes.push(pat);
      });
    });
    return partes;
  }

  function grupoTerminoNombre(termino) {
    var partes = variantesIlikeNombre(termino);
    if (!partes.length) return null;
    if (partes.length === 1) return partes[0];
    return 'or(' + partes.join(',') + ')';
  }

  function terminosDe(texto) {
    var b = BC();
    return b.terminosBusquedaProducto ? b.terminosBusquedaProducto(texto) : String(texto || '').trim().split(/\s+/).filter(Boolean);
  }

  function grupoFraseNombre(frase) {
    var grupos = terminosDe(frase).map(grupoTerminoNombre).filter(Boolean);
    if (!grupos.length) return null;
    if (grupos.length === 1) return grupos[0];
    return 'and(' + grupos.join(',') + ')';
  }

  function aplicarTerminosNombre(params, texto) {
    terminosDe(texto).forEach(function (termino) {
      var partes = variantesIlikeNombre(termino);
      if (partes.length) params.append('or', '(' + partes.join(',') + ')');
    });
  }

  function raizTermino(termino) {
    var b = BC();
    var formas = b.variantesFormaPalabra ? b.variantesFormaPalabra(termino) : [termino];
    if (!formas.length) return b.normalizarTextoBusqueda ? b.normalizarTextoBusqueda(termino) : String(termino).toLowerCase();
    return formas.reduce(function (corta, forma) {
      return forma.length < corta.length ? forma : corta;
    });
  }

  function raicesDeFrase(frase) {
    return terminosDe(frase).map(raizTermino);
  }

  function esSubconjunto(menor, mayor) {
    var destino = {};
    mayor.forEach(function (r) { destino[r] = true; });
    return menor.every(function (r) { return destino[r]; });
  }

  function frasesTituloPieza(pieza) {
    var partes = String(pieza.etiqueta || '')
      .split(/\s*(?:\/|\by\b)\s*/i)
      .map(function (p) { return p.trim(); })
      .filter(function (p) { return raicesDeFrase(p).length > 0; });
    var frases = partes.length ? partes : [pieza.etiqueta];
    var raicesPartes = frases.map(raicesDeFrase);
    var raicesEtiqueta = raicesDeFrase(pieza.etiqueta);
    var vistos = {};
    frases.forEach(function (f) { vistos[raicesDeFrase(f).join(' ')] = true; });
    (pieza.alias || []).forEach(function (alias) {
      var raices = raicesDeFrase(alias);
      if (raices.length < 2) return;
      if (!esSubconjunto(raices, raicesEtiqueta)) return;
      if (raicesPartes.some(function (parte) { return esSubconjunto(raices, parte); })) return;
      var clave = raices.join(' ');
      if (vistos[clave]) return;
      vistos[clave] = true;
      frases.push(String(alias).trim());
    });
    var nombreSoloBasta = { bujia: 1, bobina: 1, rodamiento: 1 };
    (pieza.alias || []).forEach(function (alias) {
      var raices = raicesDeFrase(alias);
      if (raices.length !== 1 || !nombreSoloBasta[raices[0]]) return;
      if (!raicesEtiqueta.includes(raices[0]) || vistos[raices[0]]) return;
      vistos[raices[0]] = true;
      frases.push(String(alias).trim());
    });
    return frases;
  }

  function filtroTituloPieza(pieza) {
    var grupos = frasesTituloPieza(pieza).map(grupoFraseNombre).filter(Boolean);
    if (!grupos.length) return null;
    if (grupos.length === 1) return grupos[0];
    return 'or(' + grupos.join(',') + ')';
  }

  async function fetchProductos(params, rangeEnd) {
    var check = cfgOk();
    if (!check.ok) return { ok: false, error: check.error, items: [] };
    var base = String(check.cfg.url).replace(/\/$/, '');
    var url = base + '/rest/v1/productos_publicos?' + params.toString();
    var verticalParam = params.get('vertical') || '';
    var vertical =
      verticalParam.indexOf('moto') >= 0 ? 'moto' : 'auto';
    var res;
    try {
      res = await fetch(url, {
        headers: {
          apikey: check.cfg.anonKey,
          Authorization: 'Bearer ' + check.cfg.anonKey,
          Accept: 'application/json',
          Range: '0-' + rangeEnd,
        },
      });
    } catch (e) {
      return { ok: false, error: 'No se pudo conectar con Supabase.', items: [] };
    }
    if (!res.ok) {
      var cuerpo = await res.text().catch(function () { return ''; });
      return { ok: false, error: 'Error guía (' + res.status + '). ' + cuerpo.slice(0, 120), items: [] };
    }
    var dataRows = await res.json();
    var filas = Array.isArray(dataRows)
      ? dataRows.map(function (row) {
          return mapProducto(row, vertical);
        })
      : [];
    return { ok: true, error: null, items: filas };
  }

  function paramsBase(vertical) {
    var params = new URLSearchParams();
    params.set('select', SELECT);
    params.set('activo', 'eq.true');
    params.set('aprobacion_publica', 'eq.aprobado');
    params.set('vertical', 'eq.' + verticalBd(vertical));
    params.set('order', 'nombre.asc,id.asc');
    return params;
  }

  async function buscarLibre(opts) {
    opts = opts || {};
    var params = paramsBase(opts.vertical);
    var texto = [opts.texto, opts.marca, opts.modelo].filter(function (p) {
      return p && String(p).trim();
    }).join(' ');
    aplicarTerminosNombre(params, texto);
    var res = await fetchProductos(params, PAGE_SIZE_GUIA);
    if (!res.ok) return res;
    var acotadas = filtrarAnio(res.items, opts.anio);
    var ordenadas = ordenarPorCercania(acotadas, opts.userLoc);
    return {
      ok: true,
      error: null,
      items: ordenadas.slice(0, RESULTADOS_GUIA_MIN),
      hayMas: acotadas.length > RESULTADOS_GUIA_MIN,
    };
  }

  function aplicarFiltroPieza(params, filtro) {
    // Igual que supabase .or(filtro): envuelve el filtro en or=(...)
    params.set('or', '(' + filtro + ')');
  }

  async function buscarPorPieza(opts) {
    opts = opts || {};
    var filtro = filtroTituloPieza(opts.pieza);
    if (!filtro) return { ok: true, error: null, items: [], hayMas: false };
    var params = paramsBase(opts.vertical);
    aplicarFiltroPieza(params, filtro);
    var vehiculoTexto = [opts.marca, opts.modelo].filter(function (p) {
      return p && String(p).trim();
    }).join(' ');
    if (vehiculoTexto) aplicarTerminosNombre(params, vehiculoTexto);
    var res = await fetchProductos(params, PAGE_SIZE_GUIA);
    if (!res.ok) return res;
    var acotadas = filtrarAnio(res.items, opts.anio);
    var ordenadas = ordenarPorCercania(acotadas, opts.userLoc);
    return {
      ok: true,
      error: null,
      items: ordenadas.slice(0, RESULTADOS_GUIA_MIN),
      hayMas: acotadas.length > RESULTADOS_GUIA_MIN,
    };
  }

  async function productoMasCercanoPorPieza(opts) {
    opts = opts || {};
    var filtro = filtroTituloPieza(opts.pieza);
    if (!filtro) return { ok: true, error: null, producto: null };
    var params = paramsBase(opts.vertical);
    aplicarFiltroPieza(params, filtro);
    var vehiculoTexto = [opts.marca, opts.modelo].filter(function (p) {
      return p && String(p).trim();
    }).join(' ');
    if (vehiculoTexto) aplicarTerminosNombre(params, vehiculoTexto);
    var res = await fetchProductos(params, MUESTRA_CERCANIA_UNO - 1);
    if (!res.ok) return { ok: false, error: res.error, producto: null };
    var acotadas = filtrarAnio(res.items, opts.anio);
    var ordenadas = ordenarPorCercania(acotadas, opts.userLoc);
    return { ok: true, error: null, producto: ordenadas[0] || null };
  }

  function textoCodigoEnBusqueda(texto) {
    var terminos = terminosDe(texto);
    var codigos = terminos.filter(function (t) {
      if (!/\d/.test(t) || /^\d{4}$/.test(t)) return false;
      return /[a-z]/i.test(t) || /[-/]/.test(t);
    });
    if (!codigos.length || codigos.length === terminos.length) return null;
    return codigos.join(' ');
  }

  global.GeomotorGuiaMaqueta = {
    PAGE_SIZE_GUIA: PAGE_SIZE_GUIA,
    RESULTADOS_GUIA_MIN: RESULTADOS_GUIA_MIN,
    top15: top15,
    catalogoPiezas: catalogoPiezas,
    relaciones: relaciones,
    marcasMap: marcasMap,
    anos: anos,
    piezaPorId: piezaPorId,
    buscarLibre: buscarLibre,
    buscarPorPieza: buscarPorPieza,
    productoMasCercanoPorPieza: productoMasCercanoPorPieza,
    textoCodigoEnBusqueda: textoCodigoEnBusqueda,
    ordenarPorCercania: ordenarPorCercania,
  };
})(typeof window !== 'undefined' ? window : globalThis);
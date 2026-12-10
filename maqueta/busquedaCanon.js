/**
 * Criterio de busqueda alineado con produccion
 * (src/utils/busquedaProductosTexto.ts): tokens AND, stopwords,
 * min. 2 chars, sin acentos, singular/plural simple.
 */
(function (global) {
  const STOPWORDS_BUSQUEDA = new Set([
    'a', 'al', 'con', 'da', 'de', 'del', 'el', 'en', 'es', 'la', 'las', 'le', 'les',
    'lo', 'los', 'mi', 'o', 'para', 'por', 'que', 'se', 'sin', 'su', 'sus', 'the',
    'tu', 'un', 'una', 'unas', 'unos', 'y',
  ]);

  function limpiarTokenTermino(raw) {
    return raw
      .replace(/^[\s"'«»\u2018\u2019\u201C\u201D\u201E\u201A\u00B4`„‚]+/u, '')
      .replace(/[\s"'«»\u2018\u2019\u201C\u201D\u201E\u201A\u00B4`„‚]+$/u, '')
      .trim();
  }

  function normalizarTextoBusqueda(s) {
    return String(s || '')
      .toLocaleLowerCase('es')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  function esStopwordBusqueda(termino) {
    return STOPWORDS_BUSQUEDA.has(normalizarTextoBusqueda(termino));
  }

  function terminosBusquedaProducto(texto) {
    const vistos = new Set();
    return String(texto || '')
      .trim()
      .split(/\s+/)
      .map((t) => limpiarTokenTermino(t.trim()))
      .filter((t) => t.length >= 2)
      .filter((t) => !esStopwordBusqueda(t))
      .filter((t) => {
        const k = normalizarTextoBusqueda(t);
        if (vistos.has(k)) return false;
        vistos.add(k);
        return true;
      });
  }

  function variantesFormaPalabra(termino) {
    const norm = normalizarTextoBusqueda(termino);
    if (/\d/.test(norm)) {
      const conSep = norm.replace(/[^a-z0-9.\-_/]/g, '');
      const soloAlnum = norm.replace(/[^a-z0-9]/g, '');
      return [...new Set([conSep, soloAlnum].filter((v) => v.length >= 2))];
    }
    const t = norm.replace(/[^a-z0-9]/g, '');
    if (t.length < 2) return t ? [t] : [];
    const out = new Set([t]);
    if (t.endsWith('es') && t.length >= 5) {
      out.add(t.slice(0, -2));
      out.add(t.slice(0, -1));
    } else if (t.endsWith('s') && t.length >= 4) {
      out.add(t.slice(0, -1));
    } else {
      out.add(t + 's');
      out.add(t + 'es');
    }
    return [...out].filter((v) => v.length >= 2);
  }

  function variantesAcentoParaIlike(termino) {
    const norm = normalizarTextoBusqueda(termino).replace(/[%_]/g, '');
    if (norm.length < 2) return norm ? [norm] : [];
    const map = { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú', n: 'ñ' };
    const out = new Set([norm]);
    for (let i = 0; i < norm.length; i += 1) {
      const acc = map[norm[i]];
      if (acc) out.add(norm.slice(0, i) + acc + norm.slice(i + 1));
    }
    if (norm.length <= 10) {
      let todas = '';
      for (const ch of norm) todas += map[ch] || ch;
      out.add(todas);
    }
    return [...out].filter((v) => v.length >= 2);
  }

  /** Equivalente en memoria del ILIKE publico (AND de terminos + plural + tildes). */
  function textoCoincideCamposCanonico(campos, texto) {
    const terminos = terminosBusquedaProducto(texto);
    if (terminos.length === 0) return true;
    const fuente = (campos || [])
      .filter((c) => c != null && String(c).trim() !== '')
      .map((c) => normalizarTextoBusqueda(String(c)))
      .join(' ');
    if (!fuente.trim()) return false;
    const fuenteCompacta = fuente.replace(/[^a-z0-9]+/g, '');
    return terminos.every((t) => {
      const formas = variantesFormaPalabra(t);
      const base = formas.length > 0 ? formas : [t];
      const candidatos = new Set();
      for (const forma of base) {
        for (const v of variantesAcentoParaIlike(forma)) {
          candidatos.add(normalizarTextoBusqueda(v));
        }
      }
      return [...candidatos].some((v) => {
        const compacto = v.replace(/[^a-z0-9]/g, '');
        return fuente.includes(v) || (compacto.length >= 2 && fuenteCompacta.includes(compacto));
      });
    });
  }

  function distanciaLevenshtein(a, b) {
    if (a === b) return 0;
    if (!a.length) return b.length;
    if (!b.length) return a.length;
    const m = a.length;
    const n = b.length;
    let prev = Array.from({ length: n + 1 }, (_, j) => j);
    let curr = Array.from({ length: n + 1 }, () => 0);
    for (let i = 1; i <= m; i++) {
      curr[0] = i;
      for (let j = 1; j <= n; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
      }
      const tmp = prev;
      prev = curr;
      curr = tmp;
    }
    return prev[n];
  }

  /** Igual que produccion (busquedaProductosTexto.ts). */
  function maxDistanciaTypo(len) {
    if (len <= 3) return 0;
    if (len <= 6) return 1;
    return 2;
  }

  /** Igual que terminoCoincideEnTextoFlexible en produccion. */
  function terminoCoincideEnTextoFlexible(termino, textoFuente) {
    const fuente = normalizarTextoBusqueda(textoFuente);
    if (!fuente) return false;
    const fuenteCompacta = fuente.replace(/[^a-z0-9]+/g, '');
    const terminoCompacto = normalizarTextoBusqueda(termino).replace(/[^a-z0-9]+/g, '');
    if (terminoCompacto.length >= 2 && fuenteCompacta.includes(terminoCompacto)) return true;
    const esCodigo = /\d/.test(terminoCompacto) || /[-./_]/.test(termino);
    const variantes = esCodigo
      ? terminoCompacto.length >= 2
        ? [terminoCompacto]
        : []
      : variantesFormaPalabra(termino);
    if (variantes.length === 0) return terminoCompacto.length >= 2 && fuente.includes(terminoCompacto);
    for (const v of variantes) {
      if (fuente.includes(v) || fuenteCompacta.includes(v)) return true;
    }
    const tokens = fuente.split(/[^a-z0-9]+/).filter((tok) => tok.length >= 2);
    for (const tok of tokens) {
      for (const v of variantes) {
        if (tok === v) return true;
        // Prefijo del nombre (amort → amortiguador). NO al reves (cama ↛ camara).
        if (v.length >= 4 && tok.length > v.length && tok.startsWith(v)) return true;
        if (esCodigo) continue;
        const maxD = Math.min(maxDistanciaTypo(v.length), maxDistanciaTypo(tok.length));
        if (maxD > 0 && Math.abs(tok.length - v.length) <= maxD && distanciaLevenshtein(tok, v) <= maxD) {
          return true;
        }
      }
    }
    return false;
  }

  /** Igual que productoCoincideTextoFlexible (GestionFotosAdmin en produccion). */
  function productoCoincideTextoFlexible(campos, texto) {
    const textoTrim = String(texto || '').trim();
    if (!textoTrim) return true;
    const fuente = (campos || [])
      .filter((c) => c != null && String(c).trim() !== '')
      .map((c) => String(c))
      .join(' ');
    if (!fuente.trim()) return false;
    const queryCompacto = normalizarTextoBusqueda(textoTrim).replace(/[^a-z0-9]+/g, '');
    const fuenteCompacta = normalizarTextoBusqueda(fuente).replace(/[^a-z0-9]+/g, '');
    if (queryCompacto.length >= 4 && /\d/.test(queryCompacto) && fuenteCompacta.includes(queryCompacto)) {
      return true;
    }
    const terminos = terminosBusquedaProducto(textoTrim);
    if (terminos.length === 0) {
      return queryCompacto.length >= 2 && fuenteCompacta.includes(queryCompacto);
    }
    return terminos.every((t) => terminoCoincideEnTextoFlexible(t, fuente));
  }

  function consultaBusquedaValida(texto) {
    const t = String(texto || '').trim();
    if (!t) return true;
    return terminosBusquedaProducto(t).length > 0;
  }

  global.BusquedaCanon = {
    normalizarTextoBusqueda,
    terminosBusquedaProducto,
    variantesFormaPalabra,
    variantesAcentoParaIlike,
    textoCoincideCamposCanonico,
    productoCoincideTextoFlexible,
    consultaBusquedaValida,
  };
})(typeof window !== 'undefined' ? window : globalThis);
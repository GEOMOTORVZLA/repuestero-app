export type PuntoUsuario = { lat: number; lng: number };

/** Distancia en línea recta, en kilómetros. */
export function distanciaKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function pedirUnaVez(precisa: boolean, timeout: number): Promise<PuntoUsuario | null> {
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => resolve(null),
      { enableHighAccuracy: precisa, timeout, maximumAge: 120000 }
    );
  });
}

/** Ubicación del teléfono. Primero la rápida; si falla, la precisa. Null si no hay permiso. */
export function pedirUbicacionActual(): Promise<PuntoUsuario | null> {
  if (typeof navigator === "undefined" || !navigator.geolocation) return Promise.resolve(null);
  return pedirUnaVez(false, 8000).then((punto) => punto ?? pedirUnaVez(true, 10000));
}

type ConPunto = { latitud: number | null; longitud: number | null };

function coordenada(valor: unknown): number | null {
  if (typeof valor === 'number' && Number.isFinite(valor)) return valor;
  if (typeof valor === 'string' && valor.trim() !== '') {
    const n = Number(valor.trim());
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

/** Con ubicación: del más cercano al más lejano. Sin punto en el mapa, al final. Sin ubicación del usuario, se deja el orden de llegada. */
export function ordenarPorCercania<T extends ConPunto>(
  filas: T[],
  origen: PuntoUsuario | null
): (T & { distanciaKm?: number })[] {
  if (!origen) return filas.map((fila) => ({ ...fila }));
  const conDistancia: (T & { distanciaKm?: number })[] = filas.map((fila) => {
    const lat = coordenada(fila.latitud);
    const lng = coordenada(fila.longitud);
    if (lat == null || lng == null) return { ...fila };
    return {
      ...fila,
      distanciaKm: distanciaKm(origen.lat, origen.lng, lat, lng),
    };
  });
  conDistancia.sort((a, b) => {
    const da = a.distanciaKm;
    const db = b.distanciaKm;
    if (da == null && db == null) return 0;
    if (da == null) return 1;
    if (db == null) return -1;
    return da - db;
  });
  return conDistancia;
}
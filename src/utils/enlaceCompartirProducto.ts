import { Browser } from '@capacitor/browser';
import { Capacitor } from '@capacitor/core';
import type { VerticalVehiculo } from './verticalVehiculo';
import { rutaInicioVertical } from './verticalVehiculo';

export const PARAM_REPUESTO_COMPARTIDO = 'repuesto';

/** Sitio HTTPS que cualquiera puede abrir (WhatsApp, etc.). En APK el origin suele ser capacitor/localhost. */
const DOMINIO_PUBLICO_DEFECTO = 'https://geomotorvzla.com';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function esIdProductoUuid(valor: string): boolean {
  return UUID_RE.test(valor.trim());
}

/**
 * Origen del WebView de Capacitor (p. ej. https://localhost) o capacitor:// — no sirve para enlaces en WhatsApp.
 * No confiar solo en isNativePlatform(): en algunos builds devuelve false y el origin sigue siendo localhost.
 */
function origenNoEsEnlacePublico(origin: string): boolean {
  try {
    const u = new URL(origin);
    const h = u.hostname.toLowerCase();
    const p = u.protocol.toLowerCase();
    if (p === 'capacitor:' || p === 'ionic:' || p === 'file:') return true;
    if (h === 'localhost' || h === '127.0.0.1' || h === '[::1]') return true;
    return false;
  } catch {
    return true;
  }
}

/** Base URL para enlaces compartidos: env, o dominio oficial si la app corre empaquetada / en localhost. */
export function baseUrlSitioPublicoCompartir(): string {
  const desdeEnv = (import.meta.env.VITE_PUBLIC_SITE_URL as string | undefined)?.trim().replace(/\/$/, '');
  if (desdeEnv) return desdeEnv;
  if (typeof window === 'undefined') return '';
  const origin = window.location.origin;
  if (Capacitor.isNativePlatform() || origenNoEsEnlacePublico(origin)) {
    return DOMINIO_PUBLICO_DEFECTO;
  }
  return origin;
}

export function construirUrlProductoCompartido(productoId: string, vertical: VerticalVehiculo): string {
  const base = baseUrlSitioPublicoCompartir();
  const path = rutaInicioVertical(vertical);
  const q = new URLSearchParams({ [PARAM_REPUESTO_COMPARTIDO]: productoId.trim() });
  return `${base}${path}?${q.toString()}`;
}

export function mensajeWhatsappCompartirRepuesto(nombreProducto: string, url: string): string {
  const n = nombreProducto.trim() || 'este repuesto';
  return `Mira ${n} en Geomotor:\n${url}`;
}

/** Query param para abrir el catálogo de una tienda/vendedor (?tienda=uuid). */
export const PARAM_TIENDA_COMPARTIDA = 'tienda';

/** Conserva el id de la tienda del enlace compartido si la página se vuelve a montar. */
const STORAGE_TIENDA_CATALOGO_PENDIENTE = 'geomotor_tienda_catalogo_pendiente';

export function esIdTiendaUuid(valor: string): boolean {
  return esIdProductoUuid(valor);
}

export function guardarTiendaCatalogoPendiente(tiendaId: string): void {
  const id = tiendaId.trim();
  if (!esIdTiendaUuid(id) || typeof sessionStorage === 'undefined') return;
  try {
    sessionStorage.setItem(STORAGE_TIENDA_CATALOGO_PENDIENTE, id);
  } catch {
    /* ignore */
  }
}

export function leerTiendaCatalogoPendiente(): string | null {
  if (typeof sessionStorage === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(STORAGE_TIENDA_CATALOGO_PENDIENTE)?.trim() ?? '';
    return esIdTiendaUuid(raw) ? raw : null;
  } catch {
    return null;
  }
}

export function limpiarTiendaCatalogoPendiente(): void {
  if (typeof sessionStorage === 'undefined') return;
  try {
    sessionStorage.removeItem(STORAGE_TIENDA_CATALOGO_PENDIENTE);
  } catch {
    /* ignore */
  }
}

export function construirUrlTiendaCompartida(tiendaId: string, vertical: VerticalVehiculo): string {
  const base = baseUrlSitioPublicoCompartir();
  const path = rutaInicioVertical(vertical);
  const q = new URLSearchParams({ [PARAM_TIENDA_COMPARTIDA]: tiendaId.trim() });
  return `${base}${path}?${q.toString()}`;
}

export function mensajeWhatsappCompartirCatalogoVendedor(nombreTienda: string, url: string): string {
  const n = nombreTienda.trim() || 'este vendedor';
  return `Mira el catálogo de repuestos de ${n} en Geomotor (inicia sesión para ver los productos):\n${url}`;
}

/** Query param para abrir la ficha de un taller (?taller=uuid). */
export const PARAM_TALLER_COMPARTIDO = 'taller';

/** Query param para abrir la ficha de una grúa (?grua=uuid). */
export const PARAM_GRUA_COMPARTIDA = 'grua';

export function construirUrlTallerCompartido(tallerId: string, vertical: VerticalVehiculo): string {
  const base = baseUrlSitioPublicoCompartir();
  const path = rutaInicioVertical(vertical);
  const q = new URLSearchParams({ [PARAM_TALLER_COMPARTIDO]: tallerId.trim() });
  return `${base}${path}?${q.toString()}`;
}

export function construirUrlGruaCompartida(gruaId: string, vertical: VerticalVehiculo): string {
  const base = baseUrlSitioPublicoCompartir();
  const path = rutaInicioVertical(vertical);
  const q = new URLSearchParams({ [PARAM_GRUA_COMPARTIDA]: gruaId.trim() });
  return `${base}${path}?${q.toString()}`;
}

function mensajeWhatsappCompartirFicha(
  nombre: string,
  respaldo: string,
  url: string,
  distanciaKm?: number | null
): string {
  const n = nombre.trim() || respaldo;
  const km =
    distanciaKm != null && Number.isFinite(distanciaKm) ? `, a ${distanciaKm.toFixed(1)} km` : '';
  return `Mira ${n} en Geomotor${km}:\n${url}`;
}

export function mensajeWhatsappCompartirTaller(
  nombre: string,
  url: string,
  distanciaKm?: number | null
): string {
  return mensajeWhatsappCompartirFicha(nombre, 'este taller', url, distanciaKm);
}

export function mensajeWhatsappCompartirGrua(
  nombre: string,
  url: string,
  distanciaKm?: number | null
): string {
  return mensajeWhatsappCompartirFicha(nombre, 'esta grúa', url, distanciaKm);
}

export async function abrirWhatsappConTexto(texto: string): Promise<void> {
  const u = `https://wa.me/?text=${encodeURIComponent(texto)}`;
  const pl = Capacitor.getPlatform();
  if (pl === 'android' || pl === 'ios') {
    await Browser.open({ url: u, windowName: '_system' });
    return;
  }
  window.open(u, '_blank', 'noopener,noreferrer');
}
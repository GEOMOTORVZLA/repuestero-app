import { telefonoNacionalVenezuela } from './validarDatosNegocio';

export function mensajeWhatsappVendedorProducto(nombreProducto: string): string {
  const n = nombreProducto.trim() || 'un repuesto';
  return `Hola, te escribo desde Geomotor. Me interesa el repuesto: "${n}". ¿Sigue disponible?`;
}

export function mensajeWhatsappVendedorZona(): string {
  return 'Hola, te escribo desde Geomotor. Vi tu tienda en la zona y quiero consultarte por repuestos.';
}

export function mensajeWhatsappTaller(): string {
  return 'Hola, te escribo desde Geomotor. Vi tu taller en la plataforma y quiero consultarte.';
}

export function mensajeWhatsappGrua(): string {
  return 'Hola, te escribo desde Geomotor. Necesito una grúa / auxilio vial y vi tu servicio en la plataforma.';
}

/** Soporte / contacto oficial Geomotor (landing). */
export function mensajeWhatsappSoporteGeomotor(): string {
  return 'Hola Geomotor, escribo desde la app y quiero más información.';
}

/** Teléfono oficial de contacto (Venezuela). */
export const TELEFONO_SOPORTE_GEOMOTOR = '04241978797';

export function urlWhatsAppGeomotor(telefono: string, mensaje: string): string | null {
  const nacional = telefonoNacionalVenezuela(telefono);
  const base = (nacional ?? telefono).replace(/\D/g, '');
  const local = base.replace(/^0+/, '');
  if (!local) return null;
  const num = local.startsWith('58') ? local : `58${local}`;
  const text = encodeURIComponent(mensaje.trim());
  return `https://wa.me/${num}?text=${text}`;
}

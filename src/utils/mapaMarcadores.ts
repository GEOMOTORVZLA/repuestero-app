/** Colores e iconos de pines en Google Maps (vendedor / taller / grúa). */

export type TipoMarcadorMapa = 'tienda' | 'taller' | 'grua';

export const COLOR_MARCADOR: Record<TipoMarcadorMapa | 'usuario', string> = {
  tienda: '#111111',
  taller: '#1e5bff',
  grua: '#c2410c',
  usuario: '#16a34a',
};

export const ETIQUETA_MARCADOR: Record<TipoMarcadorMapa, string> = {
  tienda: 'Vendedor',
  taller: 'Taller',
  grua: 'Grúa',
};

function svgDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

/** Glifo interior blanco según el tipo de negocio. */
function glifoInterior(tipo: TipoMarcadorMapa): string {
  if (tipo === 'taller') {
    return `
      <g fill="#ffffff" stroke="#ffffff" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12.2" cy="14.2" r="3.1" fill="none"/>
        <path d="M14.4 16.4 21.2 23.2" fill="none"/>
        <path d="M19.4 21.4h2.4v2.4" fill="none"/>
        <path d="M10.2 12.2h.01M11.4 11h.01M13 12.2h.01M11.4 13.4h.01" stroke-width="1.6"/>
      </g>`;
  }
  if (tipo === 'grua') {
    return `
      <g fill="#ffffff" stroke="#ffffff" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">
        <path d="M8.5 22.5h12.2" fill="none"/>
        <path d="M10.2 22.5V17h9.2v5.5" fill="none"/>
        <path d="M12.2 17 16.8 10.2h3.4" fill="none"/>
        <path d="M20.2 10.2v4.2" fill="none"/>
        <path d="M20.2 14.4c0 1.5-1.2 2.4-2.2 2.4" fill="none"/>
        <circle cx="12.4" cy="22.5" r="1.2"/>
        <circle cx="18.6" cy="22.5" r="1.2"/>
      </g>`;
  }
  return `
    <g fill="#ffffff">
      <rect x="10.2" y="14.4" width="13.6" height="6.6" rx="2.2"/>
      <rect x="12.2" y="12.1" width="9.6" height="3.1" rx="1.4"/>
      <circle cx="12.8" cy="21.6" r="1.35"/>
      <circle cx="21.2" cy="21.6" r="1.35"/>
    </g>`;
}

/** Pin SVG coloreado con icono distinto por tipo. */
export function marcadorMapaUrl(tipo: TipoMarcadorMapa): string {
  const color = COLOR_MARCADOR[tipo];
  const svg = `<svg width="34" height="46" viewBox="0 0 34 46" xmlns="http://www.w3.org/2000/svg">
    <path d="M17 1C8.16 1 1 8.16 1 17c0 12.2 16 28 16 28s16-15.8 16-28C33 8.16 25.84 1 17 1z"
      fill="${color}" stroke="#ffffff" stroke-width="2"/>
    ${glifoInterior(tipo)}
  </svg>`;
  return svgDataUrl(svg);
}

export const MARCADOR_MAPA_SIZE = { width: 34, height: 46 };
export const MARCADOR_MAPA_ANCHOR = { x: 17, y: 44 };
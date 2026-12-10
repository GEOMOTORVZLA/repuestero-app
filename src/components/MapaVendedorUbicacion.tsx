import { GoogleMap, Marker, useLoadScript } from '@react-google-maps/api';
import {
  COLOR_MARCADOR,
  MARCADOR_MAPA_ANCHOR,
  MARCADOR_MAPA_SIZE,
  marcadorMapaUrl,
  type TipoMarcadorMapa,
} from '../utils/mapaMarcadores';

const LIBRARIES: never[] = [];
const DEFAULT_ZOOM = 17;

const containerStyle = {
  width: '100%',
  height: '220px',
  borderRadius: '12px',
};

export type TipoPuntoMapa = TipoMarcadorMapa;

type Props = {
  lat: number;
  lng: number;
  /** Nombre del negocio (alias legacy: nombreVendedor). */
  nombre?: string;
  nombreVendedor?: string;
  /** Ubicación del usuario para mostrar un segundo pin. */
  userLat?: number;
  userLng?: number;
  /** Color e icono del pin: tienda (negro), taller (azul), grúa (naranja). */
  tipoPunto?: TipoPuntoMapa;
};

export function MapVendedorUbicacion({
  lat,
  lng,
  nombre,
  nombreVendedor,
  userLat,
  userLng,
  tipoPunto = 'tienda',
}: Props) {
  const titulo = (nombreVendedor ?? nombre)?.trim() || 'Ubicación';
  const tieneUsuario =
    typeof userLat === 'number' &&
    Number.isFinite(userLat) &&
    typeof userLng === 'number' &&
    Number.isFinite(userLng);
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: apiKey || '',
    libraries: LIBRARIES,
  });

  if (!apiKey) {
    return (
      <div className="mapa-vendedor-fallback">
        <p>Mapa no disponible (falta clave de Google Maps).</p>
        <a
          href={`https://www.google.com/maps?q=${lat},${lng}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-mapa-externo"
        >
          Ver en Google Maps
        </a>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="mapa-vendedor-fallback">
        <p>No se pudo cargar el mapa.</p>
        <a
          href={`https://www.google.com/maps?q=${lat},${lng}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-mapa-externo"
        >
          Ver en Google Maps
        </a>
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="mapa-vendedor-fallback">
        <p>Cargando mapa…</p>
      </div>
    );
  }

  const center = { lat, lng };
  const iconUrl = marcadorMapaUrl(tipoPunto);

  return (
    <div className="mapa-vendedor-wrap">
      <GoogleMap
        mapContainerStyle={containerStyle}
        center={center}
        zoom={DEFAULT_ZOOM}
        options={{
          disableDefaultUI: true,
          zoomControl: true,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: false,
          clickableIcons: false,
        }}
      >
        <Marker
          position={center}
          title={titulo}
          icon={{
            url: iconUrl,
            scaledSize: new google.maps.Size(MARCADOR_MAPA_SIZE.width, MARCADOR_MAPA_SIZE.height),
            anchor: new google.maps.Point(MARCADOR_MAPA_ANCHOR.x, MARCADOR_MAPA_ANCHOR.y),
          }}
        />
        {tieneUsuario ? (
          <Marker
            position={{ lat: userLat!, lng: userLng! }}
            title="Tu ubicación"
          />
        ) : null}
      </GoogleMap>
      <a
        href={`https://www.google.com/maps?q=${lat},${lng}`}
        target="_blank"
        rel="noopener noreferrer"
        className="btn-mapa-externo"
        style={{
          borderColor: COLOR_MARCADOR[tipoPunto],
          color: COLOR_MARCADOR[tipoPunto],
        }}
      >
        Abrir en Google Maps
      </a>
    </div>
  );
}

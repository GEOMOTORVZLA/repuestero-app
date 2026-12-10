import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';
import { nombreTipoGrua } from '../data/tiposGrua';
import { abrirNavegacionGoogleMapsDesdeAqui, urlGoogleMapsDirSoloDestino } from '../utils/googleMapsNavegar';
import { mensajeWhatsappGrua, mensajeWhatsappTaller } from '../utils/linkWhatsAppGeomotor';
import { ordenarPorCercania, pedirUbicacionActual } from '../utils/ordenarPorCercania';
import type { VerticalVehiculo } from '../utils/verticalVehiculo';
import { BotonesWhatsappContacto } from './BotonesWhatsappContacto';
import { registrarEventoContacto } from '../services/eventoContactoFlujo';
import './CincoMasCercanos.css';

type FilaCercana = {
  id: string;
  nombre: string | null;
  nombre_comercial: string | null;
  especialidad?: string[] | null;
  tipos?: string[] | null;
  telefono: string | null;
  telefono_2?: string | null;
  telefono_3?: string | null;
  telefono_4?: string | null;
  latitud: number | null;
  longitud: number | null;
  distanciaKm?: number;
};

type Props = {
  tipo: 'taller' | 'grua';
  vertical: VerticalVehiculo;
};

const SELECT_TALLER =
  'id, nombre, nombre_comercial, especialidad, telefono, telefono_2, telefono_3, telefono_4, latitud, longitud';
const SELECT_GRUA =
  'id, nombre, nombre_comercial, tipos, telefono, telefono_2, telefono_3, telefono_4, latitud, longitud';
const LOTE = 200;
const MAX = 800;

function etiquetaNombre(f: FilaCercana) {
  return f.nombre_comercial || f.nombre || 'Sin nombre';
}

function etiquetaDetalle(tipo: Props['tipo'], f: FilaCercana) {
  if (tipo === 'taller') {
    const esp = (f.especialidad ?? []).filter(Boolean);
    return esp.length ? esp.slice(0, 3).join(' · ') : 'Taller';
  }
  const tipos = (f.tipos ?? []).filter(Boolean).map((t) => nombreTipoGrua(t));
  return tipos.length ? tipos.slice(0, 3).join(' · ') : 'Grúa';
}

function formatearKm(km: number | undefined) {
  if (km == null || !Number.isFinite(km)) return '—';
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${km < 10 ? km.toFixed(1) : Math.round(km)} km`;
}

export function CincoMasCercanos({ tipo, vertical }: Props) {
  const [filas, setFilas] = useState<FilaCercana[]>([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sinGps, setSinGps] = useState(false);
  const [expandido, setExpandido] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    setSinGps(false);
    setExpandido(null);

    const ubicacionPromesa = pedirUbicacionActual();
    const filasBrutas: FilaCercana[] = [];
    let errorConsulta = false;
    let desde = 0;

    while (desde < MAX) {
      const hasta = Math.min(desde + LOTE, MAX) - 1;
      const query =
        tipo === 'taller'
          ? supabase
              .from('talleres')
              .select(SELECT_TALLER)
              .eq('vertical', vertical)
              .not('latitud', 'is', null)
              .not('longitud', 'is', null)
              .range(desde, hasta)
          : supabase
              .from('gruas')
              .select(SELECT_GRUA)
              .not('latitud', 'is', null)
              .not('longitud', 'is', null)
              .range(desde, hasta);

      const { data, error: err } = await query;
      if (err) {
        errorConsulta = true;
        console.error(`Error cargando ${tipo}s cercanos:`, err);
        break;
      }
      const lote = ((data ?? []) as FilaCercana[]).filter((f) => f && typeof f.id === 'string');
      filasBrutas.push(...lote);
      if (lote.length < hasta - desde + 1) break;
      desde += lote.length;
    }

    const ubicacion = await ubicacionPromesa;
    if (errorConsulta) {
      setFilas([]);
      setError('No se pudo cargar el directorio cercano. Intenta de nuevo.');
      setCargando(false);
      return;
    }

    if (!ubicacion) {
      setFilas([]);
      setSinGps(true);
      setCargando(false);
      return;
    }

    const ordenadas = ordenarPorCercania(filasBrutas, ubicacion)
      .filter((f) => f.distanciaKm != null)
      .slice(0, 5);
    setFilas(ordenadas);
    setCargando(false);
  }, [tipo, vertical]);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  const titulo = tipo === 'taller' ? 'Los 5 talleres más cercanos' : 'Las 5 grúas más cercanas';
  const ayuda =
    tipo === 'taller'
      ? 'Usamos tu GPS para ordenar talleres publicados cerca de ti. Debajo puedes filtrar por especialidad y estado.'
      : 'Usamos tu GPS para ordenar grúas publicadas cerca de ti. Debajo puedes filtrar por tipo y estado.';

  return (
    <div className="cinco-cercanos">
      <div className="cinco-cercanos-cabeza">
        <h2>{titulo}</h2>
        <p>{ayuda}</p>
        <button type="button" className="cinco-cercanos-refrescar" onClick={() => void cargar()} disabled={cargando}>
          {cargando ? 'Buscando…' : 'Actualizar con mi ubicación'}
        </button>
      </div>

      {error && <p className="cinco-cercanos-aviso">{error}</p>}
      {sinGps && !cargando && (
        <p className="cinco-cercanos-aviso">
          Activa la ubicación del navegador para ver los 5 más cercanos. También puedes buscar por estado más abajo.
        </p>
      )}
      {!cargando && !error && !sinGps && filas.length === 0 && (
        <p className="cinco-cercanos-aviso">No hay negocios con ubicación cerca para mostrar todavía.</p>
      )}

      {filas.length > 0 && (
        <ol className="cinco-cercanos-lista">
          {filas.map((f, i) => {
            const abierta = expandido === f.id;
            const tieneMapa = f.latitud != null && f.longitud != null;
            return (
              <li key={f.id} className={abierta ? 'abierta' : undefined}>
                <b aria-hidden="true">{i + 1}</b>
                <div className="cinco-cercanos-info">
                  <button
                    type="button"
                    className="cinco-cercanos-nombre"
                    onClick={() => setExpandido(abierta ? null : f.id)}
                  >
                    <strong>{etiquetaNombre(f)}</strong>
                    <span>{etiquetaDetalle(tipo, f)}</span>
                  </button>
                  <div className="cinco-cercanos-acciones">
                    <button
                      type="button"
                      className="cinco-cercanos-btn"
                      onClick={() => setExpandido(abierta ? null : f.id)}
                    >
                      {abierta ? 'Ocultar contacto' : 'WhatsApp'}
                    </button>
                    {tieneMapa && (
                      <a
                        href={urlGoogleMapsDirSoloDestino(f.latitud!, f.longitud!)}
                        className="cinco-cercanos-btn cinco-cercanos-btn--mapa"
                        onClick={(e) => {
                          e.preventDefault();
                          abrirNavegacionGoogleMapsDesdeAqui(f.latitud!, f.longitud!);
                        }}
                      >
                        Cómo llegar
                      </a>
                    )}
                  </div>
                  {abierta && (
                    <div className="cinco-cercanos-contacto">
                      <BotonesWhatsappContacto
                        prefijo={tipo === 'taller' ? 'Taller' : 'Grúa'}
                        telefonos={f}
                        mensaje={tipo === 'taller' ? mensajeWhatsappTaller() : mensajeWhatsappGrua()}
                        onContacto={
                          tipo === 'taller'
                            ? () =>
                                registrarEventoContacto({
                                  tipo: 'whatsapp',
                                  origen: 'cinco_cercanos_talleres',
                                  tallerId: f.id,
                                })
                            : undefined
                        }
                      />
                    </div>
                  )}
                </div>
                <em>{formatearKm(f.distanciaKm)}</em>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}

import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { ESTADOS_VENEZUELA, getCiudadesPorEstado, valoresCiudadFiltroBd } from '../data/ciudadesVenezuela';
import { ESPECIALIDADES_TALLER, ESPECIALIDADES_TALLER_MOTO } from '../data/registroVenezuela';
import { PAGE_SIZE_TALLERES_BUSQUEDA } from '../constants/limitesConsultaPublica';
import { normalizeEspecialidadesTallerDb } from '../utils/tallerEspecialidades';
import { MapVendedorUbicacion } from './MapaVendedorUbicacion';
import { ConteoListado } from './ConteoListado';
import {
  MENSAJE_AVISO_NAVEGACION_MAPS_TALLER,
  TEXTO_ENLACE_NAVEGACION_GOOGLE_MAPS,
} from '../constants/googleMapsNavUi';
import { abrirNavegacionGoogleMapsDesdeAqui, urlGoogleMapsDirSoloDestino } from '../utils/googleMapsNavegar';
import { mensajeWhatsappTaller } from '../utils/linkWhatsAppGeomotor';
import { BotonesWhatsappContacto } from './BotonesWhatsappContacto';
import { registrarEventoContacto } from '../services/eventoContactoFlujo';
import {
  abrirWhatsappConTexto,
  construirUrlTallerCompartido,
  esIdProductoUuid,
  mensajeWhatsappCompartirTaller,
  PARAM_TALLER_COMPARTIDO,
} from '../utils/enlaceCompartirProducto';
import { ordenarPorCercania, pedirUbicacionActual, type PuntoUsuario } from '../utils/ordenarPorCercania';
import './avisoSeleccionarEstado.css';
import './BusquedaRepuestos.css';
import './VendedoresCercaDeMi.css';
import './BusquedaTalleres.css';
import type { VerticalVehiculo } from '../utils/verticalVehiculo';
import { VERTICAL_AUTO } from '../utils/verticalVehiculo';

const SELECT_TALLER =
  'id, nombre, nombre_comercial, rif, especialidad, marca_vehiculo, acerca_de, estado, ciudad, telefono, telefono_2, telefono_3, telefono_4, email, direccion, latitud, longitud, metodos_pago';
const LOTE_TALLERES = 200;
const MAX_TALLERES = 1000;

function IconoCompartir() {
  return (
    <svg viewBox="0 0 24 24" width={22} height={22} aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z"
      />
    </svg>
  );
}

export interface Taller {
  id: string;
  nombre: string | null;
  nombre_comercial: string | null;
  rif: string | null;
  /** text[] en Supabase; el cliente acepta también string legacy */
  especialidad: string[] | string | null;
  marca_vehiculo: string | null;
  acerca_de: string | null;
  estado: string | null;
  ciudad: string | null;
  telefono: string | null;
  telefono_2?: string | null;
  telefono_3?: string | null;
  telefono_4?: string | null;
  email: string | null;
  direccion: string | null;
  latitud: number | null;
  longitud: number | null;
  metodos_pago: string[] | null;
  distanciaKm?: number;
}

interface BusquedaTalleresProps {
  onBuscar?: () => void;
  vertical?: VerticalVehiculo;
  especialidadInicial?: string;
}

export function BusquedaTalleres({
  onBuscar,
  vertical = VERTICAL_AUTO,
  especialidadInicial = '',
}: BusquedaTalleresProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [especialidad, setEspecialidad] = useState(especialidadInicial);
  const [estado, setEstado] = useState('');
  const [ciudad, setCiudad] = useState('');
  const [talleres, setTalleres] = useState<Taller[]>([]);
  const [limite, setLimite] = useState(PAGE_SIZE_TALLERES_BUSQUEDA);
  const [cargando, setCargando] = useState(false);
  const [buscado, setBuscado] = useState(false);
  const [avisoSeleccionarEstado, setAvisoSeleccionarEstado] = useState(false);
  const [ubicacionUsuario, setUbicacionUsuario] = useState<PuntoUsuario | null>(null);
  const [contactarTaller, setContactarTaller] = useState<Taller | null>(null);
  const especialidadesOpciones =
    vertical === 'moto' ? ESPECIALIDADES_TALLER_MOTO : ESPECIALIDADES_TALLER;
  const ciudadesOpciones = estado ? getCiudadesPorEstado(estado) : [];

  const construirQueryTalleres = (filtros?: {
    especialidad?: string;
    estado?: string;
    ciudad?: string;
  }) => {
    const espQ = filtros?.especialidad ?? especialidad;
    const estadoQ = filtros?.estado ?? estado;
    const ciudadQ = filtros?.ciudad ?? ciudad;
    let query = supabase.from('talleres').select(SELECT_TALLER).eq('vertical', vertical);

    if (espQ) {
      query = query.contains('especialidad', [espQ]);
    }
    if (estadoQ.trim()) {
      query = query.eq('estado', estadoQ);
    }
    if (ciudadQ && estadoQ.trim()) {
      const ciudadesBd = valoresCiudadFiltroBd(estadoQ, ciudadQ);
      query = ciudadesBd.length === 1 ? query.eq('ciudad', ciudadesBd[0]) : query.in('ciudad', ciudadesBd);
    }

    return query
      .order('nombre_comercial', { ascending: true, nullsFirst: false })
      .order('nombre', { ascending: true, nullsFirst: false })
      .order('id', { ascending: true });
  };

  const buscar = async (filtros?: {
    especialidad?: string;
    estado?: string;
    ciudad?: string;
    exigirEstado?: boolean;
  }) => {
    const espQ = filtros?.especialidad ?? especialidad;
    const estadoQ = filtros?.estado ?? estado;
    const ciudadQ = filtros?.ciudad ?? ciudad;
    const exigirEstado = filtros?.exigirEstado ?? !espQ.trim();

    onBuscar?.();
    setBuscado(true);
    setTalleres([]);
    setLimite(PAGE_SIZE_TALLERES_BUSQUEDA);
    setUbicacionUsuario(null);

    if (exigirEstado && !estadoQ.trim()) {
      setAvisoSeleccionarEstado(true);
      setCargando(false);
      return;
    }

    setAvisoSeleccionarEstado(false);
    setCargando(true);

    const ubicacionPromesa = pedirUbicacionActual();
    const filas: Taller[] = [];
    let errorConsulta = false;
    let desde = 0;
    while (desde < MAX_TALLERES) {
      const hasta = Math.min(desde + LOTE_TALLERES, MAX_TALLERES) - 1;
      const { data, error } = await construirQueryTalleres({
        especialidad: espQ,
        estado: estadoQ,
        ciudad: ciudadQ,
      }).range(desde, hasta);
      if (error) {
        errorConsulta = true;
        console.error('Error buscando talleres:', error);
        break;
      }
      const lote = ((data ?? []) as Taller[]).filter((t) => t && typeof t.id === 'string');
      filas.push(...lote);
      if (lote.length < hasta - desde + 1) break;
      desde += lote.length;
    }

    const ubicacion = await ubicacionPromesa;
    if (errorConsulta) {
      setTalleres([]);
    } else {
      setUbicacionUsuario(ubicacion);
      setTalleres(ordenarPorCercania(filas, ubicacion));
    }
    setCargando(false);
  };

  useEffect(() => {
    setEspecialidad(especialidadInicial);
    setBuscado(false);
    setTalleres([]);
    setLimite(PAGE_SIZE_TALLERES_BUSQUEDA);
    setUbicacionUsuario(null);
    setAvisoSeleccionarEstado(false);
    if (!especialidadInicial.trim()) return;
    void buscar({
      especialidad: especialidadInicial,
      estado: '',
      ciudad: '',
      exigirEstado: false,
    });
    // Solo reacciona a cambio de especialidad elegida en las tarjetas / vertical.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vertical, especialidadInicial]);

  const cargarMasTalleres = () => {
    setLimite((actual) => actual + PAGE_SIZE_TALLERES_BUSQUEDA);
  };

  const nombreTaller = (t: Taller) => t.nombre_comercial || t.nombre || 'Sin nombre';

  const abrirDetalleTaller = (t: Taller) => {
    setContactarTaller(t);
    registrarEventoContacto({
      tipo: 'contactar_modal',
      origen: 'busqueda_talleres',
      tallerId: t.id,
    });
  };
  const compartirTaller = (t: Taller) => {
    const url = construirUrlTallerCompartido(t.id, vertical);
    void abrirWhatsappConTexto(mensajeWhatsappCompartirTaller(nombreTaller(t), url, t.distanciaKm));
  };

  const cerrarContactar = useCallback(() => {
    setContactarTaller(null);
    if (!searchParams.has(PARAM_TALLER_COMPARTIDO)) return;
    const next = new URLSearchParams(searchParams);
    next.delete(PARAM_TALLER_COMPARTIDO);
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    const raw = searchParams.get(PARAM_TALLER_COMPARTIDO)?.trim() ?? '';
    if (!esIdProductoUuid(raw)) return;
    let vivo = true;
    void (async () => {
      const [respuesta, ubicacion] = await Promise.all([
        supabase.from('talleres').select(SELECT_TALLER).eq('id', raw).eq('vertical', vertical).maybeSingle(),
        pedirUbicacionActual(),
      ]);
      if (!vivo || respuesta.error || !respuesta.data || typeof respuesta.data.id !== 'string') return;
      if (ubicacion) setUbicacionUsuario(ubicacion);
      const taller = respuesta.data as Taller;
      setContactarTaller(taller);
      registrarEventoContacto({
        tipo: 'contactar_modal',
        origen: 'busqueda_talleres',
        tallerId: taller.id,
      });
    })();
    return () => {
      vivo = false;
    };
  }, [searchParams, vertical]);

  useEffect(() => {
    if (!contactarTaller) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') cerrarContactar();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [contactarTaller, cerrarContactar]);

  const cerrarPanelResultadosTalleres = useCallback(() => {
    setBuscado(false);
    setTalleres([]);
    setLimite(PAGE_SIZE_TALLERES_BUSQUEDA);
    setUbicacionUsuario(null);
    setAvisoSeleccionarEstado(false);
  }, []);

  useEffect(() => {
    if (!buscado) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [buscado]);

  useEffect(() => {
    if (!buscado) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (contactarTaller) return;
      cerrarPanelResultadosTalleres();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [buscado, contactarTaller, cerrarPanelResultadosTalleres]);

  const tieneUbicacion = (t: Taller) =>
    t.latitud != null && t.longitud != null;
  const talleresVisibles = talleres.slice(0, limite);
  const hayMasTalleres = limite < talleres.length;

  return (
    <div className="busqueda-talleres" id="buscar-talleres">
      <div className="busqueda-talleres-filtros">
        <div className="busqueda-talleres-campo">
          <label htmlFor="taller-especialidad">Especialidad</label>
          <select
            id="taller-especialidad"
            value={especialidad}
            onChange={(e) => {
              setEspecialidad(e.target.value);
              setBuscado(false);
              setTalleres([]);
              setLimite(PAGE_SIZE_TALLERES_BUSQUEDA);
              setUbicacionUsuario(null);
              setAvisoSeleccionarEstado(false);
            }}
          >
            <option value="">Todas</option>
            {especialidadesOpciones.map((esp) => (
              <option key={esp} value={esp}>{esp}</option>
            ))}
          </select>
        </div>
        <div className="busqueda-talleres-campo">
          <label htmlFor="taller-estado">Estado</label>
          <select
            id="taller-estado"
            value={estado}
            onChange={(e) => {
              setEstado(e.target.value);
              setCiudad('');
              setAvisoSeleccionarEstado(false);
              setBuscado(false);
              setTalleres([]);
              setLimite(PAGE_SIZE_TALLERES_BUSQUEDA);
              setUbicacionUsuario(null);
            }}
          >
            <option value="">Selecciona el estado</option>
            {ESTADOS_VENEZUELA.map((e) => (
              <option key={e} value={e}>{e}</option>
            ))}
          </select>
        </div>
        <div className="busqueda-talleres-campo">
          <label htmlFor="taller-ciudad">Ciudad</label>
          <select
            id="taller-ciudad"
            value={ciudad}
            onChange={(e) => {
              setCiudad(e.target.value);
              setBuscado(false);
              setTalleres([]);
              setLimite(PAGE_SIZE_TALLERES_BUSQUEDA);
              setUbicacionUsuario(null);
              setAvisoSeleccionarEstado(false);
            }}
            disabled={!estado}
          >
            <option value="">Todas</option>
            {ciudadesOpciones.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <button
          type="button"
          className="busqueda-talleres-btn"
          onClick={() => void buscar()}
          disabled={cargando}
        >
          {cargando ? 'Buscando…' : 'Buscar'}
        </button>
      </div>

      {buscado && (
        <div
          className="resultados-busqueda-pagina-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="busqueda-talleres-overlay-titulo"
          onClick={(e) => {
            if (e.target === e.currentTarget) cerrarPanelResultadosTalleres();
          }}
        >
          <div
            className="resultados-busqueda-pagina-panel"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="resultados-busqueda-pagina-panel-header">
              <h3 id="busqueda-talleres-overlay-titulo">Talleres</h3>
              <button
                type="button"
                className="resultados-busqueda-pagina-panel-cerrar"
                onClick={cerrarPanelResultadosTalleres}
              >
                Cerrar
              </button>
            </div>
            <div className="resultados-busqueda-pagina-panel-scroll">
              {cargando ? (
                <p className="busqueda-talleres-mensaje">Buscando talleres…</p>
              ) : avisoSeleccionarEstado ? (
                <p className="aviso-seleccionar-estado" role="status">
                  Debes seleccionar un estado
                </p>
              ) : talleres.length === 0 ? (
                <p className="busqueda-talleres-sin-resultados">
                  No hay talleres con estos filtros: revisa <strong>estado</strong> y <strong>ciudad</strong>.
                </p>
              ) : (
                <div className="busqueda-talleres-resultados busqueda-talleres-resultados--en-overlay">
                  <p className="busqueda-talleres-orden" role="status">
                    {ubicacionUsuario
                      ? 'Del más cercano al más lejano según tu ubicación.'
                      : 'Activa la ubicación para ver la distancia y ordenarlos del más cercano al más lejano.'}
                  </p>
                  <div className="busqueda-talleres-grid">
                    {talleresVisibles.map((t) => {
                      const espList = normalizeEspecialidadesTallerDb(t.especialidad);
                      const labelCard = `Ver datos de ${nombreTaller(t)}`;
                      return (
                        <article key={t.id} className="vendedores-cerca-card busqueda-talleres-card">
                          <button
                            type="button"
                            className="busqueda-talleres-card-resumen"
                            onClick={() => abrirDetalleTaller(t)}
                            aria-label={labelCard}
                          >
                            <div className="vendedores-cerca-card-cuerpo busqueda-talleres-card-cuerpo-solo">
                              <div className="vendedores-cerca-card-info">
                                <div className="busqueda-servicio-card-cabeza">
                                  <h4 className="vendedores-cerca-card-nombre">{nombreTaller(t)}</h4>
                                  {t.distanciaKm != null && (
                                    <span className="busqueda-servicio-card-km">
                                      {t.distanciaKm.toFixed(1)} km
                                    </span>
                                  )}
                                </div>
                                <div className="vendedores-cerca-card-meta">
                                  {(t.ciudad || t.estado) && (
                                    <span className="vendedores-cerca-card-ubicacion">
                                      {[t.ciudad, t.estado].filter(Boolean).join(', ')}
                                    </span>
                                  )}
                                  <span className="vendedores-cerca-card-subtitulo">Taller</span>
                                </div>
                                {espList.length > 0 && (
                                  <div className="busqueda-talleres-card-especialidades">
                                    <span className="busqueda-talleres-card-especialidades-label">
                                      Especialidades
                                    </span>
                                    <p className="busqueda-talleres-card-especialidades-texto">
                                      {espList.join(' · ')}
                                    </p>
                                  </div>
                                )}
                              </div>
                            </div>
                          </button>
                          <button
                            type="button"
                            className="vendedores-cerca-card-compartir busqueda-talleres-card-compartir"
                            onClick={() => compartirTaller(t)}
                            title="Compartir este taller por WhatsApp"
                            aria-label={`Compartir ${nombreTaller(t)} por WhatsApp`}
                          >
                            <IconoCompartir />
                          </button>
                        </article>
                      );
                    })}
                  </div>
                  {(hayMasTalleres || talleres.length > 0) && (
                    <div className="vendedores-cerca-cargar-mas">
                      <ConteoListado mostrados={talleresVisibles.length} total={talleres.length}>
                        {hayMasTalleres && (
                          <button
                            type="button"
                            className="vendedores-cerca-cargar-mas-btn"
                            onClick={cargarMasTalleres}
                          >
                            Ver más talleres
                          </button>
                        )}
                      </ConteoListado>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {contactarTaller && (
        <div
          className="busqueda-repuestos-modal-overlay busqueda-repuestos-modal-overlay--detalle"
          onClick={cerrarContactar}
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-taller-titulo"
        >
          <div
            className="busqueda-repuestos-modal vendedores-cerca-modal-contactar busqueda-repuestos-modal--panel"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="busqueda-repuestos-modal-header-bar">
              <h3 id="modal-taller-titulo" className="busqueda-repuestos-modal-header-titulo">
                Datos del taller
              </h3>
              <button
                type="button"
                className="busqueda-repuestos-modal-cerrar-x"
                onClick={cerrarContactar}
                aria-label="Cerrar ventana"
              >
                ×
              </button>
            </div>
            <div className="busqueda-repuestos-modal-body-scroll">
            <div className="busqueda-repuestos-modal-producto-box">
              <div className="busqueda-repuestos-modal-datos">
                <p className="busqueda-repuestos-modal-linea">
                  <span className="busqueda-repuestos-modal-etiqueta">Nombre comercial</span>
                  <span className="busqueda-repuestos-modal-valor-negrita">{nombreTaller(contactarTaller)}</span>
                </p>
                {contactarTaller.rif != null && String(contactarTaller.rif).trim() !== '' && (
                  <p className="busqueda-repuestos-modal-linea">
                    <span className="busqueda-repuestos-modal-etiqueta">RIF</span>
                    <span>{contactarTaller.rif}</span>
                  </p>
                )}
                {(contactarTaller.ciudad || contactarTaller.estado) && (
                  <p className="busqueda-repuestos-modal-linea">
                    <span className="busqueda-repuestos-modal-etiqueta">Ubicación</span>
                    <span>{[contactarTaller.ciudad, contactarTaller.estado].filter(Boolean).join(', ')}</span>
                  </p>
                )}
                {contactarTaller.email && (
                  <p className="busqueda-repuestos-modal-linea">
                    <span className="busqueda-repuestos-modal-etiqueta">Correo</span>
                    <span>{contactarTaller.email}</span>
                  </p>
                )}
                {contactarTaller.direccion && (
                  <p className="busqueda-repuestos-modal-linea">
                    <span className="busqueda-repuestos-modal-etiqueta">Dirección</span>
                    <span>{contactarTaller.direccion}</span>
                  </p>
                )}
                {(() => {
                  const list = normalizeEspecialidadesTallerDb(contactarTaller.especialidad);
                  if (!list.length) return null;
                  return (
                    <div className="busqueda-repuestos-modal-linea busqueda-repuestos-modal-metodos-pago">
                      <span className="busqueda-repuestos-modal-etiqueta">Especialidades</span>
                      <div className="busqueda-repuestos-modal-metodos-pago-lista">
                        {list.map((esp) => (
                          <span key={esp} className="busqueda-repuestos-modal-metodo-pago-chip">
                            {esp}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })()}
                {contactarTaller.marca_vehiculo && (
                  <p className="busqueda-repuestos-modal-linea">
                    <span className="busqueda-repuestos-modal-etiqueta">Marca de vehículos</span>
                    <span>{contactarTaller.marca_vehiculo}</span>
                  </p>
                )}
                {contactarTaller.acerca_de && (
                  <p className="busqueda-repuestos-modal-linea busqueda-talleres-modal-acerca">
                    <span className="busqueda-repuestos-modal-etiqueta busqueda-talleres-modal-acerca-etiq">
                      Acerca del taller
                    </span>
                    <span className="busqueda-talleres-modal-acerca-texto">{contactarTaller.acerca_de}</span>
                  </p>
                )}
                {Array.isArray(contactarTaller.metodos_pago) && contactarTaller.metodos_pago.length > 0 && (
                  <div className="busqueda-repuestos-modal-linea busqueda-repuestos-modal-metodos-pago">
                    <span className="busqueda-repuestos-modal-etiqueta">Formas de pago</span>
                    <div className="busqueda-repuestos-modal-metodos-pago-lista">
                      {contactarTaller.metodos_pago.map((m) => (
                        <span key={m} className="busqueda-repuestos-modal-metodo-pago-chip">
                          {m}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {tieneUbicacion(contactarTaller) && (
              <>
                <h4 className="busqueda-repuestos-modal-titulo-seccion">Ubicación</h4>
                <MapVendedorUbicacion
                  lat={contactarTaller.latitud!}
                  lng={contactarTaller.longitud!}
                  nombreVendedor={nombreTaller(contactarTaller)}
                  tipoPunto="taller"
                  userLat={ubicacionUsuario?.lat}
                  userLng={ubicacionUsuario?.lng}
                />
              </>
            )}

            <div className="busqueda-repuestos-modal-botones">
              {contactarTaller && (
                <BotonesWhatsappContacto
                  prefijo="Taller"
                  telefonos={contactarTaller}
                  mensaje={mensajeWhatsappTaller()}
                  onContacto={() =>
                    registrarEventoContacto({
                      tipo: 'whatsapp',
                      origen: 'busqueda_talleres',
                      tallerId: contactarTaller.id,
                    })
                  }
                />
              )}
            </div>
            {tieneUbicacion(contactarTaller) && (
              <div className="vendedores-cerca-modal-ruta">
                <p className="maps-nav-aviso-confirmacion" role="note">
                  {MENSAJE_AVISO_NAVEGACION_MAPS_TALLER}
                </p>
                <a
                  href={urlGoogleMapsDirSoloDestino(contactarTaller.latitud!, contactarTaller.longitud!)}
                  className="vendedores-cerca-modal-ruta-btn"
                  onClick={(e) => {
                    e.preventDefault();
                    abrirNavegacionGoogleMapsDesdeAqui(contactarTaller.latitud!, contactarTaller.longitud!);
                  }}
                >
                  {TEXTO_ENLACE_NAVEGACION_GOOGLE_MAPS}
                </a>
              </div>
            )}
            <button type="button" className="busqueda-repuestos-modal-cerrar" onClick={cerrarContactar}>
              Cerrar
            </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

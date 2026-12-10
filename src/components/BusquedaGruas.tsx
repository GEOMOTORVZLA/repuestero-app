import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { ESTADOS_VENEZUELA, getCiudadesPorEstado, valoresCiudadFiltroBd } from '../data/ciudadesVenezuela';
import { nombreTipoGrua, TIPOS_GRUA, type TipoGruaId } from '../data/tiposGrua';
import { PAGE_SIZE_GRUAS_BUSQUEDA } from '../constants/limitesConsultaPublica';
import { MapVendedorUbicacion } from './MapaVendedorUbicacion';
import { ConteoListado } from './ConteoListado';
import {
  MENSAJE_AVISO_NAVEGACION_MAPS_GRUA,
  TEXTO_ENLACE_NAVEGACION_GOOGLE_MAPS,
} from '../constants/googleMapsNavUi';
import { abrirNavegacionGoogleMapsDesdeAqui, urlGoogleMapsDirSoloDestino } from '../utils/googleMapsNavegar';
import { mensajeWhatsappGrua } from '../utils/linkWhatsAppGeomotor';
import { BotonesWhatsappContacto } from './BotonesWhatsappContacto';
import {
  abrirWhatsappConTexto,
  construirUrlGruaCompartida,
  esIdProductoUuid,
  mensajeWhatsappCompartirGrua,
  PARAM_GRUA_COMPARTIDA,
} from '../utils/enlaceCompartirProducto';
import { ordenarPorCercania, pedirUbicacionActual, type PuntoUsuario } from '../utils/ordenarPorCercania';
import type { VerticalVehiculo } from '../utils/verticalVehiculo';
import { VERTICAL_AUTO } from '../utils/verticalVehiculo';

const SELECT_GRUA =
  'id, nombre, nombre_comercial, rif, tipos, servicio_24h, auxilio_vial, acerca_de, estado, ciudad, telefono, telefono_2, telefono_3, telefono_4, email, direccion, latitud, longitud';
const LOTE_GRUAS = 200;
const MAX_GRUAS = 1000;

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
import './avisoSeleccionarEstado.css';
import './BusquedaRepuestos.css';
import './VendedoresCercaDeMi.css';
import './BusquedaTalleres.css';
import './BusquedaGruas.css';

export type Grua = {
  id: string;
  nombre: string | null;
  nombre_comercial: string | null;
  rif: string | null;
  tipos: string[] | null;
  servicio_24h: boolean | null;
  auxilio_vial: boolean | null;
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
  distanciaKm?: number;
};

type BusquedaGruasProps = {
  vertical?: VerticalVehiculo;
  tipoInicial?: TipoGruaId | '';
};

function nombreGrua(g: Grua) {
  return g.nombre_comercial || g.nombre || 'Sin nombre';
}

export function BusquedaGruas({ vertical = VERTICAL_AUTO, tipoInicial = '' }: BusquedaGruasProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [tipo, setTipo] = useState<TipoGruaId | ''>(tipoInicial || (vertical === 'moto' ? 'motos' : ''));
  const [solo24h, setSolo24h] = useState(false);
  const [soloAuxilio, setSoloAuxilio] = useState(false);
  const [estado, setEstado] = useState('');
  const [ciudad, setCiudad] = useState('');
  const [gruas, setGruas] = useState<Grua[]>([]);
  const [limite, setLimite] = useState(PAGE_SIZE_GRUAS_BUSQUEDA);
  const [cargando, setCargando] = useState(false);
  const [buscado, setBuscado] = useState(false);
  const [avisoSeleccionarEstado, setAvisoSeleccionarEstado] = useState(false);
  const [errorDirectorio, setErrorDirectorio] = useState(false);
  const [ubicacionUsuario, setUbicacionUsuario] = useState<PuntoUsuario | null>(null);
  const [contactar, setContactar] = useState<Grua | null>(null);
  const ciudadesOpciones = estado ? getCiudadesPorEstado(estado) : [];

  const construirQuery = (
    filtros?: {
      tipo?: TipoGruaId | '';
      solo24h?: boolean;
      soloAuxilio?: boolean;
      estado?: string;
      ciudad?: string;
    },
  ) => {
    const tipoQ = filtros?.tipo ?? tipo;
    const h24 = filtros?.solo24h ?? solo24h;
    const auxilio = filtros?.soloAuxilio ?? soloAuxilio;
    const estadoQ = filtros?.estado ?? estado;
    const ciudadQ = filtros?.ciudad ?? ciudad;
    let query = supabase.from('gruas').select(SELECT_GRUA);

    if (tipoQ) query = query.contains('tipos', [tipoQ]);
    if (h24) query = query.eq('servicio_24h', true);
    if (auxilio) query = query.eq('auxilio_vial', true);
    if (estadoQ.trim()) {
      query = query.eq('estado', estadoQ);
      if (ciudadQ) {
        const ciudadesBd = valoresCiudadFiltroBd(estadoQ, ciudadQ);
        query =
          ciudadesBd.length === 1 ? query.eq('ciudad', ciudadesBd[0]) : query.in('ciudad', ciudadesBd);
      }
    }

    return query
      .order('nombre_comercial', { ascending: true, nullsFirst: false })
      .order('nombre', { ascending: true, nullsFirst: false })
      .order('id', { ascending: true });
  };

  const buscar = async (filtros?: {
    tipo?: TipoGruaId | '';
    solo24h?: boolean;
    soloAuxilio?: boolean;
    estado?: string;
    ciudad?: string;
    exigirEstado?: boolean;
  }) => {
    const tipoQ = filtros?.tipo ?? tipo;
    const estadoQ = filtros?.estado ?? estado;
    const exigirEstado = filtros?.exigirEstado ?? !tipoQ;

    setBuscado(true);
    setGruas([]);
    setLimite(PAGE_SIZE_GRUAS_BUSQUEDA);
    setUbicacionUsuario(null);
    setErrorDirectorio(false);

    if (exigirEstado && !estadoQ.trim()) {
      setAvisoSeleccionarEstado(true);
      setCargando(false);
      return;
    }

    setAvisoSeleccionarEstado(false);
    setCargando(true);

    const ubicacionPromesa = pedirUbicacionActual();
    const filas: Grua[] = [];
    let errorConsulta = false;
    let desde = 0;
    while (desde < MAX_GRUAS) {
      const hasta = Math.min(desde + LOTE_GRUAS, MAX_GRUAS) - 1;
      const { data, error } = await construirQuery({
        ...filtros,
        tipo: tipoQ,
        estado: estadoQ,
        ciudad: filtros?.ciudad ?? ciudad,
      }).range(desde, hasta);
      if (error) {
        errorConsulta = true;
        console.error('Error buscando grúas:', error);
        break;
      }
      const lote = ((data ?? []) as Grua[]).filter((g) => g && typeof g.id === 'string');
      filas.push(...lote);
      if (lote.length < hasta - desde + 1) break;
      desde += lote.length;
    }

    const ubicacion = await ubicacionPromesa;
    if (errorConsulta) {
      setGruas([]);
      setErrorDirectorio(true);
    } else {
      setUbicacionUsuario(ubicacion);
      setGruas(ordenarPorCercania(filas, ubicacion));
    }
    setCargando(false);
  };

  useEffect(() => {
    const tipoElegido = tipoInicial || (vertical === 'moto' ? 'motos' : '');
    setTipo(tipoElegido);
    setSolo24h(false);
    setSoloAuxilio(false);
    setBuscado(false);
    setGruas([]);
    setLimite(PAGE_SIZE_GRUAS_BUSQUEDA);
    setUbicacionUsuario(null);
    setAvisoSeleccionarEstado(false);
    setErrorDirectorio(false);
    if (!tipoInicial) return;
    void buscar({
      tipo: tipoInicial,
      estado: '',
      ciudad: '',
      exigirEstado: false,
    });
    // Solo reacciona a cambio de tipo elegido en las tarjetas / vertical.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vertical, tipoInicial]);

  const cargarMas = () => {
    setLimite((actual) => actual + PAGE_SIZE_GRUAS_BUSQUEDA);
  };

  const cerrarPanel = useCallback(() => {
    setBuscado(false);
    setGruas([]);
    setLimite(PAGE_SIZE_GRUAS_BUSQUEDA);
    setUbicacionUsuario(null);
    setAvisoSeleccionarEstado(false);
    setErrorDirectorio(false);
  }, []);

  useEffect(() => {
    if (!buscado && !contactar) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [buscado, contactar]);

  const cerrarContactar = useCallback(() => {
    setContactar(null);
    if (!searchParams.has(PARAM_GRUA_COMPARTIDA)) return;
    const next = new URLSearchParams(searchParams);
    next.delete(PARAM_GRUA_COMPARTIDA);
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    const raw = searchParams.get(PARAM_GRUA_COMPARTIDA)?.trim() ?? '';
    if (!esIdProductoUuid(raw)) return;
    let vivo = true;
    void (async () => {
      const [respuesta, ubicacion] = await Promise.all([
        supabase.from('gruas').select(SELECT_GRUA).eq('id', raw).maybeSingle(),
        pedirUbicacionActual(),
      ]);
      if (!vivo || respuesta.error || !respuesta.data || typeof respuesta.data.id !== 'string') return;
      if (ubicacion) setUbicacionUsuario(ubicacion);
      setContactar(respuesta.data as Grua);
    })();
    return () => {
      vivo = false;
    };
  }, [searchParams]);

  useEffect(() => {
    if (!buscado && !contactar) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (contactar) {
        cerrarContactar();
        return;
      }
      cerrarPanel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [buscado, contactar, cerrarPanel, cerrarContactar]);

  const tieneUbicacion = (g: Grua) => g.latitud != null && g.longitud != null;
  const gruasVisibles = gruas.slice(0, limite);
  const hayMas = limite < gruas.length;

  const compartirGrua = (g: Grua) => {
    const url = construirUrlGruaCompartida(g.id, vertical);
    void abrirWhatsappConTexto(mensajeWhatsappCompartirGrua(nombreGrua(g), url, g.distanciaKm));
  };

  const resetLista = () => {
    setBuscado(false);
    setGruas([]);
    setLimite(PAGE_SIZE_GRUAS_BUSQUEDA);
    setUbicacionUsuario(null);
    setAvisoSeleccionarEstado(false);
  };

  const filtrosTipoOverlay = (
    <>
      <div className="busqueda-gruas-tipos busqueda-gruas-tipos--overlay" role="group" aria-label="Tipo de grúa">
        {TIPOS_GRUA.map((t) => {
          const activo = tipo === t.id;
          return (
            <button
              key={t.id}
              type="button"
              className={`busqueda-gruas-tipo${activo ? ' busqueda-gruas-tipo--activo' : ''}`}
              aria-pressed={activo}
              onClick={() => {
                const next = activo ? '' : t.id;
                setTipo(next);
                void buscar({ tipo: next });
              }}
            >
              <span className="busqueda-gruas-tipo-nombre">{t.nombre}</span>
              <span className="busqueda-gruas-tipo-desc">{t.descripcion}</span>
            </button>
          );
        })}
      </div>
      <div className="busqueda-gruas-badges busqueda-gruas-badges--overlay">
        <button
          type="button"
          className={`busqueda-gruas-badge${solo24h ? ' busqueda-gruas-badge--activo' : ''}`}
          aria-pressed={solo24h}
          onClick={() => {
            const next = !solo24h;
            setSolo24h(next);
            void buscar({ solo24h: next });
          }}
        >
          Servicio 24 horas
        </button>
        <button
          type="button"
          className={`busqueda-gruas-badge${soloAuxilio ? ' busqueda-gruas-badge--activo' : ''}`}
          aria-pressed={soloAuxilio}
          onClick={() => {
            const next = !soloAuxilio;
            setSoloAuxilio(next);
            void buscar({ soloAuxilio: next });
          }}
        >
          Auxilio vial (sin arrastre)
        </button>
      </div>
    </>
  );

  return (
    <div className="busqueda-gruas" id="buscar-gruas">
      <div className="busqueda-talleres-filtros">
        <div className="busqueda-talleres-campo">
          <label htmlFor="grua-estado">Estado</label>
          <select
            id="grua-estado"
            value={estado}
            onChange={(e) => {
              setEstado(e.target.value);
              setCiudad('');
              resetLista();
            }}
          >
            <option value="">Selecciona el estado</option>
            {ESTADOS_VENEZUELA.map((e) => (
              <option key={e} value={e}>
                {e}
              </option>
            ))}
          </select>
        </div>
        <div className="busqueda-talleres-campo">
          <label htmlFor="grua-ciudad">Ciudad</label>
          <select
            id="grua-ciudad"
            value={ciudad}
            onChange={(e) => {
              setCiudad(e.target.value);
              resetLista();
            }}
            disabled={!estado}
          >
            <option value="">Todas</option>
            {ciudadesOpciones.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <button type="button" className="busqueda-talleres-btn busqueda-gruas-btn" onClick={() => void buscar()} disabled={cargando}>
          {cargando ? 'Buscando…' : 'Buscar grúa'}
        </button>
      </div>

      {buscado && (
        <div
          className="resultados-busqueda-pagina-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="busqueda-gruas-overlay-titulo"
          onClick={(e) => {
            if (e.target === e.currentTarget) cerrarPanel();
          }}
        >
          <div className="resultados-busqueda-pagina-panel" onClick={(e) => e.stopPropagation()}>
            <div className="resultados-busqueda-pagina-panel-header">
              <h3 id="busqueda-gruas-overlay-titulo">Grúas y emergencias</h3>
              <button type="button" className="resultados-busqueda-pagina-panel-cerrar" onClick={cerrarPanel}>
                Cerrar
              </button>
            </div>
            <div className="resultados-busqueda-pagina-panel-scroll">
              {!avisoSeleccionarEstado ? filtrosTipoOverlay : null}
              {cargando ? (
                <p className="busqueda-talleres-mensaje">Buscando servicios de emergencia…</p>
              ) : avisoSeleccionarEstado ? (
                <p className="aviso-seleccionar-estado" role="status">
                  Debes seleccionar un estado
                </p>
              ) : errorDirectorio ? (
                <p className="busqueda-talleres-sin-resultados">
                  El directorio de grúas se está activando. Mientras tanto puedes escribir a Geomotor por WhatsApp.
                </p>
              ) : gruas.length === 0 ? (
                <p className="busqueda-talleres-sin-resultados">
                  No hay grúas con estos filtros. Revisa el tipo, el estado y si pediste 24 horas o auxilio vial.
                </p>
              ) : (
                <div className="busqueda-talleres-resultados busqueda-talleres-resultados--en-overlay">
                  <p className="busqueda-talleres-orden" role="status">
                    {ubicacionUsuario
                      ? 'Del más cercano al más lejano según tu ubicación.'
                      : 'Activa la ubicación para ver la distancia y ordenarlos del más cercano al más lejano.'}
                  </p>
                  <div className="busqueda-talleres-grid">
                    {gruasVisibles.map((g) => {
                      const tipos = Array.isArray(g.tipos) ? g.tipos : [];
                      return (
                        <article key={g.id} className="vendedores-cerca-card busqueda-talleres-card">
                          <button
                            type="button"
                            className="busqueda-talleres-card-resumen"
                            onClick={() => setContactar(g)}
                            aria-label={`Ver datos de ${nombreGrua(g)}`}
                          >
                            <div className="vendedores-cerca-card-cuerpo busqueda-talleres-card-cuerpo-solo">
                              <div className="vendedores-cerca-card-info">
                                <div className="busqueda-servicio-card-cabeza">
                                  <h4 className="vendedores-cerca-card-nombre">{nombreGrua(g)}</h4>
                                  {g.distanciaKm != null && (
                                    <span className="busqueda-servicio-card-km">
                                      {g.distanciaKm.toFixed(1)} km
                                    </span>
                                  )}
                                </div>
                                <div className="vendedores-cerca-card-meta">
                                  {(g.ciudad || g.estado) && (
                                    <span className="vendedores-cerca-card-ubicacion">
                                      {[g.ciudad, g.estado].filter(Boolean).join(', ')}
                                    </span>
                                  )}
                                  <span className="vendedores-cerca-card-subtitulo">Grúa</span>
                                </div>
                                <div className="busqueda-gruas-card-chips">
                                  {g.servicio_24h ? <span className="busqueda-gruas-chip">24 h</span> : null}
                                  {g.auxilio_vial ? <span className="busqueda-gruas-chip">Auxilio</span> : null}
                                  {tipos.map((id) => (
                                    <span key={id} className="busqueda-gruas-chip busqueda-gruas-chip--tipo">
                                      {nombreTipoGrua(id)}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </button>
                          <button
                            type="button"
                            className="vendedores-cerca-card-compartir busqueda-talleres-card-compartir"
                            onClick={() => compartirGrua(g)}
                            title="Compartir esta grúa por WhatsApp"
                            aria-label={`Compartir ${nombreGrua(g)} por WhatsApp`}
                          >
                            <IconoCompartir />
                          </button>
                        </article>
                      );
                    })}
                  </div>
                  {(hayMas || gruas.length > 0) && (
                    <div className="vendedores-cerca-cargar-mas">
                      <ConteoListado mostrados={gruasVisibles.length} total={gruas.length}>
                      {hayMas && (
                      <button
                        type="button"
                        className="vendedores-cerca-cargar-mas-btn"
                        onClick={cargarMas}
                      >
                        Ver más grúas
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

      {contactar && (
        <div
          className="busqueda-repuestos-modal-overlay busqueda-repuestos-modal-overlay--detalle"
          onClick={cerrarContactar}
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-grua-titulo"
        >
          <div
            className="busqueda-repuestos-modal vendedores-cerca-modal-contactar busqueda-repuestos-modal--panel"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="busqueda-repuestos-modal-header-bar">
              <h3 id="modal-grua-titulo" className="busqueda-repuestos-modal-header-titulo">
                Datos de la grúa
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
                    <span className="busqueda-repuestos-modal-valor-negrita">{nombreGrua(contactar)}</span>
                  </p>
                  {(contactar.ciudad || contactar.estado) && (
                    <p className="busqueda-repuestos-modal-linea">
                      <span className="busqueda-repuestos-modal-etiqueta">Ubicación</span>
                      <span>{[contactar.ciudad, contactar.estado].filter(Boolean).join(', ')}</span>
                    </p>
                  )}
                  {contactar.direccion && (
                    <p className="busqueda-repuestos-modal-linea">
                      <span className="busqueda-repuestos-modal-etiqueta">Dirección</span>
                      <span>{contactar.direccion}</span>
                    </p>
                  )}
                  {Array.isArray(contactar.tipos) && contactar.tipos.length > 0 && (
                    <div className="busqueda-repuestos-modal-linea busqueda-repuestos-modal-metodos-pago">
                      <span className="busqueda-repuestos-modal-etiqueta">Tipos de grúa</span>
                      <div className="busqueda-repuestos-modal-metodos-pago-lista">
                        {contactar.tipos.map((id) => (
                          <span key={id} className="busqueda-repuestos-modal-metodo-pago-chip">
                            {nombreTipoGrua(id)}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {contactar.acerca_de && (
                    <p className="busqueda-repuestos-modal-linea busqueda-talleres-modal-acerca">
                      <span className="busqueda-repuestos-modal-etiqueta">Acerca del servicio</span>
                      <span className="busqueda-talleres-modal-acerca-texto">{contactar.acerca_de}</span>
                    </p>
                  )}
                </div>
              </div>

              {tieneUbicacion(contactar) && (
                <>
                  <h4 className="busqueda-repuestos-modal-titulo-seccion">Ubicación</h4>
                  <MapVendedorUbicacion
                    lat={contactar.latitud!}
                    lng={contactar.longitud!}
                    nombreVendedor={nombreGrua(contactar)}
                    tipoPunto="grua"
                    userLat={ubicacionUsuario?.lat}
                    userLng={ubicacionUsuario?.lng}
                  />
                </>
              )}

              <div className="busqueda-repuestos-modal-botones">
                <BotonesWhatsappContacto
                  prefijo="Grúa"
                  telefonos={contactar}
                  mensaje={mensajeWhatsappGrua()}
                />
              </div>
              {tieneUbicacion(contactar) && (
                <div className="vendedores-cerca-modal-ruta">
                  <p className="maps-nav-aviso-confirmacion" role="note">
                    {MENSAJE_AVISO_NAVEGACION_MAPS_GRUA}
                  </p>
                  <a
                    href={urlGoogleMapsDirSoloDestino(contactar.latitud!, contactar.longitud!)}
                    className="vendedores-cerca-modal-ruta-btn"
                    onClick={(e) => {
                      e.preventDefault();
                      abrirNavegacionGoogleMapsDesdeAqui(contactar.latitud!, contactar.longitud!);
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

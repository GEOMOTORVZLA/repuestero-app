import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../supabaseClient';
import { urlsFotosProducto } from '../utils/productoImagenesExtra';
import { EspecialidadTallerCeldaAdmin } from './EspecialidadTallerCeldaAdmin';
import { ImagenProducto } from './ImagenProducto';
import { ConteoListado } from './ConteoListado';
import { GestionFotosAdmin } from './GestionFotosAdmin';
import { AdminCeldaAutorizacionWeb } from './AdminCeldaAutorizacionWeb';
import { AdminCeldaUbicacion } from './AdminCeldaUbicacion';
import { AdminCeldaUserId } from './AdminCeldaUserId';
import { AdminModalEditarUbicacion } from './AdminModalEditarUbicacion';
import {
  AdminModalEditarPerfilVendedor,
  type PerfilVendedorAdminEditable,
} from './AdminModalEditarPerfilVendedor';
import { EditarProducto, type ProductoEditable } from './EditarProducto';
import { etiquetaMoneda } from '../utils/monedaProducto';
import { formatearPrecioProducto } from '../utils/precioProducto';
import type { VerticalVehiculo } from '../utils/verticalVehiculo';
import { VERTICAL_AUTO, VERTICAL_MOTO } from '../utils/verticalVehiculo';
import { esTiendaVitrina, esUsuarioVitrina, vitrinaMuestraVisita } from '../utils/vitrinaVisita';
import { mensajeNegocioNoListoParaAprobar } from '../utils/validarDatosNegocio';
import { nombreTipoGrua } from '../data/tiposGrua';
import { ImportarProductosCSV } from './ImportarProductosCSV';
import { DescargarPublicacionesActivas } from './DescargarPublicacionesActivas';
import { CargaApifyAdmin } from './CargaApifyAdmin';
import { CrearUsuarioAdmin } from './CrearUsuarioAdmin';
import { DirectorioTalleresGruasAdmin } from './DirectorioTalleresGruasAdmin';
import { VisorMostrador } from './VisorMostrador';
import {
  aplicarTerminosTextoABusquedaTiendas,
  aplicarTerminosTextoAMisProductos,
  productoCoincideTextoFlexible,
} from '../utils/busquedaProductosTexto';
import {
  DIAS_PAUSA_STOCK_VENCIDO,
  DIAS_STOCK_SEMAFORO_VERDE,
} from '../utils/stockActualInventario';
import {
  claseSemaforoStockPorDias,
  diasDesdeFechaISO,
} from '../utils/stockActualInventario';
import './Dashboard.css';
import './MisProductos.css';

/** Tope por consulta en listados admin (vendedores, talleres, usuarios, compradores). */
const ADMIN_LIST_PAGE = 1000;
/** Filas máximas en el modal de detalle KPI (evita DOM enorme con miles de productos). */
const ADMIN_KPI_MODAL_ROWS = 250;
const ADMIN_TIENDAS_SELECT =
  'id, user_id, nombre, nombre_comercial, rif, telefono, email, estado, ciudad, latitud, longitud, bloqueado, aprobacion_estado, created_at, membresia_hasta, vertical';

const ADMIN_TALLERES_SELECT =
  'id, user_id, nombre, nombre_comercial, rif, especialidad, telefono, email, estado, ciudad, latitud, longitud, bloqueado, aprobacion_estado, created_at, membresia_hasta';

const ADMIN_GRUAS_SELECT =
  'id, user_id, nombre, nombre_comercial, rif, tipos, servicio_24h, auxilio_vial, telefono, email, estado, ciudad, direccion, latitud, longitud, acerca_de, bloqueado, aprobacion_estado, created_at, membresia_hasta';

type AdminKpiDetalle =
  | 'usuarios_total'
  | 'vendedores_total'
  | 'vendedores_suspendidos_impago'
  | 'talleres_suspendidos_impago'
  | 'talleres_total'
  | 'gruas_total'
  | 'compradores_total'
  | 'productos_activos'
  | 'productos_pausados_stock0'
  | 'productos_pausados_fecha'
  | 'productos_pausados_vendedor'
  | 'productos_total'
  | 'catalogo_auto'
  | 'catalogo_moto'
  | 'vendedores_pendientes'
  | 'talleres_pendientes'
  | 'gruas_pendientes'
  | 'productos_pendientes_web'
  | 'flujo_hoy_fichas';

type MotivoPausaProducto = 'stock0' | 'fecha' | 'vendedor';

/** Clasificación exclusiva: fecha > stock 0 > pausado por vendedor (manual). */
function clasificarMotivoPausa(p: { activo?: boolean | null; stock_actual?: number | null; pausado_por_stock_vencido?: boolean | null }): MotivoPausaProducto | null {
  if (p.activo === true) return null;
  if (p.pausado_por_stock_vencido === true) return 'fecha';
  if (p.stock_actual === 0) return 'stock0';
  return 'vendedor';
}

function esKpiDetallePausados(d: AdminKpiDetalle | null): d is
  | 'productos_pausados_stock0'
  | 'productos_pausados_fecha'
  | 'productos_pausados_vendedor' {
  return (
    d === 'productos_pausados_stock0' ||
    d === 'productos_pausados_fecha' ||
    d === 'productos_pausados_vendedor'
  );
}

function esKpiDetalleCatalogoVertical(
  d: AdminKpiDetalle | null
): d is 'catalogo_auto' | 'catalogo_moto' {
  return d === 'catalogo_auto' || d === 'catalogo_moto';
}

const MOTIVO_PAUSA_POR_KPI: Record<
  'productos_pausados_stock0' | 'productos_pausados_fecha' | 'productos_pausados_vendedor',
  MotivoPausaProducto
> = {
  productos_pausados_stock0: 'stock0',
  productos_pausados_fecha: 'fecha',
  productos_pausados_vendedor: 'vendedor',
};

const KPI_DETALLE_TITULO: Record<AdminKpiDetalle, string> = {
  usuarios_total: 'Usuarios (total)',
  vendedores_total: 'Vendedores — tiendas (total)',
  vendedores_suspendidos_impago: 'Vendedores suspendidos por impago',
  talleres_suspendidos_impago: 'Talleres suspendidos por impago',
  talleres_total: 'Talleres (total)',
  gruas_total: 'Grúas (total)',
  compradores_total: 'Compradores (total)',
  productos_activos: 'Productos activos',
  productos_pausados_stock0: 'Pausados por inventario 0',
  productos_pausados_fecha: 'Pausados por fecha',
  productos_pausados_vendedor: 'Pausado por vendedor',
  productos_total: 'Total productos',
  catalogo_auto: 'Catálogo automóvil',
  catalogo_moto: 'Catálogo motocicleta',
  vendedores_pendientes: 'Vendedores nuevos (últimos 5 días)',
  talleres_pendientes: 'Talleres nuevos (últimos 5 días)',
  gruas_pendientes: 'Grúas nuevas (últimos 5 días)',
  productos_pendientes_web: 'Productos por autorizar (web)',
  flujo_hoy_fichas: 'Fichas abiertas hoy',
};

/** Escapa % y _ para patrones ILIKE en filtros .or() de PostgREST */
function escapeIlikePatron(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/%/g, '\\%').replace(/_/g, '\\_');
}

function concatenarUnicosPorId<T extends { id: string }>(prev: T[], extra: T[]): T[] {
  const vistos = new Set(prev.map((x) => x.id));
  return [...prev, ...extra.filter((x) => !vistos.has(x.id))];
}

type AdminTab =
  | 'resumen'
  | 'usuarios'
  | 'productos'
  | 'fotos'
  | 'mostrador'
  | 'vendedores'
  | 'inventario_vendedores'
  | 'descarga_publicaciones'
  | 'apify'
  | 'crear_usuario'
  | 'directorio_talleres_gruas'
  | 'talleres'
  | 'gruas'
  | 'compradores';

const KPI_DETALLE_IR_TAB: Partial<Record<AdminKpiDetalle, AdminTab>> = {
  vendedores_total: 'vendedores',
  vendedores_suspendidos_impago: 'vendedores',
  talleres_suspendidos_impago: 'talleres',
  talleres_total: 'talleres',
  gruas_total: 'gruas',
  compradores_total: 'compradores',
  productos_activos: 'productos',
  productos_pausados_stock0: 'productos',
  productos_pausados_fecha: 'productos',
  productos_pausados_vendedor: 'productos',
  productos_total: 'productos',
  catalogo_auto: 'productos',
  catalogo_moto: 'productos',
  vendedores_pendientes: 'vendedores',
  talleres_pendientes: 'talleres',
  gruas_pendientes: 'gruas',
  productos_pendientes_web: 'productos',
};

type FilaFichaHoy = { clase: string; nombre: string | null; dueno: string | null; veces: number };
type FlujoConteoPeriodo = { modal: number; whatsapp: number; total: number };
type FlujoTopFila = { nombre?: string | null; total?: number };
type AdminFlujoContactos = {
  hoy: FlujoConteoPeriodo;
  d7: FlujoConteoPeriodo;
  d30: FlujoConteoPeriodo;
  top_vendedores: FlujoTopFila[];
  top_productos: FlujoTopFila[];
  top_talleres: FlujoTopFila[];
};

function tablaFlujoTop(titulo: string, filas: FlujoTopFila[] | undefined, vacio: string) {
  const list = filas ?? [];
  return (
    <div>
      <h3 className="dashboard-kpi-grupo-titulo">{titulo}</h3>
      {list.length === 0 ? (
        <p className="dashboard-texto-placeholder">{vacio}</p>
      ) : (
        <div className="dashboard-admin-table-wrap">
          <table className="dashboard-admin-table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Contactos</th>
              </tr>
            </thead>
            <tbody>
              {list.map((f, i) => (
                <tr key={`${f.nombre ?? 'fila'}-${i}`}>
                  <td className="dashboard-admin-texto-td">{f.nombre?.trim() || '—'}</td>
                  <td>{f.total ?? 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

type AdminConteoEstado = {
  estado: string;
  orden?: number;
  vendedores: number;
  talleres: number;
  gruas?: number;
  compradores: number;
};

function etiquetaPestañaAdmin(t: AdminTab): string {
  const m: Record<AdminTab, string> = {
    resumen: 'Inicio admin',
    usuarios: 'Usuarios',
    productos: 'Productos',
    fotos: 'Gestión de fotos',
    mostrador: 'Visor de mostrador',
    vendedores: 'Vendedores',
    inventario_vendedores: 'Inventario por vendedor',
    descarga_publicaciones: 'Descarga de publicaciones activas',
    apify: 'Apify',
    crear_usuario: 'Crear usuario',
    directorio_talleres_gruas: 'Crear talleres y grúas',
    talleres: 'Talleres',
    gruas: 'Grúas',
    compradores: 'Compradores',
  };
  return m[t];
}

type AdminKpis = {
  usuarios_total: number;
  vendedores_total: number;
  vendedores_suspendidos_impago?: number;
  talleres_suspendidos_impago?: number;
  talleres_total: number;
  gruas_total?: number;
  compradores_total: number;
  productos_total: number;
  productos_activos: number;
  /** Total pausados (compatibilidad con RPC anterior). */
  productos_pausados?: number;
  productos_pausados_stock0?: number;
  productos_pausados_fecha?: number;
  productos_pausados_vendedor?: number;
  productos_auto: number;
  productos_moto: number;
  tiendas_pendientes_aprobacion: number;
  talleres_pendientes_aprobacion: number;
  productos_pendientes_web: number;
};

type AprobacionEstado = 'pendiente' | 'aprobado' | 'rechazado';
type FiltroEstadoProductoGestion =
  | 'todos'
  | 'activos'
  | 'pausados'
  | 'por_aprobar'
  | 'agregado_reciente'
  | 'proximos_stock'
  | 'stock_vencido'
  | 'sin_fecha_stock';

const DIAS_PRODUCTO_AGREGADO_RECIENTE = 5;
/** Mismo criterio (5 días) para revisar registros nuevos de vendedores/talleres. */
const DIAS_REGISTRO_NUEVO_NEGOCIO = 5;

function esRegistroNegocioNuevo(createdAt: string | null | undefined): boolean {
  if (createdAt == null || String(createdAt).trim() === '') return false;
  const creado = new Date(createdAt).getTime();
  if (Number.isNaN(creado)) return false;
  const limiteMs = DIAS_REGISTRO_NUEVO_NEGOCIO * 24 * 60 * 60 * 1000;
  return Date.now() - creado <= limiteMs;
}

/** Acciones masivas del panel admin sobre productosFiltrados */
type AccionMasivaProductosAdmin = '' | 'activar' | 'pausar' | 'eliminar';

type AdminUsuario = {
  user_id: string;
  email: string | null;
  tipo_cuenta: string | null;
  role: string | null;
  nombre: string | null;
  telefono: string | null;
  creado_en: string | null;
  email_confirmed_at?: string | null;
  confirmation_sent_at?: string | null;
};

type AdminComprador = {
  user_id: string;
  email: string | null;
  nombre: string | null;
  nombre_comercial: string | null;
  rif: string | null;
  telefono: string | null;
  estado: string | null;
  ciudad: string | null;
  creado_en: string | null;
  suspendido_membresia?: boolean | null;
};

type AdminProducto = {
  id: string;
  nombre: string;
  codigo?: string | null;
  descripcion?: string | null;
  comentarios?: string | null;
  tienda_id?: string | null;
  categoria: string | null;
  marca: string | null;
  modelo: string | null;
  anio: number | null;
  precio_usd: number | null;
  moneda: string | null;
  activo: boolean | null;
  aprobacion_publica?: string | null;
  imagen_url?: string | null;
  imagenes_extra?: (string | null)[] | string[] | null;
  created_at?: string | null;
  stock_confirmado_at?: string | null;
  pausado_por_stock_vencido?: boolean | null;
  stock_actual?: number | null;
  vertical?: string | null;
  disponibilidad_aviso?: string | null;
  es_oferta?: boolean | null;
  tiendas?:
    | { id?: string; nombre_comercial: string | null; nombre: string | null }
    | { id?: string; nombre_comercial: string | null; nombre: string | null }[]
    | null;
};

type AdminTienda = {
  id: string;
  user_id: string;
  nombre: string | null;
  nombre_comercial: string | null;
  rif: string | null;
  telefono: string | null;
  email?: string | null;
  estado: string | null;
  ciudad: string | null;
  latitud?: number | null;
  longitud?: number | null;
  bloqueado: boolean | null;
  aprobacion_estado?: string | null;
  created_at?: string | null;
  membresia_hasta?: string | null;
  vertical?: string | null;
};

type AdminInventarioVendedor = AdminTienda & {
  items_cargados: number;
};

type FiltroInventarioVendedor = 'todos' | 'sin_items' | 'con_items';

function itemsCargadosDesdeFila(row: {
  items_cargados?: number | null;
  productos?: { count?: number | null }[] | { count?: number | null } | null;
}): number {
  if (typeof row.items_cargados === 'number' && Number.isFinite(row.items_cargados)) {
    return row.items_cargados;
  }
  const p = row.productos;
  if (Array.isArray(p) && p[0] && typeof p[0].count === 'number') return p[0].count;
  if (p && !Array.isArray(p) && typeof p.count === 'number') return p.count;
  return 0;
}

function etiquetaUbicacionAdmin(estado?: string | null, ciudad?: string | null): string {
  const e = estado?.trim() || '';
  const c = ciudad?.trim() || '';
  if (e && c) return `${e}, ${c}`;
  return e || c || '—';
}

type AdminPerfilMembresia = {
  bloqueado: boolean | null;
  aprobacion_estado?: string | null;
  membresia_hasta?: string | null;
};

/**
 * Fecha calendario YYYY-MM-DD en UTC (misma base que Postgres CURRENT_DATE en Supabase).
 */
function fechaCalendarioUtc(d: Date = new Date()): string {
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
}

function extraerFechaCalendarioMembresia(membresiaHasta: string): string | null {
  const parts = String(membresiaHasta).trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!parts) return null;
  return `${parts[1]}-${parts[2]}-${parts[3]}`;
}

/**
 * La consola lo pone en true cuando el cobro está en pausa.
 * Hasta esa fecha, una membresía vencida no oculta el perfil.
 */
let cobroCortesiaActiva = false;

/**
 * Membresía vencida o sin fecha. Alineado con RLS/KPI SQL:
 * `membresia_hasta IS NULL OR membresia_hasta < CURRENT_DATE`.
 */
function membresiaVencidaOSinFecha(membresiaHasta: string | null | undefined, ahora: Date = new Date()): boolean {
  if (membresiaHasta == null || String(membresiaHasta).trim() === '') return true;
  const fechaMem = extraerFechaCalendarioMembresia(String(membresiaHasta));
  if (!fechaMem) return true;
  return fechaMem < fechaCalendarioUtc(ahora);
}

function perfilBloqueadoPorAdmin(p: AdminPerfilMembresia): boolean {
  return p.bloqueado === true;
}

/** En cortesía la fecha no oculta. El bloqueo manual sí. */
function ocultarPorFechaMembresia(membresiaHasta: string | null | undefined): boolean {
  if (cobroCortesiaActiva) return false;
  return membresiaVencidaOSinFecha(membresiaHasta);
}

/** Perfil aprobado: sin visibilidad pública por impago (bloqueo admin o membresía no vigente), alineado con políticas RLS. */
function perfilSuspendidoPorImpago(p: AdminPerfilMembresia): boolean {
  if ((p.aprobacion_estado ?? 'aprobado') !== 'aprobado') return false;
  if (perfilBloqueadoPorAdmin(p)) return true;
  return ocultarPorFechaMembresia(p.membresia_hasta);
}

/** Columna «Estado pago» en vendedores/talleres: debe coincidir con el KPI suspendidos. */
function etiquetaEstadoImpagoPerfil(v: AdminPerfilMembresia): { texto: string; clase: 'ok' | 'rechazado' } {
  if (!perfilSuspendidoPorImpago(v)) {
    return { texto: 'Al día', clase: 'ok' };
  }
  if (perfilBloqueadoPorAdmin(v)) {
    return { texto: 'Suspendido — bloqueo admin', clase: 'rechazado' };
  }
  if (v.membresia_hasta == null || String(v.membresia_hasta).trim() === '') {
    return { texto: 'Suspendido — sin fecha membresía', clase: 'rechazado' };
  }
  return { texto: 'Suspendido — membresía vencida', clase: 'rechazado' };
}

/** Texto en tablas admin: alineado con la misma lógica que el KPI «suspendidos por impago». */
function etiquetaVisibilidadWebPerfil(v: AdminPerfilMembresia): { texto: string; clase: 'ok' | 'warn' } {
  if ((v.aprobacion_estado ?? 'aprobado') !== 'aprobado') {
    return { texto: '—', clase: 'ok' };
  }
  if (perfilBloqueadoPorAdmin(v)) {
    return { texto: 'Oculta (bloqueo admin)', clase: 'warn' };
  }
  if (ocultarPorFechaMembresia(v.membresia_hasta)) {
    return { texto: 'Oculta (sin membresía vigente)', clase: 'warn' };
  }
  return { texto: 'Visible en web', clase: 'ok' };
}

/** Tabla admin compacta: OK / NO (detalle en title). */
function etiquetaEstadoImpagoPerfilTabla(v: AdminPerfilMembresia): {
  texto: string;
  clase: 'ok' | 'rechazado';
  title: string;
} {
  const detalle = etiquetaEstadoImpagoPerfil(v);
  return {
    texto: perfilSuspendidoPorImpago(v) ? 'NO' : 'OK',
    clase: detalle.clase,
    title: detalle.texto,
  };
}

/** Tabla admin compacta: una palabra (detalle en title). */
function etiquetaVisibilidadWebPerfilTabla(v: AdminPerfilMembresia): {
  texto: string;
  clase: 'ok' | 'warn';
  title: string;
} {
  const detalle = etiquetaVisibilidadWebPerfil(v);
  if ((v.aprobacion_estado ?? 'aprobado') !== 'aprobado') {
    return { texto: '—', clase: 'ok', title: 'Sin autorización web' };
  }
  if (perfilBloqueadoPorAdmin(v) || ocultarPorFechaMembresia(v.membresia_hasta)) {
    return { texto: 'Oculta', clase: 'warn', title: detalle.texto };
  }
  return { texto: 'Visible', clase: 'ok', title: detalle.texto };
}

/** Listado suspendidos por impago: RPC admin; si falla el RPC, filtra tiendas vía RLS admin. */
async function fetchTiendasSuspendidasImpago(limit = 2000): Promise<{
  data: AdminTienda[];
  rpcError: string | null;
}> {
  const res = await supabase.rpc('admin_list_tiendas_suspendidas_impago', { p_limit: limit });
  if (!res.error) {
    return { data: (res.data ?? []) as AdminTienda[], rpcError: null };
  }
  const fb = await supabase
    .from('tiendas')
    .select(ADMIN_TIENDAS_SELECT)
    .order('created_at', { ascending: false })
    .limit(limit);
  if (fb.error) {
    return { data: [], rpcError: res.error.message || fb.error.message };
  }
  const rows = ((fb.data ?? []) as AdminTienda[]).filter(perfilSuspendidoPorImpago);
  return { data: rows, rpcError: res.error.message };
}

/** Talleres suspendidos por impago: RPC admin; si falla, filtra vía RLS admin. */
async function fetchTalleresSuspendidosImpago(limit = 2000): Promise<{
  data: AdminTaller[];
  rpcError: string | null;
}> {
  const res = await supabase.rpc('admin_list_talleres_suspendidos_impago', { p_limit: limit });
  if (!res.error) {
    return { data: (res.data ?? []) as AdminTaller[], rpcError: null };
  }
  const fb = await supabase
    .from('talleres')
    .select(ADMIN_TALLERES_SELECT)
    .order('created_at', { ascending: false })
    .limit(limit);
  if (fb.error) {
    return { data: [], rpcError: res.error.message || fb.error.message };
  }
  const rows = ((fb.data ?? []) as AdminTaller[]).filter(perfilSuspendidoPorImpago);
  return { data: rows, rpcError: res.error.message };
}

type AdminTaller = {
  id: string;
  user_id: string;
  nombre: string | null;
  nombre_comercial: string | null;
  rif: string | null;
  especialidad: string[] | string | null;
  telefono: string | null;
  email?: string | null;
  estado: string | null;
  ciudad: string | null;
  latitud?: number | null;
  longitud?: number | null;
  bloqueado: boolean | null;
  aprobacion_estado?: string | null;
  created_at?: string | null;
  membresia_hasta?: string | null;
};

type AdminGrua = {
  id: string;
  user_id: string;
  nombre: string | null;
  nombre_comercial: string | null;
  rif: string | null;
  tipos: string[] | null;
  servicio_24h: boolean | null;
  auxilio_vial: boolean | null;
  telefono: string | null;
  email?: string | null;
  estado: string | null;
  ciudad: string | null;
  direccion?: string | null;
  latitud?: number | null;
  longitud?: number | null;
  acerca_de?: string | null;
  bloqueado: boolean | null;
  aprobacion_estado?: string | null;
  created_at?: string | null;
  membresia_hasta?: string | null;
};

function itemsTiposGruaAdmin(tipos: string[] | null | undefined): string[] {
  if (!tipos?.length) return [];
  return tipos.map((id) => nombreTipoGrua(id));
}

function etiquetaServicioGruaAdmin(g: Pick<AdminGrua, 'servicio_24h' | 'auxilio_vial'>): string {
  const bits: string[] = [];
  if (g.servicio_24h) bits.push('24 h');
  if (g.auxilio_vial) bits.push('Auxilio');
  return bits.length ? bits.join(' · ') : '—';
}

interface DashboardAdminProps {
  onVolverInicio?: () => void;
  /** Vertical de la landing desde la que entró el admin (solo referencia; el filtro por defecto es “todos”) */
  vertical?: VerticalVehiculo;
}

function fmtFecha(v?: string | null) {
  if (!v) return '—';
  try {
    return new Date(v).toLocaleString('es-VE');
  } catch {
    return v;
  }
}

/** Marcas junto al nombre: confirmó el correo / se registró envío (datos de Auth). */
function marcasCorreoRegistroAdmin(u: {
  email_confirmed_at?: string | null;
  confirmation_sent_at?: string | null;
}): ReactNode {
  if (u.email_confirmed_at === undefined && u.confirmation_sent_at === undefined) {
    return null;
  }
  const confirmado = Boolean(u.email_confirmed_at);
  const enviado = Boolean(u.confirmation_sent_at);
  const titleConfirm = confirmado
    ? `Confirmó el correo el ${fmtFecha(u.email_confirmed_at)}`
    : 'Aún no confirmó el correo de registro';
  const titleEnvio = enviado
    ? `Supabase registró el envío el ${fmtFecha(u.confirmation_sent_at)} (no garantiza entrega en el buzón)`
    : 'No consta envío del correo de confirmación (Google u otro método, o el envío no quedó registrado)';
  return (
    <span className="dashboard-admin-correo-marcas">
      <span
        className={`dashboard-admin-status dashboard-admin-status--compacto ${
          confirmado ? 'ok' : 'rechazado'
        }`}
        title={titleConfirm}
      >
        {confirmado ? 'Conf.' : 'Sin conf.'}
      </span>
      <span
        className={`dashboard-admin-status dashboard-admin-status--compacto ${enviado ? 'ok' : 'warn'}`}
        title={titleEnvio}
      >
        {enviado ? 'Env.' : 'Sin envío'}
      </span>
    </span>
  );
}

/** Fecha corta para tablas admin (una línea). */
function fmtFechaCortaAdmin(v?: string | null): string {
  if (!v) return '—';
  const parts = String(v).trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (parts) {
    return `${parts[3]}/${parts[2]}/${parts[1]}`;
  }
  try {
    return new Date(v).toLocaleDateString('es-VE');
  } catch {
    return String(v);
  }
}

function etiquetaMembresiaCompradorTabla(c: AdminComprador): {
  texto: string;
  clase: 'ok' | 'rechazado';
  title: string;
} {
  const susp = c.suspendido_membresia === true;
  return {
    texto: susp ? 'NO' : 'OK',
    clase: susp ? 'rechazado' : 'ok',
    title: susp ? 'Suspendido (impago)' : 'Activo',
  };
}

/** Fecha membresía YYYY-MM-DD sin desfase UTC en la tabla admin. */
function fmtMembresiaHasta(v?: string | null) {
  if (!v) return '—';
  const parts = String(v).trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (parts) {
    const d = new Date(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3]));
    return d.toLocaleDateString('es-VE');
  }
  return fmtFecha(v);
}

function fmtCoordAdmin(v?: number | null): string {
  if (v == null || !Number.isFinite(Number(v))) return '—';
  return Number(v).toFixed(5);
}

function celdaUbicacionAdmin(lat?: number | null, lng?: number | null): string {
  if (lat == null || lng == null || !Number.isFinite(Number(lat)) || !Number.isFinite(Number(lng))) {
    return '—';
  }
  const latN = Number(lat);
  const lngN = Number(lng);
  if (Math.abs(latN) < 0.0001 && Math.abs(lngN) < 0.0001) {
    return '0, 0 (sin ubicación)';
  }
  return `${fmtCoordAdmin(latN)}, ${fmtCoordAdmin(lngN)}`;
}

function etiquetaVendedorMostrador(v: {
  user_id: string;
  nombre?: string | null;
  nombre_comercial?: string | null;
  rif?: string | null;
}): string {
  const nom = v.nombre_comercial?.trim() || v.nombre?.trim();
  const rif = v.rif?.trim();
  if (nom && rif) return `${nom} · ${rif}`;
  return nom || rif || v.user_id;
}

function emailNegocioAdmin(
  negocio: { user_id: string; email?: string | null },
  emailsPorUserId: Map<string, string | null>
): string {
  const deTabla = negocio.email?.trim();
  if (deTabla) return deTabla;
  const deAuth = emailsPorUserId.get(negocio.user_id)?.trim();
  return deAuth || '—';
}

function celdaTextoUnaLineaAdmin(texto: string | null | undefined) {
  const valor = texto?.trim() || '—';
  return (
    <span className="dashboard-admin-texto-una-linea" title={valor !== '—' ? valor : undefined}>
      {valor}
    </span>
  );
}

/** Nombre completo sin truncar: comercial + jurídico si difieren. */
function etiquetaNombreNegocioCompleto(n: {
  nombre?: string | null;
  nombre_comercial?: string | null;
}): string {
  const comercial = n.nombre_comercial?.trim() || '';
  const juridico = n.nombre?.trim() || '';
  if (comercial && juridico && comercial.toLowerCase() !== juridico.toLowerCase()) {
    return `${comercial} · ${juridico}`;
  }
  return comercial || juridico || '—';
}

function celdaTextoCompletoAdmin(texto: string | null | undefined) {
  const valor = texto?.trim() || '—';
  return <span className="dashboard-admin-texto-completo">{valor}</span>;
}

function celdaEmailAdmin(texto: string | null | undefined) {
  const valor = texto?.trim() || '—';
  return <span className="dashboard-admin-email-texto">{valor}</span>;
}

function celdaRifAdmin(texto: string | null | undefined) {
  const valor = texto?.trim() || '—';
  return <span className="dashboard-admin-rif-texto">{valor}</span>;
}

/** Reciente primero (fechas ISO). */
function cmpIsoDesc(a?: string | null, b?: string | null) {
  const ta = a ? Date.parse(a) : 0;
  const tb = b ? Date.parse(b) : 0;
  return tb - ta;
}

/** Fecha membresía N días desde hoy UTC (misma base que CURRENT_DATE en Supabase). */
function fechaMembresiaDesdeHoyUtc(dias: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + dias);
  return fechaCalendarioUtc(d);
}

function capFilasKpiModal<T>(arr: T[]): { rows: T[]; total: number; trunc: number } {
  const total = arr.length;
  if (total <= ADMIN_KPI_MODAL_ROWS) return { rows: arr, total, trunc: 0 };
  return { rows: arr.slice(0, ADMIN_KPI_MODAL_ROWS), total, trunc: total - ADMIN_KPI_MODAL_ROWS };
}

function etiquetaAprobacion(estado: string | null | undefined) {
  const e = (estado ?? 'aprobado').toLowerCase();
  if (e === 'pendiente') return 'Pendiente';
  if (e === 'rechazado') return 'Rechazado';
  return 'Aprobado';
}

function claseAprobacion(estado: string | null | undefined): 'ok' | 'warn' | 'pendiente' | 'rechazado' {
  const e = (estado ?? 'aprobado').toLowerCase();
  if (e === 'pendiente') return 'pendiente';
  if (e === 'rechazado') return 'rechazado';
  return 'ok';
}

type TiendaEmbedProducto = { id?: string; nombre_comercial: string | null; nombre: string | null };

function primeraTiendaProducto(p: AdminProducto): TiendaEmbedProducto | null {
  const x = p.tiendas as TiendaEmbedProducto | TiendaEmbedProducto[] | null | undefined;
  if (!x) return null;
  if (Array.isArray(x)) return x[0] ?? null;
  return x;
}

function etiquetaVendedorDesdeProducto(p: AdminProducto, vendedores: AdminTienda[]): string {
  const t = primeraTiendaProducto(p);
  const desdeJoin = t?.nombre_comercial?.trim() || t?.nombre?.trim();
  if (desdeJoin) return desdeJoin;
  const tid = p.tienda_id ?? t?.id;
  if (tid) {
    const v = vendedores.find((x) => x.id === tid);
    const s = v?.nombre_comercial?.trim() || v?.nombre?.trim();
    if (s) return s;
  }
  return '—';
}

function semaforoStockGestion(p: {
  stock_confirmado_at?: string | null;
  created_at?: string | null;
}): { clase: 'verde' | 'amarillo' | 'rojo' | 'vencido' | 'sin-fecha'; texto: string } {
  const base = p.stock_confirmado_at ?? p.created_at ?? null;
  const dias = diasDesdeFechaISO(base);
  const clase = claseSemaforoStockPorDias(dias);
  if (clase === 'sin-fecha') return { clase, texto: 'Sin fecha' };
  if (clase === 'verde') return { clase, texto: `${dias} día(s)` };
  if (clase === 'amarillo') return { clase, texto: `Por confirmar (${dias})` };
  if (clase === 'rojo') return { clase, texto: `Crítico (${dias})` };
  return { clase, texto: `Vencido (${dias})` };
}

/** Columnas del listado admin de productos (compartido entre páginas de carga). */
const ADMIN_PRODUCTOS_SELECT =
  'id, nombre, codigo, descripcion, comentarios, tienda_id, categoria, marca, modelo, anio, precio_usd, moneda, activo, aprobacion_publica, imagen_url, imagenes_extra, created_at, stock_confirmado_at, pausado_por_stock_vencido, stock_actual, vertical, disponibilidad_aviso, es_oferta, tiendas(id, nombre, nombre_comercial)';

const ADMIN_PRODUCTOS_SELECT_SIN_CODIGO =
  'id, nombre, descripcion, comentarios, tienda_id, categoria, marca, modelo, anio, precio_usd, moneda, activo, aprobacion_publica, imagen_url, imagenes_extra, created_at, stock_confirmado_at, pausado_por_stock_vencido, stock_actual, vertical, disponibilidad_aviso, es_oferta, tiendas(id, nombre, nombre_comercial)';

/**
 * Tope por consulta en Productos (admin): 1000 coincidencias.
 * PostgREST suele devolver como máximo 1000 filas; no pedimos 1001 para detectar hayMás.
 */
const ADMIN_PRODUCTOS_LIMIT = 1000;
/** Cada pausa, activación o borrado masivo sale en grupos de este tamaño. 1000 en una sola llamada se pasa del tiempo de Supabase. */
const ADMIN_PRODUCTOS_ACCION_MASIVA_LOTE = 200;

type FiltrosConsultaAdminProductos = {
  texto: string;
  estado: FiltroEstadoProductoGestion;
  vertical: 'todos' | 'auto' | 'moto';
  tiendaId: string;
};

function errorAdminPorColumnaCodigo(msg: string | undefined): boolean {
  const m = (msg ?? '').toLowerCase();
  return m.includes('codigo') && (m.includes('does not exist') || m.includes('column'));
}

function isoHaceDiasAdmin(dias: number): string {
  return new Date(Date.now() - dias * 24 * 60 * 60 * 1000).toISOString();
}

function comillasFiltroFechaAdmin(iso: string): string {
  return `"${iso.replace(/"/g, '')}"`;
}

function aplicarFiltroEstadoAdminProductosQuery(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  query: any,
  filtro: FiltroEstadoProductoGestion
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
): any {
  if (filtro === 'activos') return query.eq('activo', true);
  if (filtro === 'pausados') return query.eq('activo', false);
  if (filtro === 'por_aprobar') return query.eq('aprobacion_publica', 'pendiente');
  if (filtro === 'agregado_reciente') {
    return query.gte('created_at', isoHaceDiasAdmin(DIAS_PRODUCTO_AGREGADO_RECIENTE));
  }

  const hace30 = comillasFiltroFechaAdmin(isoHaceDiasAdmin(DIAS_STOCK_SEMAFORO_VERDE));
  const hace60 = comillasFiltroFechaAdmin(isoHaceDiasAdmin(DIAS_PAUSA_STOCK_VENCIDO));

  if (filtro === 'proximos_stock') {
    return query
      .eq('activo', true)
      .or(
        [
          `and(stock_confirmado_at.not.is.null,stock_confirmado_at.lt.${hace30},stock_confirmado_at.gte.${hace60})`,
          `and(stock_confirmado_at.is.null,created_at.lt.${hace30},created_at.gte.${hace60})`,
        ].join(',')
      );
  }
  if (filtro === 'stock_vencido') {
    return query.or(
      [
        'pausado_por_stock_vencido.eq.true',
        `and(stock_confirmado_at.not.is.null,stock_confirmado_at.lt.${hace60})`,
        `and(stock_confirmado_at.is.null,created_at.lt.${hace60})`,
      ].join(',')
    );
  }
  if (filtro === 'sin_fecha_stock') {
    return query.is('stock_confirmado_at', null).is('created_at', null);
  }
  return query;
}

async function cuentaExactaProductos(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  armar: (query: any) => any
): Promise<number | null> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const base: any = (supabase.from('productos') as any).select('id', { count: 'exact', head: true });
  const { count, error } = await armar(base);
  if (error || typeof count !== 'number') return null;
  return count;
}

/** Conteos del catálogo directo a la tabla. No depende de la lista cargada en pantalla. */
async function contarKpiProductos(): Promise<Partial<AdminKpis> | null> {
  const [total, activos, auto, moto, fecha, stock0, vendedor, pendientes] = await Promise.all([
    cuentaExactaProductos((q) => q),
    cuentaExactaProductos((q) => q.eq('activo', true)),
    cuentaExactaProductos((q) => q.or('vertical.eq.auto,vertical.is.null')),
    cuentaExactaProductos((q) => q.eq('vertical', 'moto')),
    cuentaExactaProductos((q) => q.eq('activo', false).eq('pausado_por_stock_vencido', true)),
    cuentaExactaProductos((q) =>
      q
        .eq('activo', false)
        .or('pausado_por_stock_vencido.eq.false,pausado_por_stock_vencido.is.null')
        .eq('stock_actual', 0)
    ),
    cuentaExactaProductos((q) =>
      q
        .eq('activo', false)
        .or('pausado_por_stock_vencido.eq.false,pausado_por_stock_vencido.is.null')
        .or('stock_actual.is.null,stock_actual.neq.0')
    ),
    cuentaExactaProductos((q) => q.eq('aprobacion_publica', 'pendiente')),
  ]);
  if (total == null) return null;
  return {
    productos_total: total,
    productos_activos: activos ?? undefined,
    productos_auto: auto ?? undefined,
    productos_moto: moto ?? undefined,
    productos_pausados_fecha: fecha ?? undefined,
    productos_pausados_stock0: stock0 ?? undefined,
    productos_pausados_vendedor: vendedor ?? undefined,
    productos_pendientes_web: pendientes ?? undefined,
  };
}

async function contarProductosAdmin(
  filtros: FiltrosConsultaAdminProductos,
  conCodigo: boolean
): Promise<number | null> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let query: any = (supabase.from('productos') as any).select('id', { count: 'exact', head: true });
  if (filtros.vertical === 'auto' || filtros.vertical === 'moto') {
    query = query.eq('vertical', filtros.vertical);
  }
  if (filtros.tiendaId.trim()) query = query.eq('tienda_id', filtros.tiendaId.trim());
  query = aplicarFiltroEstadoAdminProductosQuery(query, filtros.estado);
  const texto = filtros.texto.trim();
  if (texto) query = aplicarTerminosTextoAMisProductos(query, texto, conCodigo);
  const { count, error } = await query;
  if (error || typeof count !== 'number') return null;
  return count;
}

async function fetchPaginaProductosAdmin(opts: {
  filtros: FiltrosConsultaAdminProductos;
  offset: number;
  conCodigo?: boolean;
}): Promise<{
  productos: AdminProducto[];
  hayMas: boolean;
  error: string | null;
  conCodigo: boolean;
  total: number | null;
}> {
  const { filtros, offset } = opts;
  let conCodigo = opts.conCodigo !== false;
  const selectCols = conCodigo ? ADMIN_PRODUCTOS_SELECT : ADMIN_PRODUCTOS_SELECT_SIN_CODIGO;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let query: any = (supabase.from('productos') as any)
    .select(selectCols)
    .order('created_at', { ascending: false })
    .order('id', { ascending: false });

  if (filtros.vertical === 'auto' || filtros.vertical === 'moto') {
    query = query.eq('vertical', filtros.vertical);
  }
  if (filtros.tiendaId.trim()) {
    query = query.eq('tienda_id', filtros.tiendaId.trim());
  }
  query = aplicarFiltroEstadoAdminProductosQuery(query, filtros.estado);

  const texto = filtros.texto.trim();
  if (texto) {
    query = aplicarTerminosTextoAMisProductos(query, texto, conCodigo);
  }

  const conteo =
    offset === 0 ? contarProductosAdmin(filtros, conCodigo) : Promise.resolve<number | null>(null);
  const { data, error } = await query.range(offset, offset + ADMIN_PRODUCTOS_LIMIT - 1);
  if (error) {
    if (conCodigo && errorAdminPorColumnaCodigo(error.message)) {
      return fetchPaginaProductosAdmin({ ...opts, conCodigo: false });
    }
    return { productos: [], hayMas: false, error: error.message, conCodigo, total: null };
  }
  const filas = (data ?? []) as unknown as AdminProducto[];
  const hayMas = filas.length === ADMIN_PRODUCTOS_LIMIT;
  const total = await conteo;
  return {
    productos: filas,
    hayMas,
    total,
    error: null,
    conCodigo,
  };
}

const ADMIN_CATALOGO_KPI_PAGE = 1000;

/** Listado del modal KPI auto/moto: consulta el servidor (no el recorte de 250 recientes). */
async function fetchProductosCatalogoVerticalAdmin(opts: {
  vertical: 'auto' | 'moto';
  conCodigo?: boolean;
}): Promise<{ productos: AdminProducto[]; error: string | null }> {
  let conCodigo = opts.conCodigo !== false;
  const selectCols = conCodigo ? ADMIN_PRODUCTOS_SELECT : ADMIN_PRODUCTOS_SELECT_SIN_CODIGO;
  const acc: AdminProducto[] = [];
  let from = 0;
  const tope = opts.vertical === 'moto' ? 8000 : ADMIN_KPI_MODAL_ROWS;
  for (;;) {
    const page = Math.min(ADMIN_CATALOGO_KPI_PAGE, tope - from);
    if (page <= 0) break;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let query: any = (supabase.from('productos') as any)
      .select(selectCols)
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .range(from, from + page - 1);
    if (opts.vertical === 'moto') {
      query = query.eq('vertical', 'moto');
    } else {
      query = query.or('vertical.eq.auto,vertical.is.null');
    }
    const { data, error } = await query;
    if (error) {
      if (conCodigo && errorAdminPorColumnaCodigo(error.message)) {
        return fetchProductosCatalogoVerticalAdmin({ ...opts, conCodigo: false });
      }
      return { productos: [], error: error.message };
    }
    const batch = (data ?? []) as unknown as AdminProducto[];
    acc.push(...batch);
    if (batch.length < page) break;
    from += page;
  }
  return { productos: acc, error: null };
}

type AjusteCobroAdmin = {
  modo: 'cortesia' | 'pago';
  cortesiaHasta: string;
  activa: boolean;
};

type AjustePausaArticulosAdmin = {
  modo: 'pausar' | 'no_pausar';
};

function fechaCobroLegible(iso: string): string {
  const s = iso.slice(0, 10);
  const partes = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!partes) return iso;
  return `${partes[3]}/${partes[2]}/${partes[1]}`;
}

function leerAjustePausaArticulos(data: unknown): AjustePausaArticulosAdmin | null {
  if (data == null || typeof data !== 'object') return null;
  const modo = (data as { modo?: unknown }).modo;
  if (modo !== 'pausar' && modo !== 'no_pausar') return null;
  return { modo };
}

function leerAjusteCobro(data: unknown): AjusteCobroAdmin | null {
  if (data == null || typeof data !== 'object') return null;
  const row = data as { modo?: unknown; cortesia_hasta?: unknown; cortesia_activa?: unknown };
  const modo = row.modo === 'pago' ? 'pago' : row.modo === 'cortesia' ? 'cortesia' : null;
  if (!modo) return null;
  return {
    modo,
    cortesiaHasta: String(row.cortesia_hasta ?? '2027-06-30').slice(0, 10),
    activa: row.cortesia_activa === true,
  };
}

export function DashboardAdmin({ onVolverInicio, vertical: verticalEntrada }: DashboardAdminProps) {
  const { user, signOut } = useAuth();
  const [ajusteCobro, setAjusteCobro] = useState<AjusteCobroAdmin | null>(null);
  const [ajusteCobroAviso, setAjusteCobroAviso] = useState<string | null>(null);
  const [guardandoAjusteCobro, setGuardandoAjusteCobro] = useState(false);
  const [ajustePausaArticulos, setAjustePausaArticulos] = useState<AjustePausaArticulosAdmin | null>(null);
  const [ajustePausaArticulosAviso, setAjustePausaArticulosAviso] = useState<string | null>(null);
  const [guardandoAjustePausaArticulos, setGuardandoAjustePausaArticulos] = useState(false);
  cobroCortesiaActiva = ajusteCobro?.activa === true;
  const defaultVerticalFiltro: 'todos' | 'auto' | 'moto' =
    verticalEntrada === 'moto' ? 'moto' : 'todos';
  const [tab, setTab] = useState<AdminTab>('resumen');
  const [adminFiltroVertical, setAdminFiltroVertical] = useState<'todos' | 'auto' | 'moto'>(defaultVerticalFiltro);
  /** id de tienda = vendedor en catálogo */
  const [adminFiltroVendedorTiendaId, setAdminFiltroVendedorTiendaId] = useState('');
  const [filtroEstadoProductosAdmin, setFiltroEstadoProductosAdmin] =
    useState<FiltroEstadoProductoGestion>('todos');
  /** Valores en los controles; se aplican al pulsar «Aplicar filtros» (consulta al servidor). */
  const [adminFiltroVerticalDraft, setAdminFiltroVerticalDraft] =
    useState<'todos' | 'auto' | 'moto'>(defaultVerticalFiltro);
  const [adminFiltroVendedorTiendaIdDraft, setAdminFiltroVendedorTiendaIdDraft] = useState('');
  const [busquedaProductosAdminDraft, setBusquedaProductosAdminDraft] = useState('');
  const [busquedaProductosAdminAplicada, setBusquedaProductosAdminAplicada] = useState('');
  const [filtroEstadoProductosAdminDraft, setFiltroEstadoProductosAdminDraft] =
    useState<FiltroEstadoProductoGestion>('todos');
  const [cargandoFiltrosProductos, setCargandoFiltrosProductos] = useState(false);
  const [cargandoMasProductosAdmin, setCargandoMasProductosAdmin] = useState(false);
  const [hayMasProductosAdmin, setHayMasProductosAdmin] = useState(false);
  const [totalProductosAdmin, setTotalProductosAdmin] = useState<number | null>(null);
  const [offsetProductosAdmin, setOffsetProductosAdmin] = useState(0);
  const [consultaUsaCodigoAdmin, setConsultaUsaCodigoAdmin] = useState(true);
  const [productosTabCargada, setProductosTabCargada] = useState(false);
  const [adminImportVertical, setAdminImportVertical] = useState<VerticalVehiculo>(VERTICAL_AUTO);
  const [adminImportTiendaId, setAdminImportTiendaId] = useState('');
  const [adminDescargaVertical, setAdminDescargaVertical] = useState<VerticalVehiculo>(VERTICAL_AUTO);
  const [adminDescargaTiendaId, setAdminDescargaTiendaId] = useState('');
  const [bulkProductosAccion, setBulkProductosAccion] = useState<AccionMasivaProductosAdmin>('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [usuarios, setUsuarios] = useState<AdminUsuario[]>([]);
  const [compradores, setCompradores] = useState<AdminComprador[]>([]);
  const [productos, setProductos] = useState<AdminProducto[]>([]);
  const [vendedores, setVendedores] = useState<AdminTienda[]>([]);
  const [talleres, setTalleres] = useState<AdminTaller[]>([]);
  const [gruas, setGruas] = useState<AdminGrua[]>([]);
  const [accionando, setAccionando] = useState<string | null>(null);
  const [kpis, setKpis] = useState<AdminKpis | null>(null);
  const [conteoProductos, setConteoProductos] = useState<Partial<AdminKpis> | null>(null);
  const [flujoContactos, setFlujoContactos] = useState<AdminFlujoContactos | null>(null);
  const [flujoContactosError, setFlujoContactosError] = useState<string | null>(null);
  const [fichasHoy, setFichasHoy] = useState<FilaFichaHoy[] | null>(null);
  const [fichasHoyError, setFichasHoyError] = useState<string | null>(null);
  const [conteoPorEstado, setConteoPorEstado] = useState<AdminConteoEstado[] | null>(null);
  const [conteoPorEstadoError, setConteoPorEstadoError] = useState<string | null>(null);
  const [busquedaUsuarios, setBusquedaUsuarios] = useState('');
  const [busquedaCompradores, setBusquedaCompradores] = useState('');
  const [busquedaVendedores, setBusquedaVendedores] = useState('');
  const [inventarioVendedores, setInventarioVendedores] = useState<AdminInventarioVendedor[]>([]);
  const [busquedaInventarioVendedores, setBusquedaInventarioVendedores] = useState('');
  const [filtroInventarioVendedores, setFiltroInventarioVendedores] =
    useState<FiltroInventarioVendedor>('todos');
  const [hayMasInventarioVendedores, setHayMasInventarioVendedores] = useState(false);
  const [offsetInventarioVendedores, setOffsetInventarioVendedores] = useState(0);
  const [cargandoMasInventarioVendedores, setCargandoMasInventarioVendedores] = useState(false);
  const [inventarioVendedoresError, setInventarioVendedoresError] = useState<string | null>(null);
  const [hayMasVendedoresAdmin, setHayMasVendedoresAdmin] = useState(false);
  const [offsetVendedoresAdmin, setOffsetVendedoresAdmin] = useState(0);
  const [cargandoMasVendedoresAdmin, setCargandoMasVendedoresAdmin] = useState(false);
  const [hayMasTalleresAdmin, setHayMasTalleresAdmin] = useState(false);
  const [offsetTalleresAdmin, setOffsetTalleresAdmin] = useState(0);
  const [cargandoMasTalleresAdmin, setCargandoMasTalleresAdmin] = useState(false);
  const [hayMasGruasAdmin, setHayMasGruasAdmin] = useState(false);
  const [offsetGruasAdmin, setOffsetGruasAdmin] = useState(0);
  const [cargandoMasGruasAdmin, setCargandoMasGruasAdmin] = useState(false);
  const [hayMasUsuariosAdmin, setHayMasUsuariosAdmin] = useState(false);
  const [offsetUsuariosAdmin, setOffsetUsuariosAdmin] = useState(0);
  const [cargandoMasUsuariosAdmin, setCargandoMasUsuariosAdmin] = useState(false);
  const [hayMasCompradoresAdmin, setHayMasCompradoresAdmin] = useState(false);
  const [offsetCompradoresAdmin, setOffsetCompradoresAdmin] = useState(0);
  const [cargandoMasCompradoresAdmin, setCargandoMasCompradoresAdmin] = useState(false);
  const [filtroListaVendedores, setFiltroListaVendedores] = useState<
    'todos' | 'nuevos_5d' | 'suspendidos'
  >('todos');
  const [filtroListaTalleres, setFiltroListaTalleres] = useState<'todos' | 'nuevos_5d' | 'suspendidos'>(
    'todos'
  );
  const [busquedaTalleres, setBusquedaTalleres] = useState('');
  const [filtroListaGruas, setFiltroListaGruas] = useState<'todos' | 'nuevos_5d' | 'suspendidos'>('todos');
  const [busquedaGruas, setBusquedaGruas] = useState('');
  const [fotoActivaAdminProducto, setFotoActivaAdminProducto] = useState<Record<string, number>>({});
  const [productoEditandoAdmin, setProductoEditandoAdmin] = useState<AdminProducto | null>(null);
  const [modalProductosVendedor, setModalProductosVendedor] = useState<{
    tiendaId: string;
    nombre: string;
  } | null>(null);
  const [listaProductosVendedorModal, setListaProductosVendedorModal] = useState<AdminProducto[] | null>(
    null
  );
  const [cargandoProductosVendedorModal, setCargandoProductosVendedorModal] = useState(false);
  const [errProductosVendedorModal, setErrProductosVendedorModal] = useState<string | null>(null);
  const [kpiDetalle, setKpiDetalle] = useState<AdminKpiDetalle | null>(null);
  /** Listado completo para el modal «suspendidos por impago» (el KPI cuenta todo el sistema; esto evita depender de las 250 filas del tab). */
  const [listaSuspendidasImpagoModal, setListaSuspendidasImpagoModal] = useState<AdminTienda[] | null>(null);
  const [errListaSuspendidasImpagoModal, setErrListaSuspendidasImpagoModal] = useState<string | null>(null);
  const [listaTalleresSuspendidosImpagoModal, setListaTalleresSuspendidosImpagoModal] = useState<
    AdminTaller[] | null
  >(null);
  const [errListaTalleresSuspendidosImpagoModal, setErrListaTalleresSuspendidosImpagoModal] = useState<
    string | null
  >(null);
  const [mostradorUserId, setMostradorUserId] = useState('');
  const [mostradorTexto, setMostradorTexto] = useState('');
  const [mostradorTituloVisita, setMostradorTituloVisita] = useState('');
  const [mostradorOcultarCompartir, setMostradorOcultarCompartir] = useState(false);
  const [mostradorVerticalForzada, setMostradorVerticalForzada] = useState<VerticalVehiculo | null>(null);
  const [mostradorListaAbierta, setMostradorListaAbierta] = useState(false);
  const [mostradorRemotos, setMostradorRemotos] = useState<AdminTienda[]>([]);
  const [mostradorTodos, setMostradorTodos] = useState<AdminTienda[] | null>(null);
  const [mostradorBuscando, setMostradorBuscando] = useState(false);
  const mostradorVendedorRef = useRef<HTMLDivElement>(null);
  /** Listado KPI modal «productos pausados» (misma lógica que SQL: activo distinto de true). */
  const [listaProductosPausadosModal, setListaProductosPausadosModal] = useState<AdminProducto[] | null>(null);
  const [errListaProductosPausadosModal, setErrListaProductosPausadosModal] = useState<string | null>(null);
  /** Listado KPI modal catálogo auto/moto (conteo real en BD, no la muestra reciente). */
  const [listaProductosCatalogoModal, setListaProductosCatalogoModal] = useState<AdminProducto[] | null>(
    null
  );
  const [errListaProductosCatalogoModal, setErrListaProductosCatalogoModal] = useState<string | null>(null);
  const [especialidadTallerModal, setEspecialidadTallerModal] = useState<{
    nombre: string;
    items: string[];
  } | null>(null);
  const [userIdPerfilModal, setUserIdPerfilModal] = useState<{
    nombre: string;
    userId: string;
  } | null>(null);
  const [ubicacionNegocioModal, setUbicacionNegocioModal] = useState<{
    tipo: 'tienda' | 'taller' | 'grua';
    id: string;
    nombre: string;
    latitud: number | null;
    longitud: number | null;
  } | null>(null);
  const [perfilVendedorModal, setPerfilVendedorModal] = useState<PerfilVendedorAdminEditable | null>(null);

  const filtrosProductosAdminAplicados = useMemo<FiltrosConsultaAdminProductos>(
    () => ({
      texto: busquedaProductosAdminAplicada,
      estado: filtroEstadoProductosAdmin,
      vertical: adminFiltroVertical,
      tiendaId: adminFiltroVendedorTiendaId,
    }),
    [
      busquedaProductosAdminAplicada,
      filtroEstadoProductosAdmin,
      adminFiltroVertical,
      adminFiltroVendedorTiendaId,
    ]
  );

  const cargarProductosPrimeraPagina = async (opts?: {
    conIndicadorFiltros?: boolean;
    filtros?: FiltrosConsultaAdminProductos;
  }) => {
    const conIndicador = opts?.conIndicadorFiltros === true;
    if (conIndicador) setCargandoFiltrosProductos(true);
    const filtros = opts?.filtros ?? filtrosProductosAdminAplicados;
    try {
      const pagina = await fetchPaginaProductosAdmin({
        filtros,
        offset: 0,
        conCodigo: consultaUsaCodigoAdmin,
      });
      if (pagina.error) {
        setError(pagina.error);
        setProductos([]);
        setHayMasProductosAdmin(false);
        setTotalProductosAdmin(null);
        setOffsetProductosAdmin(0);
        return;
      }
      setConsultaUsaCodigoAdmin(pagina.conCodigo);
      setProductos(pagina.productos);
      setHayMasProductosAdmin(pagina.hayMas);
      setTotalProductosAdmin(pagina.total);
      setOffsetProductosAdmin(pagina.productos.length);
      setProductosTabCargada(true);
    } finally {
      if (conIndicador) setCargandoFiltrosProductos(false);
    }
  };

  const cargarMasProductosAdmin = async () => {
    if (cargandoMasProductosAdmin || !hayMasProductosAdmin) return;
    setCargandoMasProductosAdmin(true);
    try {
      const pagina = await fetchPaginaProductosAdmin({
        filtros: filtrosProductosAdminAplicados,
        offset: offsetProductosAdmin,
        conCodigo: consultaUsaCodigoAdmin,
      });
      if (pagina.error) {
        setError(pagina.error);
        return;
      }
      setConsultaUsaCodigoAdmin(pagina.conCodigo);
      setProductos((prev) => {
        const vistos = new Set(prev.map((p) => p.id));
        return [...prev, ...pagina.productos.filter((p) => !vistos.has(p.id))];
      });
      setHayMasProductosAdmin(pagina.hayMas);
      setOffsetProductosAdmin((prev) => prev + pagina.productos.length);
    } finally {
      setCargandoMasProductosAdmin(false);
    }
  };

  const aplicarFiltrosProductosAdmin = async () => {
    const filtros: FiltrosConsultaAdminProductos = {
      texto: busquedaProductosAdminDraft,
      estado: filtroEstadoProductosAdminDraft,
      vertical: adminFiltroVerticalDraft,
      tiendaId: adminFiltroVendedorTiendaIdDraft,
    };
    setBusquedaProductosAdminAplicada(filtros.texto);
    setAdminFiltroVendedorTiendaId(filtros.tiendaId);
    setAdminFiltroVertical(filtros.vertical);
    setFiltroEstadoProductosAdmin(filtros.estado);
    setError(null);
    await cargarProductosPrimeraPagina({ conIndicadorFiltros: true, filtros });
  };

  const restablecerFiltrosProductosAdmin = async () => {
    const filtros: FiltrosConsultaAdminProductos = {
      texto: '',
      estado: 'todos',
      vertical: defaultVerticalFiltro,
      tiendaId: '',
    };
    setBusquedaProductosAdminDraft('');
    setBusquedaProductosAdminAplicada('');
    setAdminFiltroVendedorTiendaIdDraft('');
    setAdminFiltroVerticalDraft(defaultVerticalFiltro);
    setFiltroEstadoProductosAdminDraft('todos');
    setAdminFiltroVendedorTiendaId('');
    setAdminFiltroVertical(defaultVerticalFiltro);
    setFiltroEstadoProductosAdmin('todos');
    setError(null);
    await cargarProductosPrimeraPagina({ conIndicadorFiltros: true, filtros });
  };

  const cargarKpis = async () => {
    const [{ data, error: e }, contados] = await Promise.all([
      supabase.rpc('admin_dashboard_counts'),
      contarKpiProductos(),
    ]);
    if (!e && data && typeof data === 'object') {
      setKpis(data as AdminKpis);
    }
    if (contados) setConteoProductos(contados);
  };

  const cargarFlujoContactos = async () => {
    const { data, error: e } = await supabase.rpc('admin_flujo_contactos');
    if (e) {
      setFlujoContactos(null);
      setFlujoContactosError(e.message);
      return;
    }
    setFlujoContactosError(null);
    setFlujoContactos((data ?? null) as AdminFlujoContactos | null);
  };

  const cargarConteoPorEstado = async () => {
    const { data, error: e } = await supabase.rpc('admin_conteo_por_estado');
    if (e) {
      setConteoPorEstado(null);
      setConteoPorEstadoError(e.message);
      return;
    }
    setConteoPorEstadoError(null);
    setConteoPorEstado((data ?? []) as AdminConteoEstado[]);
  };

  const cargarUsuarios = async (buscar: string) => {
    const conOffset = await supabase.rpc('admin_list_usuarios', {
      p_buscar: buscar,
      p_limit: ADMIN_LIST_PAGE,
      p_offset: 0,
    });
    const uRes =
      conOffset.error && String(conOffset.error.message || '').toLowerCase().includes('function')
        ? await supabase.rpc('admin_list_usuarios', { p_buscar: buscar, p_limit: ADMIN_LIST_PAGE })
        : conOffset;
    if (uRes.error) {
      setUsuarios([]);
      setHayMasUsuariosAdmin(false);
      setOffsetUsuariosAdmin(0);
      setError(
        `Listado de usuarios: ${uRes.error.message}. ¿Ejecutaste la migración del panel (supabase-admin-busqueda-panel.sql + supabase-admin-panel.sql actualizado)?`
      );
    } else {
      const crudas = (uRes.data ?? []) as AdminUsuario[];
      const rows = crudas.filter((u) => !esUsuarioVitrina(u.email));
      setUsuarios(rows);
      setHayMasUsuariosAdmin(crudas.length === ADMIN_LIST_PAGE);
      setOffsetUsuariosAdmin(crudas.length);
    }
  };

  const cargarCompradores = async (buscar: string) => {
    const conOffset = await supabase.rpc('admin_list_compradores', {
      p_buscar: buscar,
      p_limit: ADMIN_LIST_PAGE,
      p_offset: 0,
    });
    const cRes =
      conOffset.error && String(conOffset.error.message || '').toLowerCase().includes('function')
        ? await supabase.rpc('admin_list_compradores', { p_buscar: buscar, p_limit: ADMIN_LIST_PAGE })
        : conOffset;
    if (cRes.error) {
      setCompradores([]);
      setHayMasCompradoresAdmin(false);
      setOffsetCompradoresAdmin(0);
      setError(`Listado de compradores: ${cRes.error.message}. ¿Script SQL del panel actualizado?`);
    } else {
      const rows = (cRes.data ?? []) as AdminComprador[];
      setCompradores(rows);
      setHayMasCompradoresAdmin(rows.length === ADMIN_LIST_PAGE);
      setOffsetCompradoresAdmin(rows.length);
    }
  };

  const cargarMasUsuarios = async () => {
    if (cargandoMasUsuariosAdmin || !hayMasUsuariosAdmin) return;
    setCargandoMasUsuariosAdmin(true);
    try {
      const uRes = await supabase.rpc('admin_list_usuarios', {
        p_buscar: busquedaUsuarios,
        p_limit: ADMIN_LIST_PAGE,
        p_offset: offsetUsuariosAdmin,
      });
      if (uRes.error) {
        setError(uRes.error.message);
        setHayMasUsuariosAdmin(false);
        return;
      }
      const crudas = (uRes.data ?? []) as AdminUsuario[];
      const rows = crudas.filter((u) => !esUsuarioVitrina(u.email));
      setUsuarios((prev) => {
        const vistos = new Set(prev.map((u) => u.user_id));
        return [...prev, ...rows.filter((u) => !vistos.has(u.user_id))];
      });
      setHayMasUsuariosAdmin(crudas.length === ADMIN_LIST_PAGE);
      setOffsetUsuariosAdmin((prev) => prev + crudas.length);
    } finally {
      setCargandoMasUsuariosAdmin(false);
    }
  };

  const cargarMasCompradores = async () => {
    if (cargandoMasCompradoresAdmin || !hayMasCompradoresAdmin) return;
    setCargandoMasCompradoresAdmin(true);
    try {
      const cRes = await supabase.rpc('admin_list_compradores', {
        p_buscar: busquedaCompradores,
        p_limit: ADMIN_LIST_PAGE,
        p_offset: offsetCompradoresAdmin,
      });
      if (cRes.error) {
        setError(cRes.error.message);
        setHayMasCompradoresAdmin(false);
        return;
      }
      const rows = (cRes.data ?? []) as AdminComprador[];
      setCompradores((prev) => {
        const vistos = new Set(prev.map((c) => c.user_id));
        return [...prev, ...rows.filter((c) => !vistos.has(c.user_id))];
      });
      setHayMasCompradoresAdmin(rows.length === ADMIN_LIST_PAGE);
      setOffsetCompradoresAdmin((prev) => prev + rows.length);
    } finally {
      setCargandoMasCompradoresAdmin(false);
    }
  };

  const cargarVendedores = async (buscar: string) => {
    const t = buscar.trim();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let q: any = supabase.from('tiendas').select(ADMIN_TIENDAS_SELECT);
    if (t) {
      const esc = escapeIlikePatron(t);
      q = q.or(
        `rif.ilike.%${esc}%,nombre.ilike.%${esc}%,nombre_comercial.ilike.%${esc}%,telefono.ilike.%${esc}%,email.ilike.%${esc}%`
      );
    }
    const vRes = await q
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .range(0, ADMIN_LIST_PAGE - 1);
    if (vRes.error) setError(vRes.error.message);
    let rows = ((vRes.data ?? []) as AdminTienda[]).filter((r) => !esTiendaVitrina(r.rif));
    const hayMas = ((vRes.data ?? []) as AdminTienda[]).length === ADMIN_LIST_PAGE;

    if (!t) {
      const { data: suspendidas } = await fetchTiendasSuspendidasImpago(2000);
      if (suspendidas.length) {
        for (const tienda of suspendidas) {
          if (esTiendaVitrina(tienda.rif)) continue;
          const idx = rows.findIndex((r) => r.id === tienda.id);
          if (idx >= 0) {
            rows[idx] = { ...rows[idx], ...tienda };
          } else {
            rows.push(tienda);
          }
        }
        rows.sort((a, b) => {
          const sa = perfilSuspendidoPorImpago(a) ? 0 : 1;
          const sb = perfilSuspendidoPorImpago(b) ? 0 : 1;
          if (sa !== sb) return sa - sb;
          return cmpIsoDesc(a.created_at, b.created_at);
        });
      }
    }

    setVendedores(rows);
    setHayMasVendedoresAdmin(hayMas);
    setOffsetVendedoresAdmin(hayMas ? ADMIN_LIST_PAGE : rows.length);
  };

  const cargarMasVendedores = async () => {
    if (cargandoMasVendedoresAdmin || !hayMasVendedoresAdmin) return;
    setCargandoMasVendedoresAdmin(true);
    try {
      const t = busquedaVendedores.trim();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let q: any = supabase.from('tiendas').select(ADMIN_TIENDAS_SELECT);
      if (t) {
        const esc = escapeIlikePatron(t);
        q = q.or(
          `rif.ilike.%${esc}%,nombre.ilike.%${esc}%,nombre_comercial.ilike.%${esc}%,telefono.ilike.%${esc}%,email.ilike.%${esc}%`
        );
      }
      const vRes = await q
        .order('created_at', { ascending: false })
        .order('id', { ascending: false })
        .range(offsetVendedoresAdmin, offsetVendedoresAdmin + ADMIN_LIST_PAGE - 1);
      if (vRes.error) {
        setError(vRes.error.message);
        return;
      }
      const crudas = (vRes.data ?? []) as AdminTienda[];
      const rows = crudas.filter((r) => !esTiendaVitrina(r.rif));
      setVendedores((prev) => concatenarUnicosPorId(prev, rows));
      setHayMasVendedoresAdmin(crudas.length === ADMIN_LIST_PAGE);
      setOffsetVendedoresAdmin((prev) => prev + crudas.length);
    } finally {
      setCargandoMasVendedoresAdmin(false);
    }
  };

  const normalizarFilasInventario = (rows: unknown[]): AdminInventarioVendedor[] =>
    (rows as (AdminTienda & {
      items_cargados?: number;
      productos?: { count?: number }[] | { count?: number };
    })[])
      .map((r) => ({
        ...r,
        items_cargados: itemsCargadosDesdeFila(r),
      }))
      .filter((r) => !esTiendaVitrina(r.rif));

  const cargarInventarioPorVendedor = async (buscar: string, filtro: FiltroInventarioVendedor) => {
    const t = buscar.trim();
    setInventarioVendedoresError(null);
    const rpc = await supabase.rpc('admin_inventario_por_vendedor', {
      p_buscar: t,
      p_filtro: filtro,
      p_limit: ADMIN_LIST_PAGE,
      p_offset: 0,
    });
    if (!rpc.error) {
      const rows = normalizarFilasInventario(rpc.data ?? []);
      setInventarioVendedores(rows);
      setHayMasInventarioVendedores(rows.length === ADMIN_LIST_PAGE);
      setOffsetInventarioVendedores(rows.length);
      return;
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let q: any = supabase.from('tiendas').select(`${ADMIN_TIENDAS_SELECT}, productos(count)`);
    if (t) {
      const esc = escapeIlikePatron(t);
      q = q.or(
        `rif.ilike.%${esc}%,nombre.ilike.%${esc}%,nombre_comercial.ilike.%${esc}%,telefono.ilike.%${esc}%,estado.ilike.%${esc}%,ciudad.ilike.%${esc}%`
      );
    }
    const vRes = await q
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .range(0, ADMIN_LIST_PAGE - 1);
    if (vRes.error) {
      setInventarioVendedoresError(
        `${rpc.error.message} Alternativa: ${vRes.error.message}. Ejecuta supabase-admin-inventario-vendedor.sql en el SQL Editor.`
      );
      setInventarioVendedores([]);
      setHayMasInventarioVendedores(false);
      setOffsetInventarioVendedores(0);
      return;
    }
    let rows = normalizarFilasInventario(vRes.data ?? []);
    if (filtro === 'sin_items') rows = rows.filter((r) => r.items_cargados === 0);
    if (filtro === 'con_items') rows = rows.filter((r) => r.items_cargados > 0);
    setInventarioVendedores(rows);
    setHayMasInventarioVendedores((vRes.data ?? []).length === ADMIN_LIST_PAGE);
    setOffsetInventarioVendedores((vRes.data ?? []).length);
  };

  const cargarMasInventarioPorVendedor = async () => {
    if (cargandoMasInventarioVendedores || !hayMasInventarioVendedores) return;
    setCargandoMasInventarioVendedores(true);
    try {
      const t = busquedaInventarioVendedores.trim();
      const rpc = await supabase.rpc('admin_inventario_por_vendedor', {
        p_buscar: t,
        p_filtro: filtroInventarioVendedores,
        p_limit: ADMIN_LIST_PAGE,
        p_offset: offsetInventarioVendedores,
      });
      if (!rpc.error) {
        const rows = normalizarFilasInventario(rpc.data ?? []);
        setInventarioVendedores((prev) => concatenarUnicosPorId(prev, rows));
        setHayMasInventarioVendedores(rows.length === ADMIN_LIST_PAGE);
        setOffsetInventarioVendedores((prev) => prev + rows.length);
        return;
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let q: any = supabase.from('tiendas').select(`${ADMIN_TIENDAS_SELECT}, productos(count)`);
      if (t) {
        const esc = escapeIlikePatron(t);
        q = q.or(
          `rif.ilike.%${esc}%,nombre.ilike.%${esc}%,nombre_comercial.ilike.%${esc}%,telefono.ilike.%${esc}%,estado.ilike.%${esc}%,ciudad.ilike.%${esc}%`
        );
      }
      const vRes = await q
        .order('created_at', { ascending: false })
        .order('id', { ascending: false })
        .range(offsetInventarioVendedores, offsetInventarioVendedores + ADMIN_LIST_PAGE - 1);
      if (vRes.error) {
        setInventarioVendedoresError(vRes.error.message);
        return;
      }
      let rows = normalizarFilasInventario(vRes.data ?? []);
      if (filtroInventarioVendedores === 'sin_items') {
        rows = rows.filter((r) => r.items_cargados === 0);
      }
      if (filtroInventarioVendedores === 'con_items') {
        rows = rows.filter((r) => r.items_cargados > 0);
      }
      setInventarioVendedores((prev) => concatenarUnicosPorId(prev, rows));
      setHayMasInventarioVendedores((vRes.data ?? []).length === ADMIN_LIST_PAGE);
      setOffsetInventarioVendedores((prev) => prev + (vRes.data ?? []).length);
    } finally {
      setCargandoMasInventarioVendedores(false);
    }
  };

  const irAProductosDeVendedor = (tiendaId: string) => {
    const filtros: FiltrosConsultaAdminProductos = {
      texto: '',
      estado: 'todos',
      vertical: 'todos',
      tiendaId,
    };
    setBusquedaProductosAdminDraft('');
    setFiltroEstadoProductosAdminDraft('todos');
    setAdminFiltroVerticalDraft('todos');
    setAdminFiltroVendedorTiendaIdDraft(tiendaId);
    setBusquedaProductosAdminAplicada('');
    setFiltroEstadoProductosAdmin('todos');
    setAdminFiltroVertical('todos');
    setAdminFiltroVendedorTiendaId(tiendaId);
    setTab('productos');
    void cargarProductosPrimeraPagina({ conIndicadorFiltros: true, filtros });
  };

  const cargarTalleres = async (buscar: string) => {
    const t = buscar.trim();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let q: any = supabase.from('talleres').select(ADMIN_TALLERES_SELECT);
    if (t) {
      const esc = escapeIlikePatron(t);
      q = q.or(
        `rif.ilike.%${esc}%,nombre.ilike.%${esc}%,nombre_comercial.ilike.%${esc}%,telefono.ilike.%${esc}%,email.ilike.%${esc}%`
      );
    }
    const tRes = await q
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .range(0, ADMIN_LIST_PAGE - 1);
    if (tRes.error) setError(tRes.error.message);
    let rows = (tRes.data ?? []) as AdminTaller[];
    const hayMas = rows.length === ADMIN_LIST_PAGE;

    if (!t) {
      const { data: suspendidos } = await fetchTalleresSuspendidosImpago(2000);
      if (suspendidos.length) {
        for (const taller of suspendidos) {
          const idx = rows.findIndex((r) => r.id === taller.id);
          if (idx >= 0) {
            rows[idx] = { ...rows[idx], ...taller };
          } else {
            rows.push(taller);
          }
        }
        rows.sort((a, b) => {
          const sa = perfilSuspendidoPorImpago(a) ? 0 : 1;
          const sb = perfilSuspendidoPorImpago(b) ? 0 : 1;
          if (sa !== sb) return sa - sb;
          return cmpIsoDesc(a.created_at, b.created_at);
        });
      }
    }

    setTalleres(rows);
    setHayMasTalleresAdmin(hayMas);
    setOffsetTalleresAdmin(hayMas ? ADMIN_LIST_PAGE : rows.length);
  };

  const cargarGruas = async (buscar: string) => {
    const t = buscar.trim();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let q: any = supabase.from('gruas').select(ADMIN_GRUAS_SELECT);
    if (t) {
      const esc = escapeIlikePatron(t);
      q = q.or(
        `rif.ilike.%${esc}%,nombre.ilike.%${esc}%,nombre_comercial.ilike.%${esc}%,telefono.ilike.%${esc}%,email.ilike.%${esc}%`
      );
    }
    const gRes = await q
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .range(0, ADMIN_LIST_PAGE - 1);
    if (gRes.error) setError(gRes.error.message);
    const rows = (gRes.data ?? []) as AdminGrua[];
    const hayMas = rows.length === ADMIN_LIST_PAGE;
    if (!t) {
      rows.sort((a, b) => {
        const sa = perfilSuspendidoPorImpago(a) ? 0 : 1;
        const sb = perfilSuspendidoPorImpago(b) ? 0 : 1;
        if (sa !== sb) return sa - sb;
        return cmpIsoDesc(a.created_at, b.created_at);
      });
    }
    setGruas(rows);
    setHayMasGruasAdmin(hayMas);
    setOffsetGruasAdmin(hayMas ? ADMIN_LIST_PAGE : rows.length);
  };

  const cargarMasTalleres = async () => {
    if (cargandoMasTalleresAdmin || !hayMasTalleresAdmin) return;
    setCargandoMasTalleresAdmin(true);
    try {
      const t = busquedaTalleres.trim();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let q: any = supabase.from('talleres').select(ADMIN_TALLERES_SELECT);
      if (t) {
        const esc = escapeIlikePatron(t);
        q = q.or(
          `rif.ilike.%${esc}%,nombre.ilike.%${esc}%,nombre_comercial.ilike.%${esc}%,telefono.ilike.%${esc}%,email.ilike.%${esc}%`
        );
      }
      const tRes = await q
        .order('created_at', { ascending: false })
        .order('id', { ascending: false })
        .range(offsetTalleresAdmin, offsetTalleresAdmin + ADMIN_LIST_PAGE - 1);
      if (tRes.error) {
        setError(tRes.error.message);
        return;
      }
      const rows = (tRes.data ?? []) as AdminTaller[];
      setTalleres((prev) => concatenarUnicosPorId(prev, rows));
      setHayMasTalleresAdmin(rows.length === ADMIN_LIST_PAGE);
      setOffsetTalleresAdmin((prev) => prev + rows.length);
    } finally {
      setCargandoMasTalleresAdmin(false);
    }
  };

  const cargarMasGruas = async () => {
    if (cargandoMasGruasAdmin || !hayMasGruasAdmin) return;
    setCargandoMasGruasAdmin(true);
    try {
      const t = busquedaGruas.trim();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let q: any = supabase.from('gruas').select(ADMIN_GRUAS_SELECT);
      if (t) {
        const esc = escapeIlikePatron(t);
        q = q.or(
          `rif.ilike.%${esc}%,nombre.ilike.%${esc}%,nombre_comercial.ilike.%${esc}%,telefono.ilike.%${esc}%,email.ilike.%${esc}%`
        );
      }
      const gRes = await q
        .order('created_at', { ascending: false })
        .order('id', { ascending: false })
        .range(offsetGruasAdmin, offsetGruasAdmin + ADMIN_LIST_PAGE - 1);
      if (gRes.error) {
        setError(gRes.error.message);
        return;
      }
      const rows = (gRes.data ?? []) as AdminGrua[];
      setGruas((prev) => concatenarUnicosPorId(prev, rows));
      setHayMasGruasAdmin(rows.length === ADMIN_LIST_PAGE);
      setOffsetGruasAdmin((prev) => prev + rows.length);
    } finally {
      setCargandoMasGruasAdmin(false);
    }
  };

  const cargarAjusteCobro = async () => {
    const { data, error: rpcError } = await supabase.rpc('admin_leer_ajuste_cobro');
    if (rpcError) {
      setAjusteCobro(null);
      setAjusteCobroAviso(
        'Para usar este control, ejecuta el archivo supabase-ajuste-cobro.sql en el editor SQL de Supabase.'
      );
      return;
    }
    const leido = leerAjusteCobro(data);
    if (!leido) {
      setAjusteCobro(null);
      setAjusteCobroAviso('No se pudo leer el ajuste de cobro.');
      return;
    }
    setAjusteCobro(leido);
    setAjusteCobroAviso(null);
  };

  const cambiarAjusteCobro = async (modo: 'cortesia' | 'pago') => {
    if (ajusteCobro == null || ajusteCobro.modo === modo) return;
    const hasta = fechaCobroLegible(ajusteCobro.cortesiaHasta);
    const confirmar =
      modo === 'cortesia'
        ? `¿Mantener a todos vigentes hasta el ${hasta}? Nadie se oculta por impago. El bloqueo manual sigue igual y las fechas de cada cuenta no se borran.`
        : '¿Volver a la modalidad de pago? Quien no tenga fecha vigente deja de verse en la web. Las fechas guardadas no cambian.';
    if (!window.confirm(confirmar)) return;
    setGuardandoAjusteCobro(true);
    setAjusteCobroAviso(null);
    const { data, error: rpcError } = await supabase.rpc('admin_set_ajuste_cobro', { p_modo: modo });
    setGuardandoAjusteCobro(false);
    if (rpcError) {
      setAjusteCobroAviso(rpcError.message);
      return;
    }
    const leido = leerAjusteCobro(data);
    if (leido) {
      setAjusteCobro(leido);
      cobroCortesiaActiva = leido.activa;
    }
    await cargarKpis();
  };

  const cargarAjustePausaArticulos = async () => {
    const { data, error: rpcError } = await supabase.rpc('admin_leer_ajuste_pausa_articulos');
    if (rpcError) {
      setAjustePausaArticulos(null);
      setAjustePausaArticulosAviso(
        'Para usar este control, ejecuta el archivo supabase-ajuste-pausa-articulos.sql en el editor SQL de Supabase.'
      );
      return;
    }
    const leido = leerAjustePausaArticulos(data);
    if (!leido) {
      setAjustePausaArticulos(null);
      setAjustePausaArticulosAviso('No se pudo leer el ajuste de pausa de artículos.');
      return;
    }
    setAjustePausaArticulos(leido);
    setAjustePausaArticulosAviso(null);
  };

  const cambiarAjustePausaArticulos = async (modo: 'pausar' | 'no_pausar') => {
    if (ajustePausaArticulos == null || ajustePausaArticulos.modo === modo) return;
    const confirmar =
      modo === 'no_pausar'
        ? '¿Dejar de pausar artículos por fecha? El proceso diario no pausará más. Los que ya están pausados siguen pausados, y la pausa manual sigue igual.'
        : '¿Volver al modo de pausar artículos? Lo que lleve más de 60 días sin confirmar stock se pausará en la próxima corrida automática.';
    if (!window.confirm(confirmar)) return;
    setGuardandoAjustePausaArticulos(true);
    setAjustePausaArticulosAviso(null);
    const { data, error: rpcError } = await supabase.rpc('admin_set_ajuste_pausa_articulos', {
      p_modo: modo,
    });
    setGuardandoAjustePausaArticulos(false);
    if (rpcError) {
      setAjustePausaArticulosAviso(rpcError.message);
      return;
    }
    const leido = leerAjustePausaArticulos(data);
    if (leido) setAjustePausaArticulos(leido);
  };

  const cargar = async (opts?: { silencioso?: boolean }) => {
    const silencioso = opts?.silencioso === true;
    if (!silencioso) {
      setCargando(true);
      setError(null);
    }
    await Promise.all([
      cargarKpis(),
      cargarAjusteCobro(),
      cargarAjustePausaArticulos(),
      cargarFlujoContactos(),
      cargarConteoPorEstado(),
    ]);
    await Promise.all([
      cargarUsuarios(''),
      cargarCompradores(''),
      cargarVendedores(''),
      cargarTalleres(''),
      cargarGruas(''),
    ]);
    // Productos: solo primera página (o al entrar a la pestaña); ya no se descarga el catálogo entero.
    if (tab === 'productos' || productosTabCargada) {
      await cargarProductosPrimeraPagina();
    }
    if (tab === 'inventario_vendedores') {
      await cargarInventarioPorVendedor(busquedaInventarioVendedores, filtroInventarioVendedores);
    }
    if (!silencioso) setCargando(false);
  };

  useEffect(() => {
    void cargar();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- carga inicial del panel
  }, []);

  useEffect(() => {
    if (tab !== 'productos') return;
    if (productosTabCargada) return;
    void cargarProductosPrimeraPagina({ conIndicadorFiltros: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- solo al entrar a Productos la primera vez
  }, [tab]);

  useEffect(() => {
    if (tab !== 'usuarios') return;
    const tm = window.setTimeout(() => {
      void cargarUsuarios(busquedaUsuarios);
    }, 400);
    return () => window.clearTimeout(tm);
  }, [busquedaUsuarios, tab]);

  useEffect(() => {
    if (tab !== 'compradores') return;
    const tm = window.setTimeout(() => {
      void cargarCompradores(busquedaCompradores);
    }, 400);
    return () => window.clearTimeout(tm);
  }, [busquedaCompradores, tab]);

  useEffect(() => {
    if (tab !== 'vendedores') return;
    const tm = window.setTimeout(() => {
      void cargarVendedores(busquedaVendedores);
    }, 400);
    return () => window.clearTimeout(tm);
  }, [busquedaVendedores, tab]);

  useEffect(() => {
    if (tab !== 'inventario_vendedores') return;
    const tm = window.setTimeout(() => {
      void cargarInventarioPorVendedor(busquedaInventarioVendedores, filtroInventarioVendedores);
    }, 400);
    return () => window.clearTimeout(tm);
  }, [busquedaInventarioVendedores, filtroInventarioVendedores, tab]);

  useEffect(() => {
    if (tab !== 'talleres') return;
    const tm = window.setTimeout(() => {
      void cargarTalleres(busquedaTalleres);
    }, 400);
    return () => window.clearTimeout(tm);
  }, [busquedaTalleres, tab]);

  useEffect(() => {
    if (tab !== 'gruas') return;
    const tm = window.setTimeout(() => {
      void cargarGruas(busquedaGruas);
    }, 400);
    return () => window.clearTimeout(tm);
  }, [busquedaGruas, tab]);

  useEffect(() => {
    if (tab !== 'mostrador') return;
    if (mostradorTodos != null) return;
    let cancelado = false;
    const PAGE = 1000;
    const selectCols = 'id, user_id, nombre, nombre_comercial, rif';
    void (async () => {
      const all: AdminTienda[] = [];
      let offset = 0;
      try {
        for (;;) {
          const { data, error: err } = await supabase
            .from('tiendas')
            .select(selectCols)
            .order('nombre_comercial', { ascending: true })
            .range(offset, offset + PAGE - 1);
          if (cancelado) return;
          if (err) {
            setMostradorTodos([]);
            return;
          }
          const rows = (data ?? []) as AdminTienda[];
          all.push(...rows);
          if (rows.length < PAGE) break;
          offset += PAGE;
        }
        if (cancelado) return;
        const vistos = new Set<string>();
        const unicos: AdminTienda[] = [];
        for (const t of all) {
          if (!vitrinaMuestraVisita(t)) continue;
          if (vistos.has(t.user_id)) continue;
          vistos.add(t.user_id);
          unicos.push(t);
        }
        unicos.sort((a, b) =>
          etiquetaVendedorMostrador(a).localeCompare(etiquetaVendedorMostrador(b), 'es')
        );
        setMostradorTodos(unicos);
      } catch {
        if (!cancelado) setMostradorTodos([]);
      }
    })();
    return () => {
      cancelado = true;
    };
  }, [tab, mostradorTodos]);

  useEffect(() => {
    if (tab !== 'mostrador') return;
    const q = mostradorTexto.trim();
    if (q.length < 2) {
      setMostradorRemotos([]);
      setMostradorBuscando(false);
      return;
    }
    let cancelado = false;
    setMostradorBuscando(true);
    const tm = window.setTimeout(() => {
      void (async () => {
        try {
          let query = supabase.from('tiendas').select(ADMIN_TIENDAS_SELECT).limit(80);
          query = aplicarTerminosTextoABusquedaTiendas(query, q);
          const { data, error: err } = await query;
          if (cancelado) return;
          if (err) {
            setMostradorRemotos([]);
            return;
          }
          const vistos = new Set<string>();
          const rows: AdminTienda[] = [];
          for (const t of (data ?? []) as AdminTienda[]) {
            if (!vitrinaMuestraVisita(t)) continue;
            if (vistos.has(t.user_id)) continue;
            vistos.add(t.user_id);
            rows.push(t);
          }
          setMostradorRemotos(rows);
        } finally {
          if (!cancelado) setMostradorBuscando(false);
        }
      })();
    }, 350);
    return () => {
      cancelado = true;
      window.clearTimeout(tm);
    };
  }, [tab, mostradorTexto]);

  useEffect(() => {
    if (!mostradorListaAbierta) return;
    const onDown = (e: MouseEvent) => {
      const el = mostradorVendedorRef.current;
      if (el && !el.contains(e.target as Node)) setMostradorListaAbierta(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [mostradorListaAbierta]);

  useEffect(() => {
    if (kpiDetalle !== 'flujo_hoy_fichas') return;
    let cancelled = false;
    setFichasHoy(null);
    setFichasHoyError(null);
    void (async () => {
      const { data, error: e } = await supabase.rpc('admin_flujo_fichas_hoy');
      if (cancelled) return;
      if (e) {
        setFichasHoyError(e.message);
        setFichasHoy([]);
        return;
      }
      setFichasHoy((data ?? []) as FilaFichaHoy[]);
    })();
    return () => {
      cancelled = true;
    };
  }, [kpiDetalle]);

  useEffect(() => {
    if (!kpiDetalle && !especialidadTallerModal && !userIdPerfilModal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setKpiDetalle(null);
        setEspecialidadTallerModal(null);
        setUserIdPerfilModal(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [kpiDetalle, especialidadTallerModal, userIdPerfilModal]);

  useEffect(() => {
    if (kpiDetalle !== 'vendedores_suspendidos_impago') {
      setListaSuspendidasImpagoModal(null);
      setErrListaSuspendidasImpagoModal(null);
    }
    if (kpiDetalle !== 'talleres_suspendidos_impago') {
      setListaTalleresSuspendidosImpagoModal(null);
      setErrListaTalleresSuspendidosImpagoModal(null);
    }
    if (
      kpiDetalle !== 'vendedores_suspendidos_impago' &&
      kpiDetalle !== 'talleres_suspendidos_impago'
    ) {
      return;
    }
    let cancelled = false;
    if (kpiDetalle === 'vendedores_suspendidos_impago') {
      setListaSuspendidasImpagoModal(null);
      setErrListaSuspendidasImpagoModal(null);
      void (async () => {
        const { data, rpcError } = await fetchTiendasSuspendidasImpago(2000);
        if (cancelled) return;
        if (data.length === 0 && rpcError) {
          setErrListaSuspendidasImpagoModal(rpcError);
          return;
        }
        setListaSuspendidasImpagoModal(data);
      })();
    } else {
      setListaTalleresSuspendidosImpagoModal(null);
      setErrListaTalleresSuspendidosImpagoModal(null);
      void (async () => {
        const { data, rpcError } = await fetchTalleresSuspendidosImpago(2000);
        if (cancelled) return;
        if (data.length === 0 && rpcError) {
          setErrListaTalleresSuspendidosImpagoModal(rpcError);
          return;
        }
        setListaTalleresSuspendidosImpagoModal(data);
      })();
    }
    return () => {
      cancelled = true;
    };
  }, [kpiDetalle]);

  useEffect(() => {
    if (!esKpiDetallePausados(kpiDetalle)) {
      setListaProductosPausadosModal(null);
      setErrListaProductosPausadosModal(null);
      return;
    }
    let cancelled = false;
    setListaProductosPausadosModal(null);
    setErrListaProductosPausadosModal(null);
    void (async () => {
      const res = await supabase
        .from('productos')
        .select(ADMIN_PRODUCTOS_SELECT)
        .or('activo.is.null,activo.eq.false')
        .order('created_at', { ascending: false });
      if (cancelled) return;
      if (res.error) {
        setErrListaProductosPausadosModal(res.error.message);
        return;
      }
      const rows = (res.data ?? []) as AdminProducto[];
      setListaProductosPausadosModal(rows.filter((p) => p.activo !== true));
    })();
    return () => {
      cancelled = true;
    };
  }, [kpiDetalle]);

  useEffect(() => {
    if (!esKpiDetalleCatalogoVertical(kpiDetalle)) {
      setListaProductosCatalogoModal(null);
      setErrListaProductosCatalogoModal(null);
      return;
    }
    const vertical = kpiDetalle === 'catalogo_moto' ? 'moto' : 'auto';
    let cancelled = false;
    setListaProductosCatalogoModal(null);
    setErrListaProductosCatalogoModal(null);
    void (async () => {
      const res = await fetchProductosCatalogoVerticalAdmin({ vertical });
      if (cancelled) return;
      if (res.error) {
        setErrListaProductosCatalogoModal(res.error);
        return;
      }
      setListaProductosCatalogoModal(res.productos);
    })();
    return () => {
      cancelled = true;
    };
  }, [kpiDetalle]);

  const numeroProducto = (clave: keyof AdminKpis, respaldo: number) => {
    const contado = conteoProductos?.[clave];
    if (typeof contado === 'number') return contado;
    const remoto = kpis?.[clave];
    if (typeof remoto === 'number') return remoto;
    return respaldo;
  };
  const vendedoresN = kpis?.vendedores_total ?? vendedores.length;
  const talleresN = kpis?.talleres_total ?? talleres.length;
  const gruasN = kpis?.gruas_total ?? gruas.length;
  const usuariosCuentas = vendedoresN + talleresN + gruasN;
  const totalProductos = numeroProducto('productos_total', productos.length);
  const productosActivos = numeroProducto(
    'productos_activos',
    productos.filter((p) => p.activo).length
  );
  const productosPausadosStock0 = numeroProducto(
    'productos_pausados_stock0',
    productos.filter((p) => clasificarMotivoPausa(p) === 'stock0').length
  );
  const productosPausadosFecha = numeroProducto(
    'productos_pausados_fecha',
    productos.filter((p) => clasificarMotivoPausa(p) === 'fecha').length
  );
  const productosPausadosVendedor = numeroProducto(
    'productos_pausados_vendedor',
    productos.filter((p) => clasificarMotivoPausa(p) === 'vendedor').length
  );
  const productosCountAuto = numeroProducto(
    'productos_auto',
    productos.filter((p) => (p.vertical ?? 'auto') === 'auto').length
  );
  const productosCountMoto = numeroProducto(
    'productos_moto',
    productos.filter((p) => p.vertical === 'moto').length
  );

  const emailsPorUserId = useMemo(() => {
    const m = new Map<string, string | null>();
    for (const u of usuarios) {
      m.set(u.user_id, u.email);
    }
    return m;
  }, [usuarios]);

  const rifPorUserId = useMemo(() => {
    const m = new Map<string, string | null>();
    for (const v of vendedores) {
      const r = v.rif?.trim();
      if (r) m.set(v.user_id, r);
    }
    for (const t of talleres) {
      const r = t.rif?.trim();
      if (r) m.set(t.user_id, r);
    }
    for (const g of gruas) {
      const r = g.rif?.trim();
      if (r) m.set(g.user_id, r);
    }
    return m;
  }, [vendedores, talleres, gruas]);

  const vendedoresParaFiltroProductos = useMemo(() => {
    return [...vendedores].sort((a, b) => {
      const la = (a.nombre_comercial || a.nombre || '').toLocaleLowerCase('es');
      const lb = (b.nombre_comercial || b.nombre || '').toLocaleLowerCase('es');
      return la.localeCompare(lb, 'es');
    });
  }, [vendedores]);

  const vendedoresParaMostrador = useMemo(() => {
    const vistos = new Set<string>();
    return vendedoresParaFiltroProductos.filter((v) => {
      if (vistos.has(v.user_id)) return false;
      vistos.add(v.user_id);
      return true;
    });
  }, [vendedoresParaFiltroProductos]);

  const vendedoresMostradorSugeridos = useMemo(() => {
    const porUser = new Map<string, AdminTienda>();
    for (const v of mostradorTodos ?? vendedoresParaMostrador) porUser.set(v.user_id, v);
    for (const v of mostradorRemotos) {
      if (!porUser.has(v.user_id)) porUser.set(v.user_id, v);
    }
    const pool = [...porUser.values()]
      .filter((v) => vitrinaMuestraVisita(v))
      .sort((a, b) => etiquetaVendedorMostrador(a).localeCompare(etiquetaVendedorMostrador(b), 'es'));
    const q = mostradorTexto.trim();
    if (!q) return pool;
    return pool.filter((v) =>
      productoCoincideTextoFlexible([v.nombre_comercial, v.nombre, v.rif], q)
    );
  }, [vendedoresParaMostrador, mostradorRemotos, mostradorTodos, mostradorTexto]);

  /** Vendedores activos (aprobados y no bloqueados) para carga masiva admin. */
  const vendedoresActivosImportAdmin = useMemo(() => {
    return vendedores
      .filter((v) => {
        if ((v.aprobacion_estado ?? 'aprobado') !== 'aprobado') return false;
        if (v.bloqueado === true) return false;
        const vert = (v.vertical ?? 'auto') === 'moto' ? 'moto' : 'auto';
        return vert === adminImportVertical;
      })
      .sort((a, b) => {
        const la = (a.nombre_comercial || a.nombre || '').toLocaleLowerCase('es');
        const lb = (b.nombre_comercial || b.nombre || '').toLocaleLowerCase('es');
        return la.localeCompare(lb, 'es');
      });
  }, [vendedores, adminImportVertical]);

  const adminImportEtiquetaVendedor = useMemo(() => {
    const v = vendedores.find((x) => x.id === adminImportTiendaId);
    if (!v) return null;
    return v.nombre_comercial?.trim() || v.nombre?.trim() || v.id;
  }, [vendedores, adminImportTiendaId]);

  const vendedoresActivosDescargaAdmin = useMemo(() => {
    return vendedores
      .filter((v) => {
        if ((v.aprobacion_estado ?? 'aprobado') !== 'aprobado') return false;
        if (v.bloqueado === true) return false;
        const vert = (v.vertical ?? 'auto') === 'moto' ? 'moto' : 'auto';
        return vert === adminDescargaVertical;
      })
      .sort((a, b) => {
        const la = (a.nombre_comercial || a.nombre || '').toLocaleLowerCase('es');
        const lb = (b.nombre_comercial || b.nombre || '').toLocaleLowerCase('es');
        return la.localeCompare(lb, 'es');
      });
  }, [vendedores, adminDescargaVertical]);

  const adminDescargaEtiquetaVendedor = useMemo(() => {
    const v = vendedores.find((x) => x.id === adminDescargaTiendaId);
    if (!v) return null;
    return v.nombre_comercial?.trim() || v.nombre?.trim() || v.id;
  }, [vendedores, adminDescargaTiendaId]);

  const vendedoresVisibles = useMemo(() => {
    let list = [...vendedores];
    if (filtroListaVendedores === 'suspendidos') {
      list = list.filter(perfilSuspendidoPorImpago);
    } else if (filtroListaVendedores === 'nuevos_5d') {
      list = list.filter((v) => esRegistroNegocioNuevo(v.created_at));
    }
    list.sort((a, b) => {
      const sa = perfilSuspendidoPorImpago(a) ? 0 : 1;
      const sb = perfilSuspendidoPorImpago(b) ? 0 : 1;
      if (sa !== sb) return sa - sb;
      return cmpIsoDesc(a.created_at, b.created_at);
    });
    return list;
  }, [vendedores, filtroListaVendedores]);

  const vendedoresSuspendidosEnLista = useMemo(
    () => vendedores.filter(perfilSuspendidoPorImpago).length,
    [vendedores]
  );

  const vendedoresNuevos5DiasEnLista = useMemo(
    () => vendedores.filter((v) => esRegistroNegocioNuevo(v.created_at)).length,
    [vendedores]
  );

  const talleresVisibles = useMemo(() => {
    let list = [...talleres];
    if (filtroListaTalleres === 'suspendidos') {
      list = list.filter(perfilSuspendidoPorImpago);
    } else if (filtroListaTalleres === 'nuevos_5d') {
      list = list.filter((t) => esRegistroNegocioNuevo(t.created_at));
    }
    list.sort((a, b) => {
      const sa = perfilSuspendidoPorImpago(a) ? 0 : 1;
      const sb = perfilSuspendidoPorImpago(b) ? 0 : 1;
      if (sa !== sb) return sa - sb;
      return cmpIsoDesc(a.created_at, b.created_at);
    });
    return list;
  }, [talleres, filtroListaTalleres]);

  const talleresSuspendidosEnLista = useMemo(
    () => talleres.filter(perfilSuspendidoPorImpago).length,
    [talleres]
  );

  const talleresNuevos5DiasEnLista = useMemo(
    () => talleres.filter((t) => esRegistroNegocioNuevo(t.created_at)).length,
    [talleres]
  );

  /** Ya filtrado en servidor; la lista es la página(s) cargada(s). */
  const productosFiltrados = productos;
  const productosPendientesFiltrados = useMemo(
    () => productosFiltrados.filter((p) => (p.aprobacion_publica ?? 'aprobado') === 'pendiente'),
    [productosFiltrados]
  );
  const vendedoresPendientesVisibles = useMemo(
    () => vendedores.filter((v) => (v.aprobacion_estado ?? 'aprobado') === 'pendiente'),
    [vendedores]
  );
  const talleresPendientesVisibles = useMemo(
    () => talleres.filter((t) => (t.aprobacion_estado ?? 'aprobado') === 'pendiente'),
    [talleres]
  );

  const gruasVisibles = useMemo(() => {
    let list = [...gruas];
    if (filtroListaGruas === 'suspendidos') {
      list = list.filter(perfilSuspendidoPorImpago);
    } else if (filtroListaGruas === 'nuevos_5d') {
      list = list.filter((g) => esRegistroNegocioNuevo(g.created_at));
    }
    list.sort((a, b) => {
      const sa = perfilSuspendidoPorImpago(a) ? 0 : 1;
      const sb = perfilSuspendidoPorImpago(b) ? 0 : 1;
      if (sa !== sb) return sa - sb;
      return cmpIsoDesc(a.created_at, b.created_at);
    });
    return list;
  }, [gruas, filtroListaGruas]);

  const gruasSuspendidasEnLista = useMemo(
    () => gruas.filter(perfilSuspendidoPorImpago).length,
    [gruas]
  );

  const gruasNuevas5DiasEnLista = useMemo(
    () => gruas.filter((g) => esRegistroNegocioNuevo(g.created_at)).length,
    [gruas]
  );

  const gruasPendientesVisibles = useMemo(
    () => gruas.filter((g) => (g.aprobacion_estado ?? 'aprobado') === 'pendiente'),
    [gruas]
  );
  const productosPendientesWeb = numeroProducto(
    'productos_pendientes_web',
    productos.filter((p) => (p.aprobacion_publica ?? 'aprobado') === 'pendiente').length
  );
  /** Conteo operativo post auto-aprobación: registros recientes a revisar. */
  const vendedoresNuevos5Dias = vendedoresNuevos5DiasEnLista;
  const talleresNuevos5Dias = talleresNuevos5DiasEnLista;
  const gruasNuevas5Dias = gruasNuevas5DiasEnLista;
  const vendedoresSuspendidosImpago =
    kpis?.vendedores_suspendidos_impago ?? vendedores.filter(perfilSuspendidoPorImpago).length;
  const talleresSuspendidosImpago =
    kpis?.talleres_suspendidos_impago ?? talleres.filter(perfilSuspendidoPorImpago).length;

  const listasKpiResumen = useMemo(() => {
    const u = [...usuarios].sort((a, b) => cmpIsoDesc(a.creado_en, b.creado_en));
    const v = [...vendedores].sort((a, b) => cmpIsoDesc(a.created_at, b.created_at));
    const t = [...talleres].sort((a, b) => cmpIsoDesc(a.created_at, b.created_at));
    const c = [...compradores].sort((a, b) => cmpIsoDesc(a.creado_en, b.creado_en));
    const pReciente = [...productos].sort((a, b) => cmpIsoDesc(a.created_at, b.created_at));
    const pActivos = pReciente.filter((p) => p.activo);
    const pPausados = pReciente.filter((p) => p.activo !== true);
    const pPausadosStock0 = pPausados.filter((p) => clasificarMotivoPausa(p) === 'stock0');
    const pPausadosFecha = pPausados.filter((p) => clasificarMotivoPausa(p) === 'fecha');
    const pPausadosVendedor = pPausados.filter((p) => clasificarMotivoPausa(p) === 'vendedor');
    const pAuto = pReciente.filter((p) => (p.vertical ?? 'auto') === 'auto');
    const pMoto = pReciente.filter((p) => p.vertical === 'moto');
    const pPendWeb = pReciente.filter((p) => (p.aprobacion_publica ?? 'aprobado') === 'pendiente');
    const vPend = v.filter((x) => (x.aprobacion_estado ?? 'aprobado') === 'pendiente');
    const vSuspendImpago = v.filter((x) => perfilSuspendidoPorImpago(x));
    const vNuevos5d = v.filter((x) => esRegistroNegocioNuevo(x.created_at));
    const tPend = t.filter((x) => (x.aprobacion_estado ?? 'aprobado') === 'pendiente');
    const tSuspendImpago = t.filter((x) => perfilSuspendidoPorImpago(x));
    const tNuevos5d = t.filter((x) => esRegistroNegocioNuevo(x.created_at));
    const g = [...gruas].sort((a, b) => cmpIsoDesc(a.created_at, b.created_at));
    const gNuevos5d = g.filter((x) => esRegistroNegocioNuevo(x.created_at));
    return {
      u,
      v,
      t,
      g,
      c,
      pReciente,
      pActivos,
      pPausados,
      pPausadosStock0,
      pPausadosFecha,
      pPausadosVendedor,
      pAuto,
      pMoto,
      pPendWeb,
      vPend,
      vSuspendImpago,
      vNuevos5d,
      tPend,
      tSuspendImpago,
      tNuevos5d,
      gNuevos5d,
    };
  }, [usuarios, vendedores, talleres, gruas, compradores, productos]);

  const email = user?.email ?? '';

  const setProductoActivo = async (productoId: string, activo: boolean) => {
    setAccionando(`producto-${productoId}`);
    const { error: rpcError } = await supabase.rpc('admin_set_producto_activo', {
      p_producto_id: productoId,
      p_activo: activo,
    });
    if (rpcError) {
      setError(`No se pudo actualizar el producto: ${rpcError.message}`);
    } else {
      setProductos((prev) => prev.map((p) => (p.id === productoId ? { ...p, activo } : p)));
      setListaProductosVendedorModal((prev) =>
        prev ? prev.map((p) => (p.id === productoId ? { ...p, activo } : p)) : prev
      );
    }
    setAccionando(null);
  };

  const eliminarProductoAdmin = async (productoId: string, nombre: string) => {
    const titulo = nombre.trim() || 'este producto';
    if (
      !window.confirm(
        `¿Eliminar «${titulo}» de la base de datos? Queda borrado y no se puede recuperar. El vendedor verá el aviso de que se quitó por no cumplir las normas.`
      )
    ) {
      return;
    }
    setAccionando(`eliminar-prod-${productoId}`);
    setError(null);
    const { data, error: rpcError } = await supabase.rpc('admin_eliminar_productos', {
      p_producto_ids: [productoId],
    });
    if (rpcError) {
      setError(
        `No se pudo eliminar: ${rpcError.message}. Si ves “function does not exist”, ejecuta admin_eliminar_productos de supabase-admin-panel.sql.`
      );
    } else {
      const n = typeof data === 'number' ? data : 0;
      if (n < 1) {
        setError('No se eliminó el producto. Revisa permisos o si ya no existe.');
      } else {
        setProductos((prev) => prev.filter((p) => p.id !== productoId));
        setListaProductosVendedorModal((prev) =>
          prev ? prev.filter((p) => p.id !== productoId) : prev
        );
        setProductoEditandoAdmin((actual) => (actual?.id === productoId ? null : actual));
        void cargarKpis();
      }
    }
    setAccionando(null);
  };

  const abrirProductosVendedor = async (v: AdminTienda) => {
    const nombre = v.nombre_comercial?.trim() || v.nombre?.trim() || 'Vendedor';
    setModalProductosVendedor({ tiendaId: v.id, nombre });
    setListaProductosVendedorModal(null);
    setErrProductosVendedorModal(null);
    setCargandoProductosVendedorModal(true);
    try {
      const { data, error: qErr } = await supabase
        .from('productos')
        .select(ADMIN_PRODUCTOS_SELECT)
        .eq('tienda_id', v.id)
        .order('created_at', { ascending: false });
      if (qErr) {
        setErrProductosVendedorModal(qErr.message);
        setListaProductosVendedorModal([]);
        return;
      }
      const rows = (data ?? []) as AdminProducto[];
      setListaProductosVendedorModal(rows);
      // Mantener el listado global al día si ya teníamos esos productos.
      setProductos((prev) => {
        const porId = new Map(prev.map((p) => [p.id, p]));
        for (const p of rows) porId.set(p.id, { ...porId.get(p.id), ...p });
        return Array.from(porId.values());
      });
    } finally {
      setCargandoProductosVendedorModal(false);
    }
  };

  const ejecutarAccionMasivaProductosFiltrados = async (accion: AccionMasivaProductosAdmin) => {
    if (!accion) return;
    const ids = productosFiltrados.map((p) => p.id);
    if (ids.length === 0) {
      setError('No hay productos en el listado filtrado.');
      return;
    }

    const etiqueta =
      accion === 'activar'
        ? `activar ${ids.length} producto(s) filtrado(s)`
        : accion === 'pausar'
          ? `pausar ${ids.length} producto(s) filtrado(s)`
          : `ELIMINAR DEFINITIVAMENTE ${ids.length} producto(s) filtrado(s)`;

    const enGrupos =
      ids.length > ADMIN_PRODUCTOS_ACCION_MASIVA_LOTE
        ? ` Se enviarán de ${ADMIN_PRODUCTOS_ACCION_MASIVA_LOTE} en ${ADMIN_PRODUCTOS_ACCION_MASIVA_LOTE}.`
        : '';
    if (
      !window.confirm(
        accion === 'eliminar'
          ? `¿Confirmas ${etiqueta}? El vendedor verá en su panel: se eliminaron esos productos por no cumplir las normas. Esta acción no se puede deshacer desde el panel.${enGrupos}`
          : `¿${etiqueta.charAt(0).toUpperCase() + etiqueta.slice(1)}?${enGrupos}`
      )
    ) {
      return;
    }

    setAccionando('bulk-productos-masivo');
    setError(null);

    const lotes: string[][] = [];
    for (let i = 0; i < ids.length; i += ADMIN_PRODUCTOS_ACCION_MASIVA_LOTE) {
      lotes.push(ids.slice(i, i + ADMIN_PRODUCTOS_ACCION_MASIVA_LOTE));
    }

    let hechos = 0;
    try {
      if (accion === 'eliminar') {
        for (const lote of lotes) {
          const { data, error: rpcError } = await supabase.rpc('admin_eliminar_productos', {
            p_producto_ids: lote,
          });
          if (rpcError) throw rpcError;
          const n = typeof data === 'number' ? data : lote.length;
          setProductos((prev) => prev.filter((p) => !lote.includes(p.id)));
          hechos += n;
          if (n < lote.length) {
            setError(`Solo se eliminaron ${hechos} de ${ids.length} producto(s). Revisa permisos o restricciones en BD.`);
            void cargarKpis();
            return;
          }
        }
        void cargarKpis();
      } else {
        const activo = accion === 'activar';
        for (const lote of lotes) {
          const { data, error: rpcError } = await supabase.rpc('admin_set_productos_activo_bulk', {
            p_producto_ids: lote,
            p_activo: activo,
          });
          if (rpcError) throw rpcError;
          const n = typeof data === 'number' ? data : lote.length;
          setProductos((prev) => prev.map((p) => (lote.includes(p.id) ? { ...p, activo } : p)));
          hechos += n;
          if (n < lote.length) {
            setError(
              `Solo se actualizaron ${hechos} de ${ids.length} producto(s). ¿Ejecutaste supabase-admin-panel.sql con las funciones bulk?`
            );
            void cargarKpis();
            return;
          }
        }
        void cargarKpis();
      }
      setBulkProductosAccion('');
    } catch (e) {
      const msg =
        e && typeof e === 'object' && 'message' in e
          ? String((e as { message: string }).message)
          : 'Error en acción masiva.';
      const avance = hechos > 0 ? `Quedaron ${hechos} de ${ids.length}. El resto no se tocó. ` : '';
      setError(
        `${avance}${msg} Si ves “function does not exist”, ejecuta en Supabase el bloque admin_set_productos_activo_bulk y admin_eliminar_productos de supabase-admin-panel.sql.`
      );
      if (hechos > 0) void cargarKpis();
    } finally {
      setAccionando(null);
    }
  };

  const setTiendaBloqueada = async (tiendaId: string, bloqueado: boolean) => {
    setAccionando(`tienda-${tiendaId}`);
    const { error: rpcError } = await supabase.rpc('admin_set_tienda_bloqueada', {
      p_tienda_id: tiendaId,
      p_bloqueada: bloqueado,
    });
    if (rpcError) {
      setError(`No se pudo actualizar el vendedor: ${rpcError.message}`);
    } else {
      setVendedores((prev) => prev.map((t) => (t.id === tiendaId ? { ...t, bloqueado } : t)));
      void cargarKpis();
    }
    setAccionando(null);
  };

  const setTiendaMembresiaHasta = async (tiendaId: string, membresiaHasta: string) => {
    setAccionando(`membresia-${tiendaId}`);
    const { error: rpcError } = await supabase.rpc('admin_set_tienda_membresia_hasta', {
      p_tienda_id: tiendaId,
      p_membresia_hasta: membresiaHasta,
    });
    if (rpcError) {
      setError(
        `No se pudo actualizar la membresía: ${rpcError.message}. ¿Ejecutaste en Supabase el bloque admin que define admin_set_tienda_membresia_hasta (supabase-admin-panel.sql)?`
      );
    } else {
      setVendedores((prev) =>
        prev.map((t) => (t.id === tiendaId ? { ...t, membresia_hasta: membresiaHasta } : t))
      );
      void cargarKpis();
    }
    setAccionando(null);
  };

  const setTallerMembresiaHasta = async (tallerId: string, membresiaHasta: string) => {
    setAccionando(`membresia-taller-${tallerId}`);
    const { error: rpcError } = await supabase.rpc('admin_set_taller_membresia_hasta', {
      p_taller_id: tallerId,
      p_membresia_hasta: membresiaHasta,
    });
    if (rpcError) {
      setError(
        `No se pudo actualizar la membresía del taller: ${rpcError.message}. ¿Ejecutaste en Supabase admin_set_taller_membresia_hasta (supabase-admin-panel.sql o supabase-fix-talleres-visibilidad-publica.sql)?`
      );
    } else {
      setTalleres((prev) =>
        prev.map((t) => (t.id === tallerId ? { ...t, membresia_hasta: membresiaHasta } : t))
      );
      void cargarKpis();
    }
    setAccionando(null);
  };

  const guardarUbicacionNegocio = async (latitud: number, longitud: number) => {
    if (!ubicacionNegocioModal) return;
    const { tipo, id } = ubicacionNegocioModal;
    setAccionando(`ubic-${tipo}-${id}`);
    const rpc =
      tipo === 'tienda'
        ? 'admin_set_tienda_ubicacion'
        : tipo === 'taller'
          ? 'admin_set_taller_ubicacion'
          : 'admin_set_grua_ubicacion';
    const params =
      tipo === 'tienda'
        ? { p_tienda_id: id, p_latitud: latitud, p_longitud: longitud }
        : tipo === 'taller'
          ? { p_taller_id: id, p_latitud: latitud, p_longitud: longitud }
          : { p_grua_id: id, p_latitud: latitud, p_longitud: longitud };
    const { error: rpcError } = await supabase.rpc(rpc, params);
    if (rpcError) {
      setError(
        `No se pudo actualizar la ubicación: ${rpcError.message}. ¿Ejecutaste en Supabase las funciones admin_set_*_ubicacion (supabase-admin-panel.sql o supabase-admin-gruas.sql)?`
      );
    } else {
      if (tipo === 'tienda') {
        setVendedores((prev) =>
          prev.map((t) => (t.id === id ? { ...t, latitud, longitud } : t))
        );
      } else if (tipo === 'taller') {
        setTalleres((prev) =>
          prev.map((t) => (t.id === id ? { ...t, latitud, longitud } : t))
        );
      } else {
        setGruas((prev) => prev.map((g) => (g.id === id ? { ...g, latitud, longitud } : g)));
      }
      setUbicacionNegocioModal(null);
    }
    setAccionando(null);
  };

  const guardarPerfilVendedor = async (datos: {
    nombre: string;
    nombre_comercial: string;
    rif: string;
    telefono: string;
    email: string;
    estado: string;
    ciudad: string;
    vertical: VerticalVehiculo;
    latitud: number | null;
    longitud: number | null;
  }) => {
    if (!perfilVendedorModal) return;
    const tiendaId = perfilVendedorModal.id;
    setAccionando(`perfil-tienda-${tiendaId}`);
    const { error: rpcError } = await supabase.rpc('admin_actualizar_tienda_perfil', {
      p_tienda_id: tiendaId,
      p_nombre: datos.nombre,
      p_nombre_comercial: datos.nombre_comercial,
      p_rif: datos.rif || null,
      p_telefono: datos.telefono,
      p_email: datos.email || null,
      p_estado: datos.estado,
      p_ciudad: datos.ciudad,
      p_vertical: datos.vertical,
      p_latitud: datos.latitud,
      p_longitud: datos.longitud,
    });
    if (rpcError) {
      setError(
        `No se pudo actualizar el perfil: ${rpcError.message}. ¿Ejecutaste en Supabase supabase-admin-actualizar-tienda-perfil.sql?`
      );
    } else {
      setVendedores((prev) =>
        prev.map((t) =>
          t.id === tiendaId
            ? {
                ...t,
                nombre: datos.nombre,
                nombre_comercial: datos.nombre_comercial,
                rif: datos.rif || null,
                telefono: datos.telefono,
                email: datos.email || null,
                estado: datos.estado,
                ciudad: datos.ciudad,
                vertical: datos.vertical,
                latitud: datos.latitud,
                longitud: datos.longitud,
              }
            : t
        )
      );
      setPerfilVendedorModal(null);
    }
    setAccionando(null);
  };

  const setTallerBloqueado = async (tallerId: string, bloqueado: boolean) => {
    setAccionando(`taller-${tallerId}`);
    const { error: rpcError } = await supabase.rpc('admin_set_taller_bloqueado', {
      p_taller_id: tallerId,
      p_bloqueado: bloqueado,
    });
    if (rpcError) {
      setError(`No se pudo actualizar el taller: ${rpcError.message}`);
    } else {
      setTalleres((prev) => prev.map((t) => (t.id === tallerId ? { ...t, bloqueado } : t)));
      void cargarKpis();
    }
    setAccionando(null);
  };

  const setGruaBloqueada = async (gruaId: string, bloqueado: boolean) => {
    setAccionando(`grua-${gruaId}`);
    const { error: rpcError } = await supabase.rpc('admin_set_grua_bloqueada', {
      p_grua_id: gruaId,
      p_bloqueada: bloqueado,
    });
    if (rpcError) {
      setError(
        `No se pudo actualizar la grúa: ${rpcError.message}. ¿Ejecutaste supabase-admin-gruas.sql?`
      );
    } else {
      setGruas((prev) => prev.map((g) => (g.id === gruaId ? { ...g, bloqueado } : g)));
      void cargarKpis();
    }
    setAccionando(null);
  };

  const setGruaMembresiaHasta = async (gruaId: string, membresiaHasta: string) => {
    setAccionando(`membresia-grua-${gruaId}`);
    const { error: rpcError } = await supabase.rpc('admin_set_grua_membresia_hasta', {
      p_grua_id: gruaId,
      p_membresia_hasta: membresiaHasta,
    });
    if (rpcError) {
      setError(
        `No se pudo actualizar la membresía de la grúa: ${rpcError.message}. ¿Ejecutaste supabase-admin-gruas.sql?`
      );
    } else {
      setGruas((prev) =>
        prev.map((g) => (g.id === gruaId ? { ...g, membresia_hasta: membresiaHasta } : g))
      );
      void cargarKpis();
    }
    setAccionando(null);
  };

  const setTiendaAprobacion = async (tiendaId: string, estado: AprobacionEstado) => {
    const tienda = vendedores.find((v) => v.id === tiendaId);
    if (estado === 'aprobado' && tienda) {
      const err = mensajeNegocioNoListoParaAprobar(tienda);
      if (err) {
        setError(`No se puede aprobar: ${tienda.nombre_comercial || tienda.nombre || tiendaId}. ${err}`);
        return;
      }
    }
    setAccionando(`aprob-tienda-${tiendaId}`);
    const { error: rpcError } = await supabase.rpc('admin_set_tienda_aprobacion', {
      p_tienda_id: tiendaId,
      p_estado: estado,
    });
    if (rpcError) {
      setError(
        `No se pudo actualizar la tienda. ¿Ejecutaste supabase-aprobacion-contenido.sql? ${rpcError.message}`
      );
    } else {
      setVendedores((prev) =>
        prev.map((t) => (t.id === tiendaId ? { ...t, aprobacion_estado: estado } : t))
      );
    }
    setAccionando(null);
  };

  const setTallerAprobacion = async (tallerId: string, estado: AprobacionEstado) => {
    const taller = talleres.find((t) => t.id === tallerId);
    if (estado === 'aprobado' && taller) {
      const err = mensajeNegocioNoListoParaAprobar(taller);
      if (err) {
        setError(`No se puede aprobar: ${taller.nombre_comercial || taller.nombre || tallerId}. ${err}`);
        return;
      }
    }
    setAccionando(`aprob-taller-${tallerId}`);
    const { error: rpcError } = await supabase.rpc('admin_set_taller_aprobacion', {
      p_taller_id: tallerId,
      p_estado: estado,
    });
    if (rpcError) {
      setError(
        `No se pudo actualizar el taller. ¿Ejecutaste supabase-aprobacion-contenido.sql? ${rpcError.message}`
      );
    } else {
      await cargarTalleres(busquedaTalleres);
      void cargarKpis();
    }
    setAccionando(null);
  };

  const setGruaAprobacion = async (gruaId: string, estado: AprobacionEstado) => {
    const grua = gruas.find((g) => g.id === gruaId);
    if (estado === 'aprobado' && grua) {
      const err = mensajeNegocioNoListoParaAprobar(grua);
      if (err) {
        setError(`No se puede aprobar: ${grua.nombre_comercial || grua.nombre || gruaId}. ${err}`);
        return;
      }
    }
    setAccionando(`aprob-grua-${gruaId}`);
    const { error: rpcError } = await supabase.rpc('admin_set_grua_aprobacion', {
      p_grua_id: gruaId,
      p_estado: estado,
    });
    if (rpcError) {
      setError(
        `No se pudo actualizar la grúa. ¿Ejecutaste supabase-admin-gruas.sql? ${rpcError.message}`
      );
    } else {
      await cargarGruas(busquedaGruas);
      void cargarKpis();
    }
    setAccionando(null);
  };

  const setProductoAprobacionWeb = async (productoId: string, estado: AprobacionEstado) => {
    setAccionando(`aprob-prod-${productoId}`);
    const { error: rpcError } = await supabase.rpc('admin_set_producto_aprobacion_publica', {
      p_producto_id: productoId,
      p_estado: estado,
    });
    if (rpcError) {
      setError(
        `No se pudo actualizar el producto. ¿Ejecutaste supabase-aprobacion-contenido.sql? ${rpcError.message}`
      );
    } else {
      setProductos((prev) =>
        prev.map((p) => (p.id === productoId ? { ...p, aprobacion_publica: estado } : p))
      );
    }
    setAccionando(null);
  };

  const cambiarFotoAdminProducto = (productoId: string, total: number, delta: number) => {
    if (total <= 1) return;
    setFotoActivaAdminProducto((prev) => {
      const actual = prev[productoId] ?? 0;
      return { ...prev, [productoId]: (actual + delta + total) % total };
    });
  };

  const aprobarProductosPendientesVisibles = async () => {
    const pendientes = productosPendientesFiltrados;
    if (!pendientes.length) return;
    if (!window.confirm(`¿Autorizar ${pendientes.length} producto(s) pendiente(s) visibles en esta lista?`)) return;

    setAccionando('bulk-productos-aprobar');
    setError(null);
    const okIds: string[] = [];
    const errores: string[] = [];

    for (const p of pendientes) {
      const { error: rpcError } = await supabase.rpc('admin_set_producto_aprobacion_publica', {
        p_producto_id: p.id,
        p_estado: 'aprobado',
      });
      if (rpcError) errores.push(`${p.nombre}: ${rpcError.message}`);
      else okIds.push(p.id);
    }

    if (okIds.length) {
      setProductos((prev) =>
        prev.map((p) => (okIds.includes(p.id) ? { ...p, aprobacion_publica: 'aprobado' } : p))
      );
      void cargarKpis();
    }
    if (errores.length) {
      setError(`Se aprobaron ${okIds.length} producto(s), pero fallaron ${errores.length}: ${errores.slice(0, 3).join(' | ')}`);
    }
    setAccionando(null);
  };

  const aprobarVendedoresPendientesVisibles = async () => {
    const pendientes = vendedoresPendientesVisibles;
    if (!pendientes.length) return;
    if (!window.confirm(`¿Autorizar ${pendientes.length} vendedor(es) pendiente(s) visibles?`)) return;

    setAccionando('bulk-vendedores-aprobar');
    setError(null);
    const okIds: string[] = [];
    const errores: string[] = [];

    for (const v of pendientes) {
      const errDatos = mensajeNegocioNoListoParaAprobar(v);
      if (errDatos) {
        errores.push(`${v.nombre_comercial || v.nombre || v.id}: ${errDatos}`);
        continue;
      }
      const { error: rpcError } = await supabase.rpc('admin_set_tienda_aprobacion', {
        p_tienda_id: v.id,
        p_estado: 'aprobado',
      });
      if (rpcError) errores.push(`${v.nombre_comercial || v.nombre || v.id}: ${rpcError.message}`);
      else okIds.push(v.id);
    }

    if (okIds.length) {
      setVendedores((prev) =>
        prev.map((v) => (okIds.includes(v.id) ? { ...v, aprobacion_estado: 'aprobado' } : v))
      );
      void cargarKpis();
    }
    if (errores.length) {
      setError(`Se aprobaron ${okIds.length} vendedor(es), pero fallaron ${errores.length}: ${errores.slice(0, 3).join(' | ')}`);
    }
    setAccionando(null);
  };

  const aprobarTalleresPendientesVisibles = async () => {
    const pendientes = talleresPendientesVisibles;
    if (!pendientes.length) return;
    if (!window.confirm(`¿Autorizar ${pendientes.length} taller(es) pendiente(s) visibles?`)) return;

    setAccionando('bulk-talleres-aprobar');
    setError(null);
    const okIds: string[] = [];
    const errores: string[] = [];

    for (const t of pendientes) {
      const errDatos = mensajeNegocioNoListoParaAprobar(t);
      if (errDatos) {
        errores.push(`${t.nombre_comercial || t.nombre || t.id}: ${errDatos}`);
        continue;
      }
      const { error: rpcError } = await supabase.rpc('admin_set_taller_aprobacion', {
        p_taller_id: t.id,
        p_estado: 'aprobado',
      });
      if (rpcError) errores.push(`${t.nombre_comercial || t.nombre || t.id}: ${rpcError.message}`);
      else okIds.push(t.id);
    }

    if (okIds.length) {
      await cargarTalleres(busquedaTalleres);
      void cargarKpis();
    }
    if (errores.length) {
      setError(`Se aprobaron ${okIds.length} taller(es), pero fallaron ${errores.length}: ${errores.slice(0, 3).join(' | ')}`);
    }
    setAccionando(null);
  };

  const aprobarGruasPendientesVisibles = async () => {
    const pendientes = gruasPendientesVisibles;
    if (!pendientes.length) return;
    if (!window.confirm(`¿Autorizar ${pendientes.length} grúa(s) pendiente(s) visibles?`)) return;

    setAccionando('bulk-gruas-aprobar');
    setError(null);
    const okIds: string[] = [];
    const errores: string[] = [];

    for (const g of pendientes) {
      const errDatos = mensajeNegocioNoListoParaAprobar(g);
      if (errDatos) {
        errores.push(`${g.nombre_comercial || g.nombre || g.id}: ${errDatos}`);
        continue;
      }
      const { error: rpcError } = await supabase.rpc('admin_set_grua_aprobacion', {
        p_grua_id: g.id,
        p_estado: 'aprobado',
      });
      if (rpcError) errores.push(`${g.nombre_comercial || g.nombre || g.id}: ${rpcError.message}`);
      else okIds.push(g.id);
    }

    if (okIds.length) {
      await cargarGruas(busquedaGruas);
      void cargarKpis();
    }
    if (errores.length) {
      setError(`Se aprobaron ${okIds.length} grúa(s), pero fallaron ${errores.length}: ${errores.slice(0, 3).join(' | ')}`);
    }
    setAccionando(null);
  };

  const setUsuarioAdmin = async (userId: string, esAdmin: boolean) => {
    setAccionando(`usuario-${userId}`);
    const { error: rpcError } = await supabase.rpc('admin_set_user_role', {
      p_user_id: userId,
      p_role: esAdmin ? 'admin' : '',
    });
    if (rpcError) {
      setError(`No se pudo actualizar el rol: ${rpcError.message}`);
    } else {
      setUsuarios((prev) =>
        prev.map((u) => (u.user_id === userId ? { ...u, role: esAdmin ? 'admin' : null } : u))
      );
    }
    setAccionando(null);
  };

  const setCompradorSuspendidoMembresia = async (userId: string, suspendido: boolean) => {
    setAccionando(`comp-memb-${userId}`);
    const { error: rpcError } = await supabase.rpc('admin_set_comprador_suspendido_membresia', {
      p_user_id: userId,
      p_suspendido: suspendido,
    });
    if (rpcError) {
      setError(`No se pudo actualizar la membresía del comprador: ${rpcError.message}`);
    } else {
      setCompradores((prev) =>
        prev.map((c) => (c.user_id === userId ? { ...c, suspendido_membresia: suspendido } : c))
      );
    }
    setAccionando(null);
  };

  const eliminarUsuario = async (u: AdminUsuario) => {
    if (!user) return;
    if (u.user_id === user.id) {
      setError('No puedes eliminar tu propia cuenta desde aquí.');
      return;
    }
    const etiqueta = u.email || u.user_id;
    const extraAdmin = u.role === 'admin' ? '\n\nATENCIÓN: este usuario es administrador.' : '';
    if (
      !window.confirm(
        `¿Eliminar definitivamente la cuenta "${etiqueta}"?\n\nSe borrarán sus tiendas, talleres, productos publicados e historial de contactos. Esta acción no se puede deshacer.${extraAdmin}`
      )
    ) {
      return;
    }
    if (
      !window.confirm(
        `Segunda confirmación: ¿borrar para siempre a "${etiqueta}"?`
      )
    ) {
      return;
    }

    setAccionando(`eliminar-${u.user_id}`);
    setError(null);
    const { error: rpcError } = await supabase.rpc('admin_eliminar_usuario', {
      p_user_id: u.user_id,
    });
    if (rpcError) {
      setError(
        `No se pudo eliminar el usuario. Ejecuta en Supabase el script supabase-admin-eliminar-usuario.sql si falta la función RPC. Detalle: ${rpcError.message}`
      );
    } else {
      // Refrescar todas las listas: Usuarios y también Vendedores/Talleres/Compradores
      // (antes solo se recargaban usuarios y el perfil podía quedar “fantasma” en Vendedores).
      await Promise.all([
        cargarKpis(),
        cargarUsuarios(busquedaUsuarios),
        cargarCompradores(busquedaCompradores),
        cargarVendedores(busquedaVendedores),
        cargarTalleres(busquedaTalleres),
        cargarGruas(busquedaGruas),
      ]);
      setMostradorTodos(null);
    }
    setAccionando(null);
  };

  const irATabDesdeKpi = (t: AdminTab, desdeKpi?: AdminKpiDetalle | null) => {
    if (desdeKpi === 'vendedores_suspendidos_impago') {
      setFiltroListaVendedores('suspendidos');
      setBusquedaVendedores('');
    }
    if (desdeKpi === 'talleres_suspendidos_impago') {
      setFiltroListaTalleres('suspendidos');
      setBusquedaTalleres('');
    }
    if (desdeKpi === 'vendedores_pendientes') {
      setFiltroListaVendedores('nuevos_5d');
      setBusquedaVendedores('');
    }
    if (desdeKpi === 'talleres_pendientes') {
      setFiltroListaTalleres('nuevos_5d');
      setBusquedaTalleres('');
    }
    if (desdeKpi === 'gruas_pendientes') {
      setFiltroListaGruas('nuevos_5d');
      setBusquedaGruas('');
    }
    if (desdeKpi === 'catalogo_moto' || desdeKpi === 'catalogo_auto') {
      const vert = desdeKpi === 'catalogo_moto' ? 'moto' : 'auto';
      const filtros: FiltrosConsultaAdminProductos = {
        texto: '',
        estado: 'todos',
        vertical: vert,
        tiendaId: '',
      };
      setBusquedaProductosAdminDraft('');
      setBusquedaProductosAdminAplicada('');
      setFiltroEstadoProductosAdminDraft('todos');
      setFiltroEstadoProductosAdmin('todos');
      setAdminFiltroVendedorTiendaIdDraft('');
      setAdminFiltroVendedorTiendaId('');
      setAdminFiltroVerticalDraft(vert);
      setAdminFiltroVertical(vert);
      setProductosTabCargada(true);
      setTab(t);
      setKpiDetalle(null);
      void cargarProductosPrimeraPagina({ conIndicadorFiltros: true, filtros });
      return;
    }
    setTab(t);
    setKpiDetalle(null);
  };

  const notaCargaVsKpi = (kpiTotal: number | undefined, cargados: number, limite: number, etiqueta: string) => {
    if (kpiTotal == null) return null;
    if (cargados < kpiTotal) {
      return (
        <p className="dashboard-kpi-modal-aviso">
          Total en sistema (KPI): <strong>{kpiTotal}</strong> {etiqueta}. Este panel cargó{' '}
          <strong>{cargados}</strong> (máx. {limite} en listados). Usa la pestaña correspondiente y búsquedas para
          ver el resto.
        </p>
      );
    }
    return null;
  };

  const truncNotice = (trunc: number) =>
    trunc > 0 ? (
      <p className="dashboard-kpi-modal-aviso">
        Mostrando las primeras <strong>{ADMIN_KPI_MODAL_ROWS}</strong> filas (recientes primero). Quedan{' '}
        <strong>{trunc}</strong> sin listar aquí — abre la pestaña para gestionar o filtrar.
      </p>
    ) : null;

  function tablaTiendas(lista: AdminTienda[], vacio: string) {
    const { rows, total, trunc } = capFilasKpiModal(lista);
    if (total === 0) return <p className="dashboard-texto-placeholder">{vacio}</p>;
    return (
      <>
        {truncNotice(trunc)}
        <div className="dashboard-kpi-modal-table-wrap">
          <table className="dashboard-admin-table">
            <thead>
              <tr>
                <th>Nombre comercial</th>
                <th>RIF</th>
                <th>Correo</th>
                <th>Ubicación (lat, lng)</th>
                <th>Ciudad</th>
                <th>Aprobación</th>
                <th>Bloqueado</th>
                <th>Membresía hasta</th>
                <th>Alta</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((v) => (
                <tr key={v.id}>
                  <td>{v.nombre_comercial?.trim() || v.nombre || '—'}</td>
                  <td className="dashboard-admin-rif-td">{celdaRifAdmin(v.rif)}</td>
                  <td>{emailNegocioAdmin(v, emailsPorUserId)}</td>
                  <td className="dashboard-admin-coords">{celdaUbicacionAdmin(v.latitud, v.longitud)}</td>
                  <td>{v.ciudad || '—'}</td>
                  <td>{etiquetaAprobacion(v.aprobacion_estado)}</td>
                  <td>{v.bloqueado ? 'Sí' : 'No'}</td>
                  <td>
                    {fmtMembresiaHasta(v.membresia_hasta)}
                  </td>
                  <td>{fmtFecha(v.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="dashboard-kpi-modal-meta">Registros en esta vista: {total}</p>
      </>
    );
  }

  function tablaTalleres(lista: AdminTaller[], vacio: string) {
    const { rows, total, trunc } = capFilasKpiModal(lista);
    if (total === 0) return <p className="dashboard-texto-placeholder">{vacio}</p>;
    return (
      <>
        {truncNotice(trunc)}
        <div className="dashboard-kpi-modal-table-wrap">
          <table className="dashboard-admin-table">
            <thead>
              <tr>
                <th>Nombre comercial</th>
                <th>RIF</th>
                <th>Teléfono</th>
                <th>Correo</th>
                <th>Ubicación (lat, lng)</th>
                <th>Ciudad</th>
                <th>Aprobación</th>
                <th>Estado pago</th>
                <th>Membresía hasta</th>
                <th>Alta</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((t) => (
                <tr key={t.id}>
                  <td>{t.nombre_comercial?.trim() || t.nombre || '—'}</td>
                  <td className="dashboard-admin-rif-td">{celdaRifAdmin(t.rif)}</td>
                  <td>{t.telefono || '—'}</td>
                  <td>{emailNegocioAdmin(t, emailsPorUserId)}</td>
                  <td className="dashboard-admin-coords">{celdaUbicacionAdmin(t.latitud, t.longitud)}</td>
                  <td>{t.ciudad || '—'}</td>
                  <td>{etiquetaAprobacion(t.aprobacion_estado)}</td>
                  <td>{etiquetaEstadoImpagoPerfil(t).texto}</td>
                  <td>{fmtMembresiaHasta(t.membresia_hasta)}</td>
                  <td>{fmtFecha(t.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="dashboard-kpi-modal-meta">Registros en esta vista: {total}</p>
      </>
    );
  }

  function tablaGruas(lista: AdminGrua[], vacio: string) {
    const { rows, total, trunc } = capFilasKpiModal(lista);
    if (total === 0) return <p className="dashboard-texto-placeholder">{vacio}</p>;
    return (
      <>
        {truncNotice(trunc)}
        <div className="dashboard-kpi-modal-table-wrap">
          <table className="dashboard-admin-table">
            <thead>
              <tr>
                <th>Nombre comercial</th>
                <th>RIF</th>
                <th>Teléfono</th>
                <th>Correo</th>
                <th>Ubicación (lat, lng)</th>
                <th>Ciudad</th>
                <th>Aprobación</th>
                <th>Estado pago</th>
                <th>Membresía hasta</th>
                <th>Alta</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((g) => (
                <tr key={g.id}>
                  <td>{g.nombre_comercial?.trim() || g.nombre || '—'}</td>
                  <td className="dashboard-admin-rif-td">{celdaRifAdmin(g.rif)}</td>
                  <td>{g.telefono || '—'}</td>
                  <td>{emailNegocioAdmin(g, emailsPorUserId)}</td>
                  <td className="dashboard-admin-coords">{celdaUbicacionAdmin(g.latitud, g.longitud)}</td>
                  <td>{g.ciudad || '—'}</td>
                  <td>{etiquetaAprobacion(g.aprobacion_estado)}</td>
                  <td>{etiquetaEstadoImpagoPerfil(g).texto}</td>
                  <td>{fmtMembresiaHasta(g.membresia_hasta)}</td>
                  <td>{fmtFecha(g.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="dashboard-kpi-modal-meta">Registros en esta vista: {total}</p>
      </>
    );
  }

  function tablaProductos(lista: AdminProducto[], vacio: string) {
    const { rows, total, trunc } = capFilasKpiModal(lista);
    if (total === 0) return <p className="dashboard-texto-placeholder">{vacio}</p>;
    return (
      <>
        {truncNotice(trunc)}
        <div className="dashboard-kpi-modal-table-wrap">
          <table className="dashboard-admin-table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Marca</th>
                <th>Vertical</th>
                <th>Activo</th>
                <th>Aprob. web</th>
                <th>Vendedor</th>
                <th>Alta</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id}>
                  <td>{p.nombre}</td>
                  <td>{p.marca || '—'}</td>
                  <td>{p.vertical ?? 'auto'}</td>
                  <td>{p.activo ? 'Sí' : 'No'}</td>
                  <td>{etiquetaAprobacion(p.aprobacion_publica)}</td>
                  <td>{etiquetaVendedorDesdeProducto(p, vendedores)}</td>
                  <td>{fmtFecha(p.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="dashboard-kpi-modal-meta">Registros en esta vista: {total}</p>
      </>
    );
  }

  function cuerpoDetalleKpi(): ReactNode {
    if (!kpiDetalle) return null;
    const L = listasKpiResumen;

    switch (kpiDetalle) {
      case 'flujo_hoy_fichas': {
        const etiquetaClase = (clase: string) =>
          clase === 'taller' ? 'Taller' : clase === 'vendedor' ? 'Vendedor' : 'Producto';
        return (
          <>
            <p className="dashboard-kpi-modal-meta">
              Cada fila es una ficha que alguien abrió hoy, con la hora de Venezuela. Veces es cuántas veces se abrió, no cuántas personas distintas.
            </p>
            {fichasHoy == null && fichasHoyError == null && (
              <p className="dashboard-texto-placeholder">Cargando fichas de hoy…</p>
            )}
            {fichasHoyError != null && (
              <p className="dashboard-kpi-modal-aviso">
                No se pudo cargar el listado. Ejecuta en Supabase el archivo{' '}
                <code>supabase-admin-flujo-contactos.sql</code> y recarga. Detalle: {fichasHoyError}
              </p>
            )}
            {fichasHoy != null && fichasHoy.length === 0 && fichasHoyError == null && (
              <p className="dashboard-texto-placeholder">Hoy todavía no se abrió ninguna ficha.</p>
            )}
            {fichasHoy != null && fichasHoy.length > 0 && (
              <div className="dashboard-kpi-modal-table-wrap">
                <table className="dashboard-admin-table">
                  <thead>
                    <tr>
                      <th>Tipo</th>
                      <th>Nombre</th>
                      <th>De quién</th>
                      <th>Veces</th>
                    </tr>
                  </thead>
                  <tbody>
                    {fichasHoy.map((fila, i) => (
                      <tr key={`${fila.clase}-${fila.nombre}-${i}`}>
                        <td>{etiquetaClase(fila.clase)}</td>
                        <td className="dashboard-admin-texto-td">{fila.nombre?.trim() || '—'}</td>
                        <td className="dashboard-admin-texto-td">{fila.dueno?.trim() || '—'}</td>
                        <td>{fila.veces ?? 0}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        );
      }
      case 'usuarios_total':
        return (
          <>
            <p className="dashboard-kpi-modal-meta">
              Usuarios es la suma de vendedores, talleres y grúas. Incluye fichas del directorio que no tienen cuenta de acceso.
            </p>
            <div className="dashboard-kpi-modal-table-wrap">
              <table className="dashboard-admin-table">
                <thead>
                  <tr>
                    <th>Grupo</th>
                    <th>Cantidad</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Vendedores</td>
                    <td>{vendedoresN}</td>
                  </tr>
                  <tr>
                    <td>Talleres</td>
                    <td>{talleresN}</td>
                  </tr>
                  <tr>
                    <td>Grúas</td>
                    <td>{gruasN}</td>
                  </tr>
                  <tr>
                    <td>Total</td>
                    <td>{usuariosCuentas}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </>
        );
      case 'vendedores_total':
        return (
          <>
            {notaCargaVsKpi(kpis?.vendedores_total, vendedores.length, ADMIN_LIST_PAGE, 'tiendas / vendedores')}
            {tablaTiendas(L.v, 'No hay tiendas en el listado cargado.')}
          </>
        );
      case 'vendedores_suspendidos_impago': {
        const cargandoSuspendidas =
          listaSuspendidasImpagoModal === null && errListaSuspendidasImpagoModal == null;
        const listaMostrar =
          errListaSuspendidasImpagoModal != null ? L.vSuspendImpago : (listaSuspendidasImpagoModal ?? []);
        return (
          <>
            <p className="dashboard-kpi-modal-meta" style={{ marginBottom: '0.75rem' }}>
              Tiendas <strong>aprobadas</strong> que no cumplen condiciones de publicación en la web: bloqueo por admin
              (Suspender por impago) o <strong>sin membresía vigente</strong> (fecha pasada o sin fecha).
            </p>
            {cargandoSuspendidas && (
              <p className="dashboard-texto-placeholder">Cargando listado completo desde el servidor…</p>
            )}
            {errListaSuspendidasImpagoModal != null && (
              <p className="dashboard-kpi-modal-aviso">
                No se pudo cargar el listado completo: {errListaSuspendidasImpagoModal}. Se muestran solo las tiendas
                ya cargadas en esta sesión ({L.vSuspendImpago.length}).
              </p>
            )}
            {!cargandoSuspendidas &&
              kpis?.vendedores_suspendidos_impago != null &&
              listaMostrar.length !== kpis.vendedores_suspendidos_impago && (
                <p className="dashboard-kpi-modal-aviso">
                  El KPI indica <strong>{kpis.vendedores_suspendidos_impago}</strong> y este listado muestra{' '}
                  <strong>{listaMostrar.length}</strong>. Ejecuta en Supabase el bloque SQL del panel admin
                  (funciones <code>tienda_suspendida_por_impago</code> y{' '}
                  <code>admin_list_tiendas_suspendidas_impago</code>) y recarga la página.
                </p>
              )}
            {!cargandoSuspendidas &&
              tablaTiendas(
                listaMostrar,
                errListaSuspendidasImpagoModal != null
                  ? 'No hay coincidencias en el listado de respaldo.'
                  : 'No hay vendedores en esta categoría.'
              )}
          </>
        );
      }
      case 'talleres_suspendidos_impago': {
        const cargandoSuspendidos =
          listaTalleresSuspendidosImpagoModal === null && errListaTalleresSuspendidosImpagoModal == null;
        const listaMostrar =
          errListaTalleresSuspendidosImpagoModal != null
            ? L.tSuspendImpago
            : (listaTalleresSuspendidosImpagoModal ?? []);
        return (
          <>
            <p className="dashboard-kpi-modal-meta" style={{ marginBottom: '0.75rem' }}>
              Talleres <strong>aprobados</strong> que no cumplen condiciones de publicación en la web: bloqueo por
              admin (Suspender por impago) o <strong>sin membresía vigente</strong> (fecha pasada o sin fecha).
            </p>
            {cargandoSuspendidos && (
              <p className="dashboard-texto-placeholder">Cargando listado completo desde el servidor…</p>
            )}
            {errListaTalleresSuspendidosImpagoModal != null && (
              <p className="dashboard-kpi-modal-aviso">
                No se pudo cargar el listado completo: {errListaTalleresSuspendidosImpagoModal}. Se muestran solo los
                talleres ya cargados en esta sesión ({L.tSuspendImpago.length}).
              </p>
            )}
            {!cargandoSuspendidos &&
              kpis?.talleres_suspendidos_impago != null &&
              listaMostrar.length !== kpis.talleres_suspendidos_impago && (
                <p className="dashboard-kpi-modal-aviso">
                  El KPI indica <strong>{kpis.talleres_suspendidos_impago}</strong> y este listado muestra{' '}
                  <strong>{listaMostrar.length}</strong>. Ejecuta en Supabase{' '}
                  <code>supabase-admin-talleres-suspendidos-impago.sql</code> (funciones{' '}
                  <code>tienda_suspendida_por_impago</code> y <code>admin_list_talleres_suspendidos_impago</code>) y
                  recarga la página.
                </p>
              )}
            {!cargandoSuspendidos &&
              tablaTalleres(
                listaMostrar,
                errListaTalleresSuspendidosImpagoModal != null
                  ? 'No hay coincidencias en el listado de respaldo.'
                  : 'No hay talleres en esta categoría.'
              )}
          </>
        );
      }
      case 'talleres_total':
        return (
          <>
            {notaCargaVsKpi(kpis?.talleres_total, talleres.length, ADMIN_LIST_PAGE, 'talleres')}
            {tablaTalleres(L.t, 'No hay talleres en el listado cargado.')}
          </>
        );
      case 'gruas_total':
        return (
          <>
            {notaCargaVsKpi(kpis?.gruas_total, gruas.length, ADMIN_LIST_PAGE, 'grúas')}
            {tablaGruas(L.g, 'No hay grúas en el listado cargado.')}
          </>
        );
      case 'compradores_total': {
        const { rows, total, trunc } = capFilasKpiModal(L.c);
        return (
          <>
            {notaCargaVsKpi(kpis?.compradores_total, compradores.length, ADMIN_LIST_PAGE, 'compradores')}
            {total === 0 ? (
              <p className="dashboard-texto-placeholder">No hay compradores en el listado cargado.</p>
            ) : (
              <>
                {truncNotice(trunc)}
                <div className="dashboard-kpi-modal-table-wrap">
                  <table className="dashboard-admin-table">
                    <thead>
                      <tr>
                        <th>Nombre</th>
                        <th>Teléfono</th>
                        <th>Ciudad</th>
                        <th>Memb. suspendida</th>
                        <th>Alta</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((c) => (
                        <tr key={c.user_id}>
                          <td className="dashboard-admin-texto-td dashboard-admin-nombre-td">
                            {celdaTextoUnaLineaAdmin(c.nombre_comercial?.trim() || c.nombre)}
                          </td>
                          <td className="dashboard-admin-texto-td">{celdaTextoUnaLineaAdmin(c.telefono)}</td>
                          <td className="dashboard-admin-texto-td">{celdaTextoUnaLineaAdmin(c.ciudad)}</td>
                          <td className="dashboard-admin-status-td">
                            <span
                              className={`dashboard-admin-status dashboard-admin-status--compacto ${
                                c.suspendido_membresia ? 'rechazado' : 'ok'
                              }`}
                              title={c.suspendido_membresia ? 'Sí' : 'No'}
                            >
                              {c.suspendido_membresia ? 'NO' : 'OK'}
                            </span>
                          </td>
                          <td className="dashboard-admin-texto-td dashboard-admin-membresia-td">
                            {celdaTextoUnaLineaAdmin(fmtFechaCortaAdmin(c.creado_en))}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="dashboard-kpi-modal-meta">Registros en esta vista: {total}</p>
              </>
            )}
          </>
        );
      }
      case 'productos_activos':
        return tablaProductos(L.pActivos, 'No hay productos activos en el catálogo cargado.');
      case 'productos_pausados_stock0':
      case 'productos_pausados_fecha':
      case 'productos_pausados_vendedor': {
        const motivo = MOTIVO_PAUSA_POR_KPI[kpiDetalle];
        const respaldo =
          motivo === 'stock0'
            ? L.pPausadosStock0
            : motivo === 'fecha'
              ? L.pPausadosFecha
              : L.pPausadosVendedor;
        const kpiEsperado =
          motivo === 'stock0'
            ? kpis?.productos_pausados_stock0
            : motivo === 'fecha'
              ? kpis?.productos_pausados_fecha
              : kpis?.productos_pausados_vendedor;
        const meta =
          motivo === 'stock0'
            ? 'Pausados con inventario en 0 (sin flag de vencimiento por fecha).'
            : motivo === 'fecha'
              ? 'Pausados automáticamente por no confirmar stock a tiempo (flag pausado_por_stock_vencido).'
              : 'Pausados de forma manual por el vendedor o el admin (no es stock 0 ni pausa por fecha).';
        const cargandoPausados =
          listaProductosPausadosModal === null && errListaProductosPausadosModal == null;
        const listaCompleta = listaProductosPausadosModal ?? [];
        const listaFiltrada = listaCompleta.filter((p) => clasificarMotivoPausa(p) === motivo);
        const listaMostrar = errListaProductosPausadosModal != null ? respaldo : listaFiltrada;
        return (
          <>
            <p className="dashboard-kpi-modal-meta" style={{ marginBottom: '0.75rem' }}>
              {meta}
            </p>
            {cargandoPausados && (
              <p className="dashboard-texto-placeholder">Cargando productos pausados desde el servidor…</p>
            )}
            {errListaProductosPausadosModal != null && (
              <p className="dashboard-kpi-modal-aviso">
                No se pudo cargar el listado completo: {errListaProductosPausadosModal}. Se muestran solo los del
                catálogo ya cargado ({respaldo.length}).
              </p>
            )}
            {!cargandoPausados &&
              kpiEsperado != null &&
              listaMostrar.length !== kpiEsperado && (
                <p className="dashboard-kpi-modal-aviso">
                  El KPI indica <strong>{kpiEsperado}</strong> y este listado muestra{' '}
                  <strong>{listaMostrar.length}</strong>. Revisa <code>admin_dashboard_counts</code> y permisos RLS.
                </p>
              )}
            {!cargandoPausados &&
              tablaProductos(
                listaMostrar,
                errListaProductosPausadosModal != null
                  ? 'No hay productos pausados en el listado de respaldo.'
                  : 'No hay productos en esta categoría.'
              )}
          </>
        );
      }
      case 'productos_total':
        return tablaProductos(L.pReciente, 'No hay productos en el catálogo cargado.');
      case 'catalogo_auto':
      case 'catalogo_moto': {
        const esMoto = kpiDetalle === 'catalogo_moto';
        const kpiEsperado = esMoto ? kpis?.productos_moto : kpis?.productos_auto;
        const respaldo = esMoto ? L.pMoto : L.pAuto;
        const cargandoCatalogo =
          listaProductosCatalogoModal === null && errListaProductosCatalogoModal == null;
        const listaMostrar =
          errListaProductosCatalogoModal != null ? respaldo : (listaProductosCatalogoModal ?? []);
        return (
          <>
            {cargandoCatalogo && (
              <p className="dashboard-texto-placeholder">
                Cargando catálogo de {esMoto ? 'motocicleta' : 'automóvil'} desde el servidor…
              </p>
            )}
            {errListaProductosCatalogoModal != null && (
              <p className="dashboard-kpi-modal-aviso">
                No se pudo cargar el listado completo: {errListaProductosCatalogoModal}. Se muestran solo los del
                catálogo ya cargado ({respaldo.length}).
              </p>
            )}
            {!cargandoCatalogo &&
              kpiEsperado != null &&
              listaMostrar.length !== kpiEsperado && (
                <p className="dashboard-kpi-modal-aviso">
                  El KPI indica <strong>{kpiEsperado}</strong> y este listado muestra{' '}
                  <strong>{listaMostrar.length}</strong>
                  {listaMostrar.length > ADMIN_KPI_MODAL_ROWS
                    ? ` (la tabla recorta a ${ADMIN_KPI_MODAL_ROWS} filas).`
                    : '.'}{' '}
                  Usa <strong>Ir a «Productos»</strong> con el filtro de vertical para ver el resto.
                </p>
            )}
            {!cargandoCatalogo &&
              tablaProductos(
                listaMostrar,
                errListaProductosCatalogoModal != null
                  ? esMoto
                    ? 'No hay productos de moto en el listado de respaldo.'
                    : 'No hay productos de automóvil en el listado de respaldo.'
                  : esMoto
                    ? 'No hay productos de moto en el sistema.'
                    : 'No hay productos de automóvil en el sistema.'
              )}
          </>
        );
      }
      case 'vendedores_pendientes':
        return tablaTiendas(L.vNuevos5d, 'No hay vendedores registrados en los últimos 5 días.');
      case 'talleres_pendientes':
        return tablaTalleres(L.tNuevos5d, 'No hay talleres registrados en los últimos 5 días.');
      case 'gruas_pendientes':
        return tablaGruas(L.gNuevos5d, 'No hay grúas registradas en los últimos 5 días.');
      case 'productos_pendientes_web':
        return tablaProductos(L.pPendWeb, 'No hay productos pendientes de aprobación para la web.');
      default:
        return null;
    }
  }

  return (
    <div className="dashboard dashboard-admin dashboard-panel-movil">
      <aside className="dashboard-sidebar">
        {email && (
          <div className="dashboard-sidebar-usuario">
            <span className="dashboard-sidebar-email">{email}</span>
          </div>
        )}
        <nav className="dashboard-menu">
          <button type="button" className={`dashboard-menu-item ${tab === 'resumen' ? 'activo' : ''}`} onClick={() => setTab('resumen')}>Inicio admin</button>
          <button
            type="button"
            className={`dashboard-menu-item dashboard-menu-item--mostrador ${tab === 'mostrador' ? 'activo' : ''}`}
            onClick={() => setTab('mostrador')}
          >
            VISOR DE MOSTRADOR
          </button>
          <button type="button" className={`dashboard-menu-item ${tab === 'usuarios' ? 'activo' : ''}`} onClick={() => setTab('usuarios')}>Usuarios</button>
          <button type="button" className={`dashboard-menu-item ${tab === 'productos' ? 'activo' : ''}`} onClick={() => setTab('productos')}>Productos</button>
          <button type="button" className={`dashboard-menu-item ${tab === 'fotos' ? 'activo' : ''}`} onClick={() => setTab('fotos')}>Gestión de fotos</button>
          <button type="button" className={`dashboard-menu-item ${tab === 'vendedores' ? 'activo' : ''}`} onClick={() => setTab('vendedores')}>Vendedores</button>
          <button type="button" className={`dashboard-menu-item ${tab === 'inventario_vendedores' ? 'activo' : ''}`} onClick={() => setTab('inventario_vendedores')}>Inventario por vendedor</button>
          <button type="button" className={`dashboard-menu-item ${tab === 'descarga_publicaciones' ? 'activo' : ''}`} onClick={() => setTab('descarga_publicaciones')}>Descarga de publicaciones activas</button>
          <button type="button" className={`dashboard-menu-item ${tab === 'apify' ? 'activo' : ''}`} onClick={() => setTab('apify')}>Apify</button>
          <button type="button" className={`dashboard-menu-item ${tab === 'crear_usuario' ? 'activo' : ''}`} onClick={() => setTab('crear_usuario')}>Crear usuario</button>
          <button type="button" className={`dashboard-menu-item ${tab === 'directorio_talleres_gruas' ? 'activo' : ''}`} onClick={() => setTab('directorio_talleres_gruas')}>Crear talleres y grúas</button>
          <button type="button" className={`dashboard-menu-item ${tab === 'talleres' ? 'activo' : ''}`} onClick={() => setTab('talleres')}>Talleres</button>
          <button type="button" className={`dashboard-menu-item ${tab === 'gruas' ? 'activo' : ''}`} onClick={() => setTab('gruas')}>Grúas</button>
          <button type="button" className={`dashboard-menu-item ${tab === 'compradores' ? 'activo' : ''}`} onClick={() => setTab('compradores')}>Compradores</button>
        </nav>
      </aside>

      <div className="dashboard-main">
        <header className="dashboard-header">
          <div className="dashboard-header-titulos">
            <h1 className="dashboard-titulo">Panel administrador</h1>
            <p className="dashboard-subtitulo">
              Usuarios, perfiles, productos y <strong>autorización</strong> para la web (vendedores, talleres, grúas y cada
              publicación).
            </p>
          </div>
          <div className="dashboard-usuario">
            <button type="button" className="dashboard-btn-accion" onClick={() => void cargar()}>Actualizar</button>
            {onVolverInicio && <button type="button" className="dashboard-btn-inicio" onClick={onVolverInicio}>Volver al inicio</button>}
            <button type="button" className="dashboard-btn-salir" onClick={signOut}>Cerrar sesión</button>
          </div>
        </header>

        <main className="dashboard-contenido">
          {error && <p className="dashboard-admin-error">{error}</p>}
          {cargando ? (
            <p className="dashboard-texto-placeholder">Cargando datos globales…</p>
          ) : (
            <>
              {tab === 'resumen' && (
                <section className="dashboard-seccion">
                  <h2 className="dashboard-seccion-titulo">Resumen global</h2>
                  <div className="dashboard-ajuste-cobro">
                    <p className="dashboard-ajuste-cobro-titulo">Cobro de membresía</p>
                    <p className="dashboard-ajuste-cobro-texto">
                      {ajusteCobro == null
                        ? 'Este control se activa cuando el ajuste ya está en la base de datos.'
                        : ajusteCobro.activa
                          ? `Todos vigentes hasta el ${fechaCobroLegible(ajusteCobro.cortesiaHasta)}. Nadie se oculta por impago. El bloqueo manual sigue igual.`
                          : ajusteCobro.modo === 'cortesia'
                            ? `La pausa venció el ${fechaCobroLegible(ajusteCobro.cortesiaHasta)}. La web ya aplica la modalidad de pago.`
                            : 'Modalidad de pago: quien no tenga fecha vigente no se ve en la web.'}
                    </p>
                    <div className="dashboard-ajuste-cobro-acciones">
                      <button
                        type="button"
                        className={`dashboard-admin-btn${ajusteCobro?.modo === 'cortesia' ? ' dashboard-ajuste-cobro-btn--activo' : ''}`}
                        disabled={guardandoAjusteCobro || ajusteCobro == null}
                        onClick={() => void cambiarAjusteCobro('cortesia')}
                      >
                        Mantener a todos vigentes
                      </button>
                      <button
                        type="button"
                        className={`dashboard-admin-btn${ajusteCobro?.modo === 'pago' ? ' dashboard-ajuste-cobro-btn--activo' : ''}`}
                        disabled={guardandoAjusteCobro || ajusteCobro == null}
                        onClick={() => void cambiarAjusteCobro('pago')}
                      >
                        Volver a modalidad de pago
                      </button>
                    </div>
                    {ajusteCobroAviso ? <p className="dashboard-ajuste-cobro-aviso">{ajusteCobroAviso}</p> : null}
                  </div>
                  <div className="dashboard-ajuste-cobro">
                    <p className="dashboard-ajuste-cobro-titulo">Pausa automática de artículos</p>
                    <p className="dashboard-ajuste-cobro-texto">
                      {ajustePausaArticulos == null
                        ? 'Este control se activa cuando el ajuste ya está en la base de datos.'
                        : ajustePausaArticulos.modo === 'no_pausar'
                          ? 'La pausa automática está apagada. Ningún artículo se pausa por fecha. Los que ya están pausados siguen así hasta que los actives. La pausa manual sigue igual.'
                          : 'Modo de pausar artículos: lo que lleve más de 60 días sin confirmar stock se pausa solo.'}
                    </p>
                    <div className="dashboard-ajuste-cobro-acciones">
                      <button
                        type="button"
                        className={`dashboard-admin-btn${ajustePausaArticulos?.modo === 'no_pausar' ? ' dashboard-ajuste-cobro-btn--activo' : ''}`}
                        disabled={guardandoAjustePausaArticulos || ajustePausaArticulos == null}
                        onClick={() => void cambiarAjustePausaArticulos('no_pausar')}
                      >
                        No pausar artículos
                      </button>
                      <button
                        type="button"
                        className={`dashboard-admin-btn${ajustePausaArticulos?.modo === 'pausar' ? ' dashboard-ajuste-cobro-btn--activo' : ''}`}
                        disabled={guardandoAjustePausaArticulos || ajustePausaArticulos == null}
                        onClick={() => void cambiarAjustePausaArticulos('pausar')}
                      >
                        Volver al modo de pausar artículos
                      </button>
                    </div>
                    {ajustePausaArticulosAviso ? (
                      <p className="dashboard-ajuste-cobro-aviso">{ajustePausaArticulosAviso}</p>
                    ) : null}
                  </div>
                  <p className="dashboard-kpi-grid-hint">Pulsa una tarjeta para ver el listado detallado (datos ya cargados en esta sesión).</p>
                  <div className="dashboard-kpi-grupos">
                    <div className="dashboard-kpi-grupo">
                      <h3 className="dashboard-kpi-grupo-titulo">Atención / pendientes</h3>
                      <div className="dashboard-kpi-grid">
                        <button
                          type="button"
                          className="dashboard-kpi-card dashboard-kpi-card--alerta dashboard-kpi-card--clickable"
                          onClick={() => setKpiDetalle('vendedores_suspendidos_impago')}
                        >
                          <p className="dashboard-kpi-label">Vendedores suspendidos por impago</p>
                          <p className="dashboard-kpi-valor">{vendedoresSuspendidosImpago}</p>
                        </button>
                        <button
                          type="button"
                          className="dashboard-kpi-card dashboard-kpi-card--alerta dashboard-kpi-card--clickable"
                          onClick={() => setKpiDetalle('talleres_suspendidos_impago')}
                        >
                          <p className="dashboard-kpi-label">Talleres suspendidos por impago</p>
                          <p className="dashboard-kpi-valor">{talleresSuspendidosImpago}</p>
                        </button>
                        <button
                          type="button"
                          className="dashboard-kpi-card dashboard-kpi-card--alerta dashboard-kpi-card--clickable"
                          onClick={() => setKpiDetalle('vendedores_pendientes')}
                        >
                          <p className="dashboard-kpi-label">Vendedores nuevos (5 días)</p>
                          <p className="dashboard-kpi-valor">{vendedoresNuevos5Dias}</p>
                        </button>
                        <button
                          type="button"
                          className="dashboard-kpi-card dashboard-kpi-card--alerta dashboard-kpi-card--clickable"
                          onClick={() => setKpiDetalle('talleres_pendientes')}
                        >
                          <p className="dashboard-kpi-label">Talleres nuevos (5 días)</p>
                          <p className="dashboard-kpi-valor">{talleresNuevos5Dias}</p>
                        </button>
                        <button
                          type="button"
                          className="dashboard-kpi-card dashboard-kpi-card--alerta dashboard-kpi-card--clickable"
                          onClick={() => setKpiDetalle('gruas_pendientes')}
                        >
                          <p className="dashboard-kpi-label">Grúas nuevas (5 días)</p>
                          <p className="dashboard-kpi-valor">{gruasNuevas5Dias}</p>
                        </button>
                        <button
                          type="button"
                          className="dashboard-kpi-card dashboard-kpi-card--alerta dashboard-kpi-card--clickable"
                          onClick={() => setKpiDetalle('productos_pendientes_web')}
                        >
                          <p className="dashboard-kpi-label">Productos por autorizar (web)</p>
                          <p className="dashboard-kpi-valor">{productosPendientesWeb}</p>
                        </button>
                      </div>
                    </div>

                    <div className="dashboard-kpi-grupo">
                      <h3 className="dashboard-kpi-grupo-titulo">Cuentas y roles</h3>
                      <div className="dashboard-kpi-grid">
                        <button
                          type="button"
                          className="dashboard-kpi-card dashboard-kpi-card--clickable"
                          onClick={() => setKpiDetalle('usuarios_total')}
                        >
                          <p className="dashboard-kpi-label">Usuarios (total)</p>
                          <p className="dashboard-kpi-valor">{usuariosCuentas}</p>
                        </button>
                        <button
                          type="button"
                          className="dashboard-kpi-card dashboard-kpi-card--clickable"
                          onClick={() => setKpiDetalle('vendedores_total')}
                        >
                          <p className="dashboard-kpi-label">Vendedores (total)</p>
                          <p className="dashboard-kpi-valor">{kpis?.vendedores_total ?? vendedores.length}</p>
                        </button>
                        <button
                          type="button"
                          className="dashboard-kpi-card dashboard-kpi-card--clickable"
                          onClick={() => setKpiDetalle('talleres_total')}
                        >
                          <p className="dashboard-kpi-label">Talleres (total)</p>
                          <p className="dashboard-kpi-valor">{kpis?.talleres_total ?? talleres.length}</p>
                        </button>
                        <button
                          type="button"
                          className="dashboard-kpi-card dashboard-kpi-card--clickable"
                          onClick={() => setKpiDetalle('gruas_total')}
                        >
                          <p className="dashboard-kpi-label">Grúas (total)</p>
                          <p className="dashboard-kpi-valor">{kpis?.gruas_total ?? gruas.length}</p>
                        </button>
                      </div>
                    </div>

                    <div className="dashboard-kpi-grupo">
                      <h3 className="dashboard-kpi-grupo-titulo">Inventario / catálogo</h3>
                      <div className="dashboard-kpi-grid">
                        <button
                          type="button"
                          className="dashboard-kpi-card dashboard-kpi-card--clickable"
                          onClick={() => setKpiDetalle('productos_total')}
                        >
                          <p className="dashboard-kpi-label">Total productos</p>
                          <p className="dashboard-kpi-valor">{totalProductos}</p>
                        </button>
                        <button
                          type="button"
                          className="dashboard-kpi-card dashboard-kpi-card--clickable"
                          onClick={() => setKpiDetalle('productos_activos')}
                        >
                          <p className="dashboard-kpi-label">Productos activos</p>
                          <p className="dashboard-kpi-valor">{productosActivos}</p>
                        </button>
                        <button
                          type="button"
                          className="dashboard-kpi-card dashboard-kpi-card--clickable"
                          onClick={() => setKpiDetalle('catalogo_auto')}
                        >
                          <p className="dashboard-kpi-label">Catálogo auto</p>
                          <p className="dashboard-kpi-valor">{productosCountAuto}</p>
                        </button>
                        <button
                          type="button"
                          className="dashboard-kpi-card dashboard-kpi-card--clickable"
                          onClick={() => setKpiDetalle('catalogo_moto')}
                        >
                          <p className="dashboard-kpi-label">Catálogo moto</p>
                          <p className="dashboard-kpi-valor">{productosCountMoto}</p>
                        </button>
                      </div>
                    </div>

                    <div className="dashboard-kpi-grupo">
                      <h3 className="dashboard-kpi-grupo-titulo">Productos pausados</h3>
                      <div className="dashboard-kpi-grid">
                        <button
                          type="button"
                          className="dashboard-kpi-card dashboard-kpi-card--clickable"
                          onClick={() => setKpiDetalle('productos_pausados_stock0')}
                        >
                          <p className="dashboard-kpi-label">Pausados por inventario 0</p>
                          <p className="dashboard-kpi-valor">{productosPausadosStock0}</p>
                        </button>
                        <button
                          type="button"
                          className="dashboard-kpi-card dashboard-kpi-card--clickable"
                          onClick={() => setKpiDetalle('productos_pausados_fecha')}
                        >
                          <p className="dashboard-kpi-label">Pausados por fecha</p>
                          <p className="dashboard-kpi-valor">{productosPausadosFecha}</p>
                        </button>
                        <button
                          type="button"
                          className="dashboard-kpi-card dashboard-kpi-card--clickable"
                          onClick={() => setKpiDetalle('productos_pausados_vendedor')}
                        >
                          <p className="dashboard-kpi-label">Pausado por vendedor</p>
                          <p className="dashboard-kpi-valor">{productosPausadosVendedor}</p>
                        </button>
                      </div>
                    </div>

                    <div className="dashboard-kpi-grupo">
                      <h3 className="dashboard-kpi-grupo-titulo">Flujo: Contactar vendedor / taller</h3>
                      <p className="dashboard-kpi-grid-hint">
                        Clics reales desde que exista el SQL <code>supabase-admin-flujo-contactos.sql</code>.
                        WhatsApp = pulsó el enlace; no confirma que envió el mensaje. El día usa hora de Venezuela.
                      </p>
                      {flujoContactosError ? (
                        <p className="dashboard-admin-productos-hint">
                          No se pudieron cargar las métricas de flujo. Ejecuta en Supabase{' '}
                          <code>supabase-admin-flujo-contactos.sql</code>. Detalle: {flujoContactosError}
                        </p>
                      ) : (
                        <>
                          <div className="dashboard-kpi-grid">
                            <button
                              type="button"
                              className="dashboard-kpi-card dashboard-kpi-card--clickable"
                              onClick={() => setKpiDetalle('flujo_hoy_fichas')}
                            >
                              <p className="dashboard-kpi-label">Hoy · abrió ficha</p>
                              <p className="dashboard-kpi-valor">{flujoContactos?.hoy?.modal ?? 0}</p>
                            </button>
                            <div className="dashboard-kpi-card">
                              <p className="dashboard-kpi-label">Hoy · WhatsApp</p>
                              <p className="dashboard-kpi-valor">{flujoContactos?.hoy?.whatsapp ?? 0}</p>
                            </div>
                            <div className="dashboard-kpi-card">
                              <p className="dashboard-kpi-label">Hoy · total</p>
                              <p className="dashboard-kpi-valor">{flujoContactos?.hoy?.total ?? 0}</p>
                            </div>
                            <div className="dashboard-kpi-card">
                              <p className="dashboard-kpi-label">7 días · ficha</p>
                              <p className="dashboard-kpi-valor">{flujoContactos?.d7?.modal ?? 0}</p>
                            </div>
                            <div className="dashboard-kpi-card">
                              <p className="dashboard-kpi-label">7 días · WhatsApp</p>
                              <p className="dashboard-kpi-valor">{flujoContactos?.d7?.whatsapp ?? 0}</p>
                            </div>
                            <div className="dashboard-kpi-card">
                              <p className="dashboard-kpi-label">7 días · total</p>
                              <p className="dashboard-kpi-valor">{flujoContactos?.d7?.total ?? 0}</p>
                            </div>
                            <div className="dashboard-kpi-card">
                              <p className="dashboard-kpi-label">30 días · ficha</p>
                              <p className="dashboard-kpi-valor">{flujoContactos?.d30?.modal ?? 0}</p>
                            </div>
                            <div className="dashboard-kpi-card">
                              <p className="dashboard-kpi-label">30 días · WhatsApp</p>
                              <p className="dashboard-kpi-valor">{flujoContactos?.d30?.whatsapp ?? 0}</p>
                            </div>
                            <div className="dashboard-kpi-card">
                              <p className="dashboard-kpi-label">30 días · total</p>
                              <p className="dashboard-kpi-valor">{flujoContactos?.d30?.total ?? 0}</p>
                            </div>
                          </div>
                          <div className="dashboard-flujo-tablas">
                            {tablaFlujoTop(
                              'Top vendedores (30 días)',
                              flujoContactos?.top_vendedores,
                              'Aún no hay contactos a vendedores.'
                            )}
                            {tablaFlujoTop(
                              'Top productos (30 días)',
                              flujoContactos?.top_productos,
                              'Aún no hay contactos a productos.'
                            )}
                            {tablaFlujoTop(
                              'Top talleres (30 días)',
                              flujoContactos?.top_talleres,
                              'Aún no hay contactos a talleres.'
                            )}
                          </div>
                        </>
                      )}
                    </div>

                    <div className="dashboard-kpi-grupo">
                      <h3 className="dashboard-kpi-grupo-titulo">Cuentas por estado</h3>
                      <p className="dashboard-kpi-grid-hint">
                        Según el estado indicado en el registro. Solo visible para administrador. Ejecuta{' '}
                        <code>supabase-admin-gruas-metricas.sql</code> si falta la columna de grúas.
                      </p>
                      {conteoPorEstadoError ? (
                        <p className="dashboard-admin-productos-hint">
                          No se pudo cargar el conteo por estado. Detalle: {conteoPorEstadoError}
                        </p>
                      ) : (
                        <>
                          <div className="dashboard-admin-table-wrap dashboard-admin-conteo-estado-wrap">
                            <table className="dashboard-admin-table">
                              <thead>
                                <tr>
                                  <th>Estado</th>
                                  <th>Vendedores</th>
                                  <th>Talleres</th>
                                  <th>Grúas</th>
                                </tr>
                              </thead>
                              <tbody>
                                {(conteoPorEstado ?? []).map((fila) => (
                                  <tr key={fila.estado}>
                                    <td className="dashboard-admin-texto-td">{fila.estado}</td>
                                    <td>{fila.vendedores ?? 0}</td>
                                    <td>{fila.talleres ?? 0}</td>
                                    <td>{fila.gruas ?? 0}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                            {(conteoPorEstado == null || conteoPorEstado.length === 0) && (
                              <p className="dashboard-texto-placeholder">Sin datos de estados todavía.</p>
                            )}
                          </div>
                          <div className="dashboard-flujo-tablas">
                            <div>
                              <h4 className="dashboard-kpi-grupo-titulo">Talleres por estado</h4>
                              <div className="dashboard-admin-table-wrap">
                                <table className="dashboard-admin-table">
                                  <thead>
                                    <tr>
                                      <th>Estado</th>
                                      <th>Talleres</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {(conteoPorEstado ?? []).map((fila) => (
                                      <tr key={`tall-${fila.estado}`}>
                                        <td className="dashboard-admin-texto-td">{fila.estado}</td>
                                        <td>{fila.talleres ?? 0}</td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                            <div>
                              <h4 className="dashboard-kpi-grupo-titulo">Grúas por estado</h4>
                              <div className="dashboard-admin-table-wrap">
                                <table className="dashboard-admin-table">
                                  <thead>
                                    <tr>
                                      <th>Estado</th>
                                      <th>Grúas</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {(conteoPorEstado ?? []).map((fila) => (
                                      <tr key={`grua-${fila.estado}`}>
                                        <td className="dashboard-admin-texto-td">{fila.estado}</td>
                                        <td>{fila.gruas ?? 0}</td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                  <p className="dashboard-texto-placeholder" style={{ marginTop: '0.5rem' }}>
                    Los vendedores y talleres quedan activos al registrarse. Revisa los{' '}
                    <strong>nuevos (últimos 5 días)</strong> en sus pestañas; si algo está mal, usa{' '}
                    <strong>Ocultar</strong> (no se ven en web/app) o extiende membresía con{' '}
                    <strong>+30d</strong> / <strong>+1a</strong>. Los productos aún pueden requerir autorización
                    web. Ejecuta en Supabase <code>supabase-auto-aprobar-negocios-registro.sql</code> si aún no
                    está aplicado.
                  </p>
                  {!kpis && (
                    <p className="dashboard-admin-productos-hint" style={{ marginTop: '0.35rem' }}>
                      Si los totales no coinciden con la realidad, ejecuta en Supabase el{' '}
                      <code>supabase-admin-panel.sql</code> actualizado o{' '}
                      <code>supabase-admin-talleres-suspendidos-impago.sql</code> (función{' '}
                      <code>admin_dashboard_counts</code>).
                    </p>
                  )}
                </section>
              )}

              {tab === 'usuarios' && (
                <section className="dashboard-seccion">
                  <h2 className="dashboard-seccion-titulo">Usuarios registrados</h2>
                  <div className="dashboard-admin-busqueda-fila">
                    <label htmlFor="admin-buscar-usuarios" className="dashboard-admin-busqueda-label">
                      Buscar (correo, nombre, teléfono, tipo o parte del ID)
                    </label>
                    <input
                      id="admin-buscar-usuarios"
                      type="search"
                      className="dashboard-admin-busqueda-input"
                      placeholder="Ej: @gmail, vendedor, uuid…"
                      value={busquedaUsuarios}
                      onChange={(e) => setBusquedaUsuarios(e.target.value)}
                      autoComplete="off"
                      spellCheck={false}
                    />
                    <span className="dashboard-admin-busqueda-hint">
                      Hasta {ADMIN_LIST_PAGE} por consulta; usa «Cargar más» si hace falta. Vacío = recientes
                      primero. La búsqueda va al servidor (correo, nombre, teléfono, ID).
                    </span>
                  </div>
                  <p className="dashboard-admin-productos-hint">
                    Junto al nombre: <strong>Conf.</strong> = confirmó el correo de registro;{' '}
                    <strong>Env.</strong> = Supabase registró el envío (no garantiza que llegó al buzón). Pasa el
                    mouse para ver la fecha. Si las marcas no aparecen, ejecuta{' '}
                    <code>supabase-admin-usuarios-correo-confirmacion.sql</code>.
                    Puedes eliminar una cuenta completa (Auth + tiendas/talleres/productos asociados) con{' '}
                    <strong>Eliminar usuario</strong>. Requiere la función RPC{' '}
                    <code>admin_eliminar_usuario</code> — ejecuta <code>supabase-admin-eliminar-usuario.sql</code> en
                    Supabase si aún no lo hiciste.
                  </p>
                  <div className="dashboard-admin-table-wrap">
                    <table className="dashboard-admin-table">
                      <thead>
                        <tr>
                          <th>Correo</th>
                          <th>Nombre</th>
                          <th>Teléfono</th>
                          <th>Tipo</th>
                          <th>Role</th>
                          <th>RIF</th>
                          <th>User ID</th>
                          <th>Creado</th>
                          <th>Acciones</th>
                        </tr>
                      </thead>
                      <tbody>
                        {usuarios.map((u) => {
                          const esMiCuenta = user?.id === u.user_id;
                          const ocupado =
                            accionando === `usuario-${u.user_id}` ||
                            accionando === `eliminar-${u.user_id}`;
                          return (
                            <tr key={u.user_id}>
                              <td className="dashboard-admin-email-td">
                                {celdaEmailAdmin(u.email)}
                              </td>
                              <td className="dashboard-admin-texto-td">
                                <span className="dashboard-admin-nombre-con-correo">
                                  {celdaTextoUnaLineaAdmin(u.nombre)}
                                  {marcasCorreoRegistroAdmin(u)}
                                </span>
                              </td>
                              <td className="dashboard-admin-texto-td">{celdaTextoUnaLineaAdmin(u.telefono)}</td>
                              <td className="dashboard-admin-texto-td">{celdaTextoUnaLineaAdmin(u.tipo_cuenta || 'sin tipo')}</td>
                              <td className="dashboard-admin-texto-td">{celdaTextoUnaLineaAdmin(u.role)}</td>
                              <td className="dashboard-admin-rif-td">
                                {celdaRifAdmin(rifPorUserId.get(u.user_id) ?? null)}
                              </td>
                              <td className="dashboard-admin-userid-td">
                                <AdminCeldaUserId
                                  userId={u.user_id}
                                  onVer={() =>
                                    setUserIdPerfilModal({
                                      nombre: u.email || 'Usuario',
                                      userId: u.user_id,
                                    })
                                  }
                                />
                              </td>
                              <td className="dashboard-admin-texto-td dashboard-admin-membresia-td">
                                {celdaTextoUnaLineaAdmin(fmtFechaCortaAdmin(u.creado_en))}
                              </td>
                              <td className="dashboard-admin-acciones-td">
                                <div className="dashboard-admin-acciones-fila">
                                  {u.role === 'admin' ? (
                                    <button
                                      type="button"
                                      className="dashboard-admin-btn danger dashboard-admin-btn--compacto"
                                      disabled={ocupado}
                                      title="Quitar rol admin"
                                      onClick={() => void setUsuarioAdmin(u.user_id, false)}
                                    >
                                      −Admin
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      className="dashboard-admin-btn dashboard-admin-btn--compacto"
                                      disabled={ocupado}
                                      title="Hacer admin"
                                      onClick={() => void setUsuarioAdmin(u.user_id, true)}
                                    >
                                      +Admin
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    className="dashboard-admin-btn danger dashboard-admin-btn--compacto"
                                    disabled={ocupado || esMiCuenta}
                                    title={
                                      esMiCuenta
                                        ? 'No puedes eliminar la cuenta con la que estás conectado'
                                        : 'Eliminar usuario'
                                    }
                                    onClick={() => void eliminarUsuario(u)}
                                  >
                                    {accionando === `eliminar-${u.user_id}` ? '…' : 'Eliminar'}
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  {(hayMasUsuariosAdmin || usuarios.length > 0) && (
                    <div className="dashboard-admin-cargar-mas">
                      <ConteoListado
                        mostrados={usuarios.length}
                        total={hayMasUsuariosAdmin ? null : usuarios.length}
                      >
                        {hayMasUsuariosAdmin && (
                          <button
                            type="button"
                            className="dashboard-admin-btn ok"
                            disabled={cargandoMasUsuariosAdmin || cargando}
                            onClick={() => void cargarMasUsuarios()}
                          >
                            {cargandoMasUsuariosAdmin ? 'Cargando…' : `Cargar más (${ADMIN_LIST_PAGE})`}
                          </button>
                        )}
                      </ConteoListado>
                    </div>
                  )}
                </section>
              )}

              {tab === 'productos' && (
                <section className="dashboard-seccion">
                  <h2 className="dashboard-seccion-titulo">Productos publicados</h2>

                  <div className="dashboard-admin-import-vendedor" aria-label="Carga masiva para vendedor">
                    <h3 className="dashboard-admin-import-vendedor-titulo">
                      Carga masiva de repuestos para un vendedor
                    </h3>
                    <p className="dashboard-admin-import-vendedor-ayuda">
                      Misma plantilla Excel (.xlsx) que usa el vendedor. Elige vertical y un vendedor activo;
                      los productos se asignan a su tienda. Si falla el insert, ejecuta en Supabase{' '}
                      <code>supabase-admin-insertar-productos.sql</code>.
                    </p>
                    <div className="dashboard-admin-import-vendedor-controles">
                      <label>
                        Vertical del catálogo
                        <select
                          value={adminImportVertical}
                          onChange={(e) => {
                            const next = e.target.value === VERTICAL_MOTO ? VERTICAL_MOTO : VERTICAL_AUTO;
                            setAdminImportVertical(next);
                            setAdminImportTiendaId('');
                          }}
                        >
                          <option value={VERTICAL_AUTO}>Automóvil</option>
                          <option value={VERTICAL_MOTO}>Motocicleta</option>
                        </select>
                      </label>
                      <label>
                        Vendedor activo
                        <select
                          value={adminImportTiendaId}
                          onChange={(e) => setAdminImportTiendaId(e.target.value)}
                        >
                          <option value="">Selecciona un vendedor…</option>
                          {vendedoresActivosImportAdmin.map((v) => (
                            <option key={v.id} value={v.id}>
                              {(v.nombre_comercial?.trim() || v.nombre?.trim() || v.id) +
                                (v.rif?.trim() ? ` · ${v.rif.trim()}` : '')}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                    {vendedoresActivosImportAdmin.length === 0 && (
                      <p className="dashboard-texto-placeholder">
                        No hay vendedores activos (aprobados y sin bloqueo) en esta vertical.
                      </p>
                    )}
                    <ImportarProductosCSV
                      key={`admin-import-${adminImportVertical}-${adminImportTiendaId || 'none'}`}
                      modoAdmin
                      vertical={adminImportVertical}
                      tiendaIdDestino={adminImportTiendaId || null}
                      etiquetaDestino={adminImportEtiquetaVendedor}
                      onImportado={() => void cargar()}
                    />
                  </div>

                  <div className="dashboard-admin-filtros-productos">
                    <div className="dashboard-admin-filtro-vertical dashboard-admin-filtro-producto-buscar">
                      <label htmlFor="admin-buscar-productos">Buscar producto (inteligente)</label>
                      <input
                        id="admin-buscar-productos"
                        type="search"
                        value={busquedaProductosAdminDraft}
                        onChange={(e) => setBusquedaProductosAdminDraft(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            void aplicarFiltrosProductosAdmin();
                          }
                        }}
                        placeholder="Nombre o código; pulsa Aplicar (o Intro)…"
                        autoComplete="off"
                        spellCheck={false}
                      />
                    </div>
                    <div className="dashboard-admin-filtro-vertical">
                      <label htmlFor="admin-filtro-vendedor-productos">Vendedor</label>
                      <select
                        id="admin-filtro-vendedor-productos"
                        value={adminFiltroVendedorTiendaIdDraft}
                        onChange={(e) => setAdminFiltroVendedorTiendaIdDraft(e.target.value)}
                      >
                        <option value="">Todos los vendedores</option>
                        {vendedoresParaFiltroProductos.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.nombre_comercial?.trim() || v.nombre?.trim() || v.id}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="dashboard-admin-filtro-vertical">
                      <label htmlFor="admin-filtro-vertical">Vertical</label>
                      <select
                        id="admin-filtro-vertical"
                        value={adminFiltroVerticalDraft}
                        onChange={(e) =>
                          setAdminFiltroVerticalDraft(e.target.value as 'todos' | 'auto' | 'moto')
                        }
                      >
                        <option value="todos">Todos</option>
                        <option value="auto">Solo automóvil</option>
                        <option value="moto">Solo moto</option>
                      </select>
                    </div>
                    <div className="dashboard-admin-filtro-vertical">
                      <label htmlFor="admin-filtro-estado-productos">Estado del artículo</label>
                      <select
                        id="admin-filtro-estado-productos"
                        value={filtroEstadoProductosAdminDraft}
                        onChange={(e) =>
                          setFiltroEstadoProductosAdminDraft(e.target.value as FiltroEstadoProductoGestion)
                        }
                      >
                        <option value="todos">Todos los productos</option>
                        <option value="activos">Activos</option>
                        <option value="pausados">Pausados</option>
                        <option value="por_aprobar">Por aprobar</option>
                        <option value="agregado_reciente">Agregado reciente (últimos 5 días)</option>
                        <option value="proximos_stock">Próximos a pausarse por fecha</option>
                        <option value="stock_vencido">Stock vencido</option>
                        <option value="sin_fecha_stock">Sin fecha de stock</option>
                      </select>
                    </div>
                  </div>
                  <div className="dashboard-admin-filtros-productos-acciones">
                    <button
                      type="button"
                      className="dashboard-admin-btn ok"
                      disabled={cargandoFiltrosProductos || cargando || cargandoMasProductosAdmin}
                      onClick={() => void aplicarFiltrosProductosAdmin()}
                    >
                      {cargandoFiltrosProductos ? 'Buscando…' : 'Aplicar filtros'}
                    </button>
                    <button
                      type="button"
                      className="dashboard-admin-btn"
                      disabled={cargandoFiltrosProductos || cargando || cargandoMasProductosAdmin}
                      onClick={() => void restablecerFiltrosProductosAdmin()}
                    >
                      Restablecer filtros
                    </button>
                  </div>
                  <p className="dashboard-admin-productos-hint" role="status">
                    {busquedaProductosAdminAplicada.trim()
                      ? `Búsqueda «${busquedaProductosAdminAplicada.trim()}»: ${productosFiltrados.length} producto(s) en esta vista${
                          hayMasProductosAdmin ? ' (hay más de 1000; afina el filtro o carga otro bloque)' : ''
                        }. `
                      : `Mostrando ${productosFiltrados.length} producto(s)${
                          hayMasProductosAdmin ? ' (hay más de 1000; afina el filtro o carga otro bloque)' : ''
                        }. `}
                    Hasta {ADMIN_PRODUCTOS_LIMIT} por consulta. Pulsa «Aplicar filtros» (o Intro) para buscar.
                    Las acciones masivas aplican a esta lista y se envían de {ADMIN_PRODUCTOS_ACCION_MASIVA_LOTE} en {ADMIN_PRODUCTOS_ACCION_MASIVA_LOTE}.
                  </p>
                  <div className="dashboard-admin-acciones-masivas dashboard-admin-bulk-productos-toolbar">
                    <label htmlFor="admin-bulk-productos-accion" className="dashboard-admin-filtro-vertical">
                      Acción masiva (sobre esta lista cargada)
                      <select
                        id="admin-bulk-productos-accion"
                        value={bulkProductosAccion}
                        onChange={(e) =>
                          setBulkProductosAccion(e.target.value as AccionMasivaProductosAdmin)
                        }
                        disabled={accionando === 'bulk-productos-masivo'}
                      >
                        <option value="">— Elegir —</option>
                        <option value="activar">Activar los de esta lista</option>
                        <option value="pausar">Pausar los de esta lista</option>
                        <option value="eliminar">Eliminar los de esta lista (irreversible)</option>
                      </select>
                    </label>
                    <button
                      type="button"
                      className="dashboard-admin-btn ok"
                      disabled={
                        accionando === 'bulk-productos-masivo' ||
                        !bulkProductosAccion ||
                        productosFiltrados.length === 0
                      }
                      onClick={() => void ejecutarAccionMasivaProductosFiltrados(bulkProductosAccion)}
                    >
                      {accionando === 'bulk-productos-masivo'
                        ? 'Procesando…'
                        : `Ejecutar (${productosFiltrados.length})`}
                    </button>
                  </div>
                  <p className="dashboard-admin-productos-hint">
                    Cada fila muestra las miniaturas de la foto principal y las adicionales. Pulsa una imagen para
                    abrirla en tamaño completo en otra pestaña y verificar el contenido antes de autorizar. Para
                    asignar fotos masivas usa el menú <strong>Gestión de fotos</strong>.
                  </p>
                  <div className="dashboard-admin-acciones-masivas">
                    <button
                      type="button"
                      className="dashboard-admin-btn ok"
                      disabled={
                        productosPendientesFiltrados.length === 0 ||
                        accionando === 'bulk-productos-aprobar' ||
                        accionando === 'bulk-productos-masivo'
                      }
                      onClick={() => void aprobarProductosPendientesVisibles()}
                    >
                      Autorizar pendientes visibles ({productosPendientesFiltrados.length})
                    </button>
                  </div>
                  <div className="dashboard-admin-table-wrap">
                    <table className="dashboard-admin-table dashboard-admin-table--catalogo">
                      <thead>
                        <tr>
                          <th>Fotos</th>
                          <th>Nombre</th>
                          <th>Vendedor</th>
                          <th>Categoría</th>
                          <th>Precio</th>
                          <th>En la web</th>
                          <th>Venta</th>
                          <th>Stock</th>
                          <th>Creado</th>
                          <th>Acciones</th>
                        </tr>
                      </thead>
                      <tbody>
                        {productosFiltrados.map((p) => {
                          const mod = claseAprobacion(p.aprobacion_publica);
                          const stock = semaforoStockGestion(p);
                          const fotos = urlsFotosProducto({
                            imagen_url: p.imagen_url ?? null,
                            imagenes_extra: p.imagenes_extra ?? null,
                          });
                          const fotoActivaIdx = Math.min(
                            fotoActivaAdminProducto[p.id] ?? 0,
                            Math.max(0, fotos.length - 1)
                          );
                          const fotoActiva = fotos[fotoActivaIdx] ?? null;
                          return (
                          <tr key={p.id}>
                            <td className="dashboard-admin-td-fotos">
                              {fotos.length === 0 ? (
                                <span className="dashboard-admin-sin-foto">Sin fotos</span>
                              ) : (
                                <div className="dashboard-admin-producto-foto-carrusel">
                                  <button
                                    type="button"
                                    className="dashboard-admin-producto-foto-nav"
                                    disabled={fotos.length <= 1}
                                    onClick={() => cambiarFotoAdminProducto(p.id, fotos.length, -1)}
                                    aria-label="Ver foto anterior"
                                  >
                                    ‹
                                  </button>
                                  {fotoActiva && (
                                    <a
                                      href={fotoActiva}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="dashboard-admin-producto-thumb-link"
                                      title={`Foto ${fotoActivaIdx + 1} de ${fotos.length} — abrir tamaño completo`}
                                    >
                                      <ImagenProducto
                                        url={fotoActiva}
                                        variante="miniatura"
                                        alt=""
                                        className="dashboard-admin-producto-thumb"
                                        width={160}
                                        height={160}
                                        loading="lazy"
                                        decoding="async"
                                        sizes="48px"
                                      />
                                    </a>
                                  )}
                                  <button
                                    type="button"
                                    className="dashboard-admin-producto-foto-nav"
                                    disabled={fotos.length <= 1}
                                    onClick={() => cambiarFotoAdminProducto(p.id, fotos.length, 1)}
                                    aria-label="Ver foto siguiente"
                                  >
                                    ›
                                  </button>
                                  <span className="dashboard-admin-producto-foto-contador">
                                    {fotoActivaIdx + 1}/{fotos.length}
                                  </span>
                                </div>
                              )}
                            </td>
                            <td className="dashboard-admin-producto-nombre-td">{p.nombre}</td>
                            <td>{etiquetaVendedorDesdeProducto(p, vendedores)}</td>
                            <td>{p.categoria || '—'}</td>
                            <td>
                              {p.precio_usd != null
                                ? `${etiquetaMoneda(p.moneda)} ${formatearPrecioProducto(p.precio_usd)}`
                                : '—'}
                            </td>
                            <td>
                              <span
                                className={`dashboard-admin-status ${
                                  mod === 'ok' ? 'ok' : mod === 'pendiente' ? 'pendiente' : 'rechazado'
                                }`}
                              >
                                {etiquetaAprobacion(p.aprobacion_publica)}
                              </span>
                              <div className="dashboard-admin-acciones-mini">
                                {(p.aprobacion_publica ?? 'aprobado') !== 'aprobado' && (
                                  <button
                                    type="button"
                                    className="dashboard-admin-btn ok"
                                    disabled={accionando === `aprob-prod-${p.id}` || accionando === 'bulk-productos-masivo'}
                                    onClick={() => void setProductoAprobacionWeb(p.id, 'aprobado')}
                                  >
                                    Autorizar web
                                  </button>
                                )}
                                {(p.aprobacion_publica ?? 'aprobado') !== 'rechazado' && (
                                  <button
                                    type="button"
                                    className="dashboard-admin-btn danger"
                                    disabled={accionando === `aprob-prod-${p.id}` || accionando === 'bulk-productos-masivo'}
                                    onClick={() => void setProductoAprobacionWeb(p.id, 'rechazado')}
                                  >
                                    Rechazar web
                                  </button>
                                )}
                                {(p.aprobacion_publica ?? 'aprobado') === 'rechazado' && (
                                  <button
                                    type="button"
                                    className="dashboard-admin-btn warn"
                                    disabled={accionando === `aprob-prod-${p.id}` || accionando === 'bulk-productos-masivo'}
                                    onClick={() => void setProductoAprobacionWeb(p.id, 'pendiente')}
                                  >
                                    Dejar pendiente
                                  </button>
                                )}
                              </div>
                            </td>
                            <td>
                              <span className={`dashboard-admin-status ${p.activo ? 'ok' : 'warn'}`}>
                                {p.activo ? 'Activo' : 'Pausado'}
                              </span>
                            </td>
                            <td>
                              <span className={`dashboard-admin-status dashboard-admin-status-stock--${stock.clase}`}>
                                {stock.texto}
                              </span>
                            </td>
                            <td>{fmtFecha(p.created_at)}</td>
                            <td>
                              <div className="dashboard-admin-acciones-producto">
                                <button
                                  type="button"
                                  className="dashboard-admin-btn"
                                  disabled={accionando === 'bulk-productos-masivo'}
                                  onClick={() => setProductoEditandoAdmin(p)}
                                >
                                  Editar
                                </button>
                                {p.activo ? (
                                  <button
                                    type="button"
                                    className="dashboard-admin-btn warn"
                                    disabled={accionando === `producto-${p.id}` || accionando === 'bulk-productos-masivo'}
                                    onClick={() => void setProductoActivo(p.id, false)}
                                  >
                                    Pausar
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    className="dashboard-admin-btn ok"
                                    disabled={accionando === `producto-${p.id}` || accionando === 'bulk-productos-masivo'}
                                    onClick={() => void setProductoActivo(p.id, true)}
                                  >
                                    Activar
                                  </button>
                                )}
                                <button
                                  type="button"
                                  className="dashboard-admin-btn danger"
                                  disabled={
                                    accionando === `eliminar-prod-${p.id}` ||
                                    accionando === 'bulk-productos-masivo'
                                  }
                                  onClick={() => void eliminarProductoAdmin(p.id, p.nombre)}
                                >
                                  {accionando === `eliminar-prod-${p.id}` ? 'Eliminando…' : 'Eliminar'}
                                </button>
                              </div>
                            </td>
                          </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  {(hayMasProductosAdmin || productos.length > 0) && (
                    <div className="dashboard-admin-cargar-mas">
                      <ConteoListado
                        mostrados={productos.length}
                        total={totalProductosAdmin ?? (hayMasProductosAdmin ? null : productos.length)}
                      >
                        {hayMasProductosAdmin && (
                          <button
                            type="button"
                            className="dashboard-admin-btn ok"
                            disabled={cargandoMasProductosAdmin || cargandoFiltrosProductos || cargando}
                            onClick={() => void cargarMasProductosAdmin()}
                          >
                            {cargandoMasProductosAdmin
                              ? 'Cargando…'
                              : `Cargar más (${ADMIN_PRODUCTOS_LIMIT})`}
                          </button>
                        )}
                      </ConteoListado>
                    </div>
                  )}
                </section>
              )}

              {tab === 'fotos' && (
                <section className="dashboard-seccion">
                  <h2 className="dashboard-seccion-titulo">Gestión de fotos</h2>
                  <p className="dashboard-admin-productos-hint">
                    Asigna fotos a varios productos de un vendedor sin mezclar con filtros ni acciones de la
                    pestaña Productos.
                  </p>
                  <div className="dashboard-card">
                    <GestionFotosAdmin
                      vendedores={vendedores}
                      onFotosAplicadas={() => void cargar({ silencioso: true })}
                    />
                  </div>
                </section>
              )}

              {tab === 'mostrador' && (
                <section className="dashboard-seccion">
                  <h2 className="dashboard-seccion-titulo dashboard-seccion-titulo--mostrador-busqueda">
                    BÚSQUEDA EN PRODUCTOS PUBLICADOS
                  </h2>
                  <p className="dashboard-admin-productos-hint">
                    Escribe parte del nombre comercial, del nombre o del RIF. No hace falta el nombre exacto: con
                    algunas palabras basta para filtrar.
                  </p>
                  <div
                    className="dashboard-admin-filtro-vertical dashboard-admin-mostrador-vendedor"
                    ref={mostradorVendedorRef}
                  >
                    <label htmlFor="admin-mostrador-vendedor">Vendedor</label>
                    <input
                      id="admin-mostrador-vendedor"
                      type="search"
                      role="combobox"
                      aria-expanded={mostradorListaAbierta}
                      aria-controls="admin-mostrador-vendedor-lista"
                      aria-autocomplete="list"
                      className="dashboard-admin-mostrador-vendedor-input"
                      value={mostradorTexto}
                      onChange={(e) => {
                        setMostradorTexto(e.target.value);
                        setMostradorListaAbierta(true);
                        if (mostradorUserId) {
                          setMostradorUserId('');
                          setMostradorTituloVisita('');
                          setMostradorOcultarCompartir(false);
                          setMostradorVerticalForzada(null);
                        }
                      }}
                      onFocus={() => setMostradorListaAbierta(true)}
                      onKeyDown={(e) => {
                        if (e.key === 'Escape') {
                          setMostradorListaAbierta(false);
                          return;
                        }
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          const primero = vendedoresMostradorSugeridos[0];
                          if (!primero) return;
                          setMostradorUserId(primero.user_id);
                          setMostradorTexto(etiquetaVendedorMostrador(primero));
                          setMostradorTituloVisita('');
                          setMostradorOcultarCompartir(false);
                          setMostradorVerticalForzada(null);
                          setMostradorListaAbierta(false);
                        }
                      }}
                      placeholder="Ej: dlar, auto parts, J-123…"
                      autoComplete="off"
                      spellCheck={false}
                    />
                    {mostradorListaAbierta && (
                      <ul
                        id="admin-mostrador-vendedor-lista"
                        className="dashboard-admin-mostrador-sugerencias"
                        role="listbox"
                      >
                        {mostradorTodos == null && (
                          <li className="dashboard-admin-mostrador-sugerencia-meta">
                            Cargando todos los vendedores…
                          </li>
                        )}
                        {mostradorBuscando && (
                          <li className="dashboard-admin-mostrador-sugerencia-meta">Buscando…</li>
                        )}
                        {mostradorTodos != null && vendedoresMostradorSugeridos.length > 0 && (
                          <li className="dashboard-admin-mostrador-sugerencia-meta">
                            {mostradorTexto.trim()
                              ? `${vendedoresMostradorSugeridos.length} coincidencia${
                                  vendedoresMostradorSugeridos.length === 1 ? '' : 's'
                                }`
                              : `${vendedoresMostradorSugeridos.length} vendedores · escribe para filtrar`}
                          </li>
                        )}
                        {!mostradorBuscando &&
                          mostradorTodos != null &&
                          vendedoresMostradorSugeridos.length === 0 && (
                          <li className="dashboard-admin-mostrador-sugerencia-meta">
                            {mostradorTexto.trim()
                              ? 'Ningún vendedor coincide. Prueba otras palabras.'
                              : 'No hay vendedores para mostrar.'}
                          </li>
                        )}
                        {vendedoresMostradorSugeridos.map((v) => (
                          <li key={v.user_id} role="option" aria-selected={v.user_id === mostradorUserId}>
                            <button
                              type="button"
                              className="dashboard-admin-mostrador-sugerencia"
                              onMouseDown={(e) => e.preventDefault()}
                              onClick={() => {
                                setMostradorUserId(v.user_id);
                                setMostradorTexto(etiquetaVendedorMostrador(v));
                                setMostradorTituloVisita('');
                                setMostradorOcultarCompartir(false);
                                setMostradorVerticalForzada(null);
                                setMostradorListaAbierta(false);
                              }}
                            >
                              {etiquetaVendedorMostrador(v)}
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  {mostradorUserId ? (
                    <div className="dashboard-card">
                      <VisorMostrador
                        key={`${mostradorUserId}-${mostradorVerticalForzada ?? verticalEntrada ?? 'auto'}`}
                        vertical={
                          mostradorVerticalForzada ??
                          (verticalEntrada === VERTICAL_MOTO ? VERTICAL_MOTO : VERTICAL_AUTO)
                        }
                        userIdCatalogo={mostradorUserId}
                        tituloCatalogo={mostradorTituloVisita}
                        ocultarCompartir={mostradorOcultarCompartir}
                      />
                    </div>
                  ) : (
                    <p className="dashboard-texto-placeholder">
                      Selecciona un vendedor para cargar su catálogo de mostrador.
                    </p>
                  )}
                </section>
              )}

              {tab === 'vendedores' && (
                <section className="dashboard-seccion">
                  <h2 className="dashboard-seccion-titulo">Perfiles de vendedores</h2>
                  <div className="dashboard-admin-busqueda-fila">
                    <label htmlFor="admin-buscar-vendedores" className="dashboard-admin-busqueda-label">
                      Buscar (RIF, nombre, comercial, teléfono o correo)
                    </label>
                    <input
                      id="admin-buscar-vendedores"
                      type="search"
                      className="dashboard-admin-busqueda-input"
                      placeholder="Ej: J-12345678, repuestos…"
                      value={busquedaVendedores}
                      onChange={(e) => setBusquedaVendedores(e.target.value)}
                      autoComplete="off"
                      spellCheck={false}
                    />
                    <span className="dashboard-admin-busqueda-hint">
                      Hasta {ADMIN_LIST_PAGE} por consulta (búsqueda en todo el catálogo, no solo los más
                      nuevos). «Cargar más» pide otro bloque. Filtro: <strong>últimos 5 días</strong>. Si está
                      mal: <strong>Ocultar</strong>. Membresía: <strong>+30d</strong> / <strong>+1a</strong>.
                    </span>
                  </div>
                  <div className="dashboard-admin-acciones-masivas">
                    <div className="dashboard-admin-filtro-vertical">
                      <label htmlFor="admin-filtro-lista-vendedores">Filtrar listado</label>
                      <select
                        id="admin-filtro-lista-vendedores"
                        value={filtroListaVendedores}
                        onChange={(e) =>
                          setFiltroListaVendedores(e.target.value as 'todos' | 'nuevos_5d' | 'suspendidos')
                        }
                      >
                        <option value="todos">Todos los vendedores</option>
                        <option value="nuevos_5d">
                          Nuevos últimos 5 días ({vendedoresNuevos5DiasEnLista})
                        </option>
                        <option value="suspendidos">
                          Solo suspendidos por impago ({vendedoresSuspendidosEnLista})
                        </option>
                      </select>
                    </div>
                    {vendedoresPendientesVisibles.length > 0 && (
                      <button
                        type="button"
                        className="dashboard-admin-btn ok"
                        disabled={accionando === 'bulk-vendedores-aprobar'}
                        onClick={() => void aprobarVendedoresPendientesVisibles()}
                      >
                        Autorizar pendientes residuales ({vendedoresPendientesVisibles.length})
                      </button>
                    )}
                  </div>
                  <p className="dashboard-admin-table-scroll-hint">
                    La barra para ir a la derecha queda fija abajo del listado visible (no hace falta bajar
                    al último registro). También puedes usar Shift + rueda del mouse.
                  </p>
                  <div className="dashboard-admin-table-wrap dashboard-admin-table-wrap--perfiles">
                    <table className="dashboard-admin-table dashboard-admin-table--perfiles">
                      <thead>
                        <tr>
                          <th>Nombre completo</th>
                          <th>Vertical</th>
                          <th>RIF</th>
                          <th>Teléfono</th>
                          <th>Correo</th>
                          <th>Estado</th>
                          <th>Ciudad</th>
                          <th>GPS</th>
                          <th>Autorización web</th>
                          <th>Estado pago</th>
                          <th>Visibilidad web</th>
                          <th>Membresía hasta</th>
                          <th>User ID</th>
                          <th>Acciones</th>
                        </tr>
                      </thead>
                      <tbody>
                        {vendedoresVisibles.length === 0 ? (
                          <tr>
                            <td colSpan={14} className="dashboard-texto-placeholder">
                              {filtroListaVendedores === 'suspendidos'
                                ? 'Ningún vendedor suspendido en el listado cargado. Cambia el filtro o recarga.'
                                : filtroListaVendedores === 'nuevos_5d'
                                  ? 'Ningún vendedor nuevo en los últimos 5 días en el listado cargado.'
                                  : 'No hay vendedores en el listado.'}
                            </td>
                          </tr>
                        ) : (
                        vendedoresVisibles.map((v) => {
                          const estadoImpago = etiquetaEstadoImpagoPerfilTabla(v);
                          const visWeb = etiquetaVisibilidadWebPerfilTabla(v);
                          const suspendida = perfilSuspendidoPorImpago(v);
                          return (
                          <tr
                            key={v.id}
                            className={suspendida ? 'dashboard-admin-row-impago' : undefined}
                          >
                            <td className="dashboard-admin-texto-td dashboard-admin-nombre-td">
                              {celdaTextoCompletoAdmin(etiquetaNombreNegocioCompleto(v))}
                            </td>
                            <td className="dashboard-admin-texto-td">
                              {(v.vertical ?? 'auto') === 'moto' ? 'Moto' : 'Auto'}
                            </td>
                            <td className="dashboard-admin-rif-td">{celdaRifAdmin(v.rif)}</td>
                            <td className="dashboard-admin-texto-td dashboard-admin-telefono-td">
                              {celdaTextoCompletoAdmin(v.telefono)}
                            </td>
                            <td className="dashboard-admin-email-td">
                              {celdaEmailAdmin(emailNegocioAdmin(v, emailsPorUserId))}
                            </td>
                            <td className="dashboard-admin-texto-td">{celdaTextoUnaLineaAdmin(v.estado)}</td>
                            <td className="dashboard-admin-texto-td">{celdaTextoUnaLineaAdmin(v.ciudad)}</td>
                            <td className="dashboard-admin-ubicacion-td">
                              <AdminCeldaUbicacion
                                latitud={v.latitud}
                                longitud={v.longitud}
                                guardando={accionando === `ubic-tienda-${v.id}`}
                                onEditar={() =>
                                  setUbicacionNegocioModal({
                                    tipo: 'tienda',
                                    id: v.id,
                                    nombre: v.nombre_comercial || v.nombre || 'Vendedor',
                                    latitud: v.latitud ?? null,
                                    longitud: v.longitud ?? null,
                                  })
                                }
                              />
                            </td>
                            <td className="dashboard-admin-autorizacion-td">
                              <AdminCeldaAutorizacionWeb
                                aprobacionEstado={v.aprobacion_estado}
                                accionando={accionando === `aprob-tienda-${v.id}`}
                                onAprobar={() => void setTiendaAprobacion(v.id, 'aprobado')}
                                onRechazar={() => void setTiendaAprobacion(v.id, 'rechazado')}
                                onPendiente={() => void setTiendaAprobacion(v.id, 'pendiente')}
                              />
                            </td>
                            <td className="dashboard-admin-status-td">
                              <span
                                className={`dashboard-admin-status dashboard-admin-status--compacto ${estadoImpago.clase}`}
                                title={estadoImpago.title}
                              >
                                {estadoImpago.texto}
                              </span>
                            </td>
                            <td className="dashboard-admin-status-td">
                              <span
                                className={`dashboard-admin-status dashboard-admin-status--compacto ${visWeb.clase}`}
                                title={visWeb.title}
                              >
                                {visWeb.texto}
                              </span>
                            </td>
                            <td className="dashboard-admin-texto-td dashboard-admin-membresia-td">
                              {celdaTextoUnaLineaAdmin(fmtMembresiaHasta(v.membresia_hasta))}
                            </td>
                            <td className="dashboard-admin-userid-td">
                              <AdminCeldaUserId
                                userId={v.user_id}
                                onVer={() =>
                                  setUserIdPerfilModal({
                                    nombre: v.nombre_comercial || v.nombre || 'Vendedor',
                                    userId: v.user_id,
                                  })
                                }
                              />
                            </td>
                            <td className="dashboard-admin-acciones-td">
                              <div className="dashboard-admin-acciones-fila">
                                <button
                                  type="button"
                                  className="dashboard-admin-btn dashboard-admin-btn--compacto"
                                  disabled={accionando === `perfil-tienda-${v.id}`}
                                  onClick={() => setPerfilVendedorModal(v)}
                                  title="Editar datos del perfil del vendedor"
                                >
                                  Perfil
                                </button>
                                <button
                                  type="button"
                                  className="dashboard-admin-btn dashboard-admin-btn--compacto"
                                  onClick={() => void abrirProductosVendedor(v)}
                                  title="Ver y editar productos de este vendedor"
                                >
                                  Productos
                                </button>
                                {perfilBloqueadoPorAdmin(v) ? (
                                  <button
                                    type="button"
                                    className="dashboard-admin-btn ok dashboard-admin-btn--compacto"
                                    disabled={accionando === `tienda-${v.id}` || accionando === `membresia-${v.id}`}
                                    onClick={() => void setTiendaBloqueada(v.id, false)}
                                    title="Quitar bloqueo: vuelve a poder verse si la membresía está vigente"
                                  >
                                    Quitar
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    className="dashboard-admin-btn danger dashboard-admin-btn--compacto"
                                    disabled={accionando === `tienda-${v.id}` || accionando === `membresia-${v.id}`}
                                    onClick={() => void setTiendaBloqueada(v.id, true)}
                                    title="Anula la suscripción/visibilidad: no se muestra en web ni app"
                                  >
                                    Ocultar
                                  </button>
                                )}
                                {(v.aprobacion_estado ?? 'aprobado') === 'aprobado' && (
                                  <>
                                    <button
                                      type="button"
                                      className="dashboard-admin-btn ok dashboard-admin-btn--compacto"
                                      disabled={
                                        accionando === `tienda-${v.id}` || accionando === `membresia-${v.id}`
                                      }
                                      title="Extender membresía 30 días desde hoy"
                                      onClick={() => void setTiendaMembresiaHasta(v.id, fechaMembresiaDesdeHoyUtc(30))}
                                    >
                                      +30d
                                    </button>
                                    <button
                                      type="button"
                                      className="dashboard-admin-btn ok dashboard-admin-btn--compacto"
                                      disabled={
                                        accionando === `tienda-${v.id}` || accionando === `membresia-${v.id}`
                                      }
                                      title="Extender membresía 1 año desde hoy"
                                      onClick={() => void setTiendaMembresiaHasta(v.id, fechaMembresiaDesdeHoyUtc(365))}
                                    >
                                      +1a
                                    </button>
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                          );
                        })
                        )}
                      </tbody>
                    </table>
                  </div>
                  {(hayMasVendedoresAdmin || vendedores.length > 0) && (
                    <div className="dashboard-admin-cargar-mas">
                      <ConteoListado
                        mostrados={vendedoresVisibles.length}
                        total={hayMasVendedoresAdmin ? null : vendedoresVisibles.length}
                      >
                        {hayMasVendedoresAdmin && (
                          <button
                            type="button"
                            className="dashboard-admin-btn ok"
                            disabled={cargandoMasVendedoresAdmin || cargando}
                            onClick={() => void cargarMasVendedores()}
                          >
                            {cargandoMasVendedoresAdmin ? 'Cargando…' : `Cargar más (${ADMIN_LIST_PAGE})`}
                          </button>
                        )}
                      </ConteoListado>
                    </div>
                  )}
                </section>
              )}

              {tab === 'inventario_vendedores' && (
                <section className="dashboard-seccion">
                  <h2 className="dashboard-seccion-titulo">Inventario por vendedor</h2>
                  <p className="dashboard-kpi-grid-hint">
                    Ordenado por fecha de registro (más reciente arriba). Incluye quienes nunca subieron
                    productos (ítems = 0). Ejecuta <code>supabase-admin-inventario-vendedor.sql</code> en
                    Supabase para el conteo exacto de todo el catálogo.
                  </p>
                  <div className="dashboard-admin-busqueda-fila">
                    <label htmlFor="admin-buscar-inventario-vendedores" className="dashboard-admin-busqueda-label">
                      Buscar (nombre, teléfono, estado, ciudad o RIF)
                    </label>
                    <input
                      id="admin-buscar-inventario-vendedores"
                      type="search"
                      className="dashboard-admin-busqueda-input"
                      placeholder="Ej: Caracas, 0412, repuestos…"
                      value={busquedaInventarioVendedores}
                      onChange={(e) => setBusquedaInventarioVendedores(e.target.value)}
                      autoComplete="off"
                      spellCheck={false}
                    />
                  </div>
                  <div className="dashboard-admin-acciones-masivas">
                    <div className="dashboard-admin-filtro-vertical">
                      <label htmlFor="admin-filtro-inventario-vendedores">Filtrar listado</label>
                      <select
                        id="admin-filtro-inventario-vendedores"
                        value={filtroInventarioVendedores}
                        onChange={(e) =>
                          setFiltroInventarioVendedores(e.target.value as FiltroInventarioVendedor)
                        }
                      >
                        <option value="todos">Todos (por fecha de registro)</option>
                        <option value="sin_items">
                          Sin inventario (0 ítems)
                          {inventarioVendedores.length
                            ? ` · ${inventarioVendedores.filter((v) => v.items_cargados === 0).length} en esta página`
                            : ''}
                        </option>
                        <option value="con_items">Con al menos 1 ítem</option>
                      </select>
                    </div>
                  </div>
                  {inventarioVendedoresError && (
                    <p className="dashboard-admin-productos-hint">{inventarioVendedoresError}</p>
                  )}
                  <div className="dashboard-admin-table-wrap dashboard-admin-table-wrap--perfiles">
                    <table className="dashboard-admin-table dashboard-admin-table--perfiles">
                      <thead>
                        <tr>
                          <th>Nombre</th>
                          <th>Teléfono</th>
                          <th>Ubicación</th>
                          <th>Ítems</th>
                          <th>Registrado</th>
                          <th></th>
                        </tr>
                      </thead>
                      <tbody>
                        {inventarioVendedores.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="dashboard-texto-placeholder">
                              {filtroInventarioVendedores === 'sin_items'
                                ? 'Ningún vendedor sin inventario en este bloque. Prueba «Cargar más» o todos.'
                                : 'No hay vendedores en el listado.'}
                            </td>
                          </tr>
                        ) : (
                          inventarioVendedores.map((v) => {
                            const cero = v.items_cargados === 0;
                            return (
                              <tr
                                key={v.id}
                                className={cero ? 'dashboard-admin-row-sin-inventario' : undefined}
                              >
                                <td className="dashboard-admin-texto-td dashboard-admin-nombre-td">
                                  {celdaTextoCompletoAdmin(etiquetaNombreNegocioCompleto(v))}
                                </td>
                                <td className="dashboard-admin-texto-td dashboard-admin-telefono-td">
                                  {celdaTextoCompletoAdmin(v.telefono)}
                                </td>
                                <td className="dashboard-admin-texto-td">
                                  {celdaTextoCompletoAdmin(etiquetaUbicacionAdmin(v.estado, v.ciudad))}
                                </td>
                                <td>
                                  <strong>{v.items_cargados}</strong>
                                </td>
                                <td className="dashboard-admin-texto-td">
                                  {celdaTextoUnaLineaAdmin(fmtFechaCortaAdmin(v.created_at))}
                                </td>
                                <td className="dashboard-admin-acciones-td">
                                  <button
                                    type="button"
                                    className="dashboard-admin-btn dashboard-admin-btn--compacto"
                                    onClick={() => irAProductosDeVendedor(v.id)}
                                  >
                                    Ver productos
                                  </button>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                  {(hayMasInventarioVendedores || inventarioVendedores.length > 0) && (
                    <div className="dashboard-admin-cargar-mas">
                      <ConteoListado
                        mostrados={inventarioVendedores.length}
                        total={hayMasInventarioVendedores ? null : inventarioVendedores.length}
                      >
                        {hayMasInventarioVendedores && (
                          <button
                            type="button"
                            className="dashboard-admin-btn ok"
                            disabled={cargandoMasInventarioVendedores || cargando}
                            onClick={() => void cargarMasInventarioPorVendedor()}
                          >
                            {cargandoMasInventarioVendedores ? 'Cargando…' : `Cargar más (${ADMIN_LIST_PAGE})`}
                          </button>
                        )}
                      </ConteoListado>
                    </div>
                  )}
                </section>
              )}

              {tab === 'descarga_publicaciones' && (
                <section className="dashboard-seccion">
                  <h2 className="dashboard-seccion-titulo">Descarga de publicaciones activas</h2>
                  <p className="dashboard-kpi-grid-hint">
                    Elige la vertical y el vendedor. El Excel tiene la misma estructura de la carga masiva, sin la columna de fotos.
                  </p>
                  <div className="dashboard-admin-import-vendedor-controles">
                    <label>
                      Vertical del catálogo
                      <select
                        value={adminDescargaVertical}
                        onChange={(e) => {
                          const next = e.target.value === VERTICAL_MOTO ? VERTICAL_MOTO : VERTICAL_AUTO;
                          setAdminDescargaVertical(next);
                          setAdminDescargaTiendaId('');
                        }}
                      >
                        <option value={VERTICAL_AUTO}>Automóvil</option>
                        <option value={VERTICAL_MOTO}>Motocicleta</option>
                      </select>
                    </label>
                    <label>
                      Vendedor activo
                      <select
                        value={adminDescargaTiendaId}
                        onChange={(e) => setAdminDescargaTiendaId(e.target.value)}
                      >
                        <option value="">Selecciona un vendedor…</option>
                        {vendedoresActivosDescargaAdmin.map((v) => (
                          <option key={v.id} value={v.id}>
                            {(v.nombre_comercial?.trim() || v.nombre?.trim() || v.id) +
                              (v.rif?.trim() ? ` · ${v.rif.trim()}` : '')}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                  {vendedoresActivosDescargaAdmin.length === 0 && (
                    <p className="dashboard-texto-placeholder">
                      No hay vendedores activos (aprobados y sin bloqueo) en esta vertical.
                    </p>
                  )}
                  <DescargarPublicacionesActivas
                    key={`admin-descarga-${adminDescargaVertical}-${adminDescargaTiendaId || 'none'}`}
                    modoAdmin
                    vertical={adminDescargaVertical}
                    tiendaId={adminDescargaTiendaId || null}
                    etiquetaVendedor={adminDescargaEtiquetaVendedor}
                  />
                </section>
              )}

              {tab === 'apify' && (
                <CargaApifyAdmin
                  vendedores={vendedores}
                  onImportado={() => {
                    void cargarKpis();
                  }}
                  onAbrirVisor={({ userId, vertical, nombre }) => {
                    setMostradorUserId(userId);
                    setMostradorTexto(nombre);
                    setMostradorTituloVisita(nombre);
                    setMostradorOcultarCompartir(true);
                    setMostradorVerticalForzada(vertical);
                    setMostradorListaAbierta(false);
                    setTab('mostrador');
                  }}
                  onVitrinaReiniciada={({ userId }) => {
                    setMostradorTodos(null);
                    setMostradorRemotos([]);
                    if (mostradorUserId === userId) {
                      setMostradorUserId('');
                      setMostradorTexto('');
                      setMostradorTituloVisita('');
                      setMostradorOcultarCompartir(false);
                      setMostradorVerticalForzada(null);
                    }
                  }}
                />
              )}

              {tab === 'crear_usuario' && <CrearUsuarioAdmin onCreado={() => void cargar()} />}

              {tab === 'directorio_talleres_gruas' && (
                <DirectorioTalleresGruasAdmin onImportado={() => void cargar()} />
              )}

              {tab === 'talleres' && (
                <section className="dashboard-seccion">
                  <h2 className="dashboard-seccion-titulo">Perfiles de talleres</h2>
                  <div className="dashboard-admin-busqueda-fila">
                    <label htmlFor="admin-buscar-talleres" className="dashboard-admin-busqueda-label">
                      Buscar (RIF, nombre, comercial o teléfono)
                    </label>
                    <input
                      id="admin-buscar-talleres"
                      type="search"
                      className="dashboard-admin-busqueda-input"
                      placeholder="Ej: taller, 0414…"
                      value={busquedaTalleres}
                      onChange={(e) => setBusquedaTalleres(e.target.value)}
                      autoComplete="off"
                      spellCheck={false}
                    />
                    <span className="dashboard-admin-busqueda-hint">
                      Hasta {ADMIN_LIST_PAGE} por consulta (búsqueda en todo el catálogo, no solo los más
                      nuevos). «Cargar más» pide otro bloque. Filtro: <strong>últimos 5 días</strong>. Si está
                      mal: <strong>Ocultar</strong>. Membresía: <strong>+30d</strong> / <strong>+1a</strong>.
                    </span>
                  </div>
                  <div className="dashboard-admin-acciones-masivas">
                    <div className="dashboard-admin-filtro-vertical">
                      <label htmlFor="admin-filtro-lista-talleres">Filtrar listado</label>
                      <select
                        id="admin-filtro-lista-talleres"
                        value={filtroListaTalleres}
                        onChange={(e) =>
                          setFiltroListaTalleres(e.target.value as 'todos' | 'nuevos_5d' | 'suspendidos')
                        }
                      >
                        <option value="todos">Todos los talleres</option>
                        <option value="nuevos_5d">
                          Nuevos últimos 5 días ({talleresNuevos5DiasEnLista})
                        </option>
                        <option value="suspendidos">
                          Solo suspendidos por impago ({talleresSuspendidosEnLista})
                        </option>
                      </select>
                    </div>
                    {talleresPendientesVisibles.length > 0 && (
                      <button
                        type="button"
                        className="dashboard-admin-btn ok"
                        disabled={accionando === 'bulk-talleres-aprobar'}
                        onClick={() => void aprobarTalleresPendientesVisibles()}
                      >
                        Autorizar pendientes residuales ({talleresPendientesVisibles.length})
                      </button>
                    )}
                  </div>
                  <p className="dashboard-admin-table-scroll-hint">
                    La barra para ir a la derecha queda fija abajo del listado visible (no hace falta bajar
                    al último registro). También puedes usar Shift + rueda del mouse.
                  </p>
                  <div className="dashboard-admin-table-wrap dashboard-admin-table-wrap--perfiles">
                    <table className="dashboard-admin-table dashboard-admin-table--perfiles">
                      <thead>
                        <tr>
                          <th>Nombre completo</th>
                          <th>RIF</th>
                          <th>Especialidad</th>
                          <th>Teléfono</th>
                          <th>Correo</th>
                          <th>Estado</th>
                          <th>Ciudad</th>
                          <th>GPS</th>
                          <th>Autorización web</th>
                          <th>Estado pago</th>
                          <th>Visibilidad web</th>
                          <th>Membresía hasta</th>
                          <th>User ID</th>
                          <th>Acciones</th>
                        </tr>
                      </thead>
                      <tbody>
                        {talleresVisibles.length === 0 ? (
                          <tr>
                            <td colSpan={14} className="dashboard-texto-placeholder">
                              {filtroListaTalleres === 'suspendidos'
                                ? 'Ningún taller suspendido en el listado cargado. Cambia el filtro o recarga.'
                                : filtroListaTalleres === 'nuevos_5d'
                                  ? 'Ningún taller nuevo en los últimos 5 días en el listado cargado.'
                                  : 'No hay talleres en el listado.'}
                            </td>
                          </tr>
                        ) : (
                        talleresVisibles.map((t) => {
                          const estadoImpago = etiquetaEstadoImpagoPerfilTabla(t);
                          const visWeb = etiquetaVisibilidadWebPerfilTabla(t);
                          const suspendido = perfilSuspendidoPorImpago(t);
                          return (
                          <tr
                            key={t.id}
                            className={suspendido ? 'dashboard-admin-row-impago' : undefined}
                          >
                            <td className="dashboard-admin-texto-td dashboard-admin-nombre-td">
                              {celdaTextoCompletoAdmin(etiquetaNombreNegocioCompleto(t))}
                            </td>
                            <td className="dashboard-admin-rif-td">{celdaRifAdmin(t.rif)}</td>
                            <td className="dashboard-admin-especialidad-td">
                              <EspecialidadTallerCeldaAdmin
                                especialidad={t.especialidad}
                                onVerDetalle={(items) =>
                                  setEspecialidadTallerModal({
                                    nombre: t.nombre_comercial || t.nombre || 'Taller',
                                    items,
                                  })
                                }
                              />
                            </td>
                            <td className="dashboard-admin-texto-td dashboard-admin-telefono-td">
                              {celdaTextoCompletoAdmin(t.telefono)}
                            </td>
                            <td className="dashboard-admin-email-td">
                              {celdaEmailAdmin(emailNegocioAdmin(t, emailsPorUserId))}
                            </td>
                            <td className="dashboard-admin-texto-td">{celdaTextoUnaLineaAdmin(t.estado)}</td>
                            <td className="dashboard-admin-texto-td">{celdaTextoUnaLineaAdmin(t.ciudad)}</td>
                            <td className="dashboard-admin-ubicacion-td">
                              <AdminCeldaUbicacion
                                latitud={t.latitud}
                                longitud={t.longitud}
                                guardando={accionando === `ubic-taller-${t.id}`}
                                onEditar={() =>
                                  setUbicacionNegocioModal({
                                    tipo: 'taller',
                                    id: t.id,
                                    nombre: t.nombre_comercial || t.nombre || 'Taller',
                                    latitud: t.latitud ?? null,
                                    longitud: t.longitud ?? null,
                                  })
                                }
                              />
                            </td>
                            <td className="dashboard-admin-autorizacion-td">
                              <AdminCeldaAutorizacionWeb
                                aprobacionEstado={t.aprobacion_estado}
                                accionando={accionando === `aprob-taller-${t.id}`}
                                onAprobar={() => void setTallerAprobacion(t.id, 'aprobado')}
                                onRechazar={() => void setTallerAprobacion(t.id, 'rechazado')}
                                onPendiente={() => void setTallerAprobacion(t.id, 'pendiente')}
                              />
                            </td>
                            <td className="dashboard-admin-status-td">
                              <span
                                className={`dashboard-admin-status dashboard-admin-status--compacto ${estadoImpago.clase}`}
                                title={estadoImpago.title}
                              >
                                {estadoImpago.texto}
                              </span>
                            </td>
                            <td className="dashboard-admin-status-td">
                              <span
                                className={`dashboard-admin-status dashboard-admin-status--compacto ${visWeb.clase}`}
                                title={visWeb.title}
                              >
                                {visWeb.texto}
                              </span>
                            </td>
                            <td className="dashboard-admin-texto-td dashboard-admin-membresia-td">
                              {celdaTextoUnaLineaAdmin(fmtMembresiaHasta(t.membresia_hasta))}
                            </td>
                            <td className="dashboard-admin-userid-td">
                              <AdminCeldaUserId
                                userId={t.user_id}
                                onVer={() =>
                                  setUserIdPerfilModal({
                                    nombre: t.nombre_comercial || t.nombre || 'Taller',
                                    userId: t.user_id,
                                  })
                                }
                              />
                            </td>
                            <td className="dashboard-admin-acciones-td">
                              <div className="dashboard-admin-acciones-fila">
                                {perfilBloqueadoPorAdmin(t) ? (
                                  <button
                                    type="button"
                                    className="dashboard-admin-btn ok dashboard-admin-btn--compacto"
                                    disabled={
                                      accionando === `taller-${t.id}` ||
                                      accionando === `membresia-taller-${t.id}`
                                    }
                                    onClick={() => void setTallerBloqueado(t.id, false)}
                                    title="Quitar bloqueo: vuelve a poder verse si la membresía está vigente"
                                  >
                                    Quitar
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    className="dashboard-admin-btn danger dashboard-admin-btn--compacto"
                                    disabled={
                                      accionando === `taller-${t.id}` ||
                                      accionando === `membresia-taller-${t.id}`
                                    }
                                    onClick={() => void setTallerBloqueado(t.id, true)}
                                    title="Anula la suscripción/visibilidad: no se muestra en web ni app"
                                  >
                                    Ocultar
                                  </button>
                                )}
                                {(t.aprobacion_estado ?? 'aprobado') === 'aprobado' && (
                                  <>
                                    <button
                                      type="button"
                                      className="dashboard-admin-btn ok dashboard-admin-btn--compacto"
                                      disabled={
                                        accionando === `taller-${t.id}` ||
                                        accionando === `membresia-taller-${t.id}`
                                      }
                                      title="Extender membresía 30 días desde hoy"
                                      onClick={() =>
                                        void setTallerMembresiaHasta(t.id, fechaMembresiaDesdeHoyUtc(30))
                                      }
                                    >
                                      +30d
                                    </button>
                                    <button
                                      type="button"
                                      className="dashboard-admin-btn ok dashboard-admin-btn--compacto"
                                      disabled={
                                        accionando === `taller-${t.id}` ||
                                        accionando === `membresia-taller-${t.id}`
                                      }
                                      title="Extender membresía 1 año desde hoy"
                                      onClick={() =>
                                        void setTallerMembresiaHasta(t.id, fechaMembresiaDesdeHoyUtc(365))
                                      }
                                    >
                                      +1a
                                    </button>
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                          );
                        })
                        )}
                      </tbody>
                    </table>
                  </div>
                  {(hayMasTalleresAdmin || talleres.length > 0) && (
                    <div className="dashboard-admin-cargar-mas">
                      <ConteoListado
                        mostrados={talleres.length}
                        total={hayMasTalleresAdmin ? null : talleres.length}
                      >
                        {hayMasTalleresAdmin && (
                          <button
                            type="button"
                            className="dashboard-admin-btn ok"
                            disabled={cargandoMasTalleresAdmin || cargando}
                            onClick={() => void cargarMasTalleres()}
                          >
                            {cargandoMasTalleresAdmin ? 'Cargando…' : `Cargar más (${ADMIN_LIST_PAGE})`}
                          </button>
                        )}
                      </ConteoListado>
                    </div>
                  )}
                </section>
              )}

              {tab === 'gruas' && (
                <section className="dashboard-seccion">
                  <h2 className="dashboard-seccion-titulo">Perfiles de grúas</h2>
                  <div className="dashboard-admin-busqueda-fila">
                    <label htmlFor="admin-buscar-gruas" className="dashboard-admin-busqueda-label">
                      Buscar (RIF, nombre, comercial o teléfono)
                    </label>
                    <input
                      id="admin-buscar-gruas"
                      type="search"
                      className="dashboard-admin-busqueda-input"
                      placeholder="Ej: grúa, 0414…"
                      value={busquedaGruas}
                      onChange={(e) => setBusquedaGruas(e.target.value)}
                      autoComplete="off"
                      spellCheck={false}
                    />
                    <span className="dashboard-admin-busqueda-hint">
                      Hasta {ADMIN_LIST_PAGE} por consulta. Filtro: <strong>últimos 5 días</strong>. Si está
                      mal: <strong>Ocultar</strong>. Membresía: <strong>+30d</strong> / <strong>+1a</strong>.
                    </span>
                  </div>
                  <div className="dashboard-admin-acciones-masivas">
                    <div className="dashboard-admin-filtro-vertical">
                      <label htmlFor="admin-filtro-lista-gruas">Filtrar listado</label>
                      <select
                        id="admin-filtro-lista-gruas"
                        value={filtroListaGruas}
                        onChange={(e) =>
                          setFiltroListaGruas(e.target.value as 'todos' | 'nuevos_5d' | 'suspendidos')
                        }
                      >
                        <option value="todos">Todas las grúas</option>
                        <option value="nuevos_5d">
                          Nuevas últimos 5 días ({gruasNuevas5DiasEnLista})
                        </option>
                        <option value="suspendidos">
                          Solo suspendidas por impago ({gruasSuspendidasEnLista})
                        </option>
                      </select>
                    </div>
                    {gruasPendientesVisibles.length > 0 && (
                      <button
                        type="button"
                        className="dashboard-admin-btn ok"
                        disabled={accionando === 'bulk-gruas-aprobar'}
                        onClick={() => void aprobarGruasPendientesVisibles()}
                      >
                        Autorizar pendientes residuales ({gruasPendientesVisibles.length})
                      </button>
                    )}
                  </div>
                  <p className="dashboard-admin-table-scroll-hint">
                    La barra para ir a la derecha queda fija abajo del listado visible. También puedes usar
                    Shift + rueda del mouse.
                  </p>
                  <div className="dashboard-admin-table-wrap dashboard-admin-table-wrap--perfiles">
                    <table className="dashboard-admin-table dashboard-admin-table--perfiles">
                      <thead>
                        <tr>
                          <th>Nombre completo</th>
                          <th>RIF</th>
                          <th>Tipos de grúa</th>
                          <th>Servicio</th>
                          <th>Teléfono</th>
                          <th>Correo</th>
                          <th>Estado</th>
                          <th>Ciudad</th>
                          <th>GPS</th>
                          <th>Autorización web</th>
                          <th>Estado pago</th>
                          <th>Visibilidad web</th>
                          <th>Membresía hasta</th>
                          <th>User ID</th>
                          <th>Acciones</th>
                        </tr>
                      </thead>
                      <tbody>
                        {gruasVisibles.length === 0 ? (
                          <tr>
                            <td colSpan={15} className="dashboard-texto-placeholder">
                              {filtroListaGruas === 'suspendidos'
                                ? 'Ninguna grúa suspendida en el listado cargado. Cambia el filtro o recarga.'
                                : filtroListaGruas === 'nuevos_5d'
                                  ? 'Ninguna grúa nueva en los últimos 5 días en el listado cargado.'
                                  : 'No hay grúas en el listado. Si ves un error de permisos, ejecuta supabase-admin-gruas.sql en Supabase.'}
                            </td>
                          </tr>
                        ) : (
                          gruasVisibles.map((g) => {
                            const estadoImpago = etiquetaEstadoImpagoPerfilTabla(g);
                            const visWeb = etiquetaVisibilidadWebPerfilTabla(g);
                            const suspendido = perfilSuspendidoPorImpago(g);
                            const tiposItems = itemsTiposGruaAdmin(g.tipos);
                            return (
                              <tr
                                key={g.id}
                                className={suspendido ? 'dashboard-admin-row-impago' : undefined}
                              >
                                <td className="dashboard-admin-texto-td dashboard-admin-nombre-td">
                                  {celdaTextoCompletoAdmin(etiquetaNombreNegocioCompleto(g))}
                                </td>
                                <td className="dashboard-admin-rif-td">{celdaRifAdmin(g.rif)}</td>
                                <td className="dashboard-admin-especialidad-td">
                                  <EspecialidadTallerCeldaAdmin
                                    especialidad={tiposItems}
                                    onVerDetalle={(items) =>
                                      setEspecialidadTallerModal({
                                        nombre: g.nombre_comercial || g.nombre || 'Grúa',
                                        items,
                                      })
                                    }
                                  />
                                </td>
                                <td className="dashboard-admin-texto-td">
                                  {celdaTextoUnaLineaAdmin(etiquetaServicioGruaAdmin(g))}
                                </td>
                                <td className="dashboard-admin-texto-td dashboard-admin-telefono-td">
                                  {celdaTextoCompletoAdmin(g.telefono)}
                                </td>
                                <td className="dashboard-admin-email-td">
                                  {celdaEmailAdmin(emailNegocioAdmin(g, emailsPorUserId))}
                                </td>
                                <td className="dashboard-admin-texto-td">{celdaTextoUnaLineaAdmin(g.estado)}</td>
                                <td className="dashboard-admin-texto-td">{celdaTextoUnaLineaAdmin(g.ciudad)}</td>
                                <td className="dashboard-admin-ubicacion-td">
                                  <AdminCeldaUbicacion
                                    latitud={g.latitud}
                                    longitud={g.longitud}
                                    guardando={accionando === `ubic-grua-${g.id}`}
                                    onEditar={() =>
                                      setUbicacionNegocioModal({
                                        tipo: 'grua',
                                        id: g.id,
                                        nombre: g.nombre_comercial || g.nombre || 'Grúa',
                                        latitud: g.latitud ?? null,
                                        longitud: g.longitud ?? null,
                                      })
                                    }
                                  />
                                </td>
                                <td className="dashboard-admin-autorizacion-td">
                                  <AdminCeldaAutorizacionWeb
                                    aprobacionEstado={g.aprobacion_estado}
                                    accionando={accionando === `aprob-grua-${g.id}`}
                                    onAprobar={() => void setGruaAprobacion(g.id, 'aprobado')}
                                    onRechazar={() => void setGruaAprobacion(g.id, 'rechazado')}
                                    onPendiente={() => void setGruaAprobacion(g.id, 'pendiente')}
                                  />
                                </td>
                                <td className="dashboard-admin-status-td">
                                  <span
                                    className={`dashboard-admin-status dashboard-admin-status--compacto ${estadoImpago.clase}`}
                                    title={estadoImpago.title}
                                  >
                                    {estadoImpago.texto}
                                  </span>
                                </td>
                                <td className="dashboard-admin-status-td">
                                  <span
                                    className={`dashboard-admin-status dashboard-admin-status--compacto ${visWeb.clase}`}
                                    title={visWeb.title}
                                  >
                                    {visWeb.texto}
                                  </span>
                                </td>
                                <td className="dashboard-admin-texto-td dashboard-admin-membresia-td">
                                  {celdaTextoUnaLineaAdmin(fmtMembresiaHasta(g.membresia_hasta))}
                                </td>
                                <td className="dashboard-admin-userid-td">
                                  <AdminCeldaUserId
                                    userId={g.user_id}
                                    onVer={() =>
                                      setUserIdPerfilModal({
                                        nombre: g.nombre_comercial || g.nombre || 'Grúa',
                                        userId: g.user_id,
                                      })
                                    }
                                  />
                                </td>
                                <td className="dashboard-admin-acciones-td">
                                  <div className="dashboard-admin-acciones-fila">
                                    {perfilBloqueadoPorAdmin(g) ? (
                                      <button
                                        type="button"
                                        className="dashboard-admin-btn ok dashboard-admin-btn--compacto"
                                        disabled={
                                          accionando === `grua-${g.id}` ||
                                          accionando === `membresia-grua-${g.id}`
                                        }
                                        onClick={() => void setGruaBloqueada(g.id, false)}
                                        title="Quitar bloqueo: vuelve a poder verse si la membresía está vigente"
                                      >
                                        Quitar
                                      </button>
                                    ) : (
                                      <button
                                        type="button"
                                        className="dashboard-admin-btn danger dashboard-admin-btn--compacto"
                                        disabled={
                                          accionando === `grua-${g.id}` ||
                                          accionando === `membresia-grua-${g.id}`
                                        }
                                        onClick={() => void setGruaBloqueada(g.id, true)}
                                        title="Anula la visibilidad: no se muestra en web ni app"
                                      >
                                        Ocultar
                                      </button>
                                    )}
                                    {(g.aprobacion_estado ?? 'aprobado') === 'aprobado' && (
                                      <>
                                        <button
                                          type="button"
                                          className="dashboard-admin-btn ok dashboard-admin-btn--compacto"
                                          disabled={
                                            accionando === `grua-${g.id}` ||
                                            accionando === `membresia-grua-${g.id}`
                                          }
                                          title="Extender membresía 30 días desde hoy"
                                          onClick={() =>
                                            void setGruaMembresiaHasta(g.id, fechaMembresiaDesdeHoyUtc(30))
                                          }
                                        >
                                          +30d
                                        </button>
                                        <button
                                          type="button"
                                          className="dashboard-admin-btn ok dashboard-admin-btn--compacto"
                                          disabled={
                                            accionando === `grua-${g.id}` ||
                                            accionando === `membresia-grua-${g.id}`
                                          }
                                          title="Extender membresía 1 año desde hoy"
                                          onClick={() =>
                                            void setGruaMembresiaHasta(g.id, fechaMembresiaDesdeHoyUtc(365))
                                          }
                                        >
                                          +1a
                                        </button>
                                      </>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                  {(hayMasGruasAdmin || gruas.length > 0) && (
                    <div className="dashboard-admin-cargar-mas">
                      <ConteoListado
                        mostrados={gruas.length}
                        total={hayMasGruasAdmin ? null : gruas.length}
                      >
                        {hayMasGruasAdmin && (
                          <button
                            type="button"
                            className="dashboard-admin-btn ok"
                            disabled={cargandoMasGruasAdmin || cargando}
                            onClick={() => void cargarMasGruas()}
                          >
                            {cargandoMasGruasAdmin ? 'Cargando…' : `Cargar más (${ADMIN_LIST_PAGE})`}
                          </button>
                        )}
                      </ConteoListado>
                    </div>
                  )}
                </section>
              )}

              {tab === 'compradores' && (
                <section className="dashboard-seccion">
                  <h2 className="dashboard-seccion-titulo">Perfiles de compradores</h2>
                  <div className="dashboard-admin-busqueda-fila">
                    <label htmlFor="admin-buscar-compradores" className="dashboard-admin-busqueda-label">
                      Buscar (correo, nombre, teléfono o parte del ID)
                    </label>
                    <input
                      id="admin-buscar-compradores"
                      type="search"
                      className="dashboard-admin-busqueda-input"
                      placeholder="Ej: @correo, nombre, J-…"
                      value={busquedaCompradores}
                      onChange={(e) => setBusquedaCompradores(e.target.value)}
                      autoComplete="off"
                      spellCheck={false}
                    />
                    <span className="dashboard-admin-busqueda-hint">
                      Hasta {ADMIN_LIST_PAGE} por consulta; «Cargar más» si hay más. La suspensión por pago
                      queda en <code>app_metadata.suspendido_membresia</code>.
                    </span>
                  </div>
                  <div className="dashboard-admin-table-wrap">
                    <table className="dashboard-admin-table">
                      <thead>
                        <tr>
                          <th>Correo</th>
                          <th>Nombre</th>
                          <th>Teléfono</th>
                          <th>Estado</th>
                          <th>Ciudad</th>
                          <th>Membresía</th>
                          <th>User ID</th>
                          <th>Acciones</th>
                        </tr>
                      </thead>
                      <tbody>
                        {compradores.map((c) => {
                          const membresia = etiquetaMembresiaCompradorTabla(c);
                          const ocupado = accionando === `comp-memb-${c.user_id}`;
                          return (
                            <tr key={c.user_id}>
                              <td className="dashboard-admin-email-td">
                                {celdaEmailAdmin(c.email)}
                              </td>
                              <td className="dashboard-admin-texto-td dashboard-admin-nombre-td">
                                {celdaTextoUnaLineaAdmin(c.nombre_comercial || c.nombre)}
                              </td>
                              <td className="dashboard-admin-texto-td">{celdaTextoUnaLineaAdmin(c.telefono)}</td>
                              <td className="dashboard-admin-texto-td">{celdaTextoUnaLineaAdmin(c.estado)}</td>
                              <td className="dashboard-admin-texto-td">{celdaTextoUnaLineaAdmin(c.ciudad)}</td>
                              <td className="dashboard-admin-status-td">
                                <span
                                  className={`dashboard-admin-status dashboard-admin-status--compacto ${membresia.clase}`}
                                  title={membresia.title}
                                >
                                  {membresia.texto}
                                </span>
                              </td>
                              <td className="dashboard-admin-userid-td">
                                <AdminCeldaUserId
                                  userId={c.user_id}
                                  onVer={() =>
                                    setUserIdPerfilModal({
                                      nombre: c.nombre_comercial || c.nombre || c.email || 'Comprador',
                                      userId: c.user_id,
                                    })
                                  }
                                />
                              </td>
                              <td className="dashboard-admin-acciones-td">
                                <div className="dashboard-admin-acciones-fila">
                                  {c.suspendido_membresia === true ? (
                                    <button
                                      type="button"
                                      className="dashboard-admin-btn ok dashboard-admin-btn--compacto"
                                      disabled={ocupado}
                                      title="Reactivar membresía"
                                      onClick={() => void setCompradorSuspendidoMembresia(c.user_id, false)}
                                    >
                                      Reactivar
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      className="dashboard-admin-btn danger dashboard-admin-btn--compacto"
                                      disabled={ocupado}
                                      title="Suspender por impago"
                                      onClick={() => void setCompradorSuspendidoMembresia(c.user_id, true)}
                                    >
                                      Suspender
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  {(hayMasCompradoresAdmin || compradores.length > 0) && (
                    <div className="dashboard-admin-cargar-mas">
                      <ConteoListado
                        mostrados={compradores.length}
                        total={hayMasCompradoresAdmin ? null : compradores.length}
                      >
                        {hayMasCompradoresAdmin && (
                          <button
                            type="button"
                            className="dashboard-admin-btn ok"
                            disabled={cargandoMasCompradoresAdmin || cargando}
                            onClick={() => void cargarMasCompradores()}
                          >
                            {cargandoMasCompradoresAdmin ? 'Cargando…' : `Cargar más (${ADMIN_LIST_PAGE})`}
                          </button>
                        )}
                      </ConteoListado>
                    </div>
                  )}
                </section>
              )}
            </>
          )}
        </main>
        {productoEditandoAdmin && (
          <div
            className="mis-productos-modal-overlay dashboard-admin-editor-sobre-modal"
            role="presentation"
            onClick={() => setProductoEditandoAdmin(null)}
          >
            <div
              className="mis-productos-editor-modal"
              role="dialog"
              aria-modal="true"
              aria-label="Editar producto (admin)"
              onClick={(e) => e.stopPropagation()}
            >
              <EditarProducto
                producto={
                  {
                    id: productoEditandoAdmin.id,
                    nombre: productoEditandoAdmin.nombre,
                    descripcion: productoEditandoAdmin.descripcion ?? null,
                    comentarios: productoEditandoAdmin.comentarios ?? null,
                    categoria: productoEditandoAdmin.categoria,
                    marca: productoEditandoAdmin.marca,
                    modelo: productoEditandoAdmin.modelo,
                    anio: productoEditandoAdmin.anio,
                    precio_usd: productoEditandoAdmin.precio_usd ?? 0,
                    moneda: productoEditandoAdmin.moneda,
                    imagen_url: productoEditandoAdmin.imagen_url ?? null,
                    imagenes_extra: productoEditandoAdmin.imagenes_extra ?? null,
                    vertical: (productoEditandoAdmin.vertical === 'moto' ? 'moto' : 'auto') as VerticalVehiculo,
                    disponibilidad_aviso: productoEditandoAdmin.disponibilidad_aviso ?? null,
                    es_oferta: productoEditandoAdmin.es_oferta ?? false,
                    stock_actual: productoEditandoAdmin.stock_actual ?? null,
                    activo: productoEditandoAdmin.activo ?? true,
                  } satisfies ProductoEditable
                }
                onCancel={() => setProductoEditandoAdmin(null)}
                onSaved={(actualizado) => {
                  const aplicar = (p: AdminProducto): AdminProducto =>
                    p.id === actualizado.id
                      ? {
                          ...p,
                          ...actualizado,
                          precio_usd: actualizado.precio_usd,
                          vertical: actualizado.vertical ?? p.vertical,
                        }
                      : p;
                  setProductos((prev) => prev.map(aplicar));
                  setListaProductosVendedorModal((prev) => (prev ? prev.map(aplicar) : prev));
                  setProductoEditandoAdmin(null);
                }}
              />
            </div>
          </div>
        )}
        {modalProductosVendedor && (
          <div
            className="dashboard-kpi-modal-backdrop"
            role="presentation"
            onClick={() => {
              if (productoEditandoAdmin) return;
              setModalProductosVendedor(null);
              setListaProductosVendedorModal(null);
              setErrProductosVendedorModal(null);
            }}
          >
            <div
              className="dashboard-kpi-modal-panel dashboard-admin-productos-vendedor-panel"
              role="dialog"
              aria-modal="true"
              aria-labelledby="dashboard-productos-vendedor-titulo"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="dashboard-kpi-modal-header">
                <h3 id="dashboard-productos-vendedor-titulo" className="dashboard-kpi-modal-titulo">
                  Productos — {modalProductosVendedor.nombre}
                </h3>
                <button
                  type="button"
                  className="dashboard-kpi-modal-cerrar"
                  onClick={() => {
                    setModalProductosVendedor(null);
                    setListaProductosVendedorModal(null);
                    setErrProductosVendedorModal(null);
                  }}
                >
                  Cerrar
                </button>
              </div>
              <div className="dashboard-kpi-modal-body">
                {cargandoProductosVendedorModal && (
                  <p className="dashboard-texto-placeholder">Cargando productos…</p>
                )}
                {errProductosVendedorModal && (
                  <p className="dashboard-kpi-modal-aviso">No se pudo cargar: {errProductosVendedorModal}</p>
                )}
                {!cargandoProductosVendedorModal && listaProductosVendedorModal && (
                  <>
                    <p className="dashboard-kpi-modal-meta" style={{ marginTop: 0 }}>
                      {listaProductosVendedorModal.length} producto
                      {listaProductosVendedorModal.length === 1 ? '' : 's'}
                    </p>
                    {listaProductosVendedorModal.length === 0 ? (
                      <p className="dashboard-texto-placeholder">Este vendedor no tiene productos publicados.</p>
                    ) : (
                      <div className="dashboard-kpi-modal-table-wrap">
                        <table className="dashboard-admin-table">
                          <thead>
                            <tr>
                              <th>Foto</th>
                              <th>Nombre</th>
                              <th>Vertical</th>
                              <th>Precio</th>
                              <th>Web</th>
                              <th>Venta</th>
                              <th>Acciones</th>
                            </tr>
                          </thead>
                          <tbody>
                            {listaProductosVendedorModal.map((p) => {
                              const fotos = urlsFotosProducto({
                                imagen_url: p.imagen_url ?? null,
                                imagenes_extra: p.imagenes_extra ?? null,
                              });
                              const thumb = fotos[0] ?? null;
                              const mod = claseAprobacion(p.aprobacion_publica);
                              return (
                                <tr key={p.id}>
                                  <td className="dashboard-admin-td-fotos">
                                    {thumb ? (
                                      <ImagenProducto
                                        url={thumb}
                                        variante="miniatura"
                                        alt=""
                                        className="dashboard-admin-producto-thumb"
                                        width={160}
                                        height={160}
                                        loading="lazy"
                                        decoding="async"
                                      />
                                    ) : (
                                      <span className="dashboard-admin-sin-foto">Sin foto</span>
                                    )}
                                  </td>
                                  <td>{p.nombre}</td>
                                  <td>{p.vertical === 'moto' ? 'Moto' : 'Auto'}</td>
                                  <td>
                                    {p.precio_usd != null
                                      ? `${etiquetaMoneda(p.moneda)} ${formatearPrecioProducto(p.precio_usd)}`
                                      : '—'}
                                  </td>
                                  <td>
                                    <span
                                      className={`dashboard-admin-status ${
                                        mod === 'ok' ? 'ok' : mod === 'pendiente' ? 'pendiente' : 'rechazado'
                                      }`}
                                    >
                                      {etiquetaAprobacion(p.aprobacion_publica)}
                                    </span>
                                  </td>
                                  <td>
                                    <span className={`dashboard-admin-status ${p.activo ? 'ok' : 'warn'}`}>
                                      {p.activo ? 'Activo' : 'Pausado'}
                                    </span>
                                  </td>
                                  <td>
                                    <div className="dashboard-admin-acciones-producto">
                                      <button
                                        type="button"
                                        className="dashboard-admin-btn"
                                        onClick={() => setProductoEditandoAdmin(p)}
                                      >
                                        Editar
                                      </button>
                                      {p.activo ? (
                                        <button
                                          type="button"
                                          className="dashboard-admin-btn warn"
                                          disabled={accionando === `producto-${p.id}`}
                                          onClick={() => void setProductoActivo(p.id, false)}
                                        >
                                          Pausar
                                        </button>
                                      ) : (
                                        <button
                                          type="button"
                                          className="dashboard-admin-btn ok"
                                          disabled={accionando === `producto-${p.id}`}
                                          onClick={() => void setProductoActivo(p.id, true)}
                                        >
                                          Activar
                                        </button>
                                      )}
                                      <button
                                        type="button"
                                        className="dashboard-admin-btn danger"
                                        disabled={accionando === `eliminar-prod-${p.id}`}
                                        onClick={() => void eliminarProductoAdmin(p.id, p.nombre)}
                                      >
                                        {accionando === `eliminar-prod-${p.id}` ? 'Eliminando…' : 'Eliminar'}
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </>
                )}
              </div>
              <div className="dashboard-kpi-modal-footer">
                <button
                  type="button"
                  className="dashboard-kpi-modal-cerrar"
                  onClick={() => {
                    setModalProductosVendedor(null);
                    setListaProductosVendedorModal(null);
                    setErrProductosVendedorModal(null);
                  }}
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        )}
        {ubicacionNegocioModal && (
          <div
            className="dashboard-kpi-modal-backdrop"
            role="presentation"
            onClick={() => {
              if (accionando?.startsWith('ubic-')) return;
              setUbicacionNegocioModal(null);
            }}
          >
            <AdminModalEditarUbicacion
              nombre={ubicacionNegocioModal.nombre}
              latitudInicial={ubicacionNegocioModal.latitud}
              longitudInicial={ubicacionNegocioModal.longitud}
              guardando={accionando === `ubic-${ubicacionNegocioModal.tipo}-${ubicacionNegocioModal.id}`}
              onGuardar={(lat, lng) => void guardarUbicacionNegocio(lat, lng)}
              onCerrar={() => {
                if (accionando?.startsWith('ubic-')) return;
                setUbicacionNegocioModal(null);
              }}
            />
          </div>
        )}
        {perfilVendedorModal && (
          <div
            className="dashboard-kpi-modal-backdrop"
            role="presentation"
            onClick={() => {
              if (accionando === `perfil-tienda-${perfilVendedorModal.id}`) return;
              setPerfilVendedorModal(null);
            }}
          >
            <AdminModalEditarPerfilVendedor
              tienda={perfilVendedorModal}
              correoFallback={emailNegocioAdmin(perfilVendedorModal, emailsPorUserId)}
              guardando={accionando === `perfil-tienda-${perfilVendedorModal.id}`}
              onGuardar={(datos) => void guardarPerfilVendedor(datos)}
              onCerrar={() => {
                if (accionando === `perfil-tienda-${perfilVendedorModal.id}`) return;
                setPerfilVendedorModal(null);
              }}
            />
          </div>
        )}
        {userIdPerfilModal && (
          <div
            className="dashboard-kpi-modal-backdrop"
            role="presentation"
            onClick={() => setUserIdPerfilModal(null)}
          >
            <div
              className="dashboard-admin-userid-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="dashboard-userid-perfil-titulo"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="dashboard-kpi-modal-header">
                <h3 id="dashboard-userid-perfil-titulo" className="dashboard-kpi-modal-titulo">
                  User ID — {userIdPerfilModal.nombre}
                </h3>
                <button
                  type="button"
                  className="dashboard-kpi-modal-cerrar"
                  onClick={() => setUserIdPerfilModal(null)}
                >
                  Cerrar
                </button>
              </div>
              <p className="dashboard-admin-userid-completo">{userIdPerfilModal.userId}</p>
            </div>
          </div>
        )}
        {especialidadTallerModal && (
          <div
            className="dashboard-kpi-modal-backdrop"
            role="presentation"
            onClick={() => setEspecialidadTallerModal(null)}
          >
            <div
              className="dashboard-admin-especialidad-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="dashboard-especialidad-taller-titulo"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="dashboard-kpi-modal-header">
                <h3 id="dashboard-especialidad-taller-titulo" className="dashboard-kpi-modal-titulo">
                  Especialidades — {especialidadTallerModal.nombre}
                </h3>
                <button
                  type="button"
                  className="dashboard-kpi-modal-cerrar"
                  onClick={() => setEspecialidadTallerModal(null)}
                >
                  Cerrar
                </button>
              </div>
              <ul className="dashboard-admin-especialidad-lista">
                {especialidadTallerModal.items.map((esp) => (
                  <li key={esp}>{esp}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
        {kpiDetalle && (
          <div
            className="dashboard-kpi-modal-backdrop"
            role="presentation"
            onClick={() => setKpiDetalle(null)}
          >
            <div
              className="dashboard-kpi-modal-panel"
              role="dialog"
              aria-modal="true"
              aria-labelledby="dashboard-kpi-modal-titulo"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="dashboard-kpi-modal-header">
                <h3 id="dashboard-kpi-modal-titulo" className="dashboard-kpi-modal-titulo">
                  {KPI_DETALLE_TITULO[kpiDetalle]}
                </h3>
                <button type="button" className="dashboard-kpi-modal-cerrar" onClick={() => setKpiDetalle(null)}>
                  Cerrar
                </button>
              </div>
              <div className="dashboard-kpi-modal-body">{cuerpoDetalleKpi()}</div>
              <div className="dashboard-kpi-modal-footer">
                {KPI_DETALLE_IR_TAB[kpiDetalle] && (
                  <button
                    type="button"
                    className="dashboard-btn-accion"
                    onClick={() => irATabDesdeKpi(KPI_DETALLE_IR_TAB[kpiDetalle]!, kpiDetalle)}
                  >
                    Ir a «{etiquetaPestañaAdmin(KPI_DETALLE_IR_TAB[kpiDetalle]!)}»
                  </button>
                )}
                <button type="button" className="dashboard-btn-inicio" onClick={() => setKpiDetalle(null)}>
                  Solo cerrar
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <nav className="dashboard-nav-movil" aria-label="Navegación del panel admin">
        <button
          type="button"
          className={`dashboard-nav-movil-item ${tab === 'resumen' ? 'activo' : ''}`}
          onClick={() => setTab('resumen')}
        >
          Inicio
        </button>
        <button
          type="button"
          className={`dashboard-nav-movil-item dashboard-nav-movil-item--mostrador ${tab === 'mostrador' ? 'activo' : ''}`}
          onClick={() => setTab('mostrador')}
          title="Visor de mostrador"
          aria-label="Visor de mostrador"
        >
          Mostrador
        </button>
        <button
          type="button"
          className={`dashboard-nav-movil-item ${tab === 'usuarios' ? 'activo' : ''}`}
          onClick={() => setTab('usuarios')}
        >
          Usuarios
        </button>
        <button
          type="button"
          className={`dashboard-nav-movil-item ${tab === 'productos' ? 'activo' : ''}`}
          onClick={() => setTab('productos')}
        >
          Productos
        </button>
        <button
          type="button"
          className={`dashboard-nav-movil-item ${tab === 'fotos' ? 'activo' : ''}`}
          onClick={() => setTab('fotos')}
        >
          Fotos
        </button>
        <button
          type="button"
          className={`dashboard-nav-movil-item ${tab === 'vendedores' ? 'activo' : ''}`}
          onClick={() => setTab('vendedores')}
        >
          Vendedores
        </button>
        <button
          type="button"
          className={`dashboard-nav-movil-item ${tab === 'inventario_vendedores' ? 'activo' : ''}`}
          onClick={() => setTab('inventario_vendedores')}
        >
          Inventario
        </button>
        <button
          type="button"
          className={`dashboard-nav-movil-item ${tab === 'talleres' ? 'activo' : ''}`}
          onClick={() => setTab('talleres')}
        >
          Talleres
        </button>
        <button
          type="button"
          className={`dashboard-nav-movil-item ${tab === 'gruas' ? 'activo' : ''}`}
          onClick={() => setTab('gruas')}
        >
          Grúas
        </button>
        <button
          type="button"
          className={`dashboard-nav-movil-item ${tab === 'compradores' ? 'activo' : ''}`}
          onClick={() => setTab('compradores')}
        >
          Compradores
        </button>
      </nav>
    </div>
  );
}


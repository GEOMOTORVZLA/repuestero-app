import { useMemo, useState } from 'react';
import * as XLSX from 'xlsx';
import { supabase } from '../supabaseClient';
import { getCiudadesPorEstado } from '../data/ciudadesVenezuela';
import { ESTADOS_VENEZUELA } from '../data/ciudadesVenezuela';
import { ESPECIALIDADES_TALLER, ESPECIALIDADES_TALLER_MOTO } from '../data/registroVenezuela';
import { TIPOS_GRUA, type TipoGruaId } from '../data/tiposGrua';
import {
  leerExcelDirectorio,
  MAX_FILAS_DIRECTORIO,
  plantillaDirectorio,
  type FilaGruaDirectorio,
  type FilaTallerDirectorio,
} from '../utils/directorioTalleresGruas';
import { VERTICAL_AUTO, VERTICAL_MOTO, type VerticalVehiculo } from '../utils/verticalVehiculo';
import './CrearUsuarioAdmin.css';
import './ImportarProductosCSV.css';

type TipoFicha = 'taller' | 'grua';
type Origen = 'manual' | 'archivo';

type RespuestaCarga = { insertados?: number; omitidos?: number; duplicados?: string[] };

export function DirectorioTalleresGruasAdmin({ onImportado }: { onImportado?: () => void }) {
  const [tipo, setTipo] = useState<TipoFicha>('taller');
  const [vertical, setVertical] = useState<VerticalVehiculo>(VERTICAL_AUTO);
  const [nombre, setNombre] = useState('');
  const [especialidades, setEspecialidades] = useState<string[]>([]);
  const [tipos, setTipos] = useState<TipoGruaId[]>([]);
  const [servicio24h, setServicio24h] = useState(false);
  const [auxilioVial, setAuxilioVial] = useState(false);
  const [estado, setEstado] = useState('');
  const [ciudad, setCiudad] = useState('');
  const [direccion, setDireccion] = useState('');
  const [latitud, setLatitud] = useState('');
  const [longitud, setLongitud] = useState('');
  const [telefono, setTelefono] = useState('');
  const [telefono2, setTelefono2] = useState('');
  const [telefono3, setTelefono3] = useState('');
  const [telefono4, setTelefono4] = useState('');
  const [archivoNombre, setArchivoNombre] = useState('');
  const [loteTaller, setLoteTaller] = useState<FilaTallerDirectorio[]>([]);
  const [loteGrua, setLoteGrua] = useState<FilaGruaDirectorio[]>([]);
  const [erroresArchivo, setErroresArchivo] = useState<string[]>([]);
  const [ocupado, setOcupado] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [mensajeError, setMensajeError] = useState(false);
  const [mensajeDonde, setMensajeDonde] = useState<Origen>('manual');

  const ciudades = useMemo(() => (estado ? getCiudadesPorEstado(estado) : []), [estado]);
  const especialidadOpciones = vertical === 'moto' ? ESPECIALIDADES_TALLER_MOTO : ESPECIALIDADES_TALLER;
  const lote = tipo === 'taller' ? loteTaller : loteGrua;

  const limpiarManual = () => {
    setNombre('');
    setEspecialidades([]);
    setTipos([]);
    setServicio24h(false);
    setAuxilioVial(false);
    setEstado('');
    setCiudad('');
    setDireccion('');
    setLatitud('');
    setLongitud('');
    setTelefono('');
    setTelefono2('');
    setTelefono3('');
    setTelefono4('');
  };

  const limpiarArchivo = () => {
    setArchivoNombre('');
    setLoteTaller([]);
    setLoteGrua([]);
    setErroresArchivo([]);
  };

  const alternar = (lista: string[], valor: string, poner: (next: string[]) => void) => {
    poner(lista.includes(valor) ? lista.filter((item) => item !== valor) : [...lista, valor]);
  };

  const publicar = async (filas: FilaTallerDirectorio[] | FilaGruaDirectorio[], origen: Origen) => {
    setOcupado(true);
    setMensaje('');
    setMensajeError(false);
    setMensajeDonde(origen);
    const funcion = tipo === 'taller' ? 'admin_cargar_directorio_talleres' : 'admin_cargar_directorio_gruas';
    const { data, error } = await supabase.rpc(funcion, { p_filas: filas });
    setOcupado(false);
    if (error) {
      setMensajeError(true);
      setMensaje(error.message || 'No se pudo guardar. Si la función no existe, hay que correr el SQL del directorio en Supabase.');
      return;
    }
    const respuesta = (data ?? {}) as RespuestaCarga;
    const insertados = respuesta.insertados ?? 0;
    const omitidos = respuesta.omitidos ?? 0;
    const duplicados = (respuesta.duplicados ?? []).slice(0, 8);
    setMensajeError(false);
    setMensaje(
      `Quedaron ${insertados} en el directorio.${omitidos ? ` ${omitidos} ya estaban y no se repitieron.` : ''}${
        duplicados.length ? ` ${duplicados.join(', ')}.` : ''
      }`
    );
    if (insertados > 0) onImportado?.();
    if (origen === 'manual') limpiarManual();
    else limpiarArchivo();
  };

  const guardarManual = (evento: React.FormEvent) => {
    evento.preventDefault();
    const matriz =
      tipo === 'taller'
        ? [
            ['nombre', 'especialidad', 'vertical', 'estado', 'ciudad', 'direccion', 'latitud', 'longitud', 'telefono', 'telefono_2', 'telefono_3', 'telefono_4'],
            [nombre, especialidades.join('; '), vertical, estado, ciudad, direccion, latitud, longitud, telefono, telefono2, telefono3, telefono4],
          ]
        : [
            ['nombre', 'tipos', 'servicio_24h', 'auxilio_vial', 'estado', 'ciudad', 'direccion', 'latitud', 'longitud', 'telefono', 'telefono_2', 'telefono_3', 'telefono_4'],
            [nombre, tipos.join('; '), servicio24h ? 'si' : 'no', auxilioVial ? 'si' : 'no', estado, ciudad, direccion, latitud, longitud, telefono, telefono2, telefono3, telefono4],
          ];
    const libro = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(libro, XLSX.utils.aoa_to_sheet(matriz), 'Data');
    const buffer = XLSX.write(libro, { type: 'array', bookType: 'xlsx' }) as Uint8Array;
    const leido = tipo === 'taller' ? leerExcelDirectorio(buffer, 'taller') : leerExcelDirectorio(buffer, 'grua');
    if (leido.errores.length || leido.filas.length !== 1) {
      setMensajeDonde('manual');
      setMensajeError(true);
      setMensaje(leido.errores[0] || 'Revisa los datos.');
      return;
    }
    void publicar(leido.filas, 'manual');
  };

  const elegirArchivo = async (archivo: File | null) => {
    limpiarArchivo();
    setMensaje('');
    if (!archivo) return;
    setArchivoNombre(archivo.name);
    const buffer = await archivo.arrayBuffer();
    const leido = tipo === 'taller' ? leerExcelDirectorio(buffer, 'taller') : leerExcelDirectorio(buffer, 'grua');
    setErroresArchivo(leido.errores);
    if (tipo === 'taller') setLoteTaller(leido.filas as FilaTallerDirectorio[]);
    else setLoteGrua(leido.filas as FilaGruaDirectorio[]);
  };

  return (
    <section className="dashboard-seccion">
      <h2 className="dashboard-seccion-titulo">Crear talleres y grúas</h2>
      <p className="dashboard-texto-placeholder">
        Directorio por estado. Cada ficha queda visible en la búsqueda, con su zona y su punto en el mapa. No se crea correo ni clave, y no se cobra.
        El archivo de un estado no pasa de {MAX_FILAS_DIRECTORIO} filas.
      </p>
      <div className="crear-usuario-grid">
        <label>
          Qué vas a crear
          <select
            value={tipo}
            disabled={ocupado}
            onChange={(evento) => {
              setTipo(evento.target.value as TipoFicha);
              setEspecialidades([]);
              setTipos([]);
              limpiarArchivo();
              setMensaje('');
            }}
          >
            <option value="taller">Taller</option>
            <option value="grua">Grúa</option>
          </select>
        </label>
      </div>

      <form onSubmit={guardarManual}>
          <div className="crear-usuario-grid">
            <label>
              Nombre
              <input value={nombre} disabled={ocupado} onChange={(evento) => setNombre(evento.target.value)} required />
            </label>
            {tipo === 'taller' && (
              <label>
                Vertical
                <select
                  value={vertical}
                  disabled={ocupado}
                  onChange={(evento) => {
                    setVertical(evento.target.value as VerticalVehiculo);
                    setEspecialidades([]);
                  }}
                >
                  <option value={VERTICAL_AUTO}>Autos</option>
                  <option value={VERTICAL_MOTO}>Motos</option>
                </select>
              </label>
            )}
            <label>
              Estado
              <select
                value={estado}
                disabled={ocupado}
                required
                onChange={(evento) => {
                  setEstado(evento.target.value);
                  setCiudad('');
                }}
              >
                <option value="">Selecciona</option>
                {ESTADOS_VENEZUELA.map((opcion) => (
                  <option key={opcion} value={opcion}>
                    {opcion}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Ciudad
              <select value={ciudad} disabled={ocupado || !estado} required onChange={(evento) => setCiudad(evento.target.value)}>
                <option value="">Selecciona</option>
                {ciudades.map((opcion) => (
                  <option key={opcion} value={opcion}>
                    {opcion}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Dirección
              <input value={direccion} disabled={ocupado} onChange={(evento) => setDireccion(evento.target.value)} required />
            </label>
            <label>
              Latitud
              <input value={latitud} disabled={ocupado} onChange={(evento) => setLatitud(evento.target.value)} required />
            </label>
            <label>
              Longitud
              <input value={longitud} disabled={ocupado} onChange={(evento) => setLongitud(evento.target.value)} required />
            </label>
            <label>
              Teléfono
              <input value={telefono} disabled={ocupado} onChange={(evento) => setTelefono(evento.target.value)} required />
            </label>
            <label>
              Teléfono 2
              <input value={telefono2} disabled={ocupado} onChange={(evento) => setTelefono2(evento.target.value)} />
            </label>
            <label>
              Teléfono 3
              <input value={telefono3} disabled={ocupado} onChange={(evento) => setTelefono3(evento.target.value)} />
            </label>
            <label>
              Teléfono 4
              <input value={telefono4} disabled={ocupado} onChange={(evento) => setTelefono4(evento.target.value)} />
            </label>
          </div>
          {tipo === 'taller' ? (
            <div className="crear-usuario-ancho">
              <p className="dashboard-texto-placeholder">Especialidad</p>
              {especialidadOpciones.map((opcion) => (
                <label key={opcion} style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '0.4rem' }}>
                  <input
                    type="checkbox"
                    checked={especialidades.includes(opcion)}
                    disabled={ocupado}
                    onChange={() => alternar(especialidades, opcion, setEspecialidades)}
                  />
                  {opcion}
                </label>
              ))}
            </div>
          ) : (
            <div className="crear-usuario-ancho">
              <p className="dashboard-texto-placeholder">Tipo de grúa</p>
              {TIPOS_GRUA.map((opcion) => (
                <label key={opcion.id} style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '0.4rem' }}>
                  <input
                    type="checkbox"
                    checked={tipos.includes(opcion.id)}
                    disabled={ocupado}
                    onChange={() => alternar(tipos, opcion.id, (next) => setTipos(next as TipoGruaId[]))}
                  />
                  {opcion.nombre}
                </label>
              ))}
              <label style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '0.4rem' }}>
                <input type="checkbox" checked={servicio24h} disabled={ocupado} onChange={(evento) => setServicio24h(evento.target.checked)} />
                Servicio 24 horas
              </label>
              <label style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '0.4rem' }}>
                <input type="checkbox" checked={auxilioVial} disabled={ocupado} onChange={(evento) => setAuxilioVial(evento.target.checked)} />
                Auxilio vial
              </label>
            </div>
          )}
          {mensaje && mensajeDonde === 'manual' && (
            <p className={mensajeError ? 'dashboard-admin-error' : 'dashboard-texto-placeholder'}>{mensaje}</p>
          )}
          <button type="submit" className="importar-productos-boton" disabled={ocupado}>
            {ocupado ? 'Guardando…' : 'Crear ficha'}
          </button>
        </form>

        <div className="crear-usuario-archivo">
          <h3 className="dashboard-seccion-titulo">Archivo del estado</h3>
          <p className="dashboard-texto-placeholder">
            {tipo === 'taller'
              ? 'Columnas: nombre, especialidad, vertical, estado, ciudad, direccion, latitud, longitud, telefono. La especialidad se separa con punto y coma y tiene que ser una de la app.'
              : 'Columnas: nombre, tipos, servicio_24h, auxilio_vial, estado, ciudad, direccion, latitud, longitud, telefono. Los tipos se separan con punto y coma: plataforma, tiro_gancho, motos, pesada.'}
          </p>
          <button type="button" className="dashboard-btn-accion" disabled={ocupado} onClick={() => plantillaDirectorio(tipo)}>
            Descargar plantilla
          </button>
          <label>
            Archivo del estado
            <input
              type="file"
              accept=".xlsx,.xls"
              disabled={ocupado}
              onChange={(evento) => void elegirArchivo(evento.target.files?.[0] ?? null)}
            />
          </label>
          {archivoNombre && (
            <p className="dashboard-texto-placeholder">
              {archivoNombre}: {lote.length} listas para subir{erroresArchivo.length ? `, ${erroresArchivo.length} con error` : ''}.
            </p>
          )}
          {erroresArchivo.length > 0 && (
            <ul>
              {erroresArchivo.slice(0, 12).map((error) => (
                <li key={error}>{error}</li>
              ))}
            </ul>
          )}
          {mensaje && mensajeDonde === 'archivo' && (
            <p className={mensajeError ? 'dashboard-admin-error' : 'dashboard-texto-placeholder'}>{mensaje}</p>
          )}
          <button
            type="button"
            className="importar-productos-boton"
            disabled={ocupado || lote.length === 0 || erroresArchivo.length > 0}
            onClick={() => void publicar(lote, 'archivo')}
          >
            {ocupado ? 'Subiendo…' : 'Subir lote'}
          </button>
        </div>
    </section>
  );
}

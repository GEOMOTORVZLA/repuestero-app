import * as XLSX from 'xlsx';
import { ESTADOS_VENEZUELA, getCiudadesPorEstado } from '../data/ciudadesVenezuela';
import { ESPECIALIDADES_TALLER, ESPECIALIDADES_TALLER_MOTO } from '../data/registroVenezuela';
import { TIPOS_GRUA, type TipoGruaId } from '../data/tiposGrua';
import { VERTICAL_AUTO, VERTICAL_MOTO, type VerticalVehiculo } from './verticalVehiculo';

export const MAX_FILAS_DIRECTORIO = 1000;

export const COLUMNAS_TALLER = [
  'nombre',
  'especialidad',
  'vertical',
  'estado',
  'ciudad',
  'direccion',
  'latitud',
  'longitud',
  'telefono',
  'telefono_2',
  'telefono_3',
  'telefono_4',
] as const;

export const COLUMNAS_GRUA = [
  'nombre',
  'tipos',
  'servicio_24h',
  'auxilio_vial',
  'estado',
  'ciudad',
  'direccion',
  'latitud',
  'longitud',
  'telefono',
  'telefono_2',
  'telefono_3',
  'telefono_4',
] as const;

export type FilaTallerDirectorio = {
  nombre: string;
  nombre_comercial: string;
  especialidad: string[];
  vertical: VerticalVehiculo;
  estado: string;
  ciudad: string;
  direccion: string;
  latitud: number;
  longitud: number;
  telefono: string;
  telefono_2: string | null;
  telefono_3: string | null;
  telefono_4: string | null;
};

export type FilaGruaDirectorio = {
  nombre: string;
  nombre_comercial: string;
  tipos: TipoGruaId[];
  servicio_24h: boolean;
  auxilio_vial: boolean;
  estado: string;
  ciudad: string;
  direccion: string;
  latitud: number;
  longitud: number;
  telefono: string;
  telefono_2: string | null;
  telefono_3: string | null;
  telefono_4: string | null;
};

export type ResultadoLectura<T> = { filas: T[]; errores: string[] };

function plano(valor: string): string {
  return valor
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function textoCelda(valor: unknown): string {
  if (valor == null) return '';
  if (typeof valor === 'number' && Number.isFinite(valor)) {
    if (Number.isInteger(valor)) return String(valor);
    return String(Math.round(valor * 1000000) / 1000000);
  }
  if (typeof valor === 'string') return valor.trim();
  return '';
}

function encabezados(fila: unknown[]): Map<string, number> {
  const mapa = new Map<string, number>();
  fila.forEach((celda, indice) => {
    const clave = plano(textoCelda(celda)).replace(/\s+/g, '_');
    if (clave) mapa.set(clave, indice);
  });
  return mapa;
}

function leer(fila: unknown[], mapa: Map<string, number>, columna: string): string {
  const indice = mapa.get(columna);
  if (indice == null) return '';
  return textoCelda(fila[indice]);
}

function telefono(raw: string): string | null {
  const digitos = raw.replace(/\D/g, '');
  if (!digitos) return null;
  if (digitos.length < 10 || digitos.length > 11) return null;
  return digitos;
}

function siNo(raw: string): boolean {
  const v = plano(raw);
  return v === 'si' || v === 'sí' || v === '1' || v === 'true' || v === 'x' || v === 'yes';
}

function estadoCanonico(raw: string): string | null {
  const buscado = plano(raw);
  return ESTADOS_VENEZUELA.find((estado) => plano(estado) === buscado) ?? null;
}

function ciudadCanonica(estado: string, raw: string): string | null {
  const buscado = plano(raw);
  return getCiudadesPorEstado(estado).find((ciudad) => plano(ciudad) === buscado) ?? null;
}

function coordenada(raw: string, minimo: number, maximo: number): number | null {
  const numero = Number(raw.replace(',', '.'));
  if (!Number.isFinite(numero) || numero < minimo || numero > maximo) return null;
  return numero;
}

function puntoVenezuela(latitud: number, longitud: number): boolean {
  return latitud >= 0.5 && latitud <= 16 && longitud >= -73.5 && longitud <= -59.5;
}

function claveFila(nombre: string, estado: string, tel: string): string {
  return `${plano(nombre)}|${plano(estado)}|${tel}`;
}

export function plantillaDirectorio(tipo: 'taller' | 'grua'): void {
  const columnas = tipo === 'taller' ? [...COLUMNAS_TALLER] : [...COLUMNAS_GRUA];
  const ejemplo =
    tipo === 'taller'
      ? [
          'Taller El Ejemplo',
          'Mecánica Ligera; Frenos',
          'auto',
          'Distrito Capital',
          'Caracas',
          'Av. Ejemplo, Caracas',
          '10.4806',
          '-66.9036',
          '02125550100',
          '',
          '',
          '',
        ]
      : [
          'Grúa El Ejemplo',
          'plataforma',
          'si',
          'si',
          'Distrito Capital',
          'Caracas',
          'Av. Ejemplo, Caracas',
          '10.4806',
          '-66.9036',
          '04145550100',
          '',
          '',
          '',
        ];
  const libro = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(libro, XLSX.utils.aoa_to_sheet([columnas, ejemplo]), 'Data');
  XLSX.writeFile(libro, tipo === 'taller' ? 'plantilla-talleres.xlsx' : 'plantilla-gruas.xlsx');
}

export function leerExcelDirectorio(
  buffer: ArrayBuffer | Uint8Array,
  tipo: 'taller'
): ResultadoLectura<FilaTallerDirectorio>;
export function leerExcelDirectorio(
  buffer: ArrayBuffer | Uint8Array,
  tipo: 'grua'
): ResultadoLectura<FilaGruaDirectorio>;
export function leerExcelDirectorio(
  buffer: ArrayBuffer | Uint8Array,
  tipo: 'taller' | 'grua'
): ResultadoLectura<FilaTallerDirectorio | FilaGruaDirectorio> {
  const libro = XLSX.read(buffer, { type: 'array' });
  const hoja = libro.SheetNames[0];
  if (!hoja) return { filas: [], errores: ['El archivo no tiene hojas.'] };
  const matriz = XLSX.utils.sheet_to_json<unknown[]>(libro.Sheets[hoja], { header: 1, defval: '' });
  if (matriz.length < 2) return { filas: [], errores: ['El archivo no tiene filas.'] };
  const mapa = encabezados(matriz[0] ?? []);
  const requeridas = tipo === 'taller' ? ['nombre', 'especialidad', 'estado', 'ciudad', 'direccion', 'latitud', 'longitud', 'telefono'] : ['nombre', 'tipos', 'estado', 'ciudad', 'direccion', 'latitud', 'longitud', 'telefono'];
  const faltan = requeridas.filter((columna) => !mapa.has(columna));
  if (faltan.length) return { filas: [], errores: [`Faltan columnas: ${faltan.join(', ')}.`] };

  const filas: Array<FilaTallerDirectorio | FilaGruaDirectorio> = [];
  const errores: string[] = [];
  const vistas = new Set<string>();
  let conDatos = 0;

  for (let i = 1; i < matriz.length; i += 1) {
    const cruda = matriz[i] ?? [];
    if (!cruda.some((celda) => textoCelda(celda) !== '')) continue;
    conDatos += 1;
    if (conDatos > MAX_FILAS_DIRECTORIO) {
      errores.push(`Hay más de ${MAX_FILAS_DIRECTORIO} filas. Parte el estado en lotes de ${MAX_FILAS_DIRECTORIO}.`);
      break;
    }
    const fila = tipo === 'taller' ? leerTaller(cruda, mapa, i + 1) : leerGrua(cruda, mapa, i + 1);
    if ('error' in fila) {
      errores.push(fila.error);
      continue;
    }
    const clave = claveFila(fila.fila.nombre, fila.fila.estado, fila.fila.telefono);
    if (vistas.has(clave)) {
      errores.push(`Fila ${i + 1}: está repetida en el archivo (${fila.fila.nombre}).`);
      continue;
    }
    vistas.add(clave);
    filas.push(fila.fila);
  }

  if (conDatos === 0) errores.push('El archivo no tiene filas.');
  return { filas, errores };
}

function leerTaller(
  cruda: unknown[],
  mapa: Map<string, number>,
  numero: number
): { fila: FilaTallerDirectorio } | { error: string } {
  const nombre = leer(cruda, mapa, 'nombre');
  if (!nombre) return { error: `Fila ${numero}: falta el nombre.` };
  const verticalRaw = plano(leer(cruda, mapa, 'vertical'));
  const vertical: VerticalVehiculo = verticalRaw === 'moto' ? VERTICAL_MOTO : VERTICAL_AUTO;
  if (verticalRaw && verticalRaw !== 'auto' && verticalRaw !== 'moto') {
    return { error: `Fila ${numero}: vertical debe ser auto o moto.` };
  }
  const catalogo = vertical === 'moto' ? ESPECIALIDADES_TALLER_MOTO : ESPECIALIDADES_TALLER;
  const especialidad = leer(cruda, mapa, 'especialidad')
    .split(/[;,]/)
    .map((parte) => parte.trim())
    .filter(Boolean)
    .map((parte) => catalogo.find((opcion) => plano(opcion) === plano(parte)) ?? '');
  if (especialidad.length === 0 || especialidad.some((parte) => !parte)) {
    return { error: `Fila ${numero}: la especialidad no coincide con las de la app.` };
  }
  const ubicacion = leerUbicacion(cruda, mapa, numero);
  if ('error' in ubicacion) return ubicacion;
  const tels = leerTelefonos(cruda, mapa, numero);
  if ('error' in tels) return tels;
  return {
    fila: {
      nombre,
      nombre_comercial: nombre,
      especialidad: [...new Set(especialidad)],
      vertical,
      ...ubicacion.ubicacion,
      ...tels.telefonos,
    },
  };
}

function leerGrua(
  cruda: unknown[],
  mapa: Map<string, number>,
  numero: number
): { fila: FilaGruaDirectorio } | { error: string } {
  const nombre = leer(cruda, mapa, 'nombre');
  if (!nombre) return { error: `Fila ${numero}: falta el nombre.` };
  const tipos = leer(cruda, mapa, 'tipos')
    .split(/[;,]/)
    .map((parte) => parte.trim())
    .filter(Boolean)
    .map((parte) => {
      const buscado = plano(parte);
      return TIPOS_GRUA.find((opcion) => opcion.id === buscado || plano(opcion.nombre) === buscado)?.id ?? '';
    });
  if (tipos.length === 0 || tipos.some((parte) => !parte)) {
    return { error: `Fila ${numero}: el tipo de grúa no coincide (plataforma, tiro_gancho, motos, pesada).` };
  }
  const ubicacion = leerUbicacion(cruda, mapa, numero);
  if ('error' in ubicacion) return ubicacion;
  const tels = leerTelefonos(cruda, mapa, numero);
  if ('error' in tels) return tels;
  return {
    fila: {
      nombre,
      nombre_comercial: nombre,
      tipos: [...new Set(tipos)] as TipoGruaId[],
      servicio_24h: siNo(leer(cruda, mapa, 'servicio_24h')),
      auxilio_vial: siNo(leer(cruda, mapa, 'auxilio_vial')),
      ...ubicacion.ubicacion,
      ...tels.telefonos,
    },
  };
}

function leerUbicacion(
  cruda: unknown[],
  mapa: Map<string, number>,
  numero: number
): { error: string } | { ubicacion: { estado: string; ciudad: string; direccion: string; latitud: number; longitud: number } } {
  const estado = estadoCanonico(leer(cruda, mapa, 'estado'));
  if (!estado) return { error: `Fila ${numero}: el estado no coincide con la lista de Venezuela.` };
  const ciudad = ciudadCanonica(estado, leer(cruda, mapa, 'ciudad'));
  if (!ciudad) return { error: `Fila ${numero}: la ciudad no está en ${estado}.` };
  const direccion = leer(cruda, mapa, 'direccion');
  if (!direccion) return { error: `Fila ${numero}: falta la dirección.` };
  const latitud = coordenada(leer(cruda, mapa, 'latitud'), -90, 90);
  const longitud = coordenada(leer(cruda, mapa, 'longitud'), -180, 180);
  if (latitud == null || longitud == null || !puntoVenezuela(latitud, longitud)) {
    return { error: `Fila ${numero}: la latitud o la longitud no cae en Venezuela.` };
  }
  return { ubicacion: { estado, ciudad, direccion, latitud, longitud } };
}

function leerTelefonos(
  cruda: unknown[],
  mapa: Map<string, number>,
  numero: number
): { error: string } | { telefonos: { telefono: string; telefono_2: string | null; telefono_3: string | null; telefono_4: string | null } } {
  const principal = telefono(leer(cruda, mapa, 'telefono'));
  if (!principal) return { error: `Fila ${numero}: el teléfono debe tener 10 u 11 dígitos.` };
  const extras = (['telefono_2', 'telefono_3', 'telefono_4'] as const).map((columna) => {
    const raw = leer(cruda, mapa, columna);
    if (!raw) return null;
    return telefono(raw);
  });
  if (extras.some((valor, indice) => valor == null && leer(cruda, mapa, `telefono_${indice + 2}`))) {
    return { error: `Fila ${numero}: un teléfono adicional no tiene 10 u 11 dígitos.` };
  }
  return {
    telefonos: {
      telefono: principal,
      telefono_2: extras[0],
      telefono_3: extras[1],
      telefono_4: extras[2],
    },
  };
}

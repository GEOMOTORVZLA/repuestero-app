/**
 * Empaqueta para la maqueta los utils de producción que usa la carga Apify del admin
 * (maqueta/apifyUtils.js → window.GeomotorApifyUtils) y copia SheetJS a maqueta/vendor.
 * Uso: node scripts/gen-apify-maqueta.mjs
 */
import { copyFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const utils = join(raiz, 'src', 'utils');
const maqueta = join(raiz, 'maqueta');

const entrada = `
export {
  MAX_FILAS_APIFY,
  adaptarFilasApify,
  columnasExcelApify,
  filasApifyParaExcel,
  leerFilasExcelApify,
} from './adaptarExcelApify';
export {
  categoriaRespaldoImportacion,
  clasificarCategoriaPorNombre,
  resumenClasificacionImportacion,
} from './clasificarCategoriaProducto';
export { resolverCodigosRepetidos } from './codigosImportacionDuplicados';
export { pathStorageDesdeUrlPublicaProducto, pathStorageMiniaturaDesdePath } from './imagenProducto';
export { LIMITE_DESCRIPCION_PRODUCTO } from './limiteDescripcionProducto';
export { normalizarMonedaImport } from './monedaProducto';
export { parsePrecioProducto } from './precioProducto';
export { urlsFotosProducto } from './productoImagenesExtra';
export { permitirAccionCliente } from './rateLimitCliente';
export { parseStockActualInput, patchDesdeStockActual } from './stockActualInventario';
export { RIF_VITRINA_AUTO, RIF_VITRINA_MOTO, esTiendaVitrina, rifVitrina } from './vitrinaVisita';
`;

/** En la maqueta SheetJS llega como window.XLSX (maqueta/vendor/xlsx.full.min.js). */
const xlsxGlobal = {
  name: 'xlsx-global',
  setup(b) {
    b.onResolve({ filter: /^xlsx$/ }, () => ({ path: 'xlsx', namespace: 'xlsx-global' }));
    b.onLoad({ filter: /.*/, namespace: 'xlsx-global' }, () => ({
      loader: 'js',
      contents: `
        function hoja() {
          if (!window.XLSX) throw new Error('Falta cargar vendor/xlsx.full.min.js');
          return window.XLSX;
        }
        export function read(datos, opciones) { return hoja().read(datos, opciones); }
        export const utils = {
          sheet_to_json: (h, o) => hoja().utils.sheet_to_json(h, o),
          aoa_to_sheet: (f, o) => hoja().utils.aoa_to_sheet(f, o),
          book_new: () => hoja().utils.book_new(),
          book_append_sheet: (l, h, n) => hoja().utils.book_append_sheet(l, h, n),
        };
        export function writeFile(libro, nombre, opciones) { return hoja().writeFile(libro, nombre, opciones); }
      `,
    }));
  },
};

await build({
  stdin: { contents: entrada, resolveDir: utils, loader: 'ts', sourcefile: 'apify-maqueta.ts' },
  bundle: true,
  format: 'iife',
  globalName: 'GeomotorApifyUtils',
  target: 'es2019',
  charset: 'utf8',
  legalComments: 'none',
  define: { 'import.meta.env': '{}' },
  outfile: join(maqueta, 'apifyUtils.js'),
  banner: {
    js: '/* Generado por scripts/gen-apify-maqueta.mjs desde src/utils. No editar a mano. */',
  },
  plugins: [xlsxGlobal],
});

mkdirSync(join(maqueta, 'vendor'), { recursive: true });
copyFileSync(
  join(raiz, 'node_modules', 'xlsx', 'dist', 'xlsx.full.min.js'),
  join(maqueta, 'vendor', 'xlsx.full.min.js')
);

console.log('Listo: maqueta/apifyUtils.js y maqueta/vendor/xlsx.full.min.js');

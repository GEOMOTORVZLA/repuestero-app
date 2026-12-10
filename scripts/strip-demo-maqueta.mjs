import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const file = path.join(root, 'maqueta', 'index.html');
let h = fs.readFileSync(file, 'utf8');

const reps = [
  ['taller.losruices@ejemplo.com', ''],
  ['gruas.chacao@ejemplo.com', ''],
  ['admin@geomotor.app', '—'],
  ['<p class="kicker">Ejemplo visual</p>', '<p class="kicker">Tu cuenta</p>'],
  ['En la maqueta los datos del taller no se guardan.', 'Los cambios se guardan en tu cuenta cuando el panel de taller esté conectado.'],
  ['En la maqueta los datos de la grúa no se guardan.', 'Los cambios se guardan en tu cuenta cuando el panel de grúa esté conectado.'],
  ['En la maqueta la contraseña no cambia.', 'Usa Recuperar contraseña si necesitas cambiarla ahora.'],
  ['Catálogo de ejemplo de este vendedor. En la app salen sus productos publicados.', 'Productos publicados por este vendedor.'],
  ['En la app este listado sale del directorio real filtrado por la especialidad o el tipo elegido.', 'Listado del directorio filtrado por la especialidad o el tipo elegido.'],
  ['Ejemplo con tu punto en Los Dos Caminos. En la app el mapa usa tu GPS.', 'Activa tu ubicación para ver los más cercanos en el mapa.'],
  ['Membresía vigente. El taller se ve en la búsqueda por estado.', 'Cargando datos de tu taller…'],
  ['Membresía vigente. La grúa se ve cuando buscan auxilio en tu estado.', 'Cargando datos de tu grúa…'],
];

const valueClears = [
  ['value="Mecánica Los Ruices"', 'placeholder="Nombre comercial"'],
  ['value="Mecánica Los Ruices, C.A."', 'placeholder="Razón social"'],
  ['value="J-40111222-3"', 'placeholder="J-00000000-0"'],
  ['value="0414-5552011"', 'placeholder="0414-0000000"'],
  ['value="Los Ruices, Caracas"', 'placeholder="Calle, urbanización, referencia"'],
  ['value="10.4912"', 'placeholder="10.480000"'],
  ['value="-66.8210"', 'placeholder="-66.900000"'],
  ['value="Gancho Chacao, C.A."', 'placeholder="Razón social"'],
  ['value="Gancho Chacao"', 'placeholder="Nombre comercial"'],
  ['value="J-30999888-1"', 'placeholder="J-00000000-0"'],
  ['value="0424-3001122"', 'placeholder="0424-0000000"'],
  ['value="10.4961"', 'placeholder="10.480000"'],
  ['value="-66.8536"', 'placeholder="-66.900000"'],
];

for (const [a, b] of reps) {
  if (!h.includes(a)) console.log('MISS:', a.slice(0, 70));
  else {
    h = h.split(a).join(b);
    console.log('OK:', a.slice(0, 60));
  }
}
for (const [a, b] of valueClears) {
  if (!h.includes(a)) console.log('MISS val:', a);
  else {
    h = h.split(a).join(b);
    console.log('OK val:', a);
  }
}

h = h.replace(
  /<textarea rows="3">Mecánica ligera, frenos y suspensión\. Atención de lunes a sábado\.<\/textarea>/,
  '<textarea rows="3" placeholder="Especialidades, horarios, zona de atención…"></textarea>'
);
h = h.replace(
  /<textarea rows="3">Auxilio vial 24 horas en Caracas y Miranda\. Plataforma y gancho\.<\/textarea>/,
  '<textarea rows="3" placeholder="Cobertura, horarios, tipos de servicio…"></textarea>'
);

h = h.replaceAll('>Repuestos El Pinar<', '>—<');
h = h.replaceAll('>J-123456789<', '>—<');
h = h.replaceAll('>Los Dos Caminos, Caracas<', '>—<');
h = h.replaceAll('>Disco de freno delantero ventilado<', '>—<');
h = h.replaceAll('>Disco ventilado, lado derecho. Confirma el año por WhatsApp.<', '>—<');
h = h.replaceAll('>Ubicación · a 1,2 km<', '>Ubicación<');
h = h.replaceAll('<p class="panel-correo"></p>', '<p class="panel-correo">—</p>');

h = h.replace(
  /<ol class="cerca-lista" data-cerca="talleres">[\s\S]*?<\/ol>/,
  '<ol class="cerca-lista" data-cerca="talleres">\n            <li class="cerca-vacio"><span>Activa tu ubicación para ver los talleres más cercanos.</span></li>\n          </ol>'
);
h = h.replace(
  /<ol class="cerca-lista" data-cerca="gruas">[\s\S]*?<\/ol>/,
  '<ol class="cerca-lista" data-cerca="gruas">\n            <li class="cerca-vacio"><span>Activa tu ubicación para ver las grúas más cercanas.</span></li>\n          </ol>'
);

h = h.replace(
  '<p class="flotante-titulo">Cerca de ti · Los Dos Caminos</p>\n              <ul>\n                <li><i></i><span>Repuestos El Pinar</span><b>1,2 km</b></li>\n                <li><i></i><span>Frenos del Este</span><b>2,8 km</b></li>\n                <li><i></i><span>AutoPartes California</span><b>4,1 km</b></li>\n              </ul>',
  '<p class="flotante-titulo">Cerca de ti</p>\n              <ul>\n                <li><i></i><span>Tienda cercana</span><b>1,2 km</b></li>\n                <li><i></i><span>Otra tienda</span><b>2,8 km</b></li>\n                <li><i></i><span>Más opciones</span><b>4,1 km</b></li>\n              </ul>'
);
h = h.replace('WhatsApp · Repuestos El Pinar', 'WhatsApp · Tienda cercana');

fs.writeFileSync(file, h);
console.log('Wrote', file);

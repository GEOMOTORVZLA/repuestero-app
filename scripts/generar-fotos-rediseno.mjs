import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const salida = path.resolve('public/rediseno');

const fotos = [
  ['carros-filtros', 'https://images.pexels.com/photos/41253514/pexels-photo-41253514.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['carros-frenos', 'https://images.pexels.com/photos/3642618/pexels-photo-3642618.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['carros-baterias', 'https://images.pexels.com/photos/37177070/pexels-photo-37177070.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['carros-cauchos', 'https://images.pexels.com/photos/33141917/pexels-photo-33141917.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['carros-amortiguadores', 'https://images.pexels.com/photos/34357291/pexels-photo-34357291.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['carros-correas', 'https://images.pexels.com/photos/5121549/pexels-photo-5121549.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['carros-bujias', 'https://images.pexels.com/photos/36086528/pexels-photo-36086528.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['carros-aceites', 'https://images.pexels.com/photos/37509621/pexels-photo-37509621.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['carros-luces', 'https://images.pexels.com/photos/12402123/pexels-photo-12402123.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['carros-embrague', 'https://images.pexels.com/photos/28721763/pexels-photo-28721763.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['carros-aire', 'https://images.pexels.com/photos/10508830/pexels-photo-10508830.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['carros-tren', 'https://images.pexels.com/photos/34277924/pexels-photo-34277924.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['carros-autosonido', 'https://images.pexels.com/photos/8305336/pexels-photo-8305336.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['carros-accesorios', 'https://images.pexels.com/photos/11291690/pexels-photo-11291690.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['carros-carroceria', 'https://images.pexels.com/photos/30250199/pexels-photo-30250199.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['carros-motores', 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=1200&q=80'],
  ['carros-diesel', 'https://images.pexels.com/photos/14484392/pexels-photo-14484392.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['motos-frenos', 'https://images.pexels.com/photos/37811591/pexels-photo-37811591.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['motos-transmision', 'https://images.pexels.com/photos/37802925/pexels-photo-37802925.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['motos-motor', 'https://images.pexels.com/photos/37609825/pexels-photo-37609825.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['motos-cauchos', 'https://images.pexels.com/photos/29740729/pexels-photo-29740729.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['motos-iluminacion', 'https://images.pexels.com/photos/14282727/pexels-photo-14282727.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['motos-manubrios', 'https://images.pexels.com/photos/2116475/pexels-photo-2116475.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['motos-asientos', 'https://images.pexels.com/photos/13965660/pexels-photo-13965660.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['motos-maletas', 'https://images.pexels.com/photos/30735059/pexels-photo-30735059.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['motos-cascos', 'https://images.pexels.com/photos/29713605/pexels-photo-29713605.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['motos-alarmas', 'https://images.pexels.com/photos/277574/pexels-photo-277574.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['motos-amortiguadores', 'https://images.pexels.com/photos/33516385/pexels-photo-33516385.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['motos-bastones', 'https://images.pexels.com/photos/5111329/pexels-photo-5111329.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['motos-accesorios', 'https://images.pexels.com/photos/18394527/pexels-photo-18394527.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['talleres-personalizacion', 'https://images.pexels.com/photos/3802510/pexels-photo-3802510.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['talleres-camiones', 'https://images.pexels.com/photos/6720506/pexels-photo-6720506.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['talleres-lavado', 'https://images.pexels.com/photos/372810/pexels-photo-372810.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['talleres-computadoras', 'https://images.pexels.com/photos/6870326/pexels-photo-6870326.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['talleres-llaves', 'https://images.pexels.com/photos/12271948/pexels-photo-12271948.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['talleres-chasis', 'https://images.pexels.com/photos/4489749/pexels-photo-4489749.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['talleres-vidrios', 'https://images.pexels.com/photos/4116230/pexels-photo-4116230.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['gruas-plataforma', 'https://images.pexels.com/photos/40273534/pexels-photo-40273534.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['gruas-gancho', 'https://commons.wikimedia.org/wiki/Special:FilePath/Crash%20Towing%20%26%20Recovery%20International%20Workstar%20heavy%20duty%20tow%20truck%20(19366713269).jpg?width=1200'],
  ['gruas-motos', 'https://images.pexels.com/photos/5023574/pexels-photo-5023574.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  ['gruas-pesada', 'https://commons.wikimedia.org/wiki/Special:FilePath/Heavy_Boom_Truck.jpg?width=1200'],
];

await mkdir(salida, { recursive: true });

async function bajar(url) {
  const respuesta = await fetch(url, {
    redirect: 'follow',
    headers: { 'User-Agent': 'GeomotorFoto/1.0 (local asset build)' },
  });
  if (!respuesta.ok) throw new Error(`${respuesta.status} ${url}`);
  return Buffer.from(await respuesta.arrayBuffer());
}

for (const [id, url] of fotos) {
  process.stdout.write(`${id}... `);
  const original = await bajar(url);
  const base = sharp(original, { failOn: 'none' }).rotate();
  await writeFile(
    path.join(salida, `${id}-960.webp`),
    await base.clone().resize({ width: 960, withoutEnlargement: true }).webp({ quality: 72 }).toBuffer()
  );
  await writeFile(
    path.join(salida, `${id}-480.webp`),
    await base.clone().resize({ width: 480, withoutEnlargement: true }).webp({ quality: 70 }).toBuffer()
  );
  process.stdout.write('ok\n');
}

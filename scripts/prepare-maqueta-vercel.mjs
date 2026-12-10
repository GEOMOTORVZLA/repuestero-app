// Prepara maqueta/ para deploy estatico en Vercel (env + assets publicos).
// Uso: node scripts/prepare-maqueta-vercel.mjs  |  buildCommand de vercel.json
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const maqueta = path.join(root, 'maqueta');
const publicDir = path.join(root, 'public');

function run(cmd, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, {
      cwd: root,
      env: process.env,
      stdio: 'inherit',
      shell: true,
    });
    child.on('exit', (code) => {
      if (code === 0) resolve();
      else reject(new Error(cmd + ' ' + args.join(' ') + ' -> codigo ' + code));
    });
  });
}

function copiarSiExiste(origen, destino) {
  if (!fs.existsSync(origen)) return false;
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  fs.copyFileSync(origen, destino);
  return true;
}

function copiarDir(origen, destino) {
  if (!fs.existsSync(origen)) return;
  fs.mkdirSync(destino, { recursive: true });
  for (const nombre of fs.readdirSync(origen)) {
    const from = path.join(origen, nombre);
    const to = path.join(destino, nombre);
    if (fs.statSync(from).isDirectory()) copiarDir(from, to);
    else fs.copyFileSync(from, to);
  }
}

console.log('Generando maqueta/env.local.js...');
await run('node', ['scripts/gen-maqueta-env.mjs']);

const logoSrc = path.join(publicDir, 'logo-geomotor.png');
if (copiarSiExiste(logoSrc, path.join(maqueta, 'logo-geomotor.png'))) {
  console.log('Logo copiado a maqueta/');
}

copiarDir(path.join(publicDir, '.well-known'), path.join(maqueta, '.well-known'));
console.log('Copiado .well-known a maqueta/');

for (const archivo of ['robots.txt', 'favicon.ico', 'favicon.png']) {
  if (copiarSiExiste(path.join(publicDir, archivo), path.join(maqueta, archivo))) {
    console.log('Copiado', archivo);
  }
}

const indexPath = path.join(maqueta, 'index.html');
if (!fs.existsSync(indexPath)) {
  console.error('Falta maqueta/index.html');
  process.exit(1);
}

console.log('Maqueta lista para Vercel (outputDirectory=maqueta)');
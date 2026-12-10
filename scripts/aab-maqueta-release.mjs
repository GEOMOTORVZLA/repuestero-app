// AAB de release para Play Store empaquetando maqueta/ (no el build React).
// Requiere android/keystore.properties + .jks y .env (Supabase).
// Uso: npm run android:bundle:maqueta
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const logoSrc = path.join(root, 'public', 'logo-geomotor.png');
const logoDst = path.join(root, 'maqueta', 'logo-geomotor.png');
const envLocal = path.join(root, 'maqueta', 'env.local.js');
const keystoreProps = path.join(root, 'android', 'keystore.properties');
const keyProps = path.join(root, 'android', 'key.properties');

function run(cmd, args, opts = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, {
      cwd: opts.cwd || root,
      env: { ...process.env, ...(opts.env || {}) },
      stdio: 'inherit',
      shell: true,
    });
    child.on('exit', (code) => {
      if (code === 0) resolve();
      else reject(new Error(cmd + ' ' + args.join(' ') + ' -> codigo ' + code));
    });
  });
}

if (!fs.existsSync(keystoreProps) && !fs.existsSync(keyProps)) {
  console.error('Falta android/keystore.properties (o key.properties) para firmar el release.');
  process.exit(1);
}

console.log('Generando maqueta/env.local.js desde .env...');
await run('node', ['scripts/gen-maqueta-env.mjs']);

if (!fs.existsSync(envLocal)) {
  console.error('No se genero maqueta/env.local.js');
  process.exit(1);
}

if (fs.existsSync(logoSrc)) {
  fs.copyFileSync(logoSrc, logoDst);
  console.log('Logo copiado a maqueta/logo-geomotor.png');
}

console.log('Sync Capacitor webDir=maqueta (appName=Geomotor)...');
await run('npx', ['cap', 'sync', 'android'], {
  env: { CAP_WEB_DIR: 'maqueta', CAP_APP_NAME: 'Geomotor' },
});

console.log('Compilando bundleRelease...');
await run('gradlew.bat', ['bundleRelease'], { cwd: path.join(root, 'android') });

const aab = path.join(
  root,
  'android',
  'app',
  'build',
  'outputs',
  'bundle',
  'release',
  'app-release.aab'
);
console.log('');
if (fs.existsSync(aab)) {
  console.log('AAB de release (maqueta) listo:');
  console.log(aab);
} else {
  console.error('No se encontro el AAB en', aab);
  process.exit(1);
}
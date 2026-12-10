// Genera APK debug empaquetando maqueta/ (no el build React).
// Uso: npm run android:apk:maqueta
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const logoSrc = path.join(root, 'public', 'logo-geomotor.png');
const logoDst = path.join(root, 'maqueta', 'logo-geomotor.png');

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

if (fs.existsSync(logoSrc)) {
  fs.copyFileSync(logoSrc, logoDst);
  console.log('Logo copiado a maqueta/logo-geomotor.png');
}

console.log('Sync Capacitor con webDir=maqueta...');
await run('npx', ['cap', 'sync', 'android'], { env: { CAP_WEB_DIR: 'maqueta' } });

console.log('Compilando assembleDebug...');
await run('gradlew.bat', ['assembleDebug'], { cwd: path.join(root, 'android') });

const apk = path.join(root, 'android', 'app', 'build', 'outputs', 'apk', 'debug', 'app-debug.apk');
console.log('');
console.log('APK de la maqueta lista:');
console.log(apk);
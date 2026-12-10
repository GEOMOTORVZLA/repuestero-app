/**
 * Genera maqueta/env.local.js desde .env (no se versiona: *.local).
 * Uso: node scripts/gen-maqueta-env.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const envPath = resolve(root, '.env');
const outPath = resolve(root, 'maqueta', 'env.local.js');

function leerEnv(texto) {
  const out = {};
  for (const linea of texto.split(/\r?\n/)) {
    const t = linea.trim();
    if (!t || t.startsWith('#')) continue;
    const i = t.indexOf('=');
    if (i < 0) continue;
    const k = t.slice(0, i).trim();
    let v = t.slice(i + 1).trim();
    if (
      (v.startsWith('"') && v.endsWith('"')) ||
      (v.startsWith("'") && v.endsWith("'"))
    ) {
      v = v.slice(1, -1);
    }
    out[k] = v;
  }
  return out;
}

let env = {};
try {
  env = leerEnv(readFileSync(envPath, 'utf8'));
} catch {
  // En Vercel no hay .env: se usan variables del entorno del proyecto.
}

const url = env.VITE_SUPABASE_URL || process.env.VITE_SUPABASE_URL || '';
const anonKey = env.VITE_SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || '';

if (!url || !anonKey) {
  console.error(
    'Faltan VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY (.env local o env de Vercel).'
  );
  process.exit(1);
}

const js =
  '/* Generado por scripts/gen-maqueta-env.mjs — no editar a mano ni versionar */\n' +
  'window.GEOMOTOR_SUPABASE = {\n' +
  '  url: ' + JSON.stringify(url) + ',\n' +
  '  anonKey: ' + JSON.stringify(anonKey) + ',\n' +
  '};\n';

writeFileSync(outPath, js, 'utf8');
console.log('OK -> maqueta/env.local.js');
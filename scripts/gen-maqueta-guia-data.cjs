const fs = require('fs');
function strip(raw) {
  let s = raw.replace(/^\s*import[\s\S]*?;\s*$/gm, '');
  s = s.replace(/export\s+type\s+[A-Za-z0-9_]+\s*=\s*\{[\s\S]*?\};/g, '');
  s = s.replace(/export\s+type\s+[A-Za-z0-9_]+\s*=\s*[^;]+;/g, '');
  s = s.replace(/\bexport\s+/g, '');
  s = s.replace(/\bas\s+const\b/g, '');
  // function foo(id: string): Type | undefined {
  s = s.replace(/\)\s*:\s*[A-Za-z0-9_<>|\s]+\s*\{/g, ') {');
  s = s.replace(/\(([^)]*)\)/g, (m, inner) => '(' + inner.replace(/:\s*[A-Za-z0-9_<>|\s\[\]]+/g, '') + ')');
  s = s.replace(/:\s*Record<[^>]+>/g, '');
  s = s.replace(/:\s*1\s*\|\s*2\s*\|\s*3/g, '');
  s = s.replace(/:\s*PiezaGuia\w*(\[\])?/g, '');
  s = s.replace(/:\s*SugerenciaPiezaGuia(\[\])?/g, '');
  s = s.replace(/:\s*string(\[\])?/g, '');
  s = s.replace(/:\s*boolean\b/g, '');
  s = s.replace(/:\s*number(\[\])?/g, '');
  s = s.replace(/categoriasEquivalentesConsulta\([^)]*\)/g, '[]');
  return s;
}
function load(file, ret) {
  const code = strip(fs.readFileSync('src/data/' + file, 'utf8'));
  return new Function(`${code}\nreturn { ${ret} };`)();
}
const marcas = load('marcasModelos.ts', 'MARCAS_MODELOS, ANOS');
const motos = load('marcasMotos.ts', 'MARCAS_MODELOS_MOTO');
const auto = load('piezasGuiaAuto.ts', 'PIEZAS_GUIA_AUTO, PIEZAS_TOP15_AUTO, RELACIONES_PIEZAS_AUTO');
const moto = load('piezasGuiaMoto.ts', 'PIEZAS_GUIA_MOTO, PIEZAS_TOP15_MOTO, RELACIONES_PIEZAS_MOTO');
const data = Object.assign({}, marcas, motos, auto, moto);
const out = '/* Generado por scripts/gen-maqueta-guia-data.cjs — no editar a mano */\n(function (global) {\n  global.GeomotorGuiaData = ' + JSON.stringify(data) + ';\n})(typeof window !== "undefined" ? window : globalThis);\n';
fs.writeFileSync('maqueta/guiaData.js', out.replace(/\n/g, '\r\n'), 'utf8');
console.log({
  marcasAuto: Object.keys(data.MARCAS_MODELOS).length,
  marcasMoto: Object.keys(data.MARCAS_MODELOS_MOTO).length,
  anos: [data.ANOS[0], data.ANOS[data.ANOS.length-1], data.ANOS.length],
  top15: [data.PIEZAS_TOP15_AUTO.length, data.PIEZAS_TOP15_MOTO.length],
  kb: Math.round(out.length/1024),
});
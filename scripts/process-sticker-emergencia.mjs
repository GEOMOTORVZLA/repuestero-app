import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const src = process.argv[2];
const dest = process.argv[3] || path.join('public', 'sticker-emergencia.png');
if (!src) {
  console.error('Uso: node scripts/process-sticker-emergencia.mjs <entrada> [salida]');
  process.exit(1);
}

const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width, height } = info;
const px = new Uint8ClampedArray(data);

function at(x, y) {
  const i = (y * width + x) * 4;
  return [px[i], px[i + 1], px[i + 2], px[i + 3]];
}
function setA(x, y, a) {
  px[(y * width + x) * 4 + 3] = a;
}
function isChecker(r, g, b) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const sat = max - min;
  return sat < 18 && min >= 140 && max <= 230;
}

const seen = new Uint8Array(width * height);
const q = [];
function push(x, y) {
  if (x < 0 || y < 0 || x >= width || y >= height) return;
  const idx = y * width + x;
  if (seen[idx]) return;
  const [r, g, b] = at(x, y);
  if (!isChecker(r, g, b)) return;
  seen[idx] = 1;
  q.push(idx);
}

for (let x = 0; x < width; x++) {
  push(x, 0);
  push(x, height - 1);
}
for (let y = 0; y < height; y++) {
  push(0, y);
  push(width - 1, y);
}

while (q.length) {
  const idx = q.pop();
  const x = idx % width;
  const y = (idx - x) / width;
  setA(x, y, 0);
  push(x + 1, y);
  push(x - 1, y);
  push(x, y + 1);
  push(x, y - 1);
}

let minX = width;
let minY = height;
let maxX = 0;
let maxY = 0;
for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    if (px[(y * width + x) * 4 + 3] < 16) continue;
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
  }
}

const pad = 8;
minX = Math.max(0, minX - pad);
minY = Math.max(0, minY - pad);
maxX = Math.min(width - 1, maxX + pad);
maxY = Math.min(height - 1, maxY + pad);

await sharp(Buffer.from(px), { raw: { width, height, channels: 4 } })
  .extract({ left: minX, top: minY, width: maxX - minX + 1, height: maxY - minY + 1 })
  .png()
  .toFile(dest);

const webp = dest.replace(/\.png$/i, '.webp');
await sharp(dest).webp({ quality: 82 }).toFile(webp);
console.log('ok', dest, webp, fs.statSync(dest).size);

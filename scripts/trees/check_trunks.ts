// node scripts/trees/check_trunks.ts. Check packed wood at breast height before adding the local root ridges.
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { type Head, POINT, REACH, stemScale, THICKEST } from '../../src/geometry/flora/format.ts';
const root = fileURLToPath(new URL('../../', import.meta.url));
const { models } = JSON.parse(readFileSync(root + 'src/geometry/flora/models.json', 'utf8')) as Head;
await MeshoptDecoder.ready;
const data = readFileSync(root + 'public/data/trees/trees.bin');
const large = models.filter(m => m.girth >= 0.12 && m.clear >= 1.3);
assert(large.some(m => m.kind === 'old'));
let worst = 0;
for (const m of large) {
  const points = Buffer.alloc(m.points * POINT);
  MeshoptDecoder.decodeVertexBuffer(points, m.points, POINT, data.subarray(m.at[2], m.at[2] + m.at[3]));
  const height = (i: number) => points.readInt16LE(i * POINT + 2) * REACH / 32767;
  const radius = (i: number) => points.readUInt16LE(i * POINT + 6) * THICKEST / 65535;
  let i = 1;
  while (i < m.branches[0] && height(i) < 1.3) i++;
  assert(i < m.branches[0], m.kind + ' trunk ends below breast height');
  const t = (1.3 - height(i - 1)) / (height(i) - height(i - 1));
  const r = radius(i - 1) * (1 - t) + radius(i) * t;
  const scale = stemScale(m, new DataView(points.buffer, points.byteOffset, points.byteLength));
  worst = Math.max(worst, r / m.girth);
  assert(scale > 0 && scale <= 1);
  assert(r * scale <= m.girth * 1.01, m.kind + ' exceeds catalogue radius');
  assert(radius(0) * scale < 1.24 * m.girth, m.kind + ' flares before the root shader');
}
console.log(large.length, 'large trunks checked, maximum radius before correction', worst.toFixed(2), 'times catalogue');

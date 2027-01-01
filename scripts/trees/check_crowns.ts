/** Project each baked summer crown around the trunk. Measure the largest
 * empty disc between shoots, including a bite out of the silhouette up to
 * the chord across it. Run with node scripts/trees/check_crowns.ts. */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { type Head, REACH, SHOOT } from '../../src/geometry/flora/format.ts';

const root = fileURLToPath(new URL('../../', import.meta.url));
const { models } = JSON.parse(readFileSync(root + 'src/geometry/flora/models.json', 'utf8')) as Head;
const bytes = readFileSync(root + 'public/data/trees/trees.bin');

type Point = [number, number];
function hull(points: Point[]) {
  const side = (pts: Point[]) => {
    const edge: Point[] = [];
    for (const p of pts) {
      while (edge.length >= 2) {
        const a = edge[edge.length - 2], b = edge[edge.length - 1];
        if ((b[0] - a[0]) * (p[1] - a[1]) > (b[1] - a[1]) * (p[0] - a[0])) break;
        edge.pop();
      }
      edge.push(p);
    }
    edge.pop();
    return edge;
  };
  points.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  return [...side(points), ...side(points.reverse())];
}

/** Work in a square grid at 96 samples across the crown. A shoot covers
 * about half its length across. Bound the gap by both foliage and hull. */
function gap(points: Point[], size: number) {
  const edge = hull(points), xs = edge.map((p) => p[0]), ys = edge.map((p) => p[1]);
  const left = Math.min(...xs), foot = Math.min(...ys), unit = (Math.max(...xs) - left) / 96;
  const w = 99, h = Math.ceil((Math.max(...ys) - foot) / unit) + 3;
  const dist = new Float32Array(w * h).fill(Infinity);
  for (const [x, y] of points) dist[1 + Math.round((x - left) / unit) + w * (1 + Math.round((y - foot) / unit))] = 0;
  // Two sweeps of a distance transform, with diagonals.
  for (const step of [1, -1])
    for (let i = step === 1 ? w + 1 : dist.length - w - 2; i > w && i < dist.length - w - 1; i += step) {
      const prev = i - w * step;
      dist[i] = Math.min(dist[i], dist[i - step] + 1, dist[prev] + 1, dist[prev - 1] + Math.SQRT2, dist[prev + 1] + Math.SQRT2);
    }
  let best = 0;
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    let r = dist[x + y * w] * unit - size * 0.25;
    if (r <= best) continue;
    const u = left + (x - 1) * unit, v = foot + (y - 1) * unit;
    for (let i = 0; i < edge.length && r > best; i++) {
      const [a, b] = edge[i], [c, d] = edge[(i + 1) % edge.length];
      r = Math.min(r, ((c - a) * (v - b) - (d - b) * (u - a)) / Math.hypot(c - a, d - b));
    }
    best = Math.max(best, r);
  }
  return (2 * best) / (96 * unit + size * 0.5);
}

await MeshoptDecoder.ready;
const failures: number[] = [];
for (const [index, m] of models.entries()) {
  const data = new Uint8Array(m.shoots * SHOOT), v = new DataView(data.buffer);
  MeshoptDecoder.decodeVertexBuffer(data, m.shoots, SHOOT, bytes.subarray(m.at[0], m.at[0] + m.at[1]));
  const read = (offset: number) => v.getInt16(offset, true) * (REACH / 32767);
  let max = 0, degrees = 0;
  // The other half-turn produces the mirror of each orthographic view.
  for (let angle = 0; angle < 180; angle += 10) {
    const c = Math.cos(angle * Math.PI / 180), s = Math.sin(angle * Math.PI / 180), points: Point[] = [];
    for (let o = 0; o < data.length; o += SHOOT) points.push([read(o) * c + read(o + 4) * s, read(o + 2)]);
    const ratio = gap(points, m.size);
    if (!Number.isFinite(ratio)) throw new Error(`Invalid crown ${index}`);
    if (ratio > max) { max = ratio; degrees = angle; }
  }
  console.log(index, m.kind, max.toFixed(4), degrees);
  // The black pine has open tiers of branches, as in Iifar's photograph
  // https://commons.wikimedia.org/wiki/File:Pinus_nigra_Keila.jpg
  if (max > (m.kind === 'blackPine' ? 0.34 : 0.25)) failures.push(index);
}
if (failures.length) throw new Error(`Wide gaps in crowns ${failures.join(', ')}`);

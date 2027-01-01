import { casts, stones } from '../src/geometry/heroes/domMemorials';
import { carving } from './dom_casts';
/**
 * Bakes the outside of the cathedral as one sees it on foot (geometry/dom/outKit.ts) into clusters of every fineness; writes public/data/dom-out/.
 *   for p in south north west front nave choir foot ridge; do CLUSTER=<the built cluster.cpp> node scripts/bake_dom_shape.mjs bake_dom_out.ts $p & done
 */
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type * as THREE from 'three';
import { domStone } from '../src/geometry/stephansdom';
import { OutKit, type Piece } from '../src/geometry/dom/outKit';
import { OUTSIDE } from '../src/geometry/dom/outside';
import { smooth } from '../src/geometry/heroes/domTracery';
import { AXIS } from '../src/geometry/heroes/domRoof';
import { WEST } from '../src/geometry/heroes/domWest';
import type { BuildingRecord } from '../src/types';
import { clusters } from './clusters/give';

const root = process.env.ROOT!, out = join(root, 'public/data/dom-out');
mkdirSync(out, { recursive: true });
const city = JSON.parse(readFileSync(join(root, 'public/data/innere-stadt.json'), 'utf8')) as { buildings: BuildingRecord[] };
smooth(1.5);
const near = (v: number) => Math.round(v * 1e5) / 1e5, list = (m: THREE.Matrix4) => m.elements.map(near);
const scene: { pieces: Array<{ name: string; places: number[][] }>; niches: Array<{ place: number[]; h: number }> } = { pieces: [], niches: [] };
const [part] = process.argv.slice(2), draw = domStone(city.buildings.filter((b) => b.name.startsWith('Stephansdom'))).map(([, , p]) => p[part]).find(Boolean);
if (!draw) throw new Error(`no such part: ${part}`);
for (const f of readdirSync(out)) if (f === `${part}.json` || f.startsWith(`${part}.`) || f.startsWith(`${part}-`) || f.startsWith(`${part}_`)) rmSync(join(out, f));
const k = new OutKit();
if (part === 'front') casts.add(k);
draw(k);
const { pieces, niches } = k.taken(part);
if (part === 'front') pieces.push(...stones.map(carving));
/** The pavement at the west door lies lower than round the rest of the church: the foot of the portal reaches down to it, and the wall over the door follows. */
const [CAPITALS, DECK, PAVED] = [3.3, 0.24, -0.98];
if (part === 'front') for (const p of pieces) for (const place of p.places.slice(0, 1)) {
  const back = place.clone().invert(), m = place.elements;
  if (p.places.length > 1) continue;
  for (const r of p.parts) for (let v = 0; v < r.pos.length; v += 3) {
    const [a, b, c] = [r.pos[v], r.pos[v + 1], r.pos[v + 2]];
    const [x, y, z] = [0, 1, 2].map((i) => m[i] * a + m[i + 4] * b + m[i + 8] * c + m[i + 12]);
    const aside = Math.abs(z - AXIS);
    if (x > -30.2 || aside > 3.1 || y >= 4.15) continue;
    const share = Math.min(1, (3.1 - aside) / 0.35);
    let to = y;
    if (y > 3.55 && aside < 1.06 && Math.abs(x - (WEST + 1.36)) < 0.03) to = y - 1.1;
    else if (y < CAPITALS && y > 0.204) to = y - ((CAPITALS - y) / (CAPITALS - DECK)) * (DECK - PAVED) * share;
    if (to === y) continue;
    const e = back.elements;
    for (let i = 0; i < 3; i++) r.pos[v + i] = e[i] * x + e[i + 4] * to + e[i + 8] * z + e[i + 12];
  }
}
for (const n of niches) scene.niches.push({ place: list(n.place), h: near(n.h) });
let total = 0;
pieces.forEach((p: Piece, q) => {
  const name = q ? `${part}-${q}` : part;
  // nobody comes closer to what is high up than its height: the finer part of a tall piece is its foot
  const up = Math.min(...p.places.map((m) => m.elements[13])), bands = [[-9, 7, 0.0012], [7, 17, 0.0035], [17, 34, 0.007], [34, 55, 0.012], [55, 80, 0.018], [80, 200, 0.025]] as const;
  bands.forEach(([lo, hi, keep], b) => {
    const parts = p.parts.map((r) => {
      const at: number[] = [];
      for (let t = 0; t < r.pos.length; t += 9) { const y = up + Math.min(r.pos[t + 1], r.pos[t + 4], r.pos[t + 7]); if (y >= lo && y < hi) at.push(t); }
      const take = (a: Float32Array, n: number) => { const o = new Float32Array(at.length * n * 3); at.forEach((t, i) => o.set(a.subarray((t / 3) * n, (t / 3) * n + n * 3), i * n * 3)); return o; };
      return { finish: r.finish, pos: take(r.pos, 3), nor: take(r.nor, 3), col: take(r.col, 3), uv: r.uv };
    }).filter((r) => r.pos.length);
    const count = parts.reduce((s, r) => s + r.pos.length / 9, 0);
    if (!count) return;
    // walls go on below the paving, which is not level round the church
    if (p.places.every((m) => Math.abs(m.elements[13]) < 0.01)) for (const r of parts) for (let v = 1; v < r.pos.length; v += 3) if (Math.abs(r.pos[v] - 0.2) < 0.004) r.pos[v] = -1.8;
    total += count;
    const as = b ? `${name}_${b}` : name;
    console.log(`${as}: "${p.key}" ${count} triangles, ${p.places.length} times`);
    scene.pieces.push({ name: as, places: p.places.map(list) });
    if (process.env.CLUSTER) clusters(out, as, parts as never, OUTSIDE, p.key.startsWith('epitaph-') ? 0 : keep);
  });
});
writeFileSync(join(out, `${part}.json`), JSON.stringify(scene));
console.log(`${part}: ${total} triangles, ${scene.pieces.length} pieces at ${scene.pieces.reduce((s, p) => s + p.places.length, 0)} places, ${scene.niches.length} niches`);

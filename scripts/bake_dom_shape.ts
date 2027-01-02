/**
 * Bakes the inside of the cathedral, src/geometry/dom, into clusters of every fineness (scripts/clusters/cluster.cpp) and a list of what
 * moves, shines or stands in the way; writes public/data/dom/.
 *   CLUSTER=<the built cluster.cpp> node scripts/bake_dom_shape.mjs
 */
import { mkdirSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { FineKit } from '../src/geometry/dom/fineKit';
import { STUFF } from '../src/geometry/dom/insideKit';
import { layout } from '../src/geometry/dom/inside';
import { paintRetable } from './domRetable';
import { leaves, OPEN } from '../src/geometry/dom/doors';
import { clusters as give, type Parts } from './clusters/give';

const out = join(process.env.ROOT!, 'public/data/dom');
mkdirSync(out, { recursive: true });
const PICTURES = new Set(['paint', 'script', 'stained']), PANES = new Set(['glass']);

const clusters = (name: string, parts: Parts) => give(out, name, parts, STUFF);

const k = new FineKit();
k.carvings = new Map();
k.enablePieces();
layout(k);
const scans = join(process.env.ROOT!, 'public/data/scans');
mkdirSync(scans, { recursive: true });
for (const [name, draw] of k.carvings) {
  const stone = new FineKit();
  stone.one('carving', () => draw(stone));
  give(scans, name, stone.layers().flatMap(l => l.parts), STUFF);
}
await paintRetable(k, process.env.ROOT!);
const taken = k.takePieces();
const parts = taken.rest;
const restTris = parts.reduce((s, p) => s + p.pos.length / 9, 0);
const pieceTris = taken.pieces.reduce((s, pc) => s + pc.parts.reduce((a, p) => a + p.pos.length / 9, 0), 0);
const instTotalTris = taken.pieces.reduce((s, pc) => s + pc.parts.reduce((a, p) => a + p.pos.length / 9, 0) * pc.places.length, 0);
console.log(`${restTris + pieceTris} unique triangles (${restTris} rest + ${pieceTris} in ${taken.pieces.length} pieces, ${restTris + instTotalTris} expanded); ${k.lights.length} lamps, ${k.flames.length} flames, ${k.figures.length} statues`);
// Remove stale instanced piece files before writing new ones
for (const f of readdirSync(out)) if (/^p-\d+\.(?:twg|\d+\.pages)$/.test(f)) unlinkSync(join(out, f));
const by = (f: (s: string) => boolean) => parts.filter((p) => f(p.finish));
clusters('stone', by((s) => !PICTURES.has(s) && !PANES.has(s)));
const scenePieces: Array<{ name: string; places: number[][] }> = [];
taken.pieces.forEach((pc, idx) => {
  const name = `p-${idx}`;
  clusters(name, pc.parts as unknown as Parts);
  scenePieces.push({ name, places: pc.places.map((m) => m.toArray()) });
});
// walls and vaults have only the face that one sees; the sun would find its way past their edges. So they get an outer one a hand and a half behind it.
const shell: Parts = by((s) => s === 'block' || s === 'plaster').map((p) => {
  const pos: number[] = [], nor: number[] = [], col: number[] = [], uv: number[] = [];
  for (let t = 0; t < p.pos.length; t += 9) {
    const q = Array.from(p.pos.slice(t, t + 9)), [a, b, c] = [0, 3, 6].map((o) => q.slice(o, o + 3));
    const u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]);
    const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], area = Math.hypot(...n) / 2;
    if (area < 0.004) continue;
    const m = [0, 1, 2].map((i) => p.nor[t + i] + p.nor[t + 3 + i] + p.nor[t + 6 + i]), l = Math.hypot(...m) || 1;
    // vaults hang together: each corner goes its own way there
    const by = p.finish === 'plaster' ? (i: number) => p.nor[t + i] : (i: number) => m[i % 3] / l;
    for (let i = 0; i < 9; i++) { pos.push(q[i] - by(i) * 0.25); nor.push(m[i % 3] / l); col.push(0.5); }
    uv.push(0, 0, 0, 0, 0, 0);
  }
  // the vaults reach out over the walls, or the sun would come in between them
  if (p.finish === 'plaster') {
    const key = (o: number) => [0, 1, 2].map((i) => Math.round(pos[o + i] * 200)).join(), sides = new Map<string, [number, number, number, number]>();
    for (let t = 0, n = pos.length; t < n; t += 9) for (const [a, b, c] of [[0, 3, 6], [3, 6, 0], [6, 0, 3]]) {
      const k = [key(t + a), key(t + b)].sort().join(' '), had = sides.get(k);
      sides.set(k, had ? [had[0], had[1], had[2], had[3] + 1] : [t + a, t + b, t + c, 1]);
    }
    for (const [a, b, c, n] of sides.values()) {
      if (n > 1) continue;
      const at = (o: number) => pos.slice(o, o + 3), [A, B, C] = [at(a), at(b), at(c)], e = B.map((v, i) => v - A[i]), l = Math.hypot(...e) || 1;
      const s = C.reduce((m, v, i) => m + ((v - A[i]) * e[i]) / l, 0), out = C.map((v, i) => A[i] + (e[i] / l) * s - v), w = Math.hypot(...out) || 1;
      const [D, E] = [A, B].map((q) => q.map((v, i) => v + (out[i] / w) * 0.4)), up = nor.slice(a, a + 3);
      for (const q of [A, B, E, A, E, D]) { pos.push(...q); nor.push(...up); col.push(0.5, 0.5, 0.5); uv.push(0, 0); }
    }
  }
  return { ...p, finish: 'plain', pos, nor, col, uv } as unknown as Parts[number];
});
clusters('shell', shell);
clusters('panes', by((s) => PANES.has(s)));
const door = new FineKit();
leaves(door, OPEN);
clusters('door', door.layers().flatMap((l) => l.parts));

// pictures: place, normal, colour and place on the sheet of every corner
const flat: number[] = [];
for (const p of by((s) => PICTURES.has(s))) for (let i = 0; i < p.pos.length / 3; i++) flat.push(...p.pos.slice(i * 3, i * 3 + 3), ...p.nor.slice(i * 3, i * 3 + 3), ...p.uv.slice(i * 2, i * 2 + 2), STUFF.indexOf(p.finish as never), 0.3 * p.col[i * 3] + 0.6 * p.col[i * 3 + 1] + 0.1 * p.col[i * 3 + 2]);
const near = (v: number) => Math.round(v * 1e4) / 1e4;
const near6 = (v: number) => Math.round(v * 1e6) / 1e6;
const sceneObj = JSON.parse(JSON.stringify(
  { lights: k.lights, flames: k.flames, figures: k.figures, solids: k.solids, pictures: flat },
  (_, v) => (typeof v === 'number' ? near(v) : v),
));
if (scenePieces.length) {
  sceneObj.pieces = scenePieces.map((p) => ({ name: p.name, places: p.places.map((m) => m.map(near6)) }));
}
writeFileSync(join(out, 'scene.json'), JSON.stringify(sceneObj));

/**
 * Bakes the State Hall of the National Library, src/geometry/prunksaal, into clusters of every fineness, one file for each piece that is put
 * up once, twice or four times, one for the books and numbers, which differ everywhere, and a list of its lamps; writes public/data/prunksaal/.
 *   CLUSTER=<the built scripts/clusters/cluster.cpp> node scripts/bake_dom_shape.mjs bake_prunksaal_shape.ts [side end quarter middle stairs stone door scene]
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { InKit } from '../src/geometry/dom/insideKit';
import { OPEN, portal } from '../src/geometry/prunksaal/doors';
import { DRAW, layout } from '../src/geometry/prunksaal/inside';
import { FLOOR, HallKit, STUFF } from '../src/geometry/prunksaal/kit';
import { HALL, PIECES } from '../src/geometry/prunksaal/hall';
import { clusters as give, type Parts } from './clusters/give';

const out = join(process.env.ROOT!, 'public/data', HALL.files.shapes);
mkdirSync(out, { recursive: true });
const asked = process.argv.slice(2), wants = (s: string) => !asked.length || asked.includes(s);
/** what is given up at the finest, in metres */
const KEEP: Record<string, number> = { side: 0.001, end: 0.001, quarter: 0.001, stairs: 0.0008, stone: 0.0012 };
const clusters = (name: string, parts: Parts) => give(out, name, parts, STUFF, KEEP[name] ?? 0.0005);
const drawn = (only: HallKit['only'], draw: (k: HallKit) => void) => { const k = new HallKit(7); k.only = only; k.at(0, FLOOR, 0, 0, () => draw(k)); return k; };
const many = (parts: Parts) => parts.reduce((s, p) => s + p.pos.length / 9, 0);

const shell: Parts = [], panes: Parts = [];
for (const { name, turns } of PIECES) {
  if (!wants(name) && !wants('scene')) continue;
  const parts = drawn('frame', DRAW[name]).all();
  console.log(`${name}: ${many(parts)} triangles as drawn, ${turns.length} times`);
  if (wants(name)) clusters(name, parts.filter((p) => p.finish !== 'glass'));
  if (!wants('scene')) continue;
  for (const [sx, sz] of turns) {
    // a mirror image turns its triangles round
    const order = sx * sz > 0 ? [0, 1, 2] : [0, 2, 1], turned = (a: Float32Array, n: number, k: number[]) => Float32Array.from(a, (_, i) => { const t = Math.floor(i / (3 * n)), c = Math.floor(i / n) % 3, e = i % n; return a[(t * 3 + order[c]) * n + e] * k[e]; });
    panes.push(...parts.filter((p) => p.finish === 'glass').map((p) => ({ ...p, pos: turned(p.pos, 3, [sx, 1, sz]), nor: turned(p.nor, 3, [sx, 1, sz]) })));
    // Walls and vaults have only the face one sees; the sun would find its way past their edges. They get another a hand behind it, which only the sun meets.
    for (const p of parts) if (['plaster', 'plain', 'fresco'].includes(p.finish)) {
      const pos: number[] = [], nor: number[] = [], P = turned(p.pos, 3, [sx, 1, sz]), N = turned(p.nor, 3, [sx, 1, sz]);
      for (let t = 0; t < P.length; t += 9) {
        const [u, w] = [3, 6].map((o) => [0, 1, 2].map((i) => P[t + o + i] - P[t + i]));
        if (Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]) / 2 < 0.004) continue;
        for (let i = 0; i < 9; i++) { pos.push(P[t + i] - N[t + i] * 0.2); nor.push(N[t + i]); }
      }
      shell.push({ finish: 'plain', pos: Float32Array.from(pos), nor: Float32Array.from(nor), col: new Float32Array(pos.length).fill(0.5), uv: new Float32Array((pos.length / 3) * 2) } as unknown as Parts[number]);
    }
  }
}
if (wants('scene') || wants('stone')) {
  const own = drawn('own', (k) => layout(k)), parts = own.all(); // which can be had only once
  console.log(`books and numbers: ${many(parts)} triangles, ${own.books.count} books, ${own.lights.length} lamps`);
  if (wants('stone')) clusters('stone', parts.filter((p) => p.pos.length));
  if (wants('scene')) {
    clusters('shell', shell);
    clusters('panes', panes);
    const near = (v: number) => Math.round(v * 1e4) / 1e4;
    writeFileSync(join(out, 'scene.json'), JSON.stringify({ lights: own.lights.map((l) => ({ ...l, steady: true })), flames: own.flames, figures: [], solids: [], pictures: [] }, (_, v) => (typeof v === 'number' ? near(v) : v)));
  }
}
if (wants('door')) { const door = new InKit(); portal(door, OPEN); clusters('door', door.layers().flatMap((l) => l.parts)); }

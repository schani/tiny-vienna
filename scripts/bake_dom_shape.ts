/**
 * Bakes the inside of the cathedral, src/geometry/dom, into clusters of every fineness (scripts/clusters/cluster.cpp) and a list of what
 * moves, shines or stands in the way; writes public/data/dom/.
 *   CLUSTER=<the built cluster.cpp> node scripts/bake_dom_shape.mjs
 */
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { FineKit } from '../src/geometry/dom/fineKit';
import { type InKit, STUFF } from '../src/geometry/dom/insideKit';
import { layout } from '../src/geometry/dom/inside';
import { leaves, OPEN } from '../src/geometry/dom/doors';

type Parts = ReturnType<InKit['layers']>[number]['parts'];
const out = join(process.env.ROOT!, 'public/data/dom');
mkdirSync(out, { recursive: true });
const temp = mkdtempSync(join(tmpdir(), 'dom-raw-'));
const PICTURES = new Set(['paint', 'script', 'stained']), PANES = new Set(['glass']);

/** corners that are the same become one */
function clusters(name: string, parts: Parts) {
  let most = 0;
  for (const p of parts) most += p.pos.length / 3;
  const corner = new DataView(new ArrayBuffer(most * 28)), index = new Uint32Array(most);
  const size = 1 << Math.ceil(Math.log2(most * 1.5 + 2)), head = new Int32Array(size).fill(-1), next = new Int32Array(most);
  const words = new Int32Array(corner.buffer);
  let n = 0, m = 0;
  const f = new Float32Array(7), w = new Int32Array(f.buffer), b = new Uint8Array(f.buffer);
  for (const p of parts) {
    const stuff = STUFF.indexOf(p.finish as never);
    if (stuff < 0) throw new Error(`no such stuff: ${p.finish}`);
    for (let t = 0; t < p.pos.length; t += 9) {
      const three: number[] = [];
      for (let c = 0; c < 3; c++) {
        const o = t + c * 3;
        for (let a = 0; a < 3; a++) { f[a] = Math.round(p.pos[o + a] * 8192) / 8192; f[3 + a] = Math.round(p.nor[o + a] * 1000) / 1000 + 0; }
        if (!f.subarray(0, 6).every(Number.isFinite)) throw new Error('a corner that is nowhere; node scripts/check_dom.mjs all says whose');
        for (let a = 0; a < 3; a++) b[24 + a] = Math.round(Math.sqrt(Math.min(1, p.col[o + a])) * 255);
        b[27] = stuff;
        let h = 0;
        for (let a = 0; a < 7; a++) h = Math.imul(h ^ w[a], 16777619) ^ (h >>> 13);
        h = (h ^ (h >>> 15)) & (size - 1);
        let e = head[h];
        find: for (; e >= 0; e = next[e]) { for (let a = 0; a < 7; a++) if (words[e * 7 + a] !== w[a]) continue find; break; }
        if (e < 0) { e = n; words.set(w, n * 7); next[n] = head[h]; head[h] = n++; }
        three.push(e);
      }
      if (three[0] !== three[1] && three[1] !== three[2] && three[0] !== three[2]) for (const e of three) index[m++] = e;
    }
  }
  const raw = join(temp, `${name}.raw`);
  writeFileSync(raw, new Uint8Array(new Uint32Array([n, m]).buffer));
  writeFileSync(raw, new Uint8Array(corner.buffer, 0, n * 28), { flag: 'a' });
  writeFileSync(raw, new Uint8Array(index.buffer, 0, m * 4), { flag: 'a' });
  const { status } = spawnSync(process.env.CLUSTER ?? 'cluster', ['raw', raw, join(out, `${name}.twg`), 'keep=0.0005'], { stdio: 'inherit' });
  if (status !== 0) throw new Error(`cluster did not finish: ${name}`);
}

const k = new FineKit();
layout(k);
const parts = k.layers().flatMap((l) => l.parts);
const count = parts.reduce((s, p) => s + p.pos.length / 9, 0);
console.log(`${count} triangles as drawn; ${k.lights.length} lamps, ${k.flames.length} flames, ${k.figures.length} statues`);
const by = (f: (s: string) => boolean) => parts.filter((p) => f(p.finish));
clusters('stone', by((s) => !PICTURES.has(s) && !PANES.has(s)));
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
writeFileSync(join(out, 'scene.json'), JSON.stringify(
  { lights: k.lights, flames: k.flames, figures: k.figures, solids: k.solids, pictures: flat },
  (_, v) => (typeof v === 'number' ? near(v) : v),
));
if (!process.env.KEEP) rmSync(temp, { recursive: true });

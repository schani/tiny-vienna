/**
 * Bakes the State Hall of the National Library, src/geometry/prunksaal, into clusters of every fineness, one file for each piece that is put
 * up once, twice or four times, one for the books and numbers, which differ everywhere, and a list of its lamps; writes public/data/prunksaal/.
 *   CLUSTER=<the built scripts/clusters/cluster.cpp> node scripts/bake_dom_shape.mjs bake_prunksaal_shape.ts [side end quarter middle stairs things stone door scene]
 */
import { mkdirSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import * as THREE from 'three';
import { InKit, type InParts, transformParts } from '../src/geometry/dom/insideKit';
import { OPEN, portal } from '../src/geometry/prunksaal/doors';
import { DRAW, layout } from '../src/geometry/prunksaal/inside';
import { type BookBoard, FLOOR, HallKit, STUFF } from '../src/geometry/prunksaal/kit';
import { GALLERY, NICHES, OUTER } from '../src/geometry/prunksaal/plan';
import { outline, type V2, type V3 } from '../src/geometry/heroes/churchKit';
import { HALL, PIECES } from '../src/geometry/prunksaal/hall';
import { BOOKS_MARK, buildBooksFromBin } from '../src/render/booksGen';
import { clusters as give, type Parts } from './clusters/give';

const out = join(process.env.ROOT!, 'public/data', HALL.files.shapes);
mkdirSync(out, { recursive: true });
const asked = process.argv.slice(2), wants = (s: string) => !asked.length || asked.includes(s);
/** what is given up at the finest, in metres */
const KEEP: Record<string, number> = { side: 0.001, end: 0.001, quarter: 0.001, stairs: 0.0008, stone: 0.0012 };
const clusters = (name: string, parts: Parts) => give(out, name, parts, STUFF, KEEP[name] ?? 0.0005);
const drawn = (only: HallKit['only'], draw: (k: HallKit) => void, pieces = false) => { const k = new HallKit(7); k.only = only; if (pieces) k.enablePieces(true); k.at(0, FLOOR, 0, 0, () => draw(k)); return k; };
/** what comes off the sheet of pictures and not out of clusters */
const painted = (p: Parts[number]) => p.finish === 'paint' || p.finish === 'script', flat: number[] = [], figures: HallKit['figures'] = [];
const many = (parts: Parts) => parts.reduce((s, p) => s + p.pos.length / 9, 0);

const shell: Parts = [], panes: Parts = [];
const globalPieces = new Map<string, { parts: InParts; places: number[][]; keep: number }>();
for (const { name, turns } of PIECES) {
  if (!wants(name) && !wants('scene')) continue;
  const kit = drawn('frame', DRAW[name], true);
  const taken = kit.takePieces();
  const rest = taken.rest as unknown as Parts;
  const pieceTris = taken.pieces.reduce((s, pc) => s + pc.parts.reduce((a, p) => a + p.pos.length / 9, 0) * pc.places.length, 0);
  console.log(`${name}: ${many(rest)} rest + ${pieceTris} instanced (${taken.pieces.length} defs) triangles, ${turns.length} times`);
  if (wants(name)) clusters(name, rest.filter((p) => p.finish !== 'glass' && !painted(p)));
  if (!wants('scene')) continue;
  const keep = KEEP[name] ?? 0.0005;
  for (const pc of taken.pieces) {
    let entry = globalPieces.get(pc.key);
    if (!entry) globalPieces.set(pc.key, (entry = { parts: pc.parts, places: [], keep }));
    else entry.keep = Math.min(entry.keep, keep);
    for (const [sx, sz] of turns) {
      const turnMat = new THREE.Matrix4().makeScale(sx, 1, sz);
      for (const pl of pc.places) entry.places.push(turnMat.clone().multiply(pl).toArray());
    }
  }
  figures.push(...kit.figures);
  for (const p of rest.filter(painted)) for (let i = 0; i < p.pos.length / 3; i++) flat.push(...p.pos.slice(i * 3, i * 3 + 3), ...p.nor.slice(i * 3, i * 3 + 3), ...p.uv.slice(i * 2, i * 2 + 2), STUFF.indexOf(p.finish as never), 0.3 * p.col[i * 3] + 0.6 * p.col[i * 3 + 1] + 0.1 * p.col[i * 3 + 2]);
  const shellParts: Parts = rest.filter((p) => ['plaster', 'plain', 'fresco'].includes(p.finish));
  for (const pc of taken.pieces) {
    const sp = pc.parts.filter((p) => ['plaster', 'plain', 'fresco'].includes(p.finish));
    if (sp.length) for (const pl of pc.places) shellParts.push(...(transformParts(sp, pl) as unknown as Parts));
  }
  for (const [sx, sz] of turns) {
    // a mirror image turns its triangles round
    const order = sx * sz > 0 ? [0, 1, 2] : [0, 2, 1], turned = (a: Float32Array, n: number, k: number[]) => Float32Array.from(a, (_, i) => { const t = Math.floor(i / (3 * n)), c = Math.floor(i / n) % 3, e = i % n; return a[(t * 3 + order[c]) * n + e] * k[e]; });
    panes.push(...rest.filter((p) => p.finish === 'glass').map((p) => ({ ...p, pos: turned(p.pos, 3, [sx, 1, sz]), nor: turned(p.nor, 3, [sx, 1, sz]) })));
    // Walls and vaults have only the face one sees; the sun would find its way past their edges. They get another a hand behind it, which only the sun meets.
    for (const p of shellParts) {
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
/** The outer walls of the building, which nobody sees but the sun: cases and marble before them have no backs, and it would shine through behind them. */
function hull(): Parts {
  const k = new HallKit(1), t = 'plain:#808080' as const, both = (a: V3, b: V3, c: V3, d: V3) => { k.quad(t, a, b, c, d); k.quad(t, d, c, b, a); }, Z = OUTER + 0.2, END_ = 39.7, DEG = Math.PI / 180;
  k.at(0, FLOOR, 0, 0, () => {
    for (const e of [-1, 1]) for (const s of [-1, 1]) {
      const holes = NICHES.flatMap((n) => [n.low, n.high].map((o) => outline({ x: e * n.x, y: o.y - 0.15, w: o.w + 0.3, h: o.h + 0.3, top: 'flat' }))), x = [e * 9.4, e * END_].sort((a, b) => a - b), o: V2[] = [[x[0], -0.2], [x[1], -0.2], [x[1], 16.8], [x[0], 16.8]];
      k.sheet(t, o, holes, s * Z); k.at(0, 0, s * Z, Math.PI, () => k.sheet(t, o.map(([u, v]): V2 => [-u, v]).reverse(), holes.map((h) => h.map(([u, v]): V2 => [-u, v]).reverse()), 0));
      for (const [a, b] of [[9.4, 27.9], [31.5, END_]]) both([e * a, 13.5, s * 7.2], [e * b, 13.5, s * 7.2], [e * b, 13.5, s * Z], [e * a, 13.5, s * Z]);
      // what lies behind the cheeks of the tall windows is wall, not a hollow that light is looked up in
      for (const d of [-1, 1]) { const x = [e * (29.7 + d * 1.58), e * (29.7 + d * 2.3)].sort((q, w) => q - w); k.box(t, x[0], x[1], GALLERY.floor, 14.9, Math.min(s * 7.4, s * OUTER), Math.max(s * 7.4, s * OUTER)); }
      // round the oval, and the sides of its bays
      const p: V2[] = [[9.4, Z], ...Array.from({ length: 13 }, (_, i): V2 => { const a = (36 + (43.4 * i) / 12) * DEG; return [Math.cos(a) * 10.35, Math.sin(a) * 15.8]; }), [1.9, 17.4]];
      for (let i = 0; i + 1 < p.length; i++) { const [a, b] = [p[i], p[i + 1]], y = i > 11 ? 16 : 13.5; both([e * a[0], -0.2, s * a[1]], [e * b[0], -0.2, s * b[1]], [e * b[0], y, s * b[1]], [e * a[0], y, s * a[1]]); }
      for (let i = 0; i < 14; i++) { const q = (d: number, x_: number, z_: number): V3 => [e * Math.cos(d * DEG) * x_, 13.5, s * Math.sin(d * DEG) * z_], [a, b] = [20 + (i * 60) / 14, 20 + ((i + 1) * 60) / 14]; both(q(a, 8.6, 13.95), q(b, 8.6, 13.95), q(b, 10.6, 16), q(a, 10.6, 16)); }
    }
    for (const e of [-1, 1]) { both([e * END_, -0.2, -Z], [e * END_, -0.2, -1.5], [e * END_, 17, -1.5], [e * END_, 17, -Z]); both([e * END_, -0.2, 1.5], [e * END_, -0.2, Z], [e * END_, 17, Z], [e * END_, 17, 1.5]); both([e * END_, 4.9, -1.5], [e * END_, 4.9, 1.5], [e * END_, 17, 1.5], [e * END_, 17, -1.5]); }
  });
  return k.all().filter((p) => p.pos.length);
}
function packBoards(boards: BookBoard[], seed: number): Uint8Array {
  let bytes = 20;
  for (const b of boards) bytes += b.type === 0 ? 4 + 15 * 8 : 4 + 11 * 8;
  const buf = new ArrayBuffer(bytes);
  const dv = new DataView(buf);
  let at = 0;
  const u32 = (v: number) => { dv.setUint32(at, v >>> 0, true); at += 4; };
  const f64 = (v: number) => { dv.setFloat64(at, v, true); at += 8; };
  u32(BOOKS_MARK);
  u32(2);
  u32(seed);
  u32(boards.length);
  u32(80000); // placeholder for book count, filled after dry-run
  for (const b of boards) {
    u32(b.type);
    if (b.type === 0) {
      f64(b.ox); f64(b.oy); f64(b.oz);
      f64(b.ux); f64(b.uy); f64(b.uz);
      f64(b.vx); f64(b.vy); f64(b.vz);
      f64(b.dx); f64(b.dy); f64(b.dz);
      f64(b.long); f64(b.high); f64(b.deep);
    } else {
      f64(b.bs0); f64(b.bsU); f64(b.by0); f64(b.bz0);
      f64(b.bsx); f64(b.bsy); f64(b.bsz); f64(b.bFloor);
      f64(b.long); f64(b.high); f64(b.deep);
    }
  }
  const built = buildBooksFromBin(buf);
  dv.setUint32(16, built.bookCount, true);
  console.log(`books.bin: ${boards.length} boards -> ${built.bookCount} books, ${built.triangleCount} tris`);
  return gzipSync(new Uint8Array(buf), { level: 9 });
}

if (wants('scene') || wants('stone')) {
  const own = new HallKit(7);
  own.only = 'own';
  own.boards = [];
  own.at(0, FLOOR, 0, 0, () => layout(own));
  const parts = own.all(); // numbers & unique own details (books go into books.bin)
  console.log(`numbers (without books): ${many(parts)} triangles, ${own.boards.length} boards, ${own.lights.length} lamps`);
  if (wants('stone')) {
    const gz = packBoards(own.boards, 7);
    writeFileSync(join(out, 'books.bin'), gz);
    console.log(`wrote books.bin (${(gz.byteLength / 1024).toFixed(1)} KB gz)`);
    clusters('stone', parts.filter((p) => p.pos.length));
  }
  if (wants('scene')) {
    for (const f of readdirSync(out)) if (/^p-\d+\.(?:twg|\d+\.pages)$/.test(f)) unlinkSync(join(out, f));
    const scenePieces: Array<{ name: string; places: number[][] }> = [];
    let idx = 0;
    for (const [key, entry] of globalPieces) {
      const name = `p-${idx++}`;
      console.log(`piece ${name} (${key}): ${many(entry.parts as unknown as Parts)} tris x ${entry.places.length} places`);
      give(out, name, entry.parts as unknown as Parts, STUFF, entry.keep);
      scenePieces.push({ name, places: entry.places });
    }
    shell.push(...hull());
    clusters('shell', shell);
    clusters('panes', panes);
    const near = (v: number) => Math.round(v * 1e4) / 1e4;
    const near6 = (v: number) => Math.round(v * 1e6) / 1e6;
    // The four spheres alone share almost six of every seven picture corners.
    const pictures: number[] = [], indices: number[] = [], seen = new Map<string, number>();
    for (let i = 0; i < flat.length; i += 10) {
      const vertex = flat.slice(i, i + 10).map(near), key = vertex.join(',');
      if (!seen.has(key)) { seen.set(key, pictures.length / 10); pictures.push(...vertex); }
      indices.push(seen.get(key)!);
    }
    const sceneObj = JSON.parse(JSON.stringify(
      { lights: own.lights.map((l) => ({ ...l, steady: true })), flames: own.flames, figures, solids: [], pictures, indices },
      (_, v) => (typeof v === 'number' ? near(v) : v),
    ));
    if (scenePieces.length) {
      sceneObj.pieces = scenePieces.map((p) => ({ name: p.name, places: p.places.map((m) => m.map(near6)) }));
    }
    writeFileSync(join(out, 'scene.json'), JSON.stringify(sceneObj));
  }
}
if (wants('door')) { const door = new InKit(); portal(door, OPEN); clusters('door', door.layers().flatMap((l) => l.parts)); }

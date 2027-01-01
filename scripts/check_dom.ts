/**
 * Looks for things in the cathedral that run into each other, src/geometry/dom: fills space with cells of 2.5 cm and lists every two things
 * that share some.   node scripts/check_dom.mjs [all]
 * What belongs together by design is in FINE; ends with an error if anything else is left.
 */
import { join } from 'node:path';
import * as THREE from 'three';
import { FineKit } from '../src/geometry/dom/fineKit';
import { layout } from '../src/geometry/dom/inside';
import { stands } from '../src/geometry/dom/statues';
import { checkClosedCast, winding } from './domFacing';
import { triangles } from './shape';

const CELL = 0.025;
/** two kinds of things that may touch: [this, on that, up to so many cells] */
const MASONRY = /^(wall|pier|arcade|shafts|bench|sill|arches)$/, FINE: Array<[RegExp, RegExp, number]> = [
  // built as one
  [/^(wall|arcade|pier)$/, MASONRY, Infinity], [/^(bench|sill)$/, /^(bench|sill|shafts)$/, Infinity],
  // set into the wall or against a pier
  [/^wall$/, /^(tablet|epitaph|door|grille|confessional|altar|organ foot|winged altar)$/, Infinity], [/^pier$/, /^(altar|pulpit)$/, Infinity], [/^bench$/, /^(tablet|epitaph)$/, 0],
  [/^(pier|wall)$/, /^grille$/, Infinity], [/^bench$/, /^arches$/, 400],
  // carved into it, or leaning out of its windows
  [/^epitaph$/, /^epitaph\/=/, Infinity], [/^stalls$/, /^stalls\/=(prophet|scroll):/, Infinity], [/^pulpit$/, /^pulpit\/=(ambrose|gregory|jerome|augustine):/, Infinity], [/^pulpit/, /^pulpit\/=/, 400],
  // one piece of stucco: heads among clouds and rays; a scan with its cross in a larger one
  [/\/glory/, /\/glory\/=/, Infinity], [/^crucified$/, /^crucified\/=/, Infinity], [/\/crucifix$/, /\/crucifix\/=/, Infinity], [/^arches$/, /^arches\/=/, Infinity], [/^wall$/, /^jambs$/, Infinity],
  // outside, behind it all
  [/./, /^cover$/, Infinity],
  // pieces that are joined
  [/\/festoon$/, /\/festoon$/, 120],
  [/^grille$/, /^grille$/, 1500], [/rail$/, /rail$/, 400], [/^pew$/, /^pew$/, 40],
];
const root = process.env.ROOT!, all = process.argv.includes('all');
const names: string[] = [], ids = new Map<string, number>();
const id = (n: string) => { let i = ids.get(n); if (i === undefined) { i = names.push(n) - 1; ids.set(n, i); } return i; };
// cell -> first thing there; further ones in a list
const SIZE = 1 << 24, cells = new Float64Array(SIZE), who = new Uint16Array(SIZE);
let filled = 0;
const pairs = new Map<number, { n: number; lo: number[]; hi: number[] }>();
const more = new Map<number, number[]>();
function put(thing: number, x: number, y: number, z: number) {
  const [i, j, k] = [Math.round((x + 40) / CELL), Math.round((y + 2) / CELL), Math.round((z + 40) / CELL)];
  const key = i + 8192 * (j + 2048 * k) + 1;
  let h = Math.imul(i, 73856093) ^ Math.imul(j, 19349663) ^ Math.imul(k, 83492791);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  h = (h ^ (h >>> 13)) >>> 8;
  while (cells[h] && cells[h] !== key) h = (h + 1) & (SIZE - 1);
  if (!cells[h]) { cells[h] = key; who[h] = thing; if (++filled > SIZE * 0.85) throw new Error('too many cells'); return; }
  if (who[h] === thing) return;
  const l = more.get(h);
  if (l?.includes(thing)) return;
  for (const o of [who[h], ...(l ?? [])]) {
    const p = o * 65536 + thing;
    let e = pairs.get(p);
    if (!e) pairs.set(p, (e = { n: 0, lo: [9e9, 9e9, 9e9], hi: [-9e9, -9e9, -9e9] }));
    e.n++;
    e.lo[0] = Math.min(e.lo[0], x); e.lo[1] = Math.min(e.lo[1], y); e.lo[2] = Math.min(e.lo[2], z);
    e.hi[0] = Math.max(e.hi[0], x); e.hi[1] = Math.max(e.hi[1], y); e.hi[2] = Math.max(e.hi[2], z);
  }
  if (l) l.push(thing); else more.set(h, [thing]);
}
// which blocks of 20 cm hold more than one thing: only there it pays to look closely
const B = 0.2, NX = 580, NY = 150, NZ = 340, first = new Uint16Array(NX * NY * NZ), many = new Uint8Array(NX * NY * NZ);
const block = (x: number, y: number, z: number) => Math.floor((x + 36) / B) + NX * (Math.floor((y + 1) / B) + NY * Math.floor((z + 34) / B));
let close = false;
function fill(thing: number, l: ArrayLike<number>, t: number) {
  // from the corner where the two shorter sides meet, so that slivers take few steps
  const side = (p: number, q: number) => Math.sqrt((l[t + p] - l[t + q]) ** 2 + (l[t + p + 1] - l[t + q + 1]) ** 2 + (l[t + p + 2] - l[t + q + 2]) ** 2);
  const ab = side(0, 3), bc = side(3, 6), ca = side(6, 0);
  const [o, p, q, lp, lq] = ab >= bc && ab >= ca ? [6, 0, 3, ca, bc] : bc >= ca ? [0, 3, 6, ab, ca] : [3, 0, 6, ab, bc];
  const step = close ? CELL * 0.7 : B * 0.24, m = Math.max(1, Math.ceil(lp / step)), n = Math.max(1, Math.ceil(lq / step));
  const x0 = l[t + o], y0 = l[t + o + 1], z0 = l[t + o + 2], ux = l[t + p] - x0, uy = l[t + p + 1] - y0, uz = l[t + p + 2] - z0, vx = l[t + q] - x0, vy = l[t + q + 1] - y0, vz = l[t + q + 2] - z0;
  for (let i = 0; i <= m; i++) {
    const u = i / m, last = Math.ceil((1 - u) * n);
    for (let j = 0; j <= last; j++) {
      const v = Math.min(1 - u, j / n), x = x0 + ux * u + vx * v, y = y0 + uy * u + vy * v, z = z0 + uz * u + vz * v, c = block(x, y, z);
      if (close) { if (many[c]) put(thing, x, y, z); }
      else if (!first[c]) first[c] = thing + 1;
      else if (first[c] !== thing + 1) many[c] = 1;
    }
  }
}
const k = new FineKit(), soup: number[][] = [];
const broken = new Set<string>();
const shell = new Map<string, number[]>();
k.heed = (thing, a, b, c, tint) => {
  // a corner that is nowhere, or a normal that is none, stops the bake
  if (![...a, ...b, ...c].every(Number.isFinite)) { if (!broken.has(thing)) console.log(`no such place in ${thing}: ${[a, b, c].map((p) => p.map((v) => v.toFixed(2)).join(' ')).join(', ')}`, new Error().stack?.split('\n').slice(2, 8).join('\n')); broken.add(thing); process.exitCode = 1; return; }
  if (!thing) {
    const key = tint.includes(':') ? tint.split(':')[0] : 'plain';
    if (!shell.has(key)) shell.set(key, []);
    shell.get(key)!.push(...a, ...b, ...c);
    return;
  }
  const i = id(thing), l = (soup[i] ??= []);
  l.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
};
layout(k);
const say = (s: string) => console.log(`${process.uptime().toFixed(0)} s  ${s}`);
say('drawn');
const shapes = new Map<string, Awaited<ReturnType<typeof triangles>>>();
const figures = stands(k.figures);
for (const f of figures) if (!shapes.has(f.scan)) shapes.set(f.scan, await triangles(join(root, `public/data/scans/${f.scan}.twg`), 0.006));
// These repaired casts are closed throughout. Ludwig retains separate
// historical openings away from the foot, so inspect it with check_scan_shells.
for (const name of ['leopold', 'nepomuk']) {
  const shape = shapes.get(name);
  if (shape) checkClosedCast(name, shape.pos, shape.index);
}
const size = new Map<number, { foot: number; h: number }>();
figures.forEach((f, i) => {
  const s = shapes.get(f.scan)!, me = id(`${k.figures[i].of ?? ''}/=${k.figures[i].id}:${f.scan}#${i}`), v = new THREE.Vector3(), p: number[] = [];
  for (let q = 0; q < s.pos.length; q += 3) p.push(...v.fromArray(s.pos, q).applyMatrix4(f.place).toArray());
  size.set(me, { foot: k.figures[i].at[1], h: k.figures[i].h });
  const flip = f.place.determinant() < 0;
  const low = f.cut > -1e9 ? k.figures[i].at[1] + f.cut * k.figures[i].h : -9e9;
  for (let t = 0; t < s.index.length; t += 3) {
    const [a, b, c] = (flip ? [0, 2, 1] : [0, 1, 2]).map((e) => p.slice(s.index[t + e] * 3, s.index[t + e] * 3 + 3));
    if (Math.max(a[1], b[1], c[1]) >= low) (soup[me] ??= []).push(...a, ...b, ...c);
  }
});
const reversed = winding([...soup, ...shell.values()], [...names, ...Array.from(shell.keys(), key => 'shell ' + key)], all);
for (close of [false, true]) {
  soup.forEach((l, i) => { for (let t = 0; t < l.length; t += 9) fill(i, l, t); });
  say(close ? `${filled} cells` : `${many.reduce((n, v) => n + v, 0)} blocks`);
}
const bare = (n: string) => n.replace(/#\d+/g, '');
const rows: string[] = [];
let bad = 0;
for (const [p, e] of [...pairs].sort((a, b) => b[1].n - a[1].n)) {
  const [a, b] = [names[Math.floor(p / 65536)], names[p % 65536]];
  const statue = [a, b].some((n) => n.includes('/='));
  // parts of a thing may be in it
  if (!statue && (a.startsWith(b) || b.startsWith(a))) continue;
  const [s, t] = [bare(a), bare(b)];
  // a corner that just touches
  if (e.n < 12) continue;
  if (FINE.some(([x, y, n]) => e.n <= n && ((x.test(s) && y.test(t)) || (x.test(t) && y.test(s))))) continue;
  // a statue stands on something
  const st = size.get(Math.floor(p / 65536)) ?? size.get(p % 65536);
  if (st && e.hi[1] < st.foot + 0.08 * st.h + 0.03) continue;
  bad++;
  rows.push(`${String(e.n).padStart(6)}  ${s}  ×  ${t}   x ${e.lo[0].toFixed(2)}…${e.hi[0].toFixed(2)}  y ${e.lo[1].toFixed(2)}…${e.hi[1].toFixed(2)}  d ${(e.lo[2] - 0.8).toFixed(2)}…${(e.hi[2] - 0.8).toFixed(2)}`);
}
if (all) console.log(rows.join('\n'));
else {
  const kinds = new Map<string, [number, number, string]>();
  for (const r of rows) { const [n, t, ...o] = [Number(r.slice(0, 6)), r.slice(8).split('   x ')[0], r.split('   x ')[1]]; const e = kinds.get(t); if (e) { e[0]++; e[1] += n; } else kinds.set(t, [1, n, o[0]]); }
  for (const [t, [n, c, w]] of [...kinds].sort((a, b) => b[1][1] - a[1][1])) console.log(`${String(n).padStart(4)} times ${String(c).padStart(6)} cells  ${t}   x ${w}`);
}
console.log(`${names.length} things, ${filled} cells, ${bad} pairs run into each other`);
process.exit(bad || reversed || broken.size ? 1 : 0);

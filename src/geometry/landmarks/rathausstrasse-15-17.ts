import * as THREE from 'three';
import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part, type Win } from '../heroes/iconicKit';
import { crest } from '../heroes/edgeKit';
import { corbels, spot } from './arkaden/kit';
import { arabesque, dir, escutcheon, pecked, skylight, stack, turn } from './einzelhaus/kit';
import { snug } from './einzelhaus/snug';
import { bevel, clearStamps, hash, stamp, teeth } from './palais-ephrussi/kit';
import { fan, field, fourth, frieze, glazing, HW, LIGHT, LOW, P, pier, ROWS, rough, second, stud, third, top, TRIM, WALL, win } from './rathausstrasse-15-17/order';
import { cloth, oriel, portal } from './rathausstrasse-15-17/parts';
import * as survey from './rathausstrasse-15-17/survey';

/**
 * Rathausstraße 15 and 17: one front, mirrored about its middle.
 * Plan, eaves, portal pedestals and roof planes: Vienna's building model; roof lights, corner terraces: orthophoto of 2025
 * (data.wien.gv.at). Front: "Rathausstrasse 15-17 - 1" and "- 2" and "Rathausstr17" on Wikimedia Commons; window axes and all heights
 * were measured in them through a camera fitted to the surveyed plan. The Grillparzerstraße repeats the order of the Liebiggasse.
 */
interface Front { a: Pt2; b: Pt2; axes: number[]; corners: Array<{ x: number; s: 1 | -1 }>; gates: number[]; step: number; hotel: (x: number) => boolean }
const row = (x: number, n: number, pitch = P): number[] => Array.from({ length: n }, (_, i) => x + i * pitch);
/** breadth of the corner piece that stands a little before the front, and of the pecked strip at its end */
const [CORNER, STRIP] = [6.66, 0.66];
const [SW, SM, SE, E0, NE, N0, NW]: Pt2[] = [[-1001.4, -751.17], [-985.46, -748.03], [-978.86, -746.35], [-977.84, -747.04], [-964.23, -816.32], [-964.93, -817.32], [-989.0, -821.66]];
void SM;
// the south front in one line; its corner piece stands 0.36 m out
const SE0: Pt2 = spot(SW, SM, 23.0);
const EAST = Math.hypot(NE[0] - E0[0], NE[1] - E0[1]);
const FRONTS: Front[] = [
  { a: SW, b: SE0, axes: row(1.66, 5, 2.92), corners: [{ x: 23.0, s: -1 }], gates: [], step: 0.36, hotel: () => false },
  { a: E0, b: NE, axes: row(EAST / 2 - 9.5 * P, 20), corners: [{ x: 0, s: 1 }, { x: EAST, s: -1 }], gates: [EAST / 2 - 5 * P, EAST / 2 + 5 * P], step: 0.15, hotel: (x) => x > EAST / 2 },
  { a: N0, b: NW, axes: row(8.03, 6), corners: [{ x: 0, s: 1 }], gates: [], step: 0.15, hotel: () => true },
];

function front(p: Part, l: number, f: Front): void {
  const gate = (x: number, d: number): boolean => f.gates.some((g) => Math.abs(x - g) < d);
  const [first, last] = [f.corners.some((c) => !c.x) ? CORNER : 0, f.corners.some((c) => c.x) ? l - CORNER : l];
  const open = f.axes.filter((x) => !gate(x, 1.6));
  // cuts of the wall at the gates
  const parts: Pt2[] = [];
  let at = first;
  for (const g of f.gates) { parts.push([at, g - 1.3]); at = g + 1.3; }
  parts.push([at, last]);
  for (const [a, b] of parts) {
    const xs = open.filter((x) => x > a && x < b);
    // smooth foot, pecked courses, shop windows or barred lights
    const low = xs.map((x) => win(x, ROWS.shop));
    p.wall(LOW, a, b, 0.0, 3.3, low, 0, 0.36);
    p.box(LOW, a, b, 0.0, 0.98, 0, 0.09); p.quad(LOW, [a, 0.98, 0.09], [b, 0.98, 0.09], [b, 1.05, 0], [a, 1.05, 0]);
    rough(p, LOW, a + 0.01, b - 0.01, 1.07, 3.2, 0.425, 1.05, [...low.map((w) => ({ ...w, w: w.w + 0.04, hi: 2.62 })), ...low.map((w) => ({ ...w, w: 1.3, lo: 2.6, hi: 3.3 }))]);
    for (const w of low) {
      fan(p, w.x, 2.6, 0.56, 2, 0.1);
      if (f.hotel(w.x)) { p.pane(w, -0.32, '#33363a', 1, 1, 0.06, '#54646a'); p.box('#33363a', w.x - HW, w.x + HW, 0.98, 1.09, -0.32, 0.1, true); }
      else { p.pane(w, -0.34, '#3b3a37', 2, 0, 0.06, '#262c30'); p.detail(0.03, () => { for (let i = 0; i <= 8; i++) p.limb('#1f2123', [w.x - HW + 0.06 + (i * (2 * HW - 0.12)) / 8, 1.07, -0.08], [w.x - HW + 0.06 + (i * (2 * HW - 0.12)) / 8, 2.58, -0.08], 0.014, 0.014, 4); for (const y of [1.3, 2.3]) p.box('#1f2123', w.x - HW, w.x + HW, y, y + 0.03, -0.095, -0.06); }); }
    }
    // band of pointed stones
    p.wall(LOW, a, b, 3.3, 4.24, [], 0, 0);
    const n = Math.round((b - a) / 0.42);
    p.detail(0.09, () => { for (let i = 0; i < n; i++) { const x = a + ((i + 0.5) * (b - a)) / n; const h = (b - a) / n / 2 - 0.012; const o: Pt2[] = [[-h, -0.21], [h, -0.21], [h, 0.21], [-h, 0.21]]; o.forEach((u, k) => { const v = o[(k + 1) % 4]; p.tri(TRIM, [x + u[0], 3.94 + u[1], 0.02], [x + v[0], 3.94 + v[1], 0.02], [x, 3.94, 0.16], [0.8, 0.95, 1.06, 0.95][k]); }); } });
    // first storey
    const one = xs.map((x) => win(x, ROWS.first));
    p.wall(LOW, a, b, 4.2, 7.3, one, 0, 0.32);
    let x0 = a + 0.05;
    for (const w of [...one, null]) { const x1 = w ? w.x - HW : b - 0.05; if (x1 - x0 > 0.35) pier(p, x0, x1, 4.26, 6.2, [x0 > a + 0.1, !!w]); if (w) x0 = w.x + HW; }
    rough(p, LOW, a + 0.01, b - 0.01, 6.22, 7.06, 0.28, 0.72, one.map((w) => ({ ...w, w: 2.0, lo: 6.1, hi: 6.92 })), 0, 0.05);
    for (const w of one) { glazing(p, w); fan(p, w.x, 6.2, 0.78, 3); }
  }
  // second storey runs on over the portals
  const two = f.axes.map((x) => win(x, ROWS.second));
  p.wall(WALL, first, last, 7.0, 12.2, two, 0, 0.32);
  let x0 = first + 0.04;
  for (const w of [...two, null]) {
    const x1 = w ? w.x - HW - 0.34 : last - 0.04;
    if (x1 - x0 > 0.25) { const n = 9; for (let i = 0; i < n; i++) { const [y0, h] = [8.72 + (i * 2.5) / n, 2.5 / n]; const m = (x0 + x1) / 2; const k = i % 2 ? (x1 - x0) * 0.27 : (x1 - x0) / 2 - 0.02; if (i % 2) { bevel(p, LIGHT, [[m - k, y0 + 0.012], [m + k, y0 + 0.012], [m + k, y0 + h - 0.012], [m - k, y0 + h - 0.012]], 0, 0.11, 0.03); for (const s of [-1, 1]) { const u = [m + s * (k + 0.05), m + s * ((x1 - x0) / 2 - 0.02)].sort((a, b) => a - b); if (u[1] - u[0] > 0.08) pecked(p, TRIM, u[0], u[1], y0 + 0.012, y0 + h - 0.012, 0, 0.04, i); } } else pecked(p, TRIM, m - k, m + k, y0 + 0.012, y0 + h - 0.012, 0, 0.06, i); } }
    if (w) x0 = w.x + HW + 0.34;
  }
  for (const w of two) { glazing(p, w); second(p, w.x); }
  // two light storeys
  const three = f.axes.map((x) => win(x, ROWS.third));
  const four = f.axes.map((x) => win(x, ROWS.fourth));
  p.wall(WALL, first, last, 12.2, 17.6, three, 0, 0.3);
  p.wall(WALL, first, last, 17.6, 22.4, four, 0, 0.3);
  for (const w of [...three, ...four]) glazing(p, w, -0.28);
  for (const x of f.axes) {
    third(p, x); fourth(p, x);
    if (gate(x, 1.6)) continue;
    p.flat(TRIM, x - 0.7, x + 0.7, 12.72, 13.12, 0.01, 0.75); p.balustrade(TRIM, x - 0.7, x + 0.7, 12.7, 0.5, 0.1, 0.2, 0.18);
  }
  p.box(TRIM, first, last, 13.14, 13.24, 0, 0.12);
  // attic storey with pairs of arches
  const tops = f.axes.flatMap((x) => [-1, 1].map((s): Win => ({ x: x + s * 0.42, w: 0.54, lo: ROWS.top[0], hi: ROWS.top[1], arch: true })));
  p.wall(LIGHT, first, last, 22.4, 25.5, tops, 0, 0.28);
  for (const w of tops) p.pane(w, -0.24, SASH_TOP, 1, 2, 0.05, '#37444d');
  for (const x of f.axes) top(p, x);
  const gaps = [first, ...f.axes, last];
  for (let i = 0; i + 1 < gaps.length; i++) { const [a, b] = [gaps[i] + (i ? 1.16 : 0.1), gaps[i + 1] - (i + 2 < gaps.length ? 1.16 : 0.1)]; if (b - a > 0.3) field(p, (a + b) / 2, b - a); }
  under(p, first, last, 0);
  for (const c of f.corners) { const q = new Part(); wing(q, f.hotel(c.x) ? 1 : 0); if (c.s > 0) p.add(q, c.x, 0, f.step); else mirrored(p, q, c.x, f.step); }
  for (const g of f.gates) portal(p, g, f.hotel(g));
}
const SASH_TOP = '#4b443c';

/** frieze and brackets under the main cornice */
function under(p: Part, x0: number, x1: number, z: number): void {
  const q = new Part();
  const n = Math.round((x1 - x0) / (P / 4));
  const w = (x1 - x0) / n;
  corbels(q, TRIM, 0, x1 - x0, 24.66, 25.5, 0.62, w, 0.24, false);
  for (let i = 0; i + 1 < n; i++) frieze(q, (i + 1) * w, i);
  q.detail(0.1, () => { for (let i = 0; i < n; i++) q.box(TRIM, (i + 0.5) * w - 0.12, (i + 0.5) * w + 0.12, 25.42, 25.54, 0.6, 0.82, true); });
  p.add(q, x0, 0, z);
}

/** the corner piece is drawn for a corner on the left and turned over for one on the right */
function mirrored(p: Part, q: Part, x: number, z: number): void {
  for (let i = 0; i < q.pos.length; i += 9) {
    const [a, b, c] = [0, 3, 6].map((k) => [-q.pos[i + k], q.pos[i + k + 1], q.pos[i + k + 2]]);
    q.pos.splice(i, 9, ...a, ...c, ...b);
  }
  q.rooms.forEach((r, i) => { if (r?.length === 6) q.rooms[i] = [r[0], r[1], r[4], r[5], r[2], r[3]]; });
  p.add(q, x, 0, z);
}

/** corner piece from the rounded corner to the pecked strip, with the oriel in it */
function wing(p: Part, hotel: number): void {
  const [m, l] = [3.43, CORNER];
  const shop: Win = hotel ? win(m, [1.07, 2.75]) : win(m, [0.55, 2.8]);
  p.wall(LOW, 0, l, 0, 3.3, [shop], 0, 0.36);
  p.box(LOW, 0, shop.x - HW - 0.02, 0, 0.98, 0, 0.09); p.box(LOW, shop.x + HW + 0.02, l, 0, 0.98, 0, 0.09); if (hotel) p.box(LOW, shop.x - HW - 0.02, shop.x + HW + 0.02, 0, 0.98, 0, 0.09);
  p.quad(LOW, [0, 0.98, 0.09], [l, 0.98, 0.09], [l, 1.05, 0], [0, 1.05, 0]);
  rough(p, LOW, 0.01, l - 0.01, 1.07, 3.2, 0.425, 1.05, [{ ...shop, w: shop.w + 0.04, hi: 2.77 }, { ...shop, w: 1.3, lo: 2.7, hi: 3.3 }]);
  fan(p, m, 2.8, 0.36, 2, 0.1);
  if (hotel) p.pane(shop, -0.32, '#33363a', 1, 1, 0.06, '#54646a'); else { p.pane(shop, -0.34, '#3b3a37', 2, 0, 0.06, '#262c30'); p.detail(0.03, () => { for (let i = 0; i <= 8; i++) p.limb('#1f2123', [m - HW + 0.06 + i * 0.126, 0.55, -0.08], [m - HW + 0.06 + i * 0.126, 2.76, -0.08], 0.014, 0.014, 4); }); }
  // band with points between posts
  p.wall(LOW, 0, l, 3.3, 4.24, [], 0, 0);
  for (const [a, b] of [[0.1, 1.75], [2.45, 4.4], [5.1, l - 0.1]]) { const n = Math.round((b - a) / 0.42); for (let i = 0; i < n; i++) stud(p, a + ((i + 0.5) * (b - a)) / n, 3.94, 0.02, (b - a) / n / 2 - 0.01); }
  for (const c of [m - 1.32, m + 1.32]) { p.box(LOW, c - 0.3, c + 0.3, 3.3, 4.2, 0, 0.14); stud(p, c, 3.94, 0.14, 0.15); }
  // storey of the atlantes
  const one = win(m, [4.2, 6.3], 1.2);
  p.wall(LOW, 0, l, 4.2, 7.3, [one], 0, 0.32);
  glazing(p, one);
  fan(p, m, 6.3, 0.7, 3);
  rough(p, LOW, 0.01, l - 0.01, 4.26, 7.06, 0.35, 1.0, [{ ...one, w: 1.3 }, { ...one, w: 2.1, lo: 6.2, hi: 7.0 }, ...[-1, 1].map((s) => ({ x: m + s * 1.32, w: 0.56, lo: 4.2, hi: 5.5 }))], 0, 0.07);
  // flat courses beside the oriel, pecked ones towards the corner
  p.wall(WALL, 0, l, 7.0, 12.2, [], 0, 0);
  rough(p, TRIM, 0.01, m - 1.72, 8.24, 11.9, 0.365, 1.2, [], 0, 0.06);
  rough(p, TRIM, m + 1.72, l - 0.01, 8.24, 11.9, 0.365, 0.9, [], 0, 0.06);
  p.wall(WALL, 0, l, 12.2, 22.4, [], 0, 0);
  // toothed strip up to the attic
  const n = 26;
  for (let i = 0; i < n; i++) { const [y, h] = [12.75 + (i * 8.95) / n, 8.95 / n]; pecked(p, TRIM, l - STRIP + (i % 2 ? 0.02 : -0.12), l - 0.01, y + 0.02, y + h - 0.02, 0, 0.06, i); }
  oriel(p, m, 0);
  // attic over the oriel: pair of arches under a carved arch, tall carved fields beside it
  const pair = [-0.42, 0.42].map((u): Win => ({ x: m + u, w: 0.54, lo: 22.75, hi: 24.25, arch: true }));
  p.wall(LIGHT, 0, l, 22.4, 25.5, pair, 0, 0.28);
  for (const w of pair) p.pane(w, -0.24, SASH_TOP, 1, 2, 0.05, '#37444d');
  top(p, m);
  const line = Array.from({ length: 13 }, (_, i): Pt2 => { const a = (i / 12) * Math.PI; return [-Math.cos(a) * 1.28, Math.sin(a) * 0.62]; });
  p.run([[m - 1.34, 0], [m + 1.34, 0]], [[0.02, 24.42], [0.14, 24.46], [0.2, 24.56], [0.2, 24.62], [0, 24.66]], TRIM);
  crest(p, TRIM, m, 24.62, line, 0, 0.2, 0.08, TRIM); crest(p, TRIM, m, 24.7, line, 0, 0.32, 0.08);
  escutcheon(p, TRIM, m, 24.96, 0.1, 0.62, 0.66);
  for (const s of [-1, 1]) arabesque(p, TRIM, m + s * 0.72, 24.82, 0.06, 0.62, 0.3, 0.06);
  for (const x of [0.36, l - 0.42]) { p.box(TRIM, x - 0.26, x + 0.26, 22.44, 24.5, 0, 0.07); arabesque(p, TRIM, x, 23.45, 0.07, 0.36, 1.7, 0.05); p.box(TRIM, x - 0.3, x + 0.3, 24.36, 24.5, 0, 0.13); p.box(TRIM, x - 0.3, x + 0.3, 22.42, 22.6, 0, 0.13); }
  field(p, 1.52, 1.4); field(p, l - 1.42, 1.2);
  const a = new Part(); under(a, 0.02, m - 1.4, 0); under(a, m + 1.4, l - 0.02, 0); p.add(a, 0, 0, 0);
}

/** narrow rounded face of the corner: a panel of pecked blocks the full height that swells a little */
function corner(p: Part, l: number, banner: boolean): void {
  p.wall(LOW, 0, l, 0, 7.3, [], 0, 0); p.wall(WALL, 0, l, 7.3, 25.5, [], 0, 0);
  const [a, b] = [0.12, l - 0.12];
  const bow = (x: number): number => 0.1 + 0.1 * Math.sin((Math.PI * (x - a)) / (b - a));
  const block = (y0: number, y1: number, x0: number, x1: number, r: number): void => { const q = new Part(); const n = 3; for (let i = 0; i < n; i++) pecked(q, y1 < 7.4 ? LOW : TRIM, x0 + ((x1 - x0) * i) / n + (i ? 0 : 0.01), x0 + ((x1 - x0) * (i + 1)) / n - (i === n - 1 ? 0.01 : 0), y0 + 0.015, y1 - 0.015, 0, 0.05, r + i); for (let i = 0; i < q.pos.length; i += 3) q.pos[i + 2] += q.pos[i + 2] > 0.001 ? bow(q.pos[i]) : 0; p.add(q, 0, 0, 0); };
  p.box(LOW, a - 0.06, b + 0.06, 0, 1.02, 0, 0.2);
  for (const [y0, y1, h] of [[1.07, 3.2, 0.425], [4.26, 7.06, 0.35], [8.24, 11.9, 0.365], [12.75, 21.7, 0.345]]) { const n = Math.round((y1 - y0) / h); for (let i = 0; i < n; i++) { const w = y0 > 12 && i % 2 ? 0.1 : 0; block(y0 + (i * (y1 - y0)) / n, y0 + ((i + 1) * (y1 - y0)) / n, a - 0.1 + w, b + 0.1 - w, i); } }
  for (const x of [0.2, l - 0.2]) { p.box(TRIM, x - 0.14, x + 0.14, 22.44, 24.5, 0, 0.08); }
  p.box(LIGHT, 0.34, l - 0.34, 22.6, 24.4, 0, 0.05);
  if (banner) { p.add((() => { const q = new Part(); cloth(q, l / 2, 13.0, 21.5, 1.0); return q; })(), 0, 0, 0.34); for (const y of [12.95, 21.55]) p.box('#59616a', l / 2 - 0.56, l / 2 + 0.56, y - 0.05, y + 0.05, 0.05, 0.42, true); }
}

export default (data: CityData): HeroModuleResult => {
  clearStamps();
  const p = new Part();
  for (const f of FRONTS) p.on(f.a, f.b, (q, l) => front(q, l, f));
  // outline of the street fronts with the corner pieces standing out
  const [S, E, N] = FRONTS;
  const len = (f: Front): number => Math.hypot(f.b[0] - f.a[0], f.b[1] - f.a[1]);
  const on = (f: Front, x: number, d: number): Pt2 => spot(f.a, f.b, x, d);
  const [sl, el] = [len(S), len(E)];
  const path: Pt2[] = [on(S, 0, 0), on(S, sl - CORNER, 0), on(S, sl - CORNER, S.step), on(S, sl, S.step), on(E, 0, E.step), on(E, CORNER, E.step), on(E, CORNER, 0), on(E, el - CORNER, 0), on(E, el - CORNER, E.step), on(E, el, E.step), on(N, 0, N.step), on(N, CORNER, N.step), on(N, CORNER, 0), on(N, len(N), 0)];
  // walls that turn the corner piece back to the front
  for (const [a, b] of [[1, 2], [5, 6], [7, 8], [11, 12]]) p.on(path[a], path[b], (q, l) => q.wall(WALL, 0, l, 0, 25.6, [], 0, 0));
  p.on(path[3], path[4], (q, l) => corner(q, l, false));
  p.on(path[9], path[10], (q, l) => corner(q, l, true));
  // courses that run round the whole house; the portals interrupt the lower ones
  const gates = E.gates.map((g): Pt2 => [g - 1.32, g + 1.32]);
  const low: Pt2[][] = [[...path.slice(0, 7), on(E, gates[0][0], 0)], [on(E, gates[0][1], 0), on(E, gates[1][0], 0)], [on(E, gates[1][1], 0), ...path.slice(7)]];
  for (const o of low) {
    p.run(o, [[0, 3.16], [0.06, 3.2], [0.14, 3.24], [0.2, 3.34], [0.21, 3.46], [0.16, 3.56], [0.1, 3.62], [0.12, 3.68], [0.05, 3.72], [0.03, 3.73]], LOW);
    p.run(o, [[0.02, 4.14], [0.1, 4.16], [0.14, 4.22], [0.14, 4.27], [0, 4.3]], TRIM);
  }
  // grooved frieze under the first cornice
  p.run(path, [[0, 7.04], [0.06, 7.06], [0.09, 7.12], [0.04, 7.16], [0.04, 7.58], [0.1, 7.62], [0.1, 7.72], [0.3, 7.78], [0.32, 7.9], [0.4, 7.98], [0.4, 8.08], [0, 8.18]], TRIM);
  teeth(p, TRIM, path, 7.6, 7.72, 0.08, 0.26, 0.26);
  for (let i = 0; i + 1 < path.length; i++) p.on(path[i], path[i + 1], (q, l) => { const n = Math.round(l / 0.62); if (l > 0.6) q.detail(0.05, () => { for (let k = 0; k < n; k++) for (const e of [-0.09, 0, 0.09]) q.box(TRIM, ((k + 0.5) * l) / n + e - 0.03, ((k + 0.5) * l) / n + e + 0.03, 7.2, 7.54, 0.04, 0.075); }); });
  p.run(path, [[0, 8.56], [0.07, 8.58], [0.12, 8.64], [0.12, 8.7], [0, 8.74]], TRIM);
  // cornice on small blocks under the light storeys
  p.run(path, [[0, 11.86], [0.05, 11.9], [0.05, 11.98], [0.12, 12.04], [0.12, 12.26], [0.36, 12.3], [0.38, 12.42], [0.48, 12.54], [0.48, 12.62], [0, 12.7]], TRIM);
  teeth(p, TRIM, path, 12.1, 12.26, 0.1, 0.32, 0.36);
  // belt with a carved band below the attic storey
  p.run(path, [[0, 21.68], [0.06, 21.72], [0.06, 21.82], [0.1, 21.86], [0.12, 22.0], [0.1, 22.1], [0.2, 22.18], [0.24, 22.3], [0.24, 22.36], [0.05, 22.44]], TRIM);
  teeth(p, TRIM, path, 21.86, 21.98, 0.08, 0.15, 0.17);
  p.run(path, [[0, 24.5], [0.07, 24.52], [0.09, 24.6], [0.03, 24.64]], TRIM);
  // main cornice
  p.run(path, [[0, 25.44], [0.1, 25.48], [0.1, 25.54], [0.84, 25.56], [0.84, 25.76], [0.9, 25.8], [1.0, 26.0], [1.0, 26.08], [0.6, 26.14], [-0.3, 26.24]], [TRIM, TRIM, TRIM, TRIM, TRIM, TRIM, TRIM, TRIM, 'metal#8b8f8d']);
  // lowest strip of the roof: the survey's planes end in steps behind the gutter
  const eave = (o: Pt2[], y0: number, y1: number): void => p.run(o, [[-0.1, 26.1], [-0.12, y0], [-1.6, y1], [-1.62, y0 - 0.2]], 'seam#6d7272');
  eave([on(S, 0, 0), on(S, sl - CORNER + 0.3, 0)], 26.34, 27.06); eave([on(E, CORNER - 0.3, 0), on(E, el - CORNER + 0.3, 0)], 26.46, 27.14); eave([on(N, CORNER - 0.3, 0), on(N, len(N), 0)], 25.98, 26.84);
  // low attic on the corners
  for (const [a, b, c] of [[2, 3, 4], [8, 9, 10]]) {
    const back = (q: Pt2, r: Pt2, s: number, d: number): Pt2 => { const l = Math.hypot(r[0] - q[0], r[1] - q[1]); return spot(q, r, s < 0 ? l + s : s, d); };
    const o: Pt2[] = [back(path[a], path[b], 0.3, 0.0), path[b], path[c], back(path[c], path[c + 1], -0.3, 0.0)];
    for (let i = 0; i + 1 < o.length; i++) p.on(o[i], o[i + 1], (q, l) => { q.box(TRIM, 0, l, 25.9, 27.0, -0.55, 0.0, true); });
    p.run(o, [[0, 26.1], [0.07, 26.12], [0.07, 26.3], [0, 26.36], [0, 26.86], [0.06, 26.9], [0.14, 27.0], [0.14, 27.08], [-0.6, 27.12]], TRIM);
    const inner = o.map((q): Pt2 => q); void inner;
    for (const [q, r, s] of [[o[0], o[1], 0.35], [o[3], o[2], 0.35]] as Array<[Pt2, Pt2, number]>) { const [x, z] = spot(q, r, s, q === o[0] ? 0.24 : -0.24); const b2 = new Part(); b2.box(TRIM, -0.4, 0.4, 26.1, 27.2, -0.36, 0.36, true); b2.box(TRIM, -0.48, 0.48, 27.18, 27.32, -0.44, 0.44, true); p.add(b2, x, 0, z, turn(q, r)); }
  }
  snug(p, survey, [7, 8, 9, 10, ...Array.from({ length: 35 }, (_, i) => 11 + i)], [[1.4, 2.8], [4.4, 6.4], [8.8, 10.8], [13.4, 15.6], [18.2, 20.2], [22.8, 24.2]], { wall: '#d9d3c4', trim: '#e2dccd', sash: '#e6e2d6', tile: 'seam#6d7272', flat: '#8f8c84', side: 'seam#6d7272' }, 26.2);
  // cooling plant on the raised roof over the stairs
  for (const [x, z] of [[-977.4, -802.1], [-976.7, -805.9], [-975.9, -809.8]]) p.plant(x, z, 31.24, 1.8, 2.6, turn(E0, NE), 1, 2, 1.1);
  // floor of the small terrace cut into the roof at the north corner
  p.volume([[-968.0, -814.81], [-971.73, -815.52], [-971.37, -817.44], [-967.64, -816.74]], 24.7, 24.8, '#8a7258', null);
  // roof lights as they lie in the photograph from the air
  const u = dir(E0, NE);
  const px = (list: number[][], along: Pt2): void => list.forEach(([x, y]) => skylight(p, survey, [x / 10 - 1030, y / 10 - 832], along, 0.85, 1.15, hash(x, y) < 0.3));
  px([[627, 205], [620, 232], [615, 257], [610, 281], [605, 304], [600, 327], [596, 357], [590, 382], [587, 405], [580, 437], [577, 458], [574, 479], [566, 513], [562, 530], [553, 549], [550, 575], [546, 608], [541, 629], [537, 662], [534, 690], [527, 717], [520, 747], [514, 786]], u);
  px([[420, 117], [440, 122], [463, 127], [486, 131], [509, 136], [530, 140]], dir(N0, NW));
  px([[299, 791], [313, 795], [365, 804], [390, 808], [411, 812], [434, 817]], dir(SW, SM));
  const ry = turn(E0, NE);
  for (const [x, y, n] of [[497, 545, 4], [492, 600, 4], [486, 640, 3], [470, 700, 4], [462, 742, 3], [445, 768, 4], [380, 752, 3], [328, 742, 4], [488, 182, 3], [398, 145, 3]]) stack(p, survey, x / 10 - 1030, y / 10 - 832, 1.2, n, ry);
  const group = new THREE.Group();
  group.name = 'rathausstrasse-15-17';
  group.add(...meshes(p, data, 'context-1294'));
  clearStamps();
  return { group, emissiveMaterials: litSkins(), skipIds: [] };
};

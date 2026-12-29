import * as THREE from 'three';
import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part, type Mat, type V3, type Win } from '../heroes/iconicKit';
import { roofAt, scroll } from '../heroes/palaceKit';
import { leaf, mask, palmette, rosette } from '../heroes/ringOrnament';
import { archivolt, spot } from './arkaden/kit';
import { coursed, escutcheon, number, pecked, stack, turn } from './einzelhaus/kit';
import { snug } from './einzelhaus/snug';
import { bevel, bracket, clearStamps, hash, stamp, teeth, voussoirs } from './palais-ephrussi/kit';
import * as survey from './rockhgasse-4/survey';

/**
 * Rockhgasse 4. Plan, eaves and roof planes: Vienna's building model; the terrace before the set-back attic also in the orthophoto of 2025
 * (data.wien.gv.at). Front: "Wien 01 Rockhgasse a" and "e" on Wikimedia Commons, one from either side; heights and axes were measured in
 * the latter through a camera fitted to the surveyed plan and eaves.
 */
const [E, M0, M1, W]: Pt2[] = [[-299.26, -805.46], [-302.16, -803.61], [-309.95, -801.45], [-313.3, -803.33]];
const [ROUGH, SMOOTH, TRIM, FRAME]: Mat[] = ['#a99a80', '#dcd2bb', '#d0c5ab', '#c4b796'];
const [WINE, BROWN]: Mat[] = ['#6b3a30', '#544234'];
const GLASS = '#3a454b';
const [LOW, MEZZ, SECOND, THIRD, GALLERY]: Pt2[] = [[3.47, 5.89], [7.81, 9.61], [11.74, 14.56], [17.05, 19.49], [22.22, 24.29]];
/** tops of the floors */
const [FOOT, BELT, BELT3, BELT4, EAVE] = [2.72, 10.85, 16.98, 22.0, 25.5];

/** rough blocks with room for openings and for round arches, whose edge they follow in steps */
function rough(p: Part, x0: number, x1: number, y0: number, y1: number, h: number, len: number, holes: Win[], arches: Array<[x: number, y: number, r: number]> = [], d = 0.09): void {
  const rows = Math.round((y1 - y0) / h);
  const s = (y1 - y0) / rows;
  const cut = arches.flatMap(([x, y, r]) => Array.from({ length: rows }, (_, i): Win => { const m = Math.max(y0 + i * s, y); return { x, w: m - y < r && y0 + (i + 1) * s > y ? 2 * Math.sqrt(r * r - (m - y) ** 2) : 0, lo: y0 + i * s + 0.04, hi: y0 + (i + 1) * s - 0.04 }; })).filter((w) => w.w > 0.05);
  coursed(x0, x1, y0, y1, h, len, [...holes, ...cut], (a, b, c, e, r, i) => pecked(p, ROUGH, a + 0.014, b - 0.014, c + 0.014, e - 0.014, 0, d + 0.03 * hash(i + a, r), r));
}
/** arched lights in one frame: one, or two on a slim column, under a flat hood that swings out on side brackets */
function arched(p: Part, x: number, r: [number, number], n: 1 | 2, wood: Mat, teethed: boolean): Win[] {
  const w = n === 1 ? 1.08 : 1.0;
  const gap = n === 1 ? 0 : 0.71;
  const wins = (n === 1 ? [0] : [-gap, gap]).map((u): Win => ({ x: x + u, w, lo: r[0], hi: r[1], arch: true }));
  const spring = r[1] - w / 2;
  const half = gap + w / 2;
  for (const o of wins) {
    p.pane(o, -0.3, wood, 2, 0, 0.08, GLASS);
    archivolt(p, FRAME, o.x, spring, [[w / 2, w / 2 + 0.07, 0.04], [w / 2 + 0.07, w / 2 + 0.17, 0.08]], 0, 0, Math.PI, 16);
    bevel(p, TRIM, [[o.x - 0.07, r[1] - 0.02], [o.x + 0.07, r[1] - 0.02], [o.x + 0.1, r[1] + 0.24], [o.x - 0.1, r[1] + 0.24]], 0, 0.14, 0.02);
  }
  for (const s of [-1, 1]) {
    const c = x + s * (half + 0.13);
    p.box(FRAME, c - 0.12, c + 0.12, r[0], spring - 0.14, 0, 0.07); p.run([[c - 0.12, 0], [c + 0.12, 0]], [[0.07, spring - 0.16], [0.12, spring - 0.1], [0.12, spring - 0.02], [0, spring]], FRAME);
    p.run([[c - 0.12, 0], [c + 0.12, 0]], [[0.12, r[0]], [0.12, r[0] + 0.14], [0.07, r[0] + 0.2]], FRAME);
    // side strip up to the hood
    p.box(FRAME, c + s * 0.06 - 0.07, c + s * 0.06 + 0.07, spring, r[1] + 0.62, 0, 0.045);
    bracket(p, TRIM, c + s * 0.06, r[1] + 0.3, r[1] + 0.72, 0, 0.26, 0.17);
  }
  if (n === 2) {
    p.box(FRAME, x - 0.2, x + 0.2, r[0], spring, -0.28, -0.06);
    p.lathe(TRIM, [[0.15, r[0]], [0.15, r[0] + 0.12], [0.11, r[0] + 0.17], [0.13, r[0] + 0.22], [0.1, r[0] + 0.28], [0.1, r[0] + 1.0], [0.088, spring - 0.34], [0.12, spring - 0.31], [0.09, spring - 0.27], [0.17, spring - 0.1]], x, 0.0, 14);
    p.box(TRIM, x - 0.19, x + 0.19, spring - 0.1, spring, -0.2, 0.17, true);
    for (const s of [-1, 1]) leaf(p, TRIM, [x + s * 0.03, spring - 0.3], [x + s * 0.15, spring - 0.1], 0.5, 0.1, 0.05, s * 0.03, true);
    archivolt(p, TRIM, x, r[1] + 0.12, [[0.09, 0.15, 0.06]], 0, 0, Math.PI * 2, 14); rosette(p, TRIM, x, r[1] + 0.12, 0.01, 0.09);
  }
  // frieze and hood: narrower at the foot than at the top
  const [y, h] = [r[1] + 0.5, half + 0.32];
  p.box(FRAME, x - h + 0.06, x + h - 0.06, y - 0.02, y + 0.22, 0, 0.05);
  if (teethed) p.dentils(TRIM, x - h, x + h, y + 0.2, y + 0.32, 0.03, 0.2, 0.17, 0.09);
  p.run([[x - h, 0], [x - h, 0.02], [x + h, 0.02], [x + h, 0]], [[0, y + 0.18], [0.04, y + 0.22], [0.06, y + 0.32], [0.2, y + 0.4], [0.24, y + 0.5], [0.3, y + 0.56], [0.3, y + 0.62], [0, y + 0.7]], TRIM);
  return wins;
}
/** strip of rough stones between the parts, with a carved shield at its head */
const seam = (p: Part, x0: number, x1: number, y0: number, y1: number): void => { const n = Math.round((y1 - y0) / 0.36); for (let i = 0; i < n; i++) { const k = i % 2 ? 0.0 : 0.1; pecked(p, ROUGH, x0 + k + 0.01, x1 - k - 0.01, y0 + (i * (y1 - y0)) / n + 0.012, y0 + ((i + 1) * (y1 - y0)) / n - 0.012, 0, 0.09, i); } };
const crownOf = (p: Part, x: number, y: number): void => stamp(p, 'head', x, y, 0, (q) => { q.box(SMOOTH, -0.36, 0.36, -0.66, 0.62, 0, 0.05); escutcheon(q, TRIM, 0, 0, 0.05, 0.56, 0.74); palmette(q, TRIM, 0, 0.3, 0.06, 0.44, 0.3, 0.08, 7); leaf(q, TRIM, [0, -0.36], [0, -0.66], 0.45, 0.05, 0.07, 0, true); });
/** row of open and blind arches on columns under the eaves */
function gallery(p: Part, l: number, xs: number[], open: (i: number) => boolean): Win[] {
  const w = 0.82;
  const spring = GALLERY[1] - w / 2;
  const all = xs.map((x): Win => ({ x, w, lo: GALLERY[0], hi: GALLERY[1], arch: true }));
  p.wall(SMOOTH, 0, l, BELT4, EAVE - 0.4, all, 0, 0.3);
  // no light through the fold where a blind arch comes up to it
  for (const x of [0.001, l - 0.001]) p.box(SMOOTH, x - 0.06, x + 0.06, BELT4, EAVE - 0.4, -0.5, -0.012, true);
  all.forEach((o, i) => {
    if (open(i)) p.pane(o, -0.28, BROWN, 2, 0, 0.065, GLASS);
    else { p.flat(SMOOTH, o.x - w / 2, o.x + w / 2, o.lo, spring, -0.2, 0.9); p.arc(SMOOTH, o.x, spring, 0.001, w / 2, -0.3, -0.2, 0, Math.PI, 14); archivolt(p, TRIM, o.x, 23.05, [[0.14, 0.22, 0.05]], -0.2, 0, Math.PI * 2, 14); rosette(p, TRIM, o.x, 23.05, -0.19, 0.13); }
    archivolt(p, TRIM, o.x, spring, [[w / 2, w / 2 + 0.06, 0.05], [w / 2 + 0.06, w / 2 + 0.14, 0.1]], 0, 0, Math.PI, 14);
  });
  const cols = [xs[0] - 0.57, ...xs.slice(1).map((x, i) => (x + xs[i]) / 2), xs[xs.length - 1] + 0.57];
  for (const c of cols) if (c > 0.1 && c < l - 0.1) stamp(p, 'gcol', c, 0, 0, (q) => {
    q.box(TRIM, -0.15, 0.15, GALLERY[0], GALLERY[0] + 0.2, -0.05, 0.2, true);
    q.lathe(TRIM, [[0.13, GALLERY[0] + 0.2], [0.14, GALLERY[0] + 0.25], [0.1, GALLERY[0] + 0.3], [0.098, GALLERY[0] + 0.8], [0.082, spring - 0.3], [0.105, spring - 0.28], [0.085, spring - 0.25], [0.15, spring - 0.09]], 0, 0.06, 12);
    q.box(TRIM, -0.17, 0.17, spring - 0.09, spring, -0.05, 0.22, true);
    q.detail(0.05, () => { for (const s of [-1, 1]) leaf(q, TRIM, [s * 0.03, spring - 0.26], [s * 0.13, spring - 0.1], 0.5, 0.14, 0.05, s * 0.03, true); });
  });
  return all;
}

/** narrow end of the front: one window on every floor */
function side(p: Part, l: number, garage: boolean): void {
  const c = l / 2 + (garage ? -0.1 : 0.05);
  const low: Win = { x: c, w: 1.08, lo: LOW[0], hi: LOW[1], arch: true };
  const mezz: Win = { x: c, w: 1.12, lo: MEZZ[0], hi: MEZZ[1] };
  const cell: Win = garage ? { x: c, w: 2.1, lo: 0.0, hi: 2.35 } : { x: c, w: 0.92, lo: 0.6, hi: 1.93 };
  const [two, three] = [[SECOND[0], SECOND[1]], [THIRD[0], THIRD[1]]].map(([lo, hi]): Win => ({ x: c, w: 1.08, lo, hi, arch: true }));
  p.wall(ROUGH, 0, l, 0, FOOT, [cell], 0, garage ? 0.7 : 0.36);
  p.wall(ROUGH, 0, l, FOOT, 7.0, [low], 0, 0.34);
  p.wall(ROUGH, 0, l, 7.0, BELT, [mezz], 0, 0.34);
  p.wall(SMOOTH, 0, l, BELT, 16.0, [two], 0, 0.32); p.wall(SMOOTH, 0, l, 16.0, BELT4, [three], 0, 0.32);
  // rough courses
  const wide: Win = { ...cell, w: cell.w + 0.5, lo: 0, hi: cell.hi + 0.3 };
  rough(p, 0.01, l - 0.01, 0.62, FOOT - 0.16, 0.38, 0.95, [wide]);
  rough(p, 0.01, l - 0.01, FOOT + 0.2, 7.3, 0.36, 0.9, [{ ...low, w: 1.42, hi: LOW[1] - 0.54 }], [[c, LOW[1] - 0.54, 1.3]]);
  voussoirs(p, ROUGH, c, LOW[1] - 0.54, 0.76, 1.29, 6, 0, 0.13, 99, 0.14); bevel(p, ROUGH, [[c - 0.09, LOW[1] + 0.2], [c + 0.09, LOW[1] + 0.2], [c + 0.17, LOW[1] + 0.84], [c - 0.17, LOW[1] + 0.84]], 0, 0.19, 0.03);
  rough(p, 0.01, l - 0.01, 7.3, BELT - 0.12, 0.36, 0.9, [{ ...mezz, w: 1.56, lo: 7.4, hi: 9.85 }]);
  // foot, cellar light in a smooth frame or the way into the garage
  p.box(TRIM, 0, garage ? c - 1.3 : l, 0, 0.56, 0, 0.16); if (garage) p.box(TRIM, c + 1.3, l, 0, 0.56, 0, 0.16);
  const f = garage ? 0.22 : 0.24;
  for (const s of [-1, 1]) p.box(FRAME, c + s * (cell.w / 2 + f / 2) - f / 2, c + s * (cell.w / 2 + f / 2) + f / 2, garage ? 0 : 0.4, cell.hi + f, 0, 0.1);
  p.box(FRAME, c - cell.w / 2 - f, c + cell.w / 2 + f, cell.hi, cell.hi + f + 0.04, 0, 0.12);
  if (garage) {
    p.flat('#22262a', c - 1.05, c + 1.05, 0, 2.35, -0.68); p.detail(0.05, () => { for (let i = 1; i < 9; i++) p.box('#33393d', c - 1.05, c + 1.05, i * 0.26 - 0.015, i * 0.26 + 0.015, -0.68, -0.65); });
    p.box('#ece9e0', c - 0.2, c + 0.2, 2.02, 2.24, -0.64, -0.62);
  } else { p.pane(cell, -0.34, '#3c3b38', 1, 0, 0.05, '#23282b'); p.detail(0.03, () => { for (let i = 0; i <= 7; i++) p.limb('#1f2123', [c - 0.4 + i * 0.114, 0.6, -0.08], [c - 0.4 + i * 0.114, 1.93, -0.08], 0.013, 0.013, 4); for (const y of [0.9, 1.6]) p.box('#1f2123', c - 0.46, c + 0.46, y, y + 0.03, -0.095, -0.06); }); }
  // ground floor window
  p.pane(low, -0.32, BROWN, 2, 0, 0.08, GLASS);
  archivolt(p, FRAME, c, LOW[1] - 0.54, [[0.54, 0.62, 0.05], [0.62, 0.75, 0.1]], 0, 0, Math.PI, 18);
  for (const s of [-1, 1]) p.box(FRAME, c + s * 0.645 - 0.105, c + s * 0.645 + 0.105, LOW[0], LOW[1] - 0.54, 0, 0.09);
  p.run([[c - 0.9, 0], [c - 0.9, 0.08], [c + 0.9, 0.08], [c + 0.9, 0]], [[0, LOW[0] - 0.24], [0.06, LOW[0] - 0.2], [0.14, LOW[0] - 0.08], [0.14, LOW[0]], [-0.1, LOW[0] + 0.02]], TRIM);
  p.box(FRAME, c - 0.7, c + 0.7, FOOT + 0.1, LOW[0] - 0.22, 0, 0.07);
  // plain window of the low storey
  p.pane(mezz, -0.32, BROWN, 2, 0, 0.08, GLASS);
  for (const s of [-1, 1]) p.box(FRAME, c + s * 0.66 - 0.1, c + s * 0.66 + 0.1, MEZZ[0], MEZZ[1] + 0.2, 0, 0.08);
  p.box(FRAME, c - 0.76, c + 0.76, MEZZ[1], MEZZ[1] + 0.2, 0, 0.09);
  p.run([[c - 0.84, 0], [c - 0.84, 0.08], [c + 0.84, 0.08], [c + 0.84, 0]], [[0, MEZZ[0] - 0.2], [0.06, MEZZ[0] - 0.16], [0.12, MEZZ[0] - 0.06], [0.12, MEZZ[0]], [-0.1, MEZZ[0] + 0.02]], TRIM);
  arched(p, c, SECOND, 1, BROWN, true); arched(p, c, THIRD, 1, BROWN, false);
  const n = garage ? 0.35 : 0.0;
  gallery(p, l, [0.42 + n * 0.5, 1.28 + n * 0.45, 2.16 + n * 0.55, 3.02 + n * 0.8], (i) => i === 1 || i === 2);
  drawn(p, 0.02, l - 0.02, [[BELT + 0.3, 16.6, [c, 2.3]], [BELT3 + 0.3, 21.8, [c, 2.3]]]);
}
/** fine joints of the smooth stone, left out behind the window */
function drawn(p: Part, x0: number, x1: number, fields: Array<[number, number, Pt2]>): void {
  p.detail(0.02, () => { for (const [y0, y1, [c, w]] of fields) { const n = Math.round((y1 - y0) / 0.52); for (let i = 1; i < n; i++) { const y = y0 + (i * (y1 - y0)) / n; for (const [a, b] of [[x0, c - w / 2], [c + w / 2, x1]]) { if (b - a < 0.2) continue; p.flat('#b9ac91', a, b, y - 0.008, y + 0.008, 0.004); for (let k = a + 0.4 + 0.5 * (i % 2); k < b - 0.2; k += 1.15) p.flat('#b9ac91', k - 0.007, k + 0.007, y, y + (y1 - y0) / n, 0.004); } } } });
}

/** broad middle part with gate, balcony and pairs of windows */
function middle(p: Part, l: number): void {
  const c = l / 2;
  const [r, spring, edge] = [1.33, 4.92, 2.55];
  const gate: Win = { x: c, w: 2 * r, lo: 0, hi: spring + r, arch: true };
  p.wall(ROUGH, 0, l, 0, BELT, [gate], 0, 0.75);
  rough(p, 0.01, c - edge, 0.62, 8.3, 0.37, 0.85, []); rough(p, c + edge, l - 0.01, 0.62, 8.3, 0.37, 0.85, []);
  rough(p, 0.01, c - edge - 0.25, 8.3, BELT - 0.1, 0.36, 0.85, []); rough(p, c + edge + 0.25, l - 0.01, 8.3, BELT - 0.1, 0.36, 0.85, []);
  for (const s of [-1, 1]) p.box(TRIM, s < 0 ? 0 : c + 2.0, s < 0 ? c - 2.0 : l, 0, 0.56, 0, 0.2);
  // smooth stone round the gate, jambs with a capital, arch in three steps
  const face: Win = { ...gate, w: 2 * r + 0.02, hi: spring + r + 0.01 };
  p.wall(SMOOTH, c - edge + 0.04, c + edge - 0.04, 0.56, 8.3, [{ ...face, lo: 0.56 }], 0.1, 0.12);
  for (const s of [-1, 1]) { const [a, b] = [c + s * (r + 0.02), c + s * 1.98]; const [u, v] = [Math.min(a, b), Math.max(a, b)];
    p.box(SMOOTH, u, v, 0, spring - 0.3, 0, 0.2); p.run([[u, 0], [u, 0.2], [v, 0.2], [v, 0]], [[0.14, 0], [0.14, 0.62], [0.08, 0.7], [0.1, 0.78], [0, 0.88]], TRIM);
    p.box(FRAME, u + 0.14, v - 0.14, 1.1, spring - 0.6, 0.2, 0.235);
    p.run([[u - 0.02, 0], [u - 0.02, 0.2], [v, 0.2], [v, 0]], [[0, spring - 0.42], [0.05, spring - 0.38], [0.02, spring - 0.32], [0.02, spring - 0.22], [0.12, spring - 0.1], [0.14, spring - 0.02], [0, spring]], TRIM);
  }
  archivolt(p, TRIM, c, spring, [[r, r + 0.22, 0.06], [r + 0.22, r + 0.42, 0.12], [r + 0.42, r + 0.66, 0.2]], 0.1, 0, Math.PI, 30);
  p.detail(0.06, () => { for (let i = 1; i < 26; i++) { const a = (i / 26) * Math.PI; p.ball(TRIM, [c + Math.cos(a) * (r + 0.33), spring + Math.sin(a) * (r + 0.33), 0.22], [0.05, 0.05, 0.04], 6); } });
  bevel(p, TRIM, [[c - 0.16, spring + r - 0.05], [c + 0.16, spring + r - 0.05], [c + 0.26, spring + r + 0.86], [c - 0.26, spring + r + 0.86]], 0.1, 0.36, 0.03);
  mask(p, TRIM, c, spring + r + 0.42, 0.42, 0.6, true);
  // roundels in the corners, plate of the house
  for (const s of [-1, 1]) { archivolt(p, TRIM, c + s * 1.98, 7.25, [[0.24, 0.31, 0.04], [0.31, 0.4, 0.08]], 0.1, 0, Math.PI * 2, 20); rosette(p, TRIM, c + s * 1.98, 7.25, 0.11, 0.22); }
  p.box('#24407c', c + 2.08, c + 2.42, 6.18, 6.42, 0.1, 0.13); number(p, '#f0f0ec', '4', c + 2.25, 6.22, 0.16, 0.132);
  // entablature on teeth
  const top: Pt2[] = [[c - edge, 0], [c - edge, 0.12], [c + edge, 0.12], [c + edge, 0]];
  p.run(top, [[0, 7.72], [0.05, 7.76], [0.05, 7.86], [0, 7.9]], TRIM);
  p.run(top, [[0, 8.0], [0.08, 8.04], [0.08, 8.2], [0.26, 8.24], [0.28, 8.36], [0.38, 8.46], [0.38, 8.52], [-0.12, 8.6]], TRIM);
  teeth(p, TRIM, top, 8.06, 8.2, 0.08, 0.24, 0.2);
  // sunk panel between the brackets of the balcony
  p.wall(SMOOTH, c - 2.8, c + 2.8, 8.5, BELT - 0.1, [], 0.06, 0);
  for (const [a, b, d, e] of [[-1.5, 1.5, 8.86, 8.94], [-1.5, 1.5, 9.92, 10.0], [-1.5, -1.42, 8.86, 10.0], [1.42, 1.5, 8.86, 10.0]]) p.box(TRIM, c + a, c + b, d, e, 0.06, 0.12);
  p.dentils(TRIM, c - 1.8, c + 1.8, 10.22, 10.42, 0.06, 0.4, 0.34, 0.18);
  for (const s of [-1, 1]) { scroll(p, TRIM, c + s * 2.2, 8.72, 10.44, 0.05, 1.16, 0.56); palmette(p, TRIM, c + s * 2.2, 8.62, 0.16, 0.42, 0.4, 0.09, 7); p.box(TRIM, c + s * 2.2 - 0.34, c + s * 2.2 + 0.34, 10.4, 10.56, 0, 1.26, true); }
  // slab and pierced parapet
  const [h, d] = [2.92, 1.3];
  const b: Pt2[] = [[c - h, 0], [c - h, d], [c + h, d], [c + h, 0]];
  p.box(TRIM, c - h, c + h, 10.56, 10.78, 0, d, true);
  p.run(b, [[0, 10.54], [0.05, 10.58], [0.05, 10.66], [0.13, 10.74], [0.15, 10.84], [0, 10.9]], TRIM);
  const posts = [-h + 0.16, -1.02, 0, 1.02, h - 0.16];
  for (const u of [-h + 0.16, h - 0.16]) p.box(TRIM, c + u - 0.17, c + u + 0.17, 10.86, 11.62, d - 0.32, d + 0.02, true);
  for (let i = 0; i + 1 < posts.length; i++) {
    const [u0, u1] = [posts[i] + 0.1, posts[i + 1] - 0.1];
    if (i) p.box(TRIM, c + posts[i] - 0.1, c + posts[i] + 0.1, 10.86, 11.6, d - 0.24, d - 0.02, true);
    p.box(TRIM, c + u0, c + u1, 10.86, 11.6, d - 0.2, d - 0.1, true);
    // sunk field with a pointed cross in a ring
    const [m, y] = [c + (u0 + u1) / 2, 11.22];
    const k = i % 3 ? 1 : 2;
    for (let j = 0; j < k; j++) { const v = m + (j - (k - 1) / 2) * 0.84; archivolt(p, TRIM, v, y, [[0.2, 0.28, 0.06]], d - 0.1, 0, Math.PI * 2, 16); p.flat('#7c725f', v - 0.13, v + 0.13, y - 0.13, y + 0.13, d - 0.096); p.prism(TRIM, [[v - 0.16, y], [v, y - 0.16], [v + 0.16, y], [v, y + 0.16]], d - 0.1, d - 0.05); }
    for (const q of [m - (u1 - u0) / 2 + 0.1, m + (u1 - u0) / 2 - 0.1]) p.box(TRIM, q - 0.03, q + 0.03, 10.94, 11.5, d - 0.1, d - 0.06);
  }
  for (const s of [-1, 1]) { p.box(TRIM, c + s * (h - 0.09) - 0.06, c + s * (h - 0.09) + 0.06, 10.86, 11.6, 0, d - 0.3, true); }
  p.run([[c - h, 0], [c - h, d], [c + h, d], [c + h, 0]], [[-0.3, 11.56], [0.04, 11.56], [0.09, 11.62], [0.09, 11.7], [-0.05, 11.75], [-0.3, 11.75], [-0.3, 11.56]], TRIM);
  // two smooth storeys between strips of rough stone
  const [two, three] = [[SECOND[0] - 0.75, SECOND[1]], [THIRD[0], THIRD[1]]].map(([lo, hi]) => [-0.71, 0.71].map((u): Win => ({ x: c + u, w: 1.0, lo, hi, arch: true })));
  p.wall(SMOOTH, 0, l, BELT, 16.0, two, 0, 0.32); p.wall(SMOOTH, 0, l, 16.0, BELT4, three, 0, 0.32);
  arched(p, c, [SECOND[0] - 0.75, SECOND[1]], 2, WINE, true); arched(p, c, THIRD, 2, BROWN, false);
  const s0 = 0.78;
  for (const [x0, x1] of [[0.02, s0], [l - s0, l - 0.02]]) { seam(p, x0, x1, BELT + 0.24, 15.4); crownOf(p, (x0 + x1) / 2, 16.1); seam(p, x0, x1, BELT3 + 0.3, 20.5); crownOf(p, (x0 + x1) / 2, 21.2); }
  drawn(p, s0, l - s0, [[BELT + 0.3, 16.6, [c, 3.8]], [BELT3 + 0.3, 21.8, [c, 3.8]]]);
  gallery(p, l, [-3.42, -2.28, -1.14, 0, 1.14, 2.28, 3.42].map((u) => c + u), (i) => i > 0 && i < 6);
  // leaves of the gate: dark wood in panels, iron lattice and glass above
  const [z, OAK, LITE] = [-0.72, '#3c2a22', '#4b362b'];
  p.pane({ x: c, w: 2 * r, lo: spring - 0.1, hi: spring + r, arch: true }, z, OAK, 2, 0, 0.09, GLASS);
  p.box(OAK, c - r, c + r, spring - 0.34, spring - 0.05, z, z + 0.2); p.box(OAK, c - r, c + r, 0, spring - 0.3, z - 0.05, z);
  for (const s of [-1, 1]) for (const [a, e] of [[0.2, 1.15], [1.35, 3.0], [3.2, 4.4]]) { const m = c + s * 0.68; p.box(LITE, m - 0.55, m + 0.55, a, e, z, z + 0.05); bevel(p, OAK, [[m - 0.44, a + 0.11], [m + 0.44, a + 0.11], [m + 0.44, e - 0.11], [m - 0.44, e - 0.11]], z + 0.05, 0.06, 0.06); if (a > 3) rosette(p, LITE, m, 3.8, z + 0.11, 0.24); }
  p.box(OAK, c - 0.07, c + 0.07, 0, spring - 0.3, z, z + 0.14);
  p.detail(0.04, () => { for (const s of [-1, 1]) p.arc('metal#b79a56', c + s * 0.22, 1.5, 0.05, 0.075, z + 0.12, z + 0.15, 0, Math.PI * 2, 12); });
  p.box('#9f9685', c - r, c + r, 0, 0.12, -0.75, 0.24, true);
  // wrought arm with a lantern at the arch
  const iron = '#25282a';
  for (const s of [-1, 1]) { p.limb(iron, [c + s * 1.65, 4.0, 0.2], [c + s * 1.65, 4.1, 0.75], 0.02, 0.02, 5); p.limb(iron, [c + s * 1.65, 3.5, 0.2], [c + s * 1.65, 4.05, 0.62], 0.014, 0.014, 5); p.lathe('lamp#f0ead6', [[0.08, 3.62], [0.13, 3.95]], c + s * 1.65, 0.75, 6); p.lathe(iron, [[0.17, 3.94], [0.1, 4.04], [0.02, 4.14]], c + s * 1.65, 0.75, 6); p.lathe(iron, [[0.02, 3.5], [0.09, 3.62]], c + s * 1.65, 0.75, 6); }
}

/** plastered attic set back behind the terrace: windows between flat strips, gutter and snow rail along the roof edge */
function attic(p: Part, l: number, xs: number[], y0: number, y1: number): void {
  const eave = (x: number): number => y0 + ((y1 - y0) * x) / l;
  const wall = '#d9d2be';
  for (const x of xs) { const o: Win = { x, w: 0.82, lo: 26.55, hi: 27.85 }; p.box('#e4decd', x - 0.52, x + 0.52, 26.42, 27.98, 0.02, 0.05); p.pane(o, 0.05, BROWN, 2, 0, 0.06, GLASS); p.box('metal#8a9093', x - 0.52, x + 0.52, 26.4, 26.45, 0, 0.12); p.box(wall, x - 0.43, x + 0.43, 27.84, 27.88, 0, 0.14); }
  const g = (x: number, out: number, dy: number): V3 => [x, eave(x) + dy, out];
  p.curve(() => { const o: Pt2[] = [[0.0, -0.3], [0.12, -0.26], [0.22, -0.12], [0.24, 0.04], [0.2, 0.06], [-0.05, 0.05]]; for (let i = 0; i + 1 < o.length; i++) p.quad('metal#868d8f', g(0, o[i][0], o[i][1]), g(l, o[i][0], o[i][1]), g(l, o[i + 1][0], o[i + 1][1]), g(0, o[i + 1][0], o[i + 1][1])); });
  p.detail(0.04, () => { for (const h of [0.3, 0.42]) p.limb('metal#737a7c', g(0.1, -0.3, h), g(l - 0.1, -0.3, h), 0.014, 0.014, 4); for (let x = 0.3; x < l; x += 0.8) p.limb('metal#737a7c', g(x, -0.3, 0.05), g(x, -0.3, 0.46), 0.014, 0.014, 4); });
}

export default (data: CityData): HeroModuleResult => {
  clearStamps();
  const p = new Part();
  p.on(E, M0, (q, l) => side(q, l, false));
  p.on(M0, M1, middle);
  p.on(M1, W, (q, l) => side(q, l, true));
  // courses that follow the fold
  const all = [E, M0, M1, W];
  const c = 4.04;
  const parts: Pt2[][] = [[E, M0, spot(M0, M1, c - 2.56, 0)], [spot(M0, M1, c + 2.56, 0), M1, W]];
  for (const o of parts) p.run(o, [[0, FOOT - 0.18], [0.1, FOOT - 0.14], [0.14, FOOT - 0.02], [0.14, FOOT + 0.06], [0.04, FOOT + 0.14], [0, FOOT + 0.18]], TRIM);
  p.run(all, [[0, BELT - 0.14], [0.06, BELT - 0.1], [0.06, BELT], [0.16, BELT + 0.08], [0.2, BELT + 0.18], [0.2, BELT + 0.24], [0, BELT + 0.3]], TRIM);
  p.run(all, [[0, BELT3 - 0.12], [0.06, BELT3 - 0.08], [0.06, BELT3], [0.17, BELT3 + 0.06], [0.19, BELT3 + 0.16], [0, BELT3 + 0.24]], TRIM);
  p.run(all, [[0, BELT4 - 0.2], [0.05, BELT4 - 0.16], [0.05, BELT4 - 0.04], [0.18, BELT4 + 0.02], [0.24, BELT4 + 0.12], [0.24, BELT4 + 0.18], [0, BELT4 + 0.24]], TRIM);
  // eaves on close teeth
  p.run(all, [[0, EAVE - 0.86], [0.05, EAVE - 0.82], [0.05, EAVE - 0.7], [0.1, EAVE - 0.66], [0.1, EAVE - 0.4], [0.5, EAVE - 0.36], [0.5, EAVE - 0.2], [0.58, EAVE - 0.14], [0.68, EAVE], [0.68, EAVE + 0.06], [-1.6, EAVE + 0.16]], [TRIM, TRIM, TRIM, TRIM, TRIM, TRIM, TRIM, TRIM, TRIM, 'metal#8b9294']);
  teeth(p, TRIM, all, EAVE - 0.66, EAVE - 0.38, 0.1, 0.42, 0.3);
  // downpipes at both ends
  for (const [q, d] of [[spot(E, M0, 0.12, 0.1), 1], [spot(M1, W, 3.7, 0.1), 1]] as Array<[Pt2, number]>) { void d; p.limb('metal#7f8688', [q[0], 0.3, q[1]], [q[0], EAVE - 0.5, q[1]], 0.055, 0.055, 8); }
  const A: V3[] = [[-298.42, -804.25, 28.11], [-301.67, -802.07, 28.95], [-310.05, -799.96, 29.1], [-313.22, -801.72, 27.54]];
  const xs = [[0.75, 1.75, 2.75], [2.0, 3.15, 4.3, 5.45, 6.6], [0.85, 1.85, 2.85]];
  for (let i = 0; i < 3; i++) p.on([A[i][0], A[i][1]], [A[i + 1][0], A[i + 1][1]], (q, l) => attic(q, l, xs[i], A[i][2], A[i + 1][2]));
  snug(p, survey, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [[1.2, 2.6], [3.8, 5.8], [7.8, 9.6], [11.8, 14.2], [17.0, 19.2], [22.2, 24.0], [25.8, 27.2]], { wall: '#cfc8b6', trim: '#ddd6c5', sash: '#d9d4c7', tile: 'seam#74716b', flat: 'metal#8b9294', side: '#d9d2be' }, 25.55);
  // the neighbour on the right is lower: bare wall behind the end of the front
  p.on(W, [-313.71, -801.99], (q, l) => q.flat('#cfc8b6', 0, l + 0.02, 0, 27.55, 0));
  const ry = turn(M0, M1);
  for (const [x, z, n] of [[-309.9, -797.0, 3], [-296.6, -799.2, 3], [-303.4, -793.2, 2]]) stack(p, survey, x, z, 1.0, n, ry, '#9a6350');
  // glazed box on the roof as seen from the air
  const y = roofAt(survey.FACES, -310.2, -795.4);
  if (y > 0) { const q = new Part(); q.box('metal#8d9597', -1.4, 1.4, -0.3, 0.7, -0.75, 0.75, true); q.box('glass#5b7078', -1.25, 1.25, 0.7, 0.74, -0.6, 0.6, true); p.add(q, -310.2, y, -795.4, ry); }
  const group = new THREE.Group();
  group.name = 'rockhgasse-4';
  group.add(...meshes(p, data, 'context-2131'));
  clearStamps();
  return { group, emissiveMaterials: litSkins(), skipIds: [] };
};

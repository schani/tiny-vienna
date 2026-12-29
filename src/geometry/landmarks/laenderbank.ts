import * as THREE from 'three';
import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part, type V3, type Win } from '../heroes/iconicKit';
import { spiral } from '../heroes/palaceKit';
import { carve, cartouche } from '../heroes/hofburgOrnament';
import { leaf, palmette, rosette } from '../heroes/ringOrnament';
import { archivolt, corbels, frame, joints, keystone, tendril } from './arkaden/kit';
import { arabesque, number, stack } from './einzelhaus/kit';
import { snug } from './einzelhaus/snug';
import { cage, forged, ironWing, rocky } from './laenderbank/kit';
import * as survey from './laenderbank/survey';
import { bevel, blocks, capital, clearStamps, stamp, voussoirs } from './palais-ephrussi/kit';

/**
 * Head office of the Länderbank, Hohenstaufengasse 3, Otto Wagner, 1882-84.
 * Plan, eaves and roof planes: Vienna's building model. Front: "Wien 01 Länderbankzentrale (Hohenstaufengasse) a" to "e" and "Otto Wagner, 1883,
 * A1010 Wien, Hohenstauffengasse 3, p1" to "p3" on Wikimedia Commons; axes and heights measured in b, e and p1. The walls to the inner courts
 * cannot be seen from the street and are plain.
 */
const [A, B]: Pt2[] = [[-241.62, -761.83], [-260.97, -790.14]];
const L = 34.29;
const STONE = '#cdc5b6';
const BASE = '#c6bba9';
const WHITE = '#e6e2d9';
const PALE = '#dfd9cc';
const OAK = '#7a4f35';
const DARK = '#5d3a29';
const GLASS = '#33404a';
const IRON = 'metal#26282a';
const PITCH = 3.55;
const XS = Array.from({ length: 9 }, (_, i) => L / 2 + (i - 4) * PITCH);
const MID = XS[4];
/** springing and radius of the arches below and above */
const [SPRING, R] = [6.7, 0.925];
const [UP, RU] = [16.35, 0.96];
const TOP = 25.3;

/** oak casements: two wings under a transom; the lower part taller */
const casement = (p: Part, w: Win, z: number, transom?: number): void => stamp(p, `cas${w.w}${w.hi - w.lo}${!!w.arch}${transom ? transom - w.lo : 0}`, w.x, w.lo, z, (q) => {
  const h = w.hi - w.lo;
  q.pane({ x: 0, w: w.w, lo: 0, hi: h, arch: w.arch }, 0, OAK, 2, 0, 0.075, GLASS);
  q.box(OAK, -0.05, 0.05, 0, h - (w.arch ? 0.05 : 0), 0, 0.085);
  if (transom) { const t = transom - w.lo; q.box(OAK, -w.w / 2, w.w / 2, t - 0.08, t + 0.06, 0, 0.12); q.detail(0.04, () => q.box(DARK, -w.w / 2, w.w / 2, t - 0.025, t + 0.005, 0.12, 0.125)); }
  q.detail(0.03, () => { for (const s of [-1, 1]) { q.box(DARK, s * 0.1 - 0.008, s * 0.1 + 0.008, 0.08, h * 0.6, 0.06, 0.068); q.box(OAK, Math.min(s * 0.06, s * w.w * 0.46), Math.max(s * 0.06, s * w.w * 0.46), 0.02, 0.14, 0, 0.07); } q.box('metal#b8a070', -0.015, 0.015, h * 0.34, h * 0.34 + 0.12, 0.085, 0.11); });
});

/** cellar storey: rock-faced blocks between barred windows, doors under the first and the last axis */
function cellar(p: Part): void {
  const [door, win] = [1.86, 1.0];
  const low: Win[] = XS.flatMap((x, i): Win[] => (i === 4 ? [] : i % 8 === 0 ? [{ x, w: door, lo: 0.2, hi: 2.38 }] : [{ x, w: win, lo: 1.27, hi: 2.3 }]));
  p.wall(BASE, 0, MID - 2.32, 0.2, 3.4, low.filter((w) => w.x < MID), 0, 0.34);
  p.wall(BASE, MID + 2.32, L, 0.2, 3.4, low.filter((w) => w.x > MID), 0, 0.34);
  for (const w of low) {
    if (w.w === door) {
      p.box(DARK, w.x - door / 2, w.x + door / 2, 0.2, w.hi, -0.36, -0.3);
      p.box(DARK, w.x - 0.03, w.x + 0.03, 0.24, w.hi, -0.3, -0.25);
      p.detail(0.05, () => { for (const s of [-1, 1]) for (let r = 0; r < 4; r++) for (const c of [0.24, 0.68]) { const [x, y] = [w.x + s * c, 0.42 + r * 0.5]; p.box(OAK, x - 0.18, x + 0.18, y, y + 0.4, -0.3, -0.275); p.box(DARK, x - 0.13, x + 0.13, y + 0.05, y + 0.35, -0.275, -0.262); } p.box('metal#b59a5c', w.x + 0.07, w.x + 0.11, 1.2, 1.4, -0.25, -0.2); });
      // blocks fanned out over the door
      for (let k = -3; k <= 3; k++) { const [a, b] = [(k - 0.5) / 7, (k + 0.5) / 7]; const q = (t: number, y: number): Pt2 => [w.x + t * (y < 2.6 ? 1.9 : 2.55), y]; bevel(p, BASE, [q(a, 2.4), q(b, 2.4), q(b, 3.1 + (k ? 0 : 0.08)), q(a, 3.1 + (k ? 0 : 0.08))], 0, 0.17, 0.035); }
    } else {
      p.pane(w, -0.3, OAK, 2, 0, 0.06, GLASS);
      cage(p, IRON, w, -0.24);
      p.box(BASE, w.x - win / 2 - 0.12, w.x + win / 2 + 0.12, 1.17, 1.27, 0, 0.08);
      p.detail(0.05, () => { p.box('#2a2a28', w.x - 0.34, w.x + 0.34, 0.45, 0.66, 0.1, 0.106); for (let k = 0; k < 9; k++) p.box(IRON, w.x - 0.31 + k * 0.078 - 0.012, w.x - 0.31 + k * 0.078 + 0.012, 0.46, 0.65, 0.106, 0.118); });
    }
  }
  for (const [a, b] of [[0, MID - 2.32], [MID + 2.32, L]]) {
    // smooth foot between the doors
    const stops = low.filter((w) => w.w === door && w.x > a && w.x < b);
    let at = a;
    for (const w of [...stops, null]) { const e = w ? w.x - door / 2 : b; if (e > at + 0.05) p.run([[at, 0], [e, 0]], [[0.1, -0.6], [0.1, 0.84], [0.17, 0.9], [0.17, 1.0], [0.06, 1.1], [0, 1.12]], BASE); at = w ? w.x + door / 2 : b; }
    // two courses beside the windows, one long one over them
    const marks: Array<[number, number]> = low.filter((w) => w.x > a && w.x < b).map((w) => [w.x - w.w / 2 - (w.w === door ? 0.02 : 0.1), w.x + w.w / 2 + (w.w === door ? 0.02 : 0.1)]);
    const gaps = [a, ...marks.flat(), b];
    for (let i = 0; i + 1 < gaps.length; i += 2) if (gaps[i + 1] - gaps[i] > 0.2) for (const [y0, y1] of [[1.14, 1.72], [1.74, 2.34]]) rocky(p, BASE, gaps[i], gaps[i + 1], y0, y1);
    const free = low.filter((w) => w.w === door && w.x > a && w.x < b);
    const [c, d] = [free.length && free[0].x < MID ? free[0].x + 1.3 : a, free.length && free[0].x > MID ? free[0].x - 1.3 : b];
    if (c > a + 1.3) rocky(p, BASE, a, free[0].x - 1.3, 2.4, 2.98);
    if (d < b - 1.3) rocky(p, BASE, free[0].x + 1.3, b, 2.4, 2.98);
    const n = Math.max(1, Math.round((d - c) / 2.6));
    for (let i = 0; i < n; i++) rocky(p, BASE, c + ((d - c) * i) / n, c + ((d - c) * (i + 1)) / n, 2.4, 2.98);
    p.run([[a, 0], [b, 0]], [[0.02, 3.0], [0.12, 3.04], [0.12, 3.2], [0.06, 3.36], [0, 3.4]], BASE);
  }
}

/** courses with round arches and the small windows over them */
function banded(p: Part): void {
  const big = XS.filter((_, i) => i < 3 || i > 5);
  const arches: Win[] = big.map((x) => ({ x, w: R * 2, lo: 3.42, hi: SPRING + R, arch: true }));
  const mezz: Win[] = XS.map((x) => ({ x, w: 1.17, lo: 9.24, hi: 11.36 }));
  const panels: Win[] = [XS[3], XS[5]].map((x) => ({ x, w: 1.2, lo: 3.42, hi: 5.98 }));
  p.wall(STONE, 0, MID - 2.32, 3.38, 8.4, [...arches, ...panels].filter((w) => w.x < MID), 0, 0.36);
  p.wall(STONE, MID + 2.32, L, 3.38, 8.4, [...arches, ...panels].filter((w) => w.x > MID), 0, 0.36);
  p.wall(STONE, 0, L, 8.4, 13.25, mezz, 0, 0.36);
  const h = 0.462;
  const door: Win = { x: MID, w: 4.64, lo: 0, hi: 9.2 };
  blocks(p, STONE, 0, L, 3.42, SPRING - 0.05, h * 0.99, 0, 0.075, { wins: [door, ...arches.map((o) => ({ ...o, w: R * 2 + 0.04 })), ...panels.map((o) => ({ ...o, w: 1.42 }))], len: 9 });
  blocks(p, STONE, 0, L, SPRING - 0.05, 8.98, h * 0.985, 0, 0.075, { wins: [door, { x: XS[3], w: 0.5, lo: 6.02, hi: 6.36 }], arches: big.map((x) => ({ x, y: SPRING, r: 2.06 })), len: 9 });
  blocks(p, STONE, 0, L, 9.22, 13.25, h, 0, 0.075, { wins: mezz.map((o) => ({ ...o, w: 1.2 })), len: 9 });
  // smooth ribbon the small windows stand on
  p.box(STONE, 0, L, 9.0, 9.21, 0, 0.09);
  for (const x of big) {
    voussoirs(p, STONE, x, SPRING, R + 0.1, 2.05, 6, 0, 0.1, PITCH / 2, 0.13);
    bevel(p, STONE, [[x - 0.13, SPRING + R + 0.1], [x + 0.13, SPRING + R + 0.1], [x + 0.25, SPRING + 2.18], [x - 0.25, SPRING + 2.18]], 0, 0.13, 0.035);
    archivolt(p, STONE, x, SPRING, [[R, R + 0.1, 0.05]], 0, 0, Math.PI, 20);
    casement(p, { x, w: R * 2, lo: 3.42, hi: SPRING + R, arch: true }, -0.3, SPRING - 0.02);
  }
  for (const w of mezz) casement(p, w, -0.3);
  // carved panels with the year, the two enamel plates over them
  panels.forEach((w, i) => {
    p.flat(PALE, w.x - 0.6, w.x + 0.6, 3.42, 5.98, -0.12, 0.92);
    // scrolls and leaves close together, a second layer turned over the first
    for (const [y, h, d] of [[4.7, 2.42, 0.1], [4.7, 1.62, 0.07], [4.05, 1.1, 0.06], [5.35, 1.1, 0.06]]) arabesque(p, PALE, w.x, y, -0.12, h > 2 ? 0.98 : 1.02, h, d);
    p.detail(0.06, () => { for (const y of [3.75, 4.3, 5.1, 5.65]) { palmette(p, PALE, w.x, y - 0.1, -0.1, 0.5, 0.34, 0.09, 7); for (const s of [-1, 1]) rosette(p, PALE, w.x + s * 0.36, y, -0.1, 0.1); } });
    p.box(PALE, w.x - 0.21, w.x + 0.21, 4.58, 4.84, -0.12, 0.05);
    if (i) number(p, '#6a6152', '1884', w.x, 4.63, 0.15, 0.053); else p.text('#6a6152', 'ANNO', w.x, 4.63, 0.14, 0.05, 0.006, 5);
    for (const s of [-1, 1]) p.box(PALE, w.x + s * 0.655 - 0.055, w.x + s * 0.655 + 0.055, 3.42, 6.04, 0, 0.08);
    p.box(PALE, w.x - 0.71, w.x + 0.71, 5.98, 6.1, 0, 0.09);
    const [x, y] = [w.x - (i ? 0 : 0.02), 6.32];
    p.box('#8d3a30', x - 0.17, x + 0.17, y - 0.13, y + 0.13, 0.075, 0.1);
    p.box('#f2efe6', x - 0.15, x + 0.15, y - 0.11, y + 0.11, 0.1, 0.106);
    if (i) number(p, '#23211f', '3', x, y - 0.07, 0.15, 0.108); else p.text('#23211f', 'N', x - 0.03, y - 0.07, 0.14, 0.106, 0.004, 5);
  });
}

/** portal of smooth stone with the forged gate, its hood on dentils */
function portal(p: Part): void {
  const x = MID;
  const [w, hi] = [1.4, 6.54];
  const hole: Win = { x, w: w * 2, lo: 0.2, hi };
  p.wall(PALE, x - 2.32, x + 2.32, 0.2, 8.3, [hole], 0.16, 1.5);
  for (const s of [-1, 1]) { const q = x + s * 2.32; p.quad(PALE, [q, 0.2, s > 0 ? 0.16 : 0], [q, 0.2, s > 0 ? 0 : 0.16], [q, 8.3, s > 0 ? 0 : 0.16], [q, 8.3, s > 0 ? 0.16 : 0], 0.9); }
  // frame of six mouldings, stepping outwards
  const rings: Array<[number, number, number]> = [[0, 0.12, 0.05], [0.12, 0.2, 0.09], [0.2, 0.3, 0.05], [0.3, 0.42, 0.15], [0.42, 0.56, 0.2], [0.56, 0.66, 0.13]];
  for (const [a, b, d] of rings) {
    for (const s of [-1, 1]) p.box(PALE, Math.min(x + s * (w + a), x + s * (w + b)), Math.max(x + s * (w + a), x + s * (w + b)), 0.5, hi + b, 0.16, 0.16 + d);
    p.box(PALE, x - w - a, x + w + a, hi + a, hi + b, 0.16, 0.16 + d);
  }
  // egg-and-dart on the hollow member
  p.detail(0.06, () => {
    const step = 0.105;
    for (let y = 0.62; y < hi + 0.24; y += step) for (const s of [-1, 1]) p.ball(PALE, [x + s * (w + 0.25), y, 0.21], [0.036, 0.046, 0.034], 5);
    for (let u = -w - 0.18; u < w + 0.2; u += step) p.ball(PALE, [x + u, hi + 0.25, 0.21], [0.046, 0.036, 0.034], 5);
  });
  for (const s of [-1, 1]) p.box(PALE, x + s * (w + 0.35) - 0.37, x + s * (w + 0.35) + 0.37, 0.15, 0.52, 0.1, 0.4);
  // blank field, slab with teeth
  p.box(PALE, x - 2.0, x + 2.0, 7.42, 8.14, 0.16, 0.19);
  p.run([[x - 2.32, 0], [x + 2.32, 0]], [[0.16, 7.24], [0.24, 7.28], [0.24, 7.36], [0.16, 7.4]], PALE);
  p.run([[x - 2.32, 0], [x - 2.32, 0.16], [x + 2.32, 0.16], [x + 2.32, 0]], [[0, 8.16], [0.1, 8.22], [0.1, 8.3], [0.2, 8.34], [0.2, 8.52], [0.34, 8.56], [0.4, 8.62], [0.66, 8.68], [0.66, 8.8], [0.78, 8.98], [0.78, 9.04], [0, 9.1]], PALE);
  p.dentils(PALE, x - 2.5, x + 2.5, 8.34, 8.52, 0.3, 0.48, 0.2, 0.11);
  p.detail(0.1, () => { for (let k = -7; k <= 7; k++) p.box(PALE, x + k * 0.37 - 0.06, x + k * 0.37 + 0.06, 8.56, 8.66, 0.36, 0.76); });
  // vestibule behind the bars, with its two lamps
  p.quad('#8a7c68', [x - w, 0.2, -1.3], [x + w, 0.2, -1.3], [x + w, hi, -1.3], [x - w, hi, -1.3], 0.5);
  p.pane({ x, w: 1.9, lo: 0.24, hi: 3.9 }, -1.28, DARK, 2, 2, 0.1, '#5b4632');
  for (const [y, r] of [[5.5, 0.17], [4.9, 0.13]]) p.ball('lamp#f2c872', [x + 0.08, y, -0.9], r, 10);
  p.limb('metal#8a7340', [x + 0.08, 5.6, -0.9], [x + 0.08, hi, -0.9], 0.012, 0.012, 5);
  p.box('#8f887b', x - w, x + w, 0.05, 0.24, -1.3, 0.3);
  // the forged gate: two wings, a lattice over the transom
  const z = -0.2;
  for (const [a, b] of [[x - w, x], [x, x + w]]) ironWing(p, IRON, a, b, 0.26, 4.74, z, 3);
  p.box(IRON, x - w, x + w, 4.72, 4.84, z - 0.05, z + 0.05, true);
  p.box(IRON, x - w, x + w, hi - 0.07, hi, z - 0.03, z + 0.03, true);
  for (const s of [-1, 1]) {
    p.box(IRON, x + s * (w - 0.03) - 0.03, x + s * (w - 0.03) + 0.03, 4.8, hi, z - 0.03, z + 0.03, true);
    p.box(IRON, x + s * 0.46 - 0.012, x + s * 0.46 + 0.012, 4.84, hi, z - 0.012, z + 0.012, true);
    for (const [cx, cy, r, t] of [[0.92, 5.3, 0.36, 1.9], [0.95, 6.05, 0.3, -1.7], [1.24, 5.72, 0.12, 1.3], [0.2, 6.2, 0.18, 1.6], [0.24, 5.12, 0.2, -1.6], [0.6, 6.34, 0.1, 1.2]]) forged(p, IRON, spiral(x + s * cx, cy, r, s > 0 ? 0.5 : 0, s * t, 22), z, 0.013);
    forged(p, IRON, [[x, 4.86], [x + s * 0.16, 5.3], [x + s * 0.32, 5.6], [x + s * 0.3, 5.95], [x, 6.42]], z, 0.014);
  }
  p.detail(0.06, () => { rosette(p, IRON, x, 5.66, z, 0.13); palmette(p, IRON, x, 4.9, z, 0.4, 0.42, 0.05, 7); });
  // brass plates of the office
  p.box('metal#c49a45', x + 2.36, x + 2.88, 1.5, 1.98, 0.05, 0.16);
  p.box('metal#c49a45', x - 2.88, x - 2.36, 1.5, 1.98, 0.05, 0.16);
  p.detail(0.02, () => { for (const s of [-1, 1]) for (let i = 0; i < 6; i++) p.flat('#5b4a26', x + s * 2.62 - 0.18 + 0.05 * (i % 2), x + s * 2.62 + 0.18 - 0.05 * (i % 2), 1.56 + i * 0.05, 1.575 + i * 0.05, 0.162); });
}

/** great order: arches over balustrades, square windows, capitals */
function order(p: Part): void {
  const main: Win[] = XS.map((x) => ({ x, w: RU * 2, lo: 13.62, hi: UP + RU, arch: true }));
  const small: Win[] = XS.map((x) => ({ x, w: 1.17, lo: 19.22, hi: 20.76 }));
  p.run([[0, 0], [L, 0]], [[0.075, 13.2], [0.16, 13.24], [0.16, 13.32], [0.24, 13.4], [0.24, 13.5], [0.1, 13.56], [0, 13.56]], STONE);
  p.wall(WHITE, 0, L, 13.4, 18.1, main, 0, 0.42);
  p.wall(WHITE, 0, L, 18.1, 21.85, small, 0, 0.36);
  const pil = XS.slice(1).map((x) => x - PITCH / 2);
  const skip: Win[] = [...main.map((o) => ({ ...o, w: 2.75, hi: UP + 0.2 })), ...main.map((o) => ({ ...o, w: 2.9, lo: UP, hi: 18.85 })), ...small.map((o) => ({ ...o, w: 1.9, hi: 21.2 })), ...pil.map((x) => ({ x, w: 1, lo: 13, hi: 22 }))];
  joints(p, '#c3bdb0', 0, L, 14.4, 21.7, 0.62, skip, 1.6);
  for (const x of XS) stamp(p, 'arch', x, 0, 0, (q) => {
    casement(q, { x: 0, w: RU * 2, lo: 13.62, hi: UP + RU, arch: true }, -0.36, UP + 0.02);
    archivolt(q, WHITE, 0, UP, [[RU, RU + 0.08, 0.05], [RU + 0.08, RU + 0.2, 0.11], [RU + 0.2, RU + 0.3, 0.16], [RU + 0.3, RU + 0.4, 0.1]], 0, 0, Math.PI, 20);
    keystone(q, WHITE, 0, UP + RU - 0.02, UP + RU + 0.52, 0.22, 0.34, 0.1, 0.15);
    for (const s of [-1, 1]) {
      // piers of the arch with moulded imposts
      const [a, b] = [Math.min(s * RU, s * (RU + 0.4)), Math.max(s * RU, s * (RU + 0.4))];
      q.box(WHITE, a, b, 13.56, UP - 0.3, 0, 0.1);
      q.run([[a, 0], [b, 0]], [[0.1, UP - 0.32], [0.14, UP - 0.3], [0.12, UP - 0.22], [0.2, UP - 0.12], [0.24, UP - 0.1], [0.24, UP - 0.02], [0, UP]], WHITE);
      q.box(WHITE, a - (s < 0 ? 0 : 0), b, UP - 0.3, UP, -0.3, 0.02);
      // round boss in the spandrel
      q.arc(PALE, s * 1.2, UP + 1.18, 0, 0.17, 0, 0.05, 0, Math.PI * 2, 16);
      q.arc(PALE, s * 1.2, UP + 1.18, 0.17, 0.22, 0, 0.03, 0, Math.PI * 2, 16);
      // posts of the balustrade
      q.box(STONE, s * 1.3 - 0.13, s * 1.3 + 0.13, 13.5, 14.36, 0, 0.42);
    }
    q.flat('#a59c8b', -1.2, 1.2, 13.54, 14.34, 0.03, 0.85);
    q.balustrade(STONE, -1.18, 1.18, 13.52, 0.76, 0.26, 0.245, 0.17);
    q.run([[-1.46, 0], [1.46, 0]], [[0.4, 14.24], [0.46, 14.28], [0.46, 14.36], [0.4, 14.4], [0, 14.42]], STONE);
    // scrolls under a moulding, between the pilasters
    q.box(WHITE, -1.27, 1.27, 18.42, 18.86, 0, 0.03);
    tendril(q, WHITE, -1.22, 1.22, 18.64, 0.36, 0.03);
    q.detail(0.08, () => { for (const u of [-0.95, -0.32, 0.32, 0.95]) palmette(q, WHITE, u, 18.47, 0.05, 0.3, 0.3, 0.07, 5); });
    q.run([[-1.27, 0], [1.27, 0]], [[0, 18.36], [0.06, 18.38], [0.06, 18.44], [0, 18.46]], WHITE);
    q.run([[-1.27, 0], [1.27, 0]], [[0, 18.84], [0.1, 18.88], [0.1, 18.96], [0, 18.98]], WHITE);
    // square window with a keystone breaking its frame
    const o: Win = { x: 0, w: 1.17, lo: 19.22, hi: 20.76 };
    casement(q, o, -0.3);
    frame(q, WHITE, o, 0.3, 0.18, 0, false);
    q.box(WHITE, -1.0, 1.0, 19.06, 19.22, 0, 0.2);
    for (const s of [-1, 1]) q.box(WHITE, s * 0.93 - 0.06, s * 0.93 + 0.06, 20.5, 21.0, 0, 0.12);
    q.run([[-0.99, 0], [0.99, 0]], [[0, 21.04], [0.14, 21.08], [0.2, 21.18], [0.2, 21.24], [0, 21.27]], WHITE);
    keystone(q, WHITE, 0, 20.72, 21.36, 0.2, 0.3, 0.12, 0.17);
  });
  for (const x of pil) stamp(p, 'pil', x, 0, 0, (q) => {
    q.box(STONE, -0.56, 0.56, 13.5, 14.36, 0, 0.32);
    q.run([[-0.48, 0], [0.48, 0]], [[0.3, 14.36], [0.36, 14.4], [0.32, 14.46], [0.26, 14.5]], WHITE);
    q.box(WHITE, -0.475, 0.475, 14.4, 20.72, 0, 0.26);
    q.detail(0.02, () => { for (let y = 15.02; y < 20.6; y += 0.62) q.flat('#c3bdb0', -0.475, 0.475, y, y + 0.014, 0.262); });
    capital(q, WHITE, 0, 20.7, 21.82, 0.95, 0.26);
  });
  // ends of the front stand forward in one plain strip
  for (const [a, b] of [[0, 0.62], [L - 0.62, L]]) p.box(WHITE, a, b, 13.56, 21.85, 0, 0.06);
}

/** frieze with small oval windows between shields, and the cornice */
function crown(p: Part): void {
  p.wall(WHITE, 0, L, 21.85, 23.3, [], 0, 0);
  p.run([[0, 0], [L, 0]], [[0, 21.8], [0.18, 21.82], [0.18, 21.92], [0.23, 21.94], [0.23, 22.04], [0.31, 22.12], [0.31, 22.18], [0, 22.22]], WHITE);
  const ys = 22.72;
  for (const x of XS) stamp(p, 'oval', x, ys, 0, (q) => {
    const n = 26;
    const o = (a: number, b: number, z: number) => Array.from({ length: n + 1 }, (_, i): [number, number, number] => { const t = (i / n) * Math.PI * 2; return [Math.cos(t) * a, Math.sin(t) * b, z]; });
    const [hole, rim, mid, out] = [o(0.5, 0.17, 0.01), o(0.52, 0.19, 0.09), o(0.6, 0.27, 0.11), o(0.68, 0.34, 0.01)];
    q.curve(() => { for (let i = 0; i < n; i++) { q.quad(WHITE, hole[i], rim[i], rim[i + 1], hole[i + 1], 0.8); q.quad(WHITE, rim[i], mid[i], mid[i + 1], rim[i + 1]); q.quad(WHITE, mid[i], out[i], out[i + 1], mid[i + 1]); } });
    for (let i = 0; i < n; i++) q.tri('glass#1f262c', [0, 0, 0.012], hole[i], hole[i + 1]);
    q.box(WHITE, -0.03, 0.03, -0.17, 0.17, 0.012, 0.05);
    q.detail(0.04, () => { for (let k = -3; k <= 3; k++) if (k) q.lathe(WHITE, [[0.03, -0.17], [0.035, -0.1], [0.014, -0.05], [0.014, 0.03]], k * 0.12, 0.05, 6); });
  });
  // shields with a bust above, held between spreading wings and leaves
  for (const x of [XS[0] - PITCH / 2, ...XS.map((v) => v + PITCH / 2)].filter((v) => v > 0.5 && v < L - 0.5)) stamp(p, 'arms', x, ys, 0, (q) => {
    q.detail(0.08, () => {
      carve(q, WHITE, cartouche(0, -0.06, 0.02, 0.56, 0.72), 1);
      q.ball(WHITE, [0, 0.36, 0.13], [0.09, 0.11, 0.1], 9);
      for (const s of [-1, 1]) {
        for (const [a, b, c, d, w, bow] of [[0.28, -0.1, 0.62, 0.3, 0.2, 0.1], [0.3, 0.05, 0.95, 0.24, 0.18, 0.08], [0.3, -0.2, 0.98, -0.04, 0.2, -0.08], [0.24, -0.3, 0.8, -0.34, 0.15, -0.05], [0.16, 0.2, 0.44, 0.42, 0.14, 0.08]]) leaf(q, WHITE, [s * a, b], [s * c, d], w, 0.03, 0.09, s * bow);
        rosette(q, WHITE, s * 0.52, 0.02, 0.03, 0.11);
      }
    });
  });
  const y = 23.3;
  p.run([[0, 0], [L, 0]], [[0, y - 0.1], [0.08, y - 0.06], [0.14, y + 0.06], [0.14, y + 0.14], [0.2, y + 0.18], [0.2, y + 0.24]], WHITE);
  p.box(WHITE, 0, L, y + 0.1, y + 0.95, 0, 0.2);
  p.detail(0.06, () => { const n = Math.round(L / 0.16); for (let i = 0; i < n; i++) p.ball(WHITE, [((i + 0.5) * L) / n, y + 0.24, 0.21], [0.05, 0.06, 0.05], 5); });
  const n = Math.round(L / 0.59);
  p.on([0, 0.2], [L, 0.2], (q) => corbels(q, WHITE, 0, L, y + 0.34, y + 0.86, 0.62, L / n, 0.25));
  p.box(WHITE, 0, L, y + 0.84, y + 0.94, 0, 0.94, true);
  p.run([[0, 0], [L, 0]], [[0.92, y + 0.88], [0.98, y + 0.9], [0.98, y + 1.16], [1.03, y + 1.2], [1.06, y + 1.32], [1.16, y + 1.48], [1.2, y + 1.5], [1.2, y + 1.62], [0, y + 1.72]], WHITE);
  p.run([[0, 0], [L, 0]], [[1.16, y + 1.61], [1.24, y + 1.63], [1.24, y + 1.69], [1.0, y + 1.72], [0.1, TOP + 0.02]], 'metal#6d7f78');
  for (const [a, s] of [[0, 1], [L, -1]]) p.quad(WHITE, [a, y, s > 0 ? 0 : 1.1], [a, y, s > 0 ? 1.1 : 0], [a, y + 1.7, s > 0 ? 1.1 : 0], [a, y + 1.7, s > 0 ? 0 : 1.1], 0.9);
}

export default (data: CityData): HeroModuleResult => {
  clearStamps();
  const group = new THREE.Group();
  group.name = 'laenderbank';
  const p = new Part();
  p.on(A, B, (q) => {
    cellar(q);
    banded(q);
    portal(q);
    order(q);
    crown(q);
    // staff of the flag over the hood
    q.limb('metal#d8d8d2', [MID, 9.1, 0.5], [MID, 12.7, 1.9], 0.03, 0.02, 7);
    q.ball('metal#c9a24a', [MID, 12.75, 1.92], 0.06, 7);
  });
  // left on the inner side: plain walls with the windows of the offices, large ones where the round wing lit the desks
  // the slabs over the piers of the round wing lie level with its roof
  const level = (y: number) => (y > 23.3 && y < 24.3 ? 23.78 : y);
  const even = { ...survey, FACES: survey.FACES.map((f) => f.map(([x, z, y]): V3 => [x, z, level(y)])), WALLS: survey.WALLS.map((w) => [...w.slice(0, 4), level(w[4]), w[5]]) };
  p.volume(survey.RING.slice(8, 25), 23.4, 23.74, 'seam#8d918c', null);
  snug(p, even, [28], [[1.3, 3.9], [5.6, 8.0], [9.4, 11.5], [14.2, 17.0], [19.2, 20.9]], { wall: '#d9d4c6', trim: '#e2ddd0', sash: OAK, tile: 'seam#7c8580', flat: 'seam#8d918c', side: '#cfc9bb' }, 23.5);
  for (const [x, z, h, n, ry] of [[-246, -765.5, 1.9, 3, 0.97], [-259.2, -784.6, 1.9, 3, 0.97], [-262.8, -757.4, 1.6, 4, -0.6], [-276, -768, 1.7, 3, 0.97]]) stack(p, survey, x, z, h, n, ry);
  group.add(...meshes(p, data, 'context-2099'));
  return { group, emissiveMaterials: litSkins(), skipIds: [] };
};

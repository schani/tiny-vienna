import type { Pt2 } from '../../../types';
import { ionic } from '../../heroes/eastKit';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { frame, lattice, scrollwork } from '../../heroes/palaceKit';
import { festoon, mask } from '../../heroes/ringOrnament';
import { band, garland, ionicColumn, leafPilaster, steps, turned } from './light';
import { crownedShield } from '../../heroes/edgeKit';
import { flatIonic, gableWindow, garlands, lowPilaster, pedestal } from './front';
import { archBars, BELT, C, CAP, cornice, EAVE, FOOT, keystone, LEDGE, mir, PIL, rail, SILL, stamp } from './plan';

/** The projecting middle towards the Ring: vestibule arches, loggia with the gable, stairs and ramps. */

const S = C.stone;
/** floor of the vestibule, 17 steps over the pavement */
export const HALL = 1.62;
/** paving of the great court */
const COURT_FLOOR = 3.4;
/** middles of the four piers and the front of the portico, measured from its left corner */
const PIERS = [0.8, 5.55, 10.35, 15.1];
const L = 15.9;
const Z = 5;
const T = 1.3;

/** underside seen from below */
const ceiling = (p: Part, m: Mat, x0: number, x1: number, z0: number, z1: number, y: number, light = 0.85) => p.quad(m, [x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], light);
/** sunk panels in a ceiling, their frames hanging down */
function coffers(p: Part, m: Mat, field: Mat, x0: number, x1: number, z0: number, z1: number, y: number, nx: number, nz: number): void {
  ceiling(p, field, x0, x1, z0, z1, y);
  const [w, d] = [(x1 - x0) / nx, (z1 - z0) / nz];
  for (let i = 0; i <= nx; i++) p.box(m, x0 + i * w - 0.09, x0 + i * w + 0.09, y - 0.22, y, z0, z1, true);
  for (let j = 0; j <= nz; j++) p.box(m, x0, x1, y - 0.22, y, z0 + j * d - 0.09, z0 + j * d + 0.09, true);
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) p.ball(C.gold, [x0 + (i + 0.5) * w, y - 0.03, z0 + (j + 0.5) * d], [0.16, 0.06, 0.16], 8);
}

/** wall with arched openings seen from both sides */
function pierced(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, wins: Win[], z: number, t: number): void {
  p.wall(m, x0, x1, y0, y1, wins, z, t);
  const q = new Part();
  q.wall(m, -x1, -x0, y0, y1, wins.map((w) => ({ ...w, x: -w.x })), 0, 0);
  p.add(q, 0, 0, z - t, Math.PI);
}

/** one side of the open vestibule: rusticated wedges round the arch, imposts, pilasters on tall bases */
function lowArcade(p: Part, len: number, z: number, piers: Array<[number, number]>, wins: Win[], middle = -1): void {
  const top = wins[0].hi - wins[0].w / 2;
  pierced(p, S, 0, len, HALL, PIL + 0.1, wins, z, T);
  p.courses(S, 0, len, LEDGE, PIL, z, 0.06, 0.62, wins.map((w) => ({ ...w, w: w.w + 0.9, hi: w.hi + 0.45 })), 0, 0.05);
  wins.forEach((v, i) => {
    const r = v.w / 2;
    for (const s of [-1, 1]) {
      const [a, b] = s > 0 ? [v.x + r, v.x + r + 0.42] : [v.x - r - 0.42, v.x - r];
      p.box(S, a, b, LEDGE, top - 0.55, z, z + 0.09);
      for (const [y, h, d] of [[top - 0.55, 0.08, 0.14], [top - 0.47, 0.24, 0.1], [top - 0.23, 0.1, 0.17], [top - 0.13, 0.13, 0.24]]) {
        p.box(S, a - 0.02, b + 0.02, y, y + h, z, z + d);
        // the impost runs through the depth of the arch
        const e = v.x + s * r;
        p.box(S, Math.min(e, e - s * d * 0.5), Math.max(e, e - s * d * 0.5), y, y + h, z - T, z, true);
      }
    }
    band(p, S, v.x, top, steps(r, r + 0.45), 0, Math.PI, 16, z);
    keystone(p, S, v.x, v.hi - 0.05, v.hi + 0.85, z + 0.06, 0.34, (q) => i !== middle && mask(q, S, v.x, v.hi + 0.4, z + 0.42, 0.5, true));
    // the double eagle under the crown on the middle arch
    if (i === middle) {
      crownedShield(p, S, v.x, v.hi - 0.1, z + 0.42, 1.55);
      for (const s of [-1, 1]) for (const [a, b] of [[0.16, 0.85], [0.3, 0.68], [0.38, 0.45]]) p.prism(S, s > 0 ? [[v.x + 0.1, v.hi + 0.35], [v.x + a + 0.26, v.hi + b - 0.12], [v.x + a + 0.22, v.hi + b + 0.12]] : [[v.x - 0.1, v.hi + 0.35], [v.x - a - 0.22, v.hi + b + 0.12], [v.x - a - 0.26, v.hi + b - 0.12]], z + 0.4, z + 0.5);
    }
  });
  for (const [x, w] of piers) {
    // base as tall as a person, then the pilaster of the lower storey
    p.box(S, x - w / 2 - 0.16, x + w / 2 + 0.16, HALL - 0.02, HALL + 0.34, z - 0.1, z + 0.36);
    p.box(S, x - w / 2 - 0.06, x + w / 2 + 0.06, HALL + 0.34, LEDGE - 0.2, z - 0.1, z + 0.26);
    p.box(S, x - w / 2 - 0.12, x + w / 2 + 0.12, LEDGE - 0.2, LEDGE - 0.1, z - 0.1, z + 0.32);
    p.box(S, x - w / 2 - 0.18, x + w / 2 + 0.18, LEDGE - 0.1, LEDGE, z - 0.1, z + 0.38);
    const q = new Part();
    lowPilaster(q, x, w, S, 0.2);
    p.add(q, 0, 0, z);
  }
}

/** one side of the loggia: Ionic columns, arches on pairs of small columns between them, a rail */
function loggia(p: Part, len: number, z: number, cols: number[], bays: Array<[number, number]>): void {
  const [r, spring, hi] = [1.12, 16.95, 18.07];
  const wins = bays.map(([x, w]): Win => ({ x, w: Math.min(2.24, w), lo: 12, hi, arch: true }));
  pierced(p, S, 0, len, spring - 0.02, CAP + 0.1, wins, z - 0.16, 0.86);
  for (const v of wins) {
    const h = v.w / 2;
    band(p, S, v.x, spring, steps(h, h + 0.32), 0, Math.PI, 14, z - 0.16);
    keystone(p, S, v.x, hi - 0.04, hi + 0.86, z - 0.1, 0.24, (q) => mask(q, S, v.x, hi + 0.42, z + 0.14, 0.46));
    for (const s of [-1, 1]) {
      const x = v.x + s * (h + 0.24);
      for (const d of [-0.36, -0.84]) stamp(p, `small${r}`, x, 0, z + d, (q) => ionicColumn(q, S, 0, 0, SILL, 16.28, 0.17, true));
      p.box(S, x - 0.26, x + 0.26, 16.28, 16.5, z - 1.06, z - 0.12, true);
      p.box(S, x - 0.22, x + 0.22, 16.5, 16.74, z - 1.02, z - 0.16, true);
      p.box(S, x - 0.34, x + 0.34, 16.74, spring, z - 1.12, z - 0.06, true);
    }
    // rail of two groups of balusters
    const [a, b] = [v.x - h - 0.45, v.x + h + 0.45];
    rail(p, S, a, b, BELT, SILL - BELT, z - 0.5, [a + 0.2, v.x, b - 0.2], 0.42, 0.29);
  }
  for (const x of cols) {
    const q = new Part();
    pedestal(q, S, x, 1.12, 0.9);
    p.add(q, 0, 0, z - 0.86);
    stamp(p, 'loggia', x, 0, z - 0.36, (c) => ionicColumn(c, S, 0, 0, SILL, CAP, 0.375, true));
    p.box(S, x - 0.36, x + 0.36, SILL, CAP, z - 1.02, z - 0.72, true);
  }
}

/** gable: flat field for the relief, raking cornice with brackets, bases for the figures on its corners */
function gable(p: Part): void {
  const [y, rise, d, half] = [EAVE, 2.72, 1.0, L / 2 + 1];
  const c = L / 2;
  const f = 0.42;
  p.tri('#d3c8b2', [0, y, Z - f], [L, y, Z - f], [c, y + rise - 0.18, Z - f]);
  p.quad(S, [-1, y + 0.02, Z + d], [L + 1, y + 0.02, Z + d], [L + 1, y + 0.02, Z - f], [-1, y + 0.02, Z - f]);
  const k = rise / half;
  for (const s of [-1, 1]) {
    for (const [lo, hi, z] of [[-0.3, 0, 0.12], [0, 0.1, 0.3], [0.1, 0.3, d - 0.12], [0.3, 0.46, d]]) {
      const o: Pt2[] = [[c + s * half, y + lo], [c + s * half, y + hi], [c, y + rise + hi], [c, y + rise + lo]];
      p.prism(S, (s > 0 ? o : o.reverse()).map(([u, v]): Pt2 => [u, Math.max(y, v)]), Z - f, Z + z);
    }
    for (let i = 1; i < 14; i++) {
      const x = c + s * (half - (i * half) / 14);
      p.box(S, x - 0.1, x + 0.1, y + (i * half * k) / 14 - 0.12, y + (i * half * k) / 14 + 0.1, Z + 0.1, Z + d - 0.2);
    }
    // two slopes of seamed sheet behind the gable
    const [e, m]: V3[] = [[c + s * half, y + 0.42, Z + d - 0.05], [c, y + rise + 0.44, Z + d - 0.05]];
    const back = (v: V3): V3 => [v[0], v[1], -0.2];
    p.up(`seam${C.lead}`, e, m, back(m));
    p.up(`seam${C.lead}`, e, back(m), back(e));
    p.box(S, c + s * (half - 0.55) - 0.5, c + s * (half - 0.55) + 0.5, y + 0.3, y + 0.82, Z - 0.35, Z + 0.72, true);
  }
  p.box(S, c - 0.55, c + 0.55, y + rise + 0.2, y + rise + 0.75, Z - 0.35, Z + 0.72, true);
}

/** wrought-iron leaf of a gate: upright bars, scrolls in the lower half, a band at breast height */
function gate(p: Part, x0: number, x1: number, y0: number, y1: number, z: number): void {
  const n = Math.max(2, Math.round((x1 - x0) / 0.14));
  p.detail(0.04, () => { for (let i = 0; i <= n; i++) p.box(C.iron, x0 + ((x1 - x0) * i) / n - 0.013, x0 + ((x1 - x0) * i) / n + 0.013, y0, y1, z - 0.013, z + 0.013); });
  for (const y of [y0 + 0.05, y0 + 1.15, y0 + 1.35, y1 - 0.05]) p.box(C.iron, x0, x1, y - 0.03, y + 0.03, z - 0.03, z + 0.03, true);
  scrollwork(p, C.iron, x0 + 0.05, x1 - 0.05, y0 + 0.12, y0 + 1.1, z, 0.42);
}

/** portico in front of the middle block; x from its left corner, +z to the Ring */
export function portico(p: Part): void {
  const wins: Win[] = [[3.175, 3.15], [7.95, 3.2], [12.725, 3.15]].map(([x, w]): Win => ({ x, w, lo: HALL, hi: 9.15, arch: true }));
  lowArcade(p, L, Z, PIERS.map((x): [number, number] => [x, 1.16]), wins, 1);
  const cheek: Win[] = [{ x: 0, w: 2.85, lo: HALL, hi: 9.15, arch: true }];
  p.on([0, 0], [0, Z], (q) => lowArcade(q, Z, 0, [[Z - 0.8, 1.16]], cheek.map((v) => ({ ...v, x: 1.95 }))));
  p.on([L, Z], [L, 0], (q) => lowArcade(q, Z, 0, [[0.8, 1.16]], cheek.map((v) => ({ ...v, x: Z - 1.95 }))));
  // vestibule: floor in two stones, vault with panels, three doorways in the wall of the house
  p.volume([[-0.3, 0], [L + 0.3, 0], [L + 0.3, Z + 1], [-0.3, Z + 1]], FOOT, HALL, 'slab#cfc8b8', C.granite);
  p.detail(0.1, () => { for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2) p.volume([[1.4 + i * 1.45, 0.4 + j * 1.1], [2.85 + i * 1.45, 0.4 + j * 1.1], [2.85 + i * 1.45, 1.5 + j * 1.1], [1.4 + i * 1.45, 1.5 + j * 1.1]], HALL, HALL + 0.004, '#a39a89', null); });
  ceiling(p, '#e0d8c6', 0, L, 0, Z, 10);
  for (const v of wins) coffers(p, S, '#d9ceb6', v.x - 1.5, v.x + 1.5, 0.3, Z - T - 0.1, 9.96, 2, 2);
  const hall: Win[] = [{ x: 3.175, w: 1.75, lo: HALL, hi: 4.75 }, { x: 7.95, w: 2.9, lo: HALL, hi: 8.6, arch: true }, { x: 12.725, w: 1.75, lo: HALL, hi: 4.75 }];
  p.wall(S, 0, L, HALL, 10, hall, 0, 0.6);
  p.courses(S, 0, L, HALL + 1, 7.1, 0, 0.05, 0.62, hall.map((v) => ({ ...v, w: v.w + 1.5, hi: v.hi + 1.6, arch: false })), 0, 0.05);
  for (const v of [hall[0], hall[2]]) {
    p.quad('#1f1d1b', [v.x - 0.9, HALL, -0.55], [v.x + 0.9, HALL, -0.55], [v.x + 0.9, v.hi, -0.55], [v.x - 0.9, v.hi, -0.55]);
    for (const s of [-1, 1]) {
      gate(p, Math.min(v.x, v.x + s * 0.86), Math.max(v.x, v.x + s * 0.86), HALL, v.hi - 0.6, -0.42);
      p.box('#4a3324', v.x + (s < 0 ? -0.88 : 0.8), v.x + (s < 0 ? -0.8 : 0.88), HALL, v.hi, -0.5, -0.4);
    }
    gateLight(p, v.x, v.hi - 0.55, v.hi, 0.86, -0.42);
    gableWindow(p, S, v, 4.9, 0.55, 1, HALL);
    // half-round light over the door
    const o: Win = { x: v.x, w: 2.3, lo: 6.75, hi: 8.35, arch: true };
    p.pane(o, 0.02, C.iron, 6, 1, 0.05, '#3a4247');
    p.surround(S, o, 0, 0.3, 0.12, 0.2);
  }
  const m = hall[1];
  p.surround(S, m, 0, 0.45, 0.2, 0);
  keystone(p, S, m.x, m.hi - 0.05, m.hi + 0.7, 0.1, 0.25, (q) => mask(q, S, m.x, m.hi + 0.3, 0.33, 0.45));
  // the way to the court is open by day: its leaves are turned back against the walls of the hall
  for (const s of [-1, 1]) { const q = new Part(); gate(q, 0, 1.45, HALL, 5.2, 0); p.add(q, m.x + s * 1.47, 0, -0.62, Math.PI / 2); }
  p.box(C.iron, m.x - 1.45, m.x + 1.45, 5.15, 5.35, -0.36, -0.24, true);
  scrollwork(p, C.iron, m.x - 1.0, m.x + 1.0, 5.4, 7.9, -0.3, 0.6);
  // the hall behind the gate: steps up to the court, warm light, columns
  hallBehind(p, m);
  // lantern on three chains in the middle bay, two smaller ones
  for (const v of wins) lantern(p, v.x, v === wins[1] ? 6.9 : 7.4, 2.2, v === wins[1] ? 1.25 : 0.95, 9.9);

  // loggia over the vestibule
  loggia(p, L, Z, PIERS, wins.map((v): [number, number] => [v.x, 2.24]));
  p.on([0, 0], [0, Z], (q) => loggia(q, Z, 0, [Z - 0.8], [[2.1, 2.24]]));
  p.on([L, Z], [L, 0], (q) => loggia(q, Z, 0, [0.8], [[Z - 2.1, 2.24]]));
  p.volume([[0.1, 0], [L - 0.1, 0], [L - 0.1, Z - 0.1], [0.1, Z - 0.1]], BELT - 0.1, BELT + 0.14, 'slab#cfc8b8', null);
  const doors: Win[] = wins.map((v): Win => ({ x: v.x, w: 1.7, lo: BELT + 0.14, hi: 16.4 }));
  p.wall('#97804f', 0, L, BELT, CAP + 0.4, doors, 0, 0.4);
  for (const v of doors) {
    p.pane(v, -0.36, '#4c3222', 2, 5, 0.1);
    gableWindow(p, S, v, 16.6, 0.6, 1, v.lo);
    frame(p, '#c79a55', v.x - 1.9, v.x + 1.9, 13, 19, 0, 0.1, 0.05);
  }
  crownedShield(p, '#8a7442', 7.95, 17.6, 0.1, 1.5);
  for (const x of [0.8, 5.55, 10.35, 15.1]) flatIonic(p, S, x, 0.74, SILL, CAP);
  p.box(S, 0, L, BELT + 0.14, SILL - 0.1, 0, 0.12);
  coffers(p, S, '#c5a977', 0.7, L - 0.7, 0.1, Z - 1.05, CAP + 0.42, 6, 2);
  // gilt letters on the frieze
  p.text(C.gold, 'VNIVERSITAS · LITTERARVM · VINDOBONENSIS', L / 2, 19.93, 0.46, Z + 0.055, 0.03, 7, true);
  gable(p);
}
function gateLight(p: Part, x: number, y0: number, y1: number, h: number, z: number): void {
  lattice(p, C.iron, x - h, x + h, y0, y1, z, 6);
  for (const y of [y0, y1 - 0.04]) p.box(C.iron, x - h, x + h, y, y + 0.05, z - 0.03, z + 0.03);
}
/** Hall behind the portico, nine steps up, and the aula beyond, which leads to the middle door of the court. */
function hallBehind(p: Part, m: Win): void {
  const [w, d, y1] = [3.6, 11, 8.9];
  const wall = '#c9bfa9';
  const x0 = m.x - w;
  const x1 = m.x + w;
  p.quad(wall, [x0, HALL, -0.6], [x0, HALL, -d], [x0, y1, -d], [x0, y1, -0.6], 0.7);
  p.quad(wall, [x1, HALL, -d], [x1, HALL, -0.6], [x1, y1, -0.6], [x1, y1, -d], 0.7);
  ceiling(p, wall, x0, x1, -d, -0.6, y1, 0.55);
  p.quad('slab#b9b1a0', [x0, HALL, -0.6], [x1, HALL, -0.6], [x1, HALL, -d], [x0, HALL, -d], 0.8);
  for (let i = 0; i < 9; i++) p.box('#b5ad9d', x0, x1, HALL, HALL + 0.175 * (i + 1), -d, -5.4 - i * 0.33);
  for (const x of [m.x - 2.3, m.x + 2.3]) for (const z of [-3.6, -8.6]) p.column(wall, x, z, HALL, y1, 0.34, 12);
  p.ball('glow#fff0d0', [m.x, 6.6, -4.6], 0.3, 12);
  p.quad('slab#b9b1a0', [m.x - m.w / 2, HALL, 0.02], [m.x + m.w / 2, HALL, 0.02], [m.x + m.w / 2, HALL, -0.62], [m.x - m.w / 2, HALL, -0.62], 0.9);
  // aula: three naves between plain columns; three more steps before the court, whose paving begins there
  const [floor, end, top, half, rise] = [HALL + 9 * 0.175, 26.6 - 58.4, 10, 5.6, -24.6];
  const door = COURT_FLOOR + 0.3;
  const [a, b] = [m.x - half, m.x + half];
  p.quad(wall, [a, floor, -d], [a, floor, end], [a, top, end], [a, top, -d], 0.75);
  p.quad(wall, [b, floor, end], [b, floor, -d], [b, top, -d], [b, top, end], 0.75);
  ceiling(p, '#e0d8c6', a, b, end, -d, top, 0.75);
  p.quad('slab#b9b1a0', [a, floor, -d], [b, floor, -d], [b, floor, rise], [a, floor, rise], 0.85);
  for (let i = 0; i < 3; i++) p.box('slab#b5ad9d', a, b, floor - 0.1, floor + ((door - floor) * (i + 1)) / 3, end, rise - i * 0.34);
  p.wall(wall, a, b, floor, top, [{ x: m.x, w: 2.95, lo: door, hi: 9.6, arch: true }], end, 0);
  const back = new Part();
  back.wall(wall, -b, -a, floor, top, [{ x: -m.x, w: 2 * w, lo: floor, hi: y1 }], 0, 0);
  p.add(back, 0, 0, -d, Math.PI);
  for (let i = 0; i < 5; i++) {
    const z = -d - 2 - i * 4.1;
    const y = z < rise ? door : floor;
    p.box('#d9ceb6', a, b, top - 0.35, top, z - 0.3, z + 0.3, true);
    for (const s of [-1, 1]) {
      const x = m.x + s * 3.05;
      p.box('#a9a294', x - 0.5, x + 0.5, y, y + 0.9, z - 0.5, z + 0.5, true);
      p.column('#d8cfbd', x, z, y + 0.9, top - 0.35, 0.36, 14);
      const [u, v] = s < 0 ? [a, a + 0.16] : [b - 0.16, b];
      p.box('#d9ceb6', u, v, floor, top, z - 0.35, z + 0.35, true);
      // doors to the staircases and offices
      if (i % 2) continue;
      const [e, f] = s < 0 ? [a, a + 0.1] : [b - 0.1, b];
      p.box('#5b3b27', e, f, y, y + 3.1, z - 2.85, z - 1.25, true);
      p.box('#c9bfa9', s < 0 ? a : b - 0.2, s < 0 ? a + 0.2 : b, y + 3.1, y + 3.4, z - 3.1, z - 1, true);
    }
    if (i % 2 === 0) { p.limb(C.iron, [m.x, top, z - 2], [m.x, 7.6, z - 2], 0.02, 0.02, 4); p.ball('glow#fff0d0', [m.x, 7.4, z - 2], 0.3, 12); }
  }
}

/** black lantern with glass sides under a crown, hanging from `up` or standing when it is 0 */
export function lantern(p: Part, x: number, y: number, z: number, s: number, up = 0): void {
  stamp(p, 'lantern', x, y, z, (q) => {
    const I = C.iron;
    q.lathe(I, [[0, -0.16], [0.05, -0.12], [0.03, -0.06], [0.13, 0]], 0, 0, 6);
    q.lathe('glow#e8e2cf', [[0.13, 0.02], [0.25, 0.52]], 0, 0, 6);
    q.lathe(I, [[0.13, 0], [0.15, 0.03], [0.13, 0.05]], 0, 0, 6);
    q.lathe(I, [[0.26, 0.5], [0.31, 0.53], [0.31, 0.57], [0.2, 0.66], [0.12, 0.72], [0.12, 0.76], [0.08, 0.8]], 0, 0, 6);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const at = (r: number, h: number): V3 => [Math.sin(a) * r, h, Math.cos(a) * r];
      q.limb(I, at(0.135, 0.02), at(0.258, 0.52), 0.014, 0.014, 4);
      q.limb(I, at(0.29, 0.56), at(0.34, 0.66), 0.018, 0.006, 4);
      q.limb(I, at(0.1, 0.78), at(0.13, 0.88), 0.014, 0.014, 4);
      q.limb(I, at(0.13, 0.88), at(0.01, 0.98), 0.014, 0.012, 4);
    }
    q.ball(I, [0, 1.0, 0], 0.035, 6);
  }, 0, s);
  if (up) p.limb(C.iron, [x, y + s, z], [x, up, z], 0.015, 0.015, 4);
}

/** grey column with an Ionic head and three lanterns: one on top, two on scrolled arms along `ry` */
export function lampColumn(p: Part, x: number, y: number, z: number, ry: number): void {
  stamp(p, 'lamp-column', x, y, z, (q) => {
    const [G, I] = [C.granite, C.iron];
    q.box(G, -0.62, 0.62, 0, 0.18, -0.62, 0.62, true);
    q.box(G, -0.5, 0.5, 0.18, 1.02, -0.5, 0.5, true);
    for (const [y, r] of [[1.02, 0.56], [1.1, 0.64]]) q.box(G, -r, r, y, y + 0.1, -r, r, true);
    q.lathe(G, [[0.4, 1.2], [0.38, 1.3], [0.27, 1.5], [0.25, 1.7]], 0, 0, 16);
    ionic(q, G, 0, 0, 1.6, 4.75, 0.225, false, 16);
    q.box(G, -0.2, 0.2, 4.75, 4.9, -0.2, 0.2, true);
    q.lathe(I, [[0.17, 4.9], [0.08, 4.98], [0.05, 5.12], [0.09, 5.18]], 0, 0, 8);
    lantern(q, 0, 5.32, 0, 1.15);
    q.lathe(I, [[0.24, 3.3], [0.26, 3.34], [0.26, 3.42], [0.24, 3.46]], 0, 0, 16);
    for (const s of [-1, 1]) {
      q.limb(I, [s * 0.24, 3.38, 0], [s * 0.86, 3.38, 0], 0.03, 0.026, 6);
      const curl = (cx: number, cy: number, r: number, a0: number, n: number, t: number) => {
        for (let i = 0; i < 12; i++) {
          const at = (k: number): V3 => { const a = a0 + (k / 12) * n * Math.PI * 2; const d = r * (1 - 0.6 * (k / 12)); return [s * (cx + Math.cos(a) * d), cy + Math.sin(a) * d, 0]; };
          q.limb(I, at(i), at(i + 1), t, t, 4);
        }
      };
      curl(0.46, 3.12, 0.22, Math.PI * 0.5, 1.2, 0.02);
      curl(0.72, 3.24, 0.12, Math.PI * 0.5, -1.2, 0.016);
      curl(0.4, 3.56, 0.13, -Math.PI * 0.5, 1.2, 0.016);
      lantern(q, s * 0.86, 3.58, 0, 1.1);
      q.limb(I, [s * 0.86, 3.38, 0], [s * 0.86, 3.44, 0], 0.05, 0.05, 6);
    }
  }, ry);
}

/** pole with a hanging flag of the university; `tint` its colour */
export function flag(p: Part, x: number, z: number, tint: Mat, k: number): void {
  const M = 'metal#b9bcbd';
  p.lathe(M, [[0.075, FOOT], [0.075, FOOT + 0.3], [0.05, FOOT + 0.32], [0.032, FOOT + 8.4], [0, FOOT + 8.5]], x, z, 10);
  // cloth held by a bar at the top, a little wind in it
  const [w, h, top] = [1.25, 4.6, FOOT + 8.1];
  const at = (i: number, j: number): V3 => {
    const [a, b] = [i / 8, j / 12];
    const g = 0.1 * a * Math.sin(b * 5 + k) + 0.07 * Math.sin(a * 6 + b * 3 + k * 2) * b;
    return [x + g, top - b * h - 0.04 * Math.sin(a * 3), z + 0.06 + a * w * (1 - 0.06 * b)];
  };
  p.curve(() => { for (let i = 0; i < 8; i++) for (let j = 0; j < 12; j++) p.quad(tint, at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), 1); });
  p.curve(() => { for (let i = 0; i < 8; i++) for (let j = 0; j < 12; j++) p.quad(tint, at(i, j), at(i, j + 1), at(i + 1, j + 1), at(i + 1, j), 0.94); });
  // the round seal near the hem
  for (const s of [-1, 1]) p.detail(0.05, () => {
    for (let i = 0; i < 18; i++) for (const [r0, r1] of [[0.34, 0.37], [0.2, 0.22]]) {
      const q = (r: number, t: number): V3 => { const a = (t / 18) * Math.PI * 2; const v = at(4 + (Math.cos(a) * r * 8) / w, 9.6 + (Math.sin(a) * r * 12) / h); return [v[0] + s * 0.012, v[1], v[2]]; };
      if (s > 0) p.quad('#f1f1ec', q(r0, i), q(r0, i + 1), q(r1, i + 1), q(r1, i));
      else p.quad('#f1f1ec', q(r0, i), q(r1, i), q(r1, i + 1), q(r0, i + 1));
    }
  });
  p.limb(M, [x, top + 0.03, z], [x, top + 0.03, z + w + 0.08], 0.015, 0.015, 5);
}

/** beam between two points with level sides: [across, from, to] in height over the line */
function beam(p: Part, m: Mat, a: V3, b: V3, w: number, y0: number, y1: number, ends = false): void {
  const l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1;
  const [nx, nz] = [(-(b[2] - a[2]) / l) * (w / 2), ((b[0] - a[0]) / l) * (w / 2)];
  const at = (v: V3, s: number, y: number): V3 => [v[0] + nx * s, y > -90 ? v[1] + y : FOOT, v[2] + nz * s];
  p.quad(m, at(a, 1, y0), at(b, 1, y0), at(b, 1, y1), at(a, 1, y1));
  p.quad(m, at(b, -1, y0), at(a, -1, y0), at(a, -1, y1), at(b, -1, y1));
  p.quad(m, at(a, 1, y1), at(b, 1, y1), at(b, -1, y1), at(a, -1, y1));
  if (y0 > -90) p.quad(m, at(a, -1, y0), at(b, -1, y0), at(b, 1, y0), at(a, 1, y0), 0.8);
  if (ends) {
    p.quad(m, at(a, -1, y0), at(a, 1, y0), at(a, 1, y1), at(a, -1, y1));
    p.quad(m, at(b, 1, y0), at(b, -1, y0), at(b, -1, y1), at(b, 1, y1));
  }
}
/** stone rail with balusters that follows a rising, bending line; posts at the points named */
function parapetAlong(p: Part, m: Mat, line: V3[], posts: number[], h = 1.02): void {
  let run = 0;
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]];
    beam(p, m, a, b, 0.42, 0, 0.17);
    beam(p, m, a, b, 0.34, h - 0.2, h - 0.12);
    beam(p, m, a, b, 0.46, h - 0.12, h);
    const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
    for (; run < l; run += 0.335) {
      const t = run / l;
      const y = a[1] + (b[1] - a[1]) * t;
      const [x, z] = [a[0] + (b[0] - a[0]) * t, a[2] + (b[2] - a[2]) * t];
      if (posts.some((k) => Math.hypot(line[k][0] - x, line[k][2] - z) < 0.42)) continue;
      stamp(p, 'ramp-baluster', x, y, z, (q) => turned(q, m, [[0.1, 0.17], [0.06, 0.27], [0.115, 0.43], [0.05, 0.7], [0.1, 0.77], [0.1, h - 0.2]], 0, 0, 6, Math.PI * 2));
    }
    run -= l;
  }
  for (const k of posts) {
    const [x, y, z] = line[k];
    const n = line[Math.min(k + 1, line.length - 1)];
    const o = line[Math.max(k - 1, 0)];
    const q = new Part();
    q.box(m, -0.3, 0.3, -0.05, h - 0.08, -0.26, 0.26, true);
    q.box(m, -0.37, 0.37, h - 0.08, h + 0.07, -0.33, 0.33, true);
    p.add(q, x, y, z, Math.atan2(o[2] - n[2], n[0] - o[0]));
  }
}

/** drive up one side of the stairs, to the arch at the side of the portico: [u, w] of its inner and its outer rail, read off the aerial photograph */
const INNER: Pt2[] = [[57.4, 7.86], [57.4, 16], [57.4, 22], [57.6, 24], [58.2, 26.2], [59.2, 28.6], [60.6, 30.8], [62.4, 32.6], [64.4, 33.9], [66.4, 34.6], [68.2, 35.1], [69.5, 36], [70.3, 37.3], [70.7, 38.6]];
const OUTER: Pt2[] = [[62.6, 7.86], [62.6, 16], [62.6, 22], [62.8, 23.4], [63.4, 24.8], [64.4, 25.9], [65.7, 26.6], [66.9, 26.7], [68.1, 26.3], [69.2, 25.4], [70, 24.2], [70.5, 22.7]];
const measure = (o: Pt2[]): number[] => { const out = [0]; for (let i = 1; i < o.length; i++) out.push(out[i - 1] + Math.hypot(o[i][0] - o[i - 1][0], o[i][1] - o[i - 1][1])); return out; };
/** height of the drive `s` metres from its upper end */
const slope = (s: number): number => Math.max(FOOT + 0.02, HALL - 0.12 - Math.max(0, s - 3) * 0.085);

export function ramps(p: Part, north: boolean): void {
  const set = (o: Pt2[]): Pt2[] => (north ? o.map(mir) : o);
  const rise = (o: Pt2[]): V3[] => { const s = measure(o); const q = set(o); return q.map(([u, w], i): V3 => [u, slope(s[i]), w]); };
  const [a, b] = [rise(INNER), rise(OUTER)];
  // paved surface between the two rails, then the apron out to the pavement of the Ring
  const pave = 'rub#8f8b84';
  const near = (v: V3, o: V3[]): V3 => o.reduce((m, q) => (Math.hypot(q[0] - v[0], q[2] - v[2]) < Math.hypot(m[0] - v[0], m[2] - v[2]) ? q : m));
  const face = (x: V3, y: V3, z: V3) => p.up(pave, x, y, z);
  for (let i = 0; i + 1 < a.length; i++) {
    const [c, d] = [near(a[i], b), near(a[i + 1], b)];
    face(a[i], a[i + 1], d);
    if (c !== d) for (let k = b.indexOf(c); k < b.indexOf(d); k++) face(a[i], b[k], b[k + 1]);
  }
  const edge: V3 = [71.6, FOOT + 0.015, set([[0, 38.6]])[0][1]];
  const edge2: V3 = [71.6, FOOT + 0.015, set([[0, 22.7]])[0][1]];
  const last = near(a[a.length - 1], b);
  for (let k = b.indexOf(last); k + 1 < b.length; k++) face(edge2, b[k], b[k + 1]);
  face(a[a.length - 1], last, edge2);
  face(a[a.length - 1], edge2, edge);
  // retaining walls: smooth towards the area, squared granite towards the forecourt
  for (let i = 0; i + 1 < a.length; i++) beam(p, S, a[i], a[i + 1], 0.42, -99, 0, i + 2 === a.length);
  for (let i = 0; i + 1 < b.length; i++) beam(p, S, b[i], b[i + 1], 0.42, -99, 0, i + 2 === b.length);
  const [f, g]: Pt2[] = north ? [mir([62.82, 22]), mir([62.82, 7.9])] : [[62.82, 22], [62.82, 7.9]];
  const [l, r] = north ? [g, f] : [f, g];
  p.on(l, r, (q, len) => {
    const high = (x: number) => slope(north ? x + 0.4 : len - x + 0.4);
    const rows = 7;
    for (let i = 0; i < rows; i++) {
      const y = FOOT + i * 0.42;
      const n = 9;
      for (let k = 0; k < n; k++) {
        const [x0, x1] = [(k + (i % 2) / 2) * (len / n), Math.min(len, (k + 1 + (i % 2) / 2) * (len / n))];
        const top = Math.min(high(x0), high(x1)) - 0.12;
        if (x1 - x0 < 0.2 || top - y < 0.12) continue;
        q.box(C.granite, x0 + 0.02, x1 - 0.02, y + 0.02, Math.min(top, y + 0.39), 0, 0.09, false, 0.94 + 0.1 * ((k * 7 + i * 3) % 5) * 0.2);
      }
    }
    // stone bench along its foot
    q.box(C.granite, 0.6, len - 1, FOOT + 0.38, FOOT + 0.5, 0.05, 0.62, true);
    for (let x = 1.2; x < len - 1.2; x += 2.3) q.box(C.granite, x - 0.14, x + 0.14, FOOT, FOOT + 0.38, 0.08, 0.5, true);
  });
  parapetAlong(p, C.pale, a, [0, 1, 2, 4, 6, 8, 10, 13]);
  parapetAlong(p, C.pale, b, [0, 1, 2, 5, 8, 11]);
  const [c] = set([[70.6, 21.9]]);
  lampColumn(p, c[0], FOOT, c[1], Math.PI / 2);
  // flags in the forecourt
  [10.6, 13.6, 16.6].forEach((w, i) => { const [q] = set([[64.2, w]]); flag(p, q[0], q[1], i === 1 ? '#e0672f' : '#2d74b8', i * 1.7 + (north ? 2 : 0)); });
}

/** stairs between two great blocks, the lowest steps running round them; x and z as in the portico */
export function stairs(p: Part): void {
  const G = 'slab#b7b6b0';
  const n = 17;
  const h = (HALL - FOOT) / n;
  for (let i = 0; i < n; i++) {
    const y = HALL - h * (i + 1);
    const z = Z + 1 + 0.34 * (i + 1);
    const wide = i > 11 ? 1.25 + (i - 12) * 0.34 : -1.69;
    const [a, b] = [-wide, L + wide];
    p.box(i > 11 ? C.granite : G, a, b, y - 0.02, y + h, Z + 0.9, z, false, 0.96 + 0.06 * ((i * 5) % 3));
    // rounded nosing casts the thin shadow under each tread
    p.box('#c2c1bb', a, b, y + h - 0.045, y + h, z, z + 0.035);
  }
  for (const s of [-1, 1]) {
    // End stones centred 7.2 m either side of the axis, front at
    // 68.35 m in the 2025 orthophoto and 2015 laser section.
    const x = s < 0 ? 0.75 : L - 0.75;
    const M = C.granite;
    const [a, b] = [x - 0.95, x + 0.95];
    p.box(M, a - 0.08, b + 0.08, FOOT, FOOT + 0.3, 7.15, 9.85, true);
    p.box(M, a, b, FOOT + 0.3, 1.28, 7.25, 9.75, true);
    p.box(M, a - 0.08, b + 0.08, 1.28, 1.38, 7.15, 9.85, true);
    p.box(M, a - 0.18, b + 0.18, 1.38, 1.56, 7.05, 9.95, true);
    p.box(M, a - 0.06, b + 0.06, 1.56, 1.66, 7.17, 9.83, true);
    for (const f of [-1, 1]) p.on(f < 0 ? [a, 7.45] : [b, 9.55], f < 0 ? [a, 9.55] : [b, 7.45], (q, l) => frame(q, M, 0.1, l - 0.1, FOOT + 0.45, 1.12, 0, 0.06, 0.03));
    // low wall back to the portico, the lamp on it
    p.box(M, x - 0.55, x + 0.55, FOOT, 1.16, Z + 0.8, 7.25, true);
    p.box(M, x - 0.65, x + 0.65, 1.16, 1.34, Z + 0.7, 7.25, true);
    lampColumn(p, x, 1.34, 6.54, 0);
  }
  // iron handrails on the steps
  for (const x of [L / 2 - 2.4, L / 2 + 2.4]) {
    const top = (z: number) => HALL - ((z - Z - 1) / 0.34) * h;
    p.limb(C.iron, [x, HALL + 0.95, Z + 1.1], [x, top(11.6) + 0.95, 11.6], 0.022, 0.022, 6);
    for (const z of [Z + 1.2, 8, 9.8, 11.5]) p.limb(C.iron, [x, top(z) - 0.1, z], [x, top(z) + 0.95, z], 0.018, 0.018, 5);
  }
}

/** strip of the middle block beside the portico, both storeys */
export function flank(p: Part, len: number, reach: number): void {
  p.wall('#c4b48f', 0, len, FOOT, PIL + 0.1, [], 0, 0);
  p.box(S, 0, len + (reach ? 0.2 : 0), FOOT, LEDGE - 0.5, 0, 0.2);
  if (len > 1) {
    p.courses(S, 0, len + reach, LEDGE, PIL, 0, 0.09, 0.62, [], 0, 0.055);
    lowPilaster(p, len / 2, 1.0);
  }
  p.wall(S, 0, len, BELT, CAP + 0.1, [], 0, 0);
  p.box(S, 0, len, BELT, SILL, 0, 0.14);
  p.box(S, 0, len, 16.8, 17.1, 0, 0.06);
  if (len > 1) {
    pedestal(p, S, len / 2, 1, 0.34);
    flatIonic(p, S, len / 2, 0.82, SILL, CAP);
    garlands(p, S, 0.1, len - 0.1, 20.18, 0.06);
  }
}

/** ring of the block over the roofs, standing a little back from the walls below */
export const TOWER: Pt2[] = [[26.15, 9.35], [57.95, 9.35], [57.95, -10.13], [26.15, -10.13]];
const [TB, TC, TE] = [23.35, 28.75, 30.35];
/** upper storey of the middle block with its windows, paired corner pilasters and cornice */
export function tower(p: Part): void {
  const M = C.pale;
  const o = TOWER;
  p.run(o, [[0.12, EAVE - 0.4], [0.12, 22.9], [0.2, 22.96], [0.2, 23.1], [0.05, TB]], M, true);
  o.forEach((a, i) => p.on(a, o[(i + 1) % 4], (q, len) => {
    const long = len > 25;
    const xs = long ? [5.35, 10.65, 15.9, 21.15, 26.45].map((x) => (x * len) / 31.8) : [5.1, len / 2, len - 5.1];
    const wins = xs.map((x): Win => ({ x, w: long ? 1.9 : 2.2, lo: 24.35, hi: 26.95 }));
    q.wall(M, 0, len, TB, TC + 0.1, wins, 0, 0.38);
    for (const v of wins) {
      q.pane(v, -0.34, C.sash, 4, 3, 0.07);
      stamp(q, `tower${v.w}`, v.x, 0, 0, (s) => {
        const w = { ...v, x: 0 };
        s.surround(M, w, 0, 0.26, 0.13, 0.18);
        s.box(M, -v.w / 2 - 0.4, v.w / 2 + 0.4, 27.21, 27.4, 0, 0.1);
        s.run([[-v.w / 2 - 0.42, 0], [v.w / 2 + 0.42, 0]], [[0.12, 27.4], [0.18, 27.48], [0.34, 27.54], [0.36, 27.68], [0, 27.76]], M);
        festoon(s, M, -v.w / 2, v.w / 2, 23.98, 0.05, 0.28, 0.08);
      });
    }
    const mid = xs.slice(1).map((x, k) => (x + xs[k]) / 2);
    const pil = [0.62, 2.55, ...mid.flatMap((x) => (long ? [x] : [x - 0.62, x + 0.62])), len - 2.55, len - 0.62];
    for (const x of pil) stamp(q, 'tower-pilaster', x, 0, 0, (s) => leafPilaster(s, M, 0, 0.86, TB, TC, 0.17));
    // sunk fields between the paired pilasters
    for (const x of [1.58, len - 1.58]) frame(q, M, x - 0.42, x + 0.42, TB + 0.6, TC - 0.9, 0, 0.05, 0.04);
    const f = [0.1, ...mid, len - 0.1];
    // thick foliage hangs from capital to capital
    for (let k = 0; k + 1 < pil.length; k++) if (pil[k + 1] - pil[k] > 1.4) {
      const [a, b] = [pil[k] + 0.52, pil[k + 1] - 0.52];
      const n = Math.max(1, Math.round((b - a) / 1.15));
      for (let i = 0; i < n; i++) garland(q, C.stone, a + ((b - a) * i) / n, a + ((b - a) * (i + 1)) / n, TC - 0.2, 0.02, 0.36, 0.15, 7);
    }
    // attic rail with panelled posts
    rail(q, M, 0.05, len - 0.05, TE, 1.45, -0.2, [0.7, ...(long ? mid : [len / 3, (2 * len) / 3]), len - 0.7], 1.4, 0.4);
  }));
  cornice(p, M, o, TC, TE, 0.95, { closed: true, dentil: 0.3, bracket: 0.78, back: 1.6 });
}

/** court side of the middle block: arches with glazed doors, an order over them, the plain gable */
export function courtPavilion(p: Part, len: number, floor: number): void {
  const M = C.court;
  const step = 4.75;
  const xs = [-1, 0, 1].map((k) => len / 2 + k * step);
  const doors = xs.map((x): Win => ({ x, w: 2.95, lo: floor + 0.3, hi: 9.6, arch: true }));
  p.wall(M, 0, len, floor, PIL + 0.2, doors, 0, 0.8);
  p.courses(M, 0, len, floor + 0.9, PIL, 0, 0.05, 0.6, xs.map((x) => ({ x, w: 5.4, lo: 0, hi: 12 })), 1.5, 0.05);
  p.box(M, 0, len, floor, floor + 0.3, 0, 0.7);
  p.box(M, 0, len, floor, floor + 0.15, 0, 1.05);
  // the middle one stands open to the aula
  doors.forEach((v, i) => glazedDoor(p, v, M, i === 1));
  const cols = [-1.5, -0.5, 0.5, 1.5].map((k) => len / 2 + k * step);
  for (const x of cols) {
    pedestal(p, M, x, 1.15, 0.62, floor, floor + 1.1);
    stamp(p, `tuscan-${M}`, x, 0, 0.1, (q) => tuscan(q, M, floor + 1.1, PIL + 0.15, 0.42));
  }
}
/** Tuscan half column */
export function tuscan(p: Part, m: Mat, y0: number, y1: number, r: number): void {
  p.box(m, -r * 1.35, r * 1.35, y0, y0 + r * 0.3, 0, r * 1.35);
  turned(p, m, [[r * 1.3, y0 + r * 0.3], [r * 1.32, y0 + r * 0.5], [r * 1.2, y0 + r * 0.66], [r * 1.04, y0 + r * 0.74], [r, y0 + r], [r, y0 + (y1 - y0) * 0.35], [r * 0.95, y0 + (y1 - y0) * 0.68], [r * 0.86, y1 - r * 1.3], [r * 0.94, y1 - r * 1.26], [r * 0.94, y1 - r * 1.14], [r * 0.86, y1 - r * 1.1], [r * 0.86, y1 - r * 0.76], [r * 1.0, y1 - r * 0.66], [r * 1.2, y1 - r * 0.42], [r * 1.22, y1 - r * 0.34]], 0, 0, 9);
  p.box(m, -r * 1.35, r * 1.35, y1 - r * 0.34, y1, 0, r * 1.35);
}
/** arched frame with a pair of glazed doors, their small gables and the fan of lights over them */
export function glazedDoor(p: Part, v: Win, m: Mat, open = false): void {
  const top = v.hi - v.w / 2;
  const W = '#4f3322';
  const z = -0.7;
  const glazed = open ? { ...v, lo: v.lo + 2.9 } : v;
  p.pane(glazed, z, W, 4, 0, 0.12, '#3e3a33');
  archBars(p, glazed, z, W);
  p.box(W, v.x - v.w / 2, v.x + v.w / 2, v.lo + 2.62, v.lo + 2.9, z, z + 0.14);
  p.prism(W, [[v.x - 1.1, v.lo + 2.9], [v.x + 1.1, v.lo + 2.9], [v.x, v.lo + 3.35]], z, z + 0.12);
  if (open) for (const s of [-1, 1]) {
    // leaves turned back into the hall
    const [a, b] = s < 0 ? [v.x - 1.42, v.x - 1.34] : [v.x + 1.34, v.x + 1.42];
    p.box(W, a, b, v.lo, v.lo + 0.85, z - 1.3, z, true);
    for (const [y0, y1, z0, z1] of [[0.85, 2.62, -1.3, -1.18], [0.85, 2.62, -0.12, 0], [2.5, 2.62, -1.3, 0]]) p.box(W, a, b, v.lo + y0, v.lo + y1, z + z0, z + z1, true);
  }
  else for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [v.x - 1.05, v.x - 0.03] : [v.x + 0.03, v.x + 1.05];
    p.box(W, a, b, v.lo, v.lo + 0.85, z, z + 0.09);
    frame(p, W, a + 0.12, b - 0.12, v.lo + 0.14, v.lo + 0.72, z + 0.09, 0.06, 0.03);
    p.box(W, a, a + 0.12, v.lo, v.lo + 2.62, z, z + 0.1);
    p.box(W, b - 0.12, b, v.lo, v.lo + 2.62, z, z + 0.1);
    p.limb('metal#c0a040', [v.x + s * 0.12, v.lo + 0.95, z + 0.15], [v.x + s * 0.12, v.lo + 1.4, z + 0.15], 0.02, 0.02, 6);
  }
  for (const s of [-1, 1]) {
    const [a, b] = s > 0 ? [v.x + v.w / 2, v.x + v.w / 2 + 0.38] : [v.x - v.w / 2 - 0.38, v.x - v.w / 2];
    p.box(m, a, b, v.lo, top - 0.44, 0, 0.1);
    for (const [y, h, d] of [[top - 0.44, 0.08, 0.15], [top - 0.36, 0.18, 0.11], [top - 0.18, 0.18, 0.22]]) p.box(m, a - 0.03, b + 0.03, y, y + h, 0, d);
  }
  p.arc(m, v.x, top, v.w / 2, v.w / 2 + 0.2, 0, 0.1);
  p.arc(m, v.x, top, v.w / 2 + 0.2, v.w / 2 + 0.38, 0, 0.17);
  keystone(p, m, v.x, v.hi - 0.04, v.hi + 0.62, 0.05, 0.24, (q) => mask(q, m, v.x, v.hi + 0.3, 0.28, 0.4));
}

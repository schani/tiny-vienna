import type { Pt2 } from '../../../types';
import { bend } from '../../heroes/eastKit';
import { Part, type V3, type Win } from '../../heroes/iconicKit';
import { festoon, leaf, mask, palmette } from '../../heroes/ringOrnament';
import { spiral, strip } from '../../heroes/palaceKit';
import { archivolt, frame, tendril } from '../arkaden/kit';
import { bracket, stamp, teeth } from '../palais-ephrussi/kit';
import { arms, BANDS, candelabra, CORNICE, field, fret, GOLD, GREEN, GUTTER, modillion, panel, pilaster, rail, SASH, TRIM, WALL, worm, ZINC } from './parts';

/**
 * Round corner of the palace: rusticated drum, moulded corbel, oriel through three storeys with a balcony on scrolls, lantern
 * with bull's eyes, onion dome of green copper. Circle from the laser scan of the city, members from three photographs whose
 * cameras were fitted to the survey.
 */
export const T: Pt2 = [595.53, 394.46];
/** middle of the corner, turned from south towards east */
export const FACE = (100.4 * Math.PI) / 180;
const R = 2.1;
/** cornice, lantern and dome of the tower lie this much higher than the cornice of the fronts */
const UP = 0.42;
const rad = (d: number): number => (d * Math.PI) / 180;
/** pilasters and narrow windows of the oriel, metres along its curve */
const POSTS = [-70, -33, 33, 70].map((d) => rad(d) * R);
const SIDES = [-51.5, 51.5].map((d) => rad(d) * R);
const END = rad(118) * R;

export function tower(p: Part): void {
  const round = (r: number, draw: (q: Part) => void, step = 0.3): void => { const q = new Part(); draw(q); bend(p, q, T[0], T[1], r, FACE, step); };
  const ring = (o: Pt2[], m = TRIM, seg = 56): void => p.curve(() => p.lathe(m, o, T[0], T[1], seg));

  // drum with the bands of the ground floor
  ring([[1.98, -0.4], [1.98, 0.96], [1.9, 1.04], [1.8, 1.1], [1.7, 1.24], [1.64, 1.32], [1.62, 1.5], [1.6, 2.14], [1.7, 2.2], [1.8, 2.27], [1.82, 2.36], [1.62, 2.42], [1.6, 5.34]]);
  const e = rad(122) * 1.6;
  round(1.6, (q) => { for (const [a, b] of BANDS.slice(0, 3)) for (let k = -3; k < 3; k++) worm(q, (k * e) / 3, ((k + 1) * e) / 3, a, b, 0, 0.13); field(q, -e, e, 2.46, 3.38, 0, 0.03); field(q, -e, e, 3.92, 4.72, 0, 0.03); }, 0.2);
  // corbel: hollow, two rows of teeth, egg row, key band
  ring([[1.6, 5.3], [1.66, 5.36], [1.7, 5.46], [1.7, 5.5], [1.78, 5.52], [1.8, 5.7], [1.9, 5.74], [1.96, 5.84], [2.0, 5.86], [2.0, 5.98], [2.12, 6.04], [2.26, 6.1], [2.34, 6.24], [2.38, 6.3], [2.44, 6.33], [2.44, 6.7], [2.5, 6.74], [2.5, 6.8], [2.2, 6.84], [2.18, 7.16], [2.1, 7.2]]);
  round(1.72, (q) => teeth(q, TRIM, [[-rad(122) * 1.72, 0], [rad(122) * 1.72, 0]], 5.53, 5.68, 0.02, 0.15, 0.17));
  round(1.92, (q) => { const n = 58; for (let i = 0; i < n; i++) q.ball(TRIM, [(i / n - 0.5) * 2 * rad(120) * 1.92, 5.92, 0.09], [0.045, 0.065, 0.05], 6); });
  round(2.44, (q) => fret(q, -rad(112) * 2.44, rad(112) * 2.44, 6.36, 6.68, 0));

  // oriel, storey by storey: a broad window in the middle and a narrow one at each side
  round(R, (q) => {
    const set = (w: number, s: number, lo: number, hi: number): Win[] => [{ x: 0, w, lo, hi }, ...SIDES.map((x) => ({ x, w: s, lo, hi }))];
    const mezz = set(1.18, 0.56, 7.3, 9.5);
    const noble = set(1.28, 0.58, 11.2, 15.42);
    const attic = set(1.06, 0.52, 19.06, 20.92);
    q.wall(WALL, -END, END, 7.1, 10.6, mezz, 0, 0.24); q.wall(WALL, -END, END, 10.6, 17.7, noble, 0, 0.24); q.wall(WALL, -END, END, 17.7, 21.4 + UP, attic, 0, 0.22);
    for (const o of mezz) { q.pane(o, -0.2, SASH, 1, 2, 0.075); frame(q, TRIM, o, 0.11, 0.08, 0, false); }
    for (const o of noble) { q.pane({ ...o, hi: 15.12 }, -0.2, SASH, o.x ? 1 : 2, 0, 0.08); q.box(SASH, o.x - o.w / 2, o.x + o.w / 2, 15.1, 15.42, -0.24, -0.15); frame(q, TRIM, o, 0.11, 0.09, 0, false); }
    for (const o of attic) { q.pane(o, -0.18, SASH, 1, 2, 0.07); frame(q, TRIM, o, 0.11, 0.08, 0, false); }
    for (const x of POSTS) {
      // mezzanine: strip with a block across
      q.box(TRIM, x - 0.25, x + 0.25, 7.2, 10.3, 0, 0.07); q.box(TRIM, x - 0.29, x + 0.29, 8.1, 8.62, 0, 0.13); q.box(TRIM, x - 0.31, x + 0.31, 8.56, 8.64, 0, 0.16);
      // big scroll under the balcony with a leaf hanging from it
      bracket(q, TRIM, x, 9.86, 10.72, 0.05, 1.3, 0.36); q.box(TRIM, x - 0.24, x + 0.24, 10.66, 10.8, 0, 1.42);
      q.detail(0.06, () => {
        for (const s of [-1, 1]) { const o = spiral(0, 0, 0.2, 0.25, s * 1.4); stamp(q, `eye${s}`, x + s * 0.18, 10.46, 1.12, (c) => { const d = new Part(); strip(d, TRIM, o, o.map((_, i) => 0.07 - (0.03 * i) / o.length), 0, 0.03); c.add(d, 0, 0, 0, (s * Math.PI) / 2); }); }
        palmette(q, TRIM, x, 9.52, 0.08, 0.34, 0.38, 0.1, 5); leaf(q, TRIM, [x, 9.72], [x, 9.22], 0.4, 0.08, 0.08);
      });
      // piano nobile: carved pilaster, button, short carved strip above
      q.box(TRIM, x - 0.24, x + 0.24, 11.1, 17.24, 0, 0.08); q.box(TRIM, x - 0.28, x + 0.28, 11.1, 11.5, 0, 0.12);
      candelabra(q, x, 0.36, 11.6, 15.3, 0.08); candelabra(q, x, 0.36, 16.0, 17.12, 0.08);
      q.detail(0.05, () => { q.arc(TRIM, x, 15.76, 0, 0.13, 0.08, 0.13, 0, Math.PI * 2, 14); q.arc(TRIM, x, 15.76, 0.07, 0.1, 0.13, 0.15, 0, Math.PI * 2, 14); });
      q.box(TRIM, x - 0.27, x + 0.27, 17.24, 17.66, 0, 0.11); panel(q, x - 0.16, x + 0.16, 17.32, 17.58, 0.11);
      pilaster(q, x, 0.44, 18.86, 21.1 + UP, 0.09);
    }
    // small fluted console in the middle under the balcony
    bracket(q, TRIM, 0, 10.02, 10.78, 0.02, 0.4, 0.44); q.detail(0.04, () => { for (let i = -1; i < 2; i++) q.box(TRIM, i * 0.13 - 0.03, i * 0.13 + 0.03, 10.16, 10.7, 0.3, 0.43); });
    // fields over the windows: arms in the middle, scrolls beside
    panel(q, -0.78, 0.78, 15.92, 17.14, 0, 0.05, 0.07); arms(q, 0, 16.48, 0.01, 1.12, 1.15);
    for (const x of SIDES) { panel(q, x - 0.3, x + 0.3, 15.92, 17.14, 0, 0.05, 0.05); q.detail(0.05, () => { for (const [y, s] of [[16.25, 1], [16.78, -1]]) { const o = spiral(x, y, 0.2, 0.25, s * 1.5); strip(q, TRIM, o, o.map((_, i) => 0.07 - (0.03 * i) / o.length), 0, 0.06); for (const k of [-1, 1]) leaf(q, TRIM, [x, y], [x + k * 0.24, y + k * s * 0.18], 0.5, 0, 0.06, 0.1, true); } }); }
    for (const [a, b] of [[-0.92, 0.92], [SIDES[0] - 0.4, SIDES[0] + 0.4], [SIDES[1] - 0.4, SIDES[1] + 0.4]]) { q.box(TRIM, a, b, 17.24, 17.3, 0, 0.05); tendril(q, TRIM, a + 0.06, b - 0.06, 17.46, 0.24, 0.01); }
    q.box(TRIM, -END, END, 15.6, 15.68, 0, 0.035);
  });
  ring([[2.1, 17.16], [2.17, 17.19], [2.17, 17.24], [2.1, 17.27]]);

  // balcony: wide plate hollowed underneath, baluster rail between five posts
  ring([[2.1, 10.68], [2.4, 10.74], [3.3, 10.78], [3.44, 10.82], [3.5, 10.92], [3.64, 10.98], [3.72, 11.06], [3.72, 11.12], [2.0, 11.18]], TRIM, 72);
  round(3.4, (q) => {
    const at = [-102, -68, -34, 0, 34, 68, 102].map((d) => rad(d) * 3.4);
    at.forEach((x, i) => { q.box(TRIM, x - 0.17, x + 0.17, 11.14, 12.2, -0.14, 0.14, true); q.box(TRIM, x - 0.21, x + 0.21, 12.18, 12.26, -0.19, 0.19, true); if (i + 1 < at.length) rail(q, x + 0.17, at[i + 1] - 0.17, 11.14, 12.2, 0, 0.24, 7); });
  });

  // cornice between the storeys on small brackets
  ring([[2.1, 17.62], [2.16, 17.66], [2.16, 17.78], [2.24, 17.84], [2.24, 17.96], [2.3, 17.98], [2.34, 18.12], [2.34, 18.16], [2.42, 18.17], [2.42, 18.42], [2.62, 18.44], [2.64, 18.6], [2.74, 18.7], [2.74, 18.78]]);
  ring([[2.72, 18.76], [2.78, 18.78], [2.78, 18.81], [2.08, 18.96]], ZINC);
  round(2.34, (q) => { const l = rad(115) * 2.34; teeth(q, TRIM, [[-l, 0], [l, 0]], 18.0, 18.12, 0, 0.06, 0.13); const n = 26; for (let i = 0; i < n; i++) stamp(q, 'small', -l + ((i + 0.5) * 2 * l) / n, 0, 0, (c) => bracket(c, TRIM, 0, 18.2, 18.44, 0.06, 0.24, 0.17)); });
  // main cornice carried round
  ring(CORNICE.map(([d, y]): Pt2 => [2.12 + d * 1.1, y + UP]), TRIM, 72); ring(GUTTER.map(([d, y]): Pt2 => [2.12 + d * 1.1, y + UP]), ZINC, 72);
  round(2.13, (q) => { const l = rad(180) * 2.13; teeth(q, TRIM, [[-l, 0], [l, 0]], 21.53 + UP, 21.67 + UP, 0.1, 0.21, 0.17); const n = 20; for (let i = 0; i < n; i++) stamp(q, 'modillion', -l + ((i + 0.5) * 2 * l) / n, UP, 0.02, modillion); });

  const top = new Part(); lantern(top); p.add(top, 0, UP, 0);
}

function lantern(p: Part): void {
  const ring = (o: Pt2[], m = TRIM, seg = 48): void => p.curve(() => p.lathe(m, o, T[0], T[1], seg));
  ring([[2.0, 22.7], [2.0, 23.36], [1.94, 23.44], [1.82, 23.5], [1.78, 23.56], [1.76, 24.04], [1.84, 24.08], [1.9, 24.16], [1.9, 24.22], [1.76, 24.28]]);
  const n = 6;
  const l = (2 * Math.PI * 1.75) / n;
  for (let i = 0; i < n; i++) {
    const q = new Part();
    const [y, r] = [24.92, 0.34];
    // bull's eye in a wall that is filled in around it
    const hole = 24;
    for (let k = 0; k < hole; k++) {
      const [a, b] = [k, k + 1].map((j) => (j / hole) * Math.PI * 2);
      const out = (t: number): Pt2 => { const m = Math.min((l / 2) / Math.abs(Math.cos(t) || 1e-9), (Math.sin(t) > 0 ? 25.92 - y : y - 24.2) / Math.abs(Math.sin(t) || 1e-9)); return [Math.cos(t) * m, y + Math.sin(t) * m]; };
      const [u, v] = [out(a), out(b)];
      q.quad(WALL, [Math.cos(a) * r, y + Math.sin(a) * r * 1.1, 0], [...u, 0], [...v, 0], [Math.cos(b) * r, y + Math.sin(b) * r * 1.1, 0]);
      // corner of the field that the two rays leave open
      if (Math.abs(u[0] - v[0]) > 0.01 && Math.abs(u[1] - v[1]) > 0.01) q.tri(WALL, [...u, 0], [Math.abs(u[0]) > Math.abs(v[0]) ? u[0] : v[0], Math.abs(u[1] - y) > Math.abs(v[1] - y) ? u[1] : v[1], 0], [...v, 0]);
      q.quad(TRIM, [Math.cos(b) * r, y + Math.sin(b) * r * 1.1, 0.06], [Math.cos(b) * r, y + Math.sin(b) * r * 1.1, -0.2], [Math.cos(a) * r, y + Math.sin(a) * r * 1.1, -0.2], [Math.cos(a) * r, y + Math.sin(a) * r * 1.1, 0.06], 0.75);
      q.tri('glass#33393b', [0, y, -0.18], [Math.cos(a) * r, y + Math.sin(a) * r * 1.1, -0.18], [Math.cos(b) * r, y + Math.sin(b) * r * 1.1, -0.18]);
    }
    q.detail(0.03, () => { for (const [a, b] of [[0, 0.3], [0.5, 0.8], [0.25, 0.55], [0.75, 1.05]]) { const o = spiral(Math.cos(a * 6.283) * 0.15, y + Math.sin(a * 6.283) * 0.16, 0.13, a, 1.2, 12); for (let k = 0; k + 1 < o.length; k++) q.limb('metal#3a3a38', [...o[k], -0.12], [...o[k + 1], -0.12], 0.01, 0.01, 4); q.limb('metal#3a3a38', [Math.cos(b) * r, y + Math.sin(b) * r, -0.12], [0, y, -0.12], 0.01, 0.01, 4); } });
    archivolt(q, TRIM, 0, y, [[r + 0.005, r + 0.1, 0.07], [r + 0.1, r + 0.15, 0.1]], 0, 0, Math.PI * 2, 24);
    // long scrolls at both sides, low gable with shell above
    for (const s of [-1, 1]) {
      const top = spiral(s * 0.56, y + 0.36, 0.13, s > 0 ? 0.5 : 0, -s * 1.3); const foot = spiral(s * 0.6, y - 0.42, 0.14, s > 0 ? 0.5 : 0, s * 1.3);
      for (const o of [top, foot]) strip(q, TRIM, o, o.map((_, k) => 0.075 - (0.035 * k) / o.length), 0, 0.09);
      strip(q, TRIM, [top[0], [s * 0.54, y + 0.05], [s * 0.6, y - 0.16], foot[0]], [0.07, 0.09, 0.09, 0.07], 0, 0.08);
      const w: Pt2[] = [[s * 0.74, 25.52], [s * 0.74, 25.6], [s * 0.4, 25.72], [s * 0.1, 25.88], [s * 0.1, 25.8], [s * 0.4, 25.63]]; q.prism(TRIM, s > 0 ? w : [...w].reverse(), 0, 0.15);
      q.box(TRIM, s * 0.6 - 0.16, s * 0.6 + 0.16, 25.44, 25.54, 0, 0.12);
    }
    q.prism(TRIM, [[-0.09, y + 0.46], [0.09, y + 0.46], [0.13, 25.62], [-0.13, 25.62]], 0, 0.14); q.detail(0.05, () => palmette(q, TRIM, 0, 25.58, 0.08, 0.36, 0.28, 0.08, 7));
    // pilaster on the seam to the next field, carved, with the head of a lion over the cornice
    const x = l / 2;
    q.box(TRIM, x - 0.2, x + 0.2, 23.5, 24.06, 0, 0.12); q.box(TRIM, x - 0.17, x + 0.17, 24.24, 25.82, 0, 0.1); q.box(TRIM, x - 0.21, x + 0.21, 24.2, 24.38, 0, 0.14); q.box(TRIM, x - 0.21, x + 0.21, 25.66, 25.82, 0, 0.15);
    candelabra(q, x, 0.26, 24.44, 25.6, 0.1);
    q.detail(0.06, () => { festoon(q, TRIM, -0.62, 0, 23.98, 0.06, 0.2, 0.07); festoon(q, TRIM, 0, 0.62, 23.98, 0.06, 0.2, 0.07); });
    q.box(TRIM, x - 0.24, x + 0.24, 25.9, 26.34, 0, 0.26);
    bend(p, q, T[0], T[1], 1.75, FACE + (i / n) * Math.PI * 2, 0.25);
    const h = new Part();
    h.box(TRIM, -0.2, 0.2, 26.3, 26.78, -0.2, 0.06); h.ball(TRIM, [0, 27.0, -0.06], [0.23, 0.27, 0.2], 10); mask(h, TRIM, 0, 27.0, 0.02, 0.52, true);
    for (const s of [-1, 1]) h.ball(TRIM, [s * 0.17, 27.2, 0], [0.06, 0.08, 0.05], 6);
    bend(p, h, T[0], T[1], 1.76, FACE + ((i + 0.5) / n) * Math.PI * 2, 0.3);
  }
  // cornice, sloping band of leaves, foot of the dome
  ring([[1.75, 25.8], [1.82, 25.84], [1.82, 25.96], [1.88, 26.0], [1.9, 26.1], [2.0, 26.14], [2.02, 26.24], [2.08, 26.32], [2.08, 26.36], [1.88, 26.42], [1.76, 26.46], [1.7, 26.8], [1.62, 26.86], [1.62, 26.94], [1.3, 27.04], [1.12, 27.1]]);
  const band = new Part();
  const w = Math.PI * 1.72;
  const k = 24;
  for (let i = 0; i < k; i++) { const x = -w + ((i + 0.5) * 2 * w) / k; palmette(band, TRIM, x, 26.48, 0, 0.42, 0.34, 0.08, 5); }
  bend(p, band, T[0], T[1], 1.72, FACE, 0.25);
  // dome: drum, bulging mouldings, onion with a wavy rim, seams
  p.curve(() => p.lathe(GREEN, [[1.14, 27.04], [1.08, 27.2], [1.05, 28.2], [1.09, 28.32], [1.19, 28.38], [1.22, 28.46], [1.22, 28.6], [1.12, 28.68], [1.1, 28.76], [1.17, 28.82], [1.19, 28.96], [1.11, 29.04], [1.08, 29.12], [1.15, 29.28], [1.19, 29.5], [1.17, 29.76], [1.08, 30.04], [0.92, 30.28], [0.68, 30.48], [0.4, 30.6], [0.12, 30.64], [0, 30.65]], T[0], T[1], 40));
  const at = (a: number, r: number, y: number): V3 => [T[0] + Math.sin(a) * r, y, T[1] + Math.cos(a) * r];
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    p.detail(0.05, () => { p.ball(GREEN, at(a, 1.16, 29.24), [0.09, 0.07, 0.09], 6); p.ball(GREEN, at(a + 0.13, 1.18, 29.34), [0.06, 0.09, 0.06], 6); });
    if (i % 2 === 0) p.detail(0.03, () => { p.limb(GREEN, at(a, 1.085, 27.2), at(a, 1.055, 28.2), 0.014, 0.014, 4); const o: Pt2[] = [[1.19, 29.5], [1.17, 29.76], [1.08, 30.04], [0.92, 30.28], [0.68, 30.48], [0.4, 30.6]]; for (let j = 0; j + 1 < o.length; j++) p.limb(GREEN, at(a, ...o[j]), at(a, ...o[j + 1]), 0.014, 0.014, 4); });
  }
  // gilded finial
  p.curve(() => p.lathe(GOLD, [[0.13, 30.6], [0.08, 30.7], [0.05, 30.8], [0.045, 31.02], [0.09, 31.06], [0.09, 31.12], [0.05, 31.18], [0.07, 31.26], [0.15, 31.4], [0.19, 31.56], [0.17, 31.66], [0.08, 31.72], [0.11, 31.78], [0.05, 31.86], [0.04, 31.98], [0.09, 32.04], [0.05, 32.1], [0.035, 32.5], [0.06, 32.54], [0.015, 32.62], [0, 33.0]], T[0], T[1], 14));
  p.detail(0.04, () => { for (let i = 0; i < 4; i++) { const a = FACE + (i / 4) * Math.PI * 2; const o: Pt2[] = [[0.03, 32.12], [0.12, 32.16], [0.17, 32.26], [0.12, 32.34], [0.08, 32.28]]; for (let j = 0; j + 1 < o.length; j++) p.limb(GOLD, at(a, ...o[j]), at(a, ...o[j + 1]), 0.022, 0.018, 5); p.limb(GOLD, at(a, 0.03, 32.4), at(a, 0.11, 32.5), 0.018, 0.01, 5); } });
}

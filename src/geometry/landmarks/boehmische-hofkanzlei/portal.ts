import type { Pt2 } from '../../../types';
import { Part, type V3, type Win } from '../../heroes/iconicKit';
import { crownedShield } from '../../heroes/edgeKit';
import { leaf as blade, scroll, smooth, spiral, strip, swag, volute } from '../../heroes/palaceKit';
import { mask, rosette } from '../../heroes/ringOrnament';
import { FOOT, GOLD, IRON, LEAD, plate, turnIn } from './parts';

/**
 * Portal on Judenplatz, there twice in mirror image: flat arch in a hollow splay, tapering pilasters behind the atlantes, broken gable with a cartouche. Measured in the
 * frontal photograph of 2005. The two half figures and the two seated women of each portal are listed in reference/landmarks/boehmische-hofkanzlei/sculptures.json.
 */
export const DOOR: Win = { x: 0, w: 4.24, lo: FOOT, hi: 5.13 };
/** the portals' stone is warmer than the window frames */
const TRIM = '#ddd2c6';
const WOOD = '#6d3d21';
const DARK = '#532d18';
const N = 22;
/** arch line of half width r whose crown lies at `top` */
const arch = (r: number, spring: number, top: number): Pt2[] => Array.from({ length: N + 1 }, (_, i): Pt2 => { const a = Math.PI * (1 - i / N); return [Math.cos(a) * r, spring + Math.sin(a) ** 0.92 * (top - spring)]; });

export function portal(p: Part, z: number) {
  splay(p, z);
  door(p, z - 0.66);
  for (const s of [-1, 1] as const) herm(p, s, z);
  keystone(p, z);
  gable(p, z);
}

/** hollow that leads from the wall in to the door */
function splay(p: Part, z: number) {
  // wall over the opening, cut to the arch
  const o = arch(2.12, 2.95, 5.12);
  for (let i = 0; i < N; i++) { const [a, b] = [o[i], o[i + 1]]; p.quad(TRIM, [...a, z], [...b, z], [b[0], 5.14, z], [a[0], 5.14, z]); }
  // outer edge, hollow, and the moulded band that frames the doors
  const steps: Array<[number, number, number]> = [[2.12, 5.12, 0], [2.08, 5.08, -0.02], [2.02, 5.0, -0.12], [1.98, 4.95, -0.3], [1.96, 4.93, -0.34], [1.9, 4.87, -0.3], [1.86, 4.83, -0.34], [1.76, 4.72, -0.36], [1.74, 4.7, -0.44], [1.64, 4.6, -0.46], [1.62, 4.57, -0.55], [1.57, 4.5, -0.6], [1.57, 4.5, -0.8]];
  const rows = steps.map(([r, t, d]) => [[-r, FOOT] as Pt2, ...arch(r, 2.95 - (2.12 - r) * 0.1, t), [r, FOOT] as Pt2].map(([x, y]): V3 => [x, y, z + d]));
  p.curve(() => { for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i < N + 2; i++) p.quad(TRIM, rows[j + 1][i], rows[j + 1][i + 1], rows[j][i + 1], rows[j][i], 0.98 - j * 0.02); });
  // corner stones at the foot, worn dark
  for (const s of [-1, 1]) {
    // foot of the jamb: spreads towards the opening, as a guard against wheels
    const f = (x: number) => s * x;
    const o2: V3[][] = [[[f(2.16), FOOT, z + 0.05], [f(1.36), FOOT, z - 0.3], [f(1.36), FOOT, z - 0.75]], [[f(2.16), 0.5, z + 0.05], [f(1.58), 0.6, z - 0.34], [f(1.58), 0.6, z - 0.75]]];
    for (const i of [0, 1]) if (s > 0) p.quad('#d6d2c7', o2[0][i + 1], o2[0][i], o2[1][i], o2[1][i + 1]); else p.quad('#d6d2c7', o2[0][i], o2[0][i + 1], o2[1][i + 1], o2[1][i]);
    if (s > 0) p.quad('#d6d2c7', o2[1][1], o2[1][0], [f(2.16), 0.5, z - 0.75], o2[1][2]); else p.quad('#d6d2c7', o2[1][0], o2[1][1], o2[1][2], [f(2.16), 0.5, z - 0.75]);
  }
  p.box('#8f8c85', -1.75, 1.75, FOOT, 0.03, z - 1.4, z - 0.2);
}

/** two leaves with carved panels, transom beam, iron scrollwork with the gilt eagle in the fanlight */
function door(p: Part, z: number) {
  const w = 1.57;
  p.box(DARK, -w, w, FOOT, 3.05, z - 0.14, z - 0.07);
  for (const s of [-1, 1]) {
    const at = (u: number): number => s * u;
    const box = (u0: number, u1: number, y0: number, y1: number, d: number, m = WOOD) => p.box(m, Math.min(at(u0), at(u1)), Math.max(at(u0), at(u1)), y0, y1, z - 0.07, z - 0.07 + d);
    box(0.03, 0.2, 0.03, 3.05, 0.07); box(1.38, w, 0.03, 3.05, 0.07); box(0.2, 1.38, 2.86, 3.05, 0.07); box(0.2, 1.38, 0.03, 0.24, 0.07); box(0.2, 1.38, 1.02, 1.2, 0.07);
    // low panel, over it a tall one whose head and foot are swept
    box(0.28, 1.28, 0.28, 0.52, 0.045); box(0.35, 1.21, 0.33, 0.47, 0.065);
    const swept = (u0: number, u1: number, y0: number, y1: number): Pt2[] => {
      const m = (u0 + u1) / 2, h = (u1 - u0) / 2;
      const top = [[1, 0], [0.86, 0.02], [0.72, 0.1], [0.55, 0.17], [0.35, 0.16], [0.18, 0.24], [0, 0.27]].map(([t, v]): Pt2 => [m + t * h, y1 + v * 0.8]);
      const foot = [[0, 0.02], [0.18, 0.05], [0.35, 0.13], [0.55, 0.12], [0.72, 0.06], [0.86, -0.02], [1, -0.03]].map(([t, v]): Pt2 => [m + t * h, y0 + v * 0.8]);
      const mir = (l: Pt2[]) => [...l].reverse().slice(0).map(([u, v]): Pt2 => [2 * m - u, v]);
      return [...foot, ...top, ...mir(top).slice(1), ...mir(foot).slice(0, -1)];
    };
    const put = (o: Pt2[], d: number, m = WOOD) => plate(p, m, (s > 0 ? o : [...o].reverse()).map(([u, v]): Pt2 => [at(u), v]), z - 0.07, z - 0.07 + d);
    put(swept(0.27, 1.29, 0.86, 2.62), 0.065); put(swept(0.36, 1.2, 0.98, 2.5), 0.045 + 0.05, DARK); put(swept(0.42, 1.14, 1.05, 2.42), 0.045 + 0.075);
    // carved shells on the bends, ring in the middle, handle and lock
    p.detail(0.05, () => {
      for (const [y, t] of [[2.84, 1], [0.86, -1]]) for (const u of [-0.5, 0, 0.5]) { const q = new Part(); blade(q, DARK, 0, 0, 0, 0.1, 0.17, 0.05); turnIn(q, -u + (t < 0 ? Math.PI : 0)); p.add(q, at(0.78), y - t * 0.06, z + 0.02); }
      p.arc(IRON, at(0.78), 1.78, 0.055, 0.075, z + 0.055, z + 0.08, 0.5, Math.PI * 1.7, 14); p.ball(IRON, [at(0.78), 1.88, z + 0.06], [0.03, 0.045, 0.02], 6);
      p.box(IRON, at(0.15) - 0.022, at(0.15) + 0.022, 1.24, 1.54, z, z + 0.012); p.limb(IRON, [at(0.15), 1.47, z], [at(0.15), 1.47, z + 0.06], 0.013, 0.013, 6); p.limb(IRON, [at(0.15), 1.47, z + 0.06], [at(0.27), 1.46, z + 0.06], 0.016, 0.012, 6);
    });
  }
  p.box(WOOD, -0.075, 0.075, 0.03, 3.05, z - 0.07, z + 0.05); p.box(DARK, -0.03, 0.03, 0.5, 2.9, z + 0.05, z + 0.07); scroll(p, DARK, 0, 2.72, 3.1, z + 0.05, 0.13, 0.17);
  p.box(WOOD, -w, w, 3.05, 3.22, z - 0.14, z + 0.06);
  p.box(WOOD, -w, w, 3.22, 3.28, z - 0.14, z + 0.12);
  // glass and ironwork
  const top = arch(w, 3.28, 4.46);
  for (let i = 0; i < N; i++) { const [a, b] = [top[i], top[i + 1]]; p.quad('#1d2224', [a[0], 3.28, z - 0.2], [b[0], 3.28, z - 0.2], [...b, z - 0.2], [...a, z - 0.2]); }
  p.detail(0.05, () => {
    const inside = (x: number, y: number, r: number) => Math.abs(x) + r < w && y + r < 3.28 + 1.18 * Math.sqrt(Math.max(0, 1 - (x / w) ** 2)) - 0.04;
    strip(p, IRON, arch(w - 0.05, 3.28, 4.4), new Array(N + 1).fill(0.05), z - 0.08, 0.03);
    strip(p, IRON, arch(0.62, 3.28, 4.2), new Array(N + 1).fill(0.035), z - 0.08, 0.03);
    for (const [x, y, r, t] of [[0.85, 3.55, 0.2, 1.7], [1.25, 3.48, 0.16, -1.6], [0.88, 3.98, 0.16, -1.6], [1.18, 3.82, 0.13, 1.5], [0.7, 4.24, 0.09, 1.4], [0.42, 3.42, 0.11, 1.5], [0.46, 3.72, 0.09, -1.4]]) for (const s of [-1, 1]) if (inside(x, y, r)) {
      const o = spiral(s * x, y, r, s > 0 ? 0.6 : 0.9, s * t); strip(p, IRON, o, o.map(() => 0.028), z - 0.08, 0.03);
      const q = new Part(); blade(q, IRON, 0, 0, 0, 0.07, 0.14, 0.04); turnIn(q, -s * (0.4 + t)); p.add(q, s * x, y + r * 0.8, z - 0.08);
    }
    eagle(p, 3.3, z - 0.02, 1.16);
  });
}

/** double eagle under a large crown, h high: body of small feathers, wings spread level, two necks curling outwards */
export function eagle(p: Part, y: number, z: number, h: number) {
  const q = new Part();
  q.ball(GOLD, [0, 0.4, 0.04], [0.105, 0.17, 0.075], 12);
  q.ball(GOLD, [0, 0.27, 0.035], [0.075, 0.1, 0.05], 9);
  for (const s of [-1, 1]) {
    // necks rise, bend apart and look away from each other
    const neck: V3[] = [[0.045, 0.5], [0.075, 0.58], [0.13, 0.63], [0.2, 0.64], [0.235, 0.6], [0.21, 0.565]].map(([u, v]): V3 => [s * u, v, 0.05]);
    q.curve(() => { for (let i = 0; i < 5; i++) q.limb(GOLD, neck[i], neck[i + 1], 0.045 - i * 0.004, 0.041 - i * 0.004, 8); });
    q.ball(GOLD, [s * 0.21, 0.575, 0.055], [0.034, 0.03, 0.03], 7);
    q.limb(GOLD, [s * 0.19, 0.565, 0.06], [s * 0.15, 0.545, 0.06], 0.015, 0.003, 5);
    // wing: arm, short coverts, long quills
    q.curve(() => { q.limb(GOLD, [s * 0.08, 0.45, 0.05], [s * 0.24, 0.5, 0.05], 0.045, 0.035, 7); q.limb(GOLD, [s * 0.24, 0.5, 0.05], [s * 0.4, 0.47, 0.045], 0.035, 0.018, 7); });
    for (let i = 0; i < 9; i++) { const t = i / 8; const o: V3 = [s * (0.12 + t * 0.28), 0.46 + 0.03 * Math.sin(t * 3), 0.04]; const a = -1.35 + t * 1.25; const l = 0.17 + 0.05 * Math.sin(t * 2.4); q.limb(GOLD, o, [o[0] + s * Math.cos(a) * l, o[1] + Math.sin(a) * l, 0.03], 0.026, 0.01, 5); q.limb(GOLD, [o[0], o[1], 0.055], [o[0] + s * Math.cos(a) * l * 0.5, o[1] + Math.sin(a) * l * 0.5, 0.05], 0.024, 0.012, 5); }
    // legs with sword and orb
    q.limb(GOLD, [s * 0.05, 0.27, 0.05], [s * 0.15, 0.2, 0.06], 0.036, 0.02, 7);
    for (const a of [-0.6, 0, 0.6]) q.limb(GOLD, [s * 0.15, 0.2, 0.06], [s * (0.15 + Math.cos(a) * 0.05), 0.17 + Math.sin(a) * 0.04, 0.07], 0.011, 0.005, 4);
  }
  for (let i = -3; i <= 3; i++) q.limb(GOLD, [i * 0.015, 0.2, 0.035], [i * 0.032, 0.02 + Math.abs(i) * 0.012, 0.025], 0.026, 0.013, 5);
  for (let j = 0; j < 4; j++) for (let i = -1; i <= 1; i++) q.ball(GOLD, [i * 0.045 + (j % 2) * 0.02 - 0.01, 0.31 + j * 0.05, 0.1 - Math.abs(i) * 0.012], [0.026, 0.03, 0.018], 5);
  // crown: circlet, leaves, open hoops, orb and cross
  q.lathe(GOLD, [[0.09, 0.7], [0.1, 0.71], [0.1, 0.75], [0.085, 0.76]], 0, 0.05, 14);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const at = (r: number, v: number): V3 => [Math.sin(a) * r, v, 0.05 + Math.cos(a) * r * 0.8];
    q.ball(GOLD, at(0.1, 0.785), [0.022, 0.032, 0.018], 5);
    q.curve(() => { q.limb(GOLD, at(0.095, 0.76), at(0.125, 0.85), 0.012, 0.012, 5); q.limb(GOLD, at(0.125, 0.85), at(0.075, 0.91), 0.012, 0.012, 5); q.limb(GOLD, at(0.075, 0.91), at(0, 0.925), 0.012, 0.012, 5); });
  }
  q.ball(GOLD, [0, 0.95, 0.05], 0.024, 7);
  q.box(GOLD, -0.006, 0.006, 0.96, 1.02, 0.045, 0.055, true); q.box(GOLD, -0.022, 0.022, 0.985, 0.997, 0.045, 0.055, true);
  p.add(q, 0, y, z, 0, h);
}

/** pilaster that widens upwards behind the atlas, with an Ionic capital and its piece of cornice */
function herm(p: Part, s: 1 | -1, z: number) {
  const x = s * 2.55;
  p.box('#d3d0c7', x - 0.5, x + 0.5, FOOT, 0.42, z, z + 0.46);
  p.box(TRIM, x - 0.46, x + 0.46, 0.42, 0.55, z, z + 0.4);
  const at = (y: number, w: number, d: number): V3[] => [[x - w, y, z], [x - w, y, z + d], [x + w, y, z + d], [x + w, y, z]];
  const [a, b] = [at(0.55, 0.36, 0.3), at(3.2, 0.47, 0.5)];
  const c = at(5.02, 0.5, 0.62);
  for (const [l, u] of [[a, b], [b, c]]) for (let i = 0; i < 3; i++) p.quad(TRIM, l[i], l[i + 1], u[i + 1], u[i]);
  // sunk panel on the shaft
  p.detail(0.06, () => { for (const t of [-1, 1]) p.quad(TRIM, [x + t * 0.26 - 0.03, 0.8, z + 0.325], [x + t * 0.26 + 0.03, 0.8, z + 0.325], [x + t * 0.33 + 0.03, 3, z + 0.495], [x + t * 0.33 - 0.03, 3, z + 0.495], 1.04); });
  // console on which the half figure ends
  volute(p, TRIM, x, 3.16, z + 0.48, 0.2, s, 0.18, 1.5);
  p.box(TRIM, x - 0.52, x + 0.52, 5.02, 5.1, z, z + 0.7);
  for (const t of [-1, 1] as const) volute(p, TRIM, x + t * 0.38, 5.26, z + 0.5, 0.19, t === 1 ? -1 : 1, 0.26, 1.8);
  p.box(TRIM, x - 0.4, x + 0.4, 5.2, 5.42, z, z + 0.66);
  p.detail(0.1, () => { for (const u of [-0.18, 0, 0.18]) p.ball(TRIM, [x + u, 5.27, z + 0.67], [0.07, 0.09, 0.05], 7); });
  p.box(TRIM, x - 0.58, x + 0.58, 5.42, 5.52, z, z + 0.78);
  p.box(TRIM, x - 0.52, x + 0.52, 5.52, 6.02, z, z + 0.66);
  p.box(TRIM, x - 0.56, x + 0.56, 5.6, 5.66, z, z + 0.7);
}

/** keystone in two planes that reaches from the door frame to the cornice, garlands from shell to shell over a thin architrave */
function keystone(p: Part, z: number) {
  const f = (y: number, w: number, d: number, back = 0): V3[] => [[-w, y, z + back], [-w, y, z + d], [w, y, z + d], [w, y, z + back]];
  for (const [y0, w0, d0, b0, y1, w1, d1] of [[4.46, 0.27, -0.3, -0.7, 5.12, 0.33, -0.18], [5.12, 0.37, 0.16, 0, 6.05, 0.5, 0.3], [5.12, 0.24, 0.24, 0, 6.05, 0.34, 0.4]]) {
    const [a, b] = [f(y0, w0, d0, b0), f(y1, w1, d1, b0)];
    for (let i = 0; i < 3; i++) p.quad(TRIM, a[i], a[i + 1], b[i + 1], b[i]);
    p.quad(TRIM, a[0], a[3], a[2], a[1], 0.7);
  }
  for (const [x0, x1] of [[-1.98, -0.46], [0.46, 1.98]]) p.run([[x0, z], [x1, z]], [[0, 5.42], [0.04, 5.44], [0.04, 5.54], [0.07, 5.56], [0.07, 5.66], [0.13, 5.72], [0.14, 5.76], [0, 5.8]], TRIM);
  for (const s of [-1, 1] as const) {
    // two swags: a short steep one from the shell on the cornice, a long one out to the shell beside the pier
    swag(p, TRIM, s > 0 ? 0.36 : -0.78, s > 0 ? 0.78 : -0.36, 6.12, z + 0.36, 0.34, 0.1, 5);
    swag(p, TRIM, s > 0 ? 0.7 : -1.52, s > 0 ? 1.52 : -0.7, 5.82, z + 0.12, 0.2, 0.12, 5);
    p.ball(TRIM, [s * 0.74, 5.72, z + 0.2], [0.15, 0.13, 0.11], 8);
    for (let i = -3; i <= 3; i++) { const q = new Part(); blade(q, TRIM, 0, 0, 0, 0.09, 0.24, 0.08); turnIn(q, -i * 0.42 - s * 0.3); p.add(q, s * 1.56, 5.82, z + 0.05); }
    p.detail(0.1, () => { rosette(p, TRIM, s * 0.74, 5.74, z + 0.29, 0.13, 0.08); for (let i = 0; i < 6; i++) p.ball(TRIM, [s * (1.56 + (i % 2 ? 0.05 : -0.04)), 5.66 - i * 0.09, z + 0.07], [0.085 - i * 0.008, 0.085, 0.07], 6); });
  }
}

/** main moulding of the portal, scroll ends of the broken gable, the cartouche between them */
function gable(p: Part, z: number) {
  const path: Pt2[] = [[-3.12, z], [-3.12, z + 0.68], [-1.98, z + 0.68], [-1.98, z + 0.12], [1.98, z + 0.12], [1.98, z + 0.68], [3.12, z + 0.68], [3.12, z]];
  p.run(path, [[0, 6.0], [0.05, 6.04], [0.07, 6.14], [0.16, 6.22], [0.18, 6.3], [0.34, 6.34], [0.36, 6.46], [0.42, 6.54], [0.42, 6.6]], TRIM);
  p.run(path, [[0.44, 6.6], [0.44, 6.63], [-0.44, 6.7]], LEAD);
  p.box(LEAD, -1.98, 1.98, 6.6, 6.68, z, z + 0.14);
  for (const s of [-1, 1] as const) {
    // a rising swept wedge that rolls up towards the middle
    const o = smooth([[3.3, 6.68], [2.95, 6.78], [2.6, 7.0], [2.32, 7.22], [2.05, 7.3]], 4).map(([u, v]): Pt2 => [s * u, v]);
    const q = s > 0 ? [...o].reverse() : o;
    for (let i = 0; i + 1 < q.length; i++) {
      const [a, b] = [q[i], q[i + 1]];
      p.quad(TRIM, [a[0], 6.66, z + 0.94], [b[0], 6.66, z + 0.94], [...b, z + 0.94], [...a, z + 0.94]);
      p.quad(TRIM, [...a, z + 1.02], [...b, z + 1.02], [b[0], b[1] + 0.09, z + 1.02], [a[0], a[1] + 0.09, z + 1.02]);
      p.quad(TRIM, [a[0], a[1], z + 0.94], [b[0], b[1], z + 0.94], [...b, z + 1.02], [...a, z + 1.02], 0.8);
      p.quad(TRIM, [a[0], a[1] + 0.09, z + 1.02], [b[0], b[1] + 0.09, z + 1.02], [b[0], b[1] + 0.09, z], [a[0], a[1] + 0.09, z]);
    }
    const e = s * 2.05;
    p.quad(TRIM, ...((s > 0 ? [[e, 6.66, z], [e, 6.66, z + 0.94], [e, 7.39, z + 0.94], [e, 7.39, z]] : [[e, 6.66, z + 0.94], [e, 6.66, z], [e, 7.39, z], [e, 7.39, z + 0.94]]) as [V3, V3, V3, V3]));
    volute(p, TRIM, s * 2.02, 7.1, z + 0.7, 0.29, s === 1 ? -1 : 1, 0.34, 1.9);
    p.curve(() => p.arc(TRIM, s * 2.02, 7.1, 0.02, 0.28, z, z + 0.72, 0, Math.PI * 2, 18));
  }
  // cartouche: a field with incurved sides between broad scrolls, a woman's head under a shell, a shell at the foot
  const half: Pt2[] = [[0, 6.62], [0.55, 6.62], [1.0, 6.68], [1.18, 6.8], [1.0, 6.92], [0.78, 7.0], [0.62, 7.2], [0.52, 7.46], [0.3, 7.6], [0, 7.66]];
  const field = smooth(half, 3);
  plate(p, TRIM, [...field, ...[...field].reverse().slice(1, -1).map(([u, v]): Pt2 => [-u, v])], z + 0.12, z + 0.36);
  for (const s of [-1, 1] as const) {
    const line = (pts: Pt2[], w: number, d: number, lift = 0.14) => { const o = smooth(pts, 5).map(([u, v]): Pt2 => [s * u, v]); strip(p, TRIM, o, o.map((_, i) => w * (1 - 0.45 * (i / o.length))), z + d, lift); };
    line([[0.32, 7.62], [0.56, 7.62], [0.78, 7.46], [0.74, 7.22], [0.86, 7.04], [1.1, 6.94], [1.3, 7.0]], 0.15, 0.33);
    line([[1.62, 6.72], [1.7, 6.95], [1.5, 7.14], [1.28, 7.28], [1.22, 7.5], [1.4, 7.62], [1.58, 7.52]], 0.17, 0.26);
    line([[1.66, 6.74], [1.38, 6.62], [1.15, 6.7], [0.95, 6.62], [0.72, 6.7], [0.6, 6.58], [0.4, 6.62]], 0.12, 0.36);
    volute(p, TRIM, s * 0.4, 7.62, z + 0.3, 0.14, s === 1 ? -1 : 1, 0.2, 1.6);
    volute(p, TRIM, s * 1.36, 7.0, z + 0.26, 0.13, s, 0.16, 1.6);
    p.quad(TRIM, [s * 1.2, 6.62, z + 0.2], [s * 1.7, 6.62, z + 0.2], [s * 1.5, 7.2, z + 0.2], [s * 1.2, 7.2, z + 0.2]); p.quad(TRIM, [s * 1.2, 7.2, z + 0.2], [s * 1.5, 7.2, z + 0.2], [s * 1.7, 6.62, z + 0.2], [s * 1.2, 6.62, z + 0.2]);
    p.detail(0.12, () => {
      // crests of leaves on the outer scrolls, small roses strung along the field
      for (let i = 0; i < 5; i++) { const q = new Part(); blade(q, TRIM, 0, 0, 0, 0.12, 0.26 - Math.abs(i - 2) * 0.03, 0.1); turnIn(q, -s * (-0.9 + i * 0.42)); p.add(q, s * 1.38, 7.46, z + 0.3); }
      for (const [u, v, r] of [[0.66, 7.68, 0.12], [0.84, 7.62, 0.1], [0.5, 7.72, 0.09], [0.96, 7.14, 0.1], [1.08, 7.2, 0.08]]) { rosette(p, TRIM, s * u, v, z + 0.36, r, 0.08); p.ball(TRIM, [s * u, v, z + 0.4], r * 0.4, 6); }
    });
  }
  p.box(TRIM, -1.7, 1.7, 6.6, 6.68, z, z + 0.34);
  mask(p, TRIM, 0, 7.76, z + 0.36, 0.42);
  for (let i = -3; i <= 3; i++) { const q = new Part(); blade(q, TRIM, 0, 0, 0, 0.12, 0.26 - Math.abs(i) * 0.015, 0.12); turnIn(q, -i * 0.42); p.add(q, i * 0.03, 7.88, z + 0.3); }
  p.ball(TRIM, [0, 7.86, z + 0.28], [0.24, 0.2, 0.12], 10);
  // open shell that hangs over the cornice
  for (let i = -4; i <= 4; i++) { const q = new Part(); blade(q, TRIM, 0, 0, 0, 0.11, 0.38 - Math.abs(i) * 0.012, 0.12); turnIn(q, Math.PI + i * 0.34); p.add(q, i * 0.025, 6.72, z + 0.48); }
  p.ball(TRIM, [0, 6.74, z + 0.5], [0.13, 0.09, 0.09], 8);
  for (const s of [-1, 1] as const) volute(p, TRIM, s * 0.32, 6.66, z + 0.44, 0.12, s, 0.14, 1.5);
}

/** the arms of Bohemia, Austria and Moravia over the pair of windows, on one swept moulding */
export function arms(p: Part, x: number, z: number) {
  const q = new Part();
  for (const s of [-1, 1] as const) {
    const o = smooth([[2.28, 11.55], [1.95, 11.55], [1.72, 11.42], [1.5, 11.18], [1.36, 11.06]], 4).map(([u, v]): Pt2 => [s * u, v]);
    const r = s > 0 ? [...o].reverse() : o;
    for (let i = 0; i + 1 < r.length; i++) for (const [d, a, b] of [[0.3, 0, 0.09], [0.4, 0.09, 0.15]]) {
      const [e, f] = [r[i], r[i + 1]];
      q.quad(TRIM, [e[0], e[1] + a, d], [f[0], f[1] + a, d], [f[0], f[1] + b, d], [e[0], e[1] + b, d]);
      q.quad(TRIM, [e[0], e[1] + b, d], [f[0], f[1] + b, d], [f[0], f[1] + b, 0], [e[0], e[1] + b, 0]);
      q.quad(TRIM, [e[0], e[1] + a, 0], [f[0], f[1] + a, 0], [f[0], f[1] + a, d], [e[0], e[1] + a, d], 0.8);
    }
    for (const t of [-1, 1] as const) volute(q, TRIM, s * 1.37 + t * 0.15, 11.12, 0, 0.14, t === 1 ? -1 : 1, 0.3, 1.5);
    q.box(TRIM, s * 1.37 - 0.24, s * 1.37 + 0.24, 10.8, 10.98, 0, 0.2);
    // small shield, its gilt field, helmet scrolls
    crownedShield(q, TRIM, s * 1.32, 11.4, 0.12, 1.42, GOLD);
    q.ball(GOLD, [s * 1.32, 11.94, 0.24], [0.27, 0.4, 0.13], 14);
    for (const [pts, w] of [[[[0.5, 11.5], [0.72, 11.3], [0.98, 11.42], [1.0, 11.66], [0.84, 11.68]], 0.13], [[[0.62, 12.5], [0.86, 12.62], [0.98, 12.44], [0.88, 12.32]], 0.11], [[[1.75, 11.7], [1.98, 11.9], [1.92, 12.2], [1.76, 12.2]], 0.11], [[[1.7, 12.3], [1.86, 12.5], [1.78, 12.66]], 0.09]] as Array<[Pt2[], number]>) {
      const o2 = smooth(pts, 5).map(([u, v]): Pt2 => [s * u, v]);
      strip(q, TRIM, o2, o2.map((_, i) => w * (1 - 0.4 * (i / o2.length))), 0.02, 0.26);
    }
    q.detail(0.12, () => { for (const [u, v, t, l] of [[0.72, 11.9, 0.3, 0.42], [0.8, 12.2, 0.9, 0.36], [1.9, 11.7, 1.2, 0.34], [1.86, 12.0, 0.7, 0.34], [0.7, 11.5, 1.9, 0.36]]) { const b = new Part(); blade(b, TRIM, 0, 0, 0, l * 0.5, l, 0.16); turnIn(b, -s * t); q.add(b, s * u, v, 0.06); } });
  }
  // the great shield in the middle, with fields in relief
  crownedShield(q, TRIM, 0, 11.3, 0.2, 2.35, GOLD);
  q.ball(GOLD, [0, 12.17, 0.42], [0.38, 0.58, 0.2], 18);
  q.detail(0.05, () => { q.box(GOLD, -0.36, 0.36, 12.16, 12.2, 0.4, 0.625); q.box(GOLD, -0.018, 0.018, 11.66, 12.7, 0.4, 0.625); });
  q.box(TRIM, -1.1, 1.1, 11.3, 12.2, 0, 0.06);
  // pendant of leaves
  q.detail(0.12, () => { for (let i = 0; i < 6; i++) rosette(q, TRIM, (i % 2 ? 0.07 : -0.07), 11.28 - i * 0.12, 0.12, 0.15 - i * 0.015, 0.1); });
  p.add(q, x, 0, z);
}

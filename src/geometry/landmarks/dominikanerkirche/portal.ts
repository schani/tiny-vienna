import { type Mat, type Part, type V3, type Win } from '../../heroes/iconicKit';
import { corinthian } from '../../heroes/eastKit';
import { frame, scroll, smooth, spiral, strip, volute } from '../../heroes/palaceKit';
import { boss, leaf as spray, letter, scroll as curl, visage, type Strand } from '../../heroes/hofburgOrnament';
import { shape } from '../../heroes/ringOrnament';
import type { Pt2 } from '../../../types';
import { carve } from './chisel';
import { ribboned, string } from './ornament';
import { both } from './plan';
import { CARVED, FOOT, hollow, IRON, JOINT, pierced, SHADE, STONE } from './skin';

/** Portal with its two columns and the small shrine above it, the flights of steps with their railings; measured in photographs. */

const S = [-1, 1] as const;
/** level of the landing */
const FLOOR = 2.6;
const WALL = 0.22;
/** openings the portal needs in the wall of the front */
export const DOOR: Win = { x: 0, w: 2.2, lo: FLOOR, hi: 7.4 };
export const SHRINE: Win = { x: 0, w: 1.0, lo: 10.55, hi: 13.1, arch: true };
const OAK: Mat = '#5e3f2b';
const OAKS: Mat[] = ['#5e3f2b', '#553725', '#68472f'];

export function portal(p: Part) {
  door(p);
  order(p);
  shrine(p);
  steps(p);
}

function door(p: Part) {
  const z = WALL + 0.05;
  // stone of the wall round the opening down to the landing
  p.wall(STONE, -2.74, 2.74, 0.2, 8.5, [DOOR], z, 0.75);
  p.detail(0.05, () => { for (let y = 3.3; y < 8; y += 0.62) for (const s of S) p.flat(JOINT, s > 0 ? 1.4 : -2.74, s > 0 ? 2.74 : -1.4, y - 0.005, y + 0.005, z + 0.004); });
  // architrave in three steps, ears at its head
  for (const s of S) {
    p.box(STONE, s * 1.2 - 0.1, s * 1.2 + 0.1, FLOOR, 7.42, z, z + 0.08);
    p.box(STONE, s * 1.37 - 0.09, s * 1.37 + 0.09, FLOOR, 7.42, z, z + 0.14);
    p.box(STONE, s * 1.5 - 0.05, s * 1.5 + 0.05, FLOOR, 7.05, z, z + 0.18);
    p.box(STONE, s * 1.6 - 0.12, s * 1.6 + 0.12, 7.05, 7.72, z, z + 0.18);
    p.box(FOOT, s * 1.32 - 0.24, s * 1.32 + 0.24, FLOOR, 2.95, z, z + 0.2);
    // small drops under the ears
    p.lathe(CARVED, [[0, 6.62], [0.05, 6.72], [0.04, 6.86], [0.08, 7.05]], s * 1.63, z + 0.1, 6);
  }
  p.box(STONE, -1.3, 1.3, 7.4, 7.5, z, z + 0.08);
  p.box(STONE, -1.48, 1.48, 7.5, 7.62, z, z + 0.14);
  p.box(STONE, -1.72, 1.72, 7.62, 7.72, z, z + 0.2);
  // field with a winged angel's head, scrolled gable over it
  p.box(STONE, -1.25, 1.25, 7.72, 8.12, z, z + 0.1);
  carve(p, CARVED, visage(0, 7.88, z + 0.24, 0.19));
  // spread wings: a rounded leading edge, short feathers under it, long ones behind them
  const wings: Strand[] = [];
  for (const s of S) {
    wings.push({ pts: [[s * 0.12, 7.92, z + 0.2], [s * 0.34, 8.03, z + 0.24], [s * 0.62, 8.06, z + 0.23], [s * 0.88, 8.03, z + 0.18], [s * 1.02, 7.96, z + 0.12]], r: [0.05, 0.06, 0.05, 0.035, 0] });
    for (const [n, l, d, k, r] of [[9, 0.46, 0.17, 0.12, 0.036], [8, 0.27, 0.12, 0.17, 0.034]]) for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const [x, y] = [0.16 + 0.6 * t, 7.97 + 0.05 * Math.sin(t * 2.6)];
      const at = (u: number): V3 => [s * (x + l * u * (0.75 + 0.25 * t)), y - d * (1.15 - 0.75 * t) * u ** 1.2, z + k + 0.05 * Math.sin(u * 2.6)];
      wings.push({ pts: [0, 0.35, 0.75, 1].map(at), r: [r * 0.8, r, r * 0.9, 0.008] });
    }
  }
  carve(p, CARVED, wings);
  p.box(STONE, -1.32, 1.32, 8.1, 8.16, z, z + 0.24);
  // the gable's halves: a cornice rolled down at the outer end and up at the inner one
  for (const s of S) {
    const line = smooth([[s * 1.5, 8.06], [s * 1.47, 8.18], [s * 1.33, 8.24], [s * 1.0, 8.23], [s * 0.72, 8.25], [s * 0.53, 8.34], [s * 0.47, 8.46]], 5);
    for (const [w, d] of [[0.15, 0.2], [0.09, 0.27]]) strip(p, STONE, line, line.map(() => w), z, d);
    for (const [x, y, r, a, t] of [[1.41, 8.07, 0.1, s > 0 ? 0 : 0.5, -s * 1.5], [0.32, 8.47, 0.16, s > 0 ? 0 : 0.5, s * 1.8]]) {
      p.arc(STONE, s * x, y, 0, r + 0.01, z, z + 0.17, 0, Math.PI * 2, 16);
      const roll = spiral(s * x, y, r, a, t, 30);
      strip(p, STONE, roll, roll.map((_, i) => r * (0.5 - i * 0.007)), z + 0.15, 0.1);
    }
  }
  leaves(p, z - 0.6);
}

/** oak door: panels with the names of Jesus and Mary above a broken gable with turned knobs, carved leaves below */
function leaves(p: Part, z: number) {
  for (let i = 0; i < 12; i++) p.flat(OAKS[(i * 5) % 3], -1.1 + (i * 2.2) / 12, -1.1 + ((i + 1) * 2.2) / 12, FLOOR, 7.4, z);
  p.box(OAK, -1.1, 1.1, 6.08, 6.24, z, z + 0.12);
  p.box(OAK, -1.1, 1.1, 7.2, 7.4, z, z + 0.1);
  for (const s of S) {
    const x = s * 0.59;
    p.box(OAK, s * 1.04 - 0.06, s * 1.04 + 0.06, FLOOR, 7.4, z, z + 0.1);
    // oval with letters in a square panel
    p.box('#74492e', x - 0.4, x + 0.4, 6.34, 7.12, z, z + 0.03);
    frame(p, OAK, x - 0.42, x + 0.42, 6.32, 7.14, z, 0.06, 0.07);
    const oval = Array.from({ length: 28 }, (_, i): Pt2 => { const a = (i / 28) * 2 * Math.PI; return [x + Math.cos(a) * 0.31, 6.73 + Math.sin(a) * 0.2]; });
    p.curve(() => p.detail(0.05, () => oval.forEach((a, i) => { const b = oval[(i + 1) % 28]; p.limb(OAK, [...a, z + 0.05], [...b, z + 0.05], 0.022, 0.022, 5); })));
    letter(p, '#3c281a', s < 0 ? 'IHS' : 'MAR', x, 6.66, 0.15, z + 0.036, 0.36);
    // half of the broken gable
    p.prism(OAK, s > 0 ? [[0.32, 5.98], [0.32, 5.84], [1.08, 5.34], [1.08, 5.48]].reverse() as Pt2[] : [[-0.32, 5.98], [-0.32, 5.84], [-1.08, 5.34], [-1.08, 5.48]], z, z + 0.2);
    p.box(OAK, s * 0.7 - 0.38, s * 0.7 + 0.38, 5.2, 5.32, z, z + 0.18);
    p.lathe(OAK, [[0.07, 5.3], [0.07, 5.36], [0.035, 5.42], [0.075, 5.52], [0.08, 5.6], [0.03, 5.7], [0.055, 5.76], [0.02, 5.86], [0, 5.98]], s * 0.26, z + 0.12, 10);
    // carved leaf: two panels, rosette and scrolls, a wreath round the ring
    for (const [a, b] of [[2.86, 3.72], [3.9, 5.08]]) {
      p.box('#4c3220', x - 0.38, x + 0.38, a, b, z, z + 0.02);
      frame(p, OAK, x - 0.42, x + 0.42, a - 0.04, b + 0.04, z, 0.07, 0.08);
      const c = (a + b) / 2;
      carve(p, '#6b4830', [boss([x, c, z + 0.05], 0.09, 0.09), ...S.flatMap((e) => [
        curl(x + e * 0.17, c + 0.2, z + 0.05, 0.12, e > 0 ? Math.PI : 0, -e * 1.2, 0.03),
        curl(x + e * 0.17, c - 0.2, z + 0.05, 0.12, e > 0 ? Math.PI : 0, e * 1.2, 0.03),
        spray([[x, c + e * 0.08, z + 0.05], [x + 0.04, c + e * 0.22, z + 0.08], [x, c + e * 0.36, z + 0.04]], 0.05),
      ])]);
    }
    p.ball('metal#9c8650', [s * 0.13, 3.8, z + 0.16], 0.045, 8);
  }
  p.box(OAK, -0.09, 0.09, FLOOR, 5.3, z, z + 0.13);
  p.box('#3a2719', -0.006, 0.006, FLOOR, 5.2, z + 0.13, z + 0.134);
  p.box(OAK, -0.12, 0.12, 6.24, 7.4, z, z + 0.16);
  scroll(p, '#6b4830', 0, 6.9, 7.32, z + 0.16, 0.14, 0.2);
  // vase in the middle of the gable
  p.lathe(OAK, [[0.09, 5.32], [0.09, 5.42], [0.04, 5.5], [0.13, 5.68], [0.14, 5.8], [0.06, 5.94], [0.1, 6.0], [0, 6.1]], 0, z + 0.14, 12);
  p.box(SHADE, -1.1, 1.1, FLOOR - 0.06, FLOOR + 0.03, z, WALL + 0.12);
  p.box('#58626a', -1.0, 1.0, FLOOR, FLOOR + 0.025, WALL + 0.5, WALL + 1.75);
}

/** two free columns with their entablature, arms of the Emperor Ferdinand II between garlands, halves of a curved gable */
function order(p: Part) {
  const w = WALL;
  for (const s of S) {
    const x = s * 2.15;
    // pilaster behind the column
    p.box(STONE, x - 0.34 + s * 0.3, x + 0.34 + s * 0.3, FLOOR, 8.4, w, w + 0.32);
    p.box(FOOT, x - 0.46 + s * 0.12, x + 0.46 + s * 0.12, FLOOR - 0.05, 2.86, w, w + 1.16);
    corinthian(p, STONE, x, w + 0.72, 2.86, 8.4, 0.27);
    p.box(CARVED, x + s * 0.66 - 0.08, x + s * 0.66 + 0.08, 7.8, 8.4, w, w + 0.4);
    p.detail(0.1, () => volute(p, CARVED, x + s * 0.58, 8.1, w + 0.32, 0.16, -s as 1 | -1, 0.1, 1.6));
  }
  const path = both([[-2.86, w], [-2.86, w + 0.32], [-2.47, w + 0.32], [-2.47, w + 1.02], [-1.83, w + 1.02], [-1.83, w + 0.2]]);
  p.run(path, [[-0.3, 8.4], [0.02, 8.4], [0.02, 8.56], [0.06, 8.6], [0.06, 8.72], [0.12, 8.8], [0.01, 8.84], [0.01, 9.2]], STONE);
  const slab = both([[-2.86, w], [-2.86, w + 0.34], [-2.52, w + 0.34], [-2.52, w + 1.02]]);
  p.run(slab, [[-1, 9.18], [0.02, 9.18], [0.06, 9.26], [0.16, 9.36], [0.18, 9.44], [0.36, 9.48], [0.36, 9.68], [0.4, 9.7], [0.46, 9.82]], STONE);
  p.run(slab, [[0.46, 9.81], [0.48, 9.86], [-1.0, 10.02]], 'metal#59605f');
  p.box(STONE, -1.8, 1.8, 8.45, 9.2, w, w + 0.18);
  arms(p, w + 0.2);
  // curved gable, open in the middle; the pieces are cut upright
  const [hw, rise] = [3.05, 1.3];
  const R = (hw * hw + rise * rise) / (2 * rise);
  const c = 9.96 + rise - R;
  for (const s of S) {
    const [a, b] = [Math.acos(hw / R), Math.acos(0.98 / R)];
    const [a0, a1] = s > 0 ? [a, b] : [Math.PI - b, Math.PI - a];
    const o = (r: number, z0: number, z1: number, d: number, m: Mat = STONE) => {
      p.arc(m, 0, c, r - d, r, z0, z1, a0, a1, 10);
      const e = s > 0 ? a1 : a0;
      const [i, j]: Pt2[] = [[Math.cos(e) * (r - d), c + Math.sin(e) * (r - d)], [Math.cos(e) * r, c + Math.sin(e) * r]];
      const q: V3[] = [[...i, z0], [...i, z1], [...j, z1], [...j, z0]];
      if (s > 0) p.quad(m, q[0], q[1], q[2], q[3], 0.9); else p.quad(m, q[1], q[0], q[3], q[2], 0.9);
    };
    o(R, w, w + 1.34, 0.12);
    o(R - 0.12, w, w + 1.2, 0.14);
    o(R - 0.26, w, w + 0.86, 0.1);
    o(R + 0.03, w, w + 1.37, 0.03, 'metal#59605f');
    const n = 9;
    const arc = Array.from({ length: n + 1 }, (_, i): Pt2 => { const t = a0 + ((a1 - a0) * i) / n; return [Math.cos(t) * (R - 0.3), c + Math.sin(t) * (R - 0.3)]; }).filter((q) => q[1] > 9.98);
    const f = [...arc, [arc[arc.length - 1][0], 9.96], [arc[0][0], 9.96]] as Pt2[];
    shape(p, STONE, f, w + 0.6);
    const x = s * 0.98 * ((R - 0.3) / R);
    p.quad(STONE, [x, 9.96, s > 0 ? w : w + 0.6], [x, 9.96, s > 0 ? w + 0.6 : w], [x, 11.1, s > 0 ? w + 0.6 : w], [x, 11.1, s > 0 ? w : w + 0.6], 0.9);
    // level bases for the two kneeling saints
    p.box(STONE, s * 1.75 - 0.42, s * 1.75 + 0.42, 10.6, 10.98, w, w + 0.95);
  }
}

function arms(p: Part, z: number) {
  const y = 9.0;
  const list: Strand[] = [boss([0, y, z], 0.42, 0.52)];
  for (const s of S) {
    list.push(
      curl(s * 0.46, y + 0.46, z + 0.14, 0.15, s > 0 ? Math.PI : 0, -s * 1.3, 0.06),
      { pts: [[s * 0.54, y + 0.34, z + 0.1], [s * 0.58, y, z + 0.16], [s * 0.48, y - 0.36, z + 0.14], [s * 0.2, y - 0.62, z + 0.12]], r: [0.05, 0.065, 0.06, 0.04] },
    );
  }
  carve(p, CARVED, list);
  // chain of the Golden Fleece round the shield
  const n = 30;
  carve(p, CARVED, Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * Math.PI; return boss([Math.cos(a) * 0.47, y + Math.sin(a) * 0.57 - 0.01, z + 0.12], 0.035, 0.035); }));
  // quartered shield
  p.prism(CARVED, [[-0.27, y - 0.12], [-0.16, y - 0.32], [0, y - 0.4], [0.16, y - 0.32], [0.27, y - 0.12], [0.27, y + 0.3], [-0.27, y + 0.3]], z + 0.3, z + 0.46);
  p.detail(0.05, () => {
    for (const [a, b, c, d] of [[-0.27, 0.27, y + 0.05, y + 0.07], [-0.01, 0.01, y - 0.36, y + 0.3], [-0.24, -0.04, y + 0.14, y + 0.17], [0.04, 0.24, y - 0.06, y - 0.03], [0.04, 0.24, y - 0.16, y - 0.13]]) p.box(SHADE, a, b, c, d, z + 0.46, z + 0.475);
    p.box(CARVED, -0.1, 0.1, y - 0.04, y + 0.18, z + 0.46, z + 0.5);
  });
  // crown with its bows
  p.lathe(CARVED, [[0.24, y + 0.52], [0.27, y + 0.56], [0.24, y + 0.6], [0.26, y + 0.68], [0.33, y + 0.76], [0.28, y + 0.86], [0.14, y + 0.94], [0, y + 0.97]], 0, z + 0.32, 14);
  carve(p, CARVED, Array.from({ length: 7 }, (_, i) => { const a = Math.PI * (i / 6); return boss([Math.cos(a) * 0.29, y + 0.68, z + 0.32 + Math.sin(a) * 0.27], 0.045, 0.06); }));
  p.ball(CARVED, [0, y + 1.0, z + 0.32], 0.05, 8);
  for (const s of S) ribboned(p, s * 1.06, 0.4, y + 0.24, z + 0.1, 0.36);
}

/** shrine for the crowned Madonna */
function shrine(p: Part) {
  const z = WALL;
  const o = SHRINE;
  hollow(p, STONE, o, z - 0.05, 0.55);
  const k = z + 0.22;
  p.wall(STONE, -0.8, 0.8, 9.9, 13.6, [o], k, 0.28);
  for (const s of S) {
    p.quad(STONE, [s * 0.8, 9.9, s > 0 ? k : z], [s * 0.8, 9.9, s > 0 ? z : k], [s * 0.8, 13.6, s > 0 ? z : k], [s * 0.8, 13.6, s > 0 ? k : z], 0.92);
    p.box(STONE, s * 0.69 - 0.09, s * 0.69 + 0.09, 10.2, 13.0, k, k + 0.07);
    p.box(STONE, s * 0.555 - 0.045, s * 0.555 + 0.045, 10.55, 12.6, k, k + 0.05);
    p.box(STONE, s * 0.94 - 0.13, s * 0.94 + 0.13, 12.0, 13.4, z, z + 0.2);
    // brackets beside the shrine, tassels under its entablature
    volute(p, CARVED, s * 1.0, 12.34, z + 0.18, 0.15, s, 0.1, 1.7);
    volute(p, CARVED, s * 0.98, 12.04, z + 0.18, 0.1, -s as 1 | -1, 0.08, 1.4);
    p.box(CARVED, s * 0.98 - 0.17, s * 0.98 + 0.17, 12.52, 12.6, z, z + 0.3);
    carve(p, CARVED, [spray([[s * 0.96, 13.28, z + 0.24], [s * 0.99, 13.08, z + 0.28], [s * 0.96, 12.86, z + 0.22]], 0.07), ...[0, 1].map((i) => boss([s * 0.96 + (i - 0.5) * 0.1, 13.24, z + 0.24], 0.05, 0.05))]);
    // volutes at the foot, leaning against it
    const c: Pt2 = [s * 1.02, 10.32];
    volute(p, CARVED, ...c, z + 0.08, 0.3, s, 0.24, 1.9);
    const n = 8;
    const e = Array.from({ length: n + 1 }, (_, i): Pt2 => { const t = i / n; return [s * (1.3 - 0.46 * t ** 0.5), 10.36 + 1.35 * t ** 1.6]; });
    shape(p, STONE, [...e, [s * 0.78, 11.7], [s * 0.78, 10.1], [s * 1.02, 10.1]], z + 0.2);
    p.curve(() => { for (let i = 0; i < n; i++) { const [a, b] = s > 0 ? [e[i], e[i + 1]] : [e[i + 1], e[i]]; p.quad(STONE, [...a, z + 0.2], [...a, z], [...b, z], [...b, z + 0.2], 0.95); } });
    carve(p, CARVED, [spray([[s * 0.95, 10.62, z + 0.22], [s * 1.0, 10.85, z + 0.28], [s * 0.92, 11.1, z + 0.22]], 0.1)]);
  }
  p.arc(STONE, 0, 12.6, 0.51, 0.6, k, k + 0.05, 0, Math.PI, 14);
  p.box(STONE, -0.86, 0.86, 9.9, 10.2, z, k + 0.12);
  p.box(STONE, -0.62, 0.62, 10.42, 10.55, z, k + 0.14);
  carve(p, CARVED, visage(0, 13.24, k + 0.1, 0.15));
  for (const s of S) string(p, s > 0 ? 0.18 : -0.82, s > 0 ? 0.82 : -0.18, 13.32, k + 0.08, 0.16);
  // entablature broken back in the middle to make room for the crown
  p.run(both([[-1.1, z], [-1.1, z + 0.32], [-0.52, z + 0.32], [-0.52, z + 0.22]]), [[0, 13.4], [0.03, 13.42], [0.03, 13.54], [0.07, 13.58], [0.01, 13.62], [0.01, 13.8], [0.06, 13.86], [0.16, 13.88], [0.16, 13.96], [0.2, 14.02], [0, 14.04]], STONE);
  p.prism(STONE, [[-1.2, 14], [1.2, 14], [0, 14.68]], z, z + 0.2);
  for (const s of S) {
    const at = (x: number): Pt2 => [s * x, 14.02 + ((1.34 - x) / 1.34) * 0.74];
    const [a, b] = [at(1.34), at(0)];
    const box = (d: number, h0: number, h1: number, m: Mat = STONE) => p.prism(m, s > 0 ? [[a[0], a[1] + h0], [a[0], a[1] + h1], [b[0], b[1] + h1], [b[0], b[1] + h0]] : [[a[0], a[1] + h0], [b[0], b[1] + h0], [b[0], b[1] + h1], [a[0], a[1] + h1]], z, z + d);
    box(0.44, -0.06, 0.02);
    box(0.54, 0.02, 0.1);
    box(0.57, 0.1, 0.13, 'metal#59605f');
  }
  // crown under the gable
  p.lathe(CARVED, [[0.26, 13.72], [0.29, 13.76], [0.26, 13.8], [0.27, 13.88], [0.31, 13.98], [0, 13.98]], 0, k + 0.1, 14);
  carve(p, CARVED, Array.from({ length: 7 }, (_, i) => { const a = Math.PI * (i / 6); return boss([Math.cos(a) * 0.31, 14.06, k + 0.1 + Math.sin(a) * 0.3], 0.05, 0.075); }));
  // rosettes on its front points
  for (const [u, v] of [[-0.21, 14.2], [0, 14.3], [0.21, 14.2]]) {
    const c: V3 = [u, v, k + 0.4 - Math.abs(u) * 0.5];
    p.limb(CARVED, [u, 14.0, c[2]], [u, v, c[2] - 0.02], 0.02, 0.02, 5);
    carve(p, CARVED, [boss(c, 0.03, 0.03), ...Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * 2 * Math.PI; return boss([u + Math.cos(a) * 0.058, v + Math.sin(a) * 0.058, c[2] - 0.01], 0.032, 0.032); })]);
  }
  // low round base with a soft edge; its top takes in the thin slab under her feet
  p.lathe(STONE, [[0.37, 10.55], [0.395, 10.575], [0.4, 10.64], [0.385, 10.7], [0.375, 10.73], [0.385, 10.76], [0.375, 10.785], [0.36, 10.8], [0, 10.8]], 0, z - 0.12, 32);
}

// ------------------------------------------------------------ steps

const RISERS = 13;
const TREAD: Mat = '#c9c0ae';
const TREADS: Mat[] = ['#c9c0ae', '#c2b8a4', '#cfc7b6', '#bdb39f'];

function steps(p: Part) {
  const foot: Pt2[] = [[5.45, 2.15], [5.45, 2.6], [5.0, 4.0], [3.0, 6.0]];
  const head: Pt2[] = [[2.15, 2.1], [2.15, 2.12], [1.95, 2.25], [1.5, 2.5]];
  const h = (FLOOR - 0.2) / RISERS;
  pierced(p, STONE, -2.15, 2.15, 0.2, FLOOR, [], 2.0);
  for (let i = 0; i < RISERS; i++) {
    const t = i / RISERS;
    const half = foot.map(([x, z], j): Pt2 => [x + (head[j][0] - x) * t, z + (head[j][1] - z) * t]);
    // from the left end round the front to the right end
    const o = both(half.map(([x, z]): Pt2 => [-x, z]));
    const [a, b] = [0.2 + i * h, 0.2 + (i + 1) * h];
    p.run(o, [[-0.03, a - 0.02], [-0.03, b - 0.06], [0, b - 0.045], [0, b - 0.01], [-0.015, b]], TREADS[i % 4]);
    p.volume([...o.map(([x, z]): Pt2 => [x * 0.997, z - 0.012])], a, b, TREADS[(i * 3 + 1) % 4], null);
    // joints between the blocks
    p.detail(0.05, () => {
      for (let k = 0; k + 1 < o.length; k++) {
        const [c, d] = [o[k], o[k + 1]];
        const len = Math.hypot(d[0] - c[0], d[1] - c[1]);
        if (len < 0.9) continue;
        p.on(c, d, (q) => { const n = Math.round(len / 1.5); for (let j = 1; j < n; j++) { const x = (len * (j + (i % 2 ? 0.22 : -0.18))) / n; q.flat(JOINT, x - 0.005, x + 0.005, a, b - 0.05, -0.026); q.quad(JOINT, [x - 0.005, b + 0.003, -0.02], [x + 0.005, b + 0.003, -0.02], [x + 0.005, b + 0.003, -0.24], [x - 0.005, b + 0.003, -0.24]); } });
      }
    });
  }
  // landing of large slabs
  p.volume([[-2.75, 0.25], [-2.75, 2.12], [2.75, 2.12], [2.75, 0.25]], 0.2, FLOOR, TREAD, null);
  p.detail(0.05, () => { for (const x of [-1.5, -0.4, 0.7, 1.8]) p.quad(JOINT, [x - 0.006, FLOOR + 0.004, 2.1], [x + 0.006, FLOOR + 0.004, 2.1], [x + 0.006, FLOOR + 0.004, 0.3], [x - 0.006, FLOOR + 0.004, 0.3]); });
  for (const s of S) {
    // narrow flight between the railing and the foot of the front
    const run = 2.75 / RISERS;
    for (let i = 0; i < RISERS; i++) {
      const [x0, x1] = [2.75 + i * run, 2.75 + (i + 1) * run];
      const y = FLOOR - (i + 1) * h;
      const up = y + h;
      const m = TREADS[(i * 5) % 4];
      p.quad(m, ...(s > 0 ? [[x0, y, 1.95], [x0, y, 0.4], [x0, up, 0.4], [x0, up, 1.95]] : [[-x0, y, 0.4], [-x0, y, 1.95], [-x0, up, 1.95], [-x0, up, 0.4]]) as [V3, V3, V3, V3]);
      if (i + 1 < RISERS) p.up(m, [s * x0, y, 0.4], [s * x1, y, 0.4], [s * x1, y, 1.95]);
      if (i + 1 < RISERS) p.up(m, [s * x0, y, 0.4], [s * x1, y, 1.95], [s * x0, y, 1.95]);
    }
    railing(p, s);
    // handrail on the wall
    const at = (t: number): V3 => [s * (2.95 + 2.7 * t), 3.55 - 2.35 * t, 0.78];
    p.limb(IRON, at(0), at(1), 0.022, 0.022, 6);
    p.limb(IRON, at(0), [s * 2.8, 3.56, 0.78], 0.022, 0.022, 6);
    for (const t of [0.05, 0.5, 0.95]) { const c = at(t); p.limb(IRON, [c[0], c[1] - 0.04, 0.5], [c[0], c[1] - 0.01, 0.78], 0.014, 0.014, 4); }
  }
}

/** stone string with wrought scrolls between two posts with balls */
function railing(p: Part, s: 1 | -1) {
  const [a, b]: Pt2[] = [[s * 2.42, 2.12], [s * 5.72, 2.2]];
  const post = (x: number, z: number, y0: number, y1: number) => {
    const r = 0.25;
    const o: Pt2[] = [[x - r, z - r], [x - r, z + r], [x + r, z + r], [x + r, z - r]];
    p.run(o, [[0.05, y0], [0.05, y0 + 0.2], [0, y0 + 0.25], [0, y1 - 0.18], [0.04, y1 - 0.15], [0.08, y1 - 0.08], [0.08, y1], [-0.1, y1 + 0.05]], STONE, true);
    p.volume([[x - 0.16, z - 0.16], [x - 0.16, z + 0.16], [x + 0.16, z + 0.16], [x + 0.16, z - 0.16]], y0, y1 + 0.05, STONE, null);
    for (const [c, d] of [[[x - r, z + r], [x + r, z + r]], [[x + r, z - r], [x - r, z - r]], [[x + r, z + r], [x + r, z - r]], [[x - r, z - r], [x - r, z + r]]] as [Pt2, Pt2][]) p.on(c, d, (q) => frame(q, STONE, 0.07, 0.43, y0 + 0.36, y1 - 0.28, 0, 0.04, 0.02));
    p.lathe(STONE, [[0.12, y1 + 0.03], [0.07, y1 + 0.09], [0.08, y1 + 0.12], [0.15, y1 + 0.2], [0.165, y1 + 0.28], [0.13, y1 + 0.38], [0.05, y1 + 0.44], [0, y1 + 0.45]], x, z, 16);
  };
  post(...a, 0.2, FLOOR + 1.12);
  post(...b, 0.2, 1.42);
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [e, f] = [0.25, len - 0.25];
  const y = (t: number) => FLOOR + 0.12 + ((0.42 - FLOOR - 0.12) * (t - e)) / (f - e);
  // drawn once for either face: front of the string and of the irons
  const side = (q: Part, X: (t: number) => number) => {
    const [l, r] = [X(e) < X(f) ? e : f, X(e) < X(f) ? f : e];
    q.quad(STONE, [X(l), 0.2, 0.14], [X(r), 0.2, 0.14], [X(r), y(r), 0.14], [X(l), y(l), 0.14]);
    q.quad(STONE, [X(l), y(l), 0.19], [X(r), y(r), 0.19], [X(r), y(r) + 0.1, 0.19], [X(l), y(l) + 0.1, 0.19]);
    q.quad(STONE, [X(l), y(l), 0.14], [X(r), y(r), 0.14], [X(r), y(r), 0.19], [X(l), y(l), 0.19], 0.8);
    q.quad(STONE, [X(l), y(l) + 0.1, 0.19], [X(r), y(r) + 0.1, 0.19], [X(r), y(r) + 0.1, 0], [X(l), y(l) + 0.1, 0]);
  };
  const [A, B]: Pt2[] = s > 0 ? [a, b] : [b, a];
  p.on(A, B, (q, w) => side(q, (t) => (s > 0 ? t : w - t)));
  p.on(B, A, (q, w) => side(q, (t) => (s > 0 ? w - t : t)));
  p.on(A, B, (q, w) => {
    const X = (t: number) => (s > 0 ? t : w - t);
    const at = (t: number, v: number): V3 => [X(t), y(t) + 0.1 + v, 0];
    const line = (pts: V3[], r: number) => q.detail(0.05, () => { for (let i = 0; i + 1 < pts.length; i++) q.limb(IRON, pts[i], pts[i + 1], r, r, 4); });
    for (const [v, r] of [[0.07, 0.014], [0.17, 0.01], [0.7, 0.01], [0.8, 0.026]]) q.limb(IRON, at(e, v), at(f, v), r, r, 6);
    const n = 9;
    for (let i = 0; i <= n; i++) { const t = e + ((f - e) * i) / n; q.limb(IRON, at(t, 0), at(t, 0.8), 0.013, 0.013, 4); }
    for (let i = 0; i < n; i++) {
      const t = e + ((f - e) * (i + 0.5)) / n;
      for (const k of S) {
        const c = 0.435 + k * 0.135;
        for (const g of S) line(spiral(0, 0, 0.105, g > 0 ? 0.5 : 0, g * k * 1.3, 14).map(([u, v]) => at(t + g * 0.075 + u * 0.75, c + v)), 0.009);
      }
      q.ball(IRON, at(t, 0.435), [0.03, 0.04, 0.025], 6);
      for (const g of S) q.arc(IRON, at(t + g * 0.085, 0)[0], at(t + g * 0.085, 0.75)[1], 0.022, 0.034, -0.008, 0.008, 0, Math.PI * 2, 8);
    }
  });
}


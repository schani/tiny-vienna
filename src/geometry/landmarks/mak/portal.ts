import { Part, type Mat, type Win } from '../../heroes/iconicKit';
import { ionic } from '../../heroes/eastKit';
import { bud } from './sgraffito';
import { C, S, length, side } from './plan';
import { bricks, casement, FOOT, grille, IRON, pick, RED, STONE } from './skin';

/** White stone portal of the museum, posters beside it, and the piece of front that James Wines set before the building in 1993. */

const MARBLE: Mat = '#ece8df';
const GOLD: Mat = 'metal#d0a545';

function portal(q: Part, x: number) {
  const [half, deep, floor, spring] = [2.08, 0.62, 0.9, 5.3];
  const o: Win = { x, w: 2.42, lo: floor, hi: spring + 1.21, arch: true };
  // body with the arch, cheeks and the step in front of the door
  q.wall(MARBLE, x - half, x + half, 0.2, 7.06, [o], deep, 0.45);
  for (const s of [-1, 1]) {
    const e = x + s * half;
    q.quad(MARBLE, [e, 0.2, s > 0 ? deep : 0], [e, 0.2, s > 0 ? 0 : deep], [e, 7.06, s > 0 ? 0 : deep], [e, 7.06, s > 0 ? deep : 0], 0.92);
    // passage behind it
    const i = x + s * 1.21;
    q.quad('#8a857c', [i, floor, s > 0 ? -1.5 : 0.17], [i, floor, s > 0 ? 0.17 : -1.5], [i, spring, s > 0 ? 0.17 : -1.5], [i, spring, s > 0 ? -1.5 : 0.17], 0.8);
    // open leaf of the old door, panelled
    const d = i - s * 0.06;
    q.quad('#5c2a24', [d, floor, s > 0 ? -1.15 : 0.1], [d, floor, s > 0 ? 0.1 : -1.15], [d, 4.9, s > 0 ? 0.1 : -1.15], [d, 4.9, s > 0 ? -1.15 : 0.1]);
    q.detail(0.08, () => { for (const [a, b] of [[1.15, 2], [2.2, 3.4], [3.6, 4.7]]) { const [m, z0, z1] = [d - s * 0.015, s > 0 ? -1 : -0.05, s > 0 ? -0.05 : -1]; q.quad('#74382f', [m, a, z0], [m, a, z1], [m, b, z1], [m, b, z0]); } });
  }
  q.quad('#8f897d', [x - 1.21, floor, 0.7], [x + 1.21, floor, 0.7], [x + 1.21, floor, -1.5], [x - 1.21, floor, -1.5]);
  q.quad('#6f6a62', [x - 1.21, 4.9, -1.5], [x + 1.21, 4.9, -1.5], [x + 1.21, 4.9, 0.17], [x - 1.21, 4.9, 0.17], 0.6);
  // glass doors inside with long bright handles
  q.pane({ x, w: 2.42, lo: floor, hi: 4.9 }, -1.45, 'metal#2c3134', 2, 1, 0.07, '#39434a');
  for (const s of [-1, 1]) q.box('metal#c8cbc9', x + s * 0.12 - 0.02, x + s * 0.12 + 0.02, 1.5, 3.1, -1.36, -1.32, true);
  // lintel with fillets, over it the gilt lattice of the head
  q.box(MARBLE, x - 1.4, x + 1.4, 4.88, 5.02, 0.1, deep + 0.1);
  q.box(MARBLE, x - 1.32, x + 1.32, 5.02, 5.2, 0.1, deep + 0.05);
  q.box(MARBLE, x - 0.5, x + 0.5, 5.0, 5.2, 0.1, deep + 0.09);
  q.box(MARBLE, x - 1.46, x + 1.46, 5.2, spring + 0.02, 0.1, deep + 0.16);
  q.arc('#2c2a24', x, spring, 0, 1.2, 0.18, 0.2, 0, Math.PI, 20);
  q.detail(0.06, () => {
    const r = 0.15;
    for (let j = 0; j < 9; j++) for (let i = -5; i <= 5; i++) {
      const [u, v] = [(i + (j % 2) / 2) * r * 1.6, 0.02 + j * r * 0.86];
      if (Math.hypot(u, v + r * 0.8) > 1.16) continue;
      q.arc(GOLD, x + u, spring + v, r * 0.72, r * 0.86, 0.21, 0.24, 0, Math.PI, 7);
      bud(q, GOLD, x + u, spring + v + r * 0.32, 0.215, r * 0.3, 0.04, 4);
    }
    for (let i = 1; i < 6; i++) { const a = (i * Math.PI) / 6; q.limb(GOLD, [x, spring, 0.22], [x + Math.cos(a) * 1.18, spring + Math.sin(a) * 1.18, 0.22], 0.014, 0.014, 4); }
  });
  q.arc(MARBLE, x, spring, 1.21, 1.36, deep, deep + 0.05, 0, Math.PI, 22);
  q.arc(MARBLE, x, spring, 1.36, 1.5, deep, deep + 0.1, 0, Math.PI, 22);
  q.arc(MARBLE, x, spring, 1.5, 1.57, deep, deep + 0.14, 0, Math.PI, 22);
  q.prism(MARBLE, [[x - 0.13, 6.44], [x + 0.13, 6.44], [x + 0.19, 7], [x - 0.19, 7]], deep, deep + 0.22);
  for (const s of [-1, 1]) {
    const c = x + s * 1.76;
    // narrow pillars at the arch, pedestals, columns
    q.box(MARBLE, x + s * 1.31 - 0.11, x + s * 1.31 + 0.11, floor, 4.9, deep, deep + 0.09);
    q.box(MARBLE, c - 0.46, c + 0.46, 0.2, 0.82, 0, 1.36);
    q.box(MARBLE, c - 0.4, c + 0.4, 0.82, 2.4, 0, 1.28);
    q.run([[c - 0.4, 0], [c - 0.4, 1.28], [c + 0.4, 1.28], [c + 0.4, 0]], [[0, 2.36], [0.05, 2.4], [0.09, 2.5], [0.09, 2.58], [0, 2.6]], MARBLE);
    q.quad(MARBLE, [c - 0.45, 2.6, 1.33], [c + 0.45, 2.6, 1.33], [c + 0.45, 2.6, 0.5], [c - 0.45, 2.6, 0.5]);
    ionic(q, MARBLE, c, 0.94, 2.6, 7.06, 0.2, false, 16);
    q.box(MARBLE, c - 0.2, c + 0.2, 2.6, 7.06, deep, deep + 0.07);
  }
  // entablature with the gilt inscription, gable
  const w = 2.14;
  q.run([[x - w, 0], [x - w, 1.2], [x + w, 1.2], [x + w, 0]], [
    [-0.6, 7.06], [0, 7.06], [0, 7.2], [0.03, 7.21], [0.03, 7.34], [0.08, 7.38], [0, 7.42], [0, 7.86], [0.06, 7.9], [0.1, 7.98], [0.26, 8.04], [0.26, 8.16], [0.34, 8.27], [-0.6, 8.29],
  ], MARBLE);
  q.text('metal#b98f3a', 'OESTERR · MUSEUM FÜR KUNST UND INDUSTRIE', x, 7.56, 0.165, 1.205, 0.012, 5.7);
  q.dentils(MARBLE, x - w, x + w, 7.9, 7.98, 1.2, 1.34, 0.19, 0.1);
  const [y, rise, out] = [8.28, 0.95, w + 0.34];
  q.prism('#e3ddd1', [[x - out + 0.2, y], [x + out - 0.2, y], [x, y + rise - 0.1]], 0, 1.26);
  for (const s of [-1, 1]) {
    const g = (d: number): [number, number][] => [[x + s * out, y + d], [x, y + rise + d]];
    for (const [d, h, z] of [[0, 0.1, 1.42], [0.1, 0.1, 1.54]]) {
      const [a, b] = g(d);
      const l: [number, number][] = [a, b, [b[0], b[1] + h], [a[0], a[1] + h]];
      q.prism(MARBLE, s < 0 ? l : [...l].reverse(), 0, z);
    }
    const [a, b] = g(0.205);
    const v = [[a[0], a[1], 1.56], [b[0], b[1], 1.56], [b[0], b[1], 0], [a[0], a[1], 0]] as [number, number, number][];
    q.quad('#7d807c', ...((s < 0 ? v : [v[1], v[0], v[3], v[2]]) as [typeof v[0], typeof v[0], typeof v[0], typeof v[0]]));
  }
  // steps on three sides
  for (let i = 0; i < 4; i++) q.box('#d8d2c5', x - 2.35 - i * 0.32, x + 2.35 + i * 0.32, 0.05, 0.9 - i * 0.175, 0, 1.35 + i * 0.33);
  // framed posters on the foot of the building
  for (const [u, list] of [[-4.2, ['#2f6aa8']], [4.3, ['#d9d4cc', '#c0573d', '#39404a']]] as [number, Mat[]][]) {
    q.box('#3a3d3e', x + u - 0.88, x + u + 0.88, 0.95, 2.12, 0.1, 0.22);
    const n = list.length;
    list.forEach((m, i) => {
      const [a, b] = [x + u - 0.82 + (1.64 * i) / n, x + u - 0.82 + (1.64 * (i + 1)) / n - 0.03];
      q.flat(m, a, b, 1.01, 2.06, 0.225);
      q.detail(0.05, () => { for (let k = 0; k < 4; k++) q.flat(k ? '#f1efe8' : '#e8c85a', a + 0.05, a + 0.05 + (b - a - 0.1) * (0.35 + 0.6 * pick(k + i, u)), 1.85 - k * 0.2, 1.92 - k * 0.2, 0.229); });
    });
  }
}

/** a slice of the façade standing by itself in front of the shop: brick, foot of stone, a barred window in a steel frame */
function slice(p: Part) {
  const w = side(S, 0);
  const u = [(w[1][0] - w[0][0]) / length(w), (w[1][1] - w[0][1]) / length(w)];
  const q = new Part();
  const steel: Mat = '#6e4a35';
  const [half, d] = [1.2, 0.3];
  for (const back of [false, true]) {
    const f = new Part();
    f.box(FOOT, -half - 0.1, half + 0.1, 0.1, 0.72, -0.1, d + 0.16);
    f.flat(STONE, -half, half, 0.72, 3.1, d);
    f.courses(STONE, -half, half, 0.75, 1.96, d, 0.09, 0.4, [], 1.1, 0.05);
    f.box(STONE, -half - 0.2, half + 0.2, 1.98, 2.18, 0, d + 0.24);
    f.box(STONE, -half, half, 2.2, 3, d - 0.05, d + 0.06);
    f.text('#7d725e', 'BUCHHANDLUNG', 0, 2.48, 0.24, d + 0.06, 0.012, 6.2);
    const o: Win = { x: 0, w: 2.12, lo: 3.16, hi: 6.98, arch: true };
    f.arc(steel, 0, o.hi - 1.06, 1.06, 1.24, 0, d + 0.02, 0, Math.PI, 22);
    for (const s of [-1, 1]) f.box(steel, s * 1.15 - 0.09, s * 1.15 + 0.09, 3.02, o.hi - 1.06, 0, d + 0.02, true);
    f.box(steel, -1.24, 1.24, 3.0, 3.16, 0, d + 0.02, true);
    if (!back) casement(f, o, 0, 3, false);
    grille(f, o, back ? 0.1 : 0.2);
    q.add(f, 0, 0, 0, back ? Math.PI : 0);
  }
  // brick on the narrow sides
  for (const s of [-1, 1]) {
    const f = new Part();
    f.flat(RED, -d, d, 0.72, 3.0, 0);
    bricks(f, -d, d, 0.72, 3, [], 'red', 9);
    q.add(f, s * (half + 0.01), 0, 0, (s * Math.PI) / 2);
  }
  q.limb(IRON, [0, 6.98, 0], [0, 7.3, 0], 0.02, 0.012, 5);
  p.add(q, 834.3, 0, -158.9, Math.atan2(-u[1], u[0]));
}

export function portals(p: Part) {
  const w = side(C, 0);
  p.on(...w, (q, len) => portal(q, len / 2));
  slice(p);
}

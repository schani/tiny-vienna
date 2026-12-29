import type { Pt2 } from '../../../types';
import { type Mat, type Part, type V3, type Win } from '../../heroes/iconicKit';
import { along } from '../../heroes/palaceKit';
import { FRONT } from './plan';
import { ALU, bolt, FRAME, GRANITE, GRANITES, pick, ROLL, sash, stud, STUD } from './wall';

const STEP: Mat = '#b7ae9c';
const STEEL: Mat = 'metal#a9abab';
/** daylight comes through the frosted glass from above */
const FROST: Mat[] = ['#9ccfd2', '#a8d4d8', '#95c8cc', '#b2d8da'];
const PIERS = [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((k) => k * 3.41);
const DOORS = [-2, -1, 0, 1, 2].map((k) => k * 3.41);

/** plain blocks of granite laid before a wall, joints as fine gaps */
function blocks(p: Part, x0: number, x1: number, y0: number, y1: number, z: number, h: number, seed: number) {
  const n = Math.max(1, Math.round((y1 - y0) / h));
  for (let i = 0; i < n; i++) {
    const [a, b] = [y0 + ((y1 - y0) * i) / n, y0 + ((y1 - y0) * (i + 1)) / n];
    p.flat(GRANITES[Math.floor(pick(seed + i, x0) * 4)], x0 + 0.004, x1 - 0.004, a + 0.004, b - 0.004, z, 0.96 + 0.06 * pick(i, seed));
  }
}

/** pier that grows wider and deeper towards the ground in a curve */
function pier(p: Part, x: number, seed: number) {
  const foot = 1.1;
  const grow = (y: number) => 0.2 * Math.max(0, 1 - (y - foot) / 1.15) ** 2;
  const rows = [foot, 1.3, 1.5, 1.7, 1.9, 2.25, 2.85, 3.45, 4.05, 4.65, 5.25, 5.85, 6.45, 7.16];
  const seams = new Set([1.7, 2.25, 2.85, 3.45, 4.05, 4.65, 5.25, 5.85, 6.45]);
  let tone = 0;
  for (let i = 0; i + 1 < rows.length; i++) {
    if (seams.has(rows[i])) tone++;
    const [a, b] = [rows[i], rows[i + 1] - (seams.has(rows[i + 1]) ? 0.008 : 0)];
    const m = GRANITES[Math.floor(pick(tone, seed) * 4)];
    const [w0, w1, d0, d1] = [0.335 + grow(a) * 0.7, 0.335 + grow(b) * 0.7, 0.45 + grow(a), 0.45 + grow(b)];
    p.curve(() => p.quad(m, [x - w0, a, d0], [x + w0, a, d0], [x + w1, b, d1], [x - w1, b, d1]));
    p.curve(() => p.quad(m, [x + w0, a, d0], [x + w0, a, -0.1], [x + w1, b, -0.1], [x + w1, b, d1], 0.92));
    p.curve(() => p.quad(m, [x - w0, a, -0.1], [x - w0, a, d0], [x - w1, b, d1], [x - w1, b, -0.1], 0.92));
    if (b < rows[i + 1]) p.box('#8f8774', x - w1 + 0.012, x + w1 - 0.012, b - 0.01, b + 0.02, 0, d1 - 0.012);
  }
  // base with rounded shoulders, granite block of the column before it
  p.box(STEP, x - 0.56, x + 0.56, 0.2, 1.0, -0.1, 0.76);
  p.box(STEP, x - 0.53, x + 0.53, 1.0, 1.1, -0.1, 0.73);
  p.box('#b9b0a0', x - 0.3, x + 0.3, 0.2, 0.9, 0.7, 1.3);
  p.box('#bdb4a4', x - 0.285, x + 0.285, 0.9, 0.93, 0.7, 1.285);
}

/** thin aluminium column: the lower part is ringed like bamboo */
function column(p: Part, x: number, z: number) {
  const o: Pt2[] = [[0.155, 0.93], [0.155, 0.95], [0.12, 0.985], [0.085, 1.01], [0.072, 1.05]];
  for (let i = 0; i < 16; i++) {
    const y = 1.06 + i * 0.088;
    const r = 0.068 - i * 0.0006;
    o.push([r, y], [r + 0.01, y + 0.012], [r + 0.01, y + 0.034], [r, y + 0.046]);
  }
  o.push([0.057, 2.52], [0.052, 3.3], [0.064, 3.32], [0.064, 3.36], [0.052, 3.38], [0.052, 3.52], [0.066, 3.54], [0.066, 3.58], [0.056, 3.6], [0.075, 3.66], [0.12, 3.7], [0.12, 3.74], [0.05, 3.75]);
  p.lathe(ALU, o, x, z, 12);
  // cross-shaped head up to the beam
  p.box(ALU, x - 0.035, x + 0.035, 3.74, 4.06, z - 0.1, z + 0.1);
  p.box(ALU, x - 0.1, x + 0.1, 3.74, 4.06, z - 0.03, z + 0.03);
}

/** door leaves of aluminium: square panes above, flat ones below, a riveted sheet at the foot */
function door(p: Part, x: number, y0: number, y1: number, badge: boolean) {
  const [z, w] = [-0.42, 1.86];
  p.pane({ x, w, lo: y0 + 0.55, hi: y1 }, z - 0.02, FRAME, 1, 1, 0.02, '#3c4547');
  const m: Mat = '#c9cbc9';
  p.box(m, x - w / 2, x + w / 2, y0, y0 + 0.62, z - 0.02, z + 0.05);
  for (const s of [-1, 1]) {
    const c = x + s * 0.465;
    const [l, r] = [c - 0.4, c + 0.4];
    p.box(m, l - 0.065, l, y0, y1, z, z + 0.06);
    p.box(m, r, r + 0.065, y0, y1, z, z + 0.06);
    p.box(m, l, r, y1 - 0.07, y1, z, z + 0.055);
    p.detail(0.064, () => {
      for (let i = 1; i < 6; i++) p.box(m, l + i * 0.133 - 0.012, l + i * 0.133 + 0.012, y0 + 0.62, y1 - 0.05, z, z + 0.04);
      const half = y0 + 0.62 + (y1 - y0 - 0.65) * 0.4;
      for (let y = y0 + 0.7; y < half; y += 0.08) p.box(m, l, r, y - 0.011, y + 0.011, z + 0.005, z + 0.046);
      for (let y = half; y < y1 - 0.1; y += 0.15) p.box(m, l, r, y - 0.012, y + 0.012, z + 0.005, z + 0.046);
    });
    for (let i = 0; i < 7; i++) bolt(p, c - 0.36 + i * 0.12, y0 + 0.4, z + 0.05, 0.012, 0.01);
    for (let i = 0; i < 22; i++) for (const t of [-1, 1]) bolt(p, c + t * 0.43, y0 + 0.2 + i * ((y1 - y0 - 0.3) / 21), z + 0.06, 0.01, 0.009);
    if (badge) {
      p.box('#3a3d3d', c - 0.13, c + 0.13, y1 - 0.75, y1 - 0.52, z + 0.045, z + 0.06);
      p.box(m, c - 0.115, c + 0.115, y1 - 0.735, y1 - 0.535, z + 0.06, z + 0.064);
      p.text('#2f3232', 'PSK', c, y1 - 0.7, 0.13, z + 0.064, 0.012, 5.6);
    }
    p.box(STEEL, x + s * 0.05 - 0.012, x + s * 0.05 + 0.012, y0 + 0.95, y0 + 1.25, z + 0.06, z + 0.12);
  }
  p.box(m, x - 0.035, x + 0.035, y0, y1, z + 0.05, z + 0.085);
}

/** handrail of steel down the steps */
function rail(p: Part, x: number) {
  const q: V3[] = [[x, 1.72, 0.16], [x, 1.78, 0.24], [x, 1.7, 0.42], [x, 1.14, 1.42], [x, 1.02, 1.5]];
  for (let i = 0; i + 1 < q.length; i++) p.limb(STEEL, q[i], q[i + 1], 0.022, 0.022, 6);
  p.box(STEEL, x - 0.018, x + 0.018, 0.8, 1.74, 0.14, 0.19);
  p.box(STEEL, x - 0.018, x + 0.018, 0.2, 1.06, 1.46, 1.51);
}

function canopy(p: Part) {
  const end = 9.62;
  // beam over the columns with small riveted plates
  const [y, z] = [4.06, 0.96];
  p.box(ALU, -end, end, y, y + 0.2, z - 0.06, z + 0.06, true);
  p.box(ALU, -end, end, y - 0.012, y + 0.012, z - 0.1, z + 0.1, true);
  p.box(ALU, -end, end, y + 0.19, y + 0.21, z - 0.1, z + 0.1, true);
  const w = 0.682;
  for (let i = -14; i < 14; i++) for (const s of [-1, 1]) stud(p, (i + 0.5) * w + s * 0.07, y + 0.1, z + 0.06, 0.09, 0.1, 0.014, ALU);
  // frosted panes rising towards the square, their front edge cut in shallow curves
  const [a, b]: V3[] = [[0, y + 0.2, z + 0.04], [0, y + 0.56, 2.72]];
  for (let i = -14; i < 14; i++) {
    const [l, r] = [i * w, (i + 1) * w];
    const m = FROST[Math.floor(pick(i, 3) * 4)];
    const edge: V3[] = [];
    for (let k = 0; k <= 6; k++) {
      const t = k / 6;
      const o = 0.17 * Math.sin(Math.PI * (0.08 + 0.84 * t)) + 0.03;
      edge.push([l + 0.012 + (w - 0.024) * t, b[1] + o * 0.21, b[2] + o]);
    }
    const o: V3[] = [[l + 0.012, a[1], a[2]], [r - 0.012, a[1], a[2]], ...[...edge].reverse()];
    for (let k = 1; k + 1 < o.length; k++) {
      p.tri(m, o[0], o[k + 1], o[k], 1.12);
      p.tri(m, o[0], o[k], o[k + 1], 3.2);
    }
    for (let k = 0; k < 6; k++) {
      const [u, v] = [edge[k], edge[k + 1]];
      p.quad('#7fae9f', [u[0], u[1] - 0.012, u[2]], [v[0], v[1] - 0.012, v[2]], v, u);
    }
  }
  // glazing bars and the round front bar that carries them
  for (let i = -14; i <= 14; i++) p.limb('#6f7675', [i * w, a[1] - 0.02, a[2]], [i * w, b[1] - 0.02, b[2] + 0.02], 0.017, 0.017, 4);
  p.limb(ALU, [-end, b[1] - 0.05, b[2] - 0.08], [end, b[1] - 0.05, b[2] - 0.08], 0.03, 0.03, 7);
  for (const x of PIERS) {
    // tapering arm of two riveted sheets out to the front bar, stay back to the wall
    const o: V3[] = [[x, 3.8, z + 0.02], [x, y + 0.12, z + 0.02], [x, b[1] - 0.04, b[2] - 0.02], [x, b[1] - 0.12, b[2] - 0.02]];
    for (const s of [-1, 1]) {
      const q = o.map(([u, v, d]): V3 => [u + s * 0.03, v, d]);
      if (s > 0) p.quad(STUD, q[0], q[3], q[2], q[1]);
      else p.quad(STUD, q[0], q[1], q[2], q[3]);
    }
    p.quad(STUD, [x - 0.05, 3.8, z + 0.02], [x + 0.05, 3.8, z + 0.02], [x + 0.05, b[1] - 0.12, b[2]], [x - 0.05, b[1] - 0.12, b[2]], 0.9);
    p.quad(STUD, [x - 0.05, b[1] - 0.12, b[2]], [x + 0.05, b[1] - 0.12, b[2]], [x + 0.05, b[1] - 0.02, b[2]], [x - 0.05, b[1] - 0.02, b[2]]);
    p.box(ALU, x - 0.04, x + 0.04, y - 0.06, y + 0.02, 0.4, z);
    p.box(ALU, x - 0.14, x + 0.14, y - 0.12, y + 0.18, 0.44, 0.47);
  }
  // dark sheet between beam and wall
  p.quad('#5a6263', [-end + 0.7, y + 0.16, 0], [end - 0.7, y + 0.16, 0], [end - 0.7, y + 0.18, z], [-end + 0.7, y + 0.18, z], 0.7);
  p.quad('#7d8483', [-end + 0.7, y + 0.22, z], [end - 0.7, y + 0.22, z], [end - 0.7, y + 0.3, 0], [-end + 0.7, y + 0.3, 0]);
}

function balcony(p: Part) {
  const [e, d] = [9.05, 1.18];
  const y = 7.5;
  // slab on a small cove, edge with a row of pegs
  p.run([[-e, 0], [-e, 0.02], [-e + 0.001, 0.02], [-e + 0.001, d], [e, d], [e, 0]].slice(3) as Pt2[], [[-0.34, y - 0.36], [-0.3, y - 0.3], [-0.12, y - 0.24], [-0.05, y - 0.16], [0.1, y - 0.14], [0.12, y], [-0.1, y + 0.02]], ['#bcb29b', '#c5bba4', '#bcb29b', '#c5bba4', '#c9bfa8', '#8d8f8c']);
  p.quad('#a39c8b', [-e + 0.05, y - 0.35, 0], [e - 0.05, y - 0.35, 0], [e - 0.33, y - 0.35, d - 0.32], [-e + 0.33, y - 0.35, d - 0.32], 0.65);
  p.up('#a8a292', [-e, y + 0.02, 0], [e, y + 0.02, 0], [e, y + 0.02, d]);
  p.up('#a8a292', [-e, y + 0.02, 0], [e, y + 0.02, d], [-e, y + 0.02, d]);
  for (const s of [-1, 1]) {
    const q: V3[] = [[s * e, y - 0.36, 0], [s * e, y - 0.36, d], [s * e, y, d + 0.05], [s * e, y, 0]];
    if (s > 0) p.quad('#bfb59f', q[1], q[0], q[3], q[2]);
    else p.quad('#bfb59f', q[0], q[1], q[2], q[3]);
  }
  for (let i = 0; i < 74; i++) p.detail(0.08, () => p.box(STUD, -e + 0.14 + i * 0.245, -e + 0.2 + i * 0.245, y - 0.1, y - 0.03, d + 0.1, d + 0.15));
  // railing: flat bars of aluminium that swing out towards the foot
  const bars: Pt2[] = [[0.03, 0.06], [0.08, 0.15], [0.12, 0.24], [0.14, 0.33], [0.145, 0.42], [0.14, 0.51], [0.12, 0.6], [0.09, 0.69], [0.05, 0.78]];
  for (const [o, h] of bars) {
    p.box(ALU, -e - o, e + o, y + h, y + h + 0.032, d + o - 0.012, d + o + 0.012, true);
    for (const s of [-1, 1]) p.box(ALU, s * (e + o) - 0.012, s * (e + o) + 0.012, y + h, y + h + 0.032, 0.02, d + o, true);
  }
  p.box('#40403d', -e - 0.05, e + 0.05, y + 0.9, y + 0.95, d - 0.04, d + 0.06, true);
  for (const s of [-1, 1]) p.box('#40403d', s * e - 0.05, s * e + 0.05, y + 0.9, y + 0.95, 0.02, d - 0.04, true);
  for (let i = 0; i <= 20; i++) p.box(ALU, -e + (i * 2 * e) / 20 - 0.012, -e + (i * 2 * e) / 20 + 0.012, y, y + 0.9, d - 0.02, d + 0.01, true);
  for (const x of PIERS) {
    // plate with two small wreaths and hanging studs, stone post with a rounded head behind it
    p.box(ALU, x - 0.27, x + 0.27, y + 0.12, y + 0.84, d + 0.02, d + 0.17);
    for (const s of [-1, 1]) p.arc(STUD, x + s * 0.12, y + 0.68, 0.045, 0.085, d + 0.17, d + 0.2, 0, Math.PI * 2, 10);
    for (let k = -2; k <= 2; k++) p.box(STUD, x + k * 0.095 - 0.03, x + k * 0.095 + 0.03, y + 0.2, y + 0.52, d + 0.17, d + 0.19);
    p.box(GRANITE, x - 0.31, x + 0.31, y, y + 1.02, d - 0.6, d - 0.05, true);
    p.curve(() => {
      const o: Pt2[] = [[-0.05, 1.02], [-0.06, 1.16], [-0.13, 1.25], [-0.32, 1.28], [-0.52, 1.25], [-0.59, 1.16], [-0.6, 1.02]];
      for (let j = 0; j + 1 < o.length; j++) p.quad(GRANITE, [x - 0.29, y + o[j][1], d + o[j][0]], [x + 0.29, y + o[j][1], d + o[j][0]], [x + 0.29, y + o[j + 1][1], d + o[j + 1][0]], [x - 0.29, y + o[j + 1][1], d + o[j + 1][0]]);
      for (const s of [-1, 1]) for (let j = 1; j + 1 < o.length; j++) {
        const q = [o[0], o[j], o[j + 1]].map(([u, v]): V3 => [x + s * 0.29, y + v, d + u]);
        if (s > 0) p.tri(GRANITE, q[0], q[1], q[2]);
        else p.tri(GRANITE, q[0], q[2], q[1]);
      }
    });
  }
}

/** entrance on the square: five bays between piers, glass canopy on aluminium columns, balcony */
export function entrance(p: Part) {
  const [a, b] = FRONT;
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  p.on(along(a, b, l / 2), along(a, b, l), (q) => {
    const e = 9;
    const foot = (x: number) => (Math.abs(x) > 4 ? 0.36 : 0.83);
    const doors = DOORS.map((x): Win => ({ x, w: 1.9, lo: foot(x), hi: 3.9 }));
    const wins = DOORS.map((x): Win => ({ x, w: 1.9, lo: 4.4, hi: 6.36 }));
    const joint = '#9c9482';
    q.wall(joint, -e, e, 0.2, 4.2, doors, 0, 0.42);
    q.wall(joint, -e, e, 4.2, ROLL, wins, 0, 0.4);
    for (const x of DOORS) {
      for (const s of [-1, 1]) {
        const [u, v] = [x + s * 0.95, x + s * 1.37];
        blocks(q, Math.min(u, v), Math.max(u, v), foot(x), 3.9, 0.006, 0.6, x + s);
        blocks(q, Math.min(u, v), Math.max(u, v), 4.4, 6.36, 0.006, 0.62, x + s + 7);
        for (const [lo, hi, d] of [[foot(x), 3.9, -0.41], [4.4, 6.36, -0.39]]) {
          const g: V3[] = [[u, lo, 0.006], [u, hi, 0.006], [u, hi, d], [u, lo, d]];
          if (s < 0) q.quad(GRANITE, g[1], g[0], g[3], g[2], 0.85);
          else q.quad(GRANITE, g[0], g[1], g[2], g[3], 0.85);
        }
      }
      // iron lintel over the door, band with bolts over the window
      q.box(ALU, x - 1.0, x + 1.0, 3.72, 3.98, -0.4, -0.06);
      for (let i = 0; i < 8; i++) bolt(q, x - 0.84 + i * 0.24, 3.85, -0.06, 0.016, 0.014);
      blocks(q, x - 1.37, x + 1.37, 3.98, 4.4, 0.006, 0.42, x);
      q.box('#c8bda7', x - 1.36, x + 1.36, 6.4, 6.46, 0, 0.04);
      q.box('#cbc1ab', x - 1.36, x + 1.36, 6.46, 6.84, 0, 0.025);
      for (let i = 0; i < 6; i++) {
        bolt(q, x - 1.1 + i * 0.44, 6.65, 0.025, 0.05, 0.03);
        q.arc(STUD, x - 1.1 + i * 0.44, 6.65, 0.05, 0.062, 0.02, 0.034, 0, Math.PI * 2, 8);
      }
      q.curve(() => {
        const o: Pt2[] = [[0.02, 6.84], [0.12, 6.88], [0.17, 6.97], [0.16, 7.07], [0.08, 7.15], [0, 7.16]];
        for (let j = 0; j + 1 < o.length; j++) q.quad('#c6bba4', [x - 1.37, o[j][1], o[j][0]], [x + 1.37, o[j][1], o[j][0]], [x + 1.37, o[j + 1][1], o[j + 1][0]], [x - 1.37, o[j + 1][1], o[j + 1][0]]);
      });
      sash(q, { x, w: 1.9, lo: 4.4, hi: 6.62 }, -0.4, 0, 2);
      door(q, x, foot(x), 3.74, Math.abs(x) < 1);
      if (!x) {
        q.box('#26375c', -0.2, 0.2, 3.66, 3.96, -0.05, -0.03);
        // house number 2
        for (const [l, r, b, t] of [[-0.05, 0.05, 3.9, 3.92], [0.03, 0.05, 3.85, 3.9], [-0.05, 0.05, 3.83, 3.85], [-0.05, -0.03, 3.78, 3.83], [-0.05, 0.05, 3.76, 3.78]]) q.box('#e9e9e4', l, r, b, t, -0.03, -0.026);
      }
      // steps between the blocks of the columns
      const n = Math.round((foot(x) - 0.2) / 0.157);
      for (let i = 0; i < n; i++) q.box(i % 2 ? STEP : '#bdb4a2', x - 1.15, x + 1.15, 0.2, foot(x) - i * 0.157, -0.42, 0.14 + i * 0.34);
      if (n > 1) for (const s of [-1, 1]) rail(q, x + s * 0.98);
    }
    // low curb before everything
    q.box('#b3aa98', -9.4, 9.4, 0.2, 0.27, 0.5, 1.62);
    // ends of the recess beside the outer piers
    for (const x of PIERS) {
      pier(q, x, x * 3.1);
      column(q, x, 0.98);
    }
    blocks(q, -9, -8.85, 0.2, 7.2, 0.01, 0.6, 2);
    blocks(q, 8.85, 9, 0.2, 7.2, 0.01, 0.6, 3);
    canopy(q);
    balcony(q);
  });
}

import { Part, type V3, type Win } from '../../heroes/iconicKit';
import type { Pt2 } from '../../../types';
import { OUT, rnd, shade } from './plan';

/**
 * The flat halls behind the colonnade, now the club: green copper on low slopes, two sliding roofs, round skylights, ducts.
 * Plan and heights come from the city's survey and aerial photograph; for the outer walls there was no photograph, so they follow
 * Haerdtl's pavilion next door: white fascia with a green edge, white frames, green boards.
 */
export const [COPPER, OLIVE, EDGE, WHITE, GREEN, FRAME] = ['#6b8878', '#717f6c', 'clean#5d8068', '#e4e3dc', 'clean#a6cd8e', 'clean#e6e5de'];
const DEEP = -1.5;

/** roof between x0..x1 and z0..z1 at height y(x, z), in long sheets with standing seams that run along x or z */
export function sheets(p: Part, m: string, x0: number, x1: number, z0: number, z1: number, y: (x: number, z: number) => number, along: 'x' | 'z', step = 0.6, cuts: number[] = [], from = (_: number) => -99, to = (_: number) => 99) {
  const [a0, a1, b0, b1] = along === 'z' ? [x0, x1, z0, z1] : [z0, z1, x0, x1];
  const n = Math.max(1, Math.round((a1 - a0) / step));
  // a strip may begin or end on a slant, along the curve of the colonnade
  const ends = (u: number) => [Math.max(b0, from(u)), Math.min(b1, to(u))];
  const stops = (u: number, v: number): Pt2[] => { const [[a, b], [c, d]] = [ends(u), ends(v)]; return [[a, c], ...cuts.filter((t) => t > Math.max(a, c) + 0.01 && t < Math.min(b, d) - 0.01).map((t): Pt2 => [t, t]), [b, d]]; };
  const at = (a: number, b: number, h = 0): V3 => (along === 'z' ? [a, y(a, b) + h, b] : [b, y(b, a) + h, a]);
  const lay = (hue: string, a: V3, b: V3, c: V3, d: V3, k = 1) => { if (along === 'z') p.quad(hue, a, b, c, d, k); else p.quad(hue, a, d, c, b, k); };
  for (let i = 0; i < n; i++) {
    const [u, v] = [a0 + (i * (a1 - a0)) / n, a0 + ((i + 1) * (a1 - a0)) / n];
    const c = stops(u, v);
    for (let j = 0; j + 1 < c.length; j++) {
      const k = 0.95 + 0.1 * rnd(i * 1.3 + a0, j + b0);
      lay(m, at(u, c[j][0]), at(u, c[j + 1][0]), at(v, c[j + 1][1]), at(v, c[j][1]), k);
    }
  }
  p.detail(0.045, () => {
    const [w, h] = [0.011, 0.032];
    for (let i = 0; i <= n; i++) {
      const u = a0 + (i * (a1 - a0)) / n;
      const c = stops(u, u);
      for (let j = 0; j + 1 < c.length; j++) {
        const [s, t] = [c[j][0], c[j + 1][0]];
        lay(m, at(u - w, s, h), at(u - w, t, h), at(u + w, t, h), at(u + w, s, h), 0.8);
        lay(m, at(u + w, s, h), at(u + w, t, h), at(u + w, t), at(u + w, s), 0.68);
        lay(m, at(u - w, s), at(u - w, t), at(u - w, t, h), at(u - w, s, h), 0.68);
      }
    }
  });
}

/** horizontal boards, each a little proud at its lower edge */
export function boards(q: Part, m: string, x0: number, x1: number, y0: number, y1: number, z: number, h = 0.105) {
  const n = Math.max(1, Math.round((y1 - y0) / h));
  for (let i = 0; i < n; i++) {
    const [a, b] = [y0 + (i * (y1 - y0)) / n, y0 + ((i + 1) * (y1 - y0)) / n];
    const k = 0.95 + 0.08 * rnd(i, x0 + z);
    q.quad(m, [x0, a + 0.008, z + 0.024], [x1, a + 0.008, z + 0.024], [x1, b, z + 0.012], [x0, b, z + 0.012], k);
    q.quad(m, [x0, a, z + 0.01], [x1, a, z + 0.01], [x1, a + 0.008, z + 0.024], [x0, a + 0.008, z + 0.024], 0.6);
  }
}

/** white fascia of wide boards under a green copper edge */
export function fascia(q: Part, l: number, y0: number, y1: number, z: number, d = 0.1) {
  q.box(WHITE, 0, l, y0, y1 - 0.05, z, z + d, true);
  q.detail(0.02, () => { const n = Math.max(1, Math.round(l / 2.5)); for (let i = 1; i < n; i++) q.box(shade(WHITE, 0.72), (i * l) / n - 0.004, (i * l) / n + 0.004, y0, y1 - 0.05, z + d, z + d + 0.002); });
  q.box(EDGE, -0.03, l + 0.03, y1 - 0.13, y1 + 0.03, z - 0.05, z + d + 0.045, true);
  q.box(shade(EDGE, 0.8), -0.03, l + 0.03, y1 - 0.145, y1 - 0.13, z, z + d + 0.03, true);
}

/** a front of the halls: glazed bays between white posts over boards; `doors` are bays with a double door */
function glazed(q: Part, l: number, top: number, bay: number, doors: number[] = [], blind: number[] = []) {
  const n = Math.max(1, Math.round((l - 0.5) / bay));
  const w = (l - 0.5) / n;
  const wins: Win[] = [];
  for (let i = 0; i < n; i++) if (!blind.includes(i)) wins.push({ x: 0.25 + (i + 0.5) * w, w: w - 0.22, lo: doors.includes(i) ? 0.12 : 1.02, hi: top - 0.86 });
  q.wall(WHITE, 0, l, 0.1, top - 0.05, wins, 0, 0.16);
  q.box('#9a978d', 0, l, DEEP, 0.1, -0.05, 0.03, true);
  for (const o of wins) {
    const door = o.lo < 0.5;
    const split = door ? 2.3 : o.hi - 0.72;
    q.pane({ ...o, lo: split + 0.04 }, -0.15, FRAME, 2, 1, 0.05, '#333f44');
    q.pane({ ...o, hi: split }, -0.15, FRAME, 2, 1, door ? 0.11 : 0.06, '#333f44');
    q.box(FRAME, o.x - o.w / 2, o.x + o.w / 2, split - 0.02, split + 0.06, -0.15, -0.07);
    if (!door) { q.box(FRAME, o.x - o.w / 2 - 0.04, o.x + o.w / 2 + 0.04, o.lo - 0.045, o.lo, -0.15, 0.06, true); continue; }
    q.detail(0.05, () => {
      for (const s of [-1, 1]) { q.box(FRAME, o.x + s * o.w * 0.25 - o.w * 0.24, o.x + s * o.w * 0.25 + o.w * 0.24, o.lo, o.lo + 0.3, -0.13, -0.095); q.limb('metal#b4b5b2', [o.x + s * 0.09, 1.0, -0.05], [o.x + s * 0.09, 1.45, -0.05], 0.013, 0.013, 8); for (const y of [1.03, 1.42]) q.limb('metal#b4b5b2', [o.x + s * 0.09, y, -0.1], [o.x + s * 0.09, y, -0.05], 0.009, 0.009, 6); }
    });
    q.box('#a3a096', o.x - o.w / 2 - 0.3, o.x + o.w / 2 + 0.3, DEEP, 0.11, 0, 0.75);
  }
  // boards between the openings
  let u = 0;
  for (const o of [...wins.filter((v) => v.lo < 0.5), { x: l + 1, w: 2, lo: 0, hi: 0 }]) { const e = Math.min(l, o.x - o.w / 2 - 0.05); boards(q, GREEN, u, e, 0.12, 0.96, 0); u = o.x + o.w / 2 + 0.05; }
  fascia(q, l, top - 0.84, top, 0);
}

const dome = (p: Part, x: number, z: number, y: number, r: number, h: number, m: string) => {
  p.lathe('#c9c7bd', [[r + 0.1, y - 0.1], [r + 0.1, y + 0.1], [r + 0.02, y + 0.13]], x, z, 28);
  p.curve(() => p.lathe(m, Array.from({ length: 8 }, (_, i): Pt2 => [r * 1.02 * Math.cos((i * Math.PI) / 14), y + 0.13 + h * Math.sin((i * Math.PI) / 14)]), x, z, 28));
};

export function halls(p: Part) {
  // ---- the big hall
  const [x0, x1, z0, z1, mid] = [-18.34, 22.56, 27.73, 45.1, 36];
  const y = (_: number, z: number) => (z < mid ? 4.56 + ((z - z0) / (mid - z0)) * 0.22 : 4.78 - ((z - mid) / (z1 - mid)) * 0.3);
  // two long openings under the sliding roofs
  const slides = [[-14.0, -3.95], [7.95, 18.0]];
  const [s0, s1] = [32.25, 38.6];
  let u = x0 - 0.1;
  for (const [a, b] of [...slides, [x1 + 0.1, x1 + 0.1]]) {
    sheets(p, COPPER, u, a, z0 - 0.1, z1 + 0.12, y, 'z', 0.62, [mid]);
    if (b > a) { sheets(p, shade(COPPER, 0.95), a, b, z0 - 0.1, s0, y, 'z', 0.62); sheets(p, shade(COPPER, 0.97), a, b, s1, z1 + 0.12, y, 'z', 0.62); }
    u = b;
  }
  p.on([x0, z1], [x1, z1], (q, l) => glazed(q, l, 4.5, 2.27, [4, 13]));
  p.on([x1, z1], [x1, z0], (q, l) => glazed(q, l, 4.58, 2.1, [4]));
  p.on([x0, z0], [x0, z1], (q, l) => glazed(q, l, 4.58, 2.1, [1, 5]));
  // joints of the roof, raised like low walls
  for (const x of [-14.25, -4.05, 7.75, 17.8]) for (const [a, b] of [[z0, mid], [mid, z1]]) {
    const [w, h] = [0.09, 0.24];
    const f = (s: number, z: number, d: number): V3 => [x + s * w, y(0, z) + d, z];
    p.quad(shade(COPPER, 0.62), f(-1, b, h), f(1, b, h), f(1, a, h), f(-1, a, h));
    p.quad(shade(COPPER, 0.55), f(1, b, 0), f(1, a, 0), f(1, a, h), f(1, b, h));
    p.quad(shade(COPPER, 0.55), f(-1, a, 0), f(-1, b, 0), f(-1, b, h), f(-1, a, h));
    if (b === z1) p.quad(shade(COPPER, 0.55), f(-1, b, 0), f(1, b, 0), f(1, b, h), f(-1, b, h));
    else p.quad(shade(COPPER, 0.55), f(1, a, 0), f(-1, a, 0), f(-1, a, h), f(1, a, h));
  }
  // sliding roofs: one under a black cover, the other of cream ribbed sheets
  slides.forEach(([a, b], i) => {
    const [m, side] = i ? ['#dcd8c8', '#b9b6a8'] : ['#434c49', '#38403d'];
    const [low, top, r] = [5.1, 6.05, (s0 + s1) / 2];
    p.volume([[a, s0], [b, s0], [b, s1], [a, s1]], 4.5, low - 0.06, side, side);
    const [c, d, e] = [a - 0.12, b + 0.12, 0.14];
    const slope = (top - low) / ((s1 - s0) / 2);
    for (const s of [-1, 1]) {
      const zz = r + s * ((s1 - s0) / 2 + e);
      const yy = low - e * slope;
      const f: V3[] = [[c, yy, zz], [d, yy, zz], [d, top, r], [c, top, r]];
      p.quad(m, ...((s > 0 ? f : [f[1], f[0], f[3], f[2]]) as [V3, V3, V3, V3]), i && s > 0 ? 1.05 : 1);
      p.quad(side, ...((s > 0 ? [[c, yy - 0.09, zz], [d, yy - 0.09, zz], f[1], f[0]] : [[d, yy - 0.09, zz], [c, yy - 0.09, zz], f[0], f[1]]) as [V3, V3, V3, V3]));
      // ribs of the sheets
      p.detail(0.05, () => { const n = i ? (s < 0 ? 34 : 9) : 9; for (let k = 0; k <= n; k++) { const x = c + 0.03 + (k * (d - c - 0.06)) / n; const w = 0.02; const g: V3[] = [[x - w, yy + 0.035, zz], [x + w, yy + 0.035, zz], [x + w, top + 0.035, r], [x - w, top + 0.035, r]]; p.quad(shade(m, i ? 0.86 : 1.2), ...((s > 0 ? g : [g[1], g[0], g[3], g[2]]) as [V3, V3, V3, V3])); for (const t of [-1, 1]) { const o: V3[] = [[x + t * w, yy, zz], [x + t * w, top, r], [x + t * w, top + 0.035, r], [x + t * w, yy + 0.035, zz]]; p.quad(shade(m, 0.75), ...((s * t < 0 ? o : [...o].reverse()) as [V3, V3, V3, V3])); } } });
    }
    for (const [x, s] of [[c, -1], [d, 1]]) {
      const [zl, zr, yy] = [s0 - e, s1 + e, low - e * slope - 0.09];
      const o: V3[] = [[x, yy, zr], [x, yy, zl], [x, top, r]];
      p.tri(side, ...((s > 0 ? o : [o[1], o[0], o[2]]) as [V3, V3, V3]));
    }
    p.box(shade(m, 0.8), c, d, top - 0.01, top + 0.06, r - 0.1, r + 0.1, true);
    // rails on which they run
    for (const zz of [s0 - 0.35, s1 + 0.35]) p.box('metal#7c8583', a - 0.9, b + 0.9, 4.98, 5.03, zz - 0.03, zz + 0.03, true);
    for (const zz of [s0 - 0.35, s1 + 0.35]) for (let k = 0; k <= 6; k++) { const x = a - 0.8 + (k * (b - a + 1.6)) / 6; p.box('metal#7c8583', x - 0.025, x + 0.025, 4.6, 4.98, zz - 0.025, zz + 0.025, true); }
  });
  // the round skylight between them, dark glass in a high ring
  dome(p, 2.05, 35.48, 4.85, 1.28, 0.55, 'sky#3d4a4b');
  p.lathe('#5d7a6b', [[1.5, 4.7], [1.5, 4.9], [1.38, 4.96]], 2.05, 35.48, 28);

  // ---- rooms between the hall and the colonnade
  const fold = 22.7;
  const curve = (u: number) => Math.sqrt(Math.max(0, OUT * OUT - u * u)) + 0.02;
  const back = (_: number, z: number) => Math.min(4.42, 4.1 + 0.085 * (26.5 - z));
  sheets(p, COPPER, -17.2, -0.7, 9, z0, back, 'z', 0.62, [fold], curve);
  sheets(p, OLIVE, -0.7, 14.75, 9, z0, back, 'z', 0.62, [fold], curve);
  sheets(p, OLIVE, 14.75, 20.7, 25.28, z0, () => 3.92, 'z', 0.62);
  sheets(p, COPPER, 14.75, 21.2, 5.5, 18.05, () => 4.36, 'z', 0.62, [], curve);
  sheets(p, COPPER, -21.45, -17.2, 5.3, z0 + 0.1, (x) => 4.0 + (x + 21.4) * 0.03, 'x', 0.62, [], undefined, (z) => -curve(z));
  sheets(p, COPPER, 21.2, 26.75, -1.5, 22.8, (x) => 4.42 - (x - 21.2) * 0.11, 'x', 0.62, [], curve);
  sheets(p, COPPER, 20.7, 28.85, 22.7, 27.85, () => 4.52, 'z', 0.62);
  p.on([-21.3, 5.75], [-21.05, z0], (q, l) => glazed(q, l, 4.02, 2.2, [2, 8]));
  p.on([-21.05, z0], [x0, z0], (q, l) => { q.wall(WHITE, 0, l, DEEP, 4.0, [], 0); fascia(q, l, 3.2, 4.02, 0); });
  p.on([26.72, 22.76], [26.31, -1.43], (q, l) => glazed(q, l, 3.84, 2.2, [3, 9]));
  p.on([26.31, -1.43], [21.87, -1.37], (q, l) => { q.wall(WHITE, 0, l, DEEP, 3.84, [{ x: 1.6, w: 1.0, lo: 0.12, hi: 2.2 }], 0, 0.14); q.pane({ x: 1.6, w: 1.0, lo: 0.12, hi: 2.2 }, -0.13, FRAME, 1, 1, 0.1, '#333f44'); fascia(q, l, 3.1, 3.88, 0); });
  p.on([28.74, 27.74], [28.73, 22.75], (q, l) => glazed(q, l, 4.52, 2.2));
  p.on([28.73, 22.75], [26.7, 22.76], (q, l) => { q.wall(WHITE, 0, l, DEEP, 4.45, [], 0); fascia(q, l, 3.7, 4.52, 0); });
  p.on([x1, z0], [28.74, 27.74], (q, l) => { q.wall(WHITE, 0, l, DEEP, 4.45, [{ x: 2.2, w: 0.95, lo: 0.12, hi: 2.15 }], 0, 0.14); q.box('#5d7f6a', 1.725, 2.675, 0.12, 2.15, -0.14, -0.1);
    for (const x of [1.725, 2.62]) q.box(FRAME, x, x+0.055, 0.12, 2.15, -0.1, -0.035);
    q.box(FRAME, 1.78, 2.62, 2.09, 2.15, -0.1, -0.035);
    // Pressed ventilation louvres in the lower part of the service leaf.
    q.box('#344d43', 1.88, 2.52, 0.49, 0.81, -0.1, -0.085);
    for (let j=0; j<5; j++) {
      const y = 0.51 + 0.057*j;
      q.quad('#719079', [1.9,y,-0.048], [2.5,y,-0.048], [2.5,y+0.044,-0.085], [1.9,y+0.044,-0.085]);
    }
    q.box('metal#85847d', 1.78, 2.62, 0.17, 0.36, -0.1, -0.083);
    q.box('#969189', 1.725, 2.675, 0.08, 0.17, -0.14, 0.06);
    q.box('metal#b4b5b2', 2.5, 2.6, 1.05, 1.08, -0.1, -0.04, true); fascia(q, l, 3.7, 4.52, 0); });
  // valley gutters
  p.box(shade(COPPER, 0.6), -17.2, 13.4, 4.08, 4.125, 26.5, 26.68, true);
  p.box(shade(COPPER, 0.6), -17.3, -17.1, 4.1, 4.17, 9, z0, true);

  // ---- square room under a pyramid
  const [a, b, c, d] = [14.72, 21.58, 18.0, 25.28];
  const ring: Pt2[] = [[a, d], [b, d], [b, c], [a, c]];
  p.run(ring, [[0, 3.8], [0, 5.45], [0.04, 5.47], [0.04, 5.62], [0.12, 5.66], [0.12, 5.72]], '#d9d6c6', true);
  const tip: V3 = [(a + b) / 2, 6.25, (c + d) / 2];
  const eave = [[a, d], [b, d], [b, c], [a, c]].map(([x, z]): V3 => [x + (x < tip[0] ? -0.2 : 0.2), 5.76, z + (z < tip[2] ? -0.2 : 0.2)]);
  eave.forEach((e, i) => {
    const f = eave[(i + 1) % 4];
    p.tri(shade(COPPER, [1.03, 0.97, 0.93, 1][i]), e, f, tip);
    p.quad(EDGE, [e[0], 5.69, e[2]], [f[0], 5.69, f[2]], f, e);
    p.quad(EDGE, [f[0], 5.69, f[2]], [e[0], 5.69, e[2]], [e[0] * 0.95 + tip[0] * 0.05, 5.7, e[2] * 0.95 + tip[2] * 0.05], [f[0] * 0.95 + tip[0] * 0.05, 5.7, f[2] * 0.95 + tip[2] * 0.05], 0.7);
    p.limb(shade(COPPER, 0.78), [e[0], e[1] + 0.01, e[2]], [tip[0], tip[1] + 0.01, tip[2]], 0.03, 0.03, 6);
    p.detail(0.045, () => {
      for (let k = 1; k < 12; k++) {
        // seams climb square to the eaves and end at the hips
        const t = k / 12;
        const s = 1 - Math.abs(2 * t - 1);
        const g: V3 = [e[0] + (f[0] - e[0]) * t, e[1] + 0.012, e[2] + (f[2] - e[2]) * t];
        const m: V3 = [(e[0] + f[0]) / 2, e[1], (e[2] + f[2]) / 2];
        p.limb(shade(COPPER, 0.8), g, [g[0] + (tip[0] - m[0]) * s, g[1] + (tip[1] - m[1]) * s, g[2] + (tip[2] - m[2]) * s], 0.014, 0.014, 4);
      }
    });
  });
  p.lathe(shade(COPPER, 0.8), [[0.12, 6.2], [0.1, 6.32], [0, 6.36]], tip[0], tip[2], 10);
  // ventilation in the side towards the other roofs
  p.on([a, c], [a, d], (q) => { for (const x of [0.9, 1.9]) { q.box('#4b5552', x - 0.35, x + 0.35, 4.62, 5.2, 0, 0.05); q.detail(0.04, () => { for (let k = 0; k < 8; k++) q.box('#79837f', x - 0.32, x + 0.32, 4.66 + k * 0.065, 4.69 + k * 0.065, 0.05, 0.075); }); } });

  equipment(p, y, back);
}

/** what stands and lies on the roofs, by its place in the aerial photograph */
function equipment(p: Part, big: (x: number, z: number) => number, back: (x: number, z: number) => number) {
  for (const [x, z] of [[-7.45, 22.85], [1.9, 23.2], [10.5, 21.95]]) dome(p, x, z, back(x, z), 0.92, 0.34, '#eceade');
  dome(p, -0.05, 26.0, 4.16, 0.58, 0.12, 'sky#55605d');
  // flat-topped skylights with ribs
  const box = (x0: number, x1: number, z0: number, z1: number, y: number, h: number, m = '#dedac9', ribs = 0) => {
    p.box(shade(m, 0.8), x0 + 0.05, x1 - 0.05, y - 0.1, y + h - 0.05, z0 + 0.05, z1 - 0.05, true);
    p.box(m, x0, x1, y + h - 0.05, y + h, z0, z1, true);
    p.detail(0.04, () => { for (let i = 1; i < ribs; i++) { const x = x0 + (i * (x1 - x0)) / ribs; p.box(shade(m, 0.85), x - 0.02, x + 0.02, y + h, y + h + 0.025, z0, z1, true); } });
  };
  box(-16.9, -14.55, 18.1, 19.9, 4.36, 0.34);
  box(-14.35, -12.6, 18.55, 20.7, 4.42, 0.34);
  box(-15.0, -12.6, 22.3, 24.0, 4.38, 0.32, '#dedac9', 6);
  box(9.35, 11.0, 25.1, 27.6, 4.16, 0.5);
  box(19.5, 23.2, 15.55, 17.4, 4.3, 0.42, '#dcd8c8', 9);
  box(22.45, 24.25, 20.75, 22.6, 4.16, 0.36, '#c6c9bd', 7);
  box(23.35, 24.6, 18.3, 20.1, 4.1, 0.3, '#b9c6c9');
  box(22.1, 22.8, 17.95, 19.4, 4.26, 0.4, '#cfd2cb');
  box(21.6, 22.85, 4.7, 7.8, 4.24, 0.34, '#d5d8d6', 4);
  // air handling: a long unit, its cooler and the ducts between them
  p.box('metal#b9bfbd', 19.75, 21.2, 4.5, 5.2, 10.1, 14.9, true);
  p.detail(0.05, () => { for (const z of [11.3, 12.5, 13.7]) p.box('metal#8d9492', 19.73, 21.22, 4.5, 5.22, z - 0.015, z + 0.015, true); for (let k = 0; k < 9; k++) p.box('#59605e', 21.2, 21.215, 4.62 + k * 0.05, 4.645 + k * 0.05, 12.7, 13.5); });
  for (const z of [10.4, 12.5, 14.6]) for (const x of [19.85, 21.1]) p.box('#5d6361', x - 0.05, x + 0.05, 4.3, 4.5, z - 0.05, z + 0.05, true);
  p.box('#d8d5c9', 21.3, 23.1, 4.34, 5.0, 9.8, 11.55, true);
  p.plant(22.35, 13.55, 4.3, 1.5, 1.9, 0, 1, 2, 0.85);
  p.box('metal#a7adab', 20.0, 22.8, 4.62, 5.06, 8.75, 9.5, true);
  p.box('metal#a7adab', 20.2, 20.75, 4.62, 5.06, 9.5, 10.1, true);
  const duct = (a: V3, b: V3, r: number) => { p.limb('metal#aab0ae', a, b, r, r, 14); p.detail(0.04, () => { const n = 5; for (let i = 1; i < n; i++) { const c = a.map((v, k) => v + ((b[k] - v) * i) / n) as V3; const e = a.map((v, k) => v + ((b[k] - v) * (i + 0.05)) / n) as V3; p.limb('metal#8b9290', c, e, r + 0.012, r + 0.012, 14); } }); };
  duct([18.2, 5.12, 8.55], [20.1, 4.9, 9.2], 0.2);
  duct([18.2, 5.12, 8.55], [17.95, 5.12, 8.46], 0.26);
  // kitchen flue beside the pyramid with its duct along the roof
  p.box('metal#9ba19e', 13.55, 14.6, 4.2, 6.75, 24.45, 25.15, true);
  p.box('metal#7d8482', 13.47, 14.68, 6.75, 6.82, 24.37, 25.23, true);
  for (const x of [13.8, 14.35]) p.lathe('metal#8b918f', [[0.2, 6.8], [0.2, 7.02], [0.25, 7.03], [0.25, 7.08], [0, 7.12]], x, 24.8, 14);
  p.box('metal#8d9391', 11.3, 13.55, 4.35, 4.8, 24.5, 25.05, true);
  p.detail(0.04, () => { for (const x of [11.9, 12.5, 13.1]) p.box('metal#757c7a', x - 0.015, x + 0.015, 4.33, 4.82, 24.48, 25.07, true); });
  // cable trays and conduits on little feet
  const tray = (pts: Array<[number, number]>, y: (x: number, z: number) => number) => pts.slice(1).forEach(([x, z], i) => {
    const [u, w] = pts[i];
    const [a, b] = [[Math.min(u, x), Math.max(u, x)], [Math.min(w, z), Math.max(w, z)]];
    const lx = a[1] - a[0] > b[1] - b[0];
    const h = Math.max(y(u, w), y(x, z)) + 0.1;
    for (const s of [-0.07, 0.07]) p.box('#a9b0ac', a[0] + (lx ? -0.09 : s - 0.02), a[1] + (lx ? 0.09 : s + 0.02), h, h + 0.04, b[0] + (lx ? s - 0.02 : -0.09), b[1] + (lx ? s + 0.02 : 0.09), true);
    p.detail(0.05, () => { const n = Math.max(1, Math.round((lx ? a[1] - a[0] : b[1] - b[0]) / 1.6)); for (let k = 0; k <= n; k++) { const [q, r] = [u + ((x - u) * k) / n, w + ((z - w) * k) / n]; p.box('#7d7a70', q - 0.13, q + 0.13, y(q, r), h, r - 0.05, r + 0.05, true); } });
  });
  tray([[-16.95, 14.2], [-16.95, 25.0], [8.4, 25.0], [8.4, 23.5], [13.6, 23.5]], (x, z) => (x < -16.9 ? 4.36 : back(x, z)));
  tray([[3.95, 28.6], [3.95, 41.2]], big);
  tray([[-17.6, 28.4], [-17.6, 43.4]], big);
  tray([[25.0, -1.0], [25.0, 22.4]], () => 4.02);
  // aerial on the ladder in the middle, small vents, lamps along the edge
  p.limb('#6c716f', [3.95, 4.7, 35.4], [3.95, 7.1, 35.4], 0.022, 0.016, 8);
  p.detail(0.03, () => { for (const [y, w] of [[6.9, 0.5], [6.65, 0.65], [6.4, 0.8]]) p.limb('#6c716f', [3.95 - w / 2, y, 35.4], [3.95 + w / 2, y, 35.4], 0.008, 0.008, 5); });
  for (const [x, z] of [[-15.9, 28.9], [-9.8, 31.2], [-9.2, 39.2], [6.1, 29.6], [12.6, 31.4], [12.7, 39.2], [19.4, 40.1], [-1.3, 35.4], [21.6, 41.0], [-5.3, 25.9], [7.7, 25.8], [12.0, 27.0], [24.0, 24.4], [-19.4, 14.0], [-19.8, 20.6], [24.1, 11.9], [23.4, -0.6]] as Pt2[]) {
    const y = z > 27.7 ? big(x, z) : x < -17.2 ? 4.06 : x > 20.7 && z > 22.7 ? 4.52 : x > 21.2 ? 4.42 - (x - 21.2) * 0.11 : back(x, z);
    const h = 0.16 + 0.22 * rnd(x, z);
    p.lathe('#5a625e', [[0.06, y - 0.03], [0.06, y + h], [0.11, y + h], [0.09, y + h + 0.06], [0, y + h + 0.08]], x, z, 12);
  }
  for (const [x, z] of [[-8.6, 30.5], [-3.6, 30.7], [-9.1, 39.8], [-3.4, 40.5]] as Pt2[]) { const y = big(x, z); p.box('#b9c4c2', x - 0.32, x + 0.32, y - 0.02, y + 0.14, z - 0.3, z + 0.3, true); p.box('sky#7e9296', x - 0.26, x + 0.26, y + 0.14, y + 0.155, z - 0.24, z + 0.24, true); }
}

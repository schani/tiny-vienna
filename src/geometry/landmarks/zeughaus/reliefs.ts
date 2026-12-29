import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3 } from '../../heroes/iconicKit';
import { carve, helmet } from '../../heroes/hofburgOrnament';
import { leaf, shape } from '../../heroes/ringOrnament';
import { volute } from '../../heroes/palaceKit';
import { GOLD, RELIEF, TRIM, turned } from './plan';

/** Carved arms on the front: heaps of weapons beside the arch and between the windows, the double eagle under its crown. */
const M = RELIEF;
const DARK = '#a1947d';

/** pole with a head: 0 lance, 1 halberd, 2 mace, 3 fork */
function arm(p: Part, a: V3, b: V3, kind: number, r = 0.022, m: Mat = M) {
  p.limb(m, a, b, r, r, 6);
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [u, v] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  const at = (s: number, t: number, d = 0): V3 => [b[0] + u * s - v * t, b[1] + v * s + u * t, b[2] + d];
  const blade = (o: Array<[number, number]>) => shape(p, m, o.map(([s, t]): Pt2 => { const q = at(s, t); return [q[0], q[1]]; }), b[2] + 0.02);
  p.ball(m, at(0, 0), r * 1.7, 6);
  if (kind === 2) return p.ball(m, at(0.05, 0), 0.075, 8);
  if (kind === 3) { for (const t of [-1, 0, 1]) p.limb(m, at(0.02, t * 0.05), at(0.2 + (t ? 0 : 0.05), t * 0.07), 0.016, 0.006, 5); return p.limb(m, at(0.02, -0.06), at(0.02, 0.06), 0.014, 0.014, 5); }
  blade([[0, -0.03], [0.09, -0.06], [0.24, 0], [0.09, 0.06], [0, 0.03]]);
  if (kind === 1) { blade([[-0.02, 0.02], [0.05, 0.13], [-0.05, 0.17], [-0.15, 0.12], [-0.1, 0.02]]); blade([[-0.03, -0.02], [-0.03, -0.12], [-0.1, -0.14], [-0.08, -0.02]]); }
}
/** hanging banner with folds, w wide at the pole and l long */
function banner(p: Part, x: number, y: number, z: number, w: number, l: number, s: number, m: Mat = M) {
  const n = 8;
  const at = (i: number, k: number): V3 => { const [u, t] = [i / n, k / 4]; return [x + s * w * u * (1 - 0.35 * t), y - l * t * (1 - 0.25 * u) - 0.1 * Math.sin(u * 3), z + 0.05 * Math.sin(u * 14 + t * 2) * (0.4 + t)]; };
  p.curve(() => {
    for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) {
      const q: [V3, V3, V3, V3] = s > 0 ? [at(i, k + 1), at(i + 1, k + 1), at(i + 1, k), at(i, k)] : [at(i + 1, k + 1), at(i, k + 1), at(i, k), at(i + 1, k)];
      p.quad(m, ...q, 0.86 + 0.14 * Math.cos((i / n) * 14));
    }
  });
}
const plate = (p: Part, m: Mat, o: Pt2[], z: number, d: number) => p.prism(m, o, z, z + d);
const oval = (x: number, y: number, a: number, b: number, n = 22): Pt2[] => Array.from({ length: n }, (_, i): Pt2 => [x + Math.cos((i / n) * Math.PI * 2) * a, y + Math.sin((i / n) * Math.PI * 2) * b]);
/** cannon barrel, seen from the side */
function gun(p: Part, x: number, y: number, z: number, l: number, a: number) {
  const at = (t: number): V3 => [x + Math.cos(a) * t * l, y + Math.sin(a) * t * l, z];
  p.curve(() => {
    p.limb(M, at(0), at(0.55), 0.085, 0.075, 10);
    p.limb(M, at(0.55), at(1), 0.066, 0.055, 10);
    for (const [t, r] of [[0, 0.1], [0.3, 0.09], [0.56, 0.085], [0.94, 0.068], [1, 0.075]]) p.limb(M, at(t - 0.012), at(t + 0.012), r, r, 10);
  });
  p.ball(M, at(-0.05), 0.045, 7);
}

/** heap about 1.6 wide and 2.2 high round the origin; `kind` 0 to 3 chooses the pieces */
function heap(p: Part, kind: number) {
  const s = kind % 2 ? -1 : 1;
  for (const [x, a, k] of [[-0.62, 0.34, 1], [-0.34, 0.2, 3], [0.02, 0.02, 0], [0.36, -0.2, 1], [0.62, -0.36, 0]]) arm(p, [x * 0.1 - x * 0.5, -0.75, 0.02], [x + a * 0.05, 0.8 - Math.abs(x) * 0.35, 0.05], (k + kind) % 4);
  if (kind < 2) {
    // beside the arch: round shield, helmet with plumes and a dagger; on the other side a cuirass over drums
    p.curve(() => p.prism(M, oval(0, 0.05, 0.52, 0.58), 0.02, 0.1));
    p.curve(() => p.ball(M, [0, 0.05, 0.08], [0.44, 0.5, 0.1], 14));
    if (!kind) {
      p.curve(() => carve(p, M, helmet(0.02, -0.08, 0.2, 0.62), 2));
      turned(p, 0.18, -0.35, 0.3, -0.75, 1, (q) => { q.prism(M, [[-0.5, -0.075], [0.42, -0.06], [0.42, 0.06], [-0.5, 0.075]], 0, 0.06); q.prism(DARK, [[-0.44, -0.04], [0.36, -0.03], [0.36, 0.03], [-0.44, 0.04]], 0.06, 0.075); q.box(M, 0.42, 0.49, -0.17, 0.17, 0, 0.09); q.limb(M, [0.49, 0, 0.04], [0.68, 0, 0.04], 0.035, 0.03, 7); q.ball(M, [0.72, 0, 0.04], 0.06, 8); });
      // head of the battering ram
      p.ball(M, [-0.62, 0.42, 0.13], [0.15, 0.17, 0.13], 9);
      p.limb(M, [-0.64, 0.36, 0.16], [-0.76, 0.2, 0.18], 0.1, 0.055, 7);
      volute(p, M, -0.52, 0.5, 0.2, 0.13, 1, 0.06, 1.6);
    } else {
      p.curve(() => { p.ball(M, [0, 0.22, 0.14], [0.3, 0.32, 0.18], 14); p.ball(M, [0, -0.08, 0.13], [0.24, 0.2, 0.15], 12); });
      for (const e of [-1, 1]) { p.ball(M, [e * 0.3, 0.36, 0.12], [0.13, 0.15, 0.13], 8); p.ball(M, [e * 0.12, 0.24, 0.26], [0.12, 0.1, 0.05], 8); }
      for (let i = -3; i <= 3; i++) plate(p, i % 2 ? M : DARK, [[i * 0.08 - 0.045, -0.5], [i * 0.08 + 0.045, -0.5], [i * 0.07 + 0.045, -0.2], [i * 0.07 - 0.045, -0.2]], 0.1, 0.08);
      p.curve(() => carve(p, M, helmet(0.02, 0.5, 0.12, 0.4), 2));
      turned(p, 0.28, -0.5, 0.2, 0.75, 1, (q) => { q.prism(M, [[-0.55, -0.05], [0.4, -0.05], [0.4, 0.05], [-0.55, 0.05]], 0, 0.05); q.box(M, 0.4, 0.46, -0.15, 0.15, 0, 0.08); q.limb(M, [0.46, 0, 0.03], [0.62, 0, 0.03], 0.03, 0.03, 6); });
    }
    for (const [x, a] of [[-0.3, -0.35], [0.05, -0.05], [0.38, 0.3]]) turned(p, x, -0.7, 0.06, a, 1, (q) => { q.prism(M, [[-0.1, -0.34], [0.1, -0.34], [0.12, 0.3], [-0.12, 0.3]], 0, 0.05); q.prism(DARK, [[-0.06, -0.28], [0.06, -0.28], [0.08, 0.2], [-0.08, 0.2]], 0.05, 0.065); q.ball(M, [0, -0.38, 0.03], 0.06, 7); });
    banner(p, -0.42 * s, 0.5, 0.05, 0.42, 0.7, -s);
  } else {
    // between the windows: guns and a long shield, drum and flags
    gun(p, -0.6 * s, -0.42, 0.16, 1.15, s > 0 ? 0.62 : Math.PI - 0.62);
    turned(p, 0.1 * s, 0.12, 0.08, s * 0.7, 1, (q) => { q.prism(M, [[-0.26, -0.42], [0.26, -0.42], [0.3, 0.34], [0, 0.46], [-0.3, 0.34]], 0, 0.09); q.prism(DARK, [[-0.19, -0.34], [0.19, -0.34], [0.22, 0.28], [0, 0.37], [-0.22, 0.28]], 0.09, 0.1); q.ball(M, [0, 0, 0.1], [0.1, 0.13, 0.05], 9); });
    p.curve(() => { p.limb(M, [-0.42 * s, -0.75, 0.05], [-0.42 * s, -0.4, 0.05], 0.2, 0.2, 14); });
    for (const y of [-0.74, -0.42]) p.limb(DARK, [-0.42 * s, y - 0.02, 0.05], [-0.42 * s, y + 0.02, 0.05], 0.215, 0.215, 14);
    p.curve(() => carve(p, M, helmet(0.35 * s, -0.72, 0.1, 0.36), 2));
    banner(p, 0.2 * s, 0.75, 0.04, 0.5, 0.75, s);
    banner(p, -0.18 * s, 0.7, 0.04, 0.48, 0.8, -s);
    for (let i = 0; i < 5; i++) p.ball(M, [0.05 + i * 0.11 - 0.2, -0.88 + (i % 2) * 0.09, 0.08], 0.06, 7);
  }
}
export const trophy = (p: Part, x: number, y: number, z: number, w: number, h: number, kind: number, a = 0) => {
  const q = new Part();
  heap(q, kind);
  turned(p, x, y, z, a, 1, (t) => q.tint.forEach((m, i) => { const [u, v, c] = [0, 3, 6].map((k): V3 => [(q.pos[i * 9 + k] * w) / 1.6, (q.pos[i * 9 + k + 1] * h) / 2.05, q.pos[i * 9 + k + 2] * 1.15]); t.tri(m, u, v, c, q.light[i]); }));
};

/** double eagle in front of the arch: wings lifted, necks turned apart, shield on the breast, crown over both heads; 4.2 wide */
export function eagle(p: Part, x: number, y: number, z: number) {
  const q = new Part();
  q.curve(() => { q.ball(M, [0, 0, 0.12], [0.5, 0.78, 0.3], 14); q.ball(M, [0, -0.62, 0.1], [0.34, 0.42, 0.2], 10); });
  for (let j = 0; j < 7; j++) for (let i = -3; i <= 3; i++) { const e = i + (j % 2 ? 0.5 : 0); if (Math.abs(e) < 1.6 && j > 1 && j < 6) continue; const r = Math.sqrt(Math.max(0, 1 - ((j - 3.2) / 4.4) ** 2)); leaf(q, M, [e * 0.14 * r, 0.62 - j * 0.2], [e * 0.15 * r, 0.36 - j * 0.2], 0.13, 0.36 * r + 0.04, 0.04, 0, true); }
  for (const s of [-1, 1] as const) {
    const neck: V3[] = [[0.16, 0.6, 0.18], [0.24, 0.9, 0.22], [0.36, 1.12, 0.24], [0.52, 1.18, 0.24], [0.62, 1.08, 0.25]].map(([a, b, c]): V3 => [s * a, b, c]);
    q.curve(() => { for (let i = 0; i < 4; i++) q.limb(M, neck[i], neck[i + 1], 0.17 - i * 0.025, 0.15 - i * 0.025, 9); });
    q.ball(M, neck[4], [0.13, 0.11, 0.1], 9);
    q.limb(M, neck[4], [s * 0.86, 0.94, 0.24], 0.06, 0.012, 7);
    q.limb(M, [s * 0.62, 1.02, 0.25], [s * 0.78, 0.86, 0.24], 0.035, 0.01, 6);
    for (let i = 0; i < 5; i++) leaf(q, DARK, [s * (0.2 + i * 0.05), 0.75 + i * 0.1], [s * (0.36 + i * 0.05), 0.66 + i * 0.1], 0.1, 0.3, 0.04, 0, true);
    // shoulder and arm of the wing
    const bone: V3[] = [[0.3, 0.42, 0.14], [0.78, 0.72, 0.2], [1.25, 0.9, 0.2], [1.72, 1.02, 0.14], [2.05, 0.98, 0.06]].map(([a, b, c]): V3 => [s * a, b, c]);
    q.curve(() => { for (let i = 0; i < 4; i++) q.limb(M, bone[i], bone[i + 1], 0.17 - i * 0.032, 0.14 - i * 0.032, 9); });
    // long quills, two rows of coverts over them
    for (const [n, len, w, d] of [[13, 1, 0.21, 0.05], [12, 0.62, 0.2, 0.11], [11, 0.34, 0.18, 0.16]]) for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const a: Pt2 = [s * (0.36 + 1.62 * t), 0.5 + 0.55 * Math.sin(Math.min(1, t * 1.15) * 1.45)];
      const dir = -1.95 + 1.75 * t + 0.2 * t * t;
      const l = len * (0.95 + 0.28 * Math.sin(t * 2.6) - 0.35 * t);
      leaf(q, i % 2 ? M : DARK, a, [a[0] + s * Math.cos(dir) * l, a[1] + Math.sin(dir) * l], w, d + 0.012 * (i % 2), 0.05, s * 0.05);
    }
    // legs with sceptre and orb, tail feathers
    q.limb(M, [s * 0.26, -0.62, 0.16], [s * 0.62, -0.92, 0.2], 0.13, 0.07, 8);
    for (const a of [-0.9, -0.3, 0.3]) q.limb(M, [s * 0.62, -0.92, 0.2], [s * (0.62 + 0.22 * Math.cos(a)), -0.94 + 0.2 * Math.sin(a), 0.24], 0.035, 0.015, 6);
    s > 0 ? q.curve(() => q.ball(M, [0.78, -0.9, 0.3], 0.16, 12)) : q.limb(M, [-0.98, -0.4, 0.3], [-0.6, -1.35, 0.26], 0.035, 0.03, 7);
  }
  for (let i = -3; i <= 3; i++) leaf(q, i % 2 ? DARK : M, [i * 0.07, -0.85], [i * 0.17, -1.72 + Math.abs(i) * 0.1], 0.2, 0.05 + 0.02 * (i % 2 ? 0 : 1), 0.06, i * 0.02);
  // shield with a border and the bar of Austria
  plate(q, M, [[-0.34, -0.3], [0, -0.5], [0.34, -0.3], [0.36, 0.38], [-0.36, 0.38]], 0.38, 0.06);
  plate(q, TRIM, [[-0.27, -0.25], [0, -0.41], [0.27, -0.25], [0.29, 0.31], [-0.29, 0.31]], 0.44, 0.015);
  plate(q, DARK, [[-0.28, -0.06], [0.28, -0.06], [0.285, 0.12], [-0.285, 0.12]], 0.455, 0.015);
  // crown: circlet with stones, leaves, hoops, orb
  const c = 1.42;
  q.curve(() => q.lathe(M, [[0.5, c], [0.54, c + 0.03], [0.54, c + 0.2], [0.5, c + 0.23]], 0, 0.2, 18));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    if (Math.cos(a) < -0.4) continue;
    const at = (r: number, v: number): V3 => [Math.sin(a) * r, c + v, 0.2 + Math.cos(a) * r];
    q.ball(i % 2 ? GOLD : DARK, at(0.545, 0.115), 0.035, 6);
    q.ball(M, at(0.56, 0.32), [0.07, 0.11, 0.05], 7);
    if (i % 2) continue;
    q.curve(() => { q.limb(M, at(0.52, 0.24), at(0.66, 0.6), 0.045, 0.04, 7); q.limb(M, at(0.66, 0.6), at(0.42, 0.82), 0.04, 0.035, 7); q.limb(M, at(0.42, 0.82), at(0.05, 0.8), 0.035, 0.03, 7); });
    for (let j = 0; j < 4; j++) q.ball(M, at(0.58 + 0.07 * Math.sin(j), 0.34 + j * 0.13), 0.04, 6);
  }
  q.curve(() => { q.ball(M, [0, c + 0.55, 0.2], [0.46, 0.3, 0.42], 12); q.ball(M, [0, c + 0.93, 0.2], 0.1, 9); });
  q.box(M, -0.02, 0.02, c + 1.02, c + 1.25, 0.18, 0.22, true);
  q.box(M, -0.08, 0.08, c + 1.11, c + 1.16, 0.18, 0.22, true);
  p.add(q, x, y, z);
}

/** flags, drums and guns lying at the foot of the middle pedestal */
export function spoils(p: Part, y: number, z: number, m: Mat) {
  for (const s of [-1, 1]) {
    p.limb(m, [s * 0.9, y + 0.12, z + 0.2], [s * 3.25, y + 1.28, z + 0.05], 0.035, 0.03, 7);
    p.curve(() => p.limb(GOLD, [s * 3.25, y + 1.28, z + 0.05], [s * 3.62, y + 1.46, z + 0.03], 0.075, 0.005, 8));
    p.limb(m, [s * 0.7, y + 0.1, z - 0.2], [s * 2.6, y + 1.15, z - 0.3], 0.03, 0.028, 6);
    // cloth hanging from the pole in deep folds
    const n = 14;
    for (const e of [0, 1]) p.curve(() => { for (let i = 0; i < n; i++) for (let k = 0; k < 5; k++) {
      const at = (i: number, k: number): V3 => { const [t, v] = [i / n, k / 5]; const [x, h] = [1.35 + 1.75 * t, 0.34 + 0.88 * t]; return [s * (x - v * 0.45 * t - 0.1 * v), y + h - v * (0.36 + 0.86 * t) - 0.05 * Math.sin(t * 9) * v, z + 0.1 + (e ? 0.02 : 0) + 0.11 * Math.sin(t * 20 + v * 3) * (0.3 + v * 0.8) + v * 0.12]; };
      const v: [V3, V3, V3, V3] = [at(i, k + 1), at(i + 1, k + 1), at(i + 1, k), at(i, k)];
      (s > 0) === (e === 0) ? p.quad(m, ...v) : p.quad(m, v[3], v[2], v[1], v[0], 0.9);
    } });
    p.curve(() => { p.limb(m, [s * 1.0, y + 0.24, z + 0.3], [s * 1.65, y + 0.3, z + 0.55], 0.24, 0.24, 14); p.limb(m, [s * 0.35, y + 0.2, z + 0.35], [s * 0.85, y + 0.42, z + 0.62], 0.15, 0.12, 10); });
    for (const t of [0, 1]) p.limb('#d8d2c2', [s * (1.0 + 0.65 * t - 0.03), y + 0.24 + 0.06 * t, z + 0.3 + 0.25 * t], [s * (1.0 + 0.65 * t + 0.03), y + 0.245 + 0.06 * t, z + 0.31 + 0.25 * t], 0.265, 0.265, 14);
    for (let i = 0; i < 3; i++) p.ball(m, [s * (0.2 + 0.24 * i), y + 0.12, z + 0.78 - 0.1 * i], 0.12, 9);
    p.limb(m, [s * 1.9, y + 0.06, z + 0.2], [s * 2.5, y + 0.1, z + 0.42], 0.05, 0.12, 9);
  }
  p.curve(() => carve(p, m, helmet(0, y + 0.12, z + 0.55, 0.62), 2));
}

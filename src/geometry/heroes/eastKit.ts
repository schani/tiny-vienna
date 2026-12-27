import type { Pt2 } from '../../types';
import { offset, Part, type Mat, type V3, type Win } from './iconicKit';
import { leaf, volute } from './palaceKit';

/** Classical parts shared by the landmarks in the east of the map. */

/** middles of n equal bays between x0 and x1 */
export const bays = (x0: number, x1: number, n: number): number[] => Array.from({ length: n }, (_, i) => x0 + ((i + 0.5) * (x1 - x0)) / n);
/** the n + 1 lines between them */
export const lines = (x0: number, x1: number, n: number): number[] => Array.from({ length: n + 1 }, (_, i) => x0 + (i * (x1 - x0)) / n);

/** attic base and slightly tapered shaft */
function shaft(p: Part, m: Mat, x: number, z: number, y0: number, y1: number, r: number, seg: number, a0: number, a1: number) {
  p.box(m, x - r * 1.38, x + r * 1.38, y0, y0 + r * 0.34, a0 ? z : z - r * 1.38, z + r * 1.38, !a0);
  p.lathe(m, [[r * 1.26, y0 + r * 0.34], [r * 1.36, y0 + r * 0.42], [r * 1.36, y0 + r * 0.54], [r * 1.24, y0 + r * 0.64], [r * 1.12, y0 + r * 0.7], [r * 1.12, y0 + r * 0.78], [r * 1.2, y0 + r * 0.86], [r * 1.14, y0 + r * 0.96], [r * 1.02, y0 + r * 1.06], [r, y0 + r * 1.2], [r, y0 + (y1 - y0) * 0.35], [r * 0.95, y0 + (y1 - y0) * 0.7], [r * 0.86, y1]], x, z, seg, a0, a1);
}

/** Ionic column; `half` leaves only the part in front of the wall at z */
export function ionic(p: Part, m: Mat, x: number, z: number, y0: number, y1: number, r: number, half = false, seg = half ? 6 : 10) {
  const [a0, a1] = half ? [-Math.PI / 2, Math.PI / 2] : [0, Math.PI * 2];
  const c = y1 - r * 1.15;
  shaft(p, m, x, z, y0, c, r, seg, a0, a1);
  p.lathe(m, [[r * 0.86, c - r * 0.12], [r * 0.95, c - r * 0.08], [r * 0.95, c], [r * 0.86, c + r * 0.04], [r * 0.96, c + r * 0.2], [r * 1.12, c + r * 0.4]], x, z, seg, a0, a1);
  const back = half ? z : z - r * 1.05;
  // cushion rolled up at both ends, egg band between the eyes
  for (const s of [-1, 1] as const) {
    const cx = x + s * r * 1.06;
    p.arc(m, cx, c + r * 0.42, 0, r * 0.4, back, z + r * 0.98, 0, Math.PI * 2, 8);
    volute(p, m, cx, c + r * 0.42, z + r * 0.98, r * 0.44, s, r * 0.12);
    if (!half) {
      const q = new Part();
      volute(q, m, 0, 0, 0, r * 0.44, s === 1 ? -1 : 1, r * 0.12);
      p.add(q, cx, c + r * 0.42, back + r * 0.02, Math.PI);
    }
  }
  p.box(m, x - r * 1.06, x + r * 1.06, c + r * 0.56, c + r * 0.84, back, z + r * 1.04, !half);
  for (let i = -2; i < 3; i++) p.ball(m, [x + i * r * 0.27, c + r * 0.45, z + r * 0.92], [r * 0.1, r * 0.14, r * 0.12], 6);
  p.box(m, x - r * 1.4, x + r * 1.4, c + r * 0.84, y1, half ? z : z - r * 1.25, z + r * 1.25, !half);
}

/** Corinthian column: two rows of acanthus, stalks rolled up under the corners of a hollow-sided slab */
export function corinthian(p: Part, m: Mat, x: number, z: number, y0: number, y1: number, r: number, half = false, seg = half ? 6 : 10) {
  const [a0, a1] = half ? [-Math.PI / 2, Math.PI / 2] : [0, Math.PI * 2];
  const c = y1 - r * 2.35;
  shaft(p, m, x, z, y0, c, r, seg, a0, a1);
  p.lathe(m, [[r * 0.86, c - r * 0.06], [r * 0.99, c], [r * 0.99, c + r * 0.1], [r * 0.84, c + r * 0.16], [r * 0.85, c + r * 1.2], [r * 0.98, c + r * 1.75], [r * 1.16, c + r * 2.02]], x, z, seg, a0, a1);
  for (const [h, out, off] of [[0.85, 0.44, 0], [1.45, 0.5, 0.5]])
    for (let i = 0; i < 8; i++) {
      const a = ((i + off) / 8) * Math.PI * 2;
      if (half && Math.cos(a) < -0.1) continue;
      leaf(p, m, x, c + r * 0.12, z + r * 0.86, r * 0.62, r * h, r * out, a, x, z);
    }
  for (let i = 0; i < 4; i++) {
    const a = (i + 0.5) * (Math.PI / 2);
    if (half && Math.cos(a) < 0) continue;
    const at = (d: number, y: number): V3 => [x + Math.sin(a) * d * r, c + y * r, z + Math.cos(a) * d * r];
    p.limb(m, at(0.95, 1.3), at(1.24, 1.72), r * 0.1, r * 0.11, 6);
    const q = new Part();
    q.arc(m, 0, 0, 0, r * 0.2, -r * 0.09, r * 0.09, 0, Math.PI * 2);
    volute(q, m, 0, 0, r * 0.08, r * 0.21, -1, r * 0.05, 1.4);
    p.add(q, ...at(1.36, 1.84), a - Math.PI / 2);
    const b = new Part();
    volute(b, m, 0, 0, r * 0.08, r * 0.21, 1, r * 0.05, 1.4);
    p.add(b, ...at(1.36, 1.84), a + Math.PI / 2);
  }
  // slab with hollow sides, a rosette in the middle of each
  const n = 5;
  const rim: Pt2[] = [0, 1, 2, 3].flatMap((k) => {
    const a = k * (Math.PI / 2);
    return Array.from({ length: n }, (_, i): Pt2 => {
      const t = i / (n - 1) - 0.5;
      const [u, v] = [t * 2.7 * r, r * (1.42 - 0.72 * (0.25 - t * t))];
      return [x + u * Math.cos(a) + v * Math.sin(a), z - u * Math.sin(a) + v * Math.cos(a)];
    });
  });
  const o = half ? rim.map(([u, v]): Pt2 => [u, Math.max(z, v)]) : rim;
  p.volume(o, c + r * 2.02, y1, m, m);
  for (let i = 0; i < 4; i++) {
    const a = i * (Math.PI / 2);
    if (half && Math.cos(a) < 0.5) continue;
    p.ball(m, [x + Math.sin(a) * r * 1.26, c + r * 2.14, z + Math.cos(a) * r * 1.26], r * 0.17, 8);
  }
}

/** flat pilaster with an Ionic or Corinthian capital */
export function pilaster(p: Part, m: Mat, x: number, w: number, y0: number, y1: number, z: number, d: number, order: 'ionic' | 'corinthian' | 'plain') {
  p.box(m, x - w * 0.6, x + w * 0.6, y0, y0 + w * 0.2, z, z + d + 0.07);
  p.run([[x - w / 2, z], [x + w / 2, z]], [[d + w * 0.1, y0 + w * 0.2], [d + w * 0.13, y0 + w * 0.26], [d + w * 0.1, y0 + w * 0.32], [d + w * 0.04, y0 + w * 0.35], [d + w * 0.06, y0 + w * 0.4], [d, y0 + w * 0.46]], m);
  const cap = order === 'corinthian' ? w * 1.15 : order === 'ionic' ? w * 0.55 : w * 0.3;
  p.box(m, x - w / 2, x + w / 2, y0 + w * 0.2, y1 - cap, z, z + d);
  p.box(m, x - w * 0.68, x + w * 0.68, y1 - w * 0.14, y1, z, z + d + 0.14);
  if (order === 'plain') return p.box(m, x - w * 0.56, x + w * 0.56, y1 - cap, y1 - w * 0.14, z, z + d + 0.05);
  if (order === 'ionic') {
    p.box(m, x - w * 0.5, x + w * 0.5, y1 - cap, y1 - w * 0.14, z, z + d + 0.05);
    for (const s of [-1, 1] as const) volute(p, m, x + s * w * 0.48, y1 - w * 0.36, z + d, w * 0.23, s, 0.09);
    for (let i = -1; i < 2; i++) p.ball(m, [x + i * w * 0.2, y1 - w * 0.4, z + d + 0.05], [w * 0.07, w * 0.1, 0.05], 6);
    return;
  }
  p.box(m, x - w * 0.46, x + w * 0.46, y1 - cap, y1 - w * 0.14, z, z + d + 0.02);
  p.box(m, x - w * 0.53, x + w * 0.53, y1 - cap, y1 - cap + w * 0.06, z, z + d + 0.05);
  for (const [k, h, o] of [[3, 0.44, 0.2], [4, 0.72, 0.26]])
    for (let i = 0; i < k; i++) leaf(p, m, x + ((i + 0.5) / k - 0.5) * w * 1.04, y1 - cap + w * 0.06, z + d + 0.01, w * (k === 3 ? 0.36 : 0.3), w * h, w * o);
  for (const s of [-1, 1] as const) {
    volute(p, m, x + s * w * 0.5, y1 - w * 0.27, z + d * 0.4, w * 0.13, s, d * 0.6 + 0.1, 1.5);
    volute(p, m, x + s * w * 0.12, y1 - w * 0.24, z + d, w * 0.075, s === 1 ? -1 : 1, 0.06, 1.3);
  }
  p.ball(m, [x, y1 - w * 0.08, z + d + 0.14], w * 0.08, 6);
}

/** architrave, frieze and cornice along a front, with a dentil row; [y0, y1], greatest projection d */
export function entablature(p: Part, m: Mat, path: Pt2[], y0: number, y1: number, d: number, closed = false, dentil = 0.5) {
  const h = y1 - y0;
  p.run(path, [[0.05, y0], [0.05, y0 + h * 0.15], [0.1, y0 + h * 0.17], [0.1, y0 + h * 0.31], [0.04, y0 + h * 0.33], [0.04, y0 + h * 0.62], [d * 0.45, y0 + h * 0.76], [d * 0.92, y0 + h * 0.8], [d, y0 + h * 0.97], [0, y1]], m, closed);
  if (!dentil) return;
  const out = offset(path, 0.02, closed);
  for (let i = 0; i + (closed ? 0 : 1) < out.length; i++) p.on(out[i], out[(i + 1) % out.length], (q, l) => l > 0.5 && q.dentils(m, 0, l, y0 + h * 0.62, y0 + h * 0.75, 0, d * 0.5, dentil, dentil * 0.5));
}

/** round-headed window between small piers with an archivolt */
export function archWindow(p: Part, m: Mat, o: Win, z: number, reveal: number, frame: Mat, glass = '#43525a', pier = 0.28, cols = 2) {
  const top = o.hi - o.w / 2;
  const w: Win = { ...o, arch: true };
  p.pane(w, z - reveal, frame, cols, 3, 0.09, glass);
  for (const s of [-1, 1]) {
    const c = o.x + s * (o.w / 2 + pier / 2 + 0.05);
    p.box(m, c - pier / 2, c + pier / 2, o.lo, top - 0.3, z, z + 0.1);
    p.box(m, c - pier * 0.75, c + pier * 0.75, top - 0.3, top - 0.18, z, z + 0.16);
    p.box(m, c - pier * 0.62, c + pier * 0.62, top - 0.18, top - 0.04, z, z + 0.13);
    p.box(m, c - pier * 0.8, c + pier * 0.8, top - 0.04, top + 0.08, z, z + 0.2);
  }
  p.arc(m, o.x, top + 0.08, o.w / 2 + 0.05, o.w / 2 + 0.2, z, z + 0.1);
  p.arc(m, o.x, top + 0.08, o.w / 2 + 0.2, o.w / 2 + 0.36, z, z + 0.17);
}

/** window in a moulded frame under a hood on brackets */
export function hoodWindow(p: Part, m: Mat, o: Win, z: number, reveal: number, frame: Mat, kind: 0 | 1 | 2, glass = '#43525a', gap = 0.36, rows = 4) {
  p.pane(o, z - reveal, frame, 2, rows, 0.08, glass);
  p.surround(m, o, z, 0.17, 0.09, 0.14);
  const hw = o.w / 2 + 0.38;
  for (const s of [-1, 1]) p.box(m, o.x + s * (hw - 0.09) - 0.08, o.x + s * (hw - 0.09) + 0.08, o.hi + gap - 0.55, o.hi + gap, z, z + 0.24);
  p.hood(m, o.x, hw, o.hi + gap, z, kind, 0.36, hw * 0.4);
}

/** wedge-shaped stones over a straight lintel */
export function voussoirs(p: Part, m: Mat, x: number, w: number, y: number, h: number, z: number, d = 0.12) {
  const t = w / 2 + 0.05;
  p.prism(m, [[x - 0.17, y], [x + 0.17, y], [x + 0.26, y + h], [x - 0.26, y + h]], z, z + d * 1.5);
  p.prism(m, [[x - t, y], [x - 0.2, y], [x - 0.3, y + h], [x - t - 0.28, y + h]], z, z + d);
  p.prism(m, [[x + 0.2, y], [x + t, y], [x + t + 0.28, y + h], [x + 0.3, y + h]], z, z + d);
}

/** standing statue with drapery, an attribute and a turned head; k varies the pose */
export function statue(p: Part, m: Mat, x: number, y: number, z: number, h: number, k: number) {
  const q = new Part();
  q.box(m, -0.2, 0.2, 0, 0.04, -0.17, 0.17, true);
  const reach: V3 = [[0.2, 0.62, 0.17], [0.27, 0.9, 0.05], [0.09, 0.7, 0.2], [0.24, 0.42, 0.08]][k % 4] as V3;
  q.figure(m, 0, 0.04, 0, 1, { reach });
  // cloak over one shoulder
  const s = k % 2 ? 1 : -1;
  q.limb(m, [s * 0.12, 0.82, -0.03], [-s * 0.13, 0.42, 0.1], 0.05, 0.075, 5);
  q.limb(m, [-s * 0.13, 0.44, 0.08], [-s * 0.17, 0.1, 0.02], 0.075, 0.05, 5);
  if (k % 4 === 1) q.limb(m, [0.29, 0.05, 0.07], [0.27, 1.12, 0.05], 0.016, 0.012, 4);
  if (k % 4 === 0) q.box(m, 0.12, 0.27, 0.56, 0.76, 0.14, 0.2, true);
  if (k % 4 === 3) q.limb(m, [0.24, 0.42, 0.08], [0.28, 0.04, 0.12], 0.04, 0.07, 5);
  p.add(q, x, y, z, (k % 3 - 1) * 0.16, h);
}

/** crowned shield under a mantle between two lions, about 2 h wide */
export function arms(p: Part, m: Mat, x: number, y: number, z: number, h: number) {
  const q = new Part();
  q.prism(m, [[-0.24, 0.62], [-0.27, 0.3], [-0.16, 0.1], [0, 0], [0.16, 0.1], [0.27, 0.3], [0.24, 0.62]].reverse().map(([a, b]): Pt2 => [-a, b]).reverse() as Pt2[], -0.06, 0.12);
  q.prism(m, [[-0.17, 0.24], [0, 0.1], [0.17, 0.24], [0.17, 0.56], [-0.17, 0.56]], 0.12, 0.17);
  q.box(m, -0.02, 0.02, 0.12, 0.56, 0.17, 0.2);
  q.box(m, -0.17, 0.17, 0.34, 0.38, 0.17, 0.2);
  for (const s of [-1, 1]) {
    q.limb(m, [0, 0.84, 0], [s * 0.34, 0.68, 0.02], 0.09, 0.06, 5);
    q.limb(m, [s * 0.34, 0.7, 0.02], [s * 0.3, 0.05, 0], 0.07, 0.05, 5);
    // lion upright, one paw on the shield
    q.limb(m, [s * 0.78, 0.04, 0], [s * 0.55, 0.42, 0.04], 0.13, 0.12, 6);
    q.limb(m, [s * 0.57, 0.38, 0.04], [s * 0.47, 0.66, 0.06], 0.13, 0.1, 6);
    q.ball(m, [s * 0.46, 0.76, 0.08], [0.12, 0.13, 0.13], 7);
    q.ball(m, [s * 0.41, 0.73, 0.17], [0.05, 0.05, 0.07], 5);
    q.limb(m, [s * 0.5, 0.58, 0.1], [s * 0.26, 0.5, 0.14], 0.05, 0.04, 5);
    q.limb(m, [s * 0.52, 0.45, 0.1], [s * 0.28, 0.28, 0.14], 0.05, 0.04, 5);
    q.limb(m, [s * 0.74, 0.12, 0.05], [s * 0.46, 0.04, 0.12], 0.08, 0.05, 5);
    q.limb(m, [s * 0.82, 0.08, -0.04], [s * 0.95, 0.34, -0.04], 0.035, 0.03, 4);
    q.ball(m, [s * 0.95, 0.38, -0.04], 0.05, 5);
  }
  q.lathe(m, [[0.17, 0.86], [0.2, 0.93], [0.17, 0.96], [0.21, 1.05], [0.1, 1.15], [0, 1.17]], 0, 0, 8);
  q.ball(m, [0, 1.2, 0], 0.045, 5);
  p.add(q, x, y, z, 0, h);
}

/** seated woman leaning on her arm, facing away from x = 0 */
export function reclining(p: Part, m: Mat, x: number, y: number, z: number, h: number, s: 1 | -1) {
  const q = new Part();
  q.limb(m, [0, 0.16, 0], [s * 0.55, 0.13, 0.12], 0.2, 0.13, 7);
  q.limb(m, [s * 0.5, 0.17, 0.12], [s * 1.05, 0.05, 0.1], 0.12, 0.06, 6);
  q.limb(m, [0, 0.2, 0], [-s * 0.06, 0.66, 0], 0.19, 0.12, 7);
  q.ball(m, [-s * 0.05, 0.86, 0.04], [0.09, 0.11, 0.1], 7);
  q.limb(m, [-s * 0.18, 0.64, 0], [-s * 0.3, 0.3, 0.1], 0.055, 0.04, 5);
  q.limb(m, [s * 0.08, 0.64, 0.04], [s * 0.34, 0.46, 0.18], 0.055, 0.04, 5);
  q.box(m, s * 0.34 - 0.12, s * 0.34 + 0.12, 0.34, 0.62, 0.14, 0.2, true);
  q.limb(m, [-s * 0.14, 0.7, -0.08], [-s * 0.36, 0.86, -0.12], 0.09, 0.03, 5);
  p.add(q, x, y, z, 0, h);
}

/** the part on the inner side of a plane: axis 0 keeps x < limit, axis 2 keeps z < limit */
export function clip(p: Part, axis: 0 | 2, limit: number): Part {
  const out = new Part();
  p.tint.forEach((m, i) => {
    const v = [0, 3, 6].map((k): V3 => [p.pos[i * 9 + k], p.pos[i * 9 + k + 1], p.pos[i * 9 + k + 2]]);
    if (v.every((q) => q[axis] <= limit)) {
      out.tri(m, v[0], v[1], v[2], p.light[i]);
      out.like(p, i);
      return;
    }
    const kept: V3[] = [];
    v.forEach((a, k) => {
      const b = v[(k + 1) % 3];
      if (a[axis] <= limit) kept.push(a);
      if (a[axis] <= limit !== b[axis] <= limit) {
        const t = (limit - a[axis]) / (b[axis] - a[axis]);
        kept.push([0, 1, 2].map((c) => a[c] + (b[c] - a[c]) * t) as V3);
      }
    });
    for (let k = 1; k + 1 < kept.length; k++) {
      out.tri(m, kept[0], kept[k], kept[k + 1], p.light[i]);
      out.like(p, i, true);
    }
  });
  return out;
}

/** a flat front wrapped round a cylinder of radius r about (x, z); its x = 0 lands at angle a, measured from south to east */
export function bend(p: Part, front: Part, x: number, z: number, r: number, a: number, step = 1.1) {
  const put = (m: Mat, v: V3[], i: number, room: number[] | undefined) => {
    let far = 0;
    let at = 0;
    v.forEach((q, i) => {
      const d = Math.abs(q[0] - v[(i + 1) % 3][0]);
      if (d > far) [far, at] = [d, i];
    });
    if (far > step) {
      const [e, j, k] = [v[at], v[(at + 1) % 3], v[(at + 2) % 3]];
      const c = e.map((q, n) => (q + j[n]) / 2) as V3;
      const [eu, ju, ku] = [at, (at + 1) % 3, (at + 2) % 3].map((n) => room?.slice(n * 2, n * 2 + 2));
      const cu = eu && ju && [(eu[0] + ju[0]) / 2, (eu[1] + ju[1]) / 2];
      put(m, [e, c, k], i, cu && [...eu!, ...cu, ...ku!]);
      put(m, [c, j, k], i, cu && [...cu, ...ju!, ...ku!]);
      return;
    }
    const [b, c, d] = v.map((q): V3 => [x + Math.sin(a + q[0] / r) * (r + q[2]), q[1], z + Math.cos(a + q[0] / r) * (r + q[2])]);
    p.tri(m, b, c, d, front.light[i]);
    p.like(front, i);
    if (room) p.rooms[p.tint.length - 1] = room;
  };
  front.tint.forEach((m, i) => put(m, [0, 3, 6].map((k): V3 => [front.pos[i * 9 + k], front.pos[i * 9 + k + 1], front.pos[i * 9 + k + 2]]), i, front.rooms[i]));
}

/** drawn joints of smooth ashlar, left out at openings */
export function joints(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, h: number, z: number, wins: Win[] = [], t = 0.035) {
  const n = Math.round((y1 - y0) / h);
  for (let i = 1; i < n; i++) {
    const y = y0 + (i * (y1 - y0)) / n;
    let x = x0;
    for (const o of wins.filter((w) => w.lo - 0.2 < y && w.hi + 0.25 > y).sort((a, b) => a.x - b.x)) {
      p.flat(m, x, o.x - o.w / 2 - 0.2, y - t / 2, y + t / 2, z + 0.012);
      x = Math.max(x, o.x + o.w / 2 + 0.2);
    }
    p.flat(m, x, x1, y - t / 2, y + t / 2, z + 0.012);
  }
}

/** corner stones, long and short in turn; s = 1 runs to the right of x, -1 to the left */
export function quoins(p: Part, m: Mat, x: number, s: 1 | -1, y0: number, y1: number, z: number, long = 0.95, short = 0.6, h = 0.5, d = 0.08) {
  const n = Math.round((y1 - y0) / h);
  for (let i = 0; i < n; i++) {
    const w = i % 2 ? short : long;
    const y = y0 + (i * (y1 - y0)) / n;
    p.box(m, Math.min(x, x + s * w), Math.max(x, x + s * w), y + 0.03, y + (y1 - y0) / n - 0.03, z, z + d);
  }
}

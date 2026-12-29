import type { Pt2 } from '../../../types';
import type { Mat, Part, V3 } from '../../heroes/iconicKit';
import { leaf, rosette } from '../../heroes/ringOrnament';

/**
 * Members that repeat by the hundred on this building, drawn with few triangles and soft shading:
 * balusters, columns, capitals, garlands, archivolts. The kit's own are meant for a single gate or bay.
 */

/** half-turned body: only the side towards +z, `arc` radians wide */
export function turned(p: Part, m: Mat, line: Pt2[], x: number, z: number, seg: number, arc = Math.PI): void {
  const at = (i: number, k: number): V3 => { const a = -arc / 2 + (arc * k) / seg; return [x + Math.sin(a) * line[i][0], line[i][1], z + Math.cos(a) * line[i][0]]; };
  p.curve(() => { for (let i = 0; i + 1 < line.length; i++) for (let k = 0; k < seg; k++) {
    if (line[i][0] > 1e-4) p.tri(m, at(i, k), at(i, k + 1), at(i + 1, k + 1));
    if (line[i + 1][0] > 1e-4) p.tri(m, at(i, k), at(i + 1, k + 1), at(i + 1, k));
  } });
}

/** baluster; its back is one flat strip */
export function vase(p: Part, m: Mat, x: number, z: number, y0: number, y1: number, r: number, seg = 3): void {
  const h = y1 - y0;
  p.detail(0.16, () => {
    turned(p, m, [[r * 0.8, y0], [r * 0.62, y0 + h * 0.1], [r, y0 + h * 0.36], [r * 0.44, y0 + h * 0.84], [r * 0.78, y1]], x, z, seg, Math.PI * 1.15);
    p.quad(m, [x + r * 0.7, y0, z], [x - r * 0.7, y0, z], [x - r * 0.7, y1, z], [x + r * 0.7, y1, z], 0.8);
  });
}

/** round disc with a raised rim and a boss: the eye side of a volute */
export function eye(p: Part, m: Mat, x: number, y: number, z: number, r: number, d: number, seg = 10): void {
  const at = (k: number, q: number, h: number): V3 => { const a = (k / seg) * Math.PI * 2; return [x + Math.cos(a) * r * q, y + Math.sin(a) * r * q, z + h]; };
  for (let k = 0; k < seg; k++) {
    p.quad(m, at(k, 1, 0), at(k + 1, 1, 0), at(k + 1, 1, d), at(k, 1, d));
    p.quad(m, at(k, 1, d), at(k + 1, 1, d), at(k + 1, 0.72, d), at(k, 0.72, d));
    p.quad(m, at(k, 0.72, d), at(k + 1, 0.72, d), at(k + 1, 0.55, d * 0.72), at(k, 0.55, d * 0.72), 0.8);
    p.tri(m, at(k, 0.55, d * 0.72), at(k + 1, 0.55, d * 0.72), [x, y, z + d * 1.25], 0.95);
  }
}

/** smooth Ionic column, seen from outside only */
export function ionicColumn(p: Part, m: Mat, x: number, z: number, y0: number, y1: number, r: number, free = false): void {
  const H = y1 - y0;
  const [seg, arc, b] = free ? [r < 0.2 ? 8 : 14, Math.PI * 2, r * 1.32] : [8, Math.PI * 1.1, r];
  p.box(m, x - r * 1.36, x + r * 1.36, y0, y0 + r * 0.36, z - r * 1.3, z + r * 1.36, free);
  turned(p, m, [[r * 1.34, y0 + r * 0.36], [r * 1.34, y0 + r * 0.6], [r * 1.08, y0 + r * 0.72], [r * 1.18, y0 + r * 0.9], [r, y0 + r * 1.14], [r * 0.985, y0 + H * 0.4], [r * 0.86, y1 - r * 1.3], [r * 0.95, y1 - r * 1.22], [r * 0.86, y1 - r * 1.1], [r * 1.12, y1 - r * 0.66]], x, z, seg, arc);
  // cushion with its two scrolls, eggs between them, slab
  p.box(m, x - r * 0.95, x + r * 0.95, y1 - r * 0.66, y1 - r * 0.3, z - r, z + r * 0.98, free);
  for (const s of [-1, 1]) eye(p, m, x + s * r * 1.02, y1 - r * 0.72, z + r * 0.5, r * 0.44, r * 0.62, 9);
  for (const s of [-1, 1]) p.quad(m, [x + s * r * 1.44, y1 - r * 0.72, s > 0 ? z + r * 0.55 : z - r * 0.6], [x + s * r * 1.44, y1 - r * 0.72, s > 0 ? z - r * 0.6 : z + r * 0.55], [x + s * r * 1.3, y1 - r * 0.3, s > 0 ? z - r * 0.6 : z + r * 0.55], [x + s * r * 1.3, y1 - r * 0.3, s > 0 ? z + r * 0.55 : z - r * 0.6]);
  for (let k = -1; k < 2; k++) boss(p, m, x + k * r * 0.4, y1 - r * 0.78, z + r * (1.02 - 0.08 * Math.abs(k)), r * 0.17, r * 0.2, r * 0.16);
  p.box(m, x - r * 1.22, x + r * 1.22, y1 - r * 0.3, y1 - r * 0.2, z - b, z + r * 1.2, free);
  p.box(m, x - r * 1.32, x + r * 1.32, y1 - r * 0.2, y1, z - b, z + r * 1.32, free);
  // the scrolls run through to the back
  if (free) for (const s of [-1, 1]) turnedAcross(p, m, x + s * r * 1.02, y1 - r * 0.72, z - r * 1.1, z + r * 0.5, r * 0.42);
}

/** roll lying from z0 to z1 */
function turnedAcross(p: Part, m: Mat, x: number, y: number, z0: number, z1: number, r: number): void {
  p.curve(() => { for (let k = 0; k < 8; k++) {
    const [a, b] = [(k / 8) * Math.PI * 2, ((k + 1) / 8) * Math.PI * 2];
    const at = (t: number, z: number): V3 => [x + Math.cos(t) * r, y + Math.sin(t) * r, z];
    p.quad(m, at(a, z0), at(b, z0), at(b, z1), at(a, z1));
    p.tri(m, at(b, z0), at(a, z0), [x, y, z0]);
  } });
}

/** flat pyramid of six faces: egg, bead or fruit */
export function boss(p: Part, m: Mat, x: number, y: number, z: number, rx: number, ry: number, d: number, seg = 6): void {
  p.curve(() => { for (let k = 0; k < seg; k++) {
    const [a, b] = [(k / seg) * Math.PI * 2, ((k + 1) / seg) * Math.PI * 2];
    p.tri(m, [x + Math.cos(a) * rx, y + Math.sin(a) * ry, z], [x + Math.cos(b) * rx, y + Math.sin(b) * ry, z], [x, y, z + d]);
  } });
}

/** thick garland of leaves and fruit hanging from two bosses, ribbons at its ends */
export function garland(p: Part, m: Mat, x0: number, x1: number, y: number, z: number, sag: number, r: number, seg = 9): void {
  const at = (i: number, k: number): V3 => {
    const t = i / seg;
    const w = Math.sin(Math.PI * t);
    const g = r * (0.5 + 0.62 * w + (i % 2 ? 0.16 : -0.1));
    const [x, c] = [x0 + (x1 - x0) * t, y - sag * 4 * t * (1 - t)];
    return [x, c + [g, g * 0.55, -g * 0.55, -g][k], z + [0, g, g * 0.95, 0][k]];
  };
  for (let i = 0; i < seg; i++) for (let k = 0; k < 3; k++) p.quad(m, at(i, k + 1), at(i + 1, k + 1), at(i + 1, k), at(i, k), 0.94 + 0.1 * ((i + k) % 2));
  for (const x of [x0, x1]) {
    boss(p, m, x, y, z, r * 1.05, r * 1.05, r * 0.9);
    const s = x === x0 ? 1 : -1;
    p.tri(m, [x - r * 0.5 * s, y - r * 0.6, z + 0.02], [x + r * 0.2, y - sag * 0.95, z + 0.02], [x + r * 0.5 * s, y - r * 0.6, z + 0.03]);
    p.tri(m, [x + r * 0.5 * s, y - r * 0.6, z + 0.03], [x + r * 0.2, y - sag * 0.95, z + 0.02], [x - r * 0.5 * s, y - r * 0.6, z + 0.02]);
  }
}

/** moulded band round an arch: profile [radius, height] from the opening outwards, swept as one piece */
export function band(p: Part, m: Mat, x: number, y: number, line: Pt2[], a0 = 0, a1 = Math.PI, seg = 12, z = 0): void {
  const at = (i: number, k: number): V3 => { const a = a0 + ((a1 - a0) * k) / seg; return [x + Math.cos(a) * line[i][0], y + Math.sin(a) * line[i][0], z + line[i][1]]; };
  for (let i = 0; i + 1 < line.length; i++) p.curve(() => { for (let k = 0; k < seg; k++) p.quad(m, at(i, k), at(i + 1, k), at(i + 1, k + 1), at(i, k + 1)); });
}
/** three stepped strips of an archivolt between r0 and r1 */
export const steps = (r0: number, r1: number): Pt2[] => { const d = r1 - r0; return [[r0, 0], [r0, 0.09], [r0 + d * 0.42, 0.1], [r0 + d * 0.46, 0.15], [r0 + d * 0.78, 0.15], [r0 + d * 0.84, 0.2], [r1, 0.2], [r1, 0]]; };

/** slim column of a window frame with a bell of leaves */
export function slimColumn(p: Part, m: Mat, x: number, z: number, y0: number, y1: number, r: number): void {
  p.box(m, x - r * 1.35, x + r * 1.35, y0, y0 + r * 0.5, z - r, z + r * 1.35);
  turned(p, m, [[r * 1.3, y0 + r * 0.5], [r * 1.3, y0 + r * 0.8], [r * 1.02, y0 + r * 1.1], [r, y0 + (y1 - y0) * 0.4], [r * 0.86, y1 - r * 2.5], [r * 1, y1 - r * 2.4], [r * 0.95, y1 - r * 2.2], [r * 1.12, y1 - r * 1.1], [r * 1.5, y1 - r * 0.5]], x, z, 6, Math.PI * 1.1);
  for (const [a, h, w] of [[-0.8, 1.2, 0.8], [0, 1.2, 0.85], [0.8, 1.2, 0.8]]) {
    const [s, c] = [Math.sin(a), Math.cos(a)];
    const q = (o: number, d: number, y: number): V3 => [x + s * r * d + c * o * r, y, z + c * r * d - s * o * r];
    const [b, t] = [y1 - r * 2.2, y1 - r * h];
    p.quad(m, q(-w / 2, 1.06, b), q(w / 2, 1.06, b), q(w / 2, 1.24, t), q(-w / 2, 1.24, t), 1.02);
    p.tri(m, q(-w / 2, 1.24, t), q(w / 2, 1.24, t), q(0, 1.62, t - r * 0.1), 1.04);
  }
  p.box(m, x - r * 1.5, x + r * 1.5, y1 - r * 0.5, y1, z - r, z + r * 1.5);
}

/** Corinthian pilaster: two rows of leaves, corner scrolls, a rose on the slab */
export function leafPilaster(p: Part, m: Mat, x: number, w: number, y0: number, y1: number, d: number, k = w * 1.08): void {
  p.run([[x - w / 2, 0], [x + w / 2, 0]], [[d + 0.1, y0], [d + 0.1, y0 + 0.14], [d + 0.12, y0 + 0.2], [d + 0.03, y0 + 0.27], [d + 0.06, y0 + 0.34], [d, y0 + 0.4]], m);
  p.box(m, x - w / 2, x + w / 2, y0 + 0.36, y1 - k, 0, d);
  const c = y1 - k;
  p.box(m, x - w / 2 - 0.03, x + w / 2 + 0.03, c, c + k * 0.06, 0, d + 0.04);
  p.quad(m, [x - w / 2, c + k * 0.06, d], [x + w / 2, c + k * 0.06, d], [x + w * 0.55, c + k * 0.88, d + 0.05], [x - w * 0.55, c + k * 0.88, d + 0.05], 0.86);
  for (const s of [-1, 1]) p.quad(m, [x + s * w * 0.5, c, s > 0 ? d : 0], [x + s * w * 0.5, c, s > 0 ? 0 : d], [x + s * w * 0.55, c + k * 0.88, s > 0 ? 0 : d], [x + s * w * 0.55, c + k * 0.88, s > 0 ? d : 0]);
  for (const s of [-1, 0, 1]) leaf(p, m, [x + s * w * 0.33, c + k * 0.06], [x + s * w * 0.36, c + k * 0.44], w * 0.34, d + 0.01, 0.08);
  for (const s of [-1, 1]) {
    leaf(p, m, [x + s * w * 0.17, c + k * 0.2], [x + s * w * 0.19, c + k * 0.7], w * 0.34, d + 0.02, 0.1);
    eye(p, m, x + s * w * 0.5, c + k * 0.76, d - 0.02, w * 0.13, 0.13, 7);
  }
  p.box(m, x - w * 0.62, x + w * 0.62, y1 - k * 0.12, y1, 0, d + 0.12);
  rosette(p, m, x, y1 - k * 0.1, d + 0.1, w * 0.12);
}

/** fluted half dome of a niche */
export function conch(p: Part, m: Mat, x: number, y: number, r: number, n = 9): void {
  const at = (i: number, t: number, k = 1): V3 => { const a = Math.PI - (Math.PI * i) / (2 * n); return [x + Math.cos(a) * r * t * k, y + Math.sin(a) * r * t * k, -Math.sqrt(Math.max(0, 1 - t * t)) * r]; };
  for (let i = 0; i < 2 * n; i++) for (const [a, b] of [[0.12, 0.62], [0.62, 1]]) {
    const [u, v] = [i % 2 ? 0.93 : 1, i % 2 ? 1 : 0.93];
    p.quad(m, at(i, a), at(i + 1, a), at(i + 1, b, v), at(i, b, u), i % 2 ? 0.72 : 0.9);
  }
  boss(p, m, x, y + r * 0.02, -r * 0.98, r * 0.18, r * 0.18, 0.1);
}

/** flat strip lying on a sloping sheet, from a to b */
export function strap(p: Part, m: Mat, a: V3, b: V3, w: number, h = 0.03): void {
  const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
  // a strip up the slope is as wide as it is level; one along the slope lies on it well enough
  const [x, z] = l > 1e-3 ? [(-(b[2] - a[2]) / l) * w * 0.5, ((b[0] - a[0]) / l) * w * 0.5] : [w * 0.5, 0];
  p.up(m, [a[0] - x, a[1] + h, a[2] - z], [a[0] + x, a[1] + h, a[2] + z], [b[0] + x, b[1] + h, b[2] + z]);
  p.up(m, [a[0] - x, a[1] + h, a[2] - z], [b[0] + x, b[1] + h, b[2] + z], [b[0] - x, b[1] + h, b[2] - z]);
}

/** bracket with the outline of a scroll: broad above, narrow below, rolled at both ends */
export function console_(p: Part, m: Mat, x: number, y0: number, y1: number, z: number, d: number, w: number): void {
  const h = y1 - y0;
  const o: Pt2[] = [[0, 0], [d * 0.3, -0.02 * h], [d * 0.46, h * 0.1], [d * 0.34, h * 0.24], [d * 0.5, h * 0.44], [d * 0.92, h * 0.62], [d, h * 0.82], [d * 0.8, h], [0, h]];
  p.curve(() => { for (let i = 0; i + 1 < o.length; i++) p.quad(m, [x - w / 2, y0 + o[i][1], z + o[i][0]], [x + w / 2, y0 + o[i][1], z + o[i][0]], [x + w / 2, y0 + o[i + 1][1], z + o[i + 1][0]], [x - w / 2, y0 + o[i + 1][1], z + o[i + 1][0]]); });
  for (const s of [-1, 1]) for (let i = 0; i + 1 < o.length; i++) {
    const [a, b]: V3[] = [[x + (s * w) / 2, y0 + o[i][1], z + o[i][0]], [x + (s * w) / 2, y0 + o[i + 1][1], z + o[i + 1][0]]];
    p.tri(m, [x + (s * w) / 2, y0 + h * 0.5, z], s < 0 ? a : b, s < 0 ? b : a, 0.93);
  }
}

/** small bearded head for keystones high over the street */
export function face(p: Part, m: Mat, x: number, y: number, z: number, h: number): void {
  const [a, b] = [h * 0.3, h * 0.5];
  const ring = (k: number, q: number, d: number): V3 => { const t = (k / 8) * Math.PI * 2; return [x + Math.cos(t) * a * q * (Math.sin(t) > 0 ? 1.12 : 0.85), y + Math.sin(t) * b * q, z + d]; };
  p.curve(() => { for (let k = 0; k < 8; k++) {
    p.quad(m, ring(k, 1, 0), ring(k + 1, 1, 0), ring(k + 1, 0.72, h * 0.2), ring(k, 0.72, h * 0.2), 0.9);
    p.tri(m, ring(k, 0.72, h * 0.2), ring(k + 1, 0.72, h * 0.2), [x, y, z + h * 0.24]);
  } });
  // nose, shaded sockets, mouth, beard
  p.tri(m, [x - h * 0.05, y - h * 0.08, z + h * 0.24], [x, y - h * 0.08, z + h * 0.36], [x, y + h * 0.12, z + h * 0.25]);
  p.tri(m, [x, y - h * 0.08, z + h * 0.36], [x + h * 0.05, y - h * 0.08, z + h * 0.24], [x, y + h * 0.12, z + h * 0.25]);
  for (const s of [-1, 1]) p.flat(m, x + s * h * 0.12 - h * 0.05, x + s * h * 0.12 + h * 0.05, y + h * 0.03, y + h * 0.08, z + h * 0.25, 0.45);
  p.flat(m, x - h * 0.08, x + h * 0.08, y - h * 0.17, y - h * 0.14, z + h * 0.25, 0.45);
}

/** painted ring or disc on a wall: no edges, so a sixth of the triangles of an arc of stone */
export function disc(p: Part, m: Mat, x: number, y: number, r0: number, r1: number, z: number, seg = 10, a0 = 0, a1 = Math.PI * 2): void {
  const at = (k: number, r: number): V3 => { const a = a0 + ((a1 - a0) * k) / seg; return [x + Math.cos(a) * r, y + Math.sin(a) * r, z]; };
  for (let k = 0; k < seg; k++) {
    p.tri(m, at(k, r0), at(k, r1), at(k + 1, r1));
    if (r0) p.tri(m, at(k, r0), at(k + 1, r1), at(k + 1, r0));
  }
}

/** free Corinthian column: a bell with two rings of leaves under corner scrolls */
export function leafColumn(p: Part, m: Mat, x: number, z: number, y0: number, y1: number, r: number): void {
  const k = r * 2.3;
  const c = y1 - k;
  p.box(m, x - r * 1.36, x + r * 1.36, y0, y0 + r * 0.36, z - r * 1.36, z + r * 1.36, true);
  turned(p, m, [[r * 1.34, y0 + r * 0.36], [r * 1.34, y0 + r * 0.6], [r * 1.08, y0 + r * 0.72], [r * 1.18, y0 + r * 0.9], [r, y0 + r * 1.14], [r * 0.985, y0 + (y1 - y0) * 0.4], [r * 0.86, c], [r * 0.96, c + r * 0.1], [r * 0.84, c + r * 0.2], [r * 0.95, c + k * 0.6], [r * 1.25, c + k * 0.86]], x, z, 12, Math.PI * 2);
  for (const [n, y, h, d, turn] of [[8, 0.08, 0.36, 0.95, 0], [8, 0.3, 0.44, 1.0, 0.5], [4, 0.52, 0.4, 1.12, 0.5]] as const) for (let i = 0; i < n; i++) {
    const a = ((i + turn) / n) * Math.PI * 2;
    const [s, o] = [Math.sin(a), Math.cos(a)];
    const w = r * (n === 4 ? 0.3 : 0.36);
    const q = (u: number, v: number, out: number): V3 => [x + s * r * out + o * u, c + k * v, z + o * r * out - s * u];
    p.curve(() => {
      p.quad(m, q(-w, y, d), q(w, y, d), q(w * 0.9, y + h * 0.7, d + 0.16), q(-w * 0.9, y + h * 0.7, d + 0.16));
      p.quad(m, q(-w * 0.9, y + h * 0.7, d + 0.16), q(w * 0.9, y + h * 0.7, d + 0.16), q(w * 0.3, y + h, d + 0.42), q(-w * 0.3, y + h, d + 0.42), 1.05);
      p.quad(m, q(-w * 0.3, y + h, d + 0.42), q(w * 0.3, y + h, d + 0.42), q(w * 0.2, y + h * 0.86, d + 0.5), q(-w * 0.2, y + h * 0.86, d + 0.5), 0.9);
    });
  }
  p.box(m, x - r * 1.36, x + r * 1.36, y1 - k * 0.13, y1, z - r * 1.36, z + r * 1.36, true);
}

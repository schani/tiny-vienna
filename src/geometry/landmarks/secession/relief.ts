import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3 } from '../../heroes/iconicKit';
import { relief, shape, stroke } from '../../heroes/ringOrnament';
import { GOLD, LEAD, SHADE, WHITE } from './plan';

/** Plaster ornament of Olbrich and Moser: sunk slots, laurel trees, owls, wreaths. All of it is drawn on a wall that looks to +z. */
export const LINE = '#8a8678';
const GILT = ['clean#dfb94e', 'clean#d3aa40', 'clean#e8c45c', 'clean#cda23a'];
const GREEN = '#23503a';
/** grooves of the trees on the side walls, washed in green */
export const MOSS = '#476459';

export const rnd = (a: number, b: number) => {
  const k = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453;
  return k - Math.floor(k);
};

export interface Hole { x0: number; x1: number; y0: number; y1: number; d: number; back?: Mat | null }
/** wall with rectangular openings anywhere, each with its reveals; `back` null leaves it open */
export function pierced(q: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, z: number, holes: Hole[] = []) {
  const hs = holes.filter((h) => h.x1 > x0 && h.x0 < x1 && h.y1 > y0 && h.y0 < y1);
  const cuts = (a: number, b: number, l: number[]) => [...new Set([a, b, ...l.filter((v) => v > a && v < b)])].sort((s, t) => s - t);
  const ys = cuts(y0, y1, hs.flatMap((h) => [h.y0, h.y1]));
  for (let j = 0; j + 1 < ys.length; j++) {
    const y = (ys[j] + ys[j + 1]) / 2;
    let x = x0;
    for (const h of hs.filter((o) => o.y0 < y && o.y1 > y).sort((s, t) => s.x0 - t.x0)) {
      q.flat(m, x, h.x0, ys[j], ys[j + 1], z);
      x = Math.max(x, h.x1);
    }
    q.flat(m, x, x1, ys[j], ys[j + 1], z);
  }
  for (const h of hs) {
    const [a, b, c, d, e] = [h.x0, h.x1, Math.max(h.y0, y0), h.y1, z - h.d];
    q.quad(m, [a, c, z], [a, c, e], [a, d, e], [a, d, z], 0.86);
    q.quad(m, [b, c, e], [b, c, z], [b, d, z], [b, d, e], 0.86);
    q.quad(m, [a, d, e], [b, d, e], [b, d, z], [a, d, z], 0.7);
    if (h.y0 > y0) q.quad(m, [a, c, z], [b, c, z], [b, c, e], [a, c, e]);
    if (h.back !== null) q.flat(h.back ?? m, a, b, c, d, e, h.back ? 1 : 0.94);
  }
}
/** n sunk lines one over the other */
export const lines = (x0: number, x1: number, y0: number, y1: number, n = 3, d = 0.05): Hole[] =>
  Array.from({ length: n }, (_, i) => ({ x0, x1, y0: y0 + ((y1 - y0) * i) / (n - 0.4), y1: y0 + ((y1 - y0) * (i + 0.6)) / (n - 0.4), d }));

/** the part turned into its mirror image across x = 0 */
export function mirrored(p: Part): Part {
  const q = new Part();
  q.add(p, 0, 0, 0);
  for (let i = 0; i < q.pos.length; i += 9) {
    const [a, b, c] = [0, 3, 6].map((k) => [-q.pos[i + k], q.pos[i + k + 1], q.pos[i + k + 2]]);
    [...a, ...c, ...b].forEach((v, k) => (q.pos[i + k] = v));
  }
  q.rooms.forEach((r, i) => r && (q.rooms[i] = [r[0], r[1], r[4], r[5], r[2], r[3]]));
  return q;
}
/** every corner of a flat drawing put somewhere else */
export function moved(p: Part, to: (v: V3) => V3): Part {
  for (let i = 0; i < p.pos.length; i += 3) to([p.pos[i], p.pos[i + 1], p.pos[i + 2]]).forEach((v, k) => (p.pos[i + k] = v));
  return p;
}
/** raised letters set to an exact width */
export function letters(q: Part, m: Mat, s: string, x: number, y: number, h: number, z: number, d: number, w: number) {
  const t = new Part();
  t.text(m, s, 0, 0, h, 0, d, 7);
  let r = 0;
  for (let i = 0; i < t.pos.length; i += 3) r = Math.max(r, Math.abs(t.pos[i]));
  q.add(moved(t, ([a, b, c]) => [(a / r) * (w / 2), b, c]), x, y, z);
}

/** crown of a laurel tree: tufts of broad leaves, cut off straight at the edges of a rectangle, every leaf with its dark groove */
export function crown(q: Part, x0: number, x1: number, y0: number, y1: number, z: number, gold = false) {
  const g = 0.4;
  const [nx, ny] = [Math.max(1, Math.round((x1 - x0) / g)), Math.max(1, Math.round((y1 - y0) / g))];
  const keep = ([x, y]: Pt2): Pt2 => [Math.max(x0, Math.min(x1, x)), Math.max(y0, Math.min(y1, y))];
  q.flat(gold ? 'clean#c09a3c' : 'clean#e6e3d9', x0, x1, y0, y1, z + 0.004);
  q.detail(0.09, () => {
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        const s = i * 7.3 + j * 13.1 + x0 * 3.7 + y0;
        const cx = x0 + ((i + 0.5 + (rnd(s, 1) - 0.5) * 0.5 + (j % 2 ? 0.25 : -0.25)) * (x1 - x0)) / nx;
        const cy = y0 + ((j + 0.5 + (rnd(s, 2) - 0.5) * 0.5) * (y1 - y0)) / ny;
        const turn = rnd(s, 3) * 6;
        for (let k = 0; k < 7; k++) {
          const a = turn + ((k + (rnd(s, k + 4) - 0.5) * 0.5) * 2 * Math.PI) / 7;
          const [c, n, l, w] = [Math.cos(a), Math.sin(a), 0.25 + 0.1 * rnd(s, k + 20), 0.066 + 0.014 * rnd(s, k + 30)];
          const at = (t: number, u: number, e: number): Pt2 => keep([cx + c * (0.025 + l * t) - n * u * (w + e), cy + n * (0.025 + l * t) + c * u * (w + e)]);
          const rim = (e: number): Pt2[] => [at(-e * 3, 0, 0), at(0.28, -0.8, e), at(0.66, -0.85, e), at(1 + e * 5, 0, 0), at(0.66, 0.85, e), at(0.28, 0.8, e)];
          const h = z + 0.008 + 0.006 * ((i + 2 * j) % 5) + 0.002 * (k % 3);
          const o = rim(gold ? 0.012 : 0.0105);
          for (let t = 1; t < 5; t++) q.tri(gold ? 'clean#efece0' : MOSS, [...o[0], h], [...o[t], h], [...o[t + 1], h]);
          const f = rim(0);
          const mid: V3 = [...at(0.5, 0, 0), h + 0.016];
          f.forEach((b, t) => q.tri(gold ? GILT[(k + i) % 4] : WHITE, [...b, h + 0.003], [...f[(t + 1) % 6], h + 0.003], mid));
        }
      }
  });
}
/** single tuft at a twig's end */
export function tuft(q: Part, m: Mat, x: number, y: number, z: number, r: number, n = 6, turn = 0.3) {
  for (let k = 0; k < n; k++) {
    const a = turn + (k * 2 * Math.PI) / n;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const at = (t: number, u: number, d: number): V3 => [x + c * r * t - s * r * u, y + s * r * t + c * r * u, z + d];
    const rim = [at(0.08, 0, 0.004), at(0.5, -0.2, 0.004), at(1, 0, 0.004), at(0.5, 0.2, 0.004)];
    rim.forEach((b, i) => q.tri(m, b, rim[(i + 1) % 4], at(0.5, 0, 0.022)));
  }
}

/** stems of a tree as grooved outlines; u 0..1 across, v 0..1 from the crown down */
export const SLIM: Pt2[][] = [
  [[0.02, 0], [0.02, 0.08], [0.17, 0.16], [0.14, 0.3], [0.07, 0.48], [0.07, 0.65], [0.17, 0.81], [0.25, 0.92], [0.17, 1]],
  [[0.11, 0], [0.17, 0.09], [0.33, 0.14], [0.32, 0.28], [0.28, 0.46], [0.36, 0.6], [0.55, 0.74], [0.59, 0.87], [0.39, 1]],
  [[0.53, 0.17], [0.59, 0.3], [0.42, 0.4], [0.33, 0.32], [0.36, 0.17]],
  [[0.8, 0.18], [0.8, 0.24], [0.71, 0.32], [0.75, 0.46], [0.66, 0.61], [0.61, 0.71]],
  [[0.69, 0.3], [0.66, 0.25], [0.75, 0.23]],
  [[0.98, 0], [0.94, 0.1], [0.9, 0.17], [0.88, 0.32], [0.8, 0.54], [0.79, 0.67], [0.72, 0.82], [0.61, 0.92], [0.59, 1]],
  [[0.22, 0], [0.28, 0.09], [0.53, 0.17]], [[0.33, 0], [0.39, 0.1], [0.47, 0.15]], [[0.53, 0], [0.5, 0.08], [0.59, 0.14]],
  [[0.64, 0], [0.63, 0.1], [0.44, 0.17]], [[0.8, 0], [0.79, 0.06], [0.9, 0.15]], [[0.2, 0.15], [0.52, 0.18], [0.88, 0.16]],
];
export const BROAD: Pt2[][] = [
  [[0.28, 0], [0.25, 0.14], [0.23, 0.29], [0.23, 0.48], [0.25, 0.68], [0.29, 0.88], [0.31, 1]],
  [[0.24, 0.05], [0.28, 0.19], [0.42, 0.3], [0.44, 0.38], [0.41, 0.58], [0.4, 0.81], [0.39, 1]],
  [[0.4, 0.1], [0.45, 0.16], [0.46, 0.3]], [[0.47, 0], [0.45, 0.19], [0.47, 0.31], [0.44, 0.51], [0.41, 0.73]],
  [[0.6, 0], [0.62, 0.19], [0.58, 0.31], [0.54, 0.53], [0.47, 0.73], [0.44, 1]],
  [[0.68, 0], [0.69, 0.11], [0.61, 0.2]], [[0.34, 1], [0.32, 0.86], [0.35, 0.71], [0.33, 0.71], [0.29, 0.83]],
  [[0.46, 1], [0.6, 0.92], [0.64, 0.84], [0.59, 0.77], [0.55, 0.78], [0.56, 0.84], [0.6, 0.86]],
];
export function stems(q: Part, set: Pt2[][], x0: number, x1: number, y0: number, y1: number, z: number, m = MOSS, w = 0.03) {
  q.detail(0.05, () => set.forEach((l) => {
    const pts = l.map(([u, v]): Pt2 => [x0 + (x1 - x0) * u, y1 - (y1 - y0) * v]);
    stroke(q, m, pts, w, z + 0.006, 3);
    // the lit lower lip of the groove
    stroke(q, 'clean#fdfcf8', pts.map(([a, b]): Pt2 => [a + w * 0.5, b - w * 0.4]), w * 0.55, z + 0.004, 3);
  }));
}

/** rows of teeth of the sheet edge on a cornice */
export function teeth(q: Part, x0: number, x1: number, y: number, z: number) {
  const n = Math.round((x1 - x0) / 0.115);
  const s = (x1 - x0) / n;
  q.box(LEAD, x0, x1, y - 0.03, y + 0.02, z - 0.06, z);
  q.detail(0.08, () => {
    for (let i = 0; i < n; i++) {
      const a = x0 + i * s;
      const o: Pt2[] = [[a + s * 0.08, y - 0.03], [a + s * 0.24, y - 0.085], [a + s * 0.5, y - 0.1], [a + s * 0.76, y - 0.085], [a + s * 0.92, y - 0.03]];
      for (let k = 1; k < 4; k++) q.tri(LEAD, [...o[0], z], [...o[k], z], [...o[k + 1], z]);
    }
  });
}
/** gilt studs over white drops with a green edge, along the top of the aisles */
export function studs(q: Part, x0: number, x1: number, y: number, z: number) {
  const n = Math.max(1, Math.round((x1 - x0) / 0.37));
  for (let i = 0; i < n; i++) {
    const x = x0 + ((i + 0.5) * (x1 - x0)) / n;
    const ring = (r: number, k: number): Pt2[] => Array.from({ length: k }, (_, j) => [x + Math.cos((2 * Math.PI * j) / k) * r, y + Math.sin((2 * Math.PI * j) / k) * r]);
    q.detail(0.1, () => {
      q.prism(GREEN, ring(0.05, 10), z, z + 0.006);
      q.flat(GREEN, x - 0.045, x + 0.045, y - 0.1, y, z + 0.005);
      q.prism('#f4f3ec', [[x - 0.034, y - 0.09], [x + 0.034, y - 0.09], [x + 0.026, y], [x - 0.026, y]], z, z + 0.035);
      q.prism(GOLD, ring(0.028, 10), z, z + 0.055);
    });
  }
}
/** rings in a sunk field, four of them to a panel */
export const ringField = (x0: number, x1: number, y0: number, y1: number): Hole => ({ x0, x1, y0, y1, d: 0.07 });
export function rings(q: Part, x0: number, x1: number, y0: number, y1: number, z: number) {
  const [n, r, y] = [Math.round((x1 - x0) / (y1 - y0) / 1.15), (y1 - y0) * 0.46, (y0 + y1) / 2];
  for (const s of [-1, 1]) q.box(WHITE, x0, x1, y + s * r * 0.62 - 0.012, y + s * r * 0.62 + 0.012, z - 0.07, z - 0.03);
  q.box(WHITE, x0, x1, y - r * 0.2, y + r * 0.2, z - 0.07, z - 0.035);
  for (let i = 0; i < n; i++) q.arc(WHITE, x0 + ((i + 0.5) * (x1 - x0)) / n, y, r * 0.72, r, z - 0.06, z + 0.012, 0, Math.PI * 2, 16);
}

/** laurel wreath painted in green on the wall, open at two places */
export function greenWreath(q: Part, x: number, y: number, z: number, r: number, s: 1 | -1 = 1) {
  q.detail(0.06, () => {
    for (const [a, b] of [[1.0, 3.05], [-1.35, 0.72]]) {
      const n = 14;
      const at = (t: number, k = 1): Pt2 => [x + s * Math.cos(t) * r * k, y + Math.sin(t) * r * k];
      stroke(q, GREEN, Array.from({ length: n + 1 }, (_, i) => at(a + ((b - a) * i) / n)), 0.022, z + 0.004, 1);
      for (let i = 1; i <= 9; i++) {
        const t = a + ((b - a) * i) / 9.3;
        const [c, e] = [at(t), at(t + 0.24, i % 2 ? 1.2 : 0.83)];
        const [dx, dy] = [(e[0] - c[0]) * 0.5, (e[1] - c[1]) * 0.5];
        const bend = (k: number, w: number): Pt2 => [c[0] + dx * k - dy * w, c[1] + dy * k + dx * w];
        shape(q, GREEN, [bend(1.45, -0.3), e, bend(1.45, 0.3), bend(1, 0.42), bend(0.5, 0.3), bend(0.16, 0.06), bend(0.16, -0.06), bend(0.5, -0.3), bend(1, -0.42)], z + 0.005);
      }
    }
  });
}

/** Moser's three horned owls side by side, 1.3 m wide and 0.87 m high, the outer two looking past the one in the middle */
export function owls(q: Part, x: number, y: number, z: number, w = 1.3, h = 0.87) {
  const px = w / 848;
  const dome = (d: number) => Math.sqrt(Math.max(0, d));
  const height = (u: number, v: number) => {
    const [X, Y] = [446 + u * 424, 982 - v * 283];
    let top = 0.03;
    for (const [c, r, y0, a] of [[152, 122, 742, 1], [444, 128, 852, 0], [748, 122, 742, -1]]) {
      const e = 1 - Math.abs((X - c) / r) ** 3;
      if (e > 0 && Y > y0) top = Math.max(top, 0.16 * dome(e) * Math.min(1, 0.45 + (Y - y0) / 90) * (Y > 1180 ? 0.92 : 1));
      const [hx, hy] = [c + a * 74, a ? 775 : 828];
      const k = 1 - Math.abs((X - hx) / 100) ** 2.6 - Math.abs((Y - hy) / 78) ** 2.6;
      if (k > 0) top = Math.max(top, 0.13 + 0.12 * dome(k));
    }
    return top;
  };
  q.curve(() => relief(q, WHITE, x, y + h / 2, z, w, h, 44, 30, height));
  q.detail(0.07, () => {
    const at = (X: number, Y: number): Pt2 => [x + (X - 446) * px, y + (1265 - Y) * px];
    // disc of an eye with its rays, pupil, horn over it, beak between the two
    for (const [cx, cy, sx, side] of [[192, 780, 0.9, -1], [284, 790, 0.42, 1], [400, 835, 0.75, -1], [498, 832, 0.82, 1], [608, 792, 0.42, -1], [694, 785, 0.95, 1]]) {
      const [a, b] = at(cx, cy);
      const eye = new Part();
      eye.arc(SHADE, 0, 0, 0.052, 0.066, -0.04, 0.02, 0, Math.PI * 2, 14);
      eye.arc('#d3cfc0', 0, 0, 0, 0.053, -0.04, 0.004, 0, Math.PI * 2, 12);
      for (let i = 0; i < 7; i++) eye.prism(LINE, [[0.022, -0.003], [0.05, -0.004], [0.05, 0.004]].map(([r, t]): Pt2 => { const g = i * 0.5 - 1.5 + (side > 0 ? 0 : Math.PI); return [Math.cos(g) * r - Math.sin(g) * t, Math.sin(g) * r + Math.cos(g) * t]; }), 0, 0.007);
      eye.ball(WHITE, [0, 0.012, 0.01], [0.018, 0.022, 0.02], 8);
      q.add(moved(eye, ([p, r, s]) => [p * sx, r, s]), a, b, z + 0.235);
    }
    for (const [X, Y, s] of [[135, 712, -1], [322, 720, 1], [350, 765, -1], [546, 768, 1], [582, 730, -1], [772, 712, 1]]) {
      const [a, b] = at(X, Y);
      q.limb(WHITE, [a - s * 0.05, b - 0.03, z + 0.2], [a + s * 0.02, b + 0.03, z + 0.16], 0.03, 0.004, 5);
    }
    for (const [X, Y] of [[446, 868], [262, 822], [640, 822]]) { const [a, b] = at(X, Y); q.limb(WHITE, [a, b + 0.03, z + 0.22], [a, b - 0.035, z + 0.24], 0.018, 0.003, 5); }
    // slits of the feathers and the honeycomb on the wings
    for (const [X, l] of [[64, 120], [100, 145], [150, 90], [316, 160], [352, 140], [532, 140], [578, 145], [738, 100], [780, 145], [826, 105]]) {
      const [a, b] = at(X, 1200);
      const d = 0.16 * dome(1 - Math.min(...[152, 444, 748].map((c) => Math.abs((X - c) / 126))) ** 3) + 0.012;
      stroke(q, '#5f5c52', [[a, b], [a + 0.004, b + l * px * 0.5], [a - 0.006, b + l * px]], 0.014, z + d, 2);
    }
    for (const [X, s] of [[70, 1], [820, -1]]) for (let i = 0; i < 5; i++) {
      const [a, b] = at(X + s * [0, 24, -14, 12, -6][i], [925, 960, 975, 1000, 1025][i]);
      q.arc(LINE, a, b, 0.012, 0.018, z + 0.1, z + 0.155, 0, Math.PI * 2, 6);
    }
  });
}

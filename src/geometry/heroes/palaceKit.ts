import type { Pt2 } from '../../types';
import { area, JOINT, Part, sides, type Mat, type V3, type Win } from './iconicKit';

/** Parts shared by the palaces of landmarksInner.ts. */

const hash = (a: number, b: number) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };

/** outline of a scroll bracket [out, up] for depth and height 1, foot to top */
const BRACKET: Pt2[] = [[0, 0], [0.2, 0.01], [0.36, 0.06], [0.46, 0.14], [0.48, 0.24], [0.42, 0.34], [0.36, 0.43], [0.4, 0.55], [0.55, 0.65], [0.76, 0.72], [0.93, 0.79], [1, 0.87], [1, 1], [0, 1]];
/** scroll bracket under a cornice or balcony, y0 to y1, standing out by d at the top */
export function scroll(p: Part, m: Mat, x: number, y0: number, y1: number, z: number, d: number, w = 0.34) {
  const h = y1 - y0;
  const o = BRACKET.map(([u, v]): Pt2 => [z + u * d, y0 + v * h]);
  p.detail(w < 0.17 ? w : 0, () => {
    p.curve(() => {
      for (let i = 0; i + 2 < o.length; i++) p.quad(m, [x - w / 2, o[i][1], o[i][0]], [x + w / 2, o[i][1], o[i][0]], [x + w / 2, o[i + 1][1], o[i + 1][0]], [x - w / 2, o[i + 1][1], o[i + 1][0]]);
    });
    for (const s of [-1, 1]) for (let i = 0; i + 2 < o.length; i++) {
      const [a, b] = [o[i], o[i + 1]].map(([u, y]): V3 => [x + (s * w) / 2, y, u]);
      const c: V3 = [x + (s * w) / 2, y0 + h * 0.97, z];
      p.tri(m, c, s < 0 ? a : b, s < 0 ? b : a, 0.92);
    }
  });
  if (w < 0.2) return;
  // leaf down the front between raised edges, eyes of the two volutes
  for (const s of [-1, 1]) p.detail(w * 0.14, () => p.curve(() => {
    for (let i = 3; i + 3 < o.length; i++) p.quad(m, [x + s * w * 0.42 - w * 0.07, o[i][1], o[i][0] + 0.02], [x + s * w * 0.42 + w * 0.07, o[i][1], o[i][0] + 0.02], [x + s * w * 0.42 + w * 0.07, o[i + 1][1], o[i + 1][0] + 0.02], [x + s * w * 0.42 - w * 0.07, o[i + 1][1], o[i + 1][0] + 0.02], 1.05);
  }));
  leaf(p, m, x, y0 + h * 0.68, z + d * 0.62, w * 0.6, h * 0.24, d * 0.42);
}

/** acanthus leaf rising from (x, y, z), bowing out by `out` and curling over at its tip; `turn` faces it round the axis (cx, cz) */
export function leaf(p: Part, m: Mat, x: number, y: number, z: number, w: number, h: number, out: number, turn = 0, cx = x, cz = z) {
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  const at = (u: number, v: number, d: number): V3 => {
    const [a, b] = [x + u - cx, z + d - cz];
    return [cx + a * c + b * s, y + v, cz - a * s + b * c];
  };
  // width, height, depth and hollow at the edge, along the rib
  const rows = [[0.32, 0, 0.02, 0.03], [0.46, 0.35, 0.1, 0.05], [0.5, 0.68, 0.3, 0.07], [0.42, 0.93, 0.72, 0.06], [0.2, 0.97, 1.02, 0.02], [0.08, 0.84, 1.08, 0]].map(([a, v, d, e]): [V3, V3, V3] => [at(-a * w, v * h - e * h, d * out - w * e * 2), at(0, v * h, d * out + 0.004), at(a * w, v * h - e * h, d * out - w * e * 2)]);
  p.detail(Math.min(0.16, w), () => p.curve(() => {
    for (let i = 0; i + 1 < rows.length; i++) for (const k of [0, 1]) p.quad(m, rows[i][k], rows[i][k + 1], rows[i + 1][k + 1], rows[i + 1][k], i > 2 ? 1.08 : 0.92 + i * 0.05);
  }));
}

/** spiral band of a volute round (x, y), rolled inwards from the top; s = 1 opens to the right */
export function volute(p: Part, m: Mat, x: number, y: number, z: number, r: number, s: 1 | -1, d = r * 0.3, turns = 1.9) {
  const n = Math.max(12, Math.round(sides(r) * turns * 0.8));
  const at = (i: number, k: number): Pt2 => {
    const t = i / n;
    const a = Math.PI / 2 - s * t * turns * 2 * Math.PI;
    const q = r * Math.pow(1 - t * 0.86, 1.15) * k;
    return [x + Math.cos(a) * q, y + Math.sin(a) * q];
  };
  p.arc(m, x, y, 0, r * 0.98, z, z + d * 0.45, 0, Math.PI * 2);
  p.detail(r * 0.3 < 0.17 ? r * 0.3 : 0, () => {
    p.curve(() => {
      for (let i = 0; i < n; i++) {
        const [a, b, c, e] = [at(i, 1), at(i + 1, 1), at(i + 1, 0.76), at(i, 0.76)];
        const f: V3[] = [[...a, z + d], [...b, z + d], [...c, z + d], [...e, z + d]];
        if (s > 0) p.quad(m, f[0], f[3], f[2], f[1]);
        else p.quad(m, f[0], f[1], f[2], f[3]);
      }
    });
    p.curve(() => {
      for (let i = 0; i < n; i++) {
        const [a, b] = [at(i, 1), at(i + 1, 1)];
        if (s > 0) p.quad(m, [...a, z + d], [...b, z + d], [...b, z + d * 0.4], [...a, z + d * 0.4], 0.94);
        else p.quad(m, [...a, z + d * 0.4], [...b, z + d * 0.4], [...b, z + d], [...a, z + d], 0.94);
      }
    });
  });
  p.ball(m, [x, y, z + d * 0.7], [r * 0.2, r * 0.2, d * 0.55], 6);
}

/** clipped or loose shrub: an uneven crown with leaves standing out of it */
export function shrub(p: Part, m: Mat, c: V3, r: V3 | number) {
  const [a, b, d] = typeof r === 'number' ? [r, r, r] : r;
  const [n, rows] = [12, 7];
  const rnd = (i: number, j: number) => { const v = Math.sin(i * 12.9898 + j * 78.233 + c[0] * 3.1 + c[2] * 1.7) * 43758.5453; return v - Math.floor(v); };
  const at = (i: number, j: number, k = 1): V3 => {
    const [u, v] = [((i % n) / n) * Math.PI * 2 + (j % 2) * 0.26, (j / rows) * Math.PI];
    const q = k * (j === 0 || j === rows ? 0.95 : 0.84 + 0.24 * rnd(i % n, j));
    return [c[0] + Math.sin(v) * Math.sin(u) * a * q, c[1] - Math.cos(v) * b * q, c[2] + Math.sin(v) * Math.cos(u) * d * q];
  };
  for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) p.quad(m, at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), 0.68 + 0.1 * j * (6 / rows) * 0.6 + 0.16 * rnd(i, j + 9));
  p.detail(0.1, () => {
    for (let i = 0; i < 90; i++) {
      const [j, k, s] = [1 + rnd(i, 1) * (rows - 1.2), rnd(i, 2) * n, (0.05 + 0.05 * rnd(i, 3)) * (0.6 + 0.4 * a)];
      const o = at(k, j, 1.02);
      const [t, w] = [rnd(i, 4) * 6.28, rnd(i, 5) - 0.5];
      const [x, z] = [Math.cos(t) * s, Math.sin(t) * s];
      const q: [V3, V3, V3, V3] = [[o[0] - x, o[1] - s * w, o[2] - z], [o[0] + z * 0.5, o[1] - s * 0.4, o[2] - x * 0.5], [o[0] + x, o[1] + s * (0.6 + w), o[2] + z], [o[0] - z * 0.5, o[1] + s * 0.4, o[2] + x * 0.5]];
      const l = 0.85 + 0.35 * rnd(i, 6);
      p.quad(m, ...q, l);
      p.quad(m, q[3], q[2], q[1], q[0], l);
    }
  });
}

/** wrought scrollwork: cells of two opposed spirals between flat bars */
export function scrollwork(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, z: number, cell = 0.5) {
  const [nx, ny] = [Math.max(1, Math.round((x1 - x0) / cell)), Math.max(1, Math.round((y1 - y0) / (cell * 1.3)))];
  const [w, h] = [(x1 - x0) / nx, (y1 - y0) / ny];
  for (let i = 0; i <= nx; i++) p.box(m, x0 + i * w - 0.014, x0 + i * w + 0.014, y0, y1, z - 0.015, z + 0.015);
  for (let j = 0; j <= ny; j++) p.box(m, x0, x1, y0 + j * h - 0.018, y0 + j * h + 0.018, z - 0.015, z + 0.015);
  p.detail(0.03, () => {
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) for (const s of [-1, 1]) {
      const [cx, cy, e] = [x0 + (i + 0.5) * w, y0 + (j + 0.5) * h, (i + j) % 2 ? 1 : -1];
      const at = (k: number, d: number): V3 => {
        const a = Math.PI * 0.5 + (k / 14) * Math.PI * 3;
        const r = 0.27 * h * (1 - (k / 14) * 0.78) + d;
        return [cx + e * s * Math.cos(a) * Math.min(r, w * 0.46), cy + s * (h * 0.22 + Math.sin(a) * r * 0.9), z];
      };
      for (let k = 0; k < 14; k++) {
        const q = [at(k, -0.012), at(k, 0.012), at(k + 1, 0.012), at(k + 1, -0.012)] as [V3, V3, V3, V3];
        if (e < 0) p.quad(m, q[0], q[3], q[2], q[1]);
        else p.quad(m, ...q);
      }
    }
  });
}

/** horizontal courses with open joints, front and joint faces only; openings cut them */
export function bands(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, z: number, d: number, h: number, wins: Win[] = [], gap = 0.08) {
  const rows = Math.max(1, Math.round((y1 - y0) / h));
  const step = (y1 - y0) / rows;
  for (let r = 0; r < rows; r++) {
    const [a, b] = [y0 + r * step, y0 + (r + 1) * step - gap];
    let runs: Pt2[] = [[x0, x1]];
    for (const o of wins) {
      if (b <= o.lo || a >= o.hi) continue;
      const c = o.hi - o.w / 2;
      const w = o.arch && a > c ? Math.sqrt(Math.max(0, (o.w / 2) ** 2 - (a - c) ** 2)) : o.w / 2;
      runs = runs.flatMap(([s, e]): Pt2[] => [[s, Math.min(e, o.x - w)], [Math.max(s, o.x + w), e]]).filter(([s, e]) => e - s > 0.05);
    }
    for (const [s, e] of runs) {
      p.flat(m, s, e, a, b, z + d, 0.97 + ((r * 7 + Math.round(s * 3)) % 5) * 0.012);
      p.quad(m, [s, b, z + d], [e, b, z + d], [e, b, z], [s, b, z], JOINT);
      p.quad(m, [s, a, z], [e, a, z], [e, a, z + d], [s, a, z + d], 0.8);
      if (d < 0.1) continue;
      p.quad(m, [e, a, z + d], [e, a, z], [e, b, z], [e, b, z + d]);
      p.quad(m, [s, a, z], [s, a, z + d], [s, b, z + d], [s, b, z]);
    }
  }
}

/** points on a smooth line through o, k to each stretch */
export function smooth(o: Pt2[], k: number): Pt2[] {
  const at = (i: number) => o[Math.max(0, Math.min(o.length - 1, i))];
  const out: Pt2[] = [];
  for (let i = 0; i + 1 < o.length; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let j = 0; j < k; j++) {
      const t = j / k;
      const f = (n: 0 | 1) => b[n] + 0.5 * t * (c[n] - a[n] + t * (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n] + t * (3 * (b[n] - c[n]) + d[n] - a[n])));
      out.push([f(0), f(1)]);
    }
  }
  return [...out, o[o.length - 1]];
}

/** rounded strip on the wall along `o`, w wide at each point, standing out by d */
export function strip(p: Part, m: Mat, o: Pt2[], w: number[], z: number, d: number) {
  const n = o.length - 1;
  const at = (i: number, k: number, h: number): V3 => {
    const [a, b] = [o[Math.max(0, i - 1)], o[Math.min(n, i + 1)]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [o[i][0] + ((b[1] - a[1]) / l) * w[i] * k, o[i][1] - ((b[0] - a[0]) / l) * w[i] * k, z + h * d];
  };
  const rows: Pt2[] = [[0.5, 0], [0.42, 0.75], [0, 1], [-0.42, 0.75], [-0.5, 0]];
  p.detail(Math.min(0.16, Math.max(...w)), () => p.curve(() => {
    for (let i = 0; i < n; i++) for (let j = 0; j + 1 < rows.length; j++) p.quad(m, at(i, ...rows[j]), at(i + 1, ...rows[j]), at(i + 1, ...rows[j + 1]), at(i, ...rows[j + 1]));
  }));
}

/** spiral from radius r at angle a (turns) into (x, y), `turns` long, + is counter-clockwise */
export const spiral = (x: number, y: number, r: number, a: number, turns: number, n = Math.max(12, Math.round(Math.abs(turns) * 18))): Pt2[] =>
  Array.from({ length: n + 1 }, (_, i): Pt2 => { const [t, q] = [(a + (turns * i) / n) * Math.PI * 2, r * (1 - (0.82 * i) / n)]; return [x + Math.cos(t) * q, y + Math.sin(t) * q]; });

/** pointed leaf from `a` along `d`, ribbed towards `o` */
function petal(p: Part, m: Mat, a: V3, d: V3, o: V3, l: number, w: number, light = 1) {
  const s: V3 = [d[1] * o[2] - d[2] * o[1], d[2] * o[0] - d[0] * o[2], d[0] * o[1] - d[1] * o[0]];
  const at = (u: number, v: number, h: number): V3 => [a[0] + d[0] * v + s[0] * u + o[0] * h, a[1] + d[1] * v + s[1] * u + o[1] * h, a[2] + d[2] * v + s[2] * u + o[2] * h];
  const [r, e, t, q] = [at(w / 2, l * 0.42, 0), at(-w / 2, l * 0.42, 0), at(0, l, w * 0.12), at(0, l * 0.4, w * 0.3)];
  p.tri(m, a, r, q, light * 0.92);
  p.tri(m, r, t, q, light);
  p.tri(m, t, e, q, light * 1.04);
  p.tri(m, e, a, q, light);
}

/** garland of overlapping leaves hanging between two points, tied up with ribbons; `n` grows with its richness */
export function swag(p: Part, m: Mat, x0: number, x1: number, y: number, z: number, drop: number, r = 0.1, n = 3) {
  const [w, l] = [x1 - x0, Math.abs(x1 - x0) + drop];
  const at = (t: number): V3 => [x0 + w * t, y - drop * (1 - (2 * t - 1) ** 2), z + r * 0.35];
  const fat = (t: number) => r * (0.5 + 0.5 * (1 - (2 * t - 1) ** 2));
  const k = Math.max(8, Math.round(l / (r * 0.8)), n * 2);
  const dir = (t: number): Pt2 => { const [a, b] = [at(t - 0.01), at(t + 0.01)]; const q = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / q, (b[1] - a[1]) / q]; };
  p.detail(r * 1.2, () => {
    p.curve(() => {
      for (let i = 0; i < k; i++) for (let j = 0; j < 4; j++) {
        const q = (i: number, j: number): V3 => {
          const [c, [u, v], b, e] = [at(i / k), dir(i / k), (j / 4) * Math.PI, fat(i / k) * 0.85];
          return [c[0] + v * Math.cos(b) * e, c[1] - u * Math.cos(b) * e, c[2] + (Math.sin(b) - 0.3) * e];
        };
        if (w > 0) p.quad(m, q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1), 0.8);
        else p.quad(m, q(i, j), q(i, j + 1), q(i + 1, j + 1), q(i + 1, j), 0.8);
      }
    });
    // leaves point from the ends towards the middle
    for (let i = 0; i < k; i++) for (let j = 0; j < 5; j++) {
      const t = (i + 0.2 + 0.5 * hash(i, j)) / k;
      const s = t < 0.5 ? 1 : -1;
      const [c, [u, v], b, e] = [at(t), dir(t), ((j + 0.5 + 0.3 * (i % 2)) / 5.3) * Math.PI, fat(t)];
      const o: V3 = [v * Math.cos(b), -u * Math.cos(b), Math.sin(b)];
      const tilt = 0.5 * (hash(j, i + 5) - 0.5) + 0.35 * Math.cos(b) * s;
      const d: V3 = [s * u * Math.cos(tilt) + o[0] * 0.25, s * v * Math.cos(tilt) + o[1] * 0.25, Math.sin(tilt) * 0.3 + o[2] * 0.25];
      const a: V3 = [c[0] + o[0] * e * 0.8, c[1] + o[1] * e * 0.8, c[2] + (o[2] - 0.3) * e * 0.8];
      petal(p, m, a, d, o, e * 1.25, e * 0.75, 0.92 + 0.14 * hash(i, j + 3));
    }
    for (let i = 1; i < k; i += 2) {
      const [c, e, b] = [at((i + 0.5) / k), fat((i + 0.5) / k) * 0.36, 0.9 + 1.3 * hash(i, 2)];
      p.ball(m, [c[0], c[1] - Math.cos(b) * e * 2, c[2] + Math.sin(b) * e * 2], e, 6);
    }
  });
  for (const [x, s] of [[x0, -Math.sign(w)], [x1, Math.sign(w)]]) {
    const q = r * 0.42;
    for (const e of [-1, 1]) strip(p, m, smooth([[x, y], [x + e * r * 0.9, y + r * 0.75], [x + e * r * 1.15, y + r * 0.1], [x, y]], 4), Array(13).fill(q), z, r * 0.4);
    strip(p, m, smooth([[x, y], [x + s * r * 0.5, y - r * 0.9], [x + s * r * 0.25, y - r * 1.9], [x + s * r * 0.75, y - r * 2.8]], 4), Array.from({ length: 13 }, (_, i) => q * (0.7 + i * 0.05)), z, r * 0.22);
  }
}

/** string of bellflowers hanging h down from (x, y), w wide at the top */
export function husks(p: Part, m: Mat, x: number, y: number, z: number, h: number, w: number) {
  const n = Math.max(3, Math.round(h / (w * 0.95)));
  p.detail(Math.min(w, 0.16), () => {
    for (let i = 0; i < n; i++) {
      const [e, v] = [w * (1 - (0.55 * i) / n), y - (i * h) / n];
      for (const [a, o] of [[-0.5, 0], [0.5, 0], [0, 0.03]]) petal(p, m, [x, v, z + o * 0.5], [Math.sin(a), -Math.cos(a), 0.12], [0, 0, 1], (h / n) * (a ? 1 : 1.25), e * 0.62, a ? 0.95 : 1.04);
    }
  });
}

/** running scrolls that break to the right like waves, x0 to x1 and y0 to y1 */
export function waves(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, z: number, d: number) {
  const h = y1 - y0;
  const n = Math.round((x1 - x0) / (h * 1.2));
  const w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const [x, y, r] = [x0 + (i + 0.62) * w, y0 + h * 0.54, h * 0.4];
    const foot: Pt2[] = [[x - w * 0.92, y0 + h * 0.1], [x - w * 0.66, y0 + h * 0.24], [x - w * 0.5, y0 + h * 0.5]].map(([u, v]): Pt2 => [Math.max(x0, u), v]);
    const o = [...smooth([...foot, [x + Math.cos(Math.PI * 0.8) * r, y + Math.sin(Math.PI * 0.8) * r]], 4).slice(0, -1), ...spiral(x, y, r, 0.4, -1.7)];
    strip(p, m, o, o.map((_, k) => h * (k < 12 ? 0.09 + 0.004 * k : 0.14 - 0.0025 * (k - 12))), z, d);
    p.ball(m, [x, y, z + d * 0.4], [h * 0.09, h * 0.09, d * 0.6], 8);
    // body of the wave between the crest and the ground
    const rim = [...o.slice(0, 13), ...spiral(x, y, r, 0.4, 0.42, 6).map(([u, v]): Pt2 => { const l = Math.hypot(u - x, v - y); return [x + ((u - x) / l) * r, y + ((v - y) / l) * r]; })];
    p.detail(h * 0.3, () => { for (let k = 0; k + 1 < rim.length; k++) p.quad(m, [rim[k][0], y0, z + d * 0.45], [rim[k + 1][0], y0, z + d * 0.45], [...rim[k + 1], z + d * 0.45], [...rim[k], z + d * 0.45]); });
  }
}

/** flat top of an opening turned into a shallow arch by filling its corners */
export function segHead(p: Part, m: Mat, w: Win, rise: number, z: number) {
  const l = w.x - w.w / 2;
  const n = 10;
  const at = (i: number): Pt2 => [l + (w.w * i) / n, w.hi - rise * (2 * (i / n) - 1) ** 2];
  for (let i = 0; i < n; i++) {
    const [a, b] = [at(i), at(i + 1)];
    p.quad(m, [...a, z], [...b, z], [b[0], w.hi, z], [a[0], w.hi, z]);
    p.quad(m, [a[0], a[1], z - 0.26], [b[0], b[1], z - 0.26], [...b, z], [...a, z], 0.72);
  }
}

/** raised frame in a panel */
export function frame(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, z: number, w = 0.1, d = 0.05) {
  p.box(m, x0, x1, y0, y0 + w, z, z + d);
  p.box(m, x0, x1, y1 - w, y1, z, z + d);
  p.box(m, x0, x0 + w, y0 + w, y1 - w, z, z + d);
  p.box(m, x1 - w, x1, y0 + w, y1 - w, z, z + d);
}

/** bar from a to b lying on the wall */
export function strut(p: Part, m: Mat, a: Pt2, b: Pt2, z: number, w = 0.07, d = 0.04) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [u, v] = [(-(b[1] - a[1]) / l) * (w / 2), ((b[0] - a[0]) / l) * (w / 2)];
  p.prism(m, [[a[0] - u, a[1] - v], [b[0] - u, b[1] - v], [b[0] + u, b[1] + v], [a[0] + u, a[1] + v]], z, z + d);
}

/** thin crossed bars in front of a cellar light */
export function lattice(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, z: number, n = 4) {
  const w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) for (const s of [0, 1]) {
    const [a, b] = [x0 + i * w, x0 + (i + 1) * w];
    const [l, r] = s ? [b, a] : [a, b];
    p.detail(0.06, () => p.quad(m, [l - 0.03, y0, z], [l + 0.03, y0, z], [r + 0.03, y1, z], [r - 0.03, y1, z]));
  }
}

/** half shell over an arch: ribs fanning out from the hinge, with a scalloped rim that bends forward */
export function shell(p: Part, m: Mat, x: number, y: number, z: number, r: number) {
  const [ribs, steps] = [9, 6];
  const n = ribs * steps;
  const at = (i: number, k: number): V3 => {
    const a = Math.PI * (0.03 + (0.94 * i) / n);
    const wave = Math.cos((i / steps) * Math.PI * 2) * -0.5 + 0.5;
    const q = r * k * (1 + 0.05 * wave * k);
    return [x + Math.cos(a) * q, y + Math.sin(a) * q, z + r * (0.1 + 0.3 * k * k) + r * 0.075 * k * wave];
  };
  p.curve(() => {
    for (let i = 0; i < n; i++) for (const [a, b] of [[0.18, 0.55], [0.55, 0.85], [0.85, 1]]) p.quad(m, at(i, a), at(i, b), at(i + 1, b), at(i + 1, a));
  });
  p.curve(() => {
    for (let i = 0; i < n; i++) {
      const [a, b] = [at(i, 1), at(i + 1, 1)];
      p.quad(m, a, [a[0], a[1], z], [b[0], b[1], z], b, 0.9);
    }
  });
  p.ball(m, [x, y + r * 0.04, z + r * 0.14], [r * 0.24, r * 0.17, r * 0.14], 8);
  for (const s of [-1, 1] as const) volute(p, m, x + s * r * 0.36, y - r * 0.05, z, r * 0.17, s, r * 0.2, 1.4);
}

/**
 * roof faces: tiles on slopes, `flat` on terraces; walls between them drop to `base`.
 * Level edges on one of the `rings` are eaves: they stop just below the roof, over the wall drawn there.
 */
export function roof(p: Part, faces: V3[][], base: number, tile: Mat | ((f: V3[], slope: number) => Mat | undefined), flat: Mat, side: Mat, rings: Pt2[][] = []) {
  p.faces(faces, (f, s) => (typeof tile === 'function' ? tile(f, s) : s > 0.1 ? tile : undefined) ?? flat, Infinity, side);
  const out = rings.length && area(rings[0]) > 0 ? -1 : 1;
  /** metres along the line c d and outwards from it, by ring */
  const off = (x: number, z: number, c: Pt2, d: Pt2, k: number): [number, number, number] => {
    const l = Math.hypot(d[0] - c[0], d[1] - c[1]) || 1;
    const [u, v] = [(d[0] - c[0]) / l, (d[1] - c[1]) / l];
    return [(x - c[0]) * u + (z - c[1]) * v, ((x - c[0]) * v - (z - c[1]) * u) * (k ? 1 : out), l];
  };
  const eave = (a: V3, b: V3) => (Math.abs(a[2] - b[2]) < 0.6 || Math.hypot(a[0] - b[0], a[1] - b[1]) < 1.2) && rings.some((r, k) => r.some((c, i) => {
    const [t, e, l] = off((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, c, r[(i + 1) % r.length], k);
    // small bumps of the eaves stand out further
    return t > -0.3 && t < l + 0.3 && e > -0.8 && e < (k ? 0.8 : 1.6);
  }));
  /** an inner edge that ends outside the front is cut off behind it */
  const inside = (a: V3, b: V3): V3 => {
    for (let i = 0; rings.length && i < rings[0].length; i++) {
      const [c, d] = [rings[0][i], rings[0][(i + 1) % rings[0].length]];
      const [t, e, l] = off(a[0], a[1], c, d, 0);
      const g = off(b[0], b[1], c, d, 0)[1];
      if (t < 0 || t > l || e < 0 || e > 1.6 || g > -0.1) continue;
      const q = Math.min(1, (e + 0.05) / (e - g));
      return [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q, a[2] + (b[2] - a[2]) * q];
    }
    return a;
  };
  for (const f of faces) {
    const o = area(f.map(([x, z]): Pt2 => [x, z])) > 0 ? f : [...f].reverse();
    o.forEach((v, i) => {
      const w = o[(i + 1) % o.length];
      const rim = eave(v, w);
      const [a, b] = rim ? [v, w] : [inside(v, w), inside(w, v)];
      const foot = rim ? Math.max(base, Math.min(a[2], b[2]) - 0.5) : base;
      if (a[2] < foot + 0.05 && b[2] < foot + 0.05) return;
      p.quad(side, [a[0], Math.min(foot, a[2]), a[1]], [b[0], Math.min(foot, b[2]), b[1]], [b[0], b[2], b[1]], [a[0], a[2], a[1]], 0.92);
    });
  }
}

/** height of the roof at a point, for things that stand on it */
export function roofAt(faces: V3[][], x: number, z: number): number {
  let best = -1;
  for (const f of faces) {
    let inside = false;
    for (let i = 0, j = f.length - 1; i < f.length; j = i++)
      if (f[i][1] > z !== f[j][1] > z && x < ((f[j][0] - f[i][0]) * (z - f[i][1])) / (f[j][1] - f[i][1]) + f[i][0]) inside = !inside;
    if (!inside) continue;
    // plane through the three corners that span the most ground
    let span = 0;
    let y = f[0][2];
    for (let i = 1; i + 1 < f.length; i++) {
      const [a, b, c] = [f[0], f[i], f[i + 1]];
      const d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
      if (Math.abs(d) <= span) continue;
      span = Math.abs(d);
      const u = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (z - a[1])) / d;
      const v = ((b[0] - a[0]) * (z - a[1]) - (x - a[0]) * (b[1] - a[1])) / d;
      y = a[2] + u * (b[2] - a[2]) + v * (c[2] - a[2]);
    }
    best = Math.max(best, y);
  }
  return best;
}

/** small dormer, its window facing `ry`; kind 0 lean-to, 1 gable, 2 curved head */
export function dormer(p: Part, x: number, y: number, z: number, ry: number, w: number, h: number, back: number, wall: Mat, top: Mat, kind: 0 | 1 | 2 = 1, sash: Mat = '#e9e6dc') {
  const q = new Part();
  q.box(wall, -w / 2, w / 2, -0.6, h, -back, 0);
  q.pane({ x: 0, w: w * 0.72, lo: h * 0.18, hi: h * 0.92 }, 0.02, sash, 2, 0, 0.08);
  const [e, r] = [w / 2 + 0.12, h + w * 0.42];
  if (kind === 2) {
    const o = Array.from({ length: 11 }, (_, i): Pt2 => { const t = Math.PI * (0.14 + (0.72 * i) / 10); return [(-Math.cos(t) * w * 0.5) / Math.cos(Math.PI * 0.14), h + (Math.sin(t) - Math.sin(Math.PI * 0.14)) * w * 0.55]; });
    q.curve(() => {
      for (let i = 0; i < 10; i++) {
        const [a, b] = [o[i], o[i + 1]];
        q.tri(wall, [a[0], a[1], 0], [0, h, 0], [b[0], b[1], 0]);
        q.quad(top, [a[0] * 1.14, a[1] + 0.08, 0.14], [b[0] * 1.14, b[1] + 0.08, 0.14], [b[0] * 1.14, b[1] + 0.08, -back], [a[0] * 1.14, a[1] + 0.08, -back]);
        q.quad(wall, [a[0], a[1], 0.12], [b[0], b[1], 0.12], [b[0] * 1.14, b[1] + 0.08, 0.14], [a[0] * 1.14, a[1] + 0.08, 0.14]);
      }
    });
  } else if (kind) {
    q.tri(wall, [-w / 2, h, 0], [w / 2, h, 0], [0, r - 0.05, 0]);
    q.quad(top, [e, h - 0.05, 0.12], [e, h - 0.05, -back], [0, r, -back], [0, r, 0.12]);
    q.quad(top, [-e, h - 0.05, -back], [-e, h - 0.05, 0.12], [0, r, 0.12], [0, r, -back]);
  } else {
    q.box(top, -e, e, h, h + 0.1, -back, 0.15);
  }
  p.add(q, x, y, z, ry);
}

const within = (r: Pt2[], x: number, z: number) => {
  let c = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > z !== r[j][1] > z && x < ((r[j][0] - r[i][0]) * (z - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c;
  return c;
};

/** walls round a courtyard, drawn left to right as seen from inside it */
export function court(p: Part, ring: Pt2[], draw: (q: Part, len: number, a: Pt2, b: Pt2) => void) {
  const r = area(ring) > 0 ? [...ring].reverse() : ring;
  r.forEach((a, i) => {
    const b = r[(i + 1) % r.length];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 0.2) return;
    const [mx, mz] = [(a[0] + b[0]) / 2 - ((b[1] - a[1]) / l) * 0.2, (a[1] + b[1]) / 2 + ((b[0] - a[0]) / l) * 0.2];
    if (within(ring, mx, mz)) p.on(a, b, (q, len) => draw(q, len, a, b));
    else p.on(b, a, (q, len) => draw(q, len, b, a));
  });
}

/** straight points between a and b, pushed out by d */
export function along(a: Pt2, b: Pt2, s: number, d = 0): Pt2 {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [x, z] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  return [a[0] + x * s - z * d, a[1] + z * s + x * d];
}

/** draped figure carrying a load, h tall to the top of the head; `arm` is the side of the raised arm */
export function caryatid(p: Part, m: Mat, x: number, y: number, z: number, h: number, ry: number, arm: 1 | -1) {
  const q = new Part();
  q.lathe(m, [[0.15, 0], [0.135, 0.12], [0.12, 0.3], [0.125, 0.44], [0.1, 0.52], [0.085, 0.6], [0.115, 0.7], [0.125, 0.77], [0.08, 0.83], [0.035, 0.86]], 0, 0, 9);
  // long folds of the skirt and the bunched cloth at the hip
  for (let i = 0; i < 7; i++) {
    const a = -1.5 + i * 0.5;
    q.limb(m, [Math.sin(a) * 0.145, 0.01, Math.cos(a) * 0.145], [Math.sin(a) * 0.1, 0.47, Math.cos(a) * 0.1], 0.028, 0.02, 4);
  }
  q.limb(m, [-0.12, 0.46, 0.06], [0.12, 0.53, 0.07], 0.035, 0.03, 5);
  for (const s of [-1, 1]) q.ball(m, [s * 0.048, 0.725, 0.09], 0.04, 6);
  q.ball(m, [0, 0.925, 0.012], [0.052, 0.068, 0.058], 8);
  q.ball(m, [0, 0.95, -0.02], [0.062, 0.055, 0.06], 6);
  q.lathe(m, [[0.075, 0.975], [0.09, 1], [0.09, 1.03], [0, 1.03]], 0, 0, 8);
  q.limb(m, [arm * 0.115, 0.79, 0], [arm * 0.2, 0.9, 0.03], 0.038, 0.032, 5);
  q.limb(m, [arm * 0.2, 0.9, 0.03], [arm * 0.1, 1.02, 0.03], 0.032, 0.024, 5);
  q.limb(m, [-arm * 0.115, 0.79, 0], [-arm * 0.17, 0.63, 0.02], 0.038, 0.03, 5);
  q.limb(m, [-arm * 0.17, 0.63, 0.02], [-arm * 0.1, 0.52, 0.1], 0.03, 0.024, 5);
  p.add(q, x, y, z, ry, h);
}

/** reclining figure, feet toward `side`, about w wide */
export function recliner(p: Part, m: Mat, x: number, y: number, z: number, w: number, side: 1 | -1, reach?: V3) {
  const q = new Part();
  q.limb(m, [0, 0.16, 0], [side * 0.36, 0.2, 0.06], 0.13, 0.09, 6);
  q.limb(m, [side * 0.36, 0.2, 0.06], [side * 0.66, 0.05, 0.04], 0.09, 0.05, 6);
  q.limb(m, [side * 0.1, 0.1, 0.08], [side * 0.6, 0.04, 0.1], 0.1, 0.05, 6);
  q.limb(m, [0, 0.14, 0], [-side * 0.08, 0.52, 0], 0.13, 0.12, 7);
  q.ball(m, [-side * 0.09, 0.71, 0.01], [0.075, 0.09, 0.08], 7);
  q.limb(m, [side * 0.04, 0.55, 0.02], reach ? [side * reach[0], reach[1], reach[2]] : [side * 0.26, 0.4, 0.1], 0.045, 0.03, 5);
  q.limb(m, [-side * 0.18, 0.55, 0], [-side * 0.26, 0.24, 0.04], 0.045, 0.035, 5);
  p.add(q, x, y, z, 0, w);
}

/** vaulted way through a building from a to b, w wide and h high at the crown */
export function passage(p: Part, a: Pt2, b: Pt2, w: number, h: number, m: Mat, floor: Mat = '#9b978d') {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const q = new Part();
  const n = sides(w / 2) >> 1;
  const spring = h - w / 2;
  const at = (i: number): Pt2 => [-Math.cos((Math.PI * i) / n) * (w / 2), spring + Math.sin((Math.PI * i) / n) * (w / 2)];
  q.quad(floor, [-w / 2, 0.23, 0], [w / 2, 0.23, 0], [w / 2, 0.23, -l], [-w / 2, 0.23, -l]);
  q.quad(m, [-w / 2, 0.2, 0], [-w / 2, 0.2, -l], [-w / 2, spring, -l], [-w / 2, spring, 0], 0.72);
  q.quad(m, [w / 2, 0.2, -l], [w / 2, 0.2, 0], [w / 2, spring, 0], [w / 2, spring, -l], 0.72);
  for (let i = 0; i < n; i++) {
    const [u, v] = [at(i), at(i + 1)];
    q.quad(m, [...u, 0], [...u, -l], [...v, -l], [...v, 0], 0.6);
  }
  p.add(q, a[0], 0, a[1], Math.atan2(a[0] - b[0], a[1] - b[1]));
}

/** where on the edge a to b the point lies, in metres from a, or -1 when it is off the edge */
export function onEdge(a: Pt2, b: Pt2, q: Pt2): number {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const s = ((q[0] - a[0]) * (b[0] - a[0]) + (q[1] - a[1]) * (b[1] - a[1])) / l;
  const d = Math.abs((q[0] - a[0]) * (b[1] - a[1]) - (q[1] - a[1]) * (b[0] - a[0])) / l;
  return d < 0.6 && s > 0 && s < l ? s : -1;
}

/** where the line from a towards b meets the ring first */
export function meets(a: Pt2, b: Pt2, ring: Pt2[]): Pt2 {
  let best = Infinity;
  const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
  ring.forEach((c, i) => {
    const e = ring[(i + 1) % ring.length];
    const [ex, ez] = [e[0] - c[0], e[1] - c[1]];
    const k = dx * ez - dz * ex;
    if (Math.abs(k) < 1e-6) return;
    const t = ((c[0] - a[0]) * ez - (c[1] - a[1]) * ex) / k;
    const u = ((c[0] - a[0]) * dz - (c[1] - a[1]) * dx) / k;
    if (t > 0.01 && u >= 0 && u <= 1) best = Math.min(best, t);
  });
  return [a[0] + dx * best, a[1] + dz * best];
}

export interface Rows {
  wall: Mat;
  sash: Mat;
  /** window rows from the ground up: sill, top, width */
  rows: Array<[number, number, number]>;
  top: number;
  bay: number;
  /** middle of a gateway in the ground floor, its width and crown */
  gate?: [number, number, number];
  trim?: Mat;
}

/** quiet wall towards a court or lane */
export function plainRows(p: Part, len: number, o: Rows) {
  const n = Math.max(len > 2 ? 1 : 0, Math.floor(len / o.bay + 0.3));
  const xs = Array.from({ length: n }, (_, k) => ((k + 0.5) * len) / n);
  o.rows.forEach(([lo, hi, w], r) => {
    const free = xs.filter((x) => x > w / 2 + 0.2 && x < len - w / 2 - 0.2 && !(o.gate && lo < o.gate[2] + 0.3 && Math.abs(x - o.gate[0]) < o.gate[1] / 2 + w / 2 + 0.3));
    const wins = free.map((x): Win => ({ x, w, lo, hi }));
    const holes = !r && o.gate ? [...wins, { x: o.gate[0], w: o.gate[1], lo: 0.2, hi: o.gate[2], arch: true }] : wins;
    p.wall(o.wall, 0, len, r ? (o.rows[r - 1][1] + lo) / 2 : 0.2, r + 1 < o.rows.length ? (hi + o.rows[r + 1][0]) / 2 : o.top, holes, 0, 0.2);
    for (const v of wins) {
      p.pane(v, -0.18, o.sash, 2, 0, 0.08);
      if (o.trim) p.surround(o.trim, v, 0, 0.12, 0.05, 0.1);
    }
  });
  if (o.trim) p.box(o.trim, 0, len, o.top - 0.35, o.top, 0, 0.28);
}

/** shop names in raised letters over the ground floor; each hangs at t along edge e of the ring and shows on the front from a to b */
export function signs(p: Part, a: Pt2, b: Pt2, ring: Pt2[], list: Array<[number, number, string, Mat]>, y: number, h: number, z = 0.12) {
  for (const [e, t, name, m] of list) {
    const [u, v] = [ring[e], ring[(e + 1) % ring.length]];
    const s = onEdge(a, b, [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t]);
    const half = name.length * h * 0.46;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (s >= 0) p.on(a, b, (q) => q.text(m, name, Math.min(l - half, Math.max(half, s)), y, h, z, 0));
  }
}

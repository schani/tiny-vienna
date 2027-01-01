/** Roman capitals as flat quads, counter-clockwise: strokes thick downward and thin across, with serifs. */
type P2 = [number, number];
export type Quad2 = [P2, P2, P2, P2];

const T = 0.14;
const S = 0.055;
const TAU = Math.PI * 2;

/** stroke between two heights, cut level at both ends */
const stem = (x0: number, y0: number, x1: number, y1: number, w = T): Quad2 => [[x0 - w / 2, y0], [x0 + w / 2, y0], [x1 + w / 2, y1], [x1 - w / 2, y1]];
const bar = (x0: number, x1: number, y: number, h = S): Quad2 => [[x0, y], [x1, y], [x1, y + h], [x0, y + h]];
const feet = (x: number, w = 0.32): Quad2[] => [bar(x - w / 2, x + w / 2, 0, 0.035)];
const heads = (x: number, w = 0.32): Quad2[] => [bar(x - w / 2, x + w / 2, 0.965, 0.035)];
const post = (x: number): Quad2[] => [stem(x, 0, x, 1), ...feet(x), ...heads(x)];
/** bowed stroke, thick at the sides; angles in turns from the right, counter-clockwise */
const bow = (cx: number, cy: number, rx: number, ry: number, a0 = 0, a1 = 1): Quad2[] => {
  const n = Math.ceil(Math.abs(a1 - a0) * 28);
  const at = (k: number, inner: number): P2 => {
    const a = (a0 + ((a1 - a0) * k) / n) * TAU;
    return [cx + Math.cos(a) * (rx - inner * T), cy + Math.sin(a) * (ry - inner * S)];
  };
  return Array.from({ length: n }, (_, k): Quad2 => [at(k, 1), at(k, 0), at(k + 1, 0), at(k + 1, 1)]);
};
const tip = (x: number, y: number, h: number): Quad2 => [[x - 0.03, y], [x + 0.03, y], [x + 0.03, y + h], [x - 0.03, y + h]];

/** advance width and strokes of a letter one unit high */
const GLYPHS: Record<string, [number, Quad2[]]> = {
  4: [0.72, [stem(0.49, 0, 0.49, 1), stem(0.055, 0.31, 0.45, 1, S), bar(0.035, 0.7, 0.29), ...feet(0.49)]],
  A: [0.86, [stem(0.12, 0, 0.42, 1, 0.07), stem(0.74, 0, 0.44, 1), bar(0.24, 0.62, 0.32), ...feet(0.12, 0.24), ...feet(0.74, 0.28)]],
  B: [0.72, [...post(0.17), bar(0.17, 0.4, 0.945), bar(0.17, 0.42, 0.5), bar(0.17, 0.42, 0), ...bow(0.38, 0.75, 0.25, 0.25, -0.25, 0.25), ...bow(0.4, 0.277, 0.29, 0.277, -0.25, 0.25)]],
  C: [0.84, [...bow(0.48, 0.5, 0.44, 0.51, 0.12, 0.88), tip(0.79, 0.7, 0.22), tip(0.79, 0.08, 0.18)]],
  D: [0.88, [...post(0.17), bar(0.17, 0.42, 0.945), bar(0.17, 0.42, 0), ...bow(0.4, 0.5, 0.43, 0.5, -0.25, 0.25)]],
  E: [0.66, [...post(0.17), bar(0.17, 0.58, 0.945), bar(0.17, 0.5, 0.49), bar(0.17, 0.6, 0), tip(0.56, 0.8, 0.2), tip(0.48, 0.41, 0.2), tip(0.58, 0, 0.2)]],
  F: [0.62, [...post(0.17), bar(0.17, 0.57, 0.945), bar(0.17, 0.48, 0.49), tip(0.55, 0.8, 0.2), tip(0.46, 0.41, 0.2)]],
  G: [0.9, [...bow(0.48, 0.5, 0.44, 0.51, 0.12, 0.86), tip(0.79, 0.7, 0.22), stem(0.76, 0.1, 0.76, 0.45), bar(0.6, 0.88, 0.42, 0.035)]],
  H: [0.94, [...post(0.18), ...post(0.76), bar(0.18, 0.76, 0.48)]],
  I: [0.38, post(0.19)],
  K: [0.84, [...post(0.17), stem(0.22, 0.42, 0.68, 1, 0.07), stem(0.72, 0, 0.36, 0.6), ...heads(0.68, 0.24), ...feet(0.72, 0.28)]],
  L: [0.64, [...post(0.17), bar(0.17, 0.58, 0), tip(0.56, 0, 0.24)]],
  M: [1.08, [stem(0.12, 0, 0.18, 1, 0.07), stem(0.2, 1, 0.52, 0.02).reverse() as Quad2, stem(0.52, 0.02, 0.84, 1, 0.07), stem(0.94, 0, 0.86, 1), ...feet(0.12, 0.24), ...feet(0.94, 0.3), bar(0.06, 0.2, 0.965, 0.035), bar(0.84, 1, 0.965, 0.035)]],
  N: [0.92, [stem(0.17, 0, 0.17, 1, 0.07), stem(0.77, 0, 0.17, 1), stem(0.77, 0, 0.77, 1, 0.07), ...feet(0.17, 0.24), ...heads(0.77, 0.24), bar(0.04, 0.2, 0.965, 0.035)]],
  O: [0.96, bow(0.48, 0.5, 0.44, 0.51)],
  P: [0.68, [...post(0.17), bar(0.17, 0.38, 0.945), bar(0.17, 0.38, 0.44), ...bow(0.36, 0.72, 0.28, 0.28, -0.25, 0.25)]],
  Q: [0.96, [...bow(0.48, 0.5, 0.44, 0.51), stem(0.94, -0.18, 0.5, 0.06)]],
  R: [0.82, [...post(0.17), bar(0.17, 0.38, 0.945), bar(0.17, 0.38, 0.46), ...bow(0.36, 0.73, 0.28, 0.27, -0.25, 0.25), stem(0.72, 0, 0.38, 0.5), ...feet(0.74, 0.22)]],
  S: [0.62, [...bow(0.31, 0.74, 0.24, 0.27, 0.1, 0.62), stem(0.44, 0.26, 0.18, 0.74, 0.16), ...bow(0.31, 0.26, 0.26, 0.27, -0.4, 0.12), tip(0.5, 0.74, 0.18), tip(0.09, 0.08, 0.2)]],
  T: [0.78, [stem(0.39, 0, 0.39, 1), ...feet(0.39), bar(0.06, 0.72, 0.945), tip(0.08, 0.8, 0.2), tip(0.7, 0.8, 0.2)]],
  U: [0.9, [stem(0.18, 0.36, 0.18, 1), stem(0.72, 0.36, 0.72, 1, 0.07), ...bow(0.45, 0.36, 0.34, 0.37, 0.5, 0.75), ...bow(0.42, 0.36, 0.335, 0.37, 0.75, 1), ...heads(0.18), ...heads(0.72, 0.24)]],
  V: [0.84, [stem(0.42, 0, 0.14, 1), stem(0.42, 0, 0.7, 1, 0.07), ...heads(0.14, 0.28), ...heads(0.7, 0.24)]],
  X: [0.82, [stem(0.7, 0, 0.12, 1), stem(0.12, 0, 0.7, 1, 0.07), ...heads(0.14, 0.26), ...heads(0.68, 0.24), ...feet(0.14, 0.24), ...feet(0.68, 0.28)]],
  Y: [0.8, [stem(0.4, 0.44, 0.12, 1), stem(0.4, 0.44, 0.68, 1, 0.07), stem(0.4, 0, 0.4, 0.46), ...feet(0.4), ...heads(0.12, 0.26), ...heads(0.68, 0.22)]],
  Z: [0.78, [bar(0.05, 0.73, 0), stem(0.13, 0.04, 0.65, 0.96), bar(0.05, 0.73, 0.945), tip(0.07, 0.78, 0.2), tip(0.71, 0.02, 0.2)]],
  '.': [0.26, [[[0.05, 0.08], [0.13, 0], [0.21, 0.08], [0.13, 0.16]]]],
  '·': [0.34, [[[0.09, 0.5], [0.17, 0.42], [0.25, 0.5], [0.17, 0.58]]]],
  '-': [0.44, [bar(0.08, 0.36, 0.42, 0.07)]],
  ' ': [0.36, []],
};

/** line of capitals h high, its middle at x and its foot at y, drawn out by `gap` between the letters or to the width `fit` */
export function capitals(line: string, x: number, y: number, h: number, gap = 0.12, fit?: number): Quad2[] {
  const list = [...line].map((c) => GLYPHS[c] ?? GLYPHS[' ']);
  const bare = list.reduce((s, [w]) => s + w, 0);
  const g = fit && list.length > 1 ? (fit / h - bare) / (list.length - 1) : gap;
  let at = x - ((bare + g * (list.length - 1)) * h) / 2;
  return list.flatMap(([w, q]) => {
    const l = at;
    at += (w + g) * h;
    return q.map((r) => r.map(([a, b]): P2 => [l + a * h, y + b * h]) as Quad2);
  });
}

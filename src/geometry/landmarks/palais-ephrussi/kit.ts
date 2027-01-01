import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { spiral, strip } from '../../heroes/palaceKit';
import { leaf, mask } from '../../heroes/ringOrnament';
import { boss, eye, turned } from '../universitaet/light';

/** Colours and small members of the Palais Ephrussi. */
export const C = {
  cream: '#e6d3b0', pale: '#ecdcbd', rough: '#d1ba94', roughJoint: '#aa9674', low: '#dac59f', lowJoint: '#b49f7b', brick: '#c6aa7c', brickJoint: '#ab9068',
  terra: '#cfa878', terraDark: '#b98f60', gold: 'metal#d8a62c', sash: '#553428', bronze: '#3a3531', granite: '#a7a49c', iron: '#2b2c2c',
  sheet: '#9aa6a9', sheetDark: '#7f8c90', clay: '#a5583f', pot: '#c08a5c', plaster: 'plaster#cdc3af', paving: '#8f8374',
} as const satisfies Record<string, Mat>;
export const GLASS = '#33434b';

export const hash = (a: number, b: number): number => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };

const stamps = new Map<string, Part>();
export const clearStamps = (): void => stamps.clear();
/** a member drawn once at the origin and set down as often as it is needed */
export function stamp(p: Part, key: string, x: number, y: number, z: number, draw: (q: Part) => void, ry = 0, s = 1): void {
  let q = stamps.get(key);
  if (!q) { stamps.set(key, (q = new Part())); draw(q); }
  p.add(q, x, y, z, ry, s);
}

/** block with chamfered edges on any outline that can be seen whole from its middle, counter-clockwise */
export function bevel(p: Part, m: Mat, o: Pt2[], z: number, d: number, e = 0.035, light = 1): void {
  const c: Pt2 = [o.reduce((s, q) => s + q[0], 0) / o.length, o.reduce((s, q) => s + q[1], 0) / o.length];
  const pull = (v: number, t: number) => (Math.abs(v - t) < e ? t : v - Math.sign(v - t) * e);
  const i = o.map(([x, y]): Pt2 => [pull(x, c[0]), pull(y, c[1])]);
  o.forEach((a, k) => {
    const n = (k + 1) % o.length;
    p.quad(m, [...a, z], [...o[n], z], [...i[n], z + d], [...i[k], z + d], light * 0.95);
    if (o.length > 4) p.tri(m, [...c, z + d], [...i[k], z + d], [...i[n], z + d], light);
  });
  if (o.length === 4) p.quad(m, [...i[0], z + d], [...i[1], z + d], [...i[2], z + d], [...i[3], z + d], light);
}

export interface Hole { x: number; y: number; r: number }
/** courses of bossed blocks from x0 to x1, cut out round windows and round the voussoirs of arches; every other course is halved */
export function blocks(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, h: number, z: number, d: number, o: { wins?: Win[]; arches?: Hole[]; len?: number; shift?: number } = {}): void {
  const { wins = [], arches = [], len = 1.6, shift = 0 } = o;
  const rows = Math.max(1, Math.round((y1 - y0) / h));
  const step = (y1 - y0) / rows;
  const g = 0.011;
  for (let r = 0; r < rows; r++) {
    const [a, b] = [y0 + r * step + g, y0 + (r + 1) * step - g];
    /** ends of a run: a number, or the arch whose curve it follows */
    type End = number | [Hole, 1 | -1];
    const at = (e: End, y: number): number => (typeof e === 'number' ? e : e[0].x + e[1] * Math.sqrt(Math.max(0, (e[0].r + 0.02) ** 2 - Math.max(0, y - e[0].y) ** 2)));
    let runs: Array<[End, End]> = [[x0, x1]];
    const cut = (l: End, u: End, near: number) => { runs = runs.flatMap(([s, e]): Array<[End, End]> => (at(s, near) < at(u, near) && at(e, near) > at(l, near) ? [[s, l], [u, e]] : [[s, e]])); };
    for (const w of wins) if (b > w.lo + 0.02 && a < w.hi - 0.02) cut(w.x - w.w / 2, w.x + w.w / 2, (a + b) / 2);
    for (const q of arches) if (a < q.y + q.r - 0.03) cut([q, -1], [q, 1], a);
    for (const [s, e] of runs) {
      const [l, u] = [Math.max(at(s, a), at(s, b)), Math.min(at(e, a), at(e, b))];
      const w = Math.min(at(e, b) - at(s, b), at(e, a) - at(s, a));
      if (Math.max(at(e, b) - at(s, b), at(e, a) - at(s, a)) < 0.12) continue;
      let n = w < 0.3 ? 1 : Math.max(1, Math.round(w / len));
      const half = (r + shift) % 2 === 0;
      if (half && w > len * 0.55) n += 1;
      const edge = (k: number): End => (k === 0 ? s : k === n ? e : half && n > 2 ? l + ((u - l) * (k - 0.5)) / (n - 1) : l + ((u - l) * k) / n);
      for (let k = 0; k < n; k++) {
        const [f, t] = [edge(k), edge(k + 1)];
        const pad = (q: End, v: number) => (typeof q === 'number' && q !== s && q !== e ? v : 0);
        const pts: Pt2[] = [];
        const curved = (q: End) => (typeof q === 'number' ? [0, 1] : [0, 0.34, 0.67, 1]);
        for (const v of curved(f).reverse()) { const y = a + (b - a) * v; pts.push([at(f, y) + pad(f, g), y]); }
        for (const v of curved(t)) { const y = a + (b - a) * v; pts.push([at(t, y) - pad(t, g), y]); }
        bevel(p, m, pts, z, d, 0.032, 0.95 + 0.1 * hash(r + y0 + k * 3, at(f, a) + x0));
      }
    }
  }
}

/** voussoirs round an arch, clipped at `half` from its middle where the next arch begins, leaving room for the keystone */
export function voussoirs(p: Part, m: Mat, x: number, y: number, r0: number, r1: number, n: number, z: number, d: number, half = 99, key = 0.17): void {
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
    const [a, b] = [i, i + 1].map((k) => ((Math.PI / 2 - key) * k) / n + (k === i ? 0.012 : -0.012));
    const q = (t: number, r: number): Pt2 => [x + s * Math.min(half - 0.012, Math.cos(t) * r), y + Math.sin(t) * r];
    const mid = (a + b) / 2;
    const o: Pt2[] = [q(a, r0), q(a, r1), q(mid, r1), q(b, r1), q(b, r0), q(mid, r0)];
    bevel(p, m, s > 0 ? o : o.reverse(), z, d, 0.03, 0.95 + 0.1 * hash(i * 3 + x, s));
  }
}

/** frame of a window with ears at its upper corners: flat band, raised outer band */
export function eared(p: Part, m: Mat, w: Win, z: number, half: number, top: number, ear = 0.08, d = 0.11): void {
  const o = half - ear;
  const k = (w.w / 2 + o) / 2 + 0.03;
  for (const s of [-1, 1]) {
    const f = (a: number, b: number): Pt2 => [Math.min(w.x + s * a, w.x + s * b), Math.max(w.x + s * a, w.x + s * b)];
    p.box(m, ...f(w.w / 2, k), w.lo, w.hi, z, z + d * 0.55);
    p.box(m, ...f(k, o), w.lo, top - 0.42, z, z + d);
    p.box(m, ...f(k, half), top - 0.42, top, z, z + d);
    p.box(m, ...f(o - 0.05, o), w.lo, top - 0.42, z + d, z + d + 0.045);
    p.box(m, ...f(half - 0.05, half), top - 0.42, top, z + d, z + d + 0.045);
  }
  p.box(m, w.x - k, w.x + k, w.hi, w.hi + (top - w.hi) * 0.5, z, z + d * 0.55);
  p.box(m, w.x - k, w.x + k, w.hi + (top - w.hi) * 0.5, top, z, z + d);
  p.box(m, w.x - half, w.x + half, top - 0.05, top, z + d, z + d + 0.045);
}

/** double window: heavy middle post in the wide ones, transom, thin bars */
export function sashes(p: Part, w: Win, z: number, post = 0, glass = GLASS): void {
  if (!post) return p.pane(w, z, C.sash, 2, 0, 0.075, glass);
  const v = (w.w - post) / 4;
  for (const s of [-1, 1]) p.pane({ x: w.x + s * (post / 2 + v), w: v * 2, lo: w.lo, hi: w.hi }, z, C.sash, 1, 0, 0.065, glass);
  p.box(C.sash, w.x - post / 2, w.x + post / 2, w.lo, w.hi, z, z + 0.13);
  p.box(C.sash, w.x - post / 2 + 0.05, w.x + post / 2 - 0.05, w.lo, w.hi, z + 0.13, z + 0.17);
}

/** scroll bracket under a slab: rolled front above a leaf, h high */
export function bracket(p: Part, m: Mat, x: number, y0: number, y1: number, z: number, d: number, w: number): void {
  const h = y1 - y0;
  const o: Pt2[] = [[0, 0], [d * 0.24, 0.02 * h], [d * 0.36, h * 0.14], [d * 0.3, h * 0.26], [d * 0.62, h * 0.32], [d * 0.92, h * 0.5], [d, h * 0.72], [d * 0.9, h * 0.94], [d * 0.9, h], [0, h]];
  p.curve(() => { for (let i = 0; i + 1 < o.length - 1; i++) p.quad(m, [x - w / 2, y0 + o[i][1], z + o[i][0]], [x + w / 2, y0 + o[i][1], z + o[i][0]], [x + w / 2, y0 + o[i + 1][1], z + o[i + 1][0]], [x - w / 2, y0 + o[i + 1][1], z + o[i + 1][0]]); });
  for (const s of [-1, 1]) for (let i = 0; i + 1 < o.length; i++) {
    const [a, b]: V3[] = [[x + (s * w) / 2, y0 + o[i][1], z + o[i][0]], [x + (s * w) / 2, y0 + o[i + 1][1], z + o[i + 1][0]]];
    p.tri(m, [x + (s * w) / 2, y0 + h * 0.62, z], s < 0 ? a : b, s < 0 ? b : a, 0.92);
  }
}

/** Corinthian capital of the giant order: acanthus at the corners, a pair of scrolls meeting in the middle, volutes, hollow slab with a flower */
export function capital(p: Part, m: Mat, x: number, y0: number, y1: number, w: number, d: number): void {
  const h = y1 - y0;
  const f = w / 2;
  p.box(m, x - f - 0.025, x + f + 0.025, y0, y0 + 0.05, 0, d + 0.03);
  p.quad(m, [x - f, y0 + 0.05, d], [x + f, y0 + 0.05, d], [x + f * 1.12, y1 - h * 0.12, d + 0.05], [x - f * 1.12, y1 - h * 0.12, d + 0.05], 0.8);
  for (const s of [-1, 1]) {
    const e: V3[] = [[x + s * f, y0, 0], [x + s * f, y0, d], [x + s * f * 1.12, y1 - h * 0.1, d + 0.05], [x + s * f * 1.12, y1 - h * 0.1, 0]];
    p.quad(m, ...((s < 0 ? e : e.reverse()) as [V3, V3, V3, V3]), 0.85);
    // corner leaf, bent over at its tip
    leaf(p, m, [x + s * f * 0.8, y0 + 0.05], [x + s * f * 0.98, y0 + h * 0.52], w * 0.5, d + 0.01, 0.12);
    leaf(p, m, [x + s * f * 0.35, y0 + 0.05], [x + s * f * 0.52, y0 + h * 0.36], w * 0.3, d + 0.01, 0.08);
    eye(p, m, x + s * f * 1.12, y1 - h * 0.27, d - 0.01, w * 0.15, 0.13, 9);
    // stalk to the corner scroll, and the pair curling to the middle
    strip(p, m, [[x + s * f * 0.12, y0 + h * 0.3], [x + s * f * 0.4, y0 + h * 0.5], [x + s * f * 0.72, y0 + h * 0.76], [x + s * f * 1.0, y1 - h * 0.13]], [0.05, 0.06, 0.07, 0.07], d + 0.03, 0.06);
    strip(p, m, spiral(x + s * f * 0.36, y0 + h * 0.62, w * 0.15, s > 0 ? 0.75 : 0.75, s * 1.35, 12), Array(13).fill(0.04), d + 0.04, 0.05);
    strip(p, m, spiral(x + s * f * 0.3, y0 + h * 0.3, w * 0.1, 0.25, -s * 1.1, 9), Array(10).fill(0.035), d + 0.03, 0.045);
  }
  leaf(p, m, [x, y0 + 0.05], [x, y0 + h * 0.42], w * 0.26, d + 0.02, 0.09);
  // slab, hollowed between the corners
  const n = 6;
  const edge = (k: number): Pt2 => { const t = (k / n) * 2 - 1; return [x + t * (f + 0.13), d + 0.17 - 0.09 * (1 - t * t)]; };
  for (let k = 0; k < n; k++) {
    const [a, b] = [edge(k), edge(k + 1)];
    p.quad(m, [a[0], y1 - h * 0.11, a[1]], [b[0], y1 - h * 0.11, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]);
    p.quad(m, [a[0], y1 - h * 0.11, 0], [b[0], y1 - h * 0.11, 0], [b[0], y1 - h * 0.11, b[1]], [a[0], y1 - h * 0.11, a[1]], 0.75);
  }
  for (const s of [-1, 1]) p.quad(m, [x + s * (f + 0.13), y1 - h * 0.11, s > 0 ? d + 0.17 : 0], [x + s * (f + 0.13), y1 - h * 0.11, s > 0 ? 0 : d + 0.17], [x + s * (f + 0.13), y1, s > 0 ? 0 : d + 0.17], [x + s * (f + 0.13), y1, s > 0 ? d + 0.17 : 0]);
  boss(p, m, x, y1 - h * 0.09, d + 0.08, 0.07, 0.07, 0.07);
}

/** capital of the towers' attic: a woman's head between two scrolls */
export function headCapital(p: Part, m: Mat, x: number, y0: number, y1: number, w: number, d: number): void {
  const h = y1 - y0;
  p.box(m, x - w / 2 - 0.02, x + w / 2 + 0.02, y0, y0 + 0.05, 0, d + 0.03);
  p.box(m, x - w / 2, x + w / 2, y0 + 0.05, y1 - 0.09, 0, d + 0.02);
  for (const s of [-1, 1]) {
    eye(p, m, x + s * w * 0.46, y1 - h * 0.38, d, w * 0.19, 0.12, 10);
    leaf(p, m, [x + s * w * 0.12, y0 + 0.06], [x + s * w * 0.44, y0 + h * 0.42], w * 0.3, d + 0.02, 0.08, s * 0.1);
    strip(p, m, [[x + s * w * 0.12, y1 - 0.15], [x + s * w * 0.3, y1 - 0.12], [x + s * w * 0.5, y1 - 0.16]], [0.05, 0.07, 0.06], d + 0.03, 0.05);
  }
  mask(p, m, x, y0 + h * 0.52, d + 0.02, h * 0.62);
  p.box(m, x - w * 0.62, x + w * 0.62, y1 - 0.09, y1, 0, d + 0.12);
}

/** keystone: a head on a tapering bracket under a small slab */
export function headKey(p: Part, m: Mat, x: number, y0: number, y1: number, w0: number, w1: number, z: number, d: number): void {
  const at = (y: number): number => (w0 + ((w1 - w0) * (y - y0)) / (y1 - y0)) / 2;
  const line: Pt2[] = [[y0, d * 0.5], [y0 + (y1 - y0) * 0.45, d * 0.62], [y1 - 0.2, d], [y1 - 0.1, d]];
  for (let i = 0; i + 1 < line.length; i++) {
    const [[a, e], [b, f]] = [line[i], line[i + 1]];
    p.quad(m, [x - at(a), a, z + e], [x + at(a), a, z + e], [x + at(b), b, z + f], [x - at(b), b, z + f], 0.94);
    p.quad(m, [x + at(a), a, z + e], [x + at(a), a, z], [x + at(b), b, z], [x + at(b), b, z + f], 0.9);
    p.quad(m, [x - at(a), a, z], [x - at(a), a, z + e], [x - at(b), b, z + f], [x - at(b), b, z], 0.9);
  }
  p.box(m, x - at(y0), x + at(y0), y0 - 0.05, y0, z, z + d * 0.55);
  p.box(m, x - w1 / 2 - 0.07, x + w1 / 2 + 0.07, y1 - 0.1, y1, z, z + d + 0.1);
  mask(p, m, x, y0 + (y1 - y0) * 0.5, z + d * 0.55, (y1 - y0) * 0.72);
  for (const s of [-1, 1]) strip(p, m, [[x + s * w0 * 0.42, y0 + 0.1], [x + s * w0 * 0.5, y0 + (y1 - y0) * 0.5], [x + s * w1 * 0.42, y1 - 0.14]], [0.05, 0.06, 0.09], z + d * 0.6, 0.05);
}

/** wrought railing of vine scrolls, w wide and h high round x; both sides are drawn, the bars are open */
export function vine(p: Part, x: number, w: number, y: number, h: number, z: number, m: Mat = C.gold): void {
  const q = new Part();
  const r = Math.min(h * 0.4, w * 0.12);
  const half = w / 2;
  const line = (o: Pt2[], a: number, b = a) => strip(q, m, o, o.map((_, i) => a + ((b - a) * i) / (o.length - 1)), -0.012, 0.028);
  const c = y + h * 0.46;
  for (const s of [-1, 1]) {
    const [x1, x2] = [s * half * 0.31, s * half * 0.74];
    line(spiral(x1, c, r, s > 0 ? 0.45 : 0.05, s * -1.75, 26), 0.042, 0.024);
    line(spiral(x2, c, r * 0.95, s > 0 ? 0.55 : 0.95, s * 1.75, 26), 0.042, 0.024);
    // shoots that leave the scrolls and fill the corners
    for (const [u, k] of [[x1, 1], [x2, -1]]) for (const [a, v] of [[0.12, 1], [0.38, -1], [0.62, 1], [0.88, -1]]) {
      const [e, g] = [Math.cos(a * Math.PI * 2), Math.sin(a * Math.PI * 2)];
      line(spiral(u + e * r * 1.22, c + g * r * 1.12, r * 0.2, a + 0.5, v * k * s * 1.1, 8), 0.026, 0.016);
      leaf(q, m, [u + e * r * 0.98, c + g * r * 0.98], [u + Math.cos((a + 0.07 * v) * 6.283) * r * 1.3, c + Math.sin((a + 0.07 * v) * 6.283) * r * 1.22], 0.55, 0.004, 0.025, 0.15 * v, true);
    }
    // stems from the middle post and between the scrolls
    line([[s * 0.02, y + 0.04], [s * half * 0.1, y + h * 0.16], [s * half * 0.13, y + h * 0.5], [x1 - s * r * 0.95, c + r * 0.3]], 0.04);
    for (const [u, v] of [[0.12, 0.3], [0.13, 0.55], [0.1, 0.75]]) leaf(q, m, [s * 0.03, y + h * (v - 0.12)], [s * half * u, y + h * v], 0.45, 0.006, 0.03, s * 0.2, true);
    line([[x1 + s * r * 0.8, c - r * 0.75], [(x1 + x2) / 2, c - r * 0.2], [x2 - s * r * 0.7, c + r * 0.72]], 0.04);
    line(spiral((x1 + x2) / 2 - s * 0.07, y + h * 0.86, r * 0.24, 0, s * 1.2, 9), 0.022);
    line(spiral((x1 + x2) / 2 + s * 0.08, y + h * 0.86, r * 0.24, 0.5, -s * 1.2, 9), 0.022);
    line(spiral((x1 + x2) / 2, y + h * 0.1, r * 0.26, 0.2, s * 1.2, 9), 0.022);
    line(spiral(s * half * 0.13, y + h * 0.9, r * 0.22, 0.6, -s * 1.1, 8), 0.02);
    // leaves with grapes in the scrolls
    for (const [u, k] of [[x1, 1], [x2, 1.1]]) for (let i = 0; i < 5; i++) { const a = i * 1.2566 + 0.3; leaf(q, m, [u, c], [u + Math.cos(a) * r * 0.5 * k, c + Math.sin(a) * r * 0.5 * k], 0.7, 0.004, 0.03, 0.1, true); }
    for (const [u, v] of [[x1, c - 0.03], [x2, c - 0.04]]) boss(q, m, u, v, 0.01, 0.035, 0.05, 0.045, 6);
  }
  q.box(m, -half, half, y, y + 0.03, -0.015, 0.02, true);
  q.box(m, -half, half, y + h * 0.88, y + h * 0.88 + 0.018, -0.01, 0.014, true);
  q.box(m, -half, half, y + h - 0.03, y + h, -0.025, 0.025, true);
  turned(q, m, [[0.022, y], [0.022, y + h * 0.3], [0.045, y + h * 0.42], [0.018, y + h * 0.55], [0.018, y + h * 0.84], [0.05, y + h * 0.9], [0.05, y + h * 0.96], [0, y + h]], 0, 0, 6, Math.PI * 2);
  // the back of the strips
  const n = q.tint.length;
  const back = new Part();
  for (let i = 0; i < n; i++) { const o = i * 9; const v = (k: number): V3 => [q.pos[o + k], q.pos[o + k + 1], Math.min(-0.012, q.pos[o + k + 2] - 0.02)]; if (q.slim[i] < 0.05 && q.slim[i] > 0) { back.tri(m, v(0), v(6), v(3), 0.9); back.slim[back.slim.length - 1] = q.slim[i]; } }
  p.add(q, x, 0, z);
  p.add(back, x, 0, z);
}

/** row of teeth along a line in plan: front, underside and cheeks */
export function teeth(p: Part, m: Mat, path: Pt2[], y0: number, y1: number, d0: number, d1: number, step: number, closed = false): void {
  const n = path.length;
  for (let i = 0; i < (closed ? n : n - 1); i++) p.on(path[i], path[(i + 1) % n], (q, l) => {
    if (l < step) return;
    const c = Math.round(l / step);
    q.detail(Math.max(0.05, step * 0.55), () => { for (let k = 0; k < c; k++) {
      const [a, b] = [((k + 0.22) * l) / c, ((k + 0.78) * l) / c];
      q.quad(m, [a, y0, d1], [b, y0, d1], [b, y1, d1], [a, y1, d1]);
      q.quad(m, [b, y0, d1], [b, y0, d0], [b, y1, d0], [b, y1, d1], 0.92);
      q.quad(m, [a, y0, d0], [a, y0, d1], [a, y1, d1], [a, y1, d0], 0.92);
      q.quad(m, [a, y0, d0], [b, y0, d0], [b, y0, d1], [a, y0, d1], 0.8);
    } });
  });
}

/** something set down at even steps along each stretch of a line */
export function along(p: Part, path: Pt2[], step: number, key: string, y: number, z: number, draw: (q: Part) => void): void {
  for (let i = 0; i + 1 < path.length; i++) p.on(path[i], path[i + 1], (q, l) => {
    if (l < step * 0.8) return;
    for (let k = 0, c = Math.round(l / step); k < c; k++) stamp(q, key, ((k + 0.5) * l) / c, y, z, draw);
  });
}

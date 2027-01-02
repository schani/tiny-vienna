import { ShapeUtils, Vector2 } from 'three';
import { FACES, type Face } from './faces.ts';
import { shade } from './lib/materials.ts';
import { applyR, applyXf, norm, type V3, type Xf } from './lib/math.ts';
import type { MeshData, Sculpt } from './lib/sculpt.ts';

type P2 = [number, number];
/** closed outline in cap heights; `round[i]`: the curve runs smoothly through point i */
interface Loop { pts: P2[]; round: boolean[] }
interface Glyph { wide: number; loops: Array<{ rim: Loop; holes: Loop[] }>; left: number[]; right: number[] }

export interface Hand {
  /** typeface, default roman */
  face?: Face;
  /** how far the letters stand out, metres; 0 = chiselled: flat, but shaded like a V-shaped groove */
  depth?: number;
  /** extra space between letters, in cap heights */
  track?: number;
  /** lower case as capitals of this relative size */
  small?: number;
  /** strokes thickened on every side, in cap heights */
  fat?: number;
  /** wall bulging toward the viewer with this radius, line centred on its foremost point */
  bend?: number;
  /** depth of an uneven wall at x, y, added to that of the line */
  on?: (x: number, y: number) => number;
}

const area = (p: P2[]) => p.reduce((a, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return a + x * v - u * y; }, 0) / 2;
const inside = ([x, y]: P2, p: P2[]) => {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) c = !c;
  return c;
};
/** the outline without the points it can miss by no more than e */
function thin(p: P2[], e: number): P2[] {
  const out: P2[] = [];
  for (let i = 0; i < p.length; ) {
    const [ax, ay] = p[i];
    let j = i + 1;
    out.push(p[i]);
    for (; j < p.length; j++) {
      const [bx, by] = p[(j + 1) % p.length], d = Math.hypot(bx - ax, by - ay);
      if (p.slice(i + 1, j + 1).some(([x, y]) => { const u = ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / d; return !(u > 0 && u < d) || Math.abs((bx - ax) * (y - ay) - (by - ay) * (x - ax)) / d > e; })) break;
    }
    i = j;
  }
  return out;
}
const SLICES = 12;
const made = new Map<string, Glyph>();

/** outline of one letter, its curves flattened to within `tol` cap heights */
function glyph(face: Face, ch: string, tol: number, fat: number): Glyph {
  const key = `${face}${ch}${tol.toPrecision(2)}/${fat}`;
  const old = made.get(key);
  if (old) return old;
  const { cap, glyphs } = FACES[face];
  const found = glyphs[ch];
  if (!found) throw new Error(`No "${ch}" in the face ${face}`);
  const t = found[1].split(' ');
  const loops: Loop[] = [];
  let l: P2[] = [];
  const close = () => {
    const pts = thin(l.filter((p, i) => { const q = l[(i + 1) % l.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > tol * 0.5; }), tol * 0.6);
    if (pts.length > 2) loops.push({ pts, round: [] });
    l = [];
  };
  const num = (i: number) => Number(t[i]) / cap;
  for (let i = 0; i < t.length; ) {
    const c = t[i++];
    if (c === 'm') { close(); l.push([num(i), num(i + 1)]); i += 2; }
    else if (c === 'l') { l.push([num(i), num(i + 1)]); i += 2; }
    else if (c === 'q' || c === 'b') {
      // end point first, then the control points
      const [a, e] = [l[l.length - 1], [num(i), num(i + 1)] as P2];
      const k = Array.from({ length: c === 'q' ? 1 : 2 }, (_, j): P2 => [num(i + 2 + j * 2), num(i + 3 + j * 2)]);
      i += 2 + k.length * 2;
      const [p, q] = [k[0], k[k.length - 1]];
      const off = Math.max(Math.hypot(a[0] - 2 * p[0] + q[0], a[1] - 2 * p[1] + q[1]), Math.hypot(p[0] - 2 * q[0] + e[0], p[1] - 2 * q[1] + e[1]), c === 'q' ? Math.hypot(a[0] - 2 * p[0] + e[0], a[1] - 2 * p[1] + e[1]) : 0);
      const n = Math.max(1, Math.ceil(Math.sqrt((off * (c === 'q' ? 0.25 : 0.75)) / tol)));
      for (let j = 1; j <= n; j++) {
        const [u, v] = [j / n, 1 - j / n];
        l.push([0, 1].map((d) => (c === 'q' ? v * v * a[d] + 2 * u * v * p[d] + u * u * e[d] : v ** 3 * a[d] + 3 * v * v * u * p[d] + 3 * v * u * u * q[d] + u ** 3 * e[d])) as P2);
      }
    }
  }
  close();
  // ink on the left of every outline
  const main = Math.sign(loops.map((o) => area(o.pts)).reduce((a, b) => (Math.abs(b) > Math.abs(a) ? b : a), 0)) || 1;
  for (const o of loops) {
    if (main < 0) o.pts.reverse();
    const { pts } = o, N = pts.length;
    const dir = pts.map((p, i) => { const q = pts[(i + 1) % N], d = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / d, (q[1] - p[1]) / d] as P2; });
    o.round = pts.map((_, i) => { const [a, b] = [dir[(i + N - 1) % N], dir[i]]; return a[0] * b[0] + a[1] * b[1] > 0.76; });
    if (fat) o.pts = pts.map(([x, y], i) => {
      const [a, b] = [dir[(i + N - 1) % N], dir[i]], k = fat / Math.max(0.35, 1 + a[0] * b[0] + a[1] * b[1]);
      return [x + (a[1] + b[1]) * k, y - (a[0] + b[0]) * k];
    });
  }
  const rims = loops.filter((o) => area(o.pts) > 0).map((rim) => ({ rim, holes: [] as Loop[] })).sort((a, b) => area(a.rim.pts) - area(b.rim.pts));
  for (const h of loops) if (area(h.pts) < 0) rims.find((r) => inside(h.pts[0], r.rim.pts))?.holes.push(h);
  const wide = Number(found[0]) / cap;
  // free space beside the letter at several heights, for even spacing
  const [left, right] = [new Array(SLICES).fill(wide), new Array(SLICES).fill(wide)];
  for (const { rim: { pts } } of rims) pts.forEach((p, i) => {
    const q = pts[(i + 1) % pts.length];
    for (let j = 0; j < SLICES; j++) {
      const y = (j + 0.5) / SLICES;
      if (p[1] > y === q[1] > y) continue;
      const x = p[0] + ((q[0] - p[0]) * (y - p[1])) / (q[1] - p[1]);
      left[j] = Math.min(left[j], x); right[j] = Math.min(right[j], wide - x);
    }
  });
  const g = { wide, loops: rims, left, right };
  made.set(key, g);
  return g;
}

const isCap = (c: string) => /[A-ZÄÖÜÆ]/.test(c);
/** correction that brings two capitals as close as two upright stems */
function kern(a: Glyph, b: Glyph, HH: number) {
  const gaps = a.right.map((r, i) => r + b.left[i]);
  const mean = gaps.reduce((s, g) => s + Math.min(g, HH + 0.4), 0) / SLICES;
  return Math.max(-0.75 * Math.max(0, mean - HH), HH * 0.45 - Math.min(...gaps));
}

type Set1 = { g: Glyph; x: number; k: number };
/** letters of a line with their places, in cap heights */
function setting(str: string, tol: number, o: Hand): { set: Set1[]; wide: number } {
  const { face = 'roman', track = 0, small, fat = 0 } = o;
  const H = glyph(face, face === 'textura' ? 'n' : 'H', tol, fat);
  const HH = H.left[5] + H.right[5];
  const set: Set1[] = [];
  let x = 0, prev: (Set1 & { c: string }) | null = null;
  for (const c0 of str) {
    const low = small !== undefined && c0 !== c0.toUpperCase();
    const c = low ? c0.toUpperCase() : c0, k = low ? small : 1;
    const it = { g: glyph(face, c, tol / k, fat), x, k, c };
    if (prev && face !== 'textura' && prev.k === k && isCap(prev.c) && isCap(c)) it.x = x += kern(prev.g, it.g, HH) * k;
    set.push(it);
    x += it.g.wide * k + track;
    prev = it;
  }
  const [a, b] = [set[0], set[set.length - 1]];
  const l = Math.min(...a.g.left) * a.k, r = Math.min(...b.g.right) * b.k;
  for (const it of set) it.x -= l;
  return { set, wide: x - track - l - r };
}
const fine = (h: number) => Math.max(0.0008, Math.min(0.0015, h * 0.008)) / h;
/** width of a line of capital height h */
export const measure = (str: string, h: number, o: Hand = {}) => setting(str, fine(h), o).wide * h;

/** hand whose letters stand so far apart that the line is w wide */
export const spaced = (str: string, h: number, w: number, o: Hand): Hand => ({ ...o, track: Math.max(0, (w - measure(str, h, o)) / h / (str.length - 1)) });

/**
 * One line of real letters on a wall facing +Z, in the near mesh only; p = middle of the line at half capital height, h = capital height.
 * w: the line is set to this width; negative = at most this wide, first narrowed a little, then made smaller. Not inside `nearOnly`.
 */
export function letter(s: Sculpt, str: string, p: V3, h: number, w: number | undefined, m: string, o: Hand = {}) {
  const xf = s['xf'] as Xf;
  const { set, wide } = setting(str, fine(h * xf.s), o);
  let f = 1;
  if (w !== undefined && w > 0) f = w / (wide * h);
  else if (w !== undefined && -w < wide * h) { f = Math.max(0.86, -w / (wide * h)); h *= Math.min(1, -w / (wide * h * f)); }
  const outlines: Loop[][] = [];
  for (const { g, x: x0, k } of set) for (const { rim, holes } of g.loops)
    outlines.push([rim, ...holes].map(({ pts, round }) => ({
      pts: pts.map(([x, y]): P2 => [((x0 + x * k) - wide / 2) * h * f, (y * k - .5) * h]), round,
    })));
  castLetters(s, outlines, p, m, o);
}

/** Traced metal letters, in metres from p. Each rim is followed by its counters. */
export function tracedLetters(s: Sculpt, paths: P2[][][], p: V3, m: string, depth: number) {
  const outlines = paths.map(g => g.map((pts, i) => ({
    pts: (area(pts) > 0) === (i === 0) ? pts : [...pts].reverse(),
    round: pts.map(() => false),
  })));
  castLetters(s, outlines, p, m, { depth });
}

function castLetters(s: Sculpt, outlines: Loop[][], p: V3, m: string, o: Hand) {
  const xf = s['xf'] as Xf;
  const { depth = 0, bend, on } = o;
  const M = s['hardFine'] as MeshData;
  const vertex = (x: number, y: number, z: number, n: V3, ao: number) => {
    let q: V3 = [x, y, z], d = n;
    if (bend) {
      const a = x / bend, [c, e] = [Math.cos(a), Math.sin(a)];
      q = [e * (bend + z), y, c * (bend + z) - bend];
      d = [n[0] * c + n[2] * e, n[1], n[2] * c - n[0] * e];
    }
    const N = norm(applyR(xf.r, d));
    M.pos.push(...applyXf(xf, [q[0] + p[0], q[1] + p[1], q[2] + p[2] + (on ? on(q[0] + p[0], q[1] + p[1]) : 0)]));
    M.nrm.push(...N);
    M.col.push(...shade(m, ao, N[1]));
    return M.pos.length / 3 - 1;
  };
  for (const loops of outlines) {
    const at = loops.map(loop => loop.pts);
    // outward directions of the sides
    const out = at.map((pts) => pts.map((a, i): P2 => { const b = pts[(i + 1) % pts.length], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / d, (a[0] - b[0]) / d]; }));
    const between = (l: number, i: number): P2 => { const N = at[l].length, [a, b] = [out[l][(i + N - 1) % N], out[l][i]], d = Math.hypot(a[0] + b[0], a[1] + b[1]) || 1; return [(a[0] + b[0]) / d, (a[1] + b[1]) / d]; };
    const top: number[] = [];
    at.forEach((pts, l) => pts.forEach(([x, y], i) => {
      const n = between(l, i);
      top.push(depth ? vertex(x, y, depth, [0, 0, 1], 1) : vertex(x, y, 0, [-n[0] * 0.75, -n[1] * 0.75, 0.66], 1));
    }));
    const flat = at.flat();
    const [a, ...b] = at.map((pts) => pts.map(([x, y]) => new Vector2(x, y)));
    for (const [i, j, q] of ShapeUtils.triangulateShape(a, b) as Array<[number, number, number]>) {
      const turn = (flat[j][0] - flat[i][0]) * (flat[q][1] - flat[i][1]) - (flat[q][0] - flat[i][0]) * (flat[j][1] - flat[i][1]);
      M.idx.push(top[i], top[turn > 0 ? j : q], top[turn > 0 ? q : j]);
    }
    if (depth) at.forEach((pts, l) => {
      const side = (i: number, d: P2) => [vertex(...pts[i], -0.001, [d[0], d[1], 0], 0.82), vertex(...pts[i], depth, [d[0], d[1], 0], 0.96)];
      const N = pts.length;
      const soft = pts.map((_, i) => (loops[l].round[i] ? side(i, between(l, i)) : null));
      for (let i = 0; i < N; i++) {
        const j = (i + 1) % N;
        const [a0, a1] = soft[i] ?? side(i, out[l][i]), [b0, b1] = soft[j] ?? side(j, out[l][i]);
        M.idx.push(a0, b0, b1, a0, b1, a1);
      }
    });
  }
}

/** several lines: [text, capital height, middle y, width as in `letter`] */
export function inscribe(s: Sculpt, rows: Array<[string, number, number, number?]>, z: number, m: string, o: Hand = {}, x = 0) {
  for (const [t, h, y, w] of rows) letter(s, t, [x, y, z], h, w, m, o);
}
/** lines spread evenly between two heights, each as wide as given: [text, relative height, width] */
export const spread = (rows: Array<[string, number, number]>, y0: number, y1: number, lead = 1.38) => {
  const u = (y0 - y1) / rows.reduce((a, r) => a + r[1] * lead, 0);
  let y = y0;
  return rows.map(([t, h, w]): [string, number, number, number] => { y -= h * lead * u; return [t, h * u, y + (h * lead * u) / 2, w]; });
};

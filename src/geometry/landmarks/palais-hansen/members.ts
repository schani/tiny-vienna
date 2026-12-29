import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { mould } from '../parlament/order';

/**
 * Members of the Palais Hansen (Theophil Hansen, 1869–1873): ochre stone over a rock-faced ground floor, brick between the storeys' orders.
 * Heights and axes come from Commons "Wien 01 Palais Hansen b" (straight on) and from a camera fitted to "Schottenring 20-26".
 */

export const STONE = '#e2ca9c';
export const ROUGH = '#dbc08e';
export const JOINT = '#a8936b';
export const SHADE = '#c9b48b';
/** wall behind the rough stones, seen in their joints */
export const BEHIND = '#b39d72';
export const CARVED = '#ead7b0';
export const BRICK = '#bb7054';
export const FRAME = '#4b3b30';
export const GLASS = '#46545e';
export const SLATE = 'scale#d0cfc9';
export const SHEET = 'seam#a9adab';
export const LEAD = '#8d9290';
export const IRON = '#2f3231';
export const WHITE = '#eceae3';

/** levels, metres over the street in front of the left tower */
export const L = { foot: -1.7, rough: 7.98, belt: 8.5, sill1: 9.25, cap1: 12.25, belt2: 13.35, sill2: 14.1, sill3: 18.7, wing: 22.0, eave: 23.3, band: 22.2, loft: 23.1, beam: 25.62, crown: 27.85, attic: 29.9 };

export const rnd = (a: number, b: number): number => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };

const kept = new Map<string, Part>();
/** draws a repeated member once */
export function once(key: string, draw: (p: Part) => void): Part {
  let p = kept.get(key);
  if (!p) { kept.set(key, (p = new Part())); draw(p); }
  return p;
}

/** flat ring or disc with its outer edge, seen from the front */
export function hoop(p: Part, m: Mat, x: number, y: number, r0: number, r1: number, z0: number, z1: number, n: number, a0 = 0, a1 = Math.PI * 2, light = 1) {
  const at = (r: number, i: number, z: number): V3 => { const a = a0 + ((a1 - a0) * i) / n; return [x + Math.cos(a) * r, y + Math.sin(a) * r, z]; };
  p.curve(() => {
    for (let i = 0; i < n; i++) {
      if (r0) p.quad(m, at(r0, i, z1), at(r1, i, z1), at(r1, i + 1, z1), at(r0, i + 1, z1), light);
      else p.tri(m, [x, y, z1], at(r1, i, z1), at(r1, i + 1, z1), light);
      if (z1 - z0 > 0.02) p.quad(m, at(r1, i, z1), at(r1, i, z0), at(r1, i + 1, z0), at(r1, i + 1, z1), light);
    }
  });
}
/** upright strip whose ends are hidden by what lies on it */
export function strip(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, z: number) {
  p.flat(m, x0, x1, y0, y1, z);
  p.quad(m, [x0, y0, 0], [x0, y0, z], [x0, y1, z], [x0, y1, 0], 0.95);
  p.quad(m, [x1, y0, z], [x1, y0, 0], [x1, y1, 0], [x1, y1, z], 0.95);
}
/** two casements under a fixed light */
export function sash(p: Part, o: Win, z: number, two = true) {
  p.pane(o, z, FRAME, 1, 0, 0.08, GLASS);
  if (two) p.flat(FRAME, o.x - 0.05, o.x + 0.05, o.lo + 0.06, o.hi - 0.06, z + 0.052);
}

/** the pavement climbs by about two metres from the left corner to the right one */
export const ground = (x: number): number => Math.max(-0.5, Math.min(1.5, 0.3 + 0.02 * (x + 10)));

/** stone with a rough swelling face; every one is a little different */
export function pillow(p: Part, x0: number, x1: number, y0: number, y1: number, z: number, d: number, m: Mat = ROUGH, plain = false) {
  const k = rnd(x0 * 3 + y0, y0 * 7 + x1);
  const [e, f] = [plain ? 0.01 : Math.min(0.07, (x1 - x0) / 4), 0.06];
  const t = z + d * (0.75 + 0.5 * k);
  const light = 0.95 + 0.1 * rnd(y0 * 5, x0);
  const a: V3[] = [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]];
  const b: V3[] = [[x0 + e, y0 + f, t], [x1 - e, y0 + f, t - 0.02 * k], [x1 - e, y1 - f, t], [x0 + e, y1 - f, t - 0.015]];
  p.quad(m, b[0], b[1], b[2], b[3], light);
  // in the side streets the narrow flanks towards the next stone are left out
  for (let i = 0; i < 4; i++) if (plain ? i === 2 : i > 0) p.quad(m, a[i], a[(i + 1) % 4], b[(i + 1) % 4], b[i], light);
}

const ROW = 0.345;
/** first course that lies wholly over the smooth plinth */
export const plinthTop = (g: number): number => L.rough - ROW * Math.floor((L.rough - g - 1.35) / ROW);

/** rock-faced courses round openings; each hole is a rectangle or an arch with its ring of wedges */
export function rough(p: Part, x0: number, x1: number, y0: number, holes: Win[], z = 0, plain = false) {
  const n = Math.round((L.rough - y0) / ROW);
  for (let r = 0; r < n; r++) {
    const [a, b] = [y0 + r * ROW + 0.012, y0 + (r + 1) * ROW - 0.012];
    let runs: Pt2[] = [[x0, x1]];
    for (const o of holes) {
      if (b <= o.lo || a >= o.hi) continue;
      const c = o.hi - o.w / 2;
      const w = o.arch && a > c ? Math.sqrt(Math.max(0, (o.w / 2) ** 2 - (a - c) ** 2)) : o.w / 2;
      runs = runs.flatMap(([s, e]): Pt2[] => [[s, Math.min(e, o.x - w)], [Math.max(s, o.x + w), e]]).filter(([s, e]) => e - s > 0.12);
    }
    for (const [s, e] of runs) {
      const k = Math.max(1, Math.round((e - s) / (plain ? 1.8 : 1.1)));
      const off = r % 2 && k > 1 ? (e - s) / k / 2 : 0;
      const cuts = [s, ...Array.from({ length: k - 1 + (off ? 1 : 0) }, (_, i) => s + ((i + (off ? 0 : 1)) * (e - s)) / k + off), e];
      for (let i = 0; i + 1 < cuts.length; i++) pillow(p, cuts[i] + 0.012, cuts[i + 1] - 0.012, a, b, z, 0.075, ROUGH, plain);
    }
  }
}

/** ring of rough wedges over an arch, with a keystone */
export function wedges(p: Part, x: number, y: number, r0: number, r1: number, z: number, n = 13, plain = false) {
  for (let i = 0; i < n; i++) {
    const [a, b] = [0, 1].map((k) => Math.PI - (Math.PI * (i + k + (k ? -0.04 : 0.04))) / n);
    const key = i === (n - 1) / 2;
    const out = key ? r1 + 0.12 : r1 - 0.09 * ((i + 1) % 2);
    const at = (r: number, t: number, d: number): V3 => [x + Math.cos(t) * r, y + Math.sin(t) * r, z + d];
    const d = key ? 0.24 : 0.12 + 0.04 * rnd(i, x);
    const m = (b - a) * (plain ? 0.04 : 0.12);
    const [o, f] = [[at(r0, a, 0), at(out, a, 0), at(out, b, 0), at(r0, b, 0)], [at(r0 + 0.05, a + m, d), at(out - 0.06, a + m, d), at(out - 0.06, b - m, d), at(r0 + 0.05, b - m, d)]];
    const c: Mat = key ? STONE : ROUGH;
    p.quad(c, f[0], f[1], f[2], f[3], 0.88 + 0.22 * rnd(i, x * 3));
    for (let k = 0; k < 4; k++) if (!plain || k === 1) p.quad(c, o[k], o[(k + 1) % 4], f[(k + 1) % 4], f[k], 0.95);
  }
}

/** brick wall with openings; their reveals belong to the stone frames */
export function brick(p: Part, x0: number, x1: number, y0: number, y1: number, wins: Win[]) {
  let x = x0;
  for (const o of wins) {
    const [l, r] = [o.x - o.w / 2 - 0.05, o.x + o.w / 2 + 0.05];
    p.flat(BRICK, x, l, y0, y1, 0);
    p.flat(BRICK, l, r, y0, o.lo, 0);
    p.flat(BRICK, l, r, o.hi + 0.05, y1, 0);
    x = r;
  }
  p.flat(BRICK, x, x1, y0, y1, 0);
}
/** stone lining of a window from the face d back to the glass */
export function lining(p: Part, o: Win, d: number, back = -0.26) {
  const [l, r] = [o.x - o.w / 2, o.x + o.w / 2];
  p.quad(STONE, [l, o.lo, d], [l, o.lo, back], [l, o.hi, back], [l, o.hi, d], 0.8);
  p.quad(STONE, [r, o.lo, back], [r, o.lo, d], [r, o.hi, d], [r, o.hi, back], 0.8);
  p.quad(STONE, [l, o.lo, d], [r, o.lo, d], [r, o.lo, back], [l, o.lo, back]);
  p.quad(STONE, [l, o.hi, back], [r, o.hi, back], [r, o.hi, d], [l, o.hi, d], 0.7);
}

/** corner stones, long and short in turn; s = 1 runs to the right of x */
export function quoins(p: Part, x: number, s: 1 | -1, y0: number, y1: number, plain = false) {
  const n = Math.round((y1 - y0) / 0.42);
  const h = (y1 - y0) / n;
  for (let i = 0; i < n; i++) {
    const w = i % 2 ? 0.55 : 0.92;
    pillow(p, s > 0 ? x : x - w, s > 0 ? x + w : x, y0 + i * h + 0.012, y0 + (i + 1) * h - 0.012, 0, 0.085, STONE, plain);
  }
}

/** baluster of which only the front is drawn */
export function vase(p: Part, x: number, z: number, y0: number, y1: number, r: number, m: Mat = STONE) {
  const h = y1 - y0;
  const rows: Pt2[] = [[r * 0.7, 0], [r, 0.3], [r * 0.45, 1]];
  p.detail(0.16, () => p.curve(() => {
    const at = (i: number, [q, t]: Pt2): V3 => { const a = -1.5 + 1.5 * i; return [x + Math.sin(a) * q, y0 + t * h, z + Math.cos(a) * q]; };
    for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i < 2; i++) p.quad(m, at(i, rows[j]), at(i + 1, rows[j]), at(i + 1, rows[j + 1]), at(i, rows[j + 1]));
  }));
}

/** two volutes and the cushion between them */
export function volutes(p: Part, x: number, y: number, z0: number, z1: number, w: number, r: number, eyes = false) {
  p.box(CARVED, x - w, x + w, y - r * 0.2, y + r, z0, z1 - 0.01);
  for (const s of [-1, 1]) { hoop(p, CARVED, x + s * w, y, 0, r, z0, z1, eyes ? 7 : 5); if (eyes) hoop(p, SHADE, x + s * w, y, 0, r * 0.45, z1, z1 + 0.012, 5); }
}

/** fluted Ionic column of the porticos, seen from outside */
export function column(p: Part, x: number, z: number, y0: number, y1: number, r: number) {
  p.add(once(`col${y0}|${y1}|${r}`, (q) => {
    q.box(STONE, -r * 1.35, r * 1.35, y0, y0 + r * 0.4, -r * 1.35, r * 1.35, true);
    const rows: Pt2[] = [[r * 1.36, y0 + r * 0.4], [r * 1.3, y0 + r * 0.75], [r, y0 + r * 1.1], [r * 0.85, y1 - r * 1.2]];
    q.curve(() => { const at = (i: number, [k, y]: Pt2): V3 => { const a = -2.1 + 0.7 * i; return [Math.sin(a) * k, y, Math.cos(a) * k]; }; for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) q.quad(STONE, at(i, rows[j]), at(i + 1, rows[j]), at(i + 1, rows[j + 1]), at(i, rows[j + 1])); });
    // flutes
    for (const a of [-1.0, -0.33, 0.33, 1.0]) {
      const at = (d: number, k: number, y: number): V3 => [Math.sin(a + d) * k * 1.0, y, Math.cos(a + d) * k * 1.0];
      q.quad(JOINT, at(-0.09, r, y0 + r * 1.6), at(0.09, r, y0 + r * 1.6), at(0.09, r * 0.86, y1 - r * 1.6), at(-0.09, r * 0.86, y1 - r * 1.6), 0.95);
    }
    volutes(q, 0, y1 - r * 0.85, -r * 0.8, r * 1.12, r * 0.95, r * 0.55, true);
    q.box(STONE, -r * 1.3, r * 1.3, y1 - r * 0.34, y1, -r * 1.2, r * 1.2, true);
  }), x, 0, z);
}

/** flat frame with a raised outer edge */
function frame(p: Part, o: Win, w: number, d: number) {
  const [l, r2] = [-o.w / 2, o.w / 2];
  for (const [a, b, c, e] of [[l - w, l, o.lo, o.hi], [r2, r2 + w, o.lo, o.hi], [l - w, r2 + w, o.hi, o.hi + w]]) if (c === o.lo) strip(p, STONE, a, b, c, e, d); else p.box(STONE, a, b, c, e, 0, d);
  for (const [a, b, c, e] of [[l - 0.055, l - 0.035, o.lo, o.hi], [r2 + 0.035, r2 + 0.055, o.lo, o.hi], [l - 0.055, r2 + 0.055, o.hi + 0.035, o.hi + 0.055]]) p.flat(JOINT, a, b, c, e, d + 0.004);
  lining(p, o, d);
}
const casement = (p: Part, o: Win, z = -0.24) => sash(p, o, z);

export const W1 = { w: 1.2, lo: L.sill1, hi: 11.64 };
/** window of the first floor: Ionic pilasters under a beam that meets the belt, balusters below */
export function first(p: Part, x: number, plain = false) {
  p.add(once(plain ? 'first0' : 'first', (q) => {
    frame(q, { x: 0, ...W1 }, 0.2, 0.09);
    if (plain) return;
    q.box(STONE, -0.8, 0.8, 11.84, 12.0, 0, 0.05);
    for (const s of [-1, 1]) {
      const c = s * 0.99;
      strip(q, STONE, c - 0.24, c + 0.24, L.belt, L.sill1, 0.26);
      q.box(STONE, c - 0.21, c + 0.21, L.sill1, L.sill1 + 0.14, 0, 0.2);
      strip(q, STONE, c - 0.17, c + 0.17, L.sill1 + 0.14, 12.02, 0.15);
      volutes(q, c, 12.06, 0, 0.21, 0.15, 0.1);
      q.box(STONE, c - 0.23, c + 0.23, 12.14, L.cap1, 0, 0.21);
    }
    q.box(STONE, -1.2, 1.2, L.cap1, 12.5, 0, 0.18);
    q.box(STONE, -1.17, 1.17, 12.5, 12.95, 0, 0.14);
    q.box(STONE, -0.75, 0.75, L.sill1 - 0.12, L.sill1, 0, 0.24);
    q.flat(SHADE, -0.75, 0.75, L.belt, L.sill1 - 0.12, 0.02);
    for (let i = 0; i < 5; i++) vase(q, (i - 2) * 0.27, 0.12, L.belt + 0.05, L.sill1 - 0.12, 0.095);
  }), x, 0, 0);
  casement(p, { x, ...W1 });
}

export const W2 = { w: 1.2, lo: L.sill2, hi: 16.4 };
/** window of the second floor: gable, balusters */
export function second(p: Part, x: number, plain = false) {
  p.add(once(plain ? 'second0' : 'second', (q) => {
    frame(q, { x: 0, ...W2 }, 0.24, 0.1);
    if (plain) return;
    q.box(STONE, -0.82, 0.82, 16.64, 16.86, 0, 0.09);
    q.hood(STONE, 0, 0.98, 16.86, 0, 1, 0.34, 0.36);
    q.box(STONE, -0.98, 0.98, L.sill2 - 0.12, L.sill2, 0, 0.26);
    q.box(STONE, -0.95, 0.95, L.belt2, L.belt2 + 0.08, 0, 0.22);
    q.flat(SHADE, -0.7, 0.7, L.belt2, L.sill2 - 0.12, 0.02);
    for (const s of [-1, 1]) strip(q, STONE, s * 0.81 - 0.13, s * 0.81 + 0.13, L.belt2 + 0.08, L.sill2 - 0.12, 0.2);
    for (let i = 0; i < 5; i++) vase(q, (i - 2) * 0.26, 0.1, L.belt2 + 0.08, L.sill2 - 0.12, 0.09);
  }), x, 0, 0);
  casement(p, { x, ...W2 });
}

export const W3 = { w: 1.15, lo: L.sill3, hi: 20.8 };
/** window of the third floor: eared frame, straight hood */
export function third(p: Part, x: number) {
  p.add(once('third', (q) => {
    frame(q, { x: 0, ...W3 }, 0.24, 0.1);
    q.box(STONE, -0.88, 0.88, L.sill3 - 0.13, L.sill3, 0, 0.2);
    for (const s of [-1, 1]) { strip(q, STONE, s * 0.87 - 0.08, s * 0.87 + 0.08, 20.75, 21.05, 0.1); strip(q, STONE, s * 0.8 - 0.14, s * 0.8 + 0.14, 18.38, 18.57, 0.1); }
    q.box(STONE, -0.8, 0.8, 21.04, 21.26, 0, 0.07);
    q.hood(STONE, 0, 0.94, 21.26, 0, 0, 0.34);
  }), x, 0, 0);
  casement(p, { x, ...W3 });
}

/** mezzanine light in its frame, over an arch */
export const MEZZ = { w: 0.94, lo: 6.7, hi: 7.26 };
export function mezz(p: Part, x: number) {
  for (const k of [-0.57, 0.57]) strip(p, STONE, x + k - 0.1, x + k + 0.1, MEZZ.lo, MEZZ.hi, 0.1);
  p.box(STONE, x - 0.67, x + 0.67, MEZZ.hi, MEZZ.hi + 0.2, 0, 0.1);
  p.box(STONE, x - 0.72, x + 0.72, MEZZ.lo - 0.14, MEZZ.lo, 0, 0.12);
  p.pane({ x, ...MEZZ }, -0.24, FRAME, 2, 1, 0.07, GLASS);
}

export type Gate = 'shop' | 'door' | 'gate';
export const ARCH = { shop: { r: 0.84, spring: 4.7 }, door: { r: 1.05, spring: 4.62 }, gate: { r: 1.22, spring: 4.7 } };
/** arched opening of the ground floor with its smooth edge, wedges and glazing; g is the pavement */
export function arched(p: Part, x: number, g: number, kind: Gate, plain = false) {
  const { r, spring } = ARCH[kind];
  const o: Win = { x, w: 2 * r, lo: g + 0.02, hi: spring + r, arch: true };
  p.add(once(`arch${kind}${plain}`, (q) => {
    hoop(q, STONE, 0, spring, r, r + 0.24, 0, 0.09, 12, 0, Math.PI);
    wedges(q, 0, spring, r + 0.25, r + 0.92, 0, kind === 'shop' ? (plain ? 11 : 13) : 15, plain);
  }), x, 0, 0);
  for (const s of [-1, 1]) {
    const [a, b] = [x + s * r, x + s * (r + 0.24)];
    strip(p, STONE, Math.min(a, b), Math.max(a, b), g - 0.3, spring, 0.09);
  }
  const z = -0.34;
  if (kind === 'shop') {
    const m = '#5f5a50';
    p.pane({ x, w: 2 * r, lo: g + 0.5, hi: 3.78 }, z, m, 1, 1, 0.08, GLASS);
    p.pane({ x, w: 2 * r - 0.1, lo: 3.86, hi: spring }, z, m, 1, 1, 0.02, GLASS);
    hoop(p, 'glass' + GLASS, x, spring, 0, r - 0.05, z, z + 0.01, 10, 0, Math.PI);
    hoop(p, m, x, spring, r - 0.08, r, z, z + 0.05, 10, 0, Math.PI);
    p.flat(m, x - 0.04, x + 0.04, g + 0.5, spring + r - 0.04, z + 0.055);
    p.box('#bba982', x - r, x + r, g - 0.3, g + 0.5, z, z + 0.12);
    p.box(m, x - r, x + r, 3.74, 3.86, z, z + 0.08);
    return;
  }
  p.pane({ ...o, lo: 3.55 }, z, '#4c4a46', kind === 'gate' ? 4 : 1, 1, 0.09, GLASS);
  p.box(kind === 'gate' ? '#c9c2b4' : '#3d3a37', x - r, x + r, 3.35, 3.55, z, z + 0.16);
  // leaves of glass between dark stiles
  const n = kind === 'gate' ? 4 : 2;
  for (let i = 0; i < n; i++) {
    const w = (2 * r) / n;
    p.pane({ x: x - r + (i + 0.5) * w, w: w - 0.02, lo: g + 0.02, hi: 3.35 }, z + (i % 3 ? 0.03 : 0), kind === 'gate' ? '#6b655c' : '#2f2c2a', 1, 1, 0.09, GLASS);
    if (i && i < n) p.box('metal#b8b4a8', x - r + i * w - 0.09, x - r + i * w - 0.06, g + 0.75, g + 1.75, z + 0.08, z + 0.12);
  }
  p.box('#b9a987', x - r, x + r, g - 0.4, g + 0.02, z - 0.1, 0.05);
}

/** bracket with a rolled foot under a cornice, y1 is its upper edge */
export function bracket(p: Part, x: number, y1: number, h: number, w: number, d: number, m: Mat = STONE) {
  p.add(once(`br${h}|${w}|${d}`, (q) => {
    const o: Pt2[] = [[0, -h], [d * 0.34, -h * 0.9], [d * 0.5, -h * 0.5], [d, -h * 0.4], [d, 0]];
    for (let i = 0; i + 1 < o.length; i++) q.quad(m, [-w / 2, o[i][1], o[i][0]], [w / 2, o[i][1], o[i][0]], [w / 2, o[i + 1][1], o[i + 1][0]], [-w / 2, o[i + 1][1], o[i + 1][0]]);
    for (const s of [-1, 1]) for (let i = 0; i + 1 < o.length; i++) {
      const [a, b, c]: V3[] = [[(s * w) / 2, 0, 0], [(s * w) / 2, o[i][1], o[i][0]], [(s * w) / 2, o[i + 1][1], o[i + 1][0]]];
      if (s < 0) q.tri(m, a, b, c, 0.9); else q.tri(m, a, c, b, 0.9);
    }
  }), x, y1, 0);
}

/** tendrils growing from a vase, in a sunk upright field */
export function candelabrum(p: Part, x: number, y0: number, y1: number, w: number, z = 0) {
  const h = y1 - y0;
  p.add(once(`cand${h.toFixed(2)}|${w}`, (q) => {
    const f = mould([[0, 0.05 * h, 0, 0.16 * h, w * 0.3, w * 0.1], [0, 0.2 * h, 0, 0.34 * h, w * 0.12, w * 0.24], [0, 0.4 * h, 0, 0.62 * h, w * 0.05, w * 0.05], [0, 0.66 * h, 0, 0.76 * h, w * 0.14, w * 0.2], [0, 0.8 * h, 0, 0.93 * h, w * 0.12, w * 0.05]], 0.15, [[-w * 0.24, 0.5 * h, w * 0.17, 1], [w * 0.24, 0.5 * h, w * 0.17, -1], [-w * 0.25, 0.84 * h, w * 0.14, -1], [w * 0.25, 0.84 * h, w * 0.14, 1]]);
    const [nx, ny] = [6, Math.max(6, Math.round(h / 0.24))];
    const at = (i: number, j: number): V3 => { const [u, v] = [(i / nx - 0.5) * w, (j / ny) * h]; return [u, v, i && j && i < nx && j < ny ? f(u, v) : 0]; };
    q.curve(() => { for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) q.quad(CARVED, at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)); });
    for (const [a, b, c, d] of [[-w / 2 - 0.06, -w / 2, 0, h], [w / 2, w / 2 + 0.06, 0, h], [-w / 2 - 0.06, w / 2 + 0.06, h, h + 0.06], [-w / 2 - 0.06, w / 2 + 0.06, -0.06, 0]]) q.flat(SHADE, a, b, c, d, 0.002, 0.85);
  }), x, y0, z + 0.006);
}

/** round picture with a head in a wreath */
export function medallion(p: Part, x: number, y: number, r: number, z = 0) {
  p.add(once(`medal${r}`, (q) => {
    hoop(q, STONE, 0, 0, r * 0.82, r, 0, 0.09, 11);
    hoop(q, SHADE, 0, 0, 0, r * 0.82, 0, 0.015, 8);
    // head, neck and shoulders as a raised shape
    const o: V3[] = ([[-0.5, -0.55], [0.5, -0.55], [0.2, -0.25], [0.32, 0.1], [0.3, 0.42], [0, 0.6], [-0.3, 0.45], [-0.3, 0.12], [-0.2, -0.25]] as Pt2[]).map(([u, v]): V3 => [u * r, v * r, 0.016]);
    o.forEach((a, i) => q.tri(CARVED, a, o[(i + 1) % o.length], [r * 0.02, r * (i > 1 && i < 8 ? 0.2 : -0.3), 0.11]));
    for (const [a, b, c, d] of [[-r * 1.22, -r * 1.16, -r * 1.22, r * 1.22], [r * 1.16, r * 1.22, -r * 1.22, r * 1.22], [-r * 1.22, r * 1.22, r * 1.16, r * 1.22], [-r * 1.22, r * 1.22, -r * 1.22, -r * 1.16]]) q.flat(SHADE, a, b, c, d, 0.012, 0.85);
  }), x, y, z);
}

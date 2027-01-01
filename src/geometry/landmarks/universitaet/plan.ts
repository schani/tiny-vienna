import type { Pt2 } from '../../../types';
import { eye, vase } from './light';
import { Part, type Mat, type V3, type Win, offset } from '../../heroes/iconicKit';
import { volute } from '../../heroes/palaceKit';

/**
 * Plan, levels and shared members of the University of Vienna.
 * The whole building is square to one direction, turned 11.2107° on the map: `u` runs towards the Ring, `w` to the south, both from the middle of the great court.
 * North and south halves mirror each other about AXIS. Heights are metres over the mean street of the laser survey; the Ring lies 1.4 m lower,
 * and because the stairs start there the model is set down that much higher (LIFT), so that y = 0.2 is the pavement of the Ring.
 */
export const TURN = (11.2107 * Math.PI) / 180;
export const ORIGIN: Pt2 = [-732, -780];
export const LIFT = 1.4;
export const AXIS = -0.39;
export const FOOT = -1.2;

/** storey levels, read off the photograph taken square to the pavilion and tied to the laser heights of the eaves */
export const LEDGE = 3.75;
export const PIL = 10.3;
export const BELT = 12.1;
export const SILL = 13.3;
export const CAP = 19.4;
export const EAVE = 21.6;
export const TOP = 27.65;

export const mir = ([u, w]: Pt2): Pt2 => [u, 2 * AXIS - w];

export const C = {
  stone: '#ddd3bf', pale: '#e6dfd0', ochre: '#bfa985', plaster: 'plaster#d3c6a6', frieze: '#c8b28d', rough: '#b3a892', roughDark: '#8f8573', side: '#e2dbcb', granite: '#a9aaa6',
  court: '#c3b8a3', courtDark: '#b3a893', sash: '#5b3b27', iron: '#23282a', lead: '#8f9ca1', leadDark: '#75838a', slate: '#54585d', slateLight: '#b9bcbb',
  gold: 'metal#c79a3c', tablet: '#4a5054', blue: '#3b5a86', brown: '#a08d78', brownDark: '#83725f', green: '#9d9a86', greenDark: '#8b8874', chalk: '#e4e4dd', sgraffito: '#8d8a78',
} as const satisfies Record<string, Mat>;

/** corners of the southern half, from the middle of the back round to the middle of the front, left to right seen from outside */
export const HALF: Pt2[] = [
  [-65.65, 22.8], [-66.9, 22.8], [-66.9, 34.1], [-62.1, 34.1], [-62.1, 68], [-63.3, 68], [-63.3, 78.65], [-52.65, 78.65], [-52.65, 77.7], [-38.1, 77.7],
  [-38.1, 81.2], [-24.1, 81.2], [-24.1, 79.5], [30.35, 79.5], [30.35, 81.2], [44.4, 81.2], [44.4, 77.3], [58.85, 77.3], [58.85, 78.6], [69.6, 78.6],
  [69.6, 67.9], [68.41, 67.9], [68.41, 49.2], [69.6, 49.2], [69.6, 38.4], [58.8, 38.4], [58.8, 39.6], [55.45, 39.6], [55.45, 9.7], [58.4, 9.7],
];
export type Kind = 'step' | 'backRisalit' | 'return' | 'backWing' | 'pavilion' | 'sideWing' | 'risalit' | 'side' | 'ringWing' | 'corner' | 'front' | 'centre' | 'back';
/** what stands on each edge of HALF, starting with the one from its first corner */
const KINDS: Kind[] = [
  'step', 'backRisalit', 'return', 'backWing', 'step', 'pavilion', 'pavilion', 'step', 'sideWing', 'return', 'risalit', 'step', 'side', 'step', 'risalit', 'return',
  'sideWing', 'step', 'pavilion', 'pavilion', 'step', 'ringWing', 'step', 'pavilion', 'pavilion', 'step', 'corner', 'front', 'step',
];
export interface Edge {
  a: Pt2;
  b: Pt2;
  kind: Kind;
  /** number in HALF; the northern half has the same numbers */
  i: number;
  north: boolean;
  len: number;
  /** the wall turns back at the right end: blocks standing out run on round the corner */
  convex: boolean;
}
export const EDGES: Edge[] = (() => {
  const out: Array<Omit<Edge, 'len' | 'convex'>> = [];
  for (let i = 0; i + 1 < HALF.length; i++) out.push({ a: HALF[i], b: HALF[i + 1], kind: KINDS[i], i, north: false });
  out.push({ a: HALF[HALF.length - 1], b: mir(HALF[HALF.length - 1]), kind: 'centre', i: HALF.length - 1, north: false });
  for (let i = HALF.length - 2; i >= 0; i--) out.push({ a: mir(HALF[i + 1]), b: mir(HALF[i]), kind: KINDS[i], i, north: true });
  out.push({ a: mir(HALF[0]), b: HALF[0], kind: 'back', i: -1, north: false });
  return out.map((e, k) => {
    const n = out[(k + 1) % out.length];
    const cross = (e.b[0] - e.a[0]) * (n.b[1] - n.a[1]) - (e.b[1] - e.a[1]) * (n.b[0] - n.a[0]);
    return { ...e, len: Math.hypot(e.b[0] - e.a[0], e.b[1] - e.a[1]), convex: cross < 0 };
  });
})();
/** fronts 16 to 28 and the middle face the Ring or belong to the pavilions on it; the others face quieter streets */
export const onRing = (e: Edge): boolean => e.i >= 16;

export const hash = (a: number, b: number): number => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };

const stamps = new Map<string, Part>();
/** a member drawn once at the origin and set down as often as it is needed */
export function stamp(p: Part, key: string, x: number, y: number, z: number, draw: (q: Part) => void, ry = 0, s = 1): void {
  let q = stamps.get(key);
  if (!q) {
    stamps.set(key, (q = new Part()));
    draw(q);
  }
  p.add(q, x, y, z, ry, s);
}
export const clearStamps = (): void => stamps.clear();

/** stretches of a front [from, to, out] that stand out */
export type Jut = Array<[number, number, number]>;
/** the outline with those stretches moved out: the closed line a cornice follows */
export function outline(jut: (e: Edge) => Jut): Pt2[] {
  const juts = EDGES.map(jut);
  const out: Pt2[] = [];
  EDGES.forEach((e, k) => {
    const [x, z] = [(e.b[0] - e.a[0]) / e.len, (e.b[1] - e.a[1]) / e.len];
    const at = (s: number, d: number): Pt2 => [e.a[0] + x * s - z * d, e.a[1] + z * s + x * d];
    juts[k].forEach(([s, t, d]) => {
      if (s > 0.01) out.push(at(s, 0), at(s, d));
      if (t < e.len - 0.01) out.push(at(t, d), at(t, 0));
    });
    const n = EDGES[(k + 1) % EDGES.length];
    const last = juts[k].find((j) => j[1] > e.len - 0.01)?.[2] ?? 0;
    const first = juts[(k + 1) % EDGES.length].find((j) => j[0] < 0.01)?.[2] ?? 0;
    const [u, v] = [(n.b[0] - n.a[0]) / n.len, (n.b[1] - n.a[1]) / n.len];
    out.push([e.b[0] - z * last - v * first, e.b[1] + x * last + u * first]);
  });
  return out;
}

/** moulded cornice along a line: fasciae, frieze, dentils, brackets under the slab; [y0, y1], `d` its greatest reach, `frieze` the share left plain */
/** colour of the plastered middle of the back and of its two risalits; everything else is stone */
const tone = (a: Pt2, b: Pt2): Mat | null => {
  const [u, w] = [(a[0] + b[0]) / 2, Math.abs((a[1] + b[1]) / 2 - AXIS)];
  return u > -62.2 || w > 34.7 || (u > -65 && w > 34.4 && u < -62) ? (u < -62.15 && w < 34.7 ? C.brown : null) : w > 23.15 ? C.brown : C.green;
};
/** moulding along a path like Part.run, with the colour of the front it passes */
function sweep(p: Part, path: Pt2[], profile: Pt2[], m: Mat | Mat[], closed = false): void {
  const n = closed ? path.length : path.length - 1;
  if (!path.some((a, i) => i < n && tone(a, path[(i + 1) % path.length]))) return p.run(path, profile, m, closed);
  const rows = profile.map(([d, y]) => offset(path, d, closed).map(([x, z]): V3 => [x, y, z]));
  for (let i = 0; i < n; i++) {
    const k = (i + 1) % path.length;
    const own = tone(path[i], path[k]);
    for (let j = 0; j + 1 < rows.length; j++) p.quad(own ?? (typeof m === 'string' ? m : m[j]), rows[j][i], rows[j][k], rows[j + 1][k], rows[j + 1][i]);
  }
}

/** tooth under a cornice: front, underside and cheeks */
function tooth(p: Part, m: Mat, a: number, b: number, y0: number, y1: number, z0: number, z1: number): void {
  p.detail(0.16, () => {
  p.quad(m, [a, y0, z1], [b, y0, z1], [b, y1, z1], [a, y1, z1]);
  p.quad(m, [b, y0, z1], [b, y0, z0], [b, y1, z0], [b, y1, z1]);
  p.quad(m, [a, y0, z0], [a, y0, z1], [a, y1, z1], [a, y1, z0]);
  p.quad(m, [a, y0, z0], [b, y0, z0], [b, y0, z1], [a, y0, z1], 0.8);
  });
}
export function cornice(p: Part, m: Mat | [Mat, Mat], path: Pt2[], y0: number, y1: number, d: number, o: { closed?: boolean; dentil?: number; bracket?: number; arch?: number; frieze?: number; back?: number } = {}): void {
  const [stone, field] = typeof m === 'string' ? [m, m] : m;
  const h = y1 - y0;
  const a = y0 + h * (o.arch ?? 0.17);
  const f = y0 + h * (o.frieze ?? 0.5);
  const k = y1 - f;
  const list: Array<[number, number, Mat]> = [
    [0.05, y0, stone], [0.05, y0 + (a - y0) * 0.42, stone], [0.1, y0 + (a - y0) * 0.46, stone], [0.1, a - 0.07, stone], [0.17, a, stone], [0.05, a + 0.02, field], [0.05, f - 0.03, stone],
    [0.13, f, stone], [0.13, f + k * 0.24, stone], [0.22, f + k * 0.27, stone], [0.22, f + k * 0.52, stone], [d * 0.86, f + k * 0.53, stone], [d * 0.86, f + k * 0.78, stone], [d * 0.92, f + k * 0.82, stone], [d, y1 - 0.05, stone], [d, y1, stone], [-(o.back ?? 0.7), y1 + 0.03, stone],
  ];
  sweep(p, path, list.map(([x, y]): Pt2 => [x, y]), list.slice(0, -1).map((q) => q[2]), o.closed);
  const n = path.length;
  for (let i = 0; i < (o.closed ? n : n - 1); i++) {
    const own = tone(path[i], path[(i + 1) % n]) ?? stone;
    p.on(path[i], path[(i + 1) % n], (q, l) => {
      if (l < 0.35) return;
      const dt = o.dentil ?? 0.44;
      if (dt) for (let j = 0, c = Math.max(1, Math.round(l / dt)); j < c; j++) {
        const x = ((j + 0.5) * l) / c;
        tooth(q, own, x - dt * 0.29, x + dt * 0.29, f + k * 0.05, f + k * 0.22, 0.13, 0.13 + dt * 0.4);
      }
      const br = o.bracket ?? 0.5;
      if (!br || l < br * 0.8) return;
      for (let j = 0, c = Math.max(1, Math.round(l / br)); j < c; j++) stamp(q, `modillion${(k * 100) | 0}${(d * 100) | 0}${own}`, ((j + 0.5) * l) / c, f + k * 0.52, 0.22, (s) => {
        // block that hangs lower at the wall than at its tip
        const [t, w, g] = [d * 0.86 - 0.3, 0.11, k * 0.2];
        const o: Pt2[] = [[0, -g], [t * 0.4, -g * 0.92], [t * 0.95, -g * 0.55], [t, 0]];
        s.curve(() => { for (let c = 0; c + 1 < o.length; c++) s.quad(own, [-w, o[c][1], o[c][0]], [w, o[c][1], o[c][0]], [w, o[c + 1][1], o[c + 1][0]], [-w, o[c + 1][1], o[c + 1][0]]); });
        for (const e of [-1, 1]) for (let c = 0; c + 1 < o.length; c++) {
          const [u, v]: V3[] = [[e * w, o[c][1], o[c][0]], [e * w, o[c + 1][1], o[c + 1][0]]];
          s.tri(own, [e * w, 0, 0], e < 0 ? u : v, e < 0 ? v : u, 0.92);
        }
      });
    });
  }
}

/** quarry-faced block: a chiselled margin round an uneven swelling */
function rock(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, z: number, d: number, k: number): void {
  const [e, r] = [0.05, 0.07];
  const h = (n: number) => hash(k + n, x0 * 3.1 + y0);
  const o: V3[] = [[x0, y0, z + e], [x1, y0, z + e], [x1, y1, z + e], [x0, y1, z + e]];
  // six points of the broken face, each at its own depth and a little off its place
  const at = (i: number, j: number): V3 => { const n = i + j * 3; const w = x1 - x0; return [x0 + r + (w - 2 * r) * [0, 0.3 + 0.4 * h(n), 1][i], (j ? y1 - r : y0 + r) + (h(n + 7) - 0.5) * 0.07, z + d * (0.35 + 0.65 * h(n + 13))]; };
  const [a, b, c, u, v, w] = [at(0, 0), at(1, 0), at(2, 0), at(0, 1), at(1, 1), at(2, 1)];
  const l = 0.92 + 0.13 * hash(k, x0);
  p.quad(m, a, b, v, u, l * (0.96 + 0.08 * h(20)));
  p.quad(m, b, c, w, v, l * (0.96 + 0.08 * h(21)));
  p.quad(m, o[0], a, u, o[3], l);
  p.quad(m, c, o[1], o[2], w, l);
  p.tri(m, o[0], o[1], b, l); p.tri(m, o[0], b, a, l); p.tri(m, b, o[1], c, l);
  p.tri(m, o[2], o[3], v, l); p.tri(m, v, o[3], u, l); p.tri(m, o[2], v, w, l);
}

/** rough ground floor between the plinth and the ledge, with barred windows at xs */
export function basement(p: Part, len: number, reach: number, xs: number[], o: { m?: Mat; joint?: Mat; plinth?: Mat; lo?: number; hi?: number; w?: number; foot?: number; doors?: Win[]; seed?: number } = {}): void {
  const { m = C.rough, joint = C.roughDark, plinth = C.stone, lo = 0.35, hi = 2.75, w = 1.4, foot = FOOT, doors = [], seed = 0 } = o;
  const wins = [...xs.map((x): Win => ({ x, w, lo, hi })), ...doors];
  p.wall(joint, 0, len, foot, LEDGE, wins, 0, 0.42);
  const rows = 6;
  const [y0, y1] = [-0.45, 3.25];
  const h = (y1 - y0) / rows;
  for (let r = 0; r < rows; r++) {
    const [a, b] = [y0 + r * h + 0.02, y0 + (r + 1) * h - 0.03];
    let runs: Pt2[] = [[0, len + reach]];
    for (const v of wins) if (b > v.lo && a < v.hi) runs = runs.flatMap(([s, e]): Pt2[] => [[s, Math.min(e, v.x - v.w / 2)], [Math.max(s, v.x + v.w / 2), e]]).filter(([s, e]) => e - s > 0.08);
    for (const [s, e] of runs) {
      let x = s;
      for (let k = 0; x < e - 0.05; k++) {
        let t = x + 1.05 + 0.75 * hash(r * 7 + k + seed, s + 3) * (k || r % 2 ? 1 : 0.4);
        if (e - t < 0.7) t = e;
        rock(p, m, x + 0.02, t - 0.02, a, b, 0, 0.2, r * 31 + k + seed);
        x = t;
      }
    }
  }
  let x = 0;
  for (const v of doors.filter((d) => d.lo < y0).sort((a, b) => a.x - b.x)) {
    p.box(plinth, x, v.x - v.w / 2, foot, y0, 0, 0.27);
    x = v.x + v.w / 2;
  }
  p.box(plinth, x, len + (reach ? 0.27 : 0), foot, y0, 0, 0.27);
  for (const v of wins.slice(0, xs.length)) {
    p.pane(v, -0.36, C.sash, 2, 2, 0.08);
    // flat bars and two rails in front of the glass
    p.detail(0.05, () => {
      for (let k = 1; k < 8; k++) p.box(C.iron, v.x - w / 2 + (k * w) / 8 - 0.012, v.x - w / 2 + (k * w) / 8 + 0.012, v.lo, v.hi, -0.2, -0.176);
      for (const y of [0.2, 0.5, 0.86]) p.box(C.iron, v.x - w / 2, v.x + w / 2, v.lo + (v.hi - v.lo) * y - 0.02, v.lo + (v.hi - v.lo) * y + 0.02, -0.21, -0.17);
    });
  }
}

/** ledge over the rough ground floor and the great belt under the main storey, once round the building */
export function ledges(p: Part, m: Mat, path: Pt2[], closed = false): void {
  sweep(p, path, [[0.05, 3.22], [0.26, 3.26], [0.26, 3.46], [0.2, 3.52], [0.2, 3.66], [0.12, LEDGE], [0, LEDGE]], m, closed);
}

/** scroll keystone with a head on it */
export function keystone(p: Part, m: Mat, x: number, y0: number, y1: number, z: number, d: number, head: (q: Part) => void): void {
  p.prism(m, [[x - 0.2, y0], [x + 0.2, y0], [x + 0.27, y1], [x - 0.27, y1]], z, z + d);
  p.box(m, x - 0.32, x + 0.32, y1 - 0.1, y1, z, z + d + 0.08);
  p.arc(m, x, y0 + 0.1, 0, 0.13, z + d, z + d + 0.12, 0, Math.PI * 2, 8);
  head(p);
}

/** bars of the tall round-headed windows: two strong uprights and transoms, thin ones between */
export function archBars(p: Part, v: Win, z: number, m: Mat = C.sash): void {
  const [l, top, r] = [v.x - v.w / 2, v.hi - v.w / 2, v.w / 2];
  p.detail(0.09, () => {
    for (const k of [0.25, 0.75]) {
      const x = l + v.w * k;
      p.box(m, x - 0.05, x + 0.05, v.lo, top + Math.sqrt(r * r - (x - v.x) ** 2), z, z + 0.09);
    }
    p.box(m, l, l + v.w, top - 0.07, top + 0.07, z, z + 0.12);
    p.box(m, l, l + v.w, v.lo + (top - v.lo) * 0.42 - 0.05, v.lo + (top - v.lo) * 0.42 + 0.05, z, z + 0.1);
  });
  p.detail(0.04, () => {
    p.box(m, v.x - 0.02, v.x + 0.02, v.lo, v.hi, z, z + 0.05);
    for (const y of [0.21, 0.71]) p.box(m, l, l + v.w, v.lo + (top - v.lo) * y - 0.02, v.lo + (top - v.lo) * y + 0.02, z, z + 0.05);
    const y = top + r * 0.5;
    p.box(m, v.x - r * 0.86, v.x + r * 0.86, y - 0.02, y + 0.02, z, z + 0.05);
  });
}

/** balustrade between stone posts at `posts`; y is its foot */
export function rail(p: Part, m: Mat, x0: number, x1: number, y: number, h: number, z: number, posts: number[], w = 0.7, step = 0.45): void {
  const list = [...posts].sort((a, b) => a - b);
  let x = x0;
  for (const c of [...list, Infinity]) {
    const e = Math.min(x1, c - w / 2);
    // a narrower post halves every long stretch
    const cut = e - x > 2.4 ? [(x + e) / 2 - 0.21, (x + e) / 2 + 0.21] : [];
    if (cut.length) p.box(m, cut[0], cut[1], y + h * 0.16, y + h * 0.82, z - 0.14, z + 0.14, true);
    if (e - x > 0.25) {
      p.box(m, x, e, y, y + h * 0.16, z - 0.13, z + 0.13, true);
      p.box(m, x, e, y + h * 0.82, y + h, z - 0.18, z + 0.18, true);
      for (const [s, t] of cut.length ? [[x, cut[0]], [cut[1], e]] : [[x, e]]) {
        const n = Math.max(1, Math.round((t - s) / step));
        for (let i = 0; i < n; i++) vase(p, m, s + ((i + 0.5) * (t - s)) / n, z, y + h * 0.16, y + h * 0.82, Math.min(0.13, step * 0.38), 2);
      }
    }
    if (c === Infinity) break;
    const [l, r] = [Math.max(x0, c - w / 2), Math.min(x1, c + w / 2)];
    p.box(m, l, r, y, y + h * 0.84, z - 0.2, z + 0.2, true);
    p.box(m, l - 0.05, r + 0.05, y + h * 0.84, y + h + 0.03, z - 0.27, z + 0.27, true);
    x = c + w / 2;
  }
}

/** round boss of concentric rings in a spandrel */
export const roundel = (p: Part, m: Mat, x: number, y: number, z: number, r: number): void => stamp(p, `roundel${m}`, x, y, z, (q) => {
  eye(q, m, 0, 0, 0, 1, 0.2, 14);
}, 0, r);

/** pair of scrolls that ends a sill board */
export function endScroll(p: Part, m: Mat, x: number, y0: number, y1: number, z: number, d: number, s: 1 | -1): void {
  p.box(m, x - 0.16, x + 0.16, y0 + 0.25, y1, z, z + d);
  volute(p, m, x + s * 0.02, y1 - 0.3, z + d, 0.2, s, 0.06, 1.5);
  volute(p, m, x, y0 + 0.24, z + d * 0.6, 0.14, s, 0.05, 1.3);
}

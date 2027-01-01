import type { Pt2 } from '../../../types';
import { Part, type Mat } from '../../heroes/iconicKit';
import { scroll } from '../../heroes/palaceKit';
import { leaf } from '../../heroes/ringOrnament';
import { blocks, stamp, voussoirs } from '../../landmarks/palais-ephrussi/kit';
import type { FrontMember, FrontPlan, Place } from '../plan';
import { ground, opening, type Ground, type Hole } from './herrengassePieces';
import { orb } from './minoritenplatzPieces';

/** What the houses of the Gründerzeit between Schottentor and Danube canal share: ground floors written as data. */

export const none: FrontPlan['rows'][number] = { y: [-1, -0.9], at: [] };
/** a stretch of ground floor from `a` to `b` metres, `z` out of the wall; places of its openings in metres along the whole front */
export interface Stretch extends Omit<Ground, 'length'> { a: number; b: number; z?: number; /** where windows stand over windows of the cellar: height of the seam between them */ split?: number }
/** ground floor with two rows of openings over each other */
const banded = (q: Part, o: Ground, y: number): void => {
  const { length: L, top, wall, trim, holes, rough = wall, course = 0.45, len = 0.95, deep = 0.05 } = o, over = holes.filter((h) => h.hi > y && h.as !== 'slot');
  ground(q, { ...o, top: y, to: Math.min(o.to ?? y, y), holes: holes.filter((h) => h.lo < y - 0.05).map((h) => (h.hi > y ? { ...h, as: 'none', open: true, hi: y, arch: false } : h)) });
  q.wall(wall, 0, L, y, top, over.map((h) => ({ x: h.x, w: h.w, lo: Math.max(h.lo, y), hi: h.hi, arch: h.arch })), 0, 0.34);
  if (course) {
    const end = o.to ?? top, n = Math.max(1, Math.round((end - y) / course)), r = (h: Hole): number => (h.ring ?? 0.18) + 0.01;
    blocks(q, rough, 0.01, L - 0.01, y, end, (end - y) / n, 0, deep, { len, wins: over.map((h) => ({ x: h.x, w: h.w + 2 * r(h), lo: h.lo, hi: h.arch ? h.hi - h.w / 2 : h.hi + r(h) })), arches: over.filter((h) => h.arch).map((h) => ({ x: h.x, y: h.hi - h.w / 2, r: h.w / 2 + r(h) + (h.wedge ?? 0) })) });
    for (const h of over) if (h.arch && h.wedge) voussoirs(q, rough, h.x, h.hi - h.w / 2, h.w / 2 + r(h), h.w / 2 + r(h) + h.wedge, 5, 0, deep, h.half ?? 99, 0.13);
  }
  for (const h of over) opening(q, h, trim);
};
/** ground floor of several stretches, then what `more` adds */
export const base = (stretches: Stretch[], more?: (q: Part) => void) => (p: Part, { x0, length }: Place) => {
  const q = new Part();
  let last = 0;
  for (const [i, { a, b, z = 0, holes, ...o }] of stretches.entries()) {
    // The photographed ground storey is measured in decimetres. Let its last
    // pier meet the surveyed corner, keeping every opening at its measured x.
    const end = i === stretches.length - 1 && x0 === 0 && length && length > b && length - b < 0.1 ? length : b;
    const t = new Part(), own = holes.map((h) => ({ ...h, x: h.x - a })); if (o.split) banded(t, { ...o, length: end - a, holes: own }, o.split); else ground(t, { ...o, length: end - a, holes: own }); q.add(t, a, 0, z);
    const cheek = (x: number, d0: number, d1: number): void => { if (Math.abs(d0 - d1) > 0.005) q.quad(o.wall, [x, -1, d0], [x, -1, d1], [x, o.top, d1], [x, o.top, d0]); };
    cheek(a, last, z); last = z; if (i === stretches.length - 1) cheek(end, z, 0);
  }
  more?.(q);
  p.add(q, x0, 0, 0);
};
/** the same opening at several places */
export const at = (xs: readonly number[], h: Omit<Hole, 'x'>): Hole[] => xs.map((x) => ({ ...h, x }));
/** members that place pieces of a street, each at the left end of a line */
export const placed = (street: string, names: Array<[string, number]>): FrontMember[] => names.map(([name, line]) => ({ is: 'piece', name: `${street}${name}`, at: -1, y: 0, line }));
/** n axes over `length` metres, `pad` from the left and `last` from the right end */
export const axes = (length: number, n: number, pad: number, last = pad): number[] => Array.from({ length: n }, (_, i) => pad + (i * (length - pad - last)) / Math.max(1, n - 1));
export const share = (x: readonly number[], length: number): number[] => x.map((v) => v / length);
/** street plate of the 1st district: white enamel with a red rim */
export const plateOf = (q: Part, x: number, y: number, z: number, s: string, w = 1.05): void => { q.box('#d9d8d2', x - w / 2, x + w / 2, y - 0.16, y + 0.16, z, z + 0.03); q.detail(0.03, () => { q.box('#9b4b49', x - w / 2, x + w / 2, y - 0.16, y - 0.135, z + 0.03, z + 0.034); q.box('#9b4b49', x - w / 2, x + w / 2, y + 0.135, y + 0.16, z + 0.03, z + 0.034); q.text('#2c2c2d', s, x, y - 0.07, Math.min(0.14, w / s.length / 0.85), z + 0.036, 0, 6.4, true); }); };
/** ornament of a panel or a frieze, light enough to stand under every window: a head or a flower between leaves that roll out; about 2 half wide and h high round y */
export const carve = (q: Part, m: Mat, x: number, y: number, half: number, h: number, z = 0.05, head = true): void => stamp(q, `ring carve ${m}${half}${h}${head}`, x, y, z, (t) => t.detail(0.08, () => {
  if (head) { orb(t, m, [0, 0.02 * h, 0.03], [h * 0.24, h * 0.34, 0.09], 6, 4); leaf(t, m, [0, h * 0.2], [0, h * 0.56], h * 0.34, 0.01, 0.06, 0, true); } else orb(t, m, [0, 0, 0.01], [h * 0.26, h * 0.26, 0.07], 6, 3);
  for (const s of [-1, 1]) { leaf(t, m, [s * h * 0.2, -h * 0.3], [s * half * 0.52, h * 0.3], h * 0.4, 0, 0.07, s * h * 0.3, true); leaf(t, m, [s * half * 0.45, h * 0.32], [s * half * 0.95, -h * 0.22], h * 0.32, 0, 0.06, s * h * 0.26, true); leaf(t, m, [s * half * 0.3, -h * 0.34], [s * half * 0.72, -h * 0.4], h * 0.22, 0, 0.05, -s * h * 0.1, true); orb(t, m, [s * half * 0.62, -h * 0.06, 0.01], [h * 0.13, h * 0.13, 0.06], 5, 3); }
}));
/** pilaster with foot and leaf capital, light */
export const pil = (q: Part, m: Mat, x: number, w: number, y0: number, y1: number, d = 0.14, z = 0, o: { flutes?: number; foot?: boolean; cap?: number } = {}): void => stamp(q, `ring pil ${m}${w}${y0}${y1}${d}${JSON.stringify(o)}`, x, 0, z, (t) => {
  const { flutes = 0, foot = true, cap = w * 0.95 } = o, h = w / 2, c = y1 - cap;
  t.box(m, -h, h, y0, c, 0, d); if (foot) { t.box(m, -h - 0.07, h + 0.07, y0, y0 + 0.15, 0, d + 0.07); t.box(m, -h - 0.03, h + 0.03, y0 + 0.15, y0 + 0.27, 0, d + 0.035); }
  t.detail(0.06, () => { for (let k = 0; k < flutes; k++) { const u = -h + ((k + 0.5) * w) / flutes; t.flat('#8e8778', u - w / flutes / 5, u + w / flutes / 5, y0 + 0.4, c - 0.12, d + 0.004); } });
  t.box(m, -h - 0.025, h + 0.025, c - 0.06, c, 0, d + 0.03); t.box(m, -h + 0.03, h - 0.03, c, y1 - cap * 0.16, 0, d - 0.02); t.box(m, -h - 0.1, h + 0.1, y1 - cap * 0.16, y1, 0, d + 0.1);
  t.detail(0.1, () => { for (const [u, a, b, e] of [[-0.36, 0, 0.46, 0.06], [0, 0, 0.46, 0.07], [0.36, 0, 0.46, 0.06], [-0.44, 0.36, 0.84, 0.11], [0.44, 0.36, 0.84, 0.11], [0, 0.4, 0.84, 0.08]]) leaf(t, m, [u * w, c + cap * a], [u * w * 1.12, c + cap * b], w * 0.36, d - 0.02, e + 0.02, 0, true); });
});
/** level or pointed hood on two brackets over a window of half width `half`: y from the head of its frame to the upper edge of the ledge */
export const roofed = (q: Part, m: Mat, half: number, y0: number, y1: number, o: { out?: number; rise?: number; round?: boolean; brackets?: number } = {}): void => {
  const { out = 0.4, rise = 0, round = false, brackets = 0.6 } = o, e = half + 0.42; q.box(m, -half - 0.14, half + 0.14, y0, y1 - 0.2, 0, 0.06);
  if (brackets) for (const s of [-1, 1]) scroll(q, m, s * (half + 0.24), y1 - 0.24 - brackets, y1 - 0.24, 0, out * 0.72, 0.19);
  q.run([[-e, 0], [e, 0]], [[0, y1 - 0.24], [out * 0.55, y1 - 0.22], [out * 0.62, y1 - 0.14], [out * 0.95, y1 - 0.1], [out, y1], [0, y1 + 0.03]], m);
  if (!rise) return;
  const n = round ? 6 : 2, R = (e * e + rise * rise) / (2 * rise), up = (x: number): number => y1 - 0.02 + (round ? Math.sqrt(Math.max(0, R * R - x * x)) - R + rise : rise * (1 - Math.abs(x) / e));
  for (let i = 0; i < n; i++) { const [a, b] = [e - (2 * e * i) / n, e - (2 * e * (i + 1)) / n]; q.prism(m, [[a, up(a)], [a, up(a) + 0.15], [b, up(b) + 0.15], [b, up(b)]], 0, out + 0.03); q.prism(m, [[a, y1 - 0.02], [a, up(a) + 0.01], [b, up(b) + 0.01], [b, y1 - 0.02]].filter((p, j, l) => j === 0 || p[1] !== l[j - 1][1] || p[0] !== l[j - 1][0]) as Pt2[], 0, 0.09); }
};
/** dressing of a window drawn once and set at every axis; x: the axes, z: how far the wall stands out there */
export const dress = (q: Part, key: string, xs: readonly number[], draw: (t: Part) => void, z = 0): void => { for (const x of xs) stamp(q, `ring ${key}`, x, 0, z, draw); };
/** closes the upper corners of a square opening so that it ends in a flat arch */
export const bowed = (q: Part, m: Mat, half: number, hi: number, rise = 0.24, z0 = -0.2, z1 = 0.02): void => { for (const s of [-1, 1]) { const o: Pt2[] = [[s * half, hi - rise], [s * half, hi + 0.01], [0, hi + 0.01], [s * half * 0.45, hi - rise * 0.2], [s * half * 0.78, hi - rise * 0.6]]; q.prism(m, s > 0 ? o : o.reverse(), z0, z1); } };
/** wedges over a level window head, the middle one longer */
export const wedges = (q: Part, m: Mat, half: number, hi: number, h = 0.42, d = 0.12): void => { q.prism(m, [[-0.13, hi], [0.13, hi], [0.2, hi + h + 0.1], [-0.2, hi + h + 0.1]], 0, d + 0.07); for (const s of [-1, 1]) { const o: Pt2[] = [[s * half * 0.5, hi], [s * half * 0.86, hi], [s * (half * 0.95 + 0.16), hi + h], [s * (half * 0.55 + 0.12), hi + h]]; q.prism(m, s > 0 ? o : o.reverse(), 0, d); } };
/** gable whose middle is open for an egg on a shield; y: its foot, half: half its width */
export const eggGable = (q: Part, m: Mat, half: number, y: number, rise: number, out: number, egg: Mat = m, frame: Mat = m): void => {
  for (const s of [-1, 1]) { const g = 0.34, up = (x: number): number => y + rise * (1 - x / half), o: Pt2[] = [[s * half, y], [s * half, y + 0.15], [s * g, up(g) + 0.15], [s * g, up(g)]]; q.prism(m, s > 0 ? o : o.reverse(), 0, out); const f: Pt2[] = [[s * g, y], [s * (half - 0.1), y], [s * g, up(g) + 0.02]]; q.prism(m, s > 0 ? f : f.reverse(), 0, 0.1); }
  orb(q, egg, [0, y + rise * 0.55, 0.16], [0.17, 0.25, 0.14], 8, 5); q.detail(0.1, () => { for (const s of [-1, 1]) { leaf(q, frame, [s * 0.12, y + 0.05], [s * 0.33, y + rise * 0.75], 0.18, 0.1, 0.1, s * 0.12, true); leaf(q, frame, [s * 0.3, y + rise * 0.6], [s * 0.05, y + rise * 1.05], 0.14, 0.1, 0.1, s * 0.05, true); } leaf(q, frame, [0, y + rise * 0.85], [0, y + rise * 1.35], 0.24, 0.08, 0.1, 0, true); });
};

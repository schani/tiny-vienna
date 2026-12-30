import type { Pt2 } from '../../../types';
import { Part, type Mat } from '../../heroes/iconicKit';
import type { DisplayTile } from '../../shopRooms';
import type { FrontLine, FrontMember, FrontPlan, Pieces } from '../plan';
import { ground, letters, type Ground, type Hole } from './herrengassePieces';
import { bow, glazed, high, slope } from './kaerntnerPieces';

/** What the houses between Kärntner Straße and the Ring share: a house as one description, storeys as data and the ground floor as a list of openings, in metres from the left end of each side. */

type Kind = Exclude<DisplayTile, 'vacant'>;

/** front of a shop: glass in a frame between the piers, a board with the name over it */
export interface Bay {
  x: number;
  w: number;
  hi: number;
  /** foot of the glass; a stall board of the frame's colour below it */
  lo?: number;
  kind: Kind;
  m?: Mat;
  /** panes side by side and which of them are doors */
  n?: number;
  doors?: number[];
  board?: string;
  /** colour of the board and of its letters, height of the board */
  bm?: Mat;
  ink?: Mat;
  bh?: number;
  /** flat arch or half circle at the top */
  arch?: boolean;
  seed?: number;
  /** from and to of the whole shop where several bays belong to it, see `rooms` */
  unit?: [number, number];
  /** how far behind the wall the glass stands */
  z?: number;
}
/** fills the hole of a bay */
export function bay(q: Part, b: Bay): void {
  const { x, w, hi, lo = 0.5, kind, m = 'metal#2b2c2e', n = Math.max(1, Math.round(w / 1.35)), doors = [], bm = m, ink = '#e6e1d4', seed = (x * 0.37 + 0.2) % 1, z = -0.2 } = b, [l, r] = [x - w / 2, x + w / 2], bh = b.board ? b.bh ?? 0.5 : 0, spring = b.arch ? hi - w / 2 : hi, top = b.board ? (b.arch ? spring : hi) - bh : spring;
  const [from, to] = b.unit ?? [l, r], shop = { kind, from, width: to - from, seed }, u = w / n;
  for (let i = 0; i < n; i++) { const d = doors.includes(i); glazed(q, shop, l + i * u, l + (i + 1) * u, d ? 0.03 : lo, top, z, m, 1, d ? [0] : [], 0.06); if (!d) { q.box(m, l + i * u, l + (i + 1) * u, -0.6, lo, z - 0.05, z + 0.08); if (lo > 0.35) q.detail(0.1, () => q.box(m, l + i * u + 0.12, l + (i + 1) * u - 0.12, 0.1, lo - 0.1, z + 0.08, z + 0.105)); } }
  if (b.board) { const y = top; q.box(bm, l, r, y, y + bh, z, z + 0.16, true); letters(q, ink, b.board, x, y + bh / 2, bh * 0.52, z + 0.162, w * 0.88, 0.015, false); }
  if (b.arch) { q.arc(m, x, spring, w / 2 - 0.07, w / 2, z, z + 0.06, 0, Math.PI, 16); q.box(m, l, r, spring - 0.05, spring + 0.03, z, z + 0.06); q.pane({ x, w, lo: spring, hi, arch: true }, z, m, 3, 0, 0.05, '#33424a'); }
}
export const gap = (b: Bay): Hole => ({ x: b.x, w: b.w, lo: -1, hi: b.hi, arch: b.arch, as: 'none', open: true, ring: 0 });

export interface Side extends Omit<FrontLine, 'at'> {
  /** its length and the axes of its windows, in metres */
  L: number;
  x: number[];
  holes?: Hole[];
  bays?: Bay[];
  ground?: Partial<Ground>;
  /** shops as the shop data has them: metres from the left, name, what they sell; the name goes on the board of the nearest shop window, or on a sign that stands out where there is none */
  names?: Array<[number, string, Kind?]>;
  /** walls of gables of the city's roof over the upper end of the front: from x, y to x, y; a colour of its own where it is a piece of the roof */
  rise?: Array<[number, number, number, number, Mat?]>;
  /** stretches of the ground floor that stand out with the storeys over them: from, to, metres before the wall; holes and shops between them stand in their plane; a fourth number leaves out so many metres of the ground floor at the right end (at the left end if negative), for a gate that two houses share and that `draw` builds */
  fore?: Array<[number, number, number, number?]>;
  /** on a slope, with `drop` in the plan: metres that the pavement of this side lies above the foot of the house; the ground floor is pressed together between it and the first floor. Heights still count from this side's own pavement */
  up?: number;
  /** all that is drawn by hand on this side, metres from its left end */
  draw?: (q: Part, L: number) => void;
}
export interface House extends Omit<FrontPlan, 'lines' | 'shop' | 'open' | 'bare'> {
  /** short name for its pieces */
  key: string;
  /** upper end of the ground floor */
  foot: number;
  ground?: Partial<Ground>;
  /** names of shops by the number of the side, for sides made by a function */
  shopNames?: Record<number, NonNullable<Side['names']>>;
  sides: Side[];
}
const SIGN: Array<[Mat, Mat]> = [['#26292c', '#e2ddd0'], ['#5c2524', '#e3d6b8'], ['#263f34', '#dfd8c4'], ['#2a3550', '#dedcd4'], ['#d9d4c7', '#3a3632'], ['#7d6a4a', '#efe8d8']];
/** boards with the names of the shops on their windows; returns the signs that are left over, clear of all openings */
function named(names: NonNullable<Side['names']>, bays: Bay[], holes: Hole[], L: number): { bays: Bay[]; signs: Array<[number, string]> } {
  const out = bays.map((b) => ({ ...b })), taken = new Set<number>(), signs: Array<[number, string]> = [];
  for (const [x, name, kind] of names) {
    const off = (b: Bay): number => Math.max(0, Math.abs(b.x - x) - b.w / 2), i = out.map((b, k) => [off(b), k]).filter(([d, k]) => d < 2.6 && !taken.has(k)).sort((a, b) => a[0] - b[0])[0]?.[1];
    if (i !== undefined) { const [bm, ink] = SIGN[(name.length * 7 + Math.round(x)) % SIGN.length], b = out[i]; taken.add(i); Object.assign(b, { board: name, kind: kind ?? b.kind }, b.board ? {} : { bm: b.m && name.length % 3 ? b.m : bm, ink: b.m && name.length % 3 ? '#e4dfd2' : ink, bh: Math.min(0.5, 0.24 + b.w * 0.09) }); continue; }
    const all = [...out, ...holes], clear = (v: number): boolean => v > 0.35 && v < L - 0.35 && all.every((o) => Math.abs(o.x - v) > o.w / 2 + 0.16), at = Array.from({ length: 60 }, (_, k) => x + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.12).find(clear) ?? Math.min(L - 0.4, Math.max(0.4, x));
    signs.push([at, name]);
  }
  return { bays: out, signs };
}
/** Shop windows side by side that sell the same things belong to one shop and look into one room: up to the next house door, wide pier, other goods or other name, and no longer than about 15 m. */
function rooms(holes: Hole[], bays: Bay[], fore: Array<[number, number, number, number]>): { holes: Hole[]; bays: Bay[] } {
  const plane = (x: number): number => fore.findIndex(([a, b]) => x > a && x < b), out = { holes: holes.map((o) => ({ ...o })), bays: bays.map((b) => ({ ...b })) }, solid = holes.filter((o) => o.lo < 2 && !['shop', 'glazed', 'slot'].includes(o.as) && !bays.some((b) => Math.abs(b.x - o.x) < b.w / 2));
  const all = [...out.holes.filter((o) => (o.as === 'shop' || o.as === 'glazed') && !o.unit && o.hi - o.lo > 1), ...out.bays.filter((b) => !b.unit)].sort((a, b) => a.x - b.x), kind = (o: Hole | Bay): string => o.kind ?? 'fashion', name = (o: Hole | Bay): string | undefined => ('board' in o ? o.board : undefined);
  for (let i = 0; i < all.length; ) {
    const set = [all[i]]; let sign = name(all[i]);
    for (let k = i + 1; k < all.length; k++) { const p = all[k - 1], o = all[k], s = name(o); if (kind(o) !== kind(p) || plane(o.x) !== plane(p.x) || o.x - o.w / 2 - p.x - p.w / 2 > 2.7 || (s && sign && s !== sign) || solid.some((d) => d.x > p.x && d.x < o.x)) break; sign ??= s; set.push(o); }
    i += set.length; if (set.length < 2) continue;
    const long = set[set.length - 1].x - set[0].x + 2, parts = Math.ceil(long / 15), size = Math.ceil(set.length / parts);
    for (let k = 0; k < set.length; k += size) { const g = set.slice(k, k + size), a = g[0].x - g[0].w / 2, b = g[g.length - 1].x + g[g.length - 1].w / 2; for (const o of g) { o.unit = [a, b]; o.seed = (a * 0.37 + b * 0.113 + 1.2) % 1; } }
  }
  return out;
}
/** board across the wall on a bracket, its name in one or two lines */
function flag(q: Part, x: number, y: number, name: string): void {
  const [m, ink] = SIGN[(name.length * 5 + 1) % SIGN.length], words = name.split(' '), half = Math.ceil(words.length / 2), lines = words.length > 1 && name.length > 7 ? [words.slice(0, half).join(' '), words.slice(half).join(' ')] : [name], h = lines.length > 1 ? 0.56 : 0.4;
  q.limb('iron#26282b', [x, y + h / 2 + 0.08, 0], [x, y + h / 2 + 0.08, 1.12], 0.018, 0.018, 5); q.box('iron#26282b', x - 0.05, x + 0.05, y - 0.1, y + h / 2 + 0.2, 0, 0.03);
  for (const s of [-1, 1]) q.on(s < 0 ? [x - 0.025, 0.2] : [x + 0.025, 1.08], s < 0 ? [x - 0.025, 1.08] : [x + 0.025, 0.2], (p, l) => { p.box(m, 0, l, y - h / 2, y + h / 2, -0.025, 0, true); lines.forEach((t, i) => letters(p, ink, t, l / 2, y + ((lines.length - 1) / 2 - i) * 0.25, 0.17, 0.003, l * 0.88, 0.003, false)); });
}
/** a place in metres as a number of axes, the inverse of `place` in build.ts */
export function byAxis(x: number[], L: number, v: number): number {
  const n = x.length; if (!n) return (v / L) * 2 - 1; if (v <= 0) return -1; if (v >= L) return n; if (v < x[0]) return v / x[0] - 1; if (v > x[n - 1]) return n - 1 + (v - x[n - 1]) / (L - x[n - 1]); const i = x.findIndex((a, k) => v >= a && v <= x[k + 1]); return i + (v - x[i]) / (x[i + 1] - x[i]);
}
/** low bands that would run across a door: on the sides with such a door they are drawn here, from opening to opening */
type Belt = Extract<FrontMember, { is: 'belt' }>;
function lowBelts(all: FrontMember[], sides: Side[]): { members: FrontMember[]; cut: Array<Array<[Belt, Hole[]]>> } {
  const cut: Array<Array<[Belt, Hole[]]>> = sides.map(() => []);
  const members = all.flatMap((m): FrontMember[] => {
    if (m.is !== 'belt' || m.y[1] > 3.2 || m.y[0] < 0.3) return [m];
    const on = m.line === undefined ? sides.map((_, i) => i) : [m.line].flat(), across = (i: number): Hole[] => [...(sides[i].holes ?? []), ...(sides[i].bays ?? []).map(gap)].filter((o) => o.lo < m.y[0] && o.hi > m.y[1] + 0.1), hit = on.filter((i) => across(i).length);
    for (const i of hit) cut[i].push([m, across(i)]);
    const rest = on.filter((i) => !hit.includes(i)); return hit.length ? (rest.length ? [{ ...m, line: rest }] : []) : [m];
  });
  return { members, cut };
}
function cutBelt(q: Part, m: Mat, { y: [y0, y1], d }: Belt, L: number, holes: Hole[], fore: Array<[number, number, number, number]>, ends: [boolean, boolean]): void {
  const h = y1 - y0, marks = [0, L, ...fore.flatMap(([a, b]) => [a, b]), ...holes.flatMap((o) => { const r = o.w / 2 + (o.as === 'none' ? 0 : o.ring ?? 0.18); return [o.x - r, o.x + r]; })].filter((v) => v >= 0 && v <= L).sort((a, b) => a - b);
  for (let i = 1; i < marks.length; i++) {
    const [a, b] = [marks[i - 1], marks[i]], c = (a + b) / 2; if (b - a < 0.05 || holes.some((o) => Math.abs(o.x - c) < o.w / 2)) continue;
    const z = fore.find(([f, e]) => c > f && c < e)?.[2] ?? 0, l = a === 0 && ends[0] ? a - d : a, r = b === L && ends[1] ? b + d : b;
    q.run([[l, z], [r, z]], [[0, y0], [d * 0.3, y0], [d * 0.34, y0 + h * 0.3], [d * 0.5, y0 + h * 0.36], [d * 0.8, y0 + h * 0.62], [d, y0 + h * 0.68], [d, y0 + h * 0.9], [d * 0.92, y0 + h * 0.95], [0, y1]], m);
    for (const [x, s] of [[l, 1], [r, -1]]) q.box(m, Math.min(x, x + s * 0.03), Math.max(x, x + s * 0.03), y0 + h * 0.36, y1 - h * 0.05, z, z + d * 0.86);
  }
}

/** plan and pieces of one house */
export function house(h: House): { front: FrontPlan; pieces: Pieces } {
  const { key, foot, ground: all = {}, shopNames: extra = {}, sides, ...plan } = h, pieces: Pieces = {}, { members, cut } = lowBelts(plan.members, sides), next = (e: number[]): boolean => e.length > 0 && sides.some((s) => s.edges.some((v) => e.includes(v)));
  sides.forEach(({ L, holes: single = [], bays: plain = [], ground: own = {}, rise = [], names, up, fore: planes = [], draw }, i) => {
    const fore = planes.map(([a, b, d, off = 0]): [number, number, number, number] => [off < 0 ? a - off : a, off > 0 ? b - off : b, d, off]);
    const name = `${key}${i}`; members.push({ is: 'piece', name, line: i, at: Math.max(1, sides[i].x.length), y: 0 });
    // stands at the right end, where the true length can be read: lengths written down are rounded, and a corner must not gape
    const { bays: apart, signs } = named(names ?? extra[i] ?? [], plain, single, L), { holes, bays } = rooms(single, apart, fore);
    pieces[name] = (p, { x0: long }) => { const q = new Part(), base = { top: foot, wall: plan.base ?? plan.wall, trim: plan.trim, course: 0, ...all, ...own }, back = (o: { x: number }): boolean => !fore.some(([a, b]) => o.x > a && o.x < b);
      ground(q, { ...base, length: L, holes: [...holes.filter(back), ...bays.filter(back).map(gap), ...fore.map(([a, b]): Hole => ({ x: (a + b) / 2, w: b - a - 0.02, lo: -1, hi: foot, as: 'none', open: true, ring: 0 }))] }); for (const b of bays.filter(back)) bay(q, b);
      for (const [a, b, d, off] of fore) { const r = new Part(), here = <T extends { x: number }>(l: T[]): T[] => l.filter((o) => o.x > a && o.x < b).map((o) => { const u = (o as { unit?: [number, number] }).unit; return { ...o, x: o.x - a, ...(u ? { unit: [u[0] - a, u[1] - a] as [number, number] } : {}) }; }), list = here(bays); ground(r, { ...base, length: b - a, holes: [...here(holes), ...list.map(gap)] }); for (const v of list) bay(r, v); q.add(r, a, 0, d); if (off >= 0) q.quad(base.wall, [a, -0.6, 0], [a, -0.6, d], [a, foot, d], [a, foot, 0]); if (off <= 0) q.quad(base.wall, [b, -0.6, d], [b, -0.6, 0], [b, foot, 0], [b, foot, d]); q.quad(base.wall, [a, foot, d], [b, foot, d], [b, foot, 0], [a, foot, 0]); }
      for (const [m, across] of cut[i]) { const e = sides[i].edges, n = e.length, by = n > 1 ? e[1] - e[0] : sides.flatMap((s) => (s.edges.length > 1 ? [s.edges[1] - s.edges[0]] : []))[0] ?? 0, step = Math.abs(by) === 1 ? by : 0; cutBelt(q, (m.m ?? plan.trim) as Mat, m, L, across, fore, step ? [next([e[0] - step]), next([e[n - 1] + step])] : [next([e[0] - 1, e[0] + 1]), next([e[0] - 1, e[0] + 1])]); }
      for (const [x, s] of signs) flag(q, x, Math.min(3.2, foot > 0 ? foot - 0.75 : 3.2), s); for (const [a, ya, b, yb, m] of rise) q.quad(m ?? plan.wall, [a, plan.top - 0.4, 0.012], [b, plan.top - 0.4, 0.012], [b, Math.max(yb, plan.top - 0.4), 0.012], [a, Math.max(ya, plan.top - 0.4), 0.012]); draw?.(q, L);
      if (up !== undefined && plan.drop) { const [d, t] = plan.drop, y0 = (up + d) / (1 + d / t); for (let k = 1; k < q.pos.length; k += 3) { const y = q.pos[k]; if (y < foot) q.pos[k] = y > 0 ? y0 + (y * (foot - y0)) / foot : y0 + y; } }
      if (long > 0) for (let k = 0; k < q.pos.length; k += 3) q.pos[k] *= long / L; p.add(q, 0, 0, 0); };
  });
  const lines = sides.map(({ L, x, holes: _h, bays: _b, ground: _g, rise: _r, names: _n, up: _u, fore, draw: _d, ...line }): FrontLine => ({ ...(fore ? { out: fore.map(([a, b, d]): [number, number, number] => [byAxis(x, L, a), byAxis(x, L, b), d]) } : {}), ...line, at: x.map((v) => v / L) }));
  return { front: { ...plan, shop: -1, open: true, bare: sides.flatMap((s) => s.edges), lines, rows: [{ y: [-1, -0.9], at: [] }, ...plan.rows.map((r, i) => (i || foot < 0 ? r : { ...r, y: [foot, r.y[1]] as [number, number] }))], members }, pieces };
}
export const gather = (list: Array<{ front: FrontPlan; pieces: Pieces }>): { fronts: FrontPlan[]; pieces: Pieces } => ({ fronts: list.map((h) => h.front), pieces: Object.assign({}, ...list.map((h) => h.pieces)) as Pieces });

/** n axes from the first to the last, metres */
export const even = (a: number, b: number, n: number): number[] => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / Math.max(1, n - 1));
/** one opening like another at several places */
export const same = <T extends { x: number }>(xs: number[], o: Omit<T, 'x'>): T[] => xs.map((x) => ({ ...o, x }) as T);
/** strip of roof between a cornice and the roof of the city */
export const eaves = (q: Part, L: number, y: number, z = 0.5, up = 1.3, back = -1.2, m?: Mat): void => slope(q, 0, L, y, z, y + up, back, m);
/** rain pipe with its brackets and the hopper under the eaves */
export function pipe(q: Part, x: number, y: number, m: Mat = 'metal#7f8682', z = 0.12): void {
  q.limb(m, [x, -0.6, z], [x, y - 0.35, z], 0.055, 0.055, 6); q.box(m, x - 0.13, x + 0.13, y - 0.4, y - 0.12, z - 0.1, z + 0.12); q.detail(0.08, () => { for (let v = 1.2; v < y - 1; v += 2.4) q.box(m, x - 0.08, x + 0.08, v, v + 0.05, 0, z + 0.07); });
}
export const shops = (xs: number[], o: Omit<Bay, 'x'>): Bay[] => same<Bay>(xs, o);

/** bay of `n` windows side by side on an arc, over several storeys; returns the points of its foot */
export function bowed(q: Part, o: { c: number; half: number; r: number; y0: number; y1: number; floors: Pt2[]; wall: Mat; sash: Mat; n?: number; pier?: number; rows?: number }): Pt2[] {
  const { c, half, r, y0, y1, floors, wall, sash, n = 3, pier = 0.34, rows = 2 } = o, a = (Math.acos(half / r) * 180) / Math.PI, foot = bow(c, -Math.sqrt(r * r - half * half), r, 180 - a, a, n);
  for (let i = 0; i < n; i++) q.on(foot[i], foot[i + 1], (p, l) => { const wins = floors.map(([lo, hi]) => ({ x: l / 2, w: l - pier, lo, hi })); high(p, wall, 0, l, y0, y1, wins, 0.16); for (const w of wins) { p.pane(w, -0.14, sash, l > 1.4 ? 2 : 1, rows, 0.06); p.box(wall, w.x - w.w / 2 - 0.06, w.x + w.w / 2 + 0.06, w.lo - 0.1, w.lo, 0, 0.09); } });
  return foot;
}

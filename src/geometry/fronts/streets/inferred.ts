import type { Mat, Part } from '../../heroes/iconicKit';
import { mask } from '../../heroes/ringOrnament';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import type { DisplayTile } from '../../shopRooms';
import type { FrontMember } from '../plan';
import { letters, type Hole } from './herrengassePieces';
import { stucco } from './krugerPieces';
import { hood } from './ringHegel';
import { col, corbels, field, OAK, pil, quoin, scrolls, shell, swagged, terrace, WHITE } from './ringPieces';
import { eaves, even, house, pipe, type Side } from './viertelKit';

/**
 * Ordinary fronts for houses of which no usable photograph was found. Lengths, eaves and roofs come from the survey, the style from the
 * year or the look of the neighbours; everything else is a guess and says so: `photos` stays empty. Each house still gets settings of its own.
 */
type Kind = Exclude<DisplayTile, 'vacant'>;
type Hood = 'gable' | 'bow' | 'slab' | 'shell' | 'ledge' | 'none';
interface Store { x: number; w?: number; name?: string; kind?: Kind; ink?: Mat; board?: Mat; arch?: boolean }
export interface OldSide { edges: number[]; L: number; n?: number; x?: number[]; door?: number; doorX?: number; stores?: Store[]; balcony?: [row: number, from: number, to: number]; pipes?: number[]; blind?: boolean; /** width of its windows; `bare`: no frames or hoods from here, `draw` does them; `cut`: its own openings of the ground floor in place of the usual ones */ w?: number; bare?: boolean; cut?: Hole[]; rise?: Side['rise']; draw?: (q: Part) => void }
export interface Old {
  key: string; house: string; top: number; foot: number; wall: Mat; trim: Mat; base?: Mat; plinth?: Mat; sash?: Mat; roof?: Mat;
  /** share of each storey in the height, the uppermost without its entablature */
  storeys: number[];
  /** by storey */
  hoods: Hood[]; aprons?: Array<'balusters' | 'panel' | 'swag' | 'none'>; face?: Array<'plain' | 'joints' | 'bands'>; posts?: Array<'columns' | 'pilasters' | 'none'>; keys?: boolean[];
  w?: number; frame?: number; quoins?: boolean; eave?: number; under?: 'brackets' | 'pairs' | 'corbels' | 'plain'; step?: number; frieze?: 'scrolls' | 'eyes' | 'stucco' | 'none';
  /** arched windows and shops of the ground floor, height of its arches, joints */
  low?: { arch?: boolean; w?: number; hi?: number; lo?: number; deep?: number; course?: number; smooth?: boolean; cellar?: boolean };
  sides: OldSide[];
  /** photographs that show a part of it all the same */
  photos?: string[];
}
export function old(o: Old): ReturnType<typeof house> {
  const { wall: W, trim: S, base = W, sash = WHITE, roof = 'metal#747b79', w = 1.15, frame = 0.15, eave = 0.85, step = 0.75, low = {} } = o, ent = 1.75, H = o.top - ent - o.foot, sum = o.storeys.reduce((a, b) => a + b, 0), n = o.storeys.length;
  const y: number[] = [o.foot]; for (const s of o.storeys) y.push(y[y.length - 1] + (H * s) / sum);
  const wins = o.storeys.map((_, i): [number, number] => { const h = y[i + 1] - y[i], head = o.hoods[i] === 'none' ? 0.5 : 0.92; return [y[i] + Math.min(1.05, h * 0.27), y[i + 1] - Math.max(0.42, head * Math.min(1, h / 4))]; });
  const Hi = low.hi ?? Math.min(3.75, o.foot - 0.9), Lw = low.w ?? 1.5, xsOf = (s: OldSide): number[] => s.x ?? even(s.L / (s.n ?? 1) / 2, s.L - s.L / (s.n ?? 1) / 2, s.n ?? 1);
  const orn = (q: Part, s: OldSide, xs: number[]): void => {
    const L = s.L; if (!s.bare) o.hoods.forEach((hd, i) => { const [lo, hi] = wins[i]; for (const [k, x] of xs.entries()) {
      const half = w / 2 + 0.33, above = hi + 0.14, ap = o.aprons?.[i] ?? 'none', post = o.posts?.[i] ?? 'none';
      if (post === 'pilasters') for (const t of [-1, 1]) pil(q, S, x + t * (w / 2 + 0.24), 0.24, lo - 0.05, above + 0.05, 0.11, { base: true }); if (post === 'columns') for (const t of [-1, 1]) col(q, S, x + t * (w / 2 + 0.3), 0.2, lo - 0.05, above + 0.05, 0.12, { leafy: true, block: 0.35 });
      const out = post === 'columns' ? 0.5 : 0.4; if (hd === 'gable' || hd === 'bow' || hd === 'slab') hood(q, S, W, x, above, hd, { half: half + (post === 'columns' ? 0.18 : 0.06), h: 0.3 + 0.12 * (n - i > 2 ? 1 : 0), out, relief: i < 2 }); else if (hd === 'shell') { q.box(S, x - half - 0.08, x + half + 0.08, above + 0.2, above + 0.32, 0, out, true); shell(q, S, x, above + 0.32, half, 0.4, out - 0.05, 0.13); stucco(q, S, x, above + 0.42, 0.24); } else if (hd === 'ledge') q.box(S, x - half + 0.06, x + half - 0.06, above + 0.06, above + 0.18, 0, 0.2, true);
      if (o.keys?.[i]) { if ((k + i) % 2) q.prism(S, [[x - 0.11, hi - 0.02], [x + 0.11, hi - 0.02], [x + 0.16, hi + 0.36], [x - 0.16, hi + 0.36]], 0, 0.18); else mask(q, S, x, hi + 0.14, 0.12, 0.3); }
      if (ap === 'balusters') q.balustrade(S, x - w / 2, x + w / 2, lo - 0.62, 0.44, 0.06, 0.2, 0.16); else if (ap === 'panel') field(q, S, x - w / 2, x + w / 2, lo - 0.62, lo - 0.22, 0.04, 0.05); else if (ap === 'swag') swagged(q, S, x, w * 0.8, lo - 0.28, 0.2, 0.04);
      q.box(S, x - half + 0.02, x + half - 0.02, lo - 0.16, lo - 0.02, 0, 0.17, true);
    } });
    if (o.quoins && !s.bare) for (const [x, t] of [[0, 1], [L, -1]] as const) for (let i = 0; i < n; i++) if (L > 4) quoin(q, S, x, y[i] + 0.35, y[i + 1] - 0.25, t, { w: 0.6, h: 0.42, d: 0.08 });
    const top = o.top, a = top - 0.62; if (o.under === 'brackets' || o.under === 'pairs') { const m = Math.max(1, Math.round((L - 0.4) / step)); for (let k = 0; k <= m; k++) { const x = 0.2 + (k * (L - 0.4)) / m; for (const t of o.under === 'pairs' ? [-0.15, 0.15] : [0]) if (x + t > 0.08 && x + t < L - 0.08) bracket(q, S, x + t, a - 0.72, a, 0, eave * 0.7, o.under === 'pairs' ? 0.16 : 0.21); } } else if (o.under === 'corbels') corbels(q, S, 0.1, L - 0.1, a - 0.22, a, eave * 0.55, 0.42, 0.18);
    const fy = top - ent + 0.42; if (o.frieze === 'scrolls') scrolls(q, S, 0.3, L - 0.3, fy, 0.24); else if (o.frieze === 'eyes') for (const x of xs) q.detail(0.1, () => { q.box('#383734', x - 0.3, x + 0.3, fy - 0.11, fy + 0.11, 0.003, 0.012); field(q, S, x - 0.4, x + 0.4, fy - 0.2, fy + 0.2, 0.05, 0.06); }); else if (o.frieze === 'stucco') for (const x of xs) stucco(q, S, x, fy, 0.3);
    eaves(q, L, top, eave, 0.4, -0.75, roof); for (const x of s.pipes ?? []) pipe(q, x, top - 0.9, 'metal#7e8482', 0.12);
    if (s.balcony) { const [r, f, t] = s.balcony, at = xs.slice(f, t + 1); terrace(q, S, xs[f] - w / 2 - 0.55, xs[t] + w / 2 + 0.55, wins[r][0] - 0.22, 0.95, at.length > 1 ? at.slice(1).map((v, i) => (v + at[i]) / 2).concat([xs[f] - w / 2 - 0.25, xs[t] + w / 2 + 0.25]) : [xs[f] - w / 2 - 0.2, xs[t] + w / 2 + 0.2], { drop: 0.75, w: 0.3, rail: 'iron', h: 0.9 }); }
    for (const st of s.stores ?? []) if (st.name) { const sw = Math.min(st.w ?? Lw, 5) + 0.3, by = Hi + 0.16; if (st.board) q.box(st.board, st.x - sw / 2, st.x + sw / 2, by, by + 0.52, 0, 0.13, true); letters(q, st.ink ?? '#2f2c28', st.name, st.x, by + 0.26, 0.3, st.board ? 0.135 : 0.06, sw * 0.88, 0.02, false); }
  };
  const holes = (s: OldSide, xs: number[]): Hole[] => {
    if (s.cut) return s.cut; if (s.blind) return []; const out: Hole[] = [], dx = s.doorX ?? (s.door !== undefined ? xs[s.door] : undefined), taken: Array<[number, number]> = [];
    if (dx !== undefined) { out.push({ x: dx, w: 1.7, lo: -1, hi: Hi + 0.1, arch: low.arch, as: 'door', m: OAK, light: 'glass', ring: low.smooth ? 0.16 : 0, wedge: low.arch && !low.smooth ? 0.42 : undefined, deep: 0.45 }); taken.push([dx - 0.95, dx + 0.95]); }
    for (const st of s.stores ?? []) { const sw = st.w ?? Lw; out.push({ x: st.x, w: sw, lo: 0.4, hi: Hi, arch: st.arch ?? (low.arch && sw < 2.4), as: 'glazed', kind: st.kind ?? 'generic', m: 'sash#3d3a34', ring: low.smooth ? 0.1 : 0 }); taken.push([st.x - sw / 2 - 0.1, st.x + sw / 2 + 0.1]); }
    for (const x of xs) if (!taken.some(([a, b]) => x + Lw * 0.42 > a && x - Lw * 0.42 < b)) { const lw = Lw * 0.84; out.push({ x, w: lw, lo: low.lo ?? 1.15, hi: Hi, arch: low.arch, as: 'sash', m: sash, ring: low.smooth ? 0.12 : 0, wedge: low.arch && !low.smooth ? 0.38 : undefined, cols: 2, rows: 2, sill: true }); if (low.cellar) out.push({ x, w: 0.8, lo: 0.25, hi: 0.68, as: 'slot', ring: 0 }); }
    return out;
  };
  const members: FrontMember[] = [{ is: 'cornice', y: [o.foot - 0.42, o.foot + 0.05], d: 0.32, under: 'none' }]; for (let i = 1; i < n; i++) members.push(i === n - 1 && n > 2 ? { is: 'cornice', y: [y[i] - 0.18, y[i] + 0.12], d: 0.24, under: 'none' } : { is: 'belt', y: [y[i] - 0.05, y[i] + 0.12], d: 0.12 }); members.push({ is: 'belt', y: [o.top - ent, o.top - ent + 0.14], d: 0.1 }, { is: 'cornice', y: [o.top - 0.62, o.top], d: eave, under: 'none' });
  return house({
    key: o.key, house: o.house, photos: o.photos ?? [], top: o.top, foot: o.foot, wall: W, trim: S, rough: W, base, sashes: sash, members,
    ground: { trim: S, course: low.course ?? 0.44, len: low.smooth ? 60 : 1.3, deep: low.deep ?? 0.05, from: 0.85, to: o.foot - 0.5, foot: [0.78, 0.1, o.plinth ?? '#aaa498'] },
    sides: o.sides.map((s): Side => { const xs = xsOf(s); return { edges: s.edges, L: s.L, x: xs, holes: holes(s, xs), ...(s.rise ? { rise: s.rise } : {}), ...(s.w ? { rows: Object.fromEntries(o.storeys.map((_, i) => [i + 1, { w: s.w }])) } : {}), draw: (q) => { orn(q, s, xs); s.draw?.(q); } }; }),
    rows: o.storeys.map((_, i) => ({ y: [y[i], i === n - 1 ? o.top : y[i + 1]] as [number, number], w, lo: wins[i][0], hi: wins[i][1], frame, sash: [2, 2] as [number, number], sill: false, face: o.face?.[i] ?? 'plain', course: 0.44, len: 1.3, deep: 0.03 })),
  });
}

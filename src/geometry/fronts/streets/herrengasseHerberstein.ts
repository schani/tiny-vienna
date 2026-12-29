import type { Pt2 } from '../../../types';
import { pilaster, reclining } from '../../heroes/eastKit';
import { crownedShield } from '../../heroes/edgeKit';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { frame as panel, scroll } from '../../heroes/palaceKit';
import { festoon, leaf, mask, rosette } from '../../heroes/ringOrnament';
import { balcony } from '../../landmarks/arkaden/house';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import type { DisplayTile } from '../../shopRooms';
import { each, from, ground, letters, type Hole } from './herrengassePieces';

/** Palais Herberstein on the Michaelerplatz: two long sides with bays that step forward, and between them a corner on a circle. */

type Kind = Exclude<DisplayTile, 'vacant'>;
const both = [-1, 1] as const;
export const HER = { wall: '#dddcd8', trim: '#e0dfdb', foot: '#b7ab98', sash: 'sash#e2e3e1', wood: 'sash#5a5040', roof: 'metal#8e9aa0' } as const;
const H = HER;
/** the corner: length and radius of its arc, chord between its ends as line 10 of the plan has it */
const ROUND = { r: 5.66, length: 13.8, chord: 10.634 };

/** Wraps what is drawn on a flat front of `length` round a circle that begins and ends on the plane z = 0; long faces are cut into strips. */
function wrap(q: Part, length: number, r: number, chord: number, step = 0.6): Part {
  const out = new Part(), low = r * Math.cos(length / 2 / r), at = ([x, y, z]: number[]): V3 => { const a = (x - length / 2) / r; return [chord / 2 + Math.sin(a) * (r + z), y, Math.cos(a) * (r + z) - low]; };
  for (let i = 0; i < q.tint.length; i++) {
    const room = q.rooms[i], c = [0, 1, 2].map((k) => [...q.pos.slice(i * 9 + k * 3, i * 9 + k * 3 + 3), ...(room ? room.slice(k * 2, k * 2 + 2) : [])]);
    const [lo, hi] = [Math.min(...c.map((v) => v[0])), Math.max(...c.map((v) => v[0]))], k0 = Math.floor(lo / step + 1e-6), k1 = Math.ceil(hi / step - 1e-6);
    const pieces: number[][][] = [];
    if (hi - lo < step * 1.2 || (q.slim[i] && q.slim[i] < 0.17 && hi - lo < 1.1)) pieces.push(c);
    else for (let k = k0; k < k1; k++) {
      let poly = c;
      for (const [edge, s] of [[k * step, 1], [(k + 1) * step, -1]]) {
        const next: number[][] = [];
        poly.forEach((a, j) => { const b = poly[(j + 1) % poly.length], [da, db] = [(a[0] - edge) * s, (b[0] - edge) * s]; if (da >= 0) next.push(a); if ((da > 1e-7 && db < -1e-7) || (da < -1e-7 && db > 1e-7)) { const t = da / (da - db); next.push(a.map((v, n) => v + (b[n] - v) * t)); } });
        poly = next;
      }
      if (poly.length > 2) pieces.push(poly);
    }
    for (const poly of pieces) for (let k = 1; k + 1 < poly.length; k++) { const t = [poly[0], poly[k], poly[k + 1]]; out.tri(q.tint[i], at(t[0]), at(t[1]), at(t[2]), q.light[i]); out.like(q, i, true); if (room) out.rooms[out.tint.length - 1] = t.flatMap((v) => v.slice(3, 5)); }
  }
  return out;
}

const arch = (x: number, kind: Kind, more: Partial<Hole> = {}): Hole => ({ x, w: 2.05, lo: 0.42, hi: 4.6, arch: true, as: 'shop', kind, m: H.wood, ring: 0.02, out: 0.02, wedge: 0.78, half: 1.42, ...more });
/** round-headed openings between raised blocks, and the low storey over them */
function lower(q: Part, L: number, holes: Hole[], small: Array<[x: number, w: number]>): void {
  ground(q, { length: L, top: 6.15, wall: H.wall, trim: H.trim, foot: [1.15, 0.12, H.foot], course: 0.62, len: 1.5, deep: 0.085, holes });
  // beam between door and fanlight
  for (const o of holes) if (o.as === 'shop' || o.as === 'glazed') { const y = o.hi - o.w / 2; q.box(H.wood, o.x - o.w / 2, o.x + o.w / 2, y - 0.2, y + 0.04, -0.24, -0.08); for (const s of both) q.box(H.wood, o.x + s * o.w / 2 - 0.06, o.x + s * o.w / 2 + 0.06, -0.6, y, -0.24, -0.1); if (o.as === 'shop') q.box(H.foot, o.x - o.w / 2, o.x + o.w / 2, -1, 0.42, -0.3, -0.06);
    // step of granite, as wide as the opening: the bare wall under a door would show where the pavement falls
    else q.box('#77746e', o.x - o.w / 2 + 0.01, o.x + o.w / 2 - 0.01, -1, 0.13, -0.3, 0.05); }
  q.run([[0, 0], [L, 0]], [[0, 6.1], [0.1, 6.12], [0.14, 6.2], [0.14, 6.3], [0, 6.34]], H.trim);
  const p = new Part(); ground(p, { length: L, top: 4.15, wall: H.wall, trim: H.trim, course: 0.6, len: 1.5, deep: 0.075, from: 0.22, to: 3.75, holes: small.map(([x, w]): Hole => ({ x, w, lo: 0.8, hi: 2.62, as: 'sash', m: H.sash, ring: 0.16, out: 0.06, rows: 1 })) }); q.add(p, 0, 6.15, 0);
  for (const [x, w] of small) { q.prism(H.trim, [[x - 0.16, 8.76], [x + 0.16, 8.76], [x + 0.26, 9.62], [x - 0.26, 9.62]], 0, 0.13); q.run([[x - w / 2 - 0.2, 0], [x + w / 2 + 0.2, 0]], [[0, 6.78], [0.12, 6.8], [0.14, 6.94], [0, 6.97]], H.trim); }
}
/** hood that swings up over the middle, its ends level; half: half its width */
function brow(p: Part, half: number, y: number, rise: number): void {
  const n = 14, at = (i: number): Pt2 => { const t = (2 * i) / n - 1, a = Math.min(1, Math.max(0, (0.72 - Math.abs(t)) / 0.5)); return [t * half, y + rise * a * a * (3 - 2 * a)]; };
  p.curve(() => { for (const [lo, hi, d] of [[0, 0.09, 0.14], [0.09, 0.2, 0.26], [0.2, 0.28, 0.36]]) for (let i = 0; i < n; i++) { const [a, b] = [at(i), at(i + 1)]; p.prism(H.trim, [[a[0], a[1] + lo], [b[0], b[1] + lo], [b[0], b[1] + hi], [a[0], a[1] + hi]], 0, d); } });
}
/** ornament of a window in the first and the second floor: keystone, leaves, hood, field with leaves under the next sill */
const dress = (half: number, top: number): ((p: Part) => void) => (p) => {
  const m = H.trim;
  p.prism(m, [[-0.13, top + 0.02], [0.13, top + 0.02], [0.24, 15.92], [-0.24, 15.92]], 0, 0.17); brow(p, half + 0.5, 15.42, 0.62);
  p.detail(0.1, () => { for (const s of both) { leaf(p, m, [s * 0.26, 15.7], [s * (half + 0.12), 15.28], 0.3, 0.01, 0.08, s * 0.05, true); leaf(p, m, [s * (half + 0.3), 15.3], [s * (half + 0.3), 14.5], 0.2, 0.01, 0.07, 0, true); } });
  p.box(m, -half - 0.05, half + 0.05, 16.66, 17.28, 0, 0.05); panel(p, m, -half - 0.1, half + 0.1, 16.62, 17.3, 0, 0.08, 0.07);
  p.detail(0.08, () => { festoon(p, m, -half * 0.75, half * 0.75, 17.16, 0.08, 0.26, 0.05); });
  for (const s of both) p.box(m, s * (half + 0.08) - 0.1, s * (half + 0.08) + 0.1, 16.6, 17.34, 0, 0.12);
  p.run([[-half - 0.26, 0], [half + 0.26, 0]], [[0, 17.3], [0.14, 17.32], [0.18, 17.42], [0, 17.46]], m);
  p.prism(m, [[-0.14, 19.95], [0.14, 19.95], [0.24, 20.62], [-0.24, 20.62]], 0, 0.12); p.detail(0.1, () => { for (const s of both) leaf(p, m, [s * 0.2, 20.5], [s * (half + 0.2), 20.34], 0.24, 0.01, 0.07, s * 0.06, true); });
  p.run([[-half - 0.12, 0], [half + 0.12, 0]], [[0, 22.42], [0.12, 22.44], [0.15, 22.54], [0, 22.58]], m);
};
/** field with a shell under the window sills of the first floor */
function apron(p: Part): void { panel(p, H.trim, -0.86, 0.86, 10.72, 11.2, 0, 0.07, 0.05); p.detail(0.08, () => { rosette(p, H.trim, 0, 10.96, 0.02, 0.16, 0.08); for (const s of both) leaf(p, H.trim, [s * 0.16, 10.96], [s * 0.72, 10.94], 0.26, 0.02, 0.08, 0.04, true); }); p.run([[-0.98, 0], [0.98, 0]], [[0, 11.14], [0.12, 11.16], [0.16, 11.26], [0, 11.3]], H.trim); }
/** pilaster over two floors; above it a child with fruit before the pier of the last floor */
const post = (child: boolean): ((p: Part) => void) => (p) => {
  const m = H.trim, w = 0.82;
  p.box(m, -w / 2 - 0.08, w / 2 + 0.08, 10.62, 11.2, 0, 0.26); pilaster(p, m, 0, w, 11.2, 20.25, 0, 0.17, 'ionic'); p.box(m, -w / 2 - 0.02, w / 2 + 0.02, 20.25, 20.75, 0, 0.2);
  p.detail(0.09, () => { for (const s of both) { for (let i = 0; i < 3; i++) p.ball(m, [s * 0.3, 19.72 - i * 0.13, 0.26], [0.07 - i * 0.012, 0.09, 0.06], 5); leaf(p, m, [0, 20.5], [s * 0.34, 20.5], 0.22, 0.2, 0.05, 0.02, true); } });
  p.box(m, -w / 2, w / 2, 21.6, 25.7, 0, 0.17); panel(p, m, -w / 2 + 0.06, w / 2 - 0.06, 21.8, 25.5, 0.17, 0.06, 0.03);
  if (!child) return;
  p.detail(0.14, () => {
    p.box(m, -0.3, 0.3, 22.0, 22.5, 0.17, 0.3); p.limb(m, [0, 23.3, 0.34], [0.03, 23.95, 0.38], 0.19, 0.21, 9); p.ball(m, [0.02, 24.34, 0.42], [0.17, 0.2, 0.18], 9);
    for (const s of both) { p.limb(m, [s * 0.1, 23.3, 0.36], [s * 0.15, 22.86, 0.46], 0.13, 0.09, 7); p.limb(m, [s * 0.15, 22.86, 0.46], [s * 0.1, 22.5, 0.36], 0.09, 0.05, 6); p.limb(m, [s * 0.2, 24.0, 0.38], [s * 0.34, 24.4, 0.38], 0.07, 0.06, 6); p.limb(m, [s * 0.34, 24.4, 0.38], [s * 0.1, 24.62, 0.36], 0.06, 0.04, 6); for (let i = 0; i < 6; i++) p.ball(m, [s * (0.34 + 0.03 * (i % 2)), 24.5 - i * 0.29, 0.25], [0.1, 0.13, 0.1], 5); }
  });
};
/** balcony with a bowed rail of wrought iron, on two brackets, a head between them */
function perch(q: Part, x: number, half = 1.25): void { balcony(q, { x0: x - half, x1: x + half, y: 10.62, d: 0.92, m: H.trim, rail: 'scroll', h: 1.05, at: [x - half + 0.35, x + half - 0.35], drop: 0.7 }); q.detail(0.12, () => mask(q, H.trim, x, 9.86, 0.34, 0.66, true)); q.box(H.trim, x - 0.2, x + 0.2, 9.5, 10.4, 0, 0.3); }
/** portal: pillars with bosses carry the two halves of a round gable, arms in the gap */
function portal(q: Part, x: number): void {
  const m = H.trim, k = 5.47, r = 2.89, [a, b] = [0.365, 1.235];
  for (const s of both) {
    const c = x + s * 1.88; q.box(m, c - 0.32, c + 0.32, 1.1, 5.15, 0, 0.2); for (const y of [1.55, 2.75, 3.95]) { q.box(m, c - 0.38, c + 0.38, y, y + 0.55, 0, 0.27); }
    scroll(q, m, c, 4.5, 5.12, 0.12, 0.3, 0.5); q.box(H.foot, c - 0.4, c + 0.4, -1, 1.15, 0, 0.3); q.box(m, c - 0.4, c + 0.4, 5.15, 6.2, 0, 0.3);
    for (const [i, o, d] of [[0, 0.16, 0.3], [0.16, 0.3, 0.44], [0.3, 0.38, 0.54]]) q.arc(m, x, k + 0.02, r + i - 0.3, r + o - 0.3, 0, d, s > 0 ? a : Math.PI - b, s > 0 ? b : Math.PI - a, 9);
    q.box(m, x + s * 1.0 - 0.18, x + s * 1.0 + 0.18, 6.5, 8.0, 0, 0.28); q.box(m, x + s * 1.02 - 0.3, x + s * 1.02 + 0.3, 7.9, 8.12, 0, 0.56); scroll(q, m, x + s * 1.35, 8.05, 8.85, 0, 0.3, 0.3);
  }
  q.run([[x - 2.35, 0], [x - 2.35, 0.32], [x - 1.4, 0.32], [x - 1.4, 0.12], [x + 1.4, 0.12], [x + 1.4, 0.32], [x + 2.35, 0.32], [x + 2.35, 0]], [[0, 6.14], [0.08, 6.18], [0.12, 6.32], [0.24, 6.38], [0.24, 6.5], [0, 6.54]], m);
  crownedShield(q, m, x, 4.7, 0.3, 1.75);
}
/** a stretch of the long sides */
interface Bay { length: number; X: number[]; kinds: Kind[]; gate?: number; balconies?: number[]; posts?: number[]; child?: boolean }
const bay = (o: Bay) => from((q) => {
  lower(q, o.length, o.X.map((x, i) => (i === o.gate ? arch(x, o.kinds[i], { w: 2.45, hi: 4.7, lo: 0.12, as: 'glazed' }) : arch(x, o.kinds[i]))), o.X.map((x) => [x, 1.2]));
  each(q, 'her dress', o.X, dress(0.72, 14.95)); each(q, 'her apron', o.X.filter((_, i) => !o.balconies?.includes(i)), apron);
  each(q, `her post${o.child}`, o.posts ?? [], post(!!o.child)); for (const i of o.balconies ?? []) perch(q, o.X[i]);
  if (o.gate !== undefined) portal(q, o.X[o.gate]);
  // bells of leaves on the piers between the windows
  if (!o.posts) q.detail(0.1, () => { for (let i = 0; i + 1 < o.X.length; i++) { const x = (o.X[i] + o.X[i + 1]) / 2; for (let k = 0; k < 4; k++) q.ball(H.trim, [x, 24.9 - k * 0.2, 0.04], [0.11 - k * 0.02, 0.12, 0.07], 6); } });
  each(q, 'her dormer', o.X, dormer);
});
function dormer(p: Part): void { const z = -0.55, m = H.roof; p.box(m, -0.62, 0.62, 27.2, 28.75, z - 1.6, z); p.arc(m, 0, 28.75, 0, 0.62, z - 1.6, z, 0, Math.PI, 14); p.arc(m, 0, 28.75, 0.46, 0.7, z, z + 0.12, 0, Math.PI, 14); for (const s of both) p.box(m, s * 0.58 - 0.12, s * 0.58 + 0.12, 27.4, 28.75, z, z + 0.12); p.pane({ x: 0, w: 0.92, lo: 27.55, hi: 29.21, arch: true }, z + 0.02, H.sash, 2, 0, 0.05, '#36424a'); }

/** the corner on the Michaelerplatz, drawn flat and wrapped */
const corner = from((p) => {
  const q = new Part(), { length: L, r, chord } = ROUND, c = L / 2, m = H.trim, X = [c - 4, c, c + 4], P = [c - 5.85, c - 2.3, c + 2.3, c + 5.85];
  lower(q, L, [arch(X[0], 'bags'), arch(X[1], 'bags', { w: 2.5, hi: 4.65, lo: 0.12, as: 'glazed' }), arch(X[2], 'bags')], [[X[0], 1.25], [X[1], 1.55], [X[2], 1.25]]);
  const row = (y0: number, y1: number, wins: Win[]) => { q.wall(H.wall, 0, L, y0, y1, wins, 0, 0.26); for (const w of wins) { q.casement(w, -0.2, H.sash, 2, 0); const h = w.w / 2; if (w.arch) { q.arc(m, w.x, w.hi - h, h, h + 0.16, 0, 0.08, 0, Math.PI, 14); for (const s of both) q.box(m, w.x + (s < 0 ? -h - 0.16 : h), w.x + (s < 0 ? -h : h + 0.16), w.lo, w.hi - h, 0, 0.08); } else panel(q, m, w.x - h - 0.16, w.x + h + 0.16, w.lo - 0.02, w.hi + 0.16, 0, 0.16, 0.08); } };
  row(10.3, 16.9, [{ x: X[0], w: 1.35, lo: 10.66, hi: 14.95, arch: true }, { x: X[1], w: 2.2, lo: 10.66, hi: 15.0 }, { x: X[2], w: 1.35, lo: 10.66, hi: 14.95, arch: true }]);
  row(16.9, 21, [[X[0], 1.3], [X[1], 1.42], [X[2], 1.3]].map(([x, w]): Win => ({ x, w, lo: 17.45, hi: 19.8 }))); row(21, 27.2, [{ x: X[1], w: 1.4, lo: 22.7, hi: 24.45 }]);
  for (const x of [X[0], X[2]]) { const t = new Part(); dress(0.72, 14.95)(t); q.add(t, x, 0, 0); } { const t = new Part(); dress(1.12, 15.05)(t); q.add(t, X[1], 0, 0); }
  for (const x of P) { const t = new Part(); post(false)(t); q.add(t, x, 0, 0); }
  // balcony in front of all three windows, heads and brackets under it
  balcony(q, { x0: c - 5.3, x1: c + 5.3, y: 10.62, d: 0.95, m, rail: 'scroll', h: 1.05, at: [c - 5, c - 2.3, c + 2.3, c + 5], drop: 0.7 });
  for (const x of X) { q.box(m, x - 0.2, x + 0.2, 9.45, 10.4, 0, 0.3); q.detail(0.12, () => mask(q, m, x, 9.84, 0.34, 0.7, x !== X[0])); }
  // round gable, cut open for the last window
  const [y, k] = [19.1, 6.14], [a, b] = [0.43, 1.29];
  for (const s of both) {
    for (const [i, o, d] of [[0.4, 0.22, 0.34], [0.22, 0.08, 0.5], [0.08, 0, 0.62]]) q.arc(m, c, y, k - i, k - o, 0, d, s > 0 ? a : Math.PI - b, s > 0 ? b : Math.PI - a, 14);
    q.box(m, c + s * 1.88 - 0.36, c + s * 1.88 + 0.36, 21.6, 24.75, 0, 0.42); panel(q, m, c + s * 1.88 - 0.26, c + s * 1.88 + 0.26, 21.85, 24.5, 0.42, 0.06, 0.03); q.run([[c + s * 1.88 - 0.4, 0], [c + s * 1.88 - 0.4, 0.44], [c + s * 1.88 + 0.4, 0.44], [c + s * 1.88 + 0.4, 0]], [[0, 24.7], [0.1, 24.76], [0.2, 24.92], [0.24, 25.08], [0, 25.14]], m);
    q.detail(0.16, () => { leaf(q, m, [c + s * 2.6, 22.0], [c + s * 4.3, 22.2], 0.5, 0.02, 0.1, s * 0.12, true); leaf(q, m, [c + s * 2.7, 22.3], [c + s * 3.4, 23.2], 0.4, 0.02, 0.1, -s * 0.1, true); for (let i = 0; i < 5; i++) leaf(q, m, [c + s * 1.14, 22.5 + i * 0.45], [c + s * (i % 2 ? 1.36 : 1.0), 22.95 + i * 0.45], 0.24, 0.01, 0.07, 0.05, true); });
    // winged figures lean on the shields of two families
    const g = new Part(); reclining(g, m, 0, 0, 0, 2.05, s); g.detail(0.2, () => { for (let i = 0; i < 6; i++) leaf(g, m, [s * 0.1, 1.15], [s * (0.55 + i * 0.27), 2.0 - i * 0.16], 0.42, -0.25, 0.1, s * 0.12, true); for (let i = 0; i < 5; i++) leaf(g, m, [-s * 0.1, 1.2], [-s * (0.2 + i * 0.09), 2.1 - i * 0.14], 0.3, -0.25, 0.08, -s * 0.08, true); });
    q.add(g, c + s * 2.7, 24.75, 0.34); q.ball(m, [c + s * 1.75, 25.75, 0.6], [0.4, 0.62, 0.16], 14); q.ball(m, [c + s * 1.75, 25.75, 0.68], [0.27, 0.44, 0.15], 12); scroll(q, m, c + s * 1.75, 26.1, 26.65, 0.4, 0.4, 0.4);
  }
  // main ledge with its blocks, beam below
  q.run([[0, 0], [L, 0]], [[0, 10.28], [0.12, 10.3], [0.2, 10.42], [0.26, 10.5], [0.26, 10.6], [0, 10.64]], m);
  q.run([[0, 0], [L, 0]], [[0, 20.7], [0.1, 20.72], [0.1, 21.0], [0.18, 21.06], [0.3, 21.24], [0.4, 21.32], [0.4, 21.46], [0, 21.56]], m); q.run([[0, 0], [L, 0]], [[0, 25.66], [0.1, 25.7], [0.14, 25.86], [0, 25.9]], m);
  q.run([[0, 0], [L, 0]], [[0, 26.3], [0.2, 26.32], [0.24, 26.6], [0.86, 26.62], [0.86, 26.9], [0.94, 26.96], [1.0, 27.2], [1.0, 27.3], [0, 27.42]], m); q.run([[0, 0], [L, 0]], [[1.0, 27.3], [1.03, 27.32], [0, 27.5]], H.roof);
  const n = 16; for (let i = 0; i < n; i++) { const x = ((i + 0.5) * L) / n; if (Math.abs(x - c) > 1) q.box(m, x - 0.17, x + 0.17, 26.3, 26.6, 0.2, 0.8); }
  for (const x of [c - 3.6, c + 3.6]) { const t = new Part(); dormer(t); q.add(t, x, 0, 0); }
  p.add(wrap(q, L, r, chord), 0, 0, 0);
  // what must not bend: arms of the family under their crown, and the letters of the shop
  const t = new Part(), z = r - r * Math.cos(L / 2 / r), e = chord / 2; crownedShield(t, m, 0, 0, 0, 4.3); p.add(t, e, 25.2, z + 0.5); p.box(m, e - 0.5, e + 0.5, 24.7, 25.5, z, z + 0.62);
  letters(p, 'metal#6f6f6c', 'MCM', e, 5.82, 0.5, z + 0.12, 2, 0.08);
});

const four = (L: number, a: number): number[] => Array.from({ length: 4 }, (_, i) => a + (i * (L - 2 * a)) / 3);
export const herberstein = {
  herrengasseHerCorner: corner,
  herrengasseHerA: bay({ length: 6.61, X: [3.3], kinds: ['generic'], balconies: [0], posts: [1.05, 5.55], child: true }),
  herrengasseHerB: bay({ length: 12.22, X: four(12.22, 1.62), kinds: ['generic', 'generic', 'supermarket', 'supermarket'] }),
  herrengasseHerC: bay({ length: 13.2, X: [2.5, 6.6, 10.7], kinds: ['supermarket', 'supermarket', 'supermarket'], gate: 1, balconies: [1], posts: [0.55, 4.5, 8.7, 12.65], child: true }),
  herrengasseHerD: bay({ length: 12.55, X: four(12.55, 1.66), kinds: ['cafe', 'cafe', 'cafe', 'cafe'] }),
  herrengasseHerE: bay({ length: 6.66, X: [3.33], kinds: ['cafe'], balconies: [0], posts: [1.05, 5.6], child: true }),
  herrengasseHerF: bay({ length: 6.345, X: [3.17], kinds: ['men'], balconies: [0], posts: [0.95, 5.35], child: true }),
  herrengasseHerG: bay({ length: 13.195, X: four(13.195, 1.75), kinds: ['men', 'men', 'men', 'men'] }),
  herrengasseHerH: bay({ length: 8.343, X: [4.17], kinds: ['cafe'], gate: 0, balconies: [0], posts: [0.7, 7.6], child: true }),
  herrengasseHerStep: from((q) => { q.box(H.foot, 0, 0.9, -1, 1.1, 0, 0.02); }),
};

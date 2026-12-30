import { Part, type Mat } from '../../heroes/iconicKit';
import { rosette } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontMember } from '../plan';
import { curl } from './boersegasseF';
import type { Hole } from './herrengassePieces';
import { bluePlate } from './hohenstaufengassePieces';
import { archFrame, at, consoles, depth, house, passageDoor, type Band, type Other, type Side, type Storey } from './rathausKit';
import { quoin } from './ringPieces';
import { stoneBalcony, type Dress } from './textilKit';

/**
 * Schmerlingplatz 4 and 5, two houses built as one: arches in bossed stone, pilasters with vines, ionic gables, garlands, a heavy cornice on
 * brackets and a wall of brick with chimney pots along the ridge. The house to the Reichsratsstraße is measured, the other one is its mirror image.
 */
export const S = 'schmerl';
const M = { wall: '#cfcbc2', trim: '#d3cec4', low: '#cac5bb', shade: '#a39e94', foot: '#bdb7ab', brown: 'sash#65483a', grey: 'sash#4c4b4a', dark: 'sash#39312c', lead: 'metal#8b9192', brick: '#96594a', IRON: 'iron#26241f' };
/** main front and the one round the corner, their lengths, the corner bay, axes in the house on the right */
const LS = 26.19, LR = 22.31, C0 = 18.93, OUT = 0.3;
const XS = [1.41, 4.57, 7.76, 10.95, 14.1, 17.3, 22.41], XR = [1.52, 4.3, 7.04, 9.8, 12.5, 15.16, 18.75];
const flip = (xs: number[], L: number): number[] => xs.map((x) => +(L - x).toFixed(3)).reverse();

const D1: Dress = { h: 0.55, lo: 7.75, hi: 10.15, f: [0.1, 0.05], pier: { w: 0.32, d: 0.1 }, ap: { y: 7.02, as: 'bal', d: 0.12 } };
const D2: Dress = { h: 0.54, lo: 12.38, hi: 14.75, f: [0.09, 0.05], pier: { w: 0.27, d: 0.14, cap: 'ionic', flutes: 4, foot: 0.2 }, ap: { y: 11.66, as: 'bal', d: 0.14 }, top: 15.45, out: 0.48, rise: 0.56, eave: 1.38 };
const D2B: Dress = { ...D2, ap: undefined }, D1B: Dress = { ...D1, ap: undefined };
const D3: Dress = { h: 0.54, lo: 17.05, hi: 19.3, f: [0.16, 0.08], con: 0.42, top: 19.98, out: 0.44, rise: 0.58, eave: 1.3, stand: 0.84 };
const D4: Dress = { h: 0.5, lo: 21.66, hi: 23.5, f: [0.18, 0.06] };

/** vine in low relief on a pilaster */
const vine = (q: Part, x: number, z: number): void => stamp(q, 'schmerl vine', x, 0, z, (t) => {
  const m = M.trim; t.box(m, -0.12, 0.12, 7.98, 8.02, 0, 0.025); t.detail(0.05, () => { t.limb(m, [0, 8.05, 0.01], [0, 9.72, 0.01], 0.018, 0.012, 4); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const y = 8.12 + i * 0.27, o: Array<[number, number]> = [[0, y], [s * 0.1, y + 0.05], [s * 0.115, y + 0.18], [s * 0.03, y + 0.13]]; t.prism(m, s > 0 ? o : o.reverse(), 0, 0.03); } rosette(t, m, 0, 9.82, 0, 0.07); });
});
/** garland of fruit in a few thick pieces, under the windows of the second storey */
const swag = (t: Part, m: Mat, x: number): void => t.detail(0.1, () => { const p = (k: number): [number, number, number] => [x + k * 0.29, 16.8 - 0.26 * (1 - k * k), 0.08]; for (let i = 0; i < 4; i++) { const k = -1 + i / 2; t.limb(m, p(k), p(k + 0.5), i % 3 ? 0.075 : 0.045, i === 1 ? 0.085 : i === 2 ? 0.06 : i ? 0.04 : 0.07, 5); } t.ball(m, [x, 16.53, 0.1], [0.08, 0.07, 0.07], 5); if (x > 0) for (const u of [-0.33, 0, 0.33]) t.limb(m, [u * 1.95, 16.82, 0.07], [u * 1.95, 16.5, 0.07], 0.05, 0.02, 4); });
/** what stands at every axis besides the dress of its windows */
const axis = (q: Part, x: number, z: number, corner: boolean): void => {
  const m = M.trim;
  for (const s of [-1, 1]) vine(q, x + s * 0.81, z + 0.1);
  if (corner) for (const s of [-1, 1]) { at(q, z, (t) => { t.box(m, x + s * 1.27 - 0.16, x + s * 1.27 + 0.16, 7.05, 10.25, 0, 0.1); t.box(m, x + s * 1.27 - 0.21, x + s * 1.27 + 0.21, 10.12, 10.25, 0, 0.15); t.box(m, x + s * 1.15 - 0.42, x + s * 1.15 + 0.42, 10.25, 10.42, 0, 0.13); curl(t, x + s * 1.12, 12.86, 0.02, 0.24, s as 1 | -1, 0.16, 1.5, m); }); vine(q, x + s * 1.27, z + 0.1); }
  stamp(q, 'schmerl axis', x, 0, z, (t) => {
    t.box(m, -1.02, 1.02, 10.25, 10.42, 0, 0.13);
    // teeth under the gable of the main storey, garland over it
    t.detail(0.06, () => t.dentils(m, -0.92, 0.92, 15.06, 15.17, 0, 0.2, 0.13));
    t.box(m, -0.74, 0.74, 16.3, 16.94, 0, 0.05); for (const s of [-0.33, 0.33]) swag(t, m, s);
    t.run([[-0.86, 0], [0.86, 0]], [[0, 16.92], [0.12, 16.95], [0.15, 17.03], [0, 17.06]], m);
    for (const s of [-1, 1]) t.box(m, s * 0.73 - 0.06, s * 0.73 + 0.06, 21.66, 23.68, 0, 0.09);
  });
};
/** wave that runs along the frieze, small blocks below it, brackets of the main cornice, sheet of the gutter */
const upper = (q: Part, s: Side, a: number, b: number): void => {
  const m = M.trim, z = (x: number): number => depth(s, x), L = s.L;
  const n = Math.round(L / 0.62); for (let i = 0; i < n; i++) { const x = ((i + 0.5) * L) / n; stamp(q, 'schmerl wave', x, 0, z(x), (t) => t.detail(0.09, () => { curl(t, -0.04, 24.36, 0.01, 0.17, 1, 0.07, 1.5, m); t.limb(m, [0.06, 24.2, 0.03], [0.32, 24.5, 0.03], 0.05, 0.03, 4); })); }
  const k = Math.round(L / 0.59); consoles(q, m, Array.from({ length: k }, (_, i) => ((i + 0.5) * L) / k), { y: [24.98, 25.42], d: 0.68, w: 0.24, z, bare: true });
  q.box(M.lead, -a, L + b, 26.06, 26.66, -0.5, 0.42, true); q.detail(0.05, () => { for (let x = 0.4; x < L; x += 0.62) q.box(M.lead, x - 0.015, x + 0.015, 26.12, 26.68, 0.4, 0.45); });
};
/** wall of brick along the ridge with a row of chimney pots, `d` behind the front */
const ridge = (q: Part, a: number, b: number, d: number, y: number): void => {
  q.box(M.brick, a, b, y - 1.6, y + 0.72, -d - 0.7, -d, true); q.box('#a56a58', a - 0.06, b + 0.06, y + 0.42, y + 0.56, -d - 0.76, -d + 0.06, true); q.box('#8b8379', a - 0.1, b + 0.1, y + 0.72, y + 0.84, -d - 0.8, -d + 0.1, true);
  const n = Math.round((b - a) / 0.8); for (let i = 0; i < n; i++) stamp(q, `schmerl pot ${y}`, a + ((i + 0.5) * (b - a)) / n, y + 0.84, -d - 0.35, (t) => { t.lathe('#3a3634', [[0.13, 0], [0.12, 0.2], [0.2, 0.24], [0.2, 0.34], [0.05, 0.42]], 0, 0, 6); });
};
type Fill = 'glass' | 'shut' | 'door';
/** what closes an arch: fan of iron before the light, blind box, glass or a shutter */
const fill = (q: Part, x: number, w: number, spring: number, foot: number, as: Fill, wood: Mat, unit: [number, number], z: number): void => at(q, z, (t) => {
  const r = w / 2, b = -0.24; t.pane({ x, w, lo: spring, hi: spring + r, arch: true }, b, wood, 1, 0, 0.07, '#30383a');
  t.detail(0.035, () => { const c = (g: number, k: number): [number, number, number] => [x + Math.cos(g) * k, spring + 0.08 + Math.sin(g) * k, b + 0.09]; for (let i = 0; i <= 10; i++) t.limb(M.IRON, c((Math.PI * i) / 10, 0.24), c((Math.PI * i) / 10, r * 0.72), 0.014, 0.014, 4); for (const k of [0.24, r * 0.72]) t.arc(M.IRON, x, spring + 0.08, k - 0.015, k + 0.015, b + 0.075, b + 0.105, 0, Math.PI, 12); for (let i = 0; i < 10; i++) { const [u, v] = [c((Math.PI * (i + 0.5)) / 10, r * 0.78), 0.07]; t.arc(M.IRON, u[0], u[1], v - 0.012, v + 0.012, b + 0.075, b + 0.105, 0, Math.PI * 2, 6); } });
  t.box(wood, x - r, x + r, spring - 0.5, spring + 0.08, b, b + 0.12); t.box(wood, x - r, x - r + 0.1, foot, spring - 0.5, b, b + 0.1); t.box(wood, x + r - 0.1, x + r, foot, spring - 0.5, b, b + 0.1); t.box(wood, x - r, x + r, foot - 0.6, foot + 0.06, b, b + 0.1);
  if (as === 'shut') { t.flat('#5c544e', x - r + 0.1, x + r - 0.1, foot, spring - 0.5, b + 0.02); t.detail(0.03, () => { for (let y = foot + 0.8; y < spring - 0.52; y += 0.075) t.quad('#6f665e', [x - r + 0.1, y, b + 0.045], [x + r - 0.1, y, b + 0.045], [x + r - 0.1, y + 0.05, b + 0.024], [x - r + 0.1, y + 0.05, b + 0.024]); }); t.box(wood, x - r + 0.1, x + r - 0.1, foot, foot + 0.72, b, b + 0.07); }
  else { const lo = as === 'door' ? foot + 0.06 : foot + 0.68; if (as === 'glass') t.box(wood, x - r + 0.1, x + r - 0.1, foot, lo, b, b + 0.08); t.shop('bank', x - r + 0.1, x + r - 0.1, lo, spring - 0.5, b + 0.03, { frame: wood, door: as === 'door', unit, floor: foot }); if (as === 'door') t.box(wood, x - 0.05, x + 0.05, lo, spring - 0.5, b, b + 0.09); }
});
/** arch on bossed piers: mouldings, small keystone, impost */
const arch = (q: Part, x: number, w: number, hi: number, z: number, pier: number): void => { const m = M.trim, y = hi - w / 2; at(q, z, (t) => { archFrame(t, m, x, w / 2, y, hi, { w: 0.28, d: 0.1 }); archFrame(t, m, x, w / 2 + 0.28, y, hi + 0.28, { w: 0.09, d: 0.15 }); t.prism(m, [[x - 0.1, hi], [x + 0.1, hi], [x + 0.15, hi + 0.62], [x - 0.15, hi + 0.62]], 0, 0.22); for (const s of [-1, 1]) { const c = x + s * (w / 2 + pier / 2); t.box(m, c - pier / 2, c + pier / 2, y - 0.2, y, 0, 0.14); t.box(m, c - pier / 2, c + pier / 2, y - 0.07, y, 0, 0.18); } }); };
/** round shield between two arches */
const disc = (q: Part, x: number): void => stamp(q, 'schmerl disc', x, 5.12, 0, (t) => { t.arc(M.trim, 0, 0, 0.2, 0.29, 0, 0.07, 0, Math.PI * 2, 14); t.detail(0.08, () => rosette(t, M.trim, 0, 0, 0.02, 0.17)); });
/** wedges of stone round the arch of the corner bay */
const crown = (q: Part, x: number, w: number, hi: number, z: number): void => { const y = hi - w / 2, r = w / 2 + 0.03, n = 13; at(q, z, (t) => { for (let i = 0; i < n; i++) { const [a, b] = [(Math.PI * (i + 0.07)) / n, (Math.PI * (i + 0.93)) / n], R = i === 6 ? 1.86 : 1.68, p = (g: number, k: number): [number, number] => [x + Math.cos(g) * k, y + Math.sin(g) * k]; t.prism(M.low, [p(a, r), p(a, R), p(b, R), p(b, r)], 0, i === 6 ? 0.16 : 0.1); } }); };
/** second and first balcony of an axis pair or of a corner */
const balconies = (q: Part, a: number, b: number, z: number, con: number[]): void => { for (const y of [6.98, 11.62]) { const w = b - a, posts = w > 5 ? [a + w * 0.5] : [a + 0.68, b - 0.68]; stoneBalcony(q, M.trim, a, b, y, 0.95, con, { posts, h: 0.8, con: 0.42, shade: M.shade, z }); } };

const STONE: Band = { h: 0.385, d: 0.05, gap: 0.045, m: M.low, dark: M.shade, len: 1.25 }, SMOOTH: Band = { h: 0.42, d: 0.022, gap: 0.02, m: M.wall, dark: '#b1ada3', len: 1.7 };
const storeys: Storey[] = [
  { y: [6.4, 11.3], w: 1.1, lo: 7.75, hi: 10.15, dress: D1, wall: M.low, band: { ...STONE, y: [7.72, 10.95] } }, { y: [11.3, 16.2], w: 1.08, lo: 12.38, hi: 14.75, dress: D2, band: { ...SMOOTH, y: [12.4, 16.2] } },
  { y: [16.2, 21.3], w: 1.08, lo: 17.05, hi: 19.3, dress: D3, band: { ...SMOOTH, y: [16.2, 21.1] } }, { y: [21.3, 26.1], w: 1.0, lo: 21.66, hi: 23.5, dress: D4, band: { ...SMOOTH, y: [21.6, 24.0] } },
];
const members: FrontMember[] = [
  { is: 'belt', y: [6.42, 6.98], d: 0.32 }, { is: 'belt', y: [7.6, 7.74], d: 0.12 }, { is: 'belt', y: [11.08, 11.64], d: 0.42, teeth: true }, { is: 'belt', y: [12.26, 12.4], d: 0.1 }, { is: 'belt', y: [21.14, 21.56], d: 0.22, teeth: true },
  { is: 'belt', y: [24.02, 24.12], d: 0.08 }, { is: 'belt', y: [24.62, 24.94], d: 0.2, teeth: true }, { is: 'cornice', y: [25.4, 26.12], d: 1.0, under: 'none' },
];
interface Plot { ground: (x: number) => number; foot: number; wood: Mat; fills: Fill[]; pair: [number, number]; flip: boolean; sheet: (q: Part) => void }
/** row of arches with the corner bay, from its left end */
const front = (edges: number[], L: number, xs: number[], corner: number, bay: [number, number, number] | null, o: Plot, gate?: number): Side => {
  const w = 1.85, hi = 4.88, plain = xs.filter((_, i) => i !== corner && i !== gate), g = (x: number): number => o.ground(x) + 0.04, z = (x: number): number => (bay && x >= bay[0] && x <= bay[1] ? bay[2] : 0);
  const G = { top: 6.42, wall: M.low, trim: M.trim, course: 0, foot: [o.foot, 0.13, M.foot] as [number, number, string] };
  const hole = (x: number): Hole => (x === xs[gate ?? -1] ? { x, w: 2.2, lo: -1.6, hi: 5.2, arch: true, as: 'none', open: true, ring: 0 } : { x, w: xs.indexOf(x) === corner || gate === undefined ? w : 1.5, lo: -1.6, hi, arch: true, as: 'none', open: true, ring: 0 });
  const stretch = (a: number, b: number, d: number) => ({ ...G, a, b, z: d, holes: xs.filter((x) => x > a && x < b).map(hole) });
  const cuts = bay ? (bay[0] < 0.1 ? [stretch(bay[0], bay[1], bay[2]), stretch(bay[1], L, 0)] : [stretch(0, bay[0], 0), stretch(bay[0], L, bay[2])]) : [stretch(0, L, 0)], big = gate ?? corner;
  // over the balconies the parapet is theirs
  const pairOf = (j: number): boolean => gate === undefined && (j === o.pair[0] || j === o.pair[1]), bare = (d: Dress): Other => ({ own: Object.fromEntries(xs.map((_, j) => [j, { dress: d }]).filter(([j]) => j === big || pairOf(j as number))) });
  const side: Side = { edges, L, xs, ...(bay ? { out: [bay] } : {}), band: { ...STONE, y: [o.foot + 0.02, 6.3] }, rows: { 1: bare(D1B), 2: bare(D2B) }, base: cuts,
    more: (q) => {
      xs.forEach((x, i) => {
        axis(q, x, z(x), i === big); const f = g(x), width = hole(x).w;
        if (i === gate) { crown(q, x, 2.2, 5.2, 0); passageDoor(q, { x, w: 2.2, hi: 5.2, z: 0, back: -0.6, wall: M.low, wood: 'sash#3a2c24', lo: f }); return; }
        fill(q, x, width, hi - width / 2, f, gate === undefined ? o.fills[i] : i % 3 ? 'glass' : 'shut', o.wood, [Math.floor(x / 9) * 9 - 1, Math.floor(x / 9) * 9 + 10], z(x));
        if (i === corner) crown(q, x, w, hi, z(x)); else arch(q, x, width, hi, z(x), 0.5);
      });
      for (let i = 0; i + 1 < plain.length; i++) if (plain[i + 1] - plain[i] < 4) disc(q, (plain[i] + plain[i + 1]) / 2);
      const c = xs[big]; balconies(q, c - 1.8, c + 1.8, z(c), [c - 1.48, c - 0.88, c + 0.88, c + 1.48]);
      if (gate === undefined) { const [u, v] = o.pair.map((k) => xs[k]); balconies(q, u - 2.24, v + 2.26, 0, [u - 1.6, (u + v) / 2, v + 1.6]); }
      // stones of the corners over the first storey
      for (const [y0, y1] of [[12.42, 21.12], [21.58, 24.0]]) { const ends: Array<[number, 1 | -1, number]> = bay ? [[bay[0], 1, bay[2]], [bay[1], -1, bay[2]]] : []; if (!bay) ends.push(o.flip ? [L, -1, 0] : [0, 1, 0]); if (gate !== undefined) ends.push([c - 2.0, 1, 0]); for (const [x, s, d] of ends) at(q, d, (t) => quoin(t, M.trim, x, y0, y1, s, { w: 0.95, h: 0.4, d: 0.09 })); }
      upper(q, side, gate !== undefined && !o.flip ? -0.42 : 0.42, gate !== undefined && o.flip ? -0.42 : 0.42);
      if (gate === undefined) o.sheet(q);
    } };
  return side;
};
const PAV5 = (x: number): number => 0.52 - 0.0275 * x, PAV1 = (x: number): number => -0.06 - 0.0095 * x;
const P5: Plot = { ground: PAV5, foot: 0.82, wood: M.dark, fills: ['shut', 'glass', 'glass', 'glass', 'shut', 'door', 'shut'], pair: [2, 3], flip: false, sheet: (q) => { ridge(q, 0, 19.6, 8.1, 30.5); bluePlate(q, LS - 1.5, 3.75, OUT + 0.06, 'Schmerlingplatz', '', 1.0); bluePlate(q, 15.7, 2.9, 0.09, 'Schmerlingplatz', '5', 0.42); } };
const S5 = front([9, 10, 11], LS, XS, 6, [C0, LS, OUT], P5), R1 = front([12], LR, XR, 99, null, { ...P5, ground: PAV1 }, 6);
R1.turn = [OUT, 0];
export const s5 = house(S, 'S5', { id: 'context-1229', photos: ['commons:Schmerlingplatz 13.JPG', 'commons:Schmerlingplatz 5 & Reichsratsstraße 1, Vienna.jpg', 'commons:Wien - Schmerlingplatz - View NNE on Reichsratstrasse & Rathaus.jpg'], top: 26.12, wall: M.wall, trim: M.trim, rough: M.low, sash: M.brown, foot: M.foot, members, storeys, sides: [S5, R1] });

const L4 = 26.18, X4 = [3.7, 8.4, 11.53, 14.67, 17.8, 21.0, 24.2], LB = 22.32;
const P4: Plot = { ground: (x) => 0.94 - 0.0138 * x, foot: 1.2, wood: M.grey, fills: ['door', 'glass', 'glass', 'glass', 'glass', 'door', 'glass'], pair: [3, 4], flip: true, sheet: (q) => { ridge(q, 9.0, L4, 8.1, 30.5); bluePlate(q, 1.4, 4.1, OUT + 0.06, 'Schmerlingplatz', '', 1.0); bluePlate(q, 19.4, 3.2, 0.09, 'Schmerlingplatz', '4', 0.42); } };
const S4 = front([1, 2, 3], L4, X4, 0, [0, 7.22, OUT], P4), B2 = front([0], LB, flip(XR, LR), 99, null, { ...P4, ground: (x) => 0.85 + 0.0085 * x }, 0);
B2.turn = [0, OUT];
export const s4 = house(S, 'S4', { id: 'context-1060', photos: ['commons:Schmerlingplatz 13.JPG', 'commons:Schmerlingplatz 5 & Reichsratsstraße 1, Vienna.jpg'], top: 26.12, wall: M.wall, trim: M.trim, rough: M.low, sash: M.grey, foot: M.foot, members, storeys, sides: [S4, B2], up: -0.76 });

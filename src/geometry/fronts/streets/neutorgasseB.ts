import type { Pt2 } from '../../../types';
import { Part } from '../../heroes/iconicKit';
import { frame as panel, scroll } from '../../heroes/palaceKit';
import { leaf, mask } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontPlan, Pieces } from '../plan';
import { curl } from './boersegasseF';
import { letters, type Hole } from './herrengassePieces';
import { base, none, placed, plateOf, share } from './ringKit';
import { deep, eaves, round, window, type Dress } from './textilKit';
import { rays, type Arch } from './werdertorgasseA';

/** Neutorgasse 9: plain cream corner house of the years after the war, its shops framed in dark stone; Neutorgasse 15: banded stone below, red brick with white gables above. */
const S = 'neutor', flat = { frame: 0, sill: false } as const, two: [number, number] = [2, 2];
const at = (q: Part, x: number, z: number, draw: (t: Part) => void): void => { const t = new Part(); draw(t); q.add(t, x, 0, z); };

// ---------------------------------------------------------------- Neutorgasse 9 with Werdertorgasse 3
const LA = 14.04, LB = 7.1, LC = 4.72, LD = 24.93, XA = [1.44, 4.24, 7.04, 9.84, 12.59], XB = [3.25], XC = [2.2], XD = [0.98, 3.73, 6.38, 9.18, 12.03, 14.68, 17.33, 21.83], ARCH9 = [11.95, 14.62, 17.35, 21.8];
const M = { wall: '#c2bca7', trim: '#c6c0ad', stone: '#8d867c', frame: '#a49c8f', brown: '#64463f', soot: '#a19a86', sash: 'sash#cfcfca', bar: 'sash#4d4a45', dark: '#2f3032', grey: '#7f8788' };
const sills9 = (q: Part, xs: readonly number[]): void => { for (const x of xs) stamp(q, 'neutor9 window', x, 0, 0, (t) => { const m = M.trim; for (const [lo, hi] of [[7.62, 10.08], [12.06, 14.52], [16.64, 18.86], [20.95, 23.0]] as const) { panel(t, m, -0.72, 0.72, lo - 0.02, hi + 0.22, 0, 0.2, 0.018); if (lo < 20) { t.run([[-0.88, 0], [0.88, 0]], [[0, lo - 0.3], [0.08, lo - 0.26], [0.1, lo - 0.16], [0.2, lo - 0.1], [0.22, lo], [0, lo + 0.02]], m); } } }); };
const ledges9 = (q: Part, p: Pt2[]): void => { q.run(p, [[0, 6.28], [0.06, 6.32], [0.08, 6.44], [0.2, 6.5], [0.22, 6.62], [0, 6.66]], M.trim); q.run(p, [[0, 20.52], [0.05, 20.56], [0.07, 20.66], [0.16, 20.74], [0.2, 20.86], [0.2, 20.94], [0, 20.97]], M.trim); q.run(p, [[0, 24.0], [0.1, 24.06], [0.12, 24.2], [0.24, 24.28], [0.28, 24.42], [0.36, 24.48], [1.02, 24.62], [1.04, 24.68], [1.08, 25.18], [1.14, 25.24], [1.16, 25.42], [-0.6, 25.5]], M.trim); };
/** two storeys of shop glass with a brown band between them; the pane itself carries a grey strip */
const pane9 = (q: Part, a: number, b: number, o: { lo?: number; door?: boolean; name?: string; seed?: number; blinds?: boolean; kind?: 'books' | 'generic' } = {}): void => { const w = b - a, z = -0.24, lo = o.lo ?? 1.12; q.box(M.brown, a, b, 2.97, 3.8, z - 0.06, z + 0.03); q.pane({ x: (a + b) / 2, w, lo: 3.8, hi: 5.56 }, z, M.bar, w > 2.5 ? 2 : 1, 1, 0.07, '#434a46'); if (o.blinds) { q.detail(0.04, () => { for (let k = 0; k < 9; k++) q.flat('#7f8a78', a + 0.08, b - 0.08, 4.7 + k * 0.088, 4.76 + k * 0.088, z + 0.012); }); }
  q.shop(o.kind ?? 'generic', a, b, lo, 2.97, z, { frame: M.bar, door: o.door, seed: o.seed ?? 3 }); if (!o.door) { q.flat(M.grey, a + 0.05, b - 0.05, 1.82, 2.16, z + 0.012); if (o.name) letters(q, '#d9dbd8', o.name, (a + b) / 2, 1.92, 0.15, z + 0.014, Math.min(w - 0.3, 1.3), 0.002, true); } };
const arched9 = (xs: readonly number[]): Hole[] => xs.flatMap((x): Hole[] => [{ x, w: 1.4, lo: 3.62, hi: 5.25, arch: true, as: 'none', open: true, ring: 0 }, { x, w: 1.4, lo: x > 21 ? 0 : 1.06, hi: 3.08, arch: false, as: 'none', open: true, ring: 0 }]);
const low9 = (q: Part, xs: readonly number[]): void => { for (const x of xs) { q.pane({ x, w: 1.4, lo: 3.62, hi: 5.25, arch: true }, -0.24, M.bar, 1, 0, 0.05, '#3d4442'); q.box(M.trim, x - 0.7, x + 0.7, 3.56, 3.62, -0.24, 0.02); q.shop('generic', x - 0.7, x + 0.7, x > 21 ? 0.02 : 1.06, 3.08, -0.22, { frame: M.bar, door: x > 21, seed: 12 }); if (x < 21) q.box(M.trim, x - 0.75, x + 0.75, 0.98, 1.06, -0.2, 0.05); } };
const slab9 = (a: number, b: number): Hole => ({ x: (a + b) / 2, w: b - a, lo: 1.12, hi: 5.56, arch: false, as: 'none', open: true, ring: 0 });
/** dark stone with pale frames round its openings */
const stone9 = (q: Part, L: number, a: number, b: number): void => { panel(q, M.frame, a - 0.22, b + 0.22, 0.86, 5.76, 0, 0.22, 0.05); q.detail(0.02, () => { for (const y of [1.75, 3.05, 4.35]) { q.flat('#766f66', 0, a - 0.24, y - 0.006, y + 0.006, 0.003); q.flat('#766f66', b + 0.24, L, y - 0.006, y + 0.006, 0.003); } for (const x of [a - 0.8, b + 0.85]) if (x > 0.1 && x < L - 0.1) q.flat('#766f66', x - 0.006, x + 0.006, -0.5, 5.75, 0.003); }); q.box('#55534e', (a + b) / 2 - 0.62, (a + b) / 2 + 0.62, 0.02, 0.62, 0, 0.012); q.detail(0.03, () => { for (let k = 1; k < 5; k++) q.box('#8b8a85', (a + b) / 2 - 0.62 + k * 0.248 - 0.01, (a + b) / 2 - 0.62 + k * 0.248 + 0.01, 0.02, 0.62, 0.01, 0.024); }); };
const cap9 = (q: Part, L: number): void => { q.box(M.wall, 0, L, 5.76, 6.3, -0.02, 0.0); };
const no9A = base([{ a: 0, b: LA, top: 6.3, split: 3.35, wall: M.wall, trim: M.trim, course: 0, holes: [...arched9(XA.slice(0, 2)), slab9(5.94, 7.64), slab9(8.74, 10.49), slab9(11.64, 13.09)] }], (q) => {
  sills9(q, XA); ledges9(q, [[0, -0.3], [0, 0], [LA + 0.1, 0]]); deep(q, M.stone, 0, LA, 0.03);
  for (const [a, b] of [[5.5, 5.94], [7.64, 8.74], [10.49, 11.64], [13.09, 14.04]]) q.box(M.frame, a, b, 0.9, 5.76, -0.3, 0.06); q.box(M.frame, 5.5, LA, 5.56, 5.78, -0.3, 0.06); q.box(M.stone, 5.5, LA, -0.8, 0.94, -0.02, 0.05); q.box(M.frame, 5.5, LA, 0.94, 1.12, -0.3, 0.1); pane9(q, 5.94, 7.64, { seed: 6 }); pane9(q, 8.74, 10.49, { seed: 6, kind: 'books', name: 'Tanja Putz' }); pane9(q, 11.64, 13.09, { seed: 6 }); for (const x of [6.8, 9.6, 12.36]) q.box('#55534e', x - 0.5, x + 0.5, 0.1, 0.62, 0.05, 0.062);
  low9(q, XA.slice(0, 2));
});
const no9B = base([{ a: 0, b: LB, top: 5.8, wall: M.stone, trim: M.frame, course: 0, holes: [slab9(0.95, 5.05)] }], (q) => {
  q.wall(M.wall, 0, LB, 5.8, 6.3, [], 0); stone9(q, LB, 0.95, 5.05); pane9(q, 0.95, 5.05, { seed: 3, kind: 'generic' }); sills9(q, XB); deep(q, M.stone, 0, LB, 0.03); cap9(q, LB);
  // the ledges go round the corner from here; a shield hangs on it
  ledges9(q, [[-0.02, -0.37], [-0.02, 0], [LB, 0], [LB, -LC], [LB - 0.37, -LC]]);
  // a tall cartouche: a flat rim, a field a little domed, a roll at the top and at the foot, the tall monogram across it
  const o = new Part(), m = '#b7b5ad', g = '#87857e', rim: [number, number][] = [[0, 0.62], [0.2, 0.7], [0.43, 0.62], [0.47, 0.36], [0.4, 0.1], [0.46, -0.16], [0.36, -0.48], [0.17, -0.68], [0, -0.78]];
  const all = [...rim, ...rim.slice(1, -1).reverse().map(([x, y]) => [-x, y] as [number, number])];
  o.curve(() => o.ball(m, [0, -0.02, 0], [0.42, 0.62, 0.15], 16));
  for (let i = 0; i < all.length; i += 1) { const [ax, ay] = all[i]!, [bx, by] = all[(i + 1) % all.length]!; o.limb(m, [ax, ay, 0.05], [bx, by, 0.05], 0.055, 0.055, 5); }
  o.limb(m, [-0.2, 0.74, 0.06], [0.2, 0.74, 0.06], 0.09, 0.09, 8); o.limb(m, [-0.12, -0.8, 0.05], [0.12, -0.8, 0.05], 0.07, 0.07, 8);
  o.detail(0.04, () => { for (const [ax, ay, bx, by] of [[-0.2, -0.36, -0.2, 0.36], [-0.2, 0.36, 0.02, 0.3], [0.02, 0.3, 0.02, 0.06], [0.02, 0.06, -0.2, 0], [-0.08, 0, 0.12, -0.36], [0.16, -0.36, 0.16, 0.36]] as const) o.limb(g, [ax, ay, 0.12], [bx, by, 0.12], 0.026, 0.026, 4); });
  q.add(o, LB + 0.06, 6.4, 0.06, Math.PI / 4);
});
const no9C = base([{ a: 0, b: LC, top: 5.8, wall: M.stone, trim: M.frame, course: 0, holes: [slab9(1.2, 3.1)] }], (q) => { q.wall(M.wall, 0, LC, 5.8, 6.3, [], 0); stone9(q, LC, 1.2, 3.1); pane9(q, 1.2, 3.1, { seed: 3 }); sills9(q, XC); deep(q, M.stone, 0, LC, 0.03); plateOf(q, 0.62, 3.25, 0.01, '1., Neutorgasse', 0.95); });
const D9 = 7.5, E9 = 10.7;
const no9D = base([{ a: 0, b: LD, top: 6.3, split: 3.35, wall: M.wall, trim: M.trim, course: 0, holes: [{ ...slab9(0.3, 1.6), lo: 0 }, slab9(2.2, 4.5), slab9(5.1, 6.7), { x: 9.0, w: 1.45, lo: 3.9, hi: 5.45, arch: false, as: 'sash', m: M.bar, ring: 0.02 }, ...arched9(ARCH9)] }], (q) => {
  sills9(q, XD); ledges9(q, [[0, 0], [19.5, 0], [19.5, 0.14], [LD, 0.14], [LD, -0.3]]); q.box(M.wall, 19.5, LD, 6.66, 7.3, -0.02, 0.14); deep(q, M.soot, 6.95, LD, 0.04);
  // shop front in pale stone, its door on the left
  for (const [a, b] of [[0, 0.3], [1.6, 2.2], [4.5, 5.1], [6.7, 6.95]]) q.box(M.frame, a, b, -0.8, 5.76, -0.3, 0.06); q.box(M.frame, 0, 6.95, 5.56, 5.78, -0.3, 0.06); q.box(M.stone, 2.2, 6.95, -0.8, 0.94, -0.1, 0.05); q.box(M.frame, 2.2, 6.95, 0.94, 1.12, -0.3, 0.1); pane9(q, 0.3, 1.6, { lo: 0.05, door: true, seed: 3 }); pane9(q, 2.2, 4.5, { blinds: true, seed: 3 }); pane9(q, 5.1, 6.7, { seed: 3 });
  // way in: a niche with a door of dark wood on its left and a brass board on its cheek
  { q.box('#2e2c29', D9, E9, -0.9, 3.05, 0.004, 0.008); q.box(M.wall, D9 + 1.55, E9 - 0.02, -0.8, 3.03, 0.008, 0.02); q.box('sash#4a3226', D9 + 0.06, D9 + 1.5, -0.6, 2.98, 0.008, 0.03); for (const u of [0.42, 1.14]) for (const [a, b] of [[0.1, 0.9], [1.0, 2.0], [2.1, 2.85]]) panel(q, 'sash#4a3226', D9 + u - 0.3, D9 + u + 0.3, a, b, 0.03, 0.06, 0.03); q.box('metal#a68e52', D9 + 2.1, D9 + 2.7, 0.7, 2.45, 0.02, 0.035); panel(q, M.trim, D9 - 0.08, E9 + 0.08, -0.8, 3.13, 0, 0.08, 0.07); q.box('#25272c', D9 + 1.35, D9 + 1.65, 3.3, 3.62, 0, 0.03); q.text('#dcdad2', '9', D9 + 1.5, 3.38, 0.18, 0.032, 0.003); }
  low9(q, ARCH9);
});
const step = (d: number) => base([{ a: 0, b: d, top: 6.3, wall: M.wall, trim: M.trim, holes: [], course: 0 }]);
const shut = (n: number) => Object.fromEntries(Array.from({ length: n }, (_, i) => [String(i + 1), null]));
const N9: FrontPlan = {
  house: 'context-1848', photos: ['commons:Wien Neutorgasse 9.jpg', 'commons:Wien 01 Neutorgasse a.jpg'], shop: -1, open: true, top: 25.4, wall: M.wall, trim: M.trim, sashes: M.sash,
  lines: [{ edges: [18], at: share(XA, LA) }, { edges: [19], at: [0.5], rows: shut(4) }, { edges: [20], at: share(XB, LB) }, { edges: [21], at: share(XC, LC) }, { edges: [22], at: [0.5], rows: shut(4) }, { edges: [23, 24], at: share(XD, LD) }],
  rows: [none, { ...flat, y: [6.3, 11.0], lo: 7.62, hi: 10.08, w: 1.04, sash: two }, { ...flat, y: [11.0, 15.6], lo: 12.06, hi: 14.52, w: 1.04, sash: two }, { ...flat, y: [15.6, 20.0], lo: 16.64, hi: 18.86, w: 1.04, sash: two }, { ...flat, y: [20.0, 25.4], lo: 20.95, hi: 23.0, w: 0.96, sash: two }],
  members: [...placed(S, [['No9A', 0], ['No9S', 1], ['No9B', 2], ['No9C', 3], ['No9T', 4], ['No9D', 5]])],
};

// ---------------------------------------------------------------- Neutorgasse 15
const L15 = 26.45, X15 = [2.95, 7.05, 10.15, 13.22, 16.3, 19.4, 23.5], G15 = X15[3];
const V = { wall: '#9c7466', trim: '#aeaca4', low: '#aaa89f', shade: '#7f7d76', sash: 'sash#3a322d', wood: 'sash#3b2c25', door: 'sash#6b4a34', foot: '#8b8982' };
const A15: Arch[] = X15.map((x, k) => (k === 0 || k === 6 ? { x, y: 3.55, r: 1.1, ray: 0.85 } : k === 3 ? { x, y: 3.5, r: 1.0, ray: 0.85 } : { x, y: 3.5, r: 0.76, ray: 0.8 }));
const D15a: Dress = { h: 0.6, lo: 11.05, hi: 13.05, f: [0.2, 0.06], pier: { w: 0.34, d: 0.14, cap: 'ionic', foot: 0.16 }, ap: { y: 10.55, as: 'bal', d: 0.14 }, top: 14.42, out: 0.4, rise: 0.66 };
const D15b: Dress = { h: 0.58, lo: 15.6, hi: 17.35, f: [0.22, 0.06], con: 0.62, top: 18.25, out: 0.36, rise: 0.42, round: true };
const D15c: Dress = { h: 0.56, lo: 20.0, hi: 21.8, f: [0.24, 0.06], key: 'scroll', top: 22.5, out: 0.26 };
const no15 = base([{ a: 0, b: L15, top: 6.72, wall: V.low, trim: V.trim, course: 0, foot: [0.86, 0.1, V.foot], holes: A15.map((c, k): Hole => ({ x: c.x, w: c.r * 2, lo: k === 3 ? -0.4 : 0.9, hi: c.y + c.r, arch: true, as: 'none', open: true, ring: 0 })) }], (q) => {
  const m = V.trim; deep(q, V.foot, 0, L15, 0.1); rays(q, V.low, L15, 0.9, 5.55, 11, 0.07, 0.92, A15, 11);
  A15.forEach((c, k) => at(q, c.x, -0.34, (t) => {
    const r = c.r; if (k !== 3) { const big = r > 1; t.pane({ x: 0, w: r * 2, lo: 3.55, hi: c.y + r, arch: true }, 0, V.wood, big ? 2 : 1, 0, 0.13, '#454b48'); t.box(V.wood, -r, r, 3.08, 3.6, -0.05, 0.06); t.box(V.wood, -r, r, 3.4, 3.5, 0.06, 0.12); t.shop('generic', -r, r, 0.95, 3.08, -0.01, { frame: V.wood, seed: 20 + k }); t.flat('#aeb8b4', -r + 0.16, r - 0.16, 1.1, 2.96, 0.0); if (big) t.box(V.wood, -0.07, 0.07, 0.95, 3.08, -0.02, 0.05); for (const s of [-1, 1]) t.box(V.wood, s * (r - 0.06) - 0.06, s * (r - 0.06) + 0.06, 0.95, 3.55, -0.02, 0.05); t.box(V.foot, -r - 0.05, r + 0.05, 0.8, 0.95, 0, 0.44); return; }
    t.pane({ x: 0, w: r * 2, lo: 3.0, hi: c.y + r, arch: true }, -0.2, V.door, 2, 0, 0.1, '#3a3f3c'); t.box(V.door, -r, r, -0.8, 3.2, -0.25, -0.2); t.box(V.door, -r, r, 3.02, 3.24, -0.2, -0.06); t.box(V.door, -0.06, 0.06, 0, 3.02, -0.2, -0.12); for (const s of [-1, 1]) { for (const [a, b] of [[0.12, 0.7], [0.82, 1.2], [1.32, 2.3], [2.42, 2.88]]) panel(t, V.door, s * 0.52 - 0.38, s * 0.52 + 0.38, a, b, -0.2, 0.08, 0.06); t.arc(V.door, s * 0.52, 1.8, 0.16, 0.22, -0.2, -0.15, 0, Math.PI * 2, 12); t.box('metal#a89458', s * 0.13 - 0.02, s * 0.13 + 0.02, 1.0, 1.3, -0.12, -0.05); } t.box(V.foot, -r, r, -1, 0, -0.25, 0.4); t.box('#23262a', -0.75, -0.5, 2.5, 2.75, -0.14, -0.12); t.text('#dedcd4', '15', -0.625, 2.57, 0.13, -0.118, 0.003); }));
  for (const k of [0, 3, 6]) stamp(q, 'neutor15 key', X15[k], A15[k].y + A15[k].r, 0, (t) => { scroll(t, m, 0, -0.08, 0.72, 0.05, 0.34, 0.36); t.box(m, -0.24, 0.24, 0.7, 0.78, 0, 0.42); mask(t, m, 0, 0.32, 0.3, 0.4); t.detail(0.09, () => { for (const s of [-1, 1]) leaf(t, m, [s * 0.04, 0.5], [s * 0.2, 0.08], 0.18, 0.28, 0.08, s * 0.05, true); }); });
  // broad band of plain courses, ledge with teeth
  const p = (d = 0): Pt2[] => [[0, d], [5.0, d], [5.0, 0], [21.45, 0], [21.45, d], [L15, d]]; q.run(p(0.05), [[0, 5.55], [0.05, 5.58], [0.05, 5.7], [0.09, 5.72], [0.09, 5.84], [0.13, 5.86], [0.13, 5.98], [0.05, 6.0]], m); q.box(m, 0, L15, 5.98, 6.3, 0, 0.05); round(q, m, p(0.05), 6.3, 6.72, 0.32, true);
  for (const [a, b] of [[0, 5], [21.45, L15]]) { q.box(V.low, a, a + 0.02, 6.7, 10.1, 0, 0.06); q.box(V.low, b - 0.02, b, 6.7, 10.1, 0, 0.06); }
  for (const x of X15) { panel(q, m, x - 0.82, x + 0.82, 6.78, 9.2, 0, 0.2, 0.05); panel(q, m, x - 0.82, x + 0.82, 6.78, 9.2, 0, 0.06, 0.09); q.box(m, x - 0.92, x + 0.92, 8.98, 9.28, 0, 0.07); window(q, m, x, D15a); window(q, m, x, D15b); q.box(m, x - 0.86, x + 0.86, 15.38, 15.6, 0, 0.22); for (const s of [-1, 1]) scroll(q, m, x + s * 0.68, 15.02, 15.38, 0, 0.16, 0.17); window(q, m, x, D15c); q.box(m, x - 0.88, x + 0.88, 19.8, 20.0, 0, 0.18); }
  round(q, m, p(0.05), 9.92, 10.4, 0.3); q.box(m, 0, L15, 9.62, 9.92, 0, 0.05); { const e = [0, ...X15.flatMap((x) => [x - 0.62, x + 0.62]), L15]; for (let i = 0; i < e.length; i += 2) { q.box(m, e[i], e[i + 1], 10.4, 10.94, 0, 0.1); q.box(m, e[i], e[i + 1], 10.94, 11.05, 0, 0.17); } }
  round(q, m, [[0, 0], [L15, 0]], 19.3, 19.6, 0.18); q.box(m, 0, L15, 22.9, 23.3, 0, 0.05);
  eaves(q, m, [[-0.02, -0.4], [-0.02, 0], [L15 + 0.02, 0], [L15 + 0.02, -0.4]], { teeth: [23.7, 23.95], con: [24.1, 24.95], top: 25.85 }, 1.0, 0.98);
});
const N15: FrontPlan = {
  house: 'context-1910', photos: ['commons:Haus Neutorgasse 15 01.JPG'], shop: -1, open: true, top: 25.85, wall: V.wall, trim: V.trim, rough: V.low, sashes: V.sash, lines: [{ edges: [21], at: share(X15, L15) }],
  rows: [none, { ...flat, y: [6.72, 9.95], lo: 6.8, hi: 8.98, w: 1.2, sash: two, wall: V.low, face: 'rough', course: 0.41, len: 0.96, deep: 0.05 }, { ...flat, y: [9.95, 15.0], lo: 11.05, hi: 13.05, w: 1.2, sash: two, face: 'joints', course: 0.4, len: 1.1, deep: 0.02 }, { ...flat, y: [15.0, 19.4], lo: 15.6, hi: 17.35, w: 1.16, sash: two, face: 'joints', course: 0.4, len: 1.1, deep: 0.02 }, { ...flat, y: [19.4, 25.85], lo: 20.0, hi: 21.8, w: 1.12, sash: two }],
  members: [...placed(S, [['No15', 0]])],
};
export const frontsB: FrontPlan[] = [N9, N15];
export const neutorB: Pieces = { neutorNo9A: no9A, neutorNo9S: step(0.37), neutorNo9B: no9B, neutorNo9C: no9C, neutorNo9T: step(0.32), neutorNo9D: no9D, neutorNo15: no15 };


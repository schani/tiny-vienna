import { Part } from '../../heroes/iconicKit';
import { leaf, mask, rosette } from '../../heroes/ringOrnament';
import { scroll } from '../../heroes/palaceKit';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontMember } from '../plan';
import { letters, type Hole } from './herrengassePieces';
import { bluePlate } from './hohenstaufengassePieces';
import { archFrame, consoles, courses, fan, house, run, type Band, type Side, type Storey } from './rathausKit';
import { stoneBalcony, type Dress } from './textilKit';

/** Stadiongasse 10 (Landesgerichtsstraße 4, Rathausstraße 3): courses of plaster from the pavement to the first floor, arcade of shops, heavy hoods on brackets, an attic over the eaves; after photographs from two corners laid flat against the outline. */
const S = 'stadion';
const M = { wall: '#d0ccc2', trim: '#ccc7bb', rough: '#c6c1b5', shade: '#8e897d', joint: '#77736a', foot: '#aeaa9f', sash: 'sash#54302a', wood: 'sash#4b2f24', iron: 'iron#2a2b2c', blind: '#9a6636', grey: '#837a72', slab: '#908c83' } as const;
const LW = 28.68, LS = 30.6, LE = 28.81, Q = 1.3;
const wx = [...run(1.83, 20.35, 8), 24.75], sx = run(3.1, 27.5, 7), ex = [3.85, ...run(8.56, 26.85, 7)];
const d2: Dress = { h: 0.61, lo: 10.93, hi: 13.6, f: [0.3, 0.09], top: 14.74, out: 0.55, eave: 1.52 }, d3: Dress = { h: 0.59, lo: 16.05, hi: 18.58, f: [0.29, 0.09], top: 19.72, out: 0.5, eave: 1.44 }, d4: Dress = { h: 0.57, lo: 21.0, hi: 22.42, f: [0.2, 0.05] };
/** windows in a close row: a plain hood, or none where one hood runs over all of them */
const e2: Dress = { ...d2, top: 14.5, out: 0.42, eave: 1.42 }, e3: Dress = { ...d3, top: 19.5, out: 0.4, eave: 1.42 }, w2: Dress = { ...d2, top: undefined }, w3: Dress = { ...d3, top: undefined };
const rust: Band = { h: 0.37, d: 0.1, gap: 0.085, m: M.rough, dark: M.joint }, thin: Band = { h: 0.63, d: 0.01, gap: 0.012, m: M.wall, dark: M.shade, len: 2.1, free: 0.32 };
const storeys: Storey[] = [
  { y: [5.1, 9.5], w: 1.18, lo: 6.87, hi: 8.73 }, { y: [9.5, 15.0], w: 1.22, lo: 10.93, hi: 13.6, dress: d2, band: { ...thin, y: [10.05, 15.0] } }, { y: [15.0, 20.4], w: 1.18, lo: 16.05, hi: 18.58, dress: d3, band: { ...thin, y: [15.0, 20.4] } }, { y: [20.4, 23.9], w: 1.14, lo: 21.0, hi: 22.42, dress: d4 }, { y: [23.9, 27.3], w: 1.04, lo: 25.12, hi: 26.62 },
];
const members: FrontMember[] = [
  { is: 'belt', y: [9.5, 10.05], d: 0.4 }, { is: 'belt', y: [20.42, 20.68], d: 0.16 }, { is: 'belt', y: [22.6, 22.92], d: 0.2 }, { is: 'belt', y: [23.42, 24.05], d: 1.28 }, { is: 'cornice', y: [26.98, 27.3], d: 0.26, under: 'none' },
];
const G = { top: 5.1, wall: M.rough, trim: M.trim, course: 0, foot: [0.24, 0.07, M.foot] as [number, number, string] };
/** hood on two brackets with a keystone between them, and the sill with its blocks */
const brackets = (q: Part, x: number): void => stamp(q, 'st10 brackets', x, 0, 0, (t) => { for (const [y, k] of [[13.92, 1], [18.9, 0.94]]) { fan(t, M.trim, 0, y - 0.04, y + 0.54, 0.2); for (const s of [-1, 1]) { t.box(M.trim, s * 0.8 * k - 0.2, s * 0.8 * k + 0.2, y + 0.26, y + 0.52, 0, 0.42); t.box(M.trim, s * 0.8 * k - 0.16, s * 0.8 * k + 0.16, y + 0.1, y + 0.28, 0, 0.3); t.box(M.trim, s * 0.8 * k - 0.11, s * 0.8 * k + 0.11, y - 0.02, y + 0.12, 0, 0.18); } } });
const sills = (q: Part, x: number): void => stamp(q, 'st10 sill', x, 0, 0, (t) => { for (const y of [10.93, 16.05]) { t.run([[-1.06, 0], [1.06, 0]], [[0, y - 0.28], [0.14, y - 0.25], [0.18, y - 0.14], [0.28, y - 0.1], [0.28, y - 0.02], [0, y + 0.01]], M.trim); for (const s of [-1, 1]) t.box(M.trim, s * 0.76 - 0.17, s * 0.76 + 0.17, y - 0.42, y - 0.26, 0, 0.13); } });
/** corner in bold courses from the first floor to the attic */
const quoins = (q: Part, a: number, b: number): void => { for (const y of [[10.08, 20.42], [20.7, 22.58], [24.1, 26.96]] as Array<[number, number]>) courses(q, { ...rust, m: M.wall, d: 0.08, gap: 0.075 }, a, b, y[0], y[1], 0.012, []); };
const brown = (q: Part, x: number, m: string): void => stamp(q, `st10 blind ${m}`, x, 0, 0, (t) => { t.box(m, -0.5, 0.5, 25.12, 26.6, -0.13, -0.09); t.detail(0.04, () => { for (let i = 1; i < 12; i++) t.box(M.grey, -0.5, 0.5, 25.12 + i * 0.123, 25.128 + i * 0.123, -0.09, -0.085); }); });
const upper = (q: Part, L: number, xs: number[], a: boolean, b: boolean): void => {
  for (const x of xs) { sills(q, x); stamp(q, 'st10 attic', x, 0, 0, (t) => { t.box(M.trim, -0.6, 0.6, 25.0, 25.12, 0, 0.07); }); }
  if (a) quoins(q, 0, Q); if (b) quoins(q, L - Q, L);
  let u = a ? Q : 0; for (const x of xs) { q.box(M.trim, u, x - 0.78, 20.68, 20.98, 0, 0.04); u = x + 0.78; } q.box(M.trim, u, b ? L - Q : L, 20.68, 20.98, 0, 0.04);
  const n = Math.round(L / 0.72); consoles(q, M.trim, Array.from({ length: n }, (_, i) => ((i + 0.5) * L) / n), { y: [22.95, 23.44], d: 0.98, w: 0.28, bare: true });
};
/** arch of the arcade: ring, keystone, imposts, wall round its opening */
const SP = 3.18, R = 1.26;
const arch = (q: Part, x: number, a: number, b: number): void => {
  stamp(q, 'st10 arch', x, 0, 0, (t) => { archFrame(t, M.trim, 0, R, SP, SP + R, { w: 0.36, d: 0.13 }); t.prism(M.trim, [[-0.13, SP + R - 0.03], [0.13, SP + R - 0.03], [0.19, 5.02], [-0.19, 5.02]], 0, 0.22); });
  for (const [u, v] of [[a, x - R], [x + R, b]]) if (v - u > 0.05) q.run([[u, 0], [v, 0]], [[0.08, 2.9], [0.12, 2.92], [0.14, 3.0], [0.22, 3.06], [0.24, 3.16], [0, 3.2]], M.trim);
};
type Fill = 'show' | 'door' | 'boards';
/** timber of a shop in the arch: fanlight with two posts, beam, window over a panel, or a door */
const fill = (q: Part, x: number, how: Fill, lo: number, glass = '#3a444a'): void => {
  const z = -0.32, w = 2 * R, m = M.wood; q.pane({ x, w, lo: SP, hi: SP + R, arch: true }, z, m, 1, 0, 0.09, glass); for (const s of [-1, 1]) q.box(m, x + s * 0.44 - 0.045, x + s * 0.44 + 0.045, SP, SP + 1.14, z, z + 0.07);
  q.box(m, x - R, x + R, 2.72, 3.18, z, z + 0.13); q.box(m, x - R, x + R, 3.1, 3.2, z, z + 0.18);
  if (how === 'boards') { q.box('#5d7672', x - R, x + R, lo + 0.4, 2.72, z, z + 0.05); for (let i = 1; i < 8; i++) q.box('#4a605d', x - R + i * 0.315 - 0.01, x - R + i * 0.315 + 0.01, lo + 0.4, 2.72, z + 0.05, z + 0.056); q.box(m, x - R, x + R, lo, lo + 0.42, z, z + 0.14); return; }
  if (how === 'door') { q.pane({ x, w, lo: lo + 0.05, hi: 2.72 }, z - 0.25, m, 4, 0, 0.09, glass); q.box(m, x - 0.6, x + 0.6, lo + 0.05, lo + 0.3, z - 0.25, z - 0.17); for (const s of [-1, 1]) { q.box(m, x + s * (R - 0.05) - 0.05, x + s * (R - 0.05) + 0.05, lo, 2.72, z - 0.25, z + 0.06); q.box('metal#a08a55', x + s * 0.09 - 0.015, x + s * 0.09 + 0.015, lo + 0.95, lo + 1.3, z - 0.18, z - 0.13); } q.box(M.slab, x - R, x + R, lo - 1, lo + 0.05, z - 0.25, 0.02); return; }
  q.pane({ x, w, lo: lo + 0.62, hi: 2.72 }, z, m, 1, 1, 0.08, glass); for (const s of [-1, 1]) q.box(m, x + s * 0.44 - 0.035, x + s * 0.44 + 0.035, lo + 0.62, 2.72, z, z + 0.06); q.box(m, x - R, x + R, lo - 0.1, lo + 0.62, z, z + 0.09); for (const u of [-0.84, 0, 0.84]) q.box(m, x + u - 0.32, x + u + 0.32, lo + 0.14, lo + 0.5, z + 0.09, z + 0.12); q.box(m, x - R, x + R, lo + 0.58, lo + 0.68, z, z + 0.15);
};
const open = (x: number): Hole => ({ x, w: 2 * R, lo: -1.6, hi: SP + R, arch: true, as: 'none', open: true, ring: 0 });
const ring = (x: number) => ({ x, w: 2 * R + 0.74, lo: -1.6, hi: SP + R + 0.37, arch: true }), jamb = (x: number) => ({ x, w: 2 * R, lo: -1.6, hi: SP });
/** courses of the ground floor and the storey over it; the ring of an arch only cuts them above its imposts */
const lower = (q: Part, L: number, arcs: number[], wins: Array<{ x: number; w: number; lo: number; hi: number; arch?: boolean }>, up: number[], sign?: [number, number]): void => {
  courses(q, rust, 0, L, 0.27, 2.86, 0, [...arcs.map(jamb), ...wins]); courses(q, rust, 0, L, 3.22, 5.1, 0, [...arcs.map(ring), ...wins]);
  courses(q, rust, 0, L, 5.1, 9.5, 0, [...up.map((x) => ({ x, w: 1.18, lo: 6.87, hi: 8.73 })), ...wins, ...(sign ? [{ x: (sign[0] + sign[1]) / 2, w: sign[1] - sign[0], lo: 5.12, hi: 6.02 }] : [])]);
  if (!wins.length) return; q.run([[0, 0], [L, 0]], [[0.07, 0.2], [0.15, 0.22], [0.15, 0.3], [0, 0.34]], M.trim);
};
const sash = (x: number): Hole => ({ x, w: 1.2, lo: 2.56, hi: 4.95, as: 'sash', m: M.sash, cols: 2, rows: 2, ring: 0 }), slot = (x: number): Hole => ({ x, w: 1.1, lo: 0.02, hi: 1.1, as: 'slot' });
const grille = (q: Part, x: number): void => stamp(q, 'st10 grille', x, 0, -0.12, (t) => t.detail(0.05, () => { for (let i = 0; i < 5; i++) { t.box(M.trim, -0.46 + i * 0.23 - 0.025, -0.46 + i * 0.23 + 0.025, 0.02, 1.1, 0, 0.05); } for (let i = 0; i < 4; i++) t.arc(M.trim, -0.345 + i * 0.23, 0.56, 0.05, 0.1, 0, 0.05, 0, Math.PI * 2, 8); }));
const west: Side = {
  edges: [0], L: LW, xs: wx, rows: { 2: { own: Object.fromEntries(run(0, 7, 8).map((i) => [i, { dress: w2 }])) }, 3: { own: Object.fromEntries(run(0, 7, 8).map((i) => [i, { dress: w3 }])) } },
  base: [{ ...G, a: 0, b: LW, split: 1.8, holes: [...wx.slice(0, 8).flatMap((x) => [sash(x), slot(x)]) ] }],
  more: (q) => {
    lower(q, LW, [wx[8]], wx.slice(0, 8).flatMap((x) => [sash(x), { ...slot(x) }]), wx); upper(q, LW, wx, false, true); for (const x of wx.slice(0, 8)) grille(q, x);
    brackets(q, wx[8]); arch(q, wx[8], 22.2, LW); fill(q, wx[8], 'show', 0.05, '#7d8a8c');
    // one long hood over the eight windows of each storey, on brackets between them
    const c = wx.slice(0, 8), m = [c[0] - 1.25, ...c.slice(1).map((x, i) => (x + c[i]) / 2), c[7] + 1.25];
    for (const y of [14.72, 19.7]) { const e = c[7] + 1.42; q.run([[0.06, 0], [0.06, 0.02], [e, 0.02], [e, 0]], [[0, y - 0.5], [0.06, y - 0.46], [0.08, y - 0.34], [0.36, y - 0.26], [0.4, y - 0.1], [0.5, y], [0, y + 0.06]], M.trim); consoles(q, M.trim, m, { y: [y - 0.86, y - 0.26], d: 0.36, w: 0.2, bare: true }); }
    bluePlate(q, LW - 0.7, 3.55, 0.1, 'Landesgerichtsstraße', '', 0.95);
  },
};
west.base[0].holes.push(open(wx[8]));
/** striped awning, rolled out to z */
const awning = (q: Part, x: number, m: string, stripe?: string): void => { const n = 11, a = x - 1.2, w = 2.4 / n; for (let i = 0; i < n; i++) { const c = stripe && i % 2 ? stripe : m, [u, v] = [a + i * w, a + (i + 1) * w]; for (const up of [true, false]) { const P: Array<[number, number, number]> = [[u, 1.95, 1.15], [v, 1.95, 1.15], [v, 2.8, 0.06], [u, 2.8, 0.06]]; const k = up ? P : [...P].reverse(); q.quad(q.canvas(c), k[0], k[1], k[2], k[3], up ? 1 : 0.7); } q.quad(q.canvas(c), [u, 1.76, 1.15], [v, 1.76, 1.15], [v, 1.95, 1.15], [u, 1.95, 1.15], 0.95); } q.box('#8a8b88', x - 1.22, x + 1.22, 2.76, 2.88, 0, 0.12); for (const s of [-1, 1]) q.limb('#8a8b88', [x + s * 1.16, 2.0, 0.1], [x + s * 1.16, 1.94, 1.13], 0.014, 0.014, 4); };
const how: Fill[] = ['show', 'door', 'show', 'door', 'show', 'door', 'show'], ground = (x: number): number => 0.42 - (x / LS) * 0.76;
const south: Side = {
  edges: [1], L: LS, xs: sx,
  base: [{ ...G, foot: [0.1, 0.05, M.foot], a: 0, b: LS, holes: sx.map(open) }],
  more: (q) => {
    const X0 = 1.35, X1 = 29.25; lower(q, LS, sx, [], sx, [X0, X1]); upper(q, LS, sx, true, true);
    sx.forEach((x, i) => { arch(q, x, i ? (x + sx[i - 1]) / 2 : 0, i < 6 ? (x + sx[i + 1]) / 2 : LS); brackets(q, x); fill(q, x, how[i], ground(x) + 0.02, i < 3 ? '#66757c' : '#39434a'); });
    for (const i of [2, 3, 5]) brown(q, sx[i], M.blind);
    // long field for the names, cut in three
    q.box(M.trim, X0, X1, 5.12, 6.02, 0, 0.03); for (const [a, b] of [[X0, 13.25], [13.25, 17.35], [17.35, X1]]) for (const [u, v, s, e] of [[a, b, 5.12, 5.22], [a, b, 5.92, 6.02], [a, a + 0.08, 5.12, 6.02], [b - 0.08, b, 5.12, 6.02]]) q.box(M.trim, u, v, s, e, 0.03, 0.1);
    letters(q, '#2c2a2a', 'RATHAUS · APOTHEKE', 23.3, 5.3, 0.6, 0.03, 10.4, 0.12, true); letters(q, '#cfc9a8', 'ANKER', sx[3], 3.42, 0.3, -0.24, 1.5, 0.02, true); awning(q, sx[3], '#b8332a'); for (const i of [4, 5, 6]) awning(q, sx[i], '#d9d2c8', '#b0605f');
    // balcony over three axes, stone floor on six scrolls, cast iron between short stone posts
    const a = 9.55, b = 21.05, y = 10.02; stoneBalcony(q, M.trim, a, b, y, 1.15, [], { h: 1.0, shade: M.shade, iron: M.iron }); for (const c of sx.slice(2, 5)) for (const s of [-1, 1]) { const x = c + s * 1.36; scroll(q, M.trim, x, 8.62, 9.7, 0, 1.0, 0.3); q.detail(0.1, () => { leaf(q, M.trim, [x, 8.9], [x, 8.42], 0.28, 0.03, 0.12, 0, true); leaf(q, M.trim, [x, 9.5], [x, 9.1], 0.26, 0.72, 0.08, 0, true); }); }
    for (const x of [a + 0.13, ...run(a + 2.9, b - 2.9, 3), b - 0.13]) { const end = x < a + 1 || x > b - 1; q.box(end ? M.trim : M.iron, x - (end ? 0.12 : 0.025), x + (end ? 0.12 : 0.025), y, y + (end ? 1.12 : 1.06), end ? 0.9 : 1.1, 1.15, true); if (end) q.box(M.trim, x - 0.16, x + 0.16, y + 1.08, y + 1.18, 0.86, 1.19, true); }
    // rosettes of cast iron in the rail
    q.detail(0.05, () => { const n = Math.round((b - a - 0.6) / 0.42); for (let i = 0; i < n; i++) q.arc(M.iron, a + 0.3 + ((i + 0.5) * (b - a - 0.6)) / n, y + 0.72, 0.07, 0.13, 1.1, 1.125, 0, Math.PI * 2, 8); });
    bluePlate(q, 0.62, 3.5, 0.1, 'Stadiongasse', '10', 0.6);
  },
};
const GX = 26.75;
const east: Side = {
  edges: [2], L: LE, xs: ex, rows: { 2: { own: Object.fromEntries(run(1, 7, 7).map((i) => [i, { dress: e2 }])) }, 3: { own: Object.fromEntries(run(1, 7, 7).map((i) => [i, { dress: e3 }])) } },
  base: [{ ...G, a: 0, b: LE, split: 1.8, holes: [open(ex[0]), ...ex.slice(1, 7).map(sash), ...ex.slice(2, 7).map((x) => ({ ...slot(x), lo: -0.3, hi: 0.72 })), { x: ex[1], w: 1.3, lo: -1.6, hi: 1.2, as: 'none', open: true, ring: 0 }, { x: GX, w: 1.6, lo: -1.8, hi: 4.75, arch: true, as: 'none', open: true, ring: 0 }] }],
  more: (q) => {
    const gate = { x: GX, w: 1.9, lo: -1.8, hi: 5.0, arch: true }; lower(q, LE, [ex[0]], [...ex.slice(1, 7).map(sash), ...ex.slice(2, 7).map((x) => ({ x, w: 1.1, lo: -0.3, hi: 0.72 })), { x: ex[1], w: 1.3, lo: -1.6, hi: 1.2 }, gate], ex); upper(q, LE, ex, true, false);
    brackets(q, ex[0]); arch(q, ex[0], 0, 6.2); fill(q, ex[0], 'boards', -0.35); ex.forEach((x, i) => { if (i < 7 && i !== 1) brown(q, x, i % 3 ? M.grey : '#8c7a6b'); });
    for (const x of ex.slice(2, 7)) q.detail(0.05, () => { for (let i = 0; i < 5; i++) q.box(M.trim, x - 0.46 + i * 0.23 - 0.025, x - 0.46 + i * 0.23 + 0.025, -0.3, 0.72, -0.12, -0.07); });
    const w = ex[1]; q.box(M.wood, w - 0.65, w + 0.65, -0.9, 1.2, -0.3, -0.24); for (const s of [-1, 1]) q.box(M.wood, w + s * 0.32 - 0.24, w + s * 0.32 + 0.24, -0.4, 1.05, -0.24, -0.21);
    // gate: arch with a head on its keystone, beam, two leaves
    const y = 3.95, r = 0.8; archFrame(q, M.trim, GX, r, -0.7, y + r, { w: 0.17, d: 0.1 }); for (const s of [-1, 1]) q.quad(M.trim, ...((s < 0 ? [[GX - r, -1.6, 0], [GX - r, -1.6, -0.5], [GX - r, y, -0.5], [GX - r, y, 0]] : [[GX + r, -1.6, -0.5], [GX + r, -1.6, 0], [GX + r, y, 0], [GX + r, y, -0.5]]) as [[number, number, number], [number, number, number], [number, number, number], [number, number, number]]), 0.8);
    q.pane({ x: GX, w: 2 * r, lo: y - 0.2, hi: y + r, arch: true }, -0.4, M.wood, 2, 0, 0.07, '#30383c'); q.box(M.trim, GX - r, GX + r, 3.3, 3.75, -0.5, -0.12); q.run([[GX - r, -0.12], [GX + r, -0.12]], [[0, 3.66], [0.08, 3.7], [0.1, 3.8], [-0.25, 3.84]], M.trim); q.box(M.wood, GX - r, GX + r, -0.84, 3.3, -0.5, -0.44); for (const s of [-1, 1]) for (const [u, v] of [[-0.7, 0.1], [0.3, 1.7], [1.9, 3.1]]) q.box(M.wood, GX + s * 0.4 - 0.29, GX + s * 0.4 + 0.29, u, v, -0.44, -0.4); q.box('metal#a08a55', GX + 0.05, GX + 0.09, 0.2, 0.5, -0.4, -0.36); q.box(M.slab, GX - r, GX + r, -1.8, -0.82, -0.5, 0.03);
    q.prism(M.trim, [[GX - 0.18, 4.72], [GX + 0.18, 4.72], [GX + 0.27, 5.5], [GX - 0.27, 5.5]], 0, 0.26); q.detail(0.1, () => { mask(q, M.trim, GX, 5.24, 0.26, 0.5); for (const s of [-1, 1]) { leaf(q, M.trim, [GX + s * 0.18, 5.4], [GX + s * 0.7, 5.2], 0.26, 0.06, 0.1, s * 0.08, true); leaf(q, M.trim, [GX + s * 0.6, 5.2], [GX + s * 0.86, 4.7], 0.2, 0.05, 0.08, 0, true); } rosette(q, M.trim, GX, 5.62, 0.2, 0.12); });
    // ladder with its cage from the eaves to the roof
    q.detail(0.03, () => { const x = 10.45, m = '#a7aaa8'; for (const s of [-1, 1]) q.box(m, x + s * 0.24 - 0.02, x + s * 0.24 + 0.02, 24.1, 28.4, 0.32, 0.36, true); for (let i = 0; i < 14; i++) q.box(m, x - 0.24, x + 0.24, 24.35 + i * 0.29, 24.375 + i * 0.29, 0.33, 0.35, true); for (const h of [26.2, 27.0, 27.8, 28.4]) { const p: Array<[number, number]> = [[-0.24, 0.34], [-0.38, 0.62], [-0.2, 0.98], [0.2, 0.98], [0.38, 0.62], [0.24, 0.34]]; for (let k = 0; k < 5; k++) q.limb(m, [x + p[k][0], h, p[k][1]], [x + p[k + 1][0], h, p[k + 1][1]], 0.014, 0.014, 4); } for (const [u, v] of [[-0.2, 0.98], [0.2, 0.98]]) q.limb(m, [x + u, 26.2, v], [x + u, 28.4, v], 0.012, 0.012, 4); });
    bluePlate(q, 0.62, 3.5, 0.1, 'Rathausstraße', '', 0.9); bluePlate(q, GX - 1.35, 2.6, 0.1, 'Rathausstraße', '3', 0.36);
  },
};
export const s10 = house(S, 'S10', { id: 'context-1179', photos: ['commons:Stadiongasse 10.JPG', 'commons:Stadiongasse 10a.JPG'], top: 27.3, wall: M.wall, trim: M.trim, rough: M.rough, sash: M.sash, foot: M.foot, sides: [west, south, east], members, storeys });

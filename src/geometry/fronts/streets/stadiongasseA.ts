import { Part } from '../../heroes/iconicKit';
import { leaf, mask, rosette } from '../../heroes/ringOrnament';
import { scroll } from '../../heroes/palaceKit';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontMember } from '../plan';
import { letters, type Hole } from './herrengassePieces';
import { bluePlate } from './hohenstaufengassePieces';
import { bowed } from './ringKit';
import { archFrame, at, consoles, courses, depth, fan, field, house, passageDoor, planes, run, type Band, type Side, type Storey } from './rathausKit';
import { bayWalls, deck, leafCap, parapet, round, type Dress } from './textilKit';

/** Stadiongasse 5 (Bartensteingasse 10): white plaster, rounded corner, a bay on two huge scrolls, giant pilasters round arches in the other street; after a photograph laid flat against the outline. */
const S = 'stadion';
type V2 = [number, number];
const M = { wall: '#d6d3ca', trim: '#dad7cf', shade: '#a19d93', rough: '#d2cfc6', foot: '#b5b1a7', sash: 'sash#35251d', slab: '#8c8980', roof: '#7f8a84', blue: '#2b3f63' } as const;
const LN = 24.8, LC = 0.94, LW = 32.91, MA = 10.3, MB = 21.6, MD = 0.25, MC = (MA + MB) / 2;
const nx = [2.0, ...run(4.77, 17.42, 6), 21.56], wx = [...run(1.38, 8.84, 4), ...run(MC - 4.17, MC + 4.17, 4), ...run(23.2, 30.78, 4)], ax = [11.91, 14.32, 17.58, 19.99], px = [10.72, 13.1, 18.8, 21.18];
const d1: Dress = { h: 0.57, lo: 3.98, hi: 5.93, f: [0.22, 0.05] }, d2: Dress = { h: 0.57, lo: 7.7, hi: 9.93, f: [0.05, 0.03], pier: { w: 0.24, d: 0.06 } }, d3: Dress = { h: 0.58, lo: 11.6, hi: 14.24, f: [0.18, 0.06], con: 0.62, top: 14.8, out: 0.5, rise: 0.5, eave: 1.22, stand: 0.92, field: M.trim }, d4: Dress = { h: 0.56, lo: 16.46, hi: 18.42, f: [0.24, 0.06], top: 19.34, out: 0.3, eave: 1.16 }, d5: Dress = { h: 0.53, lo: 20.66, hi: 22.1, f: [0.05, 0.03], pier: { w: 0.17, d: 0.08 } };
const bold: Band = { h: 0.37, d: 0.075, gap: 0.05, m: M.wall, dark: M.shade, len: 1.25, free: 0.24 }, fine: Band = { h: 0.42, d: 0.012, gap: 0.016, m: M.wall, dark: M.shade, len: 1.4, free: 0.26 };
const storeys: Storey[] = [
  { y: [3.75, 7.2], w: 1.14, lo: 3.98, hi: 5.93, dress: d1, band: { ...bold, y: [3.96, 6.9] } }, { y: [7.2, 10.6], w: 1.14, lo: 7.7, hi: 9.93, dress: d2, band: { ...bold, y: [7.56, 10.0], free: 0.3 } }, { y: [10.6, 15.8], w: 1.16, lo: 11.6, hi: 14.24, dress: d3, band: { ...fine, y: [11.56, 15.7] } }, { y: [15.8, 19.7], w: 1.12, lo: 16.46, hi: 18.42, dress: d4, band: { ...fine, y: [15.7, 19.5] } }, { y: [19.7, 24.2], w: 1.06, lo: 20.66, hi: 22.1, dress: d5, band: { ...fine, y: [20.1, 22.9] } },
];
const members: FrontMember[] = [
  { is: 'belt', y: [3.64, 3.93], d: 0.17, line: [1, 2] }, { is: 'belt', y: [6.92, 7.12], d: 0.15, teeth: true }, { is: 'belt', y: [7.12, 7.54], d: 0.45 }, { is: 'belt', y: [10.0, 10.1], d: 0.08 }, { is: 'belt', y: [10.46, 10.95], d: 0.52 }, { is: 'belt', y: [19.48, 20.02], d: 0.46 }, { is: 'belt', y: [22.94, 23.14], d: 0.1 }, { is: 'cornice', y: [23.72, 24.2], d: 1.0, under: 'none' },
];
const G = { top: 3.75, wall: M.wall, trim: M.trim, course: 0, foot: [0.1, 0.05, M.foot] as [number, number, string] };
const low: Band = { h: 0.345, d: 0.075, gap: 0.05, m: M.wall, dark: M.shade, len: 1.25, y: [0.2, 3.62] };

/** small wreath */
const ring = (t: Part, x: number, y: number, z: number, r: number): void => { t.arc(M.trim, x, y, r * 0.55, r, z, z + 0.07, 0, Math.PI * 2, 10); t.ball(M.trim, [x, y, z], [r * 0.4, r * 0.4, 0.07], 5); };
/** stuff between the windows of one front over the ground floor */
const upper = (q: Part, side: Side, gone: (k: number, i: number) => boolean): void => {
  const xs = side.xs, z = (x: number): number => depth(side, Math.max(0.001, Math.min(side.L - 0.001, x)));
  xs.forEach((x, i) => {
    if (!gone(1, i)) stamp(q, 'st5 first', x, 0, z(x), (t) => { fan(t, M.trim, 0, 6.0, 6.52, 0.13); t.run([[-0.98, 0], [0.98, 0]], [[0, 6.54], [0.06, 6.57], [0.1, 6.66], [0.28, 6.72], [0.3, 6.82], [0, 6.86]], M.trim); });
    if (!gone(2, i)) stamp(q, 'st5 second', x, 0, z(x), (t) => t.detail(0.06, () => { for (const s of [-1, 1]) rosette(t, M.trim, s * 0.75, 10.27, 0.02, 0.07); rosette(t, M.trim, 0, 10.27, 0.02, 0.07); }));
    if (!gone(3, i)) stamp(q, 'st5 third', x, 0, z(x), (t) => {
      parapet(t, M.trim, -0.58, 0.58, 10.95, 11.56, 0.2, 0.21); for (const s of [-1, 1]) { t.box(M.trim, s * 0.8 - 0.22, s * 0.8 + 0.22, 10.95, 11.56, 0, 0.17); t.box(M.trim, s * 0.8 - 0.25, s * 0.8 + 0.25, 11.5, 11.6, 0, 0.22); }
      fan(t, M.trim, 0, 14.26, 14.62, 0.12); for (const s of [-1, 1]) t.detail(0.09, () => { t.ball(M.trim, [s * 0.92, 14.36, 0.2], [0.08, 0.12, 0.09], 6); leaf(t, M.trim, [s * 0.92, 13.96], [s * 0.92, 13.42], 0.2, 0.02, 0.08, 0, true); }); t.detail(0.09, () => { for (const s of [-1, 1]) leaf(t, M.trim, [s * 0.3, 14.42], [s * 0.72, 14.46], 0.16, 0.02, 0.05, s * 0.04, true); });
    });
    if (!gone(4, i)) stamp(q, 'st5 fourth', x, 0, z(x), (t) => {
      fan(t, M.trim, 0, 18.44, 19.0, 0.13); for (const s of [-1, 1]) t.box(M.trim, s * 0.94 - 0.11, s * 0.94 + 0.11, 18.78, 19.14, 0, 0.17);
      t.run([[-1.06, 0], [1.06, 0]], [[0, 16.14], [0.1, 16.17], [0.14, 16.28], [0.25, 16.32], [0.26, 16.42], [0, 16.46]], M.trim);
      t.detail(0.09, () => { for (const s of [-1, 1]) { leaf(t, M.trim, [s * 0.08, 15.98], [s * 0.5, 16.04], 0.2, 0.02, 0.07, -s * 0.05, true); leaf(t, M.trim, [s * 0.46, 16.0], [s * 0.86, 16.08], 0.14, 0.02, 0.05, s * 0.04, true); } rosette(t, M.trim, 0, 15.94, 0.05, 0.13); });
    });
    if (!gone(5, i)) stamp(q, 'st5 fifth', x, 0, z(x), (t) => {
      bowed(t, M.trim, 0.53, 22.1, 0.17); t.box(M.trim, -0.78, 0.78, 20.44, 20.66, 0, 0.1); const y = (u: number): number => 22.36 + 0.3 * (1 - (u / 0.92) ** 2), n = 8, P = Array.from({ length: n + 1 }, (_, k): number => -0.92 + (k * 1.84) / n);
      for (let k = 0; k < n; k++) { const [a, b] = [P[k], P[k + 1]]; t.prism(M.trim, [[a, y(a) - 0.2], [b, y(b) - 0.2], [b, y(b) - 0.08], [a, y(a) - 0.08]], 0, 0.17); t.prism(M.trim, [[a, y(a) - 0.08], [b, y(b) - 0.08], [b, y(b)], [a, y(a)]], 0, 0.32); }
      for (const s of [-1, 1]) { t.box(M.trim, s * 0.84 - 0.12, s * 0.84 + 0.12, 22.1, 22.24, 0, 0.17); t.box(M.trim, s * 0.67 - 0.085, s * 0.67 + 0.085, 22.0, 22.3, 0, 0.1); }
      t.detail(0.09, () => { mask(t, M.trim, 0, 22.42, 0.16, 0.36); rosette(t, M.trim, 0, 22.76, 0.24, 0.13); for (const s of [-1, 1]) { leaf(t, M.trim, [s * 0.12, 22.4], [s * 0.56, 22.28], 0.17, 0.12, 0.06, s * 0.03, true); leaf(t, M.trim, [s * 0.05, 22.72], [s * 0.26, 22.84], 0.14, 0.28, 0.05, 0, true); } });
    });
  });
  for (const [a, b, d] of planes(side)) {
    const n = Math.max(1, Math.round((b - a) / 0.53)), c = Array.from({ length: n }, (_, i) => a + ((i + 0.5) * (b - a)) / n); consoles(q, M.trim, c, { y: [23.18, 23.74], d: 0.74, w: 0.21, z: () => d, bare: true });
    q.run([[a, d], [b, d]], [[0, 23.14], [0.05, 23.16], [0.05, 23.68], [0.16, 23.74]], M.trim);
  }
};
/** small consoles under the ledge of the first floor, between its windows */
const under = (q: Part, side: Side, xs: number[]): void => consoles(q, M.trim, xs, { y: [6.36, 6.92], d: 0.34, w: 0.26, z: (x) => depth(side, x), bare: true });

/** rounded corner: courses run round a quarter of a circle */
const R = LC / Math.SQRT2, arc: V2[] = Array.from({ length: 7 }, (_, i): V2 => { const a = (Math.PI * (3 - (i * 2) / 6)) / 4; return [LC / 2 + R * Math.cos(a), -LC / 2 + R * Math.sin(a)]; });
const ringed = (q: Part, y0: number, y1: number, h: number, d: number, gap: number): void => {
  const n = Math.round((y1 - y0) / h), s = (y1 - y0) / n; for (let i = 0; i < n; i++) { const a = y0 + i * s, b = a + s - gap; q.curve(() => q.run(arc, [[d, a], [d, b]], M.wall)); q.run(arc, [[0, a], [d, a]], M.wall); q.run(arc, [[d, b], [0, b]], M.trim); q.curve(() => q.run(arc, [[0.002, b], [0.002, b + gap]], M.shade)); }
};
const corner: Side = {
  edges: [0], L: LC, xs: [], base: [{ ...G, a: 0, b: LC, holes: [] }],
  more: (q) => { q.run(arc, [[0.05, -1.2], [0.05, 0.1], [0, 0.12], [0, 0.2]], M.foot); ringed(q, 0.2, 3.62, 0.345, 0.075, 0.05); ringed(q, 3.96, 6.9, 0.37, 0.075, 0.05); ringed(q, 7.56, 10.0, 0.37, 0.075, 0.05); q.run(arc, [[0, 10.0], [0.08, 10.04], [0.08, 10.1], [0.0, 10.12], [0, 10.5]], M.trim); ringed(q, 10.95, 19.5, 0.42, 0.02, 0.016); ringed(q, 20.02, 22.94, 0.42, 0.02, 0.016); q.run(arc, [[0, 22.94], [0.1, 22.98], [0.1, 23.14], [0.05, 23.16], [0.05, 23.7]], M.trim); consoles(q, M.trim, [LC / 2], { y: [23.18, 23.74], d: 0.7, w: 0.21, z: () => 0.19, bare: true }); },
};
/** arch over the gate: slanting stones, shield on top, beam with a sunk field */
const gate = (q: Part, x: number): void => {
  const w = 2.3, hi = 5.2, r = w / 2, y = hi - r; passageDoor(q, { x, w, hi, z: 0, back: -0.52, wall: M.trim, wood: 'sash#33241c', lo: -0.46 }); archFrame(q, M.trim, x, r, -0.4, hi, { w: 0.2, d: 0.1 });
  for (let i = 0; i < 11; i++) { if (i === 5) continue; const a = (Math.PI * (i + 0.05)) / 11, b = (Math.PI * (i + 0.95)) / 11, p = (g: number, k: number): V2 => [x + Math.cos(g) * k, y + Math.sin(g) * k], o = i % 2 ? 0.68 : 0.58; q.prism(M.wall, [p(a, r + 0.21), p(a, r + o), p(b, r + o), p(b, r + 0.21)], 0, 0.09); }
  q.box(M.trim, x - r, x + r, 3.36, 3.86, -0.52, -0.06); q.run([[x - r, -0.06], [x + r, -0.06]], [[0, 3.8], [0.08, 3.84], [0.1, 3.94], [-0.2, 3.98]], M.trim); field(q, M.trim, x - 0.8, x + 0.8, 3.46, 3.76, -0.06, 0.04, 0.02);
  q.detail(0.1, () => { q.ball(M.trim, [x, 5.72, 0.08], [0.24, 0.36, 0.16], 9); q.arc(M.trim, x, 5.72, 0.27, 0.42, 0, 0.17, 0, Math.PI * 2, 14); mask(q, M.trim, x, 6.2, 0.14, 0.34); for (const s of [-1, 1]) { leaf(q, M.trim, [x + s * 0.2, 5.4], [x + s * 0.62, 5.6], 0.26, 0.06, 0.09, s * 0.1, true); leaf(q, M.trim, [x + s * 0.24, 6.02], [x + s * 0.6, 6.12], 0.24, 0.06, 0.09, -s * 0.08, true); } });
};
/** the bay: floor on two scrolls as tall as a storey, two storeys with a pair of arches between leafy corner piers */
const BA = 19.05, BB = 24.07, BC = (BA + BB) / 2, BD = 1.2;
const bayS = (q: Part): void => {
  const pts: V2[] = [[BA, 0], [BA, BD], [BB, BD], [BB, 0]], [xl, xr] = [BC - BA - 0.88, BC - BA + 0.88], cuts = [10.9, 15.6, 19.6], f = [[12.12, 14.66], [16.46, 18.56]];
  f.forEach(([lo, hi], k) => bayWalls(q, pts, { y0: cuts[k], y1: cuts[k + 1], wall: M.wall, trim: M.trim, holes: (i, l) => (i === 1 ? [xl, xr] : [l / 2]).map((x) => ({ x, w: i === 1 ? 1.08 : 0.56, lo, hi: i === 1 ? hi : hi - 0.1, arch: i === 1, as: 'sash' as const, m: M.sash, ring: 0, cols: i === 1 ? 2 : 1, rows: 1 })) }));
  round(q, M.trim, pts, 10.46, 10.95, 0.34); deck(q, M.trim, pts, 10.46, false, 0.72); round(q, M.trim, pts, 19.4, 20.02, 0.46); q.run(pts, [[0.46, 20.02], [0.1, 20.2], [-0.6, 20.42], [-1.1, 20.5]], M.roof); q.run(pts, [[0, 19.0], [0.05, 19.02], [0.05, 19.14], [0, 19.18]], M.trim);
  at(q, BD, (t) => {
    for (const s of [-1, 1]) { const x = BC + s * (BC - BA - 0.42); t.box(M.trim, x - 0.42, x + 0.42, 12.1, 18.7, 0, 0.07); t.box(M.trim, x - 0.47, x + 0.47, 10.95, 12.0, 0, 0.13); t.box(M.trim, x - 0.5, x + 0.5, 11.94, 12.1, 0, 0.18); leafCap(t, M.trim, x, 19.38, 0.76, 0.07); field(t, M.trim, x - 0.3, x + 0.3, 12.5, 13.7, 0.07, 0.05, 0.03); t.detail(0.09, () => { ring(t, x, 13.26, 0.08, 0.2); leaf(t, M.trim, [x, 13.04], [x, 12.6], 0.3, 0.08, 0.06, 0, true); rosette(t, M.trim, x, 13.5, 0.09, 0.08); }); t.box(M.trim, BC + s * 1.5 - 0.13, BC + s * 1.5 + 0.13, 10.95, 11.94, 0, 0.1); }
    for (const x of [BC - 0.88, BC + 0.88]) { t.box(M.trim, x - 0.62, x + 0.62, 11.9, 12.1, 0, 0.14); parapet(t, M.trim, x - 0.52, x + 0.52, 10.98, 11.9, 0.16, 0.21); for (const [lo, hi] of f) { archFrame(t, M.trim, x, 0.54, lo, hi, { w: 0.17, d: 0.08 }); for (const s of [-1, 1]) t.box(M.trim, x + s * 0.64 - 0.13, x + s * 0.64 + 0.13, hi - 0.62, hi - 0.5, 0, 0.12); t.detail(0.09, () => { rosette(t, M.trim, x, hi + 0.36, 0.08, 0.13); mask(t, M.trim, x, hi + 0.14, 0.1, 0.32); for (const s of [-1, 1]) leaf(t, M.trim, [x + s * 0.12, hi + 0.3], [x + s * 0.5, hi + 0.2], 0.16, 0.02, 0.06, s * 0.05, true); }); } t.run([[x - 0.74, 0], [x + 0.74, 0]], [[0, 16.18], [0.1, 16.22], [0.2, 16.32], [0.22, 16.42], [0, 16.46]], M.trim); }
    t.detail(0.09, () => { for (const s of [-1, 0, 1]) { ring(t, BC + s * 1.62, 15.74, 0.02, 0.18); leaf(t, M.trim, [BC + s * 1.62, 15.54], [BC + s * 1.62, 15.16], 0.24, 0.02, 0.06, 0, true); } for (const s of [-1, 1]) for (const e of [-1, 1]) leaf(t, M.trim, [BC + s * 0.88 + e * 0.1, 15.86], [BC + s * 0.88 + e * 0.56, 15.9], 0.18, 0.02, 0.06, e * 0.06, true); }); t.box(M.trim, BC - 0.2, BC + 0.2, 11.9, 14.1, 0, 0.05);
  });
  for (const x of [BA + 0.45, BB - 0.45]) {
    q.box(M.trim, x - 0.45, x + 0.45, 9.86, 10.48, 0, BD + 0.02); q.run([[x - 0.45, 0], [x - 0.45, BD + 0.02], [x + 0.45, BD + 0.02], [x + 0.45, 0]], [[0, 9.84], [0.05, 9.87], [0.06, 9.98], [0, 10.0]], M.trim); q.detail(0.07, () => { for (const s of [-1, 1]) rosette(q, M.trim, x + s * 0.24, 10.2, BD + 0.03, 0.07); });
    scroll(q, M.trim, x, 8.5, 9.88, 0, BD - 0.02, 0.8); q.detail(0.1, () => { leaf(q, M.trim, [x, 9.6], [x, 9.1], 0.6, BD * 0.86, 0.1, 0, true); for (const s of [-1, 1]) { leaf(q, M.trim, [x + s * 0.05, 9.02], [x + s * 0.26, 8.62], 0.28, BD * 0.42, 0.1, s * 0.05, true); leaf(q, M.trim, [x + s * 0.18, 8.52], [x + s * 0.18, 8.2], 0.26, 0.02, 0.12, 0, true); } });
  }
  at(q, 0, (t) => { t.box(M.trim, BA + 0.9, BB - 0.9, 10.1, 10.46, 0, 0.16); }); q.detail(0.06, () => { for (let i = 0; i < 3; i++) { const u = BA + 1.0 + i * 1.02; for (const [a, b, c, d] of [[u, u + 0.92, 0.3, 0.35], [u, u + 0.92, 0.95, 1.0], [u, u + 0.05, 0.3, 1.0], [u + 0.87, u + 0.92, 0.3, 1.0]]) q.box(M.trim, a, b, 10.42, 10.47, c, d, true); } });
};
const shop = (x: number, lo: number, o: Partial<Hole> = {}): Hole => ({ x, w: 1.16, lo, hi: 2.72, as: 'none', open: true, ring: 0, ...o });
/** window or glazed door of a shop: thin dark frame, pale panes where they are frosted */
const glazing = (q: Part, x: number, z: number, lo: number, hi: number, w: number, glass: string, door = false): void => { q.pane({ x, w, lo, hi }, z - 0.2, M.sash, door ? 1 : 1, door ? 1 : 1, 0.06, glass); if (door) { q.box(M.sash, x - w / 2, x + w / 2, 2.12, 2.2, z - 0.2, z - 0.12); q.box(M.sash, x - 0.03, x + 0.03, lo, 2.12, z - 0.2, z - 0.13); q.box(M.sash, x - w / 2, x + w / 2, lo, lo + 0.22, z - 0.2, z - 0.14); q.box('#9a978f', x - w / 2, x + w / 2, lo - 0.5, lo, z - 0.3, z + 0.02, true); } };
const bayGone = (k: number, i: number): boolean => (i === 7 && (k === 3 || k === 4)) || (i === 0 && k === 1);
const none = { win: null, dress: null };
const north: Side = {
  edges: [14, 15, 16, 17, 18], L: LN, xs: nx, rows: { 1: { own: { 0: { win: { w: 2.3, lo: 3.8, hi: 5.2, arch: true, sash: [2, 1] }, dress: null } } }, 3: { own: { 7: none } }, 4: { own: { 7: none } } },
  base: [{ ...G, a: 0, b: LN, holes: [{ x: nx[0] - 0.05, w: 2.3, lo: -1.6, hi: 3.75, as: 'none', open: true, ring: 0 }, ...nx.slice(1, 7).map((x, i) => (i === 4 ? shop(x, -0.4) : shop(x, 0.16))), shop(nx[7], -0.3, { w: 1.3 })] }],
  more: (q) => {
    const g = nx[0] - 0.05; courses(q, low, 0, LN, 0.2, 3.62, 0, [{ x: g, w: 3.4, lo: -1, hi: 3.7 }, ...nx.slice(1).map((x) => ({ x, w: 1.3, lo: -1, hi: 2.76 }))]); gate(q, g); q.run([[g + 1.38, 0], [LN, 0]], [[0, 3.64], [0.05, 3.66], [0.07, 3.76], [0.15, 3.82], [0.17, 3.9], [0, 3.93]], M.trim); q.run([[0, 0], [g - 1.38, 0]], [[0, 3.64], [0.05, 3.66], [0.07, 3.76], [0.15, 3.82], [0.17, 3.9], [0, 3.93]], M.trim); upper(q, north, bayGone); bayS(q);
    under(q, north, []); for (const x of nx.slice(1)) stamp(q, 'st5 shop', x, 0, 0, (t) => { t.box(M.trim, -0.78, 0.78, 2.74, 2.96, 0, 0.1); t.box(M.trim, -0.13, 0.13, 2.74, 3.3, 0, 0.13); });
    nx.slice(1).forEach((x, i) => glazing(q, x, 0, i === 4 ? -0.18 : i === 6 ? 0.02 : 0.16, 2.72, i === 6 ? 1.3 : 1.16, '#30383c', i === 4 || i === 6)); for (const i of [1, 2, 3, 4, 6]) { const x = nx[i]; q.flat('#cfc8b8', x - 0.52, x + 0.52, 1.75, 2.66, -0.17); q.flat('#cfc8b8', x - 0.52, x - 0.32, 0.9, 1.75, -0.17); q.flat('#cfc8b8', x + 0.32, x + 0.52, 0.9, 1.75, -0.17); }
    const x = nx[5]; q.box('#e4dfcf', x - 0.6, x + 0.6, 1.86, 2.72, -0.1, 0.03); q.detail(0.04, () => { for (const [a, b, c, d] of [[-0.6, 0.6, 1.86, 1.9], [-0.6, 0.6, 2.68, 2.72], [-0.6, -0.56, 1.86, 2.72], [0.56, 0.6, 1.86, 2.72]]) q.box(M.blue, x + a, x + b, c, d, 0.03, 0.045); }); letters(q, M.blue, 'PHO', x, 2.36, 0.2, 0.034, 1.0, 0.012, false); letters(q, M.blue, 'BEN THANH', x, 2.04, 0.15, 0.034, 1.0, 0.012, false);
    q.box(M.trim, 19.6, 23.5, 2.98, 3.54, 0, 0.09); letters(q, '#23262a', 'LOCALSTORAGE', nx[7], 3.12, 0.28, 0.09, 3.2, 0.05, false); bluePlate(q, 3.72, 2.5, 0.09, 'Stadiongasse', '5', 0.36);
    for (const lx of [20.6, 22.9]) q.box('#3a3d40', lx - 0.2, lx + 0.2, 3.58, 3.68, 0.1, 0.42, true);
  },
};
const loggia = (q: Part): void => at(q, MD, (t) => {
  for (const x of px) { t.box(M.trim, x - 0.5, x + 0.5, 10.95, 11.94, 0, 0.36); t.box(M.trim, x - 0.54, x + 0.54, 11.9, 12.06, 0, 0.41); t.box(M.trim, x - 0.45, x + 0.45, 12.06, 12.34, 0, 0.29); t.box(M.trim, x - 0.4, x + 0.4, 12.3, 18.6, 0, 0.22); field(t, M.trim, x - 0.28, x + 0.28, 12.52, 13.72, 0.22, 0.05, 0.03); t.detail(0.09, () => { ring(t, x, 13.28, 0.23, 0.19); leaf(t, M.trim, [x, 13.06], [x, 12.62], 0.28, 0.23, 0.06, 0, true); rosette(t, M.trim, x, 13.54, 0.24, 0.08); }); leafCap(t, M.trim, x, 19.46, 0.74, 0.22); }
  for (const x of [...ax, MC]) for (const [lo, hi] of [[11.6, 14.66], [16.46, 18.6]]) {
    const blind = x === MC; if (blind) { const w = 0.52, y = hi - w; t.box(M.trim, x - w, x + w, lo, y, 0, 0.012); t.arc(M.trim, x, y, 0, w, 0, 0.012, 0, Math.PI, 14); }
    archFrame(t, M.trim, x, 0.53, lo, hi, { w: 0.17, d: 0.09 }); for (const s of [-1, 1]) t.box(M.trim, x + s * 0.64 - 0.14, x + s * 0.64 + 0.14, hi - 0.62, hi - 0.48, 0, 0.13);
    t.detail(0.09, () => { mask(t, M.trim, x, hi + 0.14, 0.12, 0.34); for (const s of [-1, 1]) { leaf(t, M.trim, [x + s * 0.14, hi + 0.26], [x + s * 0.62, hi + 0.12], 0.2, 0.02, 0.07, s * 0.05, true); if (hi < 15) { leaf(t, M.trim, [x + s * 0.1, 15.3], [x + s * 0.56, 15.5], 0.3, 0.03, 0.1, s * 0.1, true); leaf(t, M.trim, [x + s * 0.56, 15.46], [x + s * 0.7, 15.12], 0.18, 0.03, 0.08, 0, true); } } if (hi < 15) { ring(t, x, 15.42, 0.06, 0.22); rosette(t, M.trim, x, 15.42, 0.07, 0.1); } });
    if (blind) t.detail(0.1, () => { const c = (lo + hi) / 2 - (hi < 15 ? 0.05 : -0.1), k = hi < 15 ? 1.25 : 0.95; t.ball(M.trim, [x, c + 0.12 * k, 0.06], [0.24 * k, 0.36 * k, 0.16], 9); t.arc(M.trim, x, c + 0.12 * k, 0.25 * k, 0.37 * k, 0, 0.17, 0, Math.PI * 2, 14); mask(t, M.trim, x, c + 0.62 * k, 0.12, 0.34 * k); for (const s of [-1, 1]) { leaf(t, M.trim, [x + s * 0.08, c - 0.32 * k], [x + s * 0.36, c - 0.02], 0.26, 0.05, 0.12, s * 0.08, true); leaf(t, M.trim, [x + s * 0.05, c - 0.4 * k], [x + s * 0.24, c - 0.82 * k], 0.24, 0.05, 0.12, 0, true); leaf(t, M.trim, [x + s * 0.1, c + 0.5 * k], [x + s * 0.4, c + 0.44 * k], 0.2, 0.05, 0.1, s * 0.06, true); } });
  }
  for (const [a, b] of [[px[0] + 0.5, px[1] - 0.5], [px[1] + 0.5, px[2] - 0.5], [px[2] + 0.5, px[3] - 0.5]]) { t.run([[a, 0], [b, 0]], [[0, 16.12], [0.1, 16.16], [0.16, 16.28], [0.24, 16.32], [0.25, 16.42], [0, 16.46]], M.trim); t.run([[a, 0], [b, 0]], [[0, 15.78], [0.08, 15.82], [0.1, 15.92], [0, 15.96]], M.trim); parapet(t, M.trim, a, b, 10.95, 11.56, 0.2, 0.21); t.run([[a, 0], [b, 0]], [[0, 18.98], [0.05, 19.0], [0.07, 19.1], [0, 19.14]], M.trim); }
});
const arched = { win: { arch: true, w: 1.06, hi: 14.66 }, dress: null }, archUp = { win: { arch: true, w: 1.06, hi: 18.6 }, dress: null };
const wax = [...wx.slice(0, 4), ...ax, ...wx.slice(8)];
const west: Side = {
  edges: [1], L: LW, xs: wx, out: [[MA, MB, MD]],
  rows: { 3: { xs: wax, own: { 4: arched, 5: arched, 6: arched, 7: arched } }, 4: { xs: wax, own: { 4: archUp, 5: archUp, 6: archUp, 7: archUp } } },
  base: [[0, MA, 0], [MA, MB, MD], [MB, LW, 0]].map(([a, b, z]) => ({ ...G, a, b, z, holes: wx.filter((x) => x > a && x < b).map((x) => shop(x, 0.55)) })),
  band: [low], more: (q) => {
    upper(q, west, (k, i) => i > 3 && i < 8 && (k === 3 || k === 4)); loggia(q); const m = (a: number[]): number[] => a.slice(1).map((x, i) => (x + a[i]) / 2);
    under(q, west, [0.24, ...m(wx.slice(0, 4)), 10.0, MA + 0.24, ...m(wx.slice(4, 8)), MB - 0.24, MB + 0.36, ...m(wx.slice(8)), LW - 0.3]);
    for (const x of wx) glazing(q, x, depth(west, x), 0.55, 2.72, 1.16, '#a9b0ab'); for (const x of wx) stamp(q, 'st5 shop', x, 0, depth(west, x), (t) => { t.box(M.trim, -0.78, 0.78, 2.74, 2.96, 0, 0.1); t.box(M.trim, -0.13, 0.13, 2.74, 3.3, 0, 0.13); }); bluePlate(q, 0.42, 2.72, 0.09, 'Bartensteingasse', '', 0.8);
  },
};
/** heights were read from a photograph whose scale differs a little from the survey: every height times k */
export const scaled = (h: ReturnType<typeof house>, k: number): ReturnType<typeof house> => {
  const f = <X>(r: X, n = ''): X => (typeof r === 'number' ? (['y', 'lo', 'hi', 'top'].includes(n) ? +(r * k).toFixed(3) : r) : Array.isArray(r) ? r.map((v) => f(v, n)) : r && typeof r === 'object' ? Object.fromEntries(Object.entries(r).map(([i, v]) => [i, f(v, i)])) : r) as X;
  return { plan: f(h.plan), pieces: Object.fromEntries(Object.entries(h.pieces).map(([n, d]) => [n, (p: Part, a: Parameters<typeof d>[1]) => { const t = new Part(); d(t, a); t.pos = t.pos.map((v, i) => (i % 3 === 1 ? v * k : v)); p.add(t, 0, 0, 0); }])) };
};
export const s5 = scaled(house(S, 'S5', { id: 'context-1160', photos: ['commons:Stadiongasse 03.JPG'], top: 24.2, wall: M.wall, trim: M.trim, sash: M.sash, foot: M.foot, sides: [north, corner, west], members, storeys }), 1.043);

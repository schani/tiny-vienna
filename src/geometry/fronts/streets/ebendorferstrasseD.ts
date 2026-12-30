import { Part } from '../../heroes/iconicKit';
import { leaf, mask, rosette } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontMember } from '../plan';
import { curl } from './boersegasseF';
import { S } from './ebendorferstrasseA';
import type { Hole } from './herrengassePieces';
import { bluePlate } from './hohenstaufengassePieces';
import { at, consoles, fan, house, passageDoor, run, shelf, type Band, type Side, type Storey } from './rathausKit';
import { carve } from './ringKit';
import { scrolls } from './ringPieces';
import { bayWalls, deck, leafCap, round, type Dress } from './textilKit';

/** Ebendorferstraße 3: narrow grey white house, thick round courses below, big masks between the windows, gables with leaves; in the middle a bay of two storeys on scrolls over the portal, an open loggia with columns on top of it. */
const M = { wall: '#cfcdc8', trim: '#d2d0cb', low: '#c0beb8', rough: '#bcb9b2', join: '#7f7d77', foot: '#a5a29b', shade: '#aeaba5', sash: 'sash#d6d4ce', wood: 'sash#2e211b', iron: 'iron#2b2c2e' };
const L = 23.79, XL = run(1.58, 8.82, 4), XR = run(15.3, 22.42, 4), X = [...XL, ...XR], BAY = 12.05, ALL = [...XL, BAY, ...XR];
const D2: Dress = { h: 0.52, lo: 8.95, hi: 10.9, f: [0.14, 0.07], fz: 0, top: 11.72, out: 0.36, eave: 1.16, key: 'head' };
const D3: Dress = { h: 0.54, lo: 13.4, hi: 15.6, f: [0.14, 0.07], con: 0.42, fz: 0.2, top: 16.4, out: 0.4, rise: 0.8, field: M.shade, eave: 1.2, stand: 0.78 };
const D4: Dress = { h: 0.52, lo: 18.0, hi: 19.76, f: [0.16, 0.07], con: 0.26, fz: 0, top: 20.5, out: 0.34, eave: 1.02, stand: 0.72 };

/** thick courses like cushions, rounded at their ends too: `gaps` are the openings [from, to, sill, top] */
export const cushions = (q: Part, m: string, a: number, b: number, y0: number, y1: number, n: number, gaps: number[][]): void => {
  const h = (y1 - y0) / n, k = h - 0.09; for (let i = 0; i < n; i++) {
    const y = y0 + i * h + 0.045; let u = a; for (const [g0, g1] of [...gaps.filter(([, , lo, hi]) => lo < y + k * 0.6 && hi > y + k * 0.4).sort((p, r) => p[0] - r[0]), [b, b]]) {
      if (g0 - u > 0.24) { const p = u === a ? u : u + 0.13, r = g0 === b ? b : g0 - 0.13; q.run([[p, -0.1], [p, 0], [r, 0], [r, -0.1]], [[0, y - 0.03], [0.09, y + 0.01], [0.13, y + 0.1], [0.13, y + k - 0.1], [0.09, y + k - 0.01], [0, y + k + 0.03]], m); } u = Math.max(u, g1);
    }
  }
};
/** carved field: scrolls to both sides of a shield */
const field = (t: Part, x: number, y: number, half: number, h: number, z: number): void => { const m = M.trim; for (const s of [-1, 1]) scrolls(t, m, x + (s < 0 ? -half : h * 0.3), x + (s < 0 ? -h * 0.3 : half), y, h * 0.8, z); t.ball(m, [x, y, z], [h * 0.24, h * 0.36, 0.08], 8); t.detail(0.08, () => { for (const s of [-1, 1]) leaf(t, m, [x, y - h * 0.3], [x + s * h * 0.42, y + h * 0.3], h * 0.24, z, 0.07, s * h * 0.2, true); }); };
const rows = (q: Part): void => {
  const m = M.trim;
  for (const x of X) stamp(q, 'ebend 3 axis', x, 0, 0, (t) => {
    // carved field and wedges below, field with tendrils, stones cut to pyramids, field of the third row, bowed hood on top
    t.box(m, -0.72, 0.72, 4.12, 4.62, 0, 0.06); field(t, 0, 4.37, 0.68, 0.44, 0.06); fan(t, m, 0, 6.6, 7.14, 0.16);
    t.box(m, -0.72, 0.72, 8.1, 8.74, 0, 0.05); field(t, 0, 8.42, 0.68, 0.5, 0.05); for (const s of [-1, 1]) t.prism(m, [[s * 1.06 - 0.24, 8.16], [s * 1.06 + 0.24, 8.16], [s * 1.06 + 0.24, 8.68], [s * 1.06 - 0.24, 8.68]], 0, 0.1);
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) t.box(m, s * 0.76 - (i % 2 ? 0.1 : 0.15), s * 0.76 + (i % 2 ? 0.1 : 0.15), 8.97 + i * 0.39, 9.31 + i * 0.39, 0, i % 2 ? 0.08 : 0.14);
    t.box(m, -0.62, 0.62, 12.82, 13.22, 0, 0.05); field(t, 0, 13.02, 0.6, 0.32, 0.05); for (const s of [-1, 1]) t.prism(m, [[s * 0.78 - 0.1, 14.3], [s * 0.78 + 0.1, 14.3], [s * 0.78, 14.54]], 0, 0.14);
    for (const s of [-1, 1]) t.box(m, s * 0.5 - 0.1, s * 0.5 + 0.1, 21.86, 23.2, 0, 0.06); t.arc(m, 0, 22.62, 0.7, 0.88, 0, 0.09, Math.PI * 0.27, Math.PI * 0.73, 7); t.arc(m, 0, 22.5, 1.0, 1.12, 0, 0.24, Math.PI * 0.27, Math.PI * 0.73, 7);
  });
  // big masks in scrolls between the windows of the first storey, urns between the gables, shields between the windows above
  const gaps = [...XL.slice(0, -1).map((x) => x + 1.2), XL[3] + 1.12, XR[0] - 1.12, ...XR.slice(0, -1).map((x) => x + 1.19)];
  for (const x of gaps) stamp(q, 'ebend 3 gap', x, 0, 0, (t) => {
    mask(t, m, 0, 6.6, 0.16, 0.8); t.detail(0.08, () => { for (const s of [-1, 1] as const) { curl(t, s * 0.28, 6.86, 0.18, 0.2, s, 0.08, 1.4, m); leaf(t, m, [s * 0.1, 6.3], [s * 0.34, 6.6], 0.26, 0.12, 0.12, s * 0.1, true); } leaf(t, m, [0, 6.34], [0, 5.7], 0.34, 0.12, 0.14, 0, true); }); t.box(m, -0.3, 0.3, 6.98, 7.16, 0, 0.26);
  });
  for (const x of [...XL.slice(0, -1).map((v) => v + 1.2), ...XR.slice(0, -1).map((v) => v + 1.19)]) stamp(q, 'ebend 3 shield', x, 0, 0, (t) => {
    t.curve(() => t.lathe(m, [[0.12, 16.98], [0.06, 17.08], [0.14, 17.26], [0.15, 17.36], [0.04, 17.44]], 0, 0.14, 8)); t.box(m, -0.16, 0.16, 16.86, 16.98, 0, 0.28);
    t.detail(0.07, () => { for (const [a, b, c, d] of [[-0.36, 0.36, 18.18, 18.22], [-0.36, -0.32, 18.22, 19.7], [0.32, 0.36, 18.22, 19.7], [-0.36, 0.36, 19.7, 19.75]]) t.box(m, a, b, c, d, 0, 0.04); t.ball(m, [0, 19.2, 0.02], [0.24, 0.32, 0.1], 10); t.arc(m, 0, 19.2, 0.27, 0.34, 0, 0.08, 0, Math.PI * 2, 14); for (const s of [-1, 1] as const) { curl(t, s * 0.2, 19.44, 0.05, 0.12, s, 0.05, 1.2, m); leaf(t, m, [s * 0.06, 19.1], [s * 0.2, 18.8], 0.16, 0.03, 0.06, 0, true); } });
    t.ball(m, [0, 21.36, 0.08], [0.2, 0.24, 0.14], 8); t.detail(0.09, () => { for (const s of [-1, 1] as const) curl(t, s * 0.2, 21.42, 0.1, 0.13, s, 0.07, 1.2, m); });
  });
  // ring pattern of the frieze, brackets and heads of lions under the eaves
  q.detail(0.07, () => { const n = Math.round(L / 0.42); for (let i = 0; i < n; i++) q.arc(m, ((i + 0.5) * L) / n, 12.5, 0.08, 0.15, 0, 0.05, 0, Math.PI * 2, 8); });
  const n = 21; for (let i = 0; i <= n; i++) { const x = 0.3 + (i * (L - 0.6)) / n; if (i % 2) stamp(q, 'ebend 3 lion', x, 0, 0, (t) => { t.box(m, -0.13, 0.13, 24.66, 25.0, 0, 0.4); mask(t, m, 0, 24.5, 0.16, 0.36); }); else consoles(q, m, [x], { y: [24.3, 25.0], d: 0.62, w: 0.24 }); }
};
/** bay: two storeys on the plan of three sides, loggia with columns, balcony with iron on top */
const bay = (q: Part): void => {
  const m = M.trim, d = 1.1, W: Array<[number, number]> = [[BAY - 1.86, 0], [BAY - 1.16, d], [BAY + 1.16, d], [BAY + 1.86, 0]], o = (k: number): Array<[number, number]> => W.map(([x, z]) => [BAY + (x - BAY) * k, z ? z + (k - 1) * 1.4 : 0]);
  bayWalls(q, W, { y0: 7.7, y1: 12.2, wall: M.rough, trim: m, holes: (i, l) => [{ x: l / 2, w: i === 1 ? 1.1 : 0.5, lo: 8.95, hi: i === 1 ? 10.9 : 10.4, as: 'sash', m: M.sash, ring: 0.1, cols: i === 1 ? 2 : 1, rows: 1 }] }); bayWalls(q, W, { y0: 12.2, y1: 17.8, wall: M.wall, trim: m, holes: (i, l) => [{ x: l / 2, w: i === 1 ? 1.14 : 0.52, lo: 13.4, hi: 15.6, as: 'sash', m: M.sash, ring: 0.12, cols: i === 1 ? 2 : 1, rows: 1 }] });
  for (const [a, b, e, teeth] of [[7.36, 7.96, 0.24, true], [8.74, 8.92, 0.12], [11.6, 11.76, 0.14], [12.0, 12.24, 0.2], [13.24, 13.4, 0.12], [16.3, 16.5, 0.18], [17.66, 17.94, 0.24]] as Array<[number, number, number, boolean?]>) round(q, m, W, a, b, e, teeth);
  deck(q, M.shade, o(1.04), 7.37, false, 0.7); deck(q, m, W, 17.93, true);
  W.slice(0, -1).forEach((p, i) => q.on(p, W[i + 1], (t, l) => {
    const c = l / 2, w = i === 1 ? 0.55 : 0.25; for (const s of [-1, 1]) for (let k = 0; k < 5; k++) t.box(m, c + s * (w + 0.22) - (k % 2 ? 0.08 : 0.13), c + s * (w + 0.22) + (k % 2 ? 0.08 : 0.13), 8.97 + k * 0.39, 9.31 + k * 0.39, 0, k % 2 ? 0.08 : 0.14);
    field(t, c, 8.34, l * 0.4, 0.46, 0.02); t.detail(0.07, () => { const n = Math.round(l / 0.42); for (let k = 0; k < n; k++) t.arc(m, ((k + 0.5) * l) / n, 12.68, 0.08, 0.15, 0, 0.05, 0, Math.PI * 2, 8); });
    if (i === 1) { t.run([[c - 1.1, 0], [c + 1.1, 0]], [[0, 11.34], [0.2, 11.42], [0.32, 11.56], [0.34, 11.66], [0, 11.72]], m); mask(t, m, c, 11.14, 0.1, 0.34); consoles(t, m, [c - 0.86, c + 0.86], { y: [15.8, 16.26], d: 0.3, w: 0.18 }); const y = 16.5; t.prism(M.shade, [[c - 1.1, y], [c + 1.1, y], [c, y + 0.76]], 0, 0.1); for (const s of [-1, 1]) { const g: Array<[number, number]> = [[c, y + 0.72], [c, y + 0.9], [c + s * 1.24, y + 0.12], [c + s * 1.24, y - 0.04]]; t.prism(m, s > 0 ? g.reverse() : g, 0, 0.42); } carve(t, m, c, y + 0.28, 0.5, 0.34, 0.1, true); }
    else { t.arc(m, c, 11.0, 0.24, 0.34, 0, 0.1, 0, Math.PI * 2, 14); t.arc(M.shade, c, 11.0, 0, 0.24, 0, 0.01, 0, Math.PI * 2, 12); t.limb(m, [c, 10.82, 0.06], [c, 10.96, 0.08], 0.12, 0.06, 6); t.ball(m, [c, 11.06, 0.09], [0.06, 0.08, 0.07], 7); }
  }));
  // loggia: parapet with iron, four columns, arches between them, balcony above
  const P = W.map(([x, z], i): [number, number] => [x + (i === 0 ? 0.16 : i === 3 ? -0.16 : i === 1 ? 0.12 : -0.12), z ? z - 0.14 : 0.14]);
  for (const [x, z] of P) stamp(q, 'ebend 3 column', x, 0, z, (t) => { t.box(m, -0.17, 0.17, 17.94, 18.66, -0.17, 0.17); t.curve(() => t.lathe(m, [[0.17, 18.66], [0.17, 18.74], [0.13, 18.82], [0.11, 20.0]], 0, 0, 12)); t.lathe(m, [[0.12, 19.98], [0.15, 20.08], [0.13, 20.12], [0.22, 20.34]], 0, 0, 10); t.box(m, -0.22, 0.22, 20.34, 20.44, -0.22, 0.22); t.detail(0.08, () => { for (let k = 0; k < 4; k++) { const g = (k * Math.PI) / 2 + 0.4; leaf(t, m, [Math.sin(g) * 0.12, 20.04], [Math.sin(g) * 0.2, 20.3], 0.14, Math.cos(g) * 0.14, 0.05, 0, true); } }); });
  W.slice(0, -1).forEach((p, i) => q.on(p, W[i + 1], (t, l) => {
    const r = l / 2 - 0.22, y = 20.42; const e = i === 1 ? 0.66 : r, k = 12, A = Array.from({ length: k + 1 }, (_, j): [number, number] => [l / 2 - r * Math.cos((j * Math.PI) / k), y + e * Math.sin((j * Math.PI) / k)]);
    t.box(m, 0, l, y + e, 21.5, -0.26, -0.02); for (let j = 0; j < k; j++) t.prism(m, [A[j], A[j + 1], [A[j + 1][0], y + e + 0.001], [A[j][0], y + e + 0.001]], -0.26, -0.02); for (const [c, d] of [[0, l / 2 - r], [l / 2 + r, l]]) t.box(m, c, d, y, y + e, -0.26, -0.02);
    t.box(m, 0, l, 18.5, 18.62, -0.24, -0.02); const iron = (y0: number, y1: number): void => { t.box(M.iron, 0.16, l - 0.16, y1 - 0.03, y1, -0.14, -0.11); t.box(M.iron, 0.16, l - 0.16, y0, y0 + 0.03, -0.14, -0.11); t.detail(0.04, () => { const n = Math.max(1, Math.round((l - 0.3) / 0.36)); for (let k = 0; k < n; k++) for (const s of [-1, 1] as const) curl(t, 0.16 + ((k + 0.5) * (l - 0.32)) / n + s * 0.08, (y0 + y1) / 2, -0.12, (y1 - y0) * 0.24, s, 0.02, 1.4, M.iron); }); }; iron(18.02, 18.48); iron(22.0, 22.5);
    for (const x of [0.12, l - 0.12]) t.box(m, x - 0.14, x + 0.14, 21.86, 22.62, -0.28, 0); t.box(m, 0, l, 22.5, 22.62, -0.26, 0.02);
  }));
  round(q, m, W, 21.44, 21.88, 0.26); deck(q, m, W, 21.88, true); deck(q, M.shade, W, 21.3, false, 0.6);
};
/** portal: strips with bosses, carved lintel, two halves of a segment, window between the scrolls that carry the bay */
const portal = (q: Part): void => {
  const m = M.trim, x = BAY, w = 1.36, hi = 3.3; at(q, 0.14, (t) => { t.wall(m, x - 1.72, x + 1.72, -1.6, 3.7, [{ x, w, lo: -1.6, hi, arch: true }], 0, 0.2); passageDoor(t, { x, w, hi: hi + 0.02, z: 0, back: -0.7, wall: m, wood: M.wood, lo: -0.2 }); for (const s of [-1, 1]) { const c = x + s * 1.2; t.box(m, c - 0.3, c + 0.3, 0.5, 3.0, 0, 0.09); t.detail(0.07, () => { for (let i = 0; i < 12; i++) t.box(m, c - 0.2, c + 0.2, 0.62 + i * 0.19, 0.74 + i * 0.19, 0.09, 0.13); }); leafCap(t, m, c, 3.4, 0.5, 0.12); consoles(t, m, [c], { y: [3.3, 3.96], d: 0.5, w: 0.3 }); } });
  q.box(m, x - 1.5, x + 1.5, 3.6, 4.2, 0, 0.32); field(q, x, 3.9, 1.2, 0.5, 0.32); q.run([[x - 1.74, 0], [x - 1.74, 0.62], [x + 1.74, 0.62], [x + 1.74, 0]], [[-0.2, 4.1], [-0.06, 4.18], [0, 4.3], [0.12, 4.38], [0.14, 4.5], [-0.4, 4.54]], m); deck(q, m, [[x - 1.8, 0], [x - 1.8, 0.7], [x + 1.8, 0.7], [x + 1.8, 0]], 4.53, true);
  for (const s of [-1, 1] as const) { const c = x + s * 1.14, a = s > 0 ? 0.0 : Math.PI * 0.42, b = s > 0 ? Math.PI * 0.58 : Math.PI; q.arc(m, c, 4.52, 0.52, 0.68, 0, 0.6, a, b, 9); q.arc(m, c, 4.52, 0, 0.52, 0, 0.3, a, b, 9); q.arc(m, c - s * 0.22, 5.02, 0, 0.15, 0, 0.56, 0, Math.PI * 2, 10); q.detail(0.08, () => { curl(q, c + s * 0.08, 4.8, 0.31, 0.24, s, 0.08, 1.6, m); rosette(q, m, c - s * 0.12, 4.72, 0.31, 0.12); }); consoles(q, m, [x + s * 0.98], { y: [5.7, 7.38], d: 0.98, w: 0.36, foot: 0.3 }); }
  for (const s of [-1, 1]) q.box(m, x + s * 0.6 - 0.12, x + s * 0.6 + 0.12, 4.54, 6.8, 0, 0.09); q.box(m, x - 0.72, x + 0.72, 6.64, 6.84, 0, 0.12); fan(q, m, x, 6.62, 7.12, 0.2);
  bluePlate(q, x + 1.2, 2.2, 0.28, 'Ebendorferstr.', '3', 0.4);
};
const ROUGH: Band = { h: 0.36, d: 0.06, gap: 0.04, m: M.rough, dark: M.join, len: 1.1, y: [8.95, 11.4], free: 0.3 };
const first = (x: number): Hole => ({ x, w: 1.02, lo: 4.7, hi: 6.6, as: 'sash', m: M.sash, ring: 0.03 });
const N: Side = {
  edges: [18], L, xs: ALL, rows: { ...Object.fromEntries([1, 2].map((k) => [k, { own: { 4: { win: null, dress: null } } }])), 3: { own: { 4: { dress: null, win: { w: 1.2, lo: 17.96, hi: 20.2 } } } }, 4: { own: { 4: { win: null } } } },
  base: [{ a: 0, b: L, top: 7.2, wall: '#a9a6a0', trim: M.trim, course: 0, split: 3.8, foot: [0.5, 0.12, M.foot], holes: [...X.map(first), { x: BAY, w: 0.94, lo: 4.7, hi: 6.6, as: 'sash', m: M.sash, ring: 0 }, { x: BAY, w: 3.3, lo: -1.6, hi: 3.6, as: 'none', open: true, ring: 0 }, ...XL.map((x, i): Hole => ({ x, w: 1.16, lo: i === 2 ? -0.1 : 0.4, hi: 3.36, as: i === 2 ? 'glazed' : 'shop', m: 'sash#8a8780', ring: 0, kind: 'generic', unit: [0.4, 10] })), ...XR.flatMap((x, i): Hole[] => [{ x, w: 1.1, lo: 2.4, hi: 3.36, as: 'sash', m: M.sash, ring: 0, bars: true }, i === 2 ? { x, w: 1.1, lo: -0.1, hi: 2.0, as: 'glazed', m: M.sash, ring: 0, kind: 'generic2', unit: [19, 21] } : { x, w: 1.1, lo: 0.76, hi: 2.0, as: 'sash', m: M.sash, ring: 0, bars: true }])] }],
  more: (q) => {
    rows(q); const low = [...XL.map((x) => [x - 0.58, x + 0.58, -0.1, 3.36]), ...XR.flatMap((x, i) => [[x - 0.55, x + 0.55, 2.36, 3.36], [x - 0.55, x + 0.55, i === 2 ? -0.1 : 0.62, 2.0]]), [BAY - 1.7, BAY + 1.7, -1, 4]];
    cushions(q, M.low, 0, L, 0.5, 3.44, 6, low); cushions(q, M.low, 0, L, 4.16, 7.16, 6, [...X.map((x) => [x - (0.72), x + 0.72, 4.1, 4.64]), ...X.map((x) => [x - 0.52, x + 0.52, 4.7, 7.2]), [BAY - 1.3, BAY + 1.3, 4, 7.4]]);
    for (const [a, b] of [[0, BAY - 1.74], [BAY + 1.74, L]]) { q.box(M.trim, a, b, 3.44, 4.1, 0, 0.12); q.run([[a, 0], [b, 0]], [[0.1, 4.0], [0.18, 4.04], [0.2, 4.1], [0, 4.12]], M.trim); } for (const x of XR) shelf(q, M.trim, [x], 0.62, 2.36, { h: 0.12, con: 0, d: 0.16 }); bay(q); portal(q); },
};
const storeys: Storey[] = [
  { y: [7.2, 12.0], w: 1.04, lo: 8.95, hi: 10.9, dress: D2, wall: M.rough, band: ROUGH }, { y: [12.0, 17.7], w: 1.08, lo: 13.4, hi: 15.6, dress: D3, face: 'joints', course: 0.72, len: 2.4 },
  { y: [17.7, 21.5], w: 1.04, lo: 18.0, hi: 19.76, dress: D4 }, { y: [21.5, 25.6], w: 0.8, lo: 21.92, hi: 23.3, arch: false },
];
const free = (y: [number, number], d: number, teeth = false): FrontMember => ({ is: 'belt', y, d, teeth });
const members: FrontMember[] = [free([7.18, 7.96], 0.32, true), free([8.72, 8.94], 0.14), free([12.0, 12.24], 0.2), free([12.74, 12.82], 0.08), free([13.22, 13.4], 0.14), free([17.66, 17.92], 0.22), free([21.44, 21.74], 0.2), { is: 'cornice', y: [25.0, 25.6], d: 0.84, under: 'none' }];
export const e3 = house(S, 'N3', { id: 'context-1257', photos: ['commons:Ebendorferstraße 02.JPG'], up: 0.3, top: 25.6, wall: M.wall, trim: M.trim, rough: M.low, sash: M.sash, foot: M.foot, members, storeys, sides: [N] });

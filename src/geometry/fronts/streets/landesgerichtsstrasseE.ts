import type { Pt2 } from '../../../types';
import type { Part } from '../../heroes/iconicKit';
import { scroll } from '../../heroes/palaceKit';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { letters, type Hole } from './herrengassePieces';
import { bluePlate } from './hohenstaufengassePieces';
import { at, consoles, house, type Side, type Storey } from './rathausKit';
import { scaled } from './stadiongasseA';
import { bayWalls, deck, round } from './textilKit';

/**
 * Landesgerichtsstraße 16 and Grillparzerstraße 14 (Wilhelm Stiassny, 1881), the house of an insurance: white, two storeys in stripes, smooth
 * walls over them, a corner that stands out and carries a bay, round windows in pairs under the eaves. After one photograph laid flat on both streets.
 */
type V2 = [number, number];
const M = { wall: '#d2d1cc', trim: '#d6d5d0', joint: '#a5a39c', sheet: '#777973', foot: '#b3b1a9', sash: 'sash#d9dad6', frame: 'metal#b4b8b6', louvre: '#a2a5a1', gold: '#9f8b60', plate: '#b8aa8a', black: '#2a2d31', glass: '#4b565f', tin: '#85898a' } as const;
const LW = 35.23, LB = 6.51, LS = 16.34, TOP = 24.6, OUT = 0.15, RIS = 28.8;
const W = Array.from({ length: 10 }, (_, i) => +(27.43 - (9 - i) * 2.839).toFixed(3)), R = 32.2, B = 3.2, S = Array.from({ length: 5 }, (_, i) => +(1.42 + i * 3.14).toFixed(3)), GATE = S[4], IN = W[6];
const H1: V2 = [7.12, 9.5], H2: V2 = [11.7, 14.48], H3: V2 = [16.53, 19.0], H4: V2 = [21.08, 22.8];

// the line of the walls as one path, seen from the narrow face at the corner: west wall, its corner part, narrow face, bay side, step, south wall
const turn = (d: number): ((x: number, z: number) => V2) => { const c = Math.cos((d * Math.PI) / 180), s = Math.sin((d * Math.PI) / 180); return (x, z) => [x * c - z * s, x * s + z * c]; };
const w = turn(40.797), b = turn(-47.151), s = turn(-47.246), add = (p: V2, q: V2): V2 => [p[0] + q[0], p[1] + q[1]], CUT = 1.082;
const onW = (x: number, z = 0): V2 => w(x - LW, z), onB = (x: number, z = 0): V2 => add([CUT, 0], b(x, z)), south = add(onB(LB), turn(-136.53)(0.296, 0)), onS = (x: number, z = 0): V2 => add(south, s(x, z));
const NODES: V2[] = [onW(0), onW(RIS), onW(RIS, OUT), [-0.2296, 0], [CUT, 0], onB(LB), onS(0), onS(LS)];
const AT = NODES.reduce<number[]>((r, p, i) => [...r, i ? r[i - 1] + Math.hypot(p[0] - NODES[i - 1][0], p[1] - NODES[i - 1][1]) : 0], []), END = AT[7];
const sW = (x: number): number => (x < RIS ? x : x + OUT), sB = (x: number): number => AT[4] + x, sS = (x: number): number => AT[6] + x;
const piece = (a: number, e: number): V2[] => { const p = (v: number): V2 => { let i = 0; while (i < 6 && v > AT[i + 1]) i++; const k = (v - AT[i]) / (AT[i + 1] - AT[i]); return [NODES[i][0] + (NODES[i + 1][0] - NODES[i][0]) * k, NODES[i][1] + (NODES[i + 1][1] - NODES[i][1]) * k]; }; return [p(a), ...NODES.filter((_, i) => AT[i] > a + 0.02 && AT[i] < e - 0.02), p(e)]; };
/** stripe of plaster round the whole house, left out at the openings */
const stripe = (q: Part, y0: number, y1: number, stops: readonly V2[], d = 0.07, gap = 0.05): void => { let x = 0; for (const [c, h] of [...stops, [END + 9, 9] as V2]) { const e = Math.min(END, c - h); if (e - x > 0.06) q.run(piece(x, e), [[0, y0 + 0.006], [d * 0.7, y0 + gap * 0.5], [d, y0 + gap * 0.9], [d, y1 - gap * 0.4], [d * 0.7, y1 - gap * 0.15], [0, y1]], M.wall); x = c + h; } };
const line = (q: Part, p: V2[], sheet?: number, stops: V2[] = []): void => { let x = 0; for (const [c, h] of [...stops, [END + 9, 9] as V2]) { const l = piece(x, Math.min(END, c - h)), e = p[p.length - 1]; q.run(l, p, M.trim); if (sheet) q.run(l, [e, [e[0] + 0.012, e[1] + 0.02], [0, sheet]], M.sheet); x = c + h; } };

const corner: Side = {
  edges: [1], L: CUT, xs: [CUT / 2], turn: [0.2296, 0], rows: { 1: null, 2: null, 3: null, 4: null }, base: [{ a: 0, b: CUT, top: 5.9, wall: M.joint, trim: M.trim, course: 0, foot: [0.02, 0.05, M.foot], holes: [] }],
  more: (q) => {
    // openings along the path: middle, half the width
    const low: V2[] = [...W.slice(0, 6).map((x): V2 => [sW(x), 0.57]), [sW(IN), 0.8], ...W.slice(7).map((x): V2 => [sW(x), 0.85]), [sW(R), 1.02], [sB(B), 0.9], ...S.map((x): V2 => [sS(x), 0.65])];
    const ys = [-0.3, 0.5, 1.05, 1.6, 2.16, 2.72, 3.27, 3.81, 4.35, 4.87];
    for (let i = 0; i < 9; i++) { const mid = (ys[i] + ys[i + 1]) / 2; stripe(q, ys[i], ys[i + 1], low.filter((_, k) => k > 5 || mid > 2.72 || (mid > 0.5 && mid < 1.1))); }
    stripe(q, 4.87, 5.42, []); stripe(q, 5.42, 5.92, []);
    const one: V2[] = [...W.map((x): V2 => [sW(x), 0.73]), [sW(R), 0.73], [sB(B), 0.73], ...S.map((x): V2 => [sS(x), 0.73])], y1 = [6.25, 7.05, 7.55, 8.05, 8.55, 9.05, 9.62, 10.05];
    for (let i = 0; i < 7; i++) stripe(q, y1[i], y1[i + 1], i === 0 ? one.slice(-1) : i === 6 ? [] : one);
    // stripes on the corners of the smooth storeys
    const quoin: V2[] = [[sW(RIS), sW(RIS) + 0.95], [AT[3] - 0.95, AT[4] + 0.95], [AT[5] - 0.95, AT[5] - 0.02]];
    for (const [u, v, n] of [[11.62, 20.4, 17], [20.98, 22.96, 4]]) for (let i = 0; i < n; i++) for (const [a, e] of quoin) q.run(piece(a + 0.02, e), [[0, u + (i * (v - u)) / n + 0.005], [0.04, u + (i * (v - u)) / n + 0.035], [0.04, u + ((i + 1) * (v - u)) / n - 0.012], [0, u + ((i + 1) * (v - u)) / n]], M.wall);
    line(q, [[0, 5.86], [0.09, 5.9], [0.1, 5.95], [0.24, 5.99], [0.26, 6.08], [0.3, 6.14]], 6.3); line(q, [[0, 9.98], [0.08, 10.02], [0.1, 10.2], [0.27, 10.28], [0.29, 10.42], [0.36, 10.5], [0.38, 10.62]], 10.82); line(q, [[0, 11.36], [0.06, 11.4], [0.12, 11.49], [0.13, 11.55]], 11.63);
    line(q, [[0, 20.4], [0.05, 20.43], [0.07, 20.58], [0.17, 20.65], [0.19, 20.76], [0.22, 20.82]], 20.95); line(q, [[0, 22.98], [0.05, 23.0], [0.08, 23.1], [0.08, 23.14], [0, 23.17]]); line(q, [[0, 23.42], [0.05, 23.44], [0.05, 23.62], [0.12, 23.66], [0.13, 23.74], [0, 23.78]]);
    // eaves on brackets, a row of beads under them
    line(q, [[0, 24.1], [0.12, 24.13], [0.14, 24.18], [0.9, 24.2], [0.92, 24.33], [0.98, 24.37], [1.05, 24.48], [1.08, 24.52], [1.08, TOP]], 24.7);
    for (const [i, l] of [0, 2, 3, 4, 6].map((k): V2 => [k, AT[k + 1] - AT[k]])) q.on(NODES[i], NODES[i + 1], (t) => { const e = i === 4 || i === 2 ? 0.2 : 0.35, n = Math.max(1, Math.round((l - 2 * e) / 1.12)); consoles(t, M.trim, Array.from({ length: n + 1 }, (_, k) => e + (k * (l - 2 * e)) / n), { y: [23.76, 24.2], d: 0.74, w: 0.26, bare: true }); t.detail(0.06, () => t.dentils(M.trim, 0.03, l - 0.03, 23.5, 23.61, 0.04, 0.12, 0.14, 0.08)); });
    // glazed strip in the foot of the roof
    const slope = (x: number, r: number, up: number): [number, number, number] => { const p = onS(x, -r); return [p[0], 24.7 + r * 0.627 + up, p[1]]; };
    for (let i = 0; i < 14; i++) { const x = -5.6 + i * 1.55, g = (a: number, e: number, r0: number, r1: number, m: string, up: number): void => q.quad(m, slope(a, r0, up), slope(e, r0, up), slope(e, r1, up), slope(a, r1, up)); g(x, x + 1.46, 0.35, 1.95, M.frame, 0.1); g(x + 0.07, x + 1.39, 0.43, 1.12, M.glass, 0.115); g(x + 0.07, x + 1.39, 1.18, 1.87, M.glass, 0.115); q.quad(M.frame, slope(x, 0.35, 0), slope(x + 1.46, 0.35, 0), slope(x + 1.46, 0.35, 0.1), slope(x, 0.35, 0.1)); }
    // storey of grey sheet set back on the roof, thin pipes over it
    const up = [onW(9, -6.3), onW(29.945, -6.3), onS(14.6, -6.2)]; q.run(up, [[0, 27.6], [0, 29.72], [0.07, 29.74], [0.07, 29.82], [-1.1, 29.86], [-1.1, 28.6]], M.tin); q.detail(0.05, () => { for (let x = -0.6; x < 14.4; x += 0.62) q.on(onS(x, -6.21), onS(x + 0.05, -6.21), (t, l) => t.box(M.tin, 0, l, 28.2, 29.72, 0, 0.05)); });
    for (const [x, h] of [[0.4, 0.8], [0.9, 0.7], [4.6, 1.1], [11.2, 0.9]]) { const p = onS(x, -6.7); q.limb(M.frame, [p[0], 29.7, p[1]], [p[0], 29.8 + h, p[1]], 0.09, 0.09, 8); q.limb(M.sheet, [p[0], 29.8 + h, p[1]], [p[0], 29.92 + h, p[1]], 0.14, 0.12, 8); }
  },
};

/** straight hood: half its width, lower edge */
const hood = (t: Part, h: number, y: number, d = 0.28): void => { const o: V2[] = [[-h, 0], [-h, 0.05], [h, 0.05], [h, 0]]; t.run(o, [[-0.04, y], [0, y + 0.03], [0.02, y + 0.1], [d - 0.09, y + 0.16], [d - 0.07, y + 0.25], [d - 0.05, y + 0.29]], M.trim); t.run(o, [[d - 0.05, y + 0.29], [d - 0.04, y + 0.31], [-0.05, y + 0.38]], M.sheet); };
const shelf = (t: Part, h: number, y: number): void => { const o: V2[] = [[-h, 0], [-h, 0.04], [h, 0.04], [h, 0]]; t.run(o, [[-0.04, y - 0.2], [0.02, y - 0.17], [0.05, y - 0.1], [0.12, y - 0.07], [0.13, y - 0.02]], M.trim); t.run(o, [[0.13, y - 0.02], [0.135, y], [-0.05, y + 0.03]], M.sheet); };
/** moulded frame of a square or round window */
const frame = (t: Part, x: number, r: number, [lo, hi]: V2, f: number, arch = false): void => {
  const m = M.trim, top = arch ? hi - r : hi;
  for (const [a, e, d] of [[r, r + f * 0.55, 0.035], [r + f * 0.55, r + f, 0.07]]) { for (const k of [-1, 1]) t.box(m, x + (k < 0 ? -e : a), x + (k < 0 ? -a : e), lo, top, 0, d); if (arch) t.arc(m, x, top, a, e, 0, d, 0, Math.PI, 14); else t.box(m, x - e, x + e, hi + a - r, hi + e - r, 0, d); }
};
/** the windows of the storeys at one axis; pairs in the corner part */
const dress = (q: Part, x: number, z: number, two: boolean, skip = false): void => stamp(q, `lg16 dress ${two}${skip}`, x, 0, z, (t) => {
  frame(t, 0, 0.56, H1, 0.15); for (const k of [-0.4, 0.4]) frame(t, k, 0.225, H4, 0.11, true); t.box(M.trim, -0.24, 0.24, H4[1] - 0.28, H4[1] - 0.2, 0, 0.085);
  if (skip) return; const e = two ? 1.02 : 0.55;
  if (two) for (const k of [-0.65, 0.65]) { frame(t, k, 0.37, H2, 0.15, true); frame(t, k, 0.37, H3, 0.12); } else { frame(t, 0, 0.56, H2, 0.2, true); frame(t, 0, 0.55, H3, 0.16); }
  for (const k of two ? [-0.65, 0.65] : [0]) t.prism(M.trim, [[k - 0.07, H2[1] - 0.02], [k + 0.07, H2[1] - 0.02], [k + 0.12, 14.72], [k - 0.12, 14.72]], 0, 0.12);
  hood(t, e + 0.62, 14.68); hood(t, e + 0.38, 19.2, 0.25); shelf(t, e + 0.34, H3[0]);
});
/** opening of a shop or door deep in the wall: glass and a grating of sheet under it */
const niche = (q: Part, x: number, l: number, o: { door?: boolean; seed: number; z?: number }): void => at(q, o.z ?? 0, (t) => {
  const h = l / 2, hi = 4.83, d = 0.55, m = M.wall, sill = o.door ? 0 : 0.86; for (const k of [-1, 1]) { const p: [number, number, number][] = [[k * h, -0.6, k < 0 ? 0.03 : -d], [k * h, -0.6, k < 0 ? -d : 0.03], [k * h, hi, k < 0 ? -d : 0.03], [k * h, hi, k < 0 ? 0.03 : -d]]; t.quad(m, p[0], p[1], p[2], p[3]); }
  t.quad(m, [-h, hi, -d], [h, hi, -d], [h, hi, 0.03], [-h, hi, 0.03], 0.7); t.quad(M.foot, [-h, 0.03, 0.02], [h, 0.03, 0.02], [h, 0.03, -d], [-h, 0.03, -d]); t.box(M.foot, -h, h, -0.6, 0.03, -d, 0.02);
  if (!o.door) { t.box(M.louvre, -h, h, 0, sill, -d - 0.05, -d + 0.03); t.detail(0.04, () => { for (let i = 0; i < 9; i++) t.box(M.frame, -h + 0.03, h - 0.03, 0.06 + i * 0.088, 0.1 + i * 0.088, -d + 0.03, -d + 0.05); }); }
  t.shop('bank', -h, h, sill, hi, -d, { frame: M.frame, door: !!o.door, unit: [-h, h], seed: o.seed, arch: 0 }); t.box(M.frame, -h, h, 2.06, 2.13, -d, -d + 0.06);
}, x);
const TEXT = 'ÖSTERREICHISCHE BEAMTENVERSICHERUNG', step = (c: string): number => (c === 'I' ? 0.36 : c === ' ' ? 0.62 : 0.53);
/** the gilt letters over the ground floor, spaced over the length and stopping at the step */
const name = (q: Part, x0: number, x1: number, place: (x: number) => [number, number] | null): void => { const all = [...TEXT].reduce((n, c) => n + step(c), 0), k = (x1 - x0) / all; let u = x0; for (const c of TEXT) { const p = place(u + (step(c) * k) / 2); u += step(c) * k; if (p && c !== ' ') letters(q, M.gold, c, p[0], 5.7, 0.3, p[1], 0.36, 0.02, true); } };

const west: Side = {
  edges: [0], L: LW, xs: [...W, R], out: [[RIS, LW, OUT]], turn: [0, -0.1738],
  rows: { 2: { own: { 10: { win: { w: 2.04, parts: 2, post: 0.56, arch: true } } } }, 3: { own: { 10: { win: { w: 2.04, parts: 2, post: 0.56 } } } } },
  base: [
    { a: 0, b: RIS, top: 5.9, wall: M.joint, trim: M.trim, course: 0, foot: [0.02, 0.05, M.foot], holes: [...W.slice(0, 6).flatMap((x): Hole[] => [{ x, w: 1.14, lo: 0.5, hi: 1.05, as: 'sash', m: M.sash, ring: 0, rows: 1 }, { x, w: 1.14, lo: 2.72, hi: 4.87, as: 'sash', m: M.sash, ring: 0 }]), { x: IN, w: 1.6, lo: -0.6, hi: 4.83, as: 'none', open: true }, ...W.slice(7).map((x): Hole => ({ x, w: 1.7, lo: -0.6, hi: 4.83, as: 'none', open: true }))] },
    { a: RIS, b: LW, z: OUT, top: 5.9, wall: M.joint, trim: M.trim, course: 0, foot: [0.02, 0.05, M.foot], holes: [{ x: R, w: 2.04, lo: -0.6, hi: 4.83, as: 'none', open: true }] },
  ],
  more: (q) => {
    for (const x of W) dress(q, x, 0, false); dress(q, R, OUT, true); niche(q, IN, 1.6, { door: true, seed: 3 }); W.slice(7).forEach((x, i) => niche(q, x, 1.7, { door: i === 1, seed: 5 + i })); niche(q, R, 2.04, { seed: 9, z: OUT });
    name(q, 16.9, 34.75, (x) => (x > RIS ? [Math.max(x, RIS + 0.2), OUT + 0.072] : [Math.min(x, RIS - 0.2), 0.072]));
    // black panes with the name of the shop between cellar and ground floor
    for (const [a, e] of [[0.72, 3.6], [3.7, 6.75], [6.85, 9.9], [10.0, 12.85], [12.95, 15.9]]) { q.box(M.black, a, e, 1.68, 2.18, 0.05, 0.13); for (const u of [a + 0.12, e - 0.12]) q.box(M.frame, u - 0.02, u + 0.02, 1.9, 1.94, 0.13, 0.145); } letters(q, '#d6d8d6', 'Thomas Wiesmayr', 11.42, 1.93, 0.24, 0.132, 2.3, 0.008);
    bluePlate(q, 18.08, 2.98, 0.08, 'Landesgerichtsstraße', '16', 0.4); bluePlate(q, 34.35, 2.98, OUT + 0.08, 'Landesgerichtsstraße', '16', 0.4);
  },
};
const bay = (q: Part): void => at(q, 0, (t) => {
  const m = M.trim, h = 1.6, d = 0.98, pts: Pt2[] = [[-h, 0], [-h, d], [h, d], [h, 0]];
  // hollow underside between two scrolls
  const o: V2[] = [[0.05, 9.72], [0.12, 9.96], [0.3, 10.2], [0.58, 10.36], [d, 10.42]]; t.curve(() => { for (let i = 0; i < 4; i++) t.quad(m, [-h, o[i][1], o[i][0]], [h, o[i][1], o[i][0]], [h, o[i + 1][1], o[i + 1][0]], [-h, o[i + 1][1], o[i + 1][0]], 0.8); }); for (let i = 0; i < 4; i++) { const [[z0, y0], [z1, y1]] = [o[i], o[i + 1]]; t.tri(m, [h, 10.42, 0], [h, y1, z1], [h, y0, z0]); t.tri(m, [-h, 10.42, 0], [-h, y0, z0], [-h, y1, z1]); }
  for (const k of [-1, 1]) scroll(t, m, k * 1.36, 8.8, 10.3, 0.05, 0.82, 0.32);
  round(t, m, pts, 10.42, 10.9, 0.14); t.box(m, -h, h, 10.8, 11.45, 0, d);
  bayWalls(t, pts, { y0: 11.4, y1: 15.4, wall: M.wall, trim: m, holes: (i, l) => (i === 1 ? [-0.63, 0.63].map((k): Hole => ({ x: l / 2 + k, w: 0.8, lo: 11.7, hi: 14.48, arch: true, as: 'sash', m: M.sash, ring: 0.12, out: 0.06 })) : []) }); round(t, m, pts, 11.36, 11.6, 0.13);
  round(t, m, pts, 14.95, 15.52, 0.3); t.run(pts, [[0.3, 15.52], [0.31, 15.54], [0, 15.68]], M.sheet);
  bayWalls(t, pts, { y0: 15.4, y1: 20.1, wall: M.wall, trim: m, holes: (i, l) => (i === 1 ? [-0.63, 0.63].map((k): Hole => ({ x: l / 2 + k, w: 0.78, lo: 16.62, hi: 18.86, as: 'sash', m: M.sash, ring: 0.1, out: 0.05 })) : []) });
  t.run(pts, [[0, 16.4], [0.05, 16.43], [0.09, 16.54], [0, 16.6]], m); const post = (u: Part, l: number, xs: number[]): void => { for (const x of xs) if (l > 0.5) { u.box(m, x - 0.14, x + 0.14, 16.6, 19.1, 0, 0.09); u.box(m, x - 0.18, x + 0.18, 19.1, 19.17, 0, 0.13); u.box(m, x - 0.21, x + 0.21, 19.17, 19.25, 0, 0.17); } };
  for (let i = 0; i < 3; i++) t.on(pts[i], pts[i + 1], (u, l) => { post(u, l, i === 1 ? [0.2, l - 0.2] : [i ? 0.16 : l - 0.16]); if (i !== 1) { u.box(m, 0.2, l - 0.36, 16.75, 18.8, 0, 0.03); u.box(M.wall, 0.27, l - 0.43, 16.84, 18.71, 0.03, 0.045); } });
  round(t, m, pts, 19.4, 19.96, 0.3); t.on(pts[1], pts[2], (u, l) => u.detail(0.07, () => { for (let k = 0; k < 9; k++) u.box(m, 0.2 + (k * (l - 0.4)) / 8 - 0.06, 0.2 + (k * (l - 0.4)) / 8 + 0.06, 19.86, 19.98, 0.3, 0.34); })); t.run(pts, [[0.3, 19.96], [0.31, 19.98], [0, 20.12]], M.sheet);
  // closed parapet, its corners higher
  t.run(pts, [[-0.02, 20.05], [-0.02, 20.82], [0.03, 20.84], [0.03, 20.9], [-0.24, 20.92], [-0.24, 20.4]], m); for (const k of [-1, 1]) t.box(m, k * (h - 0.24) - 0.25, k * (h - 0.24) + 0.25, 20.05, 21.02, d - 0.47, d + 0.03); deck(t, M.sheet, pts, 20.45, true);
}, B);
const bend: Side = {
  edges: [2], L: LB, xs: [B], rows: { 2: null, 3: null }, base: [{ a: 0, b: LB, top: 5.9, wall: M.joint, trim: M.trim, course: 0, foot: [0.02, 0.05, M.foot], holes: [{ x: B, w: 1.8, lo: -0.6, hi: 4.83, as: 'none', open: true }] }],
  more: (q) => { dress(q, B, 0, false, true); bay(q); niche(q, B, 1.8, { seed: 11 }); name(q, 0.35, LB + 12.1, (x) => (x < LB + 0.12 ? [Math.min(x, LB - 0.2), 0.072] : null)); bluePlate(q, 0.72, 2.98, 0.08, 'Grillparzerstraße', '14', 0.4); },
};
const right: Side = {
  edges: [4], L: LS, xs: S, rows: { 1: { own: { 4: { win: { lo: 6.5 } } } } }, base: [{ a: 0, b: LS, top: 5.9, wall: M.joint, trim: M.trim, course: 0, foot: [0.02, 0.05, M.foot], holes: S.map((x): Hole => ({ x, w: 1.3, lo: -0.6, hi: 4.83, as: 'none', open: true })) }],
  more: (q) => {
    for (const x of S) dress(q, x, 0, false); S.forEach((x, i) => niche(q, x, 1.3, { seed: 13 + i, door: i === 4 })); name(q, 0.35 - LB, 12.1, (x) => (x > 0.12 ? [Math.max(0.24, x), 0.072] : null));
    // lit box over the door, a pane before the balcony on it
    at(q, 0, (t) => { t.box(M.plate, -0.95, 0.95, 5.02, 6.3, 0.05, 1.22); t.box(M.trim, -1.0, 1.0, 6.3, 6.42, 0, 1.24); t.box(M.plate, -1.05, 1.05, 4.98, 7.02, 1.24, 1.3); letters(t, '#8a7c5e', 'ÖBV', 0, 5.5, 0.36, 1.302, 1.0, 0.006); for (const k of [-1, 1]) { t.box('#7d8180', k * 0.98 - 0.015, k * 0.98 + 0.015, 7.3, 7.33, 0, 1.24); for (let i = 0; i < 9; i++) t.box('#7d8180', k * 0.98 - 0.008, k * 0.98 + 0.008, 6.42, 7.3, 0.08 + i * 0.14, 0.096 + i * 0.14); } t.box('#7d8180', -0.98, 0.98, 7.3, 7.33, 1.21, 1.24); }, GATE);
    q.box(M.plate, 15.15, 15.72, 1.72, 2.0, 0.06, 0.09); letters(q, '#3d4a6a', 'ÖBV', 15.43, 1.86, 0.13, 0.092, 0.4, 0.004); bluePlate(q, 12.85, 2.98, 0.08, 'Grillparzerstraße', '14', 0.4);
  },
};
const storeys: Storey[] = [{ y: [5.9, 10.05], w: 1.12, lo: H1[0], hi: H1[1], wall: M.joint }, { y: [10.05, 15.2], w: 1.12, lo: H2[0], hi: H2[1], arch: true }, { y: [15.2, 20.45], w: 1.1, lo: H3[0], hi: H3[1] }, { y: [20.45, TOP], w: 1.25, lo: H4[0], hi: H4[1], arch: true, parts: 2, post: 0.35 }];
export const l16 = scaled(house('landesgericht', 'L16', { id: 'context-1271', photos: ['commons:Grillparzerstraße 12.JPG'], top: TOP, wall: M.wall, trim: M.trim, sash: M.sash, foot: M.foot, sides: [west, corner, bend, right], storeys, members: [] }), 1.04);

import type { Mat, Part } from '../../heroes/iconicKit';
import { stucco } from './krugerPieces';
import { rails } from './kaerntnerPieces';
import { veil } from './opernPieces';
import { blocks, corbels, field, OAK, steps } from './ringPieces';
import { hoodOn, jamb, relief } from './schillerPieces';
import { bracket, roundBay, turned } from './schillerRow';
import { slimPil } from './towerPieces';
import { plainRow } from './krugerPieces';
import { eaves, even, house, pipe, type Side } from './viertelKit';
import type { Hole } from './herrengassePieces';

/** Babenbergerstraße 7, Nibelungengasse 15: white corner house with gables, arches in the top floor and a frieze of rings and shells, and its round tower with drum, dome and lantern. After photographs of Commons, see photos.md. */

const W: Mat = '#d9d6cb', S: Mat = '#dedbd1', R: Mat = '#d2cfc5', F: Mat = 'sash#5a3427', G: Mat = '#c3beb2', TOP = 25.7;
const V: Array<[number, number, number]> = [[6.5, 9.2, 1.1], [11.4, 13.95, 1.1], [16.05, 18.2, 1.06], [20.15, 22.3, 0.98]];
/** frieze under the eaves: a ring and a shell in turn */
const garland = (q: Part, round: boolean, c = 1, y = 23.78): void => { if (round) { q.arc(S, c, y, 0.2, 0.31, 0, 0.08, 0, Math.PI * 2, 9); q.arc(S, c, y, 0, 0.1, 0, 0.06, 0, Math.PI * 2, 6); } else { q.arc(S, c, y + 0.2, 0.34, 0.42, 0, 0.09, Math.PI, Math.PI * 2, 7); for (let i = 0; i < 5; i++) { const a = Math.PI * (1.1 + i * 0.2); q.limb(S, [c, y + 0.18, 0.03], [c + Math.cos(a) * 0.32, y + 0.2 + Math.sin(a) * 0.32, 0.04], 0.025, 0.05, 4); } } };
const crown = (q: Part, x0: number, x1: number): void => q.detail(0.1, () => { const n = Math.max(1, Math.round((x1 - x0) / 0.86)), u = (x1 - x0) / n; for (let k = 0; k < n; k++) garland(q, k % 2 === 1, x0 + (k + 0.5) * u); });
/** what stands round one window in all storeys */
const axis = (q: Part, x: number, wide: number): void => {
  for (const s of [-1, 1]) {
    const c = x + s * 0.83;
    q.box(S, c - 0.21, c + 0.21, 5.52, 6.34, 0, 0.14); slimPil(q, S, c, 0.3, 6.46, 9.5, false, 0.12);
    q.box(S, c - 0.21, c + 0.21, 10.44, 11.26, 0, 0.15); slimPil(q, S, c, 0.28, 11.38, 14.2, true, 0.13);
    // top floor: two strips on every pier, joined by their caps
    const e = x + s * (wide / 2 - 0.27); q.box(S, e - 0.17, e + 0.17, 20.15, 22.45, 0, 0.08); q.box(S, e - 0.21, e + 0.21, 22.45, 22.72, 0, 0.12, true); const i = x + s * 0.7; q.box(S, i - 0.12, i + 0.12, 20.15, 21.76, 0, 0.07); q.box(S, i - 0.15, i + 0.15, 21.7, 21.84, 0, 0.11, true);
  }
  rails(q, S, x - 0.6, x + 0.6, 5.52, 0.82, 0.03, 0.27, 0.16); q.box(S, x - 1.08, x + 1.08, 6.34, 6.46, 0, 0.2, true);
  steps(q, S, x - 1.06, x + 1.06, 9.5, [[0.16, 0.15], [0.1, 0.24], [0.1, 0.34]]);
  rails(q, S, x - 0.6, x + 0.6, 10.44, 0.82, 0.03, 0.27, 0.16); q.box(S, x - 1.08, x + 1.08, 11.26, 11.38, 0, 0.2, true); q.box(S, x - 1.0, x + 1.0, 14.2, 14.62, 0, 0.14); hoodOn(q, S, W, x, 14.62, 1.24, 'g', { out: 0.38, rise: 0.56, drop: 0 });
  jamb(q, S, x, 0.53, 16.05, 18.2, 0.17, 0.08); for (const s of [-1, 1]) bracket(q, S, x + s * 0.82, 18.0, 18.66, 0, 0.3, 0.16); q.box(S, x - 0.7, x + 0.7, 18.36, 18.62, 0, 0.09); steps(q, S, x - 1.02, x + 1.02, 18.66, [[0.1, 0.3], [0.1, 0.4]]);
  q.arc(S, x, 21.81, 0.49, 0.66, 0, 0.1, 0, Math.PI, 10); q.box(S, x - 0.1, x + 0.1, 22.26, 22.62, 0, 0.17, true);
};
const dress = (q: Part, L: number, xs: number[], seed: number): void => {
  const u = xs[1] - xs[0]; for (const x of xs) axis(q, x, u);
  veil(q, xs, V, seed); crown(q, 0.05, L - 0.05); corbels(q, S, 0, L, 24.5, 25.1, 0.66, 0.68, 0.24); blocks(q, S, 0, L, 24.3, 24.44, 0.12, 0.24); blocks(q, S, 0, L, 4.98, 5.12, 0.16, 0.24); blocks(q, S, 0, L, 10.02, 10.14, 0.14, 0.22);
};
const XB = even(1.45, 17.76, 7), XN = even(1.38, 31.24, 12);
const low = (x: number): Hole => ({ x, w: 1.36, lo: 0.95, hi: 3.95, arch: true, as: 'sash', m: F, ring: 0.2, wedge: 0.34, out: 0.09, cols: 2, rows: 3, sill: true });
/** house door in an arch between two pilasters with a ledge over it */
const gate = (q: Part, x: number): void => { for (const s of [-1, 1]) { q.box(S, x + s * 1.12 - 0.24, x + s * 1.12 + 0.24, -0.6, 0.5, 0, 0.26, true); slimPil(q, S, x + s * 1.12, 0.36, 0.5, 4.3, true, 0.18); } steps(q, S, x - 1.45, x + 1.45, 4.3, [[0.24, 0.22], [0.1, 0.32], [0.12, 0.44]]); stucco(q, S, x, 4.12, 0.6); };
/** glass attic behind the eaves on the side of Babenbergerstraße: a dark frame with green panes that lean back */
const attic = (q: Part, L: number): void => {
  const D: Mat = 'metal#1f2827', P: Mat = 'metal#2c625d', y0 = 26.0, y1 = 30.4, z0 = -0.95, z1 = -4.0, a0 = 3.6, a1 = 5.7, b0 = L - 0.25, b1 = L - 1.4, back = -9.5;
  const at = (u: number, v: number, o = 0): [number, number, number] => [(a0 + (a1 - a0) * v) * (1 - u) + (b0 + (b1 - b0) * v) * u, y0 + (y1 - y0) * v + o, z0 + (z1 - z0) * v + o * 0.7];
  q.quad(D, at(0, 0), at(1, 0), at(1, 1), at(0, 1)); q.quad(D, at(0, 1), at(1, 1), [b1, y1, back], [a1, y1, back]); q.quad(D, [b1, y1, back], [b1, 25.6, back], [a1, 25.6, back], [a1, y1, back]);
  q.quad(D, [a0, y0, back], at(0, 0), at(0, 1), [a1, y1, back]); q.quad(D, at(1, 0), [b0, y0, back], [b1, y1, back], at(1, 1));
  for (const [v0, v1, n] of [[0.04, 0.34, 9], [0.4, 0.95, 6]] as const) for (let k = 0; k < n; k++) { const w = k % 3 === 1 ? 0.012 : 0.007; q.quad(k % 4 === 2 ? 'metal#3a7a72' : P, at((k + w * n) / n, v0, 0.03), at((k + 1 - w * n) / n, v0, 0.03), at((k + 1 - w * n) / n, v1, 0.03), at((k + w * n) / n, v1, 0.03)); }
  // terrace beside the tower
  q.box(D, 1.6, a0, 25.6, 26.9, -4.2, -1.6); q.box('#33424a', 1.9, a0 - 0.2, 25.9, 26.7, -1.6, -1.57);
};
export const Nib15 = house({
  key: 'nib15', house: 'context-1368', photos: ['commons:Babenbergerstraße 7,9, Vienna.jpg', 'commons:SLO and MNE embassy in Vienna.jpg'], top: TOP, foot: 5.2, wall: W, trim: S, rough: R, base: W, sashes: F, ground: { course: 0.44, len: 40, deep: 0.05, from: 0.7, to: 4.7, foot: [0.7, 0.12, G] },
  sides: [
    { edges: [10], L: 19.41, x: XB, holes: XB.map((x, i): Hole => (i === 6 ? { x, w: 1.5, lo: -1, hi: 3.9, arch: true, as: 'door', m: 'sash#6b3325', light: 'glass', ring: 0.14, wedge: 0, deep: 0.45 } : low(x))), draw: (q, L) => { dress(q, L, XB, 3); gate(q, XB[6]); attic(q, L); pipe(q, L - 0.12, 23, 'metal#c9c6bd'); } },
    { edges: [23], L: 32.61, x: XN, rows: { 1: { face: 'rough', course: 0.3, len: 0.9, deep: 0.05 } }, holes: XN.map((x, i): Hole => (i === 2 ? { x, w: 1.6, lo: -1, hi: 3.95, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0.14, wedge: 0, deep: 0.45 } : low(x))), draw: (q, L) => { dress(q, L, XN, 5); gate(q, XN[2]); eaves(q, L, TOP, 0.92, 1.8, 0.03, 'metal#70767a'); pipe(q, 0.12, 23, 'metal#c9c6bd'); } },
  ] as Side[],
  rows: plainRow([[5.2, 10.1, 6.5, 9.2], [10.1, 15.6, 11.4, 13.95], [15.6, 19.7, 16.05, 18.2], [19.7, TOP, 20.15, 22.3]], { w: 1.1, frame: 0, sill: false, sash: [2, 2] }, [{ face: 'joints', course: 0.44, len: 40, deep: 0.012 }, { face: 'joints', course: 0.44, len: 40, deep: 0.012 }, { w: 1.06, face: 'joints', course: 0.42, len: 40, deep: 0.012, wall: '#d1cec5' }, { w: 0.98, arch: true }]),
  members: [{ is: 'cornice', y: [5.12, 5.52], d: 0.34, under: 'none' }, { is: 'cornice', y: [10.14, 10.44], d: 0.36, under: 'none' }, { is: 'belt', y: [15.6, 15.92], d: 0.24 }, { is: 'cornice', y: [19.68, 20.12], d: 0.28, under: 'none' }, { is: 'belt', y: [22.95, 23.12], d: 0.14 }, { is: 'cornice', y: [25.05, TOP], d: 0.95, under: 'none' }],
});

// ---------------------------------------------------------------- the tower: a full circle, three windows to the street, a balcony before the middle one

const A = (40 * Math.PI) / 180, SPAN = (65.6 * Math.PI) / 180, LT = 8.0, C = 4.0, Z = -1.8, RT = 4.38, SLATE: Mat = '#3b3d43', LEAD: Mat = 'metal#93a3ac';
const V2: Array<[number, number, boolean?]> = [[1.0, 3.7, true], [6.5, 9.0], [11.4, 13.95], [16.05, 18.2], [20.15, 22.3, true]];
export const Turm = house({
  key: 'nibturm', house: 'context-1366', photos: ['commons:Babenbergerstraße 7,9, Vienna.jpg'], top: TOP, foot: 5.2, clear: 29.2, wall: W, trim: S, rough: R, base: W, sashes: F, ground: { course: 0 },
  sides: [{ edges: [13, 14, 15, 0, 1, 2], L: LT, x: [], holes: [], draw: (q) => {
    const B = roundBay(q, { c: C, r: RT, z: Z, open: SPAN, wall: W, trim: S, sash: F, y0: -0.6, y1: TOP, floors: V2, at: [[0, 1.32], [-A, 1.32], [A, 1.32]], shell: 0.01 }), e2 = 0.66 / RT;
    // smooth blocks up to the main floor, open where the windows are
    const free = [[-SPAN, -A - e2], [-A + e2, -e2], [e2, A - e2], [A + e2, SPAN]] as const; for (const [y0, y1, d] of [[0.7, 4.7, 0.05], [5.6, 9.9, 0.045]]) { const n = Math.round((y1 - y0) / 0.44), u = (y1 - y0) / n; for (let k = 0; k < n; k++) for (const [a, b] of free) B.rim(y0 + k * u, y0 + (k + 1) * u - 0.05, d, R, a, b); }
    B.rim(-0.6, 0.7, 0.12, G); for (const [a, b, d] of [[5.12, 5.3, 0.2], [5.3, 5.52, 0.34], [10.14, 10.28, 0.24], [10.28, 10.44, 0.36], [15.62, 15.9, 0.1], [19.68, 19.9, 0.18], [19.9, 20.12, 0.3], [22.95, 23.12, 0.14], [25.05, 25.3, 0.5], [25.3, TOP, 0.95]]) B.rim(a, b, d);
    for (const a of [-A, 0, A]) B.face(a, (g) => { const x = 1; jamb(g, S, x, 0.54, 6.5, 9.0, 0.16, 0.09); g.box(S, x - 0.75, x + 0.75, 6.34, 6.48, 0, 0.2, true); if (a) rails(g, S, x - 0.6, x + 0.6, 10.46, 0.8, 0.06, 0.27, 0.16); g.box(S, x - 0.78, x + 0.78, 11.26, 11.38, 0, 0.18, true); jamb(g, S, x, 0.54, 11.4, 13.95, 0.16, 0.09); g.arc(S, x, 14.4, 0.62, 0.74, 0, 0.16, 0, Math.PI, 10); for (let i = 0; i < 7; i++) { const t = (Math.PI * (i + 0.5)) / 7; g.limb(S, [x, 14.42, 0.05], [x + Math.cos(t) * 0.6, 14.42 + Math.sin(t) * 0.6, 0.07], 0.03, 0.09, 4); } g.box(S, x - 0.8, x + 0.8, 14.26, 14.4, 0, 0.2, true); jamb(g, S, x, 0.54, 16.05, 18.2, 0.16, 0.09); g.box(S, x - 0.84, x + 0.84, 18.42, 18.56, 0, 0.26, true); jamb(g, S, x, 0.55, 20.15, 21.7, 0.12, 0.07); g.arc(S, x, 21.76, 0.55, 0.7, 0, 0.12, 0, Math.PI, 10); }, 0.02);
    // giant pilasters through two storeys, panels with leaves in the top floor
    for (const a of [-1.5, -0.5, 0.5, 1.5]) { const b = a * A; B.face(b, (g) => { const o = 1; g.box(S, o - 0.34, o + 0.34, 10.44, 11.3, -0.05, 0.16); slimPil(g, S, o, 0.46, 11.3, 18.9, true, 0.13); relief(g, S, o, 0.62, 20.4, 22.7, 0.02); }); }
    for (let k = -6; k <= 6; k++) B.face((k / 6.4) * SPAN, (g) => garland(g, k % 2 !== 0)); 
    for (let k = -7; k <= 7; k++) B.face((k / 7.4) * SPAN, (g) => bracket(g, S, 1, 24.45, 25.1, -0.06, 0.66, 0.24));
    // balcony before the middle window
    const k = 0.42, r = RT + 1.0; turned(q, S, C, Z, -k, k, 14, [[RT - 0.05, 9.7], [RT + 0.55, 9.98], [RT + 0.9, 10.08], [r, 10.12], [r, 10.24], [r + 0.08, 10.3], [r + 0.08, 10.46], [RT, 10.47]]); for (const a of [-0.27, 0.27]) B.face(a, (g) => bracket(g, S, 1, 8.9, 9.95, -0.05, 0.85, 0.36));
    turned(q, S, C, Z, -k, k, 14, [[r - 0.22, 10.46], [r, 10.46], [r, 10.6], [r - 0.22, 10.6]]); turned(q, S, C, Z, -k, k, 14, [[r - 0.24, 11.2], [r + 0.03, 11.2], [r + 0.03, 11.36], [r - 0.24, 11.36], [r - 0.24, 11.2]]); for (let i = 0; i <= 18; i++) { const a = -k + (2 * k * i) / 18, X = C + Math.sin(a) * (r - 0.11), Y = Z + Math.cos(a) * (r - 0.11); if (i % 9 === 0) B.face(a, (g) => g.box(S, 0.86, 1.14, 10.46, 11.4, 0.72, 1.04, true)); else { q.limb(S, [X, 10.6, Y], [X, 10.88, Y], 0.045, 0.085, 6); q.limb(S, [X, 10.88, Y], [X, 11.2, Y], 0.085, 0.045, 6); } }
    for (const s of [-1, 1]) { const f = B.at(s * k, 0), b = B.at(s * k, 0.95); q.on(s < 0 ? f : b, s < 0 ? b : f, (p, l) => { p.box(S, 0, l, 10.46, 10.6, -0.16, 0, true); p.box(S, 0, l, 11.2, 11.36, -0.16, 0, true); for (let i = 0; i < 3; i++) p.box(S, ((i + 0.5) * l) / 3 - 0.05, ((i + 0.5) * l) / 3 + 0.05, 10.6, 11.2, -0.13, -0.03); }); }
    // drum: nine windows between strips, ledge, crest with knobs
    const P2 = Math.PI * 2, w = 1.0, h = Math.asin(w / 2 / RT), full = (y0: number, y1: number, e: number, m: Mat = S): void => turned(q, m, C, Z, 0, P2, 40, [[RT - 0.3, y0], [RT + e, y0], [RT + e, y1], [RT - 0.3, y1]]);
    for (let i = 0; i < 9; i++) { const a = i * A; turned(q, W, C, Z, a + h, a + A - h, 4, [[RT, TOP - 0.3], [RT, 29.0]]); B.face(a, (g) => { const v = { x: 1, w: 0.94, lo: 26.45, hi: 27.7 }; g.wall(W, 1 - w / 2, 1 + w / 2, TOP - 0.3, 29.0, [v], 0, 0.16); g.casement(v, -0.14, F, 2, 1); g.box(S, 0.42, 1.58, 26.3, 26.45, 0, 0.12, true); }); B.face(a + A / 2, (g) => { g.box(S, 0.62, 1.38, 25.7, 28.25, -0.06, 0.08); g.box(S, 0.86, 1.14, 28.9, 29.72, -0.2, 0.2, true); g.ball(S, [1, 29.86, 0], [0.17, 0.22, 0.17], 6); }); }
    full(25.7, 26.0, 0.16); full(28.25, 28.45, 0.16); full(28.45, 28.66, 0.34); full(28.66, 29.55, 0.03, W); full(29.4, 29.56, 0.14);
    turned(q, LEAD, C, Z, 0, P2, 40, [[RT + 0.02, 29.56], [3.7, 29.6]]); q.detail(0.08, () => { for (let i = 0; i < 54; i++) { const a = (i / 54) * P2, x = C + Math.sin(a) * 3.95, z = Z + Math.cos(a) * 3.95; q.limb(LEAD, [x, 29.56, z], [x, 29.92, z], 0.09, 0.03, 4); } });
    // dome of slate with ribs of lead, lantern, spire
    const dome = Array.from({ length: 11 }, (_, i): [number, number] => { const t = (i / 10) * 1.17; return [3.7 * Math.cos(t), 29.55 + 3.45 * Math.sin(t)]; }); turned(q, SLATE, C, Z, 0, P2, 36, dome);
    for (let i = 0; i < 9; i++) { const a = (i + 0.5) * A; for (let j = 0; j + 1 < dome.length; j++) { const u = (n: number): [number, number, number] => [C + Math.sin(a) * dome[n][0], dome[n][1], Z + Math.cos(a) * dome[n][0]]; q.limb(LEAD, u(j), u(j + 1), 0.11 - j * 0.004, 0.106 - j * 0.004, 5); } }
    const [rl, yl] = dome[10]; turned(q, LEAD, C, Z, 0, P2, 28, [[rl - 0.05, yl - 0.05], [rl + 0.22, yl], [rl + 0.22, yl + 0.14], [rl + 0.06, yl + 0.2], [rl + 0.06, yl + 0.34], [rl + 0.16, yl + 0.4], [rl + 0.16, yl + 0.5], [rl, yl + 0.56], [rl * 0.92, yl + 0.95], [rl * 0.72, yl + 1.3], [rl * 0.42, yl + 1.55], [0.16, yl + 1.68], [0.1, yl + 1.95]]); for (let i = 0; i < 12; i++) { const a = (i / 12) * P2; q.limb(LEAD, [C + Math.sin(a) * rl, yl + 0.56, Z + Math.cos(a) * rl], [C + Math.sin(a) * rl * 0.72, yl + 1.32, Z + Math.cos(a) * rl * 0.72], 0.035, 0.03, 4); }
    q.ball(LEAD, [C, yl + 2.05, Z], [0.2, 0.2, 0.2], 7); q.limb(LEAD, [C, yl + 2.1, Z], [C, yl + 2.9, Z], 0.08, 0.05, 6); q.ball(LEAD, [C, yl + 2.7, Z], [0.13, 0.1, 0.13], 6); q.limb(LEAD, [C, yl + 2.9, Z], [C, yl + 4.3, Z], 0.05, 0.012, 5);
  } }],
  rows: [{ y: [5.2, TOP], at: [] }], members: [],
});

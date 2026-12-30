import type { Mat, Part } from '../../heroes/iconicKit';
import { mask } from '../../heroes/ringOrnament';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { letters, type Hole } from './herrengassePieces';
import { plainRow } from './krugerPieces';
import { sprig, veil } from './opernPieces';
import { archway, blocks, corbels, field, railing, shell, steps } from './ringPieces';
import { flatBow, jamb } from './schillerPieces';
import { basket, ring, storey, turret, type Kind, type Storey, type Turret } from './schillerRow';
import { even, house, pipe } from './viertelKit';

/** Elisabethstraße 16 to 22, the sunny side between Robert-Stolz-Platz and Eschenbachgasse. After photographs of Commons, see photos.md. */

const VENT: Mat = 'metal#33363a';
/** openings of the cellar in the plinth: dark iron in a narrow frame */
const cellar = (q: Part, m: Mat, xs: number[], half: number, y0: number, y1: number, z: number): void => { for (const x of xs) { q.box(VENT, x - half, x + half, y0, y1, 0, z + 0.004); jamb(q, m, x, half, y0, y1, 0.09, z + 0.03); q.detail(0.05, () => { for (let y = y0 + 0.08; y < y1; y += 0.09) q.box('metal#1f2224', x - half, x + half, y, y + 0.03, z, z + 0.02); }); } };

// ---------------------------------------------------------------- no. 22, corner of Eschenbachgasse: grey, a round corner, gables and bows only at some of the axes, long corbels under the eaves

const W22: Mat = '#b7b4ac', S22: Mat = '#bab7af', B22: Mat = '#aeaba2', F22: Mat = 'sash#dfe1e0';
const X22a = even(1.6, 19.8, 7), X22b = even(1.62, 31.72, 11);
const st22 = (rich: (i: number) => boolean): Storey[] => [
  { lo: 5.36, hi: 7.55, half: 0.56, frame: [0.17, 0.08], plate: 0.05, hood: { y: 8.42, half: 1.12, at: (i): Kind => (rich(i) ? 'g' : 's'), out: 0.42, rise: 0.46, drop: 0.52, w: 0.17 } },
  { lo: 9.62, hi: 11.85, half: 0.56, frame: [0.17, 0.08], sill: [0.86, 0.2, true], plate: 0.05, hood: { y: 12.62, half: 1.1, at: (i): Kind => (rich(i) ? 'b' : 's'), out: 0.4, rise: 0.4, drop: 0.5, w: 0.16 } },
  { lo: 13.92, hi: 16.0, half: 0.55, frame: [0.16, 0.08], hood: { y: 16.68, half: 1.04, out: 0.36, drop: 0.42, w: 0.15 } },
  { lo: 18.1, hi: 20.15, half: 0.54, frame: [0.16, 0.08], plate: 0.04, hood: { y: 20.85, half: 0.98, out: 0.3, drop: 0 } },
];
const V22: Array<[number, number, number]> = [[5.36, 7.55, 1.12], [9.62, 11.85, 1.12], [13.92, 16.0, 1.1], [18.1, 20.15, 1.08]];
const dress22 = (q: Part, L: number, xs: number[], rich: (i: number) => boolean, seed: number, door = -1): void => {
  for (const s of st22(rich)) storey(q, S22, W22, xs, s); veil(q, xs, V22, seed);
  for (const x of xs) q.box(S22, x - 0.78, x + 0.78, 4.82, 5.3, 0, 0.05); corbels(q, S22, 0, L, 22.1, 23.12, 0.78, 1.02, 0.34); blocks(q, S22, 0, L, 22.86, 23.0, 0.2, 0.22);
  for (const [i, x] of xs.entries()) if (i !== door) { q.box(VENT, x - 0.5, x + 0.5, 0.0, 0.7, 0, 0.125); flatBow(q, B22, B22, x, 1.0, 0.72, { rise: 0.16, rim: 0.1, d: 0.16, key: 0 }); }
};
const low22 = (x: number): Hole => ({ x, w: 1.14, lo: 1.66, hi: 3.52, as: 'sash', m: F22, ring: 0.17, out: 0.07, cols: 2, rows: 3, sill: false });
export const El22 = house({
  key: 'elb22', house: 'r1802123', photos: ['commons:Elisabethstraße 20.JPG', 'commons:Elisabethstraße 19.JPG', 'commons:Elisabethstraße 02.JPG'], top: 23.9, foot: 4.5, wall: W22, trim: S22, rough: W22, base: B22, sashes: F22, ground: { course: 0.42, len: 1.5, deep: 0.07, from: 0, to: 4.2, foot: [0.1, 0.09, '#9f9c93'] },
  sides: [
    { edges: [12], L: 21.37, x: X22a, holes: X22a.map(low22), draw: (q, L) => { dress22(q, L, X22a, (i) => i === 0 || i === 6, 3); pipe(q, L - 0.12, 21.9, 'metal#9b9c98'); } },
    { edges: [11, 10, 9, 8, 7], L: 3.77, x: [], holes: [], draw: (q, L) => {
      const T = turret(q, L, { turn: 99.6, wall: W22, trim: S22, y0: -0.6, y1: 23.9, w: 1.62, sash: F22, wins: [{ lo: 1.66, hi: 3.52, w: 1.2 }, ...V22.map(([lo, hi]) => ({ lo, hi, w: 1.18 }))] });
      for (let k = 0; k < 10; k++) { const y = 0.03 + k * 0.42; const h = y < 0.8 ? 0.62 : 0.8; if ((y > 1.2 && y < 3.5) || y < 0.8) { for (const s of [-1, 1]) T.rim(y, y + 0.36, 0.07, B22, s < 0 ? -T.reach : h, s < 0 ? -h : T.reach); } else T.rim(y, y + 0.36, 0.07, B22); }
      ledges22(T); T.mid((g, x) => { jamb(g, B22, x, 0.6, 1.66, 3.52, 0.17, 0.08); for (const s of st22(() => true)) storey(g, S22, W22, [x], { ...s, half: s.half + 0.04, hood: undefined, plate: 0, sill: undefined }); });
      T.mid((g, x) => { for (const s of st22(() => true)) storey(g, S22, W22, [x], { ...s, frame: [0, 0], plate: 0.25, sill: s.sill && [s.sill[0], s.sill[1] + 0.2, true], hood: s.hood && { ...s.hood, out: (s.hood.out ?? 0) + 0.22 } }); }, 0.2); T.mid(q22);
      T.corbels(22.1, 23.12, 0.78, 1.02, 0.34); T.rim(23.12, 23.4, 0.5); T.rim(23.4, 23.9, 1.0);
    } },
    { edges: [6], L: 33.31, x: X22b, holes: X22b.map((x, i): Hole => (i === 5 ? { x, w: 1.95, lo: -1, hi: 3.85, arch: true, as: 'door', m: 'sash#5d4a39', light: 'glass', ring: 0.16, deep: 0.5 } : low22(x))), draw: (q, L) => {
      dress22(q, L, X22b, (i) => i === 0 || (i > 3 && i < 7) || i === 10, 5, 5); pipe(q, 0.12, 21.9, 'metal#9b9c98'); const x = X22b[5];
      for (const s of [-1, 1]) { q.box(B22, x + s * 1.42 - 0.2, x + s * 1.42 + 0.2, -0.5, 3.5, 0, 0.18, true); bracket(q, B22, x + s * 1.42, 3.5, 4.12, 0, 0.42, 0.3); } q.box(B22, x - 1.8, x + 1.8, 4.12, 4.3, 0, 0.5, true); mask(q, B22, x, 3.95, 0.16, 0.32); q.box('#9c988e', x - 1.0, x + 1.0, -0.5, 0.12, 0, 0.35, true); letters(q, '#2b3a63', '22', x + 1.85, 2.6, 0.2, 0.09, 0.26, 0.01, true);
    } },
  ],
  rows: plainRow([[4.5, 9.4, 5.36, 7.55], [9.4, 13.65, 9.62, 11.85], [13.65, 17.85, 13.92, 16.0], [17.85, 23.9, 18.1, 20.15]], { w: 1.12, frame: 0, sash: [2, 3], sill: false, face: 'plain' }, [{ face: 'joints', course: 0.45, len: 40, deep: 0.012 }, {}, { w: 1.1 }, { w: 1.08 }]),
  members: [{ is: 'belt', y: [1.46, 1.6], d: 0.14, line: [0, 2] }, { is: 'cornice', y: [4.22, 4.66], d: 0.36, under: 'none', line: [0, 2] }, { is: 'belt', y: [5.2, 5.34], d: 0.12, line: [0, 2] }, { is: 'belt', y: [9.4, 9.62], d: 0.2, line: [0, 2] }, { is: 'belt', y: [13.68, 13.9], d: 0.18, line: [0, 2] }, { is: 'belt', y: [17.88, 18.08], d: 0.17, line: [0, 2] }, { is: 'belt', y: [21.62, 21.76], d: 0.1, line: [0, 2] }, { is: 'cornice', y: [23.12, 23.9], d: 1.0, under: 'none', line: [0, 2] }],
});
function ledges22(T: Turret): void { for (const [a, b, d] of [[1.46, 1.6, 0.14], [4.22, 4.4, 0.24], [4.4, 4.66, 0.36], [5.2, 5.34, 0.12], [9.4, 9.62, 0.2], [13.68, 13.9, 0.18], [17.88, 18.08, 0.17], [21.62, 21.76, 0.1]]) T.rim(a, b, d); }
function q22(g: Part, x: number): void { g.box(VENT, x - 0.62, x + 0.62, 0, 0.7, 0, 0.04); flatBow(g, B22, B22, x, 1.24, 0.72, { rise: 0.16, rim: 0.1, d: 0.1, key: 0 }); }

// ---------------------------------------------------------------- no. 20: cream yellow, straight hoods on long scrolls with beads, iron baskets before the ground floor, a bowed balcony over the gate

const W20: Mat = '#d6cbad', S20: Mat = '#d8cfb5', B20: Mat = '#cfc3a3', F20: Mat = 'sash#dcdedd', X20 = even(1.85, 21.75, 7);
const st20: Storey[] = [
  { lo: 5.84, hi: 8.2, half: 0.6, frame: [0.16, 0.08], plate: 0.04, strips: [0.9, 0.17, 0.08, true], hood: { y: 9.0, half: 1.16, out: 0.46, drop: 0.72, w: 0.18 }, apron: [5.24, 5.68, 0.72] },
  { lo: 10.58, hi: 12.78, half: 0.57, frame: [0.17, 0.09], ears: 0.08, plate: 0.05, hood: { y: 13.4, half: 1.06, out: 0.4, drop: 0.3, w: 0.16 }, apron: [10.02, 10.38, 0.62] },
  { lo: 14.8, hi: 16.74, half: 0.56, frame: [0.17, 0.09], ears: 0.08, plate: 0.05, hood: { y: 17.4, half: 1.02, out: 0.34, drop: 0 }, apron: [14.26, 14.62, 0.62] },
];
export const El20 = house({
  key: 'elb20', house: 'w224982464', photos: ['commons:Elisabethstraße 19.JPG', 'commons:Elisabethstraße 18.JPG', 'commons:Elisabethstraße 02.JPG'], top: 20.1, foot: 4.72, wall: W20, trim: S20, rough: W20, base: B20, sashes: F20, ground: { course: 0.5, len: 1.7, deep: 0.05, from: 1.98, to: 4.5, foot: [1.7, 0.07, '#c9bd9e'] },
  sides: [{ edges: [12], L: 24.6, x: X20, holes: X20.map((x, i): Hole => (i === 4 ? { x, w: 2.05, lo: -1, hi: 4.0, arch: true, as: 'door', m: 'sash#8a6238', light: 'glass', ring: 0.2, deep: 0.55 } : { x, w: 1.18, lo: 2.12, hi: 4.05, as: 'sash', m: F20, ring: 0, cols: 2, rows: 3, sill: false })), draw: (q, L) => {
    const S = S20, x = X20[4]; for (const [k, s] of st20.entries()) storey(q, S, W20, X20.filter((_, i) => k > 0 || i !== 4), k === 1 ? { ...s, hood: { ...s.hood!, at: (i): Kind => (i === 4 ? 'g' : 's'), rise: 0.36 } } : s); veil(q, X20, [[5.84, 8.2, 1.2], [10.58, 12.78, 1.14], [14.8, 16.74, 1.12]], 4);
    for (const [y, h] of [[10.2, 0.4], [14.42, 0.36]]) for (const v of X20) for (const s of [-1, 1]) { q.box(S, v + s * 0.8 - 0.13, v + s * 0.8 + 0.13, y - h / 2 + 0.06, y + h / 2 + 0.02, 0, 0.1); q.detail(0.05, () => { for (const e of [-1, 0, 1]) q.box(S, v + s * 0.8 + e * 0.07 - 0.02, v + s * 0.8 + e * 0.07 + 0.02, y - h / 2 + 0.1, y + h / 2, 0.1, 0.12); q.arc(S, v + s * 0.8, y - h / 2 + 0.06, 0, 0.09, 0, 0.12, Math.PI, Math.PI * 2, 6); }); }
    // tall arched window over the gate, bow with leaves, strips with beads
    for (const s of [-1, 1]) { q.box(S, x + s * 0.76 - 0.12, x + s * 0.76 + 0.12, 5.84, 7.75, 0, 0.09); q.box(S, x + s * 1.04 - 0.13, x + s * 1.04 + 0.13, 5.84, 8.2, 0, 0.14); q.detail(0.06, () => { for (let y = 5.95; y < 8.1; y += 0.2) q.box(S, x + s * 1.04 - 0.05, x + s * 1.04 + 0.05, y, y + 0.13, 0.14, 0.17); }); bracket(q, S, x + s * 1.04, 8.2, 8.95, 0, 0.5, 0.24); }
    q.arc(S, x, 7.72, 0.64, 0.84, 0, 0.1, 0, Math.PI, 12); q.box(S, x - 1.42, x + 1.42, 8.95, 9.14, 0, 0.62, true); shell(q, S, x, 9.14, 1.42, 0.66, 0.62, 0.14); q.prism(W20, [[x + 1.4, 9.14], ...Array.from({ length: 9 }, (_, i): [number, number] => { const a = 1 - i / 4; return [x + a * 1.4, 9.15 + (1 - a * a) * 0.64]; })], 0, 0.1); sprig(q, S, x, 9.4, 1.5, 0.34, 0.1);
    // bowed balcony on two broad scrolls, oval shield between them
    for (const s of [-1, 1]) bracket(q, S, x + s * 1.18, 3.5, 4.72, 0, 1.0, 0.42); const bow = (e: number, h0: number, h1: number, half: number): void => { const n = 8, pt = (i: number): [number, number] => { const t = i / n; return [x - half + 2 * half * t, e + 0.2 * Math.sin(Math.PI * t)]; }; for (let i = 0; i < n; i++) { const [a, b] = [pt(i), pt(i + 1)]; q.on(a, b, (p, l) => p.box(S, 0, l, h0, h1, -0.3, 0, true)); } for (const s of [-1, 1]) q.box(S, x + s * half - 0.02, x + s * half + 0.02, h0, h1, 0, e, true); q.prism(S, [[x - half, h1 - 0.02], [x + half, h1 - 0.02], [x + half, h1], [x - half, h1]], 0, e); };
    bow(0.92, 4.72, 4.9, 1.5); bow(1.06, 4.9, 5.08, 1.62); q.prism(S, [[x - 1.5, 4.74], [x + 1.5, 4.74], [x + 1.5, 5.06], [x - 1.5, 5.06]], 0, 0.95); for (const s of [-1, 1]) { q.box(S, x + s * 1.4 - 0.15, x + s * 1.4 + 0.15, 5.08, 5.94, 0.7, 1.02, true); q.on(s < 0 ? [x - 1.42, 0] : [x + 1.42, 0.72], s < 0 ? [x - 1.42, 0.72] : [x + 1.42, 0], (p, l) => p.balustrade(S, 0, l, 5.08, 0.84, -0.12, 0.24, 0.2)); }
    { const n = 6, pt = (i: number): [number, number] => [x - 1.25 + (2.5 * i) / n, 0.98 + 0.2 * Math.sin((Math.PI * i) / n)]; for (let i = 0; i < n; i++) q.on(pt(i), pt(i + 1), (p, l) => p.balustrade(S, 0, l, 5.08, 0.84, -0.12, 0.21, 0.2)); }
    archway(q, S, x, 2.05, 4.0, { rim: 0.2, d: 0.14, key: 0.1 }); q.ball('metal#3a3632', [x, 4.28, 0.24], [0.2, 0.28, 0.08], 8); for (const s of [-1, 1]) q.box(S, x + s * 1.12 - 0.1, x + s * 1.12 + 0.1, -0.5, 2.98, 0, 0.14, true);
    for (const [i, v] of X20.entries()) if (i !== 4) { basket(q, v, 0.62, 2.12, 4.05); q.box('#a59c86', v - 0.5, v + 0.5, 2.14, 2.34, 0.06, 0.3); q.prism(B20, [[v - 0.16, 4.05], [v + 0.16, 4.05], [v + 0.2, 4.5], [v - 0.2, 4.5]], 0, 0.08); if (i % 2 === 1 || i === 6) cellar(q, B20, [v], 0.46, 0.35, 0.95, 0.07); }
    for (const s of [-1, 1]) q.box('metal#8d8f8e', x + s * 1.55 - 0.13, x + s * 1.55 + 0.13, 2.55, 2.8, 0, 0.3, true); letters(q, '#2b2b2b', '20', x + 1.5, 3.25, 0.18, 0.06, 0.25, 0.01, true); corbels(q, S, 0, L, 18.52, 19.05, 0.74, 0.66, 0.24); blocks(q, S, 0, L, 18.16, 18.4, 0.1, 0.17, 0.08); pipe(q, 0.12, 18.3, '#cfc5aa');
  } }],
  rows: plainRow([[4.72, 9.96, 5.84, 8.2], [9.96, 14.2, 10.58, 12.78], [14.2, 20.1, 14.8, 16.74]], { w: 1.2, frame: 0, sash: [2, 3], sill: false, face: 'plain', bays: { 4: { arch: true, w: 1.28, hi: 8.36 } } }, [{}, { w: 1.14, bays: {} }, { w: 1.12, bays: {} }]),
  members: [{ is: 'belt', y: [1.84, 1.98], d: 0.14 }, { is: 'cornice', y: [4.62, 5.1], d: 0.34, under: 'none' }, { is: 'belt', y: [5.72, 5.84], d: 0.12 }, { is: 'belt', y: [10.42, 10.58], d: 0.18 }, { is: 'belt', y: [14.64, 14.8], d: 0.17 }, { is: 'belt', y: [18.4, 18.52], d: 0.14 }, { is: 'cornice', y: [19.05, 20.1], d: 0.95, under: 'none' }],
});

// ---------------------------------------------------------------- no. 18, Palais Mayr: white between frames of light brown, gables over the second floor, leaves over the third, a gate between pilasters under a broken bow

const W18: Mat = '#dad5c8', S18: Mat = '#c6b9a2', B18: Mat = '#beb199', F18: Mat = 'sash#e2e2de', X18 = even(2.08, 22.66, 7);
const st18: Storey[] = [
  { lo: 6.05, hi: 8.78, half: 0.62, frame: [0.2, 0.1], plate: 0.06, strips: [0.98, 0.2, 0.09], hood: { y: 9.82, half: 1.34, out: 0.5, drop: 0.85, w: 0.2 } },
  { lo: 11.2, hi: 13.55, half: 0.6, frame: [0.24, 0.1], plate: 0.07, strips: [0.96, 0.16, 0.06], sill: [1.0, 0.18], hood: { y: 14.4, half: 1.24, kind: 'g', out: 0.42, rise: 0.5, drop: 0 }, apron: [10.4, 10.96, 0.9] },
];
export const El18 = house({
  key: 'elb18', house: 'w224982466', photos: ['commons:Elisabethstraße 18.JPG', 'commons:Elisabethstraße 02.JPG'], top: 21.1, foot: 5.0, wall: W18, trim: S18, rough: B18, base: B18, sashes: F18, ground: { course: 0.55, len: 1.75, deep: 0.05, from: 1.0, to: 4.5, foot: [0.98, 0.08, '#b0a48e'] },
  sides: [{ edges: [0], L: 24.7, x: X18, holes: X18.map((x, i): Hole => (i === 3 ? { x, w: 2.7, lo: -1, hi: 4.25, arch: true, as: 'door', m: 'sash#4a3222', light: 'wood', ring: 0, deep: 0.6 } : { x, w: 1.16, lo: 2.05, hi: 4.15, as: 'sash', m: F18, ring: 0, cols: 2, rows: 3, sill: false })), draw: (q, L) => {
    const S = S18, g = X18[3]; for (const s of st18) storey(q, S, S18, X18, s); veil(q, X18, [[6.05, 8.78, 1.24], [11.2, 13.55, 1.2], [15.85, 18.1, 1.1]], 6);
    for (const [i, x] of X18.entries()) {
      // plates between the frames of one axis, rings on the parapet, leaves over the top windows
      q.box(S, x - 0.9, x + 0.9, 5.3, 5.92, 0, 0.05); q.detail(0.08, () => { for (const s of [-1, 1]) for (const [y, v, z] of [[5.6, 0.55, 0.05], [10.68, 0.62, 0.0]]) q.arc(S, x + s * v, y, 0.05, 0.1, z, z + 0.04, 0, Math.PI * 2, 8); for (let k = -4; k <= 4; k++) { q.box(S, x + k * 0.09 - 0.022, x + k * 0.09 + 0.022, 10.55, 10.8, 0, 0.05); q.box(S, x + k * 0.09 - 0.022, x + k * 0.09 + 0.022, 5.5, 5.7, 0.05, 0.08); } });
      for (const s of [-1, 1]) { q.box(S, x + s * 0.68 - 0.13, x + s * 0.68 + 0.13, 15.85, 18.25, 0, 0.08); q.box(S, x + s * 0.84 - 0.05, x + s * 0.84 + 0.05, 15.85, 18.35, 0, 0.11); } flatBow(q, S, W18, x, 1.1, 18.1, { rise: 0.22, rim: 0.26, d: 0.1, key: 0.3 }); q.box(S, x - 0.86, x - 0.5, 18.08, 18.36, 0, 0.07); q.box(S, x + 0.5, x + 0.86, 18.08, 18.36, 0, 0.07); sprig(q, S, x, 18.62, 1.0, 0.4, 0.1); blocks(q, S, x - 0.85, x + 0.85, 9.66, 9.78, 0.16, 0.13, 0.07);
      if (i !== 3) { basket(q, x, 0.6, 2.05, 4.15, 'iron#25272a', 0.24); q.prism(B18, [[x - 0.18, 4.15], [x + 0.18, 4.15], [x + 0.24, 4.6], [x - 0.24, 4.6]], 0, 0.09); q.detail(0.08, () => q.arc(S, x, 4.72, 0.05, 0.1, 0, 0.04, 0, Math.PI * 2, 8)); if (i === 2 || i === 4 || i === 5) cellar(q, B18, [x], 0.52, 0.12, 0.88, 0.08); }
    }
    for (let k = 0; k < 6; k++) { const x = (X18[k] + X18[k + 1]) / 2; if (k !== 2 && k !== 3) { q.box(S, x - 0.62, x + 0.62, 4.58, 4.86, 0, 0.03); q.detail(0.08, () => { for (const s of [-1, 0, 1]) q.arc(S, x + s * 0.55, 4.72, 0.05, 0.1, 0.03, 0.07, 0, Math.PI * 2, 8); }); } }
    for (const s of [1, -1]) for (let k = 0; k < 19; k++) { const y = 5.32 + k * 0.53; if (Math.abs(y - 10.2) < 0.1 || y > 14.9) continue; const w = k % 2 ? 0.95 : 0.55, a = s > 0 ? 0 : L; q.box(S, Math.min(a, a + s * w), Math.max(a, a + s * w), y, y + 0.48, 0, 0.06, true); }
    // gate: arch with a shield, short pilasters over piers of blocks, two halves of a bow
    archway(q, S, g, 2.7, 4.25, { rim: 0.24, d: 0.16, head: false }); q.box(S, g - 0.32, g + 0.32, 4.3, 4.92, 0, 0.26, true); q.ball(S, [g, 4.62, 0.27], [0.2, 0.24, 0.1], 7); sprig(q, S, g, 4.98, 0.7, 0.2, 0.2);
    for (const s of [-1, 1]) { const c = g + s * 1.98; q.box(S, c - 0.42, c + 0.42, -0.5, 2.95, 0, 0.16, true); for (let k = 0; k < 6; k++) q.box(S, c - 0.46, c + 0.46, 0.1 + k * 0.48, 0.5 + k * 0.48, 0, 0.23, true); q.box(S, c - 0.5, c + 0.5, 2.95, 3.12, 0, 0.3, true); q.box(S, c - 0.33, c + 0.33, 3.12, 4.95, 0, 0.2); field(q, S, c - 0.28, c + 0.28, 3.25, 4.4, 0.25, 0.06); sprig(q, S, c, 3.8, 0.34, 0.8, 0.2); q.arc(S, c, 4.7, 0.05, 0.11, 0.2, 0.25, 0, Math.PI * 2, 8); q.box(S, c - 0.48, c + 0.48, 4.95, 5.12, 0, 0.42, true);
      const p: Array<[number, number]> = []; for (let i = 0; i <= 6; i++) { const a = i / 6; p.push([g + s * (2.52 - 1.62 * a), 5.3 + Math.sin(a * 1.35) * 0.62]); } for (let i = 6; i >= 0; i--) { const a = i / 6; p.push([g + s * (2.52 - 1.62 * a), 5.12 + Math.sin(a * 1.35) * 0.62]); } q.curve(() => q.prism(S, s > 0 ? p.reverse() : p, 0, 0.6)); }
    q.box(S, g - 2.5, g + 2.5, 5.0, 5.14, 0, 0.44, true); q.box('#a49a85', g - 1.35, g + 1.35, -0.5, 0.08, 0, 0.35, true); corbels(q, S, 0, L, 19.72, 20.3, 0.76, 0.7, 0.26); blocks(q, S, 0, L, 19.5, 19.66, 0.12, 0.16, 0.08); blocks(q, S, 0, L, 19.2, 19.5, 0.16, 0.7, 0.2); pipe(q, 0.1, 19.4, '#b9b3a6');
  } }],
  rows: plainRow([[5.0, 9.95, 6.05, 8.78], [9.95, 15.3, 11.2, 13.55], [15.3, 21.1, 15.85, 18.1]], { w: 1.24, frame: 0, sash: [2, 3], sill: false, face: 'plain' }, [{}, { w: 1.2 }, { w: 1.1 }]),
  members: [{ is: 'cornice', y: [4.88, 5.28], d: 0.32, under: 'none' }, { is: 'belt', y: [5.92, 6.05], d: 0.14 }, { is: 'belt', y: [15.3, 15.6], d: 0.05 }, { is: 'belt', y: [15.6, 15.82], d: 0.2 }, { is: 'belt', y: [19.62, 19.74], d: 0.16 }, { is: 'cornice', y: [20.3, 21.1], d: 1.0, under: 'none' }],
});

// ---------------------------------------------------------------- no. 16, corner of Robert-Stolz-Platz: warm white, arches between blocks, strips with scrolls beside every window, balconies at the round corner and over the gate

const W16: Mat = '#d1cabb', S16: Mat = '#d3ccbe', B16: Mat = '#cbc3b2', F16: Mat = 'sash#e0e0dc', X16a = even(1.62, 30.95, 11), X16b = even(1.65, 20.75, 7);
const st16 = (rich: (i: number) => boolean): Storey[] => [
  { lo: 6.22, hi: 8.5, half: 0.57, frame: [0.15, 0.08], strips: [0.92, 0.22, 0.09], hood: { y: 9.28, half: 1.16, out: 0.42, drop: 0.55, w: 0.17 }, apron: [5.4, 5.92, 0.66] },
  { lo: 10.8, hi: 13.05, half: 0.57, frame: [0.15, 0.08], strips: [0.92, 0.22, 0.09], hood: { y: 13.86, half: 1.2, at: (i): Kind => (rich(i) ? 'g' : 's'), out: 0.44, rise: 0.5, drop: 0.55, w: 0.17 }, apron: [10.0, 10.5, 0.66] },
  { lo: 15.3, hi: 17.5, half: 0.56, frame: [0.15, 0.08], hood: { y: 18.24, half: 1.06, out: 0.4, drop: 0.7, w: 0.17 } },
  { lo: 19.46, hi: 21.35, half: 0.55, frame: [0.16, 0.08], plate: 0.04, hood: { y: 21.8, half: 0.98, out: 0.28, drop: 0 } },
];
const V16: Array<[number, number, number]> = [[6.22, 8.5, 1.14], [10.8, 13.05, 1.14], [15.3, 17.5, 1.12], [19.46, 21.35, 1.1]];
const dress16 = (q: Part, L: number, xs: number[], rich: (i: number) => boolean, seed: number): void => {
  for (const s of st16(rich)) storey(q, S16, W16, xs, s); veil(q, xs, V16, seed);
  for (const x of xs) { for (const y of [5.22, 9.86]) for (const s of [-1, 1]) q.box(S16, x + s * 0.92 - 0.17, x + s * 0.92 + 0.17, y, y + 0.86, 0, 0.12, true); q.detail(0.08, () => { for (const y of [5.66, 10.25]) q.arc(S16, x, y, 0.07, 0.13, 0, 0.05, 0, Math.PI * 2, 8); }); }
  corbels(q, S16, 0, L, 22.65, 23.5, 0.76, 0.76, 0.26); for (let y = 0; y < 2; y++) q.box(S16, 0, L, 15.02 + y * 0.09, 15.11 + y * 0.09, 0, 0.12 + y * 0.08, true);
};
const arch16 = (x: number): Hole => ({ x, w: 1.2, lo: 1.72, hi: 3.72, arch: true, as: 'sash', m: F16, ring: 0.18, out: 0.08, wedge: 0.5, cols: 2, rows: 3, sill: true });
export const El16 = house({
  key: 'elb16', house: 'w224982465', photos: ['commons:Elisabethstraße 16.JPG', 'commons:Elisabethstraße 18.JPG', 'commons:Elisabethstraße 17.JPG'], top: 24.6, foot: 5.0, wall: W16, trim: S16, rough: W16, base: B16, sashes: F16, ground: { course: 0.46, len: 1.05, deep: 0.07, from: 1.05, to: 4.66, foot: [0.98, 0.1, '#bfb6a4'] },
  sides: [
    { edges: [0], L: 32.55, x: X16a, holes: X16a.map((x, i): Hole => (i === 5 ? { x, w: 2.1, lo: -1, hi: 4.05, arch: true, as: 'door', m: 'sash#80512f', light: 'glass', ring: 0.2, deep: 0.5 } : arch16(x))), draw: (q, L) => {
      dress16(q, L, X16a, (i) => i === 0 || i === 5 || i === 10, 2); cellar(q, B16, X16a.filter((_, i) => i !== 5), 0.42, 0.1, 0.86, 0.1); const x = X16a[5];
      // long balcony over the gate on four scrolls, a short one above it
      for (const s of [-1, 1]) { q.box(S16, x + s * 1.55 - 0.3, x + s * 1.55 + 0.3, -0.5, 3.2, 0, 0.2, true); bracket(q, S16, x + s * 1.55, 3.2, 4.5, 0, 0.62, 0.42); sprig(q, S16, x + s * 1.55, 3.5, 0.36, 0.6, 0.36); }
      for (const v of [-3.7, -1.55, 1.55, 3.7]) bracket(q, S16, x + v, 4.3, 4.78, 0, 1.0, 0.32); steps(q, S16, x - 4.35, x + 4.35, 4.78, [[0.16, 1.05], [0.26, 1.24]]); railing(q, S16, x - 4.25, x + 4.25, 5.2, 1.12, 0.92);
      for (const s of [-1, 1]) bracket(q, S16, x + s * 1.05, 8.95, 9.5, 0, 0.8, 0.32); steps(q, S16, x - 1.6, x + 1.6, 9.5, [[0.14, 0.86], [0.18, 1.02]]); railing(q, S16, x - 1.52, x + 1.52, 9.82, 0.92, 0.9); q.box('#8e4a35', 30.95 + 0.85, 32.2, 2.3, 2.95, 0.07, 0.11); q.detail(0.06, () => { for (let k = 0; k < 7; k++) q.box('metal#b59a5a', 31.92, 32.08, 2.38 + k * 0.075, 2.4 + k * 0.075, 0.11, 0.113); }); pipe(q, 0.12, 22.3, '#cfc9bb');
    } },
    { edges: [1, 2], L: 2.06, x: [], holes: [], draw: (q, L) => {
      const T = turret(q, L, { turn: 90.7, wall: W16, trim: S16, y0: -0.6, y1: 24.6, w: 1.42, sash: F16, wins: [{ lo: 1.72, hi: 3.8, w: 1.16, arch: true }, ...V16.map(([lo, hi]) => ({ lo, hi, w: 1.04 }))] });
      T.rim(-0.6, 0.98, 0.1, '#bfb6a4'); for (let k = 0; k < 8; k++) { const y = 1.08 + k * 0.45; if (y > 1.4 && y < 3.9) { for (const s of [-1, 1]) T.rim(y, y + 0.39, 0.07, B16, s < 0 ? -T.reach : 0.74, s < 0 ? -0.74 : T.reach); } else T.rim(y, y + 0.39, 0.07, B16); }
      for (const [a, b, d] of [[4.72, 4.94, 0.24], [4.94, 5.2, 0.36], [6.06, 6.2, 0.14], [9.28, 9.5, 0.24], [9.5, 9.78, 0.4], [10.66, 10.8, 0.14], [14.94, 15.2, 0.2], [19.1, 19.3, 0.2], [22.4, 22.56, 0.1]]) T.rim(a, b, d);
      T.mid((g, x) => { for (const s of [-1, 1]) g.box(S16, x + s * 0.65 - 0.07, x + s * 0.65 + 0.07, 1.72, 3.22, 0, 0.08); g.arc(S16, x, 3.22, 0.58, 0.72, 0, 0.08, 0, Math.PI, 12); for (const s of st16(() => true)) storey(g, S16, W16, [x], { ...s, half: 0.52, frame: [0.14, 0.07], hood: undefined, strips: undefined, apron: undefined }); });
      T.mid((g, x) => { for (const [k, s] of st16(() => true).entries()) storey(g, S16, W16, [x], { ...s, frame: [0, 0], strips: s.strips && [0.82, 0.18, 0.3], apron: undefined, hood: s.hood && { ...s.hood, half: s.hood.half - 0.08, kind: 's', at: undefined, out: (s.hood.out ?? 0) + (k ? 0.24 : 0.18) } }); }, 0.24);
      for (const y of [5.2, 9.8]) { ring(T, q, S16, y, 1.0, 0.62, 0.5); T.mid((g, x) => { shell(g, S16, x, y - 0.62, 0.5, 0.3, 0.5, 0.3); g.ball(S16, [x, y - 0.36, 0.2], [0.5, 0.26, 0.36], 9); }); }
      T.corbels(22.65, 23.5, 0.76, 0.76, 0.26); T.rim(23.5, 23.8, 0.5); T.rim(23.8, 24.6, 0.98);
    } },
    { edges: [3], L: 22.41, x: X16b, holes: X16b.map(arch16), draw: (q, L) => { dress16(q, L, X16b, (i) => i === 0 || i === 6, 7); cellar(q, B16, X16b, 0.42, 0.1, 0.86, 0.1); pipe(q, L - 0.12, 22.3, '#cfc9bb'); } },
  ],
  rows: plainRow([[5.0, 9.4, 6.22, 8.5], [9.4, 15.0, 10.8, 13.05], [15.0, 19.1, 15.3, 17.5], [19.1, 24.6, 19.46, 21.35]], { w: 1.14, frame: 0, sash: [2, 3], sill: false, face: 'plain' }, [{}, {}, { w: 1.12 }, { w: 1.1 }]),
  members: [{ is: 'cornice', y: [4.72, 5.2], d: 0.36, under: 'none', line: [0, 2] }, { is: 'belt', y: [6.06, 6.2], d: 0.14, line: [0, 2] }, { is: 'cornice', y: [9.28, 9.78], d: 0.34, under: 'none', line: [0, 2] }, { is: 'belt', y: [10.66, 10.8], d: 0.14, line: [0, 2] }, { is: 'belt', y: [19.1, 19.3], d: 0.2, line: [0, 2] }, { is: 'belt', y: [22.4, 22.56], d: 0.1, line: [0, 2] }, { is: 'cornice', y: [23.5, 24.6], d: 0.98, under: 'none', line: [0, 2] }],
});

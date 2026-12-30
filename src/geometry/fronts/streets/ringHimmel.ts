import type { Mat, Part } from '../../heroes/iconicKit';
import { mask } from '../../heroes/ringOrnament';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { letters, type Hole } from './herrengassePieces';
import { cartouche } from './kaerntnerPieces';
import { plainRow, stucco } from './krugerPieces';
import { old } from './inferred';
import { hood } from './ringHegel';
import { archway, corbels, field, OAK, quoin, scrolls, steps, swagged } from './ringPieces';
import { eaves, even, house } from './viertelKit';

/** Himmelpfortgasse from Seilerstätte to Schellinggasse, south side: no. 18 with Seilerstätte 11 after pictures of KartaView of 2024, no. 22 with Schellinggasse 6 after the end of it that one of them shows, no. 20 inferred. */

// ---------------------------------------------------------------- Seilerstätte 11 with Himmelpfortgasse 18: yellow between grey blocks; chains of blocks round the windows, gables with reliefs, eyebrows over the arched windows at the top

const Y: Mat = '#cdbc90', G: Mat = '#c6c0b1', Gb: Mat = '#cfc9bb', SB: Mat = 'sash#3a3533', XH = even(1.75, 22.65, 7), XE = even(1.8, 33.65, 11);
const amic = (q: Part, L: number, xs: number[], o: { ends?: number[] } = {}): void => {
  const S = Gb, u = xs.length > 1 ? xs[1] - xs[0] : 3.2; q.box(Y, 0, L, 5.85, 6.55, 0, 0.02);
  for (const [i, x] of xs.entries()) {
    // chain of long and short blocks round the window of the first floor, panel over it
    for (const s of [-1, 1]) for (let k = 0; k < 6; k++) { const w = k % 2 ? 0.3 : 0.48; q.box(G, Math.min(x + s * 0.6, x + s * (0.6 + w)), Math.max(x + s * 0.6, x + s * (0.6 + w)), 6.86 + k * 0.4, 6.86 + k * 0.4 + 0.36, 0, 0.11, true); } q.box(G, x - 1.05, x + 1.05, 9.26, 9.92, 0, 0.09); field(q, S, x - 0.95, x + 0.95, 9.36, 9.84, 0.13, 0.06); for (const s of [-1, 1]) q.prism(G, [[x + s * 0.36 - 0.12, 9.2], [x + s * 0.36 + 0.12, 9.2], [x + s * 0.36 + 0.16, 9.36], [x + s * 0.36 - 0.16, 9.36]], 0, 0.15);
    for (const s of [-1, 1]) q.box(S, x + s * 0.78 - 0.15, x + s * 0.78 + 0.15, 11.4, 13.9, 0, 0.1, true); q.box(S, x - 1.0, x + 1.0, 11.22, 11.4, 0, 0.18, true); hood(q, S, G, x, 13.75, 'gable', { half: 1.05, h: 0.55, out: 0.5, relief: false }); q.detail(0.08, () => { mask(q, S, x, 14.1, 0.1, 0.38); for (const s of [-1, 1]) { scrolls(q, S, x + (s < 0 ? -0.72 : 0.2), x + (s < 0 ? -0.2 : 0.72), 14.12, 0.26, 0.03); q.ball(S, [x + s * 0.78, 13.6, 0.12], [0.09, 0.15, 0.06], 5); } }); q.detail(0.1, () => stucco(q, S, x, 14.72, 0.5));
    for (const s of [-1, 1]) q.box(S, x + s * 0.76 - 0.13, x + s * 0.76 + 0.13, 15.75, 18.0, 0, 0.08, true); q.box(S, x - 0.95, x + 0.95, 15.58, 15.75, 0, 0.16, true); q.box(S, x - 0.86, x + 0.86, 17.7, 18.3, 0, 0.08); q.detail(0.1, () => { cartouche(q, S, x, 18.0, 0.36, 0.08); for (const s of [-1, 1]) scrolls(q, S, x + (s < 0 ? -0.72 : 0.24), x + (s < 0 ? -0.24 : 0.72), 18.0, 0.2, 0.06); }); q.box(S, x - 1.0, x + 1.0, 18.3, 18.44, 0, 0.34, true); q.box(S, x - 1.08, x + 1.08, 18.44, 18.56, 0, 0.46, true);
    archway(q, S, x, 1.05, 21.45, { rim: 0.2, d: 0.1, impost: 0.12 }); q.box(S, x - 0.85, x + 0.85, 19.5, 19.64, 0, 0.14, true);
    if (o.ends?.includes(i)) { const [a, b] = [Math.max(0, x - u / 2), Math.min(L, x + u / 2)]; for (const [y0, y1] of [[11.0, 18.9], [19.4, 22.6]]) for (const [e, s] of [[a, 1], [b, -1]] as const) quoin(q, G, e, y0, y1, s, { w: 0.55, h: 0.44, d: 0.07 }); } }
  corbels(q, S, 0.1, L - 0.1, 22.95, 23.6, 0.7, 0.68, 0.26); eaves(q, L, 24.8, 0.95, 0.4, -0.8, 'metal#767d79');
};
const arc18 = (x: number, w = 1.85, o: Partial<Hole> = {}): Hole => ({ x, w, lo: 0.45, hi: 4.35, arch: true, as: 'shop', kind: 'fashion', m: 'metal#3a3b3c', ring: 0, wedge: 0.75, deep: 0.4, ...o });
const amicis = (q: Part, x: number): void => { q.detail(0.05, () => letters(q, '#2a2a2c', 'AMICIS', x + 0.35, 0.85, 0.16, -0.12, 0.7, 0.004, true)); };
export const Hi18 = house({
  key: 'amic', house: 'r2468816', photos: ['kartaview:2470043689', 'kartaview:2470042873', 'kartaview:2470041977'], top: 24.8, foot: 5.4, wall: Y, trim: Gb, rough: G, base: G, sashes: 'sash#55342c', ground: { trim: G, course: 0.46, len: 1.5, deep: 0.1, from: 0.6, to: 5.1, foot: [0.55, 0.14, '#b3ada0'] },
  sides: [
    { edges: [0], L: 24.35, x: XH, holes: XH.map((x, i) => (i === 3 ? { x, w: 1.9, lo: -1, hi: 4.35, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0, wedge: 0.75, deep: 0.55 } as Hole : arc18(x, 1.85, i < 3 ? { kind: 'generic' } : {}))), draw: (q, L) => { amic(q, L, XH, { ends: [0, 6] }); for (const i of [4, 5, 6]) amicis(q, XH[i]); } },
    { edges: [1], L: 3.6, x: [1.8], holes: [arc18(1.8, 1.7)], draw: (q, L) => { amic(q, L, [1.8]); amicis(q, 1.8); q.on([1.0, 0.65], [2.6, 0.65], (p, l) => { letters(p, 'metal#3c4f96', 'AMICIS', l / 2, 10.95, 0.55, 0, l * 0.96, 0.08, true); p.box('metal#5a5e64', 0, l, 10.58, 10.62, -0.06, -0.02, true); }); } },
    { edges: [2], L: 35.44, x: XE, holes: XE.map((x, i) => (i === 9 ? { x, w: 1.9, lo: -1, hi: 4.35, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0, wedge: 0.75, deep: 0.55 } as Hole : arc18(x, 1.85, i > 6 ? { kind: 'generic' } : {}))), draw: (q, L) => { amic(q, L, XE, { ends: [0, 10] }); for (let i = 0; i < 7; i++) amicis(q, XE[i]); q.box('#24304c', 0.12, 0.72, 3.6, 3.82, 0.1, 0.12, true); letters(q, '#e6e6e2', 'SEILERSTÄTTE', 0.42, 3.71, 0.08, 0.122, 0.52, 0.003, true); q.box('#d8d6d0', 32.0, 32.45, 2.0, 2.35, 0.1, 0.13, true); q.box('#d8d6d0', 32.0, 32.45, 1.5, 1.85, 0.1, 0.13, true); } },
  ],
  rows: plainRow([[5.4, 10.75, 6.86, 9.26], [10.75, 15.25, 11.4, 13.75], [15.25, 19.2, 15.75, 17.7], [19.2, 24.8, 19.64, 21.45]], { w: 1.2, frame: 0, sash: [2, 2], sill: false }, [{ face: 'joints', course: 0.4, len: 60, deep: 0.045, sashes: SB }, {}, {}, { arch: true, w: 1.05 }]),
  members: [{ is: 'cornice', y: [5.15, 5.45], d: 0.22, under: 'none' }, { is: 'belt', y: [5.7, 5.86], d: 0.12 }, { is: 'cornice', y: [6.55, 6.8], d: 0.2, under: 'none' }, { is: 'cornice', y: [10.15, 10.8], d: 0.6, under: 'corbels', step: 0.66 }, { is: 'belt', y: [15.2, 15.38], d: 0.09 }, { is: 'cornice', y: [19.0, 19.25], d: 0.16, under: 'none' }, { is: 'belt', y: [22.5, 22.68], d: 0.1 }, { is: 'cornice', y: [23.6, 24.8], d: 0.95, under: 'none' }],
});

// ---------------------------------------------------------------- Schellinggasse 6 with Himmelpfortgasse 22: pale yellow with white; bows on scrolls, arched windows at the top, a frieze with garlands and close brackets (after the upper end towards no. 8; ground floor and the rest inferred)

const R: Mat = '#d2c69f', W: Mat = '#d8d6cd', X6 = even(1.85, 28.75, 9), X22 = even(1.8, 22.1, 7);
const reis = (q: Part, L: number, xs: number[]): void => {
  const S = W; for (const [i, x] of xs.entries()) {
    q.prism(S, [[x - 0.15, 8.95], [x + 0.15, 8.95], [x + 0.22, 9.42], [x - 0.22, 9.42]], 0, 0.17); q.box(S, x - 0.85, x + 0.85, 6.3, 6.46, 0, 0.16, true);
    hood(q, S, R, x, 13.35, i % 2 ? 'gable' : 'bow', { half: 0.98, h: 0.45, out: 0.46 }); q.balustrade(S, x - 0.62, x + 0.62, 10.4, 0.44, 0.05, 0.2, 0.17); q.box(S, x - 0.88, x + 0.88, 10.86, 11.0, 0, 0.18, true);
    hood(q, S, R, x, 17.35, 'bow', { half: 0.95, h: 0.36, out: 0.42, relief: false }); q.box(S, x - 0.84, x + 0.84, 15.1, 15.26, 0, 0.16, true); cartouche(q, S, x, 17.66, 0.34, 0.06);
    archway(q, S, x, 1.05, 21.2, { rim: 0.16, d: 0.09, key: 0.24 }); q.box(S, x - 0.8, x + 0.8, 19.18, 19.32, 0, 0.14, true); q.pane({ x, w: 0.55, lo: 22.25, hi: 22.65 }, 0.02, 'sash#3d3d3b', 1, 0, 0.05); field(q, S, x - 0.36, x + 0.36, 22.16, 22.74, 0.06, 0.07); q.detail(0.1, () => { for (const s of [-1, 1]) swagged(q, S, x + s * 0.85, 0.7, 22.6, 0.18, 0.03); }); }
  for (const [x, s] of [[0, 1], [L, -1]] as const) for (const [a, b] of [[10.35, 14.6], [15.0, 18.6], [19.1, 21.9]]) quoin(q, S, x, a, b, s, { w: 0.6, h: 0.44, d: 0.07 });
  for (let k = 0, n = Math.round((L - 0.3) / 0.56); k <= n; k++) bracket(q, S, 0.15 + (k * (L - 0.3)) / n, 22.95, 23.6, 0, 0.62, 0.2); eaves(q, L, 24.7, 0.95, 0.4, -0.8, 'metal#7a807c');
};
const inn6 = (x: number, o: Partial<Hole> = {}): Hole => ({ x, w: 1.75, lo: 0.6, hi: 4.1, arch: true, as: 'shop', kind: 'restaurant', m: 'sash#3b2f28', ring: 0, wedge: 0.55, ...o });
export const Hi22 = house({
  key: 'reis', house: 'r2468818', photos: ['kartaview:2470025657'], top: 24.7, foot: 5.35, wall: R, trim: W, rough: W, base: '#d3cfc1', sashes: 'sash#4a3c32', ground: { trim: W, course: 0.46, len: 1.3, deep: 0.08, from: 0.75, to: 4.95, foot: [0.7, 0.12, '#aea99b'] },
  sides: [
    { edges: [0], L: 30.6, x: X6, holes: X6.map((x, i) => (i === 4 ? { x, w: 1.9, lo: -1, hi: 4.15, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0, wedge: 0.55, deep: 0.55 } as Hole : inn6(x, i === 2 || i === 7 ? { as: 'glazed', lo: -1 } : {}))), draw: (q, L) => { reis(q, L, X6); steps(q, W, X6[4] - 1.35, X6[4] + 1.35, 4.75, [[0.12, 0.3], [0.14, 0.42]]); q.box('#7f2a24', X6[1] - 0.9, X6[3] + 0.9, 4.5, 4.98, 0.08, 0.2, true); letters(q, '#eadfc6', 'REISKORN', X6[2], 4.74, 0.34, 0.205, 2.4, 0.02, false); q.box('#2a3130', X6[6] - 0.9, X6[8] + 0.9, 4.5, 4.98, 0.08, 0.2, true); letters(q, '#e2d8bb', 'DA MORITZ HUTH', X6[7], 4.74, 0.32, 0.205, 3.4, 0.02, true); } },
    { edges: [1], L: 23.9, x: X22, holes: X22.map((x, i) => (i === 4 ? { x, w: 1.9, lo: -1, hi: 4.15, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0, wedge: 0.55, deep: 0.55 } as Hole : inn6(x, { kind: i > 4 ? 'beauty' : i > 1 ? 'art' : 'restaurant' }))), draw: (q, L) => { reis(q, L, X22); q.box('#dcd8cc', X22[2] - 0.9, X22[3] + 0.9, 4.5, 4.92, 0.08, 0.16, true); letters(q, '#3a3734', 'GALERIE KUNST & HANDEL', (X22[2] + X22[3]) / 2, 4.71, 0.26, 0.165, 4.2, 0.015, true); q.box('#d9d2d4', X22[5] - 0.9, X22[6] + 0.9, 4.5, 4.92, 0.08, 0.16, true); letters(q, '#6a4a58', 'MIRACLE BEAUTY SPA', (X22[5] + X22[6]) / 2, 4.71, 0.26, 0.165, 3.6, 0.015, false); } },
  ],
  rows: plainRow([[5.35, 10.3, 6.46, 8.9], [10.3, 14.8, 11.0, 13.3], [14.8, 18.85, 15.26, 17.3], [18.85, 24.7, 19.32, 21.2]], { w: 1.15, frame: 0.15, sash: [2, 2], sill: false }, [{ face: 'joints', course: 0.44, len: 1.1, deep: 0.05 }, {}, {}, { arch: true, w: 1.05, frame: 0 }]),
  members: [{ is: 'cornice', y: [5.0, 5.4], d: 0.3, under: 'none' }, { is: 'cornice', y: [9.7, 10.35], d: 0.46, under: 'teeth' }, { is: 'belt', y: [14.72, 14.92], d: 0.1 }, { is: 'cornice', y: [18.65, 18.98], d: 0.26, under: 'none' }, { is: 'belt', y: [21.85, 22.02], d: 0.1 }, { is: 'cornice', y: [23.6, 24.7], d: 0.95, under: 'none' }],
});

// ---------------------------------------------------------------- Himmelpfortgasse 20: no photograph shows it; the storeys of its neighbours, inferred

export const Hi20 = old({ key: 'hi20', house: 'r120998', top: 25.3, foot: 5.2, wall: '#cbc5b8', trim: '#d5d0c4', sash: 'sash#54483c', roof: 'metal#757b78', storeys: [1, 1.12, 1.0, 0.92], hoods: ['ledge', 'gable', 'slab', 'ledge'], aprons: ['none', 'balusters', 'panel', 'none'], face: ['joints', 'plain', 'plain', 'plain'], posts: ['none', 'pilasters', 'none', 'none'], keys: [true, false, false, true], quoins: true, under: 'brackets', step: 0.68, frieze: 'stucco', low: { arch: true, w: 1.7, hi: 4.1, course: 0.46 }, sides: [{ edges: [11], L: 21.31, n: 7, doorX: 17.5, stores: [{ x: 10.7, name: 'LE GOUT', kind: 'food', arch: true }], balcony: [2, 2, 4], pipes: [0.25] }] });

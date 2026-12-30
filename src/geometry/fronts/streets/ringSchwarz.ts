import { awning } from '../cloth';
import type { Mat, Part } from '../../heroes/iconicKit';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { letters, type Hole } from './herrengassePieces';
import { bow, high, vase } from './kaerntnerPieces';
import { plainRow, stucco } from './krugerPieces';
import { hood, voussoirs } from './ringHegel';
import { archway, col, DARK, drum, field, gable, OAK, pil, quoin, railing, scrolls } from './ringPieces';
import { eaves, even, house, type House, type Side } from './viertelKit';

/** Schwarzenbergstraße from Walfischgasse to Seilerstätte, after street views of KartaView and Commons in which the houses stand further back; ground floors that no picture shows are of the kind their neighbours have. */

/** gable that rests on two small columns beside the window */
const temple = (q: Part, m: Mat, wall: Mat, x: number, lo: number, hi: number, half: number, bow = false): void => {
  for (const s of [-1, 1]) { q.box(m, x + s * (half - 0.14) - 0.17, x + s * (half - 0.14) + 0.17, lo - 0.75, lo - 0.05, 0, 0.42, true); col(q, m, x + s * (half - 0.14), 0.24, lo - 0.05, hi + 0.12, 0.105, { leafy: true }); q.box(m, x + s * (half - 0.14) - 0.16, x + s * (half - 0.14) + 0.16, hi + 0.12, hi + 0.42, 0, 0.42, true); }
  q.box(m, x - half - 0.02, x + half + 0.02, hi + 0.2, hi + 0.42, 0, 0.12, true); q.box(m, x - half - 0.12, x + half + 0.12, hi + 0.42, hi + 0.56, 0, 0.52, true);
  if (bow) { q.arc(m, x, hi + 0.56 - half * 1.0, half * 1.3, half * 1.46, 0, 0.5, 0.88, Math.PI - 0.88, 10); q.detail(0.1, () => stucco(q, m, x, hi + 0.78, half * 0.45)); } else gable(q, m, wall, x, hi + 0.42, half + 0.12, 0.5, 0.5);
};

// ---------------------------------------------------------------- Schwarzenbergstraße 4 and Walfischgasse 15: white, arches in rough blocks under a frieze of discs, windows in blocked frames, columns and gables, giant pilasters at the corner

const V4: Mat = '#cbc8c1', V4b: Mat = '#d2cfc9', S4: Mat = 'sash#d2cfc7', A4 = 1.75, WA = even(1.7, 30.8, 11), WC = even(2.4, 11.1, 4), WS = even(1.55, 16.15, 6);
const front4 = (q: Part, L: number, xs: number[], o: { bow?: boolean; round?: boolean; giant?: boolean; ends?: [boolean, boolean]; no?: number } = {}): void => {
  const S = V4b; for (const [i, x] of xs.entries()) {
    voussoirs(q, V4, x, A4, 4.0, { n: 9, long: 0.5, d: 0.13 }); for (const s of [-1, 1]) q.box(S, x + s * (A4 / 2 + 0.22) - 0.24, x + s * (A4 / 2 + 0.22) + 0.24, 2.98, 3.14, 0, 0.18, true);
    // blocked frame and three keystones
    for (const s of [-1, 1]) for (let y = 5.95; y < 8.0; y += 0.62) q.box(S, x + s * 0.78 - 0.14, x + s * 0.78 + 0.14, y, y + 0.34, 0, 0.17, true); for (const k of [-1, 0, 1]) q.prism(S, [[x + k * 0.34 - 0.13, 8.05], [x + k * 0.34 + 0.13, 8.05], [x + k * 0.42 + 0.16, 8.55 + (k ? 0 : 0.1)], [x + k * 0.42 - 0.16, 8.55 + (k ? 0 : 0.1)]], 0, k ? 0.17 : 0.24); q.box(S, x - 0.98, x + 0.98, 5.5, 5.66, 0, 0.2, true);
    if (o.no !== i) temple(q, S, V4, x, 10.0, 12.4, 0.98, !!o.bow); hood(q, S, V4, x, 17.45, o.bow ? 'slab' : 'bow', { half: 0.95, h: 0.4 }); q.box(S, x - 0.88, x + 0.88, 14.95, 15.1, 0, 0.2, true); for (const s of [-1, 1]) q.box(S, x + s * 0.68 - 0.1, x + s * 0.68 + 0.1, 14.72, 14.95, 0, 0.14, true);
    if (o.round) { archway(q, S, x, 1.2, 22.2, { rim: 0.2, d: 0.12, key: 0.26, impost: 0.24 }); } else { q.box(S, x - 0.82, x + 0.82, 22.32, 22.5, 0, 0.18, true); } q.box(S, x - 0.8, x + 0.8, 19.62, 19.78, 0, 0.16, true);
    const n = xs[i + 1]; if (n) { if (o.giant) pil(q, S, (x + n) / 2, 0.55, 9.2, 18.55, 0.13, { leafy: true }); q.detail(0.1, () => stucco(q, S, (x + n) / 2, 22.6, 0.6)); }
  }
  q.box(S, 0, L, 4.28, 4.36, 0, 0.08, true); q.detail(0.1, () => { for (let v = 0.36, k = 0; v < L - 0.2; v += 0.46, k++) { if (k % 2) q.box(S, v - 0.05, v + 0.05, 4.44, 4.86, 0, 0.05); else q.arc(S, v, 4.65, 0.09, 0.19, 0, 0.05, 0, Math.PI * 2, 10); } });
  const [a, b] = o.ends ?? [false, false]; for (const [x, s, on] of [[0, 1, a], [L, -1, b]] as const) if (on) { if (o.giant) pil(q, S, x + s * 0.62, 0.6, 9.2, 18.55, 0.13, { leafy: true }); else for (const [y0, y1] of [[9.3, 14.2], [14.8, 18.5]]) quoin(q, S, x, y0, y1, s, { w: 0.7, h: 0.42, d: 0.07 }); pil(q, S, x + s * 0.55, 0.62, 19.75, 23.3, 0.1, {}); }
  for (let v = 0.55, n = Math.round((L - 1.1) / 0.88), k = 0; k <= n; k++) bracket(q, S, v + (k * (L - 1.1)) / Math.max(1, n), 23.55, 24.45, 0, 0.62, 0.26); eaves(q, L, 25.35, 0.95, 0.55, -0.8, 'metal#7b8184');
};
const low4 = (xs: number[], door = -1, kind: Hole['kind'] = 'generic'): Hole[] => xs.map((x, i): Hole => ({ x, w: A4, lo: i === door ? -1 : 0.5, hi: 4.0, arch: true, ring: 0, ...(i === door ? { as: 'door', m: OAK, light: 'glass', deep: 0.45 } : { as: 'shop', kind, m: 'metal#3a3a3a' }) }));
const look4: Partial<House> & Pick<House, 'photos' | 'top' | 'foot' | 'wall' | 'trim'> = { photos: ['kartaview:2480192617', 'kartaview:2480192937', 'commons:Wien 01 Walfischgasse a.jpg', 'commons:Wien 01 Schwarzenbergstraße a.jpg'], top: 25.35, foot: 5.05, wall: V4, trim: V4b, rough: V4, base: V4, sashes: S4, ground: { course: 0.42, len: 0.95, deep: 0.12, from: 0.75, to: 4.25, foot: [0.75, 0.14, '#a8a59f'] } };
export const Sb4 = house({
  ...look4, key: 'sb4', house: 'r131891',
  sides: [
    { edges: [19, 18], L: 32.53, x: WA, holes: low4(WA, 5, 'fashion'), names: [[8.4, 'SOLOMIA', 'fashion'], [26.8, 'ROYAL MAISON', 'gift']], draw: (q, L) => { front4(q, L, WA, { bow: true, no: 5, ends: [true, false] }); const c = WA[5], S = V4b; for (const s of [-1, 1]) bracket(q, S, c + s * 1.05, 7.9, 9.0, 0, 0.95, 0.4); q.box(S, c - 1.55, c + 1.55, 8.95, 9.2, 0, 1.15, true); railing(q, S, c - 1.45, c + 1.45, 9.2, 1.05, 0.85); temple(q, S, V4, c, 10.0, 12.4, 0.98, true); } },
    { edges: [17], L: 0.66, x: [] },
    { edges: [16], L: 4.84, x: [2.42], holes: low4([2.42], -1, 'gift'), names: [[2.42, 'BECK, KOLLER & CO', 'gift']], draw: (q, L) => { front4(q, L, [2.42], { bow: true, ends: [true, true] }); q.arc('#d9b62c', 2.42, 3.125, 0, 0.78, -0.12, -0.09, 0, Math.PI, 14); q.box('#b3262a', 1.95, 2.89, 3.3, 3.62, -0.09, -0.07, true); letters(q, '#efece4', 'ADLER', 2.42, 3.46, 0.17, -0.065, 0.78, 0.01, false); } },
    { edges: [15], L: 13.52, x: WC, holes: low4(WC, -1, 'restaurant'), rows: { 4: { arch: true, w: 1.2, frame: 0 } }, draw: (q, L) => { front4(q, L, WC, { round: true, giant: true, ends: [true, true] }); const S = V4b; for (const v of [0.8, 3.85, 6.75, 9.65, 12.7]) bracket(q, S, v, 8.0, 8.95, 0, 0.8, 0.34); q.box(S, 0.1, L - 0.1, 8.9, 9.2, 0, 1.05, true); railing(q, S, 0.25, L - 0.25, 9.2, 0.98, 0.85); for (const v of [3.85, 6.75, 9.65]) q.box(S, v - 0.17, v + 0.17, 9.2, 10.08, 0.66, 1.0, true); } },
    { edges: [14], L: 5.04, x: [2.55], holes: low4([2.55], -1, 'restaurant'), draw: (q, L) => front4(q, L, [2.55], { giant: true, ends: [true, true] }) }, { edges: [13], L: 0.46, x: [] },
    { edges: [12, 11], L: 17.73, x: WS, holes: low4(WS, 2, 'restaurant'), names: [[3.2, 'MOBILE SHOP', 'tech'], [10.1, 'SESCH BESCH', 'restaurant']], draw: (q, L) => front4(q, L, WS, { ends: [false, true] }) },
  ],
  rows: plainRow([[5.05, 9.15, 5.75, 8.0], [9.15, 14.6, 10.0, 12.4], [14.6, 19.1, 15.15, 17.45], [19.1, 25.35, 19.85, 22.2]], { w: 1.25, frame: 0.12, sash: [2, 2], sill: false, face: 'joints', course: 0.46, len: 60, deep: 0.018 }, [{ deep: 0.04, course: 0.42 }, { face: 'plain' }, {}, { w: 1.2, face: 'plain' }]),
  members: [{ is: 'cornice', y: [4.95, 5.4], d: 0.3, under: 'none' }, { is: 'cornice', y: [8.7, 9.2], d: 0.36, under: 'none' }, { is: 'cornice', y: [18.6, 19.15], d: 0.42, under: 'teeth' }, { is: 'cornice', y: [24.35, 25.35], d: 1.0, under: 'none' }, { is: 'belt', y: [23.3, 23.5], d: 0.12 }],
});

// ---------------------------------------------------------------- Schwarzenbergstraße 6 and Walfischgasse 14: pale grey, gables, bows and slabs over the windows, a round turret at the corner with a balcony of balusters and vases on its parapet

const P6: Mat = '#c5c4c1', P6b: Mat = '#cdccc9', S6: Mat = 'sash#6e6a62', S6x = even(1.6, 14.7, 6), W6x = even(1.7, 27.1, 10), F6: Array<[number, number]> = [[6.8, 9.3], [11.7, 14.2], [16.35, 18.7]];
const front6 = (q: Part, L: number, xs: number[], quoins: Array<[number, 1 | -1]>): void => {
  const S = P6b; for (const x of xs) {
    q.box(S, x - 0.78, x + 0.78, 6.5, 6.66, 0, 0.16, true); q.prism(S, [[x - 0.16, 9.32], [x + 0.16, 9.32], [x + 0.22, 9.85], [x - 0.22, 9.85]], 0, 0.15); hood(q, S, P6, x, 14.2, 'gable', { half: 1.0, h: 0.42 }); q.box(S, x - 0.86, x + 0.86, 11.42, 11.58, 0, 0.18, true); q.balustrade(S, x - 0.66, x + 0.66, 10.85, 0.56, 0.06, 0.24, 0.18);
    hood(q, S, P6, x, 18.6, 'bow', { half: 0.96, h: 0.4 }); q.box(S, x - 0.86, x + 0.86, 16.08, 16.24, 0, 0.2, true); for (const s of [-1, 1]) q.box(S, x + s * 0.68 - 0.1, x + s * 0.68 + 0.1, 15.82, 16.08, 0, 0.14, true); hood(q, S, P6, x, 22.65, 'slab', { half: 0.84, h: 0.24, relief: false }); q.box(S, x - 0.8, x + 0.8, 20.55, 20.7, 0, 0.16, true);
    for (const s of [-1, 1]) { q.box(S, x + s * 0.76 - 0.09, x + s * 0.76 + 0.09, 11.6, 14.2, 0, 0.1); q.box(S, x + s * 0.74 - 0.08, x + s * 0.74 + 0.08, 16.25, 18.6, 0, 0.08); }
  }
  for (const [x, s] of quoins) for (const [y0, y1] of [[11.0, 15.4], [15.9, 19.8], [20.4, 23.5]]) quoin(q, S, x, y0, y1, s, { w: 0.75, h: 0.42, d: 0.08 }); eaves(q, L, 25.65, 0.9, 0.7, -0.8, 'metal#7f858a');
};
const low6 = (xs: number[], door: number, shop: number[] = []): Hole[] => xs.map((x, i): Hole => (i === door ? { x, w: 1.9, lo: -1, hi: 4.3, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0.2, deep: 0.5 } : shop.includes(i) ? { x, w: 1.6, lo: 0.45, hi: 4.1, as: 'shop', kind: 'optician', m: 'metal#33363a', ring: 0.1 } : { x, w: 1.35, lo: 1.35, hi: 4.0, as: 'sash', m: S6, ring: 0.12, cols: 2, rows: 3 }));
export const Sb6 = house({
  key: 'sb6', house: 'w183923601', photos: ['kartaview:2480192617', 'kartaview:2480192937', 'kartaview:2480193881', 'commons:Wien 01 Schwarzenbergstraße a.jpg'], top: 25.65, foot: 6.2, wall: P6, trim: P6b, rough: P6, base: P6, sashes: S6, ground: { course: 0.46, len: 1.7, deep: 0.08, from: 0.95, to: 5.5, foot: [0.95, 0.12, '#a3a19d'] },
  sides: [
    { edges: [9], L: 17.76, x: S6x, holes: low6(S6x, 3), draw: (q, L) => front6(q, L, S6x, [[L, -1]]) },
    { edges: [8, 7, 6, 5, 4, 3, 2], L: 5.06, x: [], rows: { 1: { y: [6.2, 6.21] }, 2: { y: [6.21, 6.22] }, 3: { y: [6.22, 6.23] }, 4: { at: [] } }, ground: { course: 0, foot: undefined }, draw: (q, L) => {
      const S = P6b, c = L / 2, d = drum(q, { c, half: c, sag: 2.13, n: 9, y0: -0.6, y1: 19.5, floors: [[1.2, 4.1], ...F6], wall: P6, trim: S, sash: S6, glass: { 1: 0.62, 4: 0.78, 7: 0.62 }, cols: 1, rows: 3, smooth: 2 });
      d.rim(-0.6, 0.95, 0.12, '#a3a19d'); d.rim(5.55, 5.8, 0.2); d.rim(5.8, 6.15, 0.3); d.rim(9.9, 10.3, 0.18); d.rim(10.3, 10.7, 0.62); d.rim(15.25, 15.45, 0.14); d.rim(15.45, 15.75, 0.32); d.rim(18.9, 19.15, 0.14); d.rim(19.15, 19.6, 0.4);
      for (const [y, e] of [[10.7, 0.5], [19.6, 0.2]] as const) { d.each((p, l) => { p.balustrade(S, 0, l, y, 0.85, -0.02, 0.24, 0.2); }, e); d.each((p, l, i) => { if (i % 2 === 0) p.box(S, l / 2 - 0.14, l / 2 + 0.14, y, y + 0.88, -0.17, 0.13, true); if (y > 19 && i % 2 === 0) vase(p, DARK, l / 2, y + 0.9, -0.02, 0.6); }, e); }
      d.each((p, l, i) => { if (i % 3 !== 1) for (const [a, b] of [[7.0, 9.6], [11.6, 15.0], [16.1, 18.7]]) p.box(S, l * 0.2, l * 0.8, a, b, 0, 0.07, true); if (i % 3 === 1) for (const [lo, hi] of F6) { p.box(S, 0.04, l - 0.04, hi + 0.08, hi + 0.26, 0, 0.12, true); p.box(S, 0.04, l - 0.04, lo - 0.16, lo - 0.04, 0, 0.1, true); } for (let y = 1.15; y < 5.3; y += 0.46) if (i % 3 !== 1) p.box(P6, 0, l, y, y + 0.38, 0, 0.06, true); });
      // over the turret the corner is cut off straight; the roof of the survey still follows the round, so a thin round eave with a closed underside carries it
      const w = [{ x: c, w: 1.2, lo: 20.45, hi: 22.65 }]; q.box(P6, -0.2, L + 0.2, 19.3, 20.3, -0.3, 0.02); high(q, P6, -0.25, L + 0.25, 20.0, 25.7, w, 0.22); q.pane(w[0], -0.18, S6, 2, 2, 0.07); hood(q, S, P6, c, 22.65, 'slab', { half: 0.9, h: 0.24, relief: false }); for (const s of [0, 1]) quoin(q, S, s ? L : 0, 20.4, 23.5, s ? -1 : 1, { w: 0.7, h: 0.42, d: 0.08 });
      const e = drum(q, { c, half: c + 0.12, sag: 2.25, n: 9, y0: 25.0, y1: 25.02, floors: [], wall: S, trim: S, sash: S6, glass: {} }), h = c + 0.14, g = 2.27, r = (h * h + g * g) / (2 * g), arc = bow(c, g - r, r, 180 - (Math.acos(h / r) * 180) / Math.PI, (Math.acos(h / r) * 180) / Math.PI, 18);
      for (let i = 0; i < 18; i++) q.quad(S, [arc[i][0], 24.98, 0], [arc[i + 1][0], 24.98, 0], [arc[i + 1][0], 24.98, arc[i + 1][1]], [arc[i][0], 24.98, arc[i][1]]);
      e.rim(24.98, 25.2, 0.04); e.rim(25.2, 25.45, 0.16); e.rim(25.45, 25.72, 0.3, 'metal#7f858a');
    } },
    { edges: [1, 0], L: 28.82, x: W6x, holes: low6(W6x, 3, [5, 6, 7]), names: [[18.6, 'STADTOPTIK', 'optician']], draw: (q, L) => front6(q, L, W6x, [[0, 1], [L, -1]]) },
  ],
  rows: plainRow([[6.2, 10.6, 6.8, 9.3], [10.6, 15.65, 11.75, 14.2], [15.65, 20.1, 16.35, 18.6], [20.1, 25.65, 20.8, 22.65]], { w: 1.25, frame: 0.14, sash: [2, 3], sill: false, face: 'joints', course: 0.46, len: 60, deep: 0.018 }, [{ len: 1.7, deep: 0.07, frame: 0.08 }, {}, {}, { w: 1.15, sash: [2, 2] }]),
  members: [{ is: 'cornice', line: [0, 2], y: [5.75, 6.25], d: 0.34, under: 'none' }, { is: 'cornice', line: [0, 2], y: [9.95, 10.7], d: 0.46, under: 'teeth' }, { is: 'belt', line: [0, 2], y: [15.5, 15.75], d: 0.16 }, { is: 'cornice', line: [0, 2], y: [19.85, 20.2], d: 0.28, under: 'none' }, { is: 'cornice', line: [0, 2], y: [23.8, 25.65], d: 0.95, under: 'corbels', step: 0.6 }],
});

// ---------------------------------------------------------------- Schwarzenbergstraße 1 to 3: yellow, bands of ashlar up to the main storey, gables on scrolls, a bay of three storeys on the south side over the green awnings of a pub

const Y1: Mat = '#ccb98d', Y1b: Mat = '#d2c096', S1: Mat = 'sash#5b564c', PUB: Mat = 'metal#23382f';
const front1 = (q: Part, L: number, xs: number[], o: { quoins?: Array<[number, 1 | -1]>; low?: boolean } = {}): void => {
  const S = Y1b; for (const x of xs) {
    q.box(S, x - 0.88, x + 0.88, 6.95, 7.12, 0, 0.18, true); q.prism(S, [[x - 0.17, 9.52], [x + 0.17, 9.52], [x + 0.24, 10.1], [x - 0.24, 10.1]], 0, 0.2); q.detail(0.1, () => scrolls(q, S, x - 0.5, x + 0.5, 10.32, 0.26));
    for (const s of [-1, 1]) { bracket(q, S, x + s * 0.82, 14.45, 15.1, 0, 0.36, 0.2); q.box(S, x + s * 0.82 - 0.09, x + s * 0.82 + 0.09, 11.9, 14.45, 0, 0.1); } q.box(S, x - 1.08, x + 1.08, 15.1, 15.32, 0, 0.44, true); q.box(S, x - 1.16, x + 1.16, 15.32, 15.44, 0, 0.52, true); field(q, S, x - 0.62, x + 0.62, 14.62, 14.98, 0.05, 0.05); q.box(S, x - 0.86, x + 0.86, 11.68, 11.86, 0, 0.2, true);
    // storey with gables broken by a shell, on hanging scrolls
    for (const s of [-1, 1]) bracket(q, S, x + s * 0.92, 18.35, 19.3, 0, 0.36, 0.2); q.box(S, x - 1.12, x + 1.12, 19.3, 19.44, 0, 0.42, true); gable(q, S, Y1, x, 19.34, 1.12, 0.5, 0.42); q.detail(0.1, () => stucco(q, S, x, 19.15, 0.45)); q.box(S, x - 0.9, x + 0.9, 16.3, 16.6, 0, 0.24, true);
    if (!o.low) { q.box(S, x - 0.74, x + 0.74, 21.0, 21.16, 0, 0.16, true); q.detail(0.1, () => stucco(q, S, x, 23.75, 0.55)); }
  }
  for (const [x, s] of o.quoins ?? []) for (const [y0, y1] of [[11.2, 15.6], [16.2, 20.3], [21.0, 23.6]]) if (!o.low || y0 < 20) quoin(q, S, x, y0, y1, s, { w: 0.85, h: 0.4, d: 0.08 }); if (!o.low) eaves(q, L, 25.6, 0.95, 0.45, -0.8, 'metal#6f7674');
};
const low1 = (xs: number[], as: Record<number, Hole['kind'] | 'door'> = {}): Hole[] => xs.map((x, i): Hole => { const k = as[i]; return k === 'door' ? { x, w: 1.8, lo: -1, hi: 4.0, as: 'door', m: OAK, light: 'glass', ring: 0.16, deep: 0.45 } : k ? { x, w: 1.9, lo: 0.4, hi: 4.0, as: 'shop', kind: k, m: 'metal#33302c', ring: 0.06 } : { x, w: 1.35, lo: 1.3, hi: 4.0, as: 'sash', m: S1, ring: 0.1, cols: 2, rows: 2 }; });
const X10 = even(1.7, 33.4, 12), X0 = even(1.6, 18.2, 7), X15 = [1.6, 4.6, 7.6], ANN = [1.95, 4.8], pub = (xs: number[]): Hole[] => xs.map((x) => ({ x, w: 1.9, lo: 0.4, hi: 4.0, as: 'glazed', kind: 'bar', m: PUB, ring: 0.06 }));
const shade = (q: Part, x0: number, x1: number, name?: string): void => { awning(q, { m: 'cloth#2f6b58', d: 1.6, drop: 0.95, valance: 0.3, cheeks: true }, x0, x1, 5.1, 0.05); if (name) letters(q, '#dfe3da', name, (x0 + x1) / 2, 4.0, 0.2, 1.7, x1 - x0 - 0.6, 0.01, true); };
const flat1 = (edge: number, L: number, xs: number[], o: Parameters<typeof front1>[3] = {}, holes: Hole[] = [], more: Partial<Side> = {}): Side => ({ edges: [edge], L, x: xs, holes, draw: (q, l) => front1(q, l, xs, o), ...more });
const cap1 = (q: Part, L: number): void => { const S = Y1b; q.box(S, -0.1, L + 0.1, 19.95, 20.2, -0.2, 0.28, true); q.box(S, -0.2, L + 0.2, 20.2, 20.42, -0.3, 0.4, true); if (L > 3) { q.balustrade(S, 0.35, L - 0.35, 20.42, 0.85, 0.12, 0.26, 0.22); for (const v of [0.2, L / 2, L - 0.2]) q.box(S, v - 0.2, v + 0.2, 20.42, 21.34, -0.06, 0.3, true); } else q.balustrade(S, 0.1, L - 0.1, 20.42, 0.85, 0.12, 0.26, 0.22); };
export const Sb1 = house({
  key: 'sb1', house: 'r121008', photos: ['commons:Wien 01 Schwarzenbergstraße a.jpg', 'kartaview:2480192617', 'kartaview:2480192937'], top: 25.6, foot: 6.35, wall: Y1, trim: Y1b, rough: Y1, base: Y1, sashes: S1, ground: { course: 0.44, len: 60, deep: 0.08, from: 0.8, to: 5.7, foot: [0.8, 0.12, '#a89c80'] },
  sides: [
    flat1(15, 9.28, X15, { quoins: [[0, 1]] }, low1(X15, { 0: 'generic', 1: 'door' })), flat1(14, 3.01, [1.5], {}, low1([1.5])), flat1(13, 2.45, []), flat1(12, 2.84, [1.42], {}, low1([1.42], { 0: 'art' }), { names: [[1.42, 'REINHOLD ENTZMANN & SOHN', 'art']] }), flat1(11, 2.92, []),
    flat1(10, 35.09, X10, { quoins: [[0, 1]] }, low1(X10, { 4: 'restaurant', 5: 'restaurant', 6: 'restaurant', 8: 'fashion', 7: 'door', 9: 'fashion', 11: 'hair' }), { names: [[15.4, 'GRAPPINO', 'restaurant'], [27.4, 'PRONUPTIA', 'fashion'], [33.4, 'KASTOR & POLLUX', 'hair']] }), flat1(9, 2.04, []),
    { ...flat1(8, 5.26, [2.63], { quoins: [[0, 1], [5.26, -1]] }, pub([2.63])) }, { ...flat1(7, 4.69, [2.5], { quoins: [[0, 1]] }, pub([2.5])), draw: (q, L) => { front1(q, L, [2.5], { quoins: [[0, 1]] }); shade(q, 0.35, L - 0.1, 'FLANAGANS'); } },
    { ...flat1(6, 2.32, [1.16], { low: true }, []), draw: (q, L) => { front1(q, L, [], { low: true }); q.box(Y1b, 0.6, 1.72, 11.68, 11.86, 0, 0.2, true); q.box(Y1b, 0.55, 1.77, 14.6, 14.8, 0, 0.25, true); cap1(q, L); } },
    { ...flat1(5, 6.75, ANN, { low: true, quoins: [[0, 1], [6.75, -1]] }, pub(ANN)), draw: (q, L) => { front1(q, L, ANN, { low: true, quoins: [[0, 1], [L, -1]] }); shade(q, 0.4, L - 0.4, "FLANAGAN'S"); cap1(q, L); } },
    { ...flat1(4, 1.88, [], { low: true }), draw: (q, L) => cap1(q, L) },
    flat1(3, 5.73, [3.3], {}, low1([3.3])), flat1(2, 5.25, [2.6], { quoins: [[5.25, -1]] }, low1([2.6])), flat1(1, 1.79, []), flat1(0, 19.82, X0, { quoins: [[0, 1], [19.82, -1]] }, low1(X0, { 3: 'door' })),
  ],
  rows: [...plainRow([[6.35, 11.15, 7.2, 9.5], [11.15, 16.05, 11.95, 14.4], [16.05, 20.8, 16.7, 18.95]], { w: 1.25, frame: 0.15, sash: [2, 2], sill: false }, [{ face: 'joints', course: 0.44, len: 60, deep: 0.08, frame: 0.05 }, {}, {}]).map((r, i) => (i === 2 ? { ...r, lines: [0, 1, 2, 3, 4, 5, 6, 7, 8, 12, 13, 14, 15] } : r)), ...plainRow([[16.05, 20.4, 16.7, 18.95]], { lines: [9, 10, 11], w: 1.25, frame: 0.15, sash: [2, 2], sill: false }), ...plainRow([[20.8, 25.6, 21.25, 23.2]], { lines: [0, 1, 2, 3, 4, 5, 6, 7, 8, 12, 13, 14, 15], w: 1.2, frame: 0.17, sash: [2, 2], sill: false })],
  members: [{ is: 'cornice', y: [6.0, 6.45], d: 0.3, under: 'none' }, { is: 'cornice', y: [10.55, 11.15], d: 0.44, under: 'none' }, { is: 'belt', y: [15.75, 15.95], d: 0.12 }, { is: 'cornice', line: [0, 1, 2, 3, 4, 5, 6, 7, 8, 12, 13, 14, 15], y: [20.55, 20.9], d: 0.26, under: 'none' }, { is: 'cornice', line: [0, 1, 2, 3, 4, 5, 6, 7, 8, 12, 13, 14, 15], y: [24.1, 25.6], d: 1.0, under: 'corbels', step: 0.72 }],
});

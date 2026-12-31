import type { Pt2 } from '../../../types';
import type { Mat, Part } from '../../heroes/iconicKit';
import { armLamp, cloth, downpipe, hanging, jointed, koellnRims, koellnStoreys, menu, steps, upright, type Koelln } from './biberKoelln';
import { letters, type Hole } from './herrengassePieces';
import { house, type Bay } from './viertelKit';

/** Köllnerhofgasse 4 / Grashofgasse 2, a house of the old Köllnerhof (about 1795), pale, two storeys in thin joints, carved fields under the top windows, round corner over a square ground floor. After photographs. See photos.md. */

const W: Mat = '#d0ccbf', T: Mat = '#bfb3a0', T2: Mat = '#a3957f', J: Mat = '#98917f', G: Mat = '#bcb3ab', G2: Mat = '#a89f97', LEAD: Mat = 'metal#77756f', DARK: Mat = 'metal#2c2927', WOOD: Mat = 'sash#3b2a20', WHITE: Mat = '#dcdcdb';
const LG = 19.73, LK = 34.92, K: Koelln = { W, T, T2, J, sash: 'sash#dedcd5', lead: LEAD, carved: true, ledge: 4.5, rows: [[5.72, 8.0], [9.82, 11.85], [13.62, 15.35], [17.12, 18.4]], belt: [12.35, 12.75], eave: [19.1, 20.12], w: 1.2 };
const XG = [2.0, 5.1, 8.2, 11.3, 14.4, 17.45], XK = Array.from({ length: 11 }, (_, i) => 2.2 + i * 3.05);
// the corner: arc of 0.75 m from the end of one wall to the start of the other, in metres of the side on Grashofgasse
const A = 19.29, R = 0.75, B = 0.45, TURN = 91.2, arc = (d: number): Pt2 => [A + Math.sin((d * Math.PI) / 180) * R, -R + Math.cos((d * Math.PI) / 180) * R], ARC = Array.from({ length: 9 }, (_, i) => arc((TURN * i) / 8));
const corner = (q: Part): void => {
  for (let i = 0; i < 8; i++) q.on(ARC[i], ARC[i + 1], (p, l) => { p.flat(W, 0, l, K.ledge, 20, 0); p.detail(0.03, () => { for (let y = K.ledge + 0.34; y < K.belt[0] - 0.1; y += 0.425) p.box(J, 0, l, y - 0.016, y + 0.016, 0, 0.004); }); });
  // where the round wall stands behind the square ground floor
  const lo = arc(TURN / 2), e: Pt2 = [LG + 0.1, 0.12]; q.quad(LEAD, [A - 0.1, 4.6, 0.1], [e[0], 4.6, e[1]], [lo[0], 4.62, lo[1]], [A - 0.1, 4.62, -0.02]); const f = arc(TURN), g: Pt2 = [f[0] + 0.12, f[1]]; q.quad(LEAD, [e[0], 4.6, e[1]], [g[0] + 0.05, 4.6, g[1]], [f[0], 4.62, f[1]], [lo[0], 4.62, lo[1]]);
};
const low = (q: Part, L: number, o: Array<{ x: number; w: number; hi: number }>): void => { jointed(q, L, o, G2, '#99918a'); steps(q, o); };
const pipe = (q: Part, x: number): void => downpipe(q, x, 0.1, 19.2);
// ---- Grashofgasse: pancake restaurant under an awning, window and recessed door at the corner
const BG: Bay[] = [2.55, 4.85, 7.15, 9.45, 11.75].map((x, i): Bay => ({ x, w: 1.35, hi: 3.0, lo: i % 2 ? 0.05 : 0.75, kind: 'food', m: WOOD, n: 2, doors: i % 2 ? [0, 1] : [], unit: [0.8, 12.6], z: -0.22 })), HG: Hole[] = [{ x: 14.4, w: 1.45, lo: 0.95, hi: 3.05, as: 'shop', kind: 'food', m: DARK, cols: 1, ring: 0, deep: 0.3 }, { x: 17.45, w: 1.3, lo: -0.6, hi: 3.15, as: 'door', m: DARK, light: 'glass', deep: 0.7, ring: 0 }] as Hole[];
const grashof = (q: Part): void => {
  koellnStoreys(q, K, 0, A, XG, 2); corner(q); koellnRims(q, K, [[0, 0], [A, 0], ...ARC.slice(1), [ARC[8][0], ARC[8][1] - 0.01]], [[0, 0], [LG, 0]]); low(q, LG, [...BG, ...HG]); pipe(q, 12.95);
  cloth(q, 0.7, 12.65, 3.75, 0.75, 1.05, 'cloth#26352d', 'cloth#26352d'); for (const x of [1.45, 3.7, 6.0, 8.3, 10.6]) { menu(q, x, 1.15, true); armLamp(q, x, 2.35); }
  // green board with a yellow rim, round sign on its arm
  q.box('#1f4a34', 3.6, 7.6, 3.98, 4.42, 0.14, 0.2, true); for (const x of [3.6, 7.6]) q.arc('#1f4a34', x, 4.2, 0, 0.22, 0.14, 0.2, 0, Math.PI * 2, 14); q.box('#d9b64a', 3.6, 7.6, 3.99, 4.015, 0.2, 0.206); q.box('#d9b64a', 3.6, 7.6, 4.385, 4.41, 0.2, 0.206); letters(q, '#e3c45a', 'HEINDLS PALATSCHINKENKUCHL', 5.6, 4.2, 0.2, 0.206, 3.75, 0.008, true);
  hanging(q, 12.4, 3.85, 4.75, 0.35, 1.25, '#d8cfa9', (p, l) => { p.arc('#6d2f24', l / 2, 4.3, 0.4, 0.45, 0, 0.012, 0, Math.PI * 2, 20); letters(p, '#4a2c1c', 'CAFÉ', l / 2, 4.42, 0.14, 0.004, 0.5, 0.006, true); letters(p, '#4a2c1c', 'RESTAURANT', l / 2, 4.22, 0.11, 0.004, 0.68, 0.006, true); });
  // boards with chalk writing on the pavement
  for (const [x, s] of [[3.7, 1], [8.35, -1], [10.55, 1]] as Array<[number, number]>) q.on([x - 0.3, 0.75 + s * 0.05], [x + 0.3, 0.75 - s * 0.05], (p, l) => { p.box(WOOD, 0, l, 0.03, 1.12, -0.03, 0.03, true); p.box('#26292a', 0.05, l - 0.05, 0.12, 1.04, 0.03, 0.034); p.detail(0.02, () => { for (let k = 0; k < 8; k++) p.box('#aeb0ad', 0.1, l - 0.12 - (k % 3) * 0.08, 0.24 + k * 0.095, 0.255 + k * 0.095, 0.034, 0.037); }); p.limb(WOOD, [0.05, 1.05, -0.03], [0.05, 0, -0.4], 0.018, 0.018, 4); p.limb(WOOD, [l - 0.05, 1.05, -0.03], [l - 0.05, 0, -0.4], 0.018, 0.018, 4); });
  // corner: glass plate beside the door, name of the lane, warm lamps
  q.box('#c9c8c4', 18.42, 19.1, 1.35, 2.6, 0.03, 0.05, true); q.prism('#33322f', [[18.62, 2.0], [18.72, 2.0], [18.8, 2.22], [18.75, 2.34]], 0.05, 0.054); q.prism('#a98a4a', [[18.8, 2.0], [18.93, 2.0], [18.75, 2.34], [18.71, 2.26]], 0.05, 0.055); q.box('#26304f', 18.4, 19.25, 3.62, 3.84, 0, 0.025); letters(q, '#dcdcd8', '1., Grashofgasse', 18.825, 3.73, 0.1, 0.026, 0.76, 0.004, false); q.box('metal#bfc0be', 16.5, 16.6, 2.55, 2.67, 0, 0.09, true);
};
// ---- Köllnerhofgasse: small shops, dark awning, restaurant with round arches
const ARCH = [20.5, 23.55, 26.6, 29.65, 32.7], BK: Bay[] = [
  { x: 2.2, w: 1.25, hi: 2.95, lo: 0.45, kind: 'fashion', m: 'sash#d5d2ca', n: 1 }, { x: 5.25, w: 1.2, hi: 3.3, kind: 'fashion', m: DARK, n: 1, doors: [0], z: -0.5 }, { x: 8.3, w: 1.25, hi: 3.3, lo: 0.5, kind: 'gift', m: 'sash#4b4036', n: 1, arch: true }, { x: 11.35, w: 1.3, hi: 3.1, kind: 'gift', m: DARK, n: 1, doors: [0] },
  { x: 15.0, w: 1.9, hi: 3.0, lo: 0.5, kind: 'food', m: WOOD, n: 2, unit: [14, 18.4] }, { x: 17.45, w: 1.3, hi: 3.0, kind: 'food', m: WOOD, n: 1, doors: [0], unit: [14, 18.4] },
  ...ARCH.map((x, i): Bay => ({ x, w: 1.3, hi: 3.15, lo: i === 1 ? 0.03 : 0.7, kind: 'food', m: 'sash#54392a', n: 1, doors: i === 1 ? [0] : [], arch: true, unit: [19.6, 33.6] })),
];
const koelln = (q: Part): void => {
  koellnStoreys(q, K, B, LK, XK, 0); koellnRims(q, K, [[B - 0.01, 0], [LK, 0]], [[0, 0], [LK, 0]]); low(q, LK, BK); pipe(q, 18.98); pipe(q, LK - 0.12);
  cloth(q, 1.45, 2.95, 3.5, 0.45, 0.6, 'cloth#2b3a63'); for (const x of [4.35, 6.2]) { q.box('metal#8f8d86', x - 0.24, x + 0.24, 1.4, 2.35, 0, 0.09, true); q.box('warm#e8d3a4', x - 0.2, x + 0.2, 1.45, 2.3, 0.09, 0.094); }
  q.box('#d6d5d0', 1.3, 3.1, 3.68, 4.1, 0.03, 0.08, true); q.box('#26304f', 0.12, 0.85, 3.62, 3.84, 0, 0.025); letters(q, '#dcdcd8', '1., Köllnerhofgasse', 0.485, 3.73, 0.08, 0.026, 0.66, 0.004, false);
  // white cloth in a quarter of a ball over a door
  { const c = 11.35, r = 0.95, n = 8, m = 4, P = (i: number, j: number): [number, number, number] => { const a = (i * Math.PI) / n, b = (j * Math.PI) / 2 / m; return [c - Math.cos(a) * r, 3.1 + Math.sin(b) * 0.95, 0.03 + Math.sin(a) * Math.cos(b) * r]; }; for (let i = 0; i < n; i++) { for (let j = 0; j < m; j++) { const s = (v: [number, number, number], k: number): [number, number, number] => { const b = (k * Math.PI) / 2 / m; return [c + (v[0] - c) * Math.cos(b), v[1], v[2]]; }; const a = s(P(i, j), j), b = s(P(i + 1, j), j), d = s(P(i + 1, j + 1), j + 1), e = s(P(i, j + 1), j + 1); q.quad(i % 2 ? 'cloth#d5d2c8' : 'cloth#cbc8bd', a, b, d, e); { const t = (v: [number, number, number]): [number, number, number] => [c + (v[0] - c) * 0.97, 3.1 + (v[1] - 3.1) * 0.97, v[2] * 0.97]; q.quad('cloth#8f8c83', t(e), t(d), t(b), t(a)); } } const a = P(i, 0), b = P(i + 1, 0); q.quad('cloth#d5d2c8', [a[0], 2.92, a[2]], [b[0], 2.92, b[2]], b, a); } }
  cloth(q, 13.7, 18.4, 3.85, 0.7, 1.1, 'cloth#24231f'); q.box('#24231f', 13.7, 18.4, 3.94, 4.22, 0, 0.12, true); for (const x of [14.0, 16.4, 18.25]) armLamp(q, x, 2.5);
  for (const x of ARCH.slice(0, -1).map((v) => v + 1.52)) { armLamp(q, x, 2.55); menu(q, x, 1.15); } for (const x of ARCH) { q.arc(G2, x, 2.5, 0.65, 0.72, 0, 0.012, 0, Math.PI, 16); q.box('#8d8a82', x - 0.75, x + 0.75, 0.38, 0.45, 0, 0.09, true); }
  // black plate of the restaurant, read along the lane
  hanging(q, 21.55, 4.95, 7.35, 0.5, 1.1, '#1d1d1f', (p, l) => { const up = (s: string, x: number, h: number, y: number, w: number): void => upright(p, x, y, (g) => letters(g, '#d9d4c4', s, 0, 0, h, 0.004, w, 0.006, false)); up('Cavaliere', l * 0.6, 0.24, 6.15, 1.7); up('Ristorante', l * 0.24, 0.13, 6.15, 1.1); });
};
export const KoellnVier = house({
  key: 'koelln4', house: 'context-721', photos: ['commons:Wien-Innenstadt, die Köllnerhofgasse.JPG', 'commons:Koellnerhofgasse4.jpg', 'commons:Wien08 075 (3156480641).jpg', 'commons:Wien 01 Köllnerhofgasse a.jpg', 'commons:Wien 01 Grashofgasse a.jpg', 'commons:Wien Zentrum ed 2009 PD a 20091007 066.JPG'], top: 20.1, foot: 4.5, wall: W, trim: T, base: G, sashes: 'sash#dedcd5', rows: [], members: [], ground: { foot: [0.01, 0.01, '#99918a'] },
  sides: [
    // blind wall towards the forecourt of the hotel, two empty frames for bills
    { edges: [8], L: 4.17, x: [], rise: [[0, 24.05, 4.17, 20.05, WHITE]], draw: (q, L) => { q.box(WHITE, 0, L, -0.9, 20.05, 0, 0.012); q.box('sash#6f6c60', 0.02, 0.5, 0, 6.0, 0.012, 0.09); q.box('#24493a', 0.5, L - 0.12, 0.9, 6.1, 0.012, 0.1, true); q.box('#b9c4c9', 0.68, L - 0.28, 3.55, 5.95, 0.1, 0.11); q.box('#a49fa0', 0.68, L - 0.28, 1.05, 3.45, 0.1, 0.11); q.box('metal#8d9092', 0.6, L - 0.2, 3.46, 3.54, 0.1, 0.14, true); } },
    { edges: [9], L: LG, x: [], bays: BG, holes: HG, draw: grashof },
    { edges: [0], L: 0.45, x: [], draw: (q, L) => { koellnRims(q, K, [], [[0, 0], [L, 0]]); q.box('#99918a', 0, L, -0.9, 0.42, 0, 0.035, true); } },
    { edges: [1], L: LK, x: [], bays: BK, draw: koelln },
  ],
});

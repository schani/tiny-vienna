import { Part, type Mat } from '../../heroes/iconicKit';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { oriel } from './bayKit';
import { letters, type Hole } from './herrengassePieces';
import { cartouche, high } from './kaerntnerPieces';
import { plainRow } from './krugerPieces';
import { corbels, field, IRON, OAK, railing, WHITE } from './ringPieces';
import { facing } from './ringSigns';
import { eaves, house } from './viertelKit';

/** Seilerstätte 2 to 10, the side of the old bastion street towards Singerstraße, after photographs of Commons and KartaView; see photos.md. */

/** a small white dormer with a rounded roof */
const lucarne = (q: Part, x: number, y: number, z: number, m: Mat = '#dcdad3', roof: Mat = 'metal#7c8583'): void => {
  q.box(m, x - 0.68, x + 0.68, y, y + 1.45, z - 2.6, z, true); q.box('#2f3336', x - 0.42, x + 0.42, y + 0.32, y + 1.36, z - 0.02, z + 0.012); q.pane({ x, w: 0.84, lo: y + 0.32, hi: y + 1.36 }, z + 0.02, WHITE, 2, 2, 0.05); q.box(m, x - 0.52, x + 0.52, y + 0.22, y + 0.32, z, z + 0.08, true);
  const n = 7, f = (k: number): [number, number] => [x - 0.82 + (1.64 * k) / n, y + 1.42 + 0.34 * Math.sin((k / n) * Math.PI)]; q.curve(() => { for (let k = 0; k < n; k++) { const [a, b] = [f(k), f(k + 1)]; q.quad(roof, [a[0], a[1], z + 0.16], [b[0], b[1], z + 0.16], [b[0], b[1], z - 2.7], [a[0], a[1], z - 2.7]); q.quad(m, [a[0], y + 1.36, z + 0.12], [b[0], y + 1.36, z + 0.12], [b[0], b[1], z + 0.12], [a[0], a[1], z + 0.12]); q.quad(roof, [b[0], b[1] - 0.07, z + 0.16], [b[0], b[1], z + 0.16], [a[0], a[1], z + 0.16], [a[0], a[1] - 0.07, z + 0.16]); } });
};

// ---------------------------------------------------------------- Seilerstätte 2 with An der Hülben 6: olive plaster with straw yellow strips, 1860; bays on brackets at both blunt corners

const H: Mat = '#bab298', HT: Mat = '#c9b78f', HS: Mat = '#c3b48f', X2 = [3.1, 6.55, 9.95, 13.3, 16.6, 20.3], XH = [1.75, 4.25, 6.75, 9.25, 11.6], WIDE = [0, 5];
const huel = (q: Part, L: number, xs: number[], wide: number[] = []): void => {
  for (const [i, x] of xs.entries()) {
    const w = wide.includes(i) ? 1.03 : 0.64; q.box(HT, x - w - 0.42, x + w + 0.42, 4.4, 5.05, 0, 0.05);
    // first floor: strips beside the window up to the cornice, second floor: strips under the ledge, a panel below
    for (const s of [-1, 1]) { q.box(HT, x + s * (w + 0.26) - 0.2, x + s * (w + 0.26) + 0.2, 5.62, 8.55, 0, 0.07, true); q.box(HT, x + s * (w + 0.26) - 0.24, x + s * (w + 0.26) + 0.24, 8.4, 8.55, 0, 0.11, true); q.box(HT, x + s * (w + 0.22) - 0.16, x + s * (w + 0.22) + 0.16, 9.2, 12.75, 0, 0.07, true); }
    q.box(HT, x - w - 0.06, x + w + 0.06, 8.12, 8.55, 0, 0.05); q.box(HT, x - w - 0.06, x + w + 0.06, 12.17, 12.75, 0, 0.05); field(q, HT, x - w, x + w, 9.35, 9.85, 0.1, 0.05); q.box(HT, x - w - 0.1, x + w + 0.1, 9.98, 10.1, 0, 0.12, true);
    for (const [y, d] of [[12.75, 0.24], [16.35, 0.2], [19.62, 0.18]] as const) { const o = y < 13 ? w + 0.5 : w + 0.3; q.box(HT, x - o, x + o, y, y + 0.09, 0, d * 0.7, true); q.box(HT, x - o - 0.06, x + o + 0.06, y + 0.09, y + 0.18, 0, d, true); q.box('metal#8b8f84', x - o - 0.07, x + o + 0.07, y + 0.18, y + 0.2, 0, d + 0.02, true); }
    for (const [a, b] of [[16.0, 16.35], [19.35, 19.62]] as const) q.box(HT, x - w - 0.14, x + w + 0.14, a, b, 0, 0.045); }
  eaves(q, L, 23.8, 0.75, 0.35, -0.7, 'metal#7c8583');
};
/** the bay of a blunt corner, three storeys on two brackets, its cornices and pilaster strips */
const corner2 = (q: Part, L: number): void => {
  const c = L / 2; oriel(q, { c, half: 1.12, out: 0.78, slant: 0.18, y0: 5.55, y1: 16.55, floors: [[5.95, 8.15], [10.1, 12.15], [14.05, 15.85]], wall: HS, trim: HT, sash: WHITE, w: 1.66, cols: 3, rows: 3, side: 0.36, ledges: false, more: (p, l) => { for (const [a, b] of [[5.6, 8.6], [9.6, 12.7], [13.95, 16.1]] as const) for (const x of [0.14, l - 0.14]) p.box(HT, x - 0.13, x + 0.13, a, b, 0, 0.05, true); for (const [a, b] of [[9.25, 9.8], [13.2, 13.75]] as const) field(p, HT, 0.3, l - 0.3, a, b, 0.08, 0.05); for (const y of [5.83, 9.98, 13.92]) p.box(HT, 0.2, l - 0.2, y, y + 0.12, 0, 0.09, true); } });
  const pts: Array<[number, number]> = [[c - 1.3, 0], [c - 1.12, 0.78], [c + 1.12, 0.78], [c + 1.3, 0]]; pts.slice(1).forEach((b, i) => q.on(pts[i], b, (p, l) => { for (const [y, h, d] of [[8.62, 0.34, 0.2], [9.0, 0.12, 0.12], [12.78, 0.28, 0.18], [13.1, 0.1, 0.1]]) p.box(HT, -0.06, l + 0.06, y, y + h, 0, d, true); }));
  for (const s of [-1, 1]) bracket(q, HT, c + s * 0.92, 4.35, 5.35, 0, 0.72, 0.36); for (const y of [16.35, 19.62]) { if (y > 17) { q.box(HT, c - 1.13, c + 1.13, y, y + 0.09, 0, 0.13, true); q.box(HT, c - 1.2, c + 1.2, y + 0.09, y + 0.18, 0, 0.18, true); } }
};
const ROW2 = plainRow([[5.6, 9.1, 5.95, 8.15], [9.1, 13.8, 10.1, 12.15], [13.8, 17.4, 14.05, 15.85], [17.4, 20.6, 17.65, 19.2], [20.6, 23.8, 20.85, 22.35]], { w: 1.24, frame: 0.12, sash: [2, 3] }, [{ face: 'joints', course: 0.3, len: 50, deep: 0.03, frame: 0.05 }, { frame: 0.05, sill: false }]), BAY = { w: 1.66, sash: [3, 3] as [number, number] }, wide = Object.fromEntries([1, 2, 3, 4, 5].map((r) => [r, { bays: { 0: { w: 2.05, sash: [3, 3] as [number, number] }, 5: { w: 2.05, sash: [3, 3] as [number, number] } } }])), blunt = { 1: null, 2: null, 3: null, 4: BAY, 5: BAY };
const low = (x: number, w: number, o: Partial<Hole>): Hole => ({ x, w, lo: 0.35, hi: 3.85, as: 'shop', kind: 'bar', m: 'sash#2c2a28', ring: 0.18, deep: 0.3, ...o });
const boards = (q: Part, x: number, w: number, s: string): void => { q.box('#1e1d1c', x - w / 2 + 0.05, x + w / 2 - 0.05, 2.95, 3.78, -0.24, -0.18, true); letters(q, '#dedad0', s, x, 3.42, 0.3, -0.175, w * 0.78, 0.004, true); };
export const Se2 = house({
  key: 'huel', house: 'context-349', photos: ['commons:An der Hülben 04.JPG', 'commons:Wien 01 An der Hülben a.jpg', 'kartaview:2476825497'], top: 23.8, foot: 5.6, wall: H, trim: HT, base: H, rough: '#aca48b', sashes: WHITE, ground: { course: 0.44, len: 1.3, deep: 0.05, from: 0.55, to: 4.25, foot: [0.5, 0.08, '#a9a28c'] },
  sides: [
    { edges: [10], L: 7.4, x: [2.3, 5.3], holes: [low(2.3, 1.3, { as: 'sash', lo: 1.2, hi: 3.3 }), low(5.3, 1.3, { as: 'sash', lo: 1.2, hi: 3.3 })], draw: (q, L) => huel(q, L, [2.3, 5.3]) },
    { edges: [11], L: 2.27, x: [], draw: (q, L) => huel(q, L, []) },
    { edges: [12], L: 3.06, x: [1.53], rows: blunt, holes: [low(1.53, 1.8, { kind: 'bar' })], draw: (q, L) => { huel(q, L, []); corner2(q, L); } },
    { edges: [13], L: 26.0, x: X2, rows: wide, holes: [low(3.1, 2.0, {}), low(6.55, 1.75, { as: 'glazed', lo: -1 }), low(9.95, 1.75, { kind: 'restaurant' }), low(13.3, 1.75, { as: 'glazed', kind: 'restaurant', lo: -1 }), low(16.6, 2.2, { as: 'door', lo: -1, m: OAK, deep: 0.45 }), low(20.3, 1.8, { as: 'glazed', kind: 'bank', lo: -1 })],
      draw: (q, L) => { huel(q, L, X2, WIDE); boards(q, 3.1, 2.0, "SEILER'S"); boards(q, 6.55, 1.75, "SEILER'S"); boards(q, 9.95, 1.75, 'GANKO'); boards(q, 13.3, 1.75, 'GANKO'); for (const x of X2) lucarne(q, x, 24.0, -0.55); q.box('#e4e2da', 18.42, 18.72, 3.55, 3.85, 0.05, 0.08, true); letters(q, '#24304c', '2', 18.57, 3.7, 0.2, 0.082, 0.2, 0.003, true); q.box('#24304c', 24.2, 25.1, 4.55, 4.78, 0, 0.03, true); letters(q, '#e6e6e2', 'Seilerstätte', 24.65, 4.66, 0.11, 0.032, 0.72, 0.003, true); q.box('#7d6438', 17.95, 18.45, 1.35, 1.6, 0.02, 0.05, true); } },
    { edges: [14], L: 3.14, x: [1.57], rows: blunt, holes: [low(1.57, 1.8, { kind: 'bank', lo: 0.2 })], draw: (q, L) => { huel(q, L, []); corner2(q, L); lucarne(q, 1.57, 24.0, -0.55); } },
    { edges: [15], L: 12.9, x: XH, holes: [low(1.75, 1.35, { as: 'glazed', kind: 'bank' }), ...[4.25, 9.25, 11.6].map((x) => low(x, 1.15, { as: 'sash', lo: 1.1, hi: 3.4, m: WHITE })), low(6.75, 1.35, { as: 'door', lo: -1, hi: 3.4, m: OAK, light: 'glass' })], draw: (q, L) => { huel(q, L, XH); for (const x of [1.75, 4.6, 7.6, 10.6]) lucarne(q, x, 24.0, -0.55); } },
  ],
  rows: ROW2,
  members: [{ is: 'cornice', y: [4.2, 4.42], d: 0.12, under: 'none' }, { is: 'cornice', y: [5.05, 5.62], d: 0.34, under: 'none' }, { is: 'cornice', y: [8.55, 9.15], d: 0.34, under: 'none' }, { is: 'belt', y: [9.88, 10.0], d: 0.07 }, { is: 'belt', y: [13.7, 13.86], d: 0.08 }, { is: 'belt', y: [17.32, 17.48], d: 0.08 }, { is: 'belt', y: [20.52, 20.68], d: 0.08 }, { is: 'cornice', y: [22.75, 23.8], d: 0.72, under: 'none' }],
});

// ---------------------------------------------------------------- Seilerstätte 6: the flank of Singerstraße 30, rose plaster of about 1950; a bay through five storeys on a slanting foot

const RO: Mat = '#cbbfb4', RT: Mat = '#d6cfc6', X6 = [2.0, 5.1, 8.75];
const list6: Array<[number, number, number, number]> = [[4.05, 7.4, 4.95, 6.6], [7.4, 10.7, 8.2, 9.85], [10.7, 13.7, 11.4, 13.05], [13.7, 16.7, 14.4, 16.05], [16.7, 19.7, 17.4, 19.05], [19.7, 24.8, 20.4, 22.05]];
const alt = (q: Part, x: number, w: number): void => { q.box('#dfe0dd', x - w / 2, x + w / 2, 2.4, 3.05, 0.02, 0.09, true); letters(q, '#2f5c92', 'ALTWAREN', x, 2.78, 0.26, 0.095, w * 0.8, 0.004, false); q.box('#2f5c92', x - w * 0.38, x + w * 0.38, 2.5, 2.54, 0.09, 0.094); };
export const Se6 = house({
  key: 'se6', house: 'context-259', photos: ['commons:Miethaus 20157 in A-1010 Wien.jpg', 'kartaview:2476825497'], top: 24.8, foot: 4.05, wall: RO, trim: RT, base: '#c3b7ac', sashes: WHITE, ground: { foot: [0.4, 0.05, '#a29a90'] },
  sides: [
    { edges: [2], L: 11.25, x: X6, rows: { 1: { bays: { 2: { w: 2.6, parts: 3, post: 0.32 } } }, ...Object.fromEntries([2, 3, 4, 5, 6].map((r) => [r, { bays: { 2: null } }])) },
      holes: [{ x: 2.0, w: 2.5, lo: 0.7, hi: 2.4, as: 'glazed', kind: 'antiques', m: WHITE, ring: 0 }, { x: 5.1, w: 2.5, lo: 0.7, hi: 2.4, as: 'glazed', kind: 'antiques', m: WHITE, ring: 0 }, { x: 8.0, w: 1.15, lo: -1, hi: 2.75, as: 'door', m: 'sash#5b4a3a', light: 'glass', ring: 0.08, deep: 0.4 }, { x: 10.0, w: 1.7, lo: 0.7, hi: 2.4, as: 'glazed', kind: 'antiques', m: WHITE, ring: 0 }] as Hole[],
      draw: (q, L) => { alt(q, 2.0, 2.5); alt(q, 5.1, 2.5); alt(q, 10.0, 1.7);
        const c = X6[2], W = 1.7, y0 = 7.75, D = 1.0; oriel(q, { c, half: W, out: D, slant: 0.35, y0, y1: 24.0, floors: list6.slice(1).map(([, , a, b]) => [a, b]), wall: RO, trim: RT, sash: WHITE, w: 2.1, cols: 3, rows: 1, side: 0, ledges: false, more: (p, l) => { for (const [, , a, b] of list6.slice(1)) { const [x0, x1] = [l / 2 - 1.05, l / 2 + 1.05]; for (const x of [x0 - 0.07, x1 + 0.07]) p.box(RT, x - 0.07, x + 0.07, a, b, 0, 0.05, true); p.box(RT, x0 - 0.14, x1 + 0.14, b, b + 0.14, 0, 0.06, true); p.box('metal#8a8782', x0 - 0.16, x1 + 0.16, a - 0.08, a, 0, 0.12, true); p.detail(0.05, () => p.box('metal#77746f', x1 + 0.05, x1 + 0.12, a - 0.62, a - 0.52, 0, 0.04)); } } });
        // the foot of the bay slants back to the wall
        const o: Array<[number, number]> = [[c - W - 0.35, 0], [c - W, D], [c + W, D], [c + W + 0.35, 0]], u: Array<[number, number]> = [[c - W + 0.1, 0], [c - W + 0.5, 0.06], [c + W - 0.5, 0.06], [c + W - 0.1, 0]]; o.slice(1).forEach((b, i) => { const a = o[i]; q.quad(RT, [u[i][0], y0 - 0.62, u[i][1]], [u[i + 1][0], y0 - 0.62, u[i + 1][1]], [b[0], y0 - 0.2, b[1]], [a[0], y0 - 0.2, a[1]]); });
        const top: Array<[number, number]> = [[c - W - 0.75, 0], [c - W - 0.3, D + 0.5], [c + W + 0.3, D + 0.5], [c + W + 0.75, 0]]; top.slice(1).forEach((b, i) => q.on(top[i], b, (p, l) => { p.box(RT, 0, l, 24.25, 24.8, -0.45, 0, true); })); q.quad('metal#7d807c', [top[0][0], 24.82, 0], [top[1][0], 24.82, top[1][1]], [top[2][0], 24.82, top[2][1]], [top[3][0], 24.82, 0]); eaves(q, L, 24.8, 0.6, 0.35, -0.6, 'metal#7d807c'); } },
    { edges: [3], L: 3.75, x: [1.7], rows: Object.fromEntries([1, 3, 4, 5, 6].map((r) => [r, null])), holes: [{ x: 1.95, w: 2.9, lo: 0.6, hi: 2.95, as: 'glazed', kind: 'fashion', m: 'sash#7b5a38', ring: 0, cols: 2 }] as Hole[], draw: (q, L) => { q.box('#c3b7aa', 0, L, 3.75, 4.05, 0, 0.12, true); q.limb('metal#77746f', [3.35, 4.1, 0.03], [3.35, 24.0, 0.03], 0.018, 0.018, 4); q.box('#24304c', 2.35, 3.1, 4.35, 4.58, 0, 0.03, true); letters(q, '#e6e6e2', 'Seilerstätte', 2.72, 4.46, 0.1, 0.032, 0.6, 0.003, true); eaves(q, L, 24.8, 0.6, 1.0, -0.6, 'metal#7d807c'); } },
  ],
  rows: plainRow(list6, { w: 1.2, frame: 0.12, sash: [2, 1] }, [{}, { bays: {} }]),
  members: [{ is: 'cornice', y: [24.05, 24.8], d: 0.6, under: 'blocks', step: 0.6 }],
});

// ---------------------------------------------------------------- Seilerstätte 8 and the narrow house beside it: grey plaster over a high ground floor of blocks with a portal; three windows close together over the portal, small ones under the eaves; the wall between both houses, which the survey lacks

const GR: Mat = '#b5ada5', GT: Mat = '#bfb8b0', ST: Mat = '#a19a90', X8 = [2.55, 5.0, 7.45], DB: Mat = 'sash#3a302b', TILE: Mat = 'tile#87604f';
const crown = (q: Part, x0: number, x1: number): void => { for (const [y, h, d] of [[6.7, 0.16, 0.12], [6.86, 0.24, 0.34], [7.1, 0.14, 0.48]]) q.box(ST, x0, x1, y, y + h, 0, d, true); q.box('metal#6f746f', x0, x1, 7.24, 7.29, 0, 0.52, true); };
const win8 = (x: number): Hole => ({ x, w: 1.1, lo: 2.3, hi: 4.1, as: 'sash', m: DB, ring: 0.14, cols: 2, rows: 2 });
const over8 = (q: Part, x: number): void => { for (const s of [-1, 1]) bracket(q, ST, x + s * 0.62, 4.2, 4.72, 0, 0.26, 0.15); q.box(ST, x - 0.85, x + 0.85, 4.72, 4.82, 0, 0.3, true); q.box(ST, x - 0.92, x + 0.92, 4.82, 4.92, 0, 0.38, true); q.box(ST, x - 0.78, x + 0.78, 2.08, 2.22, 0, 0.14, true); };
const eave8 = (q: Part, x0: number, x1: number, y: number): void => { q.box(GT, x0, x1, y - 0.75, y - 0.45, 0, 0.14, true); q.box(GT, x0, x1, y - 0.45, y - 0.12, 0, 0.42, true); q.box('metal#7d6a5e', x0, x1, y - 0.12, y, 0, 0.6, true); };
export const Se8 = house({
  key: 'se8', house: 'context-268', photos: ['kartaview:2476825497', 'commons:Miethaus 20157 in A-1010 Wien.jpg', 'kartaview:2476825865'], top: 19.1, foot: 7.1, wall: GR, trim: GT, base: ST, rough: ST, sashes: DB, ground: { trim: ST, course: 0.52, len: 1.25, deep: 0.08, from: 0.7, to: 6.6, foot: [0.7, 0.12, '#8d877e'] },
  sides: [{ edges: [2], L: 9.99, x: X8, holes: [win8(1.75), { x: 5.0, w: 1.95, lo: -1, hi: 3.7, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0.2, wedge: 0.3, deep: 0.55 }, win8(8.25)],
    draw: (q, L) => {
      over8(q, 1.75); over8(q, 8.25); crown(q, 0, L);
      for (const s of [-1, 1]) { q.box(ST, 5 + s * 1.42 - 0.24, 5 + s * 1.42 + 0.24, -0.6, 4.0, 0, 0.24, true); bracket(q, ST, 5 + s * 1.42, 4.0, 4.75, 0, 0.5, 0.36); } q.box(ST, 3.2, 6.8, 4.75, 4.98, 0, 0.6, true); q.prism(ST, [[3.15, 4.98], [6.85, 4.98], [5, 5.95]], 0, 0.3); q.prism(ST, [[3.05, 4.98], [5, 5.98], [5, 6.16], [3.05, 5.14]], 0, 0.7); q.prism(ST, [[5, 5.98], [6.95, 4.98], [6.95, 5.14], [5, 6.16]], 0, 0.7); q.quad('metal#7c8587', [3.05, 5.1, 0.72], [5, 6.16, 0.72], [5, 6.3, 0], [3.05, 5.24, 0]); q.quad('metal#7c8587', [5, 6.16, 0.72], [6.95, 5.1, 0.72], [6.95, 5.24, 0], [5, 6.3, 0]);
      // the sill of the first floor on consoles, a shield in its middle
      q.box(GT, X8[0] - 0.9, X8[2] + 0.9, 8.35, 8.6, 0, 0.3, true); for (const x of [2.0, 3.75, 6.25, 8.0]) bracket(q, GT, x, 7.6, 8.35, 0, 0.26, 0.24); cartouche(q, GT, 5.0, 7.95, 0.62, 0.12); for (const x of X8) for (const [a, b] of [[8.6, 11.75], [12.7, 15.85]]) { for (const s of [-1, 1]) q.box(GT, x + s * 0.72 - 0.08, x + s * 0.72 + 0.08, a, b, 0, 0.05, true); q.box(GT, x - 0.8, x + 0.8, b - 0.14, b, 0, 0.06, true); } q.box(GT, X8[0] - 0.8, X8[2] + 0.8, 12.55, 12.7, 0, 0.14, true);
      eave8(q, -0.1, L, 19.1);
      // the wall between this house and the next, 5.5 m wide and 8 m deep
      const W = 5.52; q.quad(GR, [L, 7.0, 0], [L + W, 7.0, 0], [L + W, 17.4, 0], [L, 17.4, 0]); for (let y = -0.6, k = 0; y < 6.7; y += 0.52, k++) for (let x = L - (k % 2 ? 0.62 : 0); x < L + W; x += 1.25) q.box(ST, Math.max(L, x + 0.02), Math.min(L + W, x + 1.23), y, y + 0.5, 0, 0.08); q.quad('#8d877e', [L, -0.6, 0], [L + W, -0.6, 0], [L + W, 7.0, 0], [L, 7.0, 0]); crown(q, L, L + W); q.box(ST, L, L + W, -0.6, 0.7, 0, 0.12, true);
      q.quad(TILE, [L, 17.4, 0.5], [L + W, 17.4, 0.5], [L + W, 20.2, -3.6], [L, 20.2, -3.6]); q.quad(TILE, [L + W, 17.4, -7.8], [L, 17.4, -7.8], [L, 20.2, -3.6], [L + W, 20.2, -3.6]); eave8(q, L, L + W, 17.42); q.quad(GR, [L + W, 7.0, 0], [L + W, 7.0, -7.8], [L + W, 17.4, -7.8], [L + W, 17.4, 0]); q.tri(GR, [L + W, 17.4, 0.4], [L + W, 17.4, -7.8], [L + W, 20.2, -3.6]); q.tri(GR, [L, 17.4, -7.8], [L, 17.4, 0.4], [L, 20.2, -3.6]);
      // the board of the garage
      q.limb(IRON, [L + 3.0, 4.6, 0.05], [L + 3.0, 4.6, 1.35], 0.025, 0.025, 5); facing(q, L + 3.0, 0.2, 1.3, (p, l) => { p.box('#e6e6e2', 0, l, 2.95, 4.5, -0.05, 0, true); p.box('#2a57a5', 0.12, l * 0.55, 3.85, 4.4, 0, 0.005); letters(p, '#f0f0ee', 'P', 0.12 + (l * 0.55 - 0.12) / 2, 4.12, 0.42, 0.007, 0.4, 0.003, false); letters(p, '#26282b', 'SEILERSTÄTTEN', l / 2, 3.66, 0.1, 0.003, l * 0.84, 0.003, false); letters(p, '#26282b', 'GARAGE', l / 2, 3.42, 0.22, 0.003, l * 0.84, 0.003, false); p.box('#c33a2c', 0.02, l - 0.02, 2.97, 3.2, 0, 0.005); letters(p, '#f0f0ee', 'AUTOPFLEGE', l / 2, 3.08, 0.11, 0.007, l * 0.8, 0.003, false); });
    } }],
  rows: plainRow([[7.1, 12.4, 8.6, 11.6], [12.4, 16.2, 12.7, 15.7], [16.2, 19.1, 16.85, 17.9]], { w: 1.28, frame: 0, sill: false, sash: [2, 3] }, [{}, {}, { sash: [2, 1], frame: 0.1, w: 1.0 }]),
  members: [],
});
export const Se8b = house({
  key: 'se8b', house: 'context-266', photos: ['commons:Miethaus 20157 in A-1010 Wien.jpg', 'kartaview:2476825497'], top: 16.4, foot: 7.1, wall: '#b3aba3', trim: GT, base: ST, rough: ST, sashes: DB, ground: { trim: ST, course: 0.52, len: 1.25, deep: 0.08, from: 0.7, to: 6.6, foot: [0.7, 0.12, '#8d877e'] },
  sides: [{ edges: [5], L: 6.0, x: [2.3], holes: [win8(1.6), { x: 4.0, w: 2.3, lo: -1, hi: 3.1, as: 'door', m: 'metal#6d7072', ring: 0.1, deep: 0.5 }], draw: (q, L) => { over8(q, 1.6); crown(q, 0, L); eave8(q, 0, L + 0.05, 16.4); q.box(GT, 1.55, 3.05, 7.7, 7.85, 0, 0.16, true); q.box(GT, 1.6, 3.0, 11.2, 11.35, 0, 0.1, true); } }],
  rows: plainRow([[7.1, 11.0, 7.85, 9.6], [11.0, 14.0, 11.35, 13.15], [14.0, 16.4, 14.4, 15.3]], { w: 1.1, frame: 0.1, sash: [2, 3], sill: false }, [{}, {}, { w: 0.95, sash: [2, 1] }]),
  members: [],
});

// ---------------------------------------------------------------- Seilerstätte 10: beige plaster of the 1950s; the middle stands out over the pavement, glass doors with low rails beside it

const BE: Mat = '#cdc1af', BT: Mat = '#b9ad9b', P0 = 5.4, P1 = 16.8, X10 = [2.75, 8.1, 13.6, 19.9], OUT = 0.95;
const list10: Array<[number, number, number, number]> = [0, 1, 2, 3, 4, 5].map((i) => { const y = 4.1 + i * 3.25; return [y, i === 5 ? 24.1 : y + 3.25, y + 0.95, y + 2.5]; });
const french = [2, 3, 4, 5, 6], leaf = { lo: 0, hi: 0 };
export const Se10 = house({
  key: 'se10', house: 'context-290', photos: ['kartaview:2476825497', 'kartaview:2476825865', 'commons:Wien 01 Seilerstätte a.jpg'], top: 24.1, foot: 4.1, wall: BE, trim: BT, base: '#c6baa7', sashes: WHITE, ground: { foot: [0.4, 0.04, '#948b7e'] },
  sides: [{ edges: [2], L: 23.12, x: X10, rows: { 1: { bays: { 1: null, 2: null } }, ...Object.fromEntries(french.map((r) => { const y = list10[r - 1][0], b = { ...leaf, lo: y + 0.3, hi: y + 2.55, w: 1.3 }; return [r, { bays: { 0: b, 1: null, 2: null, 3: b } }]; })) },
    holes: [{ x: 2.6, w: 4.2, lo: 0.5, hi: 3.1, as: 'glazed', kind: 'restaurant', m: 'metal#2d2c2b', ring: 0 }, { x: 6.9, w: 1.5, lo: -1, hi: 3.0, as: 'door', m: 'metal#55524e', light: 'glass', ring: 0, deep: 0.7 }, { x: 10.6, w: 3.6, lo: 0.5, hi: 3.1, as: 'glazed', kind: 'florist', m: 'metal#3f4f45', ring: 0 }, { x: 14.7, w: 2.7, lo: -1, hi: 3.1, as: 'door', m: 'metal#6d7072', ring: 0, deep: 0.8 }, { x: 19.9, w: 4.4, lo: 0.5, hi: 3.1, as: 'glazed', kind: 'bar', m: 'metal#2d2c2b', ring: 0 }] as Hole[],
    draw: (q, L) => {
      // the middle that stands out, on its edges and underneath
      const w = P1 - P0; q.quad(BE, [P0, 4.1, 0], [P0, 4.1, OUT], [P0, 23.75, OUT], [P0, 23.75, 0]); q.quad(BE, [P1, 4.1, OUT], [P1, 4.1, 0], [P1, 23.75, 0], [P1, 23.75, OUT]); q.quad(BT, [P0, 4.1, 0], [P1, 4.1, 0], [P1, 4.1, OUT], [P0, 4.1, OUT]);
      const r = new Part(), xs = [X10[1] - P0, X10[2] - P0], wins = list10.flatMap(([, , lo, hi]) => xs.map((x) => ({ x, w: 1.25, lo, hi }))); high(r, BE, 0, w, 4.1, 23.75, wins, 0.16); for (const v of wins) { r.pane(v, -0.13, WHITE, 2, 1, 0.06); r.box('metal#857d70', v.x - 0.72, v.x + 0.72, v.lo - 0.07, v.lo, 0, 0.13, true); r.detail(0.05, () => r.box('metal#6e675c', v.x + 0.35, v.x + 0.43, v.lo - 0.6, v.lo - 0.48, 0, 0.05)); } q.add(r, P0, 0, OUT);
      for (const y of french) { const v = list10[y - 1][0]; for (const x of [X10[0], X10[3]]) { q.box('metal#8c7f6c', x - 0.78, x + 0.78, v + 0.16, v + 0.3, 0, 0.16, true); for (const h of [0.42, 0.95]) q.box(IRON, x - 0.66, x + 0.66, v + h - 0.015, v + h + 0.015, 0.05, 0.08); q.detail(0.05, () => { for (let k = -0.6; k < 0.61; k += 0.12) q.box(IRON, x + k - 0.008, x + k + 0.008, v + 0.42, v + 0.95, 0.055, 0.075); }); } }
      // gutter of copper round the middle, the rail of the terrace over it
      const G: Mat = 'metal#5f6d62', line: Array<[number, number]> = [[0, 0.36], [P0 - 0.36, 0.36], [P0 - 0.36, OUT + 0.36], [P1 + 0.36, OUT + 0.36], [P1 + 0.36, 0.36], [L, 0.36]]; line.slice(1).forEach((b, i) => { const a = line[i]; q.on(a, b, (p, l) => { p.box(G, 0, l, 23.92, 24.12, -0.1, 0, true); p.box(BT, 0, l, 23.72, 23.92, -0.3, -0.12, true); }); }); q.box(BT, 0, L, 23.72, 24.1, -0.05, 0.3); q.box(G, P0 - 0.3, P1 + 0.3, 23.74, 24.1, -0.05, OUT + 0.3); railing(q, IRON, 0.1, P1, 24.12, -0.15, 0.95, true);
      // signs of the shops
      q.box('#d2c8a6', 0.5, 4.7, 3.12, 3.85, 0.02, 0.1, true); letters(q, '#2b2622', 'SHOYU', 2.6, 3.48, 0.42, 0.105, 2.2, 0.01, true); q.box('#33463c', 8.8, 12.4, 3.12, 3.6, 0.02, 0.1, true); letters(q, '#e3dcc8', 'KIWITKA BLUMEN', 10.6, 3.36, 0.27, 0.105, 3.0, 0.008, true); q.box('#5a2430', 17.7, 22.1, 3.12, 3.7, 0.02, 0.1, true); letters(q, '#ecdcb0', 'PISCO LATINBAR', 19.9, 3.41, 0.32, 0.105, 3.6, 0.008, true);
      q.limb(IRON, [5.05, 3.85, 0], [5.05, 3.85, 0.85], 0.02, 0.02, 5); facing(q, 5.05, 0.1, 0.8, (p, l) => { p.box('#3a2c20', 0, l, 3.0, 3.8, -0.05, 0, true); p.box('glass#f0dcb4', 0.06, l - 0.06, 3.06, 3.74, 0, 0.004); letters(p, '#5a3420', 'SHOYU', l / 2, 3.4, 0.16, 0.006, l * 0.7, 0.003, true); });
      q.box('#e4e2da', 5.95, 6.05, 2.5, 2.52, 0, 0.02);
    } }],
  rows: plainRow(list10, { w: 1.25, frame: 0, sash: [2, 1], sill: false }),
  members: [],
});

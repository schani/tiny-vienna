import { awning } from '../cloth';
import type { Mat, Part } from '../../heroes/iconicKit';
import { letters, type Hole } from './herrengassePieces';
import { high } from './kaerntnerPieces';
import { plainRow } from './krugerPieces';
import { hood } from './ringHegel';
import { archway, corbels, field, IRON, OAK, scrolls } from './ringPieces';
import { facing } from './ringSigns';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { eaves, even, house, pipe } from './viertelKit';

/** Krugerstraße 6 and 10 with Alte Walfischgasse 9, Walfischgasse 3 to 5: houses that only show at the edge of photographs of their neighbours; see photos.md. */

const glass = (x: number, w: number, kind: Hole['kind'], m: Mat, hi = 3.3, o: Partial<Hole> = {}): Hole => ({ x, w, lo: 0.3, hi, as: 'glazed', kind, m, ring: 0, ...o });
const board = (q: Part, x: number, w: number, y0: number, y1: number, m: Mat, ink: Mat, s: string, h = (y1 - y0) * 0.5, serif = false): void => { q.box(m, x - w / 2, x + w / 2, y0, y1, 0.01, 0.12, true); letters(q, ink, s, x, (y0 + y1) / 2, h, 0.125, w * 0.86, 0.012, serif); };

// ---------------------------------------------------------------- Krugerstraße 6: office house of steel, dark brown panels between ribbons of glass, a white slab up its left side, red posts below

const BR: Mat = 'metal#43312f', BR2: Mat = 'metal#37292a', SL: Mat = '#d3d4d3', RD: Mat = 'metal#8e2a28';
export const Kr6 = house({
  key: 'kg6', house: 'w185316413', photos: ['commons:Krugerstrasse 8.jpg'], top: 24.1, foot: 4.5, wall: BR2, trim: BR, base: BR2, sashes: BR2, ground: { foot: [0.2, 0.02, '#2c2a2a'] },
  sides: [{ edges: [2, 1], L: 12.57, x: [], holes: [{ x: 1.6, w: 2.3, lo: -1, hi: 3.5, as: 'door', m: 'metal#2f2b2b', light: 'glass', ring: 0, deep: 0.5 }, glass(7.5, 8.9, 'restaurant', RD, 3.5, { cols: 6 })],
    draw: (q, L) => {
      const y0 = 4.5, u = 2.72, x0 = 2.55, fins = [x0, 7.45, L - 0.12];
      for (let k = 0; k < 2; k++) { const a = fins[k] + 0.1, b = fins[k + 1] - 0.1; for (let i = 0; i < 7; i++) { const y = y0 + 0.2 + i * u; high(q, BR, a, b, y, y + u, [{ x: (a + b) / 2, w: b - a - 0.24, lo: y + 0.95, hi: y + 2.45 }], 0.14); q.pane({ x: (a + b) / 2, w: b - a - 0.24, lo: y + 0.95, hi: y + 2.45 }, -0.12, BR2, 5, 0, 0.07); q.box(BR, a, b, y + 0.84, y + 0.94, 0, 0.07, true); q.box(BR, a, b, y + 2.46, y + 2.56, 0, 0.05, true); q.detail(0.05, () => { for (let v = 1; v < 5; v++) { const x = a + ((b - a) * v) / 5; q.box(BR2, x - 0.02, x + 0.02, y, y + 0.84, 0, 0.035); } }); } }
      q.box(BR, x0, L, y0 - 0.55, y0 + 0.2, 0, 0.1, true); q.flat(BR2, x0, L, y0 + 0.2 + 7 * u, 24.1, 0); q.box(BR, x0, L, 23.75, 24.3, 0, 0.12, true);
      for (const x of [7.45, L - 0.12]) q.box('#cfd0cf', x - 0.09, x + 0.09, y0 - 0.3, 24.35, 0, 0.32, true);
      // the slab, in long plates
      q.box(SL, 0, x0, 4.05, 24.55, -0.25, 0.3, true); q.detail(0.03, () => { for (const y of [7.45, 10.85, 14.25, 17.65, 21.05]) q.box('#9fa1a1', 0.02, x0 - 0.02, y, y + 0.03, 0.3, 0.303); });
      for (const x of [2.85, 5.2, 7.5, 9.8, 12.15]) q.limb(RD, [x, -0.6, 0.12], [x, 4.0, 0.12], 0.075, 0.075, 8); q.box(RD, 2.6, L, 3.5, 3.66, 0, 0.2, true);
      board(q, 8.6, 5.2, 3.7, 4.35, 'metal#262424', '#d9b45a', 'ASIAM', 0.36);
    } }],
  rows: [], members: [],
});

// ---------------------------------------------------------------- Krugerstraße 10 and Alte Walfischgasse 9: smooth pale blue plaster, deep loggias between plain windows, shops of glass and metal under them

const BL: Mat = '#c9d0d8', BL2: Mat = '#d2d8de', PLT: Mat = 'metal#d3d8da', AL: Mat = 'metal#8c9091', FR: Mat = 'sash#d5d6d4';
type Kind10 = 'log' | 'win' | 'door' | 'wide';
/** the wall of one side in upright strips, each with its kind of opening on every floor */
const strips = (q: Part, m: Mat, L: number, y0: number, u: number, n: number, top: number, list: Array<[x: number, how: Kind10, w?: number]>): void => {
  const cut = [0, ...list.slice(1).map(([x, , w = 1.3], i) => { const [p, , v = 1.3] = list[i]; return (p + v / 2 + x - w / 2) / 2; }), L];
  for (const [k, [x, how, w = 1.3]] of list.entries()) {
    const deep = how === 'log' ? 1.35 : 0.16, wins = Array.from({ length: n }, (_, i) => { const y = y0 + i * u; return how === 'log' ? { x, w, lo: y + 0.12, hi: y + u - 0.32 } : how === 'door' ? { x, w, lo: y + 0.14, hi: y + u - 0.42 } : { x, w, lo: y + 0.98, hi: y + u - 0.42 }; });
    high(q, m, cut[k], cut[k + 1], y0, top, wins, deep);
    for (const [i, o] of wins.entries()) {
      if (how === 'log') {
        const [a, b] = [x - w / 2, x + w / 2], door = (i + k) % 2 ? a + 0.75 : b - 0.75, other = door < x ? b - 0.85 : a + 0.85; q.flat(BL2, a, b, o.lo, o.hi, -deep, 0.9); q.pane({ x: door, w: 1.0, lo: o.lo + 0.05, hi: o.hi - 0.25 }, -deep + 0.03, FR, 1, 0, 0.09); q.pane({ x: other, w: 1.1, lo: o.lo + 0.95, hi: o.hi - 0.25 }, -deep + 0.03, FR, 1, 0, 0.09); q.box(FR, door - 0.55, door + 0.55, o.hi - 0.25, o.hi - 0.04, -deep, -deep + 0.16);
        // plates on a rail before it
        const p = Math.max(2, Math.round(w / 1.6)); for (let v = 0; v < p; v++) q.box(PLT, a + (v * w) / p + 0.02, a + ((v + 1) * w) / p - 0.02, o.lo - 0.06, o.lo + 0.9, -0.05, -0.02, true); q.box(AL, a, b, o.lo + 0.95, o.lo + 1.0, -0.07, 0.0, true); q.box('#aeb3b7', a - 0.03, b + 0.03, o.lo - 0.12, o.lo - 0.06, -0.1, 0.05, true);
        q.detail(0.05, () => { for (let v = 0; v < p; v++) for (const s of [0.12, w / p - 0.12]) for (const h of [0.08, 0.78]) q.box(AL, a + (v * w) / p + s - 0.02, a + (v * w) / p + s + 0.02, o.lo + h, o.lo + h + 0.04, -0.02, -0.008); });
      } else {
        q.casement(o, -0.14, FR, how === 'wide' ? 2 : 2, 0); const shut = (i * 5 + k * 3) % 7 === 0; if (shut) { const h = (o.hi - o.lo) * 0.7; q.box('#c4c5c2', x - w / 2 + 0.03, x + w / 2 - 0.03, o.hi - h, o.hi, -0.13, -0.1); } q.box('#b4b9bd', x - w / 2 - 0.04, x + w / 2 + 0.04, o.lo - 0.07, o.lo - 0.02, -0.1, 0.05, true);
        if (how === 'door') { q.box(PLT, x - w / 2 - 0.02, x + w / 2 + 0.02, o.lo - 0.02, o.lo + 0.86, 0.03, 0.06, true); q.box(AL, x - w / 2 - 0.05, x + w / 2 + 0.05, o.lo + 0.9, o.lo + 0.95, 0.01, 0.07, true); }
      }
    }
  }
};
const crown = (q: Part, L: number, y: number): void => { q.box(BL2, 0, L, y - 0.12, y + 0.12, 0, 0.42, true); q.box('metal#8b9094', 0, L, y + 0.12, y + 0.2, -0.3, 0.46, true); };
const X10: Array<[number, Kind10, number?]> = [[1.35, 'door', 1.35], [3.55, 'win'], [6.75, 'log', 3.3], [9.95, 'win'], [12.1, 'win'], [15.3, 'log', 3.3], [18.5, 'win'], [20.65, 'win'], [23.85, 'log', 3.3], [27.05, 'win'], [29.2, 'win'], [32.4, 'log', 3.3], [35.6, 'win'], [37.75, 'win'], [40.95, 'log', 3.3], [43.6, 'win', 1.1]];
const F10 = 4.1, U10 = 3.13;
export const Kr10 = house({
  key: 'kg10', house: 'w185316429', photos: ['commons:Wien 01 Krugerstraße a.jpg', 'commons:Wien 01 Alte Walfischgasse a.jpg', 'commons:Wien 01 Walfischgasse 07 a.jpg', 'commons:Krugerstrasse 8.jpg'], top: 26.4, foot: F10, wall: BL, trim: BL2, base: '#c3c8cc', sashes: FR, ground: { foot: [0.25, 0.02, '#8d9194'] },
  sides: [
    { edges: [25, 24], L: 44.53, x: [], holes: [glass(2.9, 4.4, 'jewelry', AL, 3.1, { cols: 3 }), glass(7.6, 4.2, 'food', AL, 3.1, { cols: 3 }), glass(12.0, 3.8, 'food', AL, 3.1, { cols: 3 }), glass(16.2, 3.8, 'cafe', AL, 3.1, { cols: 3 }), glass(20.3, 3.6, 'gift', AL, 3.1, { cols: 3 }), glass(24.0, 2.8, 'gift', AL, 3.1, { cols: 2 }), { x: 27.0, w: 1.9, lo: -1, hi: 3.0, as: 'door', m: 'metal#6f7476', light: 'glass', ring: 0, deep: 0.6 }, glass(30.6, 4.2, 'food', AL, 3.1, { cols: 3 }), glass(34.8, 3.4, 'bar', AL, 3.1, { cols: 2 }), glass(38.0, 2.4, 'bar', AL, 3.1, { cols: 2 }), glass(41.8, 4.2, 'fashion', AL, 3.1, { cols: 3 })],
      draw: (q, L) => {
        strips(q, BL, L, F10, U10, 7, 26.4, X10); crown(q, L, 26.4); q.box('#b9bfc4', 0, L, F10 - 0.12, F10 + 0.02, 0, 0.1, true);
        board(q, 2.9, 4.4, 3.2, 3.85, '#26282a', '#d8c58a', 'MAX', 0.34, true); board(q, 7.6, 4.2, 3.2, 3.85, '#c9a63a', '#2b2723', "GOLDY'S", 0.36); board(q, 16.2, 3.8, 3.2, 3.85, '#5b2f2a', '#e4dccb', 'CHRUGER', 0.34); board(q, 23.0, 4.6, 3.2, 3.85, '#d5d6d6', '#a03340', 'BLING MY PHONE', 0.28); board(q, 30.6, 4.2, 3.2, 3.85, '#7b9440', '#ecece6', 'SMOOTHIE & JUICE BAR', 0.25); board(q, 34.8, 3.4, 3.2, 3.85, '#3a2030', '#d8c9b2', 'VINUM 1010', 0.3, true); board(q, 38.0, 2.4, 3.2, 3.85, '#25272a', '#d2d2cf', 'VILVETA', 0.28);
        q.box('#d9dad8', 39.7, 43.9, 3.2, 3.85, 0.01, 0.12, true); const mimi = (p: Part, x: number, y: number, h: number, z: number): void => { ['#2d4c93', '#3f8d5a', '#2d4c93', '#3f8d5a'].forEach((c, i) => letters(p, c, 'MIMI'[i], x + (i - 1.5) * h * 0.9, y, h, z, h, 0.006, false)); }; mimi(q, 41.8, 3.58, 0.36, 0.125); letters(q, '#55585a', 'baby & junior', 41.8, 3.3, 0.12, 0.125, 1.2, 0.004, false);
        facing(q, 44.0, 0.25, 1.75, (p, l) => { p.box('#d9dad8', 0, l, 3.35, 4.35, -0.07, 0, true); mimi(p, l / 2, 3.92, 0.36, 0.004); letters(p, '#55585a', 'baby & junior', l / 2, 3.55, 0.12, 0.004, l * 0.6, 0.003, false); }); q.box(IRON, 43.97, 44.03, 4.35, 4.4, 0, 1.75); facing(q, 18.25, 0.25, 1.35, (p, l) => { p.box('#a83a4a', 0, l, 3.2, 4.0, -0.07, 0, true); letters(p, '#e9e3da', 'CHRUGER', l / 2, 3.6, 0.22, 0.004, l * 0.85, 0.003, false); });
      } },
    { edges: [5], L: 13.8, x: [], holes: [{ x: 0.8, w: 1.0, lo: 0.1, hi: 3.0, as: 'door', m: AL, ring: 0, deep: 0.1 }, glass(3.6, 3.8, 'optician', AL, 3.1, { cols: 3 }), glass(8.0, 3.8, 'beauty', AL, 3.1, { cols: 3 }), glass(12.0, 3.0, 'beauty', AL, 3.1, { cols: 2 })],
      draw: (q, L) => { strips(q, BL, L, 3.95, 3.13, 7, 26.0, [[2.75, 'log', 4.1], [7.3, 'wide', 1.9], [11.0, 'wide', 1.9]]); crown(q, L, 26.0); q.box(AL, 0, L, 3.15, 3.95, 0, 0.05, true); board(q, 3.6, 3.6, 3.3, 3.8, 'metal#7b8082', '#e8e8e6', 'LUXUSLASHES', 0.26); for (const x of [3.6, 8.0]) awning(q, { m: 'fabric#d6d7d6', d: 1.25, drop: 0.5, valance: 0.18 }, x - 1.7, x + 1.7, 3.35, 0.12); pipe(q, 0.12, 25.6, 'metal#a5563c'); } },
    { edges: [3, 2], L: 8.83, x: [], holes: [glass(2.2, 3.6, 'generic', AL, 3.1, { cols: 3 }), { x: 5.2, w: 1.5, lo: -1, hi: 3.0, as: 'door', m: 'metal#6f7476', light: 'glass', ring: 0, deep: 0.5 }, glass(7.4, 2.4, 'generic', AL, 3.1, { cols: 2 })], draw: (q, L) => { strips(q, BL, L, 3.95, 3.13, 7, 26.0, [[2.1, 'log', 3.5], [5.35, 'win'], [7.5, 'win']]); crown(q, L, 26.0); q.box(AL, 0, L, 3.15, 3.95, 0, 0.05, true); } },
    { edges: [0], L: 14.0, x: [], holes: [glass(2.4, 3.8, 'generic', AL, 3.1, { cols: 3 }), glass(6.8, 3.8, 'generic', AL, 3.1, { cols: 3 }), glass(11.4, 3.8, 'generic', AL, 3.1, { cols: 3 })], draw: (q, L) => { strips(q, BL, L, 3.95, 3.13, 7, 26.0, [[1.4, 'win'], [4.6, 'log', 3.5], [7.9, 'win'], [10.0, 'win'], [12.4, 'win']]); crown(q, L, 26.0); q.box(AL, 0, L, 3.15, 3.95, 0, 0.05, true); } },
  ],
  rows: [], members: [],
});

// ---------------------------------------------------------------- Walfischgasse 3 to 5: pastel yellow, red brown windows flush in flat frames, ledges over the middle ones, a strong ledge under the top floor and a deep hollow cornice

const YE: Mat = '#c6b88d', YE2: Mat = '#cec198', YE3: Mat = '#bda874', RB: Mat = 'sash#7a4a35', X35 = even(1.5, 20.3, 8);
const LIST35 = [[4.6, 7.65, 5.3, 7.1], [7.65, 10.7, 8.35, 10.15], [10.7, 13.75, 11.4, 13.2], [13.75, 16.8, 14.45, 16.25], [16.8, 19.85, 17.5, 19.3], [19.85, 22.9, 20.5, 22.25], [22.9, 26.5, 23.4, 25.0]] as const;
export const Wf35 = house({
  key: 'wf35', house: 'w185316412', photos: ['commons:Wien 01 Walfischgasse 07 a.jpg', 'commons:Вена. ул. Вальфишгассе (Walfischgasse) - panoramio.jpg'], top: 26.5, foot: 4.6, wall: YE, trim: YE2, base: '#c3b68f', sashes: RB, ground: { foot: [0.45, 0.04, '#a59a80'] },
  sides: [{ edges: [5, 4], L: 21.8, x: X35, holes: [glass(2.6, 3.8, 'beauty', 'metal#4d6a5c', 3.4, { cols: 3 }), glass(6.6, 2.4, 'beauty', 'metal#4d6a5c', 3.4, { cols: 2 }), { x: 9.1, w: 1.6, lo: -1, hi: 3.4, as: 'door', m: OAK, light: 'glass', ring: 0.14, deep: 0.5 }, glass(12.6, 3.8, 'restaurant', 'metal#4d6a5c', 3.4, { cols: 3 }), glass(17.4, 5.0, 'restaurant', 'metal#4d6a5c', 3.4, { cols: 4 })],
    draw: (q, L) => {
      for (const [i, x] of X35.entries()) for (const [f, [, , a, b]] of LIST35.entries()) { for (const s of [-1, 1]) q.box(YE2, x + s * 0.68 - 0.09, x + s * 0.68 + 0.09, a, b, 0, 0.035); q.box(YE2, x - 0.77, x + 0.77, b, b + 0.17, 0, 0.035); q.box(YE2, x - 0.72, x + 0.72, a - 0.1, a, 0, 0.13, true); if (f && f < 6) field(q, YE2, x - 0.58, x + 0.58, a - 0.62, a - 0.2, 0.03, 0.045);
        if (f === 3 && i > 1 && i < 6) { q.box(YE2, x - 0.8, x + 0.8, b + 0.17, b + 0.3, 0, 0.18, true); q.box(YE2, x - 0.92, x + 0.92, b + 0.3, b + 0.42, 0, 0.3, true); } }
      // hollow of the main cornice
      const cove = [[25.3, 0.04], [25.55, 0.1], [25.8, 0.24], [26.0, 0.46], [26.12, 0.72]]; q.curve(() => { for (let k = 1; k < cove.length; k++) q.quad(YE3, [0, cove[k - 1][0], cove[k - 1][1]], [L, cove[k - 1][0], cove[k - 1][1]], [L, cove[k][0], cove[k][1]], [0, cove[k][0], cove[k][1]]); }); eaves(q, L, 26.5, 0.85, 0.35, -0.6, 'metal#6a5a48');
      q.box('metal#5d7a6b', 0.5, 8.0, 3.45, 4.1, 0.01, 0.14, true); letters(q, '#e2ddc9', 'Fontaine de Jouvence', 3.8, 3.78, 0.32, 0.145, 4.2, 0.01, true); awning(q, { m: 'fabric#cfc9b4', d: 1.5, drop: 0.7, valance: 0.22 }, 10.8, 20.2, 3.9, 0.1); q.box('metal#5d7a6b', 10.6, 20.3, 3.9, 4.15, 0.01, 0.16, true); pipe(q, L - 0.12, 25.6, 'metal#a5563c');
    } }],
  rows: plainRow(LIST35, { w: 1.18, frame: 0, sash: [2, 2], sill: false }),
  members: [{ is: 'cornice', y: [4.3, 4.6], d: 0.16, under: 'none' }, { is: 'cornice', y: [22.5, 22.92], d: 0.45, under: 'none' }, { is: 'cornice', y: [26.1, 26.5], d: 0.84, under: 'none' }],
});


// ---------------------------------------------------------------- Walfischgasse 1: grey ashlar with joints that run round low arches, a bay at the corner to the small square on a shell with foliage; above its second floor inferred

const GA: Mat = '#aeaaa1', GA2: Mat = '#b8b4ab', BRW: Mat = 'sash#4a3029', X1 = [1.9, 5.0, 8.1], LIST1 = [[8.6, 13.1, 9.9, 12.0], [13.1, 17.4, 14.1, 16.2], [17.4, 21.4, 18.2, 20.1], [21.4, 26.6, 22.1, 23.9]] as const;
/** low arch of the first floor with a rail and flowers, wedges round it */
const lunette = (q: Part, x: number): void => {
  archway(q, GA2, x, 1.9, 7.55, { rim: 0.14, d: 0.06 }); q.detail(0.12, () => { for (let k = 0; k <= 8; k++) { const a = (k * Math.PI) / 8, c = Math.cos(a), s = Math.sin(a); q.prism('#8d897f', [[x + c * 1.12 - s * 0.02, 6.6 + s * 1.12 + c * 0.02], [x + c * 1.12 + s * 0.02, 6.6 + s * 1.12 - c * 0.02], [x + c * 1.55 + s * 0.02, 6.6 + s * 1.55 - c * 0.02], [x + c * 1.55 - s * 0.02, 6.6 + s * 1.55 + c * 0.02]], 0.0, 0.008); } });
  q.railing(IRON, x - 0.92, x + 0.92, 5.1, 0.55, 0.08, 0.14, 0.02); q.detail(0.08, () => { for (let v = -0.8; v < 0.85; v += 0.16) q.ball(Math.round(v * 50) % 3 ? '#a8274a' : '#3f5a34', [x + v, 5.62, 0.12], [0.1, 0.09, 0.09], 5); });
};
const upper1 = (q: Part, xs: number[]): void => { for (const x of xs) { for (const [f, [, , a, b]] of LIST1.entries()) { q.box(GA2, x - 0.95, x + 0.95, a - 0.16, a, 0, 0.18, true); for (const s of [-1, 1]) q.box(GA2, x + s * 0.76 - 0.11, x + s * 0.76 + 0.11, a, b + 0.1, 0, 0.09, true); if (f < 3) hood(q, GA2, GA, x, b, f === 0 ? 'gable' : f === 1 ? 'bow' : 'slab', { half: 1.02, h: 0.34, out: 0.36, relief: f === 0 }); else q.box(GA2, x - 0.87, x + 0.87, b + 0.1, b + 0.26, 0, 0.12, true); if (f < 2) { q.box(GA2, x - 0.8, x + 0.8, a - 0.85, a - 0.2, 0, 0.05, true); scrolls(q, GA2, x - 0.65, x + 0.65, a - 0.52, 0.34, 0.05); } } } };
const crown1 = (q: Part, L: number): void => { corbels(q, GA2, 0.12, L - 0.12, 25.0, 25.75, 0.62, 0.72, 0.22); eaves(q, L, 26.6, 0.88, 0.35, -0.7, 'metal#6c7174'); };
export const Wf01 = house({
  key: 'wf01', house: 'w185316417', photos: ['commons:Вена. ул. Вальфишгассе (Walfischgasse) - panoramio.jpg', 'commons:Kärtner Straße, Ecke Walfischgasse.JPG'], top: 26.6, foot: 4.5, wall: GA, trim: GA2, base: GA, sashes: BRW, ground: { trim: GA2, course: 0.52, len: 60, deep: 0.04, from: 1.0, to: 3.9, foot: [0.4, 0.05, '#8b877e'] },
  sides: [
    { edges: [0], L: 11.57, x: X1, holes: [{ x: 1.3, w: 1.6, lo: -1, hi: 3.6, as: 'door', m: OAK, light: 'glass', ring: 0.12, deep: 0.5 }, glass(4.5, 3.6, 'fashion', 'metal#33363a', 3.5, { cols: 3 }), glass(9.0, 4.0, 'fashion', 'metal#33363a', 3.5, { cols: 3 })],
      draw: (q, L) => {
        upper1(q, X1); crown1(q, L); for (const x of X1) lunette(q, x); q.box(GA2, 0, L, 4.0, 4.25, 0, 0.22, true); q.box(GA2, 0, L, 4.25, 4.5, 0, 0.34, true);
        for (const [a, b] of [[2.7, 6.4], [6.9, 11.2]]) awning(q, { m: 'fabric#d3d3cf', d: 1.5, drop: 0.95, valance: 0.26, s: 'Turek', ink: '#3a3c40' }, a, b, 3.85, 0.1);
        // bay round the corner
        const out = 0.75, back = 2.6, f: Array<[number, number]> = [[L - 2.6, 0], [L - 2.3, out], [L - 0.15, out], [L + out, -0.15], [L + out, -back + 0.3], [L, -back]], P = (k: number, r: number, y: number): [number, number, number] => [L - 1.0 + (f[k][0] - L + 1.0) * r, y, -1.0 + (f[k][1] + 1.0) * r];
        f.slice(1).forEach((b, i) => q.on(f[i], b, (p, l) => {
          const wide = l > 1.0, wins = LIST1.slice(0, 3).map(([, , lo, hi]) => ({ x: l / 2, w: wide ? Math.min(1.15, l - 0.5) : 0.01, lo, hi }));
          if (wide) { high(p, GA, 0, l, 8.9, 21.6, wins, 0.16); for (const w of wins) { p.pane(w, -0.13, BRW, 2, 2, 0.06); p.box(GA2, l / 2 - 0.75, l / 2 + 0.75, w.lo - 0.14, w.lo, 0, 0.1, true); p.box(GA2, l / 2 - 0.8, l / 2 + 0.8, w.hi + 0.12, w.hi + 0.28, 0, 0.16, true); field(p, GA2, l / 2 - 0.6, l / 2 + 0.6, w.lo - 0.95, w.lo - 0.25, 0.05, 0.05); p.detail(0.1, () => { for (const s of [-1, 1]) for (const t of [-1, 1]) p.ball(GA2, [l / 2 + s * 0.26, w.lo - 0.6 + t * 0.14, 0.03], [0.2, 0.08, 0.05], 5); p.ball(GA2, [l / 2, w.lo - 0.6, 0.04], [0.09, 0.09, 0.06], 5); }); } for (const x of [0.13, l - 0.13]) for (const [y0, y1] of [[9.7, 12.7], [13.9, 17.0], [18.0, 21.0]]) p.box(GA2, x - 0.1, x + 0.1, y0, y1, 0, 0.07, true); } else p.flat(GA, 0, l, 8.9, 21.6, 0);
          for (const [y, h, d] of [[8.75, 0.2, 0.2], [8.95, 0.12, 0.12], [13.0, 0.16, 0.12], [17.3, 0.16, 0.12], [21.5, 0.22, 0.22], [21.72, 0.14, 0.3]] as const) p.box(GA2, -0.02, l + 0.02, y, y + h, -0.05, d, true); p.box(GA2, 0, l, 21.86, 22.7, -0.12, 0.06, true);
        }));
        for (const y of [8.9, 21.86]) for (let k = 1; k < f.length - 2; k++) { const a = P(0, 1, y), b = P(k, 1, y), c = P(k + 1, 1, y); if (y < 10) q.quad(GA, a, c, b, b); else q.quad('metal#7a7d7c', a, b, c, c); }
        // shell under it, ribs and a bunch of leaves
        q.curve(() => { const R = [[1.06, 8.75], [0.9, 8.35], [0.66, 7.95], [0.42, 7.6], [0.2, 7.3]]; for (let j = 1; j < R.length; j++) for (let k = 0; k < f.length - 1; k++) q.quad(j % 2 ? GA2 : GA, P(k, R[j][0], R[j][1]), P(k + 1, R[j][0], R[j][1]), P(k + 1, R[j - 1][0], R[j - 1][1]), P(k, R[j - 1][0], R[j - 1][1])); }); q.detail(0.1, () => { for (let i = 0; i < 9; i++) q.ball(GA2, [L - 0.35 + 0.16 * ((i % 3) - 1), 7.0 - Math.floor(i / 3) * 0.3, 0.12], [0.16 - i * 0.008, 0.2, 0.14], 6); });
      } },
    { edges: [1, 2], L: 8.18, x: [4.6, 6.9], holes: [glass(2.0, 2.6, 'fashion', 'metal#33363a', 3.5, { cols: 2 }), { x: 5.8, w: 1.5, lo: 0.95, hi: 3.3, as: 'sash', m: BRW, ring: 0.12, cols: 2, rows: 2 }], rows: { 1: { at: [1.7 / 8.18, 5.8 / 8.18] } }, draw: (q, L) => { upper1(q, [4.6, 6.9]); crown1(q, L); lunette(q, 1.7); lunette(q, 5.8); q.box(GA2, 0, L, 4.0, 4.25, 0, 0.22, true); q.box(GA2, 0, L, 4.25, 4.5, 0, 0.34, true); awning(q, { m: 'fabric#d3d3cf', d: 1.3, drop: 0.9, valance: 0.2 }, 0.6, 3.4, 3.85, 0.1); pipe(q, L - 0.15, 25.0); } },
  ],
  rows: plainRow([[4.5, 8.6, 5.05, 7.55], ...LIST1], { w: 1.3, frame: 0, sash: [2, 2], sill: false, face: 'joints', course: 0.5, len: 60, deep: 0.03 }, [{ w: 1.9, arch: true, course: 0.52 }]),
  members: [{ is: 'cornice', y: [8.25, 8.6], d: 0.32, under: 'none' }, { is: 'belt', y: [13.0, 13.16], d: 0.12 }, { is: 'belt', y: [17.3, 17.46], d: 0.12 }, { is: 'cornice', y: [21.3, 21.55], d: 0.18, under: 'none' }, { is: 'cornice', y: [25.75, 26.6], d: 0.86, under: 'none' }],
});

// ---------------------------------------------------------------- Walfischgasse 6: ochre rough plaster of the fifties; the middle stands out over the street on brackets of green bronze, smooth and pale green, French windows in frames of stone; dark stone below

const OC6: Mat = '#b1a486', OC6b: Mat = '#a5987b', GN6: Mat = '#b9b9a0', ST6: Mat = '#75726b', ST6b: Mat = '#817e76', FR6: Mat = '#96948d', WH6: Mat = 'sash#d9dad8', BR6: Mat = 'metal#4f6f63';
const X6e = [1.35, 3.35, 5.35], X6w = [21.2, 23.2, 25.2], C6 = [8.55, 11.7, 14.85, 18.0], F6 = Array.from({ length: 6 }, (_, i): [number, number] => [7.35 + i * 2.97, 9.0 + i * 2.97]);
export const Wf06 = house({
  key: 'wf06', house: 'w185905037', photos: ['pmx:61061f7e', 'commons:Pension Suzanne, Walfischgasse 4, Vienna.jpg'], top: 24.6, foot: 6.55, wall: OC6, trim: OC6b, base: ST6, sashes: WH6, ground: { trim: ST6b, course: 0.78, len: 1.3, deep: 0.012, from: 0.5, to: 6.3, foot: [0.45, 0.04, '#5f5d58'] },
  sides: [{ edges: [0], L: 26.54, x: [...X6e, ...X6w],
    holes: [glass(2.3, 3.0, 'generic2', 'metal#8a8d8e', 3.2, { cols: 2 }), glass(5.6, 2.4, 'generic2', 'metal#8a8d8e', 3.2, { cols: 2 }), { x: 8.4, w: 1.9, lo: -1, hi: 3.1, as: 'door', m: 'metal#7f7a6c', light: 'glass', ring: 0.08, deep: 0.5 }, glass(12.0, 4.0, 'gift', 'metal#2c2e30', 3.2, { cols: 3 }), glass(16.8, 3.2, 'generic2', 'metal#8a8d8e', 3.2, { cols: 2 }), { x: 19.9, w: 1.7, lo: -1, hi: 3.0, as: 'door', m: 'sash#a08145', light: 'glass', ring: 0.06, deep: 0.35 }, glass(23.6, 4.4, 'fastfood', 'metal#2c2e30', 3.2, { cols: 3 })],
    draw: (q, L) => {
      const a = 6.75, b = 19.8, out = 0.85;
      // row of low windows in the stone, between narrow piers
      for (const x of [1.35, 3.35, 5.35, 8.2, 9.9, 12.4, 14.1, 16.6, 18.3, 21.2, 23.2, 25.2]) { q.pane({ x, w: 1.25, lo: 4.5, hi: 5.85 }, 0.02, WH6, 2, 1, 0.05); q.box(ST6b, x - 0.72, x + 0.72, 4.38, 4.5, 0, 0.14, true); q.box(ST6b, x - 0.72, x + 0.72, 5.85, 5.95, 0, 0.1, true); for (const s of [-1, 1]) q.box(ST6b, x + s * 0.67 - 0.05, x + s * 0.67 + 0.05, 4.5, 5.85, 0, 0.1, true); }
      q.box(ST6b, 0, L, 3.62, 3.8, 0, 0.1, true); q.box(ST6b, 0, L, 6.4, 6.6, 0, 0.12, true);
      // the middle: its front, both cheeks, soffit and brackets
      const wins = (l: number): Array<{ x: number; w: number; lo: number; hi: number }> => F6.flatMap(([lo, hi]) => C6.map((x) => ({ x: x - a, w: 1.12, lo: lo - 0.3, hi })).filter((w) => w.x < l));
      q.on([a, out], [b, out], (p, l) => {
        high(p, GN6, 0, l, 6.62, 24.0, wins(l), 0.18);
        for (const w of wins(l)) { p.pane(w, -0.15, WH6, 2, 1, 0.07); for (const s of [-1, 1]) p.box(FR6, w.x + s * 0.7 - 0.14, w.x + s * 0.7 + 0.14, w.lo - 0.24, w.hi + 0.24, 0, 0.07, true); p.box(FR6, w.x - 0.84, w.x + 0.84, w.hi, w.hi + 0.26, 0, 0.07, true); p.box(FR6, w.x - 0.84, w.x + 0.84, w.lo - 0.26, w.lo, 0, 0.09, true);
          // rail bulging a little, with small scrolls
          p.box(IRON, w.x - 0.6, w.x + 0.6, w.lo + 0.86, w.lo + 0.9, 0.0, 0.12); p.box(IRON, w.x - 0.6, w.x + 0.6, w.lo + 0.08, w.lo + 0.11, 0.0, 0.1); p.detail(0.05, () => { for (let k = 0; k <= 8; k++) { const v = w.x - 0.54 + k * 0.135; p.limb(IRON, [v, w.lo + 0.1, 0.08], [v, w.lo + 0.45, 0.17], 0.009, 0.009, 4); p.limb(IRON, [v, w.lo + 0.45, 0.17], [v, w.lo + 0.88, 0.1], 0.009, 0.009, 4); } }); }
      });
      for (const [x0, z0, x1, z1] of [[a, 0, a, out], [b, out, b, 0]] as const) q.on([x0, z0], [x1, z1], (p, l) => p.flat(GN6, 0, l, 6.62, 24.0, 0)); q.box(FR6, a - 0.02, b + 0.02, 6.55, 6.68, 0, out + 0.03, true);
      for (const x of [7.4, 10.1, 13.28, 16.4, 19.15]) { q.box(BR6, x - 0.24, x + 0.24, 6.32, 6.54, 0, 0.8, true); bracket(q, BR6, x, 5.7, 6.34, 0, 0.72, 0.3); q.ball(BR6, [x, 6.2, 0.62], [0.16, 0.13, 0.13], 8); q.ball(BR6, [x, 5.82, 0.2], [0.13, 0.13, 0.13], 7); }
      // edge of the flat roof with a rail, plants behind it
      q.box('metal#777d80', a - 0.1, b + 0.1, 24.0, 24.2, 0, out + 0.16, true); q.railing('iron#6d7375', a, b, 24.2, 0.95, out, 0.13, 0.018); for (const s of [[0, a], [b, L]] as const) q.railing('iron#6d7375', s[0], s[1], 24.64, 0.85, 0.1, 0.13, 0.018);
      for (const x of [...X6e, ...X6w]) for (const [lo] of F6) q.box(OC6b, x - 0.56, x + 0.56, lo - 0.07, lo, 0, 0.1, true); pipe(q, 0.12, 24.2); pipe(q, L - 0.12, 24.2);
      // shops: the shipping shop's dark boards, the noodle bar's small sign over the street
      q.box('#232527', 9.8, 14.2, 3.24, 3.9, 0, 0.12, true); letters(q, '#dcdad2', 'MAIL BOXES ETC.', 12.0, 3.57, 0.34, 0.125, 3.9, 0.008, false); q.box('#26282a', 21.3, 25.9, 3.24, 3.86, 0, 0.12, true); letters(q, '#e2e0d8', 'NOODLE KING', 23.6, 3.55, 0.36, 0.125, 3.6, 0.008, false); letters(q, '#d8d5cc', 'Vienna Immobilien', 4.6, 3.42, 0.24, 0.02, 3.0, 0.015, false);
      facing(q, 26.2, 0.2, 1.0, (p, l) => { p.box('#232725', 0, l, 3.95, 4.6, -0.07, 0, true); letters(p, '#dfe0da', 'NOODLE', l / 2, 4.42, 0.17, 0.004, 0.7, 0.003, false); letters(p, '#8fb04a', 'KING', l / 2, 4.14, 0.2, 0.004, 0.62, 0.003, false); });
    } }],
  rows: plainRow(F6.map(([lo, hi], i): [number, number, number, number] => [i ? lo - 0.78 : 6.55, i === 5 ? 24.6 : lo + 2.19, lo, hi]), { w: 1.02, frame: 0, sash: [2, 1], sill: false }),
  members: [{ is: 'cornice', y: [24.3, 24.6], d: 0.3, under: 'none' }],
});

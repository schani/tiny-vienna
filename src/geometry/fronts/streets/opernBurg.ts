import { Part, type Mat } from '../../heroes/iconicKit';
import { mask } from '../../heroes/ringOrnament';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { awning } from '../cloth';
import { balcony, oriel } from './bayKit';
import { letters, type Hole } from './herrengassePieces';
import { bowHood, plainRow, stucco } from './krugerPieces';
import { frieze, sprig } from './opernPieces';
import { archway, blocks, col, corbels, field, gable, OAK, pil, steps, terrace, trellis } from './ringPieces';
import { eaves, even, house, pipe, type Side } from './viertelKit';

/** Opernring on the side of the Burggarten: no. 4 to 10. After photographs of KartaView, Panoramax and Commons, see photos.md. */

const BLK: Mat = 'metal#2b2b2b', WHT: Mat = 'sash#d5d6d3', LEAD: Mat = 'metal#5e6163';

// ---------------------------------------------------------------- Opernring 4 / Operngasse 8: smooth plaster of the fifties, a glazed door and a small balcony at every axis, a ground floor of two storeys between piers of stone

const W4: Mat = '#d3cdbc', P4: Mat = 'stone#b3a698', X4 = even(1.95, 29.2, 9), X4e = even(2.05, 29.3, 9), RAIL4: Mat = 'iron#a9aea9', FL4 = [6.95, 10.6, 14.2, 17.85];
const dress4 = (q: Part, L: number, xs: number[], seed: number): void => {
  const S: Mat = '#cbc4b2'; for (const [r, y] of FL4.entries()) for (const [i, x] of xs.entries()) {
    q.box(S, x - 0.86, x + 0.86, y - 0.12, y, 0, 0.62, true); for (const s of [-1, 1]) q.prism(S, [[x + s * 0.58 - 0.07, y - 0.12], [x + s * 0.58 - 0.07, y - 0.5], [x + s * 0.58 + 0.07, y - 0.5], [x + s * 0.58 + 0.07, y - 0.12]], 0, 0.16); for (const s of [-1, 1]) q.box(S, x + s * 0.58 - 0.07, x + s * 0.58 + 0.07, y - 0.3, y - 0.12, 0.16, 0.5);
    const R = RAIL4; q.box(R, x - 0.84, x + 0.84, y + 0.94, y + 0.98, 0.56, 0.6); q.box(R, x - 0.84, x + 0.84, y + 0.09, y + 0.12, 0.57, 0.59); for (const s of [-1, 1]) { const c = x + s * 0.82; q.box(R, c - 0.02, c + 0.02, y, y + 0.98, 0.56, 0.6); q.box(R, c - 0.02, c + 0.02, y + 0.94, y + 0.98, 0, 0.56); q.detail(0.05, () => { for (let z = 0.1; z < 0.5; z += 0.11) q.box(R, c - 0.007, c + 0.007, y + 0.1, y + 0.94, z, z + 0.014); }); }
    q.detail(0.05, () => { for (let v = -0.7; v < 0.75; v += 0.117) q.box(R, x + v - 0.007, x + v + 0.007, y + 0.1, y + 0.94, 0.573, 0.587); });
    // roller blinds, some down, some half; a box with plants here and there
    const k = (i * 7 + r * 5 + seed) % 11; if (k < 6) q.box(k < 2 ? '#8c8b86' : '#cfccc3', x - 0.55, x + 0.55, y + 2.72 - [2.6, 1.1, 0.7, 2.0, 0.35, 0.2][k], y + 2.72, -0.13, -0.09); if (k === 8) { q.box('#6b4c3a', x - 0.7, x + 0.7, y + 0.5, y + 0.72, 0.6, 0.78, true); q.detail(0.1, () => { for (let n = 0; n < 9; n++) q.ball('#4d6339', [x - 0.62 + n * 0.155, y + 0.78 + (n % 3) * 0.05, 0.68], 0.12, 5); }); }
  }
  for (const [i, x] of xs.entries()) { const k = (i * 5 + seed) % 7; if (k < 4) q.box('#cfccc3', x - 0.55, x + 0.55, 23.75 - [1.3, 0.5, 0.9, 0.3][k], 23.75, -0.13, -0.09); q.box(RAIL4, x - 0.56, x + 0.56, 22.15, 22.18, 0.0, 0.03); q.detail(0.05, () => { for (let v = -0.5; v < 0.55; v += 0.11) q.box(RAIL4, x + v - 0.006, x + v + 0.006, 21.5, 22.15, 0.005, 0.02); }); q.box(S, x - 0.62, x + 0.62, 21.36, 21.42, 0, 0.06, true); }
  // thin slab of the roof on consoles two by two
  q.box('#cdc7b7', -0.02, L + 0.02, 25.3, 25.52, 0, 1.0, true); q.box('#cdc7b7', 0, L, 25.12, 25.3, 0, 0.16, true); q.box('metal#6f8a7d', -0.04, L + 0.04, 25.52, 25.58, -0.6, 1.06, true); const n = Math.round(L / 3.3), u = L / n; for (let k = 0; k <= n; k++) for (const s of [-0.2, 0.2]) { const c = Math.min(L - 0.3, Math.max(0.3, k * u)) + s; q.prism('#cdc7b7', [[c - 0.08, 24.75], [c + 0.08, 24.75], [c + 0.08, 25.3], [c - 0.08, 25.3]], 0, 0.3); q.box('#cdc7b7', c - 0.08, c + 0.08, 25.08, 25.3, 0.3, 0.82); }
};
/** a bay of the ground floor: glass below, a beam of bronze, posters or glass above */
const bay4 = (q: Part, x: number, w: number, above: string | null, sub: string, name: string): void => { q.box('metal#4a4340', x - w / 2, x + w / 2, 3.25, 3.75, -0.18, 0.02, true); if (name) letters(q, '#dad7cd', name, x, 3.5, 0.24, 0.03, w * 0.8, 0.02, true); if (above === null) return; q.box('#4b3029', x - w / 2 + 0.08, x + w / 2 - 0.08, 3.85, 5.72, -0.14, -0.1); letters(q, '#c3a08a', above, x, 5.05, 0.34, -0.095, w * 0.72, 0.008, false); letters(q, '#b9a596', sub, x, 4.2, 0.22, -0.095, w * 0.72, 0.008, false); };
const hole4 = (x: number, w: number, o: Partial<Hole> = {}): Hole => ({ x, w, lo: 0.35, hi: 5.8, as: 'shop', kind: 'fashion', m: 'metal#4a4340', ring: 0, cols: 2, rows: 3, ...o });
export const Op4 = house({
  key: 'op4', house: 'w185904531', photos: ['kartaview:2075312569', 'commons:Operngasse 08.JPG'], top: 25.6, foot: 6.1, wall: W4, trim: '#cbc4b2', rough: W4, base: P4, sashes: WHT, ground: { foot: [0.3, 0.03, '#8f857a'] },
  sides: [
    { edges: [3, 4, 5], L: 31.24, x: X4, holes: X4.map((x, i) => hole4(x, 2.55, i === 4 ? { as: 'glazed', lo: -1, kind: 'home' } : i % 3 === 1 ? { as: 'glazed', lo: -1 } : i > 5 ? { kind: 'fashion' } : {})), draw: (q, L) => { dress4(q, L, X4, 3); for (const [i, x] of X4.entries()) bay4(q, x, 2.55, i > 6 ? ['CLASSIC', 'ROCK POP'][i - 7] : null, 'TICKETS', i === 2 ? 'STEINECKER' : ''); q.box('#c5beac', 0, L, 6.0, 6.18, 0, 0.06, true); pipe(q, 0.12, 25.0); } },
    { edges: [6, 7, 8, 9, 10, 11, 12], L: 31.65, x: X4e, holes: X4e.map((x, i) => (i < 4 ? hole4(x, 2.6, { kind: i < 2 ? 'optician' : 'beauty', ...(i % 2 ? { as: 'glazed', lo: -1 } : {}) }) : { ...hole4(x, 2.75, { kind: 'beauty' }), hi: 3.3, rows: 2, ...(i === 5 || i === 7 ? { as: 'glazed' as const, lo: -1 } : {}) })), draw: (q, L) => {
      dress4(q, L, X4e, 0); for (const [i, x] of X4e.slice(0, 4).entries()) bay4(q, x, 2.6, ['CLASSIC MUSIC', 'ROCK POP', 'CONCERTS', 'TICKETS'][i], ['OPERA', 'MUSICAL', 'SHOW', 'TICKETS HERE'][i], ['DIOR', 'OPTIC OPERA', 'BIOGENA', ''][i]); q.box('#c5beac', 0, L, 6.0, 6.18, 0, 0.06, true);
      // long dark board with a pale edge
      const [a, b] = [X4e[4] - 1.6, X4e[8] + 1.7]; q.box('metal#b9b6ae', a, b, 3.42, 5.92, 0, 0.3, true); q.box('#33302d', a + 0.12, b - 0.06, 3.54, 5.8, 0.3, 0.33, true); letters(q, '#e3e0d8', 'BIOGENA', (a + b) / 2 - 1.75, 4.6, 0.95, 0.34, 4.9, 0.05, false); letters(q, '#bfa793', 'PLAZA', (a + b) / 2 + 2.6, 4.6, 0.95, 0.34, 2.9, 0.03, false);
      // figure in relief at the pier of the corner
      const m: Mat = '#beb3a4', c = 0.42; q.box(m, c - 0.3, c + 0.3, 3.35, 3.5, 0, 0.26, true); q.limb(m, [c, 3.5, 0.12], [c + 0.04, 4.35, 0.14], 0.2, 0.17, 7); q.limb(m, [c + 0.04, 4.35, 0.14], [c, 4.95, 0.15], 0.17, 0.2, 7); q.ball(m, [c - 0.02, 5.25, 0.18], 0.14, 8); q.limb(m, [c + 0.18, 4.95, 0.15], [c + 0.3, 5.3, 0.2], 0.07, 0.055, 5); q.limb(m, [c + 0.3, 5.3, 0.2], [c + 0.08, 5.55, 0.2], 0.055, 0.045, 5); q.limb(m, [c - 0.18, 4.92, 0.15], [c - 0.26, 4.45, 0.24], 0.07, 0.05, 5); q.limb(m, [c - 0.26, 4.45, 0.24], [c, 4.25, 0.32], 0.05, 0.045, 5);
    } },
  ],
  rows: [...plainRow([...FL4.map((y, i): [number, number, number, number] => [i ? y - 0.35 : 6.1, y + 3.3, y + 0.02, y + 2.72]), [21.15, 25.6, 21.42, 23.75]], { w: 1.1, frame: 0, sash: [2, 1], sill: false, out: 0 }, [])],
  members: [],
});

// ---------------------------------------------------------------- Opernring 6: cream, two bays of stone with round windows over pairs of consoles, an attic of little arches with round dormers under green copper

const W6: Mat = '#d2cebf', S6: Mat = '#d6d3c6', COP: Mat = 'metal#8ea58f', X6 = [2.0, 5.4, 8.8, 12.1, 15.5], X6m = [1.05, 3.95], X6r = [2.35, 5.75];
const dress6 = (q: Part, L: number, xs: number[], ors: number[], z0 = 0): void => {
  const S = S6, p = new Part(); for (const x of xs) {
    if (!ors.includes(x)) for (const [lo, hi] of [[6.5, 8.9], [10.7, 13.0]]) { for (const s of [-1, 1]) { p.box(S, x + s * 0.78 - 0.11, x + s * 0.78 + 0.11, lo, hi, 0, 0.08); bracket(p, S, x + s * 0.78, hi, hi + 0.42, 0, 0.24, 0.16); } p.box(S, x - 1.0, x + 1.0, hi + 0.42, hi + 0.62, 0, 0.32, true); p.detail(0.1, () => stucco(p, S, x, hi + 0.22, 0.8)); }
    if (!ors.includes(x)) for (const y of [5.98, 10.18]) frieze(p, S, x - 0.8, x + 0.8, y, 0.3, 0.04);
    // friezes with roses under the upper windows, heads on consoles between them
    for (const y of [14.18, 17.82]) { frieze(p, S, x - 0.95, x + 0.95, y, 0.3, 0.05); p.box(S, x - 0.98, x + 0.98, y - 0.22, y - 0.17, 0, 0.09); p.box(S, x - 0.98, x + 0.98, y + 0.2, y + 0.26, 0, 0.12, true); } for (const s of [-1, 1]) { p.box(S, x + s * 0.76 - 0.1, x + s * 0.76 + 0.1, 14.6, 16.7, 0, 0.07); p.box(S, x + s * 0.76 - 0.1, x + s * 0.76 + 0.1, 18.25, 20.2, 0, 0.07); bracket(p, S, x + s * 0.76, 16.7, 17.1, 0, 0.2, 0.15); p.detail(0.1, () => mask(p, S, x + s * 0.76, 20.4, 0.08, 0.34)); } p.box(S, x - 0.98, x + 0.98, 17.1, 17.26, 0, 0.26, true);
    // attic: a window under a round dormer, arched niches between
    for (const s of [-1, 1]) { p.box(S, x + s * 0.88 - 0.14, x + s * 0.88 + 0.14, 22.45, 24.75, 0, 0.1); p.box(S, x + s * 0.88 - 0.2, x + s * 0.88 + 0.2, 24.6, 24.75, 0, 0.18, true); } p.arc(S, x, 25.45, 0.55, 0.98, -0.5, 0.2, 0, Math.PI, 12); p.arc(W6, x, 25.45, 0, 0.55, -0.5, 0.02, 0, Math.PI, 10); p.arc('#2f3a40', x, 25.5, 0, 0.34, 0.02, 0.03, 0, Math.PI, 8); p.arc(S, x, 25.45, 0.36, 0.46, 0.02, 0.1, 0, Math.PI, 8); p.arc(COP, x, 25.45, 0.98, 1.06, -1.8, 0.3, 0, Math.PI, 12);
  }
  const mid = xs.slice(1).map((x, i) => (x + xs[i]) / 2); for (const x of mid) { p.arc(S, x, 23.75, 0.42, 0.58, 0, 0.1, 0, Math.PI, 9); for (const s of [-1, 1]) p.box(S, x + s * 0.5 - 0.08, x + s * 0.5 + 0.08, 22.75, 23.75, 0, 0.1); p.box(S, x - 0.62, x + 0.62, 22.6, 22.75, 0, 0.16, true); p.flat('#a9a699', x - 0.42, x + 0.42, 22.75, 23.75, 0.006); p.arc('#a9a699', x, 23.75, 0, 0.42, 0, 0.007, 0, Math.PI, 8); p.box(S, x - 0.6, x + 0.6, 24.75, 25.45, 0, 0.05); }
  corbels(p, S, 0.1, L - 0.1, 20.75, 21.3, 1.7, 0.6, 0.26); p.box(S, 0, L, 25.2, 25.45, 0, 0.32, true); eaves(p, L, 25.5, 0.36, 0.3, -0.9, COP); q.add(p, 0, 0, z0);
};
const orie6 = (q: Part, x: number): void => { const S = S6, o = { c: x, half: 1.6, out: 0.85, slant: 0, wall: W6, trim: S, sash: WHT, n: 1, w: 2.1, arch: [true], cols: 4, rows: 3, side: 0.4, ledges: false }; steps(q, S, x - 2.0, x + 2.0, 5.2, [[0.14, 1.05], [0.18, 1.2]]); for (const s of [-1, 1]) { bracket(q, S, x + s * 1.35, 3.7, 5.2, 0, 1.0, 0.44); q.detail(0.1, () => { q.ball(S, [x + s * 1.35, 3.62, 0.16], [0.2, 0.16, 0.14], 6); }); } oriel(q, { ...o, y0: 5.5, y1: 9.7, floors: [[6.5, 9.15]] }); oriel(q, { ...o, y0: 9.9, y1: 13.75, floors: [[10.55, 13.2]] }); const f = new Part(); frieze(f, S, x - 1.3, x + 1.3, 5.98, 0.34, 0.02); frieze(f, S, x - 1.3, x + 1.3, 10.12, 0.28, 0.02); for (const y of [6.5, 10.5]) for (const s of [-1, 1]) pil(f, S, x + s * 1.38, 0.3, y, y + 2.9, 0.08, {}); q.add(f, 0, 0, 0.85); q.box(S, x - 1.75, x + 1.75, 9.6, 9.9, 0, 1.0, true); steps(q, S, x - 1.8, x + 1.8, 13.7, [[0.14, 1.0], [0.14, 1.12]]); balcony(q, S, x - 1.7, x + 1.7, 13.98, 1.1, 'iron'); q.detail(0.1, () => { for (let k = 0; k < 16; k++) { q.ball('#54703f', [x - 1.45 + k * 0.19, 14.7 + (k % 3) * 0.05, 1.18], 0.12, 5); if (k % 3 === 1) q.ball('#b3434a', [x - 1.45 + k * 0.19, 14.84, 1.22], 0.06, 4); } }); };
/** iron railing on a floor of stone that goes round the bay */
const lyre = (q: Part, x: number, y: number, s: number): void => { const m = BLK, arm = [[0.03, -0.42], [0.2, -0.38], [0.32, -0.24], [0.33, -0.06], [0.25, 0.12], [0.2, 0.28], [0.25, 0.42], [0.36, 0.46], [0.4, 0.36]]; for (const t of [-1, 1]) arm.forEach(([u, v], i) => { if (i) q.limb(m, [x + t * arm[i - 1][0] * s, y + arm[i - 1][1] * s, 0.06], [x + t * u * s, y + v * s, 0.06], s * (0.075 - i * 0.005), s * (0.07 - i * 0.005), 5); }); q.box(m, x - s * 0.27, x + s * 0.27, y + s * 0.26, y + s * 0.32, 0.03, 0.1); q.box(m, x - s * 0.22, x + s * 0.22, y - s * 0.54, y - s * 0.45, 0.02, 0.12); q.box(m, x - s * 0.16, x + s * 0.16, y - s * 0.32, y - s * 0.27, 0.04, 0.09); q.detail(0.08, () => { for (const v of [-0.1, -0.035, 0.035, 0.1]) q.box(m, x + (v - 0.008) * s, x + (v + 0.008) * s, y - s * 0.3, y + s * 0.3, 0.05, 0.065); }); };
const stein = (x: number, w = 2.15, hi = 3.55, o: Partial<Hole> = {}): Hole => ({ x, w, lo: 0.3, hi, as: 'shop', kind: 'music', m: BLK, ring: 0, cols: 1, ...o }), frame8 = (q: Part, x: number, w = 2.15, hi = 3.55): void => { q.box(LEAD, x - w / 2 - 0.14, x + w / 2 + 0.14, hi, hi + 0.32, 0, 0.16, true); for (const s of [-1, 1]) q.box(LEAD, x + s * (w / 2 + 0.07) - 0.07, x + s * (w / 2 + 0.07) + 0.07, 0.25, hi, 0, 0.1); q.box(LEAD, x - w / 2 - 0.14, x + w / 2 + 0.14, 0.16, 0.3, 0, 0.14, true); };
const lamp = (q: Part, x: number, y: number): void => { q.box(BLK, x - 0.05, x + 0.05, y - 0.15, y + 0.1, 0, 0.05); q.limb(BLK, [x, y, 0.04], [x, y + 0.1, 0.4], 0.02, 0.02, 5); q.prism('glow#e9dfc4', [[x - 0.1, y - 0.3], [x + 0.1, y - 0.3], [x + 0.14, y + 0.05], [x - 0.14, y + 0.05]], 0.3, 0.52); q.box(BLK, x - 0.17, x + 0.17, y + 0.05, y + 0.12, 0.26, 0.56, true); };
/** the short returns of the recess between the two bays */
const step6 = (edge: number): Side => ({ edges: [edge], L: 1.02, x: [], holes: [], draw: (q, L) => { q.box(S6, 0, L, 20.75, 21.3, 0, 0.3); } });
export const Op6 = house({
  key: 'op6', house: 'w185904534', photos: ['kartaview:2075314937', 'kartaview:2075315465', 'kartaview:2080306537'], top: 25.5, foot: 5.3, wall: W6, trim: S6, rough: W6, base: S6, sashes: WHT, ground: { foot: [0.35, 0.04, '#a5a297'] },
  sides: [
    { edges: [18, 19], L: 18.25, x: X6, rows: { 1: { bays: { 1: null } }, 2: { bays: { 1: null } } }, holes: [stein(2.0), { x: 5.4, w: 1.9, lo: -1, hi: 3.2, as: 'glazed', kind: 'music', m: BLK, ring: 0, cols: 2 }, stein(8.8), stein(12.1), { x: 15.5, w: 2.2, lo: -1, hi: 4.3, arch: true, as: 'door', m: 'sash#2f2723', light: 'glass', ring: 0.14, deep: 0.55 }], draw: (q, L) => {
      dress6(q, L, X6, [X6[1]]); orie6(q, X6[1]); for (const x of [2.0, 8.8, 12.1]) frame8(q, x); frame8(q, 5.4, 1.9, 3.2); lyre(q, 5.4, 4.4, 0.95); for (const x of [3.6, 7.15, 10.45]) lamp(q, x, 2.7);
      const c = 15.5; archway(q, S6, c, 2.2, 4.3, { rim: 0.16, d: 0.08, head: true }); steps(q, S6, c - 2.6, c + 2.6, 4.92, [[0.14, 1.0], [0.18, 1.15]]); for (const s of [-1, 1]) bracket(q, S6, c + s * 1.75, 3.3, 4.92, 0, 0.95, 0.46); balcony(q, S6, c - 2.5, c + 2.5, 5.24, 1.15, 'iron'); q.detail(0.1, () => { for (let k = 0; k < 20; k++) { q.ball('#4f6b3d', [c - 2.2 + k * 0.23, 6.05 + (k % 4) * 0.05, 1.18], 0.13, 5); if (k % 2) q.ball('#b8353f', [c - 2.2 + k * 0.23, 6.2, 1.22], 0.065, 4); } }); letters(q, '#4b463e', '6', c, 4.62, 0.32, 0.1, 0.4, 0.03, true); pipe(q, 0.14, 20.4);
    } },
    step6(20), { edges: [21], L: 4.97, x: X6m, holes: [{ x: 2.5, w: 4.0, lo: 0.4, hi: 3.7, as: 'shop', kind: 'cafe', m: 'metal#2f5f94', ring: 0, cols: 3 }], draw: (q, L) => { dress6(q, L, X6m, []); q.box(S6, 0, L, 25.45, 26.1, -0.4, 0.02); awning(q, { m: 'cloth#7f93ad', d: 1.2, drop: 0.9, valance: 0.2 }, 0.45, 4.55, 4.2, 0.06); } }, step6(22),
    { edges: [23], L: 8.13, x: X6r, rows: { 1: { bays: { 0: null } }, 2: { bays: { 0: null } } }, holes: [{ x: 2.35, w: 2.0, lo: -1, hi: 3.7, as: 'glazed', kind: 'restaurant', m: 'sash#8fa391', ring: 0, cols: 2 }, { x: 5.95, w: 3.7, lo: 0.6, hi: 4.4, as: 'shop', kind: 'restaurant', m: 'sash#cfd4cb', ring: 0, cols: 4, rows: 2 }], draw: (q, L) => {
      dress6(q, L, X6r, [X6r[0]]); orie6(q, X6r[0]); const G: Mat = '#a5b3a1'; for (const [a, b, y0, y1] of [[3.65, 4.08, 0.05, 4.9], [7.82, 8.05, 0.05, 4.9], [4.08, 7.82, 4.42, 4.9], [4.08, 7.82, 0.05, 0.6]]) { q.box(G, a, b, y0, y1, 0, 0.1); q.detail(0.06, () => { for (let y = y0 + 0.14; y < y1; y += 0.16) q.box('#97a594', a, b, y, y + 0.02, 0.1, 0.112); }); }
      letters(q, '#e8e6df', 'Veggiezz', 4.6, 3.95, 1.05, 0.62, 5.0, 0.07, false); q.box('metal#8b8d8a', 2.2, 7.1, 3.4, 3.44, 0.55, 0.6); for (const x of [2.4, 4.6, 6.9]) q.box('metal#8b8d8a', x - 0.02, x + 0.02, 3.4, 3.44, 0, 0.6); pipe(q, L - 0.14, 20.4);
    } },
  ],
  rows: plainRow([[5.3, 9.75, 6.5, 8.85], [9.75, 13.85, 10.7, 12.95], [13.85, 17.5, 14.6, 16.75], [17.5, 21.7, 18.25, 20.25], [21.7, 25.5, 22.6, 24.55]], { w: 1.25, frame: 0.08, sash: [2, 2], sill: false, face: 'joints', course: 0.52, len: 60, deep: 0.012 }, [{}, {}, {}, { face: 'plain' }, { face: 'plain', w: 1.15 }]),
  members: [{ is: 'cornice', y: [5.0, 5.3], d: 0.3, under: 'none' }, { is: 'belt', y: [9.62, 9.9], d: 0.2 }, { is: 'belt', y: [13.72, 13.95], d: 0.2 }, { is: 'belt', y: [17.4, 17.58], d: 0.18 }, { is: 'belt', y: [20.5, 20.66], d: 0.16 }, { is: 'cornice', y: [21.3, 21.95], d: 0.95, under: 'none' }],
});

// ---------------------------------------------------------------- Opernring 8, Palais Zinner: grey-white and plain, a balcony of stone on four huge scrolls over the gate

const W8: Mat = '#ccc8bf', S8: Mat = '#cbc5b6', X8 = even(1.55, 29.55, 11);
export const Op8 = house({
  key: 'op8', house: 'r2499199', photos: ['kartaview:2080306537', 'kartaview:2075315465', 'kartaview:31131956', 'kartaview:31131957'], top: 26.9, foot: 5.7, wall: W8, trim: S8, rough: W8, base: '#d2cec6', sashes: WHT, ground: { foot: [0.3, 0.03, '#a8a49b'] },
  sides: [{ edges: [0, 1], L: 31.1, x: X8, holes: [{ x: 2.75, w: 3.9, lo: 0.25, hi: 3.95, as: 'shop', kind: 'home', m: 'sash#8a5c39', ring: 0, cols: 2 }, { x: 6.45, w: 2.4, lo: -1, hi: 3.95, as: 'glazed', kind: 'home', m: 'sash#8a5c39', ring: 0, cols: 2 }, { x: 9.9, w: 3.4, lo: 0.25, hi: 3.95, as: 'shop', kind: 'home', m: 'sash#8a5c39', ring: 0, cols: 2 }, { x: X8[5], w: 2.4, lo: -1, hi: 4.6, arch: true, as: 'door', m: 'sash#332c29', light: 'glass', ring: 0.18, deep: 0.6 }, { x: 19.5, w: 1.3, lo: -1, hi: 2.9, as: 'door', m: 'sash#8d8a82', ring: 0.1, light: 'glass' }, stein(22.6), stein(25.7), stein(28.8)], draw: (q, L) => {
    const S = S8; for (const [i, x] of X8.entries()) {
      for (const s of [-1, 1]) { bracket(q, S, x + s * 0.8, 9.2, 9.7, 0, 0.26, 0.17); q.box(S, x + s * 0.76 - 0.07, x + s * 0.76 + 0.07, 6.75, 9.2, 0, 0.07); bracket(q, S, x + s * 0.84, 13.05, 13.75, 0, 0.34, 0.18); q.box(S, x + s * 0.76 - 0.07, x + s * 0.76 + 0.07, 10.95, 13.2, 0, 0.08); bracket(q, S, x + s * 0.62, 14.62, 14.95, 0, 0.18, 0.15); }
      q.box(S, x - 0.98, x + 0.98, 9.7, 9.86, 0, 0.34, true); q.box(S, x - 0.72, x + 0.72, 9.25, 9.6, 0, 0.04); if (i < 4 || i > 6) { q.box(S, x - 0.9, x + 0.9, 6.55, 6.72, 0, 0.18, true); q.box(S, x - 0.8, x + 0.8, 6.02, 6.48, 0, 0.05); }
      q.box(S, x - 0.72, x + 0.72, 13.2, 13.7, 0, 0.05); q.detail(0.1, () => stucco(q, S, x, 13.44, 0.9)); gable(q, S, W8, x, 13.75, 1.12, 0.36, 0.4); q.box(S, x - 0.9, x + 0.9, 10.75, 10.92, 0, 0.18, true); q.box(S, x - 0.8, x + 0.8, 10.3, 10.68, 0, 0.05);
      q.box(S, x - 0.86, x + 0.86, 14.95, 15.08, 0, 0.18, true); q.box(S, x - 0.78, x + 0.78, 17.5, 17.75, 0, 0.05); q.box(S, x - 0.94, x + 0.94, 17.75, 17.92, 0, 0.3, true); q.box(S, x - 0.84, x + 0.84, 18.66, 18.8, 0, 0.18, true); for (const s of [-1, 1]) q.box(S, x + s * 0.6 - 0.08, x + s * 0.6 + 0.08, 18.48, 18.66, 0, 0.13); q.box(S, x - 0.8, x + 0.8, 20.95, 21.08, 0, 0.16, true); q.box(W8, x - 0.66, x + 0.66, 23.28, 23.38, 0, 0.1, true);
    }
    const c = X8[5], [a, b] = [X8[4] - 1.25, X8[6] + 1.25]; for (const s of [-1, 1]) for (const d of [1.75, 3.15]) { bracket(q, S, c + s * d, 3.55, 5.35, 0, 1.25, 0.5); q.box(S, c + s * d - 0.3, c + s * d + 0.3, 5.35, 5.5, 0, 1.3, true); q.detail(0.1, () => { q.ball(S, [c + s * d, 3.5, 0.2], [0.24, 0.2, 0.16], 6); }); } terrace(q, S, a, b, 5.72, 1.45, [], { rail: 'stone', h: 0.9, posts: [a + 0.2, c - 1.4, c + 1.4, b - 0.2] }); archway(q, S, c, 2.4, 4.6, { rim: 0.2, d: 0.1, head: true });
    // black shop with frames of oak, the piano shop with frames of lead
    q.box('#1f1d1c', 0.25, 12.1, 3.95, 5.0, 0, 0.16, true); for (const [u, v] of [[0.25, 0.8], [4.7, 5.25], [7.65, 8.2], [11.6, 12.1]]) q.box('#1f1d1c', u, v, 0, 3.95, 0, 0.14, true); q.box('#1f1d1c', 0.25, 12.1, 0, 0.25, 0, 0.13); letters(q, '#e2dfd8', 'KAPO', 2.75, 4.45, 0.42, 0.17, 1.8, 0.02, false); letters(q, '#cfcac0', 'MANUFACTURE', 9.9, 4.45, 0.18, 0.17, 1.9, 0.01, false);
    for (const x of [22.6, 25.7, 28.8]) frame8(q, x); letters(q, '#35322e', 'STEINWAY & SONS', 25.7, 4.28, 0.36, 0.05, 6.4, 0.05, true); lyre(q, 25.7, 5.0, 0.7); lamp(q, 20.7, 2.7); lamp(q, 13.05, 2.7); eaves(q, L, 26.9, 0.5, 0.3, -0.9, 'metal#6b7175'); pipe(q, 0.14, 22.0); pipe(q, L - 0.14, 22.0);
  } }],
  rows: plainRow([[5.7, 10.2, 6.75, 9.2], [10.2, 14.45, 10.95, 13.15], [14.45, 18.3, 15.1, 17.45], [18.3, 22.4, 18.8, 20.85], [22.4, 26.9, 23.4, 25.4]], { w: 1.3, frame: 0.08, sash: [2, 2], sill: false }, [{}, {}, { frame: 0.14 }, { frame: 0.12 }, { frame: 0, w: 1.2 }]),
  members: [{ is: 'cornice', y: [5.45, 5.75], d: 0.28, under: 'none' }, { is: 'belt', y: [10.05, 10.25], d: 0.16 }, { is: 'belt', y: [14.4, 14.6], d: 0.18 }, { is: 'belt', y: [18.22, 18.4], d: 0.14 }, { is: 'cornice', y: [21.9, 22.4], d: 0.45, under: 'teeth' }, { is: 'cornice', y: [26.5, 26.9], d: 0.45, under: 'none' }],
});

// ---------------------------------------------------------------- Opernring 10 / Goethegasse 3, Palais Schey: banded stone with round shop windows, triangular and round gables, quoins, a balustrade in the attic

const W10: Mat = '#cecbc3', S10: Mat = '#d3d0c8', B10: Mat = 'sash#6b5644', X10 = even(1.95, 30.65, 11), X10a = even(1.95, 12.55, 5), X10b = even(1.95, 12.85, 5);
const quoins = (q: Part, x: number, side: number, thin = false): void => { for (let y = 8.95, k = 0; y < 21.9; y += 0.52, k++) { const w = (k % 2 ? 0.85 : 0.55) * (thin ? 0.68 : 1), a = side < 0 ? x : x - w; q.box(S10, a, a + w, y + 0.03, y + 0.49, 0, 0.09, true); } };
const dress10 = (q: Part, L: number, xs: number[], o: { ends?: [boolean, boolean]; cols?: boolean; small?: boolean } = {}): void => {
  const S = S10; for (const x of xs) {
    // mezzanine between pilasters; first floor: gables over half columns with a balustrade below
    for (const s of [-1, 1]) { q.box(S, x + s * 0.72 - 0.1, x + s * 0.72 + 0.1, 5.35, 7.35, 0, 0.09); q.box(S, x + s * 0.72 - 0.14, x + s * 0.72 + 0.14, 7.2, 7.35, 0, 0.13, true); if (o.cols) col(q, S, x + s * 0.88, 0.12, 9.55, 12.45, 0.14, { leafy: true }); else pil(q, S, x + s * 0.86, 0.24, 9.55, 12.45, 0.12, { flutes: false }); bracket(q, S, x + s * 0.88, 8.85, 9.45, 0, 0.26, 0.2); q.box(S, x + s * 0.82 - 0.11, x + s * 0.82 + 0.11, 14.8, 17.5, 0, 0.1); bracket(q, S, x + s * 0.82, 17.4, 17.85, 0, 0.26, 0.17); }
    q.box(S, x - 1.12, x + 1.12, 12.45, 12.85, 0, 0.26, true); gable(q, S, W10, x, 12.85, 1.2, 0.36, 0.55); q.balustrade(S, x - 0.68, x + 0.68, 8.95, 0.5, 0.1, 0.2, 0.15); q.box(S, x - 1.05, x + 1.05, 9.42, 9.55, 0, 0.28, true); q.box(S, x - 1.0, x + 1.0, 17.85, 17.98, 0, 0.3, true); bowHood(q, S, x, 17.95, 1.05, 0.4); q.box(S, x - 0.68, x + 0.68, 17.5, 17.85, 0, 0.06); q.box(S, x - 0.95, x + 0.95, 14.62, 14.8, 0, 0.2, true);
    q.box(S, x - 0.82, x + 0.82, 19.35, 19.5, 0, 0.18, true); for (const s of [-1, 1]) bracket(q, S, x + s * 0.62, 19.05, 19.35, 0, 0.16, 0.14); q.arc(S, x, 21.25, 0.55, 0.72, 0, 0.1, 0, Math.PI, 10); for (const s of [-1, 1]) q.box(S, x + s * 0.63 - 0.08, x + s * 0.63 + 0.08, 19.5, 21.25, 0, 0.08); q.detail(0.1, () => { sprig(q, S, x, 22.05, 0.7, 0.34, 0.08); });
  }
  q.detail(0.1, () => { const n = Math.round(L / 0.62), u = L / n; for (let k = 0; k < n; k++) { const x = (k + 0.5) * u; if (k % 5 === 2) bracket(q, S, x, 4.52, 4.9, 0, 0.15, 0.14); else q.ball(S, [x, 4.7, 0.05], [0.1, 0.1, 0.05], 6); } });
  corbels(q, S, 0.05, L - 0.05, 22.75, 23.35, 0.72, 0.62, 0.24); if (o.ends?.[0]) quoins(q, 0, -1, L < 4); if (o.ends?.[1]) quoins(q, L, 1, L < 4);
  q.flat(W10, 0, L, 23.9, 26.3, 0.03); const n = Math.max(1, Math.round(L / 3.2)), u = L / n; for (let k = 0; k <= n; k++) q.box(S, Math.max(0, k * u - 0.4), Math.min(L, k * u + 0.4), 23.9, 25.9, 0.12, 0.55, true); q.box(S, 0, L, 23.9, 24.35, 0.14, 0.5); q.box(S, 0, L, 25.65, 25.9, 0.14, 0.55, true); if (L > 2) for (let k = 0; k < n; k++) q.balustrade(S, k * u + 0.42, (k + 1) * u - 0.42, 24.35, 1.3, 0.34, 0.26, 0.2);
};
/** plinth of panels, small windows in broad frames above it, as in Goethegasse */
const low10 = (q: Part, L: number, xs: number[]): void => { const S = S10; q.box(S, 0, L, 0.3, 1.62, 0, 0.1); q.box(S, 0, L, 1.62, 1.82, 0, 0.24, true); const n = Math.round(L / 0.72), u = L / n; for (let k = 0; k < n; k++) field(q, S, k * u + 0.08, (k + 1) * u - 0.08, 0.45, 1.5, 0.05, 0.1 + 0.05); for (const x of xs) { q.box(S, x - 0.94, x + 0.94, 1.82, 2.0, 0, 0.2, true); } };
const small10 = (x: number): Hole => ({ x, w: 1.1, lo: 2.0, hi: 3.7, as: 'sash', m: B10, ring: 0.3, sill: false, bars: true });
export const Op10 = house({
  key: 'op10', house: 'w185904535', photos: ['pmx:c409da4d', 'commons:Wien 01 Goethegasse a.jpg', 'kartaview:2080306537'], top: 26.3, foot: 4.95, wall: W10, trim: S10, rough: W10, base: W10, sashes: B10, ground: { foot: [0.3, 0.06, '#b0aca3'], course: 0.44, len: 1.15, deep: 0.035, from: 0.3, to: 4.35 },
  sides: [
    { edges: [33], L: 14.5, x: X10a, holes: X10a.map(small10), draw: (q, L) => { dress10(q, L, X10a, { ends: [true, true], cols: true }); low10(q, L, X10a); } },
    { edges: [32], L: 1.6, x: [], holes: [], ground: { len: 60 }, draw: (q, L) => dress10(q, L, []) },
    { edges: [31], L: 3.3, x: [1.65], holes: [small10(1.65)], draw: (q, L) => { dress10(q, L, [1.65], { ends: [true, true], cols: true }); low10(q, L, [1.65]); } },
    { edges: [30], L: 1.7, x: [], holes: [], ground: { len: 60 }, draw: (q, L) => dress10(q, L, []) },
    { edges: [28, 29], L: 3.5, x: [1.75], holes: [{ x: 1.75, w: 2.2, lo: -1, hi: 4.1, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0.2, deep: 0.55 }], draw: (q, L) => { dress10(q, L, [1.75], { cols: true }); archway(q, S10, 1.75, 2.2, 4.1, { rim: 0.26, d: 0.14, head: true }); terrace(q, S10, 0.1, L - 0.1, 8.75, 1.2, [0.5, L - 0.5], { drop: 0.9, w: 0.4, rail: 'stone', h: 0.86 }); } },
    { edges: [27], L: 1.6, x: [], holes: [], ground: { len: 60 }, draw: (q, L) => dress10(q, L, []) },
    { edges: [26], L: 3.3, x: [1.65], holes: [small10(1.65)], draw: (q, L) => { dress10(q, L, [1.65], { ends: [true, true], cols: true }); low10(q, L, [1.65]); } },
    { edges: [25], L: 1.5, x: [], holes: [], ground: { len: 60 }, draw: (q, L) => dress10(q, L, []) },
    { edges: [24], L: 14.8, x: X10b, holes: X10b.map(small10), draw: (q, L) => { dress10(q, L, X10b, { ends: [true, true], cols: true }); low10(q, L, X10b); } },
    { edges: [22, 23], L: 32.6, x: X10, holes: X10.map((x, i): Hole => (i === 5 ? { x, w: 2.0, lo: -1, hi: 3.95, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0.18, wedge: 0.4, deep: 0.55 } : { x, w: 1.75, lo: i % 4 === 1 ? -1 : 0.4, hi: 3.75, arch: true, as: i % 4 === 1 ? 'glazed' : 'shop', kind: 'home', m: BLK, ring: 0.16, wedge: 0.35, light: 'glass' })), draw: (q, L) => { dress10(q, L, X10, { ends: [true, true] }); letters(q, 'glow#e8e4da', 'bulthaup', X10[4], 2.75, 0.26, -0.05, 1.4, 0.01, false); blocks(q, S10, 0.1, L - 0.1, 8.0, 8.14, 0.14, 0.3); terrace(q, S10, X10[4] - 1.3, X10[6] + 1.3, 8.75, 1.15, [X10[4] - 1.0, X10[5] - 1.35, X10[5] + 1.35, X10[6] + 1.0], { drop: 0.9, w: 0.4, rail: 'stone', h: 0.86 }); } },
  ],
  rows: plainRow([[4.95, 8.55, 5.45, 7.2], [8.55, 14.2, 9.6, 12.35], [14.2, 18.9, 14.85, 17.45], [18.9, 26.3, 19.5, 21.8]], { w: 1.2, frame: 0, sash: [2, 2], sill: false }, [{ face: 'joints', course: 0.42, len: 1.15, deep: 0.03 }, { w: 1.3 }, { w: 1.25, frame: 0.05 }, { w: 1.1, arch: true }]),
  members: [{ is: 'belt', y: [4.42, 4.52], d: 0.1 }, { is: 'belt', y: [4.9, 5.12], d: 0.2 }, { is: 'cornice', y: [8.14, 8.75], d: 0.5, under: 'none' }, { is: 'belt', y: [14.05, 14.3], d: 0.2 }, { is: 'belt', y: [22.45, 22.62], d: 0.12 }, { is: 'cornice', y: [23.3, 23.95], d: 1.0, under: 'none' }],
});


import type { Pt2 } from '../../../types';
import type { Mat, Part, V3 } from '../../heroes/iconicKit';
import { mask } from '../../heroes/ringOrnament';
import { bracket, stamp } from '../../landmarks/palais-ephrussi/kit';
import { corner } from './franziskanerPlatz';
import { lantern, letters, type Hole } from './herrengassePieces';
import { festoon, glazed, hem, ledge, rails, stony } from './kaerntnerPieces';
import { bay, bowed, even, house, pipe, same, shops, type Bay } from './viertelKit';

/** Weihburggasse, second part: hotel and palaces near Kärntner Straße, the houses towards Seilerstätte. */

const IRON: Mat = 'iron#26282b';

// ---------------------------------------------------------------- no. 3, Hotel Kaiserin Elisabeth: yellow blocks below, ochre plaster above

const YEL3: Mat = '#cbbd95', OCH3: Mat = '#ccae88', X3 = even(1.65, 31.75, 11), PLUM: Mat = 'metal#4a2429';
const shop3 = (x: number, board: string, kind: Bay['kind']): Bay => ({ x, w: 1.95, hi: 3.45, lo: 0.4, kind, n: 2, doors: [1], m: PLUM, board, bh: 0.42, bm: '#43252a', ink: '#e4ddcf' });
export const W3 = house({
  key: 'fr03', house: 'r1541789', photos: ['commons:Haus-Weihburggasse 3-01.jpg', 'commons:Hotel Kaiserin Elisabeth.jpg', 'commons:Weihburggasse 3-IMG 1872.JPG'],
  top: 21.6, foot: 5.4, wall: OCH3, trim: '#c9b68c', base: YEL3, rough: YEL3, sashes: 'sash#e3e1da', ground: { course: 0.56, len: 60, deep: 0.03, from: 0.7, to: 4.9, foot: [0.65, 0.06, '#a99a80'] },
  sides: [{
    edges: [33, 32, 31], names: [[1.6, 'cigars', 'tobacco'], [8.2, 'ALEXANDRE SHOP', 'bags']], L: 33.4, x: X3,
    bays: [shop3(X3[0], 'ERLMEIER', 'fashion'), shop3(X3[2], 'BURTON', 'fashion2'), shop3(X3[4], 'JOVANOVIC', 'luxury'), shop3(X3[6], 'JOVANOVIC', 'fashion'), shop3(X3[7] + 0.4, 'COIFFEUR', 'hair'), { x: X3[8] + 1.35, w: 2.2, hi: 3.5, kind: 'hotel', n: 3, doors: [1], m: 'sash#4b2a1d' }],
    holes: same<Hole>([X3[1], X3[3], X3[5], X3[10]], { w: 1.25, lo: 1.0, hi: 3.2, as: 'sash', m: PLUM, ring: 0.16, out: 0.05 }),
    draw: (q, L) => {
      letters(q, 'metal#5d4a42', 'HOTEL KAISERIN ELISABETH', X3[4], 5.05, 0.5, 0.05, 11, 0.06); for (const b of [X3[0], X3[2], X3[4], X3[6], X3[7] + 0.4]) for (const s of [-1, 1]) q.box('#a4957c', b + s * 1.09 - 0.11, b + s * 1.09 + 0.11, -0.4, 3.6, 0, 0.09);
      // canopy of glass on two iron scrolls, box with the name
      const c = X3[8] + 1.35, g: Mat = 'metal#4b625c'; q.quad('sky#8fa79c', [c - 1.75, 4.05, 1.75], [c + 1.75, 4.05, 1.75], [c + 1.75, 4.45, 0.02], [c - 1.75, 4.45, 0.02]); q.quad('sky#8fa79c', [c - 1.75, 4.42, 0.02], [c + 1.75, 4.42, 0.02], [c + 1.75, 4.02, 1.75], [c - 1.75, 4.02, 1.75]); q.box(g, c - 1.8, c + 1.8, 3.88, 4.08, 1.7, 1.78, true); for (let k = 0; k <= 6; k++) { const x = c - 1.75 + k * 0.583; q.limb(g, [x, 4.47, 0.02], [x, 4.07, 1.75], 0.025, 0.025, 4); }
      for (const s of [-1, 1]) { const x = c + s * 1.7, p: V3[] = Array.from({ length: 8 }, (_, k) => { const a = (k * Math.PI) / 14; return [x, 2.6 + Math.sin(a) * 1.35, 1.7 - Math.cos(a) * 1.65]; }); for (let k = 0; k < 7; k++) q.limb(g, p[k], p[k + 1], 0.05, 0.05, 5); }
      q.box('metal#c9c6be', c - 0.9, c + 0.9, 4.75, 5.55, 0.7, 0.95, true); letters(q, '#a5342d', 'HOTEL', c, 5.3, 0.36, 0.955, 1.6, 0.01); letters(q, '#3a3836', 'KAISERIN ELISABETH', c, 4.93, 0.17, 0.955, 1.6, 0.008); for (const s of [-1, 1]) q.limb(IRON, [c + s * 0.7, 5.5, 0], [c + s * 0.7, 5.5, 0.75], 0.02, 0.02, 4);
      corner(q, '#c9b98f', 0, 1, 5.5, 10.6, 0.72, 0.55, 0.05); void L;
    },
  }],
  rows: [
    { y: [5.4, 10.75], w: 1.4, lo: 6.05, hi: 8.85, wall: YEL3, rough: YEL3, face: 'rough', course: 0.52, len: 1.5, deep: 0.03, head: 'gable', frieze: 0.3, rise: 0.5, out: 0.36, frame: 0.1, sash: [2, 2] },
    { y: [10.75, 14.35], w: 1.28, lo: 11.35, hi: 13.45, head: 'slab', frieze: 0.18, out: 0.24, frame: 0.16, sash: [2, 3] },
    { y: [14.35, 17.7], w: 1.25, lo: 14.85, hi: 16.75, head: 'slab', frieze: 0.14, out: 0.18, frame: 0.16, sash: [2, 3] },
    { y: [17.7, 21.6], w: 1.2, lo: 18.1, hi: 19.75, frame: 0.16, sash: [2, 2] },
  ],
  members: [{ is: 'cornice', y: [5.42, 5.82], d: 0.22, under: 'none' }, { is: 'cornice', y: [10.4, 10.85], d: 0.26, under: 'none' }, { is: 'cornice', y: [20.5, 21.62], d: 0.72, under: 'corbels', step: 0.75 }],
});

// ---------------------------------------------------------------- no. 4, Palais Pereira: arches below, a long balcony on lions' consoles; in the Rauhensteingasse the inn of the white chimney sweep

const GREY4: Mat = '#c6bdb2', TRIM4: Mat = '#cbc3b8', BROWN4: Mat = 'sash#58382d', XW = even(1.95, 12.9, 4), XM = even(2.0, 25.4, 7), XR = even(1.75, 25.75, 9), GREEN4: Mat = 'sash#2d5144';
const arch4 = (x: number, kind: Bay['kind'], m: Mat, door = false): Bay => ({ x, w: 2.1, hi: 4.4, lo: 0.55, arch: true, kind, n: 1, doors: door ? [0] : [], m });
/** lantern with red and green glass on an iron arm */
const lamp4 = (q: Part, x: number, y: number, red: boolean): void => { q.limb(IRON, [x, y + 0.95, 0], [x, y + 0.95, 0.55], 0.025, 0.025, 5); q.limb(IRON, [x, y + 0.95, 0.55], [x, y + 0.7, 0.55], 0.02, 0.02, 4); q.lathe(IRON, [[0.3, y + 0.62], [0.24, y + 0.7], [0.04, y + 0.76]], x, 0.55, 6); q.lathe(red ? 'glow#8d2c26' : 'glow#3f6a55', [[0.15, y], [0.27, y + 0.62]], x, 0.55, 6); q.lathe(IRON, [[0, y - 0.14], [0.16, y]], x, 0.55, 6); for (let k = 0; k < 6; k++) { const a = (k * Math.PI) / 3; q.limb(IRON, [x + Math.sin(a) * 0.15, y, 0.55 + Math.cos(a) * 0.15], [x + Math.sin(a) * 0.27, y + 0.62, 0.55 + Math.cos(a) * 0.27], 0.014, 0.014, 4); } };
/** board of the inn over the street with the white sweep, his ladder on the shoulder */
function sweep4(q: Part, x: number): void {
  const w: Mat = '#e4e1da'; q.limb(IRON, [x, 5.55, 0], [x, 5.55, 2.1], 0.035, 0.03, 6); q.limb(IRON, [x, 4.6, 0], [x, 5.55, 0.95], 0.022, 0.022, 5); q.limb(IRON, [x, 6.4, 0], [x, 5.55, 0.75], 0.022, 0.022, 5);
  for (const s of [-1, 1]) q.on(s < 0 ? [x - 0.03, 0.65] : [x + 0.03, 2.0], s < 0 ? [x - 0.03, 2.0] : [x + 0.03, 0.65], (p, l) => { p.box(IRON, -0.05, l + 0.05, 4.5, 5.45, 0, 0.03); p.box('glow#ded9cb', 0.02, l - 0.02, 4.57, 5.38, 0.03, 0.04); letters(p, '#26221f', 'RESTAURANT', l / 2, 5.18, 0.17, 0.042, 1.1, 0.004); letters(p, '#26221f', 'Rauchfangkehrer', l / 2, 4.78, 0.22, 0.042, 1.24, 0.004); });
  const c: V3 = [x, 5.6, 1.4]; for (const s of [-1, 1]) q.limb(w, [x, c[1], c[2] + s * 0.17], [x, c[1] + 0.5, c[2] + s * 0.04], 0.05, 0.07, 6); q.limb(w, [x, c[1] + 0.48, c[2]], [x, c[1] + 0.9, c[2] + 0.03], 0.1, 0.12, 8); q.ball(w, [x, c[1] + 1.04, c[2] + 0.04], 0.095, 8); q.lathe(w, [[0.14, c[1] + 1.1], [0.09, c[1] + 1.12], [0.1, c[1] + 1.32], [0, c[1] + 1.32]], x, c[2] + 0.04, 8); q.limb(w, [x, c[1] + 0.85, c[2] + 0.12], [x, c[1] + 0.62, c[2] + 0.32], 0.035, 0.03, 5);
  for (const s of [-0.07, 0.07]) q.limb(w, [x + s, c[1] + 0.45, c[2] - 0.55], [x + s, c[1] + 0.95, c[2] + 0.5], 0.018, 0.018, 4); for (let k = 0; k < 6; k++) { const t = k / 5.5; q.limb(w, [x - 0.07, c[1] + 0.47 + t * 0.48, c[2] - 0.5 + t], [x + 0.07, c[1] + 0.47 + t * 0.48, c[2] - 0.5 + t], 0.012, 0.012, 4); }
}
export const W4 = house({
  key: 'fr04', house: 'r1541548', photos: ['commons:Palais Pereira-Weihburgg 4.JPG', 'commons:Weihburggasse and Rauhensteingasse, Vienna.jpg', 'commons:Wien Zentrum 2009 PD 20091006 006.JPG', 'commons:Wien Weihburggasse.jpg'],
  top: 24.9, foot: 5.75, wall: GREY4, trim: TRIM4, sashes: BROWN4, ground: { foot: [0.75, 0.07, '#a39b90'] },
  sides: [
    { edges: [0], L: 27.5, x: XR, bays: XR.map((x, i) => arch4(x, 'restaurant', GREEN4, i === 3)), draw: (q) => { XR.forEach((x, i) => { if (i < 8) lamp4(q, x + 1.5, 2.85, i % 3 !== 1); }); sweep4(q, XR[7] + 0.6); letters(q, '#3a3230', 'RESTAURANT ZUM WEISSEN RAUCHFANGKEHRER', XR[4], 5.0, 0.3, 0.02, 13, 0.03); } },
    { edges: [1], L: 14.85, x: XW, bays: [arch4(XW[0], 'restaurant', GREEN4), arch4(XW[1], 'fashion', BROWN4), arch4(XW[2], 'home', BROWN4, true), arch4(XW[3], 'fashion', BROWN4)], draw: (q) => { lamp4(q, 0.35, 2.85, true); q.box('glow#dcd6c8', XW[2] - 1.0, XW[2] + 1.0, 4.65, 5.3, 0.5, 0.75, true); letters(q, '#5c5347', 'HUBER & LERNER', XW[2], 4.98, 0.24, 0.755, 1.8, 0.01, false); } },
    { edges: [2], L: 1.2, x: [] },
    {
      edges: [3], names: [[22.1, 'MARCCAIN', 'fashion']], L: 27.4, x: XM, holes: [{ x: XM[3], w: 2.5, lo: -1, hi: 4.75, arch: true, as: 'door', m: 'sash#4a2a20', light: 'glass', ring: 0.28, out: 0.12 }],
      bays: [arch4(XM[0], 'fashion', BROWN4), arch4(XM[1], 'luxury', BROWN4, true), { x: XM[2] - 0.15, w: 2.7, hi: 3.95, lo: 0.6, kind: 'beauty', n: 3, doors: [1], m: 'sash#6b3324', board: 'HAND & FUSSPFLEGE', bh: 0.55, ink: '#d9c08b' }, arch4(XM[4], 'fashion', BROWN4), arch4(XM[5], 'jewelry', BROWN4), arch4(XM[6], 'shoes', BROWN4, true)],
      draw: (q) => { stony(q, TRIM4, XM[2] - 1.35, XM[4] + 1.35, 5.95, 1.35, [], 0.4); for (const x of [XM[2] - 0.95, XM[3] - 1.75, XM[3] + 1.75, XM[4] + 0.95]) { bracket(q, TRIM4, x, 4.0, 5.7, 0, 1.15, 0.5); mask(q, TRIM4, x, 4.35, 0.6, 0.3); } },
    },
    { edges: [4], L: 1.05, x: [] },
    { edges: [5], names: [[6.6, 'Sluka', 'cafe']], L: 14.8, x: XW, bays: XW.map((x, i) => arch4(x, (['fashion', 'fashion', 'bags', 'men'] as const)[i], BROWN4, i === 1)), draw: (q) => { q.on([13.7, 0.1], [13.7, 1.3], (p, l) => { p.box('#1f1f21', 0, l, 4.6, 5.7, -0.05, 0.05, true); letters(p, '#dcdad4', 'MARCCAIN', l / 2, 5.15, 0.22, 0.052, 1.0, 0.004, false); }); } },
  ],
  rows: [
    { y: [5.75, 10.6], w: 1.4, lo: 6.7, hi: 9.35, head: 'slab', frieze: 0.34, out: 0.36, carved: true, posts: 'pilasters', frame: 0.1, apron: 'panel', sash: [2, 3] },
    { y: [10.6, 15.0], w: 1.35, lo: 11.35, hi: 13.75, head: 'slab', frieze: 0.26, out: 0.3, posts: 'pilasters', frame: 0.1, sash: [2, 3] },
    { y: [15.0, 18.8], w: 1.3, lo: 15.6, hi: 17.7, head: 'slab', frieze: 0.12, out: 0.18, frame: 0.16, sash: [2, 3] },
    { y: [18.8, 24.4], w: 1.25, lo: 19.4, hi: 21.1, frame: 0.16, sash: [2, 2] },
  ],
  members: [{ is: 'cornice', y: [5.6, 6.0], d: 0.24, under: 'none' }, { is: 'belt', y: [10.45, 10.7], d: 0.1 }, { is: 'belt', y: [14.85, 15.05], d: 0.08 }, { is: 'belt', y: [18.6, 18.8], d: 0.08 }, { is: 'cornice', y: [23.1, 24.92], d: 0.95, under: 'corbels', step: 0.85 }],
});

// ---------------------------------------------------------------- no. 9, Lilienfelderhof: marble and bronze below, bows, and on the corner a round attic with a figure

const CREAM9: Mat = '#ccc6b9', MARBLE: Mat = '#cdc9c1', BRONZE9: Mat = 'metal#3d4a44', WHITE9: Mat = 'sash#dcdad3', GOLD9: Mat = 'metal#b99a4a';
/** one of the two sides; `s` is 1 where the corner is at the left end */
function side9(q: Part, L: number, s: 1 | -1, mids: number[]): void {
  const at = (u: number): number => (s > 0 ? u : L - u), C = CREAM9, bowsAt = [4.55, L - 4.55], box = (m: Mat, a: number, b: number, y0: number, y1: number, z0: number, z1: number): void => q.box(m, Math.min(at(a), at(b)), Math.max(at(a), at(b)), y0, y1, z0, z1);
  // glazed storey between piers of marble, bronze ledge, lamps like shields
  const piers = [1.2, 6.95, ...even(6.95, L - 6.95, mids.length > 4 ? 5 : 4).slice(1, -1), L - 6.95, L - 1.2];
  for (let i = 0; i + 1 < piers.length; i++) {
    const [a, b] = [piers[i] + 0.35, piers[i + 1] - 0.35], [l, r] = [Math.min(at(a), at(b)), Math.max(at(a), at(b))], k = Math.max(3, Math.round((r - l) / 0.75));
    glazed(q, { kind: 'fashion2', from: l, width: r - l, seed: 0.3 }, l, r, 4.25, 6.65, 0.04, BRONZE9, k, [], 0.05); q.detail(0.05, () => { for (const y of [4.85, 5.45, 6.05]) q.box(BRONZE9, l, r, y - 0.02, y + 0.02, 0.05, 0.1); });
    bay(q, { x: (l + r) / 2, w: r - l, hi: 3.3, lo: 0.25, kind: i % 2 ? 'fashion' : 'luxury', n: Math.max(2, Math.round((r - l) / 1.6)), doors: i % 2 ? [1] : [], m: 'metal#26292a', seed: 0.2 + i * 0.13, board: ['PRADA', 'SLOWEAR', 'DANTENDORFER', 'JOVANOVIC PELZE', undefined, 'PELZE'][i % 6], bh: 0.45, bm: i ? '#23282a' : MARBLE, ink: i ? '#d8cda8' : '#55524c' });
  }
  for (const u of piers) { box(BRONZE9, u - 0.22, u + 0.22, 7.0, 7.75, 0, 0.32); q.ball('glow#dcdcd2', [at(u), 6.55, 0.2], [0.2, 0.45, 0.12], 10); }
  box('#d8d2bc', 0, L, 6.68, 7.05, 0, 0.03); ledge(q, BRONZE9, 0, L, 0, [[0, 7.05], [0.1, 7.1], [0.22, 7.25], [0.22, 7.36], [0, 7.42]]);
  // corner pier: bands below, flutes above
  for (let k = 0; k < 7; k++) box(C, 0, 2.2, 7.45 + k * 0.52, 7.9 + k * 0.52, 0, 0.16); ledge(q, C, Math.min(at(0), at(2.3)), Math.max(at(0), at(2.3)), 0.1, [[0, 11.1], [0.14, 11.25], [0.3, 11.55], [0.3, 11.75], [0, 11.95]]); q.detail(0.1, () => { for (let k = 0; k < 6; k++) box(C, 0.35 + k * 0.3, 0.5 + k * 0.3, 12.3, 21.4, 0, 0.07); });
  // the bows with their arched windows and balconies
  for (const u of bowsAt) {
    const c = at(u), g = { x: c, w: 2.7, lo: 7.7, hi: 10.55, rise: 0.75 }; hem(q, C, g, 0, 0.18, 0.1); q.pane({ x: c, w: 2.7, lo: 7.75, hi: 9.8 }, 0.02, WHITE9, 6, 5, 0.035); q.pane({ x: c, w: 1.9, lo: 9.8, hi: 10.3 }, 0.02, WHITE9, 4, 0, 0.035);
    const foot = bowed(q, { c, half: 2.15, r: 2.75, y0: 11.9, y1: 21.9, floors: [[12.45, 14.4], [15.5, 17.6], [18.8, 20.7]], wall: C, sash: WHITE9, pier: 0.52 }); q.run(foot, [[-0.9, 10.75], [-0.35, 10.95], [0.05, 11.25], [0.1, 11.9], [0.28, 12.0], [0.28, 12.15], [-0.05, 12.2]], C); q.run(foot, [[0, 21.4], [0.1, 21.5], [0.12, 21.9], [0.4, 22.2], [0.5, 22.5], [-0.6, 22.55]], C);
    for (let i = 0; i < 3; i++) q.on(foot[i], foot[i + 1], (p, l) => p.detail(0.12, () => { for (let k = 0; k < 5; k++) p.ball(C, [(l * (k + 0.5)) / 5, 21.7, 0.13], [0.11, 0.14, 0.05], 6); for (const x of [l / 2 - 0.35, l / 2 + 0.35]) p.arc(C, x, 11.6, 0.08, 0.17, 0.1, 0.15, 0, Math.PI * 2, 10); }));
    for (const e of [-1, 1]) { const x = c + e * 2.42; q.box(C, x - 0.27, x + 0.27, 10.4, 21.6, 0, 0.22); stamp(q, 'fr herm9', x, 0, 0, (p) => { p.ball(C, [0, 14.3, 0.42], [0.2, 0.25, 0.2], 9); p.limb(C, [0, 12.2, 0.3], [0, 13.9, 0.34], 0.2, 0.27, 8); p.detail(0.12, () => { for (let k = 0; k < 9; k++) p.ball('#c2bcae', [Math.cos(k * 1.9) * 0.27, 14.45 + Math.sin(k * 2.3) * 0.26, 0.42 + (k % 3) * 0.06], 0.12, 6); }); }); }
  }
  // wide arched windows and the long balcony of the middle
  const [a, b] = [7.4, L - 7.4], n = mids.length > 4 ? 4 : 3; for (const v of even(a + (b - a) / (2 * n), b - (b - a) / (2 * n), n)) { const c = at(v), w = Math.min(3.1, (b - a) / n - 0.75); hem(q, C, { x: c, w, lo: 7.7, hi: 10.5, rise: 0.6 }, 0, 0.16, 0.1); q.pane({ x: c, w, lo: 7.75, hi: 9.9 }, 0.02, WHITE9, 7, 5, 0.035); q.pane({ x: c, w: w * 0.74, lo: 9.9, hi: 10.32 }, 0.02, WHITE9, 5, 0, 0.035); }
  const [l, r] = [Math.min(at(a), at(b)), Math.max(at(a), at(b))]; ledge(q, C, l, r, 0, [[0, 10.75], [0.35, 10.95], [0.7, 11.15], [0.75, 11.3], [0.75, 11.95], [0.85, 12.0], [0.85, 12.12], [0, 12.15]]); q.detail(0.12, () => { for (let x = l + 0.5; x < r - 0.3; x += 0.85) { q.arc(C, x, 11.62, 0.1, 0.2, 0.75, 0.8, 0, Math.PI * 2, 10); q.ball(C, [x + 0.42, 11.62, 0.76], [0.1, 0.12, 0.05], 6); } });
  for (const x of mids) { q.box(C, x + 0.85, x + 1.3, 12.6, 21.5, 0, 0.1); if (mids.length > 4) { rails(q, GOLD9, x - 0.72, x + 0.72, 18.55, 0.75, 0.32, 0.18, 0.04); q.box(C, x - 0.78, x + 0.78, 18.4, 18.56, 0, 0.36, true); } }
}
/** attic over the corner: round on both sides, windows between it, over the edge a figure with spread arms */
function crown9(q: Part, s: 1 | -1, L: number): void {
  const at = (u: number): number => (s > 0 ? u : L - u), C = CREAM9, [l, r] = [Math.min(at(0), at(6.7)), Math.max(at(0), at(6.7))], c = at(4.55);
  q.box(C, l, r, 24.3, 27.7, -3.2, 0.05, true); const foot = bowed(q, { c, half: 1.9, r: 2.6, y0: 24.3, y1: 27.8, floors: [[25.1, 26.8]], wall: C, sash: WHITE9, pier: 0.4 }); q.run(foot, [[0, 27.7], [0.12, 27.76], [0.16, 27.95], [-0.5, 28.0]], 'metal#5b6462'); ledge(q, 'metal#5b6462', l, r, 0.05, [[0, 27.6], [0.12, 27.66], [0.16, 27.85], [0, 27.9]]);
  const u: Pt2[] = [[at(0), 27.7], [at(2.3), 27.7], [at(1.9), 28.4], [at(0), 28.9]]; q.prism(C, s > 0 ? u : u.reverse(), -0.6, 0.08); q.detail(0.1, () => { for (let k = 0; k < 4; k++) q.box(C, Math.min(at(0.8 + k * 0.3), at(0.95 + k * 0.3)), Math.max(at(0.8 + k * 0.3), at(0.95 + k * 0.3)), 24.7, 27.2, 0.05, 0.12); });
}
const M9L = even(8.7, 25.5 - 8.7, 4), M9R = even(8.9, 31.3 - 8.9, 5);
const holes9 = (L: number, n: number, s: 1 | -1): Hole[] => { const p = [1.2, 6.95, ...even(6.95, L - 6.95, n > 4 ? 5 : 4).slice(1, -1), L - 6.95, L - 1.2]; return p.slice(1).map((b, i): Hole => { const [u, v] = [p[i] + 0.35, b - 0.35], c = (u + v) / 2; return { x: s > 0 ? c : L - c, w: v - u, lo: -1, hi: 3.3, as: 'none', open: true, ring: 0 }; }); };
export const W9 = house({
  key: 'fr09', house: 'w185195997', photos: ['commons:Liliengasse3.jpg', 'commons:Liliengasse 3, Vienna.jpg', 'commons:Wien Lilienfelderhof.jpg', 'commons:Wien - Weihburggasse - View NE & Up on Corner Building Liliengasse - Weihburggasse - Secession I.jpg'],
  top: 24.4, clear: 24.4, foot: 4.15, wall: CREAM9, trim: CREAM9, base: MARBLE, sashes: WHITE9,
  sides: [
    { edges: [0], names: [[3.1, 'Theater im Zentrum'], [12.8, 'COCONUT CURRY', 'fastfood']], L: 25.5, x: M9L, holes: holes9(25.5, 4, -1), draw: (q, L) => { side9(q, L, -1, M9L); crown9(q, -1, L); } },
    { edges: [1], L: 31.3, x: M9R, holes: holes9(31.3, 5, 1), draw: (q, L) => { side9(q, L, 1, M9R); crown9(q, 1, L); const C = CREAM9; q.figure(C, 0.1, 27.0, 0.15, 2.4, {}); for (const s of [-1, 1]) q.limb(C, [0.1 + s * 0.2, 28.9, 0.2], [0.1 + s * 0.95, 28.8, 0.1 - (s < 0 ? 0.7 : 0)], 0.12, 0.09, 6); } },
  ],
  rows: [
    { y: [4.15, 11.9], at: [] },
    { y: [11.9, 15.0], w: 1.25, lo: 12.45, hi: 14.4, frame: 0.05, sash: [2, 2] },
    { y: [15.0, 18.3], w: 1.25, lo: 15.5, hi: 17.6, frame: 0.05, sash: [2, 2] },
    { y: [18.3, 24.4], w: 1.25, lo: 18.8, hi: 20.75, frame: 0.05, sill: false, sash: [2, 2] },
  ],
  members: [{ is: 'cornice', y: [22.2, 24.42], d: 0.7, under: 'none' }],
});

// ---------------------------------------------------------------- no. 11, Goldmannhof: windows in threes between slim columns, stucco of garlands

const STONE11: Mat = '#bdb7a8', CREAM11: Mat = '#c3bdae', SASH11: Mat = 'sash#4a3a30', G11 = [{ x: 2.4, n: 3 }, { x: 7.9, n: 3 }, { x: 11.9, n: 3 }, { x: 15.1, n: 1 }];
const X11 = G11.flatMap(({ x, n }) => (n === 3 ? [x - 0.92, x, x + 0.92] : [x]));
export const W11 = house({
  key: 'fr11', house: 'w185195998', photos: ['commons:Miethaus Goldmannhof, Weihburggasse 11, Vienna.jpg'],
  top: 24.35, foot: 4.65, wall: STONE11, trim: CREAM11, sashes: SASH11,
  sides: [
    { edges: [0], L: 0.9, x: [] },
    {
      edges: [1], L: 16.75, x: X11, bays: [{ x: 3.7, w: 6.3, hi: 3.6, lo: 0.4, kind: 'home', n: 3, m: 'metal#3a3a33' }, { x: 8.1, w: 1.9, hi: 3.6, kind: 'home', n: 2, doors: [0, 1], m: 'metal#3a3a33', z: -0.9 }, { x: 11.9, w: 5.0, hi: 3.6, lo: 0.4, kind: 'home', n: 3, m: 'metal#3a3a33' }], holes: [{ x: 15.6, w: 1.2, lo: -1, hi: 3.3, as: 'door', m: 'sash#3d352c', ring: 0.12 }],
      draw: (q) => {
        const D: Mat = 'metal#403f38'; q.box(D, 0.3, 14.7, 3.65, 4.55, 0, 0.18, true); ledge(q, D, 0.3, 14.7, 0.18, [[0, 4.48], [0.12, 4.55], [0.18, 4.68], [0, 4.72]]); letters(q, 'metal#b59a55', 'BOLIA', 7.9, 4.1, 0.42, 0.185, 1.4, 0.05); q.on([5.6, 0.1], [5.6, 0.95], (p, l) => { p.box(D, 0, l, 5.3, 6.1, -0.04, 0.04, true); letters(p, '#dcd8cc', 'BOLIA', l / 2, 5.7, 0.2, 0.042, 0.7, 0.004); });
        for (const { x, n } of G11) for (const [k, [lo, hi]] of ([[5.2, 7.45], [8.95, 11.3], [12.7, 15.1], [17.0, 19.2]] as Pt2[]).entries()) {
          const h = n === 3 ? 1.4 : 0.5, xs = n === 3 ? [-1.4, -0.46, 0.46, 1.4] : [-0.5, 0.5];
          for (const u of xs) { if (k === 0) q.pilaster(CREAM11, x + u, 0.2, lo - 0.1, hi + 0.1, 0, 0.12); else q.column(CREAM11, x + u, 0.1, lo - 0.1, hi + 0.1, 0.085, 8, 0.16); }
          q.box(CREAM11, x - h - 0.14, x + h + 0.14, hi + 0.1, hi + 0.38, 0, 0.2, true); q.box(CREAM11, x - h - 0.14, x + h + 0.14, lo - 0.24, lo - 0.08, 0, 0.26, true); rails(q, IRON, x - h, x + h, lo - 0.08, 0.42, 0.24, 0.16, 0.04);
          if (k === 1) q.detail(0.12, () => { for (const s of [-1, 1]) q.arc(CREAM11, x + s * h * 0.5, 12.05, 0.14, 0.26, 0, 0.07, 0, Math.PI * 2, 12); q.box(CREAM11, x - 0.25, x + 0.25, 11.85, 12.25, 0, 0.08); });
          if (k === 2) { for (const s of n === 3 ? [-1, 0] : [0]) { const a = n === 3 ? x + (s ? -h : 0) : x - h, b = a + h * (n === 3 ? 1 : 2); festoon(q, CREAM11, a, b, 16.35, 0.45, 0.07); } q.ball(CREAM11, [x, 16.2, 0.08], [0.22, 0.26, 0.12], 9); }
        }
        // risalit in the middle with vases at its ends
        for (const s of [-1, 1]) { const x = 7.9 + s * 1.95; q.box(CREAM11, x - 0.28, x + 0.28, 8.0, 19.6, 0, 0.3); q.lathe(CREAM11, [[0.1, 19.6], [0.26, 19.9], [0.24, 20.4], [0.1, 20.6], [0.12, 20.8], [0, 20.95]], x, 0.2, 10); bracket(q, CREAM11, x, 7.2, 8.0, 0, 0.36, 0.4); mask(q, CREAM11, x, 7.7, 0.4, 0.2); } q.box(CREAM11, 5.7, 10.1, 7.95, 8.2, 0, 0.34, true); q.box(CREAM11, 5.7, 10.1, 19.5, 19.65, 0, 0.6, true); rails(q, IRON, 5.8, 10.0, 19.65, 0.85, 0.55, 0.16, 0.05);
      },
    },
  ],
  rows: [
    { y: [4.65, 8.1], w: 0.66, lo: 5.2, hi: 7.45, frame: 0, sill: false, sash: [1, 2] }, { y: [8.1, 12.4], w: 0.68, lo: 8.95, hi: 11.3, frame: 0, sill: false, sash: [1, 2] }, { y: [12.4, 16.8], w: 0.68, lo: 12.7, hi: 15.1, frame: 0, sill: false, sash: [1, 2] },
    { y: [16.8, 20.0], w: 0.66, lo: 17.0, hi: 19.2, frame: 0, sill: false, sash: [1, 2] }, { y: [20.0, 24.35], w: 0.66, lo: 20.4, hi: 22.1, frame: 0.07, sill: true, sash: [1, 2] },
  ],
  members: [{ is: 'cornice', line: 1, y: [7.7, 8.1], d: 0.2, under: 'none' }, { is: 'belt', y: [22.25, 22.45], d: 0.06 }, { is: 'cornice', y: [22.6, 24.36], d: 1.05, under: 'corbels', step: 0.62 }],
});

// ---------------------------------------------------------------- no. 14, Absisches Haus: rose plaster, two iron balconies over wide flat niches

const ROSE14: Mat = '#d0c4b9', CHALK14: Mat = '#d4cdc1', X14 = [1.65, 4.1, 6.85, 9.6, 12.05];
/** swung hood full of shells over a window */
const rocaille = (q: Part, x: number, y: number, k = 1): void => stamp(q, `fr roc${k}`, x, y, 0, (p) => { const o: Pt2[] = Array.from({ length: 13 }, (_, i) => { const t = -1 + i / 6; return [t * 0.95 * k, 0.55 * k + Math.cos(t * Math.PI) * 0.13 * k + 0.1]; }); for (let i = 0; i < 12; i++) p.limb(CHALK14, [o[i][0], o[i][1], 0.18], [o[i + 1][0], o[i + 1][1], 0.18], 0.09 * k, 0.09 * k, 5); p.prism(CHALK14, [[-0.9 * k, 0.05], [0.9 * k, 0.05], ...[...o].reverse()], 0, 0.1); p.detail(0.1, () => { for (let i = 0; i < 11; i++) { const a = i * 0.9; p.ball('#c9bc9c', [Math.cos(a) * (0.12 + i * 0.05) * k, 0.33 * k + Math.sin(a) * 0.13 * k, 0.12], [0.12 * k, 0.07 * k, 0.05], 6); } }); });
export const W14 = house({
  key: 'fr14', house: 'w170278535', photos: ['commons:Haus-Weihburggasse 14-01.jpg', 'commons:Weihburggasse 14-IMG 1896.JPG', 'commons:Weihburggasse 14-IMG 1899.JPG'],
  top: 16.75, foot: 4.75, wall: ROSE14, trim: CHALK14, sashes: 'sash#e1dfd8',
  sides: [{
    edges: [15], L: 13.7, x: X14, ground: { course: 0.5, len: 60, deep: 0.03, from: 0.7, to: 3.4, foot: [0.75, 0.08, '#b9b0a4'] },
    holes: [{ x: X14[2], w: 1.95, lo: -1, hi: 3.3, arch: true, as: 'way', deep: 9, m: '#b3aa9c', ring: 0.2, out: 0.1 }], bays: [{ x: 2.75, w: 1.6, hi: 3.1, arch: true, kind: 'antiques', n: 1, doors: [0], m: 'metal#2a2926', z: -0.3 }, { x: 10.95, w: 1.6, hi: 3.1, arch: true, kind: 'antiques', n: 1, doors: [0], m: 'metal#2a2926', z: -0.3 }],
    draw: (q) => {
      const c = X14[2]; for (const x of [2.75, 10.95]) {
        hem(q, CHALK14, { x, w: 1.6, lo: 0, hi: 3.1, rise: 0.8 }, 0, 0.2, 0.1); q.box(CHALK14, x - 0.16, x + 0.16, 2.95, 3.5, 0, 0.16); q.detail(0.03, () => { for (const s of [-1, 1]) q.on(s < 0 ? [x - 1.75, 0.35] : [x + 0.85, 0.06], s < 0 ? [x - 0.85, 0.06] : [x + 1.75, 0.35], (p, l) => { for (let k = 0; k <= 5; k++) p.box(IRON, (k * l) / 5 - 0.012, (k * l) / 5 + 0.012, 0.15, 2.5, 0, 0.024); for (const y of [0.15, 0.9, 1.7, 2.5]) p.box(IRON, 0, l, y - 0.015, y + 0.015, 0, 0.03); }); });
        // flat arch that carries the balcony
        const w = 2.55, o: Pt2[] = Array.from({ length: 13 }, (_, i) => { const t = -1 + i / 6; return [x + t * w, 3.95 + (1 - t * t) * 0.42]; }); for (let i = 0; i < 12; i++) q.prism(CHALK14, [o[i], o[i + 1], [o[i + 1][0], 4.72], [o[i][0], 4.72]], 0, 0.6); for (const s of [-1, 1]) bracket(q, CHALK14, x + s * 2.3, 3.55, 4.6, 0, 0.55, 0.4); ledge(q, CHALK14, x - 2.75, x + 2.75, 0, [[0.5, 4.62], [0.75, 4.7], [0.85, 4.85], [0, 4.9]]);
        const f: Pt2[] = [[x - 2.7, 0.02], [x - 2.7, 0.75], [x - 0.9, 1.0], [x + 0.9, 1.0], [x + 2.7, 0.75], [x + 2.7, 0.02]]; for (let i = 0; i < 5; i++) q.on(f[i], f[i + 1], (p, l) => { p.box(IRON, 0, l, 4.9, 4.95, -0.02, 0.02); p.box(IRON, 0, l, 5.88, 5.94, -0.03, 0.03); const n = Math.max(2, Math.round(l / 0.42)); for (let k = 0; k <= n; k++) p.box(IRON, (k * l) / n - 0.015, (k * l) / n + 0.015, 4.9, 5.9, -0.015, 0.015); p.detail(0.06, () => { for (let k = 0; k < n; k++) { const u = ((k + 0.5) * l) / n; p.arc(IRON, u, 5.6, 0.1, 0.13, -0.01, 0.01, 0, Math.PI * 1.7, 9); p.arc(IRON, u, 5.22, 0.12, 0.15, -0.01, 0.01, Math.PI, Math.PI * 2.8, 9); } }); });
      }
      for (const s of [-1, 1]) { q.box(CHALK14, c + s * 1.32 - 0.2, c + s * 1.32 + 0.2, -0.6, 3.75, 0, 0.26); q.box(CHALK14, c + s * 1.32 - 0.3, c + s * 1.32 + 0.3, -0.6, 0.8, 0, 0.36); bracket(q, CHALK14, c + s * 1.32, 3.1, 3.8, 0.2, 0.55, 0.34); }
      q.box('#d9d6cc', c - 0.42, c + 0.42, 3.55, 4.3, 0, 0.12); const g: Pt2[] = Array.from({ length: 13 }, (_, i) => { const t = -1 + i / 6; return [c + t * 1.6, 3.95 + (Math.abs(t) < 0.5 ? 0.62 * Math.cos(t * Math.PI) ** 0.6 : 0)]; }); for (let i = 0; i < 12; i++) q.limb(CHALK14, [g[i][0], g[i][1], 0.28], [g[i + 1][0], g[i + 1][1], 0.28], 0.11, 0.11, 6); mask(q, CHALK14, c, 3.35, 0.2, 0.18);
      for (const x of X14) { rocaille(q, x, 7.75, 1); rocaille(q, x, 11.85, 0.95); }
      for (const x of [0.3, 5.5, 8.2, 13.4]) q.box('#d6c7bb', x - 0.18, x + 0.18, 4.9, 15.6, 0, 0.045); pipe(q, 0.06, 16.2, 'metal#b8aca2');
    },
  }],
  rows: [
    { y: [4.75, 9.1], w: 1.18, lo: 5.05, hi: 7.6, frame: 0.15, sill: false, sash: [2, 3] }, { y: [9.1, 13.1], w: 1.15, lo: 9.65, hi: 11.7, frame: 0.15, apron: 'panel', sash: [2, 3] }, { y: [13.1, 16.75], w: 1.12, lo: 13.45, hi: 15.2, frame: 0.13, apron: 'panel', sash: [2, 3] },
  ],
  members: [{ is: 'cornice', y: [15.75, 16.76], d: 0.5, under: 'none' }],
});

// ---------------------------------------------------------------- no. 21: beige, bands below, a white row of arches with a gate of dark stone

const BEIGE21: Mat = '#c2b6a5', X21 = even(1.5, 18.85, 8);
export const W21 = house({
  key: 'fr21', house: 'r1567368', photos: ['commons:Haus-Weihburggasse 21-01.jpg', 'commons:Weihburggasse 21-IMG 1942a.jpg'],
  top: 19.05, foot: 4.35, wall: BEIGE21, trim: '#c8bdad', rough: BEIGE21, base: '#cfccc4', sashes: 'sash#dedcd5',
  sides: [{
    edges: [10], L: 20.3, x: X21, ground: { foot: [0.7, 0.07, '#bdb6ab'] }, holes: [{ x: X21[4] - 1.0, w: 1.9, lo: -1, hi: 3.3, arch: true, as: 'door', m: 'sash#2f2b27', light: 'wood', ring: 0.2, out: 0.14 }],
    bays: [...shops([X21[0] + 0.2, X21[1] + 0.15, X21[2] + 0.1], { w: 1.5, hi: 3.35, lo: 0.6, arch: true, kind: 'home', n: 1, m: 'metal#4b4a46' }), ...shops([X21[5] - 0.6, X21[6] - 0.4, X21[7] - 0.2], { w: 1.5, hi: 3.35, lo: 0.6, arch: true, kind: 'restaurant', n: 1, m: 'metal#4b4a46' })],
    draw: (q, L) => {
      const S: Mat = '#7d7263', c = X21[4] - 1.0; for (const x of [X21[0] + 0.2, X21[1] + 0.15, X21[2] + 0.1, X21[5] - 0.6, X21[6] - 0.4, X21[7] - 0.2]) hem(q, '#d6d3cb', { x, w: 1.5, lo: 0, hi: 3.35, rise: 0.75 }, 0.05, 0.28, 0.07);
      for (const s of [-1, 1]) { q.pilaster(S, c + s * 1.4, 0.42, 0, 3.7, 0, 0.24); bracket(q, S, c + s * 1.4, 3.2, 3.9, 0.15, 0.6, 0.38); } ledge(q, S, c - 1.85, c + 1.85, 0.1, [[0, 3.75], [0.3, 3.9], [0.5, 4.1], [0.5, 4.2], [0, 4.28]]); q.detail(0.12, () => { for (let k = -4; k <= 4; k++) q.ball(S, [c + k * 0.24, 3.55 + (k % 2 ? 0.05 : 0.14), 0.22], [0.13, 0.12, 0.08], 6); });
      q.on([0.5, 0.1], [0.5, 1.15], (p, l) => { p.arc('#2d4668', l / 2, 3.95, 0, 0.52, -0.03, 0.03, 0, Math.PI * 2, 18); letters(p, '#e2e4e4', 'der große bär', l / 2, 4.15, 0.15, 0.032, 0.8, 0.003); letters(p, '#e2e4e4', 'GOLDSCHMIEDE', l / 2, 3.72, 0.09, 0.032, 0.6, 0.003, false); }); q.on([L - 5.2, 0.1], [L - 5.2, 1.2], (p, l) => { p.arc('#3f6b50', l / 2, 3.95, 0, 0.45, -0.03, 0.03, 0, Math.PI * 2, 16); letters(p, '#e4e4da', 'KUNST-', l / 2, 4.05, 0.17, 0.032, 0.78, 0.003); letters(p, '#e4e4da', 'VERMITTLUNG', l / 2, 3.82, 0.11, 0.032, 0.6, 0.003); });
      pipe(q, 0.1, 18.4, 'metal#8c9496');
    },
  }],
  rows: [
    { y: [4.35, 8.15], w: 1.22, lo: 5.0, hi: 7.2, face: 'bands', course: 0.4, deep: 0.035, frame: 0, sill: true, sash: [2, 3] },
    { y: [8.15, 11.95], w: 1.2, lo: 8.85, hi: 10.95, head: 'slab', frieze: 0.16, out: 0.24, frame: 0.14, sash: [2, 3], bays: { 4: { head: 'gable', rise: 0.4 } } },
    { y: [11.95, 15.2], w: 1.18, lo: 12.45, hi: 14.35, head: 'slab', frieze: 0.12, out: 0.2, frame: 0.14, sash: [2, 3] },
    { y: [15.2, 19.05], w: 1.15, lo: 15.6, hi: 17.2, frame: 0.13, sash: [2, 2] },
  ],
  members: [{ is: 'cornice', y: [4.25, 4.62], d: 0.2, under: 'none' }, { is: 'belt', y: [7.95, 8.2], d: 0.12 }, { is: 'belt', y: [15.05, 15.2], d: 0.07 }, { is: 'cornice', y: [18.15, 19.06], d: 0.5, under: 'none' }],
});

// ---------------------------------------------------------------- no. 22, Palais Kaiserstein: yellow, bands and wedges over two storeys, a cut corner with a balcony

const YEL22: Mat = '#cdbc90', GREEN22: Mat = 'sash#3a4c43', X22 = even(1.6, 32.3, 11), X22S = [1.4, 4.15, 6.9, 9.65, 13.1, 16.75];
const win22 = (x: number, w = 1.25): Hole => ({ x, w, lo: 1.0, hi: 3.0, as: 'sash', m: GREEN22, ring: 0.05, out: 0.03, wedge: 0 });
export const W22 = house({
  key: 'fr22', house: 'r1570362', photos: ['commons:Palais Kaiserstein.jpg', 'commons:Seilerstätte 14.jpg', 'commons:Palais Kaiserstein-Weihburgg 22.JPG'],
  top: 21.8, foot: 4.7, wall: YEL22, trim: '#cfc19a', rough: YEL22, base: YEL22, sashes: GREEN22, ground: { course: 0.52, len: 1.3, deep: 0.05, from: 0.7, to: 4.6, foot: [0.7, 0.08, '#b3a685'] },
  sides: [
    { edges: [9], L: 18.5, x: X22S, bays: [{ x: 13.1, w: 4.6, hi: 2.9, lo: 0.5, kind: 'cafe', n: 4, doors: [1], m: 'sash#4a4a40' }], holes: X22S.slice(0, 4).map((x) => win22(x)), draw: (q) => { q.box('#2c3b4f', 9.9, 16.4, 3.55, 4.35, 0, 0.12); letters(q, '#e3dfd2', 'CAFE RONACHER RESTAURANT', 13.15, 3.95, 0.4, 0.125, 5.9, 0.02, false); } },
    { edges: [8], L: 3.3, x: [1.65], bays: [{ x: 1.65, w: 1.5, hi: 3.3, lo: 0.6, arch: true, kind: 'cafe', n: 1, m: GREEN22 }] },
    { edges: [7], L: 4.85, x: [2.4], bays: [{ x: 2.4, w: 1.7, hi: 3.3, arch: true, kind: 'cafe', n: 2, doors: [0, 1], m: GREEN22 }], draw: (q, L) => { q.box('#cbbf9f', -0.2, L + 0.2, 4.62, 4.82, 0, 1.15, true); rails(q, IRON, -0.1, L + 0.1, 4.82, 0.95, 1.05, 0.2, 0.05); for (const x of [0.4, 1.7, 3.1, L - 0.4]) bracket(q, '#cbbf9f', x, 3.8, 4.62, 0, 0.9, 0.3); lantern(q, 0.6, 2.5); } },
    { edges: [6], L: 4.4, x: [2.2], rise: [[2.85, 23.33, 4.4, 21.78], [0.0, 21.24, 2.85, 23.4]], bays: [{ x: 2.2, w: 1.5, hi: 3.3, lo: 0.6, arch: true, kind: 'cafe', n: 1, m: GREEN22 }], draw: (q, L) => { q.box('#cbbf9f', -0.2, L * 0.7, 4.62, 4.82, 0, 1.0, true); rails(q, IRON, -0.1, L * 0.7, 4.82, 0.95, 0.92, 0.2, 0.05); } },
    {
      edges: [5], names: [[2.7, 'Tina blue', 'fashion'], [17.3, 'Ribs of Vienna', 'restaurant'], [22.1, 'Poppys', 'fashion2'], [28.8, 'Atelier Munro', 'men']], L: 33.9, x: X22, holes: [win22(X22[1]), win22(X22[2]), { x: X22[4], w: 2.5, lo: -1, hi: 3.45, as: 'way', deep: 9, m: '#a89a78', ring: 0.18, out: 0.1 }, win22(X22[3]), win22(X22[8]), win22(X22[9]), win22(X22[10])],
      bays: [{ x: X22[0] + 0.1, w: 2.0, hi: 3.3, lo: 0.7, arch: true, kind: 'cafe', n: 1, m: GREEN22 }, { x: X22[6] - 1.0, w: 3.6, hi: 3.4, lo: 0.55, kind: 'antiques', n: 3, doors: [0], m: 'sash#2f5746', board: 'Antiquitäten', bh: 0.55, bm: '#3a5a48', ink: '#cdb676' }, { x: X22[7] - 0.3, w: 1.9, hi: 3.3, lo: 0.6, kind: 'hair', n: 1, m: 'sash#2f5746' }],
      draw: (q) => { const c = X22[4], S: Mat = '#cdc4ab'; for (const s of [-1, 1]) { q.box(S, c + s * 1.55 - 0.18, c + s * 1.55 + 0.18, -0.5, 3.6, 0, 0.2); } const g: Pt2[] = Array.from({ length: 13 }, (_, i) => { const t = -1 + i / 6; return [c + t * 1.95, 3.85 + (Math.abs(t) < 0.45 ? 0.55 * Math.cos(t * 1.11 * Math.PI) ** 0.6 : 0)]; }); for (let i = 0; i < 12; i++) q.limb(S, [...g[i], 0.24], [...g[i + 1], 0.24], 0.12, 0.12, 6); mask(q, S, c, 3.75, 0.1, 0.3); q.box('#c25a2a', c - 2.1, c - 1.75, 2.0, 3.0, 0.2, 0.26); },
    },
  ],
  rows: [
    { y: [4.7, 9.1], w: 1.3, lo: 5.5, hi: 7.85, face: 'rough', course: 0.5, len: 1.35, deep: 0.05, frame: 0, sill: false, sash: [2, 2] },
    { y: [9.1, 13.6], w: 1.25, lo: 10.35, hi: 12.35, head: 'slab', frieze: 0.2, out: 0.26, frame: 0.16, apron: 'panel', sash: [2, 3] },
    { y: [13.6, 17.2], w: 1.22, lo: 14.05, hi: 15.95, head: 'slab', frieze: 0.18, out: 0.24, frame: 0.16, sash: [2, 3] },
    { y: [17.2, 21.8], w: 1.18, lo: 17.75, hi: 19.35, frame: 0.16, sash: [2, 2] },
  ],
  members: [{ is: 'cornice', y: [8.95, 9.75], d: 0.34, under: 'none' }, { is: 'belt', y: [17.0, 17.24], d: 0.1 }, { is: 'cornice', y: [20.7, 21.82], d: 0.6, under: 'none' }],
});

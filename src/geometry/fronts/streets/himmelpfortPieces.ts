import type { Pt2 } from '../../../types';
import type { Mat, Part, V3 } from '../../heroes/iconicKit';
import { sitting } from './stephansplatzFigures';
import { mask } from '../../heroes/ringOrnament';
import { bracket, stamp } from '../../landmarks/palais-ephrussi/kit';
import { hanging } from './franziskanerLanes';
import { corner, dormers } from './franziskanerPlatz';
import { letters, type Hole } from './herrengassePieces';
import { festoon, hem, ledge, rails, stony } from './kaerntnerPieces';
import { bowed, even, house, pipe, same, shops, type Bay } from './viertelKit';

/** Himmelpfortgasse between Kärntner Straße and Seilerstätte. */

const IRON: Mat = 'iron#26282b', WHITE: Mat = 'sash#e0ded7';
/** strip of a moulding along points, for hoods that swing */
const rope = (q: Part, m: Mat, o: Pt2[], z: number, r: number): void => { for (let i = 0; i + 1 < o.length; i++) q.limb(m, [o[i][0], o[i][1], z], [o[i + 1][0], o[i + 1][1], z], r, r, 5); };

// ---------------------------------------------------------------- no. 3: pale stone, a bay over the middle, red shop front of Danieli

const PALE3: Mat = '#c1bbae', PALE3B: Mat = '#c9c3b6', X3 = [1.2, 3.35, 5.7, 8.05, 10.2], RED3: Mat = 'sash#6e241f', TAN3: Mat = 'sash#5b3b2a';
export const H3 = house({
  key: 'hi03', house: 'w108559394', photos: ['commons:Haus-Himmelpfortgasse 3-01.jpg', 'commons:Himmelpfortgasse 3.jpg'],
  top: 24.5, foot: 4.55, wall: PALE3, trim: PALE3B, sashes: TAN3,
  sides: [{
    edges: [8], L: 11.4, x: X3, holes: [{ x: 1.0, w: 1.3, lo: -1, hi: 3.2, as: 'door', m: 'sash#3c2a20', ring: 0.12 }], bays: [{ x: 6.55, w: 9.2, hi: 3.3, lo: 0.55, kind: 'restaurant', n: 7, doors: [3], m: RED3, z: -0.1 }],
    draw: (q) => {
      q.box(RED3, 1.75, 11.3, 3.3, 4.35, 0, 0.26, true); ledge(q, RED3, 1.75, 11.3, 0.26, [[0, 4.25], [0.12, 4.34], [0.24, 4.5], [0, 4.56]]); for (const x of [1.95, 4.1, 6.55, 9.0, 11.1]) q.box(RED3, x - 0.1, x + 0.1, -0.5, 3.3, 0, 0.2);
      letters(q, 'metal#c9a857', 'KAFFEE SÜSSMUND', 6.55, 3.82, 0.52, 0.265, 2.6, 0.03); for (const s of [-1, 1]) for (const u of [2.35, 3.95]) { q.box('#b9a469', 6.55 + s * u - 0.62, 6.55 + s * u + 0.62, 3.52, 4.12, 0.26, 0.272); q.detail(0.08, () => { for (let k = -2; k <= 2; k++) q.arc('#5b6a45', 6.55 + s * u + k * 0.2, 3.82, 0.05, 0.1, 0.272, 0.28, 0, Math.PI * 1.6, 8); }); }
      hanging(q, 0.35, 6.2, 0.75, 3.2, '#6e241f', '#d8c08a', [...'SÜSSMUND'], false, 0.2); hanging(q, 0.35, 3.85, 0.95, 0.85, '#6e241f', '#e0d6c0', ['KAFFEE', 'BAR'], false, 0.2);
      // bay on brackets over three storeys
      const c = X3[2], foot: Pt2[] = [[c - 1.15, 0], [c - 0.95, 0.75], [c + 0.95, 0.75], [c + 1.15, 0]], y0 = 8.45, y1 = 18.9; for (let i = 0; i < 3; i++) q.on(foot[i], foot[i + 1], (p, l) => { p.flat(PALE3, 0, l, y0, y1, 0); for (const [lo, hi] of [[9.6, 11.85], [13.15, 15.2], [16.5, 18.2]]) { const w = i === 1 ? 1.15 : 0.36; p.pane({ x: l / 2, w, lo, hi }, 0.02, TAN3, i === 1 ? 2 : 1, 2, 0.06); p.box(PALE3B, l / 2 - w / 2 - 0.12, l / 2 + w / 2 + 0.12, hi + 0.02, hi + 0.2, 0, 0.12); } if (i === 1) { for (const y of [8.75, 12.35]) p.balustrade(PALE3B, l / 2 - 0.62, l / 2 + 0.62, y, 0.68, 0.05, 0.2, 0.1); p.prism(PALE3B, [[l / 2 - 0.85, 15.42], [l / 2 + 0.85, 15.42], [l / 2, 15.95]], 0, 0.2); } });
      q.run(foot, [[-0.7, 7.8], [-0.35, 7.95], [-0.05, 8.3], [0.1, 8.45], [0.1, 8.58], [0, 8.62]], PALE3B); for (const y of [12.1, 16.0]) q.run(foot, [[0, y], [0.1, y + 0.06], [0.1, y + 0.18], [0, y + 0.22]], PALE3B); q.run(foot, [[0, 18.7], [0.14, 18.8], [0.18, 19.0], [-0.8, 19.05]], PALE3B); for (const s of [-1, 1]) bracket(q, PALE3B, c + s * 0.6, 7.2, 8.2, 0, 0.55, 0.3);
      rails(q, IRON, c - 0.95, c + 0.95, 19.05, 0.8, 0.7, 0.16, 0.04); corner(q, PALE3B, 0, 1, 8.5, 22.4, 0.55, 0.52); corner(q, PALE3B, 11.4, -1, 8.5, 22.4, 0.55, 0.52);
    },
  }],
  rows: [
    { y: [4.55, 8.45], w: 1.4, lo: 4.95, hi: 7.6, frame: 0.08, sill: false, sash: [2, 1] }, { y: [8.45, 12.3], w: 1.2, lo: 9.6, hi: 11.85, frame: 0.14, apron: 'balusters', face: 'joints', course: 0.52, sash: [2, 2], bays: { 2: null } }, { y: [12.3, 16.0], w: 1.18, lo: 13.15, hi: 15.15, frame: 0.14, head: 'gable', frieze: 0.12, rise: 0.34, out: 0.24, apron: 'balusters', face: 'joints', course: 0.52, sash: [2, 2], bays: { 2: null } },
    { y: [16.0, 19.2], w: 1.15, lo: 16.5, hi: 18.2, frame: 0.12, head: 'slab', frieze: 0.1, out: 0.16, sash: [2, 2], bays: { 2: null } }, { y: [19.2, 24.5], w: 1.12, lo: 19.75, hi: 21.35, frame: 0.12, sash: [2, 2] },
  ],
  members: [{ is: 'cornice', y: [8.0, 8.5], d: 0.24, under: 'none' }, { is: 'belt', y: [12.1, 12.32], d: 0.1 }, { is: 'belt', y: [16.0, 16.18], d: 0.08 }, { is: 'cornice', y: [22.7, 24.52], d: 0.85, under: 'corbels', step: 0.6 }],
});

// ---------------------------------------------------------------- no. 6, Café Frauenhuber: yellow pilasters over three storeys, white fields, swung hoods with shells

const YEL6: Mat = '#cbb68e', PAPER6: Mat = '#d4cfc4', TUFF6: Mat = '#cdbd9b', BR6: Mat = 'sash#5a3627', X6 = even(1.65, 26.7, 9);
const hood6 = (q: Part, x: number, y: number, k: number): void => stamp(q, `hi hood6${k}`, x, y, 0, (p) => { const o = Array.from({ length: 13 }, (_, i): Pt2 => { const t = -1 + i / 6; return [t * 1.0, 0.62 + Math.cos(t * Math.PI) * 0.16 * k]; }); p.prism(YEL6, [[-0.95, 0], [0.95, 0], ...[...o].reverse()], 0, 0.1); rope(p, YEL6, o, 0.2, 0.09); p.detail(0.1, () => { p.ball(YEL6, [0, 0.36, 0.14], [0.2, 0.22, 0.1], 8); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) p.ball(YEL6, [s * (0.28 + i * 0.16), 0.32 - i * 0.05, 0.11], [0.11, 0.1, 0.06], 6); }); });
const arch6 = (x: number, kind: Bay['kind'], door = false): Bay => ({ x, w: 1.75, hi: 3.4, lo: 0.7, arch: true, kind, n: 1, doors: door ? [0] : [], m: BR6 });
export const H6 = house({
  key: 'hi06', house: 'r3000673', photos: ['commons:Wien Innere Stadt Himmelpfortgasse 6 911.jpg', 'commons:Haus-Himmelpfortgasse 6-01.jpg', 'commons:Wien Innere Stadt Himmelpfortgasse 6 903.jpg'],
  top: 22.8, foot: 5.35, wall: PAPER6, trim: YEL6, rough: TUFF6, base: TUFF6, sashes: BR6, ground: { course: 0.46, len: 1.3, deep: 0.045, from: 0.6, to: 4.3, foot: [0.55, 0.07, '#a99f8a'] },
  sides: [{
    edges: [2, 1], L: 28.35, x: X6, bays: [arch6(X6[0], 'tobacco'), arch6(X6[1], 'tobacco'), arch6(X6[3], 'cafe'), arch6(X6[4], 'cafe', true), arch6(X6[5], 'cafe'), arch6(X6[6], 'cafe'), arch6(X6[7], 'cafe'), arch6(X6[8], 'cafe')], holes: [{ x: X6[2], w: 2.35, lo: -1, hi: 3.85, arch: true, as: 'door', m: 'sash#7d4a2c', light: 'wood', ring: 0.24, out: 0.12 }],
    draw: (q, L) => {
      q.box('#5b2329', X6[3] - 1.2, L - 0.25, 4.0, 4.72, 0, 0.14); letters(q, 'metal#cbaa5c', 'CAFÉ FRAUENHUBER', (X6[3] - 1.2 + L - 0.25) / 2, 4.36, 0.5, 0.145, 10.5, 0.03); letters(q, '#7a705c', 'TABAK', X6[1], 3.0, 0.3, -0.12, 1.2, 0.01, false); hanging(q, X6[1] + 1.5, 4.2, 0.85, 0.85, '#4a4d4c', '#dcd8cc', ['Tabak', 'Trafik'], true);
      for (const x of X6) { hood6(q, x, 9.35, 1); hood6(q, x, 13.95, 0.8); }
      const p = [0.28, ...X6.slice(1).map((x, i) => (x + X6[i]) / 2), L - 0.28]; for (const x of p) { q.box(YEL6, x - 0.36, x + 0.36, 5.75, 18.3, 0, 0.16); q.detail(0.1, () => { for (const [a, b] of [[6.1, 9.2], [10.0, 13.6], [14.4, 17.7]]) q.box(PAPER6, x - 0.18, x + 0.18, a, b, 0.16, 0.175); }); q.box(YEL6, x - 0.44, x + 0.44, 18.2, 18.55, 0, 0.24); q.detail(0.12, () => { for (const s of [-1, 1]) q.ball(YEL6, [x + s * 0.3, 18.25, 0.22], 0.12, 6); }); }
      // frieze of tendrils with heads, blind ovals of the attic
      q.box(TUFF6, 0, L, 18.55, 19.35, 0, 0.08); q.detail(0.1, () => { for (let i = 0; i < 62; i++) { const x = 0.25 + (i * (L - 0.5)) / 61; q.ball(YEL6, [x, 18.95 + (i % 2 ? 0.12 : -0.12), 0.1], [0.17, 0.1, 0.07], 5); } }); for (const x of p) if (x > 1 && x < L - 1) { q.arc(YEL6, x, 20.95, 0.24, 0.32, 0, 0.05, 0, Math.PI * 2, 14); q.arc(PAPER6, x, 20.95, 0, 0.24, 0, 0.03, 0, Math.PI * 2, 14); }
      // the Virgin on a cloud over the gate
      const c = X6[2]; q.limb(PAPER6, [c, 9.7, 0.25], [c, 10.5, 0.3], 0.26, 0.15, 8); q.ball(PAPER6, [c, 10.68, 0.32], 0.12, 8); q.ball(PAPER6, [c, 9.65, 0.25], [0.45, 0.18, 0.2], 8);
    },
  }],
  rows: [
    { y: [5.35, 10.2], w: 1.35, lo: 6.35, hi: 9.15, frame: 0.12, sill: true, sash: [2, 2] }, { y: [10.2, 14.8], w: 1.32, lo: 11.2, hi: 13.75, frame: 0.12, apron: 'panel', sash: [2, 2] }, { y: [14.8, 18.6], w: 1.3, lo: 15.55, hi: 17.6, frame: 0.12, apron: 'panel', sash: [2, 2] }, { y: [18.6, 22.8], w: 1.3, lo: 20.2, hi: 21.7, frame: 0.12, wall: YEL6, sash: [2, 2] },
  ],
  members: [{ is: 'cornice', y: [5.2, 5.6], d: 0.22, under: 'none' }, { is: 'cornice', y: [19.3, 19.75], d: 0.34, under: 'teeth' }, { is: 'cornice', y: [22.1, 22.82], d: 0.45, under: 'none' }],
});

// ---------------------------------------------------------------- Rauhensteingasse 7, police: red plaster in frames of grey stone over a yellow ground floor

const BRICK: Mat = '#b1806d', GREIGE: Mat = '#b9ae9b', STRAW7: Mat = '#cfc39a', X7a = even(1.9, 31.4, 11), X7b = even(1.8, 28.8, 10), X7c = even(1.6, 11.8, 4);
const hole7 = (xs: number[], door: number): Hole[] => xs.map((x, i) => (i === door ? { x, w: 2.1, lo: -1, hi: 3.4, arch: true, as: 'door', m: 'sash#3a2f28', light: 'glass', ring: 0.2 } : { x, w: 1.2, lo: 1.1, hi: 3.0, as: 'sash', m: WHITE, ring: 0.14, sill: true, bars: true }));
export const R7 = house({
  key: 'hir7', house: 'r1570383', photos: ['commons:Himmelpfortgasse7.jpg', 'commons:Police officers in Wien - Polizei (Austria).jpg'],
  top: 18.4, foot: 4.6, wall: BRICK, trim: GREIGE, base: STRAW7, sashes: WHITE, ground: { course: 0.5, len: 60, deep: 0.025, from: 0.7, to: 4.4, foot: [0.65, 0.06, '#a69c89'] },
  sides: [
    { edges: [2, 1], L: 13.4, x: X7c, holes: hole7(X7c, -1) }, { edges: [0], names: [[3.7, 'Gut Behütet', 'fashion']], L: 33.3, x: X7a, holes: hole7(X7a, 5), draw: (q) => { q.box('#27508a', X7a[5] - 2.3, X7a[5] - 1.7, 2.2, 2.9, 0.02, 0.1, true); letters(q, '#e7e6df', 'POLIZEI', X7a[5], 4.0, 0.34, 0.04, 2.0, 0.03, false); } },
    { edges: [8], names: [[13.6, 'Zur goldenen Krone', 'pharmacy'], [26.3, 'KuK Kuriositäten', 'antiques']], L: 30.6, x: X7b, holes: hole7(X7b, 6), draw: (q) => pipe(q, 30.4, 17.6, 'metal#8e8a80') },
  ],
  rows: [
    { y: [4.6, 8.4], w: 1.28, lo: 5.25, hi: 7.4, frame: 0.2, apron: 'panel', sash: [2, 3] }, { y: [8.4, 12.2], w: 1.25, lo: 9.15, hi: 11.1, frame: 0.2, apron: 'panel', head: 'slab', frieze: 0.18, out: 0.26, sash: [2, 3] },
    { y: [12.2, 15.4], w: 1.22, lo: 12.75, hi: 14.45, frame: 0.18, head: 'slab', frieze: 0.12, out: 0.2, sash: [2, 3] }, { y: [15.4, 18.4], w: 1.18, lo: 15.75, hi: 16.85, frame: 0.12, sill: false, sash: [2, 2] },
  ],
  members: [{ is: 'cornice', y: [4.45, 4.8], d: 0.16, under: 'none' }, { is: 'cornice', y: [7.95, 8.6], d: 0.28, under: 'none' }, { is: 'belt', y: [15.25, 15.45], d: 0.08 }, { is: 'cornice', y: [17.4, 18.42], d: 0.55, under: 'none' }],
});

// ---------------------------------------------------------------- no. 5, corner of Rauhensteingasse: cream plaster with white frames (seen beside no. 3 only)

const CREAM5: Mat = '#cec6ab', X5a = even(1.7, 15.7, 5), X5b = even(1.7, 20.0, 7);
export const H5 = house({
  key: 'hi05', house: 'r2468789', photos: ['commons:Himmelpfortgasse 3.jpg', 'commons:Haus-Himmelpfortgasse 3-01.jpg'],
  top: 20.05, foot: 4.6, wall: CREAM5, trim: '#d3cfc4', base: '#cdc8bb', sashes: WHITE, ground: { foot: [0.6, 0.06, '#a5a094'] },
  sides: [
    { edges: [7], names: [[7.1, 'Kaffee Süssmund', 'cafe'], [15.1, 'Natürlich Wrenkh', 'restaurant']], L: 21.7, x: X5b, bays: shops([X5b[0], X5b[2], X5b[4], X5b[6]], { w: 1.9, hi: 3.3, lo: 0.6, kind: 'fashion2', n: 1, m: 'metal#54605c' }), holes: [{ x: X5b[3], w: 1.6, lo: -1, hi: 3.3, as: 'door', m: 'sash#4a3a2c', light: 'glass', ring: 0.16 }] },
    { edges: [6], names: [[15.1, 'Serafin & Serafina', 'luxury']], L: 17.4, x: X5a, bays: [...shops([X5a[1], X5a[3], X5a[4]], { w: 2.1, hi: 3.4, lo: 0.5, kind: 'fashion', n: 1, m: 'metal#54605c' }), { x: X5a[0] + 0.1, w: 2.2, hi: 3.4, kind: 'fashion', n: 2, doors: [1], m: 'metal#54605c' }], draw: (q, L) => { hanging(q, 0.35, 5.0, 1.7, 0.7, '#c4582c', '#efe8da', ['BERNHART'], false, 0.2); pipe(q, 0.1, 19.2, 'metal#8b8f90'); corner(q, '#d3cfc4', L, -1, 4.9, 18.8, 0.7, 0.5); } },
  ],
  rows: [
    { y: [4.6, 8.4], w: 1.25, lo: 5.3, hi: 7.4, frame: 0.18, head: 'slab', frieze: 0.14, out: 0.2, sash: [2, 3] }, { y: [8.4, 12.0], w: 1.22, lo: 9.0, hi: 11.0, frame: 0.18, head: 'slab', frieze: 0.14, out: 0.2, sash: [2, 3] }, { y: [12.0, 15.4], w: 1.2, lo: 12.6, hi: 14.4, frame: 0.16, sash: [2, 3] }, { y: [15.4, 20.05], w: 1.15, lo: 16.1, hi: 17.7, frame: 0.14, sash: [2, 2] },
  ],
  members: [{ is: 'cornice', y: [4.45, 4.85], d: 0.2, under: 'none' }, { is: 'belt', y: [8.2, 8.42], d: 0.09 }, { is: 'belt', y: [15.2, 15.42], d: 0.08 }, { is: 'cornice', y: [19.0, 20.06], d: 0.52, under: 'none' }],
});

// ---------------------------------------------------------------- no. 9, wing of the ministry: white with sand coloured frames, dark windows

const SNOW: Mat = '#d2d2d2', SAND9: Mat = '#c5bba4', DARK9: Mat = 'sash#3a3431', X9 = even(1.9, 30.1, 10);
export const H9 = house({
  key: 'hi09', house: 'w111559419', photos: ['commons:Himmelpfortgasse9seitlich.JPG'],
  top: 16.85, foot: 5.2, wall: SNOW, trim: SAND9, sashes: DARK9, ground: { course: 0.55, len: 60, deep: 0.045, from: 0.9, to: 4.6, foot: [0.85, 0.07, '#a8a294'] },
  sides: [{ edges: [13], L: 32.0, x: X9, holes: X9.map((x, i): Hole => (i === 4 ? { x, w: 2.3, lo: -1, hi: 3.7, arch: true, as: 'door', m: DARK9, light: 'wood', ring: 0.24 } : { x, w: 1.25, lo: 1.2, hi: 3.1, as: 'sash', m: DARK9, ring: 0.14, sill: true, bars: true })), draw: (q) => { q.box(SAND9, 0, 32, 5.35, 5.95, 0, 0.03); } }],
  rows: [
    { y: [5.2, 9.55], w: 1.35, lo: 6.35, hi: 8.25, frame: 0.2, apron: 'panel', head: 'slab', frieze: 0.42, out: 0.3, sash: [2, 2] }, { y: [9.55, 12.95], w: 1.25, lo: 10.1, hi: 11.65, frame: 0.18, sash: [2, 2] }, { y: [12.95, 16.85], w: 1.15, lo: 13.4, hi: 14.4, frame: 0.16, sill: false, sash: [2, 2] },
  ],
  members: [{ is: 'cornice', y: [4.55, 5.35], d: 0.34, under: 'none' }, { is: 'cornice', y: [12.55, 13.0], d: 0.22, under: 'none' }, { is: 'cornice', y: [15.7, 16.86], d: 0.55, under: 'none' }],
});

// ---------------------------------------------------------------- no. 10: a narrow grey green house, and the long cream one of the Ursulines beside it

const REED: Mat = '#b9baaa', REED2: Mat = '#c2c1b1', X10 = [1.55, 3.6, 5.45];
export const H10 = house({
  key: 'hi10', house: 'r2509770', photos: ['commons:Haus-Himmelpfortgasse 10-01.jpg'],
  top: 17.65, foot: 4.55, wall: REED, trim: REED2, base: '#c4c2b4', sashes: WHITE, ground: { course: 0.55, len: 60, deep: 0.025, from: 0.7, to: 4.3, foot: [0.65, 0.05, '#aaa796'] },
  sides: [{
    edges: [0], L: 6.9, x: X10, holes: [{ x: 1.75, w: 1.6, lo: -1, hi: 3.2, arch: true, as: 'door', m: 'sash#4a3226', light: 'glass', ring: 0.18 }], bays: [{ x: 5.0, w: 1.75, hi: 3.0, kind: 'fashion', n: 1, doors: [0], m: 'metal#2a2b2a' }],
    draw: (q) => {
      q.detail(0.04, () => { for (let k = 0; k <= 8; k++) q.box(IRON, 4.15 + k * 0.21, 4.18 + k * 0.21, 0, 3.0, 0.02, 0.05); for (let y = 0.3; y < 3; y += 0.45) for (let k = 0; k < 4; k++) q.arc(IRON, 4.38 + k * 0.42, y, 0.12, 0.15, 0.03, 0.05, 0, Math.PI * 1.7, 8); }); letters(q, '#2f3231', 'GÜNTER HACKL', 5.0, 3.75, 0.34, 0.05, 2.6, 0.04, false);
      for (const x of X10) { hem(q, REED2, { x, w: 1.35, lo: 0, hi: 8.1, rise: 0.68 }, 0, 0.16, 0.12); q.arc(REED, x, 7.42, 0, 0.6, 0, 0.03, 0, Math.PI, 12); } const c = X10[1]; rope(q, REED2, Array.from({ length: 9 }, (_, i): Pt2 => { const a = Math.PI - (i * Math.PI) / 8; return [c + Math.cos(a) * 0.95, 13.05 + Math.sin(a) * 0.5]; }), 0.2, 0.09);
    },
  }],
  rows: [
    { y: [4.55, 8.95], w: 1.12, lo: 5.2, hi: 7.2, frame: 0.12, face: 'joints', course: 0.5, sash: [2, 3] }, { y: [8.95, 13.9], w: 1.1, lo: 10.05, hi: 12.0, frame: 0.12, apron: 'panel', head: 'slab', frieze: 0.5, out: 0.26, sash: [2, 3], bays: { 1: { lo: 9.95, hi: 12.15 } } }, { y: [13.9, 17.65], w: 1.05, lo: 14.35, hi: 15.9, frame: 0.1, sash: [2, 2] },
  ],
  members: [{ is: 'belt', y: [4.45, 4.7], d: 0.1 }, { is: 'cornice', y: [8.7, 9.15], d: 0.2, under: 'none' }, { is: 'belt', y: [13.75, 13.95], d: 0.08 }, { is: 'cornice', y: [16.8, 17.66], d: 0.42, under: 'none' }],
});
const CREAM10: Mat = '#d2ccb9', X10u = even(1.75, 22.5, 8);
export const H10U = house({
  key: 'hi10u', house: 'r2509772', photos: ['commons:Haus-Himmelpfortgasse 10-01.jpg'],
  top: 19.75, foot: 5.0, wall: CREAM10, trim: '#d8d3c3', sashes: WHITE, ground: { course: 0.55, len: 60, deep: 0.025, from: 0.8, to: 4.7, foot: [0.75, 0.06, '#b5b0a1'] },
  sides: [{ edges: [0], L: 24.25, x: X10u, holes: X10u.map((x, i): Hole => (i === 5 ? { x, w: 1.8, lo: -1, hi: 3.3, arch: true, as: 'door', m: 'sash#4a3a2c', light: 'wood', ring: 0.2 } : { x, w: 1.15, lo: 2.3, hi: 3.7, arch: true, as: 'sash', m: 'sash#4c4a42', ring: 0.14, bars: true })) }],
  rows: [
    { y: [5.0, 9.9], w: 1.3, lo: 6.1, hi: 8.95, arch: true, frame: 0.18, sash: [2, 3] }, { y: [9.9, 15.3], w: 1.3, lo: 10.9, hi: 14.2, arch: true, frame: 0.18, sash: [2, 4] }, { y: [15.3, 19.75], w: 1.2, lo: 16.1, hi: 17.6, frame: 0.16, sash: [2, 2] },
  ],
  members: [{ is: 'belt', y: [4.8, 5.05], d: 0.12 }, { is: 'cornice', y: [15.0, 15.4], d: 0.2, under: 'none' }, { is: 'cornice', y: [18.75, 19.76], d: 0.5, under: 'none' }],
});

// ---------------------------------------------------------------- no. 11: white strips round pale yellow fields, a round gate between two guard stones

const LEMON: Mat = '#cbc4a2', OFF11: Mat = '#cdcac2', X11 = even(1.6, 20.4, 7);
export const H11 = house({
  key: 'hi11', house: 'r1570382', photos: ['commons:Haus-Himmelpfortgasse 11-01.jpg', 'commons:Himmelpfortgasse 11.jpg'],
  top: 14.7, foot: 4.2, wall: LEMON, trim: OFF11, base: '#c8c8c6', sashes: 'sash#d6d4cd',
  sides: [{
    edges: [19], L: 22.0, x: X11, holes: [{ x: 14.1, w: 2.5, lo: -1, hi: 3.45, arch: true, as: 'door', m: 'sash#24382f', light: 'wood', ring: 0.34, out: 0.1 }, { x: 5.0, w: 1.15, lo: 0.9, hi: 2.9, as: 'sash', m: 'sash#4d5557', ring: 0.08 }], bays: [{ x: 2.0, w: 1.6, hi: 3.1, arch: true, kind: 'sweets', n: 1, doors: [0], m: 'metal#33383a' }, { x: 8.2, w: 2.0, hi: 3.0, lo: 0.5, arch: false, kind: 'sweets', n: 2, doors: [1], m: 'metal#6e7a80' }, { x: 11.0, w: 1.7, hi: 3.0, lo: 0.5, kind: 'home', n: 1, m: 'metal#6e7a80' }, { x: 18.2, w: 1.9, hi: 3.0, lo: 0.6, kind: 'gift', n: 1, m: 'metal#33383a' }],
    draw: (q, L) => {
      for (const s of [-1, 1]) q.lathe('#b9b3a5', [[0.42, -0.4], [0.36, 0.2], [0.18, 0.62], [0, 0.7]], 14.1 + s * 1.55, 0.2, 10); hanging(q, 0.9, 4.7, 1.0, 1.0, '#d9d5ca', '#a9322c', ['EIS'], true); letters(q, '#4d4a44', 'EIS GROTTE', 5.0, 3.4, 0.24, 0.03, 1.5, 0.03, false);
      const p = [0.25, ...X11.slice(1).map((x, i) => (x + X11[i]) / 2), L - 0.25]; for (const x of p) q.box(OFF11, x - 0.2, x + 0.2, 4.3, 13.5, 0, 0.05); for (const x of X11) q.box(OFF11, x - 0.95, x + 0.95, 7.2, 7.6, 0, 0.04);
    },
  }],
  rows: [
    { y: [4.2, 7.6], w: 1.35, lo: 4.9, hi: 6.75, frame: 0.1, sash: [4, 2] }, { y: [7.6, 10.9], w: 1.35, lo: 8.25, hi: 9.95, frame: 0.1, sash: [4, 2] }, { y: [10.9, 14.7], w: 1.3, lo: 11.35, hi: 12.8, frame: 0.1, head: 'slab', frieze: 0.06, out: 0.16, sash: [4, 2] },
  ],
  members: [{ is: 'cornice', y: [4.05, 4.4], d: 0.14, under: 'none' }, { is: 'belt', y: [7.5, 7.66], d: 0.08 }, { is: 'belt', y: [10.75, 10.95], d: 0.08 }, { is: 'cornice', y: [13.75, 14.72], d: 0.45, under: 'none' }],
});

// ---------------------------------------------------------------- no. 12: ochre, three axes, a black shop front

const OCHRE12: Mat = '#b4976e', X12 = [1.55, 4.0, 6.45];
export const H12 = house({
  key: 'hi12', house: 'w186463761', photos: ['commons:Haus-Himmelpfortgasse 12-01.jpg', 'commons:Himmelpfortgasse 12 Schaufenster .jpg'],
  top: 17.0, foot: 4.55, wall: OCHRE12, trim: '#bba47f', sashes: WHITE,
  sides: [{ edges: [9], L: 8.0, x: X12, bays: [{ x: 4.0, w: 7.6, hi: 3.35, lo: 0.7, kind: 'antiques', n: 5, doors: [2], m: 'sash#26302b', z: 0.02 }], draw: (q) => { const m: Mat = 'sash#26302b'; q.box(m, 0.05, 7.95, 3.35, 4.3, 0, 0.24, true); ledge(q, m, 0.05, 7.95, 0.24, [[0, 4.2], [0.14, 4.3], [0.26, 4.48], [0, 4.54]]); letters(q, 'metal#c1a35c', 'GALERIE MAGNET', 4.0, 3.82, 0.42, 0.245, 4.6, 0.02); for (let k = 0; k < 6; k++) { const x = 0.25 + k * 1.5; q.pilaster(m, x, 0.24, 0, 3.35, 0.02, 0.2); if (k % 5 === 0) bracket(q, m, x, 3.35, 4.1, 0.2, 0.34, 0.2); } pipe(q, 0.08, 16.4, 'metal#6b4a36'); } }],
  rows: [
    { y: [4.55, 8.0], w: 1.18, lo: 5.1, hi: 7.0, frame: 0.12, head: 'slab', frieze: 0.12, out: 0.2, sash: [2, 3] }, { y: [8.0, 11.6], w: 1.15, lo: 8.55, hi: 10.45, frame: 0.14, head: 'gable', frieze: 0.1, rise: 0.34, out: 0.24, sash: [2, 3] }, { y: [11.6, 14.4], w: 1.12, lo: 12.05, hi: 13.6, frame: 0.1, sash: [2, 3] }, { y: [14.4, 17.0], w: 1.08, lo: 14.7, hi: 15.85, frame: 0.1, sash: [2, 2] },
  ],
  members: [{ is: 'belt', y: [7.95, 8.12], d: 0.07 }, { is: 'belt', y: [14.25, 14.4], d: 0.06 }, { is: 'cornice', y: [16.25, 17.02], d: 0.42, under: 'none' }],
});

// ---------------------------------------------------------------- no. 13, Palais Erdődy-Fürstenberg: two giants carry the balcony, broken hoods full of leaves

const BASE13: Mat = '#c2beb5', YEL13: Mat = '#c9ba8d', GREY13: Mat = '#aba594', X13 = even(1.6, 18.9, 7);
/** hood of the great windows: two swung halves that rise to a pointed middle, tendrils under it */
const hood13 = (q: Part, x: number, y: number, k: number): void => stamp(q, `hi hood13${k}`, x, y, 0, (p) => {
  const o: Pt2[] = [[-1.0, 0.62], [-0.85, 0.72], [-0.62, 0.72], [-0.5, 0.86], [-0.3, 1.02], [0, 1.2], [0.3, 1.02], [0.5, 0.86], [0.62, 0.72], [0.85, 0.72], [1.0, 0.62]]; p.prism(GREY13, [[-0.8, 0], [0.8, 0], [0.8, 0.7], [0.5, 0.82], [0, 1.12], [-0.5, 0.82], [-0.8, 0.7]], 0, 0.1); rope(p, GREY13, o.map(([a, b]): Pt2 => [a * k, b]), 0.24, 0.1); rope(p, GREY13, o.map(([a, b]): Pt2 => [a * k * 0.94, b - 0.12]), 0.14, 0.07);
  p.detail(0.1, () => { p.ball(GREY13, [0, 0.52, 0.16], [0.2, 0.24, 0.12], 8); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const a = i * 0.8; p.ball(GREY13, [s * (0.24 + (i % 3) * 0.17), 0.24 + (i % 2) * 0.24 + Math.sin(a) * 0.05, 0.12], [0.12, 0.09, 0.06], 6); } for (const s of [-1, 1]) bracket(p, GREY13, s * 0.78, 0.1, 0.62, 0.02, 0.2, 0.16); });
});
const gem = (q: Part, x: number, y: number): void => stamp(q, 'hi gem13', x, y, 0, (p) => { p.detail(0.1, () => { p.box(GREY13, -0.1, 0.1, -0.12, 0.34, 0, 0.14); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) p.ball(GREY13, [s * (0.18 + i * 0.13), 0.14 - i * 0.05, 0.06], [0.1, 0.09, 0.06], 6); }); });
export const H13 = house({
  key: 'hi13', house: 'r1553444', photos: ['commons:Palais Erdödy-Fürstenberg1.jpg', 'commons:Himmelpfortgasse 13.jpg', 'commons:Palais Erdödy-Fürstenberg Himmelpfortgasse 13.JPG', 'commons:Himmelpfortgasse 15 Ansicht 2.jpg'],
  top: 19.55, foot: 6.3, wall: YEL13, trim: GREY13, base: BASE13, sashes: 'sash#dfddd4',
  sides: [{
    edges: [6, 5], L: 20.5, x: X13, ground: { course: 0.55, len: 60, deep: 0.03, from: 0.95, to: 5.6, foot: [0.9, 0.08, '#aaa397'] },
    holes: [{ x: X13[3], w: 2.7, lo: -1, hi: 4.55, arch: true, as: 'door', m: 'sash#4a3022', light: 'wood', ring: 0.22, out: 0.12 }, ...same<Hole>([X13[0], X13[1], X13[2] - 0.15, X13[4] + 0.15, X13[5]], { w: 1.15, lo: 1.05, hi: 2.75, as: 'sash', m: 'sash#dfddd4', ring: 0.13, sill: true }), { x: X13[6], w: 1.25, lo: -1, hi: 2.95, as: 'door', m: 'sash#26332c', ring: 0.16 }],
    draw: (q, L) => {
      const c = X13[3]; for (const x of [X13[0], X13[1], X13[2] - 0.15, X13[4] + 0.15, X13[5], X13[6]]) { const w = { x, w: 1.1, lo: 3.95, hi: 5.15 }; q.pane(w, 0.03, 'sash#dfddd4', 2, 2, 0.06); q.surround(GREY13, w, 0, 0.13, 0.07, 0.12); gem(q, x, 5.38); q.box(GREY13, x - 0.13, x + 0.13, 3.0, 3.35, 0, 0.12); }
      // entablature that bends forward over the giants, balcony with a flat stone rail
      for (const s of [-1, 1]) { const x = c + s * 1.92; q.box(BASE13, x - 0.42, x + 0.42, -0.6, 1.5, 0, 0.75); q.lathe(BASE13, [[0.3, 1.5], [0.26, 1.7], [0.34, 3.0], [0.4, 3.2]], x, 0.42, 10); sitting(q, 'giant', BASE13, x, 2.85, 0.42, 1.12, 0, s > 0); q.box(BASE13, x - 0.36, x + 0.36, 4.55, 5.3, 0, 0.85, true); q.detail(0.12, () => { for (let k = 0; k < 5; k++) q.ball(BASE13, [x + (k - 2) * 0.14, 4.6, 0.78], [0.09, 0.14, 0.09], 6); }); }
      q.run([[c - 2.5, 0], [c - 2.5, 0.85], [c - 1.35, 0.95], [c, 0.62], [c + 1.35, 0.95], [c + 2.5, 0.85], [c + 2.5, 0]], [[0, 5.25], [0.05, 5.3], [0.05, 5.65], [0.25, 5.85], [0.3, 6.05], [0, 6.1]], BASE13); stony(q, GREY13, c - 2.35, c + 2.35, 6.1, 0.95, [], 0.2);
      mask(q, BASE13, c, 4.75, 0.2, 0.4);
      for (const x of X13) if (x !== c) hood13(q, x, 10.35, 1); for (const x of X13) hood13(q, x, 14.75, 0.95);
      // middle window: pilasters that spread, arms under a broken gable
      for (const s of [-1, 1]) { q.pilaster(GREY13, c + s * 0.95, 0.34, 6.7, 10.1, 0, 0.22); q.box(GREY13, c + s * 1.0 - 0.32, c + s * 1.0 + 0.32, 10.1, 10.5, 0, 0.4); const o: Pt2[] = [[c + s * 1.4, 10.5], [c + s * 1.4, 10.72], [c + s * 0.35, 11.35], [c + s * 0.35, 11.1]]; q.prism(GREY13, s < 0 ? o : o.reverse(), 0, 0.42); } q.ball(GREY13, [c, 10.95, 0.2], [0.24, 0.32, 0.12], 9); q.ball(GREY13, [c, 11.4, 0.2], [0.28, 0.16, 0.14], 8);
      for (const x of [0.12, L - 0.12]) q.box(YEL13, x - 0.12, x + 0.12, 6.4, 18.4, 0, 0.05); pipe(q, L - 0.05, 18.9, 'metal#9b9a92');
    },
  }],
  rows: [
    { y: [6.3, 11.6], w: 1.3, lo: 7.05, hi: 10.25, frame: 0.17, sill: true, face: 'joints', course: 0.58, len: 60, sash: [2, 4] }, { y: [11.6, 16.1], w: 1.26, lo: 12.3, hi: 14.65, frame: 0.17, sill: true, face: 'joints', course: 0.58, len: 60, sash: [2, 3] }, { y: [16.1, 19.55], w: 1.22, lo: 16.55, hi: 18.15, frame: 0.16, sill: true, sash: [2, 2] },
  ],
  members: [
    { is: 'cornice', y: [5.75, 6.4], d: 0.36, under: 'none', m: GREY13 }, { is: 'cornice', y: [18.6, 19.56], d: 0.6, under: 'none' },     ...[4.35, 4.6].map((at) => ({ is: 'flag' as const, at: [at], y: 4.5, z: 0.1, flag: { m: ['#a83034', '#dedad2', '#a83034'], pole: 1.7, rise: 52, w: 1.0, h: 1.3 } })),
  ],
});

// ---------------------------------------------------------------- no. 14: yellow Jugendstil, a bow in the middle, Apotheke von Waldheim

const YEL14: Mat = '#c7ba9b', YEL14B: Mat = '#cec3a8', X14 = even(1.8, 22.6, 7);
export const H14 = house({
  key: 'hi14', house: 'w186463777', photos: ['commons:Haus-Himmelpfortgasse 14-01.jpg', 'commons:Apotheke A.v. Waldheim.jpg'],
  top: 25.3, foot: 4.85, wall: YEL14, trim: YEL14B, sashes: WHITE,
  sides: [{
    edges: [19], names: [[21.3, 'Friseur Reinhart', 'beauty']], L: 24.4, x: X14, bays: [{ x: 6.6, w: 12.2, hi: 3.55, lo: 0.7, kind: 'pharmacy', n: 7, doors: [5], m: 'metal#35352f' }, { x: 17.6, w: 2.6, hi: 3.4, lo: 0.6, kind: 'art', n: 2, m: 'sash#3a3a33' }, { x: 21.6, w: 3.6, hi: 3.4, lo: 0.6, kind: 'antiques', n: 3, doors: [1], m: 'sash#3a3a33' }], holes: [{ x: 14.7, w: 1.6, lo: -1, hi: 3.4, as: 'door', m: 'sash#4a3626', light: 'glass', ring: 0.18, out: 0.12 }],
    draw: (q) => {
      q.box('#23221f', 0.3, 12.9, 3.6, 4.65, 0, 0.16); letters(q, 'metal#c4a24f', 'FOTOGRAFIE WEINWURM', 6.6, 4.12, 0.62, 0.165, 11.2, 0.05); const m: Mat = '#2b2a27'; q.on([3.0, 0.25], [3.0, 1.6], (p, l) => { p.box(m, 0, l, 6.6, 6.66, -0.02, 0.02); p.box(m, 0, l, 5.0, 5.06, -0.02, 0.02); for (const x of [0.02, l - 0.02]) p.box(m, x - 0.02, x + 0.02, 5.0, 6.66, -0.02, 0.02); p.ball('#3a3833', [l / 2, 5.75, 0], [0.3, 0.42, 0.08], 8); p.ball('#3a3833', [l / 2, 6.3, 0], 0.16, 7); });
      // bow of three windows over three storeys with a balcony on top
      const c = X14[4], foot = bowed(q, { c, half: 1.75, r: 2.2, y0: 8.7, y1: 18.9, floors: [[9.35, 11.4], [12.85, 14.9], [16.3, 18.15]], wall: YEL14, sash: WHITE, pier: 0.4 }); q.run(foot, [[-0.85, 7.6], [-0.5, 7.8], [-0.15, 8.4], [0.08, 8.7], [0.08, 8.85], [0, 8.9]], YEL14B); q.run(foot, [[0, 18.7], [0.14, 18.8], [0.18, 19.0], [-0.9, 19.05]], YEL14B); for (let i = 0; i < 3; i++) q.on(foot[i], foot[i + 1], (p, l) => rails(p, IRON, 0, l, 19.05, 0.85, 0.05, 0.16, 0.04)); for (const y of [12.0, 15.45]) q.run(foot, [[0, y], [0.06, y + 0.05], [0.06, y + 0.2], [0, y + 0.25]], YEL14B);
      for (const [i, x] of X14.entries()) if (i !== 4) for (const y of [11.75, 15.25]) festoon(q, YEL14B, x - 0.55, x + 0.55, y + 0.2, 0.22, 0.05); ledge(q, YEL14B, 13.5, 15.9, 0, [[0, 3.7], [0.24, 3.84], [0.36, 4.05], [0, 4.12]]);
    },
  }],
  rows: [
    { y: [4.85, 8.6], w: 1.3, lo: 5.45, hi: 7.6, frame: 0.1, face: 'joints', course: 0.52, len: 60, sash: [2, 3] }, { y: [8.6, 12.2], w: 1.28, lo: 9.35, hi: 11.4, frame: 0.12, sash: [2, 3], bays: { 4: null } }, { y: [12.2, 15.7], w: 1.28, lo: 12.85, hi: 14.9, frame: 0.12, sash: [2, 3], bays: { 4: null } },
    { y: [15.7, 19.1], w: 1.25, lo: 16.3, hi: 18.15, frame: 0.12, sash: [2, 3], bays: { 4: null } }, { y: [19.1, 25.3], w: 1.22, lo: 19.8, hi: 21.5, frame: 0.12, sash: [2, 3] },
  ],
  members: [{ is: 'cornice', y: [4.7, 5.05], d: 0.2, under: 'none' }, { is: 'belt', y: [8.4, 8.62], d: 0.09 }, { is: 'belt', y: [22.4, 22.6], d: 0.07 }, { is: 'cornice', y: [23.9, 25.32], d: 0.75, under: 'none' }],
});

// ---------------------------------------------------------------- no. 15, Paltisches Haus: sage green with yellow stone, a gable between two scrolls, the cuckoo

const SAGE15: Mat = '#b6b9a4', STONE15: Mat = '#c4b27f', X15 = [1.55, 4.1, 6.9];
export const H15 = house({
  key: 'hi15', house: 'r1553445', photos: ['commons:Himmelpfortgasse 15 Ansicht 2.jpg', 'commons:Haus-Himmelpfortgasse 15-01.jpg'],
  top: 13.85, clear: 14.2, foot: 4.25, wall: SAGE15, trim: STONE15, sashes: 'sash#dad8cf',
  sides: [{
    edges: [0], L: 8.6, x: X15, holes: [{ x: 6.55, w: 1.9, lo: -1, hi: 3.05, arch: true, as: 'way', deep: 7, m: '#a9a48f', ring: 0 }], bays: [{ x: 1.75, w: 1.45, hi: 2.55, kind: 'restaurant', n: 2, doors: [0, 1], m: 'sash#7a4a2a' }],
    draw: (q, L) => {
      const S: Mat = '#aca188', c = 6.55; hem(q, S, { x: c, w: 1.9, lo: 0, hi: 3.05, rise: 0.95 }, 0, 0.3, 0.1); for (const s of [-1, 1]) { q.box(S, c + s * 1.1 - 0.15, c + s * 1.1 + 0.15, -0.5, 2.1, 0, 0.1); q.lathe(S, [[0.36, -0.4], [0.3, 0.12], [0.12, 0.42], [0, 0.46]], c + s * 1.2, 0.22, 8); } q.box(S, c - 0.14, c + 0.14, 2.95, 3.45, 0, 0.16);
      for (const s of [-1, 1]) q.on(s < 0 ? [0.32, 0.35] : [2.48, 0.06], s < 0 ? [1.02, 0.06] : [3.18, 0.35], (p, l) => { p.box('sash#33434a', 0, l, 0.1, 2.5, -0.03, 0.03, true); }); letters(q, '#23251f', 'KUCKUCK', 1.75, 2.85, 0.24, 0.05, 1.5, 0.05); q.box('sash#26282a', 3.75, 4.55, 1.35, 2.25, 0, 0.1); q.box('#d9d4c2', 3.84, 4.46, 1.44, 2.16, 0.1, 0.105);
      for (const x of [0.32, L - 0.32]) for (let k = 0; k < 19; k++) q.box(STONE15, x - 0.3, x + 0.3, 4.35 + k * 0.42, 4.68 + k * 0.42, 0, 0.09); for (const x of [2.8, 5.5]) q.box(SAGE15, x - 0.3, x + 0.3, 4.3, 12.2, 0, 0.05);
      // blind ovals over the shop, fields between the storeys
      for (const x of X15.slice(0, 2)) { q.arc(STONE15, x, 3.72, 0.32, 0.4, 0, 0.04, 0, Math.PI * 2, 16); } for (const x of X15) { const o: Pt2[] = [[-0.55, 7.75], [-0.4, 7.6], [0.4, 7.6], [0.55, 7.75], [0.55, 8.35], [0.4, 8.5], [-0.4, 8.5], [-0.55, 8.35]]; for (let i = 0; i < 8; i++) { const [a, b] = [o[i], o[(i + 1) % 8]]; q.limb(STONE15, [x + a[0], a[1], 0.03], [x + b[0], b[1], 0.03], 0.035, 0.035, 4); } q.box(STONE15, x - 0.85, x + 0.85, 7.3, 7.44, 0, 0.18, true); }
      // gable: scrolls at the sides, a triangle on top
      const g: Pt2[] = [[0.35, 13.8], [L - 0.35, 13.8], [L - 0.35, 14.6], [L - 1.1, 15.2], [L - 1.75, 15.35], [L - 2.2, 16.3], [L / 2, 17.7], [2.2, 16.3], [1.75, 15.35], [1.1, 15.2], [0.35, 14.6]]; q.prism(SAGE15, g, -0.45, 0); rope(q, STONE15, g.slice(2), 0.06, 0.12); for (let i = 5; i < 7; i++) q.limb(STONE15, [...g[i], 0.16], [...g[i + 1], 0.16], 0.17, 0.17, 6);
      for (const s of [-1, 1]) { const x = L / 2 + s * (L / 2 - 0.75), sp: Pt2[] = Array.from({ length: 19 }, (_, i) => { const a = i * 0.72; return [x - s * Math.cos(a) * (0.52 - i * 0.026), 14.75 + Math.sin(a) * (0.52 - i * 0.026)]; }); q.arc(SAGE15, x, 14.75, 0, 0.5, -0.3, 0.03, 0, Math.PI * 2, 16); rope(q, STONE15, sp, 0.06, 0.05); } const w = { x: L / 2, w: 0.75, lo: 14.45, hi: 15.55 }; q.pane(w, 0.03, 'sash#dad8cf', 2, 2, 0.05); q.surround(STONE15, w, 0, 0.13, 0.06, 0.1);
      // the bird on its arm of wrought iron
      const x = 3.35, y = 5.15; q.limb(IRON, [x, y, 0], [x, y, 1.75], 0.025, 0.025, 5); const v: V3[] = Array.from({ length: 14 }, (_, i) => { const a = (i / 13) * Math.PI * 1.15; return [x, y + Math.sin(a) * 1.15, 1.0 - Math.cos(a) * 0.95]; }); for (let i = 0; i < 13; i++) q.limb(IRON, v[i], v[i + 1], 0.022, 0.022, 4); q.detail(0.06, () => { for (let i = 1; i < 12; i++) { const [, a, b] = v[i]; q.ball(IRON, [x, a - 0.1, b], [0.02, 0.09, 0.07], 5); q.limb(IRON, [x, y, 0.2 + i * 0.12], [x, y + 0.35, 0.3 + i * 0.12], 0.012, 0.012, 4); } });
      q.ball('metal#a98b48', [x, y + 0.55, 1.75], [0.08, 0.13, 0.24], 8); q.ball('metal#a98b48', [x, y + 0.74, 1.94], 0.075, 7); q.limb('metal#a98b48', [x, y + 0.72, 2.0], [x, y + 0.7, 2.14], 0.025, 0.008, 5); q.limb('metal#a98b48', [x, y + 0.5, 1.55], [x, y + 0.36, 1.3], 0.05, 0.02, 5); for (const s of [-1, 1]) q.on(s < 0 ? [x - 0.03, 0.5] : [x + 0.03, 1.55], s < 0 ? [x - 0.03, 1.55] : [x + 0.03, 0.5], (p, l) => { p.box('#3d5a43', 0, l, y - 0.62, y - 0.25, -0.03, 0, false); letters(p, '#d9c98f', 'KUCKUCK', l / 2, y - 0.43, 0.2, 0.003, 0.9, 0.003); });
    },
  }],
  rows: [
    { y: [4.25, 8.45], w: 1.25, lo: 4.85, hi: 7.05, frame: 0.12, sill: true, sash: [2, 3] }, { y: [8.45, 13.85], w: 1.22, lo: 8.95, hi: 11.2, frame: 0.12, sill: true, sash: [2, 3] },
  ],
  members: [{ is: 'cornice', y: [12.35, 13.86], d: 0.55, under: 'none' }],
});

// ---------------------------------------------------------------- no. 17: white, an angel between two baskets of flowers over the gate

const WHITE17: Mat = '#cfcdc8', STONE17: Mat = '#9f9a8f', X17 = even(1.55, 12.75, 6);
export const H17 = house({
  key: 'hi17', house: 'w109657442', photos: ['commons:Himmelpfortgasse17.jpg', 'commons:Himmelpfortgasse 17.jpg', 'commons:Himmelpfortgasse 15 Ansicht 2.jpg'],
  top: 16.75, foot: 4.25, wall: WHITE17, trim: '#d4d2cd', sashes: WHITE, ground: { foot: [0.6, 0.05, '#b2aea6'] },
  sides: [{
    edges: [12], L: 14.3, x: X17, holes: [{ x: 5.95, w: 2.0, lo: -1, hi: 3.1, arch: true, as: 'way', deep: 7, m: '#b1aca1', ring: 0.16 }], bays: [{ x: 1.7, w: 1.9, hi: 2.9, lo: 0.5, kind: 'home', n: 1, m: 'metal#3b3f41' }, { x: 8.5, w: 2.0, hi: 3.1, arch: true, kind: 'art', n: 2, doors: [0], m: 'metal#3b3f41' }, { x: 12.2, w: 2.0, hi: 2.9, lo: 0.6, kind: 'restaurant', n: 2, doors: [0], m: 'metal#5a5f61' }],
    draw: (q, L) => {
      const S = STONE17; for (const x of [4.55, 7.25, 9.9]) { q.box(S, x - 0.24, x + 0.24, -0.5, 3.5, 0, 0.2); bracket(q, S, x, 3.1, 3.95, 0.1, 0.6, 0.36); } ledge(q, S, 4.15, 10.3, 0.1, [[0, 3.75], [0.36, 3.9], [0.55, 4.1], [0.55, 4.2], [0, 4.26]]);
      sitting(q, 'hygieia', S, 7.2, 4.25, 0.34, 1.0); for (const s of [-1, 1]) q.prism(S, ((o: Pt2[]) => (s > 0 ? o : o.reverse()))([[7.25 + s * 0.15, 5.2], [7.25 + s * 0.62, 5.5], [7.25 + s * 0.55, 6.15], [7.25 + s * 0.12, 5.75]]), 0.12, 0.2); for (const x of [4.75, 9.75]) { q.lathe(S, [[0.18, 4.25], [0.1, 4.4], [0.26, 4.72], [0.3, 4.82], [0, 4.82]], x, 0.32, 9); q.detail(0.1, () => { for (let k = 0; k < 9; k++) q.ball(S, [x + Math.cos(k * 2.4) * 0.2, 4.95 + (k % 3) * 0.15, 0.32 + Math.sin(k * 2.4) * 0.18], 0.12, 6); }); }
      letters(q, '#33352f', 'OSTERIA DEL COLLIO', 12.2, 3.35, 0.34, 0.05, 1.7, 0.05, false); hanging(q, 13.6, 3.9, 0.7, 0.7, '#dcd9d0', '#46423a', [], true); hanging(q, 3.4, 3.5, 0.75, 0.75, '#a9713c', '#e6d8b8', [], true); q.box('#d9d6cd', 7.05, 7.45, 3.32, 3.6, 0.2, 0.24); letters(q, '#2b2c2e', '17', 7.25, 3.46, 0.18, 0.242, 0.3, 0.003);
      for (const x of X17) { q.arc('#d9d7d2', x, 4.62, 0.2, 0.25, 0, 0.03, 0, Math.PI * 2, 14); q.arc('#d9d7d2', x, 8.85, 0.18, 0.23, 0, 0.04, Math.PI, Math.PI * 2, 10); } for (const x of [4.91, 9.39]) q.box(WHITE17, x - 0.05, x + 0.05, 4.4, 15.6, 0, 0.05); void L;
    },
  }],
  rows: [
    { y: [4.25, 8.6], w: 1.28, lo: 5.2, hi: 7.4, frame: 0.12, head: 'slab', frieze: 0.24, out: 0.24, sash: [2, 3] }, { y: [8.6, 12.6], w: 1.25, lo: 9.3, hi: 11.3, frame: 0.12, head: 'slab', frieze: 0.16, out: 0.22, sash: [2, 3] }, { y: [12.6, 16.75], w: 1.22, lo: 13.05, hi: 14.6, frame: 0.1, sash: [2, 3] },
  ],
  members: [{ is: 'belt', y: [4.2, 4.36], d: 0.06 }, { is: 'belt', y: [8.45, 8.6], d: 0.05 }, { is: 'cornice', y: [12.35, 12.75], d: 0.18, under: 'none' }, { is: 'cornice', y: [15.8, 16.76], d: 0.48, under: 'none' }],
});

// ---------------------------------------------------------------- no. 19: white since its repair, green gate under two stone scrolls

const WHITE19: Mat = '#d0cdc5', X19 = even(1.5, 11.7, 5);
export const H19 = house({
  key: 'hi19', house: 'w109657446', photos: ['commons:Bürgerhaus 47362 in A-1010 Wien.jpg', 'commons:Himmelpfortgasse 19.jpg', 'commons:Haus-Himmelpfortgasse 19-01.jpg'],
  top: 18.35, foot: 4.5, wall: WHITE19, trim: '#d5d2ca', sashes: WHITE, ground: { foot: [0.5, 0.05, '#aaa59b'] },
  sides: [{
    edges: [7], L: 13.1, x: X19, holes: [{ x: 6.35, w: 1.75, lo: -1, hi: 3.2, arch: true, as: 'door', m: 'sash#24493a', light: 'glass', ring: 0.14 }], bays: [{ x: 1.4, w: 1.5, hi: 2.75, lo: 0.75, kind: 'home', n: 1, m: 'metal#d6d3c8' }, { x: 3.7, w: 1.25, hi: 2.8, kind: 'home', n: 1, doors: [0], m: 'metal#43474a' }, { x: 9.0, w: 1.3, hi: 2.85, kind: 'art', n: 1, doors: [0], m: 'metal#d6d3c8' }, { x: 11.7, w: 1.75, hi: 2.75, lo: 0.75, kind: 'art', n: 1, m: 'metal#d6d3c8' }],
    draw: (q) => { const S: Mat = '#b3a892', c = 6.35; for (const s of [-1, 1]) { q.box(S, c + s * 1.15 - 0.2, c + s * 1.15 + 0.2, -0.5, 3.1, 0, 0.12); bracket(q, S, c + s * 1.15, 3.0, 4.15, 0.05, 0.62, 0.36); } ledge(q, S, c - 1.65, c + 1.65, 0.1, [[0, 4.1], [0.4, 4.24], [0.6, 4.4], [0, 4.5]]); q.box('#8f9290', 10.05, 10.55, 1.2, 2.2, 0, 0.04); hanging(q, 10.4, 3.9, 0.5, 0.85, '#4f5452', '#d7d2c4', ['HÜTTLER'], false, 0.15); pipe(q, 13.0, 17.6, 'metal#7e858a'); },
  }],
  rows: [
    { y: [4.5, 8.0], w: 1.25, lo: 5.05, hi: 7.05, frame: 0.12, head: 'slab', frieze: 0.12, out: 0.26, sash: [2, 3] }, { y: [8.0, 11.4], w: 1.22, lo: 8.5, hi: 10.45, frame: 0.12, head: 'slab', frieze: 0.12, out: 0.26, sash: [2, 3] }, { y: [11.4, 14.6], w: 1.2, lo: 11.9, hi: 13.65, frame: 0.12, head: 'slab', frieze: 0.1, out: 0.22, sash: [2, 3] }, { y: [14.6, 18.35], w: 1.16, lo: 15.05, hi: 16.5, frame: 0.1, sash: [2, 2] },
  ],
  members: [{ is: 'cornice', y: [17.5, 18.36], d: 0.45, under: 'none' }],
});


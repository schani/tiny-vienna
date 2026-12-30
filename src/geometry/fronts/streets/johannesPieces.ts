import type { Pt2 } from '../../../types';
import type { Mat, Part } from '../../heroes/iconicKit';
import { sitting } from './stephansplatzFigures';
import { mask } from '../../heroes/ringOrnament';
import { bracket, stamp } from '../../landmarks/palais-ephrussi/kit';
import { hanging } from './franziskanerLanes';
import { letters, type Hole } from './herrengassePieces';
import { festoon, hem, ledge } from './kaerntnerPieces';
import { shellHood } from './johannesAnna';
import { even, house, pipe, same, shops } from './viertelKit';

/** Johannesgasse between Kärntner Straße and Seilerstätte. */

const IRON: Mat = 'iron#26282b', WHITE: Mat = 'sash#e0ded7';
/** balcony that swells out between two columns or consoles: plate, rail of balusters */
const swell = (q: Part, m: Mat, c: number, half: number, d: number, y: number, open = false): Pt2[] => {
  const f = Array.from({ length: 11 }, (_, i): Pt2 => { const a = Math.PI - (i * Math.PI) / 10; return [c + Math.cos(a) * half, 0.25 + Math.sin(a) ** 0.7 * d]; }); q.run([[c - half, 0], ...f, [c + half, 0]], [[-0.3, y - 0.75], [0, y - 0.68], [0.04, y - 0.4], [0.2, y - 0.22], [0.24, y], [-0.6, y + 0.02]], m);
  for (let i = 0; i < 10; i++) q.on(f[i], f[i + 1], (p, l) => { if (open) { p.box(m, 0, l, y, y + 0.12, -0.12, 0.02); p.detail(0.08, () => { for (let k = 0; k < 2; k++) p.arc(m, l * (k + 0.5) * 0.5, y + 0.42, 0.06, 0.14, -0.08, 0, 0, Math.PI * 1.7, 8); }); } else p.balustrade(m, 0, l, y, 0.85, -0.05, 0.2, 0.1); p.box(m, 0, l, y + 0.72, y + 0.86, -0.16, 0.05, true); }); return f;
};

// ---------------------------------------------------------------- no. 3: grey bands, bays with three sides, dark stone below

const ASH3: Mat = '#c4c1bb', UMBER: Mat = '#4b4340', X3 = [2.4, 6.4, 9.6, 12.8, 16.5, 19.7, 22.9, 26.9];
export const J3 = house({
  key: 'jg03', house: 'r150298', photos: ['commons:Wohn- und Geschäftshaus Johannesgasse 3, Vienna.jpg', 'commons:Johannesgasse 3, Portal.jpg'],
  top: 28.3, foot: 4.6, wall: ASH3, trim: '#cac8c2', base: UMBER, sashes: WHITE,
  sides: [
    { edges: [4], L: 2.2, x: [], ground: { wall: UMBER } },
    {
      edges: [0], names: [[2.4, 'Danzon', 'bar'], [5.3, 'City Kebab', 'fastfood'], [13.4, 'McDonald\'s', 'fastfood']], L: 29.3, x: X3, bays: [{ x: 4.6, w: 6.8, hi: 3.6, lo: 0.4, kind: 'fastfood', n: 4, doors: [2], m: 'metal#2f2c2a' }, { x: 12.6, w: 6.6, hi: 3.6, lo: 0.4, kind: 'fastfood', n: 4, doors: [1], m: 'metal#2f2c2a' }, { x: 19.6, w: 4.2, hi: 3.6, lo: 0.5, kind: 'fashion2', n: 2, m: 'metal#2f2c2a' }], holes: [{ x: 25.4, w: 5.6, lo: -1, hi: 3.7, as: 'door', m: 'sash#3a4552', light: 'glass', ring: 0 }],
      draw: (q) => {
        q.box(UMBER, 0, 29.3, 4.6, 8.25, 0, 0.05); for (const [x, w] of [[2.4, 3.2], ...X3.slice(1, 7).map((x) => [x, 1.5]), [26.9, 3.2]] as Pt2[]) { const o = { x, w, lo: 5.35, hi: 7.25 }; q.pane(o, 0.06, WHITE, w > 2 ? 4 : 2, 2, 0.06); q.surround('#6a5f59', o, 0.05, 0.1, 0.06, 0.12); } ledge(q, UMBER, 0, 29.3, 0.05, [[0, 8.0], [0.2, 8.12], [0.3, 8.35], [0, 8.42]]);
        for (const c of [2.4, 26.9]) { const f: Pt2[] = [[c - 1.9, 0], [c - 1.35, 0.8], [c + 1.35, 0.8], [c + 1.9, 0]], floors: Pt2[] = [[12.3, 14.2], [15.6, 17.5], [18.9, 20.8]]; for (let i = 0; i < 3; i++) q.on(f[i], f[i + 1], (p, l) => { p.flat(ASH3, 0, l, 11.5, 21.6, 0); for (const [lo, hi] of floors) { const w = i === 1 ? 2.2 : 0.6; p.pane({ x: l / 2, w, lo, hi }, 0.02, WHITE, i === 1 ? 3 : 1, 2, 0.06); p.box('#cac8c2', l / 2 - w / 2 - 0.1, l / 2 + w / 2 + 0.1, lo - 0.12, lo, 0, 0.1); } p.detail(0.1, () => { for (let y = 11.9; y < 21.5; y += 0.55) p.box('#b3b0aa', 0, l, y, y + 0.03, 0, 0.004); }); }); q.run(f, [[-0.8, 10.6], [-0.5, 10.75], [-0.1, 11.3], [0.12, 11.45], [0.12, 11.62], [0, 11.66]], '#cac8c2'); q.run(f, [[0, 21.4], [0.14, 21.5], [0.14, 21.7], [-0.8, 21.75]], '#cac8c2'); }
        hanging(q, 9.0, 6.4, 1.0, 4.6, '#b8302a', '#ece8de', [..."MCDONALD'S"], false, 0.25); hanging(q, 21.5, 7.4, 3.2, 1.1, '#3b3d3f', '#e4e2da', ['METRO', 'KINO KULTUR HAUS'], false, 0.3);
      },
    },
    { edges: [14], L: 2.0, x: [], ground: { wall: UMBER } },
  ],
  rows: [
    { y: [4.6, 8.4], at: [], wall: UMBER }, ...([[8.4, 11.5], [11.5, 14.9], [14.9, 18.2], [18.2, 21.5]] as Pt2[]).map((y, i) => ({ y, w: 1.35, lo: y[0] + 0.75, hi: y[0] + 2.65, frame: 0.06, sill: true, face: 'joints' as const, course: 0.55, len: 60, sash: [2, 2] as [number, number], bays: i ? { 0: null, 7: null } : { 0: { w: 2.8, sash: [3, 2] as [number, number] }, 7: { w: 2.8, sash: [3, 2] as [number, number] } } })),
    { y: [21.5, 24.7], w: 1.35, lo: 22.2, hi: 24.0, frame: 0.06, face: 'joints', course: 0.55, len: 60, sash: [2, 2] }, { y: [24.7, 28.3], w: 1.3, lo: 25.2, hi: 26.7, frame: 0.06, face: 'joints', course: 0.55, len: 60, sash: [2, 2] },
  ],
  members: [{ is: 'cornice', y: [27.4, 28.32], d: 0.7, under: 'none' }],
});

// ---------------------------------------------------------------- no. 4, Metro cinema: cream bands, cartouches, great arches

const BUTTER4: Mat = '#cdc3a3', CREAM4: Mat = '#d2cab0', X4 = [2.6, 7.6, 12.45, 17.3, 22.3];
/** cartouche with a hood and leaves; k its size */
const cartouche4 = (q: Part, x: number, y: number, k: number): void => stamp(q, `jg cart${k}`, x, y, 0, (p) => { p.ball(CREAM4, [0, 0, 0.1], [0.3 * k, 0.4 * k, 0.12], 10); p.detail(0.1, () => { for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) { const a = -0.9 + i * 0.45; p.ball(CREAM4, [s * Math.cos(a) * 0.48 * k, Math.sin(a) * 0.5 * k, 0.09], [0.15 * k, 0.13 * k, 0.08], 6); } p.arc(CREAM4, s * 0.52 * k, 0.42 * k, 0.04, 0.17 * k, 0, 0.16, 0, Math.PI * 2, 10); } p.ball(CREAM4, [0, 0.52 * k, 0.1], [0.24 * k, 0.12 * k, 0.1], 7); }); });
/** wedges round an arch, every other one longer */
const wedges = (q: Part, m: Mat, x: number, y: number, r: number, n: number): void => { for (let i = 0; i < n; i++) { const a = (Math.PI * (i + 0.08)) / n, b = (Math.PI * (i + 0.92)) / n, R = r + (i % 2 ? 0.55 : 0.8); q.prism(m, [[x + Math.cos(a) * r, y + Math.sin(a) * r], [x + Math.cos(a) * R, y + Math.sin(a) * R], [x + Math.cos(b) * R, y + Math.sin(b) * R], [x + Math.cos(b) * r, y + Math.sin(b) * r]], 0, 0.11); } };
const iron4 = (q: Part, c: number, y: number, half: number): void => { const f = Array.from({ length: 9 }, (_, i): Pt2 => { const a = Math.PI - (i * Math.PI) / 8; return [c + Math.cos(a) * half, 0.05 + Math.sin(a) ** 0.6 * 0.95]; }); q.run(f, [[-0.9, y - 0.45], [-0.3, y - 0.36], [0.02, y - 0.16], [0.08, y], [-0.9, y + 0.02]], CREAM4); for (let i = 0; i < 8; i++) q.on(f[i], f[i + 1], (p, l) => { p.box(IRON, 0, l, y + 0.9, y + 0.95, -0.03, 0.03); p.box(IRON, 0, l, y + 0.06, y + 0.1, -0.02, 0.02); p.detail(0.06, () => { for (let k = 0; k < 2; k++) for (const v of [0.3, 0.65]) p.arc(IRON, (l * (k + 0.5)) / 2, y + v, 0.09, 0.12, -0.01, 0.015, v, v + Math.PI * 1.6, 8); }); for (const x of [0.01, l / 2]) p.box(IRON, x - 0.012, x + 0.012, y, y + 0.92, -0.012, 0.012); }); };
export const J4 = house({
  key: 'jg04', house: 'w149297044', photos: ['commons:Haus-Johannesgasse 4-01.jpg', 'commons:Metro Kinokulturhaus.JPG', 'commons:Metro Kino Wien.JPG'],
  top: 25.4, foot: 6.75, wall: BUTTER4, trim: CREAM4, sashes: 'sash#cfcdc4', ground: { course: 0.5, len: 60, deep: 0.055, from: 0.9, to: 6.2, foot: [0.85, 0.09, '#b3a888'] },
  sides: [{
    edges: [0], names: [[9.8, 'Satyr Filmwelt']], L: 24.9, x: X4, holes: [{ x: X4[0], w: 2.4, lo: -1, hi: 4.7, arch: true, as: 'door', m: 'sash#5a1f1c', light: 'glass', ring: 0.16 }, { x: X4[4], w: 2.0, lo: -1, hi: 4.0, arch: true, as: 'door', m: 'sash#5a3424', light: 'glass', ring: 0.16 }],
    bays: [{ x: X4[1], w: 2.6, hi: 4.6, lo: 0.9, arch: true, kind: 'cinema', n: 2, m: 'metal#4b2320' }, ...shops([X4[2], X4[3]], { w: 2.6, hi: 4.6, arch: true, kind: 'cinema', n: 2, doors: [0, 1], m: 'sash#5a1f1c' })],
    draw: (q) => {
      for (const x of X4) { const w = x === X4[4] ? 1.0 : x === X4[0] ? 1.2 : 1.3; wedges(q, BUTTER4, x, (x === X4[4] ? 4.0 : x === X4[0] ? 4.7 : 4.6) - w, w + 0.05, 13); }
      for (const x of X4.slice(1, 4)) { cartouche4(q, x, 5.6, 0.62); } cartouche4(q, X4[0], 5.75, 1.25); cartouche4(q, X4[4], 5.4, 1.1); for (const c of [X4[0], X4[4]]) { for (const s of [-1, 1]) { bracket(q, CREAM4, c + s * 1.5, 5.3, 6.6, 0, 0.8, 0.42); q.lathe(CREAM4, [[0.16, 6.95], [0.1, 7.1], [0.24, 7.4], [0.26, 7.5], [0.1, 7.7], [0, 7.8]], c + s * 1.75, 0.35, 9); } iron4(q, c, 6.95, 1.45); }
      // glazed canopy of the cinema with its chains of iron leaves
      const [a, b] = [X4[1] - 2.0, X4[3] + 1.6], y = 3.55; q.box('metal#d6d3c8', a, b, y, y + 0.62, 0, 1.9, true); q.box('metal#c3c0b5', a - 0.08, b + 0.08, y + 0.6, y + 0.72, 0, 1.98, true); q.box('glow#e9e5d6', a + 0.1, b - 0.1, y - 0.02, y, 0.1, 1.8, true); letters(q, '#33302c', 'LICHTSPIELE', (a + b) / 2, y + 0.3, 0.34, 1.905, 3.0, 0.02); letters(q, 'glow#efece0', 'METRO', (a + b) / 2, y + 1.15, 0.85, 1.75, 4.4, 0.14); q.detail(0.06, () => { for (let i = 0; i < 22; i++) { const x = a + 0.3 + (i * (b - a - 0.6)) / 21; q.limb(IRON, [x, y, 1.7], [x, y - 0.35 - (i % 3) * 0.12, 1.7], 0.014, 0.014, 4); q.ball(i % 4 ? IRON : 'glow#ece6d2', [x, y - 0.42 - (i % 3) * 0.12, 1.7], i % 4 ? 0.05 : 0.11, 6); } });
      const v = 1.7; q.on([v, 0.4], [v, 3.3], (p, l) => { p.box('#26221c', 0, l, 8.1, 9.5, -0.22, 0.22, true); letters(p, 'glow#d2b93a', 'METRO', l / 2, 8.95, 0.72, 0.225, 2.5, 0.03); p.box('glow#d2b93a', 0.35, l - 0.45, 8.35, 8.42, 0.22, 0.235); });
      for (const x of X4) { cartouche4(q, x, 11.35, 0.85); shellHood(q, CREAM4, x, 14.85, 1); q.box(CREAM4, x - 0.8, x + 0.8, 12.0, 12.2, 0, 0.18); festoon(q, CREAM4, x - 0.7, x + 0.7, 16.35, 0.2, 0.06); }
    },
  }],
  rows: [
    { y: [6.75, 11.0], w: 1.35, lo: 7.5, hi: 10.2, frame: 0.16, face: 'joints', course: 0.5, len: 60, sash: [2, 2] }, { y: [11.0, 15.9], w: 1.25, lo: 12.2, hi: 14.65, arch: true, frame: 0.18, sill: false, face: 'joints', course: 0.5, len: 60, sash: [2, 2] }, { y: [15.9, 19.4], w: 1.25, lo: 16.7, hi: 18.6, frame: 0.16, head: 'slab', frieze: 0.12, out: 0.2, face: 'joints', course: 0.5, len: 60, sash: [2, 2] }, { y: [19.4, 25.4], w: 1.2, lo: 20.2, hi: 22.0, frame: 0.16, face: 'joints', course: 0.5, len: 60, sash: [2, 2] },
  ],
  members: [{ is: 'cornice', y: [6.55, 6.98], d: 0.26, under: 'none' }, { is: 'belt', y: [15.7, 15.92], d: 0.1 }, { is: 'belt', y: [22.7, 22.9], d: 0.09 }, { is: 'cornice', y: [23.9, 25.42], d: 0.9, under: 'corbels', step: 0.8 }],
});

// ---------------------------------------------------------------- MUK, the conservatory: pale yellow, a blue glass box in the middle

const PRIMROSE: Mat = '#cfc8a8', SOCLE: Mat = '#b0a596', XM = even(1.9, 33.0, 10);
export const JM = house({
  key: 'jgmk', house: 'r2013469', photos: ['commons:MUK - Musik und Kunst Privatuniversität der Stadt Wien, Johannesgasse.jpg', 'commons:Wien 01 Musik und Kunst Privatuniversität der Stadt Wien a.jpg'],
  top: 24.85, foot: 5.15, wall: PRIMROSE, trim: '#a9a79f', base: SOCLE, sashes: WHITE, ground: { course: 0.6, len: 60, deep: 0.02, from: 0.9, to: 4.9, foot: [0.85, 0.05, '#93897c'] },
  sides: [{
    edges: [5, 4, 3], names: [[26.1, 'Vollpension', 'cafe']], L: 34.9, x: XM, holes: same<Hole>([XM[0], XM[1], XM[2], XM[6], XM[7]], { w: 1.3, lo: 1.3, hi: 3.7, as: 'sash', m: WHITE, ring: 0.12, out: 0.05, sill: true }), bays: [{ x: (XM[3] + XM[5]) / 2, w: 6.4, hi: 3.7, kind: 'bank', n: 6, doors: [2, 3], m: 'metal#54585a', z: -0.5 }, { x: XM[8] + 1.7, w: 4.6, hi: 3.9, kind: 'cafe', n: 4, doors: [1], m: 'metal#54585a', z: -0.3 }],
    draw: (q, L) => {
      q.box('#9e3b38', 0, L, 5.15, 5.35, 0, 0.05); const c = (XM[3] + XM[5]) / 2; q.quad('sky#9fb4b6', [c - 4, 3.95, 1.9], [c + 4, 3.95, 1.9], [c + 4, 4.25, 0.05], [c - 4, 4.25, 0.05]); for (let k = 0; k <= 5; k++) q.box('metal#7c8081', c - 4 + k * 1.6 - 0.03, c - 4 + k * 1.6 + 0.03, 3.86, 3.96, 0, 1.9, true); for (const x of [c - 4.6, c + 4.6]) { q.box('#a63236', x - 0.45, x + 0.45, 1.6, 3.3, 0, 0.06); letters(q, '#ece8df', 'MUK', x, 2.6, 0.3, 0.062, 0.7, 0.004, false); }
      // glass box over three axes and two storeys
      const [a, b, y0, y1, d] = [XM[3] - 1.4, XM[5] + 1.4, 8.6, 14.6, 1.7], w: Mat = 'metal#c9c8c2', f: Pt2[] = [[a, 0], [a, d], [b, d], [b, 0]]; q.box(w, a - 0.1, b + 0.1, y0 - 0.5, y0, 0, d + 0.1, true); q.box(w, a - 0.1, b + 0.1, y1, y1 + 0.35, 0, d + 0.1, true); for (let i = 0; i < 3; i++) q.on(f[i], f[i + 1], (p, l) => { p.flat('sky#5a87b4', 0, l, y0, y1, 0); const n = i === 1 ? 6 : 1; for (let k = 0; k <= n; k++) { const x = (k * l) / n; p.box('metal#8a9297', x - 0.04, x + 0.04, y0, y1, 0, 0.07); } for (let k = 1; k < 5; k++) p.box('metal#8a9297', 0, l, y0 + (k * (y1 - y0)) / 5 - 0.03, y0 + (k * (y1 - y0)) / 5 + 0.03, 0, 0.06); });
    },
  }],
  rows: ([[5.15, 8.9], [8.9, 12.6], [12.6, 16.3], [16.3, 20.0], [20.0, 24.85]] as Pt2[]).map((y, i) => ({ y, w: 1.45, lo: y[0] + 0.95, hi: y[0] + 3.1, frame: 0.12, sash: [2, 2] as [number, number], bays: i === 1 || i === 2 ? { 3: null, 4: null, 5: null } : undefined })),
  members: [{ is: 'cornice', y: [23.9, 24.86], d: 0.55, under: 'none' }],
});

// ---------------------------------------------------------------- no. 5, Palais Questenberg-Kaunitz: two gates with columns under round balconies

const OCHRE5: Mat = '#c0b18c', FIELD5: Mat = '#c7bfae', STONE5: Mat = '#9d917d', X5 = [1.7, 5.2, 8.2, 11.2, ...even(14.6, 36.2, 8), 39.6, 42.6, 45.6, 49.1], P5 = [X5[2], X5[13]];
const hood5 = (q: Part, x: number, y: number, tall: boolean): void => stamp(q, `jg hood5${tall}`, x, y, 0, (p) => {
  const o: Pt2[] = tall ? [[-0.85, 0.4], [-0.55, 0.42], [-0.32, 0.72], [0, 0.95], [0.32, 0.72], [0.55, 0.42], [0.85, 0.4]] : Array.from({ length: 11 }, (_, i) => { const t = -1 + i / 5; return [t * 1.05, 0.62 + (Math.abs(t) < 0.7 ? 0.3 * Math.cos((t / 0.7) * (Math.PI / 2)) : 0)]; });
  p.prism(STONE5, [[-0.8, 0], [0.8, 0], ...[...o].reverse().map(([a, b]): Pt2 => [a * 0.88, b])], 0, 0.09); for (let i = 0; i + 1 < o.length; i++) p.limb(STONE5, [...o[i], 0.24], [...o[i + 1], 0.24], 0.1, 0.1, 5);
  p.detail(0.1, () => { for (let i = 0; i < 7; i++) p.ball(STONE5, [(i - 3) * 0.17, 0.3 + (i % 2) * 0.16, 0.13], [0.12, 0.1, 0.07], 6); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) p.ball(STONE5, [s * 0.84, -0.12 - i * 0.13, 0.07], [0.08, 0.07, 0.06], 5); });
});
export const J5 = house({
  key: 'jg05', house: 'w35286113', photos: ['commons:Palais Questenberg-Kaunitz Wien.jpg', 'commons:Palais Questenberg-Kaunitz-Johannesg 5.JPG', 'commons:Palais Questenburg-Kaunitz Vienna August 2006 001.jpg', 'commons:Johannesgasse 5.jpg'],
  top: 19.95, foot: 5.85, wall: FIELD5, trim: STONE5, rough: OCHRE5, base: OCHRE5, sashes: 'sash#dedbd0', ground: { course: 0.52, len: 60, deep: 0.06, from: 1.15, to: 5.3, foot: [1.1, 0.1, '#a3967e'] },
  sides: [{
    edges: [11, 10, 9, 8, 7, 6], L: 50.8, x: X5, holes: [...same<Hole>(X5.filter((x) => !P5.includes(x)), { w: 1.25, lo: 1.85, hi: 4.15, as: 'sash', m: 'sash#dedbd0', ring: 0.06, out: 0.03, sill: true }), ...same<Hole>(P5, { w: 2.3, lo: -1, hi: 4.25, arch: true, as: 'door', m: 'sash#3a2b22', light: 'wood', ring: 0.2, out: 0.1 })],
    draw: (q, L) => {
      for (const c of P5) {
        for (const s of [-1, 1]) { const x = c + s * 1.75; q.box(STONE5, x - 0.42, x + 0.42, -0.6, 0.85, 0, 1.15); q.column(STONE5, x, 0.72, 0.85, 4.55, 0.31, 14); q.box(STONE5, x - 0.42, x + 0.42, 4.55, 4.85, 0, 1.12, true); q.pilaster(STONE5, x, 0.5, 0.85, 4.6, 0, 0.14); } const f = swell(q, STONE5, c, 2.2, 1.25, 5.75, true); for (const s of [-1, 1]) { const [x, z] = f[s < 0 ? 1 : 9]; q.lathe(STONE5, [[0.12, 6.6], [0.1, 6.75], [0.36, 7.05], [0.42, 7.15], [0.2, 7.2], [0, 7.3]], x, z, 10); } mask(q, STONE5, c, 4.55, 0.25, 0.45);
      }
      for (const x of X5) { hood5(q, x, 9.75, false); hood5(q, x, 14.75, true); q.box(STONE5, x - 0.85, x + 0.85, 6.6, 6.78, 0, 0.1); if (!P5.includes(x)) q.box(OCHRE5, x - 0.2, x + 0.2, 4.2, 4.95, 0, 0.15); }
      // yellow risalits and strips between white fields
      const strips: Pt2[] = [[0, 0.7], [2.9, 3.9], [12.1, 13.2], [L - 13.2, L - 12.1], [L - 3.9, L - 2.9], [L - 0.7, L]]; for (const [a, b] of strips) { q.box(OCHRE5, a, b, 6.4, 16.2, 0, 0.12); q.box(OCHRE5, Math.max(0, a - 0.05), Math.min(L, b + 0.05), 6.35, 6.9, 0, 0.18); q.box(OCHRE5, Math.max(0, a - 0.05), Math.min(L, b + 0.05), 15.8, 16.2, 0, 0.18); } for (const [a, b] of [[3.9, 12.1], [L - 12.1, L - 3.9]] as Pt2[]) { const cut = X5.filter((x) => x > a && x < b); let x = a; for (const c of [...cut, b + 0.78]) { q.box(OCHRE5, x, Math.min(b, c - 0.78), 6.4, 16.1, 0, 0.03); x = c + 0.78; } }
    },
  }],
  rows: [
    { y: [5.85, 11.2], w: 1.28, lo: 7.0, hi: 9.6, frame: 0.12, sill: false, sash: [2, 4] }, { y: [11.2, 16.3], w: 1.24, lo: 12.15, hi: 14.5, frame: 0.12, sill: true, sash: [2, 3] }, { y: [16.3, 19.95], w: 1.15, lo: 16.85, hi: 17.95, frame: 0.1, sill: false, sash: [2, 2] },
  ],
  members: [{ is: 'cornice', y: [5.35, 5.95], d: 0.32, under: 'none' }, { is: 'cornice', y: [16.15, 16.6], d: 0.22, under: 'none' }, { is: 'cornice', y: [18.7, 19.96], d: 0.65, under: 'none' }, { is: 'flag', at: [5.5, 5.65], y: 3.6, z: 0.1, flag: { m: ['#a83034', '#dedad2', '#a83034'], pole: 1.6, rise: 50, w: 0.9, h: 1.2 } }],
});

// ---------------------------------------------------------------- no. 6, Grillparzerhaus, once the archive of the court chamber: tall round windows over blocks

const VELLUM: Mat = '#cbc5b5', VELLUM2: Mat = '#c3bcaa', X6 = even(2.0, 16.6, 5);
export const J6 = house({
  key: 'jg06', house: 'w149297045', photos: ['commons:Haus-Johannesgasse 6-01.jpg', 'commons:Hofkammerarchiv Johannesgasse 6 Wien DSC 5265w.jpg', 'commons:Johannesgasse 6 Literaturmuseum.JPG'],
  top: 25.0, foot: 6.2, wall: VELLUM, trim: VELLUM2, rough: VELLUM, sashes: 'sash#d3cfbf', ground: { course: 0.56, len: 1.2, deep: 0.06, from: 1.75, to: 5.6, foot: [1.7, 0.09, '#b1a997'] },
  sides: [{
    edges: [0, 1], L: 18.6, x: X6, holes: [{ x: X6[2], w: 2.0, lo: -1, hi: 3.75, arch: true, as: 'door', m: 'sash#7e4d2b', light: 'wood', ring: 0.26, out: 0.12 }, ...same<Hole>([X6[0], X6[1], X6[3], X6[4]], { w: 1.4, lo: 2.0, hi: 4.55, arch: true, as: 'sash', m: 'sash#d3cfbf', ring: 0.16, wedge: 0.4, half: 1.3 }), ...same<Hole>([X6[0], X6[1], X6[3], X6[4]], { w: 1.1, lo: 0.35, hi: 1.05, as: 'slot' })],
    draw: (q) => { const c = X6[2]; for (const s of [-1, 1]) bracket(q, VELLUM2, c + s * 1.35, 3.9, 4.75, 0, 0.42, 0.3); ledge(q, VELLUM2, c - 1.75, c + 1.75, 0, [[0, 4.7], [0.36, 4.85], [0.5, 5.05], [0, 5.12]]); letters(q, '#6d6250', 'K. K. HOFKAMMER ARCHIV', c, 4.35, 0.22, 0.05, 2.3, 0.03); for (const x of X6) { for (const s of [-1, 1]) bracket(q, VELLUM2, x + s * 0.8, 11.35, 12.15, 0, 0.3, 0.22); q.box(VELLUM2, x - 1.0, x + 1.0, 12.1, 12.3, 0, 0.34, true); for (const s of [-1, 1]) bracket(q, VELLUM2, x + s * 0.75, 16.3, 17.0, 0, 0.26, 0.2); q.box(VELLUM2, x - 0.95, x + 0.95, 16.95, 17.12, 0, 0.3, true); } },
  }],
  rows: [
    { y: [6.2, 11.3], w: 1.45, lo: 7.2, hi: 10.55, arch: true, frame: 0.2, sill: true, head: 'key', sash: [2, 4] }, { y: [11.3, 16.2], w: 1.4, lo: 12.35, hi: 15.35, arch: true, frame: 0.2, sill: false, head: 'key', sash: [2, 4] }, { y: [16.2, 20.5], w: 1.35, lo: 17.2, hi: 19.6, frame: 0.18, sill: false, sash: [2, 3] }, { y: [20.5, 25.0], w: 1.25, lo: 21.2, hi: 22.9, frame: 0.16, sash: [2, 2] },
  ],
  members: [{ is: 'cornice', y: [5.65, 6.4], d: 0.4, under: 'none' }, { is: 'belt', y: [20.3, 20.52], d: 0.1 }, { is: 'cornice', y: [23.9, 25.02], d: 0.7, under: 'none' }],
});

// ---------------------------------------------------------------- no. 7, Palais Corbelli-Schoeller: brown weathered plaster, a round balcony on two columns

const BROWN7: Mat = '#968b7b', BROWN7B: Mat = '#8d8272', GREY7: Mat = '#7d7973', X7 = even(1.9, 29.0, 9);
export const J7 = house({
  key: 'jg07', house: 'r2509775', photos: ['commons:Palais Corbelli-Schöller Johannesg 7.JPG'],
  top: 19.25, foot: 6.15, wall: BROWN7, trim: BROWN7B, rough: BROWN7, sashes: 'sash#e2e0da', ground: { course: 0.5, len: 60, deep: 0.05, from: 2.0, to: 5.3, foot: [1.95, 0.08, GREY7] },
  sides: [{
    edges: [7], L: 30.9, x: X7, holes: [{ x: X7[6], w: 2.1, lo: -1, hi: 4.2, arch: true, as: 'door', m: 'sash#3f291e', light: 'glass', ring: 0.16 }, ...same<Hole>(X7.filter((_, i) => i !== 6), { w: 1.3, lo: 2.45, hi: 4.75, as: 'sash', m: 'sash#e2e0da', ring: 0.13, sill: true }), ...same<Hole>(X7.filter((_, i) => i !== 6), { w: 1.3, lo: 0.4, hi: 1.45, as: 'slot' })],
    draw: (q, L) => {
      const c = X7[6]; for (const s of [-1, 1]) { const x = c + s * 1.5; q.box(GREY7, x - 0.36, x + 0.36, -0.6, 0.95, 0, 1.0); q.column(GREY7, x, 0.6, 0.95, 4.75, 0.26, 12); q.box(BROWN7B, x - 0.34, x + 0.34, 4.75, 5.05, 0, 0.95, true); } swell(q, BROWN7B, c, 1.95, 1.05, 5.85);
      for (const [i, x] of X7.entries()) if (i !== 6) { ledge(q, BROWN7B, x - 0.95, x + 0.95, 0, [[0, 5.0], [0.24, 5.1], [0.34, 5.28], [0, 5.32]]); for (const s of [-1, 1]) q.ball(BROWN7B, [x + s * 0.7, 2.1, 0.14], [0.13, 0.13, 0.06], 7); q.box(BROWN7B, x - 0.8, x + 0.8, 6.55, 7.15, 0, 0.05); } pipe(q, L - 0.12, 18.6, 'metal#92a398');
    },
  }],
  rows: [
    { y: [6.15, 11.9], w: 1.35, lo: 7.35, hi: 9.85, frame: 0.16, sill: true, head: 'segment', frieze: 0.42, rise: 0.36, out: 0.36, posts: undefined, sash: [2, 2] }, { y: [11.9, 19.25], w: 1.3, lo: 13.5, hi: 15.4, frame: 0.14, sill: true, sash: [2, 2] },
  ],
  members: [{ is: 'cornice', y: [5.4, 6.2], d: 0.42, under: 'none' }, { is: 'cornice', y: [17.9, 19.26], d: 0.7, under: 'none' }],
});

// ---------------------------------------------------------------- convent of the Ursulines: a long plain wall with small barred windows

const NUN: Mat = '#bfb6aa', NUN2: Mat = '#aea598', X8 = even(1.9, 57.4, 17), X8b = even(1.8, 20.5, 7);
const barred = (y: Pt2, lo: number, hi: number) => ({ y, w: 1.05, lo, hi, frame: 0.17, sill: false, sash: [2, 2] as [number, number] });
export const J8 = house({
  key: 'jg08', house: 'r2013470', photos: ['commons:Haus-Johannesgasse 8-01.jpg', 'commons:Wien Barocke Ursulinenapotheke.jpg'],
  top: 17.5, foot: 6.4, wall: NUN, trim: NUN2, sashes: 'sash#4b4740', ground: { foot: [0.95, 0.04, '#a1988b'] },
  sides: [
    { edges: [7], L: 22.3, x: X8b, holes: [...same<Hole>(X8b.filter((_, i) => i !== 3), { w: 1.05, lo: 1.5, hi: 3.0, as: 'sash', m: 'sash#4b4740', ring: 0.16, bars: true }), { x: X8b[3], w: 1.7, lo: -1, hi: 3.1, as: 'door', m: 'sash#5a3b28', ring: 0.2 }] },
    {
      edges: [23], names: [[20.6, 'Johannesgasse Apartments', 'hotel']], L: 59.3, x: X8, holes: [{ x: 57.2, w: 1.6, lo: -1, hi: 2.9, as: 'door', m: 'sash#6a4128', ring: 0.3, out: 0.08 }, ...same<Hole>(X8.slice(0, 16), { w: 1.05, lo: 3.7, hi: 4.85, as: 'sash', m: 'sash#4b4740', ring: 0.17, bars: true }), ...same<Hole>(X8.slice(0, 7).map((x) => x + 1.7), { w: 0.85, lo: 1.2, hi: 2.3, as: 'sash', m: 'sash#4b4740', ring: 0.14, bars: true })],
      draw: (q) => {
        q.detail(0.035, () => { for (const x of X8) for (const [lo, hi] of [[8.4, 9.75], [11.65, 13.0]]) for (let k = -3; k <= 3; k++) { q.limb(IRON, [x + k * 0.15 - 0.2, lo, 0.02], [x + k * 0.15 + 0.2, hi, 0.02], 0.011, 0.011, 3); q.limb(IRON, [x + k * 0.15 + 0.2, lo, 0.03], [x + k * 0.15 - 0.2, hi, 0.03], 0.011, 0.011, 3); } });
        const x = 55.6; q.limb(IRON, [x, 7.4, 0], [x, 8.0, 2.4], 0.03, 0.025, 5); q.limb(IRON, [x, 6.3, 0], [x, 8.0, 2.3], 0.03, 0.025, 5); q.detail(0.06, () => { for (let k = 0; k < 6; k++) q.on([x + 0.01, 0.2 + k * 0.33], [x + 0.01, 0.6 + k * 0.33], (p, l) => p.arc(IRON, l / 2, 7.1 + k * 0.13, 0.1, 0.13, -0.01, 0.01, k, k + Math.PI * 1.6, 9)); }); q.box('#a98f58', 53.9, 54.7, 1.5, 2.6, 0, 0.08); q.box('#d9d2bd', 53.98, 54.62, 1.58, 2.52, 0.08, 0.085); pipe(q, 40, 16.9, 'metal#8d877d');
      },
    },
  ],
  rows: [barred([6.4, 10.4], 8.4, 9.75), barred([10.4, 13.7], 11.65, 13.0), barred([13.7, 17.5], 14.75, 15.85)],
  members: [{ is: 'cornice', y: [6.2, 6.6], d: 0.14, under: 'none' }, { is: 'cornice', y: [16.7, 17.52], d: 0.45, under: 'none' }],
});

// ---------------------------------------------------------------- no. 9-13, Ginzkeyhof of the city: a white tower block behind two lower wings

const SHELL9: Mat = '#cdcac2', PEBBLE: Mat = '#a89f92', X9 = even(1.6, 18.1, 7);
const flats = (y: Pt2, lines: number[], w = 1.15) => ({ y, lines, w, lo: y[0] + 0.85, hi: y[0] + 2.3, frame: 0.08, sash: [2, 1] as [number, number] });
export const J9 = house({
  key: 'jg09', house: 'w186463766', photos: ['commons:Haus-Johannesgasse 9-13-01.jpg', 'commons:2020-05-23 Gemeindebau Ginzkeyhof side.jpg', 'commons:Wien Innere Stadt Johannesgasse 9-13 946.jpg'],
  top: 27.2, foot: 4.1, wall: SHELL9, trim: '#d2cfc8', base: '#c3beb3', sashes: 'sash#dcdad3', ground: { foot: [0.5, 0.05, '#a39d92'] },
  sides: [
    { edges: [14], L: 6.3, x: [1.7, 4.6], ground: { wall: PEBBLE }, bays: [{ x: 3.15, w: 4.6, hi: 3.0, lo: 0.6, kind: 'cafe', n: 3, doors: [2], m: 'metal#3f3d38' }], draw: (q) => { q.quad('#c9b13f', [0.5, 3.5, 0.1], [5.9, 3.5, 0.1], [5.9, 3.1, 1.3], [0.5, 3.1, 1.3]); q.quad('#c9b13f', [0.5, 3.1, 1.3], [5.9, 3.1, 1.3], [5.9, 2.85, 1.3], [0.5, 2.85, 1.3]); hanging(q, 5.6, 2.9, 0.8, 0.9, '#c0a63b', '#4a4230', ['Chinacy'], true); }, rows: { 1: { wall: PEBBLE, trim: '#cfcbc0' }, 2: { wall: PEBBLE, trim: '#cfcbc0' }, 3: { wall: PEBBLE, trim: '#cfcbc0' }, 4: { wall: PEBBLE, trim: '#cfcbc0' }, 5: { wall: PEBBLE, trim: '#cfcbc0' } } },
    {
      edges: [12, 11], names: [[18.9, 'Galerie Widder', 'art']], L: 19.7, x: X9, holes: [{ x: 6.0, w: 2.6, lo: -1, hi: 3.1, as: 'way', deep: 6, m: '#aaa498', ring: 0.18 }], bays: [{ x: 2.4, w: 2.2, hi: 2.9, lo: 0.6, kind: 'watches', n: 2, m: 'metal#4a5052' }, { x: 11.2, w: 5.4, hi: 2.9, lo: 0.6, kind: 'tech', n: 4, doors: [2], m: 'metal#4a5052' }, { x: 17.0, w: 3.6, hi: 2.9, lo: 0.6, kind: 'gift', n: 3, m: 'metal#4a5052' }],
      draw: (q, L) => {
        letters(q, '#a03a34', 'WOHNHAUS DER GEMEINDE WIEN', 7.2, 7.35, 0.46, 0.04, 9.2, 0.05, false); letters(q, '#a03a34', 'ERRICHTET IN DEN JAHREN 1954-1955', 7.2, 6.88, 0.26, 0.04, 6.4, 0.03, false); letters(q, '#a03a34', 'PHILIPS LICHT-RADIO', 11.2, 3.4, 0.4, 0.04, 4.8, 0.05, false); q.box('#9c9484', 4.9, 7.1, 3.35, 3.95, 0, 0.09);
        // stack of corner windows at the right end
        for (let k = 0; k < 7; k++) { const y = 7.2 + k * 2.8; q.box(SHELL9, L - 2.7, L, y - 0.75, y, 0, 0.75, true); q.box('sky#6f8797', L - 2.62, L, y, y + 1.55, 0, 0.67); for (const x of [L - 2.62, L - 1.75, L - 0.88, L - 0.03]) q.box('sash#d8d6cf', x - 0.04, x + 0.04, y, y + 1.55, 0.6, 0.72); q.box(SHELL9, L - 2.7, L, y + 1.55, y + 2.05, 0, 0.75, true); }
      }, rows: { 5: { bays: { 6: null } }, 6: { bays: { 6: null } }, 7: { bays: { 6: null } }, 8: { bays: { 6: null } } },
    },
    { edges: [9], L: 6.1, x: [1.7, 4.4], holes: [{ x: 1.4, w: 1.2, lo: 0.8, hi: 2.6, as: 'sash', m: 'sash#dcdad3', ring: 0.1 }], bays: [{ x: 4.0, w: 2.8, hi: 2.8, lo: 0.6, kind: 'cafe', n: 2, doors: [0], m: 'metal#4a5052' }] },
  ],
  rows: [
    flats([4.1, 7.9], [0, 1, 2]), flats([7.9, 10.6], [0, 1, 2]), flats([10.6, 13.0], [0, 1]), flats([13.0, 15.8], [0, 1]), flats([15.8, 19.4], [0, 1]), flats([19.4, 22.1], [1]), flats([22.1, 24.6], [1]), flats([24.6, 27.2], [1]),
  ],
  members: [{ is: 'belt', line: 1, y: [7.75, 7.92], d: 0.05 }, { is: 'cornice', line: 0, y: [18.9, 19.42], d: 0.35, under: 'none' }, { is: 'cornice', line: 1, y: [26.7, 27.22], d: 0.5, under: 'none' }, { is: 'cornice', line: 2, y: [12.4, 12.95], d: 0.4, under: 'none' }],
});

// ---------------------------------------------------------------- no. 15, Savoy'sches Damenstift: yellow fields, two gates with figures and vases, the Virgin of lead between them

const PEARL: Mat = '#c7c3b9', PEARL2: Mat = '#b9b4a8', HONEY: Mat = '#cbb583', STONE15: Mat = '#a89f8e', RUST15: Mat = 'sash#5f2f27', X15 = even(1.7, 30.2, 11), G15 = [X15[2], X15[8]], N15 = X15[5];
/** gate on two pilasters set askew, shield of two gold ovals between lions, vases on the piers */
function gate15(q: Part, c: number, real: boolean): void {
  const S = STONE15; hem(q, S, { x: c, w: real ? 2.1 : 1.3, lo: 0, hi: real ? 3.9 : 4.3, rise: real ? 1.05 : 0.65 }, 0, 0.22, 0.12); if (!real) { q.box(S, c - 1.0, c + 1.0, 1.0, 1.9, 0, 0.06); }
  for (const s of [-1, 1]) { const x = c + s * 1.65; q.lathe(S, [[0.62, -0.5], [0.55, 0.3], [0.38, 0.8], [0.32, 0.95]], x, 0.3, 4, Math.PI / 4, Math.PI * 2.25); q.on([x - 0.3, s < 0 ? 0.1 : 0.42], [x + 0.3, s < 0 ? 0.42 : 0.1], (p, l) => { p.box(S, 0, l, 0.9, 4.7, -0.3, 0.06); p.detail(0.1, () => { for (let k = 0; k < 6; k++) p.ball(S, [l / 2, 4.2 - k * 0.24, 0.08], [0.1, 0.09, 0.05], 5); }); }); for (const [a, b, d] of [[4.7, 4.9, 0.42], [4.9, 5.15, 0.52], [5.15, 5.35, 0.62]]) q.box(S, x - d, x + d, a, b, 0, d + 0.3, true); q.lathe(S, [[0.2, 5.35], [0.14, 5.5], [0.34, 5.85], [0.38, 6.05], [0.2, 6.15], [0.26, 6.35], [0.1, 6.6], [0, 6.7]], x, 0.42, 10); q.detail(0.1, () => { for (let k = 0; k < 6; k++) q.ball(S, [x + Math.cos(k) * 0.2, 6.35 + (k % 2) * 0.14, 0.42 + Math.sin(k) * 0.2], 0.11, 6); });
    // lion
    q.ball(S, [c + s * 0.82, 5.0, 0.38], [0.24, 0.42, 0.2], 8); q.ball(S, [c + s * 0.7, 5.5, 0.46], 0.19, 8); q.limb(S, [c + s * 0.9, 4.75, 0.38], [c + s * 1.15, 4.4, 0.3], 0.11, 0.07, 6); q.limb(S, [c + s * 0.7, 5.25, 0.45], [c + s * 0.4, 5.3, 0.5], 0.08, 0.06, 6); q.ball(real ? 'metal#bf9c4c' : S, [c + s * 0.3, 5.05, 0.42], [0.26, 0.36, 0.1], 10); const o = Array.from({ length: 7 }, (_, i): Pt2 => { const t = i / 6; return [c + s * (0.25 + t * 0.95), 4.55 - Math.sin(t * Math.PI) * 0.18]; }); for (let i = 0; i < 6; i++) q.limb(S, [...o[i], 0.3], [...o[i + 1], 0.3], 0.1, 0.1, 5); }
  for (let k = 0; k < 7; k++) q.ball(k % 2 ? 'metal#8a7338' : 'metal#3b352b', [c + (k - 3) * 0.11, 5.62 + (3 - Math.abs(k - 3)) * 0.05, 0.4], 0.09, 6); q.ball(S, [c, 4.35, 0.3], [0.2, 0.2, 0.14], 8);
}
export const J15 = house({
  key: 'jg15', house: 'r2509777', photos: ['commons:Savoysches Damenstift 1.jpg', 'commons:Johannesgasse 15.jpg', 'commons:Savoyensches Damenstift Fassade.jpg', 'commons:Savoyensches Damenstift.JPG'],
  top: 14.45, foot: 5.75, wall: PEARL, trim: PEARL2, rough: PEARL, sashes: RUST15, ground: { course: 0.42, len: 60, deep: 0.03, from: 1.05, to: 5.4, foot: [1.0, 0.1, '#a9a294'] },
  sides: [{
    edges: [27], L: 31.9, x: X15, holes: [{ x: G15[0], w: 2.1, lo: -1, hi: 3.9, arch: true, as: 'door', m: 'sash#3c211b', light: 'wood', ring: 0 }, { x: G15[1], w: 1.3, lo: 2.05, hi: 4.3, arch: true, as: 'sash', m: RUST15, ring: 0 }, ...same<Hole>(X15.filter((x) => !G15.includes(x) && x !== N15), { w: 1.3, lo: 2.05, hi: 4.3, as: 'sash', m: RUST15, ring: 0.13, sill: true }), ...same<Hole>([N15 - 1.0, N15 + 1.0], { w: 0.95, lo: 2.05, hi: 4.3, as: 'sash', m: RUST15, ring: 0.1 })],
    draw: (q, L) => {
      for (const x of X15) if (!G15.includes(x) && x !== N15) { q.box(PEARL2, x - 0.8, x + 0.8, 1.15, 1.75, 0, 0.05); ledge(q, PEARL2, x - 0.85, x + 0.85, 0, [[0, 4.5], [0.18, 4.6], [0.26, 4.75], [0, 4.8]]); }
      gate15(q, G15[0], true); gate15(q, G15[1], false);
      // yellow fields with notched corners between the windows
      const field = (x: number, w: number, a: number, b: number): void => { const h = w / 2, n = 0.12, o: Pt2[] = [[x - h + n, a], [x + h - n, a], [x + h, a + n], [x + h, b - n], [x + h - n, b], [x - h + n, b], [x - h, b - n], [x - h, a + n]]; q.prism(HONEY, o, 0, 0.012); q.detail(0.06, () => { for (let i = 0; i < 8; i++) { const [u, v] = [o[i], o[(i + 1) % 8]]; q.limb(PEARL2, [...u, 0.02], [...v, 0.02], 0.03, 0.03, 4); } }); };
      for (let i = 0; i < 10; i++) if (i !== 4 && i !== 5) { const x = (X15[i] + X15[i + 1]) / 2; field(x, 0.72, 6.55, 9.3); field(x, 0.72, 11.0, 12.6); } for (const x of X15) if (x !== N15) { field(x, 1.0, 9.95 + 0.42, 10.75); }
      // niche with the Virgin, gable of its own over two narrow windows
      const c = N15, S = PEARL2, B: Mat = '#4b4e4b'; for (const s of [-1, 1]) { q.box(S, c + s * 1.75 - 0.2, c + s * 1.75 + 0.2, 5.7, 10.0, 0, 0.22); const w = { x: c + s * 1.08, w: 0.85, lo: 6.55, hi: 9.05 }; q.pane(w, 0.03, RUST15, 2, 4, 0.06); q.surround(S, w, 0, 0.09, 0.05, 0.1); const g: Pt2[] = [[c + s * 2.1, 10.05], [c + s * 2.1, 10.3], [c, 11.3], [c, 11.05]]; q.prism(S, s < 0 ? g : g.reverse(), 0, 0.5); } q.prism(PEARL, [[c - 2, 9.9], [c + 2, 9.9], [c + 2, 10.1], [c, 11.1], [c - 2, 10.1]], 0, 0.14); q.box('#8e897d', c - 0.5, c + 0.5, 6.3, 9.6, 0.01, 0.03); q.arc('#8e897d', c, 9.6, 0, 0.5, 0.01, 0.03, 0, Math.PI, 12); ledge(q, S, c - 2.1, c + 2.1, 0, [[0, 5.6], [0.2, 5.7], [0.34, 5.9], [0, 5.96]]);
      q.ball(B, [c, 5.75, 0.4], [0.6, 0.42, 0.34], 10); for (const s of [-1, 1]) sitting(q, s < 0 ? 'child' : 'childTurned', B, c + s * 0.42, 5.75, 0.5, 0.72); for (const [x, y] of [[-0.35, 5.45], [0.3, 5.4], [0, 5.3], [0.05, 6.1]]) q.ball(B, [c + x, y, 0.5], [0.34, 0.24, 0.26], 8); sitting(q, 'madonna', B, c + 0.05, 6.2, 0.46, 1.5);
      pipe(q, L - 0.1, 13.8, 'metal#8b8980');
    },
  }],
  rows: [
    { y: [5.75, 10.4], w: 1.28, lo: 6.6, hi: 9.15, frame: 0.12, sill: true, head: 'gable', frieze: 0.1, rise: 0.46, out: 0.3, sash: [2, 4], bays: { 5: null } }, { y: [10.4, 14.45], w: 1.24, lo: 11.05, hi: 12.7, frame: 0.12, sill: true, sash: [2, 3], bays: { 5: null } },
  ],
  members: [{ is: 'belt', y: [5.5, 5.78], d: 0.08 }, { is: 'cornice', y: [13.35, 14.46], d: 0.55, under: 'none' }, { is: 'flag', at: [6.2, 6.35], y: 5.0, z: 0.1, flag: { m: ['#a83034', '#dedad2', '#a83034'], pole: 1.7, rise: 45, w: 1.0, h: 1.4 } }],
});

// ---------------------------------------------------------------- no. 17: ochre with darker hoods, tall panes in a pale ground floor

const OCHRE17: Mat = '#bfa980', OCHRE17B: Mat = '#b49e77', FIR17: Mat = 'sash#34423f', X17 = even(1.7, 20.4, 7);
export const J17 = house({
  key: 'jg17', house: 'w186463765', photos: ['commons:Johannesgasse17.jpg'],
  top: 16.65, foot: 4.75, wall: OCHRE17, trim: OCHRE17B, base: '#c7c3b8', sashes: FIR17,
  sides: [{
    edges: [12], L: 22.1, x: X17, holes: [{ x: X17[3], w: 1.35, lo: -1, hi: 3.55, as: 'door', m: 'sash#2f3534', light: 'glass', ring: 0.12, out: 0.05 }], bays: [{ x: X17[0], w: 1.7, hi: 3.7, kind: 'fashion', n: 1, doors: [0], m: 'metal#d2cfc6' }, ...shops([X17[1], X17[2], X17[4], X17[5], X17[6]], { w: 1.7, hi: 3.7, lo: 0.45, kind: 'fashion', n: 1, m: 'metal#d2cfc6' })],
    draw: (q, L) => { hanging(q, 0.5, 4.35, 1.2, 1.0, '#26282b', '#dedbd2', ['K1', 'DESIDERIO'], false, 0.2); for (const x of [0.35, ...X17.slice(1).map((v, i) => (v + X17[i]) / 2), L - 0.35]) q.box('#bab6aa', x - 0.42, x + 0.42, 0, 4.1, 0, 0.05); const c = X17[3]; for (const s of [-1, 1]) bracket(q, OCHRE17B, c + s * 0.7, 4.75, 5.4, 0, 0.26, 0.2); q.box(OCHRE17B, c - 1.0, c + 1.0, 5.4, 5.6, 0, 0.3, true); },
  }],
  rows: [
    { y: [4.75, 9.4], w: 1.25, lo: 6.0, hi: 8.3, frame: 0.16, apron: 'panel', head: 'slab', frieze: 0.2, out: 0.28, sash: [2, 3], bays: { 3: { head: 'gable', rise: 0.4 } } }, { y: [9.4, 13.1], w: 1.22, lo: 10.15, hi: 12.15, frame: 0.16, head: 'slab', frieze: 0.16, out: 0.26, sash: [2, 3] }, { y: [13.1, 16.65], w: 1.18, lo: 13.75, hi: 15.2, frame: 0.15, sash: [2, 2] },
  ],
  members: [{ is: 'cornice', y: [4.4, 4.85], d: 0.22, under: 'none' }, { is: 'belt', y: [13.0, 13.14], d: 0.05 }, { is: 'cornice', y: [15.75, 16.66], d: 0.5, under: 'none' }],
});


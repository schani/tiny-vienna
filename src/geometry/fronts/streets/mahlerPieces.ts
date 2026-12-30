import type { Pt2 } from '../../../types';
import type { Mat, Part } from '../../heroes/iconicKit';
import { mask } from '../../heroes/ringOrnament';
import { bracket, stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontRow } from '../plan';
import { balcony, oriel } from './bayKit';
import { hanging } from './franziskanerLanes';
import { letters, type Hole } from './herrengassePieces';
import { hem, rails } from './kaerntnerPieces';
import { bowHood, plainRow, stucco } from './krugerPieces';
import { sitting } from './stephansplatzFigures';
import { even, house, same, shops, type Side } from './viertelKit';
import { aedicule } from './walfischPieces';

/** Mahlerstraße after photographs: nos. 5, 11, 12 to 10 (Palais Corso), 14 and 15. */

/** sunk plate with a row of linked lozenges */
const plait = (q: Part, m: Mat, x0: number, x1: number, y0: number, y1: number): void => { const h = (y1 - y0) / 2, y = y0 + h, n = Math.max(1, Math.round((x1 - x0) / (h * 1.5))), w = (x1 - x0) / n; q.box(m, x0, x1, y0 - 0.05, y0, 0, 0.06); q.box(m, x0, x1, y1, y1 + 0.05, 0, 0.06); q.detail(0.08, () => { for (let k = 0; k < n; k++) { const x = x0 + (k + 0.5) * w; q.prism(m, [[x, y - h], [x + w / 2, y], [x, y + h], [x - w / 2, y]], 0, 0.035); q.ball(m, [x, y, 0.035], [w * 0.16, h * 0.3, 0.03], 5); } }); };

const IRON: Mat = 'iron#26282b', DARK: Mat = 'sash#3a342f', WHITE: Mat = 'sash#d9d6cd';
const meander = (q: Part, m: Mat, L: number, y: number): void => q.detail(0.1, () => { for (let v = 0.05; v < L - 0.3; v += 0.36) { q.box(m, v, v + 0.05, y, y + 0.3, 0.06, 0.1); q.box(m, v, v + 0.26, y + 0.25, y + 0.3, 0.06, 0.1); q.box(m, v + 0.21, v + 0.26, y + 0.1, y + 0.3, 0.06, 0.1); q.box(m, v + 0.26, v + 0.36, y, y + 0.05, 0.06, 0.1); } });

// ---------------------------------------------------------------- no. 5: white, flat arches with iron rails, key pattern, a bay of two storeys on scrolls over the gate

const PORC: Mat = '#cdcbc6', PORC2: Mat = '#d5d3ce', X5 = even(1.6, 25.1, 9);
export const M5 = house({
  key: 'ma05', house: 'w185905038', photos: ['commons:Mahlerstrasse 5.jpg', 'commons:Haus-Mahlerstraße 5-01.jpg'],
  top: 25.2, foot: 4.15, wall: PORC, trim: PORC2, rough: PORC, sashes: DARK, ground: { course: 0.5, len: 60, deep: 0.03, from: 0.8, to: 3.8, foot: [0.8, 0.05, '#8f9194'] },
  sides: [{
    edges: [1, 0], L: 26.7, x: X5,
    bays: [{ x: X5[0], w: 1.9, hi: 3.6, lo: 0.4, kind: 'shoes', n: 1, m: DARK }, { x: X5[1], w: 2.2, hi: 3.6, lo: 0.05, kind: 'shoes', n: 3, doors: [1], m: DARK }, { x: X5[2], w: 1.9, hi: 3.6, lo: 0.4, kind: 'shoes', n: 1, m: DARK }, { x: X5[3], w: 1.7, hi: 3.6, lo: 0.1, kind: 'home', n: 1, m: DARK }, { x: 17.9, w: 5.0, hi: 3.6, lo: 0.5, kind: 'shoes', n: 4, doors: [2], m: 'sash#2e2421', board: 'Schuhwerkstätte', bm: 'sash#241d1b', ink: '#c9a84e', bh: 0.6 }, { x: X5[7], w: 1.8, hi: 3.0, lo: 0.6, kind: 'restaurant', n: 2, m: WHITE }, { x: X5[8], w: 1.8, hi: 3.0, lo: 0.1, kind: 'restaurant', n: 2, doors: [0], m: WHITE }],
    holes: [{ x: X5[4], w: 2.2, lo: -1, hi: 4.0, as: 'door', m: 'sash#38251f', light: 'wood', ring: 0.12 }], rows: { 1: { bays: { 4: { w: 2.0, lo: 4.25, hi: 6.6 } } }, 2: { bays: { 4: null } }, 3: { bays: { 4: null } } },
    draw: (q, L) => {
      const S = PORC2, c = X5[4]; q.box(PORC, 0, L, 7.72, 8.1, 0, 0.06); meander(q, S, L, 7.75); q.detail(0.1, () => { for (let v = 0.1; v < L; v += 0.2) q.box(S, v - 0.055, v + 0.055, 8.14, 8.3, 0, 0.16); });
      for (const [i, x] of X5.entries()) { if (i !== 4) { hem(q, S, { x, w: 1.35, lo: 4.9, hi: 6.95, rise: 0.2 }, 0, 0.26, 0.09); q.box(S, x - 0.16, x + 0.16, 6.95, 7.55, 0, 0.17); mask(q, S, x, 7.3, 0.17, 0.28); rails(q, IRON, x - 0.68, x + 0.68, 4.92, 0.72, 0.08, 0.11, 0.022); plait(q, S, x - 0.72, x + 0.72, 8.75, 9.25); for (const y of [12.05, 15.85]) bowHood(q, S, x, y, 0.95, 0.3); } bowHood(q, S, x, 19.4, 0.95, 0.24); }
      for (const s of [-1, 1]) { bracket(q, S, c + s * 1.35, 5.0, 7.55, 0, 1.0, 0.5); q.arc(S, c + s * 1.35, 7.9, 0.06, 0.2, 1.0, 1.1, 0, Math.PI * 2, 12); } oriel(q, { c, half: 1.65, out: 1.05, y0: 8.35, y1: 16.5, floors: [[9.55, 11.75], [13.4, 15.4]], wall: PORC, trim: S, sash: DARK, w: 1.45, side: 0.5, ledges: true, more: (p, l) => { bowHood(p, S, l / 2, 11.85, 1.0, 0.3); bowHood(p, S, l / 2, 15.5, 1.0, 0.28); plait(p, S, l / 2 - 0.8, l / 2 + 0.8, 8.75, 9.25); for (const v of [0.22, l - 0.22]) q.detail(0.1, () => p.arc(S, v, 11.9, 0.05, 0.14, 0, 0.06, 0, Math.PI * 2, 9)); } }); q.box(PORC, c - 1.6, c + 1.6, 7.6, 8.3, 0, 1.0, true); q.box(S, c - 1.72, c + 1.72, 7.4, 7.62, 0, 1.12, true);
      // figures between the top windows carry the cornice
      for (const v of [0.35, ...X5.slice(0, 8).map((x, i) => (x + X5[i + 1]) / 2), L - 0.35]) stamp(q, 'ma05 herm', v, 0, 0, (p) => { bracket(p, S, 0, 22.8, 24.0, 0, 0.5, 0.34); p.detail(0.1, () => { p.limb(S, [0, 21.0, 0.1], [0, 22.3, 0.16], 0.09, 0.15, 7); p.ball(S, [0, 22.62, 0.2], [0.12, 0.16, 0.13], 7); for (const s of [-1, 1]) p.limb(S, [s * 0.14, 22.3, 0.16], [s * 0.2, 22.85, 0.2], 0.06, 0.05, 5); p.arc(S, 0, 20.75, 0.06, 0.2, 0, 0.1, 0, Math.PI * 2, 9); }); }); plait(q, S, 0.6, L - 0.6, 23.1, 23.7);
      letters(q, '#c9c6b8', 'MATERNA', X5[1], 3.4, 0.5, 0.05, 2.5, 0.12, true); hanging(q, c - 1.75, 4.6, 1.25, 0.85, '#2c405e', '#dfe2e6', ['Stefan Zweig', 'HEIMTEXTILIEN'], false, 0.35); hanging(q, X5[6] + 1.4, 3.7, 0.6, 0.6, 'sash#211d1b', '#c9a84e', [''], true, 0.35);
    },
  }],
  rows: plainRow([[4.15, 8.4, 4.9, 6.95], [8.4, 12.75, 9.6, 11.85], [12.75, 16.5, 13.5, 15.6], [16.5, 20.1, 17.2, 19.15], [20.1, 25.2, 20.8, 22.5]], { w: 1.3, frame: 0.12, sash: [2, 2] }, [{ face: 'bands', course: 0.5, deep: 0.03, sill: false, frame: 0 }]),
  members: [{ is: 'belt', y: [4.0, 4.2], d: 0.12 }, { is: 'cornice', y: [8.05, 8.42], d: 0.32, under: 'none' }, { is: 'belt', y: [12.62, 12.78], d: 0.1 }, { is: 'belt', y: [16.38, 16.54], d: 0.1 }, { is: 'belt', y: [19.98, 20.14], d: 0.1 }, { is: 'cornice', y: [23.8, 25.22], d: 0.75, under: 'corbels', step: 0.6 }, { is: 'awning', at: [1, 3], w: 1.95, y: 3.65, awning: { m: '#d6d5d0', d: 0.6, drop: 0.45, valance: 0.2, s: 'SCHUHE', ink: '#33312e' } }],
});

// ---------------------------------------------------------------- no. 11: white, piers in bands between two storeys of glass, portico with a closed box over it, columns and gables

const CHALK: Mat = '#cbc9c2', CHALK2: Mat = '#d3d1ca', UMBER: Mat = 'sash#4a342b', X11 = even(2.1, 27.2, 9);
const strip = (q: Part, m: Mat, x: number, y0: number, y1: number): void => stamp(q, `ma strip${m}${y0}${y1}`, x, 0, 0, (p) => { p.box(m, -0.23, 0.23, y0, y1, 0, 0.09); p.box(m, -0.3, 0.3, y1, y1 + 0.24, 0, 0.16, true); p.detail(0.08, () => { for (let y = y0 + 0.25; y < y1 - 0.1; y += 0.3) { p.ball(m, [0, y, 0.1], [0.07, 0.1, 0.05], 5); for (const u of [-1, 1]) p.ball(m, [u * 0.11, y + 0.13, 0.1], [0.07, 0.045, 0.035], 5); } }); });
export const M11 = house({
  key: 'ma11', house: 'w183923603', photos: ['commons:Mahlerstrasse 11.jpg'],
  top: 25.2, foot: 7.2, wall: CHALK, trim: CHALK2, base: CHALK, sashes: DARK, ground: { foot: [0.5, 0.05, '#a9a69c'] },
  sides: [{
    edges: [1, 0], names: [[1.9, 'Peter Tunkowitsch', 'music'], [19, 'BallCanCan', 'bar']], L: 29.3, x: X11, bays: X11.filter((_, i) => i !== 4).flatMap((x, i) => shops([x], { w: 2.1, hi: 3.7, lo: i % 3 ? 0.3 : 0.05, kind: i < 2 ? 'restaurant' : 'generic', n: 2, doors: i % 3 ? [] : [0, 1], m: UMBER })), holes: [{ x: X11[4], w: 2.0, lo: -1, hi: 5.9, as: 'way', deep: 1.8 }],
    rows: { 1: { bays: { 4: { w: 1.4 } } } },
    draw: (q, L) => {
      const S = CHALK2, c = X11[4]; for (const [i, x] of X11.entries()) if (i !== 4) { q.box('#4b3329', x - 1.05, x + 1.05, 3.7, 4.45, 0.0, 0.12); q.box('#2c2f31', x - 1.05, x + 1.05, 4.45, 6.3, 0.005, 0.02); q.pane({ x, w: 2.1, lo: 4.45, hi: 6.3 }, 0.05, UMBER, 3, 2, 0.07); }
      for (const [i, v] of [0.45, ...X11.slice(0, 8).map((x, k) => (x + X11[k + 1]) / 2), L - 0.45].entries()) { if (i === 4 || i === 5) continue; const w = i % 9 ? 0.95 : 0.85; for (let y = 0.7; y < 6.2; y += 0.52) q.box(S, v - w / 2, v + w / 2, y, y + 0.46, 0, 0.22, true); q.box(S, v - w / 2 - 0.05, v + w / 2 + 0.05, -0.6, 0.7, 0, 0.28, true); q.box(S, v - w / 2 - 0.08, v + w / 2 + 0.08, 6.25, 6.5, 0, 0.32, true); }
      q.box(S, 0, L, 6.5, 6.7, 0, 0.26, true); q.box(CHALK, 0, L, 6.7, 7.0, 0, 0.18); q.box(S, 0, L, 7.0, 7.24, 0, 0.42, true);
      for (const s of [-1, 1]) { const x = c + s * 1.65; q.box(S, x - 0.42, x + 0.42, -0.6, 1.1, 0, 1.25, true); q.column(S, x, 0.82, 1.1, 5.9, 0.28, 14); q.box(S, x - 0.42, x + 0.42, 5.9, 6.2, 0, 1.24, true); for (const u of [-1, 1]) q.arc(S, x + u * 0.28, 5.75, 0.05, 0.17, 0.95, 1.12, 0, Math.PI * 2, 10); } q.box(S, c - 2.2, c + 2.2, 6.2, 7.0, 0, 1.25, true); q.box(S, c - 2.35, c + 2.35, 7.0, 7.24, 0, 1.45, true);
      // closed box over the portico with a balcony on it
      const box: Pt2[] = [[c - 1.95, 0], [c - 1.95, 1.05], [c + 1.95, 1.05], [c + 1.95, 0]]; box.slice(1).forEach((b, i) => q.on(box[i], b, (p, l) => { const w = i === 1 ? 1.4 : 0.55; p.box(CHALK, 0, l, 7.24, 7.95, -0.3, 0); p.box(CHALK, 0, l, 10.6, 11.1, -0.3, 0); for (const s of [-1, 1]) p.box(CHALK, s < 0 ? 0 : l / 2 + w / 2, s < 0 ? l / 2 - w / 2 : l, 7.95, 10.6, -0.3, 0); p.pane({ x: l / 2, w, lo: 7.95, hi: 10.6 }, -0.12, DARK, i === 1 ? 2 : 1, 2, 0.06); if (i === 1) for (const s of [-1, 1]) strip(p, S, l / 2 + s * 1.3, 7.7, 10.6); })); q.box(S, c - 2.1, c + 2.1, 11.05, 11.45, 0, 1.25, true); balcony(q, S, c - 2.05, c + 2.05, 11.75, 1.2, 'stone');
      q.on([c + 1.6, 1.2], [c + 2.2, 2.1], (p) => { p.limb('metal#b9b6ac', [0, 12.6, 0], [0.8, 14.4, 0], 0.03, 0.02, 5); for (let k = 0; k < 5; k++) p.box(k % 2 ? '#d9dadb' : '#2f5790', 0.3 + k * 0.12, 0.42 + k * 0.12, 12.4 + k * 0.1, 13.55 + k * 0.1, -0.01, 0.01, true); });
      for (const [i, x] of X11.entries()) { if (i !== 4) for (const s of [-1, 1]) strip(q, S, x + s * 1.12, 7.7, 10.65); balcony(q, S, x - 1.15, x + 1.15, 11.75, 0.4, 'stone'); aedicule(q, S, x, 12.75, 14.95, 1.25); q.prism(S, [[x - 1.15, 15.4], [x + 1.15, 15.4], [x, 16.0]], 0, 0.42); for (const s of [-1, 1]) { bracket(q, S, x + s * 0.95, 18.3, 19.25, 0, 0.3, 0.24); q.box(S, x + s * 0.95 - 0.12, x + s * 0.95 + 0.12, 16.9, 18.3, 0, 0.08); } q.box(S, x - 1.2, x + 1.2, 19.25, 19.45, 0, 0.42, true); }
      for (const x of X11) stucco(q, S, x, 23.45, 1.5); q.box('#6d7076', X11[0] - 1.1, X11[0] + 1.1, 3.72, 4.4, 0.12, 0.2, true); hanging(q, X11[2] + 1.55, 5.3, 1.05, 0.6, '#26282a', '#dcdad4', ['', 'NeKo Sushi', ''], false, 0.35); q.arc('#d6d5d0', X11[1], 5.3, 0, 0.75, 0.1, 0.2, 0, Math.PI * 2, 20);
    },
  }],
  rows: plainRow([[7.2, 11.5, 7.95, 10.5], [11.5, 16.2, 12.75, 14.95], [16.2, 20.1, 16.95, 18.9], [20.1, 25.2, 20.8, 22.5]], { w: 1.25, frame: 0.1, sash: [2, 2] }, [{ sill: false }, { sill: false }]),
  members: [{ is: 'cornice', y: [11.1, 11.55], d: 0.45, under: 'teeth' }, { is: 'belt', y: [16.1, 16.28], d: 0.1 }, { is: 'belt', y: [20.0, 20.16], d: 0.12 }, { is: 'cornice', y: [23.9, 25.22], d: 0.85, under: 'corbels', step: 0.55 }, { is: 'awning', over: [1.7, 3.3], y: 3.75, awning: { m: '#d4d3ce', d: 1.3, drop: 0.9, valance: 0.22 } }],
});

// ---------------------------------------------------------------- no. 14 (Schwarzenbergstraße 10): grey-cream ashlar over arches, long balconies round the corner, group of figures on top

const PEARL: Mat = '#cbc4b7', PEARL2: Mat = '#d3cdc1', X14 = even(1.55, 17.5, 7), BACK: Mat = 'metal#2b2a2a';
const arch14 = { w: 1.75, hi: 4.0, lo: 0.4, arch: true, kind: 'home' as const, n: 1, m: BACK };
const blocks = (q: Part, m: Mat, x: number, w: number, spring: number): void => q.detail(0.16, () => { for (let k = 0; k <= 10; k++) { const a = (k * Math.PI) / 10, b = a + 0.24, r0 = w / 2 + 0.02, r1 = w / 2 + (k % 2 ? 0.34 : 0.44); q.prism(m, [[x + Math.cos(a - 0.12) * r0, spring + Math.sin(a - 0.12) * r0], [x + Math.cos(a - 0.12) * r1, spring + Math.sin(a - 0.12) * r1], [x + Math.cos(b - 0.12) * r1, spring + Math.sin(b - 0.12) * r1], [x + Math.cos(b - 0.12) * r0, spring + Math.sin(b - 0.12) * r0]], 0, 0.1); } });
const low14 = (q: Part, L: number, xs: number[], name = true): void => { for (const x of xs) { blocks(q, PEARL2, x, 1.75, 3.12); for (let y = 0.8; y < 3.0; y += 0.5) for (const s of [-1, 1]) q.box(PEARL2, x + s * 1.06 - 0.16, x + s * 1.06 + 0.16, y, y + 0.42, 0, 0.08); if (name) letters(q, '#dcd9d0', 'Lederleitner', x, 3.2, 0.2, 0, 1.3, 0.01, false); } q.detail(0.12, () => { for (let v = 0.5; v < L - 0.2; v += 0.95) q.arc(PEARL2, v, 22.95, 0.34, 0.42, 0, 0.09, Math.PI, Math.PI * 2, 7); }); for (const x of xs) { stucco(q, PEARL2, x, 9.75, 0.9); q.box(PEARL2, x - 0.8, x + 0.8, 5.65, 6.1, 0, 0.07); } };
const pennon = (q: Part, x: number): void => q.on([x, 0], [x, 1], (p) => { p.limb('metal#8d8e8e', [0, 8.9, 0], [0.95, 8.9, 0], 0.02, 0.02, 5); p.box('#77777a', 0.35, 0.95, 5.2, 8.88, -0.01, 0.01, true); });
export const M14 = house({
  key: 'ma14', house: 'w180373543', photos: ['commons:Haus-Mahlerstraße 14-01.jpg', 'commons:Wien Mahlerstraße 14.JPG'],
  top: 26.1, foot: 5.5, wall: PEARL, trim: PEARL2, base: PEARL, sashes: DARK, ground: { foot: [0.7, 0.1, '#aaa396'] },
  sides: [
    { edges: [6], L: 9.1, x: [1.6, 4.5, 7.4], bays: shops([1.6, 4.5, 7.4], arch14), draw: (q, L) => { low14(q, L, [1.6, 4.5, 7.4]); for (const x of [3.05, 5.95]) pennon(q, x); balcony(q, PEARL2, 3.2, L + 0.3, 5.6, 0.85, 'stone'); balcony(q, PEARL2, 6.2, L + 0.3, 10.15, 0.85, 'stone'); for (const v of [3.6, 6.0, 8.4]) bracket(q, PEARL2, v, 4.6, 5.32, 0, 0.75, 0.28); for (const v of [6.6, 8.6]) bracket(q, PEARL2, v, 9.1, 9.87, 0, 0.75, 0.28); } },
    { edges: [5], L: 2.7, x: [1.35], bays: shops([1.35], { ...arch14, w: 1.9, lo: 0.05, n: 2, doors: [0, 1] }), draw: (q, L) => { low14(q, L, [1.35]); balcony(q, PEARL2, -0.35, L + 0.35, 5.6, 0.95, 'stone'); balcony(q, PEARL2, -0.35, L + 0.35, 10.15, 0.95, 'stone'); for (const v of [0.4, L - 0.4]) { bracket(q, PEARL2, v, 4.6, 5.32, 0, 0.85, 0.28); bracket(q, PEARL2, v, 9.1, 9.87, 0, 0.85, 0.28); } q.box(PEARL2, -0.2, L + 0.2, 25.9, 27.0, -1.0, 0.55, true); q.box(PEARL2, -0.3, L + 0.3, 26.95, 27.2, -1.1, 0.65, true); for (const s of [-1, 1]) sitting(q, s > 0 ? 'hygieia' : 'madonna', '#c9c6bf', L / 2 + s * 0.75, 27.2, -0.2, 2.1, s * 0.5, s > 0); q.arc('#c9c6bf', L / 2, 28.1, 0, 0.62, -0.15, 0.1, 0, Math.PI * 2, 18); q.ball('#c9c6bf', [L / 2, 28.9, -0.05], [0.3, 0.26, 0.2], 8); } },
    { edges: [4], L: 1.8, x: [] },
    { edges: [3, 2, 1, 0], L: 18.9, x: X14, bays: shops(X14.slice(0, 6), arch14), holes: [{ x: X14[6], w: 1.8, lo: -1, hi: 4.2, arch: true, as: 'door', m: 'sash#33241d', light: 'wood', ring: 0.2 }], draw: (q, L) => { low14(q, L, X14.slice(0, 6)); balcony(q, PEARL2, -0.3, 5.4, 5.6, 0.85, 'stone'); balcony(q, PEARL2, -0.3, 2.9, 10.15, 0.85, 'stone'); for (const v of [0.5, 2.8, 5.0]) bracket(q, PEARL2, v, 4.6, 5.32, 0, 0.75, 0.28); for (const v of [0.5, 2.5]) bracket(q, PEARL2, v, 9.1, 9.87, 0, 0.75, 0.28); for (const i of [3, 4, 5]) pennon(q, X14[i] - 1.33); } },
  ],
  rows: plainRow([[5.5, 10.1, 6.15, 8.7], [10.1, 14.7, 10.9, 13.1], [14.7, 18.8, 15.5, 17.6], [18.8, 26.1, 19.7, 21.7]], { w: 1.2, frame: 0.16, sash: [2, 2], face: 'joints', course: 0.46 }, [{ sill: false }, { head: 'gable', frieze: 0.24, rise: 0.36, out: 0.32 }, { head: 'slab', frieze: 0.3, out: 0.28 }, {}]),
  members: [{ is: 'belt', y: [5.1, 5.55], d: 0.16 }, { is: 'belt', y: [9.95, 10.2], d: 0.16 }, { is: 'belt', y: [14.55, 14.75], d: 0.1 }, { is: 'belt', y: [18.6, 18.85], d: 0.12 }, { is: 'cornice', y: [23.7, 26.12], d: 0.95, under: 'corbels', step: 0.62 }],
});

// ---------------------------------------------------------------- no. 15 (Schwarzenbergstraße 8): ochre plaster between grey stone, narrow corner with two balconies, portico

const OCHRE: Mat = '#bfb197', GREYST: Mat = '#aea89b', GREY2: Mat = '#b5afa3', P15 = [3.2, 8.2];
const X15 = (L: number): { pairs: number[]; ones: number[] } => ({ pairs: [...P15, L - P15[1], L - P15[0]], ones: even(12.3, L - 12.3, 5) });
const long15 = (edge: number, L: number, gate: boolean): Side => {
  const { pairs, ones } = X15(L), xs = [...pairs, ...ones].sort((a, b) => a - b), all = [...pairs.flatMap((c) => [c - 0.72, c + 0.72]), ...ones].sort((a, b) => a - b), c = L / 2, S = GREYST;
  return {
    edges: [edge], L, x: all, holes: [...same<Hole>(all.filter((x) => !gate || Math.abs(x - c) > 1), { w: 1.15, lo: 2.0, hi: 4.0, as: 'sash', m: WHITE, ring: 0.1 }), ...(gate ? [{ x: c, w: 2.3, lo: -1, hi: 4.6, arch: true, as: 'way', deep: 2.6 } as Hole] : [])],
    draw: (q) => {
      for (const x of all) if (!gate || Math.abs(x - c) > 1) q.box('#5d5a52', x - 0.55, x + 0.55, 0.35, 1.15, 0.09, 0.12);
      for (const p of pairs) { q.prism(S, [[p - 1.75, 10.05], [p + 1.75, 10.05], [p, 10.75]], 0, 0.42); q.box(S, p - 1.7, p + 1.7, 9.55, 10.05, 0, 0.32, true); bowHood(q, S, p, 14.2, 1.7, 0.42); q.box(S, p - 1.6, p + 1.6, 18.55, 18.95, 0, 0.3, true); for (const y of [6.7, 11.7, 16.0, 20.1]) { q.box(S, p - 0.13, p + 0.13, y - 0.1, y + 2.5, 0, 0.16); for (const s of [-1, 1]) q.box(S, p + s * 1.42 - 0.13, p + s * 1.42 + 0.13, y - 0.1, y + 2.5, 0, 0.14); } balcony(q, S, p - 1.5, p + 1.5, 5.95, 0.3, 'stone'); }
      for (const p of ones) { q.prism(S, [[p - 1.05, 9.65], [p + 1.05, 9.65], [p, 10.2]], 0, 0.36); q.box(S, p - 1.0, p + 1.0, 9.35, 9.65, 0, 0.26, true); bowHood(q, S, p, 14.2, 1.0, 0.34); q.box(S, p - 0.95, p + 0.95, 18.55, 18.85, 0, 0.26, true); balcony(q, S, p - 0.85, p + 0.85, 5.95, 0.3, 'stone'); }
      for (const v of [0.3, 10.3, L - 10.3, L - 0.3]) for (let y = 5.95, k = 0; y < 19.3; y += 0.42, k++) q.box(S, v - (k % 2 ? 0.24 : 0.4), v + (k % 2 ? 0.24 : 0.4), y, y + 0.38, 0, 0.1);
      q.box(S, 0, L, 19.35, 19.8, 0, 0.12); q.detail(0.12, () => { for (let v = 0.35; v < L; v += 0.52) q.arc(GREY2, v, 19.58, 0.06, 0.16, 0.12, 0.16, 0, Math.PI * 2, 9); }); q.box(S, 0, L, 23.35, 24.15, 0, 0.1); q.detail(0.12, () => { for (let v = 0.5; v < L; v += 1.0) { q.arc(GREY2, v, 23.75, 0.12, 0.26, 0.1, 0.16, 0, Math.PI * 2, 11); q.ball(GREY2, [v + 0.5, 23.75, 0.1], [0.12, 0.2, 0.06], 6); } }); for (const x of xs.slice(1).map((v, i) => (v + xs[i]) / 2)) q.box(GREY2, x - 0.75, x + 0.75, 20.2, 22.4, 0, 0.04);
      if (gate) { for (const s of [-1, 1]) for (const u of [1.75, 2.45]) { const x = c + s * u; q.box(S, x - 0.32, x + 0.32, -0.6, 0.9, 0, 1.4, true); q.column(S, x, 1.0, 0.9, 4.7, 0.24, 12); } q.box(S, c - 2.9, c + 2.9, 4.7, 5.3, 0, 1.4, true); balcony(q, S, c - 2.9, c + 2.9, 5.85, 1.45, 'stone'); hem(q, S, { x: c, w: 2.3, lo: 0, hi: 4.6, rise: 1.15 }, 0, 0.26, 0.12); }
    },
  };
};
export const M15 = house({
  key: 'ma15', shopNames: { 0: [[9.5, 'BEL ETAGE', 'home']] }, house: 'w183923602', photos: ['commons:Schwarzenbergstr8.jpg', 'commons:Schwarzenbergstraße 8.jpg'],
  top: 27.4, foot: 5.6, wall: OCHRE, trim: GREYST, base: GREY2, rough: GREY2, sashes: WHITE, ground: { course: 0.46, len: 1.1, deep: 0.09, from: 1.3, to: 5.0, foot: [1.3, 0.12, '#a19c90'] },
  sides: [
    long15(2, 36.0, false),
    { edges: [1], L: 5.2, x: [2.6], bays: shops([2.6], { w: 2.3, hi: 4.4, lo: 0.4, arch: true, kind: 'restaurant', n: 1, m: DARK }), draw: (q, L) => { const S = GREYST, c = 2.6; blocks(q, S, c, 2.3, 3.25); q.box('#b03a2e', c - 1.05, c + 1.05, 2.4, 3.3, -0.02, 0.03); letters(q, '#e0b13c', 'IN-DISH', c, 2.85, 0.5, 0.04, 1.4, 0.02, false); balcony(q, S, 0.2, L - 0.2, 5.95, 1.2, 'stone'); for (const v of [0.6, 1.9, 3.3, 4.6]) bracket(q, S, v, 4.6, 5.66, 0, 1.05, 0.32); balcony(q, S, 1.2, 4.0, 11.35, 0.9, 'stone'); for (const v of [1.5, 3.7]) bracket(q, S, v, 10.2, 11.05, 0, 0.8, 0.3); bowHood(q, S, c, 14.2, 1.1, 0.36); q.box(S, c - 1.0, c + 1.0, 18.55, 18.9, 0, 0.28, true); for (const v of [0.35, L - 0.35]) for (let y = 5.95, k = 0; y < 19.3; y += 0.42, k++) q.box(S, v - (k % 2 ? 0.3 : 0.45), v + (k % 2 ? 0.3 : 0.45), y, y + 0.38, 0, 0.1); q.box(S, 0, L, 19.35, 19.8, 0, 0.12); q.box(S, 0, L, 23.35, 24.15, 0, 0.1); } },
    long15(0, 37.0, true),
  ],
  rows: plainRow([[5.6, 11.0, 6.65, 9.2], [11.0, 15.4, 11.7, 13.9], [15.4, 19.4, 16.1, 18.2], [19.4, 27.4, 20.3, 22.3]], { w: 1.15, frame: 0.12, sash: [2, 2], face: 'joints', course: 0.42 }, [{ sill: false }]),
  members: [{ is: 'cornice', y: [5.15, 5.7], d: 0.35, under: 'none' }, { is: 'cornice', y: [24.4, 27.42], d: 1.05, under: 'corbels', step: 0.75 }],
});

// ---------------------------------------------------------------- nos. 10 and 12, Palais Corso: yellow at Akademiestraße, pink towards Schwarzenbergstraße, all ornament of burnt clay

const SAND: Mat = '#c6bda8', SAND2: Mat = '#cdc5b2', MAIZE: Mat = '#c3b48f', SALMON: Mat = '#c4ae9c', TERRA: Mat = '#a2604e', TERRA2: Mat = '#ab6c5a';
/** balusters of burnt clay between posts, before a window */
const redRail = (q: Part, x: number, y: number, w: number, d = 0.22): void => { q.box(SAND2, x - w / 2, x + w / 2, y - 0.14, y, 0, d + 0.08, true); q.box(SAND2, x - w / 2, x + w / 2, y + 0.62, y + 0.76, 0, d + 0.06, true); for (const s of [-1, 1]) q.box(SAND2, x + s * (w / 2 - 0.12) - 0.12, x + s * (w / 2 - 0.12) + 0.12, y, y + 0.64, 0, d + 0.04); q.detail(0.1, () => { const n = Math.floor((w - 0.5) / 0.2); for (let k = 0; k < n; k++) q.lathe(TERRA2, [[0.04, y], [0.075, y + 0.2], [0.035, y + 0.42], [0.055, y + 0.62]], x - w / 2 + 0.25 + ((k + 0.5) * (w - 0.5)) / n, d - 0.06, 6); }); };
const redStrip = (q: Part, x: number, y0: number, y1: number): void => stamp(q, `corso strip${y0}`, x, 0, 0, (p) => { p.box(SAND2, -0.17, 0.17, y0, y1, 0, 0.1); p.box(TERRA, -0.1, 0.1, y0 + 0.12, y1 - 0.12, 0.1, 0.12); p.box(SAND2, -0.22, 0.22, y1, y1 + 0.16, 0, 0.18, true); });
const redCap = (q: Part, x: number, y: number): void => stamp(q, 'corso cap', x, y, 0, (p) => { p.box(TERRA, -0.17, 0.17, 0, 0.18, 0, 0.16, true); p.detail(0.1, () => { for (const s of [-1, 1]) p.arc(TERRA2, s * 0.15, 0.06, 0.03, 0.1, 0.1, 0.2, 0, Math.PI * 2, 8); }); });
const redCornice = (q: Part, L: number, y: number, z = 0): void => { q.box(TERRA, 0, L, y - 1.05, y - 0.75, z, z + 0.1); q.detail(0.12, () => { for (let v = 0.35; v < L; v += 0.7) bracket(q, TERRA2, v, y - 0.95, y - 0.35, z, 0.7, 0.24); }); };
const band = (q: Part, L: number, y: number): void => { q.box(TERRA, 0, L, y, y + 0.32, 0, 0.07); q.detail(0.1, () => { for (let v = 0.2; v < L; v += 0.4) q.box(SAND2, v - 0.05, v + 0.05, y + 0.06, y + 0.26, 0.07, 0.1); }); };
/** storey of half circle windows over a part that stands higher, with balusters on top */
const attic = (q: Part, a: number, b: number, y: number, h: number, n: number, m: Mat, red: boolean): void => { q.box(m, a, b, y, y + h, -0.5, 0.02, true); q.box(SAND2, a - 0.1, b + 0.1, y + h - 0.95, y + h - 0.65, -0.5, 0.45, true); const w = (b - a) / n; for (let i = 0; i < n; i++) { const x = a + (i + 0.5) * w; q.pane({ x, w: 0.95, lo: y + 0.7, hi: y + h - 1.45, arch: red }, 0.05, WHITE, 2, 2, 0.06); hem(q, red ? TERRA2 : SAND2, { x, w: 0.95, lo: y + 0.7, hi: y + h - 1.45, rise: red ? 0.47 : 0 }, 0.02, 0.14, 0.08); if (i) q.box(SAND2, a + i * w - 0.18, a + i * w + 0.18, y + 0.4, y + h - 0.95, 0.02, 0.12); } q.box(SAND2, a, b, y + h - 0.12, y + h, -0.3, 0.1, true); q.detail(0.1, () => { for (let v = a + 0.2; v < b; v += 0.24) q.lathe(red ? TERRA2 : SAND2, [[0.05, y + h - 0.65], [0.085, y + h - 0.45], [0.045, y + h - 0.12]], v, -0.02, 6); }); };
const pink = (edges: number[], L: number, xs: number[], o: { attic?: number; big?: number[]; portal?: number; garage?: boolean; doors?: number[] } = {}): Side => ({
  edges, L, x: xs, ground: { course: 0, foot: [0.5, 0.06, '#a89f8c'] }, holes: [...(o.garage ? [{ x: L / 2, w: L - 1.8, lo: -1, hi: 2.75, as: 'way', deep: 4 } as Hole] : same<Hole>(xs.filter((x) => x !== o.portal), { w: 1.5, lo: 0.7, hi: 2.7, as: 'sash', m: 'sash#4d463d', cols: 2, rows: 2, ring: 0.1 })), ...(o.portal ? [{ x: o.portal, w: 2.1, lo: -1, hi: 3.3, as: 'way', deep: 2 } as Hole] : [])],
  draw: (q) => {
    band(q, L, 7.45); redCornice(q, L, 25.7); q.box(TERRA, 0, L, 11.85, 12.05, 0, 0.12); for (const x of xs) { const big = o.big?.includes(x), w = big ? 2.0 : 1.2, f = w / 2 + 0.32; for (const s of [-1, 1]) { redStrip(q, x + s * f, 8.75, 11.3); q.box(SAND2, x + s * f - 0.14, x + s * f + 0.14, 13.0, 15.35, 0, 0.11); redCap(q, x + s * f, 15.35); bracket(q, TERRA2, x + s * f, 18.6, 19.3, 0, 0.3, 0.2); q.box(SAND2, x + s * f - 0.12, x + s * f + 0.12, 17.2, 18.6, 0, 0.08); } q.box(SAND2, x - f - 0.3, x + f + 0.3, 15.55, 15.8, 0, 0.36, true); q.box(SAND2, x - f - 0.3, x + f + 0.3, 19.3, 19.5, 0, 0.36, true); q.prism(SAND2, [[x - f - 0.3, 19.5], [x + f + 0.3, 19.5], [x, 20.05]], 0, 0.34);
      if (big) { for (const y of [8.2, 12.35, 16.7]) { for (const s of [-1, 1]) bracket(q, TERRA2, x + s * 1.2, y - 1.0, y - 0.28, 0, 0.75, 0.3); q.box(SAND2, x - 1.7, x + 1.7, y - 0.28, y - 0.1, 0, 0.95, true); redRail(q, x, y, 3.3, 0.85); } } else for (const y of [8.2, 12.35, 16.7]) redRail(q, x, y, 1.75); }
    if (o.attic) { const z = o.portal ? 0.34 : 0.03, n = o.attic; q.on([0, z], [L, z], (t) => attic(t, 0.02, L - 0.02, 25.7, 3.95, n, SAND, true)); for (const v of [0.3, L - 0.3]) for (let y = 12.2, k = 0; y < 24.4; y += 0.45, k++) q.box(SAND2, v - (k % 2 ? 0.22 : 0.38), v + (k % 2 ? 0.22 : 0.38), y, y + 0.4, 0, 0.1); }
    if (o.garage) { q.box('sash#2a4a86', 0.6, L - 0.6, 2.75, 3.35, 0.02, 0.2, true); letters(q, '#dde1e6', 'GARAGE PALAIS CORSO', L / 2 + 0.3, 3.05, 0.3, 0.21, L - 2.2, 0.01, false); } if (o.portal) { for (const s of [-1, 1]) { q.column(SAND2, o.portal + s * 1.5, 0.45, 0.3, 3.3, 0.22, 11); q.box(SAND2, o.portal + s * 1.5 - 0.3, o.portal + s * 1.5 + 0.3, -0.6, 0.3, 0, 0.8, true); } q.box(SAND2, o.portal - 2.0, o.portal + 2.0, 3.3, 3.7, 0, 0.8, true); }
  },
});
const X7 = [1.8, 5.0, 8.2, 11.4, 14.6, 18.9, 22.0, 25.1, 28.2, 31.3, 34.4, 37.5, 40.9, 44.0, 47.1, 50.2, 53.5], XA = [2.6, ...even(6.2, 46.3, 13)], corso = { w: 1.7, hi: 4.4, lo: 0.4, arch: true, kind: 'fashion' as const, n: 1, m: 'metal#262627' as Mat };
const yellow = (edges: number[], L: number, xs: number[], open: number[], mid?: [number, number]): Side => ({
  edges, L, x: xs, ground: { top: 5.3, course: 0.58, len: 1.35, deep: 0.07, from: 0.8, to: 4.9, foot: [0.8, 0.1, '#a89f8c'] }, bays: shops(xs.filter((_, i) => open.includes(i)), corso), holes: [],
  draw: (q) => { for (const i of open) blocks(q, SAND2, xs[i], 1.7, 3.55); band(q, L, 9.45); redCornice(q, L, 25.7); q.box(TERRA, 0, L, 19.4, 19.6, 0, 0.1); q.detail(0.1, () => { for (const x of xs) for (const s of [-1, 1]) for (const y of [13.6, 18.3]) q.box(SAND2, x + s * 0.85 - 0.1, x + s * 0.85 + 0.1, y, y + 0.35, 0, 0.18); }); if (mid) { attic(q, mid[0], mid[1], 25.7, 2.7, 9, SAND, false); for (const v of mid) for (let y = 9.7, k = 0; y < 24.4; y += 0.45, k++) q.box(SAND2, v - (k % 2 ? 0.26 : 0.42), v + (k % 2 ? 0.26 : 0.42), y, y + 0.4, 0, 0.1); } },
});
const P = [0, 1, 2, 3, 4, 5, 6, 7, 8], Y = [9, 10];
const yellowRows = plainRow([[5.3, 9.9, 6.2, 8.5], [9.9, 14.9, 11.0, 13.4], [14.9, 19.5, 15.9, 18.1], [19.5, 25.7, 20.7, 22.9]], { w: 1.2, frame: 0.12, sash: [2, 3], lines: Y }, [{ wall: SAND, face: 'rough', course: 0.58, len: 1.35, deep: 0.07 }, { wall: MAIZE, face: 'joints', course: 0.42, head: 'gable', frieze: 0.24, rise: 0.36, out: 0.3 }, { wall: MAIZE, face: 'joints', course: 0.42, head: 'slab', frieze: 0.2, out: 0.28 }, { wall: MAIZE, face: 'joints', course: 0.42, head: 'slab', frieze: 0.1, out: 0.2 }]);
const pinkRows: FrontRow[] = plainRow([[3.4, 8.0, 4.4, 6.7], [8.0, 12.2, 8.95, 11.2], [12.2, 16.6, 13.05, 15.2], [16.6, 20.7, 17.3, 19.1], [20.7, 25.7, 21.5, 23.3]], { w: 1.2, frame: 0.1, sash: [2, 3], lines: P, sill: false }, [{ wall: SAND, face: 'rough', course: 0.58, len: 1.35, deep: 0.07, sill: true }, { wall: SALMON, face: 'joints', course: 0.4 }, { wall: SALMON, face: 'joints', course: 0.4 }, { wall: SALMON, face: 'joints', course: 0.4 }, { wall: SALMON, face: 'joints', course: 0.4, sill: true, head: 'slab', frieze: 0.1, out: 0.18 }]);
const jog = (edge: number, L: number): Side => ({ edges: [edge], L, x: [] });
export const MC = house({
  key: 'maco', shopNames: { 1: [[15.5, 'Salims', 'bar']], 5: [[2.6, 'La Costo', 'men'], [12.1, 'Vienna Fabrics & Design', 'fashion2']], 7: [[3.2, 'J&', 'bags']], 9: [[2.9, 'BIPA', 'beauty'], [11.9, 'Boutique Fur Gallery', 'luxury'], [21.1, 'BELLA DONNA', 'fashion'], [30.5, 'ALEXANDRE SHOP', 'bags'], [39.1, 'BILLA Marktküche', 'restaurant']], 10: [[30.9, 'Lifestyle', 'jewelry'], [43.7, 'UNKAI', 'restaurant']] }, house: 'r151161', photos: ['commons:Mahlerstrasse 10.jpg', 'commons:Mahlerstrasse 11 2.jpg', 'commons:Haus-Mahlerstraße 14-01.jpg', 'commons:Wien 01 Mahlerstraße a.jpg'],
  top: 25.75, drop: [0.6, 3.3], foot: 3.4, wall: SALMON, trim: SAND2, base: SAND, rough: SAND, sashes: WHITE,
  sides: [
    { ...pink([19, 18], 6.7, [3.35], { attic: 3, big: [3.35], garage: true }), rows: { 1: { w: 1.9 }, 2: { w: 1.9 }, 3: { w: 1.9 }, 4: { w: 1.9 }, 5: { w: 1.9 } } }, pink([17], 19.1, even(1.5, 17.6, 7)), jog(16, 0.7), pink([15, 14, 13], 18.2, even(1.8, 16.4, 5), { attic: 7, big: [1.8, 9.1, 16.4], portal: 9.1 }), jog(12, 0.8), pink([11], 18.0, even(1.4, 16.6, 6)), jog(10, 0.4), pink([9], 7.6, [2.1, 5.5], { attic: 3 }), jog(8, 0.5),
    yellow([7], 55.5, X7, [0, 1, 2, 3, 5, 6, 7, 8, 9, 10, 12, 13, 14, 15, 16], [16.8, 39.3]), yellow([6, 5, 4, 3, 2], 48.9, XA, [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]),
  ],
  rows: [...pinkRows, ...yellowRows],
  members: [{ is: 'cornice', line: P, y: [7.8, 8.1], d: 0.34, under: 'none' }, { is: 'belt', line: P, y: [12.05, 12.25], d: 0.16 }, { is: 'belt', line: P, y: [20.55, 20.75], d: 0.1 }, { is: 'belt', line: Y, y: [5.15, 5.4], d: 0.16 }, { is: 'cornice', line: Y, y: [9.7, 10.02], d: 0.38, under: 'none' }, { is: 'cornice', y: [25.0, 25.77], d: 0.95, under: 'none' }],
});

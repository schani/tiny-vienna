import type { Mat, Part } from '../../heroes/iconicKit';
import { rosette } from '../../heroes/ringOrnament';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { letters, type Hole } from './herrengassePieces';
import { plainRow } from './krugerPieces';
import { maiden, sprig, veil } from './opernPieces';
import { blocks, col, corbels, field, pil, railing, shell, steps, swagged } from './ringPieces';
import { bosses, hoodOn, jamb, relief, sillOn, slim, tendrils } from './schillerPieces';
import { even, house } from './viertelKit';

/** Operngasse 16 at the corner of Nibelungengasse: maidens over columns at the corner, a gate behind four fluted columns, the old hospital pharmacy. After photographs of Commons and KartaView, see photos.md. */

const W: Mat = '#d2c6ad', S: Mat = '#d6cbb5', Q: Mat = '#d0c4ab', PLI: Mat = '#c6baa3', FR: Mat = 'sash#d3d6d5', WD: Mat = 'sash#5b3827', OAK: Mat = 'sash#46291d', SKY: Mat = '#b9cdd3';
/** pilaster with a strip of tendrils on a post of its own */
const strip = (q: Part, x: number, w = 0.32): void => { q.box(S, x - w / 2 - 0.07, x + w / 2 + 0.07, 6.0, 6.55, 0, 0.26, true); q.box(S, x - w / 2, x + w / 2, 6.55, 9.02, 0, 0.12); q.box(S, x - w / 2 - 0.05, x + w / 2 + 0.05, 9.02, 9.16, 0, 0.18, true); relief(q, S, x, w * 0.8, 6.7, 8.95, 0.1); };
const first = (q: Part, x: number): void => { for (const s of [-1, 1]) strip(q, x + s * 0.86); jamb(q, S, x, 0.56, 6.55, 8.95, 0.12, 0.06); q.balustrade(S, x - 0.62, x + 0.62, 6.02, 0.5, 0.12, 0.25, 0.18); };
const main = (q: Part, xs: number[]): void => {
  for (const [i, x] of xs.entries()) {
    first(q, x);
    // second floor: small pilasters with leaves, a frieze of flowers and a ledge
    for (const s of [-1, 1]) { slim(q, S, x + s * 0.72, 0.22, 10.72, 13.4, 0.1); q.box(S, x + s * 0.72 - 0.16, x + s * 0.72 + 0.16, 10.12, 10.72, 0, 0.16, true); } jamb(q, S, x, 0.55, 10.8, 13.22, 0.06, 0.05); q.box(S, x - 0.9, x + 0.9, 13.4, 13.55, 0, 0.15, true); q.box(S, x - 0.84, x + 0.84, 13.55, 14.02, 0, 0.08); q.detail(0.1, () => { for (let k = -3; k <= 3; k++) rosette(q, S, x + k * 0.22, 13.79, 0.08, 0.07); }); q.box(S, x - 1.0, x + 1.0, 14.02, 14.2, 0, 0.3, true);
    // third: gables on long scrolls; fourth: plain pilasters
    jamb(q, S, x, 0.55, 15.1, 17.38, 0.18, 0.09); hoodOn(q, S, W, x, 17.86, 1.12, 'g', { out: 0.5, rise: 0.5, drop: 1.15, w: 0.17 }); sillOn(q, S, x, 0.92, 15.06, 0.24);
    for (const s of [-1, 1]) { q.box(S, x + s * 0.76 - 0.13, x + s * 0.76 + 0.13, 19.15, 21.5, 0, 0.09); q.box(S, x + s * 0.76 - 0.17, x + s * 0.76 + 0.17, 21.5, 21.62, 0, 0.14, true); } jamb(q, S, x, 0.54, 19.4, 21.42, 0.06, 0.05); if (i) field(q, S, (xs[i - 1] + x) / 2 - 0.3, (xs[i - 1] + x) / 2 + 0.3, 19.3, 21.45, 0.04, 0.07);
  }
};
/** corner part: two columns, on them two maidens, a bow over all; blocks at its edges */
const tower = (q: Part, a: number, b: number, x: number, o: { left?: number; right?: number } = {}): void => {
  first(q, x); for (const e of [a + 0.42, x - 1.42, x + 1.42, b - 0.42]) strip(q, e, 0.36);
  for (const s of [-1, 1]) {
    const c = x + s * 0.86; bracket(q, S, c, 9.35, 10.02, 0, 0.72, 0.46); q.detail(0.1, () => sprig(q, S, c, 9.5, 0.4, 0.3, 0.5)); q.box(S, c - 0.31, c + 0.31, 10.12, 10.95, 0, 0.8, true); col(q, S, c, 0.46, 10.95, 13.75, 0.18, { leafy: true, flutes: true }); q.box(S, c - 0.2, c + 0.2, 10.95, 13.75, 0, 0.08);
    q.box(S, c - 0.29, c + 0.29, 13.75, 14.35, 0, 0.74, true); q.box(S, c - 0.38, c + 0.38, 14.35, 14.55, 0, 0.88, true); q.box(S, c - 0.29, c + 0.29, 14.55, 15.35, 0, 0.74, true); q.box(S, c - 0.34, c + 0.34, 15.35, 15.45, 0, 0.8, true); maiden(q, '#cabfaa', c, 15.45, 0.42, 2.45, s as 1 | -1); q.box(S, c - 0.24, c + 0.24, 17.9, 18.12, 0, 0.7, true); q.box(S, c - 0.29, c + 0.29, 18.12, 18.42, 0, 0.78, true); q.box(S, c - 0.17, c + 0.17, 15.45, 18.1, 0, 0.1);
  }
  q.box(S, x - 1.3, x + 1.3, 10.0, 10.12, 0, 0.92, true); q.box(S, x - 0.55, x + 0.55, 10.12, 10.2, 0, 0.8); q.balustrade(S, x - 0.54, x + 0.54, 10.2, 0.72, 0.6, 0.21, 0.18); q.box(S, x - 0.57, x + 0.57, 13.75, 14.35, 0, 0.45); blocks(q, S, x - 0.5, x + 0.5, 14.2, 14.33, 0.5, 0.17); q.box(S, x - 0.57, x + 0.57, 14.35, 14.55, 0, 0.6, true); q.balustrade(S, x - 0.54, x + 0.54, 14.62, 0.7, 0.55, 0.21, 0.18); jamb(q, S, x, 0.55, 10.95, 13.25, 0.12, 0.06); jamb(q, S, x, 0.55, 15.4, 17.5, 0.12, 0.06); q.box(S, x - 0.57, x + 0.57, 17.9, 18.4, 0, 0.2);
  shell(q, S, x, 18.42, 1.34, 0.5, 0.86, 0.2); q.box(S, x - 1.3, x - 0.55, 18.42, 18.56, 0, 0.84, true); q.box(S, x + 0.55, x + 1.3, 18.42, 18.56, 0, 0.84, true);
  // cartouches beside the upper window
  jamb(q, S, x, 0.54, 19.4, 21.42, 0.12, 0.07); for (const s of [-1, 1]) { const c = x + s * 1.5; field(q, S, c - 0.55, c + 0.55, 19.4, 21.5, 0.05, 0.08); q.detail(0.1, () => { q.ball(S, [c, 20.45, 0.06], [0.24, 0.36, 0.1], 7); q.arc(S, c, 20.45, 0.3, 0.38, 0, 0.09, 0, Math.PI * 2, 10); }); sprig(q, S, c, 21.0, 0.85, 0.4, 0.02); sprig(q, S, c, 19.85, 0.85, 0.4, 0.02); }
  if (o.left) bosses(q, S, a, 10.7, 18.72, 1, o.left); if (o.right) bosses(q, S, b, 10.7, 18.72, -1, o.right);
};
const head = (q: Part, L: number): void => { tendrils(q, S, 0.1, L - 0.1, 22.13, 0.66); blocks(q, S, 0, L, 22.52, 22.64, 0.12, 0.3); corbels(q, S, 0, L, 22.72, 23.35, 0.85, 0.86, 0.32); q.box(S, 0, L, 23.58, 23.98, 0, 1.0); blocks(q, S, 0, L, 5.42, 5.52, 0.16, 0.24); blocks(q, S, 0, L, 9.56, 9.68, 0.2, 0.34); };
const V: Array<[number, number, number]> = [[6.6, 8.95, 1.12], [10.8, 13.2, 1.1], [15.1, 17.38, 1.1], [19.4, 21.42, 1.08]];
/** scroll with a string of fruit in the crown of an arch */
const crown = (q: Part, x: number, y: number): void => { bracket(q, S, x, y - 0.16, y + 0.46, 0, 0.3, 0.32); q.detail(0.1, () => q.ball(S, [x, y - 0.08, 0.2], [0.14, 0.08, 0.08], 5)); };
const arch = (x: number, o: Partial<Hole> = {}): Hole => ({ x, w: 1.26, lo: 0.95, hi: 4.2, arch: true, as: 'sash', m: 'sash#c9c4b6', ring: 0.13, out: 0.06, cols: 2, rows: 3, wedge: 0.44, ...o });
const apo = (x: number, o: Partial<Hole> = {}): Hole => arch(x, { as: 'shop', kind: 'pharmacy', m: WD, lo: 0.95, w: 1.32, ...o });
const poster = (q: Part, a: number, b: number, big: boolean): void => { const c = (a + b) / 2, w = b - a, INK: Mat = '#2a2c2e', G: Mat = '#9a7a35'; q.box('#e2e2dc', a, b, 1.5, 3.75, 0.02, 0.14, true); q.box(SKY, a + 0.04, b - 0.04, 1.54, 3.71, 0.14, 0.146); if (big) { letters(q, INK, 'APOTHEKE', c, 2.7, 0.34, 0.15, w * 0.86, 0.004, true); letters(q, INK, 'HEILIGEN GEIST', c, 2.22, 0.17, 0.15, w * 0.7, 0.004, true); letters(q, INK, 'ALTE STADT BÜRGERSPITALS', c, 3.42, 0.1, 0.15, w * 0.86, 0.004, true); q.ball(G, [c, 3.12, 0.148], [0.22, 0.08, 0.004], 8); q.ball(G, [c, 1.84, 0.148], [0.13, 0.17, 0.004], 8); } else { q.ball(G, [c, 2.85, 0.148], [w * 0.26, 0.42, 0.004], 9); q.ball('#8c4a36', [c, 2.85, 0.151], [w * 0.1, 0.16, 0.004], 7); letters(q, INK, 'HEILKRÄUTER', c, 3.5, 0.12, 0.15, w * 0.8, 0.004, true); letters(q, INK, 'ZUM HEILIGEN GEIST', c, 2.1, 0.1, 0.15, w * 0.8, 0.004, true); letters(q, INK, 'WIEN I', c, 1.8, 0.1, 0.15, w * 0.5, 0.004, true); } };
const XA = even(1.6, 16.8, 6), PA = 3.35, XB = [7.74, 10.4, 13.06, 15.72, 18.38, 21.04, 23.7], PB = 3.1, PC = 28.35, G = 15.72;
const portal = (q: Part): void => {
  const Z = 0.66; for (const s of [-3.61, -1.82, 1.82, 3.61]) {
    const x = G + s; q.box(PLI, x - 0.45, x + 0.45, -0.6, 0.42, 0, 1.12, true); q.box(S, x - 0.37, x + 0.37, 0.42, 1.12, 0, 1.04, true); field(q, S, x - 0.24, x + 0.24, 0.52, 1.02, 1.07, 0.05); q.box(S, x - 0.44, x + 0.44, 1.12, 1.26, 0, 1.1, true); col(q, S, x, Z, 1.26, 4.72, 0.27, { leafy: true, flutes: true }); pil(q, S, x, 0.46, 1.26, 4.72, 0.1, { leafy: true }); q.box(S, x - 0.28, x + 0.28, 4.72, 4.86, 0, 0.98, true); bracket(q, S, x, 4.86, 5.45, 0, 1.12, 0.5); swagged(q, S, x, 0.4, 5.12, 0.12, 1.1);
  }
  bracket(q, S, G, 4.86, 5.45, 0, 0.8, 0.42); swagged(q, S, G, 0.36, 5.08, 0.12, 0.8); steps(q, S, G - 4.1, G + 4.1, 5.45, [[0.14, 1.2], [0.18, 1.34]]); blocks(q, S, G - 4, G + 4, 5.3, 5.42, 0.14, 0.2); railing(q, S, G - 3.95, G + 3.95, 5.77, 1.18, 0.74); for (const s of [-1.82, 1.82]) q.box(S, G + s - 0.26, G + s + 0.26, 5.77, 6.6, 0.85, 1.24, true);
  for (const s of [-1, 1]) { const x = G + s * 2.71; q.box(S, x - 0.62, x + 0.62, 1.12, 1.26, 0, 0.1, true); sprig(q, S, x, 4.25, 0.9, 0.34, 0.02); swagged(q, S, x, 0.7, 4.3, 0.14); q.prism(S, [[x - 0.07, 3.72], [x + 0.07, 3.72], [x + 0.11, 3.98], [x - 0.11, 3.98]], 0, 0.14); for (const [e, r] of [[1, 0.16]]) { q.box('#8f897c', G + s * 1.36 - r, G + s * 1.36 + r, -0.6, 0.5, 0, 0.5 * e, true); } q.prism(S, (s > 0 ? [[G + 1.4, 4.6], [G + 0.75, 4.6], [G + 1.4, 3.75]] : [[G - 1.4, 3.75], [G - 0.75, 4.6], [G - 1.4, 4.6]]) as Array<[number, number]>, 0, 0.05); }
  q.box('#3b3f42', G - 0.17, G + 0.17, 4.28, 4.62, 0.02, 0.1, true); letters(q, '#e0ddd2', '16', G, 4.47, 0.2, 0.105, 0.26, 0.004, true); for (const s of [-1, 1]) q.box('#d2b437', G + s * 0.62 - 0.2, G + s * 0.62 + 0.2, 1.65, 1.92, -0.24, -0.225);
};
/** board of the pharmacy across the pavement with a red A and a green cross on it */
const sign = (q: Part): void => { const x = 1.7; q.box('#c9c8c1', x - 0.16, x + 0.16, 4.62, 5.18, 0.35, 2.55, true); for (const v of [0.35, 1.0]) q.box('iron#3a3c3e', x - 0.03, x + 0.03, 5.18, 5.24, 0, v + 0.3); for (const s of [1, -1]) q.on(s > 0 ? [x - 0.17, 0.35] : [x + 0.17, 2.55], s > 0 ? [x - 0.17, 2.55] : [x + 0.17, 0.35], (p, l) => { letters(p, 'metal#a58440', 'APOTHEKE', l / 2, 4.9, 0.3, 0, l * 0.84, 0.02, true); const u = s > 0 ? 1 : -1; for (const [a, b, c, d] of [[-0.34, 5.24, -0.06, 6.36], [0.34, 5.24, 0.06, 6.36]]) p.limb('glow#e0262a', [l / 2 + a * 1.1 + 0.25 * u, b, 0.14], [l / 2 + c + 0.25 * u, d, 0.14], 0.075, 0.06, 5); p.box('glow#e0262a', l / 2 + 0.25 * u - 0.24, l / 2 + 0.25 * u + 0.24, 5.55, 5.67, 0.1, 0.2); p.box('glow#2fae4a', l / 2 - 0.6 * u - 0.26, l / 2 - 0.6 * u + 0.26, 5.72, 5.88, 0.1, 0.2); p.box('glow#2fae4a', l / 2 - 0.6 * u - 0.08, l / 2 - 0.6 * u + 0.08, 5.54, 6.06, 0.1, 0.2); }); };
export const Og16 = house({
  key: 'sn16', house: 'context-604', photos: ['commons:Operngasse 16 Ansicht 2.jpg', 'commons:Operngasse 16.JPG', 'commons:Operngasse 14.JPG', 'commons:Wien - Wohn- u. Geschäftshaus, Operngasse 16.JPG', 'commons:Wien 01 Nibelungengasse a.jpg', 'kartaview:2475665369', 'kartaview:2475664361'], top: 24.0, foot: 6.0, wall: W, trim: S, rough: Q, base: Q, sashes: FR, ground: { course: 0.45, len: 1.3, deep: 0.08, to: 4.78, foot: [1.15, 0.13, PLI] },
  sides: [
    { edges: [9], L: 18.39, x: XA, holes: XA.map((x, i) => (i === 3 ? arch(x, { as: 'door', lo: -1, m: OAK, light: 'glass' }) : arch(x))), draw: (q, L) => { main(q, XA); head(q, L); veil(q, XA, V, 1); for (const x of XA) { crown(q, x, 4.3); if (x !== XA[3]) for (const s of [-1, 1]) q.box('#cfcec8', x + s * 0.4 - 0.2, x + s * 0.4 + 0.2, 1.0, 3.5, -0.17, -0.15); } q.box('iron#2b2a29', XA[3] - 0.6, XA[3] + 0.6, 2.95, 3.0, -0.06, -0.03); q.detail(0.06, () => { for (let k = -5; k <= 5; k++) q.box('iron#2b2a29', XA[3] + k * 0.11 - 0.01, XA[3] + k * 0.11 + 0.01, 0, 3.0, -0.06, -0.04); }); q.box('#dedcd2', XA[3] + 0.9, XA[3] + 1.25, 4.1, 4.4, 0.08, 0.11, true); letters(q, '#2e2e2e', '2', XA[3] + 1.07, 4.25, 0.2, 0.115, 0.2, 0.004, true); } },
    { edges: [10], L: 0.27, x: [], holes: [] },
    { edges: [11], L: 6.71, x: [PA], holes: [apo(PA)], draw: (q, L) => { tower(q, 0, L, PA, { left: 0.8, right: 1.1 }); head(q, L); veil(q, [PA], V, 5); crown(q, PA, 4.3); poster(q, 4.5, 6.25, true); letters(q, '#2e2f30', 'PHARMACIE', PA, 3.42, 0.14, -0.1, 1.1, 0.004, false); q.box('#24467a', 5.5, 6.15, 4.9, 5.1, 0.02, 0.04, true); } },
    { edges: [12, 13], L: 0.81, x: [], holes: [] },
    { edges: [14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30], L: 31.37, x: [PB, ...XB, PC], holes: [
      arch(PB, { as: 'glazed', kind: 'pharmacy', lo: -1, m: WD, w: 1.4, deep: 0.5 }), apo(XB[0]), apo(XB[1]), { x: G - 2.71, w: 0.86, lo: 1.26, hi: 3.72, arch: true, as: 'sash', m: 'sash#3c2f29', bars: true, ring: 0.1, cols: 2, rows: 1 }, { x: G, w: 2.4, lo: -1, hi: 4.55, arch: true, as: 'door', m: OAK, light: 'wood', ring: 0.16, deep: 0.45 }, { x: G + 2.71, w: 0.86, lo: 1.26, hi: 3.72, arch: true, as: 'shop', kind: 'antiques', m: 'metal#b89a3e', ring: 0.1, cols: 1 }, arch(XB[5] + 0.3, { as: 'shop', kind: 'antiques', m: 'metal#b89a3e' }),
      { x: 25.2, w: 1.3, lo: -1, hi: 3.7, as: 'glazed', kind: 'antiques', m: 'metal#6f7678', ring: 0, cols: 1, unit: [24.4, 31.1] }, { x: 28.55, w: 4.9, lo: 0.25, hi: 3.7, as: 'shop', kind: 'antiques', m: 'metal#6f7678', ring: 0, cols: 4, unit: [24.4, 31.1] },
    ], draw: (q, L) => {
      main(q, XB); tower(q, 0, 6.3, PB, { left: 1.1, right: 0.8 }); tower(q, 25.1, L, PC, { left: 0.8, right: 0.8 }); head(q, L); veil(q, [PB, ...XB, PC], V, 3); portal(q); sign(q); for (const x of [PB, XB[0], XB[1], XB[5] + 0.3]) crown(q, x, 4.3);
      poster(q, 0.35, 1.05, false); poster(q, 1.2, 2.3, true); poster(q, 4.0, 5.9, true); poster(q, 8.65, 9.5, false); poster(q, 11.2, 11.65, false); for (const [x, s] of [[XB[0], 'PHARMACIE'], [XB[1], 'APTEKA']] as Array<[number, string]>) { q.box('#dcdcd6', x - 0.62, x + 0.62, 3.32, 3.54, -0.16, -0.11); letters(q, '#2e2f30', s, x, 3.43, 0.14, -0.105, 1.0, 0.004, false); } q.box('#a8a194', PB - 1.0, PB + 1.0, -0.5, 0.15, 0, 0.55, true); q.box('#24467a', 0.4, 1.05, 4.9, 5.1, 0.02, 0.04, true);
      // steel and glass of the carpet shop
      const M: Mat = 'metal#6f7678'; q.box('#59666a', 24.5, 31.05, 3.7, 5.2, 0.1, 0.22); q.box(M, 24.45, 31.1, 5.12, 5.24, 0, 0.3, true); q.box(M, 24.45, 31.1, 3.66, 3.76, 0, 0.26); for (const x of [26.7, 28.9]) q.box(M, x - 0.03, x + 0.03, 3.7, 5.2, 0.1, 0.25); for (const x of [24.5, 25.95, 31.05]) q.box(M, x - 0.05, x + 0.05, 0, 5.2, 0, 0.27); letters(q, '#e4e4df', 'KAUKAS', 28.2, 4.62, 0.62, 0.255, 4.4, 0.02, true); q.box(M, 26, 31.1, -0.6, 0.25, -0.1, 0.06);
    } },
  ],
  rows: plainRow([[6.0, 10.12, 6.55, 8.95], [10.12, 14.6, 10.8, 13.22], [14.6, 19.0, 15.1, 17.38], [19.0, 24.0, 19.4, 21.42]], { w: 1.12, frame: 0, sash: [2, 2], sill: false, face: 'joints', course: 0.46, len: 1.2, deep: 0.012 }, [{}, { w: 1.1 }, { w: 1.1 }, { w: 1.08, face: 'plain' }]),
  members: [{ is: 'belt', y: [5.2, 5.3], d: 0.08 }, { is: 'cornice', y: [5.52, 5.98], d: 0.42, under: 'none' }, { is: 'belt', y: [9.3, 9.5], d: 0.1 }, { is: 'cornice', y: [9.68, 10.1], d: 0.48, under: 'none' }, { is: 'belt', y: [18.78, 19.02], d: 0.24 }, { is: 'belt', y: [21.62, 21.76], d: 0.14 }, { is: 'cornice', y: [23.35, 24.0], d: 1.0, under: 'none' }, { is: 'balustrade', y: 24.02, h: 0.85, z: 0.25 }],
});

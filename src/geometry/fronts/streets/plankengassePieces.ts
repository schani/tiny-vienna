import type { Pt2 } from '../../../types';
import { Part, type Mat } from '../../heroes/iconicKit';
import { statue } from '../../heroes/eastKit';
import { frame as panel, scroll, volute } from '../../heroes/palaceKit';
import { leaf, rosette } from '../../heroes/ringOrnament';
import { DARK, GLASS, dormer, each, from, ground, letters, type Hole } from './herrengassePieces';
import { both, evenly, ledge, number, pipe, shelf, upright } from './suedwestKit';

/** What only the houses of the Plankengasse have. Each stands on the plane z = 0 of its front, metres from its left end. */

const GOLD = 'metal#c79f45';

// ---------------------------------------------------------------- nos. 6 and 7, two cloister yards of one plan: tall windows in sunk strips

export const LEO = { wall: '#cdc9c4', trim: '#c6c2bc', foot: '#9b9994', sash: 'sash#e8e7e3', dorotheer: 32.76, planken: 49.18, spiegel: 30.42 } as const;
export const KET = { wall: '#9d9a95', trim: '#928f8a', foot: '#7e7b76', sash: 'sash#e4e3df', spiegel: 26.29, planken: 50.35, dorotheer: 18.78 } as const;
const half = (L: number): number[] => { const a = Array.from({ length: 7 }, (_, i) => 2.4 + ((L / 2 - 4.35 - 2.4) * i) / 6); return [...a, L / 2, ...a.map((x) => L - x).reverse()]; };
export const cloisterAxes = { leoP: half(LEO.planken), leoS: evenly(LEO.spiegel, 10, 2.3), leoD: evenly(LEO.dorotheer, 11, 2.2), ketP: half(KET.planken), ketS: evenly(KET.spiegel, 8, 2.4), ketD: evenly(KET.dorotheer, 6, 2.0) } as const;

/** upper storeys: strips with a field between the windows, small brackets over them; gate: axis over the door, with a gable */
function cloister(q: Part, key: string, c: { wall: Mat; trim: Mat }, L: number, X: readonly number[], gate = -1): void {
  const m = c.trim, G = X[gate];
  each(q, key, [...X], (t) => {
    const h = 0.62;
    for (const [lo, hi, top] of [[5.75, 8.35, false], [10.2, 12.7, true], [14.65, 16.85, true]] as const) { t.run([[-h - 0.14, 0], [h + 0.14, 0]], [[0, lo - 0.14], [0.13, lo - 0.1], [0.15, lo], [0, lo + 0.03]], m); t.run([[-h - 0.1, 0], [h + 0.1, 0]], [[0, hi + 0.05], [0.09, hi + 0.09], [0.11, hi + 0.2], [0, hi + 0.24]], m); if (top) t.detail(0.1, () => { for (const s of both) scroll(t, m, s * 0.38, hi + 0.02, hi + 0.36, 0, 0.13, 0.12); }); }
    for (const [a, b] of [[8.95, 9.75], [17.45, 18.25]]) { panel(t, m, -h, h, a, b, 0, 0.07, 0.05); t.box(c.wall, -h + 0.13, h - 0.13, a + 0.13, b - 0.13, 0, 0.03); }
    t.run([[-h - 0.1, 0], [h + 0.1, 0]], [[0, 18.72], [0.1, 18.76], [0.11, 18.84], [0, 18.87]], m);
  });
  // piers between the strips stand forward a hand's breadth
  const edge = [0, ...X.slice(0, -1).map((x, i) => (x + X[i + 1]) / 2), L];
  X.forEach((x, i) => { for (const [a, b] of [[edge[i], x - 0.86], [x + 0.86, edge[i + 1]]]) if (b - a > 0.05) { q.box(c.wall, a, b, 5.35, 13.6, 0, 0.05); q.box(c.wall, a, b, 14.2, 20.7, 0, 0.05); } });
  if (gate >= 0) { q.run([[G - 2.6, 0], [G - 2.6, 0.12], [G + 2.6, 0.12], [G + 2.6, 0]], [[0, 13.55], [0.1, 13.62], [0.14, 13.8], [0.26, 13.98], [0.28, 14.12], [-0.12, 14.2]], m); for (const s of both) q.box(c.wall, G + s * 1.75 - 0.85, G + s * 1.75 + 0.85, 5.35, 13.6, 0, 0.12);
    q.prism(m, [[G - 1.0, 8.95], [G + 1.0, 8.95], [G, 9.5]], 0, 0.22); for (const s of both) { const o: Pt2[] = [[G + s * 1.12, 8.93], [G + s * 1.12, 9.05], [G, 9.66], [G, 9.52]]; q.prism(m, s > 0 ? o : o.reverse(), 0, 0.42); scroll(q, m, G + s * 0.82, 8.5, 8.95, 0, 0.2, 0.3); } q.box(m, G - 1.1, G + 1.1, 8.83, 8.95, 0, 0.36); }
}
/** arched gate under a level cornice on scrolls */
function portal(q: Part, m: Mat, foot: Mat, x: number): void {
  for (const s of both) { q.box(foot, x + s * 1.95 - 0.42, x + s * 1.95 + 0.42, -1, 1.0, 0, 0.26); q.box(m, x + s * 1.95 - 0.36, x + s * 1.95 + 0.36, 1.0, 4.35, 0, 0.18); q.box(m, x + s * 1.95 - 0.42, x + s * 1.95 + 0.42, 3.55, 3.72, 0, 0.24); scroll(q, m, x + s * 1.95, 4.0, 4.85, 0.1, 0.5, 0.42); }
  q.box(m, x - 2.35, x + 2.35, 4.55, 4.9, 0, 0.2); q.run([[x - 2.4, 0], [x - 2.4, 0.3], [x + 2.4, 0.3], [x + 2.4, 0]], [[0, 4.84], [0.08, 4.88], [0.2, 5.02], [0.34, 5.08], [0.36, 5.26], [-0.3, 5.36]], m);
}
const gateHole = (x: number, m: Mat): Hole => ({ x, w: 2.5, lo: -1, hi: 4.1, arch: true, as: 'door', m, ring: 0.22, out: 0.08, light: 'wood' });
const belt = (q: Part, m: Mat, a: number, b: number): void => q.run([[a, 0], [b, 0]], [[0, 4.95], [0.08, 4.99], [0.12, 5.14], [0.24, 5.24], [0.26, 5.34], [0, 5.42]], m);

/** a window of the old pharmacy: lunette in a sunk field, string, show window with green shutters or a door */
function pharmacy(q: Part, m: Mat, X: number[], door: number, hinge: 1 | -1): Hole[] {
  const mint = 'sash#8dbda3';
  for (const [i, x] of X.entries()) {
    panel(q, m, x - 0.92, x + 0.92, 3.2, 4.6, 0, 0.05, 0.03); q.arc(m, x, 3.5, 0.62, 0.86, 0, 0.05, 0, Math.PI, 18); q.arc(m, x, 3.5, 0.9, 0.96, 0, 0.08, 0, Math.PI, 18); q.run([[x - 0.95, 0], [x + 0.95, 0]], [[0, 3.16], [0.08, 3.2], [0.09, 3.32], [0.16, 3.38], [0, 3.46]], m);
    q.pane({ x, w: 1.24, lo: 3.5, hi: 4.12, arch: true }, 0.015, 'sash#d7d5cd', 2, 0, 0.05, GLASS); q.box(m, x - 0.62, x + 0.62, 3.44, 3.52, 0, 0.09);
    const leafAt = (c: number, lo: number, hi: number, picture = false): void => { q.box(mint, c - 0.36, c + 0.36, lo, hi, 0.03, 0.1); q.detail(0.05, () => { for (const [a, b] of [[lo + 0.1, lo + (hi - lo) * 0.48], [lo + (hi - lo) * 0.54, hi - 0.1]]) panel(q, mint, c - 0.28, c + 0.28, a, b, 0.1, 0.05, 0.02); }); if (picture) { q.box('#8a7a5c', c - 0.3, c + 0.3, lo + 0.95, hi - 0.06, 0.1, 0.12); q.box('#5f8fa8', c - 0.27, c + 0.27, lo + 1.5, hi - 0.1, 0.12, 0.125); q.box('#7c3440', c - 0.15, c + 0.17, lo + 1.1, hi - 0.75, 0.12, 0.13); q.ball('#caa588', [c + 0.02, hi - 0.62, 0.12], [0.09, 0.12, 0.02], 8); } };
    if (i === door) { for (let k = 0; k < 2; k++) q.box('#b2aca2', x - 0.85, x + 0.85, -1, 0.26 - k * 0.13, 0, 0.42 + k * 0.32); leafAt(x + hinge * 1.12, 0.35, 3.1, true); }
    else { leafAt(x + hinge * 0.98, 0.45, 3.05); q.detail(0.05, () => { if (i % 2) for (let k = 0; k < 6; k++) q.box('metal#8c8c88', x - 0.3, x + 0.3, 0.35 + k * 0.07, 0.38 + k * 0.07, 0.06, 0.09); }); }
  }
  return X.flatMap((x, i): Hole[] => [i === door ? { x, w: 1.2, lo: 0.3, hi: 3.05, as: 'glazed', kind: 'pharmacy', m: 'sash#8a5228', ring: 0.08 } : { x, w: 1.16, lo: 1.15, hi: 3.02, as: 'shop', kind: 'pharmacy', m: 'sash#8a4a34', ring: 0.08 }]);
}
const pharmacySign = (q: Part, x0: number, x1: number): void => { letters(q, GOLD, 'ALTE LEOPOLDSAPOTHEKE', (x0 + x1) / 2, 4.66, 0.46, 0.08, x1 - x0, 0.07, true); };
/** oval sign with the green cross, seen from both streets */
function cross(q: Part, x: number, z: number): void {
  const ring: Pt2[] = Array.from({ length: 24 }, (_, i): Pt2 => [Math.cos((i * Math.PI) / 12) * 0.36, 4.3 + Math.sin((i * Math.PI) / 12) * 0.52]);
  const d = new Part(); d.prism(GOLD, ring, -0.12, 0.12); d.prism('#eef2ec', ring.map(([a, b]): Pt2 => [a * 0.88, 4.3 + (b - 4.3) * 0.92]), -0.135, 0.135); d.box('#1f9a4c', -0.09, 0.09, 4.08, 4.56, -0.15, 0.15); d.box('#1f9a4c', -0.24, 0.24, 4.23, 4.41, -0.15, 0.15); q.add(d, x, 0, z, Math.PI / 4);
  for (const y of [3.68, 4.92]) q.limb('iron#22252a', [x, y, z], [x - z * 0.7, y, 0], 0.025, 0.025, 5); q.limb('iron#22252a', [x, 3.62, z], [x, 5.0, z], 0.022, 0.022, 5);
}

const leoP = from((q) => {
  const { wall, trim: m, foot, planken: L } = LEO, X = cloisterAxes.leoP, G = X[7], pale = '#d6d1c9', drug = X.slice(10);
  ground(q, { length: L, top: 4.95, wall: pale, trim: m, foot: [0.75, 0.05, foot], course: 0, holes: [
    ...X.slice(0, 6).map((x, i): Hole => ({ x, w: 1.55, lo: i % 3 === 1 ? 0.15 : 0.5, hi: 3.95, arch: true, as: i % 3 === 1 ? 'glazed' : 'shop', kind: (i < 3 ? 'art' : 'fashion') as never, m: i < 3 ? 'sash#4a3b33' : 'sash#6a3a2a', ring: 0.16, out: 0.05, wedge: 0 })), { x: X[6], w: 1.7, lo: 0.15, hi: 3.95, arch: true, as: 'glazed', kind: 'food', m: 'sash#c9a83e', ring: 0.18, out: 0.05 },
    gateHole(G, 'sash#4c4741'), { x: (X[8] + X[9]) / 2, w: 5.4, lo: -1, hi: 4.55, as: 'none' }, ...pharmacy(q, m, drug, 4, 1)] });
  // green shop front of the antique dealer beside the gate
  { const a = X[8] - 1.3, b = X[9] + 1.3, wood = 'sash#24392f'; q.flat(wood, a - 0.3, b + 0.3, -0.5, 4.55, 0.012); q.box('#6b6a62', a - 0.15, b + 0.15, -1, 0.5, 0, 0.12); for (const [i, u] of [a, a + (b - a) / 3, a + (2 * (b - a)) / 3].entries()) q.shop('antiques', u + 0.08, u + (b - a) / 3 - 0.08, i === 1 ? 0.12 : 0.62, 3.0, 0.03, { frame: wood, unit: [a, b], door: i === 1 }); q.box(wood, a - 0.2, b + 0.2, 3.02, 3.75, 0, 0.16); q.box('#b9ab86', a - 0.1, b + 0.1, 3.82, 4.62, 0, 0.12); letters(q, '#3a3a30', 'ANTIQUITÄTEN', (a + b) / 2, 4.22, 0.42, 0.125, b - a - 0.5, 0.03, true); for (const u of [a - 0.2, b + 0.2]) q.box(wood, u - 0.1, u + 0.1, 0.4, 4.7, 0, 0.18); q.run([[a - 0.3, 0], [a - 0.3, 0.12], [b + 0.3, 0.12], [b + 0.3, 0]], [[0, 4.62], [0.1, 4.68], [0.12, 4.78], [-0.1, 4.82]], wood); }
  portal(q, m, foot, G); belt(q, m, 0, G - 2.5); belt(q, m, G + 2.5, L); number(q, G + 1.95, 2.6, '6', undefined, 0.19); pharmacySign(q, drug[1] - 0.6, L - 1.6); cloister(q, 'leo', LEO, L, X, 7); cross(q, L + 0.55, 0.55);
  { const x = G - 3.2; q.box('#a8262b', x - 0.03, x + 0.03, 2.2, 4.5, 0.12, 0.62); upright(q, '#efe6df', 'MÜHLENBROT', x, 0.37, 4.3, 0.18, 0.215); for (const y of [2.3, 4.4]) q.box('metal#55585a', x - 0.02, x + 0.02, y, y + 0.05, 0, 0.14); }
  q.ball('#a7a29a', [L + 0.15, 0.12, 0.55], [0.44, 0.5, 0.44], 12);
});
const leoS = from((q) => {
  const { trim: m, foot, spiegel: L } = LEO, X = cloisterAxes.leoS, red = 'sash#7a2527', pale = '#d6d1c9', drug = X.slice(0, 4), dark = '#6d7073', E = (X[5] + X[6]) / 2 + 0.2;
  ground(q, { length: L, top: 4.95, wall: pale, trim: m, foot: [0.75, 0.05, foot], course: 0, holes: [...pharmacy(q, m, drug, 0, -1), ...[4, 5].map((i): Hole => ({ x: X[i], w: 1.45, lo: 0.1, hi: 3.95, arch: true, as: 'glazed', kind: 'fashion', m: red, ring: 0.12, out: 0.04 })), ...[6, 7, 8, 9].map((i): Hole => ({ x: X[i], w: 1.7, lo: i === 7 ? 0.12 : 0.35, hi: 3.95, arch: true, as: i === 7 ? 'glazed' : 'shop', kind: 'home', m: 'sash#3b3e40', ring: 0 }))] });
  // the glass dealer has painted the piers grey; board with gilt letters above
  { const cut = X.slice(6), e = [E, ...cut.slice(0, -1).map((x, i) => (x + cut[i + 1]) / 2), L - 0.05]; cut.forEach((x, i) => { for (const [a, b] of [[e[i], x - 0.86], [x + 0.86, e[i + 1]]]) q.box(dark, a, b, -0.5, 4.2, 0, 0.055); q.arc(dark, x, 3.1, 0.86, 0.98, 0, 0.07, 0, Math.PI, 16); const n = 12; q.curve(() => { for (let k = 0; k < n; k++) { const t0 = Math.PI - (k / n) * Math.PI, t1 = Math.PI - ((k + 1) / n) * Math.PI; q.quad(dark, [x + Math.cos(t0) * 0.86, 3.1 + Math.sin(t0) * 0.86, 0.055], [x + Math.cos(t1) * 0.86, 3.1 + Math.sin(t1) * 0.86, 0.055], [x + Math.cos(t1) * 0.86, 4.2, 0.055], [x + Math.cos(t0) * 0.86, 4.2, 0.055]); } }); }); q.box('#26292b', E, L - 0.05, 4.2, 4.85, 0, 0.14); letters(q, '#e9d9a4', 'GLAS   SYLVIA KOVACEK   GEMÄLDE', (E + L) / 2, 4.53, 0.32, 0.145, L - E - 1.0, 0.02, false); }
  { const x = (X[4] + X[5]) / 2; q.box('#8f2428', x - 0.12, x + 0.12, 0.9, 3.0, 0, 0.05); q.box('#efece4', x + 0.62 - 0.03, x + 0.62 + 0.03, 3.25, 3.85, 0.15, 0.85); }
  pharmacySign(q, 1.5, drug[3] + 0.7); belt(q, m, 0, L); cloister(q, 'leo', LEO, L, X); pipe(q, L - 0.12, 21, 0.1, 'metal#a09e98');
});
const leoD = from((q) => {
  const { trim: m, foot, dorotheer: L } = LEO, X = cloisterAxes.leoD;
  ground(q, { length: L, top: 4.95, wall: '#d6d1c9', trim: m, foot: [0.75, 0.05, foot], course: 0, holes: X.map((x, i): Hole => ({ x, w: 1.55, lo: i === 5 ? -1 : i % 3 === 1 ? 0.12 : 0.6, hi: 3.95, arch: true, as: i === 5 ? 'door' : i % 3 === 1 ? 'glazed' : 'shop', kind: (i < 5 ? 'antiques' : 'art') as never, m: i === 5 ? 'sash#4c4741' : 'sash#4a3b33', ring: 0.16, out: 0.05 })) });
  belt(q, m, 0, L); cloister(q, 'leo', LEO, L, X);
});

/** arch of the gun shop: broad white band, white blind */
const kettnerArch = (x: number): Hole => ({ x, w: 1.62, lo: 0.12, hi: 4.05, arch: true, as: 'glazed', kind: 'fashion', m: 'sash#3b2d24', ring: 0 });
function kettner(q: Part, X: number[], a: number, b: number): void {
  const white = '#e4e3de'; for (const x of X) { q.arc(white, x, 3.24, 0.8, 1.02, -0.2, 0.05, 0, Math.PI, 20); for (const s of both) q.box(white, x + s * 0.91 - 0.11, x + s * 0.91 + 0.11, 0.05, 3.24, -0.2, 0.05); q.quad('#dad8d2', [x - 0.85, 2.75, 0.95], [x + 0.85, 2.75, 0.95], [x + 0.85, 3.05, 0.02], [x - 0.85, 3.05, 0.02]); q.quad('#b9b7b0', [x - 0.85, 3.04, 0.02], [x + 0.85, 3.04, 0.02], [x + 0.85, 2.74, 0.95], [x - 0.85, 2.74, 0.95]); for (const s of both) q.limb('iron#2c2e30', [x + s * 0.8, 2.72, 0.02], [x + s * 0.8, 2.74, 0.95], 0.014, 0.014, 4); }
  q.run([[a, 0], [b, 0]], [[0, 4.86], [0.1, 4.92], [0.16, 5.1], [0.3, 5.22], [0.32, 5.42], [0, 5.52]], white); q.box('metal#b9b7ae', a, b, 4.78, 4.84, 0.1, 0.2);
}
const GREEN = '#22372c', YELLOW = '#cfc489';
const ketS = from((q) => {
  const { trim: m, foot, spiegel: L } = KET, X = cloisterAxes.ketS, a = L - 4.9;
  ground(q, { length: a, top: 4.95, wall: '#c4c1ba', trim: m, foot: [0.75, 0.05, foot], course: 0, holes: X.slice(0, 6).map((x, i): Hole => ({ x, w: 1.55, lo: i % 3 === 1 ? 0.12 : 0.55, hi: 3.95, arch: true, as: i % 3 === 1 ? 'glazed' : 'shop', kind: 'antiques', m: 'sash#4a4038', ring: 0.14, out: 0.04 })) });
  q.add(((t) => { ground(t, { length: 4.9, top: 4.9, wall: YELLOW, trim: YELLOW, foot: [0.62, 0.03, GREEN], course: 0, holes: [kettnerArch(X[7] - a)] }); kettner(t, [X[7] - a], 0, 4.9); return t; })(new Part()), a, 0, 0); q.box('#3a3c3a', a - 0.05, a + 0.05, 0, 4.9, 0, 0.06); letters(q, GREEN, 'Kettner', L - 1.05, 4.12, 0.42, 0.02, 1.6, 0.05, true); belt(q, m, 0, a); cloister(q, 'ket', KET, L, X);
  for (const s of both) { const x = X[7] + s * 1.35; q.box('#33353a', x - 0.24, x + 0.24, 0, 0.62, 0.2, 0.68); q.lathe('#35502f', [[0.3, 0.6], [0.34, 0.8], [0.26, 1.2], [0.12, 1.55], [0, 1.72]], x, 0.44, 9); }
});
const ketP = from((q) => {
  const { trim: m, foot, planken: L } = KET, X = cloisterAxes.ketP, G = X[7], b = G - 2.55, left = X.slice(0, 7), R = L - G - 2.55;
  ground(q, { length: b, top: 4.9, wall: YELLOW, trim: YELLOW, foot: [0.62, 0.03, GREEN], course: 0, holes: [...left.map(kettnerArch), ...left.slice(0, -1).map((x, i): Hole => ({ x: (x + left[i + 1]) / 2, w: 0.62, lo: 1.2, hi: 2.4, as: 'shop', kind: 'fashion', m: 'sash#1f2622', ring: 0 }))] }); kettner(q, left, 0, b); letters(q, GREEN, 'Kettner', 1.0, 4.12, 0.42, 0.02, 1.6, 0.05, true);
  q.add(((t) => { ground(t, { length: 5.1, top: 4.95, wall: KET.wall, trim: m, foot: [0.9, 0.05, foot], course: 0, holes: [gateHole(2.55, 'sash#3d3a36')] }); portal(t, m, foot, 2.55); number(t, 0.6, 2.6, '7', undefined, 0.19); return t; })(new Part()), b, 0, 0);
  // three old shops of dark wood right of the gate
  q.add(((t) => {
    const shops: Array<[number, number, Mat, string, string, string]> = [[0.25, 6.3, 'sash#22352d', 'antiques', 'ALTE KUNST', '#c9b26a'], [6.7, 12.6, 'sash#4b2024', 'fashion', 'SHANTA', '#d9cfb8'], [13.0, R - 0.3, 'sash#2f3335', 'fashion', 'SUSANNE SPATT', '#d8d8d2']];
    ground(t, { length: R, top: 4.95, wall: '#8f8c87', trim: m, foot: [0.6, 0.04, foot], course: 0, holes: shops.map(([u, v]): Hole => ({ x: (u + v) / 2, w: v - u, lo: -1, hi: 4.6, as: 'none' })) });
    for (const [u, v, wood, kind, s, ink] of shops) { const n = Math.round((v - u) / 1.9), w = (v - u) / n; t.flat(wood, u, v, -0.5, 4.6, 0.01); t.box('#5d5b57', u, v, -1, 0.45, 0, 0.1); for (let i = 0; i < n; i++) { const door = i === (n >> 1); t.shop(kind as never, u + i * w + 0.1, u + (i + 1) * w - 0.1, door ? 0.1 : 0.55, 3.45, 0.03, { frame: wood, unit: [u, v], door }); } for (let i = 0; i <= n; i++) { const x = Math.min(v - 0.08, Math.max(u + 0.08, u + i * w)); t.box(wood, x - 0.08, x + 0.08, 0.45, 3.7, 0, 0.14); } t.box(wood, u, v, 3.55, 4.5, 0, 0.16); letters(t, ink, s, (u + v) / 2, 4.02, 0.36, 0.165, v - u - 0.8, 0.02, true); t.run([[u, 0], [u, 0.16], [v, 0.16], [v, 0]], [[0, 4.42], [0.12, 4.5], [0.16, 4.66], [-0.16, 4.74]], wood); }
  belt(t, m, 0, R); return t; })(new Part()), G + 2.55, 0, 0);
  cloister(q, 'ket', KET, L, X, 7);
  { const x = G + 7.8; q.box('iron#23262a', x - 0.02, x + 0.02, 4.25, 4.3, 0, 1.1); q.box('#2a2c2a', x - 0.05, x + 0.05, 3.35, 4.2, 0.35, 1.05); q.box('#d8cfae', x - 0.06, x + 0.06, 3.5, 4.05, 0.48, 0.92); }
});
const ketD = from((q) => {
  const { trim: m, foot, dorotheer: L } = KET, X = cloisterAxes.ketD;
  ground(q, { length: L, top: 4.95, wall: '#a9a6a0', trim: m, foot: [0.75, 0.05, foot], course: 0, holes: X.map((x, i): Hole => ({ x, w: 1.55, lo: i === 2 ? 0.12 : 0.55, hi: 3.95, arch: true, as: i === 2 ? 'glazed' : 'shop', kind: 'antiques', m: 'sash#39342f', ring: 0.14, out: 0.04 })) }); belt(q, m, 0, L); cloister(q, 'ket', KET, L, X);
});

// ---------------------------------------------------------------- no. 3: smooth ashlar, balustrades between pedestals, Ionic pilasters

export const HOF = { wall: '#bfb299', trim: '#b9ab91', low: '#bbae98', foot: '#a89c87', sash: 'sash#e6e5e0', length: 19.55, axes: evenly(19.55, 6, 2.1) } as const;
const ashlar = from((q) => {
  const { wall, trim: m, low, foot, axes: X, length: L } = HOF, black = 'sash#17181a';
  ground(q, { length: L, top: 5.2, wall: low, trim: low, foot: [0.05, 0.02, foot], course: 0.7, len: 99, deep: 0.045, holes: [{ x: 3.35, w: 3.1, lo: -1, hi: 3.75, arch: true, as: 'door', m: black, ring: 0, light: 'wood', wedge: 0.7 }, { x: 7.85, w: 1.55, lo: -1, hi: 3.75, arch: true, as: 'door', m: black, ring: 0, light: 'wood', wedge: 0.7 }, { x: 12.8, w: 3.7, lo: -1, hi: 4.35, arch: true, as: 'door', m: black, ring: 0, light: 'wood', wedge: 0.7 }, { x: 17.6, w: 1.8, lo: 0.1, hi: 3.9, arch: true, as: 'glazed', kind: 'generic', m: black, ring: 0, light: 'glass', wedge: 0.7 }] });
  for (const x of X) q.run([[x - 0.95, 0], [x + 0.95, 0]], [[0, 5.2], [0.14, 5.24], [0.17, 5.36], [0, 5.42]], m); number(q, 19.0, 3.2, '3');
  q.run([[0, 0], [L, 0]], [[0, 8.92], [0.1, 8.96], [0.16, 9.12], [0.26, 9.2], [0.28, 9.34], [0, 9.42]], m);
  for (const x of X) for (const s of both) for (const [d, w] of [[0.42, 0.3]]) { const o: Pt2[] = [[x + s * d, 8.12], [x + s * (d + w), 8.12], [x + s * (d + w + 0.26), 8.86], [x + s * (d + 0.06), 8.86]]; q.prism(low, s > 0 ? o : o.reverse(), 0, 0.045); }
  // balustrades before the arched windows, pedestals with a rolled top under the pilasters
  const P = [0.55, ...X.slice(0, -1).map((x, i) => (x + X[i + 1]) / 2), L - 0.55];
  for (const x of X) { q.balustrade(m, x - 0.62, x + 0.62, 9.38, 0.78, 0.14, 0.24, 0.2); q.arc(m, x, 11.72, 0.78, 0.9, 0, 0.05, 0, Math.PI, 18); for (const s of both) q.box(m, x + s * 0.84 - 0.06, x + s * 0.84 + 0.06, 10.15, 11.72, 0, 0.05); for (const e of [-1, 0, 1]) scroll(q, m, x + e * 0.34, 12.42 + (e ? 0 : 0.1), 12.98 + (e ? 0 : 0.1), 0.02, 0.24, 0.2); q.box(m, x - 0.66, x + 0.66, 12.96, 13.12, 0, 0.2); q.box(m, x - 0.8, x + 0.8, 13.12, 13.62, 0, 0.05); }
  for (const [i, x] of P.entries()) { const w = i === 0 || i === 6 ? 0.5 : 0.62; q.box(m, x - w - 0.22, x + w + 0.22, 9.38, 9.95, 0, 0.32); q.run([[x - w - 0.2, 0], [x - w - 0.2, 0.3], [x + w + 0.2, 0.3], [x + w + 0.2, 0]], [[0, 9.93], [0.05, 9.97], [0.04, 10.08], [-0.1, 10.26]], m); q.box(wall, x - w, x + w, 10.2, 19.75, 0, 0.17); q.box(m, x - w - 0.05, x + w + 0.05, 19.62, 19.72, 0, 0.22); for (const s of both) volute(q, m, x + s * (w - 0.02), 19.95, 0.2, 0.2, s === 1 ? 1 : -1, 0.1); q.box(m, x - w - 0.06, x + w + 0.06, 20.06, 20.28, 0, 0.27); }
  each(q, 'ashlar', [...X], (t) => {
    ledge(t, m, 0.95, 14.0, 0.18); for (const [lo, hi] of [[14.0, 16.25], [17.75, 19.8]]) panel(t, m, -0.82, 0.82, lo, hi, 0, 0.08, 0.04); ledge(t, m, 0.95, 17.72, 0.18); t.box(m, -0.72, 0.72, 16.5, 17.4, 0, 0.04); t.arc(m, 0, 16.95, 0.2, 0.3, 0.04, 0.09, 0, Math.PI * 2, 14); t.detail(0.1, () => rosette(t, m, 0, 16.95, 0.04, 0.2)); t.detail(0.06, () => t.railing('metal#6f7172', -0.66, 0.66, 17.78, 0.85, 0.08, 0.13, 0.02));
  });
  q.run([[0, 0], [L, 0]], [[0, 20.25], [0.24, 20.28], [0.24, 20.5], [0.3, 20.54], [0.3, 20.72], [0, 20.78]], m); for (let k = 0; k < 24; k++) { const x = 0.35 + (k * (L - 0.7)) / 23; q.box(m, x - 0.15, x + 0.15, 20.72, 21.0, 0, 0.78); }
  q.run([[0, 0], [L, 0]], [[0, 20.98], [0.86, 21.0], [0.88, 21.16], [0.98, 21.24], [1.0, 21.36], [0, 21.46]], m);
  // low attic with pairs of round-headed windows
  for (const x of X) for (const e of both) { q.arc(m, x + e * 0.52, 23.3, 0.3, 0.42, 0, 0.05, 0, Math.PI, 12); q.box(m, x + e * 0.52 - 0.42, x + e * 0.52 + 0.42, 22.2, 22.3, 0, 0.1); } for (const x of P) q.box(m, x - 0.45, x + 0.45, 21.4, 24.4, 0, 0.07);
  for (const x of X) { const d = new Part(); dormer(d, { w: 1.25, h: 1.7, back: 0.4, wall: 'metal#4c5254', roof: 'metal#4c5254', sash: 'sash#dcdcd6', gable: 0.12 }); q.add(d, x, 25.6, 0.35); }
});

// ---------------------------------------------------------------- no. 5, "Zum Heiducken"

export const HEI = { wall: '#d5d6d8', trim: '#dcdddf', shop: '#cdc6a6', sash: 'sash#e3e1da', planken: 21.06, spiegel: 24.75, axesP: [2.1, 6.4, 10.6, 14.9, 19.0], axesS: evenly(24.75, 6, 2.2) } as const;
const heiUpper = (q: Part, L: number, X: readonly number[]): void => {
  const { wall, trim: m } = HEI, a = X[0] + 1.75, b = X[X.length - 1] - 1.75, mid = X.slice(1, -1);
  // rounded courses on the ends of the front, up to the frieze
  for (const [p, r, x] of [[0, a, X[0]], [b, L, X[X.length - 1]]]) { for (let y = 5.15; y < 8.6; y += 0.56) for (const [u, v] of y + 0.5 > 5.45 && y < 7.7 ? [[p, x - 0.72], [x + 0.72, r]] : [[p, r]]) q.box(wall, u, v, y, Math.min(8.7, y + 0.5), 0, 0.07); for (let y = 9.3; y < 19.1; y += 0.42) { const cut = [[9.35, 11.6], [13.0, 15.2], [16.7, 18.7]].some(([l, h]) => y + 0.36 > l - 0.1 && y < h + 0.05); for (const [u, v] of cut ? [[p, x - 0.66], [x + 0.66, r]] : [[p, r]]) q.box(wall, u, v, y, y + 0.37, 0, 0.05); } }
  q.run([[0, 0], [a, 0], [a, 0.06], [b, 0.06], [b, 0], [L, 0]].reverse().map(([x, z]): Pt2 => [L - x, z]), [[0, 8.7], [0.1, 8.74], [0.13, 8.88], [0.27, 8.98], [0.3, 9.12], [0, 9.24]], m);
  each(q, 'heiduck', [...mid], (t) => {
    t.box(m, -0.95, 0.95, 5.32, 5.48, 0, 0.14); for (const e of [-0.42, 0, 0.42]) t.prism(m, [[e - 0.17, 7.72], [e + 0.17, 7.72], [e + 0.21, 8.24 + (e ? 0 : 0.1)], [e - 0.21, 8.24 + (e ? 0 : 0.1)]], 0, e ? 0.1 : 0.16); for (const s of both) { t.box(m, s * 0.8 - 0.14, s * 0.8 + 0.14, 7.9, 8.28, 0, 0.1); }  shelf(t, m, 1.0, 8.46, 0.16, 0.2);
    // piano nobile: pilaster strips, scrolls with leaves, hood on them; under the next sill two small lions' masks
    for (const s of both) { t.box(m, s * 0.86 - 0.17, s * 0.86 + 0.17, 9.24, 11.85, 0, 0.1); scroll(t, m, s * 0.92, 11.78, 12.55, 0, 0.26, 0.34); t.detail(0.1, () => leaf(t, m, [s * 0.92, 12.3], [s * 0.92, 11.75], 0.26, 0.3, 0.08, 0, true)); t.box(m, s * 1.26 - 0.1, s * 1.26 + 0.1, 12.95, 13.35, 0, 0.12); t.detail(0.1, () => leaf(t, m, [s * 1.26, 13.3], [s * 1.26, 12.9], 0.2, 0.1, 0.05, 0, true)); }
    t.box(m, -0.75, 0.75, 11.75, 12.4, 0, 0.07); shelf(t, m, 1.22, 12.82, 0.46, 0.32); ledge(t, m, 0.86, 13.0, 0.14);
    panel(t, m, -0.76, 0.76, 13.0, 15.3, 0, 0.12, 0.05); shelf(t, m, 0.98, 15.86, 0.3, 0.22); ledge(t, m, 0.84, 16.7, 0.16); panel(t, m, -0.74, 0.74, 16.7, 18.8, 0, 0.11, 0.04);
  });
  q.run([[0, 0], [L, 0]], [[0, 19.12], [0.08, 19.16], [0.09, 19.28], [0.03, 19.3], [0.03, 19.98], [0.12, 20.02], [0.16, 20.16], [0, 20.24]], m); q.detail(0.12, () => { const n = Math.round(L / 0.52); for (let k = 0; k < n; k++) { const x = ((k + 0.5) * L) / n; leaf(q, m, [x, 19.34], [x, 19.92], 0.24, 0.03, 0.05, 0, true); for (const s of both) q.limb(m, [x, 19.4, 0.05], [x + s * 0.2, 19.8, 0.05], 0.025, 0.02, 4); } });
  each(q, 'heiduck top', [...mid], (t) => { for (const e of both) { panel(t, m, e * 0.78 - 0.56, e * 0.78 + 0.56, 20.78, 22.7, 0, 0.1, 0.04); ledge(t, m, 0.6, 20.78, 0.12); } });
  for (const x of [a - 0.35, b + 0.35]) q.detail(0.12, () => { rosette(q, m, x, 22.5, 0.03, 0.28); for (const s of both) { leaf(q, m, [x + s * 0.2, 22.5], [x + s * 0.7, 22.85], 0.24, 0.04, 0.08, s * 0.1, true); leaf(q, m, [x + s * 0.12, 22.3], [x + s * 0.4, 21.6], 0.2, 0.04, 0.08, s * 0.1, true); } });
};
const show = (q: Part, a: number, b: number, s: string): void => { q.box('#3e3e38', a - 0.05, b + 0.05, 3.45, 4.55, 0, 0.035); for (let x = a; x < b - 0.1; x += 0.36) q.box('sash#5d5a4c', x, x + 0.05, 3.5, 4.5, 0.035, 0.07); q.box('#1c1c1b', a - 0.2, b + 0.2, 2.98, 3.45, 0, 0.3); letters(q, '#cbbd8a', s, (a + b) / 2, 3.22, 0.24, 0.305, b - a - 0.4, 0.015, true); };
const heiP = from((q) => {
  const { wall, shop, planken: L, axesP: X } = HEI, frame = 'sash#3b3a35', grey = '#b7bbc0';
  const at: Array<[number, number, string, Mat, boolean]> = [[0.35, 2.3, 'fashion', 'sash#4d1a1c', true], [3.0, 6.15, 'home', 'sash#a9adb0', false], [6.75, 9.9, 'home', 'sash#a9adb0', true], [10.95, 14.9, 'antiques', frame, false], [15.7, 19.35, 'art', frame, false]];
  ground(q, { length: L, top: 5.0, wall: shop, trim: shop, foot: [0.62, 0.03, '#a8a390'], course: 0, holes: at.map(([a, b, kind, m, door], i): Hole => ({ x: (a + b) / 2, w: b - a, lo: door ? 0.1 : i > 2 ? 0.75 : 0.3, hi: i === 0 ? 3.0 : i < 3 ? 4.3 : 2.98, as: door ? 'glazed' : 'shop', kind: kind as never, m, ring: 0 })) });
  // left: gloves in black and white, a glass shop between grey piers
  q.box('#191a1b', 0, 0.3, -0.5, 4.9, 0, 0.12); q.box('#191a1b', 2.35, 2.55, -0.5, 4.9, 0, 0.12); q.box('#191a1b', 0, 2.55, 4.6, 4.95, 0, 0.16); q.box('#e6e6e4', 0.3, 2.35, 3.62, 4.6, 0, 0.1); letters(q, '#a02a2e', 'DERBY', 1.32, 4.11, 0.42, 0.105, 1.6, 0.03, false); q.box('#191a1b', 0.05, 2.5, 3.2, 3.62, 0, 0.18); letters(q, '#ecece6', 'HANDSCHUHE', 1.3, 3.41, 0.24, 0.185, 2.0, 0.015, false);
  for (const x of [2.78, 6.45, 10.3]) q.box(grey, x - 0.25, x + 0.25, -0.5, 4.65, 0, 0.06); q.box(grey, 2.55, 10.55, 4.35, 4.95, 0, 0.05); { const x = 6.45; q.box('#eceae6', x - 0.03, x + 0.03, 1.2, 3.6, 0.08, 0.5); upright(q, '#a8303a', "LILLY'S", x, 0.29, 3.3, 0.24, 0.3); }
  show(q, 10.95, 14.9, 'ANTIQUITÄTEN'); show(q, 15.7, 19.35, 'GEMÄLDE'); q.run([[10.55, 0], [L, 0]], [[0, 4.6], [0.08, 4.64], [0.14, 4.8], [0.3, 4.92], [0.32, 5.04], [0, 5.12]], shop); q.run([[0, 0], [10.55, 0]], [[0, 4.92], [0.12, 4.96], [0.14, 5.06], [0, 5.12]], wall);
  heiUpper(q, L, X); number(q, 20.4, 4.45, '5', '#e9e7df'); q.box('#26345c', 19.75, 20.85, 5.22, 5.5, 0.07, 0.1); letters(q, '#e9e9e4', '1.,Plankengasse', 20.3, 5.3, 0.14, 0.1, 0.95, 0.005, true);
  // black glass sign of the gallery across the corner
  { const t = new Part(); t.prism('metal#1c1a19', [[-0.75, 5.35], [0.35, 5.2], [0.75, 5.45], [0.75, 7.1], [-0.75, 6.75]], -0.18, 0.18); for (const e of both) { t.on([-e * 0.75, e * 0.19], [e * 0.75, e * 0.19], (p) => { letters(p, '#dcd8d0', 'GALERIE', 0.75, 6.3, 0.2, 0, 0.95, 0.01, true); letters(p, '#dcd8d0', 'KOKORIAN', 0.75, 5.95, 0.2, 0, 1.1, 0.01, true); }); } q.add(t, L + 0.75, 0, 0.75, -Math.PI / 4); for (const y of [5.7, 6.6]) q.limb('iron#23262a', [L - 0.02, y, 0.0], [L + 0.4, y, 0.4], 0.03, 0.03, 5); }
});
const heiS = from((q) => {
  const { shop, spiegel: L, axesS: X } = HEI, frame = 'sash#3b3a35', at: Array<[number, number, string, string]> = [[1.6, 6.3, 'ALTE GEMÄLDE', 'art'], [7.2, 11.4, 'ANTIQUITÄTEN', 'antiques'], [12.4, 15.0, '', 'none'], [15.9, 19.6, 'JUWELEN', 'jewelry'], [20.4, 23.9, 'SCHMUCK', 'jewelry']];
  ground(q, { length: L, top: 5.0, wall: shop, trim: shop, foot: [0.62, 0.03, '#a8a390'], course: 0, holes: at.map(([a, b, s, kind]): Hole => (s ? { x: (a + b) / 2, w: b - a, lo: 0.75, hi: 2.98, as: 'shop', kind: kind as never, m: frame, ring: 0 } : { x: (a + b) / 2, w: 1.9, lo: -1, hi: 3.6, as: 'door', m: 'sash#4a3a2e', ring: 0.18, out: 0.06, light: 'glass' })) });
  for (const [a, b, s, kind] of at) if (s) show(q, a, b, s); q.run([[0, 0], [L, 0]], [[0, 4.6], [0.08, 4.64], [0.14, 4.8], [0.3, 4.92], [0.32, 5.04], [0, 5.12]], shop);
  heiUpper(q, L, X); letters(q, GOLD, 'ZUM HEIDUCKEN', 2.6, 15.9, 0.36, 0.06, 4.2, 0.05, true);
});

// ---------------------------------------------------------------- no. 4, "Zum silbernen Brunnen": glass between white pillars

export const BRU = { wall: '#dcd8d4', bronze: 'metal#7d5a49', black: 'sash#26282a', left: 6.83, first: 9.12, mid: 14.6, last: 8.08, corner: 1.3, right: 7.67 } as const;
const ST = { shop: [0.35, 3.6], mezz: [4.85, 7.8], glass: [[8.8, 11.65], [12.65, 15.35], [16.4, 19.15]], top: [20.85, 22.95] } as const;
/** one bay of glass over all storeys, x from 0 to w; `o`: ground floor drawn or left to a shop */
function stack(q: Part, w: number, o: { mezz?: boolean; shop?: string; board?: string; side?: boolean } = {}): void {
  const { wall: m, bronze, black } = BRU, cut = 0.32, s = o.side ?? true;
  const light = (y0: number, y1: number, frame: Mat, z: number, cols: number, rows: number): void => q.pane({ x: w / 2, w, lo: y0, hi: y1 }, z, frame, cols, rows, 0.06, GLASS);
  for (const [i, [a, b]] of ST.glass.entries()) { light(a, b, black, 0.02, Math.max(1, Math.round(w / 1.1)), 2); q.detail(0.05, () => { if (s && w > 1.6) for (const e of [0, 1]) { const x0 = e ? w - 0.42 : 0; for (let k = 0; k <= 2; k++) q.box('sash#d9d8d4', x0 + k * 0.21 - 0.015, x0 + k * 0.21 + 0.015, a, b, 0.03, 0.07); for (let k = 1; k < 7; k++) q.box('sash#d9d8d4', x0, x0 + 0.42, a + (k * (b - a)) / 7 - 0.015, a + (k * (b - a)) / 7 + 0.015, 0.03, 0.07); } }); if (i < 2) { const u = b, v = ST.glass[i + 1][0]; q.box(bronze, 0, w, u, v, 0, 0.05); panel(q, bronze, 0.08, w - 0.08, u + 0.1, v - 0.1, 0.05, 0.05, 0.02); q.detail(0.08, () => { for (const [x, y] of [[-0.12, 0.12], [0.12, 0.12], [-0.12, -0.12], [0.12, -0.12]]) q.arc(bronze, w / 2 + x, (u + v) / 2 + y, 0.05, 0.1, 0.05, 0.1, 0, Math.PI * 2, 9); }); } }
  // corners of the top light and of the storey over the shops are cut off
  for (const [y, on] of [[ST.glass[2][1], true], [ST.mezz[1], o.mezz ?? true]] as const) if (on && w > 1.3) for (const e of [0, 1]) { const c: Pt2[] = e ? [[w - cut, y], [w, y - cut], [w, y]] : [[0, y - cut], [cut, y], [0, y]]; q.prism(m, c, 0, 0.09); }
  if (o.mezz ?? true) light(ST.mezz[0], ST.mezz[1], black, 0.02, Math.max(1, Math.round(w / 1.2)), 2);
  // parapet with drafted fields and little figures at its ends, window band with diamond panes, moulded ledge
  q.box(m, 0, w, 19.15, 20.85, 0, 0.09); panel(q, m, 0.4, w - 0.4, 19.55, 20.45, 0.09, 0.08, 0.03); panel(q, m, 0.55, w - 0.55, 19.7, 20.3, 0.09, 0.06, 0.03); q.run([[-0.06, 0.08], [w + 0.06, 0.08]], [[0, 20.62], [0.07, 20.68], [0.12, 20.8], [0, 20.88]], m); q.detail(0.08, () => { for (const e of [0.2, w - 0.2]) { q.ball('#cfcac4', [e, 20.05, 0.12], [0.1, 0.22, 0.09], 7); q.ball('#cfcac4', [e, 20.35, 0.14], [0.09, 0.1, 0.09], 7); q.ball('#cfcac4', [e + 0.05, 19.78, 0.14], [0.08, 0.1, 0.1], 6); } });
  light(ST.top[0], ST.top[1], 'sash#d4d2cd', 0.03, Math.max(1, Math.round(w / 1.0)), 1); q.box('sash#d4d2cd', 0, w, 22.1, 22.18, 0.03, 0.1); q.detail(0.05, () => { for (let k = 1; k < Math.round(w / 0.26); k++) q.box('sash#d4d2cd', k * 0.26 - 0.012, k * 0.26 + 0.012, 22.18, 22.95, 0.03, 0.06); if (s && w > 1.6) for (const e of [0.24, w - 0.24]) q.prism('#b9c4c6', [[e, 22.24], [e + 0.16, 22.56], [e, 22.88], [e - 0.16, 22.56]], 0.03, 0.09); });
  if (o.shop) { q.shop(o.shop as never, 0.02, w - 0.02, 0.12, ST.shop[1], 0.02, { frame: black, door: w > 2.4 }); q.box('#2a2b2c', 0, w, ST.shop[1], ST.mezz[0], 0, 0.06); if (o.board) letters(q, GOLD, o.board, w / 2, 4.2, 0.34, 0.065, w - 0.6, 0.02, true); }
}
/** white pillar with a panel of roses at the top */
function pillar(q: Part, a: number, b: number, y0 = -1, rose = true): void {
  const { wall: m } = BRU; q.box(m, a, b, y0, 23.4, -0.05, 0.14); for (let y = 1.2; y < 19; y += 1.5) if (y > y0) q.box('#bcb7b2', a, b, y, y + 0.02, 0.13, 0.143); q.box('#a99c92', a - 0.01, b + 0.01, Math.max(y0, -1), 0.45, -0.05, 0.17);
  if (rose) { panel(q, m, a + 0.05, b - 0.05, 18.7, 23.3, 0.14, 0.05, 0.04); const w = b - a; q.detail(0.1, () => { for (let k = 0; k < 9; k++) for (const e of w > 0.8 ? [-0.24, 0.02, 0.26] : [-0.12, 0.13]) rosette(q, '#cbc6c0', (a + b) / 2 + e + (k % 2) * 0.05, 19.0 + k * 0.5, 0.15, 0.13); }); }
}
const lace = (q: Part, a: number, b: number): void => q.detail(0.12, () => { const n = Math.max(1, Math.round((b - a) / 0.42)); for (let k = 0; k < n; k++) { const x = a + ((k + 0.5) * (b - a)) / n; q.arc('#cbc6c0', x, 23.82, 0.1, 0.17, 0.2, 0.34, 0, Math.PI * 2, 9); q.arc('#cbc6c0', x, 23.58, 0.07, 0.12, 0.22, 0.3, 0, Math.PI * 2, 8); } });
const put = (q: Part, x: number, w: number, o: Parameters<typeof stack>[2]): void => { const t = new Part(); stack(t, w, o); q.add(t, x, 0, 0); const m = BRU.wall; q.box(m, x, x + w, 7.8, 8.8, 0, 0.12); };
const awning = (q: Part, a: number, b: number, m: Mat, m2?: Mat): void => { const n = m2 ? Math.round((b - a) / 0.16) : 1; for (let i = 0; i < n; i++) { const u = a + ((b - a) * i) / n, v = a + ((b - a) * (i + 1)) / n, c = m2 && i % 2 ? m2 : m; q.quad(c, [u, 2.45, 1.5], [v, 2.45, 1.5], [v, 3.55, 0.08], [u, 3.55, 0.08]); q.quad(c, [u, 3.54, 0.08], [v, 3.54, 0.08], [v, 2.44, 1.5], [u, 2.44, 1.5], 0.7); q.quad(c, [u, 2.22, 1.5], [v, 2.22, 1.5], [v, 2.46, 1.5], [u, 2.46, 1.5]); } };
/** corner cut round: chord points on the plane of the right-hand line, the left-hand line runs up to the corner in direction (c, s) */
const R = 1.75, TURN = (84 * Math.PI) / 180, T = R * Math.tan(TURN / 2);
const bruCorner = (q: Part): void => {
  const n = 5, cx = T, cz = -R, at = (i: number): Pt2 => { const t = Math.PI / 2 + TURN * (1 - i / n); return [cx + R * Math.cos(t), cz + R * Math.sin(t)]; };
  for (let i = 0; i < n; i++) q.on(at(i), at(i + 1), (t, l) => { t.flat('#3a4448', -0.02, l + 0.02, 0, 23.3, -0.06); stack(t, l, { side: false }); t.box(BRU.wall, -0.02, l + 0.02, 7.8, 8.8, -0.05, 0.1); t.box(BRU.wall, -0.02, l + 0.02, 22.9, 24.0, -0.05, 0.12); if (i === 1 || i === 2 || i === 3) t.shop('fashion', 0.02, l - 0.02, 0.12, 3.0, 0.02, { frame: BRU.black, door: i === 2 }); else { t.flat('#5c5f5e', 0, l, 0, 3.0, 0.02); t.shop('fashion', 0.05, l - 0.05, 0.6, 3.0, 0.03, { frame: BRU.black }); } t.box('#24282a', -0.02, l + 0.02, 3.0, 3.75, -0.05, 0.08); t.box('#1d1e1f', -0.03, l + 0.03, 3.75, 4.85, -0.05, 0.1); t.box(BRU.bronze, -0.02, l + 0.02, 0, 0.35, -0.05, 0.08); });
  ['Stil', 'gere', 'cht'].forEach((s, i) => q.on(at(i + 1), at(i + 2), (t, l) => letters(t, GOLD, s, l / 2, 4.3, 0.5, 0.105, l + 0.02, 0.03, true)));
  q.on(at(1), at(4), (t, l) => { awning(t, -0.1, l + 0.1, '#2b2b2d', '#dcd9d3'); });
};
const bruLeft = from((q) => { const L = BRU.left, e = L - T; q.wall(BRU.wall, 0, 0.75, -1, 23.6, [], 0); pillar(q, 0, 0.8); pillar(q, e - 0.72, e); put(q, 0.8, e - 1.52, { shop: 'fashion', board: 'Möbelstoffe' }); awning(q, 0.75, e - 0.7, '#2b2b2d', '#dcd9d3'); lace(q, 0, L); number(q, 0.4, 4.4, '17', '#e8e6e0', 0.15); });
const bruFirst = from((q) => { const L = BRU.first, a = T, P = [a + 0.65, a + 0.65 + (L - a - 0.65 - 0.7) / 2]; bruCorner(q); pillar(q, a, a + 0.65); const w = (L - a - 0.65 - 0.65 * 2) / 2; put(q, P[0], w, { shop: 'fashion', board: 'Dekorstoffe' }); pillar(q, P[0] + w, P[0] + w + 0.65); put(q, P[0] + w + 0.65, w, { shop: 'jewelry' }); pillar(q, L - 0.65, L); awning(q, P[0] - 0.05, P[0] + w + 0.05, '#2b2b2d', '#dcd9d3'); awning(q, P[0] + w + 0.6, L - 0.6, '#b7a78c'); lace(q, 0, L); });
const bruMid = from((q) => {
  const L = BRU.mid, m = BRU.wall, u = (L - 0.9) / 3, dark = '#33342f';
  // ground storey and the one above stand forward and carry couples of stone figures
  const kinds: Array<[string, string]> = [['jewelry', 'HOVIS'], ['jewelry', 'UHREN'], ['florist', 'BLUMEN']];
  for (let k = 0; k < 3; k++) { const x = 0.45 + k * u, w = u - 0.8; q.add(((t) => { t.shop(kinds[k][0] as never, 0, w, 0.12, 3.3, 0.02, { frame: BRU.black, door: true }); t.box(dark, 0, w, 3.3, 4.85, 0, 0.08); letters(t, GOLD, kinds[k][1], w / 2, 4.08, 0.36, 0.085, w - 1, 0.02, true); t.pane({ x: w / 2, w, lo: 4.85, hi: 7.4 }, 0.02, BRU.black, 4, 2, 0.06, GLASS); for (const e of [0, 1]) t.prism(m, e ? [[w - 0.32, 7.4], [w, 7.08], [w, 7.4]] : [[0, 7.08], [0.32, 7.4], [0, 7.4]], 0, 0.12); return t; })(new Part()), x + 0.4, 0, 0.1); }
  for (let k = 0; k <= 3; k++) { const x = 0.45 + k * u; q.box(m, x - 0.4, x + 0.4, -1, 7.42, 0, 0.32); q.box('#a99c92', x - 0.42, x + 0.42, -1, 0.45, 0, 0.36); }
  q.box(m, 0, L, 7.4, 8.0, 0, 0.3); q.run([[0, 0], [0, 0.3], [L, 0.3], [L, 0]], [[0, 7.9], [0.08, 7.94], [0.1, 8.1], [0.24, 8.2], [0.26, 8.38], [-0.3, 8.42]], m);
  for (let k = 0; k <= 3; k++) { const x = 0.45 + k * u; q.box(m, x - 0.45, x + 0.45, 8.38, 8.52, 0, 0.5); statue(q, '#d0ccc6', x - 0.2, 8.5, 0.28, 1.75, 3 + k); statue(q, '#d0ccc6', x + 0.22, 8.5, 0.24, 1.55, 11 + k * 3); }
  // slim pillars through three storeys, three lights between each pair of broad ones
  for (let k = 0; k < 3; k++) { const x0 = 0.45 + k * u + 0.42, w = (u - 0.84 - 0.6) / 3; for (let j = 0; j < 3; j++) { const x = x0 + j * (w + 0.3); for (const [i, [a, b]] of ST.glass.entries()) { q.pane({ x: x + w / 2, w, lo: a, hi: b }, 0.02, BRU.black, 1, 2, 0.06, GLASS); if (i < 2) q.box('#c9c4bf', x, x + w, b, ST.glass[i + 1][0], 0, 0.05); } if (j < 2) { q.box(m, x + w, x + w + 0.3, 8.4, 19.4, -0.05, 0.12); } }
    q.add(((t) => { const W = u - 0.84, m2 = 'sash#d4d2cd'; t.box(m, 0, W, 19.15, 20.85, 0, 0.09); panel(t, m, 0.4, W - 0.4, 19.6, 20.4, 0.09, 0.08, 0.03); t.pane({ x: W / 2, w: W, lo: 20.85, hi: 22.95 }, 0.03, m2, 4, 1, 0.06, GLASS); t.box(m2, 0, W, 22.1, 22.18, 0.03, 0.1); t.run([[0, 0.08], [W, 0.08]], [[0, 20.62], [0.07, 20.68], [0.12, 20.8], [0, 20.88]], m); t.detail(0.05, () => { for (let i = 1; i < W / 0.26; i++) t.box(m2, i * 0.26 - 0.012, i * 0.26 + 0.012, 22.18, 22.95, 0.03, 0.06); }); return t; })(new Part()), x0, 0, 0); }
  for (let k = 0; k <= 3; k++) { const x = 0.45 + k * u; pillar(q, x - 0.42, x + 0.42, 8.4); }
  // clock over the middle shop
  { const x = 0.45 + u * 2, y = 4.3; q.limb('iron#23262a', [x, y + 0.55, 0.3], [x, y + 0.55, 1.15], 0.03, 0.03, 5); const t = new Part(); t.arc('iron#23262a', 0, y, 0.44, 0.52, -0.12, 0.12, 0, Math.PI * 2, 24); const o: Pt2[] = Array.from({ length: 24 }, (_, i): Pt2 => [Math.cos((i * Math.PI) / 12) * 0.45, y + Math.sin((i * Math.PI) / 12) * 0.45]); t.prism('#ecebe4', o, -0.08, 0.08); for (const e of both) t.on([-e * 0.5, e * 0.085], [e * 0.5, e * 0.085], (p) => { p.detail(0.04, () => { for (let k = 0; k < 12; k++) { const a = (k * Math.PI) / 6; p.limb(DARK, [0.5 + Math.cos(a) * 0.36, y + Math.sin(a) * 0.36, 0.01], [0.5 + Math.cos(a) * 0.42, y + Math.sin(a) * 0.42, 0.01], 0.012, 0.012, 4); } p.limb(DARK, [0.5, y, 0.015], [0.62, y + 0.2, 0.015], 0.016, 0.012, 4); p.limb(DARK, [0.5, y, 0.015], [0.38, y - 0.3, 0.015], 0.014, 0.01, 4); }); }); q.add(t, x, 0, 0.8, Math.PI / 2); }
  lace(q, 0, L); number(q, 0.45 + u, 3.4, '4', undefined, 0.33);
});
const bruLast = from((q) => { const L = BRU.last, w = (L - 0.65 * 3) / 2; for (const x of [0, 0.65 + w, L - 0.65]) pillar(q, x, x + 0.65); put(q, 0.65, w, { shop: 'antiques', board: 'ANTIQUITÄTEN' }); put(q, 1.3 + w, w, { shop: 'fashion' }); awning(q, 0.65, 0.65 + w, '#a8644c', '#c9a48c'); lace(q, 0, L); { const x = 0.65 + w + 0.32; q.box('#e4e1d8', x - 0.04, x + 0.04, 3.5, 4.3, 0.2, 1.5); q.box('iron#23262a', x - 0.02, x + 0.02, 4.3, 4.36, 0, 1.5); } });
const bruEnd = from((q) => { const L = BRU.corner; q.box(BRU.wall, 0, L, -1, 23.6, -0.05, 0.05); q.add(((t) => { stack(t, L - 0.1, { side: false, shop: 'fashion' }); t.box(BRU.wall, 0, L - 0.1, 7.8, 8.8, 0, 0.1); return t; })(new Part()), 0.05, 0, 0.05); });
const bruRight = from((q) => { const L = BRU.right; pillar(q, 0, 0.75); pillar(q, L - 0.95, L); put(q, 0.75, L - 1.7, { shop: 'fashion' }); lace(q, 0, L); number(q, L - 0.5, 4.4, '18', '#e8e6e0', 0.15); q.box('#1b1b1c', L - 1.3, L - 1.18, 6.1, 6.75, 0.25, 1.9); upright(q, '#ecebe6', '1010', L - 1.24, 1.05, 6.42, 0.01, 0); });

export const pieces = { plankenLeoD: leoD, plankenLeoP: leoP, plankenLeoS: leoS, plankenKetS: ketS, plankenKetP: ketP, plankenKetD: ketD, plankenAshlar: ashlar, plankenHeiP: heiP, plankenHeiS: heiS, plankenBruLeft: bruLeft, plankenBruFirst: bruFirst, plankenBruMid: bruMid, plankenBruLast: bruLast, plankenBruEnd: bruEnd, plankenBruRight: bruRight };

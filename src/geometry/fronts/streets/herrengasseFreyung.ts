import type { Pt2 } from '../../../types';
import { pilaster, reclining } from '../../heroes/eastKit';
import { crownedShield } from '../../heroes/edgeKit';
import type { Part } from '../../heroes/iconicKit';
import { frame as panel, scroll } from '../../heroes/palaceKit';
import { festoon, leaf, mask, rosette, vase } from '../../heroes/ringOrnament';
import { balcony } from '../../landmarks/arkaden/house';
import type { DisplayTile } from '../../shopRooms';
import { GOLD } from '../plan';
import { each, from, ground, leaves, letters, way, type Hole } from './herrengassePieces';
import { flatArch } from './josefsplatzPieces';

/** Houses on the Freyung: Palais Hardegg (no. 1), the corner of the Teinfaltstraße, the bank building with the constitutional court and the Kunstforum (no. 8). */
type Kind = Exclude<DisplayTile, 'vacant'>;
const both = [-1, 1] as const;

// ---------------------------------------------------------------- Freyung 1, Palais Hardegg

export const HAR = { wall: '#b6c7bc', rough: '#b2c4b8', trim: '#dcd7ca', stone: '#d3cdbd', foot: '#aaa292', sash: 'sash#e6e5df', length: 30.76, axes: [2.6, 5.65, 8.7, 11.75, 15.45, 19.15, 22.2, 25.25, 28.3], side: 58.06 } as const;
const D = HAR, SIDE = Array.from({ length: 17 }, (_, i) => 2.7 + i * 3.29);
export const hardeggSide: readonly number[] = SIDE;
/** opening from the pavement to a flat arch: shop below, a low window over the board */
function bothFloors(q: Part, x: number, kind: Kind, door: boolean, wood: string): void {
  const h = 0.92; q.box(wood, x - h, x + h, 3.35, 3.82, -0.26, -0.12); q.box(wood, x - h, x + h, -1, 0.35, -0.3, -0.14);
  q.shop(kind, x - h, x + h, door ? 0.04 : 0.35, 3.35, -0.2, { frame: wood, door }); q.casement({ x, w: h * 2, lo: 3.84, hi: 5.15 }, -0.22, D.sash, 2, 2); flatArch(q, D.stone, x, h, 5.15, 0.24, -0.24, 0.01);
}
function harGround(q: Part, L: number, X: readonly number[], gate: number | null, kinds: (i: number) => [Kind, boolean, string]): void {
  const m = D.trim;
  ground(q, { length: L, top: 5.95, wall: D.stone, trim: m, foot: [0.95, 0.1, D.foot], course: 0.5, len: 1.3, deep: 0.06, holes: X.map((x, i): Hole => (i === gate ? { x, w: 2.75, lo: -1, hi: 5.2, arch: true, as: 'none', open: true, ring: 0.24, wedge: 0.4, half: 1.72 } : { x, w: 1.84, lo: -1, hi: 5.15, as: 'none', open: true, ring: 0.05 })) });
  X.forEach((x, i) => { if (i !== gate) { bothFloors(q, x, ...kinds(i)); q.prism(m, [[x - 0.17, 5.14], [x + 0.17, 5.14], [x + 0.25, 5.8], [x - 0.25, 5.8]], 0, 0.12); for (const s of both) q.prism(D.stone, ((o: Pt2[]) => (s > 0 ? o : o.reverse()))([[x + s * 0.5, 5.18], [x + s * 0.78, 5.12], [x + s * 1.02, 5.66], [x + s * 0.64, 5.78]]), 0, 0.09); } });
  if (gate !== null) { const x = X[gate], sp = 5.2 - 1.375; for (const [a, b, d] of [[0, 0.12, 0.06], [0.12, 0.24, 0.12]]) { q.arc(m, x, sp, 1.375 + a, 1.375 + b, 0, d, 0, Math.PI, 20); for (const s of both) q.box(m, x + (s < 0 ? -1.375 - b : 1.375 + a), x + (s < 0 ? -1.375 - a : 1.375 + b), -1, sp, 0, d); } way(q, x, 2.75, sp, -0.3, -8, { m: '#c9bfa8' }); for (const s of both) q.box('sash#2a2522', x + s * 1.33 - 0.05, x + s * 1.33 + 0.05, 0.02, sp, -1.6, -0.35); scroll(q, m, x, 5.0, 5.9, 0, 0.4, 0.36); }
}
/** carved band of rings and leaves between the ground floor and the sills, and the finer one above the windows */
function harBands(q: Part, L: number, skip: Pt2[]): void {
  const n = Math.round(L / 0.42); q.box(D.trim, 0, L, 6.22, 6.98, 0, 0.1);
  q.detail(0.05, () => { for (let i = 0; i < n; i++) { const x = ((i + 0.5) * L) / n; if (skip.some(([a, b]) => x > a && x < b)) continue; q.arc(D.trim, x, 6.6, 0.12, 0.19, 0.1, 0.14, 0, Math.PI * 2, 8); q.ball(D.trim, [x + L / n / 2, 6.6, 0.1], [0.05, 0.24, 0.04], 4); } });
  q.detail(0.06, () => { for (let i = 0; i < n; i++) { const x = ((i + 0.5) * L) / n; leaf(q, D.trim, [x - 0.12, 11.86], [x + 0.14, 12.04], 0.17, 0.06, 0.05, 0.03, true); leaf(q, D.trim, [x - 0.14, 23.1], [x + 0.14, 23.44], 0.24, 0.05, 0.06, 0.04, true); } });
}
/** balcony of stone on pairs of brackets, pierced front */
function stoneBalcony(q: Part, x: number, half: number, y: number, d: number): void {
  const m = D.trim; balcony(q, { x0: x - half, x1: x + half, y, d, m, rail: 'bars', iron: m, h: 0.7, at: [], sides: false });
  q.box(m, x - half + 0.05, x + half - 0.05, y, y + 0.72, d - 0.2, d - 0.06, true); q.run([[x - half, 0], [x - half, d], [x + half, d], [x + half, 0]], [[-0.24, y + 0.7], [0, y + 0.7], [0.05, y + 0.76], [0.05, y + 0.84], [-0.24, y + 0.86], [-0.24, y + 0.7]], m); for (const s of both) q.box(m, Math.min(x + s * half, x + s * (half - 0.14)), Math.max(x + s * half, x + s * (half - 0.14)), y, y + 0.72, 0, d - 0.06);
  for (const s of both) q.box(m, x + s * (half - 0.16) - 0.19, x + s * (half - 0.16) + 0.19, y, y + 0.92, d - 0.32, d + 0.03, true);
  q.detail(0.05, () => { const k = Math.round((half * 2 - 0.8) / 0.36); for (let i = 0; i < k; i++) { const u = x - half + 0.4 + ((i + 0.5) * (half * 2 - 0.8)) / k; q.arc(m, u, y + 0.36, 0.1, 0.16, d - 0.06, d - 0.02, 0, Math.PI * 2, 8); q.flat('#6e6a60', u - 0.09, u + 0.09, y + 0.27, y + 0.45, d - 0.055); } });
  for (const s of both) for (const e of [0.35, 0.78]) scroll(q, m, x + s * (half - e), y - 1.0, y - 0.2, 0, d * 0.85, 0.26);
}
const harMain = from((q) => {
  const L = D.length, X = D.axes, m = D.trim, c = X[4], shops: Array<[Kind, boolean, string]> = [['bags', true, 'sash#2a2623'], ['bags', false, 'sash#d8d6cf'], ['bags', false, 'sash#d8d6cf'], ['tobacco', true, 'sash#25221f'], ['cafe', false, ''], ['cafe', false, 'sash#3a2a20'], ['cafe', true, 'sash#3a2a20'], ['cafe', false, 'sash#3a2a20'], ['cafe', false, 'sash#3a2a20']];
  harGround(q, L, X, 4, (i) => shops[i]); harBands(q, L, [[X[0] - 1.8, X[0] + 1.8], [c - 2.5, c + 2.5], [X[8] - 1.8, X[8] + 1.8]]);
  letters(q, GOLD, 'Chic', X[0], 3.6, 0.42, -0.02, 1.7, 0.05); letters(q, 'metal#8f9294', 'LEDERWAREN', (X[1] + X[2]) / 2, 3.6, 0.42, 0.09, 4.6, 0.06, false); q.box('#dedbd0', X[3] - 0.92, X[3] + 0.92, 3.34, 3.86, -0.1, 0.04); letters(q, '#23211f', 'TABAK', X[3], 3.6, 0.36, 0.04, 1.4, 0.05, false); q.box('metal#b89b55', X[6] - 0.9, X[6] + 0.9, 3.3, 3.85, -0.1, 0.07); letters(q, '#3a2f1c', 'STADTCAFÉ', X[6], 3.58, 0.3, 0.07, 1.6, 0.02, false);
  q.box('#f0ede4', c - 2.1, c - 1.8, 4.75, 5.02, 0.06, 0.1); q.text('#2a2826', '1', c - 1.95, 4.8, 0.18, 0.1, 0, 6.4, true);
  stoneBalcony(q, c, 2.35, 6.12, 1.15); for (const i of [0, 8]) { stoneBalcony(q, X[i], 1.65, 6.12, 1.05); stoneBalcony(q, X[i], 1.5, 11.85, 0.75); }
  // great window over the gate between pilasters, a gable with a head in it
  for (const s of both) pilaster(q, m, c + s * 1.75, 0.5, 7.05, 10.85, 0, 0.16, 'corinthian'); q.run([[c - 2.1, 0], [c + 2.1, 0]], [[0, 10.85], [0.2, 10.88], [0.22, 11.15], [0.36, 11.25], [0.42, 11.36], [0, 11.42]], m);
  for (const s of both) q.prism(m, ((o: Pt2[]) => (s > 0 ? o : o.reverse()))([[c + s * 2.2, 11.36], [c + s * 2.2, 11.52], [c, 12.6], [c, 12.4]]), 0, 0.42); q.prism(m, [[c - 2, 11.38], [c + 2, 11.38], [c, 12.4]], 0, 0.08); q.detail(0.12, () => mask(q, m, c, 11.95, 0.3, 0.72)); q.ball(m, [c, 11.95, 0.1], [0.44, 0.56, 0.2], 12);
  for (const i of [0, 8]) for (const s of both) pilaster(q, m, X[i] + s * 1.2, 0.36, 7.05, 10.75, 0, 0.12, 'ionic');
  q.detail(0.12, () => { rosette(q, m, c, 22.62, 0.1, 0.24, 0.1); for (const s of both) leaf(q, m, [c + s * 0.2, 22.6], [c + s * 0.85, 22.5], 0.26, 0.08, 0.08, 0.05, true); });
  each(q, 'har key', X.filter((_, i) => i !== 4), (p) => p.detail(0.1, () => { rosette(p, m, 0, 10.42, 0.06, 0.13, 0.07); for (const s of both) leaf(p, m, [s * 0.12, 10.42], [s * 0.62, 10.4], 0.17, 0.05, 0.05, 0.03, true); }));
});
const harSide = from((q) => { harGround(q, D.side, SIDE, null, (i) => [i % 5 === 3 ? 'restaurant' : 'art', i % 5 === 3, 'sash#3a322b']); harBands(q, D.side, []); });

// ---------------------------------------------------------------- Teinfaltstraße 1

export const TEI = { wall: '#c8baa2', trim: '#cfc2ac', sash: 'sash#5a3028', length: 9.31, axes: [2.2, 5.3, 7.95], corner: 3.82, side: 8.07 } as const;
const T = TEI;
const corbel = (p: Part): void => { scroll(p, T.trim, 0, 21.4, 22.32, 0.05, 0.66, 0.36); p.box(T.trim, -0.22, 0.22, 22.18, 22.36, 0, 0.74); };
/** ledge of the roof over a stretch from a to b */
const teiLedge = (q: Part, a: number, b: number): void => q.run([[a, 0], [b, 0]], [[0, 22.3], [0.74, 22.32], [0.8, 22.42], [0.84, 22.5], [0.96, 22.62], [1.0, 22.76], [1.0, 22.82], [-0.5, 22.92]], T.trim);
const teiPost = (p: Part): void => {
  const m = T.trim, w = 0.72;
  p.box(m, -w / 2 - 0.06, w / 2 + 0.06, 0, 5.3, 0, 0.13); panel(p, m, -w / 2 + 0.02, w / 2 - 0.02, 2.95, 5.0, 0.13, 0.06, 0.04); p.detail(0.1, () => { p.box(m, -w / 2 - 0.12, w / 2 + 0.12, 5.35, 6.0, 0, 0.28); rosette(p, m, 0, 5.68, 0.28, 0.2, 0.08); });
  p.box(m, -w / 2 - 0.1, w / 2 + 0.1, 6.5, 8.05, 0, 0.24); panel(p, m, -w / 2 + 0.03, w / 2 - 0.03, 6.75, 7.85, 0.24, 0.05, 0.03); p.run([[-w / 2 - 0.1, 0], [w / 2 + 0.1, 0]], [[0.24, 8.0], [0.3, 8.03], [0.3, 8.14], [0, 8.18]], m);
  p.box(m, -w / 2, w / 2, 8.1, 14.1, 0, 0.15); p.detail(0.07, () => { for (let i = 0; i < 5; i++) p.box(m, -w / 2 + 0.05 + i * 0.145, -w / 2 + 0.11 + i * 0.145, 8.7, 13.95, 0.15, 0.19); });
  p.box(m, -w / 2 - 0.05, w / 2 + 0.05, 14.1, 14.75, 0, 0.24); for (const s of both) scroll(p, m, s * w * 0.5, 14.3, 14.75, 0.1, 0.24, 0.22); p.detail(0.1, () => { for (let i = -1; i < 2; i++) leaf(p, m, [i * 0.18, 14.1], [i * 0.2, 14.5], 0.2, 0.24, 0.06, 0, true); p.box(m, -w / 2, w / 2, 14.85, 15.7, 0, 0.2); rosette(p, m, 0, 15.3, 0.2, 0.22, 0.08); });
  p.box(m, -w / 2 - 0.05, w / 2 + 0.05, 16.45, 17.4, 0, 0.2); p.box(m, -w / 2, w / 2, 17.4, 21.2, 0, 0.11); p.detail(0.08, () => { for (let i = 0; i < 6; i++) p.ball(m, [0, 20.7 - i * 0.2, 0.12], [0.11 - i * 0.013, 0.11, 0.06], 5); });
  corbel(p); p.box('#1f1d1b', -0.42, 0.42, 0.85, 2.75, 0.13, 0.2); p.box('#e4e2da', -0.33, 0.33, 0.95, 2.65, 0.2, 0.205); p.detail(0.05, () => { p.flat('#7f9aa0', -0.27, 0.27, 1.5, 2.55, 0.207); p.flat('#3a3f41', -0.2, 0.2, 1.1, 1.16, 0.207); p.flat('#3a3f41', -0.2, 0.12, 1.24, 1.3, 0.207); });
};
/** hoods, shells and sills of one axis */
const teiWindow = (p: Part): void => {
  const m = T.trim, h = 0.74, swing = (y: number, half: number, rise: number, d: number) => { const n = 12, at = (i: number): Pt2 => { const t = (2 * i) / n - 1, a = Math.min(1, Math.max(0, (0.85 - Math.abs(t)) / 0.6)); return [t * half, y + rise * a * a * (3 - 2 * a)]; }; for (const [lo, hi, z] of [[0, 0.1, d * 0.5], [0.1, 0.24, d]]) for (let i = 0; i < n; i++) { const [a, b] = [at(i), at(i + 1)]; p.prism(m, [[a[0], a[1] + lo], [b[0], b[1] + lo], [b[0], b[1] + hi], [a[0], a[1] + hi]], 0, z); } };
  swing(9.98, h + 0.42, 0.72, 0.44); p.box(m, -h - 0.1, h + 0.1, 9.66, 10.0, 0, 0.07); p.ball(m, [0, 10.36, 0.12], [0.34, 0.2, 0.14], 10);
  p.detail(0.1, () => { palm(p, 0, 10.2, 0.3); for (const s of both) { leaf(p, m, [s * 0.1, 9.84], [s * 0.66, 9.8], 0.2, 0.07, 0.07, 0.04, true); scroll(p, m, s * 0.42, 10.4, 10.86, 0.1, 0.3, 0.2); } palm(p, 0, 10.85, 0.42); });
  p.run([[-h - 0.24, 0], [h + 0.24, 0]], [[0, 11.4], [0.15, 11.42], [0.18, 11.54], [0, 11.6]], m); p.box(m, -h, h, 11.05, 11.4, 0, 0.06);
  for (const s of both) { p.prism(m, ((o: Pt2[]) => (s > 0 ? o : o.reverse()))([[s * (h + 0.3), 15.06], [s * (h + 0.3), 15.2], [s * 0.42, 15.56], [s * 0.42, 15.38]]), 0, 0.26); p.detail(0.1, () => { scroll(p, m, s * 0.42, 15.2, 15.66, 0, 0.28, 0.2); leaf(p, m, [s * 0.12, 14.6], [s * 0.6, 14.72], 0.2, 0.05, 0.06, 0.04, true); }); } p.run([[-h - 0.32, 0], [h + 0.32, 0]], [[0, 14.92], [0.2, 14.94], [0.24, 15.04], [0, 15.08]], m); p.detail(0.12, () => mask(p, m, 0, 15.35, 0.14, 0.46));
  swing(20.0, h + 0.3, 0.42, 0.4); p.detail(0.1, () => { rosette(p, m, 0, 19.86, 0.05, 0.2, 0.1); for (const s of both) leaf(p, m, [s * 0.18, 19.8], [s * 0.62, 19.66], 0.22, 0.04, 0.07, 0.05, true); });
  p.run([[-h - 0.22, 0], [h + 0.22, 0]], [[0, 16.72], [0.12, 16.74], [0.16, 16.84], [0, 16.88]], m);
};
function palm(p: Part, x: number, y: number, h: number): void { for (let i = -2; i <= 2; i++) leaf(p, T.trim, [x, y], [x + Math.sin(i * 0.5) * h, y + Math.cos(i * 0.5) * h], h * 0.3, 0.14, 0.07, 0, true); }
function teiShops(q: Part, L: number, X: readonly number[], w = 1.75): void {
  const m = T.wall, black = '#1f1d1b'; q.wall(m, 0, L, -1, 6.4, X.map((x) => ({ x, w, lo: -1, hi: 5.0 })), 0, 0.34);
  q.detail(0.03, () => { for (let y = 0.8; y < 5.2; y += 0.55) { const e = [0, ...X.flatMap((x) => [x - w / 2, x + w / 2]), L]; for (let i = 0; i < e.length; i += 2) q.box('#a39883', e[i], e[i + 1], y - 0.012, y + 0.012, 0, 0.004); } });
  X.forEach((x, i) => { const [a, b] = [x - w / 2, x + w / 2], door = L === T.corner; q.flat(black, a, b, -1, 5, -0.33); q.shop('beauty', a + 0.05, b - 0.05, door ? 0.04 : 0.6, 2.72, -0.16, { frame: black, door, unit: [0, L] }); if (!door) { q.box(black, a, b, -1, 0.58, -0.3, -0.12); q.detail(0.03, () => { for (let k = 0; k < 6; k++) q.box('metal#4b4845', a + 0.1, b - 0.1, 0.02 + k * 0.09, 0.05 + k * 0.09, -0.12, -0.1); }); } q.box('#262422', a, b, 2.72, 3.2, -0.2, 0.02); letters(q, '#dedcd6', 'bständig', x, 2.96, 0.3, 0.02, w - 0.3, 0.012, false); q.shop('beauty', a + 0.05, b - 0.05, 3.2, 4.95, -0.16, { frame: black, unit: [0, L] }); });
  q.run([[0, 0], [L, 0]], [[0, 5.3], [0.06, 5.32], [0.06, 5.42], [0, 5.44]], T.trim);
}
function teiRail(q: Part, a: number, b: number): void { const m = '#dcd9d0'; q.box(T.wall, a, b, 22.7, 22.95, -0.5, 0.1, true); q.balustrade(m, a, b, 22.93, 0.85, -0.1, 0.27, 0.2); }
const teiMain = from((q) => {
  const L = T.length, m = T.trim, X = T.axes; teiShops(q, L, X); each(q, 'tei post', [0.45, 3.68], teiPost); each(q, 'tei window', [...X], teiWindow);
  // broken courses on the pier between the two middle windows, balcony before them
  q.detail(0.05, () => { for (let y = 8.4; y < 14.6; y += 0.52) q.box(m, 6.3, 6.95, y, y + 0.46, 0, 0.035); });
  const [a, b] = [4.0, 9.2]; q.run([[a, 0], [a + 0.1, 0.62], [5.0, 0.98], [6.1, 0.62], [7.1, 0.62], [8.2, 0.98], [b - 0.1, 0.62], [b, 0]], [[-0.7, 6.2], [-0.1, 6.24], [0, 6.36], [0.06, 6.5], [0.06, 6.66], [-0.9, 6.7]], m); q.run([[a, 0], [a + 0.1, 0.62], [5.0, 0.98], [6.1, 0.62], [7.1, 0.62], [8.2, 0.98], [b - 0.1, 0.62], [b, 0]], [[-0.24, 7.42], [0, 7.42], [0.04, 7.5], [0.02, 7.58], [-0.24, 7.58], [-0.24, 7.42]], m);
  for (const x of [4.15, 6.3, 6.9, 9.05]) q.box(m, x - 0.17, x + 0.17, 6.66, 7.45, 0.34, 0.66); for (const [u, v] of [[4.4, 6.1], [7.1, 8.8]]) for (let i = 0; i < 6; i++) { const t = (i + 0.5) / 6, x = u + (v - u) * t; q.baluster(m, x, 0.5 + 0.32 * (1 - Math.abs(2 * t - 1)), 6.68, 7.44, 0.1); }
  for (const x of [4.6, 6.0, 7.2, 8.6]) scroll(q, m, x, 5.45, 6.26, 0, 0.6, 0.34);
  // round gable that breaks through the ledge, cut open; two boys beside a great shield in it
  const c = 6.6, h0 = 2.55, r = 3.0, k = 24.8 - r, e = (t: number) => Math.acos(t / r);
  teiLedge(q, 0, c - h0); teiLedge(q, c + h0, L); each(q, 'tei corbel', [1.25, 2.05, 2.85], corbel); q.box(T.wall, c - h0, c + h0, 21.0, 23.9, -0.5, 0.05); q.run([[c - h0, 0], [c + h0, 0]], [[-0.4, 23.9], [0.05, 23.9], [0.1, 24.0], [-0.4, 24.04]], m);
  for (const s of both) { const [f, g] = [e(h0 + 0.1), e(0.85)]; for (const [i, o, d] of [[0.42, 0.24, 0.55], [0.24, 0.1, 0.85], [0.1, 0, 1.02]]) q.arc(m, c, k, r - i, r - o, -0.4, d, s > 0 ? f : Math.PI - g, s > 0 ? g : Math.PI - f, 12); q.box(m, Math.min(c + s * h0, c + s * (h0 + 0.3)), Math.max(c + s * h0, c + s * (h0 + 0.3)), 22.76, 23.5, -0.4, 0.95); }
  crownedShield(q, m, c, 20.35, 0.3, 3.3); q.detail(0.2, () => { for (const s of both) { q.arc(m, c + s * 1.65, 21.7, 0.3, 0.52, 0.05, 0.5, 0, Math.PI * 2, 14); q.arc(m, c + s * 1.65, 21.7, 0, 0.17, 0.05, 0.56, 0, Math.PI * 2, 8); q.arc(m, c + s * 2.3, 21.2, 0.14, 0.28, 0.05, 0.36, 0, Math.PI * 2, 10); leaf(q, m, [c + s * 1.5, 21.1], [c + s * 0.8, 20.5], 0.4, 0.1, 0.12, s * 0.1, true); leaf(q, m, [c + s * 1.9, 21.2], [c + s * 2.7, 20.8], 0.36, 0.1, 0.12, s * 0.1, true); reclining(q, m, c + s * 1.75, 22.3, 0.35, 1.35, s); } });
  teiRail(q, 0.2, 3.1);
});
const teiCorner = from((q) => { const L = T.corner; teiShops(q, L, [1.7]); each(q, 'tei post', [0.42, 3.3], teiPost); each(q, 'tei window', [1.7], teiWindow); each(q, 'tei corbel', [1.2, 2.2], corbel); teiRail(q, 0.75, L); });
/** round corner with deep joints */
const teiRound = from((q) => { const L = 1.47, m = T.trim; q.wall(T.wall, 0, L, -1, 22.4, [], 0, 0.1); for (let y = 0.6, i = 0; y < 20.6; y += 0.62, i++) if (Math.abs(y - 5.8) > 0.6 && Math.abs(y - 15.8) > 0.8) q.box(T.wall, 0, L, y, y + 0.55, 0, 0.09); each(q, 'tei corbel', [L / 2], corbel); q.box(m, 0, L, 22.8, 23.6, -0.3, 0.1); });
const teiSide = from((q) => { const X = [2.1, 5.6]; teiShops(q, T.side, X); each(q, 'tei post', [0.45, 3.85, 7.6], teiPost); each(q, 'tei window', X, teiWindow); each(q, 'tei corbel', [1.4, 2.7, 4.8, 6.4], corbel); teiRail(q, 0.2, T.side - 0.1); });

// ---------------------------------------------------------------- Freyung 8, bank building of 1921

export const KUF = { wall: '#d2cabd', trim: '#d6cfc2', stone: '#d8d3c8', dark: '#2f3335', sash: 'sash#e8e8e3', length: 39.7, axes: [5.15, 11.55, 15.7, 19.85, 24, 28.15, 34.55], art: 37.4, artAxes: Array.from({ length: 8 }, (_, i) => 5.2 + i * 4.13), low: 47.74, lowAxes: Array.from({ length: 12 }, (_, i) => 2.5 + i * 3.886) } as const;
const K = KUF;
/** tall opening closed by a lattice of squares and rings before dark glass */
function lattice(q: Part, x: number, w: number, lo: number, hi: number, z: number): void {
  const m = 'sash#d8d6cc'; q.flat(K.dark, x - w / 2, x + w / 2, lo, hi, z); const mid = lo + (hi - lo) * 0.44, n = Math.round(w / 0.3), s = w / n, k = Math.round((hi - lo) / s), t = (hi - lo) / k;
  for (const y of [lo + 0.05, mid, hi - 0.05]) q.box(m, x - w / 2, x + w / 2, y - 0.06, y + 0.06, z, z + 0.12); for (const u of [-0.5, -1 / 6, 1 / 6, 0.5]) q.box(m, x + u * w - 0.05, x + u * w + 0.05, lo, hi, z, z + 0.1);
  q.detail(0.04, () => { for (let i = 1; i < n; i++) q.flat(m, x - w / 2 + i * s - 0.022, x - w / 2 + i * s + 0.022, lo, hi, z + 0.05); for (let j = 1; j < k; j++) q.flat(m, x - w / 2, x + w / 2, lo + j * t - 0.022, lo + j * t + 0.022, z + 0.052); for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const [cx, cy] = [x - w / 2 + (i + 0.5) * s, lo + (j + 0.5) * t]; q.quad(m, [cx - 0.075, cy, z + 0.054], [cx, cy - 0.075, z + 0.054], [cx + 0.075, cy, z + 0.054], [cx, cy + 0.075, z + 0.054]); } });
}
/** fluted pier between two openings */
const pier = (w: number) => (p: Part): void => { p.detail(0.08, () => { const n = 6; for (let i = 0; i < n; i++) { const x = -w / 2 + ((i + 0.5) * w) / n; p.box(K.stone, x - w / n / 2 + 0.03, x + w / n / 2 - 0.03, 0.5, 6.75, 0, 0.05); } }); p.run([[-w / 2, 0], [w / 2, 0]], [[0, 6.85], [0.07, 6.9], [0.1, 7.05], [0.16, 7.1], [0.16, 7.34], [0, 7.36]], K.trim); };
/** front of piers and openings from a to b, beam and ledge excluded; `sill` with the grating of a cellar window below */
function openings(q: Part, a: number, b: number, X: number[], w: number, sill: number, more: Hole[] = []): void {
  const Z = -0.62; q.wall(K.stone, a, b, -1, 7.5, X.map((x) => ({ x, w, lo: -1, hi: 7.3 })).concat(more), 0, 0.62);
  for (const x of X) { lattice(q, x, w, sill, 7.3, Z + 0.02); q.box(K.stone, x - w / 2, x + w / 2, -1, sill - 0.12, Z, -0.3); q.run([[x - w / 2, -0.3], [x + w / 2, -0.3]], [[0, sill - 0.2], [0.1, sill - 0.18], [0.12, sill - 0.05], [-0.3, sill]], K.trim); q.flat(K.dark, x - w * 0.36, x + w * 0.36, 0.3, sill - 0.4, -0.29); q.detail(0.03, () => { for (let i = 0; i < 9; i++) q.flat('sash#cfccc0', x - w * 0.36 + (i * w * 0.72) / 8 - 0.02, x - w * 0.36 + (i * w * 0.72) / 8 + 0.02, 0.3, sill - 0.4, -0.27); for (let j = 0; j < 3; j++) { const y = 0.45 + (j * (sill - 1)) / 3; q.flat('sash#cfccc0', x - w * 0.36, x + w * 0.36, y - 0.02, y + 0.02, -0.268); } }); }
}
const beam = (q: Part, path: Pt2[]): void => { q.run(path, [[0, 7.45], [0.05, 7.47], [0.05, 7.85], [0.1, 7.88], [0.1, 8.62], [0.18, 8.7], [0.18, 8.8], [0.32, 8.84], [0.32, 9.04], [0.5, 9.1], [0.62, 9.3], [0.62, 9.42], [-0.7, 9.56]], K.trim); };
const teeth = (q: Part, a: number, b: number, z: number): void => { const n = Math.round((b - a) / 0.62); for (let i = 0; i < n; i++) { const x = a + ((i + 0.5) * (b - a)) / n; q.box(K.trim, x - 0.15, x + 0.15, 8.66, 8.85, z + 0.1, z + 0.32); } };
/** brackets under the far ledge, between them the low windows of the top floor and sunk panels */
function eaves(q: Part, X: readonly number[], L: number): void {
  const step = X[2] - X[1], at = new Set<number>(); for (const x of X) for (const s of both) at.add(+(x + s * step * 0.25).toFixed(2));
  const B = [...at, 0.35, L - 0.35].sort((a, b) => a - b).filter((x, i, l) => !i || x - l[i - 1] > 0.6);
  for (let i = 0; i + 1 < B.length; i++) if (B[i + 1] - B[i] > step * 0.75) B.splice(i + 1, 0, (B[i] + B[i + 1]) / 2);
  each(q, 'kuf bracket', B, (p) => { scroll(p, K.trim, 0, 22.5, 24.95, 0, 1.3, 0.44); p.box(K.trim, -0.28, 0.28, 24.72, 25.02, 0, 1.45); });
  for (let i = 0; i + 1 < B.length; i++) { const [a, b] = [B[i] + 0.34, B[i + 1] - 0.34], c = (a + b) / 2; if (b - a < 0.5) continue; if (!X.some((x) => Math.abs(x - c) < 0.5)) panel(q, K.trim, a, b, 22.95, 24.3, 0, 0.1, 0.06); q.detail(0.16, () => { q.lathe(K.trim, [[0.32, 24.99], [0.3, 24.9], [0.2, 24.92], [0.16, 24.84], [0, 24.84]], c, 0.95, 10); }); }
}
/** ornament of an ordinary axis: ledge on brackets with a lion's head over the round window, shell over the next */
const kufWindow = (p: Part): void => {
  const m = K.trim, h = 0.68; p.wall(m, -h - 0.42, h + 0.42, 9.56, 13.55, [{ x: 0, w: h * 2 + 0.04, lo: 9.78, hi: 12.82, arch: true }], 0.06, 0.06); p.box(m, -h - 0.42, -h - 0.2, 9.6, 13.0, 0.06, 0.12); p.box(m, h + 0.2, h + 0.42, 9.6, 13.0, 0.06, 0.12);
  p.run([[-h - 0.52, 0], [h + 0.52, 0]], [[0, 13.5], [0.1, 13.54], [0.14, 13.74], [0.32, 13.82], [0.38, 13.98], [0, 14.06]], m); p.detail(0.1, () => { mask(p, m, 0, 13.12, 0.12, 0.62, true); for (const s of both) { festoon(p, m, Math.min(s * 0.24, s * 0.8), Math.max(s * 0.24, s * 0.8), 13.3, 0.1, 0.16, 0.055); scroll(p, m, s * (h + 0.3), 12.95, 13.5, 0.06, 0.2, 0.16); } });
  p.run([[-h - 0.36, 0], [h + 0.36, 0]], [[0, 14.6], [0.14, 14.62], [0.2, 14.74], [0, 14.8]], m); for (const s of both) scroll(p, m, s * (h + 0.16), 14.3, 14.64, 0, 0.16, 0.2); p.detail(0.1, () => { p.ball(m, [0, 17.42, 0.1], [0.2, 0.15, 0.08], 8); festoon(p, m, -0.52, 0.52, 17.52, 0.1, 0.14, 0.05); });
  panel(p, m, -h - 0.24, h + 0.24, 14.78, 17.66, 0, 0.13, 0.05);
};
/** corner bay over the ledge: three windows under a beam with a shield, urns, obelisks at the ends */
const kufBay = (p: Part): void => {
  const m = K.trim;
  for (const s of both) {
    p.pane({ x: s * 1.97, w: 0.98, lo: 9.78, hi: 11.95 }, 0.012, K.sash, 2, 3, 0.05, '#3a454c'); panel(p, m, s * 1.97 - 0.62, s * 1.97 + 0.62, 9.6, 12.1, 0, 0.13, 0.12); p.arc(m, s * 1.97, 12.85, 0.2, 0.36, 0, 0.08, 0, Math.PI * 2, 16); p.detail(0.1, () => rosette(p, m, s * 1.97, 12.85, 0.02, 0.2, 0.07));
    p.box(m, s * 3.0 - 0.22, s * 3.0 + 0.22, 9.56, 13.4, 0, 0.18); p.detail(0.1, () => { for (let i = 0; i < 7; i++) p.ball(m, [s * 3.0 + (i % 2 ? 0.05 : -0.05), 13.0 - i * 0.42, 0.18], [0.13, 0.2, 0.08], 6); }); scroll(p, m, s * 3.0, 13.2, 13.72, 0, 0.36, 0.36);
    vase(p, m, s * 3.0, 14.32, 0.3, 1.05);
    // lion with a scroll, obelisk behind it
    p.box(m, s * 4.05 - 0.42, s * 4.05 + 0.42, 9.5, 9.85, 0.02, 0.6, true); p.lathe(m, [[0.34, 9.85], [0.2, 12.4], [0.16, 12.5], [0.2, 12.62], [0.13, 12.75], [0.17, 12.95], [0, 13.12]], s * 4.05, 0.3, 4); p.detail(0.2, () => { p.ball(m, [s * 3.5, 10.6, 0.3], [0.26, 0.42, 0.24], 9); p.ball(m, [s * 3.52, 11.12, 0.4], [0.2, 0.22, 0.2], 9); p.limb(m, [s * 3.5, 10.3, 0.35], [s * 3.66, 9.6, 0.45], 0.12, 0.09, 6); });
  }
  p.arc(m, 0, 12.2, 0.8, 1.0, 0, 0.12, 0, Math.PI, 16); for (const s of both) p.box(m, s * 0.9 - 0.1, s * 0.9 + 0.1, 9.6, 12.2, 0, 0.12);
  p.run([[-3.3, 0], [-3.3, 0.2], [3.3, 0.2], [3.3, 0]], [[0, 13.5], [0.06, 13.54], [0.06, 13.8], [0.2, 13.9], [0.32, 14.1], [0.32, 14.24], [-0.2, 14.34]], m); crownedShield(p, m, 0, 13.1, 0.3, 2.5);
  p.box(m, -2.3, 2.3, 17.55, 17.85, 0, 0.12); p.run([[-2.42, 0], [2.42, 0]], [[0, 17.8], [0.24, 17.84], [0.34, 17.98], [0.34, 18.06], [0, 18.12]], m); for (const s of both) { p.arc(m, s * 1.1, 17.6, 0.72, 0.86, 0, 0.36, 0.72, Math.PI - 0.72, 10); p.detail(0.1, () => rosette(p, m, s * 1.1, 18.2, 0.06, 0.17, 0.08)); }
};
const kufMain = from((q) => {
  const L = K.length, X = [...K.axes], out = 0.55, [a, b] = [9.55, L - 9.55];
  openings(q, a, b, X.slice(1, 6), 2.7, 1.5); each(q, 'kuf pier', X.slice(1, 5).map((x) => x + 2.075), pier(1.4)); beam(q, [[a, 0], [b, 0]]); teeth(q, a, b, 0);
  for (const [i, x0, x1] of [[0, 0, a], [6, b, L]] as const) {
    const c = X[i], p: Part = q; const w = 4.2;
    // deep porch: two fluted columns before a lattice
    p.wall(K.stone, x0, x1, -1, 7.5, [{ x: c, w: w + 1.7, lo: -1, hi: 7.3 }], out, 1.15); lattice(p, c, w, 0.3, 7.3, -0.58); p.box(K.stone, c - w / 2 - 0.9, c + w / 2 + 0.9, -1, 0.3, -0.7, 0.3); if (!i) { p.box('sash#d8d6cc', c - 0.72, c + 0.72, 0.3, 3.1, -0.58, -0.44); leaves(p, 'sash#4a4238', c, 1.2, 0.3, 2.95, -0.43, true); }
    for (const s of both) { p.lathe(K.stone, [[0.52, -1], [0.52, 0.45], [0.46, 0.55], [0.44, 3.5], [0.39, 6.8], [0.42, 6.85], [0.42, 6.95], [0.54, 7.12], [0.54, 7.3]], c + s * (w / 2 + 0.45), 0.05, 14); p.detail(0.08, () => { for (let k = 0; k < 9; k++) { const t = -1.35 + (k * 2.7) / 8; p.limb(K.stone, [c + s * (w / 2 + 0.45) + Math.sin(t) * 0.45, 0.6, 0.05 + Math.cos(t) * 0.45], [c + s * (w / 2 + 0.45) + Math.sin(t) * 0.4, 6.75, 0.05 + Math.cos(t) * 0.4], 0.04, 0.035, 4); } }); p.wall(K.stone, s < 0 ? c - w / 2 - 0.9 : c + w / 2, s < 0 ? c - w / 2 : c + w / 2 + 0.9, -1, 7.3, [], -0.59, 0.1); }
    p.quad(K.stone, [c - w / 2 - 0.85, 7.3, -0.6], [c + w / 2 + 0.85, 7.3, -0.6], [c + w / 2 + 0.85, 7.3, out], [c - w / 2 - 0.85, 7.3, out], 0.6);
    beam(p, i ? [[x0, 0], [x0, out], [x1, out]] : [[x0, out], [x1, out], [x1, 0]]); teeth(p, x0, x1, out); p.quad(K.trim, [x0, 9.55, out + 0.1], [x1, 9.55, out + 0.1], [x1, 9.6, 0], [x0, 9.6, 0]); p.on(i ? [x0, 0] : [x1, out], i ? [x0, out] : [x1, 0], (g, l) => g.flat(K.stone, 0, l, -1, 7.5, 0)); p.on(i ? [x1, out] : [x0, -0.1], i ? [x1, -0.1] : [x0, out], (g, l) => g.flat(K.stone, 0, l, -1, 9.5, 0));
  }
  letters(q, '#5f5a50', 'VERFASSUNGSGERICHTSHOF', X[0], 8.24, 0.42, out + 0.1, 7.4, 0.02);
  each(q, 'kuf window', X.slice(1, 6), kufWindow); each(q, 'kuf bay', [X[0], X[6]], kufBay); eaves(q, [X[0] - 2.075, X[0], X[0] + 2.075, ...X.slice(1, 6), X[6] - 2.075, X[6], X[6] + 2.075].filter((_, i) => ![0, 2, 8, 10].includes(i)), L);
  // attic over the ledge: closed at the ends, balusters between
  for (const [x0, x1] of [[0.15, 9.4], [L - 9.4, L - 0.15]]) { q.box(K.wall, x0, x1, 26.2, 28.35, -0.8, 0.0, true); q.run([[x0, -0.6], [x0, 0], [x1, 0], [x1, -0.6]], [[0, 28.1], [0.1, 28.14], [0.14, 28.3], [-0.5, 28.42]], K.trim); for (const t of [0.22, 0.78]) { q.arc(K.trim, x0 + (x1 - x0) * t, 27.2, 0.2, 0.34, 0, 0.07, 0, Math.PI * 2, 14); } }
  for (let i = 0; i < 5; i++) { const s = (L - 18.8) / 5, u = 9.4 + i * s; q.box(K.wall, u - 0.35, u + 0.35, 26.2, 27.75, -0.45, -0.05, true); q.balustrade(K.trim, u + 0.35, u + s - 0.35, 26.4, 1.2, -0.25, 0.34, 0.24); }
});
const kufArt = from((q) => {
  const L = K.art, X = [...K.artAxes], g = [X[0], ...X.slice(3)]; openings(q, 0, L, g, 2.7, 1.5, [{ x: (X[1] + X[2]) / 2 + 0.125, w: 2.3, lo: -1, hi: 6.1, as: 'none' }]); each(q, 'kuf pier', [X[0] + 2.0, ...X.slice(3, 7).map((x) => x + 2.065)], pier(1.35)); beam(q, [[0, 0], [L, 0]]); teeth(q, 0, L, 0);
  // portal of white marble with a deep doorway, gilded ball before it
  const [a, b] = [X[1] - 1.45, X[2] + 1.7], c = (a + b) / 2, m = '#dedcd6'; q.wall(m, a, b, -1, 8.3, [{ x: c, w: 2.3, lo: -1, hi: 6.1 }], 0.42, 1.3); for (const s of both) q.on(s < 0 ? [a, 0] : [b, 0.42], s < 0 ? [a, 0.42] : [b, 0], (t, l) => t.flat(m, 0, l, -1, 8.3, 0)); q.quad(m, [a, 8.3, 0.42], [b, 8.3, 0.42], [b, 8.3, 0], [a, 8.3, 0]);
  q.detail(0.04, () => { for (let i = 1; i < 7; i++) { const x = a + ((b - a) * i) / 7; if (Math.abs(x - c) > 1.2) q.box('#bdbab2', x - 0.02, x + 0.02, 0, 8.3, 0.42, 0.424); } }); q.shop('art', c - 1.1, c + 1.1, 0.04, 3.2, -0.85, { frame: 'metal#3b3b3a', door: true }); q.shop('art', c - 1.1, c + 1.1, 3.25, 6.1, -0.85, { frame: 'metal#3b3b3a' });
  q.ball('metal#d9a632', [a + 0.7, 9.1, 1.35], 0.82, 22); q.limb('metal#4a4a48', [a + 0.7, 8.6, 0], [a + 0.7, 8.9, 0.8], 0.07, 0.07, 6);
  each(q, 'kuf window', X, kufWindow); eaves(q, X, L);
});
const kufLow = from((q) => { const L = K.low, X = [...K.lowAxes]; openings(q, 0, L, X, 2.5, 1.9); each(q, 'kuf pier low', X.slice(0, 11).map((x) => x + 1.943), pier(1.34)); beam(q, [[0, 0], [L, 0]]); teeth(q, 0, L, 0); each(q, 'kuf window', X, kufWindow); eaves(q, X, L); });

export const freyung = {
  herrengasseHarMain: harMain, herrengasseHarSide: harSide, herrengasseTeiMain: teiMain, herrengasseTeiCorner: teiCorner, herrengasseTeiRound: teiRound, herrengasseTeiSide: teiSide, herrengasseKufMain: kufMain, herrengasseKufArt: kufArt, herrengasseKufLow: kufLow,
};

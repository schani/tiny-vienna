import type { FrontPlan, Pieces } from '../plan';
import { type Mat, Part, type V3, type Win } from '../../heroes/iconicKit';
import { festoon, mask } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { peak } from './hoodKit';
import { chance, curl, over, type Pt, sprig } from './laneKit';
import { from, NONE, place } from './lineKit';

/** Schwertgasse 2 and Wipplingerstraße 16: a corner house of the 1870s, piers of rough blocks below, brick between grey stone above, small columns before the windows of the main storey, a frieze of grotesques under the cornice. */
export const pieces: Pieces = {};
const [A, B, C, D]: Pt[] = [[-17.74, -725.26], [-35.46, -704.6], [-35.35, -703.79], [-22.67, -695.86]], far = (a: Pt, b: Pt): number => Math.hypot(b[0] - a[0], b[1] - a[1]);
const seen = (a: Pt, b: Pt, q: Pt): Pt => { const l = far(a, b), [ux, uz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], [x, z] = [q[0] - a[0], q[1] - a[1]]; return [x * ux + z * uz, -x * uz + z * ux]; };
const L0 = far(A, B), L1 = far(B, C), L2 = far(C, D), TOP = 25.7;
const S = '#bfb8ab', R = '#b5ad9f', RELIEF = '#c9c2b5', BRICK = '#84695b', WOOD: Mat = 'sash#3c2826', IRON: Mat = 'iron#232426', LEAD: Mat = 'metal#7d8081', GLASS = '#39434a';
const CORNICE = 9.65, SECOND = 14.0, THIRD = 17.7, FOURTH = 21.1, HEAD = 24.3;
type Bay = { x: number; w: number; wide: boolean };
const W4 = 3.75, N1 = 1.55;
/** openings from left to right */
const SIDE: Bay[] = [[2.65, 1], [6.63, 0], [10.6, 1], [14.58, 0], [18.55, 1], [23.6, 1]].map(([x, k]) => ({ x, w: k ? W4 : N1, wide: !!k })), FRONT: Bay[] = [[3.75, 1], [7.9, 0], [12.05, 1]].map(([x, k]) => ({ x, w: k ? W4 : N1, wide: !!k }));
const AXS = [...from(1.325, 8, 2.65), 22.85, 24.45], AXF = from(2.6, 5, 2.65);

// ---------------------------------------------------------------- piers and openings of the two lower storeys
/** a block whose face is eaten away as if by worms */
const rough = (q: Part, x0: number, x1: number, y0: number, y1: number, z: number): void => {
  q.box(R, x0, x1, y0, y1, 0, z - 0.03, true); q.detail(0.05, () => { const n = Math.max(3, Math.round((x1 - x0) / 0.11)), m = Math.max(2, Math.round((y1 - y0) / 0.11)), at = (i: number, j: number): V3 => { const e = i === 0 || j === 0 || i === n || j === m; return [x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * j) / m, z - 0.03 + (e ? 0 : chance(i * 7 + j * 13 + Math.round(y0 * 10), 3) * 0.075)]; }; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) q.quad(R, at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), 0.86 + chance(i + j * 5, 8) * 0.14); });
};
const pier = (q: Part, x0: number, x1: number, lion = false): void => {
  const w = x1 - x0; q.box(S, x0, x1, 0, 0.95, 0, 0.2, true); rough(q, x0 - 0.02, x1 + 0.02, 1.0, 1.72, 0.24); q.box(S, x0 - 0.04, x1 + 0.04, 1.78, 2.05, 0, 0.27, true); q.box(S, x0 + 0.08, x1 - 0.08, 2.05, 7.55, 0, 0.1, true); for (let y = 2.35; y < 7.0; y += 0.78) rough(q, x0, x1, y, y + 0.42, 0.21); q.box(S, x0 + 0.2, x1 - 0.2, 7.12, 7.45, 0.1, 0.13, true); q.box(S, x0, x1, 7.55, 7.72, 0, 0.18, true); q.box(S, x0 - 0.06, x1 + 0.06, 7.9, 8.05, 0, 0.26, true); q.box(S, x0, x1, 7.72, 7.9, 0, 0.2, true);
  if (lion) { const x = (x0 + x1) / 2; mask(q, RELIEF, x, 7.28, 0.24, 0.55); q.detail(0.08, () => { for (let k = 0; k < 4; k++) q.ball(RELIEF, [x, 6.75 - k * 0.17, 0.27], [0.11 - k * 0.02, 0.1, 0.06], 6); }); }
  // console under the great ledge
  const x = (x0 + x1) / 2, c = Math.min(0.17, w * 0.2); q.prism(RELIEF, [[x - c * 0.75, 8.35], [x + c * 0.75, 8.35], [x + c, 9.2], [x - c, 9.2]], 0, 0.2); q.limb(RELIEF, [x - c, 9.05, 0.34], [x + c, 9.05, 0.34], 0.17, 0.17, 8); q.limb(RELIEF, [x - c * 0.8, 8.45, 0.16], [x + c * 0.8, 8.45, 0.16], 0.09, 0.09, 7); q.detail(0.06, () => { for (let k = -1; k <= 1; k++) sprig(q, RELIEF, x + k * 0.07, 8.95, -Math.PI / 2 + k * 0.2, 0.4, 0.1, 0.24, 0.05); });
};
/** railing before a window of the mezzanine: running scrolls between two bars */
const rail = (q: Part, a: number, b: number, y: number, h: number, z: number): void => { for (const v of [0.03, h]) q.limb(IRON, [a, y + v, z], [b, y + v, z], 0.018, 0.018, 5); q.detail(0.03, () => { const n = Math.max(2, Math.round((b - a) / 0.42)), w = (b - a) / n; for (let k = 0; k < n; k++) { const c = a + (k + 0.5) * w; q.box(IRON, c - w / 2 - 0.008, c - w / 2 + 0.008, y, y + h, z - 0.008, z + 0.008); for (const s of [-1, 1]) { q.arc(IRON, c + s * w * 0.22, y + h * 0.36, h * 0.17, h * 0.2, z - 0.006, z + 0.006, 0, Math.PI * 1.8, 9); q.limb(IRON, [c + s * w * 0.4, y + h * 0.45, z], [c, y + h * 0.88, z], 0.009, 0.009, 3); } } q.box(IRON, b - 0.008, b + 0.008, y, y + h, z - 0.008, z + 0.008); }); };
const mezz = (p: Part, b: Bay): void => {
  const [lo, hi] = [5.95, 7.85], a = b.x - b.w / 2, e = b.x + b.w / 2, z = -0.22; p.box(S, a, e, lo - 0.28, lo, z - 0.05, 0.1, true); p.box(S, a, e, lo - 0.1, lo, 0, 0.18, true);
  if (b.wide) { const n = [[a + 0.62, 1.06], [b.x, 1.14], [e - 0.62, 1.06]]; n.forEach(([x, w], i) => p.pane({ x, w, lo, hi }, z, WOOD, i === 1 ? 2 : 1, 0, 0.07, GLASS)); for (const x of [a + 0.07, b.x - 0.64, b.x + 0.64, e - 0.07]) { p.box(WOOD, x - 0.08, x + 0.08, lo, hi, z - 0.02, z + 0.12, true); p.box(WOOD, x - 0.1, x + 0.1, hi - 0.45, hi - 0.36, z, z + 0.15, true); } p.box(WOOD, b.x - 0.6, b.x + 0.6, lo + 1.32, lo + 1.41, z, z + 0.07, true); } else { p.pane({ x: b.x, w: b.w, lo, hi }, z, WOOD, 2, 0, 0.09, GLASS); p.box(WOOD, a, e, lo + 1.32, lo + 1.41, z, z + 0.07, true); }
  p.box(WOOD, a, e, hi - 0.09, hi, z, z + 0.12, true); rail(p, a + 0.02, e - 0.02, lo, 0.52, 0.06);
};
/** a doorway between two carved pilasters under a ledge with two urns */
const gateway = (p: Part, x: number): void => { for (const s of [-1, 1]) { const c = x + s * 1.02; p.box(S, c - 0.23, c + 0.23, 0, 1.25, 0, 0.34, true); p.box(S, c - 0.27, c + 0.27, 1.25, 1.4, 0, 0.38, true); p.box(S, c - 0.18, c + 0.18, 1.4, 4.45, 0, 0.3, true); p.detail(0.06, () => { for (let k = 0; k < 8; k++) { p.ball(RELIEF, [c, 1.62 + k * 0.36, 0.3], [0.06, 0.09, 0.04], 6); for (const e of [-1, 1]) sprig(p, RELIEF, c, 1.62 + k * 0.36, Math.PI / 2 - e * 0.8, 0.2, 0.09, 0.305, 0.03); } for (const e of [-1, 0, 1]) sprig(p, RELIEF, c + e * 0.1, 4.45, Math.PI / 2 - e * 0.4, 0.34, 0.16, 0.31, 0.06); for (const e of [-1, 1]) curl(p, RELIEF, c + e * 0.18, 4.72, 0.08, e, 0.2, 0.4); }); p.box(S, c - 0.24, c + 0.24, 4.82, 4.92, 0, 0.42, true); p.box(S, c - 0.19, c + 0.19, 4.92, 5.3, 0, 0.32, true); p.box(S, c - 0.17, c + 0.17, 5.72, 6.25, 0.1, 0.44, true); p.box(S, c - 0.22, c + 0.22, 6.25, 6.35, 0.05, 0.49, true); p.detail(0.08, () => p.lathe(S, [[0.05, 6.35], [0.07, 6.4], [0.15, 6.52], [0.15, 6.6], [0.08, 6.66], [0.1, 6.7], [0, 6.75]], c, 0.27, 10)); } p.box(S, x - 1.2, x + 1.2, 4.92, 5.3, 0, 0.2, true); p.run([[x - 1.24, 0], [x - 1.24, 0.34], [x + 1.24, 0.34], [x + 1.24, 0]], [[0, 5.28], [0.05, 5.32], [0.08, 5.44], [0.24, 5.52], [0.28, 5.66], [0, 5.74]], S); };
const lower = (p: Part, long: number, list: Bay[], lions: number[], ends: Pt): void => {
  const wins = list.map((b): Win => ({ x: b.x, w: b.w, lo: 0, hi: 7.9 })); p.wall(S, 0, long, 0, 8.05, wins, 0, 0.5); p.box(S, 0, long, 8.05, 8.3, 0, 0.12, true); p.box(S, 0, long, 8.3, 9.05, 0, 0.05, true); list.forEach((b) => mezz(p, b));
  const cuts = [ends[0], ...list.flatMap((b) => [b.x - b.w / 2, b.x + b.w / 2]), ends[1]]; for (let i = 0; i < cuts.length; i += 2) { const [a, b] = [cuts[i], cuts[i + 1]]; if (b - a > 0.3) pier(p, a + (i ? 0.1 : 0), b - (i + 2 < cuts.length ? 0.1 : 0), lions.includes(i / 2)); }
};
/** what stands in an opening under the mezzanine: a board over a shop, panes and a door */
const store = (p: Part, b: Bay, frame: Mat, kind: 'generic' | 'generic2' | 'fashion' | 'gift' | 'home' | 'restaurant', board?: [Mat, Mat, string], top = 3.5): void => {
  const [a, e, z] = [b.x - b.w / 2, b.x + b.w / 2, -0.24]; p.box(frame, a, e, top, 5.67, z - 0.05, z, true); if (b.wide) { p.shop(kind, a + 0.08, b.x - 0.55, 0.45, top - 0.05, z, { frame }); p.shop(kind, b.x + 0.55, e - 0.08, 0.45, top - 0.05, z, { frame }); p.shop(kind, b.x - 0.5, b.x + 0.5, 0.04, top - 0.05, z - 0.12, { frame, door: true }); for (const [u, v] of [[a, b.x - 0.5], [b.x + 0.5, e]]) p.box(frame, u, v, 0, 0.45, z - 0.05, z + 0.06, true); for (const x of [a + 0.05, b.x - 0.55, b.x + 0.55, e - 0.05]) p.box(frame, x - 0.05, x + 0.05, 0, top, z - 0.05, z + 0.08, true); } else p.shop(kind, a + 0.06, e - 0.06, 0.04, top - 0.05, z, { frame, door: true });
  if (board) { p.box(board[0], a + 0.05, e - 0.05, top + 0.1, top + 1.2, z, z + 0.1, true); p.text(board[1], board[2], b.x, top + 0.48, b.wide ? 0.42 : 0.2, z + 0.105, 0.01); } else { p.box(frame, a, e, top - 0.05, top + 0.12, z, z + 0.14, true); if (b.wide) for (const x of [a + 0.65, b.x, e - 0.65]) p.box('#22272a', x - 0.5, x + 0.5, top + 0.4, 5.35, z, z + 0.02, true); }
};
/** the white shop front of the gallery */
const gallery = (p: Part, b: Bay): void => {
  const M: Mat = 'sash#d9d6d0', [a, e, x, z] = [b.x - b.w / 2, b.x + b.w / 2, b.x, -0.12]; p.box(M, a, e, 4.75, 5.67, z - 0.1, z, true); p.box(M, a, e, 5.42, 5.52, z, z + 0.08, true); p.box(M, a, e, 4.72, 4.86, z, z + 0.1, true); p.text('sash#77797c', 'GALERIE MARIA AM GESTADE', x, 5.0, 0.3, z + 0.004, 0.008, 5.6, true); p.box(M, a, e, 3.35, 3.62, z - 0.1, z + 0.12, true); p.dentils(M, a, e, 3.62, 3.67, z, z + 0.14, 0.09);
  for (const [u, v, k] of [[a, x - 0.62, 0], [x - 0.5, x + 0.5, 1], [x + 0.62, e, 0]] as const) { p.pane({ x: (u + v) / 2, w: v - u - 0.16, lo: 3.78, hi: 4.68 }, z, M, 1, 0, 0.06, GLASS); if (k) { p.pane({ x, w: 0.96, lo: 2.65, hi: 3.3 }, z - 0.1, M, 1, 0, 0.06, GLASS); p.shop('gift', x - 0.48, x + 0.48, 0.04, 2.6, z - 0.12, { frame: M, door: true }); } else { p.shop('gift', u + 0.12, v - 0.08, 0.8, 3.3, z, { frame: M }); p.box(M, u, v, 0, 0.8, z - 0.1, z + 0.03, true); p.box(M, u + 0.2, v - 0.18, 0.2, 0.62, z + 0.03, z + 0.05, true); } }
  for (const c of [a + 0.07, x - 0.58, x + 0.58, e - 0.07]) { p.box(M, c - 0.08, c + 0.08, 0, 4.72, z - 0.1, z + 0.06, true); p.box(M, c - 0.1, c + 0.1, 3.2, 3.35, z, z + 0.1, true); p.box(M, c - 0.1, c + 0.1, 0.8, 0.92, z, z + 0.1, true); } p.prism(M, [[x - 0.85, 3.66], [x + 0.85, 3.66], [x, 4.12]], z, z + 0.16);
  // the arm for a sign over the door
  p.limb(IRON, [x, 4.3, z], [x, 4.3, 0.95], 0.02, 0.012, 5); p.limb(IRON, [x, 3.95, z + 0.1], [x, 4.3, 0.6], 0.014, 0.014, 4);
};
const HOUSEDOOR = (p: Part, b: Bay): void => { const [a, e, z] = [b.x - b.w / 2, b.x + b.w / 2, -0.45], M: Mat = 'sash#4a3a30'; p.box(S, a, e, 4.45, 5.67, z, -0.05, true); p.flat('#2a2c2e', a, e, 0, 4.45, z - 0.02); p.pane({ x: b.x, w: b.w - 0.1, lo: 3.1, hi: 4.4 }, z, M, 2, 1, 0.07, GLASS); for (const s of [-1, 1]) { const [u, v]: Pt = s < 0 ? [a + 0.05, b.x - 0.02] : [b.x + 0.02, e - 0.05]; p.box(M, u, v, 0.03, 3.05, z, z + 0.06, true); for (const [y0, y1] of [[0.25, 0.95], [1.15, 1.75], [1.9, 2.85]]) p.box('sash#5a483c', u + 0.1, v - 0.1, y0, y1, z + 0.06, z + 0.085, true); } };
const plate = (p: Part, x: number, y: number, t: string, w: number, z: number): void => { p.box('sash#e2e2de', x - w / 2, x + w / 2, y, y + 0.27, z, z + 0.03, true); p.detail(0.02, () => { p.box('sash#26374f', x - w / 2 + 0.02, x + w / 2 - 0.02, y + 0.02, y + 0.25, z + 0.03, z + 0.033); p.text('sash#ececea', t, x, y + 0.085, 0.11, z + 0.035, 0.002); }); };

pieces.seSideLow = (p) => {
  lower(p, L0, SIDE, [4, 5, 6], [0, L0 - 0.02]); const [syl, door, gal, red, pio, cor] = SIDE;
  store(p, syl, 'sash#4b4641', 'fashion', ['sash#a63a2a', 'sash#e2cfc4', 'Sylvia']); HOUSEDOOR(p, door); gallery(p, gal); store(p, red, 'sash#4a443e', 'generic2', ['sash#8c2f29', 'sash#d9c8bf', 'ATELIER']); store(p, pio, 'sash#2c2a29', 'home', ['sash#7e2a25', 'sash#cdbcae', 'PIOTROWSKI']); store(p, cor, 'sash#1f1d1c', 'gift'); for (const b of [door, red]) gateway(p, b.x);
  plate(p, L0 - 0.75, 3.95, '1., Schwertgasse', 1.05, 0.22);
};
pieces.seFrontLow = (p) => {
  lower(p, L2, FRONT, [0, 1, 2, 3], [0.02, L2]); const [smoke, copy, bar] = FRONT;
  // tobacconist: an awning of copper, a round sign before the pier
  store(p, smoke, 'sash#1f1e1d', 'generic', undefined, 3.1); { const [a, e] = [smoke.x - smoke.w / 2 - 0.05, smoke.x + smoke.w / 2 + 0.1], M: Mat = 'metal#8e6552'; p.quad(M, [a, 3.05, 1.05], [e, 3.05, 1.05], [e, 3.95, 0.0], [a, 3.95, 0.0]); p.quad(M, [a, 3.95, -0.02], [e, 3.95, -0.02], [e, 3.03, 1.03], [a, 3.03, 1.03], 0.6); p.box(M, a, e, 2.72, 3.05, 1.02, 1.05, true); for (const x of [a, e]) { const q: [V3, V3, V3] = [[x, 3.05, 1.05], [x, 3.95, 0], [x, 3.05, 0]]; p.tri(M, q[0], q[1], q[2]); p.tri(M, q[0], q[2], q[1]); } p.detail(0.04, () => { for (let x = a + 0.35; x < e; x += 0.42) p.limb(M, [x, 3.06, 1.055], [x, 3.96, 0.012], 0.012, 0.012, 3); }); }
  p.on([1.7, 0.2], [1.701, 1.05], (q) => { q.limb(IRON, [0, 4.55, 0], [0.85, 4.55, 0], 0.02, 0.02, 5); q.arc('sash#7b2f28', 0.45, 4.05, 0, 0.42, -0.05, 0.05, 0, Math.PI * 2, 20); q.arc('sash#dcd9d0', 0.45, 4.05, 0.26, 0.36, 0.05, 0.055, 0, Math.PI * 2, 20); q.box('sash#dcd9d0', -0.08, 0.98, 3.8, 4.02, -0.06, 0.06, true); });
  // print shop: a flat grey front of the nineties before pier, doorway and pier
  { const [a, e, z] = [5.72, 9.6, 0.32], G = '#8c8d8b'; for (const [u, v, y0, y1] of [[a, e, 3.15, 5.35], [a, 7.12, 0, 3.15], [8.05, 8.22, 0, 3.15], [e - 0.12, e, 0, 3.15]]) p.box(G, u, v, y0, y1, 0, z, true); p.box(LEAD, a - 0.03, e + 0.03, 5.35, 5.4, 0, z + 0.04, true); p.flat('#26292b', 7.12, 8.05, 0, 3.15, -0.3); p.shop('generic2', 8.22, e - 0.12, 0.55, 3.15, 0.28, { frame: 'sash#8f9291' }); p.box('#6d6f6e', 8.22, e - 0.12, 0, 0.55, 0, 0.3, true); for (const x of [6.72, 8.5]) { p.pane({ x, w: 0.85, lo: 4.3, hi: 5.1 }, z + 0.01, 'sash#4a4d4e', 1, 0, 0.05, GLASS); } p.box('sash#e0dfda', 5.95, 7.05, 3.2, 4.12, z, z + 0.05, true); p.detail(0.02, () => ['WERBEMITTEL', 'HERSTELLUNG', 'TEXTILDRUCK', 'COMPUTERCUT'].forEach((t, i) => p.text('sash#33363a', t, 6.5, 3.92 - i * 0.21, 0.12, z + 0.052, 0.002))); p.box('sash#e0dfda', 7.35, 9.5, 3.2, 4.12, z, z + 0.12, true); p.text('sash#26282b', 'COPY STUDIO', 8.42, 3.74, 0.24, z + 0.123, 0.004); p.text('sash#26282b', 'DIGITALDRUCK', 8.42, 3.34, 0.24, z + 0.123, 0.004); }
  // bar of glass with warm lamps
  { const b = bar, [a, e, z] = [b.x - b.w / 2, b.x + b.w / 2, -0.05]; p.shop('restaurant', a + 0.05, b.x + 0.6, 0.35, 5.4, z, { frame: 'sash#b9bbb8' }); p.shop('restaurant', b.x + 0.65, e - 0.05, 0.04, 3.1, z - 0.15, { frame: 'sash#b9bbb8', door: true }); p.pane({ x: (b.x + 0.65 + e - 0.05) / 2, w: e - b.x - 0.7, lo: 3.15, hi: 5.4 }, z, 'sash#b9bbb8', 1, 0, 0.05, GLASS); p.box('#93938f', a, e, 0, 0.35, z - 0.1, z + 0.04, true); p.box('sash#8b2f28', b.x - 0.6, b.x + 0.7, 3.05, 3.5, z + 0.03, z + 0.07, true); p.detail(0.02, () => p.text('sash#e5ddd2', 'WINEBAR', b.x + 0.05, 3.2, 0.17, z + 0.072, 0.002)); }
  plate(p, 1.05, 2.72, '16', 0.4, 0.22);
};

// ---------------------------------------------------------------- upper storeys
const sashes = (q: Part, w: number, lo: number, hi: number): void => { q.pane({ x: 0, w, lo, hi }, -0.17, WOOD, 2, 0, 0.075, GLASS); const y = lo + (hi - lo) * 0.66; q.box(WOOD, -w / 2, w / 2, y - 0.04, y + 0.04, -0.19, -0.12, true); };
const jambs = (q: Part, h: number, lo: number, hi: number, f: number, d: number): void => { for (const s of [-1, 1]) q.box(S, s < 0 ? -h - f : h, s < 0 ? -h : h + f, lo, hi, 0, d, true); q.box(S, -h - f, h + f, hi, hi + f, 0, d, true); };
const F1: Pt = [10.5, 12.95], F2: Pt = [14.95, 17.0], F3: Pt = [18.55, 20.35], F4: Pt = [21.95, 23.5];
const first = (q: Part): void => { sashes(q, 1.2, ...F1); jambs(q, 0.6, ...F1, 0.2, 0.1); q.box(S, -0.95, 0.95, 10.3, 10.5, 0, 0.18, true); for (const s of [-1, 1]) q.box(S, s * 0.86 - 0.05, s * 0.86 + 0.05, 10.5, 12.9, 0, 0.06, true); rough(q, -0.62, 0.62, 9.95, 10.25, 0.1); q.box(S, -0.85, 0.85, 13.15, 13.28, 0, 0.16, true); };
/** pairs of consoles that carry the ledge of the main storey */
const consoles = (q: Part): void => { for (const s of [-1, 1]) { const x = s * 0.92; q.limb(RELIEF, [x - 0.1, 13.5, 0.22], [x + 0.1, 13.5, 0.22], 0.15, 0.15, 8); q.limb(RELIEF, [x - 0.09, 13.02, 0.14], [x + 0.09, 13.02, 0.14], 0.09, 0.09, 7); q.box(RELIEF, x - 0.1, x + 0.1, 13.0, 13.55, 0, 0.17, true); q.detail(0.06, () => { for (let k = 0; k < 3; k++) q.ball(RELIEF, [x, 12.82 - k * 0.12, 0.08], [0.07 - k * 0.015, 0.07, 0.05], 6); }); } };
/** a round window between small columns, a gable over it; `arch`: round head */
const aedicula = (arch: boolean) => (q: Part): void => {
  sashes(q, 1.06, F2[0], F2[1]); q.box(S, -1.12, 1.12, SECOND + 0.05, F2[0] - 0.08, 0, 0.12, true); q.box(S, -1.18, 1.18, F2[0] - 0.1, F2[0], 0, 0.42, true); q.balustrade(S, -0.52, 0.52, SECOND + 0.12, 0.72, 0.24, 0.17, 0.14); for (const s of [-1, 1]) q.box(S, s * 0.86 - 0.24, s * 0.86 + 0.24, SECOND + 0.05, F2[0] - 0.1, 0, 0.4, true);
  if (arch) { q.arc(S, 0, 16.47, 0.53, 0.68, 0, 0.12, 0, Math.PI, 12); over(q, S, Array.from({ length: 13 }, (_, i): Pt => { const a = Math.PI * (1 - i / 12); return [Math.cos(a) * 0.53, 16.47 + Math.sin(a) * 0.53]; }), 17.04, -0.16, 0.02); q.detail(0.08, () => { q.prism(S, [[-0.08, 16.95], [0.08, 16.95], [0.11, 17.2], [-0.11, 17.2]], 0, 0.2); }); } else jambs(q, 0.53, ...F2, 0.13, 0.08);
  for (const s of [-1, 1]) { q.column(S, s * 0.86, 0.22, F2[0], 17.0, 0.115, 10, 0.26); q.detail(0.08, () => { q.lathe(RELIEF, [[0.12, 15.1], [0.15, 15.16], [0.15, 15.5], [0.12, 15.56]], s * 0.86, 0.22, 10); }); q.box(S, s * 0.86 - 0.18, s * 0.86 + 0.18, 17.0, 17.18, 0, 0.42, true); } q.box(S, -1.02, 1.02, 17.04, 17.18, 0, 0.16, true);
  peak(q, S, LEAD, 0, 17.18, 2.36, 0.52, 0.5); q.detail(0.06, () => { q.ball(RELIEF, [0, 17.5, 0.2], [0.13, 0.12, 0.06], 7); for (const s of [-1, 1]) sprig(q, RELIEF, s * 0.12, 17.42, s > 0 ? 0.1 : Math.PI - 0.1, 0.42, 0.14, 0.17, 0.05); });
};
const third = (q: Part): void => { sashes(q, 1.08, ...F3); jambs(q, 0.54, ...F3, 0.18, 0.1); for (const s of [-1, 1]) { q.box(S, s * 0.84 - 0.09, s * 0.84 + 0.09, F3[0], 20.55, 0, 0.07, true); q.detail(0.05, () => { for (let k = 0; k < 4; k++) q.ball(RELIEF, [s * 0.84, 18.85 + k * 0.42, 0.07], [0.05, 0.13, 0.03], 6); }); q.box(RELIEF, s * 0.84 - 0.09, s * 0.84 + 0.09, 18.12, 18.42, 0, 0.2, true); q.box(S, s * 0.84 - 0.1, s * 0.84 + 0.1, 20.55, 20.8, 0, 0.18, true); } q.box(S, -1.0, 1.0, 18.42, 18.55, 0, 0.26, true); q.box(S, -0.95, 0.95, 20.62, 20.74, 0, 0.12, true); q.box(S, -1.06, 1.06, 20.78, 20.92, 0, 0.3, true); q.box(LEAD, -1.06, 1.06, 20.92, 20.935, 0, 0.31, true); };
const fourth = (q: Part): void => { sashes(q, 0.98, ...F4); jambs(q, 0.49, ...F4, 0.15, 0.08); q.box(S, -0.75, 0.75, 21.8, 21.95, 0, 0.15, true); };
/** a coat of arms in scrollwork between two windows under the roof */
const grotesque = (q: Part): void => { q.ball(RELIEF, [0, 22.72, 0.03], [0.26, 0.36, 0.08], 10); q.detail(0.06, () => { for (const s of [-1, 1]) { curl(q, RELIEF, s * 0.34, 23.02, 0.12, s, 0, 0.08); curl(q, RELIEF, s * 0.34, 22.4, 0.11, -s, 0, 0.08); curl(q, RELIEF, s * 0.5, 22.72, 0.08, s, 0, 0.06); sprig(q, RELIEF, s * 0.14, 23.1, Math.PI / 2 - s * 0.35, 0.34, 0.13, 0.02, 0.04); sprig(q, RELIEF, s * 0.14, 22.32, -Math.PI / 2 + s * 0.35, 0.32, 0.12, 0.02, 0.04); } q.ball(RELIEF, [0, 23.35, 0.04], [0.09, 0.12, 0.05], 6); q.ball(RELIEF, [0, 22.06, 0.03], [0.07, 0.12, 0.04], 6); }); };
/** strip of candelabra in relief up the brick */
const strip = (q: Part, w: number, y0 = SECOND + 0.75, y1 = FOURTH - 0.25): void => { q.box(S, -w / 2, w / 2, y0, y1, 0, 0.12, true); q.detail(0.05, () => { for (let y = y0 + 0.3, k = 0; y < y1 - 0.25; y += 0.44, k++) { q.ball(RELIEF, [0, y, 0.12], [0.05 + (k % 3) * 0.025, 0.12, 0.035], 6); for (const s of [-1, 1]) sprig(q, RELIEF, s * 0.03, y + 0.06, Math.PI / 2 - s * (0.7 + (k % 2) * 0.4), Math.min(0.3, w * 0.42), 0.1, 0.125, 0.03); } }); };
/** the shield with a crown on the corner */
const arms = (q: Part): void => { q.arc(RELIEF, 0, 19.35, 0.18, 0.34, 0.1, 0.26, 0, Math.PI * 2, 18); q.ball(RELIEF, [0, 19.35, 0.12], [0.24, 0.24, 0.08], 10); q.detail(0.06, () => { for (const s of [-1, 1]) { curl(q, RELIEF, s * 0.3, 19.75, 0.12, s, 0.1, 0.24); curl(q, RELIEF, s * 0.26, 18.95, 0.1, -s, 0.1, 0.24); } for (let k = -2; k <= 2; k++) q.limb(RELIEF, [k * 0.09, 19.85, 0.18], [k * 0.13, 20.15 - Math.abs(k) * 0.03, 0.2], 0.03, 0.04, 5); q.ball(RELIEF, [0, 18.7, 0.14], [0.1, 0.16, 0.06], 6); }); };
const upper = (p: Part, long: number, xs: number[], arched: number[], strips: number[], plainEnds: Pt): void => {
  const wins = (f: Pt, w: number): Win[] => xs.map((x) => ({ x, w, lo: f[0], hi: f[1] })); p.wall(S, 0, long, CORNICE - 0.6, SECOND, wins(F1, 1.2), 0, 0.28); p.wall(BRICK, 0, long, SECOND, FOURTH, [...wins(F2, 1.06), ...wins(F3, 1.08)], 0, 0.28); p.wall(S, 0, long, FOURTH, TOP, wins(F4, 0.98), 0, 0.28);
  p.courses(S, 0, long, 9.95, 12.95, 0, 0.05, 0.43, wins(F1, 1.95), 0, 0.045);
  xs.forEach((x, i) => { stamp(p, 'se first', x, 0, 0, first); stamp(p, 'se consoles', x, 0, 0, consoles); if (arched.includes(i)) stamp(p, 'se arch', x, 0, 0, aedicula(true)); else stamp(p, 'se gable', x, 0, 0, aedicula(false)); stamp(p, 'se third', x, 0, 0, third); stamp(p, 'se fourth', x, 0, 0, fourth); });
  const mids = xs.slice(1).map((x, i) => (x + xs[i]) / 2).filter((_, i) => xs[i + 1] - xs[i] > 2); for (const x of mids) stamp(p, 'se arms', x, 0, 0, grotesque); for (const x of strips) stamp(p, 'se strip', x, 0, 0, (q) => strip(q, 0.5));
  // rim of the frieze under the roof
  p.detail(0.04, () => { const s = [plainEnds[0], ...xs, plainEnds[1]]; for (let i = 0; i + 1 < s.length; i++) { const [a, b] = [i ? s[i] + 0.78 : s[i], i + 2 < s.length ? s[i + 1] - 0.78 : s[i + 1]]; if (b - a > 0.35) for (const [u, v, e, f] of [[a, b, 21.85, 21.9], [a, b, 23.62, 23.67], [a, a + 0.05, 21.85, 23.67], [b - 0.05, b, 21.85, 23.67]]) p.box(RELIEF, u, v, e, f, 0, 0.03); } });
};
/** railing between posts with balls on the great ledge */
const gallerei = (p: Part, a: number, b: number): void => { for (const x of [a, b]) { p.box(S, x - 0.17, x + 0.17, CORNICE, CORNICE + 0.95, 0.22, 0.56, true); p.box(S, x - 0.22, x + 0.22, CORNICE + 0.95, CORNICE + 1.05, 0.17, 0.61, true); p.ball(S, [x, CORNICE + 1.2, 0.39], 0.14, 9); } rail(p, a + 0.17, b - 0.17, CORNICE + 0.05, 0.8, 0.45); };
pieces.seSide = (p) => { upper(p, L0, AXS, [8, 9], [21.35, L0 - 0.55], [0.1, L0 - 0.1]); for (const [a, b] of [[5.55, 7.7], [13.5, 15.65], [21.45, L0 - 0.95]]) gallerei(p, a, b); };
pieces.seFront = (p) => {
  upper(p, L2, AXF, [0, 1, 2, 3, 4], [0.55, L2 - 0.3], [0.1, L2 - 0.1]); gallerei(p, 6.85, 8.95);
  // the bulging stone balcony before the middle window, ivy on both sides of it
  const x = AXF[2], ring = (r: number): Pt[] => [[x - 1.05 * r, 0], [x - 1.0 * r, 0.55 * r], [x - 0.6 * r, 0.92 * r], [x, 1.02 * r], [x + 0.6 * r, 0.92 * r], [x + 1.0 * r, 0.55 * r], [x + 1.05 * r, 0]]; const rows: Pt[] = [[12.95, 0.35], [13.15, 0.62], [13.45, 0.86], [13.85, 0.98], [14.0, 1.06], [14.12, 1.06]]; for (let k = 0; k + 1 < rows.length; k++) { const [u, v] = [ring(rows[k][1]), ring(rows[k + 1][1])]; for (let i = 0; i + 1 < u.length; i++) p.quad(S, [u[i][0], rows[k][0], u[i][1]], [u[i + 1][0], rows[k][0], u[i + 1][1]], [v[i + 1][0], rows[k + 1][0], v[i + 1][1]], [v[i][0], rows[k + 1][0], v[i][1]]); } p.volume(ring(1.06), 14.08, 14.12, S, null);
  const r = ring(0.97); for (let i = 0; i + 1 < r.length; i++) p.on(r[i], r[i + 1], (q, l) => { q.balustrade(S, 0, l, 14.12, 0.85, 0, 0.17, 0.14); }); p.run(ring(1.0), [[0, 14.92], [0.05, 14.94], [0.05, 15.05], [0, 15.07]], S);
  p.detail(0.08, () => { for (let k = 0; k < 420; k++) { const s = k % 2 ? 1 : -1, t = chance(k, 1), y = 13.75 + 3.6 * chance(k, 2) * (1 - 0.35 * t), u = x + s * (0.75 + t * 0.85), z = 0.35 + chance(k, 3) * 0.3; sprig(p, chance(k, 5) > 0.5 ? 'leaf#5b7238' : 'leaf#4a6231', u, y, -Math.PI / 2 + (chance(k, 6) - 0.5) * 1.6, 0.2, 0.16, z, 0.05); } });
  p.detail(0.06, () => { for (let k = 0; k < 60; k++) p.ball(['#a8485a', '#c9b9b4', '#5b7238'][k % 3], [x - 0.8 + chance(k) * 1.6, 15.08 + chance(k, 2) * 0.16, 0.8 + chance(k, 3) * 0.2], 0.05, 5); });
};
/** the slanting corner, in the frame of its own line */
pieces.seCorner = (p) => {
  p.wall(S, 0, L1, 0, TOP, [], 0, 0.2); pier(p, 0, L1); for (let y = 9.95; y < 12.9; y += 0.43) p.box(S, 0, L1, y + 0.02, y + 0.39, 0, 0.05, true); p.on([L1 / 2, 0], [L1 / 2 + 1, 0], (q) => { q.box(S, -L1 / 2, L1 / 2, SECOND + 0.7, FOURTH, 0, 0.12, true); strip(q, L1 * 0.8); arms(q); grotesque(q); q.limb(RELIEF, [-0.12, 13.5, 0.22], [0.12, 13.5, 0.22], 0.15, 0.15, 8); q.box(RELIEF, -0.12, 0.12, 12.9, 13.5, 0, 0.17, true); });
  // case with notices on the foot of the pier
  p.box('sash#777873', 0.12, L1 - 0.12, 1.0, 1.62, 0.24, 0.31, true); p.box('sash#cfcfca', 0.17, L1 - 0.17, 1.05, 1.57, 0.31, 0.315, true);
};
pieces.seLedges = (p) => {
  const path = [A, B, C, D].map((k) => seen(A, B, k)); p.run(path, [[0, 9.02], [0.1, 9.06], [0.12, 9.18], [0.5, 9.26], [0.54, 9.42], [0.68, 9.52], [0.7, 9.63], [0, 9.72]], S); p.run(path, [[0.69, 9.61], [0.73, 9.62], [0, 9.76]], LEAD);
  p.run(path, [[0, 13.62], [0.32, 13.66], [0.36, 13.8], [0.5, 13.9], [0.52, 14.0], [0, 14.06]], S); p.run(path, [[0, 17.72], [0.05, 17.74], [0.05, 17.92], [0, 17.96]], S); p.run(path, [[0, 20.98], [0.08, 21.0], [0.12, 21.14], [0.3, 21.24], [0.32, 21.36], [0, 21.44]], S);
  p.run(path, [[0, 23.86], [0.06, 23.9], [0.08, 24.02], [0, 24.04]], S); p.run(path, [[0, 24.4], [0.2, 24.44], [0.2, 24.56], [0.22, 24.98], [0.98, 25.0], [1.02, 25.2], [1.16, 25.42], [1.18, 25.58], [0, 25.72]], S); p.run(path, [[1.17, 25.56], [1.23, 25.57], [1.22, 25.68], [0, 25.95]], LEAD);
  for (let i = 0; i < 3; i++) p.on(path[i], path[i + 1], (q, l) => { const n = Math.max(1, Math.round(l / 0.42)); for (let k = 0; k < n; k++) { const x = ((k + 0.5) * l) / n; q.box(S, x - 0.09, x + 0.09, 9.0, 9.24, 0.05, 0.46, true); } const m = Math.max(1, Math.round(l / 0.78)); for (let k = 0; k < m; k++) { const x = ((k + 0.5) * l) / m; q.box(S, x - 0.13, x + 0.13, 24.66, 24.99, 0.18, 0.86, true); q.limb(S, [x - 0.12, 24.7, 0.62], [x + 0.12, 24.7, 0.62], 0.09, 0.09, 6); } q.dentils(S, 0, l, 24.1, 24.3, 0, 0.13, 0.2); q.detail(0.06, () => { for (let x = 0.2; x < l; x += 0.4) q.ball(RELIEF, [x, 23.95, 0.07], [0.12, 0.05, 0.03], 5); }); });
};
export const fronts: FrontPlan[] = [{
  house: 'context-2304', photos: ['commons:Schwertgasse 2.jpg', 'commons:Wien Innere Stadt Schwertgasse 2 021.jpg'], shop: -1, open: true, top: TOP, wall: S, trim: S, sashes: WOOD,
  lines: [{ edges: [0], at: [0.5] }, { edges: [1], at: [0.5] }, { edges: [2], at: [0.5] }], rows: [NONE],
  members: [place(0, L0, []).put('seSideLow'), place(0, L0, []).put('seSide'), place(0, L0, []).put('seLedges'), place(1, L1, []).put('seCorner'), place(2, L2, []).put('seFrontLow'), place(2, L2, []).put('seFront')],
}];

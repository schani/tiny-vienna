import type { Pt2 } from '../../../types';
import { Part, type Mat } from '../../heroes/iconicKit';
import { frame as panel, scroll, shrub, volute } from '../../heroes/palaceKit';
import { festoon, leaf, rosette } from '../../heroes/ringOrnament';
import type { Pieces } from '../plan';
import { tendrils } from './bankgassePieces';
import { each, from, ground, leaves, letters, type Hole } from './herrengassePieces';
import { stoneRail } from './loewelstrassePieces';
import { orb, tube } from './minoritenplatzPieces';
import { both, ledge, number } from './suedwestKit';

/** What only the houses of the Schottengasse have. Each stands on the plane z = 0 of its front, metres from its left end. */

export const S7 = { wall: '#cfccc2', trim: '#d5d1c6', field: '#c5c4be', low: '#d3cfc4', foot: '#a8a398', sash: 'sash#dcdad3', slate: '#474a50', lead: 'metal#73807a', green: '#1f4038', w: 1.7, eaves: 21.15, top: 27.25,
  long: 25.29, school: 27.2, steig: 23.65, long5: [4.76, 9.13, 13.5, 17.87, 22.24], right: [1.75, 6.5, 10.95, 15.4, 19.85, 24.3], steigAt: [1.35, 3.85, 6.35, 8.85, 11.35, 13.6, 17.4, 20.4] } as const;
const L = S7;

/** what surrounds the windows of one axis from the first floor to the eaves; h: half its width */
const axis = (h: number, balcony: boolean) => (t: Part): void => {
  const m = L.trim, e = h + 0.3;
  if (!balcony) { t.box(m, -e - 0.22, e + 0.22, 8.05, 8.72, 0, 0.1); panel(t, m, -h, h, 8.16, 8.62, 0.1, 0.06, 0.03); } ledge(t, m, e + 0.2, 8.86, 0.16);
  for (const s of both) { const c = s * (h + 0.32); t.box(m, c - 0.17, c + 0.17, 8.86, 11.55, 0, 0.1); t.box(m, c - 0.21, c + 0.21, 11.5, 11.66, 0, 0.15); t.box(m, c - 0.15, c + 0.15, 11.66, 12.05, 0.02, 0.16); for (const y of [13.3, 17.68]) { const hi = y < 14 ? 15.95 : 19.5; t.box(m, c - 0.16, c + 0.16, y, hi, 0, 0.08); t.box(m, c - 0.2, c + 0.2, hi - 0.1, hi, 0, 0.13); } t.detail(0.07, () => { for (const o of both) volute(t, m, c + o * 0.13, 19.44, 0.08, 0.09, o === 1 ? 1 : -1, 0.06); }); }
  for (const [lo, hi] of [[8.9, 11.4], [13.32, 15.75], [17.72, 19.4]]) panel(t, m, -h - 0.12, h + 0.12, lo, hi + 0.12, 0, 0.12, 0.045);
  // straight hood over the first floor, breast with a diamond, sill
  t.box(m, -e - 0.14, e + 0.14, 11.62, 12.1, 0, 0.09); t.run([[-e - 0.24, 0], [e + 0.24, 0]], [[0, 12.08], [0.14, 12.1], [0.16, 12.2], [0.34, 12.26], [0.36, 12.4], [0, 12.48]], m);
  t.box(m, -e - 0.12, e + 0.12, 12.55, 13.12, 0, 0.08); panel(t, m, -h - 0.02, h + 0.02, 12.62, 13.05, 0.08, 0.05, 0.025); t.prism(m, [[-0.24, 12.83], [0, 12.66], [0.24, 12.83], [0, 13.0]], 0.08, 0.12); t.detail(0.06, () => rosette(t, m, 0, 12.83, 0.12, 0.09)); ledge(t, m, e + 0.18, 13.3, 0.17);
  // small gable with a ring in the parapet of the third floor
  t.box(m, -h + 0.1, h - 0.1, 17.0, 17.28, 0, 0.1); t.arc(m, 0, 17.17, 0.08, 0.14, 0.1, 0.13, 0, Math.PI * 2, 10); for (const s of both) { const o: Pt2[] = [[s * (h - 0.02), 17.27], [s * (h - 0.02), 17.35], [0, 17.58], [0, 17.48]]; t.prism(m, s > 0 ? o : o.reverse(), 0, 0.19); t.detail(0.06, () => { volute(t, m, s * (h + 0.06), 17.1, 0.02, 0.11, s === 1 ? 1 : -1, 0.06); leaf(t, m, [s * (h + 0.12), 17.02], [s * (h + 0.44), 17.0], 0.12, 0.02, 0.05, 0, true); }); } t.prism(m, [[-h + 0.1, 17.28], [h - 0.1, 17.28], [0, 17.5]], 0, 0.06); ledge(t, m, e + 0.16, 17.68, 0.13);
};
/** slate before the upright wall of the roof model; e0, e1: tangent of half the angle to the next front, so that the hips close */
const hip = (q: Part, len: number, e0: number, e1: number, m: Mat = L.slate): void => q.quad(m, [-0.5 * e0, L.eaves, 0.5], [len + 0.5 * e1, L.eaves, 0.5], [len + 0.36 * e1, L.top, 0.36], [-0.36 * e0, L.top, 0.36]);
/** belts, garlands, brackets and slate that go along a whole front */
const along = (q: Part, len: number, at: readonly number[], h: number, [e0, e1]: Pt2, slate: Mat = L.slate): void => {
  const m = L.trim; q.run([[0, 0], [len, 0]], [[0, 7.62], [0.06, 7.66], [0.08, 7.8], [0.24, 7.88], [0.26, 8.0], [0, 8.08]], m); q.run([[0, 0], [len, 0]], [[0, 16.5], [0.08, 16.54], [0.1, 16.66], [0.34, 16.74], [0.36, 16.88], [0, 16.96]], m); q.box(m, 0, len, 13.12, 13.18, 0, 0.05); q.box(m, 0, len, 16.0, 16.06, 0, 0.05);
  // garland of leaves under the belt
  q.detail(0.09, () => { const n = Math.round(len / 0.46), d = len / n; for (let i = 0; i < n; i++) { const x = (i + 0.5) * d, s = i % 2 ? 1 : -1; leaf(q, m, [x - d * 0.45, 16.28 - s * 0.07], [x + d * 0.4, 16.28 + s * 0.09], 0.2, 0.015, 0.05, s * 0.05, true); if (i % 2) rosette(q, m, x + d * 0.5, 16.28, 0.01, 0.1); } });
  // smooth fields between the windows of the upper floors
  const edge = [0.35, ...at.flatMap((x) => [x - h - 0.62, x + h + 0.62]), len - 0.35]; for (let i = 0; i + 1 < edge.length; i += 2) { const [a, b] = [edge[i], edge[i + 1]]; if (b - a > 0.5) { q.flat(L.field, a, b, 17.75, 19.45, 0.008); panel(q, m, a, b, 17.72, 19.48, 0, 0.05, 0.03); } }
  // eaves on brackets: a scroll at every fourth
  q.box(m, 0, len, 19.62, 20.35, 0, 0.07); { const n = Math.round(len / 0.36); q.detail(0.13, () => { for (let i = 0; i < n; i++) { const x = ((i + 0.5) * len) / n; if (i % 4 !== 1) q.box(m, x - 0.085, x + 0.085, 20.05, 20.42, 0.07, 0.3); } }); for (let i = 1; i < n; i += 4) scroll(q, m, ((i + 0.5) * len) / n, 19.92, 20.44, 0.07, 0.48, 0.21); }
  // slate leaning back before the upright wall of the roof model, sheet metal on its upper edge
  hip(q, len, e0, e1, slate); q.run([[-0.4 * e0, 0], [len + 0.4 * e1, 0]], [[0.2, L.top - 0.22], [0.44, L.top - 0.2], [0.47, L.top - 0.02], [0.54, L.top + 0.06], [0.52, L.top + 0.2], [-0.6, L.top + 0.36]], L.lead);
};
const lean = (y: number): number => 0.5 - ((y - L.eaves) / (L.top - L.eaves)) * 0.14;
/** stone dormer: two arches, or one window for the narrow axes */
const dormerOf = (twin: boolean) => (t: Part): void => {
  const m = L.trim, h = twin ? 1.08 : 0.86, y = L.eaves + 0.1, top = 23.65, z = 0.74; t.box(L.slate, -h, h, y, top, -0.2, z - 0.24);
  const holes = twin ? both.map((s) => ({ x: s * 0.41, w: 0.6, lo: y + 0.42, hi: 23.2, arch: true })) : [{ x: 0, w: 0.98, lo: y + 0.42, hi: 23.2 }]; t.wall(m, -h, h, y, top, holes, z, 0.2); for (const o of holes) t.casement(o, z - 0.16, L.sash, twin ? 1 : 2, 0, '#33424a');
  if (twin) for (const s of both) t.arc(m, s * 0.41, 22.9, 0.3, 0.4, z, z + 0.05, 0, Math.PI, 9); t.run([[-h, z - 0.7], [-h, z], [h, z], [h, z - 0.7]], [[0, top - 0.06], [0.08, top - 0.02], [0.14, top + 0.1], [-0.1, top + 0.2]], L.lead); ledge(t, m, h + 0.05, y + 0.36, 0.1);
};
const upperWindow = (t: Part): void => { const [lo, hi, z] = [24.75, 26.45, lean(25.2) + 0.12]; t.box(L.lead, -0.66, 0.66, lo, hi, -0.1, z); t.pane({ x: 0, w: 1.0, lo: lo + 0.16, hi: hi - 0.16 }, z + 0.01, 'sash#8c5d44', 1, 0, 0.07, '#33424a'); };
const vent = (t: Part): void => { const y = 24.5, z = lean(24.6) + 0.18; t.box(L.lead, -0.26, 0.26, y, y + 0.78, -0.1, z); t.box('#26292c', -0.14, 0.14, y + 0.16, y + 0.6, z, z + 0.012); t.box(L.lead, -0.36, 0.36, y + 0.78, y + 0.88, -0.1, z + 0.08); t.prism(L.lead, [[-0.28, y + 0.88], [0.28, y + 0.88], [0.08, y + 1.14], [-0.08, y + 1.14]], -0.05, z); t.ball(L.lead, [0, y + 1.22, z - 0.14], [0.08, 0.1, 0.08], 6); };
/** joints of the smooth stone on the mezzanine */
const ashlar = (q: Part, len: number, y0: number, y1: number, holes: readonly Pt2[], step = 0.4): void => { const n = Math.round((y1 - y0) / step), s = (y1 - y0) / n; const sorted = [...holes].sort((a, b) => a[0] - b[0]); for (let k = 0; k < n; k++) { const y = y0 + k * s; let at = 0; for (const [a, b] of [...sorted, [len, len] as Pt2]) { if (a - at > 0.1) { q.flat('#a7a398', at, a, y, y + 0.016, 0.004); for (let x = at + 0.7 + (k % 2) * 0.5; x < a - 0.2; x += 1.15) q.flat('#a7a398', x, x + 0.014, y, y + s, 0.004); } at = b; } } };

/** bay on the corner, round the middle of its front; half: half its front, z: how far out, side and end: where it runs back into the walls */
export interface Bay { half: number; z: number; side: Pt2; end: Pt2; relief: boolean; /** how far the stone gable of the spire stands before the bay */ spire: number }
export const bay = (B: Bay) => (q: Part): void => {
  const m = L.trim, { half: h, z, side: [sx, sz], end: [ex, ez] } = B, path: Pt2[] = [[-ex, ez], [-sx, sz], [-h, z], [h, z], [sx, sz], [ex, ez]], small = path.map(([x, v]): Pt2 => [x * 0.82, v - 0.24]);
  const faces: Array<[Pt2, Pt2, number]> = [[path[1], path[2], 0.44], [path[2], path[3], 1.5], [path[3], path[4], 0.44]], rows: Array<[number, number, number, number]> = [[8.05, 8.95, 11.3, 12.1], [12.35, 13.35, 15.7, 16.5], [16.9, 17.75, 19.4, 20.0]];
  for (const [y0, lo, hi, y1] of rows) {
    for (const [a, b, w] of faces) q.on(a, b, (t, len) => { const o = { x: len / 2, w, lo, hi }; t.wall(L.wall, 0, len, y0, y1 + 0.4, [o], 0, 0.22); t.casement(o, -0.16, L.sash, w > 1 ? 2 : 1, 0, '#33424a'); panel(t, m, len / 2 - w / 2 - 0.09, len / 2 + w / 2 + 0.09, lo, hi + 0.09, 0, 0.09, 0.04); if (w > 1) { panel(t, m, len / 2 - 0.8, len / 2 + 0.8, y0 + 0.2, lo - 0.18, 0, 0.06, 0.03); for (const s of both) { t.box(m, len / 2 + s * 0.95 - 0.1, len / 2 + s * 0.95 + 0.1, lo, hi + 0.1, 0, 0.06); t.box(m, len / 2 + s * 0.95 - 0.14, len / 2 + s * 0.95 + 0.14, hi, hi + 0.12, 0, 0.1); } if (y0 === 16.9) { t.prism(m, [[len / 2 - 0.62, 17.42], [len / 2 + 0.62, 17.42], [len / 2, 17.66]], 0, 0.12); } else if (y0 === 12.35) { t.prism(m, [[len / 2 - 0.2, 12.95], [len / 2, 12.78], [len / 2 + 0.2, 12.95], [len / 2, 13.12]], 0, 0.05); t.detail(0.07, () => { for (let i = 0; i < 6; i++) leaf(t, m, [len / 2 - 0.95 + i * 0.32, 16.12], [len / 2 - 0.68 + i * 0.32, 16.24], 0.18, 0.02, 0.05, 0.03, true); }); } } });
    q.run(path, [[0, lo - 0.14], [0.1, lo - 0.1], [0.1, lo - 0.02], [0, lo]], m);
  }
  for (const [y, d] of [[7.75, 0.2], [12.1, 0.3], [16.5, 0.34]]) { q.run(path, [[0, y - 0.05], [d * 0.4, y], [d * 0.5, y + 0.1], [d, y + 0.18], [d, y + 0.3], [-0.1, y + 0.4]], m); }
  for (const [a, b] of [[path[0], path[1]], [path[4], path[5]]]) q.on(a, b, (t, len) => t.flat(L.wall, 0, len, 7.7, 20.4, 0));
  // foot: moulding with flutes, bells, and the picture under it
  q.volume(path, 7.1, 8.1, m, m); q.on(path[2], path[3], (t, len) => t.detail(0.06, () => { const n = 11; for (let i = 0; i < n; i++) t.box('#8d887c', ((i + 0.5) * len) / n - 0.045, ((i + 0.5) * len) / n + 0.045, 7.18, 7.55, 0, 0.012); })); q.run(path, [[0, 7.02], [0.07, 7.06], [0.07, 7.14], [0, 7.18]], m);
  const mid = path.map(([x, v]): Pt2 => [x * 0.9, v - 0.12]); q.volume(mid, 6.75, 7.1, m, m); q.on(mid[2], mid[3], (t, len) => t.detail(0.1, () => { for (let i = 0; i < 7; i++) t.lathe(m, [[0, 6.58], [0.09, 6.64], [0.07, 6.78], [0.04, 6.84]], ((i + 0.5) * len) / 7, 0.03, 7); }));
  if (B.relief) {
    q.volume(small, 5.2, 6.75, m, m); q.on([-h * 0.82 + 0.02, z - 0.24], [h * 0.82 - 0.02, z - 0.24], (t, len) => { const g: Mat = '#c4c0b5'; t.flat('#b9b5aa', 0.12, len - 0.12, 5.4, 6.45, 0.006); panel(t, m, 0.04, len - 0.04, 5.32, 6.54, 0, 0.08, 0.06);
      // four children at their wine
      t.detail(0.06, () => { for (const [x, y, k, s] of [[0.32, 5.45, 0.85, 1], [0.72, 5.42, 0.62, -1], [1.08, 5.45, 0.92, 1], [1.52, 5.42, 0.66, -1]] as Array<[number, number, number, 1 | -1]>) { if (x > len - 0.2) continue; const P = (u: number, v: number, w = 0.05): [number, number, number] => [x + s * u * k, y + v * k, w]; tube(t, g, P(-0.06, 0), P(-0.05, 0.45), 0.045 * k, 0.06 * k, 4); tube(t, g, P(0.12, 0.05), P(0.03, 0.45), 0.045 * k, 0.06 * k, 4); orb(t, g, P(0, 0.6), [0.1 * k, 0.17 * k, 0.06]); orb(t, g, P(0.02, 0.86), [0.075 * k, 0.09 * k, 0.07]); tube(t, g, P(0.06, 0.7), P(0.26, 0.82), 0.035 * k, 0.03 * k, 4); tube(t, g, P(-0.06, 0.7), P(-0.2, 0.52), 0.035 * k, 0.03 * k, 4); } for (let i = 0; i < 6; i++) leaf(t, g, [len - 0.42 + (i % 2) * 0.1, 5.5 + i * 0.14], [len - 0.22 - (i % 2) * 0.12, 5.62 + i * 0.14], 0.12, 0.01, 0.05, 0.02, true); });
    });
  } else { q.volume(small, 6.35, 6.75, m, m); for (const k of [0, 1, 2]) q.volume(small.map(([x, v]): Pt2 => [x * (0.72 - k * 0.22), v - 0.16 - k * 0.14]), 6.05 - k * 0.32, 6.36 - k * 0.32, m, m); }
  // eaves of the bay, stone gable with an arched window, spire of slate with its finial
  q.on(path[2], path[3], (t, len) => { for (let i = 0; i < 4; i++) scroll(t, m, 0.14 + (i * (len - 0.28)) / 3, 19.95, 20.45, 0, 0.36, 0.2); }); q.volume(path, 20.0, 20.5, m, m); q.run(path, [[0, 20.4], [0.36, 20.46], [0.4, 20.6], [0.52, 20.74], [0.56, 20.98], [-0.1, 21.2]], m); q.volume(path.map(([x, v]): Pt2 => [x * 1.14, v + 0.3]), 20.98, 21.12, L.lead, L.lead);
  { const zf = z + B.spire, w = h * 0.86, o = { x: 0, w: 0.82, lo: 21.6, hi: 23.05, arch: true }; q.wall(m, -w, w, 21.1, 23.75, [o], zf, 0.24); q.casement(o, zf - 0.18, L.sash, 2, 0, '#33424a'); q.arc(m, 0, 22.64, 0.41, 0.54, zf, zf + 0.06, 0, Math.PI, 12); for (const s of both) q.quad(m, ...((s > 0 ? [[w, 21.1, zf], [w, 21.1, zf - 1.6], [w, 23.75, zf - 1.6], [w, 23.75, zf]] : [[-w, 21.1, zf - 1.6], [-w, 21.1, zf], [-w, 23.75, zf], [-w, 23.75, zf - 1.6]]) as [[number, number, number], [number, number, number], [number, number, number], [number, number, number]])); q.run([[-w, zf - 1.5], [-w, zf], [w, zf], [w, zf - 1.5]], [[0, 23.68], [0.1, 23.72], [0.16, 23.84], [-0.1, 23.95]], L.lead);
    const c: Pt2 = [0, zf - 0.42], base: Array<[number, number, number]> = [[-w, 23.9, zf - 0.1], [w, 23.9, zf - 0.1], [w + 0.35, 21.2, zf - 1.7], [-w - 0.35, 21.2, zf - 1.7]], tip = 27.6, r = 0.13, up: Array<[number, number, number]> = [[-r, tip, c[1] + r], [r, tip, c[1] + r], [r, tip, c[1] - r], [-r, tip, c[1] - r]]; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; q.quad(L.slate, base[i], base[j], up[j], up[i]); } for (const i of [0, 1]) q.limb(L.lead, base[i], up[i], 0.06, 0.04, 5);
    q.lathe(L.lead, [[0.24, tip - 0.1], [0.2, tip + 0.12], [0.1, tip + 0.6], [0.09, tip + 0.95], [0.2, tip + 1.05], [0.2, tip + 1.16], [0, tip + 1.28]], c[0], c[1], 6); }
};

const portal = (q: Part, x: number): void => {
  const t = new Part(), m = L.trim, a = 0.86, spring = 2.62, n = 12, P = (k: number, r: number): Pt2 => { const u = (Math.PI * k) / n; return [Math.cos(u) * r, spring + Math.sin(u) * r]; };
  for (let k = 0; k < n; k++) { t.prism(m, [P(k, a), P(k, a + 0.3), P(k + 1, a + 0.3), P(k + 1, a)], -0.3, k % 2 ? 0.2 : 0.17); const [p, r] = [P(k, a + 0.3), P(k + 1, a + 0.3)]; t.prism(L.low, [p, [p[0], 4.1], [r[0], 4.1], r], 0, 0.1); }
  for (const s of both) { t.box(m, s * (a + 0.15) - 0.15, s * (a + 0.15) + 0.15, 0, spring, -0.3, 0.17); t.box(m, s * (a + 0.17) - 0.22, s * (a + 0.17) + 0.22, spring - 0.1, spring + 0.06, 0, 0.25); for (let k = 0; k < 9; k++) t.box(L.low, s * 1.5 - 0.3, s * 1.5 + 0.3, 0.3 + k * 0.42, 0.68 + k * 0.42, 0, 0.15); t.box(L.foot, s * 1.5 - 0.34, s * 1.5 + 0.34, -1, 0.3, 0, 0.2); scroll(t, m, s * 1.5, 4.1, 4.62, 0.1, 0.3, 0.34); }
  t.box(m, -1.8, 1.8, 4.1, 4.64, 0, 0.14); t.detail(0.1, () => { for (let k = -3; k < 4; k++) if (k) t.box(m, k * 0.34 - 0.08, k * 0.34 + 0.08, 4.36, 4.62, 0.14, 0.34); orb(t, m, [0, 3.98, 0.26], [0.17, 0.24, 0.13], 8, 6); for (const s of both) leaf(t, m, [s * 0.1, 4.0], [s * 0.55, 4.24], 0.24, 0.14, 0.1, s * 0.08, true); }); t.run([[-1.86, 0], [-1.86, 0.12], [1.86, 0.12], [1.86, 0]], [[0, 4.6], [0.2, 4.66], [0.26, 4.8], [0, 4.88]], m);
  leaves(t, 'sash#3a2620', 0, a * 2, -0.05, spring - 0.05, -0.26); t.box('sash#3a2620', -a, a, spring - 0.1, spring + 0.06, -0.3, -0.16); t.arc('#2b2f30', 0, spring, 0, a, -0.3, -0.27, 0, Math.PI, 14); tendrils(t, 'iron#1f2122', -0.7, 0.7, spring + 0.1, spring + 0.62, -0.2, 3, 0.02);
  // stone balcony on two long scrolls
  for (const s of both) { scroll(t, m, s * 1.32, 5.35, 7.7, 0, 0.72, 0.36); t.detail(0.09, () => { leaf(t, m, [s * 1.32, 5.75], [s * 1.32, 5.2], 0.34, 0.05, 0.14, 0, true); }); } const arc: Pt2[] = [[-1.85, 0], [-1.85, 0.6], [-1.15, 1.12], [1.15, 1.12], [1.85, 0.6], [1.85, 0]]; t.volume(arc, 7.72, 8.02, m, m); t.run(arc, [[-0.02, 7.68], [0.06, 7.74], [0.12, 7.9], [0.12, 8.0], [0, 8.04]], m); stoneRail(t, m, arc, 8.02, 0.92, 0.27);
  for (const [u, v, r, h] of [[-1.55, 0.45, 0.34, 0.5], [-0.8, 0.86, 0.26, 0.6], [0.2, 0.9, 0.28, 0.72], [1.0, 0.86, 0.25, 0.42], [1.55, 0.4, 0.3, 0.45]]) shrub(t, u < -1 ? '#5b3a34' : '#3d4b30', [u, 9.0 + h * 0.6, v], [r, h, r]); q.add(t, x, 0, 0);
};
const plants = (q: Part, x: number, y: number): void => { q.box('#c9c5ba', x - 0.8, x + 0.8, y, y + 0.2, 0.05, 0.3); for (const s of both) shrub(q, '#46543a', [x + s * 0.42, y + 0.36, 0.2], [0.4, 0.26, 0.18]); };

const long = from((q) => {
  const X = L.long5, len = L.long, top = 5.0; const holes: Hole[] = [{ x: 6.3, w: 9.6, lo: 0.35, hi: 3.1, as: 'none', open: true }, { x: 13.5, w: 1.72, lo: -1, hi: 3.48, as: 'none', arch: true, open: true }, { x: 20.05, w: 8.7, lo: -0.1, hi: 4.9, as: 'none', open: true }];
  ground(q, { length: len, top, wall: L.low, trim: L.trim, foot: [0.35, 0.06, L.foot], course: 0, holes }); ashlar(q, 11.4, 3.3, 4.9, [], 0.4);
  // food store under a flat green awning
  { const g: Mat = 'sash#23413a'; for (const [a, b, d] of [[1.5, 4.0, false], [4.05, 6.3, false], [6.4, 8.5, true], [8.6, 11.1, false]] as Array<[number, number, boolean]>) q.shop('supermarket', a, b, d ? 0 : 0.42, 3.1, -0.12, { frame: g, door: d, unit: [1.5, 11.1] }); q.box(g, 1.5, 11.1, 3.0, 3.16, -0.14, 0.06); for (const [x, s] of [[5.3, 'SPAR']] as Array<[number, string]>) letters(q, '#c4262b', s, x, 4.08, 0.62, 0.1, 3.4, 0.08, false); for (const x of [8.0, 1.0]) { q.arc('#1f5a3a', x, 4.05, 0, 0.36, 0.02, 0.12, 0, Math.PI * 2, 18); q.arc('#d8d8d0', x, 4.05, 0.3, 0.33, 0.12, 0.125, 0, Math.PI * 2, 18); q.prism('#d8d8d0', [[x - 0.17, 3.9], [x + 0.17, 3.9], [x, 4.27]], 0.12, 0.13); } }
  // Zum Leupold: dark green fascia, panes behind the striped awning
  { const g: Mat = 'sash#1d3a33'; q.box(g, 15.7, 24.4, 3.95, 4.88, -0.1, 0.12); for (const x of [18.6, 21.5]) q.box('metal#8f8a72', x - 0.03, x + 0.03, 3.98, 4.86, 0.12, 0.14); letters(q, 'metal#b3985a', 'Restaurant  Leupold  Schwemme', 20.05, 4.42, 0.34, 0.125, 5.4, 0.015, true); for (const [a, b, d] of [[15.8, 17.9, false], [17.95, 19.9, true], [19.95, 22.1, false], [22.15, 24.3, true]] as Array<[number, number, boolean]>) q.shop('restaurant', a, b, d ? 0 : 0.5, 3.9, -0.12, { frame: g, door: d, unit: [15.8, 24.3] }); for (const x of [15.72, 19.92, 24.38]) q.box(L.low, x - 0.12, x + 0.12, -1, 3.95, -0.1, 0.08); }
  q.flat('#2a2f2c', 1.5, 11.1, 0.3, 3.1, -0.19); q.flat('#262a28', 15.7, 24.4, -0.2, 4.0, -0.19); for (const x of [4.02, 6.35, 8.55]) q.box('sash#23413a', x - 0.06, x + 0.06, 0, 3.1, -0.15, -0.02); for (const x of [17.92, 22.12]) q.box('sash#1d3a33', x - 0.07, x + 0.07, -0.2, 3.95, -0.15, 0.0); for (const [a, b] of [[15.8, 17.9], [19.95, 22.1]]) q.box('sash#1d3a33', a, b, -0.3, 0.5, -0.17, -0.06);
  number(q, 15.5, 4.3, '7', '#26345c', 0.02); q.box('#26345c', 23.0, 24.0, 5.62, 5.86, 0.01, 0.04); letters(q, '#dddcd6', '1. Schottengasse', 23.5, 5.74, 0.12, 0.043, 0.9, 0.003, true);
  q.run([[0, 0], [len, 0]], [[0, 4.92], [0.08, 4.95], [0.2, 5.06], [0.2, 5.16], [0, 5.22]], L.trim); ashlar(q, len, 5.24, 7.6, X.map((x, i): Pt2 => [x - (i === 2 ? 1.75 : 1.03), x + (i === 2 ? 1.75 : 1.03)])); each(q, 'schotten mezz', [...X], (t) => { panel(t, L.trim, -1.0, 1.0, 5.36, 7.4, 0, 0.14, 0.05); ledge(t, L.trim, 1.05, 5.38, 0.1); });
  along(q, len, X, 0.85, [0.67, 0.24]); each(q, 'schotten axis', X.filter((_, i) => i !== 2), axis(0.85, false)); each(q, 'schotten middle', [X[2]], axis(0.85, true)); each(q, 'schotten dormer', [...X], dormerOf(true)); each(q, 'schotten window', [...X], upperWindow); each(q, 'schotten vent', X.slice(1).map((x, i) => (x + X[i]) / 2), vent); portal(q, X[2]); plants(q, X[0], 8.86); plants(q, X[3], 8.86);
  const t = new Part(); bay({ half: 1.0, z: 0.45, side: [1.6, -0.12], end: [1.75, -1.18], relief: false, spire: 0.32 })(t); q.add(t, 0, 0, 0, -0.593);
});
const right = from((q) => {
  const X = L.right, len = L.school, top = 5.0, g: Mat = 'sash#1d3a33', holes: Hole[] = [{ x: 1.75, w: 2.1, lo: -0.1, hi: 4.75, as: 'none', open: true }, ...[5.4, 8.2].map((x): Hole => ({ x, w: 1.9, lo: 0.5, hi: 3.6, as: 'none', open: true })), { x: 17.2, w: 13.2, lo: -0.1, hi: 4.0, as: 'none', open: true }];
  ground(q, { length: len, top, wall: L.low, trim: L.trim, foot: [0.35, 0.06, L.foot], course: 0, holes }); q.box(g, 0.7, 2.8, 3.8, 4.7, -0.1, 0.1); letters(q, 'metal#b3985a', 'Leupold', 1.75, 4.25, 0.3, 0.11, 1.7, 0.015, true); q.shop('restaurant', 0.75, 2.75, 0, 3.78, -0.12, { frame: g, door: true, unit: [0.75, 2.75] }); for (const x of [5.4, 8.2]) { panel(q, L.trim, x - 1.1, x + 1.1, 0.5, 3.76, 0, 0.15, 0.05); q.shop('restaurant', x - 0.95, x + 0.95, 0.5, 3.6, -0.14, { frame: 'sash#33291f', unit: [4.4, 9.2] }); }
  q.flat('#2a2622', 0.7, 2.8, -0.2, 3.9, -0.19); q.flat('#2a2622', 10.6, 23.8, -0.3, 3.2, -0.2);
  { const w: Mat = 'sash#3b2a20'; for (let i = 0; i < 6; i++) { const a = 10.7 + i * 2.18; q.shop('restaurant', a, a + 2.08, i === 2 ? 0 : 0.6, 3.1, -0.1, { frame: w, door: i === 2, unit: [10.7, 23.7] }); q.box(w, a - 0.1, a + 0.02, -1, 3.2, -0.12, 0.08); } q.box(w, 10.6, 23.8, 3.1, 4.0, -0.14, 0.1); q.box(w, 10.6, 23.8, -1, 0.6, -0.18, -0.08); letters(q, 'metal#b3985a', 'KUPFERDACHL', 17.2, 3.55, 0.34, 0.11, 6, 0.015, true);
    // roof of glass and iron before the door
    const i0: Mat = 'iron#2c2a26'; for (const x of [13.6, 16.1, 18.6]) { q.limb(i0, [x, 3.3, 0.05], [x, 3.75, 2.2], 0.035, 0.03, 6); q.limb(i0, [x, 4.5, 0.05], [x, 3.75, 2.2], 0.03, 0.03, 6); } q.box(i0, 13.5, 18.7, 3.7, 3.8, 2.16, 2.24); q.quad('metal#55605c', [13.5, 3.82, 2.2], [18.7, 3.82, 2.2], [18.7, 4.5, 0.05], [13.5, 4.5, 0.05]); }
  q.run([[0, 0], [len, 0]], [[0, 4.92], [0.08, 4.95], [0.2, 5.06], [0.2, 5.16], [0, 5.22]], L.trim); ashlar(q, len, 5.24, 7.6, X.map((x, i): Pt2 => [x - (i ? 1.03 : 0.65), x + (i ? 1.03 : 0.65)])); each(q, 'schotten mezz', X.slice(1), (t) => { panel(t, L.trim, -1.0, 1.0, 5.36, 7.4, 0, 0.14, 0.05); ledge(t, L.trim, 1.05, 5.38, 0.1); }); panel(q, L.trim, 1.13, 2.37, 5.36, 7.4, 0, 0.12, 0.05);
  along(q, len, X, 0.85, [0.445, 0], '#544c44'); each(q, 'schotten axis', X.slice(1), axis(0.85, false)); each(q, 'schotten single', X.slice(1), dormerOf(false)); each(q, 'schotten window', [...X], upperWindow); each(q, 'schotten vent', X.slice(1).map((x, i) => (x + X[i]) / 2), vent);
  // narrow bay beside the corner: niches with vases of leaves, a gable over the lower one, one window under the eaves
  { const t = new Part(), m = L.trim; for (const [lo, hi] of [[8.9, 11.2], [13.35, 15.7]]) { t.arc(m, 0, hi - 0.45, 0.45, 0.6, 0, 0.09, 0, Math.PI, 12); for (const s of both) t.box(m, s * 0.525 - 0.075, s * 0.525 + 0.075, lo, hi - 0.45, 0, 0.09); t.flat('#b7b3a7', -0.45, 0.45, lo, hi - 0.45, 0.004); t.arc('#b7b3a7', 0, hi - 0.45, 0, 0.45, 0, 0.004, 0, Math.PI, 12); t.detail(0.08, () => { t.lathe(m, [[0.08, lo + 0.75], [0.2, lo + 1.0], [0.24, lo + 1.2], [0.1, lo + 1.3], [0.17, lo + 1.4]], 0, 0.02, 9, -Math.PI / 2, Math.PI / 2); for (let k = 0; k < 6; k++) { const a = -0.9 + k * 0.36; leaf(t, m, [0, lo + 1.4], [Math.sin(a) * 0.38, lo + 1.4 + Math.cos(a) * 0.42], 0.2, 0.03, 0.08, 0, true); } festoon(t, m, -0.3, 0.3, lo + 0.95, 0.05, 0.24, 0.06); leaf(t, m, [0, lo + 0.75], [0, lo + 0.15], 0.3, 0.02, 0.08, 0, true); }); ledge(t, m, 0.72, lo, 0.14); }
    t.box(m, -0.85, 0.85, 11.7, 11.86, 0, 0.26); t.prism(L.wall, [[-0.8, 11.86], [0.8, 11.86], [0, 12.38]], 0, 0.05); for (const s of both) { const o: Pt2[] = [[s * 0.92, 11.86], [s * 0.92, 12.0], [0, 12.6], [0, 12.42]]; t.prism(m, s > 0 ? o : o.reverse(), 0, 0.32); } panel(t, m, -0.6, 0.6, 17.7, 19.5, 0, 0.12, 0.05); ledge(t, m, 0.75, 17.68, 0.13);
    const z = 0.74, h = 0.72, o = { x: 0, w: 0.7, lo: 21.7, hi: 23.3, arch: true }; t.wall(m, -h, h, 21.15, 23.9, [o], z, 0.2); t.casement(o, z - 0.16, L.sash, 1, 0, '#33424a'); t.arc(m, 0, 22.95, 0.35, 0.47, z, z + 0.05, 0, Math.PI, 10); t.arc(m, 0, 23.75, 0, 0.72, z - 0.5, z + 0.03, 0, Math.PI, 12); t.arc(L.lead, 0, 23.75, 0.72, 0.84, z - 0.6, z + 0.1, 0, Math.PI, 12); t.box(L.slate, -h, h, 21.15, 23.9, -0.1, z - 0.24); t.prism(m, [[h, 21.15], [1.2, 21.15], [h, 22.6]], 0.3, z - 0.05); q.add(t, X[0], 0, 0); }
});
const corner = from((q) => {
  const w = 2.24, t = new Part(); q.wall(L.low, 0, w, -1, 5.0, [], 0, 0.2); q.box(L.foot, 0, w, -1, 0.35, 0, 0.06); hip(q, w, 0.77, 0.445);
  q.run([[0, 0], [w, 0]], [[0, 4.92], [0.08, 4.95], [0.2, 5.06], [0.2, 5.16], [0, 5.22]], L.trim); q.arc('#5e1f22', w / 2, 4.1, 0.42, 0.55, 0.04, 0.12, 0, Math.PI * 2, 22); q.arc('#cfcabd', w / 2, 4.1, 0, 0.42, 0.04, 0.08, 0, Math.PI * 2, 22); q.detail(0.08, () => { for (const s of both) leaf(q, '#7a7565', [w / 2 + s * 0.08, 3.86], [w / 2 + s * 0.12, 4.36], 0.16, 0.08, 0.04, s * 0.05, true); });
  q.box('sash#1b332d', w / 2 - 0.62, w / 2 + 0.62, 1.25, 3.2, 0.02, 0.1); for (const [i, s] of ['Leupold', 'WIENER KÜCHE', 'SEIT 1952', 'KUPFERDACHL'].entries()) letters(q, 'metal#b3985a', s, w / 2, 2.85 - i * 0.42, i ? 0.13 : 0.24, 0.104, 1.05, 0.006, true); bay({ half: 1.08, z: 0.75, side: [1.74, 0.1], end: [1.92, -0.92], relief: true, spire: -0.06 })(t); q.add(t, w / 2, 0, 0);
});
const strip = from((q) => { const w = 0.56; q.wall(L.low, 0, w, -1, 5.0, [], 0, 0.2); q.box(L.foot, 0, w, -1, 0.35, 0, 0.06); q.run([[0, 0], [w, 0]], [[0, 4.92], [0.08, 4.95], [0.2, 5.06], [0.2, 5.16], [0, 5.22]], L.trim); hip(q, w, 0.24, 0.77); });
const steig = from((q) => {
  const X = L.steigAt, len = L.steig, holes: Hole[] = X.map((x, i): Hole => (i === 0 || i === 2 ? { x, w: 1.4, lo: -1, hi: 3.2, as: 'door', m: 'sash#3a3f42', ring: 0 } : i > 5 ? { x, w: 1.1, lo: 1.2, hi: 3.0, as: 'sash', m: L.sash, cols: 2, rows: 0, ring: 0.12, out: 0.04, bars: true } : { x, w: 1.6, lo: 0.8, hi: 3.2, as: 'sash', m: 'sash#4a4d4d', cols: 2, rows: 0, ring: 0, bars: true }));
  ground(q, { length: len, top: 5.0, wall: L.low, trim: L.trim, foot: [0.6, 0.06, L.foot], course: 0, holes }); ashlar(q, len, 0.7, 4.9, X.map((x): Pt2 => [x - 0.95, x + 0.95]), 0.42); for (const x of X.slice(0, 6)) for (let k = -2; k < 3; k++) { const o: Pt2[] = [[x + k * 0.36 - 0.17, 3.24], [x + k * 0.36 + 0.17, 3.24], [x + k * 0.44 + 0.2, 3.78], [x + k * 0.44 - 0.2, 3.78]]; q.prism(L.trim, o, 0, 0.04); }
  q.run([[0, 0], [len, 0]], [[0, 4.92], [0.08, 4.95], [0.2, 5.06], [0.2, 5.16], [0, 5.22]], L.trim); ashlar(q, len, 5.24, 7.6, X.map((x): Pt2 => [x - 0.75, x + 0.75])); each(q, 'schotten small', [...X], (t) => { panel(t, L.trim, -0.7, 0.7, 5.36, 7.4, 0, 0.12, 0.05); ledge(t, L.trim, 0.78, 5.38, 0.1); });
  along(q, len, X, 0.55, [0, 0.67]); each(q, 'schotten narrow', [...X], axis(0.55, false)); each(q, 'schotten single', [...X].filter((_, i) => i % 2 === 1), dormerOf(false));
});
export const schotten: Pieces = { schottenLong: long, schottenRight: right, schottenCorner: corner, schottenStrip: strip, schottenSteig: steig };

import type { Pt2 } from '../../../types';
import { crownedShield } from '../../heroes/edgeKit';
import { Part, type Mat } from '../../heroes/iconicKit';
import { frame as panel, scroll, scrollwork, shell, volute } from '../../heroes/palaceKit';
import { festoon, leaf, mask, rosette, vase } from '../../heroes/ringOrnament';
import { GLASS, each, from, ground, letters } from './herrengassePieces';
import { both, bowOf, drops, gabled, ledge, number, rings, rocaille, shelf, wave } from './suedwestKit';

/** What only the houses at the Graben end of the Spiegelgasse have, nos. 3 to 6. Each stands on the plane z = 0 of its front, metres from its left end. */

type V3 = [number, number, number];
/** a wall that follows a bent path, without openings */
const skin = (q: Part, m: Mat, path: Pt2[], y0: number, y1: number): void => q.curve(() => { for (let i = 0; i + 1 < path.length; i++) q.quad(m, [path[i][0], y0, path[i][1]], [path[i + 1][0], y0, path[i + 1][1]], [path[i + 1][0], y1, path[i + 1][1]], [path[i][0], y1, path[i][1]]); });
const mirrored = (left: Pt2[]): Pt2[] => [...left, ...left.map(([x, z]): Pt2 => [-x, z]).reverse()];
const shifted = (path: Pt2[], x: number, grow = 0): Pt2[] => path.map(([u, z]): Pt2 => [x + u * (1 + grow), z > 0 ? z + grow : z]);

// ---------------------------------------------------------------- no. 6, Palais Széchenyi

export const SZE = { wall: '#bcb6ab', high: '#cfccc5', trim: '#c0baaf', stone: '#a09584', foot: '#b1aba0', sash: 'sash#4a3227', length: 31.63, mid: 15.5, axes: [2.0, 4.75, 7.5, 10.15, 20.85, 23.6, 26.35, 29.1] } as const;
const bow = mirrored([[-2.9, 0], [-2.5, 0.05], [-2.15, 0.2], [-1.8, 0.4], [-1.4, 0.58], [-1.0, 0.68]]);
const szePiers = [0.62, 3.37, 6.12, 8.83, 11.72, 19.28, 22.22, 24.97, 27.72, 31.0];
/** window of the two tall storeys, with a pointed or a round hood */
const szeTall = (round: boolean) => (t: Part): void => {
  const m = SZE.trim, h = 0.75;
  // bellied field under the sill
  t.run([[-1.12, 0], [-1.12, 0.03], [1.12, 0.03], [1.12, 0]], [[0, 5.75], [0.24, 5.8], [0.27, 5.95], [0.17, 6.15], [0.1, 6.35], [0.14, 6.55], [0.2, 6.62], [0, 6.64]], m); ledge(t, m, 1.14, 6.85, 0.3);
  panel(t, m, -h - 0.2, h + 0.2, 6.85, 9.7, 0, 0.2, 0.06); for (const s of both) { t.box(m, s * (h + 0.29) - 0.08, s * (h + 0.29) + 0.08, 8.55, 8.68, 0, 0.12); t.detail(0.05, () => { for (let k = 0; k < 4; k++) t.ball(m, [s * (h + 0.29) - 0.06 + k * 0.04, 8.48, 0.06], [0.018, 0.06, 0.02], 4); }); scroll(t, m, s * (h + 0.2), 9.95, 10.55, 0, 0.24, 0.26); }
  // hood: level ends, a point or a bow in the middle; oval shield among leaves under it
  wave(t, m, h + 0.42, 10.52, 0.4, bowOf(0.55, 0.66, !round), 0.24, 20); t.box(m, -h - 0.1, h + 0.1, 9.75, 10.5, 0, 0.04); t.detail(0.12, () => { t.ball(m, [0, 10.3, 0.06], [0.2, 0.26, 0.12], 10); t.arc(m, 0, 10.3, 0.24, 0.35, 0.04, 0.17, 0, Math.PI * 2, 16); shell(t, m, 0, 10.62, 0.1, 0.18); for (const s of both) { volute(t, m, s * 0.42, 10.5, 0.1, 0.13, s === 1 ? 1 : -1, 0.08); leaf(t, m, [s * 0.36, 10.1], [s * 0.82, 10.25], 0.26, 0.05, 0.09, s * 0.14, true); leaf(t, m, [s * 0.1, 10.0], [s * 0.42, 9.86], 0.2, 0.05, 0.08, s * 0.1, true); } });
  { const k = 0.66; panel(t, m, -k - 0.16, k + 0.16, 11.5, 13.71, 0, 0.16, 0.05); ledge(t, m, k + 0.26, 11.5, 0.16); for (const s of both) { t.box(m, s * (k + 0.2) - 0.07, s * (k + 0.2) + 0.07, 13.05, 13.3, 0, 0.09); t.detail(0.05, () => { for (let i = 0; i < 3; i++) t.ball(m, [s * (k + 0.15) + i * 0.05 * s, 11.24, 0.03], [0.02, 0.07, 0.02], 4); }); } }
};
const szeHigh = (t: Part): void => {
  const m = SZE.high, h = 0.62;
  for (const [lo, hi] of [[15.65, 17.2], [18.6, 20.3], [21.5, 22.95]]) { panel(t, m, -h - 0.14, h + 0.14, lo, hi + 0.14, 0, 0.14, 0.05); ledge(t, m, h + 0.22, lo, 0.13); t.detail(0.04, () => { for (const s of both) for (let i = 0; i < 3; i++) t.ball(m, [s * (h + 0.02 + i * 0.05), lo - 0.24, 0.02], [0.018, 0.06, 0.018], 4); }); }
  shelf(t, m, h + 0.3, 17.62, 0.17, 0.18); shelf(t, m, h + 0.26, 20.7, 0.16, 0.18); t.detail(0.1, () => { rocaille(t, m, 0.6, 17.9, 0.42, 0.03); });
};
/** half figure that bends under the hood, a cloth round it, garland down from the hand; s: side of the window it stands on */
const bearer = (q: Part, m: Mat, s: 1 | -1): void => {
  const at = (a: V3): V3 => [a[0] * s, a[1], a[2]], limb = (a: V3, b: V3, r: number, e: number): void => q.limb(m, at(a), at(b), r, e, 8), ball = (c: V3, r: V3): void => q.ball(m, at(c), r, 10);
  ball([0, 0.2, 0.1], [0.3, 0.26, 0.24]); ball([0, 0.5, 0.16], [0.26, 0.24, 0.21]); ball([0.0, 0.86, 0.26], [0.36, 0.28, 0.24]); for (const e of both) { ball([e * 0.15, 0.88, 0.45], [0.14, 0.1, 0.08]); ball([e * 0.37, 1.05, 0.26], [0.15, 0.14, 0.15]); } for (let i = 0; i < 3; i++) for (const e of both) ball([e * 0.06, 0.4 + i * 0.12, 0.35], [0.06, 0.05, 0.04]);
  // head bowed forward, hair and beard
  ball([-0.02, 1.26, 0.52], [0.145, 0.18, 0.165]); ball([-0.02, 1.35, 0.44], [0.19, 0.17, 0.2]); ball([-0.03, 1.08, 0.62], [0.1, 0.15, 0.09]); ball([-0.03, 1.25, 0.68], [0.03, 0.05, 0.04]); q.detail(0.08, () => { for (let i = 0; i < 9; i++) { const a = (i / 8) * Math.PI; ball([-0.02 + Math.cos(a) * 0.18, 1.33 + Math.sin(a) * 0.12, 0.5], [0.06, 0.07, 0.07]); } });
  // outer arm bent up behind the head, inner one down to the garland
  limb([0.4, 1.06, 0.26], [0.62, 1.42, 0.34], 0.125, 0.1); limb([0.62, 1.42, 0.34], [0.16, 1.58, 0.3], 0.1, 0.07); limb([-0.38, 1.04, 0.28], [-0.42, 0.62, 0.42], 0.125, 0.1); limb([-0.42, 0.62, 0.42], [0.02, 0.36, 0.56], 0.095, 0.065); ball([0.04, 0.34, 0.58], [0.09, 0.07, 0.07]);
  // cloth
  for (let i = 0; i < 6; i++) limb([-0.34 + i * 0.03, 0.16 - i * 0.07, 0.2 + i * 0.03], [0.34, 0.24 - i * 0.09, 0.18], 0.075, 0.06); limb([0.5, 1.5, 0.12], [0.6, 0.6, 0.1], 0.1, 0.14); limb([0.6, 0.6, 0.1], [0.34, 0.0, 0.14], 0.14, 0.09);
  volute(q, m, 0, -0.42, 0.06, 0.3, s === 1 ? 1 : -1, 0.24);
  const n = 11, P = (i: number): V3 => { const u = i / n; return [0.06 + 0.42 * u ** 2.2 + Math.sin(u * 6) * 0.05, 0.28 - 1.95 * u, 0.5 - 0.06 * u]; }; for (let i = 0; i < n; i++) { const c = P(i), r = 0.13 + (i % 3) * 0.02; ball(c, [r, 0.12, 0.12]); q.detail(0.08, () => { ball([c[0] + 0.12, c[1] + 0.05, c[2] + 0.05], [0.07, 0.06, 0.05]); ball([c[0] - 0.12, c[1] - 0.04, c[2] + 0.04], [0.06, 0.07, 0.05]); const o: Pt2 = [c[0] * s, c[1]]; leaf(q, m, o, [o[0] + (i % 2 ? 0.28 : -0.28), o[1] - 0.12], 0.15, c[2], 0.06, 0.04, true); }); }
};
/** child with flowers on its lap, sitting on the end of the gable */
const child = (q: Part, m: Mat, s: 1 | -1): void => {
  const limb = (a: V3, b: V3, r: number, e: number): void => q.limb(m, [a[0] * s, a[1], a[2]], [b[0] * s, b[1], b[2]], r, e, 7), ball = (c: V3, r: V3): void => q.ball(m, [c[0] * s, c[1], c[2]], r, 9);
  ball([0, 0.18, 0], [0.2, 0.17, 0.17]); ball([-0.02, 0.42, 0.02], [0.17, 0.2, 0.14]); ball([-0.03, 0.8, 0.06], [0.135, 0.15, 0.14]); ball([-0.03, 0.88, 0.02], [0.15, 0.11, 0.15]); limb([-0.03, 0.6, 0.02], [-0.03, 0.72, 0.04], 0.06, 0.06); ball([-0.05, 0.77, 0.19], [0.05, 0.05, 0.03]);
  limb([0.1, 0.14, 0.08], [0.4, 0.12, 0.22], 0.1, 0.075); limb([0.4, 0.12, 0.22], [0.58, -0.16, 0.2], 0.075, 0.045); limb([0.0, 0.12, 0.12], [0.3, -0.04, 0.3], 0.1, 0.075); limb([0.3, -0.04, 0.3], [0.42, -0.34, 0.26], 0.07, 0.045);
  limb([0.13, 0.54, 0.04], [0.28, 0.34, 0.16], 0.06, 0.05); limb([0.28, 0.34, 0.16], [0.12, 0.24, 0.26], 0.05, 0.035); limb([-0.17, 0.54, 0.04], [-0.3, 0.32, 0.14], 0.06, 0.05); limb([-0.3, 0.32, 0.14], [-0.12, 0.22, 0.26], 0.05, 0.035);
  limb([-0.2, 0.5, -0.06], [-0.34, 0.1, -0.02], 0.09, 0.12); for (let i = 0; i < 12; i++) { const u = i / 11; ball([-0.45 + u * 1.2, 0.02 - 0.32 * Math.max(0, u - 0.4) * 1.6 + 0.07 * Math.sin(i * 2.3), 0.24 + 0.06 * Math.sin(i * 1.7)], [0.1, 0.09, 0.09]); }
};
// A continuous archivolt and entablature replace the many mouldings and
// carvings together. Keep the outline of both curved wings and their doors.
const portalAtDistance = (q: Part): void => {
  const m = SZE.stone, wood = 'sash#4d2f22';
  q.flat(wood, -1.28, 1.28, -1, 2.9, .17);
  q.flat('#594432', -1.28, 1.28, 2.9, 4.02, .17);
  const edge = (i: number): V3 => [1.28 * Math.cos(i * Math.PI / 8), 2.85 + 1.15 * Math.sin(i * Math.PI / 8), .63];
  for (let i = 0; i < 8; i++) {
    const a = edge(i), b = edge(i + 1);
    q.quad(m, b, a, [a[0], 4.4, .63], [b[0], 4.4, .63]);
    q.quad(m, [a[0], a[1], .17], [b[0], b[1], .17], b, a, .75);
  }
  for (const s of both) {
    const c = s * 1.86, x = s * 4.08;
    q.box(m, c - .58, c + .58, -1, 4.4, .05, .63);
    q.box('#aaa294', c - .5, c + .5, -1, 1.1, .63, 1.22);
    q.lathe(m, [[.4, 1.1], [.3, 4.35], [.46, 4.55]], c, .72, 6, -Math.PI / 2, Math.PI / 2);
    q.box(m, x - .32, x + .32, -1, 4.4, 0, .42);
    const a: Pt2 = [s * 4.2, .2], b: Pt2 = [s * 2.25, .5];
    q.on(s < 0 ? a : b, s < 0 ? b : a, (p, l) => {
      const u = l / 2 - s * .04;
      p.flat(m, 0, l, -1, 4.5, 0);
      p.flat(s < 0 ? '#383531' : wood, u - .53, u + .53, -1, 2.38, .08);
      p.prism('#5b4836', Array.from({ length: 8 }, (_, i) =>
        [u + .38 * Math.cos(i * Math.PI / 4), 3.52 + .5 * Math.sin(i * Math.PI / 4)] as Pt2), 0, .07);
    });
    const wing: Pt2[] = [[4.85, 5.36], [3.85, 5.8], [2.85, 6.93], [2.85, 7.29], [3.85, 6.16], [4.85, 5.72]];
    q.prism(m, wing.map(([u, y]) => [s * u, y]), 0, .8);
    const seated: Pt2[] = [[2.66, 7.1], [3.24, 6.89], [3.66, 7.06], [3.42, 7.54], [3.21, 7.84],
      [3.13, 8.29], [2.87, 8.29], [2.82, 7.94], [2.69, 7.68]];
    q.prism(SZE.wall, seated.map(([u, y]) => [s * u, y]), .45, .8);
  }
  q.run(mirrored([[-4.6, 0], [-4.6, .42], [-2.4, .6], [-2.4, 1.12], [-1.35, 1.12], [-1.2, .72]]),
    [[0, 4.36], [0, 5.04], [.17, 5.32], [0, 5.36]], m);
  q.box(m, -2.4, 2.4, 5.3, 6.42, 0, 1.16);
  q.prism(m, [[0, 4.5], [.64, 4.95], [.64, 5.68], [0, 6.14], [-.64, 5.68], [-.64, 4.95]], .88, 1.27);
  q.flat('#26345c', -3.6, -2.7, 4.28, 4.56, .57);
  q.flat('#23262f', 2.86, 3.14, 4.26, 4.58, .57);
};
const szePortal = (q: Part): void => {
  const m = SZE.stone, wood = 'sash#4d2f22', iron = 'iron#1d1c1c', out = 0.55;
  // centre with the arch: flat ellipse, moulded band, door of swung leaves, grille in the lunette
  const a = 1.28, y0 = 2.85, r = 1.15, n = 18, E = (k: number, e: number): Pt2 => { const t = Math.PI * (k / n); return [Math.cos(t) * (a + e), y0 + Math.sin(t) * (r + e)]; };
  for (let k = 0; k < n; k++) { const [x1, v1] = E(k, 0), [x2, v2] = E(k + 1, 0); q.prism(m, [[x1, v1], [x1, 5.0], [x2, 5.0], [x2, v2]].map(([x, y]): Pt2 => [x, y]), 0.1, out); q.quad(m, [x2, v2, 0.1], [x1, v1, 0.1], [x1, v1, out], [x2, v2, out], 0.75); for (const [e0, e1, d] of [[0, 0.12, 0.06], [0.12, 0.26, 0.11], [0.26, 0.32, 0.16]]) q.prism(m, [E(k, e0), E(k, e1), E(k + 1, e1), E(k + 1, e0)], out, out + d); }
  for (const s of both) { const u = s * (a + 0.28); q.box(m, u - 0.28, u + 0.28, -1, y0, 0.05, out); q.box(m, s * (a + 0.16) - 0.16, s * (a + 0.16) + 0.16, -1, y0 - 0.1, out, out + 0.08); q.box(m, s * (a + 0.16) - 0.22, s * (a + 0.16) + 0.22, y0 - 0.1, y0 + 0.02, out, out + 0.16); }
  q.box(wood, -a, a, y0 - 0.12, y0 + 0.02, 0.12, 0.3); q.flat('#6b5236', -a, a, 2.6, 4.02, 0.11); q.box(wood, -a, a, -1, 2.62, 0.11, 0.17); { const k = 14, up = (t: number): number => 2.62 + 0.5 * Math.cos((t * Math.PI) / 2) ** 1.4; for (let i = 0; i < k; i++) { const u = -1 + (2 * i) / k, v = -1 + (2 * (i + 1)) / k; q.prism(wood, [[u * a, 2.6], [v * a, 2.6], [v * a, up(v)], [u * a, up(u)]], 0.11, 0.2); q.prism(wood, [[u * a, up(u) - 0.02], [v * a, up(v) - 0.02], [v * a, up(v) + 0.12], [u * a, up(u) + 0.12]], 0.11, 0.33); } }
  for (const s of both) { const c = s * 0.66; for (const [lo, hi] of [[0.25, 1.0], [1.2, 2.55]]) { panel(q, wood, c - 0.46, c + 0.46, lo, hi, 0.17, 0.08, 0.04); panel(q, wood, c - 0.32, c + 0.32, lo + 0.16, hi - 0.16, 0.17, 0.04, 0.03); } } q.box(wood, -0.07, 0.07, -0.2, 3.0, 0.17, 0.27); q.detail(0.06, () => { for (let k = 0; k < 11; k++) leaf(q, wood, [0, 0.4 + k * 0.23], [0, 0.6 + k * 0.23], 0.13, 0.26, 0.05, k % 2 ? 0.03 : -0.03, true); }); q.ball('metal#8f7642', [0.2, 1.35, 0.24], 0.035, 6);
  q.detail(0.08, () => { for (const [u, v, h] of [[-1.0, -0.42, 3.45], [-0.4, 0.4, 3.88], [0.42, 1.0, 3.45]]) scrollwork(q, iron, u, v, 2.98, h, 0.36, 0.42); for (const x of [-0.75, -0.38, 0, 0.38, 0.75]) q.limb(iron, [x, 2.9, 0.36], [x * 1.05, 2.85 + 1.13 * Math.sqrt(1 - (x / 1.28) ** 2), 0.36], 0.014, 0.014, 4); });
  // flanks turned a little outward: small door, scrolls, oval grille with four long blocks
  for (const s of both) { const p0: Pt2 = [s * 4.2, 0.2], p1: Pt2 = [s * 2.25, 0.5], [u, v] = s < 0 ? [p0, p1] : [p1, p0]; q.on(u, v, (t, l) => {
    t.flat(m, 0, l, -1, 4.75, 0); const c = l / 2 + s * -0.04; t.box('#8a7c66', c - 0.62, c + 0.62, -1, 2.45, 0, 0.06); if (s < 0) t.shop('home', c - 0.53, c + 0.53, 0.05, 2.38, 0.07, { frame: 'sash#2b2623', unit: [c - 0.53, c + 0.53], door: true }); else { t.box(wood, c - 0.53, c + 0.53, -0.5, 2.38, 0.06, 0.08); t.flat('#211d1a', c - 0.33, c + 0.33, 1.15, 2.2, 0.085); panel(t, wood, c - 0.4, c + 0.4, 1.08, 2.27, 0.08, 0.07, 0.03); panel(t, wood, c - 0.4, c + 0.4, 0.3, 0.9, 0.08, 0.06, 0.03); scrollwork(t, iron, c - 0.33, c + 0.33, 1.16, 2.19, 0.1, 0.35); }
    t.prism(m, [[c - 0.12, 2.42], [c + 0.12, 2.42], [c + 0.19, 2.95], [c - 0.19, 2.95]], 0, 0.14); t.detail(0.1, () => { for (const e of both) { volute(t, m, c + e * 0.62, 2.6, 0.03, 0.15, e === 1 ? 1 : -1, 0.08); volute(t, m, c + e * 0.36, 2.82, 0.03, 0.1, e === 1 ? -1 : 1, 0.07); t.limb(m, [c + e * 0.55, 2.7, 0.05], [c + e * 0.36, 2.78, 0.05], 0.04, 0.03, 4); } });
    const o = (e: number, k: number): Pt2[] => Array.from({ length: k }, (_, i): Pt2 => [c + Math.cos((i * 2 * Math.PI) / k) * (0.38 + e), 3.52 + Math.sin((i * 2 * Math.PI) / k) * (0.5 + e)]); t.prism(m, o(0.09, 24), 0, 0.06); t.prism('#6b5236', o(0, 24), 0.055, 0.065); t.detail(0.08, () => { scrollwork(t, iron, c - 0.27, c + 0.27, 3.16, 3.88, 0.075, 0.36); t.limb(iron, [c, 3.04, 0.08], [c, 4.0, 0.08], 0.014, 0.014, 4); });
    t.prism(m, [[c - 0.11, 4.1], [c + 0.11, 4.1], [c + 0.17, 4.46], [c - 0.17, 4.46]], 0, 0.06); for (const e of both) for (const y of [3.95, 3.02]) { const o: Pt2[] = [[c + e * 0.42, y - 0.08], [c + e * 0.8, y - 0.14], [c + e * 0.8, y + 0.14], [c + e * 0.34, y + 0.14]]; t.prism(m, e > 0 ? o : o.reverse(), 0, 0.045); }
    t.detail(0.04, () => { for (const y of [0.7, 1.35, 2.0, 2.7, 3.4, 4.1]) for (const [a0, b0] of [[0, c - 0.75], [c + 0.75, l]]) if (b0 - a0 > 0.06) t.flat('#8d7f69', a0, b0, y, y + 0.025, 0.004); }); }); }
  // outer pilasters with a tassel, columns with swung capitals on tall pedestals
  for (const s of both) { const x = s * 4.08, z = 0.12; q.box(m, x - 0.42, x + 0.42, -1, 1.02, 0, z + 0.34); q.box(m, x - 0.46, x + 0.46, 1.02, 1.12, 0, z + 0.38); q.box(m, x - 0.36, x + 0.36, 1.12, 1.32, 0, z + 0.28); q.box(m, x - 0.29, x + 0.29, 1.3, 4.35, 0, z + 0.2); panel(q, m, x - 0.21, x + 0.21, 1.45, 3.2, z + 0.2, 0.04, 0.03); scroll(q, m, x, 3.75, 4.35, z + 0.18, 0.18, 0.5); q.detail(0.08, () => { for (let k = 0; k < 5; k++) leaf(q, m, [x, 3.75 - k * 0.22], [x, 3.5 - k * 0.22], 0.26 - k * 0.03, z + 0.2, 0.07, 0, true); });
    const c = s * 1.86, e = 0.72; q.box('#aaa294', c - 0.5, c + 0.5, -1, 1.02, 0.05, e + 0.5); q.box('#aaa294', c - 0.54, c + 0.54, 0.98, 1.1, 0.05, e + 0.54); q.lathe(m, [[0.46, 1.1], [0.47, 1.18], [0.42, 1.26], [0.37, 1.32], [0.345, 1.36], [0.34, 2.6], [0.3, 4.45], [0.33, 4.5], [0.29, 4.55], [0.34, 4.95]], c, e, 16); q.box(m, c - 0.4, c + 0.4, 4.95, 5.05, 0.1, e + 0.42); for (const k of both) { volute(q, m, c + k * 0.36, 4.78, e + 0.24, 0.17, k === 1 ? 1 : -1, 0.16); q.detail(0.08, () => leaf(q, m, [c + k * 0.32, 4.62], [c + k * 0.3, 4.3], 0.16, e + 0.28, 0.06, 0, true)); } q.detail(0.08, () => rosette(q, m, c, 4.86, e + 0.4, 0.11)); }
  // entablature that turns out over the columns and swings forward in the middle
  const path = mirrored([[-4.6, 0], [-4.6, 0.42], [-3.55, 0.42], [-2.45, 0.6], [-2.4, 1.12], [-1.35, 1.12], [-1.2, 0.72], [-0.8, 0.82], [-0.35, 0.88]]), hi = mirrored([[-2.4, 0], [-2.4, 1.12], [-1.35, 1.12], [-1.2, 0.72], [-0.8, 0.82], [-0.35, 0.88]]);
  q.run(path, [[-0.12, 4.36], [-0.12, 4.75], [-0.02, 4.8], [0, 4.98], [-0.08, 5.04], [-0.08, 5.1], [0.14, 5.2], [0.18, 5.32], [-0.3, 5.36]], m); q.run(hi, [[-0.12, 5.3], [-0.1, 5.75], [0.02, 5.85], [0.08, 6.0], [0.24, 6.12], [0.26, 6.32], [0.32, 6.42], [-0.2, 6.5]], m); q.volume(hi, 6.38, 6.5, 'metal#5c5f5e', m);
  // swung halves of the gable with a shell under each, a volute at the upper end
  for (const s of both) { const k = 12, P = (i: number, e: number): Pt2 => { const u = i / k, x = 4.85 - 2.0 * u, y = 5.36 + 0.12 * u + 1.45 * (u ** 2.1); return [s * x, y + e]; }; for (let i = 0; i < k; i++) for (const [e0, e1, z] of [[0, 0.16, 0.66], [0.16, 0.36, 0.8]]) { const o = [P(i, e0), P(i + 1, e0), P(i + 1, e1), P(i, e1)]; q.prism(m, s < 0 ? o : o.reverse(), 0, z); } for (let i = 0; i < k; i++) { const o = [P(i, 0.36), P(i + 1, 0.36), P(i + 1, 0.39), P(i, 0.39)]; q.prism('metal#5c5f5e', s < 0 ? o : o.reverse(), 0, 0.82); const f = [[P(i, 0)[0], 5.34] as Pt2, [P(i + 1, 0)[0], 5.34] as Pt2, P(i + 1, 0.02), P(i, 0.02)]; q.prism(m, s < 0 ? f : f.reverse(), 0, 0.42); } volute(q, m, s * 2.82, 7.05, 0.3, 0.32, s === 1 ? -1 : 1, 0.6); shell(q, m, s * 3.12, 5.62, 0.42, 0.6); q.detail(0.1, () => leaf(q, m, [s * 2.75, 5.45], [s * 2.75, 6.1], 0.4, 0.44, 0.12, s * 0.08, true));
    const t = new Part(); child(t, SZE.wall, s); q.add(t, s * 3.02, 7.36, 0.52, 0, 1.0); }
  // arms with crowned helmets in a swung frame, leaves along the arch
  crownedShield(q, m, 0, 4.72, 0.98, 1.5); q.ball(m, [0, 5.3, 0.86], [0.56, 0.85, 0.18], 14); q.arc(m, 0, 5.32, 0.6, 0.72, 0.84, 1.06, 0, Math.PI * 2, 24); for (const s of both) { volute(q, m, s * 0.7, 5.95, 0.92, 0.2, s === 1 ? 1 : -1, 0.16); volute(q, m, s * 0.66, 4.68, 0.92, 0.2, s === 1 ? 1 : -1, 0.16); q.limb(m, [s * 0.78, 5.85, 0.96], [s * 0.8, 4.8, 0.96], 0.08, 0.08, 6); q.detail(0.1, () => { leaf(q, m, [s * 0.25, 6.25], [s * 0.85, 6.35], 0.24, 1.0, 0.1, s * 0.1, true); leaf(q, m, [s * 0.8, 4.6], [s * 1.25, 4.2], 0.24, 0.66, 0.1, s * 0.08, true); leaf(q, m, [s * 1.0, 5.0], [s * 1.5, 4.75], 0.26, 0.66, 0.1, s * 0.12, true); for (let k = 0; k < 6; k++) { const [x, y] = E(s > 0 ? 2 + k : n - 2 - k, 0.19); rosette(q, m, x, y, 0.67, 0.075); } }); } shell(q, m, 0, 6.35, 0.98, 0.3); volute(q, m, -0.13, 4.38, 0.9, 0.15, -1, 0.2); volute(q, m, 0.13, 4.38, 0.9, 0.15, 1, 0.2);
  q.box('#26345c', -3.6, -2.7, 4.28, 4.56, 0.42, 0.46); letters(q, '#e9e8e2', '1.,Spiegelgasse', -3.15, 4.42, 0.13, 0.465, 0.8, 0.004, true); number(q, 3.0, 4.44, '6', '#23262f', 0.44);
};
const szechenyi = from((q) => {
  const { length: L, mid: C, axes: X, wall, high, trim: m, foot } = SZE, slab = '#bdb8ae', dark = 'sash#2a2625';
  ground(q, { length: L, top: 5.55, wall, trim: m, foot: [0.01, 0.01, foot], course: 0, holes: [{ x: 5.6, w: 10.9, lo: -1, hi: 5.2, as: 'none' }, { x: 25.8, w: 11.4, lo: -1, hi: 5.2, as: 'none' }] });
  // left: stone slabs with two deep windows; right: a white and a black shop
  { q.box(slab, 0, 11.05, -1, 4.95, 0, 0.09); q.detail(0.04, () => { for (let y = 0.3; y < 4.9; y += 0.42) for (const [a, b] of [[0, 1.75], [6.35, 7.4]]) q.flat('#a39e94', a, b, y, y + 0.02, 0.094); }); q.box('#3a3a3c', 0, 11.05, 4.95, 5.3, 0, 0.16); for (const [a, b, d] of [[1.75, 6.35, -1], [7.4, 10.95, 1]]) { q.box('#2c2b2b', a - 0.06, b + 0.06, 0.12, 4.55, 0.02, 0.1); const w = (b - a) / 2; for (let i = 0; i < 2; i++) q.shop('home', a + i * w + 0.04, a + (i + 1) * w - 0.04, d > 0 && i ? 0.12 : 0.35, 4.45, 0.11, { frame: dark, unit: [a, b], door: d > 0 && i === 1 }); }
    q.box('#2b2f45', 1.18, 1.26, 3.85, 5.05, 0.75, 1.75); for (const e of both) q.on([1.22 + e * 0.045, 1.25 + e * 0.5], [1.22 + e * 0.045, 1.25 - e * 0.5], (t) => { t.box('#e2e1de', 0.03, 0.97, 3.88, 5.02, 0, 0.005); t.prism('#6e2430', [[0.5, 4.95], [0.3, 4.62], [0.5, 4.3], [0.7, 4.62]], 0.005, 0.01); letters(t, '#38343c', 'RAHIMI & RAHIMI', 0.5, 4.08, 0.1, 0.006, 0.8, 0.003, true); }); q.limb('iron#22252a', [1.22, 4.45, 0], [1.22, 4.45, 0.8], 0.03, 0.03, 5); }
  { q.box('#d6d5d1', 19.95, 25.3, -1, 5.0, 0, 0.08); for (const [a, b, d] of [[20.55, 22.1, false], [22.35, 23.3, true], [23.55, 25.0, false]] as const) q.shop('men', a, b, d ? 0.12 : 0.45, 4.1, 0.09, { frame: 'sash#33312f', unit: [20.55, 25.0], door: d }); q.box('#232324', 25.3, L, -1, 5.0, 0, 0.1); for (const [a, b, d] of [[25.6, 28.0, false], [28.15, 29.2, true], [29.35, 31.35, false]] as const) q.shop('fashion', a, b, d ? 0.12 : 0.45, 2.75, 0.11, { frame: dark, unit: [25.6, 31.35], door: d }); q.pane({ x: 28.45, w: 5.6, lo: 3.45, hi: 4.85 }, 0.11, dark, 4, 1, 0.08, GLASS); q.box('#8e2026', 25.5, 31.45, 2.95, 3.3, 0.1, 0.2); q.box('#a9a59b', 19.95, L, 5.0, 5.25, 0, 0.14); }
  q.run([[0, 0], [C - 4.3, 0]], [[0, 5.28], [0.08, 5.32], [0.14, 5.45], [0.12, 5.62], [0, 5.76]], m); q.run([[C + 4.3, 0], [L, 0]], [[0, 5.28], [0.08, 5.32], [0.14, 5.45], [0.12, 5.62], [0, 5.76]], m);
  const portal = new Part();
  portal.version(-1, () => szePortal(portal));
  portal.version(2, () => portalAtDistance(portal));
  q.add(portal, C, 0, 0);
  // giant pilasters on pedestals with leaden caps
  each(q, 'szechenyi pier', szePiers, (t) => {
    t.box(m, -0.46, 0.46, 5.6, 7.9, 0, 0.26); t.run([[-0.5, 0], [-0.5, 0.28], [0.5, 0.28], [0.5, 0]], [[0, 7.72], [0.06, 7.78], [0.14, 7.9], [-0.1, 8.06]], '#8b8d8c'); t.box(m, -0.42, 0.42, 8.02, 8.4, 0, 0.17); t.box(m, -0.36, 0.36, 8.4, 13.9, 0, 0.11); panel(t, m, -0.27, 0.27, 8.6, 13.6, 0.11, 0.03, 0.02);
    t.box(m, -0.4, 0.4, 13.75, 14.6, 0, 0.16); for (const s of both) volute(t, m, s * 0.36, 14.28, 0.16, 0.19, s === 1 ? 1 : -1, 0.14); t.box(m, -0.55, 0.55, 14.5, 14.64, 0, 0.3); t.detail(0.1, () => { festoon(t, m, -0.3, 0.3, 14.1, 0.18, 0.24, 0.07); shell(t, m, 0, 14.25, 0.17, 0.18); for (let k = 0; k < 3; k++) leaf(t, m, [0, 13.85 - k * 0.2], [0, 13.6 - k * 0.2], 0.2 - k * 0.04, 0.12, 0.06, 0, true); });
  });
  each(q, 'szechenyi pointed', [0, 3, 4, 7].map((i) => X[i]), szeTall(false)); each(q, 'szechenyi round', [1, 2, 5, 6].map((i) => X[i]), szeTall(true)); each(q, 'szechenyi high', [...X], szeHigh);
  q.detail(0.05, () => { const cuts = [...X.map((x): [number, number] => [x - 1.0, x + 1.0]), ...szePiers.map((x): [number, number] => [x - 0.36, x + 0.36]), [C - 2.9, C + 2.9] as [number, number]].sort((a, b) => a[0] - b[0]); for (let y = 8.6; y < 14; y += 0.72) { let at = 0; for (const [a, b] of [...cuts, [L, L] as [number, number]]) { if (a - at > 0.08) q.flat('#aba69b', at, a, y, y + 0.022, 0.004); at = Math.max(at, b); } } });
  // bow in the middle through three storeys, main cornice swings round it
  const B = shifted(bow, C), all: Pt2[] = [[0, 0], ...B, [L, 0]], f = 0.68;
  q.version(1, () => {
    skin(q, wall, B.slice(0, 6), 6.4, 14.7);
    skin(q, wall, B.slice(6), 6.4, 14.7);
    skin(q, high, B.slice(0, 6), 14.7, 18.0);
    skin(q, high, B.slice(6), 14.7, 18.0);
  });
  q.on([C - 1, f], [C + 1, f], (t, l) => {
    const c = l / 2, one = { x: c, w: 1.62, lo: 6.6, hi: 9.75, arch: true }, two = { x: c, w: 1.3, lo: 11.55, hi: 13.75 }, three = { x: c, w: 1.2, lo: 15.7, hi: 17.35 };
    t.wall(wall, 0, l, 6.4, 11.0, [one], 0, 0.16); t.wall(wall, 0, l, 11.0, 14.7, [two], 0, 0.16); t.wall(high, 0, l, 14.7, 18.0, [three], 0, 0.14); t.pane(one, -0.14, SZE.sash, 2, 3, 0.07, GLASS); t.casement(two, -0.14, SZE.sash, 2, 3, GLASS); t.casement(three, -0.12, SZE.sash, 2, 3, GLASS);
    t.arc(m, c, 8.94, 0.81, 0.97, 0, 0.12, 0, Math.PI, 20); for (const s of both) t.box(m, c + s * 0.89 - 0.08, c + s * 0.89 + 0.08, 6.6, 8.94, 0, 0.12); t.prism(m, [[c - 0.16, 9.7], [c + 0.16, 9.7], [c + 0.26, 10.45], [c - 0.26, 10.45]], 0, 0.22); const g = new Part(); festoon(g, m, 0.25, 1.05, 10.15, 0.1, 0.16, 0.09); festoon(g, m, -1.05, -0.25, 10.15, 0.1, 0.16, 0.09); for (const s of both) volute(g, m, s * 1.12, 9.7, 0.06, 0.2, s === 1 ? 1 : -1, 0.12); t.add(g, c, 0, 0);
    panel(t, m, c - 0.8, c + 0.8, 11.55, 13.9, 0, 0.14, 0.05); panel(t, high, c - 0.74, c + 0.74, 15.7, 17.5, 0, 0.13, 0.05); const h = new Part(); rocaille(h, m, 0.75, 14.25, 0.5, 0.04); for (const s of both) for (const y of [12.0, 12.6, 13.2]) volute(h, m, s * 1.05, y, 0.0, 0.17, s === 1 ? 1 : -1, 0.07); t.add(h, c, 0, 0);
  });
  q.run(shifted(bow, C, 0.02), [[0, 10.62], [0.1, 10.66], [0.16, 10.82], [0.42, 10.94], [0.46, 11.12], [-0.2, 11.3]], m); q.run(shifted(bow, C), [[0, 11.3], [0.06, 11.32], [0.06, 11.5], [0, 11.52]], m);
  q.run(all, [[0, 14.6], [0.1, 14.63], [0.14, 14.78], [0.3, 14.88], [0.44, 14.98], [0.48, 15.2], [0.52, 15.28], [0, 15.42]], m); q.run(all, [[0.0, 15.4], [0.5, 15.27], [0.53, 15.28], [0.53, 15.3], [0, 15.44]], '#7f8281');
  { const top = shifted(bow, C, 0.1); q.run(shifted(bow, C), [[0, 17.75], [0.08, 17.8], [0.12, 17.95], [0.28, 18.05], [0.3, 18.2], [-0.3, 18.24]], high); q.volume(shifted(bow, C, 0.08), 18.05, 18.24, high, high); const iron = 'iron#1f2022', r = 0.16; for (let i = 1; i + 2 < top.length; i++) { const a = top[i], b = top[i + 1]; q.on([a[0], a[1] + r], [b[0], b[1] + r], (t, l) => { t.box(iron, 0, l, 19.1, 19.15, -0.03, 0.03); t.box(iron, 0, l, 18.3, 18.33, -0.015, 0.015); if (l > 0.3) scrollwork(t, iron, 0.02, l - 0.02, 18.34, 19.1, 0, 0.4); t.version(2, () => t.screen(iron, 0, l, 18.3, .85, .03)); }); } for (const s of both) q.on(s < 0 ? [C - 2.5 * 1.1, 0] : [C + 2.5 * 1.1, 0.31], s < 0 ? [C - 2.5 * 1.1, 0.31] : [C + 2.5 * 1.1, 0], (t, l) => { t.box(iron, 0, l, 19.1, 19.15, -0.03, 0.03); t.box(iron, 0, l, 18.3, 18.33, -0.015, 0.015); }); for (const s of both) scroll(q, high, C + s * 2.3, 17.1, 17.8, 0.08, 0.2, 0.36); }
  { const t = new Part(); panel(t, high, -0.72, 0.72, 18.3, 20.44, 0, 0.14, 0.05); shelf(t, high, 0.9, 20.7, 0.16, 0.18); panel(t, high, -0.76, 0.76, 21.5, 23.09, 0, 0.14, 0.05); q.add(t, C, 0, 0); }
  for (const s of both) {
    const t = new Part();
    t.version(-1, () => bearer(t, wall, s));
    t.version(2, () => {
      const figure: Pt2[] = [[0, -.56], [.36, -.12], [.68, 1.42], [.15, 1.58], [-.18, 1.48], [-.5, 1], [-.43, .45]];
      t.prism(wall, figure.map(([x, y]) => [s * x, y]), -.25, .45);
    });
    q.add(t, C + s * 1.98, 9.2, .42);
  }
  // hanging trophies between the windows, consoles under the cornice
  const gaps = [...szePiers.slice(1, 4), 11.95, 19.05, ...szePiers.slice(6, 9), 0.55, 30.95];
  each(q, 'szechenyi trophy', gaps, (t) => t.detail(0.1, () => { shell(t, high, 0, 20.75, 0.03, 0.26); for (const s of both) volute(t, high, s * 0.24, 20.55, 0.02, 0.12, s === 1 ? 1 : -1, 0.07); t.ball(high, [0, 20.35, 0.05], [0.18, 0.22, 0.07], 8); for (let k = 0; k < 4; k++) leaf(t, high, [0, 20.2 - k * 0.3], [0, 19.85 - k * 0.3], 0.26 - k * 0.045, 0.02, 0.07, 0, true); }));
  each(q, 'szechenyi console', gaps, (t) => { scroll(t, high, 0, 22.75, 23.72, 0, 0.36, 0.5); t.box(high, -0.32, 0.32, 23.62, 23.74, 0, 0.42); t.detail(0.1, () => { t.ball(high, [0, 22.55, 0.06], [0.17, 0.2, 0.08], 8); for (let k = 0; k < 3; k++) leaf(t, high, [0, 22.35 - k * 0.24], [0, 22.05 - k * 0.24], 0.24 - k * 0.05, 0.02, 0.07, 0, true); }); });
  q.box(high, 0, L, 23.72, 24.35, 0, 0.7);
  // banner of red cloth on a slanting pole
  for (const x of [6.12, 25.6]) { q.limb('metal#8d8f90', [x, 14.0, 0.15], [x, 15.2, 1.6], 0.035, 0.03, 6); const n = 9, w = 0.95, y0 = 9.2; for (let i = 0; i < n; i++) { const u = i / n, v = (i + 1) / n, z = (t: number): number => 0.95 + 0.12 * Math.sin(t * 5), hem = (t: number): number => 15.0 - (15.0 - y0) * t; for (const e of both) { const o: V3[] = [[x + e * 0.008, hem(v), z(v) - w / 2], [x + e * 0.008, hem(v), z(v) + w / 2], [x + e * 0.008, hem(u) + (u === 0 ? 0.1 : 0), z(u) + w / 2], [x + e * 0.008, hem(u) - (u === 0 ? 0.35 : 0), z(u) - w / 2]]; if (e < 0) q.quad('#8e2229', o[0], o[1], o[2], o[3]); else q.quad('#8e2229', o[1], o[0], o[3], o[2]); } } }
});

// ---------------------------------------------------------------- no. 4: white, a wide bay on a deep cove, windows in twos

export const ARI = { wall: '#d4d1cb', trim: '#dad7d1', low: '#cbc7bf', sash: 'sash#46352d', length: 20.71, ends: [2.5, 18.21], bays: [7.0, 13.7], mid: 10.35, top: [2.5, 7.0, 10.35, 13.7, 18.21] } as const;
const ARIY = [[8.75, 10.75], [12.55, 14.55], [16.45, 18.4]] as const;
const pairOrnament = (half: number) => (t: Part): void => {
  const m = ARI.trim, h = half;
  for (const [i, [lo, hi]] of ARIY.entries()) {
    for (const s of both) { t.box(m, s * (h + 0.12) - 0.12, s * (h + 0.12) + 0.12, lo - 0.05, hi + 0.25, 0, 0.07); t.box(m, s * (h + 0.3) - 0.06, s * (h + 0.3) + 0.06, lo + 0.25, hi + 0.1, 0, 0.04); } t.box(m, -h - 0.24, h + 0.24, hi, hi + 0.24, 0, 0.07); ledge(t, m, h + 0.34, lo, 0.17);
    if (h > 0.7) { t.box(m, -0.13, 0.13, lo, hi, 0, 0.06); scroll(t, m, 0, hi - 0.5, hi + 0.06, 0.04, 0.16, 0.24); t.box(m, -0.17, 0.17, lo, lo + 0.22, 0, 0.1); }
    if (i < 2) { const y = hi + 1.0; for (const s of both) { t.run(s < 0 ? [[-h - 0.36, 0], [-h - 0.36, 0.06], [-h * 0.42, 0.06]] : [[h * 0.42, 0.06], [h + 0.36, 0.06], [h + 0.36, 0]], [[0, y - 0.2], [0.1, y - 0.18], [0.24, y - 0.08], [0.28, y + 0.02], [-0.06, y + 0.1]], m); const o: Pt2[] = [[s * h * 0.5, y - 0.1], [s * h * 0.5, y + 0.12], [0, y + (i ? 0.3 : 0.62)], [0, y + (i ? 0.1 : 0.42)]]; t.prism(m, s > 0 ? o : o.reverse(), 0, 0.42); if (i) volute(t, m, s * h * 0.42, y + 0.16, 0.05, 0.16, s === 1 ? -1 : 1, 0.32); scroll(t, m, s * (h + 0.2), y - 0.62, y - 0.18, 0, 0.18, 0.2); }
      t.detail(0.1, () => { t.ball(m, [0, y - 0.18, 0.1], [0.2, 0.28, 0.13], 10); t.arc(m, 0, y - 0.18, 0.23, 0.33, 0.06, 0.2, 0, Math.PI * 2, 16); shell(t, m, 0, y + 0.12, 0.14, 0.2); for (const s of both) { leaf(t, m, [s * 0.32, y - 0.42], [s * (h + 0.1), y - 0.22], 0.28, 0.05, 0.1, s * 0.14, true); volute(t, m, s * 0.4, y - 0.02, 0.08, 0.12, s === 1 ? 1 : -1, 0.08); } leaf(t, m, [0, y - 0.45], [0, y - 0.85], 0.24, 0.08, 0.09, 0, true); }); }
    else t.detail(0.06, () => { for (const x of h > 0.7 ? [-0.55, 0.55] : [0]) { t.box(m, x - 0.16, x + 0.16, hi + 0.2, hi + 0.34, 0, 0.13); rosette(t, m, x, hi + 0.12, 0.07, 0.09); } });
  }
};
const arion = from((q) => {
  const { length: L, wall, trim: m, low, ends: E, bays: B, mid: C, top: T, sash } = ARI, a = 4.75, b = 15.95, d = 0.8, r0 = 9.35, r1 = 11.35, dr = 0.5, dark = 'sash#232326', y0 = 8.6, y1 = 19.3;
  const low9 = [1.8, 3.25, 5.6, 7.5, 10.35, 13.2, 15.1, 17.5, 18.95];
  ground(q, { length: L, top: 7.7, wall: low, trim: low, foot: [0.3, 0.02, '#8f8a82'], course: 0, holes: [] });
  // grey frame with house door and showroom, shops between piers
  { const g = '#8d8c8a'; q.box(g, 0.75, 4.75, -1, 4.05, 0, 0.16); panel(q, g, 0.95, 4.55, 3.1, 3.9, 0.16, 0.06, 0.02); q.box('sash#3d2a22', 1.0, 2.6, -0.5, 2.98, 0.16, 0.2); q.box('sash#33231c', 1.08, 2.52, 2.35, 2.92, 0.2, 0.215); for (const s of both) for (const [lo, hi] of [[0.2, 0.85], [0.95, 2.05]]) panel(q, 'sash#3d2a22', 1.8 + s * 0.36 - 0.27, 1.8 + s * 0.36 + 0.27, lo, hi, 0.2, 0.06, 0.03); number(q, 1.8, 2.22, '4', '#26345c', 0.21); q.shop('jewelry', 3.05, 4.4, 0.12, 2.45, 0.17, { frame: dark, unit: [3.05, 4.4], door: true }); q.box('#1f1e1f', 3.05, 4.4, 2.5, 3.0, 0.16, 0.22); letters(q, '#bfa15a', 'ARIONJEWELRY', 3.72, 2.8, 0.15, 0.225, 1.2, 0.004, true); letters(q, '#bfa15a', 'SHOWROOM', 3.72, 2.6, 0.1, 0.225, 0.7, 0.004, false); }
  { q.box('#d5d2cb', 5.1, 8.75, 2.55, 3.85, 0, 0.14); letters(q, '#2a2826', "GENTLEMEN'", 6.92, 3.45, 0.13, 0.145, 1.1, 0.004, false); letters(q, '#2a2826', 'CONCEPT STORE', 6.92, 3.1, 0.3, 0.145, 3.0, 0.01, false); for (const [u, v, k] of [[5.2, 6.4, false], [6.5, 7.55, false], [7.65, 8.65, true]] as const) q.shop('men', u, v, k ? 0.12 : 0.85, 2.4, 0.03, { frame: dark, unit: [5.2, 8.65], door: k }); }
  { q.box('#1b1b1d', 9.0, 15.7, 3.0, 4.0, 0, 0.16); letters(q, '#dcdad2', 'Weidler', 12.3, 3.5, 0.42, 0.165, 2.0, 0.01, true); for (let i = 0; i < 5; i++) q.shop(i < 2 ? 'cafe' : 'jewelry', 9.05 + i * 1.33, 10.33 + i * 1.33, i === 1 || i === 3 ? 0.12 : 0.6, 2.95, 0.03, { frame: dark, unit: [9.05, 15.7], door: i === 1 || i === 3 }); for (let i = 0; i < 2; i++) q.shop('gift', 16.0 + i * 2.25, 18.18 + i * 2.25, i ? 0.6 : 0.12, 2.95, 0.03, { frame: dark, unit: [16.0, 20.45], door: !i }); q.box('#b9a47c', 15.95, L - 0.15, 3.05, 3.95, 0, 0.22); letters(q, '#3a2f1e', 'ITTNER', 18.2, 3.5, 0.36, 0.225, 2.0, 0.008, true); }
  // boxes that stand out: hairdresser, Weidler, shoes
  for (const [x, y, s, w, c] of [[8.9, 4.35, 'AGOPIAN', 1.35, '#1c1b1c'], [11.45, 5.3, 'Weidler', 1.5, '#1c1b1c']] as const) { q.box(c, x - 0.1, x + 0.1, y - 0.28, y + 0.28, 0.25, 0.25 + w); for (const e of both) q.on([x + e * 0.103, 0.25 + w / 2 + (e * w) / 2], [x + e * 0.103, 0.25 + w / 2 - (e * w) / 2], (t, l) => letters(t, '#d8d6d0', s, l / 2, y, 0.24, 0, w * 0.82, 0.004, s === 'Weidler')); q.box('iron#22252a', x - 0.02, x + 0.02, y - 0.03, y + 0.03, 0, 0.3); }
  for (const [i, x] of low9.entries()) { q.pane({ x, w: 1.08, lo: 4.35, hi: 6.55 }, 0.012, sash, 1, 1, 0.06, GLASS); panel(q, low, x - 0.6, x + 0.6, 4.3, 6.62, 0, 0.07, 0.05); if (i < 4) { q.box('#1c1b1c', x - 0.5, x + 0.5, 4.38, 4.74, 0.03, 0.05); letters(q, '#c9c7c2', 'AGOPIAN', x, 4.56, 0.13, 0.055, 0.8, 0.004, false); } } q.box(low, 0, L, 4.05, 4.2, 0, 0.09);
  // belt with small blocks beside the bay, shells at the ends
  for (const [u, v] of [[0, a], [b, L]]) { q.run([[u, 0], [v, 0]], [[0, 7.15], [0.08, 7.18], [0.1, 7.3], [0.1, 7.55], [0.26, 7.62], [0.32, 7.82], [0.36, 7.95], [0.1, 8.1], [0, 8.3]], m); q.detail(0.1, () => { const n = Math.round((v - u) / 0.42); for (let k = 0; k < n; k++) q.box(m, u + ((k + 0.5) * (v - u)) / n - 0.09, u + ((k + 0.5) * (v - u)) / n + 0.09, 7.36, 7.56, 0.08, 0.22); }); } for (const x of [0.62, L - 0.62]) { shell(q, m, x, 6.65, 0.06, 0.42); }
  // cove that carries the bay, ribs along it, scrolls and shells
  { const k = 8, P = (j: number): Pt2[] => { const f = Math.sin((j / k) * (Math.PI / 2)), y = d * (1 - Math.cos((j / k) * (Math.PI / 2))) + 0.02, i = (1 - f) * 0.0 + (d - y) * 0.7; return [[a + i, 0], [a + i, y * 0.55], [a + i + 0.28, y], [b - i - 0.28, y], [b - i, y * 0.55], [b - i, 0]]; }, Y = (j: number): number => 6.75 + 1.15 * Math.sin((j / k) * (Math.PI / 2)); q.curve(() => { for (let j = 0; j < k; j++) { const p = P(j), s = P(j + 1); for (let i = 0; i + 1 < p.length; i++) q.quad(m, [p[i][0], Y(j), p[i][1]], [p[i + 1][0], Y(j), p[i + 1][1]], [s[i + 1][0], Y(j + 1), s[i + 1][1]], [s[i][0], Y(j + 1), s[i][1]], 0.9); } });
    for (const x of [a + 0.75, r0 - 0.1, r1 + 0.1, b - 0.75]) { scroll(q, m, x, 6.7, 7.9, 0.1, 0.75, 0.42); shell(q, m, x, 7.45, 0.72, 0.3); } { const t = new Part(); rocaille(t, m, 0.85, 7.05, 0.55, 0.3); for (const s of both) { volute(t, m, s * 0.5, 7.35, 0.4, 0.24, s === 1 ? 1 : -1, 0.2); } q.add(t, C, 0, 0); } }
  const path: Pt2[] = [[a, 0], [a, d * 0.55], [a + 0.28, d], [r0, d], [r0, dr], [r1, dr], [r1, d], [b - 0.28, d], [b, d * 0.55], [b, 0]], plain: Pt2[] = [[a, 0], [a, d * 0.55], [a + 0.28, d], [b - 0.28, d], [b, d * 0.55], [b, 0]];
  q.run(plain, [[0, 7.85], [0.06, 7.88], [0.1, 8.0], [0.22, 8.08], [0.26, 8.25], [0.1, 8.42], [-0.3, 8.62]], m); q.volume(plain, 7.88, 8.6, m, m);
  // fronts of the bay
  const light = (x: number): number[] => [x - 0.55, x + 0.55], storeys = [[y0, 12.0], [12.0, 15.9], [15.9, y1]] as const;
  for (const [u, v, z, xs, w] of [[a + 0.28, r0, d, light(B[0]), 0.8], [r1, b - 0.28, d, light(B[1]), 0.8], [r0, r1, dr, [C], 0.95]] as const) q.on([u, z], [v, z], (t, l) => { for (const [i, [lo, hi]] of storeys.entries()) { const [p, r] = ARIY[i], H = xs.map((x) => ({ x: x - u, w, lo: p, hi: r })); t.wall(wall, 0, l, lo, hi, H, 0, 0.16); for (const h of H) t.casement(h, -0.14, sash, w > 0.9 ? 2 : 1, 2, GLASS); } });
  for (const [i, j] of [[0, 1], [1, 2], [3, 4], [5, 6], [7, 8], [8, 9]]) q.on(path[i], path[j], (t, l) => t.flat(wall, 0, l, y0, y1, 0));
  { const t = new Part(); each(t, 'arion pair', [...B], pairOrnament(0.98)); q.add(t, 0, 0, d); const s = new Part(); each(s, 'arion one', [C], pairOrnament(0.5)); q.add(s, 0, 0, dr); each(q, 'arion pair', [...E], pairOrnament(0.98)); }
  // pilaster strips in three layers with notched ends
  const strip = (t: Part, x: number, w: number): void => { for (const [lo, hi] of [[8.75, 11.7], [12.0, 15.6], [15.95, 18.9]]) { t.box(m, x - w / 2, x + w / 2, lo, hi, 0, 0.06); panel(t, m, x - w / 2 + 0.09, x + w / 2 - 0.09, lo + 0.15, hi - 0.15, 0.06, 0.05, 0.03); t.box(m, x - w / 2 - 0.03, x + w / 2 + 0.03, hi - 0.06, hi, 0, 0.1); } };
  { const t = new Part(); for (const x of [a + 0.62, r0 - 0.42, r1 + 0.42, b - 0.62]) strip(t, x, 0.56); q.add(t, 0, 0, d); for (const x of [0.62, 4.32, 16.38, L - 0.62]) strip(q, x, x < 1 || x > 20 ? 0.8 : 0.5); }
  for (const s of both) { const x = s < 0 ? 0.62 : L - 0.62; q.arc(m, x, 18.55, 0.12, 0.3, 0.06, 0.16, 0, Math.PI * 2, 16); }
  // belt over the bay: rings between bands; low parapet of the terrace
  const round: Pt2[] = [[0, 0], ...plain, [L, 0]]; q.volume([[r0, dr], [r1, dr], [r1, d], [r0, d]].map(([x, z]): Pt2 => [x, z]).reverse(), 18.95, 19.35, m, m); for (const x of [r0 + 0.5, C, r1 - 0.5]) scroll(q, m, x, 18.4, 18.98, dr, 0.28, 0.22);
  q.run(round, [[0, 19.05], [0.08, 19.08], [0.12, 19.22], [0.26, 19.3], [0.3, 19.45], [0.04, 19.55], [0, 19.6]], m); q.volume(plain, 19.5, 20.1, m, m); q.run(round, [[0, 20.0], [0.07, 20.02], [0.09, 20.12], [-0.12, 20.16]], m); for (const [u, v] of [[0.1, a], [b, L - 0.1]]) { const t = new Part(); rings(t, m, (v - u) / 2 - 0.1, 19.8, 0.16, 0.0); q.add(t, (u + v) / 2, 0, 0); } { const t = new Part(); rings(t, m, (b - a) / 2 - 0.4, 19.8, 0.16, 0.0); q.add(t, (a + b) / 2, 0, d); }
  q.detail(0.03, () => { for (let x = a + 0.3; x < b - 0.2; x += 0.16) q.limb('iron#3a3c3e', [x, 20.12, d - 0.05], [x + (Math.round(x * 6.25) % 2 ? 0.05 : -0.05), 20.32, d - 0.03], 0.006, 0.004, 3); });
  // top storey: awnings on arms, strips of fruit between, triglyphs and blocks under the cornice
  each(q, 'arion top', [...T], (t) => { panel(t, m, -1.04, 1.04, 20.35, 22.45, 0, 0.14, 0.06); shelf(t, m, 1.16, 22.68, 0.2, 0.18); });
  for (const x of T.slice(1)) { const c = '#d8d5cd', y = 22.05, e = 21.2, z = 0.75; q.quad(c, [x - 0.9, e, z], [x + 0.9, e, z], [x + 0.9, y, 0.06], [x - 0.9, y, 0.06]); q.quad(c, [x - 0.9, y - 0.01, 0.06], [x + 0.9, y - 0.01, 0.06], [x + 0.9, e - 0.01, z], [x - 0.9, e - 0.01, z], 0.7); q.box(c, x - 0.9, x + 0.9, e - 0.16, e, z - 0.01, z + 0.01); q.box('#5a5550', x - 0.9, x + 0.9, e - 0.17, e - 0.13, z - 0.012, z + 0.012); }
  const S = [0.6, 4.72, 8.68, 12.02, 15.98, L - 0.6]; each(q, 'arion strip', S, (t) => { t.box(m, -0.26, 0.26, 20.3, 22.75, 0, 0.05); t.detail(0.08, () => { for (let k = 0; k < 8; k++) { t.ball(m, [k % 2 ? 0.05 : -0.05, 20.55 + k * 0.27, 0.07], [0.1, 0.1, 0.06], 6); leaf(t, m, [0, 20.5 + k * 0.27], [k % 2 ? -0.2 : 0.2, 20.68 + k * 0.27], 0.12, 0.05, 0.05, 0, true); } }); });
  q.box(m, 0, L, 22.78, 22.9, 0, 0.12); q.detail(0.06, () => { const n = Math.round(L / 1.0); for (let k = 0; k <= n; k++) for (const e of [-0.16, 0, 0.16]) { const x = (k * L) / n + e; if (x > 0.05 && x < L - 0.05) q.box(m, x - 0.05, x + 0.05, 22.95, 23.6, 0, 0.06); } });
});

// ---------------------------------------------------------------- nos. 3 and 5: cream, arched windows behind balusters, glass front of the bank Pinschof & Co

export const PIN = { wall: '#d9d1bb', trim: '#dcd7c6', sash: 'sash#5a3a2a', length: 28.38, mid: 14.08, axes: [1.75, 4.8, 7.85, 10.9, 17.26, 20.31, 23.4, 26.55] } as const;
const baluster = (q: Part, m: Mat, x: number, y: number, h: number, z: number): void => q.lathe(m, [[0.06, y], [0.05, y + h * 0.1], [0.075, y + h * 0.32], [0.03, y + h * 0.5], [0.075, y + h * 0.68], [0.05, y + h * 0.9], [0.06, y + h]], x, z, 6);
/** ornament of a window over all storeys; `first`: the richer one at the ends */
const pinWindow = (first: boolean) => (t: Part): void => {
  const m = PIN.trim, h = 0.68;
  // arch between small pilasters, brackets with leaves, gable with a lion's head
  t.arc(m, 0, 12.62, h, h + 0.15, 0, 0.09, 0, Math.PI, 18); for (const s of both) { t.box(m, s * (h + 0.1) - 0.1, s * (h + 0.1) + 0.1, 10.9, 12.62, 0, 0.09); t.box(m, s * (h + 0.1) - 0.13, s * (h + 0.1) + 0.13, 12.52, 12.66, 0, 0.13); t.box(m, s * (h + 0.42) - 0.15, s * (h + 0.42) + 0.15, 10.9, 13.0, 0, 0.12); scroll(t, m, s * (h + 0.42), 12.95, 13.85, 0.05, 0.3, 0.3); t.detail(0.1, () => leaf(t, m, [s * (h + 0.42), 13.1], [s * (h + 0.42), 12.6], 0.24, 0.12, 0.08, 0, true)); }
  t.box(m, -h - 0.3, h + 0.3, 13.42, 13.86, 0, 0.05); gabled(t, m, h + 0.72, 14.08, 0.62, 0.42); t.detail(0.1, () => { mask(t, m, 0, 14.32, 0.12, 0.36); for (const s of both) leaf(t, m, [s * 0.22, 14.24], [s * 0.85, 14.2], 0.2, 0.08, 0.07, 0, true); }); t.detail(0.08, () => { const n = 16; for (let k = 0; k < n; k++) { const x = -h - 0.6 + ((k + 0.5) * 2 * (h + 0.6)) / n; t.box(m, x - 0.035, x + 0.035, 13.76, 13.86, 0, 0.18); } });
  // pedestals and balusters under the sill
  for (const s of both) t.box(m, s * (h + 0.36) - 0.3, s * (h + 0.36) + 0.3, 10.1, 10.9, 0, 0.22); t.box(m, -h - 0.7, h + 0.7, 10.76, 10.92, 0, 0.28); t.box(m, -h, h, 10.04, 10.18, 0, 0.24); t.flat('#b9b19b', -h, h, 10.18, 10.76, 0.02); t.detail(0.06, () => { for (let k = 0; k < 6; k++) baluster(t, m, -h + 0.12 + k * 0.224, 10.18, 0.58, 0.14); });
  // second storey
  { const lo = 15.35, hi = 17.45, k = 0.62; panel(t, m, -k - 0.14, k + 0.14, lo, hi + 0.14, 0, 0.14, 0.06); for (const s of both) { t.box(m, s * (k + 0.3) - 0.13, s * (k + 0.3) + 0.13, lo, 18.0, 0, 0.1); t.box(m, s * (k + 0.3) - 0.16, s * (k + 0.3) + 0.16, 17.36, 17.5, 0, 0.14); scroll(t, m, s * (k + 0.3), 17.95, 18.36, 0.02, 0.24, 0.24); } ledge(t, m, k + 0.5, lo, 0.24); t.box(m, -k - 0.1, k + 0.1, 17.7, 18.3, 0, 0.05); t.detail(0.1, () => { t.ball(m, [0, 18.0, 0.08], [0.15, 0.2, 0.09], 8); festoon(t, m, -0.6, -0.12, 18.12, 0.08, 0.16, 0.06); festoon(t, m, 0.12, 0.6, 18.12, 0.08, 0.16, 0.06); });
    if (first) { const n = 14, w = k + 0.62, arc = (i: number, e: number): Pt2 => { const u = 1 - (2 * i) / n; return [u * w, 18.5 + 0.5 * (1 - u * u) + e]; }; t.box(m, -w, w, 18.34, 18.52, 0, 0.36); t.prism(m, [...Array.from({ length: n + 1 }, (_, i) => arc(i, 0)), [-w, 18.48], [w, 18.48]], 0, 0.1); for (let i = 0; i < n; i++) t.prism(m, [arc(i + 1, 0), arc(i, 0), arc(i, 0.17), arc(i + 1, 0.17)], 0, 0.42); } else shelf(t, m, k + 0.6, 18.62, 0.42, 0.28); }
  // third
  { const lo = 19.25, hi = 20.65, k = 0.56; panel(t, m, -k - 0.13, k + 0.13, lo, hi + 0.13, 0, 0.13, 0.06); for (const s of both) { t.box(m, s * (k + 0.26) - 0.1, s * (k + 0.26) + 0.1, lo, 20.85, 0, 0.08); scroll(t, m, s * (k + 0.26), 20.6, 21.02, 0.02, 0.2, 0.2); t.detail(0.08, () => leaf(t, m, [s * (k + 0.26), 20.55], [s * (k + 0.26), 20.1], 0.15, 0.08, 0.05, 0, true)); } ledge(t, m, k + 0.42, lo, 0.2); if (first) { gabled(t, m, k + 0.55, 21.2, 0.36, 0.34); t.detail(0.1, () => { mask(t, m, 0, 21.32, 0.12, 0.3); }); } else shelf(t, m, k + 0.55, 21.24, 0.36, 0.26); }
  // fourth: flat arch in a frame with shoulders
  { const lo = 21.95, hi = 23.3, k = 0.54; for (const s of both) t.box(m, s * (k + 0.13) - 0.13, s * (k + 0.13) + 0.13, lo, hi + 0.2, 0, 0.09); const n = 8; for (let i = 0; i < n; i++) { const u = -1 + (2 * i) / n, v = -1 + (2 * (i + 1)) / n, f = (e: number): number => hi - 0.22 * e * e; t.prism(m, [[u * k, f(u)], [v * k, f(v)], [v * k, hi + 0.2], [u * k, hi + 0.2]], 0, 0.09); } ledge(t, m, k + 0.36, lo, 0.18); shelf(t, m, k + 0.42, 23.78, 0.22, 0.22); }
};
const pinOriel = (q: Part): void => {
  const { wall, trim: m, sash } = PIN, d = 0.8, path: Pt2[] = [[-1.85, 0], [-1.85, 0.12], [-1.12, d], [1.12, d], [1.85, 0.12], [1.85, 0]];
  // big scrolls and a plate carry it
  for (const x of [-1.2, 1.2]) { scroll(q, m, x, 8.3, 9.95, 0, 0.72, 0.5); q.detail(0.1, () => leaf(q, m, [x, 9.0], [x, 8.2], 0.42, 0.3, 0.16, 0, true)); } q.quad(m, [-1.6, 9.3, 0.02], [1.6, 9.3, 0.02], [1.1, 9.95, d - 0.1], [-1.1, 9.95, d - 0.1]);
  q.volume(path, 9.9, 10.2, m, m); q.run(path, [[0, 9.85], [0.08, 9.9], [0.12, 10.05], [0.24, 10.12], [0.24, 10.26], [0, 10.32]], m);
  const face = (a: Pt2, b: Pt2, w: number): void => q.on(a, b, (t, l) => {
    const c = l / 2, one = { x: c, w, lo: 11.05, hi: 13.2, arch: true }, two = { x: c, w, lo: 15.45, hi: 17.4 }; t.wall(wall, 0, l, 10.2, 14.5, [one], 0, 0.14); t.wall(wall, 0, l, 14.5, 18.6, [two], 0, 0.14); t.pane(one, -0.12, sash, w > 0.9 ? 2 : 1, 3, 0.06, GLASS); t.casement(two, -0.12, sash, w > 0.9 ? 2 : 1, 2, GLASS);
    t.arc(m, c, 13.2 - w / 2, w / 2, w / 2 + 0.11, 0, 0.08, 0, Math.PI, 14); for (const s of both) t.box(m, c + s * (w / 2 + 0.055) - 0.055, c + s * (w / 2 + 0.055) + 0.055, 11.05, 13.2 - w / 2, 0, 0.08); panel(t, m, c - w / 2 - 0.1, c + w / 2 + 0.1, 15.45, 17.5, 0, 0.1, 0.05);
    t.flat('#b9b19b', c - w / 2, c + w / 2, 10.4, 10.95, 0.004); t.detail(0.06, () => { const n = Math.max(3, Math.round(w / 0.22)); for (let k = 0; k < n; k++) baluster(t, m, c - w / 2 + ((k + 0.5) * w) / n, 10.4, 0.54, 0.05); }); t.box(m, 0, l, 10.94, 11.06, 0, 0.12); for (const x of [0.05, l - 0.05]) { t.box(m, x - 0.1, x + 0.1, 11.06, 13.6, 0, 0.09); t.box(m, x - 0.1, x + 0.1, 15.1, 17.8, 0, 0.09); }
    if (w > 0.9) { const g = new Part(); gabled(g, m, 1.12, 14.12, 0.48, 0.3); g.detail(0.1, () => mask(g, m, 0, 14.28, 0.1, 0.3)); const n = 12, W = 1.15, arc = (i: number, e: number): Pt2 => { const u = 1 - (2 * i) / n; return [u * W, 18.5 + 0.5 * (1 - u * u) + e]; }; g.prism(m, [...Array.from({ length: n + 1 }, (_, i) => arc(i, 0)), [-W, 18.46], [W, 18.46]], -0.3, 0.06); for (let i = 0; i < n; i++) g.prism(m, [arc(i + 1, 0), arc(i, 0), arc(i, 0.17), arc(i + 1, 0.17)], -0.3, 0.32); festoon(g, m, -0.55, 0.55, 18.1, 0.05, 0.22, 0.07); t.add(g, c, 0, 0); }
  });
  face(path[1], path[2], 0.56); face(path[2], path[3], 1.1); face(path[3], path[4], 0.56);
  q.run(path, [[0, 13.62], [0.06, 13.65], [0.1, 13.85], [0.28, 13.98], [0.3, 14.12], [0, 14.2]], m); q.run(path, [[0, 14.85], [0.06, 14.88], [0.1, 15.05], [0, 15.12]], m); q.run(path, [[0, 18.1], [0.06, 18.13], [0.1, 18.3], [0.3, 18.42], [0.32, 18.56], [-0.3, 18.62]], m); q.volume(path, 18.5, 18.64, m, m);
  // lead roof of low steps, urns at its corners
  q.volume(path.map(([x, z]): Pt2 => [x * 0.86, z * 0.86]), 18.6, 18.86, 'metal#77827f', m); for (const s of both) vase(q, m, s * 1.2, 18.64, 0.5, 0.75);
};
const pinschof = from((q) => {
  const { length: L, mid: C, wall, trim: m, axes: X } = PIN, W = 12.35, bronze = 'metal#4c3a2a', yellow = '#c5b13c', pale = '#bcb57a', dark = 'sash#26282a', pink = '#b32a68', ink = '#45422c';
  ground(q, { length: L, top: 10.1, wall, trim: m, foot: [0.5, 0.03, '#b8b09c'], course: 0, holes: [] });
  // glass front of the bank over two storeys: yellow glass between bronze pilasters
  { q.box('#2c2d2d', 0.1, W, -1, 5.3, 0, 0.06); const e = [0.55, 4.25, 7.25, 9.85, W - 0.1]; for (let i = 0; i < 4; i++) { const n = i === 1 || i === 3 ? 3 : 2, w = (e[i + 1] - e[i] - 0.1) / n; for (let k = 0; k < n; k++) q.shop('bank', e[i] + 0.05 + k * w + 0.03, e[i] + 0.05 + (k + 1) * w - 0.03, n === 3 && k === 1 ? 0.12 : 0.3, 4.05, 0.07, { frame: dark, unit: [e[0], e[4]], door: n === 3 && k === 1 }); q.box(pink, e[i] + 0.05, e[i + 1] - 0.05, 4.15, 5.2, 0.06, 0.14); } letters(q, '#ecdfe5', 'direktanlage.at', (e[1] + e[2]) / 2, 4.66, 0.42, 0.145, 2.6, 0.006, false); letters(q, '#ecdfe5', 'Anlage-Center', (e[2] + e[3]) / 2, 4.66, 0.36, 0.145, 2.2, 0.006, false); q.box(pink, 0.0, 0.16, 5.0, 5.9, 0.35, 1.45); for (const s of both) q.on([0.08 + s * 0.083, 0.9 + s * 0.5], [0.08 + s * 0.083, 0.9 - s * 0.5], (t) => letters(t, '#ecdfe5', 'direktanlage.at', 0.5, 5.3, 0.15, 0, 0.92, 0.003, false));
    q.box(bronze, 0.1, W, 5.3, 10.02, 0, 0.12); q.run([[0.05, 0], [0.05, 0.12], [W + 0.05, 0.12], [W + 0.05, 0]], [[0, 9.62], [0.06, 9.65], [0.1, 9.82], [0.24, 9.94], [0.26, 10.06], [-0.1, 10.1]], bronze); q.run([[0.05, 0], [0.05, 0.12], [W + 0.05, 0.12], [W + 0.05, 0]], [[0, 5.28], [0.08, 5.3], [0.1, 5.42], [0, 5.48]], bronze); q.box(yellow, 0.4, 9.15, 8.85, 9.55, 0.12, 0.135); q.box(yellow, 9.25, W - 0.15, 8.85, 9.55, 0.12, 0.135); letters(q, ink, 'PINSCHOF & Co', 6.35, 9.2, 0.5, 0.137, 5.4, 0.006, false);
    for (const x of X.slice(0, 4)) { q.pane({ x, w: 1.95, lo: 6.65, hi: 8.5 }, 0.13, PIN.sash, 3, 1, 0.09, GLASS); q.box(pale, x - 0.95, x + 0.95, 5.6, 6.45, 0.12, 0.135); q.box(bronze, x - 1.05, x + 1.05, 6.47, 6.62, 0.1, 0.2); q.box(bronze, x - 1.05, x + 1.05, 8.52, 8.8, 0.1, 0.17); }
    const P = [0.42, 3.28, 6.33, 9.38, 12.0]; for (const [i, x] of P.entries()) { const w = i === 0 ? 0.24 : i === 4 ? 0.22 : 0.34; q.box(yellow, x - w, x + w, 5.6, 8.55, 0.12, 0.135); for (const s of both) q.box(bronze, x + s * (w + 0.06) - 0.05, x + s * (w + 0.06) + 0.05, 5.45, 8.8, 0.1, 0.22); if (i % 2) for (const [k, s] of ['BANK:', 'WECHSLER', 'GESCHÄFT'].entries()) letters(q, ink, s, x, 8.0 - k * 0.26, 0.17, 0.137, 0.6, 0.004, false); else { q.arc(ink, x, 7.75, 0.2, 0.22, 0.135, 0.14, 0, Math.PI * 2, 18); letters(q, ink, 'P', x - 0.03, 7.77, 0.26, 0.137, 0.2, 0.004, false); letters(q, ink, '&Co', x + 0.05, 7.65, 0.09, 0.137, 0.2, 0.004, false); } } }
  // stone front right of it: gate under the oriel, plain shop windows between piers
  { const a = W + 0.15; q.detail(0.05, () => { for (let y = 0.9; y < 9.6; y += 0.55) for (const [u, v] of [[a, C - 1.45], [C + 1.45, C + 1.75], [L - 0.3, L]]) q.flat('#b7af99', u, v, y, y + 0.03, 0.005); }); q.box(m, C - 1.45, C + 1.45, -1, 4.3, 0, 0.16); q.box('sash#4a3123', C - 1.0, C + 1.0, -1, 2.85, 0.16, 0.2); for (const s of both) for (const [lo, hi] of [[0.25, 0.95], [1.1, 2.7]]) panel(q, 'sash#4a3123', C + s * 0.5 - 0.38, C + s * 0.5 + 0.38, lo, hi, 0.2, 0.08, 0.03); q.pane({ x: C, w: 2.0, lo: 2.9, hi: 3.7 }, 0.17, 'sash#4a3123', 2, 1, 0.08, GLASS); for (const s of both) { q.box(m, C + s * 1.22 - 0.18, C + s * 1.22 + 0.18, -0.5, 3.9, 0.16, 0.28); } { const t = new Part(); shelf(t, m, 1.6, 4.55, 0.5, 0.3); q.add(t, C, 0, 0); }
    const n = 4, x0 = C + 1.95, w = (L - 0.35 - x0) / n; for (let i = 0; i < n; i++) { const u = x0 + i * w + 0.18, v = x0 + (i + 1) * w - 0.18; q.box('#2f3032', u, v, -0.5, 4.3, 0, 0.05); q.shop(i < 2 ? 'fashion2' : 'home', u + 0.08, v - 0.08, i === 1 || i === 3 ? 0.12 : 0.6, 3.5, 0.06, { frame: dark, unit: [u, v], door: i === 1 || i === 3 }); q.pane({ x: (u + v) / 2, w: v - u - 0.4, lo: 6.4, hi: 8.6 }, 0.012, PIN.sash, 3, 1, 0.08, GLASS); panel(q, m, u + 0.12, v - 0.12, 6.32, 8.72, 0, 0.12, 0.08); } q.run([[C + 1.75, 0], [L, 0]], [[0, 5.0], [0.08, 5.03], [0.12, 5.2], [0.26, 5.3], [0.26, 5.45], [0, 5.52]], m); q.run([[W + 0.1, 0], [L, 0]], [[0, 9.55], [0.08, 9.58], [0.12, 9.78], [0.28, 9.92], [0.3, 10.06], [0, 10.12]], m); }
  // first storey in courses of rough stone, smooth plaster above
  { const cuts = [...X.map((x): [number, number] => [x - 1.28, x + 1.28]), [C - 1.86, C + 1.86] as [number, number]].sort((a, b) => a[0] - b[0]); for (let y = 10.95; y < 13.9; y += 0.4) { let at = 0; for (const [a, b] of [...cuts, [L, L] as [number, number]]) { if (a - at > 0.1) { q.box('#d0c8b2', at, a, y, y + 0.35, 0, 0.05); } at = Math.max(at, b); } } let at = 0; for (const [a, b] of [...cuts, [L, L] as [number, number]]) { if (a - at > 0.05) q.box(m, at, a, 10.1, 10.92, 0, 0.12); at = Math.max(at, b); } }
  for (const [a, b] of [[0, C - 1.86], [C + 1.86, L]]) q.run([[a, 0], [b, 0]], [[0, 13.86], [0.06, 13.88], [0.1, 14.02], [0.18, 14.08], [0, 14.18]], m);
  each(q, 'pinschof end', [X[0], X[7]], pinWindow(true)); each(q, 'pinschof', X.slice(1, 7), pinWindow(false));
  { const t = new Part(); pinOriel(t); q.add(t, C, 0, 0); const k = 0.56, u = new Part(); panel(u, m, -k - 0.13, k + 0.13, 19.35, 20.78, 0, 0.13, 0.06); gabled(u, m, k + 0.55, 21.2, 0.36, 0.34); panel(u, m, -0.8, 0.8, 21.95, 23.5, 0, 0.24, 0.08); shelf(u, m, 0.96, 23.78, 0.22, 0.22); q.add(u, C, 0, 0); }
  // under the eaves: vases with leaves between the windows, cornice on blocks
  const mids = [0.35, ...X.slice(0, 3).map((x, i) => (x + X[i + 1]) / 2), 12.45, 15.72, ...X.slice(4, 7).map((x, i) => (x + X[i + 5]) / 2), L - 0.35]; each(q, 'pinschof vase', mids, (t) => { t.box(m, -0.2, 0.2, 21.75, 23.9, 0, 0.07); t.box(m, -0.26, 0.26, 23.6, 23.95, 0, 0.12); t.detail(0.1, () => { t.ball(m, [0, 21.45, 0.08], [0.16, 0.22, 0.1], 8); for (const s of both) leaf(t, m, [0, 21.55], [s * 0.36, 21.85], 0.2, 0.05, 0.08, s * 0.08, true); leaf(t, m, [0, 21.3], [0, 20.85], 0.2, 0.03, 0.07, 0, true); leaf(t, m, [0, 23.0], [0, 23.55], 0.26, 0.08, 0.07, 0, true); drops(t, m, 0.2, 22.8); }); });
  q.box(m, 0, L, 23.95, 24.3, 0, 0.05); q.detail(0.08, () => { const n = Math.round(L / 0.24); for (let k = 0; k < n; k++) q.box(m, ((k + 0.25) * L) / n, ((k + 0.75) * L) / n, 24.32, 24.46, 0, 0.16); });
});

export const north = { spiegelSzechenyi: szechenyi, spiegelArion: arion, spiegelPinschof: pinschof };

import type { FrontPlan, Pieces } from '../plan';
import type { Part, V3 } from '../../heroes/iconicKit';
import { rosette } from '../../heroes/ringOrnament';
import { peak, swing } from './hoodKit';
import { all, curl, type Draw, ground, type Hole, sprig } from './laneKit';
import { NONE, from, place } from './lineKit';
import { nameplate } from './nameplate';
import * as lane from './kleeblattgasse';

export const pieces: Pieces = { ...lane.pieces };

// ---------------------------------------------------------------- Schulhof 6, Parisergasse 2
const W = '#d3cdbc', G = '#bcbeb9', T = '#b4b9b8', LOW = '#cfc8b5', CAP = 'metal#6f7a84', RED = 'sash#5d322d', DARK = 'sash#35292a', WHITE = 'sash#d2d3ce', P = place(0, 14.54, [1.55, 4.15, 6.75, 9.35, 11.95]), S = place(1, 18.22, from(2.6, 6, 2.74));
/** ornament of the upper storeys at one axis */
const axis: (p: Part, x: number) => void = (p, x) => {
  // first floor: flat arch of wedges between two scrolls, below the ledge that climbs over it as a gable
  p.prism(T, [[x - 0.56, 6.62], [x + 0.56, 6.62], [x + 0.5, 7.2], [x - 0.5, 7.2]], 0, 0.035); p.prism(G, [[x - 0.13, 6.56], [x + 0.13, 6.56], [x + 0.2, 7.3], [x - 0.2, 7.3]], 0, 0.1); for (const s of [-1, 1]) { p.prism(G, s > 0 ? [[x + 0.24, 6.62], [x + 0.42, 6.62], [x + 0.46, 7.2], [x + 0.3, 7.2]] : [[x - 0.42, 6.62], [x - 0.24, 6.62], [x - 0.3, 7.2], [x - 0.46, 7.2]], 0, 0.06); p.detail(0.06, () => { curl(p, T, x + s * 0.68, 6.78, 0.13, -s, 0, 0.09); p.limb(T, [x + s * 0.72, 6.88, 0.04], [x + s * 0.5, 7.26, 0.04], 0.04, 0.05, 5); }); p.box(T, x + s * 0.68 - 0.08, x + s * 0.68 + 0.08, 4.35, 6.66, 0, 0.05); }
  peak(p, T, CAP, x, 7.36, 1.95, 0.34, 0.3);
  p.box(T, x - 0.85, x + 0.85, 4.16, 4.3, 0, 0.17, true); p.box(T, x - 0.78, x + 0.78, 3.72, 4.16, 0, 0.05); p.box(G, x - 0.62, x + 0.62, 3.8, 4.06, 0.05, 0.08, true);
  // second: a round hood over a small frieze with drops, apron with drops
  swing(p, T, CAP, x, 11.42, 1.72, 0.32, 0.34, 'arc', 0.2); p.prism(T, [[x - 0.72, 10.98], [x + 0.72, 10.98], [x + 0.72, 11.46], [x + 0.4, 11.66], [x, 11.75], [x - 0.4, 11.66], [x - 0.72, 11.46]], 0, 0.05); p.box(T, x - 0.3, x + 0.3, 11.16, 11.3, 0.05, 0.1, true); p.detail(0.03, () => { for (let k = 0; k < 5; k++) p.ball(T, [x + (k - 2) * 0.12, 11.12, 0.07], 0.03, 5); }); for (const s of [-1, 1]) { p.box(T, x + s * 0.68 - 0.06, x + s * 0.68 + 0.06, 10.2, 10.42, 0, 0.07); p.box(T, x + s * 0.6 - 0.09, x + s * 0.6 + 0.09, 8.12, 8.5, 0, 0.06); p.detail(0.03, () => { for (let k = 0; k < 3; k++) p.ball(T, [x + s * 0.6 + (k - 1) * 0.06, 8.09, 0.04], 0.025, 5); }); } p.box(T, x - 0.42, x + 0.42, 8.2, 8.5, 0, 0.03);
  // third: a straight slab, a curtain below the sill
  swing(p, T, CAP, x, 15.62, 1.62, 0, 0.27, 'flat', 0.18); p.box(T, x - 0.64, x + 0.64, 15.28, 15.62, 0, 0.03); p.prism(T, [[x - 0.6, 12.9], [x - 0.6, 12.62], [x - 0.36, 12.52], [x - 0.16, 12.6], [x, 12.46], [x + 0.16, 12.6], [x + 0.36, 12.52], [x + 0.6, 12.62], [x + 0.6, 12.9]], 0, 0.05); p.detail(0.04, () => { for (const s of [-1, 1]) curl(p, T, x + s * 0.1, 12.72, 0.07, s, 0.05, 0.09); sprig(p, T, x, 12.7, -Math.PI / 2, 0.22, 0.1, 0.05, 0.04); });
  // fourth: ears on the frame, a panel below
  for (const s of [-1, 1]) for (const y of [16.98, 18.62]) p.box(T, x + s * 0.68 - 0.07, x + s * 0.68 + 0.07, y, y + 0.16, 0, 0.05); p.box(T, x - 0.56, x + 0.56, 16.32, 16.68, 0, 0.03); p.box(W, x - 0.46, x + 0.46, 16.4, 16.6, 0.03, 0.036);
};
/** strips of the smooth corner and faint panels between the axes */
const strips = (long: number, xs: number[]): Draw => (p) => { for (const x of [0.12, long - 0.12]) p.box(W, x - 0.12, x + 0.12, 7.9, 19.4, 0, 0.05); xs.slice(1).forEach((x, k) => { const m = (x + xs[k]) / 2; for (const [a, b] of [[8.1, 11.1], [12.0, 15.9], [16.4, 19.1]]) p.box(W, m - 0.3, m + 0.3, a, b, 0, 0.025); }); };
/** key over an arch of the ground floor */
const key = (p: Part, x: number, y: number): void => p.prism(LOW, [[x - 0.14, y], [x + 0.14, y], [x + 0.21, y + 0.72], [x - 0.21, y + 0.72]], 0, 0.1);
const RUST = { wall: LOW, h: 0.48, d: 0.03, gap: 0.03, len: 0, foot: 0.5, footM: '#b0aa9d', footD: 0.04 };
const arch = (x: number, enter = false): Hole => ({ x, w: 0.95, lo: enter ? undefined : 0.7, hi: 2.5, arch: true, is: 'shop', kind: 'cafe', enter, m: WHITE, trim: 0.12, td: 0.03 });
pieces.shParis = all(ground(14.54, 3.5, P.xs.map((x) => arch(x)), RUST), strips(14.54, P.xs), (p, at) => { P.xs.forEach((x) => { axis(p, x); key(p, x, 2.52); }); nameplate('Parisergasse', 1.15, 4.6)(p, { ...at, x0: 13.75 }); });
pieces.shFront = all(ground(18.22, 3.5, [
  { x: 2.6, w: 2.3, lo: 0.6, hi: 2.6, rise: 0.5, is: 'shop', kind: 'cafe', m: WHITE, trim: 0.14, td: 0.04 }, arch(S.xs[1]), arch(S.xs[2], true), arch(S.xs[3]), { x: S.xs[4], w: 1.5, hi: 2.75, arch: true, is: 'gate', m: 'sash#b7bab6', fan: 2.0, trim: 0.2, tm: T, td: 0.1, deep: 0.45 }, { x: S.xs[5], w: 0.62, lo: 1.35, hi: 2.4, arch: true, is: 'window', m: WHITE, trim: 0.1, bars: 'bars' },
], RUST), strips(18.22, S.xs), (p, at) => {
  S.xs.forEach((x, k) => { axis(p, x); if (k !== 4) key(p, x, k ? 2.52 : 2.62); }); nameplate('Schulhof', 1.0, 4.62, 0.55)(p, { ...at, x0: 0.95 });
  // portal: pilasters with leaves, a hood that climbs to a point
  const x = S.xs[4]; for (const s of [-1, 1]) { const u = x + s * 1.18; p.box(T, u - 0.2, u + 0.2, 0, 2.62, 0, 0.16); p.box(T, u - 0.25, u + 0.25, 0, 0.55, 0, 0.21, true); p.box(T, u - 0.15, u + 0.15, 0.75, 2.45, 0.16, 0.19); p.box(T, u - 0.27, u + 0.27, 3.08, 3.2, 0, 0.3, true); p.box(T, u - 0.18, u + 0.18, 2.62, 3.08, 0, 0.17); p.detail(0.05, () => { for (let k = 0; k < 4; k++) sprig(p, T, u + (k - 1.5) * 0.1, 2.64, Math.PI / 2 - (k - 1.5) * 0.15, 0.36, 0.15, 0.17, 0.07); for (const e of [-1, 1]) curl(p, T, u + e * 0.17, 3.0, 0.09, -e, 0.12, 0.24); }); }
  p.prism(T, [[x - 0.13, 2.7], [x + 0.13, 2.7], [x + 0.2, 3.5], [x - 0.2, 3.5]], 0, 0.22); for (const s of [-1, 1]) p.detail(0.05, () => curl(p, T, x + s * 0.42, 3.16, 0.16, s, 0, 0.12)); swing(p, T, CAP, x, 3.2, 2.95, 0.78, 0.42, 'gable', 0.24);
  // the Virgin in her niche under a canopy like a bell
  const u = (S.xs[2] + S.xs[3]) / 2; p.box(T, u - 0.34, u + 0.34, 4.1, 4.28, 0, 0.24, true); p.box(T, u - 0.24, u + 0.24, 3.78, 4.1, 0, 0.12); for (const s of [-1, 1]) p.box(T, u + s * 0.27 - 0.045, u + s * 0.27 + 0.045, 4.28, 5.95, 0, 0.16); p.arc(T, u, 5.72, 0.23, 0.32, 0, 0.16, 0, Math.PI, 12); p.box('#6d5a48', u - 0.23, u + 0.23, 4.28, 5.72, 0, 0.012); p.arc('#6d5a48', u, 5.72, 0, 0.23, 0, 0.012, 0, Math.PI, 12);
  p.curve(() => { p.lathe('#8e6f55', [[0.02, 4.32], [0.15, 4.36], [0.13, 4.75], [0.09, 5.1], [0.12, 5.28], [0.07, 5.42], [0.03, 5.48]], u, 0.1, 9); p.ball('#c4a183', [u, 5.55, 0.11], [0.055, 0.075, 0.06], 7); p.ball('#4e6379', [u, 5.6, 0.08], [0.075, 0.08, 0.06], 7); p.ball('#c4a183', [u + 0.1, 5.28, 0.17], [0.045, 0.06, 0.045], 6); p.ball('#a3553f', [u - 0.02, 5.02, 0.12], [0.13, 0.2, 0.08], 8); });
  p.lathe('metal#4c4f50', [[0.36, 5.98], [0.42, 6.02], [0.4, 6.1], [0.26, 6.26], [0.2, 6.46], [0.22, 6.52], [0.08, 6.6], [0.05, 6.72], [0.06, 6.78], [0, 6.86]], u, 0.08, 14); p.detail(0.04, () => { for (let k = 0; k < 9; k++) { const a = (k / 8) * Math.PI; const q: V3 = [u + Math.cos(a) * 0.4, 5.94, 0.08 + Math.sin(a) * 0.4]; p.ball('metal#4c4f50', q, [0.045, 0.07, 0.045], 5); } rosette(p, T, u, 4.19, 0.24, 0.08); });
});
const SCHULHOF: FrontPlan = {
  house: 'context-641', photos: ['commons:Schulhof6.jpg', 'commons:Wien 01 Schulhof a.jpg'], shop: -1, open: true, bare: [0, 1, 2], top: 20.3, base: LOW, wall: W, trim: T, sashes: RED,
  lines: [{ edges: [0], at: P.at }, { edges: [1, 2], at: S.at }],
  rows: [
    NONE, { y: [3.5, 7.6], w: 1.1, lo: 4.32, hi: 6.55, frame: 0, head: 'none', sill: false, sash: [2, 3], wall: G, sashes: DARK, face: 'joints', course: 0.47, deep: 0.03 },
    { y: [7.6, 11.75], w: 1.06, lo: 8.7, hi: 10.8, frame: 0.12, head: 'none', sill: true, sash: [2, 3] }, { y: [11.75, 15.95], w: 1.04, lo: 13.1, hi: 15.12, frame: 0.12, head: 'none', sill: true, sash: [2, 3] }, { y: [15.95, 20.3], w: 1.0, lo: 16.95, hi: 18.6, frame: 0.12, head: 'none', sill: true, sash: [2, 2] },
  ],
  members: [P.put('shParis'), S.put('shFront'), { is: 'belt', y: [3.38, 3.66], d: 0.24 }, { is: 'belt', y: [7.36, 7.68], d: 0.22 }, { is: 'belt', y: [11.42, 11.6], d: 0.04 }, { is: 'cornice', y: [19.35, 20.3], d: 0.62, under: 'none', roof: CAP }],
};
export const fronts: FrontPlan[] = [SCHULHOF, ...lane.fronts];

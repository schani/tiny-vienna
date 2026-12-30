import type { Pt2 } from '../../../types';
import { Part, type V3 } from '../../heroes/iconicKit';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontPlan, Pieces } from '../plan';
import type { Hole } from './herrengassePieces';
import { none, placed } from './ringKit';

/**
 * Concordia-Hof, Concordiaplatz 4–5 (1950s): pale plaster in a grid of grey-green roughcast, two storeys of loggias, glass behind a long balcony, a dark ground floor;
 * beside the Marienstiege steps its lower wing on round posts. The pavement lies 5.8 m below the foot of the record, the plan's `drop` reaches down to it.
 */
const S = 'concordia', M = { wall: '#cbc4bc', band: '#96928a', slab: '#8d8a82', dark: 'metal#4a4d4d', iron: 'iron#2c2f31', sash: 'sash#d3d2cd', stone: '#6f6a62', white: '#c4c2bc' };
const at = (q: Part, x: number, z: number, draw: (t: Part) => void): void => { const t = new Part(); draw(t); q.add(t, x, 0, z); };
const dice = (a: number, b: number): number => { const s = Math.sin(a * 91.7 + b * 217.3) * 43758.5453; return s - Math.floor(s); };
/** rail of dark bars along a line of points, its foot at y */
const railing = (q: Part, pts: readonly Pt2[], y: number, h: number, step = 0.12): void => { for (let i = 0; i + 1 < pts.length; i++) q.on(pts[i], pts[i + 1], (t, l) => { t.box(M.iron, 0, l, y + h - 0.035, y + h, -0.025, 0.025); t.box(M.iron, 0, l, y + 0.07, y + 0.09, -0.012, 0.012); const n = Math.max(1, Math.round(l / 1.45)); for (let k = 0; k <= n; k++) t.box(M.iron, (k * l) / n - 0.018, (k * l) / n + 0.018, y, y + h, -0.018, 0.018); t.detail(0.03, () => { const b = Math.round(l / step); for (let k = 1; k < b; k++) { const x = (k * l) / b; t.quad(M.iron, [x - 0.009, y + 0.08, 0], [x + 0.009, y + 0.08, 0], [x + 0.009, y + h - 0.03, 0], [x - 0.009, y + h - 0.03, 0]); t.quad(M.iron, [x + 0.009, y + 0.08, -0.003], [x - 0.009, y + 0.08, -0.003], [x - 0.009, y + h - 0.03, -0.003], [x + 0.009, y + h - 0.03, -0.003]); } }); }); };

// ---------------------------------------------------------------- the main house
const L0 = 37.28, L1 = 20.86, TOP = 21.03, DROP = 5.8, K = 1 + DROP / TOP, H = (h: number): number => h / K;
/** true heights over the pavement: lower edge of the first storey, windows, bands */
const F0 = 6.6, FL = 3.05, floors = [0, 1, 2, 3, 4, 5], lo = (k: number): number => 7.8 + k * 3.06, hi = (k: number): number => lo(k) + 1.46, foot = (k: number): number => F0 + k * FL, EAVES = 25;
const B0 = Array.from({ length: 10 }, (_, k) => 3.47 + k * 3.42), W0 = Array.from({ length: 9 }, (_, k) => 5.18 + k * 3.42), B1 = [4.55, 8.65, 12.74, 16.8], W1 = [2.63, 6.6, 10.7, 14.8, 18.7];
const loggia = (i: number, k: number): boolean => i >= 2 && i <= 6 && (k === 1 || k === 2);
const front = (L: number, bands: readonly number[], X: readonly number[], left: number, right: number, own: (i: number, k: number) => boolean, seed: number) => (q: Part): void => {
  for (const k of floors) {
    const y0 = H(foot(k)), y1 = H(k === 5 ? EAVES : foot(k + 1)), hs = X.map((x, i): Hole => (own(i, k) ? { x, w: 3.0, lo: H(foot(k) + 0.33), hi: H(foot(k + 1) - 0.02), arch: false, as: 'none', open: true, ring: 0 } : { x, w: 1.46, lo: H(lo(k)), hi: H(hi(k)), arch: false, as: 'sash', m: M.sash, ring: 0 }));
    q.wall(M.wall, 0, L, y0, y1, hs, 0, 0.2);
    X.forEach((x, i) => {
      if (!own(i, k)) { q.pane(hs[i], -0.19, M.sash, 2, 1, 0.075, '#46525a'); q.box('#a9a8a3', x - 0.77, x + 0.77, H(lo(k)) - 0.03, H(lo(k)), -0.1, 0.05); const d = dice(i + seed, k); if (d > 0.66) { const down = (hs[i].hi - hs[i].lo) * (d > 0.9 ? 0.98 : 0.3 + (d - 0.66) * 1.9); q.box(M.white, x - 0.7, x + 0.7, hs[i].hi - down, hs[i].hi, -0.15, -0.075); q.detail(0.03, () => { const n = Math.round(down / 0.07); for (let j = 1; j < n; j++) q.flat('#9d9b95', x - 0.7, x + 0.7, hs[i].hi - down + j * 0.07 - 0.006, hs[i].hi - down + j * 0.07 + 0.006, -0.073); }); } return; }
      // loggia: a room 1.7 m deep, glazed at its back
      const a = x - 1.5, b = x + 1.5, u = hs[i].lo, v = hs[i].hi, z = -1.7, e = -0.2; const c = (p: V3, r: V3, s: V3, w: V3, l: number): void => q.quad(M.wall, p, r, s, w, l);
      c([a, u, z], [b, u, z], [b, v, z], [a, v, z], 0.62); c([a, u, e], [a, u, z], [a, v, z], [a, v, e], 0.72); c([b, u, z], [b, u, e], [b, v, e], [b, v, z], 0.72); q.quad(M.band, [a, v, z], [b, v, z], [b, v, e], [a, v, e], 0.55); q.quad(M.stone, [a, u, 0], [b, u, 0], [b, u, z], [a, u, z], 0.6);
      at(q, x, z + 0.02, (t) => { t.pane({ x: -0.55, w: 1.5, lo: u + H(0.8), hi: v - H(0.35) }, 0.02, M.sash, 2, 0, 0.07, '#454f50'); t.pane({ x: 0.72, w: 0.85, lo: u + 0.05, hi: v - H(0.35) }, 0.02, M.sash, 1, 2, 0.08, '#454f50'); });
      at(q, a, -0.03, (t) => railing(t, [[0, 0], [3.0, 0]], u, H(1.0)));
    });
    // bands of roughcast between the storeys
    if (k) { q.box(M.band, 0, L, H(foot(k)), H(foot(k) + 0.33), 0, 0.035); }
  }
  for (const x of bands) q.box(M.band, x - 0.21, x + 0.21, 0, H(EAVES), 0, 0.045); if (left) q.box(M.band, 0, left, 0, H(EAVES), 0, 0.045); if (right) q.box(M.band, L - right, L, 0, H(EAVES), 0, 0.045);
  // plain wall of the attic behind the roof slab
  q.wall(M.white, 0, L, H(EAVES), TOP, [], 0, 0.2);
  // glass over the balcony in every bay
  const e = [left, ...bands.flatMap((x) => [x - 0.21, x + 0.21]), L - right]; for (let i = 0; i < e.length; i += 2) { const [a, b] = [e[i], e[i + 1]], x = (a + b) / 2; q.box(M.band, a, b, H(6.38), H(F0), -0.3, 0); q.pane({ x, w: b - a, lo: H(3.55), hi: H(6.38) }, -0.14, M.dark, b - a > 3.4 ? 3 : 2, 0, 0.07, '#39423f'); q.box(M.dark, a, b, H(5.62), H(5.7), -0.14, -0.07); }
};
/** ground floor: bays of glass between piers; what each one is: glass, a door in it, the garage */
type Bay = 'glass' | 'door' | 'curtain' | 'garage' | 'slats';
const floor0 = (L: number, bands: readonly number[], left: number, right: number, what: readonly Bay[], seed: number) => (q: Part): void => {
  const e = [left, ...bands.flatMap((x) => [x - 0.21, x + 0.21]), L - right]; for (let i = 0; i < e.length; i += 2) { const [a, b] = [e[i], e[i + 1]], x = (a + b) / 2, w = what[i / 2], top = H(3.12), z = -0.22; q.box(M.stone, a, b, top, H(3.55), -0.4, -0.02); for (const [u, s] of [[a, 1], [b, -1]] as const) { const c: V3[] = [[u, -0.6, 0], [u, -0.6, z], [u, top, z], [u, top, 0]]; if (s < 0) c.reverse(); q.quad(M.band, c[0], c[1], c[2], c[3], 0.7); }
    if (w === 'garage') { q.box('#6b6b6b', a, b, -0.8, H(2.5), z - 0.1, z); q.detail(0.03, () => { for (let y = 0.08; y < H(2.5); y += 0.085) q.flat('#525353', a, b, y, y + 0.02, z + 0.004); }); q.box('#7d7b75', a, b, H(2.5), top, z - 0.1, z + 0.02); continue; }
    if (w === 'slats') { q.box('#a5a29a', a, b, -0.8, top, z - 0.1, z); q.detail(0.03, () => { const n = Math.round((b - a) / 0.3); for (let k = 1; k < n; k++) q.box('#8e8b84', a + (k * (b - a)) / n - 0.03, a + (k * (b - a)) / n + 0.03, 0, H(2.45), z, z + 0.05); }); continue; }
    q.box(M.stone, a, b, -0.8, w === 'door' ? 0.0 : H(0.42), -0.4, -0.05); const y0 = w === 'door' ? 0.02 : H(0.42); q.shop(w === 'curtain' ? 'home' : 'art', a, b, y0, H(2.42), z, { frame: M.dark, seed: seed + i, door: w === 'door' }); q.box(M.dark, a, b, H(2.42), H(2.48), z - 0.04, z + 0.06); q.pane({ x, w: b - a, lo: H(2.48), hi: top }, z, M.dark, 2, 0, 0.06, '#3b4341');
  }
  for (const x of [...bands]) q.box(M.band, x - 0.21, x + 0.21, -0.8, 0.02, -0.2, 0.045); if (left) q.box(M.band, 0, left, -0.8, 0.02, -0.2, 0.045); if (right) q.box(M.band, L - right, L, -0.8, 0.02, -0.2, 0.045);
};
/** balcony and roof slab with their rails go round the corner */
const turn: Pt2 = [L0 + Math.cos((85 * Math.PI) / 180) * L1, -Math.sin((85 * Math.PI) / 180) * L1], path: Pt2[] = [[0, -0.4], [0, 0], [L0, 0], turn];
const slabs = (q: Part): void => {
  const out = (d: number): Pt2[] => { const c = Math.tan((85 / 2 / 180) * Math.PI) * d; return [[-d, -0.4], [-d, d], [L0 + c, d], [turn[0] + Math.sin((85 * Math.PI) / 180) * d, turn[1] + Math.cos((85 * Math.PI) / 180) * d]]; };
  q.run(path, [[-0.2, H(3.15)], [1.16, H(3.2)], [1.2, H(3.24)], [1.2, H(3.46)], [1.16, H(3.5)], [-0.2, H(3.55)]], M.slab); railing(q, out(1.12), H(3.5), H(1.02));
  q.run(path, [[-0.1, H(EAVES)], [0.62, H(25.08)], [0.66, H(25.12)], [0.66, H(25.32)], [0.6, H(25.36)], [-0.2, H(25.42)]], M.slab); railing(q, out(0.5), H(25.36), H(1.0), 0.16);
};
const garage = (q: Part): void => {
  // board over the drive of the garage, its lamp of blue glass
  q.box('#4f4d49', 9.3, 17.0, H(2.55), H(3.14), -0.2, 0.08); q.text('#d0cec6', 'TIEFGARAGE CONCORDIAPLATZ', 13.15, H(2.7), H(0.34), 0.085, 0.012, 6.0);
  at(q, 20.7, 1.24, (t) => { t.box('#24272b', -0.09, 0.09, H(2.1), H(3.5), 0, 1.02); t.box('#24272b', -0.03, 0.03, H(3.3), H(3.4), -1.2, 0); for (const s of [-1, 1] as const) t.on(s > 0 ? [0.095, 1.02] : [-0.095, 0], s > 0 ? [0.095, 0] : [-0.095, 1.02], (u) => { u.box('#23479a', 0.05, 0.97, H(2.5), H(3.26), 0, 0.012); u.text('#dedcd4', 'P', 0.45, H(2.62), H(0.52), 0.014, 0.008, 6.4); u.box('#c4a13d', 0.05, 0.97, H(3.3), H(3.46), 0, 0.012); }); });
};
const NMain: FrontPlan = {
  house: 'context-2212', photos: ['commons:Concordia-Hof.jpg', 'commons:Concordiaplatz 05.JPG'], shop: -1, open: true, top: TOP, drop: [DROP, TOP], wall: M.wall, trim: M.wall, sashes: M.sash,
  lines: [{ edges: [0], at: [] }, { edges: [1], at: [] }], rows: [none], members: [...placed(S, [['Hof0', 0], ['Shops0', 0], ['Garage', 0], ['Slabs', 0], ['Hof1', 1], ['Shops1', 1]])],
};

// ---------------------------------------------------------------- the wing beside the steps
const LW = 15.17, LS = 2.51, WT = 14.93, WD = 4.55, KW = (14.93 / 17.7), V = (h: number): number => h * KW, BW = [3.1, 5.3, 7.5, 9.44, 11.45, 13.3], XW = [1.77, 4.2, 6.4, 8.47, 10.45, 12.38, 14.25], UNDER = 5.5;
const wingFloors = (q: Part, L: number, X: readonly number[]): void => { for (const k of [0, 1, 2, 3]) { const f = UNDER + k * 3, y0 = V(f), y1 = V(k === 3 ? 17.4 : f + 3), hs = X.map((x): Hole => ({ x, w: 1.02, lo: V(f + 0.32), hi: V(f + 2.45), arch: false, as: 'sash', m: M.sash, ring: 0 })); q.wall(M.wall, 0, L, y0, y1, hs, 0, 0.2); for (const h of hs) { q.pane(h, -0.19, M.sash, 2, 1, 0.075, '#46525a'); at(q, h.x - 0.56, 0.05, (t) => railing(t, [[0, 0], [1.12, 0]], h.lo, V(0.92))); } q.box(M.band, 0, L, y0, V(f + 0.32), 0, 0.035); } q.wall(M.slab, 0, L, V(17.4), WT, [], 0, 0.2); };
const wing = (q: Part): void => {
  wingFloors(q, LW, XW); for (const x of BW) q.box(M.band, x - 0.15, x + 0.15, V(UNDER), V(17.4), 0, 0.045); q.box(M.band, 0, 0.5, V(UNDER), V(17.4), 0, 0.045); q.box(M.band, LW - 0.2, LW, V(UNDER), V(17.4), 0, 0.045);
  // open hall under it: round posts, a balcony of its own, glass at the back
  const z = -2.0, y = V(UNDER); q.quad(M.slab, [0, y, z], [LW, y, z], [LW, y, 0], [0, y, 0], 0.55); q.quad(M.wall, [LW, -1, z], [LW, -1, 0], [LW, y, 0], [LW, y, z], 0.65);
  for (let k = 0; k < 7; k++) { const a = (k * LW) / 7, b = ((k + 1) * LW) / 7; q.quad(M.stone, [a, 0.01, 0], [b, 0.01, 0], [b, 0.01, z], [a, 0.01, z], 0.7); q.box(M.dark, a, a + 0.08, 0, y, z, z + 0.08); q.pane({ x: (a + b) / 2, w: b - a, lo: V(3.4), hi: y }, z + 0.02, M.dark, 1, 0, 0.06, '#3b4442'); if (k < 5) q.shop('generic', a, b, 0.05, V(2.95), z + 0.02, { frame: M.dark, seed: 80 + k, door: k === 1 }); else q.box(M.white, a, b, -0.6, V(2.95), z, z + 0.02); }
  q.box(M.slab, 0, LW, V(2.95), V(3.35), z, z + 1.0); at(q, 0, z + 0.96, (t) => railing(t, [[0, 0], [LW, 0]], V(3.35), V(0.95)));
  q.box(M.band, 0, 0.34, -1.2, y, -0.34, 0); for (const x of BW) stamp(q, 'concordia post', x, 0, -0.2, (t) => t.curve(() => t.lathe(M.band, [[0.17, -1.2], [0.17, y]], 0, 0, 12)));
  railing(q, [[0, -0.06], [LW, -0.06]], WT, 0.8, 0.16);
};
const side = (q: Part): void => { wingFloors(q, LS, []); q.box(M.band, LS - 0.34, LS, V(UNDER), V(17.4), 0, 0.045); q.box(M.wall, 0, 0.5, -1, V(UNDER), -0.3, 0); railing(q, [[0, -0.06], [LS, -0.06]], WT, 0.8, 0.16); };
const NWing: FrontPlan = {
  house: 'context-2213', photos: ['commons:Concordia-Hof.jpg'], shop: -1, open: true, top: WT, drop: [WD, WT], wall: M.wall, trim: M.wall, sashes: M.sash,
  lines: [{ edges: [0], at: [] }, { edges: [1], at: [] }], rows: [none], members: [...placed(S, [['WingS', 0], ['Wing', 1]])],
};
export const frontsB: FrontPlan[] = [NMain, NWing];
export const concordiaB: Pieces = {
  [`${S}Hof0`]: front(L0, B0, W0, 0.4, 0.73, loggia, 3), [`${S}Shops0`]: floor0(L0, B0, 0.4, 0.73, ['glass', 'glass', 'slats', 'slats', 'slats', 'garage', 'glass', 'glass', 'door', 'glass', 'glass'], 50), [`${S}Garage`]: garage, [`${S}Slabs`]: slabs,
  [`${S}Hof1`]: front(L1, B1, W1, 0.73, 0.3, () => false, 17), [`${S}Shops1`]: floor0(L1, B1, 0.73, 0.3, ['glass', 'door', 'curtain', 'curtain', 'curtain'], 70), [`${S}WingS`]: side, [`${S}Wing`]: wing,
};

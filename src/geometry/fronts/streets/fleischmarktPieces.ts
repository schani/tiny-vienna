import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { festoon, leaf, mask, palmette, rosette, wreath } from '../../heroes/ringOrnament';
import { shield } from '../../landmarks/arkaden/house';
import { tendril } from '../../landmarks/arkaden/kit';
import { bracket, stamp } from '../../landmarks/palais-ephrussi/kit';
import { chance, curl, IRON, sprig, type Draw, type Pt } from './laneKit';
import { shops, type Unit } from './rotenturmPieces';

/** Things that only houses on Fleischmarkt have. They stand on the plane z = 0 of their front, x in metres from its left end. */

const GILT = 'metal#c9a044';
/** wall over a row of shops, with the shops under it and posts of the wall between them: [from, to] */
export const shopRow = (long: number, top: number, units: Unit[], seed: number, wall: Mat, gate?: Pt): Draw => (p, at) => {
  const head = units.map((u) => u.band?.[1] ?? (u.head ?? 3.1) + 0.95), wins = units.map((u, i): Win => ({ x: (u.x[0] + u.x[1]) / 2, w: u.x[1] - u.x[0], lo: 0, hi: head[i] - 0.02 }));
  if (gate) wins.push({ x: gate[0], w: gate[1], lo: 0, hi: 4.0 }); p.wall(wall, 0, long, 0, top, wins, 0, 0.3); shops(units, seed)(p, at);
};

// ---------------------------------------------------------------- 14
/** the piers that part the front, with fluting, masks and cartouches; the strips at both ends */
const PIER = 0.24;
const pier14 = (q: Part, m: Mat): void => {
  const w = 0.9, z = PIER;
  q.box(m, -w, w, 4.75, 25.55, 0, z); q.box(m, -w - 0.1, w + 0.1, 25.55, 25.8, -0.4, z + 0.12); q.box(m, -w - 0.18, w + 0.18, 25.8, 26.1, -0.5, z + 0.22);
  // flutes with rounded heads
  for (let k = 0; k < 6; k++) { const x = -0.52 + k * 0.208; q.box(m, x - 0.05, x + 0.05, 17.5 - (k === 0 || k === 5 ? 0 : 0.35), 19.3, z, z + 0.045); } q.box(m, -0.62, 0.62, 19.3, 19.38, z, z + 0.06, true);
  // ring with drops of gilt leaves
  q.arc(m, 0, 24.85, 0.2, 0.42, z, z + 0.1, 0, Math.PI * 2, 14); q.curve(() => q.ball(m, [0, 24.85, z + 0.03], [0.17, 0.17, 0.1], 7)); q.box(m, -0.62, 0.62, 25.2, 25.32, z, z + 0.08, true);
  for (const s of [-1, 0, 1]) q.detail(0.08, () => { for (let k = 0; k < (s ? 4 : 6); k++) q.ball(GILT, [s * 0.36 + (k % 2 ? 0.03 : -0.03), 24.3 - k * 0.2, z + 0.05], [0.12 - k * 0.011, 0.13, 0.06], 5); });
  // winged head over a garland, a vase and a ribbon below it
  mask(q, m, 0, 16.5, z + 0.06, 0.72); q.box(m, -0.3, 0.3, 16.95, 17.12, z, z + 0.14, true);
  for (const s of [-1, 1]) { for (let k = 0; k < 5; k++) leaf(q, m, [s * (0.26 + k * 0.05), 16.2 + k * 0.13], [s * (0.72 + k * 0.05), 16.7 + k * 0.17], 0.17, z, 0.09, s * 0.12, true); curl(q, m, s * 0.4, 15.95, 0.2, s, z, z + 0.14); }
  festoon(q, GILT, -0.42, 0.42, 15.85, z + 0.08, 0.36, 0.075); q.lathe(m, [[0.1, 14.85], [0.2, 15.0], [0.34, 15.2], [0.36, 15.35], [0.24, 15.4]], 0, z + 0.02, 10);
  q.detail(0.08, () => { for (let k = 0; k < 9; k++) sprig(q, GILT, -0.02 + (k - 4) * 0.05, 14.75 + Math.abs(k - 4) * 0.03, -Math.PI / 2 + (k - 4) * 0.24, 0.42, 0.15, z + 0.02, 0.05); for (const s of [-1, 1]) { const pts: Pt[] = [[0.05, 14.3], [0.32, 14.1], [0.18, 13.8], [0.4, 13.55]]; for (let i = 0; i < 3; i++) q.limb(m, [s * pts[i][0], pts[i][1], z + 0.03], [s * pts[i + 1][0], pts[i + 1][1], z + 0.03], 0.05, 0.045, 5); } });
  // great cartouche on a console over the shops
  shield(q, m, 0, 7.75, z + 0.1, 1.15, 1.7); q.curve(() => { q.ball(m, [0, 7.7, z + 0.2], [0.32, 0.55, 0.16], 9); q.ball(m, [0, 5.75, z + 0.08], [0.17, 0.2, 0.14], 7); });
  for (const s of [-1, 1]) { curl(q, m, s * 0.56, 8.55, 0.27, s, z, z + 0.24); curl(q, m, s * 0.5, 7.0, 0.2, -s, z, z + 0.2); q.limb(m, [s * 0.68, 8.4, z + 0.1], [s * 0.6, 7.1, z + 0.1], 0.1, 0.06, 6); q.limb(m, [s * 0.42, 6.85, z + 0.1], [s * 0.08, 5.9, z + 0.06], 0.12, 0.07, 6); q.detail(0.09, () => { for (let k = 0; k < 4; k++) leaf(q, m, [s * 0.1, 6.9 - k * 0.24], [s * (0.44 - k * 0.07), 6.75 - k * 0.24], 0.15, z + 0.06, 0.08, 0.02, true); }); }
  q.box(m, -0.75, 0.75, 8.8, 9.0, z, z + 0.32); q.box(m, -0.3, 0.3, 5.45, 5.58, z, z + 0.14, true); festoon(q, GILT, -0.3, 0.3, 7.15, z + 0.24, 0.22, 0.045);
};
export const front14 = (long: number, m: Mat): Draw => (p) => {
  const L = 7.94, C = 10.98, R = 14.02, axes = [L, C, R];
  for (const x of [5.5, long - 5.5]) stamp(p, `fm pier14 ${m}`, x, 0, 0, (q) => pier14(q, m));
  // the ends: fluted strips with a ring in their head
  for (const x of [0.6, long - 0.6]) stamp(p, `fm end14 ${m}`, x, 0, 0, (q) => {
    q.box(m, -0.6, 0.6, 4.75, 25.85, 0, 0.14); q.box(m, -0.7, 0.62, 25.85, 26.35, -0.5, 0.3); q.box(m, -0.5, 0.5, 23.35, 25.7, 0.14, 0.26); q.arc(m, 0, 25.05, 0.16, 0.36, 0.26, 0.36, 0, Math.PI * 2, 12); q.curve(() => q.ball(m, [0, 24.4, 0.26], [0.26, 0.34, 0.14], 7)); q.detail(0.07, () => { for (const s of [-1, 1]) for (let k = 0; k < 3; k++) sprig(q, GILT, s * 0.2, 24.9 - k * 0.24, s > 0 ? -0.7 : Math.PI + 0.7, 0.26, 0.12, 0.28, 0.04); });
    for (let k = 0; k < 5; k++) { const x = -0.4 + k * 0.2; q.box(m, x - 0.05, x + 0.05, 19.3 - (k % 2) * 0.3, 23.2, 0.14, 0.185); } q.box(m, -0.45, 0.45, 9.0, 9.8, 0.14, 0.24); q.detail(0.08, () => rosette(q, m, 0, 9.45, 0.25, 0.22)); for (const u of [-0.24, 0, 0.24]) q.box(m, u - 0.05, u + 0.05, 7.2, 8.9, 0.14, 0.2);
  });
  // wings: posts between the lights with small capitals, beams, fields between the storeys
  for (const c of [3.07, long - 3.07]) stamp(p, `fm wing14 ${m}`, c, 0, 0, (q) => {
    const e = 1.55;
    for (const [lo, hi] of [[9.0, 11.45], [13.3, 15.35], [17.35, 19.2], [21.1, 22.75]]) { for (const x of [-1.5, -0.68, 0.68, 1.5]) { q.box(m, x - 0.1, x + 0.1, lo, hi, 0, 0.13); q.box(m, x - 0.15, x + 0.15, hi - 0.16, hi + 0.02, 0, 0.2, true); } q.box(m, -e - 0.12, e + 0.12, hi + 0.02, hi + 0.2, 0, 0.17); q.box(m, -e - 0.12, e + 0.12, hi + 0.2, hi + 0.3, 0, 0.24, true); q.box(m, -e, e, lo - 0.16, lo, 0, 0.24, true); }
    q.box(m, -e, e, 8.72, 8.84, 0, 0.12, true); for (const u of [-1.05, 0, 1.05]) q.detail(0.08, () => { curl(q, m, u - 0.18, 8.5, 0.12, -1, 0, 0.09); curl(q, m, u + 0.18, 8.5, 0.12, 1, 0, 0.09); });
    // arched field, panel with a wreath, gilt band of leaves
    q.arc(m, 0, 11.95, 1.2, 1.3, 0, 0.06, 0.28, Math.PI - 0.28, 12); q.box(m, -1.28, 1.28, 12.0, 12.08, 0, 0.06, true); q.detail(0.06, () => { tendril(q, GILT, -0.7, 0.7, 12.45, 0.22, 0.02); });
    for (const [a, b, c, d] of [[-1.4, 1.4, 16.0, 16.07], [-1.4, 1.4, 16.95, 17.02], [-1.4, -1.33, 16.0, 17.0], [1.33, 1.4, 16.0, 17.0]]) q.box(m, a, b, c, d, 0, 0.05); q.arc(m, 0, 16.42, 0.24, 0.36, 0, 0.1, -0.3, Math.PI + 0.3, 10); q.detail(0.07, () => { palmette(q, GILT, 0, 16.25, 0.04, 0.4, 0.34, 0.05, 5); }); for (const s of [-1, 1]) curl(q, m, s * 0.62, 16.42, 0.17, s, 0, 0.09);
    q.detail(0.07, () => { for (let u = -1.45, k = 0; u < 1.4; u += 0.13, k++) sprig(q, GILT, u, 20.72 + (k % 2 ? 0.1 : -0.1), (k % 2 ? 0.55 : -0.55), 0.24, 0.12, 0.02, 0.04); }); q.box(m, -e, e, 20.45, 20.53, 0, 0.07, true); q.box(m, -e, e, 20.92, 21.0, 0, 0.12, true);
    // the arched window over the shops: gilt net in its corners
    for (const s of [-1, 1]) q.detail(0.06, () => { for (let k = 0; k < 34; k++) { const [u, v] = [0.62 + chance(k, 3) * 0.9, 7.2 + chance(k, 4) * 0.85]; if (Math.hypot(u, (v - 6.35) * 1.45) < 1.62) continue; sprig(q, GILT, s * u, v, chance(k, 5) * 6.28, 0.16, 0.09, 0.015, 0.025); } });
  });
  // the middle: gilt net, its strings, crests of eagles and the heads over the windows
  p.detail(0.06, () => {
    for (let k = 0; k < 250; k++) { const u = 6.55 + (k / 250) * 8.85, v = 12.02 + ((k * 0.618) % 1) * 0.72; if (axes.some((x) => Math.abs(x - u) < 0.42)) continue; sprig(p, GILT, u, v, chance(k, 1) * 6.28, 0.2, 0.11, 0.015, 0.03); }
    for (const c of [(L + C) / 2, (C + R) / 2]) { p.box(GILT, c - 0.018, c + 0.018, 12.7, 15.7, 0, 0.025); for (let v = 12.9, k = 0; v < 15.6; v += 0.27, k++) sprig(p, GILT, c, v, k % 2 ? 0.6 : 2.54, 0.16, 0.08, 0.02, 0.02); for (const d of [-0.42, -0.21, 0, 0.21, 0.42]) { const end = 10.6 + Math.abs(d) * 1.4; p.box(GILT, c + d - 0.014, c + d + 0.014, end, 12.05, 0, 0.022); for (let v = end, k = 0; v < 11.9; v += 0.24, k++) sprig(p, GILT, c + d, v, (k % 2 ? -0.9 : -2.2), 0.13, 0.07, 0.02, 0.02); } }
    for (const [c, s] of [[6.62, 1], [15.34, -1]]) { p.box(GILT, c - 0.014, c + 0.014, 9.9, 15.6, 0, 0.022); for (let v = 10, k = 0; v < 15.5; v += 0.3, k++) sprig(p, GILT, c, v, s > 0 ? 0.7 : 2.44, 0.18, 0.08, 0.02, 0.02); }
  });
  for (const x of axes) stamp(p, `fm middle14 ${m}`, x, 0, 0, (q) => {
    // oval in scrolls on the net, arch filled with gilt leaves over the storey above, brackets under it
    q.arc(m, 0, 12.45, 0.3, 0.42, 0, 0.14, 0, Math.PI * 2, 14); q.curve(() => q.ball(m, [0, 12.45, 0.04], [0.29, 0.29, 0.1], 8)); for (const s of [-1, 1]) { curl(q, m, s * 0.46, 12.86, 0.16, s, 0, 0.12); curl(q, m, s * 0.46, 12.05, 0.14, -s, 0, 0.1); }
    q.box(m, -0.92, 0.92, 19.42, 19.52, 0, 0.3, true); q.box(m, -0.85, 0.85, 19.33, 19.42, 0, 0.2, true); for (const s of [-1, 1]) { bracket(q, m, s * 0.74, 18.75, 19.33, 0, 0.17, 0.16); curl(q, m, s * 0.72, 19.72, 0.16, s, 0, 0.12); }
    q.arc(m, 0, 19.55, 0.62, 0.74, 0, 0.16, 0.12, Math.PI - 0.12, 12); q.detail(0.07, () => { palmette(q, GILT, 0, 19.55, 0.05, 0.85, 0.5, 0.07, 7); for (const s of [-1, 1]) sprig(q, GILT, s * 0.2, 19.6, s > 0 ? 0.25 : Math.PI - 0.25, 0.42, 0.16, 0.05, 0.05); });
    q.box(m, -0.95, 0.95, 20.98, 21.12, 0, 0.2, true); q.box(m, -0.82, 0.82, 17.15, 17.3, 0, 0.2, true); for (const s of [-1, 1]) sprig(q, GILT, s * 0.75, 17.12, -Math.PI / 2, 0.28, 0.14, 0.03, 0.04);
    q.arc(m, 0, 23.0, 0.88, 0.98, 0, 0.09, 0.62, Math.PI - 0.62, 10); q.box(m, -0.72, 0.72, 23.5, 23.56, 0, 0.06, true); q.detail(0.08, () => { curl(q, m, -0.17, 8.55, 0.13, -1, 0, 0.1); curl(q, m, 0.17, 8.55, 0.13, 1, 0, 0.1); });
  });
  for (const c of [(L + C) / 2, (C + R) / 2]) stamp(p, `fm crest14 ${m}`, c, 0, 0, (q) => {
    // bird with spread wings, over it a wreath under a bracket
    q.curve(() => { q.ball(m, [0, 16.35, 0.1], [0.24, 0.42, 0.14], 8); q.ball(m, [0, 16.85, 0.16], [0.12, 0.14, 0.13], 6); }); for (const s of [-1, 1]) for (let k = 0; k < 5; k++) leaf(q, m, [s * 0.16, 16.55 - k * 0.09], [s * (0.86 - k * 0.1), 16.95 - k * 0.27], 0.17, 0.03, 0.07, s * 0.14, true); q.detail(0.07, () => { for (let k = -2; k <= 2; k++) sprig(q, GILT, k * 0.05, 15.98, -Math.PI / 2 + k * 0.35, 0.34, 0.13, 0.03, 0.05); });
    wreath(q, GILT, 0, 23.2, 0.1, 0.4, 0.09); bracket(q, m, 0, 23.3, 25.0, 0, 0.34, 0.24); curl(q, m, 0, 23.25, 0.18, 1, 0.05, 0.24); festoon(q, GILT, -0.44, 0.44, 23.7, 0.12, 0.35, 0.06);
    // herm that carries the balcony: shaft, breast, head
    q.box(m, -0.3, 0.3, 4.75, 7.0, 0, 0.16); q.box(m, -0.36, 0.36, 6.95, 7.12, 0, 0.24, true); q.curve(() => q.limb(m, [0, 7.0, 0.14], [0, 8.35, 0.3], 0.1, 0.27, 8)); q.curve(() => { q.ball(m, [0, 9.0, 0.3], [0.33, 0.42, 0.26], 9); q.ball(m, [0, 9.98, 0.36], [0.17, 0.22, 0.19], 8); }); q.box(m, -0.42, 0.42, 8.35, 8.6, 0, 0.5); mask(q, m, 0, 9.95, 0.42, 0.42); for (const s of [-1, 1]) { q.limb(m, [s * 0.3, 9.25, 0.28], [s * 0.36, 8.65, 0.4], 0.09, 0.07, 6); curl(q, m, s * 0.34, 9.6, 0.15, s, 0.1, 0.3); } q.detail(0.08, () => { for (let k = 0; k < 4; k++) q.ball(m, [0, 8.1 - k * 0.24, 0.32 - k * 0.05], [0.11, 0.13, 0.07], 5); });
  });
  // gable: arched moulding with five lights under it, square attic before it
  const spring = 25.1, half = 5.05, rise = 1.95, n = 18, y = (t: number): number => spring + 0.15 + rise * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(t), 2.4)));
  for (let i = 0; i < n; i++) { const [s, t] = [(i / n) * 2 - 1, ((i + 1) / n) * 2 - 1], [u, v] = [C + s * half, C + t * half]; p.quad(m, [u, spring, 0.1], [v, spring, 0.1], [v, y(t), 0.1], [u, y(s), 0.1]); for (const [a, b, z] of [[-0.02, 0.14, 0.26], [0.14, 0.3, 0.42]]) { p.quad(m, [u, y(s) + a, z], [v, y(t) + a, z], [v, y(t) + b, z], [u, y(s) + b, z]); p.quad(m, [u, y(s) + a, 0.1], [v, y(t) + a, 0.1], [v, y(t) + a, z], [u, y(s) + a, z], 0.75); } p.quad('metal#8a9296', [u, y(s) + 0.3, 0.42], [v, y(t) + 0.3, 0.42], [v, y(t) + 0.3, -1.2], [u, y(s) + 0.3, -1.2]); p.quad(m, [v, spring, -0.5], [u, spring, -0.5], [u, y(s) + 0.3, -0.5], [v, y(t) + 0.3, -0.5]); }
  const w5 = [-1.62, -0.83, 0, 0.83, 1.62]; w5.forEach((d) => { const g: Win = { x: C + d, w: Math.abs(d) > 1.2 ? 0.95 : 0.62, lo: 25.28, hi: Math.abs(d) > 1.2 ? 26.0 : 26.35 }; p.casement(g, 0.105, 'sash#4b3a33', 1, 2); for (const s of [-1, 1]) p.box(m, g.x + (s * g.w) / 2 - 0.06, g.x + (s * g.w) / 2 + 0.06, 25.25, g.hi + 0.1, 0.1, 0.26); p.box(m, g.x - g.w / 2 - 0.1, g.x + g.w / 2 + 0.1, g.hi, g.hi + 0.16, 0.1, 0.28, true); });
  p.box(m, C - 1.95, C + 1.95, 26.55, 27.95, -0.5, 0.42); for (const s of [-1, 1]) { p.box(m, C + s * 1.5 - 0.17, C + s * 1.5 + 0.17, 25.2, 27.95, 0.1, 0.56); for (let k = 0; k < 2; k++) p.box(m, C + s * 0.45 - 0.05 + (k ? 0.1 : -0.1), C + s * 0.45 + 0.05 + (k ? 0.1 : -0.1), 27.0, 27.6, 0.42, 0.48); p.detail(0.07, () => { for (let k = 0; k < 5; k++) sprig(p, GILT, C + s * 3.35, 25.75, Math.PI / 2 + (k - 2) * 0.45, 0.42, 0.17, 0.13, 0.05); }); }
  p.box(m, C - 2.15, C + 2.15, 27.95, 28.12, -0.6, 0.62, true); p.box(m, C - 2.3, C + 2.3, 28.12, 28.32, -0.7, 0.78, true); p.box('metal#8a9296', C - 2.3, C + 2.3, 28.32, 28.36, -0.7, 0.8, true);
  // tablet
  p.box('#b9a59c', 16.1, 16.95, 9.9, 11.15, PIER, PIER + 0.03); for (let k = 0; k < 8; k++) p.box('#8b776f', 16.2, 16.85, 10.05 + k * 0.125, 10.09 + k * 0.125, PIER + 0.03, PIER + 0.034);
};
/** portal of no. 14: two pilasters with curled heads, a green door with an oval light under a transom */
export const portal14 = (m: Mat): Draw => (p, { x0: x }) => {
  const green = 'sash#24493a';
  for (const s of [-1, 1]) { const u = x + s * 1.42; p.box(m, u - 0.36, u + 0.36, 0, 4.55, 0, 0.3); p.box(m, u - 0.42, u + 0.42, 0, 0.7, 0, 0.38); p.box(m, u - 0.27, u + 0.27, 1.0, 3.7, 0.3, 0.34); p.box(m, u - 0.42, u + 0.42, 4.0, 4.12, 0, 0.4, true); curl(p, m, u - 0.17, 4.36, 0.15, -1, 0.3, 0.46); curl(p, m, u + 0.17, 4.36, 0.15, 1, 0.3, 0.46); }
  p.box(m, x - 1.95, x + 1.95, 4.55, 4.85, 0, 0.5); p.box(m, x - 1.1, x + 1.1, 3.95, 4.55, -0.2, 0.12); p.box('#e9ebee', x - 0.16, x + 0.16, 4.05, 4.25, 0.12, 0.14); p.text('#2c4c86', '14', x, 4.08, 0.13, 0.14, 0.004);
  p.flat(green, x - 1.06, x + 1.06, 0, 3.95, -0.35, 0.8); for (const s of [-1, 1]) { p.box(green, x + s * 0.93 - 0.13, x + s * 0.93 + 0.13, 0, 3.95, -0.35, -0.25); p.box(green, x + s * 0.4 - 0.32, x + s * 0.4 + 0.32, 0.15, 0.85, -0.35, -0.29); p.limb('metal#b08d4e', [x + s * 0.09, 1.1, -0.24], [x + s * 0.09, 1.45, -0.24], 0.018, 0.018, 5); }
  p.box(green, x - 0.05, x + 0.05, 0, 3.0, -0.35, -0.27); p.box(green, x - 1.06, x + 1.06, 2.95, 3.12, -0.35, -0.22, true); p.arc('#33424a', x, 3.2, 0, 0.62, -0.345, -0.33, 0, Math.PI, 14); p.arc(green, x, 3.2, 0.62, 0.72, -0.35, -0.27, 0, Math.PI, 14);
  const o = 20; for (let i = 0; i < o; i++) { const [a, b] = [(i / o) * Math.PI * 2, ((i + 1) / o) * Math.PI * 2], at = (r: number, t: number, z: number): V3 => [x + Math.cos(t) * r * 0.62, 1.95 + Math.sin(t) * r * 0.88, z]; p.tri('#33424a', [x, 1.95, -0.345], at(1, a, -0.345), at(1, b, -0.345)); p.quad(green, at(1, a, -0.27), at(1.13, a, -0.27), at(1.13, b, -0.27), at(1, b, -0.27)); }
};

// ---------------------------------------------------------------- 7
/** three coats of arms with crown and wreath */
const coat = (q: Part, kind: number): void => {
  const w = 0.56, h = 1.5, o = (e: number): Pt[] => [[-w - e, h * 0.5 + e], [-w - e, -h * 0.12], [-w * 0.72 - e * 0.7, -h * 0.34 - e * 0.6], [0, -h * 0.5 - e * 1.1], [w * 0.72 + e * 0.7, -h * 0.34 - e * 0.6], [w + e, -h * 0.12], [w + e, h * 0.5 + e]], z = 0.2;
  const red = '#a03a42', white = '#d9d6cd';
  q.prism('#5e5345', o(0.07), 0, z - 0.03); q.prism(['#a8485a', white, white][kind], o(0), z - 0.05, z);
  if (kind === 0) { for (const u of [-0.24, 0, 0.24]) { q.box(white, u - 0.08, u + 0.08, -0.25, u ? 0.18 : 0.36, z, z + 0.03); q.prism(white, [[u - 0.11, u ? 0.18 : 0.36], [u + 0.11, u ? 0.18 : 0.36], [u, u ? 0.36 : 0.56]], z, z + 0.03); } q.box(white, -0.4, 0.4, -0.32, -0.08, z, z + 0.035); }
  if (kind === 1) { q.box('#c4a04a', -w, w, 0.12, h * 0.5, z, z + 0.012); q.detail(0.08, () => { for (const s of [-1, 1]) for (let k = 0; k < 5; k++) sprig(q, '#262422', 0, 0.42, s > 0 ? 0.75 - k * 0.38 : Math.PI - 0.75 + k * 0.38, 0.46, 0.12, z + 0.02, 0.02); }); q.box(red, -w, w, -0.2, 0.0, z, z + 0.012); q.prism('#c4a04a', [[-0.09, -0.6], [0.09, -0.6], [0.16, -0.2], [0, 0.02], [-0.16, -0.2]], z + 0.012, z + 0.03); }
  if (kind === 2) { q.box(red, -0.1, 0.1, -0.68, h * 0.5, z, z + 0.014); q.box(red, -w, w, 0.06, 0.26, z, z + 0.014); q.box(red, -0.36, -0.3, 0.34, 0.66, z, z + 0.014); }
  q.detail(0.1, () => { for (const s of [-1, 1]) for (let k = 0; k < 7; k++) q.ball('#6d6048', [s * (w + 0.13 - Math.max(0, k - 4) * 0.13), 0.62 - k * 0.2, 0.12], [0.12, 0.13, 0.1], 5); });
  q.box('#6d6048', -w - 0.06, w + 0.06, h * 0.5 + 0.05, h * 0.5 + 0.17, 0, 0.24); for (let k = 0; k < 5; k++) q.prism('#6d6048', [[-w + k * 0.28 - 0.1, h * 0.5 + 0.17], [-w + k * 0.28 + 0.1, h * 0.5 + 0.17], [-w + k * 0.28 + 0.1, h * 0.5 + 0.36], [-w + k * 0.28 - 0.1, h * 0.5 + 0.36]], 0.05, 0.22);
};
/** plaster scenes of the coffee trade between the windows: people at work in half relief */
const scene = (q: Part, m: Mat, kind: number): void => {
  const at = (x: number, y: number, h: number, reach?: V3, seated = false): void => q.figure(m, x, y, 0.02, h, { reach, seated });
  // ground of rough plaster, plants
  q.box(m, -0.95, 0.95, 0, 0.22, 0, 0.16); for (let k = 0; k < 7; k++) q.ball(m, [-0.85 + k * 0.28, 0.22 + chance(k, kind) * 0.08, 0.05], [0.19, 0.12, 0.1], 5);
  if (kind === 0) { at(-0.55, 1.05, 1.5, [0.2, 0.75, 0.1]); at(0.56, 0.2, 2.0, [0.1, 1.0, 0.1]); at(-0.1, 0.15, 1.35, [-0.45, 0.1, 0.25], true); q.curve(() => q.ball(m, [-0.55, 0.45, 0.16], [0.34, 0.27, 0.18], 7)); q.curve(() => q.ball(m, [0.5, 2.5, 0.14], [0.24, 0.13, 0.15], 6)); q.detail(0.08, () => { for (let k = 0; k < 14; k++) sprig(q, m, -0.75 + chance(k, 8) * 1.2, 1.9 + chance(k, 9) * 0.9, chance(k, 10) * 6.28, 0.36, 0.17, 0.02, 0.05); }); }
  if (kind === 1) { at(-0.4, 0.75, 1.7, [0.5, 0.35, 0.2]); at(0.35, 0.25, 1.75, [-0.35, 0.3, 0.25]); q.box(m, -0.85, -0.05, 0.2, 0.75, 0, 0.3); q.box(m, 0.05, 0.75, 0.2, 0.62, 0, 0.26); q.curve(() => { q.limb(m, [0.1, 1.75, 0.2], [0.75, 2.05, 0.16], 0.26, 0.2, 7); q.limb(m, [-0.3, 0.95, 0.32], [0.3, 0.6, 0.36], 0.12, 0.1, 6); }); q.text(m, 'JM', -0.45, 0.32, 0.28, 0.3, 0.02); q.detail(0.08, () => { for (let k = 0; k < 6; k++) sprig(q, m, 0.6, 2.2, 0.6 + k * 0.4, 0.5, 0.15, 0.02, 0.05); }); }
  if (kind === 2) { at(-0.55, 0.55, 1.45, [0.35, 0.35, 0.2], true); at(0.05, 1.15, 1.6, [0.2, 0.45, 0.2]); at(0.6, 0.95, 1.6, [-0.4, 0.3, 0.2]); q.lathe(m, [[0.5, 1.0], [0.52, 1.08], [0, 1.1]], 0.35, 0.08, 10); for (const u of [0.05, 0.35, 0.65]) q.box(m, u - 0.05, u + 0.05, 0.2, 1.02, 0.1, 0.24); q.lathe(m, [[0.08, 1.1], [0.11, 1.2], [0.05, 1.32]], 0.32, 0.2, 7); q.curve(() => q.ball(m, [-0.6, 2.0, 0.14], [0.24, 0.07, 0.16], 6)); }
};
export const kaffee = (panels: number[], long: number, rows: { scene: number; plaque: number; arms: number; low: number }, m: Mat, trim: Mat): Draw => (p) => {
  panels.forEach((x, i) => {
    stamp(p, `fm scene ${i}`, x, rows.scene, 0, (q) => scene(q, m, i)); stamp(p, `fm coat ${i}`, x, rows.arms, 0, (q) => coat(q, i));
    // gilt tablet with the name of the port on leaves, over it a sheaf; below the scene a second one
    const y = rows.plaque; p.box('#8f7b4a', x - 0.62, x + 0.62, y - 0.15, y + 0.15, 0, 0.12); p.text(GILT, ['HAMBURG', 'TRIEST', 'LONDON'][i], x, y - 0.1, 0.2, 0.12, 0.02);
    p.detail(0.07, () => { for (const s of [-1, 1]) for (let k = 0; k < 6; k++) { sprig(p, GILT, x + s * 0.2, y + 0.16, s > 0 ? 0.25 + k * 0.17 : Math.PI - 0.25 - k * 0.17, 0.62, 0.12, 0.05, 0.05); sprig(p, GILT, x + s * 0.25, y - 0.2, s > 0 ? -0.2 - k * 0.2 : Math.PI + 0.2 + k * 0.2, 0.5, 0.13, 0.04, 0.05); } }); wreath(p, GILT, x, y - 0.45, 0.08, 0.2, 0.055);
    const v = rows.low; p.box(trim, x - 0.78, x + 0.78, v + 0.35, v + 0.47, 0, 0.12, true); for (const u of [-0.5, -0.17, 0.17, 0.5]) p.prism(m, [[x + u - 0.1, v + 0.12], [x + u + 0.1, v + 0.12], [x + u + 0.1, v + 0.35], [x + u - 0.1, v + 0.35]], 0, 0.08); p.detail(0.07, () => { p.text(GILT, ['ABERCROMBY', 'MOCCA', 'BIEDERMEIER'][i], x, v - 0.04, 0.13, 0.05, 0.02); for (const s of [-1, 1]) for (let k = 0; k < 4; k++) sprig(p, GILT, x + s * 0.12, v - 0.1, s > 0 ? -0.1 - k * 0.3 : Math.PI + 0.1 + k * 0.3, 0.52, 0.13, 0.03, 0.05); }); rosette(p, GILT, x, v - 0.28, 0.05, 0.15);
    // hanging moulding round the field of the first floor
    p.arc(trim, x, v - 0.02, 0.5, 0.6, 0, 0.09, Math.PI, Math.PI * 2, 12); for (const s of [-1, 1]) p.box(trim, Math.min(x + s * 0.55, x + s * 0.86), Math.max(x + s * 0.55, x + s * 0.86), v - 0.07, v + 0.03, 0, 0.09, true);
  });
  // a ship's sail and waves at both ends
  for (const [x, s] of [[0.62, 1], [long - 0.62, -1]]) { p.curve(() => { const n = 6; for (let i = 0; i < n; i++) { const [a, b] = [i / n, (i + 1) / n], g = (t: number, e: number): V3 => [x + s * (e * 0.42 * (1 - t) - 0.12), 12.9 + t * 1.8, 0.02 + Math.sin(e * Math.PI) * 0.14 * (1 - t * 0.6)]; for (let k = 0; k < 4; k++) { const q4: V3[] = [g(a, k / 4), g(a, (k + 1) / 4), g(b, (k + 1) / 4), g(b, k / 4)]; if (s < 0) q4.reverse(); p.quad(m, q4[0], q4[1], q4[2], q4[3]); } } }); p.detail(0.09, () => { for (let k = 0; k < 9; k++) p.ball(m, [x - 0.4 + (k % 3) * 0.38, 11.5 + Math.floor(k / 3) * 0.34 + chance(k, 6) * 0.1, 0.02], [0.24, 0.1, 0.09], 5); for (let k = 0; k < 4; k++) p.limb(m, [x - 0.4, 15.4 + k * 0.5, 0.02], [x + 0.35, 15.6 + k * 0.52, 0.03], 0.05, 0.03, 4); }); }
};
/** iron letters on two rails before the wall, with bunches of iron leaves between the words; [word, from, to] */
export const ironName = (words: Array<[string, number, number]>, tufts: number[], y: number, h: number, z: number, long: number): Draw => (p) => {
  const m = 'iron#4a463c'; for (const v of [y - 0.12, y + h + 0.1]) p.box(m, 0.1, long - 0.1, v - 0.025, v + 0.025, z - 0.03, z + 0.02); for (let u = 0.12; u < long; u += (long - 0.24) / 8) p.limb(m, [u, y - 0.5, 0.02], [u, y - 0.1, z], 0.018, 0.018, 4);
  for (const [s, a, b] of words) [...s].forEach((c, i) => p.text('metal#6d6450', c, a + ((b - a) * i) / Math.max(1, s.length - 1), y, h, z, 0.03)); for (const x of tufts) p.detail(0.06, () => { for (let k = 0; k < 11; k++) sprig(p, 'metal#6d6450', x + (k - 5) * 0.03, y + 0.1, Math.PI / 2 + (k - 5) * 0.23, 0.72 - Math.abs(k - 5) * 0.03, 0.14, z, 0.06); for (const s of [-1, 1]) curl(p, m, x + s * 0.42, y + 0.16, 0.13, s, z, z + 0.03); });
};
/** cassettes with stars under a far eave between long brackets */
export const cassettes = (long: number, y0: number, y1: number, d: number, n: number, m: Mat, dark: Mat): Draw => (p) => {
  const step = (long - 0.5) / n; for (let k = 0; k <= n; k++) stamp(p, `fm eave ${y0}${d}`, 0.25 + k * step, 0, 0, (q) => { bracket(q, m, 0, y0, y1 - 0.1, 0, d * 0.82, 0.2); q.box(m, -0.14, 0.14, y1 - 0.12, y1, 0, d * 0.9); q.box(m, -0.16, 0.16, y0 - 0.12, y0, 0, 0.2, true); });
  for (let k = 0; k < n; k++) { const a = 0.25 + k * step + 0.14, w = step - 0.28; p.quad(dark, [a, y1 - 0.1, 0.05], [a + w, y1 - 0.1, 0.05], [a + w, y1 - 0.02, d * 0.95], [a, y1 - 0.02, d * 0.95], 0.8); p.detail(0.09, () => { for (const u of [0, 1, 2, 3]) p.box(m, a + (w * u) / 3 - 0.035, a + (w * u) / 3 + 0.035, y1 - 0.14, y1 - 0.02, 0.05, d * 0.95); for (const v of [0.35, 0.68, 0.95]) p.box(m, a, a + w, y1 - 0.13, y1 - 0.02, d * v - 0.04, d * v + 0.03); }); }
};
/** fields with a lozenge between the windows of an attic, a pair of flutes on each side */
export const lozenge = (xs: number[], half: number, y0: number, y1: number, m: Mat): Draw => (p) => { for (const x of xs) stamp(p, `fm lozenge ${half}${m}`, x, y0, 0, (q) => {
  const h = y1 - y0, c = h / 2; for (const s of [-1, 1]) for (const d of [0.05, 0.2, 0.35]) q.box(m, s * (half + d) - 0.045, s * (half + d) + 0.045, 0.06, h, 0, 0.09); const k = Math.min(half - 0.08, c - 0.1);
  for (const [a, b] of [[[-k, c], [0, c - k]], [[0, c - k], [k, c]], [[k, c], [0, c + k]], [[0, c + k], [-k, c]]] as Array<[Pt, Pt]>) q.limb(m, [...a, 0.03], [...b, 0.03], 0.045, 0.045, 4); rosette(q, m, 0, c, 0.02, 0.17);
}); };

// ---------------------------------------------------------------- 16
/** half rounds over tall windows with children in relief; one has the arms of the abbey instead */
export const reliefs = (list: Array<[number, boolean]>, r: number, y: number, m: Mat, wall: Mat): Draw => (p) => { for (const [x, arms] of list) stamp(p, `fm relief ${arms}${r}`, x, y, 0, (q) => {
  q.arc(m, 0, 0, 0, r, 0, 0.02, 0, Math.PI, 14); q.arc(wall, 0, 0, r, r + 0.09, 0, 0.11, 0, Math.PI, 14); q.box(wall, -r - 0.12, r + 0.12, -0.12, 0, 0, 0.14, true);
  if (arms) { shield(q, m, 0, 0.34, 0.05, 0.62, 0.66); q.prism(m, [[-0.24, r * 0.8], [0.24, r * 0.8], [0.32, r * 1.1], [0.1, r * 1.0], [0, r * 1.2], [-0.1, r * 1.0], [-0.32, r * 1.1]], 0.05, 0.2); for (const s of [-1, 1]) { curl(q, m, s * 0.44, 0.2, 0.15, s, 0, 0.14); for (let k = 0; k < 3; k++) leaf(q, m, [s * 0.34, 0.2 + k * 0.12], [s * (0.68 - k * 0.1), 0.34 + k * 0.17], 0.16, 0.03, 0.08, 0.05, true); } }
  else { for (const [u, h] of [[-0.36, 0.52], [0, 0.72], [0.37, 0.5]]) { q.curve(() => { q.ball(m, [u * r * 1.25, h * r * 1.0 + 0.02, 0.09], [0.085, 0.1, 0.09], 6); q.ball(m, [u * r * 1.25, h * r * 0.55, 0.06], [0.13, 0.2, 0.09], 6); }); q.limb(m, [u * r * 1.2 - 0.05, 0.03, 0.08], [u * r * 1.25, h * r * 0.4, 0.07], 0.06, 0.07, 5); q.limb(m, [u * r * 1.25 + 0.08, h * r * 0.72, 0.1], [u * r * 1.25 + 0.26, h * r * 0.42, 0.1], 0.04, 0.03, 5); } for (const s of [-1, 1]) for (let k = 0; k < 2; k++) sprig(q, m, s * r * 0.92, 0.06, s > 0 ? Math.PI - 0.5 - k * 0.4 : 0.5 + k * 0.4, 0.3, 0.14, 0.03, 0.06); }
}); };
/** shop front of the coffee house: cream posts with scrolls, dark red board with a curved top, menu tablets beside the door */
export const diglas = (x0: number, x1: number): Draw => (p) => {
  const cream = 'sash#d8d0ba', red = '#33151a', door = x0 + (x1 - x0) * 0.72, z = 0.1, posts = [x0, x0 + 1.55, x0 + 3.1, x0 + 4.65, door - 0.62, door + 0.62, x1], foot = 0.75;
  for (let i = 0; i + 1 < posts.length; i++) { const d = i === 4, [a, b] = [posts[i], posts[i + 1]]; p.shop('cafe', a + 0.05, b - 0.05, d ? 0.05 : foot, 3.05, z, { frame: cream, unit: [x0, x1], seed: 0.3, door: d }); if (!d) { p.box(cream, a, b, 0, foot, 0, z + 0.06); p.box(cream, a + 0.18, b - 0.18, 0.18, foot - 0.14, z + 0.06, z + 0.09, true); p.box(cream, (a + b) / 2 - 0.03, (a + b) / 2 + 0.03, foot, 3.05, z, z + 0.06); } }
  for (const u of posts) { p.box(cream, u - 0.09, u + 0.09, 0, 3.05, 0, z + 0.12); p.box(cream, u - 0.13, u + 0.13, 2.72, 3.05, 0, z + 0.18, true); }
  p.box(cream, x0 - 0.1, x1 + 0.1, 3.05, 3.2, 0, z + 0.26, true); p.box(red, x0 - 0.02, x1 + 0.02, 3.2, 4.25, 0, z + 0.14); p.box(cream, x0 - 0.05, x1 + 0.05, 4.25, 4.4, 0, z + 0.34, true); p.box('metal#4d5359', x0 - 0.08, x1 + 0.08, 4.4, 4.46, 0, z + 0.4, true);
  for (const u of [x0 + 0.02, x1 - 0.02]) bracket(p, cream, u, 3.2, 4.25, z + 0.05, 0.28, 0.16);
  const c = (x0 + x1) / 2; p.text(GILT, 'DIGLAS', c, 3.58, 0.5, z + 0.14, 0.03, 7.2, true); p.text(GILT, 'GEGRÜNDET 1875', c, 3.34, 0.14, z + 0.14, 0.015); for (const s of [-1, 1]) p.box(GILT, c + (s < 0 ? -1.75 : 1.05), c + (s < 0 ? -1.05 : 1.75), 3.38, 3.4, z + 0.14, z + 0.15);
  p.box(red, x1 - 0.62, x1 - 0.2, 0.9, 2.6, z + 0.02, z + 0.08); p.text(GILT, 'Teebäckerei', x1 - 0.41, 1.95, 0.06, z + 0.08, 0.005); p.text(GILT, 'Backstube', x1 - 0.41, 1.7, 0.06, z + 0.08, 0.005); rosette(p, GILT, x1 - 0.41, 2.35, z + 0.08, 0.08);
  for (const u of [c - 1.6, c + 1.6]) { p.limb(IRON, [u, 4.45, z + 0.3], [u, 4.62, z + 0.62], 0.015, 0.015, 4); p.limb('metal#c9c7c0', [u, 4.66, z + 0.62], [u, 4.42, z + 0.72], 0.05, 0.085, 7); }
};

// ---------------------------------------------------------------- 18
/** tablets with the verse on Emperor Joseph between two storeys, his portrait in the middle: [middle, half width] */
export const verse = (list: Array<[number, string]>, mid: number, half: number, y0: number, y1: number, m: Mat): Draw => (p) => {
  for (const [x, s] of list) { p.box('#cfc8b4', x - half, x + half, y0 + 0.08, y1 - 0.08, 0, 0.03); for (const y of [y0, y1 - 0.08]) p.box(m, x - half - 0.05, x + half + 0.05, y, y + 0.08, 0, 0.09, true); p.text('#6d6448', s, x, y0 + 0.24, 0.2, 0.03, 0.006, 6.4, true); }
  const h = half * 0.95; p.box('#8d7748', mid - h, mid + h, y0 - 0.05, y1 + 0.05, 0, 0.03); const c = (y0 + y1) / 2; p.arc(GILT, mid, c, 0.24, 0.3, 0.03, 0.09, 0, Math.PI * 2, 14); mask(p, GILT, mid, c, 0.05, 0.34); p.detail(0.06, () => { for (const s of [-1, 1]) { tendril(p, GILT, mid + (s < 0 ? -h + 0.05 : 0.34), mid + (s < 0 ? -0.34 : h - 0.05), c, 0.5, 0.03); } });
};

// ---------------------------------------------------------------- 15, Schwindhof
/** ledge that swells over the portal of no. 15, under it the Madonna on clouds between children and leaves */
export const schwindPortal = (half: number, spring: number, y: number, m: Mat, stone: Mat): Draw => (p, { x0: x }) => {
  const W = half + 1.0, pts: Pt[] = [[-W, y], [-W * 0.86, y + 0.05], [-W * 0.72, y + 0.22], [-W * 0.55, y + 0.34], [-W * 0.42, y + 0.32], [-W * 0.3, y + 0.52], [0, y + 0.66], [W * 0.3, y + 0.52], [W * 0.42, y + 0.32], [W * 0.55, y + 0.34], [W * 0.72, y + 0.22], [W * 0.86, y + 0.05], [W, y]];
  for (let i = 0; i + 1 < pts.length; i++) { const [[a, u], [b, v]] = [pts[i], pts[i + 1]]; for (const [c, e, z] of [[0, 0.12, 0.26], [0.12, 0.26, 0.42], [0.26, 0.34, 0.52]]) { p.quad(m, [x + a, u + c, z], [x + b, v + c, z], [x + b, v + e, z], [x + a, u + e, z]); p.quad(m, [x + a, u + c, 0], [x + b, v + c, 0], [x + b, v + c, z], [x + a, u + c, z], 0.76); } p.quad('metal#6d6a66', [x + a, u + 0.34, 0.54], [x + b, v + 0.34, 0.54], [x + b, v + 0.4, 0], [x + a, u + 0.4, 0]); p.quad(m, [x + a, y - 0.1, 0.02], [x + b, y - 0.1, 0.02], [x + b, v, 0.02], [x + a, u, 0.02]); }
  for (const s of [-1, 1]) { const u = x + s * (half + 0.24); p.box(stone, u - 0.27, u + 0.27, spring, y, 0, 0.13); p.box(m, u - 0.17, u + 0.17, spring + 0.3, y - 0.2, 0.13, 0.17, true); p.detail(0.09, () => { for (let k = 0; k < 6; k++) leaf(p, m, [u - s * 0.1, spring + 0.35 + k * 0.14], [u + s * (0.18 - (k % 2) * 0.3), spring + 0.62 + k * 0.15], 0.17, 0.17, 0.07, 0.05, true); curl(p, m, u - s * 0.36, y - 0.1, 0.19, -s, 0.03, 0.2); curl(p, m, u + s * 0.05, y - 0.02, 0.17, s, 0.13, 0.24); }); }
  const v = spring + half * 0.98; p.curve(() => { for (let k = 0; k < 7; k++) p.ball(m, [x - 0.45 + k * 0.15, v + 0.12 + (k % 2) * 0.09, 0.2], [0.17, 0.11, 0.13], 6); });
  p.figure(m, x, v + 0.2, 0.2, 1.05, { reach: [0.18, 0.62, 0.2], seated: true }); p.curve(() => p.ball(m, [x + 0.16, v + 0.72, 0.36], [0.08, 0.1, 0.08], 6)); for (const s of [-1, 1]) { p.curve(() => { p.ball(m, [x + s * 0.52, v + 0.28, 0.2], [0.13, 0.17, 0.11], 6); p.ball(m, [x + s * 0.46, v + 0.5, 0.24], [0.085, 0.095, 0.085], 6); }); p.limb(m, [x + s * 0.56, v + 0.2, 0.18], [x + s * 0.86, v - 0.02, 0.14], 0.07, 0.05, 5); p.limb(m, [x + s * 0.44, v + 0.36, 0.26], [x + s * 0.24, v + 0.5, 0.28], 0.045, 0.035, 5); }
};
/** upright sign of blue boxes that climbs beside the house, and one board across at its foot; letters on both sides */
export const issakides = (y: number): Draw => (p, { x0: x }) => {
  const blue = '#2f6fb4', word = 'ORIENTTEPPICHE', h = 0.47; [...word].forEach((c, i) => { const v = y + (word.length - 1 - i) * h, d = i % 2 ? 0.05 : 0; p.box(blue, x - 0.1, x + 0.1, v, v + h - 0.03, 0.35 + d, 0.85 + d, true); for (const [a, b] of [[[x - 0.105, 0.35 + d], [x - 0.105, 0.85 + d]], [[x + 0.105, 0.85 + d], [x + 0.105, 0.35 + d]]] as Array<[Pt, Pt]>) p.on(a, b, (q, l) => q.text('#e8edf2', c, l / 2, v + 0.09, 0.28, 0, 0.01)); });
  p.box(blue, x - 0.13, x + 0.13, y - 0.55, y - 0.08, 0.2, 2.1, true); for (const [a, b] of [[[x - 0.135, 0.2], [x - 0.135, 2.1]], [[x + 0.135, 2.1], [x + 0.135, 0.2]]] as Array<[Pt, Pt]>) p.on(a, b, (q, l) => q.text('#e8edf2', 'ISSAKIDES', l / 2, y - 0.45, 0.27, 0, 0.01)); for (const v of [y + 1, y + 4]) p.limb(IRON, [x, v, 0], [x, v, 0.4], 0.02, 0.02, 5);
};
/** low storey over the eaves whose wall swings in at both ends */
export const curvedAttic = (x0: number, x1: number, y0: number, y1: number, wins: number[], m: Mat, sash: Mat): Draw => (p) => {
  const n = 6, k = 1.0, at = (i: number): Pt => { const t = i / n; return [k * (1 - Math.sqrt(1 - t * t)), y0 + (y1 - y0) * (1 - t)]; };
  p.wall(m, x0 + k, x1 - k, y0, y1, wins.map((x): Win => ({ x, w: 1.1, lo: y0 + 0.75, hi: y1 - 0.42 })), 0.02, 0.1); for (const x of wins) p.casement({ x, w: 1.1, lo: y0 + 0.75, hi: y1 - 0.42 }, -0.07, sash, 2, 2);
  for (let i = 0; i < n; i++) { const [[a, u], [b, v]] = [at(i), at(i + 1)]; p.quad(m, [x0 + k - a, v, 0.02], [x0 + k, v, 0.02], [x0 + k, u, 0.02], [x0 + k - a, u, 0.02]); p.quad(m, [x1 - k, v, 0.02], [x1 - k + a, v, 0.02], [x1 - k + a, u, 0.02], [x1 - k, u, 0.02]); p.tri(m, [x0 + k - a, u, 0.02], [x0 + k - b, v, 0.02], [x0 + k - a, v, 0.02]); p.tri(m, [x1 - k + a, u, 0.02], [x1 - k + a, v, 0.02], [x1 - k + b, v, 0.02]); }
  p.box(m, x0 + k - 0.25, x1 - k + 0.25, y1 - 0.16, y1, 0, 0.24); p.box('metal#4a4a4a', x0 + k - 0.35, x1 - k + 0.35, y1, y1 + 0.07, -0.3, 0.36, true);
};
/** light plaster scrolls under sills or between small windows: [middle, y, width] */
export const scrolls = (list: Array<[number, number, number]>, m: Mat, h = 0.28): Draw => (p) => { for (const [x, y, w] of list) stamp(p, `fm scrolls ${m}${w}${h}`, x, y, 0, (q) => q.detail(0.08, () => { shield(q, m, 0, 0, 0.01, h * 0.9, h * 0.95); for (const s of [-1, 1]) { tendril(q, m, s < 0 ? -w / 2 : h * 0.5, s < 0 ? -h * 0.5 : w / 2, 0, h * 0.8, 0.012); } })); };

// ---------------------------------------------------------------- 24, Hotel Post
/** gable of the end bays: curved arms round a dark window under a little segment */
export const postGable = (y: number, m: Mat): Draw => (p, { x0: x }) => {
  const side: Pt[] = [[1.75, 0], [1.6, 0.35], [1.15, 0.7], [0.85, 1.2], [0.8, 1.75], [0.72, 2.1]];
  for (let i = 0; i + 1 < side.length; i++) { const [[a, u], [b, v]] = [side[i], side[i + 1]]; p.quad(m, [x - a, y + u, 0.1], [x + a, y + u, 0.1], [x + b, y + v, 0.1], [x - b, y + v, 0.1]); p.quad(m, [x + a, y + u, -0.4], [x - a, y + u, -0.4], [x - b, y + v, -0.4], [x + b, y + v, -0.4]); p.quad(m, [x + a, y + u, 0.1], [x + a, y + u, -0.4], [x + b, y + v, -0.4], [x + b, y + v, 0.1]); p.quad(m, [x - a, y + u, -0.4], [x - a, y + u, 0.1], [x - b, y + v, 0.1], [x - b, y + v, -0.4]); for (const s of [-1, 1]) p.limb(m, [x + s * a, y + u, 0.12], [x + s * b, y + v, 0.12], 0.09, 0.09, 5); }
  p.box('#2f3436', x - 0.42, x + 0.42, y + 0.55, y + 1.6, 0.1, 0.12); p.arc('#2f3436', x, y + 1.6, 0, 0.42, 0.1, 0.12, 0, Math.PI, 9); p.arc(m, x, y + 1.6, 0.42, 0.55, 0.1, 0.22, 0, Math.PI, 10); for (const s of [-1, 1]) { p.box(m, x + s * 0.5 - 0.07, x + s * 0.5 + 0.07, y + 0.5, y + 1.6, 0.1, 0.2); curl(p, m, x + s * 1.2, y + 0.42, 0.26, s, 0.1, 0.24); } p.box(m, x - 0.95, x + 0.95, y + 2.1, y + 2.24, -0.45, 0.32, true); p.arc(m, x, y + 2.2, 0, 0.6, -0.4, 0.26, 0.15, Math.PI - 0.15, 10); p.curve(() => p.ball(m, [x, y + 2.95, 0], [0.14, 0.2, 0.14], 7));
};
/** rough blocks with smooth rims between flat arches of a ground floor: the arches fan out */
export const fans = (list: Array<[number, number, number, number]>, top: number, m: Mat, rough: Mat, n = 5): Draw => (p) => { for (const [x, w, hi, rise] of list) for (let k = 0; k < n; k++) {
  const f = (t: number): number => hi - rise * t * t, t = (k + 0.5) / n * 2 - 1, u = (e: number, g: number): Pt => { const q = t + e / n; return g ? [x + q * w * 0.72, top] : [x + (q * w) / 2, f(q) + 0.02]; };
  const [a, b, c, d] = [u(-0.92, 0), u(0.92, 0), u(0.92, 1), u(-0.92, 1)], z = k === (n - 1) / 2 ? 0.13 : 0.07; p.prism(k === (n - 1) / 2 ? m : k % 2 ? rough : m, [a, b, c, d], 0, z);
} };
/** glass roof over a hotel's door on thin rods, letters standing on its edge */
export const glassPorch = (w: number, y: number, d: number, s: string): Draw => (p, { x0: x }) => {
  const m = 'metal#5e6466'; p.quad('sky#7f9296', [x - w / 2, y + 0.25, 0.02], [x + w / 2, y + 0.25, 0.02], [x + w / 2, y, d], [x - w / 2, y, d]); p.quad('sky#66777b', [x - w / 2, y - 0.03, d], [x + w / 2, y - 0.03, d], [x + w / 2, y + 0.22, 0.02], [x - w / 2, y + 0.22, 0.02]);
  p.box(m, x - w / 2, x + w / 2, y - 0.05, y + 0.1, d - 0.06, d + 0.03, true); for (let k = 0; k <= 6; k++) { const u = x - w / 2 + (w * k) / 6; p.limb(m, [u, y + 0.24, 0.02], [u, y, d], 0.025, 0.025, 4); if (k % 2) p.limb(m, [u, y + 1.1, 0.03], [u, y + 0.08, d * 0.8], 0.014, 0.014, 4); }
  p.text('#5a4a3e', s, x + w * 0.18, y + 0.14, 0.62, d - 0.02, 0.12);
};
/** broad fluted strips with a drop of fruit under their head */
export const dropStrips = (xs: number[], w: number, y0: number, y1: number, m: Mat): Draw => (p) => { for (const x of xs) stamp(p, `fm drop ${w}${y0}${y1}${m}`, x, 0, 0, (q) => {
  q.box(m, -w / 2, w / 2, y0, y1, 0, 0.1); for (let k = 0; k < 4; k++) q.box(m, -w * 0.36 + k * w * 0.24 - 0.04, -w * 0.36 + k * w * 0.24 + 0.04, y0 + 0.3, y1 - 2.6, 0.1, 0.15); q.box(m, -w * 0.6, w * 0.6, y1 - 0.42, y1, 0, 0.2); q.box(m, -w * 0.55, w * 0.55, y0, y0 + 0.2, 0, 0.17); rosette(q, m, 0, y1 - 0.62, 0.1, 0.17); q.detail(0.1, () => { for (let k = 0; k < 7; k++) q.ball(m, [(k % 2 ? 0.05 : -0.05) * (k < 5 ? 1.6 : 1), y1 - 0.95 - k * 0.18, 0.13], [0.13 - k * 0.012, 0.12, 0.08], 5); });
}); };
// ---------------------------------------------------------------- 28
/** river god with reeds over the corner window of the ground floor */
export const riverGod = (m: Mat): Draw => (p, { x0: x, y }) => { mask(p, m, x, y + 0.62, 0.16, 0.85, true); p.prism(m, [[x - 0.4, y - 0.35], [x + 0.4, y - 0.35], [x + 0.52, y + 0.9], [x - 0.52, y + 0.9]], 0, 0.16); p.detail(0.1, () => { for (const s of [-1, 1]) for (let k = 0; k < 4; k++) leaf(p, m, [x + s * 0.12, y + 1.0], [x + s * (0.2 + k * 0.17), y + 1.45 - k * 0.16], 0.17, 0.16, 0.12, 0.05, true); for (let k = 0; k < 5; k++) p.limb(m, [x + (k - 2) * 0.1, y + 0.3, 0.24], [x + (k - 2) * 0.05, y - 0.3, 0.16], 0.07, 0.03, 5); }); };

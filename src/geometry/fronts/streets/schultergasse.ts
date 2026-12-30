import type { FrontMember, FrontPlan, Pieces } from '../plan';
import type { Mat, Part, V3, Win } from '../../heroes/iconicKit';
import type { Pt2 } from '../../../types';
import { rosette } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { chance, curl, ground, sprig } from './laneKit';
import { from, NONE, place } from './lineKit';
import * as bank from './schultergasseBank';
import * as yard from './schultergasseYard';

/** Schultergasse, from the Tuchlauben to the Jordangasse: the perfumer's corner house, the dark red number 3, the Sternhof with its cinema, and the backs of Wipplingerstraße 3 and 5. */
export const pieces: Pieces = { ...yard.pieces, ...bank.pieces };
const shares = (long: number, xs: number[]): number[] => xs.map((x) => x / long);
const GLASS = '#39434a';
/** fills the upper corners of an opening so that they are round */
const shoulders = (p: Part, m: Mat, w: Win, r: number, deep: number): void => { for (const s of [-1, 1]) { const c: Pt2 = [w.x + (s * w.w) / 2, w.hi], a = Array.from({ length: 6 }, (_, i): Pt2 => { const t = (Math.PI / 2) * (i / 5); return [w.x + s * (w.w / 2 - r + Math.sin(t) * r), w.hi - r + Math.cos(t) * r]; }); p.prism(m, [c, ...(s > 0 ? a : a.reverse())], -deep, 0); } };
/** frame round a window: two sides, head and sill */
const framed = (q: Part, m: Mat, w: number, lo: number, hi: number, f: number, d: number, sill = 0.12): void => { for (const s of [-1, 1]) q.box(m, s < 0 ? -w / 2 - f : w / 2, s < 0 ? -w / 2 : w / 2 + f, lo, hi, 0, d, true); q.box(m, -w / 2 - f, w / 2 + f, hi, hi + f, 0, d, true); if (sill) q.box(m, -w / 2 - f - 0.06, w / 2 + f + 0.06, lo - 0.11, lo, 0, sill, true); };
/** flat panel with a thin raised edge */
const field = (q: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, d = 0.03): void => q.detail(0.05, () => { for (const [a, b, c, e] of [[x0, x1, y0, y0 + 0.05], [x0, x1, y1 - 0.05, y1], [x0, x0 + 0.05, y0, y1], [x1 - 0.05, x1, y0, y1]]) q.box(m, a, b, c, e, 0, d); });
/** the sign that hangs across the street: both faces alike */
const both = (p: Part, x: number, z0: number, z1: number, t: number, draw: (q: Part, l: number) => void): void => { for (const e of [1, -1]) p.on(e > 0 ? [x + t, z1] : [x - t, z0], e > 0 ? [x + t, z0] : [x - t, z1], draw); };

// ---------------------------------------------------------------- Tuchlauben 25, Schultergasse 1: pale grey green, a round pier at the corner, three axes with a belly of iron in the middle
const G = '#bfc3b9', T = '#c4c8be', DIM = '#a9aba2', RED = 'marble#8b7570', SEPIA = 'sash#4d3d36', SASH = 'sash#dcddd8', DARK = '#7f7a6e';
const LT = 7.33, LC = 0.75, LS = 13.9, XT = [1.5, 3.5, 5.5], XS = from(1.9, 5, 2.5), EDGE = 21.2;
/** courses of a pier in the mezzanine */
const blocks = (p: Part, a: number, b: number, y0: number, y1: number): void => p.detail(0.05, () => { for (let y = y0; y < y1 - 0.3; y += 0.44) p.box(T, a, b, y + 0.02, y + 0.4, 0, 0.05, true); });
pieces.sgHuber = (p) => {
  const show: Win = { x: 3.35, w: 4.9, lo: 0.05, hi: 3.25 }, mezz = XT.map((x): Win => ({ x, w: 1.5, lo: 5.05, hi: 7.7 })), main = XT.map((x, k): Win => ({ x, w: 1.14, lo: k === 1 ? 8.55 : 9.1, hi: 11.45 })), upper = XT.map((x): Win => ({ x, w: 1.1, lo: 13.35, hi: 15.45 })), attic = XT.map((x): Win => ({ x, w: 1.0, lo: 17.6, hi: 19.3 }));
  p.wall('#c9cdc4', 0, LT, 0, 4.3, [show], 0, 0.5); shoulders(p, '#c9cdc4', show, 0.32, 0.5); p.wall(G, 0, LT, 4.3, 8.2, mezz, 0, 0.3); p.wall(G, 0, LT, 8.2, EDGE, [...main, ...upper, ...attic], 0, 0.26);
  // the shop: a low front of glass set back, its warm room, the name in green letters on a rail, the oval plate
  p.shop('beauty', 0.9, 5.8, 0.05, 3.0, -0.48, { frame: 'sash#8f9290', door: true }); p.box('#63605b', 0.9, 5.8, 2.95, 3.25, -0.5, -0.4); for (const x of [0.93, 2.3, 4.4, 5.77]) p.box('metal#9a9c9b', x - 0.03, x + 0.03, 0.05, 2.95, -0.46, -0.4); p.detail(0.05, () => { for (const x of [1.7, 3.35, 4.9]) p.box('#2a2a2b', x - 0.08, x + 0.08, 2.72, 2.95, -0.4, -0.25); });
  for (const y of [3.72, 3.98]) p.limb('metal#b9bcb8', [0.7, y, 0.05], [6.1, y, 0.05], 0.015, 0.015, 4); p.text('sash#4c8a4d', 'PARFUMERIE', 2.25, 3.62, 0.46, 0.08, 0.07, 5.2); p.text('sash#4c8a4d', 'HUBER', 5.05, 3.62, 0.46, 0.08, 0.07, 5.2);
  p.arc('#2c2b2b', 6.45, 2.1, 0, 0.27, 0, 0.03, 0, Math.PI * 2, 18); p.detail(0.03, () => p.text('sash#a7a49c', 'HUBER', 6.45, 2.05, 0.1, 0.034, 0, 6)); p.box('metal#c9cbc8', 6.2, 6.42, 2.86, 2.96, 0, 0.3); p.detail(0.03, () => { for (const y of [0.9, 1.75, 2.6, 3.45]) p.box(DIM, 6.0, LT, y, y + 0.02, 0, 0.004); }); p.box('#8f908a', 0, 0.9, 0, 0.35, 0, 0.03, true); p.box('#8f908a', 5.8, LT, 0, 0.35, 0, 0.03, true);
  // mezzanine: three high windows with round shoulders, brown frames, thin piers with leaves on their heads
  for (const [k, w] of mezz.entries()) { shoulders(p, G, w, 0.3, 0.3); p.pane(w, -0.24, SEPIA, 1, 0, 0.09, '#5a5e5f'); p.box(SEPIA, w.x - 0.72, w.x + 0.72, 7.2, 7.27, -0.24, -0.17); p.detail(0.04, () => { for (let i = 0; i < 13; i++) p.box('#c7c5be', w.x - 0.68 + i * 0.105, w.x - 0.62 + i * 0.105, 5.15, 7.2, -0.235, -0.225); }); p.detail(0.03, () => { p.text('sash#5b5552', ['Maniküre', 'Kosmetik', 'Pediküre'][k], w.x, 5.98, 0.2, -0.215, 0, 5.2); p.box('#28241f', w.x - 0.28, w.x + 0.42, 6.32, 6.5, -0.224, -0.215); p.text('sash#c9c4ba', 'N°5', w.x + 0.12, 6.35, 0.11, -0.212, 0, 6); p.box('#c9a25c', w.x - 0.06, w.x + 0.03, 5.45, 6.3, -0.224, -0.216); p.box('#cdbb62', w.x + 0.04, w.x + 0.22, 5.2, 5.5, -0.224, -0.216); }); p.box(DIM, w.x - 0.78, w.x + 0.78, 4.96, 5.05, 0, 0.09, true); }
  for (const x of [2.5, 4.5]) { p.box(T, x - 0.16, x + 0.16, 5.05, 7.3, 0, 0.1, true); stamp(p, 'sg leaf head', x, 7.3, 0, (q) => { q.box(T, -0.19, 0.19, 0, 0.05, 0, 0.13, true); q.prism(T, [[-0.15, 0.05], [0.15, 0.05], [0.25, 0.42], [-0.25, 0.42]], 0, 0.12); q.detail(0.05, () => { for (const s of [-1, 0, 1]) { sprig(q, T, s * 0.11, 0.05, Math.PI / 2 - s * 0.35, 0.26, 0.14, 0.12, 0.07); sprig(q, T, s * 0.15, 0.16, Math.PI / 2 - s * 0.5, 0.24, 0.12, 0.13, 0.07); } for (const s of [-1, 1]) curl(q, T, s * 0.2, 0.36, 0.075, s, 0.1, 0.2); }); q.box(T, -0.27, 0.27, 0.42, 0.5, 0, 0.19, true); }); }
  blocks(p, 0.05, 0.62, 4.75, 7.95); blocks(p, 6.4, 7.05, 4.75, 7.95);
  // main storey: shields on fields of reddish marble, the door in a frame of scrolls and marble under a parted gable, the balcony
  for (const w of [main[0], main[2]]) { p.casement(w, -0.2, SASH, 2, 0, '#8d8270'); p.box(RED, w.x - 0.66, w.x + 0.66, 11.72, 12.28, 0, 0.02); stamp(p, 'sg shield', w.x, 12.0, 0.02, (q) => { q.prism(DARK, [[0, -0.33], [0.2, -0.16], [0.22, 0.14], [0.12, 0.27], [-0.12, 0.27], [-0.22, 0.14], [-0.2, -0.16]], 0, 0.08); q.curve(() => q.ball(DARK, [0, 0.02, 0.08], [0.13, 0.17, 0.06], 8)); q.detail(0.05, () => { for (const s of [-1, 1]) { curl(q, DARK, s * 0.23, 0.2, 0.08, s, 0, 0.09); curl(q, DARK, s * 0.2, -0.16, 0.06, -s, 0, 0.08); } sprig(q, DARK, 0, 0.26, Math.PI / 2, 0.16, 0.12, 0.05); }); }); }
  p.casement(main[1], -0.2, SASH, 2, 0, '#5c564c');
  stamp(p, 'sg door', XT[1], 0, 0, (q) => {
    for (const s of [-1, 1]) { q.box(T, s < 0 ? -0.95 : 0.57, s < 0 ? -0.57 : 0.95, 8.55, 11.5, 0, 0.12, true); q.box(DARK, s * 0.82 - 0.07, s * 0.82 + 0.07, 8.9, 11.6, 0.12, 0.17, true); q.box(DARK, s * 0.82 - 0.11, s * 0.82 + 0.11, 11.6, 12.15, 0.12, 0.3, true); q.box(DARK, s * 0.82 - 0.1, s * 0.82 + 0.1, 12.0, 12.5, 0.12, 0.42, true); q.detail(0.05, () => { curl(q, DARK, s * 0.82, 11.62, 0.1, s, 0.14, 0.34); curl(q, DARK, s * 0.82, 12.4, 0.11, -s, 0.14, 0.46); for (let y = 9.0; y < 11.5; y += 0.16) q.box(T, s * 0.82 - 0.05, s * 0.82 + 0.05, y, y + 0.1, 0.17, 0.2); }); }
    q.box(T, -0.95, 0.95, 11.45, 11.62, 0, 0.14, true); q.box(RED, -0.68, 0.68, 11.62, 12.3, 0, 0.06); q.box(T, -1.05, 1.05, 12.5, 12.6, 0, 0.42, true); q.box(T, -1.12, 1.12, 12.6, 12.7, 0, 0.52, true);
    // parted gable: two slopes that end in scrolls, palmette between them
    for (const s of [-1, 1]) { const a: Pt2[] = [[s * 1.12, 12.7], [s * 0.3, 13.0], [s * 0.3, 13.14], [s * 1.12, 12.82]]; q.prism(T, s < 0 ? a : [...a].reverse(), 0, 0.5); curl(q, T, s * 0.24, 13.02, 0.15, -s, 0, 0.5); } q.detail(0.05, () => { for (let k = 0; k < 5; k++) sprig(q, DARK, 0, 12.75, Math.PI * (0.2 + 0.15 * k), 0.24, 0.1, 0.2, 0.06); }); q.box(DARK, -0.6, 0.6, 12.7, 12.78, 0, 0.2, true);
  });
  // balcony: half round slab over a shell, bars that swell
  const X = XT[1], at = (a: number, grow = 0): Pt2 => [X - Math.cos(a) * (1.02 + grow), Math.sin(a) * (0.72 + grow)], ring = (g: number): Pt2[] => Array.from({ length: 17 }, (_, i) => at((Math.PI * i) / 16, g)); p.volume(ring(0.08), 8.38, 8.5, T, T); p.volume(ring(0), 8.24, 8.38, T, T); p.volume(ring(-0.12), 8.12, 8.24, T, T); p.curve(() => { const n = 12; for (let i = 0; i < n; i++) for (const [[r, y], [e, v]] of [[[0.86, 8.14], [0.62, 7.86]], [[0.62, 7.86], [0.32, 7.66]], [[0.32, 7.66], [0.04, 7.6]]] as Array<[Pt2, Pt2]>) { const f = (t: number, k: number, h: number): V3 => [X - Math.cos((Math.PI * k) / n) * t * 0.62, h, Math.sin((Math.PI * k) / n) * t * 0.6]; p.quad(T, f(e, i, v), f(e, i + 1, v), f(r, i + 1, y), f(r, i, y), i % 2 ? 0.9 : 1); } });
  const swell = (v: number): number => 0.17 * Math.sin(Math.PI * Math.min(1, v * 1.15)), I = 'iron#2e2d2c'; for (const [v, r] of [[0.03, 0.018], [0.2, 0.012], [0.82, 0.012], [1, 0.024]]) for (let i = 0; i < 16; i++) { const [a, b] = [ring(swell(v))[i], ring(swell(v))[i + 1]]; p.limb(I, [a[0], 8.5 + v * 0.95, a[1]], [b[0], 8.5 + v * 0.95, b[1]], r, r, 5); }
  p.detail(0.03, () => { for (let k = 0; k <= 26; k++) { const a = (Math.PI * k) / 26; let last: V3 | undefined; for (const v of [0.03, 0.25, 0.5, 0.75, 1]) { const [x, z] = at(a, swell(v)), next: V3 = [x, 8.5 + v * 0.95, z]; if (last) p.limb(I, last, next, 0.009, 0.009, 4); last = next; } if (k % 2) { const [x, z] = at(a, 0.17); p.ball(I, [x, 8.98, z], [0.05, 0.09, 0.05], 5); p.ball(I, [x, 9.2, z], [0.035, 0.035, 0.035], 4); } } });
  // second storey: low rails, panels and medallions between, keystones; over it leaves with a boy in the middle; attic with rails
  for (const w of upper) p.casement(w, -0.2, SASH, 2, 0, '#5f7386'); for (const w of attic) p.casement(w, -0.2, SASH, 2, 0, '#64788a');
  const rail = (x: number, w: number, y: number): void => { for (const h of [0.08, 0.3]) p.limb(I, [x - w / 2, y + h, 0.03], [x + w / 2, y + h, 0.03], 0.011, 0.011, 4); p.detail(0.03, () => { for (const s of [-1, 1]) p.arc(I, x + s * (w / 2 - 0.12), y + 0.19, 0.06, 0.075, 0.02, 0.035, 0, Math.PI * 1.7, 8); }); };
  XT.forEach((x) => { rail(x, 1.1, 13.4); rail(x, 1.0, 17.64); stamp(p, 'sg axis', x, 0, 0, (q) => { framed(q, T, 1.1, 13.35, 15.45, 0.16, 0.06, 0.1); q.box(T, -0.8, 0.8, 15.61, 15.72, 0, 0.12, true); q.prism(T, [[-0.12, 15.42], [0.12, 15.42], [0.17, 15.78], [-0.17, 15.78]], 0, 0.16); framed(q, T, 1.0, 17.6, 19.3, 0.12, 0.04, 0.1); }); });
  for (const w of [main[0], main[2]]) { rail(w.x, 1.14, 9.14); stamp(p, 'sg main', w.x, 0, 0, (q) => { framed(q, T, 1.14, 9.1, 11.45, 0.15, 0.06, 0.12); }); }
  for (const x of [2.5, 4.5]) { field(p, T, x - 0.28, x + 0.28, 13.5, 14.95); p.arc(T, x, 15.35, 0.17, 0.24, 0, 0.05, 0, Math.PI * 2, 16); field(p, T, x - 0.34, x + 0.34, 17.75, 19.2); field(p, T, x === 2.5 ? 2.2 : 4.6, x === 2.5 ? 2.42 : 4.82, 9.2, 11.4); }
  p.detail(0.06, () => { for (let k = 0; k < 44; k++) { const x = 0.75 + (k * 5.6) / 43, up = k % 2 ? 1 : -1; sprig(p, DIM, x, 16.24 + up * 0.03, up * (0.7 + chance(k)) + (chance(k, 2) > 0.5 ? 0 : Math.PI), 0.27, 0.15, 0.02, 0.06); if (k % 4 === 0) curl(p, DIM, x, 16.24, 0.12, up, 0.01, 0.08); } p.ball(DIM, [3.5, 16.42, 0.12], [0.09, 0.11, 0.08], 7); p.ball(DIM, [3.5, 16.18, 0.1], [0.13, 0.18, 0.1], 7); for (const s of [-1, 1]) p.limb(DIM, [3.5 + s * 0.08, 16.3, 0.12], [3.5 + s * 0.38, 16.4, 0.08], 0.05, 0.035, 5); });
  // panelled piers at both ends of each storey
  for (const [a, b] of [[8.75, 12.2], [13.1, 16.4], [17.3, 19.7]]) for (const [l, r] of [[0.05, 0.6], [6.45, 7.05]]) { p.box(T, l, r, a, b, 0, 0.05, true); field(p, T, l + 0.08, r - 0.08, a + 0.12, b - 0.5, 0.075); p.box(T, l - 0.04, r + 0.04, b - 0.14, b, 0, 0.1, true); } for (const x of [0.33, 6.75]) p.detail(0.05, () => rosette(p, DARK, x, 11.95, 0.05, 0.13));
};
// the corner itself: a smooth round pier
const bulge = (p: Part, m: Mat, y0: number, y1: number, d = 0): void => p.run([[-d * 0.4, d], [0.1, 0.07 + d], [0.25, 0.125 + d], [0.5, 0.125 + d], [0.65, 0.07 + d], [LC + d * 0.4, d]], [[0, y0], [0, y1]], m);
pieces.sgPier = (p) => { p.flat(G, 0, LC, 0, EDGE, 0); bulge(p, G, 0, EDGE - 0.7); bulge(p, '#8f908a', 0, 0.35, 0.02); for (const [a, b] of [[0.35, 0.9], [8.75, 8.95], [12.05, 12.2], [13.1, 13.3], [16.25, 16.4], [17.3, 17.45], [19.55, 19.7]]) bulge(p, T, a, b, 0.05); };
// towards the Schultergasse everything is plainer
pieces.sgSide = (p) => {
  ground(LS, 4.3, [{ x: 2.3, w: 2.2, lo: 0.75, hi: 3.05, is: 'shop', kind: 'beauty', m: SEPIA, deep: 0.3, rise: 0.12 }, { x: 5.4, w: 0.95, lo: 1.2, hi: 2.75, arch: true, is: 'window', m: SEPIA, deep: 0.3, sash: [1, 1] }, { x: 7.6, w: 0.95, lo: 1.2, hi: 2.75, arch: true, is: 'window', m: SEPIA, deep: 0.3, sash: [1, 1] }, { x: 10.0, w: 1.4, hi: 2.95, arch: true, is: 'door', m: 'sash#4a4036', leaves: 2, deep: 0.4 }, { x: 12.4, w: 1.2, lo: 0.9, hi: 2.85, arch: true, is: 'window', m: SEPIA, deep: 0.3 }], { wall: '#c5c9c0', foot: 0.4, footM: '#8f908a' })(p, undefined as never);
  const R: Pt2[] = [[5.1, 7.4], [9.1, 11.45], [13.35, 15.45], [17.6, 19.3]], wins = R.flatMap(([lo, hi]) => XS.map((x): Win => ({ x, w: 1.0, lo, hi }))); p.wall(G, 0, LS, 4.3, EDGE, wins, 0, 0.26); wins.forEach((w, k) => { p.casement(w, -0.21, SASH, 2, 0, k > 9 ? '#5f7180' : GLASS); if (chance(k, 8) > 0.6) p.box('#cfcdc4', w.x - 0.42, w.x + 0.42, w.hi - 0.75, w.hi - 0.06, -0.15, -0.13); });
  XS.forEach((x) => stamp(p, 'sg side axis', x, 0, 0, (q) => { for (const [k, [lo, hi]] of R.entries()) framed(q, T, 1.0, lo, hi, k ? 0.14 : 0.1, 0.045, 0.1); q.box(T, -0.72, 0.72, 11.6, 11.75, 0, 0.12, true); q.box(T, -0.68, 0.68, 15.59, 15.7, 0, 0.1, true); }));
  p.detail(0.03, () => { for (let y = 4.75; y < 7.9; y += 0.46) p.box(DIM, 0.6, LS, y, y + 0.02, 0, 0.004); }); blocks(p, 0.05, 0.6, 4.75, 7.95); blocks(p, LS - 0.6, LS - 0.05, 4.75, 7.95); for (const x of XS.slice(1)) for (const [a, b] of [[9.2, 11.6], [13.5, 15.5], [17.75, 19.2]]) field(p, T, x - 1.62, x - 0.88, a, b);
  for (const [a, b] of [[8.75, 12.2], [13.1, 16.4], [17.3, 19.7]]) { p.box(T, 0.05, 0.6, a, b, 0, 0.05, true); p.box(T, 0.0, 0.64, b - 0.14, b, 0, 0.1, true); }
  // cooling machine on the sill of the first window
  p.box('#c9cac5', 1.55, 2.3, 4.62, 5.08, 0.02, 0.36, true); p.detail(0.03, () => { p.arc('#6d6f6e', 1.85, 4.85, 0.05, 0.17, 0.36, 0.365, 0, Math.PI * 2, 12); for (let k = 0; k < 6; k++) p.box('#8f918d', 2.08, 2.26, 4.68 + k * 0.06, 4.7 + k * 0.06, 0.36, 0.364); });
};
const HUBER: FrontPlan = {
  house: 'context-682', photos: ['commons:Schultergasse1.jpg', 'commons:Wien-Innenstadt, die Schultergasse.JPG'], shop: -1, open: true, bare: [6, 7, 8], top: EDGE, wall: G, trim: T, sashes: SASH, lines: [{ edges: [6], at: [0.5] }, { edges: [7], at: [0.5] }, { edges: [8], at: [0.5] }], rows: [NONE],
  members: [
    { is: 'belt', y: [4.3, 4.62], d: 0.2 }, { is: 'belt', y: [8.0, 8.28], d: 0.24 }, { is: 'belt', y: [12.2, 12.62], d: 0.3, teeth: true }, { is: 'belt', y: [12.62, 12.72], d: 0.36 }, { is: 'belt', y: [16.72, 17.08], d: 0.28 }, { is: 'cornice', y: [19.95, EDGE], d: 0.95, under: 'corbels', step: 0.62, roof: 'metal#70777a' },
    place(0, LT, []).put('sgHuber'), place(1, LC, []).put('sgPier'), place(2, LS, []).put('sgSide'),
  ] as FrontMember[],
};

// ---------------------------------------------------------------- number 3: dark red, a wooden shop front with a pent roof, hoods over every window
const WINE = '#835c51', WINE2 = '#7a554a', WOOD = 'sash#2e2521', L3 = 8.77, X3 = [1.55, 4.38, 7.2], TOP3 = 24.1, CLARET = 'sash#6b342c';
pieces.sgWine = (p) => {
  ground(L3, 4.9, [{ x: 2.35, w: 3.5, lo: 0.75, hi: 3.55, is: 'shop', kind: 'antiques', m: WOOD, deep: 0.12 }, { x: 5.0, w: 1.15, hi: 3.55, is: 'shop', kind: 'antiques', m: WOOD, deep: 0.35, enter: true, unit: [0.6, 5.6] }, { x: 7.45, w: 1.4, hi: 3.3, is: 'door', m: 'sash#3f2c26', leaves: 2, fan: 2.5, deep: 0.4 }], { wall: WINE2, foot: 0.4, footM: '#5c5753' })(p, undefined as never);
  // boards round the shop, bars of the window, the pent roof with upright ribs under a ledge
  for (const [a, b] of [[0.3, 0.6], [4.1, 4.42], [5.58, 5.9]]) { p.box(WOOD, a, b, 0, 3.75, 0, 0.14, true); p.box(WOOD, a - 0.05, b + 0.05, 3.35, 3.55, 0, 0.2, true); } p.box(WOOD, 0.6, 4.1, 0, 0.75, -0.12, 0.1, true); field(p, 'sash#43352e', 0.75, 3.95, 0.12, 0.65, 0.13); for (const x of [1.77, 2.93]) p.box(WOOD, x - 0.04, x + 0.04, 0.75, 3.5, -0.12, -0.02); for (const y of [1.65, 2.6]) p.box(WOOD, 0.6, 4.1, y - 0.03, y + 0.03, -0.12, -0.03);
  p.box(WOOD, 0.2, 6.0, 3.62, 3.82, 0, 0.5, true); p.quad('sash#4a3a30', [0.2, 3.82, 0.5], [6.0, 3.82, 0.5], [6.0, 4.75, 0.12], [0.2, 4.75, 0.12]); p.detail(0.04, () => { for (let x = 0.3; x < 5.95; x += 0.17) p.limb('sash#3a2d26', [x, 3.84, 0.5], [x, 4.74, 0.13], 0.02, 0.02, 4); }); for (const x of [0.2, 6.0]) p.tri(WOOD, ...((x > 1 ? [[x, 3.82, 0.5], [x, 3.82, 0], [x, 4.75, 0.12]] : [[x, 3.82, 0], [x, 3.82, 0.5], [x, 4.75, 0.12]]) as [V3, V3, V3])); p.box('metal#55514d', 0.15, 6.05, 4.72, 4.86, 0, 0.62, true);
  for (const x of [0.12, L3 - 0.12]) p.limb('metal#6f6b68', [x, 0.2, 0.1], [x, TOP3 - 0.6, 0.1], 0.055, 0.055, 7);
  // brackets with scrolls beside the hoods of the first storey
  for (const x of X3) stamp(p, 'sg wine', x, 0, 0, (q) => { for (const s of [-1, 1]) { q.box(WINE, s * 0.78 - 0.08, s * 0.78 + 0.08, 8.0, 8.55, 0, 0.26, true); q.detail(0.05, () => { curl(q, WINE, s * 0.78, 8.02, 0.1, s, 0.02, 0.2); curl(q, WINE, s * 0.78, 8.5, 0.11, -s, 0.02, 0.32); }); q.box(WINE, s * 0.8 - 0.09, s * 0.8 + 0.09, 12.0, 12.4, 0, 0.22, true); } });
};
const WINERED: FrontPlan = {
  house: 'context-644', photos: ['commons:Schultergasse, Wien.jpeg', 'commons:Schultergasse1.jpg'], shop: -1, open: true, bare: [5], top: TOP3, wall: WINE, trim: WINE, rough: WINE2, sashes: CLARET, lines: [{ edges: [5], at: shares(L3, X3) }],
  rows: [NONE, { y: [4.9, 9.05], w: 1.12, lo: 5.75, hi: 8.05, frame: 0.16, head: 'segment', frieze: 0.42, rise: 0.4, out: 0.42, sill: true, sash: [2, 2], face: 'joints', course: 0.5, len: 1.1 }, { y: [9.05, 13.05], w: 1.1, lo: 9.75, hi: 11.95, frame: 0.16, head: 'gable', frieze: 0.4, rise: 0.38, out: 0.4, sill: true, apron: 'panel', sash: [2, 2] }, { y: [13.05, 16.75], w: 1.08, lo: 13.75, hi: 15.75, frame: 0.15, head: 'slab', frieze: 0.25, out: 0.3, sill: true, apron: 'panel', sash: [2, 2] }, { y: [16.75, 20.1], w: 1.06, lo: 17.3, hi: 19.2, frame: 0.15, head: 'slab', out: 0.26, sill: true, sash: [2, 2] }, { y: [20.1, TOP3], w: 1.02, lo: 20.6, hi: 22.2, frame: 0.14, head: 'none', sill: true, sash: [2, 1] }],
  members: [{ is: 'belt', y: [4.9, 5.15], d: 0.2 }, { is: 'belt', y: [9.05, 9.35], d: 0.24 }, { is: 'belt', y: [13.05, 13.25], d: 0.16 }, { is: 'belt', y: [16.75, 16.95], d: 0.2 }, { is: 'belt', y: [20.1, 20.32], d: 0.16 }, { is: 'cornice', y: [22.85, TOP3], d: 0.95, under: 'corbels', step: 0.75, roof: 'metal#6f7476' }, place(0, L3, []).put('sgWine')] as FrontMember[],
};
export const fronts: FrontPlan[] = [HUBER, WINERED, ...yard.fronts, ...bank.fronts];

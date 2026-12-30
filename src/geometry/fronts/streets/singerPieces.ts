import type { Pt2 } from '../../../types';
import type { Mat, Part } from '../../heroes/iconicKit';
import { mask } from '../../heroes/ringOrnament';
import { bracket, stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontRow } from '../plan';
import { hanging } from './franziskanerLanes';
import { corner } from './franziskanerPlatz';
import { letters, type Hole } from './herrengassePieces';
import { shellHood } from './johannesAnna';
import { hem, ledge, rails } from './kaerntnerPieces';
import { sitting } from './stephansplatzFigures';
import { even, house, pipe, same, shops, type Side } from './viertelKit';

/** Singerstraße: the two palaces and the old houses round them. */

const IRON: Mat = 'iron#26282b', WHITE: Mat = 'sash#dfddd6', GILT: Mat = 'metal#c39d42';
type Both = [number, number];
/** moulding along points, for hoods and frames that swing */
export const rope = (q: Part, m: Mat, o: Pt2[], z: number, r: number): void => { for (let i = 0; i + 1 < o.length; i++) q.limb(m, [...o[i], z], [...o[i + 1], z], r, r, 5); };
const ring = (x: number, y: number, a: number, b: number, n = 20): Pt2[] => Array.from({ length: n + 1 }, (_, i): Pt2 => { const t = (i * Math.PI * 2) / n; return [x + Math.cos(t) * a, y + Math.sin(t) * b]; });

// ---------------------------------------------------------------- no. 16, Palais Neupauer-Breuner: four giants on tapering piers, on them globes and two groups, a gilt balcony

const PEARL: Mat = '#d2cdc3', PEARL2: Mat = '#cbc5b9', X16m = [1.5, 4.0, 6.45, 8.95, 11.45, 13.9, 16.4], C16 = 8.95, PIERS16 = [-3.95, -1.75, 1.75, 3.95];
/** hood of the first storey: a shell between two broken curves on small consoles */
const hood16 = (q: Part, x: number, y: number): void => stamp(q, 'si hood16', x, y, 0, (p) => {
  const o: Pt2[] = [[-0.98, 0.42], [-0.6, 0.45], [-0.42, 0.78], [0, 1.0], [0.42, 0.78], [0.6, 0.45], [0.98, 0.42]]; p.prism(PEARL2, [[-0.78, 0], [0.78, 0], [0.78, 0.42], [0.4, 0.72], [0, 0.92], [-0.4, 0.72], [-0.78, 0.42]], 0, 0.09); rope(p, PEARL2, o, 0.22, 0.09); for (const s of [-1, 1]) bracket(p, PEARL2, s * 0.72, -0.15, 0.4, 0, 0.24, 0.16);
  p.detail(0.1, () => { p.ball(PEARL2, [0, 0.4, 0.14], [0.2, 0.28, 0.1], 8); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) p.ball(PEARL2, [s * (0.2 + i * 0.1), 0.62 - i * 0.14, 0.12], [0.1, 0.09, 0.06], 6); });
});
function portal16(q: Part, c: number): void {
  const S = PEARL2, top = 6.35;
  hem(q, S, { x: c, w: 2.7, lo: 0, hi: 5.2, rise: 1.35 }, 0, 0.24, 0.14); mask(q, S, c, 5.55, 0.2, 0.55);
  for (const d of PIERS16) {
    const x = c + d, near = Math.abs(d) < 2; q.lathe(S, [[0.6, -0.5], [0.58, 0.35], [0.46, 0.5], [0.42, 0.6]], x, 0.42, 4, Math.PI / 4, Math.PI * 2.25); q.lathe(S, [[0.38, 0.6], [0.52, 3.2], [0.56, 3.3], [0.5, 3.5]], x, 0.42, 4, Math.PI / 4, Math.PI * 2.25);
    sitting(q, 'giant', S, x, 3.25, 0.5, 1.5, 0, d > 0); q.box(S, x - 0.5, x + 0.5, 5.55, 5.85, 0, 1.0, true); q.box(S, x - 0.42, x + 0.42, 5.85, top, 0, 0.92, true);
    // pedestal over the cornice, a globe that children carry on the outer ones, groups on the inner
    q.box(S, x - 0.52, x + 0.52, 7.0, 7.95, 0, 0.95, true); q.box(S, x - 0.6, x + 0.6, 7.9, 8.08, 0, 1.04, true);
    if (near) { sitting(q, d < 0 ? 'hygieia' : 'duke', S, x, 8.05, 0.5, 1.12, 0, d > 0); sitting(q, d < 0 ? 'childTurned' : 'child', S, x + (d < 0 ? 0.32 : -0.3), 9.1, 0.55, 0.85); }
    else { for (const s of [-1, 1]) sitting(q, s < 0 ? 'child' : 'childTurned', S, x + s * 0.2, 8.2, 0.55, 0.55); q.ball(S, [x, 9.15, 0.52], [0.54, 0.48, 0.5], 14); q.box(S, x - 0.5, x + 0.5, 9.0, 9.08, 0.1, 1.0, true); sitting(q, d < 0 ? 'childTurned' : 'child', S, x, 9.72, 0.5, 0.8); }
  }
  // entablature that steps forward over every pier
  const f: Pt2[] = [[c - 4.6, 0]]; for (const d of PIERS16) f.push([c + d - 0.62, 0.28], [c + d - 0.62, 0.98], [c + d + 0.62, 0.98], [c + d + 0.62, 0.28]); f.push([c + 4.6, 0]); q.run(f, [[0, top - 0.05], [0.06, top], [0.06, top + 0.2], [0.2, top + 0.34], [0.3, top + 0.55], [0.3, top + 0.65], [-0.2, top + 0.7]], S);
  q.box(S, c - 1.3, c + 1.3, 6.6, 7.0, 0, 1.25, true);
  // side doors with oval windows over them
  for (const s of [-1, 1]) { const x = c + s * 2.85, o = ring(x, 4.35, 0.52, 0.72); q.prism('glass#2f373b', o.slice(0, 20), 0.01, 0.03); rope(q, S, o, 0.06, 0.09); q.detail(0.05, () => { for (let k = -2; k <= 2; k++) q.limb(IRON, [x + k * 0.18, 4.35 - 0.62 + Math.abs(k) * 0.12, 0.05], [x + k * 0.18, 4.35 + 0.62 - Math.abs(k) * 0.12, 0.05], 0.012, 0.012, 3); }); mask(q, S, x, 5.35, 0.08, 0.3); q.box(S, x - 0.62, x + 0.62, 2.95, 3.12, 0, 0.12); }
  // balcony of black iron with gilt leaves
  const b: Pt2[] = [[c - 1.3, 0.3], [c - 1.3, 1.1], [c - 0.9, 1.35], [c + 0.9, 1.35], [c + 1.3, 1.1], [c + 1.3, 0.3]]; for (let i = 0; i < 5; i++) q.on(b[i], b[i + 1], (p, l) => { for (const y of [7.05, 7.25, 7.85, 8.0]) p.box(IRON, 0, l, y - 0.015, y + 0.015, -0.02, 0.02); const n = Math.max(1, Math.round(l / 0.3)); for (let k = 0; k <= n; k++) p.box(IRON, (k * l) / n - 0.012, (k * l) / n + 0.012, 7.0, 8.0, -0.012, 0.012); p.detail(0.05, () => { for (let k = 0; k < n; k++) { const u = ((k + 0.5) * l) / n; p.arc(k % 2 ? GILT : IRON, u, 7.55, 0.09, 0.13, -0.01, 0.02, k, k + Math.PI * 1.6, 8); if (k % 2 === 0) p.ball(GILT, [u, 7.62, 0.04], [0.05, 0.12, 0.04], 6); } }); });
  // window over the gate and the arms with their gold and black squares
  for (const s of [-1, 1]) { q.pilaster(S, c + s * 0.92, 0.3, 8.0, 10.6, 0, 0.2); q.box(S, c + s * 1.05 - 0.4, c + s * 1.05 + 0.4, 10.6, 11.0, 0, 0.42); sitting(q, s < 0 ? 'child' : 'childTurned', S, c + s * 1.15, 11.05, 0.28, 0.95); const v = Array.from({ length: 9 }, (_, i): Pt2 => { const a = i * 0.7; return [c + s * (0.62 - Math.cos(a) * (0.3 - i * 0.026)), 11.6 + Math.sin(a) * (0.3 - i * 0.026)]; }); rope(q, S, v, 0.3, 0.07); }
  q.prism(S, ring(c, 11.55, 0.52, 0.95).slice(0, 20), 0.02, 0.24); q.box('#d6d2c9', c - 0.2, c + 0.2, 10.95, 12.15, 0.24, 0.26); for (let i = 0; i < 8; i++) for (const s of [0, 1]) q.box((i + s) % 2 ? '#1d1d1c' : GILT, c - 0.16 + s * 0.16, c + s * 0.16, 11.0 + i * 0.14, 11.14 + i * 0.14, 0.26, 0.275); mask(q, S, c, 12.55, 0.2, 0.36); q.detail(0.1, () => { for (const s of [-1, 1]) for (let i = 0; i < 5; i++) q.ball(S, [c + s * (0.4 + (i % 2) * 0.16), 10.9 + i * 0.32, 0.24], [0.14, 0.13, 0.1], 6); });
}
const low16 = (xs: number[]): Hole[] => xs.flatMap((x): Hole[] => [{ x, w: 1.35, lo: 0.75, hi: 2.35, as: 'sash', m: WHITE, ring: 0.08, out: 0.05, bars: true, sill: true }]);
const mezz16 = (q: Part, xs: number[]): void => { for (const x of xs) { const o = { x, w: 1.35, lo: 4.1, hi: 5.45 }; q.pane(o, 0.03, WHITE, 2, 2, 0.06); q.surround(PEARL2, o, 0, 0.14, 0.07, 0.14); q.detail(0.1, () => { q.ball(PEARL2, [x, 5.72, 0.08], [0.2, 0.16, 0.08], 7); for (const s of [-1, 1]) q.ball(PEARL2, [x + s * 0.32, 5.66, 0.06], [0.16, 0.08, 0.05], 6); }); } };
const wing16 = (edge: number, L: number, rise?: Side['rise']): Side => { const x = even(1.6, L - 1.6, 3); return { edges: [edge], L, x, rise, holes: low16(x), draw: (q: Part): void => { mezz16(q, x); for (const v of x) { hood16(q, v, 10.75); shellHood(q, PEARL2, v, 15.75, 0.85); } } }; };
export const S16 = house({
  key: 'si16', house: 'w185196000', photos: ['commons:Palais Neupauer-Breuner (2).jpg', 'commons:Breuner Neupauer-Singerstr 16.JPG', 'commons:Palais Neupauer-Breuner (3).jpg', 'commons:Palais Neupauer Portal.JPG'],
  top: 21.35, foot: 6.95, wall: PEARL, trim: PEARL2, rough: PEARL, sashes: WHITE, ground: { course: 0.55, len: 1.5, deep: 0.035, from: 0.7, to: 6.3, foot: [0.65, 0.09, '#bab3a5'] },
  sides: [
    wing16(0, 8.62), { edges: [1], L: 0.81, x: [] },
    { edges: [2], names: [[16.1, 'WOKA LAMPS VIENNA', 'home']], L: 17.9, x: X16m, holes: [{ x: C16, w: 2.7, lo: -1, hi: 5.2, arch: true, as: 'way', deep: 9, m: '#bdb5a6', ring: 0 }, ...same<Hole>([C16 - 2.85, C16 + 2.85], { w: 1.05, lo: -1, hi: 2.9, as: 'door', m: 'sash#5a3524', ring: 0.08 }), ...low16([X16m[0], X16m[6]])], draw: (q) => { mezz16(q, [X16m[0], X16m[6]]); portal16(q, C16); for (const v of X16m) { if (v !== C16) hood16(q, v, 10.75); shellHood(q, PEARL2, v, 15.75, 0.85); } } },
    { edges: [3], L: 0.7, x: [] }, wing16(4, 8.9),
  ],
  rows: [
    { y: [6.95, 12.2], w: 1.35, lo: 8.05, hi: 10.55, frame: 0.16, sill: true, sash: [2, 4] }, { y: [12.2, 16.9], w: 1.3, lo: 13.1, hi: 15.6, frame: 0.14, sill: true, sash: [2, 4] }, { y: [16.9, 21.35], w: 1.2, lo: 17.6, hi: 19.4, frame: 0.12, sill: true, sash: [2, 3] },
  ],
  members: [{ is: 'cornice', y: [6.35, 7.0], d: 0.3, under: 'none' }, { is: 'belt', y: [7.6, 7.75], d: 0.08 }, { is: 'cornice', y: [20.0, 21.37], d: 0.85, under: 'corbels', step: 1.25 }],
});

// ---------------------------------------------------------------- no. 17-19, Palais Rottal: white pilasters over two storeys, arched windows under rich hoods, two gates with figures, an attic with statues

const SANDR: Mat = '#c2b9a8', SANDR2: Mat = '#b5ab98', CHALKR: Mat = '#cfcbc2', XR = even(1.9, 67.7, 22), G17 = [4, 10], RICH = [3, 4, 5, 9, 10, 11], ARCHED = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const richR = (q: Part, x: number, y: number): void => stamp(q, 'si rich17', x, y, 0, (p) => { const o: Pt2[] = [[-1.08, 0.75], [-0.62, 0.78], [-0.5, 1.05], [0, 1.4], [0.5, 1.05], [0.62, 0.78], [1.08, 0.75]]; p.prism(SANDR2, [[-0.95, -0.3], [-0.72, 0.1], [0, 0.42], [0.72, 0.1], [0.95, -0.3], [0.95, 0.75], [0.5, 0.95], [0, 1.3], [-0.5, 0.95], [-0.95, 0.75]], 0, 0.1); rope(p, SANDR2, o, 0.28, 0.12); p.detail(0.1, () => { p.ball(SANDR2, [0, 0.75, 0.18], [0.24, 0.3, 0.13], 8); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) p.ball(SANDR2, [s * (0.3 + (i % 3) * 0.2), 0.75 - (i % 3) * 0.2 - Math.floor(i / 3) * 0.16, 0.14], [0.14, 0.11, 0.07], 6); }); });
function gateR(q: Part, c: number, name: string): void {
  hem(q, SANDR2, { x: c, w: 2.1, lo: 0, hi: 3.9, rise: 1.05 }, 0, 0.28, 0.16); for (const s of [-1, 1]) { const x = c + s * 1.62; for (let k = 0; k < 8; k++) q.box(SANDR2, x - 0.42, x + 0.42, -0.4 + k * 0.6, 0.12 + k * 0.6, 0, k % 2 ? 0.34 : 0.42); q.box(SANDR2, x - 0.5, x + 0.5, 4.45, 4.85, 0, 0.5, true); const o = Array.from({ length: 9 }, (_, i): Pt2 => { const t = i / 8; return [c + s * (2.05 - t * 1.45), 5.35 + Math.sin(t * Math.PI * 0.5) * 0.75]; }); q.prism(SANDR2, s < 0 ? [[c - 2.05, 5.3], [c - 0.6, 5.3], ...[...o].reverse()] : [[c + 0.6, 5.3], [c + 2.05, 5.3], ...o], 0, 0.35); rope(q, SANDR2, o, 0.42, 0.13); sitting(q, s < 0 ? 'vessel' : 'column', CHALKR, c + s * 1.2, 5.75, 0.45, 0.95); }
  mask(q, SANDR2, c, 4.25, 0.2, 0.5); q.run([[c - 2.2, 0], [c - 2.2, 0.55], [c + 2.2, 0.55], [c + 2.2, 0]], [[0, 4.85], [0.06, 4.9], [0.06, 5.1], [0.25, 5.25], [0.25, 5.35], [-0.5, 5.4]], SANDR2); if (name) { q.box('#8b8f94', c - 5.2, c - 4.2, 2.3, 3.3, 0.05, 0.11); letters(q, '#e4e2dc', name, c - 4.7, 2.65, 0.15, 0.112, 0.9, 0.004); }
}
export const lattice = (q: Part, xs: number[], w: number, lo: number, hi: number): void => q.detail(0.035, () => { for (const x of xs) { const n = Math.round(w / 0.26); for (let k = 0; k <= n; k++) for (const s of [-1, 1]) { const m = Math.round((hi - lo) / 0.4); for (let j = 0; j < m; j++) { const u = x - w / 2 + (k * w) / n, d = ((j % 2 ? 1 : -1) * s * w) / n / 2; if (u + d > x + w / 2 + 0.01 || u - d > x + w / 2 + 0.01 || u + d < x - w / 2 - 0.01 || u - d < x - w / 2 - 0.01) continue; q.limb(IRON, [u - d, lo + (j * (hi - lo)) / m, 0.03], [u + d, lo + ((j + 1) * (hi - lo)) / m, 0.03], 0.011, 0.011, 3); } } } });
const lowR = (xs: number[]): Hole[] => same<Hole>(xs, { w: 1.2, lo: 1.35, hi: 3.45, as: 'sash', m: WHITE, ring: 0.14, sill: true });
export const S17 = house({
  key: 'si17', house: 'r1927412', photos: ['commons:Palais Rottal.jpg', 'commons:Palais Rottal -Singerstr 17.JPG', 'commons:Palais Rottal 1.jpg', 'commons:Palais Rottal 2.jpg'],
  top: 19.1, drop: [1.3, 5.2], foot: 5.25, wall: SANDR, trim: SANDR2, rough: SANDR, sashes: WHITE, ground: { course: 0.6, len: 60, deep: 0.07, from: 0.95, to: 4.7, foot: [0.9, 0.12, '#aaa190'] },
  sides: [
    { edges: [1, 0], L: 63.5, x: even(1.9, 61.6, 19), rise: [[0,19.03,1.79,20.06],[61.15,20.68,63.57,19.02]], holes: lowR(even(1.9, 61.6, 19).filter((_, i) => i !== 9)).concat({ x: even(1.9, 61.6, 19)[9], w: 2.0, lo: -1, hi: 3.6, arch: true, as: 'door', m: 'sash#4a3628', light: 'wood', ring: 0.24 }), draw: (q) => lattice(q, even(1.9, 61.6, 19).filter((_, i) => i !== 9), 1.2, 1.35, 3.45), rows: { 1: { frame: 0.16 } } },
    {
      edges: [15, 14, 13], names: [[7.1, 'artmark', 'art']], L: 69.6, x: XR, holes: [...lowR(XR.filter((_, i) => !G17.includes(i))), ...same<Hole>(G17.map((i) => XR[i]), { w: 2.1, lo: -1, hi: 3.9, arch: true, as: 'way', deep: 9, m: '#b3aa99', ring: 0 })],
      rows: { 1: { bays: Object.fromEntries(ARCHED.map((i) => [i, { arch: true, w: 1.3, lo: 6.55, hi: 9.35, head: RICH.includes(i) ? 'none' as const : 'slab' as const, frieze: 0.3, frame: 0.2 }])) } },
      draw: (q) => {
        lattice(q, XR.filter((_, i) => !G17.includes(i)), 1.2, 1.35, 3.45); gateR(q, XR[4], 'Volksanwaltschaft'); gateR(q, XR[10], ''); for (const i of RICH) richR(q, XR[i], 9.52);
        // pilasters from the first storey to the main cornice, white strips beside them
        for (let i = 2; i < 12; i++) { const x = (XR[i] + XR[i + 1]) / 2, big = i <= 5 || (i >= 8 && i <= 11); if (big) { q.box(CHALKR, x - 0.44, x + 0.44, 5.4, 6.3, 0, 0.24); q.pilaster(CHALKR, x, 0.66, 6.3, 14.35, 0, 0.18); q.detail(0.1, () => { for (let k = 0; k < 6; k++) q.ball(CHALKR, [x + ((k % 3) - 1) * 0.24, 13.7 + Math.floor(k / 3) * 0.3, 0.2], [0.15, 0.17, 0.1], 6); }); } else q.box(CHALKR, x - 0.4, x + 0.4, 5.5, 14.3, 0, 0.05); q.box(CHALKR, x - 0.4, x + 0.4, 15.6, 18.6, 0, 0.09); }
        q.box(CHALKR, XR[1] + 1.05, XR[1] + 1.85, 5.5, 14.3, 0, 0.05); for (const i of ARCHED) q.detail(0.1, () => { for (let k = -2; k <= 2; k++) q.ball(SANDR2, [XR[i] + k * 0.24, 10.95 - Math.abs(k) * 0.05, 0.06], [0.14, 0.1, 0.05], 6); });
        // attic, statues and arms on it
        const [a, b] = [XR[1] + 1.4, XR[12] + 1.4]; q.box(CHALKR, a, b, 19.0, 20.5, -0.6, 0.1, true); q.box(SANDR2, a - 0.1, b + 0.1, 20.45, 20.62, -0.7, 0.24, true); for (const [i, k] of [2.5, 4, 5.5, 8.5, 10, 11.5].entries()) { const x = XR[0] + k * 3.133; q.box(SANDR2, x - 0.42, x + 0.42, 20.6, 21.05, -0.55, 0.2, true); if (k % 1 === 0) { q.ball(CHALKR, [x, 21.75, -0.15], [0.62, 0.7, 0.3], 10); for (const s of [-1, 1]) sitting(q, s < 0 ? 'child' : 'childTurned', CHALKR, x + s * 0.7, 21.2, -0.15, 0.9); } else sitting(q, i % 2 ? 'hygieia' : 'duke', CHALKR, x, 21.05, -0.15, 1.05, 0, i > 2); }
        for (const x of [XR[2] + 1.75, XR[12] + 1.6]) pipe(q, x, 18.6, 'metal#5a4a42');
      },
    },
  ],
  rows: [
    { y: [5.25, 10.6], w: 1.25, lo: 6.55, hi: 9.05, frame: 0.18, sill: true, head: 'slab', frieze: 0.36, out: 0.34, face: 'joints', course: 0.55, len: 60, sash: [2, 4] }, { y: [10.6, 14.9], w: 1.2, lo: 11.6, hi: 13.3, frame: 0.16, sill: true, apron: 'panel', face: 'joints', course: 0.55, len: 60, sash: [2, 3] }, { y: [14.9, 19.1], w: 1.15, lo: 15.95, hi: 17.6, frame: 0.12, sill: true, face: 'joints', course: 0.55, len: 60, sash: [2, 3] },
  ],
  members: [{ is: 'cornice', y: [4.7, 5.35], d: 0.32, under: 'none' }, { is: 'cornice', y: [14.3, 15.5], d: 0.62, under: 'corbels', step: 0.78 }, { is: 'cornice', y: [18.4, 19.12], d: 0.45, under: 'none' }, { is: 'flag', line: 1, at: [6.4, 6.52], y: 4.6, z: 0.1, flag: { m: ['#a83034', '#dedad2', '#a83034'], pole: 1.6, rise: 45, w: 0.9, h: 1.2 } }],
});

// ---------------------------------------------------------------- no. 18: ochre, three axes, swung hoods, black boards between the windows of the mezzanine

const OCHRE18: Mat = '#c5b48e', OCHRE18B: Mat = '#bca982', X18 = [1.6, 4.35, 7.1];
export const S18 = house({
  key: 'si18', house: 'w185196002', photos: ['commons:Singerstraße 18-IMG 2969.JPG', 'commons:Singerstr18.jpg'],
  top: 21.35, foot: 4.0, wall: OCHRE18, trim: OCHRE18B, base: '#cfc4a2', sashes: WHITE, ground: { foot: [0.7, 0.06, '#a59c88'] },
  sides: [{
    edges: [0], L: 8.66, x: X18, holes: [{ x: 6.75, w: 2.25, lo: -1, hi: 3.35, arch: true, as: 'door', m: 'sash#3a251e', light: 'wood', ring: 0.24, out: 0.08 }], bays: shops([1.35, 3.6], { w: 1.35, hi: 2.35, lo: 0.6, kind: 'home', n: 1, m: 'metal#3b3a36' }),
    draw: (q, L) => {
      for (const x of [0.4, 2.48, 4.6]) for (let k = 0; k < 4; k++) q.box('#cbbf9b', x - 0.3, x + 0.3, 0.75 + k * 0.44, 1.13 + k * 0.44, 0, 0.06); q.box('#26241f', 1.6, 3.75, 2.75, 3.25, 0, 0.06); letters(q, '#c9b98a', 'Old Areni', 2.68, 3.0, 0.24, 0.062, 1.8, 0.004); for (const x of [2.97, 5.72]) { q.box('#232220', x - 0.38, x + 0.38, 4.75, 6.45, 0, 0.05); q.detail(0.06, () => { for (let k = 0; k < 6; k++) q.box('#b9ad8d', x - 0.26, x + 0.26 - ((k * 5) % 3) * 0.06, 5.0 + k * 0.23, 5.03 + k * 0.23, 0.05, 0.054); }); }
      for (const x of X18) { shellHood(q, OCHRE18B, x, 10.95, 1); } for (const x of [0.35, L - 0.35]) { q.box(OCHRE18, x - 0.32, x + 0.32, 7.8, 16.9, 0, 0.1); q.detail(0.1, () => { for (let k = 0; k < 6; k++) q.ball(OCHRE18B, [x + ((k % 3) - 1) * 0.18, 16.3 + Math.floor(k / 3) * 0.3, 0.12], [0.13, 0.16, 0.08], 6); }); } for (const x of [2.97, 5.72]) mask(q, OCHRE18B, x, 16.4, 0.05, 0.36);
    },
  }],
  rows: [
    { y: [4.0, 7.3], w: 1.35, lo: 4.95, hi: 6.35, frame: 0.12, sill: true, sash: [2, 2] }, { y: [7.3, 12.2], w: 1.25, lo: 8.35, hi: 10.75, frame: 0.14, sill: true, sash: [2, 3] }, { y: [12.2, 17.3], w: 1.22, lo: 13.0, hi: 15.2, frame: 0.12, sill: true, sash: [2, 3] }, { y: [17.3, 21.35], w: 1.15, lo: 18.35, hi: 19.7, frame: 0.1, sash: [2, 2] },
  ],
  members: [{ is: 'cornice', y: [3.75, 4.15], d: 0.3, under: 'none' }, { is: 'cornice', y: [6.95, 7.75], d: 0.34, under: 'none' }, { is: 'cornice', y: [17.2, 17.95], d: 0.4, under: 'none' }, { is: 'cornice', y: [20.6, 21.37], d: 0.45, under: 'none' }],
});

// ---------------------------------------------------------------- no. 20: cream over a yellow ground floor, the Virgin in a frame of shells over the gate

const CREAM20: Mat = '#cdc9ba', YEL20: Mat = '#cdc39c', X20 = [1.45, 3.9, 6.75, 9.7, 12.75];
export const S20 = house({
  key: 'si20', house: 'r2468784', photos: ['commons:Singerstr20.jpg', 'commons:Singerstraße 20-IMG 2974.JPG', 'commons:Singerstraße 20 Eingang.jpg'],
  top: 19.55, foot: 5.0, wall: CREAM20, trim: '#d2cec1', base: YEL20, sashes: WHITE,
  sides: [{
    edges: [0], names: [[4, 'Hamama', 'restaurant']], L: 14.4, x: X20, holes: [{ x: 12.0, w: 2.2, lo: -1, hi: 3.3, arch: true, as: 'door', m: 'sash#2f3a33', light: 'wood', ring: 0.36, out: 0.1 }], bays: [{ x: 1.9, w: 1.9, hi: 2.9, arch: true, kind: 'restaurant', n: 1, doors: [0], m: 'sash#4a2f25' }, { x: 6.2, w: 1.9, hi: 2.9, lo: 0.4, arch: true, kind: 'restaurant', n: 1, m: 'sash#4a2f25' }],
    draw: (q, L) => {
      const S: Mat = '#aaa79d', c = 12.0; for (const x of [1.9, 6.2]) hem(q, '#9a968c', { x, w: 1.9, lo: 0, hi: 2.9, rise: 0.95 }, 0, 0.18, 0.07);
      q.box(S, c - 0.62, c + 0.62, 3.75, 5.5, 0, 0.14); q.arc(S, c, 5.5, 0, 0.62, 0, 0.14, 0, Math.PI, 12); q.box('#8b887e', c - 0.36, c + 0.36, 4.0, 5.15, 0.14, 0.15); sitting(q, 'madonna', '#c9c5ba', c + 0.03, 4.02, 0.2, 0.52); q.detail(0.12, () => { for (const s of [-1, 1]) for (let i = 0; i < 6; i++) q.ball(S, [c + s * (0.68 + (i % 2) * 0.2), 3.7 + i * 0.32, 0.12], [0.18, 0.18, 0.1], 7); }); mask(q, S, c, 6.15, 0.1, 0.42);
      q.arc('#dfdcd2', 8.35, 3.75, 0, 0.42, 0, 0.04, 0, Math.PI * 2, 18); q.arc('#a8353a', 8.35, 3.75, 0.27, 0.42, 0.04, 0.045, 0, Math.PI * 2, 18); hanging(q, 3.9, 4.0, 1.25, 1.0, '#c3a94c', '#5a3a24', [], false, 0.25);
      corner(q, '#d1cdc0', 0, 1, 5.1, 18.4, 0.62, 0.5, 0.05); corner(q, '#d1cdc0', L, -1, 5.1, 18.4, 0.62, 0.5, 0.05); pipe(q, 5.35, 18.8, '#cfc9b6');
    },
  }],
  rows: [
    { y: [5.0, 9.4], w: 1.3, lo: 6.1, hi: 8.3, frame: 0.12, sill: true, head: 'slab', frieze: 0.16, out: 0.24, sash: [2, 3] }, { y: [9.4, 13.1], w: 1.25, lo: 10.2, hi: 12.1, frame: 0.12, sill: true, head: 'slab', frieze: 0.14, out: 0.22, sash: [2, 3] }, { y: [13.1, 16.2], w: 1.22, lo: 13.7, hi: 15.3, frame: 0.1, sill: true, head: 'slab', frieze: 0.1, out: 0.16, sash: [2, 3] }, { y: [16.2, 19.55], w: 1.18, lo: 16.65, hi: 17.95, frame: 0.1, sash: [2, 2] },
  ],
  members: [{ is: 'belt', y: [4.9, 5.05], d: 0.04 }, { is: 'belt', y: [16.0, 16.18], d: 0.07 }, { is: 'cornice', y: [18.75, 19.57], d: 0.45, under: 'none' }],
});

// ---------------------------------------------------------------- no. 11, Fähnrichshof: a bay on two flat arches with scratched garlands, a gate of old stone

const LIME: Mat = '#d0ccc2', CREAMQ: Mat = '#cdc4ab', X11a = [1.55, 4.1, 6.75], X11b = [2.5, 5.0, 7.4, 9.7];
export const S11 = house({
  key: 'si11', house: 'w169186438', photos: ['commons:Singerstraße 11-IMG 2914.JPG', 'commons:Faehnrichshof1.jpg'],
  top: 19.9, foot: 4.9, wall: LIME, trim: '#c5bca4', sashes: WHITE, ground: { foot: [0.95, 0.03, '#a5a6a3'] },
  sides: [
    {
      edges: [6], L: 8.62, x: X11a, rise: [[6.88,20,8.13,22.36],[5.26,22.36,6.54,20.02],[3.98,20.03,5.26,22.36],[1.9,22.36,3.56,20.04],[0.27,20.07,1.9,22.36]], holes: [{ x: 1.25, w: 1.05, lo: -1, hi: 2.35, as: 'door', m: 'sash#cfccc4', ring: 0.06 }, { x: 4.0, w: 1.5, lo: -1, hi: 2.3, arch: true, as: 'door', m: 'sash#4a2f25', ring: 0.12 }, { x: 6.75, w: 0.8, lo: 1.0, hi: 3.1, arch: true, as: 'sash', m: WHITE, ring: 0.12 }], rows: { 1: { bays: { 0: null, 1: null } }, 2: { bays: { 0: null, 1: null } } },
      draw: (q) => {
        for (const x of [1.45, 4.1]) { const o = { x, w: 0.95, lo: 3.0, hi: 4.2 }; q.pane(o, 0.03, WHITE, 2, 2, 0.06); q.surround('#c5bca4', o, 0, 0.1, 0.05, 0.1); }
        // the bay
        const f: Pt2[] = [[0.35, 0], [0.35, 0.75], [5.35, 0.75], [5.35, 0]]; for (const [a, b] of [[0.35, 2.85], [2.85, 5.35]] as Pt2[]) { const c = (a + b) / 2, h = (b - a) / 2 - 0.18; for (let i = 0; i < 10; i++) { const [s, t] = [-1 + i / 5, -0.8 + i / 5]; q.prism(LIME, [[c + s * h, 4.75 + (1 - s * s) * 0.42], [c + t * h, 4.75 + (1 - t * t) * 0.42], [c + t * h, 5.45], [c + s * h, 5.45]], 0, 0.75); } } for (const x of [0.5, 2.85, 5.2]) bracket(q, '#c5bca4', x, 4.2, 5.3, 0, 0.72, 0.32);
        for (let i = 0; i < 3; i++) q.on(f[i], f[i + 1], (p, l) => { p.flat(LIME, 0, l, 5.4, 12.6, 0); if (i !== 1) return; for (const x of [1.2, 3.75]) for (const [lo, hi] of [[6.25, 8.2], [9.95, 11.85]]) { const o = { x, w: 1.3, lo, hi }; p.pane(o, 0.03, WHITE, 2, 3, 0.06); p.surround('#c5bca4', o, 0, 0.12, 0.06, 0.14); p.detail(0.08, () => { for (const v of [lo - 0.5, hi + 0.38]) for (let k = -3; k <= 3; k++) p.ball('#bdb399', [x + k * 0.2, v - (3 - Math.abs(k)) * 0.05, 0.01], [0.12, 0.08, 0.02], 5); }); } for (const x of [0.2, l - 0.2]) for (let k = 0; k < 13; k++) p.box(CREAMQ, x - 0.18, x + 0.18, 5.6 + k * 0.54, 6.05 + k * 0.54, 0, 0.04); });
        q.run(f, [[0, 12.35], [0.12, 12.45], [0.24, 12.62], [0.24, 12.72]], '#c5bca4'); q.run(f, [[0.24, 12.72], [-0.75, 13.15]], 'metal#5f5650'); corner(q, CREAMQ, 8.62, -1, 5.1, 18.6, 0.5, 0.52, 0.05);
      },
    },
    {
      edges: [5], L: 10.9, x: X11b, rise: [[7.08,19.9,9.25,22.36],[5.35,22.36,6.8,19.9],[3.94,19.94,5.35,22.36],[2.37,22.37,3.67,19.94],[1.08,19.96,2.37,22.35],[0,21.47,0.8,19.97]], holes: [{ x: 1.35, w: 1.7, lo: -1, hi: 3.0, arch: true, as: 'way', deep: 9, m: '#b7b2a5', ring: 0 }], bays: shops([5.2, 8.6], { w: 1.7, hi: 2.75, lo: 0.7, kind: 'restaurant', n: 1, m: 'metal#6a4a3c' }),
      draw: (q) => {
        const S: Mat = '#aba18d', c = 1.35; hem(q, S, { x: c, w: 1.7, lo: 0, hi: 3.0, rise: 0.85 }, 0, 0.32, 0.12); for (const s of [-1, 1]) q.box(S, c + s * 1.02 - 0.17, c + s * 1.02 + 0.17, -0.5, 2.15, 0, 0.12); const o = Array.from({ length: 11 }, (_, i): Pt2 => { const t = -1 + i / 5; return [c + t * 1.45, 3.75 + (Math.abs(t) < 0.55 ? 0.45 * Math.cos((t / 0.55) * (Math.PI / 2)) : 0)]; }); q.prism(S, [[c - 1.45, 3.3], [c + 1.45, 3.3], ...[...o].reverse()], 0, 0.1); rope(q, S, o, 0.18, 0.12);
        q.box('#8f2a26', 6.6, 9.9, 3.6, 4.3, 0, 0.14); letters(q, '#d9b75a', 'CHENG CHINESE CUISINE', 8.25, 3.95, 0.36, 0.145, 2.6, 0.02, false); hanging(q, 5.9, 4.1, 0.95, 1.15, '#8f2a26', '#d9b75a', ['CHENG', 'CHINESE', 'CUISINE']); for (const x of [3.75, 6.2, 8.55]) for (const [a, b] of [[5.4, 8.6], [9.6, 12.7]] as Pt2[]) q.box('#cfcfcb', x - 0.36, x + 0.36, a, b, 0, 0.03);
      },
    },
  ],
  rows: [
    { y: [4.9, 9.1], w: 1.25, lo: 5.9, hi: 8.0, frame: 0.12, sill: true, head: 'slab', frieze: 0.16, out: 0.26, sash: [2, 3] }, { y: [9.1, 13.0], w: 1.2, lo: 9.85, hi: 11.75, frame: 0.12, sill: true, head: 'none', sash: [2, 3] }, { y: [13.0, 16.5], w: 1.18, lo: 13.7, hi: 15.3, frame: 0.1, sill: true, sash: [2, 3] }, { y: [16.5, 19.9], w: 1.12, lo: 16.95, hi: 18.2, frame: 0.1, sash: [2, 2] },
  ],
  members: [{ is: 'belt', line: 1, y: [4.75, 4.95], d: 0.06 }, { is: 'belt', line: 1, y: [12.95, 13.2], d: 0.1 }, { is: 'cornice', y: [19.05, 19.92], d: 0.45, under: 'none' }],
});

// ---------------------------------------------------------------- no. 15 and Grünangergasse 12, chemist's to the golden orb: white, arches below

const SNOW15: Mat = '#cfcfcb', X15 = even(1.7, 18.1, 7), X15g = even(1.7, 27.5, 10);
export const S15 = house({
  key: 'si15', house: 'r2468786', photos: ['commons:Grünangergasse 12-IMG 2983.JPG', 'commons:Gruenangergasse12.jpg', 'commons:Grünangergasse 12-IMG 2984.JPG'],
  top: 16.6, foot: 4.7, wall: SNOW15, trim: '#d4d4d0', base: '#cbc9c2', sashes: WHITE, ground: { foot: [0.5, 0.05, '#a9a7a0'] },
  sides: [
    { edges: [4], L: 19.8, x: X15, bays: shops([X15[0], X15[1], X15[2], X15[4], X15[5], X15[6]], { w: 1.45, hi: 3.1, lo: 0.7, arch: true, kind: 'pharmacy', n: 1, m: 'metal#33373a' }), holes: [{ x: X15[3], w: 1.6, lo: -1, hi: 3.2, arch: true, as: 'door', m: 'sash#3a3a36', light: 'glass', ring: 0.16 }], draw: (q, L) => { letters(q, '#a5372f', 'APOTHEKE', L - 3.2, 3.75, 0.52, 0.05, 4.0, 0.08, false); hanging(q, L - 0.6, 4.2, 1.3, 0.5, '#2a2c2e', '#dcdad2', ['APOTHEKE'], false, 0.2); } },
    { edges: [3], L: 0.8, x: [] },
    {
      edges: [2], L: 28.3, x: X15g, bays: shops([X15g[1], X15g[2], X15g[3]], { w: 1.4, hi: 3.0, lo: 0.7, arch: true, kind: 'pharmacy', n: 1, m: 'metal#33373a' }), holes: [{ x: X15g[0], w: 1.45, lo: -1, hi: 3.05, arch: true, as: 'door', m: 'sash#2b2e2e', light: 'glass', ring: 0.14 }, { x: X15g[5], w: 2.1, lo: -1, hi: 3.3, as: 'door', m: 'sash#4d3a2c', light: 'glass', ring: 0.2 }, ...same<Hole>([X15g[4], X15g[6], X15g[7], X15g[8], X15g[9]], { w: 1.15, lo: 1.05, hi: 2.95, as: 'sash', m: WHITE, ring: 0.12, bars: true })],
      draw: (q) => { letters(q, '#a5372f', 'APOTHEKE', 4.6, 3.75, 0.52, 0.05, 4.0, 0.08, false); const S: Mat = '#bcb6a6', c = X15g[5]; ledge(q, S, c - 1.9, c + 1.9, 0, [[0, 4.3], [0.22, 4.42], [0.34, 4.62], [0, 4.7]]); q.box(S, c - 1.35, c + 1.35, 3.55, 4.3, 0, 0.1); for (const s of [-1, 1]) { q.arc(S, c + s * 0.6, 3.92, 0, 0.24, 0.1, 0.18, 0, Math.PI * 2, 14); bracket(q, S, c + s * 1.55, 3.5, 4.35, 0, 0.26, 0.24); } },
    },
  ],
  rows: [
    { y: [4.7, 9.0], w: 1.3, lo: 5.6, hi: 7.85, frame: 0.16, sill: true, head: 'slab', frieze: 0.2, out: 0.3, sash: [2, 3] }, { y: [9.0, 12.8], w: 1.25, lo: 9.75, hi: 11.4, frame: 0.16, sill: true, head: 'slab', frieze: 0.16, out: 0.28, sash: [2, 3] }, { y: [12.8, 16.6], w: 1.2, lo: 13.35, hi: 14.75, frame: 0.12, sash: [2, 2] },
  ],
  members: [{ is: 'cornice', y: [4.65, 4.9], d: 0.14, under: 'none' }, { is: 'belt', y: [8.7, 8.95], d: 0.12 }, { is: 'cornice', y: [15.6, 16.62], d: 0.5, under: 'none' }],
});

// ---------------------------------------------------------------- no. 26, the low wing behind the monastery: grey white, dark windows, small shops

const MILKY: Mat = '#ccccca', FERN: Mat = 'sash#5b625d', X26 = even(1.8, 46.2, 14);
export const S26 = house({
  key: 'si26', house: 'w117743039', photos: ['commons:Singerstrasse.jpg'],
  top: 16.95, foot: 4.4, wall: MILKY, trim: '#a9a9a7', sashes: FERN, ground: { foot: [0.6, 0.04, '#b3a78f'] },
  sides: [{
    edges: [1], names: [[29.7, 'Milenas Gallery', 'art']], L: 48.0, x: X26, bays: [{ x: 2.9, w: 4.8, hi: 3.0, lo: 0.7, kind: 'home', n: 3, doors: [1], m: 'sash#7a2126', z: 0.02 }, { x: 11.3, w: 1.9, hi: 2.75, lo: 0.6, kind: 'antiques', n: 1, m: 'metal#4d4a42' }, { x: 15.0, w: 1.5, hi: 2.75, kind: 'antiques', n: 1, doors: [0], m: 'metal#4d4a42' }, { x: 27.5, w: 1.6, hi: 2.7, lo: 0.7, kind: 'art', n: 1, m: 'metal#4d4a42' }],
    holes: [{ x: 7.3, w: 1.3, lo: -1, hi: 3.3, as: 'door', m: 'sash#4f5450', ring: 0.2 }, { x: 20.6, w: 1.7, lo: -1, hi: 3.0, arch: true, as: 'door', m: 'sash#39443f', light: 'wood', ring: 0.2 }, ...same<Hole>([24.0, 31.0, 34.4, 37.8, 41.2, 44.6], { w: 1.0, lo: 1.1, hi: 2.75, as: 'sash', m: FERN, ring: 0.12, bars: true })],
    draw: (q) => { const m: Mat = 'sash#7a2126'; q.box(m, 0.3, 5.5, 3.0, 4.25, 0, 0.2, true); q.box('#d6cda6', 0.6, 5.2, 3.15, 4.0, 0.2, 0.215); letters(q, '#3a3228', 'Happy Living', 2.9, 3.6, 0.5, 0.216, 3.4, 0.008); ledge(q, m, 0.3, 5.5, 0.2, [[0, 4.15], [0.12, 4.22], [0.22, 4.36], [0, 4.42]]); hanging(q, 10.2, 3.75, 1.1, 0.6, '#2f4a3b', '#d2c48f', ['ANTIQUITÄTEN']); },
  }],
  rows: [
    { y: [4.4, 9.0], w: 1.12, lo: 5.4, hi: 7.4, frame: 0.12, sill: true, sash: [2, 4] }, { y: [9.0, 12.4], w: 1.1, lo: 9.55, hi: 11.4, frame: 0.12, sill: true, sash: [2, 4] }, { y: [12.4, 16.95], w: 1.08, lo: 13.1, hi: 14.8, frame: 0.12, sill: true, sash: [2, 4] },
  ],
  members: [{ is: 'belt', y: [12.1, 12.42], d: 0.03 }, { is: 'cornice', y: [16.2, 16.97], d: 0.4, under: 'none' }],
});

// ---------------------------------------------------------------- no. 28, Zu den drei Hacken: grey bands, green and white awnings

const DOVE: Mat = '#cbc9c1', X28 = [[1.75], [1.2, 3.9], [1.3, 3.75, 6.6, 9.4]], LEAF: Mat = 'sash#27463a', AWN = { m: '#ddd9cc', stripe: '#2f5a47', d: 1.3, drop: 0.5, valance: 0.22 };
export const S28 = house({
  key: 'si28', house: 'context-272', photos: ['commons:Singerstraße 28-IMG 2981.JPG', 'commons:Singerstr.28 463.JPG', 'commons:3 Hacken aussen.jpg'],
  top: 17.5, foot: 4.05, wall: DOVE, trim: '#d0cec7', sashes: WHITE,
  sides: [
    { edges: [11], L: 3.4, x: X28[0], bays: [{ x: 1.75, w: 2.0, hi: 2.75, lo: 0.7, kind: 'restaurant', n: 2, m: LEAF }] }, { edges: [12], L: 1.0, x: [] },
    { edges: [13], L: 5.4, x: X28[1], bays: [{ x: 2.7, w: 4.3, hi: 2.75, lo: 0.7, kind: 'restaurant', n: 4, doors: [1], m: LEAF }], draw: (q, L) => { q.box('#c5c3bb', 0, L, 4.4, 4.6, 0, 0.85, true); rails(q, IRON, 0.05, L - 0.05, 4.6, 0.9, 0.8, 0.2, 0.05); } }, { edges: [14], L: 1.0, x: [] },
    {
      edges: [15], L: 11.0, x: X28[2], bays: [{ x: 3.2, w: 2.6, hi: 2.75, lo: 0.7, kind: 'restaurant', n: 2, doors: [1], m: LEAF }, { x: 8.7, w: 3.6, hi: 2.75, lo: 0.7, kind: 'restaurant', n: 3, m: LEAF }], holes: [{ x: 5.7, w: 1.1, lo: -1, hi: 2.75, as: 'door', m: LEAF, ring: 0.1 }],
      draw: (q) => { const c = 5.17; q.box('#1f4436', c - 0.62, c + 0.62, 5.0, 6.4, 0.02, 0.07); letters(q, '#e2ded0', 'RESTAURANT', c, 6.18, 0.17, 0.072, 1.1, 0.004, false); letters(q, '#e2ded0', 'ZU DEN 3 HACKEN', c, 5.2, 0.16, 0.072, 1.1, 0.004, false); for (const a of [Math.PI / 2, Math.PI * 0.18, Math.PI * 0.82]) { const [u, v] = [Math.cos(a), Math.sin(a)]; q.limb('#b98b52', [c - u * 0.26, 5.7 - v * 0.3, 0.08], [c + u * 0.24, 5.7 + v * 0.3, 0.08], 0.022, 0.022, 4); q.ball('#c3cdd2', [c + u * 0.24, 5.7 + v * 0.3, 0.085], [0.13, 0.08, 0.02], 6); } q.box('#241d1a', 6.9, 10.6, 3.35, 3.85, 0, 0.08); letters(q, '#c9b27a', 'Gastwirtschaft zu den 3 Hacken', 8.75, 3.6, 0.27, 0.082, 3.5, 0.004); pipe(q, 8.0, 16.9, 'metal#8d9290'); },
    },
  ],
  rows: [
    { y: [4.05, 7.8], w: 1.15, lo: 4.95, hi: 6.75, frame: 0.1, face: 'bands', course: 0.42, deep: 0.025, sash: [2, 3] }, { y: [7.8, 11.0], w: 1.1, lo: 8.5, hi: 10.1, frame: 0.12, face: 'bands', course: 0.42, deep: 0.025, sash: [2, 3] }, { y: [11.0, 14.0], w: 1.08, lo: 11.6, hi: 13.15, frame: 0.12, face: 'bands', course: 0.42, deep: 0.025, sash: [2, 3] }, { y: [14.0, 17.5], w: 1.05, lo: 14.5, hi: 15.75, frame: 0.1, face: 'bands', course: 0.42, deep: 0.025, sash: [2, 2] },
  ],
  members: [{ is: 'belt', y: [7.6, 7.82], d: 0.08 }, { is: 'cornice', y: [16.7, 17.52], d: 0.45, under: 'none' }, { is: 'awning', line: 2, over: [-0.6, 1.6], y: 3.3, awning: AWN }, { is: 'awning', line: 4, over: [0.2, 1.2], y: 3.3, awning: AWN }, { is: 'awning', line: 4, over: [2.05, 3.5], y: 3.3, awning: AWN }],
});

const bands30 = ([a, b]: Both, lo: number): FrontRow => ({ y: [a, b], w: 1.3, lo, hi: lo + 1.65, frame: 0.1, sill: true, sash: [2, 1] });
// ---------------------------------------------------------------- no. 30: rose plaster of about 1950, a hollow corner with a Madonna under a bronze canopy

const ROSE30: Mat = '#cdc0b4', X30 = even(1.7, 16.9, 6);
const slice30 = (edge: number, L: number, mid: boolean): Side => ({ edges: [edge], L, x: [L / 2], rows: mid ? {} : { 1: { w: 1.0 } }, bays: [{ x: L / 2, w: L - 0.7, hi: 2.9, lo: mid ? 0 : 0.6, kind: 'fashion' as const, n: 2, doors: mid ? [0] : [], m: 'metal#5f5140' as Mat }], draw: (q: Part): void => { for (const x of [0.17, L - 0.17]) q.box('#a89f92', x - 0.17, x + 0.17, -0.5, 3.6, 0, 0.12); q.box('#c3b7aa', -0.05, L + 0.05, 3.75, 4.05, 0, 0.75, true); rails(q, IRON, 0, L, 4.05, 0.9, 0.7, 0.2, 0.05); if (mid) { const c = L / 2 + 0.95, B: Mat = '#4c4a42'; q.box(B, c - 0.32, c + 0.32, 6.6, 6.8, 0, 0.5, true); q.ball(B, [c, 6.45, 0.25], [0.3, 0.3, 0.24], 8); sitting(q, 'madonna', B, c, 6.8, 0.26, 0.78); q.lathe(B, [[0.42, 8.7], [0.36, 8.85], [0.18, 9.1], [0.06, 9.4], [0, 9.6]], c, 0.2, 8); for (const s of [-1, 1]) q.limb(B, [c + s * 0.34, 6.8, 0.42], [c + s * 0.34, 8.7, 0.42], 0.03, 0.03, 5); } } });
export const S30 = house({
  key: 'si30', house: 'context-257', photos: ['commons:Miethaus 20157 in A-1010 Wien.jpg'],
  top: 26.0, foot: 4.05, wall: ROSE30, trim: '#c6b9ac', base: '#b8aea2', sashes: WHITE,
  sides: [
    slice30(9, 3.2, false), slice30(10, 3.5, true), slice30(11, 3.7, false), { edges: [12], L: 2.8, x: [1.4], bays: [{ x: 1.4, w: 2.1, hi: 2.9, lo: 0.6, kind: 'fashion', n: 2, m: 'metal#5f5140' }] },
    { edges: [13], names: [[13.5, 'mARTastic', 'art']], L: 18.6, x: X30, bays: [{ x: 4.2, w: 6.4, hi: 2.9, lo: 0.6, kind: 'fashion', n: 4, m: 'metal#5f5140' }, { x: 14.0, w: 6.0, hi: 2.9, lo: 0.6, kind: 'gift', n: 4, doors: [1], m: 'metal#5f5140' }], holes: [{ x: 9.3, w: 1.4, lo: -1, hi: 2.9, as: 'door', m: 'sash#4d4238', ring: 0.1 }] },
  ],
  rows: [bands30([4.05, 7.4], 4.95), bands30([7.4, 10.7], 8.2), bands30([10.7, 13.7], 11.4), bands30([13.7, 16.7], 14.4), bands30([16.7, 19.7], 17.4), bands30([19.7, 26.0], 20.4)],
  members: [{ is: 'cornice', y: [25.1, 26.02], d: 0.7, under: 'blocks', step: 0.6 }],
});

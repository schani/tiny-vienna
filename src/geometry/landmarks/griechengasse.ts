import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { Part, type Mat, type V3, type Win } from '../heroes/iconicKit';
import { plainRows, roof, roofAt, spiral } from '../heroes/palaceKit';
import { clearStamps } from './palais-ephrussi/kit';
import { band, bay, corner, DUSK, FIR, flying, ivy, kerb, lantern, PAINT, plate, scrollLine, slabs, type Bay } from './griechengasse/parts';
import { COURTS, FACES, RINGS } from './griechengasse/plan';
import { cutWall, done, hull, mids, parapets } from './sonder/kit';

/**
 * Upper Griechengasse with its two flying arches: No. 9 (Griechenbeisl, with the old tower house), No. 7 on the other side of the lane, Nos. 6 and 8 at its foot.
 * Plans and roofs: city survey, building model and orthophoto of 2025 (data.wien.gv.at). Fronts: photographs on Wikimedia Commons ("Wien 01 Griechengasse b/c",
 * "Griechengasse Durchgang", "Wien Griecheng", "Wien-Innenstadt, die Griechengasse", "Griechengasse Wien 2009"); authors in
 * reference/landmarks/griechengasse/meta.json. The arches stand between Nos. 7 and 9. The lane rises by two metres towards the south; y = 0.2 is the surveyed mean.
 * No photograph: courts, the side of No. 9 towards the Greek church, upper floors of No. 6.
 */
const FOOT = -2.4;
const CREAM = '#d9c295';
const YELLOW = '#d8c078';
const SALMON = '#cf9374';
const RASP = '#a8695a';
type Draw = (p: Part, l: number) => void;

/** wall with its windows; `m` may change with the height, `ya` and `yb` are the paving at both ends */
function wall(p: Part, l: number, top: number, m: Mat | ((y: number) => Mat), bays: Bay[], more: Win[] = [], bands: number[] = []): void {
  const wins = bays.map((b) => bay(p, b)).filter((_, i) => bays[i].kind !== 'none');
  cutWall(p, m, 0, l, FOOT, top, [...wins, ...more], 0.26, 0, bands);
}
/** white windows in painted frames at the places xs */
const rows = (xs: number[], levels: Array<[number, number]>, w = 1.0, m: Mat = PAINT): Bay[] => levels.flatMap(([lo, hi]) => xs.map((x): Bay => ({ x, w, lo, hi, m })));
/** panelled door in a stone frame */
function doorway(p: Part, x: number, w: number, lo: number, hi: number, stone: Mat = '#b9ad95', leaf: Mat = '#2b2724'): Win {
  for (const s of [-1, 1]) p.box(stone, x + s * (w / 2 + 0.13) - 0.13, x + s * (w / 2 + 0.13) + 0.13, lo - 0.5, hi + 0.26, 0, 0.07);
  p.box(stone, x - w / 2, x + w / 2, hi, hi + 0.26, 0, 0.07); p.box('#8f887b', x - w / 2 - 0.2, x + w / 2 + 0.2, lo - 1.2, lo, -0.4, 0.14);
  p.box(leaf, x - w / 2, x + w / 2, lo, hi, -0.3, -0.22);
  for (const s of [-1, 1]) for (const [a, b] of [[0.06, 0.36], [0.42, 0.93]]) p.box(leaf === FIR ? '#2f5a4b' : '#3a3531', x + s * w * 0.25 - w * 0.17, x + s * w * 0.25 + w * 0.17, lo + (hi - lo) * a, lo + (hi - lo) * b, -0.22, -0.19);
  p.ball('#b09a5c', [x + 0.07, lo + 1.05, -0.17], 0.035, 6);
  return { x, w, lo, hi };
}

/** No. 7, from the square round the bend into the lane */
const seven: Draw[] = [
  (p, l) => {
    const xs = mids(0.4, l - 0.3, 5);
    const d = doorway(p, xs[2], 1.4, 1.05, 3.7);
    wall(p, l, 18.0, CREAM, [...rows(xs, [[5.9, 7.7], [9.3, 11.0], [12.6, 14.2], [15.7, 17.0]]), ...[0, 1, 3, 4].map((i): Bay => ({ x: xs[i], w: 1.7, lo: 1.85, hi: 3.7, kind: 'green' }))], [d]);
    p.box(PAINT, 0, l, 4.75, 5.05, 0, 0.06); p.run([[0, 0], [l, 0]], [[0, 17.6], [0.12, 17.65], [0.2, 17.85], [0.45, 18.0], [0.5, 18.15], [0, 18.3]], PAINT);
    p.box('#8b857b', 0, l, FOOT, 1.55, 0, 0.05);
  },
  (p, l) => { wall(p, l, 15.7, CREAM, rows([l / 2], [[5.9, 7.7], [9.3, 11.0]])); },
  (p, l) => { wall(p, l, 15.7, CREAM, []); },
  (p, l) => {
    const d = doorway(p, 5.35, 1.15, 1.2, 3.55);
    wall(p, l, 15.7, CREAM, [...rows([1.5, 5.3], [[5.9, 7.75], [9.3, 11.0], [12.4, 13.7]]), { x: 1.5, w: 1.6, lo: 1.95, hi: 3.45, kind: 'green' }], [d]);
    plate(p, 3.7, 4.05, 1.35, 0.8, [['FUSSGEHER ACHTUNG', 0.09], ['AUF DAS FUHRWERK', 0.09], ['SCHRITTFAHREN', 0.075]], 4); p.box('#b8372d', 3.35, 3.75, 4.62, 4.9, 0, 0.03); p.box('#f0f0ec', 3.38, 3.72, 4.65, 4.87, 0.03, 0.035);
    ivy(p, 0, 3.4, (t) => 7.6 - 2.2 * t + Math.sin(t * 9) * 0.6, () => 12.0, 0.03, 260); ivy(p, 3.4, l, (t) => 8.8 + 1.2 * Math.sin(t * 3) + t, (t) => 12.2 - t, 0.03, 190); ivy(p, 0.2, 0.9, () => 2.4, () => 6.5, 0.03, 120);
  },
  (p, l) => { wall(p, l, 15.7, CREAM, []); kerb(p, l * 0.6, 1.15, 31); ivy(p, 0, l, (t) => 9 + t * 1.5, () => 11.8, 0.03, 160); },
  (p, l) => { wall(p, l, 15.7, CREAM, rows([l * 0.62], [[6.2, 7.9], [9.6, 11.3]], 0.95)); kerb(p, l * 0.7, 1.0, 32); plate(p, 0.75, 6.0, 0.62, 0.5, [['STADT', 0.07], ['GRIECHEN', 0.085], ['GASSE', 0.07]]); },
  (p, l) => { wall(p, l, 15.7, CREAM, rows([l * 0.6], [[12.4, 13.7]], 0.95)); lantern(p, l * 0.4, 4.35); },
  (p, l) => {
    wall(p, l, 15.7, (y) => (y > 5 ? YELLOW : CREAM), rows([1.8, 4.9, 8.2], [[6.0, 7.75], [9.4, 11.1], [12.4, 13.7]], 0.95), [], [5]);
    for (let i = 0; i < 6; i++) kerb(p, 0.8 + i * 1.65, 0.85 - (i * 0.11), 40 + i);
    p.detail(0.06, () => { const o: Pt2[] = [[4.0, 2.3], [5.2, 2.1], [6.8, 1.95], [8.8, 1.9]]; scrollLine(p, '#a8433f', o, 0.03, 0.004); });
  },
  (p, l) => {
    const d = doorway(p, 7.2, 1.1, -0.25, 2.1, '#a39a86', FIR);
    wall(p, l, 15.7, YELLOW, [...rows([1.6, 4.3], [[5.9, 7.5], [9.4, 11.0], [12.4, 13.7]], 0.9), ...rows([7.3], [[5.9, 7.6], [9.4, 11.0], [12.4, 13.7]], 1.05), { x: 7.2, w: 1.1, lo: 2.36, hi: 3.4, kind: 'iron' }, { x: 4.4, w: 0.55, lo: 2.1, hi: 3.1, kind: 'iron', m: '#cdb06a' }], [d]);
    // open green leaves of the door
    for (const s of [-1, 1]) p.on([7.2 + s * 0.62, 0.05], [7.2 + s * 1.15, 0.45], (q, k) => q.box(FIR, 0, k, -0.25, 2.1, -0.03, 0.03, true));
    lantern(p, 0.7, 3.7); for (let i = 0; i < 4; i++) kerb(p, 0.7 + i * 1.5, -0.15 - i * 0.08, 50 + i);
    band(p, 0, l, 4.45, 0.26, PAINT);
  },
  (p, l) => {
    wall(p, l, 15.7, (y) => (y < 1.0 ? '#dccb86' : YELLOW), [...rows([1.35], [[5.8, 7.7], [9.4, 11.1], [12.5, 13.8]], 1.15), { x: 1.35, w: 1.1, lo: 0.2, hi: 2.45, kind: 'iron' }], [], [1.0]);
    band(p, 0, 3.55, 4.45, 0.26, PAINT); plate(p, 3.05, 1.75, 1.35, 0.8, [['FUSSGEHER ACHTUNG', 0.09], ['AUF DAS FUHRWERK', 0.09], ['SCHRITTFAHREN', 0.075]], 4);
    p.box(PAINT, 3.0, 3.2, 2.7, 5.6, 0, 0.06); p.box('#4a4844', 2.2, 2.9, -0.75, -0.3, 0, 0.02);
    p.limb('#b9b4a8', [l - 0.4, 0.1, 0.1], [l - 0.4, 15.6, 0.1], 0.06, 0.06, 7);
  },
];
/** painted window of the red house: grey frame, panels above and below, curved cap */
function dressed(p: Part, x: number, lo: number, hi: number, w = 1.0, cap = true): Bay {
  p.box(PAINT, x - w / 2 - 0.36, x + w / 2 + 0.36, lo - 1.25, lo - 0.12, 0, 0.04); p.box('#b07563', x - w / 2 + 0.05, x + w / 2 - 0.05, lo - 1.05, lo - 0.35, 0.04, 0.045);
  if (cap) { const o = Array.from({ length: 13 }, (_, i): Pt2 => { const u = -1 + i / 6; return [x + u * (w / 2 + 0.45), hi + 0.35 + 0.28 * (1 - u * u)]; }); for (let i = 0; i < 12; i++) { const [a, b] = [o[i], o[i + 1]]; p.quad(PAINT, [a[0], a[1], 0.28], [b[0], b[1], 0.28], [b[0], b[1] + 0.16, 0.32], [a[0], a[1] + 0.16, 0.32]); p.quad(PAINT, [a[0], a[1] + 0.16, 0.32], [b[0], b[1] + 0.16, 0.32], [b[0], b[1] + 0.2, 0], [a[0], a[1] + 0.2, 0]); p.quad(PAINT, [a[0], a[1], 0], [b[0], b[1], 0], [b[0], b[1], 0.28], [a[0], a[1], 0.28], 0.8); p.quad(PAINT, [a[0], hi + 0.2, 0.05], [b[0], hi + 0.2, 0.05], [b[0], b[1], 0.05], [a[0], a[1], 0.05]); } }
  return { x, w, lo, hi, b: 0.24 };
}
/** No. 9: the inn, the red house, the tower with the oriel */
const nine: Draw[] = [
  (p, l) => {
    wall(p, l, 14.5, CREAM, [...[1.9, 4.9].flatMap((x): Bay[] => [{ x, w: 1.35, lo: 0.35, hi: 2.35, kind: 'green', m: DUSK, b: 0.32 }]), ...rows([1.9, 4.9], [[4.1, 5.8], [7.9, 9.5], [11.4, 12.8]], 1.0)]);
    band(p, 0, l, 3.1); band(p, 0, l, 6.9); corner(p, 0, 1, -0.6, 14.3); corner(p, l, -1, -0.6, 3.0); slabs(p, 0.6, l - 0.6, -0.75, -0.35, 0.55); p.box(FIR, 3.1, 3.7, -0.6, 0.15, 0.1, 0.14);
    // sign of the inn
    p.limb('#2a2a2a', [2.9, 3.75, 0], [2.9, 3.75, 1.2], 0.02, 0.02, 5); p.on([2.9, 1.15], [2.9, 0.25], (q, k) => { q.prism('#eceae2', [[0.02, 3.25], [k * 0.5, 3.0], [k - 0.02, 3.25], [k - 0.1, 3.62], [0.1, 3.62]], -0.02, 0.02); q.text('#7e2622', 'GRIECHEN', k / 2, 3.42, 0.09, 0.02, 0.004); q.text('#7e2622', 'BEISL', k / 2, 3.28, 0.09, 0.02, 0.004); });
    p.limb('#4b4a46', [0.75, -0.6, 0.09], [0.75, 14.4, 0.09], 0.055, 0.055, 7);
  },
  (p, l) => {
    const edge = 10.6;
    const gate: Win = { x: 18.0, w: 1.7, lo: 0.7, hi: 3.9 };
    const d = doorway(p, 4.7, 0.95, -0.05, 2.15, '#a59a85');
    const green = (x: number, lo: number, hi: number, w = 0.85): Bay => ({ x, w, lo, hi, kind: 'green', m: DUSK, b: 0.24 });
    const wins = [green(2.3, 0.75, 2.5, 0.8), green(7.3, 0.75, 2.45, 0.7), green(8.7, 0.8, 2.5, 0.7), green(12.6, 0.95, 2.95, 1.05), green(15.2, 1.05, 2.8, 0.95), ...rows([3.2, 6.6, 9.0], [[4.4, 6.0], [8.0, 9.5], [11.4, 12.7]], 0.9), dressed(p, 12.0, 5.35, 7.3), dressed(p, 14.6, 5.4, 7.35), dressed(p, 17.2, 5.45, 7.4), ...rows([12.0, 14.6, 17.2], [[9.5, 11.0], [12.4, 13.6]], 0.95)].map((b) => bay(p, b));
    const paint = (y: number): Mat => (y > 3.95 ? RASP : SALMON);
    cutWall(p, CREAM, 0, edge, FOOT, 14.5, [...wins, d], 0.22); cutWall(p, paint, edge, l, FOOT, 14.5, [...wins, gate], 0.22, 0, [3.95]);
    band(p, 0, edge, 3.35); band(p, 0, edge, 7.1); p.box(DUSK, edge, 16.6, 3.92, 4.1, 0, 0.05);
    corner(p, edge, 1, 0.3, 14.3); p.limb('#54504c', [edge - 0.25, 3.0, 0.1], [edge - 0.25, 14.4, 0.1], 0.06, 0.06, 7); p.limb('#54504c', [edge - 0.25, 3.0, 0.1], [edge - 0.05, 2.6, 0.05], 0.06, 0.06, 7);
    // rough plaster of the upper floors
    // medieval gate with worn stone round it
    const [gx, r, sp] = [gate.x, 0.85, 3.05];
    for (let k = 0; k < 9; k++) p.arc(k % 2 ? '#b3a68c' : '#a59880', gx, sp, r - 0.02, r + 0.3 + (k % 3) * 0.05, -0.2, 0.1, (k * Math.PI) / 9 + 0.01, ((k + 1) * Math.PI) / 9 - 0.01, 3);
    for (const s of [-1, 1]) for (let y = 0.3, i = 0; y < sp; y += 0.52, i++) p.box(i % 2 ? '#b3a68c' : '#a39780', gx + s * (r + 0.16) - 0.18, gx + s * (r + 0.16) + 0.18, y, Math.min(sp, y + 0.5), -0.2, 0.1);
    cutWall(p, SALMON, gx - r - 0.01, gx + r + 0.01, sp, gate.hi + 0.02, [{ x: gx, w: 1.68, lo: 0, hi: sp + 0.84, arch: true }], 0, 0.01);
    p.box('#2a2420', gx - r, gx + r, 0.5, gate.hi, -0.75, -0.7); p.box('#4a3a2c', gx - r, gx - 0.05, 0.85, 3.2, -0.7, -0.62); p.box('#8f887b', gx - 1.2, gx + 1.2, FOOT, 0.85, -0.7, 0.1);
    slabs(p, 0.3, 4.0, -0.3, -0.1, 0.8); slabs(p, 5.4, edge, 0.0, 0.35, 0.65); slabs(p, 11.2, 16.6, 0.4, 0.75, 0.35);
    for (let i = 0; i < 10; i++) { const x = [0.5, 1.4, 3.3, 5.6, 6.5, 8.0, 9.8, 11.0, 16.75, 19.3][i]; kerb(p, x, -0.3 + x * 0.062, 60 + i); }
    lantern(p, 5.6, 2.85, 0.5); p.box('#b8372d', 16.35, 16.65, 3.2, 3.45, 0, 0.03); p.box('#f0f0ec', 16.37, 16.63, 3.22, 3.43, 0.03, 0.035);
  },
  (p, l) => {
    // tower house towards the lane: menu case, bulging bay window
    const c = l / 2;
    wall(p, l, 13.6, (y) => (y < 1.45 ? DUSK : SALMON), [{ x: c, w: 1.1, lo: 2.0, hi: 2.95, kind: 'green', m: FIR, b: 0.05 }, { x: c, w: 0.95, lo: 9.4, hi: 11.0, b: 0.24 }], [], [1.45]);
    p.box(PAINT, c - 0.85, c + 0.85, 8.2, 9.2, 0, 0.03); p.box('#b98370', c - 0.45, c + 0.45, 8.35, 9.05, 0.03, 0.035);
    const o = Array.from({ length: 11 }, (_, i): Pt2 => { const t = Math.PI * (1 - i / 10); return [c + Math.cos(t) * 1.12, 0.4 * Math.sin(t) ** 0.7]; });
    p.run(o, [[0, 4.1], [0, 7.6]], SALMON); p.run(o, [[0, 3.95], [0.07, 3.98], [0.07, 4.2], [0, 4.25]], PAINT); p.run(o, [[0, 7.5], [0.12, 7.6], [0.12, 7.75], [0, 7.85]], PAINT);
    for (let i = 1; i + 1 < o.length; i++) p.tri(PAINT, [o[0][0], 3.95, 0], [o[i + 1][0], 3.95, o[i + 1][1]], [o[i][0], 3.95, o[i][1]], 0.7);
    for (let i = 1; i + 1 < o.length; i++) p.tri(PAINT, [o[0][0], 7.85, 0], [o[i][0], 7.85, o[i][1]], [o[i + 1][0], 7.85, o[i + 1][1]]);
    p.box(PAINT, c - 0.72, c + 0.72, 4.35, 7.35, 0.3, 0.425); p.pane({ x: c, w: 0.95, lo: 5.55, hi: 7.1 }, 0.43, '#d9d5c8', 2, 3, 0.06); p.box('#c4876d', c - 0.45, c + 0.45, 4.55, 5.2, 0.425, 0.44); p.box(PAINT, c - 0.68, c + 0.68, 5.4, 5.5, 0.4, 0.55);
    p.box('#efece2', c + 0.35, c + 0.9, 3.15, 3.85, 0.05, 0.08); p.text('#4a4642', 'HAUS MIT', c + 0.62, 3.66, 0.05, 0.08, 0.002); p.text('#4a4642', 'GOTISCHEM', c + 0.62, 3.56, 0.05, 0.08, 0.002); p.text('#4a4642', 'WOHNTURM', c + 0.62, 3.46, 0.05, 0.08, 0.002);
    // flags red and white
    for (let i = 0; i < 4; i++) { const x = c - 0.1 + i * 0.28; p.limb('#3a3836', [x, 3.95, 0.1], [x + 0.12, 4.25, 1.0], 0.012, 0.012, 4); for (let k = 0; k < 3; k++) { const [a, b] = [k / 3, (k + 1) / 3]; const f = (t: number, d: number): V3 => [x + 0.12 * t, 3.95 + 0.3 * t - d * (0.55 - 0.2 * t), 0.15 + 0.85 * t]; const m = k === 1 ? '#efece6' : '#c0342e'; p.quad(m, f(a, 0), f(b, 0), f(b, 1), f(a, 1)); p.quad(m, f(b, 0), f(a, 0), f(a, 1), f(b, 1)); } }
    corner(p, l, -1, 1.5, 13.5, '#8a8681', 0.55, 0.35); p.box('#b8683f', c - 0.8, c + 0.4, 0.85, 1.35, 0.15, 0.6); ivy(p, c - 0.75, c + 0.35, () => 1.3, () => 2.0, 0.3, 90, true); kerb(p, l - 0.2, 0.95, 77);
  },
  (p, l) => {
    // towards the square: corbels carrying the figure's stage, ivy above
    wall(p, l, 13.6, (y) => (y < 1.55 ? '#8f8a86' : y < 5.0 ? SALMON : CREAM), [{ x: 3.3, w: 1.35, lo: 1.95, hi: 3.75, kind: 'green', m: FIR, b: 0.05 }, { x: 0.95, w: 0.35, lo: 2.3, hi: 3.3, kind: 'green', m: FIR, b: 0.04 }, { x: 3.7, w: 1.0, lo: 6.1, hi: 7.8 }, { x: 2.6, w: 0.95, lo: 9.6, hi: 11.0 }], [], [1.55, 5.0]);
    for (const x of [0.35, 1.25, 2.15]) { p.box('#cdb583', x - 0.2, x + 0.2, 4.35, 5.1, 0, 0.45); p.box('#bfa777', x - 0.18, x + 0.18, 4.1, 4.35, 0, 0.3); p.box('#b39c6d', x - 0.14, x + 0.14, 3.92, 4.1, 0, 0.16); }
    p.box('#d6be86', 0, 2.5, 5.1, 5.75, 0, 0.5); p.box('#2c2a29', 0.05, 2.35, 5.75, 6.5, 0.1, 0.6); p.box('#2c2a29', 0.0, 2.4, 6.5, 6.62, 0, 0.72);
    p.text('metal#d8b456', 'DER LIEBE', 1.2, 6.2, 0.22, 0.6, 0.03); p.text('metal#d8b456', 'AUGUSTIN', 1.2, 5.85, 0.28, 0.6, 0.03);
    ivy(p, 0, l, (t) => 6.9 + 1.5 * Math.sin(t * 7) ** 2 - (t > 0.5 ? 1.2 : 0), (t) => 13.2 - t * 1.5, 0.03, 330);
    // eagle sign on its iron ring
    p.on([0.15, 1.5], [0.15, 0.2], (q, k) => { q.arc('#2b3038', k / 2, 4.6, 0.55, 0.6, -0.02, 0.02, 0, Math.PI * 2, 22); q.ball('metal#c89b3c', [k / 2, 4.6, 0], [0.12, 0.3, 0.07], 8); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const a = 0.2 + i * 0.28; q.limb('metal#c89b3c', [k / 2 + s * 0.08, 4.68, 0], [k / 2 + s * (0.08 + Math.cos(a) * 0.38), 4.68 + Math.sin(a) * 0.36, 0], 0.035, 0.02, 4); } scrollLine(q, '#2b3038', spiral(k / 2 - 0.45, 5.35, 0.18, 0, 1.3), 0.04, 0); q.box('#2b3038', k * 0.1, k * 0.9, 3.75, 3.98, -0.02, 0.02, true); });
    kerb(p, 0.15, 1.0, 78);
  },
];

export default (data: CityData): HeroModuleResult => {
  clearStamps();
  const p = new Part();
  const [A, B, H6, H8] = [RINGS['48'], RINGS['984'], RINGS['45'], RINGS['111']];
  [2, 3, 4, 5, 6, 7, 8, 9, 10, 11].forEach((k, i) => p.on(A[k], A[(k + 1) % 12], seven[i]));
  [0, 1, 2, 3].forEach((k) => p.on(B[k], B[k + 1], nine[k]));
  const eave: Pt2[] = [[0, 15.45], [0.1, 15.5], [0.16, 15.65], [0.38, 15.76], [0.42, 15.9], [0, 15.98]];
  p.run([3, 4, 5, 6, 7, 8, 9, 10, 11, 0].map((i) => A[i]), eave, PAINT);
  p.run([B[0], B[1], B[2]], eave.map(([d, y]): Pt2 => [d, y - 1.2]), PAINT); p.run([B[2], B[3], B[4]], eave.map(([d, y]): Pt2 => [d, y - 2.0]), PAINT);
  // rounded bands of No. 7
  p.run([3, 4, 5, 6, 7, 8, 9, 10].map((i) => A[i]), [[0, 4.95], [0.05, 4.97], [0.05, 5.25], [0, 5.28]], PAINT);
  // flying arches; ivy hangs from the outer one
  flying(p, [535.45, -527.0], [532.55, -527.6], 0.6, 6.7, 0.95, '#7d7672');
  const [a, b]: Pt2[] = [[533.4, -519.3], [536.05, -517.85]];
  flying(p, a, b, 0.65, 7.6, 1.05, '#a59c8d');
  p.on(a, b, (q, l) => { for (let i = 0; i < 5; i++) { const x = 0.35 + i * (l - 0.7) / 4; const low = 4.4 + 1.6 * Math.abs(Math.sin(i * 2.1)); ivy(q, x - 0.16, x + 0.16, () => low, () => 9.2, 0.3, 420, true); } ivy(q, 0, l, () => 8.5, () => 9.6, 0.32, 160, true); });
  // Nos. 8 and 6 at the foot of the lane
  p.on(H8[5], H8[0], (q, l) => {
    const xs = mids(0.5, l - 0.4, 4); const G = '#dcdad3';
    const d = doorway(q, xs[1], 1.5, -0.3, 2.6, '#cfccc4', '#7e858a');
    wall(q, l, 20.5, G, [...xs.flatMap((x) => [[4.4, 6.3], [7.9, 9.8], [11.4, 13.2], [14.8, 16.5], [17.9, 19.3]].map(([lo, hi]): Bay => ({ x, w: 1.1, lo, hi, m: '#c8c5bd' }))), ...[0, 2, 3].map((i): Bay => ({ x: xs[i], w: 1.7, lo: 0.35, hi: 2.6, m: '#c8c5bd' }))], [d]);
    q.box('#c8c5bd', 0, l, 3.35, 3.6, 0, 0.14); q.detail(0.05, () => { for (const y of [0.4, 1.1, 1.8, 2.5]) for (let i = 0; i < 5; i++) { const [x0, x1] = [i ? xs[i - 1] + 1.0 : 0, i < 4 ? xs[i] - 1.0 : l]; if (x1 > x0) q.flat('#a9a69e', x0, x1, y, y + 0.03, 0.004); } });
    q.run([[0, 0], [l, 0]], [[0, 20.0], [0.15, 20.05], [0.25, 20.3], [0.55, 20.45], [0.55, 20.6], [0, 20.7]], '#c8c5bd'); q.box('#b8372d', xs[0] + 1.35, xs[0] + 1.75, 1.9, 2.2, 0, 0.03); q.box('#f0f0ec', xs[0] + 1.38, xs[0] + 1.72, 1.93, 2.17, 0.03, 0.035);
  });
  const grey = '#cbc8c0';
  p.on(H6[7], H6[8], (q, l) => { wall(q, l, 27.3, grey, mids(0.2, l - 0.1, 2).flatMap((x) => Array.from({ length: 8 }, (_, i): Bay => ({ x, w: 1.5, lo: 0.9 + i * 3.25, hi: 2.6 + i * 3.25, m: '#b9b6ae', b: 0.1 })))); });
  p.on(H6[8], H6[0], (q, l) => { const d = doorway(q, l / 2, 1.5, 0.1, 2.5, '#a9a69f', '#5d6468'); wall(q, l, 27.3, grey, mids(0.3, l - 0.3, 2).flatMap((x) => Array.from({ length: 7 }, (_, i): Bay => ({ x, w: 1.3, lo: 4.15 + i * 3.25, hi: 5.85 + i * 3.25, m: '#b9b6ae', b: 0.1 }))), [d]); });
  p.run([H6[7], H6[8], H6[0]], [[0, 27.1], [0.3, 27.2], [0.3, 27.4], [0, 27.5]], '#b9b6ae');
  // roofs
  // the eaves of the tower house are brought to one height
  const F = (FACES as V3[][]).map((f) => f.map((v): V3 => (v[0] > 534.8 && v[0] < 539.3 && v[1] > -529 && v[2] < 13.7 ? [v[0], v[1], 13.7] : v)));
  const list = F.filter((f) => { const [x, z] = [f.reduce((s, v) => s + v[0], 0) / f.length, f.reduce((s, v) => s + v[1], 0) / f.length]; return !(x > 527.9 && x < 529.4 && z > -526.2 && z < -521.2 && f.length === 3); });
  const on = (x: number, z: number): number => roofAt(list, x, z);
  const centre = (f: V3[]): Pt2 => [f.reduce((s, v) => s + v[0], 0) / f.length, f.reduce((s, v) => s + v[1], 0) / f.length];
  const tile = (f: V3[], k: number): Mat | undefined => { const [x, z] = centre(f); if (k < 0.05) return undefined; if (x < 514 && z < -540 && f[0][2] > 21) return 'seam#a3aba8'; if (x < 520.5 && z < -541) return 'seam#6e7476'; return x > 531 && z > -546 && x > 534.4 ? 'tile#7b6350' : 'tile#8d6a55'; };
  roof(p, list.filter((f) => centre(f)[0] < 514.5 && centre(f)[1] < -533 || (centre(f)[0] < 519 && centre(f)[1] < -541)), 0, tile, 'slab#b7b3aa', grey, [H8, H6]);
  roof(p, list.filter((f) => !(centre(f)[0] < 514.5 && centre(f)[1] < -533 || (centre(f)[0] < 519 && centre(f)[1] < -541)) && centre(f)[0] < 534), 15.6, tile, 'slab#b7b3aa', CREAM, [A, ...COURTS]);
  roof(p, list.filter((f) => centre(f)[0] >= 534), 13.6, tile, 'slab#b7b3aa', '#b5a27c', [B]);
  parapets(p, list, on, '#cbc8c0', { from: 24, w: 0.3, h: 0.3, least: 1.6 });
  for (const [x, z, w, d, h] of [[531.0, -526.2, 1.1, 0.7, 1.8], [526.7, -537.5, 1.0, 0.6, 1.6], [515.8, -531.4, 2.4, 0.8, 1.6], [512.9, -522.0, 2.2, 0.8, 1.5], [519.6, -520.4, 0.8, 0.6, 1.4], [524.6, -517.3, 2.0, 0.9, 1.6], [536.8, -535.0, 1.2, 0.7, 1.6], [536.4, -539.6, 0.9, 0.6, 1.5], [537.0, -530.6, 1.8, 0.8, 1.7], [544.4, -520.6, 1.0, 0.7, 2.0]]) p.chimney(x, z, on(x, z) - 0.7, on(x, z) + h, w, d, 0.35, '#c4b49a');
  p.lathe('metal#8b7a4a', [[0.12, 21.1], [0.14, 21.4], [0.05, 21.6], [0.03, 22.4], [0, 22.5]], 539.7, -522.1, 8);
  // sides without photographs
  const plainWall = { wall: '#d8c9a4', sash: '#e8e6df', bay: 2.9 };
  hull(p, B, (q, l, i) => { const top = i > 4 && i < 9 ? 11.6 : 13.7; if (l > 3 && i !== 15) plainRows(q, l, { ...plainWall, rows: [[1.9, 3.5, 0.95], [5.0, 6.6, 0.95], [8.0, 9.5, 0.95]], top }); else q.wall('#d8c9a4', 0, l, 0, top, [], 0, 0); }, [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]);
  hull(p, A, (q, l) => q.wall(CREAM, 0, l, 0, 17.2, [], 0, 0), [0, 1]);
  hull(p, H8, (q, l) => plainRows(q, l, { wall: grey, sash: '#e8e6df', bay: 3, rows: [[5, 6.7, 1.1], [8.4, 10.1, 1.1], [11.8, 13.5, 1.1], [15.2, 16.9, 1.1]], top: 20.5 }), [0, 1, 2, 3, 4]);
  hull(p, H6, (q, l) => (l > 4 ? plainRows(q, l, { wall: grey, sash: '#e8e6df', bay: 3, rows: Array.from({ length: 8 }, (_, i): [number, number, number] => [1.4 + i * 3.25, 3.1 + i * 3.25, 1.2]), top: 27.4 }) : q.wall(grey, 0, l, 0, 31.4, [], 0, 0)), [0, 1, 2, 3, 4, 5, 6]);
  for (const c of COURTS) hull(p, c, (q, l) => q.wall('#d8c9a4', 0, l, 0, 15.9, [], 0, 0), undefined, true);
  return done('griechengasse', p, data, 'context-984', 0.2);
};

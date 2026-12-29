import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { offset, Part, type V3, type Win } from '../heroes/iconicKit';
import { bend } from '../heroes/eastKit';
import { court, plainRows, roof, roofAt } from '../heroes/palaceKit';
import { spot } from './arkaden/kit';
import { clearStamps, stamp } from './palais-ephrussi/kit';
import { COPPER, drum, hedge, mansard, tower } from './residenzpalast/copper';
import { BACK, C, eaves, GLASS, ledge, lower, pier, strip, studs, studsUp, upper, Y } from './residenzpalast/fronts';
import { COURTS, FACES } from './residenzpalast/plan';
import { arcPts, done, extrude, parapets, pyramid, railing } from './sonder/kit';

/**
 * Residenzpalast (part of the Orendihof), Fleischmarkt 1, Arthur Baron, 1909-10; the set-back copper storeys are later.
 * Plan, terraces and round towers: city survey, building model and orthophoto of 2025 (data.wien.gv.at). Fronts: photographs on Wikimedia
 * Commons laid flat against the survey ("Fleischmarkt Orendihof", "Fleischmarkt 10" and "11", "Roofscape of Orendihof"); authors in
 * reference/landmarks/residenzpalast/meta.json. The upper storeys towards the lane Steyrerhof are guessed after the street fronts.
 */
const A: Pt2 = [428.89, -566.03];
const B: Pt2 = [417.36, -546.26];
const F0: Pt2 = [419.03, -540.86];
const F1: Pt2 = [442.96, -528.43];
const G0: Pt2 = [448.03, -527.88];
const G1: Pt2 = [465.18, -525.15];
const N0: Pt2 = [442.0, -562.33];
const N1: Pt2 = [429.88, -566.41];
/** the rounded corner: middle, radius, directions of its ends from south towards east */
const O: Pt2 = [420.9, -544.39];
const R = 4;
const AIM = -1.2889;
const HALF = 0.81;
const RL = 22.71;
const FL = 26.7;
const GL = Math.hypot(G1[0] - G0[0], G1[1] - G0[1]);

const marks = (a: number, n: number, step: number): number[] => Array.from({ length: n + 1 }, (_, i) => a + i * step);
const back = (p: Part, draw: (q: Part) => void, z = -BACK): void => { const q = new Part(); draw(q); p.add(q, 0, 0, z); };

/** Rotenturmstraße: six bays, the three towards the lane with granite shops */
function west(p: Part): void {
  const m = marks(0.45, 6, 3.51);
  lower(p, { x0: 0, x1: 21.55, marks: m, shops: ['stone', 'stone', 'stone', 'glass', 'glass', 'glass'] });
  pier(p, 21.65, 22.5);
  studsUp(p, 21.55, 0.6, 4.7);
  p.text('#e9e7e2', 'SNIPES', 18.3, 5.08, 0.62, 0.02, 0.09); p.box('#d8482a', 20.15, 20.4, 5.5, 5.75, 0.02, 0.1);
  p.text(C.gold, 'KWR RECHTSANWÄLTE', 17.6, 12.68, 0.5, 0.01, 0.07);
  const at = marks(0.95, 6, 3.44);
  back(p, (q) => upper(q, 0.36, RL, at));
}
/** Fleischmarkt: six bays, then the deep entrance between two more piers */
function south(p: Part): void {
  const m = marks(0.92, 6, 3.53);
  pier(p, 0.05, 0.85);
  lower(p, { x0: 0.85, x1: 22.15, marks: m, shops: ['glass', 'glass', 'glass', 'glass', 'glass', 'glass'] });
  for (const x of [4.6, 15.4]) { p.text('#e9e7e2', 'SNIPES', x, 5.08, 0.62, 0.02, 0.09); p.box('#d8482a', x + 1.85, x + 2.1, 5.5, 5.75, 0.02, 0.1); }
  p.text(C.gold, 'DEUTSCHE BANK', 3.6, 12.68, 0.5, 0.01, 0.07);
  pier(p, 22.15, 23.0);
  pier(p, 25.75, FL);
  // one glazed floor over the portal, which goes 3 m into the house
  const [a, b] = [23.0, 25.75];
  p.box(C.black, a, b, Y.f1[1] - 0.85, Y.f2[0], -0.3, 0);
  p.box(C.black, a, b, Y.band2 + 0.09, Y.ledge, -0.3, 0);
  p.box(C.ink, a, b, Y.f2[1], Y.band2 + 0.1, -0.3, 0);
  studs(p, a, b, Y.band2);
  for (const [i, x, w] of [[0, 23.45, 0.7], [1, 24.375, 1.0], [2, 25.3, 0.7]]) p.pane({ x, w: w + 0.12, lo: Y.f2[0], hi: Y.f2[1] }, -0.14, C.bronze, 1, 0, 0.06 + i * 0.001, GLASS);
  for (const x of [a + 0.09, b - 0.09]) studsUp(p, x, 0.3, Y.band2 - 0.09);
  for (const s of [-1, 1]) p.on(s < 0 ? [a, 0] : [b, -2.6], s < 0 ? [a, -2.6] : [b, 0], (q, l) => q.wall(C.granite, 0, l, -0.6, 8.1, [], 0, 0));
  p.quad(C.ink, [a, 8.1, -2.6], [b, 8.1, -2.6], [b, 8.1, 0], [a, 8.1, 0]);
  p.quad('#8f887d', [a, 0.24, 0], [b, 0.24, 0], [b, 0.24, -2.6], [a, 0.24, -2.6]);
  p.box(C.bronze, a, b, 4.0, 4.3, -2.6, -2.45);
  p.pane({ x: (a + b) / 2, w: b - a, lo: 4.3, hi: 8.1 }, -2.55, C.bronze, 4, 3, 0.07, '#59615c');
  for (const s of [-1, 1]) { const c = (a + b) / 2 + s * 0.66; p.pane({ x: c, w: 1.3, lo: 0.24, hi: 4.0 }, -2.55, C.bronze, 2, 1, 0.09, '#59615c'); p.box('metal#c5a35a', c - s * 0.5 - 0.025, c - s * 0.5 + 0.025, 1.1, 2.3, -2.5, -2.42); }
  p.box('glow#f0dcae', (a + b) / 2 - 0.5, (a + b) / 2 + 0.5, 8.0, 8.08, -1.8, -0.9, true);
  const at = marks(0.55, 7, 3.63);
  back(p, (q) => upper(q, 0, FL - 0.1, at));
  p.on([FL, 0.3], [FL, -1.4], (q, l) => q.flat(C.granite, 0, l, -0.6, 14, 0));
  p.on([FL - 0.1, -BACK], [FL - 0.1, -2.4], (q, l) => q.flat(C.tile, 0, l, 13, 26.4, 0));
}
/** the eastern part of the house: five bays, a supermarket below */
function east(p: Part): void {
  const m = marks(0.2, 5, 3.36);
  lower(p, { x0: 0, x1: GL, marks: m, shops: ['glass', 'glass', 'glass', 'glass', 'glass'] });
  for (const x of m) studsUp(p, x, 0.6, 5.9);
  p.text('#cf3a34', 'SPAR', 12.1, 5.08, 0.6, 0.02, 0.09);
  p.arc('#2f7d4a', 14.4, 5.38, 0.27, 0.36, 0.02, 0.1, 0, Math.PI * 2, 20);
  p.prism('#2f7d4a', [[14.18, 5.2], [14.62, 5.2], [14.4, 5.66]], 0.02, 0.1);
  back(p, (q) => upper(q, 0, GL, marks(0.62, 5, 3.22)));
  p.on([0, -2.4], [0, 0], (q, l) => q.flat(C.tile, 0, l, -0.6, 14, 0));
  p.on([0, -2.4], [0, -BACK], (q, l) => q.flat(C.tile, 0, l, 14, 26.4, 0));
}
/** the round corner, drawn flat and wrapped round its cylinder */
function corner(p: Part): void {
  const low = new Part();
  const w = HALF * R;
  const f = w - 0.04;
  low.box(C.black, -w, w, 4.75, Y.band - 0.09, -0.3, 0); low.box(C.black, -w, w, Y.f1[1], Y.f2[0], -0.3, 0); low.box(C.black, -w, w, Y.band2 + 0.09, Y.ledge, -0.3, 0);
  low.box(C.ink, -w, w, Y.band - 0.09, Y.band + 0.13, -0.3, 0); low.box(C.ink, -w, w, Y.f2[1], Y.band2 + 0.1, -0.3, 0);
  studs(low, -w, w, Y.band); studs(low, -w, w, Y.band2);
  for (const s of [-1, 1]) studsUp(low, s * (w - 0.1), Y.band, Y.band2);
  const third = (f * 2) / 3;
  for (const [lo, hi] of [Y.f1, Y.f2]) {
    for (const i of [-1, 0, 1]) low.pane({ x: i * third, w: third, lo, hi }, -0.14, C.bronze, 1, 0, 0.06, GLASS);
    for (const x of [-0.5, 0.5]) low.box(C.bronze, x * third - 0.05, x * third + 0.05, lo, hi, -0.14, -0.02);
  }
  // shop with the entrance in its middle
  for (const s of [-1, 1]) { low.pane({ x: s * third, w: third, lo: 0.5, hi: 4.75 }, -0.12, C.bronze, 1, 1, 0.05, '#5b6a66'); low.box(C.ink, Math.min(s * third * 0.5, s * f), Math.max(s * third * 0.5, s * f), -0.6, 0.5, -0.3, 0.02); }
  low.pane({ x: 0, w: third, lo: 2.75, hi: 4.75 }, -0.12, C.bronze, 1, 1, 0.06, '#5b6a66');
  for (const s of [-1, 1]) { low.pane({ x: s * third * 0.25, w: third * 0.5, lo: 0.2, hi: 2.7 }, -0.12, C.bronze, 1, 1, 0.08, '#46504e'); low.box('metal#c9c7c0', s * 0.12 - 0.02, s * 0.12 + 0.02, 0.9, 1.9, -0.06, -0.01); }
  low.text('#e9e7e2', 'SNIPES', -0.15, 5.0, 0.8, 0.02, 0.09); low.box('#d8482a', 2.1, 2.42, 5.55, 5.87, 0.02, 0.1);
  bend(p, low, O[0], O[1], R, AIM, 0.55);
  const r = R - BACK;
  const up = new Part();
  const v = HALF * r;
  const wins: Win[] = Y.rows.map(([lo, hi]) => ({ x: 0, w: 1.86, lo, hi }));
  up.wall(C.tile, -v, v, Y.floor - 0.1, 17.2, [wins[0]], 0, 0.16); up.wall(C.tile, -v, v, 17.2, 21.1, [wins[1]], 0, 0.16); up.wall(C.tile, -v, v, 21.1, Y.eaves + 0.2, [wins[2]], 0, 0.16);
  for (const o of wins) { up.pane(o, -0.15, C.frame, 3, 0, 0.085, '#48586a'); up.box(C.frame, -0.93, 0.93, o.lo - 0.04, o.lo + 0.03, -0.15, 0.05); for (const y of [o.lo - 0.12, o.hi + 0.12]) up.box(C.grid, -1.15, 1.15, y - 0.07, y + 0.07, 0, 0.04); }
  for (const s of [-1, 1]) {
    for (const [i, x] of [1.38, 1.98, 2.58].entries()) strip(up, s * x, 0.36, i % 2 === 0, true);
    for (const x of [1.06, 1.68, 2.28, 2.84]) up.box(C.grid, s * x - 0.09, s * x + 0.09, Y.floor, Y.frieze, 0, 0.04);
  }
  for (const y of [16.55, 17.7]) up.box(C.grid, -v, v, y - 0.07, y + 0.07, 0, 0.035);
  bend(p, up, O[0], O[1], r, AIM, 0.5);
}

/** ribbed tiles of the hollow between both street fronts, with a tower on top */
function hollow(p: Part): void {
  const [a, b]: Pt2[] = [[443.47, -529.3], [447.63, -527.12]];
  p.on(a, b, (q, l) => {
    const cols: Pt2[] = [[0.68, 0.5], [1.82, 1.08], [2.96, 0.5]];
    const rows: Pt2[] = [[10.2, 12.4], [14.05, 16.25], [17.7, 19.9], [21.4, 23.65]];
    const wins: Win[] = rows.flatMap(([lo, hi]) => cols.map(([x, w]) => ({ x, w, lo, hi })));
    const slots: Win[] = cols.map(([x, w]) => ({ x, w, lo: 0.25, hi: 8.15 }));
    const cuts = [-0.6, 9.2, 13.2, 17.0, 20.6, 25.0];
    q.wall(C.tile, 0, l, cuts[0], cuts[1], slots, 0, 0.8);
    rows.forEach((_, i) => q.wall(C.tile, 0, l, cuts[i + 1], cuts[i + 2], wins.slice(i * 3, i * 3 + 3), 0, 0.2));
    for (const o of wins) q.pane(o, -0.19, C.frame, o.w > 0.8 ? 2 : 1, 0, 0.07, '#48586a');
    for (const o of slots) { q.pane({ ...o, lo: 2.9 }, -0.75, C.bronze, 1, 4, 0.05, GLASS); q.pane({ ...o, hi: 2.85 }, -0.75, C.bronze, 1, 1, 0.07, '#4b5552'); }
    // ribs, cut out at the openings
    const all = [...wins, ...slots];
    const n = Math.round(l / 0.2);
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) * l) / n;
      let from = -0.6;
      for (const o of [...all.filter((v) => Math.abs(v.x - x) < v.w / 2 + 0.05).sort((u, v) => u.lo - v.lo), null]) { const to = o ? o.lo - 0.05 : 25; q.box(i % 2 ? C.grid : C.dark, x - 0.045, x + 0.045, from, to, 0, 0.045); from = o ? o.hi + 0.05 : 0; }
    }
    // pylons to both sides
    for (const [x0, x1, y1] of [[-0.6, 0.3, 28.7], [3.55, 4.75, 28.9]]) {
      q.box(C.tile, x0, x1, 25.0, y1, -2.2, 0.02, true);
      // the eastern one stands forward from the ground up
      const e = x0 > 1 ? 3.95 : -0.7;
      q.box(C.tile, e, x0 > 1 ? x1 : 0.02, -0.6, 25.0, -1.4, x0 > 1 ? 0.28 : 0.0, true);
      if (x0 > 1) for (let i = 0; i < 4; i++) q.box(C.grid, e + 0.06 + i * 0.2, e + 0.15 + i * 0.2, -0.6, 25, 0.28, 0.33);
      const k = Math.round((x1 - x0) / 0.22);
      for (let i = 0; i < k; i++) { const x = x0 + ((i + 0.5) * (x1 - x0)) / k; q.box(C.grid, x - 0.045, x + 0.045, 24.9, y1, 0.02, 0.07); }
      q.box(COPPER, x0 - 0.1, x1 + 0.1, y1, y1 + 0.16, -2.3, 0.14, true);
      for (let i = 0; i < 3; i++) { const w = (x1 - x0) / 3; extrude(q, COPPER, [[-2.2, y1 + 0.1], [0.1, y1 + 0.1], [0.16, y1 + 0.3], [0.02, y1 + 0.52], [-0.25, y1 + 0.6], [-2.2, y1 + 0.6]], x0 + i * w + 0.02, x0 + (i + 1) * w - 0.02); }
    }
    // balcony of the tower
    q.box(C.soffit, 0.35, 3.4, 24.95, 25.12, -0.6, 0.06, true);
  });
  const c: Pt2 = [446.35, -530.55];
  tower(p, c, 2.2, 12, [25.1, 29.0, 31.0, 31.85], { turn: -0.48, win: 0.9, skip: (g) => Math.cos(g + 0.48) < 0.2 });
  const deck = arcPts(c, 2.75, -1.45, 0.5, 9);
  p.run(deck, [[-0.8, 25.1], [0, 25.1], [0.08, 25.2], [0.08, 25.38], [-0.8, 25.4]], C.soffit);
  railing(p, C.iron, deck, 25.4, 0.95, 0.2, 0.05);
}

/** side towards the lane: granite ground floor with the theatre's entrance under a round bronze canopy, glazing as in the street */
function lane(p: Part): void {
  p.on(N0, N1, (q, l) => {
    const m = marks(0.5, 3, (l - 0.95) / 3);
    lower(q, { x0: 0, x1: l, marks: m, shops: ['none', 'stone', 'stone'] });
    const [x, w] = [(m[0] + m[1]) / 2, 2.7];
    q.wall(C.brown, m[0] - 0.4, m[1], -0.6, 4.75, [{ x, w, lo: 0.2, hi: 3.0 }], 0.05, 0.6);
    for (const [i, u] of [-1, 0, 1].entries()) q.pane({ x: x + u * 0.9, w: 0.9, lo: 0.2, hi: 3.0 }, -0.5, C.bronze, 1, 1, 0.08 + i * 0.001, '#6b6048');
    q.lathe('metal#a5773f', [[1.35, 3.0], [1.45, 3.02], [1.45, 3.5], [1.7, 3.55], [1.7, 4.15], [1.62, 4.2], [0, 4.25]], x, 0.0, 28, -Math.PI / 2, Math.PI / 2);
    q.lathe('glow#f3d79a', [[1.34, 2.98], [0, 2.98]], x, 0.0, 28, -Math.PI / 2, Math.PI / 2);
    const s = new Part();
    s.text('#efece2', 'KAMMERSPIELE', 0, 3.68, 0.34, 0.02, 0.05);
    bend(q, s, x, 0, 1.7, 0, 0.3);
    back(q, (u) => upper(u, 0, l - 0.36, marks(1.0, 3, (l - 2.3) / 3)));
  });
  // chamfer with a shop door, the theatre's tall sign above it
  p.on(N1, A, (q, l) => {
    q.wall(C.brown, 0, l, -0.6, 5.9, [{ x: l / 2, w: 0.72, lo: 0.35, hi: 4.4 }], 0, 0.4);
    q.pane({ x: l / 2, w: 0.72, lo: 0.35, hi: 4.4 }, -0.36, C.bronze, 1, 2, 0.07, '#4b5552');
    q.box(C.black, 0, l, 5.9, Y.ledge, -0.3, 0);
    q.box('#1d1c21', l / 2 - 0.11, l / 2 + 0.11, 6.1, 11.6, 0.05, 1.05, true);
    [...'KAMMERSPIELE'].forEach((c, i) => { for (const e of [-1, 1]) { const s = new Part(); s.text('glow#efece2', c, 0, 0, 0.3, 0, 0.02); q.add(s, l / 2 + e * 0.111, 11.05 - i * 0.42, 0.55, (e * Math.PI) / 2); } });
    back(q, (u) => u.box(C.tile, 0, l, Y.floor - 0.1, Y.eaves + 0.2, -0.3, 0));
  });
  // white glazed bricks round the end of the lane, red below
  const end: Pt2[] = [[449.5, -562.32], [448.13, -559.07], [441.83, -562.41], N0];
  for (let i = 0; i < 3; i++) p.on(end[i], end[i + 1], (q, l) => {
    const n = Math.max(1, Math.round(l / 2.6));
    const row = (lo: number, hi: number): Win[] => (l < 1.5 ? [] : marks(l / n / 2, n - 1, l / n).map((x) => ({ x, w: 1.35, lo, hi })));
    const rows: Win[][] = [row(1.0, 3.0), row(5.6, 7.7), row(9.4, 11.5), row(13.3, 15.4), row(17.2, 19.3), row(21, 23.1)];
    const cut = [-0.6, 4.6, 8.6, 12.4, 16.3, 20.2, 26.3];
    rows.forEach((o, k) => {
      q.wall(k ? '#d6d2c5' : 'rub#8e3a30', 0, l, cut[k], cut[k + 1], o, 0, 0.25);
      for (const w of o) { q.pane(w, -0.24, C.frame, 2, 0, 0.07); q.box('#cdb277', w.x - 0.8, w.x + 0.8, w.hi, w.hi + 0.24, 0, 0.05); }
    });
  });
}

/** faces of the round towers, which are built up below */
const ROUND: Array<[number, number, number]> = [[449.2, -537.6, 1], [433.6, -558.5, 1], [446.4, -530.7, 1], [421.3, -544.6, 3]];
const BODY = (FACES as V3[][]).filter((f) => { const [x, z] = [0, 1].map((k) => f.reduce((s, v) => s + v[k], 0) / f.length); return !ROUND.some(([u, v, r]) => Math.hypot(u - x, v - z) < r) || f.length < 6; });
/** windows and a band of squares on the copper walls between the terraces */
const wallOf = (q: Part, l: number, foot: number, top: number): void => {
  if (top - foot < 2.4 || l < 1.4) return;
  const n = Math.round(l / 1.05);
  for (let i = 0; i < n; i++) stamp(q, 'square', ((i + 0.5) * l) / n, top - 0.5, 0, (s) => { s.box(COPPER, -0.4, 0.4, -0.36, 0.36, 0, 0.05); pyramid(s, COPPER, 0, 0, 0.62, 0.56, 0.05, 0.1); });
  q.box(COPPER, 0, l, top - 1.05, top - 0.95, 0, 0.1);
  const m = Math.floor(l / 2.7);
  for (let i = 0; i < m; i++) stamp(q, 'terrace door', ((i + 0.5) * l) / m, foot, 0, (s) => { s.box(COPPER, -0.95, 0.95, 0, 2.15, 0, 0.08); s.pane({ x: 0, w: 1.6, lo: 0.12, hi: 2.02 }, 0.09, C.frame, 2, 1, 0.07, '#4a5a63'); });
};
/** terraces, towers and planting over the eaves */
function top(p: Part): void {
  const low = 26.3;
  roof(p, BODY, low, 'seam#a9d2c3', 'slab#b3a999', 'seam#a3cfbf', []);
  parapets(p, BODY, (x, z) => roofAt(FACES as V3[][], x, z), COPPER, { from: 30.5, w: 0.5, h: 0.45, least: 0.6, deco: wallOf });
  // the slopes over the eaves
  p.on(spot(A, B, 1.2, -1.05), spot(A, B, RL - 0.6, -1.05), (q, l) => mansard(q, 0, l, marks(0.6, 6, (l - 1.6) / 6)));
  p.on(spot(F0, F1, 2.2, -1.05), spot(F0, F1, FL - 1.3, -1.05), (q, l) => mansard(q, 0, l, marks(0.6, 7, (l - 1.0) / 7)));
  p.on(spot(G0, G1, 1.3, -1.05), spot(G0, G1, GL, -1.05), (q, l) => mansard(q, 0, l, marks(0.5, 5, (l - 1.0) / 5)));
  tower(p, [421.3, -544.55], 3.42, 16, [26.35, 30.15, 31.72, 32.45], { turn: AIM, skip: (a) => Math.cos(a - AIM) < -0.35 });
  drum(p, [433.6, -558.5], 2.45, 14, 30.9, 37.0);
  drum(p, [433.6, -558.5], 3.15, 18, 30.9, 35.7, 2.5);
  drum(p, [449.2, -537.55], 3.15, 18, 31.3, 37.35);
  drum(p, [428.4, -546.1], 3.4, 20, 31.3, 35.3, 2.85);
  drum(p, [457.1, -535.85], 3.45, 20, 31.3, 34.95, 3.05);
  // glass cone in the second tower
  const g: Pt2 = [428.4, -546.1];
  p.lathe('glass#4f7f9b', [[2.85, 35.35], [0, 36.7]], g[0], g[1], 12);
  for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; p.limb(COPPER, [g[0] + Math.sin(a) * 2.85, 35.38, g[1] + Math.cos(a) * 2.85], [g[0], 36.74, g[1]], 0.05, 0.04, 5); }
  // red round seat, pool, satellite dish
  p.lathe('#b4614a', [[1.75, 35.4], [1.75, 35.55], [0, 35.56]], 442.4, -539.2, 24);
  p.volume([[453.2, -548.7], [457.2, -546.7], [456.2, -544.6], [452.2, -546.6]].map(([x, z]): Pt2 => [x + 0.6, z - 1.4]), 34.0, 37.42, 'sky#4c7089', null);
  // iron rails and planting along the terraces
  hedge(p, spot(A, B, 2, -2.75), spot(A, B, 20, -2.75), 31.4, 1.1, 3);
  hedge(p, spot(F0, F1, 3, -2.75), spot(F0, F1, 23, -2.75), 31.4, 1.3, 5);
  hedge(p, spot(G0, G1, 3, -2.75), spot(G0, G1, 15, -2.75), 31.4, 1.5, 7);
  const deck = (x: number, z: number): number => roofAt(FACES as V3[][], x, z);
  hedge(p, [462, -553.5], [471.5, -547.2], deck(466, -549.5), 1.2, 11);
  hedge(p, [450.5, -541.8], [453.5, -543], deck(451.5, -542), 1.0, 13);
  p.plant(444.9, -534.2, deck(444.9, -534.2), 3.6, 1.6, 0.05, 2, 1);
  for (const [x, z] of [[460.6, -531.4], [438.4, -561.4]]) p.chimney(x, z, deck(x, z) - 0.3, deck(x, z) + 0.9, 0.7, 0.7, 0.46, COPPER);
}

/** plain walls towards the courts and the neighbours */
function rest(p: Part): void {
  for (const c of COURTS.slice(0, 1)) {
    court(p, c, (q, l) => plainRows(q, l, { wall: '#dcd8cd', sash: C.frame, rows: [[1.2, 3.4, 1.2], [6.6, 8.8, 1.2], [10.2, 12.2, 1.2], [14.0, 16.2, 1.2], [17.9, 20.1, 1.2], [21.8, 24.0, 1.2], [27.4, 29.6, 1.2], [32, 34.0, 1.2]], top: 37.3, bay: 2.6 }));
    p.volume(c, 0, 0.22, '#9a958b', null);
  }
  const wells: Pt2[][] = [[[450.33, -547.11], [448.41, -543.19], [454.41, -540.23], [456.34, -544.14]], [[462.32, -547.07], [460.03, -542.42], [466.99, -538.98], [469.28, -543.64]]];
  wells.forEach((c) => { court(p, c, (q, l) => plainRows(q, l, { wall: '#dcd8cd', sash: C.frame, rows: [[17.9, 20.1, 1.1], [21.8, 24.0, 1.1], [27.4, 29.6, 1.1]], top: 33.8, bay: 2.4 })); p.volume(c, 15, 16.4, 'seam#9aa39f', null); });
  // firewalls
  for (const [a, b, y] of [[[475.43, -546.18], [461.57, -555.52], 30.8], [[461.57, -555.52], [449.5, -562.32], 26.3], [[465.18, -525.15], [468.41, -527.82], 30.9], [[468.41, -527.82], [475.67, -541.76], 34.2]] as Array<[Pt2, Pt2, number]>) p.on(a, b, (q, l) => q.wall('#cfcac0', 0, l, -0.6, y, [], 0, 0));
}

export default (data: CityData): HeroModuleResult => {
  clearStamps();
  const p = new Part();
  p.on(A, B, west);
  p.on(F0, F1, south);
  p.on(G0, G1, east);
  corner(p);
  hollow(p);
  lane(p);
  // the ledge and the eaves run round the corner
  const bow = (r: number): Pt2[] => arcPts(O, r, AIM - HALF, AIM + HALF, 22);
  ledge(p, [N0, N1, A, spot(A, B, 21.62)]);
  ledge(p, [...bow(R).slice(1, -1)]);
  ledge(p, [spot(F0, F1, 0.88), spot(F0, F1, FL)]);
  ledge(p, [G0, G1]);
  const rail = (o: Pt2[]): void => { const q = offset(o, 0.12, false); railing(p, C.iron, q, Y.floor + 0.05, 0.72, 0.13, 0.03); };
  rail([N0, N1, A, spot(A, B, 21.55)]);
  rail(bow(R).slice(1, -1));
  rail([spot(F0, F1, 0.95), spot(F0, F1, 22.1)]);
  rail([spot(F0, F1, 23.05), spot(F0, F1, 25.7)]);
  rail([G0, G1]);
  eaves(p, [spot(N0, N1, 0, -BACK), spot(N0, N1, 12.4, -BACK), spot(A, B, 0.36, -BACK), ...bow(R - BACK), spot(F0, F1, FL - 0.1, -BACK)]);
  eaves(p, [spot(G0, G1, 0, -BACK), spot(G0, G1, GL, -BACK)]);
  const edge = (o: Pt2[]): void => railing(p, C.iron, o, Y.top, 0.85, 0.16, 0.025);
  edge(offset([spot(A, B, 1.2, -BACK), ...bow(R - BACK), spot(F0, F1, FL - 0.4, -BACK)], 1.4, false));
  edge(offset([spot(G0, G1, 0.2, -BACK), spot(G0, G1, GL - 0.1, -BACK)], 1.4, false));
  top(p);
  rest(p);
  return done('residenzpalast', p, data, 'context-742');
};

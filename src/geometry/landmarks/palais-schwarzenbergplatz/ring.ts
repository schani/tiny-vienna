import type { Pt2 } from '../../../types';
import { bend } from '../../heroes/eastKit';
import { Part, type V3, type Win } from '../../heroes/iconicKit';
import { acroter, along, blocks, box3, bracket, crest, curl, garland, glaze, ironCrest, ledge, mezz, piano, quoins, rail, rustic, stamp, teeth, trace, turned, upper, attic, ashlar, wrap } from './parts';
import { ARC, CORNER, DARK, GLASS, H, K, LINE, LINE_ALL, out, P, SASH, STEEL, STONE, strip, TRIM, WALL } from './plan';

const SLATE = 'scale#5d6266';
const SHEET = 'seam#a9aeac';
const LEAD = '#8d9492';
const GREEN = '#93bfa6';
const RIB = '#a3cbb4';
const IRON = '#2c3032';
const GOLD = 'metal#d8a93c';

/** shop window or door of the ground floor in a plain opening */
function low(p: Part, o: Win, door = false): void {
  if (door) { p.pane({ ...o, hi: 2.6 }, -0.3, SASH, 2, 1, 0.08, GLASS); p.pane({ ...o, lo: 2.7 }, -0.3, SASH, 2, 1, 0.07, GLASS); p.box(SASH, o.x - o.w / 2, o.x + o.w / 2, 2.58, 2.72, -0.32, -0.2); p.limb(`metal${STEEL}`, [o.x + 0.1, 1.0, -0.2], [o.x + 0.1, 1.5, -0.2], 0.018, 0.018, 5); }
  else p.pane(o, -0.3, '#3b4144', Math.max(1, Math.round(o.w / 1.6)), 1, 0.08, GLASS);
  trace(p, TRIM, [[o.x - o.w / 2, o.lo], [o.x - o.w / 2, o.hi], [o.x + o.w / 2, o.hi], [o.x + o.w / 2, o.lo]], [[0, 0], [0, 0.05], [0.12, 0.05], [0.12, 0]]);
}
/** ground floor of dressed courses with openings; the last item of each says whether it is a door */
function base(p: Part, l: number, wins: Array<[number, number, number, number, boolean?]>, plain?: [number, number]): void {
  const o = wins.map(([x, w, lo, hi]): Win => ({ x, w, lo, hi }));
  p.wall(WALL, 0, l, 0, H.key, o, 0, 0.36);
  o.forEach((w, i) => low(p, w, wins[i][4]));
  rustic(p, WALL, 0, l, 0.62, H.key - 0.02, 0, [...o.map((w) => ({ ...w, w: w.w + 0.26, hi: w.hi + 0.13 })), ...(plain ? [{ x: (plain[0] + plain[1]) / 2, w: plain[1] - plain[0], lo: 0, hi: 9 }] : [])], { h: 0.44, len: 1.3, d: 0.05 });
  let x = 0;
  for (const w of [...o].filter((e) => e.lo < 0.6).sort((a, b) => a.x - b.x)) { if (w.x - w.w / 2 - x > 0.1) p.run([[x, 0], [w.x - w.w / 2 - 0.12, 0]], [[0.12, 0], [0.12, 0.5], [0, 0.6]], STONE); x = w.x + w.w / 2 + 0.12; }
  if (l - x > 0.1) p.run([[x, 0], [l, 0]], [[0.12, 0], [0.12, 0.5], [0, 0.6]], STONE);
  p.run([[0, 0], [l, 0]], [[0, H.key - 0.02], [0.06, H.key + 0.02], [0.06, H.key + 0.16], [0.1, H.key + 0.2], [0.1, H.key1], [0, H.key1 + 0.02]], TRIM);
}
/** small balcony on two brackets before one window */
function balcony(p: Part, x0: number, x1: number, d: number): void {
  const c = (x0 + x1) / 2;
  wrap(p, [[x0, 0], [x0, d], [x1, d], [x1, 0]], [[-0.3, 8.05], [0, 8.06], [0.0, 8.16], [0.08, 8.24], [0.08, 8.36], [0.13, 8.42], [0.13, 8.48], [-0.3, 8.5]], TRIM);
  p.quad(TRIM, [x0, 8.05, 0], [x1, 8.05, 0], [x1, 8.05, d], [x0, 8.05, d], 0.7);
  p.quad(STONE, [x0, 8.5, d], [x1, 8.5, d], [x1, 8.5, 0], [x0, 8.5, 0]);
  for (const s of [-1, 1]) bracket(p, TRIM, c + s * (x1 - x0 - 0.7) / 2, 8.06, 0.85, 0.36, d * 0.86);
  rail(p, STONE, x0 + 0.36, x1 - 0.36, 8.48, 9.72, d - 0.14, [x0 + 0.18, x1 - 0.18]);
  for (const s of [0, 1]) p.on(s ? [x1 - 0.04, d - 0.3] : [x0 + 0.04, 0], s ? [x1 - 0.04, 0] : [x0 + 0.04, d - 0.3], (q, l) => rail(q, STONE, 0, l, 8.48, 9.72, -0.14));
}

/** side to the Kärntner Ring, the round corner and the side street */
export function ring(p: Part): void {
  p.on(P.A, P.B, (q, l) => {
    // pavilion of one axis with a balcony; the café's dark panels under a plain fascia
    base(q, l, [[1.05, 0.9, 0.2, 4.1], [3.64, 2.7, 0.7, 4.1], [6.3, 0.9, 0.2, 4.1]], [0, l]);
    ashlar(q, LINE, 0, l, 0.62, 4.0, 0, [{ x: 1.05, w: 1.2, lo: 0, hi: 5 }, { x: 3.64, w: 3, lo: 0, hi: 5 }, { x: 6.3, w: 1.2, lo: 0, hi: 5 }]);
    for (const x of [2.0, 5.3]) for (let i = -1; i < 2; i++) q.box(TRIM, x + i * 0.14 - 0.035, x + i * 0.14 + 0.035, 4.35, 4.9, 0, 0.04);
    strip(q, l, { xs: [l / 2], kind: () => 2, left: true, right: true });
    balcony(q, l / 2 - 1.75, l / 2 + 1.75, 1.05);
  });
  p.on(P.B, P.B1, (q, l) => q.wall(WALL, 0, l, 0, H.top - 0.2, [], 0));
  p.on(P.B1, P.Q, (q, l) => {
    const xs = [2.12, 5.47, 8.82, 12.17, 15.52];
    base(q, l, [[3.7, 4.6, 0.75, 3.9], [8.82, 1.5, 0.2, 3.9, true], [12.17, 1.5, 0.8, 3.9], [15.52, 1.5, 0.8, 3.9]]);
    strip(q, l, { xs, kind: () => 1, right: true });
  });
  p.on(P.R, P.T, (q, l) => {
    const xs = [2.5, 5.62, 8.75, 11.87, 15];
    const pair = [19.3, 20.95];
    base(q, l, [[2.5, 1.4, 0.2, 3.9, true], [5.62, 2.2, 0.75, 3.9], [8.75, 2.2, 0.75, 3.9], [11.87, 1.5, 0.2, 3.9, true], [15, 1.5, 0.8, 3.9], [20.12, 3.6, 0.6, 3.9]]);
    q.on([0, 0], [16.6, 0], (r, w) => strip(r, w, { xs, kind: () => 1, left: true, right: true }));
    q.on([16.6, 0], [l, 0], (r, w) => strip(r, w, { xs: pair.map((x) => x - 16.6), kind: () => 2, left: true, right: true, w: 1.0 }));
    balcony(q, 18.2, 22.05, 1.0);
    // glass roof over the door
    q.quad('glass#8fa6a8', [1.2, 4.18, 1.5], [3.9, 4.18, 1.5], [3.9, 4.32, 0.05], [1.2, 4.32, 0.05]);
    q.quad('glass#8fa6a8', [3.9, 4.17, 1.5], [1.2, 4.17, 1.5], [1.2, 4.31, 0.05], [3.9, 4.31, 0.05]);
    for (const x of [1.2, 2.55, 3.9]) q.box(IRON, x - 0.025, x + 0.025, 4.12, 4.2, 0, 1.52, true);
    q.box(IRON, 1.18, 3.92, 4.1, 4.2, 1.48, 1.54, true);
  });
  // round corner: drawn flat and bent
  const f = new Part();
  const L = CORNER.r * CORNER.half;
  f.on([-L, 0], [L, 0], (q, l) => {
    const xs = [-1, 0, 1].map((i) => l / 2 + i * 2.34);
    const w = 1.14;
    const at = (lo: number, hi: number, k = w): Win[] => xs.map((x) => ({ x, w: k, lo, hi }));
    const cut = (g: Win[], d: number, u: number, e = 0): Win[] => g.map((o) => ({ ...o, w: o.w + d, hi: o.hi + u, lo: o.lo - e }));
    base(q, l, xs.map((x) => [x, 1.3, 0.8, 3.9]));
    const [m, a, b, c] = [at(H.mz, H.mz1), at(H.pi, H.pi1), at(H.up, H.up1), at(H.at, H.at1, 1.02)];
    q.wall(WALL, 0, l, H.key, H.c1 + 0.3, m, 0, 0.26);
    q.wall(WALL, 0, l, H.c1 + 0.3, 13.2, a, 0, 0.26);
    q.wall(WALL, 0, l, 13.2, 17.4, b, 0, 0.26);
    q.wall(WALL, 0, l, 17.4, H.tooth, c, 0, 0.26);
    rustic(q, WALL, 0, l, H.key1 + 0.02, H.c1 - 0.02, 0, cut(m, 0.7, 0.46, 0.14), { h: 0.41 });
    ashlar(q, LINE, 0, l, H.str1, H.tooth - 0.1, 0, cut(c, 0.2, 0.6));
    for (const [i, x] of xs.entries()) {
      glaze(q, K, x, w, H.mz, H.mz1, -0.2, 2, i); glaze(q, K, x, w, H.pi, H.pi1, -0.2, 2, i + 1); glaze(q, K, x, w, H.up, H.up1, -0.2, 2, i + 2); glaze(q, K, x, 1.02, H.at, H.at1, -0.2, 2, i + 3);
      mezz(q, TRIM, x, w, H.mz, H.mz1, 0.44);
      attic(q, TRIM, x, 1.02, H.at, H.at1);
      piano(q, TRIM, x, w, H.pi, H.pi1, i === 1 ? 2 : 0, { rise: 0.6 });
      upper(q, TRIM, x, w, H.up, H.up1, false);
    }
    // the ledges run round between the windows' hoods
    for (const y of [12.98, 17.1]) q.run([[0, 0], [l, 0]], [[0, y], [0.06, y + 0.03], [0.09, y + 0.09], [0.24, y + 0.11], [0.24, y + 0.2], [0.3, y + 0.28], [0, y + 0.34]], TRIM);
    q.run([[0, 0], [l, 0]], [[0, 14.08], [0.1, 14.12], [0.2, 14.18], [0.22, 14.28], [0, 14.3]], TRIM);
    // fruit and a shell on the middle gable
    garland(q, TRIM, l / 2 - 0.75, l / 2 + 0.75, 14.02, 0.3, 0.2, 0.12, 8);
    for (const s of [-1, 1] as const) curl(q, TRIM, l / 2 + s * 0.42, 13.95, 0.25, 0.22, s === 1 ? -1 : 1, 0.14, 1.4, 10);
    quoins(q, WALL, 0, 1, H.led + 0.1, 12.9, 0, 0.5, 0.34); quoins(q, WALL, l, -1, H.led + 0.1, 12.9, 0, 0.5, 0.34);
  });
  bend(p, f, CORNER.x, CORNER.z, CORNER.r, CORNER.mid, 0.5);
  // its balcony runs from quoin to quoin
  const g = new Part();
  const R = 1.0;
  const B = (CORNER.r + R) * (CORNER.half + 0.03);
  g.on([-B, 0], [B, 0], (q, l) => {
    q.run([[0, 0], [l, 0]], [[-1, 8.05], [0, 8.06], [0, 8.16], [0.08, 8.24], [0.08, 8.36], [0.13, 8.42], [0.13, 8.48], [-1, 8.5]], TRIM);
    const k = [0.2, l * 0.2, l * 0.4, l * 0.6, l * 0.8, l - 0.2];
    rail(q, STONE, 0.4, l - 0.4, 8.48, 9.72, -0.14, k);
  });
  bend(p, g, CORNER.x, CORNER.z, CORNER.r + R, CORNER.mid, 0.4);
  for (const t of [-0.96, -0.33, 0.33, 0.96]) { const a = CORNER.mid + t * CORNER.half; const b = new Part(); bracket(b, TRIM, 0, 8.06, 0.85, 0.34, 0.9); p.add(b, CORNER.x + Math.sin(a) * CORNER.r, 0, CORNER.z + Math.cos(a) * CORNER.r, a); }
}

/** cornices that run round the whole house, the strip on the eaves */
export function tops(p: Part): void {
  const all = LINE_ALL;
  // first cornice and the ledge the main floor stands on
  p.run(all, [[0, H.c1], [0.06, H.c1 + 0.02], [0.06, H.c1 + 0.17], [0.2, H.c1 + 0.2], [0.24, H.c1 + 0.26], [0.42, H.c1 + 0.28], [0.42, H.c1 + 0.42], [0.46, H.c1 + 0.44], [0.52, H.c1 + 0.56], [0.52, H.c1t], [0, H.c1t + 0.08]], TRIM);
  teeth(p, TRIM, all, H.c1 + 0.04, H.c1 + 0.17, 0.06, 0.17, 0.17);
  p.run(all, [[0, H.led - 0.06], [0.07, H.led - 0.03], [0.1, H.led + 0.02], [0.1, H.led + 0.08], [0, H.led + 0.12]], TRIM);
  // string under the top windows, not on the main front
  const parts: Pt2[][] = [[P.S0, P.S1], [P.N1, P.A, P.B, P.B1, ...ARC, P.T]];
  for (const c of parts) p.run(c, [[0, H.str], [0.05, H.str + 0.03], [0.05, H.str + 0.08], [0.17, H.str + 0.12], [0.19, H.str + 0.22], [0, H.str1]], TRIM);
  // main cornice: teeth, blocks, gutter
  const { tooth: t, block: b, cor: c, top } = H;
  p.run(all, [[0, t - 0.3], [0.05, t - 0.28], [0.05, t - 0.08], [0.1, t - 0.04], [0.1, t + 0.17], [0.24, t + 0.22], [0.28, t + 0.3], [0.28, c], [1.0, c + 0.01], [1.0, c + 0.3], [1.05, c + 0.32], [1.08, c + 0.42], [1.2, top - 0.1], [1.2, top], [0.2, top + 0.05], [-0.7, top + 0.08]], WALL);
  teeth(p, TRIM, all, t + 0.01, t + 0.17, 0.1, 0.21, 0.167);
  blocks(p, TRIM, all, b, c, 0.28, 0.92, 0.78, 0.3);
  // strip of scrollwork on the eaves with shells
  along(p, out(all, 0.5), (e, l, i) => {
    const y = top + 0.04;
    const q = new Part();
    crest(q, TRIM, 0, l, y, i === 2 ? 0.26 : 0.42, 0.5);
    const n = i === 2 ? 0 : Math.round(l / 3.3);
    for (let k = 1; k < n; k++) acroter(q, TRIM, (k * l) / n, y, 0.52, 0.72);
    if (i === 0 || i === 4) acroter(q, TRIM, i ? l - 0.7 : 0.7, y, 0.55, 1.05);
    if (i === 5) { acroter(q, TRIM, 0.7, y, 0.55, 1.05); acroter(q, TRIM, l - 0.6, y, 0.55, 0.9); }
    if (i !== 2) return void e.add(q, 0, 0, -0.5);
    for (const x of [0.75, l - 0.75]) acroter(q, TRIM, x, y, 0.55, 1.1);
    for (const x of [l / 2 - 5.22, l / 2 + 5.22]) acroter(q, TRIM, x, y, 0.55, 0.75);
    // pedestal of the group, which itself stands in sculptures.json
    q.box(TRIM, l / 2 - 1.75, l / 2 + 1.75, y, y + 0.42, -0.35, 0.75, true);
    q.box(TRIM, l / 2 - 1.85, l / 2 + 1.85, y + 0.42, y + 0.52, -0.42, 0.82, true);
    e.add(q, 0, 0, -0.5);
  });
}

/** roof planes [x, z, height] from the city's building model */
const STEEP: V3[][] = [
  [[292.3, 540.9, 23.1], [295.0, 548.2, 27.5], [296.0, 551.0, 27.5], [298.7, 547.7, 27.6], [298.4, 546.9, 27.6], [297.2, 543.6, 27.6]],
  [[297.2, 543.6, 27.6], [299.6, 539.0, 23.3], [292.3, 540.8, 23.2]],
  [[277.2, 555.0, 27.6], [283.6, 552.5, 27.6], [289.9, 550.1, 27.6], [295.0, 548.2, 27.6], [292.4, 541.1, 23.2], [286.96, 543.2, 23.2], [281.4, 545.4, 23.2], [275.1, 547.8, 23.2], [274.2, 550.4, 25.0]],
  [[263.9, 574.1, 23.2], [270.1, 576.2, 27.6], [274.6, 562.7, 27.6], [277.2, 555.0, 27.6], [274.2, 550.4, 25.0], [271.2, 551.7, 23.1], [267.6, 562.4, 23.1]],
  [[298.4, 546.9, 27.6], [298.7, 547.7, 27.6], [299.8, 546.4, 25.8], [301.4, 544.4, 23.2], [299.15, 538.3, 23.2], [297.2, 543.6, 27.6]],
  [[298.2, 550.1, 27.6], [298.9, 550.2, 28.0], [300.6, 549.6, 28.0], [305.5, 544.0, 24.1], [305.08, 543.02, 23.2], [301.4, 544.4, 23.2], [296.9, 550.0, 26.9]],
  [[302.1, 549.0, 27.9], [306.6, 560.7, 27.9], [310.0, 562.2, 25.4], [312.6, 562.9, 23.3], [309.0, 553.4, 23.3], [305.2, 543.4, 23.3], [300.6, 549.6, 28.0]],
  [[310.0, 563.7, 23.8], [312.7, 563.3, 23.2], [312.5, 562.5, 23.6], [306.6, 560.7, 27.9], [303.7, 561.8, 28.2], [302.9, 562.7, 27.6]],
  [[304.4, 566.9, 27.6], [305.3, 567.3, 27.2], [311.45, 570.8, 23.2], [309.1, 564.67, 23.2], [310.0, 563.7, 23.8], [302.9, 562.7, 27.6]],
  [[297.5, 576.1, 24.1], [304.6, 573.4, 24.1], [311.45, 570.8, 23.2], [305.3, 567.3, 27.2], [304.4, 566.9, 27.6], [304.0, 567.8, 27.2], [298.1, 570.0, 27.2], [298.6, 571.5, 26.3], [296.1, 572.5, 26.3]],
];
const SOFT: V3[][] = [
  [[301.3, 562.7, 27.8], [302.9, 559.0, 28.4], [300.5, 552.7, 28.4], [296.9, 551.1, 27.8]],
  [[302.9, 559.0, 28.4], [306.6, 560.7, 27.8], [302.1, 549.0, 27.8], [300.5, 552.7, 28.4]],
  [[306.6, 560.7, 27.8], [302.9, 559.0, 28.4], [301.3, 562.7, 27.8]],
  [[296.9, 551.1, 27.8], [300.5, 552.7, 28.4], [302.1, 549.0, 27.8]],
  [[280.4, 571.2, 26.3], [281.3, 573.4, 26.3], [284.2, 581.2, 26.3], [297.5, 576.1, 26.3], [296.1, 572.5, 26.3], [298.6, 571.5, 26.3], [297.4, 568.3, 26.3], [298.4, 568.0, 26.3], [297.2, 564.8, 26.3], [295.6, 565.4, 26.3], [284.7, 569.6, 26.3]],
  [[275.1, 578.0, 26.2], [276.5, 573.7, 26.2], [277.1, 572.0, 26.2], [275.3, 563.0, 26.2], [270.8, 576.5, 26.2]],
  [[296.0, 551.0, 27.0], [295.0, 548.2, 27.0], [292.2, 555.6, 21.6]],
  [[281.2, 560.1, 21.4], [292.0, 555.8, 21.4], [292.2, 555.6, 21.5], [295.0, 548.2, 27.4], [289.9, 550.1, 27.4], [283.6, 552.5, 27.4], [277.2, 555.0, 27.4]],
  [[270.4, 576.4, 26.6], [270.8, 576.5, 26.2], [275.3, 563.0, 26.2], [275.1, 562.1, 26.6], [281.2, 560.1, 21.4], [277.2, 555.0, 27.4], [274.6, 562.7, 27.4], [270.1, 576.2, 27.4]],
  [[295.6, 565.4, 24.2], [297.2, 564.8, 24.3], [298.4, 568.0, 26.1], [297.4, 568.3, 26.1], [298.1, 570.0, 27.2], [304.0, 567.8, 27.2], [297.1, 564.4, 24.0]],
  [[295.6, 565.4, 23.0], [296.8, 564.5, 23.8], [297.1, 564.4, 24.0], [304.0, 567.8, 27.2], [304.4, 566.9, 27.6], [302.9, 562.7, 27.6], [303.7, 561.8, 28.0], [301.3, 562.7, 27.6], [296.9, 551.1, 27.5], [292.0, 555.8, 23.0]],
  [[284.7, 569.6, 22.2], [281.2, 560.1, 22.2], [275.1, 562.1, 26.7]],
  [[277.1, 572.0, 26.4], [281.3, 573.4, 24.5], [280.4, 571.2, 24.7], [284.7, 569.6, 22.2], [275.1, 562.1, 26.7]],
];

export function roofs(p: Part): void {
  p.faces(STEEP, () => SLATE, 23, LEAD);
  p.faces(SOFT, () => SHEET, 21.2, LEAD);
  // iron cresting round the deck over the main front, gilt spikes at its corners
  const deck: V3[] = [[296.9, 27.85, 551.1], [301.3, 27.85, 562.7], [306.6, 27.95, 560.7], [302.1, 27.95, 549.0]];
  for (let i = 0; i < 4; i++) {
    const [a, b] = [deck[i], deck[(i + 1) % 4]];
    if (i) ironCrest(p, IRON, GOLD, a, b, 0.72);
    p.lathe(IRON, [[0.12, a[1]], [0.05, a[1] + 0.2], [0.05, a[1] + 0.8], [0.12, a[1] + 0.86], [0.035, a[1] + 1.0]], a[0], a[2], 8);
    p.lathe(GOLD, [[0.035, a[1] + 1.0], [0.14, a[1] + 1.2], [0.04, a[1] + 1.36], [0.07, a[1] + 1.5], [0.02, a[1] + 1.62], [0, a[1] + 2.25]], a[0], a[2], 8);
    p.limb(LEAD, a, b, 0.07, 0.07, 6);
  }
  // round windows to the square, seen beside the group
  const turn = Math.atan2(0.936, -0.353);
  for (const [x, z] of [[304.6, 551.2], [306.9, 557.2]]) { const q = new Part(); stamp(q, 'oculus', 0, 0, 0, (r) => {
    r.arc('#d9dcd8', 0, 0.62, 0.42, 0.62, -1.4, 0.34, 0, Math.PI * 2, 18);
    r.arc(LEAD, 0, 0.62, 0.0, 0.42, 0.02, 0.05, 0, Math.PI * 2, 16);
    r.pane({ x: 0, w: 0.62, lo: 0.32, hi: 0.94 }, 0.06, IRON, 2, 2, 0.04, GLASS);
    r.box('#d9dcd8', -0.6, 0.6, -0.3, 0.12, -1.4, 0.36, true);
    for (const s of [-1, 1] as const) curl(r, '#d9dcd8', s * 0.62, 0.22, 0.3, 0.2, s, 0.08, 1.3, 9);
    r.ball('#d9dcd8', [0, 1.34, 0.2], 0.12, 8);
  }); p.add(q, x, 26.0, z, turn); }
  // gabled dormers over both end pavilions
  for (const [x, z, a, y] of [[296.0, 540.6, Math.atan2(-0.35, -0.937), 24.0], [308.2, 570.4, Math.atan2(0.357, 0.934), 24.0]]) { const q = new Part();
    const s = '#dfdcd2';
    q.wall(s, -0.8, 0.8, 0, 1.35, [{ x: 0, w: 0.9, lo: 0.2, hi: 1.15 }], 0, 0.15);
    q.pane({ x: 0, w: 0.9, lo: 0.2, hi: 1.15 }, -0.13, SASH, 2, 1, 0.07, GLASS);
    for (const k of [-1, 1]) { q.box(s, k * 0.8 - 0.12, k * 0.8 + 0.12, -0.8, 1.35, -2.2, 0.06, true); q.box(s, k * 0.62 - 0.1, k * 0.62 + 0.1, 0.1, 1.2, 0, 0.08); }
    q.box(s, -0.8, 0.8, -0.8, 0.1, -0.5, 0.02);
    ledge(q, s, -0.95, 0.95, 0.05, [[0, 1.3], [0.12, 1.36], [0.16, 1.46], [0, 1.48]]);
    trace(q, s, [[-1.1, 1.46], [0, 1.95], [1.1, 1.46]], [[-0.1, 0], [-0.1, 0.16], [0, 0.22], [0.05, 0.22], [0.05, -0.1]]);
    q.tri(s, [-1.0, 1.46, 0.08], [1.0, 1.46, 0.08], [0, 1.92, 0.08]);
    q.up(LEAD, [-1.12, 1.48, 0.2], [0, 2.0, 0.2], [0, 2.0, -3]); q.up(LEAD, [-1.12, 1.48, 0.2], [0, 2.0, -3], [-1.12, 1.48, -2.2]);
    q.up(LEAD, [1.12, 1.48, 0.2], [0, 2.0, 0.2], [0, 2.0, -3]); q.up(LEAD, [1.12, 1.48, 0.2], [0, 2.0, -3], [1.12, 1.48, -2.2]);
    p.add(q, x, y, z, a);
  }
  // flat windows in the slope to the side street and the Ring
  for (const [x, z, h, a] of [[272.2, 555.6, 25.2, 1.9], [271.2, 558.3, 25.1, 1.9], [270.5, 561, 25.2, 1.9], [269.6, 563.2, 25.2, 1.9], [268.6, 565.8, 25.2, 1.9], [267.6, 569, 25.3, 1.9], [280.4, 547.6, 24.8, 0.35], [290.2, 543.8, 24.8, 0.35]]) {
    const q = new Part();
    const t = a > 1 ? 0.62 : 0.6;
    const g = (u: number, v: number, d: number): V3 => [u, d + v * Math.sin(t), -v * Math.cos(t)];
    q.quad(LEAD, g(-0.46, -0.62, 0.1), g(0.46, -0.62, 0.1), g(0.46, 0.62, 0.1), g(-0.46, 0.62, 0.1));
    q.quad('sky#71869a', g(-0.36, -0.52, 0.13), g(0.36, -0.52, 0.13), g(0.36, 0.52, 0.13), g(-0.36, 0.52, 0.13));
    p.add(q, x, h + 0.12, z, a > 1 ? Math.atan2(-0.947, -0.321) : Math.atan2(-0.367, -0.93));
  }
  dome(p);
  court(p);
  // stacks, vents and the machines on the flat part
  p.box('#cdc7ba', 283.9, 284.6, 26, 28.2, 551.2, 552.4, true);
  p.limb('#b6bab8', [281.9, 27, 552.4], [281.9, 29.6, 552.4], 0.16, 0.16, 8);
  p.plant(293.3, 568.4, 26.35, 2.6, 2.2, -0.37, 2, 2, 1.1);
  p.plant(296.6, 566.2, 26.35, 0.9, 1.6, -0.37, 1, 2, 1.0);
  for (const [x, z] of [[289.4, 566.2], [291.8, 565.4]]) { p.box('#c9c4b6', x - 0.35, x + 0.35, 26.3, 27.9, z - 0.3, z + 0.3, true); p.box('#aaa595', x - 0.42, x + 0.42, 27.9, 28.02, z - 0.37, z + 0.37, true); }
}

/** copper dome over the round corner with raised seams and a lantern */
function dome(p: Part): void {
  const [x, z] = [274.15, 550.4];
  const q = new Part();
  const n = 24;
  const line: Pt2[] = [[2.62, 23.4], [2.62, 24.02], [2.72, 24.06], [2.72, 24.2], [2.5, 24.28]];
  for (let i = 0; i <= 9; i++) { const a = (i / 9) * 1.33; line.push([2.48 * Math.cos(a), 24.34 + 3.15 * Math.sin(a)]); }
  turned(q, GREEN, line, 0, 0, n, Math.PI * 2);
  q.detail(0.08, () => { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; for (let j = 5; j + 1 < line.length; j++) q.limb(RIB, [Math.sin(a) * line[j][0], line[j][1], Math.cos(a) * line[j][0]], [Math.sin(a) * line[j + 1][0], line[j + 1][1], Math.cos(a) * line[j + 1][0]], 0.035, 0.035, 4); } });
  // lantern: drum with scrolls, cap, vane
  turned(q, GREEN, [[0.7, 27.35], [0.74, 27.45], [0.62, 27.52], [0.5, 27.6], [0.5, 28.3], [0.62, 28.36], [0.72, 28.42], [0.72, 28.52], [0.5, 28.62], [0.3, 28.86], [0.2, 29.05], [0.1, 29.15], [0.14, 29.25], [0.05, 29.35]], 0, 0, 14, Math.PI * 2);
  for (let i = 0; i < 6; i++) { const r = new Part(); r.box(RIB, -0.05, 0.05, 27.6, 28.3, 0.48, 0.6); curl(r, RIB, 0, 27.72, 0.56, 0.12, 1, 0.06, 1.3, 8); q.add(r, 0, 0, 0, (i * Math.PI) / 3); }
  q.limb(IRON, [0, 29.3, 0], [0, 31.4, 0], 0.03, 0.012, 5);
  q.ball(GOLD, [0, 29.75, 0], 0.09, 8);
  q.detail(0.1, () => { q.box(IRON, -0.32, 0.32, 30.2, 30.23, -0.012, 0.012, true); q.box(IRON, -0.012, 0.012, 30.2, 30.23, -0.32, 0.32, true); q.prism(IRON, [[0.03, 30.8], [0.4, 30.74], [0.4, 31.0], [0.03, 31.0]], -0.01, 0.01); });
  p.add(q, x, 0, z);
}

/** courtyard with a glass roof over its lower floors, party walls */
function court(p: Part): void {
  const c: Pt2[] = [[295.64, 565.42], [292.0, 555.83], [281.2, 560.07], [284.7, 569.6]];
  const top = [23.0, 21.4, 22.2, 26.3];
  const plain = '#d9d2c2';
  c.forEach((a, i) => p.on(c[(i + 1) % 4], a, (q, l) => {
    const h = top[i];
    const n = Math.max(2, Math.round(l / 2.7));
    const xs = Array.from({ length: n }, (_, k) => ((k + 0.5) * l) / n);
    for (const [y0, y1, lo, hi] of [[12.6, 16.6, 13.9, 15.9], [16.6, h, 17.5, 19.2]]) {
      const w: Win[] = xs.map((x) => ({ x, w: 1.1, lo, hi }));
      q.wall(plain, 0, l, y0, y1, w, 0, 0.2);
      for (const [k, o] of w.entries()) { q.pane(o, -0.16 - 0.002 * k, SASH, 2, 0, 0.07, GLASS); trace(q, '#e4decf', [[o.x - 0.55, lo], [o.x - 0.55, hi], [o.x + 0.55, hi], [o.x + 0.55, lo]], [[0, 0], [0, 0.05], [0.13, 0.05], [0.13, 0]]); q.box('#e4decf', o.x - 0.75, o.x + 0.75, lo - 0.12, lo, 0, 0.12); }
    }
    q.run([[0, 0], [l, 0]], [[0, h - 0.4], [0.1, h - 0.34], [0.12, h - 0.2], [0.25, h - 0.08], [0.25, h], [-0.2, h + 0.02]], '#e4decf');
    q.run([[0, 0], [l, 0]], [[0, 16.5], [0.08, 16.54], [0.08, 16.66], [0, 16.7]], '#e4decf');
  }));
  p.volume(c, 12.5, 12.9, '#8f9491', null);
  // glass ridge over the banking hall
  p.on([284.6, 565.6], [292.4, 562.55], (q, l) => {
    for (const s of [0, 1]) { const g: V3[] = s ? [[l, 12.95, -2.4], [0, 12.95, -2.4], [0, 14.1, 0], [l, 14.1, 0]] : [[0, 12.95, 2.4], [l, 12.95, 2.4], [l, 14.1, 0], [0, 14.1, 0]]; q.quad('sky#7c8f97', g[0], g[1], g[2], g[3]); for (let i = 0; i <= 10; i++) q.limb('#5d6668', [(i * l) / 10, 12.98, s ? -2.4 : 2.4], [(i * l) / 10, 14.13, 0], 0.03, 0.03, 4); }
    for (const x of [0, l]) { const t: V3[] = [[x, 12.95, 2.4], [x, 12.95, -2.4], [x, 14.1, 0]]; q.tri('#aab0ae', t[0], t[1], t[2]); q.tri('#aab0ae', t[1], t[0], t[2]); }
    q.limb('#5d6668', [0, 14.12, 0], [l, 14.12, 0], 0.05, 0.05, 5);
  });
  // walls against the neighbours
  const party: Pt2[] = [P.T, [275.07, 578.0], [277.08, 571.98], [281.28, 573.39], [284.24, 581.21], [297.51, 576.14], P.S0];
  for (let i = 0; i + 1 < party.length; i++) p.on(party[i], party[i + 1], (q, l) => q.wall('#cbc3b2', 0, l, 0, i ? 24.2 : 23.2, [], 0));
}


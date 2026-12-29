import * as THREE from 'three';
import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part, type V3, type Win } from '../heroes/iconicKit';
import { mask, palmette } from '../heroes/ringOrnament';
import { archivolt, spot } from './arkaden/kit';
import { arabesque, bricks, escutcheon, stack, turn, type Survey } from './einzelhaus/kit';
import { snug } from './einzelhaus/snug';
import { bevel, blocks, bracket, clearStamps, stamp, teeth, voussoirs } from './palais-ephrussi/kit';
import { BELT, BRICK, cellar, DARK, eaves, EAVES, fan, drops, GLASS, glazing, HW, JOINT, leafBand, LEVELS, lining, lowArch, main, quoin, SLATE, STONE, topWin, trophyStrip, TRIM, upper, WHITE, win, ZINC } from './wipplingerstrasse-28/order';
import { AXIS, mirror, tower } from './wipplingerstrasse-28/tower';
import * as survey from './wipplingerstrasse-28/survey';

/**
 * Wipplingerstraße 28, corner of the Hohenstaufengasse.
 * Plan, eaves and roof planes: Vienna's building model; dormers and roof covering: orthophoto of 2025 (data.wien.gv.at). Fronts and tower:
 * "Wipplinger Straße 28 - 1" (2019) and "Haus-Wipplingerstraße 28-01" on Wikimedia Commons; axes and heights were measured in the
 * former through a camera fitted to the surveyed plan. The far half of the Hohenstaufengasse front is seen at a sharp angle only.
 */
interface Front { a: Pt2; b: Pt2; axes: number[]; strips: number[]; high: Pt2[]; gate: number | null; top: number; drop: (x: number) => number }
const [SA, SB, NA, NB, IN]: Pt2[] = [[-160.51, -786.61], [-120.67, -760.22], [-128.23, -821.65], [-160.44, -799.39], [-156.17, -793.18]];
const [SL, NL] = [47.8, 39.15];
const S: Front = { a: SA, b: SB, axes: [2.94, 7.3, 10.3, 13.25, 16.2, 20.6, 24, 27.4, 31.8, 34.75, 37.7, 40.7, 45.06], strips: [0.5, 5.35, 18.0, 30.0, 42.45, 47.3], high: [[0, 5.85], [17.5, 30.5], [41.95, 47.8]], gate: 24, top: 32.35, drop: () => 0 };
// eleven dormers in the photograph from the air stand over the axes of this front; the street falls 2.6 m along it
const N: Front = { a: NA, b: NB, axes: [2.94, ...Array.from({ length: 9 }, (_, i) => NL / 2 + (i - 4) * 2.98), NL - 2.94], strips: [0.5, 5.35, NL - 5.35, NL - 0.5], high: [[0, 5.85], [NL - 5.85, NL]], gate: null, top: 32.95, drop: (x) => 0.6 + (1 - x / NL) * 2.6 };
/** sill of a cellar window: the app draws what lies below 0.36 m down to the street, so a sill in that zone sinks with it */
const sill = (d: number): number => (1.6 - d > 0.4 ? 1.6 - d : (1.6 + 1.25 * d) / (1 + 6.25 * d));

function front(p: Part, l: number, f: Front): void {
  const gated = (x: number): boolean => f.gate !== null && Math.abs(x - f.gate) < 1.5;
  const strip = (i: number): Pt2 => [f.strips[i] - 0.5, f.strips[i] + 0.5];
  const open = f.axes.filter((x) => !gated(x));
  const runs: Pt2[] = f.gate === null ? [[0, l]] : [[0, f.gate - 1.75], [f.gate + 1.75, l]];
  for (const [a, b] of runs) {
    const xs = open.filter((x) => x > a && x < b);
    // cellar storey: brown blocks over a rolled foot
    const lows = xs.map((x) => win(x, [f.drop(x) ? sill(f.drop(x)) : 1.62, 2.79], 0.96));
    p.wall(STONE, a, b, 0, 2.95, lows.map((w) => ({ ...w, hi: 2.95 })), 0, 0.36);
    p.wall(STONE, a, b, 2.95, 3.45, [], 0, 0);
    for (const w of lows) cellar(p, w.x, w.lo);
    const cut = lows.map((w) => ({ ...w, lo: 0, w: 1.02 }));
    blocks(p, STONE, a + 0.01, b - 0.01, 1.68, 3.36, 0.56, 0, 0.05, { wins: [...cut, ...lows.map((w) => ({ ...w, w: 1.5, lo: 2.7, hi: 3.4 }))], len: 1.1 });
    if (f.drop(0)) for (const [u, v] of between(a, b, cut)) p.box(STONE, u + 0.02, v - 0.02, 0.32, 1.6, 0, 0.04);
    else {
      p.box(DARK, a, b, 0, 1.46, 0, 0.1);
      p.run([[a, 0.1], [b, 0.1]], [[0, 1.4], [0.06, 1.43], [0.07, 1.52], [0, 1.6], [-0.1, 1.64]], DARK);
      for (const x of xs) { p.box('#23282b', x + 0.5, x + 1.0, 1.02, 1.36, 0.09, 0.105); }
    }
    // white courses with the arched windows
    const one = xs.map((x) => win(x, LEVELS.ground, HW * 2, true));
    p.wall(WHITE, a, b, 3.4, 9.0, one, 0, 0.32);
    blocks(p, WHITE, a + 0.01, b - 0.01, 3.7, 7.62, 0.49, 0, 0.075, { wins: one.map((w) => ({ ...w, w: 1.12, arch: false, hi: 6.56 })), arches: one.map((w) => ({ x: w.x, y: 7.1 - HW, r: HW + 0.45 })), len: 2.4 });
    for (const w of one) { glazing(p, w); lowArch(p, w.x); }
  }
  // moulded top of the arcade, smooth band with block courses on the strips
  for (const [a, b] of runs) { p.run([[a, 0], [b, 0]], [[0, 3.4], [0.08, 3.44], [0.08, 3.52], [0.15, 3.58], [0.15, 3.66], [0, 3.72]], DARK); p.run([[a, 0], [b, 0]], [[0, 7.62], [0.05, 7.65], [0.1, 7.74], [0.1, 7.8], [0, 7.86]], TRIM); }
  for (const x of f.strips) for (const y of [7.92, 8.42]) bevel(p, WHITE, [[x - 0.49, y], [x + 0.49, y], [x + 0.49, y + 0.46], [x - 0.49, y + 0.46]], 0, 0.07, 0.03);
  if (f.gate !== null) portal(p, f.gate);
  // low storey: bossed blocks, wedges, strings of drops; one window in each wing is a wide one
  const wide = (x: number): boolean => f.gate !== null && (Math.abs(x - 7.3) < 0.1 || Math.abs(x - 40.7) < 0.1);
  const two = f.axes.map((x) => win(x, LEVELS.mezzanine, wide(x) ? 1.9 : HW * 2));
  p.wall(WHITE, 0, l, 9.0, 13.0, two, 0, 0.32);
  blocks(p, WHITE, 0.01, l - 0.01, 9.4, 12.5, 0.387, 0, 0.075, { wins: [...two.map((w) => ({ ...w, w: w.w + 0.12, hi: 11.95 })), ...two.map((w) => ({ ...w, w: w.w + 0.7, lo: 11.8, hi: 12.6 }))], len: 1.0 });
  for (const w of two) {
    if (w.w > 1.5) { for (const s of [-1, 1]) glazing(p, { ...w, x: w.x + s * 0.5, w: 0.88 }); p.box(TRIM, w.x - 0.07, w.x + 0.07, w.lo, w.hi, -0.3, -0.05); } else glazing(p, w);
    fan(p, w.x, 11.9, w.w > 1.5 ? 0.9 : HW);
    for (const s of [-1, 1]) { const c = w.x + s * (w.w / 2 + 0.2); drops(p, c, 11.0, 11.8, 0.08); drops(p, c, 10.0, 10.7, 0.08); }
  }
  for (const x of f.strips) quoin(p, x - 0.5, x + 0.5, 9.4, 12.5, 0.04);
  // two storeys of brick between the strips
  const three = f.axes.map((x) => win(x, LEVELS.main, HW * 2, true));
  const four = f.axes.map((x) => win(x, LEVELS.upper));
  const five = f.axes.map((x) => win(x, LEVELS.top, 0.98));
  p.wall(BRICK, 0, l, 13.0, 18.8, three, 0, 0.3);
  p.wall(BRICK, 0, l, 18.8, 23.1, four, 0, 0.3);
  p.wall(BRICK, 0, l, 23.1, 27.4, five, 0, 0.3);
  const fields = f.strips.slice(0, -1).map((_, i): Pt2 => [strip(i)[1], strip(i + 1)[0]]);
  const covered = [...three.map((w) => ({ ...w, w: 1.9, lo: 13, hi: 17.6 })), ...four.map((w) => ({ ...w, w: 1.55, lo: 18.9, hi: 22.6 })), ...five.map((w) => ({ ...w, w: 1.8, lo: 23.9, hi: 26.2 }))];
  for (const [a, b] of fields) { bricks(p, BRICK, JOINT, a, b, 13.05, 23.05, 0, covered); bricks(p, BRICK, JOINT, a, b, 23.95, 26.1, 0, covered); }
  for (const x of f.axes) { main(p, x); upper(p, x); topWin(p, x); }
  for (const w of [...three, ...four, ...five]) { glazing(p, w, -0.28); lining(p, w); }
  for (const x of f.strips) {
    p.box(WHITE, x - 0.54, x + 0.54, 13.0, 14.1, 0, 0.17); p.run([[x - 0.54, 0], [x - 0.54, 0.17], [x + 0.54, 0.17], [x + 0.54, 0]], [[0, 14.06], [0.04, 14.1], [0.04, 14.2], [-0.06, 14.26]], TRIM);
    quoin(p, x - 0.5, x + 0.5, 14.2, 22.95);
    trophyStrip(p, x);
  }
  // frieze with plain fields
  p.box(TRIM, 0, l, 26.2, 27.3, 0, 0.03);
  for (const [a, b] of f.high.length > 2 ? [[0, 17.5], [17.5, 30.5], [30.5, l]] : [[0, l]]) eaves(p, a, b, f.strips.filter((x) => x > a && x < b));
  leafBand(p, 0, l, 0.02);
  attic(p, l, f);
}
/** what is left of a stretch between openings */
const between = (a: number, b: number, holes: Win[]): Pt2[] => { const e = [a, ...holes.flatMap((w) => [w.x - w.w / 2, w.x + w.w / 2]), b]; return Array.from({ length: e.length / 2 }, (_, i): Pt2 => [e[2 * i], e[2 * i + 1]]).filter(([u, v]) => v - u > 0.1); };

/** over the eaves: white pavilions with brick panels at the ends and in the middle, slate with round zinc dormers between, small half-round lights before it */
function attic(p: Part, l: number, f: Front): void {
  const [y, z, y1] = [27.95, -0.3, f.top];
  const slope = (v: number): number => z - 0.1 - (0.55 * (v - y)) / (y1 - y);
  const low: Pt2[] = f.high.slice(0, -1).map((h, i): Pt2 => [h[1], f.high[i + 1][0]]);
  for (const [a, b] of low) {
    p.quad(SLATE, [a, y, slope(y)], [b, y, slope(y)], [b, y1, slope(y1)], [a, y1, slope(y1)]);
    p.box(ZINC, a, b, y - 0.8, y + 0.22, z - 0.4, z + 0.06);
    p.run([[a, slope(y1)], [b, slope(y1)]], [[0.02, y1 - 0.16], [0.09, y1 - 0.1], [0.09, y1 + 0.02], [0, y1 + 0.1], [-0.3, y1 + 0.2]], ZINC);
  }
  const inside = (x: number): boolean => f.high.some(([a, b]) => x > a && x < b);
  for (const x of f.axes) {
    stamp(p, `half${inside(x)}`, x, y, z, (q) => {
      const w: Win = { x: 0, w: 1.1, lo: 0.75, hi: 1.3, arch: true };
      if (!inside(x)) { q.wall(TRIM, -0.78, 0.78, 0, 1.32, [w], 0.05, 0.16); for (const s of [-1, 1]) q.box(TRIM, s * 0.7 - 0.08, s * 0.7 + 0.08, 0, 0.78, 0, 0.12); q.arc(TRIM, 0, 0.75, 0.55, 0.8, -0.5, 0.09, 0, Math.PI, 14); q.arc(ZINC, 0, 0.75, 0.78, 0.86, -0.7, 0.13, 0, Math.PI, 14); }
      q.pane(w, inside(x) ? 0.02 : -0.08, '#e9e6dd', 1, 0, 0.05, GLASS);
      for (let i = 1; i < 5; i++) { const a = (i / 5) * Math.PI; q.limb('#e9e6dd', [0, 0.76, inside(x) ? 0.05 : -0.05], [Math.cos(a) * 0.53, 0.76 + Math.sin(a) * 0.53, inside(x) ? 0.05 : -0.05], 0.018, 0.018, 4); }
      archivolt(q, TRIM, 0, 0.75, [[0.55, 0.64, 0.1], [0.64, 0.76, 0.14]], 0, 0, Math.PI, 14);
      q.box(TRIM, -0.8, 0.8, 0.62, 0.75, 0, 0.16);
    });
    if (inside(x)) continue;
    stamp(p, `zinc${y1}`, x, y1 - 2.35, slope(y1 - 2.35), (q) => {
      const w: Win = { x: 0, w: 0.8, lo: 0.3, hi: 1.55, arch: true };
      q.wall(ZINC, -0.56, 0.56, 0, 1.2, [{ ...w, hi: 1.2, arch: false }], 0.12, 0.2);
      q.pane(w, 0.0, '#e4e2da', 2, 0, 0.06, GLASS);
      q.arc(ZINC, 0, 1.15, 0.4, 0.58, -0.7, 0.14, 0, Math.PI, 14); q.arc('metal#707b78', 0, 1.15, 0.56, 0.68, -0.75, 0.22, 0, Math.PI, 14);
      for (const s of [-1, 1]) q.quad(ZINC, ...((s < 0 ? [[-0.56, 0, -0.5], [-0.56, 0, 0.12], [-0.56, 1.2, 0.12], [-0.56, 1.2, -0.5]] : [[0.56, 0, 0.12], [0.56, 0, -0.5], [0.56, 1.2, -0.5], [0.56, 1.2, 0.12]]) as [V3, V3, V3, V3]));
      q.box(ZINC, -0.64, 0.64, 0.18, 0.3, 0, 0.2);
    });
  }
  for (const [a, b] of f.high) {
    p.wall(WHITE, a, b, y - 0.8, y1, [], z, 0);
    const end = (x: number, s: number): void => { const q: V3[] = [[x, y - 0.8, z], [x, y - 0.8, z - 1.2], [x, y1 + 0.3, z - 1.2], [x, y1, z]]; if (s < 0) q.reverse(); p.quad(WHITE, q[0], q[1], q[2], q[3], 0.93); };
    end(a, -1); end(b, 1);
    p.run([[a, z - 0.9], [a, z], [b, z], [b, z - 0.9]], [[0, y1 - 0.5], [0.05, y1 - 0.46], [0.05, y1 - 0.32], [0.16, y1 - 0.24], [0.24, y1 - 0.1], [0.24, y1], [-0.1, y1 + 0.12], [-0.7, y1 + 0.42]], [TRIM, TRIM, TRIM, TRIM, TRIM, TRIM, ZINC]);
    p.box(TRIM, a, b, y, y + 0.3, z, z + 0.08);
    // brick panels between the half-round lights
    const xs = f.axes.filter((x) => x > a && x < b);
    const cuts = [a, ...xs, b];
    for (let i = 0; i + 1 < cuts.length; i++) {
      const [u, v] = [cuts[i] + (i ? 1.05 : 0.45), cuts[i + 1] - (i + 2 < cuts.length ? 1.05 : 0.45)];
      if (v - u < 0.35) continue;
      const [lo, hi] = [y + 0.6, y1 - 0.8];
      p.flat(BRICK, u, v, lo, hi, z + 0.012); bricks(p, BRICK, JOINT, u, v, lo, hi, z + 0.012);
      for (const [c, d, e, g] of [[u - 0.1, v + 0.1, lo - 0.1, lo], [u - 0.1, v + 0.1, hi, hi + 0.1], [u - 0.1, u, lo, hi], [v, v + 0.1, lo, hi]]) p.box(TRIM, c, d, e, g, z, z + 0.06);
    }
    for (const x of xs) { p.box(TRIM, x - 0.95, x + 0.95, y + 1.55, y + 1.67, z, z + 0.1); arabesque(p, TRIM, x, (y + 1.75 + y1 - 0.6) / 2, z + 0.01, 1.5, y1 - 0.62 - y - 1.8, 0.06); }
  }
}

/** main gate in brown stone: pilasters on high feet, arch with a carved face, entablature and cornice up to the first belt */
function portal(p: Part, x: number): void {
  const [r, spring, z] = [1.0, 5.75, 0.26];
  const door: Win = { x, w: 2 * r, lo: 0.9, hi: spring + r, arch: true };
  p.wall(STONE, x - 1.75, x + 1.75, 0, 9.0, [door], z, 0.7);
  for (const s of [-1, 1]) p.quad(STONE, ...((s < 0 ? [[x - 1.75, 0, 0], [x - 1.75, 0, z], [x - 1.75, 9, z], [x - 1.75, 9, 0]] : [[x + 1.75, 0, z], [x + 1.75, 0, 0], [x + 1.75, 9, 0], [x + 1.75, 9, z]]) as [V3, V3, V3, V3]));
  archivolt(p, STONE, x, spring, [[r, r + 0.1, 0.05], [r + 0.1, r + 0.22, 0.1]], z, 0, Math.PI, 22);
  voussoirs(p, DARK, x, spring, r + 0.24, r + 0.5, 5, z, 0.05, 99, 0.18);
  bevel(p, STONE, [[x - 0.15, spring + r - 0.06], [x + 0.15, spring + r - 0.06], [x + 0.24, spring + r + 0.62], [x - 0.24, spring + r + 0.62]], z, 0.26, 0.03);
  mask(p, STONE, x, spring + r + 0.34, z + 0.22, 0.52, true);
  for (const s of [-1, 1]) {
    const c = x + s * 1.44;
    p.box(STONE, c - 0.34, c + 0.34, 0, 2.3, 0, z + 0.36); p.run([[c - 0.34, 0], [c - 0.34, z + 0.36], [c + 0.34, z + 0.36], [c + 0.34, 0]], [[0, 2.24], [0.06, 2.28], [0.08, 2.4], [0, 2.48], [-0.1, 2.5]], DARK); p.run([[c - 0.34, 0], [c - 0.34, z + 0.36], [c + 0.34, z + 0.36], [c + 0.34, 0]], [[0.1, 0], [0.1, 1.2], [0.03, 1.32], [0, 1.34]], DARK);
    p.prism(STONE, [[c - 0.24, 2.48], [c + 0.24, 2.48], [c + 0.29, 7.0], [c - 0.29, 7.0]], 0, z + 0.24);
    p.run([[c - 0.3, 0], [c - 0.3, z + 0.24], [c + 0.3, z + 0.24], [c + 0.3, 0]], [[-0.04, 6.9], [0.04, 6.94], [0.04, 7.02], [0, 7.06], [0.05, 7.16], [0.12, 7.28], [0.12, 7.38], [0, 7.4]], STONE);
    p.detail(0.06, () => { for (let i = 0; i < 5; i++) p.box(DARK, c - 0.18 + i * 0.09 - 0.018, c - 0.18 + i * 0.09 + 0.018, 3.1, 6.5, z + 0.24, z + 0.262); });
    palmette(p, STONE, c, 6.62, z + 0.24, 0.4, 0.34, 0.07, 7);
    // carved corner beside the arch
    arabesque(p, STONE, x + s * 0.9, 6.96, z + 0.01, 0.46, 0.6, 0.07);
  }
  // entablature
  const path: Pt2[] = [[x - 1.8, 0], [x - 1.8, z + 0.3], [x + 1.8, z + 0.3], [x + 1.8, 0]];
  p.box(STONE, x - 1.8, x + 1.8, 7.38, 8.7, 0, z + 0.3);
  p.run(path, [[0, 7.38], [0.03, 7.4], [0.03, 7.56], [0.07, 7.6], [0.07, 7.7], [0, 7.74]], STONE);
  p.run(path, [[0, 8.5], [0.06, 8.54], [0.06, 8.66], [0.4, 8.7], [0.42, 8.84], [0.5, 8.98], [0.5, 9.06], [-0.5, 9.24]], [STONE, STONE, STONE, STONE, STONE, STONE, ZINC]);
  teeth(p, STONE, path, 8.54, 8.68, 0.06, 0.34, 0.3);
  for (const s of [-1, 1]) { bracket(p, STONE, x + s * 1.44, 7.78, 8.54, z + 0.3, 0.3, 0.3); arabesque(p, STONE, x + s * 0.68, 8.12, z + 0.31, 0.9, 0.46, 0.06); }
  escutcheon(p, STONE, x, 8.12, z + 0.31, 0.5, 0.66);
  // oak gate, two wings; fanlight behind iron
  const [d, OAK, LITE] = [z - 0.62, '#4d3524', '#5e4330'];
  p.pane({ x, w: 2 * r, lo: spring - 0.6, hi: spring + r, arch: true }, d, OAK, 2, 0, 0.09, GLASS);
  p.detail(0.03, () => { for (let i = 1; i < 10; i++) { const a = (i / 10) * Math.PI; p.limb('#222526', [x + Math.cos(a) * 0.25, spring + Math.sin(a) * 0.25, d + 0.1], [x + Math.cos(a) * 0.95, spring + Math.sin(a) * 0.95, d + 0.1], 0.013, 0.013, 4); } });
  p.box(OAK, x - r, x + r, spring - 0.8, spring - 0.55, d, d + 0.18);
  p.box(OAK, x - r, x + r, 0.9, spring - 0.78, d - 0.05, d);
  for (const s of [-1, 1]) for (const [a, b] of [[1.05, 1.95], [2.1, 3.5], [3.65, 4.8]]) { const c = x + s * 0.5; p.box(LITE, c - 0.4, c + 0.4, a, b, d, d + 0.04); bevel(p, OAK, [[c - 0.32, a + 0.08], [c + 0.32, a + 0.08], [c + 0.32, b - 0.08], [c - 0.32, b - 0.08]], d + 0.04, 0.05, 0.05); }
  p.box(OAK, x - 0.06, x + 0.06, 0.9, spring - 0.78, d, d + 0.12);
  p.detail(0.03, () => p.limb('metal#c0a56a', [x + 0.14, 1.9, d + 0.14], [x + 0.14, 2.2, d + 0.14], 0.016, 0.016, 6));
  p.volume([[x - 1.2, z + 0.55], [x + 1.2, z + 0.55], [x + 1.2, z - 0.8], [x - 1.2, z - 0.8]], 0, 0.9, '#aaa08c', '#a0957f');
}

/** narrow piece between front and tower, drawn left of x = 0 and 0.3 m back; it ends under the belt of the top storey */
function link(p: Part): void {
  const [a, z] = [-3.95, -0.3];
  const q = new Part();
  const x = -2.0 - a;
  const l = -a;
  const base = win(x, [1.62, 2.79], 0.96);
  q.wall(STONE, 0, l, 0, 2.95, [{ ...base, hi: 2.95 }], 0, 0.36); q.wall(STONE, 0, l, 2.95, 3.45, [], 0, 0); cellar(q, x, 1.62);
  blocks(q, STONE, 0.01, l, 1.68, 3.36, 0.56, 0, 0.05, { wins: [{ ...base, w: 1.02 }, { ...base, w: 1.5, lo: 2.7, hi: 3.4 }], len: 1.1 });
  q.box(DARK, 0, l, 0, 1.46, 0, 0.1); 
  const one = win(x, LEVELS.ground, HW * 2, true);
  q.wall(WHITE, 0, l, 3.4, 9.0, [one], 0, 0.32); glazing(q, one); lowArch(q, x);
  blocks(q, WHITE, 0.01, l, 3.7, 7.62, 0.49, 0, 0.075, { wins: [{ ...one, w: 1.12, arch: false, hi: 6.56 }], arches: [{ x, y: 7.1 - HW, r: HW + 0.45 }], len: 2.4 });
  for (const y of [7.92, 8.42]) bevel(q, WHITE, [[0.01, y], [1.0, y], [1.0, y + 0.46], [0.01, y + 0.46]], 0, 0.07, 0.03);
  const two = win(x, LEVELS.mezzanine);
  q.wall(WHITE, 0, l, 9.0, 13.0, [two], 0, 0.32); glazing(q, two); fan(q, x, 11.9);
  blocks(q, WHITE, 0.01, l, 9.4, 12.5, 0.387, 0, 0.075, { wins: [{ ...two, w: 1.2, hi: 11.95 }, { ...two, w: 1.78, lo: 11.8, hi: 12.6 }], len: 1.0 });
  const [three, four] = [win(x, LEVELS.main, HW * 2, true), win(x, LEVELS.upper)];
  q.wall(BRICK, 0, l, 13.0, 18.8, [three], 0, 0.3); q.wall(BRICK, 0, l, 18.8, 23.1, [four], 0, 0.3); q.wall(TRIM, 0, l, 23.1, 24.0, [], 0, 0);
  bricks(q, BRICK, JOINT, 1.0, l, 13.05, 23.05, 0, [{ ...three, w: 1.9, lo: 13, hi: 17.6 }, { ...four, w: 1.55, lo: 18.9, hi: 22.6 }]);
  for (const w of [three, four]) { glazing(q, w, -0.28); lining(q, w); }
  main(q, x); upper(q, x); quoin(q, 0, 1.0, 13.0, 22.95); leafBand(q, 0, l, 0.02);
  p.add(q, a, 0, z);
  // courses round the corner and back to the tower
  const path: Pt2[] = [[a, z - 0.9], [a, z], [0, z]];
  const back = new Part();
  back.wall(STONE, 0, 0.9, 0, 3.45, [], 0, 0); back.wall(WHITE, 0, 0.9, 3.45, 24.0, [], 0, 0);
  for (const [y0, y1, h] of [[3.7, 7.62, 0.49], [9.4, 12.5, 0.387], [13.0, 22.95, 0.42]]) blocks(back, WHITE, 0.0, 0.89, y0, y1, h, 0, 0.07, { len: 2 });
  p.add(back, a, 0, z - 0.9, -Math.PI / 2);
  for (const [prof, m] of LOW) p.run(path, prof, m);
  p.run(path, BELT, TRIM);
  p.volume([[a, z], [0.0, z], [0.0, -7.2], [a, -4]], 23.6, 23.9, 'seam#8f9997', null);
}
/** courses of the lower storeys that front and link share */
const LOW: Array<[Pt2[], string]> = [
  [[[0.1, 1.4], [0.16, 1.43], [0.17, 1.52], [0.1, 1.6], [0, 1.64]], DARK],
  [[[0, 3.4], [0.08, 3.44], [0.08, 3.52], [0.15, 3.58], [0.15, 3.66], [0, 3.72]], DARK],
  [[[0, 7.62], [0.05, 7.65], [0.1, 7.74], [0.1, 7.8], [0, 7.86]], TRIM],
];
const FIRST: Pt2[] = [[0, 8.86], [0.06, 8.9], [0.08, 9.0], [0.2, 9.06], [0.24, 9.16], [0.24, 9.22], [0.06, 9.3], [0.06, 9.38], [0, 9.4]];
const SECOND: Pt2[] = [[0, 12.46], [0.05, 12.5], [0.05, 12.6], [0.1, 12.64], [0.1, 12.78], [0.3, 12.82], [0.34, 12.94], [0.34, 13.0], [0, 13.08]];

/** the roof planes of the survey start at the eaves; here the slope begins behind the attic */
function lifted(): Survey {
  const gap = ([x, z]: Pt2, a: Pt2, b: Pt2): number => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return ((x - a[0]) * -(b[1] - a[1]) + (z - a[1]) * (b[0] - a[0])) / l; };
  const FACES = survey.FACES.filter((f) => !f.some((v) => v[2] > 37.3) && !f.every((v) => v[2] < 30)).map((f) => f.map((v): V3 => {
    for (const [a, b, k] of [[SA, SB, 0.58], [NA, NB, 0.513]] as Array<[Pt2, Pt2, number]>) {
      const d = gap([v[0], v[1]], a, b);
      if (d < -0.75 || v[2] > 34) continue;
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const t = 0.8 + d;
      return [v[0] + ((b[1] - a[1]) / l) * t, v[1] - ((b[0] - a[0]) / l) * t, v[2] + t * k];
    }
    return v;
  }));
  return { ...survey, FACES };
}

export default (data: CityData): HeroModuleResult => {
  clearStamps();
  const p = new Part();
  for (const f of [S, N]) {
    p.on(f.a, f.b, (q, l) => front(q, l, f));
    // the belts stand out over the strips
    const path = (d: number): Pt2[] => { const l = Math.hypot(f.b[0] - f.a[0], f.b[1] - f.a[1]); const o: Pt2[] = []; for (const x of f.strips) { const [a, b] = [Math.max(0, x - 0.56), Math.min(l, x + 0.56)]; if (a > 0) o.push(spot(f.a, f.b, a, 0)); o.push(spot(f.a, f.b, a, d), spot(f.a, f.b, b, d)); if (b < l) o.push(spot(f.a, f.b, b, 0)); } return o; };
    p.run(path(0.08), FIRST, TRIM); p.run(path(0.08), SECOND, TRIM); p.run(path(0.1), BELT, TRIM);
    teeth(p, TRIM, path(0.08), 12.66, 12.78, 0.1, 0.2, 0.14);
  }
  p.on(SA, SB, link);
  { const q = new Part(); link(q); p.on(NA, NB, (o, l) => o.add(mirror(q), l, 0, 0)); }
  for (const [f, s] of [[S, 1], [N, -1]] as Array<[Front, number]>) { const l = f === S ? SL : NL; const at = (x: number, d: number): Pt2 => spot(f.a, f.b, s > 0 ? x : l - x, d); const o = [at(-3.95, -1.2), at(-3.95, -0.3), at(0, -0.3)]; if (s < 0) o.reverse(); p.run(o, FIRST, TRIM); p.run(o, SECOND, TRIM); }
  // ends of the high house over the links: white top storey, eaves carried round, attic in plaster
  for (const [a, b, at] of [[IN, SA, 1], [NB, IN, -1]] as Array<[Pt2, Pt2, number]>) p.on(a, b, (q, l) => {
    // the short return between front and link has the stone of the front
    q.wall(STONE, 0, l, 0, 3.45, [], 0, 0); q.wall(WHITE, 0, l, 3.45, 27.4, [], 0, 0);
    const [e0, e1] = at > 0 ? [l - 0.3, l] : [0, 0.3];
    for (const [y0, y1, h] of [[3.7, 7.62, 0.49], [9.4, 12.5, 0.387], [14.2, 22.95, 0.42]]) blocks(q, WHITE, e0, e1, y0, y1, h, 0, 0.07, { len: 2 });
    const c = at > 0 ? l - 0.5 : 0.5;
    trophyStrip(q, c); q.box(TRIM, 0, l, 26.2, 27.3, 0, 0.03);
    eaves(q, at > 0 ? l - 3.7 : 0, at > 0 ? l : 3.7, [c]);
    const [u, v] = at > 0 ? [0, l - 0.3] : [0.3, l];
    q.wall('#cfc6b2', u, v, 27.4, 33.2, [], -0.3, 0);
    const [e, g] = at > 0 ? [l - 3.0, l - 1.6] : [1.6, 3.0];
    q.flat(BRICK, e, g, 28.5, 31.6, -0.29); bricks(q, BRICK, JOINT, e, g, 28.5, 31.6, -0.29);
    q.run([[u, -0.3], [v, -0.3]], [[0, 31.9], [0.05, 31.95], [0.16, 32.1], [0.24, 32.3], [0.24, 32.36], [-0.5, 32.9]], [TRIM, TRIM, TRIM, TRIM, ZINC]);
  });
  // eaves break forward over the ends and the middle
  const edge = (f: Front): Pt2[] => f.high.flatMap(([a, b], i): Pt2[] => [...(i ? [spot(f.a, f.b, a, 0)] : []), spot(f.a, f.b, a, 0.14), spot(f.a, f.b, b, 0.14), ...(i + 1 < f.high.length ? [spot(f.a, f.b, b, 0)] : [])]);
  p.run([...edge(N), IN], EAVES, [...Array(8).fill(TRIM), ZINC]);
  p.run([IN, ...edge(S)], EAVES, [...Array(8).fill(TRIM), ZINC]);
  // flat roof between tower and house
  p.volume([[-160.9, -789.5], [-158.62, -789.49], [-156.17, -793.18], [-158.56, -796.63], [-160.9, -796.5]], 23.5, 28.9, 'seam#b9c3c0', '#cfc6b2');
  tower(p);
  const roofs = lifted();
  snug(p, roofs, [...Array.from({ length: 18 }, (_, i) => i), 35, 36, 37], [[1.4, 2.9], [4.0, 6.6], [9.4, 11.8], [14.4, 17.0], [19.5, 21.9], [24.2, 25.9], [28.6, 30.4]], { wall: '#d8d2c3', trim: '#e2ddd0', sash: '#e9e6dd', tile: (f, slope) => (slope > 0.3 ? 'tile#6e6059' : 'seam#a9b4b1'), flat: 'seam#a9b4b1', side: 'tile#5e5853' }, 30.5);
  const ry = turn(SA, SB);
  for (const [x, z, n] of [[-133.5, -776.8, 4], [-145.6, -784.6, 3], [-139.0, -806.5, 4], [-150.5, -798.6, 3], [-127.5, -773.0, 3]]) stack(p, roofs, x, z, 1.1, n, ry);
  // cooling plant by the court
  p.plant(-141.5, -801.9, 34.9, 2.4, 1.4, turn(NB, NA), 2, 1, 1.2);
  const group = new THREE.Group();
  group.name = 'wipplingerstrasse-28';
  group.add(...meshes(p, data, 'context-1883'));
  clearStamps();
  return { group, emissiveMaterials: litSkins(), skipIds: [] };
};
void AXIS;

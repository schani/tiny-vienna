import * as THREE from 'three';
import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part, type V3, type Win } from '../heroes/iconicKit';
import { roofAt } from '../heroes/palaceKit';
import { leaf } from '../heroes/ringOrnament';
import { archivolt, corbels, frame, hooded, keystone } from './arkaden/kit';
import { number, pecked, skylight, swung } from './einzelhaus/kit';
import { snug } from './einzelhaus/snug';
import { BALCONY, beard, BELT, cave, console2, EAVE, FIRST, FOOT, fourth, FOURTH, FRIEZE, giant, GLASS, glazed, IRON, LIP, MEZZ, PLINTH, pillows, plaster, quoins, SASH, second, SECOND, SHOP, shopWindow, SMOOTH, SPRING, strip4, TEETH, third, THIRD, TRIM, WALL, win, wreathed } from './heinrichsgasse-2/order';
import * as survey from './heinrichsgasse-2/survey';
import { bevel, bracket, clearStamps, hash, stamp } from './palais-ephrussi/kit';

/**
 * Heinrichsgasse 2 at the Concordiaplatz. Plan, eaves, roof planes and the feet of the domes: Vienna's building model; ridge walls, skylights and domes
 * also in the orthophoto of 2025 (data.wien.gv.at). Corner and front to the Heinrichsgasse: "Heinrichsgasse 2", "Concordiaplatz3" and "Wien 01
 * Heinrichsgasse a" on Wikimedia Commons, measured through cameras fitted to the plan. The front to the Salzgries side shows in them only at its corner;
 * it has the same members, with as many axes as the surveyed length holds.
 */
const [N0, N1, NB, P1, P2, SB, S0, S1]: Pt2[] = [[38.46, -872.66], [21.76, -856.18], [21.57, -856.4], [17.84, -852.77], [20.98, -841.28], [25.84, -839.41], [25.96, -839.69], [52.93, -828.96]];
const PITCH = 2.77;
/** breadth of the bay at the far end of each long front */
const END = 4.2;

/** the bays that frame each long front: arched below, balcony, column window, round gable */
function bay(p: Part, l: number, corner: boolean): void {
  const c = l / 2;
  cave(p, l, c, corner ? 1.15 : 1.0);
  frieze(p, 0, l);
  const [one, two, three, four] = [win(c, FIRST), win(c, SECOND, 1.12, true), win(c, THIRD, 1.12), win(c, FOURTH, 1.1)];
  p.wall(WALL, 0, l, LIP, 13.4, [one], 0, 0.34); p.wall(WALL, 0, l, 13.4, 17.6, [two], 0, 0.34); p.wall(WALL, 0, l, 17.6, 21, [three], 0, 0.34);
  // the bay stands a little before the wall beside it
  for (const x of [0.02, l - 0.02]) p.box(WALL, x - 0.019, x + 0.019, 0, EAVE, -0.4, 0); p.wall(WALL, 0, l, 21, EAVE, corner ? [{ ...four }] : [four], 0, 0.34);
  glazed(p, one); pillows(p, 0.95, l - 0.95, FIRST[0] - 0.36, TEETH - 0.1, [{ ...one, w: 1.3 }], 0.9);
  for (const [y0, y1, rough] of [[LIP + 0.06, TEETH - 0.06, true], [BALCONY + 0.06, 20.75, false], [BELT + 0.72, 24.62, false]] as Array<[number, number, boolean]>) { quoins(p, 0.02, 0.92, y0, y1, rough, -1); quoins(p, l - 0.92, l - 0.02, y0, y1, rough, 1); }
  plaster(p, 0.95, l - 0.95, [{ ...two, w: 1.6, hi: 17.9 }, { ...three, w: 1.9 }, { ...four, w: 1.6 }]);
  // window between two small columns under a straight slab
  second(p, two, false, true);
  for (const s of [-1, 1]) {
    const x = c + s * 0.92;
    p.box(TRIM, x - 0.17, x + 0.17, 14.2, 14.75, 0, 0.36); p.lathe(TRIM, [[0.15, 14.75], [0.15, 14.82], [0.12, 14.86], [0.11, 15.6], [0.095, 16.86], [0.12, 16.9], [0.12, 16.96]], x, 0.2, 12);
    p.box(TRIM, x - 0.17, x + 0.17, 16.96, 17.2, 0, 0.36); for (const e of [-1, 1]) p.limb(TRIM, [x + e * 0.13, 17.06, 0.1], [x + e * 0.13, 17.06, 0.39], 0.075, 0.075, 10);
  }
  p.run([[c - 1.2, 0], [c + 1.2, 0]], [[0, 17.2], [0.36, 17.2], [0.36, 17.34], [0.4, 17.38], [0.4, 17.6], [0.52, 17.68], [0.6, 17.8], [0.6, 17.88], [0, 17.98]], TRIM);
  third(p, three);
  for (const s of [-1, 1]) stamp(p, 'h2drop', c + s * 0.92, 20.0, 0, (q) => { bracket(q, TRIM, 0, 0.3, 0.92, 0, 0.3, 0.2); leaf(q, TRIM, [0, 0.35], [0, -0.35], 0.42, 0.03, 0.1, 0, true); });
  swung(p, TRIM, c, 20.92, 1.16, 0.78, 0.36);
  fourth(p, four, corner);
  // balcony on two scrolls
  for (const s of [-1, 1]) stamp(p, 'h2scroll', c + s * 1.25, 0, 0, (q) => { bracket(q, TRIM, 0, 12.3, 13.32, 0, 0.92, 0.34); q.box(TRIM, -0.21, 0.21, 13.24, 13.36, 0, 0.98); });
  p.run([[c - 1.65, 0], [c - 1.65, 1.0], [c + 1.65, 1.0], [c + 1.65, 0]], [[0, 13.34], [0.06, 13.36], [0.06, 13.46], [0.14, 13.52], [0.14, 13.62], [0, 13.66]], TRIM);
  p.box(TRIM, c - 1.65, c + 1.65, 13.34, 13.66, 0, 1.0, true);
  p.balustrade(TRIM, c - 1.35, c + 1.35, 13.66, 0.98, 0.84, 0.3, 0.2);
  for (const s of [-1, 1]) { p.box(TRIM, c + s * 1.48 - 0.15, c + s * 1.48 + 0.15, 13.66, 14.7, 0.68, 1.0, true); p.box(TRIM, c + s * 1.48 - 0.19, c + s * 1.48 + 0.19, 14.64, 14.74, 0.64, 1.04, true); for (let i = 0; i < 2; i++) p.lathe(TRIM, [[0.05, 13.82], [0.1, 14.0], [0.045, 14.35], [0.08, 14.46]], c + s * 1.48, 0.2 + i * 0.28, 8); p.box(TRIM, c + s * 1.48 - 0.1, c + s * 1.48 + 0.1, 14.46, 14.64, 0, 0.7, true); p.box(TRIM, c + s * 1.48 - 0.1, c + s * 1.48 + 0.1, 13.66, 13.82, 0, 0.7, true); }
  corbels(p, TRIM, 0.05, l - 0.05, 24.72, 25.2, 0.7, 0.64, 0.2, false);
}

/** plain band over the ground floors between two mouldings */
function frieze(p: Part, x0: number, x1: number): void {
  p.flat(SMOOTH, x0, x1, FRIEZE, LIP, 0.02);
  for (const [a, b, c, d] of [[x0 + 0.12, x1 - 0.12, FRIEZE + 0.24, FRIEZE + 0.27], [x0 + 0.12, x1 - 0.12, LIP - 0.3, LIP - 0.27]]) p.box(TRIM, a, b, c, d, 0.02, 0.045);
}

/** the axes between the bays */
function middle(p: Part, x0: number, n: number, door: number): void {
  const l = n * PITCH;
  const X = (i: number): number => x0 + (i + 0.5) * PITCH;
  const xs = Array.from({ length: n }, (_, i) => X(i));
  const wide = (i: number): number => (i % 2 ? 1.95 : 1.3);
  // piers of rough and smooth stones up through two floors
  const mezz = xs.map((x, i): Win => ({ x, w: wide(i), lo: MEZZ[0], hi: MEZZ[1] }));
  const shops = xs.map((x, i): Win => ({ x, w: wide(i), lo: i === door ? 0.12 : SHOP[0], hi: SHOP[1] }));
  p.wall(WALL, x0, x0 + l, 0, 5.8, shops, 0, 0.5); p.wall(WALL, x0, x0 + l, 5.8, FRIEZE, mezz, 0, 0.42);
  for (let i = 0; i <= n; i++) {
    const a = i ? xs[i - 1] + wide(i - 1) / 2 : x0;
    const b = i < n ? xs[i] - wide(i) / 2 : x0 + l;
    p.box(FOOT, a, b, 0, PLINTH, 0, 0.2);
    p.run([[a, 0], [a, 0.14], [b, 0.14], [b, 0]], [[0.04, PLINTH + 0.44], [0.05, PLINTH + 0.5], [0, PLINTH + 0.62]], TRIM);
    pecked(p, WALL, a + 0.01, b - 0.01, PLINTH + 0.01, PLINTH + 0.44, 0, 0.18, i);
    const [y0, m] = [PLINTH + 0.62, 13];
    const s = (FRIEZE - 0.5 - y0) / m;
    p.box(SMOOTH, a, b, y0, FRIEZE - 0.5, 0, 0.1);
    for (let k = 0; k < m; k += 2) pecked(p, WALL, a - 0.02, b + 0.02, y0 + k * s + 0.02, y0 + (k + 1) * s - 0.02, 0.09, 0.09, k + i);
    p.run([[a, 0.1], [b, 0.1]], [[0, FRIEZE - 0.52], [0.05, FRIEZE - 0.48], [0.05, FRIEZE - 0.38], [0.12, FRIEZE - 0.3], [0.12, FRIEZE - 0.22], [-0.1, FRIEZE - 0.2]], TRIM);
    p.box(TRIM, a - 0.04, b + 0.04, 6.2, 6.42, 0.0, 0.2);
  }
  shops.forEach((w, i) => (i === door ? gateway(p, w) : shopWindow(p, w, i % 2 ? 2 : 1)));
  mezz.forEach((w, i) => { p.pane(w, -0.36, SASH, i % 2 ? 3 : 2, 1, 0.06, GLASS); p.box(TRIM, w.x - w.w / 2, w.x + w.w / 2, 6.24, 6.45, -0.3, 0.08); p.box(SMOOTH, w.x - w.w / 2 + 0.14, w.x + w.w / 2 - 0.14, 5.35, 6.0, 0, 0.03); });
  frieze(p, x0, x0 + l);
  const one = xs.map((x) => win(x, FIRST));
  const two = xs.map((x) => win(x, [SECOND[0], 16.75]));
  const three = xs.map((x) => win(x, THIRD, 1.14));
  const four = xs.map((x) => win(x, FOURTH, 1.08));
  p.wall(WALL, x0, x0 + l, LIP, 13.4, one, 0, 0.34); p.wall(WALL, x0, x0 + l, 13.4, 17.6, two, 0, 0.34); p.wall(WALL, x0, x0 + l, 17.6, 21, three, 0, 0.34); p.wall(WALL, x0, x0 + l, 21, EAVE, four, 0, 0.34);
  one.forEach((w) => { glazed(p, w); p.box(TRIM, w.x - 0.62, w.x + 0.62, FIRST[0] - 0.1, FIRST[0], 0, 0.1); });
  pillows(p, x0 + 0.02, x0 + l - 0.02, FIRST[0] - 0.36, TEETH - 0.1, one.map((w) => ({ ...w, w: 1.26 })), 0.72);
  two.forEach((w, i) => second(p, w, i % 2 === 1)); three.forEach((w) => third(p, w)); four.forEach((w) => fourth(p, w));
  plaster(p, x0, x0 + l, [...two.map((w, i) => ({ ...w, w: 1.56, lo: 13.9, hi: i % 2 ? 18.3 : 18.4 })), ...three.map((w) => ({ ...w, w: 1.7 })), ...four.map((w) => ({ ...w, w: 1.5 }))]);
  for (let i = 0; i < n - 1; i++) { giant(p, X(i) + PITCH / 2); strip4(p, X(i) + PITCH / 2); }
  corbels(p, TRIM, x0, x0 + l, 24.72, 25.2, 0.7, 0.64, 0.2, false);
}
/** oak door of two leaves with panels and a lit fanlight */
function gateway(p: Part, w: Win): void {
  const [a, b] = [w.x - w.w / 2, w.x + w.w / 2];
  const oak = '#4b3326';
  p.box(oak, a, b, 0.12, 3.9, -0.5, -0.44); p.pane({ ...w, lo: 4.0 }, -0.44, oak, 3, 1, 0.07, '#5a4a36');
  p.run([[a, -0.44], [b, -0.44]], [[0, 3.84], [0.1, 3.88], [0.12, 4.0], [0, 4.04]], oak);
  for (const s of [-1, 1]) {
    const c = w.x + (s * w.w) / 4;
    const h = w.w / 4 - 0.12;
    for (const [y0, y1] of [[0.4, 1.35], [1.5, 2.9], [3.02, 3.7]]) { bevel(p, oak, [[c - h, y0], [c + h, y0], [c + h, y1], [c - h, y1]], -0.44, 0.05, 0.03, 1.1); bevel(p, oak, [[c - h + 0.1, y0 + 0.1], [c + h - 0.1, y0 + 0.1], [c + h - 0.1, y1 - 0.1], [c - h + 0.1, y1 - 0.1]], -0.39, 0.03, 0.03, 1.2); }
    p.ball('metal#b3924f', [w.x + s * 0.1, 1.42, -0.36], 0.045, 8);
  }
  p.box(oak, w.x - 0.05, w.x + 0.05, 0.12, 3.9, -0.44, -0.36);
}

/** blunt corner: 0.65 m of quoins, three axes, quoins again */
function front(p: Part, l: number): void {
  const o = 0.65;
  const xs = [2.14, 5.3, 8.46].map((x) => x + o);
  const posts = [3.72, 6.88].map((x) => x + o);
  const ends = [0.55 + o, 10.05 + o];
  const R = 1.16;
  // ---- three shop arches
  const shops = xs.map((x): Win => ({ x, w: 2.3, lo: SHOP[0], hi: SHOP[1] }));
  const lunes = xs.map((x): Win => ({ x, w: R * 2, lo: SPRING + 0.02, hi: SPRING + 0.1 + R, arch: true }));
  p.wall(TRIM, 0, l, 0, SPRING, shops, 0, 0.6); p.wall(TRIM, 0, l, SPRING, FRIEZE, lunes, 0, 0.45);
  shops.forEach((w, i) => { if (i !== 1) { shopWindow(p, w); return; }
    // recessed glass door in the middle
    p.pane({ ...w, lo: 3.0 }, -0.55, '#cfcdc6', 1, 1, 0.06, '#2c3438'); p.box('#cfcdc6', w.x - 1.15, w.x + 1.15, 2.88, 3.02, -0.56, -0.44);
    for (const [a, b] of [[w.x - 1.12, w.x - 0.62], [w.x - 0.6, w.x + 0.5], [w.x + 0.52, w.x + 1.12]]) p.pane({ x: (a + b) / 2, w: b - a, lo: 0.14, hi: 2.88 }, -0.55, '#d5d4ce', 1, 1, 0.07, '#4c585c');
    p.limb('metal#c5c8c8', [w.x + 0.38, 1.0, -0.42], [w.x + 0.38, 1.7, -0.42], 0.02, 0.02, 6);
    p.box('#b5ab99', w.x - 1.15, w.x + 1.15, 0, 0.14, -0.6, 0.1);
  });
  for (const w of lunes) { p.pane(w, -0.38, SASH, 3, 0, 0.055, GLASS); archivolt(p, TRIM, w.x, w.hi - R, [[R, R + 0.12, 0.05], [R + 0.12, R + 0.3, 0.1], [R + 0.3, R + 0.4, 0.16]], 0, 0, Math.PI, 24); }
  xs.forEach((x) => { p.box(SMOOTH, x - 0.95, x + 0.95, 5.4, 5.98, 0, 0.03); for (const [a, b, c, d] of [[x - 1, x + 1, 5.34, 5.4], [x - 1, x + 1, 5.98, 6.04]]) p.box(TRIM, a, b, c, d, 0, 0.06); });
  // half-round columns between, pilasters at the ends
  for (const x of posts) {
    p.box(FOOT, x - 0.4, x + 0.4, 0, PLINTH, 0, 0.42); p.box(TRIM, x - 0.36, x + 0.36, PLINTH, 1.85, 0, 0.38); p.run([[x - 0.36, 0], [x - 0.36, 0.38], [x + 0.36, 0.38], [x + 0.36, 0]], [[0, 1.8], [0.05, 1.84], [0.05, 1.94], [0, 2.0]], TRIM);
    p.lathe(TRIM, [[0.33, 1.98], [0.34, 2.08], [0.29, 2.14], [0.27, 2.24], [0.265, 3.4], [0.24, 6.0], [0.27, 6.03], [0.25, 6.08], [0.25, 6.14], [0.32, 6.22]], x, 0.05, 20);
    p.box(TRIM, x - 0.36, x + 0.36, 6.22, 6.38, 0, 0.42);
  }
  for (const x of ends) {
    p.box(FOOT, x - 0.5, x + 0.5, 0, PLINTH, 0, 0.3); p.box(TRIM, x - 0.43, x + 0.43, PLINTH, 1.9, 0, 0.24);
    p.run([[x - 0.43, 0], [x - 0.43, 0.24], [x + 0.43, 0.24], [x + 0.43, 0]], [[0, 1.84], [0.06, 1.88], [0.06, 1.98], [-0.03, 2.08]], TRIM); p.box(TRIM, x - 0.36, x + 0.36, 1.98, 6.06, 0, 0.2);
    p.run([[x - 0.36, 0], [x - 0.36, 0.2], [x + 0.36, 0.2], [x + 0.36, 0]], [[0, 6.02], [0.04, 6.06], [0.04, 6.14], [0.1, 6.22], [0.12, 6.38], [0, 6.4]], TRIM);
  }
  p.run([[ends[0], 0], [ends[1], 0]], [[0, 6.1], [0.08, 6.14], [0.1, 6.32], [0.02, 6.38]], TRIM);
  wreathed(p, 0.55 + o - 0.05, 8.05, 1); for (const x of posts) wreathed(p, x, 7.95, 0); wreathed(p, 10.05 + o + 0.05, 8.05, -1);
  for (const [a, b] of [[0.2 + o, 10.4 + o]]) { for (const y of [8.42, 8.54]) p.box(TRIM, a, b, y, y + 0.05, 0, 0.05); }
  frieze(p, 0.1, l - 0.1);
  p.box(TRIM, 0.72, l - 0.72, FRIEZE + 0.2, LIP - 0.24, 0.02, 0.05);

  // ---- floors
  const one = xs.map((x) => win(x, FIRST, 1.2));
  const two = xs.map((x) => win(x, SECOND, 1.2, true));
  const three = xs.map((x) => win(x, THIRD, 1.16));
  const four = xs.map((x) => win(x, FOURTH, 1.02));
  p.wall(WALL, 0, l, LIP, 13.4, one, 0, 0.34);
  p.wall(WALL, 0, l, 13.4, 17.6, two.map((w, i) => (i === 1 ? { ...w, w: 1.4, hi: 16.95 } : { ...w, lo: 13.72 })), 0, 0.34);
  p.wall(WALL, 0, l, 17.6, 21, three, 0, 0.34); p.wall(WALL, 0, l, 21, EAVE, four, 0, 0.34);
  one.forEach((w) => { glazed(p, w); beard(p, w.x); });
  const stems = [ends[0] - 0.05, ...posts, ends[1] + 0.05];
  const gaps = [stems[0] + 0.3, ...posts.flatMap((x) => [x - 0.3, x + 0.3]), stems[3] - 0.3];
  for (let i = 0; i < 6; i += 2) pillows(p, gaps[i], gaps[i + 1], FIRST[0] - 0.36, TEETH - 0.1, one.map((w) => ({ ...w, w: 1.28 })), 0.9);
  for (const x of stems) {
    // narrow post of stones that ends in a carved bracket under the balcony
    for (let k = 0; k < 5; k++) { const y = LIP + 0.1 + k * 0.38; p.box(TRIM, x - (k % 2 ? 0.17 : 0.24), x + (k % 2 ? 0.17 : 0.24), y, y + 0.36, 0, k % 2 ? 0.1 : 0.15); }
    console2(p, x); giant(p, x === stems[0] ? ends[0] - 0.1 : x === stems[3] ? ends[1] + 0.1 : x); strip4(p, x === stems[0] ? ends[0] - 0.1 : x === stems[3] ? ends[1] + 0.1 : x);
  }
  two.forEach((w, i) => { if (i === 1) niche(p, w.x); else { second(p, { ...w, lo: 13.72 }, true); } });
  three.forEach((w) => third(p, w)); four.forEach((w) => fourth(p, w));
  plaster(p, 0.9 + 0.2, l - 1.1, [...two.map((w) => ({ ...w, w: 1.9, hi: 18.3 })), ...three.map((w) => ({ ...w, w: 1.8 })), ...four.map((w) => ({ ...w, w: 1.45 }))]);
  for (const [y0, y1, rough] of [[0, 0, true], [LIP + 0.06, TEETH - 0.06, true], [BALCONY + 0.06, 20.75, false], [BELT + 0.72, 24.62, false]] as Array<[number, number, boolean]>) if (y1) { quoins(p, 0.02, 0.76, y0, y1, rough, -1); quoins(p, l - 0.76, l - 0.02, y0, y1, rough, 1); }
  for (const [a, b] of [[0.02, 0.7], [l - 0.7, l - 0.02]]) { p.box(FOOT, a, b, 0, PLINTH, 0, 0.2); pecked(p, WALL, a, b, PLINTH, 1.88, 0, 0.17, 2); quoins(p, a, b, 2.05, FRIEZE - 0.06, true, a < 1 ? -1 : 1); quoins(p, a, b, FRIEZE + 0.05, LIP - 0.05, true, a < 1 ? -1 : 1); }
  corbels(p, TRIM, 0.05, l - 0.05, 24.72, 25.2, 0.7, 0.64, 0.2, false);

  // ---- balcony across the corner: its middle part steps back
  const mid = [posts[0] + 0.3, posts[1] - 0.3];
  const parts: Array<[number, number, number]> = [[ends[0] - 0.42, mid[0], 1.3], [mid[0], mid[1], 0.95], [mid[1], ends[1] + 0.42, 1.3]];
  for (const [a, b, d] of parts) {
    p.box(TRIM, a, b, 13.0, 13.34, 0, d, true);
    p.run([[a, 0], [a, d], [b, d], [b, 0]], [[0, 13.0], [0.05, 13.02], [0.05, 13.12], [0.12, 13.2], [0.12, 13.3], [0, 13.36]], TRIM);
    const [u, v] = [d > 1 ? a + 0.34 : a, d > 1 ? b - 0.34 : b];
    p.balustrade(TRIM, u, v, 13.34, 0.98, d - 0.16, 0.27, 0.2);
    if (d > 1) for (const x of [a + 0.17, b - 0.17]) { p.box(TRIM, x - 0.17, x + 0.17, 13.34, 14.34, d - 0.34, d, true); p.box(TRIM, x - 0.21, x + 0.21, 14.26, 14.38, d - 0.38, d + 0.04, true); }
  }
  for (const [x, z] of [[parts[0][0] + 0.12, 0.35], [parts[0][0] + 0.12, 0.65], [parts[2][1] - 0.12, 0.35], [parts[2][1] - 0.12, 0.65]]) p.lathe(TRIM, [[0.05, 13.5], [0.1, 13.68], [0.045, 14.02], [0.08, 14.14]], x, z, 8);
  for (const x of [parts[0][0] + 0.12, parts[2][1] - 0.12]) { p.box(TRIM, x - 0.1, x + 0.1, 14.14, 14.32, 0, 1.0, true); p.box(TRIM, x - 0.1, x + 0.1, 13.34, 13.5, 0, 1.0, true); }

  // ---- balustrade over the eaves; the pedestals carry eagles
  const y = EAVE + 0.08;
  p.box(TRIM, 0.2, l - 0.2, EAVE - 0.1, y + 0.14, -0.35, 0.02, true);
  const feet = [1.5, 1.5 + (l - 3) / 3, 1.5 + (2 * (l - 3)) / 3, l - 1.5];
  feet.forEach((x, i) => { p.box(TRIM, x - 0.24, x + 0.24, y, y + 1.2, -0.42, 0.06, true); p.box(TRIM, x - 0.3, x + 0.3, y + 1.2, y + 1.32, -0.48, 0.12, true); if (i < 3) p.balustrade(TRIM, x + 0.24, feet[i + 1] - 0.24, y + 0.12, 1.1, -0.18, 0.27, 0.24); });
}
/** half-round niche with a shell of plain plaster; the statue is listed among the sculptures */
function niche(p: Part, x: number): void {
  const [r, y0, y1] = [0.7, 13.72, 16.25];
  const n = 14;
  const at = (i: number, y: number, k = 1): V3 => { const a = Math.PI + (i / n) * Math.PI; return [x + Math.cos(a) * r * k, y, Math.sin(a) * r * k * 0.9 - 0.001]; };
  p.curve(() => { for (let i = 0; i < n; i++) p.quad('#c9b895', at(i, y0), at(i + 1, y0), at(i + 1, y1), at(i, y1), 0.86); });
  p.curve(() => { for (let j = 0; j < 7; j++) for (let i = 0; i < n; i++) { const [e, f] = [j, j + 1].map((k) => (k / 7) * (Math.PI / 2)); p.quad('#c9b895', at(i, y1 + Math.sin(e) * r, Math.cos(e)), at(i + 1, y1 + Math.sin(e) * r, Math.cos(e)), at(i + 1, y1 + Math.sin(f) * r, Math.max(0.001, Math.cos(f))), at(i, y1 + Math.sin(f) * r, Math.max(0.001, Math.cos(f))), 0.8); } });
  archivolt(p, TRIM, x, y1, [[r, r + 0.1, 0.05], [r + 0.1, r + 0.24, 0.1]]);
  keystone(p, TRIM, x, y1 + r - 0.03, y1 + r + 0.32, 0.17, 0.26, 0, 0.17);
  for (const s of [-1, 1]) { const c = x + s * (r + 0.13); p.box(TRIM, c - 0.13, c + 0.13, BALCONY, y1 - 0.1, 0, 0.07); p.run([[c - 0.15, 0], [c + 0.15, 0]], [[0.07, y1 - 0.16], [0.13, y1 - 0.1], [0.15, y1], [0, y1 + 0.02]], TRIM); }
  p.box(TRIM, x - 0.68, x + 0.68, y0, 14.0, -0.6, 0.12); p.box(TRIM, x - 0.42, x + 0.42, 14.0, 14.36, -0.55, 0.02, true);
  hooded(p, TRIM, x, 17.0, 0.98, 0.6, { frieze: 0.38, drop: 0.46, gable: 0.5, out: 0.42 });
}

/** zinc spire on a stone bowl with a star at its tip */
const obelisk = (p: Part, x: number, y: number, z: number): void => stamp(p, 'h2obelisk', x, y, z, (q) => {
  q.box(TRIM, -0.42, 0.42, -1.6, 0.42, -0.42, 0.42, true); q.box(TRIM, -0.52, 0.52, 0.42, 0.56, -0.52, 0.52, true);
  q.lathe(TRIM, [[0.2, 0.56], [0.24, 0.64], [0.4, 0.78], [0.46, 0.94], [0.36, 1.06], [0.3, 1.12]], 0, 0, 14);
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; q.ball(TRIM, [Math.sin(a) * 0.4, 0.92, Math.cos(a) * 0.4], [0.1, 0.15, 0.1], 7); }
  const zinc = 'metal#8fa0a6';
  const o = (r: number, h: number): V3[] => Array.from({ length: 4 }, (_, i): V3 => [Math.sin(((i + 0.5) * Math.PI) / 2) * r, h, Math.cos(((i + 0.5) * Math.PI) / 2) * r]);
  const [a, b] = [o(0.36, 1.1), o(0.12, 2.5)];
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; q.quad(zinc, a[i], a[j], b[j], b[i]); q.limb(zinc, a[i], b[i], 0.025, 0.02, 5); }
  q.box(zinc, -0.14, 0.14, 2.5, 2.58, -0.14, 0.14, true); q.lathe(zinc, [[0.06, 2.58], [0.12, 2.68], [0.05, 2.78], [0.02, 2.9]], 0, 0, 10);
  for (let i = 0; i < 6; i++) { const t = (i * Math.PI) / 3; q.limb(IRON, [0, 3.02, 0], [Math.cos(t) * 0.17, 3.02 + Math.sin(t) * 0.17, 0], 0.03, 0.006, 4); }
});
/** parapet over a corner bay: pedestals with spires at its ends, a small temple front with a round-headed window between */
function attic(p: Part, l: number): void {
  const y = EAVE + 0.05;
  p.box(TRIM, 0.2, l - 0.2, y, 27.05, -0.4, -0.05, true); p.box(TRIM, 0.12, l - 0.12, 27.05, 27.2, -0.5, 0.05, true);
  const c = l / 2;
  const w: Win = { x: c, w: 0.86, lo: 26.05, hi: 27.85, arch: true };
  const q = new Part();
  q.wall(TRIM, c - 0.85, c + 0.85, y, 28.2, [w], 0.05, 0.3); q.pane(w, -0.2, SASH, 2, 0, 0.06, GLASS); frame(q, TRIM, { ...w, hi: 27.42 }, 0.1, 0.06, 0.05, false); archivolt(q, TRIM, c, 27.42, [[0.43, 0.56, 0.07]], 0.05);
  for (const s of [-1, 1]) { q.box(TRIM, c + s * 0.76 - 0.13, c + s * 0.76 + 0.13, y, 28.05, 0.05, 0.16); q.quad(TRIM, [c + s * 0.85, y, s > 0 ? 0.05 : -1.9], [c + s * 0.85, y, s > 0 ? -1.9 : 0.05], [c + s * 0.85, 28.2, s > 0 ? -1.9 : 0.05], [c + s * 0.85, 28.2, s > 0 ? 0.05 : -1.9]); }
  q.run([[c - 0.95, -0.3], [c - 0.95, 0.05], [c + 0.95, 0.05], [c + 0.95, -0.3]], [[0, 28.0], [0.12, 28.04], [0.14, 28.2], [0.26, 28.28], [0.26, 28.36], [0, 28.4]], TRIM);
  q.prism(TRIM, [[c - 0.98, 28.38], [c + 0.98, 28.38], [c, 28.92]], -0.2, 0.1);
  for (const s of [-1, 1]) { const o: Pt2[] = [[c + s * 1.24, 28.36], [c + s * 1.24, 28.5], [c, 29.14], [c, 29.0]]; q.prism(TRIM, s > 0 ? o : o.reverse(), -0.2, 0.32); const r: V3[] = [[c + s * 1.24, 28.48, 0.3], [c + s * 1.24, 28.48, -1.9], [c, 29.14, -1.9], [c, 29.14, 0.3]]; q.quad('seam#8d9b97', ...((s > 0 ? r : r.reverse()) as [V3, V3, V3, V3])); }
  p.add(q, 0, 0, 0);
  for (const x of [0.62, l - 0.62]) obelisk(p, x, 27.2, -0.45);
}
/** eight-sided slate dome with zinc ribs and a wrought tip */
const DOMES: V3[] = [[21.8, -853.15, 30.79], [24.33, -842.58, 31.25]];
function dome(p: Part, turned: number): void {
  const [R, y0, rise, n] = [2.72, 26.95, 3.55, 10];
  const zinc = 'metal#9aa9a8';
  const prof = Array.from({ length: n + 1 }, (_, i): Pt2 => { const t = (i / n) * Math.PI * 0.46; return [R * Math.cos(t) ** 0.8, y0 + 0.5 + rise * Math.sin(t)]; });
  const at = (i: number, [r, y]: Pt2): V3 => { const a = ((i + 0.5) * Math.PI) / 4 + turned; return [Math.sin(a) * r, y, Math.cos(a) * r]; };
  for (let i = 0; i < 8; i++) {
    p.curve(() => { for (let k = 0; k < n; k++) p.quad('scale#5d5852', at(i, prof[k]), at(i + 1, prof[k]), at(i + 1, prof[k + 1]), at(i, prof[k + 1])); });
    for (let k = 0; k < n; k++) p.limb(zinc, at(i, prof[k]), at(i, prof[k + 1]), 0.13 - k * 0.006, 0.13 - (k + 1) * 0.006, 8);
    for (const [r, a, b] of [[R + 0.05, y0 - 0.3, y0 + 0.1], [R + 0.18, y0 + 0.1, y0 + 0.42]] as Array<[number, number, number]>) p.quad(zinc, at(i, [r, a]), at(i + 1, [r, a]), at(i + 1, [r, b]), at(i, [r, b]));
    p.quad(zinc, at(i, [R + 0.18, y0 + 0.42]), at(i + 1, [R + 0.18, y0 + 0.42]), at(i + 1, [R - 0.1, y0 + 0.56]), at(i, [R - 0.1, y0 + 0.56]));
  }
  const y = prof[n][1];
  p.lathe(zinc, [[0.9, y - 0.12], [0.98, y - 0.02], [0.9, y + 0.1], [0.5, y + 0.22], [0.26, y + 0.36], [0.2, y + 0.6], [0.3, y + 0.68], [0.12, y + 0.76], [0.1, y + 0.9]], 0, 0, 18);
  p.ball(zinc, [0, y + 1.14, 0], 0.27, 14);
  p.limb(IRON, [0, y + 1.3, 0], [0, y + 3.0, 0], 0.035, 0.012, 6);
  for (let i = 0; i < 4; i++) for (const [h, r] of [[1.75, 0.3], [2.25, 0.2]]) { const a = (i * Math.PI) / 2; const d: V3 = [Math.sin(a), 0, Math.cos(a)]; const q = (s: number, t: number): V3 => [d[0] * s, y + h + t, d[2] * s]; for (const [u, v] of [[q(0, -0.1), q(r * 0.7, -0.08)], [q(r * 0.7, -0.08), q(r, 0.08)], [q(r, 0.08), q(r * 0.7, 0.18)], [q(r * 0.7, 0.18), q(r * 0.5, 0.08)]]) p.limb(IRON, u, v, 0.018, 0.016, 5); p.ball(IRON, q(r * 0.5, 0.08), 0.035, 6); }
}

export default (data: CityData): HeroModuleResult => {
  const p = new Part();
  const n0 = Math.hypot(N1[0] - N0[0], N1[1] - N0[1]);
  p.on(N0, N1, (q, l) => { const e = new Part(); bay(e, END, false); q.add(e, 0, 0, 0.14); middle(q, l - 7 * PITCH + 0.06, 7, 3); q.flat(WALL, END - 0.02, l - 7 * PITCH + 0.07, 0, EAVE, 0); });
  p.on(NB, P1, (q, l) => { bay(q, l, true); attic(q, l); });
  p.on(P1, P2, front);
  p.on(P2, SB, (q, l) => { bay(q, l, true); attic(q, l); });
  p.on(S0, S1, (q, l) => { middle(q, 0.02, 9, 4); const e = new Part(); bay(e, l - 9 * PITCH - 0.02, false); q.add(e, 9 * PITCH + 0.02, 0, 0.14); });

  // ---- mouldings that run round the corner
  const [inN, inS]: Pt2[] = [N1, S0];
  const far = (a: Pt2, b: Pt2, s: number, d: number): Pt2 => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); const [u, v] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return [a[0] + u * s - v * d, a[1] + v * s + u * d]; };
  const sl = Math.hypot(S1[0] - S0[0], S1[1] - S0[1]);
  const path: Pt2[] = [far(N0, N1, 0, 0.14), far(N0, N1, END, 0.14), far(N0, N1, END, 0), inN, NB, P1, P2, SB, inS, far(S0, S1, 9 * PITCH + 0.02, 0), far(S0, S1, 9 * PITCH + 0.02, 0.14), far(S0, S1, sl, 0.14)];
  const band = (prof: Pt2[]): void => p.run(path, prof, TRIM);
  band([[0, FRIEZE - 0.2], [0.05, FRIEZE - 0.16], [0.07, FRIEZE - 0.04], [0.2, FRIEZE + 0.02], [0.22, FRIEZE + 0.1], [0, FRIEZE + 0.16]]);
  band([[0, LIP - 0.2], [0.06, LIP - 0.16], [0.08, LIP - 0.06], [0.26, LIP], [0.3, LIP + 0.08], [0.06, LIP + 0.16]]);
  band([[0, TEETH - 0.06], [0.06, TEETH - 0.02], [0.06, TEETH + 0.1], [0.1, TEETH + 0.12], [0.1, TEETH + 0.4], [0.52, TEETH + 0.44], [0.52, TEETH + 0.54], [0.62, TEETH + 0.64], [0.62, TEETH + 0.7], [0, TEETH + 0.8]]);
  band([[0, 20.82], [0.12, 20.84], [0.12, 21.0], [0.16, 21.02], [0.16, 21.18], [0.05, 21.22], [0.05, BELT], [0.12, BELT + 0.06], [0.3, BELT + 0.14], [0.34, BELT + 0.36], [0.44, BELT + 0.46], [0.44, BELT + 0.54], [0, BELT + 0.72]]);
  band([[0, 24.56], [0.06, 24.6], [0.06, 24.7], [0.02, 24.72], [0.02, 25.18], [0.76, 25.2], [0.76, 25.36], [0.84, 25.42], [0.95, 25.56], [0.95, 25.64], [0.8, 25.68], [-0.5, 25.72]]);
  // corbels under the lower cornice, small ones, closer
  for (const [a, b, s0, s1] of [[N0, N1, 0.1, n0 - 0.1], [NB, P1, 0.1, 5.1], [P2, SB, 0.1, 5.1], [S0, S1, 0.1, sl - 0.1], [P1, P2, 0.1, 11.8]] as Array<[Pt2, Pt2, number, number]>) p.on(a, b, (q) => corbels(q, TRIM, s0, s1, TEETH + 0.1, TEETH + 0.42, 0.42, 0.42, 0.15, false));
  p.on(NB, P1, (q, l) => { q.box('#2f4c86', l - 1.5, l - 0.98, 4.1, 4.42, 0.12, 0.15); number(q, '#f1efe8', '2', l - 1.24, 4.16, 0.2, 0.155); });

  // ---- roofs: without the domes of the survey, which are drawn as they are
  const near = (f: V3[]): boolean => DOMES.some(([x, z, y]) => f.some((v) => Math.abs(v[0] - x) < 0.05 && Math.abs(v[1] - z) < 0.05 && Math.abs(v[2] - y) < 0.2));
  const faces = survey.FACES.filter((f) => !near(f));
  snug(p, { ...survey, FACES: faces }, [0, 2, 3, 4, 5, 6, 7, 8, 10], [[1.2, 3.2], [6.4, 8.2], [10.2, 12.3], [14.6, 16.6], [18.6, 20.5], [22.4, 24.0]], { wall: '#d0c7b4', trim: '#dbd3c2', sash: '#d8d3c7', tile: 'tile#79736a', flat: 'seam#9aa79c', side: '#c9bfab' }, 24.5);
  for (const [x, z, y] of DOMES) { const q = new Part(); dome(q, 0); const ry = x < 23 ? -0.755 : 0.37; p.add(q, x + (x < 23 ? 0.32 : 0.12), y - 31.05, z + (x < 23 ? -0.05 : -0.3), ry); }
  // light well beside the ridge
  p.on([32.2, -855.75], [34.0, -853.95], (q, l) => { const y = roofAt(faces, 33.4, -855.0); q.box('#b9ad97', -0.1, l + 0.1, y - 2, y + 0.6, -2.55, -0.05, true); q.box('#22272b', 0.12, l - 0.12, y + 0.6, y + 0.62, -2.3, -0.3, true); q.box('metal#8c968f', -0.16, l + 0.16, y + 0.52, y + 0.6, -2.61, 0.01, true); });
  const cover = (o: Pt2[]): void => p.volume(o, 26.0, 26.9, 'seam#a5b3a6', '#c9bfab');
  cover([[17.95, -852.75], [21.7, -856.1], [24.6, -853.4], [24.2, -850.6], [22.4, -849.6], [19.0, -849.3]]); cover([[21.1, -841.45], [25.8, -839.65], [27.3, -842.4], [26.2, -845.0], [23.6, -845.6], [20.2, -845.0]]);
  // walls of chimney flues along the ridges
  const ridge = (a: Pt2, b: Pt2, y: number, gap: number[]): void => p.on(a, b, (q, l) => {
    q.box('#b9ad97', 0, l, y - 2.2, y + 0.75, -0.24, 0.24, true); q.box('#a59a87', -0.04, l + 0.04, y + 0.75, y + 0.85, -0.3, 0.3, true);
    for (let x = 0.4; x < l - 0.3; x += 0.52) if (!gap.some((g) => Math.abs(g - x) < 0.7) && hash(x, y) < 0.8) q.lathe('#8a5a44', [[0.12, y + 0.85], [0.1, y + 1.15], [0.13, y + 1.2], [0.13, y + 1.28], [0, y + 1.2]], x, 0, 9);
  });
  ridge([42.6, -866.9], [26.3, -851.4], 29.3, [5, 11]); ridge([26.6, -847.4], [54.4, -836.3], 29.3, [8, 16, 22]); ridge([26.0, -851.2], [27.0, -847.6], 29.0, []);
  for (const [x, z, w, d] of [[32.3, -838.6, 0.9, 1.1], [46.9, -832.9, 0.9, 1.1], [46, -846.0, 0.9, 1.2], [31.0, -860.1, 0.9, 1.0], [38.9, -867.4, 0.9, 1.0], [40.4, -856.1, 1.0, 0.8]]) skylight(p, survey, [x, z], x < 40 && z < -855 ? [0.71, -0.7] : [0.93, 0.37], w, d);
  const group = new THREE.Group();
  group.name = 'heinrichsgasse-2';
  group.add(...meshes(p, data, 'context-2020'));
  clearStamps();
  return { group, emissiveMaterials: litSkins(), skipIds: [] };
};

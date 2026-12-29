import * as THREE from 'three';
import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part, type Mat, type Win } from '../heroes/iconicKit';
import { shrub } from '../heroes/palaceKit';
import { frame, spot } from './arkaden/kit';
import { dir, number, skylight, stack, turn } from './einzelhaus/kit';
import { snug } from './einzelhaus/snug';
import { bevel, clearStamps, hash } from './palais-ephrussi/kit';
import { beam, bosses, BROWN, cornice, fan, gable, GLASS, herm, ionic, IRON, LEDGE, OAK, outer, PALE, parapet, pedestal, portal, RIM, round, SASH, WHITE, Y } from './esslinggasse-18/order';
import * as survey from './esslinggasse-18/survey';

/**
 * Esslinggasse 18. Plan, eaves and flat roof: Vienna's building model; dormers, terraces and glasshouse: orthophoto of 2025 (data.wien.gv.at).
 * Front: "Esslinggasse 14" and "Esslinggasse 15" on Wikimedia Commons, two views of this house; axes and heights measured there.
 */
const N: Pt2 = [68.8, -1115.74];
const S: Pt2 = [49.53, -1102.4];
const L = Math.hypot(S[0] - N[0], S[1] - N[1]);
const M = L / 2;
/** middles of the single windows and of the pairs at the ends */
const AXES = [-2, -1, 0, 1, 2].map((k) => M + k * 3.0);
const PAIRS = [M - 9.32, M + 9.32];
const HALF = 0.74;
/** doors: middle and width */
const DOORS: Pt2[] = [[2.6, 2.1], [7.25, 2.1], [11.4, 2.3], [15.7, 2.3], [20.42, 2.5]];
const TOP = 4.72;

const ROW = (y0: number, y1: number, w: number, wp: number): Win[] => [...AXES.map((x): Win => ({ x, w, lo: y0, hi: y1 })), ...PAIRS.flatMap((x) => [-1, 1].map((s): Win => ({ x: x + s * HALF, w: wp, lo: y0, hi: y1 })))];
/** dark sashes with a cross bar over the middle; blinds or curtains behind some */
function glazed(p: Part, w: Win, share: number): void {
  const z = -0.26;
  p.pane(w, z, SASH, 2, 0, 0.06, GLASS);
  const [l, r, bar] = [w.x - w.w / 2, w.x + w.w / 2, w.arch ? w.hi - w.w / 2 : w.lo + (w.hi - w.lo) * share];
  p.box(SASH, l, r, bar - 0.045, bar + 0.045, z, z + 0.08);
  p.detail(0.03, () => p.flat(SASH, l, r, w.lo + (bar - w.lo) * 0.5 - 0.018, w.lo + (bar - w.lo) * 0.5 + 0.018, z + 0.045));
  const h = hash(w.x * 1.9, w.lo + 3);
  if (h < 0.3) p.flat('#b9b6ac', l + 0.06, r - 0.06, bar + 0.04, w.hi - (w.arch ? w.w * 0.3 : 0.06), z + 0.012, 0.85);
  else if (h < 0.72) for (const s of [-1, 1]) { const [a, b] = [w.x + s * w.w * 0.44, w.x + s * w.w * (0.08 + (h - 0.3) * 0.6)]; p.flat('#dfddd4', Math.min(a, b), Math.max(a, b), w.lo + 0.06, bar - 0.06, z + 0.012, 0.85); }
}

/** five round-headed doors in bossed stone, small floor of square windows over them */
function base(p: Part): void {
  const holes = DOORS.map(([x, w]): Win => ({ x, w, lo: 0, hi: TOP, arch: true }));
  p.wall(RIM, 0, L, 0, Y.a0 + 0.1, holes, 0, 0.42);
  bosses(p, 0.02, L - 0.02, Y.plinth, Y.a0, 0.35, 0.82, [], DOORS.map(([x, w]) => [x, TOP - w / 2, outer(w), w / 2 + 0.28]));
  // pedestal between the doors with one rough field each
  const ends = [0, ...DOORS.flatMap(([x, w]) => [x - w / 2 - 0.27, x + w / 2 + 0.27]), L];
  for (let i = 0; i < ends.length; i += 2) {
    const [a, b] = [ends[i], ends[i + 1]];
    p.box(RIM, a, b, 0, 0.32, 0, 0.2); p.run([[a, 0], [b, 0]], [[0.2, 0.32], [0.15, 0.36], [0.12, 0.42]], RIM); p.box(BROWN, a, b, 0.32, Y.plinth - 0.1, 0, 0.11);
    if (b - a > 0.3) bosses2(p, a + 0.07, b - 0.07, 0.46, Y.plinth - 0.15);
    p.run([[a, 0], [b, 0]], [[0.11, Y.plinth - 0.13], [0.2, Y.plinth - 0.08], [0.2, Y.plinth], [0, Y.plinth + 0.03]], RIM);
  }
  for (const [x, w] of DOORS) portal(p, x, w, TOP - w / 2);
  DOORS.forEach(([x, w], i) => leaves(p, x, w, i));
  cornices(p, Y.a0, Y.a1);

  const wins = ROW(Y.mezz, Y.mezzTop, 1.1, 1.06);
  p.wall(RIM, 0, L, Y.a1 - 0.1, Y.b0 + 0.2, wins, 0, 0.3);
  for (const w of wins) { glazed(p, w, 0.7); frame(p, LEDGE, w, 0.17, 0.09, 0, false); }
  for (const x of PAIRS) p.box(LEDGE, x - 0.05, x + 0.05, Y.mezz, Y.mezzTop + 0.16, 0, 0.11);
  const wide = [...AXES.map((x): Win => ({ x, w: 1.48, lo: Y.mezz - 0.3, hi: Y.mezzTop + 0.16 })), ...PAIRS.map((x): Win => ({ x, w: 2.92, lo: Y.mezz - 0.3, hi: Y.mezzTop + 0.16 }))];
  bosses(p, 0.02, L - 0.02, Y.a1 + 0.16, Y.mezzTop + 0.17, 0.33, 0.72, wide);
  // long flat course over the windows
  bosses(p, 0.02, L - 0.02, Y.mezzTop + 0.19, Y.b0 - 0.02, 0.3, 1.45, []);
  cornices(p, Y.b0 + 0.1, Y.b1);
  p.run([[0, 0], [L, 0]], [[0, Y.b0 - 0.04], [0.06, Y.b0], [0.06, Y.b0 + 0.1], [0.02, Y.b0 + 0.14]], LEDGE);
}
/** brown cornice with fine teeth between two floors */
function cornices(p: Part, y0: number, y1: number): void {
  const path: Pt2[] = [[0, 0], [L, 0]];
  p.run(path, [[0, y0], [0.05, y0 + 0.02], [0.05, y1 - 0.4], [0.09, y1 - 0.38], [0.09, y1 - 0.26], [0.16, y1 - 0.24], [0.3, y1 - 0.2], [0.3, y1 - 0.1], [0.36, y1 - 0.02], [0.36, y1], [0, y1 + 0.04]], LEDGE);
  p.detail(0.07, () => { const n = Math.round(L / 0.13); for (let i = 0; i < n; i++) p.box(LEDGE, ((i + 0.2) * L) / n, ((i + 0.8) * L) / n, y1 - 0.37, y1 - 0.27, 0.08, 0.16); });
}
const bosses2 = (p: Part, a: number, b: number, y0: number, y1: number): void => { const q = new Part(); bosses(q, 0, b - a, y0, y1, y1 - y0, b - a + 1, []); p.add(q, a, 0, 0.07); };

/** what closes each doorway: steel leaves with slats or a lattice over them; the second is the carved door of the house */
function leaves(p: Part, x: number, w: number, i: number): void {
  const z = -0.4;
  const spring = TOP - w / 2;
  const [l, r] = [x - w / 2, x + w / 2];
  const n = 18;
  // dark ground of the round head, bar at its foot
  for (let k = 0; k < n; k++) { const at = (j: number): [number, number, number] => [x + (w / 2 + 0.07) * Math.cos((j * Math.PI) / n), spring + (w / 2 + 0.07) * Math.sin((j * Math.PI) / n), z - 0.04]; p.tri('#17181a', [x, spring, z - 0.04], at(k), at(k + 1)); }
  p.box(IRON, l, r, spring - 0.12, spring + 0.04, z - 0.04, z + 0.07);
  if (i === 0 || i === 4) p.detail(0.05, () => { for (let y = spring + 0.08; y < TOP - 0.06; y += 0.09) { const h = Math.sqrt((w / 2) ** 2 - (y - spring) ** 2); p.quad('#3a3c40', [x - h, y, z + 0.02], [x + h, y, z + 0.02], [x + h, y + 0.07, z - 0.03], [x - h, y + 0.07, z - 0.03]); } });
  else fan(p, x, spring + 0.04, w / 2 - 0.02, z + 0.02);
  p.box('#141517', l, r, 0.02, spring, z - 0.14, z - 0.06);
  if (i !== 1) {
    for (const s of [-1, 1]) {
      const [a, b] = s < 0 ? [l, x - 0.012] : [x + 0.012, r];
      p.box('metal#2f3134', a, b, 0.03, spring - 0.12, z - 0.02, z);
      for (const [c, d] of [[a, a + 0.07], [b - 0.07, b]]) p.box('metal#2f3134', c, d, 0.03, spring - 0.12, z, z + 0.03);
      for (const y of [0.06, 1.2, spring - 0.24]) p.box('metal#2f3134', a, b, y, y + 0.08, z, z + 0.03);
    }
    p.box('metal#8b8d8f', x + 0.07, x + 0.1, 1.08, 1.24, z + 0.03, z + 0.09);
    if (i === 4) for (const [y, m] of [[2.0, '#d8d8d4'], [1.62, '#d8d8d4']] as Array<[number, Mat]>) { p.box(m, x + 0.24, x + 0.58, y, y + 0.32, z + 0.03, z + 0.04); p.box('#a8342c', x + 0.3, x + 0.52, y + 0.1, y + 0.13, z + 0.04, z + 0.043); }
    return;
  }
  // carved oak: each leaf with a grille of iron over an oval and two panels
  for (const s of [-1, 1]) {
    const c = x + (s * w) / 4;
    const h = w / 4 - 0.01;
    p.box(OAK, c - h, c + h, 0.12, spring - 0.12, z - 0.03, z);
    bevel(p, OAK, [[c - h + 0.1, 0.24], [c + h - 0.1, 0.24], [c + h - 0.1, 0.92], [c - h + 0.1, 0.92]], z, 0.06, 0.04, 1.4);
    bevel(p, OAK, [[c - h + 0.1, 1.04], [c + h - 0.1, 1.04], [c + h - 0.1, 1.9], [c - h + 0.1, 1.9]], z, 0.05, 0.03, 1.3);
    p.on([c - 1, z + 0.05], [c + 1, z + 0.05], (q) => { q.arc(OAK, 1, 1.47, 0.16, 0.24, 0, 0.04, 0, Math.PI * 2, 20); q.ball(OAK, [1, 1.47, 0], [0.13, 0.16, 0.05], 10); });
    p.flat('glass#2b343a', c - h + 0.12, c + h - 0.12, 2.06, spring - 0.3, z + 0.006);
    for (const [a, b] of [[c - h + 0.08, c - h + 0.13], [c + h - 0.13, c + h - 0.08]]) p.box(OAK, a, b, 2.02, spring - 0.26, z, z + 0.05);
    for (const y of [2.02, spring - 0.3]) p.box(OAK, c - h + 0.08, c + h - 0.08, y, y + 0.05, z, z + 0.05);
    p.detail(0.03, () => { for (let k = -1; k <= 1; k++) p.limb(IRON, [c + k * 0.11, 2.06, z + 0.03], [c + k * 0.11, spring - 0.3, z + 0.03], 0.011, 0.011, 4); for (let y = 2.25; y < spring - 0.4; y += 0.3) p.arc(IRON, c, y, 0.07, 0.092, z + 0.02, z + 0.04, 0, Math.PI * 2, 12); });
    // wall lamps
    const e = x + s * (w / 2 + 0.56);
    p.box('metal#c9c4b8', e - 0.05, e + 0.05, 3.18, 3.42, 0.08, 0.2); p.box('lamp#fff0cf', e - 0.09, e + 0.09, 3.1, 3.4, 0.2, 0.36, true);
  }
  p.box(OAK, x - 0.05, x + 0.05, 0.12, spring - 0.12, z, z + 0.08); p.box('metal#a88a4e', x + 0.09, x + 0.12, 1.1, 1.36, z, z + 0.08);
  p.box('#8f897c', l, r, 0, 0.12, z - 0.3, 0.1);
  p.box('#ecebe4', x - 0.16, x + 0.16, spring + 0.46, spring + 0.74, z + 0.03, z + 0.045); number(p, '#22305c', '18', x, spring + 0.51, 0.18, z + 0.047);
}

/** first floor with pilasters, second with herms and gables; every bay stands forward by itself */
function noble(p: Part): void {
  const one = ROW(Y.one, Y.oneTop, 1.18, 1.0);
  const two = ROW(Y.two, Y.twoTop, 1.2, 1.0);
  p.wall(PALE, 0, L, Y.b1, 15.3, one, 0, 0.3); p.wall(PALE, 0, L, 15.3, Y.attic, two, 0, 0.3);
  for (const w of [...one, ...two]) glazed(p, w, 0.78);
  for (const w of [...one.slice(0, 5), ...two.slice(0, 5)]) frame(p, PALE, w, 0.16, 0.07, 0, false);
  for (const w of [...one.slice(5), ...two.slice(5)]) frame(p, PALE, w, 0.1, 0.06, 0, false);
  // plain band at the height of the balustrade
  p.run([[0, 0], [L, 0]], [[0, Y.rail1 - 0.16], [0.05, Y.rail1 - 0.12], [0.05, Y.rail1 - 0.02], [0, Y.rail1]], PALE);
  const bay = (x: number, half: number, posts: number[], wide: boolean): void => {
    pedestal2(p, x, posts, Y.b1 + 0.03, Y.rail1 - Y.b1 - 0.03, 0.24);
    for (const u of posts) ionic(p, x + u, Y.rail1, Y.cap);
    beam(p, x - half, x + half, Y.cap, Y.c1, 0.16);
    pedestal2(p, x, posts, Y.c1, Y.rail2 - Y.c1, 0.42);
    for (const u of posts) if (Math.abs(u) > 0.1) herm(p, x + u, Y.rail2, Y.herm); else { p.box(PALE, x - 0.17, x + 0.17, Y.rail2, Y.herm, 0, 0.1); p.box(PALE, x - 0.2, x + 0.2, Y.herm - 0.12, Y.herm - 0.04, 0, 0.14); }
    // beam of the herms: two steps, plain frieze, teeth, low gable
    beam(p, x - half, x + half, Y.herm, Y.gable + 0.02, 0.42);
    gable(p, x, half + (wide ? 0.36 : 0.33), Y.gable, 0.72, 0.42);
  };
  for (const x of AXES) bay(x, 1.15, [-0.96, 0.96], false);
  for (const x of PAIRS) bay(x, 1.72, [-1.5, 0, 1.5], true);
  // corner stones, long and short
  const n = 28;
  const h = (Y.gable + 0.5 - Y.b1 - 0.3) / n;
  for (const s of [0, 1]) for (let i = 0; i < n; i++) { const w = i % 2 ? 0.46 : 0.32; const [a, b] = s ? [L - w, L - 0.01] : [0.01, w]; const y = Y.b1 + 0.28 + i * h; bevel(p, PALE, [[a, y + 0.015], [b, y + 0.015], [b, y + h - 0.015], [a, y + h - 0.015]], 0, 0.08, 0.03, 0.96 + 0.07 * hash(i, s)); }
}
/** pedestals under the pilasters with balusters between them */
function pedestal2(p: Part, x: number, posts: number[], y: number, h: number, d: number): void {
  for (const u of posts) pedestal(p, x + u, 0.44, y, h, d);
  for (let i = 0; i + 1 < posts.length; i++) parapet(p, x + posts[i] + 0.22, x + posts[i + 1] - 0.22, y, h, d - 0.11);
}

/** round windows between pairs of flat pilasters, great cornice */
function attic(p: Part): void {
  const wins = ROW(Y.attic + 0.05, Y.crown, 1.16, 1.0).map((w): Win => ({ ...w, hi: Y.spring + w.w / 2, arch: true }));
  p.wall(WHITE, 0, L, Y.attic, Y.eave, wins, 0, 0.3);
  p.run([[0, 0], [L, 0]], [[0, Y.attic - 0.3], [0.05, Y.attic - 0.28], [0.12, Y.attic - 0.16], [0.4, Y.attic - 0.12], [0.44, Y.attic - 0.02], [0.44, Y.attic], [0, Y.attic + 0.05]], PALE);
  for (const w of wins) { glazed(p, w, 0.7); round(p, w.x, w.w); }
  const flat = (x: number, w: number): void => { p.box(WHITE, x - w / 2, x + w / 2, Y.attic, Y.frieze - 0.42, 0, 0.13); p.run([[x - w / 2, 0], [x - w / 2, 0.13], [x + w / 2, 0.13], [x + w / 2, 0]], [[0, Y.frieze - 0.52], [0.05, Y.frieze - 0.46], [0.05, Y.frieze - 0.38], [0, Y.frieze - 0.34]], WHITE); p.box(WHITE, x - w / 2 - 0.02, x + w / 2 + 0.02, Y.attic, Y.attic + 0.2, 0, 0.17); };
  for (const k of [-1.5, -0.5, 0.5, 1.5]) for (const s of [-1, 1]) flat(M + k * 3 + s * 0.43, 0.4);
  for (const s of [-1, 1]) { for (const [u, w] of [[7.05, 0.32], [7.52, 0.32], [11.12, 0.32], [11.54, 0.34]]) flat(M + s * u, w); }
  cornice(p, L, 27);
}

/** outline as a flat plate; seen from behind when it runs clockwise */
const p2 = (p: Part, m: Mat, o: Pt2[], z: number): void => { for (let i = 1; i + 1 < o.length; i++) p.tri(m, [...o[0], z], [...o[i], z], [...o[i + 1], z], 0.9); };
/** loft behind the cornice: concrete rail on short posts, steep slate, dormers with glass cheeks, two roofed-over terraces cut into it */
function loft(p: Part): void {
  const TILE: Mat = 'scale#59646b';
  const [y0, y1, y2] = [Y.eave + 0.02, 28.5, 29.71];
  const [d0, d1, d2] = [-0.95, -2.2, -7.1];
  const cuts: Pt2[] = [M - 6, M + 6].map((x) => [x - 1.35, x + 1.35]);
  const stretch = [0, ...cuts.flat(), L];
  const roofed = (a: number, b: number): void => { p.quad(TILE, [a, y0, d0], [b, y0, d0], [b, y1, d1], [a, y1, d1]); p.box('metal#828c90', a, b, y1 - 0.05, y1 + 0.04, d1 - 0.05, d1 + 0.06); p.quad('seam#97a3a8', [a, y1, d1], [b, y1, d1], [b, y2, d2], [a, y2, d2]); };
  for (let i = 0; i < stretch.length; i += 2) roofed(stretch[i], stretch[i + 1]);
  p.box('#8c9093', 0, L, Y.eave - 0.1, y0, d0 - 0.1, 0.1);
  for (const [a, b] of cuts) {
    const [f, back] = [26.15, -4.0];
    const top = y1 + ((y2 - y1) * (back - d1)) / (d2 - d1);
    p.box('#a59c8c', a, b, f - 0.1, f, back, d0 + 0.2, true);
    p.quad('#d9d8d2', [a, y0, d0 + 0.2], [b, y0, d0 + 0.2], [b, f + 0.02, d0 + 0.2], [a, f + 0.02, d0 + 0.2]);
    // cheeks, glazed back
    for (const x of [a, b]) { const o: Array<[number, number, number]> = [[x, f, d0 - 0.25], [x, y1, d1], [x, top, back], [x, f, back]]; for (const q of [o, o.slice().reverse()]) p.quad('#cfcfc9', q[0], q[1], q[2], q[3], 0.85); }
    p.on([a, back], [b, back], (q, l) => { q.box('#d4d4ce', 0, l, f, top, -0.1, 0); for (let i = 0; i < 3; i++) q.pane({ x: ((i + 0.5) * l) / 3, w: l / 3 - 0.06, lo: f + 0.1, hi: top - 0.2 }, 0.02, '#e8e8e4', 1, 0, 0.07, '#52646c'); });
    p.quad('seam#97a3a8', [a, top, back], [b, top, back], [b, y2, d2], [a, y2, d2]);
    p.box('metal#828c90', a, b, top - 0.06, top + 0.05, back - 0.05, back + 0.08);
    for (const x of [a + 0.3, b - 0.3]) { p.box('#8d8579', x - 0.2, x + 0.2, f, f + 0.4, -1.5, -1.1, true); shrub(p, '#4e6b3a', [x, f + 0.68, -1.3], [0.32, 0.4, 0.32]); }
  }
  // walls towards the neighbours as high as the loft
  for (const [x, s] of [[0, -1], [L, 1]]) p.on(s < 0 ? [x, d2 - 0.6] : [x, 0], s < 0 ? [x, 0] : [x, d2 - 0.6], (q, l) => {
    const u = (d: number): number => (s < 0 ? l + d : -d);
    const o: Pt2[] = [[u(0), 25], [u(0), y0], [u(d0), y0], [u(d1), y1], [u(d2), y2], [u(d2 - 0.6), y2], [u(d2 - 0.6), 25]];
    q.prism('#d2ccc0', s < 0 ? o : o.slice().reverse(), -0.12, 0);
    // and its face towards the terrace
    p2(q, '#d2ccc0', s < 0 ? o.slice().reverse() : o, -0.12);
  });
  // rail: beam on round posts, closed before the dormers
  const z = -0.3;
  p.box('#dcdcd8', 0, L, 26.62, 26.95, z - 0.14, z + 0.14, true);
  const dorm = [M - 9.35, M - 3, M, M + 3, M + 9.35];
  for (let x = 0.6; x < L; x += 1.48) if (!dorm.some((c) => Math.abs(c - x) < 0.95)) p.lathe('#dcdcd8', [[0.11, y0], [0.11, 26.63]], x, z, 14);
  for (const c of dorm) {
    p.box('#dcdcd8', c - 0.92, c + 0.92, y0, 26.62, z - 0.1, z + 0.1, true);
    dormer(p, c);
  }
}
/** dormer: white posts, glass in front and on both cheeks, low curved metal roof */
function dormer(p: Part, c: number): void {
  const [f, t, z, b] = [26.3, 29.1, -1.1, -4.4];
  const w = 0.84;
  const white: Mat = '#e6e7e4';
  p.on([c - w, z], [c + w, z], (q, l) => { q.box(white, 0, l, f - 0.5, f + 0.12, -0.12, 0.03); for (const s of [0, 1]) q.pane({ x: l * (0.25 + 0.5 * s), w: l / 2 - 0.08, lo: f + 0.12, hi: t }, -0.05, white, 1, 0, 0.09, '#5e717b'); q.box(white, l / 2 - 0.05, l / 2 + 0.05, f, t, -0.1, 0.02); });
  for (const s of [-1, 1]) {
    p.on(s > 0 ? [c + w, z] : [c - w, b], s > 0 ? [c + w, b] : [c - w, z], (q, l) => {
      // the cheek is glazed as far as the roof leaves it free
      const u = (d: number): number => (s > 0 ? z - d : l - (z - d));
      const tri: Pt2[] = s > 0 ? [[u(-1.1), f], [u(-2.2), 28.5], [l, 29.05], [l, t], [0, t]] : [[l, f], [l, t], [0, t], [0, 29.05], [u(-2.2), 28.5]];
      q.prism('glass#61757f', tri, -0.02, 0); const e = s > 0 ? 0.05 : l - 0.05;
      q.box(white, e - 0.06, e + 0.06, f - 0.3, t, -0.03, 0.03); q.box(white, 0, l, t - 0.12, t, -0.03, 0.03); const m = s > 0 ? 1.0 : l - 1.0; q.box(white, m - 0.04, m + 0.04, 28.2, t, -0.02, 0.03);
    });
  }
  const o: Pt2[] = [];
  for (let i = 0; i <= 8; i++) { const a = -1 + i / 4; o.push([c + a * (w + 0.12), t + 0.02 + 0.2 * (1 - a * a)]); }
  for (let i = 0; i < 8; i++) p.quad('metal#7b868c', [o[i][0], o[i][1], z + 0.22], [o[i + 1][0], o[i + 1][1], z + 0.22], [o[i + 1][0], o[i + 1][1] + 0.12, b], [o[i][0], o[i][1] + 0.12, b]);
  // the low vault stands a hand over the roof where it ends: closed towards the terrace
  for (let i = 0; i < 8; i++) p.quad('metal#6d777c', [o[i + 1][0], t - 0.2, b], [o[i][0], t - 0.2, b], [o[i][0], o[i][1] + 0.12, b], [o[i + 1][0], o[i + 1][1] + 0.12, b]);
  p.prism('metal#6d777c', [[c - w - 0.12, t - 0.06], [c + w + 0.12, t - 0.06], ...o.slice().reverse()], z + 0.12, z + 0.22);
}

/** glasshouse on the roof terrace, plants in boxes along its edge */
function terrace(p: Part): void {
  const c: Pt2 = [64.6, -1100.3];
  const q = new Part();
  const [w, d, f, t] = [2.9, 2.7, 29.25, 31.5];
  const steel: Mat = 'metal#59636a';
  for (const [a, b] of [[[-w, d], [w, d]], [[w, d], [w, -d]], [[w, -d], [-w, -d]], [[-w, -d], [-w, d]]] as Array<[Pt2, Pt2]>) q.on(a, b, (o, l) => { const n = Math.round(l / 1.1); for (let i = 0; i < n; i++) o.pane({ x: ((i + 0.5) * l) / n, w: l / n - 0.02, lo: f + 0.1, hi: t }, 0, steel, 1, 1, 0.06, '#5b717a'); o.box(steel, 0, l, f, f + 0.1, -0.1, 0.05); o.box(steel, 0, l, t, t + 0.12, -0.1, 0.06); });
  const k = 1.0;
  for (let i = 0; i < 4; i++) {
    const r = [[[-w, d], [w, d], [k, k], [-k, k]], [[w, d], [w, -d], [k, -k], [k, k]], [[w, -d], [-w, -d], [-k, -k], [k, -k]], [[-w, -d], [-w, d], [-k, k], [-k, -k]]][i] as Pt2[];
    const v = r.map(([x, z], j): [number, number, number] => [x, j < 2 ? t + 0.1 : t + 0.75, z]);
    q.quad('glass#66808a', v[0], v[1], v[2], v[3]);
    for (let j = 0; j <= 5; j++) { const m = (o: number, e: number): [number, number, number] => [v[o][0] + ((v[e][0] - v[o][0]) * j) / 5, v[o][1], v[o][2] + ((v[e][2] - v[o][2]) * j) / 5]; q.limb(steel, m(0, 1), m(3, 2), 0.035, 0.035, 5); }
  }
  q.box('#e4e4e0', -k, k, t + 0.6, t + 0.95, -k, k, true);
  p.add(q, c[0], 0, c[1], turn(N, S));
  for (const [s, e] of [[3.2, 8.6], [5.6, 8.4], [14.6, 9.4], [17.0, 9.8], [19.6, 8.9], [16.0, 14.5], [12.4, 15.6]]) { const [x, z] = spot(N, S, s, -e); p.box('#8d8579', x - 0.35, x + 0.35, 29.25, 29.72, z - 0.35, z + 0.35, true); shrub(p, '#55713f', [x, 30.05, z], [0.5, 0.48 + 0.3 * hash(s, e), 0.5]); }
}

export default (data: CityData): HeroModuleResult => {
  const p = new Part();
  p.on(N, S, (q) => { base(q); noble(q); attic(q); loft(q); });
  terrace(p);
  // the slope to the street and the block the model draws for the glasshouse are built above
  const own = survey.FACES.filter((f) => !(f.some((v) => v[2] < 27.7 && Math.hypot(v[0] - N[0], v[1] - N[1]) < 1) || f.every((v) => v[2] > 30.5)));
  const floors: Pt2[] = [[1.2, 3.2], [6.8, 8.9], [11.2, 13.6], [16.3, 18.6], [21.2, 23.1], [25.2, 27.0]];
  const front = survey.WALLS.findIndex((w) => Math.hypot(w[0] - N[0], w[1] - N[1]) < 0.05);
  snug(p, { ...survey, FACES: own }, [front], floors, { wall: '#d2ccc0', trim: '#d9d4c9', sash: '#e6e3da', tile: 'seam#97a3a8', flat: '#a79f92', side: 'metal#8a9498' }, 27.4);
  const [a, b] = [turn(N, S), turn(N, S) + Math.PI / 2];
  stack(p, survey, 53.6, -1094.8, 1.5, 6, b); stack(p, survey, 75.6, -1107.0, 1.5, 4, a); stack(p, survey, 63.6, -1083.0, 1.4, 6, b);
  for (const [x, z] of [[63.9, -1088.0], [66.3, -1089.6], [68.7, -1091.3], [71.1, -1092.9]]) skylight(p, survey, [x, z], dir(N, S), 1.5, 1.6);

  const group = new THREE.Group();
  group.name = 'esslinggasse-18';
  group.add(...meshes(p, data, 'context-1945'));
  clearStamps();
  return { group, emissiveMaterials: litSkins(), skipIds: [] };
};

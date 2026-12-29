import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import * as THREE from 'three';
import { litSkins, meshes, Part } from '../heroes/iconicKit';
import { archFront, attic, garlands, lowStorey, pavilion, pavilionGable, pavJut, PAV, ringWing } from './universitaet/front';
import { flank, portico, ramps, stairs, tower } from './universitaet/centre';
import { greatCourt, RIM } from './universitaet/court';
import { AXIS, basement, BELT, C, clearStamps, cornice, EAVE, EDGES, HALF, ledges, LIFT, mir, ORIGIN, outline, PIL, TOP, TURN, CAP, type Edge, type Jut } from './universitaet/plan';
import { brownAttic, brownRisalit, library } from './universitaet/rear';
import { roofs, wells } from './universitaet/roofs';
import { ashlarStorey, endWall, longFront, lowWing, RIS, risalit, risalitAttic, streetDoor, UP } from './universitaet/sides';

/**
 * Main building of the University of Vienna, Heinrich von Ferstel, 1873-84.
 * Plan and roof heights: Vienna's building model and laser survey (data.wien.gv.at); coverings, ramps and the court: its orthophoto;
 * storeys and members: photographs on Wikimedia Commons, listed with their authors in reference/landmarks/universitaet/meta.json.
 */

/** names on the frieze tablets that can be read in the photographs, by front and bay from the left; the others stay blank */
const NAMES: Record<string, string[]> = {
  front: [' ', 'RAYMUNDUS A P·', 'BONAVENTURA', 'THOMAS AQUIN·', 'BERNARDUS', 'ANSELMUS', 'ORIGENES'],
};

const even = (n: number, len: number): number[] => Array.from({ length: n }, (_, i) => ((i + 0.5) * len) / n);

/** one stretch of the outline from the pavement to the cornice of the main storey, and what stands above it */
function front(p: Part, e: Edge): void {
  const { len, kind, i, north } = e;
  const [rough, course] = e.convex ? [0.2, 0.09] : [0, 0];
  const seed = i * 13 + (north ? 7 : 0);
  if (kind === 'pavilion') {
    const ring = i >= 18;
    basement(p, len, rough, [len / 2], { seed });
    if (ring) lowStorey(p, len, course, [len / 2], PAV.map((x) => [(x * len) / 10.8, 1.08]));
    else ashlarStorey(p, len, course, [len / 2]);
    pavilion(p, len, { name: ring ? (i === 24 && !north ? 'J· ANDREAE' : ' ') : '' });
    pavilionGable(p, len);
    attic(p, 0.1, len - 0.1, [0.75, 3, len - 3, len - 0.75], EAVE, 1.4, C.pale, 0.82, -0.12, 0.27);
    return;
  }
  if (kind === 'front') {
    const step = 4.26;
    const x0 = north ? len - 7 * step : 0;
    const xs = Array.from({ length: 7 }, (_, k) => x0 + (k + 0.5) * step);
    basement(p, len, rough, xs, { seed });
    lowStorey(p, len, course, xs, Array.from({ length: 8 }, (_, k): [number, number] => [Math.min(len - 0.4, Math.max(0.4, x0 + k * step)), 1.02]));
    archFront(p, len, 0, 7, x0, step, NAMES[north ? 'north' : 'front'] ?? Array(7).fill(' '));
    attic(p, 0, len, Array.from({ length: 7 }, (_, k) => x0 + (k + (north ? 0 : 1)) * step).map((x) => Math.min(len - 0.45, Math.max(0.45, x))), EAVE, 1.4, C.pale, 0.82, -0.12, 0.27);
    return;
  }
  if (kind === 'corner') {
    basement(p, len, rough, [len / 2], { seed });
    lowStorey(p, len, course, [len / 2], []);
    archFront(p, len, 0, 1, 0, len, [north ? ' ' : 'CUJACIUS']);
    attic(p, 0, len, [], EAVE, 1.4);
    return;
  }
  if (kind === 'ringWing') {
    basement(p, len, rough, even(5, len), { seed });
    lowStorey(p, len, course, even(5, len), Array.from({ length: 6 }, (_, k): [number, number] => [Math.min(len - 0.45, Math.max(0.45, (k * len) / 5)), k % 5 ? 1.02 : 0.9]));
    ringWing(p, len, Array(5).fill(' '));
    attic(p, 0, len, [1, 2, 3, 4].map((k) => (k * len) / 5), EAVE, 1.4, C.pale, 0.82, -0.12, 0.27);
    return;
  }
  if (kind === 'sideWing' || kind === 'backWing') {
    const n = kind === 'sideWing' ? 4 : 9;
    basement(p, len, rough, even(n, len), { seed });
    ashlarStorey(p, len, course, even(n, len));
    lowWing(p, len, n);
    if (i === 16) attic(p, 0, len, [1, 2, 3].map((k) => (k * len) / 4), EAVE, 1.3);
    return;
  }
  if (kind === 'side') {
    basement(p, len, rough, even(13, len), { seed });
    ashlarStorey(p, len, course, even(13, len));
    longFront(p, len, 13);
    attic(p, 0, len, Array.from({ length: 12 }, (_, k) => ((k + 1) * len) / 13), TOP, 1.2);
    return;
  }
  if (kind === 'risalit') {
    const xs = [0, 1, 2].map((k) => (RIS[k] + RIS[k + 1]) / 2);
    // street doors in the risalits next to the Ring
    const door = i === 14;
    const at = door ? [xs[0], xs[2]] : xs;
    basement(p, len, rough, at, { seed, doors: door ? [{ x: xs[1], w: 1.95, lo: -1.2, hi: 2.75 }] : [] });
    ashlarStorey(p, len, course, xs);
    if (door) streetDoor(p, xs[1]);
    risalit(p, len, course);
    risalitAttic(p, len, C.side, TOP);
    return;
  }
  if (kind === 'backRisalit') {
    basement(p, len, rough, [2.6, 5.65, 8.7], { seed, m: '#92826f', joint: '#706251', plinth: C.brown });
    brownRisalit(p, len);
    attic(p, 0.1, len - 0.1, [0.6, 3.84, 7.46, len - 0.6], 32.95, 1.0, C.brown);
    return;
  }
  if (kind === 'back') {
    const step = (len - 3.36) / 9;
    basement(p, len, rough, Array.from({ length: 9 }, (_, k) => 1.68 + (k + 0.5) * step), { seed, m: '#908d7b', joint: '#74715f', plinth: C.green });
    library(p, len);
    attic(p, 0, len, Array.from({ length: 10 }, (_, k) => Math.min(len - 0.5, Math.max(0.5, 1.68 + k * step))), TOP, 1.05, C.green);
    return;
  }
  if (kind === 'centre') {
    for (const [a, b] of [[0, 2.14], [18.04, len]]) { const q = new Part(); flank(q, b - a, a ? rough : 0); p.add(q, a, 0, 0); }
    const q = new Part();
    portico(q);
    stairs(q);
    p.add(q, 2.14, 0, 0);
    return;
  }
  // short returns
  const brown = i < 3;
  const m = brown ? C.brown : i >= 17 ? C.stone : C.side;
  basement(p, len, rough, len > 3 ? [len / 2] : [], { seed, ...(brown ? { m: '#92826f', joint: '#706251', plinth: C.brown } : {}) });
  if (i === 28) p.box(C.stone, 0, len, -1.2, 3.25, 0, 0.21);
  if (i >= 17 && len < 3) lowStorey(p, len, course, [], []);
  else ashlarStorey(p, len, course, len > 3 ? [len / 2] : [], { stone: m, field: m, joint: brown ? C.brownDark : '#b9b09d' });
  // beside a risalit the upper storeys stand back with its quoins
  const [x0, x1] = [i === 11 || i === 15 ? 0.35 : 0, i === 9 || i === 13 ? len - 0.35 : len];
  p.wall(m, x0, x1, BELT, CAP + 0.1, [], 0, 0);
  p.box(m, x0, x1, BELT, 13.3, 0, 0.14);
  if (len > 1) garlands(p, m, x0 + 0.1, x1 - 0.1, 20.18, 0.06);
  if (i === 28 || (i >= 17 && i < 28)) return;
  if (len > 1.5) {
    if (i === 2) return;
    p.wall(m, x0, x1, EAVE, TOP, [], 0, 0);
  }
}

/** how far the cornices step forward over columns */
const jut = (e: Edge): Jut => {
  if (e.kind === 'pavilion') return pavJut(e.len);
  if (e.kind === 'centre') return [[2.14, 18.04, 5]];
  if (e.kind === 'risalit') return [[0, 1.25, -0.35], [e.len - 1.25, e.len, -0.35]];
  return [];
};

export default (data: CityData): HeroModuleResult => {
  clearStamps();
  const body = new Part();
  for (const e of EDGES) body.on(e.a, e.b, (q) => front(q, e));
  // ledge, belt and main cornice run round the whole building
  // the ledge stops at the portico, whose vestibule has doors in its way
  const mid = EDGES.find((e) => e.kind === 'centre')!;
  const on = (x: number): Pt2 => [mid.a[0] + ((mid.b[0] - mid.a[0]) * x) / mid.len, mid.a[1] + ((mid.b[1] - mid.a[1]) * x) / mid.len];
  const round = [...EDGES.slice(EDGES.indexOf(mid) + 1), ...EDGES.slice(0, EDGES.indexOf(mid))].map((e) => e.a);
  const belt = outline((e) => (e.kind === 'centre' ? [[2.14, 18.04, 5]] : []));
  ledges(body, C.stone, [on(18.04), ...round, mid.a, on(2.14)]);
  cornice(body, C.stone, belt, PIL, BELT, 0.72, { closed: true, dentil: 0.42, bracket: 0, arch: 0.24, frieze: 0.6, back: 0.2 });
  cornice(body, [C.stone, '#d2c6ae'], outline(jut), CAP, EAVE, 0.95, { closed: true, back: 0.9 });
  // cornices of the high parts: both long blocks, the library, the brown risalits
  for (const north of [false, true]) {
    const set = (o: Pt2[]): Pt2[] => (north ? o.map(mir).reverse() : o);
    const [w0, w1, w2] = [22.8, 81.2, 79.5];
    const street: Pt2[] = [[-38.1, 34.1], [-38.1, w1 - 0.35], [-36.85, w1 - 0.35], [-36.85, w1], [-25.35, w1], [-25.35, w1 - 0.35], [-24.1, w1 - 0.35], [-24.1, w2], [30.35, w2], [30.35, w1 - 0.35], [31.6, w1 - 0.35], [31.6, w1], [43.15, w1], [43.15, w1 - 0.35], [44.4, w1 - 0.35], [44.4, 30.4], [42.65, 30.4], [42.65, w0]];
    cornice(body, C.side, set(street), UP.cap, TOP, 0.85, { dentil: 0.6, bracket: 0.64, back: 0.9 });
    const wall = (a: Pt2, b: Pt2, y: number, m = C.side, q0 = false, q1 = false) => { const [c, d] = set([a, b]); body.on(c, d, (q, l) => { endWall(q, l, y, m, north ? q1 : q0, north ? q0 : q1); attic(q, 0.1, l - 0.1, [0.6, l / 3, (2 * l) / 3, l - 0.6], TOP, 1.2, C.side); }); };
    wall([-38.1, 34.1], [-38.1, w1 - 0.35], EAVE, C.side, false, true);
    wall([44.4, w1 - 0.35], [44.4, 30.4], EAVE, C.side, true, false);
    wall([42.65, 30.4], [42.65, w0], EAVE);
    const back: Pt2[] = [[-65.65, 22.8], [-66.9, 22.8], [-66.9, 34.1], [-38.8, 34.1]];
    cornice(body, C.brown, set(back), UP.cap, TOP, 0.85, { dentil: 0.6, bracket: 0.64, back: 0.2 });
    cornice(body, C.brown, set([[-38.8, 22.8], [-66.9, 22.8], [-66.9, 34.1], [-38.8, 34.1], [-38.8, 22.8]]), 32.1, 32.95, 0.7, { arch: 0.1, frieze: 0.35, bracket: 0, back: 0.7 });
    const [c, d] = set([[-66.9, 34.1], [-38.8, 34.1]]);
    body.on(c, d, (q, l) => { q.wall(C.brown, 0, l, CAP, TOP, [], 0, 0); brownAttic(q, l, false); attic(q, 0.1, l - 0.1, [0.6, 7, 14, 21, l - 0.6], 32.95, 1, C.brown); });
    const [f, g] = set([[-38.8, 22.8], [-66.9, 22.8]]);
    body.on(f, g, (q, l) => { q.wall(C.brown, 0, l, EAVE, 32.2, [], 0, 0); attic(q, 0.1, l - 0.1, [0.6, 7, 14, 21, l - 0.6], 32.95, 1, C.brown); });
    const [h, k] = set([[-38.8, 34.1], [-38.8, 22.8]]);
    body.on(h, k, (q, l) => { q.wall(C.brown, 0, l, TOP, 32.2, [], 0, 0); attic(q, 0.1, l - 0.1, [0.6, l / 2, l - 0.6], 32.95, 1, C.brown); });
  }
  cornice(body, C.green, [mir(HALF[0]), HALF[0]], UP.cap, TOP, 0.85, { dentil: 0.6, bracket: 0.64, back: 0.9 });
  // the court
  greatCourt(body);
  const [p0, p1, p2] = [[31.6, 9.7], [25.8, 9.7], [25.8, 2 * AXIS - 9.7]] as Pt2[];
  const low: Pt2[] = [[31.6, 2 * AXIS - 22.8], mir(p0), p2, p1, p0, [31.6, 22.8]];
  cornice(body, C.court, low, CAP, EAVE, 0.85, { back: 0.9 });
  const ring: Pt2[] = [...low, ...RIM.slice(1, 3)];
  cornice(body, C.court, ring, PIL + 0.15, BELT, 0.66, { closed: true, dentil: 0.42, bracket: 0, arch: 0.24, frieze: 0.68, back: 0.2 });
  cornice(body, C.court, [RIM[0], RIM[1], RIM[2], RIM[3]], CAP, EAVE, 0.62, { bracket: 0, back: 0.1 });
  cornice(body, C.court, [[42.65, 22.8], RIM[0], RIM[1], RIM[2], RIM[3], mir([42.65, 22.8])], UP.cap, TOP, 0.85, { dentil: 0.6, bracket: 0.64, back: 0.9 });
  courtTops(body);
  tower(body);
  wells(body);
  roofs(body);
  // blocks before the four domes on the Ring for the seated groups
  for (const w of [73.25, 43.75, 2 * AXIS - 43.75, 2 * AXIS - 73.25]) { body.box(C.pale, 67.9, 69.35, EAVE, 23.35, w - 1.45, w + 1.45, true); body.box(C.pale, 67.8, 69.45, 23.35, 23.5, w - 1.55, w + 1.55, true); }
  ramps(body, false);
  ramps(body, true);

  const root = new Part();
  root.add(body, ORIGIN[0], LIFT, ORIGIN[1], -TURN);
  const group = new THREE.Group();
  group.name = 'universitaet';
  group.add(...meshes(root, data));
  clearStamps();
  return { group, emissiveMaterials: litSkins(), skipIds: [] };
};

/** rails round the court and the gable of the middle block */
function courtTops(p: Part): void {
  const [a, b, c, d] = RIM;
  for (const [x, y, n] of [[a, b, 16], [c, d, 16], [b, c, 10]] as Array<[Pt2, Pt2, number]>) p.on(x, y, (q, l) => attic(q, 0, l, Array.from({ length: n - 1 }, (_, i) => ((i + 1) * l) / n), TOP, 1.2, C.court));
  for (const [x, y] of [[[31.6, 9.7], [31.6, 22.8]], [mir([31.6, 22.8]), mir([31.6, 9.7])]] as Array<[Pt2, Pt2]>) p.on(x, y, (q, l) => attic(q, 0, l, [0.5, l / 3, (2 * l) / 3, l - 0.5], EAVE, 1.2, C.court));
  // walls of the long blocks where they rise over the wings beside the middle
  for (const [x, y] of [[[42.65, 22.8], [31.6, 22.8]], [mir([31.6, 22.8]), mir([42.65, 22.8])]] as Array<[Pt2, Pt2]>) p.on(x, y, (q, l) => { q.wall(C.court, 0, l, EAVE - 0.5, UP.cap + 0.1, [], 0, 0); attic(q, 0, l, [l / 3, (2 * l) / 3], TOP, 1.2, C.court); });
  p.on(mir([25.8, 9.7]), [25.8, 9.7], (q, l) => {
    const [y, r, m] = [EAVE, 2.75, C.court];
    q.tri(m, [0, y, 0], [l, y, 0], [l / 2, y + r, 0]);
    for (const s of [-1, 1]) for (const [lo, hi, z] of [[0, 0.16, 0.6], [0.16, 0.4, 0.95]]) {
      const o: Pt2[] = [[l / 2 + s * (l / 2 + 0.95), y + lo], [l / 2 + s * (l / 2 + 0.95), y + hi], [l / 2, y + r + 0.25 + hi], [l / 2, y + r + 0.25 + lo]];
      q.prism(m, s > 0 ? o : o.reverse(), -0.4, z);
    }
  });
}

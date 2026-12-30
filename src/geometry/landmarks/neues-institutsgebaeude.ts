import * as THREE from 'three';
import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part, type Win } from '../heroes/iconicKit';
import { backs } from '../heroes/backs';
import { bluePlate } from '../fronts/streets/hohenstaufengassePieces';
import { mark } from '../../render/shading';
import { lay } from './arkaden/level';
import { clearStamps, stamp } from './palais-ephrussi/kit';

/**
 * Neues Institutsgebäude of the University of Vienna, Universitätsstraße 7: a square of wings round a court; the wing at the Universitätsstraße
 * stands on an open walk and is set off by joints of glass. Outline, piers and heights: city survey (data.wien.gv.at). Front after
 * "Universitätsstraße 04" (Buchhändler) on Wikimedia Commons, camera fitted to that outline; axes, heights and the place of every window were
 * measured in it. No free photograph shows the fronts to the Liebiggasse and the south: they go on with the same bays.
 */
const NE: Pt2 = [-876.79, -891.95], NW: Pt2 = [-929.46, -902.38], SW: Pt2 = [-943.5, -831.03], SE: Pt2 = [-890.94, -820.59];
/** where the wings begin behind the joints of glass */
const EJ: Pt2 = [-880.5, -873.28], WJ: Pt2 = [-933.12, -883.72];
/** the house behind the walk; it goes on above the roof as a storey set back */
const BNE: Pt2 = [-881.03, -889.08], BNW: Pt2 = [-926.67, -898.15], BSW: Pt2 = [-929.84, -882.19], BSE: Pt2 = [-884.19, -873.18];
/** zero of the photograph over the foot of the model; depth of the walk; length of the side up to the wing, of its stone part, of the joint */
const U = -0.25, DEEP = 3.6, SIDE = 19.03, STONES = 11.2, GAP = SIDE - STONES;
const STONE = 'slab#c9bea7', NICHE = 'slab#c0b59e', JOINT = '#8f8673', METAL = 'metal#4b565a', FRAME = '#384145', GLASS = ['#56636d', '#5d6973', '#4e5b66'], ROOF = '#9b9a94', EDGE = 'metal#8c9698';
/** bays: width of the opening, distance, first one, number */
const CELL = 2.83, STEP = 3.51, FIRST = 0.82, BAYS = 15;
/** heights: head of the walk, ribbon of windows, groove and top of the parapet, floor of the roof */
const HEAD = 4.4, RIB: [number, number] = [6.1, 8.1], GROOVE = 26.28, TOP = 26.75, DECK = 25.75 + U;
/** storeys from the top: lower and upper edge of the windows; `B` stands to the right in its bay, `A` to the left */
const ROWS: Array<[number, number, string]> = [
  [22.65, 25.35, 'BABBBBBABABBBBB'], [19.2, 21.95, 'ABBABBBBBBABBAB'], [15.75, 18.5, 'ABABABBBABBBBAB'], [12.25, 15.0, 'AABBBBABBBAABBB'], [8.8, 11.5, 'BBABBAABABBBABA'],
];
/** bands of stone that go through from corner to corner */
const BANDS: Array<[number, number]> = [[HEAD, RIB[0]], [RIB[1], 8.77], ...ROWS.slice(0, -1).map(([lo], i): [number, number] => [ROWS[i + 1][1] + 0.05, lo - 0.03]), [25.4, GROOVE - 0.06]];
const at = (i: number): number => FIRST + i * STEP;
const hash = (a: number, b: number): number => { const k = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return k - Math.floor(k); };

let sawn: THREE.MeshStandardMaterial | undefined;
/** sawn sandstone of 1962 has none of the stains and patches of old plaster */
function dress(kind: string, usual: () => THREE.MeshStandardMaterial): THREE.MeshStandardMaterial {
  if (kind !== 'slab') return usual();
  if (!sawn) mark((sawn = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86 })), 'G_CLEAN');
  return sawn;
}

/** slabs of sandstone side by side, no two of quite the same tone */
function slabs(q: Part, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, len: number, h: number): void {
  const n = Math.max(1, Math.round((x1 - x0) / len)), m = Math.max(1, Math.round((y1 - y0) / h));
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [x0 + ((x1 - x0) * i) / n, x0 + ((x1 - x0) * (i + 1)) / n, y0 + ((y1 - y0) * j) / m, y0 + ((y1 - y0) * (j + 1)) / m], light = 0.95 + 0.1 * hash(a * 3.7 + z1, c * 5.1);
    q.flat(STONE, a, b, c, d, z1, light);
    q.detail(0.012, () => { if (j) q.flat(JOINT, a, b, c - 0.006, c + 0.006, z1 + 0.002); if (i) q.flat(JOINT, a - 0.006, a + 0.006, c, d, z1 + 0.002); });
  }
  if (z1 - z0 < 0.02) return;
  q.quad(STONE, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], 0.9); q.quad(STONE, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], 0.8);
  q.quad(STONE, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], 0.92); q.quad(STONE, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], 0.92);
}
/** window of two lights over a sheet of dark metal, now and then a blind */
function sash(q: Part, x: number, w: number, lo: number, hi: number, z: number, panel: number, cols = 2): void {
  const pick = hash(x * 1.3, lo * 2.1), g = GLASS[Math.floor(hash(lo, x) * 3)];
  if (panel) { q.box(METAL, x - w / 2, x + w / 2, lo, lo + panel, z - 0.02, z + 0.05); q.detail(0.03, () => q.flat('#2c3437', x - w / 2, x + w / 2, lo + panel, lo + panel + 0.03, z + 0.052)); }
  q.pane({ x, w, lo: lo + panel, hi }, z, FRAME, cols, 1, 0.075, g);
  if (pick < 0.3) { const s = pick < 0.15 ? -1 : 1, h = (hi - lo - panel) * (0.3 + 0.7 * hash(x, hi)); q.flat(pick < 0.2 ? '#b9beba' : '#a9b2b3', x + (s < 0 ? -w / 2 + 0.08 : 0.04), x + (s < 0 ? -0.04 : w / 2 - 0.08), hi - 0.08 - h, hi - 0.08, z + 0.012); }
}
function coping(q: Part, x0: number, x1: number): void {
  for (const [a, b] of BANDS) slabs(q, x0, x1, a + U, b + U, -0.06, 0, 1.75, a < 5 ? 1.7 : 0.9);
  q.flat('#6d6555', x0, x1, GROOVE - 0.06 + U, GROOVE + U, -0.05); slabs(q, x0, x1, GROOVE + U, TOP + U, -0.05, 0.03, 1.75, 0.6);
}
/** storeys of windows over the ground floor: bands and piers in one plane, bays a little sunk; `street` where the front stands on the pavement */
function wall(q: Part, l: number, seed: number, street?: (x: number) => number): void {
  coping(q, 0, l);
  for (let i = 0; i <= BAYS; i++) {
    const [a, b] = [i ? at(i - 1) + CELL : 0, i < BAYS ? at(i) : l];
    for (const [lo, hi] of [RIB, ...ROWS.map(([u, v]) => [u - 0.03, v + 0.05])]) slabs(q, a, b, lo + U, hi + U, -0.06, 0, 2, 0.92); if (street) slabs(q, a, b, -1.4, HEAD + U, -0.3, 0, 2, 1.0);
  }
  for (let i = 0; i < BAYS; i++) {
    const c = at(i), e = c + CELL, [r0, r1] = [RIB[0] + U, RIB[1] + U];
    sash(q, c + CELL / 2, CELL, r0, r1, -0.24, 0, 3);
    q.quad(STONE, [c, r0, -0.06], [c, r0, -0.24], [c, r1, -0.24], [c, r1, -0.06], 0.8); q.quad(STONE, [e, r0, -0.24], [e, r0, -0.06], [e, r1, -0.06], [e, r1, -0.24], 0.8);
    q.quad(STONE, [c, r0, -0.06], [e, r0, -0.06], [e, r0, -0.24], [c, r0, -0.24], 0.95); q.quad(STONE, [c, r1, -0.24], [e, r1, -0.24], [e, r1, -0.06], [c, r1, -0.06], 0.6);
    ROWS.forEach(([lo, hi, row], k) => {
      const right = seed ? hash(i * 7.3 + seed, k * 3.1) > 0.36 : row[i] === 'B', x = c + (right ? 0.63 : 0.28) + 0.85, o: Win = { x, w: 1.7, lo: lo + U, hi: hi + U };
      q.wall(NICHE, c, e, lo - 0.03 + U, hi + 0.05 + U, [o], -0.05, 0.18); sash(q, x, 1.7, lo + U, hi + U, -0.23, 0.67);
    });
    if (street) { const sill = Math.max(0.36, street(c + CELL / 2) + 0.8); q.box(STONE, c, e, -1.4, sill, -0.26, -0.03); sash(q, c + CELL / 2, CELL, sill, HEAD + U, -0.28, 0, 3); }
  }
}
/** end of the block: three blind bays of stone on piers, a box of glass between them and the wing; the wing lies to the left with `right`, otherwise the other way about */
function end(q: Part, right: boolean): void {
  const l = SIDE, box = (a: number, b: number): Pt2 => (right ? [l - b, l - a] : [a, b]), cols = [[1.17, 3.78], [4.43, 7.13], [7.75, 10.45]], stop = [0, 1.17, 3.78, 4.43, 7.13, 7.75, 10.45, STONES];
  coping(q, ...box(0, STONES));
  for (let i = 0; i < stop.length; i += 2) {
    const [u, v] = box(stop[i], stop[i + 1]);
    for (const [lo, hi] of [RIB, ...ROWS.map(([a, b]) => [a - 0.03, b + 0.05])]) slabs(q, u, v, lo + U, hi + U, -0.06, 0, 2, 0.92);
    if (i) slabs(q, u, v, -1.4, HEAD + U, -0.93, 0, 2, 1.0), q.quad(STONE, [v, -1.4, -0.93], [u, -1.4, -0.93], [u, HEAD + U, -0.93], [v, HEAD + U, -0.93], 0.85);
  }
  for (const [a, b] of cols) { const [u, v] = box(a, b); for (const [lo, hi] of [RIB, ...ROWS.map(([c, d]) => [c - 0.03, d + 0.05])]) { slabs(q, u, v, lo + U, hi + U, -0.06, -0.055, 1.4, 1.2); q.flat('#7d7463', u, v, hi + U - 0.05, hi + U, -0.054); } }
  // glass of the joint, storey by storey, between the stone ends of block and wing
  const [u, v] = box(STONES, l), z = -0.62, lines = [HEAD, RIB[1] + 0.2, ...ROWS.map(([lo]) => lo - 0.2).reverse().slice(1), GROOVE - 0.5];
  lines.slice(1).forEach((hi, k) => { for (let i = 0; i < 4; i++) q.flat(['sky#7f97a3', 'sky#8aa0aa', 'sky#768e9b'][(k + i) % 3], u + ((v - u) * i) / 4, u + ((v - u) * (i + 1)) / 4, lines[k] + U, hi + U, z); q.box(FRAME, u, v, hi + U - 0.05, hi + U + 0.05, z, z + 0.08); });
  for (let i = 1; i < 4; i++) q.box(FRAME, u + ((v - u) * i) / 4 - 0.025, u + ((v - u) * i) / 4 + 0.025, HEAD + U, GROOVE - 0.5 + U, z, z + 0.06);
  q.box(METAL, u, v, HEAD - 0.12 + U, HEAD + 0.35 + U, -DEEP, z + 0.1); q.box(EDGE, u, v, GROOVE - 0.5 + U, TOP - 0.2 + U, z - 0.4, z + 0.12);
  const [s0, s1] = box(STONES - 0.01, STONES); q.box(STONE, s0, s1, HEAD + U, TOP + U, -0.7, -0.05);
}
/** covered walk behind the piers: across the front (`x` along it) and round both corners as far as the wings */
function walk(p: Part): void {
  const y1 = HEAD + U, front = (x: number): number => -0.97 + 0.0143 * x;
  p.on(NE, NW, (q, l) => {
    for (let i = 0; i <= BAYS; i++) { const [a, b] = [i ? at(i - 1) + CELL : 0, i < BAYS ? at(i) : l]; slabs(q, a, b, -1.4, y1, -1.17, 0, 2, 1.0); q.quad(STONE, [b, -1.4, -1.17], [a, -1.4, -1.17], [a, y1, -1.17], [b, y1, -1.17], 0.85); }
    q.quad('#8f897b', [0, y1, -0.05], [0, y1, -DEEP - 0.6], [l, y1, -DEEP - 0.6], [l, y1, -0.05], 0.75);
    for (let k = 0; k < 18; k++) { const [a, b] = [(l * k) / 18, (l * (k + 1)) / 18], [u, v] = [lay(front(a), 0.3), lay(front(b), 0.3)]; for (const [z0, z1] of [[0.02, -1.8], [-1.8, -DEEP - 0.6]]) q.quad('#a29d93', [a, u, z0], [b, v, z0], [b, v, z1], [a, u, z1]); }
    for (let i = 0; i < BAYS; i++) stamp(q, 'nig lamp', at(i) + 0.45, y1, -1.75, (t) => { t.box('#6b6e6c', -0.02, 0.02, -0.4, 0, -0.02, 0.02, true); t.lathe('lamp#e9e5da', [[0.13, -1.1], [0.14, -1.08], [0.14, -0.42], [0.0, -0.4]], 0, 0, 12); });
  });
  for (const [a, b, near, far] of [[EJ, NE, -0.97, -0.82], [NW, WJ, -0.2, -0.05]] as const) p.on(a, b, (q, l) => {
    const right = a === EJ, X = (s: number): number => (right ? l - s : s), quad = (c: string, s0: number, s1: number, y: (s: number) => number, up: boolean, k = 1): void => { const [u, v] = right ? [s1, s0] : [s0, s1], [lo, hi] = [X(u), X(v)]; if (up) q.quad(c, [lo, y(u), 0.02], [hi, y(v), 0.02], [hi, y(v), -DEEP], [lo, y(u), -DEEP], k); else q.quad(c, [lo, y(u), -DEEP], [hi, y(v), -DEEP], [hi, y(v), -0.05], [lo, y(u), -0.05], k); };
    for (let k = 0; k < 6; k++) quad('#a29d93', DEEP + ((l - DEEP) * k) / 6, DEEP + ((l - DEEP) * (k + 1)) / 6, (s) => lay(near + ((far - near) * s) / l, 0.3), true);
    quad('#8f897b', DEEP, l, () => y1, false, 0.75);
  });
  const shop = (q: Part, a: number, b: number, d: number, z: number, seed: number, door: boolean): void => {
    const f = lay(d, 0.36); q.box(METAL, a, b, -1.4, f, z - 0.05, z + 0.04);
    q.flat('clear#8c9c9d', a, b, f, y1, z); q.box(FRAME, a, b, y1 - 0.1, y1, z - 0.02, z + 0.08); q.box(FRAME, a, b, f, f + 0.08, z - 0.02, z + 0.08); void seed;
    if (door) { const c = (a + b) / 2; q.box(FRAME, a, b, 2.7, 2.8, z - 0.02, z + 0.08); for (const x of [c - 0.95, c, c + 0.95]) if (x > a + 0.2 && x < b - 0.2) { q.box(FRAME, x - 0.04, x + 0.04, f, 2.7, z - 0.02, z + 0.07); q.detail(0.04, () => { for (const e of [-0.12, 0.12]) q.box('metal#a9aeae', x + e - 0.015, x + e + 0.015, f + 0.75, f + 1.45, z + 0.06, z + 0.1, true); }); } }
    for (const x of [a, b]) q.box(FRAME, x - 0.05, x + 0.05, f, y1, z - 0.02, z + 0.1);
  };
  // glass walls; the doors stand a little further back in the three bays of the middle
  p.on(BNE, BNW, (q, l) => {
    const cut = (i: number): number => (i < 2 ? 0 : i > 13 ? l : at(i) - 0.34 - 3.7), [d0, d1] = [cut(6), cut(9)];
    for (let i = 1; i < 14; i++) shop(q, cut(i), cut(i + 1), front(cut(i + 1) + 3.7), i > 5 && i < 9 ? -0.47 : 0, i < 6 ? 0.71 : i < 9 ? 0.23 : 0.38, i > 5 && i < 9);
    q.quad(METAL, [d0, -1.4, 0], [d0, -1.4, -0.47], [d0, y1, -0.47], [d0, y1, 0]); q.quad(METAL, [d1, -1.4, -0.47], [d1, -1.4, 0], [d1, y1, 0], [d1, y1, -0.47]);
  });
  p.on(BSE, BNE, (q, l) => { for (let i = 0; i < 4; i++) shop(q, (l * i) / 4, (l * (i + 1)) / 4, -0.85, 0, 0.52, i === 1); });
  p.on(BNW, BSW, (q, l) => { for (let i = 0; i < 4; i++) shop(q, (l * i) / 4, (l * (i + 1)) / 4, -0.06, 0, 0.61, i === 2); });
  // ends of the wings: stone at the corner, glass behind it
  p.on(EJ, BSE, (q, l) => { slabs(q, 0, 0.65, -1.4, y1, 0, 0, 1, 1.0); shop(q, 0.65, l, -0.82, -0.03, 0.44, true); });
  p.on(BSW, WJ, (q, l) => { slabs(q, l - 0.65, l, -1.4, y1, 0, 0, 1, 1.0); shop(q, 0, l - 0.65, -0.05, -0.03, 0.31, true); });
  p.on(EJ, BSE, (q, l) => slabs(q, 0, 0.7, y1, TOP + U, 0, 0, 1, 1.7)); p.on(BSW, WJ, (q, l) => slabs(q, l - 0.7, l, y1, TOP + U, 0, 0, 1, 1.7));
}
/** the entrance hall behind the glass walls: pale plaster, terrazzo, round columns, tubes of light in rows, a porter's desk and benches */
function hall(p: Part): void {
  const y1 = HEAD + U, back = 12.4, F = 0.36, y = (d: number): number => lay(d, F);
  p.on(BNE, BNW, (q, l) => {
    const wall = 'hall#dedad0', near = 0.012, z = -back, a = y(-0.92), b = y(-0.14);
    q.quad('#a7a39a', [0, a, near - 0.03], [l, b, near - 0.03], [l, b, z], [0, a, z]); q.quad('hall#e4e1d8', [0, y1 - 0.02, z], [l, y1 - 0.02, z], [l, y1 - 0.02, -0.02], [0, y1 - 0.02, -0.02], 0.9);
    q.wall(wall, 0, l, Math.min(a, b), y1, [], z, 0.1);
    for (let k = 0; k < 6; k++) { const x = 3.4 + k * 7.6; q.box('#8d6f4e', x - 0.95, x + 0.95, y(-0.5), 2.35, z, z + 0.06); q.box('#d6d2c7', x - 1.05, x + 1.05, 2.35, 2.45, z, z + 0.08); }
    for (let k = 0; k < 6; k++) for (const d of [-3.6, -8.6]) { const x = 4.2 + k * 7.02; q.lathe('hall#cfcabd', [[0.24, Math.min(a, b)], [0.24, y1]], x, d, 14); }
    for (const d of [-2.1, -6.1, -10.2]) for (let k = 0; k < 12; k++) { const x = 2.2 + k * 3.8; q.box('lamp#f1efe8', x - 1.15, x + 1.15, y1 - 0.16, y1 - 0.09, d - 0.07, d + 0.07, true); }
    const desk = l * 0.62, g = y(-0.5); q.box('#c9c4b8', desk - 2.4, desk + 2.4, g - 0.3, g + 1.05, -9.6, -9.0, true); q.box('#6a5744', desk - 2.5, desk + 2.5, g + 1.05, g + 1.1, -9.7, -8.9, true);
    for (const x of [6.3, 13.4, 34.6, 41.5]) { const e = y(-0.92 + (0.78 * x) / l); q.box('#8d6f4e', x - 0.9, x + 0.9, e + 0.38, e + 0.45, -5.9, -5.45, true); for (const s of [-0.7, 0.7]) q.box('#5a6063', x + s - 0.04, x + s + 0.04, e - 0.2, e + 0.38, -5.85, -5.5); }
  });
}
/** a front to the court: ribbons of windows between bands of pale plaster */
function court(q: Part, l: number, y0: number, y1: number): void {
  const n = Math.max(1, Math.round(l / STEP)), m = 6, h = (y1 - y0) / m;
  for (let k = 0; k < m; k++) { const y = y0 + k * h; q.flat('#b8ae9b', 0, l, y, y + 1.1, 0); q.flat('#b8ae9b', 0, l, y + h - 0.35, y + h, 0); for (let i = 0; i < n; i++) q.flat(GLASS[(i * 5 + k) % 3], (l * i) / n, (l * (i + 1)) / n, y + 1.1, y + h - 0.35, -0.12); q.detail(0.06, () => { for (let i = 0; i <= 2 * n; i++) q.box(FRAME, Math.max(0, (l * i) / 2 / n - 0.05), Math.min(l, (l * i) / 2 / n + 0.05), y + 1.1, y + h - 0.35, -0.12, 0.01); }); }
}
/** storey set back behind the edge of the roof: glass between pale columns under a wide thin roof */
function penthouse(p: Part, ring: Pt2[], sides: number[], y0: number, y1: number): void {
  p.volume(ring, y0, y1 - 0.3, ROOF, '#59656b');
  ring.forEach((a, i) => { if (!sides.includes(i)) return; p.on(a, ring[(i + 1) % ring.length], (q, l) => {
    const n = Math.max(1, Math.round(l / STEP)); for (let k = 0; k < n; k++) { const c = ((k + 0.5) * l) / n; q.pane({ x: c, w: l / n - 0.1, lo: y0 + 0.5, hi: y1 - 0.35 }, 0.02, '#828d90', 4, 1, 0.05, '#5a6871'); q.limb('#c7cbc9', [(k * l) / n, y0, 0.55], [(k * l) / n, y1 - 0.3, 0.55], 0.09, 0.09, 8); }
    q.box(EDGE, -0.7, l + 0.7, y1 - 0.34, y1, -0.5, 0.95, true); q.detail(0.04, () => { q.box('#9aa3a4', 0, l, y0 + 0.95, y0 + 1.0, 1.9, 1.94, true); for (let x = 0; x <= l; x += 1.55) q.box('#9aa3a4', x - 0.02, x + 0.02, y0, y0 + 0.97, 1.9, 1.94, true); });
  }); });
}

export default (data: CityData): HeroModuleResult => {
  clearStamps();
  const p = new Part();
  p.on(NE, NW, (q, l) => { wall(q, l, 0); bluePlate(q, 1.4, 4.95 + U, 0.03, 'Universitätsstraße', '', 1.1); });
  p.on(EJ, NE, (q) => end(q, true)); p.on(NW, WJ, (q) => end(q, false)); walk(p); hall(p);
  for (const [a, b, seed, d0, d1] of [[SE, EJ, 1.7, -0.31, -0.82], [SW, SE, 2.9, 0.33, -0.31], [WJ, SW, 4.3, -0.05, 0.33]] as const) p.on(a, b, (q, l) => wall(q, l, seed, (x) => d0 + ((d1 - d0) * x) / l));
  // flat roof behind the parapet, open over the court
  const yard: Pt2[] = [[-896.6, -875.63], [-903.23, -842.17], [-923.91, -846.27], [-917.33, -879.73], [-912.41, -878.75], [-912.92, -876.18], [-901.96, -874.02], [-901.46, -876.59]];
  p.volume([NE, NW, SW, SE], DECK, DECK, ROOF, null, [yard]);
  for (const [a, b] of [[NE, NW], [NW, SW], [SW, SE], [SE, NE]] as const) p.on(a, b, (q, l) => { q.quad('#b8ae99', [l - 0.6, DECK, -0.6], [0.6, DECK, -0.6], [0.6, TOP + U, -0.6], [l - 0.6, TOP + U, -0.6]); q.quad('#b8ae99', [0, TOP + U, 0.03], [l, TOP + U, 0.03], [l - 0.6, TOP + U, -0.6], [0.6, TOP + U, -0.6]); });
  for (let i = 0; i < yard.length; i++) p.on(yard[(i + 1) % yard.length], yard[i], (q, l) => court(q, l, 4.9, DECK));
  p.volume(yard, 4.9, 4.9, '#a3a29b', null);
  // storey set back: over the front, over the three wings; lift heads
  penthouse(p, [BNE, BNW, BSW, BSE], [0, 1, 3], DECK, 29.35);
  penthouse(p, [[-929.08, -882.04], [-935.67, -848.6], [-925.97, -846.68], [-919.38, -880.13]], [0], DECK, 29.1); penthouse(p, [[-885.06, -873.36], [-894.52, -875.22], [-901.16, -841.75], [-891.69, -839.88]], [3], DECK, 29.6);
  penthouse(p, [[-937.12, -848.89], [-939.36, -837.57], [-892.27, -828.23], [-890.03, -839.55]], [0, 1, 2], DECK, 29.4);
  for (const [r, y] of [[[[-914.42, -884.98], [-915.12, -881.4], [-911.46, -880.68], [-910.76, -884.26]], 32.5], [[[-900.55, -882.25], [-901.26, -878.67], [-897.6, -877.95], [-896.9, -881.53]], 32.7], [[[-889.04, -882.77], [-890.15, -877.13], [-885.33, -876.18], [-884.22, -881.82]], 32.4]] as Array<[Pt2[], number]>) p.volume(r, 29.3, y, y < 32.5 ? ROOF : 'metal#7fa595', y < 32.5 ? 'metal#8b9294' : 'metal#7fa595');
  const group = new THREE.Group();
  group.name = 'neues-institutsgebaeude';
  group.add(...backs(meshes(p, data, 'context-1279', dress)));
  clearStamps();
  return { group, emissiveMaterials: litSkins(), skipIds: [] };
};

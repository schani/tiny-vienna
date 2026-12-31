import type { Pt2 } from '../../types';
import { block, type Plan } from './edgeKit';
import { GREEK, GREEK_RING } from './edgeRoofs';
import { hoop } from './hoop';
import type { Part, Win } from './iconicKit';
import { paint, type Patch, type Stroke } from './painting';
import { Lean } from './westKit';

/**
 * Griechenkirche zur Heiligen Dreifaltigkeit, Fleischmarkt 13 (front and tower by Theophil Hansen).
 * Front measured from Commons "Wien Griechenkirche zur Heiligen Dreifaltigkeit (20180509) 01" and "Griechenkirche Wien stitched 2009";
 * outline from OpenStreetMap, roofs and heights from the city's LOD2.1 model. The back is plain: no photograph of it was used.
 */
const BRICK = 'brick#ffffff';
const GOLD = 'metal#cfa650';
const TRIM = '#c9b083';
const STONE = '#b8ab90';
const TERRA = '#9c5a42';
const SHAFT = '#6f6552';
const SASH = '#5b5348';
const BLUE = '#2f3f63';
const SLATE = 'scale#4d5258';
const COPPER = '#6fae98';
const SHEET = 'seam#7b7f7a';

const EAVES = 14.4;
const [FOOT, BELL] = [18.3, 24.6];

/** archivolt from radius r outward: gilt roll, gilt leaves on blue, notched outer band */
function archivolt(p: Part, x: number, y: number, r: number, wide: number, z: number, n: number, clip?: Pt2) {
  const at = (k: number) => r + wide * k;
  hoop(p, GOLD, x, y, at(0), at(0.22), z, z + 0.09, n, false, clip);
  hoop(p, BLUE, x, y, at(0.22), at(0.66), z, z + 0.05, n, false, clip);
  hoop(p, GOLD, x, y, at(0.66), at(1), z, z + 0.1, n, false, clip);
  const [left, right] = clip ?? [9, 9];
  const mid = at(0.44);
  const leaves = Math.max(5, Math.round((Math.PI * mid) / (wide * 0.62)));
  for (let i = 0; i < leaves; i++) {
    const a = ((i + 0.5) / leaves) * Math.PI;
    const u = Math.cos(a) * at(0.62);
    if (u > right || u < -left) continue;
    const on = (k: number, da: number, h: number): [number, number, number] => [x + Math.cos(a + da) * at(k), y + Math.sin(a + da) * at(k), z + h];
    const da = (Math.PI / leaves) * 0.72;
    p.quad(GOLD, on(0.24, 0, 0.06), on(0.4, -da, 0.06), on(0.64, 0, 0.06), on(0.4, da, 0.06));
    p.quad(BLUE, on(0.74, -da / 2, 0.104), on(0.92, -da / 2, 0.104), on(0.92, da / 2, 0.104), on(0.74, da / 2, 0.104));
  }
}

/** slab with a gilt lozenge and crossing bands */
function fret(p: Part, x: number, w: number, y0: number, y1: number, z: number) {
  const [a, b, c, h] = [w / 2 - 0.06, (y1 - y0) / 2 - 0.08, (y0 + y1) / 2, 0.02];
  p.flat(SHAFT, x - a, x + a, c - b, c + b, z + 0.004);
  const bar = (x0: number, v0: number, x1: number, v1: number) => {
    const l = Math.hypot(x1 - x0, v1 - v0);
    const [nx, ny] = [((v0 - v1) / l) * h, ((x1 - x0) / l) * h];
    p.quad(GOLD, [x0 - nx, v0 - ny, z + 0.012], [x1 - nx, v1 - ny, z + 0.012], [x1 + nx, v1 + ny, z + 0.012], [x0 + nx, v0 + ny, z + 0.012]);
  };
  for (const s of [-1, 1]) {
    bar(x - a, c + s * b, x + a, c - s * b);
    for (const t of [-1, 1]) t * s > 0 ? bar(x + s * a, c, x, c + b * t) : bar(x, c + b * t, x + s * a, c);
  }
}

/** pair or row of round-headed lights on colonnettes, under gilt arches */
function lights(p: Part, x: number, n: number, w: number, lo: number, hi: number, z: number, wide = 0.3): Win[] {
  const step = w + 0.16;
  const wins = Array.from({ length: n }, (_, i): Win => ({ x: x + (i - (n - 1) / 2) * step, w, lo, hi, arch: true }));
  const spring = hi - w / 2;
  for (const o of wins) {
    p.pane(o, z - 0.24, SASH, 2, 3, 0.05, '#48525a');
    const [first, last] = [o === wins[0], o === wins[n - 1]];
    archivolt(p, o.x, spring, w / 2 - 0.012, wide, z, 16, [first ? 9 : step / 2, last ? 9 : step / 2]);
  }
  for (let i = 0; i <= n; i++) {
    const c = x + (i - n / 2) * step;
    p.lathe(SHAFT, [[0.1, lo], [0.1, lo + 0.05], [0.06, lo + 0.13], [0.06, spring - 0.34]], c, z - 0.02, 8);
    p.lathe(GOLD, [[0.08, spring - 0.36], [0.08, spring - 0.31], [0.06, spring - 0.3], [0.1, spring - 0.08]], c, z - 0.02, 8);
    p.box(GOLD, c - 0.11, c + 0.11, spring - 0.08, spring + 0.02, z - 0.13, z + 0.09);
  }
  for (const o of wins) {
    p.box(TRIM, o.x - w / 2, o.x + w / 2, lo, lo + 0.52, z - 0.2, z - 0.04);
    fret(p, o.x, w, lo, lo + 0.52, z - 0.04);
  }
  return wins;
}

/** arched corbels, blue band and palmettes */
function crown(p: Part, x0: number, x1: number, y: number, z = 0) {
  const n = Math.max(2, Math.round((x1 - x0) / 0.42));
  const s = (x1 - x0) / n;
  p.box(TRIM, x0, x1, y - 0.62, y - 0.54, z, z + 0.1);
  for (let i = 0; i < n; i++) p.box(TERRA, x0 + (i + 0.25) * s, x0 + (i + 0.75) * s, y - 0.54, y - 0.24, z, z + 0.16);
  p.box(BLUE, x0, x1, y - 0.24, y - 0.12, z, z + 0.2);
  p.box(TERRA, x0, x1, y - 0.12, y, z - 0.12, z + 0.28, true);
  for (let i = 0; i < n; i++) {
    const x = x0 + (i + 0.5) * s;
    p.prism(TERRA, [[x - 0.07, y], [x + 0.07, y], [x + 0.17, y + 0.1], [x + 0.18, y + 0.24], [x + 0.09, y + 0.27], [x + 0.06, y + 0.38], [x, y + 0.43], [x - 0.06, y + 0.38], [x - 0.09, y + 0.27], [x - 0.18, y + 0.24], [x - 0.17, y + 0.1]], z + 0.08, z + 0.22);
    p.ball(GOLD, [x, y - 0.18, z + 0.2], 0.05, 5);
  }
}

function wing(p: Part, len: number, x0: number, x1: number) {
  const xs = [x0 + (x1 - x0) * 0.28, x0 + (x1 - x0) * 0.76];
  const doors = xs.map((x): Win => ({ x, w: 1.35, lo: 0.2, hi: 3.45, arch: true }));
  p.wall(BRICK, 0, len, 0.2, 4.6, doors, 0, 0.35);
  p.box(STONE, 0, len, 0.2, 0.62, 0, 0.1);
  for (const d of doors) {
    p.pane(d, -0.3, '#7b2f28', 2, 3, 0.09, '#3f464a');
    archivolt(p, d.x, 2.77, 0.66, 0.38, 0, 24);
    for (const s of [-1, 1]) p.box(TRIM, d.x + s * 0.8 - 0.1, d.x + s * 0.8 + 0.1, 0.62, 2.77, 0, 0.08);
  }
  for (const [y0, y1, lo, hi] of [[4.6, 9, 5.05, 7.75], [9, EAVES - 0.5, 9.6, 12.3]]) {
    p.wall(BRICK, 0, len, y0, y1, xs.flatMap((x) => lights(p, x, 2, 0.72, lo, hi, 0)), 0, 0.28);
    p.box(TRIM, 0, len, lo - 0.3, lo - 0.16, 0, 0.12);
    p.box(TERRA, 0, len, lo - 0.16, lo, 0, 0.18);
  }
  p.flat(BRICK, 0, len, EAVES - 0.5, EAVES, 0);
  crown(p, 0, len, EAVES);
}

/** disc with a gilt ring */
const roundel = (p: Part, x: number, y: number, r: number, z: number, fill: string) => {
  hoop(p, fill, x, y, 0, r, z, z, 28, true);
  hoop(p, GOLD, x, y, r, r + 0.07, z - 0.04, z + 0.05, 28, true);
};

/** gilt tracery of small rings over a dark disc; [count, distance, radius] per circle of rings */
function tracery(p: Part, x: number, y: number, r: number, z: number, rows: Array<[number, number, number]>) {
  roundel(p, x, y, r, z, '#3a4046');
  for (const [n, d, q] of rows) for (let k = 0; k < n; k++) {
    const a = ((k + 0.5) / n) * Math.PI * 2;
    hoop(p, GOLD, x + Math.cos(a) * d * r, y + Math.sin(a) * d * r, (q - 0.06) * r, (q + 0.05) * r, z, z + 0.02, 10, true);
  }
}

const MOSAIC = { edge: '#4a443d', slate: '#7f8f97', deep: '#59666f', rose: '#a07a68', wing: '#5b5650', sage: '#8d8a6c', skin: '#b48b6c', hair: '#4d3f35', linen: '#b9ada0', gilt: '#c9a052', pale: '#c3b48e', shade: '#5d5a4e', page: '#d9cfb4' };
const ring = (x: number, y: number, r: number): Pt2[] => Array.from({ length: 12 }, (_, i) => [x + Math.cos(i * 0.5236) * r, y + Math.sin(i * 0.5236) * r]);
/** Virgin enthroned with the child, an angel left, a kneeling figure right; origin at the springing of the arch */
const THRONE: Patch[] = [
  ['pale', 1, [[-0.78, -0.42], [-0.62, -0.42], [-0.62, 1.12], [-0.78, 1.0]], false, true], ['pale', 1, [[0.6, -0.42], [0.74, -0.42], [0.74, 1.0], [0.6, 1.1]], false, true],
  ['slate', 1, [[-0.56, -0.5], [0.54, -0.5], [0.54, 0.9], [0.3, 0.98], [-0.3, 1.02], [-0.56, 0.92]], true, true],
  ['wing', 1, [[-1.36, 0.36], [-1.22, 0.86], [-1.06, 0.9], [-1.0, 0.5], [-1.08, 0.1], [-1.24, -0.1]], true], ['wing', 1, [[-0.92, 0.84], [-0.8, 0.86], [-0.68, 0.5], [-0.76, 0.3], [-0.9, 0.44]], true],
  ['gilt', 1, ring(-0.98, 0.93, 0.2), true], ['gilt', 1, ring(0.02, 1.16, 0.23), true], ['gilt', 1, ring(0.98, 0.56, 0.2), true],
  ['rose', 2, [[-1.08, 0.78], [-0.88, 0.78], [-0.76, 0.5], [-0.72, 0.0], [-0.6, -0.5], [-0.72, -0.72], [-1.32, -0.72], [-1.38, -0.3], [-1.2, 0.1], [-1.18, 0.5]], true],
  ['linen', 3, [[-0.98, 0.64], [-0.82, 0.5], [-0.66, 0.42], [-0.68, 0.32], [-0.9, 0.36], [-1.06, 0.5]], true],
  ['deep', 2, [[-0.1, 1.02], [0.14, 1.02], [0.36, 0.78], [0.44, 0.42], [0.56, 0.1], [0.6, -0.4], [0.74, -0.7], [-0.7, -0.7], [-0.52, -0.4], [-0.48, 0.12], [-0.36, 0.44], [-0.3, 0.8]], true],
  ['slate', 3, [[-0.44, 0.16], [0, 0.04], [0.5, 0.14], [0.54, -0.3], [0.66, -0.66], [-0.6, -0.66], [-0.44, -0.3]]],
  ['linen', 4, [[-0.38, 0.5], [-0.2, 0.44], [0.12, 0.3], [0.38, 0.2], [0.44, 0.32], [0.2, 0.48], [-0.1, 0.58], [-0.3, 0.64]], true],
  ['deep', 3, [[-0.14, 1.22], [0.02, 1.32], [0.17, 1.22], [0.18, 0.98], [0.1, 0.92], [-0.08, 0.92], [-0.15, 1.0]], true],
  ['sage', 2, [[0.86, 0.44], [1.06, 0.46], [1.26, 0.2], [1.38, -0.2], [1.42, -0.72], [0.78, -0.72], [0.66, -0.3], [0.82, 0.0], [0.72, 0.12], [0.76, 0.26]], true],
  ['rose', 3, [[1.02, 0.42], [1.18, 0.26], [1.32, -0.1], [1.2, -0.2], [1.06, 0.06]], true],
  ['hair', 3, ring(-0.98, 0.95, 0.12)], ['skin', 4, ring(-0.95, 0.92, 0.09)], ['skin', 4, [[-0.06, 1.2], [0.02, 1.25], [0.1, 1.2], [0.11, 1.08], [0.02, 0.97], [-0.06, 1.06]]],
  ['hair', 5, ring(-0.36, 0.64, 0.08)], ['skin', 6, ring(-0.35, 0.62, 0.065)], ['hair', 3, ring(1.0, 0.58, 0.12)], ['skin', 4, ring(0.96, 0.56, 0.09)],
  ['skin', 5, [[0.62, 0.26], [0.78, 0.2], [0.8, 0.12], [0.66, 0.16]]], ['skin', 5, [[0.2, 0.42], [0.32, 0.36], [0.28, 0.3], [0.16, 0.36]]],
];
const THRONE_FOLDS: Stroke[] = [
  ['pale', 0.03, [[-0.3, 0.02], [-0.34, -0.3], [-0.44, -0.62]]], ['pale', 0.03, [[-0.05, 0.0], [-0.02, -0.34], [-0.1, -0.64]]], ['pale', 0.03, [[0.26, 0.02], [0.34, -0.3], [0.42, -0.62]]],
  ['edge', 0.02, [[0.12, 0.0], [0.2, -0.3], [0.2, -0.62]]], ['edge', 0.02, [[-0.18, 0.0], [-0.2, -0.3], [-0.28, -0.62]]], ['edge', 0.02, [[0.22, 0.86], [0.3, 0.6], [0.28, 0.46]]],
  ['edge', 0.02, [[-0.28, 0.54], [0.0, 0.42], [0.3, 0.32]]], ['pale', 0.03, [[-0.98, 0.3], [-0.94, -0.2], [-1.0, -0.62]]], ['edge', 0.02, [[-0.86, 0.3], [-0.8, -0.2], [-0.82, -0.6]]], ['edge', 0.02, [[-1.12, 0.1], [-1.14, -0.3], [-1.2, -0.62]]],
  ['pale', 0.03, [[0.98, 0.1], [0.98, -0.3], [0.9, -0.62]]], ['edge', 0.02, [[1.12, -0.1], [1.14, -0.4], [1.1, -0.66]]], ['edge', 0.02, [[0.86, 0.1], [0.84, -0.3], [0.8, -0.6]]],
];
/** saint with an open book; origin at the springing */
const READER: Patch[] = [
  ['gilt', 1, ring(0.06, 0.64, 0.2), true],
  ['sage', 2, [[-0.04, 0.52], [0.16, 0.52], [0.36, 0.4], [0.5, 0.18], [0.56, 0.02], [-0.42, 0.02], [-0.36, 0.2], [-0.24, 0.42]], true],
  ['shade', 3, [[0.12, 0.5], [0.34, 0.38], [0.46, 0.16], [0.5, 0.04], [0.16, 0.04], [0.24, 0.24]]],
  ['hair', 3, ring(0.06, 0.65, 0.12)], ['skin', 4, [[-0.02, 0.7], [0.06, 0.73], [0.14, 0.7], [0.15, 0.6], [0.06, 0.52], [-0.03, 0.6]]], ['hair', 5, [[-0.03, 0.58], [0.06, 0.55], [0.15, 0.58], [0.12, 0.47], [0.06, 0.42], [0.0, 0.47]]],
  ['page', 4, [[-0.52, 0.1], [-0.34, 0.06], [-0.32, 0.32], [-0.5, 0.36]], true, true], ['page', 4, [[-0.33, 0.06], [-0.14, 0.12], [-0.12, 0.38], [-0.31, 0.32]], true, true],
  ['skin', 5, [[-0.2, 0.12], [-0.08, 0.16], [-0.06, 0.24], [-0.16, 0.22]]],
];
const READER_FOLDS: Stroke[] = [
  ['pale', 0.02, [[-0.02, 0.44], [0.04, 0.24], [0.0, 0.05]]], ['edge', 0.014, [[0.08, 0.4], [0.12, 0.2], [0.1, 0.05]]], ['edge', 0.014, [[0.26, 0.38], [0.36, 0.2], [0.4, 0.05]]],
  ['edge', 0.012, [[0.0, 0.64], [0.04, 0.645]], true], ['edge', 0.012, [[0.08, 0.645], [0.12, 0.64]], true],
  // IC XC / NI KA, the traditional Greek Christogram, tilted with each leaf.
  ...gospelLeaf(-0.48, 0.13, -0.22, [
    [[0, 0.16], [0.10, 0.16]], [[0.02, 0.08], [0.02, 0.14]],
    [[0.10, 0.14], [0.065, 0.14], [0.055, 0.125], [0.055, 0.095], [0.065, 0.08], [0.10, 0.08]],
    [[0, 0], [0, 0.055], [0.045, 0], [0.045, 0.055]], [[0.08, 0], [0.08, 0.055]],
  ]),
  ...gospelLeaf(-0.30, 0.125, 0.32, [
    [[0, 0.16], [0.11, 0.16]], [[0, 0.08], [0.04, 0.14]], [[0, 0.14], [0.04, 0.08]],
    [[0.11, 0.14], [0.075, 0.14], [0.065, 0.125], [0.065, 0.095], [0.075, 0.08], [0.11, 0.08]],
    [[0, 0], [0, 0.055]], [[0.04, 0.055], [0, 0.028], [0.04, 0]],
    [[0.059, 0], [0.081, 0.055], [0.103, 0]], [[0.066, 0.02], [0.096, 0.02]],
  ]),
];

function gospelLeaf(x: number, y: number, slope: number, strokes: Pt2[][]): Stroke[] {
  return strokes.map(line => ['edge', 0.008, line.map(([u, v]) => [x + u + 0.08 * v, y + v + slope * u]), true]);
}

/** head of a saint in a roundel */
const HEAD: Patch[] = [
  ['gilt', 1, ring(0, 0.1, 0.62), true], ['sage', 2, [[-0.62, -0.72], [0.62, -0.72], [0.5, -0.42], [0.18, -0.26], [-0.18, -0.26], [-0.5, -0.42]], true],
  ['hair', 3, ring(0, 0.16, 0.4)], ['skin', 4, [[-0.24, 0.32], [0, 0.42], [0.24, 0.32], [0.24, -0.02], [0, -0.26], [-0.24, -0.02]]], ['hair', 5, [[-0.22, 0.0], [0, -0.06], [0.22, 0.0], [0.14, -0.3], [0, -0.4], [-0.14, -0.3]]],
];
const HEAD_FOLDS: Stroke[] = [['edge', 0.03, [[-0.17, 0.16], [-0.06, 0.17]], true], ['edge', 0.03, [[0.06, 0.17], [0.17, 0.16]], true], ['pale', 0.04, [[-0.3, -0.4], [-0.2, -0.56], [-0.22, -0.7]]]];

function portal(p: Part, x: number) {
  for (let i = 0; i < 3; i++) {
    const w = 1.95 + i * 0.36;
    const z = -0.5 + i * 0.25;
    hoop(p, i === 1 ? '#a89a7c' : STONE, x, 3.05, w / 2, w / 2 + 0.2, z - 0.25, z + 0.04, 28);
    for (const s of [-1, 1]) {
      p.lathe(STONE, [[0.13, 0.35], [0.09, 0.5], [0.09, 2.6]], x + s * (w / 2 + 0.1), z, 10);
      p.lathe(GOLD, [[0.09, 2.6], [0.15, 2.9], [0.16, 3.05], [0, 3.05]], x + s * (w / 2 + 0.1), z, 10);
    }
  }
  for (const s of [-1, 1]) p.box(STONE, x + s * 1.62 - 0.12, x + s * 1.62 + 0.12, 0.2, 4.4, -0.05, 0.14);
  // painted lunette over the open door
  hoop(p, '#a98d50', x, 3.05, 0, 0.97, -0.74, -0.74, 28);
  paint(p, MOSAIC, READER, READER_FOLDS, -0.738, 0.012, ([u, v]) => [x + u, 3.05 + v]);
  p.box(STONE, x - 0.98, x + 0.98, 2.88, 3.05, -0.78, -0.6);
  p.flat('#17130f', x - 0.98, x + 0.98, 0.2, 2.88, -0.76);
  for (const s of [-1, 1]) p.box('#4b3224', x + s * 0.8 - 0.18, x + s * 0.8 + 0.18, 0.2, 2.88, -0.74, -0.66);
  p.box(STONE, x - 1.75, x + 1.75, 4.4, 4.7, 0, 0.22);
  for (const s of [-1, 1]) p.box(STONE, x + s * 1.35 - 0.3, x + s * 1.35 + 0.3, 4.7, 5.15, -0.1, 0.16);
}

/** lower part of the tower: portal, and two storeys of lights in one tall arch */
function towerFront(p: Part, len: number) {
  const x = len / 2;
  const tall: Win = { x, w: 3, lo: 4.7, hi: 15.3, arch: true };
  const door: Win = { x, w: 2.9, lo: 0.2, hi: 4.5, arch: true };
  p.wall(BRICK, 0, len, 0.2, 4.6, [door], 0, 0.8);
  p.wall(BRICK, 0, len, 4.6, 15.7, [tall], 0, 0.4);
  for (const s of [-1, 1]) p.box(STONE, x + s * (len / 4 + 0.77) - (len / 4 - 0.77), x + s * (len / 4 + 0.77) + (len / 4 - 0.77), 0.2, 0.7, 0, 0.12);
  portal(p, x);
  const back = -0.38;
  p.flat(TRIM, x - 1.5, x + 1.5, 4.7, 13.8, back - 0.26);
  for (const [lo, hi, y0, y1] of [[5.05, 7.5, 4.7, 8.7], [9.1, 11.75, 8.7, 13]]) {
    p.wall(TRIM, x - 1.5, x + 1.5, y0, y1, lights(p, x, 3, 0.7, lo, hi, back, 0.2), back, 0.25);
    p.box(TRIM, x - 1.5, x + 1.5, y1 - 0.18, y1, back, back + 0.2);
    for (const i of [-1, 0, 1]) {
      const [cx, cy] = [x + i * 0.94, hi + 0.62];
      if (y0 > 6) tracery(p, cx, cy, 0.34, back + 0.06, [[1, 0, 0.24], [6, 0.62, 0.3]]);
      else {
        roundel(p, cx, cy, 0.34, back + 0.06, '#8c6f4c');
        paint(p, MOSAIC, HEAD, HEAD_FOLDS, back + 0.06, 0.008, ([u, v]) => [cx + u * 0.34, cy + v * 0.34]);
      }
    }
  }
  // mosaic
  hoop(p, '#b98f55', x, 13.8, 0, 1.5, back, back, 32);
  p.box('#8b8d8c', x - 1.5, x + 1.5, 13, 13.8, back - 0.02, back);
  paint(p, MOSAIC, THRONE, THRONE_FOLDS, back, 0.018, ([u, v]) => [x + u, 13.8 + v]);
  hoop(p, TRIM, x, 13.8, 1.46, 1.54, back, 0.02, 44);
  archivolt(p, x, 13.8, 1.5, 0.54, 0, 44);
  for (const s of [-1, 1]) for (const [r0, r1, m, d] of [[1.5, 1.62, GOLD, 0.09], [1.62, 1.86, BLUE, 0.05], [1.86, 2.04, GOLD, 0.1]] as Array<[number, number, string, number]>) {
    p.box(m, x + s * ((r0 + r1) / 2) - (r1 - r0) / 2, x + s * ((r0 + r1) / 2) + (r1 - r0) / 2, 11.6, 13.8, 0, d);
    if (m === BLUE) for (let y = 11.75; y < 13.7; y += 0.3) p.quad(GOLD, [x + s * 1.74, y - 0.12, 0.06], [x + s * 1.74 + 0.1, y, 0.06], [x + s * 1.74, y + 0.12, 0.06], [x + s * 1.74 - 0.1, y, 0.06]);
  }
  for (const s of [-1, 1]) p.box(TRIM, x + s * 1.6 - 0.09, x + s * 1.6 + 0.09, 4.7, 11.6, 0, 0.1);
}

/** stepped shoulders that carry the square tower over into the octagon */
function shoulders(p: Part, len: number) {
  p.box(BRICK, 0, len, 13, 15.7, -3, -0.45, true);
  for (const [a, y] of [[0, 15.7], [0.75, 16.35], [1.4, 17]]) {
    const top = y + 0.55;
    p.box(BRICK, a, len - a, y - 0.1, top, -1.2, 0);
    for (const s of [0, 1]) {
      const l = s ? len - a - 0.75 : a;
      p.box(TERRA, l, l + 0.75, top, top + 0.14, -0.9, 0.12);
    }
    if (a > 1) p.box(TERRA, a, len - a, top, top + 0.14, -0.9, 0.12);
  }
}

function belfry(p: Part, o: Pt2[]) {
  p.volume(o, 15.6, FOOT, STONE, BRICK);
  p.run(o, [[0.02, FOOT - 0.75], [0.3, FOOT - 0.7], [0.3, FOOT - 0.6], [0, FOOT - 0.42]], [TERRA, TERRA, '#b9b9b2'], true);
  p.run(o, [[0.01, FOOT + 0.18], [0.14, FOOT + 0.24], [0.14, FOOT + 0.36], [0, FOOT + 0.42]], [TERRA, TERRA, SHEET], true);
  o.forEach((a, i) => p.on(a, o[(i + 1) % o.length], (q, len) => {
    const x = len / 2;
    const open: Win = { x, w: 1.24, lo: FOOT + 0.5, hi: 22.3, arch: true };
    q.wall(BRICK, 0, len, FOOT, BELL, [open], 0, 0.3);
    q.flat(TRIM, x - 0.62, x + 0.62, open.lo, 21.7, -0.33);
    hoop(q, TRIM, x, 21.68, 0, 0.62, -0.33, -0.33, 20);
    lights(q, x, 2, 0.46, open.lo, 20.9, -0.05, 0.14);
    // clock or tracery in the head
    const clock = i % 2 === 1;
    const y = 21.68;
    if (clock) {
      roundel(q, x, y, 0.42, -0.1, '#d7b765');
      const spoke = (m: string, a: number, r0: number, w0: number, r1: number, w1: number, z: number) => {
        const [c, d] = [Math.sin(a), Math.cos(a)];
        const v = (r: number, w: number): [number, number, number] => [x + c * r + d * w, y + d * r - c * w, z];
        q.quad(m, v(r0, w0), v(r1, w1), v(r1, -w1), v(r0, -w0));
      };
      for (let k = 0; k < 24; k++) spoke('#a67f36', (k + 0.5) * 0.2618, 0.07, 0.004, 0.24, 0.02, -0.096);
      for (let k = 0; k < 12; k++) spoke('#2a241c', k * 0.5236, 0.29, 0.013, 0.39, 0.02, -0.095);
      spoke('#2a241c', 0.15, -0.08, 0.02, 0.33, 0.008, -0.08);
      spoke('#2a241c', 2.05, -0.06, 0.024, 0.22, 0.012, -0.085);
    } else tracery(q, x, y, 0.44, -0.1, [[1, 0, 0.16], [6, 0.42, 0.2], [12, 0.8, 0.16]]);
    archivolt(q, x, 21.68, 0.6, 0.34, 0, 24);
    for (const s of [-1, 1]) q.box(TRIM, x + s * 0.7 - 0.08, x + s * 0.7 + 0.08, open.lo, 21.68, 0, 0.08);
    q.box(TRIM, x - 0.85, x + 0.85, open.lo - 0.15, open.lo, 0, 0.14);
    crown(q, 0, len, BELL);
  }));
  // ribbed dome with a gilt cross
  const [cx, cz] = [o.reduce((s, v) => s + v[0], 0) / 8, o.reduce((s, v) => s + v[1], 0) / 8];
  const steps = Array.from({ length: 8 }, (_, i) => (i / 7) * (Math.PI / 2)).map((t): Pt2 => [Math.cos(t) * 0.97, BELL + Math.sin(t) * 5.1]);
  const at = (v: Pt2, k: number, y: number): [number, number, number] => [cx + (v[0] - cx) * k, y, cz + (v[1] - cz) * k];
  steps.slice(1).forEach(([k1, y1], i) => {
    const [k0, y0] = steps[i];
    o.forEach((a, j) => {
      const b = o[(j + 1) % 8];
      p.quad(SLATE, at(a, k0, y0), at(b, k0, y0), at(b, k1, y1), at(a, k1, y1));
      p.limb(COPPER, at(a, k0, y0), at(a, k1, y1), 0.16, 0.14, 4);
    });
  });
  p.lathe(COPPER, [[0.5, 29.6], [0.35, 29.85], [0.12, 30], [0.12, 30.15]], cx, cz, 8);
  p.ball(GOLD, [cx, 30.3, cz], 0.2, 8);
  p.on([cx, cz], [cx + 0.743, cz + 0.669], (q) => {
    q.box(GOLD, -0.09, 0.09, 30.4, 32, -0.06, 0.06, true);
    q.box(GOLD, -0.5, 0.5, 31.2, 31.38, -0.06, 0.06, true);
  });
}

export function buildGriechenkirche(): Part {
  const p = new Lean();
  const r = GREEK_RING;
  const plan: Plan = { wall: '#cfc4ae', sash: '#d9d3c4', rows: [[1.2, 3, 1.1], [5.2, 7.2, 1.1], [9.3, 11.3, 1.1]], bay: 3.4 };
  // the tower's own roof is drawn as a dome
  const faces = GREEK.filter((f) => f.every((v) => v[2] < 24));
  block(p, { ring: r, faces, tile: () => undefined, flat: SHEET, wall: '#cfc4ae', base: 8, fronts: [16, 0, 1, 2, 3], parapet: [[[r[1], r[2]], 0.5]], blank: [4, 13, 14, 15], street: plan, yard: plan });
  p.on(r[16], r[0], (q, l) => wing(q, l, 0, l));
  p.on(r[3], r[4], (q, l) => wing(q, l, 0, l));
  for (const i of [0, 2]) p.on(r[i], r[i + 1], (q, l) => q.flat(BRICK, 0, l, 0.2, 16.2, 0));
  p.on(r[1], r[2], (q, l) => {
    towerFront(q, l);
    shoulders(q, l);
  });
  belfry(p, [[543.31, -508.74], [543.48, -505.94], [545.71, -503.93], [548.49, -504.05], [550.49, -506.28], [550.35, -509.1], [548.12, -511.12], [545.31, -510.97]]);
  return p;
}

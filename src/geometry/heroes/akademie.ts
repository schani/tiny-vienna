import type { Pt2 } from '../../types';
import { Part, type V3, type Win } from './iconicKit';
import { roof } from './palaceKit';
import { drawnFigure, festoon, mask, palmette, rosette, type Paints } from './ringOrnament';
import { court, Lean, setBack } from './westKit';
import { ACADEMY } from './westRoofs';

/**
 * Akademie der bildenden Künste, Schillerplatz 3 (Theophil Hansen, 1877). Fronts from reference/streets/west/akademie, plan and roof
 * from the LOD2.1 model and the 2025 orthophoto. The site falls to the south; the model stands level, with the height of Schillerplatz.
 */
const TERRA = '#c78d6b';
const TERRA_DARK = '#a97355';
const OCHRE = '#e0cea6';
const STONE = '#e2d9c3';
const GREY = '#a9a290';
const BRICK = '#ab9678';
const JOINT = '#c9ae8e';
const PLINTH = '#d5ccb8';
const NICHE = '#4a4239';
const GILT = 'metal#d3a63c';
const CREAM = '#e7dfc7';
const MARBLE = '#e9e4d8';
const SASH = '#d9d6cd';
const DOOR = '#4b3527';
const ZINC = 'seam#a9bab5';

const FLOOR = 3.35;
const STRING = 8.6;
const MAIN = 12.8;
const UPPER = 20.1;
const CORNICE = 25;
const GUTTER = 27.4;
const ATTIC = 31;
/** the LOD model measures from the low side of the site */
const FALL = 2.9;

type Kind = 'window' | 'niche' | 'gilt' | 'gable';
type Side = 'schillerplatz' | 'getreidemarkt' | 'short';
interface Bay {
  x: number;
  kind: Kind;
}

/** figure in a gabled frame set back under an arch */
function niche(p: Part, x: number, lo: number, hi: number, r: number) {
  p.flat(NICHE, x - r, x + r, lo, hi, -0.55);
  const top = hi - r - 0.12;
  const o: Win = { x, w: 0.86, lo: lo + 0.25, hi: top - 0.42, arch: true };
  p.wall(TERRA, x - r + 0.16, x + r - 0.16, lo, top, [o], -0.34, 0.14);
  p.flat('#b59a62', x - 0.43, x + 0.43, o.lo, o.hi, -0.47);
  p.arc(STONE, x, o.hi - 0.43, 0.43, 0.55, -0.34, -0.26, 0, Math.PI, 6);
  for (const s of [-1, 1]) p.box(STONE, x + s * 0.6 - 0.1, x + s * 0.6 + 0.1, lo, top, -0.34, -0.24);
  p.prism(GREY, [[x - r + 0.04, top], [x + r - 0.04, top], [x + r - 0.04, top + 0.12], [x, top + 0.42], [x - r + 0.04, top + 0.12]], -0.5, -0.12);
  p.box(STONE, x - 0.36, x + 0.36, lo, lo + 0.3, -0.45, -0.02);
}

const PAINT: Paints[] = [
  { robe: '#e6dcc4', cloak: '#a14f38', skin: '#cf9f7c', hair: '#5b3d2a', line: '#6b4432' },
  { robe: '#b9a06a', cloak: '#4f6b78', skin: '#cf9f7c', hair: '#6d4a2c', line: '#41464a' },
];

/** painted figure in a gilt frame under an arch */
function gilt(p: Part, x: number, lo: number, hi: number, r: number) {
  const top = hi - r - 0.05;
  p.flat('#66706a', x - r, x + r, lo, hi, -0.4);
  p.flat('#cdb27e', x - 0.52, x + 0.52, lo, top - 0.35, -0.3);
  drawnFigure(p, PAINT[Math.round(x) % 2], x, lo + 0.12, -0.298, top - lo - 0.6, Math.round(x * 3) % 2 ? 1 : -1, Math.round(x) % 3 === 0);
  for (const s of [-1, 1]) p.box(GILT, x + s * 0.62 - 0.07, x + s * 0.62 + 0.07, lo, top - 0.3, -0.34, -0.2);
  p.box(GILT, x - r + 0.12, x + r - 0.12, top - 0.35, top - 0.12, -0.34, -0.16);
  for (const [d, h] of [[-0.62, 0.3], [0, 0.45], [0.62, 0.3]]) p.box(GILT, x + d - 0.09, x + d + 0.09, top - 0.12, top - 0.12 + h, -0.3, -0.2);
}

/** pilaster with a sunk field of foliage */
function pilaster(p: Part, x: number, y0: number, y1: number, scrolls: boolean) {
  const w = 0.23;
  p.box(STONE, x - w - 0.12, x + w + 0.12, y0, y0 + 0.75, 0, 0.24);
  p.box(TERRA, x - w, x + w, y0 + 0.75, y1 - 0.4, 0, 0.14);
  p.flat(TERRA_DARK, x - 0.13, x + 0.13, y0 + 1, y1 - 0.55, 0.145);
  for (let y = y0 + 1.25; y < y1 - 0.8; y += 0.95) palmette(p, TERRA, x, y - 0.3, 0.145, 0.24, 0.69, 0.05, 3);
  if (scrolls) p.box(TERRA_DARK, x - 0.12, x + 0.12, y1 - 0.4, y1 - 0.1, 0, 0.26);
  p.box(TERRA, x - w - 0.14, x + w + 0.14, y1 - (scrolls ? 0.36 : 0.22), y1, 0, 0.22);
  if (scrolls) for (const s of [-1, 1]) p.flat(TERRA_DARK, x + s * 0.27 - 0.05, x + s * 0.27 + 0.05, y1 - 0.24, y1 - 0.13, 0.225);
}

/** arcade storey: windows and niches between pilasters */
function arcade(p: Part, len: number, bays: Bay[], posts: number[], y: { foot: number; lo: number; hi: number; cap: number; top: number }, rail: boolean) {
  const r = 1.0;
  const wins = bays.map((b): Win => (b.kind === 'gable' ? { x: b.x, w: 1.35, lo: y.lo, hi: y.hi - 0.75 } : { x: b.x, w: r * 2, lo: y.lo, hi: y.hi, arch: true }));
  p.wall(OCHRE, 0, len, y.foot, y.top, wins, 0, 0.55);
  p.flat(TERRA, 0, len, y.cap - 0.42, y.cap, 0.01);
  bays.forEach((b, i) => {
    const o = wins[i];
    if (b.kind === 'gable') {
      p.pane(o, -0.3, SASH, 2, 3, 0.09, '#5f7480');
      p.surround(STONE, o, 0, 0.24, 0.12, 0.12);
      for (const s of [-1, 1]) p.box(TERRA, o.x + s * 0.82 - 0.09, o.x + s * 0.82 + 0.09, o.hi - 0.1, o.hi + 0.32, 0.02, 0.32);
      p.hood(STONE, o.x, 1.0, o.hi + 0.26, 0, 1, 0.46, 0.5);
      if (rail) p.balustrade(TERRA, b.x - 0.7, b.x + 0.7, y.foot + 0.08, 0.6, 0.02, 0.3, 0.2);
      return;
    }
    const spring = o.hi - r;
    p.arc(TERRA, b.x, spring, r, r + 0.3, 0, 0.1, 0, Math.PI, 7);
    p.arc(TERRA_DARK, b.x, spring, r + 0.3, r + 0.36, 0, 0.05, 0, Math.PI, 7);
    for (const s of [-1, 1]) {
      p.box(TERRA, b.x + s * (r + 0.16) - 0.18, b.x + s * (r + 0.16) + 0.18, spring - 0.16, spring, 0, 0.16);
      rosette(p, TERRA_DARK, b.x + s * (r + 0.05), y.cap - 0.3, 0.01, 0.2);
    }
    p.box(TERRA, b.x - 0.13, b.x + 0.13, o.hi - 0.02, y.cap, 0, 0.26);
    if (b.kind === 'niche') niche(p, b.x, o.lo, o.hi, r);
    else if (b.kind === 'gilt') gilt(p, b.x, o.lo, o.hi, r);
    else {
      p.pane(o, -0.4, SASH, 3, 2, 0.08, '#56707f');
      if (rail) p.balustrade(TERRA, b.x - r, b.x + r, y.foot + 0.08, 0.62, 0.02, 0.3, 0.2);
    }
  });
  for (const x of posts) pilaster(p, x, y.foot, y.cap, rail);
}

function bands(p: Part, len: number) {
  // between the arcades
  p.box(STONE, 0, len, 18.6, 18.95, 0, 0.2);
  p.box(OCHRE, 0, len, 18.95, 19.6, 0, 0.1);
  p.dentils(TERRA_DARK, 0, len, 19.6, 19.75, 0.1, 0.24, 0.48, 0.24);
  // over the arcades
  p.box(STONE, 0, len, 24.6, CORNICE, 0, 0.2);
  p.box(TERRA, 0, len, CORNICE, 26.3, 0, 0.06);
  const n = Math.round(len / 1.63);
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) * len) / n;
    p.box(TERRA_DARK, x - 0.11, x + 0.11, CORNICE + 0.05, 26, 0, 0.3);
    p.box(TERRA, x - 0.14, x + 0.14, 26, 26.4, 0, 0.8);
    mask(p, TERRA, x + len / n / 2, 27.12, 1.3, 0.34);
    p.box(TERRA_DARK, x + 0.35, x + len / n - 0.35, CORNICE + 0.2, CORNICE + 0.55, 0.06, 0.1);
  }
}

/** rusticated ground floor and mezzanine */
function base(p: Part, len: number, low: Win[], mezz: Win[], gaps: Win[] = [], cellar: Win[] = []) {
  p.wall(PLINTH, 0, len, 0.2, FLOOR, [...low, ...gaps], 0.1, 0.4);
  p.wall(JOINT, 0, len, FLOOR, STRING, [...low, ...gaps], 0, 0.35);
  p.wall(JOINT, 0, len, STRING, MAIN - 0.6, mezz, 0, 0.3);
  const ring = (o: Win, d: number): Win => ({ ...o, w: o.w + d * 2, lo: o.lo - d, hi: o.hi + d });
  p.courses(BRICK, 0, len, FLOOR + 0.2, STRING - 0.05, 0, 0.07, 0.46, [...low.map((o) => ring(o, 0.02)), ...gaps.map((o) => ring(o, 0.5))], 0, 0.06);
  p.courses(BRICK, 0, len, STRING + 0.35, MAIN - 0.65, 0, 0.07, 0.46, mezz.map((o) => ring(o, 0.2)), 0, 0.06);
  p.box(STONE, 0, len, FLOOR, FLOOR + 0.2, 0, 0.2);
  p.box(STONE, 0, len, STRING, STRING + 0.32, 0, 0.24);
  for (const o of cellar) {
    p.flat('#3b3c39', o.x - o.w / 2, o.x + o.w / 2, o.lo, o.hi, 0.12);
    for (let i = 1; i < 5; i++) p.flat('#6d6a60', o.x - o.w / 2 + (i * o.w) / 5 - 0.02, o.x - o.w / 2 + (i * o.w) / 5 + 0.02, o.lo, o.hi, 0.135);
  }
  for (const y of [0.95, 1.7, 2.5]) p.box('#aa9d82', 0, len, y, y + 0.05, 0.1, 0.115);
  for (const o of low) {
    p.pane(o, -0.3, '#7d6a55', 2, 2, 0.1);
    for (let i = 0; i < 7; i++) {
      const a = (Math.PI * (i + 0.5)) / 7;
      const [c, s] = [Math.cos(a), Math.sin(a)];
const [r0, r1, y] = [o.w / 2 + 0.04, o.w / 2 + 0.6, o.hi - o.w / 2];
      const [u, v] = [-s * 0.16, c * 0.16];
      p.quad(BRICK, [o.x + c * r0 - u * 0.7, y + s * r0 - v * 0.7, 0.08], [o.x + c * r1 - u, y + s * r1 - v, 0.08], [o.x + c * r1 + u, y + s * r1 + v, 0.08], [o.x + c * r0 + u * 0.7, y + s * r0 + v * 0.7, 0.08]);
    }
  }
  for (const o of mezz) {
    p.pane(o, -0.24, SASH, 2, 2, 0.08);
    p.surround(STONE, o, 0, 0.17, 0.12, 0.1);
  }
}

const YM = { foot: MAIN, lo: 13.55, hi: 17.6, cap: 18.6, top: 18.6 };
const YU = { foot: UPPER, lo: 20.45, hi: 23.9, cap: 24.6, top: 24.6 };

const cellarLight = (x: number, w = 1.15): Win => ({ x, w, lo: 0.5, hi: 1.75 });

/** straight stretch between two corner blocks */
function wing(p: Part, len: number, side: Side, door: boolean) {
  const entrance = side === 'schillerplatz';
  const n = side === 'short' ? 11 : 17;
  const step = (len - (n === 11 ? 3.3 : 5.1)) / (n - 1);
  const at = (i: number) => (n === 11 ? 1.65 : 2.55) + i * step;
  const mid = (n - 1) / 2;
  const row = (kind: (i: number) => Kind) => Array.from({ length: n }, (_, i): Bay => ({ x: at(i), kind: kind(i) }));
  const posts = Array.from({ length: n + 1 }, (_, i) => at(i - 0.5));
  const turns = (i: number): Kind => (i % 2 ? 'niche' : 'window');
  const lower = row(entrance ? turns : () => (side === 'short' ? 'gable' : 'window'));
  const upper = row(entrance ? turns : side === 'short' ? () => 'gable' : (i) => ([0, 2, 5, 8, 11, 14, 16].includes(i) ? 'window' : 'gilt'));
  const mezz = lower.map((b): Win => ({ x: b.x, w: 1.3, lo: 9.1, hi: 10.95 }));
  const low = lower.filter((_, i) => side === 'short' || (i % 2 === 0 && !(entrance && Math.abs(i - mid) < 2.5))).map((b): Win => ({ x: b.x, w: side === 'short' ? 1.5 : 1.9, lo: 3.7, hi: 6.9, arch: true }));
  const doors = entrance ? [-1, 0, 1].map((d): Win => ({ x: at(mid + d), w: 1.7, lo: 1.9, hi: 6.5, arch: true })) : [];
  const beside = entrance ? [-2, 2].map((d): Win => ({ x: at(mid + d), w: 1.4, lo: 3.6, hi: 6.4, arch: true })) : [];
  base(p, len, low, mezz, [...doors, ...beside], low.filter((o) => !door || o.x !== at(mid)).map((o) => cellarLight(o.x)));
  arcade(p, len, lower, posts, YM, true);
  arcade(p, len, upper, posts, YU, false);
  bands(p, len);
  if (door) {
    const x = at(mid);
    p.box(STONE, x - 1, x + 1, 0.2, 3.1, 0.1, 0.2);
    p.box(STONE, x - 1.15, x + 1.15, 3.1, 3.3, 0.1, 0.4);
    p.box(DOOR, x - 0.7, x + 0.7, 0.2, 2.75, 0.2, 0.23);
  }
  if (entrance) portico(p, at(mid), step, doors, beside);
}

/** six columns, each with its own entablature and a statue; steps between two centaurs */
function portico(p: Part, c: number, step: number, doors: Win[], beside: Win[]) {
  for (const o of doors) {
    p.pane({ ...o, lo: 4.9 }, -0.32, DOOR, 2, 0, 0.12);
    p.box(DOOR, o.x - 0.85, o.x + 0.85, 1.9, 4.9, -0.4, -0.3);
    for (const s of [-1, 1]) for (const [a, b] of [[2.2, 3.3], [3.5, 4.6]]) p.box('#6a4c37', o.x + s * 0.42 - 0.3, o.x + s * 0.42 + 0.3, a, b, -0.3, -0.26);
  }
  for (const o of beside) p.pane(o, -0.3, '#7d6a55', 2, 2, 0.1);
  for (const o of [...doors, ...beside]) {
    p.surround(STONE, o, 0.05, 0.28, 0.12, 0);
    mask(p, STONE, o.x, o.hi + 0.5, 0.05, 0.62);
    for (const s of [-1, 1]) festoon(p, STONE, o.x + s * 0.28, o.x + s * 1, o.hi + 0.68, 0.08, 0.26, 0.1);
  }
  const [l, r] = [c - step * 2.5, c + step * 2.5];
  p.box(STONE, l - 0.3, r + 0.3, 7.35, STRING, 0, 0.16);
  for (const o of [...doors, ...beside]) p.arc(STONE, o.x, 7.95, 0.18, 0.28, 0.16, 0.22, 0, Math.PI * 2, 8);
  for (let i = 0; i < 6; i++) {
    const x = l + i * step;
    const z = 1.05;
    p.box(PLINTH, x - 0.62, x + 0.62, 0.2, 1.75, 0, z + 0.62);
    p.box(STONE, x - 0.7, x + 0.7, 1.75, 1.95, 0, z + 0.7);
    p.lathe(STONE, [[0.56, 1.95], [0.56, 2.1], [0.44, 2.3], [0.42, 4], [0.37, 6.7], [0.48, 6.78]], x, z, 12);
    for (let k = 0; k < 9; k++) {
      const a = -Math.PI / 2 + (k * Math.PI) / 8;
      p.limb(GREY, [x + Math.sin(a) * 0.425, 2.4, z + Math.cos(a) * 0.425], [x + Math.sin(a) * 0.365, 6.6, z + Math.cos(a) * 0.365], 0.025, 0.02, 3);
    }
    p.box(STONE, x - 0.5, x + 0.5, 6.95, 7.2, z - 0.42, z + 0.42, true);
    for (const s of [-1, 1]) p.limb(STONE, [x + s * 0.46, 6.95, z - 0.42], [x + s * 0.46, 6.95, z + 0.46], 0.2, 0.2, 7);
    p.box(STONE, x - 0.48, x + 0.48, 7.2, 8.25, 0, z + 0.48);
    p.arc(GREY, x, 7.85, 0.12, 0.2, z + 0.48, z + 0.52, 0, Math.PI * 2, 8);
    p.box(STONE, x - 0.72, x + 0.72, 8.25, 8.5, 0, z + 0.72);
    p.box(STONE, x - 0.8, x + 0.8, 8.5, 8.72, 0, z + 0.8);
    p.box(MARBLE, x - 0.45, x + 0.45, 8.72, 9.35, z - 0.45, z + 0.45, true);
  }
  // steps up to the doors
  const [a, b] = [c - step * 1.42, c + step * 1.42];
  // Schillerplatz rises 13 cm from left to right here. Ease the crossfall
  // out over the flight, keeping the landing level at the three doors.
  for (let i = 0; i < 10; i++) {
    const z = 1.7 + i * 0.36, back = i ? z - 0.36 : 0;
    const left = 1.9 - i * 0.173, right = 1.9 - i * 0.162;
    const low = i === 9 ? 0.1 : left - 0.173, high = i === 9 ? 0.1 : right - 0.162;
    p.quad(STONE, [a, low, z], [b, high, z], [b, right - 0.015, z], [a, left - 0.015, z], 0.94);
    p.quad(STONE, [a, left - 0.015, z], [b, right - 0.015, z], [b, right, z - 0.012], [a, left, z - 0.012]);
    p.quad(STONE, [a, left, z - 0.012], [b, right, z - 0.012], [b, right, back], [a, left, back]);
    for (const x of [a, b]) {
      const y = x === a ? left : right;
      const face: V3[] = [[x, 0.1, back], [x, 0.1, z], [x, y - 0.015, z], [x, y, z - 0.012], [x, y, back]];
      if (x === b) face.reverse();
      for (let j = 1; j < 4; j++) p.tri(STONE, face[0], face[j], face[j + 1], 0.9);
    }
  }
  for (const s of [-1, 1]) {
    const x = c + s * step * 1.98;
    p.box(MARBLE, x - 0.75, x + 0.75, 0.2, 2.1, 2.1, 4.9, true);
    p.box(MARBLE, x - 0.85, x + 0.85, 2.1, 2.3, 2, 5, true);
  }
}

/** face of a corner block */
function tower(p: Part, len: number, side: Side) {
  const c = len / 2;
  const short = side === 'short';
  const step = (len - 2.6) / 3;
  const xs = short ? [c] : [-1, 0, 1].map((i) => c + i * step);
  const row = (outer: Kind) => xs.map((x, i): Bay => ({ x, kind: short || i === 1 ? 'window' : outer }));
  const posts = short ? [0.4, 1.3, 3.05, 4.3, len - 4.3, len - 3.05, len - 1.3, len - 0.4] : [-1.5, -0.5, 0.5, 1.5].flatMap((i) => [c + i * step - 0.42, c + i * step + 0.42]);
  base(p, len, [{ x: c, w: 1.9, lo: 3.7, hi: 6.9, arch: true }], xs.map((x): Win => ({ x, w: 1.3, lo: 9.1, hi: 10.95 })), [], [cellarLight(c, 1.5)]);
  p.box(TERRA, c - 0.9, c + 0.9, 2.3, FLOOR, 0.1, 0.14);
  mask(p, TERRA, c, 7.25, 0.05, 0.66);
  arcade(p, len, row(side === 'schillerplatz' ? 'niche' : 'window'), posts, YM, true);
  arcade(p, len, row(side === 'schillerplatz' ? 'niche' : 'gilt'), posts, YU, false);
  if (short) for (const y of [16.5, 22.9]) for (const s of [-1, 1]) p.box(TERRA, Math.min(c + s * 2.2, c + s * 5.2), Math.max(c + s * 2.2, c + s * 5.2), y - 0.12, y, 0, 0.09);
  bands(p, len);
}

const SILL: Pt2[] = [[0, MAIN - 0.65], [0.16, MAIN - 0.6], [0.2, MAIN - 0.35], [0.42, MAIN - 0.25], [0.46, MAIN - 0.05], [0.1, MAIN]];
const BELT: Pt2[] = [[0.1, 19.7], [0.3, 19.75], [0.38, 19.95], [0.08, UPPER]];
const TOP: Pt2[] = [[0.06, 26.3], [0.3, 26.35], [0.95, 26.45], [1.1, 26.7], [1.2, 26.8], [1.3, 26.95], [1.32, GUTTER], [0, GUTTER + 0.05]];

/** bowl on a short foot */
function bowl(p: Part, x: number, y: number, z: number, r: number) {
  p.lathe(TERRA, [[r * 0.5, y], [r * 0.5, y + r * 0.12], [r * 0.24, y + r * 0.35], [r * 0.24, y + r * 0.5], [r * 0.6, y + r * 0.66], [r * 0.9, y + r * 0.92], [r, y + r * 1.2], [r * 1.06, y + r * 1.26], [0, y + r * 1.1]], x, z, 12);
}

/** panelled attic on a corner block */
function attic(p: Part, ring: Pt2[]) {
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % 4];
    p.on(a, b, (q, len) => {
      q.wall(CREAM, 0, len, GUTTER, ATTIC - 0.75, [], -0.35);
      q.box(STONE, 0.2, len - 0.2, GUTTER, GUTTER + 0.35, -0.35, -0.2);
      q.box(STONE, 0.2, len - 0.2, ATTIC - 1, ATTIC - 0.8, -0.6, -0.12);
      // pairs of posts, the outer fields narrower on the short sides
      const edge = len > 14 ? len / 3 : 3.6;
      const pairs = [0.75, edge, len - edge, len - 0.75];
      pairs.forEach((x, k) => {
        for (const s of [-1, 1]) {
          q.box(CREAM, x + s * 0.4 - 0.3, x + s * 0.4 + 0.3, GUTTER, ATTIC, -0.75, -0.14);
          q.box(STONE, x + s * 0.4 - 0.36, x + s * 0.4 + 0.36, ATTIC, ATTIC + 0.16, -0.85, -0.06, true);
          if (k % 3) bowl(q, x + s * 0.4, ATTIC + 0.16, -0.45, 0.42);
        }
        if (k === 3) return;
        const [l, r] = [x + 0.72, pairs[k + 1] - 0.72];
        q.balustrade(TERRA, l, r, ATTIC - 0.8, 0.85, -0.42, 0.3, 0.24);
        q.box(TERRA, l + 0.35, r - 0.35, GUTTER + 0.7, ATTIC - 1.3, -0.35, -0.3);
        const n = Math.max(1, Math.round((r - l - 0.9) / 0.8));
        for (let j = 0; j < n; j++) palmette(q, TERRA_DARK, l + 0.45 + ((j + 0.5) * (r - l - 0.9)) / n, (GUTTER + ATTIC - 0.6) / 2 - 0.45, -0.3, 0.62, 0.9, 0.08, 5);
      });
    });
  });
}

/** north, west, south, east */
const SIDES: Side[] = ['schillerplatz', 'short', 'getreidemarkt', 'short'];

export function buildAkademie(): Part {
  const p = new Lean();
  const [NE, NW, SW, SE]: Pt2[] = [[-307.2, 504.6], [-391.4, 476.7], [-411.3, 535.2], [-326.9, 563.5]];
  // outline from the north-east corner, left to right seen from outside
  const rim: Pt2[] = [
    NE, [-322.8, 499.4], [-323.5, 501.4], [-377, 483.6], [-376.5, 481.8], NW,
    [-395.2, 488.3], [-394.4, 488.6], [-406, 523.3], [-407.2, 522.9], SW,
    [-395.7, 540.4], [-394.9, 538.4], [-342.1, 556.1], [-342.6, 558.2], SE,
    [-322.9, 551.1], [-323.9, 550.7], [-312.5, 516.5], [-311.3, 516.9],
  ];
  rim.forEach((a, i) => {
    const b = rim[(i + 1) % rim.length];
    const kind = i % 5;
    p.on(a, b, (q, len) => {
      if (len < 3) {
        q.wall(BRICK, 0, len, 0.2, MAIN, [], 0);
        q.wall(OCHRE, 0, len, MAIN, GUTTER, [], 0);
      } else if (kind === 2) wing(q, len, SIDES[Math.floor(i / 5)], i === 17);
      else tower(q, len, SIDES[Math.floor(i / 5)]);
    });
  });
  for (const profile of [SILL, BELT, TOP]) p.run(rim, profile, profile === TOP ? [TERRA_DARK, TERRA, TERRA, STONE, STONE, GREY, GREY] : STONE, true);
  // corner blocks
  const u: Pt2 = [-0.9493, -0.3145];
  const v: Pt2 = [-0.3218, 0.9468];
  for (const [o, a, b] of [[NE, 16.4, 13], [NW, -15.9, 12.3], [SW, -16.4, -13], [SE, 16.4, -13]] as Array<[Pt2, number, number]>) {
    const at = (s: number, t: number): Pt2 => [o[0] + u[0] * s + v[0] * t, o[1] + u[1] * s + v[1] * t];
    const ring = [at(0, 0), at(a, 0), at(a, b), at(0, b)];
    attic(p, a * b > 0 ? ring : ring.reverse());
  }

  const faces = ACADEMY.map((f) => f.map(([x, z, y]): V3 => [x, z, y - FALL]));
  const rows: Pt2[] = [[1.6, 4.6], [6, 8.2], [10, 13.4], [15.4, 18.6], [20.2, 22.4]];
  court(p, [[-331.1, 513.7], [-340.7, 541.7], [-387.4, 526], [-378.1, 497.6]], faces, '#d9cdb2', SASH, rows);
  const aula = (f: V3[]) => f.every((v) => v[2] < 17);
  roof(p, faces.filter(aula), 0.2, ZINC, ZINC, '#d9cdb2');
  roof(p, setBack(faces.filter((f) => !aula(f)), rim, 0.75, true), 23, ZINC, ZINC, '#d9cdb2');
  return p;
}

import * as THREE from 'three';
import { backs } from './backs';
import earcut from 'earcut';
import type { CityData, Pt2 } from '../../types';
import { Part, area, meshes, offset, sides, type Mat, type V3, type Win } from './iconicKit';
import { capitals } from './hofburgLetters';
import { TURN as PALMENHAUS_TURN } from '../terrace';
import { shrub } from './palaceKit';
import { courtWall } from './looshaus';
import { palmette, relief, scrollCapital, vase } from './ringOrnament';

/**
 * The houses round the opera: Hotel Sacher, Palais Todesco, Hotel Bristol, and the Albertina on its bastion.
 * Fronts after reference/streets/heroes/{sacher,todesco,bristol,albertina} and Commons photos;
 * roofs from the city's LOD2.1 model and the 2025 orthophoto. Heights in metres, street at 0.2.
 */

// ------------------------------------------------------------------ shared parts

interface Look {
  wall: Mat;
  trim: Mat;
  frame: Mat;
  glass: string;
}
type Hood = 0 | 1 | 2;

interface Storey {
  xs: number[];
  y: Pt2;
  w: number;
  lo: number;
  hi: number;
  arch?: boolean;
  cols?: number;
  /** hood kinds, repeated along the row */
  hoods?: Hood[];
  courses?: number;
}

const spread = (x0: number, x1: number, n: number): number[] => Array.from({ length: n }, (_, i) => x0 + ((i + 0.5) * (x1 - x0)) / n);

function storey(p: Part, s: Look, x0: number, x1: number, r: Storey, z = 0): Win[] {
  const wins = r.xs.map((x): Win => ({ x, w: r.w, lo: r.lo, hi: r.hi, arch: r.arch }));
  p.wall(s.wall, x0, x1, r.y[0], r.y[1], wins, z, 0.3);
  if (r.courses) p.courses(s.wall, x0, x1, r.y[0] + 0.1, r.y[1] - 0.2, z, 0.06, r.courses, wins.map((o) => ({ ...o, w: o.w + 0.5, hi: o.hi + 0.3 })));
  wins.forEach((o, i) => {
    p.pane(o, z - 0.27, s.frame, r.cols ?? 2, 0, 0.09, s.glass);
    p.surround(s.trim, o, z, 0.2, 0.12, 0.16);
    if (r.hoods) p.hood(s.trim, o.x, r.w / 2 + 0.4, r.hi + 0.26, z, r.hoods[i % r.hoods.length], 0.42);
  });
  return wins;
}

const band = (p: Part, x0: number, x1: number, y: number, m: Mat, d = 0.22, z = 0) => p.run([[x0, z], [x1, z]], [[0, y - 0.22], [d * 0.6, y - 0.18], [d, y - 0.04], [d, y + 0.08], [0, y + 0.14]], m);

/** side faces of a stretch that stands forward */
function cheeks(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) {
  p.quad(m, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]);
  p.quad(m, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]);
}

/** balcony on consoles, stone balusters or an iron railing */
function balcony(p: Part, m: Mat, x0: number, x1: number, y: number, d: number, z: number, consoles: number, iron?: Mat) {
  p.box(m, x0, x1, y - 0.24, y, z, z + d);
  for (const x of spread(x0, x1, consoles)) {
    p.box(m, x - 0.16, x + 0.16, y - 0.6, y - 0.24, z, z + d * 0.85);
    p.box(m, x - 0.14, x + 0.14, y - 1, y - 0.6, z, z + d * 0.45);
  }
  const rail = (q: Part, len: number) => (iron ? q.railing(iron, 0, len, y, 0.95, -0.08, 0.24) : q.balustrade(m, 0, len, y, 0.95, -0.15, 0.32, 0.22));
  p.on([x0, z + d], [x1, z + d], rail);
  p.on([x0, z], [x0, z + d], rail);
  p.on([x1, z + d], [x1, z], rail);
}

/** stretch of attic balustrade with solid posts */
function parapet(p: Part, m: Mat, x0: number, x1: number, y: number, h: number, z: number, posts: number[], w = 0.7) {
  let x = x0;
  for (const c of [...posts, x1 + w]) {
    if (c - w / 2 > x + 0.2) p.balustrade(m, x, Math.min(x1, c - w / 2), y, h, z, 0.42);
    if (c < x1 + w / 2) p.box(m, Math.max(x0, c - w / 2), Math.min(x1, c + w / 2), y, y + h + 0.12, z - 0.22, z + 0.22, true);
    x = c + w / 2;
  }
}

/** limp flag on a leaning pole, stripes along the pole */
function flagpole(p: Part, x: number, y: number, z: number, out = 1.5, up = 1.6) {
  p.limb('#d8d4c8', [x, y, z], [x, y + up * 1.04, z + out * 1.04], 0.035, 0.03, 4);
}

function lantern(p: Part, x: number, y: number, z: number, h = 2.6) {
  p.limb('#22262a', [x, y, z], [x, y + h, z], 0.09, 0.05, 6);
  p.box('#22262a', x - 0.22, x + 0.22, y + h, y + h + 0.06, z - 0.22, z + 0.22, true);
  p.lathe('glow#efe6c8', [[0.15, y + h + 0.06], [0.26, y + h + 0.55]], x, z, 6);
  p.lathe('#22262a', [[0.32, y + h + 0.55], [0.12, y + h + 0.78], [0.05, y + h + 0.95], [0, y + h + 1]], x, z, 6);
}

/** walls round a light well */
function well(p: Part, ring: Pt2[], y1: number, storeyH = 4.6) {
  const r = area(ring) > 0 ? [...ring].reverse() : ring;
  r.forEach((a, i) => p.on(a, r[(i + 1) % r.length], (q, len) => (len > 4 ? courtWall(q, len, 0.2, y1, storeyH) : q.flat('#ddd8c9', 0, len, 0.2, y1, 0))));
}

/** height of a roof made of faces [x, z, y] at a point */
function onRoof(list: V3[][], x: number, z: number): number {
  let best = -1;
  for (const f of list) {
    let inside = false;
    const n = new THREE.Vector3();
    f.forEach((a, i) => {
      const b = f[(i + 1) % f.length];
      if (a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) inside = !inside;
      n.x += (a[2] - b[2]) * (a[1] + b[1]);
      n.y += (a[1] - b[1]) * (a[0] + b[0]);
      n.z += (a[0] - b[0]) * (a[2] + b[2]);
    });
    if (!inside || Math.abs(n.y) < 1e-6) continue;
    const c = f.reduce((s, v) => s.add(new THREE.Vector3(v[0], v[2], v[1])), new THREE.Vector3()).divideScalar(f.length);
    best = Math.max(best, c.y - (n.x * (x - c.x) + n.z * (z - c.z)) / n.y);
  }
  return best;
}

/** window lying in a roof slope */
function hatch(p: Part, x: number, y: number, z: number, w: number, d: number, ry: number, lid: Mat = '#e6e2d2') {
  const q = new Part();
  q.box(lid, -w / 2, w / 2, -0.6, 0.32, -d / 2, d / 2, true);
  q.box('glass#30383c', -w / 2 + 0.15, w / 2 - 0.15, 0.32, 0.36, -d / 2 + 0.15, d / 2 - 0.15, true);
  p.add(q, x, y, z, ry);
}

const between = (a: Pt2, b: Pt2, t: number): Pt2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// ------------------------------------------------------------------ Hotel Sacher

const SACHER: Look = { wall: '#ebe7dc', trim: '#f6f3eb', frame: '#f1eee6', glass: '#5b7186' };
const WINE = '#8a1a28';
const GILT = 'metal#c39a4a';
const EBONY = '#241914';
const SLATE = 'tile#93a8a4';

interface House {
  z?: number;
  second: Hood;
  round?: boolean;
  /** stretches with a bay window over two storeys */
  oriels?: Pt2[];
}

function sacherHouse(p: Part, x0: number, x1: number, xs: number[], o: House) {
  const s = SACHER;
  const z = o.z ?? 0;
  const oriels = o.oriels ?? [];
  const free = xs.filter((x) => !oriels.some(([a, b]) => x > a && x < b));
  const low: Omit<Storey, 'xs'> = { y: [6.2, 10.2], w: 1.35, lo: 7.1, hi: 9.4, courses: 0.62 };
  const second: Omit<Storey, 'xs'> = { y: [10.2, 14.7], w: 1.35, lo: 11.1, hi: 13.4, hoods: [o.second], courses: 0.62 };
  const rails = (list: number[], d: number) => {
    for (const x of list) {
      p.box(s.trim, x - 1, x + 1, 10.16, 10.36, d, d + 0.2);
      p.balustrade(s.trim, x - 0.85, x + 0.85, 10.34, 0.66, d + 0.1, 0.28, 0.16);
    }
  };
  storey(p, s, x0, x1, { ...low, xs: free }, z);
  storey(p, s, x0, x1, { ...second, xs: free }, z);
  rails(free, z);
  storey(p, s, x0, x1, { xs, y: [14.7, 19.7], w: 1.35, lo: 15.6, hi: 17.9, hoods: [1], courses: 0.62 }, z);
  const attic = storey(p, s, x0, x1, o.round ? { xs, y: [19.7, 23.4], w: 1.45, lo: 20.2, hi: 22.5, arch: true } : { xs, y: [19.7, 23.4], w: 1.3, lo: 20.2, hi: 22, hoods: [0] }, z);
  if (o.round)
    for (const w of attic) {
      for (const k of [-1, 1]) {
        p.pilaster(s.trim, w.x + k * 1.12, 0.26, 20, 21.9, z, 0.16);
        palmette(p, s.trim, w.x + k * 1.12, 22.2, z, 0.66, 0.7, 0.14);
      }
      p.arc(s.trim, w.x, 21.78, 0.95, 1.12, z, z + 0.2, 0, Math.PI, 8);
      p.arc(s.trim, w.x + 1.42, 23, 0, 0.17, z, z + 0.1, 0, Math.PI * 2, 8);
    }
  for (const [a, b] of oriels) {
    const d = z + 0.7;
    const inner = xs.filter((x) => x > a && x < b);
    storey(p, s, a, b, { ...low, xs: inner, courses: 0 }, d);
    storey(p, s, a, b, { ...second, xs: inner, hoods: [0], courses: 0 }, d);
    rails(inner, d);
    cheeks(p, s.wall, a, b, 6.2, 14.7, z, d);
    p.box(s.trim, a - 0.1, b + 0.1, 5.9, 6.2, z, d + 0.1);
    for (const y of [10.2, 14.6]) band(p, a, b, y, s.trim, 0.22, d);
    balcony(p, s.trim, a - 0.1, b + 0.1, 14.8, 0.8, z, 1);
    for (const x of inner) p.box(s.trim, x - 0.6, x + 0.6, 19, 19.45, z, z + 0.08);
  }
  for (const y of [6.3, 10.2, 14.7, 19.7]) band(p, x0, x1, y, s.trim, 0.24, z);
  p.run([[x0, z], [x1, z]], [[0, 23.3], [0.14, 23.36], [0.16, 23.8], [0.3, 23.9], [0.3, 24.3], [1.05, 24.34], [1.12, 24.75], [1.18, 24.95], [-0.3, 25.05]], s.trim);
  p.dentils(s.trim, x0, x1, 23.86, 24.32, z + 0.25, z + 0.95, 0.82, 0.32);
  parapet(p, s.trim, x0, x1, 25.02, 1.05, z + 0.1, [x0 + 0.35, ...xs.slice(1).map((x, i) => (x + xs[i]) / 2).filter((_, i) => i % 2 === 0), x1 - 0.35]);
}

/** rounded corner stones the height of the front */
function quoins(p: Part, x: number, m: Mat, y0: number, y1: number, z = 0) {
  for (let y = y0, i = 0; y < y1 - 0.4; y += 0.62, i++) {
    const w = i % 2 ? 0.5 : 0.85;
    p.box(m, x < 1 ? x : x - w, x < 1 ? x + w : x, y, y + 0.55, z, z + 0.12);
  }
}

/** glazed dark-wood porch of the restaurants under a wine-red awning */
function winterGarden(p: Part, x0: number, x1: number, z: number) {
  const f = z + 2;
  const glazed = (q: Part, len: number) => {
    const n = Math.max(1, Math.round(len / 1.45));
    q.box(EBONY, 0, len, 0.2, 0.95, -0.1, 0.04);
    spread(0, len, n).forEach((x) => q.pane({ x, w: len / n - 0.2, lo: 0.95, hi: 3.3 }, -0.04, EBONY, 1, 0, 0.08, '#5a5144'));
    for (let i = 0; i <= n; i++) q.box(EBONY, Math.max(0, (i * len) / n - 0.1), Math.min(len, (i * len) / n + 0.1), 0.2, 3.35, -0.1, 0.08, true);
    q.box(EBONY, -0.1, len + 0.1, 3.3, 3.75, -0.15, 0.16, true);
    q.box(GILT, 0.1, len - 0.1, 3.5, 3.54, 0.16, 0.18);
  };
  p.on([x0, f], [x1, f], glazed);
  p.on([x0, z], [x0, f], glazed);
  p.on([x1, f], [x1, z], glazed);
  const [top, foot, out] = [5.75, 3.95, f + 0.55];
  p.quad(WINE, [x0, foot, out], [x1, foot, out], [x1, top, z + 0.05], [x0, top, z + 0.05]);
  p.flat(WINE, x0, x1, foot - 0.3, foot, out);
  // Lined canvas and the folded edge under each triangular cheek.
  const inner = '#6f1420', inset = 0.012;
  p.quad(inner, [x0, top - inset, z + 0.05], [x1, top - inset, z + 0.05], [x1, foot - inset, out], [x0, foot - inset, out]);
  p.quad(inner, [x0, foot, out - inset], [x1, foot, out - inset], [x1, foot - 0.3, out - inset], [x0, foot - 0.3, out - inset]);
  for (const x of [x0, x1]) {
    const a = x === x0 ? x : x - inset, b = a + inset;
    const cheek = (u: number): [V3, V3, V3] => [[u, top, z + 0.05], [u, foot, z + 0.05], [u, foot, out]];
    const [l, m, n] = cheek(a), [r, s, t] = cheek(b);
    p.tri(inner, l, m, n);
    p.tri(inner, r, t, s);
    p.quad(inner, m, s, t, n);
  }
  const k = (foot - top) / (out - z - 0.05);
  for (const x of [x0 + (x1 - x0) * 0.27, x0 + (x1 - x0) * 0.73])
    for (const [r, n] of [[0.5, 14], [0.3, 10]]) {
      const c = z + 1.35;
      const at = (i: number): V3 => {
        const [u, v] = [Math.cos((i / n) * 2 * Math.PI) * r, Math.sin((i / n) * 2 * Math.PI) * r * 0.85];
        return [x + u, top + (c + v - z - 0.05) * k + 0.1, c + v];
      };
      for (let i = 0; i < n; i++) p.limb(GILT, at(i), at(i + 1), 0.035, 0.035, 3);
    }
}

/** the hotel house in Philharmonikerstraße, 27 m */
function hotelHouse(p: Part, len: number) {
  const s = SACHER;
  const z = 0.25;
  const c = len / 2;
  const xs = Array.from({ length: 9 }, (_, i) => c + (i - 4) * 2.85);
  sacherHouse(p, 0, len, xs, { z, second: 0, round: true });
  cheeks(p, s.wall, 0, len, 0.2, 25, -0.3, z);
  const doors = [-2.9, 0, 2.9].map((d): Win => ({ x: c + d, w: 1.9, lo: 0.25, hi: 4.7, arch: true }));
  p.wall(s.wall, 0, len, 0.2, 6.2, doors, z, 0.5);
  doors.forEach((d) => p.pane(d, z - 0.4, EBONY, 2, 3, 0.12, '#4d4438'));
  winterGarden(p, 0.5, 8.7, z);
  winterGarden(p, len - 8.7, len - 0.5, z);
  for (const d of [-4.3, -1.45, 1.45, 4.3]) p.column('#d9d3c6', c + d, z + 0.95, 0.2, 5.4, 0.27, 10);
  p.box('#1a1614', c - 4.7, c + 4.7, 5.4, 6.05, z, z + 1.35);
  p.text('glow#d8b566', 'HOTEL SACHER', c, 5.55, 0.36, z + 1.36, 0.04);
  p.box('#1a1614', c - 2.2, c + 2.2, 3.55, 3.95, z + 1.3, z + 3.4, true);
  p.box('glow#f3dca4', c - 2, c + 2, 3.52, 3.55, z + 1.5, z + 3.2);
  p.text('glow#d8b566', 'SACHER', c, 3.62, 0.24, z + 3.41, 0.03);
  balcony(p, s.trim, c - 4.7, c + 4.7, 6.35, 1.35, z, 1);
  // first-floor balcony, the middle of it bowed
  balcony(p, s.trim, c - 4.4, c + 4.4, 10.3, 1.05, z, 6);
  const bow: Pt2[] = Array.from({ length: 7 }, (_, i) => [c - Math.cos((Math.PI * i) / 6) * 1.5, z + 1 + Math.sin((Math.PI * i) / 6) * 0.8]);
  p.volume(bow, 9.9, 10.3, s.trim, s.trim);
  for (let i = 0; i < 6; i++) p.on(bow[i], bow[i + 1], (q, l) => q.balustrade(s.trim, 0, l, 10.3, 0.95, -0.1, 0.3, 0.2));
  balcony(p, s.trim, c - 1.6, c + 1.6, 14.9, 0.9, z, 2);
  for (const [y0, y1] of [[10.4, 14.1], [14.95, 18.7]]) for (const d of [-1.05, 1.05]) p.column(s.trim, c + d, z + 0.35, y0, y1, 0.17, 8);
  p.hood(s.trim, c, 1.5, 18.7, z, 1, 0.65, 0.75);
  for (let i = 0; i < 5; i++) flagpole(p, c - 2.9 + i * 1.45, 9.9, z + 1.1);
}

function sacher(): [Part, Part, Part] {
  const [east, west, north] = [new Part(), new Part(), new Part()];
  const s = SACHER;
  const [A, B, C, D]: Pt2[] = [[-58.35, 233.31], [12.83, 258.03], [25.51, 220.82], [-46.36, 197.37]];
  const M: Pt2 = [-27.85, 242.94];
  const N: Pt2 = [-15.42, 206.48];
  const base = (q: Part, len: number) => q.wall(s.wall, 0, len, 0.2, 6.2, [], 0);
  // tall dark windows between white pilasters
  const ground = (q: Part, len: number, xs: number[], w = 1.75) => {
    const wins = xs.map((x): Win => ({ x, w, lo: 0.75, hi: 4.7 }));
    q.wall(s.wall, 0, len, 0.2, 6.2, wins, 0, 0.35);
    q.box('#cfcabc', 0, len, 0.2, 0.7, 0, 0.12);
    wins.forEach((o) => {
      q.pane(o, -0.3, '#1c1a18', 2, 0, 0.12, '#4a4238');
      for (const k of [-1, 1]) q.pilaster(s.trim, o.x + k * (w / 2 + 0.3), 0.36, 0.5, 5, 0, 0.16, 0.36);
    });
    q.box(s.trim, 0, len, 5, 5.2, 0, 0.26);
  };
  // windows with small red awnings over the shops of the corner house
  const mezzanine = (q: Part, xs: number[]) => {
    for (const x of xs) {
      q.box(EBONY, x - 0.85, x + 0.85, 4.35, 5.75, 0.02, 0.05);
      q.pane({ x, w: 1.5, lo: 4.45, hi: 5.65 }, 0.06, EBONY, 2, 0, 0.09, '#3f3a34');
      q.quad(WINE, [x - 0.85, 5.3, 0.6], [x + 0.85, 5.3, 0.6], [x + 0.85, 5.8, 0.06], [x - 0.85, 5.8, 0.06]);
      q.flat(WINE, x - 0.85, x + 0.85, 5.15, 5.3, 0.6);
    }
  };

  // Philharmonikerstraße: corner axis with balconies and three more | four axes stepping forward | three
  west.on(A, [-44.35, 237.8], (q, len) => {
    ground(q, len, [2.3, 6.5, 9.2, 11.9]);
    sacherHouse(q, 0, len, [2.3, 6.5, 9.2, 11.9], { second: 1 });
    for (const y of [6.5, 10.35, 14.9]) balcony(q, s.trim, 0.9, 3.7, y, 0.9, 0, 2);
    quoins(q, 0, s.trim, 0.4, 23);
  });
  west.on([-44.27, 238.56], [-36.22, 241.37], (q, len) => {
    ground(q, len, spread(0.2, len - 0.2, 4), 1.2);
    sacherHouse(q, 0, len, spread(0.2, len - 0.2, 4), { second: 1 });
    cheeks(q, s.wall, 0, len, 0.2, 25, -0.8, 0);
    for (const y of [6.5, 10.35, 14.9]) balcony(q, s.trim, 0.2, len - 0.2, y, 1.05, 0, 5);
  });
  west.on([-35.76, 240.58], M, (q, len) => {
    base(q, len);
    sacherHouse(q, 0, len, spread(0, len, 3), { second: 1 });
  });
  const cut = 27 / Math.hypot(B[0] - M[0], B[1] - M[1]);
  east.on(M, between(M, B, cut), hotelHouse);
  east.on(between(M, B, cut), B, (q, len) => {
    base(q, len);
    sacherHouse(q, 0, len, spread(0.3, len - 0.7, 5), { second: 2 });
    mezzanine(q, spread(0.3, len - 0.7, 5));
    balcony(q, s.trim, 5.6, len - 0.8, 6.5, 1, 0, 4);
    quoins(q, len, s.trim, 0.4, 23);
  });
  // Kärntner Straße
  east.on(B, C, (q, len) => {
    base(q, len);
    sacherHouse(q, 0, len, spread(0.6, len - 0.4, 11), { second: 2 });
    mezzanine(q, spread(0.6, len - 0.4, 11));
    balcony(q, s.trim, len / 2 - 5.2, len / 2 + 5.2, 6.5, 1, 0, 4);
    quoins(q, 0, s.trim, 0.4, 23);
    quoins(q, len, s.trim, 0.4, 23);
  });
  // Maysedergasse
  east.on(C, N, (q, len) => {
    ground(q, len, spread(0.4, len, 14), 1.5);
    sacherHouse(q, 0, len, spread(0.4, len, 14), { second: 0 });
    quoins(q, 0, s.trim, 0.4, 23);
  });
  north.on(N, D, (q, len) => {
    ground(q, len, spread(0, len - 0.4, 11), 1.5);
    sacherHouse(q, 0, len, spread(0, len - 0.4, 11), { second: 0 });
    quoins(q, len, s.trim, 0.4, 23);
  });
  // Albertinaplatz
  const W: Pt2 = [-52.11, 215.21];
  const wide = Math.hypot(W[0] - D[0], W[1] - D[1]);
  north.on(D, W, (q, len) => {
    base(q, len);
    sacherHouse(q, 0, len, [2, 4.8, 7.5, 9.4, 11.3, 14.1, 16.8], { second: 1, oriels: [[6.4, 12.4]] });
    quoins(q, 0, s.trim, 0.4, 23);
    [...'HOTEL SACHER'].forEach((l, i) => q.text('metal#b08d45', l, len - 0.05, 18.7 - i * 0.82, 0.62, 0.1, 0.06));
  });
  west.on(W, A, (q, len) => {
    ground(q, len, [1.3, 4, 7.1, 9.2, 11.3, 14.1, 16.8], 1.7);
    sacherHouse(q, 0, len, [20.5, 23.3, 26.1, 28.05, 30, 32.9, 35.6].map((x) => x - wide), { second: 1, oriels: [[25 - wide, 31.1 - wide]] });
    quoins(q, len, s.trim, 0.4, 23);
  });

  // terrace behind the balustrade, slated slope with dormers, second terrace, gravelled top
  const p = east;
  const eaves: Pt2[] = [A, M, B, C, N, D];
  const sill: Pt2[] = [[-53.8, 231.1], [12.2, 253.2], [22, 222.1], [-16.8, 209.7], [-44, 200.9]];
  const top: Pt2[] = [[-50.3, 229.8], [8.9, 249.8], [17.8, 223.3], [-17.4, 211.4], [-41.4, 203.2]];
  const wells: Pt2[][] = [
    [[-35.7, 214.2], [-34, 214.8], [-34.4, 215.9], [-29.9, 217.4], [-29.5, 216.4], [-27.7, 217.1], [-31.6, 228.5], [-33.2, 227.9], [-32.7, 226.4], [-37.3, 224.8], [-37.9, 226.5], [-39.7, 225.9]],
    [[-40.8, 208.8], [-39.4, 209.3], [-40.5, 212.3], [-41.9, 211.8]],
    [[-22.8, 218.1], [-21.6, 214.5], [-18.7, 215.5], [-19.8, 219.1]],
    [[4.6, 228.3], [9, 229.7], [6.8, 236.6], [-0.4, 234.4], [1.8, 227.4]],
    [[-1.8, 226.4], [-4.1, 225.8], [-3.6, 224.2], [-1.3, 224.8]],
    [[-15.3, 232.9], [-14.5, 223.7], [-8.6, 224.1], [-6.6, 223], [-8.8, 229.9], [-7.3, 230.3], [-8.6, 234.4], [-10.1, 234.6]],
  ];
  p.volume(eaves, 25, 25.06, '#b9b5a8', null, [offset(sill, 1, true)]);
  p.run(sill, [[1.25, 25.05], [0.05, 31.1], [0.12, 31.35], [0, 31.4]], [SLATE, '#8f9a96', '#8f9a96'], true);
  p.volume(sill, 31.2, 31.3, '#b7b2a4', null, [top]);
  p.run(top, [[0.3, 31.3], [0, 33.9], [0.1, 34.25], [-0.25, 34.3]], [SLATE, '#aab3ad', '#c3c6bd'], true);
  p.volume(top, 34, 34.1, '#aca595', null, wells);
  wells.forEach((r) => well(p, r, 34.1));
  const dormers = (a: Pt2, b: Pt2, list: (len: number) => number[], w = 1.5) =>
    p.on(a, b, (q, len) => {
      for (const x of list(len)) {
        q.box('#97a39f', x - w / 2 - 0.12, x + w / 2 + 0.12, 26.2, 29.2, -0.2, 1.1);
        q.box('#b5beb9', x - w / 2 - 0.22, x + w / 2 + 0.22, 29.2, 29.32, -0.3, 1.25);
        q.pane({ x, w, lo: 26.5, hi: 29.05 }, 1.13, '#dfe2dc', 2, 0, 0.09, '#59707f');
      }
      q.railing('#9aa09c', 0, len, 31.35, 0.9, -0.1, 0.6);
    });
  dormers(sill[0], sill[1], (len) => [...spread(1, 25, 8), ...spread(28, 53.6, 9), ...spread(55.5, len - 1, 4)]);
  dormers(sill[1], sill[2], (len) => spread(1, len - 1, 9));
  dormers(sill[2], sill[3], (len) => spread(1, len - 1, 13));
  dormers(sill[3], sill[4], (len) => spread(1, len - 1, 9));
  dormers(sill[4], sill[0], () => [2.4, 8.3, 10, 11.7, 13.4, 18, 19.7, 21.4, 23.1, 29], 1.45);
  // glazed top storey on the terrace side
  for (const [a, b] of [[top[1], top[2]], [top[4], top[0]]]) p.on(a, b, (q, len) => spread(0.8, len - 0.8, Math.round(len / 2.6)).forEach((x) => q.pane({ x, w: 1.9, lo: 31.45, hi: 33.4 }, 0.34, '#dfe2dc', 2, 0, 0.09, '#59707f')));
  // plants and closed parasols on the terraces, where the orthophoto shows them
  for (const [a, b, c, d] of [[sill[1], sill[2], top[1], top[2]], [sill[4], sill[0], top[4], top[0]]])
    for (let i = 1; i < 14; i++) {
      const [x, z] = between(between(a, b, i / 14), between(c, d, i / 14), 0.35);
      p.box('#8d8577', x - 0.4, x + 0.4, 31.3, 31.75, z - 0.4, z + 0.4, true);
      p.ball(i % 3 ? '#5d7a45' : '#6f8a4c', [x, 32.1, z], [0.55, 0.6, 0.55], 12);
      if (i % 3 === 0) {
        const [u, v] = between(between(a, b, (i + 0.5) / 14), between(c, d, (i + 0.5) / 14), 0.45);
        p.lathe('#ece6d8', [[0.06, 31.3], [0.06, 32], [0.2, 32.2], [0.05, 34]], u, v, 6);
      }
    }
  const ry = -0.333;
  const box = (x: number, z: number, y0: number, y1: number, w: number, d: number, m: Mat) => {
    const q = new Part();
    q.box(m, -w / 2, w / 2, y0, y1, -d / 2, d / 2, true);
    p.add(q, x, 0, z, ry);
  };
  p.volume([[-0.1, 239.1], [0.9, 235.6], [-7.2, 233.1], [-8.3, 236.6], [-7.1, 236.9], [-8.1, 240], [-1.9, 241.9], [-0.9, 238.8]], 34, 35.6, 'seam#929d99', '#a9b0ab');
  p.volume([[-10.2, 221.8], [-9.6, 219.8], [-15.3, 218.1], [-16.4, 222], [-9, 224.3]], 34, 36.3, 'seam#929d99', '#a9b0ab');
  p.volume([[-34.2, 231.4], [-33.1, 228.1], [-36.4, 227], [-37.5, 230.3]], 34, 36.5, '#a4aba5', '#d9d8cf');
  box(1.5, 225.4, 34, 34.7, 5.2, 3, 'seam#929d99');
  box(2.1, 239.1, 34, 34.7, 2.6, 2, 'seam#929d99');
  p.plant(-29.1, 214.6, 34.1, 8.8, 2.7, ry, 5, 2, 1.7);
  p.plant(-15.7, 238.4, 34.1, 8.4, 2.7, ry, 5, 2, 1.7);
  p.plant(-24.9, 226, 34.1, 2.6, 8.8, ry, 2, 6, 1.7);
  p.plant(-21.3, 230.8, 34.1, 2.6, 8.8, ry, 2, 6, 1.7);
  p.plant(-28.3, 224.4, 34.1, 1.2, 6.2, ry, 1, 4, 1.2);
  // white ducts between the units
  for (const [x, z, w, d] of [[-19.4, 222.6, 1.2, 9], [-17.6, 229.6, 1, 10], [-21.7, 212.6, 6.4, 1], [-23.8, 217.2, 1, 7], [-14.4, 214.6, 8.2, 0.9], [-12.2, 216.2, 9, 0.7], [11.7, 231.5, 1.4, 14], [-2.6, 230.4, 1.6, 5.4], [-5.6, 229.3, 1.5, 5.4]]) box(x, z, 34.3, 35.2, w, d, '#d8d8d0');
  for (const [x, z] of [[14.6, 224.6], [8, 222.4], [4.6, 219.9]]) box(x, z, 34, 35.2, 2, 2, '#8d9692');
  for (const [x, z] of [[-45.5, 206.4], [-40.4, 205.4], [-46.5, 218], [-44, 215.4], [-43.4, 222.6], [-48.2, 227.6], [-30.6, 209.4]]) p.chimney(x, z, 34, 35.3, 0.5, 0.5, ry, '#9da39e');
  // glazed frame on the south-east terrace
  box(5.4, 242.6, 34, 34.5, 4.2, 3.4, 'sky#b9c6c9');
  return [east, west, north];
}

// ------------------------------------------------------------------ Palais Todesco

const HANSEN: Look = { wall: '#dedbd2', trim: '#ebe8df', frame: '#d8d8d2', glass: '#5f7686' };

/** roof faces [x, z, height] */
const TODESCO: V3[][] = [
  [[27.8, 330.7, 27.2], [29.2, 326, 27.2], [31.1, 326.6, 27.5], [39.7, 300.4, 27.5], [34.6, 292.6, 26.5], [20.8, 334.1, 26.5], [28.8, 331, 27.4]],
  [[52.3, 344.6, 26.5], [54, 339.5, 27.4], [51.9, 339.1, 27.3], [52.2, 338.1, 27.5], [34.2, 332.1, 27.5], [28.8, 331, 27.4], [20.8, 334.1, 26.5]],
  [[35.3, 328.5, 26.9], [38.7, 327.1, 26.5], [38.3, 327, 26.5], [44.9, 308.3, 26.5], [42.4, 304.5, 27], [39.7, 300.4, 27.5], [31.1, 326.6, 27.5], [35.5, 327.9, 26.9]],
  [[39.7, 300.4, 27.5], [62, 307.9, 27.5], [62.3, 307, 27.3], [64.2, 307.6, 27.3], [65.7, 303, 26.5], [34.6, 292.6, 26.5]],
  [[42.4, 304.5, 27], [44.9, 308.3, 26.5], [60.2, 313.5, 26.4], [62, 307.9, 27.5], [39.7, 300.4, 27.5]],
  [[52.2, 338.1, 27.5], [54.1, 332.4, 26.5], [38.7, 327.1, 26.5], [35.3, 328.5, 26.9], [34.2, 332.1, 27.5]],
  [[52.1, 331.7, 27.2], [58.2, 312.8, 27.2], [54.5, 311.6, 26.4], [48.1, 330.3, 26.4]],
  [[56.1, 326.1, 26.8], [58.1, 326.8, 26.4], [60.1, 320.4, 26.4], [58.2, 319.8, 26.8], [60.2, 313.5, 26.8], [58.2, 312.8, 27.2], [52.1, 331.7, 27.2], [54.1, 332.4, 26.8]],
];

/** bay widths from left to right; a pair of windows shares one bay */
function todescoFront(p: Part, bays: Array<{ w: number; pair?: 'oriel' | 'portal' }>) {
  const s = HANSEN;
  const ends = bays.reduce((l, b) => [...l, l[l.length - 1] + b.w], [0]);
  const len = ends[ends.length - 1];
  const xs: number[] = [];
  bays.forEach((b, i) => {
    const c = (ends[i] + ends[i + 1]) / 2;
    xs.push(...(b.pair ? [c - 1.2, c + 1.2] : [c]));
  });
  p.flat(s.wall, 0, len, 0.2, 5.7, 0);
  storey(p, s, 0, len, { xs, y: [5.7, 9.3], w: 1.3, lo: 6.3, hi: 8.2 });
  p.courses(s.wall, 0, len, 5.8, 9, 0, 0.09, 0.45, xs.map((x) => ({ x, w: 1.9, lo: 6.1, hi: 8.5 })), 1.1);
  const oriels = bays.flatMap((b, i) => (b.pair === 'oriel' ? [[ends[i], ends[i + 1]] as Pt2] : []));
  const flush = xs.filter((x) => !oriels.some(([a, b]) => x > a && x < b));
  const main = (list: number[], a: number, b: number, z: number) => {
    storey(p, s, a, b, { xs: list, y: [9.3, 15.2], w: 1.6, lo: 10.5, hi: 13.6, arch: true }, z);
    for (const x of list) {
      p.balustrade(s.trim, x - 1, x + 1, 9.65, 0.8, z + 0.16, 0.3, 0.18);
      for (const k of [-1, 1]) {
        p.pilaster(s.trim, x + k * 1.12, 0.22, 10.5, 12.85, z, 0.14);
        palmette(p, s.trim, x + k * 0.98, 13.42, z, 0.62, 0.72, 0.1);
      }
      p.arc(s.trim, x, 12.8, 1, 1.24, z, z + 0.18, 0, Math.PI, 9);
    }
    p.box(s.trim, a, b, 14.25, 14.75, z, z + 0.07);
  };
  main(flush, 0, len, 0);
  storey(p, s, 0, len, { xs, y: [15.2, 21], w: 1.6, lo: 16.5, hi: 19.6, arch: true });
  for (const x of xs) {
    p.balustrade(s.trim, x - 1, x + 1, 15.55, 0.85, 0.16, 0.3, 0.18);
    for (const k of [-1, 1]) p.pilaster(s.trim, x + k * 1.08, 0.2, 16.5, 18.8, 0, 0.12);
    p.arc(s.trim, x, 18.8, 1, 1.2, 0, 0.16, 0, Math.PI, 9);
  }
  p.box('#cfcabd', 0, len, 20.1, 20.65, 0, 0.05);
  storey(p, s, 0, len, { xs, y: [21, 23.5], w: 0.95, lo: 21.75, hi: 22.75 });
  for (const e of ends) {
    const near = e < 1 ? [0.45] : e > len - 1 ? [len - 0.45] : oriels.some((o) => o.includes(e)) ? [e - 0.4, e + 0.4] : [e];
    for (const x of near) {
      p.box(s.trim, x - 0.36, x + 0.36, 21.05, 21.3, 0, 0.5);
      p.box(s.trim, x - 0.36, x + 0.36, 23.25, 23.5, 0, 0.5);
    }
    // paired urns over every axis line
    p.box(s.trim, Math.max(0, e - 0.7), Math.min(len, e + 0.7), 24.8, 26, -0.16, 0.32, true);
    for (const k of e < 1 || e > len - 1 ? [e < 1 ? 0.45 : -0.45] : [-0.4, 0.4]) vase(p, s.trim, e + k, 26, 0.08, 1);
  }
  for (const [y, d] of [[9.4, 0.3], [15.3, 0.34], [21, 0.24]]) band(p, 0, len, y, s.trim, d);
  p.run([[0, 0], [len, 0]], [[0, 23.45], [0.15, 23.5], [0.2, 23.8], [0.9, 24.1], [1, 24.5], [1.05, 24.75], [-0.4, 24.85]], s.trim);
  p.dentils(s.trim, 0, len, 23.7, 24.12, 0.1, 0.8, 0.62, 0.26);
  for (let i = 0; i + 1 < ends.length; i++) p.balustrade(s.trim, ends[i] + 0.6, ends[i + 1] - 0.6, 24.82, 1.05, 0.08, 0.36);

  for (const [a, b] of oriels) {
    const z = 0.95;
    main(xs.filter((x) => x > a && x < b), a, b, z);
    cheeks(p, s.wall, a, b, 9.3, 15.2, 0, z);
    p.box(s.trim, a - 0.12, b + 0.12, 9.1, 9.6, 0, z + 0.2);
    p.box(s.trim, a - 0.15, b + 0.15, 15, 15.4, 0, z + 0.25);
    p.balustrade(s.trim, a, b, 15.4, 0.95, z, 0.32);
    for (const [u, k] of [[a, 0], [b, 1]]) p.on(k ? [u, z] : [u, 0], k ? [u, 0] : [u, z], (q, l) => q.balustrade(s.trim, 0, l, 15.4, 0.95, -0.1, 0.32));
    for (const x of [a + 0.45, b - 0.45]) {
      p.box(s.trim, x - 0.3, x + 0.3, 5.7, 6.3, 0, 0.75);
    }
  }
  bays.forEach((b, i) => {
    if (b.pair !== 'portal') return;
    const c = (ends[i] + ends[i + 1]) / 2;
    balcony(p, s.trim, c - 4.1, c + 4.1, 9.65, 1.1, 0, 4);
    for (const d of [-2.6, 2.6]) p.box(s.trim, c + d - 0.3, c + d + 0.3, 5.6, 6.2, 0, 0.75);
    p.text('#21409c', 'UNIQA', c, 15.55, 0.6, 0.36, 0.08);
    for (const d of [-1.6, 0, 1.6]) {
      p.limb('#5a5f66', [c + d, 9.4, 1], [c + d, 9.7, 2.2], 0.04, 0.04, 4);
      for (const k of [-1, 1]) p.box('#26418f', c + d + k * 0.02 - 0.02, c + d + k * 0.02 + 0.02, 7.2, 9.5, 1.2, 2.1, true);
    }
  });
}

function todesco(): Part {
  const p = new Part();
  const [NE, NW, SW, SE]: Pt2[] = [[66.74, 300.37], [32.5, 289.22], [16.64, 335.58], [51.77, 347.4]];
  const L = (a: Pt2, b: Pt2) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  const single = (n: number, w: number) => Array.from({ length: n }, () => ({ w }));
  p.on(NW, SW, (q, len) => {
    const w = (len - 16.8) / 8;
    todescoFront(q, [{ w: 5.6, pair: 'oriel' }, ...single(4, w), { w: 5.6, pair: 'portal' }, ...single(4, w), { w: 5.6, pair: 'oriel' }]);
  });
  p.on(NE, NW, (q, len) => todescoFront(q, [...single(8, (len - 4.4) / 8), { w: 4.4 }]));
  p.on(SW, SE, (q, len) => todescoFront(q, [{ w: 4.4 }, ...single(8, (len - 4.4) / 8)]));

  const back: Pt2[] = [SE, [53.98, 339.53], [52, 338.99], [56.19, 326.42], [58.24, 326.81], [60.29, 320.34], [58.22, 319.97], [62.27, 307.06], [64.41, 307.53], NE];
  for (let i = 0; i + 1 < back.length; i++) p.on(back[i], back[i + 1], (q, len) => (len > 4 ? courtWall(q, len, 0.2, 26.3, 4.8) : q.flat('#d6d1c4', 0, len, 0.2, 26.3, 0)));
  const yard: Pt2[] = [[44.9, 308.3], [42.13, 316.17], [44.59, 316.84], [43.31, 320.35], [41.01, 319.52], [38.4, 327], [48.04, 330.48], [54.52, 311.58]];
  well(p, yard, 26.4, 4.8);
  p.volume([[42.13, 316.17], [44.59, 316.84], [43.31, 320.35], [41.01, 319.52]], 0.2, 16.6, '#bdb8a9', '#ddd8c9');

  const foot: Pt2[] = [[66, 302.6], [34.6, 292.6], [20.8, 334.1], [52.3, 344.6]];
  p.volume([NE, NW, SW, SE, foot[3], foot[2], foot[1], foot[0]], 24.6, 24.75, '#b5b7ae', null);
  p.faces(TODESCO, () => 'seam#97a5a5', 24.7, '#cfd1c9');
  // attic windows behind the balustrade
  for (let i = 0; i < 3; i++) p.on(foot[i], foot[i + 1], (q, len) => spread(0.8, len - 0.8, Math.round(len / 3)).forEach((x) => q.pane({ x, w: 1.9, lo: 24.95, hi: 26.2 }, 0.04, '#7b8788', 2, 0, 0.08, '#4a5a62')));
  const ry = Math.atan2(foot[2][1] - foot[3][1], foot[3][0] - foot[2][0]);
  p.on(foot[2], foot[3], (q, len) => {
    for (const x of [1.6, 6.4, 14.5, 17.4, 20.3, 23.2, 26.1, 29, 31.8]) if (x < len - 0.8) {
      q.box('#dfe0da', x - 0.85, x + 0.85, 26.2, 26.75, -1.5, -0.15, true);
      q.box('sky#8fb0bd', x - 0.72, x + 0.72, 26.75, 26.79, -1.38, -0.27, true);
    }
  });
  const box = (x: number, z: number, y: number, h: number, w: number, d: number, m: Mat) => {
    const q = new Part();
    q.box(m, -w / 2, w / 2, 0, h, -d / 2, d / 2, true);
    p.add(q, x, y, z, ry);
  };
  box(31.7, 329.3, 27, 0.8, 6.2, 4.8, 'seam#8d9b9c');
  box(33.2, 328.4, 27.8, 0.12, 3, 1.7, 'glass#33485e');
  box(32.6, 330.4, 27.8, 0.12, 3, 1.7, 'sky#c3d2d8');
  box(39.3, 329.3, 26.4, 1.2, 2.8, 2.4, 'seam#aab4b2');
  box(41.4, 304.2, 26.6, 1.3, 2.4, 2.2, '#6b7271');
  box(45.7, 304.8, 26.8, 1.7, 5.4, 2.8, '#cbcbc3');
  p.plant(50.2, 305.6, 27, 2.6, 1.8, ry, 2, 1, 1.5);
  box(52.5, 308.6, 26.7, 1.1, 4.6, 1.1, '#e6e6e0');
  box(48.6, 302.7, 27.2, 1, 3.6, 0.7, '#d8d8d0');
  box(57.2, 319.4, 27, 0.7, 1.7, 1.9, '#c9cdc8');
  for (const [x, z] of [[53.8, 331.2], [54.5, 329], [55.2, 326.8], [51.9, 333.6]]) hatch(p, x, onRoof(TODESCO, x, z), z, 1, 1.1, ry, '#a7b0ae');
  for (const [x, z] of [[36.6, 298.4], [35.3, 302.3], [31, 310.6], [33.7, 307.6], [34.4, 316.6], [29.6, 320.2], [26.4, 323.6], [30, 336], [35.4, 337.6], [44.6, 339.4], [40.8, 299.4], [43.6, 300.6], [58.6, 309.8], [57.4, 322.6]]) {
    const y = onRoof(TODESCO, x, z);
    if (y > 0) p.chimney(x, z, y - 0.4, y + 1.1, 0.45, 0.6, ry, '#b9bdb7');
  }
  return p;
}

// ------------------------------------------------------------------ Hotel Bristol

const RING: Look = { wall: '#c9beb0', trim: '#d6ccbf', frame: '#ece7dc', glass: '#5c707a' };
const BRONZE = '#3a2c22';
const VERDIGRIS = '#6fa08c';
const COPPER = 'seam#4b9d83';
const DOME = 'seam#55695f';

const BRISTOL: V3[][] = [
  [[2, 389.4, 29.3], [4.4, 390.4, 30.5], [5.5, 392, 31.3], [9.9, 390.3, 33], [19.3, 362.4, 33], [17.1, 357.7, 31.3], [14.6, 358.6, 30.3], [12.5, 358.1, 29.3]],
  [[19.3, 362.4, 33], [42, 370, 33], [44.6, 362.3, 29.3], [19, 353.7, 29.3], [18.5, 356.3, 30.5], [17.1, 357.7, 31.3]],
  [[32.6, 397.9, 33], [36.1, 387.4, 30.5], [22.2, 383.1, 30.6], [9.9, 390.3, 33]],
  [[21.4, 366.7, 32.2], [26.4, 368.3, 32.2], [24.4, 374.2, 30.8], [25.1, 374.5, 30.8], [38.8, 379.5, 30.7], [42, 370, 33], [19.3, 362.4, 33]],
  [[5.7, 395.7, 29.3], [30.5, 404.1, 29.3], [32.6, 397.9, 33], [9.9, 390.3, 33], [5.5, 392, 31.3], [6, 393.9, 30.3]],
  [[22.3, 383.1, 30.6], [24.8, 375.3, 30.6], [24.4, 374.2, 30.8], [19.5, 372.6, 32.1], [21.4, 366.7, 32.2], [19.3, 362.4, 33], [9.9, 390.3, 33]],
  [[-1.3, 390.9, 24.8], [2, 389.4, 29.3], [12.5, 358.1, 29.3], [9.4, 357.7, 24.8]],
  [[2.9, 398.2, 24.8], [29.5, 407, 24.8], [30.5, 404.1, 29.3], [5.7, 395.7, 29.3]],
  [[45.1, 360.7, 24.8], [18.2, 351.4, 24.8], [19, 353.7, 29.3], [44.6, 362.3, 29.3]],
];

interface Bay {
  x: number;
  three?: boolean;
}

function bristolWall(p: Part, len: number, bays: Bay[], subway = false) {
  const s = RING;
  const xs = bays.map((b) => b.x);
  const wide = bays.map((b) => (b.three ? 2.9 : 1.4));
  const wins = (lo: number, hi: number, grow = 0): Win[] => bays.map((b, i) => ({ x: b.x, w: Math.min(len - 0.3, wide[i] + grow), lo, hi }));
  // black shop glazing under a fascia, bronze-framed mezzanine
  const shop = wins(0.75, 3.75, bays.length > 1 ? (bays[0].three ? 0.6 : 1.2) : 0.6);
  // Exit 411263934 opens in the last bay before the corner turret.
  if (subway) {
    shop.pop();
    p.box('#2b2724', len - 2.9, len, 3.4, 3.86, -.35, .02);
  }
  p.wall('#2b2724', 0, subway ? len - 2.9 : len, 0.2, 4.7, shop, -0.02, 0.35);
  shop.forEach((w) => p.pane(w, -0.32, '#17140f', w.w > 2.6 ? 3 : 2, 0, 0.1, '#6d6250'));
  p.box('#161412', 0, len, 3.85, 4.68, -0.02, 0.02);
  const mezz = wins(5, 7.35, 0.9);
  p.wall(s.wall, 0, len, 4.7, 8.2, mezz, 0, 0.3);
  mezz.forEach((w) => p.pane(w, -0.2, BRONZE, w.w > 2.6 ? 4 : 3, 0, 0.12, '#4a4a48'));
  const row = (y: Pt2, lo: number, hi: number, frame = true) => {
    const list = wins(lo, hi);
    p.wall(s.wall, 0, len, y[0], y[1], list, 0, 0.3);
    list.forEach((w, i) => {
      p.pane(w, -0.27, s.frame, bays[i].three ? 6 : 2, 0, 0.09, s.glass);
      if (bays[i].three) for (const k of [-1, 1]) p.box(s.trim, w.x + k * 0.5 - 0.09, w.x + k * 0.5 + 0.09, lo, hi, -0.28, -0.08);
      if (frame) p.surround(s.trim, w, 0, 0.16, 0.08, 0.14);
    });
  };
  row([8.2, 12.2], 8.75, 11.4);
  row([12.2, 16.3], 12.9, 15.4);
  row([16.3, 19.6], 16.9, 18.8);
  row([19.6, 23.2], 20, 22.3);
  bays.forEach((b, i) => {
    p.box(s.trim, b.x - wide[i] / 2 - 0.3, b.x + wide[i] / 2 + 0.3, 12.35, 12.6, 0, 0.2);
    p.box(s.trim, b.x - wide[i] / 2 - 0.15, b.x + wide[i] / 2 + 0.15, 22.55, 22.8, 0, 0.12);
    if (b.three) for (const y of [12.75, 16.6]) balcony(p, s.trim, b.x - 1.75, b.x + 1.75, y, 0.8, 0, 3, VERDIGRIS);
  });
  // fluted lisenes between the axes
  for (let i = 0; i + 1 < xs.length; i++) {
    const c = (xs[i] + wide[i] / 2 + xs[i + 1] - wide[i + 1] / 2) / 2;
    for (const d of [-0.36, -0.12, 0.12, 0.36]) p.box(s.trim, c + d - 0.07, c + d + 0.07, 8.3, 16.1, 0, 0.12);
    if (bays[i].three || bays[i + 1].three || (bays.length === 8 && (i === 0 || i === 6))) {
      p.limb('#23211e', [c, 11.4, 0.12], [c, 11.4, 0.5], 0.04, 0.04, 4);
      p.box('#23211e', c - 0.16, c + 0.16, 10.8, 11.35, 0.34, 0.66);
    }
  }
}

/** corner turning on a radius of 4.6 m about a centre 4 m behind both fronts */
function turret(a: Pt2, b: Pt2, c: Pt2, d: Pt2): { centre: Pt2; arc: Pt2[] } {
  const unit = (m: Pt2, n: Pt2): Pt2 => {
    const l = Math.hypot(n[0] - m[0], n[1] - m[1]);
    return [(n[0] - m[0]) / l, (n[1] - m[1]) / l];
  };
  const [u, v] = [unit(a, b), unit(c, d)];
  const t = ((c[0] - a[0]) * v[1] - (c[1] - a[1]) * v[0]) / (u[0] * v[1] - u[1] * v[0]);
  const k: Pt2 = [a[0] + u[0] * t, a[1] + u[1] * t];
  const centre: Pt2 = [k[0] - u[0] * 4 + v[0] * 4, k[1] - u[1] * 4 + v[1] * 4];
  const lap = Math.acos(4 / 4.6);
  const n = 7;
  const arc = Array.from({ length: n + 1 }, (_, i): Pt2 => {
    const f = -lap + ((Math.PI / 2 + 2 * lap) * i) / n;
    return [centre[0] + 4.6 * (-v[0] * Math.cos(f) + u[0] * Math.sin(f)), centre[1] + 4.6 * (-v[1] * Math.cos(f) + u[1] * Math.sin(f))];
  });
  return { centre, arc };
}

function bristol(): Part {
  const p = new Part();
  const s = RING;
  const [E0, N1, K0, K1, R0, R1]: Pt2[] = [[45.19, 360.65], [15.45, 350.43], [8.95, 359.86], [-0.72, 388.95], [0.42, 397.38], [29.61, 407.15]];
  const nw = turret(E0, N1, K0, K1);
  const sw = turret(K0, K1, R0, R1);
  const line = [E0, ...nw.arc, ...sw.arc, R1];
  const bays = (len: number, left: number, threes: number, right: number): Bay[] => {
    const one = (len - threes * 5.2) / (left + right);
    let x = 0;
    return Array.from({ length: left + threes + right }, (_, i) => {
      const three = i >= left && i < left + threes;
      const w = three ? 5.2 : one;
      x += w;
      return { x: x - w / 2, three };
    });
  };
  p.on(E0, nw.arc[0], (q, len) => bristolWall(q, len, bays(len, 8, 0, 0)));
  p.on(nw.arc[7], sw.arc[0], (q, len) => bristolWall(q, len, bays(len, 3, 3, 3), true));
  p.on(sw.arc[7], R1, (q, len) => bristolWall(q, len, bays(len, 8, 0, 0)));
  for (const t of [nw, sw]) for (let i = 0; i < 7; i++) p.on(t.arc[i], t.arc[i + 1], (q, len) => bristolWall(q, len, i % 2 ? [{ x: len / 2 }] : []));

  p.run(line, [[0, 7.75], [0.2, 7.8], [0.35, 8], [0.95, 8.05], [0.98, 8.3], [0, 8.35]], s.trim);
  p.run(line, [[0, 19.1], [0.2, 19.15], [0.35, 19.4], [0.95, 19.45], [0.98, 19.7], [0, 19.75]], s.trim);
  p.run(line, [[0, 23], [0.15, 23.1], [0.3, 23.5], [0.75, 23.8], [0.85, 24.15], [0.9, 24.3], [0.05, 24.4], [0.05, 25.05], [0.15, 25.1], [0.15, 25.25], [-0.4, 25.25]], s.trim);
  const edge = offset(line, 0.88, false);
  for (let i = 0; i + 1 < edge.length; i++) p.on(edge[i], edge[i + 1], (q, len) => {
    for (const y of [8.35, 19.75]) q.railing(VERDIGRIS, 0, len, y, 0.95, 0, 0.3);
    q.dentils(s.trim, 0, len, 23.35, 23.75, -0.75, -0.25, 0.7, 0.3);
  });
  const letters = (a: Pt2, b: Pt2, t: number) => p.on(a, b, (q, len) => q.text('glow#f4f2ec', 'HOTEL BRISTOL', len * t, 8.55, 0.95, 0.96, 0.08));
  letters(nw.arc[7], sw.arc[0], 0.5);
  letters(sw.arc[7], R1, 0.7);

  // entrance on the Ring: glass canopy with a lit coffered ceiling, flags above
  p.on(sw.arc[7], R1, (q, len) => {
    const [a, b] = [len - 14.5, len - 0.6];
    q.box('#2b2622', a, b, 4.05, 4.15, 0.02, 3.2, true);
    q.box('glow#fdf0c8', a + 0.1, b - 0.1, 4, 4.05, 0.1, 3.1);
    for (let x = a + 0.7; x < b; x += 0.7) q.box('#2b2622', x - 0.03, x + 0.03, 3.97, 4, 0.1, 3.1);
    for (let z = 0.8; z < 3; z += 0.75) q.box('#2b2622', a, b, 3.97, 4, z - 0.03, z + 0.03);
    q.box('#1d1a17', a - 0.05, b + 0.05, 4.05, 4.75, 3.12, 3.24, true);
    q.box('glow#f6f1df', len / 2 + 2.6, len / 2 + 6.6, 4.1, 4.7, 3.24, 3.27);
    q.text('#17140f', 'BRISTOL', len / 2 + 4.6, 4.2, 0.4, 3.27, 0.03);
    q.on([a, 0], [a, 3.2], (r, l) => {
      r.box('glow#f6f1df', 0.3, l - 0.1, 4.1, 4.75, 0, 0.05);
      r.text('#17140f', 'BRISTOL', l / 2 + 0.1, 4.22, 0.4, 0.05, 0.03);
    });
    q.quad('sky#7f9c90', [a, 4.75, 3.12], [b, 4.75, 3.12], [b, 5, 0.05], [a, 5, 0.05]);
    for (let i = 0; i < 6; i++) flagpole(q, a + 1.6 + i * 1.7, 7.3, 0.9);
    for (const x of [a + 0.4, b - 0.4]) lantern(q, x, 0.2, 3, 2.7);
  });

  // stone storey of the turrets, copper drum and flat ribbed dome
  for (const { centre: [x, z] } of [nw, sw]) {
    const ring = Array.from({ length: 16 }, (_, i): Pt2 => [x + Math.sin((i / 8) * Math.PI) * 4.45, z + Math.cos((i / 8) * Math.PI) * 4.45]);
    ring.forEach((a, i) => p.on(a, ring[(i + 1) % 16], (q, len) => {
      const w: Win = { x: len / 2, w: 1.05, lo: 26.5, hi: 28 };
      q.wall(s.wall, 0, len, 24.4, 28.7, [w], 0, 0.22);
      q.pane(w, -0.2, s.frame, 2, 1, 0.08, s.glass);
      q.box(s.trim, 0, 0.18, 25.6, 28.4, 0, 0.1);
    }));
    p.lathe(s.trim, [[4.45, 28.3], [4.75, 28.5], [4.85, 28.8], [4, 28.95]], x, z, 24);
    p.lathe(DOME, [[3.95, 28.9], [3.95, 30.7], [4.55, 30.85], [4.6, 31.1], [4.1, 31.5], [2.7, 32.5], [1.1, 33.1], [0.9, 33.2], [0.9, 34], [1.1, 34.1], [0.5, 34.5], [0.12, 34.9], [0, 35]], x, z, 24);
    for (let i = 0; i < 16; i++) {
      const f = (i / 8) * Math.PI + 0.1;
      const [u, w] = [Math.sin(f), Math.cos(f)];
      p.on([x + u * 4 - w * 0.5, z + w * 4 + u * 0.5], [x + u * 4 + w * 0.5, z + w * 4 - u * 0.5], (q) => q.pane({ x: 0.5, w: 1, lo: 29.3, hi: 30.5 }, 0, '#6e8a7d', 2, 1, 0.08, '#33413f'));
      p.limb('#6e8a7d', [x + u * 4.5, 31.25, z + w * 4.5], [x + u * 1.1, 33.2, z + w * 1.1], 0.05, 0.05, 3);
    }
    p.limb('#6c6f6c', [x, 34.8, z], [x, 39.6, z], 0.07, 0.04, 5);
  }

  p.faces(BRISTOL, (f) => (['seam#8d9b93', 'seam#8d9b93', 'seam#c6c6ad', 'seam#bfc0a9', 'seam#c6c6ad', 'seam#c6c6ad', COPPER, COPPER, COPPER])[BRISTOL.indexOf(f)], 24.6, '#c9beae');
  const dormers = (a: Pt2, b: Pt2, xs: number[], round: number[]) =>
    p.on(a, b, (q) => {
      for (const x of xs) {
        q.box('#5fae93', x - 0.85, x + 0.85, 25.4, 27.6, -2.4, -0.7);
        q.box('#79c0a6', x - 1, x + 1, 27.6, 27.72, -2.6, -0.55);
        q.pane({ x, w: 1.4, lo: 25.8, hi: 27.4 }, -0.67, '#e5e3da', 2, 1, 0.09, '#53666c');
      }
      for (const x of round) {
        q.arc('#5fae93', x, 26.4, 0, 1.45, -2.7, -0.7, 0, Math.PI, 10);
        q.box('#5fae93', x - 1.45, x + 1.45, 25.3, 26.4, -2.4, -0.7);
        q.pane({ x, w: 1.9, lo: 25.7, hi: 27.4, arch: true }, -0.67, '#e5e3da', 3, 0, 0.09, '#53666c');
        q.arc('#79c0a6', x, 26.4, 1.3, 1.55, -2.7, -0.55, 0, Math.PI, 10);
      }
    });
  const K = Math.hypot(sw.arc[0][0] - nw.arc[7][0], sw.arc[0][1] - nw.arc[7][1]);
  dormers(E0, nw.arc[0], spread(1.4, 26.5, 7), []);
  dormers(nw.arc[7], sw.arc[0], [3.2, 7.4, K - 7.4, K - 3.2], [K / 2 - 5.2, K / 2, K / 2 + 5.2]);
  dormers(sw.arc[7], R1, spread(1.6, 27.6, 7), []);
  const ry = Math.atan2(R0[1] - R1[1], R1[0] - R0[0]);
  for (const [x, z, a] of [[13.5, 363.8, 1], [11.1, 370.9, 1], [8.7, 377.9, 1], [6.4, 385.3, 1], [25.4, 359.4, 0], [32.2, 361.7, 0], [39.3, 363.9, 0], [12.9, 396.5, 0], [20, 398.6, 0], [27.1, 401, 0]]) hatch(p, x, onRoof(BRISTOL, x, z), z, a ? 1.3 : 1.2, a ? 1.2 : 1.5, ry);
  const box = (x: number, z: number, y: number, h: number, w: number, d: number, m: Mat) => {
    const q = new Part();
    q.box(m, -w / 2, w / 2, 0, h, -d / 2, d / 2, true);
    p.add(q, x, y, z, ry);
  };
  box(22.9, 370.5, 31.6, 1.4, 5, 6, '#c9c8b4');
  box(33, 370.3, 32, 1, 11.4, 0.8, '#c2c4ae');
  box(31, 372.6, 31.4, 0.7, 1.9, 1.9, '#7a4a38');
  box(35.6, 374.8, 31, 0.9, 7.4, 2.4, '#bfc0aa');
  box(17, 377.2, 31.4, 1.4, 2, 7.4, 'seam#c3c6ae');
  box(20.6, 376.8, 31, 1.2, 1, 5, '#aeb39c');
  box(24, 389.6, 30.8, 1.6, 3.8, 3, '#cfd0c2');
  box(29.4, 391, 31.2, 0.9, 7.6, 0.8, '#d8d8cc');
  box(33.8, 392.6, 31.2, 1.8, 1.8, 2.2, '#bcbfac');
  for (const [x, z] of [[15.2, 369.8], [18.2, 389.8], [30.8, 389.4]]) p.chimney(x, z, 30.5, onRoof(BRISTOL, x, z) + 1.4, 0.8, 0.8, ry, '#d6d0c0');
  // courtyard and party walls
  const court: Pt2[] = [[39.01, 379.01], [25.11, 374.57], [22.42, 383.42], [36.05, 387.85]];
  for (let i = 0; i < 3; i++) p.on(court[i + 1], court[i], (q, len) => courtWall(q, len, 0.2, 30.6, 3.8, '#e4e0d2'));
  for (const [a, b] of [[R1, [36.05, 387.85]], [court[0], E0]] as Pt2[][]) p.on(a, b, (q, len) => {
    q.flat('#d5ccbc', 0, len, 0.2, 29.3, 0);
    q.tri('#d5ccbc', [0, 29.3, 0], [len, 29.3, 0], [len * (a === R1 ? 0.32 : 0.68), 33, 0]);
  });
  return p;
}

// ------------------------------------------------------------------ Albertina

const PALACE: Look = { wall: '#efe5d8', trim: '#f7f1e6', frame: '#7a4438', glass: '#56636c' };
const PALE: Look = { ...PALACE, frame: '#e9e2d4' };
const ASHLAR = '#c6c9cc';
const STONE = '#d2d5d8';
const DECK = 8;

const PATINA = 'seam#567a6b';
const CLAY = 'tile#b5684c';
const LEADEN = 'seam#5c6462';
const ALBERTINA: Array<[Mat, V3[][]]> = [
  [PATINA, [
    [[-197.1, 91.5, 29.9], [-155.9, 146.7, 29.9], [-154.2, 145.4, 29.9], [-156.9, 141.8, 29.9], [-151.7, 138.1, 29.9], [-149, 141.7, 29.9], [-146.4, 139.9, 29.9], [-176.1, 100.3, 29.9], [-187.5, 103.3, 29.9], [-196.5, 91.1, 29.9]],
    [[-204.4, 89.8, 25.5], [-159.7, 149.4, 25.5], [-155.9, 146.7, 29.9], [-197.1, 91.5, 29.9]],
    [[-163.3, 109.8, 24.2], [-171.6, 99.1, 24.2], [-176.1, 100.3, 29.9], [-149.1, 136.3, 29.9]],
    [[-156.1, 154.5, 25.2], [-143.4, 169.3, 25.2], [-139, 166.6, 29.9], [-155.6, 146.5, 29.9], [-159.7, 149.4, 25.5]],
    [[-146.4, 139.9, 29.9], [-142.7, 137.3, 24.2], [-163.3, 109.8, 24.2], [-149.1, 136.3, 29.9]],
    [[-152.8, 149.9, 29.9], [-136.3, 169.8, 29.9], [-135.3, 164.3, 26.6], [-146.3, 151, 26.6]],
    [[-152.8, 149.9, 29.9], [-143.8, 144.3, 29.9], [-146.9, 140.3, 29.9], [-155.6, 146.5, 29.9]],
    [[-139.4, 141.6, 29.9], [-134, 138.2, 29.9], [-135.8, 133.2, 25.4], [-142.7, 137.3, 25]],
    [[-143.8, 144.3, 29.9], [-139.4, 141.6, 29.9], [-142.7, 137.3, 25], [-146.9, 140.3, 29.9]],
    [[-141.5, 147.4, 26.6], [-143.8, 144.3, 29.9], [-149.1, 147.6, 29.9], [-146.3, 151, 26.6]],
    [[-204.4, 89.7, 25.4], [-197.1, 91.5, 29.9], [-196.5, 91.1, 29.9], [-199.6, 86.8, 25.4]],
    [[-137.3, 144.4, 26.6], [-132.8, 141.2, 26.6], [-134, 138.2, 29.9], [-139.4, 141.6, 29.9]],
    [[-141.5, 147.4, 26.6], [-137.3, 144.4, 26.6], [-139.4, 141.6, 29.9], [-143.8, 144.3, 29.9]],
    [[-149.1, 147.6, 29.9], [-152.8, 149.9, 29.9], [-146.3, 151, 26.6]],
    [[-129.9, 135.7, 29.9], [-134, 138.2, 29.9], [-132.8, 141.2, 26.6]],
  ]],
  [LEADEN, [
    [[-129.1, 170.9, 30.5], [-123.3, 168, 30.6], [-120.8, 160.3, 29.9], [-136.3, 169.8, 29.9]],
    [[-136.3, 169.8, 29.9], [-120.8, 160.3, 29.9], [-126.3, 158.8, 26.6], [-135.3, 164.3, 26.6]],
    [[-123.3, 168, 30.6], [-129.1, 170.9, 30.5], [-130.9, 176.4, 29.9], [-116.7, 171.4, 29.9]],
    [[-120.8, 160.3, 29.9], [-123.3, 168, 30.6], [-116.7, 171.4, 29.9]],
    [[-129.1, 170.9, 30.5], [-136.3, 169.8, 29.9], [-130.9, 176.4, 29.9]],
    [[-151.6, 143.6, 31.7], [-154.3, 140, 31.7], [-156.9, 141.8, 30.2], [-154.2, 145.4, 30.2]],
    [[-149, 141.7, 30.2], [-151.7, 138.1, 30.2], [-154.3, 140, 31.7], [-151.6, 143.6, 31.7]],
  ]],
  [CLAY, [
    [[-129.9, 135.7, 29.9], [-116.7, 171.4, 29.9], [-110.1, 173.4, 25.2], [-117.6, 153.6, 25.2], [-127.4, 128, 25.2]],
    [[-120.8, 160.3, 29.9], [-129.9, 135.7, 29.9], [-132.8, 141.2, 26.6], [-126.3, 158.8, 26.6]],
    [[-132.5, 181.8, 25.4], [-110.3, 173.8, 25.4], [-116.7, 171.4, 29.9], [-130.9, 176.4, 29.9]],
    [[-143.3, 169.5, 25.2], [-133.3, 181.8, 25.2], [-132.5, 181.8, 25.4], [-130.9, 176.4, 29.9], [-136.3, 169.8, 29.9], [-139, 166.6, 29.9]],
    [[-134, 138.2, 29.9], [-129.9, 135.7, 29.9], [-127.6, 128, 25.4], [-135.8, 133.2, 25.4]],
  ]],
];

interface Wing {
  x0?: number;
  look: Look;
  hoods: Hood[];
  /** pilasters through the two main storeys */
  order?: boolean;
  /** attic balustrade; otherwise a plain gutter wall */
  crown: boolean;
  /** the storey over the terrace has lower windows with gratings below */
  grates?: boolean;
}

function palaceFront(p: Part, len: number, xs: number[], o: Wing) {
  const s = o.look;
  storey(p, s, 0, len, { xs, y: [DECK, 12.6], w: 1.35, lo: 9.4, hi: 11.7 });
  p.courses(s.wall, 0, len, DECK + 0.7, 12.35, 0, 0.09, 0.52, xs.map((x) => ({ x, w: 1.85, lo: 9.2, hi: 12 })));
  p.box(STONE, 0, len, DECK, DECK + 0.65, 0, 0.16);
  if (o.grates) for (const x of xs) p.box('#3b3f42', x - 0.6, x + 0.6, DECK + 0.15, DECK + 0.6, 0.16, 0.18);
  storey(p, s, 0, len, { xs, y: [12.6, 18.4], w: 1.45, lo: 13.9, hi: 16.7, hoods: o.hoods });
  storey(p, s, 0, len, { xs, y: [18.4, 23.3], w: 1.35, lo: 19.5, hi: 21.8 });
  for (const x of xs) {
    p.box(s.trim, x - 0.95, x + 0.95, 13, 13.6, 0, 0.09);
    p.box(s.trim, x - 1, x + 1, 22.05, 22.2, 0, 0.26);
    p.dentils(s.trim, x - 0.6, x + 0.6, 19, 19.3, 0, 0.12, 0.3, 0.16);
  }
  band(p, 0, len, 12.6, s.trim, 0.32);
  band(p, 0, len, 18.4, s.trim, 0.2);
  if (o.order) {
    const step = xs[1] - xs[0];
    for (let i = 0; i <= xs.length; i++) {
      const x = Math.min(len - 0.42, Math.max(0.42, xs[0] - step / 2 + i * step));
      p.pilaster(s.trim, x, 0.62, 12.75, 23.1, 0, 0.16, 0.8);
      for (const k of [-1, 1]) p.arc(s.trim, x + k * 0.36, 22.75, 0.07, 0.17, 0.1, 0.3, 0, Math.PI * 2, 12);
      p.box('#e4d8c6', x - 0.14, x + 0.14, 14, 21.6, 0.16, 0.18);
    }
  }
  p.run([[0, 0], [len, 0]], [[0, 23.2], [0.14, 23.25], [0.16, 23.75], [0.28, 23.8], [0.28, 24.15], [0.95, 24.2], [1, 24.6], [1.08, 24.85], [-0.4, 24.95]], s.trim);
  p.dentils(s.trim, 0, len, 23.5, 23.72, 0.1, 0.26, 0.26, 0.15);
  p.dentils(s.trim, 0, len, 23.8, 24.18, 0.2, 0.86, 0.9, 0.34);
  if (o.crown) parapet(p, s.trim, 0, len, 24.95, 1.35, 0.1, [0.5, ...xs.slice(1).map((x, i) => (x + xs[i]) / 2).filter((_, i) => i % 2), len - 0.5], 1);
  else p.box(s.trim, 0, len, 24.9, 25.5, -0.4, 0.05, true);
}

/** middle of the terrace front: five axes between Ionic pilasters */
function risalit(p: Part, len: number) {
  const s = PALACE;
  const step = (len - 1.4) / 5;
  const edges = Array.from({ length: 6 }, (_, i) => 0.7 + i * step);
  const xs = spread(0.7, len - 0.7, 5);
  cheeks(p, s.wall, 0, len, DECK, 26, -0.6, 0);
  p.flat(s.wall, 0, len, DECK, 14.2, 0);
  const main = storey(p, s, 0, len, { xs, y: [14.2, 19.5], w: 1.75, lo: 14.6, hi: 17.9, arch: true });
  for (const w of main) {
    p.arc(s.trim, w.x, 17.03, 1.15, 1.4, 0, 0.22, 0, Math.PI, 16);
    p.box(s.trim, w.x - 0.18, w.x + 0.18, 17.9, 18.5, 0, 0.3);
    p.box(s.trim, w.x - 1.2, w.x + 1.2, 18.75, 18.95, 0, 0.2);
    p.balustrade(s.trim, w.x - 1.15, w.x + 1.15, 13.95, 0.95, 0.2, 0.3, 0.22);
  }
  storey(p, s, 0, len, { xs, y: [19.5, 23.3], w: 1.75, lo: 19.9, hi: 21.2 });
  for (const x of edges) {
    p.pilaster(s.trim, x, 0.8, 14.3, 22.6, 0, 0.22, 0.5);
    scrollCapital(p, s.trim, x, 22.18, 0.22);
  }
  p.text('#2b2a28', 'ALBERTINA', len / 2, 22.62, 0.56, 0.1, 0.06);
  p.run([[0, 0], [len, 0]], [[0, 23.2], [0.14, 23.25], [0.16, 23.75], [0.28, 23.8], [0.28, 24.15], [1, 24.2], [1.05, 24.6], [1.15, 24.85], [-0.4, 24.95]], s.trim);
  p.dentils(s.trim, 0, len, 23.8, 24.18, 0.2, 0.9, 0.9, 0.34);
  parapet(p, s.trim, 0, len, 24.95, 1.4, 0.1, [edges[0], edges[1], len / 2, edges[4], edges[5]], 1.5);
  p.box(s.trim, edges[2] - 0.1, edges[3] + 0.1, 24.95, 26.5, -0.5, 0.5, true);
}

/** enclosed arcade in front of the middle, glazed doors under banded arches */
function portico(p: Part, len: number, n: number) {
  const s = PALACE;
  const xs = spread(0.5, len - 0.5, n);
  const w = n > 1 ? 2.35 : 1.8;
  const arches = xs.map((x): Win => ({ x, w, lo: DECK + 0.05, hi: 12.5, arch: true }));
  p.wall(s.wall, 0, len, DECK, 13.5, arches, 0, 0.45);
  p.courses(s.wall, 0, len, DECK + 0.9, 12.3, 0, 0.12, 0.56, arches.map((a) => ({ ...a, w: a.w + 0.35 })));
  p.box(STONE, 0, len, DECK, DECK + 0.12, 0, 0.18);
  for (const a of arches) {
    p.pane({ ...a, lo: DECK + 1 }, -0.4, '#f3f1ea', 4, 0, 0.09, '#8fa79a');
    p.box('#f3f1ea', a.x - w / 2, a.x + w / 2, DECK + 0.05, DECK + 1, -0.42, -0.36);
    p.box(s.trim, a.x - 0.24, a.x + 0.24, 12.35, 13.1, 0, 0.34);
  }
  p.run([[0, 0], [len, 0]], [[0, 13], [0.16, 13.05], [0.2, 13.4], [0.55, 13.5], [0.6, 13.85], [0, 13.95]], s.trim);
  parapet(p, s.trim, 0, len, 13.95, 1, 0.02, [0.45, ...spread(0.5, len - 0.5, n).slice(1).map((x) => x - (len - 1) / n / 2), len - 0.45], 0.9);
}

/** ashlar with piers, cornice; the balustrade follows the whole edge separately */
function ashlar(p: Part, len: number, piers: number[], openings: Win[] = []) {
  p.wall(ASHLAR, 0, len, 0.2, 7.3, openings, 0, 0.5);
  p.courses(ASHLAR, 0, len, 1.3, 7, 0, 0.05, 0.62, [...openings.map((o) => ({ ...o, w: o.w + 0.3 }))], 1.3);
  p.box(STONE, 0, len, 0.2, 1.2, 0, 0.18);
  for (const x of piers) p.pilaster(STONE, x, 1, 1.2, 7.1, 0, 0.26, 0.5);
}

/** Mur and March measure 247 and 246 pixels from foot to crown in openings
 * 193 and 202 pixels wide. Their pedestals rise 78 and 90 pixels from the sill. */
function niches(p: Part, len: number, names: string[]) {
  const xs = spread(1.2, len - 1.2, 3);
  const radius = 0.95, spring = 4.94, sill = 1.82;
  const holes = xs.map((x): Win => ({ x, w: 2 * radius, lo: sill, hi: spring + radius, arch: true }));
  // Stop the reveals at the front of the half dome. Match the arch vertices in Part.wall.
  const n = Math.max(8, sides(radius) >> 1);
  const profile: Pt2[] = [[radius, sill], [radius, spring]];
  for (let i = 1; i < n / 2; i++) {
    const a = Math.PI * i / n;
    profile.push([radius * Math.cos(a), spring + radius * Math.sin(a)]);
  }
  profile.push([0, spring + radius]);
  p.wall(ASHLAR, 0, len, 0.2, 7.3, holes, 0, 0.05);
  p.box(STONE, 0, len, 0.2, 1.3, 0, 0.18);
  holes.forEach((o, i) => {
    const x = o.x;
    p.wall('#f4f3ef', x - 1.45, x + 1.45, 1.4, 6.6, [o], 0.05, 0.05);
    p.lathe('#d3cfc6', profile, x, -0.05, 24, Math.PI * 1.5, Math.PI / 2);
    p.arc(STONE, x, spring, radius, radius + 0.1, 0.05, 0.12, 0, Math.PI, 24);
    p.arc(STONE, x, spring, radius + 0.1, radius + 0.22, 0.05, 0.17, 0, Math.PI, 24);
    p.arc(STONE, x, spring, radius + 0.22, radius + 0.25, 0.05, 0.21, 0, Math.PI, 24);
    p.lathe(STONE, [[radius, spring - 0.34], [0.92, spring - 0.29], [0.92, spring - 0.18], [0.87, spring - 0.1], [0.87, spring], [radius, spring]], x, -0.05, 24, Math.PI * 1.5, Math.PI / 2);
    for (const s of [-1, 1]) {
      const ledge = (r: number, a: number, b: number, z: number) => {
        const l = x + s * r, h = x + s * 1.45;
        p.box(STONE, Math.min(l, h), Math.max(l, h), a, b, 0.05, z);
      };
      ledge(0.93, spring - 0.34, spring - 0.28, 0.14);
      ledge(0.95, spring - 0.28, spring - 0.1, 0.1);
      ledge(0.87, spring - 0.1, spring, 0.2);
    }
    const course = (half: number, a: number, b: number, z: number) => p.box(STONE, x - half, x + half, a, b, -0.72, z);
    course(0.99, sill - 0.14, sill, 0.24);
    course(0.49, sill, 1.93, 0.16);
    course(0.45, 1.93, 1.97, 0.13);
    course(0.41, 1.97, 2.36, 0.1);
    for (const [a, b, c, d] of capitals(names[i], x, 2.115, 0.1)) p.quad('#827865', [...a, 0.105], [...b, 0.105], [...c, 0.105], [...d, 0.105]);
    course(0.45, 2.36, 2.41, 0.13);
    course(0.52, 2.41, 2.49, 0.24);
    course(0.62, 2.49, 2.62, 0.36);
  });
  const w = (len - 2.4) / 3;
  for (let i = 0; i <= 3; i++) p.pilaster(STONE, 1.2 + i * w, 1.02, 1.3, 7.1, 0, 0.28, 0.5);
}

/** museum entrance under the wing: three deep openings, the escalator in the first */
function portals(p: Part, len: number) {
  const xs = [3.2, 8.2, 13].map((x) => (x * len) / 16.3);
  const doors = xs.map((x): Win => ({ x, w: 3, lo: 0.25, hi: 5.9 }));
  p.wall(ASHLAR, 0, len, 0.2, 7.3, doors, 0, 5);
  p.courses(ASHLAR, 0, len, 1.4, 7, 0, 0.05, 0.62, doors, 1.3);
  doors.forEach((d, i) => {
    const [l, r] = [d.x - 1.5, d.x + 1.5];
    p.flat('#23252a', l, r, 0.25, 5.9, -5);
    p.quad('#8f8d86', [l, 0.24, 0], [r, 0.24, 0], [r, 0.24, -5], [l, 0.24, -5]);
    p.quad('glow#d8c9a0', [l, 5.88, -5], [r, 5.88, -5], [r, 5.88, -0.4], [l, 5.88, -0.4]);
    if (i) p.pane({ x: d.x, w: 3, lo: 0.25, hi: 3.7 }, -2.2, '#1d1f22', 4, 0, 0.1, '#6d6452');
    else {
      p.quad('#6f7377', [d.x - 0.55, 0.3, 0.1], [d.x + 0.55, 0.3, 0.1], [d.x + 0.55, 3.6, -5], [d.x - 0.55, 3.6, -5]);
      for (let k = 0; k < 16; k++) p.box('#a7aaac', d.x - 0.5, d.x + 0.5, 0.3 + k * 0.206, 0.5 + k * 0.206, -0.3 - k * 0.31, -k * 0.31 + 0.02);
      for (const k of [-1, 1]) {
        const x = d.x + k * 0.66;
        p.limb('#17181a', [x, 1.25, 0.5], [x, 4.6, -4.9], 0.09, 0.09, 5);
        p.box('#2b2e31', x - 0.06, x + 0.06, 0.25, 1.25, 0.1, 0.55, true);
        for (const e of [0.07, -0.07]) p.quad('glass#4b5559', [x + e, 0.3, 0.3], [x + e, 3.6, -4.9], [x + e, 4.55, -4.9], [x + e, 1.2, 0.3]);
      }
    }
    // exhibition banner in the head of the opening
    p.box(['#3f5b76', '#5d8a52', '#4a3f57'][i], d.x - 1.35, d.x + 1.35, 3.95, 5.8, 0.02, 0.1);
    p.box('#e9e4d6', d.x - 1.1, d.x + 0.5, 4.2, 4.3, 0.1, 0.12);
    p.box('#e9e4d6', d.x - 1.1, d.x + 0.9, 4.42, 4.58, 0.1, 0.12);
    p.box(['#a9b7bd', '#c9d08a', '#c07b43'][i], d.x - 0.7, d.x + 0.9, 4.75, 5.6, 0.1, 0.12);
  });
  for (const x of [0.75, (xs[0] + xs[1]) / 2, (xs[1] + xs[2]) / 2, len - 0.75]) {
    p.pilaster(STONE, x, 1, 1.5, 7.1, 0, 0.24, 0.5);
    p.box('#e8dfcb', x - 0.75, x + 0.75, 0.2, 1.5, 0, 0.4);
  }
  p.text('#2b2a28', 'ALBERTINA', len / 2, 6.25, 0.6, 0.3, 0.05);
}

/** Hanuschgasse between the Palmenhaus rear wall and the Augustinerbastei.
 * In the frame of the Palmenhaus, x downhill from the NW corner of the
 * bastion. The 2015 DOM and 2026 DGM both give 6.5, 4.5, 2.9 and 1.3 m
 * at 20, 45, 65 and 85 m. Keep the rooms below the ramp off the terrain.
 * Plan and kerbs from the Vienna 2025 orthophoto and Wien 01 Hanuschgasse a. */
function hanuschgasse(p: Part) {
  const road = 'rub#918d84', kerb = '#bcb5a6';
  const edge = 5.08, rear = 15.1;
  const height = (x: number) => Math.min(DECK, 8.08 - x * 0.08);
  // Crown of the carriageway, granite channels, two raised footways.
  const section: Pt2[] = [[edge - 0.25, 0.1], [5.94, 0.1], [6.1, 0.09], [6.13, 0], [6.4, 0], [9.96, 0.07], [13.54, 0], [13.8, 0], [13.83, 0.09], [14, 0.1], [rear, 0.1]];
  const paving = ['slab#b4ad9e', kerb, kerb, '#827c72', road, road, '#827c72', kerb, kerb, 'slab#b7afa0'];
  const sectionAt = (x: number): V3[] => section.map(([z, h]) =>
    [x, height(x) + h * Math.max(0, Math.min(1, (x - 1) / 4, (91 - x) / 4)), z]);
  const stations = [1, 5, 87, 91, 93];
  for (let i = 1; i < stations.length; i++) {
    const a = sectionAt(stations[i - 1]), b = sectionAt(stations[i]);
    for (let j = 0; j + 1 < a.length; j++) {
      p.up(paving[j], a[j], a[j + 1], b[j]);
      p.up(paving[j], b[j], a[j + 1], b[j + 1]);
    }
    // Close the footway at the end of the rear facade.
    const j = section.length - 1;
    p.quad(ASHLAR, [a[j][0], -2, rear], [b[j][0], -2, rear], b[j], a[j]);
  }
  // The brackets are fixed to the Palmenhaus back, under its cornice.
  // At the top the ramp almost reaches the cornice itself.
  for (const x of [33.1, 44.95, 56.85, 69.85]) {
    const h = Math.min(8.3, height(x) + 4.35);
    p.limb('#343738', [x, h, rear], [x, h, rear - 0.9], 0.04, 0.038, 6);
    p.limb('#343738', [x, h - 0.48, rear], [x, h, rear - 0.62], 0.035, 0.035, 6);
    p.lathe('glow#efe6c8', [[0.05, h - 0.32], [0.19, h - 0.12]], x, rear - 0.9, 8);
    p.lathe('#343738', [[0.24, h - 0.12], [0.07, h + 0.02]], x, rear - 0.9, 8);
  }
  // OSM way 256823928, 50 concrete steps with two landings and handrails.
  const flight = 4.97, rest = 1.08, rise = (DECK - 0.9) / 50;
  let x = 73.65, y = DECK;
  for (const count of [17, 16, 17]) {
    const end = x + flight, low = y - rise * count;
    for (let i = 0; i < count; i++) {
      const a = x + flight * i / count, b = x + flight * (i + 1) / count;
      const h = y - rise * (i + 1);
      p.box('#c0b9ac', a, b, h - 0.24, h, 1.68, edge, true);
    }
    const rail = (a: number, b: number, h: number, k: number) => {
      for (const z of [2.43, 4.61]) {
        p.limb('#393d39', [a, h + 0.91, z], [b, k + 0.91, z], 0.033, 0.033, 7);
        const n = Math.ceil((b - a) / 1.5);
        for (let i = 0; i <= n; i++) {
          const u = a + (b - a) * i / n, v = h + (k - h) * i / n;
          p.limb('#393d39', [u, v - 0.18, z], [u, v + 0.91, z], 0.025, 0.025, 6);
        }
      }
    };
    rail(x, end, y, low);
    // Retaining cheek towards the road. Its cap follows the fall of the stairs.
    const cheek = new Part();
    cheek.box(ASHLAR, 0, flight, -1, y + 0.82, edge - 0.27, edge, true);
    cheek.box(STONE, 0, flight, y + 0.82, y + 0.95, edge - 0.31, edge + 0.04, true);
    for (let i = 0; i < cheek.pos.length; i += 3) if (cheek.pos[i + 1] > 0) cheek.pos[i + 1] += (low - y) * cheek.pos[i] / flight;
    p.add(cheek, x, 0, 0);
    x = end;
    y = low;
    if (x < 89) {
      p.box('slab#c0b9ac', x, x + rest, y - 0.24, y, 1.68, edge, true);
      p.box(ASHLAR, x, x + rest, -1, y + 0.82, edge - 0.27, edge, true);
      p.box(STONE, x, x + rest, y + 0.82, y + 0.95, edge - 0.31, edge + 0.04, true);
      rail(x, x + rest, y, y);
      x += rest;
    }
  }
}

function albertina(): { palace: Part; bastion: Part; deck: Part; stairs: Part; wing: Part } {
  const [palace, bastion, deck, stairs, wing] = Array.from({ length: 5 }, () => new Part());
  const NW: Pt2 = [-204.47, 89.7];
  const NE: Pt2 = [-127.52, 127.99];
  const SE: Pt2 = [-110.09, 173.34];
  const SW: Pt2 = [-132.9, 181.95];

  // Augustinerstraße: smooth banded foot with round windows, thirteen axes over it
  palace.on(SE, NE, (p, len) => {
    const xs = spread(0.8, len - 0.8, 13);
    p.wall('#e6e0d3', 0, len, 0.2, 8, [], 0);
    p.box('#d6cfc0', 0, len, 0.2, 1.1, 0, 0.1);
    const door = 23.2;
    const cafe = [33.6, 37.2, 40.8];
    p.courses('#e6e0d3', 0, len, 1.1, 5.9, 0, 0.05, 0.56, [{ x: door, w: 3, lo: 0, hi: 4.8 }, ...cafe.map((x) => ({ x, w: 1.8, lo: 0, hi: 3.6 }))], 0, 0.05);
    for (const x of xs) {
      p.arc('#efe9dc', x, 6.75, 0.55, 0.78, 0, 0.12, 0, Math.PI * 2, 14);
      p.arc('warm#39424a', x, 6.75, 0, 0.55, 0, 0.03, 0, Math.PI * 2, 14);
    }
    p.run([[0, 0], [len, 0]], [[0, 7.5], [0.3, 7.55], [0.46, 7.75], [0.46, 7.95], [0.3, 8.15], [0, 8.2]], '#d9d1c1');
    // box portal of the Filmmuseum, café doors
    p.box('#2f353a', door - 1.35, door + 1.35, 3.1, 4.7, 0, 0.5);
    for (const k of [-1, 1]) p.box('#2f353a', door + k * 1.28 - 0.08, door + k * 1.28 + 0.08, 0.2, 3.1, 0, 0.5);
    p.pane({ x: door, w: 2.4, lo: 0.25, hi: 3.1 }, 0.06, '#1b1e21', 2, 0, 0.1, '#a48f5a');
    for (const x of cafe) {
      p.pane({ x, w: 1.4, lo: 0.25, hi: 3.3 }, 0.06, '#23282c', 2, 0, 0.1, '#5d564a');
      p.box('#23282c', x - 0.8, x + 0.8, 3.3, 3.45, 0, 0.16);
    }
    palaceFront(p, len, xs, { look: PALACE, hoods: [2, 1], crown: true });
    balcony(p, PALACE.trim, xs[6] - 1.6, xs[6] + 1.6, 12.9, 1, 0, 3, '#33383c');
    p.text('#8f8674', 'ALBERTINA', len / 2, 22.6, 0.5, 0.06, 0.05);
    quoins(p, 0, PALACE.trim, 8.8, 12.3);
  });
  palace.on([-127.52, 127.99], [-136.44, 133.36], (p, len) => {
    p.flat('#e6e0d3', 0, len, 0.2, 25.4, 0);
    p.box(PALACE.trim, 0, len, 24.9, 26.3, -0.3, 0.1, true);
  });
  palace.on(SW, SE, (p, len) => {
    p.flat('#e6e0d3', 0, len, 0.2, 8, 0);
    palaceFront(p, len, spread(1, len - 1, 7), { look: PALE, hoods: [2, 1], order: true, crown: true });
    p.text('#c9bfae', 'ALBERTINA', len / 2, 22.35, 0.6, 0.1, 0.06);
  });
  // terrace side
  const A: Pt2 = [-176.9, 126.42];
  const B: Pt2 = [-161.2, 147.5];
  const K: Pt2 = [-155.73, 155.03];
  const west = (a: Pt2, b: Pt2, n: number, pad: Pt2, o: Partial<Wing> = {}) => palace.on(a, b, (p, len) => palaceFront(p, len, spread(pad[0], len - pad[1], n), { look: PALACE, hoods: [2, 0], crown: false, grates: true, ...o }));
  west(NW, A, 12, [0.8, 0.2]);
  west(B, K, 2, [0.6, 0]);
  west(K, SW, 9, [0, 1.2], { crown: true });
  palace.on(NW, A, (p) => vase(p, PALACE.trim, 1, 25.5, -0.2, 1.4));
  const out = (a: Pt2, b: Pt2, d: number): [Pt2, Pt2] => offset([a, b], d, false) as [Pt2, Pt2];
  palace.on(...out(A, B, 0.6), risalit);
  const [P0, P1, P2, P3]: Pt2[] = [[-176.9, 127.0], [-181.11, 130.55], [-166.49, 149.49], [-161.9, 146.5]];
  palace.on(P1, P2, (p, len) => portico(p, len, 5));
  palace.on(P0, P1, (p, len) => portico(p, len, 1));
  palace.on(P2, P3, (p, len) => portico(p, len, 1));
  palace.volume([P0, P1, P2, P3], 13.9, 14, '#d5cfc0', null);
  // side to the old wing and its yard
  const rear: Pt2[] = [[-136.44, 133.36], [-142.8, 137.34], [-156.08, 119.49], [-171.77, 99.71], [-187.71, 103.88], [-200.29, 86.8], NW];
  for (let i = 0; i + 1 < rear.length; i++) palace.on(rear[i], rear[i + 1], (p, len) => (i > 0 && i < 4 ? courtWall(p, len, 0.2, 24.3, 4.8, '#e9e0d0') : p.flat('#e2d9c9', 0, len, 0.2, 25.4, 0)));

  for (const [m, list] of ALBERTINA) palace.faces(list, () => m, 24.2, '#d9d4c8');
  const slopes = ALBERTINA.flatMap(([, l]) => l);
  // glass roof of the court: straight foot, rounded head
  const glass: Pt2[] = [[-126.2, 158.9], [-132.6, 141.6], [-134.2, 139.9], [-137, 139.9], [-139.8, 141.6], [-145.6, 146], [-147.2, 148], [-147.3, 150], [-146.2, 151.4], [-135.2, 164.4]];
  palace.volume(glass, 26, 26.7, 'sky#c3ccce', '#a5aca9');
  palace.run(glass.slice().reverse(), [[0.15, 26.4], [0.25, 26.8], [-0.2, 26.85]], '#d5d7d1', true);
  for (let i = 1; i < 9; i++) {
    const [a, b] = [between(glass[0], glass[9], i / 9), between(glass[2], glass[7], i / 9)];
    palace.limb('#9aa3a3', [a[0], 26.74, a[1]], [b[0], 26.74, b[1]], 0.06, 0.06, 3);
  }
  for (let i = 1; i < 10; i++) {
    const [a, b] = [between(glass[0], glass[1], i / 10), between(glass[9], glass[7], i / 10)];
    palace.limb('#9aa3a3', [a[0], 26.74, a[1]], [b[0], 26.74, b[1]], 0.05, 0.05, 3);
  }
  // grey-sheeted stretch of the long wing
  palace.volume([[-188.5, 103.2], [-179.6, 100.6], [-164.8, 117.6], [-175, 121.4]], 29.9, 29.98, 'seam#5a605f', null);
  const lucarne = (a: Pt2, b: Pt2, n: number, depth: number, m: Mat) =>
    palace.on(a, b, (p, len) => {
      for (const x of spread(0, len, n)) {
        p.box(m, x - 0.55, x + 0.55, 25.6, 27.5, -depth - 1.6, -depth);
        p.prism('#3c4241', [[x - 0.75, 27.45], [x + 0.75, 27.45], [x, 28.1]], -depth - 1.9, -depth + 0.15);
        p.pane({ x, w: 0.75, lo: 26.35, hi: 27.3 }, -depth + 0.03, '#e0ddd2', 2, 1, 0.07, '#3c464a');
      }
    });
  lucarne(NW, A, 7, 1.3, '#4a5a54');
  lucarne(A, B, 3, 1.9, '#4a5a54');
  lucarne(B, K, 1, 1.3, '#4a5a54');
  lucarne(K, SW, 4, 1.7, '#6d4a3c');
  lucarne(SE, NE, 5, 1.6, '#6d4a3c');
  const ry = Math.atan2(SE[1] - NE[1], NE[0] - SE[0]);
  palace.plant(-126.3, 164.6, 30.4, 6, 3.4, ry - 0.2, 3, 2, 2);
  palace.plant(-122.6, 167, 30.5, 6, 3.2, ry - 0.2, 3, 2, 2);
  palace.chimney(-131.8, 167.4, 30, 31.6, 2.4, 1.4, 0.5, '#8d9290');
  for (const [x, z] of [[-196, 90.2], [-166.4, 124.8], [-138.8, 168.4], [-130.9, 176], [-151.3, 151.4]]) {
    const y = onRoof(slopes, x, z);
    if (y > 0) palace.chimney(x, z, y - 0.8, y + 1.3, 0.9, 1.5, 0.9, '#d9d2c4');
  }

  // ---------------------------------------------------------------- terrace and bastion wall
  const N0: Pt2 = [-216.07, 98.4];
  const edge: Pt2[] = [[-146.4, 191.49], [-133.36, 206.03], [-132.38, 205.02], [-127.75, 209.96], [-126.31, 208.92], [-113.86, 209.3], [-113.15, 210.39], [-110.21, 208.35], [-108.66, 210.58], [-107.79, 209.94], [-104.05, 207.2], [-103.02, 206.49], [-104.39, 204.59], [-101.49, 202.71], [-102.41, 201.45], [-98.45, 189.06], [-96.92, 188.65], [-98.52, 184.41], [-102.73, 173.36]];
  const drivePoint = (x: number, z: number): Pt2 => [
    N0[0] + x * Math.cos(PALMENHAUS_TURN) + z * Math.sin(PALMENHAUS_TURN),
    N0[1] - x * Math.sin(PALMENHAUS_TURN) + z * Math.cos(PALMENHAUS_TURN),
  ];
  const drive = new Part();
  hanuschgasse(drive);
  stairs.add(drive, N0[0], 0, N0[1], PALMENHAUS_TURN);
  // Leave the head of the stair open. The second retaining wall runs
  // back to the garden gate alongside the first flight.
  const ramp: Pt2[] = [drivePoint(-9.45, 15.1), drivePoint(1, 15.1), drivePoint(1, 5.08),
    drivePoint(73.65, 5.08), drivePoint(73.65, 1.68), drivePoint(95, 1.68), edge[0]];
  deck.volume([...ramp, ...edge.slice(1), [-109.21, 175.81], SE, SW, K, B, A, NW, drivePoint(-9.45, -14.45)], DECK - 0.1, DECK, 'slab#c6beae', null);
  const wall = (p: Part, pts: Pt2[], draw: (q: Part, len: number, i: number) => void) => {
    for (let i = 0; i + 1 < pts.length; i++) p.on(pts[i], pts[i + 1], (q, len) => draw(q, len, i));
  };
  const top: Pt2[] = [[0, 7.05], [0.2, 7.1], [0.25, 7.35], [0.5, 7.5], [0.55, 7.8], [0.1, 7.9], [0.1, DECK + 0.1], [-0.4, DECK + 0.1]];
  const crown = (p: Part, len: number) => {
    const n = Math.max(1, Math.round(len / 3.6));
    if (len < 2) p.box(STONE, 0, len, DECK, DECK + 1.15, -0.4, 0.1, true);
    else parapet(p, STONE, 0, len, DECK + 0.08, 1, -0.15, Array.from({ length: n + 1 }, (_, i) => Math.min(len - 0.4, Math.max(0.4, (i * len) / n))), 0.8);
  };
  const promenade = ramp.slice(2, 4), stairWall = ramp.slice(4);
  wall(deck, promenade, (q, len) => {
    ashlar(q, len, spread(0, len, Math.max(1, Math.round(len / 7))));
    crown(q, len);
    for (const i of [2, 5, 8, 12, 15, 20]) lantern(q, Math.min(len - 0.4, len * i / 20), DECK + 1.2, -0.15, 1.9);
    // Keep the turning space at the top of the flight clear.
    q.box('#2f4025', 0.75, len - 4.4, DECK, DECK + 1.0, -1.42, -0.88, true);
    for (let x = 1; x < len - 4.6; x += 0.62) shrub(q, '#54703f', [x, DECK + 0.62, -1.15], [0.52, 0.66, 0.48]);
  });
  wall(deck, stairWall, (q, len) => {
    ashlar(q, len, spread(0, len, Math.max(1, Math.round(len / 7))));
    crown(q, len);
    lantern(q, 0.4, DECK + 1.2, -0.15, 1.9);
  });
  deck.run(promenade, top, STONE);
  deck.run(stairWall, top, STONE);
  deck.on(drivePoint(-9.45, -14.45), ramp[0], (q, len) => q.box(ASHLAR, 0, len, -3, DECK, -0.3, 0));
  deck.on(ramp[3], ramp[4], (q, len) => q.flat(STONE, 0, len, DECK - 0.3, DECK, 0));
  wall(bastion, edge, (q, len, i) => {
    if (i === 4 || i === 14) niches(q, len, i === 4 ? ['MUR', 'SALZACH', 'MARCH'] : ['RAAB', 'ENNS', 'TRAUN']);
    else if (i !== 16 && i !== 17) ashlar(q, len, i === 0 ? [1, len * 0.27, len * 0.5, len * 0.73, len - 1] : []);
    crown(q, len);
  });
  bastion.on(edge[16], edge[18], portals);
  bastion.run(edge, top, STONE);
  for (const i of [0, 1, 4, 5, 13, 16, 18]) lantern(bastion, edge[i][0] * 0.985 - 1.75, DECK + 1.1, edge[i][1] - 0.35);

  // ---------------------------------------------------------------- stairs from Augustinerstraße, two flights
  stairs.on([-102.73, 173.36], [-110.91, 151.46], (p, len) => {
    const [flight, rest] = [(len - 3) / 2, 3];
    const w = 7.4;
    // OSM 29065324 has 65 risers. Augustinerstraße here is 43 cm
    // below the shared palace datum. End on the paving, keeping the
    // lower noses rigid instead of draping the last one over the slope.
    const foot = -0.23;
    const at = (x: number) => x <= flight ? DECK - (x / flight) * (DECK - 4.1)
      : x <= flight + rest ? 4.1 : 4.1 - ((x - flight - rest) / flight) * (4.1 - foot);
    for (const [start, count] of [[0, 32], [flight + rest, 33]])
      for (let i = 0; i < count; i++) {
        const x = start + (i * flight) / count, end = start + ((i + 1) * flight) / count;
        const y = at(x), next = at(end);
        p.box(i % 2 ? '#cdc5b4' : '#d6cebd', x, end, next - 0.02, next, -w, -0.3);
        p.quad('#b3aa98', [x, next, -0.3], [x, next, -w], [x, y, -w], [x, y, -0.3]);
      }
    p.box('#d0c8b7', flight, flight + rest, 4, 4.1, -w, -0.3);
    const door: Win = { x: 5.2, w: 1.7, lo: 0.25, hi: 3 };
    for (const [a, b] of [[0, 4.35], [6.05, flight], [flight, flight + rest], [flight + rest, len]]) p.quad('#efeae0', [a, foot - 0.3, 0], [b, foot - 0.3, 0], [b, at(b), 0], [a, at(a), 0]);
    p.quad('#efeae0', [4.35, 3, 0], [6.05, 3, 0], [6.05, at(6.05), 0], [4.35, at(4.35), 0]);
    p.pane(door, -0.3, '#3a2a20', 2, 0, 0.12, '#4d4436');
    p.surround(STONE, door, 0, 0.3, 0.16, 0);
    p.box(STONE, 4.1, 6.3, 3.4, 3.95, 0, 0.26);
    p.box(STONE, 0, len, 0.2, 0.7, 0, 0.12);
    // stone balustrade beside the steps, lamps on its posts
    for (const [a, b] of [[0, flight], [flight, flight + rest], [flight + rest, len]]) {
      const n = Math.round((b - a) / 0.42);
      p.quad(STONE, [a, at(a) - 0.5, 0.06], [b, at(b) - 0.5, 0.06], [b, at(b) + 0.15, 0.06], [a, at(a) + 0.15, 0.06]);
      p.limb(STONE, [a, at(a) + 1.02, -0.1], [b, at(b) + 1.02, -0.1], 0.17, 0.17, 4);
      for (let i = 0; i < n; i++) {
        const x = a + ((i + 0.5) * (b - a)) / n;
        p.lathe(STONE, [[0.07, at(x) + 0.1], [0.12, at(x) + 0.42], [0.06, at(x) + 0.95]], x, -0.1, 4);
      }
      p.quad(STONE, [a, at(a) + 0.15, 0.06], [b, at(b) + 0.15, 0.06], [b, at(b) + 0.15, -0.3], [a, at(a) + 0.15, -0.3]);
    }
    for (const x of [0.5, flight, flight + rest, len - 0.4]) {
      p.box(STONE, x - 0.4, x + 0.4, Math.max(foot - 0.3, at(x) - 1), at(x) + 1.35, -0.45, 0.2, true);
      lantern(p, x, at(x) + 1.35, -0.12, 1.9);
    }
    // plinth of the palace side
    p.quad('#e6e0d3', [0, 0.2, -w], [len, foot - 0.3, -w], [len, 8, -w], [0, 8, -w]);
  });

  // ---------------------------------------------------------------- Soravia wing: level blade, its edge leaning in
  const upper: Pt2[] = [[-140.24, 185.68], [-126, 186.67], [-88.3, 189.3], [-92.08, 178.43], [-126.99, 180.51], [-126.47, 183.17], [-135.1, 183.69]];
  const lower: V3[] = [[-139, 15.25, 185.25], [-126, 13.9, 185.3], [-90.2, 13.4, 187.6], [-93.2, 13.4, 180], [-125.6, 13.7, 181.8], [-125.2, 13.9, 184], [-134.9, 14.9, 184.5]];
  const y = 15.4;
  upper.forEach(([x, z], i) => {
    const j = (i + 1) % upper.length;
    wing.quad('metal#85888a', lower[i], lower[j], [upper[j][0], y, upper[j][1]], [x, y, z]);
  });
  const t = earcut(lower.flatMap(([x, , z]) => [x, z]));
  for (let i = 0; i < t.length; i += 3) {
    const [a, b, c] = [lower[t[i]], lower[t[i + 1]], lower[t[i + 2]]];
    const up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0;
    wing.tri('metal#9b9d9c', a, up ? c : b, up ? b : c);
  }
  wing.volume(upper, y - 0.1, y, '#dfe0da', null);
  wing.run([upper[0], upper[1], upper[2]], [[0, y], [0, y + 0.12], [-0.7, y + 0.12], [-0.7, y]], '#f0f0ec');
  wing.on(upper[0], upper[2], (p, len) => {
    p.text('#4c4f50', 'SORAVIA WING', len - 8.6, 14.35, 0.62, 0.02 - 0.42, 0.45);
    // sheet panels between ribs; depth of the blade at x from its north edge
    const deep = (x: number) => (x < 14 ? (x / 14) * 3.4 : 5.6 + ((x - 14) / (len - 14)) * 5.2);
    for (let i = 1; i < 26; i++) {
      const x = (i * len) / 26;
      const d = deep(x) - 0.5;
      p.box('#8f918c', x - 0.07, x + 0.07, y, y + 0.14, -d, -0.7);
    }
    for (const f of [0.34, 0.67]) for (let i = 7; i < 25; i++) {
      const [a, b] = [(i * len) / 26, ((i + 1) * len) / 26];
      p.quad('#8f918c', [a, y + 0.08, -deep(a) * f + 0.06], [b, y + 0.08, -deep(b) * f + 0.06], [b, y + 0.08, -deep(b) * f - 0.06], [a, y + 0.08, -deep(a) * f - 0.06]);
    }
  });
  wing.volume([[-110.5, 183.7], [-105, 183.9], [-105, 180.6], [-110.5, 180.4]], DECK, 13.6, '#1b1c1f', 'metal#1f2124');
  wing.on([-110.5, 183.75], [-105, 183.95], (p, len) => p.text('metal#b9b4a6', 'ALBERTINA', len / 2, 11.6, 0.5, 0.02, 0.05));
  wing.on([-104.95, 183.9], [-104.95, 180.6], (p, len) => {
    p.pane({ x: len / 2, w: 2, lo: DECK + 0.05, hi: 10.6 }, 0.03, '#55585a', 2, 0, 0.08, '#7f8c90');
    p.text('metal#b9b4a6', 'ALBERTINA', len / 2, 11.6, 0.4, 0.02, 0.05);
  });
  // granite sides of the escalator opening
  wing.on([-121, 184.4], [-110.5, 184.9], (p, len) => {
    p.box('#2a2c2f', 0, len, DECK, DECK + 1.1, -0.3, 0, true);
    p.box('#2a2c2f', 0, len, DECK, DECK + 1.1, -2.6, -2.3, true);
    p.box('#101113', 0, len, DECK, DECK + 0.03, -2.3, -0.3);
  });
  for (const [x, z] of [[-126.4, 182.6], [-98.6, 184.6]]) wing.limb('metal#8b8f91', [x, DECK, z], [x, 13.9, z], 0.14, 0.14, 8);
  return { palace, bastion, deck, stairs, wing };
}

/** The Sacher's three parcels share one roof, so its parts are tied to the parcel with the landmark card. */
export function buildOperaNeighbours(data: CityData): THREE.Group {
  const group = new THREE.Group();
  group.name = 'opera-neighbours';
  const a = albertina();
  for (const [id, p] of [
    ...sacher().map((p) => ['r1541459', p]), ['r156554', todesco()], ['w35336495', bristol()],
    ['w293340844', a.palace], ['r8075617', a.bastion], ['w1039289519', a.deck], ['w1039289518', a.stairs], ['w227023529', a.wing],
  ] as Array<[string, Part]>) {
    const pieces = meshes(p, data, id);
    // The street-sign check cuts at 7 m, below the entire Soravia Wing.
    // Three treats add(...[]) as an attempt to add an undefined child.
    if (!pieces.length) continue;
    if (p === a.stairs) for (const mesh of pieces) mesh.userData.rigid = true;
    const open = (id[0] === 'r' && id !== 'r8075617') || id === 'w35336495';
    group.add(...(open ? backs(pieces, 1) : pieces));
  }
  return group;
}

import * as THREE from 'three';
import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part, type V3, type Win } from '../heroes/iconicKit';
import { leaf } from '../heroes/ringOrnament';
import { strip } from '../heroes/palaceKit';
import { spot } from './arkaden/kit';
import { bricks, number, stack, turn } from './einzelhaus/kit';
import { snug } from './einzelhaus/snug';
import { bracket, clearStamps, stamp } from './palais-ephrussi/kit';
import { arcade, arch, bow, fill, foil, loft, pointed, ring, teethed, under } from './franz-josefs-kai-37/gothic';
import * as survey from './franz-josefs-kai-37/survey';

/**
 * Franz-Josefs-Kai 37, corner of Gölsdorfgasse.
 * Plan, eaves and roof planes: Vienna's building model. Fronts: "Gölsdorfgasse 02", "03" and "06" to "10" on Wikimedia Commons. The quay front is
 * measured in 08 with a camera fitted to the plan, the side street in 06, the oriel in 07 to 09.
 */
const BRICK = '#b88f74';
const DEEP = '#a2775d';
const CLAY = '#ad7e62';
const STONE = '#c9c1af';
const PALE = '#d5cfc0';
const WHITE = '#e9e7e2';
const BASE = '#b7b5b1';
const WOOD = '#74303a';
const DARK = '#33231f';
const IRON = 'metal#26272a';
const GLASS = '#3b464d';
/** quay front left to right, then the side street */
const [A, C, E]: Pt2[] = [[267.2, -887.76], [255.23, -904.61], [223.55, -881.97]];
const [KAI, SIDE] = [Math.hypot(C[0] - A[0], C[1] - A[1]), Math.hypot(E[0] - C[0], E[1] - C[1])];
/** white ground floor, sills of the storeys, eaves */
const [G, S1, S2, S3, S4, TOP] = [5.2, 5.42, 11.33, 15.5, 19.55, 23.7];
const R = 1.62;

type Up = { x: number; w: number };
interface Shop { x: number; w: number; lo: number; kind: 'shop' | 'door' | 'dark'; rise?: number }

/** quoins that bite into the brick on both sides of a stone post */
const toothed = (q: Part, x: number, w: number, y0: number, y1: number, d: number, s: -1 | 0 | 1 = 0): void => {
  const n = Math.max(2, Math.round((y1 - y0) / 0.42));
  for (let i = 0; i < n; i++) { const e = i % 2 ? 0.1 : 0; const [a, b] = [s > 0 ? 0 : e, s < 0 ? 0 : e]; q.box(i % 3 ? STONE : PALE, x - w / 2 - a, x + w / 2 + b, y0 + ((y1 - y0) * i) / n, y0 + ((y1 - y0) * (i + 1)) / n - 0.012, 0, d); }
};

/** casement with a cross bar, red wood */
const sash = (q: Part, w: Win, z = -0.2): void => { q.pane(w, z, WOOD, 2, 0, 0.075, GLASS); q.box(WOOD, w.x - 0.04, w.x + 0.04, w.lo, w.hi, z, z + 0.05); };

/** double window of the first floor: two lights on a column, leaves of clay over them, all under a pointed arch drawn in brick */
const twin = (p: Part, x: number): void => stamp(p, 'twin', x, 0, 0, (q) => {
  const [half, spring] = [0.42, 8.55];
  const line = arch(half, 0.62, 5);
  for (const s of [-1, 1]) {
    const c = s * 0.53;
    sash(q, { x: c, w: 0.8, lo: S1, hi: spring });
    fill(q, BRICK, { x: c, y: spring, line, top: 9.3 }, 0, 0.12);
    under(q, CLAY, c, spring, line, spring, -0.1);
    q.box(CLAY, c - 0.42, c + 0.42, spring - 0.06, spring + 0.02, -0.2, -0.04);
    ring(q, CLAY, c, spring, line, 0.05, 0.08, 0, 0.05);
    teethed(q, CLAY, line.map(([u, v]): Pt2 => [c + u * 1.24, spring + v * 1.2]), 0.12, 0.07, 0, 0.055);
    q.detail(0.05, () => { foil(q, CLAY, c, spring + 0.25, 0.2, 3, -0.1, 0.05); q.ball(CLAY, [c, spring + 0.25, -0.07], 0.06, 7); });
    // jamb of moulded bricks
    q.box(DEEP, Math.min(s * 0.95, s * 1.02), Math.max(s * 0.95, s * 1.02), S1, spring, -0.02, 0.035);
    q.limb(CLAY, [s * 0.955, S1 + 0.2, -0.05], [s * 0.955, spring, -0.05], 0.035, 0.035, 6);
  }
  q.box(BRICK, -0.11, 0.11, spring, 9.3, -0.12, 0);
  // stone column with a leaf capital
  q.box(STONE, -0.13, 0.13, S1 - 0.04, S1 + 0.14, -0.2, 0.06);
  q.lathe(STONE, [[0.12, S1 + 0.14], [0.08, S1 + 0.24], [0.07, spring - 0.34], [0.09, spring - 0.3], [0.07, spring - 0.26], [0.14, spring - 0.08]], 0, -0.06, 9);
  q.box(STONE, -0.16, 0.16, spring - 0.08, spring, -0.2, 0.09);
  q.box(WOOD, -0.13, 0.13, S1, spring, -0.24, -0.14);
  // blind arch over both
  const big = arch(1.12, 1.68, 9);
  ring(q, DEEP, 0, spring + 0.05, big, 0.09, 0.2, 0, 0.02);
  ring(q, CLAY, 0, spring + 0.05, big, -0.03, 0.05, 0, 0.045);
});

/** window of the second floor: clay leaves under a flat arch, toothed bricks up the sides */
const second = (p: Part, x: number, w: number, side = 3): void => stamp(p, `second${w}${side}`, x, 0, 0, (q) => {
  const [spring, hi] = [14.06, 13.65];
  const line = bow(w / 2, 0.36);
  sash(q, { x: 0, w, lo: S2, hi });
  fill(q, BRICK, { x: 0, y: spring, line, top: 14.5 }, 0, 0.2);
  under(q, CLAY, 0, spring, line, hi, -0.12);
  ring(q, CLAY, 0, spring, line, 0.05, 0.1, 0, 0.06);
  ring(q, DEEP, 0, spring, line, 0.17, 0.08, 0, 0.025);
  q.detail(0.06, () => { for (const s of [-1, 1]) { const c = (s * w) / 4; const l = arch(w / 4, w / 4, 5).map(([u, v]): Pt2 => [c + u, 13.7 + v * 0.95]); strip(q, CLAY, l, l.map(() => 0.055), -0.12, 0.09); for (const t of [-1, 1]) q.arc(CLAY, c + t * w * 0.1, 13.77, 0.09, 0.125, -0.12, -0.05, 0, Math.PI, 7); } });
  for (const s of [-1, 1]) if (side & (s < 0 ? 1 : 2)) { teethed(q, CLAY, [[(s * (w + 0.16)) / 2, S2 + 0.05], [(s * (w + 0.16)) / 2, spring + 0.05]], 0.165, 0.085, 0, 0.06); q.box(DEEP, Math.min(s * (w / 2 + 0.13), s * (w / 2 + 0.18)), Math.max(s * (w / 2 + 0.13), s * (w / 2 + 0.18)), S2, spring, 0, 0.025); }
});

/** plain windows of the two upper storeys under a brick arch with teeth */
const plain = (p: Part, x: number, w: number, lo: number, hi: number, teeth: boolean): void => stamp(p, `plain${w}${lo}`, x, 0, 0, (q) => {
  const line = bow(w / 2, 0.3);
  sash(q, { x: 0, w, lo, hi });
  fill(q, BRICK, { x: 0, y: hi + 0.02, line, top: hi + 0.4 }, 0, 0.2);
  under(q, WOOD, 0, hi, line, hi, -0.16);
  ring(q, DEEP, 0, hi + 0.02, line, 0.07, 0.13, 0, 0.03);
  if (teeth) teethed(q, CLAY, bow(w / 2 - 0.02, 0.3).map(([u, v]): Pt2 => [u, hi - 0.02 + v]), 0.11, 0.06, -0.08, 0.1);
  for (const s of [-1, 1]) q.box(DEEP, Math.min((s * w) / 2, s * (w / 2 + 0.07)), Math.max((s * w) / 2, s * (w / 2 + 0.07)), lo, hi, 0, 0.022);
  if (lo > 18) q.run([[-w / 2 - 0.12, 0], [w / 2 + 0.12, 0]], [[0, lo - 0.12], [0.07, lo - 0.1], [0.09, lo - 0.02], [0, lo]], STONE);
});

/** white ground floor with swung shop arches */
function ground(q: Part, x0: number, x1: number, shops: Shop[]): void {
  const holes: Win[] = shops.map((s) => ({ x: s.x, w: s.w, lo: s.lo, hi: 4.7 }));
  q.wall(BASE, x0, x1, 0.2, 1.06, holes, 0.05, 0.4);
  q.quad(BASE, [x0, 1.06, 0.05], [x1, 1.06, 0.05], [x1, 1.09, 0], [x0, 1.09, 0]);
  q.wall(WHITE, x0, x1, 1.06, G, holes, 0, 0.35);
  q.detail(0.02, () => { for (let x = x0 + 0.6; x < x1; x += 0.72) if (!holes.some((h) => Math.abs(h.x - x) < h.w / 2)) q.box('#97958f', x - 0.006, x + 0.006, 0.2, 1.05, 0.05, 0.052); });
  for (const s of shops) {
    const [rise, spring] = [s.rise ?? 0.68, 4.68 - (s.rise ?? 0.68)];
    const line = arch(s.w / 2, rise);
    fill(q, WHITE, { x: s.x, y: spring, line, top: 4.7 }, 0, 0.35);
    // roll moulding round the opening, running down to the base
    ring(q, WHITE, s.x, spring, line, 0.06, 0.07, 0, 0.05);
    ring(q, WHITE, s.x, spring, line, 0.17, 0.05, 0, 0.03);
    for (const k of [-1, 1]) { q.box(WHITE, s.x + k * (s.w / 2 + 0.06) - 0.035, s.x + k * (s.w / 2 + 0.06) + 0.035, 1.09, spring, 0, 0.05); q.box(WHITE, s.x + k * (s.w / 2 + 0.17) - 0.025, s.x + k * (s.w / 2 + 0.17) + 0.025, 1.09, spring, 0, 0.03); }
    if (s.kind === 'door') {
      under(q, DARK, s.x, spring, line, s.lo, -0.32);
      for (const k of [-1, 1]) {
        const c = s.x + (k * s.w) / 4;
        const h = s.w / 4 - 0.08;
        for (const [a, b] of [[0.45, 1.3], [1.45, 2.55]]) { q.box('#46302a', c - h, c + h, a, b, -0.32, -0.27); q.box(DARK, c - h + 0.09, c + h - 0.09, a + 0.09, b - 0.09, -0.27, -0.25); }
        q.pane({ x: c, w: 2 * h, lo: 2.7, hi: 3.75 }, -0.29, '#46302a', 2, 2, 0.05, GLASS);
      }
      q.box('#46302a', s.x - 0.05, s.x + 0.05, 0.3, spring + rise - 0.05, -0.32, -0.23);
      q.box(BASE, s.x - s.w / 2, s.x + s.w / 2, 0.1, s.lo, -0.32, 0.12);
    } else {
      const frame = s.kind === 'dark' ? DARK : 'metal#8d9294';
      pointed(q, frame, GLASS, { x: s.x, w: s.w, lo: s.lo, hi: spring }, line, -0.32, 1, 1);
      if (s.kind === 'dark') { q.box(frame, s.x - s.w / 2, s.x + s.w / 2, 2.9, 3.0, -0.32, -0.24); q.box(frame, s.x - 0.04, s.x + 0.04, s.lo, spring + rise - 0.05, -0.32, -0.25); }
      q.quad(BASE, [s.x - s.w / 2, s.lo, 0.05], [s.x + s.w / 2, s.lo, 0.05], [s.x + s.w / 2, s.lo + 0.03, -0.33], [s.x - s.w / 2, s.lo + 0.03, -0.33]);
    }
  }
  q.run([[x0, 0], [x1, 0]], [[0, G - 0.14], [0.05, G - 0.12], [0.1, G - 0.03], [0.12, G + 0.03], [0.12, G + 0.08], [0, G + 0.18]], STONE);
}

/** brick wall over the ground floor, its courses, string courses and windows; `skip` leaves room for what is built in stone */
function brickwork(q: Part, x0: number, x1: number, twins: number[], seconds: Up[], thirds: Up[], fourths: Up[], skip: Win[] = []): void {
  const holes: Win[] = [
    ...twins.flatMap((x) => [-0.53, 0.53].map((s): Win => ({ x: x + s, w: 0.84, lo: S1, hi: 9.3 }))),
    ...seconds.map((s): Win => ({ x: s.x, w: s.w, lo: S2, hi: 14.5 })),
    ...thirds.map((s): Win => ({ x: s.x, w: s.w, lo: S3, hi: 18.02 })),
    ...fourths.map((s): Win => ({ x: s.x, w: s.w, lo: S4, hi: 21.95 })),
  ];
  for (const [a, b] of [[G, 10.6], [10.6, S3 - 0.02], [S3 - 0.02, 18.8], [18.8, TOP]]) q.wall(BRICK, x0, x1, a, b, [...holes, ...skip].filter((w) => w.lo >= a - 0.01 && w.lo < b).map((w) => ({ ...w, hi: Math.min(w.hi, b) })), 0, 0.24);
  const heads = [...twins.map((x): Win => ({ x, w: 2.5, lo: S1, hi: 10.35 })), ...holes.slice(twins.length * 2).map((w) => ({ ...w, w: w.w + 0.36, hi: w.hi + 0.12 })), ...skip];
  bricks(q, BRICK, '#957761', x0, x1, G + 0.2, 22.9, 0, heads);
  twins.forEach((x) => twin(q, x));
  thirds.forEach((s) => plain(q, s.x, s.w, S3, 17.62, true));
  fourths.forEach((s) => plain(q, s.x, s.w, S4, 21.55, false));
  // string courses: the lower one hangs on small round arches of brick
  q.run([[x0, 0], [x1, 0]], [[0, S2 - 0.2], [0.05, S2 - 0.18], [0.1, S2 - 0.1], [0.12, S2 - 0.04], [0, S2]], STONE);
  q.detail(0.07, () => { for (let x = x0 + 0.12; x < x1; x += 0.24) q.arc(CLAY, x, S2 - 0.32, 0.06, 0.12, 0, 0.07, 0, Math.PI, 5); });
  q.run([[x0, 0], [x1, 0]], [[0, S3 - 0.18], [0.05, S3 - 0.16], [0.1, S3 - 0.06], [0, S3]], STONE);
  // toothed frieze and eaves
  q.run([[x0, 0], [x1, 0]], [[0, 22.88], [0.06, 22.9], [0.06, 22.98], [0, 23]], CLAY);
  q.dentils(DEEP, x0, x1, 23.0, 23.16, 0, 0.12, 0.26, 0.15);
  for (let x = x0 + 0.08; x < x1 - 0.1; x += 0.26) q.detail(0.1, () => q.prism(CLAY, [[x + 0.02, 23.16], [x + 0.24, 23.16], [x + 0.13, 23.3]], 0, 0.16));
  q.run([[x0, 0], [x1, 0]], [[0.02, 23.3], [0.2, 23.32], [0.2, 23.4], [0.3, 23.44], [0.42, 23.52], [0.42, 23.56], [0, 23.6]], '#8d8578');
  q.run([[x0, 0], [x1, 0]], [[0.4, 23.54], [0.54, 23.56], [0.56, 23.66], [0.46, 23.7], [-0.1, 23.86]], 'metal#6d7275');
}

/** loggia of three pointed arches in the middle of the quay front, balconies above and below it */
function loggia(q: Part): void {
  const xs = [7.42, 9.4, 11.36];
  const piers = [6.38, 8.41, 10.38, 12.42];
  const D = 0.95;
  // stone wall behind, tooth-edged to the brick
  q.wall(STONE, 6.32, 12.48, G + 0.1, 10.1, xs.map((x): Win => ({ x, w: 1.5, lo: 5.3, hi: 9.95 })), 0.02, 0.24);
  for (const [x, s] of [[6.3, -1], [12.5, 1]] as Array<[number, 1 | -1]>) toothed(q, x, 0.1, G + 0.2, 10.1, 0.045, s);
  for (const x of xs) {
    sash(q, { x, w: 1.5, lo: 5.3, hi: 8.5 }, -0.2);
    const line = arch(0.75, 1.24);
    fill(q, STONE, { x, y: 8.6, line, top: 9.95 }, 0.02, 0.16);
    under(q, PALE, x, 8.6, line, 8.5, -0.1);
    q.detail(0.08, () => {
      ring(q, PALE, x, 8.6, line, -0.05, 0.07, -0.1, 0.08);
      q.arc(PALE, x, 9.24, 0.27, 0.33, -0.1, -0.03, 0, Math.PI * 2, 18); foil(q, PALE, x, 9.24, 0.26, 4, -0.1, 0.05);
      for (const s of [-1, 1]) { strip(q, PALE, arch(0.36, 0.42, 5).map(([u, v]): Pt2 => [x + s * 0.37 + u, 8.6 + v]), Array(11).fill(0.05), -0.1, 0.07); foil(q, PALE, x + s * 0.37, 8.76, 0.19, 3, -0.1, 0.045); }
    });
    // front arch with leaf-shaped eyes in its corners
    const f = new Part();
    const w = 1.62;
    const wide = arch(w / 2, 1.3);
    for (const [z, back] of [[0, false], [-0.24, true]] as Array<[number, boolean]>) for (let i = 0; i + 1 < wide.length; i++) {
      const [a, b] = [wide[i], wide[i + 1]];
      const o: V3[] = [[a[0], 8.62 + a[1], z], [b[0], 8.62 + b[1], z], [b[0], 10.02, z], [a[0], 10.02, z]];
      if (back) f.quad(STONE, o[1], o[0], o[3], o[2], 0.8); else f.quad(STONE, o[0], o[1], o[2], o[3]);
    }
    f.curve(() => { for (let i = 0; i + 1 < wide.length; i++) { const [a, b] = [wide[i], wide[i + 1]]; f.quad(STONE, [a[0], 8.62 + a[1], -0.24], [b[0], 8.62 + b[1], -0.24], [b[0], 8.62 + b[1], 0], [a[0], 8.62 + a[1], 0], 0.72); } });
    ring(f, PALE, 0, 8.62, wide, 0.07, 0.12, 0, 0.07);
    f.detail(0.08, () => { for (const s of [-1, 1]) { f.arc('#5d584e', s * 0.66, 9.86, 0, 0.13, 0, 0.006, 0, Math.PI * 2, 12); foil(f, PALE, s * 0.66, 9.86, 0.17, 3, 0.005, 0.05); } });
    q.add(f, x, 0, D);
  }
  for (const x of piers) {
    // stepped corbel, pier with sloping caps, post of the upper balcony
    stamp(q, 'pier', x, 0, 0, (o) => {
      [[7.36, 7.5, 0.16], [7.5, 7.74, 0.3], [7.74, 7.98, 0.46], [7.98, 8.24, 0.64], [8.24, 8.46, 0.84]].forEach(([a, b, d], i) => { o.box(STONE, -0.17, 0.17, a, b - 0.03, 0, d); o.box(PALE, -0.19, 0.19, b - 0.03, b, 0, d + 0.04); if (i) o.detail(0.06, () => o.ball(STONE, [0, a + 0.02, d - 0.08], [0.16, 0.08, 0.1], 7)); });
      o.run([[-0.19, 0], [-0.19, 0.98], [0.19, 0.98], [0.19, 0]], [[0, 8.44], [0.05, 8.48], [0.07, 8.56], [0, 8.66]], PALE);
      o.box(STONE, -0.19, 0.19, 8.6, 10.12, 0, 0.98);
      o.box(STONE, -0.13, 0.13, 8.66, 9.95, 0.98, 1.12);
      o.quad(STONE, [-0.13, 9.95, 1.12], [0.13, 9.95, 1.12], [0.13, 10.12, 0.98], [-0.13, 10.12, 0.98]);
      o.box(STONE, -0.12, 0.12, 10.12, 11.34, 0.82, 1.06, true);
      o.run([[-0.12, 0.82], [-0.12, 1.06], [0.12, 1.06], [0.12, 0.82]], [[0, 11.28], [0.05, 11.32], [0.05, 11.38], [-0.12, 11.46]], PALE);
      // bracket under the lower balcony
      for (const [a, b, d] of [[4.05, 4.3, 0.2], [4.3, 4.56, 0.42], [4.56, 4.82, 0.66], [4.82, 5.02, 0.86]]) o.box(WHITE, -0.17, 0.17, a, b, 0, d);
    });
  }
  // slabs
  for (const [y0, y1, d, m] of [[10.02, 10.28, 1.04, STONE], [5.0, 5.18, 1.12, STONE]] as Array<[number, number, number, string]>) {
    q.box(m, 6.14, 12.66, y0, y1, 0, d, true);
    q.run([[6.14, 0], [6.14, d], [12.66, d], [12.66, 0]], [[0, y0], [0.04, y0 + 0.03], [0.09, y1 - 0.06], [0.09, y1], [0, y1 + 0.02]], PALE);
  }
  // upper rail: iron net of four-leaved crosses
  const net = (o: Part, a: number, b: number, z: number): void => {
    o.box(IRON, a, b, 11.24, 11.29, z - 0.03, z + 0.03, true); o.box(IRON, a, b, 10.36, 10.4, z - 0.02, z + 0.02, true);
    const n = Math.max(2, Math.round((b - a) / 0.21));
    const s = (b - a) / n;
    o.detail(0.03, () => { for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const [x, y] = [a + (i + 0.5) * s, 10.4 + (j + 0.5) * 0.21]; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) o.limb(IRON, [x + u * s * 0.5, y, z], [x, y + v * 0.105, z], 0.013, 0.013, 4); for (const [u, v] of [[0.06, 0], [-0.06, 0], [0, 0.06], [0, -0.06]]) o.ball(IRON, [x + u, y + v, z], [0.028, 0.028, 0.012], 5); } });
    o.box(WOOD, a, b, 11.29, 11.34, z - 0.045, z + 0.045, true);
  };
  for (let i = 0; i < 3; i++) net(q, piers[i] + 0.12, piers[i + 1] - 0.12, 0.94);
  // lower rail: forged scrolls between bars, wooden handrail
  forgedRail(q, 6.2, 12.6, 1.08, 5.2, 0.9);
}

/** forged balcony rail round three sides of a slab */
function forgedRail(p: Part, x0: number, x1: number, d: number, y: number, h: number): void {
  const line: Pt2[] = [[x0, 0], [x0, d], [x1, d], [x1, 0]];
  for (let i = 0; i < 3; i++) p.on(line[i], line[i + 1], (q, l) => {
    q.box(IRON, 0, l, y + 0.05, y + 0.08, -0.015, 0.015, true); q.box(IRON, 0, l, y + h - 0.1, y + h - 0.06, -0.015, 0.015, true);
    q.box('#8a4a34', -0.03, l + 0.03, y + h - 0.06, y + h, -0.04, 0.04, true);
    const n = Math.max(1, Math.round(l / 0.42));
    for (let k = 0; k <= n; k++) q.limb(IRON, [(l * k) / n, y, 0], [(l * k) / n, y + h - 0.06, 0], k % n ? 0.014 : 0.028, 0.014, 5);
    q.detail(0.035, () => { for (let k = 0; k < n; k++) { const c = (l * (k + 0.5)) / n; const s = l / n; const m = y + h * 0.45; for (const [u, v] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { q.arc(IRON, c + u * s * 0.23, m + v * h * 0.17, s * 0.17, s * 0.17 + 0.018, -0.008, 0.008, 0, Math.PI * 2, 10); q.arc(IRON, c + u * s * 0.23, m + v * h * 0.17, s * 0.06, s * 0.06 + 0.016, -0.008, 0.008, 0, Math.PI * 2, 7); } q.limb(IRON, [c, y + 0.08, 0], [c, y + h - 0.1, 0], 0.01, 0.01, 4); for (const t of [0.3, 0.7]) q.ball(IRON, [c, y + h * t, 0], 0.03, 5); } });
  });
}

/** small balcony before a double window */
const basket = (p: Part, x: number): void => stamp(p, 'basket', x, 0, 0, (q) => {
  q.box(STONE, -1.3, 1.3, 5.2, 5.32, 0, 0.42, true);
  for (const u of [-1.05, 0, 1.05]) { q.box(STONE, u - 0.1, u + 0.1, 4.98, 5.2, 0, 0.3); q.box(STONE, u - 0.1, u + 0.1, 4.86, 4.98, 0, 0.16); }
  forgedRail(q, -1.24, 1.24, 0.37, 5.32, 0.55);
});

/** box over the gate in the side street, on two heavy brackets */
function box(p: Part): void {
  const [x0, x1, o] = [31.4, 36.8, 0.56];
  const c = 34.1;
  const top = 15.1;
  p.on([x0, 0], [x1, 0], (r) => {
    const q = new Part();
    const m = c - x0;
    const w = x1 - x0;
    const half = 1.65;
    // white part with the swung gate arch
    const line = arch(half, 0.7);
    q.wall(WHITE, 0, w, 3.5, G, [{ x: m, w: 2 * half, lo: 3, hi: 4.35 }], 0, 1.3);
    fill(q, WHITE, { x: m, y: 3.6, line, top: 4.35 }, 0, 1.3);
    ring(q, WHITE, m, 3.6, line, 0.06, 0.1, 0, 0.06);
    ring(q, WHITE, m, 3.6, line, 0.22, 0.06, 0, 0.035);
    // brick storeys
    const lancets = [-1.02, 0, 1.02].map((u): Win => ({ x: m + u, w: 0.8, lo: 5.5, hi: 9.05 }));
    const upper = [-1.0, 0, 1.0].map((u): Win => ({ x: m + u, w: 0.78, lo: S2 + 0.02, hi: 14.0 }));
    q.wall(BRICK, 0, w, G, 10.8, lancets, 0, 0.3); q.wall(BRICK, 0, w, 10.8, top, upper, 0, 0.3);
    bricks(q, BRICK, '#957761', 0, w, G + 0.2, top - 0.1, 0, [{ x: m, w: 3.7, lo: G, hi: 9.6 }, { x: m, w: 3.5, lo: S2, hi: 14.4 }]);
    for (const l of lancets) {
      const a = arch(0.4, 0.78, 6);
      pointed(q, WOOD, GLASS, { ...l, hi: 8.2 }, a, -0.24, 1);
      fill(q, PALE, { x: l.x, y: 8.2, line: a, top: 9.05 }, 0.03, 0.3);
      ring(q, PALE, l.x, 8.2, a, 0.05, 0.08, 0.03, 0.06);
      q.box(PALE, l.x - 0.51, l.x + 0.51, 9.03, 9.2, 0, 0.04);
      q.detail(0.03, () => { for (let k = -2; k <= 2; k++) q.box('#dcdcd8', l.x + k * 0.14 - 0.012, l.x + k * 0.14 + 0.012, 5.55, 6.5, -0.16, -0.14); });
    }
    for (const u of [-0.51, 0.51]) { q.box(STONE, m + u - 0.12, m + u + 0.12, 5.42, 5.6, -0.2, 0.09); q.lathe(STONE, [[0.12, 5.6], [0.08, 5.72], [0.075, 7.86], [0.1, 7.9], [0.08, 7.95], [0.16, 8.14]], m + u, -0.04, 10); q.box(STONE, m + u - 0.17, m + u + 0.17, 8.12, 8.22, -0.24, 0.1); q.box(PALE, m + u - 0.11, m + u + 0.11, 8.2, 9.05, -0.24, 0.03); }
    for (const s of [-1, 1] as const) toothed(q, m + s * 1.56, 0.28, 5.42, 9.05, 0.05, s);
    // blind brick arch over the three
    ring(q, DEEP, m, 9.2, bow(1.75, 0.92), 0.12, 0.22, 0, 0.025);
    for (const s of [-1, 1]) { q.box(PALE, m + s * 2.05 - 0.3, m + s * 2.05 + 0.3, 9.15, 9.62, 0, 0.05); q.box(STONE, m + s * 2.5 - 0.2, m + s * 2.5 + 0.2, 8.6, 9.62, 0, 0.04); }
    q.run([[0, 0], [w, 0]], [[0, S2 - 0.2], [0.05, S2 - 0.18], [0.12, S2 - 0.06], [0, S2 + 0.02]], STONE);
    // three lights with leaf heads in a straight stone frame
    for (const l of upper) {
      sash(q, { ...l, hi: 13.42 }, -0.24);
      under(q, WOOD, l.x, 13.42, arch(0.39, 0.5, 5), 13.42, -0.24);
      const a: Pt2[] = [[-0.39, 0], [-0.36, 0.16], [-0.24, 0.24], [-0.2, 0.22], [-0.16, 0.36], [0, 0.52], [0.16, 0.36], [0.2, 0.22], [0.24, 0.24], [0.36, 0.16], [0.39, 0]];
      fill(q, PALE, { x: l.x, y: 13.42, line: a, top: 14.0 }, 0.03, 0.26);
      q.box(PALE, l.x - 0.51, l.x + 0.51, 13.98, 14.2, 0, 0.05);
      q.prism(PALE, [[l.x - 0.4, 14.2], [l.x + 0.4, 14.2], [l.x, 14.44]], 0, 0.05);
    }
    for (const u of [-0.5, 0.5]) { q.box(STONE, m + u - 0.11, m + u + 0.11, S2, 14.0, -0.24, 0.04); q.box(PALE, m + u - 0.06, m + u + 0.06, S2 + 0.2, 13.4, 0.04, 0.09); }
    for (const s of [-1, 1] as const) toothed(q, m + s * 1.52, 0.27, S2, 14.2, 0.05, s);
    // sloping cover
    q.run([[0, -o], [0, 0], [w, 0], [w, -o]], [[0, top - 0.1], [0.08, top - 0.06], [0.14, top + 0.04], [0.14, top + 0.1], [0, top + 0.16]], STONE);
    q.quad('metal#777b7c', [-0.1, top + 0.14, 0.1], [w + 0.1, top + 0.14, 0.1], [w + 0.1, S3 - 0.1, -o], [-0.1, S3 - 0.1, -o]);
    r.add(q, 0, 0, o);
    // cheeks
    for (const [x, s] of [[0, -1], [w, 1]]) for (const [y0, y1, col] of [[3.5, G, WHITE], [G, top, BRICK]] as Array<[number, number, string]>) r.quad(col, [x, y0, s < 0 ? 0 : o], [x, y0, s < 0 ? o : 0], [x, y1, s < 0 ? o : 0], [x, y1, s < 0 ? 0 : o], 0.92);
    r.quad(WHITE, [0, 3.5, 0], [m - half, 3.5, 0], [m - half, 3.5, o], [0, 3.5, o], 0.7);
    r.quad(WHITE, [m + half, 3.5, 0], [w, 3.5, 0], [w, 3.5, o], [m + half, 3.5, o], 0.7);
    // brackets of three rolls
    for (const x of [0.42, w - 0.42]) stamp(r, 'heavy', x, 0, 0, (b) => { for (const [a, e, d] of [[2.5, 2.72, 0.16], [2.72, 3.0, 0.3], [3.0, 3.28, 0.46], [3.28, 3.52, 0.6]]) { b.box(WHITE, -0.3, 0.3, a, e, 0, d); b.limb(WHITE, [-0.3, a + 0.08, d - 0.04], [0.3, a + 0.08, d - 0.04], 0.09, 0.09, 8); } });
    // gate of iron and glass, deep in the passage
    const z = -0.85;
    under(r, 'glass#2b3338', m, 3.6, line, 0.25, z);
    for (const s of [-1, 1]) { const x = m + s * half; r.quad(WHITE, [x, 0.2, s < 0 ? 0 : z], [x, 0.2, s < 0 ? z : 0], [x, 3.62, s < 0 ? z : 0], [x, 3.62, s < 0 ? 0 : z], 0.85); }
    for (let k = 0; k <= 8; k++) r.box(IRON, m - half + (k * half) / 4 - 0.03, m - half + (k * half) / 4 + 0.03, 0.25, 3.62 + (k === 4 ? 0.6 : 0.3 * (1 - Math.abs(k - 4) / 4)), z, z + (k === 4 || k === 2 || k === 6 ? 0.09 : 0.05));
    for (let y = 0.7; y < 3.8; y += 0.44) r.box(IRON, m - half, m + half, y - 0.02, y + 0.02, z, z + 0.05);
    r.box(IRON, m - half, m + half, 0.2, 0.55, z, z + 0.06);
  });
}

/** eight-sided oriel on the corner: six sides stand free, four have windows */
function oriel(p: Part): void {
  const d15: Pt2 = [(C[0] - A[0]) / KAI, (C[1] - A[1]) / KAI];
  const start = Math.atan2(-d15[1], -d15[0]);
  // directions of the corners from the quay to the side street
  const dirs = Array.from({ length: 7 }, (_, i): Pt2 => { const a = start - (i * Math.PI) / 4; return [Math.cos(a), Math.sin(a)]; });
  const at = (v: Pt2, r: number): Pt2 => [C[0] + v[0] * r, C[1] + v[1] * r];
  const rise = (q: Part, prof: Pt2[], m: string): void => { const o = new Part(); loft(o, m, dirs, prof); q.add(o, C[0], 0, C[1]); };
  // foot: steps growing out of the corner, arches between brackets
  rise(p, [[0.35, 3.95], [0.62, 4.1], [0.66, 4.3], [1.0, 4.42], [1.04, 4.58], [1.36, 4.7], [1.4, 4.86], [1.66, 4.96], [1.7, 5.1], [1.86, 5.2], [1.88, 5.34], [1.7, 5.48], [R, 5.56]], STONE);
  dirs.forEach((v, i) => { if (i % 6 === 0) return; const o = new Part(); for (const [y0, y1, r0, r1] of [[4.36, 4.62, 0.6, 1.16], [4.66, 4.9, 0.9, 1.5]]) { o.box(PALE, -0.11, 0.11, y0, y1, r0, r1); o.prism(PALE, [[-0.2, y1], [0, y0 - 0.12], [0.2, y1]], r1 - 0.08, r1 + 0.03); } p.add(o, C[0], 0, C[1], Math.atan2(v[0], v[1])); });
  for (const [a, b, x] of [[A, C, KAI - 1.0], [C, E, 1.0]] as Array<[Pt2, Pt2, number]>) p.on(a, b, (q) => { for (const [y0, y1, d] of [[3.45, 3.62, 0.18], [3.62, 3.86, 0.36], [3.86, 4.12, 0.52], [4.12, 4.5, 0.66]]) { q.box(STONE, x - 0.17, x + 0.17, y0, y1, 0, d); q.limb(STONE, [x - 0.17, y0 + 0.06, d - 0.05], [x + 0.17, y0 + 0.06, d - 0.05], 0.08, 0.08, 8); } });
  // sides
  for (let i = 0; i < 6; i++) p.on(at(dirs[i], R), at(dirs[i + 1], R), (q, w) => {
    const m = w / 2;
    const open = i > 0 && i < 5;
    const g = 0.76;
    const h1 = arch(g / 2, 0.66, 6);
    const h2 = bow(g / 2, 0.2);
    const wins: Win[] = open ? [{ x: m, w: g, lo: 6.4, hi: 9.62 }, { x: m, w: g, lo: 11.18, hi: 13.75 }, { x: m, w: g, lo: 15.22, hi: 17.4 }, { x: m, w: g, lo: 19.05, hi: 21.15 }] : [];
    for (const [k, [a, b]] of [[5.5, 10.4], [10.4, 14.6], [14.6, 18.6], [18.6, 23.0]].entries()) q.wall(STONE, 0, w, a, b, wins.slice(k, k + 1), 0, 0.2);
    // parapet under every window
    for (const [y0, y1, n] of [[5.66, 6.28, 2], [10.42, 11.06, 2], [14.05, 15.08, 2], [22.42, 22.9, 3]]) arcade(q, PALE, 0.17, w - 0.17, y0, y1, n, 0);
    q.detail(0.08, () => { q.box(PALE, 0.15, w - 0.15, 18.12, 18.2, 0, 0.07); for (const u of [-0.24, 0.24]) foil(q, PALE, m + u, 18.53, 0.23, 4, 0, 0.07); });
    for (const y of [6.36, 11.14, 15.18, 19.02]) q.run([[0.1, 0], [w - 0.1, 0]], [[0, y - 0.1], [0.05, y - 0.08], [0.1, y - 0.02], [0, y + 0.03]], PALE);
    if (open) {
      pointed(q, WOOD, GLASS, { x: m, w: g, lo: 6.4, hi: 8.96 }, h1, -0.17, 1);
      fill(q, STONE, { x: m, y: 8.96, line: h1, top: 9.62 }, 0, 0.2);
      q.box(WOOD, m - g / 2, m + g / 2, 7.75, 7.84, -0.17, -0.1);
      q.pane({ x: m, w: g, lo: 11.18, hi: 13.55 }, -0.17, WOOD, 1, 0, 0.07, GLASS);
      under(q, WOOD, m, 13.55, h2, 13.5, -0.16);
      fill(q, STONE, { x: m, y: 13.55, line: h2, top: 13.75 }, 0, 0.2);
      q.pane({ x: m, w: g, lo: 15.22, hi: 17.4 }, -0.17, WOOD, 1, 0, 0.07, GLASS);
      q.pane({ x: m, w: g, lo: 19.05, hi: 21.15 }, -0.17, WOOD, 1, 0, 0.07, GLASS);
      q.detail(0.03, () => { q.box(WOOD, m - 0.012, m + 0.012, 20.35, 21.1, -0.17, -0.13); for (const y of [20.6, 20.85]) q.box(WOOD, m - g / 2, m + g / 2, y - 0.012, y + 0.012, -0.17, -0.13); });
    } else { arcade(q, PALE, 0.2, w - 0.2, 6.5, 9.4, 1, 0, 0.06); arcade(q, PALE, 0.2, w - 0.2, 11.3, 13.7, 1, 0, 0.06); arcade(q, PALE, 0.2, w - 0.2, 15.3, 17.3, 1, 0, 0.06); arcade(q, PALE, 0.2, w - 0.2, 19.1, 21.1, 1, 0, 0.06); }
    // swung hood with leaves over the first window
    ring(q, PALE, m, 8.96, h1, 0.05, 0.08, 0, 0.09);
    ring(q, PALE, m, 8.96, h1, 0.14, 0.05, 0, 0.13);
    q.detail(0.08, () => { q.limb(PALE, [m, 9.7, 0.06], [m, 9.98, 0.08], 0.05, 0.03, 6); q.ball(PALE, [m, 10.05, 0.08], [0.09, 0.08, 0.08], 7); for (const s of [-1, 1]) { leaf(q, PALE, [m, 9.98], [m + s * 0.13, 10.1], 0.6, 0.06, 0.06, 0, true); for (const [u, v] of [[0.3, 9.3], [0.17, 9.55]]) leaf(q, PALE, [m + s * u, v], [m + s * (u + 0.13), v + 0.12], 0.7, 0.07, 0.07, 0, true); } });
    ring(q, PALE, m, 13.55, h2, 0.05, 0.07, 0, 0.06);
    for (const s of [-1, 1]) for (const [a, b] of [[6.4, 8.96], [11.18, 13.55], [15.22, 17.4], [19.05, 21.15]]) q.box(PALE, m + s * (g / 2 + 0.04) - 0.03, m + s * (g / 2 + 0.04) + 0.03, a, b, 0, 0.05);
    q.box(PALE, m - g / 2 - 0.07, m + g / 2 + 0.07, 17.4, 17.48, 0, 0.06);
    arcade(q, PALE, 0.16, w - 0.16, 17.5, 17.95, 2, 0);
    // pointed gable with a leaf cross under the cornice
    q.detail(0.1, () => { const t = arch(0.44, 0.86, 6); ring(q, PALE, m, 21.3, t, 0.03, 0.08, 0, 0.09); foil(q, PALE, m, 21.62, 0.25, 3, 0, 0.07); q.ball(PALE, [m, 21.62, 0.03], 0.07, 7); q.box(PALE, m - 0.45, m + 0.45, 21.2, 21.3, 0, 0.08); });
  });
  // shafts on the corners, set back from storey to storey
  dirs.forEach((v, i) => {
    const o = new Part();
    const s = i === 0 || i === 6 ? 0.8 : 1;
    const prof: Pt2[] = [[0.2, 5.5], [0.2, 5.8], [0.15, 5.95], [0.15, 8.9], [0.18, 8.94], [0.18, 9.02], [0.13, 9.16], [0.13, 10.95], [0.17, 11.0], [0.17, 11.1], [0.12, 11.24], [0.12, 14.95], [0.155, 15.0], [0.155, 15.1], [0.11, 15.24], [0.11, 18.0], [0.15, 18.06], [0.15, 18.16], [0.1, 18.3], [0.1, 20.9], [0.16, 21.02], [0.16, 21.12], [0.11, 21.2], [0.11, 23.0]];
    o.lathe(STONE, prof.map(([r, y]): Pt2 => [r * s, y]), 0, 0, 8);
    o.detail(0.09, () => { for (const y of [9.3, 21.3]) { o.ball(PALE, [0, y, 0.12], [0.08, 0.13, 0.08], 6); } });
    const [x, z] = at(v, R - 0.02);
    p.add(o, x, 0, z, Math.atan2(v[0], v[1]));
  });
  // cornice, lead skirt, small onion and spike
  rise(p, [[R, 22.94], [R + 0.08, 23.0], [R + 0.1, 23.12], [R + 0.22, 23.22], [R + 0.26, 23.34], [R + 0.4, 23.44], [R + 0.42, 23.56], [R + 0.36, 23.6]], '#a79f90');
  const full = Array.from({ length: 9 }, (_, i): Pt2 => { const a = start - (i * Math.PI) / 4; return [Math.cos(a), Math.sin(a)]; });
  const LEAD = 'metal#77818a';
  const o = new Part();
  loft(o, LEAD, full, [[R + 0.36, 23.6], [1.34, 23.94], [1.2, 24.02]]);
  p.add(o, C[0], 0, C[1]);
  p.lathe(LEAD, [[1.24, 24.0], [1.26, 24.08], [1.16, 24.14], [1.17, 24.3], [1.12, 24.55], [0.99, 24.8], [0.76, 25.02], [0.46, 25.18], [0.24, 25.34], [0.15, 25.55], [0.1, 25.8], [0.17, 25.86], [0.17, 25.92], [0.06, 26.0], [0.05, 26.6], [0.09, 26.66], [0.03, 26.75], [0.02, 27.5], [0, 27.6]], C[0], C[1], 24);
}

/** lettering and posters at eye level */
function signs(q: Part): void {
  q.box('#3fae49', 12.42, 13.12, 3.12, 3.8, 0.0, 0.07);
  q.text('#f4f4f0', 'Y', 12.77, 3.28, 0.36, 0.07, 0.02);
  q.text('#26282b', 'OOM', 14.0, 3.36, 0.36, 0, 0.05, 6.8);
  q.detail(0.02, () => q.text('#3a3d40', 'E-MOTION FOR YOU', 14.05, 3.16, 0.1, 0, 0.012));
  q.box('#e9e9e4', 18.35, 19.75, 1.1, 3.1, 0, 0.04);
  q.box('#9fb0b5', 18.42, 19.68, 1.17, 3.03, 0.04, 0.045);
  q.box('#3fae49', 18.9, 19.3, 1.4, 1.8, 0.045, 0.05);
  q.box(WHITE, 18.05, 18.35, 4.4, 4.68, 0, 0.03);
  q.detail(0.03, () => number(q, '#2a2f36', '37', 18.2, 4.47, 0.15, 0.032));
  q.box('#24406e', 18.1, 19.0, 3.9, 4.2, 0, 0.03);
  q.detail(0.03, () => q.text('#eeeee8', 'FRANZ JOSEFS-KAI', 18.55, 4.0, 0.09, 0.031, 0.004));
}

export default (data: CityData): HeroModuleResult => {
  clearStamps();
  const group = new THREE.Group();
  group.name = 'franz-josefs-kai-37';
  const p = new Part();
  p.on(A, C, (q, l) => {
    const [a, t, b] = [2.62, [7.42, 9.4, 11.36], 16.15];
    ground(q, 0, l, [{ x: a, w: 1.95, lo: 1.08, kind: 'shop' }, { x: 7.5, w: 1.28, lo: 1.08, kind: 'shop' }, { x: 9.4, w: 1.5, lo: 0.34, kind: 'shop' }, { x: 11.32, w: 1.38, lo: 1.08, kind: 'shop' }, { x: b, w: 2.05, lo: 1.08, kind: 'shop' }]);
    const three = (w: number): Up[] => [{ x: a, w: w + 0.04 }, ...t.map((x) => ({ x, w })), { x: b, w: w + 0.04 }];
    brickwork(q, 0, l, [a, b], three(1.54), three(1.46), three(1.46), [{ x: 9.4, w: 6.2, lo: G, hi: 10.12 }]);
    [a, ...t, b].forEach((x, i) => second(q, x, i % 4 ? 1.54 : 1.58, i === 0 || i === 4 ? 3 : i === 1 ? 1 : i === 3 ? 2 : 0));
    // stone posts between the three windows of the middle, with pointed heads
    for (const x of [8.41, 10.38]) for (const [y0, y1] of [[S2, 14.62], [S3, 18.3], [S4, 22.06]]) { q.box(STONE, x - 0.21, x + 0.21, y0, y1 - 0.24, -0.16, 0.06); q.prism(PALE, [[x - 0.21, y1 - 0.24], [x + 0.21, y1 - 0.24], [x + 0.1, y1], [x - 0.1, y1]], -0.02, 0.06); for (const u of [-0.08, 0.08]) q.limb(PALE, [x + u, y0 + 0.4, 0.06], [x + u, y1 - 0.5, 0.06], 0.035, 0.035, 6); q.box(STONE, x - 0.24, x + 0.24, y0, y0 + 0.34, 0, 0.09); }
    loggia(q);
    for (const x of [a, b]) basket(q, x);
    signs(q);
  });
  p.on(C, E, (q, l) => {
    const xs = Array.from({ length: 8 }, (_, i) => 2.95 + i * 3.64);
    const pair = [33.62, 35.32];
    const all = [...xs, ...pair];
    const kinds: Shop['kind'][] = ['shop', 'shop', 'shop', 'door', 'dark', 'dark', 'dark', 'dark'];
    ground(q, 0, 32.45, xs.map((x, i): Shop => ({ x, w: i < 3 ? 1.95 : 1.8, lo: i < 3 ? 1.08 : 0.3, kind: kinds[i] })));
    ground(q, 35.75, l, []);
    q.flat(WHITE, 32.45, 35.75, 4.3, G, 0);
    const up = (w: number): Up[] => all.map((x) => ({ x, w }));
    brickwork(q, 0, l, xs, xs.map((x) => ({ x, w: 1.54 })), up(1.46), up(1.46));
    xs.forEach((x) => second(q, x, 1.54));
    for (const [y0, y1] of [[S3, 18.3], [S4, 22.06]]) { const x = 34.47; q.box(STONE, x - 0.13, x + 0.13, y0, y1 - 0.2, -0.16, 0.06); q.prism(PALE, [[x - 0.13, y1 - 0.2], [x + 0.13, y1 - 0.2], [x, y1]], -0.02, 0.06); }
    box(q);
    // poster, memorial tablet of Hermann Broch, street sign, lamp at the gate
    q.box('#e9e9e4', 0.1, 1.5, 1.1, 3.1, 0, 0.04); q.box('#7fb0c4', 0.17, 1.43, 1.17, 3.03, 0.04, 0.045);
    q.box('#dcd8cd', 32.0, 32.1, 0.2, 0.21, 0, 0.01);
    q.box('#24406e', 1.45, 2.25 - 0.35, 3.9, 4.15, 0, 0.03);
    q.box('#24406e', 37.2, 38.2, 3.7, 3.95, 0, 0.03);
    q.detail(0.03, () => { q.text('#eeeee8', 'GÖLSDORFGASSE', 37.7, 3.79, 0.09, 0.031, 0.004); q.box(IRON, 31.9, 32.02, 2.0, 2.4, 0, 0.12); });
  });
  // tablet on the quay side of the corner
  p.on(A, C, (q) => { q.box('#dedacf', 19.85, 20.6, 2.0, 2.5, 0, 0.03); q.detail(0.02, () => { for (const [y, w, h] of [[2.38, 0.3, 0.02], [2.29, 0.2, 0.035], [2.2, 0.28, 0.02], [2.07, 0.24, 0.015]]) q.box('#a58a4e', 20.22 - w, 20.22 + w, y - h / 2, y + h / 2, 0.03, 0.033); }); });
  oriel(p);
  snug(p, survey, [15, 0], [[1.6, 3.6], [6.0, 8.6], [11.6, 13.8], [15.6, 17.7], [19.6, 21.6]], { wall: '#cfc4ae', trim: '#ddd6c6', sash: WOOD, tile: 'tile#7d5a4c', flat: 'seam#8d918c', side: '#c9c0ae' }, 23.2);
  for (const [a, b, s, d, n] of [[A, C, 5, 6.2, 3], [C, E, 9, 6.4, 3], [C, E, 22, 6.4, 4], [C, E, 33, 6, 3]] as Array<[Pt2, Pt2, number, number, number]>) { const [x, z] = spot(a, b, s, -d); stack(p, survey, x, z, 1.5, n, turn(a, b)); }
  group.add(...meshes(p, data, 'context-2790'));
  return { group, emissiveMaterials: litSkins(), skipIds: [] };
};

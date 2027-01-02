import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { festoon, leaf, mask, palmette, rosette } from '../../heroes/ringOrnament';
import { along, column, mirrored } from '../parlament/order';
import { blocks, corbel, crossPanes, DARK, drawn, eggs, GILT, GLASS, IRON, L, level, LOFT, loftWindow, lowerCornice, middleCornice, OCHRE, painted, PALE, parapet, pilaster, raise, RED, SHAFT, UPPER, WALL, WOOD } from './members';
import { storeys, twinBay, twinHoles } from './fronts';

/**
 * Portico on the Schmerlingplatz: banded columns below, fluted Corinthian ones above, an attic whose cornice breaks forward over six white women.
 * Plan from the city's outline, heights from "Wien I Justizpalast 2024-08-01 JM 5D413521", depths from "Justizpalast Wien gesamt".
 */
/** wall behind the columns, platform in front of it, floor inside */
const Z = 2.4;
export const PLATFORM = 0.8;
export const THRESHOLD = PLATFORM + 5 * 0.15;
const FLOOR = drawn(THRESHOLD);
/** top of the pedestals below, of those above */
const [LOWER, HIGHER] = [drawn(4.35), 13.55];
const W = 14.1;
/** single and coupled columns: x, z, half widths of their pedestals */
const COLS: Pt2[] = [[2.01, 4.42], [6.02, 4.42], [7.56, 4.42], [11.6, 4.12]];
const FLANK: Pt2 = [14.66, 1.36];
/** line of the entablatures and of the balconies from the wing round to the axis */
const half: Pt2[] = [[-W, -2.4], [-W, 0.5], [-15.2, 0.5], [-15.2, 2.2], [-W, 2.2], [-W, Z + 0.3], [-12.45, Z + 0.3], [-12.45, 4.87], [-10.75, 4.87], [-10.75, 4.1], [-8.4, 4.1], [-8.4, 5.15]];
const flip = (list: Pt2[]): Pt2[] => list.map(([x, z]): Pt2 => [-x, z]).reverse();
const EDGE: Pt2[] = [...half, ...flip(half)];

/** column of rough drums between smooth joints on a high pedestal */
function banded(p: Part, x: number, z: number, y0: number, y1: number, r: number, foot: number, back: number) {
  p.box(PALE, x - 0.84, x + 0.84, foot, drawn(3.3), back, z + 0.74, true);
  p.box(PALE, x - 0.76, x + 0.76, drawn(3.3), y0 - 0.16, back, z + 0.68, true);
  p.box(PALE, x - 0.8, x + 0.8, y0 - 0.16, y0, back, z + 0.72, true);
  p.lathe(PALE, [[r * 1.16, y0], [r * 1.2, y0 + 0.1], [r * 1.08, y0 + 0.2], [r * .97, y0 + 0.24]], x, z, 20);
  const top = y1 - 0.42;
  const n = 10;
  const h = (top - y0 - 0.24) / n;
  // Pendl lion, Commons reference/photos/jus-loewe/0.jpg. The rough
  // field occupies about 84% of each drum. The turned lips cast narrow
  // shadows, but the vermiculated face between them is cylindrical.
  const seg = 20;
  const dressed = '#c8c5bc', field = 'vermiculated#b6b4ae';
  const ring = (m: Mat, r0: number, a: number, r1: number, b: number, light: number) => {
    for (let i = 0; i < seg; i++) {
      const at = (j: number, q: number, y: number): V3 => [x + Math.sin((j / seg) * 2 * Math.PI) * q, y, z + Math.cos((j / seg) * 2 * Math.PI) * q];
      if (m === field) {
        const u = i / seg, v = (i + 1) / seg;
        p.rooms[p.tint.length] = [u, a, v, a, v, b];
        p.rooms[p.tint.length + 1] = [u, a, v, b, u, b];
      }
      p.quad(m, at(i, r0, a), at(i + 1, r0, a), at(i + 1, r1, b), at(i, r1, b), light);
    }
  };
  for (let i = 0; i < n; i++) {
    const a = y0 + 0.24 + i * h;
    const k = r * (1 - 0.032 * (i / n) ** 2);
    const next = r * (1 - 0.032 * ((i + 1) / n) ** 2);
    // Separate smoothing groups at the turned shoulders. Averaging their
    // normals into the field made every drum look like a convex barrel.
    p.curve(() => ring(dressed, k * .97, a, k * .97, a + .05, .79));
    p.curve(() => ring(dressed, k * .97, a + .05, k * 1.016, a + .072, .87));
    p.curve(() => ring(field, k * 1.016, a + .072, k * 1.016, a + h - .026, .98));
    p.curve(() => ring(dressed, k * 1.016, a + h - .026, next * .97, a + h, 1.04));
  }
  p.lathe(PALE, [[r * .968 * .97, top], [r * 0.95, top + 0.04], [r * 0.95, top + 0.12], [r * 1.16, top + 0.24]], x, z, 20);
  p.box(PALE, x - r * 1.22, x + r * 1.22, top + 0.24, y1, z - r * 1.22, z + r * 1.22, true);
}

/** arched door with a wrought screen: lattice leaves folded back, eagle in the head */
function gate(q: Part, x: number, w: number, y1: number, arch: boolean) {
  const r = w / 2;
  const s = arch ? y1 - r : y1;
  const z = -0.1;
  // glazed porch behind the screen, with a double door
  q.flat('warm#3c4a47', x - r, x + r, FLOOR, s, z - 0.25);
  if (arch) q.pane({ x, w, lo: s, hi: y1, arch: true }, z, '#39443f', 2, 1, 0.06, '#5a6a68');
  // lintel that closes the gap between the porch and the light over it
  q.box('#39443f', x - r, x + r, s - 0.1, s + 0.05, z - 0.27, z + 0.05, true);
  for (const e of [-1, 0, 1]) q.box('#39443f', x + e * 0.46 - 0.035, x + e * 0.46 + 0.035, FLOOR, 4.55, z - 0.25, z - 0.17);
  for (const e of [-1, 1]) q.box('metal#b9b9ae', x + e * 0.1 - 0.015, x + e * 0.1 + 0.015, drawn(THRESHOLD + 0.9), drawn(THRESHOLD + 1.48), z - 0.14, z - 0.11);
  q.box('#39443f', x - r, x + r, 4.55, 4.66, z - 0.26, z - 0.1);
  q.detail(0.05, () => {
    // screen over the leaves
    const bar = (a: Pt2, b: Pt2, k = 0.02) => {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const [u, v] = [((b[1] - a[1]) / l) * k, ((b[0] - a[0]) / l) * k];
      q.quad(IRON, [a[0] + u, a[1] - v, z + 0.1], [b[0] + u, b[1] - v, z + 0.1], [b[0] - u, b[1] + v, z + 0.1], [a[0] - u, a[1] + v, z + 0.1]);
    };
    for (const y of [4.7, 5.62]) bar([x - r, y], [x + r, y], 0.035);
    for (const e of [-1, 1]) {
      // double eagle: neck and beak, wing of five feathers, leg
      bar([x + e * 0.02, 5.2], [x + e * 0.09, 5.42], 0.035);
      bar([x + e * 0.08, 5.41], [x + e * 0.19, 5.38], 0.022);
      for (let i = 0; i < 5; i++) bar([x + e * (0.06 + i * 0.075), 5.24 + i * 0.035], [x + e * (0.13 + i * 0.1), 4.98 + i * 0.035], 0.034 - i * 0.003);
      bar([x + e * 0.05, 5.22], [x + e * 0.42, 5.43], 0.03);
      bar([x + e * 0.03, 5.0], [x + e * 0.12, 4.84], 0.02);
      for (let i = 0; i < 4; i++) bar([x + e * (0.62 + i * 0.09), 4.7], [x + e * (0.62 + i * 0.09), 5.62], 0.01);
    }
    q.prism(IRON, [[x - 0.12, 5.3], [x - 0.1, 5.0], [x, 4.78], [x + 0.1, 5.0], [x + 0.12, 5.3]], z + 0.09, z + 0.12);
    q.flat('#b3372e', x - 0.09, x + 0.09, 5.02, 5.2, z + 0.13);
    q.flat('#e9e5da', x - 0.09, x + 0.09, 5.08, 5.14, z + 0.135);
  });
  // lattice leaves stand open against the sides of the doorway
  for (const e of [-1, 1]) {
    const f = new Part();
    const [d, h] = [0.62, 4.62 - FLOOR];
    f.detail(0.05, () => {
      for (const [a, b, c, g] of [[0, d, 0, 0.06], [0, d, h - 0.06, h], [0, 0.05, 0, h], [d - 0.05, d, 0, h], [0, d, 0.42, 0.47]]) f.box(IRON, a, b, c, g, -0.02, 0.02, true);
      const n = 5;
      for (let i = 0; i < n; i++) for (let j = 0; j < 14; j++) {
        const [a, b] = [(i * d) / n, 0.47 + (j * (h - 0.53)) / 14];
        const [u, v] = [d / n, (h - 0.53) / 14];
        for (const t of [0, 1]) {
          const c: V3[] = t ? [[a, b, 0], [a + 0.02, b, 0], [a + u, b + v, 0], [a + u - 0.02, b + v, 0]] : [[a + u - 0.02, b, 0], [a + u, b, 0], [a + 0.02, b + v, 0], [a, b + v, 0]];
          f.quad(IRON, c[0], c[1], c[2], c[3]);
          f.quad(IRON, c[1], c[0], c[3], c[2]);
        }
      }
    });
    q.add(f, x + e * (r - 0.06), FLOOR, z + 0.12, -Math.PI / 2);
  }
}

/** wall behind the columns, x from the axis, its face at z = 0 */
function wall(): Part {
  const q = new Part();
  const s = new Part();
  const m = PALE;
  const at = (x: number) => x + W;
  const D = 4.05;
  const sides = [-9.75, 9.75];
  const twins = sides.map((x) => twinHoles(at(x)));
  const big = (x: number): Win => ({ x: at(x), w: 1.5, lo: 12.5, hi: 15.5 });
  storeys(s, 2 * W, {
    low: [...twins.flatMap((t) => t.low), { x: at(0), w: 2, lo: FLOOR, hi: 6.5 }, { x: at(0), w: 2.1, lo: 7.95, hi: 9.05, arch: true }, ...[-D, D].flatMap((x): Win[] => [{ x: at(x), w: 1.6, lo: FLOOR, hi: 6.45, arch: true }, { x: at(x), w: 1.0, lo: 8.45, hi: 9.45, arch: true }])],
    lowFree: [...twins.flatMap((t) => t.free), { x: at(0), w: 11.4, lo: -1, hi: 11 }],
    mid: [...[-D, 0, D].map((x): Win => ({ x: at(x), w: 1.7, lo: L.main, hi: 17.05, arch: true })), ...sides.map(big)],
    midFree: [...[-D, 0, D].map((x): Win => ({ x: at(x), w: 3.3, lo: 12, hi: 18 })), ...sides.map((x): Win => ({ x: at(x), w: 2.3, lo: 12, hi: 17.4 }))],
    high: [...sides, -D, 0, D].map((x): Win => ({ x: at(x), w: UPPER.w, lo: UPPER.lo, hi: 21.2 })),
    highFree: [...sides, -D, 0, D].map((x): Win => ({ x: at(x), w: 2.5, lo: 19, hi: 22.5 })),
  });
  q.add(s, -W, 0, 0);
  // doors: the middle one square under a gable, with an arched light over it
  gate(q, 0, 2, 6.5, false);
  for (const e of [-1, 1]) {
    q.box(m, e * 1.17 - 0.17, e * 1.17 + 0.17, drawn(PLATFORM), 6.2, 0, 0.24);
    corbel(q, m, e * 1.17, 6.2, 6.8, 0, 0.5, 0.3);
    q.detail(0.1, () => { for (let i = 0; i < 9; i++) rosette(q, m, e * 1.17, 2.9 + i * 0.36, 0.24, 0.1, 0.05); });
  }
  q.box(m, -1.34, 1.34, 6.5, 6.8, 0, 0.26);
  q.box(m, -1.45, 1.45, 6.8, 6.95, 0, 0.5);
  q.box(m, -0.95, 0.95, 6.95, 7.62, 0, 0.24);
  q.flat('#8d6f5c', -0.62, 0.62, 7.1, 7.42, 0.25);
  q.detail(0.12, () => { for (const e of [-1, 1]) rosette(q, m, e * 1.2, 7.3, 0.1, 0.24, 0.1); });
  q.hood(m, 0, 1.05, 7.62, 0, 2, 0.46, 0.42);
  q.detail(0.15, () => palmette(q, m, 0, 8.3, 0.4, 0.62, 0.5, 0.1));
  q.pane({ x: 0, w: 2.1, lo: 7.95, hi: 9.05, arch: true }, -0.4, '#39443f', 2, 1, 0.07, GLASS);
  q.arc(m, 0, 8, 1.05, 1.18, 0, 0.1);
  q.arc(m, 0, 8, 1.18, 1.42, 0, 0.17);
  q.arc(m, 0, 8, 1.42, 1.62, 0, 0.1);
  q.detail(0.09, () => { for (let i = 0; i < 17; i++) { const a = ((i + 0.5) / 17) * Math.PI; q.ball(m, [Math.cos(a) * 1.3, 8 + Math.sin(a) * 1.3, 0.17], 0.07, 5); } });
  for (const x of [-D, D]) {
    gate(q, x, 1.6, 6.45, true);
    const c = 5.65;
    q.arc(m, x, c, 0.8, 0.98, 0, 0.12);
    q.arc(m, x, c, 0.98, 1.12, 0, 0.18);
    for (const e of [-1, 1]) {
      q.box(m, x + e * 1 - 0.18, x + e * 1 + 0.18, drawn(PLATFORM), c - 0.14, 0, 0.14);
      q.box(m, x + e * 1 - 0.22, x + e * 1 + 0.22, c - 0.14, c + 0.02, 0, 0.2);
    }
    // garland with a head over the door
    q.detail(0.16, () => {
      for (const e of [-1, 1]) {
        festoon(q, m, Math.min(x + e * 0.3, x + e * 1.3), Math.max(x + e * 0.3, x + e * 1.3), 7.6, 0.09, 0.3, 0.13);
        rosette(q, m, x + e * 1.32, 7.6, 0.06, 0.17, 0.09);
        for (const [a, b, c, d] of [[1.32, 7.5, 1.38, 7.0], [1.3, 7.45, 1.18, 7.05], [0.42, 7.5, 0.55, 7.12], [0.36, 7.62, 0.86, 7.74], [1.24, 7.66, 0.9, 7.76]]) leaf(q, m, [x + e * a, b], [x + e * c, d], 0.26, 0.04, 0.09, e * 0.1);
      }
      mask(q, m, x, 7.35, 0.1, 0.62);
    });
    q.box(m, x - 1.45, x + 1.45, 7.86, 7.98, 0, 0.12);
    // round window with an iron rose in a square frame
    const y = 8.95;
    const n = 24;
    for (let i = 0; i < n; i++) {
      const [a, b] = [(i / n) * 2 * Math.PI, ((i + 1) / n) * 2 * Math.PI];
      const p1 = (r: number, t: number, z: number): V3 => [x + Math.cos(t) * r, y + Math.sin(t) * r, z];
      q.tri('glass#3b4644', p1(0, 0, -0.3), p1(0.52, a, -0.3), p1(0.52, b, -0.3));
      // wall between the round light and the square hole behind it
      q.quad(m, p1(0.5, a, 0.02), p1(0.72, a, 0.02), p1(0.72, b, 0.02), p1(0.5, b, 0.02));
      q.quad(m, p1(0.5, a, -0.3), p1(0.5, a, 0.02), p1(0.5, b, 0.02), p1(0.5, b, -0.3), 0.85);
    }
    q.arc(m, x, y, 0.5, 0.62, 0.02, 0.1, 0, Math.PI * 2);
    q.arc(m, x, y, 0.62, 0.74, 0.02, 0.06, 0, Math.PI * 2);
    q.detail(0.05, () => {
      q.arc(IRON, x, y, 0.11, 0.15, -0.26, -0.22, 0, Math.PI * 2);
      for (let i = 0; i < 8; i++) { const a = (i / 8) * 2 * Math.PI; q.arc(IRON, x + Math.cos(a) * 0.3, y + Math.sin(a) * 0.3, 0.12, 0.145, -0.26, -0.23, 0, Math.PI * 2); q.limb(IRON, [x + Math.cos(a) * 0.13, y + Math.sin(a) * 0.13, -0.24], [x + Math.cos(a) * 0.5, y + Math.sin(a) * 0.5, -0.24], 0.014, 0.014, 4); }
    });
    q.surround(m, { x, w: 1.9, lo: 8.12, hi: 9.78 }, 0, 0.16, 0.08, 0);
  }
  for (const x of sides) twinBay(q, x);

  // great arched windows of the first floor between half columns of red marble
  for (const x of [-D, 0, D]) {
    q.flat(WOOD, x - 0.85, x + 0.85, L.floor, L.main, -0.03);
    crossPanes(q, x, 1.7, L.main, 14.7, 15.95, -0.34);
    q.box(m, x - 0.85, x + 0.85, 14.6, 14.78, -0.33, -0.05);
    q.box(m, x - 0.09, x + 0.09, L.main, 15.95, -0.33, -0.12);
    corbel(q, m, x, 14.8, 15.9, -0.1, 0.12, 0.17);
    q.box(m, x - 1.5, x + 1.5, 15.95, 16.2, -0.33, 0.12);
    q.pane({ x, w: 1.7, lo: 16.2, hi: 17.05, arch: true }, -0.34, WOOD, 1, 1, 0.08, GLASS);
    for (const [a, b, d] of [[0.85, 1.0, 0.1], [1.0, 1.24, 0.18], [1.24, 1.42, 0.12], [1.42, 1.56, 0.2]]) q.arc(m, x, 16.2, a, b, 0, d);
    q.detail(0.09, () => { for (let i = 0; i < 19; i++) { const a = ((i + 0.5) / 19) * Math.PI; q.ball(m, [x + Math.cos(a) * 1.12, 16.2 + Math.sin(a) * 1.12, 0.18], [0.075, 0.075, 0.05], 5); } });
    corbel(q, m, x, 17.15, 17.94, 0, 0.36, 0.34);
    q.detail(0.15, () => mask(q, m, x, 17.62, 0.3, 0.44));
    for (const e of [-1, 1]) {
      const c = x + e * 1.08;
      q.box(m, c - 0.2, c + 0.2, L.floor, 13.15, 0, 0.3);
      q.lathe('marble#a97863', [[0.13, 13.15], [0.15, 13.25], [0.12, 13.32], [0.115, 14.6], [0.1, 15.6]], c, 0.12, 12, -Math.PI / 2, Math.PI / 2);
      q.box(m, c - 0.15, c + 0.15, 15.6, 15.95, 0, 0.26);
      q.detail(0.1, () => rosette(q, m, c, 15.77, 0.26, 0.11, 0.05));
      q.box(m, x + e * 1.42 - 0.13, x + e * 1.42 + 0.13, L.floor, 15.95, 0, 0.1);
    }
  }
  // two broad windows at the sides: stone cross and gable
  for (const x of sides) {
    crossPanes(q, x, 1.5, 12.5, 14.6, 15.5, -0.32);
    q.box(m, x - 0.75, x + 0.75, 14.5, 14.7, -0.31, 0);
    q.box(m, x - 0.08, x + 0.08, 12.5, 14.5, -0.31, -0.04);
    corbel(q, m, x, 14.7, 15.5, -0.1, 0.12, 0.17);
    q.surround(m, { x, w: 1.5, lo: 12.5, hi: 15.5 }, 0, 0.24, 0.1, 0.14);
    for (const e of [-1, 1]) corbel(q, m, x + e * 1.05, 15.45, 16, 0, 0.32, 0.24);
    q.box(m, x - 0.9, x + 0.9, 15.74, 16, 0, 0.1);
    q.hood(m, x, 1.28, 16, 0, 1, 0.44, 0.78);
  }
  // upper windows between little consoles, ears at the foot, gable over a dark tablet
  for (const x of [...sides, -D, 0, D]) {
    crossPanes(q, x, UPPER.w, UPPER.lo, 20.55, 21.2);
    q.box(m, x - 0.66, x + 0.66, 20.45, 20.65, -0.31, -0.03);
    corbel(q, m, x, 20.65, 21.2, -0.1, 0.12, 0.15);
    q.surround(m, { x, w: UPPER.w, lo: UPPER.lo, hi: 21.2 }, 0, 0.18, 0.09, 0);
    for (const e of [-1, 1]) {
      q.box(m, x + e * 0.96 - 0.11, x + e * 0.96 + 0.11, 19.35, 21.2, 0, 0.12);
      corbel(q, m, x + e * 0.96, 20.5, 20.85, 0.12, 0.12, 0.2);
      corbel(q, m, x + e * 0.96, 19.12, 19.42, 0, 0.24, 0.2);
      corbel(q, m, x + e * 1.14, 21.15, 21.6, 0, 0.26, 0.2);
      q.detail(0.14, () => rosette(q, m, x + e * 1.2, 19.5, 0.02, 0.18, 0.08));
    }
    q.box(m, x - 0.92, x + 0.92, 21.3, 21.6, 0, 0.1);
    q.flat('#8d6f5c', x - 0.32, x + 0.32, 21.38, 21.5, 0.11);
    q.hood(m, x, 1.16, 21.6, 0, 1, 0.34, 0.5);
  }
  // pilasters of the wall's end, in both storeys
  for (const e of [-1, 1]) {
    pilaster(q, e * 13.72, 0.72, L.main, L.order, 0.14);
    pilaster(q, e * 13.72, 0.7, L.upper, L.beam, 0.12);
    q.box(m, e * 13.72 - 0.42, e * 13.72 + 0.42, L.floor, L.main, 0, 0.2);
  }
  const o = new Part();
  o.run([[-W, 0], [W, 0]], [[0, L.main - 0.2], [0.09, L.main - 0.15], [0.1, L.main - 0.02], [0, L.main + 0.02]], m);
  middleCornice(o, [[-W, 0], [W, 0]]);
  q.add(o, 0, 0, 0);
  return q;
}

/** side wall towards the wing */
function flank(p: Part) {
  p.on([-W, -2.4], [-W, Z], (q, l) => {
    const x = 1.75;
    storeys(q, l, { arch: [x], cellar: [], pil: [4.35] });
    middleCornice(q, [[0, 0], [l, 0]]);
    q.run([[0, 0], [l, 0]], [[0, L.string - 0.03], [0.08, L.string], [0.1, L.string + 0.12], [0.05, L.string + 0.16], [0.05, L.string + 0.26], [0.13, L.string + 0.3], [0.13, L.mezz], [0, L.mezz + 0.02]], PALE);
    q.run([[0, 0], [l, 0]], [[0, L.sill], [0.09, L.sill + 0.04], [0.14, L.sill + 0.14], [0.14, L.sill + 0.24], [0, L.ground]], PALE);
  });
}

/** beam over the great columns: eggs, red coffers, green medallions between lions' heads */
function entablature(p: Part) {
  const y = L.beam;
  const o: Array<[number, number, Mat]> = [[-0.4, 0, WALL], [0, 0, WALL], [0, 0.44, RED], [0.05, 0.47, OCHRE], [0.05, 0.6, OCHRE], [0, 0.64, WALL], [0, 1.2, RED], [0.05, 1.24, RED], [0.05, 1.5, '#d9d3bb'], [0.94, 1.62, WALL], [0.98, 1.64, WALL], [0.98, 1.92, WALL], [1.12, 2.14, WALL], [1.12, 2.26, DARK], [0, 2.32, DARK]];
  p.run(EDGE, o.map(([d, h]): Pt2 => [d, y + h]), o.slice(0, -1).map((q) => q[2]));
  eggs(p, EDGE, y + 0.535, 0.05);
  along(p, EDGE, (q, l) => {
    if (l < 0.6) return;
    const n = Math.max(1, Math.round(l / 2.05));
    const s = l / n;
    // soffit seen from below
    const under = (u: number, t: number): V3 => [u, y + 1.5 + ((t - 0.05) / 0.89) * 0.12 - 0.012, t];
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) * s;
      q.detail(0.15, () => {
        mask(q, OCHRE, x, y + 1.42, 0.06, 0.36, true);
        for (const e of [-1, 1]) for (const t of [0.42, 0.72]) for (const d of [0.32, 0.64]) {
          if (d * 1 > s / 2 - 0.1) continue;
          const c = Array.from({ length: 8 }, (_, k): Pt2 => [x + e * d + Math.cos((k / 8) * 2 * Math.PI) * 0.13, t - Math.sin((k / 8) * 2 * Math.PI) * 0.085]);
          for (let k = 1; k + 1 < 8; k++) q.tri('#4f6b52', under(...c[0]), under(...c[k]), under(...c[k + 1]));
        }
        // seams of the red tiles
        for (let k = 0; k < Math.round(s / 0.3); k++) q.box('#5c241b', x - s / 2 + k * 0.3, x - s / 2 + k * 0.3 + 0.012, y + 1.25, y + 1.49, 0.05, 0.056);
      });
    }
  });
  // underside between wall and columns, sunk fields with a gilt rim
  const deck: Pt2[] = [[-W, -2.4], ...EDGE.slice(1, -1), [W, -2.4]];
  level(p, WALL, deck, y + 0.01, false, 1.4);
  level(p, '#6f7a75', deck, L.ledge, true);
  for (const x of [-4.05, 0, 4.05]) {
    const f = (a: number, b: number, c: number, d: number, m: Mat, k: number) => p.quad(m, [x + a, y - k, c], [x + b, y - k, c], [x + b, y - k, d], [x + a, y - k, d]);
    f(-0.95, 0.95, Z + 0.45, Z + 1.35, RED, 0.004);
    f(-0.85, 0.85, Z + 0.55, Z + 1.25, OCHRE, 0.008);
    f(-0.7, 0.7, Z + 0.68, Z + 1.12, WALL, 0.012);
  }
}

/** attic with its windows, close behind the white women */
const ATTIC = 3.6;
const A = 13.4;
function atticWall(p: Part) {
  const q = new Part();
  const axes = [-9.75, ...[-4.05, 0, 4.05].flatMap((x) => [x - 0.74, x + 0.74]), 9.75];
  q.wall(WALL, -A, A, L.ledge - 0.3, 28.3, axes.map((x): Win => ({ x, ...LOFT, arch: true })), 0, 0.34);
  for (const x of axes) loftWindow(q, x);
  const strips = (y: number, h: number, r: number) => [-A, ...axes].forEach((x, i) => painted(q, i ? x + r : x, i < axes.length ? axes[i] - r : A, y, h, 0));
  strips(L.eaves - 0.12, 0.17, 0.14);
  for (const x of [-12.7, 12.7]) q.box(WALL, x - 0.5, x + 0.5, L.ledge, 28.2, 0, 0.14);
  p.add(q, 0, 0, ATTIC);
  for (const s of [-1, 1]) p.on(s < 0 ? [-A, -7.6] : [A, ATTIC], s < 0 ? [-A, ATTIC] : [A, -7.6], (f, l) => {
    f.flat(WALL, 0, l, L.ledge - 0.4, 28.3, 0);
    painted(f, 0, l, L.eaves - 0.12, 0.17, 0);
    for (const x of [0.5, l / 2, l - 0.5]) f.box(WALL, x - 0.4, x + 0.4, L.ledge, 28.2, 0, 0.12);
  });
}

/** cornice that breaks forward over each of the six women, plinth and balustrade of the terrace; real heights */
export const TERRACE = 30.3;
function crownOf(p: Part) {
  const ledge = 25.7;
  for (const x of [2.01, 6.02, 7.56].flatMap((c) => [-c, c])) {
    p.box(PALE, x - 0.46, x + 0.46, ledge, 25.95, 3.95, 4.9, true);
    // basket on the head, then the block it carries
    p.lathe(PALE, [[0.2, 27.86], [0.24, 27.9], [0.24, 27.97], [0.33, 28.12]], x, 4.42, 16);
    p.box(WALL, x - 0.4, x + 0.4, 28.1, 28.32, ATTIC, 4.88, true);
  }
  for (const x of [-11.6, 11.6]) p.box(PALE, x - 0.55, x + 0.55, ledge, 25.95, 3.75, 4.75, true);
  for (const s of [-1, 1]) p.box(PALE, s * FLANK[0] - 0.42, s * FLANK[0] + 0.42, ledge, 25.95, 0.9, 1.9, true);
  const y = 28.12;
  const right: Pt2[] = [[1.52, ATTIC], [1.52, 4.9], [2.5, 4.9], [2.5, ATTIC], [5.53, ATTIC], [5.53, 4.9], [8.05, 4.9], [8.05, ATTIC], [12.15, ATTIC], [12.15, ATTIC + 0.25], [A, ATTIC + 0.25], [A, -7.6]];
  const path: Pt2[] = [...right.map(([x, d]): Pt2 => [-x, d]).reverse(), ...right];
  p.run(path, [[-0.3, y + 0.1], [0, y + 0.1], [0.03, y + 0.12], [0.03, y + 0.24], [0.1, y + 0.28], [0.14, y + 0.36], [0.44, y + 0.44], [0.47, y + 0.46], [0.47, y + 0.62], [0.58, y + 0.72], [0.62, y + 0.82], [0.62, y + 0.9], [0, y + 0.94]], [WALL, WALL, OCHRE, WALL, WALL, WALL, WALL, WALL, WALL, WALL, WALL, DARK]);
  eggs(p, path, y + 0.18, 0.03, 0.11);
  level(p, WALL, path, y + 0.11, false, 0.9);
  level(p, '#7f8984', path, y + 0.93, true);
  const rail: Pt2[] = [[-12.9, -7.4], [-12.9, 2.75], [12.9, 2.75], [12.9, -7.4]];
  p.run(rail, [[0.2, y + 0.9], [0.2, y + 1.1], [0.12, y + 1.16], [0.12, TERRACE - 0.14], [0.2, TERRACE - 0.08], [0.2, TERRACE], [-0.25, TERRACE + 0.02]], PALE);
  parapet(p, rail, TERRACE, 1.0, PALE, 0.52, 2.87);
  for (const x of [-11.4, 11.4]) {
    p.limb('metal#55595a', [x, TERRACE + 1, 2.75], [x, 38.4, 2.75], 0.05, 0.03, 8);
    p.ball(GILT, [x, 38.45, 2.75], 0.09, 8);
  }
}

export function portico(): Part {
  const p = new Part();
  p.add(wall(), 0, 0, Z);
  const side = new Part();
  flank(side);
  for (const [x, z] of COLS) {
    const back = x > 10 ? Z : Z + 0.9;
    banded(side, -x, z, LOWER, L.corbel - 0.24, 0.62, -0.2, back);
    side.box(PALE, -x - 0.76, -x + 0.76, L.floor, HIGHER - 0.23, z - 0.72, z + 0.72, true);
    side.box(PALE, -x - 0.82, -x + 0.82, HIGHER - 0.23, HIGHER, z - 0.78, z + 0.78, true);
    column(side, -x, z, HIGHER, L.beam, 0.5, { shaft: SHAFT, cap: PALE });
    // rough pilaster on the wall behind
    blocks(side, -x - 0.5, -x + 0.5, LOWER, L.corbel - 0.3, Z, [], { h: 0.58, d: 0.16, len: 2 });
  }
  const [x, z] = FLANK;
  banded(side, -x, z, LOWER, L.corbel - 0.24, 0.62, 0, 0.55);
  side.box(PALE, -x - 0.76, -x + 0.76, L.floor, HIGHER - 0.23, z - 0.76, z + 0.76, true);
  side.box(PALE, -x - 0.82, -x + 0.82, HIGHER - 0.23, HIGHER, z - 0.82, z + 0.82, true);
  column(side, -x, z, HIGHER, L.beam, 0.5, { shaft: SHAFT, cap: PALE });
  p.add(side, 0, 0, 0);
  p.add(mirrored(side), 0, 0, 0);

  lowerCornice(p, EDGE);
  const deck: Pt2[] = [[-W, -2.4], ...EDGE.slice(1, -1), [W, -2.4]];
  level(p, '#cfc8b8', deck, L.corbel - 0.23, false, 1.5);
  level(p, '#bdb6a6', deck, L.floor, true);
  // balustrades of the balconies; the middle piers carry statues
  for (const c of [-4.05, 0, 4.05]) {
    const [a, b] = [c - 1.24, c + 1.24];
    p.balustrade(PALE, a, c - 0.36, L.floor, 0.98, 4.72, 0.29, 0.28);
    p.balustrade(PALE, c + 0.36, b, L.floor, 0.98, 4.72, 0.29, 0.28);
    p.box(PALE, c - 0.36, c + 0.36, L.floor, 12.55, 4.35, 5.05, true);
    p.box(PALE, c - 0.41, c + 0.41, 12.45, 12.58, 4.3, 5.1, true);
  }
  for (const s of [-1, 1]) p.balustrade(PALE, s * 9.58 - 1.24, s * 9.58 + 1.24, L.floor, 0.98, 3.85, 0.29, 0.28);
  entablature(p);
  atticWall(p);
  // tablets with the names of the builders on the pedestals
  for (const c of [-2.01, 2.01]) p.box('#cfc7b5', c - 0.5, c + 0.5, drawn(3.36), drawn(3.72), 5.1, 5.13);

  raise(p);
  crownOf(p);
  return p;
}

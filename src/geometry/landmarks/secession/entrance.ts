import type { Pt2 } from '../../../types';
import { offset, Part, type V3 } from '../../heroes/iconicKit';
import { carve, scroll, visage, type Strand } from '../../heroes/hofburgOrnament';
import { shape, stroke } from '../../heroes/ringOrnament';
import { GOLD, LEAD, WHITE, Y } from './plan';
import { crown, letters, moved, pierced, rnd, SLIM, stems, teeth } from './relief';

/** The entrance: block with the motto and its gilt garland, niche with the gorgons, green doors, steps, two planters of mosaic on turtles, strips of garden. */
const BACK = -1.3;
const FACE = -0.28;
const HALF = 4.6;
const GREEN = '#22382f';

/** block over the niche */
function motto(p: Part) {
  const ring: Pt2[] = [[-HALF, -2.3], [-HALF, FACE], [HALF, FACE], [HALF, -2.3]];
  p.run(ring, [[-0.02, 9.3], [-0.02, Y.soffit], [0, Y.soffit], [0, 10.18], [0.05, 10.2], [0.05, 10.26], [0.02, 10.28], [0.02, 10.32], [0.07, 10.34], [0.07, 10.4], [0, 10.43], [0, 11.86], [0.22, 11.88], [0.22, 11.94], [0.28, 11.95], [0.28, 12.18], [0, Y.motto]], WHITE);
  p.volume([[-HALF, -2.3], [-HALF, FACE], [HALF, FACE], [HALF, -2.3]], 12.1, Y.motto, LEAD, null);
  const o = offset(ring, 0.29, false);
  for (let i = 0; i < 3; i++) p.on(o[i], o[i + 1], (q, l) => teeth(q, 0, l, Y.motto + 0.02, 0.01));
  // soffit with five sunk fields and their lamps
  p.quad(WHITE, [-2.66, Y.soffit, BACK], [2.66, Y.soffit, BACK], [2.66, Y.soffit, FACE], [-2.66, Y.soffit, FACE], 0.9);
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 0.86;
    const [y, a, b] = [Y.soffit - 0.004, BACK + 0.15, FACE - 0.16];
    p.quad('#d2cfc4', [x - 0.3, y, a], [x + 0.3, y, a], [x + 0.3, y, b], [x - 0.3, y, b], 0.9);
    p.lathe('lamp#fff1d0', [[0, y - 0.03], [0.07, y - 0.03]], x, b - 0.12, 12);
    p.lathe(LEAD, [[0.07, y - 0.035], [0.1, y - 0.035], [0.1, y]], x, b - 0.12, 14);
  }
  letters(p, GOLD, 'DER·ZEIT·IHRE·KVNST·', 0, 11.18, 0.255, FACE, 0.07, 3.72);
  letters(p, GOLD, 'DER·KVNST·IHRE·FREIHEIT·', 0, 10.85, 0.255, FACE, 0.07, 4.36);
  // garland: a gilt snake winds under the cornice, bows stand out from the wall, loops hang between them
  const garland = (q: Part, l: number, corner: boolean) => {
    const list: Strand[] = [];
    const n = Math.round(l / 1.84);
    const step = l / n;
    for (let i = 0; i < n; i++) {
      const c = (i + 0.5) * step;
      const u = (t: number, y: number, z: number): V3 => [c + t * step, 11.74 + y, z];
      for (const s of [-1, 1]) {
        list.push({ pts: [u(s * 0.37, 0.03, 0.1), u(s * 0.3, -0.07, 0.12), u(s * 0.22, 0.06, 0.07), u(s * 0.12, 0.09, 0.05), u(s * 0.07, 0.02, 0.06)], r: [0.02, 0.032, 0.026, 0.022, 0.014], n: 7 });
        list.push({ pts: [u(s * 0.03, 0.05, 0.05), u(s * 0.09, 0.04, 0.09), u(s * 0.115, -0.1, 0.1), u(s * 0.07, -0.2, 0.08), u(s * 0.025, -0.14, 0.06), u(s * 0.012, -0.04, 0.06), u(s * 0.03, -0.19, 0.06)], r: [0.014, 0.021, 0.023, 0.021, 0.016, 0.013, 0.008], n: 7 });
        for (const k of [0.19, 0.26]) q.ball(GOLD, u(s * k, -0.14, 0.02), [0.018, 0.026, 0.018], 6);
      }
    }
    for (let i = corner ? 0 : 1; i <= (corner ? n : n - 1); i++) {
      const c = i * step;
      const u = (x: number, y: number, z: number): V3 => [c + x, 11.74 + y, z];
      list.push({ pts: [u(-0.27, 0.05, 0.06), u(-0.2, -0.05, 0.12), u(-0.17, -0.08, 0.3), u(-0.08, -0.05, 0.42), u(0.08, -0.05, 0.42), u(0.17, -0.08, 0.3), u(0.2, -0.05, 0.12), u(0.27, 0.05, 0.06)], r: [0.02, 0.036, 0.034, 0.043, 0.043, 0.034, 0.036, 0.02], n: 8 });
      for (const s of [-1, 1]) list.push(scroll(c + s * 0.26, 11.7, 0.1, 0.09, s > 0 ? Math.PI : 0, s * 1.1, 0.034));
    }
    q.curve(() => carve(q, GOLD, list, corner ? 2 : 1));
  };
  p.on([-HALF, FACE], [HALF, FACE], (q, l) => garland(q, l, true));
  for (const s of [-1, 1]) p.on(s > 0 ? [HALF, FACE] : [-HALF, -2.15], s > 0 ? [HALF, -2.15] : [-HALF, FACE], (q, l) => garland(q, l, false));
}

/** heads of the gorgons with their snakes; positions as on the panel, 0.72 m apart */
function gorgons(q: Part, z: number) {
  const list: Strand[] = [];
  const face: Strand[] = [];
  for (const k of [-1, 0, 1]) {
    const x = k * 0.72;
    face.push(...visage(x, 7.72, z, 0.23));
    for (const s of [-1, 1]) {
      const P = (a: number, b: number, c = 0.07): V3 => [x + s * a, 7.72 + b, z + c];
      // wings on the temples
      face.push({ pts: [P(0.14, 0.16), P(0.25, 0.2, 0.05), P(0.33, 0.17, 0.02)], r: [0.035, 0.05, 0.02], n: 8 });
      face.push({ pts: [P(0.15, 0.09), P(0.24, 0.1, 0.05), P(0.31, 0.06, 0.02)], r: [0.03, 0.04, 0.015], n: 8 });
      for (let i = 0; i < 4; i++) face.push(scroll(x + s * (0.18 + 0.02 * (i % 2)), 7.86 - 0.07 * i, z + 0.08, 0.04, s > 0 ? 0 : Math.PI, s * 1.2, 0.018));
      const last = k * s > 0;
      list.push({ pts: last
        ? [P(0.17, 0.02, 0.1), P(0.24, -0.1, 0.09), P(0.17, -0.2, 0.09), P(0.2, -0.34, 0.1), P(0.33, -0.42, 0.09), P(0.34, -0.52, 0.09), P(0.2, -0.56, 0.1), P(0.02, -0.52, 0.12), P(-0.14, -0.55, 0.14), P(-0.26, -0.5, 0.16), P(-0.34, -0.54, 0.17)]
        : [P(0.17, 0.02, 0.1), P(0.26, -0.08, 0.09), P(0.19, -0.18, 0.09), P(0.17, -0.3, 0.1), P(0.27, -0.4, 0.1), P(0.36, -0.36, 0.11), P(0.4, -0.45, 0.11), P(0.33, -0.5, 0.12)],
      r: last ? [0.022, 0.03, 0.034, 0.036, 0.036, 0.036, 0.034, 0.032, 0.028, 0.03, 0.006] : [0.022, 0.03, 0.034, 0.034, 0.032, 0.028, 0.03, 0.006], n: 8 });
    }
  }
  q.curve(() => { carve(q, WHITE, face, 2); carve(q, '#e6e3d9', list, 3); });
}

function niche(p: Part) {
  // the panel narrows a little upward; the gilt crown runs round it and on over the side walls
  pierced(p, WHITE, -2.62, 2.62, 1.9, Y.soffit, BACK, [{ x0: -0.8, x1: 0.8, y0: 1.9, y1: 4.64, d: 0.1, back: null }]);
  crown(p, -2.62, -1.42, 7.0, Y.soffit, BACK, true);
  crown(p, 1.42, 2.62, 7.0, Y.soffit, BACK, true);
  crown(p, -1.42, 1.42, 8.3, Y.soffit, BACK, true);
  const line = '#a3925a';
  stems(p, SLIM, -2.2, -1.72, 4.45, 7.0, BACK, line, 0.026);
  stems(p, SLIM, 2.2, 1.72, 4.45, 7.0, BACK, line, 0.026);
  for (const s of [-1, 1]) for (const [x, y, a] of [[2.02, 4.72, 1.9], [1.8, 4.6, 0.6]]) for (const t of [0, 0.75]) {
    const g = a + t;
    const at = (r: number, u: number): Pt2 => [s * (x + Math.cos(g) * r - Math.sin(g) * u), y + Math.sin(g) * r + Math.cos(g) * u];
    shape(p, '#c6a03a', [at(0, 0), at(0.09, -0.045), at(0.2, 0), at(0.09, 0.045)], BACK + 0.014);
  }
  const z = BACK + 0.14;
  const slab: Pt2[] = [[-1.66, 1.9], [-0.8, 1.9], [-0.8, 5.55], [0.8, 5.55], [0.8, 1.9], [1.66, 1.9], [1.62, 4.7], [1.45, 8.3], [-1.45, 8.3], [-1.62, 4.7]];
  shape(p, WHITE, slab, z);
  for (const s of [-1, 1]) for (const [a, b] of [[[1.66, 1.9], [1.62, 4.7]], [[1.62, 4.7], [1.45, 8.3]]]) {
    const [u, v]: V3[][] = [[[s * a[0], a[1], z], [s * a[0], a[1], BACK]], [[s * b[0], b[1], z], [s * b[0], b[1], BACK]]];
    s > 0 ? p.quad(WHITE, u[0], u[1], v[1], v[0]) : p.quad(WHITE, u[1], u[0], v[0], v[1]);
  }
  p.box(WHITE, -1.5, 1.5, 8.05, 8.3, BACK, z + 0.05);
  p.box(WHITE, -1.47, 1.47, 8.0, 8.05, BACK, z + 0.02);
  // fluted strips hang down behind the heads, the outer pair reaches the door
  for (const [x, y0] of [[-1.05, 5.5], [-0.52, 6.62], [-0.25, 6.62], [0.25, 6.62], [0.52, 6.62], [1.05, 5.5]]) {
    p.box('#d8d5ca', x - 0.05, x + 0.05, y0, 7.95, z, z + 0.012);
    for (const k of [-0.035, 0, 0.035]) p.box(WHITE, x + k - 0.01, x + k + 0.01, y0, 7.95, z + 0.01, z + 0.03);
    for (let i = 0; i < 5; i++) p.box('#8c897d', x - 0.055, x + 0.055, 7.62 + i * 0.05, 7.64 + i * 0.05, z + 0.02, z + 0.042);
  }
  for (const [s, x] of [['MALEREI', -0.86], ['ARCHITEKTVR', 0.0], ['PLASTIK', 0.88]] as const) letters(p, GOLD, s, x, 7.16, 0.16, z, 0.025, x ? 0.68 : 0.92);
  gorgons(p, z);
  // lintel, light over the door with its two grilles, gilt masks at its sides, salamanders on the jambs
  p.box(WHITE, -0.95, 0.95, 5.55, 5.72, z - 0.1, z + 0.1, true);
  p.box(WHITE, -0.9, 0.9, 5.72, 5.95, z - 0.1, z + 0.05, true);
  for (const s of [-1, 1]) p.box(WHITE, Math.min(s * 0.62, s * 0.88), Math.max(s * 0.62, s * 0.88), 4.86, 5.55, z - 0.2, z + 0.04, true);
  p.pane({ x: 0, w: 1.24, lo: 4.86, hi: 5.52 }, z - 0.12, '#2b2f2c', 1, 1, 0.03, '#2c363a');
  p.detail(0.03, () => {
    for (const c of [-0.31, 0.31]) {
      for (let k = -2; k <= 2; k++) p.limb('#8f8f86', [c + k * 0.032, 4.88, z - 0.05], [c + k * 0.032, k % 2 ? 5.42 : 5.5, z - 0.05], 0.005, 0.005, 5);
      for (const y of [4.98, 5.34]) stroke(p, '#a9a79b', [[c - 0.1, y + 0.05], [c - 0.08, y], [c + 0.08, y], [c + 0.1, y + 0.05]], 0.014, z - 0.04, 3);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) p.ball(GOLD, [c - 0.048 + i * 0.032, 5.06 + j * 0.055, z - 0.045], 0.009, 6);
    }
  });
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) p.curve(() => carve(p, GOLD, visage(s * 0.75, 4.98 + i * 0.21, z + 0.03, 0.085), 1));
    const P = (a: number, b: number, c = 0.05): V3 => [s * (1.07 + a), b, z + c];
    p.curve(() => carve(p, WHITE, [
      scroll(s * 1.17, 6.18, z + 0.03, 0.075, s > 0 ? Math.PI : 0, s * 1.4, 0.016, [[s * 1.1, 5.2, z + 0.03], [s * 1.1, 5.9, z + 0.03]]),
      { pts: [P(0.0, 5.34), P(0.02, 5.24, 0.09), P(-0.03, 5.12, 0.09), P(0.04, 5.0, 0.09), P(0.0, 4.88, 0.08), P(0.08, 4.78, 0.06), P(0.03, 4.7, 0.05), P(-0.05, 4.76, 0.04)], r: [0.02, 0.055, 0.05, 0.06, 0.05, 0.035, 0.022, 0.005], n: 9 },
      ...[[5.2, 1], [5.16, -1], [4.96, 1], [4.93, -1]].map(([y, e]) => ({ pts: [P(0, y, 0.08), P(e * 0.09, y + 0.05, 0.07), P(e * 0.12, y + 0.14, 0.05), P(e * 0.16, y + 0.17, 0.04)], r: [0.026, 0.02, 0.015, 0.004], n: 7 } as Strand)),
    ], 2));
    for (let i = 0; i < 3; i++) p.box('#6f6d64', s * 1.05 - 0.06, s * 1.05 + 0.06, 5.86 + i * 0.05, 5.89 + i * 0.05, z, z + 0.05);
  }
  // doors: outer leaves folded back against the wall with their bills, inner ones of small panes
  p.box(GREEN, -0.9, 0.9, 4.62, 4.84, z - 0.3, z + 0.1, true);
  p.box(LEAD, -0.95, 0.95, 4.84, 4.87, z - 0.3, z + 0.15, true);
  p.flat('#20282a', -0.85, 0.85, Y.sill, 5.0, BACK - 0.55);
  for (const s of [-1, 1]) p.box(GREEN, Math.min(s * 0.78, s * 0.82), Math.max(s * 0.78, s * 0.82), Y.sill, 4.62, BACK - 0.55, z + 0.02, true);
  p.quad('#b9a596', [-0.8, Y.sill, z], [0.8, Y.sill, z], [0.8, Y.sill, BACK - 0.55], [-0.8, Y.sill, BACK - 0.55]);
  for (const s of [-1, 1]) {
    const [a, b] = s > 0 ? [0.01, 0.77] : [-0.77, -0.01];
    const d = BACK - 0.4;
    p.box('#33221a', a, b, Y.sill, Y.sill + 0.42, d, d + 0.06, true);
    const o = { x: (a + b) / 2, w: b - a, lo: Y.sill + 0.42, hi: 4.64 };
    p.pane(o, d, '#33221a', 3, 7, 0.045, '#4b4334');
    p.ball('metal#d8d6cc', [s * 0.09, 3.36, d + 0.1], 0.035, 10);
    const [c, e] = s > 0 ? [0.8, 1.6] : [-1.6, -0.8];
    p.box(GREEN, c, e, Y.sill, 4.66, z, z + 0.06, true);
    p.box('#2c4a3e', c + 0.12, e - 0.12, 4.15, 4.52, z + 0.05, z + 0.075);
    p.box('#2c4a3e', c + 0.16, e - 0.16, 4.03, 4.09, z + 0.05, z + 0.1);
    p.box('#f3f2ec', c + 0.2, e - 0.2, 2.55, 3.93, z + 0.05, z + 0.08);
    for (let i = 0; i < 14; i++) p.flat('#8f9090', c + 0.25, c + 0.3 + (i % 5 === 4 ? 0 : 0.24 * (0.4 + rnd(i, s))), 3.8 - i * 0.05, 3.81 - i * 0.05, z + 0.082);
    p.limb('metal#d8d6cc', [s * 1.52, 3.25, z + 0.1], [s * 1.42, 3.25, z + 0.1], 0.012, 0.012, 6);
    // side of the niche: crown and stems turn the corner, a pier with a rolled head stands before the slit of light
    p.on(s > 0 ? [2.62, BACK] : [-2.62, -0.3], s > 0 ? [2.62, -0.3] : [-2.62, BACK], (q, l) => {
      const at = (u: number) => (s > 0 ? l - u : u);
      const span = (u: number, v: number): Pt2 => [Math.min(at(u), at(v)), Math.max(at(u), at(v))];
      crown(q, ...span(0, l), 8.3, 9.0, 0, true);
      crown(q, ...span(0, 0.4), Y.crown, 8.3, 0, true);
      stems(q, SLIM, ...span(0.05, 0.36), 4.52, Y.crown, 0, line, 0.022);
      const [c, e] = span(0.46, 0.98);
      q.box(WHITE, c, e, 3.0, 8.0, 0, 0.12);
      q.run([[c, 0.0], [e, 0.0]], [[0.12, 7.9], [0.2, 7.95], [0.27, 8.05], [0.28, 8.2], [0.2, 8.3], [0, 8.32]], WHITE);
      q.box('#2d3437', (c + e) / 2 - 0.1, (c + e) / 2 + 0.1, 4.1, 6.0, 0.1, 0.123);
      q.box(WHITE, ...span(0, l), Y.sill - 0.2, 3.0, 0, 0.16);
    });
  }
}

/** corner posts, steps with their strip of red marble, rails */
function stairs(p: Part) {
  const [n, rise, tread] = [15, 0.176, 0.215];
  const front = 2.32;
  for (let i = 0; i < n; i++) {
    const y = Y.sill - i * rise;
    const z = front + 0.42 - (n - 1 - i) * tread;
    const w = z < 0 ? 2.46 : i === n - 1 ? 3.2 : 2.84;
    const back = i ? z - tread - 0.03 : BACK + 0.1;
    for (const [a, b, m] of [[-w, -1.28, '#e8e3d6'], [1.28, w, '#e8e3d6'], [-1.28, 1.28, 'marble#cf9d88']] as const) p.box(m, a, b, y - rise - (i === n - 1 ? 0.6 : 0), y - 0.035, back, z - 0.025, i === n - 1);
    for (const [a, b, m] of [[-w, -1.28, '#efeadd'], [1.28, w, '#efeadd'], [-1.28, 1.28, 'marble#d6a892']] as const) p.box(m, a, b, y - 0.035, y, back, z, true);
  }
  for (const s of [-1, 1]) {
    const [a, b] = s > 0 ? [2.84, 4.78] : [-4.78, -2.84];
    p.run([[a, -0.2], [a, front], [b, front], [b, -0.2]], [[0.05, Y.ground], [0.05, 0.02], [0, 0.05], [0, 1.12], [0.04, 1.14], [0.04, 1.2], [0.01, 1.22], [0.01, 1.3], [0.06, 1.33], [0.06, 1.5]], WHITE);
    p.volume([[a - 0.06, -0.2], [b + 0.06, -0.2], [b + 0.06, front + 0.06], [a - 0.06, front + 0.06]], 1.4, 1.5, '#e4e0d4', null);
    p.limb('metal#9a9c9a', [s * 2.72, 3.0, -0.35], [s * 2.72, 1.62, 1.6], 0.022, 0.022, 7);
    for (const [y, z] of [[2.85, -0.14], [1.75, 1.42]]) p.limb('metal#9a9c9a', [s * 2.72, y, z], [s * 2.86, y - 0.12, z], 0.014, 0.014, 6);
    planter(p, s * 3.78, 1.5, 0.95, s);
  }
}

const BOWL: Pt2[] = [[0.3, 0.2], [0.55, 0.24], [0.76, 0.38], [0.89, 0.6], [0.945, 0.84], [0.955, 1.0]];
function planter(p: Part, x: number, y: number, z: number, seed: number) {
  const q = new Part();
  q.lathe('#4d4f52', BOWL.slice(0, 4), 0, 0, 40);
  q.lathe('#8b897e', BOWL.slice(3), 0, 0, 40);
  q.lathe('#7d7a70', [[0.955, 1.0], [0.985, 1.02], [0.985, 1.05], [0.965, 1.06], [0.965, 1.15], [0.985, 1.16]], 0, 0, 40);
  q.lathe('#4a4d50', [[0.985, 1.16], [1.03, 1.18], [1.03, 1.23], [0.92, 1.24], [0.9, 1.12], [0, 1.14]], 0, 0, 40);
  q.lathe('#4c3a2a', [[0.9, 1.15], [0, 1.18]], 0, 0, 20);
  const at = (u: number, v: number, d = 0): V3 => {
    let i = 0;
    while (i < BOWL.length - 2 && BOWL[i + 1][1] < v) i++;
    const [[r0, a], [r1, b]] = [BOWL[i], BOWL[i + 1]];
    const r = v > 1 ? 0.965 : r0 + ((r1 - r0) * (v - a)) / (b - a);
    return [Math.sin(u) * (r + d), v, Math.cos(u) * (r + d)];
  };
  // mosaic, stone by stone: band of blue and gold squares, blue spirals edged in gold and pale blue that run down into drops
  const stone = (m: string, u: number, v: number, s: number, turn: number, d = 0.006) => {
    const [c, n] = [Math.cos(turn) * s, Math.sin(turn) * s];
    const e = (a: number, b: number) => at(u + (a * c - b * n) / 0.94, v + a * n + b * c, d);
    q.quad(m, e(-1, -1), e(1, -1), e(1, 1), e(-1, 1));
  };
  const [BLUE, GOLDEN, PALE] = ['#1f2f6b', 'metal#dcb84c', '#a9c6cc'];
  q.detail(0.025, () => {
    for (let i = 0; i < 36; i++) for (let a = 0; a < 3; a++) for (let b = 0; b < 2; b++) stone(i % 2 ? BLUE : GOLDEN, ((i + (a + 0.5) / 3) / 36) * 2 * Math.PI, 1.083 + b * 0.044, 0.019, 0);
    const N = 17;
    for (let i = 0; i < N; i++) {
      const u = (i / N) * 2 * Math.PI;
      const put = (m: string, a: number, b: number, t: number, s = 0.0105) => stone(m, u + a / 0.94, 0.8 + b, s, t);
      for (const [m, d] of [[BLUE, 0], [GOLDEN, 0.022], [PALE, -0.022]] as const) for (let k = 0; k < 40; k++) {
        const t = k * 0.3 + 0.6;
        const r = 0.012 + 0.0105 * t + d * 0.5;
        if (r > 0.01) put(m, Math.cos(-t + 2.2) * r, Math.sin(-t + 2.2) * r, -t);
      }
      // tail of the spiral and the pale drop beside it
      for (let k = 0; k < 17; k++) {
        const v = -0.02 - k * 0.026;
        put(BLUE, -0.142 + 0.012 * Math.sin(k * 0.7) + k * 0.0012, v, 0.1, 0.012);
        put(GOLDEN, -0.12 + 0.012 * Math.sin(k * 0.7) + k * 0.0012, v, 0.1, 0.009);
      }
      const drop: Pt2[] = [[-0.07, -0.16], [0.08, -0.16], [0.085, -0.28], [0.05, -0.4], [0.015, -0.46], [-0.02, -0.42], [-0.06, -0.3]];
      const t = new Part();
      shape(t, '#aab3b2', drop, 0.005);
      q.add(moved(t, ([a, b, d]) => at(u + a / 0.94, 0.8 + b, d)), 0, 0, 0);
    }
  });
  // turtles of bronze under it
  for (let i = 0; i < 4; i++) {
    const t = new Part();
    const B = '#33352f';
    t.ball(B, [0, 0.13, 0], [0.2, 0.15, 0.26], 12);
    t.ball('#3f423a', [0, 0.17, 0], [0.13, 0.13, 0.18], 8);
    t.limb(B, [0, 0.12, 0.2], [0, 0.15, 0.36], 0.05, 0.045, 7);
    t.ball(B, [0, 0.16, 0.38], [0.055, 0.05, 0.07], 8);
    for (const a of [-1, 1]) for (const b of [-1, 1]) t.limb(B, [a * 0.13, 0.08, b * 0.15], [a * 0.25, 0.02, b * 0.21], 0.05, 0.035, 6);
    const g = Math.PI / 4 + (i * Math.PI) / 2;
    q.add(t, Math.sin(g) * 0.55, 0, Math.cos(g) * 0.55, g);
  }
  // clipped laurel on a bare stem
  q.limb('#5d5140', [0, 1.1, 0], [0.02, 2.15, 0], 0.035, 0.03, 7);
  leaves(q, 900, (i) => {
    const v = Math.acos(1 - (2 * (i + 0.5)) / 900);
    const u = i * 2.399963;
    const r = 0.72 * (0.86 + 0.13 * rnd(i, seed));
    return { at: [Math.sin(v) * Math.sin(u) * r, 2.75 + Math.cos(v) * r * 0.92, Math.sin(v) * Math.cos(u) * r], out: [Math.sin(v) * Math.sin(u), Math.cos(v) + 0.3, Math.sin(v) * Math.cos(u)] };
  }, 0.12);
  q.ball('#304c27', [0, 2.75, 0], [0.64, 0.59, 0.64], 14);
  p.add(q, x, y, z, seed);
}
/** loose foliage: single leaves, seen from both sides */
function leaves(q: Part, n: number, f: (i: number) => { at: V3; out: V3 }, l: number) {
  q.detail(0.07, () => {
    for (let i = 0; i < n; i++) {
      const { at: a, out } = f(i);
      const d: V3 = [out[0] + rnd(i, 1) - 0.5, out[1] + rnd(i, 2) - 0.5, out[2] + rnd(i, 3) - 0.5];
      const k = l / (Math.hypot(...d) || 1);
      const s: V3 = [d[2] * k * 0.24, (rnd(i, 4) - 0.5) * 0.06, -d[0] * k * 0.24];
      const m: V3 = [a[0] + d[0] * k * 0.5, a[1] + d[1] * k * 0.5, a[2] + d[2] * k * 0.5];
      const [e, b, c]: V3[] = [[a[0] + d[0] * k, a[1] + d[1] * k, a[2] + d[2] * k], [m[0] + s[0], m[1] + s[1], m[2] + s[2]], [m[0] - s[0], m[1] - s[1], m[2] - s[2]]];
      const g = ['#365a2b', '#42692f', '#2c4a26', '#4f7636'][i % 4];
      q.quad(g, a, b, e, c);
      q.quad(g, a, c, e, b, 0.8);
    }
  });
}

/** grass and clipped hedges before the cubes, railed cellar stairs at both sides */
function garden(p: Part) {
  for (const s of [-1, 1]) {
    const [a, b] = s > 0 ? [4.95, 13.0] : [-13.0, -4.95];
    p.box('#b9b5a9', a - 0.05, b + 0.05, -0.9, 0.0, -0.2, 2.15, true);
    p.box('#5f7c3c', a, b, -0.3, 0.03, -0.18, 2.08, true);
    p.box('#34522a', a + 0.06, b - 0.06, 0.0, 0.62, 1.42, 1.98, true);
    p.on([a, 2.1], [b, 2.1], (q, l) => q.railing('#2a2d2c', 0, l, 0.03, 0.5, 0, 0.1, 0.018));
    leaves(p, 1000, (i) => {
      const [u, v, w] = [rnd(i, 11 + s), rnd(i, 12), rnd(i, 13)];
      const x = a + 0.05 + (b - a - 0.1) * u;
      return i % 5 < 2 ? { at: [x, 0.61, 1.42 + 0.56 * v], out: [0, 1, 0] } : { at: [x, 0.05 + 0.57 * v, w < 0.75 ? 1.97 : 1.43], out: [0, 0.5, w < 0.75 ? 1 : -1] };
    }, 0.1);
    // wall and rail of the cellar stair
    const [c, e] = s > 0 ? [13.05, 15.0] : [-15.4, -13.05];
    const o = s > 0 ? e : c;
    p.box('#dcd8cc', Math.min(o, o - s * 0.18), Math.max(o, o - s * 0.18), -0.9, 0.42, -7.0, -0.5, true);
    p.on(s > 0 ? [o - 0.09, -0.5] : [o + 0.09, -7.0], s > 0 ? [o - 0.09, -7.0] : [o + 0.09, -0.5], (q, l) => q.railing('#eceae3', 0, l, 0.42, 0.85, 0, 0.12, 0.022));
    p.on([Math.min(c, e), -7.0], [Math.max(c, e), -7.0], (q, l) => { q.box('#dcd8cc', 0, l, -0.9, 0.42, -0.1, 0.1, true); q.railing('#eceae3', 0, l, 0.42, 0.85, 0, 0.12, 0.022); });
  }
}

/** white block with a dark plinth for the Mark Antony group, a kerb and low green round it */
function pedestal(p: Part) {
  const q = new Part();
  q.box('#a9a69c', -1.85, 1.85, 0.0, 0.3, -2.2, 2.2, true);
  q.box('#5d6b3c', -1.72, 1.72, 0.28, 0.34, -2.07, 2.07, true);
  q.box(WHITE, -1.32, 1.32, 0.3, 1.62, -1.7, 1.7, true);
  q.box('#33383a', -1.27, 1.27, 1.62, 1.75, -1.65, 1.65, true);
  leaves(q, 420, (i) => {
    const [u, v] = [rnd(i, 21), rnd(i, 22)];
    const side = i % 4;
    const [a, b] = side < 2 ? [-1.7 + 3.4 * u, (side ? 1 : -1) * (1.74 + 0.3 * v)] : [(side > 2 ? 1 : -1) * (1.36 + 0.32 * v), -2 + 4 * u];
    return { at: [a, 0.34 + 0.08 * rnd(i, 23), b], out: [0, 1, 0] };
  }, 0.12);
  p.add(q, 27.9, 0, -3.8, 0);
}

export function entrance(p: Part) {
  pedestal(p);
  motto(p);
  niche(p);
  stairs(p);
  garden(p);
  letters(p, GOLD, 'VER·SACRVM·', -5.2, 6.12, 0.34, -0.3, 0.06, 2.55);
  // gilt pins round the two words
  for (const [x, y] of [[-6.1, 6.62], [-5.35, 6.75], [-4.7, 6.62], [-5.75, 5.88], [-4.75, 5.88], [-5.3, 5.62], [-4.2, 6.66], [-6.5, 5.95]]) {
    p.limb(GOLD, [x, y, -0.3], [x, y, -0.18], 0.014, 0.014, 6);
    p.ball(GOLD, [x, y, -0.17], 0.03, 8);
    p.limb(GOLD, [x, y - 0.13, -0.27], [x, y, -0.27], 0.006, 0.01, 5);
  }
}

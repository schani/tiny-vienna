import type { BuildingRecord, Pt2 } from '../../types';
import { Part, type V3, type Win } from './iconicKit';
import { frame, scroll, volute } from './palaceKit';

/**
 * Baroque portals set before the fronts of ordinary houses.
 * Palais Neupauer-Breuner, Singerstraße 16 (1716): Commons "Singerstraße 16 Portal" (2015), "Palais Neupauer-Breuner" (2013) and
 * "Wien Innere Stadt Palais Neupauer-Breuner 929" (2024).
 * Palais Fürstenberg, Grünangergasse 4 (about 1720): Commons "Palais Fürstenberg Portal" (2014) and "Palais Fürstenberg 1" (2018).
 * The figures of both are in sculpture/works/palace-portals.ts.
 */

const PLASTER = '#e2ddd6';
const TRIM = '#dfdad2';
const FIGURE = '#efe9dd';
const DARK = '#2f2c2a';
const OAK = '#8a5632';
const IRON = '#23211f';
const GOLD = 'metal#d6a437';

/** tapering pillar under a half figure */
function pillar(p: Part, x: number, z: number) {
  p.box(TRIM, x - 0.56, x + 0.56, 0.2, 0.5, 0, z + 0.5);
  p.box(TRIM, x - 0.48, x + 0.48, 0.5, 1.15, 0, z + 0.42);
  // pillar, wider toward the top
  const [b, t] = [0.32, 0.46];
  const [y0, y1, f] = [1.15, 3.15, z + 0.34];
  p.quad(TRIM, [x - b, y0, f], [x + b, y0, f], [x + t, y1, f], [x - t, y1, f]);
  for (const s of [-1, 1]) {
    const o: V3[] = [[x + s * b, y0, f], [x + s * b, y0, 0], [x + s * t, y1, 0], [x + s * t, y1, f]];
    if (s > 0) p.quad(TRIM, o[0], o[1], o[2], o[3]);
    else p.quad(TRIM, o[1], o[0], o[3], o[2]);
  }
  p.quad(PLASTER, [x - b + 0.12, y0 + 0.2, f + 0.02], [x + b - 0.12, y0 + 0.2, f + 0.02], [x + t - 0.14, y1 - 0.2, f + 0.02], [x - t + 0.14, y1 - 0.2, f + 0.02]);
}

/** wrought scroll: spiral round (x, y) opening to the side of s, r wide */
function spiral(p: Part, m: string, x: number, y: number, z: number, r: number, s: number, turns = 1.6, t = 0.02, a0 = Math.PI / 2) {
  const n = Math.round(turns * 12);
  const at = (i: number): V3 => { const a = a0 - s * (i / n) * turns * 2 * Math.PI, q = r * (1 - 0.8 * (i / n)); return [x + Math.cos(a) * q, y + Math.sin(a) * q, z]; };
  p.detail(t * 2, () => p.curve(() => { for (let i = 0; i < n; i++) p.limb(m, at(i), at(i + 1), t, t, 5); }));
}

const ellipse = (x: number, y: number, a: number, b: number, n = 36): Pt2[] => Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * Math.PI * 2) * a, y + Math.sin((i / n) * Math.PI * 2) * b]);

function neupauer(p: Part) {
  const F = 0.6;
  const gate: Win = { x: 0, w: 2.7, lo: 0.2, hi: 5, arch: true };
  const doors = [-3.3, 3.3].map((x): Win => ({ x, w: 1.3, lo: 0.2, hi: 3.25 }));
  p.wall(PLASTER, -5.3, 5.3, 0.2, 6.2, [gate, ...doors], F, 0.28);
  for (const s of [-1, 1]) p.quad(PLASTER, ...((s > 0 ? [[5.3, 0.2, F], [5.3, 0.2, 0], [5.3, 6.2, 0], [5.3, 6.2, F]] : [[-5.3, 0.2, 0], [-5.3, 0.2, F], [-5.3, 6.2, F], [-5.3, 6.2, 0]]) as [V3, V3, V3, V3]));

  // open gate: leaves folded back, light at the end of the passage, iron fanlight over an oak beam
  p.flat(DARK, -1.4, 1.4, 0.2, 5.05, F - 0.27);
  p.flat('#8f938c', -0.62, 0.62, 0.45, 1.9, F - 0.26);
  p.prism('#8f938c', Array.from({ length: 9 }, (_, i): Pt2 => [Math.cos((i * Math.PI) / 8) * 0.62, 1.9 + Math.sin((i * Math.PI) / 8) * 0.62]), F - 0.27, F - 0.26);
  p.flat('#2a3130', -0.4, 0.4, 0.45, 1.85, F - 0.25);
  for (const s of [-1, 1]) p.box(OAK, s * 1.2 - 0.14, s * 1.2 + 0.14, 0.25, 3.5, F - 0.27, F - 0.08);
  p.box('#a0673a', -1.36, 1.36, 3.42, 3.74, F - 0.27, F + 0.08);
  p.box('#a0673a', -0.07, 0.07, 3.7, 4.98, F - 0.27, F - 0.1);
  // scrolls of the iron fanlight
  for (const s of [-1, 1]) {
    for (const [x, y, r, k] of [[0.3, 4.62, 0.17, 1], [0.32, 4.2, 0.2, -1], [0.3, 3.84, 0.11, 1], [0.72, 4.36, 0.19, 1], [0.7, 3.95, 0.17, -1], [1.03, 4.05, 0.13, 1], [1.12, 3.82, 0.08, -1], [0.62, 4.7, 0.1, -1]]) spiral(p, '#57504a', s * x, y, F - 0.17, r, s * k, 1.5, 0.018);
  }
  p.arc(IRON, 0, 3.68, 1.24, 1.32, F - 0.2, F - 0.14, 0, Math.PI, 24);
  p.arc(TRIM, 0, 3.65, 1.35, 1.6, F, F + 0.14, 0, Math.PI, 14);

  for (const w of doors) {
    const s = Math.sign(w.x);
    p.flat(DARK, w.x - 0.7, w.x + 0.7, 0.2, 3.3, F - 0.26);
    p.box(OAK, w.x + s * 0.48 - 0.17, w.x + s * 0.48 + 0.17, 0.25, 3.2, F - 0.26, F - 0.12);
    p.surround(TRIM, w, F, 0.16, 0.08, 0);
    p.box(TRIM, w.x - 0.86, w.x + 0.86, 3.41, 3.55, F, F + 0.14);
    // oval window with an iron grille under a mask
    p.prism(TRIM, ellipse(w.x, 4.65, 0.74, 0.84), F, F + 0.12);
    p.prism(PLASTER, ellipse(w.x, 4.65, 0.61, 0.71), F + 0.1, F + 0.15);
    p.prism('glass#39393a', ellipse(w.x, 4.65, 0.48, 0.58), F + 0.1, F + 0.17);
    for (const k of [-1, 1]) for (const [u, v, r, d] of [[0.17, 0.3, 0.13, 1], [0.24, 0, 0.13, -1], [0.17, -0.3, 0.13, 1]]) spiral(p, '#6a625a', w.x + k * u, 4.65 + v, F + 0.18, r, k * d, 1.4, 0.014);
    for (const k of [-1, 1]) p.limb(TRIM, [w.x + k * 0.55, 3.95, F + 0.08], [w.x + k * 0.86, 3.72, F + 0.08], 0.1, 0.05, 4);
  }

  for (const x of [-4.7, -2.02, 2.02, 4.7]) pillar(p, x, F);

  // entablature: broken forward over the bearers, the middle carries the balcony
  p.box(TRIM, -5.3, 5.3, 5.9, 6.2, 0, F + 0.28);
  for (const [x0, x1] of [[-5.22, -4.18], [-2.5, -1.54], [1.54, 2.5], [4.18, 5.22]]) {
    p.box(TRIM, x0, x1, 5.06, 5.22, 0, F + 0.66);
    p.box(TRIM, x0 + 0.1, x1 - 0.1, 5.22, 5.62, 0, F + 0.56);
    p.box(TRIM, x0 - 0.06, x1 + 0.06, 5.62, 5.78, 0, F + 0.76);
  }
  for (const s of [-1, 1]) {
    p.box(TRIM, s * 4.7 - 0.72, s * 4.7 + 0.72, 5.78, 5.96, 0, F + 0.92);
    p.box(TRIM, s * 4.7 - 0.86, s * 4.7 + 0.86, 5.96, 6.2, 0, F + 1.06);
  }
  p.box(TRIM, -2.68, 2.68, 5.78, 5.96, 0, F + 0.98);
  p.box(TRIM, -2.86, 2.86, 5.96, 6.2, 0, F + 1.16);
  // balcony rail in black iron with gilt flowers and bellied corners
  const [r, y0, y1] = [F + 1.02, 6.28, 7.3];
  p.railing(IRON, -1.78, 1.78, y0, y1 - y0, r, 0.6, 0.03);
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { spiral(p, IRON, -1.5 + i * 0.6 + s * 0.14, y0 + 0.52, r, 0.13, s, 1.5, 0.014); spiral(p, IRON, -1.5 + i * 0.6 + s * 0.13, y0 + 0.14, r, 0.1, -s, 1.4, 0.012); }
  p.box(IRON, -1.84, 1.84, y1 - 0.06, y1 + 0.02, r - 0.05, r + 0.05, true);
  p.box(IRON, -1.8, 1.8, y1 - 0.34, y1 - 0.3, r - 0.02, r + 0.02, true);
  p.box(IRON, -1.8, 1.8, y0 + 0.26, y0 + 0.3, r - 0.02, r + 0.02, true);
  for (const s of [-1, 1]) {
    for (const y of [y0, y0 + 0.28, y1 - 0.02]) p.limb(IRON, [s * 1.78, y, r], [s * 1.78, y, F + 0.2], 0.03, 0.03, 4);
    for (let i = 0; i < 4; i++) p.limb(IRON, [s * 1.78, y0, F + 0.25 + i * 0.2], [s * 1.78, y1, F + 0.25 + i * 0.2], 0.02, 0.02, 4);
    p.limb(GOLD, [s * 1.8, y0 + 0.18, r + 0.02], [s * 1.98, y0 + 0.5, r + 0.05], 0.05, 0.08, 5);
    p.limb(GOLD, [s * 1.98, y0 + 0.5, r + 0.05], [s * 1.84, y1 - 0.1, r + 0.02], 0.08, 0.05, 5);
  }
  for (let i = 0; i < 6; i++) {
    const x = -1.5 + i * 0.6;
    for (const k of [-1, 0, 1]) p.limb(GOLD, [x, y0 + 0.36, r + 0.03], [x + k * 0.13, y0 + 0.56 - Math.abs(k) * 0.05, r + 0.03], 0.035, 0.03, 4);
    p.box(GOLD, x - 0.13, x + 0.13, y1 - 0.27, y1 - 0.12, r + 0.02, r + 0.05);
  }
  p.box(GOLD, -0.05, 0.05, y0 + 0.05, y1 + 0.1, r + 0.02, r + 0.07);

  // pedestals of the two groups and the two great vases
  for (const s of [-1, 1]) {
    p.box(TRIM, s * 2.2 - 0.44, s * 2.2 + 0.44, 6.2, 6.95, 0, F + 0.72);
    p.box(TRIM, s * 2.2 - 0.54, s * 2.2 + 0.54, 6.95, 7.12, 0, F + 0.82);
    const x = s * 4.7;
    p.box(TRIM, x - 0.52, x + 0.52, 6.2, 6.45, 0, F + 0.8);
    p.box(TRIM, x - 0.4, x + 0.4, 6.45, 6.95, 0, F + 0.66);
    p.box(TRIM, x - 0.54, x + 0.54, 6.95, 7.12, 0, F + 0.8);
  }

  // balcony window between pilasters, over it the arms with the chequered pale
  const [B, H] = [0.2, 9.55];
  const w: Win = { x: 0, w: 1.36, lo: 6.3, hi: H };
  p.wall(PLASTER, -1.75, 1.75, 6.2, 11, [w], B, 0.14);
  p.pane(w, B - 0.1, '#f3f1ea', 2, 4, 0.08, '#47525a');
  p.surround(TRIM, w, B, 0.2, 0.1, 0);
  for (const s of [-1, 1]) {
    p.pilaster(TRIM, s * 1.24, 0.4, 6.2, 10.05, B, 0.24, 0.5);
    p.box(TRIM, s * 1.24 - 0.36, s * 1.24 + 0.36, 10.05, 10.3, B, B + 0.4);
    p.box(TRIM, s * 1.3 - 0.5, s * 1.3 + 0.5, 10.3, 10.48, B, B + 0.62);
    scroll(p, FIGURE, s * 0.72, 10.35, 11.25, B, 0.5, 0.3);
  }
}

const STONE = '#a39a88';
const PALE = '#b3aa98';
const DOOR = '#b58a58';

function fuerstenberg(p: Part) {
  // the column bases of the city's outline project half a metre
  const F = 0.32;
  const S = 3.25;
  p.wall(STONE, -1.5, 1.5, 0.2, 5.15, [{ x: 0, w: 2.2, lo: 0.2, hi: S + 1.1, arch: true }], F, 0.22);
  // jambs in blocks, imposts, wedge stones with open joints
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++) p.box(PALE, s < 0 ? -1.55 : 1.1, s < 0 ? -1.1 : 1.55, 0.3 + i * 0.47, 0.71 + i * 0.47, F, F + 0.12);
    p.box(PALE, s < 0 ? -1.62 : 1.04, s < 0 ? -1.04 : 1.62, 3.1, 3.3, F, F + 0.22);
  }
  for (let i = 0; i < 11; i++) if (i !== 5) p.arc(PALE, 0, S, 1.1, i > 2 && i < 8 ? 1.74 : 1.56, F, F + 0.16, (Math.PI * (i + 0.05)) / 11, (Math.PI * (i + 0.95)) / 11, 2);

  // oak gate with an arched wicket, iron fanlight, enamel number
  // clear of the sill of the ordinary window behind
  const G = F - 0.16;
  p.box(DOOR, -1.12, 1.12, 0.2, 3.2, G - 0.1, G);
  p.box('#6b6656', -1.1, 1.1, 0.22, 0.5, G, G + 0.03);
  p.box('#9b7447', -1.1, 1.1, 3.02, 3.26, G, G + 0.08);
  for (const s of [-1, 1]) {
    frame(p, '#96703f', s < 0 ? -1.03 : 0.56, s < 0 ? -0.56 : 1.03, 0.6, 1.5, G, 0.05, 0.03);
    frame(p, '#96703f', s < 0 ? -1.03 : 0.08, s < 0 ? -0.08 : 1.03, 2.45, 2.95, G, 0.05, 0.03);
    p.box('#96703f', s * 0.47 - 0.04, s * 0.47 + 0.04, 0.5, 1.92, G, G + 0.05);
  }
  p.arc('#96703f', 0, 1.92, 0.43, 0.51, G, G + 0.05, 0, Math.PI, 12);
  p.arc('#96703f', 0, 1.92, 0.7, 0.75, G, G + 0.03, 0, Math.PI, 12);
  p.box('#2a2622', -0.43, -0.37, 1.05, 1.4, G + 0.02, G + 0.08);
  p.flat('#2c2b29', -1.12, 1.12, 3.2, S + 1.12, G - 0.02);
  for (const s of [-1, 1]) for (const [x, y, r, k] of [[0.2, 0.78, 0.14, 1], [0.24, 0.42, 0.18, -1], [0.2, 0.12, 0.1, 1], [0.6, 0.6, 0.15, 1], [0.6, 0.24, 0.17, -1], [0.88, 0.2, 0.12, 1]]) spiral(p, '#57534b', s * x, S + y, G + 0.03, r, s * k, 1.6, 0.016);
  p.box('#57534b', -0.015, 0.015, S, S + 1.05, G + 0.015, G + 0.045);
  p.box('#1f2f55', -0.15, 0.15, 3.12, 3.38, G + 0.08, G + 0.12);
  p.flat('#eef0f2', 0.01, 0.04, 3.17, 3.33, G + 0.125);
  p.flat('#eef0f2', -0.06, 0.07, 3.21, 3.24, G + 0.125);
  p.quad('#eef0f2', [-0.06, 3.21, G + 0.125], [-0.03, 3.21, G + 0.125], [0.03, 3.33, G + 0.125], [0, 3.33, G + 0.125]);

  for (const s of [-1, 1] as const) {
    const x = s * 1.95;
    const z = 0.74;
    // flared plinth, banded shaft, Tuscan capital and its piece of entablature
    p.box(PALE, x - 0.6, x + 0.6, 0.2, 0.42, 0, z + 0.54);
    p.box(PALE, x - 0.46, x + 0.46, 0.42, 0.76, 0, z + 0.42);
    const shaft = Array.from({ length: 7 }, (_, i) => 0.98 + i * 0.47).flatMap((y, i): Pt2[] => {
      const r = 0.37 - i * 0.009;
      return i % 2 ? [[r - 0.03, y], [r - 0.03, y + 0.47]] : [[r, y + 0.02], [r, y + 0.45]];
    });
    p.lathe(STONE, [[0.42, 0.76], [0.45, 0.82], [0.44, 0.9], [0.37, 0.96], ...shaft, [0.31, 4.3], [0.36, 4.36], [0.33, 4.42], [0.33, 4.5], [0.45, 4.62]], x, z, 12);
    p.box(PALE, x - 0.46, x + 0.46, 4.62, 4.74, 0, z + 0.46);
    p.box(PALE, x - 0.4, x + 0.4, 4.74, 4.94, 0, z + 0.4);
    p.box(PALE, x - 0.52, x + 0.52, 4.94, 5.05, 0, z + 0.52);
    p.box(PALE, x - 0.62, x + 0.62, 5.05, 5.2, 0, z + 0.62);
    // broken arched gable rolled up beside the arms
    p.arc(PALE, 0, S, 1.76, 2.06, F, F + 0.42, s > 0 ? 0.94 : Math.PI - 1.3, s > 0 ? 1.3 : Math.PI - 0.94, 6);
    p.arc(STONE, 0, S, 2.06, 2.14, F, F + 0.54, s > 0 ? 0.94 : Math.PI - 1.3, s > 0 ? 1.3 : Math.PI - 0.94, 6);
    volute(p, PALE, s * 0.56, S + 1.86, F + 0.3, 0.24, s === 1 ? -1 : 1, 0.26, 2);
  }
  p.box(PALE, -0.62, 0.62, 5.38, 5.6, 0, F + 0.3);
  // crowned shield on the keystone
  p.prism(PALE, [[-0.2, 4.3], [0.2, 4.3], [0.34, 5.2], [-0.34, 5.2]], F, F + 0.26);
}

/** draws round a point of the front from a to b, seen from outside from left to right; its middle if `at` is left out */
const before = (a: Pt2, b: Pt2, draw: (p: Part) => void, at?: number) => {
  const p = new Part();
  p.on(a, b, (q, len) => {
    const o = new Part();
    draw(o);
    q.add(o, at ?? len / 2, 0, 0);
  });
  return p;
};

/** Singerstraße: the middle of the five-axis risalit */
export const buildNeupauerPortal = (b: BuildingRecord) => before(b.outer[2], b.outer[3], neupauer);

/** Grünangergasse: between the two column bases in the city's outline */
export const buildFuerstenbergPortal = (b: BuildingRecord) => before(b.outer[10], b.outer[1], fuerstenberg, 9);

import { openLandmark } from '../throughHalls';
import type { Pt2 } from '../../types';
import { pilaster } from './eastKit';
import { block, foliage, type Plan } from './edgeKit';
import { HARRACH, HARRACH_COURTS, HARRACH_RING } from './edgeRoofs';
import type { Part, Win } from './iconicKit';
import { along, bands, dormer, frame, meets, roofAt, scroll, shell } from './palaceKit';
import { Lean } from './westKit';

/**
 * Palais Harrach, Freyung 3 (Domenico Martinelli, from 1690).
 * Freyung front measured from Commons "Harrach z01" and "Wien-Palais-Harrach-1"; outline from OpenStreetMap, roofs from the city's LOD2.1 model.
 * The Herrengasse side repeats its storeys without the pilasters; the other sides are plain.
 */
const PEACH = '#eccfae';
const TRIM = '#e9e3d3';
const SHADE = '#d6cfbd';
const FRAME = '#3b332f';
const TILE = 'tile#8a5546';
const SHEET = 'seam#6f7880';
const PLASTER = 'plaster#e6d6bd';

const MID = 26.15;
/** gabled bays at both ends of the balustrade */
const GABLES: Pt2[] = [[4, 13.2], [39.1, 48.3]];
const [BASE, FLOOR, MAIN, TOP] = [2.9, 7.1, 7.9, 15.1];

interface Axis {
  x: number;
  hood?: 0 | 1 | 2;
}

/** ground, main and attic windows of one stretch of wall */
function storeys(p: Part, x0: number, x1: number, z: number, axes: Axis[], low: number[] = axes.map((a) => a.x), door?: Win) {
  const doors = door ? [door] : [];
  const ground = low.map((x): Win => ({ x, w: 1.7, lo: BASE + 0.25, hi: 6 }));
  const main = axes.map(({ x }): Win => ({ x, w: 1.7, lo: MAIN + 0.05, hi: 11.4 }));
  const attic = axes.map(({ x }): Win => ({ x, w: 1.5, lo: 13.6, hi: 14.65 }));
  p.wall(TRIM, x0, x1, 0.2, BASE, doors, z + 0.12, 0.6);
  p.wall(PEACH, x0, x1, BASE, FLOOR, [...ground, ...doors], z, 0.45);
  p.wall(PEACH, x0, x1, FLOOR, 12.9, main, z, 0.26);
  p.wall(PEACH, x0, x1, 12.9, TOP, attic, z, 0.26);
  for (const y of [1.1, 2]) {
    const cut = door ? [x0, door.x - 1.5, door.x + 1.5, x1] : [x0, x1];
    for (let i = 0; i < cut.length; i += 2) p.flat(SHADE, cut[i], cut[i + 1], y, y + 0.05, z + 0.13);
  }
  if (!door) p.box(TRIM, x0, x1, BASE - 0.12, BASE + 0.1, z, z + 0.2);
  p.box(TRIM, x0, x1, FLOOR, FLOOR + 0.2, z, z + 0.14);
  ground.forEach((w) => {
    p.pane(w, z - 0.22, FRAME, 2, 3, 0.1);
    p.surround(TRIM, w, z, 0.2, 0.1, 0.14);
    frame(p, TRIM, w.x - 0.85, w.x + 0.85, 6.3, 6.95, z, 0.08, 0.05);
  });
  main.forEach((w, i) => {
    p.pane(w, z - 0.22, FRAME, 2, 3, 0.1);
    p.surround(TRIM, w, z, 0.22, 0.11, 0.16);
    p.flat(TRIM, w.x - 1, w.x + 1, 11.6, 12, z + 0.05);
    const h = axes[i].hood;
    if (h !== undefined) p.hood(TRIM, w.x, 1.25, 11.95, z, h, 0.42, 0.5);
    frame(p, TRIM, w.x - 0.85, w.x + 0.85, 7.36, 7.76, z, 0.07, 0.05);
  });
  attic.forEach((w) => {
    p.pane(w, z - 0.2, FRAME, 2, 2, 0.08, '#4d6272');
    p.surround(TRIM, w, z, 0.2, 0.09, 0.12);
    for (const s of [-1, 1]) p.box(TRIM, w.x + s * 0.92 - 0.13, w.x + s * 0.92 + 0.13, 12, 13.45, z, z + 0.03);
  });
}

/** frieze with consoles and reliefs over the windows, and the cornice */
function crown(p: Part, x0: number, x1: number, z: number, marks: number[]) {
  const ends: Pt2[] = [[x0, z], [x1, z]];
  p.box(TRIM, x0, x1, TOP, TOP + 1, z, z + 0.08);
  p.run(ends, [[0.12, TOP - 0.2], [0.2, TOP - 0.05], [0.2, TOP + 0.1], [0.08, TOP + 0.14]], TRIM);
  for (const x of marks) {
    foliage(p, SHADE, x, TOP + 0.55, 1.5, 0.55, z + 0.12);
    for (const s of [-1, 1]) if (x + s < x1 && x + s > x0) scroll(p, TRIM, x + s, TOP + 0.15, TOP + 0.98, z + 0.08, 0.5, 0.36);
  }
  p.run(ends, [[0.1, TOP + 0.95], [0.6, TOP + 1.05], [0.85, TOP + 1.25], [0.9, TOP + 1.45], [1.02, TOP + 1.6], [-0.4, TOP + 1.7]], [TRIM, TRIM, TRIM, TRIM, SHEET]);
}

function gable(p: Part, x0: number, x1: number, z: number) {
  const [c, y] = [(x0 + x1) / 2, TOP + 1.65];
  const [hw, rise] = [(x1 - x0) / 2 + 0.9, 2.35];
  p.prism(TRIM, [[x0, y], [x1, y], [c, y + rise - 0.2]], z - 0.4, z + 0.1);
  p.arc(SHADE, c, y + 0.85, 0.42, 0.56, z + 0.1, z + 0.18, 0, Math.PI * 2, 12);
  for (const s of [-1, 1]) {
    const o: Pt2[] = [[c + s * hw, y - 0.1], [c + s * hw, y + 0.25], [c, y + rise + 0.3], [c, y + rise - 0.05]];
    p.prism(TRIM, s > 0 ? o : o.reverse(), z - 0.4, z + 0.95);
    // little roof running back into the main one
    p.quad(TILE, ...(s > 0
      ? ([[c + hw, y + 0.27, z + 0.9], [c + hw, y + 0.27, z - 5.2], [c, y + rise + 0.32, z - 5.2], [c, y + rise + 0.32, z + 0.9]] as const)
      : ([[c - hw, y + 0.27, z - 5.2], [c - hw, y + 0.27, z + 0.9], [c, y + rise + 0.32, z + 0.9], [c, y + rise + 0.32, z - 5.2]] as const)).map((v) => [...v]) as [[number, number, number], [number, number, number], [number, number, number], [number, number, number]]);
  }
}

function portal(p: Part, x: number) {
  const niches = [-1, 1].map((s): Win => ({ x: x + s * 4, w: 1.2, lo: 2.3, hi: 5.6, arch: true }));
  // light front over three bays
  p.wall(TRIM, x - 5.45, x - 1.4, 0.2, 6.85, [niches[0]], 0.28, 0.4);
  p.wall(TRIM, x + 1.4, x + 5.45, 0.2, 6.85, [niches[1]], 0.28, 0.4);
  p.wall(TRIM, x - 1.4, x + 1.4, 0.2, 6.85, [{ x, w: 2.8, lo: 0.2, hi: 5.35, arch: true }], 0.28, 0.6);
  for (const s of [-1, 1]) {
    p.box(TRIM, x + s * 5.45 - 0.01, x + s * 5.45 + 0.01, 0.2, 6.85, 0, 0.28);
    p.box(TRIM, x + s * 5.15 - 0.28, x + s * 5.15 + 0.28, 0.2, 6.3, 0.28, 0.36);
    p.box(TRIM, x + s * 5.15 - 0.34, x + s * 5.15 + 0.34, 6.05, 6.3, 0.28, 0.44);
    p.box(TRIM, x + s * 4 - 1.45, x + s * 4 + 1.45, 6.3, 6.42, 0.28, 0.38);
  }
  p.arc(TRIM, x, 3.95, 1.4, 1.62, 0.28, 0.42, 0, Math.PI, 24);
  p.arc(TRIM, x, 3.95, 1.7, 1.95, 0.28, 0.5, 0, Math.PI, 24);
  scroll(p, TRIM, x, 5.3, 6.55, 0.4, 0.6, 0.5);
  p.flat('#4a3324', x - 1.4, x + 1.4, 3.8, 5.35, -0.5);
  for (const s of [-1, 1]) {
    const c = x + s * 2.35;
    p.box(TRIM, c - 0.55, c + 0.55, 0.2, 1.1, 0, 1.6);
    p.column(TRIM, c, 1.05, 1.1, 6, 0.42, 10, 0.6);
    p.box(TRIM, c - 0.4, c + 0.4, 1.1, 6, 0, 0.35);
    p.box(TRIM, c - 0.62, c + 0.62, 6, 6.85, 0, 1.65);
    p.box(TRIM, c - 0.48, c + 0.48, 7.1, 8.15, 0.85, 1.75, true);
    // niche window with a bracket under it
    const n = niches[(s + 1) / 2];
    p.pane({ x: n.x, w: 1.2, lo: 2.3, hi: 4.85 }, 0.05, FRAME, 2, 4, 0.08);
    p.flat(SHADE, n.x - 0.6, n.x + 0.6, 4.85, 5.6, 0.03);
    p.box(TRIM, n.x - 0.6, n.x + 0.6, 4.82, 4.95, 0, 0.24);
    shell(p, TRIM, n.x, 5.02, 0.04, 0.52);
    p.surround(TRIM, n, 0.28, 0.2, 0.08, 0.18);
    shell(p, TRIM, n.x, 1.72, 0.28, 0.42);
    p.balustrade(TRIM, x + s * 3.95 - 0.95, x + s * 3.95 + 0.95, 7.1, 1, 0.42, 0.34);
    p.box(TRIM, x + s * 5.05 - 0.2, x + s * 5.05 + 0.2, 7.1, 8.12, 0.1, 0.6);
  }
  // slab, bowed between the columns
  p.box(TRIM, x - 5.55, x + 5.55, 6.85, 7.1, 0, 0.7);
  p.box(TRIM, x - 5.5, x + 5.5, 6.72, 6.85, 0, 0.5);
  const bow: Pt2[] = Array.from({ length: 7 }, (_, i) => [x - 2.9 + (i * 5.8) / 6, i === 0 || i === 6 ? 1.85 : 1.6 + Math.sin((Math.PI * i) / 6) * 0.45]);
  p.volume([[x - 2.9, 0.1], ...bow, [x + 2.9, 0.1]].reverse() as Pt2[], 6.55, 7.1, SHADE, TRIM);
  p.run(bow, [[0, 6.6], [0.1, 6.75], [0.16, 7], [0.16, 7.1]], TRIM);
  bow.slice(2, -1).forEach((b, i) => p.on(bow[i + 1], b, (q, l) => q.balustrade(TRIM, 0, l, 7.1, 1, -0.2, 0.32)));
}

function front(p: Part, len: number) {
  const [a, b] = GABLES;
  const inner = [-11.6, -7.75, -3.9, 0, 3.9, 7.75, 11.6];
  const door: Win = { x: MID, w: 2.8, lo: 0.2, hi: 5.35, arch: true };
  storeys(p, a[1], b[0], 0, inner.map((d) => ({ x: MID + d, hood: d ? 2 : undefined })), inner.filter((d) => Math.abs(d) > 5).map((d) => MID + d), door);
  portal(p, MID);
  for (const d of [-9.7, -5.85, -2.1, 2.1, 5.85, 9.7]) {
    const mid = Math.abs(d) < 3;
    pilaster(p, TRIM, MID + d, 0.95, mid ? 12.2 : BASE + 0.1, TOP, 0, 0.26, 'plain');
    if (mid) pilaster(p, TRIM, MID + d, 0.95, 8.15, 12.2, 0, 0.26, 'plain');
    else p.flat(TRIM, MID + d - 0.75, MID + d + 0.75, BASE + 0.1, TOP, 0.03);
    for (const [y, o] of mid ? [[12, 0.1], [12.1, 0.18], [TOP - 0.42, 0.1], [TOP - 0.3, 0.18]] : [[TOP - 0.42, 0.1], [TOP - 0.3, 0.18]]) p.box(TRIM, MID + d - 0.48 - o, MID + d + 0.48 + o, y, y + 0.12, 0, 0.26 + o);
  }
  // middle bay: panels beside the window, broken pediment for the arms
  for (const s of [-1, 1]) {
    const c = MID + s * 1.36;
    p.box(TRIM, c - 0.17, c + 0.17, 8.2, 11.2, 0, 0.04);
    p.box(TRIM, c - 0.17, c + 0.17, 11.4, 11.75, 0, 0.04);
    p.box(TRIM, c - 0.17, c + 0.17, 12.4, 14.4, 0, 0.04);
    p.box(TRIM, MID + s * 1.42 - 0.3, MID + s * 1.42 + 0.3, 12.02, 12.2, 0, 0.12);
    const o: Pt2[] = [[0.55, 12.62], [0.8, 12.42], [1.02, 12.18], [1.3, 12.02]];
    for (let i = 0; i < 3; i++) {
      const [u, v] = s > 0 ? [o[i], o[i + 1]] : [o[i + 1], o[i]];
      p.prism(TRIM, [[MID + s * u[0], u[1] - 0.2], [MID + s * v[0], v[1] - 0.2], [MID + s * v[0], v[1]], [MID + s * u[0], u[1]]], 0, 0.42);
      p.prism(TRIM, [[MID + s * u[0], u[1]], [MID + s * v[0], v[1]], [MID + s * v[0], v[1] + 0.09], [MID + s * u[0], u[1] + 0.09]], 0, 0.54);
    }
    scroll(p, TRIM, MID + s * 1.1, 11.35, 11.85, 0, 0.24, 0.18);
  }
  crown(p, a[1], b[0], 0, inner.map((d) => MID + d));
  p.balustrade(TRIM, a[1] + 0.9, b[0] - 0.9, TOP + 1.7, 1.2, -0.15, 0.34, 0.3);
  for (const d of [-9.7, -5.85, 5.85, 9.7]) p.box(TRIM, MID + d - 0.4, MID + d + 0.4, TOP + 1.7, TOP + 2.95, -0.4, 0.1, true);
  for (const [x0, x1] of GABLES) {
    const w = x1 - x0;
    storeys(p, x0, x1, 0.5, [0.27, 0.73].map((t) => ({ x: x0 + w * t, hood: 1 })));
    for (const x of [x0, x1]) p.box(PEACH, x - (x === x1 ? 0.02 : 0), x + (x === x0 ? 0.02 : 0), 0.2, TOP + 1.6, 0, 0.5);
    for (const x of [x0 + 0.6, x0 + w / 2, x1 - 0.6]) pilaster(p, TRIM, x, 1, BASE + 0.1, TOP, 0.5, 0.28, 'corinthian');
    crown(p, x0, x1, 0.5, [0.27, 0.73].map((t) => x0 + w * t));
    gable(p, x0, x1, 0.5);
  }
  // end bays with an arched shop
  for (const [x0, x1] of [[0, a[0]], [b[1], len]]) {
    const c = (x0 + x1) / 2;
    const arch: Win = { x: c, w: 2.2, lo: 0.2, hi: 5.2, arch: true };
    storeys(p, x0, x1, 0, [{ x: c, hood: 2 }], [], arch);
    p.arc(TRIM, c, 4.1, 1.1, 1.35, 0, 0.2, 0, Math.PI, 10);
    p.pane(arch, -0.35, '#2a2523', 2, 3, 0.09, '#40372d');
    crown(p, x0, x1, 0, [c]);
  }
}

/** storeys of the front on the side to the Herrengasse */
function side(p: Part, len: number) {
  const n = Math.round(len / 3.9);
  storeys(p, 0, len, 0, Array.from({ length: n }, (_, i) => ({ x: ((i + 0.5) * len) / n, hood: 2 })));
  bands(p, TRIM, 0, len, 0.25, BASE - 0.2, 0.12, 0.05, 0.62);
  crown(p, 0, len, 0, Array.from({ length: n }, (_, i) => ((i + 0.5) * len) / n));
}

export function buildPalaisHarrach(): Part {
  const p = new Lean();
  const r = HARRACH_RING;
  const [a, b] = [r[0], r[16]];
  p.on(a, b, front);
  p.on(r[23], r[28], side);
  const inner = meets(along(a, b, MID), along(a, b, MID, -30), HARRACH_COURTS[0]);
  const plan: Plan = { wall: PLASTER, sash: '#e8e2d2', rows: [[1.8, 4.6, 1.3], [7.9, 10.9, 1.3], [13.4, 14.7, 1.2]], bay: 3.9, trim: TRIM };
  block(p, {
    ring: r, courts: HARRACH_COURTS, faces: HARRACH, tile: (_f, s) => (s > 0.15 ? TILE : undefined), flat: SHEET, wall: PLASTER, base: 14,
    parapet: [[[a, b], 1.2], [[r[23], r[28]], 0.2]],
    fronts: [...Array.from({ length: 16 }, (_, i) => i), 23, 24, 25, 26, 27],
    blank: [28, 34, 39, 40], street: plan, yard: plan,
    way: [along(a, b, MID, -0.5), inner, 2.8, 5.35],
  });
  const ry = Math.atan2(a[1] - b[1], b[0] - a[0]);
  for (const s of [16.5, 23, 29.5, 36]) {
    const [x, z] = along(a, b, s, -4.4);
    dormer(p, x, roofAt(HARRACH, x, z) - 0.2, z, ry, 1.2, 1, 2, TRIM, SHEET, 1, FRAME);
  }
  return openLandmark(p, 'west/Palais Harrach');
}

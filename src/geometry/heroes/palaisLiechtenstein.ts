import type { Pt2 } from '../../types';
import { bays } from './eastKit';
import { block, foliage, type Plan } from './edgeKit';
import { LIECHT, LIECHT_COURTS, LIECHT_RING } from './edgeRoofs';
import type { Part, Win } from './iconicKit';
import { along, dormer, roofAt, scroll, swag, volute } from './palaceKit';
import { Lean } from './westKit';

/**
 * Stadtpalais Liechtenstein, Bankgasse 9.
 * Löwelstraße side and storeys measured from Commons "Wien Stadtpalais Liechtenstein", Bankgasse front from the same photograph and
 * "Blick zum Stadtpalais Liechtenstein"; outline from OpenStreetMap, roofs and heights from the city's LOD2.1 model, chimneys and
 * parapet from the 2025 orthophoto. Assumed: 13 axes on the long sides, and the Minoritenplatz side, which repeats the plain rows;
 * its gate is after "Wien Palais Liechtenstein Minoritenplatz" in reference/streets/heroes/palais-liechtenstein/pal-4.
 */
const WALL = '#ebe4d2';
const TRIM = '#ddd3bb';
const SASH = '#4d463e';
const SHUTTER = '#6e4a37';
const IRON = '#2f3133';
const SLATE = 'tile#4a4d50';
const LEAD = 'seam#6d7376';
const OAK = '#4b3527';
const DOOR = '#4a2a23';

const EAVES = 26.3;

/** one side: barred ground floor, two tall storeys, attic between brackets */
function side(p: Part, len: number, xs: number[], mid: [number, number] = [0, 0], gate = -1) {
  const inner = (i: number) => i >= mid[0] && i < mid[1];
  const low = xs.map((x, i): Win => (i === gate ? { x, w: 2.6, lo: 0.2, hi: 5.4, arch: true } : { x, w: 1.35, lo: 2.1, hi: 4.9 }));
  p.wall(WALL, 0, len, 0.2, 6.8, low, 0, 0.35);
  p.box(TRIM, 0, len, 0.2, 0.62, 0, 0.12);
  low.forEach((w, i) => {
    if (i === gate) {
      return;
    }
    p.flat('#37393a', w.x - 0.6, w.x + 0.6, 0.75, 1.3, 0.02);
    p.surround(TRIM, { x: w.x, w: 1.2, lo: 0.75, hi: 1.3 }, 0, 0.1, 0.05, 0);
    p.pane(w, -0.28, SASH, 2, 3, 0.08);
    p.surround(TRIM, w, 0, 0.22, 0.1, 0.2);
    p.hood(TRIM, w.x, 1.05, 5.25, 0, 0, 0.36);
    for (let k = 0; k < 6; k++) p.box(IRON, w.x - 0.6 + k * 0.24 - 0.02, w.x - 0.6 + k * 0.24 + 0.02, 2, 4.9, 0.12, 0.16);
    for (const y of [2.4, 3.2, 4, 4.7]) p.box(IRON, w.x - 0.68, w.x + 0.68, y, y + 0.05, 0.1, 0.17);
  });
  for (const [a, b] of gate < 0 ? [[0, len]] : [[0, xs[gate] - 2.7], [xs[gate] + 2.7, len]]) p.box(TRIM, a, b, 6.65, 6.95, 0, 0.2);
  const noble = xs.map((x): Win => ({ x, w: 1.4, lo: 8.3, hi: 11.3 }));
  p.wall(WALL, 0, len, 6.8, 13.9, noble, 0, 0.3);
  noble.forEach((w, i) => {
    p.pane(w, -0.22, SASH, 2, 4, 0.08);
    p.surround(TRIM, w, 0, 0.24, 0.1, 0.2);
    if (i !== gate) p.box(TRIM, w.x - 1, w.x + 1, 7, 7.95, 0, 0.08);
    for (const s of [-1, 1]) scroll(p, TRIM, w.x + s * 0.86, 11.35, 11.95, 0, 0.3, 0.18);
    p.hood(TRIM, w.x, 1.2, 11.95, 0, inner(i) ? 2 : 1, 0.45, 0.62);
  });
  p.box(TRIM, 0, len, 13.75, 14.05, 0, 0.18);
  const upper = xs.map((x, i): Win => ({ x, w: 1.4, lo: 14.7, hi: inner(i) ? 18.1 : 17.6, arch: inner(i) }));
  p.wall(WALL, 0, len, 13.9, 20, upper, 0, 0.3);
  upper.forEach((w, i) => {
    if (inner(i)) p.pane(w, -0.22, SASH, 2, 4, 0.08);
    else {
      // closed shutters
      p.flat(SHUTTER, w.x - 0.7, w.x + 0.7, 14.7, 17.6, -0.18);
      for (let y = 14.85; y < 17.5; y += 0.3) p.flat('#583a2b', w.x - 0.62, w.x + 0.62, y, y + 0.09, -0.17);
      p.box('#583a2b', w.x - 0.05, w.x + 0.05, 14.7, 17.6, -0.18, -0.13);
    }
    p.surround(TRIM, w, 0, 0.24, 0.1, 0.2);
    if (!inner(i)) for (const s of [-1, 1]) scroll(p, TRIM, w.x + s * 0.86, 17.7, 18.4, 0, 0.3, 0.18);
    p.hood(TRIM, w.x, 1.15, 18.4, 0, inner(i) ? 2 : 0, 0.42, 0.4);
  });
  const attic = xs.map((x): Win => ({ x, w: 1.35, lo: 21.4, hi: 22.6 }));
  p.box(TRIM, 0, len, 19.9, 20.15, 0, 0.14);
  p.wall(WALL, 0, len, 20, EAVES, attic, 0, 0.25);
  for (const w of attic) {
    p.pane(w, -0.18, SASH, 2, 2, 0.08);
    p.surround(TRIM, w, 0, 0.14, 0.05, 0.12);
  }
  p.dentils(TRIM, 0, len, 23.6, 24.7, 0, 0.62, 1.45, 0.42);
}

/** four columns and a balcony round the gate */
function portal(p: Part, x: number) {
  p.box(TRIM, x - 4.2, x + 4.2, 0.2, 6.2, 0, 0.3);
  const gate: Win = { x, w: 2.7, lo: 0.2, hi: 5.2, arch: true };
  p.wall(TRIM, x - 1.8, x + 1.8, 0.2, 6.2, [gate], 0.7, 0.5);
  p.flat('#241d17', x - 1.35, x + 1.35, 0.2, 5.2, 0.31);
  for (const s of [-1, 1]) {
    p.box(OAK, x + s * 1.2 - 0.15, x + s * 1.2 + 0.15, 0.2, 4, 0.32, 0.42);
    for (const [d, z] of [[2.2, 1.55], [3.5, 1]]) {
      p.box(TRIM, x + s * d - 0.45, x + s * d + 0.45, 0.2, 1.1, 0, z + 0.45);
      p.column(TRIM, x + s * d, z, 1.1, 5.75, 0.33, 10);
    }
    p.box(TRIM, x + s * 2.85 - 1.2, x + s * 2.85 + 1.2, 5.75, 6.5, 0, 1.75);
    p.box(TRIM, x + s * 2.85 - 0.72, x + s * 2.85 + 0.72, 6.8, 7.68, 0.45, 1.85, true);
    p.box(TRIM, x + s * 2.85 - 0.8, x + s * 2.85 + 0.8, 7.68, 7.8, 0.4, 1.95, true);
  }
  p.box(TRIM, x - 1.7, x + 1.7, 5.9, 6.5, 0, 1.95);
  p.box(TRIM, x - 4.3, x + 4.3, 6.5, 6.8, 0, 2.15, true);
  p.balustrade(TRIM, x - 1.7, x + 1.7, 6.8, 0.95, 1.95, 0.32, 0.24);
  p.box(TRIM, x - 0.75, x + 0.75, 6.8, 7.78, 1.5, 2.1, true);
}

/** gate on Minoritenplatz: round pedestals for two atlantes, broken entablature, balustrade with carved posts */
function atlasGate(p: Part, x: number) {
  const gate: Win = { x, w: 2.7, lo: 0.2, hi: 5.6, arch: true };
  p.wall(TRIM, x - 1.75, x + 1.75, 0.2, 6.15, [gate], 0.2, 0.5);
  for (const s of [-1, 1]) p.box(TRIM, x + s * 1.75 - 0.01, x + s * 1.75 + 0.01, 0.2, 6.15, 0, 0.2);
  p.arc(TRIM, x, 4.25, 1.35, 1.62, 0.2, 0.32, 0, Math.PI, 24);
  p.flat(DOOR, x - 1.35, x + 1.35, 0.2, 4.2, -0.28);
  for (const s of [-1, 1]) for (const [y0, y1] of [[0.45, 1.55], [1.7, 2.75], [2.9, 3.95]]) for (const [m, d, z] of [['#3a1f1a', 0, 0.03], [DOOR, 0.05, 0.045]] as const) p.box(m, x + s * 0.69 - 0.5 + d, x + s * 0.69 + 0.5 - d, y0 + d, y1 - d, -0.28, -0.28 + z);
  p.box('#2f1a16', x - 0.03, x + 0.03, 0.2, 4.1, -0.28, -0.22);
  p.box('#3a1f1a', x - 1.35, x + 1.35, 4.1, 4.28, -0.3, -0.16);
  p.pane({ x, w: 2.7, lo: 4.28, hi: 5.6, arch: true }, -0.26, '#2c2522', 6, 2, 0.05);
  p.surround(TRIM, { x, w: 2.7, lo: 0.2, hi: 4.25 }, 0.2, 0.27, 0.12, 0);
  scroll(p, TRIM, x, 5.45, 6.2, 0.2, 0.55, 0.42);
  for (const s of [-1, 1]) {
    const c = x + s * 2.25;
    foliage(p, TRIM, x + s * 1.2, 5.75, 0.8, 0.5, 0.21);
    // round pedestal with a garland
    p.box(TRIM, c - 0.62, c + 0.62, 0.2, 1.1, 0, 1.34);
    p.lathe(TRIM, [[0.58, 1.1], [0.58, 1.22], [0.5, 1.32], [0.48, 1.4], [0.44, 1.46], [0.42, 2.92], [0.46, 2.95], [0.46, 3.02], [0.42, 3.05], [0.42, 3.15], [0, 3.15]], c, 0.72, 20);
    swag(p, TRIM, c - 0.34, c + 0.34, 2.7, 1.06, 0.3, 0.09, 7);
    // impost over the head: capital, relief block, broken entablature
    p.box(TRIM, c - 0.5, c + 0.5, 3.15, 6.15, 0, 0.3);
    p.box(TRIM, c - 0.52, c + 0.52, 6.1, 6.32, 0, 1.2);
    p.box(TRIM, c - 0.46, c + 0.46, 6.32, 7.1, 0, 1.1);
    foliage(p, TRIM, c, 6.72, 0.78, 0.62, 1.11);
    // carved post under the vase
    p.box(TRIM, c - 0.5, c + 0.5, 7.7, 7.84, 0.3, 1.26, true);
    p.box(TRIM, c - 0.42, c + 0.42, 7.84, 8.48, 0.38, 1.18, true);
    foliage(p, TRIM, c, 8.17, 0.66, 0.5, 1.19);
    p.box(TRIM, c - 0.52, c + 0.52, 8.48, 8.62, 0.28, 1.28, true);
  }
  p.box(TRIM, x - 1.79, x + 1.79, 6.15, 6.35, 0, 0.42);
  p.box(TRIM, x - 1.79, x + 1.79, 6.35, 7.1, 0, 0.36);
  for (const s of [-1, 1]) foliage(p, TRIM, x + s * 1.08, 6.72, 1.1, 0.55, 0.37);
  const [a, b] = [2.71, 1.79];
  p.run([[x - a, 0], [x - a, 1.1], [x - b, 1.1], [x - b, 0.36], [x + b, 0.36], [x + b, 1.1], [x + a, 1.1], [x + a, 0]], [[0, 7.05], [0.08, 7.1], [0.12, 7.22], [0.3, 7.34], [0.4, 7.5], [0.42, 7.62], [0, 7.72]], TRIM);
  p.balustrade(TRIM, x - 1.75, x + 1.75, 7.7, 0.85, 0.62, 0.3, 0.22);
}

export function buildLiechtenstein(): Part {
  const p = new Lean();
  const r = LIECHT_RING;
  const plan: Plan = { wall: WALL, sash: SASH, rows: [[2.1, 4.9, 1.3], [8.3, 11.3, 1.3], [14.7, 17.6, 1.3], [21.4, 22.6, 1.3]], bay: 4.4 };
  block(p, { ring: r, courts: LIECHT_COURTS, faces: LIECHT, tile: (_f, s) => (s > 0.35 ? SLATE : undefined), flat: LEAD, wall: WALL, base: 18, fronts: [0, 1, 5], street: plan, yard: plan, parapet: [[[r[0], r[1]], 0.5]] });
  p.on(r[0], r[1], (q, l) => {
    const xs = bays(0.6, l - 0.6, 13);
    side(q, l, xs, [4, 9]);
    portal(q, xs[6]);
    // colossal pilasters and the parapet over the middle
    for (let i = 4; i <= 9; i++) {
      const x = (xs[i - 1] + xs[i]) / 2;
      q.box(TRIM, x - 0.48, x + 0.48, 6.95, 8, 0, 0.36);
      q.box(TRIM, x - 0.4, x + 0.4, 8, 18.7, 0, 0.24);
      q.box(TRIM, x - 0.56, x + 0.56, 18.7, 19.9, 0, 0.4);
      for (const s of [-1, 1] as const) volute(q, TRIM, x + s * 0.42, 19.45, 0.36, 0.22, s, 0.14, 1.8);
      q.box(TRIM, x - 0.5, x + 0.5, EAVES, 28.9, -0.5, 0.35);
    }
    const [a, b] = [(xs[3] + xs[4]) / 2, (xs[8] + xs[9]) / 2];
    q.box(WALL, a, b, EAVES, 26.75, -0.6, 0.1, true);
    for (let i = 4; i < 9; i++) q.balustrade(TRIM, (xs[i - 1] + xs[i]) / 2 + 0.5, (xs[i] + xs[i + 1]) / 2 - 0.5, 26.75, 1.95, -0.1, 0.46, 0.36);
  });
  p.on(r[1], r[2], (q, l) => side(q, l, bays(0.8, l - 0.8, 9)));
  p.on(r[5], r[0], (q, l) => {
    const xs = bays(0.6, l - 0.6, 13);
    side(q, l, xs, [0, 0], 6);
    atlasGate(q, xs[6]);
  });
  p.run([r[5], r[0], r[1], r[2]], [[0.02, 24.7], [0.3, 24.8], [0.4, 25.2], [0.95, 25.5], [1.05, EAVES], [-0.5, EAVES + 0.2]], [TRIM, TRIM, TRIM, TRIM, LEAD]);
  // dormers over the short and the long side, white chimneys along the ridge
  for (const [a, b, n] of [[r[1], r[2], 9], [r[5], r[0], 12]] as Array<[Pt2, Pt2, number]>) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (const s of bays(2, l - 2, n)) {
      const [x, z] = along(a, b, s, -2.2);
      const h = roofAt(LIECHT, x, z);
      if (h > 26) dormer(p, x, h, z, Math.atan2(-(b[1] - a[1]), b[0] - a[0]), 1.7, 1.5, 2.4, '#46484b', SLATE, 1, SASH);
    }
  }
  for (const [x, z] of [[-539.5, -427.5], [-560.8, -417.5], [-566, -412], [-529, -425], [-526.5, -421.5], [-524.5, -415], [-521.5, -407.5], [-518, -400], [-515.5, -391], [-522, -391]]) p.chimney(x, z, 28, 35.4, 2.8, 0.9, 0.42, '#e4e0d6');
  // stones along the pavement
  for (const [a, b] of [[r[1], r[2]], [r[0], r[1]]]) p.on(a, b, (q, l) => {
    for (let x = 1.2; x < l; x += 3.6) if (Math.abs(x - l / 2) > 5 || l < 45) q.lathe(TRIM, [[0.22, 0.2], [0.2, 0.75], [0.12, 0.95], [0, 1.02]], x, 1.7, 7);
  });
  return p;
}

import type { Pt2 } from '../../../types';
import { ionic } from '../../heroes/eastKit';
import { Part, type V3 } from '../../heroes/iconicKit';
import { angleOf, BAY, bow, IN, MID, NW, OPEN, OUT, polar, rnd, SASH, SE, shade, STEP, STONE, WALL } from './plan';

/** The curved colonnade of 1823: 23 Ionic columns before a wall of glass doors, closed at both ends by a little temple front. */
const [ARCH, GLASS] = [3.34, 0.4];
/** floors of the colonnade and of the end pavilions, which lie lower */
const [FLOOR, LOW] = [0, -0.44];
const DEEP = -1.5;
/** eaves towards the court, ridge, eaves at the back: radius and height */
const [EAVE, RIDGE, REAR]: Pt2[] = [[IN - 0.34, 4.4], [18.02, 5.72], [22.2, 4.47]];
const [LEAD, DARK] = ['#4c5350', '#33383a'];

/** a pair of glass doors with fixed strips of glass beside them that run on behind the columns; z = 0 is the glass */
function lights(p: Part, x0: number, x1: number, centres: number[], floor: number, bars: number[], handles: number[]) {
  const [w, top] = [1.14, ARCH];
  const bar = (a: number, b: number, y: number, h: number, d = 0.045) => p.box(SASH, a, b, y - h / 2, y + h / 2, 0.005, d);
  const rail = floor + 0.24;
  const edge = [x0, ...centres.flatMap((c) => [c - w / 2, c + w / 2]), x1];
  for (let i = 0; i + 1 < edge.length; i++) {
    const [a, b] = [edge[i], edge[i + 1]];
    if (b - a < 0.05) continue;
    const door = i % 2 === 1;
    p.pane({ x: (a + b) / 2, w: b - a, lo: floor, hi: top }, 0, SASH, door ? 2 : 1, 1, door ? 0.06 : 0.045, '#2f3a40');
    // the lowest field of the doors is wood
    p.box(SASH, a, b, floor, rail - 0.03, 0.01, 0.04);
    p.detail(0.05, () => {
      for (const y of bars) bar(a + 0.02, b - 0.02, y, 0.035);
      if (!door) return;
      const m = (a + b) / 2;
      p.box(SASH, m - 0.055, m + 0.055, rail, bars[0] - 0.05, 0.045, 0.058);
      p.box(SASH, m - 0.016, m + 0.016, rail, bars[0] - 0.05, 0.058, 0.07);
      for (const s of [-1, 1]) p.box(shade(SASH, 0.9), m + s * (w / 4) - 0.2, m + s * (w / 4) + 0.2, floor + 0.05, rail - 0.07, 0.04, 0.048);
    });
    // heavier rail under the top lights
    bar(a, b, bars[0], 0.11, 0.06);
    if (door) for (const s of [-1, 1]) p.box(SASH, s < 0 ? a - 0.03 : b - 0.03, s < 0 ? a + 0.03 : b + 0.03, floor, top, 0.01, 0.075);
  }
  for (const c of handles) p.detail(0.03, () => {
    p.box('metal#a8a9a6', c + 0.028, c + 0.05, floor + 0.98, floor + 1.18, 0.058, 0.066);
    p.limb('metal#a8a9a6', [c + 0.039, floor + 1.12, 0.066], [c + 0.039, floor + 1.12, 0.11], 0.009, 0.009, 6);
    p.limb('metal#a8a9a6', [c + 0.039, floor + 1.12, 0.11], [c + 0.15, floor + 1.12, 0.11], 0.009, 0.008, 6);
  });
}

/** where the solid ends begin, as the wall runs from the south-eastern back corner round to the north-western one */
const [FROM, TO] = [MID + OPEN, MID - OPEN];
const PIER = 1.12;
const along = ([a, b]: [Pt2, Pt2], u: number, back = 0): Pt2 => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [dx, dz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  // both fronts look to -z
  const s = dx > 0 ? -1 : 1;
  return [a[0] + dx * u - s * dz * back * -1, a[1] + dz * u + s * dx * back * -1];
};
const long = ([a, b]: [Pt2, Pt2]) => Math.hypot(b[0] - a[0], b[1] - a[1]);
/** stretches of plain wall, each with its returns into the openings */
const SOLID: Pt2[][] = [
  [polar(OUT, 92.6), polar(OUT, 94), SE[1], along(SE, long(SE) - PIER), along(SE, long(SE) - PIER, GLASS)],
  [along(SE, PIER, GLASS), along(SE, PIER), SE[0], ...bow(IN, angleOf(SE[0]), FROM).slice(1), polar(IN + GLASS, FROM)],
  [polar(IN + GLASS, TO), ...bow(IN, TO, angleOf(NW[0])), along(NW, PIER), along(NW, PIER, GLASS)],
  [along(NW, long(NW) - PIER, GLASS), along(NW, long(NW) - PIER), NW[1], ...bow(OUT, angleOf(NW[1]), -73).slice(1)],
];
const BEAM: Pt2[] = [polar(OUT, 92.6), SE[1], SE[0], ...bow(IN, angleOf(SE[0]), angleOf(NW[0])).slice(1, -1), NW[0], NW[1], ...bow(OUT, angleOf(NW[1]), -73).slice(1)];

export function walls(p: Part) {
  for (const s of SOLID) {
    p.run(s, [[0, DEEP], [0, -0.3]], shade(WALL, 0.93));
    p.run(s, [[0.018, DEEP], [0.018, -0.3], [0, -0.28], [0, 2.98], [0.014, 2.99], [0.014, 3.13], [0.03, 3.14], [0.03, 3.23], [0.045, 3.25], [0.075, 3.3], [0.075, 3.335], [0, ARCH]], WALL);
  }
  // beam, plain frieze and cornice in one piece round fronts and bow
  p.run(BEAM, [[0, ARCH], [0, 3.69], [0.015, 3.7], [0.05, 3.77], [0.05, 3.815], [0, 3.83], [0, 4.02], [0.03, 4.04], [0.1, 4.09], [0.1, 4.105], [0.25, 4.115], [0.25, 4.235], [0.29, 4.26], [0.3, 4.285]], WALL);
  p.run(BEAM, [[0.3, 4.285], [0.31, 4.3], [0, 4.33]], LEAD);
  // its underside over the glass
  const under = (a: Pt2, b: Pt2, c: Pt2, d: Pt2) => p.quad(WALL, [a[0], ARCH, a[1]], [d[0], ARCH, d[1]], [c[0], ARCH, c[1]], [b[0], ARCH, b[1]], 0.8);
  const [i, o] = [bow(IN, FROM, TO), bow(IN + GLASS + 0.05, FROM, TO)];
  for (let k = 0; k + 1 < i.length; k++) under(i[k], i[k + 1], o[k + 1], o[k]);
  for (const end of [NW, SE]) {
    const l = long(end);
    const [a, b] = [along(end, PIER), along(end, l - PIER)];
    const [c, d] = [along(end, l - PIER, GLASS), along(end, PIER, GLASS)];
    if (end === NW) under(a, b, c, d); else under(b, a, d, c);
  }
}

/** columns and glass of the bow, steps down into the court */
export function colonnade(p: Part) {
  const col = new Part();
  ionic(col, STONE, 0, 0, FLOOR, ARCH, 0.2, false, 22);
  for (let k = -11; k <= 11; k++) {
    const a = MID + k * BAY;
    const [x, z] = polar(IN + 0.235, a);
    p.add(col, x, 0, z, Math.PI + (a * Math.PI) / 180);
  }
  // a bay from column to column; the outermost ones end at the solid wall
  for (let k = -12; k < 12; k++) {
    const mid = MID + (k + 0.5) * BAY;
    const [a, b] = [Math.min(mid + BAY / 2, FROM), Math.max(mid - BAY / 2, TO)];
    const r = IN + GLASS;
    p.on(polar(r, a), polar(r, b), (q, l) => {
      const c = l / 2 + r * Math.sin(((mid - (a + b) / 2) * -Math.PI) / 180);
      lights(q, 0, l, [c], FLOOR, [2.56, 1.76, 1.0], (k + 24) % 3 === 0 ? [c] : []);
    });
  }
  // terrace before the columns and two steps of dark granite, laid in long blocks
  const tread = (r0: number, r1: number, y: number, low: number, seed: number) => {
    for (let a = FROM - 0.2, i = 0; a > TO + 0.21; i++) {
      const b = Math.max(TO + 0.2, a - 5.4 - 2.6 * rnd(i, seed));
      const [n, tone] = [Math.max(1, Math.round((a - b) / 1.8)), 0.92 + 0.14 * rnd(i, seed + 3)];
      for (let j = 0; j < n; j++) {
        const [u, v] = [a - ((a - b) * j) / n - (j ? 0 : 0.03), a - ((a - b) * (j + 1)) / n];
        const [q0, q1, s0, s1] = [polar(r0, u), polar(r0, v), polar(r1, u), polar(r1, v)];
        p.quad(STEP, [q0[0], low, q0[1]], [q1[0], low, q1[1]], [q1[0], y, q1[1]], [q0[0], y, q0[1]], tone * 0.95);
        p.quad(STEP, [q0[0], y, q0[1]], [q1[0], y, q1[1]], [s1[0], y, s1[1]], [s0[0], y, s0[1]], tone);
      }
      a = b;
    }
  };
  tread(13.15, IN + GLASS + 0.05, FLOOR, -0.26, 1);
  tread(12.8, 13.2, -0.25, DEEP, 2);
  // the ends of the steps
  for (const [a, s] of [[FROM - 0.2, 1], [TO + 0.2, -1]]) for (const [r0, r1, y] of [[13.15, IN + 0.1, FLOOR], [12.8, 13.2, -0.25]]) {
    const [u, v] = [polar(r0, a), polar(r1, a)];
    const f: V3[] = [[u[0], DEEP, u[1]], [v[0], DEEP, v[1]], [v[0], y, v[1]], [u[0], y, u[1]]];
    p.quad(STEP, ...((s < 0 ? f : [...f].reverse()) as [V3, V3, V3, V3]), 0.9);
  }
}

/** one of the two temple fronts, drawn from its left to its right corner; z = 0 is the wall */
export function front(p: Part, l: number) {
  const c = l / 2;
  p.add(((q) => { lights(q, PIER, l - PIER, [c - 1.97, c, c + 1.97], LOW, [2.24, 1.364, 0.563], [c]); return q; })(new Part()), 0, 0, -GLASS);
  for (const s of [-1, 1]) ionic(p, STONE, c + s * 0.99, -0.235, LOW, ARCH, 0.21, false, 22);
  // small lamp beside the left door, sign over the middle one
  p.box('#23262a', PIER + 0.1, PIER + 0.27, 2.74, 2.93, -GLASS + 0.07, -GLASS + 0.12);
  p.box('glow#f1efe2', PIER + 0.12, PIER + 0.25, 2.76, 2.91, -GLASS + 0.12, -GLASS + 0.125);
  p.box('#d9d6cb', c - 0.14, c + 0.16, 3.22, 3.28, -GLASS + 0.07, -GLASS + 0.12, true);
  // two worn steps, the upper one as wide as the whole front
  const blocks = (x0: number, x1: number, y: number, low: number, z0: number, z1: number, seed: number) => {
    const n = Math.round((x1 - x0) / 1.5);
    let u = x0;
    for (let i = 0; i < n; i++) {
      const v = i === n - 1 ? x1 : x0 + ((i + 1 + (rnd(i, seed) - 0.5) * 0.4) * (x1 - x0)) / n;
      p.box(STEP, u + 0.003, v - 0.003, low, y - 0.006 * rnd(i, seed + 5), z0, z1, false, 0.92 + 0.14 * rnd(i, seed + 9));
      u = v;
    }
  };
  blocks(-0.32, l + 0.32, LOW - 0.02, DEEP, -0.02, 0.34, 11);
  blocks(0.75, l - 0.75, LOW - 0.21, DEEP, 0.34, 0.69, 12);
  p.box(STEP, PIER, l - PIER, LOW - 0.1, LOW - 0.021, -GLASS, 0.02);
  // gable: field, round window, slanting cornice under the dark metal edge
  const slope = (RIDGE[1] - EAVE[1]) / (c + 0.34);
  const top = (x: number) => RIDGE[1] - Math.abs(x - c) * slope;
  p.tri(WALL, [0, 4.3, 0], [l, 4.3, 0], [c, top(c) - 0.2, 0]);
  for (const s of [-1, 1]) {
    const e = s < 0 ? -0.34 : l + 0.34;
    const band = (m: string, d0: number, d1: number, z0: number, z1: number) => {
      // a strip below the roof line, cut off level where the lower cornice begins
      const at = (d: number): V3[] => { const x = Math.max(0, (top(e) - d - 4.3) / -slope); return [[e - s * x, Math.max(4.3, top(e) - d), z1], [c, top(c) - d, z1]]; };
      const [u, v] = [at(d0), at(d1)];
      const f = (...q: V3[]) => p.quad(m, ...((s < 0 ? q : [...q].reverse()) as [V3, V3, V3, V3]));
      f(v[0], v[1], u[1], u[0]);
      const back = (q: V3): V3 => [q[0], q[1], z0];
      f(back(v[0]), back(v[1]), v[1], v[0]);
      if (top(e) - d1 < 4.3) f([e, 4.3, z1], v[0], v[0], u[0]);
    };
    band(WALL, 0.25, 0.42, 0, 0.16);
    band(WALL, 0.23, 0.255, 0, 0.185);
    band(WALL, 0.11, 0.235, 0, 0.29);
    band(DARK, -0.02, 0.115, 0, 0.37);
  }
  const [x, y, r] = [c + 0.02, 4.83, 0.3];
  p.arc(SASH, x, y, r, r + 0.055, 0, 0.05, 0, Math.PI * 2, 32);
  p.arc('glass#2b3640', x, y, 0, r, 0, 0.012, 0, Math.PI * 2, 32);
  p.arc(SASH, x, y, 0.13, 0.155, 0.012, 0.035, 0, Math.PI * 2, 24);
  for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2; const [cx, cy] = [Math.cos(a), Math.sin(a)]; p.box(SASH, x + Math.min(cx * 0.15, cx * r) - Math.abs(cy) * 0.012, x + Math.max(cx * 0.15, cx * r) + Math.abs(cy) * 0.012, y + Math.min(cy * 0.15, cy * r) - Math.abs(cx) * 0.012, y + Math.max(cy * 0.15, cy * r) + Math.abs(cx) * 0.012, 0.012, 0.035); }
}

export function fronts(p: Part) {
  p.on(NW[0], NW[1], front);
  p.on(SE[1], SE[0], front);
}

/** Two slopes round the bow: grey-green sheets in standing seams towards the court, old red ones behind. */
export function roof(p: Part) {
  // the ends stand out over the gables
  const end = (e: [Pt2, Pt2], r: number, s: number) => {
    const [a, b] = e.map(angleOf);
    return a + ((b - a) * (r - IN)) / (OUT - IN) + (s * 0.37 * 180) / Math.PI / r;
  };
  const [a0, a1] = [(r: number) => end(NW, r, -1), (r: number) => end(SE, r, 1)];
  /** t runs from the north-western end (0) to the south-eastern one (1) */
  const at = (r: number, y: number, t: number): V3 => { const [x, z] = polar(r, a0(r) + (a1(r) - a0(r)) * t); return [x, y, z]; };
  const n = 78;
  const face = (m: string, u: Pt2, v: Pt2, i: number, f0 = 0, f1 = 1, light = 1) => {
    const g = (f: number): Pt2 => [u[0] + (v[0] - u[0]) * f, u[1] + (v[1] - u[1]) * f];
    const [p0, p1] = [g(f0), g(f1)];
    const [t0, t1] = [i / n, (i + 1) / n];
    // the outer slope climbs the other way
    if (u[0] < v[0]) p.quad(m, at(...p0, t1), at(...p0, t0), at(...p1, t0), at(...p1, t1), light);
    else p.quad(m, at(...p0, t0), at(...p0, t1), at(...p1, t1), at(...p1, t0), light);
  };
  const seam = (m: string, u: Pt2, v: Pt2, t: number, h: number, w: number, light: number) => {
    const [a, b] = [at(u[0], u[1], t), at(v[0], v[1], t)];
    const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
    const [nx, nz] = [((b[2] - a[2]) / l) * w, (-(b[0] - a[0]) / l) * w];
    const q = (e: V3, s: number, y: number): V3 => [e[0] + s * nx, e[1] + y, e[2] + s * nz];
    p.quad(m, q(a, 1, h), q(b, 1, h), q(b, -1, h), q(a, -1, h), light);
    p.quad(m, q(a, 1, 0), q(b, 1, 0), q(b, 1, h), q(a, 1, h), light * 0.8);
    p.quad(m, q(b, -1, 0), q(a, -1, 0), q(a, -1, h), q(b, -1, h), light * 0.8);
    p.quad(m, q(a, -1, 0), q(a, 1, 0), q(a, 1, h), q(a, -1, h), light * 0.9);
  };
  const [GREY, RED, GREEN] = ['#5f7067', '#80685d', '#6d8a7a'];
  for (let i = 0; i < n; i++) {
    const a = a0(18) + ((a1(18) - a0(18)) * (i + 0.5)) / n;
    // the northern part of the inner slope was laid later and is paler
    face(a < -40 ? '#67786f' : shade(GREY, 0.97 + 0.06 * rnd(i, 4)), EAVE, RIDGE, i);
    // the back is pieced together from flat sheets, each weathered in its own way; one strip was renewed in green
    const green = a > 41.5 && a < 47;
    let f = 0;
    const rows = 4 + Math.floor(rnd(i, 7) * 2);
    for (let j = 0; j < rows; j++) {
      const g = j === rows - 1 ? 1 : (j + 1 + (rnd(i, j + 20) - 0.5) * 0.3) / rows;
      const k = 0.9 + 0.17 * rnd(i * 1.7, j + 3);
      face(green ? shade(GREEN, 0.96 + 0.08 * rnd(i, j)) : shade(rnd(i, j + 40) > 0.8 ? '#7d6f62' : a < -25 ? '#775c51' : RED, k), REAR, RIDGE, i, f, g);
      f = g;
    }
  }
  p.detail(0.05, () => {
    for (let i = 0; i <= n; i++) seam(GREY, EAVE, RIDGE, i / n, 0.035, 0.011, 0.72);
    for (let i = 0; i <= n; i++) seam(RED, REAR, RIDGE, i / n, 0.016, 0.02, 0.5);
  });
  // ridge, folded edges at the eaves
  p.curve(() => { for (let i = 0; i < n; i++) for (const [r0, r1, y0, y1] of [[17.86, 17.93, 5.7, 5.755], [17.93, 18.11, 5.755, 5.755], [18.11, 18.18, 5.755, 5.7]]) p.quad(LEAD, at(r0, y0, (i + 1) / n), at(r0, y0, i / n), at(r1, y1, i / n), at(r1, y1, (i + 1) / n)); });
  for (let i = 0; i < n; i++) {
    const [t0, t1] = [i / n, (i + 1) / n];
    p.quad(LEAD, at(EAVE[0], 4.28, t1), at(EAVE[0], 4.28, t0), at(EAVE[0], EAVE[1], t0), at(EAVE[0], EAVE[1], t1));
    p.quad(LEAD, at(EAVE[0] + 0.06, 4.285, t0), at(EAVE[0], 4.28, t0), at(EAVE[0], 4.28, t1), at(EAVE[0] + 0.06, 4.285, t1), 0.8);
    p.quad(shade(RED, 0.8), at(REAR[0], 4.05, t0), at(REAR[0], 4.05, t1), at(REAR[0], REAR[1], t1), at(REAR[0], REAR[1], t0));
    p.quad(shade(RED, 0.8), at(REAR[0], 4.05, t1), at(REAR[0], 4.05, t0), at(OUT - 0.1, 4.05, t0), at(OUT - 0.1, 4.05, t1), 0.7);
  }
  // cables of the lightning rod over the ridge, some vents in the back
  p.detail(0.02, () => { for (const a of [-52, -14, 9, 38, 71]) { const t = (a - a0(18)) / (a1(18) - a0(18)); let [u, v] = [at(EAVE[0], EAVE[1] + 0.05, t), at(RIDGE[0], RIDGE[1] + 0.08, t + 0.004)]; p.limb('#3a3d3c', u, v, 0.008, 0.008, 4); u = v; v = at(REAR[0], REAR[1] + 0.05, t + 0.012); p.limb('#3a3d3c', u, v, 0.008, 0.008, 4); } });
  for (const [r, a] of [[20.4, -61], [19.8, -33], [20.8, 14], [20.1, 60], [19.6, 78]]) {
    const y = REAR[1] + ((REAR[0] - r) / (REAR[0] - RIDGE[0])) * (RIDGE[1] - REAR[1]);
    const [x, z] = polar(r, a);
    p.lathe('#5c4a42', [[0.07, y - 0.05], [0.07, y + 0.2], [0.1, y + 0.2], [0.1, y + 0.26], [0, y + 0.29]], x, z, 12);
  }
}

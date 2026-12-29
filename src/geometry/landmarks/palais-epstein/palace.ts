import type { Pt2 } from '../../../types';
import { bays, lines } from '../../heroes/eastKit';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { scroll } from '../../heroes/palaceKit';
import { mask } from '../../heroes/ringOrnament';
import { flute } from '../parlament/order';

/**
 * Fronts, portal and roofs. Axes and heights were taken from "Palais Epstein Ansicht 1–3" (corner views with upright verticals) set against the footprint,
 * ornament from "Palais Epstein Vienna June 2006 234", roofs from the city's roof model and the orthophoto of 2025.
 */

const SAND = '#dcc89f';
const PALE = '#e3d1ab';
const ROUGH = '#b0a591';
const TERRA = '#dcb491';
const SOCLE = '#d2ccc0';
const WOOD = '#5f4230';
const GLASS = '#37444c';
const SHEET = 'seam#8d989c';
const EDGE = '#5d6466';

/** length of the front on the Ring, depth of the side fronts */
const [L, D] = [48.17, 28.45];
/** ledges over the ground floor and the two main floors; eaves */
const [Y1, Y2, Y3, EAVE] = [6.73, 12.23, 17.84, 22.15];
/** wall of the upper floors behind the face of the ground floor */
const IN = -0.12;

interface Axis { x: number; wide: boolean; hood: boolean }

// ---------------------------------------------------------------- stone work

/** rough grey blocks with smooth raised borders; arches keep their ring of voussoirs free */
function rustic(p: Part, x0: number, x1: number, y0: number, y1: number, wins: Win[]) {
  p.wall(SAND, x0, x1, y0, y1, wins, 0, 0.42);
  const rows = Math.round((y1 - y0) / 0.405);
  const h = (y1 - y0) / rows;
  const [g, b, f] = [0.012, 0.055, 0.055];
  p.detail(0.07, () => {
    for (let r = 0; r < rows; r++) {
      const [lo, hi] = [y0 + r * h + g, y0 + (r + 1) * h - g];
      let runs: Pt2[] = [[x0, x1]];
      for (const o of wins) {
        const top = o.hi - o.w / 2;
        const R = o.w / 2 + 0.88;
        const half = hi < top - 0.02 ? o.w / 2 + 0.24 : lo - top < R ? Math.sqrt(R * R - Math.max(0, lo - top) ** 2) : 0;
        if (half && hi > o.lo - 0.75) runs = runs.flatMap(([a, c]): Pt2[] => [[a, Math.min(c, o.x - half)], [Math.max(a, o.x + half), c]]).filter(([a, c]) => c - a > 0.16);
      }
      for (const [a, c] of runs) {
        const n = Math.max(1, Math.round((c - a) / 1.22));
        const w = (c - a) / n;
        const shift = r % 2 && n > 1 ? w / 2 : 0;
        const cuts = [a, ...Array.from({ length: n }, (_, i) => a + w * (i + 1) - shift).filter((x) => x > a + 0.2 && x < c - 0.2), c];
        for (let i = 0; i + 1 < cuts.length; i++) {
          const [l, e] = [cuts[i] + g, cuts[i + 1] - g];
          const k = Math.min(b, (e - l) / 4);
          const o: V3[] = [[l, lo, 0], [e, lo, 0], [e, hi, 0], [l, hi, 0]];
          const q: V3[] = [[l + k, lo + b, f], [e - k, lo + b, f], [e - k, hi - b, f], [l + k, hi - b, f]];
          for (let j = 0; j < 4; j++) p.quad(SAND, o[j], o[(j + 1) % 4], q[(j + 1) % 4], q[j], [0.88, 0.96, 1.05, 0.98][j]);
          p.quad(ROUGH, q[0], q[1], q[2], q[3], 0.93 + (((r * 17 + i * 29 + Math.round(a * 7)) % 11) / 11) * 0.14);
        }
      }
    }
  });
}

/** arch of the ground floor: smooth frame, wedge blocks, lion on the keystone */
function arch(p: Part, o: Win) {
  const [y, r] = [o.hi - o.w / 2, o.w / 2];
  p.surround(PALE, o, 0, 0.22, 0.1, 0);
  const n = o.w > 1.3 ? 13 : 11;
  const [r0, r1] = [r + 0.23, r + 0.86];
  const at = (i: number, q: number, z: number, inset = 0): V3 => {
    const a = Math.PI - (Math.PI * (i + inset)) / n;
    return [o.x + Math.cos(a) * q, y + Math.sin(a) * q, z];
  };
  p.detail(0.08, () => {
    for (let i = 0; i < n; i++) {
      const c = [at(i, r0, 0, 0.04), at(i + 1, r0, 0, -0.04), at(i + 1, r1, 0, -0.04), at(i, r1, 0, 0.04)];
      const q = [at(i, r0 + 0.05, 0.06, 0.2), at(i + 1, r0 + 0.05, 0.06, -0.2), at(i + 1, r1 - 0.06, 0.06, -0.16), at(i, r1 - 0.06, 0.06, 0.16)];
      // points run clockwise seen from the street
      for (let j = 0; j < 4; j++) p.quad(SAND, c[j], c[(j + 1) % 4], q[(j + 1) % 4], q[j], j % 2 ? 0.94 : 1.03);
      p.quad(ROUGH, q[0], q[1], q[2], q[3], 0.95 + ((i * 5) % 7) * 0.015);
    }
  });
  mask(p, TERRA, o.x, o.hi + 0.46, 0.1, 0.42, true);
}

/** garland with ribbons about a lion's head, w by h, centred */
function garland(p: Part, x: number, y0: number, y1: number, w: number, z: number, frame = true, m: Mat = TERRA) {
  const h = y1 - y0;
  if (frame) {
    p.box(m, x - w / 2 - 0.07, x + w / 2 + 0.07, y0 - 0.07, y0, z, z + 0.05);
    p.box(m, x - w / 2 - 0.07, x + w / 2 + 0.07, y1, y1 + 0.07, z, z + 0.07);
    for (const s of [-1, 1]) p.box(m, x + s * (w / 2 + 0.035) - 0.035, x + s * (w / 2 + 0.035) + 0.035, y0, y1, z, z + 0.05);
  }
  // fruit strung on a cord, thick in the middle; finer where one stands before it
  const near = y0 < 5;
  const n = near ? 26 : 14;
  // rounded over from the lower to the upper edge, swelling and shrinking from fruit to fruit
  const round = near ? [[-1, 0], [-0.62, 0.72], [0, 1], [0.62, 0.72], [1, 0]] : [[-1, 0], [-0.45, 0.9], [0.45, 0.9], [1, 0]];
  const at = (i: number, [e, o]: number[]): V3 => {
    const u = i / n - 0.5;
    const r = h * (0.21 - 0.42 * u * u) * [1, 1.12, 0.74, 1.05, 0.7][i % 5];
    return [x + u * w * 0.78 - u * e * r * 1.6, y0 + h * (0.22 + 1.95 * u * u) + e * r, z + o * r * 0.85];
  };
  p.curve(() => {
    for (let i = 0; i < n; i++) for (let j = 0; j + 1 < round.length; j++) p.quad(m, at(i, round[j]), at(i + 1, round[j]), at(i + 1, round[j + 1]), at(i, round[j + 1]), 0.92 + 0.05 * j);
  });
  if (near) mask(p, m, x, y0 + h * 0.76, z, h * 0.42, true);
  else p.ball(m, [x, y0 + h * 0.78, z], [h * 0.13, h * 0.17, h * 0.13], 5);
  for (const s of [-1, 1]) {
    const e: Pt2 = [x + s * w * 0.385, y0 + h * 0.76];
    p.ball(m, [e[0], e[1], z + 0.01], [h * 0.12, h * 0.12, h * 0.09], 6);
    const cord: [Pt2, Pt2, number][] = [
      [e, [e[0] + s * w * 0.055, y0 + h * 0.42], 0.045], [[e[0] + s * w * 0.055, y0 + h * 0.42], [e[0] + s * w * 0.03, y0 + h * 0.1], 0.06],
      [e, [x + s * w * 0.24, y0 + h * 0.7], 0.035], [[x + s * w * 0.24, y0 + h * 0.7], [x + s * w * 0.09, y0 + h * 0.84], 0.035],
    ];
    for (const [c, d, r] of cord) p.limb(m, [c[0], c[1], z + 0.012], [d[0], d[1], z + 0.012], Math.min(0.029, h * r * 1.3), Math.min(0.029, h * r * 1.5), near ? 4 : 3);
  }
}

/** smooth pilaster with a leafy capital of burnt clay */
const pilaster = (p: Part, x: number, w: number, y0: number, y1: number, d: number) => flute(p, x, w, y0, y1, IN, d, 0, TERRA, PALE);

/** grey facing between pilasters, flush blocks with sand-coloured joints */
function facing(p: Part, x0: number, x1: number, y0: number, y1: number, wins: Win[]) {
  p.wall(PALE, x0 - IN, x1 + IN, y0, y1, wins, IN, 0.32);
  p.courses(ROUGH, x0 - IN, x1 + IN, y0, y1, IN, 0.03, 0.4, wins.map((o) => ({ ...o, w: o.w + 0.62, lo: y0, hi: o.hi + 0.32 })), 0.72, 0.03);
}

/** balustrade under a window: five bellied balusters of clay between two blocks, sill as handrail */
function apron(p: Part, x: number, w: number, y0: number, y1: number, n: number) {
  const z = IN;
  p.box(PALE, x - w / 2, x + w / 2, y0, y1 - 0.1, z, z + 0.05);
  for (const s of [-1, 1]) p.box(PALE, x + s * (w / 2 - 0.12) - 0.12, x + s * (w / 2 - 0.12) + 0.12, y0, y1 - 0.1, z, z + 0.26);
  p.box(PALE, x - w / 2 - 0.05, x + w / 2 + 0.05, y1 - 0.1, y1, z - 0.3, z + 0.32);
  const h = y1 - 0.1 - y0;
  for (const u of bays(x - w / 2 + 0.24, x + w / 2 - 0.24, n)) p.lathe(TERRA, [[0.05, 0], [0.085, 0.27], [0.085, 0.42], [0.04, 0.72], [0.07, 0.88], [0.07, 1]].map(([r, v]): Pt2 => [r, y0 + v * h]), u, z + 0.15, 8);
}

function windows(p: Part, o: Win, wide: boolean) {
  const z = IN - 0.28;
  p.pane(o, z, WOOD, 2, 1, 0.08, GLASS);
  const [f, y] = [z + 0.05, o.lo + (o.hi - o.lo) * 0.68];
  p.box(WOOD, o.x - o.w / 2, o.x + o.w / 2, y - 0.06, y + 0.06, z, f + 0.05);
  if (wide) {
    // stout post between two lights
    p.box(WOOD, o.x - 0.1, o.x + 0.1, o.lo, o.hi, z, f + 0.07);
    p.box(WOOD, o.x - 0.13, o.x + 0.13, y + 0.02, y + 0.12, z, f + 0.1);
  }
  p.surround(PALE, o, IN, 0.27, 0.1, 0);
  // ears of the frame
  for (const s of [-1, 1]) p.box(PALE, o.x + s * (o.w / 2 + 0.3) - 0.05, o.x + s * (o.w / 2 + 0.3) + 0.05, o.hi - 0.16, o.hi + 0.27, IN, IN + 0.1);
}

/** hood on scrolls with a garland between them; `peak`: with a gable */
function hood(p: Part, x: number, w: number, y: number, peak: boolean) {
  const hw = w / 2 + 0.52;
  garland(p, x, y - 0.4, y - 0.06, w + 0.3, IN, false);
  for (const s of [-1, 1]) scroll(p, TERRA, x + s * (hw - 0.16), y - 0.46, y, IN, 0.3, 0.2);
  p.box(PALE, x - hw, x + hw, y, y + 0.07, IN, IN + 0.36);
  p.box(PALE, x - hw - 0.08, x + hw + 0.08, y + 0.07, y + 0.18, IN, IN + 0.46);
  if (!peak) return p.box(EDGE, x - hw - 0.09, x + hw + 0.09, y + 0.18, y + 0.195, IN, IN + 0.47);
  const [b, t] = [y + 0.18, y + 0.62];
  // reaches up into the sloping cornice, so no light falls between
  p.prism(PALE, [[x - hw - 0.1, b], [x + hw + 0.1, b], [x + hw + 0.1, b + 0.04], [x, t + 0.04], [x - hw - 0.1, b + 0.04]], IN, IN + 0.12);
  for (const s of [-1, 1]) {
    const e = x + s * (hw + 0.1);
    const o: Pt2[] = [[e, b], [e, b + 0.12], [x, t + 0.12], [x, t]];
    p.prism(PALE, s > 0 ? o : o.reverse(), IN, IN + 0.48);
    const c: Pt2[] = [[e, b + 0.12], [e, b + 0.14], [x, t + 0.14], [x, t + 0.12]];
    p.prism(EDGE, s > 0 ? c : c.reverse(), IN, IN + 0.5);
  }
}

// ---------------------------------------------------------------- cornices

/** scrolled brackets of burnt clay under the ledge of the ground floor */
function shelf(p: Part, l: number, z = 0) {
  const n = Math.round(l / 0.56);
  for (let i = 0; i < n; i++) scroll(p, TERRA, ((i + 0.5) * l) / n, 5.72, 6.36, z + 0.05, 0.56, 0.27);
}
const SHELF: Pt2[] = [[-0.1, 5.5], [0.08, 5.52], [0.08, 5.6], [0.04, 5.63], [0.04, 6.33], [0.12, 6.36], [0.68, 6.38], [0.68, 6.5], [0.74, 6.55], [0.8, 6.66], [0.8, 6.71], [-0.4, Y1]];

function belt(p: Part, l: number, y0: number, y1: number, blocks: boolean) {
  const h = y1 - y0;
  const z = IN + 0.12;
  p.dentils(TERRA, 0, l, y0 + h * 0.5, y0 + h * 0.58, z + 0.06, z + 0.16, 0.17, 0.1);
  if (!blocks) return;
  const n = Math.round(l / 0.4);
  p.detail(0.15, () => {
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) * l) / n;
      p.box(TERRA, x - 0.09, x + 0.09, y0 + h * 0.61, y0 + h * 0.76, z + 0.1, z + 0.4);
      p.quad(TERRA, [x - 0.07, y0 + h * 0.6, z + 0.12], [x + 0.07, y0 + h * 0.6, z + 0.12], [x + 0.07, y0 + h * 0.62, z + 0.38], [x - 0.07, y0 + h * 0.62, z + 0.38], 0.8);
    }
  });
}
const beltProfile = (y0: number, y1: number, out: number): Pt2[] => {
  const h = y1 - y0;
  const s = 0.12;
  return [[-0.3, y0], [s + 0.03, y0], [s + 0.03, y0 + h * 0.1], [s + 0.06, y0 + h * 0.11], [s + 0.06, y0 + h * 0.2], [s + 0.13, y0 + h * 0.25], [s + 0.02, y0 + h * 0.27], [s + 0.02, y0 + h * 0.47], [s + 0.07, y0 + h * 0.5], [s + 0.07, y0 + h * 0.59], [s + 0.12, y0 + h * 0.6], [s + 0.12, y0 + h * 0.76], [out * 0.86, y0 + h * 0.77], [out * 0.86, y0 + h * 0.88], [out, y0 + h * 0.97], [out, y1 - 0.02], [-0.3, y1]];
};

/** bearded or veiled head on a tapering pillar with a scrolled front, under a basket: one of some sixty along the top floor */
let HERM: Part | null = null;
function herm(): Part {
  if (HERM) return HERM;
  const p = (HERM = new Part());
  const m = TERRA;
  // pillar, narrow at the foot
  const [a, b] = [0.1, 0.17];
  const [y0, y1] = [0, 1.05];
  p.quad(m, [-a, y0, 0.12], [a, y0, 0.12], [b, y1, 0.2], [-b, y1, 0.2]);
  p.quad(m, [a, y0, 0.12], [a, y0, 0], [b, y1, 0], [b, y1, 0.2], 0.92);
  p.quad(m, [-a, y0, 0], [-a, y0, 0.12], [-b, y1, 0.2], [-b, y1, 0], 0.92);
  p.box(m, -0.16, 0.16, 0, 0.08, 0, 0.16);
  // strip of clay on the wall behind
  p.box(m, -0.23, 0.23, 0.02, 2.13, -0.03, 0.025, false, 0.94);
  p.box(m, -0.27, 0.27, 0, 0.14, -0.03, 0.05);
  // scroll before the waist, ending in a bud
  p.detail(0.12, () => p.curve(() => {
    const o: Pt2[] = [[0.2, 0.72], [0.3, 0.86], [0.36, 1.1], [0.33, 1.34], [0.24, 1.46]];
    for (let i = 0; i + 1 < o.length; i++) for (const s of [-1, 1]) {
      const [u, v] = s < 0 ? [-0.14, 0] : [0, 0.14];
      p.quad(m, [u, o[i][1], o[i][0]], [v, o[i][1], o[i][0]], [v, o[i + 1][1], o[i + 1][0]], [u, o[i + 1][1], o[i + 1][0]], s < 0 ? 0.95 : 1.02);
    }
    for (const s of [-1, 1]) for (let i = 0; i + 1 < o.length; i++) {
      const q: V3[] = [[s * 0.14, o[i][1], o[i][0]], [s * 0.14, o[i][1], 0.05], [s * 0.14, o[i + 1][1], 0.05], [s * 0.14, o[i + 1][1], o[i + 1][0]]];
      if (s > 0) p.quad(m, q[0], q[1], q[2], q[3], 0.9);
      else p.quad(m, q[1], q[0], q[3], q[2], 0.9);
    }
  }));
  for (const x of [-0.09, 0, 0.09]) p.ball(m, [x, 0.7, 0.21], [0.06, 0.06, 0.05], 5);
  // shoulders, neck, face, hair
  p.ball(m, [0, 1.52, 0.16], [0.2, 0.17, 0.13], 8);
  p.ball(m, [0, 1.74, 0.17], [0.105, 0.14, 0.1], 8);
  mask(p, m, 0, 1.73, 0.2, 0.3);
  p.ball(m, [0, 1.82, 0.14], [0.14, 0.1, 0.13], 7);
  for (const s of [-1, 1]) p.ball(m, [s * 0.11, 1.68, 0.14], [0.045, 0.14, 0.07], 5);
  // basket and block up to the bracket
  p.lathe(m, [[0, 1.9], [0.15, 1.93], [0.19, 2.04], [0.22, 2.1], [0.22, 2.13], [0.1, 2.14]], 0, 0.13, 10);
  p.box(m, -0.2, 0.2, 2.13, 2.42, 0, 0.32);
  p.box(m, -0.24, 0.24, 2.42, 2.52, 0, 0.38);
  return p;
}

/** clay tendril rolling up from (x, y), `s` the side it turns to, `up` 1 or -1 */
function tendril(p: Part, x: number, y: number, r: number, s: number, up: number, z: number) {
  const at = (k: number): V3 => {
    const a = (k / 9) * Math.PI * 2.7;
    const q = r * (1 - (k / 9) * 0.82);
    return [x + s * (r - Math.cos(a) * q), y + up * Math.sin(a) * q, z];
  };
  // band with a raised spine
  p.curve(() => {
    for (let k = 0; k < 12; k++) {
      const [a, b] = [at(k * 0.75), at((k + 1) * 0.75)];
      const g = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const n = (w: number): Pt2 => [((b[1] - a[1]) / g) * w, ((a[0] - b[0]) / g) * w];
      const [u, v] = [n(r * (0.18 - k * 0.008)), n(r * (0.172 - k * 0.008))];
      const h = r * 0.2;
      for (const e of [-1, 1]) {
        const q: V3[] = [[a[0] + e * u[0], a[1] + e * u[1], z - 0.02], [b[0] + e * v[0], b[1] + e * v[1], z - 0.02], [b[0], b[1], z + h], [a[0], a[1], z + h]];
        if (e > 0) p.quad(TERRA, q[0], q[1], q[2], q[3]);
        else p.quad(TERRA, q[1], q[0], q[3], q[2]);
      }
    }
  });
  p.ball(TERRA, [at(9)[0], at(9)[1], z + r * 0.05], r * 0.24, 5);
  // small leaf where it starts to turn
  p.ball(TERRA, [x - s * r * 0.12, y + up * r * 0.5, z], [r * 0.16, r * 0.34, r * 0.13], 4);
}

const HEADS = new Map<number, Part>();
/** profile of an emperor or poet in a round moulded frame, k times 0.3 in radius */
function portrait(k: number): Part {
  const known = HEADS.get(k);
  if (known) return known;
  const p = new Part();
  HEADS.set(k, p);
  const n = 22;
  const o = [[0.3, 0], [0.3, 0.07], [0.265, 0.1], [0.24, 0.07], [0.235, 0.035], [0, 0.03]].map(([r, z]): Pt2 => [r * k, z]);
  const at = (i: number, [r, z]: Pt2): V3 => [Math.cos((i / n) * 2 * Math.PI) * r, Math.sin((i / n) * 2 * Math.PI) * r, z];
  p.curve(() => {
    for (let i = 0; i < n; i++) for (let j = 0; j + 1 < o.length; j++) p.quad(TERRA, at(i, o[j]), at(i + 1, o[j]), at(i + 1, o[j + 1]), at(i, o[j + 1]));
  });
  // cut of the neck, chin, mouth, nose, brow, skull
  const f: Pt2[] = [[-0.09, -0.17], [0.05, -0.15], [0.045, -0.09], [0.1, -0.085], [0.11, -0.05], [0.105, -0.03], [0.135, -0.01], [0.1, 0.05], [0.11, 0.08], [0.07, 0.14], [-0.01, 0.165], [-0.09, 0.13], [-0.12, 0.06], [-0.105, -0.02], [-0.07, -0.07]];
  f.forEach(([x, y], i) => {
    const [u, v] = f[(i + 1) % f.length];
    p.tri(TERRA, [0, 0.02 * k, 0.062], [x * k, y * k, 0.062], [u * k, v * k, 0.062]);
    p.quad(TERRA, [x * k, y * k, 0.062], [x * k, y * k, 0.03], [u * k, v * k, 0.03], [u * k, v * k, 0.062], 0.9);
  });
  p.curve(() => {
    p.ball(TERRA, [-0.02 * k, 0.06 * k, 0.055], [0.095 * k, 0.1 * k, 0.035], 7);
    p.ball(TERRA, [0.035 * k, 0, 0.055], [0.06 * k, 0.08 * k, 0.03], 6);
  });
  for (let i = 0; i < 6; i++) p.ball(TERRA, [(-0.1 + i * 0.032) * k, (0.09 + Math.sin(i * 0.63) * 0.045) * k, 0.075], [0.022, 0.026, 0.02], 4);
  return p;
}

/** clay panel of the top floor: a portrait in a round frame between ribbons and tendrils, or a narrow strip of leaves */
function medallion(p: Part, x: number, w: number, kind: 'head' | 'strip') {
  const [y0, y1] = [18.05, 20.3];
  p.flat(TERRA, x - w / 2, x + w / 2, y0, y1, IN + 0.03, 0.94);
  for (const s of [-1, 1]) p.box(TERRA, x + s * (w / 2 + 0.03) - 0.03, x + s * (w / 2 + 0.03) + 0.03, y0, y1, IN, IN + 0.07);
  const z = IN + 0.05;
  if (kind === 'strip') {
    p.detail(0.07, () => {
      for (let i = 0; i < 4; i++) {
        const y = y0 + 0.24 + i * 0.52;
        for (const s of [-1, 1]) tendril(p, x, y, w * 0.21, s, 1, z);
        p.ball(TERRA, [x, y + 0.27, z], [w * 0.17, 0.09, 0.05], 5);
      }
    });
    p.limb(TERRA, [x, y0 + 0.05, z], [x, y1 - 0.1, z], 0.016, 0.012, 4);
    return;
  }
  const k = Math.min(1.15, (w * 0.42) / 0.3);
  const y = y0 + 1.2;
  p.add(portrait(+k.toFixed(2)), x, y, IN + 0.03);
  p.detail(0.1, () => {
    const r = Math.min(0.2, w * 0.19);
    for (const s of [-1, 1]) {
      // ribbons above, two rows of tendrils and hanging fruit below
      p.limb(TERRA, [x + s * 0.03, y + 0.4 * k, z], [x + s * w * 0.28, y + 0.62, z], 0.03, 0.022, 4);
      p.limb(TERRA, [x + s * w * 0.28, y + 0.62, z], [x + s * w * 0.4, y + 0.45, z], 0.022, 0.03, 4);
      tendril(p, x + s * 0.02, y + 0.72, r * 0.9, s, 1, z);
      tendril(p, x + s * 0.03, y - 0.5 * k, r, s, -1, z);
      tendril(p, x + s * 0.03, y - 0.92, r, s, 1, z);
      for (let i = 0; i < 3; i++) p.ball(TERRA, [x + s * w * 0.42, y - 0.4 - i * 0.24, z], [0.05, 0.075, 0.05], 5);
    }
    for (const [d, q] of [[0.56, 0.09], [-0.56, 0.1], [-0.82, 0.085], [-1.02, 0.07]]) p.ball(TERRA, [x, y + d, z], [q, q * 1.1, 0.06], 6);
  });
}

// ---------------------------------------------------------------- a front

/** gate of the side streets: dark leaves under a glazed arch */
function gate(p: Part, o: Win) {
  const z = -0.4;
  const top = o.hi - o.w / 2;
  const m = '#3b3f3c';
  p.pane({ ...o, lo: top - 0.05 }, z, m, 2, 1, 0.09, GLASS);
  p.flat(m, o.x - o.w / 2, o.x + o.w / 2, o.lo, top, z + 0.01);
  p.box(m, o.x - o.w / 2, o.x + o.w / 2, top - 0.08, top + 0.08, z, z + 0.1);
  p.box(m, o.x - 0.04, o.x + 0.04, o.lo, top, z, z + 0.08);
  for (const s of [-1, 1]) for (const [a, b] of [[0.3, 0.95], [1.1, 2.1], [2.25, 3.1]]) {
    p.box(m, o.x + s * 0.42 - 0.27, o.x + s * 0.42 + 0.27, o.lo + a, o.lo + b, z, z + 0.05);
    p.box(m, o.x + s * 0.42 - 0.19, o.x + s * 0.42 + 0.19, o.lo + a + 0.08, o.lo + b - 0.08, z + 0.05, z + 0.08, false, 1.1);
  }
  p.ball('metal#b08d4a', [o.x + 0.14, 1.35, z + 0.12], 0.045, 7);
}

function street(p: Part, l: number, axes: Axis[], ring: boolean, gateAt = -1) {
  const c = l / 2;
  const open = axes.map((a): Win => ({ x: a.x, w: a.wide ? 1.65 : ring ? 1.15 : 1.05, lo: 1.42, hi: a.wide ? 4.42 : 4, arch: true }));
  const porch = ring ? 5.9 : -1;
  const plainly = open.filter((o) => Math.abs(o.x - c) > porch);
  if (gateAt >= 0) plainly[gateAt].lo = 0.2;
  // the portal takes the middle of the Ring front
  const parts: Pt2[] = ring ? [[0, c - porch], [c + porch, l]] : [[0, l]];
  for (const [a, b] of parts) {
    const here = plainly.filter((o) => o.x > a && o.x < b);
    rustic(p, a, b, 0.68, 5.5, here);
    for (const o of here) {
      arch(p, o);
      if (o.lo < 0.5) {
        gate(p, o);
        continue;
      }
      p.pane(o, -0.36, WOOD, 2, 0, 0.09, GLASS);
      const t = o.hi - o.w / 2;
      p.box(WOOD, o.x - o.w / 2, o.x + o.w / 2, t - 0.35, t - 0.21, -0.36, -0.24);
      p.box(PALE, o.x - o.w / 2 - 0.3, o.x + o.w / 2 + 0.3, 1.32, 1.42, -0.36, 0.14);
      garland(p, o.x, 0.78, 1.24, o.w + 0.1, 0.02, false);
      for (const s of [-1, 1]) scroll(p, TERRA, o.x + s * (o.w / 2 + 0.17), 0.72, 1.32, 0, 0.14, 0.18);
    }
    const g = here.filter((o) => o.lo < 0.5);
    let from = a;
    for (const o of [...g, null]) {
      const to = o ? o.x - o.w / 2 - 0.22 : b;
      p.run([[from, 0], [to, 0]], [[0.12, 0.2], [0.12, 0.5], [0.16, 0.54], [0.15, 0.6], [0.06, 0.69], [0, 0.7]], SOCLE);
      if (o) from = o.x + o.w / 2 + 0.22;
    }
    for (const o of g) p.flat(PALE, o.x - o.w / 2 - 0.22, o.x + o.w / 2 + 0.22, 0.2, 0.69, -0.41);
  }
  shelf(p, l);
  // ---- main floors
  const mid = axes.slice(1, -1);
  const half = (mid[1].x - mid[0].x) / 2;
  const posts: number[] = lines(mid[0].x - half, mid[mid.length - 1].x + half, mid.length);
  if (ring) {
    posts[0] = mid[0].x - 1.45;
    posts[posts.length - 1] = mid[mid.length - 1].x + 1.45;
  }
  for (const s of [0, 1]) {
    const w = axes[s ? axes.length - 1 : 0].x;
    posts.push(w - 1.95, w + 1.95);
  }
  const floors: [number, number, number, number, boolean][] = [[Y1, 11.09, 7.5, 10, false], [Y2, 16.8, 13.17, 15.5, true]];
  for (const [y0, y1, lo, hi, peak] of floors) {
    const wins = axes.map((a): Win => ({ x: a.x, w: a.wide ? 1.42 : 1.14, lo, hi }));
    facing(p, 0, l, y0, y1, wins);
    axes.forEach((a, i) => {
      const o = wins[i];
      windows(p, o, a.wide);
      apron(p, a.x, o.w + 0.62, y0 + 0.02, lo, a.wide ? 7 : 5);
      if (a.hood) hood(p, a.x, o.w, hi + 0.72, peak);
      else garland(p, a.x, y1 - 0.8, y1 - 0.16, 1.6, IN + 0.02);
    });
    for (const x of posts) pilaster(p, x, 0.5, y0, y1, 0.12);
    for (const s of [0, 1]) {
      // the corner is a broad pier: two pilasters close together and half a one lying back
      for (const [x, w, d] of [[1.24, 0.42, 0.08], [0.72, 0.54, 0.16], [0.22, 0.54, 0.16]]) pilaster(p, s ? l - x : x, w, y0, y1, d);
    }
  }
  belt(p, l, 11.09, Y2, true);
  belt(p, l, 16.8, Y3, false);
  // ---- top floor: broad windows between heads on pillars
  const wins = axes.map((a): Win => ({ x: a.x, w: a.wide ? 1.42 : 1.08, lo: 18.02, hi: 19.9 }));
  p.wall(PALE, -IN, l + IN, Y3, 20.95, wins, IN, 0.3);
  axes.forEach((a, i) => {
    const o = wins[i];
    p.pane(o, IN - 0.26, WOOD, 2, 2, 0.07, GLASS);
    if (a.wide) p.box(WOOD, o.x - 0.1, o.x + 0.1, o.lo, o.hi, IN - 0.26, IN - 0.12);
    p.surround(PALE, o, IN, 0.26, 0.08, 0);
  });
  const heads: number[] = [];
  if (ring) for (let i = 0; i + 1 < mid.length; i++) {
    heads.push(mid[i].x + 1.17, mid[i + 1].x - 1.17);
    medallion(p, (mid[i].x + mid[i + 1].x) / 2, 0.86, i % 2 ? 'head' : 'strip');
  } else heads.push(...lines(mid[0].x - half, mid[mid.length - 1].x + half, mid.length).slice(1, -1));
  for (const s of [-1, 1]) {
    const w = axes[s < 0 ? 0 : axes.length - 1].x;
    const e = s < 0 ? 0.36 : l - 0.36;
    const inner = s < 0 ? mid[0].x - 1.17 : mid[mid.length - 1].x + 1.17;
    const near = w - s * 1.22;
    // towards the middle: two heads and a portrait, on the way to the corner the same again
    heads.push(inner, near, w + s * 1.22, e);
    if (Math.abs(near - inner) > 1.6) {
      const next = near - s * 0.72;
      heads.push(next);
      medallion(p, near - s * 0.36, 0.24, 'strip');
      if (Math.abs(next - inner) > 1.05) medallion(p, (next + inner) / 2, Math.min(1.15, Math.abs(next - inner) - 0.5), 'head');
    } else if (Math.abs(near - inner) > 0.9) medallion(p, (near + inner) / 2, Math.abs(near - inner) - 0.5, 'head');
    const out = Math.abs(e - w - s * 1.22);
    if (out > 1.9) {
      heads.push(w + s * 1.94);
      medallion(p, w + s * 1.58, 0.24, 'strip');
      medallion(p, (w + s * 1.94 + e) / 2, Math.min(1.1, out - 0.72 - 0.5), 'head');
    } else medallion(p, (w + s * 1.22 + e) / 2, out - 0.5, 'head');
  }
  for (const x of heads) p.add(herm(), x, Y3 + 0.02, IN + 0.02);
  // eaves: carved band, double brackets, gutter with lions
  p.box(TERRA, 0, l, 20.4, 20.52, IN, IN + 0.1);
  p.dentils(TERRA, 0, l, 20.56, 20.74, IN + 0.06, IN + 0.2, 0.2, 0.11);
  const n = Math.round(l / 0.76);
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) * l) / n;
    p.box(TERRA, x - 0.17, x + 0.17, 20.5, 20.8, IN, IN + 0.34);
    scroll(p, TERRA, x, 20.86, 21.34, IN + 0.05, 0.98, 0.19);
    if (i % 3 === 1) mask(p, TERRA, x, 21.78, 1.12, 0.34, true);
  }
}
const EAVES: Pt2[] = [[0.02, 20.78], [0.1, 20.82], [0.1, 21.3], [0.2, 21.36], [1.02, 21.38], [1.02, 21.52], [1.08, 21.58], [1.08, 22], [1.16, 22.06], [1.16, EAVE - 0.03], [0.9, EAVE]];

/** entrance: dark oak leaves full of panels, under a fanlight */
function oak(p: Part, o: Win, z: number) {
  const [m, d] = ['#5a3b29', '#4a2f21'];
  const top = o.hi - o.w / 2;
  p.pane({ ...o, lo: top }, z, d, 2, 1, 0.09, GLASS);
  p.flat(d, o.x - o.w / 2, o.x + o.w / 2, o.lo, top, z);
  p.box(m, o.x - o.w / 2, o.x + o.w / 2, top - 0.12, top + 0.05, z, z + 0.16);
  p.box(m, o.x - o.w / 2, o.x + o.w / 2, top + 0.05, top + 0.11, z, z + 0.22);
  p.box(m, o.x - 0.06, o.x + 0.06, o.lo, top - 0.12, z, z + 0.14);
  const half = o.w / 4;
  for (const s of [-1, 1]) {
    const x = o.x + s * (half + 0.02);
    const w = half - 0.13;
    const nest = (a: number, b: number, n: number) => {
      for (let i = 0; i < n; i++) p.box(i % 2 ? d : m, x - w + i * 0.07, x + w - i * 0.07, a + i * 0.07, b - i * 0.07, z + i * 0.018, z + (i + 1) * 0.022, false, 0.96 + i * 0.05);
    };
    for (const e of [-1, 1]) p.box(m, x + e * (w + 0.05) - 0.04, x + e * (w + 0.05) + 0.04, o.lo, top - 0.12, z, z + 0.05);
    p.box(m, x - w - 0.06, x + w + 0.06, o.lo, o.lo + 0.2, z, z + 0.08);
    nest(o.lo + 0.26, o.lo + 0.66, 3);
    nest(o.lo + 0.74, o.lo + 2.02, 3);
    // little gable over the tall panel, small panel up under the bar
    p.box(m, x - w - 0.03, x + w + 0.03, o.lo + 2.06, o.lo + 2.13, z, z + 0.09);
    p.prism(m, [[x - w - 0.05, o.lo + 2.13], [x + w + 0.05, o.lo + 2.13], [x, o.lo + 2.33]], z, z + 0.1);
    nest(o.lo + 2.42, top - 0.2, 3);
    p.lathe('metal#8d7345', [[0.012, -0.03], [0.03, 0], [0.012, 0.03]], x + s * -(w - 0.02), z + 0.1, 6);
    // carved boss in the middle of the tall panel
    const c = o.lo + 1.42;
    p.ball(m, [x, c, z + 0.07], [0.15, 0.15, 0.03], 10);
    p.ball(d, [x, c, z + 0.1], [0.07, 0.07, 0.03], 8);
    for (const e of [-1, 1]) for (let i = 0; i < 3; i++) p.box(m, x - 0.16, x + 0.16, c + e * (0.28 + i * 0.09) - 0.025, c + e * (0.28 + i * 0.09) + 0.025, z + 0.05, z + 0.085);
  }
  p.lathe('metal#b08d4a', [[0.018, 1.28], [0.035, 1.31], [0.018, 1.5], [0.035, 1.53], [0, 1.56]], o.x + 0.13, z + 0.12, 8);
}

/** four piers with garlands bear the women of the portal (listed as sculptures) and the balcony over them; heights and widths from the front view of 2007 */
function portal(p: Part) {
  const c = L / 2;
  const d = 1.36;
  const low = 5.5;
  const wins: Win[] = [-3.63, 0, 3.63].map((k) => ({ x: c + k, w: k ? 1.3 : 2.5, lo: k ? 1.42 : 0.3, hi: k ? 4.1 : 4.7, arch: true }));
  p.wall(PALE, c - 5.9, c + 5.9, 0.2, low + 0.15, wins, -0.05, 0.45);
  for (const o of wins) {
    if (o.x !== c) {
      p.surround(PALE, o, -0.05, 0.22, 0.09, 0);
      p.surround(SAND, { ...o, w: o.w + 0.44, hi: o.hi + 0.22 }, -0.05, 0.07, 0.13, 0);
      p.pane(o, -0.45, WOOD, 2, 0, 0.09, GLASS);
      const t = o.hi - o.w / 2;
      p.box(WOOD, o.x - o.w / 2, o.x + o.w / 2, t - 0.35, t - 0.21, -0.45, -0.33);
      // sill on two scrolls, garland between them
      p.box(PALE, o.x - 0.98, o.x + 0.98, 1.3, 1.42, -0.45, 0.17);
      for (const s of [-1, 1]) scroll(p, TERRA, o.x + s * 0.84, 0.66, 1.3, -0.05, 0.2, 0.2);
      p.flat(TERRA, o.x - 0.74, o.x + 0.74, 0.7, 1.3, -0.04, 0.96);
      garland(p, o.x, 0.74, 1.24, 1.36, -0.03, false);
      p.run([[o.x - 1.1, -0.05], [o.x + 1.1, -0.05]], [[0.1, 0.2], [0.1, 0.5], [0.13, 0.54], [0.04, 0.64], [0, 0.65]], SOCLE);
      // panel with hollow corners over the window
      const [u, y0, y1] = [0.68, 4.52, 5.24];
      for (const [k, m, z] of [[0, TERRA, -0.01], [0.05, PALE, 0.005]] as const) {
        const e = 0.13;
        p.box(m, o.x - u + k, o.x + u - k, y0 + e, y1 - e, -0.05, z);
        for (const [v, w] of [[y0 + k, y0 + e], [y1 - e, y1 - k]]) p.box(m, o.x - u + e, o.x + u - e, v, w, -0.05, z);
      }
      p.box(TERRA, o.x - 0.46, o.x + 0.46, y0 + 0.19, y1 - 0.19, 0, 0.03);
      p.detail(0.08, () => {
        for (const s of [-1, 1]) {
          tendril(p, o.x + s * 0.03, 4.88, 0.1, s, 1, 0.045);
          tendril(p, o.x + s * 0.24, 4.88, 0.085, s, -1, 0.045);
        }
        p.ball(TERRA, [o.x, 4.88, 0.05], [0.05, 0.12, 0.04], 6);
      });
      continue;
    }
    // broad arch on two jambs with imposts, a scroll as keystone with a stand for its boy, roundels and sunk triangles beside it
    const top = o.hi - o.w / 2;
    const r = o.w / 2;
    for (const s of [-1, 1]) {
      const x = o.x + s * (r + 0.19);
      p.box(SAND, x - 0.19, x + 0.19, 0.2, top - 0.2, -0.05, 0.08);
      p.box(SOCLE, x - 0.22, x + 0.22, 0.2, 0.72, -0.05, 0.13);
      p.box(PALE, x - 0.21, x + 0.21, top - 0.2, top - 0.1, -0.05, 0.11);
      p.box(PALE, x - 0.25, x + 0.25, top - 0.1, top, -0.05, 0.16);
      const [cx, cy] = [o.x + s * 1.42, 5];
      for (const [q, w, z] of [[0.27, 0.045, 0.05], [0.2, 0.025, 0.02]]) p.arc(SAND, cx, cy, q - w, q, -0.05, z, 0, Math.PI * 2, 20);
      p.arc(PALE, cx, cy, 0, 0.17, -0.05, -0.03, 0, Math.PI * 2, 16);
      // sunk triangle between arch, beam and roundel
      const t: Pt2[] = [[o.x + s * 0.36, 5.28], [o.x + s * 1.04, 5.28], [o.x + s * 1.02, 5]];
      for (let i = 0; i < 3; i++) {
        const [e, f] = [t[i], t[(i + 1) % 3]];
        p.limb(SAND, [e[0], e[1], -0.045], [f[0], f[1], -0.045], 0.025, 0.025, 4);
      }
    }
    for (const [q, w, z] of [[r + 0.32, 0.08, 0.12], [r + 0.24, 0.24, 0.05]]) p.arc(q > r + 0.3 ? PALE : SAND, o.x, top, q - w, q, -0.05, z, 0, Math.PI, 28);
    scroll(p, TERRA, o.x, 4.62, 5.36, -0.05, 0.26, 0.34);
    p.box(TERRA, o.x - 0.2, o.x + 0.2, 4.66, 4.74, 0, 0.36);
    oak(p, o, -0.45);
    p.box(SOCLE, o.x - r, o.x + r, 0.2, 0.3, -0.45, 0.1);
  }
  for (const s of [-1, 1]) p.box(PALE, c + s * 5.86 - 0.05, c + s * 5.86 + 0.05, 0.6, low + 0.1, -0.06, 0.02);
  const at = [c - 5.05, c - 2.18, c + 2.18, c + 5.05];
  const CLAY = '#d6c7a6';
  for (const x of at) {
    const ring = (w: number): Pt2[] => [[x - w, -0.05], [x - w, d], [x + w, d], [x + w, -0.05]];
    p.box(SOCLE, x - 0.92, x + 0.92, 0.2, 0.42, 0, d + 0.26);
    p.run(ring(0.71), [[0.1, 0.42], [0.1, 0.68], [0.14, 0.74], [0.12, 0.8], [0.03, 0.87], [0, 0.9], [0, 1.6]], SOCLE);
    p.run(ring(0.64), [[0.07, 1.6], [0.07, 1.66], [0.02, 1.74], [0.02, 2.2], [0.06, 2.24], [0.13, 2.32], [0.13, 2.38], [0.05, 2.4], [0.05, 2.5], [-0.62, 2.5]], CLAY);
    garland(p, x, 1.8, 2.18, 1.14, d + 0.02, false, CLAY);
    p.on([x + 0.66, d], [x + 0.66, 0], (q, l) => garland(q, l / 2, 1.8, 2.18, 1.14, 0, false, CLAY));
    p.on([x - 0.66, 0], [x - 0.66, d], (q, l) => garland(q, l / 2, 1.8, 2.18, 1.14, 0, false, CLAY));
    // pilaster behind the figure with a leafy clay capital
    p.box(PALE, x - 0.34, x + 0.34, 2.4, low - 0.36, -0.05, 0.24);
    p.box(TERRA, x - 0.36, x + 0.36, low - 0.36, low - 0.31, -0.05, 0.27);
    p.box(TERRA, x - 0.34, x + 0.34, low - 0.31, low - 0.08, -0.05, 0.25);
    p.detail(0.09, () => {
      for (let i = 0; i < 6; i++) p.ball(TERRA, [x - 0.28 + i * 0.112, low - 0.2, 0.25], [0.045, 0.1, 0.05], 5);
    });
    p.box(TERRA, x - 0.41, x + 0.41, low - 0.08, low, -0.05, 0.33);
    // slab on the basket
    p.box(CLAY, x - 0.46, x + 0.46, low - 0.17, low - 0.05, 0.38, 1.3, true);
    p.box(CLAY, x - 0.42, x + 0.42, low - 0.05, low, 0.42, 1.26);
  }
  // the ledge of the ground floor steps forward as a beam with its brackets and bears the balcony
  const [a, b] = [c - 5.75, c + 5.75];
  const path: Pt2[] = [[a, 0], [a, d - 0.05], [b, d - 0.05], [b, 0]];
  p.run(path, [[-0.62, low], ...SHELF.slice(0, -1), [-0.2, Y1]], PALE);
  p.quad(PALE, [b - 0.62, low, d - 0.67], [a + 0.62, low, d - 0.67], [a + 0.62, low + 0.12, d - 0.67], [b - 0.62, low + 0.12, d - 0.67], 0.8);
  p.quad(PALE, [a + 0.05, low + 0.12, -0.05], [b - 0.05, low + 0.12, -0.05], [b - 0.05, low + 0.12, d - 0.1], [a + 0.05, low + 0.12, d - 0.1], 0.72);
  p.add(shelved(b - a), a, 0, d - 0.05);
  p.on([b, d - 0.05], [b, 0], (q, l) => shelf(q, l));
  p.on([a, 0], [a, d - 0.05], (q, l) => shelf(q, l));
  for (const x of [a + 0.1, c - 2.2, c + 2.2, b - 0.1]) mask(p, TERRA, x, 6.56, d + 0.72, 0.2, true);
  p.volume([[a - 0.6, 0], [b + 0.6, 0], [b + 0.6, d + 0.6], [a - 0.6, d + 0.6]].reverse() as Pt2[], 6.6, Y1 + 0.02, 'slab#c9bda3', null);
  const z = d + 0.42;
  const posts = [a - 0.35, c - 2.2, c + 2.2, b + 0.35];
  const rail = (q: Part, u: number, v: number, w: number) => {
    q.box(PALE, u, v, Y1, Y1 + 0.13, w - 0.12, w + 0.12, true);
    q.box(PALE, u, v, 7.5, 7.64, w - 0.16, w + 0.16, true);
    const k = Math.round((v - u) / 0.24);
    for (const x of bays(u + 0.04, v - 0.04, k)) q.lathe(TERRA, [[0.05, 6.86], [0.055, 6.93], [0.085, 7.04], [0.085, 7.12], [0.04, 7.32], [0.045, 7.4], [0.07, 7.44], [0.07, 7.5]], x, w, 8);
  };
  for (let i = 0; i < 3; i++) rail(p, posts[i] + 0.2, posts[i + 1] - 0.2, z);
  for (const x of posts) {
    p.box(PALE, x - 0.2, x + 0.2, Y1, 7.62, z - 0.2, z + 0.2, true);
    p.box(PALE, x - 0.25, x + 0.25, 7.62, 7.74, z - 0.25, z + 0.25, true);
  }
  for (const s of [-1, 1]) p.on(s > 0 ? [posts[3], z] : [posts[0], 0], s > 0 ? [posts[3], 0] : [posts[0], z], (q, l) => rail(q, s > 0 ? 0.2 : 0, s > 0 ? l : l - 0.2, 0));
}
const shelved = (l: number) => {
  const p = new Part();
  shelf(p, l);
  return p;
};

// ---------------------------------------------------------------- roofs

function roofs(p: Part) {
  const y = EAVE;
  const R = 25.35;
  const e = 1.15;
  const [x0, x1, z0, z1] = [7.8, 39.9, -7.6, -20.3];
  // hipped sheet roofs over the three street wings
  p.quad(SHEET, [-e, y, e], [L + e, y, e], [x1, R, z0], [x0, R, z0]);
  p.quad(SHEET, [-e, y, -D], [-e, y, e], [x0, R, z0], [x0, R, -D]);
  p.quad(SHEET, [L + e, y, e], [L + e, y, -D], [x1, R, -D], [x1, R, z0]);
  // folds over the hips, snow guards
  for (const [a, b] of [[[-e, y, e], [x0, R, z0]], [[L + e, y, e], [x1, R, z0]]] as V3[][]) p.limb('#a6afb2', [a[0], a[1] + 0.02, a[2]], [b[0], b[1] + 0.02, b[2]], 0.05, 0.05, 5);
  p.run([[-e, -D], [-e, e], [L + e, e], [L + e, -D]], [[0.02, y - 0.12], [0.03, y + 0.02], [-0.12, y + 0.05], [-0.14, y]], EDGE);
  for (const k of [0.16, 0.4]) {
    const at = (t: number): [number, number, number] => [-e + (x0 + e) * t, y + (R - y) * t + 0.12, e + (z0 - e) * t];
    const [u, h, w] = at(k);
    p.limb(EDGE, [u + 0.4, h, w], [L - u - 0.4, h, w], 0.02, 0.02, 4);
    p.limb(EDGE, [u, h, w - 0.4], [u, h, -D + 0.3], 0.02, 0.02, 4);
    p.limb(EDGE, [L - u, h, w - 0.4], [L - u, h, -D + 0.3], 0.02, 0.02, 4);
  }
  // nine small vents with pointed hoods towards the Ring, one on Bellariastrasse
  const vent = (q: Part) => {
    q.prism('#7c878b', [[-0.42, 0], [0.42, 0], [0, 0.72]], -0.04, 0);
    for (let i = 0; i < 4; i++) q.box('#5a6467', -0.3 + i * 0.07, 0.3 - i * 0.07, 0.08 + i * 0.13, 0.13 + i * 0.13, 0, 0.03);
    q.tri(SHEET, [0.45, -0.02, 0.05], [0, 0.45, -1.9], [0, 0.76, 0.05]);
    q.tri(SHEET, [-0.45, -0.02, 0.05], [0, 0.76, 0.05], [0, 0.45, -1.9]);
    q.tri(EDGE, [-0.45, -0.02, 0.05], [0.45, -0.02, 0.05], [0, 0.76, 0.05]);
  };
  const v = new Part();
  vent(v);
  const lift = (t: number) => y + (R - y) * t;
  for (const x of lines(9.6, 38.4, 8)) p.add(v, x, lift(0.5), e + (z0 - e) * 0.5);
  p.add(v, -e + (x0 + e) * 0.5, lift(0.5), -13, -Math.PI / 2);
  // parapet round the raised flat roof in the shape of a T, sun panels in long rows on it
  const T: Pt2[] = [[x0, z0], [x1, z0], [x1, z1], [35.6, z1], [35.6, -D], [12.2, -D], [12.2, z1], [x0, z1]];
  const top = 26;
  const ring = T.map(([a, b]): Pt2 => [a, b]);
  p.run(ring, [[0, 24.4], [0, top + 0.16], [-0.42, top + 0.18], [-0.44, top - 0.3]], '#cfc6b2', true);
  p.volume(T, top - 0.3, top - 0.12, '#b8b6aa', null);
  for (const [a, b] of [[x0, 12.2], [35.6, x1]]) {
    p.quad(SHEET, [a, R + 0.02, z1], [b, R + 0.02, z1], [b, R + 0.02, -D], [a, R + 0.02, -D]);
  }
  const hole = { x0: 16, x1: 32.5, z0: -10.6, z1: -22.8 };
  const row = (a: number, b: number, z: number) => {
    const n = Math.max(1, Math.round((b - a) / 2));
    for (let i = 0; i < n; i++) {
      const [u, w] = [a + ((b - a) * i) / n + 0.03, a + ((b - a) * (i + 1)) / n - 0.03];
      p.quad('sky#3d6a68', [u, top + 0.02, z], [w, top + 0.02, z], [w, top + 0.22, z - 0.78], [u, top + 0.22, z - 0.78]);
      p.quad('#c9d2cf', [u, top + 0.22, z - 0.78], [w, top + 0.22, z - 0.78], [w, top + 0.18, z - 0.86], [u, top + 0.18, z - 0.86]);
      p.quad('#87908e', [w, top - 0.12, z - 0.86], [u, top - 0.12, z - 0.86], [u, top + 0.18, z - 0.86], [w, top + 0.18, z - 0.86]);
    }
  };
  for (let z = z0 - 0.7; z > -D + 1.4; z -= 1.12) {
    const [a, b] = z - 0.9 > z1 ? [x0 + 0.7, x1 - 0.7] : [12.9, 34.9];
    if (z - 0.9 < hole.z0 && z > hole.z1) {
      row(a, hole.x0 - 0.5, z);
      row(hole.x1 + 0.5, b, z);
    } else row(a, b, z);
  }
  // glass roof of the courtyard: iron ribs over a curb, higher along the middle
  const { x0: g0, x1: g1, z0: h0, z1: h1 } = hole;
  const zm = (h0 + h1) / 2;
  p.run([[g0, h0], [g1, h0], [g1, h1], [g0, h1]], [[0.1, top - 0.14], [0.1, 26.42], [0.14, 26.46], [0.14, 26.56], [-0.05, 26.58]], '#c6c9c2', true);
  const n = 22;
  for (let i = 0; i < n; i++) {
    const [a, b] = [g0 + ((g1 - g0) * i) / n, g0 + ((g1 - g0) * (i + 1)) / n];
    p.quad('sky#8d8f7c', [a, 26.5, h0], [b, 26.5, h0], [b, 28, zm], [a, 28, zm]);
    p.quad('sky#8d8f7c', [b, 26.5, h1], [a, 26.5, h1], [a, 28, zm], [b, 28, zm]);
  }
  for (const s of [-1, 1]) {
    const x = s < 0 ? g0 : g1;
    const t: V3[] = [[x, 26.5, h0], [x, 26.5, h1], [x, 28, zm]];
    if (s > 0) p.tri('#aab3ae', t[0], t[1], t[2]);
    else p.tri('#aab3ae', t[1], t[0], t[2]);
  }
  for (const x of lines(g0, g1, n)) for (const h of [h0, h1]) p.limb('#dfe2da', [x, 26.54, h], [x, 28.05, zm], 0.035, 0.035, 5);
  for (const k of [0.33, 0.66]) for (const h of [h0, h1]) p.limb('#c9cdc5', [g0, 26.53 + 1.5 * k, h + (zm - h) * k], [g1, 26.53 + 1.5 * k, h + (zm - h) * k], 0.025, 0.025, 4);
  p.limb('#e4e6df', [g0, 28.06, zm], [g1, 28.06, zm], 0.09, 0.09, 6);
  // lift head at the edge of the glass roof, flues at the back wall
  p.box('#99a1a0', 25, 27.4, top - 0.1, 27.2, -10.3, -9.2, true);
  for (const [x, z] of [[13.4, -27.4], [34.2, -27.6], [38.5, -23], [9.4, -24]]) {
    const b = x < 12 || x > 36 ? R : top - 0.12;
    p.box('#cfc6b2', x - 0.55, x + 0.55, b, b + 1.3, z - 0.32, z + 0.32, true);
    p.box('#b4ab97', x - 0.62, x + 0.62, b + 1.3, b + 1.42, z - 0.39, z + 0.39, true);
    for (const s of [-0.25, 0.25]) p.lathe('#a5694a', [[0.11, b + 1.42], [0.09, b + 1.8], [0.12, b + 1.86], [0, b + 1.86]], x + s, z, 8);
  }
}

export function palace(): Part {
  const p = new Part();
  const c = L / 2;
  const ringAxes: Axis[] = [{ x: c - 19.7, wide: true, hood: true }, ...Array.from({ length: 9 }, (_, i): Axis => ({ x: c + (i - 4) * 3.63, wide: false, hood: true })), { x: c + 19.7, wide: true, hood: true }];
  const m = D / 2;
  const sideAxes: Axis[] = [{ x: m - 9.8, wide: true, hood: true }, ...[-2, -1, 0, 1, 2].map((k): Axis => ({ x: m + k * 2.5, wide: false, hood: false })), { x: m + 9.8, wide: true, hood: true }];
  street(p, L, ringAxes, true);
  portal(p);
  // both side streets have their gate far from the Ring
  p.on([0, -D], [0, 0], (q, l) => street(q, l, sideAxes, false, 0));
  p.on([L, 0], [L, -D], (q, l) => street(q, l, sideAxes, false, 6));
  const path: Pt2[] = [[0, -D], [0, 0], [L, 0], [L, -D]];
  p.run(path, SHELF, PALE);
  p.run(path, beltProfile(11.09, Y2, 0.66), PALE);
  p.run(path, beltProfile(16.8, Y3, 0.62), PALE);
  p.run(path, EAVES, PALE);
  // back towards the neighbours, seen only over their roofs
  p.on([L, -D], [0, -D], (q, l) => {
    const wins = bays(12.6, 35.4, 8).map((x): Win => ({ x, w: 1.1, lo: 22.9, hi: 24.6 }));
    q.wall('#cfc5b0', 7.8, l - 7.8, 0.2, 25.4, wins, 0, 0.25);
    for (const o of wins) q.pane(o, -0.2, WOOD, 2, 1, 0.08, GLASS);
    for (const [u, v] of [[0, 7.8], [l - 7.8, l]]) q.flat('#cfc5b0', u, v, 0.2, EAVE, 0);
    q.prism('#cfc5b0', [[0, EAVE], [7.8, EAVE], [7.8, 25.33], [0, 22.54]], -0.1, 0);
    q.prism('#cfc5b0', [[l - 7.8, EAVE], [l, EAVE], [l, 22.54], [l - 7.8, 25.33]], -0.1, 0);
    // cut ends of the cornices
    for (const o of [SHELF.slice(1, -1), beltProfile(11.09, Y2, 0.66).slice(1, -1), beltProfile(16.8, Y3, 0.62).slice(1, -1), EAVES.slice(1, -1)]) {
      const [a, b] = [o[0][1], o[o.length - 1][1]];
      const cut: Pt2[] = [[-0.1, a], ...o, [-0.1, b]];
      q.prism(PALE, cut.map(([u, y]): Pt2 => [l + u, y]), -0.05, 0.01);
      q.prism(PALE, cut.map(([u, y]): Pt2 => [-u, y]).reverse(), -0.05, 0.01);
    }
  });
  roofs(p);
  return p;
}

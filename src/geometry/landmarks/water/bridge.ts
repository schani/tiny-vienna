import { Part, type Mat, type V3 } from '../../heroes/iconicKit';
import { barField, fence, type ringField } from './banks';
import { beam, frame, lanes, type Frame } from './deck';
import type { Deck } from './plan';

/** z of the deck's edges at x of the crossing */
export function edges(f: Frame, x: number): [number, number] | null {
  const z: number[] = [];
  f.ring.forEach((a, i) => {
    const b = f.ring[(i + 1) % f.ring.length];
    if (a[0] > x !== b[0] > x) z.push(a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]));
  });
  return z.length > 1 ? [Math.min(...z), Math.max(...z)] : null;
}
/** the deck's edge on one side (-1, 1) as far as it runs straight, moved inwards by `inset` */
export function rim(f: Frame, side: -1 | 1, from: number, to: number, inset: number, step = 2): V3[] {
  const k = side < 0 ? 0 : 1;
  const mid = edges(f, (from + to) / 2)![k];
  const out: V3[] = [];
  for (let x = from; x <= to + 1e-6; x += (to - from) / Math.round((to - from) / step)) {
    const e = edges(f, x);
    if (e && Math.abs(e[k] - mid) < 2) out.push([x, f.y(x, e[k]) + 0.13, e[k] - side * inset]);
  }
  return out;
}

export interface Span {
  /** where the beams rest, from the city's end to the other */
  supports: number[];
  /** depth of the beams in the middle field, over the piers, at the ends */
  mid: number;
  over: number;
  end: number;
  /** width of the piers along the crossing at the foot, how far they flare; number across, thickness across */
  pier: { foot: number; flare: number; n: number; w: number } | null;
  low: number;
  beams: number;
  m: Mat;
  pierM: Mat;
  rail: Mat;
  slab?: number;
  /** every field an arch from pier to pier, with ribs below the pavements: half an ellipse, or a flat segment */
  arch?: 'round' | 'segment';
  /** plate in front of the beams below the edge of the deck: framed panels, or small arches between brackets */
  fascia?: 'panels' | 'scallops';
  /** how far the supports run on along the crossing for each metre across */
  skew?: number;
}
/** outer plate of a flat girder bridge; z of the deck's edge, `side` looks outwards */
function fascia(q: Part, f: Frame, kind: 'panels' | 'scallops', m: Mat, a: number, b: number, z: number, side: -1 | 1, slab: number) {
  const n = 13;
  const w = (b - a) / n;
  // drawn as seen from outside, x running to the right
  const r = new Part();
  const yAt = (x: number) => f.y(a + (side > 0 ? x : b - a - x), z);
  for (let i = 0; i < n; i++) {
    const [x0, x1] = [i * w, (i + 1) * w];
    const y = yAt((x0 + x1) / 2) - slab;
    if (kind === 'panels') {
      r.box(m, x0, x1, y - 0.95, y + 0.02, -0.2, -0.1, true);
      for (const [u, v] of [[y - 0.99, y - 0.86], [y - 0.1, y]]) r.box(m, x0, x1, u, v, -0.1, -0.03, true);
      r.box(m, x0 - 0.07, x0 + 0.07, y - 0.86, y - 0.1, -0.1, -0.05);
      continue;
    }
    r.box(m, x0, x1, y - 1.25, y + 0.02, -0.62, -0.5, true);
    r.box(m, x0, x1, y - 1.31, y - 1.22, -0.66, -0.34, true);
    const k = new Part();
    k.prism(m, [[0, -1], [0.12, -0.55], [0.42, -0.28], [0.42, 0], [0, 0]], -0.06, 0.06);
    r.add(k, x0, y, -0.5, -Math.PI / 2);
    // the plate comes down to the brackets in a flat arch, its soffit runs back to the web
    const at = (t: number): [number, number] => [x0 + w * t, y - 0.1 - 0.36 * Math.abs(2 * t - 1) ** 2.4];
    for (let j = 0; j < 8; j++) {
      const [[u, c], [v, d]] = [at(j / 8), at((j + 1) / 8)];
      r.quad(m, [u, c, -0.06], [v, d, -0.06], [v, y + 0.02, -0.06], [u, y + 0.02, -0.06]);
      r.quad(m, [u, c, -0.5], [v, d, -0.5], [v, d, -0.06], [u, c, -0.06], 0.7);
    }
  }
  q.add(r, side > 0 ? a : b, 0, z, side > 0 ? 0 : Math.PI);
}
/** bridge on haunched beams, all of one casting with its piers */
export function beamed(solid: Part, iron: Part, d: Deck, s: Span, keep?: (x: number, z: number) => boolean, draw: typeof ringField = barField, field = 2.4) {
  lanes(solid, d, keep);
  const f = frame(solid, d);
  const q = new Part();
  const thin = new Part();
  const [a, b] = [s.supports[0], s.supports[s.supports.length - 1]];
  const [z0, z1] = edges(f, 0)!;
  const slab = s.slab ?? 0.42;
  const flat = s.mid === s.end && s.supports.length === 2;
  const n = flat ? 6 : 26;
  const lean = s.skew ?? 0;
  // For a skew span each strip ends on the bearing line, rather
  // than a staircase of square ends with gaps at the abutment.
  const strips = lean ? 8 : 1;
  for (let k = 0; k < strips; k++) {
    const [u, v] = [z0 + ((z1 - z0) * k) / strips, z0 + ((z1 - z0) * (k + 1)) / strips];
    beam(q, f, s.m, Array.from({ length: n + 1 }, (_, i): [number, number] => [a + (lean * (u + v)) / 2 + ((b - a) * i) / n, slab]), u, v, -0.1, lean);
  }
  // closed below the carriageway
  for (let i = 0; i < 6; i++) {
    const at = (k: number, z: number): V3 => { const x = a + lean * z + ((b - a) * k) / 6; return [x, f.y(x, z) - 0.06, z]; };
    q.quad('#77746f', at(i, z1), at(i + 1, z1), at(i + 1, z0), at(i, z0));
  }
  const stations: Array<[number, number]> = [];
  for (let i = 0; i + 1 < s.supports.length; i++) {
    const [u, v] = [s.supports[i], s.supports[i + 1]];
    const inner = s.arch || s.supports.length === 2 || (i > 0 && i + 2 < s.supports.length);
    const m = s.arch ? 18 : flat ? 4 : Math.max(6, Math.round((v - u) / 3));
    for (let k = i ? 1 : 0; k <= m; k++) {
      const t = k / m;
      // side fields hang between the end and the pier
      const [l, r] = [i ? s.over : s.end, i + 2 < s.supports.length ? s.over : s.end];
      const h = inner ? s.mid + ((t < 0.5 ? l : r) - s.mid) * (s.arch === 'round' ? 1 - Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)) : (2 * t - 1) ** 2) : Math.max(s.mid * 0.8, (i ? l : r) * (i ? 1 - t : t) ** 1.6 + (i ? r : l) * (i ? t : 1 - t));
      stations.push([u + (v - u) * t, h]);
    }
  }
  if (s.fascia) for (const side of [-1, 1] as const) fascia(q, f, s.fascia, s.m, a, b, side < 0 ? z0 : z1, side, slab);
  const over = s.arch ? 0.75 : 1.1;
  const w = (z1 - z0 - 2 * over) / s.beams;
  for (let i = 0; i < s.beams; i++) {
    const z = z0 + over + w * (i + 0.5);
    const thick = s.pier && !s.arch ? s.pier.w / 2 : 0.3;
    beam(q, f, s.m, stations.map(([x, h]): [number, number] => [x + lean * z, h]), z - thick, z + thick, slab - 0.02);
    // the outer beams show their flange, the stiffeners of the web and the brackets of the pavement
    if (!s.arch || (i && i < s.beams - 1)) continue;
    const t = i ? 1 : -1;
    const [face, edge] = [z + t * thick, i ? z1 : z0];
    for (let k = 0; k + 1 < stations.length; k++) {
      const [[x, h], [e, g]] = [stations[k], stations[k + 1]];
      const [y, v] = [f.y(x, z) - h, f.y(e, z) - g];
      const r = t > 0 ? [[x, y], [e, v]] : [[e, v], [x, y]];
      q.quad(s.m, [r[0][0], r[0][1] - 0.05, face + t * 0.16], [r[1][0], r[1][1] - 0.05, face + t * 0.16], [r[1][0], r[1][1] + 0.05, face + t * 0.16], [r[0][0], r[0][1] + 0.05, face + t * 0.16]);
      // Return the lower flange to the web as well as its upper face.
      q.quad(s.m, [r[0][0], r[0][1] - 0.05, face], [r[1][0], r[1][1] - 0.05, face],
        [r[1][0], r[1][1] - 0.05, face + t * 0.16], [r[0][0], r[0][1] - 0.05, face + t * 0.16], 0.8);
      q.up(s.m, [x, y + 0.05, face], [e, v + 0.05, face], [e, v + 0.05, face + t * 0.16]);
      q.up(s.m, [x, y + 0.05, face], [e, v + 0.05, face + t * 0.16], [x, y + 0.05, face + t * 0.16]);
    }
    const count = Math.round((b - a) / 1.25);
    for (let k = 0; k <= count; k++) {
      const x = a + 0.1 + ((b - a - 0.2) * k) / count;
      const h = stations.reduce((o, c) => (Math.abs(c[0] - x) < Math.abs(o[0] - x) ? c : o))[1];
      const top = f.y(x, z) - slab;
      q.box(s.m, x - 0.05, x + 0.05, f.y(x, z) - h + 0.05, top, Math.min(face, face + t * 0.12), Math.max(face, face + t * 0.12));
      const side = new Part();
      side.prism(s.m, [[0, -0.42], [0.14, -0.3], [Math.abs(edge - face) - 0.1, -0.14], [Math.abs(edge - face) - 0.1, 0], [0, 0]], -0.05, 0.05);
      q.add(side, x, top, face, t > 0 ? -Math.PI / 2 : Math.PI / 2);
    }
  }
  if (s.pier) for (const at of s.supports.slice(1, -1))
    for (let i = 0; i < s.pier.n; i++) {
      const z = z0 + over + ((z1 - z0 - 2 * over) * (i + 0.5)) / s.pier.n;
      const x = at + lean * z;
      const [k, h] = [s.pier.w / 2 + 0.02, f.y(x, z) - s.over + 0.4];
      const [g, e] = [s.pier.foot / 2, s.pier.foot / 2 + s.pier.flare];
      for (const [t, x0, x1] of [[1, -1, 1], [-1, 1, -1]]) q.quad(s.pierM, [x + x0 * g, s.low, z + t * k], [x + x1 * g, s.low, z + t * k], [x + x1 * e, h, z + t * k], [x + x0 * e, h, z + t * k]);
      q.quad(s.pierM, [x + g, s.low, z + k], [x + g, s.low, z - k], [x + e, h, z - k], [x + e, h, z + k]);
      q.quad(s.pierM, [x - g, s.low, z - k], [x - g, s.low, z + k], [x - e, h, z + k], [x - e, h, z - k]);
    }
  // an arched bridge: springers on the pier, its round ends, a block of stone above each in the railing
  if (s.pier && s.arch) for (const x of s.supports.slice(1, -1)) {
    const [y, r] = [f.y(x, 0) - s.over, s.pier.foot / 2];
    q.box(s.pierM, x - r - 0.3, x + r + 0.3, y - 0.25, y + 0.35, z0 + 0.5, z1 - 0.5, true);
    for (const z of [z0 + 0.95, z1 - 0.95]) {
      q.lathe(s.pierM, [[r, s.low], [r, y - 0.3], [r + 0.22, y - 0.25], [r + 0.22, y + 0.35], [r * 0.8, y + 0.5], [r * 0.8, f.y(x, z) - 0.1]], x, z, 16);
      const t = z < 0 ? z0 + 0.1 : z1 - 0.1;
      q.box(s.pierM, x - 0.62, x + 0.62, f.y(x, z) - 0.2, f.y(x, z) + 1.25, t - 0.3, t + 0.3, true);
      q.box(s.pierM, x - 0.7, x + 0.7, f.y(x, z) + 1.25, f.y(x, z) + 1.4, t - 0.38, t + 0.38, true);
    }
  }
  for (const side of [-1, 1] as const) {
    const line = rim(f, side, a + lean * (side < 0 ? z0 : z1), b + lean * (side < 0 ? z0 : z1), 0.16);
    if (line.length > 1) fence(q, thin, line, { pace: field * 8, field, kerb: 0, stone: s.m, metal: s.rail, draw, piers: false });
  }
  f.put(q);
  const g = frame(iron, d);
  g.put(thin);
}
/** pole for overhead wires and a street lamp */
export function pole(q: Part, x: number, y: number, z: number, h: number, m: Mat) {
  q.limb(m, [x, y, z], [x, y + 1.6, z], 0.13, 0.11, 8);
  q.limb(m, [x, y + 1.6, z], [x, y + h, z], 0.1, 0.06, 8);
  q.box(m, x - 0.2, x + 0.2, y, y + 0.12, z - 0.2, z + 0.2, true);
}

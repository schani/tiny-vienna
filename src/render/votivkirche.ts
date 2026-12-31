import type { Mesh } from './beyond';

/**
 * The Votivkirche as it is seen from Schottentor, Universitätsstraße and Schottenring, 150 metres and more away.
 * Measured on Ferstel's ground plan and west front in "Die Votivkirche in Wien", 1879 (Wikimedia Commons, no restrictions), checked against
 * photographs after the repair of 2023; place, ridge and height of the spires are those of the city's roof model.
 */

/** kinds of surfaces, see the shader in beyond.ts */
export const STONE = 9, GLASS = 10, TILES = 11;

type V = [x: number, y: number, z: number];
type Paint = readonly [number, number, number];
const PALE: Paint = [201, 193, 180], WARM: Paint = [188, 176, 160], SHADE: Paint = [150, 141, 129], DEEP: Paint = [74, 69, 64], PANEL: Paint = [104, 96, 87], DARK: Paint = [34, 35, 38], LEAD: Paint = [70, 74, 80], WOOD: Paint = [58, 44, 34], GOLD: Paint = [172, 140, 70], TILE: Paint = [170, 170, 158];
/** middle of the front between its piers, on the ground; the way from there to the right for somebody who looks at the front */
const PLACE = [-768, 4.2, -1014.8] as const, RIGHT = [0.5347, -0.845] as const;

/** a point of a pointed arch over a door or window `half` wide on each side: its sides are arcs around points `r` away */
function arch(half: number, spring: number, apex: number, n = 5): Array<[number, number]> {
  const h = apex - spring, r = (half * half + h * h) / (2 * half), all = Math.asin(Math.min(1, h / r)), side: Array<[number, number]> = [];
  for (let i = 0; i <= n; i++) side.push([half - r + r * Math.cos((all * i) / n), spring + r * Math.sin((all * i) / n)]);
  return [...side, ...side.slice(0, -1).reverse().map(([x, y]): [number, number] => [-x, y])];
}

/** Draws on a wall: x to the right, y up, z out of it. */
class Pen {
  constructor(private readonly mesh: Mesh, private readonly o: readonly [number, number, number], private readonly rx: number, private readonly rz: number, /** how much of the sky its places see */ readonly open = 0.62) {}
  /** a wall that faces `turn` further to the right, its foot at x, z */
  at(x: number, y: number, z: number, turn = 0, open = this.open): Pen {
    const { o, rx, rz } = this, [c, s] = [Math.cos(turn), Math.sin(turn)];
    return new Pen(this.mesh, [o[0] + rx * x - rz * z, o[1] + y, o[2] + rz * x + rx * z], rx * c + rz * s, rz * c - rx * s, open);
  }
  private put([x, y, z]: V, n: V, c: Paint, kind: number, u: number, v: number): number {
    const { o, rx, rz } = this;
    return this.mesh.corner(o[0] + rx * x - rz * z, o[1] + y, o[2] + rz * x + rx * z, [rx * n[0] - rz * n[2], n[1], rz * n[0] + rx * n[2]], c, kind, 7, u, kind === TILES ? v : o[1] + y - PLACE[1], this.open, 1);
  }
  /** a flat piece, its corners against the clock */
  face(p: V[], c: Paint = PALE, kind = STONE): void {
    const [a, b, d] = [p[0], p[1], p[p.length - 1]], e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
    const n: V = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], l = Math.hypot(...n) || 1;
    // along and up the slope
    const flat = Math.hypot(n[0], n[2]) || 1, w: V = [n[2] / flat, 0, -n[0] / flat], up: V = [(n[1] * w[2]) / l, (n[2] * w[0] - n[0] * w[2]) / l, (-n[1] * w[0]) / l];
    const dot = (q: V, r: V) => q[0] * r[0] + q[1] * r[1] + q[2] * r[2];
    const k = p.map((q) => this.put(q, [n[0] / l, n[1] / l, n[2] / l], c, kind, dot(q, w), dot(q, up)));
    for (let i = 1; i + 1 < k.length; i++) this.mesh.index.push(k[0], k[i], k[i + 1]);
  }
  /** front, sides and top */
  box(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c = PALE, back = false): void {
    this.face([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], c);
    this.face([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], c);
    this.face([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], c);
    this.face([[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], c);
    if (back) this.face([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], c);
  }
  /** a tapering shaft with `n` sides around x, z */
  shaft(x: number, z: number, n: number, rows: Array<[r: number, y: number]>, c = PALE): void {
    const turn = Math.PI / n;
    for (let k = 0; k + 1 < rows.length; k++) for (let i = 0; i < n; i++) {
      const [[r, y], [q, w]] = [rows[k], rows[k + 1]], [a, b] = [((2 * i - 1) * turn), ((2 * i + 1) * turn)], p = (s: number, t: number, h: number): V => [x + Math.sin(t) * s, h, z + Math.cos(t) * s];
      this.face(q < 0.02 ? [p(r, a, y), p(r, b, y), p(0, 0, w)] : [p(r, a, y), p(r, b, y), p(q, b, w), p(q, a, w)], c);
    }
  }
  /** a slender turret: shaft, a collar of small gables, pyramid with leaves on its edges, finial */
  pinnacle(x: number, z: number, y: number, high: number, w: number, c = PALE): void {
    const r = w * 0.7071, m = y + high * 0.46, top = y + high;
    this.shaft(x, z, 4, [[r, y], [r, m]], c);
    this.shaft(x, z, 4, [[r * 1.25, m - 0.05], [r * 0.12, top - high * 0.08]], c);
    this.shaft(x, z, high > 5 ? 4 : 3, [[r * 0.12, top - high * 0.09], [r * 0.5, top - high * 0.06], [0, top]], c);
    if (high > 6.5) for (let i = 0; i < 4; i++) for (const t of [0.3, 0.62]) {
      const a = (i + 0.5) * (Math.PI / 2), s = r * (1.05 - 0.93 * t), h = m + (top - m) * t, [dx, dz] = [Math.sin(a), Math.cos(a)];
      this.face([[x + dx * s * 0.8, h - high * 0.03, z + dz * s * 0.8], [x + dx * (s + 0.2 * w + 0.05), h + high * 0.012, z + dz * (s + 0.2 * w + 0.05)], [x + dx * s * 0.7, h + high * 0.035, z + dz * s * 0.7]], c);
    }
  }
  /** a bar between two places in the plane of the wall */
  bar([x0, y0]: [number, number], [x1, y1]: [number, number], w: number, z0: number, z1: number, c = PALE): void {
    const l = Math.hypot(x1 - x0, y1 - y0) || 1, [u, v] = [(-(y1 - y0) / l) * w * 0.5, ((x1 - x0) / l) * w * 0.5];
    this.face([[x0 - u, y0 - v, z1], [x1 - u, y1 - v, z1], [x1 + u, y1 + v, z1], [x0 + u, y0 + v, z1]], c);
    if (z1 - z0 < 0.12) return;
    this.face([[x0 + u, y0 + v, z1], [x1 + u, y1 + v, z1], [x1 + u, y1 + v, z0], [x0 + u, y0 + v, z0]], c);
    this.face([[x1 - u, y1 - v, z1], [x0 - u, y0 - v, z1], [x0 - u, y0 - v, z0], [x1 - u, y1 - v, z0]], c);
  }
  /** a flat ring, as in tracery */
  ring(x: number, y: number, r: number, w: number, z: number, n = 8, c = PALE): void {
    for (let i = 0; i < n; i++) {
      const [a, b] = [(i / n) * 2 * Math.PI, ((i + 1) / n) * 2 * Math.PI], p = (s: number, t: number): V => [x + Math.cos(t) * s, y + Math.sin(t) * s, z];
      this.face([p(r, a), p(r, b), p(r - w, b), p(r - w, a)], c);
    }
  }
  /** steep gable: two sloping bars with leaves, a pierced field or none, a finial */
  gable(x: number, half: number, foot: number, peak: number, z: number, w = 0.45, field: 'open' | 'full' | 'rose' = 'rose', deep = 0.6): void {
    if (field !== 'open') this.face([[x - half, foot, z - deep * 0.5], [x + half, foot, z - deep * 0.5], [x, peak, z - deep * 0.5]], field === 'full' ? PALE : WARM);
    const high = peak - foot, slope = Math.hypot(half, high), n = Math.max(2, Math.round(slope / 1.1));
    for (const s of [-1, 1]) {
      this.bar(s < 0 ? [x - half, foot] : [x, peak], s < 0 ? [x, peak] : [x + half, foot], w, z - deep, z);
      for (let i = 1; i < n; i++) {
        const t = i / n, [a, b] = [x + s * half * (1 - t), foot + high * t], k = 0.36 + w * 0.3;
        this.face([[a, b - 0.2, z - deep * 0.4], [a + s * k, b + k * 0.55, z - deep * 0.4], [a, b + 0.35, z - deep * 0.4]]);
      }
    }
    if (field === 'rose') {
      const r = Math.min(half * 0.36, high * 0.2);
      this.disc(x, foot + high * 0.3, r, z - deep * 0.45, DEEP), this.ring(x, foot + high * 0.3, r * 1.15, r * 0.24, z - deep * 0.3);
      for (const [a, b] of [[-0.42, 0.02], [0.42, 0.02]]) this.ring(x + r * a, foot + high * 0.3 + r * b, r * 0.45, r * 0.13, z - deep * 0.35, 6);
    }
    this.shaft(x, z - deep / 2, 4, [[0.1, peak - 0.1], [0.12, peak + 0.5], [0.34, peak + 0.75], [0, peak + 1.4]]);
  }
  disc(x: number, y: number, r: number, z: number, c: Paint, kind = STONE, n = 12): void {
    this.face(Array.from({ length: n }, (_, i): V => [x + r * Math.cos((i / n) * 2 * Math.PI), y + r * Math.sin((i / n) * 2 * Math.PI), z]), c, kind);
  }
  /** A stretch of wall from x0 to x1 with a pointed window in its middle, `half` its half width; `parts`: lights between the mullions. */
  window(x0: number, x1: number, y0: number, y1: number, half: number, sill: number, spring: number, apex: number, parts: number, { deep = 0.7, glass = true, wall = true, c = PALE } = {}): void {
    const m = (x0 + x1) / 2, a = arch(half, spring, apex).map(([x, y]): [number, number] => [m + x, y]);
    if (wall) {
      const F = (p: Array<[number, number]>) => this.face(p.map(([x, y]): V => [x, y, 0]), c);
      F([[x0, y0], [m - half, y0], [m - half, y1], [x0, y1]]);
      F([[m + half, y0], [x1, y0], [x1, y1], [m + half, y1]]);
      if (sill > y0) F([[m - half, y0], [m + half, y0], [m + half, sill], [m - half, sill]]);
      for (let i = 0; i + 1 < a.length; i++) F([a[i], [a[i][0], y1], [a[i + 1][0], y1], a[i + 1]]);
    }
    // the reveal goes in, with a moulding that stands out around it
    const line: Array<[number, number]> = [[m + half, sill], ...a, [m - half, sill]];
    for (let i = 0; i + 1 < line.length; i++) {
      const [[x, y], [u, v]] = [line[i], line[i + 1]], in_ = (p: number, q: number): [number, number] => [m + (p - m) * 0.86, q > spring ? spring + (q - spring) * 0.9 : q];
      const [[s, t], [e, f]] = [in_(x, y), in_(u, v)];
      this.face([[x, y, 0.12], [s, t, -deep * 0.6], [e, f, -deep * 0.6], [u, v, 0.12]].reverse() as V[], SHADE);
    }
    this.face([[m - half, sill, 0.15], [m + half, sill, 0.15], [m + half * 0.86, sill + 0.35, -deep], [m - half * 0.86, sill + 0.35, -deep]], c);
    const w = half * 0.86, z = -deep * 0.6;
    if (glass) this.face([[m - w, sill, z - 0.12], [m + w, sill, z - 0.12], ...arch(w, spring, spring + (apex - spring) * 0.9).map(([x, y]): V => [m + x, y, z - 0.12])], DARK, GLASS);
    for (let i = 1; i < parts; i++) this.bar([m - w + (2 * w * i) / parts, sill + 0.2], [m - w + (2 * w * i) / parts, spring + (parts > 2 ? 0.1 : 0.3)], 0.15 + 0.02 * half, z - 0.1, z + 0.04, c);
    // tracery: small arches, and circles above
    const one = (2 * w) / parts;
    for (let i = 0; i < parts; i++) {
      const o = m - w + one * (i + 0.5);
      this.bar([o - one / 2, spring - 0.2], [o, spring + one * 0.62], 0.14, z, z + 0.04, c), this.bar([o, spring + one * 0.62], [o + one / 2, spring - 0.2], 0.14, z, z + 0.04, c);
    }
    const r = Math.min(w * 0.48, (apex - spring) * 0.3), h = spring + (apex - spring) * 0.9 - r * 1.75;
    this.ring(m, h, r, 0.13 + r * 0.1, z + 0.05, 10, c);
    for (let i = 0; i < 4; i++) this.bar([m, h], [m + r * 0.8 * Math.cos((i + 0.5) * 1.5708), h + r * 0.8 * Math.sin((i + 0.5) * 1.5708)], 0.12, z, z + 0.05, c);
  }
  /** pierced parapet */
  parapet(x0: number, x1: number, y: number, high: number, z: number, step = 0.82, deep = 0.3): void {
    const n = Math.max(1, Math.round((x1 - x0) / step)), w = (x1 - x0) / n;
    this.box(x0, x1, y, y + high * 0.18, z - deep, z), this.box(x0, x1, y + high * 0.84, y + high, z - deep, z + 0.06);
    for (let i = 0; i <= n; i++) this.bar([x0 + i * w, y + high * 0.15], [x0 + i * w, y + high * 0.88], w * 0.24, z - 0.1, z - 0.05);
    for (let i = 0; i < n; i++) this.bar([x0 + i * w, y + high * 0.42], [x0 + (i + 0.5) * w, y + high * 0.85], w * 0.16, z - 0.1, z - 0.06), this.bar([x0 + (i + 0.5) * w, y + high * 0.85], [x0 + (i + 1) * w, y + high * 0.42], w * 0.16, z - 0.1, z - 0.06);
  }
  /** standing saint */
  figure(x: number, y: number, z: number, high: number): void {
    this.shaft(x, z, 5, [[high * 0.16, y], [high * 0.13, y + high * 0.45], [high * 0.17, y + high * 0.72], [high * 0.07, y + high * 0.84]], WARM);
    this.shaft(x, z, 5, [[high * 0.05, y + high * 0.82], [high * 0.085, y + high * 0.9], [0, y + high]], WARM);
  }
  /** pier with set-backs: [height of its top, half its width, how far it stands out] */
  pier(x: number, steps: Array<[y: number, half: number, out: number]>, from = 0): void {
    let y = from;
    steps.forEach(([top, half, out], i) => {
      this.box(x - half, x + half, y, top, -0.5, out);
      // slender panels under small gables
      if (top - y > 4 && half > 0.95) for (const s of [-1, 1]) {
        const [m, w, a, b] = [x + s * half * 0.48, half * 0.24, y + 0.9, top - 1.3], z = out + 0.02;
        this.face([[m - w, a, z], [m + w, a, z], [m + w, b - w * 2.4, z], [m, b, z], [m - w, b - w * 2.4, z]], PANEL);
        this.bar([m, a], [m, b - w * 2], 0.09, z, z + 0.05);
        this.face([[m - w * 1.9, b - w * 2.6, z + 0.12], [m + w * 1.9, b - w * 2.6, z + 0.12], [m, b + w * 2.6, z + 0.12]]), this.face([[m - w * 0.75, b - w * 1.8, z + 0.14], [m + w * 0.75, b - w * 1.8, z + 0.14], [m, b + w * 0.6, z + 0.14]], PANEL);
      }
      const next = steps[i + 1];
      // the water runs off a slope
      if (next) this.face([[x - half - 0.08, top - 0.1, out + 0.1], [x + half + 0.08, top - 0.1, out + 0.1], [x + next[1], top + (out - next[2]) * 1.1 + 0.25, next[2]], [x - next[1], top + (out - next[2]) * 1.1 + 0.25, next[2]]]);
      y = top;
    });
  }
}

/** Portal: arches that step inward, a carved field over the door, a gable above. */
function portal(p: Pen, x: number, half: number, spring: number, apex: number, door: number, lintel: number, foot: number, peak: number, doors: number): void {
  const steps = half > 3 ? 5 : 3, deep = half > 3 ? 2 : 1.2, inner = half * 0.5;
  for (let k = 0; k < steps; k++) {
    const [r, q] = [half - ((half - inner) * k) / steps, half - ((half - inner) * (k + 1)) / steps], [z, w] = [-(deep * k) / steps, -(deep * (k + 1)) / steps], up = (s: number) => spring + (apex - spring) * (s / half);
    const [a, b] = [arch(r, spring, up(r), 4), arch(q, spring, up(q), 4)], c = k % 2 ? DEEP : k ? SHADE : PALE;
    a.forEach((_, i) => {
      if (i + 1 < a.length) p.face([[x + a[i][0], a[i][1], z], [x + a[i + 1][0], a[i + 1][1], z], [x + b[i + 1][0], b[i + 1][1], w], [x + b[i][0], b[i][1], w]], c);
    });
    for (const s of [-1, 1]) {
      const l: V[] = [[x + s * r, 0, z], [x + s * q, 0, w], [x + s * q, spring, w], [x + s * r, spring, z]];
      p.face(s < 0 ? l : l.reverse(), c);
      // saints stand in the jambs
      if (k < steps - 1) p.figure(x + s * (r + q) * 0.5, spring * 0.42, (z + w) / 2 + 0.15, spring * 0.42);
    }
  }
  const back = arch(inner, spring, spring + (apex - spring) * 0.5, 4).map(([a, b]): V => [x + a, b, -deep]);
  p.face([[x - inner, lintel, -deep], [x + inner, lintel, -deep], ...back], WARM);
  for (let i = 0; i < 5; i++) p.figure(x + inner * (-0.72 + 0.36 * i), lintel + 0.2, -deep + 0.1, (spring - lintel) * 0.75 + 0.7);
  p.face([[x - inner, 0, -deep], [x + inner, 0, -deep], [x + inner, lintel, -deep], [x - inner, lintel, -deep]], SHADE);
  for (let i = 0; i < doors; i++) {
    const w = (2 * door) / doors, a = x - door + i * w + 0.12;
    p.face([[a, 0.1, -deep + 0.05], [a + w - 0.24, 0.1, -deep + 0.05], [a + w - 0.24, lintel - 0.35, -deep + 0.05], [a, lintel - 0.35, -deep + 0.05]], WOOD);
  }
  // the field of the gable lies in the shade of its frame
  for (const s of [-1, 1]) p.face(s < 0 ? [[x - half * 0.72, foot + 1.2, 0.03], [x, apex, 0.03], [x, peak - 0.6, 0.03]] : [[x, apex, 0.03], [x + half * 0.72, foot + 1.2, 0.03], [x, peak - 0.6, 0.03]], DEEP);
  p.gable(x, half + 0.35, foot, peak, 0.6, half > 3 ? 0.6 : 0.42, 'open', 0.6);
  // carving between arch and gable
  const r = half * 0.24, h = apex + r * 1.5;
  p.ring(x, h, r * 1.1, r * 0.3, 0.2);
  for (let i = 0; i < 3; i++) p.ring(x + r * 0.4 * Math.sin(i * 2.094), h + r * 0.4 * Math.cos(i * 2.094), r * 0.42, r * 0.14, 0.16, 6);
  for (const s of [-1, 1]) p.pinnacle(x + s * (half + 0.5), 0.35, foot - 1.6, (peak - foot) * 0.72, half > 3 ? 0.85 : 0.55);
}

/** Eight-sided storey with open windows, gables, a gallery, and the spire of stone lace. */
function spire(p: Pen, x: number, z: number): void {
  const base = 38.9, A = 3.45, side = (r: number) => 2 * r * Math.tan(Math.PI / 8), W = side(A);
  // the slopes from the square to the octagon
  p.shaft(x, z, 8, [[5.4, base - 1.2], [A / Math.cos(Math.PI / 8) + 0.15, base + 1.3]]);
  p.shaft(x, z, 6, [[1.15, base], [1, 62]], DARK);
  for (let i = 0; i < 8; i++) {
    const t = (i * Math.PI) / 4, q = p.at(x + Math.sin(t) * A, 0, z + Math.cos(t) * A, t, 0.7);
    // open: one looks through to the sky on the other side
    q.window(-W / 2, W / 2, base + 0.6, 62.7, W * 0.4, base + 1.2, 55.2, 58.6, 3, { glass: false, deep: 0.8 });
    q.bar([-W * 0.4, 47.8], [W * 0.4, 47.8], 0.6, -0.5, -0.2);
    q.gable(0, W * 0.46, 56.4, 62.3, 0.35, 0.28, 'rose', 0.4);
    q.box(-W / 2 - 0.2, W / 2 + 0.2, 62.5, 62.95, -0.4, 0.5);
    q.parapet(-W / 2 - 0.15, W / 2 + 0.15, 62.95, 1.55, 0.45, 0.5, 0.2);
    // on the corners slim piers, on every second one a stout one with turrets
    const c = p.at(x + (Math.sin(t + Math.PI / 8) * A) / Math.cos(Math.PI / 8), 0, z + (Math.cos(t + Math.PI / 8) * A) / Math.cos(Math.PI / 8), t + Math.PI / 8, 0.7);
    c.box(-0.2, 0.2, base, 62.8, -0.2, 0.3);
    c.pinnacle(0, 0.45, 62.6, 5.6, 0.5);
    for (const [y, h, o, w] of i % 2 ? [[base - 1, 11.5, 1.5, 1], [47.4, 9, 1.05, 0.8], [54.6, 8.6, 0.75, 0.62]] : [[base - 0.6, 7, 0.9, 0.7], [54.4, 7.4, 0.6, 0.45]]) c.pinnacle(0, o, y, h, w);
  }
  const [y0, y1, r0, r1] = [64.9, 90.7, 3.05, 0.5], rows = 13, at = (y: number) => r0 + ((r1 - r0) * (y - y0)) / (y1 - y0);
  p.shaft(x, z, 8, [[(r0 + 0.25) / Math.cos(Math.PI / 8), 64.2], [r0 / Math.cos(Math.PI / 8), y0]]);
  // the rows get lower towards the top
  const line = Array.from({ length: rows + 1 }, (_, k) => y0 + (y1 - y0) * (1 - (1 - k / rows) ** 1.18));
  for (let i = 0; i < 8; i++) {
    const t = (i * Math.PI) / 4, [sn, cs] = [Math.sin(t), Math.cos(t)];
    const on = (u: number, y: number, out = 0): V => { const r = at(y) + out; return [x + sn * r + cs * u, y, z + cs * r - sn * u]; };
    const q = p.at(0, 0, 0, 0, 0.8);
    for (let k = 0; k < rows; k++) {
      const [a, b] = [line[k], line[k + 1]], [w, v] = [side(at(a)) / 2, side(at(b)) / 2], rib = 0.13 + 0.05 * at(a), h = b - a;
      // solid at the very top
      if (k > rows - 4) { q.face([on(-w, a), on(w, a), on(v, b), on(-v, b)]); continue; }
      const f = 0.2 * h;
      q.face([on(-w, a), on(w, a), on(w - 0.02, a + f), on(-w + 0.02, a + f)]), q.face([on(w, a + f, -0.3), on(-w, a + f, -0.3), on(-w, a + f), on(w, a + f)].reverse(), SHADE);
      for (const s of [-1, 1]) { const e = [on(s * w, a), on(s * (w - rib), a), on(s * (v - rib), b), on(s * v, b)]; q.face(s < 0 ? e : e.reverse()); }
      // a flower of four leaves in each field
      const m = (a + f + b) / 2, r = Math.min((w + v) / 2 - rib, (h - f) / 2) * 0.98, n = 8;
      for (let g = 0; g < n; g++) {
        const [c, d] = [(g / n) * 2 * Math.PI, ((g + 1) / n) * 2 * Math.PI], s = g % 2 ? 0.52 : 0.72, s2 = g % 2 ? 0.72 : 0.52;
        q.face([on(r * Math.cos(c), m + r * Math.sin(c), -0.05), on(r * Math.cos(d), m + r * Math.sin(d), -0.05), on(r * s2 * Math.cos(d), m + r * s2 * Math.sin(d), -0.05), on(r * s * Math.cos(c), m + r * s * Math.sin(c), -0.05)], WARM);
      }
    }
    // ribs with leaves
    const e = t + Math.PI / 8, [es, ec] = [Math.sin(e), Math.cos(e)], edge = (y: number, out: number): V => { const r = at(y) / Math.cos(Math.PI / 8) + out; return [x + es * r, y, z + ec * r]; };
    for (let k = 0; k < 22; k++) {
      const y = y0 + ((y1 - y0) * (k + 0.5)) / 22.5, s = 0.3 + 0.12 * (1 - k / 22);
      q.face([edge(y - 0.22, -0.05), edge(y + 0.06, s), edge(y + 0.3, -0.05)]);
    }
  }
  p.shaft(x, z, 8, [[0.62, y1 - 0.1], [0.75, y1 + 0.25], [0.42, y1 + 0.6], [0.36, 92.3]]);
  for (const [y, r] of [[92.6, 1.3], [94.2, 0.65]]) for (let i = 0; i < 4; i++) {
    const a = i * 1.5708;
    p.shaft(x + Math.sin(a) * r * 0.6, z + Math.cos(a) * r * 0.6, 4, [[r * 0.2, y - 0.3], [r * 0.42, y + 0.1], [0.05, y + 0.45]]);
  }
  p.shaft(x, z, 6, [[0.3, 92.2], [0.22, 94.7], [0.4, 95.1], [0, 95.8]]);
}

/** One side of the nave or choir: aisle, its roof, flying buttresses, the upper windows with gables. `xs`: ends of the bays from left to right; `fine`: with tracery in the windows below */
function flank(p: Pen, xs: number[], fine = true): void {
  const out = 14.6, up = 6.3;
  const low = p.at(0, 0, out), high = p.at(0, 0, up, 0, 0.55);
  for (let i = 0; i + 1 < xs.length; i++) {
    const [a, b] = [xs[i], xs[i + 1]], m = (a + b) / 2, half = Math.min(1.75, (b - a) * 0.29);
    low.window(a, b, 0, 14.5, half, 4.6, 9, 12, fine ? 3 : 1);
    low.box(a, b, 0, 1.5, -0.5, 0.35), low.box(a, b, 14.1, 14.6, -0.6, 0.35);
    low.parapet(a, b, 14.6, 1.2, 0.2);
    p.face([[a, 15, out - 0.4], [b, 15, out - 0.4], [b, 21, up], [a, 21, up]], LEAD);
    high.window(a, b, 20.8, 28, half * 0.95, 21.8, 24, 26.9, 3, { deep: 0.6 });
    high.gable(m, half + 0.55, 25.8, 31.4, 0.35, 0.36, 'rose', 0.5);
    high.box(a, b, 27.6, 28.1, -0.5, 0.4);
    high.parapet(a, m - half * 0.5, 28.1, 1.3, 0.3), high.parapet(m + half * 0.5, b, 28.1, 1.3, 0.3);
  }
  for (const x of xs) {
    low.pier(x, [[4.6, 0.75, 1.5], [9.6, 0.68, 1.25], [15, 0.6, 0.95]]);
    low.pinnacle(x, 0.45, 15, 5.6, 0.95);
    // the arch that leans against the upper wall
    const n = 5, z0 = out - 0.3, z1 = up + 0.2, line = Array.from({ length: n + 1 }, (_, k) => { const t = k / n; return [z0 + (z1 - z0) * t, 17.2 + 7.6 * t, 15.6 + 8.2 * Math.sin((t * Math.PI) / 2) ** 0.9]; });
    for (let k = 0; k < n; k++) {
      const [[z, t, u], [w, s, v]] = [line[k], line[k + 1]], h = 0.3;
      p.face([[x + h, u, z], [x + h, v, w], [x + h, s, w], [x + h, t, z]]), p.face([[x - h, v, w], [x - h, u, z], [x - h, t, z], [x - h, s, w]]);
      p.face([[x - h, t, z], [x + h, t, z], [x + h, s, w], [x - h, s, w]]);
    }
    p.box(x - 0.45, x + 0.45, 14.5, 18, 9.8, 10.9), p.pinnacle(x, 10.35, 18, 4.6, 0.8);
    high.box(x - 0.4, x + 0.4, 20.8, 28.1, -0.2, 0.55), high.pinnacle(x, 0.2, 28, 4.8, 0.7);
  }
}

/** Steep roof over a wall `half` wide on each side of the ridge, between x0 and x1; both slopes, and the crest. */
function roof(p: Pen, x0: number, x1: number, half: number, y0: number, y1: number): void {
  p.face([[x0, y0, half], [x1, y0, half], [x1, y1, 0], [x0, y1, 0]], TILE, TILES);
  p.face([[x1, y0, -half], [x0, y0, -half], [x0, y1, 0], [x1, y1, 0]], TILE, TILES);
  const n = Math.round((x1 - x0) / 0.8), w = (x1 - x0) / n;
  p.box(x0, x1, y1 - 0.25, y1 + 0.2, -0.16, 0.16, LEAD, true);
  for (let i = 0; i < n; i++) p.face([[x0 + i * w, y1 + 0.2, 0], [x0 + (i + 0.7) * w, y1 + 0.2, 0], [x0 + (i + 0.35) * w, y1 + 1.15, 0]], LEAD);
}

/** chapel with five sides beside an arm of the transept */
function chapel(p: Pen, x: number, z: number, turn: number, sides = 2): void {
  const c = p.at(x, 0, z, turn), r = 4.6;
  for (let i = -sides; i <= sides; i++) {
    const t = (i * Math.PI) / 4, w = 2 * r * Math.tan(Math.PI / 8), q = c.at(Math.sin(t) * r, 0, Math.cos(t) * r, t);
    q.window(-w / 2, w / 2, 0, 14, 0.85, 4.4, 9.6, 11.6, 2);
    q.gable(0, 1.35, 11, 15.6, 0.3, 0.3, 'rose', 0.4);
    q.box(-w / 2, w / 2, 13.5, 14.1, -0.4, 0.3), q.parapet(-w / 2, w / 2, 14.1, 1, 0.2);
    const e = c.at((Math.sin(t + Math.PI / 8) * r) / Math.cos(Math.PI / 8), 0, (Math.cos(t + Math.PI / 8) * r) / Math.cos(Math.PI / 8), t + Math.PI / 8);
    e.pier(0, [[4.4, 0.45, 1.2], [10, 0.4, 1], [14, 0.36, 0.7]]), e.pinnacle(0, 0.35, 14, 4.8, 0.65);
  }
  c.shaft(0, 0, 8, [[r + 0.2, 14.4], [1.1, 20.6], [1.1, 21]], TILE);
}

/** end of an arm of the transept: porch, great window, gable of open work between two stair turrets */
function transept(p: Pen): void {
  const h = 5.9;
  p.window(-h, h, 0, 28, 3.3, 13.4, 20.8, 26.4, 4, { deep: 1 });
  p.gable(0, 4.1, 23.8, 32.6, 0.6, 0.5, 'rose', 0.7);
  for (let i = 0; i < 5; i++) {
    const x = -h + 0.6 + i * ((2 * h - 1.2) / 4);
    p.bar([x, 28], [x, 28 + (1 - Math.abs(x) / h) * 13], 0.4, -0.5, 0.1);
  }
  p.face([[-h, 28, -0.6], [h, 28, -0.6], [0, 42, -0.6]], WARM);
  p.gable(0, h, 28, 42.6, 0.1, 0.55, 'open', 0.8);
  for (const [x, y, r] of [[0, 34.4, 1.2], [-1.9, 31.2, 0.9], [1.9, 31.2, 0.9]]) p.disc(x, y, r * 0.8, -0.5, DEEP), p.ring(x, y, r, r * 0.22, -0.3, 10);
  // porch with three arches
  const q = p.at(0, 0, 3.5);
  for (const x of [-3.5, 0, 3.5]) {
    q.window(x - 1.75, x + 1.75, 0, 10.4, 1.45, 0, 5.4, 8.4, 1, { glass: false, deep: 1.2 });
    q.face([[x - 1.4, 0, -2.2], [x + 1.4, 0, -2.2], [x + 1.4, 8.2, -2.2], [x - 1.4, 8.2, -2.2]], DEEP);
  }
  q.box(-h - 0.4, h + 0.4, 10.3, 10.9, -3.5, 0.35), q.parapet(-h - 0.4, h + 0.4, 10.9, 1.3, 0.25);
  for (const x of [-5.25, -1.75, 1.75, 5.25]) q.figure(x, 6.6, 0.6, 2.2), q.pinnacle(x, 0.3, 9.6, 3.6, 0.55);
  for (const s of [-1, 1]) {
    p.at(s * (h + 0.3), 0, 0).pier(0, [[5, 1.7, 3.9], [11, 1.6, 3.5], [19, 1.25, 1.6], [28, 1.05, 0.9]]);
    q.face(s < 0 ? [[-h, 0, -3.5], [-h, 0, 0], [-h, 10.4, 0], [-h, 10.4, -3.5]] : [[h, 0, 0], [h, 0, -3.5], [h, 10.4, -3.5], [h, 10.4, 0]]);
    // stair turret, open above the eaves
    const x = s * (h + 0.2);
    p.shaft(x, -0.2, 8, [[1.55, 11], [1.45, 27.8], [1.7, 28.1], [1.7, 28.5]]);
    for (let i = 0; i < 8; i++) { const t = ((i + 0.5) * Math.PI) / 4; p.box(x + Math.sin(t) * 1.25 - 0.14, x + Math.sin(t) * 1.25 + 0.14, 28.4, 32, -0.34 + Math.cos(t) * 1.25, -0.06 + Math.cos(t) * 1.25, PALE, true); }
    p.shaft(x, -0.2, 8, [[1.6, 32], [1.5, 32.5], [0.16, 38.6], [0.35, 39], [0, 40]]);
    for (const [y, o] of [[11, 2.6], [19, 1.1]]) p.pinnacle(x, o, y, 6.4, 0.9);
  }
}

function front(p: Pen): void {
  const wall = p.at(0, 0, -2);
  // four great piers
  for (const s of [-1, 1]) {
    p.at(s * 15.2, 0, -2).pier(0, [[1.5, 1.95, 2.4], [4.2, 1.75, 2.1], [14.5, 1.6, 1.9], [23, 1.45, 1.5], [27.9, 1.35, 1.2]]);
    p.at(s * 6.55, 0, -2).pier(0, [[1.5, 1.35, 2.4], [4.2, 1.2, 2.1], [14.5, 1.1, 1.9], [23, 1.05, 1.5], [27.9, 1, 1.2]]);
    // the outer sides of the towers, with the same window
    const side = p.at(s * 16.9, 0, -6.9, (s * Math.PI) / 2);
    side.window(-4.9, 4.9, 0, 27.9, 1.95, 17.7, 23.5, 26.6, 3), side.gable(0, 2.6, 25.4, 31.2, 0.4, 0.42);
    side.box(-4.9, 4.9, 14.1, 14.6, -0.5, 0.4), side.parapet(-4.9, 4.9, 14.6, 1.1, 0.3), side.box(-5.2, 5.2, 27.6, 28.2, -0.6, 0.5), side.parapet(-5, 5, 28.2, 1.4, 0.3);
    for (const x of [-4.6, 4.6]) side.pier(x, [[4.2, 1.5, 1.7], [14.5, 1.4, 1.5], [23, 1.25, 1.1], [27.9, 1.15, 0.8]]), side.pinnacle(x, 0.3, 28, 7.4, 1);

    // side portal, row of kings, window
    const x = s * 10.8;
    wall.face([[x - 3.4, 5, 0], [x - 1.95, 5, 0], [x - 1.95, 10.5, 0], [x - 3.4, 10.5, 0]]), wall.face([[x + 1.95, 5, 0], [x + 3.4, 5, 0], [x + 3.4, 10.5, 0], [x + 1.95, 10.5, 0]]);
    wall.face([[x - 3.4, 0, 0], [x - 2.1, 0, 0], [x - 2.1, 5, 0], [x - 3.4, 5, 0]]), wall.face([[x + 2.1, 0, 0], [x + 3.4, 0, 0], [x + 3.4, 5, 0], [x + 2.1, 5, 0]]);
    const over = arch(2.1, 4.1, 7.5, 4);
    for (let i = 0; i + 1 < over.length; i++) wall.face([[x + over[i][0], over[i][1], 0], [x + over[i][0], 10.5, 0], [x + over[i + 1][0], 10.5, 0], [x + over[i + 1][0], over[i + 1][1], 0]]);
    portal(wall, x, 2.1, 4.1, 7.5, 0.95, 3.6, 5.4, 10.5, 1);
    wall.window(x - 3.4, x + 3.4, 14.5, 27.9, 2.05, 17.7, 23.5, 26.6, 3, { deep: 1 }), wall.gable(x, 2.75, 25.4, 31.2, 0.5, 0.45);
    kings(wall, x - 2.75, x + 2.75, 6);

    // what the front leaves open behind and above
    p.face(s < 0 ? [[-16.9, 28, -2], [-5.5, 28, -2], [-5.5, 28, -11.8], [-16.9, 28, -11.8]] : [[5.5, 28, -2], [16.9, 28, -2], [16.9, 28, -11.8], [5.5, 28, -11.8]], WARM);
    p.at(s * 11.2, 0, -11.8, Math.PI).face([[-5.7, 14, 0], [5.7, 14, 0], [5.7, 28, 0], [-5.7, 28, 0]]);
    // square storey with the clock
    const T = p.at(s * 10.3, 0, -6.9, 0, 0.68), b = 4.35;
    for (let i = 0; i < 4; i++) {
      const q = T.at(Math.sin(i * 1.5708) * b, 0, Math.cos(i * 1.5708) * b, i * 1.5708);
      q.face([[-b, 27.9, 0], [b, 27.9, 0], [b, 38.2, 0], [-b, 38.2, 0]]);
      if (i === 2) continue;
      for (const o of [-0.85, 0.85]) q.face([[o - 0.5, 30.4, 0.04], [o + 0.5, 30.4, 0.04], ...arch(0.5, 32.4, 33.2, 3).map(([u, v]): V => [o + u, v, 0.04])], DARK), q.ring(o, 32.3, 0.72, 0.14, 0.08, 8);
      q.disc(0, 36.4, 1.42, 0.08, PALE, STONE, 16), q.ring(0, 36.4, 1.5, 0.3, 0.14, 16, GOLD), q.bar([0, 36.4], [0.35, 37.3], 0.14, 0.12, 0.18, DARK), q.bar([0, 36.4], [-0.75, 35.9], 0.14, 0.12, 0.18, DARK);
      q.box(-b, b, 38, 38.5, -0.5, 0.35);
      q.parapet(-b, b, 28.2, 1.4, 0.9);
    }
    for (const [u, v] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) {
      const [x_, z_] = [u * 4.6, v * 4.6];
      T.box(x_ - 0.95, x_ + 0.95, 27.9, 33.6, z_ - 0.95, z_ + 0.95, PALE, true), T.box(x_ - 0.75, x_ + 0.75, 33.6, 38.4, z_ - 0.75, z_ + 0.75, PALE, true);
      T.pinnacle(x_ + u * 0.75, z_ + v * 0.75, 28, 8.4, 1), T.pinnacle(x_ - u * 0.9, z_ + v * 0.95, 28, 6.6, 0.8), T.pinnacle(x_ + u * 0.95, z_ - v * 0.9, 28, 6.6, 0.8);
      T.pinnacle(x_, z_, 38.2, 7.2, 1.05);
    }
    spire(T, 0, 0);
  }
  // the middle: great portal, rose, gable of open work between the towers
  const over = arch(4.4, 6.9, 13.9, 4);
  for (const s of [-1, 1]) wall.face(s < 0 ? [[-5.9, 0, 0], [-4.4, 0, 0], [-4.4, 14.5, 0], [-5.9, 14.5, 0]] : [[4.4, 0, 0], [5.9, 0, 0], [5.9, 14.5, 0], [4.4, 14.5, 0]]);
  for (let i = 0; i + 1 < over.length; i++) wall.face([[over[i][0], over[i][1], 0], [over[i][0], 14.5, 0], [over[i + 1][0], 14.5, 0], [over[i + 1][0], over[i + 1][1], 0]]);
  portal(wall, 0, 4.4, 6.9, 13.9, 2.15, 4.2, 9.6, 18.9, 2);
  kings(wall, -5.4, -3.4, 2), kings(wall, 3.4, 5.4, 2);
  const [y, R] = [22.4, 4.45], ring = Array.from({ length: 25 }, (_, i) => (i / 24) * 2 * Math.PI);
  for (const [a, b, c, d] of [[-5.9, 14.5, 5.9, y - R], [-5.9, y + R, 5.9, 27.9], [-5.9, y - R, -R + 0.05, y + R], [R - 0.05, y - R, 5.9, y + R]]) wall.face([[a, b, 0], [c, b, 0], [c, d, 0], [a, d, 0]]);
  for (let i = 0; i < 24; i++) {
    const [a, b] = [ring[i], ring[i + 1]], on = (t: number, r: number, z: number): V => [r * Math.cos(t), y + r * Math.sin(t), z], corner = (t: number): V => { const k = R / Math.max(Math.abs(Math.cos(t)), Math.abs(Math.sin(t))); return [k * Math.cos(t), y + k * Math.sin(t), 0]; };
    wall.face([on(a, R, 0), corner(a), corner(b), on(b, R, 0)]);
    wall.face([on(a, R, 0.12), on(b, R, 0.12), on(b, R * 0.93, 0.12), on(a, R * 0.93, 0.12)]), wall.face([on(a, R * 0.93, 0.12), on(b, R * 0.93, 0.12), on(b, 3.65, -0.8), on(a, 3.65, -0.8)], SHADE);
  }
  wall.disc(0, y, 3.7, -0.85, DARK, GLASS, 24);
  // sixteen rays, circles around their ends, a flower in the middle
  for (let i = 0; i < 16; i++) {
    const t = ((i + 0.5) / 16) * 2 * Math.PI, [c, s] = [Math.cos(t), Math.sin(t)];
    wall.bar([c * 0.6, y + s * 0.6], [c * 2.6, y + s * 2.6], 0.13, -0.8, -0.72);
    if (i % 2) wall.ring(Math.cos(t + 0.196) * 2.98, y + Math.sin(t + 0.196) * 2.98, 0.66, 0.14, -0.72, 8);
    const [g, h] = [[2.35, t], [2.85, t + 0.196]].map(([r, q]): [number, number] => [r * Math.cos(q), y + r * Math.sin(q)]), k: [number, number] = [2.35 * Math.cos(t + 0.393), y + 2.35 * Math.sin(t + 0.393)];
    wall.bar(g, h, 0.12, -0.8, -0.73), wall.bar(h, k, 0.12, -0.8, -0.73);
  }
  wall.ring(0, y, 0.75, 0.2, -0.7, 10), wall.ring(0, y, 1.6, 0.12, -0.72, 16);
  wall.box(-5.4, 5.4, 27.5, 28.2, -1, 0.5), wall.parapet(-5.2, 5.2, 28.2, 1.5, 0.35);
  const m = p.at(0, 0, -2.6);
  for (const x of [-3.5, 0, 3.5]) m.window(x - 1.75, x + 1.75, 28.2, 34.6, 1.4, 29.4, 31.4, 33.6, 3, { deep: 0.5, wall: false }), m.gable(x, 1.7, 32, 35.6, 0.3, 0.26, 'open', 0.4);
  m.face([[-5.3, 28.2, -0.9], [5.3, 28.2, -0.9], [5.3, 33, -0.9], [0, 42.4, -0.9], [-5.3, 33, -0.9]], DEEP);
  m.gable(0, 5.4, 32.2, 43.4, 0.6, 0.5, 'open', 0.7);
  for (let i = -5; i <= 5; i++) { const top = 43 - Math.abs(i * 0.95) * 2.1; m.bar([i * 0.95, 34.8], [i * 0.95, Math.min(38.4, top)], 0.2, -0.3, 0); }
  m.bar([-3.6, 35.9], [3.6, 35.9], 0.3, -0.3, 0.1), m.bar([-2.2, 38.6], [2.2, 38.6], 0.3, -0.3, 0.1), m.ring(0, 40.2, 0.75, 0.2, 0, 8), m.figure(0, 38.8, 0, 2.4);
  for (const s of [-1, 1]) m.parapet(s < 0 ? -5.6 : 3.4, s < 0 ? -3.4 : 5.6, 36.4, 1.8, -0.2);
  // steps
  for (let i = 0; i < 4; i++) p.box(-18.5 - i * 0.4, 18.5 + i * 0.4, -0.9, 0.12 - i * 0.16, -2, 1.4 + i * 0.4, WARM);
}

/** row of kings under small canopies, with a parapet above */
function kings(p: Pen, x0: number, x1: number, n: number): void {
  const w = (x1 - x0) / n;
  p.face([[x0, 10.5, 0.02], [x1, 10.5, 0.02], [x1, 14.4, 0.02], [x0, 14.4, 0.02]], DEEP);
  p.box(x0, x1, 10.3, 10.75, 0, 0.75);
  for (let i = 0; i <= n; i++) p.bar([x0 + i * w, 10.7], [x0 + i * w, 14.2], 0.16, 0.2, 0.55);
  for (let i = 0; i < n; i++) p.figure(x0 + (i + 0.5) * w, 10.8, 0.4, 2.2), p.face([[x0 + i * w, 13.1, 0.6], [x0 + (i + 1) * w, 13.1, 0.6], [x0 + (i + 0.5) * w, 14.4, 0.6]]);
  p.box(x0, x1, 14.1, 14.6, 0, 0.7), p.parapet(x0, x1, 14.6, 1, 0.6);
}

/** Adds the church to what lies beyond the edge; `tops`: x, z and height of what throws shadows. */
export function votivkirche(mesh: Mesh, tops: number[]): void {
  const p = new Pen(mesh, PLACE, RIGHT[0], RIGHT[1]);
  front(p);
  const nave = [12.2, 19, 25.2, 31.4, 37.6], cross = [44.6, 50.5, 56.4], choir = [56.4, 63.6, 70.4];
  // left and right side: on the one the bays go away from the front, on the other towards it
  for (const s of [-1, 1]) {
    const q = p.at(0, 0, 0, (s * Math.PI) / 2), xs = (d: number[]) => d.map((v) => s * v).sort((a, b) => a - b);
    flank(q, xs([...nave, 44.6])), flank(q, xs(choir), false);
    transept(p.at(s * 24.2, 0, -cross[1], (s * Math.PI) / 2));
    // arm of the transept: walls with a window on each side
    for (const t of [-1, 1]) {
      const w = p.at(s * 15.4, 0, -cross[1] + t * 5.9, t > 0 ? 0 : Math.PI);
      // the one towards the choir is not seen from the city
      if (t < 0) { w.face([[-8.8, 0, 0], [8.8, 0, 0], [8.8, 28, 0], [-8.8, 28, 0]]); continue; }
      w.window(-8.8, 8.8, 0, 28, 1.7, 21.4, 24, 26.9, 3), w.gable(0, 2.3, 25.8, 31.4, 0.35, 0.36), w.box(-8.8, 8.8, 27.6, 28.1, -0.5, 0.4);
      w.parapet(-8.8, -1, 28.1, 1.3, 0.3), w.parapet(1, 8.8, 28.1, 1.3, 0.3);
      for (const x of [-4.4, 4.4]) w.pinnacle(x, 0.2, 28, 4.8, 0.7), w.box(x - 0.4, x + 0.4, 14, 28.1, -0.2, 0.5);
    }
    chapel(p, s * 18.6, -41, s > 0 ? Math.PI / 4 : -Math.PI / 4), chapel(p, s * 18.6, -60, s > 0 ? (3 * Math.PI) / 4 : (-3 * Math.PI) / 4, 1);
  }
  // roofs: along the church, and across it
  roof(p.at(0, 0, 0, Math.PI / 2), 2.9, 71, 6.3, 28, 42), roof(p.at(0, 0, -cross[1]), -24, 24, 5.9, 28, 42);
  // the round end of the choir is hardly seen
  for (let i = 0; i < 6; i++) {
    const [a, b] = [i, i + 1].map((k) => (k * Math.PI) / 6), on = (t: number, r: number, y: number): V => [-Math.cos(t) * r, y, -70.4 - Math.sin(t) * r];
    p.face([on(b, 15.2, 0), on(a, 15.2, 0), on(a, 15.2, 14.5), on(b, 15.2, 14.5)]), p.face([on(b, 15.2, 14.5), on(a, 15.2, 14.5), on(a, 6.3, 21), on(b, 6.3, 21)], LEAD);
    p.face([on(b, 6.3, 21), on(a, 6.3, 21), on(a, 6.3, 28), on(b, 6.3, 28)]), p.face([on(b, 6.5, 28), on(a, 6.5, 28), [0, 42, -71]], TILE, TILES);
    const m = p.at(...on((a + b) / 2, 14.6, 0), -Math.PI / 2 - (a + b) / 2);
    m.pinnacle(0, 0, 14, 5, 0.9);
  }
  // ridge turret of metal
  const t = p.at(0, 0, -cross[1], 0, 0.85);
  t.shaft(0, 0, 8, [[2.3, 38], [2.1, 44.4], [2.35, 44.7], [2.35, 45.6]], LEAD), t.shaft(0, 0, 8, [[0.7, 45], [0.7, 52]], DEEP);
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) * Math.PI) / 4, [x, z] = [Math.sin(a), Math.cos(a)];
    t.box(x * 1.65 - 0.13, x * 1.65 + 0.13, 45.4, 52, z * 1.65 - 0.13, z * 1.65 + 0.13, LEAD, true), t.pinnacle(x * 2.05, z * 2.05, 45.4, 5.4, 0.26, LEAD), t.pinnacle(x * 1.6, z * 1.6, 51.6, 4, 0.24, LEAD);
  }
  t.shaft(0, 0, 8, [[1.75, 50.4], [1.85, 52.2], [1.2, 53.4], [0.12, 68.4], [0.3, 68.8], [0.06, 69.3], [0.05, 71.6]], LEAD), t.bar([-0.5, 70.6], [0.5, 70.6], 0.14, -0.06, 0.06, GOLD);

  const top = (x: number, z: number, y: number) => tops.push(PLACE[0] + RIGHT[0] * x - RIGHT[1] * z, PLACE[2] + RIGHT[1] * x + RIGHT[0] * z, PLACE[1] + y);
  for (let d = 3; d < 76; d += 2) for (let x = -14; x <= 14; x += 2) top(x, -d, Math.abs(x) < 7 ? 42 - Math.abs(x) * 2 : 21 - (Math.abs(x) - 7) * 0.8);
  for (let x = -24; x <= 24; x += 2) for (let d = 44; d < 57; d += 2) top(x, -d, 42 - Math.abs(d - 50.5) * 2.2);
  for (const s of [-1, 1]) for (let a = -5; a <= 5; a += 2) for (let b = -5; b <= 5; b += 2) top(s * 10.3 + a, -6.9 + b, Math.hypot(a, b) < 3.5 ? 70 : 38);
}

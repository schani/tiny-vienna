import { FineKit } from '../dom/fineKit';
import { STUFF as CHURCH } from '../dom/insideKit';
import { type Tint, type V2, type V3 } from '../heroes/churchKit';
import { type Board, Books, type Spine } from './books';

/**
 * Kit for the State Hall of the National Library. Axes: x along the hall, toward the Redoutensaal wing; z across it, toward the
 * Josefsplatz; y up from the hall's own floor, which lies `FLOOR` above the square.
 */
export const FLOOR = 8.9;
/** what surfaces are made of: the cathedral's list, so that the shaders may share their numbers, and what only a library has */
export const STUFF = [...CHURCH, 'book', 'leather', 'walnut', 'fresco', 'slab'] as const;

/** Colours by eye against photographs in even light: "State Hall of the Austrian National Library, 2019 (15)" and "Prunksaal Hofbibliothek Wien 2009 PD 20091008", Commons. */
export const WALNUT: Tint = 'walnut:#5e4431';
export const WALNUT_DARK: Tint = 'walnut:#452e21';
export const WALNUT_LIGHT: Tint = 'walnut:#6e523a';
export const GOLD: Tint = 'gilt:#dcb25c';
export const PALE: Tint = 'marble:#b4a99c';
export const GREY: Tint = 'marble:#aaa39a';
export const ROSE: Tint = 'red:#866457';
export const BROWN: Tint = 'red:#6f4538';
export const DEEP: Tint = 'red:#4c2c26';
export const WHITE: Tint = 'marble:#ddd8cd';
export const LIME: Tint = 'plaster:#d9cfbb';

type Map3 = (p: V3) => V3;

export class HallKit extends FineKit {
  readonly books: Books;
  /** The hall is the same to all four sides, but for its books and the numbers of its cases. So one draws either what repeats, or only what does not. */
  only: 'all' | 'frame' | 'own' = 'all';
  private within = false;
  own(draw: () => void) { if (this.only === 'frame') return; const was = this.within; this.within = true; draw(); this.within = was; }
  /** colours the walnut of one board: no two are cut from the same place */
  constructor(seed = 1) {
    super();
    this.books = new Books(seed);
  }
  private bends: Array<{ map: Map3; step: number; m: number[]; flip: boolean }> = [];

  /** round to a millimetre and a half: a library has more small carving than a church, and most of it hangs higher */
  round(r: number, least = 6) {
    const e = this.frame(), R = r * Math.hypot(e[0], e[1], e[2]);
    return Math.max(Math.min(least, 6), Math.min(128, Math.ceil(Math.PI / Math.acos(Math.max(0.3, 1 - 0.0014 / Math.max(R, 2e-3))))));
  }
  /** What `draw` makes in this frame is taken along by `map`: places before, places after, both in this frame. Triangles are cut so that none is longer than `step` along x, or along y if `up`. */
  bent(map: Map3, step: number, draw: () => void) {
    this.bends.push({ map, step, m: [...this.frame()], flip: this.flip });
    draw();
    this.bends.pop();
  }
  tri(t: Tint, a: V3, b: V3, c: V3, light = 1, uv?: [V2, V2, V2], nor?: [V3, V3, V3]) {
    if (this.only === 'own' && !this.within) return;
    const bend = this.bends[this.bends.length - 1];
    if (!bend) return super.tri(t, a, b, c, light, uv, nor);
    // into the frame the bend was made in
    const now = this.frame(), { map, step } = bend, I = invert(bend.m), go = (m: number[], [x, y, z]: V3, w = 1): V3 => [m[0] * x + m[4] * y + m[8] * z + m[12] * w, m[1] * x + m[5] * y + m[9] * z + m[13] * w, m[2] * x + m[6] * y + m[10] * z + m[14] * w];
    const into = (p: V3) => go(I, go(now, p)), P: V3[] = [a, b, c].map(into);
    const turned = this.flip !== bend.flip;
    const flat = cross(sub(P[1], P[0]), sub(P[2], P[0])), s = turned ? -1 : 1, l = (Math.hypot(...flat) || 1) * s;
    const N: V3[] = nor ? nor.map((n) => unit(go(I, go(now, n, 0), 0))) : [0, 1, 2].map(() => [flat[0] / l, flat[1] / l, flat[2] / l] as V3);
    const keep = this.bends;
    // bends within bends: what comes out goes on through the outer ones
    this.bends = keep.slice(0, -1);
    const old = this.m, oldFlip = this.flip;
    this.m = old.clone().fromArray(bend.m);
    this.flip = bend.flip;
    const soft = this.soft;
    this.soft = 0;
    /** a direction taken along: what two ways across it become */
    const taken = (p: V3, n: V3): V3 => {
      const u = unit(Math.abs(n[1]) < 0.9 ? cross([0, 1, 0], n) : cross([1, 0, 0], n)), v = cross(n, u), e = 1e-3;
      const [q, r, w] = [map(p), map([p[0] + u[0] * e, p[1] + u[1] * e, p[2] + u[2] * e]), map([p[0] + v[0] * e, p[1] + v[1] * e, p[2] + v[2] * e])];
      return unit(cross(sub(r, q), sub(w, q)));
    };
    const put = (p: V3[], n: V3[], w: V2[] | undefined, depth: number) => {
      if (depth < 9) {
        const [d0, d1, d2] = [[0, 1], [1, 2], [2, 0]].map(([i, j]) => Math.abs(p[i][0] - p[j][0]));
        const most = Math.max(d0, d1, d2);
        if (most > step) {
          const i = most === d0 ? 0 : most === d1 ? 1 : 2, j = (i + 1) % 3, k = (i + 2) % 3;
          const half = <T extends number[]>(x: T, y: T) => x.map((v, q) => (v + y[q]) / 2) as T;
          const [m, o, e] = [half(p[i], p[j]), unit(half(n[i], n[j])), w && half(w[i], w[j])];
          put([p[i], m, p[k]], [n[i], o, n[k]], w && [w[i], e!, w[k]], depth + 1);
          put([m, p[j], p[k]], [o, n[j], n[k]], w && [e!, w[j], w[k]], depth + 1);
          return;
        }
      }
      const q = turned ? [0, 2, 1] : [0, 1, 2];
      this.tri(t, map(p[q[0]]), map(p[q[1]]), map(p[q[2]]), light, w ? [w[q[0]], w[q[1]], w[q[2]]] : undefined, [taken(p[q[0]], n[q[0]]), taken(p[q[1]], n[q[1]]), taken(p[q[2]], n[q[2]])]);
    };
    put(P, N, uv, 0);
    this.m = old;
    this.flip = oldFlip;
    this.bends = keep;
    this.soft = soft;
  }
  /** whether left and right are exchanged in this frame */
  get mirrored() { return this.flip; }
  /** a place, wherever bends take it */
  out(p: V3): V3 {
    let w = this.place(p);
    for (let i = this.bends.length - 1; i >= 0; i--) { const { m, map } = this.bends[i]; w = apply(m, map(apply(invert(m), w))); }
    return w;
  }
  /** a row of books in this frame: from x0 to x1 on a board at y, its front edge at z, `high` to the next */
  shelf(x0: number, x1: number, y: number, high: number, z: number, deep: number, only?: (s: Spine) => boolean) {
    if (this.only === 'frame') return;
    // in a mirrored frame books are set from the other end, or their titles would read backward
    const back = this.mirrored, at = (u: number, v: number, d: number): V3 => this.out([back ? x1 - u : x0 + u, y + v, z - d]);
    const board: Board = {
      long: x1 - x0, high, deep, at,
      turn: (u, a, b, c) => { const p = at(u, 0.1, 0.1), q = at(u + a * 0.01, 0.1 + b * 0.01, 0.1 - c * 0.01); return unit(sub(q, p)); },
    };
    this.books.fill(board, only);
  }
  all() {
    return [...this.layers().flatMap((l) => l.parts), ...this.books.parts()] as unknown as ReturnType<HallKit['layers']>[number]['parts'];
  }
}

export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const unit = (a: V3): V3 => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const apply = (m: number[], [x, y, z]: V3): V3 => [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]];
/** of a frame: turned, moved, stretched */
function invert(m: number[]): number[] {
  const [a, b, c]: V3[] = [[m[0], m[1], m[2]], [m[4], m[5], m[6]], [m[8], m[9], m[10]]], [p, q, r] = [cross(b, c), cross(c, a), cross(a, b)], d = a[0] * p[0] + a[1] * p[1] + a[2] * p[2];
  const R = [p[0] / d, q[0] / d, r[0] / d, 0, p[1] / d, q[1] / d, r[1] / d, 0, p[2] / d, q[2] / d, r[2] / d, 0, 0, 0, 0, 1];
  const t = [m[12], m[13], m[14]];
  for (let i = 0; i < 3; i++) R[12 + i] = -(R[i] * t[0] + R[4 + i] * t[1] + R[8 + i] * t[2]);
  return R;
}

/** a smooth way through points of the plan, told by the length along it: place and the direction to its right, which looks into the hall */
export class Way {
  readonly long: number;
  private readonly at: number[] = [0];
  constructor(private readonly p: V2[]) {
    for (let i = 1; i < p.length; i++) this.at.push(this.at[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    this.long = this.at[p.length - 1];
  }
  get points(): V2[] { return this.p; }
  /** x, z and the way outward there, s metres from its beginning; it goes on straight past its ends */
  go(s: number): { x: number; z: number; nx: number; nz: number } {
    const { p, at } = this;
    let i = 0;
    while (i < p.length - 2 && at[i + 1] < s) i++;
    const l = at[i + 1] - at[i] || 1, f = (s - at[i]) / l, dir = (j: number): V2 => { const [a, b] = [p[Math.max(0, Math.min(p.length - 2, j))], p[Math.max(1, Math.min(p.length - 1, j + 1))]], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / m, (b[1] - a[1]) / m]; };
    // between the middles of two pieces the direction turns evenly
    const [d, e] = [dir(i), f < 0.5 ? dir(i - 1) : dir(i + 1)], w = Math.abs(f - 0.5), k = i === 0 && f < 0.5 ? 0 : i === p.length - 2 && f > 0.5 ? 0 : Math.min(0.5, w), g = d[0] * e[0] + d[1] * e[1] < 0.8 ? 0 : k;
    const [u, v] = [d[0] * (1 - g) + e[0] * g, d[1] * (1 - g) + e[1] * g], m = Math.hypot(u, v);
    return { x: p[i][0] + (p[i + 1][0] - p[i][0]) * f, z: p[i][1] + (p[i + 1][1] - p[i][1]) * f, nx: -v / m, nz: u / m };
  }
  /** takes a flat drawing, x along and z out, onto this way; x = 0 in its middle */
  map(from = this.long / 2): Map3 {
    return ([x, y, z]) => { const q = this.go(from + x); return [q.x + q.nx * z, y, q.z + q.nz * z]; };
  }
}
/** points on an arc of an ellipse, angles from +x toward +z */
export const arcOf = (cx: number, cz: number, rx: number, rz: number, a0: number, a1: number, n = 24): V2[] => Array.from({ length: n + 1 }, (_, i): V2 => { const a = a0 + ((a1 - a0) * i) / n; return [cx + Math.cos(a) * rx, cz + Math.sin(a) * rz]; });

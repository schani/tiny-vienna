import type { Tint, V2, V3 } from '../heroes/churchKit';
import { InKit } from './insideKit';

/**
 * The kit for the bake (scripts/bake_dom_shape.ts), which can afford any number of triangles: everything as seen from close by, round things
 * round to half a millimetre, curved profiles curved, and no edge sharper than a mason or a joiner would leave it.
 */
export class FineKit extends InKit {
  constructor() {
    super();
    this.level = 'near';
  }
  round(r: number, least = 7) {
    const e = this.frame(), R = r * Math.hypot(e[0], e[1], e[2]);
    return Math.max(least > 4 ? 9 : least, Math.min(180, Math.ceil(Math.PI / Math.acos(Math.max(0.3, 1 - 0.0006 / Math.max(R, 9e-4))))));
  }
  box(t: Tint, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, light = 1) {
    const lo: V3 = [Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)], hi: V3 = [Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)];
    const least = Math.min(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]);
    const b = Math.min(0.007, least * 0.2);
    if (b < 0.0006) return super.box(t, x0, x1, y0, y1, z0, z1, light);
    // every face a little smaller, its neighbours joined by strips whose shading turns from one to the other
    const at = (s: V3, a: number): V3 => [0, 1, 2].map((k) => (s[k] > 0 ? hi[k] - (k === a ? 0 : b) : lo[k] + (k === a ? 0 : b))) as V3;
    const axis = (a: number, s: number): V3 => [a === 0 ? s : 0, a === 1 ? s : 0, a === 2 ? s : 0];
    const face = (p: V3[], n: V3[]) => {
      const [u, v] = [[0, 1, 2].map((k) => p[1][k] - p[0][k]), [0, 1, 2].map((k) => p[2][k] - p[0][k])];
      const c = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const m = [0, 1, 2].map((k) => n.reduce((q, w) => q + w[k], 0));
      if (c[0] * m[0] + c[1] * m[1] + c[2] * m[2] < 0) { p = [...p].reverse(); n = [...n].reverse(); }
      for (let i = 1; i + 1 < p.length; i++) this.tri(t, p[0], p[i], p[i + 1], light, undefined, [n[0], n[i], n[i + 1]]);
    };
    for (let a = 0; a < 3; a++) {
      const [u, v] = [(a + 1) % 3, (a + 2) % 3];
      for (const s of [-1, 1]) {
        const c = ([p, q]: V2): V3 => { const w: V3 = [0, 0, 0]; w[a] = s; w[u] = p; w[v] = q; return w; };
        face(([[-1, -1], [1, -1], [1, 1], [-1, 1]] as V2[]).map((q) => at(c(q), a)), Array(4).fill(axis(a, s)));
        // the strip toward the next axis
        for (const r of [-1, 1]) {
          const e = ([p, q]: V2): V3 => { const w: V3 = [0, 0, 0]; w[a] = p; w[u] = r; w[v] = q; return w; };
          face([at(e([s, -1]), a), at(e([s, 1]), a), at(e([s, 1]), u), at(e([s, -1]), u)], [axis(a, s), axis(a, s), axis(u, r), axis(u, r)]);
        }
      }
    }
    for (let q = 0; q < 8; q++) { const s: V3 = [q & 1 ? 1 : -1, q & 2 ? 1 : -1, q & 4 ? 1 : -1]; face([at(s, 0), at(s, 1), at(s, 2)], [axis(0, s[0]), axis(1, s[1]), axis(2, s[2])]); }
  }
  lathe(t: Tint, prof: V2[], x = 0, z = 0, seg = 12, s: V2 = [1, 1], turn = 0) {
    if (seg <= 4 || turn) return super.lathe(t, prof, x, z, seg, s, turn);
    super.lathe(t, curved(prof), x, z, seg, s, turn);
  }
  ball(t: Tint, c: V3, r: V3 | number, seg = 8) {
    super.ball(t, c, r, Math.min(seg, 10));
  }
  limb(t: Tint, a: V3, b: V3, r0: number, r1 = r0, seg = 6) {
    super.limb(t, a, b, r0, r1, seg > 4 ? this.round(Math.max(r0, r1), seg) : seg);
  }
  tube(t: Tint, p: V3[], r: number, seg = 6) {
    const ring = Math.max(7, Math.min(40, this.round(r, seg)));
    const l = p.map((q, i) => (i ? Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1], q[2] - p[i - 1][2]) : 0));
    p = p.filter((_, i) => !i || l[i] > 1e-6);
    if (p.length < 2) return;
    const shut = p.length > 3 && Math.hypot(p[0][0] - p[p.length - 1][0], p[0][1] - p[p.length - 1][1], p[0][2] - p[p.length - 1][2]) < 1e-5;
    const n = p.length - 1;
    const of = (i: number): V3 => (shut ? p[((i % n) + n) % n] : p[Math.max(0, Math.min(n, i))]);
    const way: V3[] = [];
    for (let i = 0; i < n; i++) {
      const [a, b, c, d] = [of(i - 1), of(i), of(i + 1), of(i + 2)];
      const [u, v] = [[0, 1, 2].map((k) => c[k] - b[k]), [0, 1, 2].map((k) => b[k] - a[k])];
      const bend = (o: number[], w: number[]) => { const m = Math.hypot(...o) * Math.hypot(...w); return m < 1e-12 ? 1 : (o[0] * w[0] + o[1] * w[1] + o[2] * w[2]) / m; };
      const turn = Math.min(bend(u, v), bend([0, 1, 2].map((k) => d[k] - c[k]), u));
      // corners stay corners
      const m = turn > 0.9999 || turn < 0.55 ? 1 : Math.max(1, Math.min(4, Math.ceil(Math.sqrt((Math.hypot(u[0], u[1], u[2]) * Math.acos(Math.min(1, turn))) / 8 / 0.0005))));
      for (let e = 0; e < m; e++) { const f = e / m; way.push(m === 1 ? b : ([0, 1, 2].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f ** 3)) as V3)); }
    }
    way.push(p[n]);
    const m = way.length - 1;
    const dir = way.map((_, i): V3 => { const [a, b] = [way[i ? i - 1 : shut ? m - 1 : 0], way[i < m ? i + 1 : shut ? 1 : m]]; const w = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1; return [(b[0] - a[0]) / w, (b[1] - a[1]) / w, (b[2] - a[2]) / w]; });
    let side: V3 = Math.abs(dir[0][1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
    let was: V3[] = [], old: V3[] = [];
    way.forEach((q, i) => {
      const d = dir[i], c = side[0] * d[0] + side[1] * d[1] + side[2] * d[2];
      side = [side[0] - c * d[0], side[1] - c * d[1], side[2] - c * d[2]];
      const w = Math.hypot(...side) || 1;
      side = [side[0] / w, side[1] / w, side[2] / w];
      const up: V3 = [d[1] * side[2] - d[2] * side[1], d[2] * side[0] - d[0] * side[2], d[0] * side[1] - d[1] * side[0]];
      const nor = Array.from({ length: ring + 1 }, (_, k): V3 => { const [C, S] = [Math.cos((k / ring) * 2 * Math.PI), Math.sin((k / ring) * 2 * Math.PI)]; return [side[0] * C + up[0] * S, side[1] * C + up[1] * S, side[2] * C + up[2] * S]; });
      const now = nor.map((v): V3 => [q[0] + v[0] * r, q[1] + v[1] * r, q[2] + v[2] * r]);
      if (i) for (let k = 0; k < ring; k++) {
        this.tri(t, was[k], was[k + 1], now[k + 1], 1, undefined, [old[k], old[k + 1], nor[k + 1]]);
        this.tri(t, was[k], now[k + 1], now[k], 1, undefined, [old[k], nor[k + 1], nor[k]]);
      }
      if (!shut && (i === 0 || i === m)) for (let k = 0; k < ring; k++) { const o: V3 = [q[0], q[1], q[2]]; if (i) this.tri(t, o, now[k], now[k + 1]); else this.tri(t, o, now[k + 1], now[k]); }
      [was, old] = [now, nor];
    });
  }
}

/** a profile whose gentle bends have become curves */
function curved(p: V2[]): V2[] {
  if (p.length < 3) return p;
  const out: V2[] = [];
  const dir = (i: number): V2 => { const l = Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]) || 1; return [(p[i + 1][0] - p[i][0]) / l, (p[i + 1][1] - p[i][1]) / l]; };
  const soft = (i: number) => { if (i < 0 || i + 2 >= p.length) return false; const [a, b] = [dir(i), dir(i + 1)], c = a[0] * b[0] + a[1] * b[1]; return c > 0.55 && c < 0.9998; };
  for (let i = 0; i + 1 < p.length; i++) {
    out.push(p[i]);
    const [a, b] = [soft(i - 1), soft(i)];
    if (!a && !b) continue;
    const l = Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]);
    // long straight pieces stay straight but for their ends
    if (l > 0.4) continue;
    const mean = (u: V2, v: V2): V2 => { const x = u[0] + v[0], y = u[1] + v[1], m = Math.hypot(x, y) || 1; return [x / m, y / m]; };
    const d = dir(i), t0 = a ? mean(dir(i - 1), d) : d, t1 = b ? mean(d, dir(i + 1)) : d;
    // as many pieces as it takes to stay within half a millimetre
    const turn = Math.acos(Math.min(1, d[0] * t0[0] + d[1] * t0[1])) + Math.acos(Math.min(1, d[0] * t1[0] + d[1] * t1[1]));
    const n = Math.min(6, Math.ceil(Math.sqrt((l * turn) / 8 / 0.0005)));
    for (let e = 1; e < n; e++) {
      const f = e / n, h0 = 2 * f ** 3 - 3 * f * f + 1, h1 = f ** 3 - 2 * f * f + f, h2 = -2 * f ** 3 + 3 * f * f, h3 = f ** 3 - f * f;
      out.push([Math.max(0, h0 * p[i][0] + h1 * l * t0[0] + h2 * p[i + 1][0] + h3 * l * t1[0]), h0 * p[i][1] + h1 * l * t0[1] + h2 * p[i + 1][1] + h3 * l * t1[1]]);
    }
  }
  out.push(p[p.length - 1]);
  return out;
}

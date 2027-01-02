import { outline, type Tint, type V2, type V3 } from '../heroes/churchKit';
import { Tracery } from '../heroes/domTracery';
import { type InKit, STONE } from './insideKit';

/** Carved and forged work that several things in the cathedral share. */

const TAU = Math.PI * 2;
/** repeatable values in 0..1 of their own, so that a change here does not shift those of others */
const dice = (seed: number) => { let s = seed * 7919 + 17; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; };

/**
 * Bundle of shafts before a wall as one unbroken skin: `shafts` from left to right, place along the wall, distance from it and radius;
 * `rows` from below, how much thicker than the bare shaft, at what height, and optional depth offset.
 */
export function bundle(k: InKit, t: Tint, shafts: V3[], rows: [number, number, number?][]) {
  const p: V2[] = [];
  const N = 14;
  shafts.forEach(([x, z, r], i) => {
    const to = (o: V3) => Math.atan2(o[1] - z, o[0] - x);
    const [prev, next] = [shafts[i - 1], shafts[i + 1]];
    let a = prev ? to(prev) : Math.PI + 0.5;
    if (a < 0) a += TAU;
    const b = next ? to(next) : -0.5;
    // the groove between two stops short of the point where they come closest
    const [from, end] = [a - (prev ? 0.42 : 0), b + (next ? 0.42 : 0)];
    for (let j = 0; j <= N; j++) { const e = from + ((end - from) * j) / N; p.push([x + Math.cos(e) * r, z + Math.sin(e) * r]); }
  });
  const [first, last] = [shafts[0], shafts[shafts.length - 1]];
  p.unshift([first[0] - first[2] - 0.04, -0.05]);
  p.push([last[0] + last[2] + 0.04, -0.05]);
  const out = p.map((_, i): V2 => {
    const [a, b] = [p[Math.max(0, i - 1)], p[Math.min(p.length - 1, i + 1)]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  });
  k.smooth(() => {
    for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i + 1 < p.length; i++) {
      const at = (q: number, [o, y, z = 0]: [number, number, number?]): V3 => [p[q][0] + out[q][0] * o, y, p[q][1] + out[q][1] * o + z];
      k.quad(t, at(i, rows[j]), at(i + 1, rows[j]), at(i + 1, rows[j + 1]), at(i, rows[j + 1]));
    }
  }, 48);
}

/** acanthus leaf of any size; the kit's own has a fixed thickness */
export const leaf = (k: InKit, t: Tint, x: number, y: number, z: number, w: number, h: number, out: number) => { const q = w / 0.4; k.at(x, y, z, 0, () => k.leaf(t, 0, 0, 0, 0.4, h / q, out / q), q); };

/** billowing clouds along a line, r thick: what is outermost of many balls that lie in each other */
export function clouds(k: InKit, t: Tint, line: (u: number) => V3, r: (u: number) => number, long: number, seed = 1) {
  const rnd = dice(seed), n = Math.max(24, Math.round((long / r(0.5)) * 13)), m = 44;
  const balls: Array<[V3, number]> = [];
  for (let i = 0, c = Math.max(10, Math.round((long / r(0.5)) * 9)); i < c; i++) {
    const u = (i + 0.5) / c, q = line(u), R = r(u), a = rnd() * TAU, b = Math.acos(rnd() * 2 - 1), d = R * (0.3 + 0.38 * rnd());
    balls.push([[q[0] + Math.sin(b) * Math.cos(a) * d, q[1] + Math.cos(b) * d, q[2] + Math.sin(b) * Math.sin(a) * d], R * (0.34 + 0.3 * rnd())]);
  }
  k.one('clouds', () => k.net(t, n, m, (i, j) => {
    const u = i / n, c = line(u), a = line(Math.max(0, u - 0.01)), b = line(Math.min(1, u + 0.01));
    const T: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...T) || 1;
    // across the line: toward the front, and what is square to both
    const F: V3 = Math.abs(T[2]) / L > 0.9 ? [1, 0, 0] : [0, 0, 1];
    const s: V3 = [(T[1] * F[2] - T[2] * F[1]) / L, (T[2] * F[0] - T[0] * F[2]) / L, (T[0] * F[1] - T[1] * F[0]) / L], l = Math.hypot(...s) || 1;
    const e = (j / m) * TAU, D = [0, 1, 2].map((q) => Math.cos(e) * F[q] + (Math.sin(e) * s[q]) / l);
    let far = r(u) * 0.3;
    for (const [q, R] of balls) {
      const o = [c[0] - q[0], c[1] - q[1], c[2] - q[2]], h = o[0] * D[0] + o[1] * D[1] + o[2] * D[2], w = h * h - (o[0] ** 2 + o[1] ** 2 + o[2] ** 2) + R * R;
      if (w > 0) far = Math.max(far, -h + Math.sqrt(w));
    }
    const end = Math.sqrt(Math.max(0, 1 - Math.abs(2 * u - 1) ** 8));
    return [c[0] + D[0] * far * end, c[1] + D[1] * far * end, c[2] + D[2] * far * end];
  }, true));
}

/** sunburst: bundles of rays, long and short, each with a ridge */
export function rays(k: InKit, t: Tint, r: number, r0: number, bundles = 14, seed = 1, from = 0, to = TAU) {
  const rnd = dice(seed), each = 7;
  for (let b = 0; b < bundles; b++) for (let i = 0; i < each; i++) {
    const step = (to - from) / bundles, a = from + (b + (i + 0.5) / each) * step, v = Math.abs((i + 0.5) / each - 0.5) * 2;
    const l = r * (1 - 0.42 * v ** 1.3) * (0.94 + 0.12 * rnd()) * (b % 2 ? 0.86 : 1), w = (step / each) * 0.42, z = 0.012 * (i % 2);
    const p = (e: number, o: number, d: number): V3 => [Math.cos(a + (o * r0) / e) * e, Math.sin(a + (o * r0) / e) * e, z + d];
    k.tri(t, p(r0, -w, 0), p(l, 0, 0.004), p(r0, 0, 0.02));
    k.tri(t, p(r0, 0, 0.02), p(l, 0, 0.004), p(r0, w, 0));
  }
}

/** swag of leaves and fruit between two points, r thick in the middle, ribbons at its ends */
export function festoon(k: InKit, t: Tint, a: V3, b: V3, sag: number, r: number, seed = 1) {
  k.one('festoon', () => k.fine(() => {
    const rnd = dice(seed), long = Math.hypot(b[0] - a[0], b[1] - a[1]) + sag, n = Math.max(6, Math.round(long / (r * 0.55)));
    const at = (u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u];
    k.tube(t, Array.from({ length: 17 }, (_, i) => at(i / 16)), r * 0.42, 8);
    for (let i = 0; i <= n; i++) {
      const u = i / n, c = at(u), R = r * (0.45 + 0.55 * Math.sin(Math.PI * u) ** 0.7), q = at(Math.min(1, u + 0.02)), o = at(Math.max(0, u - 0.02)), slope = Math.atan2(q[1] - o[1], q[0] - o[0]);
      for (let j = 0; j < 3; j++) {
        const e = -1.1 + j * 1.1 + (rnd() - 0.5) * 0.5, s = R * (0.34 + 0.24 * rnd());
        // a fruit, now and then a bunch of berries
        const m: V3 = [c[0] - Math.sin(slope) * Math.sin(e) * R * 0.62, c[1] + Math.cos(slope) * Math.sin(e) * R * 0.62, c[2] + Math.cos(e) * R * 0.62];
        if (rnd() < 0.7) k.ball(t, m, [s, s * 0.92, s * 0.9], 9);
        else for (let g = 0; g < 6; g++) k.ball(t, [m[0] + (rnd() - 0.5) * s * 1.5, m[1] + (rnd() - 0.5) * s * 1.5, m[2] + rnd() * s * 0.6], s * 0.38, 6);
      }
      for (const v of [-1, 1]) k.at(c[0], c[1] + v * R * 0.1, c[2] + R * 0.1, 0, () => leaf(k, t, 0, v > 0 ? 0 : -R * 1.35, 0, R * 1.1, R * 1.35, R * 0.55));
    }
    for (const [c, s] of [[a, Math.sign(a[0] - b[0]) || 1], [b, Math.sign(b[0] - a[0]) || 1]] as Array<[V3, number]>) {
      for (const q of [0, 1]) k.tube(t, Array.from({ length: 12 }, (_, i): V3 => { const u = i / 11; return [c[0] + s * (r * 0.4 * q + Math.sin(u * 7 + q * 2) * r * 0.28 * u), c[1] - u * r * (3.4 - q), c[2] + Math.cos(u * 6) * r * 0.1]; }), r * 0.13, 6);
      for (const q of [-1, 1]) k.tube(t, Array.from({ length: 13 }, (_, i): V3 => { const e = (i / 12) * TAU; return [c[0] + q * r * 0.55 * (1 - Math.cos(e)) * 0.5 + 0, c[1] + r * 0.32 * Math.sin(e) * q + r * 0.12, c[2] + r * 0.2]; }), r * 0.1, 6);
    }
  }));
}

/** coat of arms in scrollwork, w wide, foot at y: a bulging shield, `sign` for what is on it */
export function cartouche(k: InKit, t: Tint, x: number, y: number, z: number, w: number, h: number, field: Tint = t, sign = 0) {
  k.one('cartouche', () => k.at(x, y, z, 0, () => k.again(`cartouche ${t} ${w.toFixed(3)} ${h.toFixed(3)} ${field} ${sign}`, () => {
    const half = (v: number) => (w / 2) * 0.66 * (v < 0.55 ? Math.sin((v / 0.55) * (Math.PI / 2)) ** 0.62 : 1 - 0.1 * Math.sin(((v - 0.55) / 0.45) * Math.PI));
    const bulge = (u: number, v: number) => 0.03 + w * 0.13 * Math.sqrt(Math.max(0, 1 - u * u)) * Math.sin(Math.PI * Math.min(1, v * 0.96 + 0.04)) ** 0.5;
    k.net(field, 24, 28, (i, j) => { const u = (i / 24) * 2 - 1, v = j / 28; return [u * half(v), h * (0.1 + 0.72 * v), bulge(u, v)]; });
    // rolled edges, thicker where they curl
    for (const s of [-1, 1]) {
      const edge = Array.from({ length: 30 }, (_, i): V3 => { const v = i / 29; return [s * (half(v) + w * 0.035), h * (0.1 + 0.72 * v), 0.04 + 0.02 * Math.sin(v * 9)]; });
      k.tube(t, edge, w * 0.05, 10);
      for (const [vx, vy, r, dir] of [[0.43, 0.24, 0.1, 1], [0.44, 0.56, 0.085, -1], [0.36, 0.86, 0.12, 1], [0.13, 0.95, 0.075, -1], [0.12, 0.05, 0.075, 1]]) k.volute(t, s * vx * w, vy * h, r * w, 0, 0.055 + r * 0.25, s * dir);
      k.fine(() => { k.at(s * w * 0.4, h * 0.36, 0.03, 0, () => leaf(k, t, 0, 0, 0, w * 0.16, h * 0.16, 0.05)); k.at(s * w * 0.3, h * 0.7, 0.05, 0, () => leaf(k, t, 0, 0, 0, w * 0.14, h * 0.13, 0.05)); });
    }
    k.slab(t, outline({ x: 0, y: h * 0.04, w: w * 0.8, h: h * 0.9, top: 'oval' }), -0.03, 0.02);
    // what the shield bears
    k.fine(() => {
      const on = (u: number, v: number, d = 0.012): V3 => [u * half(v), h * (0.1 + 0.72 * v), bulge(u, v) + d];
      if (sign === 0) { k.tube(t, Array.from({ length: 9 }, (_, i) => on(0, 0.12 + i * 0.095)), w * 0.022, 7); k.tube(t, Array.from({ length: 9 }, (_, i) => on(-0.72 + i * 0.18, 0.62)), w * 0.022, 7); for (const [u, v] of [[-0.42, 0.8], [0.42, 0.8], [-0.4, 0.4], [0.4, 0.4]]) k.ball(t, on(u, v), [w * 0.05, w * 0.05, w * 0.02], 8); }
      else for (let i = 0; i < 3; i++) k.tube(t, Array.from({ length: 11 }, (_, j) => on(-0.8 + j * 0.16, 0.3 + i * 0.2 + 0.05 * Math.sin(j * 1.1 + i))), w * 0.026, 7);
    });
    k.fine(() => k.at(0, h * 0.9, 0.02, 0, () => { for (const s of [-1, 0, 1]) k.at(s * w * 0.11, -Math.abs(s) * h * 0.02, 0.02, s * 0.5, () => leaf(k, t, 0, 0, 0, w * 0.17, h * 0.15, 0.06)); }));
  })));
}

/** wrought-iron strap from a hinge at x, reaching `to`; it splits into curling twigs with leaves */
function strap(k: InKit, t: Tint, x: number, to: number, y: number, z: number, h: number) {
  const s = Math.sign(to - x), l = Math.abs(to - x), d = 0.011;
  const flat = (p: V2[]) => k.slab(t, s > 0 ? p.map(([a, b]): V2 => [x + a, y + b]) : p.map(([a, b]): V2 => [x - a, y + b]).reverse(), z, z + d);
  flat([[0, -h], [l * 0.55, -h * 0.72], [l * 0.86, -h * 0.4], [l * 0.86, h * 0.4], [l * 0.55, h * 0.72], [0, h]]);
  flat([[l * 0.84, -h * 0.4], [l * 0.9, -h * 1.15], [l, 0], [l * 0.9, h * 1.15], [l * 0.84, h * 0.4]]);
  for (const v of [-1, 1]) for (const [at, size] of [[0.2, 0.125], [0.47, 0.105], [0.7, 0.075]]) {
    const curl = Array.from({ length: 22 }, (_, i): V3 => { const u = i / 21, e = u * 4.9, r = size * (1 - 0.72 * u); return [x + s * (l * at + size * 0.9 + Math.sin(e - 1.2) * r), y + v * (h * 0.7 + size * 1.02 - Math.cos(e - 1.2) * r), z + d * 0.6]; });
    k.tube(t, [[x + s * l * at, y + v * h * 0.6, z + d * 0.6], ...curl], 0.0085, 7);
    k.ball(t, curl[21], [0.017, 0.017, 0.01], 7);
  }
  for (const u of [0.07, 0.34, 0.6, 0.8]) k.at(x + s * l * u, y, z + d, 0, () => { k.ball(t, [0, 0, 0], [0.017, 0.017, 0.013], 8); });
  // knuckles of the hinge
  k.limb(t, [x, y - h * 1.3, z + 0.004], [x, y + h * 1.3, z + 0.004], 0.017, 0.017, 10);
}

/**
 * Pair of oak doors in a pointed doorway w wide, its floor at y and its point at `top`; z is the plane where the jambs end. Leaves of boards
 * in a carved frame with folded linen below and blind tracery above, long iron hinges, a ring on a pierced plate; over them a window, or
 * stone tracery if `blind`.
 */
export function doors(k: InKit, x: number, y: number, w: number, top: number, z: number, blind = false) {
  k.one('door', () => k.at(x, y, z, 0, () => {
    const H = w / 2, spring = top - y - H * Math.sqrt(3), far = blind ? 0.02 : -0.09;
    const arch = { x: 0, y: spring, w: w + (blind ? 0 : 0.06), h: H * Math.sqrt(3) + (blind ? 0 : 0.05), top: 'gothic' as const, lights: 2, head: 'one' as const };
    k.again(`doors ${w.toFixed(3)} ${(top - y).toFixed(3)} ${blind ? 1 : 0}`, () => {
      const FRAME: Tint = 'wood:#4c3220', PANEL: Tint = 'wood:#5a3d28', BACK: Tint = 'wood:#2f2017', IRONS: Tint = 'iron:#2a2723', BRASS: Tint = 'brass:#a8843c';
      const beam = 0.24, h = spring - beam;
    // nothing shines past it: board and stone reach behind the jambs
    k.box(BACK, -H - 0.12, H + 0.12, -0.03, h + 0.05, far - 0.1, far - 0.05);
    for (const s of [-1, 1]) k.box(FRAME, s * (H - 0.055), s * (H + 0.1), -0.02, h + 0.05, far - 0.06, far + 0.075);
    if (!blind) {
      const out = 0.55, deep = far - 0.16;
      for (const s of [-1, 1]) k.box(BACK, s * (H - 0.03), s * (H + out), -0.4, spring, deep - 0.06, deep);
      k.box(BACK, -H - out, H + out, -0.4, 0.004, deep - 0.06, far - 0.04);
      // round the point of the arch
      const [p, q] = [0, 0.6].map((d) => outline({ x: 0, y: spring, w: w + d * 2 - 0.04, h: (H + d - 0.02) * Math.sqrt(3), top: 'gothic' }).slice(2));
      const at = (l: V2[], u: number): V2 => { const f = u * (l.length - 1), i = Math.min(l.length - 2, Math.floor(f)); return [l[i][0] + (l[i + 1][0] - l[i][0]) * (f - i), l[i][1] + (l[i + 1][1] - l[i][1]) * (f - i)]; };
      for (const e of [true, false]) k.net(BACK, 40, 1, (i, j) => [...at(j ? q : p, i / 40), deep], e);
    }
    // beam with a row of quatrefoils
    k.box(FRAME, -H - 0.1, H + 0.1, h, spring, far - 0.08, far + 0.07);
    k.mould(FRAME, [[-H - 0.02, far + 0.07], [H + 0.02, far + 0.07]], [[0, h - 0.005], [0.03, h + 0.01], [0.035, h + 0.03], [0.012, h + 0.05], [0, h + 0.055]]);
    k.mould(FRAME, [[-H - 0.02, far + 0.07], [H + 0.02, far + 0.07]], [[0, spring - 0.07], [0.02, spring - 0.06], [0.03, spring - 0.04], [0.06, spring - 0.025], [0.06, spring], [0, spring + 0.004]]);
    const n = Math.round(w / 0.15), row = new Tracery(0.016);
    for (let i = 0; i < n; i++) row.foiled(-H + ((i + 0.5) * w) / n, h + 0.112, 0.052, 4);
    k.fine(() => { k.bars(PANEL, row.bars, 0, 0, far + 0.07); });
    // leaves
    const L = H - 0.06, z0 = far, Z = far + 0.045;
    for (const s of [-1, 1]) k.at((s * L) / 2, 0, 0, 0, () => {
      const q = L / 2 - 0.004, stile = 0.095, rails = [0, 0.2, h * 0.4, h * 0.4 + 0.12, h * 0.76, h * 0.76 + 0.12, h - 0.1, h - 0.012];
      k.box(PANEL, -q, q, 0.008, h - 0.012, z0 - 0.05, z0);
      for (const e of [-1, 1]) k.box(FRAME, e * (q - stile), e * q, 0.008, h - 0.012, z0 - 0.01, Z);
      for (let i = 0; i < 8; i += 2) k.box(FRAME, -q + stile - 0.004, q - stile + 0.004, rails[i] + 0.008, rails[i + 1], z0 - 0.01, Z - 0.002);
      const I = q - stile;
      // two folded cloths below
      k.either(() => {
        for (const e of [-1, 1]) {
          const [a, b, lo, hi] = [e < 0 ? -I : 0.03, e < 0 ? -0.03 : I, rails[1], rails[2]], W = b - a;
          k.net(PANEL, 72, 24, (i, j) => {
            const u = i / 72, v = j / 24, f = u * 5 * Math.PI, end = 0.045 * (1 - Math.abs(Math.cos(f)));
            // the folds run up and down, their ends cut in scallops
            const inside = Math.min(1, Math.max(0, (Math.min(v, 1 - v) * (hi - lo) - 0.03 - end) / 0.012)), side = Math.min(1, Math.min(u, 1 - u) * 14);
            return [a + u * W, lo + v * (hi - lo), z0 + 0.004 + (0.008 + 0.02 * Math.abs(Math.cos(f)) ** 0.7) * inside * side];
          });
          k.box(FRAME, -0.03, 0.03, lo - 0.004, hi + 0.004, z0 - 0.01, Z - 0.004);
        }
      }, () => undefined);
      // tracery above
      const lo = rails[3], hi = rails[4], m = 3, c = (2 * I) / m, lights = new Tracery(0.024);
      for (let i = 0; i < m; i++) { const o = -I + (i + 0.5) * c; lights.light(o, c / 2, hi - lo - c * 1.02).foiled(o, hi - lo - c * 0.0 - 0.055, 0.04, 4); if (i) lights.line([[-I + i * c, 0], [-I + i * c, hi - lo]], 1); }
      k.bars(FRAME, lights.bars, 0, lo, z0, 1.1);
      const band = new Tracery(0.02);
      for (let i = 0; i < 4; i++) band.foiled(-I + ((i + 0.5) * 2 * I) / 4, (rails[5] + rails[6]) / 2, Math.min(I / 4, (rails[6] - rails[5]) / 2) * 0.94, i % 2 ? 3 : 4);
      k.bars(FRAME, band.bars, 0, 0, z0, 1.1);
      k.fine(() => {
        // hinges on the rails, nails round the edge
        for (const r of [(rails[2] + rails[3]) / 2, (rails[4] + rails[5]) / 2, 0.11]) strap(k, IRONS, s * q, -s * q * 0.62, r, Z, r < 0.2 ? 0.024 : 0.03);
        for (let i = 0; i * 0.115 < h - 0.2; i++) for (const e of [-1, 1]) k.at(e * (q - stile / 2), 0.1 + i * 0.115, Z, 0, () => k.ball(IRONS, [0, 0, 0], [0.012, 0.012, 0.009], 7));
      });
      // ring on a pierced plate, keyhole
      k.at(-s * (q - 0.17), 1.08, Z, 0, () => {
        const plate = Array.from({ length: 48 }, (_, i): V2 => { const a = (i / 48) * TAU, r = 0.062 + 0.012 * Math.cos(a * 8); return [Math.cos(a) * r, Math.sin(a) * r]; });
        k.slab(IRONS, plate, -0.004, 0.006);
        k.fine(() => { k.ring(1, 0, () => undefined); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; k.ball('red:#5c1712', [Math.cos(a) * 0.042, Math.sin(a) * 0.042, 0.0045], [0.008, 0.008, 0.003], 6); } });
        k.ball(BRASS, [0, 0, 0.012], [0.02, 0.02, 0.018], 12);
        k.tube(BRASS, Array.from({ length: 25 }, (_, i): V3 => { const a = (i / 24) * TAU; return [Math.sin(a) * 0.052, -0.05 + Math.cos(a) * 0.052, 0.024 + 0.006 * Math.cos(a)]; }), 0.0068, 9);
        k.slab(IRONS, [[-0.018, -0.24], [0.018, -0.24], [0.024, -0.2], [0.018, -0.15], [-0.018, -0.15], [-0.024, -0.2]], -0.004, 0.005);
        k.box('#0c0a08', -0.004, 0.004, -0.21, -0.18, 0.004, 0.0056);
      });
    });
    // post that covers the joint: a slim column with a leaf on top
    k.lathe(FRAME, [[0.034, 0.02], [0.034, 0.12], [0.024, 0.15], [0.02, 0.2], [0.02, h - 0.28], [0.027, h - 0.26], [0.022, h - 0.24], [0.036, h - 0.16], [0.036, h - 0.13], [0.001, h - 0.12]], 0, Z + 0.004, 14);
    k.box(FRAME, -0.022, 0.022, 0.01, h - 0.01, z0 - 0.02, Z + 0.006);
    k.fine(() => k.bud(FRAME, 0, h - 0.12, Z + 0.01, 0.075));

      if (blind) {
        k.sheet(STONE, outline(arch), [], 0.012);
        k.bars(STONE, new Tracery(0.07).arch(0, H - 0.035, 0, 1).light(-H / 2, H / 2, 0.02).light(H / 2, H / 2, 0.02).foiled(0, H * 1.09, H * 0.46, 4, Math.PI / 4, 0.8).bars, 0, spring, 0.012, 1.3);
      }
    });
    if (!blind) k.pane({ ...arch, tint: 'stained:#ffffff', show: 'ground' }, far - 0.02);
  }));
}

/** slender columns in the splay of a doorway w wide and the rolls of the arch that go on from them; its point at `top` */
export function jambs(k: InKit, x: number, y: number, w: number, top: number, splay: number, deep: number, t: Tint = STONE) {
  const h = top - y;
  k.one('jambs', () => k.at(x, y, 0, 0, () => k.again(`jambs ${w.toFixed(3)} ${h.toFixed(3)} ${splay} ${deep} ${t}`, () => {
    for (const [a, b, r] of [[0.8, 0.12, 0.05], [0.34, 0.5, 0.045]]) {
      const o = outline({ x: 0, y: 0, w, h, top: 'gothic' }, a * splay), z = -deep * b, spring = h - (w / 2) * Math.sqrt(3);
      const arch = o.filter(([, v]) => v >= spring - 0.01).map(([p, v]): V3 => [p, v, z]);
      k.tube(t, arch, r, 12);
      for (const s of [-1, 1]) k.lathe(t, [[r * 1.9, -0.02], [r * 1.9, 0.2], [r * 1.35, 0.26], [r * 1.5, 0.3], [r, 0.35], [r, spring - 0.26], [r * 1.25, spring - 0.25], [r * 1.05, spring - 0.23], [r * 1.35, spring - 0.12], [r * 1.9, spring - 0.05], [r * 1.9, spring], [r * 0.9, spring + 0.02]], s * (w / 2 + a * splay), z, 14);
      k.fine(() => { for (const s of [-1, 1]) for (const e of [-0.9, 0, 0.9]) k.at(s * (w / 2 + a * splay) + Math.sin(e) * r, spring - 0.19, z + Math.cos(e) * r, e, () => leaf(k, t, 0, 0, 0, r * 1.3, 0.12, r * 0.8)); });
    }
  })));
}

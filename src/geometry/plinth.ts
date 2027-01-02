import type { StatueLod } from './statueBytes';

type Point = [number, number, number];
type Face = (points: Point[], light: number) => void;
type Indices = Uint16Array | Uint32Array;
const between = (a: Point, b: Point, t: number): Point =>
  [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1]), a[2] + t * (b[2] - a[2])];
const span = (a: Point, b: Point) => Math.hypot(b[0] - a[0], b[2] - a[2]);

/** A run of voussoirs, from the bottom and top edges of a riser to the
 * centre of its cap. The same cut follows a curved step or a battered base.
 * The end returns are recessed and dark, so even a grazing view sees stone
 * through a joint. The baked underside stays in place. */
export function stoneRun(a: Point, b: Point, A: Point, B: Point, centre: Point, face: Face, corners = true, capped = true) {
  const length = span(A, B), count = Math.max(1, Math.ceil(length / 1.6));
  let seed = Math.round(A[0] * 7187 + A[1] * 12049 + A[2] * 1597);
  const roll = () => ((seed = Math.imul(seed, 1664525) + 1013904223 | 0) >>> 0) / 4294967296;
  const high = A[1], low = a[1], depth = span(between(A, B, 0.5), centre);
  const unit = Math.min(1, length / 0.28, depth / 0.24, (high - low) / 0.08);
  const h = high - low, damp = Math.min(0.016, 0.20 * h);
  let start = 0;
  for (let j = 1; j <= count; j++) {
    const end = j === count ? 1 : (j + 0.24 * (roll() - 0.5)) / count;
    const width = (0.010 + 0.006 * roll()) * unit;
    const lift = 0.005 * roll() * unit, light = 0.87 + 0.24 * roll();
    const inset = (0.004 + 0.004 * roll()) * unit;
    const chip = start + (0.22 + 0.56 * roll()) * (end - start);
    const bite = Math.min(0.40 * (high - low) - width, (0.01 + 0.021 * roll()) * unit);
    const back = (p: Point, d: number, y: number): Point => {
      const q = between(p, centre, d / depth);
      q[1] = y;
      return q;
    };
    const section = (t: number, r: number, extra = 0) => {
      const p = between(A, B, t), base = between(a, b, t);
      const y = high + lift, drop = r + extra;
      // On a continuous moulding the next profile shares this boundary.
      // Keep the two original outlines and recess the joints between them.
      if (!capped) return [
        base, back(between(base, p, damp / h), inset, low + damp),
        back(between(p, base, drop / h), inset, high - drop),
        back(p, inset + 0.32 * drop, high - 0.32 * drop), p,
      ];
      return [
        // Recess the bed joint even on a short single-piece plinth.
        back(base, inset + 0.009 * unit, low), back(between(base, p, damp / h), inset, low + damp),
        back(between(p, base, drop / (high - low)), inset, y - drop),
        back(p, inset + 0.32 * drop, y - 0.32 * drop), back(p, inset + drop, y),
      ];
    };
    // One local spall, confined to the arris. Don't make a sawtooth of
    // closely spaced facets on a drum.
    // Mortar on the taller stair risers is visible from across the path.
    // Narrow the bed on small mouldings and the facets of curved courses.
    const gap = (length > 1.6 && h >= 0.19 ? 0.009 : 0.005) * unit / length;
    const stop = corners ? 0.021 * unit / length : gap;
    const cuts = [section(start + (start === 0 ? stop : gap), width * 1.24)];
    if (length > 0.45 && roll() < 0.76) {
      cuts.push(section(chip - 0.064 / length, width), section(chip, width, bite), section(chip + 0.039 / length, width));
    }
    cuts.push(section(end - (end === 1 ? stop : gap), width * 0.84));
    const crown: Point = [centre[0], high, centre[2]];
    for (let i = 1; i < cuts.length; i++) {
      const p = cuts[i - 1], q = cuts[i];
      for (let k = 0; k < 4; k++) face([p[k], q[k], q[k + 1], p[k + 1]], light * [0.89, 0.96, 1.20, 1.28][k]);
      if (capped) face([p[4], q[4], crown], light);
    }
    // Chamfer both exposed vertical corners into the joint. The two
    // halves meet at its bottom and share a recessed line on the tread.
    for (const right of [false, true]) {
      const cut = cuts[right ? cuts.length - 1 : 0], t = right ? end : start;
      const p = between(A, B, t), base = between(a, b, t);
      // Independent of both neighbours' random offsets and span.
      const corner = corners && (t === 0 || t === 1);
      const joint = Math.min(1, h / 0.08, span(p, centre) / 0.15);
      const root = [low, low + damp, high - 0.027 * joint, high - 0.021 * joint, high - 0.018 * joint].map((y, k) => {
        if (!capped && (k === 0 || k === 4)) return k === 0 ? base : p;
        const q = between(base, p, (y - low) / h);
        const v = between(q, centre, joint * (corner ? (k === 4 ? 0.032 : 0.016) : (k === 4 ? 0.038 : 0.024)) / span(p, centre));
        v[1] = y;
        return v;
      });
      const close = (v: Point[]) => face(right ? v : v.reverse(), light * (corner ? 1.12 : 0.24));
      for (let k = 0; k < 4; k++) close([cut[k], root[k], root[k + 1], cut[k + 1]]);
      if (capped) close([cut[4], root[4], crown]);
    }
    start = end;
  }
  return count;
}

/** Match the two triangles of each side to a horizontal cap fan, by
 * quantised position. Index order and vertex splits vary after meshopt.
 * Only replace entire closed rings. Reliefs and open sheets stay intact. */
export function courses(pos: Int16Array, nor: Int8Array, rgb: Uint8Array, ix: Indices, l: StatueLod) {
  const key = (i: number) => pos[i] * 4294967296 + pos[i + 1] * 65536 + pos[i + 2];
  const point = (i: number): Point => [0, 1, 2].map(k => pos[i + k] * l.s + l.c[k]) as Point;
  type Tri = { i: number; a: number; b: number; c: number };
  const lower = new Map<string, Tri>(), upper: Tri[] = [], tops = new Map<string, Tri>();
  const edge = (a: number, b: number) => key(a) + ':' + key(b);
  for (let i = 0; i < ix.length; i += 3) {
    let a = ix[i] * 4, b = ix[i + 1] * 4, c = ix[i + 2] * 4;
    // bronzeDark is neutral on its vertical sides, green only on the cap.
    if (rgb[a] === 71 && rgb[a + 1] === 71 && rgb[a + 2] === 63) continue;
    if (pos[a + 1] * l.s + l.c[1] > 6 || rgb[a] < rgb[a + 1] || rgb[a + 2] > rgb[a] + 6) continue;
    if (pos[a + 1] !== pos[b + 1]) {
      if (pos[b + 1] === pos[c + 1]) [a, b, c] = [b, c, a];
      else if (pos[c + 1] === pos[a + 1]) [a, b, c] = [c, a, b];
      else continue;
    }
    const h = (pos[c + 1] - pos[a + 1]) * l.s;
    if ((pos[a] - pos[b]) ** 2 + (pos[a + 2] - pos[b + 2]) ** 2 < (0.055 / l.s) ** 2 && h) continue;
    if (!h && nor[a + 1] === 127) {
      for (let k = 0; k < 3; k++) {
        tops.set(edge(a, b), { i, a, b, c });
        [a, b, c] = [b, c, a];
      }
    } else if (h >= 0.035) lower.set(edge(a, c), { i, a, b, c });
    else if (h <= -0.035) upper.push({ i, a, b, c });
  }
  type Side = { bottom: Tri; top: Tri; cap: Tri };
  const fans = new Map<number, Side[]>();
  const open = new Map<string, Omit<Side, 'cap'>>();
  for (const top of upper) {
    const bottom = lower.get(edge(top.c, top.a)), cap = tops.get(edge(top.b, top.a));
    if (!bottom) continue;
    if (!cap) {
      open.set(key(top.b) + '/' + pos[bottom.a + 1], { bottom, top });
      continue;
    }
    const id = key(cap.c), fan = fans.get(id) ?? [];
    fan.push({ bottom, top, cap });
    fans.set(id, fan);
  }
  const rings = [...fans.values()].filter(fan => {
    if (fan.length < 3) return false;
    const ends = new Set(fan.map(s => key(s.top.a)));
    if (ends.size !== fan.length || !fan.every(s => ends.has(key(s.top.b)))) return false;
    const centre = point(fan[0].cap.c);
    let radius = 0;
    for (const { top } of fan) {
      const a = point(top.a), b = point(top.b);
      radius = Math.max(radius, span(a, centre));
      if (span(a, b) < 0.055 || span(between(a, b, 0.5), centre) < 0.06) return false;
    }
    return radius >= 0.28;
  }).map(fan => ({
    centre: point(fan[0].cap.c), capped: true,
    sides: fan.map(({ bottom, top, cap }) => ({
      remove: [bottom.i, top.i, cap.i], color: top.a,
      a: point(bottom.a), b: point(bottom.b), A: point(top.b), B: point(top.a),
    })),
  }));
  // Rectangular runs between successive mouldings have no horizontal cap.
  // Follow the horizontal edges round the loop in either local orientation.
  for (const [id, first] of open) {
    const loop = [first];
    let cursor = first;
    for (let i = 0; i < 4; i++) {
      const next = key(cursor.top.a) + '/' + pos[first.bottom.a + 1];
      if (next <= id || !open.has(next)) break;
      cursor = open.get(next)!;
      loop.push(cursor);
    }
    if (loop.length !== 4 || key(cursor.top.a) !== key(first.top.b)) continue;
    const A = point(first.top.b), B = point(first.top.a), C = point(loop[1].top.a);
    if (span(A, C) < 0.56 || Math.min(span(A, B), span(B, C)) < 0.13) continue;
    if (Math.abs((B[0] - A[0]) * (C[0] - B[0]) + (B[2] - A[2]) * (C[2] - B[2])) > 0.01 * span(A, B) * span(B, C)) continue;
    rings.push({ centre: between(A, C, 0.5), capped: false,
      sides: loop.map(({ bottom, top }) => ({
        remove: [bottom.i, top.i], color: top.a,
        a: point(bottom.a), b: point(bottom.b), A: point(top.b), B: point(top.a),
      })),
    });
  }
  return rings;
}

export function dressPlinths(pos: Int16Array, nor: Int8Array, rgb: Uint8Array, lin: Uint16Array, ix: Indices, l: StatueLod) {
  const rings = courses(pos, nor, rgb, ix, l);
  if (!rings.length) return { pos, nor, lin, ix };
  const p: number[] = [], n: number[] = [], c: number[] = [], indices: number[] = [];
  const remove = new Set<number>();
  for (const { centre, sides, capped } of rings) for (const { a, b, A, B, color, remove: faces } of sides) {
    faces.forEach(i => remove.add(i));
    const red = rgb[color] > rgb[color + 1] * 1.25;
    const tag = red ? 0.14 : rgb[color + 3] === 128 || rgb[color] < 148 ? 0.15 : 0.18;
    stoneRun(a, b, A, B, centre, (poly, light) => {
      const [o, u, v] = poly;
      const x = u[0] - o[0], y = u[1] - o[1], z = u[2] - o[2];
      const X = v[0] - o[0], Y = v[1] - o[1], Z = v[2] - o[2];
      const nx = y * Z - z * Y, ny = z * X - x * Z, nz = x * Y - y * X;
      const scale = 127 / Math.hypot(nx, ny, nz);
      if (!Number.isFinite(scale)) return;
      const start = l.n + p.length / 4;
      for (const q of poly) {
        // A short, graded rain splash where the tread meets the next riser.
        const stain = q[1] === a[1] ? 0.36 : 1;
        for (let k = 0; k < 3; k++) {
          p.push(Math.max(-32767, Math.min(32767, Math.round((q[k] - l.c[k]) / l.s))));
          c.push(Math.min(65535, light * stain * lin[color + k]));
        }
        p.push(0);
        n.push(Math.round(nx * scale), Math.round(ny * scale), Math.round(nz * scale), 0);
        c.push(tag * 65535);
      }
      indices.push(start, start + 1, start + 2);
      if (poly.length === 4) indices.push(start, start + 2, start + 3);
    }, sides.length === 4, capped);
  }
  const size = pos.length + p.length;
  const points = new Int16Array(size), normals = new Int8Array(size), colors = new Uint16Array(size);
  points.set(pos); points.set(p, pos.length);
  normals.set(nor); normals.set(n, nor.length);
  colors.set(lin); colors.set(c, lin.length);
  const index = new (size > 65536 * 4 ? Uint32Array : Uint16Array)(ix.length - remove.size * 3 + indices.length);
  let j = 0;
  for (let i = 0; i < ix.length; i += 3) if (!remove.has(i)) {
    index[j++] = ix[i]; index[j++] = ix[i + 1]; index[j++] = ix[i + 2];
  }
  index.set(indices, j);
  return { pos: points, nor: normals, lin: colors, ix: index };
}

/**
 * Grows a tree: limbs by the habit of its species, everything finer by the shortest ways into the lobes of its
 * crown (Cuntz et al. 2010), thickness by the pipe model, then shoots with leaves, of which those that get no light die.
 * Metres; y up; the foot of the trunk at the origin.
 */
export type V3 = [number, number, number];

export interface Habit {
  /** height, radius of the crown, height of the lowest limbs, radius of the trunk at breast height */
  h: number;
  r: number;
  clear: number;
  girth: number;
  /** half-width of the crown, 0..1, at a height in it of 0..1 */
  shape: (t: number) => number;
  /** how far up into the crown the trunk can be followed, 0..1 */
  leader: number;
  limbs: number;
  /** degrees from the vertical at which the lowest and the highest limbs leave the trunk */
  angle: [number, number];
  /** limbs turn up (over 0) or arch over (under 0) */
  bend: number;
  wander: number;
  /** share of the way to the edge of the crown that a limb goes before it dissolves */
  reach: number;
  /** lobes of the crown and their size against its radius */
  lobes: number;
  lobe: number;
  /** metres between neighbouring branches */
  gap: number;
  /** young wood grows towards the light (over 0) or hangs */
  rise: number;
  /** length of a shoot with its leaves, how many there are for every square metre under the crown */
  shoot: number;
  dense: number;
  /** 1: sprays lie flat, 0: leaves all round */
  flat: number;
  /** how far shoots hang */
  hang: number;
  /** square metres of leaf on a shoot */
  leafage: number;
  /** how far the outline strays from the shape, 0..1 */
  uneven?: number;
  /** lobes this much flatter than usual */
  squash?: number;
  /** cut to a block */
  box?: boolean;
  /** none grow towards the wall: 0..1 */
  lopsided?: number;
}

export interface Branch {
  /** x, y, z, radius for each point */
  pts: number[];
  /** how much of the sky each point sees */
  sky: number[];
  /** 0 for the trunk */
  order: number;
}
export interface Shoot {
  at: V3;
  /** from its foot to its tip */
  along: V3;
  /** the side of the leaves that looks to the light */
  face: V3;
  size: number;
  /** optical depth of the crown towards a direction d: tau[0] + tau[1..3] · d */
  tau: [number, number, number, number];
  sky: number;
}
export interface Grown {
  branches: Branch[];
  shoots: Shoot[];
}

export const randomFrom = (seed: number) => {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a: V3) => Math.hypot(...a);
const unit = (a: V3): V3 => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** directions spread evenly over the sphere */
const AROUND: V3[] = Array.from({ length: 48 }, (_, i) => {
  const y = 1 - (2 * i + 1) / 48, a = i * 2.399963, q = Math.sqrt(1 - y * y);
  return [Math.cos(a) * q, y, Math.sin(a) * q];
});

/** leaves out points that lie on the way between their neighbours */
function straighten(b: Branch): void {
  const at = (i: number): V3 => [b.pts[i * 4], b.pts[i * 4 + 1], b.pts[i * 4 + 2]], keep = new Set([0, 1, b.sky.length - 1]);
  const look = (from: number, to: number) => {
    const a = at(from), d = sub(at(to), a), l = len(d) || 1;
    let worst = 0, k = -1;
    for (let i = from + 1; i < to; i++) {
      const q = sub(at(i), a), off = len(cross(q, d)) / l, least = 0.012 + b.pts[i * 4 + 3] * 0.35, thin = Math.abs(b.pts[i * 4 + 3] - (b.pts[from * 4 + 3] + ((b.pts[to * 4 + 3] - b.pts[from * 4 + 3]) * (i - from)) / (to - from))) * 0.7;
      const w = Math.max(off, thin) / least;
      if (w > worst) [worst, k] = [w, i];
    }
    if (worst > 1) {
      keep.add(k);
      look(from, k);
      look(k, to);
    }
  };
  look(Math.min(1, b.sky.length - 1), b.sky.length - 1);
  const list = [...keep].filter((i) => i >= 0).sort((x, y) => x - y);
  b.pts = list.flatMap((i) => b.pts.slice(i * 4, i * 4 + 4));
  b.sky = list.map((i) => b.sky[i]);
}

interface Node { p: V3; up: number; d: V3; kids: number[]; r: number; stem: boolean; len: number }

export function grow(h: Habit, seed: number): Grown {
  const R = randomFrom(seed), spread = () => R() * 2 - 1;
  const ball = (): V3 => { for (;;) { const v: V3 = [spread(), spread(), spread()]; if (dot(v, v) < 1) return v; } };
  const deep = h.h - h.clear * 0.86, floor = h.clear * 0.86;
  const lean: V3 = [spread() * 0.035, 0, spread() * 0.035];
  const side: V3 = [1, 0, 0], away = h.lopsided ?? 0;
  // no crown is round: it bulges to the light, and here and there a limb was lost or sawn off
  const odd = h.box ? 0 : h.uneven ?? 0.2, waves = [1, 2, 3, 5].map((n) => [n, R() * 6.283, (0.6 + R() * 0.8) / Math.sqrt(n), (R() - 0.5) * 5] as const);
  const hurt = [R() * 6.283, 0.25 + R() * 0.55, 0.5 + R()] as const;
  const stray = (t: number, a: number) => {
    let s = 0;
    for (const [n, at, big, turn] of waves) s += big * Math.sin(n * a + at + turn * t);
    const d = Math.hypot(((a - hurt[0] + 9.425) % 6.283) - 3.1416, (t - hurt[1]) * 5);
    return Math.max(0.45, 1 + odd * 0.62 * s - odd * 1.5 * hurt[2] * Math.exp(-d * d * 1.6)) * (1 - odd * 0.12);
  };
  /** half-width of the crown at a height, towards an angle */
  const wide = (y: number, a_: number) => {
    const a = ((a_ % 6.283) + 6.283) % 6.283;
    const t = (y - floor) / deep;
    if (h.box) return t <= 0 || t >= 1 ? 0 : h.r * 0.9;
    return t <= 0 || t >= 1 ? 0 : h.r * h.shape(t) * stray(t, a) * (1 - away * 0.75 * Math.max(0, Math.cos(a)));
  };

  // ---- what the crown reaches for: lobes near its edge, a little between them
  const lobes: Array<{ c: V3; r: V3 }> = [];
  const phase = R() * 6.283;
  for (let i = 0; i < h.lobes; i++) {
    const t = clamp((i + 0.5 + spread() * 0.35) / h.lobes, 0.04, 0.97), a = phase + i * 2.399963 + spread() * 0.5;
    const y = floor + deep * (0.06 + 0.88 * t), w = wide(y, a), s = h.lobe * h.r * (0.72 + R() * 0.56) * (0.72 + 0.28 * h.shape(clamp(t, 0.05, 0.95)));
    const out = Math.max(0, w * (0.97 + spread() * 0.13) - s * 0.85);
    lobes.push({ c: [Math.cos(a) * out, clamp(y, floor + s * 0.4, h.h - s * 0.62), Math.sin(a) * out], r: [s, s * (0.62 + R() * 0.2) * (h.squash ?? 1), s] });
  }
  const key = (x: number, y: number, z: number) => (x + 512) * 1048576 + (y + 512) * 1024 + (z + 512);
  const goals: V3[] = [];
  const gap = h.gap;
  for (const { c, r } of lobes) {
    const n = Math.round(((4.19 * r[0] * r[1] * r[2]) / gap ** 3) * 1.5);
    for (let k = 0; k < n; k++) {
      const b = ball(), l = len(b);
      // most at the skin, more on top than below
      if (R() > 0.25 + 0.75 * l * l || R() > 0.72 + 0.4 * b[1]) continue;
      goals.push([c[0] + b[0] * r[0], c[1] + b[1] * r[1], c[2] + b[2] * r[2]]);
    }
  }
  if (h.box) {
    const n = Math.round(((4 * h.r * h.r * deep) / gap ** 3) * 2.2);
    for (let k = 0; k < n; k++) {
      const x = spread() * 0.93, y = R(), z = spread() * 0.93, skin = Math.max(Math.abs(x), Math.abs(z), y);
      if (R() < 0.15 + skin ** 4) goals.push([x * h.r, floor + deep * (0.03 + y * 0.93), z * h.r]);
    }
  }
  const fill = h.box ? 0 : Math.round(((h.r * h.r * deep) / gap ** 3) * 0.13);
  for (let k = 0; k < fill; k++) {
    const y = floor + deep * R(), a = R() * 6.283, q = Math.sqrt(R()) * wide(y, a) * 0.9;
    goals.push([Math.cos(a) * q, y, Math.sin(a) * q]);
  }

  // ---- trunk and limbs
  const step = gap * 0.55;
  const nodes: Node[] = [];
  const put = (p: V3, up: number, stem = false): number => {
    const i = nodes.push({ p, up, d: up < 0 ? [0, 1, 0] : unit(sub(p, nodes[up].p)), kids: [], r: 0, stem, len: up < 0 ? 0 : nodes[up].len + len(sub(p, nodes[up].p)) }) - 1;
    if (up >= 0) nodes[up].kids.push(i);
    return i;
  };
  const trunkTop = floor + deep * h.leader;
  let last = put([0, 0, 0], -1, true), way: V3 = unit(add([0, 1, 0], lean));
  const stem = [last];
  while (nodes[last].p[1] < trunkTop) {
    const y = nodes[last].p[1], loose = y < h.clear ? 0.25 : 1;
    way = unit([way[0] * 0.93 + spread() * 0.09 * h.wander * loose, 1, way[2] * 0.93 + spread() * 0.09 * h.wander * loose]);
    last = put(add(nodes[last].p, way, step), last, true);
    stem.push(last);
  }
  const from = stem.filter((i) => nodes[i].p[1] >= h.clear * 0.94);
  const turn = R() * 6.283;
  for (let k = 0; k < h.limbs; k++) {
    const t = Math.pow((k + 0.3 + R() * 0.4) / h.limbs, 1.15);
    const root = from[Math.min(from.length - 1, Math.floor(t * from.length))];
    let a = turn + k * 2.399963 + spread() * 0.45;
    if (away && Math.cos(a) > 0.2 && R() < away) a += Math.PI;
    const steep = ((mix(h.angle[0], h.angle[1], t) + spread() * 9) * Math.PI) / 180;
    let d: V3 = [Math.cos(a) * Math.sin(steep), Math.cos(steep), Math.sin(a) * Math.sin(steep)];
    let at = root;
    const p0 = nodes[root].p;
    // to the edge of the crown along this way
    let far = 0;
    for (let s = 0; s < h.r * 2.2; s += 0.2) {
      const q = add(p0, d, s);
      if (q[1] < h.h && Math.hypot(q[0], q[2]) < Math.max(0.15, wide(q[1], a))) far = s;
      else if (s > h.r * 0.5) break;
    }
    const goal = far * h.reach * (0.75 + R() * 0.4);
    let bow: V3 = [spread(), spread() * 0.4, spread()];
    for (let s = 0; s < goal; s += step) {
      const u = s / Math.max(goal, 1e-3);
      if (R() < 0.12) bow = [spread(), spread() * 0.5, spread()];
      d = unit([d[0] + bow[0] * 0.075 * h.wander, d[1] + h.bend * 0.06 * (h.bend > 0 ? u : 0.4 + u) + bow[1] * 0.06 * h.wander, d[2] + bow[2] * 0.075 * h.wander]);
      at = put(add(nodes[at].p, d, step), at, true);
    }
  }

  // ---- every goal joins the tree where the way to it, and on to the ground, is short (Cuntz et al. 2010)
  const room = new Map<number, V3[]>(), apart = gap * 0.62;
  const cube = (p: V3) => p.map((v) => Math.floor(v / gap)) as V3;
  const free = goals.filter((g) => {
    const [x, y, z] = cube(g);
    for (let a = x - 1; a <= x + 1; a++) for (let b = y - 1; b <= y + 1; b++) for (let c = z - 1; c <= z + 1; c++)
      for (const o of room.get(key(a, b, c)) ?? []) if (len(sub(o, g)) < apart) return false;
    const k = key(x, y, z);
    room.set(k, [...(room.get(k) ?? []), g]);
    return true;
  });
  const LONG = 0.42, TURN = 0.75;
  const best = new Float32Array(free.length).fill(1e9), via = new Int32Array(free.length).fill(-1), done = new Uint8Array(free.length);
  const cost = (g: V3, n: Node) => {
    const x = g[0] - n.p[0], y = g[1] - n.p[1], z = g[2] - n.p[2], d = Math.sqrt(x * x + y * y + z * z);
    // wood does not turn back, and leaves the trunk at an angle
    const c = d > 1e-6 ? (x * n.d[0] + y * n.d[1] + z * n.d[2]) / d : 1;
    return d * (1 + TURN * (1 - c) + (n.r > 0 ? 0.5 : 0)) + LONG * n.len;
  };
  const offer = (i: number) => {
    const n = nodes[i];
    if (n.p[1] < h.clear * 0.85) return;
    for (let g = 0; g < free.length; g++) {
      if (done[g]) continue;
      const c = cost(free[g], n);
      if (c < best[g]) {
        best[g] = c;
        via[g] = i;
      }
    }
  };
  nodes.forEach((_, i) => offer(i));
  for (;;) {
    let g = -1, least = 1e9;
    for (let k = 0; k < free.length; k++) if (!done[k] && best[k] < least) [g, least] = [k, best[k]];
    if (g < 0) break;
    if (nodes[via[g]].kids.length > 2) {
      // no room there any more
      best[g] = 1e9;
      nodes.forEach((n, i) => {
        if (n.kids.length > 2 || n.p[1] < h.clear * 0.85) return;
        const c = cost(free[g], n);
        if (c < best[g]) [best[g], via[g]] = [c, i];
      });
      continue;
    }
    done[g] = 1;
    let at = via[g];
    const from_ = nodes[at].p, d = sub(free[g], from_), parts = Math.max(1, Math.round(len(d) / (gap * 1.1)));
    // it sets out where its bough was going and rises on the way
    const push = nodes[at].kids.length ? 0.1 : 0.3;
    for (let k = 1; k <= parts; k++) {
      const u = k / parts, belly = u * (1 - u) * len(d), o = nodes[via[g]].d;
      at = put([from_[0] + d[0] * u + o[0] * belly * push + spread() * belly * 0.12, from_[1] + d[1] * u + (o[1] * push - h.rise * 0.35) * belly, from_[2] + d[2] * u + o[2] * belly * push + spread() * belly * 0.12], at);
      offer(at);
    }
  }

  // ---- branches lose their kinks, and the outer ones sag
  for (let k = 0; k < 3; k++)
    for (const n of nodes) {
      if (n.up < 0 || !n.kids.length || n.p[1] < h.clear * 0.8) continue;
      const a = nodes[n.up].p, b = nodes[n.kids[0]].p;
      n.p = [0, 1, 2].map((i) => n.p[i] * 0.55 + (a[i] + b[i]) * 0.225) as V3;
    }

  const order: number[] = nodes.map((_, i) => i);
  /** what hangs on a node that lives */
  let alive = new Uint8Array(nodes.length).fill(1);
  const thick = () => {
    const tips = order.filter((i) => alive[i] && !nodes[i].kids.some((k) => alive[k])).length;
    // the pipe model: the exponent that makes this trunk of these tips
    const tip = 0.0032, power = clamp(Math.log(Math.max(2, tips)) / Math.log(h.girth / tip), 1.55, 3.2);
    const sum = new Float64Array(nodes.length);
    for (let i = nodes.length - 1; i >= 0; i--) {
      if (!alive[i]) continue;
      const own = Math.max(sum[i], tip ** power) + (tip * 0.35) ** power;
      nodes[i].r = own ** (1 / power);
      if (nodes[i].up >= 0) sum[nodes[i].up] += own;
    }
  };
  thick();

  // ---- shoots on the young wood
  const shoots: Array<Shoot & { on: number }> = [];
  const YOUNG = 0.016;
  const spots: Array<[number, number]> = [];
  order.forEach((i) => {
    const n = nodes[i];
    if (n.up < 0 || n.p[1] < h.clear * 0.75) return;
    const end = !n.kids.length;
    if (n.r > YOUNG && !(n.r < 0.05 && R() < 0.1)) return;
    spots.push([i, end ? 3 : 1]);
  });
  const want = h.dense * Math.PI * h.r * h.r * 1.35, have = spots.reduce((s, [, k]) => s + k, 0), each = want / have;
  for (const [i, k] of spots) {
    const n = nodes[i], many = Math.floor(k * each + R());
    const flatSide = unit(cross(n.d, [0, 1, 0.001]));
    for (let j = 0; j < many; j++) {
      const hand = (i + j) % 2 ? 1 : -1, end = !n.kids.length && j === 0;
      const roll = spread() * (1 - h.flat) * 2.6 + spread() * 0.35;
      const lateral = unit(add([flatSide[0] * Math.cos(roll), Math.sin(roll), flatSide[2] * Math.cos(roll)], n.d, 0));
      const outward = unit([n.p[0], (n.p[1] - floor - deep * 0.4) * 0.8, n.p[2]]);
      let along = end ? unit(add(n.d, ball(), 0.35)) : unit(add(add(add(n.d, lateral, hand * (0.75 + R() * 0.5)), ball(), 0.35), outward, 0.35));
      along = unit([along[0], along[1] - h.hang * (0.45 + R() * 0.7) + (1 - h.hang) * h.rise * 0.2, along[2]]);
      const tilt = ball();
      let face = unit([outward[0] * 0.8 + tilt[0] * 0.95, 0.25 + 0.75 * h.flat + tilt[1] * 0.7, outward[2] * 0.8 + tilt[2] * 0.95]);
      face = unit(add(face, along, -dot(face, along)));
      const back = nodes[n.up].p, u = R();
      shoots.push({ at: [mix(back[0], n.p[0], u), mix(back[1], n.p[1], u), mix(back[2], n.p[2], u)], along, face, size: h.shoot * (0.78 + R() * 0.44), tau: [0, 0, 0, 0], sky: 1, on: i });
    }
  }

  // shears take what stands out
  if (h.box)
    for (const s of shoots) {
      const tip = add(s.at, s.along, s.size), cut = [Math.max(-h.r, Math.min(h.r, tip[0])), Math.min(h.h, Math.max(floor, tip[1])), Math.max(-h.r, Math.min(h.r, tip[2]))] as V3, d = sub(cut, s.at);
      s.along = unit(add(d, s.along, 0.02));
      s.size = Math.max(0.16, Math.min(s.size, len(d) * 1.15));
      s.face = unit(add(s.face, s.along, -dot(s.face, s.along)));
    }

  // ---- light: leaf area in cubes, looked through in all directions; shoots in the dark die
  const C = 0.36;
  let living = shoots;
  const boxOf = (p: V3): V3 => [Math.floor(p[0] / C), Math.floor(p[1] / C), Math.floor(p[2] / C)];
  const light = () => {
    const full = new Map<number, number>();
    for (const s of living)
      for (const u of [0.25, 0.75]) {
        const b = boxOf(add(s.at, s.along, s.size * u)), k = key(...b);
        full.set(k, (full.get(k) ?? 0) + (0.5 * h.leafage * (s.size / h.shoot) ** 2) / C ** 3);
      }
    const through = (p: V3, d: V3) => {
      let tau = 0;
      for (let s = C * 0.9; s < h.r * 2.6 && tau < 6; s += C) tau += (full.get(key(...boxOf(add(p, d, s)))) ?? 0) * 0.5 * C;
      return tau;
    };
    const skyOf = (p: V3) => {
      let seen = 0, all = 0;
      const taus = AROUND.map((d) => {
        const tau = through(p, d), w = Math.max(0, d[1] + 0.12);
        seen += w * Math.exp(-tau);
        all += w;
        return tau;
      });
      return { taus, sky: seen / all };
    };
    for (const s of living) {
      const { taus, sky } = skyOf(add(s.at, s.along, s.size * 0.5));
      s.sky = sky;
      const t: [number, number, number, number] = [0, 0, 0, 0];
      let w = 0;
      // where light comes through counts most
      taus.forEach((tau, i) => {
        const v = Math.min(tau, 4), d = AROUND[i];
        t[0] += v; t[1] += 3 * v * d[0]; t[2] += 3 * v * d[1]; t[3] += 3 * v * d[2];
        w++;
      });
      s.tau = t.map((v) => v / w) as typeof t;
    }
    return skyOf;
  };
  light();
  for (const least of [0.05, 0.075]) {
    living = living.filter((s) => s.sky > least * (0.7 + 0.6 * R()));
    light();
  }

  // wood that bears nothing falls off, but for a few dead twigs
  const bears = new Uint8Array(nodes.length);
  for (const s of living) bears[s.on] = 1;
  for (let i = nodes.length - 1; i >= 0; i--) if (bears[i] && nodes[i].up >= 0) bears[nodes[i].up] = 1;
  for (let i = 1; i < nodes.length; i++) if (!bears[i] && bears[nodes[i].up] && R() < 0.12) bears[i] = 1;
  alive = bears;
  thick();
  const skyOf = light();

  // ---- lines from the foot to the tips: the thickest child goes on
  const branches: Branch[] = [];
  const queue: Array<{ from: number; at: number; order: number }> = [{ from: -1, at: 0, order: 0 }];
  while (queue.length) {
    const q = queue.shift()!;
    const pts: number[] = [], sky: number[] = [];
    let i = q.at;
    if (q.from >= 0) {
      const n = nodes[q.from];
      pts.push(...n.p, Math.min(n.r * 0.8, nodes[i].r * 1.25));
      sky.push(skyOf(n.p).sky);
    }
    for (;;) {
      const n = nodes[i];
      pts.push(...n.p, n.r);
      sky.push(n.p[1] < h.clear * 0.5 ? 0.6 : skyOf(n.p).sky);
      const kids = n.kids.filter((k) => alive[k]).sort((a, b) => nodes[b].r - nodes[a].r);
      if (!kids.length) break;
      // the trunk stays the trunk as long as it lasts
      const main = n.stem && q.order === 0 ? kids.find((k) => stem.includes(k)) ?? kids[0] : kids[0];
      for (const k of kids) if (k !== main) queue.push({ from: i, at: k, order: q.order + 1 });
      i = main;
    }
    branches.push({ pts, sky, order: q.order });
  }
  for (const b of branches) straighten(b);
  branches.sort((a, b) => b.pts[7] - a.pts[7]);
  // any beginning of the list of shoots stands for the whole crown
  for (let i = living.length - 1; i > 0; i--) {
    const j = Math.floor(R() * (i + 1));
    [living[i], living[j]] = [living[j], living[i]];
  }
  return { branches, shoots: living.map(({ on: _, ...s }) => s) };
}

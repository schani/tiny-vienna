import type { Pt2 } from '../../../types';
import type { V3 } from '../../heroes/iconicKit';
import info from '../schottentor.json';
import { CUT, Faces, walls, type Block } from './faces';
import { BED, BED_MID, BESIDE, bodies, CEILING, corner, DECK, DOWN, FRAMES, HALF, HALL_WALLS, IN_HALL, lanesOf, LINTEL, LONE, N, NORMAL, out, parapet, PASSAGE, pillars, PLATFORM, shut, beside, STEPS, STOPS, stopAt, STREET, SUBWAYS, TOP, TOTAL, TRACK, TRAMS, TREAD, TURF, turf, wide, yAt, type Stair } from './form';
import { HALL, NOTCH } from './plan';

/**
 * What one can stand on in the Schottentor interchange: hall, tram loop, stairs, meadow, from the same numbers as the model.
 * Heights are those of the model, whose level street lies at 0.2. The model is one rigid piece, so the app must add one and the same lift everywhere,
 * that of the landmark's group (its `base` as the app places it), never the height of the ground at the point; `from` is without that lift too.
 */
export type LevelKind = 'hall' | 'track' | 'lawn' | 'stairs' | 'escalator' | 'quay' | 'bastion' | 'ramp' | 'deck';
const KINDS: LevelKind[] = ['hall', 'track', 'lawn', 'stairs', 'escalator', 'quay', 'deck'];
const [HALL_FLOOR, TRACKS, LAWN, STAIRS, ESCALATOR, QUAY, RIM_TOP] = KINDS.map((_, i) => i);
/** how much higher than the feet a surface may lie that is still stepped on */
const STEP = 0.6;
/** feet lower than this belong to somebody below the street deck */
const BELOW = -1;
/** the platform proper ends behind its tactile strip */
const EDGE = 6, STRIP = 7.3;

const inStair = (s: Stair) => (x: number, z: number, y: number): V3 => { const [u, w] = corner(s, x, z); return [u, y, w]; };

function build(): Faces {
  const [xs, zs] = [0, 1].map((k) => info.cuts.flatMap((r) => r.map((q) => q[k])).concat([HALL, ...SUBWAYS.map((s) => s.ring)].flat().map((q) => q[k])));
  const f = new Faces(Math.min(...xs) - 4, Math.min(...zs) - 4, Math.max(...xs) + 4, Math.max(...zs) + 4);
  for (const r of info.cuts as Pt2[][]) f.later(r, () => f.flat(CUT, r, 0));
  /** strip along a stretch of the rim between two distances from it */
  const round = (from: number, to: number, kind: number, d0: number, y0: number, d1: number, y1: number) => {
    for (let i = from; i < to; i++) { const at = (j: number, d: number, y: number): V3 => { const [x, z] = out(j, d); return [x, y, z]; }; f.quad(kind, at(i, d0, y0), at(i + 1, d0, y0), at(i + 1, d1, y1), at(i, d1, y1)); }
  };
  f.later(HALL, () => f.flat(HALL_FLOOR, HALL, PLATFORM, Array.from({ length: N }, (_, i) => out(i, STRIP))));
  for (const { ring } of SUBWAYS) f.later(ring, () => f.flat(HALL_FLOOR, ring, PLATFORM));
  // sector by sector: tracks, platform and coping of the rim, then the meadow in three rings
  const SECTOR = 12;
  for (let a = 0; a < N; a += SECTOR) {
    const b = Math.min(N, a + SECTOR);
    const span = Array.from({ length: b - a + 1 }, (_, k) => a + k);
    f.later(span.flatMap((i) => [out(i, -0.4), out(i, STRIP)]), () => {
      round(a, b, TRACKS, 0.4, TRACK, EDGE, TRACK);
      round(a, b, QUAY, EDGE, PLATFORM, STRIP, PLATFORM);
      round(a, b, RIM_TOP, 0.1, 0.46, -0.24, 0.47);
      round(a, b, RIM_TOP, -0.24, 0.47, -0.32, 0.42);
    });
    for (let j = 0; j + 1 < TURF.length; j += 3) {
      const ts = TURF.slice(j, j + 4);
      f.later([a, (a + b) >> 1, b].flatMap((i) => [ts[0], ts[ts.length - 1]].map((t): Pt2 => { const [x, , z] = turf(i, t); return [x, z]; })), () => {
        const rows = span.map((i) => ts.map((t) => turf(i, t)));
        for (let i = 0; i + 1 < rows.length; i++) for (let k = 0; k + 1 < ts.length; k++) f.quad(LAWN, rows[i][k], rows[i + 1][k], rows[i + 1][k + 1], rows[i][k + 1]);
      });
    }
  }
  f.later(BED, () => BED.forEach((a, i) => { const b = BED[(i + 1) % BED.length]; f.tri(LAWN, [a[0], 0.3, a[1]], [b[0], 0.3, b[1]], [BED_MID[0], 0.36, BED_MID[1]]); }));
  for (const s of [...IN_HALL, ...LONE]) f.later(DOWN(s, 3), () => {
    const [at, w] = [inStair(s), wide(s)];
    const strip = (kind: number, x0: number, x1: number, z0: number, z1: number, y: number) => f.quad(kind, at(x0, z0, y), at(x1, z0, y), at(x1, z1, y), at(x0, z1, y));
    const { moving } = lanesOf(w);
    const parts: Array<[number, number, number]> = moving.length > 1
      ? [[ESCALATOR, 0, moving[0][1]], [STAIRS, moving[0][1], moving[1][0]], [ESCALATOR, moving[1][0], w]]
      : [[ESCALATOR, 0, moving[0][1]], [STAIRS, moving[0][1], w]];
    strip(STAIRS, 0, w, 0, TOP, STREET);
    for (const [kind, x0, x1] of parts) for (let i = 0; i < STEPS; i++) strip(kind, x0, x1, TOP + i * TREAD[0], TOP + (i + 1) * TREAD[0], STREET - (i + 1) * TREAD[1]);
    if (s.lone) strip(HALL_FLOOR, 0, w, TOTAL - 0.25, TOTAL + PASSAGE, PLATFORM);
  });
  return f;
}

let faces: Faces | undefined;
/**
 * Surface at (x, z): the highest that is at most a step above `from`, the feet of whoever walks; without `from` the topmost.
 * Undefined outside the openings of the street, except for somebody who is already below it: the hall reaches on under the deck.
 */
export function level(x: number, z: number, from?: number): { y: number; kind: LevelKind } | undefined {
  const f = (faces ??= build());
  if (!f.find(x, z, from === undefined ? Infinity : from + STEP) || (!f.inside && (from === undefined || from > BELOW))) return undefined;
  return { y: f.y, kind: KINDS[f.kind] };
}

function made(): Block[] {
  const b: Block[] = [];
  const loop = (r: Pt2[], y0: number, y1: number) => b.push(...walls(r, y0, y1, true));
  // hall walls with their shop fronts; rail round the pit, seen from the street; bushes of the bed
  for (const [p, q] of HALL_WALLS) b.push(...walls([p, q], PLATFORM, CEILING));
  for (const { ring, open } of SUBWAYS) ring.forEach((a, i) => { if (!open.includes(i)) b.push(...walls([a, ring[(i + 1) % ring.length]], PLATFORM, CEILING)); });
  const rail = Array.from({ length: N }, (_, i) => out(i, 0.05));
  loop(rail, 0.2, 1.18);
  b.push(...walls(NOTCH, 0.2, 1));
  // parapet towards the meadow, higher panels where the hall is shut off; columns stand out before it
  for (let i = 0; i < N; i++) b.push(...walls([out(i, 0.44), out(i + 1, 0.44)], TRACK, shut(i) ? DECK : Math.max(parapet(i), parapet(i + 1))));
  /** box round (x, z), `u` its long direction */
  const box = ([x, z]: Pt2, [ux, uz]: Pt2, l: number, w: number, y0: number, y1: number) => loop([[-l, -w], [l, -w], [l, w], [-l, w]].map(([c, d]): Pt2 => [x + ux * c - uz * d, z + uz * c + ux * d]), y0, y1);
  for (let k = 0; k < FRAMES; k++) {
    const i = (k * N) / FRAMES;
    if (!shut(Math.round(i))) box(out(i, 0.42), NORMAL[Math.floor(i)], 0.36, 0.21, TRACK, DECK);
  }
  for (const [x, z] of pillars()) loop(Array.from({ length: 8 }, (_, i): Pt2 => [x + 0.38 * Math.cos((i * Math.PI) / 4), z + 0.38 * Math.sin((i * Math.PI) / 4)]), PLATFORM, CEILING);
  for (let k = 0; k < STOPS; k++) {
    const [thing, i] = [beside(k), stopAt(k) + 3];
    if (thing) box(out(i, BESIDE), NORMAL[Math.floor(i)], thing === 'bin' ? 0.24 : 0.22, thing === 'bin' ? 0.24 : 0.95, PLATFORM, PLATFORM + (thing === 'bin' ? 0.95 : 0.46));
  }
  for (const [head] of TRAMS) for (const [c, d] of bodies(head)) {
    const l = Math.hypot(d[0] - c[0], d[1] - c[1]);
    box([(c[0] + d[0]) / 2, (c[1] + d[1]) / 2], [(d[0] - c[0]) / l, (d[1] - c[1]) / l], l / 2, HALF, TRACK, TRACK + 3.2);
  }
  for (const s of [...IN_HALL, ...LONE]) {
    const w = wide(s);
    const run = (x: number, z0: number, z1: number, y0: number, y1: number) => b.push(...walls([corner(s, x, z0), corner(s, x, z1)], y0, y1));
    const end = s.lone ? TOTAL + PASSAGE : TOTAL;
    // walls of the shaft, with the glass on them as far as the opening goes
    for (const x of [0, w]) { run(x, 0, s.len, PLATFORM, 2.98); run(x, s.len, end, PLATFORM, DECK); }
    // the open edge is a wall from below only; across the far end the glass, the deck's edge under it, further down the lintel
    b.push(...walls([corner(s, 0, 0), corner(s, w, 0)], PLATFORM, 0.2), ...walls([corner(s, 0, s.len), corner(s, w, s.len)], DECK, 2.98), ...walls([corner(s, 0, LINTEL), corner(s, w, LINTEL)], CEILING - 0.05, DECK));
    // sides of the escalators, a metre at a time, and the red posts before them
    for (const [x0, x1] of lanesOf(w).moving) {
      for (const x of [x0 + 0.14, x1 - 0.14]) for (let k = 0; k < 10; k++) { const [z0, z1] = [k, k + 1].map((v) => (v * (TOTAL + 0.7)) / 10); run(x, z0, z1, yAt(z1) - 0.2, yAt(z0) + 0.95); }
      if (!s.lone) { run(x0 - 0.02, TOTAL + 0.94, TOTAL + 1.06, PLATFORM, PLATFORM + 1.2); b.push(...walls([corner(s, x0 - 0.08, TOTAL + 1), corner(s, x0 + 0.04, TOTAL + 1)], PLATFORM, PLATFORM + 1.2)); }
    }
  }
  return b;
}
/** Walls, shop fronts, columns, rails and trams, in the heights of level(). What ends less than 0.3 above the feet, or begins above the head, stops nobody. */
export const blocks: Block[] = made();

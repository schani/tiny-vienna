import type { Pt2 } from '../../../types';
import { Part, type V3, type Win } from '../../heroes/iconicKit';
import { along } from '../parlament/order';
import { ARCH, arched, BEHIND, brick, bracket, candelabrum, CARVED, column, first, ground, hoop, IRON, JOINT, L, LEAD, lining, medallion, mezz, MEZZ, once, pillow, plinthTop, quoins, rough, sash, second, SHADE, STONE, strip, third, vase, volutes, W1, W2, W3, WHITE, type Gate } from './members';

/**
 * The four fronts. Schottenring after Commons "Wien 01 Palais Hansen a" and "b" and "Schottenring 20-26", Zelinkagasse after "Wien 01 Zelinkagasse b".
 * The lane on the left repeats the Neutorgasse on the right, whose outline is the same.
 */

/** half width of the middle, of the towers' inner and outer edges, of the whole house */
export const [PORCH, INNER, OUTER, HALF] = [10.4, 16.45, 24.8, 51.4];
export const REAR = -46.7;
const TOWER = 20.62;

interface Bay { x: number; gate: Gate }

/** stone storey at street level; at() turns a place on this front into the house's x for the slope of the pavement */
function lower(q: Part, l: number, bays: Bay[], at: (x: number) => number, corners: [boolean, boolean], plain = false) {
  const holes = bays.map(({ x, gate }): Win => ({ x, w: 2 * ARCH[gate].r, lo: ground(at(x)) + 0.02, hi: ARCH[gate].spring + ARCH[gate].r, arch: true }));
  q.wall(BEHIND, 0, l, L.foot, 6.2, holes, 0, 0.36);
  q.wall(JOINT, 0, l, 6.2, L.rough, bays.map(({ x }) => ({ x, ...MEZZ })), 0, 0.26);
  const mid = ground(at(l / 2));
  const base = plinthTop(mid);
  // the smooth foot stands before the rough stones
  const lap = bays.map(({ x, gate }): Win => ({ x, w: 2 * ARCH[gate].r + 0.5, lo: L.foot, hi: ARCH[gate].spring }));
  let from = 0;
  for (const h of [...lap, null]) {
    const to = h ? h.x - h.w / 2 : l;
    if (to > from + 0.05) {
      q.box(STONE, from, to, L.foot, base - 0.1, 0, 0.15);
      q.box(STONE, from, to, base - 0.1, base, 0, 0.12);
    }
    if (h) from = h.x + h.w / 2;
  }
  rough(q, corners[0] ? 0 : 0.01, l - (corners[1] ? 0 : 0.01), base, [
    ...bays.map(({ x, gate }): Win => ({ x, w: 2 * ARCH[gate].r + 1.86, lo: ARCH[gate].spring, hi: ARCH[gate].spring + ARCH[gate].r + 0.93, arch: true })),
    ...lap.map((o) => ({ ...o, hi: o.hi + 0.001 })),
    ...bays.map(({ x }) => ({ x, w: 1.42, lo: 6.52, hi: 7.52 })),
  ], 0, plain);
  for (const { x, gate } of bays) { arched(q, x, ground(at(x)), gate, plain); mezz(q, x); }
}

/** brick storeys with a window on each axis; `plain` for those behind the columns of a portico */
function upper(q: Part, l: number, xs: number[], top: number, plain: (x: number) => boolean = () => false, half = false) {
  brick(q, 0, l, L.belt - 0.3, L.belt2 - 0.3, xs.map((x) => ({ x, ...W1 })));
  brick(q, 0, l, L.belt2 - 0.3, 17.5, xs.map((x) => ({ x, ...W2 })));
  brick(q, 0, l, 17.5, top, xs.map((x) => ({ x, ...W3 })));
  for (const x of xs) { first(q, x, plain(x)); second(q, x, plain(x) && !half); third(q, x); }
}
/** rough band between the pedestals of the first floor */
function band(q: Part, l: number, xs: number[], from = 0) {
  let a = from;
  for (const x of [...xs, null]) {
    const b = x === null ? l - from : x - 1.26;
    if (b - a > 0.15) { q.flat(STONE, a, b, L.belt, L.belt + 0.1, 0.1); pillow(q, a + 0.05, b - 0.05, L.belt + 0.14, L.sill1 - 0.12, 0.02, 0.07); q.box(STONE, a, b, L.sill1 - 0.08, L.sill1, 0, 0.14); }
    if (x !== null) a = x + 1.26;
  }
}

/** belts over the ground floor and over the first floor */
function belts(p: Part, path: Pt2[]) {
  p.run(path, [[0, L.rough - 0.02], [0.05, L.rough], [0.05, L.rough + 0.1], [0.12, L.rough + 0.14], [0.12, L.rough + 0.28], [0.34, L.rough + 0.3], [0.36, L.rough + 0.42], [0.42, L.belt - 0.02], [0, L.belt + 0.01]], STONE);
  p.run(path, [[0, 12.62], [0.05, 12.64], [0.05, 12.92], [0.1, 12.96], [0.12, 13.06], [0.3, 13.1], [0.31, 13.2], [0.36, L.belt2 - 0.02], [0, L.belt2 + 0.01]], STONE);
  along(p, path, (q, l) => {
    if (l < 0.6) return;
    for (let i = 0, n = Math.round(l / 0.6); i < n; i++) { const x = ((i + 0.5) * l) / n; q.flat(STONE, x - 0.14, x + 0.14, L.rough + 0.14, L.rough + 0.29, 0.3); q.quad(STONE, [x - 0.12, L.rough + 0.14, 0.1], [x + 0.12, L.rough + 0.14, 0.1], [x + 0.12, L.rough + 0.14, 0.3], [x - 0.12, L.rough + 0.14, 0.3], 0.8); }
    // the fine teeth of the upper belt are a shaded line
    q.flat(JOINT, 0, l, 12.96, 13.06, 0.125, 0.9);
  });
}

/** cornice of the wings on close brackets */
function eaves(p: Part, path: Pt2[]) {
  p.run(path, [[0, L.wing], [0.06, L.wing + 0.02], [0.06, L.wing + 0.2], [0.1, L.wing + 0.22], [0.1, L.wing + 0.36], [0.03, L.wing + 0.4], [0.03, L.wing + 0.86], [0.14, L.wing + 0.9], [0.62, L.wing + 0.92], [0.62, L.wing + 1.08], [0.7, L.wing + 1.14], [0.8, L.eave - 0.02], [0.8, L.eave + 0.03]], STONE);
  along(p, path, (q, l) => { const n = Math.round(l / 0.7); for (let i = 0; i < n; i++) bracket(q, ((i + 0.5) * l) / n, L.wing + 0.92, 0.44, 0.19, 0.5); });
}

/** main cornice on pairs of heavy brackets, lions' heads along the gutter; `pairs` are places on each stretch */
function mainCornice(p: Part, path: Pt2[]) {
  p.run(path, [[0.02, L.beam - 0.05], [0.08, L.beam], [0.08, L.beam + 0.2], [0.13, L.beam + 0.22], [0.13, L.beam + 0.4], [0.04, L.beam + 0.44], [0.04, 26.95], [0.2, 27.0], [0.85, 27.02], [0.85, 27.26], [0.92, 27.34], [0.98, 27.44], [1.08, 27.7], [1.08, L.crown], [0, L.crown + 0.02]], STONE);
  along(p, path, (q, l) => {
    if (l < 1) return;
    const n = Math.max(1, Math.round(l / 1.52));
    for (let i = 0; i < n; i++) {
      const c = ((i + 0.5) * l) / n;
      for (const s of [-0.24, 0.24]) bracket(q, c + s, 27.02, 0.86, 0.2, 0.78, CARVED);
      q.add(once('lion', (h) => { hoop(h, CARVED, 0, 0, 0, 0.17, 0, 0.11, 7); h.box(CARVED, -0.065, 0.065, -0.1, 0.03, 0.1, 0.2); }), c, 27.55, 1.03);
    }
  });
}

/** three lights side by side in a tower, storey by storey */
const LIGHTS = [-1.28, 0, 1.28];
const T = [{ lo: L.sill1, hi: 11.75 }, { lo: L.sill2, hi: 16.45 }, { lo: L.sill3 - 0.35, hi: 20.55 }];
function triple(q: Part, c: number) {
  T.forEach((t, i) => {
    const wins = LIGHTS.map((x): Win => ({ x: c + x, w: x ? 0.8 : 1.0, ...t }));
    brick(q, 0, 2 * c, [L.belt - 0.3, L.belt2 - 0.3, 17.5][i], [L.belt2 - 0.3, 17.5, L.band][i], wins);
    for (const o of wins) lining(q, o, 0.04);
    for (const x of LIGHTS) for (const s of [-1, 1]) q.flat(STONE, c + x + s * (x ? 0.45 : 0.55) - 0.06, c + x + s * (x ? 0.45 : 0.55) + 0.06, t.lo, t.hi + 0.1, 0.045);
    for (const x of LIGHTS) sash(q, { x: c + x, w: x ? 0.8 : 1.0, ...t }, -0.22, !x);
  });
  q.add(once('triple', (p) => {
    const posts = [-1.95, -0.7, 0.7, 1.95];
    T.forEach(({ lo, hi }, i) => {
      const base = [L.belt, L.belt2, 17.62][i];
      const [cap, beam] = [hi + 0.28, [12.62, 17.05, 21.3][i]];
      p.box(STONE, -2.3, 2.3, lo - 0.12, lo, 0, 0.34);
      p.box(STONE, -2.3, 2.3, base, base + 0.1, 0, 0.32);
      p.flat(SHADE, -2.2, 2.2, base, lo - 0.1, 0.03);
      for (const x of posts) {
        strip(p, STONE, x - 0.24, x + 0.24, base + 0.1, lo - 0.12, 0.3);
        strip(p, STONE, x - 0.17, x + 0.17, lo, cap - 0.16, 0.12);
        if (i < 2) {
for (const [y0, y1, a, b] of [[lo, lo + 0.14, 0.2, 0.15], [lo + 0.14, cap - 0.18, 0.15, 0.125]]) for (let k = 0; k < 4; k++) { const at = (n: number, t: number, y: number): V3 => { const u = -1.6 + 0.8 * n; return [x + Math.sin(u) * t, y, 0.14 + Math.cos(u) * t]; }; p.curve(() => p.quad(STONE, at(k, a, y0), at(k + 1, a, y0), at(k + 1, b, y1), at(k, b, y1))); }
          volutes(p, x, cap - 0.1, 0, 0.3, 0.14, 0.09);
        } else p.box(STONE, x - 0.21, x + 0.21, cap - 0.16, cap - 0.02, 0, 0.17);
        p.box(STONE, x - 0.22, x + 0.22, cap - 0.03, cap, 0, 0.28);
      }
      for (const x of LIGHTS) for (let k = 0; k < 3; k++) vase(p, x + (k - 1) * 0.25, 0.14, base + 0.1, lo - 0.12, 0.085);
      p.wall(STONE, -2.1, 2.1, hi - 0.02, beam, [], 0.06);
      p.box(STONE, -2.2, 2.2, cap, cap + 0.18, 0, 0.27);
      p.box(STONE, -2.17, 2.17, cap + 0.18, beam, 0, 0.23);
      if (i === 1) p.hood(STONE, 0, 2.3, beam, 0, 0, 0.4);
      if (i === 2) p.hood(STONE, 0, 2.3, beam, 0, 1, 0.42, 0.62);
    });
  }), c, 0, 0);
}

/** storey over the brick: windows between flat strips and fields of tendrils */
const LOFT = { w: 1.12, lo: L.loft + 0.12, hi: 25.32 };
function loft(q: Part, l: number, xs: number[], fields: number[]) {
  q.wall(STONE, 0, l, L.band, L.beam, xs.map((x) => ({ x, ...LOFT })), 0, 0.26);
  for (const x of xs) {
    sash(q, { x, ...LOFT }, -0.22);
    for (const s of [-1, 1]) { strip(q, STONE, x + s * 0.72 - 0.13, x + s * 0.72 + 0.13, L.loft + 0.12, 25.35, 0.1); q.box(STONE, x + s * 0.72 - 0.16, x + s * 0.72 + 0.16, 25.35, 25.5, 0, 0.14); }
  }
  for (const x of fields) candelabrum(q, x, L.loft + 0.35, 25.25, 0.62);
}
const sills = (p: Part, path: Pt2[]) => p.run(path, [[0.02, L.band], [0.06, L.band + 0.02], [0.06, L.band + 0.5], [0.12, L.band + 0.56], [0.3, L.loft - 0.22], [0.32, L.loft - 0.08], [0.36, L.loft], [0.02, L.loft + 0.03]], STONE);

/** portico: pairs of Ionic columns at `posts`, beams, balusters before the windows at `xs`; n storeys */
function portico(p: Part, x0: number, x1: number, posts: number[], xs: number[], z: number, n: 1 | 2) {
  const c = z + 0.5;
  const face = z + 0.78;
  const path: Pt2[] = [[x0, z - 0.1], [x0, face], [x1, face], [x1, z - 0.1]];
  const levels = [[L.belt, L.belt2], [L.belt2, 18.4]];
  for (let i = 0; i < n; i++) {
    const [y0, y1] = levels[i];
    const cap = y1 - 1.1;
    for (const x of posts) for (const s of [-0.37, 0.37]) {
      column(p, x + s, c, y0, cap, 0.205);
      p.flat(STONE, x + s - 0.17, x + s + 0.17, y0, cap, z + 0.05);
    }
    // ceiling, beam and cornice
    p.quad(STONE, [x0, cap, z], [x1, cap, z], [x1, cap, face], [x0, cap, face], 0.75);
    p.run(path, [[-0.02, cap], [0, cap + 0.2], [0.03, cap + 0.22], [0.03, cap + 0.4], [0, cap + 0.43], [0, cap + 0.68], [0.08, cap + 0.72], [0.1, cap + 0.8], [0.36, cap + 0.84], [0.37, cap + 0.96], [0.43, y1 - 0.02], [0, y1 + 0.01]], STONE);
    p.volume([[x0, z], [x0, face], [x1, face], [x1, z]], y1 - 0.02, y1 + 0.012, '#b3a37f', null);
    // balusters between the pairs
    for (const x of xs) {
      p.box(STONE, x - 0.8, x + 0.8, y0 + 0.66, y0 + 0.8, c - 0.12, c + 0.14, true);
      p.box(STONE, x - 0.8, x + 0.8, y0, y0 + 0.1, c - 0.1, c + 0.12);
      for (const s of [-1, 1]) p.box(STONE, x + s * 0.7 - 0.1, x + s * 0.7 + 0.1, y0 + 0.1, y0 + 0.66, c - 0.09, c + 0.1, true);
      for (let k = 0; k < 5; k++) vase(p, x + (k - 2) * 0.24, c, y0 + 0.1, y0 + 0.66, 0.085);
    }
  }
  if (n < 2) return;
  // balustrade over the upper cornice
  const y = 18.4;
  along(p, path.map(([x, w], i): Pt2 => [x, i === 0 || i === 3 ? z : w]), (q, l, i) => {
    q.box(STONE, 0, l, y, y + 0.1, -0.24, 0.02, true);
    q.box(STONE, 0, l, y + 0.58, y + 0.7, -0.28, 0.05, true);
    const at = i === 1 ? posts.flatMap((x) => [x - x0 - 0.37, x - x0 + 0.37]) : [];
    for (const x of at) q.box(STONE, x - 0.17, x + 0.17, y + 0.1, y + 0.6, -0.25, 0.04, true);
    for (let k = 0, m = Math.round(l / 0.3); k < m; k++) { const x = ((k + 0.5) * l) / m; if (!at.some((t) => Math.abs(t - x) < 0.24)) vase(q, x, -0.11, y + 0.1, y + 0.58, 0.08); }
  });
}

/** outer brick wing, 26.6 m long, eight axes; `rev` when its corner lies to the left */
const WING = Array.from({ length: 8 }, (_, i) => 1.2 + i * 3.22);

/** one long front, seen from outside with its middle at x = 0 and the wings' plane at z = 0; turn = -1 for the rear one */
function longFront(rear: boolean): Part {
  const p = new Part();
  const turn = rear ? -1 : 1;
  for (const s of [-1, 1]) {
    const xs = s > 0 ? WING : WING.map((x) => HALF - OUTER - x).reverse();
    const [a, b] = s > 0 ? [OUTER, HALF] : [-HALF, -OUTER];
    p.on([a, 0], [b, 0], (q, l) => {
      lower(q, l, xs.map((x) => ({ x, gate: 'shop' })), (x) => turn * (a + x), [s < 0, s > 0], rear);
      upper(q, l, xs, L.wing);
      band(q, l, xs);
      for (const [y0, y1] of [[L.belt, L.belt2 - 0.8], [L.belt2, L.wing]]) quoins(q, s > 0 ? l : 0, s > 0 ? -1 : 1, y0, y1, rear);
    });
    // tower
    const z = 0.78;
    const [u, v] = s > 0 ? [INNER, OUTER] : [-OUTER, -INNER];
    p.on([u, z], [v, z], (q, l) => {
      const c = l / 2;
      lower(q, l, [{ x: c, gate: 'door' }], (x) => turn * (u + x), [true, true], rear);
      triple(q, c);
      band(q, l, [c - 1.05, c + 1.05]);
      for (const [y0, y1] of [[L.belt, L.belt2 - 0.8], [L.belt2, L.band]]) { quoins(q, 0, 1, y0, y1, rear); quoins(q, l, -1, y0, y1, rear); }
      q.wall(STONE, 0, l, L.band, L.beam, LIGHTS.map((x) => ({ x: c + x * 0.9, w: 0.78, lo: LOFT.lo, hi: LOFT.hi })), 0, 0.26);
      for (const x of LIGHTS) sash(q, { x: c + x * 0.9, w: 0.78, lo: LOFT.lo, hi: LOFT.hi }, -0.22, false);
      for (const x of [-1.73, -0.58, 0.58, 1.73]) { q.box(STONE, c + x - 0.13, c + x + 0.13, L.loft + 0.12, 25.35, 0, 0.11); q.box(STONE, c + x - 0.16, c + x + 0.16, 25.35, 25.5, 0, 0.15); }
      for (const x of [-2.55, 2.55]) candelabrum(q, c + x, L.loft + 0.35, 25.25, 0.66);
      for (const x of [0.42, 0.98, l - 0.98, l - 0.42]) q.box(STONE, x - 0.2, x + 0.2, L.loft + 0.12, 25.5, 0, 0.09);
    });
    // sides of the tower: narrow returns to both neighbours, bare fields over the wing's roof
    p.on(s > 0 ? [OUTER, z] : [-OUTER, -7.2], s > 0 ? [OUTER, -7.2] : [-OUTER, z], (q, l) => {
      q.flat(STONE, 0, l, L.foot, L.beam, 0);
      const front = (d: number) => (s > 0 ? d : l - d);
      for (const d of [0.4, 1.7, 3.35, 5.0, 6.6]) q.box(STONE, front(d) - 0.2, front(d) + 0.2, L.eave, L.beam, 0, 0.08);
      for (const d of [1.05, 2.5, 4.2, 5.8]) q.box(STONE, front(d) - 0.36, front(d) + 0.36, 24.6, 25.3, 0, 0.03);
    });
    p.on(s > 0 ? [INNER, 0.4] : [-INNER, z], s > 0 ? [INNER, z] : [-INNER, 0.4], (q, l) => q.flat(STONE, 0, l, L.foot, L.beam, 0));
  }
  // middle
  const step = 3.07;
  const inner = [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((k) => k * step);
  const outer = [-14.65, -11.75, 11.75, 14.65];
  const xs = [...outer.slice(0, 2), ...inner, ...outer.slice(2)];
  const z = 0.45;
  for (const [a, b, d] of [[-INNER, -PORCH, z], [-PORCH, PORCH, 1.23], [PORCH, INNER, z]]) p.on([a, d], [b, d], (q, l) => {
    const mine = xs.filter((x) => x > a && x < b);
    lower(q, l, mine.map((x) => ({ x: x - a, gate: !rear && Math.abs(Math.abs(x) - 1.5 * step) < 0.1 ? 'gate' : 'shop' })), (x) => turn * (a + x), [d > 1, d > 1], rear);
  });
  for (const s of [-1, 1]) p.on([s * PORCH, s > 0 ? 1.23 : z], [s * PORCH, s > 0 ? z : 1.23], (q, l) => { q.flat(STONE, 0, l, L.foot, L.belt, 0); });
  p.volume([[-PORCH, z], [-PORCH, 1.23], [PORCH, 1.23], [PORCH, z]], L.belt - 0.02, L.belt + 0.012, '#b3a37f', null);
  p.on([-INNER, z], [INNER, z], (q, l) => {
    const at = xs.map((x) => x + INNER);
    const porch = (x: number) => Math.abs(x - INNER) < PORCH;
    upper(q, l, at, L.band, porch);
    // ochre wall behind the columns
    for (const [y0, y1, w] of [[L.belt, L.belt2, W1], [L.belt2, 18.4, W2]] as [number, number, { w: number; lo: number; hi: number }][]) {
      const e = INNER - PORCH;
      q.wall(STONE, e, l - e, y0, y1, inner.map((x) => ({ x: x + INNER, w: w.w + 0.36, lo: w.lo - 0.02, hi: w.hi + 0.18 })), 0.03, 0.03);
    }
    band(q, INNER - PORCH, at.slice(0, 2));
    q.add((() => { const b = new Part(); band(b, INNER - PORCH, [11.75 - PORCH, 14.65 - PORCH]); return b; })(), INNER + PORCH, 0, 0);
    loft(q, l, at, [...inner.slice(0, -1).map((x) => x + step / 2 + INNER), ...[-13.2, 13.2].map((x) => x + INNER), ...[-9.72, 9.72].flatMap((x) => [x - 0.42 + INNER, x + 0.42 + INNER])]);
  });
  portico(p, -PORCH + 0.05, PORCH - 0.05, [-9.42, ...[-2, -1, 0, 1, 2].map((k) => k * step), 9.42], inner, z, 2);
  const line: Pt2[] = [[-OUTER, 0], [-OUTER, 0.78], [-INNER, 0.78], [-INNER, z], [INNER, z], [INNER, 0.78], [OUTER, 0.78], [OUTER, 0]];
  const low: Pt2[] = [...line.slice(0, 4), [-PORCH, z], [-PORCH, 1.23], [PORCH, 1.23], [PORCH, z], ...line.slice(4)];
  belts(p, [[-HALF, 0], ...low, [HALF, 0]]);
  sills(p, line);
  mainCornice(p, [[-OUTER, -7.2], ...line.slice(1, -1), [OUTER, -7.2]]);
  if (!rear) entrance(p);
  return p;
}

/** glass roof over the doors, letters of the hotel, poles for flags */
function entrance(p: Part) {
  const [z0, z1, y0, y1] = [1.4, 5.15, 6.85, 7.32];
  const w = 9.6;
  for (let i = 0; i < 14; i++) {
    const [a, b] = [-w + (i * 2 * w) / 14 + 0.02, -w + ((i + 1) * 2 * w) / 14 - 0.02];
    p.quad('sky#9db5a8', [a, y1, z1], [b, y1, z1], [b, y0, z0], [a, y0, z0], 1.0);
    p.quad('#dfeae3', [a, y0 - 0.02, z0], [b, y0 - 0.02, z0], [b, y1 - 0.02, z1], [a, y1 - 0.02, z1], 0.85);
  }
  p.box('#59605c', -w, w, y0 - 0.14, y0 + 0.02, z0 - 0.2, z0 + 0.04, true);
  p.box('#cfd6d2', -w, w, y1 - 0.05, y1 + 0.03, z1 - 0.03, z1 + 0.03, true);
  for (const x of [-9.2, -6.9, -5.4, -3.2, -1.1, 1.1, 3.2, 5.4, 6.9, 9.2]) {
    p.limb('#c9d0cc', [x, y0 - 0.06, z0], [x, y1 - 0.06, z1 + 0.05], 0.045, 0.035, 5);
    p.limb('#e6e8e4', [x, 8.35, 1.25], [x, y1 + 0.06, z1 - 0.7], 0.022, 0.022, 4);
    p.box('#e6e8e4', x - 0.12, x + 0.12, y1 - 0.02, y1 + 0.16, z1 - 0.35, z1 + 0.1, true);
  }
  p.box(IRON, -7.1, 7.1, 17.66, 17.7, 1.5, 1.54, true);
  p.text(WHITE, 'PALAIS HANSEN KEMPINSKI', 0, 17.72, 0.5, 1.5, 0.07, 7.6);
  for (const x of [-13.2, -10.75, 10.75, 13.2]) {
    p.box(LEAD, x - 0.13, x + 0.13, 13.5, 14.5, 0.45, 0.62, true);
    p.limb('#e9eae6', [x, 13.9, 0.6], [x + Math.sign(x) * 0.5, 18.2, 2.5], 0.045, 0.03, 6);
    p.ball('metal#c9a24a', [x + Math.sign(x) * 0.5, 18.24, 2.52], 0.07, 5);
  }
}

/** front to a side street: 1 + 2 + 6 + 2 + 1 axes, columns before the six; origin at its left corner */
const SIDE = [3.6, 7.85, 11.0, 15.0, 18.35, 21.7, 25.05, 28.4, 31.75, 35.65, 38.95, 43.1];
function sideFront(right: boolean): Part {
  const p = new Part();
  const l = -REAR;
  const g = () => (right ? 48 : -48);
  const xs = right ? SIDE : SIDE.map((x) => l - x).reverse();
  const [a, b] = right ? [13.0, 33.75] : [l - 33.75, l - 13.0];
  const inside = (x: number) => x > a && x < b;
  const d = 0.75;
  for (const [u, v, z] of [[0, a, 0], [a, b, d], [b, l, 0]]) p.on([u, z], [v, z], (q, len) => {
    lower(q, len, xs.filter((x) => x > u && x < v).map((x) => ({ x: x - u, gate: Math.abs(x - (right ? 3.6 : l - 3.6)) < 0.01 ? 'door' : 'shop' })), g, [z > 0 || u === 0, z > 0 || v === l], true);
  });
  for (const [x, s] of [[a, -1], [b, 1]]) p.on([x, s > 0 ? d : 0], [x, s > 0 ? 0 : d], (q, len) => q.flat(STONE, 0, len, L.foot, L.belt, 0));
  p.volume([[a, 0], [a, d], [b, d], [b, 0]], L.belt - 0.02, L.belt + 0.012, '#b3a37f', null);
  const six = xs.filter(inside);
  p.on([0, 0], [l, 0], (q) => {
    // only the first floor stands behind columns here
    upper(q, l, xs, L.wing, inside, true);
    q.wall(STONE, a, b, L.belt, L.belt2, six.map((x) => ({ x, w: W1.w + 0.36, lo: W1.lo - 0.02, hi: W1.hi + 0.18 })), 0.03, 0.03);
    band(q, a, xs.filter((x) => x < a));
    q.add((() => { const k = new Part(); band(k, l - b, xs.filter((x) => x > b).map((x) => x - b)); return k; })(), b, 0, 0);
    for (const [y0, y1] of [[L.belt, L.belt2 - 0.8], [L.belt2, L.wing]]) { quoins(q, 0, 1, y0, y1, true); quoins(q, l, -1, y0, y1, true); }
  });
  const step = (six[5] - six[0]) / 5;
  portico(p, a + 0.03, b - 0.03, [a + 0.75, ...six.slice(0, -1).map((x) => x + step / 2), b - 0.75], six, 0, 1);
  belts(p, [[0, 0], [a, 0], [a, d], [b, d], [b, 0], [l, 0]]);
  return p;
}

/** attic of a tower under its dome: medallions, on the street side with three lights; origin in the middle of its front */
export function attic(street: 1 | -1): Part {
  const p = new Part();
  const [h, d] = [3.75, 7.3];
  const [y0, y1] = [L.crown - 0.05, L.attic];
  const ring: Pt2[] = [[-h, 0], [h, 0], [h, -d], [-h, -d]];
  ring.forEach((a, i) => p.on(a, ring[(i + 1) % 4], (q, l) => {
    const c = l / 2;
    const y = (y0 + y1) / 2 - 0.02;
    if (i === 0) {
      const o = LIGHTS.map((x): Win => ({ x: c + x * 0.9, w: 0.74, lo: y0 + 0.3, hi: y1 - 0.42 }));
      q.wall(STONE, 0, l, y0, y1 - 0.2, o, 0, 0.24);
      for (const k of o) sash(q, k, -0.2, false);
      for (const x of [-1.73, -0.58, 0.58, 1.73]) q.box(STONE, c + x - 0.13, c + x + 0.13, y0 + 0.2, y1 - 0.3, 0, 0.08);
      for (const s of [-1, 1]) medallion(q, c + s * 2.6, y, 0.55);
    } else {
      q.flat(STONE, 0, l, y0, y1 - 0.2, 0);
      for (const s of [-1, 0, 1]) medallion(q, c + s * 2.45, y, 0.55);
      for (const s of [-1, 1]) candelabrum(q, c + s * 1.22, y0 + 0.36, y1 - 0.5, 0.4);
    }
    for (const x of [0.17, l - 0.17]) q.box(STONE, x - 0.17, x + 0.17, y0, y1 - 0.2, 0, 0.06);
  }));
  p.run(ring, [[0.12, y0], [0.12, y0 + 0.14], [0.02, y0 + 0.2]], STONE, true);
  p.run(ring, [[0.02, y1 - 0.26], [0.1, y1 - 0.22], [0.16, y1 - 0.1], [0.26, y1 - 0.06], [0.28, y1 + 0.06], [-0.4, y1 + 0.12]], STONE, true);
  p.run(ring, [[0.24, y1 + 0.06], [0.24, y1 + 0.13], [-0.6, y1 + 0.17]], LEAD, true);
  // blocks for the figures on the corners
  for (const [x, z] of ring) p.box(LEAD, Math.sign(x) * (h - 0.1) - 0.3, Math.sign(x) * (h - 0.1) + 0.3, y1 + 0.05, y1 + 0.3, (z ? z + 0.1 : -0.1) - 0.3, (z ? z + 0.1 : -0.1) + 0.3, true);
  void street;
  return p;
}

/** all outer walls, in the frame of the house */
export function fronts(): Part {
  const p = new Part();
  p.add(longFront(false), 0, 0, 0);
  p.add(longFront(true), 0, 0, REAR, Math.PI);
  p.add(sideFront(true), HALF, 0, 0, Math.PI / 2);
  p.add(sideFront(false), -HALF, 0, REAR, -Math.PI / 2);
  // the wings' cornice runs round their three sides
  for (const s of [1, -1]) {
    const path: Pt2[] = [[OUTER, 0], [HALF, 0], [HALF, REAR], [OUTER, REAR]].map(([x, z]): Pt2 => [s * x, z]);
    eaves(p, s > 0 ? path : path.reverse());
  }
  for (const s of [-1, 1]) {
    p.add(attic(1), s * TOWER, 0, 0.5);
    p.add(attic(-1), s * TOWER, 0, REAR - 0.5, Math.PI);
  }
  return p;
}

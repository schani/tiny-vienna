import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { flute } from '../parlament/order';
import { ashlar, along, attic, baluster, blocks, box3, bracket, curl, drums, glaze, herm, leaf, ledge, meander, mezz, piano, rail, rinceau, rustic, scrollwork, stamp, teeth, trace, upper, wrap } from './parts';
import { DARK, GLASS, H, K, LINE, LONG, P, ROUGH, SASH, STEEL, STONE, strip, TRIM, WALL } from './plan';

const C = LONG / 2;
/** middles of the five bays and of the pilasters between them, from the middle of the front */
const BAYS = [-7.62, -3.48, 0, 3.48, 7.62];
const PIERS = [-5.22, -1.74, 1.74, 5.22];
const YELLOW = '#f2c21a';

/** shop window in bright steel set into a stone opening */
function shop(p: Part, o: Win, z: number, door = false): void {
  const [l, r] = [o.x - o.w / 2, o.x + o.w / 2];
  const M = `metal${STEEL}`;
  const g = z - 0.42;
  const top = o.arch ? o.hi - o.w / 2 : o.hi;
  // splayed frame running back to the glass
  const e = 0.2;
  for (const s of [-1, 1]) { const x = s < 0 ? l : r; const c: V3[] = [[x, o.lo, z - 0.05], [x - s * e, o.lo, g], [x - s * e, top - (o.arch ? 0 : e), g], [x, top, z - 0.05]]; p.quad(M, ...(s < 0 ? c : [c[1], c[0], c[3], c[2]]) as [V3, V3, V3, V3], 0.9); }
  if (!o.arch) p.quad(M, [l + e, top - e, g], [r - e, top - e, g], [r, top, z - 0.05], [l, top, z - 0.05], 0.8);
  const w = o.w - 2 * e;
  const bar = o.arch ? top : o.lo + (top - o.lo) * 0.66;
  if (door) {
    p.pane({ x: o.x, w: w - 0.5, lo: o.lo, hi: bar - 0.12 }, g - 0.15, STEEL, 2, 1, 0.07, GLASS);
    for (const s of [-1, 1]) { p.pane({ x: o.x + s * (w / 2 - 0.125), w: 0.25, lo: o.lo, hi: bar - 0.12 }, g - 0.02, STEEL, 1, 1, 0.04, GLASS); p.limb(M, [o.x + s * 0.12, o.lo + 0.7, g - 0.03], [o.x + s * 0.12, o.lo + 1.6, g - 0.03], 0.018, 0.018, 5); }
    p.quad(STONE, [l, o.lo + 0.01, z], [r, o.lo + 0.01, z], [r, o.lo + 0.01, g - 0.2], [l, o.lo + 0.01, g - 0.2]);
    p.box(M, o.x - w / 2, o.x + w / 2, bar - 0.12, bar + 0.12, g - 0.18, g + 0.08);
  } else {
    p.box(M, o.x - w / 2, o.x + w / 2, o.lo, o.lo + 0.62, g - 0.05, g + 0.06);
    p.box(M, o.x - w / 2 + 0.14, o.x + w / 2 - 0.14, o.lo + 0.12, o.lo + 0.5, g + 0.06, g + 0.08, false, 1.08);
    p.pane({ x: o.x, w, lo: o.lo + 0.62, hi: bar - 0.1 }, g, STEEL, 1, 1, 0.06, GLASS);
    p.box(M, o.x - w / 2, o.x + w / 2, bar - 0.1, bar + 0.1, g - 0.05, g + 0.08);
  }
  if (o.arch) {
    // fan of steel ribs over half-round glass
    p.pane({ ...o, lo: top + 0.02, w: o.w - 0.1, hi: o.hi - 0.05 }, g + 0.04, STEEL, 2, 1, 0.05, GLASS);
    p.arc(M, o.x, top, 0.24, 0.3, g + 0.05, g + 0.16, 0, Math.PI, 10);
    for (let i = 1; i < 6; i++) { const a = (i * Math.PI) / 6; p.limb(M, [o.x + Math.cos(a) * 0.3, top + Math.sin(a) * 0.3, g + 0.1], [o.x + Math.cos(a) * (o.w / 2 - 0.06), top + Math.sin(a) * (o.w / 2 - 0.06), g + 0.16], 0.014, 0.014, 4); }
  } else p.pane({ x: o.x, w, lo: bar + 0.1, hi: top - e }, g, STEEL, 1, 1, 0.05, GLASS);
}
/** the pair of yellow arches, height h, standing on y */
function arches(p: Part, x: number, y: number, z: number, h: number, t = 0.05): void {
  for (const s of [-1, 1]) {
    const pts: Pt2[] = Array.from({ length: 13 }, (_, i) => { const a = Math.PI - (i * Math.PI) / 12; return [x + s * h * 0.26 + Math.cos(a) * h * 0.26, y + Math.sin(a) ** 0.72 * h]; });
    p.curve(() => { for (let i = 0; i + 1 < pts.length; i++) p.limb(YELLOW, [pts[i][0], pts[i][1], z], [pts[i + 1][0], pts[i + 1][1], z], t, t, 6); });
  }
}
/** wedge stones fanned round an arch of radius r, rough and smooth in turn */
function fan(p: Part, x: number, y: number, r: number, top: number): void {
  const n = 9;
  for (let i = 0; i < n; i++) {
    const [a, b] = [Math.PI * (1 - i / n) - 0.02, Math.PI * (1 - (i + 1) / n) + 0.02];
    const R = i === 4 ? top - y : i % 2 ? r + 1.0 : r + 0.72;
    const at = (t: number, q: number): Pt2 => [x + Math.cos(t) * q, Math.min(top, y + Math.sin(t) * q)];
    p.prism(i % 2 ? ROUGH : TRIM, [at(b, r), at(b, R), at((a + b) / 2, R), at(a, R), at(a, r), at((a + b) / 2, r)], 0, i === 4 ? 0.2 : i % 2 ? 0.15 : 0.11);
  }
}
/** wedges over a straight opening */
function flatArch(p: Part, x: number, w: number, y: number, h: number): void {
  for (const [a, b, t, d] of [[-0.62, -0.26, -0.16, 0.13], [0.26, 0.62, 0.16, 0.13], [-w / 2, -0.7, -0.34, 0.1], [0.7, w / 2, 0.34, 0.1]]) p.prism(d > 0.11 ? TRIM : ROUGH, [[x + a, y], [x + b, y], [x + b + t, y + h], [x + a + t, y + h]], 0, d);
  // keystone: a scroll with an acanthus leaf
  stamp(p, 'leafkey', x, y, 0, (q) => {
    bracket(q, TRIM, 0, h, h + 0.12, 0.44, 0.3);
    for (const s of [-1, 1] as const) curl(q, TRIM, s * 0.2, h - 0.1, 0.24, 0.13, s === 1 ? -1 : 1, 0.08, 1.4, 9);
    for (const [a, b, c, d] of [[0, 0.8, 0, 0.12], [-0.08, 0.72, -0.2, 0.36], [0.08, 0.72, 0.2, 0.36]]) leaf(q, TRIM, [a, h * b], [c, h * d], 0.24, 0.2, 0.07);
  });
}

/** main front with its two returns, and the setbacks at either side */
export function square(p: Part): void {
  p.on(P.F0, P.F1, (q, l) => {
    const xs = BAYS.map((x) => C + x);
    const w = 1.36;
    const at = (list: number[], k: number, lo: number, hi: number): Win[] => list.map((x) => ({ x, w: k, lo, hi }));
    const outer = [xs[0], xs[4]];
    const inner = [xs[1], xs[2], xs[3]];
    // ground floor
    const arch: Win[] = outer.map((x) => ({ x, w: 1.96, lo: H.foot, hi: 3.98, arch: true }));
    const flat = at(inner, 2.3, H.foot, 3.82);
    q.wall(WALL, 0, l, 0, H.key + 0.05, [...arch, ...flat], 0, 0.45);
    for (const o of arch) { shop(q, o, 0); arches(q, o.x, 2.72, -0.12, 0.62, 0.035); fan(q, o.x, 3.0, 0.99, 4.98); }
    for (const [i, o] of flat.entries()) { shop(q, o, 0, i === 1); flatArch(q, o.x, 2.3, 3.84, 1.14); trace(q, TRIM, [[o.x - 1.15, 0.2], [o.x - 1.15, 3.82], [o.x + 1.15, 3.82], [o.x + 1.15, 0.2]], [[0, 0], [0, 0.06], [0.09, 0.06], [0.09, 0]]); }
    arches(q, inner[1], 2.72, -0.05, 0.85, 0.05);
    const hole = [...arch.map((o) => ({ x: o.x, w: 1.98, lo: 0, hi: 3.0 })), ...arch.map((o) => ({ x: o.x, w: 3.5, lo: 3.0, hi: 5 })), ...flat.map((o) => ({ x: o.x, w: 2.5, lo: 0, hi: 3.84 })), ...flat.map((o) => ({ x: o.x, w: 3.0, lo: 3.84, hi: 5 }))];
    rustic(q, WALL, 0, l, 0.62, H.key, 0, hole, { h: 0.44, rough: ROUGH });
    for (const [a, b] of [[0, C - 8.7], [C - 6.55, C - 4.75], [C + 4.75, C + 6.55], [C + 8.7, l]]) q.run([[a, 0], [b, 0]], [[0.14, 0], [0.14, 0.5], [0.1, 0.58], [0, 0.62]], STONE);
    meander(q, TRIM, DARK, 0, l, H.key, H.key1, 0);
    // mezzanine: single windows outside, coupled ones under the balcony
    const pair = inner.flatMap((x) => [x - 0.62, x + 0.62]);
    const mz = [...at(outer, w * 0.98, H.mz, H.mz1), ...at(pair, 0.98, H.mz, H.mz1)];
    q.wall(WALL, 0, l, H.key, H.c1 + 0.3, mz, 0, 0.3);
    for (const [i, o] of mz.entries()) glaze(q, K, o.x, o.w, o.lo, o.hi, -0.24, 2, i);
    for (const x of outer) mezz(q, TRIM, x, w * 0.98, H.mz, H.mz1, 0.44);
    for (const x of inner) {
      trace(q, TRIM, [[x - 1.13, H.mz], [x - 1.13, H.mz1], [x + 1.13, H.mz1], [x + 1.13, H.mz]], [[0, 0], [0, 0.07], [0.14, 0.07], [0.14, 0]]);
      for (const [a, t] of [[-0.78, -0.08], [0.78, 0.08], [-0.42, -0.04], [0.42, 0.04]]) q.prism(TRIM, [[x + a - 0.15, H.mz1 + 0.04], [x + a + 0.15, H.mz1 + 0.04], [x + a + 0.15 + t, H.c1 - 0.02], [x + a - 0.15 + t, H.c1 - 0.02]], 0, 0.14);
      stamp(q, 'mullion', x, H.mz, 0, (r) => {
        const h = H.mz1 - H.mz;
        r.box(TRIM, -0.15, 0.15, -0.1, 0.06, -0.1, 0.16);
        r.box(TRIM, -0.13, 0.13, 0.06, h, -0.1, 0.08);
        r.box(TRIM, -0.16, 0.16, h * 0.64, h * 0.7, -0.1, 0.13);
        r.prism(TRIM, [[0, h * 0.72], [0.1, h * 0.79], [0, h * 0.86], [-0.1, h * 0.79]], 0.08, 0.13);
        r.box(TRIM, -0.17, 0.17, h * 0.88, h * 0.96, -0.1, 0.15);
        for (let i = 0; i < 4; i++) { r.arc(TRIM, 0, h * (0.12 + i * 0.13), 0.035, 0.07, 0.08, 0.11, 0, Math.PI * 2, 8); }
      });
    }
    rustic(q, WALL, 0, l, H.key1 + 0.02, H.c1 - 0.02, 0, [...outer.map((x) => ({ x, w: 2.06, lo: 5, hi: 8 })), ...inner.map((x) => ({ x, w: 2.6, lo: 5, hi: 8 }))], { h: 0.41, rough: ROUGH });
    // two floors between pilasters
    const [a, b, c] = [at(xs, w, H.pi, H.pi1), at(xs, w, H.up, H.up1), at(xs, 1.14, H.at, H.at1)];
    q.wall(WALL, 0, l, H.c1 + 0.3, 13.2, a, 0, 0.3);
    q.wall(WALL, 0, l, 13.2, H.c2t, b, 0, 0.3);
    q.wall(WALL, 0, l, H.c2t, H.tooth + 0.5, c, 0, 0.3);
    for (const [i, x] of xs.entries()) {
      glaze(q, K, x, w, H.pi, H.pi1, -0.24, 2, i); glaze(q, K, x, w, H.up, H.up1, -0.24, 2, i + 3); glaze(q, K, x, 1.14, H.at, H.at1, -0.24, 2, i + 1);
      piano(q, TRIM, x, w, H.pi, H.pi1, i % 4 ? 2 : 1);
      upper(q, TRIM, x, w, H.up, H.up1, false);
      attic(q, TRIM, x, 1.14, H.at, H.at1);
      for (const s of [-1, 1]) q.box(WALL, x + s * 0.92 - 0.12, x + s * 0.92 + 0.12, H.c1t, H.led, 0, 0.05);
    }
    const free = [...PIERS.map((x) => ({ x: C + x, w: Math.abs(x) > 3 ? 1.5 : 0.8, lo: 0, hi: 30 })), ...[-9.8, 9.8].map((x) => ({ x: C + x, w: 2.1, lo: 0, hi: 30 }))];
    const wide = (g: Win[], d: number, up: number, down = 0): Win[] => [...g.map((e) => ({ ...e, w: e.w + d, hi: e.hi + up, lo: e.lo - down })), ...free];
    ashlar(q, LINE, 0, l, H.led + 0.12, 13.9, 0, wide(a, 0.5, 1.75));
    ashlar(q, LINE, 0, l, 13.9, H.arch - 0.55, 0, wide(b, 0.2, 0.55, 0.5));
    ashlar(q, LINE, 0, l, H.c2t, H.tooth - 0.1, 0, [...wide(c, 0.2, 0.6).slice(0, 5)]);
    // ledge that ties the capitals together
    q.run([[0, 0], [l, 0]], [[0, 16.98], [0.05, 17.02], [0.05, 17.14], [0.12, 17.2], [0.12, 17.36], [0.18, 17.42], [0.18, 17.5], [0, 17.56]], WALL);
    for (const x of PIERS) order(q, C + x, Math.abs(x) > 3);
    for (const s of [-1, 1]) order(q, C + s * 9.8, true);
    for (const x of PIERS) for (const d of Math.abs(x) > 3 ? [-0.31, 0.31] : [0]) hermed(q, C + x + d);
    for (const s of [-1, 1]) for (const d of [-0.31, 0.31]) hermed(q, C + s * 9.95 + d);
  });
  // returns: one axis between two pilasters
  for (const [a, b, s] of [[P.S1, P.F0, 1], [P.F1, P.N1, -1]] as Array<[Pt2, Pt2, number]>) p.on(a, b, (q, l) => {
    const x = s > 0 ? l - 2.12 : 2.12;
    q.wall(WALL, 0, l, 0, H.key, [], 0);
    rustic(q, WALL, 0, l, 0.62, H.key, 0, [], { h: 0.44, rough: ROUGH });
    q.run([[0, 0], [l, 0]], [[0.14, 0], [0.14, 0.5], [0.1, 0.58], [0, 0.62]], STONE);
    meander(q, TRIM, DARK, 0, l, H.key, H.key1, 0);
    strip(q, l, { xs: [x], kind: () => 1, hood: false, rough: true, w: 1.2 });
    q.run([[0, 0], [l, 0]], [[0, 16.98], [0.05, 17.02], [0.05, 17.14], [0.12, 17.2], [0.12, 17.36], [0.18, 17.42], [0.18, 17.5], [0, 17.56]], WALL);
    order(q, s > 0 ? l - 0.52 : 0.52, false, 0.72);
    order(q, s > 0 ? 0.36 : l - 0.36, false, 0.6);
    hermed(q, s > 0 ? l - 0.42 : 0.42);
  });
  // setbacks with the balcony window's axis off the middle
  p.on(P.S0, P.S1, (q, l) => side(q, l, l - 2.7, true));
  p.on(P.N1, P.A, (q, l) => side(q, l, 2.7, false));
}
function side(q: Part, l: number, x: number, left: boolean): void {
  q.wall(WALL, 0, l, 0, H.key, [], 0);
  rustic(q, WALL, 0, l, 0.62, H.key, 0, [], { h: 0.44 });
  q.run([[0, 0], [l, 0]], [[0.14, 0], [0.14, 0.5], [0.1, 0.58], [0, 0.62]], STONE);
  strip(q, l, { xs: [x], kind: () => 2, left, right: !left });
}
/** fluted pilaster over two floors on its pedestal; `twin` puts half a one behind it at either side */
function order(q: Part, x: number, twin: boolean, w = 0.8): void {
  const y = 10.02;
  const d = twin ? 0.36 : 0.26;
  stamp(q, `order${twin}${w}`, x, 0, 0, (r) => {
    if (twin) for (const s of [-1, 1]) {
      flute(r, s * 0.58, 0.52, y, H.arch, 0, 0.16, 5, TRIM, WALL, true);
      wrap(r, box3(s * 0.6, 0.66, 0.2), [[0, H.c1t], [0, 8.7], [-0.03, 8.76], [-0.03, 9.3], [0, 9.36], [0.05, 9.42], [0.05, 9.5], [-0.03, 9.56], [-0.03, y], [-0.3, y + 0.01]], STONE);
    }
    flute(r, 0, w, y, H.arch, 0, d, 7, TRIM, WALL, true);
    wrap(r, box3(0, w + 0.22, d + 0.07), [[0, H.c1t], [0, 8.7], [-0.03, 8.76], [-0.03, 9.3], [0, 9.36], [0.05, 9.42], [0.05, 9.5], [-0.03, 9.56], [-0.03, y], [-0.3, y + 0.01]], STONE);
  });
}
/** herm of the attic with the bracket it seems to carry */
function hermed(q: Part, x: number): void {
  herm(q, TRIM, x, H.c2t, 0, 2.62, x % 1 > 0.5);
  stamp(q, 'hermtop', x, 21.62, 0, (r) => {
    r.box(TRIM, -0.2, 0.2, 0, 0.78, 0, 0.42);
    r.box(TRIM, -0.27, 0.27, 0.7, 0.8, 0, 0.8);
    r.box(TRIM, -0.24, 0.24, 0, 0.08, 0, 0.5);
    bracket(r, TRIM, 0, 0.72, 0.66, 0.34, 0.74);
    r.ball(TRIM, [0, 0.3, 0.5], [0.13, 0.15, 0.13], 8);
    for (const s of [-1, 1] as const) curl(r, TRIM, s * 0.13, 0.56, 0.6, 0.1, s === 1 ? -1 : 1, 0.06, 1.3, 8);
  });
}

/** second cornice, broken out over the pilasters; the first cornice and the balcony on four banded columns */
export function porch(p: Part): void {
  p.on(P.F0, P.F1, (q, l) => {
    // columns, their pedestals with reliefs, brackets above
    const z = 0.68;
    for (const [i, x] of PIERS.map((v) => C + v).entries()) {
      q.box(STONE, x - 0.56, x + 0.56, 0, 0.62, 0, z + 0.56);
      const ring: Pt2[] = [[x - 0.5, 0], [x - 0.5, z + 0.5], [x + 0.5, z + 0.5], [x + 0.5, 0]];
      wrap(q, ring, [[0.06, 0.62], [0, 0.7], [0, 1.02], [-0.03, 1.08], [-0.03, 1.72], [0.02, 1.78], [0.06, 1.82], [0.06, 1.9], [-0.6, 1.92]], STONE);
      along(q, ring, (r, w) => {
        r.box(TRIM, 0.08, w - 0.08, 1.12, 1.16, -0.03, 0); r.box(TRIM, 0.08, w - 0.08, 1.64, 1.68, -0.03, 0);
        if (w < 0.9) return;
        r.add(relief(i % 2), w / 2, 1.4, -0.03);
      });
      drums(q, STONE, DARK, x, z, 1.9, 6.72, 0.34, 11);
      // pilaster strip behind it, capped like the column
      q.box(STONE, x - 0.3, x + 0.3, 1.9, 6.5, 0, 0.12);
      q.box(STONE, x - 0.42, x + 0.42, 6.5, 6.72, 0, 0.2);
      q.box(STONE, x - 0.34, x + 0.34, 6.72, 6.98, 0, z + 0.36, true);
      stamp(q, 'atlas', x, 6.98, z, (r) => {
        bracket(r, DARK, 0, 0.98, 0.98, 0.42, 0.72);
        r.box(DARK, -0.26, 0.26, 0, 0.98, -z, 0.1);
        r.box(DARK, -0.33, 0.33, 0.86, 0.98, -z, 0.74, true);
        r.ball(DARK, [0, 0.62, 0.62], [0.13, 0.17, 0.13], 8);
        for (const s of [-1, 1]) { r.limb(DARK, [s * 0.16, 0.4, 0.4], [s * 0.05, 0.12, 0.36], 0.05, 0.04, 6); leaf(r, DARK, [s * 0.1, 0.42], [s * 0.05, 0.06], 0.16, 0.42, 0.06); }
      });
    }
    for (const x of [-3.48, 0, 3.48]) stamp(q, 'under', C + x, H.mz1 + 0.02, 0, (r) => {
      r.box(DARK, -0.24, 0.24, 0, 0.56, 0, 0.3);
      bracket(r, DARK, 0, 0.6, 0.62, 0.42, 0.95);
      r.ball(DARK, [0, 0.16, 0.42], [0.11, 0.13, 0.1], 7);
    });
    // slab with three bulging bays
    const [a, b] = [C - 5.78, C + 5.78];
    const edge: Pt2[] = [[a, 0], [a, 1.42]];
    for (const x of [-3.48, 0, 3.48]) for (let i = 0; i <= 10; i++) { const t = Math.PI - (i * Math.PI) / 10; edge.push([C + x + Math.cos(t) * 1.05, 1.42 + Math.sin(t) * 0.52]); }
    edge.push([b, 1.42], [b, 0]);
    const prof: Pt2[] = [[-0.3, 7.95], [-0.05, 7.96], [-0.05, 8.04], [0.06, 8.14], [0.06, 8.3], [0.12, 8.36], [0.12, 8.44], [-0.2, 8.47]];
    q.run(edge, prof, DARK);
    q.volume(edge, 8.4, 8.46, '#b9b2a5', null);
    under(q, edge, 7.96);
    // balustrade follows it, solid foot under the bows
    const line: Pt2[] = edge.map(([x, y]): Pt2 => [x === a ? a + 0.2 : x === b ? b - 0.2 : x, Math.max(0, y - 0.2)]);
    q.run(line, [[0.13, 8.44], [0.13, 8.74], [0.09, 8.78], [-0.09, 8.78], [-0.13, 8.74], [-0.13, 8.44]], STONE);
    q.run(line, [[-0.12, 9.62], [-0.14, 9.66], [-0.14, 9.76], [0.14, 9.76], [0.14, 9.66], [0.12, 9.62], [-0.12, 9.62]], DARK);
    for (const x of [-3.48, 0, 3.48]) for (let i = 0; i < 9; i++) { const t = Math.PI - ((i + 0.5) * Math.PI) / 9; baluster(q, STONE, C + x + Math.cos(t) * 1.03, 8.78, 9.62, 1.22 + Math.sin(t) * 0.52, 0.09); }
    for (const x of [-5.45, -1.74, 1.74, 5.45]) { const w = Math.abs(x) > 3 ? 0.36 : 0.36; q.box(DARK, C + x - w, C + x + w, 8.46, 9.78, 1.05, 1.42, true); q.box(DARK, C + x - w - 0.04, C + x + w + 0.04, 9.72, 9.82, 1.0, 1.47, true); }
    for (const x of [-4.78, -2.22, -1.26, 1.26, 2.22, 4.78]) baluster(q, STONE, C + x, 8.78, 9.62, 1.22, 0.09);
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) baluster(q, STONE, C + s * 5.58, 8.78, 9.62, 0.24 + i * 0.3, 0.09);
    // second entablature with its breaks
    const jog: Pt2[] = [[0, 0]];
    for (const [u, w] of [[-9.8, 0.98], [-5.22, 0.9], [5.22, 0.9], [9.8, 0.98]]) { if (u > -9) jog.push([C + u - w, 0]); jog.push([Math.max(0, C + u - w), 0.18], [Math.min(l, C + u + w), 0.18]); if (u < 9) jog.push([C + u + w, 0]); }
    jog.push([l, 0]);
    entablature(q, jog.slice(1, -1));
    for (let i = 0; i + 1 < jog.length; i++) { const [m, n] = [jog[i], jog[i + 1]]; if (m[1] === n[1] && n[0] - m[0] > 0.5) q.on(m, n, (r, w) => rinceau(r, TRIM, 0.06, w - 0.06, 18.09, 18.33, 0.085)); }
  });
  for (const [a, b] of [[P.S1, P.F0], [P.F1, P.N1]]) p.on(a, b, (q, l) => { entablature(q, [[0, 0], [l, 0]]); rinceau(q, TRIM, 0.06, l - 0.06, 18.09, 18.33, 0.085); });
}
function entablature(q: Part, path: Pt2[]): void {
  q.run(path, [[-0.1, 17.72], [0.06, 17.72], [0.06, 17.82], [0.1, 17.84], [0.1, 17.96], [0.16, 18.0], [0.16, 18.05], [0.08, 18.07], [0.08, 18.36], [0.13, 18.4], [0.13, 18.52], [0.3, 18.56], [0.3, 18.62], [0.54, 18.64], [0.54, 18.8], [0.58, 18.82], [0.64, 18.95], [0.64, 19.0], [-0.1, 19.03]], WALL);
  teeth(q, TRIM, path, 18.41, 18.52, 0.13, 0.24, 0.16);
}
/** underside of a slab */
function under(q: Part, ring: Pt2[], y: number): void {
  for (let i = 0; i + 1 < ring.length; i++) { const [[a, u], [b, v]] = [ring[i], ring[i + 1]]; if (b - a > 1e-4) q.quad(DARK, [a, y, 0], [b, y, 0], [b, y, v], [a, y, u], 0.7); }
}
/** relief on a pedestal: a shield between scrolls */
function relief(k: number): Part {
  const r = new Part();
  scrollwork(r, TRIM, 0.34, 0.02, 0.36, 0);
  for (const s of [-1, 1] as const) { curl(r, TRIM, s * 0.3, -0.12, 0, 0.09, s, 0.05, 1.3, 8); if (k) leaf(r, TRIM, [s * 0.12, 0.12], [s * 0.3, 0.22], 0.12, 0, 0.05); }
  return r;
}

/** low shops in both corners beside the main front, put up later */
export function annexes(p: Part): void {
  // towards the Ring: rusticated like the house, with a wide window and a door round the corner
  const d = 2.97;
  p.on(P.N1, P.A, (q) => {
    const [x0, x1, y] = [0.0, 5.15, 4.92];
    q.on([x0, d], [x1, d], (r, l) => {
      const o: Win = { x: 2.5, w: 2.6, lo: 0.75, hi: 4.0 };
      r.wall(WALL, 0, l, 0, y - 0.4, [o], 0, 0.3);
      r.pane(o, -0.25, STEEL, 1, 1, 0.07, '#7f9ba0');
      trace(r, TRIM, [[o.x - 1.3, 0.7], [o.x - 1.3, 4.0], [o.x + 1.3, 4.0], [o.x + 1.3, 0.7]], [[0, 0], [0, 0.07], [0.12, 0.07], [0.12, 0]]);
      for (const s of [-1, 1]) bracket(r, TRIM, o.x + s * 1.6, 4.32, 0.42, 0.22, 0.16);
      rustic(r, WALL, 0, l, 0.62, y - 0.45, 0, [{ x: o.x, w: 3.2, lo: 0, hi: 4.0 }, { x: o.x, w: 3.7, lo: 3.85, hi: 4.6 }], { h: 0.44, rough: ROUGH });
      r.run([[0, 0], [l, 0]], [[0.12, 0], [0.12, 0.5], [0, 0.62]], STONE);
      r.text('#f4f2ec', 'MCDONALDS', o.x, 3.2, 0.3, 0.12, 0.06, 5.7);
    });
    q.on([x1, d], [x1, 0], (r, l) => {
      const o: Win = { x: l - 1.35, w: 1.3, lo: 0.2, hi: 3.5 };
      r.wall(WALL, 0, l, 0, y - 0.4, [o], 0, 0.3);
      r.pane({ ...o, hi: 2.6 }, -0.25, STEEL, 2, 1, 0.07, GLASS); r.pane({ ...o, lo: 2.7 }, -0.25, STEEL, 1, 1, 0.07, GLASS);
      r.box(STEEL, o.x - 0.65, o.x + 0.65, 2.58, 2.72, -0.26, -0.15);
      ledge(r, TRIM, o.x - 0.95, o.x + 0.95, 0, [[0, 3.72], [0.06, 3.76], [0.26, 3.82], [0.3, 3.92], [0, 3.98]]);
      for (const s of [-1, 1]) bracket(r, TRIM, o.x + s * 0.82, 3.74, 0.4, 0.2, 0.22);
      rustic(r, WALL, 0, l, 0.62, y - 0.45, 0, [{ x: o.x, w: 1.9, lo: 0, hi: 4.2 }], { h: 0.44, rough: ROUGH });
      r.run([[0, 0], [l, 0]], [[0.12, 0], [0.12, 0.5], [0, 0.62]], STONE);
    });
    cap(q, [[x0, d], [x1, d], [x1, 0]], [[x0, 0], [x0, d], [x1, d], [x1, 0]], y);
  });
  // the supermarket's portal at the other side
  p.on(P.S0, P.S1, (q, l) => {
    const [x0, x1, y] = [l - 3.9, l, 4.2];
    q.on([x0, d], [x1, d], (r, w) => {
      const o: Win = { x: 1.75, w: 1.7, lo: 0.2, hi: 3.25 };
      r.wall(WALL, 0, w, 0, y - 0.4, [o], 0, 0.6);
      r.pane({ ...o, hi: 2.4 }, -0.55, STEEL, 2, 1, 0.07, GLASS); r.pane({ ...o, lo: 2.5 }, -0.55, STEEL, 1, 1, 0.07, GLASS);
      r.box(STEEL, o.x - 0.85, o.x + 0.85, 2.38, 2.52, -0.56, -0.45);
      trace(r, '#c8201d', [[o.x - 0.85, 0.2], [o.x - 0.85, 3.25], [o.x + 0.85, 3.25], [o.x + 0.85, 0.2]], [[-0.02, -0.5], [-0.02, 0.12], [0.3, 0.12], [0.3, 0]]);
      rustic(r, WALL, 0, w, 0.62, y - 0.45, 0, [{ x: o.x, w: 2.4, lo: 0, hi: 3.7 }], { h: 0.44, rough: ROUGH });
      r.text('#c8201d', 'SPAR', o.x, 4.28, 0.42, 0.1, 0.07, 6);
      for (const s of [-1, 1]) r.limb('#8b8f8f', [o.x + s * 0.6, 4.1, 0.08], [o.x + s * 0.6, 4.5, 0.08], 0.015, 0.015, 4);
    });
    q.on([x0, 0], [x0, d], (r, w) => { r.wall(WALL, 0, w, 0, y - 0.4, [], 0); rustic(r, WALL, 0, w, 0.62, y - 0.45, 0, [], { h: 0.44, rough: ROUGH }); });
    cap(q, [[x0, 0], [x0, d], [x1, d]], [[x0, 0], [x0, d], [x1, d], [x1, 0]], y);
  });
}
function cap(q: Part, path: Pt2[], ring: Pt2[], y: number): void {
  q.run(path, [[0, y - 0.45], [0.05, y - 0.42], [0.05, y - 0.26], [0.2, y - 0.2], [0.22, y - 0.1], [0.28, y - 0.02], [-0.1, y + 0.03]], TRIM);
  q.volume(ring, y - 0.2, y, '#a9adab', null);
}




import { AXIS } from '../heroes/domRoof';
import { outline, type Tint, type V2, type V3 } from '../heroes/churchKit';
import { HUNG } from './shell';
import { half } from './statues';
import { DEEPER, FLOOR, type InKit, STONE, against } from './insideKit';
import { BLACK, BRASS, GOLD, GREY, LINEN, PINK, RED, SILVER, WARM, WAX, WHITE, altar, candlestick, crest, crucifix, facing, flowers, highAltar, linen, painting, wingedAltar } from './altars';
import { SHEET, RATIO, type Sheet } from './sheet';
import { cartouche, doors } from './ornament';
import { CHOIR_PIERS, CROSSING, GATE, NAVE, PIER, PIERS, STEPS, WALL, WEST_END } from './shell';

/**
 * What stands, hangs and leans in the cathedral, from the same photographs as the altars and "Pilgram-kanzel-stefansdom-totale", "Stephansdom Kanzel 1",
 * "Stephansdom Kanzelkorb", "Wien, Stephansdom, Orgelprospekt", and the pictures of the tomb of Frederick III. Where a thing stands along a wall is
 * often no more than near its real place.
 */

const OAK: Tint = 'wood:#3b2417', WALNUT: Tint = 'wood:#54321f', DARKWOOD: Tint = 'wood:#2c1b12', IRON: Tint = 'iron:#1d1c1b';
const CARVED: Tint = 'plain:#b3a48f', TOMB: Tint = 'marble:#71483a';
const TAU = Math.PI * 2;
const circle = (n: number, at: (a: number) => V3, a0 = 0, a1 = TAU): V3[] => Array.from({ length: n + 1 }, (_, i) => at(a0 + ((a1 - a0) * i) / n));

// ---------------------------------------------------------------- pulpit

/** how far from its middle the openwork under the basket stands, a share `v` of the way down */
const foot = (v: number, top: number): number => 0.27 + (top - 0.27) * (1 - Math.max(0, v) ** 1.7) * (1 - 0.18 * Math.sin(v * Math.PI));
/** A crocket rises clear of its stem and folds back over a hollow. The two pairs of lobes have a raised vein between them. */
function crocket(k: InKit, [x, y, z]: V3, angle: number, size: number) {
  const s = Math.sin(angle), c = Math.cos(angle);
  const width = [0, 0.14, 0.36, 0.23, 0.42, 0.34, 0.17, 0.23, 0];
  k.net(CARVED, 8, 8, (i, j) => {
    const t = j / 8, a = (i * TAU) / 8, u = Math.sin(a), v = Math.cos(a);
    const across = size * width[j] * u, along = size * (Math.sin(2.1 * t) + 0.07 * u * u * Math.sin(t * TAU));
    const out = size * (0.50 * t * t + width[j] * (0.38 * v + 0.23 * Math.max(v, 0) ** 8 - 0.32 * u * u));
    return [x + s * along + c * across, y + c * along - s * across, z + out];
  });
}

/** stone blossom: a ball of leaves with holes in them */
function blossom(k: InKit, t: Tint, [x, y, z]: V3, r: number) {
  k.at(x, y, z, 0, () => {
    k.ball(t, [0, 0, 0], r * 0.62, 9);
    k.fine(() => {
      for (const [n, h, b] of [[5, 0.62, 0], [7, 0.02, 0.4], [5, -0.6, 0.2]]) for (let i = 0; i < n; i++) {
        const a = ((i + b) * TAU) / n, c = Math.sqrt(1 - h * h), d: V3 = [Math.cos(a) * c, h, Math.sin(a) * c], u: V3 = [-Math.sin(a), 0, Math.cos(a)], v: V3 = [-Math.cos(a) * h, c, -Math.sin(a) * h];
        const at = (g: number, e: number, out: number): V3 => [0, 1, 2].map((q) => r * (d[q] * out + u[q] * Math.cos(g) * e + v[q] * Math.sin(g) * e)) as V3;
        k.tube(t, circle(12, (g) => at(g, 0.27 + 0.045 * Math.sin(g * 4), 0.86 - 0.08 * Math.cos(g * 2))), r * 0.1, 6);
        for (const g of [0.8, 2.35, 3.9, 5.5]) k.ball(t, at(g, 0.3, 0.92), r * 0.12, 6);
      }
      k.ball(t, [0, r * 0.95, 0], r * 0.2, 7);
    });
  });
}

/** Pilgram's pulpit, about 1500: a basket like a flower on a slender foot, four church fathers leaning out of it, a stair winding round the pier */
function pulpit(k: InKit, x: number, d: number) {
  k.one('pulpit', () => {
    k.at(x, 0, AXIS + d, 0, () => {
      const R = 2.42, a0 = 1.12, a1 = -1.75, base = FLOOR, top = 2.62, N = 13;
      const P = (r: number, a: number, y: number): V3 => [Math.cos(a) * r, y, Math.sin(a) * r];
      const h = (u: number) => top + (base - top) * u;
      const A = (u: number) => a0 + (a1 - a0) * u;
      // steps, seen from the side as a zigzag
      for (let i = 0; i < N; i++) {
        const [u, v] = [i / N, (i + 1) / N], y = h(u), y1 = h(v);
        for (let q = 0; q < 2; q++) {
          const [a, b] = [A(u + ((v - u) * q) / 2), A(u + ((v - u) * (q + 1)) / 2)];
          k.quad(CARVED, P(1.1, a, y), P(R, a, y), P(R, b, y), P(1.1, b, y));
        }
        // The riser faces down the flight, towards decreasing angles.
        k.quad(CARVED, P(1.1, A(v), y1), P(1.1, A(v), y), P(R, A(v), y), P(R, A(v), y1));
        k.fine(() => k.tube(CARVED, [P(R + 0.03, A(u), y + 0.01), P(R + 0.03, A(v), y + 0.01), P(R + 0.03, A(v), y1 + 0.01)], 0.032, 6));
      }
      // the string that hides the ends of the steps, a roll along its foot
      k.net(CARVED, 72, 2, (i, j) => { const u = i / 72; return P(R + 0.012, A(u), Math.max(FLOOR, h(u) + (j / 2) * 0.62 - 0.42)); });
      k.net(CARVED, 72, 1, (i, j) => { const u = i / 72; return P(R + 0.012 - j * 0.1, A(u), Math.max(FLOOR, h(u) + 0.2)); });
      for (const [v, r] of [[-0.41, 0.042], [-0.33, 0.02], [0.19, 0.024]]) k.tube(CARVED, Array.from({ length: 73 }, (_, i) => P(R + 0.015, A(i / 72), Math.max(FLOOR - 0.05, h(i / 72) + v))), r, 10);
      // underside: small vaults between ribs, one under every other step
      const V = 9, under = (u: number, t: number, lift = 0.13): number => Math.max(FLOOR - 0.03, h(u) - 0.42 - 0.13 * Math.sin(t * Math.PI) + lift * Math.sin(t * Math.PI) * Math.abs(Math.sin(u * V * Math.PI)));
      k.net(CARVED, 12, 144, (i, j) => P(1.05 + (R - 1.05) * (i / 12), A(j / 144), under(j / 144, i / 12)), true);
      for (let i = 1; i < V; i++) k.tube(CARVED, Array.from({ length: 13 }, (_, j) => P(1.05 + (R - 1.05) * (j / 12), A(i / V), under(i / V, j / 12) - 0.012)), 0.03, 8);
      k.tube(CARVED, Array.from({ length: 145 }, (_, j) => P((1.05 + R) / 2, A(j / 144), under(j / 144, 0.5) - 0.006)), 0.022, 8);
      // balustrade: wheels of three and four bladders rolling down the stair
      const wheel = R;
      const Q = (s: number, v: number, out = 0): V3 => { const u = s / ((a0 - a1) * R); return P(wheel + out, A(u), h(u) + v); };
      const long = (a0 - a1) * R;
      for (const [v, r] of [[0.13, 0.055], [1.02, 0.075], [0.2, 0.03], [0.93, 0.03]]) k.tube(CARVED, Array.from({ length: 41 }, (_, i) => Q((i / 40) * long, v)), r, 8);
      const n = 9;
      k.either(() => {
        for (let i = 0; i < n; i++) {
          const c = ((i + 0.5) * long) / n, r = 0.32, m = 0.565, legs = i % 2 ? 4 : 3, spin = legs === 3 ? 1 : -1, roll = i * 0.55;
          // Undo the fall of the stair inside each roundel. Its rim stays circular in elevation.
          const wheelFace = (s: number, v: number, out: number) => Q(s, v + (s - c) * (top - base) / long, out);
          const arc = (e: (q: number) => number, a: (q: number) => number, q = 14): V2[] => Array.from({ length: q + 1 }, (_, j): V2 => [c + Math.cos(a(j / q)) * e(j / q), m + Math.sin(a(j / q)) * e(j / q)]);
          k.rib(CARVED, arc(() => r, (q) => q * TAU, 40), wheelFace, 0.062, 0.05);
          for (let q = 0; q < legs; q++) {
            // each spoke sets out from the hub, swings round and runs into the rim; between two of them lies a fish bladder with a cusp
            const t = (q * TAU) / legs + roll;
            k.rib(CARVED, arc((f) => r * f, (f) => t + spin * (1.15 * Math.sin(f * 1.7) - 0.25 * f)), wheelFace, 0.044, 0.042);
            // A pair of concave arcs meet in one cusp, with both heels let into the rim.
            for (const side of [-1, 1]) {
              const mid = t + spin * (0.91 + Math.PI / legs);
              const cusp = arc((f) => r * (0.56 + 0.44 * f ** 1.7), (f) => mid + side * (Math.PI / legs) * 0.81 * (1 - (1 - f) ** 2), 10);
              k.rib(CARVED, cusp, wheelFace, 0.034, 0.038);
            }
          }
          k.at(...Q(c, m), Math.atan2(Q(c, m)[0], Q(c, m)[2]), () => { for (const e of [-1, 1]) k.ball(CARVED, [0, 0, e * 0.03], [0.036, 0.036, 0.024], 8); });
          for (const e of [-1, 1]) for (const f of [-1, 1]) k.rib(CARVED, [[c + ((e * long) / n) * 0.5, m + f * 0.12], [c + ((e * long) / n) * 0.44, m + f * 0.24], [c + ((e * long) / n) * 0.3, m + f * 0.36]], Q, 0.03, 0.035);
          k.rib(CARVED, [[c + long / n / 2, 0.2], [c + long / n / 2, 0.93]], Q, 0.034, 0.045);
        }
        // The animals climb the cap of the rail. Both pairs of feet turn over its edges.
        for (let i = 0; i < n; i++) {
          const s = ((i + 0.39) * long) / n, lizard = i % 2 === 0;
          const at = (x: number, y: number, z: number): V3 => Q(s + x, 1.084 + y, z + 0.023 * Math.sin(14 * x + i));
          const neck = lizard ? -0.115 : -0.071;
          const body = lizard ? 0.13 : 0.085;
          // A long tapering body or the toad's broad, humped back
          k.net(CARVED, 16, 12, (a, b) => {
            const t = (a / 16) * Math.PI, r = Math.sin(t), g = (b / 12) * TAU;
            return at(body * Math.cos(t), 0.021 + r * (0.012 + Math.cos(g) * (lizard ? 0.033 : 0.052)), r * Math.sin(g) * (lizard ? 0.037 : 0.058));
          });
          k.ball(CARVED, at(neck, 0.035, 0), [0.056, 0.031, lizard ? 0.038 : 0.054], 9);
          if (lizard) {
            const tail = (j: number) => at(0.074 + j * 0.029, 0.011 - 0.011 * j / 10, 0.035 * Math.sin(j * 0.54));
            for (let j = 0; j < 10; j++) k.limb(CARVED, tail(j), tail(j + 1), 0.024 - j * 0.002, 0.022 - j * 0.002, 7);
          }
          for (const side of [-1, 1]) {
            k.ball(CARVED, at(neck - 0.017, 0.055, side * (lizard ? 0.022 : 0.034)), 0.011, 7);
            for (const leg of [-1, 1]) {
              const x = leg * body * 0.53, r = leg > 0 && !lizard ? 0.033 : 0.017;
              const knee = at(x - 0.036 * leg, 0.023, side * 0.071), ankle = at(x + 0.015 * leg, -0.024, side * 0.083);
              k.limb(CARVED, at(x, 0.031, side * 0.02), knee, r, 0.016, 8);
              k.limb(CARVED, knee, ankle, 0.016, 0.009, 7);
              for (const toe of [-1, 0, 1]) k.limb(CARVED, ankle, at(x + toe * 0.018, -0.048, side * 0.07), 0.005, 0.003, 5);
            }
          }
        }
      }, () => { for (let i = 0; i < n; i++) { const c = ((i + 0.5) * long) / n; k.tube(CARVED, circle(10, (a) => Q(c + Math.cos(a) * 0.35, 0.565 + Math.sin(a) * 0.35)), 0.04, 4); k.tube(CARVED, [Q(c - 0.35, 0.565), Q(c + 0.35, 0.565)], 0.03, 3); k.tube(CARVED, [Q(c, 0.2), Q(c, 0.93)], 0.03, 3); } });
      // wall under the stair on the inner side, and the man at the window
      k.at(...P(R - 0.1, -0.1, 0), Math.PI / 2 + 0.1, () => {
        // The scan includes its window frame, 0.532 × 0.78 m. Leave
        // the reveal open all the way back to the dark wall. Its front
        // moulding stands 28 mm proud of the surrounding masonry.
        const back = -0.36;
        k.box(CARVED, -0.55, 0.55, FLOOR, 1.36, -0.9, back);
        k.box('plain:#191510', -0.30, 0.30, 0.51, 1.36, back, back + 0.012);
        // A narrow rebate at the front seats the frame. Behind it the
        // opening widens so the carving clears the stone on every side.
        for (const [z0, z1, w, low, high] of [[back, -0.012, 0.30, 0.51, 1.356], [-0.012, 0, 0.266, 0.55, 1.33]]) {
          for (const s of [-1, 1]) k.box(CARVED, s < 0 ? -0.55 : w, s < 0 ? -w : 0.55, FLOOR, 1.36, z0, z1);
          k.box(CARVED, -w, w, FLOOR, low, z0, z1);
          if (high < 1.36) k.box(CARVED, -w, w, high, 1.36, z0, z1);
        }
        k.stand('gazer', 0, 0.55, 0, 0.78, 0, CARVED);
      });
      // the basket
      const c = P(2.35, 1.72, 0), y = 2.62, r = 0.98;
      k.at(c[0], 0, c[2], 0, () => {
        // "Vienna - Cathedral" by MatthiasKabel and "Stephansdom Kanzelkorb" by Uoaei1, Commons: six-sided; the fathers are modelled after Derschueler's photographs
        const T = 1.27, ap = 0.93, w = ap * Math.tan(Math.PI / 6), a0 = (327 * Math.PI) / 180;
        const hex = (r: number): V2[] => Array.from({ length: 6 }, (_, i): V2 => [(Math.cos(a0 + ((i + 0.5) * TAU) / 6) * r) / Math.cos(Math.PI / 6), (Math.sin(a0 + ((i + 0.5) * TAU) / 6) * r) / Math.cos(Math.PI / 6)]);
        k.deck(CARVED, hex(ap - 0.02), y);
        k.net(CARVED, 24, 14, (i, j) => { const v = j / 14, r = foot(v, ap) - 0.13; return [Math.cos((i / 24) * TAU) * r, y - 0.2 - v * 0.98, Math.sin((i / 24) * TAU) * r]; }, true);
        for (let i = 0; i < 6; i++) {
          const a = a0 + (i * TAU) / 6;
          k.at(Math.cos(a) * ap, 0, Math.sin(a) * ap, Math.PI / 2 - a, () => {
            const father = [undefined, 'ambrose', 'gregory', 'jerome', 'augustine'][i];
            // the way in from the stair is open
            if (i) {
              k.box(CARVED, -w, w, y, y + T, -0.14, -0.07);
              k.mould(CARVED, [[-w - 0.02, -0.02], [w + 0.02, -0.02]], [[-0.1, y + T - 0.1], [0.02, y + T - 0.06], [0.05, y + T - 0.02], [0.03, y + T], [0.09, y + T + 0.03], [0.12, y + T + 0.08], [0.1, y + T + 0.12], [-0.12, y + T + 0.13]]);
              crest(k, CARVED, 0, y + T + 0.12, 0.05, w * 0.92, 0.09, 0.03);
            }
            if (father) {
              k.stand(father, 0, y + 0.015, -0.09, 1.25, 0, CARVED, 0, { back: 0 });
              k.again('pulpit father canopy', () => {
                // Three projecting gables over each reader. Behind their cusps the stone is cut right through.
                k.fine(() => {
                  // Tie the outer canopy back to the hanging bosses on the inner arch.
                  for (const q of [-1, 1]) {
                    const boss: V3 = [q * 0.254, y + 1.028, 0.058];
                    k.rib(CARVED, [[0.254, 1.028], [0.244, 1.10], [0.20, 1.149], [0.165, 1.18]], (u, v, z) => [q * u, y + v, 0.058 + z + (v - 1.028) * 0.48], 0.042, 0.042);
                    for (let j = 0; j < 6; j++) crocket(k, boss, j * TAU / 6, 0.056);
                  }
                  for (const bay of [-1, 0, 1]) {
                    const cx = bay * 0.33, rise = bay ? 0.265 : 0.385;
                    const arch = (u: number, v: number, out: number): V3 => [cx + u, y + T - 0.09 + v * rise, 0.22 + out - Math.abs(u) * 0.43 - Math.abs(cx + u) * 0.15];
                    for (const q of [-1, 1]) {
                      const path: V2[] = [[0.165, 0], [0.16, 0.21], [0.146, 0.39], [0.118, 0.53], [0.072, 0.68], [0.025, 0.85], [0, 1]];
                      const side = (p: V2[]): V2[] => p.map(([u, v]) => [u * q, v]);
                      k.rib(CARVED, side(path), arch, 0.034, 0.037);
                      k.rib(CARVED, side(path.map(([u, v]): V2 => [u * 0.84, v * 0.84])), arch, 0.015, 0.022);
                      k.rib(CARVED, side([[0.164, 0], [0.121, 0.15], [0.065, 0.19], [0.035, 0.26], [0, 0.43]]), arch, 0.021, 0.024);
                      k.rib(CARVED, side([[0.135, 0.32], [0.113, 0.26], [0.081, 0.24], [0.049, 0.31], [0.043, 0.49], [0, 0.63]]), arch, 0.013, 0.016);
                      for (const [u, v] of path.slice(2, 6)) crocket(k, arch(q * u, v, 0.013), q * 0.97, 0.069);
                      const spring = arch(q * 0.165, 0, 0);
                      k.tube(CARVED, [spring, arch(q * 0.165, 0.05, -0.15)], 0.024, 8);
                      if (q > 0 || bay === -1) k.ball(CARVED, spring, 0.033, 8);
                    }
                    k.rib(CARVED, [[0, 0.28], [0, 1.17]], arch, 0.023, 0.031);
                    k.bud(CARVED, ...arch(0, 1.1, 0), 0.083);
                  }
                });
                const ledge: V2[] = [[-w - 0.03, 0.03], [-0.05, 0.36], [0.05, 0.36], [w + 0.03, 0.03]];
                k.mould(CARVED, ledge, [[-0.42, y - 0.34], [-0.2, y - 0.3], [-0.15, y - 0.27], [-0.14, y - 0.24], [-0.2, y - 0.2], [-0.11, y - 0.155], [-0.07, y - 0.13], [-0.06, y - 0.1], [-0.12, y - 0.065], [-0.02, y - 0.025], [0.015, y], [0.02, y + 0.03], [-0.03, y + 0.05]]);
                k.deck(CARVED, ledge, y + 0.045);
              });
            } else k.mould(CARVED, [[-w - 0.03, 0.02], [w + 0.03, 0.02]], [[-0.2, y - 0.3], [-0.04, y - 0.2], [-0.08, y - 0.14], [0.02, y - 0.05], [0.04, y], [0.03, y + 0.04], [-0.1, y + 0.05]]);
            if (i === 5) k.bars(CARVED, [{ p: outline({ x: 0, y: y + 0.12, w: w * 1.5, h: 1.0, top: 'gothic' }), w: 0.06, d: 0.06 }], 0, 0, -0.07);
            // under it hangs openwork: an ogee between two corners, fish bladders in it, leaves curling off its back
            k.again('pulpit underside', () => {
              const S = (u: number, v: number, out: number): V3 => { const r = foot(v, ap); return [(u * r) / ap, y - 0.2 - v * 0.98, r - ap + out]; };
              const ogee: V2[] = [[1, 0.8], [0.86, 0.735], [0.7, 0.65], [0.55, 0.54], [0.42, 0.42], [0.3, 0.32], [0.18, 0.225], [0.09, 0.14], [0.03, 0.06], [0, -0.02]].map(([u, v]): V2 => [u * w, v]);
              const loop = (x: number, v: number, r: number, turn: number, bend = 0.5): V2[] => Array.from({ length: 27 }, (_, q): V2 => {
                // a bladder: round at one end, drawn out to a bent tip at the other
                const g = (q / 26) * TAU, e = Math.max(0, -Math.cos(g)), [p, o] = [Math.cos(g) * r * (1 + 1.15 * e * e), Math.sin(g) * r * (0.78 - 0.5 * e) + bend * r * e * e];
                return [x + p * Math.cos(turn) - o * Math.sin(turn), v + p * Math.sin(turn) + o * Math.cos(turn)];
              });
              const mirror = (l: V2[], q: number): V2[] => l.map(([u, v]) => [u * q, v]);
              for (const q of [-1, 1]) {
                k.rib(CARVED, mirror(ogee, q), S, 0.07, 0.075);
                k.rib(CARVED, mirror(ogee, q).map(([u, v]): V2 => [u * 0.84, v * 0.9 + 0.11]), S, 0.03, 0.05);
                k.rib(CARVED, mirror(loop(w * 0.235, 0.56, 0.085, -1.2), q), S, 0.034, 0.045);
                k.rib(CARVED, mirror(loop(w * 0.6, 0.8, 0.07, 0.35), q), S, 0.03, 0.042);
                k.rib(CARVED, mirror(loop(w * 0.66, 0.36, 0.088, 0.9), q), S, 0.034, 0.045);
                k.rib(CARVED, mirror(loop(w * 0.34, 0.13, 0.06, 0.2), q), S, 0.028, 0.04);
                k.rib(CARVED, mirror(loop(w * 0.84, 0.12, 0.06, 1.9, -0.5), q), S, 0.028, 0.04);
                k.rib(CARVED, mirror([[1, 0.8], [0.82, 0.87], [0.62, 0.95], [0.4, 0.95], [0.2, 0.88], [0, 0.78]].map(([u, v]): V2 => [u * w, v]), q), S, 0.05, 0.055);
                // the arch crosses its neighbour and goes on a little
                k.rib(CARVED, mirror([[1, 0], [0.99, 0.3], [1, 0.6], [1, 0.98]].map(([u, v]): V2 => [u * w, v]), q), S, 0.055, 0.075);
                k.fine(() => {
                  // A branch twists out from behind the moulding and splits into two sprays.
                  const branch = (u: number, v: number, out: number) => S(u * q, v, out);
                  k.tube(CARVED, ogee.map(([u, v], j) => branch(u, v, 0.047 + 0.018 * Math.sin(j * 1.6))), 0.016, 7);
                  for (const [u, v] of [ogee[1], ogee[3], ogee[5], ogee[7]]) {
                    const root = branch(u, v, 0.05), fork = branch(u + 0.05, v - 0.043, 0.089);
                    k.tube(CARVED, [root, fork, branch(u + 0.09, v - 0.1, 0.093)], 0.013, 7);
                    crocket(k, root, q * 0.82, 0.09);
                    crocket(k, fork, q * 1.55, 0.076);
                    crocket(k, fork, -q * 0.17, 0.079);
                  }
                });
              }
              blossom(k, CARVED, S(0, -0.02, 0.11), 0.085);
              blossom(k, CARVED, S(0, 0.79, 0.06), 0.055);
            });
          });
          const e = a + TAU / 12, R = ap / Math.cos(Math.PI / 6);
          k.at(Math.cos(e) * R, 0, Math.sin(e) * R, Math.PI / 2 - e, () => {
            // a corner: slim shafts one before the other, a saint half-way up under a spire
            k.again('pulpit corner', () => {
              k.lathe(CARVED, [[0.03, y - 0.42], [0.05, y - 0.36], [0.045, y - 0.3], [0.09, y - 0.2], [0.1, y - 0.14], [0.07, y - 0.08], [0.055, y + 0.02], [0.05, y + 0.3], [0.04, y + 0.34], [0.036, y + T], [0.075, y + T + 0.04], [0.05, y + T + 0.13]], 0, 0.02, 9);
              for (const q of [-1, 1]) k.lathe(CARVED, [[0.03, y], [0.03, y + 0.06], [0.02, y + 0.1], [0.018, y + T - 0.1], [0.03, y + T - 0.04]], q * 0.075, 0.015, 8);
              blossom(k, CARVED, [0, y - 0.13, 0.06], 0.1);
              k.lathe(CARVED, [[0.01, y + 0.24], [0.04, y + 0.28], [0.035, y + 0.32], [0.065, y + 0.37], [0.065, y + 0.4]], 0, 0.1, 8);
              k.fine(() => { for (const q of [-1, 1]) k.limb(CARVED, [q * 0.075, y + 0.4, 0.14], [q * 0.075, y + 0.86, 0.14], 0.007, 0.007, 6); k.pinnacle(CARVED, 0, y + 0.85, 0.1, 0.5, 0.15, 0, 6, 0.16); });
            });
            k.stand(i % 2 ? 'dom-heilige-buch' : 'dom-heilige-schwert', 0, y + 0.4, 0.1, 0.42, 0, CARVED, 0, { back: 0.045 });
          });
        }
        // foot: six bundles of slim shafts on pedestals round a core, a saint before each under a canopy with a spire
        k.lathe(CARVED, [[0.78, FLOOR], [0.78, 0.1], [0.73, 0.14], [0.73, 0.2], [0.6, 0.27], [0.56, 0.3], [0.3, 0.42], [0.22, 0.5], [0.19, 0.6], [0.17, 1.5], [0.24, 1.62], [0.3, 1.75]], 0, 0, 6, [1, 1], -a0);
        for (let i = 0; i < 6; i++) {
          const e = a0 + ((i + 0.5) * TAU) / 6;
          k.at(Math.cos(e) * 0.4, 0, Math.sin(e) * 0.4, Math.PI / 2 - e, () => {
            k.again('pulpit foot bundle', () => {
              k.lathe(CARVED, [[0.17, 0.12], [0.17, 0.22], [0.14, 0.26], [0.13, 0.3], [0.13, 0.62], [0.16, 0.66], [0.16, 0.69], [0.1, 0.76]], 0, 0, 8);
              for (const [x, z, r] of [[0, 0, 0.05], [-0.07, 0.03, 0.026], [0.07, 0.03, 0.026], [-0.05, -0.06, 0.024], [0.05, -0.06, 0.024]]) k.lathe(CARVED, [[r * 1.7, 0.72], [r * 1.7, 0.78], [r * 1.15, 0.83], [r, 0.87], [r, 1.5], [r * 1.5, 1.56], [r * 1.6, 1.66]], x, z, 9);
              blossom(k, CARVED, [0, 1.6, 0.02], 0.12);
              k.lathe(CARVED, [[0.01, 0.78], [0.05, 0.84], [0.045, 0.88], [0.085, 0.94], [0.085, 0.97]], 0, 0.11, 8);
              k.fine(() => { for (const q of [-1, 1]) k.limb(CARVED, [q * 0.085, 0.95, 0.17], [q * 0.085, 1.48, 0.17], 0.008, 0.008, 6); k.pinnacle(CARVED, 0, 1.46, 0.12, 0.62, 0.17, 0, 7, 0.14); });
            });
            k.stand(['dom-heilige-buch', 'dom-heilige-heilige', 'dom-heilige-koenig'][i % 3], 0, 0.97, 0.12, 0.46, 0, CARVED, 0, { back: 0.05 });
          });
          k.at(Math.cos(e + TAU / 12) * 0.36, 0, Math.sin(e + TAU / 12) * 0.36, Math.PI / 2 - e - TAU / 12, () => k.again('pulpit foot gablet', () => k.fine(() => { k.bars(CARVED, [{ p: [[-0.17, 1.1], [-0.12, 1.24], [0, 1.4], [0.12, 1.24], [0.17, 1.1]], w: 0.035, d: 0.05 }], 0, 0, 0); k.bud(CARVED, 0, 1.43, 0.03, 0.08); })));
        }
      });
      k.light([c[0] + 1.6, 6.6, c[2] + 4.4], [1, 0.86, 0.68], 90, [c[0], 2.7, c[2]], 0.93);
      // black railing round it
      const ring: V2[] = Array.from({ length: 11 }, (_, i): V2 => { const a = -2.5 + (i * 5.3) / 10; const q = i > 6 ? 3.72 : 3.45; return [Math.cos(a) * q, Math.sin(a) * q]; });
      for (let i = 0; i + 1 < ring.length; i++) rail(k, ring[i], ring[i + 1], 1.12);
      k.solid(ring);
    });
  });
}
/** wrought-iron railing with scrolls between two points of the plan */
function rail(k: InKit, a: V2, b: V2, h: number, spikes = false) {
  k.one('rail', () => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    k.at((a[0] + b[0]) / 2, FLOOR, (a[1] + b[1]) / 2, Math.atan2(-(b[1] - a[1]), b[0] - a[0]), () => {
      for (const s of [-1, 1]) { k.box(IRON, (s * l) / 2 - 0.018, (s * l) / 2 + 0.018, 0, h + 0.05, -0.018, 0.018); k.ball(IRON, [(s * l) / 2, h + 0.08, 0], 0.035, 7); }
      k.box(IRON, -l / 2, l / 2, h - 0.03, h, -0.022, 0.022);
      for (const v of [0.12, h * 0.82]) k.box(IRON, -l / 2, l / 2, v, v + 0.02, -0.01, 0.01);
      const n = Math.max(2, Math.round(l / 0.36)), w = l / n;
      k.either(() => {
        for (let i = 0; i < n; i++) {
          const c = -l / 2 + (i + 0.5) * w;
          if (i) k.box(IRON, c - w / 2 - 0.007, c - w / 2 + 0.007, 0.12, h, -0.007, 0.007);
          k.at(c, 0, 0, 0, () => k.again(`rail bay ${w.toFixed(3)} ${h.toFixed(2)} ${spikes ? 1 : 0}`, () => {
            for (const s of [-1, 1]) for (const v of [-1, 1]) k.tube(IRON, Array.from({ length: 15 }, (_, q): V3 => { const t = (q / 14) * 4.4, r = w * 0.24 * (1 - 0.62 * (q / 14)); return [s * (w * 0.23 - Math.cos(t) * r * 0.9), h * 0.47 + v * (0.07 + w * 0.3 + Math.sin(t) * r * 1.1), 0]; }), 0.0065, 4);
            k.tube(IRON, circle(20, (t) => [Math.cos(t) * w * 0.17, h * 0.47 + Math.sin(t) * w * 0.17, 0]), 0.006, 4);
            for (const s of [-1, 1]) k.tube(IRON, circle(8, (t) => [s * w * 0.25 + Math.cos(t) * 0.05, h * 0.9 + Math.sin(t) * 0.05, 0]), 0.005, 4);
            if (spikes) k.lathe(IRON, [[0.012, h], [0.018, h + 0.06], [0.0, h + 0.18]], 0, 0, 5);
          }));
        }
      }, () => { if (k.which === 'mid') for (let i = 0; i < n; i++) k.quad(IRON, [-l / 2 + (i + 0.4) * w, 0.12, 0], [-l / 2 + (i + 0.6) * w, 0.12, 0], [-l / 2 + (i + 0.6) * w, h, 0], [-l / 2 + (i + 0.4) * w, h, 0]); });
    });
  });
}
/** tall grille between two points, bars and a crest of scrolls and flowers */
function grille(k: InKit, a: V2, b: V2, h: number, block = true) {
  k.one('grille', () => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    k.at((a[0] + b[0]) / 2, FLOOR, (a[1] + b[1]) / 2, Math.atan2(-(b[1] - a[1]), b[0] - a[0]), () => {
      for (const s of [-1, 1]) k.box(IRON, (s * l) / 2 - 0.03, (s * l) / 2 + 0.03, 0, h + 0.1, -0.03, 0.03);
      for (const v of [0.1, 0.95, h - 0.25, h]) k.box(IRON, -l / 2, l / 2, v, v + 0.035, -0.016, 0.016);
      const n = Math.max(2, Math.round(l / 0.13)), w = l / n;
      k.either(() => {
        for (let i = 1; i < n; i++) { k.box(IRON, -l / 2 + i * w - 0.008, -l / 2 + i * w + 0.008, 0.05, h, -0.008, 0.008); k.lathe(IRON, [[0.008, h], [0.02, h + 0.05], [0, h + 0.16]], -l / 2 + i * w, 0, 5); }
        const m = Math.max(1, Math.round(l / 0.42)), g = l / m;
        for (let i = 0; i < m; i++) {
          const c = -l / 2 + (i + 0.5) * g;
          k.at(c, 0, 0, 0, () => k.again(`grille crest ${g.toFixed(3)} ${h.toFixed(2)}`, () => {
            for (const s of [-1, 1]) {
              k.tube(IRON, Array.from({ length: 15 }, (_, q): V3 => { const t = (q / 14) * 5, r = g * 0.24 * (1 - 0.6 * (q / 14)); return [s * (g * 0.24 - Math.cos(t) * r), h + 0.15 + Math.sin(t) * r + 0.06, 0]; }), 0.009, 4);
              k.tube(IRON, circle(24, (t) => [s * g * 0.24 + Math.cos(t) * 0.07, h - 0.11 + Math.sin(t) * 0.07, 0]), 0.007, 4);
            }
            k.at(0, h + 0.28, 0, 0, () => k.finial(IRON, 0, 0, 0, 0.22));
          }));
        }
      }, () => { const m = k.which === 'mid' ? n / 2 : n / 6; for (let i = 0.5; i < m; i++) { const x = -l / 2 + (i * l) / m; k.quad(IRON, [x - 0.012, 0, 0], [x + 0.012, 0, 0], [x + 0.012, h, 0], [x - 0.012, h, 0]); k.quad(IRON, [x + 0.012, 0, 0], [x - 0.012, 0, 0], [x - 0.012, h, 0], [x + 0.012, h, 0]); } });
      if (block) k.block(-l / 2, l / 2, -0.08, 0.08);
    });
  });
}

// ---------------------------------------------------------------- organs

/** pipe of tin with its mouth, h tall */
function pipe(k: InKit, x: number, y: number, z: number, r: number, h: number, t: Tint) {
  k.either(() => {
    k.lathe(t, [[r * 0.25, y], [r * 0.9, y + r * 4], [r, y + r * 4.4], [r, y + h], [r * 0.8, y + h], [r * 0.8, y + h - 0.05]], x, z, Math.min(14, 8 + Math.round(r * 60)));
    k.slab('iron:#15130f', [[x - r * 0.55, y + r * 4.5], [x + r * 0.55, y + r * 4.5], [x + r * 0.45, y + r * 5.2], [x - r * 0.45, y + r * 5.2]], z + r * 0.72, z + r * 0.98);
    k.slab(t, [[x - r * 0.62, y + r * 5.15], [x + r * 0.62, y + r * 5.15], [x, y + r * 7.6]], z + r * 0.7, z + r * 1.05);
  }, () => k.lathe(t, [[r * 0.3, y], [r, y + r * 4], [r, y + h]], x, z, k.which === 'mid' ? 6 : 4));
}
/** great organ on the west gallery: dark pipes rising to both sides of the window, a wooden case under them, the small one on the parapet */
function organ(k: InKit) {
  k.one('organ', () => {
    const deck = 8.6, TIN: Tint = 'silver:#5d5e60', BRIGHT: Tint = 'silver:#8d8f92';
    k.at(-26.6, 0, AXIS, Math.PI / 2, () => {
      k.box(WALNUT, -4.9, 4.9, deck, deck + 2.5, -1.4, 0.35);
      k.mould(WALNUT, [[-4.9, 0.35], [4.9, 0.35]], [[0, deck + 2.2], [0.08, deck + 2.3], [0.14, deck + 2.45], [0.14, deck + 2.55], [0, deck + 2.58]]);
      k.fine(() => { for (let i = 0; i < 14; i++) k.bars(OAK, [{ p: [[-4.75 + i * 0.68, deck + 0.3], [-4.18 + i * 0.68, deck + 0.3], [-4.18 + i * 0.68, deck + 1.95], [-4.75 + i * 0.68, deck + 1.95], [-4.75 + i * 0.68, deck + 0.3]], w: 0.06, d: 0.05 }], 0, 0, 0.35); });
      // flats of pipes; the tall ones stand outside
      const n = 46;
      for (let i = 0; i < n; i++) {
        const u = (i / (n - 1)) * 2 - 1, a = Math.abs(u), step = Math.floor(a * 6) / 6, h = 1.7 + step ** 1.4 * 7.3 + ((a * 6) % 1) * -0.55 + 0.3;
        pipe(k, u * 4.72, deck + 2.58, 0.06 + 0.1 * (i % 2), 0.055 + step * 0.045, h, i % 2 ? TIN : BRIGHT);
        if (i % 2) pipe(k, u * 4.6, deck + 2.58, -0.7, 0.07 + step * 0.04, h + 1.1, TIN);
      }
      // trumpets pointing into the nave
      for (let i = 0; i < 17; i++) { const x = -2.6 + i * 0.325; k.at(x, deck + 2.36, 0.4, 0, () => { k.limb(BRIGHT, [0, 0, -0.1], [0, 0.03 + 0.02 * Math.abs(i - 8), 1.0 + 0.05 * (8 - Math.abs(i - 8))], 0.014, 0.05, 9); }); }
    });
    k.at(-20.62, 0, AXIS, Math.PI / 2, () => {
      k.box(WALNUT, -1.35, 1.35, deck + 0.15, deck + 1.55, -0.85, 0.55);
      k.box(OAK, -1.45, 1.45, deck + 1.5, deck + 1.62, -0.9, 0.62);
      for (let i = 0; i < 25; i++) { const u = (i / 24) * 2 - 1; pipe(k, u * 1.26, deck + 1.62, 0.4 - 0.12 * Math.abs(u), 0.036, 2.7 - 1.7 * Math.abs(u) ** 0.8 + 0.1 * (i % 2), i % 2 ? TIN : BRIGHT); }
      for (const s of [-1, 1]) k.box(WALNUT, s * 1.36, s * 1.46, deck + 1.6, deck + 2.8, -0.5, 0.5);
    });
    for (const s of [-1, 1]) k.light([-21.2, deck + 1.9, AXIS + s * 3.6], WARM, 26);
  });
}
/** Pilgram's organ foot of 1513: ribs growing out of a window with his portrait, a balcony on them */
function organFoot(k: InKit, x: number) {
  k.one('organ foot', () => {
    against(k, -1, WALL, () => k.at(x, 0, 0.04, 0, () => {
      const y = 5.1, top = 8.6, R = 1.75, n = 5;
      const plan = Array.from({ length: n + 1 }, (_, i): V2 => { const a = Math.PI - (i / n) * Math.PI; return [Math.cos(a) * R * 1.12, Math.max(0, Math.sin(a)) * R]; });
      const rib = (a: V2, b: number) => Array.from({ length: 13 }, (_, i): V3 => { const u = i / 12, e = u ** 1.9; return [a[0] * (0.12 + 0.88 * e) + Math.sin(u * Math.PI) * b, y + 0.35 + (top - y - 0.35) * u ** 0.72, 0.12 + a[1] * e]; });
      plan.forEach((p, i) => { k.tube(CARVED, rib(p, 0), 0.07, 8); if (i < n) for (const s of [-1, 1]) k.fine(() => k.tube(CARVED, rib([(p[0] + plan[i + 1][0]) / 2, (p[1] + plan[i + 1][1]) / 2], s * 0.22), 0.045, 6)); });
      k.net(DEEPER, 12, 14, (i, j) => { const q = (j / 14) * n, m = Math.min(n - 1, Math.floor(q)), f = q - m; const p: V2 = [plan[m][0] + (plan[m + 1][0] - plan[m][0]) * f, plan[m][1] + (plan[m + 1][1] - plan[m][1]) * f]; const v = rib(p, 0)[i]; return [v[0] * 0.95, v[1] + 0.03, v[2] * 0.95 - 0.04]; }, false);
      k.mould(CARVED, plan, [[-0.06, top - 0.14], [0.06, top - 0.1], [0.12, top], [0.12, top + 0.1], [0.02, top + 0.16]]);
      k.deck(CARVED, plan, top + 0.05);
      k.edges(plan, false, (l) => k.parapet(-l / 2, l / 2, top + 0.12, 1.05, 0, CARVED, 0.6));
      // window with the builder, the date under him
      k.box('plain:#574c40', -0.36, 0.36, y - 0.62, y + 0.3, -0.02, 0.03);
      k.bars(CARVED, [{ p: [[-0.38, y - 0.64], [0.38, y - 0.64], [0.38, y + 0.32], [-0.38, y + 0.32], [-0.38, y - 0.64]], w: 0.1, d: 0.2 }], 0, 0, 0);
      k.stand('dom-kopf-baertig', 0, y - 0.56, 0.12, 0.62, 0.1, 'plain:#a08a70', 0, { back: 0.08, wide: 0.3 });
      k.light([2.2, 3.4, 3.6], [1, 0.8, 0.55], 34, [0, 7, 0.6], 0.8);
    }));
  });
}

// ---------------------------------------------------------------- seats

/** oak pew from -hw to hw along x, its front toward +z */
function pew(k: InKit, hw: number, z: number) {
  k.one('pew', () => {
    k.at(0, FLOOR, z, 0, () => {
      k.again(`pew ${hw.toFixed(3)}`, () => {
        const side: V2[] = [[-0.36, 0], [0.42, 0], [0.42, 0.08], [0.3, 0.14], [0.27, 0.45], [0.36, 0.62], [0.32, 0.8], [0.14, 0.84], [-0.02, 0.62], [-0.12, 0.58], [-0.19, 0.95], [-0.27, 1.06], [-0.37, 1.02], [-0.36, 0.9]];
        for (const s of [-1, 1]) k.at(s * hw, 0, 0, -Math.PI / 2, () => {
          const [z0, z1] = s > 0 ? [-0.06, 0] : [0, 0.06];
          k.slab(OAK, side, z0, z1, true);
          // the aisle side: scrolls along the edge, a rosette, leaves, a sunk field; seen from the end the slab faces away
          k.fine(() => k.at(0, 0, s > 0 ? -0.06 : 0.06, s > 0 ? Math.PI : 0, () => {
            const e = s > 0 ? -1 : 1;
            k.volute(OAK, e * -0.27, 0.955, 0.075, 0, 0.022, -e, 2);
            k.volute(OAK, e * 0.215, 0.73, 0.085, 0, 0.022, e, 2);
            k.volute(OAK, e * 0.06, 0.2, 0.08, 0, 0.02, e, 1.8);
            k.tube(OAK, Array.from({ length: 12 }, (_, i): V3 => { const u = i / 11; return [e * (-0.2 + 0.35 * u), 0.93 - 0.42 * Math.sin(u * Math.PI * 0.55) + 0.14 * u * u, 0.004]; }), 0.011, 7);
            k.tube(OAK, Array.from({ length: 12 }, (_, i): V3 => { const u = i / 11; return [e * (0.23 - 0.12 * Math.sin(u * Math.PI)), 0.64 - 0.4 * u, 0.004]; }), 0.01, 7);
            for (let i = 0; i < 6; i++) { const a = (i * TAU) / 6; k.ball(WALNUT, [e * -0.13 + Math.sin(a) * 0.042, 0.36 + Math.cos(a) * 0.042, 0.004], [0.022, 0.022, 0.011], 8); }
            k.ball(WALNUT, [e * -0.13, 0.36, 0.008], [0.022, 0.022, 0.014], 9);
            k.tube(OAK, circle(28, (a) => [e * -0.13 + Math.sin(a) * 0.095, 0.36 + Math.cos(a) * 0.095, 0.003]), 0.009, 7);
            for (const [u, v, w, h, turn] of [[-0.13, 0.5, 0.1, 0.17, 0], [0.17, 0.42, 0.08, 0.13, 0.5]]) k.at(e * u, v, 0.002, 0, () => k.leaf(WALNUT, 0, 0, 0, w, h * (1 + 0 * turn), 0.022));
          }));
          k.mould(OAK, [[-0.37, s > 0 ? -0.06 : 0.06], [0.42, s > 0 ? -0.06 : 0.06]], [[0, 0], [0.012, 0], [0.012, 0.07], [0.004, 0.085], [0, 0.085]]);
        });
        k.box(WALNUT, -hw, hw, 0.44, 0.475, -0.24, 0.16);
        k.at(0, 0, 0, 0, () => { k.quad(WALNUT, [-hw, 0.5, -0.2], [hw, 0.5, -0.2], [hw, 0.98, -0.29], [-hw, 0.98, -0.29]); k.quad(WALNUT, [hw, 0.1, -0.23], [-hw, 0.1, -0.23], [-hw, 0.98, -0.32], [hw, 0.98, -0.32]); });
        k.box(OAK, -hw, hw, 0.96, 1.0, -0.36, -0.25);
        k.fine(() => {
          k.limb(OAK, [-hw, 1.0, -0.305], [hw, 1.0, -0.305], 0.03, 0.03, 12);
          // fields in the back, seen by those who kneel behind it; the back leans
          const n = Math.max(2, Math.round((2 * hw) / 0.62)), w = (2 * hw) / n, on = (x: number, v: number, d: number): V3 => [x, 0.2 + 0.56 * v, -0.23 - 0.0902 * ((0.1 + 0.56 * v) / 0.88) - d];
          for (let i = 0; i < n; i++) {
            const [a, b] = [-hw + i * w + 0.05, -hw + (i + 1) * w - 0.05], r = (e: number, d: number) => [on(a + e, e / 0.56, d), on(b - e, e / 0.56, d), on(b - e, 1 - e / 0.56, d), on(a + e, 1 - e / 0.56, d)];
            k.tube(OAK, [...r(0, 0.004), r(0, 0.004)[0]], 0.01, 7);
            const [p, q] = [r(0.03, 0.002), r(0.075, 0.014)];
            p.forEach((c, j) => { const t = (j + 1) % 4; k.quad(WALNUT, p[t], c, q[j], q[t]); });
            k.quad(WALNUT, q[1], q[0], q[3], q[2]);
          }
          k.box('cloth:#5b1f1b', -hw + 0.02, hw - 0.02, 0.235, 0.262, -0.71, -0.57);
        });
        k.box(OAK, -hw, hw, 0.84, 0.865, -0.56, -0.31);
        k.box(WALNUT, -hw, hw, 0.2, 0.235, -0.72, -0.56);
      });
      k.fine(() => { for (let i = 0; i < 2; i++) if (k.rnd() > 0.35) { const x = -hw + 0.4 + k.rnd() * (2 * hw - 0.8); k.box(k.rnd() > 0.5 ? 'cloth:#5b1f1b' : 'cloth:#23324a', x, x + 0.13, 0.866, 0.892, -0.52, -0.34); } });
    });
  });
}
/** stacking chair: a shell of bent plywood, screwed to a frame of steel tube */
function chair(k: InKit, x: number, z: number, turn: number) {
  k.one('chair', () => {
    k.at(x, FLOOR, z, turn, () => k.again('chair', () => {
      const W: Tint = 'wood:#7b4a26', EDGE: Tint = 'wood:#a8743f', STEEL: Tint = 'iron:#4b4a48';
      k.either(() => {
        // the shell from its front edge back and up
        const line: V2[] = [[0.215, 0.425], [0.205, 0.438], [0.16, 0.449], [0.08, 0.45], [0, 0.443], [-0.08, 0.44], [-0.135, 0.449], [-0.172, 0.475], [-0.194, 0.515], [-0.208, 0.565], [-0.22, 0.63], [-0.232, 0.7], [-0.243, 0.77], [-0.253, 0.83], [-0.257, 0.862]];
        const m = line.length - 1, n = 12, thick = 0.0055;
        const half_ = (v: number) => (v < 0.45 ? 0.212 - 0.024 * Math.max(0, (v - 0.25) / 0.2) : 0.188 + 0.02 * Math.sin(Math.min(1, (v - 0.45) / 0.4) * Math.PI * 0.5)) * (1 - 0.32 * Math.max(0, (v - 0.9) / 0.1) ** 2.4) * (1 - 0.18 * Math.max(0, (0.07 - v) / 0.07) ** 2);
        const on = (u: number, j: number, side: number): V3 => {
          const v = j / m, a = line[Math.max(0, j - 1)], b = line[Math.min(m, j + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), w = half_(v);
          // hollow for whoever sits, more in the back
          const dish = (v < 0.4 ? 0.013 : 0.03) * (u * u - 0.35) * Math.min(1, v * 6), nz = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l, d = dish + side * thick;
          return [u * w, line[j][1] + ny * d, line[j][0] + nz * d];
        };
        for (const e of [1, -1]) k.net(W, n, m, (i, j) => on(i / (n / 2) - 1, j, e), e < 0);
        // its edge, where the layers show
        const rim: V3[] = [];
        for (let j = 0; j <= m; j++) rim.push(on(1, j, 0));
        for (let i = n - 1; i > 0; i--) rim.push(on(i / (n / 2) - 1, m, 0));
        for (let j = m; j >= 0; j--) rim.push(on(-1, j, 0));
        for (let i = 1; i < n; i++) rim.push(on(i / (n / 2) - 1, 0, 0));
        k.tube(EDGE, [...rim, rim[0]], thick * 1.12, 6);
        for (const e of [-1, 1]) {
          const leg: V3[] = [[e * 0.225, 0.012, 0.235], [e * 0.208, 0.2, 0.208], [e * 0.193, 0.385, 0.178], [e * 0.19, 0.412, 0.168], [e * 0.187, 0.425, 0.145], [e * 0.186, 0.427, 0.1], [e * 0.186, 0.424, 0], [e * 0.186, 0.424, -0.09], [e * 0.187, 0.42, -0.125], [e * 0.189, 0.405, -0.15], [e * 0.193, 0.38, -0.165], [e * 0.21, 0.19, -0.215], [e * 0.228, 0.012, -0.262]];
          k.tube(STEEL, leg, 0.0105, 9);
          for (const q of [leg[0], leg[leg.length - 1]]) k.lathe('iron:#171716', [[0.0165, 0], [0.0175, 0.004], [0.0165, 0.03], [0.012, 0.034], [0, 0.034]], q[0], q[2], 10);
          for (const v of [0.09, -0.07]) k.ball(STEEL, [e * 0.15, 0.449, v], [0.008, 0.003, 0.008], 8);
          for (const v of [0.665, 0.8]) k.ball(STEEL, [e * 0.1, v, v < 0.7 ? -0.222 : -0.246], [0.007, 0.007, 0.003], 8);
        }
        for (const v of [0.1, -0.08]) k.limb(STEEL, [-0.186, 0.424, v], [0.186, 0.424, v], 0.008, 0.008, 8);
        // hooks that hold the row together
        k.tube(STEEL, [[0.2, 0.4, 0.05], [0.236, 0.4, 0.05], [0.246, 0.392, 0.05], [0.246, 0.372, 0.05]], 0.005, 6);
      }, () => {
        k.quad(W, [-0.2, 0.44, 0.2], [0.2, 0.44, 0.2], [0.2, 0.46, -0.18], [-0.2, 0.46, -0.18]);
        k.quad(W, [-0.2, 0.48, -0.19], [0.2, 0.48, -0.19], [0.2, 0.86, -0.25], [-0.2, 0.86, -0.25]);
        k.quad(W, [0.2, 0.48, -0.2], [-0.2, 0.48, -0.2], [-0.2, 0.86, -0.26], [0.2, 0.86, -0.26]);
        if (k.which === 'mid') for (const s of [-1, 1]) for (const v of [-0.22, 0.18]) k.limb(STEEL, [s * 0.19, 0, v], [s * 0.18, 0.44, v * 0.8], 0.012, 0.012, 3);
      });
    }));
  });
}
/** What the aisles see of the stalls: frames and fields between flat pilasters, a cornice, tracery cut into the upper fields. In the plane z = 0. */
function stallBack(k: InKit, hw: number, n: number) {
  const m = Math.max(3, Math.round(n / 2)), w = (2 * hw) / m;
  k.mould(OAK, [[-hw, 0], [hw, 0]], [[0, 0], [0.07, 0], [0.07, 0.26], [0.05, 0.3], [0.03, 0.33], [0.012, 0.36], [0, 0.36]]);
  k.mould(OAK, [[-hw, 0], [hw, 0]], [[0, 1.74], [0.03, 1.76], [0.045, 1.8], [0.05, 1.86], [0.02, 1.9], [0, 1.92]]);
  k.mould(OAK, [[-hw, 0], [hw, 0]], [[0, 3.44], [0.02, 3.46], [0.03, 3.52], [0.03, 3.62], [0.06, 3.68], [0.1, 3.76], [0.12, 3.84], [0.12, 3.9], [0.09, 3.93], [0, 3.95]]);
  k.either(() => {
    for (let i = 0; i <= m; i++) {
      const x = Math.max(-hw + 0.08, Math.min(hw - 0.08, -hw + i * w));
      k.pilaster(WALNUT, x, 0.36, 1.74, 0.13, 0, 0.03, 'tuscan', OAK);
      k.pilaster(WALNUT, x, 1.92, 3.44, 0.13, 0, 0.03, 'corinth', OAK);
    }
    for (let i = 0; i < m; i++) {
      const a = -hw + i * w + (i ? 0.1 : 0.18), b = -hw + (i + 1) * w - (i < m - 1 ? 0.1 : 0.18), c = (a + b) / 2;
      field(k, OAK, a, c - 0.02, 0.44, 1.68, 0.002, 0.06);
      field(k, OAK, c + 0.02, b, 0.44, 1.68, 0.002, 0.06);
      field(k, OAK, a, b, 2.0, 3.38, 0.002, 0.07);
      // a round arch with a shell in its head laid on the field
      const r = Math.min(0.3, (b - a) * 0.3), y = 2.86;
      k.tube(WALNUT, [[c - r, 2.2, 0.026], ...circle(18, (e): V3 => [c - Math.cos(e) * r, y + Math.sin(e) * r, 0.026], 0, Math.PI), [c + r, 2.2, 0.026], [c - r, 2.2, 0.026]], 0.014, 7);
      for (let q = 0; q < 7; q++) { const e = ((q + 0.5) / 7) * Math.PI; k.limb(WALNUT, [c - Math.cos(e) * r * 0.16, y + Math.sin(e) * r * 0.16, 0.022], [c - Math.cos(e) * r * 0.86, y + Math.sin(e) * r * 0.86, 0.02], 0.008, r * 0.17, 7); }
      k.ball(WALNUT, [c, y + 0.01, 0.024], [r * 0.2, r * 0.2, 0.02], 10);
      k.at(c, 2.28, 0.018, 0, () => { for (const e of [-0.6, 0, 0.6]) k.at(Math.sin(e) * 0.05, 0, 0, 0, () => k.leaf(WALNUT, Math.sin(e) * 0.06, 0, 0, 0.13, 0.36 - Math.abs(e) * 0.14, 0.03)); });
      for (const e of [-1, 1]) for (const v of [3.24]) k.ball(WALNUT, [c + e * (r + 0.06), v, 0.02], [0.03, 0.03, 0.014], 9);
    }
  }, () => { for (let i = 0; i <= m; i++) k.box(WALNUT, -hw + i * w - (i ? 0.065 : 0), -hw + i * w + (i < m ? 0.065 : 0), 0.36, 3.44, 0, 0.03); });
}
/** carved stalls of the choir: a high back with busts on it, desks before both rows */
function stalls(k: InKit, x0: number, x1: number, s: number, y: number) {
  k.one('stalls', () => {
    k.at((x0 + x1) / 2, y, AXIS + s * 4.2, s > 0 ? Math.PI : 0, () => {
      const hw = (x1 - x0) / 2, n = Math.round((x1 - x0) / 0.86), w = (2 * hw) / n;
      k.again(`stalls ${hw.toFixed(3)} ${n}`, () => {
        k.box(DARKWOOD, -hw, hw, 0, 0.42, -0.42, 1.0);
        k.box(DARKWOOD, -hw, hw, 0, 0.18, 1.0, 2.5);
        k.box(OAK, -hw, hw, 0.42, 3.9, -0.42, -0.3);
        k.mould(OAK, [[-hw, -0.42], [-hw, -0.3], [hw, -0.3], [hw, -0.42]], [[0, 3.5], [0.1, 3.56], [0.12, 3.7], [0.3, 3.82], [0.34, 3.95], [0.38, 4.0], [0, 4.02]]);
        k.at(0, 0, -0.42, Math.PI, () => stallBack(k, hw, n));
        k.mould(OAK, [[-hw, -0.3], [hw, -0.3]], [[0, 1.68], [0.08, 1.74], [0.12, 1.86], [0, 1.9]]);
        for (const [floor, z, back] of [[0.42, -0.28, true], [0.18, 1.02, false]] as Array<[number, number, boolean]>) {
          for (let i = 0; i <= n; i++) {
            const x = -hw + i * w;
            k.at(x, floor, z, -Math.PI / 2, () => k.slab(OAK, [[0, 0], [0.5, 0], [0.46, 0.3], [0.38, 0.55], [0.52, 0.72], [0.5, 0.86], [0.36, 0.95], [0.1, 0.98], [0, 1.15]], -0.035, 0.035, true));
            if (back) {
              k.pilaster(WALNUT, x, 1.9, 3.52, 0.17, -0.3, 0.1, 'corinth', OAK);
              k.lathe(OAK, [[0.15, 3.99], [0.17, 4.02], [0.11, 4.08], [0.13, 4.14], [0.01, 4.145]], x, -0.17, 10);
            }
          }
          for (let i = 0; i < n; i++) {
            const c = -hw + (i + 0.5) * w;
            k.box(WALNUT, c - w / 2 + 0.04, c + w / 2 - 0.04, floor + 0.42, floor + 0.46, z + 0.04, z + 0.44);
            k.box(WALNUT, c - w / 2, c + w / 2, floor, floor + 1.12, z, z + 0.05);
            if (back) {
              k.bars(WALNUT, [{ p: [...outline({ x: c, y: 2.02, w: w * 0.52, h: 1.3, top: 'round' }), [c - w * 0.26, 2.02]], w: 0.06, d: 0.07 }], 0, 0, -0.3);
              k.fine(() => k.leaf(WALNUT, c, 3.36, -0.28, 0.3, 0.16, 0.06));
            }
          }
        }
        // desks, carved fronts
        for (const [floor, z] of [[0.18, 0.72], [0, 2.3]]) {
          k.box(OAK, -hw, hw, floor, floor + (z < 1 ? 1.22 : 1.02), z, z + 0.08);
          k.quad(WALNUT, [-hw, floor + (z < 1 ? 1.2 : 1.0), z + 0.12], [hw, floor + (z < 1 ? 1.2 : 1.0), z + 0.12], [hw, floor + (z < 1 ? 1.3 : 1.1), z - 0.22], [-hw, floor + (z < 1 ? 1.3 : 1.1), z - 0.22]);
          for (let i = 0; i < n; i++) k.bars(WALNUT, [{ p: [[-hw + i * w + 0.08, floor + 0.2], [-hw + (i + 1) * w - 0.08, floor + 0.2], [-hw + (i + 1) * w - 0.08, floor + 0.86], [-hw + i * w + 0.08, floor + 0.86], [-hw + i * w + 0.08, floor + 0.2]], w: 0.06, d: 0.05 }], 0, 0, z + 0.08);
        }
      });
      for (let i = 0; i <= n; i++) {
        const x = -hw + i * w;
        k.stand(['king', 'cleric', 'zuccone', 'virgin', 'veil', 'diadem'][(i * 5 + (s > 0 ? 2 : 0)) % 6], x, 4.14, -0.17, 0.46, 0, WALNUT, 0, { wide: 0.2 });
      }
      for (let i = 0; i < n; i++) {
        const c = -hw + (i + 0.5) * w;
        k.stand((i + (s > 0 ? 1 : 0)) % 2 ? 'prophet' : 'scroll', c, 2.04, -0.3, 1.1, 0, WALNUT, 0, { back: 0.02 });
      }
      for (let i = 1; i < 8; i += 2) k.light([-hw + (i * 2 * hw) / 8, 2.0, 0.6], WARM, 4);
      k.block(-hw, hw, -0.5, 2.45);
    });
  });
}

// ---------------------------------------------------------------- lamps

/** brass chandelier: a great ball at the foot, arms in three tiers, an eagle on top; the steel rope from the vault has gilt balls on it */
function chandelier(k: InKit, x: number, d: number, y: number, top: number, s = 1, arms = 8) {
  k.one('chandelier', () => {
    k.at(x, y, AXIS + d, 0, () => {
      k.limb('iron:#77726a', [0, 1.62 * s, 0], [0, top - y, 0], 0.009, 0.009, 7);
      for (let i = 1; i < 4; i++) k.ball(BRASS, [0, 1.62 * s + ((top - y - 1.62 * s) * i) / 4, 0], 0.075, 14);
      k.again(`chand body ${s}`, () => {
        k.lathe(BRASS, [[0.001, -0.5], [0.028, -0.485], [0.034, -0.46], [0.016, -0.43], [0.03, -0.41], [0.06, -0.395], [0.03, -0.37], [0.1, -0.345], [0.175, -0.28], [0.21, -0.19], [0.21, -0.13], [0.175, -0.04], [0.1, 0.025], [0.045, 0.045], [0.04, 0.07], [0.075, 0.09], [0.085, 0.115], [0.085, 0.2], [0.07, 0.22], [0.035, 0.25], [0.03, 0.3], [0.07, 0.36], [0.085, 0.42], [0.07, 0.48], [0.035, 0.52], [0.075, 0.55], [0.08, 0.58], [0.08, 0.65], [0.065, 0.67], [0.03, 0.7], [0.06, 0.77], [0.07, 0.83], [0.05, 0.9], [0.06, 0.93], [0.062, 1.0], [0.03, 1.03], [0.05, 1.1], [0.055, 1.14], [0.03, 1.19], [0.065, 1.21], [0.02, 1.24]].map(([r, h]): V2 => [r * s, h * s]), 0, 0, 28);
        // the eagle, wings open
        k.at(0, 1.24 * s, 0, 0, () => {
          k.ball(BRASS, [0, 0.13, 0], [0.05, 0.1, 0.045], 12); k.ball(BRASS, [0, 0.25, 0.01], [0.028, 0.034, 0.034], 10); k.limb(BRASS, [0, 0.245, 0.03], [0, 0.228, 0.072], 0.011, 0.002, 6);
          for (const e of [-1, 1]) {
            for (let i = 0; i < 7; i++) k.limb(BRASS, [e * 0.035, 0.18 - i * 0.012, -0.005], [e * (0.2 - i * 0.017), 0.36 - i * 0.052, -0.02], 0.016, 0.006, 6);
            k.limb(BRASS, [e * 0.02, 0.06, 0.01], [e * 0.03, 0, 0.02], 0.014, 0.008, 6);
            for (let i = 0; i < 3; i++) k.limb(BRASS, [0, 0.05, -0.02], [e * i * 0.022, -0.05, -0.05], 0.014, 0.008, 6);
          }
          k.tube(BRASS, circle(16, (a) => [Math.cos(a) * 0.04, 0.35 + Math.sin(a) * 0.04, 0]), 0.008, 6);
          k.limb(BRASS, [0, 0.27, 0], [0, 0.31, 0], 0.008);
          k.limb(BRASS, [0, 0.38, 0], [0, 0.42, 0], 0.01);
        }, s);
      });
      for (const [n, h, r, turn] of [[arms, 0.16, 0.86, 0], [arms, 0.615, 0.66, Math.PI / arms], [Math.max(5, arms - 3), 0.965, 0.44, 0.3]]) k.ring(n, 0, () => {
        const p = (u: number): V3 => [0, (h - 0.17 * Math.sin(u * Math.PI * 1.18) * (0.6 + 0.4 * r) + 0.13 * u ** 2.4) * s, (0.07 + r * (u - 0.07 * Math.sin(u * Math.PI * 2))) * s];
        const e = p(1);
        k.again(`chand arm ${s} ${h} ${r}`, () => {
          // a swung S: down from the stem, out, up to the pan, its beginning rolled in
          const curl = (c: V3, q: number, from: number, turns: number, w: number) => k.tube(BRASS, Array.from({ length: 22 }, (_, i): V3 => { const u = i / 21, e = from + u * turns; return [0, c[1] + Math.sin(e) * q * (1 - 0.75 * u) * s, c[2] + Math.cos(e) * q * (1 - 0.75 * u) * s]; }), w * s, 7);
          k.tube(BRASS, Array.from({ length: 25 }, (_, i) => p(i / 24)), 0.0125 * s, 9);
          const a = p(0.36), b = p(0.72);
          curl([0, a[1] + 0.074 * s, a[2]], 0.074, -Math.PI / 2, -6.2, 0.0085);
          curl([0, b[1] - 0.05 * s, b[2] + 0.004 * s], 0.05, Math.PI / 2, -6, 0.007);
          k.ball(BRASS, p(0.52), 0.021 * s, 10);
          k.lathe(BRASS, [[0.001, -0.05], [0.014, -0.045], [0.009, -0.03], [0.016, -0.02], [0.03, -0.005], [0.074, 0.012], [0.086, 0.028], [0.084, 0.032], [0.03, 0.02], [0.016, 0.03], [0.018, 0.045], [0.026, 0.05], [0.026, 0.085], [0.019, 0.09]].map(([q, v]): V2 => [q * s, e[1] + v * s]), 0, e[2], 18);
          k.lathe(WAX, [[0.0155 * s, e[1] + 0.07 * s], [0.0155 * s, e[1] + 0.29 * s], [0.004, e[1] + 0.296 * s]], 0, e[2], 10);
        });
        k.flame(0, e[1] + 0.296 * s, e[2], 0.066);
      }, turn);
      k.light([0, 0.62 * s, 0], WARM, 46 * s);
    });
  });
}
/** wrought wreath of iron leaves with tall candles in two rings round a gilt ball, over the crossing of the choir */
function wreath(k: InKit, x: number, d: number, y: number, top: number) {
  k.one('wreath', () => k.at(x, y, AXIS + d, 0, () => {
    k.limb(IRON, [0, 0.2, 0], [0, top - y, 0], 0.02, 0.02, 8);
    for (let i = 1; i < 6; i++) k.ball('gilt:#c08c3a', [0, 1.9 + i * 0.9, 0], 0.07, 12);
    k.ball('gilt:#b98435', [0, -0.35, 0], 0.4, 36);
    k.lathe(IRON, [[0.001, -0.95], [0.03, -0.92], [0.02, -0.85], [0.06, -0.8], [0.05, -0.74]], 0, 0, 14);
    for (const [R, h, n] of [[1.3, 0.3, 12], [0.78, 1.35, 8]]) {
      k.tube(IRON, circle(48, (a) => [Math.cos(a) * R, h, Math.sin(a) * R]), 0.026, 9);
      k.tube(IRON, circle(48, (a) => [Math.cos(a) * R * 0.97, h + 0.14 + 0.03 * Math.sin(a * n * 2), Math.sin(a) * R * 0.97]), 0.014, 7);
      k.ring(4, 0, () => { k.tube(IRON, Array.from({ length: 14 }, (_, i): V3 => { const u = i / 13; return [0, h + 0.5 * (1 - u) ** 2, u * R]; }), 0.018, 7); });
      k.ring(n, R, () => k.at(0, h, 0, 0, () => k.again('wreath arm', () => {
        k.fine(() => { for (const e of [-1, 0, 1]) k.at(e * 0.1, -0.03, 0.015, e * 0.35, () => { k.at(0, 0, 0, 0, () => k.leaf(IRON, 0, 0, 0, 0.32, 0.4, 0.3), 0.55); k.at(0, 0.02, 0, 0, () => k.leaf(IRON, 0, -0.38, 0, 0.3, 0.36, 0.2), 0.5); }); });
        k.tube(IRON, Array.from({ length: 16 }, (_, i): V3 => { const u = i / 15; return [0, 0.02 - 0.2 * Math.sin(u * 3), u * 0.26]; }), 0.012, 7);
        k.lathe(IRON, [[0.01, -0.04], [0.07, -0.01], [0.085, 0.03], [0.03, 0.03], [0.03, 0.1]], 0, 0.26, 14);
        k.lathe(WAX, [[0.024, 0.06], [0.024, 0.68], [0.006, 0.69]], 0, 0.26, 12);
      })));
    }
  }));
}
/** plain metal lamp of the last century */
function pendant(k: InKit, x: number, d: number, y: number, top: number) {
  k.one('pendant', () => {
    k.at(x, y, AXIS + d, 0, () => {
      k.limb(IRON, [0, 0.5, 0], [0, top - y, 0], 0.006, 0.006, 4);
      k.again('pendant', () => {
        k.lathe(SILVER, [[0.13, 0], [0.17, 0.08], [0.17, 0.16], [0.13, 0.17], [0.12, 0.4], [0.05, 0.48], [0.001, 0.5]], 0, 0, 16);
        k.lathe('lamp:#ffe6bd', [[0.001, 0.02], [0.125, 0.021]], 0, 0, 14);
      });
      k.light([0, -0.1, 0], [1, 0.85, 0.66], 60, [0, -5, 0], 0.62);
    });
  });
}
/** rack of small candles that people have lit, h high; about 60 burn */
function votives(k: InKit, x: number, d: number, turn: number, hw = 0.75) {
  k.one('votives', () => {
    k.at(x, FLOOR, AXIS + d, turn, () => {
      for (const s of [-1, 1]) k.box(IRON, s * hw - 0.02, s * hw + 0.02, 0, 0.85, -0.2, 0.2);
      for (let row = 0; row < 4; row++) {
        const y = 0.72 + row * 0.1, z = 0.24 - row * 0.15;
        k.box(IRON, -hw, hw, y, y + 0.018, z - 0.07, z + 0.07);
        const n = Math.round(hw * 22);
        k.either(() => { for (let i = 0; i < n; i++) if (k.rnd() < 0.72) { const c = -hw + ((i + 0.5) * 2 * hw) / n, h = 0.03 + k.rnd() * 0.05; k.lathe(WAX, [[0.018, y + 0.018], [0.018, y + 0.018 + h], [0.001, y + 0.016 + h]], c, z, 7); k.flame(c, y + 0.018 + h, z, 0.036); } },
          () => { for (let i = 0; i < n; i += 2) { const c = -hw + ((i + 0.5) * 2 * hw) / n; k.quad(WAX, [c - 0.03, y + 0.02, z], [c + 0.03, y + 0.02, z], [c + 0.03, y + 0.07, z], [c - 0.03, y + 0.07, z]); } });
      }
      k.box(IRON, -hw, hw, 0.03, 0.06, -0.24, 0.3);
      k.light([0, 1.15, 0.1], [1, 0.6, 0.28], 7);
      k.block(-hw, hw, -0.25, 0.35);
    });
  });
}

// ---------------------------------------------------------------- tombs and tablets

/** tomb of the emperor in speckled red marble inside its balustrade */
function tomb(k: InKit, x: number, d: number) {
  k.one('tomb', () => {
    k.at(x, 0, AXIS + d, 0, () => {
      const [a, b] = [2.95, 1.95];
      k.box('marble:#a98a72', -a - 0.55, a + 0.55, FLOOR - 0.02, 0.5, -b - 0.55, b + 0.55);
      k.box('marble:#a98a72', -a - 0.25, a + 0.25, 0.5, 0.72, -b - 0.25, b + 0.25);
      k.edges([[-a, b], [a, b], [a, -b], [-a, -b]], true, (l) => {
        k.box(TOMB, -l / 2, l / 2, 0.72, 0.94, -0.2, 0.2);
        k.mould(TOMB, [[-l / 2, 0.2], [l / 2, 0.2]], [[0, 0.72], [0.06, 0.74], [0.06, 0.88], [0, 0.94]]);
        const n = Math.max(3, Math.round(l / 0.78)), w = l / n;
        const holes = Array.from({ length: n }, (_, i) => outline({ x: -l / 2 + (i + 0.5) * w, y: 0.94, w: w * 0.7, h: 0.78, top: 'round' }));
        for (const [z, f] of [[0.13, 0], [-0.13, Math.PI]]) k.at(0, 0, z, f, () => k.sheet(TOMB, [[-l / 2, 0.94], [l / 2, 0.94], [l / 2, 1.86], [-l / 2, 1.86]], holes, 0));
        for (const o of holes) k.either(() => { for (let i = 0; i < o.length; i++) { const [p, q] = [o[i], o[(i + 1) % o.length]]; k.quad(TOMB, [...p, -0.13], [...p, 0.13], [...q, 0.13], [...q, -0.13]); } }, () => {});
        k.mould(TOMB, [[-l / 2, 0], [l / 2, 0]], [[0.13, 1.84], [0.2, 1.88], [0.26, 1.96], [0.26, 2.04], [-0.26, 2.04], [-0.26, 1.96], [-0.13, 1.84]]);
        for (let i = 0; i <= n; i++) {
          const c = -l / 2 + i * w;
          k.lathe(TOMB, [[0.1, 0.94], [0.1, 1.0], [0.06, 1.05], [0.055, 1.12]], c, 0.19, 8);
          k.stand(['dom-heilige-buch', 'dom-heilige-koenig', 'dom-heilige-moench', 'dom-heilige-heilige', 'dom-heilige-bischof'][i % 5], c, 1.12, 0.21, 0.56, 0, TOMB, 0, { back: 0.05 });
          crest(k, TOMB, c, 1.7, 0.16, 0.11, 0.12, 0.022);
        }
      });
      // the chest, wider above, with animals and skulls in the hollow and arms round the lid
      const [p, q] = [1.95, 1.05];
      const plan: V2[] = [[-p, q], [p, q], [p, -q], [-p, -q]];
      k.box(TOMB, -p, p, 0.7, 1.7, -q, q);
      k.mould(TOMB, plan, [[0, 1.55], [0.1, 1.62], [0.02, 1.75], [0.04, 1.98], [0.22, 2.1], [0.26, 2.2], [0.2, 2.24], [0.2, 2.72], [0.27, 2.78], [0.29, 2.86], [0.18, 2.92], [0.1, 2.94]], true);
      k.deck(TOMB, plan.map(([u, v]): V2 => [u * 1.06, v * 1.1]), 2.94);
      k.edges(plan, true, (l) => {
        const n = Math.round(l / 0.42);
        for (let i = 0; i < n; i++) {
          const c = -l / 2 + ((i + 0.5) * l) / n;
          k.slab(TOMB, [[c - 0.13, 2.36], [c, 2.29], [c + 0.13, 2.36], [c + 0.13, 2.65], [c - 0.13, 2.65]], 0.2, 0.245);
          k.fine(() => { if (i % 2) k.bars(TOMB, [{ p: [[c, 2.32], [c, 2.63]], w: 0.05, d: 0.03 }, { p: [[c - 0.11, 2.5], [c + 0.11, 2.5]], w: 0.05, d: 0.03 }], 0, 0, 0.24); else k.leaf(TOMB, c, 2.36, 0.24, 0.2, 0.24, 0.03); k.ball(TOMB, [c, 1.86, 0.1], [0.075, 0.08, 0.07], 7); k.limb(TOMB, [c - 0.12, 1.78, 0.1], [c + 0.14, 1.8, 0.13], 0.035, 0.025); });
        }
      });
      // the emperor lying in his robes
      k.at(0, 2.94, 0, 0, () => {
        k.box(TOMB, -1.75, 1.75, 0, 0.07, -0.88, 0.88);
        k.at(-1.62, 0.3, 0, 0, () => { k.either(() => {
          k.ball(TOMB, [0.42, 0.02, 0], [0.17, 0.15, 0.13], 12);
          k.ball(TOMB, [0.16, -0.12, 0], [0.24, 0.12, 0.4], 10);
          for (let i = 0; i < 6; i++) k.ball(TOMB, [0.24, 0.02 + 0.13 * Math.sin((i / 5) * Math.PI), -0.13 + i * 0.052], 0.035, 6);
          k.net(TOMB, 16, 12, (i, j) => { const u = i / 16, v = (j / 12) * 2 - 1; const w = 0.3 + 0.24 * Math.sin(Math.min(1, u * 1.6) * 1.57) - 0.02 * u; return [0.58 + u * 2.3, -0.24 + (0.3 + 0.06 * Math.sin(u * 7)) * Math.sqrt(Math.max(0, 1 - v * v)) + 0.02 * Math.sin(v * 22 + u * 3), v * w]; }, true);
          k.limb(TOMB, [0.9, 0.06, 0.3], [1.35, 0.13, 0.05], 0.08, 0.05); k.limb(TOMB, [0.9, 0.06, -0.3], [1.3, 0.13, -0.05], 0.08, 0.05);
          k.limb(TOMB, [0.7, -0.02, 0.62], [2.7, -0.02, 0.62], 0.025); k.ball(TOMB, [1.5, 0.14, 0], 0.07, 7);
          for (const s of [-1, 1]) k.ball(TOMB, [2.98, 0, s * 0.16], [0.12, 0.16, 0.09], 8);
        }, () => k.box(TOMB, 0.3, 2.9, -0.2, 0.02, -0.4, 0.4)); });
      });
      k.light([3.2, 7, 4.6], [1, 0.82, 0.6], 85, [0, 1.8, 0], 0.86);
      k.block(-a - 0.6, a + 0.6, -b - 0.6, b + 0.6);
    });
  });
}
/** winged head of an angel, `s` high from chin to crown, on a wall at z */
function cherub(k: InKit, t: Tint, x: number, y: number, z: number, s: number) {
  k.at(x, y, z, 0, () => {
    k.stand('annexe-kopf', 0, -s * 0.5, s * 0.32, s, 0, t, 0, { back: 0.01 });
    // three rows of feathers either side, the longest behind
    const feather = (e: number, a: number, r0: number, l: number, w: number, out: number) => {
      const d: V2 = [Math.cos(a), Math.sin(a)], q: V2 = [-d[1], d[0]], droop = 0.16 * l;
      k.net(t, 7, 6, (i, j) => {
        const u = i / 7, v = j / 3 - 1, b = w * Math.sin(Math.PI * Math.min(1, 0.16 + u * 0.8)) ** 0.7 * (u > 0.999 ? 0.35 : 1), r = r0 + l * u;
        return [e * (d[0] * r + q[0] * v * b), d[1] * r + q[1] * v * b - droop * u * u, out + 0.16 * w * (1 - v * v) + (Math.abs(v) < 0.05 ? 0.12 * w : 0) - 0.02 * s * u];
      }, e < 0);
    };
    k.fine(() => { for (const e of [-1, 1]) {
      for (let i = 0; i < 8; i++) feather(e, 0.95 - i * 0.2, s * 0.34, s * (1.02 - 0.055 * i), s * 0.105, s * 0.02);
      for (let i = 0; i < 7; i++) feather(e, 0.88 - i * 0.21, s * 0.3, s * (0.66 - 0.03 * i), s * 0.095, s * 0.06);
      for (let i = 0; i < 6; i++) feather(e, 0.8 - i * 0.23, s * 0.26, s * 0.36, s * 0.085, s * 0.1);
    } });
    if (k.which === 'mid') for (const e of [-1, 1]) for (let i = 0; i < 3; i++) k.limb(t, [e * s * 0.3, 0, 0.02], [e * s * (1.1 - i * 0.12), s * (0.65 - i * 0.5), 0.01], s * 0.2, s * 0.06, 4);
  });
}
/** tablet with an inscription in a carved frame against the wall behind z = 0 */
function tablet(k: InKit, pic: Sheet, x: number, y: number, w: number, t: Tint, style: number) {
  k.one('tablet', () => {
    const c = SHEET[pic], h = (w * (c[3] - c[1]) * RATIO) / (c[2] - c[0]);
    k.at(x, y, 0, 0, () => {
      k.box(t, -w / 2 - 0.1, w / 2 + 0.1, -0.1, h + 0.1, -0.12, 0.1);
      k.picture('script:#d8d2c8', -w / 2, w / 2, 0, h, 0.104, c);
      k.bars(t, [{ p: [[-w / 2 - 0.02, -0.02], [w / 2 + 0.02, -0.02], [w / 2 + 0.02, h + 0.02], [-w / 2 - 0.02, h + 0.02], [-w / 2 - 0.02, -0.02]], w: 0.07, d: 0.07 }], 0, 0, 0.1);
      k.mould(t, [[-w / 2 - 0.12, -0.12], [-w / 2 - 0.12, 0.1], [w / 2 + 0.12, 0.1], [w / 2 + 0.12, -0.12]], [[0, h + 0.1], [0.05, h + 0.13], [0.07, h + 0.18], [0.13, h + 0.22], [0.13, h + 0.27], [0, h + 0.3]]);
      k.mould(t, [[-w / 2 - 0.12, -0.12], [-w / 2 - 0.12, 0.1], [w / 2 + 0.12, 0.1], [w / 2 + 0.12, -0.12]], [[0, -0.3], [0.04, -0.27], [0.08, -0.2], [0.1, -0.14], [0.03, -0.1], [0, -0.1]]);
      if (style % 3 === 0) {
        for (const s of [-1, 1]) k.column(style % 2 ? BLACK : PINK, s * (w / 2 + 0.24), 0.12, -0.08, h + 0.1, 0.075, 'corinth', 12, WHITE);
        for (const s of [-1, 1]) k.box(t, s * (w / 2 + 0.24) - 0.13, s * (w / 2 + 0.24) + 0.13, h + 0.1, h + 0.3, -0.1, 0.26), k.box(t, s * (w / 2 + 0.24) - 0.12, s * (w / 2 + 0.24) + 0.12, -0.28, -0.08, -0.1, 0.24);
        k.slab(t, [[-w / 2 - 0.3, h + 0.3], [w / 2 + 0.3, h + 0.3], [w * 0.28, h + 0.72], [-w * 0.28, h + 0.72]], -0.1, 0.1);
        k.stand('annexe-kopf', 0, h + 0.36, 0.14, 0.36, 0, WHITE, 0, { back: 0.01 });
      } else if (style % 3 === 1) {
        k.gable(0, h + 0.3, 0.06, w / 2 + 0.06, 0.6, { fill: 'none', cope: 0.07, thick: 0.14, step: 0.16, finial: 0.22, t });
        k.at(0, h + 0.34, 0.04, 0, () => k.slab(t, [[-0.13, 0.1], [0, 0], [0.13, 0.1], [0.13, 0.3], [-0.13, 0.3]], 0, 0.07));
        for (const s of [-1, 1]) k.pinnacle(t, s * (w / 2 + 0.14), h * 0.5, 0.05, h * 0.5 + 0.75, 0.09, 0, 5, 0.5);
      } else {
        for (const s of [-1, 1]) { k.volute(t, s * (w / 2 + 0.17), 0.1, 0.12, -0.05, 0.08, s); k.volute(t, s * (w / 2 + 0.15), h - 0.1, 0.09, -0.05, 0.08, -s); }
        cherub(k, WHITE, 0, h + 0.47, 0.03, 0.26);
        // leaves in the corners, a drop of fruit below
        k.fine(() => { for (const s of [-1, 1]) { k.at(s * (w / 2 + 0.13), h * 0.5, 0.08, 0, () => { for (const e of [-1, 1]) k.at(0, 0, 0, 0, () => k.leaf(t, 0, e < 0 ? -0.17 : 0.02, 0, 0.09, 0.15, 0.035)); k.ball(t, [0, 0, 0.012], [0.024, 0.024, 0.02], 9); }); } });
      }
    });
  });
}
/** carved scene or figure in a moulded frame against the wall behind z = 0, h high within */
function epitaph(k: InKit, scan: string, y: number, h: number, t: Tint) {
  k.one('epitaph', () => {
    const [hw, hd] = half(scan), w = hw * h + 0.07, top = y + h + 0.07, D = Math.min(0.3, hd * h * 1.3) + 0.06;
    k.box(t, -w - 0.14, w + 0.14, y - 0.1, top + 0.12, -0.1, 0.04);
    k.sheet('marble:#3a3230', [[-w, y - 0.02], [w, y - 0.02], [w, top], [-w, top]], [], 0.044);
    for (const s of [-1, 1]) { k.box(t, s * w, s * (w + 0.14), y - 0.1, top + 0.12, 0, D * 0.7); k.pilaster(t, s * (w + 0.07), y - 0.02, top, 0.1, D * 0.7, 0.035, 'corinth', WHITE); }
    k.box(t, -w - 0.14, w + 0.14, y - 0.12, y - 0.015, 0, D);
    const path: V2[] = [[-w - 0.15, -0.1], [-w - 0.15, D * 0.7], [w + 0.15, D * 0.7], [w + 0.15, -0.1]];
    k.mould(t, path, [[0, y - 0.34], [0.03, y - 0.3], [0.05, y - 0.2], [0.1, y - 0.12], [0.1, y - 0.06], [0.04, y - 0.015], [-0.3, y - 0.015]]);
    k.mould(t, path, [[-0.3, top], [0, top], [0.03, top + 0.06], [0.05, top + 0.14], [0.12, top + 0.2], [0.13, top + 0.27], [0, top + 0.31], [-0.3, top + 0.31]]);
    k.slab(t, [[-w * 0.9, top + 0.31], [w * 0.9, top + 0.31], [w * 0.45, top + 0.5], [0, top + 0.56], [-w * 0.45, top + 0.5]], -0.1, D * 0.5);
    k.fine(() => k.bud(WHITE, 0, top + 0.42, D * 0.5 + 0.01, 0.14));
    k.stand(scan, 0, y - 0.015, 0.05, h, 0, scan === 'kneeler' ? 'skin:#86604f' : 'skin:#a89a84', 0, { back: 0 });
  });
}
/** grave slab of red marble that stood in the floor once, set up on a block at the wall; "Stephansdom Wien 2009 36", "37" and "39", Gryffindor, Commons */
function graveSlab(k: InKit, scan: string) {
  k.one('epitaph', () => {
    const [hw] = half(scan), h = 2.2, w = hw * h, t: Tint = scan === 'provost' ? 'skin:#86604f' : scan === 'ensign' ? 'skin:#87695d' : 'skin:#705850', y = 1.2;
    k.box(GREY, -w - 0.12, w + 0.12, y - 0.21, y, -0.14, 0.34);
    k.mould(GREY, [[-w - 0.12, -0.14], [-w - 0.12, 0.34], [w + 0.12, 0.34], [w + 0.12, -0.14]], [[0, y - 0.06], [0.025, y - 0.045], [0.03, y - 0.015], [0.015, y], [-0.04, y + 0.001]]);
    k.box(t, -w + 0.004, w - 0.004, y, y + h - 0.006, -0.14, 0.06);
    k.stand(scan, 0, y, 0.066, h, 0, t, 0, { back: 0 });
    // a hollow moulding of paler stone all round hides where the slab was cut out of the floor
    const F: Tint = 'marble:#8b8378', deep = Math.min(0.2, half(scan)[1] * 2 * h * 0.8);
    k.box(F, -w - 0.075, w + 0.075, y, y + h + 0.075, -0.14, 0.05);
    k.bars(F, [{ p: [[-w - 0.02, y + 0.03], [w + 0.02, y + 0.03], [w + 0.02, y + h + 0.02], [-w - 0.02, y + h + 0.02], [-w - 0.02, y + 0.03]], w: 0.11, d: deep + 0.03 }], 0, 0, 0.05);
    // iron cramps that hold it
    k.fine(() => { for (const s of [-1, 1]) { k.limb('iron:#2a2826', [s * w * 0.55, y + h + 0.1, -0.12], [s * w * 0.55, y + h + 0.085, deep + 0.09], 0.012, 0.01, 7); k.limb('iron:#2a2826', [s * w * 0.55, y + h + 0.085, deep + 0.09], [s * w * 0.55, y + h - 0.02, deep + 0.095], 0.011, 0.007, 7); } });
  });
}
/** Tomb of the bishop Johann Fabri: he under a round arch between pilasters, a gable over him, the words below; "Stephansdom Wien Johann Fabri Epitaph", Gryffindor, Commons */
function bishopTomb(k: InKit) {
  k.one('epitaph', () => {
    const T: Tint = 'marble:#7a5a52', S: Tint = '#a39c8e', h = 1.18, w = half('fabri')[0] * h, y = 1.86, W = w + 0.2, front = 0.12;
    k.box(S, -W, W, 1.0, y + h + 0.12, -0.14, 0.03);
    k.stand('fabri', 0, y, 0.02, h, 0, 'skin:#a39a8a', 0, { back: 0 });
    const band_ = (v: number, d: number, out: number): V2[] => [[-0.1, v], [0, v], [out * 0.2, v + d * 0.12], [out * 0.35, v + d * 0.3], [out * 0.45, v + d * 0.5], [out * 0.9, v + d * 0.66], [out, v + d * 0.78], [out, v + d * 0.95], [out * 0.8, v + d], [-0.1, v + d]];
    const plan = (z: number): V2[] => [[-W, -0.14], [-W, z], [-w - 0.02, z], [-w - 0.02, z - 0.05], [w + 0.02, z - 0.05], [w + 0.02, z], [W, z], [W, -0.14]];
    for (const s of [-1, 1]) {
      for (const [a, b] of [[1.08, y - 0.2], [y, y + h]]) { const x = s * (w + 0.11); k.box(T, x - 0.085, x + 0.085, a, b, 0, front - 0.02); k.sheet(S, [[x - 0.05, a + 0.06], [x + 0.05, a + 0.06], [x + 0.05, b - 0.06], [x - 0.05, b - 0.06]], [], front - 0.016); k.bars(T, [{ p: [[x - 0.05, a + 0.06], [x + 0.05, a + 0.06], [x + 0.05, b - 0.06], [x - 0.05, b - 0.06], [x - 0.05, a + 0.06]], w: 0.018, d: 0.014 }], 0, 0, front - 0.02); }
    }
    k.mould(T, plan(front), band_(y - 0.2, 0.2, 0.09));
    k.mould(T, plan(front), band_(y + h, 0.19, 0.1));
    k.deck(T, plan(front + 0.05), y + h + 0.185);
    k.mould('marble:#7a3f22', [[-W, -0.14], [-W, front], [W, front], [W, -0.14]], [[-0.1, 1.0], [0.06, 1.0], [0.07, 1.03], [0.05, 1.06], [0.01, 1.08], [-0.1, 1.08]]);
    // the words of the slab nearest in shape
    const c = SHEET.slab4, tall = (2 * w * (c[3] - c[1]) * RATIO) / (c[2] - c[0]), v = 1.08 + (y - 0.2 - 1.08 - Math.min(0.56, tall)) / 2, half_ = Math.min(w, (0.56 * (c[2] - c[0])) / ((c[3] - c[1]) * RATIO) / 2);
    k.picture('script:#d8d2c8', -half_, half_, v, v + Math.min(0.56, tall), 0.036, c);
    // gable
    const g = y + h + 0.19, G = 0.62;
    k.slab(S, [[-W, g], [W, g], [0, g + G]], -0.14, 0.05);
    for (const s of [-1, 1]) { const p: V2[] = [[-W - 0.08, g + 0.02], [0, g + G + 0.03]]; k.bars(T, [{ p: s < 0 ? p : p.map(([a, b]): V2 => [-a, b]).reverse(), w: 0.11, d: 0.16 }], 0, 0, 0); }
    k.fine(() => { k.at(0, g + 0.09, 0.05, 0, () => { k.slab(S, [[-0.13, 0.12], [-0.08, 0.03], [0, 0], [0.08, 0.03], [0.13, 0.12], [0.13, 0.3], [-0.13, 0.3]], 0, 0.035); for (const s of [-1, 1]) k.volute(S, s * 0.25, 0.1, 0.075, 0, 0.03, s); }); for (const e of [-0.5, 0, 0.5]) k.at(Math.sin(e) * 0.06, g + G + 0.1, 0.02, e, () => k.bud(S, 0, 0, 0, 0.17)); });
  });
}
/** late Gothic canopy on four slender piers over an altar */
function baldachin(k: InKit, x: number, d: number, icon: boolean) {
  k.one('baldachin', () => {
    k.at(x, 0, AXIS + d, Math.PI / 2, () => {
      const a = 1.55, y = 4.6;
      for (const [u, v] of [[-a, -a], [a, -a], [a, a], [-a, a]]) {
        k.at(u, 0, v, 0, () => k.again('baldachin corner', () => {
          k.mould(STONE, Array.from({ length: 9 }, (_, i): V2 => [0.29 * Math.cos(-i * 0.7854 + 0.3927), 0.29 * Math.sin(-i * 0.7854 + 0.3927)]), [[0.07, FLOOR], [0.07, 0.36], [0.05, 0.4], [0, 0.44], [0, 0.7], [-0.03, 0.73], [-0.12, 0.735]]);
          k.lathe(STONE, [[0.24, 0.72], [0.26, 0.75], [0.25, 0.79], [0.22, 0.8], [0.235, 0.84], [0.215, 0.88], [0.17, 0.9], [0.14, 0.95], [0.14, y - 0.3], [0.15, y - 0.29], [0.17, y - 0.27], [0.15, y - 0.25], [0.19, y - 0.1], [0.24, y - 0.06], [0.24, y]], 0, 0, 24);
          for (let i = 0; i < 4; i++) k.lathe(STONE, [[0.07, 0.88], [0.07, 0.93], [0.05, 0.96], [0.045, 1], [0.045, y - 0.3], [0.06, y - 0.27], [0.05, y - 0.25], [0.075, y - 0.12]], Math.cos(i * 1.57 + 0.785) * 0.15, Math.sin(i * 1.57 + 0.785) * 0.15, 14);
          k.pinnacle(STONE, 0, y, 0, 3.2, 0.32, 0, 7, 0.36);
        }));
        k.at(u, 0, v, Math.atan2(u, v), () => k.stand(u > 0 ? 'dom-heilige-buch' : 'dom-heilige-koenig', 0, 2.3, 0.34, 1.05, 0, CARVED, 0, { back: 0.08, wide: 0.19 }));
        k.at(u, 0, v, Math.atan2(u, v), () => k.lathe(CARVED, [[0.02, 1.95], [0.08, 2.05], [0.1, 2.14], [0.22, 2.22], [0.25, 2.3], [0.001, 2.31]], 0, 0.34, 12));
        k.block(u - 0.3, u + 0.3, v - 0.3, v + 0.3);
      }
      k.edges([[-a, a], [a, a], [a, -a], [-a, -a]], true, (l) => k.again('baldachin side', () => {
        const w = l / 2 - 0.12;
        k.gable(0, y - 0.1, 0.1, w, 2.1, { fill: 'open', cope: 0.13, thick: 0.24, step: 0.3, finial: 0.6, t: STONE });
        k.parapet(-w, w, y + 0.55, 0.7, -0.05, STONE, 0.5);
        k.bars(STONE, [{ p: Array.from({ length: 19 }, (_, i): V2 => { const t = (i / 18) * Math.PI; return [Math.cos(t) * w, y - 1.05 + Math.sin(t) * 1.05]; }), w: 0.16, d: 0.26 }], 0, 0, -0.12);
        k.fine(() => { for (let i = 1; i < 8; i++) { const t = (i / 8) * Math.PI; k.at(Math.cos(t) * w * 0.93, y - 1.05 + Math.sin(t) * 0.92, 0.02, 0, () => k.ball(STONE, [0, 0, 0], 0.05, 6)); } });
      }));
      k.net('plaster:#c5b697', 10, 10, (i, j) => { const [u, v] = [(i / 5 - 1) * a, (j / 5 - 1) * a]; const e = Math.max(Math.abs(u), Math.abs(v)) / a; return [u, y - 0.1 + 0.75 * (1 - e * e) , v]; }, false);
      // altar under it
      if (icon) {
        k.box(GREY, -1.0, 1.0, FLOOR, 1.18, -0.9, -0.1);
        linen(k, 1.02, 1.182, -0.88, -0.08);
        k.box(SILVER, -0.62, 0.62, 1.35, 3.0, -0.86, -0.72);
        painting(k, 'poetsch', 1.6, 0.84, 'flat', -0.72, { frame: GOLD, band: SILVER });
        k.at(0, 2.2, -0.7, 0, () => k.fine(() => { for (let i = 0; i < 40; i++) { const t = (i / 40) * TAU; k.tri(SILVER, [Math.cos(t - 0.05) * 0.62, Math.sin(t - 0.05) * 0.8, -0.06], [Math.cos(t + 0.05) * 0.62, Math.sin(t + 0.05) * 0.8, -0.06], [Math.cos(t) * (i % 2 ? 0.85 : 1), Math.sin(t) * (i % 2 ? 1.02 : 1.2), -0.08]); } }));
        for (const s of [-1, 1]) { candlestick(k, s * 0.75, 1.19, -0.4, 0.45, SILVER, 0.4); flowers(k, s * 0.42, 1.19, -0.3, 0.5, 'cloth:#c23a34'); }
        k.light([0, 3.3, 0.8], [1, 0.82, 0.6], 9, [0, 2.2, -0.8], 0.6);
        k.block(-1.1, 1.1, -1, 0);
      } else {
        k.lathe(TOMB, [[0.75, FLOOR], [0.75, 0.42], [0.5, 0.5], [0.3, 0.7], [0.34, 0.9], [0.62, 1.1], [0.66, 1.3], [0.58, 1.3], [0.5, 1.2], [0.01, 1.16]], 0, 0, 14, [1, 1], 0.1);
        k.solid(Array.from({ length: 8 }, (_, i): V2 => [Math.cos(i * 0.785) * 0.8, Math.sin(i * 0.785) * 0.8]));
        k.light([0, 3.6, 0], [1, 0.84, 0.64], 4);
      }
    });
  });
}

// ---------------------------------------------------------------- small things

/** raised field in a moulded frame, on the plane z */
function field(k: InKit, t: Tint, x0: number, x1: number, y0: number, y1: number, z: number, frame = 0.045) {
  k.mould(t, [[x0, z], [x1, z]], [[0, y0], [0.014, y0 + 0.006], [0.018, y0 + frame * 0.4], [0.006, y0 + frame], [0, y0 + frame]]);
  k.mould(t, [[x0, z], [x1, z]], [[0, y1 - frame], [0.006, y1 - frame], [0.018, y1 - frame * 0.4], [0.014, y1 - 0.006], [0, y1]]);
  for (const [a, b] of [[x0, x0 + frame], [x1 - frame, x1]]) k.box(t, a, b, y0, y1, z, z + 0.016);
  const e = frame * 1.7, c = 0.05;
  // the field rises over a bevel
  const r = (i: number, d: number): V3[] => [[x0 + e + i, y0 + e + i, z + d], [x1 - e - i, y0 + e + i, z + d], [x1 - e - i, y1 - e - i, z + d], [x0 + e + i, y1 - e - i, z + d]];
  const [o, m] = [r(0, 0.003), r(c, 0.016)];
  o.forEach((p, i) => { const j = (i + 1) % 4; k.quad(t, p, o[j], m[j], m[i]); });
  k.quad(t, m[0], m[1], m[2], m[3]);
}
/** curtain of heavy cloth on rings, from x0 to x1, a fringe along its hem; `aside`: how far it is drawn to one side */
function curtain(k: InKit, x0: number, x1: number, y0: number, y1: number, z: number, seed: number, aside = 0) {
  const n = Math.round((x1 - x0) * 90), folds = (x1 - x0) * 11, RED_: Tint = 'cloth:#5a1a1c';
  const at = (u: number, v: number): V3 => {
    const w = u + 0.012 * Math.sin(v * 5 + u * 9 + seed), pull = aside * Math.sin(Math.min(1, v * 1.25) * Math.PI * 0.5) * (1 - 0.25 * Math.max(0, v - 0.62));
    const depth = (0.012 + 0.03 * Math.min(1, v * 3)) * (0.75 + 0.35 * Math.sin(u * 7 + seed));
    return [x0 + (x1 - x0) * w * (1 - pull), y1 - (y1 - y0) * v, z + depth * Math.sin(w * folds * TAU + 0.9 * Math.sin(v * 2.3 + u * 5 + seed)) + 0.01 * Math.sin(w * folds * 2.3 * TAU + seed)];
  };
  k.either(() => {
    k.net(RED_, n, 14, (i, j) => at(i / n, j / 14), true);
    k.net(RED_, n, 14, (i, j) => { const p = at(i / n, j / 14); return [p[0], p[1], p[2] - 0.004]; });
    for (let i = 0; i <= n; i += 2) { const p = at(i / n, 1); k.limb('cloth:#8a6a34', p, [p[0], p[1] - 0.035, p[2]], 0.004, 0.005, 4); }
    k.tube('cloth:#8a6a34', Array.from({ length: n + 1 }, (_, i) => at(i / n, 1)), 0.006, 5);
    for (let i = 0; i <= folds; i++) { const p = at(Math.min(1, i / folds), 0); k.tube(BRASS, circle(10, (a) => [p[0], y1 + 0.018 + Math.sin(a) * 0.02, z + Math.cos(a) * 0.02]), 0.003, 5); }
  }, () => k.net(RED_, 16, 2, (i, j) => at(i / 16, j / 2), true));
  k.limb(BRASS, [x0 - 0.02, y1 + 0.018, z], [x1 + 0.02, y1 + 0.018, z], 0.009, 0.009, 8);
}
/** carved confessional: the priest behind a low door in the middle, a kneeling place either side behind curtains, twisted columns, a broken pediment with a cherub */
function confessional(k: InKit, x: number) {
  k.one('confessional', () => {
    k.at(x, FLOOR, 0.05, 0, () => {
      k.again('confessional', () => {
      const front = 1.12, cols = [-1.42, -0.5, 0.5, 1.42];
      k.box(OAK, -1.45, 1.45, 0, 2.5, 0.35, 0.4);
      k.mould(OAK, [[-1.5, 0.3], [-1.5, front + 0.12], [1.5, front + 0.12], [1.5, 0.3]], [[0, 0], [0.05, 0], [0.05, 0.11], [0.03, 0.14], [0, 0.17]]);
      k.box(OAK, -1.5, 1.5, 0, 0.1, 0.3, front + 0.12);
      for (const c of cols) {
        k.box(OAK, c - 0.035, c + 0.035, 0.1, 2.46, 0.3, front);
        // pedestal, twisted shaft, capital of leaves
        k.box(OAK, c - 0.11, c + 0.11, 0.1, 0.78, front - 0.04, front + 0.13);
        field(k, WALNUT, c - 0.085, c + 0.085, 0.2, 0.7, front + 0.13, 0.022);
        k.mould(OAK, [[c - 0.11, front - 0.04], [c - 0.11, front + 0.13], [c + 0.11, front + 0.13], [c + 0.11, front - 0.04]], [[0, 0.74], [0.02, 0.76], [0.026, 0.79], [0.012, 0.82], [0, 0.82]]);
        k.lathe(WALNUT, [[0.078, 0.82], [0.082, 0.845], [0.066, 0.87], [0.07, 0.89], [0.055, 0.91]], c, front + 0.05, 16);
        const twist = 26, rings = 88;
        k.either(() => k.net(WALNUT, twist, rings, (i, j) => { const a = (i / twist) * TAU, v = j / rings, e = 1 - 0.7 * Math.max(0, 1 - Math.min(v, 1 - v) * 14), r = 0.05 + 0.011 * e * Math.cos(2 * (a - v * TAU * 2.1)); return [c + Math.sin(a) * r + 0.008 * e * Math.sin(v * TAU * 4.2), 0.91 + v * 1.21, front + 0.05 + Math.cos(a) * r]; }), () => k.lathe(WALNUT, [[0.055, 0.91], [0.055, 2.12]], c, front + 0.05, 7));
        k.lathe(WALNUT, [[0.05, 2.12], [0.062, 2.135], [0.05, 2.15], [0.052, 2.2], [0.078, 2.3], [0.09, 2.31]], c, front + 0.05, 16);
        k.box(OAK, c - 0.095, c + 0.095, 2.31, 2.345, front - 0.045, front + 0.145);
        k.fine(() => { for (let i = 0; i < 6; i++) k.at(c, 0, front + 0.05, (i * TAU) / 6, () => { k.at(0, 2.15, 0.045, 0, () => k.leaf(WALNUT, 0, 0, 0, 0.055, 0.085, 0.03)); k.at(0, 2.21, 0.055, 0, () => k.leaf(WALNUT, 0, 0, 0, 0.045, 0.09, 0.035)); }, i % 2 ? 0.98 : 1); });
      }
      // round arches between the columns, leaves in the corners
      for (const [a, b] of [[-1.31, -0.61], [-0.39, 0.39], [0.61, 1.31]]) {
        const c = (a + b) / 2, w = b - a + 0.1;
        const bow = Array.from({ length: 17 }, (_, i): V2 => [c - w * 0.47 * Math.cos((i / 16) * Math.PI), 1.86 + 0.4 * Math.sin((i / 16) * Math.PI)]);
        k.sheet(OAK, [[a - 0.12, 1.86], ...bow, [b + 0.12, 1.86], [b + 0.12, 2.36], [a - 0.12, 2.36]], [], front);
        k.net(OAK, 16, 1, (i, j) => [bow[i][0], bow[i][1], front - 0.06 * j], true);
        k.tube(WALNUT, bow.map(([u, v]): V3 => [u, v + 0.012, front]), 0.012, 7);
        k.fine(() => {
          for (const s of [-1, 1]) k.at(c + s * w * 0.41, 2.19, front + 0.004, -s * 0.8, () => k.leaf(WALNUT, 0, 0, 0, 0.12, 0.15, 0.03));
          k.at(c, 2.24, front + 0.01, 0, () => k.leaf(WALNUT, 0, 0, 0, 0.1, 0.12, 0.05));
        });
      }
      // entablature: moulding, frieze with a running scroll, dentils, cornice; it steps out over the columns
      const line: V2[] = [[-1.5, 0.3], [-1.5, front + 0.02]];
      for (const c of cols) line.push([c - 0.12, front + 0.02], [c - 0.12, front + 0.13], [c + 0.12, front + 0.13], [c + 0.12, front + 0.02]);
      line.push([1.5, front + 0.02], [1.5, 0.3]);
      const path = line.filter(([u], i) => !((i === 1 || i === 2 || i === line.length - 2 || i === line.length - 3) && Math.abs(u) !== 1.5));
      k.mould(OAK, path, [[0, 2.34], [0.012, 2.35], [0.016, 2.39], [0.004, 2.4], [0.004, 2.53], [0.018, 2.54], [0.024, 2.565], [0.03, 2.57], [0.03, 2.6], [0.075, 2.625], [0.09, 2.66], [0.115, 2.67], [0.118, 2.7], [0.1, 2.72], [0, 2.725]]);
      k.box(OAK, -1.5, 1.5, 2.5, 2.72, 0.3, front + 0.02);
      k.fine(() => {
        for (const [a, b] of [[-1.29, -0.63], [-0.37, 0.37], [0.63, 1.29]]) {
          for (let i = 0; i < (b - a) / 0.05; i++) k.box(OAK, a + i * 0.05, a + i * 0.05 + 0.028, 2.575, 2.602, front + 0.04, front + 0.075);
          const n = Math.round((b - a) / 0.16), w = (b - a) / n;
          for (let i = 0; i < n; i++) { k.volute(WALNUT, a + (i + 0.5) * w, 2.465, 0.045, front + 0.02, front + 0.042, i % 2 ? 1 : -1, 1.6); k.at(a + i * w + w * 0.98, 2.43, front + 0.026, (i % 2 ? -1 : 1) * 0.4, () => k.leaf(WALNUT, 0, 0, 0, 0.05, 0.07, 0.016)); }
        }
      });
      // broken pediment, a cherub's head in a wreath of clouds under the cross
      for (const s of [-1, 1]) {
        const curve = Array.from({ length: 13 }, (_, i): V2 => { const u = i / 12; return [s * (1.12 - 0.72 * u), 2.74 + 0.3 * Math.sin(u * Math.PI * 0.5)]; });
        k.slab(OAK, [[s * 1.12, 2.72], ...curve, [s * 0.4, 2.72]], front - 0.3, front - 0.02);
        for (const [o, r] of [[0.02, 0.03], [0.055, 0.022]]) k.tube(OAK, curve.map(([u, v]): V3 => [u, v + o, front]), r, 9);
        k.volute(OAK, s * 0.4, 2.99, 0.085, front - 0.06, front + 0.05, -s, 1.9);
        k.lathe(OAK, [[0.06, 2.72], [0.07, 2.76], [0.03, 2.8], [0.055, 2.86], [0.075, 2.93], [0.055, 3.0], [0.02, 3.03], [0.028, 3.06], [0.001, 3.1]], s * 1.4, front - 0.02, 14);
        k.fine(() => k.at(s * 0.74, 2.8, front - 0.02, 0, () => k.leaf(WALNUT, 0, 0, 0, 0.2, 0.17, 0.05)));
      }
      k.box(OAK, -0.17, 0.17, 2.72, 2.8, front - 0.22, front + 0.03);
      cartouche(k, WALNUT, 0, 2.78, front - 0.06, 0.4, 0.46, OAK, 1);
      k.cross(GOLD, 0, 3.26, front - 0.1, 0.4);
      // door of the priest: panel below, lattice above
      k.box(OAK, -0.4, 0.4, 0.1, 1.06, front - 0.045, front);
      field(k, WALNUT, -0.34, 0.34, 0.2, 0.72, front, 0.05);
      k.fine(() => {
        k.at(0, 0.46, front + 0.014, 0, () => { for (let i = 0; i < 8; i++) k.at(0, 0, 0, 0, () => { const a = (i * TAU) / 8; k.ball(WALNUT, [Math.sin(a) * 0.055, Math.cos(a) * 0.055, 0.004], [0.026, 0.026, 0.012], 8); }); k.ball(WALNUT, [0, 0, 0.008], [0.03, 0.03, 0.018], 10); });
        k.bars(WALNUT, [{ p: [[-0.34, 0.76], [0.34, 0.76], [0.34, 1.0], [-0.34, 1.0], [-0.34, 0.76]], w: 0.03, d: 0.022 }], 0, 0, front);
        for (let i = -4; i <= 9; i++) for (const s of [-1, 1]) { const u0 = -0.34 + i * 0.075, cut = (u: number, v: number): V3 => [s * u, 0.76 + v, front + 0.008]; const [a, b] = [Math.max(0, -0.34 - u0), Math.min(0.24, 0.34 - u0)]; if (b > a) k.limb(WALNUT, cut(u0 + a, a), cut(u0 + b, b), 0.006, 0.006, 5); }
        k.ball(BRASS, [0.36, 0.74, front + 0.02], 0.016, 9);
      });
      k.mould(OAK, [[-0.41, front], [0.41, front]], [[0, 1.02], [0.02, 1.03], [0.03, 1.06], [0.02, 1.08], [-0.06, 1.08]]);
      curtain(k, -0.4, 0.4, 1.1, 2.2, front - 0.07, 3, 0.35);
      for (const s of [-1, 1]) {
        const c = s * 0.96;
        curtain(k, c - 0.38, c + 0.38, 0.32, 2.2, front - 0.07, 5 + s, 0);
        // step to kneel on, dark within
        k.box(WALNUT, c - 0.4, c + 0.4, 0.1, 0.24, 0.42, front - 0.02);
        k.box(DARKWOOD, c - 0.43, c + 0.43, 0.1, 2.3, 0.4, 0.42);
      }
      // sides: two fields each
      for (const s of [-1, 1]) k.at(s * 1.455, 0, (0.35 + front) / 2, s * Math.PI / 2, () => { const h = (front - 0.4) / 2; k.box(OAK, -h - 0.04, h + 0.04, 0.12, 2.36, -0.03, 0); field(k, WALNUT, -h, h, 0.22, 1.0, 0, 0.05); field(k, WALNUT, -h, h, 1.08, 2.26, 0, 0.05); });
      });
      k.block(-1.55, 1.55, 0, 1.35);
    });
  });
}
/** balustrade of red marble curving round the steps of an altar */
function rounds(k: InKit, x: number, d: number, r: number, a0: number, a1: number) {
  k.one('rounds', () => {
    k.at(x, 0, AXIS + d, 0, () => {
      const P = (a: number, y: number, o = 0): V3 => [Math.cos(a) * (r + o), y, Math.sin(a) * (r + o)];
      const n = Math.max(6, Math.round((Math.abs(a1 - a0) * r) / 0.3));
      for (const [y0, y1, w] of [[FLOOR, 0.42, 0.17], [0.98, 1.12, 0.19]]) {
        // a moulded rail, up the outer side and down the inner
        const H = y1 - y0, S: V2[] = y0 < 0.5 ? [[1, 0], [1, 0.45], [0.95, 0.55], [0.8, 0.62], [0.74, 0.74], [0.74, 0.94], [0.7, 1]] : [[0.62, 0], [0.66, 0.12], [0.8, 0.26], [0.86, 0.4], [1, 0.5], [1.03, 0.66], [1, 0.84], [0.9, 0.96], [0.8, 1]];
        const prof: V2[] = [...S, ...[...S].reverse().map(([o, v]): V2 => [-o, v])], fine = n * 4;
        k.net('marble:#978d83', fine, prof.length - 1, (i, j) => P(a0 + ((a1 - a0) * i) / fine, y0 + H * prof[j][1], w * prof[j][0]), a1 > a0);
        for (const [a, e] of [[a0, 1], [a1, -1]]) for (let j = 1; j + 2 < prof.length; j++) { const q = [prof[0], prof[j], prof[j + 1]].map(([o, v]) => P(a, y0 + H * v, w * o)); if (e * Math.sign(a1 - a0) > 0) k.tri('marble:#978d83', q[0], q[2], q[1]); else k.tri('marble:#978d83', q[0], q[1], q[2]); }
      }
      for (let i = 0; i < n; i++) { const p = P(a0 + ((a1 - a0) * (i + 0.5)) / n, 0); k.at(p[0], 0, p[2], 0, () => k.again('rounds baluster', () => k.lathe('marble:#8f5140', [[0.085, 0.4], [0.085, 0.435], [0.06, 0.445], [0.046, 0.47], [0.056, 0.49], [0.058, 0.505], [0.046, 0.52], [0.07, 0.57], [0.083, 0.625], [0.08, 0.68], [0.062, 0.76], [0.045, 0.835], [0.04, 0.87], [0.056, 0.885], [0.058, 0.9], [0.045, 0.915], [0.05, 0.935], [0.085, 0.95], [0.085, 1.0]], 0, 0, 20))); }
      for (let i = 0; i < 4; i++) { const [u, v] = [a0 + ((a1 - a0) * i) / 4, a0 + ((a1 - a0) * (i + 1)) / 4]; k.solid([P(u, 0, 0.2), P(v, 0, 0.2), P(v, 0, -0.2), P(u, 0, -0.2)].map(([p, , q]): V2 => [p, q])); }
    });
  });
}
/** basin for holy water: a shell of ribs on a turned foot */
function stoup(k: InKit, x: number, z: number) {
  k.one('stoup', () => k.at(x, 0, z, 0, () => k.again('stoup', () => {
    k.box(PINK, -0.29, 0.29, FLOOR - 0.02, FLOOR + 0.075, -0.29, 0.29);
    k.lathe(PINK, [[0.27, FLOOR + 0.075], [0.28, 0.345], [0.27, 0.375], [0.225, 0.395], [0.21, 0.42], [0.215, 0.44], [0.2, 0.46], [0.15, 0.49], [0.115, 0.54], [0.1, 0.6], [0.105, 0.66], [0.135, 0.72], [0.142, 0.76], [0.125, 0.81], [0.098, 0.86], [0.092, 0.89], [0.12, 0.9], [0.125, 0.918], [0.1, 0.935], [0.12, 0.95]], 0, 0, 40);
    // the ribs swell between two edges
    const wall = [[0.12, 0.95], [0.2, 0.975], [0.27, 1.01], [0.33, 1.06], [0.362, 1.11], [0.368, 1.135]] as V2[], n = k.which === 'near' || !k.which ? 120 : 24;
    k.net(PINK, n, 5, (i, j) => { const a = (i / n) * TAU, rib = Math.abs(Math.sin(a * 10)) ** 0.6, r = wall[j][0] * (1 + 0.075 * (rib - 0.6) * Math.sin(((j + 0.4) / 5.8) * Math.PI)); return [Math.sin(a) * r, wall[j][1], Math.cos(a) * r]; });
    k.lathe(PINK, [[0.366, 1.13], [0.385, 1.142], [0.402, 1.165], [0.402, 1.19], [0.388, 1.207], [0.36, 1.21], [0.342, 1.2], [0.332, 1.165], [0.3, 1.12]], 0, 0, 44);
    // water a hand below the rim, a cross of brass standing in it
    k.lathe('marble:#2b3231', [[0.325, 1.142], [0.001, 1.1425]], 0, 0, 40);
    k.fine(() => { k.limb(BRASS, [0, 1.13, -0.02], [0, 1.4, -0.02], 0.009, 0.008, 9); k.limb(BRASS, [-0.075, 1.32, -0.02], [0.075, 1.32, -0.02], 0.008, 0.008, 9); for (const [a, b] of [[0, 1.405], [-0.08, 1.32], [0.08, 1.32]]) k.ball(BRASS, [a, b, -0.02], 0.014, 9); k.ball(BRASS, [0, 1.15, -0.02], [0.04, 0.018, 0.04], 12); });
  })));
}
/** a bound book lying on its back: boards, a round spine with raised bands, the block of leaves */
function book(k: InKit, x: number, y: number, z: number, turn: number, w: number, l: number, h: number, t: Tint) {
  k.at(x, y, z, turn, () => {
    k.box(t, -w / 2, w / 2, 0, 0.004, -l / 2, l / 2);
    k.box(t, -w / 2, w / 2, h - 0.004, h, -l / 2, l / 2);
    k.box('cloth:#d9cfb6', -w / 2 + 0.004, w / 2 - 0.006, 0.004, h - 0.004, -l / 2 + 0.006, l / 2 - 0.006);
    k.net(t, 1, 6, (i, j) => { const a = (j / 6) * Math.PI; return [-w / 2 - Math.sin(a) * h * 0.22, h / 2 - Math.cos(a) * h * 0.5, i ? l / 2 : -l / 2]; });
    for (const e of [-0.3, 0, 0.3]) k.tube('gilt:#b98f45', Array.from({ length: 7 }, (_, j): V3 => { const a = (j / 6) * Math.PI; return [-w / 2 - Math.sin(a) * h * 0.24, h / 2 - Math.cos(a) * h * 0.5, e * l]; }), 0.0016, 5);
  });
}
/** Pixel rectangles in scripts/dom_print.py. U above 1 distinguishes the print sheet from the stained glass. */
function printed(k: InKit, rect: number[], at: (u: number, v: number) => V3, nx = 1, ny = 1) {
  const [x, y, w, h] = rect;
  const uv = (u: number, v: number): V2 => [1 + (x + u * w) / 2048, 1 - (y + (1 - v) * h) / 4080];
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    const [a, b, c, d] = [i / nx, (i + 1) / nx, j / ny, (j + 1) / ny];
    k.tri('script:#ffffff', at(a, c), at(b, c), at(b, d), 1, [uv(a, c), uv(b, c), uv(b, d)]);
    k.tri('script:#ffffff', at(a, c), at(b, d), at(a, d), 1, [uv(a, c), uv(b, d), uv(a, d)]);
  }
}

/** Sewn sections fan out from the gutter. The printed surface itself follows the curl. */
function openBook(k: InKit, x: number, y: number, z: number, w: number, l: number, lean: number, spread: number) {
  k.at(x, y, z, 0, () => {
    const c = Math.cos(lean), s = Math.sin(lean), scale = w / 0.5;
    const on = (u: number, v: number, d: number): V3 => [u, v * s + d * c, -v * c + d * s];
    const at = (u: number, v: number, layer = 1) => {
      const r = Math.abs(2 * u - 1);
      const arch = 0.012 + 0.019 * (1 - Math.exp(-r * 9)) - 0.012 * r * r;
      const wave = 0.0016 * r * Math.sin(v * 8 + u * 12) + 0.002 * Math.cos(u * 14 + v);
      return on(w * (u - 0.5), l * v, 0.005 + layer * scale * (arch + wave));
    };
    const cover: Tint = 'cloth:#691d28', b = w / 2 + 0.006, h = l + 0.006;
    for (const side of [-1, 1]) {
      const a = side < 0 ? -b : 0, d = side > 0 ? b : 0;
      k.quad(cover, on(a, -0.006, 0.005), on(d, -0.006, 0.005), on(d, h, 0.005), on(a, h, 0.005));
      k.quad(cover, on(a, -0.006, 0), on(d, -0.006, 0), on(d, -0.006, 0.005), on(a, -0.006, 0.005));
      k.quad(cover, on(d, h, 0), on(a, h, 0), on(a, h, 0.005), on(d, h, 0.005));
      k.quad(cover, on(b * side, side > 0 ? -0.006 : h, 0), on(b * side, side > 0 ? h : -0.006, 0), on(b * side, side > 0 ? h : -0.006, 0.005), on(b * side, side > 0 ? -0.006 : h, 0.005));
    }
    const edges: Tint[] = ['cloth:#c8b080', 'cloth:#e4d4ae', 'cloth:#f1e1be', 'cloth:#d6c59f'];
    for (let i = 0; i < 9; i++) {
      const edge = edges[i % edges.length], depth = (j: number) => (i + j) / 9;
      for (const end of [0, 1]) {
        k.net(edge, 24, 1, (q, j) => at(end ? 1 - q / 24 : q / 24, end, depth(j)));
        k.net(edge, 5, 1, (q, j) => at(end, end ? q / 5 : 1 - q / 5, depth(j)));
      }
    }
    k.smooth(() => printed(k, [[4, 4, 2040, 1432], [4, 1444, 1528, 1104], [1542, 1446, 500, 368]][spread], at, 24, 5));
    k.quad('cloth:#922238', on(-0.004, -0.045, 0.006), on(0.004, -0.045, 0.006), on(0.004, 0.04, 0.008), on(-0.004, 0.04, 0.008));
  });
}
/** table at the door with leaflets in a rack and a few hymn books */
function bookTable(k: InKit, carol: boolean) {
  k.one('table', () => {
    k.box(OAK, -0.46, 0.46, 0.06, 0.92, -0.27, 0.16);
    const all: V2[] = [[-0.46, -0.27], [-0.46, 0.16], [0.46, 0.16], [0.46, -0.27]];
    k.mould(OAK, all, [[0, 0], [0.05, 0], [0.05, 0.07], [0.035, 0.095], [0.012, 0.11], [0, 0.11]], true);
    k.mould(WALNUT, all, [[0, 0.86], [0.012, 0.865], [0.03, 0.89], [0.05, 0.905], [0.075, 0.915], [0.085, 0.93], [0.08, 0.95], [0.06, 0.96], [-0.2, 0.96]], true);
    k.box(WALNUT, -0.47, 0.47, 0.93, 0.96, -0.28, 0.17);
    for (const e of [-1, 1]) field(k, WALNUT, e < 0 ? -0.42 : 0.02, e < 0 ? -0.02 : 0.42, 0.17, 0.82, 0.16, 0.055);
    for (const e of [-1, 1]) k.at(e * 0.46, 0, -0.055, (e * Math.PI) / 2, () => field(k, WALNUT, -0.18, 0.18, 0.17, 0.82, 0, 0.055));
    k.fine(() => {
      const C: Tint[] = ['cloth:#7e2333', 'cloth:#2f4a6b', 'cloth:#48603f', 'cloth:#3b2a22', 'cloth:#7e2333'];
      let y = 0.96;
      for (let i = 0; i < 4; i++) { const h = 0.022 + 0.008 * k.rnd(); book(k, -0.3 + (k.rnd() - 0.5) * 0.02, y, 0.04, (k.rnd() - 0.5) * 0.35, 0.13, 0.185, h, C[i]); y += h + 0.0005; }
      if (carol) openBook(k, -0.091, 0.961, 0.145, 0.208, 0.153, 0, 2);
      else book(k, -0.1, 0.96, 0.07, 0.4, 0.125, 0.18, 0.026, C[4]);
      // rack of three steps
      for (let q = 0; q < 3; q++) {
        const z = 0.05 - q * 0.085, v = 0.96 + q * 0.07;
        k.box(OAK, 0.03, 0.45, 0.96, v + 0.03, z - 0.075, z - 0.065);
        k.box(OAK, 0.03, 0.45, 0.96, v + 0.035, z + 0.005, z + 0.013);
        for (let i = 0; i < 4; i++) {
          const x = 0.083 + i * 0.103, c: Tint = (['cloth:#ded5c6', 'cloth:#c9b26b', 'cloth:#b9c4cb', 'cloth:#d8b9a4', 'cloth:#a9b79b'] as Tint[])[(i * 2 + q) % 5], deep_ = 0.012 + 0.02 * k.rnd();
          const [a, b, lean] = [x - 0.045, x + 0.045, -0.035];
          // a pile of leaflets leaning back
          const p = (u: number, w: number, d: number): V3 => [u, v + w * 0.17, z + 0.001 + lean * w - d];
          printed(k, [8 + (i + 4 * q) * 170, 2560, 160, 312], (u, v) => p(a + (b - a) * u, v, 0));
          k.quad(c, p(a, 1, 0), p(b, 1, 0), p(b, 1, deep_), p(a, 1, deep_));
          for (const [e, f] of [[a, 1], [b, -1]]) k.quad(c, ...(f > 0 ? [p(e, 0, deep_), p(e, 0, 0), p(e, 1, 0), p(e, 1, deep_)] : [p(e, 0, 0), p(e, 0, deep_), p(e, 1, deep_), p(e, 1, 0)]) as [V3, V3, V3, V3]);
          // Keep the seeded placement of the remaining furniture stable.
          for (let n = 0; n < 8; n++) k.rnd();
        }
      }
    });
  });
}
/** stand with a panel for visitors, a case for offerings beside it */
function stand(k: InKit, x: number, d: number, turn: number, notice: number) {
  k.one('stand', () => {
    k.at(x, FLOOR, AXIS + d, turn, () => {
      k.lathe(IRON, [[0.2, 0], [0.2, 0.012], [0.18, 0.016], [0.05, 0.021], [0.031, 0.034], [0.02, 0.046], [0.02, 1.11]], 0, 0, 24);
      k.limb(IRON, [-0.13, 1.10, 0], [0.13, 1.10, 0], 0.017, 0.017, 12);
      for (const u of [-0.119, 0.119]) k.limb(IRON, [u, 1.041, 0.086], [u, 1.181, -0.086], 0.012, 0.012, 10);
      k.at(0, 1.02, 0, 0, () => {
        const on = (u: number, v: number, back = 0): V3 => [0.48 * (u - 0.5), -0.02 + 0.22 * v - back * 0.775, 0.17 - 0.27 * v - back * 0.632];
        const corners = [[0, 0], [1, 0], [1, 1], [0, 1]];
        const rim = (i: number, back: number) => on(corners[i % 4][0], corners[i % 4][1], back);
        k.quad(IRON, rim(3, 0.013), rim(2, 0.013), rim(1, 0.013), rim(0, 0.013));
        for (let i = 0; i < 4; i++) k.quad(IRON, rim(i, 0), rim(i, 0.013), rim(i + 1, 0.013), rim(i + 1, 0));
        printed(k, [104 + (notice % 2) * 1024, 2884 + Math.floor(notice / 2) * 600, 816, 592], on);
      });
      k.block(-0.22, 0.22, -0.2, 0.2);
    });
  });
}

/** the great crucifix: a cross of light beams, an old carved body, h high from its foot */
function crucified(k: InKit, h: number) {
  k.one('crucified', () => {
    const W: Tint = 'wood:#cf9455', at = (v: number) => v * h;
    // the scan has a small cross of its own, which disappears in this one
    k.box(W, -0.05 * h, 0.05 * h, at(-0.1), at(1.1), -0.108 * h, -0.06 * h);
    k.box(W, -0.42 * h, 0.42 * h, at(0.805), at(0.91), -0.106 * h, -0.058 * h);
    k.box('cloth:#d8caa8', -0.06 * h, 0.06 * h, at(0.965), at(1.02), -0.06 * h, -0.052 * h);
    k.stand('crucified', 0, 0, 0, h, 0, 'wood:#4a2f1d');
  });
}
export function furniture(k: InKit) {
  const front = 1.2;
  // altars at the piers, facing west
  const N = -PIER, S = PIER;
  facing(k, CROSSING - 1.5, N + 0.35, 180, () => altar(k, { pic: 'frauen', kind: 'flat', w: 1.75, t: RED, body: 'marble:#7d655a', shafts: PINK, top: 'niche', crown: 'schotten-madonna', saints: ['catherine', 'veronica'], attic: ['peter-hoffnung', 'hof-engel-a'] }));
  facing(k, CROSSING - 1.5, S - 0.35, 180, () => altar(k, { pic: 'josef', kind: 'flat', w: 1.7, t: RED, body: 'marble:#7d655a', shafts: PINK, top: 'glory', saints: ['zechariah', 'veronica'], attic: ['franz-engel', 'schotten-engel'] }));
  facing(k, PIERS[2] - front, N, 180, () => altar(k, { pic: 'geburt', work: 'katharina', kind: 'round', w: 1.9, t: 'marble:#9c6a5f', body: GREY, shafts: 'marble:#8d4a3e', top: 'picture', saints: ['luke', 'matthew'], attic: ['peter-glaube', 'hof-engel-b'], star: true }));
  facing(k, PIERS[2] - front, S, 180, () => altar(k, { pic: 'katharina', work: 'januar', kind: 'round', w: 2.0, t: RED, body: 'marble:#8a5546', shafts: PINK, top: 'glory', saints: ['peter', 'paul'], attic: ['jesuiten-engel', 'peter-hoffnung'] }));
  facing(k, PIERS[1] - front, S, 180, () => altar(k, { w: 1.9, t: BLACK, body: 'marble:#6d4a40', shafts: 'marble:#7b3a30', top: 'glory', crown: 'madonna', saints: ['antonius', 'francis'], attic: ['hof-engel-b', 'hof-engel-c'] }));
  facing(k, PIERS[0] - front, S, 180, () => altar(k, { pic: 'karl', work: 'geburt', kind: 'neck', neck: 0.76, w: 1.8, t: RED, body: PINK, shafts: PINK, top: 'niche', crown: 'immaculata', saints: ['nepomuk', 'donatus'], attic: ['peter-glaube', 'peter-hoffnung'] }));
  facing(k, PIERS[0] - front, N, 180, () => altar(k, { w: 1.8, t: RED, body: GREY, shafts: BLACK, top: 'niche', crown: 'peter', saints: ['abbot', 'brigitta'], attic: ['hof-engel-a', 'peter-glaube'] }));
  pulpit(k, PIERS[1], N);

  // choir
  const y = STEPS[2].y;
  k.at(0, y - FLOOR, 0, 0, () => facing(k, 67.2, 0, 180, () => highAltar(k, FLOOR)));
  for (const s of [-1, 1]) {
    stalls(k, CROSSING + 6.6, CHOIR_PIERS[2] - 0.6, s, y);
    k.at(0, y - FLOOR, 0, 0, () => facing(k, 60.2, s * 4.7, 180 + s * 14, () => k.at(0, 0, 0, 0, () => altar(k, { ...(s < 0 ? { pic: 'geburt' as const, work: 'nepomuk' as const, upper: 'angels' as const, neck: 0.68 } : { pic: 'karl' as const, neck: 0.76 }), kind: 'neck', w: 1.6, t: RED, body: PINK, shafts: PINK, top: s < 0 ? 'picture' : 'oval', saints: s < 0 ? ['longinus', 'polyhymnia'] : ['simeon', 'priestess'] }), 0.82)));
    chandelier(k, 57.2, s * 2.6, 6.2, 21, 1.15, 10);
  }
  chandelier(k, 49.4, 0, 6.9, 21.5, 1.2, 10);
  wreath(k, 38.6, 0, 9.3, 21.4);
  // floodlights on the capitals and on the altar, turned up to the vault
  const FLOOD: V3 = [1, 0.92, 0.78];
  for (const s of [-1, 1]) {
    for (const [a, b] of [[36.2, 37.6], [47.8, 47.8], [55.6, 57]]) k.light([a, 13.2, AXIS + s * 4.4], FLOOD, 135, [b, 21, AXIS - s * 1.6], 0.45);
    k.light([64.6, 13.6, AXIS + s * 4.7], FLOOD, 230, [68.4, 20.4, AXIS - s * 1.2], 0.4);
    k.light([58.6, 13.4, AXIS + s * 3.4], FLOOD, 150, [68.4, 10.5, AXIS + s * 1.4], 0.9);
  }
  // side choirs
  facing(k, 62.4, -10.4, 180, () => wingedAltar(k));
  tomb(k, 55.2, 11.9);
  facing(k, 62.5, 10.4, 180, () => { k.at(0, 0, 0, 0, () => altar(k, { w: 1.7, t: RED, body: GREY, shafts: PINK, top: 'glory', crown: 'sorrows', saints: ['david', 'ludwig'] }), 0.9); });

  // middle of the church: the table of today, the reading desk, the great crucifix over them
  k.at(28.6, 0, AXIS, -Math.PI / 2, () => {
    for (const [i, w] of [[0, 4.4], [1, 4.05]]) k.box('marble:#b7a48e', -w, w, FLOOR - 0.02 + i * 0.15, FLOOR + (i + 1) * 0.15, -3.1 + i * 0.35, 3.1 - i * 0.35);
    k.box('marble:#d2c8b8', -1.15, 1.15, FLOOR + 0.3, 1.45, -0.55, 0.55);
    k.box('marble:#ddd4c6', -1.35, 1.35, 1.45, 1.6, -0.7, 0.7);
    k.fine(() => {
      const M: Tint = 'marble:#c6bbab', y0 = FLOOR + 0.3;
      // each step ends in a round nose, and is laid of slabs
      for (const [i, w, d] of [[0, 4.4, 3.1], [1, 4.05, 2.75]]) {
        const top = FLOOR + (i + 1) * 0.15;
        k.mould('marble:#b7a48e', [[-w, -d], [-w, d], [w, d], [w, -d]], [[0, top - 0.055], [0.008, top - 0.05], [0.022, top - 0.042], [0.028, top - 0.028], [0.024, top - 0.012], [0.012, top - 0.002], [-0.02, top + 0.0005]], true);
        if (i) { for (let q = -3; q <= 3; q++) k.box('plain:#4a4236', q * 1.01 - 0.0016, q * 1.01 + 0.0016, top - 0.01, top + 0.0009, -d + 0.02, d - 0.02); for (const q of [-1.55, -0.02, 1.5]) k.box('plain:#4a4236', -w + 0.02, w - 0.02, top - 0.01, top + 0.0009, q - 0.0016, q + 0.0016); }
      }
      // foot and blind arches round the block, a hollow under the slab
      const all: V2[] = [[-1.15, -0.55], [-1.15, 0.55], [1.15, 0.55], [1.15, -0.55]];
      k.mould(M, all, [[0, y0], [0.05, y0], [0.05, y0 + 0.06], [0.03, y0 + 0.085], [0.012, y0 + 0.1], [0, y0 + 0.1]], true);
      k.mould(M, all, [[0, 1.36], [0.012, 1.365], [0.02, 1.38], [0.05, 1.4], [0.1, 1.43], [0.12, 1.45], [0, 1.4501]], true);
      const arcade = (hw: number, n: number) => {
        const w = (2 * hw) / n;
        for (let i = 0; i < n; i++) {
          const c = -hw + (i + 0.5) * w, o = outline({ x: c, y: y0 + 0.14, w: w * 0.78, h: 0.62, top: 'gothic' });
          k.bars(M, [{ p: [...o, o[0]], w: 0.032, d: 0.026 }], 0, 0, 0);
          k.tube(M, circle(16, (a) => [c + Math.sin(a) * w * 0.17, y0 + 0.53 + Math.cos(a) * w * 0.17, 0.004]), 0.009, 7);
          for (let q = 0; q < 4; q++) k.ball(M, [c + Math.sin(q * 1.571) * w * 0.08, y0 + 0.53 + Math.cos(q * 1.571) * w * 0.08, 0.002], [w * 0.066, w * 0.066, 0.009], 9);
        }
      };
      for (const turn of [0, 1, 2, 3]) k.at(0, 0, 0, (turn * Math.PI) / 2, () => k.at(0, 0, turn % 2 ? 1.15 : 0.55, 0, () => arcade(turn % 2 ? 0.5 : 1.09, turn % 2 ? 2 : 5)));
    });
    k.one('cloth', () => { for (const turn of [0, Math.PI]) k.at(0, 0, 0, turn, () => linen(k, 1.37, 1.6, 0, 0.72, 0.26)); });
    k.fine(() => { crucifix(k, 0, 1.608, 0.243, 0.62); k.at(0.42, 1.608, -0.2, Math.PI, () => { k.quad(OAK, [-0.17, 0.02, 0.12], [0.17, 0.02, 0.12], [0.17, 0.13, -0.12], [-0.17, 0.13, -0.12]); k.box(OAK, -0.17, 0.17, 0, 0.02, -0.12, 0.12); k.box(OAK, -0.15, 0.15, 0.02, 0.11, -0.12, -0.1); openBook(k, 0, 0.024, 0.115, 0.29, 0.22, 0.4, 1); }); });
    for (const s of [-1, 1]) { candlestick(k, s * 1.1, 1.61, 0, 0.22, SILVER, 0.3); }
    flowers(k, 1.75, FLOOR + 0.3, 1.25, 1.0, 'cloth:#e8c33c', 'marble:#7d6f60', 18);
    k.at(-3.0, FLOOR + 0.3, 1.5, 0.35, () => { k.slab('marble:#d2c8b8', [[-0.32, 0], [0.32, 0], [0.38, 1.05], [-0.38, 1.05]], -0.2, 0.2); k.quad(BRASS, [-0.36, 1.06, 0.24], [0.36, 1.06, 0.24], [0.36, 1.24, -0.2], [-0.36, 1.24, -0.2]); openBook(k, 0, 1.068, 0.225, 0.5, 0.36, 0.39, 0); });
    k.block(-1.4, 1.4, -0.75, 0.75);
    k.block(-3.45, -2.6, 1.2, 1.8);
    k.at(0, 9.0, -3.2, 0, () => crucified(k, 3.9));
    for (const s of [-1, 1]) k.limb(IRON, [s * 1.3, 12.5, -3.52], [s * 1.6, 21.5, -3.52], 0.01, 0.01, 4);
    for (const s of [-1, 1]) k.light([s * 3.4, 12, 9], [1, 0.86, 0.68], 150, [0, 1.4, 0], 0.9);
    k.light([0, 6, 5], [1, 0.84, 0.64], 80, [0, 11.4, -3.2], 0.93);
  });
  for (const s of [-1, 1]) rounds(k, CROSSING - 1.4, s * (PIER - 0.2), 3.5, Math.PI - s * 0.7, Math.PI + s * 0.54);

  // pews, chairs and the way between them
  for (const s of [-1, 1]) {
    k.at(0, 0, AXIS + s * 3.05, Math.PI / 2, () => {
      // none where the altars and the pulpit stand
      for (let i = 0; i < 4; i++) pew(k, 1.28, -6.6 + i * 0.99);
      for (let i = 0; i < 2; i++) pew(k, 1.28, 5.3 + i * 0.99);
      k.block(-1.34, 1.34, -7.35, -3.2);
      k.block(-1.34, 1.34, 4.5, 6.75);
    });
    for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) if (k.rnd() > 0.03) chair(k, 12.6 + i * 0.94 + (k.rnd() - 0.5) * 0.07, AXIS + s * (1.55 + j * 0.56) + (k.rnd() - 0.5) * 0.05, Math.PI / 2 + (k.rnd() - 0.5) * 0.12);
    k.block(12.2, 18.6, AXIS + s * (s > 0 ? 1.25 : 4.1), AXIS + s * (s > 0 ? 4.1 : 1.25));
    k.at(0, 0, AXIS + s * 11.7, Math.PI / 2, () => { for (let i = 0; i < 9; i++) pew(k, 1.75, 12.0 + i * 0.99); k.block(-1.82, 1.82, 11.3, 20.4); });
    k.at(0, 0, AXIS + s * 10.6, Math.PI / 2, () => { for (let i = 0; i < 7; i++) pew(k, 1.9, 40.5 + i * 0.99); k.block(-1.96, 1.96, 39.8, 47.0); });
  }
  // the iron fence across the church at the first piers, its gates open
  const f = WEST_END + 4.6;
  for (const s of [-1, 1]) {
    grille(k, [f, AXIS + s * (NAVE + 0.75)], [f, AXIS + s * 1.75], 2.3);
    grille(k, [f, AXIS + s * 1.75], [f + 1.5, AXIS + s * 2.35], 2.3);
    grille(k, [f, AXIS + s * (NAVE + 0.75)], [WEST_END + 0.6, AXIS + s * (PIER + 0.4)], 2.3);
    // gates of the west chapels
    const g = s > 0 ? 14.9 : -14.9;
    grille(k, [WEST_END - 0.35, AXIS + g + 1.2], [WEST_END - 0.35, AXIS + g - 1.2], 3.4);
  }
  baldachin(k, -15.4, 10.2, true);
  baldachin(k, -15.4, -10.2, false);
  votives(k, PIERS[1] + 2.1, PIER, Math.PI / 2);
  votives(k, -12.7, 13.1, Math.PI / 2);
  votives(k, -13.2, -13.6, Math.PI / 2 + 0.3, 0.55);
  k.at(-12.0, 0, AXIS + 10.9, -Math.PI / 2, () => { for (let i = 0; i < 2; i++) pew(k, 0.95, -1.3 - i * 1.0); k.block(-1.01, 1.01, -2.8, -0.9); });

  organ(k);
  organFoot(k, PIERS[2]);

  // tablets on the aisle walls
  const T: Record<string, Tint> = { slab0: RED, slab1: BLACK, slab2: TOMB, slab3: TOMB, slab4: RED, slab5: PINK };
  const HIGH: Record<string, number> = { slab: 1.46, prophet: 1.75, scroll: 1.75, singers: 1.5, magi: 1.35, tondo: 1.35, temple: 1.4, kneeler: 1.45 };
  HUNG.forEach((list, side) => against(k, side ? -1 : 1, WALL, (X) => list.forEach(([x, , what], i) => k.at(X(x), 0, 0.12, 0, () => {
    if (what === 'confessional') confessional(k, 0);
    else if (T[what]) {
      // as large as fits under the corbels of the arches
      const c = SHEET[what as Sheet], w = what === 'slab4' ? 1.3 : 1.12, style = what === 'slab4' ? 1 : i + side, y = what === 'slab4' ? 1.55 : 1.4;
      k.at(0, y, 0, 0, () => tablet(k, what as Sheet, 0, 0, w, T[what], style), Math.min(1, (3.46 - y) / ((w * (c[3] - c[1]) * RATIO) / (c[2] - c[0]) + [0.75, 1.18, 0.72][style % 3])));
    }
    else if (what === 'provost' || what === 'ensign' || what === 'arms') graveSlab(k, what);
    else if (what === 'fabri') bishopTomb(k);
    else if (what === 'baroque') k.one('epitaph', () => k.stand(what, 0, 1.02, -0.1, 2.44, 0, 'skin:#93836a', 0, { back: 0 }));
    else epitaph(k, what, what === 'slab' ? 1.33 : 1.4, HIGH[what], ([RED, TOMB, 'marble:#7d655a', BLACK] as Tint[])[(i + side) % 4]);
  }))));

  // spots on the tombs of the choir aisles
  for (const s of [-1, 1]) for (const x of [44, 51.6]) k.light([x, 6.4, AXIS + s * 10.2], WARM, 90, [x, 2.1, AXIS + s * WALL], 0.72);

  // chandeliers in the arches, plain lamps over the aisles
  const all = [WEST_END, ...PIERS, GATE];
  for (const s of [-1, 1]) {
    for (let i = 1; i + 1 < all.length; i++) chandelier(k, (all[i] + all[i + 1]) / 2, s * PIER, 5.6, 20, 1, 8);
    for (let i = 0; i + 1 < all.length; i++) for (const e of [-2.4, 2.4]) pendant(k, (all[i] + all[i + 1]) / 2 + e, s * 11.8, 7.4, 20);
    for (const x of [43.8, 51.6]) pendant(k, x, s * 11.8, 7, 20);
    pendant(k, 25.5, s * 23.5, 8, 19);
    k.at(0, 0, 0, 0, () => chandelier(k, 59.4, s * 11.6, 5.2, 21, 0.9, 6));
  }
  for (const x of [-28.4, -24.6]) for (const s of [-1, 1]) pendant(k, x, s * 2.6, 5.1, 7.4);
  chandelier(k, -13.9, 0, 7.2, 27, 1.2, 10);
  // the entrance hall
  for (const s of [-1, 1]) {
    k.at(-25.2, 0, AXIS + s * NAVE, s > 0 ? Math.PI : 0, () => {
      doors(k, 0, FLOOR, 1.5, 4.1, 0.08, true);
      k.surround(STONE, { x: 0, y: FLOOR, w: 1.56, h: 3.9, top: 'gothic' }, 0.2, 0, 0.16, true);
      tablet(k, s > 0 ? 'slab4' : 'slab5', s > 0 ? 3.25 : -3.25, 1.9, s > 0 ? 1.25 : 0.95, RED, 2);
      stoup(k, s * -2.75, 1.0);
      k.block(s * -2.75 - 0.4, s * -2.75 + 0.4, 0.55, 1.45);
    });
    stand(k, -19.4, s * 3.9, Math.PI / 2 + s * 0.5, s > 0 ? 1 : 0);
    k.at(-20.9, FLOOR, AXIS + s * 4.12, Math.PI / 2, () => { bookTable(k, s > 0); k.block(-0.55, 0.55, -0.35, 0.25); });
  }
  stand(k, 2.6, -1.95, -0.6, 2);
  stand(k, 50.6, 14.2, 2.4, 3);
  // sculpture against the walls of the tower halls, under canopies
  const GREAT: Array<[number, number, string, number, number]> = [[22.36, 1, 'pieta', 1.75, 0.95], [28.64, 1, 'moses', 2.1, 0.85], [22.36, -1, 'dolorosa', 1.7, 0.7], [28.64, -1, 'risen', 2.15, 0.5]];
  for (const [x, s, scan, h, w] of GREAT) k.at(x, 0, AXIS + s * 21, x < 25 ? Math.PI / 2 : -Math.PI / 2, () => k.one('monument', () => {
    const [, hd] = half(scan), d = 2 * hd * h + 0.12, y = scan === 'risen' ? 1.35 : 1.05, b = -0.46;
    k.box(GREY, -w, w, FLOOR, y, b, b + d);
    k.mould(GREY, [[-w, b], [-w, b + d], [w, b + d], [w, b]], [[0.07, FLOOR], [0.07, 0.4], [0.02, 0.46], [0, 0.52], [0, y - 0.16], [0.03, y - 0.12], [0.07, y - 0.06], [0.07, y], [0, y + 0.02]]);
    k.fine(() => k.bars(GREY, [{ p: [[-w + 0.12, 0.62], [w - 0.12, 0.62], [w - 0.12, y - 0.24], [-w + 0.12, y - 0.24], [-w + 0.12, 0.62]], w: 0.05, d: 0.04 }], 0, 0, b + d));
    k.stand(scan, 0, y, b + d / 2, h, 0, WHITE);
    k.light([0, y + h + 1.6, 3], WARM, 30, [0, y + h * 0.5, 0], 0.8);
    k.block(-w - 0.05, w + 0.05, b, b + d + 0.05);
  }));
}

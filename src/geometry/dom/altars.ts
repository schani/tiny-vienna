import { capital, cornice, finial, scroll, spandrel, swag, vine, wing } from './pock';
import { AXIS } from '../heroes/domRoof';
import { band, outline, type Tint, type V2, type V3 } from '../heroes/churchKit';
import { FLOOR, type InKit } from './insideKit';
import { cartouche, clouds, festoon, leaf, rays } from './ornament';
import { RATIO, SHEET, type Sheet } from './sheet';

/**
 * Altars of the cathedral. After "Hochaltar im Stephanddom Wien Innenstadt in Farbe", "Stephansdom innere Seitenaltäre - 2", "- 5" and "- 7",
 * "Stephansdom Josephsaltar", "Stephansdom Frauenaltar" and "Wien, Stephansdom, Wiener Neustädter Altar", all Commons.
 * Each is drawn in a frame of its own: x across, y up, z = 0 the back, +z toward who stands before it.
 */

export const RED: Tint = 'marble:#613a30', PINK: Tint = 'marble:#947468', GREY: Tint = 'marble:#7a7771', BLACK: Tint = 'marble:#1f2427', WHITE: Tint = 'skin:#b9b0a2';
export const GOLD: Tint = 'gilt:#e0a93f', SILVER: Tint = 'silver:#c4c1b8', BRASS: Tint = 'brass:#d3a64e', WAX: Tint = 'wax:#efe6cf', LINEN: Tint = 'cloth:#e9e5dc';
export const WARM: V3 = [1, 0.72, 0.42], SPOT: V3 = [1, 0.84, 0.64];

/** candle burning on whatever stands under it */
export function candle(k: InKit, x: number, y: number, z: number, h: number, r = 0.0145, lit = true) {
  // straight, a hand high to an arm long; the rim round the wick is melted, a run or two of wax down the side
  k.lathe(WAX, [[r, y], [r, y + h - 0.012], [r * 0.93, y + h - 0.004], [r * 0.8, y + h - 0.001], [r * 0.6, y + h - 0.005], [0.001, y + h - 0.008]], x, z, 12);
  k.fine(() => { for (const [a, l] of [[y * 9 + x * 31, 0.05], [y * 5 + z * 27 + 2, 0.028]]) k.limb(WAX, [x + Math.cos(a) * r * 0.93, y + h - 0.004, z + Math.sin(a) * r * 0.93], [x + Math.cos(a) * r, y + h - l, z + Math.sin(a) * r], 0.0022, 0.0034, 6); k.limb('plain:#1c1712', [x, y + h - 0.009, z], [x + 0.001, y + h + 0.007, z], 0.0011, 0.0009, 5); });
  if (lit) k.flame(x, y + h, z, 0.05 + 0.5 * r);
}
export function candlestick(k: InKit, x: number, y: number, z: number, h: number, t: Tint = SILVER, wax = 0.5) {
  k.one('candlestick', () => {
    k.at(x, y, z, 0, () => {
      k.again(`candlestick ${h.toFixed(3)} ${t}`, () => {
        k.either(() => {
          // a small one is slender too
          const q = Math.min(1, 0.42 + h * 0.62), L = (p: V2[], seg = 20) => k.lathe(t, p.map(([r, v]): V2 => [r * q, v * h]), 0, 0, seg);
          L([[0.105, 0.012], [0.108, 0.022], [0.1, 0.034], [0.092, 0.04], [0.094, 0.05], [0.07, 0.072], [0.04, 0.105], [0.026, 0.14], [0.02, 0.17], [0.03, 0.182], [0.032, 0.192], [0.02, 0.204], [0.018, 0.23], [0.026, 0.27], [0.037, 0.315], [0.038, 0.345], [0.03, 0.385], [0.017, 0.42], [0.024, 0.432], [0.024, 0.442], [0.0145, 0.455], [0.016, 0.52], [0.019, 0.62], [0.0155, 0.7], [0.014, 0.735], [0.026, 0.75], [0.027, 0.762], [0.015, 0.776], [0.016, 0.8], [0.029, 0.84], [0.032, 0.865], [0.022, 0.895], [0.015, 0.91], [0.02, 0.925], [0.05, 0.945], [0.062, 0.957], [0.064, 0.966], [0.06, 0.972], [0.022, 0.968], [0.021, 0.972], [0.021, 1.0], [0.017, 1.002], [0.001, 0.99]]);
          k.ring(3, 0.095 * q, () => { k.ball(t, [0, 0.011, 0], [0.02 * q, 0.011, 0.022 * q], 9); k.volute(t, 0, h * 0.055, 0.022 * q, -0.008, 0.008, 1, 1.4); });
          k.fine(() => { k.ring(6, 0.033 * q, () => leaf(k, t, 0, h * 0.285, 0, 0.032 * q, h * 0.1, 0.012)); k.ring(6, 0.024 * q, () => leaf(k, t, 0, h * 0.81, 0, 0.026 * q, h * 0.075, 0.014), 0.3); });
        }, () => k.lathe(t, [[0.12, 0], [0.03, 0.17], [0.03, h * 0.9], [0.07, h]], 0, 0, 6));
      });
      candle(k, 0, h, 0, wax);
    });
  });
}
const TAU = Math.PI * 2;
/** Roses, lilies and chrysanthemums with their leaves in a blown vase, h high in all */
export function flowers(k: InKit, x: number, y: number, z: number, h: number, bloom: Tint = 'cloth:#eee6d8', pot: Tint = 'glass:#8fa79a', n = 13) {
  k.one('flowers', () => {
    k.at(x, y, z, 0, () => {
      // Use the same finish as the leaves. Linen's warp and weft gave every petal a visible grid up close.
      const petal = bloom.replace(/^cloth:/, 'plain:');
      const POT = pot.startsWith('glass') ? 'marble:#5c6f66' : pot, STEM: Tint = 'plain:#3d5a2c', LEAVES: Tint[] = ['plain:#46682f', 'plain:#3c5c2a', 'plain:#54733a'];
      k.lathe(POT, ([[0.075, 0], [0.085, 0.008], [0.08, 0.025], [0.05, 0.045], [0.046, 0.06], [0.07, 0.09], [0.105, 0.15], [0.118, 0.21], [0.108, 0.28], [0.08, 0.34], [0.074, 0.365], [0.09, 0.392], [0.1, 0.4], [0.094, 0.403], [0.066, 0.37], [0.001, 0.36]] as V2[]).map(([r, v]): V2 => [r * h, v * h]), 0, 0, 28);
      const turned = (to: V3, draw: (at: (p: V3) => V3) => void) => {
        // a frame whose y looks along `to`
        const l = Math.hypot(...to), Y = to.map((c) => c / l) as V3, a = Math.hypot(Y[0], Y[2]) || 1, X: V3 = a > 0.01 ? [Y[2] / a, 0, -Y[0] / a] : [1, 0, 0], Z: V3 = [X[1] * Y[2] - X[2] * Y[1], X[2] * Y[0] - X[0] * Y[2], X[0] * Y[1] - X[1] * Y[0]];
        draw(([p, q, r]) => [X[0] * p + Y[0] * q + Z[0] * r, X[1] * p + Y[1] * q + Z[1] * r, X[2] * p + Y[2] * q + Z[2] * r]);
      };
      // The hall draws and lights both faces. A second, offset skin used to cut through
      // the first on every fold. Spend those triangles on the margins and midribs.
      let phase = 0;
      const flower = (c: V3, to: V3, r: number, open: number, kind: number) => turned(to, (at) => {
        const point = (a: number, d: number, y: number, w = 0): V3 => {
          const [X, Y, Z] = at([r * (d * Math.cos(a) - w * Math.sin(a)), r * y, r * (d * Math.sin(a) + w * Math.cos(a))]);
          return [c[0] + X, c[1] + Y, c[2] + Z];
        };
        // Keep the kit's original two samples per petal in 3, 4, 5 and
        // 6-petal whorls. Otherwise varying the species here also rearranges
        // the votive candles later in the same bake. Expand the samples locally.
        const pairs = open < .52 ? 7 : open < .9 ? 12 : 18;
        const seeds = Array.from({ length: pairs * 2 }, () => k.rnd());
        let index = 0;
        const vary = () => (seeds[index % seeds.length] + .61803398875 * Math.floor(index++ / seeds.length)) % 1;
        const lily = kind === 1, mum = kind === 2;
        // Two alternating whorls of tepals, narrow rays around a disc, or an
        // imbricated rose. The outer petals open first and roll back at their lip.
        const rows = lily ? [3, 3] : mum ? [7, 10, 13] : open < .5 ? [3, 4, 5] : [3, 5, 7];
        rows.forEach((count, row) => {
          const layer = row / (rows.length - 1);
          for (let q = 0; q < count; q++) {
            const a = phase + q * TAU / count + row * (lily ? Math.PI / 3 : 2.4) + .16 * (vary() - .5);
            const lean = open * (lily ? .78 + .25 * layer : .18 + .82 * layer);
            const curl = .82 + .32 * vary(), twist = (vary() - .5) * .38;
            const n = mum ? 4 : 6, m = mum ? 4 : lily ? 9 : 7;
            k.net(petal, n, m, (i, j) => {
              const u = 2 * i / n - 1, t = Math.sin(j / m * Math.PI / 2);
              const v = t * (1 - (lily ? .065 : mum ? .08 : .095) * u * u + .04 * twist * u);
              const arc = Math.sin(Math.PI * v);
              const width = lily ? .42 * (.035 + arc ** .66) : mum ? .151 * (.15 + arc ** .45) : (.34 + layer * .23) * (.23 + arc ** .47) * (.53 + v);
              const vein = (i === n / 2 ? -.032 : .013 * Math.cos(3 * Math.PI * u)) * arc;
              const fold = width * u * u * (.39 - .26 * v) + vein + twist * u * v;
              const radius = (lily ? .04 : .06 + .07 * layer) + (lily ? 1.26 : 1) * lean * v ** 1.4 + .19 * arc - .15 * fold;
              const height = mum ? (.96 - .53 * lean) * v + .12 * arc + fold :
                (.94 - .29 * lean) * v + .23 * arc - .31 * lean * curl * v ** 4 + fold;
              // Cup the sides around the centre, keeping the narrow tip round.
              const wrap = lily || mum ? 0 : u * width / (radius + .1);
              return point(a + wrap + twist * v, radius, height, lily || mum ? u * width : 0);
            }, false, .84 + .1 * layer + .06 * vary());
          }
        });
        if (lily) for (let i = 0; i < 6; i++) {
          const a = phase + i * TAU / 6, tip = point(a, .24, .81 + .14 * vary());
          k.tube('plain:#c3b667', [c, point(a, .08, .49), tip], .018 * r, 4);
          k.tube('plain:#a26328', [tip, point(a, .29, 1, .09)], .037 * r, 5);
        }
        if (mum) {
          k.tube(STEM, [c, point(0, 0, .68)], r * .095, 5);
          k.ball('plain:#d5a14b', point(0, 0, .74), r * .21, 7);
        }
        k.ball(STEM, c, r * .18, 6);
        for (let q = 0; q < 5; q++) {
          const a = q * TAU / 5;
          k.tri(STEM, point(a, .11, .09, -.105), point(a, .11, .09, .105), point(a, .48, -.08));
        }
      });
      const leaf_ = (c: V3, to: V3, l: number, t: Tint, twist: number, narrow = false) => turned(to, (at) => k.net(t, 4, 7, (i, j) => {
        const u = i / 2 - 1, v = j / 7, w = l * (narrow ? .105 : .21) * (.025 + Math.sin(Math.PI * v ** .84) ** .79);
        const bend = l * .31 * v * v + w * (i === 2 ? -.11 : Math.abs(u) * .28);
        const angle = twist * v;
        const [X, Y, Z] = at([Math.cos(angle) * u * w - Math.sin(angle) * bend, l * v, Math.sin(angle) * u * w + Math.cos(angle) * bend]);
        return [c[0] + X, c[1] + Y, c[2] + Z];
      }));
      k.either(() => {
        const r = h * 0.095, first = k.rnd();
        phase = first * TAU;
        for (let i = 0; i < n; i++) {
          const a = phase + i * 2.4, u = Math.sqrt((i + 0.4) / n), top: V3 = [Math.cos(a) * u * h * 0.32, h * (0.91 - u * u * 0.23 + (i ? k.rnd() : first) * 0.036), Math.sin(a) * u * h * 0.32];
          const mid: V3 = [top[0] * 0.55, h * 0.36 + (top[1] - h * 0.36) * 0.6, top[2] * 0.55], foot_: V3 = [top[0] * 0.14, h * 0.36, top[2] * 0.14];
          k.tube(STEM, [foot_, mid, top], h * 0.0065, 6);
          const to: V3 = [top[0] - mid[0] * 0.8, (top[1] - mid[1]) + h * 0.06, top[2] - mid[2] * 0.8];
          const kind = i % 5 === 1 ? 1 : i % 5 === 2 ? 2 : 0;
          flower(top, to, r * (.86 + .25 * k.rnd()), i % 4 === 3 ? .35 : .75 + .3 * k.rnd(), kind);
          // Attach each leaf to a segment of the actual stem. The lowest
          // ones arch over the lip of the vase, at different heights.
          for (let q = 0; q < (i < 9 ? 4 : 3); q++) {
            const basal = q === 3, b = a + (basal ? .21 : 1.5 + q * 2.1);
            const start = q === 2 ? mid : foot_, end = q === 2 ? top : mid;
            const f = basal ? h * (.067 + .018 * Math.sin(a * 3)) / (mid[1] - foot_[1]) : [.39, .74, .34][q];
            const at = start.map((v, j) => v + (end[j] - v) * f) as V3;
            const lift = basal ? .25 + .14 * Math.cos(a) : .2 + .4 * k.rnd();
            const length = basal ? .19 + .035 * Math.sin(a) : .15 + .06 * k.rnd();
            leaf_(at, [Math.cos(b), lift, Math.sin(b)], h * length, LEAVES[(i + q) % 3], basal ? .35 * Math.cos(a) : k.rnd() * 1.2 - .6, kind === 1);
          }
        }
      }, () => { k.ball('plain:#48602f', [0, h * 0.6, 0], [h * 0.3, h * 0.22, h * 0.3], 6); k.ball(bloom, [0, h * 0.8, 0], [h * 0.3, h * 0.17, h * 0.3], 6); });
    });
  });
}
/** Crucifix of an altar, cast in brass: a three-sided foot on scrolls, a knot, a cross with trefoil ends and rays in its angles; its figure is a scan */
export function crucifix(k: InKit, x: number, y: number, z: number, h: number, t: Tint = BRASS) {
  k.one('crucifix', () => {
    k.at(x, y, z, 0, () => {
      const foot = 0.28 * h, H = h - foot;
      k.again(`crucifix ${h.toFixed(3)} ${t}`, () => {
        const L = (p: V2[]) => k.lathe(t, p.map(([r, v]): V2 => [r * h, v * h]), 0, 0, 20);
        L([[0.125, 0.018], [0.128, 0.026], [0.118, 0.036], [0.108, 0.04], [0.11, 0.05], [0.085, 0.066], [0.05, 0.09], [0.032, 0.12], [0.022, 0.15], [0.034, 0.158], [0.036, 0.166], [0.022, 0.176], [0.02, 0.19], [0.034, 0.208], [0.041, 0.226], [0.036, 0.246], [0.02, 0.262], [0.026, 0.27], [0.024, 0.28], [0.01, 0.29]]);
        k.ring(3, h * 0.11, () => { k.ball(t, [0, h * 0.012, 0], [h * 0.022, h * 0.012, h * 0.026], 9); k.volute(t, 0, h * 0.05, h * 0.026, -0.01, 0.01, 1, 1.5); });
        const bar = foot + H * 0.845, reach = H * 0.36, w = H * 0.052;
        // the cross itself: a board with a raised rim, budding at its ends
        const arms: V2[] = [[-w, foot], [w, foot], [w, bar - w], [reach, bar - w], [reach, bar + w], [w, bar + w], [w, h], [-w, h], [-w, bar + w], [-reach, bar + w], [-reach, bar - w], [-w, bar - w]];
        k.slab(t, arms, -0.008, 0.004, true);
        k.bars(t, [{ p: [...arms, arms[0]], w: w * 0.32, d: 0.007 }], 0, 0, 0.003);
        for (const [a, b, turn] of [[0, h, 0], [-reach, bar, Math.PI / 2], [reach, bar, -Math.PI / 2]]) {
          const at = (u: number, v: number): V3 => [a + u * Math.cos(turn) - v * Math.sin(turn), b + u * Math.sin(turn) + v * Math.cos(turn), 0];
          for (const [u, v, r] of [[0, 0.075, 0.036], [-0.05, 0.02, 0.031], [0.05, 0.02, 0.031]]) {
            const c = at(u * H, v * H), R = r * H;
            k.tube(t, Array.from({ length: 21 }, (_, i): V3 => [c[0] + Math.cos((i / 20) * Math.PI * 2) * R, c[1] + Math.sin((i / 20) * Math.PI * 2) * R, 0]), R * 0.24, 8);
            k.ball(t, c, [R * 0.8, R * 0.8, R * 0.42], 9);
          }
          const tip = at(0, 0.125 * H);
          k.ball(t, tip, H * 0.012, 8);
        }
        k.fine(() => {
          // rays in the four angles
          for (let q = 0; q < 4; q++) for (let i = -2; i <= 2; i++) { const a = ((q + 0.5) * Math.PI) / 2 + i * 0.2, l = H * (0.2 - 0.028 * Math.abs(i) + 0.02 * (i & 1)); k.limb(GOLD, [Math.cos(a) * w, bar + Math.sin(a) * w, -0.002], [Math.cos(a) * l, bar + Math.sin(a) * l, -0.002], H * 0.009, H * 0.0015, 5); }
          // the scroll over his head
          k.net(SILVER, 8, 3, (i, j) => [(-0.5 + i / 8) * H * 0.13, bar + H * (0.062 + j * 0.013), 0.012 + H * 0.007 * Math.sin((i / 8) * Math.PI * 2)]);
        });
      });
      k.stand('crucified', 0, foot + H * 0.02, 0, H * 0.96, 0, t === SILVER ? 'gilt:#cf9a45' : SILVER, 0, { back: -0.024 });
    });
  });
}
/** Block of an altar or a pedestal, finished all round: foot and cornice run along both sides to the wall behind, every face has its sunk panel */
export function socle(k: InKit, t: Tint, trim: Tint, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, o: { out?: number; field?: Tint; panels?: boolean; /** to be seen from behind, too */ back?: boolean } = {}) {
  const u = o.out ?? 0.07, h = y1 - y0, f = Math.min(0.24, h * 0.2), c = Math.min(0.2, h * 0.18), m0 = (x0 + x1) / 2, path: V2[] = o.back ? [[m0, z0], [x0, z0], [x0, z1], [x1, z1], [x1, z0], [m0, z0]] : [[x0, z0], [x0, z1], [x1, z1], [x1, z0]];
  k.box(t, x0, x1, y0, y1 - 0.005, z0, z1);
  k.mould(trim, path, [[u, y0], [u, y0 + f * 0.5], [u * 0.8, y0 + f * 0.56], [u * 0.9, y0 + f * 0.64], [u * 0.8, y0 + f * 0.73], [u * 0.4, y0 + f * 0.82], [u * 0.25, y0 + f * 0.95], [0, y0 + f]]);
  k.mould(trim, path, [[0, y1 - c], [u * 0.2, y1 - c * 0.92], [u * 0.25, y1 - c * 0.8], [u * 0.55, y1 - c * 0.66], [u * 0.9, y1 - c * 0.5], [u, y1 - c * 0.42], [u, y1 - c * 0.1], [u * 0.9, y1], [-0.02, y1]]);
  k.deck(trim, [[x0, z0], [x0, z1], [x1, z1], [x1, z0]], y1 - 0.004);
  if (o.panels === false) return;
  const panel = (w: number, z: number) => {
    const m = Math.min(0.12, w * 0.16), a = w / 2 - m, b0 = y0 + f + m * 0.8, b1 = y1 - c - m * 0.8;
    if (a < 0.06 || b1 - b0 < 0.12) return;
    const p: V2[] = [[-a, b0], [a, b0], [a, b1], [-a, b1]];
    k.sheet(o.field ?? trim, p, [], z + 0.003);
    k.bars(t, [{ p: [...p, p[0]], w: 0.045, d: 0.022 }], 0, 0, z);
  };
  k.at((x0 + x1) / 2, 0, 0, 0, () => panel(x1 - x0, z1));
  for (const s of [-1, 1]) k.at(s < 0 ? x0 : x1, 0, (z0 + z1) / 2, (s * Math.PI) / 2, () => panel(z1 - z0, 0));
  // a pier or a pillar covers the middle of a wide back
  const parts = x1 - x0 > 1.5 ? 2 : 1;
  if (o.back) for (let i = 0; i < parts; i++) k.at(x0 + ((i + 0.5) * (x1 - x0)) / parts, 0, z0, Math.PI, () => panel((x1 - x0) / parts, 0));
}
/** sunk panel in a moulded frame on the back of a wall at z, which looks away from the room */
function behind(k: InKit, t: Tint, field: Tint, x0: number, x1: number, y0: number, y1: number, z: number) {
  k.at(0, 0, z, Math.PI, () => {
    const p: V2[] = [[-x1, y0], [-x0, y0], [-x0, y1], [-x1, y1]];
    k.sheet(field, p, [], 0.003);
    k.bars(t, [{ p: [...p, p[0]], w: 0.075, d: 0.035 }], 0, 0, 0);
    const q = 0.09, r: V2[] = [[-x1 + q, y0 + q], [-x0 - q, y0 + q], [-x0 - q, y1 - q], [-x1 + q, y1 - q]];
    k.bars(t, [{ p: [...r, r[0]], w: 0.025, d: 0.016 }], 0, 0, 0.003);
  });
}
/** white cloth over a table, its top at y: it bends over the edge, hangs in soft waves down three sides and ends in lace */
export function linen(k: InKit, hw: number, y: number, z0: number, z1: number, drop = 0.2) {
  const dz = z1 - z0;
  k.at(0, y, z0, 0, () => k.again(`linen ${hw.toFixed(3)} ${dz.toFixed(3)} ${drop.toFixed(3)}`, () => {
    k.box(LINEN, -hw + 0.012, hw - 0.012, 0, 0.008, 0, dz - 0.012);
    // the edge of the table from behind on the left round the front to behind on the right: place and direction outward
    const R = 0.035, edge: { p: V2; o: V2; s: number }[] = [];
    const side = dz - R, front = 2 * (hw - R), turn = (Math.PI / 2) * R, a = Math.round(side / 0.03), b = Math.round(front / 0.03);
    for (let i = 0; i < a; i++) edge.push({ p: [-hw, (side * i) / a], o: [-1, 0], s: (side * i) / a });
    for (let i = 0; i < 6; i++) { const t = (i / 6) * (Math.PI / 2), o: V2 = [-Math.cos(t), Math.sin(t)]; edge.push({ p: [-hw + R + o[0] * R, dz - R + o[1] * R], o, s: side + (turn * i) / 6 }); }
    for (let i = 0; i < b; i++) edge.push({ p: [-hw + R + (front * i) / b, dz], o: [0, 1], s: side + turn + (front * i) / b });
    for (let i = 0; i < 6; i++) { const t = (i / 6) * (Math.PI / 2), o: V2 = [Math.sin(t), Math.cos(t)]; edge.push({ p: [hw - R + o[0] * R, dz - R + o[1] * R], o, s: side + turn + front + (turn * i) / 6 }); }
    for (let i = 0; i <= a; i++) edge.push({ p: [hw, dz - R - (side * i) / a], o: [1, 0], s: side + 2 * turn + front + (side * i) / a });
    const all = edge[edge.length - 1].s, corners = [side + turn / 2, side + turn * 1.5 + front];
    /** point of the hanging cloth: u along the edge, v from the edge (0) to the hem (1) */
    const at = (u: number, v: number): V3 => {
      const f = Math.min(Math.max(u, 0), 1) * (edge.length - 1), i = Math.min(Math.floor(f), edge.length - 2), t = f - i, [e, g] = [edge[i], edge[i + 1]];
      const mix = (p: number, q: number) => p + (q - p) * t, s = mix(e.s, g.s);
      // most cloth hangs loose at the corners
      const loose = Math.max(...corners.map((c) => Math.exp(-(((s - c) / 0.09) ** 2))));
      const out = v * (0.004 + 0.0035 * (1 + Math.sin(s * 17 + 2 * Math.sin(s * 3.1))) + 0.03 * loose);
      const bend = Math.min(v * drop, 0.012) / 0.012;
      const lie = -0.012 * (1 - Math.sin((bend * Math.PI) / 2)) + out;
      return [mix(e.p[0], g.p[0]) + mix(e.o[0], g.o[0]) * lie, 0.008 - 0.012 * (1 - Math.cos((bend * Math.PI) / 2)) - Math.max(0, v * drop - 0.012), mix(e.p[1], g.p[1]) + mix(e.o[1], g.o[1]) * lie];
    };
    const rows = [0, 0.02, 0.04, 0.06, 0.2, 0.4, 0.6, 0.8];
    const hang = (n: number, v: number[]) => k.net(LINEN, n, v.length - 1, (i, j) => at(i / n, v[j]), true);
    k.either(() => {
      hang(edge.length - 1, rows);
      // lace: a row of small rings and a row of bows with a knot at each tip
      const n = Math.round(all / 0.05), h = 0.2;
      for (let i = 0; i < n; i++) {
        const bow = (from: number, w: number, top: number, deep: number, seg: number) => k.tube(LINEN, Array.from({ length: seg + 1 }, (_, j): V3 => at((i + from + (w * j) / seg) / n, top + deep * Math.sin((j / seg) * Math.PI))), 0.0016, 4);
        bow(0, 0.5, 0.8, h * 0.42, 5);
        bow(0.5, 0.5, 0.8, h * 0.42, 5);
        bow(0.25, 0.5, 0.8 + h * 0.4, h * 0.2, 4);
        bow(0, 1, 0.8 + h * 0.1, h * 0.82, 8);
        for (const u of [0.18, 0.5, 0.82]) k.limb(LINEN, at((i + u) / n, 0.8 + h * (u === 0.5 ? 0.6 : 0.3)), at((i + u) / n, 0.8 + h * (0.1 + 0.82 * Math.sin(u * Math.PI))), 0.0013, 0.0013, 4);
        k.ball(LINEN, at((i + 0.5) / n, 0.8 + h * 0.95), 0.0032, 5);
      }
    }, () => hang(Math.round(edge.length / 4), [0, 0.06, 0.95]));
  }));
}
/** table with an inlaid front */
export function mensa(k: InKit, hw: number, z0: number, z1: number, o: { t: Tint; field: Tint; inlay: Tint; star?: boolean; y?: number; h?: number }) {
  const y = o.y ?? FLOOR + 0.16, h = o.h ?? 0.92, c = y + h / 2;
  k.box(o.t, -hw, hw, y, y + h, z0, z1);
  k.mould(o.t, [[-hw, z0], [-hw, z1], [hw, z1], [hw, z0]], [[0.06, y], [0.06, y + 0.08], [0.02, y + 0.12], [0, y + 0.14]]);
  k.mould(o.t, [[-hw, z0], [-hw, z1], [hw, z1], [hw, z0]], [[0, y + h - 0.14], [0.03, y + h - 0.1], [0.05, y + h - 0.06], [0.09, y + h - 0.05], [0.09, y + h], [0, y + h]]);
  k.sheet(o.field, [[-hw + 0.14, y + 0.2], [hw - 0.14, y + 0.2], [hw - 0.14, y + h - 0.2], [-hw + 0.14, y + h - 0.2]], [], z1 + 0.004);
  k.bars(o.inlay, [{ p: [[-hw + 0.14, y + 0.2], [hw - 0.14, y + 0.2], [hw - 0.14, y + h - 0.2], [-hw + 0.14, y + h - 0.2], [-hw + 0.14, y + 0.2]], w: 0.03, d: 0.02 }], 0, 0, z1 + 0.002);
  // the ends have a field of their own
  for (const s of [-1, 1]) k.at(s * hw, 0, (z0 + z1) / 2, (s * Math.PI) / 2, () => {
    const d = (z1 - z0) / 2 - 0.13, p: V2[] = [[-d, y + 0.2], [d, y + 0.2], [d, y + h - 0.2], [-d, y + h - 0.2]];
    k.sheet(o.field, p, [], 0.004);
    k.bars(o.inlay, [{ p: [...p, p[0]], w: 0.03, d: 0.02 }], 0, 0, 0.002);
  });
  const R = h * 0.22;
  k.fine(() => {
    k.arc(o.inlay, 0, c, R, R + 0.05, z1, z1 + 0.014, 0, Math.PI * 2, 36);
    for (const s of [-1, 1]) k.arc(o.inlay, s * (hw * 0.62), c, R * 0.6, R * 0.6 + 0.035, z1, z1 + 0.012, 0, Math.PI * 2, 26);
    if (o.star) {
      k.sheet(BLACK, Array.from({ length: 30 }, (_, i): V2 => [Math.cos(i * 0.2094) * R, c + Math.sin(i * 0.2094) * R]), [], z1 + 0.007);
      for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, p = (r: number, b: number): V3 => [Math.cos(a + b) * r, c + Math.sin(a + b) * r, z1 + 0.01]; k.tri('skin:#e6dfd0', p(0, 0), p(R * 0.42, -0.39), p(R * 0.95, 0)); k.tri('marble:#c9b9a4', p(0, 0), p(R * 0.95, 0), p(R * 0.42, 0.39)); }
    } else {
      // the name of Jesus in a wreath of flames, a cross over it and three nails under it
      const z = z1 + 0.004, line = (...p: V2[]) => k.bars(GOLD, [{ p: p.map(([x, v]): V2 => [x * R, c + v * R]), w: R * 0.075, d: 0.016 }], 0, 0, z);
      k.sheet(o.t, Array.from({ length: 36 }, (_, i): V2 => [Math.cos((i / 36) * Math.PI * 2) * R, c + Math.sin((i / 36) * Math.PI * 2) * R]), [], z1 + 0.006);
      line([-0.42, -0.22], [-0.42, 0.24]);
      line([-0.16, -0.22], [-0.16, 0.24]);
      line([0.16, -0.22], [0.16, 0.24]);
      line([-0.16, 0.02], [0.16, 0.02]);
      line([0, 0.02], [0, 0.46]);
      line([-0.1, 0.33], [0.1, 0.33]);
      line(...Array.from({ length: 17 }, (_, i): V2 => [0.43 + 0.1 * Math.sin(Math.PI * (0.7 + i * 0.1625)), 0.24 - (0.46 * i) / 16]));
      for (const x of [-0.42, -0.16, 0.16]) for (const v of [-0.22, 0.24]) line([x - 0.055, v], [x + 0.055, v]);
      for (const a of [-0.34, 0, 0.34]) { k.limb(GOLD, [Math.sin(a) * R * 0.36, c - R * 0.32, z + 0.01], [Math.sin(a) * R * 0.1, c - R * 0.62, z + 0.01], 0.006, 0.002, 6); k.ball(GOLD, [Math.sin(a) * R * 0.36, c - R * 0.32, z + 0.01], 0.009, 7); }
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2, long = i % 2 ? 0.93 : 0.84, wave = i % 2 ? 0.05 : 0;
        const p = (r: number, e: number): V3 => [Math.cos(a + e) * r * R, c + Math.sin(a + e) * r * R, z + 0.004];
        const m = (r: number, e: number): V3 => { const q = p(r, e); return [q[0], q[1], z + 0.012]; };
        k.tri(GOLD, p(0.68, -0.06), m(0.76, wave), m(0.68, 0)); k.tri(GOLD, p(0.68, -0.06), p(long, 0), m(0.76, wave));
        k.tri(GOLD, m(0.68, 0), m(0.76, wave), p(0.68, 0.06)); k.tri(GOLD, m(0.76, wave), p(long, 0), p(0.68, 0.06));
      }
    }
  });
}
/** sunburst with heads of angels in a wreath of clouds, or only rays behind a figure */
export function glory(k: InKit, x: number, y: number, z: number, r: number, wreath = true) {
  k.one('glory', () => k.at(x, y, z, 0, () => {
    const seed = Math.round(Math.abs(x * 7 + y * 13 + r * 31));
    k.again(`glory ${r.toFixed(3)} ${wreath ? 1 : 0} ${seed}`, () => {
      rays(k, GOLD, r, r * (wreath ? 0.3 : 0.16), wreath ? 13 : 15, seed);
      k.at(0, 0, -0.012, 0.0, () => rays(k, 'gilt:#c98f33', r * 0.8, r * 0.3, 13, seed + 1, 0.24, Math.PI * 2 + 0.24));
      if (!wreath) return;
      const ring = (from: number, to: number, R: number) => (u: number): V3 => { const a = from + (to - from) * u; return [Math.cos(a) * R, Math.sin(a) * R * 0.92, 0.06]; };
      clouds(k, WHITE, ring(-2.95, -0.2, r * 0.4), (u) => r * (0.11 + 0.04 * Math.sin(u * 9)), r * 1.15, seed);
      clouds(k, WHITE, ring(0.35, 1.25, r * 0.4), () => r * 0.075, r * 0.42, seed + 3);
      clouds(k, WHITE, ring(1.9, 2.75, r * 0.4), () => r * 0.08, r * 0.42, seed + 5);
      // the name of God in the middle, as light
      k.net('skin:#f0cf86', 32, 6, (a, b) => { const e = (a / 32) * Math.PI * 2, q = (b / 6) * r * 0.24; return [Math.cos(e) * q, Math.sin(e) * q, 0.04 + 0.03 * Math.sqrt(1 - (b / 6) ** 2)]; }, true);
    });
    if (!wreath) return;
    k.stand('cherub', r * 0.02, -r * 0.62, 0.14, r * 0.46, 0, WHITE);
    k.stand('cherub', -r * 0.46, r * 0.06, 0.1, r * 0.32, 0.25, WHITE);
    k.stand('cherub', r * 0.46, r * 0.02, 0.1, r * 0.34, -0.25, WHITE);
  }));
}
/** small gable with balls for crockets, for work too fine for `gable` */
export function crest(k: InKit, t: Tint, x: number, y: number, z: number, hw: number, h: number, w = 0.025) {
  k.bars(t, [{ p: [[x - hw, y], [x, y + h], [x + hw, y]], w, d: w * 1.6 }], 0, 0, z);
  k.fine(() => {
    for (const s of [-1, 1]) for (let i = 1; i < 6; i++) k.ball(t, [x + s * hw * (1 - i / 6) + s * w * 0.8, y + (h * i) / 6 + w * 0.6, z + w * 0.8], w * 0.62, 5);
    k.lathe(t, [[0, 0], [w * 0.5, w * 0.6], [w * 0.4, w * 1.6], [w * 1.2, w * 2.2], [w * 0.5, w * 2.8], [w * 0.8, w * 3.4], [0, w * 4.4]].map(([r, v]): V2 => [r, v + y + h]), x, z + w * 0.8, 7);
  });
}
/** outline of a painting from (0,0), w wide and h high in all; `neck`: arch narrower than the rest, as share of the width */
function shape(w: number, h: number, kind: 'round' | 'flat' | 'neck' | 'oval', neck = 0.76): V2[] {
  if (kind === 'flat') return [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]];
  if (kind !== 'neck') return outline({ x: 0, y: 0, w, h, top: kind === 'oval' ? 'oval' : 'round' });
  const a = (w * neck) / 2, s = h - a, f = s - h * 0.09;
  return [[-w / 2, 0], [w / 2, 0], [w / 2, f], [w * 0.47, f + h * 0.012], ...Array.from({ length: 5 }, (_, i): V2 => { const t = (i / 4) * (Math.PI / 2); return [w * 0.47 - (w * 0.47 - a) * Math.sin(t), f + h * 0.012 + (s - f - h * 0.012) * (1 - Math.cos(t))]; }),
    ...Array.from({ length: 21 }, (_, i): V2 => { const t = (i / 20) * Math.PI; return [Math.cos(t) * a, s + Math.sin(t) * a]; }), ...Array.from({ length: 5 }, (_, i): V2 => { const t = (1 - i / 4) * (Math.PI / 2); return [-w * 0.47 + (w * 0.47 - a) * Math.sin(t), f + h * 0.012 + (s - f - h * 0.012) * (1 - Math.cos(t))]; }), [-w * 0.47, f + h * 0.012], [-w / 2, f]];
}
// Pixel rectangles, top down, on the separate dom-icons.webp sheet.
const icons = {
  poetsch: [8, 8, 680, 964], januar: [704, 8, 476, 976],
  nepomuk: [1196, 8, 384, 752], angels: [1196, 780, 248, 224],
};
type Work = Sheet | keyof typeof icons;
function artwork(work: Work): [number, number, number, number] {
  if (work in SHEET) return SHEET[work as Sheet];
  const [x, y, w, h] = icons[work as keyof typeof icons];
  return [3 + x / 1600, 1 - (y + h) / 1024, 3 + (x + w) / 1600, 1 - y / 1024];
}
/** painting in a gilt frame with its foot at y */
export function painting(k: InKit, pic: Sheet | 'poetsch', y: number, w: number, kind: 'round' | 'flat' | 'neck' | 'oval', z: number, o: { neck?: number; frame?: Tint; band?: Tint; work?: Work } = {}): number {
  return k.one('painting', () => {
    // Keep the existing frame dimensions when rehanging a different work.
    const icon = pic === 'poetsch';
    const cut: [number, number, number, number] = icon ? [3, 0, 4, 1] : SHEET[pic];
    const h = icon ? w * 17 / 12 : (w * (cut[3] - cut[1]) * RATIO) / (cut[2] - cut[0]);
    k.at(0, y, z, 0, () => {
      const p = shape(w, h, kind, o.neck);
      k.picture('paint:#ffffff', -w / 2, w / 2, 0, h, 0.01, artwork(o.work ?? pic), p);
      const ring = [...p, p[0]], s = w * 0.045 + 0.02;
      const out = (b: number) => ring.map(([x, v]): V2 => [x * (1 + (2 * b) / w), h / 2 + (v - h / 2) * (1 + (2 * b) / h)]);
      if (pic === 'stephanus' || pic === 'kroenung') {
        // A thin muted gilt sight edge within stepped black marble.
        for (const [b, width, depth] of [[0.143, 0.113, 0.089], [0.075, 0.09, 0.065], [0.101, 0.033, 0.099], [0.044, 0.022, 0.078]])
          k.bars(BLACK, [{ p: out(b), w: width, d: depth }], 0, 0, 0);
        k.bars('gilt:#997340', [{ p: out(0.014), w: 0.036, d: 0.047 }], 0, 0, 0);
        return;
      }
      if (o.band) k.bars(o.band, [{ p: out(s * 1.6), w: s * 2.2, d: 0.13 }], 0, 0, 0);
      k.bars(o.frame ?? GOLD, [{ p: out(s * 0.42), w: s, d: 0.11 }, { p: out(s * 0.95), w: s * 0.5, d: 0.15 }], 0, 0, 0);
      k.fine(() => {
        // carved leaves along the frame
        const q = out(s * 0.42);
        for (let i = 0; i + 1 < q.length; i++) {
          const [a, b] = [q[i], q[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor(l / 0.13);
          for (let e = 0; e < n; e++) k.ball(o.frame ?? GOLD, [a[0] + ((b[0] - a[0]) * (e + 0.5)) / n, a[1] + ((b[1] - a[1]) * (e + 0.5)) / n, 0.1], 0.02, 5);
        }
      });
    });
    return h;
  });
}
const ENTABLATURE = (y: number, h: number, o = 1): V2[] => [[0, y], [0.04 * o, y], [0.04 * o, y + h * 0.16], [0.06 * o, y + h * 0.18], [0.06 * o, y + h * 0.3], [0.02 * o, y + h * 0.34], [0.02 * o, y + h * 0.58], [0.08 * o, y + h * 0.64], [0.1 * o, y + h * 0.72], [0.22 * o, y + h * 0.78], [0.22 * o, y + h * 0.88], [0.27 * o, y + h * 0.95], [0.27 * o, y + h], [0, y + h]];

export interface Altar { pic?: Sheet; work?: Work; upper?: Work; kind?: 'round' | 'flat' | 'neck'; w?: number; neck?: number; t: Tint; body: Tint; shafts: Tint; top: 'glory' | 'picture' | 'oval' | 'niche'; saints: string[]; attic?: string[]; crown?: string; star?: boolean; lean?: number; low?: boolean }
/** tall altar of the seventeenth or eighteenth century: table, columns, a painting, a smaller storey over it */
export function altar(k: InKit, a: Altar) {
  k.one('altar', () => {
    const w = a.w ?? 1.9, Y = FLOOR + 0.16, foot = 2.05;
    const e1 = w / 2 + 0.5, e2 = e1 + 0.62, B = e2 + 0.3;
    const cut = a.pic && SHEET[a.pic];
    const h = cut ? (w * (cut[3] - cut[1]) * RATIO) / (cut[2] - cut[0]) : 3.2;
    const cap = foot + h + 0.28, E = 0.62, up = cap + E;
    k.box(a.t, -B - 0.7, B + 0.7, FLOOR - 0.02, Y, -0.4, 2.35);
    k.mould(a.t, [[-B - 0.7, -0.4], [-B - 0.7, 2.35], [B + 0.7, 2.35], [B + 0.7, -0.4]], [[0.004, Y - 0.065], [0.02, Y - 0.055], [0.034, Y - 0.04], [0.036, Y - 0.022], [0.026, Y - 0.006], [0.01, Y], [-0.05, Y]]);
    mensa(k, 1.35, 0.7, 1.62, { t: a.t, field: a.star ? RED : PINK, inlay: a.star ? 'skin:#dccfb8' : 'skin:#d8cdbd', star: a.star });
    linen(k, 1.452, Y + 0.922, 0.72, 1.722);
    // pedestals of the columns, and what carries the painting
    socle(k, a.body, a.t, -B, B, Y, foot, -0.38, 0.55, { back: true });
    socle(k, a.t, a.t, -1.2, 1.2, Y + 0.9, foot - 0.2, 0.5, 0.86, { out: 0.05, field: a.body });
    for (const s of [-1, 1]) for (const [x, z] of [[e1, 0.72], [e2, 0.52]]) {
      k.box(a.body, s * x - 0.27, s * x + 0.27, Y, foot - 0.12, 0.2, z + 0.27);
      k.mould(a.t, [[s * x - 0.27, 0.2], [s * x - 0.27, z + 0.27], [s * x + 0.27, z + 0.27], [s * x + 0.27, 0.2]], [[0, foot - 0.24], [0.05, foot - 0.18], [0.07, foot - 0.12], [0.07, foot - 0.02], [0, foot]]);
      k.mould(a.t, [[s * x - 0.27, 0.2], [s * x - 0.27, z + 0.27], [s * x + 0.27, z + 0.27], [s * x + 0.27, 0.2]], [[0.06, Y], [0.06, Y + 0.14], [0.02, Y + 0.2], [0, Y + 0.22]]);
      k.fine(() => k.sheet(a.t, [[s * x - 0.18, Y + 0.36], [s * x + 0.18, Y + 0.36], [s * x + 0.18, foot - 0.36], [s * x - 0.18, foot - 0.36]], [], z + 0.274));
      k.at(s * x, 0, z, 0, () => k.again(`altar col ${a.shafts} ${foot.toFixed(3)} ${cap.toFixed(3)}`, () => k.column(a.shafts, 0, 0, foot - 0.02, cap, 0.165, 'corinth', 20, WHITE)));
    }
    // back wall
    k.slab(a.body, [[-B, foot - 0.12], [B, foot - 0.12], [B, cap + 0.1], [-B, cap + 0.1]], -0.3, 0.3);
    for (const s of [-1, 1]) behind(k, a.t, a.t, Math.min(s * 0.14, s * (B - 0.14)), Math.max(s * 0.14, s * (B - 0.14)), foot + 0.16, cap - 0.08, -0.3);
    if (a.pic) painting(k, a.pic, foot + 0.1, w, a.kind ?? 'round', 0.3, { neck: a.neck, band: a.t, work: a.work });
    else {
      // niche with a figure in rays
      k.slab(a.t, outline({ x: 0, y: foot + 0.05, w: w * 0.98, h: h, top: 'round' }), 0.3, 0.36);
      k.sheet('marble:#40343a', outline({ x: 0, y: foot + 0.15, w: w * 0.84, h: h - 0.2, top: 'round' }), [], 0.37);
      glory(k, 0, foot + h * 0.62, 0.4, w * 0.5, false);
      clouds(k, WHITE, (u) => [(u - 0.5) * 1.15, foot + 0.4 + 0.1 * Math.sin(u * 7) - 0.12 * Math.cos((u - 0.5) * 5), 0.72 + 0.12 * Math.cos((u - 0.5) * 6)], (u) => 0.13 + 0.05 * Math.sin(u * Math.PI), 1.15, 9);
      k.lathe(WHITE, [[0.29, foot], [0.29, foot + 0.03], [0.3, foot + 0.045], [0.3, foot + 0.08], [0.28, foot + 0.1], [0.25, foot + 0.12], [0.2, foot + 0.17], [0.19, foot + 0.24], [0.22, foot + 0.3], [0.27, foot + 0.34], [0.29, foot + 0.36], [0.29, foot + 0.405], [0.27, foot + 0.42], [0.001, foot + 0.421]], 0, 0.62, 36);
      k.stand(a.crown ?? 'madonna', 0, foot + 0.42, 0.62, 2.0, 0, WHITE, 0, { back: 0.08, wide: 0.34 });
    }
    const n = e1 - 0.32;
    const plan: V2[] = [[-B - 0.02, -0.3], [-B - 0.02, 0.8], [-(e2 - 0.3), 0.8], [-(e2 - 0.3), 1], [-n, 1], [-n, 0.42], [n, 0.42], [n, 1], [e2 - 0.3, 1], [e2 - 0.3, 0.8], [B + 0.02, 0.8], [B + 0.02, -0.3]];
    k.mould(a.t, plan, ENTABLATURE(cap, E));
    // The two inset panels leave exposed stone between their frames.
    // Close that wall and the hollow cornice above it, including the soffit.
    k.quad(a.body, [B, foot - 0.12, -0.3], [-B, foot - 0.12, -0.3], [-B, cap, -0.3], [B, cap, -0.3]);
    const end = B + 0.02;
    k.quad(a.t, [end, cap, -0.3], [-end, cap, -0.3], [-end, up, -0.3], [end, up, -0.3]);
    k.at(0, cap, 0, 0, () => k.deck(a.t, plan, 0), [1, -1, 1]);
    k.deck(a.t, plan, up);
    k.fine(() => { for (let i = 0; i < 24; i++) { const x = -n + 0.06 + (i * (2 * n - 0.12)) / 23; k.box(a.t, x - 0.025, x + 0.025, cap + E * 0.64, cap + E * 0.74, 0.5, 0.56); } });
    // broken pediment curling up on both sides
    for (const s of [-1, 1]) {
      // from beside the statue on the corner to beside the upper storey
      const from = B - 0.62, to = 1.2;
      const c: V2[] = Array.from({ length: 15 }, (_, i): V2 => { const u = i / 14; return [s * (from - u * (from - to)), up + 0.06 + 0.8 * Math.sin(u * 1.5) * u]; });
      k.slab(a.t, s > 0 ? [[to, up], [from, up], ...c] : [...[...c].reverse(), [-from, up], [-to, up]], 0.4, 0.68);
      k.bars(a.t, [{ p: s > 0 ? [...c].reverse() : c, w: 0.15, d: 0.3 }], 0, 0.04, 0.6);
      k.at(c[14][0], c[14][1] - 0.1, 0, 0, () => k.volute(a.t, 0, 0, 0.19, 0.4, 0.88, s));
    }
    a.attic?.forEach((id, i) => k.stand(id, (i ? 1 : -1) * (B - 0.26), up, 0.26, 1.45, 0, WHITE, 0, { back: 0.55, wide: 0.3 }));
    // upper storey
    const m = 0.86, t0 = up + 0.12, T = 2.0;
    k.box(a.t, -m - 0.12, m + 0.12, up - 0.05, t0 + 0.12, -0.25, 0.5);
    k.slab(a.body, [[-m, t0], [m, t0], [m, t0 + T - 0.2], [m * 0.7, t0 + T], [-m * 0.7, t0 + T], [-m, t0 + T - 0.2]], -0.25, 0.32);
    behind(k, a.t, a.t, -m + 0.14, m - 0.14, t0 + 0.2, t0 + T - 0.34, -0.25);
    for (const s of [-1, 1]) {
      k.pilaster(a.t, s * (m - 0.12), t0 + 0.1, t0 + T - 0.12, 0.2, 0.32, 0.1, 'corinth', WHITE);
      k.at(s * (m + 0.1), t0 + 0.24, 0, 0, () => { k.volute(a.t, 0, 0.1, 0.2, 0, 0.34, -s); k.bars(a.t, [{ p: [[s * 0.18, 0.1], [s * 0.1, 0.5], [0, 0.95], [-s * 0.02, 1.4]], w: 0.14, d: 0.3 }], 0, 0, 0); });
    }
    const arch: V2[] = Array.from({ length: 13 }, (_, i): V2 => { const x = -m - 0.12 + (i * (2 * m + 0.24)) / 12; return [x, t0 + T + 0.42 * Math.cos((x / (m + 0.12)) * 1.35)]; });
    k.slab(a.body, [[-m - 0.1, t0 + T - 0.1], [m + 0.1, t0 + T - 0.1], ...[...arch].reverse()], -0.2, 0.4);
    k.bars(a.t, [{ p: arch, w: 0.2, d: 0.34 }], 0, 0.06, 0.3);
    if (a.top === 'picture') painting(k, 'maria', t0 + 0.28, 0.98, 'flat', 0.34, { band: a.t, work: a.upper });
    else if (a.top === 'oval') painting(k, 'putten', t0 + 0.24, 1.08, 'oval', 0.34, { band: a.t, work: a.upper });
    else if (a.top === 'niche') { k.sheet('marble:#40343a', outline({ x: 0, y: t0 + 0.2, w: 0.95, h: 1.6, top: 'round' }), [], 0.33); k.lathe(WHITE, [[0.05, t0 - 0.12], [0.2, t0], [0.3, t0 + 0.1], [0.3, t0 + 0.16], [0.01, t0 + 0.17]], 0, 0.6, 16); k.stand(a.crown ?? 'schotten-madonna', 0, t0 + 0.16, 0.56, 1.5, 0, WHITE, 0, { back: 0.19 }); }
    else glory(k, 0, t0 + 1, 0.4, 0.95);
    if (a.top !== 'glory') {
      if (a.crown && a.top !== 'niche') k.stand(a.crown, 0, t0 + T + 0.5, 0.2, 1.05, 0, WHITE);
      else glory(k, 0, t0 + T + 0.85, 0.15, 0.62);
    } else k.cross(GOLD, 0, t0 + T + 0.42, 0.1, 0.8);
    // saints beside the columns
    a.saints.forEach((id, i) => {
      const s = i ? 1 : -1, x = s * (B + 0.41);
      socle(k, a.body, a.t, x - 0.29, x + 0.29, Y, foot - 0.4, -0.38, 0.72, { out: 0.06, back: true });
      k.stand(id, x, foot - 0.4, 0.34, 1.95, -s * 0.15, WHITE, 0, { wide: 0.3 });
    });
    // garlands and shells of white stone
    cartouche(k, WHITE, 0, cap - 0.3, 0.5, 0.52, 0.72, 'skin:#c8bfae', a.star ? 0 : 1);
    for (const s of [-1, 1]) festoon(k, WHITE, [s * 0.34, cap + 0.04, 0.55], [s * (n - 0.05), cap + 0.02, 0.5], 0.17, 0.06, s + 5);
    // on the table
    crucifix(k, 0, Y + 1.14, 1.0, a.pic ? 0.8 : 0.62, a.star ? SILVER : BRASS);
    for (const x of [-1.02, -0.62, 0.62, 1.02]) candlestick(k, x, Y + 1.14, 0.98 + (Math.abs(x) > 1 ? 0.06 : 0), 0.62 + (Math.abs(x) > 1 ? 0 : 0.08), a.star ? SILVER : BRASS, 0.42);
    k.box(a.t, -1.2, 1.2, Y + 0.93, Y + 1.12, 0.8, 1.12);
    k.mould(a.t, [[-1.2, 0.8], [-1.2, 1.12], [1.2, 1.12], [1.2, 0.8]], [[0.02, Y + 0.935], [0.02, Y + 0.96], [0, Y + 0.975], [0, Y + 1.06], [0.015, Y + 1.075], [0.035, Y + 1.09], [0.04, Y + 1.13], [-0.02, Y + 1.14]]);
    k.deck(a.t, [[-1.22, 0.8], [-1.22, 1.14], [1.22, 1.14], [1.22, 0.8]], Y + 1.138);
    for (const s of [-1, 1]) flowers(k, s * 1.24, Y + 0.935, 1.35, 0.52, s < 0 ? 'cloth:#efe9dc' : 'cloth:#e8dfcf');
    k.light([0, Y + 2.1, 2.1], WARM, 6);
    k.light([0, 7.4, 6.2], SPOT, 130, [0, foot + h * 0.62, 0.3], 0.93);
    k.block(-B - 0.8, B + 0.8, -0.4, 1.95);
  });
}

/** gilt candlestick of the high altar with leaves round its foot and knots, y its foot */
function grand(k: InKit, x: number, y: number, z: number, h: number) {
  k.one('candlestick', () => k.at(x, y, z, 0, () => {
    k.again(`grand ${h.toFixed(3)}`, () => {
      k.lathe(GOLD, [[0.1, 0.03], [0.1, 0.05], [0.085, 0.08], [0.05, 0.14], [0.03, 0.2], [0.024, 0.24], [0.045, 0.27], [0.052, 0.3], [0.04, 0.33], [0.02, 0.36], [0.024, 0.4], [0.05, 0.48], [0.056, 0.54], [0.04, 0.6], [0.02, 0.66], [0.018, 0.74], [0.034, 0.77], [0.036, 0.8], [0.02, 0.83], [0.03, 0.88], [0.072, 0.93], [0.08, 0.95], [0.078, 0.965], [0.02, 0.97]].map(([r, v]): V2 => [r, v * h]), 0, 0, 20);
      k.fine(() => {
        k.ring(3, 0.1, () => { k.ball(GOLD, [0, 0.022, 0], [0.026, 0.022, 0.03], 9); k.volute(GOLD, 0, 0.05, 0.03, -0.012, 0.012, 1, 1.4); });
        k.ring(6, 0.04, () => leaf(k, GOLD, 0, h * 0.4, 0, 0.05, h * 0.13, 0.035));
        k.ring(6, 0.03, () => leaf(k, GOLD, 0, h * 0.84, 0, 0.045, h * 0.09, 0.04), 0.3);
        k.ring(6, 0.07, () => leaf(k, GOLD, 0, h * 0.06, 0, 0.05, h * 0.1, -0.02), 0.2);
      });
    });
    candle(k, 0, h * 0.965, 0, 0.5, 0.02);
  }));
}
/** potted plant with red blossoms */
function potted(k: InKit, x: number, y: number, z: number, s: number, seed: number) {
  k.one('flowers', () => k.at(x, y, z, seed, () => {
    k.lathe('plain:#5d6b58', [[0.07, 0], [0.1, 0.13], [0.108, 0.14], [0.108, 0.165], [0.09, 0.165], [0.001, 0.15]].map(([r, v]): V2 => [r * s, v * s]), 0, 0, 16);
    for (let i = 0; i < 46; i++) {
      const a = i * 2.4 + seed, u = Math.sqrt((i + 0.5) / 46), l = s * (0.1 + 0.05 * k.rnd()), c: V3 = [Math.cos(a) * u * s * 0.17, s * (0.17 + (1 - u * u) * 0.2 + 0.05 * k.rnd()), Math.sin(a) * u * s * 0.17];
      k.at(...c, -a + Math.PI / 2, () => {
        if (i % 6 === 0) for (let q = 0; q < 6; q++) k.at(0, s * 0.03, 0, q * 1.047, () => k.tri('cloth:#c22b2f', [-0.016 * s, 0, 0.01], [0.016 * s, 0, 0.01], [0, 0.02 * s, 0.05 * s]));
        else { const t: Tint = i % 3 ? 'leaf:#35602c' : 'leaf:#47763a'; k.tri(t, [-0.032 * s, 0, l * 0.5], [0, 0.03 * s, 0], [0, 0.025 * s, l * 0.55]); k.tri(t, [0, 0.025 * s, l * 0.55], [0, 0.03 * s, 0], [0.032 * s, 0, l * 0.5]); k.tri(t, [-0.032 * s, 0, l * 0.5], [0, 0.025 * s, l * 0.55], [0, -0.02 * s, l]); k.tri(t, [0.032 * s, 0, l * 0.5], [0, -0.02 * s, l], [0, 0.025 * s, l * 0.55]); }
      });
    }
  }));
}

/**
 * Black marble altar of the choir by Johann Jakob and Tobias Pock, 1641-47: the stoning of the patron between two pillars, four saints before
 * them, a low gable, the crowning of the Virgin between angels, and she herself in rays on top. After "Wien - Stephansdom, Hochalter", Commons.
 */
export function highAltar(k: InKit, y: number) {
  k.one('high altar', () => {
    const PALE_: Tint = 'skin:#a39684', DULL: Tint = 'marble:#4b443f', SHINE: Tint = 'marble:#262b2f';
    const w = 3.5, cut = SHEET.stephanus, h = (w * (cut[3] - cut[1]) * RATIO) / (cut[2] - cut[0]);
    const foot = y + 2.3, cap = foot + h + 0.32, E = 0.95, up = cap + E, X = 3.12, B = 3.92;
    for (let i = 0; i < 3; i++) k.box(i % 2 ? PINK : RED, -4.3 + i * 0.2, 4.3 - i * 0.2, y + i * 0.15 - 0.02, y + (i + 1) * 0.15, -0.6, 4.1 - i * 0.4);
    const Y = y + 0.45;
    // table: an open front with gilt ironwork
    k.at(0, 0, 0.9, 0, () => {
      k.box(BLACK, -1.72, 1.72, Y, Y + 0.12, 0.7, 1.66);
      k.box('plain:#1a1512', -1.6, 1.6, Y + 0.1, Y + 0.9, 0.7, 1.42);
      for (const s of [-1, 1]) for (const v of [0, 1]) k.lathe(BLACK, [[0.11, Y + 0.12], [0.11, Y + 0.17], [0.06, Y + 0.22], [0.055, Y + 0.3], [0.1, Y + 0.5], [0.085, Y + 0.62], [0.05, Y + 0.72], [0.1, Y + 0.8], [0.11, Y + 0.9]], s * (1.58 - v * 0.0), v ? 0.84 : 1.54, 16);
      k.fine(() => {
        for (const c of [-0.98, 0, 0.98]) {
          const R = 0.34, cy = Y + 0.5;
          for (const q of [R, R * 0.86]) k.tube('gilt:#e0ab4a', Array.from({ length: 37 }, (_, i): V3 => { const a = (i / 36) * Math.PI * 2; return [c + Math.cos(a) * q, cy + Math.sin(a) * q, 1.46]; }), 0.011, 7);
          for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; for (const v of [-1, 1]) k.tube('gilt:#e0ab4a', Array.from({ length: 16 }, (_, j): V3 => { const u = j / 15, e = a + v * 0.36 * Math.sin(u * Math.PI * 0.9), q = R * (0.1 + 0.72 * u); return [c + Math.cos(e) * q, cy + Math.sin(e) * q, 1.46 + 0.012 * Math.sin(u * 3)]; }), 0.008, 6); k.ball(GOLD, [c + Math.cos(a) * R * 0.8, cy + Math.sin(a) * R * 0.8, 1.465], 0.02, 7); }
          k.ball(GOLD, [c, cy, 1.47], [0.05, 0.05, 0.025], 12);
          for (const s of [-1, 1]) for (const v of [-1, 1]) k.volute('gilt:#e0ab4a', c + s * 0.4, cy + v * 0.29, 0.07, 1.44, 1.462, s * v, 1.8);
        }
        for (const v of [Y + 0.14, Y + 0.86]) k.box('gilt:#e0ab4a', -1.5, 1.5, v - 0.012, v + 0.012, 1.45, 1.47);
      });
      k.box(RED, -1.86, 1.86, Y + 0.9, Y + 0.98, 0.66, 1.74);
      k.mould(RED, [[-1.8, 0.7], [-1.8, 1.68], [1.8, 1.68], [1.8, 0.7]], [[0, Y + 0.84], [0.03, Y + 0.86], [0.05, Y + 0.9], [0, Y + 0.905]]);
      linen(k, 1.872, Y + 0.981, 0.72, 1.752, 0.16);
      k.box(BLACK, -1.86, 1.86, Y + 0.98, Y + 1.12, 0.5, 1.08);
      for (let i = 0; i < 7; i++) grand(k, (i - 3) * 0.56, Y + 1.12, 0.9, 0.86);
      for (let i = 0; i < 7; i++) potted(k, (i - 3) * 0.5 + 0.03 * (i % 2), Y + 0.99, 1.24, 1.05, i * 1.7);
    });
    // carved board behind the candles
    k.box(BLACK, -2.2, 2.2, Y + 0.9, foot - 0.02, -0.4, 0.95);
    k.mould(BLACK, [[-2.2, 0.95], [2.2, 0.95]], [[0, foot - 0.2], [0.05, foot - 0.16], [0.08, foot - 0.08], [0.08, foot - 0.02], [0, foot]]);
    k.sheet('marble:#3a3733', [[-1.9, Y + 1.0], [1.9, Y + 1.0], [1.9, foot - 0.24], [-1.9, foot - 0.24]], [], 0.956);
    for (const s of [-1, 1]) for (const x of [0.225, 0.98]) swag(k, s * x, s * (x < 0.9 ? 0.98 : 1.8), foot - 0.32, 0.99, 0.2, 0.07);
    k.stand('putto', 0, foot - 0.638, 1.0, 0.214, 0, PALE_, 0, { back: 0.02 });
    // plinth with coats of arms
    k.box(BLACK, -B - 0.9, B + 0.9, Y - 0.02, foot - 0.1, -0.55, 0.85);
    k.mould(BLACK, [[-B - 0.9, -0.55], [-B - 0.9, 0.85], [B + 0.9, 0.85], [B + 0.9, -0.55]], [[0.09, Y - 0.02], [0.09, Y + 0.2], [0.03, Y + 0.28], [0, Y + 0.3]]);
    for (const s of [-1, 1]) {
      const c = s * X;
      k.box(BLACK, c - 0.86, c + 0.86, Y, foot - 0.1, 0.4, 1.5);
      const path: V2[] = [[c - 0.86, 0.7], [c - 0.86, 1.5], [c + 0.86, 1.5], [c + 0.86, 0.7]];
      k.mould(BLACK, path, [[0.08, Y], [0.08, Y + 0.18], [0.03, Y + 0.25], [0, Y + 0.27]]);
      k.mould(BLACK, path, [[0, foot - 0.36], [0.04, foot - 0.32], [0.06, foot - 0.24], [0.13, foot - 0.18], [0.13, foot - 0.08], [0.16, foot - 0.04], [0.16, foot], [-0.2, foot]]);
      k.bars(BLACK, [{ p: [[c - 0.72, Y + 0.38], [c + 0.72, Y + 0.38], [c + 0.72, foot - 0.46], [c - 0.72, foot - 0.46], [c - 0.72, Y + 0.38]], w: 0.05, d: 0.05 }], 0, 0, 1.5);
      cartouche(k, PALE_, c, Y + 0.34, 1.52, 0.86, foot - Y - 0.82, 'skin:#b5a996', s < 0 ? 0 : 1);
      // pillar of black marble, its lowest part carved with twining leaves
      const Z = 1.02, R = 0.3, z0 = foot, mid = foot + 1.62;
      k.lathe(PALE_, [[R * 1.5, z0], [R * 1.5, z0 + 0.08], [R * 1.42, z0 + 0.13], [R * 1.2, z0 + 0.17], [R * 1.18, z0 + 0.21], [R * 1.3, z0 + 0.26], [R * 1.2, z0 + 0.31], [R * 1.04, z0 + 0.33]], c, Z, 36);
      k.lathe(SHINE, [[R, z0 + 0.32], [R, z0 + 0.92], [R * 1.06, z0 + 0.94], [R * 1.06, z0 + 0.98], [R, z0 + 1.0], [R, mid], [R * 1.06, mid + 0.02], [R * 1.06, mid + 0.06], [R, mid + 0.08], [R * 0.99, mid + 1], [R * 0.88, cap - 0.74], [R * 0.98, cap - 0.72], [R * 0.98, cap - 0.66], [R * 0.86, cap - 0.64]], c, Z, 48);
      k.at(c, 0, Z, 0, () => vine(k, z0 + 1.04, R));
      capital(k, c, cap, Z, true);
      for (const [q, d] of [[2.34, 0.42], [3.62, 0.3]]) {
        k.box(DULL, s * q - 0.3, s * q + 0.3, foot, cap - 0.62, 0, d + 0.06);
        k.box(DULL, s * q - 0.33, s * q + 0.33, foot, foot + 0.16, 0, d + 0.16);
        capital(k, s * q, cap, d + 0.06, false);
      }
    }
    // body
    k.slab(BLACK, [[-B, foot - 0.12], [B, foot - 0.12], [B, cap + 0.2], [-B, cap + 0.2]], -0.5, 0.26);
    const arch = outline({ x: 0, y: foot - 0.02, w: w + 0.62, h: h + 0.36, top: 'round' });
    k.slab(BLACK, arch, 0.2, 0.34);
    k.bars(BLACK, [{ p: [...outline({ x: 0, y: foot, w: w + 0.44, h: h + 0.27, top: 'round' }).slice(1), [-(w + 0.44) / 2, foot]], w: 0.2, d: 0.2 }, { p: [...outline({ x: 0, y: foot, w: w + 0.2, h: h + 0.16, top: 'round' }).slice(1), [-(w + 0.2) / 2, foot]], w: 0.09, d: 0.12 }], 0, 0, 0.33);
    painting(k, 'stephanus', foot + 0.02, w, 'round', 0.34, { band: BLACK });
    // carved leaves in the corners over the arch, a winged head between them
    k.stand('putto', 0, cap + 0.21, 0.728, 0.35, 0, PALE_, 0, { back: 0.05 });
    finial(k, 0, cap + 0.11, 0.59, 0.175);
    // Recessed beds of the two carved panels, following the arch below.
    for (const s of [-1, 1]) {
      const bed: V2[] = Array.from({ length: 21 }, (_, i) => {
        const x = 0.24 + i * 0.087;
        return [s * x, cap - 2.06 + Math.sqrt(2.028 ** 2 - x * x)];
      });
      k.slab(BLACK, [...bed, [s * 1.98, cap - 0.08], [s * 0.24, cap + 0.87]], 0.24, 0.49);
      k.one('festoon', () => spandrel(k, s, cap));
    }
    // over the pillars pieces of the beam, each with its half of a gable; a low whole one before them
    const D = 1.42;
    for (const s of [-1, 1]) {
      const plan: V2[] = [[s * 2.0, 0.5], [s * 2.0, D], [s * 4.12, D], [s * 4.12, -0.5]];
      if (s < 0) plan.reverse();
      k.box(BLACK, s * 2.0, s * 4.12, cap, up - 0.02, -0.5, D);
      k.mould(BLACK, plan, ENTABLATURE(cap, E * 0.86, 0.9));
      k.deck(BLACK, s > 0 ? [[2, -0.5], [2, D + 0.2], [4.3, D + 0.2], [4.3, -0.5]] : [[-4.3, -0.5], [-4.3, D + 0.2], [-2, D + 0.2], [-2, -0.5]], cap + E * 0.86 - 0.005);
      const y0 = cap + E * 0.86;
      k.slab(BLACK, s > 0 ? [[2.1, y0 - 0.02], [4.2, y0 - 0.02], [2.1, y0 + 0.62]] : [[-4.2, y0 - 0.02], [-2.1, y0 - 0.02], [-2.1, y0 + 0.62]], -0.3, D - 0.06);
      k.bars(BLACK, [{ p: s > 0 ? [[2.0, y0 + 0.72], [4.4, y0 + 0.02]] : [[-4.4, y0 + 0.02], [-2.0, y0 + 0.72]], w: 0.16, d: 0.34 }], 0, 0, D - 0.12);
      k.fine(() => {
        cornice(k, BLACK, s * 2.14, s * 4.09, cap + E * 0.66, cap + E * 0.66, D + 0.217, 6);
        cornice(k, BLACK, s * 2.12, s * 4.1, y0 + 0.535, y0 - 0.025, D + 0.04, 6);
        for (const q of [2.5, 3.72]) { k.stand('cherub', s * q, cap + 0.06, D + 0.13, 0.36, 0, PALE_, 0, { back: 0.04 }); }
        swag(k, s * 2.7, s * 3.5, cap + 0.34, D + 0.09, 0.14, 0.055);
      });
    }
    const T0 = cap + 0.42, T1 = up + 0.62;
    k.slab(BLACK, [[-2.12, T0 - 0.1], [-1.9, T0 - 0.24], [0, T1 - 0.42], [1.9, T0 - 0.24], [2.12, T0 - 0.1], [2.12, T0 + 0.1], [0, T1], [-2.12, T0 + 0.1]].map(([a, b]): V2 => [a, b]), 0.2, 0.86);
    k.slab(BLACK, [[-2.05, cap - 0.1], [2.05, cap - 0.1], [2.05, up + 0.3], [-2.05, up + 0.3]], -0.5, 0.3);
    for (const [o, wide, d] of [[0.1, 0.12, 0.42], [-0.02, 0.1, 0.3], [-0.2, 0.06, 0.16]]) k.bars(BLACK, [{ p: [[-2.22, T0 + o - 0.02], [0, T1 + o], [2.22, T0 + o - 0.02]], w: wide, d }], 0, 0, 0.84);
    k.bars(BLACK, [{ p: [[-2.12, T0 - 0.045], [0, T1 - 0.127], [2.12, T0 - 0.045]], w: 0.176, d: 0.21 }], 0, 0, 0.844);
    for (const s of [-1, 1]) cornice(k, BLACK, 0, s * 2.12, T1 - 0.127, T0 - 0.045, 1.133, 6);
    // upper storey: the crowning of the Virgin between angels
    const t0 = up + 0.5, kc = SHEET.kroenung, W2 = 2.5, H2 = (W2 * (kc[3] - kc[1]) * RATIO) / (kc[2] - kc[0]), T = H2 + 0.62, M = 2.26;
    k.box(BLACK, -M - 0.06, M + 0.06, up - 0.05, t0 + 0.02, -0.45, 0.52);
    k.slab(BLACK, [[-M, t0], [M, t0], [M, t0 + T], [-M, t0 + T]], -0.45, 0.36);
    painting(k, 'kroenung', t0 + 0.36, W2, 'flat', 0.38, { band: BLACK });
    for (const s of [-1, 1]) {
      const c = s * 1.9;
      k.box(BLACK, c - 0.32, c + 0.32, up - 0.02, t0 + 0.12, 0.3, 1.12);
      k.mould(BLACK, [[c - 0.32, 0.3], [c - 0.32, 1.12], [c + 0.32, 1.12], [c + 0.32, 0.3]], [[0, t0], [0.05, t0 + 0.04], [0.06, t0 + 0.12], [0, t0 + 0.13]]);
      finial(k, c, (up + t0) / 2, 1.12, 0.157);
      k.stand(s < 0 ? 'angel' : 'gazing', c, t0 + 0.13, 0.74, 1.7, -s * 0.08, PALE_, 0, { back: 0.3, wide: 0.4 });
      // The volutes rest on a block carried over the angel.
      k.box(PALE_, c - 0.24, c + 0.24, t0 + T - 0.296, t0 + T - 0.07, 0.35, 0.726);
      k.box(PALE_, c - 0.32, c + 0.32, t0 + T - 0.087, t0 + T - 0.03, 0.35, 0.84);
      scroll(k, c - s * 0.13, t0 + T - 0.2, 0.745, 0.15, s);
      scroll(k, c + s * 0.17, t0 + T - 0.23, 0.74, 0.12, -s);
      // bishops further out, on pedestals over the half gables
      const b = s * 3.16;
      k.box(BLACK, b - 0.42, b + 0.42, cap + E * 0.7, up + 0.78, 0.1, 1.0);
      k.mould(BLACK, [[b - 0.42, 0.1], [b - 0.42, 1.0], [b + 0.42, 1.0], [b + 0.42, 0.1]], [[0, up + 0.6], [0.04, up + 0.64], [0.08, up + 0.7], [0.08, up + 0.78], [-0.2, up + 0.785]]);
      finial(k, b, up + 0.4, 1.0, 0.129);
      k.stand(s < 0 ? 'stanislaus' : 'bishop', b, up + 0.785, 0.56, 2.15, -s * 0.12, PALE_);
      // black vase on the corner
      k.at(s * 4.02, cap + E * 0.86, 0.9, 0, () => k.lathe(SHINE, [[0.13, 0], [0.13, 0.1], [0.05, 0.16], [0.05, 0.24], [0.2, 0.36], [0.22, 0.48], [0.12, 0.6], [0.08, 0.66], [0.12, 0.7], [0.03, 0.78], [0.05, 0.84], [0.001, 0.9]], 0, 0, 24));
    }
    const t1 = t0 + T;
    k.mould(BLACK, [[-M, -0.45], [-M, 0.98], [-1.36, 0.98], [-1.36, 0.44], [1.36, 0.44], [1.36, 0.98], [M, 0.98], [M, -0.45]], ENTABLATURE(t1 - 0.04, 0.62, 1.1));
    k.deck(BLACK, [[-M, -0.45], [-M, 0.98], [-1.36, 0.98], [-1.36, 0.44], [1.36, 0.44], [1.36, 0.98], [M, 0.98], [M, -0.45]], t1 + 0.57);
    k.box(BLACK, -M, M, t1 - 0.05, t1 + 0.56, -0.4, 0.4);
    // winged head on the frieze
    k.stand('putto', 0, t1 + 0.053, 0.684, 0.316, 0, PALE_, 0, { back: 0.03 });
    for (const s of [-1, 1]) {
      wing(k, s, t1);
      swag(k, s * 1.45, s * 2.1, t1 + 0.36, 1.02, 0.1, 0.05);
      // the two halves of a round gable
      const c: V2[] = Array.from({ length: 17 }, (_, i): V2 => { const u = i / 16; return [s * (2.3 - u * 1.05), t1 + 0.6 + 0.56 * Math.sin(u * 1.5)]; });
      k.slab(BLACK, s > 0 ? [[c[16][0], t1 + 0.56], [2.3, t1 + 0.56], ...c] : [...[...c].reverse(), [-2.3, t1 + 0.56], [c[16][0], t1 + 0.56]], -0.1, 0.92);
      k.bars(BLACK, [{ p: s > 0 ? [...c].reverse() : c, w: 0.13, d: 0.2 }], 0, 0.04, 0.9);
      k.volute(BLACK, c[16][0] + s * 0.02, c[16][1] - 0.13, 0.19, -0.1, 1.06, s);
      k.at(s * 1.86, t1 + 1.02, 0.45, 0, () => k.lathe(SHINE, [[0.14, 0], [0.14, 0.12], [0.05, 0.18], [0.05, 0.24], [0.17, 0.34], [0.19, 0.44], [0.1, 0.56], [0.06, 0.6], [0.1, 0.64], [0.02, 0.7], [0.04, 0.78], [0.001, 0.82]], 0, 0, 24));
      // angels kneel at her feet
      k.box(BLACK, s * 0.79 - 0.27, s * 0.79 + 0.27, t1 + 0.4, t1 + 0.74, 0.2, 0.96);
      k.stand(s < 0 ? 'winged' : 'gazing', s * 0.79, t1 + 0.74, 0.68, 1.2, -s * 0.3, PALE_, 0, { wide: 0.5, back: 0.3 });
    }
    k.box(BLACK, -0.42, 0.42, t1 + 0.5, t1 + 1.12, -0.1, 0.72);
    finial(k, 0, t1 + 0.86, 0.72, 0.122);
    clouds(k, PALE_, (u) => [(u - 0.5) * 2.3, t1 + 0.72 + 0.34 * Math.cos((u - 0.5) * 3.4), 0.12], (u) => 0.13 + 0.11 * Math.sin(u * Math.PI), 2.3, 12);
    k.at(0, t1 + 2.18, -0.02, 0, () => rays(k, 'gilt:#917041', 0.86, 0.31, 11, 6));
    k.stand('immaculata', 0, t1 + 1.12, 0.46, 1.85, 0, PALE_);

    // the saints of the land before the pillars
    k.stand('leopold', -2.2, foot, 1.2, 2.45, 0.1, PALE_, 0, { wide: 0.44 });
    k.stand('florian', 2.2, foot, 1.2, 2.5, -0.1, PALE_, 0, { wide: 0.46 });
    k.stand('luke', -4.3, foot, 0.74, 2.45, 0.22, PALE_, 0, { wide: 0.42 });
    k.stand('mark', 4.36, foot, 0.76, 2.35, -0.22, PALE_, 0, { wide: 0.42 });
    for (const s of [-1, 1]) k.box(BLACK, s * (X + 0.6), s * (B + 0.86), foot - 0.12, foot, -0.3, 1.18);
    for (const s of [-1, 1]) k.light([s * 2.4, 9, 9], SPOT, 330, [0, foot + h * 0.55, 0.3], 0.93);
    k.light([0, 13.4, 8.5], SPOT, 230, [0, t0 + 1.6, 0.5], 0.95);
    k.light([0, Y + 2.6, 2.9], WARM, 12);
    k.block(-B - 0.95, B + 0.95, -1, 2.75);
  });
}

/** Winged altar of 1447, opened: gilt figures under gilt canopies on a red and blue ground */
export function wingedAltar(k: InKit) {
  k.one('winged altar', () => {
    const Y = FLOOR + 0.16;
    const FRAME: Tint = 'wood:#7c2a1c', BLUE: Tint = 'cloth:#22324e', LEAF: Tint = 'gilt:#e6ab3c';
    k.box('marble:#97856f', -1.9, 1.9, FLOOR - 0.02, Y, -0.3, 2.1);
    k.mould('marble:#97856f', [[-1.9, -0.3], [-1.9, 2.1], [1.9, 2.1], [1.9, -0.3]], [[0.004, Y - 0.065], [0.02, Y - 0.055], [0.034, Y - 0.04], [0.036, Y - 0.022], [0.026, Y - 0.006], [0.01, Y], [-0.05, Y]]);
    mensa(k, 1.55, 0.1, 1.1, { t: 'marble:#a4927c', field: 'marble:#b7a68e', inlay: 'marble:#8e7d68' });
    linen(k, 1.652, Y + 0.922, 0.12, 1.202, 0.24);
    // predella and reliquaries
    k.box(FRAME, -1.35, 1.35, 1.24, 1.62, 0.08, 0.62);
    k.mould(LEAF, [[-1.35, 0.08], [-1.35, 0.62], [1.35, 0.62], [1.35, 0.08]], [[0, 1.27], [0.03, 1.275], [0.03, 1.3], [0.012, 1.315], [0, 1.33]]);
    k.mould(FRAME, [[-1.35, 0.08], [-1.35, 0.62], [1.35, 0.62], [1.35, 0.08]], [[0, 1.5], [0.012, 1.52], [0.05, 1.56], [0.06, 1.59], [0.055, 1.625], [-0.18, 1.63]]);
    k.box(FRAME, -1.42, 1.42, 1.6, 2.36, 0.08, 0.46);
    k.mould(FRAME, [[-1.42, 0.08], [-1.42, 0.46], [1.42, 0.46], [1.42, 0.08]], [[0, 2.26], [0.02, 2.275], [0.055, 2.31], [0.06, 2.34], [0.05, 2.37], [-0.02, 2.375]]);
    for (const s of [-1, 1]) k.at(s * 1.42, 0, 0.27, (s * Math.PI) / 2, () => { k.sheet(BLUE, [[-0.13, 1.72], [0.13, 1.72], [0.13, 2.2], [-0.13, 2.2]], [], 0.004); k.bars(LEAF, [{ p: [[-0.13, 1.72], [0.13, 1.72], [0.13, 2.2], [-0.13, 2.2], [-0.13, 1.72]], w: 0.03, d: 0.025 }], 0, 0, 0); });
    for (let i = 0; i < 8; i++) { const c = -1.19 + i * 0.34; k.slab(LEAF, outline({ x: c, y: 1.7, w: 0.28, h: 0.54, top: 'gothic' }), 0.46, 0.475); k.stand(i % 2 ? 'dom-heilige-heilige' : 'dom-heilige-buch', c, 1.72, 0.52, 0.46, 0, i % 3 ? 'gilt:#dba545' : 'gilt:#e8b856', 0, { back: 0.03, wide: 0.15 }); }
    k.box(LEAF, -1.37, 1.37, 1.68, 1.72, 0.44, 0.68);
    const H = 3.5, y = 2.4, hw = 1.42;
    const field = (w: number, y0: number, h: number, z: number, ids: string[], big: boolean) => {
      // cell with figures under three gilt canopies
      k.sheet(LEAF, [[-w, y0], [w, y0], [w, y0 + h], [-w, y0 + h]], [], z);
      k.sheet(BLUE, [[-w + 0.04, y0 + h * 0.52], [w - 0.04, y0 + h * 0.52], [w - 0.04, y0 + h - 0.04], [-w + 0.04, y0 + h - 0.04]], [], z + 0.004);
      k.box(LEAF, -w, w, y0, y0 + 0.07, z, z + (big ? 0.4 : 0.2));
      const n = ids.length, s = (2 * w) / n;
      ids.forEach((id, i) => {
        const c = -w + (i + 0.5) * s, mid = big && i === 1;
        k.stand(id, c, y0 + 0.07, z + (big ? 0.2 : 0.11), h * (mid ? 0.61 : 0.58), 0, mid ? 'gilt:#edb950' : i % 2 ? 'gilt:#d9a040' : 'gilt:#e2ad4b', 0, { back: big ? 0.14 : 0.05, wide: s / 2 - 0.035 });
        k.at(c, y0 + h * 0.66, z + (big ? 0.3 : 0.14), 0, () => {
          crest(k, LEAF, 0, 0, 0, s * 0.44, h * 0.21, 0.026);
          k.fine(() => k.bars(LEAF, [{ p: Array.from({ length: 13 }, (_, q): V2 => [s * 0.44 * Math.cos((q / 12) * Math.PI), -h * 0.06 + h * 0.13 * Math.sin((q / 12) * Math.PI) + 0.02 * Math.cos((q / 12) * Math.PI * 6)]), w: 0.025, d: 0.04 }], 0, 0, 0));
        });
        k.fine(() => { for (const e of [0, 1]) k.pinnacle(LEAF, c - s / 2 + e * s, y0 + h * 0.5, z + (big ? 0.28 : 0.13), h * 0.46, 0.05, 0, 5, 0.5); });
        // net of tracery behind the canopies
        k.fine(() => { for (let q = 0; q < 4; q++) k.box(LEAF, c - s * 0.36 + q * s * 0.24, c - s * 0.36 + q * s * 0.24 + 0.012, y0 + h * 0.72, y0 + h - 0.03, z + 0.03, z + 0.05); });
      });
    };
    const shrine = (w: number, z: number, deep: number, draw: () => void) => {
      k.box(FRAME, -w - 0.09, w + 0.09, y - 0.09, y + H + 0.09, z - 0.06, z);
      for (const s of [-1, 1]) k.box(FRAME, s * w, s * (w + 0.09), y - 0.09, y + H + 0.09, z, z + deep);
      for (const v of [y - 0.09, y + H]) k.box(FRAME, -w - 0.09, w + 0.09, v, v + 0.09, z, z + deep);
      k.bars(LEAF, [{ p: [[-w, y], [w, y], [w, y + H], [-w, y + H], [-w, y]], w: 0.05, d: 0.03 }], 0, 0, z + deep);
      draw();
    };
    shrine(hw, 0.08, 0.46, () => {
      field(hw, y, H * 0.52, 0.09, ['minorit-margarete', 'minorit-madonna', 'dom-heilige-heilige'], true);
      field(hw, y + H * 0.52, H * 0.48, 0.09, ['peter-petrus', 'schotten-betend', 'dom-heilige-koenig'], true);
    });
    for (const s of [-1, 1]) k.at(s * (hw + 0.12), 0, 0.5, -s * 0.42, () => k.at(s * 0.72, 0, 0, 0, () => shrine(0.66, 0, 0.16, () => {
      field(0.62, y + 0.02, H * 0.49, 0.01, s < 0 ? ['schotten-betend', 'dom-heilige-buch'] : ['dom-heilige-koenig', 'minorit-heilige'], false);
      field(0.62, y + H * 0.51, H * 0.48, 0.01, s < 0 ? ['dom-heilige-heilige', 'dom-heilige-koenig'] : ['peter-simon', 'dom-heilige-moench'], false);
    })));
    crucifix(k, 0, Y + 0.94, 0.85, 0.62, GOLD);
    for (const s of [-1, 1]) { candlestick(k, s * 0.9, Y + 0.94, 0.85, 0.44, BRASS, 0.4); flowers(k, s * 1.35, Y + 0.94, 0.8, 0.45); }
    k.light([0, 6.5, 5.5], SPOT, 120, [0, 4.1, 0.2], 0.9);
    k.block(-1.95, 1.95, -0.6, 1.5);
  });
}
/** frame of an altar whose back stands at (x, d), facing the angle `to` (0 east, 90 south) */
export const facing = (k: InKit, x: number, d: number, to: number, draw: () => void) => k.at(x, 0, AXIS + d, Math.PI / 2 - (to * Math.PI) / 180, draw);

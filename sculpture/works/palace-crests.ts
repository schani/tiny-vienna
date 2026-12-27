import { add, type V3 } from '../lib/math.ts';
import { spline } from '../lib/head.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works, type Work } from '../lib/work.ts';
import { plaque } from './palace-heraldry.ts';
import { acanthus, blossoms, bowCrown, drop, figure, lionRelief, many, oval, place, roll, SIDES, turned, type V2 } from './palace-lib.ts';

/** Shields on the Freyung front of the Palais Ferstel after "Wien - Palais Ferstel 20180506-07", heads and tower ornaments of the Kärntnerhof after "Hotel Astoria, Wien" and "AstoriaHotelWien", all on Commons. */

const STONE = '#d2c5aa';
const both = (half: V2[], z: number): V3[] => [...half.map(([x, y]): V3 => [x, y, z]), ...half.slice(1, -1).reverse().map(([x, y]): V3 => [-x, y, z])];
const line = (s: Sculpt, p: V3[], r: number[], k = 0.004) => s.tube(spline(p, 3), spline(r.map((q): V3 => [q, 0, 0]), 3).map((q) => q[0]), { k });

/** shield with ears and strapwork behind it under a crown or a ducal cap; `half` is the right half of its outline from the foot to the neck, `field` carves the face at z = 0.05 */
function shield(s: Sculpt, half: V2[], strap: number, crown: number, field: () => void, cap = false) {
  s.tone = STONE;
  s.nearTris = 30000;
  s.farTris = 900;
  const [top, wide] = [half[half.length - 1][1], Math.max(...half.map((p) => p[0]))];
  s.piece(() => {
    const rim = both(half, 0.062);
    plaque(s, both(half, 0), -0.03, 0.05, { k: 0.004 });
    s.tube([...rim, rim[0]], 0.0125, { k: 0.004 });
    for (const e of SIDES) {
      // hood ending in a scroll, two more scrolls under it
      const c = strap - wide;
      const h = spline([[e * wide * 0.7, top * 0.85, 0.01], [e * (wide + c * 0.2), top * 0.9, 0.035], [e * (strap - 0.03), top * 0.84, 0.035], [e * (strap - 0.006), top * 0.72, 0.03]], 4);
      s.tube(h, h.map((_, i) => 0.016 + 0.02 * Math.sin((i / (h.length - 1)) * 2.6)), { k: 0.005 });
      for (const [y, q, l] of [[0.66, 0.6, 1], [0.44, 0.56, 1], [0.25, 0.48, 0.8]]) {
        roll(s, [e * (wide + c * (l - q) + 0.004), top * y, 0.012], c * q, e > 0 ? 0.25 : 0.25, -e * 1.35, 0.0135);
        line(s, [[e * (wide - 0.02), top * y + c * q * 0.9, 0], [e * (wide + c * 0.2), top * y + c * q * 1.12, 0.016], [e * (wide + c * (l - q)), top * y + c * q, 0.016]], [0.012, 0.018, 0.0135]);
      }
    }
  }, 0.0095);
  s.piece(field, 0.0058);
  s.at({ pos: [0, top - 0.035, 0.02] }, () => s.piece(() => (cap ? turned(s, round([[1, 0], [1.02, 0.4], [1.12, 0.62], [1.14, 1.05], [1.02, 1.3], [0.5, 1.42], [0, 1.45]]).map(([x, y]): V2 => [x * crown, y * crown]), { k: 0.003 }) : bowCrown(s, crown, STONE, STONE)), 0.0085));
}

const round = (p: V2[]) => spline(p.map(([x, y]): V3 => [x, y, 0]), 5).map(([x, y]): V2 => [x, y]);
const LAND: V2[] = [...round([[0, 0], [0.1, 0.008], [0.18, 0.045], [0.235, 0.12], [0.242, 0.22]]), [0.242, 0.5], [0.25, 0.575], [0.2, 0.545], [0.15, 0.55], [0.125, 0.585], [0.115, 0.65], [0, 0.655]];
const EMPIRE: V2[] = [...round([[0, 0], [0.06, 0.012], [0.13, 0.055], [0.2, 0.075], [0.29, 0.085], [0.345, 0.11]]), [0.318, 0.19], [0.312, 0.36], [0.318, 0.62], [0.335, 0.76], [0.27, 0.745], [0.2, 0.765], [0.15, 0.81], [0.135, 0.88], [0, 0.885]];
const Z = 0.056;

/** displayed eagle with two heads and a small shield on its breast */
function empire(s: Sculpt) {
  shield(s, EMPIRE, 0.44, 0.165, () => {
    s.ell([0, 0.4, Z], [0.085, 0.17, 0.04], { k: 0.01 });
    for (const e of SIDES) {
      line(s, [[e * 0.03, 0.5, Z], [e * 0.075, 0.62, Z + 0.012], [e * 0.13, 0.695, Z + 0.012]], [0.05, 0.034, 0.028], 0.008);
      s.ell([e * 0.145, 0.71, Z + 0.012], [0.036, 0.031, 0.028], { k: 0.006 });
      line(s, [[e * 0.17, 0.712, Z + 0.012], [e * 0.2, 0.708, Z + 0.01], [e * 0.21, 0.688, Z + 0.004]], [0.017, 0.011, 0.004]);
      s.ball([e * 0.152, 0.718, Z + 0.036], 0.0065, { k: 0.001 });
      for (let i = 0; i < 4; i++) line(s, [[e * (0.045 + i * 0.018), 0.55 + i * 0.03, Z + 0.036], [e * (0.066 + i * 0.018), 0.545 + i * 0.03, Z + 0.036]], [0.007, 0.004], 0.002);
      // arm of the wing and its quills
      line(s, [[e * 0.07, 0.48, Z], [e * 0.15, 0.57, Z + 0.01], [e * 0.23, 0.625, Z + 0.008], [e * 0.275, 0.665, Z]], [0.034, 0.032, 0.026, 0.014], 0.008);
      for (let i = 0; i < 8; i++) {
        const t = i / 7, a = 0.62 - t * 1.72, from: V3 = [e * (0.245 - t * 0.16), 0.625 - t * 0.21, Z + 0.004];
        const l = i < 1 ? 0.05 : Math.min(0.29, (0.29 - Math.abs(from[0])) / Math.max(0.2, Math.cos(a)));
        const p = (u: number, y = 0): V3 => [from[0] + e * Math.cos(a - y) * l * u, from[1] + Math.sin(a - y) * l * u, Z + 0.006 - u * 0.004];
        line(s, [p(0), p(0.5, 0.04), p(0.86, 0.12), p(1, 0.2)], [0.015, 0.021, 0.024, 0.009], 0.002);
      }
      // leg with claws
      line(s, [[e * 0.05, 0.3, Z], [e * 0.1, 0.235, Z + 0.012], [e * 0.15, 0.2, Z + 0.006]], [0.034, 0.024, 0.012], 0.006);
      for (const q of [-0.9, -0.2, 0.5]) line(s, [[e * 0.15, 0.2, Z + 0.006], [e * (0.15 + Math.cos(q) * 0.035), 0.2 + Math.sin(q) * 0.035, Z + 0.012], [e * (0.15 + Math.cos(q) * 0.06), 0.19 + Math.sin(q) * 0.05, Z]], [0.01, 0.009, 0.003], 0.002);
    }
    for (let i = -3; i <= 3; i++) line(s, [[i * 0.008, 0.26, Z], [i * 0.022, 0.17, Z + 0.008], [i * 0.034, 0.075 + i * i * 0.006, Z]], [0.014, 0.018, 0.009], 0.002);
    plaque(s, both([[0, 0.285], [0.05, 0.3], [0.085, 0.35], [0.088, 0.5], [0, 0.5]], 0), Z, Z + 0.052, { k: 0.002 });
    s.slab([0, 0.405, Z + 0.054], [0.17, 0.055, 0.014], 0.003, { k: 0.001 });
  });
}

/** bars beside a double cross on three hills */
function hungary(s: Sculpt) {
  shield(s, LAND, 0.35, 0.125, () => {
    for (let i = 0; i < 4; i++) s.slab([-0.112, 0.145 + i * 0.112, Z], [0.215, 0.056, 0.022], 0.004, { k: 0.001 });
    s.slab([0.004, 0.29, Z], [0.012, 0.53, 0.02], 0.003, { k: 0.001 });
    s.slab([0.118, 0.33, Z + 0.004], [0.026, 0.34, 0.024], 0.004, { k: 0.002 });
    for (const [y, w] of [[0.44, 0.11], [0.355, 0.165]]) s.slab([0.118, y, Z + 0.004], [w, 0.026, 0.024], 0.004, { k: 0.002 });
    for (const [x, r] of [[0.07, 0.042], [0.166, 0.042], [0.118, 0.055]]) s.ell([x, 0.145, Z], [r, r * 0.95, 0.024], { k: 0.003 });
  });
}

/** crowned lion with a forked tail */
function bohemia(s: Sculpt) {
  shield(s, LAND, 0.35, 0.125, () => {
    s.at({ pos: [0, -0.055, Z - 0.004], scale: 0.71 }, () => {
      lionRelief(s, (x, y, d) => [x * 1.12, y, d * 0.9]);
      line(s, [[0.2, 0.36, 0.004], [0.265, 0.44, 0.006], [0.23, 0.53, 0.006], [0.27, 0.62, 0.004]], [0.011, 0.012, 0.014, 0.006], 0.003);
    });
  });
}

/** walking beast about 0.2 long, facing left */
function beast(s: Sculpt, x: number, y: number, k: number) {
  s.at({ pos: [x, y, Z], scale: k }, () => {
    line(s, [[-0.06, 0.066, 0], [0, 0.058, 0.004], [0.065, 0.06, 0]], [0.026, 0.02, 0.023], 0.006);
    s.ell([-0.087, 0.086, 0.004], [0.021, 0.02, 0.02], { k: 0.006 });
    s.ell([-0.107, 0.08, 0.004], [0.012, 0.01, 0.012], { k: 0.004 });
    for (const [u, v] of [[-0.075, -0.1], [-0.045, -0.035], [0.05, 0.035], [0.075, 0.09]]) line(s, [[u, 0.05, 0], [(u + v) / 2, 0.024, 0.004], [v, 0.002, 0]], [0.014, 0.009, 0.008], 0.003);
    line(s, [[0.083, 0.066, 0], [0.108, 0.085, 0], [0.098, 0.115, 0], [0.12, 0.125, 0]], [0.007, 0.006, 0.006, 0.009], 0.003);
  });
}
/** three beasts beside an upright one; the photograph shows no more */
function beasts(s: Sculpt) {
  shield(s, LAND, 0.35, 0.125, () => {
    for (let i = 0; i < 4; i++) beast(s, -0.115, 0.13 + i * 0.105, 0.88);
    s.slab([0.004, 0.29, Z], [0.012, 0.53, 0.02], 0.003, { k: 0.001 });
    s.at({ pos: [0.115, 0.055, Z - 0.004], scale: 0.46 }, () => lionRelief(s, (x, y, d) => [x * 1.05, y, d]));
  }, true);
}
/** small displayed birds in rows; the photograph shows no more */
function birds(s: Sculpt) {
  shield(s, LAND, 0.35, 0.125, () => {
    for (const [x, y] of [[-0.14, 0.42], [0, 0.42], [0.14, 0.42], [-0.14, 0.275], [0, 0.275], [0.14, 0.275], [-0.08, 0.13], [0.08, 0.13]]) {
      s.ell([x, y, Z], [0.018, 0.034, 0.018], { k: 0.004 });
      s.ell([x, y + 0.04, Z + 0.004], [0.013, 0.013, 0.014], { k: 0.003 });
      s.tube([[x - 0.01, y + 0.041, Z + 0.004], [x - 0.026, y + 0.036, Z]], [0.006, 0.002], { k: 0.002 });
      for (const e of SIDES) {
        for (let i = 0; i < 3; i++) line(s, [[x + e * 0.01, y + 0.018, Z], [x + e * (0.034 + i * 0.004), y + 0.03 - i * 0.012, Z + 0.004], [x + e * (0.056 - i * 0.004), y + 0.024 - i * 0.026, Z]], [0.009, 0.01, 0.004], 0.002);
        s.tube([[x, y - 0.025, Z], [x + e * 0.014, y - 0.055, Z]], [0.01, 0.006], { k: 0.003 });
      }
    }
  });
}

/** rope of leaves and fruit along a line, thickest in the middle */
function strand(s: Sculpt, path: V3[], r: number) {
  const p = spline(path, 10), L = p.reduce((l, q, i) => (i ? l + Math.hypot(...q.map((v, k) => v - p[i - 1][k])) : 0), 0);
  const w = (t: number) => r * (0.6 + 0.4 * Math.sin(t * Math.PI)), n = Math.round(L / (r * 0.72));
  s.tube(p, p.map((_, i) => w(i / (p.length - 1)) * 0.7), { k: 0.01 });
  for (let i = 0; i <= n; i++) {
    const t = i / n, c = p[Math.round(t * (p.length - 1))], d = p[Math.min(p.length - 1, Math.round(t * (p.length - 1)) + 1)], q = w(t);
    const a = Math.atan2(d[1] - c[1], d[0] - c[0]) + Math.PI / 2;
    for (let k = 0; k < 4; k++) {
      const h = (k / 3 - 0.5) * 2.6 + 0.3 * Math.sin(i * 2.7), at = add(c, [Math.cos(a) * Math.sin(h) * q * 0.8, Math.sin(a) * Math.sin(h) * q * 0.8, Math.cos(h) * q * 0.72]);
      if ((i + k) % 3 === 0) s.ball(at, q * 0.38, { k: 0.004 });
      else s.ell(at, [q * 0.52, q * 0.26, q * 0.22], { k: 0.004, rz: (a * 180) / Math.PI + (k < 2 ? 125 : 55) });
    }
  }
}

/** woman's head with flowers in her hair and garlands falling from the temples */
function lady(s: Sculpt) {
  s.tone = '#e4e0d3';
  s.nearTris = 45000;
  s.farTris = 1100;
  s.at({ pos: [0, -3.42, 0.05], scale: 2.05 }, () => figure(s, 0.02, { dress: 'nude', female: true, headScale: 1.12, hair: 'wavy', head: { pitch: 4 } }, () => s.slab([0, 0.74, 0], [2, 1.6, 2], 0, { cut: true })));
  s.piece(() => {
    for (const e of SIDES) {
      for (const [x, y, z, r] of [[0.23, 0.24, 0.14, 0.085], [0.3, 0.1, 0.1, 0.075], [0.12, 0.33, 0.14, 0.07]]) { s.ell([e * x, y, z - 0.03], [r, r, r * 0.6], { k: 0.01 }); blossoms(s, [e * x, y, z], r * 0.75, 7, r * 0.42); }
      strand(s, [[e * 0.27, 0.06, 0.08], [e * 0.27, -0.14, 0.1], [e * 0.2, -0.36, 0.12], [e * 0.05, -0.56, 0.11]], 0.105);
      strand(s, [[e * 0.12, -0.5, 0.06], [e * 0.24, -0.62, 0.07], [e * 0.22, -0.84, 0.06], [e * 0.06, -0.98, 0.06]], 0.075);
    }
    acanthus(s, [[0, 0.32, 0.12], [0, 0.42, 0.18], [0, 0.54, 0.1]], 0.12);
    drop(s, [0, -0.54, 0.09], 0.56, 0.11);
    for (const [y, w] of [[-1.2, 0.085], [-1.36, 0.065]]) for (const x of [-1, 0, 1]) s.tube([[0, y + 0.08, 0.02], [x * w * 0.6, y, 0.045], [x * w, y - 0.07, 0.015]], [0.02, 0.032, 0.008], { k: 0.004 });
  }, 0.013);
}

/** framed oval under two scrolls; from a bulb at either corner hangs a garland, another swings below the oval */
function flank(s: Sculpt) {
  s.tone = '#e4e0d3';
  s.nearTris = 45000;
  s.farTris = 1500;
  s.piece(() => {
    s.ell([0, 1.72, 0], [0.5, 0.88, 0.035], { k: 0.004 });
    for (const [r, h, t] of [[0.5, 0.88, 0.035], [0.6, 0.98, 0.022]]) s.tube(oval([0, 1.72, 0.015], r, h, 0, 1, 64), t, { k: 0.004 });
    for (const e of SIDES) {
      roll(s, [e * 0.23, 2.76, 0.12], 0.17, e > 0 ? 0.55 : 0.95, -e * 1.5, 0.036);
      line(s, [[e * 0.3, 2.9, 0.1], [e * 0.45, 2.76, 0.11], [e * 0.56, 2.52, 0.08], [e * 0.6, 2.36, 0.04]], [0.05, 0.075, 0.065, 0.03], 0.01);
      turned(s, round([[0.06, 1.92], [0.13, 1.97], [0.15, 2.08], [0.1, 2.2], [0.09, 2.28], [0.14, 2.4], [0.19, 2.54], [0.185, 2.66], [0.12, 2.76], [0.02, 2.79]]), { k: 0.004 }, e * 0.8, 0.04);
      s.tube(spline([[e * 0.8, 2.3, 0.14], [e * 0.8, 2.48, 0.24], [e * 0.8, 2.68, 0.25], [e * 0.8, 2.82, 0.12]], 4), 0.035, { k: 0.02 });
      strand(s, [[e * 0.8, 1.96, 0.08], [e * 0.81, 1.5, 0.09], [e * 0.8, 1.02, 0.07]], 0.175);
      s.ell([e * 0.8, 0.94, 0.07], [0.1, 0.15, 0.09], { k: 0.02 });
    }
    strand(s, [[-0.8, 1.42, 0.08], [-0.62, 0.92, 0.09], [-0.32, 0.58, 0.1], [0, 0.46, 0.1], [0.32, 0.58, 0.1], [0.62, 0.92, 0.09], [0.8, 1.42, 0.08]], 0.165);
    drop(s, [0, 0.44, 0.09], 0.4, 0.13);
  }, 0.021);
}

const w = (id: string, name: string, where: string, year: string, about: string, photo: string, at: object, build: (s: Sculpt) => void): Work =>
  ({ id, name, place: where, artist: 'Unknown', year, about, photo, fixed: true, ...at, build } as Work);
const FR = place([-313, -573.1], [-325.2, -581.6]), FC = Math.hypot(12.2, 8.5) / 2;
const bank = (id: string, name: string, d: number, y: number, about: string, build: (s: Sculpt) => void) =>
  w(id, name, 'Freyung 2', '1856–1860', `${about} on the front of the former National Bank by Heinrich von Ferstel.`, 'palais-ferstel', FR(FC + d, y, 0.03), build);
const [N, E, S] = [place([39.275, 163.843], [-2.196, 151.171]), place([31.073, 201.009], [41.287, 169.326]), place([-14.806, 191.477], [25.69, 204.249])];
const [E0, E1] = [3.45, 29.55];

export default works(
  bank('ferstel-eagle', 'Arms of the empire', 0, 17.62, 'Shield with the double eagle', (s) => s.at({ scale: 1.1 }, () => empire(s))),
  bank('ferstel-hungary', 'Arms of Hungary', -6.04, 17.7, 'Crowned shield', hungary),
  bank('ferstel-bohemia', 'Arms of Bohemia', -3.02, 17.7, 'Crowned shield', bohemia),
  bank('ferstel-beasts', 'Shield with beasts', 3.02, 17.7, 'Shield under a ducal cap', beasts),
  bank('ferstel-birds', 'Shield with birds', 6.04, 17.7, 'Crowned shield', birds),
  w('kaerntnerhof-heads', 'Women’s heads', 'Kärntner Straße 32–34', '1912', 'Heads with garlands under the cornice of the Kärntnerhof.', 'kaerntnerhof', many([1, 2, 3, 4, 5].map((i) => E(E0 + (i * (E1 - E0)) / 6, 23.8, 0))), lady),
  w('kaerntnerhof-cartouches', 'Ornament beside the towers', 'Kärntner Straße 32–34', '1912', 'Oval and garlands beside the corner towers of the Kärntnerhof.', 'kaerntnerhof', many([E(30.7, 26.2, 0.3), E(2.3, 26.2, 0.3), N(2.42, 26.2, 0.3), S(40.8, 26.2, 0.3)]), flank),
);

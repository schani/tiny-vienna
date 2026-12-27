import { add, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import { drape } from '../lib/drape.ts';
import { spline } from '../lib/head.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { around, bodice, boot, bridle, cling, courses, creases, forelock, hanger, legOf, locks, mane, piping, rect, rider, saddleCloth, sash, sleeve, steed, stirrup, strap } from './equestrian.ts';
import { inscribe } from '../letters.ts';

const GR = '#b5aea2', CAP = '#aaa397', B = '#5b8272';

/** stone post with a bronze cap and knob */
function post(s: Sculpt, x: number, z: number, h: number, r: number) {
  const k = h / 1.05;
  s.at({ pos: [x, 0, z] }, () => {
    s.lathe([[r * 1.18, 0], [r * 1.18, 0.14 * k], [r, 0.2 * k], [r * 0.92, 0.76 * k], [r * 1.12, 0.8 * k]], '#c9c2b4');
    s.lathe([[r * 1.02, 0.8 * k], [r * 1.16, 0.82 * k], [r * 1.16, 0.89 * k], [r * 0.5, 0.95 * k], [r * 0.2, 0.96 * k], [r * 0.34, 1.0 * k], [r * 0.3, 1.05 * k], [0, 1.1 * k]], B);
  });
}

export default works({
  id: 'schwarzenberg',
  name: 'Schwarzenberg-Denkmal',
  place: 'Schwarzenbergplatz',
  artist: 'Ernst Julius Hähnel',
  year: '1867',
  about: 'Field Marshal Karl Philipp zu Schwarzenberg led the allies to victory over Napoleon in 1813 and 1814. Emperor Franz Joseph dedicated the monument in 1867.',
  x: 346.8,
  z: 579.4,
  y: 0.2,
  facing: 339,
  photo: 'schwarzenberg',
  clear: 6.5,
  build: (s) => {
    s.nearTris = 130000;
    s.farTris = 17000;
    s.tone = GR;
    // low terrace, pedestal: moulded base, plain die, cornice over flat brackets, attic
    courses(s, rect(2.31, 3.42), [[0, 0, 0, 0.42]], '#b0a99e');
    const R = rect(1.04, 2.12);
    courses(s, R, [
      [0.24, 0.42, 0.24, 0.862], [0.23, 0.862, 0.18, 0.972], [0.16, 0.972, 0.08, 1.156], [0.06, 1.156, 0, 1.211],
      [0, 1.211, 0, 3.254], [0.03, 3.254, 0.05, 3.327], [0.05, 3.327, 0.08, 3.493], [0.26, 3.53, 0.29, 3.64], [0.24, 3.64, 0.33, 3.695], [0.2, 3.695, 0.14, 3.732], [0.02, 3.732, 0.02, 3.842], [0, 3.842, -0.06, 3.898], [-0.1, 3.898, -0.12, 4.026],
    ], CAP);
    s.nearOnly(() => {
      for (const y of [1.84, 2.55]) for (const [p, d] of [[[0, y, 2.12], [2.08, 0.012, 0.006]], [[1.04, y, 0], [0.006, 0.012, 4.24]], [[-1.04, y, 0], [0.006, 0.012, 4.24]], [[0, y, -2.12], [2.08, 0.012, 0.006]]] as Array<[V3, V3]>) s.block(p, d, '#80786d');
    });
    for (const [w, l, ry] of [[1.04, 2.12, 0], [2.12, 1.04, 90]]) for (const q of [0, 180]) s.at({ ry: ry + q }, () => {
      const n = ry ? 5 : 3;
      for (let i = 0; i < n; i++) s.block([((i / (n - 1)) * 2 - 1) * (w - 0.17), 3.43, l + 0.1], [0.44, 0.18, 0.1], CAP);
    });
    inscribe(s, [['Dem ſiegreichen Heerführer der', 0.115, 3.03, 1.86], ['Verbündeten in den Kriegen von', 0.115, 2.79, 1.86], ['1813 und 1814', 0.115, 2.55, 0.86], ['Feldmarſchall Fürſten', 0.115, 2.31, 1.27], ['Carl zu Schwarzenberg', 0.17, 2.02, 1.86], ['Kaiſer Franz Joſeph I.', 0.115, 1.74, 1.42], ['1867.', 0.115, 1.5, 0.36]], 2.127, '#2d2b28', { face: 'textura' });
    s.tone = B;
    courses(s, rect(0.83, 1.86), [[0, 4.026, -0.02, 4.17], [-0.02, 4.17, -0.12, 4.23]], B);
    // posts and chains round the terrace
    const [px, pz] = [3.1, 4.2];
    const ends: V3[] = [[-px, 0, -pz], [px, 0, -pz], [px, 0, pz], [-px, 0, pz]];
    ends.forEach((a, i) => {
      const b = ends[(i + 1) % 4], mid = lerp(a, b, 0.5);
      post(s, a[0], a[2], 1.4, 0.24);
      post(s, mid[0], mid[2], 0.95, 0.16);
      for (const [p, q] of [[a, mid], [mid, b]]) {
        const P = (t: number): V3 => add(lerp(p, q, t), [0, 0.76 - 0.42 * 4 * t * (1 - t) + 0.1 * Math.abs(2 * t - 1) ** 3, 0]);
        const d = norm(sub(q, p));
        const n = 26;
        s.nearOnly(() => {
          for (let k = 0; k < n; k++) {
            const [u, v] = [P(0.055 + (k / n) * 0.89), P(0.055 + ((k + 1.15) / n) * 0.89)];
            const w = k % 2 ? 0.022 : 0.05, h = k % 2 ? 0.05 : 0.022;
            s.at({ pos: lerp(u, v, 0.5), ry: (Math.atan2(d[0], d[2]) * 180) / Math.PI, rx: (Math.asin((u[1] - v[1]) / Math.hypot(...sub(v, u))) * 180) / Math.PI }, () => s.block([0, 0, 0], [w, h, Math.hypot(...sub(v, u))], B));
          }
        });
      }
    });

    s.at({ pos: [0, 4.21, -0.05], scale: 1.6 }, () => s.piece(() => {
      const h = steed(s, {
        girth: 1.0, cut: 1.15,
        fl: { on: [0.15, 0, 0.62], can: 0, past: 22 }, fr: { arm: 78, can: -22, past: -48, hoof: -66, out: -0.02 },
        hl: { on: [0.16, 0, -0.32], can: 30, past: 36 }, hr: { on: [-0.15, 0, -0.98], can: -6, past: 24 },
        neck: { a0: 88, a1: 52, w: 1.04, len: 1.1, yaw: 12 }, head: { nose: 66, yaw: 16, size: 1.02, tilt: -2 },
      });
      s.detail(() => {
        mane(s, h, -1, 18, (t) => 0.42 - 0.1 * t, { wave: 0.03, r: 0.028, back: 0.3 });
        mane(s, h, 1, 12, () => 0.09, { wave: 0.012, r: 0.026, back: 0.5 });
        forelock(s, h, 6, 0.24, { sweep: 0.02 });
        const d = h.dock;
        locks(s, [add(d, [0, 0, 0.07]), add(d, [0, 0.04, -0.1]), add(d, [0.02, -0.12, -0.24]), add(d, [0.05, -0.42, -0.34]), add(d, [0.08, -0.74, -0.44])], [0.05, 0.065, 0.09, 0.11, 0.06], 13, { wave: 0.7, w: 1.4, tip: 0.05 });
      }, 0.034, 0.8);
      const cl = saddleCloth(s, h, -0.42, 0.3, 1.02, { round: 0.12, drop: 0.05, folds: 4, amp: 0.01 });
      s.detail(() => {
        for (const g of cl) {
          const n = g.length - 1;
          for (const [c, a] of [[0, 4], [2, 5]]) piping(s, [...g.map((r) => r[c]).slice(a, n - c + 1), ...g[n - c].slice(c, g[0].length - c), ...g.map((r) => r[r.length - 1 - c]).slice(a, n - c + 1).reverse()], 0.012 - c * 0.001);
          // embroidered scrolls in the border
          for (let i = 3; i < g[0].length - 3; i += 3) s.ball(cling(s, g[n - 1][i], 0.004), 0.018, { k: 0.006 });
        }
        strap(s, [h.B(0.34, 1.34, 0.3), h.B(0.33, 1.27, 0.52), h.B(0.24, 1.18, 0.82), h.B(0, 1.12, 0.98), h.B(-0.24, 1.18, 0.82), h.B(-0.33, 1.27, 0.52), h.B(-0.34, 1.34, 0.3)], 0.024);
        strap(s, [h.B(0, 1.1, 0.97), h.B(0, 0.98, 0.94), h.B(0, 0.88, 0.8)], 0.02);
        const m = cling(s, h.B(0, 1.12, 1.0), 0.008);
        s.ball(m, 0.032, { k: 0.004 });
        for (let i = 0; i < 8; i++) s.ball(add(m, [Math.cos(i * 0.785) * 0.045, Math.sin(i * 0.785) * 0.045, -0.004]), 0.017, { k: 0.004 });
        strap(s, [h.B(0.38, 1.0, 0.16), h.B(0.32, 0.9, 0.16), h.B(0, 0.79, 0.16), h.B(-0.32, 0.9, 0.16), h.B(-0.38, 1.0, 0.16)], 0.026);
        s.tube(spline([h.B(0.2, 1.52, 0.31), h.B(0.1, 1.66, 0.34), h.B(0, 1.7, 0.35), h.B(-0.1, 1.66, 0.34), h.B(-0.2, 1.52, 0.31)], 3), 0.034, { k: 0.02 });
      }, 0.034, 0.8);
      const c = rider(s, h.B(0, 1.61, 0.02), 1.04, {
        hair: 'short', beard: 'sideburns', girth: 1.02, lean: -2, twist: 4, head: { yaw: -10, pitch: 2 }, headScale: 1.08, age: 0.6, traits: { nose: 1.1, long: 1.04 },
        handL: [0.07, 1.16, 0.33], elbowL: [1, -0.3, -0.35], fistL: true, handR: [-0.05, 1.3, 0.3], elbowR: [-0.9, -0.5, 0.0], palmR: { palm: [0.3, -0.4, -1], dir: [1, 0.1, 0.1], curl: 0.6 },
        footL: [0.42, 0.2, 0.24], footR: [-0.42, 0.2, 0.24], kneeL: [0.45, 0.3, 1], kneeR: [-0.45, 0.3, 1],
      }, (c) => {
        const { s, j, T, H } = c;
        bodice(c, 0.196, 0.17, { folds: 8, amp: 0.008, y: 0.05 });
        creases(c, 0.06, 0.018);
        for (const sg of [-1, 1] as Array<1 | -1>) {
          const [K, F] = legOf(j, sg);
          sleeve(c, sg, 0.064, { cuff: 0.13, rc: 0.062, amp: 0.022 });
          around(s, [T(sg * 0.09, 0.04, 0), lerp(T(sg * 0.09, 0, 0), K, 0.5), K, lerp(K, F, 0.35)], [0.128, 0.108, 0.082, 0.066], { folds: 5, amp: 0.012 });
          const b = boot(c, sg, 0.78, 0.056, 0.074, { wrinkle: 0.008 });
          c.p(() => stirrup(s, F, b.d, null));
        }
        // scarf of a field marshal in folds round the waist, high embroidered collar
        sash(c, 0.09, 0.176, 4, 0.024);
        c.p(() => {
          s.ring(T(0, 0.59, 0.004), 0.066, 0.028, [0, 1, 0.14], { k: 0.01 });
          for (let i = 0; i < 7; i++) s.ball(cling(s, T(0, 0.5 - i * 0.052, 0.2), 0.003), 0.0115, { k: 0.003 });
          s.ell(cling(s, T(0, 0.52, 0.18), 0.008), [0.018, 0.026, 0.012], { k: 0.004 });
          hanger(s, T(0.23, 0.03, 0.0), norm([0.12, -0.8, -0.56]), 0.95, [0, 0.4, 0.9], { basket: true });
        });
        // cloak off both shoulders, open in front, down over the croup
        drape(s, [
          [[0.07, 0.6, 0.075], [0.09, 0.62, -0.01], [0, 0.62, -0.09], [-0.09, 0.62, -0.01], [-0.07, 0.6, 0.075]],
          [[0.17, 0.5, 0.13], [0.24, 0.5, -0.01], [0, 0.46, -0.17], [-0.24, 0.5, -0.01], [-0.17, 0.5, 0.13]],
          [[0.27, 0.27, 0.07], [0.34, 0.24, -0.1], [0, 0.18, -0.27], [-0.34, 0.24, -0.1], [-0.27, 0.27, 0.07]],
          [[0.32, -0.03, 0.02], [0.4, -0.06, -0.2], [0, -0.03, -0.42], [-0.4, -0.06, -0.2], [-0.32, -0.03, 0.02]],
          [[0.38, -0.34, -0.02], [0.44, -0.4, -0.26], [0.05, -0.05, -0.56], [-0.44, -0.4, -0.26], [-0.38, -0.34, -0.02]],
        ].map((r) => r.map(([x, y, z]) => T(x, y, z))), { folds: 12, amp: 0.036, top: 0.35, thick: 0.03, hem: 0.02, fall: 0.5, seed: 6 });
        c.p(() => {
          // turned-down collar of the cloak and its clasp
          drape(s, [[[0.055, 0.6, 0.09], [0.085, 0.64, 0], [0, 0.65, -0.085], [-0.085, 0.64, 0], [-0.055, 0.6, 0.09]], [[0.11, 0.5, 0.14], [0.19, 0.54, 0], [0, 0.52, -0.16], [-0.19, 0.54, 0], [-0.11, 0.5, 0.14]]].map((r) => r.map(([x, y, z]) => T(x, y, z))), { folds: 4, amp: 0.006, thick: 0.024, top: 1 });
          s.tube([T(0.07, 0.545, 0.14), T(0, 0.525, 0.165), T(-0.07, 0.545, 0.14)].map((p) => cling(s, p, 0.006)), 0.009, { k: 0.004 });
        });
        // tall felt hat: peak, chin strap, cock feathers standing and falling over the crown
        c.f(() => {
          s.limb(H(0, 0.062, -0.012), H(0, 0.2, -0.02), 0.105, 0.112, { k: 0.008 });
          s.sheet([-1, -0.5, 0, 0.5, 1].map((u) => [H(u * 0.1, 0.082, 0.045 + 0.055 * (1 - u * u)), H(u * 0.106, 0.052, 0.075 + 0.105 * (1 - u * u))]), 0.014, { k: 0.004 });
          for (const y of [0.09, 0.2]) s.ring(H(0, y, -0.016), 0.109, 0.01, j.headUp, { k: 0.004 });
          for (const q of [-1, 1]) s.tube([H(q * 0.105, 0.09, 0.0), H(q * 0.098, -0.02, 0.025), H(q * 0.06, -0.11, 0.06), H(0, -0.135, 0.075)], 0.009, { k: 0.004 });
          s.tube([H(0.02, 0.2, 0.09), H(0.015, 0.14, 0.108), H(0, 0.1, 0.106)], 0.01, { k: 0.004 });
          for (let i = 0; i < 34; i++) {
            const a = i * 2.4, u = (i * 0.382) % 1, x = Math.sin(a), z = Math.cos(a);
            const top = 0.31 + 0.08 * u, r = 0.128 + 0.012 * u;
            s.tube(spline([H(x * 0.03, 0.2, z * 0.03 - 0.01), H(x * 0.05, top, z * 0.05 - 0.015), H(x * 0.11, top - 0.02, z * 0.11 - 0.02), H(x * r, top - 0.12 - 0.05 * u, z * r - 0.02), H(x * (r + 0.004), 0.12 + 0.06 * u, z * (r + 0.004) - 0.02)], 3), [0.02, 0.022, 0.024, 0.025, 0.026, 0.026, 0.026, 0.025, 0.023, 0.02, 0.016, 0.011, 0.005], { k: 0.004 });
          }
        });
      });
      bridle(s, h, { hand: c.W(c.j.gripL), curb: true, sag: 0.08, r: 0.014 });
    }, 0.042));
  },
});

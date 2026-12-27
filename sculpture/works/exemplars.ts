import { add, cross, dot, len, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import { drape, hoop, type DrapeOpt } from '../lib/drape.ts';
import { human, putto, type HumanOpt, type Joints } from '../lib/figure.ts';
import { spline } from '../lib/head.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { inscribe, letter } from '../letters.ts';

type P2 = Array<[number, number]>;
type Pt = (x: number, y: number, z: number) => V3;
/** torso frame of a posed figure: x own left, y up the spine, z out of the chest, from the pelvis */
function torso(j: Joints): Pt {
  const X = norm(sub(j.shoulderL, j.shoulderR));
  const Z = norm(cross(X, sub(j.neck, j.pelvis)));
  const Y = cross(Z, X);
  return (x, y, z) => add(j.pelvis, add(add(mul(X, x), mul(Y, y)), mul(Z, z)));
}
/** point of the front surface at torso position (x, y), lifted by d */
const front = (s: Sculpt, T: Pt) => (x: number, y: number, d = 0): V3 => {
  let z = 0.4;
  for (let i = 0; i < 40; i++) {
    const v = s.probe(T(x, y, z));
    if (v < 0.002) break;
    z -= v * 0.8;
  }
  return T(x, y, z + d);
};
/** closed cloth round a path of centres: sleeves, trouser legs */
function around(s: Sculpt, path: V3[], radii: number[], o: DrapeOpt = {}, ahead: V3 = [0, 0, 1]) {
  return drape(s, path.map((p, i) => {
    const d = norm(sub(path[Math.min(path.length - 1, i + 1)], path[Math.max(0, i - 1)]));
    const f = sub(ahead, mul(d, dot(ahead, d)));
    const Z = norm(len(f) < 0.1 ? sub([1, 0, 0], mul(d, d[0])) : f);
    const X = cross(d, Z);
    return Array.from({ length: 12 }, (_, k): V3 => {
      const a = (k / 12) * Math.PI * 2;
      return add(p, add(mul(X, -Math.sin(a) * radii[i]), mul(Z, Math.cos(a) * radii[i])));
    });
  }), { closed: true, folds: 6, amp: 0.01, thick: 0.03, top: 0.5, fall: 0.4, ...o });
}
export default works(
  {
    id: 'mozart',
    name: 'Mozart-Denkmal',
    place: 'Burggarten',
    artist: 'Viktor Tilgner, Karl König',
    year: '1896',
    about: 'Laas marble. Mozart at a music stand above swirling putti; the plinth shows scenes from Don Giovanni and a keyboard runs along its edge. Moved here from Albertinaplatz in 1953.',
    y: 0.1,
    x: -388.7,
    z: 223.9,
    facing: 213,
    photo: 'mozart',
    clear: 8,
    build: (s) => {
      s.tone = 'marble';
      s.nearTris = 150000;
      const round = (w: number, z0: number, r: number, n = 14): P2 => {
        const o: P2 = [[-w, z0]];
        for (let i = 0; i <= n; i++) { const a = -1 + (2 * i) / n; o.push([a * w, z0 + 1 + r * Math.sqrt(Math.max(0, 1 - a * a * 0.72))]); }
        return [...o, [w, z0]];
      };
      // three broad curved steps
      [[7.2, 4.0], [6.6, 3.5], [6.0, 3.0]].forEach(([w, r], i) => s.frustum(round(w, -2.6, r), round(w, -2.6, r), i * 0.19, (i + 1) * 0.19, 'graniteLight'));
      // balustrade wings either side
      for (const sx of [-1, 1]) {
        const p = (t: number): [number, number] => [sx * (2.5 + t * 3.3), -0.9 + 1.2 * t * t - 0.5];
        for (let i = 0; i <= 10; i++) { const [x, z] = p(i / 10); if (i % 5 === 0) s.block([x, 1.1, z], [0.42, 1.1, 0.42]); else s.lathe([[0.1, 0.65], [0.14, 0.85], [0.07, 1.2], [0.12, 1.42]], 'marble', 8, x, z); }
        for (let i = 0; i < 5; i++) { const a = p(i / 5), b = p((i + 1) / 5); const L = Math.hypot(b[0] - a[0], b[1] - a[1]); const ry = (-Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI; for (const y of [0.62, 1.5]) s.block([(a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2], [L + 0.1, 0.16, 0.4], 'marble', { ry }); }
      }
      // rounded wings of the podium: a drum with dark organ-pipe slots, and the block with the Don Giovanni relief before it
      s.lathe([[2.72, 0.57], [2.72, 0.85], [2.62, 0.93], [2.55, 0.96], [2.5, 1.0], [2.5, 1.62], [2.58, 1.68], [2.62, 1.78], [2.56, 1.84], [0, 1.84]], 'marble', 56, 0, 0, 1, 0.57);
      for (let i = 0; i < 64; i++) {
        const a = ((i + 0.5) / 64) * Math.PI * 2;
        const [x, z] = [Math.sin(a) * 2.5, Math.cos(a) * 2.5 * 0.57];
        if (Math.abs(x) < 1.55) continue;
        const ry = (Math.atan2(Math.sin(a) * 0.57, Math.cos(a)) * 180) / Math.PI;
        s.block([x, 1.31, z], [0.085, 0.5, 0.03], 'graniteBlack', { ry });
        for (const y of [1.56, 1.06]) s.block([x, y, z], [0.05, 0.05, 0.03], 'graniteBlack', { ry });
      }
      const bt = s.stack([{ w: 3.7, d: 3.4, h: 0.3 }, { w: 3.62, d: 3.32, w2: 3.5, d2: 3.2, h: 0.1 }, { w: 3.42, d: 3.1, h: 0.86 }, { w: 3.5, d: 3.18, h: 0.14 }], 0.57);
      for (const sx of [-1, 1]) s.block([sx * 1.3, bt - 0.02, 1.35], [0.86, 0.16, 0.5]);
      for (let i = 0; i < 26; i++) {
        s.block([-0.81 + i * 0.065, bt - 0.075, 1.585], [0.055, 0.09, 0.08]);
        if (i % 7 !== 2 && i % 7 !== 6) s.block([-0.778 + i * 0.065, bt - 0.05, 1.6], [0.03, 0.05, 0.09], 'graniteBlack');
      }
      for (const [x, y, w, h] of [[0, 1.0, 3.1, 0.03], [0, 1.72, 3.1, 0.03], [-1.55, 1.36, 0.03, 0.72], [1.55, 1.36, 0.03, 0.72], [-0.03, 1.36, 0.02, 0.66]]) s.block([x, y, 1.555], [w, h, 0.03]);
      s.piece(() => {
        // Don Giovanni in low relief: the banquet scene left, the statue's arrival right
        const z = 1.55;
        const man = (x: number, h: number, lean: number, arm: number, skirt: boolean) => {
          const y = 1.04;
          const u = h / 0.52;
          if (skirt) s.limb([x, y + 0.02, z], [x + lean * 0.4, y + 0.26 * u, z], 0.075 * u, 0.03 * u, { k: 0.01, squash: [[0, 0, 1], 0.4] });
          else for (const q of [-1, 1]) s.limb([x + q * 0.045 * u, y, z], [x + lean * 0.4 + q * 0.012, y + 0.25 * u, z], 0.018 * u, 0.026 * u, { k: 0.008 });
          s.ell([x + lean * 0.7, y + 0.33 * u, z], [0.042 * u, 0.085 * u, 0.026], { k: 0.012 });
          s.ball([x + lean, y + 0.465 * u, z + 0.004], 0.03 * u, { k: 0.006 });
          for (const q of [-1, 1]) s.tube([[x + lean * 0.8 + q * 0.035, y + 0.38 * u, z + 0.006], [x + lean + q * 0.09 * u, y + (0.33 + arm * 0.4) * u, z + 0.008], [x + lean + q * 0.12 * u + arm * 0.1, y + (0.33 + arm * (q > 0 ? 1 : 0.3)) * u, z + 0.006]], 0.014 * u, { k: 0.006 });
        };
        for (const [x, h, l, a, k] of [[-1.38, 0.5, 0.02, 0.05, 1], [-1.2, 0.46, -0.03, 0.1, 0], [-0.98, 0.52, 0.05, 0.12, 0], [-0.78, 0.48, -0.04, -0.05, 1], [-0.35, 0.4, 0.02, 0.05, 1], [-0.2, 0.42, -0.02, 0.1, 0], [0.22, 0.46, 0.03, 0.1, 1], [0.48, 0.5, 0.06, 0.18, 0], [0.75, 0.4, 0.0, -0.05, 1], [1.02, 0.56, 0, 0.02, 0], [1.22, 0.54, -0.03, 0.1, 1], [1.4, 0.46, -0.02, 0.05, 0]] as number[][]) man(x, h, l, a, !!k);
        s.slab([-0.56, 1.2, z], [0.34, 0.025, 0.05], 0.006, { k: 0.004 });
        for (const x of [-0.68, -0.44]) s.limb([x, 1.04, z], [x, 1.2, z], 0.012, 0.012, { k: 0.003 });
        for (const x of [-0.62, -0.5]) s.ball([x, 1.24, z], 0.02, { k: 0.004 });
        for (const x of [0.62, 0.9]) { s.limb([x, 1.04, z], [x, 1.62, z - 0.005], 0.022, 0.02, { k: 0.003 }); s.slab([x, 1.64, z], [0.07, 0.03, 0.04], 0.005, { k: 0.003 }); }
      }, 0.0165);

      // tapering pier with the framed tablet
      const y0 = bt;
      const pier = s.stack([{ w: 2.4, d: 2.1, h: 0.3 }, { w: 2.2, d: 1.92, w2: 2.12, d2: 1.86, h: 0.14 }, { w: 2.06, d: 1.8, w2: 1.86, d2: 1.64, h: 2.5 }, { w: 1.96, d: 1.74, h: 0.09 }, { w: 1.72, d: 1.54, h: 0.46 }, { w: 1.86, d: 1.68, h: 0.08 }, { w: 1.92, d: 1.74, h: 0.12 }], y0);
      const y = s.stack([{ w: 1.76, d: 1.5, h: 0.12 }], pier);
      for (const sx of [-1, 1]) for (let i = 0; i < 5; i++) s.block([sx * (0.62 + i * 0.045), pier - 0.42, 0.775], [0.02, 0.22, 0.02], 'marbleGrey');
      s.at({ pos: [0, y0 + 1.72, 0.862], rx: -1.9 }, () => {
        const [w, h] = [1.5, 2.12];
        s.block([0, 0, 0], [w, h, 0.05], 'graniteBlack');
        s.block([0, 0, 0.015], [w - 0.14, h - 0.14, 0.05], 'marbleGrey');
        for (const [x, yy, a, b] of [[0, h / 2 - 0.035, w, 0.04], [0, -h / 2 + 0.035, w, 0.04], [-w / 2 + 0.035, 0, 0.04, h], [w / 2 - 0.035, 0, 0.04, h]]) s.block([x, yy, 0.03], [a, b, 0.04], '#4b4a46');
        // inner moulded field with cut corners
        for (const [x, yy, a, b] of [[0, 0.68, 0.72, 0.025], [0, -0.66, 0.72, 0.025], [-0.5, 0.02, 0.025, 1.0], [0.5, 0.02, 0.025, 1.0], [-0.36, 0.6, 0.025, 0.16], [0.36, 0.6, 0.025, 0.16], [-0.36, -0.58, 0.025, 0.16], [0.36, -0.58, 0.025, 0.16], [-0.43, 0.52, 0.14, 0.025], [0.43, 0.52, 0.14, 0.025], [-0.43, -0.5, 0.14, 0.025], [0.43, -0.5, 0.14, 0.025]]) s.block([x, yy, 0.045], [a, b, 0.025], 'marble');
        letter(s, 'MOZART', [0, 0.14, 0.04], 0.19, -0.88, 'gold', { depth: 0.022, fat: 0.016 });
        letter(s, 'MDCCLVI - MDCCXCI', [0, -0.1, 0.04], 0.075, -0.86, 'gold', { depth: 0.014, fat: 0.02 });
        s.piece(() => {
          const g = { m: 'gold', k: 0.004 };
          // ribbon and scroll above, flower chains down the sides, tassels and rosettes in the corners
          s.limb([-0.2, 0.62, 0.075], [0.18, 0.9, 0.075], 0.05, 0.05, { m: 'marble', k: 0.004 });
          for (const q of [-0.2, 0.18]) s.ring([q, q < 0 ? 0.62 : 0.9, 0.075], 0.03, 0.022, [1, 0.74, 0], { m: 'marble', k: 0.003 });
          for (const sx of [-1, 1]) {
            s.tube(spline([[sx * 0.05, 0.78, 0.08], [sx * 0.2, 0.9, 0.08], [sx * 0.3, 0.8, 0.08], [sx * 0.42, 0.88, 0.075], [sx * 0.52, 0.8, 0.07]], 4), 0.02, g);
            for (const [x, yy, r] of [[0.16, 0.84, 50], [0.27, 0.87, -40], [0.36, 0.8, 60], [0.46, 0.88, -20]]) s.ell([sx * x, yy, 0.08], [0.022, 0.05, 0.018], { ...g, rz: sx * r });
            s.tube([[sx * 0.05, 0.76, 0.08], [sx * 0.14, 0.7, 0.085], [sx * 0.1, 0.6, 0.08]], [0.02, 0.022, 0.012], g);
            for (let i = 0; i < 15; i++) {
              const t = i / 14;
              const yy = 0.46 - t * 0.78;
              s.ball([sx * (0.6 - 0.05 * Math.sin(t * 9) - 0.03), yy, 0.06], 0.036 - 0.018 * t, g);
              if (i % 2) s.ell([sx * (0.56 + 0.04 * Math.sin(t * 9)), yy - 0.03, 0.055], [0.018, 0.045, 0.015], { ...g, rz: sx * 35 });
            }
            for (const yy of [0.72, -0.68]) { s.ring([sx * 0.55, yy, 0.05], 0.032, 0.012, [0, 0, 1], g); s.ball([sx * 0.55, yy, 0.055], 0.016, g); }
            for (let i = 0; i < 4; i++) s.limb([sx * (0.4 + i * 0.045), -0.76, 0.06], [sx * (0.4 + i * 0.045), -0.88, 0.055], 0.016, 0.021, g);
          }
        }, 0.0165);
        // laughing mask on a cloth at the foot
        s.piece(() => {
          s.ell([0, -0.86, 0.07], [0.11, 0.14, 0.07], { k: 0.01 });
          for (let i = 0; i < 9; i++) { const a = -0.3 + (i / 8) * 3.74; s.ball([Math.cos(a) * 0.115, -0.83 + Math.sin(a) * 0.13, 0.08], 0.036, { k: 0.006 }); }
          for (const sx of [-1, 1]) { s.ell([sx * 0.042, -0.84, 0.13], [0.022, 0.014, 0.02], { cut: true, k: 0.004 }); s.tube([[sx * 0.05, -1.0, 0.07], [sx * 0.17, -0.93, 0.07], [sx * 0.24, -1.04, 0.07]], [0.04, 0.05, 0.02], { k: 0.01, folds: { n: 3, amp: 0.008 } }); }
          s.ell([0, -0.87, 0.14], [0.016, 0.035, 0.018], { k: 0.006 });
          s.ell([0, -0.94, 0.13], [0.045, 0.022, 0.03], { cut: true, k: 0.004 });
        }, 0.0165);
      });
      // laurel festoon with gilt ribbon under the cap
      s.piece(() => {
        const z = 0.81;
        const yy = pier - 0.27;
        for (let i = 0; i <= 26; i++) {
          const t = -1 + i / 13;
          const c: V3 = [t * 0.46, yy - 0.2 * (1 - t * t), z];
          for (const q of [-1, 1]) s.ell(add(c, [0, q * 0.022, 0.014]), [0.045, 0.018, 0.018], { m: 'bronzeDark', k: 0.003, rz: t * 40 + q * 28 });
        }
        for (const sx of [-1, 1]) {
          for (let i = 0; i < 7; i++) s.ell([sx * (0.49 + 0.01 * (i % 2)), yy + 0.03 - i * 0.045, z], [0.022, 0.035, 0.018], { m: 'bronzeDark', k: 0.003, rz: i % 2 ? 25 : -25 });
          s.tube([[sx * 0.46, yy + 0.04, z], [sx * 0.33, yy + 0.05, z + 0.01], [sx * 0.24, yy - 0.02, z], [sx * 0.15, yy + 0.02, z]], [0.02, 0.018, 0.016, 0.008], { m: 'gold', k: 0.004 });
        }
      }, 0.0165);

      // bronze trophy: trombone, violin, horn, pipes and laurel, then a marble score and a wreath
      s.at({ pos: [0, y0, 1.28] }, () => s.piece(() => {
        const m = 'bronzeDark';
        const o = { m, k: 0.006 };
        s.tube(spline([[-1.0, 0.62, 0.02], [-0.55, 0.47, 0.1], [-0.02, 0.32, 0.16]], 4), 0.02, o);
        s.tube([[-1.0, 0.62, 0.02], [-1.06, 0.57, 0.02], [-1.0, 0.5, 0.03], [-0.62, 0.38, 0.1]], 0.02, o);
        s.limb([-0.1, 0.345, 0.15], [0.06, 0.295, 0.17], 0.026, 0.09, o);
        s.limb([-1.12, 0.24, 0.02], [-0.18, 0.5, 0.05], 0.034, 0.026, o);
        // violin
        s.at({ pos: [-0.52, 0.2, 0.14], rz: -52, rx: -12 }, () => {
          s.ell([0, -0.08, 0], [0.13, 0.12, 0.045], o); s.ell([0, 0.1, 0], [0.105, 0.1, 0.045], o);
          for (const sx of [-1, 1]) s.ball([sx * 0.13, 0.015, 0], 0.045, { m, k: 0.01, cut: true });
          s.limb([0, -0.05, 0.045], [0, 0.42, 0.04], 0.018, 0.013, o); s.ball([0, 0.45, 0.035], 0.028, o);
        });
        // horn coil with its bell
        s.ring([0.16, 0.24, 0.05], 0.2, 0.034, [0.05, 0.1, 1], o); s.ring([0.16, 0.25, 0.08], 0.13, 0.018, [0.05, 0.1, 1], o); s.ring([0.19, 0.24, 0.1], 0.07, 0.016, [0.05, 0.1, 1], o);
        s.limb([0.2, 0.06, 0.08], [0.42, 0.2, 0.1], 0.036, 0.1, o);
        // pan pipes
        for (let i = 0; i < 6; i++) s.limb([-0.98 + i * 0.05, 0.05, 0.17], [-0.96 + i * 0.05, 0.27 - i * 0.022, 0.12], 0.024, 0.024, { m, k: 0.002 });
        s.limb([-1.0, 0.14, 0.18], [-0.7, 0.13, 0.18], 0.016, 0.016, { m, k: 0.002 });
        const leaves = (c: V3, a0: number, a1: number, n: number, L: number) => {
          for (let i = 0; i < n; i++) {
            const a = ((a0 + ((a1 - a0) * i) / (n - 1)) * Math.PI) / 180;
            const d: V3 = [Math.cos(a), Math.sin(a), 0.25 * (i % 2)];
            s.tube([c, add(c, mul(d, L * 0.5)), add(c, add(mul(d, L), [0, 0, 0.02]))], [0.02, 0.036, 0.008], { m, k: 0.004, squash: [[0, 0, 1], 0.6] });
          }
        };
        leaves([-1.02, 0.16, 0.08], 60, 260, 9, 0.22);
        leaves([-0.9, 0.38, 0.03], 20, 200, 6, 0.18);
        leaves([-0.16, 0.12, 0.2], 180, 375, 9, 0.2);
        // score lying over the edge
        s.sheet([[[0.36, 0.44, 0.02], [0.6, 0.5, 0.0], [0.86, 0.36, 0.0]], [[0.38, 0.24, 0.14], [0.62, 0.26, 0.15], [0.88, 0.2, 0.12]], [[0.46, 0.04, 0.28], [0.68, 0.04, 0.3], [0.86, 0.06, 0.28]], [[0.56, -0.13, 0.36], [0.68, -0.15, 0.36], [0.8, -0.08, 0.35]]], 0.035, { m: 'marble', k: 0.004 });
        // wreath
        for (let i = 0; i < 34; i++) {
          const a = (i / 34) * Math.PI * 2;
          const c: V3 = [0.98 + Math.cos(a) * 0.19, 0.24 + Math.sin(a) * 0.21, 0.12 - Math.sin(a) * 0.06];
          const t = a + 1.3 + (i % 3) * 0.35;
          s.tube([c, add(c, [Math.cos(t) * 0.05, Math.sin(t) * 0.05, 0.045 * ((i % 3) - 1) + 0.03]), add(c, [Math.cos(t) * 0.11, Math.sin(t) * 0.11, 0.05 * ((i % 3) - 1)])], [0.03, 0.034, 0.008], { m, k: 0.004 });
        }
      }, 0.02));

      // clouds and roses up both flanks, thick with putti
      const cell = 0.029;
      const boy = (pos: V3, ry: number, o: HumanOpt, scale = 0.84) => s.at({ pos, ry, scale: scale * 1.1 }, () => putto(s, { wings: false, girth: 1.22, headScale: 1.06, locks: { vol: 1.25 }, ...o }));
      const cloud = (l: number[][], seed: number) => s.piece(() => {
        l.forEach(([x, yy, z, r], i) => {
          s.ell([x, yy, z], [r, r * 0.8, r], { k: 0.07 });
          for (let q = 0; q < 11; q++) { const e = 1 - (2 * (q + 0.5)) / 11; const a = q * 2.4 + i * 1.3 + seed; const w = Math.sqrt(1 - e * e) * r * 0.82; s.ball([x + Math.cos(a) * w, yy + e * r * 0.66, z + Math.sin(a) * w], r * (0.26 + 0.1 * Math.sin(q * 5 + i)), { k: 0.025 }); }
        });
      }, 0.05);
      const roses = (l: V3[], r = 0.05) => s.piece(() => l.forEach((p, i) => { s.ball(p, r, { k: 0.004 }); for (let q = 0; q < 3; q++) s.ball(add(p, [Math.cos(q * 2.1 + i) * r * 0.7, Math.sin(q * 2.1 + i) * r * 0.7, r * 0.35]), r * 0.6, { k: 0.003 }); }), 0.024);
      const top = 1.84;
      cloud([[-1.55, top + 0.2, 0.35, 0.4], [-1.35, top + 0.62, 0.3, 0.34], [-1.2, top + 1.2, 0.25, 0.28], [-1.12, top + 1.75, 0.3, 0.24], [-1.05, top + 2.3, 0.35, 0.2], [-1.75, top + 0.1, -0.4, 0.4], [-1.3, top + 0.7, -0.4, 0.4], [-1.1, top + 1.5, -0.35, 0.3]], 1);
      cloud([[1.5, top + 0.18, 0.3, 0.42], [1.35, top + 0.62, 0.25, 0.36], [1.2, top + 1.15, 0.2, 0.3], [1.1, top + 1.65, 0.25, 0.26], [1.02, top + 2.05, 0.35, 0.18], [1.75, top + 0.1, -0.4, 0.4], [1.3, top + 0.7, -0.4, 0.4], [1.1, top + 1.5, -0.35, 0.3]], 3);
      // his right flank: two boys sitting on the drum with a basket of roses, one climbing up, a pair high at the corner under a blown cloth
      boy([-2.12, top, 0.72], -35, { pelvis: [0, 0.16, 0], footL: [0.1, -0.3, 0.28], footR: [-0.14, -0.24, 0.32], kneeL: [0.2, 0.6, 1], handL: [0.24, 0.42, 0.24], handR: [-0.2, 0.34, 0.24], lean: 8, head: { yaw: 45, pitch: 0 } });
      boy([-1.72, top + 0.06, 0.92], 160, { pelvis: [0, 0.18, 0], footL: [0.2, 0.0, 0.42], footR: [-0.12, 0.02, 0.45], handR: [-0.4, 0.68, 0.2], handL: [0.26, 0.34, 0.2], lean: 5, side: 6, head: { yaw: -35, tilt: -8 } });
      roses([[-1.42, top + 0.2, 1.0], [-1.32, top + 0.3, 0.96], [-1.48, top + 0.32, 0.9], [-1.25, top + 0.16, 1.02], [-1.36, top + 0.12, 1.08], [-1.2, top + 0.3, 0.92], [-1.52, top + 0.12, 1.05], [-1.1, top + 0.17, 0.98], [-1.4, top + 0.42, 0.88]], 0.07);
      boy([-1.3, top + 0.3, 0.86], 25, { footL: [0.16, 0.1, 0.02], footR: [-0.1, 0.26, 0.22], kneeR: [-0.2, 0.6, 1], pelvis: [0, 0.68, -0.02], lean: 22, side: 6, handL: [0.42, 1.32, 0.18], handR: [-0.26, 0.62, 0.4], head: { yaw: -40, pitch: 20 } }, 0.86);
      boy([-1.14, top + 1.72, 0.66], -20, { pelvis: [0.02, 0.62, 0], lean: 18, side: -8, footL: [0.12, 0.06, -0.12], footR: [-0.05, 0.12, 0.12], handR: [-0.36, 0.88, 0.32], handL: [0.24, 0.9, 0.34], head: { yaw: -30, pitch: 18 } }, 0.8);
      boy([-1.02, top + 1.95, 0.52], 15, { pelvis: [0.02, 0.62, 0], lean: 14, footL: [0.1, 0.06, -0.1], footR: [-0.1, 0.1, 0.1], handR: [-0.3, 0.95, 0.34], handL: [0.2, 1.3, 0.3], head: { yaw: -25, pitch: 24 } }, 0.78);
      s.piece(() => drape(s, [[[-0.95, top + 2.98, 0.7], [-1.0, top + 3.05, 0.45], [-0.98, top + 2.95, 0.15]], [[-1.25, top + 2.95, 0.78], [-1.35, top + 3.02, 0.45], [-1.25, top + 2.85, 0.1]], [[-1.62, top + 2.78, 0.72], [-1.6, top + 2.82, 0.4], [-1.45, top + 2.55, 0.1]], [[-1.5, top + 2.55, 0.62], [-1.5, top + 2.5, 0.35], [-1.35, top + 2.2, 0.1]]], { folds: 3, amp: 0.06, thick: 0.05, top: 0.6, clear: false }), 0.035);
      roses(Array.from({ length: 16 }, (_, i): V3 => [-1.12 - 0.08 * Math.sin(i * 2.2) - (1 - i / 16) * 0.12, top + 0.85 + i * 0.075, 0.72 + 0.07 * Math.cos(i * 1.7)]), 0.05);
      // his left flank: a harper on the drum, a drummer behind, two boys up the pier with cymbals
      const L = [1.98, top, 0.9] as V3;
      boy(L, 12, { pelvis: [0, 0.2, 0], footL: [0.16, -0.36, 0.26], footR: [-0.06, -0.3, 0.36], kneeL: [0.4, 0.5, 1], handR: [-0.02, 0.6, 0.4], handL: [0.3, 0.55, 0.3], lean: 10, side: -10, head: { yaw: -20, pitch: 12, tilt: -10 } }, 0.88);
      s.at({ pos: add(L, [0.1, 0.22, 0.3]), ry: 12, rz: -12 }, () => s.piece(() => {
        for (const sx of [-1, 1]) s.tube([[sx * 0.05, 0, 0], [sx * 0.15, 0.12, 0], [sx * 0.11, 0.3, 0], [sx * 0.17, 0.4, 0]], [0.034, 0.03, 0.024, 0.02], { k: 0.006 });
        s.limb([-0.14, 0.33, 0], [0.14, 0.33, 0], 0.018, 0.018, { k: 0.004 });
        for (const x of [-0.05, 0, 0.05]) s.limb([x, 0.02, 0], [x, 0.33, 0], 0.011, 0.011, { k: 0.002 });
      }, 0.02));
      for (const [yy, r] of [[0.1, 0.23], [0.33, 0.19]]) s.piece(() => { s.drum([1.5, top + yy - 0.1, 0.98], [1.52, top + yy + 0.12, 0.96], r, { k: 0.01 }); for (const q of [-0.08, 0.1]) s.ring([1.51, top + yy + q, 0.97], r, 0.018, [0.08, 1, -0.08], { k: 0.004 }); }, 0.026);
      boy([1.52, top + 0.42, 0.56], 20, { pelvis: [0, 0.32, 0], footL: [0.2, 0.05, 0.3], footR: [-0.16, 0.05, 0.32], kneeL: [0.6, 0.5, 1], kneeR: [-0.5, 0.5, 1], handL: [0.26, 0.66, 0.4], handR: [-0.24, 0.62, 0.42], head: { yaw: -5, pitch: -18 } }, 0.86);
      boy([1.18, top + 0.72, 0.8], -25, { pelvis: [0, 0.68, 0], lean: 6, side: -8, footL: [0.1, 0.04, -0.04], footR: [-0.08, 0.3, 0.18], kneeR: [0, 0.6, 1], handL: [0.3, 1.42, 0.12], handR: [-0.2, 1.36, 0.3], head: { yaw: 25, pitch: -20 } }, 0.82);
      s.piece(() => { for (const q of [0, 1]) s.limb([1.2 + q * 0.1, top + 1.92 + q * 0.04, 0.98], [1.215 + q * 0.1, top + 1.95 + q * 0.04, 1.0], 0.15, 0.13, { k: 0.004, squash: [[0.3, 1, 0.3], 0.18] }); }, 0.022);
      boy([1.1, top + 1.72, 0.58], 25, { pelvis: [0, 0.66, 0], lean: 20, side: 6, footL: [0.1, 0.06, -0.12], footR: [-0.1, 0.16, 0.1], handL: [0.32, 1.12, 0.32], handR: [-0.06, 0.94, 0.42], head: { yaw: 15, pitch: 26 } }, 0.84);
      roses(Array.from({ length: 9 }, (_, i): V3 => [1.12 + 0.08 * Math.sin(i * 2.2), top + 1.15 + i * 0.08, 0.66 + 0.06 * Math.cos(i * 1.7)]), 0.048);
      roses([[2.3, top + 0.08, 0.6], [2.38, top + 0.16, 0.5], [2.22, top + 0.18, 0.55], [2.4, top + 0.05, 0.42], [2.28, top + 0.24, 0.45]], 0.065);

      // the composer
      s.at({ pos: [0, y, 0.02], scale: 1.85 }, () => s.piece(() => {
        const j = human(s, {
          dress: 'breeches', hair: 'wig', headScale: 1.08, girth: 0.95, pelvis: [0.02, 0.965, -0.02], side: 3, twist: 6, lean: -3, toes: 26, level: 0.6,
          traits: { nose: 1.12, smile: 0.1, hollow: -0.2, chin: 0.9 }, locks: { vol: 1.2 },
          head: { yaw: 22, pitch: -6, tilt: 3 }, footR: [-0.17, 0.09, 0.15], footL: [0.12, 0.09, 0.0], kneeL: [0.05, 0, 1], kneeR: [-0.4, 0, 1],
          handR: [-0.58, 0.95, 0.24], elbowR: [-0.3, -1, -0.7], palmR: { palm: [0.15, 1, 0.35], dir: [-0.9, -0.1, 0.45], curl: 0.35, spread: 0.5 },
          handL: [0.36, 1.1, 0.23], elbowL: [1, -0.4, -0.7], palmL: { palm: [0, -1, 0.1], dir: [0.35, -0.35, 0.8], curl: 0.35, spread: 0.3 },
        });
        const T = torso(j);
        const F = front(s, T);
        for (const A of [j.footL, j.footR]) s.slab(add(A, [0, -0.06, 0.05]), [0.09, 0.03, 0.25], 0.008, { k: 0.006, ry: A[0] > 0 ? 26 : -26 });
        s.detail(() => {
          // tight double-breasted coat cut off square at the waist
          const ring = (yy: number, rx: number, rz: number) => hoop([0, 0, 0], rx, rz).map((q) => T(q[0], yy, q[2]));
          drape(s, [ring(0.5, 0.15, 0.1), ring(0.42, 0.192, 0.135), ring(0.28, 0.176, 0.137), ring(0.14, 0.15, 0.122), ring(0.07, 0.155, 0.126)], { closed: true, folds: 7, amp: 0.004, thick: 0.03, seed: 4, fall: 0.4 });
          s.tube(hoop([0, 0, 0], 1, 1, -75, 75, 14).map((q) => F(q[0] * 0.13, 0.075 - 0.03 * (1 - Math.abs(q[0])), 0.002)), 0.011, { k: 0.004 });
          s.tube([F(0.055, 0.42, 0), F(0.06, 0.3, 0), F(0.045, 0.16, 0), F(0.03, 0.06, 0)], 0.008, { k: 0.005 });
          for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) s.ell(F(sx * (0.066 - i * 0.004), 0.34 - i * 0.075, 0.007), [0.017, 0.017, 0.01], { k: 0.002 });
          for (const sx of [-1, 1]) {
            // broad lapel folded back, tall collar behind it
            s.sheet([[F(sx * 0.02, 0.33, 0.016), F(sx * 0.055, 0.44, 0.024), T(sx * 0.07, 0.53, 0.1)], [F(sx * 0.11, 0.37, 0.014), F(sx * 0.14, 0.44, 0.02), T(sx * 0.12, 0.52, 0.085)], [F(sx * 0.13, 0.385, 0.01), F(sx * 0.165, 0.455, 0.01), T(sx * 0.15, 0.51, 0.06)]], 0.02, { k: 0.004 });
            s.sheet([
              [T(sx * 0.02, 0.63, -0.085), T(sx * 0.07, 0.64, -0.05), T(sx * 0.092, 0.65, 0.01), T(sx * 0.095, 0.62, 0.065), T(sx * 0.08, 0.53, 0.11)],
              [T(sx * 0.02, 0.62, -0.12), T(sx * 0.095, 0.62, -0.075), T(sx * 0.13, 0.63, 0.01), T(sx * 0.135, 0.595, 0.075), T(sx * 0.11, 0.51, 0.115)],
              [T(sx * 0.02, 0.53, -0.125), T(sx * 0.1, 0.53, -0.09), T(sx * 0.15, 0.53, 0.0), T(sx * 0.155, 0.525, 0.07), T(sx * 0.12, 0.485, 0.12)],
            ], 0.02, { k: 0.004 });
          }
          // cravat with its frill
          for (const yy of [0.555, 0.585, 0.61]) s.ring(T(0, yy, 0.01), 0.054, 0.016, sub(T(0, 1, -0.15), T(0, 0, 0)), { k: 0.006 });
          for (const [x, yy, r] of [[-0.02, 0.51, 0.03], [0.022, 0.5, 0.03], [0, 0.46, 0.034], [0.012, 0.42, 0.028], [-0.012, 0.385, 0.022]]) s.ell(T(x, yy, 0.115 + (0.5 - yy) * 0.25), [r, r * 0.85, 0.022], { k: 0.005 });
          // fall front of the breeches, fob
          s.tube([F(-0.12, 0.02, 0), F(-0.04, -0.015, 0.001), F(0.05, -0.005, 0.001), F(0.13, 0.03, 0)], 0.007, { k: 0.006 });
          s.tube([F(0.055, 0.03, 0.006), F(0.06, -0.03, 0.01)], 0.011, { k: 0.003 });
          s.ell(F(0.061, -0.055, 0.01), [0.018, 0.024, 0.012], { k: 0.003 });
          // sleeves, cuffs, frills
          for (const sg of [-1, 1]) {
            const [S_, E, A] = sg > 0 ? [j.shoulderL, j.elbowL, j.handL] : [j.shoulderR, j.elbowR, j.handR];
            around(s, [lerp(S_, E, -0.02), lerp(S_, E, 0.45), E, lerp(E, A, 0.5), lerp(E, A, 0.92)], [0.068, 0.062, 0.055, 0.05, 0.043], { folds: 4, amp: 0.008, seed: 5 + sg, drift: 1.5, thick: 0.026 });
            const d = norm(sub(A, E));
            s.limb(lerp(E, A, 0.74), lerp(E, A, 0.95), 0.045, 0.049, { k: 0.004 });
            for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283; const X = norm(cross(d, [0, 1, 0.01])); const Y = cross(X, d); s.ball(add(lerp(E, A, 1.02), add(mul(X, Math.cos(a) * 0.036), mul(Y, Math.sin(a) * 0.036))), 0.016, { k: 0.006 }); }
          }
          // knee bands
          for (const [K, A, sx] of [[j.kneeL, j.footL, 1], [j.kneeR, j.footR, -1]] as Array<[V3, V3, number]>) {
            const d = norm(sub(K, A));
            s.limb(lerp(K, A, -0.1), lerp(K, A, 0.13), 0.06, 0.057, { k: 0.02, wrinkle: { n: 3, amp: 0.005, phase: sx } });
            s.ring(lerp(K, A, 0.15), 0.051, 0.01, d, { k: 0.004 });
            for (let i = 0; i < 3; i++) s.ball(add(lerp(K, A, -0.05 + i * 0.07), [sx * 0.066, 0, 0.016]), 0.012, { k: 0.002 });
            s.ell(add(A, [sx * 0.045, 0.01, 0.09]), [0.03, 0.012, 0.022], { k: 0.003 });
          }
        }, 0.024, 0.8);
        s.detail(() => {
          // coat tails
          for (const sx of [-1, 1]) drape(s, ([
            [T(sx * 0.17, 0.14, -0.02), T(sx * 0.11, 0.14, -0.13), T(sx * 0.01, 0.14, -0.15)],
            [T(sx * 0.21, -0.12, -0.05), T(sx * 0.13, -0.12, -0.17), T(sx * 0.01, -0.12, -0.18)],
            [[j.pelvis[0] + sx * 0.2, 0.5, -0.16], [j.pelvis[0] + sx * 0.13, 0.48, -0.22], [j.pelvis[0] + sx * 0.02, 0.48, -0.2]],
          ] as V3[][]).map((r) => (sx > 0 ? r : [...r].reverse())), { folds: 3, amp: 0.022, thick: 0.03, seed: 2 + sx, hem: 0.01 });
          // cloak from the left shoulder, behind the arm, down the back and out along the ground to his right
          drape(s, [
            [T(0.12, 0.55, 0.06), T(0.18, 0.55, 0.02), T(0.18, 0.54, -0.07), T(0.08, 0.55, -0.13), T(-0.04, 0.5, -0.14)],
            [T(0.24, 0.44, 0.05), T(0.27, 0.4, -0.04), T(0.24, 0.38, -0.12), T(0.1, 0.38, -0.17), T(-0.06, 0.36, -0.17)],
            [T(0.33, 0.24, -0.02), T(0.31, 0.16, -0.1), T(0.23, 0.12, -0.18), T(0.08, 0.1, -0.21), T(-0.1, 0.1, -0.2)],
            [[0.24, 0.72, -0.1], [0.24, 0.7, -0.18], [0.12, 0.68, -0.25], [-0.06, 0.66, -0.27], [-0.22, 0.68, -0.22]],
            [[0.2, 0.36, -0.12], [0.16, 0.34, -0.22], [0.02, 0.33, -0.28], [-0.18, 0.36, -0.28], [-0.35, 0.44, -0.18]],
            [[0.18, 0.08, -0.12], [0.12, 0.07, -0.24], [-0.05, 0.07, -0.3], [-0.24, 0.07, -0.27], [-0.4, 0.07, -0.12]],
          ], { folds: 6, amp: 0.045, thick: 0.034, seed: 6, top: 0.35, drift: 1.2, hem: 0.0 });
          // end of the cloak billowing out beside his right knee
          drape(s, [
            [[-0.12, 0.7, -0.2], [-0.2, 0.72, -0.14], [-0.24, 0.66, -0.06]],
            [[-0.24, 0.62, -0.18], [-0.36, 0.63, -0.08], [-0.33, 0.55, 0.0]],
            [[-0.28, 0.46, -0.16], [-0.38, 0.45, -0.07], [-0.31, 0.42, -0.01]],
            [[-0.3, 0.24, -0.14], [-0.34, 0.24, -0.05], [-0.28, 0.24, 0.0]],
            [[-0.36, 0.05, -0.08], [-0.42, 0.05, 0.02], [-0.33, 0.05, 0.06]],
          ], { folds: 3, amp: 0.045, thick: 0.034, seed: 9, top: 0.5, clear: false });
        }, 0.034, 0.8);
        // music stand: foot, scrolled shaft, desk tilted toward him with a thick pile of music
        s.detail(() => {
          s.at({ pos: [0.36, 0, 0.12], ry: -18 }, () => {
            s.slab([0, 0.03, 0], [0.32, 0.06, 0.3], 0.012, { k: 0.004 });
            s.limb([0, 0.05, 0], [0, 0.22, 0], 0.14, 0.085, { k: 0.02, folds: { n: 8, amp: 0.012 } });
            for (let i = 0; i < 4; i++) { const a = 0.785 + i * 1.571; s.tube([[Math.sin(a) * 0.1, 0.2, Math.cos(a) * 0.1], [Math.sin(a) * 0.17, 0.12, Math.cos(a) * 0.17], [Math.sin(a) * 0.18, 0.07, Math.cos(a) * 0.18]], [0.02, 0.028, 0.034], { k: 0.008 }); }
            s.slab([0, 0.48, 0], [0.13, 0.52, 0.12], 0.02, { k: 0.008 });
            s.slab([0, 0.7, 0], [0.19, 0.2, 0.15], 0.03, { k: 0.02 });
            for (const sz of [-1, 1]) { s.ring([0, 0.72, sz * 0.075], 0.045, 0.014, [0, 0, 1], { k: 0.004 }); s.ball([0, 0.72, sz * 0.08], 0.022, { k: 0.004 }); s.tube([[0.03, 0.65, sz * 0.066], [-0.02, 0.52, sz * 0.066], [0.02, 0.4, sz * 0.064], [0, 0.3, sz * 0.064]], [0.02, 0.016, 0.014, 0.01], { k: 0.005 }); }
            s.limb([0, 0.74, 0], [0.02, 0.9, 0], 0.07, 0.12, { k: 0.02 });
          });
          s.at({ pos: [0.39, 0.95, 0.12], ry: -18, rz: 30 }, () => {
            s.slab([0.02, 0, 0], [0.38, 0.045, 0.34], 0.008, { k: 0.004 });
            s.slab([0.02, -0.03, 0], [0.32, 0.04, 0.28], 0.008, { k: 0.006 });
            s.slab([-0.17, 0.035, 0], [0.025, 0.05, 0.34], 0.006, { k: 0.004 });
            for (const [yy, dx] of [[0.036, 0], [0.056, -0.012], [0.076, 0.008], [0.096, -0.006]]) s.slab([0.0 + dx, yy, dx * 0.6], [0.31, 0.015, 0.3], 0.005, { k: 0.002, ry: dx * 260 });
          });
        }, 0.024, 0.8);
      }, 0.034));
    },
  },
  {
    id: 'goethe',
    name: 'Goethe-Denkmal',
    place: 'Opernring, Burggarten corner',
    artist: 'Edmund Hellmer',
    year: '1900',
    about: 'Goethe leans back in a monumental armchair, facing Schiller across the Ring. Paid for by the Viennese Goethe Society and unveiled in December 1900.',
    x: -286.3,
    z: 301.1,
    facing: 200,
    photo: 'goethe',
    clear: 7,
    build: (s) => {
      const gr = '#7d766e';
      s.nearTris = 74000;
      s.stack([{ w: 10.5, d: 8.6, h: 0.09, m: '#6e524a' }, { w: 8.2, d: 6.8, h: 0.17, m: gr }, { w: 7.7, d: 6.3, h: 0.16, m: gr }, { w: 7.2, d: 5.8, h: 0.16, m: gr }], 0);
      // block with a bowed front between square corners
      const bow = (w: number, d: number, b: number): P2 => {
        const o: P2 = [[-w, -d], [-w, d]];
        for (let i = 0; i <= 48; i++) { const t = -1 + i / 24; o.push([t * (w - 0.32), d + 0.06 + b * (1 - t * t)]); }
        return [...o, [w, d], [w, -d]];
      };
      const course = (w: number, d: number, y0: number, y1: number, g = 0) => s.frustum(bow(w, d, 0.62), bow(w - g, d - g, 0.62), y0, y1, gr);
      course(2.62, 2.2, 0.58, 0.98);
      course(2.12, 1.78, 0.98, 1.36);
      course(1.98, 1.64, 1.36, 1.42);
      course(2.02, 1.68, 1.42, 1.56);
      course(1.96, 1.62, 1.56, 1.66, 0.1);
      course(1.8, 1.46, 1.66, 2.02, 0.06);
      course(1.74, 1.4, 2.02, 3.1, 0.07);
      s.at({ pos: [0, 2.72, 2.034], rx: -3.7 }, () => letter(s, 'GOETHE', [0, 0, 0], 0.3, 1.62, 'graniteDark', { face: 'antiqua', depth: 0.04, bend: 1.7 }));
      s.block([0, 2.5, -1.39], [2.0, 0.86, 0.06], 'bronzeDark');
      s.at({ pos: [0, 0, -1.42], ry: 180 }, () => inscribe(s, [['ERRICHTET VOM', 0.11, 2.75], ['WIENER GOETHE-VEREIN', 0.14, 2.5, -1.85], ['IM JAHRE MDCCCC', 0.11, 2.26]], 0, 'bronze', { depth: 0.02, fat: 0.014 }));

      s.tone = 'bronzeGreen';
      const dk = 'bronze';
      s.at({ pos: [0, 3.1, 0], scale: 2.2 }, () => {
        // block throne: battered walls, high back running round into the arms, which step down to low front posts
        const wall = (a: P2, b: P2, y0: number, y1: number, m = dk) => s.frustum(a, b, y0, y1, m);
        const box = (x0: number, x1: number, z0: number, z1: number): P2 => [[x0, z0], [x0, z1], [x1, z1], [x1, z0]];
        const pl = (g: number): P2 => {
          const o: P2 = [[-0.68 + g, -0.68 + g], [-0.68 + g, 0.44 - g], [-0.52, 0.44 - g]];
          for (let i = 0; i <= 12; i++) { const t = -1 + i / 6; o.push([t * (0.52 - g), 0.46 - g + 0.24 * (1 - t * t)]); }
          return [...o, [0.52, 0.44 - g], [0.68 - g, 0.44 - g], [0.68 - g, -0.68 + g]];
        };
        s.frustum(pl(0), pl(0.02), 0, 0.05, 'bronzeGreen');
        s.frustum(pl(0.03), pl(0.045), 0.05, 0.08, dk);
        wall(box(-0.63, 0.63, -0.63, -0.42), box(-0.55, 0.55, -0.56, -0.42), 0.08, 0.86);
        s.frustum(box(-0.565, 0.565, -0.575, -0.39), box(-0.555, 0.555, -0.565, -0.4), 0.86, 0.92, 'bronzeGreen');
        wall(box(-0.5, 0.5, -0.45, 0.28), box(-0.5, 0.5, -0.45, 0.26), 0.08, 0.44);
        for (const sx of [-1, 1]) {
          const side = (z0: number, z1: number, y: number) => {
            const g = (y - 0.08) * 0.1;
            const q = (o: number, i: number): P2 => (sx > 0 ? box(i, o, z0, z1) : box(-o, -i, z0, z1));
            wall(q(0.63, 0.42), q(0.63 - g, 0.43), 0.08, y);
          };
          side(-0.44, -0.16, 0.86);
          s.frustum(sx > 0 ? box(0.42, 0.565, -0.44, -0.15) : box(-0.565, -0.42, -0.44, -0.15), sx > 0 ? box(0.425, 0.555, -0.44, -0.155) : box(-0.555, -0.425, -0.44, -0.155), 0.86, 0.92, 'bronzeGreen');
          // hollow sweep from the back down to the post
          side(-0.17, 0.05, 0.58);
          s.at({ rz: -90 }, () => {
            for (let i = 0; i < 7; i++) {
              const p = (k: number): [number, number] => { const a = (k / 7) * Math.PI / 2; return [-(0.88 - Math.sin(a) * 0.3), 0.05 - Math.cos(a) * 0.2]; };
              const [a, b] = [p(i), p(i + 1)];
              const q: P2 = [[-0.5, a[1]], a, b, [-0.5, b[1]]];
              s.frustum(q, q, sx > 0 ? 0.43 : -0.56, sx > 0 ? 0.56 : -0.43, dk);
            }
          });
          side(0.04, 0.42, 0.56);
          s.frustum(sx > 0 ? box(0.41, 0.6, 0.02, 0.435) : box(-0.6, -0.41, 0.02, 0.435), sx > 0 ? box(0.42, 0.59, 0.02, 0.425) : box(-0.59, -0.42, 0.02, 0.425), 0.56, 0.61, 'bronzeGreen');
        }
        // reliefs: on the back two figures holding a wreath over young trees, garlands down the flanks
        s.piece(() => {
          const z = -0.622;
          const at = (x: number, y: number, d = 0): V3 => [x, y, z - d + 0.09 * (y - 0.08)];
          s.ring(at(0.02, 0.66), 0.075, 0.016, [0, 0, 1], { m: dk, k: 0.005 });
          for (const [sx, h] of [[-1, 1], [1, 0.94]]) {
            const x = sx * 0.27;
            s.limb(at(x, 0.16), at(x + sx * 0.02, 0.44), 0.035, 0.05, { m: dk, k: 0.02 });
            s.limb(at(x - sx * 0.06, 0.16), at(x - sx * 0.01, 0.44), 0.03, 0.045, { m: dk, k: 0.02 });
            s.ell(at(x + sx * 0.01, 0.57), [0.065, 0.11, 0.04], { m: dk, k: 0.02 });
            s.ball(at(x, 0.75 * h + 0.02, 0.01), 0.042, { m: dk, k: 0.01 });
            s.tube([at(x - sx * 0.04, 0.63, 0.02), at(x - sx * 0.12, 0.56, 0.02), at(x - sx * 0.18, 0.64, 0.02)], [0.024, 0.022, 0.018], { m: dk, k: 0.01 });
            s.tube([at(x + sx * 0.06, 0.64), at(x + sx * 0.1, 0.52), at(x + sx * 0.04, 0.44, 0.02)], [0.024, 0.022, 0.018], { m: dk, k: 0.01 });
            if (sx < 0) s.sheet([[at(x - 0.07, 0.5, 0.02), at(x + 0.07, 0.5, 0.02)], [at(x - 0.09, 0.13, 0.02), at(x + 0.09, 0.13, 0.02)]], 0.03, { m: dk, k: 0.01 });
          }
          for (const x of [-0.05, 0.07]) { s.limb(at(x, 0.12), at(x, 0.22), 0.016, 0.014, { m: dk, k: 0.004 }); s.limb(at(x, 0.2), at(x, 0.36), 0.045, 0.012, { m: dk, k: 0.005 }); }
          for (const sx of [-1, 1]) {
            const on = (y: number, zz: number): V3 => [sx * (0.632 - (y - 0.08) * 0.1), y, zz];
            s.tube([on(0.14, -0.3), on(0.36, -0.27), on(0.58, -0.32), on(0.8, -0.28)], [0.022, 0.018, 0.015, 0.01], { m: dk, k: 0.006 });
            for (let i = 0; i < 13; i++) for (const q of [-1, 1]) {
              const y = 0.26 + i * 0.042;
              const c = on(y, -0.29 + q * (0.05 + 0.02 * Math.sin(i * 2.4)));
              s.ell(c, [0.018, 0.04, 0.021], { m: dk, k: 0.004, rx: q * (50 + 12 * Math.sin(i * 3)) });
            }
            s.limb(on(0.13, -0.06), on(0.34, -0.08), 0.05, 0.036, { m: dk, k: 0.01, squash: [[1, 0, 0], 0.6] });
            s.ball(on(0.41, -0.07), 0.034, { m: dk, k: 0.008 });
            s.tube([on(0.31, -0.08), on(0.27, -0.15), on(0.33, -0.21)], [0.018, 0.016, 0.013], { m: dk, k: 0.006 });
          }
        }, 0.036);

        s.piece(() => {
          const j = human(s, {
            pelvis: [-0.02, 0.56, -0.13], lean: -15, dress: 'breeches', girth: 1.24, headScale: 1.1, neck: -0.012, hair: 'wavy', age: 0.5,
            traits: { nose: 1.15, hook: 0.5, long: 1, frown: 0.25, smile: -0.4, hollow: -0.2, jaw: 1.08 }, locks: { recede: 0.5, vol: 1.5 },
            head: { yaw: 2, pitch: 13 }, footR: [-0.12, 0.15, 0.34], footL: [0.05, 0.15, 0.53], kneeR: [-0.75, 0.5, 1], kneeL: [0.35, 0.5, 1], toes: 8,
            handR: [-0.55, 0.88, 0.17], elbowR: [-1, -0.2, -0.6], palmR: { palm: [0.1, -1, -0.3], dir: [-0.05, -0.85, 0.45], curl: 0.35, spread: 0.4 },
            handL: [0.42, 0.98, 0.16], elbowL: [1, 0.1, -0.8], palmL: { palm: [0, -0.5, -1], dir: [-0.25, -0.95, 0.25], curl: 0.4, spread: 0.3 },
          });
          const T = torso(j);
          const F = front(s, T);
          // paunch under the waistcoat
          s.ell(T(0, 0.16, 0.055), [0.185, 0.21, 0.145], { k: 0.06 });
          // trousers
          for (const sg of [-1, 1]) {
            const [K, A] = sg > 0 ? [j.kneeL, j.footL] : [j.kneeR, j.footR];
            const P = add(j.pelvis, [sg * 0.11, 0.02, 0.04]);
            around(s, [P, lerp(P, K, 0.55), add(K, [0, 0.005, 0.01]), lerp(K, A, 0.4), lerp(K, A, 0.8), add(A, [0, -0.03, 0.02])], [0.125, 0.112, 0.092, 0.088, 0.082, 0.084], { folds: 6, amp: 0.014, top: 0.5, seed: 4 + sg, drift: 0.8, hem: 0.012 }, [0, 0.5, 1]);
            s.slab(add(A, [sg * 0.01, -0.062, 0.075]), [0.1, 0.02, 0.29], 0.008, { k: 0.004, ry: sg * 8 });
          }
          // coat body open over the waistcoat
          s.detail(() => {
            const ring = (y: number, rx: number, rz: number, a: number, z = 0) => hoop([0, 0, 0], rx, rz, a, 360 - a, 14).map((q) => T(q[0], y, q[2] + z));
            drape(s, [ring(0.545, 0.125, 0.1, 42), ring(0.47, 0.215, 0.135, 52, 0.01), ring(0.3, 0.225, 0.165, 70), ring(0.1, 0.22, 0.17, 78), ring(-0.03, 0.23, 0.18, 78)], { folds: 9, amp: 0.012, thick: 0.034, seed: 3, fall: 0.5 });
          }, 0.042, 0.8);
          // sleeves with cuffs
          for (const sg of [-1, 1]) {
            const [S_, E, A] = sg > 0 ? [j.shoulderL, j.elbowL, j.handL] : [j.shoulderR, j.elbowR, j.handR];
            s.detail(() => {
              around(s, [lerp(S_, E, -0.05), lerp(S_, E, 0.5), E, lerp(E, A, 0.55), lerp(E, A, 0.93)], [0.098, 0.09, 0.083, 0.074, 0.062], { folds: 5, amp: 0.016, seed: 6 + sg, drift: 1.6 }, [0, 1, 0.2]);
              const d = norm(sub(A, E));
              s.limb(lerp(E, A, 0.74), lerp(E, A, 0.98), 0.066, 0.068, { k: 0.006 });
              s.ring(lerp(E, A, 1.0), 0.046, 0.014, d, { k: 0.004 });
            }, 0.036, 0.8);
          }
          s.detail(() => {
            // waistcoat: overlapping front with two rows of buttons, turned lapels, pointed lower edge
            for (const [x0, w] of [[-0.085, 0.175]]) s.sheet([0.42, 0.34, 0.25, 0.15, 0.05, -0.02].map((y, i) => [0, 1, 2, 3].map((k) => F(x0 + 0.02 * (i / 5) + (w * k) / 3, y, 0.004))), 0.014, { k: 0.004 });
            for (const sx of [-1, 1]) for (let i = 0; i < 5; i++) s.ell(F(sx * 0.075 + 0.0, 0.35 - i * 0.078, 0.012), [0.013, 0.013, 0.009], { k: 0.002 });
            for (const [x0, y0, x1, y1] of [[-0.19, 0.26, -0.04, 0.2], [0.02, 0.1, 0.18, 0.17], [-0.19, 0.15, -0.05, 0.11], [0.04, 0.22, 0.18, 0.29], [-0.18, 0.35, -0.09, 0.31]]) s.tube([F(x0, y0, -0.004), F((x0 + x1) / 2, (y0 + y1) / 2 - 0.012, -0.004), F(x1, y1, -0.004)], [0.005, 0.012, 0.005], { k: 0.012 });
            // cravat wound high round the neck
            for (const y of [0.545, 0.58, 0.612]) s.ring(T(0, y, 0.012), 0.066, 0.019, sub(T(0, 1, -0.25), T(0, 0, 0)), { k: 0.008 });
            s.ell(T(0, 0.53, 0.09), [0.042, 0.035, 0.026], { k: 0.008 });
            for (const sx of [-1, 1]) {
              // waistcoat collar, then the broad coat collar standing behind it and falling into lapels
              s.sheet([[T(sx * 0.03, 0.44, 0.15), T(sx * 0.075, 0.5, 0.125), T(sx * 0.095, 0.57, 0.06)], [T(sx * 0.09, 0.42, 0.155), T(sx * 0.13, 0.5, 0.125), T(sx * 0.13, 0.585, 0.07)]], 0.02, { k: 0.004 });
              s.sheet([
                [T(sx * 0.07, 0.6, -0.1), T(sx * 0.1, 0.66, -0.03), T(sx * 0.13, 0.65, 0.055), T(sx * 0.15, 0.58, 0.115), T(sx * 0.15, 0.49, 0.145), F(sx * 0.15, 0.4, 0.012)],
                [T(sx * 0.1, 0.52, -0.13), T(sx * 0.155, 0.57, -0.05), T(sx * 0.2, 0.55, 0.06), T(sx * 0.235, 0.5, 0.115), T(sx * 0.215, 0.44, 0.145), F(sx * 0.17, 0.37, 0.012)],
              ], 0.026, { k: 0.005 });
            }
          }, 0.03, 0.7);
          // coat skirts: over the left thigh and knee, over the right one and down outside it
          const K = j.kneeL;
          const Q = j.kneeR;
          s.detail(() => {
            drape(s, [
              [[0.3, 0.66, -0.12], [0.2, 0.71, -0.02], [0.06, 0.72, 0.02], [0.0, 0.66, 0.03]],
              [[0.33, 0.62, 0.12], [0.22, 0.72, 0.16], [0.07, 0.7, 0.18], [-0.02, 0.6, 0.18]],
              [add(K, [0.17, 0.02, 0.0]), add(K, [0.07, 0.12, 0.04]), add(K, [-0.07, 0.11, 0.05]), add(K, [-0.16, 0.0, 0.03])],
              [add(K, [0.2, -0.14, 0.05]), add(K, [0.09, -0.08, 0.15]), add(K, [-0.07, -0.09, 0.15]), add(K, [-0.18, -0.16, 0.08])],
              [add(K, [0.21, -0.27, 0.08]), add(K, [0.09, -0.25, 0.18]), add(K, [-0.06, -0.27, 0.17]), add(K, [-0.17, -0.33, 0.1])],
            ], { folds: 3, amp: 0.032, seed: 6, thick: 0.036, hem: 0.03, drift: 0.7, top: 0.05 });
            drape(s, [
              [[-0.05, 0.68, 0.0], [-0.17, 0.73, -0.04], [-0.3, 0.68, -0.08]],
              [[-0.12, 0.68, 0.12], [-0.26, 0.7, 0.08], [-0.37, 0.62, 0.02]],
              [add(Q, [0.02, 0.12, 0.0]), add(Q, [-0.1, 0.08, -0.03]), add(Q, [-0.17, -0.04, -0.12])],
              [add(Q, [-0.09, -0.1, 0.09]), add(Q, [-0.16, -0.15, 0.0]), add(Q, [-0.17, -0.18, -0.12])],
              [add(Q, [-0.1, -0.32, 0.06]), add(Q, [-0.15, -0.36, -0.02]), add(Q, [-0.14, -0.38, -0.12])],
            ], { folds: 5, amp: 0.034, seed: 7, thick: 0.034, hem: 0.03 });
            // cloak he sits on: across the seat front behind the legs, a rope of folds at his left ending over the rim of the base
            drape(s, [
              [[-0.36, 0.47, 0.24], [-0.1, 0.45, 0.27], [0.16, 0.45, 0.27], [0.4, 0.48, 0.24]],
              [[-0.38, 0.26, 0.33], [-0.1, 0.25, 0.3], [0.16, 0.25, 0.31], [0.4, 0.26, 0.33]],
              [[-0.36, 0.1, 0.36], [-0.1, 0.1, 0.36], [0.16, 0.1, 0.38], [0.36, 0.1, 0.4]],
            ], { folds: 7, amp: 0.035, seed: 11, top: 0.5, clear: false });
            drape(s, [
              [[0.44, 0.66, 0.16], [0.36, 0.72, 0.2], [0.26, 0.66, 0.24]],
              [[0.43, 0.55, 0.36], [0.35, 0.56, 0.42], [0.24, 0.5, 0.4]],
              [[0.42, 0.3, 0.44], [0.33, 0.3, 0.5], [0.22, 0.28, 0.45]],
              [[0.38, 0.1, 0.48], [0.29, 0.11, 0.56], [0.17, 0.1, 0.52]],
              [[0.26, 0.09, 0.62], [0.2, 0.1, 0.68], [0.1, 0.09, 0.66]],
              [[0.24, -0.06, 0.7], [0.17, -0.09, 0.73], [0.1, -0.05, 0.73]],
            ], { folds: 2, amp: 0.06, seed: 8, top: 0.6, hem: 0.04, thick: 0.045, drift: 0.9, clear: false });
          }, 0.042, 0.8);
        }, 0.036);
      });
    },
  }
);

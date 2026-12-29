import { shapes, type Shapes } from './ride';
import { HUE, JOINT, Solid, type P3 } from './solid';

/** Hired e-scooters, and a helmet; riders are in crew.ts. z runs forward, the origin lies on the road between the wheels. */

const make = (fn: (b: Solid, lod: number) => void): Shapes => shapes((lod) => { const b = new Solid(); fn(b, lod); return b.build(); });
const RUBBER = { color: '#19191b', rough: 0.88 };
const BLACK = { color: '#1c1c1f', rough: 0.55 };

// ---------- e-scooter ----------
/** colour of the stem */
export const scooterShapes = (ridden: boolean) => make((b, lod) => {
  const s = lod ? 5 : 10, r = 0.125, F = 0.52, R = -0.46;
  const turn = { joint: JOINT.FORK, pivot: [0, 0.3, F - 0.05] as P3 };
  b.with({ joint: JOINT.WHEEL, pivot: [0, r, R], ...RUBBER }, () => b.lathe([[0.03, -0.022], [r - 0.02, -0.026], [r, -0.014], [r, 0.014], [r - 0.02, 0.026], [0.03, 0.022]], [18, 9, 6][lod], [0, r, R]));
  b.with({ joint: JOINT.STEERED, pivot: [0, r, F], ...RUBBER }, () => b.lathe([[0.03, -0.022], [r - 0.02, -0.026], [r, -0.014], [r, 0.014], [r - 0.02, 0.026], [0.03, 0.022]], [18, 9, 6][lod], [0, r, F]));
  b.with({ hue: HUE.A, rough: 0.35 }, () => {
    b.block(0.17, 0.055, 0.6, 0, 0.15, -0.07, lod ? 0 : 0.02).bar([[0, 0.15, 0.2], [0, 0.22, 0.33], [0, 0.34, F - 0.07]], 0.035, s);
    b.with(turn, () => b.bar([[0, 0.3, F - 0.055], [0, 1.1, F - 0.2]], 0.026, s));
  });
  b.with(BLACK, () => {
    b.block(0.14, 0.01, 0.5, 0, 0.181, -0.08).bar([[0, 0.15, -0.36], [0, 0.27, -0.44], [0, 0.26, -0.56], [0, 0.2, -0.61]], 0.02, s);
    b.with(turn, () => { b.bar([[0, 0.3, F - 0.055], [0.045, 0.24, F - 0.01], [0.045, r, F]], 0.013, 5).bar([[0, 0.3, F - 0.055], [-0.045, 0.24, F - 0.01], [-0.045, r, F]], 0.013, 5); b.bar([[-0.25, 1.12, F - 0.25], [-0.08, 1.13, F - 0.2], [0.08, 1.13, F - 0.2], [0.25, 1.12, F - 0.25]], 0.016, s).block(0.07, 0.03, 0.07, 0, 1.14, F - 0.19); });
    if (!ridden) b.bar([[0.03, 0.14, -0.05], [0.16, 0.01, -0.12]], 0.008, 4);
  });
  if (lod < 2) b.with({ color: '#f1efe6', hue: HUE.HEAD, rough: 0.2, ...turn }, () => b.ball([0.022, 0.022, 0.015], 0, 1.05, F - 0.165, 6));
});

// ---------- helmet ----------
/** open in front, about the middle of the head; colour of the shell */
export const helmetShapes = () => make((b, lod) => {
  const nu = [40, 20, 10][lod], nv = [14, 8, 4][lod], size: P3 = [0.117, 0.138, 0.141];
  // how far down it reaches, from the crown: over the brow in front, to the neck behind
  const edge = (a: number) => { const t = Math.min(1, Math.max(0, (Math.abs(a) - 0.75) / 0.6)); return 1.33 + 0.95 * t * t * (3 - 2 * t); };
  const at = (a: number, w: number, k: number): P3 => { const r = Math.sin(w) ** 0.92; return [Math.sin(a) * r * size[0] * k, Math.cos(w) * size[1] * k, Math.cos(a) * r * size[2] * k - 0.012]; };
  const shell = (k: number, inside: boolean) => b.grid(nu, nv, (i, j) => { const a = ((inside ? 0.5 - i / nu : i / nu - 0.5)) * Math.PI * 2; return at(a, edge(a) * (1 - j / nv), k); });
  b.with({ hue: HUE.A, rough: 0.12 }, () => shell(1, false));
  b.with(BLACK, () => {
    shell(0.9, true);
    b.bar(Array.from({ length: nu + 1 }, (_, i) => { const a = (i / nu - 0.5) * Math.PI * 2; return at(a, edge(a), 0.955); }), 0.0085, lod ? 4 : 6, false);
    // peak
    if (lod < 2) b.grid(10, 2, (i, j) => { const a = (i / 10 - 0.5) * 1.5, p = at(a, 1.24, 1.01), out = ((2 - j) / 2) * 0.055 * Math.cos(a * 1.8); return [p[0], p[1] - out * 0.25, p[2] + out]; }).grid(10, 2, (i, j) => { const a = (0.5 - i / 10) * 1.5, p = at(a, 1.24, 1.01), out = ((2 - j) / 2) * 0.055 * Math.cos(a * 1.8); return [p[0], p[1] - out * 0.25 - 0.002, p[2] + out]; });
  });
});

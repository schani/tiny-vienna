import { RIDER, shapes, type Shapes } from './ride';
import { HUE, JOINT, Solid, type P3 } from './solid';

/** Bicycles, hired e-scooters and motor scooters; riders are in crew.ts. z runs forward, the origin lies on the road between the wheels. */

const make = (fn: (b: Solid, lod: number) => void): Shapes => shapes((lod) => { const b = new Solid(); fn(b, lod); return b.build(); });
const RUBBER = { color: '#19191b', rough: 0.88 };
const STEEL = { color: '#b7bbbf', rough: 0.3 };
const BLACK = { color: '#1c1c1f', rough: 0.55 };

function hoop(b: Solid, r: number, y: number, z: number, thick: number, seg: number, tube: number, joint: number, spokes: number): void {
  b.with({ joint, pivot: [0, y, z] }, () => {
    b.with(RUBBER, () => b.lathe(Array.from({ length: tube + 1 }, (_, i): [number, number] => { const a = (i / tube) * Math.PI * 2; return [r - thick - Math.cos(a) * thick, -Math.sin(a) * thick]; }), seg, [0, y, z]));
    if (!spokes) return;
    b.with(STEEL, () => {
      for (let k = 0; k < spokes; k++) {
        const a = (k / spokes) * Math.PI * 2, [s, c] = [Math.sin(a), Math.cos(a)], w = 0.004, q = r - thick * 1.8;
        const flat = (e: number): P3[] => [[e * 0.025, y - s * w, z + c * w], [e * 0.025, y + s * w, z - c * w], [0, y + c * q + s * w, z + s * q - c * w], [0, y + c * q - s * w, z + s * q + c * w]];
        b.face(flat(1)).face(flat(1).reverse());
      }
      b.lathe([[0.012, -0.05], [0.02, -0.03], [0.02, 0.03], [0.012, 0.05]], 6, [0, y, z]);
    });
  });
}

// ---------- bicycle ----------
const WHEEL_R = 0.34, BACK = -0.5, FRONT = 0.57;
function bicycle(b: Solid, lod: number): void {
  const s = lod ? 4 : 6, seg = [22, 18, 8][lod], tube = lod ? 3 : 5, n = [16, 6, 0][lod];
  hoop(b, WHEEL_R, WHEEL_R, BACK, 0.018, seg, tube, JOINT.WHEEL, n);
  hoop(b, WHEEL_R, WHEEL_R, FRONT, 0.018, seg, tube, JOINT.STEERED, n);
  const [cz, cy] = RIDER.crank;
  const crank: P3 = [0, cy, cz], seat: P3 = [0, 0.76, -0.14], headTop: P3 = [0, 0.86, 0.39], headLow: P3 = [0, 0.72, 0.43];
  b.with({ hue: HUE.A, rough: 0.35 }, () => {
    b.bar([seat, headTop], 0.016, s).bar([crank, headLow], 0.019, s);
    b.bar([crank, seat], 0.017, s).bar([headLow, headTop], 0.02, s);
    for (const x of [0.05, -0.05]) {
      b.bar([[x * 0.4, cy, cz - 0.02], [x, WHEEL_R, BACK]], 0.01, 4).bar([[x * 0.4, 0.74, -0.15], [x, WHEEL_R, BACK]], 0.009, 4);
      b.with({ joint: JOINT.FORK, pivot: [0, 0.3, 0.5] }, () => b.bar([[x * 0.8, 0.71, 0.435], [x, 0.5, 0.5], [x, WHEEL_R, FRONT]], 0.012, 4));
    }
  });
  const mud = (z: number, a0: number, a1: number, joint: object) => b.with({ ...BLACK, ...joint }, () => {
    const k = lod ? 4 : 9;
    b.grid(1, k, (i, j) => { const a = a0 + ((a1 - a0) * j) / k; return [(i - 0.5) * 0.055, WHEEL_R + Math.sin(a) * (WHEEL_R + 0.02), z + Math.cos(a) * (WHEEL_R + 0.02)]; });
  });
  if (lod < 2) {
    mud(BACK, 0.5, 2.9, {});
    mud(FRONT, 1.0, 2.4, { joint: JOINT.FORK, pivot: [0, 0.3, 0.5] });
  }
  b.with(STEEL, () => {
    b.bar([seat, [0, 0.9, -0.19]], 0.013, s);
    b.with({ joint: JOINT.FORK, pivot: [0, 0.3, 0.5] }, () => b.bar([headTop, [0, 1.02, 0.36]], 0.014, s).bar([[-0.28, 1.05, 0.24], [-0.24, 1.06, 0.34], [-0.1, 1.03, 0.38], [0.1, 1.03, 0.38], [0.24, 1.06, 0.34], [0.28, 1.05, 0.24]], 0.012, s));
    b.with({ joint: JOINT.CRANK }, () => {
      b.lathe([[0.03, 0.045], [0.09, 0.045], [0.09, 0.05], [0.03, 0.052]], lod ? 6 : 14, [-0.1, cy, cz]);
      for (const d of [1, -1]) b.bar([[d * 0.055, cy, cz], [d * 0.065, cy - d * RIDER.arm, cz]], 0.01, 4);
    });
  });
  b.with(BLACK, () => {
    b.loft([{ at: [0, 0.925, -0.02], rx: 0.018, ry: 0.014 }, { at: [0, 0.928, -0.12], rx: 0.03, ry: 0.02 }, { at: [0, 0.932, -0.22], rx: 0.075, ry: 0.026 }, { at: [0, 0.934, -0.3], rx: 0.07, ry: 0.02 }], lod ? 5 : 8);
    b.bar([[-0.052, cy + 0.085, cz], [-0.052, WHEEL_R + 0.03, BACK]], 0.006, 3).bar([[-0.052, cy - 0.085, cz], [-0.052, WHEEL_R - 0.03, BACK]], 0.006, 3);
    b.with({ joint: JOINT.FORK, pivot: [0, 0.3, 0.5] }, () => { for (const d of [1, -1]) b.bar([[d * 0.28, 1.05, 0.25], [d * 0.29, 1.045, 0.14]], 0.017, s); });
    if (lod < 2) b.with(STEEL, () => { for (const d of [0.06, -0.06, 0]) b.bar([[d, 0.76, -0.18], [d, 0.74, -0.66]], 0.006, 3); b.bar([[0.06, 0.74, -0.6], [0.055, WHEEL_R, BACK]], 0.005, 3).bar([[-0.06, 0.74, -0.6], [-0.055, WHEEL_R, BACK]], 0.005, 3); });
  });
  if (lod < 2) {
    b.with({ color: '#f1efe6', hue: HUE.HEAD, rough: 0.2, joint: JOINT.FORK, pivot: [0, 0.3, 0.5] }, () => b.ball([0.03, 0.03, 0.025], 0, 0.86, 0.45, 6));
    b.with({ color: '#c0140f', hue: HUE.TAIL, rough: 0.2 }, () => b.ball([0.03, 0.022, 0.012], 0, 0.7, -0.68, 6));
  }
}
export const bicycleShapes = () => make((b, lod) => bicycle(b, lod));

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

// ---------- motor scooter ----------
/** colour of the body and the helmet */
export const motoShapes = (ridden: boolean) => make((b, lod) => {
  const s = lod ? 6 : 14, r = 0.23, F = 0.68, R = -0.6;
  const turn = { joint: JOINT.FORK, pivot: [0, 0.4, F - 0.1] as P3 };
  const tyre: Array<[number, number]> = [[0.05, -0.03], [0.13, -0.04], [0.14, -0.055], [r - 0.02, -0.055], [r, -0.03], [r, 0.03], [r - 0.02, 0.055], [0.14, 0.055], [0.13, 0.04], [0.05, 0.03]];
  for (const [z, joint] of [[R, JOINT.WHEEL], [F, JOINT.STEERED]] as const) b.with({ joint, pivot: [0, r, z], ...RUBBER }, () => {
    b.lathe(tyre, [22, 10, 7][lod], [0, r, z]);
    if (lod < 2) b.with(STEEL, () => { for (const d of [1, -1]) b.lathe(d > 0 ? [[0.13, 0.042], [0.05, 0.05], [0.001, 0.052]] : [[0.001, -0.052], [0.05, -0.05], [0.13, -0.042]], lod ? 8 : 14, [0, r, z]); });
  });
  b.with({ hue: HUE.A, rough: 0.2 }, () => {
    // rear cowl, floor, leg shield, front mudguard
    b.loft([{ at: [0, 0.5, -0.05], rx: 0.13, ry: 0.13, n: 3 }, { at: [0, 0.53, -0.25], rx: 0.2, ry: 0.19 }, { at: [0, 0.54, -0.5], rx: 0.21, ry: 0.19 }, { at: [0, 0.56, -0.75], rx: 0.15, ry: 0.14 }, { at: [0, 0.57, -0.88], rx: 0.05, ry: 0.05 }], s);
    b.block(0.32, 0.07, 0.42, 0, 0.3, 0.12, lod ? 0 : 0.03);
    b.grid(lod ? 4 : 10, lod ? 3 : 8, (i, j) => { const u = i / (lod ? 4 : 10) - 0.5, v = j / (lod ? 3 : 8); return [u * 2 * (0.17 + 0.06 * Math.sin(v * 2.6)), 0.3 + v * 0.62, 0.38 + 0.1 * Math.sin(v * 1.9) - v * 0.06 - u * u * 0.3]; });
    b.grid(lod ? 4 : 10, lod ? 3 : 8, (i, j) => { const u = 0.5 - i / (lod ? 4 : 10), v = j / (lod ? 3 : 8); return [u * 2 * (0.17 + 0.06 * Math.sin(v * 2.6)), 0.3 + v * 0.62, 0.372 + 0.1 * Math.sin(v * 1.9) - v * 0.06 - u * u * 0.3]; });
    b.with(turn, () => {
      b.grid(lod ? 4 : 8, lod ? 4 : 10, (i, j) => { const a = 0.35 + (j / (lod ? 4 : 10)) * 2.3, u = i / (lod ? 4 : 8) - 0.5; return [u * 0.18, r + Math.sin(a) * (r + 0.05 - u * u * 0.18), F + Math.cos(a) * (r + 0.05 - u * u * 0.18)]; });
      b.bar([[0, 0.45, F - 0.09], [0, 0.95, F - 0.24]], 0.035, s);
      b.loft([{ at: [0, 1.0, F - 0.12], rx: 0.07, ry: 0.07 }, { at: [0, 1.0, F - 0.2], rx: 0.11, ry: 0.085 }, { at: [0, 1.0, F - 0.32], rx: 0.09, ry: 0.05 }], s);
    });
  });
  b.with(BLACK, () => {
    b.with(turn, () => { b.bar([[-0.33, 1.02, F - 0.34], [-0.1, 1.0, F - 0.25], [0.1, 1.0, F - 0.25], [0.33, 1.02, F - 0.34]], 0.017, s); if (lod < 2) for (const d of [1, -1]) b.bar([[d * 0.2, 1.02, F - 0.27], [d * 0.27, 1.2, F - 0.25]], 0.007, 4).ball([0.055, 0.045, 0.015], d * 0.28, 1.22, F - 0.25, lod ? 5 : 8); });
    b.loft([{ at: [0, 0.72, 0.0], rx: 0.09, ry: 0.04, n: 3 }, { at: [0, 0.76, -0.2], rx: 0.14, ry: 0.055, n: 3 }, { at: [0, 0.78, -0.55], rx: 0.15, ry: 0.055, n: 3 }, { at: [0, 0.77, -0.82], rx: 0.1, ry: 0.03, n: 3 }], s);
    if (lod < 2) b.bar([[-0.12, 0.26, -0.3], [-0.16, 0.25, -0.85]], 0.045, s);
  });
  b.with({ color: '#f1efe6', hue: HUE.HEAD, rough: 0.15, ...turn }, () => b.ball([0.055, 0.055, 0.02], 0, 1.0, F - 0.115, s));
  b.with({ color: '#c0140f', hue: HUE.TAIL, rough: 0.2 }, () => b.ball([0.055, 0.035, 0.02], 0, 0.6, -0.86, s));
  // helmet, open in front
  if (ridden) b.with({ hue: HUE.A, rough: 0.3 }, () => b.ball([0.108, 0.115, 0.125], 0, 1.71, -0.225, lod ? 7 : 16));
});

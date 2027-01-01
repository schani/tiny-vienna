import * as THREE from 'three';
import { BONE, TINT, WOOL_HAT, WOOL_SCARF } from './bodyMesh';
import { HATS, TILT } from './citizens';
import type { Loft, Part, Ring } from './loft';

/** Hat and scarf of the real people. Heights count from where the neck begins; bodyMesh.ts puts them there. */
export function wool(l: Loft, kind: keyof typeof HATS, hip: number): void {
  const [y, z, w, d, tall] = HATS[kind], c = Math.cos(TILT), s = Math.sin(TILT);
  // ribs: every other corner stands out
  const ribs = 26, knit = (deep: number) => (a: number): [number, number] => { const v = Math.cos(a * ribs); return [deep * v, 0.9 + 0.1 * v]; };
  const hat: Part = {
    bone: BONE.HEAD, chain: [hip, 0, 0, 0], wear: WOOL_HAT, tint: TINT.ACCENT, n: ribs * 2,
    turn: new THREE.Matrix4().set(1, 0, 0, 0, 0, c, s, y, 0, -s, c, z, 0, 0, 0, 1),
  };
  /** at a share of its height, so far outside of the hair */
  const at = (h: number, out: number, o: Partial<Ring> = {}): Ring => {
    const t = Math.max(0, h - 0.25) / 0.75, r = Math.sqrt(Math.max(0, 1 - t * t));
    return { y: h * tall + (h > 0.9 ? out : 0), w: w * r + out, f: d * r + out, u: 1, form: knit(0.0011 * r), ...o };
  };
  // turned up at the rim
  l.tube({ ...hat, open: true }, [
    at(0.02, -0.024, { shade: 0.4 }), at(-0.055, -0.014, { shade: 0.55 }), at(-0.075, 0.003, { shade: 0.85 }), at(-0.04, 0.007, { lod: 0 }), at(0.12, 0.0085, { lod: 1 }), at(0.27, 0.008), at(0.3, 0.009, { lod: 0, shade: 0.7 }), at(0.29, 0.005, { lod: 0, shade: 0.55 }),
    at(0.42, 0.0065, { lod: 1 }), at(0.6, 0.007), at(0.76, 0.0075, { lod: 0 }), at(0.88, 0.008, { lod: 1 }), at(0.96, 0.008, { lod: 0 }), at(1, 0.004, { shade: 0.85 }),
  ]);
  if (kind !== 'man') {
    // a bobble of loose ends
    const r = kind === 'child' ? 0.026 : 0.031, tuft = (a: number): [number, number] => { const v = Math.sin(a * 5) * 0.5 + Math.sin(a * 9 + 1) * 0.5; return [v * 0.0035, 0.85 + 0.15 * v]; };
    l.tube({ ...hat, n: 18 }, [-1, -0.8, -0.4, 0, 0.4, 0.8, 1].map((k, i): Ring => ({ y: tall + 0.004 + r * (1 + k), w: Math.max(0.004, r * Math.sqrt(1 - k * k)), f: Math.max(0.004, r * Math.sqrt(1 - k * k)), u: 1, form: (a) => tuft(a + i * 1.3), lod: i % 2 ? 0 : 2 })));
  }

  const k = kind === 'man' ? 1 : kind === 'woman' ? 0.92 : 0.66;
  const part: Part = { bone: BONE.TORSO, chain: [hip, 0, 0, 0], wear: WOOL_SCARF, tint: TINT.COAT, n: 30 };
  /** wound round and pulled tight: folds run askew */
  const fold = (c0: number) => (a: number): [number, number] => { const v = Math.sin(a * 2 + c0) * 0.55 + Math.sin(a * 5 - c0 * 1.7) * 0.45; return [v * 0.006 * k, 0.88 + 0.12 * v]; };
  const loop = (tip: number, low: number, wide: number, turn: number): void => {
    const t = new THREE.Matrix4().makeRotationZ(turn).multiply(new THREE.Matrix4().makeRotationX(tip));
    const ring = (h: number, r: number, i: number, o: Partial<Ring> = {}): Ring => ({ y: (low + h) * k, w: (wide + r) * k, f: (wide + r + 0.004) * k, b: (wide + r - 0.012) * k, z: 0.012 * k, u: 1, form: fold(i * 0.9 + turn * 20), ...o });
    l.tube({ ...part, open: true, turn: t }, [ring(-0.028, -0.03, 0, { shade: 0.5 }), ring(-0.03, -0.006, 1, { shade: 0.8 }), ring(-0.018, 0.008, 2, { lod: 0 }), ring(-0.004, 0.008, 3, { shade: 0.93 }), ring(0.01, 0.011, 4, { lod: 0 }), ring(0.024, 0.003, 5), ring(0.031, -0.012, 6, { lod: 0, shade: 0.85 }), ring(0.026, -0.032, 7, { shade: 0.5 })]);
  };
  loop(0.2, -0.022, 0.124, 0.07);
  loop(0.12, 0.02, 0.104, -0.06);
  // one end hangs down in front, a shorter one beside it
  const end = (x: number, long: number): void => {
    const n = 9, pts = Array.from({ length: n + 3 }, (_, i): [number, number, number] => { const t = i / (n + 2); return [x * k * (1 + 0.25 * t), (-0.01 - long * t) * k, (0.128 + 0.01 * t) * k]; });
    l.strap({ ...part, chain: [hip, 1, 0, 0] }, pts, 0.078 * k, 0.016, 1);
  };
  end(0.035, 0.36);
  if (l.lod === 0) end(-0.022, 0.25);
}

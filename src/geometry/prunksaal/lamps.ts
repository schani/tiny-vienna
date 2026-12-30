import type { V3 } from '../heroes/churchKit';
import type { HallKit } from './kit';
import { GALLERY, onOval } from './plan';

/** The black spotlights clamped to the rails of the galleries, as many photographs show them: most look up across the hall into the vaults, some down to the floor. */
function flood(k: HallKit, at: V3, to: V3, power: number, cone: number) {
  const d: V3 = [to[0] - at[0], to[1] - at[1], to[2] - at[2]], l = Math.hypot(...d), u: V3 = [d[0] / l, d[1] / l, d[2] / l], on = (s: number): V3 => [at[0] + u[0] * s, at[1] + u[1] * s, at[2] + u[2] * s], t = 'iron:#1b1a19' as const;
  k.own(() => k.one('spotlight', () => {
    k.limb(t, [at[0], at[1] - 0.2, at[2]], [at[0], at[1] - 0.02, at[2]], 0.014, 0.014, 8);
    k.limb(t, on(-0.11), on(0.09), 0.062, 0.07, 18);
    k.limb(t, on(0.088), on(0.12), 0.078, 0.082, 18);
    k.limb('lamp:#ffe0b4', on(0.119), on(0.122), 0.062, 0.062, 18);
  }));
  k.light(on(0.15), [1, 0.88, 0.71], power, to, cone);
}

const RAIL = GALLERY.floor + 1.16;
export function floods(k: HallKit) {
  for (const e of [-1, 1]) for (const s of [-1, 1]) {
    for (const [x, tx] of [[14.6, 14.2], [25.4, 25.9], [34.4, 33.6]]) flood(k, [e * x, RAIL, s * 4.44], [e * tx, 17.6, -s * 2.6], 95, 0.5);
    for (const [x, tz] of [[16.4, 0.6], [31.4, 1.2]]) flood(k, [e * x, RAIL, s * 4.44], [e * (x - 1), 0, s * tz], 42, 0.62);
    // in the oval from both ends of its galleries to the far side of the dome, to the books and to the floor
    const p = (deg: number, k_ = 0.83): [number, number] => { const [x, z] = onOval(deg, k_); return [x * e, z * s]; };
    const [a, b] = p(40), [c, d] = p(66);
    flood(k, [a, RAIL, b], [-a * 0.75, 20.5, -b * 0.7], 120, 0.45);
    flood(k, [c, RAIL, d], [-c * 1.1, 19.5, -d * 0.2], 120, 0.45);
    flood(k, [a * 0.985, RAIL, b * 1.02], [e * 0.6, 0, s * 1.6], 60, 0.66);
  }
}

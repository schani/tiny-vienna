import { Part, type Mat } from './heroes/iconicKit';
import type { ThroughWay } from './throughWays';

// Deutschordenshaus, Singerstraße to the two courts. The white transverse
// arches and limestone jambs are visible in Deutschordenshaus Wien 2012
// Durchgang 1 and 3. The outer carriage doorway has panelled oak leaves
// and suspended lanterns (Deutschordenshaus 4, Stephansplatz survey).
export function orderWalk(p: Part, way: ThroughWay, length: number, spring: number, rise: number) {
  const outer = way.finish === 'singer';
  const r = way.width / 2;
  const plaster = '#dfdacd', iron = 'metal#393633', stone = 'slab#b8aa94';
  const radius = (r * r + rise * rise) / (2 * rise);
  const start = Math.acos(r / radius);
  const crown = spring + rise;
  const rib = (z: number, depth: number, jamb: Mat) => {
    p.arc(plaster, 0, crown - radius, radius - 0.105, radius + 0.014, z - depth, z + depth, start, Math.PI - start, 28, true);
    for (const s of [-1, 1]) {
      const x = s * (r - 0.059);
      p.box(jamb, x - 0.06, x + 0.06, 0.23, spring, z - depth, z + depth, true);
      p.box(stone, x - 0.097, x + 0.097, 0.23, 0.55, z - depth - 0.026, z + depth + 0.026, true);
      for (const [y, w] of [[spring - 0.12, 0.09], [spring - 0.06, 0.10]]) {
        p.box(jamb, x - w, x + w, y, y + 0.06, z - depth - w + 0.07, z + depth + w - 0.07, true);
      }
    }
  };
  const bays = outer ? 4 : 2;
  for (let k = 0; k <= bays; k++) {
    const z = -0.44 - (length - 0.88) * k / bays;
    rib(z, k === 0 || k === bays ? 0.2 : 0.135, k === 0 || k === bays ? stone : plaster);
  }
  if (outer) {
    for (const side of [-1, 1]) {
      const x = (r - 0.083) * side;
      const oak = 'sash#603f2c';
      p.box(oak, x - 0.038, x + 0.038, 0.25, 2.47, -2.02, -0.69, true);
      for (const [lo, hi] of [[0.35, 0.85], [0.99, 2.33]]) {
        const a = x - 0.055 * side;
        for (const z of [-1.91, -0.8]) p.box(oak, a - 0.02, a + 0.02, lo, hi, z - 0.04, z + 0.04, true);
        for (const y of [lo, hi]) p.box(oak, a - 0.02, a + 0.02, y - 0.04, y + 0.04, -1.95, -0.76, true);
      }
      p.ball('metal#977343', [x - side * 0.086, 1.23, -1.83], 0.044);
    }
  }
  for (let j = 0; j < (outer ? 3 : 1); j++) {
    const z = -length * (outer ? (0.15 + j * 0.35) : 0.37);
    const y = crown - (outer ? 0.49 : 0.24);
    p.lathe(iron, [[0.018, y + 0.12], [0.018, crown]], 0, z, 8);
    p.lathe(iron, [[0.16, y + 0.086], [0.16, y + 0.12], [0.044, y + 0.19]], 0, z, 6);
    p.lathe('lamp#ffdfa2', [[0.079, y - 0.12], [0.135, y + 0.086]], 0, z, 6);
    p.ball(iron, [0, y - 0.132, z], [0.088, 0.034, 0.088], 6);
  }
}

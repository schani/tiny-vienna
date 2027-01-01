import { Part, type Mat } from './heroes/iconicKit';
import { orderPortal } from './orderPortal';
import { orderReveal, orderSetts, orderVault } from './orderVault';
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
  orderVault(p, r, spring, rise, length, bays);
  orderSetts(p, r, length);
  if (outer) orderPortal(p, r, spring, rise);
  else orderReveal(p, r, spring, rise, 0.135);
  const exit = new Part();
  orderReveal(exit, r, spring, rise, 0.13);
  p.add(exit, 0, 0, -length, Math.PI);
  for (let j = 0; j < (outer ? 3 : 1); j++) {
    const z = -length * (outer ? (0.15 + j * 0.35) : 0.37);
    const y = crown - (outer ? 0.49 : 0.24);
    p.lathe(iron, [[0.018, y + 0.12], [0.018, crown]], 0, z, 8);
    p.lathe(iron, [[0.16, y + 0.086], [0.16, y + 0.12], [0.044, y + 0.19]], 0, z, 6);
    p.lathe('lamp#ffdfa2', [[0.079, y - 0.12], [0.135, y + 0.086]], 0, z, 6);
    p.ball(iron, [0, y - 0.132, z], [0.088, 0.034, 0.088], 6);
  }
}

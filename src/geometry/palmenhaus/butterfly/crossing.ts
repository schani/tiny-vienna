import { back, bridge, deck, landings, rise, run, steps } from './paths';
import type { Shapes, V } from './shapes';

/** Tour scenes 2 and 6. A flight against the rear wall at either end,
 * the walk across the water inside two broken, hollow tree trunks. */
export function crossing(s: Shapes) {
  const r = s.random,
    bark = 0x674532,
    wood = 0x896349;
  for (const [x, sign] of landings) {
    for (let j = 0; j < steps; j++) {
      const y = deck - ((j + 1) * rise) / steps,
        u = x + sign * (0.76 + ((j + 0.5) * run) / steps);
      s.box([u, (y + 0.76) / 2, back], [run / steps + 0.003, y - 0.76, 1.5], 0x876c57, 0, 0.77 + r() * 0.2);
      s.box([u, y - 0.025, back], [run / steps + 0.026, 0.05, 1.53], wood, 0, 0.93 + r() * 0.19);
      if (j % 3 === 0) s.log([u, y - 0.1, back + 0.72], [u, y + 0.95, back + 0.72], 0.054, bark);
    }
    s.log([x + sign * 0.76, deck + 0.94, back + 0.72], [x + sign * (run + 0.76), 1.84, back + 0.72], 0.065, wood);
  }
  for (let i = 1; i < bridge.length; i++) {
    const [x, z] = bridge[i - 1],
      [a, b] = bridge[i],
      len = Math.hypot(a - x, b - z),
      dx = (a - x) / len,
      dz = (b - z) / len;
    const start = i === 2 ? 0.76 : -0.76,
      end = i === 2 ? len - 0.76 : len + 0.76;
    const point = (t: number, side: number, h: number): V => [x + dx * t + dz * side, deck + h, z + dz * t - dx * side];
    const n = Math.ceil((end - start) / 0.19);
    for (let j = 0; j < n; j++)
      s.box(
        point(start + ((end - start) * (j + 0.5)) / n, 0, -0.062),
        [1.52, 0.124, (end - start) / n - 0.004],
        wood,
        Math.atan2(dx, dz),
        0.75 + r() * 0.36,
      );
    // Both the hollow-log balustrade and the two stone parapets
    // belong to the continuous grotto surface.
  }
}

import { add, cross, mul, norm, type V3 } from './lib/math.ts';
import type { Sculpt } from './lib/sculpt.ts';
import { boss, cable, net, strew } from './ornament.ts';

const front: V3 = [0, 0, 1];
const bay = [[0, 0], [0.2, 0.66], [0.45, 1], [0.7, 0.8], [0.88, 0.38], [1, 0]];
const oak = [[0, 0], [0.16, 0.32], [0.24, 0.72], [0.34, 0.49], [0.45, 0.96], [0.54, 0.65],
  [0.65, 1], [0.74, 0.64], [0.84, 0.78], [0.93, 0.45], [1, 0]];

/** Paired sprays cast on the face of a monument. The older leaves
 * spread sideways, the terminal pair close up around the growing tip. */
export function bronzeBranch(s: Sculpt, stem: V3[], species: 'laurel' | 'oak', variant: number, size = 0.14, bend = (p: V3) => p) {
  const lobed = species === 'oak', m = 'bronze';
  cable(s, stem.map(bend), t => size * (0.087 - t * 0.055), { up: front, n: 7, m, far: true });
  const nodes = strew(stem, size * (lobed ? 0.78 : 0.62));
  nodes.forEach(({ p, t, n, at }, i) => {
    const phase = variant * 2.1 + i * 2.4;
    for (const side of [-1, 1]) {
      const spread = (0.63 - 0.32 * at + 0.095 * Math.sin(phase + side)) * side;
      const axis = norm(add(t, mul(n, spread))), across = norm(cross(axis, front));
      const length = size * (1.08 - 0.22 * at + 0.08 * Math.cos(phase - side));
      const width = length * (lobed ? 0.236 : 0.18);
      // Lift from the twig, then turn over the younger pair. A narrow
      // raised rib shares its edges with the two cupped halves.
      const rows = (lobed ? oak : bay).map(([u, w]) => {
        const lift = u * (0.235 + 0.055 * side * Math.cos(phase)) + 0.058 * Math.sin(Math.PI * u);
        const center = add(p, mul(add(mul(axis, u), add(mul(front, lift), mul(across, 0.057 * side * u * u))), length));
        return [-1, -0.12, 0, 0.12, 1].map(k => {
          const curl = (k === 0 ? 0.14 : -0.22 * Math.abs(k)) + k * 0.33 * Math.sin(phase + 2.3 * u);
          return bend(add(center, mul(add(mul(across, k), mul(front, curl)), width * w)));
        });
      });
      net(s, rows, { m, crease: 58, front: null });
    }
    if ((i + variant) % 3 === 1) {
      const r = size * 0.082;
      boss(s, bend(add(p, mul(front, r * 0.68))), n, t, front, [r, r * (lobed ? 1.5 : 1), r * 1.35], { n: 7, m });
    }
  });
}

import { PAVING } from '../../terrace';

// Shared by the fixed terrace, its close-up settings and the walker map.
// Coordinates use the local axes of terrace.ts.
export const hallAxis = -16.95;
export const steps = Array.from({ length: 5 }, (_, i) => ({
  half: 2.1 + i * 0.12, y: 0.95 - i * (0.95 - PAVING) / 5, front: 7.05 + i * 0.36,
}));
export const lamps = [-50.8, -35, 0.7, 16.9, 32.7].map((x) => ({ x, z: 16.85 }));
export const tubs = [-37.5, -31, -20.35, -13.55, -3.4, 2.4].map((x, i) => ({ x, z: i === 2 || i === 3 ? 7.6 : 6.6 }));
// The five spans in the overhead Brasserie photograph cover two Ionic
// bays each. The uprights align with the piers on either side of the hall.
export const masts = Array.from({ length: 6 }, (_, i) => ({ x: hallAxis + (i - 2.5) * 7.46, z: 6.9 }));
export const umbrellas = [-44.225, -39.125, 4.225, 9.325, 14.425].map((x) => ({ x, z: 9.2 }));

function setting(x: number, z: number, k: number) {
  const chairs = Array.from({ length: k % 3 ? 4 : 3 }, (_, i) => {
    const a = i * 2 * Math.PI / (k % 3 ? 4 : 3) + k * 0.38;
    return { x: x + Math.sin(a) * 0.73, z: z + Math.cos(a) * 0.73, a };
  });
  return { x, z, k, chairs };
}

export const tables: ReturnType<typeof setting>[] = [];
for (let x = -45.5; x < 17; x += 2.55) {
  for (const z of [8, 10.4]) {
    if (Math.abs(x - hallAxis) < 3 || tubs.some((p) => Math.hypot(p.x - x, p.z - z) < 1.5)) continue;
    if (masts.some((p) => Math.hypot(p.x - x, p.z - z) < 1.15)) continue;
    tables.push(setting(x, z, tables.length));
  }
}

// Front of a low wing, from the sill to the ridge walkway, as [z,y].
export const wingSection: [number, number][] = [[2.6, 0.95], [2.6, 2.3], [2.6, 3.2]];
for (let i = 1; i <= 18; i++) {
  const a = 0.18 + i / 18 * 1.17;
  wingSection.push([-6.55 + 9.15 * Math.cos(a), 2 + 9.15 * Math.sin(a)]);
}

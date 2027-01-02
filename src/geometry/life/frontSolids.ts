import type { Pt2 } from '../../types';

// Plans of projecting structures at street level. Keep the openings of
// porticoes between posts, and the landward arches of the river pavilions.
function frame(x: number, z: number, dx: number, dz: number) {
  const k = 1 / Math.hypot(dx, dz);
  return ([u, v]: Pt2): Pt2 => [x + (u * dx - v * dz) * k, z + (u * dz + v * dx) * k];
}

const opera = frame(98.48, 285.27, 11.05, -0.68);
const portico = frame(-401.35, -945.91, -18.75, 12.93);
const werder = frame(101.7, -1068.12, 23.24, -15.95);
export const FRONT_SOLIDS: Pt2[][] = [
  // Plachutta's glazed vestibule (walfischPieces, W7)
  (
    [
      [1.85, 0],
      [1.85, 0.75],
      [2.4, 1.25],
      [4, 1.25],
      [4.55, 0.75],
      [4.55, 0],
    ] as Pt2[]
  ).map(opera),
  // Schottenring 10: four fluted posts, not the entire landing
  ...[-4.4, -1.76, 1.76, 4.4].map((u) => {
    const c = 2.41 + 3 * 2.997 + u;
    return (
      [
        [c - 0.36, 0.62],
        [c + 0.36, 0.62],
        [c + 0.36, 1.34],
        [c - 0.36, 1.34],
      ] as Pt2[]
    ).map(portico);
  }),
  // Glass below the folded ledges on Werdertorgasse, ending at the angled entrance.
  (
    [
      [0, 0],
      [0, 0.81],
      [3.64, 1.085],
      [7.04, 0.81],
      [10.44, 1.085],
      [14.19, 0.81],
      [17.74, 1.085],
      [21.24, 0.81],
      [24.64, 1.085],
      [27.44, 0.83],
      [29.84, -1.37],
    ] as Pt2[]
  ).map(werder),
  // Lattice at the back of the recessed portico of the Kunstforum.
  [
    [-278.57, -636.26],
    [-281.21, -632.99],
    [-279.97, -631.99],
    [-277.33, -635.26],
  ],
  // South corner of the convent facing the neighbouring court.
  [
    [663.89, -227.86],
    [674.77, -222.58],
    [676.26, -224.92],
    [671.23, -238.38],
  ],
];

export const WIEN_PAVILIONS = [
  [645.2, 362.3, Math.atan2(0.79, 0.61)],
  [675.1, 385.95, Math.atan2(-0.79, -0.61)],
] as const;
export const PAVILION_WALLS: Pt2[][] = [];
for (const [x, z, angle] of WIEN_PAVILIONS) {
  for (let s = 0; s < 4; s++) {
    const a = angle + (s * Math.PI) / 2;
    const at = frame(x, z, Math.cos(a), -Math.sin(a));
    for (const k of [-1, 1])
      PAVILION_WALLS.push(
        (
          [
            [k * 1.28, 1.98],
            [k * 2.6, 1.98],
            [k * 2.6, 2.7],
            [k * 1.28, 2.7],
          ] as Pt2[]
        ).map(at),
      );
    if (s !== 2)
      PAVILION_WALLS.push(
        (
          [
            [-1.28, 2.08],
            [1.28, 2.08],
            [1.28, 2.5],
            [-1.28, 2.5],
          ] as Pt2[]
        ).map(at),
      );
  }
}

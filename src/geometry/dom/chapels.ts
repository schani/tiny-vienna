import { AXIS } from '../heroes/domRoof';
import type { Tint, V2, V3 } from '../heroes/churchKit';
import { BLACK, BRASS, candle, candlestick, GOLD, GREY, linen, mensa, RED, socle, SPOT, WHITE } from './altars';
import { FLOOR, type InKit, pointed, STONE } from './insideKit';
import { rays } from './ornament';

const oak: Tint = 'wood:#5d331e',
  iron: Tint = 'iron:#241f1b';
const sides = [-1, 1];

/** Looking west from either gate. The outer wall is on the right in the
 * Kreuzkapelle. Both doors are off axis, towards the Heidentürme. */
export function westChapels(k: InKit) {
  for (const s of sides)
    k.at(-30.4, FLOOR, AXIS + s * 16.55, Math.PI / 2, () => {
      const north = s < 0;
      k.one('altar', () => {
        k.box(GREY, -2.36, 2.36, 0, 0.16, 0.5, 2.36);
        mensa(k, 1.48, 0.83, 1.75, { t: WHITE, field: north ? 'wood:#97522e' : RED, inlay: BRASS, y: 0.16 });
        linen(k, 1.582, 1.082, 0.85, 1.852, 0.16);
        if (north) golgotha(k);
        else valentine(k);
      });
      if (north) {
        communionRail(k);
        savoy(k);
      }
      for (const a of sides) {
        // Bundled shafts, corbels and standing figures on the long walls.
        for (const z of [0.78, 5.1, 10.1])
          k.at(a * 3.54, 0, z, (-a * Math.PI) / 2, () =>
            k.one('shafts', () => {
              for (const i of [-1, 0, 1])
                k.lathe(
                  STONE,
                  [
                    [0.113, 0.5],
                    [0.113, 0.67],
                    [0.082, 0.73],
                    [0.078, 7.12],
                    [0.122, 7.23],
                    [0.122, 7.37],
                  ],
                  0.16 * i,
                  i ? 0.13 : 0.22,
                  8,
                );
              if (z > 9) return;
              const madonna = !north && a > 0 && z > 4;
              const y = madonna ? 1.65 : 3.49,
                h = madonna ? 1.48 : 1.24;
              const id = madonna ? 'schotten-madonna' : a < 0 ? (z < 4 ? 'abbot' : 'leopold') : z < 4 ? 'adalbert' : 'brigitta';
              k.lathe(
                STONE,
                [
                  [0.08, y - 0.65],
                  [0.2, y - 0.35],
                  [0.29, y - 0.29],
                  [0.3, y - 0.22],
                  [0.26, y - 0.1],
                  [0.34, y - 0.08],
                  [0.34, y],
                  [0, y],
                ],
                0,
                0.48,
                8,
              );
              k.stand(id, 0, y, madonna ? 0.67 : 0.6, h, 0, madonna ? undefined : WHITE);
              k.lathe(
                STONE,
                [
                  [0.42, y + h + 0.13],
                  [0.43, y + h + 0.22],
                  [0.38, y + h + 0.27],
                  [0.06, y + h + 1.18],
                ],
                0,
                0.46,
                8,
              );
              for (const j of sides)
                k.lathe(
                  STONE,
                  [
                    [0.085, y + h + 0.19],
                    [0.085, y + h + 0.5],
                    [0.01, y + h + 0.89],
                  ],
                  j * 0.31,
                  0.63,
                  6,
                );
            }),
          );
        // Simple benches and prayer desks. Leave the crypt slab uncovered.
        for (let i = 0; i < (north ? 4 : 6); i++)
          k.at(a * 1.84, 0, (north ? 5.6 : 4) + i * 1.04, 0, () =>
            k.one('pew', () => {
              for (const j of sides) {
                const x = j * 0.86;
                k.box(oak, x - 0.033, x + 0.033, 0, 0.84, -0.19, 0.2);
                k.box(oak, x - 0.042, x + 0.042, 0, 0.06, -0.26, 0.64);
              }
              k.box(oak, -0.86, 0.86, 0.41, 0.46, -0.19, 0.19);
              k.box(oak, -0.86, 0.86, 0.54, 0.84, 0.14, 0.19);
              k.box(oak, -0.91, 0.91, 0.84, 0.89, 0.12, 0.31);
              k.box(oak, -0.87, 0.87, 0.06, 0.11, 0.42, 0.64);
            }),
          );
      }
    });
}

/** J. Ender's fresco behind the late-Gothic wooden crucifix. */
function golgotha(k: InKit) {
  const rise = pointed(2.18, 3.25),
    arch: V2[] = [];
  for (let i = 0; i <= 40; i++) {
    const x = 2.18 * Math.cos((i * Math.PI) / 40);
    arch.push([x, 8.25 + rise(x)]);
  }
  k.picture('paint:#ffffff', -2.18, 2.18, 1.59, 11.5, 0.047, [2.001, 0.001, 2.499, 0.999], [[-2.18, 1.59], [2.18, 1.59], ...arch]);
  k.bars(STONE, [{ p: [[2.18, 1.59], ...arch, [-2.18, 1.59]], w: 0.105, d: 0.1 }], 0, 0, 0.05);
  k.box(GREY, -2.34, 2.34, 1.49, 1.59, 0.02, 0.32);
  k.one('crucifix', () => {
    const wood: Tint = 'wood:#302019';
    k.box(wood, -0.12, 0.12, 2.02, 6.21, 0.09, 0.25);
    k.box(wood, -1.14, 1.14, 5.32, 5.55, 0.091, 0.255);
    k.stand('crucified', 0, 3.31, 0.39, 2.46, 0, 'wood:#282222');
  });
  socle(k, WHITE, GOLD, -0.53, 0.53, 1.09, 2.25, 0.5, 1.18);
  k.box(GOLD, -0.196, 0.196, 1.35, 2.02, 1.181, 1.219);
  for (const a of sides) {
    k.lathe(
      WHITE,
      [
        [0.085, 1.18],
        [0.087, 1.28],
        [0.058, 1.32],
        [0.058, 2.03],
        [0.096, 2.07],
        [0.096, 2.15],
      ],
      0.37 * a,
      1.25,
      12,
    );
    k.stand(a < 0 ? 'hof-engel-a' : 'hof-engel-b', a * 0.94, 1.09, 1.04, 0.94, -a * 0.48, GOLD);
    for (const x of [0.79, 1.12, 1.42]) {
      k.lathe(
        BRASS,
        [
          [0.067, 1.09],
          [0.067, 1.13],
          [0.024, 1.22],
          [0.037, 1.33],
          [0.018, 1.39],
          [0.021, 1.81],
          [0.066, 1.86],
          [0.064, 1.9],
        ],
        x * a,
        1.57,
        10,
      );
      candle(k, x * a, 1.9, 1.57, 0.47, 0.018, false);
    }
  }
  k.at(0, 2.25, 0.86, 0, () => rays(k, GOLD, 0.48, 0.12, 10, 1, 0, Math.PI));
  // Black pendant downlights, visible in the two Stadler views.
  for (const [x, z, y] of [
    [-1.86, 3.25, 4.7],
    [1.96, 3.25, 4.7],
    [-1.86, 7.8, 4.7],
  ]) {
    k.lathe(
      iron,
      [
        [0.124, y],
        [0.127, y + 0.04],
        [0.078, y + 0.17],
        [0.072, y + 0.32],
        [0.006, y + 0.34],
        [0.006, 11.6],
      ],
      x,
      z,
      12,
    );
    k.ball('plain:#fff1d6', [x, y + 0.01, z], [0.095, 0.019, 0.095], 8);
    k.light([x, y - 0.045, z], SPOT, z > 4 ? 25 : 56, [0, z > 4 ? 0 : 2.75, z > 4 ? 7 : 0.1], 1.05);
  }
}

function communionRail(k: InKit) {
  k.one('communion rail', () => {
    for (const a of sides)
      k.at(1.86 * a, 0, 3.53, a * 0.096, () => {
        for (const y of [0, 0.74]) k.box(WHITE, -1.19, 1.19, y, y + 0.13, -0.145, 0.145);
        for (const j of sides) k.box(WHITE, j * 1.065 - 0.111, j * 1.065 + 0.111, 0.13, 0.74, -0.125, 0.125);
        for (let i = -4; i <= 4; i++)
          k.lathe(
            WHITE,
            [
              [0.09, 0.13],
              [0.09, 0.19],
              [0.064, 0.22],
              [0.044, 0.27],
              [0.09, 0.38],
              [0.091, 0.42],
              [0.076, 0.47],
              [0.045, 0.53],
              [0.055, 0.62],
              [0.087, 0.67],
              [0.087, 0.74],
            ],
            i * 0.21,
            0,
            8,
          );
      });
    for (let i = -5; i <= 5; i++) k.box(iron, i * 0.125 - 0.013, i * 0.125 + 0.013, 0.04, 0.85, 3.62, 3.65);
    for (const y of [0.06, 0.46, 0.82]) k.box(iron, -0.7, 0.7, y, y + 0.031, 3.605, 3.665);
    for (const a of sides) for (const y of [0.26, 0.65]) k.volute(iron, a * 0.33, y, 0.17, 3.66, 3.686, a, 1.25);
  });
}

function savoy(k: InKit) {
  // Red stone cover of the family vault with its six recessed lifting rings.
  k.one('crypt', () =>
    k.at(0, 0, 7.52, 0, () => {
      k.box(WHITE, -0.914, 0.914, 0, 0.012, -1.76, 1.76);
      k.box('marble:#a67261', -0.86, 0.86, 0.012, 0.022, -1.7, 1.7);
      const corners: V3[] = [
        [-0.86, 0.023, 1.7],
        [0.86, 0.023, 1.7],
        [0.86, 0.023, -1.7],
        [-0.86, 0.023, -1.7],
      ];
      const uv: V2[] = [
        [2.506, 0.066],
        [2.744, 0.066],
        [2.744, 0.471],
        [2.506, 0.471],
      ];
      for (const i of [1, 2]) k.tri('paint:#ffffff', corners[0], corners[i], corners[i + 1], 1, [uv[0], uv[i], uv[i + 1]]);
      for (const a of sides)
        for (const z of [-1.46, -0.41, 1.46]) {
          k.tube(
            'iron:#6b6151',
            Array.from({ length: 17 }, (_, i): V3 => [a * 0.65 + 0.076 * Math.cos((i * Math.PI) / 8), 0.033, z + 0.076 * Math.sin((i * Math.PI) / 8)]),
            0.012,
            6,
          );
        }
    }),
  );
  // Liechtenstein–Savoy memorial against the inner wall.
  k.at(-3.54, 0, 7.59, Math.PI / 2, () =>
    k.one('epitaph', () => {
      socle(k, BLACK, GREY, -1.39, 1.39, 0.52, 1.22, 0.11, 0.66);
      k.slab(
        GREY,
        [
          [-1.18, 1.22],
          [1.18, 1.22],
          [0, 5.79],
        ],
        0.024,
        0.21,
        true,
      );
      k.box(BLACK, -0.72, 0.72, 1.29, 2.84, 0.22, 0.33);
      k.stand('arms', 0, 2.94, 0.35, 1.2, 0, BRASS);
      k.stand('pudicitia', -1.04, 1.23, 0.5, 1.47, 0.26, WHITE);
      for (const a of sides)
        for (let i = 0; i < 3; i++) {
          const x = a * (1.23 + i * 0.16),
            h = 4.24 - i * 0.35;
          k.limb(BRASS, [0, 2.86, 0.274], [x, h, 0.274], 0.018, 0.014, 7);
          k.slab(
            'cloth:#64534a',
            [
              [x, h - 0.09],
              [x * 0.91, h - 0.97],
              [x * 0.65, h - 0.61],
              [x * 0.7, h - 0.37],
            ],
            0.25 + i * 0.015,
            0.261 + i * 0.015,
            true,
          );
        }
    }),
  );
}

/** Ebner's winged altarpiece (1507). Three gilt carvings, the bishop in
 * the centre, painted wings either side, the monstrance on the mensa. */
function valentine(k: InKit) {
  const gilt: Tint = 'gilt:#d49733';
  socle(k, oak, GOLD, -1.14, 1.14, 0.58, 1.56, 0.48, 0.83);
  k.box(gilt, -1.11, 1.11, 1.56, 3.95, 0.18, 0.3);
  for (const a of sides) {
    k.box(gilt, a * 1.064 - 0.056, a * 1.064 + 0.056, 1.56, 3.95, 0.3, 0.93);
    k.at(a * 1.115, 0, 0.91, -a * 0.28, () => {
      k.box(oak, Math.min(0, a), Math.max(0, a), 1.56, 3.95, -0.11, 0);
      k.picture('paint:#b1a89f', 0.5 * a - 0.446, 0.5 * a + 0.446, 1.62, 3.89, 0.012, a < 0 ? [2.503, 0.582, 2.747, 0.996] : [2.753, 0.582, 2.997, 0.996]);
      for (const x of [0.031 * a, 0.969 * a]) k.box(GOLD, x - 0.031, x + 0.031, 1.56, 3.95, 0, 0.048);
      for (const y of [1.56, 3.89]) k.box(GOLD, Math.min(0, a), Math.max(0, a), y, y + 0.06, 0, 0.048);
    });
    candlestick(k, 1.32 * a, 1.084, 1.48, 0.42, BRASS, 0.33);
    k.light([1.32 * a, 1.87, 1.48], [1, 0.68, 0.34], 3.6);
  }
  for (const y of [1.52, 3.93]) k.box(gilt, -1.155, 1.155, y, y + 0.09, 0.16, 0.96);
  for (const i of [-1, 0, 1]) {
    const x = i * 0.692;
    k.one('retable', () => k.stand(i < 0 ? 'brigitta' : i ? 'catherine' : 'bishop', x, 1.62, 0.631, i ? 1.57 : 1.78, -i * 0.12, gilt, 0, { wide: i ? 0.298 : 0.406 }));
    for (const a of sides) {
      k.volute(GOLD, x + a * 0.168, 3.73, 0.15, 0.81, 0.924, a, 1.7);
      k.limb(GOLD, [x + a * 0.31, 3.45, 0.85], [x, 3.89, 0.85], 0.038, 0.02, 7);
    }
  }
  k.lathe(
    BRASS,
    [
      [0.149, 1.084],
      [0.143, 1.129],
      [0.031, 1.19],
      [0.018, 1.39],
      [0.05, 1.41],
      [0.019, 1.47],
      [0.032, 1.62],
    ],
    0,
    1.54,
    12,
  );
  k.at(0, 1.72, 1.54, 0, () => {
    rays(k, GOLD, 0.34, 0.076, 12);
    k.ball(GOLD, [0, 0, 0], [0.114, 0.114, 0.049], 16);
    k.ball('plain:#fff6d6', [0, 0, 0.035], [0.075, 0.075, 0.023], 16);
  });
}

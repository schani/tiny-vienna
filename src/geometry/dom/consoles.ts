import type { V2, V3 } from '../heroes/churchKit';
import { type InKit, STONE } from './insideKit';

const { PI, sin, cos } = Math;

/** An acanthus leaf. The edge scallops around three pairs of lobes,
 * the midrib follows the returning tip over the face of the bell. */
function leaf(k: InKit, x: number, y: number, z: number, height: number, width: number, twist: number, lean: number) {
  const m = height > 0.2 ? 13 : 9;
  k.net(STONE, 10, m, (i, j) => {
    const t = j / m, b = i * PI / 5, bend = 4.35 * t;
    const w = j === 0 || j === m ? 0 : width * (0.27 + 0.68 * Math.sqrt(sin(PI * t))) * (0.83 + 0.17 * cos(6 * PI * t + 0.35));
    const edge = Math.abs(sin(b)) ** 3;
    const rib = w * (0.31 * cos(b) + 0.29 * Math.sign(cos(b)) * cos(b) ** 18 - 0.13 * edge);
    const u = w * sin(b) + twist * t * height;
    const v = height * (0.68 * sin(bend * 0.82) + 0.25 * t) + w * edge * 0.21 * cos(6 * PI * t) - rib * sin(bend);
    const d = height * (0.41 - 0.45 * cos(bend)) + rib * cos(bend);
    return [x + u * cos(lean) - v * sin(lean), y + u * sin(lean) + v * cos(lean), z + d];
  });
}

function wreath(k: InKit, y: number, r: number, h: number, kind: number, n: number) {
  for (let row = 0; row < 3; row++) {
    const count = n + (row + kind) % 3;
    for (let i = 0; i < count; i++) {
      const phase = 7.3 * i + 2.81 * row + r * 6 + kind * 1.86;
      const a = (i + 0.5 * (row % 2) - count / 2) * 4.15 / count + 0.065 * kind;
      k.at(0, 0, 0, a, () => {
        leaf(k, 0, y + 0.127 * row + 0.035 * cos(phase), r - 0.107 * Math.abs(row - 1),
          h * (1 + 0.16 * sin(phase)), 0.13 + 0.018 * cos(phase), 0.23 * cos(phase * 3), 0.83 * sin(phase * 0.58));
      });
    }
  }
}

/** Dimensions relative to the radius of the bearing ledge, +Z into the aisle. */
export function consoleStone(k: InKit, y: number, z: number, radius: number, kind: number, chapel = false) {
  if (k.carvings) {
    const id = 'dom-carving-' + (chapel ? 'chapel-' : 'pier-') + kind;
    k.carvings.set(id, kit => consoleStone(kit, 0, 0, radius, kind, chapel));
    k.stand(id, 0, y, z, 1, 0, STONE);
    return;
  }
  k.at(0, y, z, 0, () => {
    const lip = chapel ? 0.96 : 0.75;
    const ledge: V2[] = [[0, -lip], [0.76, -lip], [0.86, -lip + 0.07], [0.92, -lip + 0.11],
      [0.91, -lip + 0.15], [0.88, -lip + 0.17], [0.88, -lip + 0.2], [0.96, -lip + 0.22],
      [1, -lip + 0.28], [0.93, -lip + 0.32], [0.98, -lip + 0.37], [0.978, -0.06], [1, -0.025], [0.986, 0], [0, 0]];
    k.lathe(STONE, ledge, 0, 0, 8, [1, 1], PI / 8);
    k.lathe(STONE, [[0, -2.95], [0.31, -2.95], [0.37, -2.92], [0.37, -2.87], [0.33, -2.85],
      [0.33, -2.77], [0.46, -2.74], [0.48, -2.69], [0.47, -2.64], [0.36, -2.6], [0.37, -2.1],
      [0.5, -1.95], [0.55, -1.76], [0.48, -1.5], [0.66, -1.2], [0.81, -1], [0.73, -0.68], [0, -0.58]], 0, 0, 20);
    // The knee follows the chapel shaft down. On a pier the return goes
    // directly into the stone, clear of the pulpit and the choir stalls.
    const path: V3[] = chapel
      ? [[0, -2.8, 0], [0, -3.08, 0], [-0.094, -3.24, 0.62], [-0.34, -3.36, 1.17],
        [-0.57, -3.49, 0.88], [-0.74, -3.71, 0.51], [-0.77, -4.15, 0]]
      : [[0, -2.74, 0]];
    if (!chapel) {
      for (let i = 0; i <= 6; i++) {
        const b = i * PI / 12;
        path.push([0.245 * (cos(b) - 1), -2.8 - 0.245 * sin(b), b]);
      }
      path.push([-0.9, -3.045, PI / 2]);
    }
    k.net(STONE, 16, path.length, (i, j) => {
      const a = i * PI / 8, [z, y, b] = path[Math.min(j, path.length - 1)];
      const r = j === path.length ? 0 : chapel || j === 0 ? 0.297 : 0.181;
      return [r * sin(a), y - r * sin(b) * cos(a), z + r * cos(b) * cos(a)];
    }, true);
    k.fine(() => {
      for (let i = -4; i <= 4; i++) k.at(0, 0, 0, i * 0.44, () =>
        k.tube(STONE, [[0, -2.61, 0.34], [0, -2.38, 0.385], [0, -2.09, 0.37]], 0.023));
      wreath(k, chapel ? -1.51 : -1.31, 0.705, 0.359, kind, 14);
      if (!chapel) wreath(k, -2.14, 0.46, 0.292, (kind + 1) % 3, 10);
    });
  }, radius);
}

/** The open second stage is carried by eight uprights. The inner spire
 * is recessed far enough for light to pass behind the bar tracery. */
export function chapelCanopy(k: InKit, y: number, kind: number, z = 0.46) {
  // A different side of the octagon faces into the chapel at each shaft.
  if (k.carvings) {
    k.carvings.set('dom-carving-canopy', kit => chapelCanopy(kit, 0, 0, 0));
    k.stand('dom-carving-canopy', 0, y, z, 1, kind * PI / 4, STONE);
    return;
  }
  k.at(0, y, z, kind * PI / 4, () => {
    const octagon = (profile: V2[]) => k.lathe(STONE, profile, 0, 0, 8, [1, 1], PI / 8);
    octagon([[0, 0.22], [0.58, 0.18], [0.84, 0.2], [0.87, 0.27], [0.73, 0.75],
      [0.82, 1.13], [0.87, 1.22], [0.8, 1.3], [0.32, 1.31], [0.21, 2.22], [0, 2.66]]);
    octagon([[0, 2.72], [0.63, 2.74], [0.79, 2.87], [0.76, 2.93], [0.65, 3], [0, 3.3]]);
    for (const h of [1.15, 1.34]) {
      octagon([[0, h - 0.053], [0.77, h - 0.053], [1.016, h - 0.025], [1.027, h + 0.012], [0.97, h + 0.034], [0, h + 0.039]]);
    }
    for (let i = 0; i < 8; i++) {
      const angle = PI * i / 4;
      k.at(0, 0, 0, angle, () => {
        for (const s of [-1, 1]) {
          for (const [off, z, r] of [[0, 0.888, 0.047], [0.069, 0.894, 0.026], [0.113, 0.878, 0.017]]) {
            k.tube(STONE, [[s * (0.365 - off), 0.02, z], [s * (0.33 - off), 0.265, z], [s * (0.172 - off * 0.53), 0.54 - off, z], [0, 0.845 - 1.38 * off, z]], r);
          }
          k.tube(STONE, [[s * 0.25, 0.08, 0.89], [s * 0.184, 0.18, 0.89], [s * 0.068, 0.204, 0.89],
            [s * 0.098, 0.308, 0.89], [s * 0.079, 0.411, 0.89], [0, 0.472, 0.89]], 0.024);
          for (const x of [0.095, 0.19]) {
            k.tube(STONE, [[s * x, 1.29, 0.739], [s * x, 2.28, 0.739], [s * x * 0.67, 2.48, 0.739], [0, 2.61, 0.739]], 0.018);
          }
          k.tube(STONE, [[s * 0.303, 1.34, 0.765], [s * 0.295, 2.27, 0.765], [s * 0.213, 2.6, 0.765], [0, 2.87, 0.765]], 0.042);
          k.tube(STONE, [[s * 0.23, 0.062, 0.894], [s * 0.13, 0.119, 0.894], [0, 0.105, 0.894]], 0.016);
          for (let j = 0; j < 4; j++) leaf(k, s * (0.32 - j * 0.08), 0.285 + j * 0.138, 0.862, 0.115 + 0.012 * sin(2 * i + j), 0.059, s * 0.1, -s * 0.72);
          for (let j = 0; j < 3; j++) leaf(k, s * (0.052 + j * 0.108), 1.145, 0.845, 0.143, 0.072, s * 0.29, -s * 0.45);
          leaf(k, 0, 0.89, 0.86, 0.169, 0.07, s * 0.27, -s * 0.51);
        }
        k.tube(STONE, [[0, 2.56, 0.739], [0, 2.86, 0.765]], 0.022);
        k.tube(STONE, [[0, 0.83, 0.864], [0, 1.15, 0.84]], 0.032);
        for (let j = 0; j < 4; j++) {
          const t = j * PI / 2;
          k.tube(STONE, Array.from({ length: 13 }, (_, h): V3 =>
            [0.084 * sin(t) + 0.066 * sin(PI * h / 6), 0.22 + 0.084 * cos(t) + 0.066 * cos(PI * h / 6), 0.87]), 0.013);
        }
      });
      k.at(0, 0, 0, angle + PI / 8, () => {
        k.lathe(STONE, [[0, -0.05], [0.058, -0.015], [0.073, 0.042], [0.082, 0.1], [0.075, 0.73],
          [0.109, 0.76], [0.107, 0.81], [0.07, 0.85], [0.05, 1.23], [0.09, 1.29], [0.082, 1.33],
          [0.06, 2.52], [0.08, 2.57], [0.06, 2.62], [0, 2.99]], 0, 0.966, 8, [1, 1], PI / 8);
        for (let j = 0; j < 5; j++) k.at(0, 0, 0.966, j * PI * 0.4 + i * 0.31, () =>
          leaf(k, 0, -0.04, 0.043, 0.074, 0.035, 0.11, 0.13));
        for (let j = 0; j < 3; j++) for (const s of [-1, 1]) {
          leaf(k, s * 0.029, 0.85 + j * 0.105, 1, 0.093, 0.038, s * 0.2, -s * 0.47);
        }
      });
    }
  }, 0.417);
}

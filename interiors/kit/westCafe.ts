import { finish, type Studio, type Finish, bulb } from './east.ts';
import { cream, chrome, details } from './west.ts';
import { glass } from './westFit.ts';

export const timber = { ...finish(0xffffff, 0.24), map: 'interiors/altmann/walnut.png' };
export const black = finish(0x211c1a, 0.25);
export const marble = { ...finish(0xffffff, 0.25), map: 'interiors/aida/stone.png' };
export function cafe(s: Studio) {
  const { at, box, round, oval } = s;
  const { ring, rod, curve, turned } = details(s);
  function beer(x: number, y: number, z: number) {
    round(glass, x, y + 0.069, z, 0.043, 0.138, 0.046);
    round(finish(0xac580b, 0.113), x, y + 0.063, z, 0.039, 0.11, 0.041);
    round(cream, x, y + 0.122, z, 0.041, 0.012);
    ring(glass, x, y + 0.138, z, 0.045, 0.002);
    curve(glass, 0.006, [x + 0.043, y + 0.115, z], [x + 0.072, y + 0.104, z], [x + 0.07, y + 0.054, z], [x + 0.041, y + 0.032, z]);
    for (let j = 0; j < 19; j++) {
      const a = j * 2.4;
      oval(0xe7bd71, x + 0.039 * Math.sin(a), y + 0.015 + s.rand() * 0.102, z + 0.039 * Math.cos(a), 0.0014, 0.0018, 0.0014, 6);
    }
  }
  function plate(x: number, y: number, z: number, r = 0.12) {
    round(cream, x, y + 0.006, z, r * 0.79, 0.012, r);
    ring(cream, x, y + 0.013, z, r - 0.003, 0.004);
    ring(0x223e36, x, y + 0.015, z, r - 0.013, 0.001);
  }
  function cup(x: number, y: number, z: number, f: Finish = cream) {
    plate(x, y, z, 0.082);
    round(f, x, y + 0.05, z, 0.029, 0.076, 0.049);
    round(0x402113, x, y + 0.088, z, 0.044, 0.002);
    ring(f, x, y + 0.089, z, 0.048, 0.002);
    ring(f, x + 0.052, y + 0.055, z, 0.019, 0.004, 0, 20);
    rod(chrome, [x - 0.062, y + 0.024, z - 0.056], [x - 0.042, y + 0.024, z + 0.059], 0.003);
    oval(chrome, x - 0.042, y + 0.023, z + 0.06, 0.009, 0.003, 0.014);
  }
  function pendant(x: number, y: number, z: number, f: Finish = chrome, lm = 366) {
    const h = s.room.size[1];
    rod(black, [x, y + 0.222, z], [x, h, z], 0.006);
    round(f, x, h - 0.018, z, 0.068, 0.036);
    turned(
      f,
      x,
      y,
      z,
      [
        [0, 0.13],
        [0.015, 0.133],
        [0.105, 0.119],
        [0.14, 0.107],
        [0.163, 0.055],
        [0.17, 0.028],
        [0.212, 0.028],
        [0.222, 0],
      ],
      36,
    );
    ring(f, x, y, z, 0.131, 0.005);
    round(bulb, x, y - 0.001, z, 0.127, 0.002);
    s.room.lamps.push({ kind: 'disc', at: [x, y - 0.015, z], r: 0.107, lm, beam: 43, to: [0, -1, 0], color: [1, 0.706, 0.419] });
  }
  function bottle(x: number, y: number, z: number, i: number, turn = 0) {
    const r = 0.04;
    turned(
      finish([0x172b14, 0x125235, 0x332417, 0x21211a][i % 4], 0.069),
      x,
      y,
      z,
      [
        [0, 0],
        [0, 0.035],
        [0.009, r],
        [0.185, r],
        [0.208, 0.036],
        [0.244, 0.015],
        [0.29, 0.014],
        [0.294, 0.016],
        [0.302, 0.016],
        [0.303, 0],
      ],
      16,
    );
    round(i % 2 ? chrome : 0x973624, x, y + 0.292, z, 0.016, 0.026, 0.016, 12);
    detailsWrap('wine', x, y + 0.102, z, 0.0403, 0.089, 2.55, turn);
  }
  const { wrap: detailsWrap } = details(s);
  function floor(w: number, d: number, n: number, m: number, colors: number[]) {
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++)
        box(
          colors[Math.floor(s.rand() * colors.length)],
          ((i + 0.5) * w) / n - w / 2,
          0.004,
          (-(j + 0.5) * d) / m,
          w / n - 0.002,
          0.008,
          d / m - 0.002,
          0.001,
        );
  }
  function wall(x: number, z: number, w: number, turn: number, h: number, f: Finish = timber) {
    at(x, 0, z, turn, () => {
      const n = Math.ceil(w / 0.49);
      for (let i = 0; i < n; i++) {
        const u = ((i + 0.5) * w) / n - w / 2;
        box(f, u, h / 2, 0, w / n - 0.006, h, 0.05);
        box(black, u, h / 2, 0.026, w / n - 0.065, h - 0.164, 0.012);
        box(f, u, h / 2, 0.036, w / n - 0.086, h - 0.188, 0.013);
      }
      for (const y of [0.064, h - 0.027]) box(f, 0, y, 0.047, w, 0.054, 0.061);
    });
  }
  return { beer, plate, cup, bottle, pendant, floor, wall };
}

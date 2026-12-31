import { PlaneGeometry, TorusGeometry } from 'three';
import { bulb, finish, type Studio } from './east.ts';

export const veneer = (color: number) => ({ ...finish(color, 0.31), map: 'interiors/kit/east-veneer.png' });
const linen = finish(0xefe9e0, 0.44),
  silver = finish(0xc0bab6, 0.27, 0.63),
  recess = 0x403933;
export const crystal = { ...finish(0xf4ffff, 0.014), clear: 0.992 };

export function fittings(s: Studio) {
  const { room, at, box, round, oval, strip, put, pose } = s;
  const [w, h, d] = room.size;
  function windowGlass(x: number, y: number, z: number, width: number, height: number, pitch = 0) {
    put('float-glass' + [width, height] + ':', () => new PlaneGeometry(width, height), crystal, pose(x, y, z, 0, pitch));
  }
  function tube(x: number, y: number, z: number, length: number, lm: number) {
    box(silver, x, y, z, length + 0.024, 0.034, 0.053);
    box(bulb, x, y - 0.021, z, length, 0.009, 0.035);
    strip(x, y - 0.047, z, length, lm);
  }
  function vent(x: number, z: number, y = h) {
    at(x, y, z, 0, () => {
      box(linen, 0, -0.013, 0, 0.626, 0.026, 0.526);
      box(recess, 0, -0.028, 0, 0.562, 0.005, 0.47);
      for (let k = 0; k < 7; k++) {
        const a = 0.556 - 0.055 * k,
          b = 0.464 - 0.055 * k;
        for (const sign of [-1, 1]) {
          box(linen, sign * (a / 2 - 0.01), -0.038 - k * 0.001, 0, 0.02, 0.022, b);
          box(linen, 0, -0.038 - k * 0.001, sign * (b / 2 - 0.01), a - 0.04, 0.022, 0.02);
        }
      }
      box(linen, 0, -0.048, 0, 0.163, 0.018, 0.077);
    });
  }
  function speaker(x: number, z: number, y = h) {
    round(linen, x, y - 0.013, z, 0.12, 0.026);
    round(silver, x, y - 0.03, z, 0.106, 0.008);
    for (let i = 0; i < 9; i++) {
      const r = 0.01 + i * 0.011;
      put('speaker' + i, () => new TorusGeometry(r, 0.002, 4, 28), recess, pose(x, y - 0.034, z, 0, Math.PI / 2));
    }
  }
  function sprinkler(x: number, z: number, y = h) {
    round(linen, x, y - 0.007, z, 0.043, 0.014);
    round(silver, x, y - 0.022, z, 0.022, 0.016);
    round(0x921023, x, y - 0.053, z, 0.006, 0.052);
    for (const sign of [-1, 1]) round(silver, x + sign * 0.012, y - 0.053, z, 0.002, 0.047, 0.002, 6);
    round(silver, x, y - 0.078, z, 0.019, 0.004);
  }
  function camera(x: number, z: number, y = h) {
    round(linen, x, y - 0.042, z, 0.103, 0.084, 0.119);
    oval(finish(0x19191e, 0.091, 0.35), x, y - 0.08, z, 0.086, 0.081, 0.086);
    oval(0x5f7981, x, y - 0.128, z + 0.06, 0.027, 0.027, 0.015);
    oval({ ...finish(0x9f270c), glow: [0.65, 0.012, 0] }, x + 0.049, y - 0.12, z + 0.06, 0.004);
  }
  function ceiling(lumens: number, beam: number) {
    for (const lamp of room.lamps)
      if (lamp.kind === 'disc' && lamp.at[1] > h - 0.06) {
        lamp.beam = beam;
        lamp.lm = lumens;
        lamp.color = [1, 0.786, 0.562];
        const [x, , z] = lamp.at;
        put('trim', () => new TorusGeometry(0.094, 0.008, 6, 28), silver, pose(x, h - 0.028, z, 0, Math.PI / 2));
      }
    const n = Math.ceil(w / 1.24);
    for (let i = 1; i < n; i++) box(0xcac3b8, w * (i / n - 0.5), h - 0.001, -d / 2, 0.004, 0.002, d - 0.005, 0);
    for (let z = -1.028; z > -d; z -= 1.064) box(0xcac3b8, 0, h - 0.001, z, w, 0.002, 0.004, 0);
    for (const side of [-1, 1]) {
      box(0xb3a998, side * (w / 2 - 0.05), h - 0.043, -d / 2, 0.1, 0.086, d - 0.005);
      box(linen, side * (w / 2 - 0.106), h - 0.031, -d / 2, 0.012, 0.062, d - 0.005);
    }
  }
  return { vent, speaker, sprinkler, camera, ceiling, tube, windowGlass };
}

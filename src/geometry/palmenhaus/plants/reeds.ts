import * as T from 'three';
import { Batch, V, pigment, random, offset } from './kit';
import { paint, veins } from './pattern';
import { leaf } from './blade';
import { shoot } from './understory';

export async function palmBark() {
  const map = await paint((u, v, n) => {
    const angle = 6.283 * u;
    const fibre =
      Math.sin(49 * angle + 2 * Math.sin(5 * v + angle)) + Math.sin(93 * angle + 3 * Math.sin(angle * 6 - 2 * v));
    const ring = v + 0.031 * Math.sin(angle * 4) + fibre * 0.014;
    const worn = ring < 0.083 || ring > 0.965;
    const value =
      (worn ? 109 : 193) + 20 * fibre + 43 * n + 22 * Math.sin(angle * 7 + v * 4) + 14 * Math.sin(angle * 19 + v);
    return [value + 11, value, value - 21];
  }, 192);
  const mat = pigment(map);
  mat.roughness = 0.88;
  return mat;
}
// Fibre ridges and a scalloped lip where old petiole bases broke away.
export function husk() {
  const g = new T.CylinderGeometry(0.97, 1, 1, 24, 6, true);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const a = ((i % 25) * 2 * Math.PI) / 24,
      v = Math.floor(i / 25),
      r = 1 + 0.034 * Math.sin(a * 7 + v * 0.17) + 0.027 * Math.sin(11 * a - v * 0.31) + (v === 1 ? 0.058 : 0);
    p.setXYZ(i, p.getX(i) * r, p.getY(i) + 0.014 * Math.sin(a * 5), p.getZ(i) * r);
  }
  g.computeVertexNormals();
  return g;
}

export async function screens(b: Batch, fig: T.Material) {
  const R = random(414);
  const m = pigment(await veins('palm'), true);
  // Keep the culms inside the narrow slots between settees and glazing.
  // The top branches incline toward the light above the seated guests.
  for (const [x, z] of [
    [-29.45, 4.48],
    [-26.58, 4.15],
    [-23.35, 4.69],
    [-20.41, 4.69],
    [-13.76, 4.69],
    [-9.76, 4.69],
    [-7.26, 4.15],
    [-32.24, -0.63],
    [-29, -1.46],
  ]) {
    for (let j = 0; j < 7; j++) {
      const root = offset(new V(x, 0.944, z), j * 2.4, R() * 0.121, 0);
      const height = 1.88 + R() * 2.24;
      let prev = root;
      const spread = x < -32 ? 0.13 + R() * 0.25 : (R() - 0.5) * 0.87;
      for (let i = 1; i <= 11; i++) {
        const f = i / 11,
          at = root.clone().add(new V(spread * f * f, height * f, -0.57 * f * f));
        b.rod(prev, at, 0.013 - 0.006 * f, j % 3 ? 0x818243 : 0x706231, 0.98);
        b.rod(at, at.clone().add(new V(0, 0.013, 0)), 0.015 - 0.006 * f, 0xb19e5a, 1);
        prev = at;
        if (i < 4) continue;
        const a = Math.PI + (x < -32 ? -1 : i % 2 ? 1 : -1) * (0.88 + 0.46 * R()),
          end = offset(at, a, 0.18 + 0.37 * R(), 0.11 + 0.17 * R());
        b.rod(at, end, 0.004, 0x698449);
        const n = 6 + Math.floor(R() * 7);
        for (let k = 0; k < n; k++) {
          const tip = at.clone().lerp(end, (k + 0.56 + 0.44 * R()) / n);
          leaf(
            b,
            m,
            'lance',
            k % 3,
            tip,
            a + (k % 2 ? 1 : -1) * (0.31 + 0.67 * R()),
            0.52 - (0.94 * k) / n + R() * 0.69,
            R() - 0.5,
            0.092 + 0.117 * R(),
            0.014 + R() * 0.019,
            k < 8 ? 0x658057 : 0x819854,
          );
        }
      }
    }
  }
  // Beneath the lighting beam, away from the single lounge tendrils.
  for (const [x, z, y, len] of [
    [-26.01, 4.47, 7.51, 4.21],
    [-7.7, 4.47, 7.51, 3.53],
  ]) {
    for (let j = 0; j < 3; j++) {
      let prev = new V(x, y, z);
      const n = 8 + Math.floor(R() * 6);
      for (let k = 1; k <= n; k++) {
        const t = k / n,
          v = new V(
            x + 0.48 * t + 0.09 * Math.sin(8 * t + j),
            y - t * len * (1 - 0.23 * j),
            z - 0.42 * t + 0.17 * Math.cos(j * 2 + 6 * t),
          );
        b.rod(prev, v, 0.007, 0x5c5c33);
        const q = new T.Quaternion().setFromEuler(new T.Euler(2.47, Math.PI, 0.82 * R() - 0.41, 'YXZ'));
        const s = 0.39 + 0.42 * R();
        b.put('creeping fig', () => shoot('fig', 7), fig, v, new V(s, s, s * 0.7), q, 0xddebb8);
        prev = v;
      }
    }
  }

  // The large lounge tree is rooted in the divider planter. Its fork
  // and the supporting woody stems on the return pier belong to the room.
  const fork = new V(-30.7, 4.32, -0.89);
  function shootAt(p: T.Vector3, yaw: number, tilt: number, s: number, colour: number) {
    const q = new T.Quaternion().setFromEuler(new T.Euler(tilt, yaw, 0.44 * R() - 0.22, 'YXZ'));
    b.put('creeping fig', () => shoot('fig', 7), fig, p, new V(s, s, s), q, colour);
  }
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4,
      r = 0.52 + 0.66 * R();
    const branch = offset(fork, a, r, 0.18 + 0.67 * R());
    b.rod(fork, branch, 0.034, 0x544835);
    for (let k = 0; k < 6; k++) {
      const yaw = a + 1.92 * (R() - 0.5),
        p = offset(branch, yaw, 0.24 + 0.46 * R(), R() * 0.89 - 0.29);
      p.x = Math.max(-31.4, p.x);
      b.rod(branch, p, 0.012, 0x565039);
      shootAt(p, yaw, k < 3 ? 0.4 + R() : 1.9 + 0.88 * R(), 0.7 + 0.49 * R(), k % 2 ? 0xd5dea3 : 0xacc594);
    }
  }
  for (let i = 0; i < 81; i++) {
    const a = 2.4 * i,
      h = 0.99 + i * 0.063;
    const base = offset(new V(-27.14, h, 3.4), a, 0.32, 0);
    shootAt(base, a, 0.51 + R() * 0.83, 0.45 + R() * 0.52, i % 4 ? 0x889d6a : 0xb1c881);
  }
}

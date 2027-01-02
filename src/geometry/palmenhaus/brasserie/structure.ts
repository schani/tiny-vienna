import { INSIDE_IRON } from '../finish';
import type { Context } from '../types';
import { Kit } from './kit';
import { loft, stair } from './plan';

// Operator's Mezzanin photo: timber deck at the glazed end with a glass guard.
// The side and run are inferred. The original stair was screened beside the
// kitchen (nextroom, id 2000). The rear wall, mullions and shell belong to exterior.
export function mezzanine(k: Kit) {
  const { left: a, right: b, start, end, count } = stair;
  const walnut = 0x915a38,
    steel = 0x68645a;
  const right = 15.78,
    front = 4.97;
  k.box('oak', 0x765340, (a + right) / 2, loft - 0.117, (end + front) / 2, right - a, 0.19, front - end, 0.014);
  for (let i = 0; i < 32; i++) {
    const w = (right - a) / 32;
    const joint = end + 1.08 + ((i * 1.369) % 2.76);
    for (const [u, v] of [
      [end, joint],
      [joint, front],
    ])
      k.box(
        'oak',
        [0xbe936b, 0xd0a77b, 0xc89f73, 0xb58a61, 0xc59c75][Math.floor(k.random() * 5)],
        a + (i + 0.5) * w,
        loft - 0.011,
        (u + v) / 2,
        w - 0.003,
        0.022,
        v - u - 0.003,
      );
  }
  for (const x of [a + 0.06, right - 0.06])
    for (const z of [end + 0.06, front - 0.06])
      k.box('metal', steel, x, (loft - 0.21) / 2, z, 0.112, loft - 0.21, 0.112, 0.005);
  const rise = loft / count,
    run = (end - start) / count;
  for (let i = 0; i < count; i++) {
    k.box('oak', walnut, (a + b) / 2, (i + 0.5) * rise, start + (i + 0.5) * run, b - a, rise, run, 0.006);
    k.box('metal', steel, (a + b) / 2, (i + 1) * rise - 0.009, start + i * run + 0.012, b - a, 0.018, 0.025, 0.003);
  }
  for (const x of [a, b]) {
    k.rod('metal', steel, x, 0.06, start, x, loft - 0.068, end, 0.066);
    k.rod('metal', steel, x, 1.01, start, x, loft + 1.01, end, 0.023);
    for (let i = 0; i <= count; i++)
      k.rod('metal', steel, x, i * rise, start + i * run, x, i * rise + 1.01, start + i * run, 0.009);
  }
  // Eichinger offices' 000032 image, milk glass shield facing the hall.
  const frame = 0x4b4034;
  for (let i = 0; i <= 5; i++) {
    const z = start + (i * (end - start)) / 5;
    k.box('metal', frame, a - 0.045, 1.93, z, 0.047, 3.86, 0.041);
    if (i)
      for (const y of [0.963, 2.895]) k.box('opal', 0xc9d0b6, a - 0.045, y, z - (end - start) / 10, 0.02, 1.883, 0.875);
  }
  for (const y of [0.024, 1.929, 3.839])
    k.box('metal', frame, a - 0.045, y, (start + end) / 2, 0.049, 0.041, end - start);
  k.box('glass', 0xc4d4cb, a, loft + 0.498, (end + front) / 2, 0.018, 0.996, front - end);
  k.box('glass', 0xc4d4cb, (b + right) / 2, loft + 0.498, end, right - b, 0.996, 0.018);
  k.rod('metal', steel, a, loft + 1.01, end, a, loft + 1.01, front, 0.023);
  k.rod('metal', steel, b, loft + 1.01, end, right, loft + 1.01, end, 0.023);
  for (let i = 0; i <= 4; i++)
    for (const [x, z] of [
      [a, end + ((front - end) * i) / 4],
      [b + ((right - b) * i) / 4, end],
    ])
      k.rod('metal', steel, x, loft, z, x, loft + 1.01, z, 0.014);
}

const stone = 0xe5d7c1,
  plaster = 0xf4ead8;
function arcade(k: Kit, x: number, z: number, r: number, y: number) {
  for (let j = 0; j < 28; j++) {
    const a = (Math.PI * j) / 28,
      b = (Math.PI * (j + 1)) / 28;
    k.rod(
      'stone',
      stone,
      x + r * Math.cos(a),
      y + r * Math.sin(a),
      z,
      x + r * Math.cos(b),
      y + r * Math.sin(b),
      z,
      0.117,
    );
    k.rod(
      'stone',
      plaster,
      x + (r - 0.105) * Math.cos(a),
      y + (r - 0.105) * Math.sin(a),
      z,
      x + (r - 0.105) * Math.cos(b),
      y + (r - 0.105) * Math.sin(b),
      z,
      0.042,
    );
  }
}
export async function architecture(k: Kit, ctx: Context) {
  // High roller blind across the mezzanine glazing.
  k.box('linen', 0xfff2d7, 13.67, 6.32, 4.82, 3.89, 2.61, 0.014);
  k.rod('metal', 0xad9160, 11.72, 5.016, 4.82, 15.62, 5.016, 4.82, 0.022);
  // Diffusing linen and its weighted lower rail across the ends of the arcade.
  for (const [x, w, y] of [
    [-12.79, 5.59, 2.24],
    [10.8, 1.79, 3.38],
  ]) {
    k.box('linen', 0xfff3d7, x, (6.26 + y) / 2, 4.84, w, 6.26 - y, 0.012);
    k.rod('metal', 0xb79e77, x - w / 2, y, 4.84, x + w / 2, y, 4.84, 0.018);
  }
  k.box('linen', 0xfff1d4, -15.715, 3.806, 2.08, 0.011, 3.5, 3.69);
  k.rod('metal', 0xb79e77, -15.715, 2.056, 0.235, -15.715, 2.056, 3.925, 0.016);
  // West lounge window sill, with the smaller pots at the agreed root heights.
  k.box('stone', stone, -15.44, 0.59, 2.018, 0.637, 1.18, 3.36, 0.016);
  k.box('stone', plaster, -15.422, 1.208, 2.018, 0.694, 0.056, 3.39, 0.011);
  for (let i = 0; i < 7; i++) {
    const z = 0.68 + i * 0.446;
    k.cyl('stone', i % 3 === 1 ? 0xb86238 : 0x994e2e, -15.38, 1.338, z, 0.097, 0.204, 1.32, 20);
    k.hoop(0xae6742, -15.38, 1.434, z, 0.129);
    k.cyl('stone', 0x35271a, -15.38, 1.445, z, 0.123, 0.01, 1, 20);
  }
  // Paired chords, web and rivets of the lighting bridge above the arcade.
  for (const y of [6.56, 6.88]) {
    k.rod('metal', INSIDE_IRON, -9.64, y, 4.47, 9.64, y, 4.47, 0.035);
    k.rod('metal', INSIDE_IRON, -9.64, y, 4.19, 9.64, y, 4.19, 0.025);
  }
  for (let i = 0; i < 60; i++) {
    const x = -9.6 + i * 0.32,
      y = i % 2 ? 6.56 : 6.88;
    k.rod('metal', INSIDE_IRON, x, y, 4.47, x + 0.32, 13.44 - y, 4.47, 0.017);
    k.rod('metal', INSIDE_IRON, x, y, 4.47, x, y, 4.19, 0.013);
    k.rod('metal', 0xbcb298, x, y, 4.427, x, y, 4.39, 0.023);
  }
  for (const x of [-9.4, -5.65, -1.88, 1.88, 5.65, 9.4]) {
    k.rod('metal', INSIDE_IRON, x, 6.55, 4.19, x, 6.26, 4.83, 0.041);
    k.rod('metal', INSIDE_IRON, x, 6.88, 4.47, x, 6.26, 4.83, 0.038);
    k.rod('metal', INSIDE_IRON, x, 6.59, 4.21, x, 6.04, 4.21, 0.015);
    k.box('stone', 0xe0d8c8, x, 5.96, 4.205, 0.293, 0.226, 0.198, 0.038);
    k.box('metal', 0x777268, x, 5.96, 4.101, 0.229, 0.161, 0.016, 0.007);
  }
  const piers = [-9.4, -5.65, -1.88, 1.88, 5.65, 9.4];
  for (const [j, x] of piers.entries()) {
    // Interior return and engaged column on the existing pier back at z=4.95.
    k.box('stone', plaster, x, 2.98, 4.886, 0.82, 5.96, 0.128, 0.014);
    k.cyl('stone', stone, x, 2.1, 4.74, 0.216, 3.61, 0.84, 36);
    for (let i = 0; i <= 16; i++) {
      const a = (i * Math.PI) / 16;
      k.rod(
        'stone',
        plaster,
        x + 0.208 * Math.cos(a),
        0.51,
        4.74 - 0.208 * Math.sin(a),
        x + 0.177 * Math.cos(a),
        3.77,
        4.74 - 0.177 * Math.sin(a),
        0.016,
      );
    }
    for (const [y, r, h] of [
      [0.165, 0.269, 0.33],
      [0.394, 0.238, 0.13],
      [0.484, 0.228, 0.059],
      [3.79, 0.202, 0.061],
      [3.855, 0.229, 0.047],
    ])
      k.cyl('stone', stone, x, y, 4.74, r, h, 1, 24);
    k.cyl('stone', stone, x, 3.985, 4.74, 0.204, 0.23, 1.56, 16);
    for (let i = 0; i < 9; i++) {
      const a = (Math.PI * i) / 8,
        c = Math.cos(a),
        s = Math.sin(a);
      k.rod('stone', 0xcabea6, x + 0.205 * c, 3.895, 4.74 - 0.205 * s, x + 0.319 * c, 4.1, 4.74 - 0.319 * s, 0.042);
    }
    k.box('stone', stone, x, 4.153, 4.779, 0.733, 0.131, 0.481, 0.016);
    k.box('stone', plaster, x, 4.315, 4.788, 0.666, 0.201, 0.385, 0.01);
    if (j) {
      const p = piers[j - 1],
        m = (x + p) / 2;
      arcade(k, m, 4.76, (x - p) / 2, 4.36);
      const bottom = [0, 2.84, 2.2, 3.1, 2.65, 3.48][j];
      k.box('linen', 0xfff5df, m, (6.26 + bottom) / 2, 4.912, x - p - 0.85, 6.26 - bottom, 0.01);
      k.rod('metal', 0xbb9a6e, p + 0.418, bottom, 4.912, x - 0.418, bottom, 4.912, 0.021);
    }
    await ctx.checkpoint();
  }
  k.box('stone', stone, 0, 6.291, 4.81, 19.64, 0.204, 0.29, 0.017);
  for (let j = -3; j <= 3; j++) {
    const x = 4.425 * j;
    arcade(k, x, -9.29, 2.21, 5.54);
    for (const side of [-1, 1]) {
      const u = x + side * 2.16;
      k.box('stone', plaster, u, 2.77, -9.348, 0.101, 5.54, 0.176);
      k.box('stone', stone, u, 5.49, -9.289, 0.16, 0.154, 0.261, 0.01);
    }
    await ctx.checkpoint();
  }
}

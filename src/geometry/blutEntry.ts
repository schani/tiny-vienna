import * as THREE from 'three';
import { Part } from './heroes/iconicKit';
import { Ivy } from './landmarks/ruprechtskirche/ivy';
import type { ThroughWay } from './throughWays';
import { orderReveal } from './orderVault';

// Commons:Wien Blutgasse - Durchgang.jpg. The exposure is a reference
// for the lane. The route at no. 3 turns, unlike the view in the photo.
export const blutEntry = '137878462';

export function laneLamps(q: Part, length: number, r: number, spring: number, street: boolean) {
  const iron = 'metal#353736', stone = 'limestone#b6a78e';
  if (street) {
    orderReveal(q, r, spring, r, 0.164);
    for (const side of [-1, 1]) {
      const x = (r + 0.101) * side;
      q.lathe(stone, [[0.236, 0.214], [0.23, 0.36], [0.191, 0.47], [0.12, 0.58], [0, 0.59]], x, 0.112, 14);
      q.box(stone, x - 0.119, x + 0.119, 0.487, 1.993, -0.312, 0.157, true);
      q.box(stone, x - 0.15, x + 0.15, 1.992, 2.071, -0.324, 0.194, true);
    }
    for (const [x, size, mat] of [[1.93, 0.222, 'sash#3f5042'], [2.371, 0.135, '#9a5039'], [-1.454, 0.123, 'sash#395644']] as const) {
      q.lathe(mat, [[size * 0.66, 0.217], [size * 0.86, 0.22 + size * 1.24], [size, 0.22 + size * 1.27], [size, 0.22 + size * 1.46], [size * 0.85, 0.22 + size * 1.46]], x, 0.36, 16);
      q.lathe('#594535', [[0, 0.22 + size * 1.39], [size * 0.88, 0.22 + size * 1.39]], x, 0.36, 16);
    }
    q.limb('sash#625140', [1.73, 0.206, 0.029], [1.65, 1.73, 0.042], 0.057, 0.035);
    q.limb('sash#625140', [1.65, 1.73, 0.042], [1.83, 3.75, 0.061], 0.035, 0.028);
    q.limb('sash#625140', [1.83, 3.75, 0.061], [-1.41, 3.903, 0.065], 0.031, 0.013);
  } else {
    const rear = new Part();
    orderReveal(rear, r, spring, r, 0.125);
    q.add(rear, 0, 0, -length, Math.PI);
    // The photograph of the permission plaque reads in three lines.
    // Place it at the turn where a walker can stop and read it.
    q.on([-r, 0.41], [-r, -2.06], (wall) => {
      const text = 'sash#352f26';
      wall.box('limestone#d1c6ac', 0.031, 1.012, 1.164, 1.751, -0.015, 0.052, true);
      for (const y of [1.198, 1.715]) wall.flat(text, 0.066, 0.977, y, y + 0.008, 0.053);
      for (const x of [0.066, 0.969]) wall.flat(text, x, x + 0.008, 1.198, 1.721, 0.053);
      wall.text(text, 'Freiwillig', 0.521, 1.584, 0.086, 0.052, 0.002, 6.3, true);
      wall.text(text, 'bis auf Widerruf gestatteter', 0.521, 1.438, 0.045, 0.052, 0.002, 6.1, true);
      wall.text(text, 'Durchgang.', 0.521, 1.264, 0.091, 0.052, 0.002, 6.4, true);
    });
    q.on([-r, -2.46], [-r, -4.21], (wall) => {
      const paint = 'sash#31554c', trim = 'sash#254239';
      wall.box(paint, 0.16, 1.49, 0.24, 2.18, -0.02, 0.051, true);
      for (const x of [0.21, 0.828, 1.44]) wall.box(trim, x - 0.047, x + 0.047, 0.24, 2.18, 0.051, 0.079, true);
      for (const y of [0.32, 1.08, 2.04]) wall.box(trim, 0.17, 1.48, y, y + 0.089, 0.049, 0.085, true);
      wall.ball(iron, [0.76, 1.151, 0.109], 0.046, 10);
    });
  }
  const x = street ? -r : r, side = street ? 1 : -1, z = -length * 0.48;
  q.box(iron, x - 0.033, x + 0.033, 1.99, 2.253, z - 0.069, z + 0.069, true);
  q.limb(iron, [x, 2.175, z], [x + side * 0.23, 2.363, z], 0.028, 0.018);
  q.lathe(iron, [[0.148, 2.31], [0.145, 2.352], [0.053, 2.41], [0.016, 2.443]], x + side * 0.23, z, 10);
  q.ball('lamp#ffe6b6', [x + side * 0.23, 2.219, z], [0.096, 0.116, 0.096], 12);
}

export function lanePlants(index: number, way: ThroughWay) {
  const [[x, z], [u, v]] = way.path;
  const frame = new THREE.Matrix4().makeRotationY(Math.atan2(x - u, z - v)).setPosition(x, 0, z);
  const plants = new Ivy();
  for (let i = 0; i < 24; i++) {
    const t = i / 23;
    plants.wall(frame, 1.74 + 0.13 * Math.sin(11 * t), 0.68 + t * 3.13, 0.079, 0.57 + 0.23 * Math.cos(i), (i * 0.618) % 1);
    plants.wall(frame, 1.77 - 3.02 * t, 3.818 + 0.083 * Math.cos(15 * t), 0.12, 0.52 + 0.32 * t, (i * 0.718) % 1);
  }
  for (const [a, y, h] of [[1.93, 0.943, 0.526], [2.371, 0.61, 0.205], [-1.454, 0.64, 0.31]]) {
    const pos = new THREE.Vector3(a, y, 0.36).applyMatrix4(frame);
    plants.shrub(pos.x, y, pos.z, 0.59 * h, h, 0.5 + 0.23 * a, false);
  }
  const meshes = plants.meshes(index);
  for (const mesh of meshes) {
    mesh.name = 'blutgasse-plants';
    mesh.userData.seasons = ['spring', 'summer', 'autumn'];
  }
  return meshes;
}

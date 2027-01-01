import * as THREE from 'three';
import { Part, type V3 } from './heroes/iconicKit';
import { Ivy } from './landmarks/ruprechtskirche/ivy';
import type { ThroughWay } from './throughWays';

// Commons:Deutsches Haus Wien Innenhof stitched t/u 2009 PD. The two
// dark glazed walks face the Singerstraße entrance. The brackets carry
// them above the pavement, leaving the court free at eye level.
const timber = 'sash#373630', edge = 'sash#544d3d';
export function orderGallery(p: Part) {
  const q = new Part();
  const x = 252.28, z = -197.23, dx = 270.64 - x, dz = -197.87 - z;
  const l = Math.hypot(dx, dz), step = (l - 1.24) / 7;
  for (const y of [4.23, 7.76, 11.29]) {
    q.box(timber, 0, l, y, y + 0.23, -0.03, 1.31, true);
    q.box(edge, 0, l, y + 0.23, y + 0.305, 1.16, 1.39, true);
  }
  for (const a of [0.06, l - 0.06]) q.box(timber, a - 0.06, a + 0.06, 4.46, 11.29, -0.03, 1.28, true);
  for (let i = 0; i <= 7; i++) {
    const a = 0.62 + step * i;
    q.box(timber, a - 0.091, a + 0.091, 3.14, 4.23, 0, 0.25, true);
    q.limb(timber, [a, 3.27, 0.125], [a, 4.18, 1.14], 0.105, 0.086, 7);
    q.box(timber, a - 0.119, a + 0.119, 4.05, 4.23, 0, 1.26, true);
    if (i === 7) continue;
    const b = a + step;
    const middle = (a + b) / 2;
    q.pane({ x: middle, w: 1.26, lo: 0.91, hi: 2.78 }, 0.047, timber, 2, 3, 0.052, '#4b5752');
    q.box('limestone#c7c1af', middle - 0.715, middle + 0.715, 0.817, 0.928, 0, 0.195, true);
    for (const y of [4.535, 8.065]) {
      const mat = i === 3 && y > 7 ? 'warm#817965' : 'glass#747770';
      q.flat(mat, a, b, y, y + 3.225, 1.179);
      for (let j = 0; j <= 4; j++) {
        const u = a + j * step / 4, w = j % 4 ? 0.022 : 0.063;
        if (j < 4 || i === 6) q.box(timber, u - w, u + w, y, y + 3.225, 1.16, 1.255 + w, true);
      }
      for (const h of [0.51, 1.06, 1.61, 2.18, 2.71])
        q.box(timber, a, b, y + h, y + h + (h === 2.18 ? 0.112 : 0.038), 1.16, 1.249, true);
      q.box(edge, a, b, y, y + 0.19, 1.156, 1.287, true);
    }
  }
  for (const a of [0, l - 0.62]) q.box(timber, a, a + 0.62, 4.46, 11.29, 1.1, 1.27, true);
  p.add(q, x, 0, z, Math.atan2(-dz, dx));
}

// Looking into the long second court. The trellis follows the opposite
// cadastral wall. Keep it clear of the short link to Stephansplatz.
export function orderTrellis(p: Part) {
  p.on([310.12, -195.96], [282.97, -154.86], (q, length) => {
    const bays = 15, step = length / bays;
    for (let i = 2; i < bays - 2; i++) {
      const u = (i + 0.5) * step;
      q.pane({ x: u, w: 1.14, lo: 1.05, hi: 2.93 }, 0.061, timber, 2, 3, 0.049, '#44514b');
      q.box('limestone#c8bca6', u - 0.675, u + 0.675, 0.96, 1.052, 0, 0.19, true);
      q.limb(timber, [u - step / 2, 0.22, 0.152], [u - step / 2, 3.4, 0.213], 0.049, 0.022, 6);
    }
  });
}

// Commons:Deutschordenshaus Wien 2012 Durchgang 1 and 3. The climber
// covers the court link, not the portal at the end of Singerstraße.
// Woody growth remains against the plaster when the outer leaves fall.
export function courtIvy(p: Part, index: number, way: ThroughWay) {
  const evergreen = new Ivy(), shoots = new Ivy();
  let seed = 525;
  function chance() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function grow(x: number, z: number, yaw: number, root: number, height: number, spread: number, arch: boolean) {
    const frame = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 0, z);
    const trunk = new Part();
    let a: V3 = [root, 0.2, 0.062];
    for (let y = 0.49; y < height; y += 0.26) {
      const b: V3 = [root + 0.134 * Math.sin(0.9 * y + root), y, 0.08 + chance() * 0.026];
      trunk.limb('sash#584835', a, b, 0.047 - 0.028 * y / height, 0.045 - 0.028 * y / height, 6);
      a = b;
      const reach = y < 2.65 ? 0.24 : spread * Math.min(1, (y - 2.5) / 1.2) * (0.68 + chance() * 0.38);
      if (y > 2.85) for (const side of [-1, 1]) {
        const end: V3 = [b[0] + side * reach, y + 0.23, 0.062];
        if (y > 3.24 || !arch || Math.abs(end[0]) > 1.76)
          trunk.limb('sash#625239', b, end, 0.022, 0.008, 5);
      }
      for (let t = -reach; t <= reach; t += 0.29) {
        const u = b[0] + t + chance() * 0.161;
        if (arch && y < 3.56 && Math.abs(u) < 1.92) continue;
        if (!arch && y < 3.4 && Math.abs(u - root) > 0.71) continue;
        if (chance() < 0.18 + Math.abs(t / reach) * 0.13) continue;
        const outer = chance() > 0.6;
        (outer ? shoots : evergreen).wall(frame, u, y + chance() * 0.23, (outer ? 0.17 : 0.07) + 0.05 * chance(), 0.63 + chance() * 0.53, chance());
      }
    }
    p.add(trunk, x, 0, z, yaw);
  }
  const [[x, z], [u, v]] = way.path;
  const yaw = Math.atan2(x - u, z - v);
  grow(x, z, yaw, -2.09, 6.92, 2.84, true);
  grow(x, z, yaw, 2.05, 4.85, 1.83, true);
  grow(u, v, yaw + Math.PI, 2.16, 5.75, 3.34, true);
  const dx = 282.97 - 310.12, dz = -154.86 + 195.96;
  for (let i = 3; i < 13; i++)
    grow(310.12, -195.96, Math.atan2(-dz, dx), Math.hypot(dx, dz) * i / 15, 3.71 + chance() * 1.56, 1.86, false);
  const veil = shoots.meshes(index);
  for (const mesh of veil) mesh.userData.seasons = ['spring', 'summer', 'autumn'];
  const meshes = [...evergreen.meshes(index), ...veil];
  for (const mesh of meshes) mesh.name = 'deutschordenshaus-ivy';
  return meshes;
}

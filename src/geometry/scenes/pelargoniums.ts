import * as THREE from 'three';
import { setShapes } from '../../render/detail';
import { mark } from '../../render/shading';
import { gardenPoint } from '../elisabethPlan';
import { Petals } from '../flowerbeds';
import { instanced, type P3, type Xf } from '../kit';
import { rng } from '../life/kit';
import type { StatueRecord } from '../statues';
import { groundHeight } from '../terrain';

// Measurements in metres, before the small variation between plants.
// Five-petalled florets grow in umbels on a bare stalk above the round leaves.
export function pelargonium(fine: boolean) {
  const p = new Petals(),
    R = rng(1907),
    green = '#50682c';
  for (let k = 0; k < 3; k++) {
    const a = k * 2.4,
      x = 0.048 * Math.sin(a),
      z = 0.048 * Math.cos(a),
      h = 0.115 + R() * 0.063;
    const tip: P3 = [x, h, z],
      head: P3 = [x * 1.25, h + 0.065, z * 1.25];
    p.stem([0, -0.012, 0], tip, 0.0043, green);
    p.stem(tip, head, 0.0023, '#819637');
    for (let i = 0; i < (fine ? 8 : 4); i++) {
      const b = i * 2.4 + a,
        f = 0.24 + 0.66 * R(),
        radius = 0.033 + R() * 0.037;
      const base: P3 = [x * f, h * f, z * f],
        end: P3 = [base[0] + Math.sin(b) * radius, base[1] + 0.03, base[2] + Math.cos(b) * radius];
      p.stem(base, end, 0.0019, green);
      if (!fine) {
        p.leaf(end, b, 0.064, 0.068, 0.039, 0.047, green, '#698138', 2);
        continue;
      }
      const size = 0.021 + 0.014 * R();
      const edge = (j: number): P3 => {
        const t = (j * Math.PI) / 7,
          d = size * (j % 2 ? 0.85 : 1);
        return [end[0] + Math.sin(b + t) * d, end[1] + 0.008 * Math.cos(t) - 0.003 * (j % 2), end[2] + Math.cos(b + t) * d];
      };
      for (let j = 0; j < 14; j++)
        p.tri(end, edge(j), edge(j + 1), [-0.3 * Math.sin(b), 1, -0.3 * Math.cos(b)], ['#475726', '#637835', '#72893e']);
    }
    for (let i = 0; i < (fine ? 13 : 4); i++) {
      const b = i * 2.4,
        y = 1 - i / (fine ? 15 : 5),
        r = Math.sqrt(1 - y * y),
        n: P3 = [r * Math.sin(b), y, r * Math.cos(b)];
      const bud: P3 = [head[0] + 0.035 * n[0], head[1] + 0.032 * y, head[2] + 0.035 * n[2]];
      p.stem(head, bud, 0.0012, '#899038');
      p.blossom(bud, n, fine ? 0.012 + R() * 0.005 : 0.024, '#9d253e', k === 2 ? '#ffacb1' : '#f25c74', '#ffc897', fine ? 5 : 3);
    }
  }
  return p.done();
}

export function plantTerrace(group: THREE.Group, statues: StatueRecord[]) {
  const spots: Xf[] = [],
    R = rng(680);
  const put = (x: number, y: number, z: number, s: number) => spots.push([x, y, z, R() * 6.28, s * (0.94 + 0.1 * R())]);
  // Work from the same raised records as the stone. The sculptor's soil is
  // 1.09 m above each foot, with low bedding and trailers already in place.
  for (const b of statues)
    if (b.id === 'elisabeth-blumenschale') {
      for (let j = 0; j < 7; j++) {
        const a = j * 2.4,
          d = 0.27 * Math.sqrt(j / 6);
        put(b.x + Math.sin(a) * d, (b.y ?? 0.2) + 1.092, b.z + Math.cos(a) * d, 0.91);
      }
    }
  for (const side of [-1, 1])
    for (const end of [-1, 1]) {
      const [x, z] = gardenPoint(side * 12.36, end * 5.42);
      for (let i = 0; i < 11; i++) {
        const a = (2 * Math.PI * i) / 11;
        put(x + 0.367 * Math.sin(a), groundHeight(x, z) + 0.94, z + 0.367 * Math.cos(a), 0.86);
      }
      const y = groundHeight(...gardenPoint(side * 13.98, end * 5.03)) + 0.345;
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 20; i++) {
          const [px, pz] = gardenPoint(side * 13.98 + (j - 1) * 0.274 + 0.05 * (R() - 0.5), end * (2.48 + 0.26 * i + 0.11 * (j % 2)));
          put(px, y, pz, 1.02);
        }
    }
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.84, side: THREE.DoubleSide });
  mark(mat, 'G_CLEAN');
  const plants = instanced(group, pelargonium(true), mat, spots, true, 'Pelargonien')!;
  const mid = pelargonium(false);
  setShapes(plants, plants.geometry, mid, 12, mid, mid, 15);
  return (season: string) => {
    plants.userData.off = season === 'winter';
    plants.visible = !plants.userData.off;
  };
}

import * as THREE from 'three';
import { setShapes } from '../../render/detail';
import { mark } from '../../render/shading';
import { gardenPoint } from '../elisabethPlan';
import { Petals } from '../flowerbeds';
import { instanced, Kit, type P3, type Xf } from '../kit';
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
    for (let i = 0; i < (fine ? 5 : 4); i++) {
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
      p.roundLeaf(end, b, 0.026 + R() * 0.012, 0.16 + R() * 0.4, 0.57 + 0.64 * f);
    }
    for (let i = 0; i < (fine ? 8 : 4); i++) {
      const b = i * 2.4,
        y = 1 - i / (fine ? 9 : 5),
        r = Math.sqrt(1 - y * y),
        n: P3 = [r * Math.sin(b), y, r * Math.cos(b)];
      const bud: P3 = [head[0] + 0.035 * n[0], head[1] + 0.032 * y, head[2] + 0.035 * n[2]];
      p.stem(head, bud, 0.0012, '#899038');
      if (fine) p.floret(bud, n, 0.013 + 0.006 * R(), '#98304c', k === 2 ? '#ffacc1' : '#f25c74', 0.64 + 0.39 * R());
      else p.blossom(bud, n, 0.024, '#9d253e', k === 2 ? '#ffacb1' : '#f25c74', '#ffc897', 3);
    }
  }
  return p.done();
}

// The low bedding and the trailing shoots in reference/photos/elisabeth/2.jpg
// share the stone bowl's origin. No foliage is baked into its marble.
export function bowlPlants(fine: boolean) {
  const p = new Petals(),
    R = rng(45795);
  for (let i = 0; i < 48; i++) {
    const a = i * 2.4,
      r = 0.347 * Math.sqrt(i / 48);
    const at = (radius: number, y: number): P3 => [radius * Math.sin(a), y, radius * Math.cos(a)];
    const base = at(r, 1.092),
      top = at(r + 0.019, 1.153 + R() * 0.058);
    p.stem(base, top, 0.003, '#465326');
    for (let j = 0; j < (fine ? 5 : 2); j++) {
      const t = a + j * 2.4;
      const foot: P3 = [base[0], 1.11 + j * 0.009, base[2]];
      const end: P3 = [foot[0] + Math.sin(t) * 0.042, foot[1] + 0.028, foot[2] + Math.cos(t) * 0.042];
      if (fine) {
        p.stem(foot, end, 0.0016, '#465326');
        p.roundLeaf(end, t, 0.027 + 0.013 * R(), 0.23 + R() * 0.34, 0.58 + 0.13 * j);
      } else p.leaf(foot, t, 0.109, 0.092, 0.07, 0.036, '#354527', '#688038', 2);
    }
    if (i % 3 === 0) continue;
    const n: P3 = [Math.sin(a), 1.24, Math.cos(a)],
      rim = ['#ffd3d3', '#fff2dc', '#ef969c'][i % 3];
    if (fine) p.floret(top, n, 0.016 + R() * 0.013, '#af5e52', rim, 0.36 + 0.69 * R());
    else p.blossom(top, n, 0.024, '#ae5d57', rim, '#eaae62');
  }
  if (fine)
    for (let i = 0; i < 10; i++) {
      const a = i * 2.4 + 0.16 * R(),
        at = (r: number, h: number): P3 => [r * Math.sin(a), h, r * Math.cos(a)];
      let prev = at(0.29, 1.09);
      for (let j = 0; j < 8; j++) {
        const t = j / 7,
          end = at(0.37 + 0.16 * Math.sin(t * 1.8), 1.17 + 0.026 * Math.sin(t * 4) - 0.14 * t * t * t);
        p.stem(prev, end, 0.0025, '#435126');
        p.roundLeaf(end, a + (j % 2 ? 1 : -1) * 0.84, 0.025 + 0.011 * R(), 0.44 - t * 1.04, 0.65 + 0.41 * R());
        prev = end;
      }
    }
  return p.done();
}

export function plantTerrace(group: THREE.Group, statues: StatueRecord[]) {
  const bowls: Xf[] = [],
    spots: Xf[] = [],
    R = rng(680);
  const put = (x: number, y: number, z: number, s: number) => spots.push([x, y, z, R() * 6.28, s * (0.94 + 0.1 * R())]);
  // The stone and planting share the same raised records. Set the soil
  // 1.09 m above each plinth foot.
  for (const b of statues)
    if (b.id === 'elisabeth-blumenschale') {
      bowls.push([b.x, b.y ?? 0.2, b.z, 0.43 * bowls.length]);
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
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.58, side: THREE.DoubleSide });
  mark(mat, 'G_CLEAN');
  const plants = instanced(group, pelargonium(true), mat, spots, true, 'Pelargonien')!;
  const mid = pelargonium(false);
  setShapes(plants, plants.geometry, mid, 12, mid, mid, 15);
  const low = instanced(group, bowlPlants(true), mat, bowls, true, 'Schalenpflanzen');
  if (low) {
    const far = bowlPlants(false);
    setShapes(low, low.geometry, far, 11, far, far, 10);
    const soil = new Kit().cyl(0.384, 0.372, 0.025, '#432f20', 0, 1.08, 0);
    instanced(group, soil.shape(), mat, bowls, false, 'Blumenerde');
  }
  return (season: string) => {
    if (low) {
      low.userData.off = season === 'winter';
      low.visible = !low.userData.off;
    }
    plants.userData.off = season === 'winter';
    plants.visible = !plants.userData.off;
  };
}

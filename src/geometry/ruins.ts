import * as THREE from 'three';
import earcut from 'earcut';
import type { Pt2 } from '../types';
import { brickworkTex, rubbleTex, sedumTex, type SurfaceTex } from './streetTextures';

// Remains in the Michaelerplatz excavation, traced from the aerial photo (reference/streets/ortho/michaelerplatz-pit-lb.jpg,
// 39.5 px a metre at 1069 x 1500), heights and masonry after reference/streets/michaelerplatz/1-5.jpg.
const at = (px: number, py: number): Pt2 => [-265.1 + px / 39.5, -227.7 + py / 39.5];

interface Wall {
  h: number;
  brick?: boolean;
  px: number[];
  hole?: number[];
}
const WALLS: Wall[] = [
  { h: 0.95, brick: true, px: [215, 120, 272, 106, 335, 162, 400, 232, 470, 290, 592, 365, 566, 412, 530, 380, 440, 308, 380, 262, 290, 165, 232, 140] },
  { h: 0.8, px: [372, 192, 410, 162, 428, 186, 398, 224] },
  { h: 0.7, px: [438, 258, 456, 232, 476, 217, 495, 246, 466, 274] },
  { h: 1.15, px: [562, 376, 590, 362, 604, 345, 626, 360, 633, 395, 615, 430, 586, 436, 562, 412] },
  { h: 0.9, brick: true, px: [533, 386, 568, 416, 520, 490, 432, 597, 403, 570, 430, 525, 470, 480] },
  { h: 0.55, px: [463, 546, 495, 514, 524, 545, 491, 577], hole: [476, 546, 494, 528, 508, 544, 490, 560] },
  { h: 0.6, px: [370, 262, 412, 281, 355, 372, 333, 345, 350, 300] },
  { h: 0.25, px: [436, 112, 480, 115, 548, 145, 512, 179] },
  { h: 0.5, px: [428, 638, 480, 590, 622, 507, 637, 520, 560, 572, 500, 602, 440, 668] },
  { h: 0.5, px: [442, 684, 500, 632, 572, 584, 589, 601, 540, 642, 458, 716] },
  { h: 0.35, px: [612, 688, 630, 684, 660, 762, 690, 826, 721, 902, 703, 908, 676, 832, 642, 768] },
  { h: 0.45, px: [603, 832, 700, 806, 713, 788, 740, 785, 749, 812, 690, 826, 613, 849] },
  { h: 0.5, px: [545, 973, 660, 926, 747, 890, 749, 863, 766, 862, 776, 904, 735, 916, 640, 952, 553, 993] },
  { h: 0.3, px: [499, 842, 514, 840, 577, 965, 562, 970] },
  { h: 0.4, px: [564, 1022, 640, 994, 692, 974, 672, 993, 570, 1041] },
  { h: 1.35, px: [736, 940, 800, 1060, 871, 1226, 871, 1240, 801, 1298, 768, 1215, 745, 1150, 725, 1130, 650, 1150, 610, 1186, 583, 1086, 660, 1010] },
  { h: 0.7, px: [630, 1212, 720, 1180, 757, 1214, 710, 1233, 690, 1213, 636, 1233] },
  { h: 0.7, px: [653, 1284, 764, 1229, 792, 1290, 776, 1288, 750, 1256, 664, 1301] },
  { h: 0.7, brick: true, px: [851, 812, 881, 890, 852, 1060, 841, 1132, 829, 1118, 800, 1070, 808, 1000, 834, 890], hole: [850, 896, 868, 896, 832, 1060, 817, 1058] },
];
const CELLARS = [
  [441, 309, 533, 386, 425, 522, 345, 376],
  [320, 210, 378, 262, 332, 312, 292, 218],
];
const DEEP = 2.2;

const ring = (px: number[]): Pt2[] => {
  const r: Pt2[] = [];
  for (let i = 0; i < px.length; i += 2) r.push(at(px[i], px[i + 1]));
  return r;
};
const area = (r: Pt2[]) => r.reduce((s, [x, z], i) => s + x * r[(i + 1) % r.length][1] - r[(i + 1) % r.length][0] * z, 0) / 2;
const wind = (r: Pt2[], sign: number) => (Math.sign(area(r)) === sign ? r : [...r].reverse());

class Faces {
  pos: number[] = [];
  uv: number[] = [];
  constructor(private tile: number) {}
  tri(a: number[], b: number[], c: number[], uv: number[][]) {
    this.pos.push(...a, ...b, ...c);
    for (const [u, v] of uv) this.uv.push(u / this.tile, v / this.tile);
  }
  /** Horizontal face; height by corner number. */
  lid(outer: Pt2[], holes: Pt2[][], y: (i: number) => number) {
    const all = [outer, ...holes].flat();
    const starts: number[] = [];
    let n = outer.length;
    for (const h of holes) {
      starts.push(n);
      n += h.length;
    }
    const idx = earcut(all.flat(), starts, 2);
    for (let i = 0; i < idx.length; i += 3) {
      let [a, b, c] = [idx[i], idx[i + 1], idx[i + 2]];
      if (area([all[a], all[b], all[c]]) > 0) [b, c] = [c, b];
      const p = (k: number) => [all[k][0], y(k), all[k][1]];
      this.tri(p(a), p(b), p(c), [all[a], all[b], all[c]]);
    }
  }
  /** Upright faces along a ring, seen from outside when it is wound with positive area. */
  sides(r: Pt2[], low: number, top: (i: number) => number) {
    let u = 0;
    r.forEach((a, i) => {
      const j = (i + 1) % r.length;
      const b = r[j];
      const v = u + Math.hypot(b[0] - a[0], b[1] - a[1]);
      const A = [a[0], low, a[1]], B = [b[0], low, b[1]], C = [b[0], top(j), b[1]], D = [a[0], top(i), a[1]];
      this.tri(A, C, B, [[u, low], [v, C[1]], [v, low]]);
      this.tri(A, D, C, [[u, low], [u, D[1]], [v, C[1]]]);
      u = v;
    });
  }
  mesh(map: SurfaceTex): THREE.Mesh {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: map.tex, roughness: 0.95 }));
    m.castShadow = m.receiveShadow = true;
    return m;
  }
}

export function buildRuins(pit: Pt2[], floorY: number): THREE.Group {
  const g = new THREE.Group();
  const sedum = sedumTex(), stones = rubbleTex(), bricks = brickworkTex();
  const floor = new Faces(sedum.metres), rubble = new Faces(stones.metres), brick = new Faces(bricks.metres);
  const cellars = CELLARS.map(ring);
  floor.lid(pit, cellars, () => floorY);
  for (const c of cellars) {
    brick.sides(wind(c, -1), floorY - DEEP, () => floorY + 0.02);
    rubble.lid(c, [], () => floorY - DEEP);
  }
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (const w of WALLS) {
    const f = w.brick ? brick : rubble;
    const broken = (px: number[], sign: number) => {
      const r = ring(px), out: Pt2[] = [];
      r.forEach((a, i) => {
        const b = r[(i + 1) % r.length];
        const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.3));
        for (let k = 0; k < n; k++) out.push([a[0] + ((b[0] - a[0]) * k) / n + (rnd() - 0.5) * 0.09, a[1] + ((b[1] - a[1]) * k) / n + (rnd() - 0.5) * 0.09]);
      });
      return wind(out, sign);
    };
    const outer = broken(w.px, 1), hole = w.hole && broken(w.hole, -1);
    const tops = Array.from({ length: outer.length + (hole?.length ?? 0) }, () => floorY + w.h + (rnd() - 0.5) * 0.13);
    f.lid(outer, hole ? [hole] : [], (i) => tops[i]);
    f.sides(outer, floorY - 0.05, (i) => tops[i]);
    if (hole) f.sides(hole, floorY - 0.05, (i) => tops[outer.length + i]);
  }
  g.add(floor.mesh(sedum), rubble.mesh(stones), brick.mesh(bricks));
  return g;
}

/** White cover over the canal: a vault with ribs along it. */
export function ribbedCover(length: number): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(0.8, 0.8, length, 96, 1, true, 0, Math.PI);
  const p = geo.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getX(i), p.getZ(i));
    const k = 1 - 0.035 * Math.abs(Math.sin(a * 12));
    p.setX(i, p.getX(i) * k);
    p.setZ(i, p.getZ(i) * k);
  }
  geo.computeVertexNormals();
  return geo;
}

import * as THREE from 'three';
import type { Pt2 } from '../types';
import type { Bed } from './flowerbeds';
import { Kit, still } from './kit';
import { rng } from './life/kit';
import { outlines, raised, rootLevel, trunks } from './michaelerplatzPlan';

// At Vienna 2025 283 and 285 (8 Dec, Wikimedia Commons). The seat comes
// just below the knee, its width a little less than its height. The poles
// start deep in the soil and run past the ties by a hand's breadth.
function supports(kit: Kit, row: Pt2[], y: number, seed: number) {
  const R = rng(seed);
  for (const [x, z] of row) {
    const start = R() * 6.28,
      h = y + 1.94 + 0.16 * R();
    for (let k = 0; k < 3; k++) {
      const a = start + k * 2.094 + 0.08 * R(),
        dx = Math.sin(a),
        dz = Math.cos(a);
      const r = 0.69 + 0.14 * R(),
        b = h + 0.14 + 0.08 * R();
      const t = 0.082 + 0.025 * R();
      kit.bar([x + dx * r, y - 0.13, z + dz * r], [x + dx * 0.083, b, z + dz * 0.083], t, ['#a08364', '#95785a', '#b29b7c'][k]);
      // A dark weather check follows the grain on the outside of the pole.
      const point = (s: number): [number, number, number] => {
        const w = r * (1 - s) + 0.083 * s + t * 0.51;
        return [x + dx * w, y - 0.13 + (b - y + 0.13) * s, z + dz * w];
      };
      kit.bar(point(0.15 + 0.3 * R()), point(0.59 + 0.3 * R()), 0.006, '#67513c');
    }
    for (let j = 0; j < 3; j++) {
      const h0 = h - j * 0.037;
      const band = Array.from({ length: 12 }, (_, k): [number, number, number] => {
        const a = start + (k * Math.PI) / 6,
          r = 0.168 + 0.022 * Math.cos(3 * (a - start)) + 0.009 * j;
        return [x + r * Math.sin(a), h0 + 0.02 * Math.sin(a + 1.4 * j), z + r * Math.cos(a)];
      });
      kit.tube(band, 0.026, j === 1 ? '#2e5358' : '#3f7062', true, 5);
      if (!j) kit.bar(band[0], [band[0][0] + 0.06, h - 0.27, band[0][2] - 0.04], 0.024, '#33675f');
    }
  }
}

// Mica and pale feldspar on the flamed faces. One repeat is 84 cm.
// Mipmaps keep the grains from sparkling when the viewer turns.
function granite() {
  const R = rng(558),
    pixels = new Uint8Array(256 * 256 * 4);
  for (let i = 0; i < pixels.length; i += 4) {
    const n = R(),
      v = n < 0.095 ? 54 + R() * 48 : n > 0.84 ? 191 + R() * 46 : 125 + R() * 60;
    pixels.set([v, v + 2, v + 4, 255], i);
  }
  const map = new THREE.DataTexture(pixels, 256, 256);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.magFilter = THREE.LinearFilter;
  map.generateMipmaps = map.needsUpdate = true;
  return new THREE.MeshStandardMaterial({ map, roughness: 0.87, vertexColors: true, side: THREE.DoubleSide });
}

function coping(ring: Pt2[], seed: number) {
  const R = rng(seed),
    pos: number[] = [],
    uv: number[] = [],
    col: number[] = [],
    index: number[] = [];
  const path = new THREE.CatmullRomCurve3(
    ring.map(([x, z]) => new THREE.Vector3(x, 0, z)),
    true,
  );
  path.arcLengthDivisions = ring.length * 10;
  const length = path.getLength(),
    blocks = Math.round(length / 1.22);
  const sign = Math.sign(THREE.ShapeUtils.area(ring.map(([x, z]) => new THREE.Vector2(x, z))));
  // A darker, slightly recessed foot, a rounded front and back arris.
  const profile = [
    [0.032, 0.21, 0.38],
    [0.032, 0.313, 0.57],
    [0.008, 0.325, 0.77],
    [0, 0.338, 0.84],
    [0, 0.688, 0.96],
    [0.004, 0.705, 1],
    [0.015, 0.716, 1],
    [0.032, 0.72, 1],
    [0.37, 0.72, 1],
    [0.39, 0.715, 1],
    [0.4, 0.698, 0.95],
    [0.4, 0.48, 0.64],
  ];
  for (let i = 0; i < blocks; i++) {
    const tone = 0.88 + 0.18 * R(),
      rise = 0.003 * (R() - 0.5);
    const steps = 10;
    for (let j = 0; j <= steps; j++) {
      // A shallow V between blocks, dark at the bottom. Adjacent blocks
      // share their last section so no light shows through the joint.
      const f = Math.min(j, steps - j),
        s = f === 0 ? 0 : f === 1 ? 0.004 : f === 2 ? 0.012 : (f - 2) / 6;
      const u = (i + (j <= steps / 2 ? s : 1 - s)) / blocks;
      const p = path.getPointAt(u),
        t = path.getTangentAt(u);
      const seam = f === 0 ? 0.012 : f === 1 ? 0.005 : 0;
      for (let k = 0; k < profile.length; k++) {
        const [w, y, g] = profile[k],
          d = w + seam * (w < 0.2 ? 1 : -1),
          v = pos.length / 3;
        pos.push(p.x - sign * t.z * d, y + (f ? rise : 0) - seam * Number(y > 0.65), p.z + sign * t.x * d);
        uv.push((u * length) / 0.84, (w + y * (w < 0.2 ? 1 : -1) + (w < 0.2 ? 0 : 1.44)) / 0.84);
        const gain = tone * g * (f === 0 ? 0.22 : f === 1 ? 0.62 : 1);
        col.push(gain, gain, gain);
        if (j && k) {
          const a = v - profile.length;
          index.push(a - 1, a, v, v, v - 1, a - 1);
        }
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

export function michaelerplatzBeds(group: THREE.Group, mine: (x: number, z: number) => boolean): Bed[] {
  const beds: Bed[] = [],
    kit = new Kit();
  let mat: THREE.MeshStandardMaterial | undefined;
  outlines.forEach((outer, i) => {
    if (!mine(...trunks[i][0])) return;
    const y = rootLevel(i);
    // Finish the soil inside the stone. A chord across the concave
    // portion of the clover must never project through the front face.
    const sign = Math.sign(THREE.ShapeUtils.area(outer.map(([x, z]) => new THREE.Vector2(x, z))));
    const inset = raised(i)
      ? outer.map(([x, z], k): Pt2 => {
          const a = outer[(k + outer.length - 1) % outer.length],
            b = outer[(k + 1) % outer.length];
          const dx = b[0] - a[0],
            dz = b[1] - a[1],
            f = (sign * 0.19) / Math.hypot(dx, dz);
          return [x - dz * f, z + dx * f];
        })
      : outer;
    beds.push({ outer: inset, holes: [], shrubs: false, y, wild: raised(i) ? 0.21 : 0.095 });
    supports(kit, trunks[i], y, 227 + i);
    if (!raised(i)) return;
    const m = new THREE.Mesh(coping(outer, 131 + i), (mat ??= granite()));
    m.name = 'Michaelerplatz granite';
    m.castShadow = m.receiveShadow = true;
    group.add(m);
  });
  if (!kit.empty) still(group, kit, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 }));
  return beds;
}

import * as T from 'three';
import { Batch, offset, pigment, random, shape, V } from './kit';
import { sprig } from './sprig';
import { veins } from './pattern';
import wing from './butterfly.json';

// Share an entire branched shoot per instance. Alternating
// internodes, paired pinnae and rosettes have different growth habits.
type Species = 'fig' | 'calathea' | 'caryota' | 'dracaena';
export function shoot(kind: Species, pairs = 10) {
  const p: number[] = [],
    uv: number[] = [],
    rgb: number[] = [],
    idx: number[] = [],
    R = random(947 + kind.length);
  const point = (v: T.Vector3, u: number, t: number, c: T.Color) => {
    p.push(v.x, v.y, v.z);
    uv.push(u, t);
    rgb.push(c.r, c.g, c.b);
  };
  const wood = new T.Color(0x575842);
  function stem(a: T.Vector3, b: T.Vector3, r: number) {
    const start = p.length / 3;
    const q = new T.Quaternion().setFromUnitVectors(new V(0, 1, 0), b.clone().sub(a).normalize());
    for (let i = 0; i < 3; i++) {
      const d = offset(new V(), (i * Math.PI * 2) / 3, r, 0).applyQuaternion(q);
      point(a.clone().add(d), 0.5, 0.33, wood);
      point(b.clone().addScaledVector(d, 0.72), 0.5, 0.38, wood);
      const j = start + 2 * i,
        k = start + ((2 * i + 2) % 6);
      idx.push(j, j + 1, k, k, j + 1, k + 1);
    }
  }
  function blade(a: T.Vector3, yaw: number, lift: number, l: number, w: number, col: number) {
    const q = new T.Quaternion().setFromEuler(new T.Euler(-lift, yaw, 0.82 * R() - 0.41, 'YXZ'));
    if (kind === 'fig') {
      // Two changes of tangent. The tip of an outward twig can see
      // most of the vault, whereas the fork is shaded by the whole crown.
      const reach = Math.min(1, Math.hypot(a.x, a.z) * 3.1 + a.y * 0.45);
      const tint = new T.Color(R() < 0.055 ? 0x82904d : col).multiplyScalar(
        (0.21 + 0.84 * reach ** 2) * (0.65 + 0.65 * R()),
      );
      const bend = 0.15 + 0.34 * R(),
        twist = 0.31 * R() - 0.155;
      const segments = pairs === 3 ? 3 : 5;
      for (let i = 0; i <= segments; i++) {
        const t = i / segments,
          base = p.length / 3;
        for (const side of [-1, 1]) {
          const v = new V(side * w * 0.5, l * t * (twist * side - bend * t), l * t).applyQuaternion(q).add(a);
          point(v, 0.5 + side * 0.5, t, tint.clone().multiplyScalar(0.48 + 0.71 * t));
        }
        if (i) idx.push(base - 2, base, base + 1, base - 2, base + 1, base - 1);
      }
      return;
    }
    const color = new T.Color(R() < 0.052 ? 0x7b873c : col).multiplyScalar(0.45 + 0.68 * R());
    const curl = kind === 'dracaena' ? 0.74 : 0.19 + R() * 0.28;
    const fan = kind === 'caryota',
      N = kind === 'dracaena' ? 8 : kind === 'calathea' ? 7 : 4;
    let old = 0;
    for (let i = 0; i <= N; i++) {
      const t = i / N,
        j = p.length / 3;
      const width = (fan ? Math.pow(t, 0.74) : Math.pow(Math.sin(Math.PI * t), 0.59)) * w * 0.5;
      const tips = i === 0 || (!fan && i === N);
      for (let u = tips ? 0 : -1; u <= (tips ? 0 : 1); u++) {
        const x = u * width * (0.94 + 0.12 * R());
        const v = new V(
          x,
          Math.abs(x) * (0.21 + 0.17 * t) - curl * l * t * t * t,
          l * t - (fan && i === N ? 0.034 * R() : 0),
        )
          .applyQuaternion(q)
          .add(a);
        point(v, 0.5 + u * 0.5, t, color.clone().multiplyScalar(0.48 + 0.52 * t + (u === 0 ? 0.08 : 0)));
      }
      if (!i) {
        old = j;
        continue;
      }
      if (i === 1) idx.push(old, j, j + 1, old, j + 1, j + 2);
      else if (tips) idx.push(old, j, old + 1, old + 1, j, old + 2);
      else for (let k = 0; k < 2; k++) idx.push(old + k, j + k, j + k + 1, old + k, j + k + 1, old + k + 1);
      old = j;
    }
  }
  const o = new V();
  if (kind === 'fig') {
    const top = new V(0.06, 1, 0.04);
    stem(o, top, 0.005);
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4,
        b = o.clone().lerp(top, 0.18 + 0.111 * i),
        tip = offset(b, a, 0.36 - 0.025 * i, 0.22);
      stem(b, tip, 0.0023);
      for (let j = 0; j < pairs; j++)
        blade(
          b.clone().lerp(tip, 0.11 + j * (0.88 / (pairs - 1))),
          a + (j % 2 ? 1 : -1) * (0.52 + 0.89 * R()),
          R() * 0.96 - 0.17,
          0.119 + 0.152 * R(),
          0.113 + 0.092 * R(),
          i > 4 ? 0x608245 : 0x466632,
        );
    }
  } else if (kind === 'caryota') {
    const end = new V(0, 0.31, 1.58);
    stem(o, end, 0.019);
    for (let i = 0; i < 8; i++)
      for (const s of [-1, 1]) {
        const a = o.clone().lerp(end, 0.16 + 0.11 * i),
          b = offset(a, s * 1.07, 0.62 - 0.045 * i, 0.05 - 0.02 * i);
        stem(a, b, 0.006);
        for (let j = 0; j < 7; j++)
          blade(
            a.clone().lerp(b, (j + 1) / 7),
            s * (j % 2 ? 0.34 : 1.96),
            0.22 - 0.62 * R(),
            0.23 + 0.1 * R(),
            0.196,
            0x708c55,
          );
      }
  } else {
    const cane = kind === 'dracaena';
    const top = new V(0, cane ? 0.79 : 0, 0);
    if (cane) stem(o, top, 0.043);
    const n = cane ? 23 : 10;
    for (let i = 0; i < n; i++) {
      const a = i * 2.4,
        t = i / n,
        start = offset(top, a, cane ? 0.018 : 0.13 * (1 - t), cane ? 0.28 * t : 0.12 + 0.28 * t);
      stem(cane ? top : o, start, 0.006);
      blade(
        start,
        a,
        0.08 + 1.38 * t,
        cane ? 0.71 - 0.18 * t : 0.27 + 0.32 * R(),
        cane ? 0.118 : 0.146 + 0.194 * R(),
        cane ? 0x788c59 : 0x6b9858,
      );
    }
  }
  return shape(p, idx, uv, rgb);
}

export async function understory(group: T.Group, checkpoint: () => Promise<void>) {
  const beds = new Map<number, Batch>(),
    R = random(5812),
    shadow = new Batch();
  const species: Species[] = ['calathea', 'fig', 'dracaena', 'caryota'];
  const maps = new Map<Species, T.MeshStandardMaterial>(),
    models = new Map<Species, T.BufferGeometry>();
  for (const k of species) {
    const lamina = k === 'fig' ? await sprig() : pigment(await veins(k), true);
    lamina.roughness = k === 'calathea' ? 0.52 : k === 'dracaena' ? 0.59 : 0.55;
    if (k === 'fig') lamina.color.setRGB(0.82, 0.83, 1.26);
    else lamina.color.setRGB(0.58, 0.68, 1.1);
    maps.set(k, lamina);
    models.set(k, shoot(k, 7));
    await checkpoint();
  }
  function plant(k: Species, x: number, y: number, z: number, s: number, yaw = R() * 6.28) {
    const id = Math.floor((x + 69) / 5) * 4 + Math.floor((z + 10) / 4);
    let bed = beds.get(id);
    if (!bed) beds.set(id, (bed = new Batch()));
    const pos = new V(x, y, z),
      q = new T.Quaternion().setFromAxisAngle(new V(0, 1, 0), yaw);
    const radius = k === 'fig' ? Math.min(1.35, s) : s;
    if (k === 'fig' && z > -8.25 && z < 1.21)
      q.multiply(new T.Quaternion().setFromEuler(new T.Euler(0.21 * Math.sin(yaw * 7), 0, 0.19 * Math.cos(x * 72))));
    bed.put(
      k,
      () => models.get(k)!,
      maps.get(k)!,
      pos,
      new V(radius, s * (0.88 + 0.22 * R()), radius),
      q,
      0xffffff,
      0.72 + 0.48 * R(),
    );
    if (k !== 'caryota') {
      const h = s * (k === 'fig' ? 0.62 : k === 'dracaena' ? 0.87 : 0.35);
      shadow.ball(offset(pos, 0, 0, h), 0.28 * radius, 0.56 * h, 0.29 * radius, 0xffffff);
    }
  }
  const line = new T.CatmullRomCurve3(
    wing.loop.slice(0, -1).map(([x, z]) => new V(x, 0, z)),
    true,
  ).getPoints(170);
  const sites: T.Vector3[] = [];
  for (let i = 0; i < 1600 && sites.length < 315; i++) {
    const x = -67.6 + 33.7 * R(),
      z = -8.77 + 10.39 * R();
    if ((x < -64.3 && z > -4.6) || (z < -7.42 && x > -62 && x < -39) || (x > -59 && x < -44.2 && z > -5.52 && z < -1.8))
      continue;
    if (wing.fruit.some(([a, , b]) => (x - a) ** 2 + (z - b) ** 2 < 0.28)) continue;
    const d = new V(x, 0, z);
    if (sites.some((p) => p.distanceToSquared(d) < 0.16) || line.some((p) => p.distanceToSquared(d) < 1.37)) continue;
    sites.push(d);
    plant('calathea', x, 0.885, z, 0.57 + 0.4 * R());
    if (i % 3 === 0 && z < 1.25 && z > -8.7 && !line.some((p) => p.distanceToSquared(d) < 2.1))
      plant('fig', x, 0.884, z, 0.85 + R() * 0.94);
  }
  // Tour 5, shrubs staggered in front of the basin, taller toward the back.
  for (const [x, z, h] of [
    [-45.3, -1.79, 1.84],
    [-44.81, -2.04, 2.31],
    [-44.33, -1.49, 1.49],
    [-45.86, -2.13, 2.06],
    [-44.02, -2.57, 2.69],
    [-37.21, -7.64, 1.93],
    [-36.58, -7.61, 1.47],
    [-38.15, -7.91, 2.2],
    [-57.6, -7.94, 3.6],
    [-58.21, -7.96, 3.21],
    [-58.63, -7.97, 3.9],
  ])
    plant('fig', x, 0.88, z, h);
  for (const [x, z] of [
    [-54, -1.35],
    [-56.1, -1.72],
    [-46.63, -1.9],
    [-37.83, -7.61],
    [-63.1, -3.7],
    [-41.7, -4.13],
  ])
    plant('dracaena', x, 0.882, z, 1.27 + R() * 0.58);
  // Fishtail palm, bipinnate fronds, ragged distal pinna margins.
  for (const [x, z] of [
    [-37.9, -7.32],
    [-45.61, -1.98],
    [-56.8, -1.34],
  ]) {
    const foot = new V(x, 0.884, z),
      top = new V(x + 0.39 * R() - 0.2, 3.79 + 1.18 * R(), z + 0.35 * R());
    shadow.rod(foot, top, 0.075, 0x79713c);
    const n = 8 + Math.floor(6 * R());
    for (let i = 0; i < n; i++) plant('caryota', top.x, top.y, top.z, 0.61 + 0.31 * R(), i * 2.4 + x);
  }
  // A second, staggered line of shrubs follows the soil side of the
  // gravel. The lowest leaves reach over the edging at ankle height.
  const litter = new Batch();
  for (let i = 0; i < line.length - 1; i++) {
    const a = line[i],
      b = line[i + 1],
      yaw = Math.atan2(b.x - a.x, b.z - a.z);
    for (const side of [-1, 1]) {
      const d = yaw + side * 1.571,
        root = offset(a, d, 1.18 + 0.17 * R(), 0.885);
      const { x, z } = root;
      if (
        x < -67.8 ||
        x > -33.7 ||
        z < -8.61 ||
        z > 1.65 ||
        (x < -64.3 && z > -4.6) ||
        (x > -61.4 && x < -41 && z < -7.4) ||
        (x > -58 && x < -47.8 && z > -5.5 && z < -2.1)
      )
        continue;
      if (
        wing.fruit.some(([u, , v]) => (x - u) ** 2 + (z - v) ** 2 < 0.29) ||
        line.some((p) => p.distanceToSquared(new V(x, 0, z)) < 1.19)
      )
        continue;
      plant('calathea', x, 0.87, z, 0.68 + 0.26 * R());
      if (i % 2 === 0) plant('fig', x, 0.88, z, 0.81 + 0.82 * R());
      for (let j = 0; j < 4; j++) {
        const toe = offset(root, d + 2 + 2 * R(), 0.17 + R() * 0.15, 0.006);
        litter.ball(toe, 0.08 + 0.12 * R(), 0.024 + R() * 0.04, 0.078 + 0.09 * R(), j % 2 ? 0x56642d : 0x676830);
        const q = new T.Quaternion().setFromAxisAngle(new V(0, 1, 0), R() * 6.28);
        litter.put(
          'fallen',
          () =>
            shape([0, 0, 0, -1, 0.3, 0.42, 0, 0.08, 0.56, 1, 0.31, 0.54, 0, 0.39, 1], [0, 1, 2, 0, 2, 3, 1, 4, 2, 2, 4, 3]),
          litter.solid,
          offset(toe, d, -0.11, 0.011),
          new V(0.032 + 0.024 * R(), 0.068, 0.09 + R() * 0.14),
          q,
          j % 2 ? 0x895e35 : 0xb99848,
        );
      }
    }
  }
  // The path under the Musa in tour 3f. Lower prayer plants give way
  // to arching strap leaves and the divided fans of the fishtail palm.
  for (const [x, z, h] of [
    [-41.65, -4.91, 0.86],
    [-42.61, -4.72, 1.06],
    [-43.5, -4.91, 0.74],
    [-44.32, -4.63, 1.12],
    [-45.6, -4.82, 0.68],
  ]) {
    plant('dracaena', x, 0.884, z, h);
    plant('caryota', x, 0.886, z + 0.19, 0.46 * h, Math.PI + 0.31 * R());
    plant('calathea', x - 0.24, 0.88, z - 0.24, 0.85 * h);
  }
  // 5f, the bank below the papaya label. 6f, the two raised planting
  // pockets on the outer edges of the hollow log and the rock by the steps.
  for (let i = 0; i < 23; i++) {
    const x = -47.52 + R() * 2.12,
      z = -1.4 - R() * 0.76;
    plant('fig', x, 0.88, z, 1.22 + R() * 1.48);
    plant('calathea', x, 0.875, z, 0.92 + R() * 0.32);
    plant('fig', -37.98 + 1.91 * R(), 0.885, -7.61 - 0.63 * R(), 1.17 + R() * 2.04);
  }
  for (let i = 0; i < 19; i++) {
    const x = -53.78 + 2.41 * R(),
      z = i % 2 ? -4.97 : -2.99;
    plant('fig', x, 4.02, z, 0.58 + 0.98 * R());
    plant('calathea', x, 4.095, z, 0.65 + R() * 0.37);
    plant('fig', -56.4 - R() * 1.8, 0.88, -6.73 - R() * 1.34, 3.74 + 1.83 * R());
  }
  for (let i = 0; i < 18; i++) {
    plant('fig', -48.05 - i * 0.192, 0.875, -1.42 - 0.42 * R(), 1.3 + R() * 1.48);
    plant('fig', -54.7 + R() * 3.5, 3.63, -7.76 + 0.62 * R(), 0.67 + R() * 1.63);
  }
  // Layer the bank from low prayer plants into the taller wall of
  // Ficus. Keep the feed dishes, cabinet and stair nosings clear.
  for (const [x, z, h] of [
    [-43.53, -8.68, 4.85],
    [-39.85, -8.42, 4.2],
    [-38.03, -8.44, 3.7],
    [-55.95, -5.82, 4.84],
    [-48.53, -4.45, 3.63],
    [-44.52, -4.83, 2.94],
    [-40.67, -4.31, 3.78],
    [-53.02, -7.6, 1.44],
  ]) {
    for (let i = 0; i < 12; i++) {
      const a = 2.4 * i,
        dx = 0.32 * Math.cos(a),
        dz = 0.28 * Math.sin(a);
      plant('fig', x + dx, h < 2 ? 3.71 : 0.88, z + dz, h * (0.63 + 0.45 * R()));
    }
  }
  for (const d of sites) {
    const u = offset(d, R() * 6.28, 0.25, 0);
    if (
      line.some((p) => p.distanceToSquared(u) < 1.35) ||
      wing.fruit.some(([a, , b]) => (u.x - a) ** 2 + (u.z - b) ** 2 < 0.32)
    )
      continue;
    plant('calathea', u.x, 0.881, u.z, 0.52 + 0.45 * R());
  }
  // Tour 6f looks through the crowns growing out of the two rock
  // shoulders. Keep these silhouettes when thinning the beds below.
  const canopy = new Batch();
  for (const [x, y, z, h, spread] of [
    [-52.43, 3.69, -5.01, 2.35, 1.06],
    [-52.58, 4.29, -7.06, 2.13, 1.14],
    [-56.81, 0.87, -6.44, 6.3, 0.56],
    [-54.6, 3.8, -4.98, 2.2, 0.29],
  ]) {
    for (let j = 0; j < 10; j++) {
      const a = j * 2.4;
      canopy.put(
        'upper fig',
        () => shoot('fig', 4),
        maps.get('fig')!,
        new V(x + spread * Math.cos(a), y, z + 0.23 * Math.sin(a)),
        new V(1.62, h * (0.67 + 0.46 * R()), 1.49),
        new T.Quaternion().setFromEuler(new T.Euler(0.09 * Math.sin(a), a, 0.08 * Math.cos(a))),
        0xdceada,
        0.68 + 0.42 * R(),
      );
    }
  }
  for (const mesh of canopy.meshes()) group.add(mesh);
  for (const mesh of litter.meshes()) {
    mesh.castShadow = false;
    group.add(mesh);
  }
  const thin: Array<(x: number, y: number, z: number) => void> = [];
  for (const bed of beds.values())
    for (const mesh of bed.meshes()) {
      mesh.castShadow = false;
      mesh.computeBoundingSphere();
      // Thin complete shoots in two passes. Keep a core through the
      // longest sight line. Contract the last shoots before dropping them.
      if (mesh.name === 'fig' || mesh.name === 'calathea' || mesh.name === 'caryota') {
        const base = mesh.instanceMatrix.array.slice(),
          n = mesh.count,
          c = mesh.boundingSphere!.center;
        const core = Math.ceil(n * (mesh.name === 'caryota' ? 0.31 : 0.07)),
          mid = Math.ceil(n * (mesh.name === 'caryota' ? 0.55 : 0.26));
        let previous = -1;
        thin.push((x, y, z) => {
          const d = Math.hypot(c.x - x, c.y - y, c.z - z),
            fade = 2 - T.MathUtils.smoothstep(d, 2.1, 3.85) - T.MathUtils.smoothstep(d, 4.1, 7.45);
          if (fade === previous) return;
          previous = fade;
          mesh.count = fade > 1 ? n : fade > 0 ? mid : core;
          for (let i = core; i < mesh.count; i++) {
            const k = Math.min(1, fade - (i < mid ? 0 : 1));
            for (let j = 0; j < 12; j++) mesh.instanceMatrix.array[16 * i + j] = base[16 * i + j] * k;
          }
          mesh.instanceMatrix.needsUpdate = true;
        });
      }
      group.add(mesh);
    }
  for (const mesh of shadow.meshes()) {
    if (mesh.name === 'round') {
      // Cast only the soft core of the clump in the city's filtered shadow map.
      mesh.material = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
      mesh.material.onBeforeCompile = (shader) => {
        shader.vertexShader = shader.vertexShader.replace(
          '#include <project_vertex>',
          '#include <project_vertex>\ngl_Position=vec4(2.,2.,2.,1.);',
        );
      };
    }
    group.add(mesh);
  }
  return (x: number, y: number, z: number) => {
    for (const change of thin) change(x, y, z);
  };
}

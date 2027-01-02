import * as T from 'three';
import { Batch, offset, pigment, random, shape, V } from './kit';
import { veins } from './pattern';
import wing from './butterfly.json';

// The folded laminae in the lower beds are opaque all the way out to
// their margins. Share an entire branched shoot per instance. Alternating
// internodes, paired pinnae and rosettes have different growth habits.
type Species = 'fig' | 'calathea' | 'caryota' | 'dracaena';
function shoot(kind: Species) {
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
  const wood = new T.Color(0x827442);
  function stem(a: T.Vector3, b: T.Vector3, r: number) {
    const start = p.length / 3;
    const q = new T.Quaternion().setFromUnitVectors(new V(0, 1, 0), b.clone().sub(a).normalize());
    for (let i = 0; i < 3; i++) {
      const d = offset(new V(), (i * Math.PI * 2) / 3, r, 0).applyQuaternion(q);
      point(a.clone().add(d), 0.2, 0.3, wood);
      point(b.clone().addScaledVector(d, 0.72), 0.21, 0.31, wood);
      const j = start + 2 * i,
        k = start + ((2 * i + 2) % 6);
      idx.push(j, j + 1, k, k, j + 1, k + 1);
    }
  }
  function blade(a: T.Vector3, yaw: number, lift: number, l: number, w: number, col: number) {
    const q = new T.Quaternion().setFromEuler(new T.Euler(-lift, yaw, 0.82 * R() - 0.41, 'YXZ'));
    const color = new T.Color(R() < 0.018 ? 0xc68537 : col).multiplyScalar(0.72 + 0.55 * R());
    const curl = kind === 'dracaena' ? 0.74 : 0.19 + R() * 0.28;
    const fan = kind === 'caryota',
      N = kind === 'dracaena' ? 7 : kind === 'calathea' ? 5 : 3;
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
        point(v, 0.5 + u * 0.5, t, color.clone().multiplyScalar(0.68 + 0.48 * t + (u === 0 ? 0.08 : 0)));
      }
      if(!i){old=j;continue;}
      if (i === 1) idx.push(old, j, j + 1, old, j + 1, j + 2);
      else if (tips) idx.push(old, j, old + 1, old + 1, j, old + 2);
      else for (let k = 0; k < 2; k++) idx.push(old + k, j + k, j + k + 1, old + k, j + k + 1, old + k + 1);
      old = j;
    }
  }
  const o = new V();
  if (kind === 'fig') {
    const top = new V(0.06, 1, 0.04);
    stem(o, top, 0.015);
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4,
        b = o.clone().lerp(top, 0.18 + 0.111 * i),
        tip = offset(b, a, 0.36 - 0.025 * i, 0.22);
      stem(b, tip, 0.005);
      for (let j = 0; j < 10; j++)
        blade(
          b.clone().lerp(tip, 0.11 + j * 0.098),
          a + (j % 2 ? 1 : -1) * (0.52 + 0.89 * R()),
          R() * 0.96 - 0.17,
          0.121 + 0.067 * R(),
          0.086,
          i > 4 ? 0x9aba57 : 0x64954c,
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
            0x99bb4f,
          );
      }
  } else {
    const cane = kind === 'dracaena';
    const top = new V(0, cane ? 0.79 : 0, 0);
    if (cane) stem(o, top, 0.043);
    const n = cane ? 27 : 13;
    for (let i = 0; i < n; i++) {
      const a = i * 2.4,
        t = i / n,
        start = offset(top, a, cane ? 0.018 : 0.13 * (1 - t), cane ? 0.28 * t : 0.12 + 0.28 * t);
      stem(cane ? top : o, start, 0.006);
      blade(
        start,
        a,
        0.08 + 1.38 * t,
        cane ? 0.71 - 0.18 * t : 0.38 + 0.16 * R(),
        cane ? 0.118 : 0.235,
        cane ? 0xa3b94e : 0x9ac46e,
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
    maps.set(k, pigment(await veins(k), true));
    models.set(k, shoot(k));
    await checkpoint();
  }
  function plant(k: Species, x: number, y: number, z: number, s: number, yaw = R() * 6.28) {
    const id = Math.floor((x + 69) / 5) * 4 + Math.floor((z + 10) / 4);
    let bed = beds.get(id);
    if (!bed) beds.set(id, (bed = new Batch()));
    const pos = new V(x, y, z),
      q = new T.Quaternion().setFromAxisAngle(new V(0, 1, 0), yaw);
    const radius = k === 'fig' ? Math.min(1.37, s) : s;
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
      top = new V(x, 4.42, z);
    shadow.rod(foot, top, 0.075, 0x79713c);
    for (let i = 0; i < 11; i++) plant('caryota', x, top.y, z, 0.64 + 0.32 * R(), i * 2.4);
  }
  for (const bed of beds.values())
    for (const mesh of bed.meshes()) {
      mesh.castShadow = false;
      mesh.computeBoundingSphere();
      group.add(mesh);
    }
  for (const mesh of shadow.meshes()) {
    if (mesh.name === 'round') {
      // Cast only the soft core of the clump in the city's filtered shadow map.
      mesh.material = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
      mesh.material.onBeforeCompile = (shader) => {
        shader.vertexShader = shader.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\ngl_Position=vec4(2.,2.,2.,1.);');
      };
    }
    group.add(mesh);
  }
}

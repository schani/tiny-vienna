import * as T from 'three';
import { Batch, V, shape, pigment, pi, random } from './plants/kit';
import { scales } from './plants/pattern';

// Morpho and Heliconius melpomene, drawn after the house's own species
// gallery. Separate fore and hind wings overlap at the discal cell.
function wing(morpho: boolean, back: boolean, side: number) {
  const pos: number[] = [],
    idx: number[] = [],
    uv: number[] = [];
  const contour = morpho
    ? [
        [0.18, 0.27],
        [0.48, 0.47],
        [0.85, 0.59],
        [0.98, 0.54],
        [1, 0.42],
        [0.96, 0.27],
        [0.86, 0.05],
        [0.76, -0.09],
        [0.53, -0.14],
        [0.35, -0.14],
      ]
    : [
        [0.19, 0.17],
        [0.52, 0.3],
        [0.84, 0.35],
        [1.01, 0.28],
        [1.04, 0.21],
        [0.94, 0.072],
        [0.84, -0.02],
        [0.71, -0.066],
        [0.53, -0.089],
        [0.31, -0.11],
      ];
  const lower = morpho
    ? [
        [0.37, 0.18],
        [0.68, 0.14],
        [0.823, -0.06],
        [0.807, -0.28],
        [0.73, -0.46],
        [0.59, -0.62],
        [0.39, -0.7],
        [0.21, -0.69],
        [0.095, -0.57],
        [0.036, -0.31],
      ]
    : [
        [0.4, 0.08],
        [0.63, 0.02],
        [0.68, -0.119],
        [0.63, -0.25],
        [0.53, -0.38],
        [0.415, -0.46],
        [0.27, -0.5],
        [0.15, -0.489],
        [0.07, -0.39],
        [0.036, -0.2],
      ];
  for (const hind of [false, true]) {
    const edge = new T.CatmullRomCurve3((hind ? lower : contour).map(([x, z]) => new V(x, 0, z)));
    const start = pos.length / 3;
    for (let j = 0; j <= 22; j++) {
      const t = j / 22,
        p = edge.getPoint(t);
      for (let i = 0; i <= 3; i++) {
        const r = i / 3,
          d = r * (1 - 0.008 * r ** 4 * Math.sin(t * 9 * pi) ** 2);
        pos.push(
          side * (0.018 + p.x * d),
          (hind ? -0.012 : 0.01) + 0.07 * d * (1 - d) + 0.036 * d * p.z,
          (hind ? -0.05 : 0.042) + p.z * d,
        );
        uv.push(r, hind ? 0.53 + t * 0.47 : t * 0.52);
        if (i && j) {
          const a = start + j * 4 + i;
          if (back === side > 0) idx.push(a - 5, a, a - 4, a - 5, a - 1, a);
          else idx.push(a - 5, a - 4, a, a - 5, a, a - 1);
        }
      }
    }
  }
  return shape(pos, idx, uv);
}

export async function insects(count: number) {
  const group = new T.Group(),
    wings: T.InstancedMesh[][] = [];
  for (const morpho of [true, false]) {
    const pair: T.InstancedMesh[] = [];
    for (const back of [false, true]) {
      const m = pigment(await scales(morpho, back));
      m.side = T.FrontSide;
      if (morpho && !back) {
        m.onBeforeCompile = (shader) => {
          shader.fragmentShader = shader.fragmentShader.replace(
            '#include <map_fragment>',
            `#include <map_fragment>
   float facing = abs(dot(normalize(vNormal),normalize(vViewPosition)));
   float blue = smoothstep(.04,.21,diffuseColor.b-diffuseColor.r);
   diffuseColor.rgb *= mix(vec3(1.),mix(vec3(.23,.21,.54),vec3(1.31,1.37,1.1),pow(facing,4.)),blue);`,
          );
        };
        m.customProgramCacheKey = () => 'morpho';
      }
      for (const side of [-1, 1]) {
        const mesh = new T.InstancedMesh(wing(morpho, back, side), m, Math.ceil(count / 2));
        mesh.count = 0;
        mesh.frustumCulled = false;
        group.add(mesh);
        pair.push(mesh);
      }
    }
    wings.push(pair);
  }
  const b = new Batch();
  b.ball(new V(0, 0, -0.106), 0.041, 0.046, 0.213, 0x403332);
  b.ball(new V(), 0.054, 0.052, 0.11, 0x211b1f);
  b.ball(new V(0, 0, 0.119), 0.052, 0.045, 0.049, 0x231e1d);
  for (const s of [-1, 1]) {
    b.rod(new V(s * 0.037, 0, -0.06), new V(s * 0.029, 0, -0.269), 0.005, 0xdaaf83);
    b.ball(new V(s * 0.038, 0.012, 0.137), 0.021, 0.024, 0.023, 0x403026);
    const tip = new V(s * 0.15, 0.12, 0.49);
    b.rod(new V(s * 0.02, 0.02, 0.14), tip, 0.005, 0x332626);
    b.ball(tip, 0.008, 0.009, 0.024, 0x997855);
    for (let i = 0; i < 3; i++) {
      const knee = new V(s * 0.087, -0.04, 0.133 - i * 0.12);
      b.rod(new V(0, 0, 0.068 - i * 0.06), knee, 0.007, 0x27191c);
      b.rod(knee, new V(s * 0.123, -0.126, 0.2 - i * 0.175), 0.005, 0x342722);
      b.ball(new V(0.039 * s, 0.031, 0.063 - i * 0.057), 0.012, 0.01, 0.013, 0xf4edd7);
    }
  }
  // Merge the tiny repeated body parts into one instanced draw.
  const pos: number[] = [],
    idx: number[] = [],
    rgb: number[] = [],
    v = new V();
  for (const { g, poses, colors } of b.parts.values())
    poses.forEach((pose, i) => {
      const n = pos.length / 3;
      for (let j = 0; j < g.attributes.position.count; j++) {
        v.fromBufferAttribute(g.attributes.position, j).applyMatrix4(pose);
        pos.push(v.x, v.y, v.z);
        rgb.push(...colors[i].toArray());
      }
      for (const j of g.index!.array) idx.push(n + j);
    });
  const mat = pigment();
  mat.vertexColors = true;
  const bodies = new T.InstancedMesh(shape(pos, idx, [], rgb), mat, count);
  bodies.name = 'Glasshouse butterflies';
  bodies.frustumCulled = false;
  group.add(bodies);
  const temp = new T.Matrix4(),
    base = new T.Matrix4(),
    size = new V();
  function pose(i: number, p: T.Vector3, q: T.Quaternion, scale: number, angle: number) {
    base.compose(p, q, size.setScalar(scale));
    bodies.setMatrixAt(i, base);
    const meshes = wings[i % 2];
    for (const side of [-1, 1]) {
      temp.makeRotationZ(side * angle).premultiply(base);
      const j = i >> 1;
      for (let k = side > 0 ? 1 : 0; k < 4; k += 2) {
        const mesh = meshes[k];
        mesh.count = Math.max(mesh.count, j + 1);
        mesh.setMatrixAt(j, temp);
      }
    }
  }
  function flush() {
    for (const m of group.children as T.InstancedMesh[]) m.instanceMatrix.needsUpdate = true;
  }
  return { group, pose, flush };
}

// Absolute simulation time also drives the wing stroke. Independent flap
// and glide clocks keep adjacent animals from flying in formation. Each
// excursion starts and ends on the fruit, with zero velocity at the feet.
export async function butterflies(plates: T.Vector3[], leaves: T.Vector3[], shoulder?: (point: T.Vector3) => boolean) {
  // Sheltered flight corridors over the water, along the papaya bed
  // and between the two banks on the gallery. At dusk the animals
  // settle on the neighbouring foliage, away from the walking line.
  const corridors = [
    [-49.42, 2.38, -6.52, -49.15, 1.93, -5.65],
    [-48.51, 2.48, -0.17, -48.34, 2.26, -1.18],
    [-52.03, 5.91, -5.83, -52.33, 5.03, -5.05],
  ];
  // Reuse eight of the feeding animals for the flight between the
  // nursery, the banana leaves and the visitor watching the pupae.
  const places = plates.flatMap((station, index) =>
    (index === 2 ? [0, 1, 2, 3, 4] : [0, 2, 4]).map((slot) => ({ station, slot })),
  );
  const visitors = places.length,
    cloud = await insects(visitors + corridors.length * 4 + 8),
    R = random(4182);
  const home = Array.from({ length: visitors }, (_, i) => {
    const { station, slot } = places[i],
      a = (slot * 2 * pi) / 5;
    return {
      x: station.x + 0.107 * Math.sin(a),
      y: station.y,
      z: station.z + 0.107 * Math.cos(a),
      a,
      phase: R() * 512,
      life: 16 + R() * 18,
      span: i % 2 ? 0.039 + R() * 0.007 : 0.057 + R() * 0.009,
    };
  });
  const p = new V(),
    rot = new T.Quaternion(),
    euler = new T.Euler(0, 0, 0, 'YXZ');
  function update(seconds: number, night: number) {
    for (let i = 0; i < visitors; i++) {
      const f = home[i],
        t = seconds + f.phase,
        u = (t / f.life) % 1;
      const duration = i % 2 ? 0.55 : 0.34,
        stage = Math.min(1, u / duration);
      const flying = (1 - T.MathUtils.smoothstep(night, 0.45, 0.97)) * Math.sin(pi * stage) ** 2;
      const beat = t * (i % 2 ? 57 : 39) + 1.6 * Math.sin(2.17 * t);
      const stroke = 0.41 + 0.79 * Math.sin(beat) * T.MathUtils.smoothstep(Math.sin(4.7 * t + Math.sin(t)), -0.94, -0.19);
      const rest = i % 2 ? 0.25 + 0.13 * Math.cos(t * 1.47) : 1.453 + 0.058 * Math.cos(t * 0.85);
      const open = T.MathUtils.smoothstep(flying, 0, 0.085),
        wing = rest + open * (stroke - rest);
      const a = f.a + pi,
        side = 0.57 * Math.sin(t * 2.26) + 0.22 * Math.sin(t * 3.53),
        advance = 0.64 * Math.sin(t * 1.57);
      const x = side * Math.cos(a) + advance * Math.sin(a),
        z = advance * Math.cos(a) - side * Math.sin(a);
      p.set(
        f.x + x * flying,
        f.y + 0.126 * f.span + flying * (1.12 + 0.39 * Math.sin(t * 1.84) + 0.031 * Math.cos(beat)),
        f.z + z * flying,
      );
      const vx = 1.29 * Math.cos(t * 2.26) + 0.78 * Math.cos(t * 3.53),
        vz = 1.005 * Math.cos(t * 1.57);
      const yaw = Math.atan2(vx * open, 1 - open + vz * open);
      rot.setFromEuler(euler.set(flying * (0.12 - 0.27 * Math.cos(t * 1.84)), a + yaw, -flying * 0.49 * Math.sin(2.26 * t)));
      cloud.pose(i, p, rot, f.span, wing);
    }
    const active = 1 - T.MathUtils.smoothstep(night, 0.38, 0.92);
    for (let j = 0; j < corridors.length; j++) {
      const [x, y, z, rx, ry, rz] = corridors[j];
      for (let k = 0; k < 4; k++) {
        const i = visitors + 4 * j + k;
        const a = seconds * (0.74 + 0.07 * k + 0.018 * j) + 1.33 * k + 2.48 * j;
        const b = seconds * (1.27 + 0.049 * i) + 2.11 * k + 1.44 * j;
        const beat = seconds * (i % 2 ? 56.3 : 38.4) + i * 2.14 + 1.37 * Math.sin(b);
        const glide = T.MathUtils.smoothstep(Math.cos(1.37 * a + b), -0.94, -0.32);
        const px = x + 0.59 * Math.sin(a) + 0.17 * Math.cos(b);
        const py = y + 0.47 * Math.cos(1.67 * a + 0.76 * j) + 0.17 * Math.sin(1.4 * b) + 0.017 * Math.sin(beat);
        const pz = z + 0.43 * Math.cos(b * 0.6) + 0.09 * Math.sin(2.1 * a);
        p.set(rx + 0.176 * (k - 1.5), ry + 0.08 * Math.cos(i), rz + 0.063 * Math.sin(i));
        p.x += (px - p.x) * active;
        p.y += (py - p.y) * active;
        p.z += (pz - p.z) * active;
        const yaw = Math.atan2(
          0.59 * (0.74 + 0.07 * k + 0.018 * j) * Math.cos(a) - 0.17 * (1.27 + 0.049 * i) * Math.sin(b),
          -0.258 * (1.27 + 0.049 * i) * Math.sin(0.6 * b) + 0.19 * (0.74 + 0.07 * k + 0.018 * j) * Math.cos(2.1 * a),
        );
        rot.setFromEuler(
          euler.set(0.11 + 0.39 * active * Math.sin(1.67 * a), yaw * active, active * 0.65 * Math.sin(b + 0.7 * a)),
        );
        cloud.pose(i, p, rot, i % 2 ? 0.048 : 0.071, 1.46 * (1 - active) + active * (0.43 + 0.87 * glide * Math.sin(beat)));
      }
    }
    for (let k = 0; k < 8; k++) {
      const i = visitors + 4 * corridors.length + k;
      const t = seconds + 3.23 * k,
        a = t * (0.79 + 0.037 * k),
        b = 1.17 * t + Math.sin(a);
      const beat = (i % 2 ? 55 : 38) * t + 1.7 * Math.sin(b);
      const x = -41.82 - 0.31 * k + 0.43 * Math.cos(a);
      const y = 2.47 + 0.43 * Math.sin(b) + 0.18 * Math.sin(a * 2.14) + 0.017 * Math.sin(beat);
      const z = -6.68 + 0.63 * Math.sin(a + k * 1.36) + 0.12 * Math.cos(2 * b);
      const guest = k === 0 && active > 0.99 && shoulder?.(p);
      if (!guest) p.copy(leaves[k % leaves.length] ?? plates[2]);
      const flight = active * (k < 2 ? T.MathUtils.smoothstep(Math.sin(0.38 * t), -0.66, 0.17) : 1);
      p.y += 0.008;
      p.x += (x - p.x) * flight;
      p.y += (y - p.y) * flight;
      p.z += (z - p.z) * flight;
      const yaw = Math.atan2(-0.43 * Math.sin(a), 0.63 * Math.cos(a + k * 1.36));
      rot.setFromEuler(
        euler.set(0.28 * flight * Math.cos(b), yaw * flight + k * 0.69 * (1 - flight), 0.46 * flight * Math.sin(a + b)),
      );
      const flap = 0.46 + 0.86 * Math.sin(beat) * T.MathUtils.smoothstep(Math.cos(a * 2.54), -0.91, -0.29);
      cloud.pose(i, p, rot, i % 2 ? 0.069 : 0.048, (1 - flight) * (0.98 + 0.42 * Math.sin(t)) + flight * flap);
    }
    cloud.flush();
  }
  update(0, 0);
  return { group: cloud.group, update };
}

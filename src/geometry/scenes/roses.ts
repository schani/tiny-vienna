import * as THREE from 'three';
import { setShapes } from '../../render/detail';
import { mark } from '../../render/shading';
import type { TreeRecord } from '../../types';
import { Petals } from '../flowerbeds';
import { instanced, Kit, type P3, type Xf } from '../kit';
import { rng } from '../life/kit';
import { groundHeight } from '../terrain';
import { bush, plantMat } from '../trees';

// Volksgarten catalogue. The exact assortment changes when standards are replaced.
// https://de.wikipedia.org/wiki/Liste_der_Rosensorten_im_Volksgarten_(Wien)
const varieties = [
  ['Stadt Wien', '#ed3446'],
  ['Goldelse', '#ffa44c'],
  ['Knirps', '#ec4983'],
  ['Astrid Lindgren', '#ffaabc'],
  ['Gloria Dei', '#ffeb9d'],
];

export function rosePlan(trees: TreeRecord[]) {
  const R = rng(19234),
    trunks = trees.filter((t) => Math.abs(t.x + 675) < 65 && Math.abs(t.z + 245) < 120);
  const standards: Xf[] = [],
    crowns: Xf[] = [],
    colours: number[] = [],
    labels: Xf[][] = varieties.map(() => []);
  // FMZK lawns, relative to the central rondel. Rows end at each cross path.
  function plant(u: number, v: number, face: number, kind: number, standard = true) {
    const x = -669.65 + 0.98163 * u - 0.19081 * v + 0.12 * (R() - 0.5);
    const z = -267.2 + 0.19081 * u + 0.98163 * v + 0.12 * (R() - 0.5);
    if (trunks.some((t) => Math.hypot(t.x - x, t.z - z) < 0.85)) return;
    const y = groundHeight(x, z) + 0.33,
      scale = 0.92 + R() * 0.16;
    if (standard) {
      const xf: Xf = [x, y, z, face - 0.192 + 0.07 * (R() - 0.5), scale];
      standards.push(xf);
      if (R() < 0.48) labels[kind].push(xf);
    }
    crowns.push([x, y + (standard ? 1.24 * scale : 0.34), z, R() * 6.28, scale * (0.87 + R() * 0.23)]);
    colours.push(kind);
  }
  for (const side of [-1, 1]) {
    for (let row = 0; row < 4; row++) {
      const r = 19.8 + row * 1.65;
      for (let a = 0.35; a < 1.27; a += 1.48 / r) {
        plant(0.4 + side * r * Math.cos(a), -51 - r * Math.sin(a), side * (a - Math.PI / 2), (row + Math.floor(a * 4)) % varieties.length);
      }
    }
    for (const [a, b] of [
      [-51, -3.8],
      [3.7, 50],
      [60, 77],
      [87, 128],
    ]) {
      for (let row = 0; row < 4; row++) {
        for (let v = a + 0.71 * (row % 2); v < b; v += 1.45)
          plant(
            0.36 + side * (19.7 + row * 1.73),
            v,
            (-side * Math.PI) / 2,
            (Math.floor((v + 55) / 4) + row * 2 + (side + 1)) % varieties.length
          );
      }
    }
  }
  // Three lawn panels, each with a wheel, two satellites and swept corner beds.
  for (const centre of [-34.6, 32.9, 107.8]) {
    for (let i = -13; i <= 13; i++)
      for (let j = -19; j <= 19; j++) {
        const u = i * 0.82 + (j % 2) * 0.35,
          v = j * 0.82;
        const r = Math.hypot(u, v),
          satellite = Math.hypot(Math.abs(u) - 10, v);
        const corner = Math.abs(u) > 3 && Math.abs(v) > 5 && Math.hypot((Math.abs(u) - 3.05) / 7.75, (Math.abs(v) - 5.2) / 10.25) > 1.07;
        if (r < 3.25 || satellite < 1.71 || corner)
          plant(u + 0.3, v + centre, 0, corner ? (u * v > 0 ? 0 : 3) : satellite < 2 ? 4 : r < 2 ? 2 : 3, false);
      }
  }
  return { standards, crowns, labels, colours };
}

// Each stem grows from the graft and terminates in a cupped flower.
// Leaves and blooms share the same branch layout even when turned per plant.
function roseHead() {
  const b = new Petals(),
    f = new Petals(),
    R = rng(283);
  for (let i = 0; i < 35; i++) {
    const a = i * 2.4 + R() * 0.5,
      h = 1 - ((i + 0.5) * 1.54) / 35,
      d = Math.sqrt(1 - h * h);
    const x = Math.sin(a) * d,
      z = Math.cos(a) * d,
      r = 0.35 + R() * 0.13;
    const tip: P3 = [x * r, h * r * 0.84, z * r];
    const joint: P3 = [x * r * 0.48 + 0.024 * Math.cos(a), h * r * 0.38 - 0.046, z * r * 0.48 - 0.024 * Math.sin(a)];
    b.stem([0, -0.36, 0], joint, 0.005, '#4c522c');
    b.stem(joint, tip, 0.003, '#526332');
    for (let k = 0; k < 8; k++) {
      const t = (k + 0.2) / 8;
      const at: P3 = [joint[0] + (tip[0] - joint[0]) * t, joint[1] + (tip[1] - joint[1]) * t, joint[2] + (tip[2] - joint[2]) * t];
      const side = a + (k % 2 ? 1 : -1) * (1.05 + R() * 0.56);
      const foot: P3 = [at[0] + 0.046 * Math.sin(side), at[1] + 0.024, at[2] + 0.046 * Math.cos(side)];
      b.stem(at, foot, 0.0017, '#495934');
      for (let j = -1; j <= 1; j++)
        b.leaf(
          foot,
          side + 0.98 * j,
          0.059 + R() * 0.034,
          0.045 + R() * 0.018,
          0.023 + R() * 0.033,
          0.026 + R() * 0.035,
          '#27452a',
          k < 3 ? '#45642d' : '#577839',
          2
        );
    }
    if (i % 4 === 3) continue;
    const axis = new THREE.Vector3(x, h + 0.4, z).normalize(),
      u = new THREE.Vector3(Math.cos(a), 0, -Math.sin(a)),
      v = axis.clone().cross(u);
    const scale = 0.042 + 0.019 * R();
    const point = (angle: number, width: number, lift: number): P3 =>
      new THREE.Vector3(...tip)
        .addScaledVector(u, Math.cos(angle) * width * scale)
        .addScaledVector(v, Math.sin(angle) * width * scale)
        .addScaledVector(axis, lift * scale)
        .toArray();
    for (let j = 0; j < 14; j++) {
      const t = j * 2.4,
        q = 1 - j / 15,
        y = 0.88 - 0.44 * q;
      const root = point(t, 0.08, 0),
        left = point(t - 0.76, q, y),
        right = point(t + 0.76, q, y),
        rim = point(t, q * 1.06, y + 0.21);
      const n = axis
        .clone()
        .multiplyScalar(0.67)
        .addScaledVector(u, Math.cos(t) * 0.48)
        .addScaledVector(v, Math.sin(t) * 0.48)
        .toArray();
      f.tri(root, left, rim, n, ['#9d6c67', '#efcfc5', '#fffaf2']);
      f.tri(root, rim, right, n, ['#9d6c67', '#fffaf2', '#f7ded1']);
    }
  }
  const leaves = b.done(),
    uv = new THREE.BufferAttribute(new Float32Array(leaves.getAttribute('position').count * 2), 2);
  // Same opaque centre as twig() so close leaves and distant tufts share a programme.
  for (let i = 0; i < uv.count; i++) uv.setXY(i, 1 / 6, 0.75);
  leaves.setAttribute('uv', uv);
  return { leaves, flowers: f.done() };
}

function distantFlowers(count: number) {
  const b = new Petals(),
    R = rng(181);
  for (let i = 0; i < count; i++) {
    const a = i * 2.4 + R() * 0.7,
      y = 1 - ((i + 0.5) / count) * 1.46;
    const d = Math.sqrt(1 - y * y),
      x = Math.sin(a) * d,
      z = Math.cos(a) * d;
    const r = 0.435 + R() * 0.04;
    b.blossom([x * r, y * r * 0.81, z * r], [x, y + 0.37, z], 0.076, '#edc3bc', '#fffafa', '#ceaba0', 5);
  }
  return b.done();
}

// The standards are wrapped in used coffee sacks. Warp and weft step
// over one another. A darker hem collects moisture at the loose end.
function burlap() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!,
    R = rng(1782);
  const image = ctx.createImageData(c.width, c.height);
  for (let y = 0; y < c.height; y++)
    for (let x = 0; x < c.width; x++) {
      const warp = ((x >> 1) + (y >> 1)) % 2;
      const light = 186 + 35 * (warp ? x % 2 : y % 2) + 29 * R();
      const stain = Math.max(0, y - 213 + 11 * Math.sin(x * 0.074) + 6 * Math.sin(x * 0.25));
      image.data.set([light - stain, light - stain * 1.16, light - stain * 1.4, 255], (y * c.width + x) * 4);
    }
  ctx.putImageData(image, 0, 0);
  // The two readable fields on the folded, inverted sack in the winter photograph.
  ctx.translate(403, 123);
  ctx.rotate(Math.PI);
  ctx.font = 'bold 21px monospace';
  ctx.fillStyle = 'rgba(46,39,26,.58)';
  ctx.fillText('COSECHA', 0, 0);
  ctx.fillText('CROP', 0, 23);
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  const mat = new THREE.MeshStandardMaterial({ map, vertexColors: true, side: THREE.DoubleSide, roughness: 1 });
  mark(mat, 'G_CLEAN');
  return mat;
}

function sack(fine: boolean) {
  const profile = [
    [0.17, 0.64],
    [0.125, 0.773],
    [0.072, 0.868],
    [0.085, 0.872],
    [0.085, 0.893],
    [0.075, 0.897],
    [0.24, 0.953],
    [0.33, 1.09],
    [0.357, 1.31],
    [0.316, 1.5],
    [0.268, 1.61],
    [0.169, 1.672],
    [0.001, 1.695],
  ];
  const g = new THREE.LatheGeometry(
    profile.map(([r, y]) => new THREE.Vector2(r, y)),
    fine ? 64 : 10
  );
  const p = g.getAttribute('position'),
    uv = g.getAttribute('uv'),
    col = new THREE.BufferAttribute(new Float32Array(p.count * 3), 3);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i),
      a = Math.atan2(x, z),
      h = p.getY(i),
      r = Math.hypot(x, z);
    const t = a + 0.165 * Math.sin(3 * a + h) + 0.086 * Math.sin(5 * a - 2 * h);
    const gather = Math.cos(t * 15 + h * 2.1) * (0.069 + 0.037 * Math.sin(a * 6 + h * 8)) + 0.034 * Math.sin(22 * a - h * 3);
    const fold = gather * (0.54 + 0.94 * Math.exp(-Math.abs(h - 0.92) * 5)) + 0.075 * Math.sin(3 * a + 5 * h);
    const cord = h > 0.87 && h < 0.896,
      f = cord ? 0 : fold,
      loose = Math.max(0, 0.86 - h);
    p.setXYZ(
      i,
      x * (1 + f) + loose * 0.59 + 0.084 * (h - 1.22),
      h + r * (0.12 * Math.sin(2 * a) + 0.048 * Math.cos(5 * a)) + loose * 0.36 * Math.sin(a),
      z * (1 + f)
    );
    uv.setY(i, (h - 0.54) / 1.18);
    if (cord) col.setXYZ(i, 0.125, 0.098, 0.065);
    else col.setXYZ(i, 0.366 + f, 0.326 + f, 0.267 + f);
  }
  g.computeVertexNormals();
  return g.setAttribute('color', col);
}

export function volksgarten(group: THREE.Group, trees: TreeRecord[]) {
  const { standards, crowns, labels, colours } = rosePlan(trees);
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.92 });
  mark(mat, 'G_CLEAN');
  const post = new Kit()
    .bar([0, 0, 0.072], [0, 1.2, 0.072], 0.023, '#365443')
    .bar([0, 0, 0], [-0.009, 0.68, -0.008], 0.032, '#674935')
    .bar([-0.009, 0.68, -0.008], [0, 1.25, 0], 0.029, '#705138');
  for (const h of [0.41, 0.95]) post.box(0.036, 0.018, 0.112, '#37422c', -0.004, h, 0.032);
  const poles = instanced(group, post.shape(), mat, standards, true, 'Rosenstöcke')!;
  const stake = new Kit().bar([0, 0, 0], [0, 1.25, 0], 0.045, '#564e35').far();
  setShapes(poles, poles.geometry, stake, 9, stake, stake, 16);
  const leaves = (n: number, s: number) => bush('ovate', '#41632c', 234, n, s).scale(0.47, 0.38, 0.47);
  const close = roseHead();
  const heads = instanced(group, close.leaves, plantMat(), crowns, true, 'Rosenlaub')!;
  const mid = leaves(18, 0.87);
  setShapes(heads, heads.geometry, leaves(6, 1.36), 10, mid, mid, 10);
  const bloom = instanced(group, close.flowers, mat, crowns, false, 'Rosenblüte')!;
  const few = distantFlowers(7);
  setShapes(bloom, bloom.geometry, distantFlowers(4), 11, few, few, 11);
  colours.forEach((k, i) => bloom.setColorAt(i, new THREE.Color(varieties[k][1])));
  const R = rng(1637),
    place = new THREE.Matrix4();
  const jute = instanced(group, sack(true), burlap(), standards, true, 'Winterschutz')!;
  standards.forEach(([x, y, z, , s = 1], i) => {
    const tilt = (R() - 0.5) * 0.32,
      yaw = R() * Math.PI * 2;
    place.makeRotationY(yaw).multiply(new THREE.Matrix4().makeRotationZ(tilt));
    place.scale(new THREE.Vector3(0.84 + 0.29 * R(), s, 0.84 + 0.28 * R()));
    // Lean about the cord, leaving it tied to the stem.
    const e = place.elements;
    jute.setMatrixAt(i, place.setPosition(x - e[4] * 0.88, y + (s - e[5]) * 0.88, z - e[6] * 0.88));
    const tone = 0.78 + 0.34 * R();
    jute.setColorAt(i, new THREE.Color(tone, tone * (0.9 + 0.1 * R()), tone * (0.83 + 0.2 * R())));
  });
  jute.computeBoundingSphere();
  const coarse = sack(false);
  setShapes(jute, jute.geometry, coarse, 8, coarse, coarse, 20);

  const paper = document.createElement('canvas');
  paper.width = 256;
  paper.height = 64 * varieties.length;
  const ctx = paper.getContext('2d')!;
  ctx.fillStyle = '#214639';
  ctx.fillRect(0, 0, paper.width, paper.height);
  ctx.fillStyle = '#f3efdb';
  ctx.textAlign = 'center';
  ctx.font = 'bold 28px sans-serif';
  varieties.forEach(([name], i) => ctx.fillText(name, 128, 64 * i + 42, 238));
  const map = new THREE.CanvasTexture(paper);
  map.colorSpace = THREE.SRGBColorSpace;
  const sign = new THREE.MeshStandardMaterial({ map, side: THREE.DoubleSide });
  mark(sign, 'G_CLEAN');
  labels.forEach((xf, i) => {
    const g = new THREE.PlaneGeometry(0.24, 0.06).rotateX(-0.27).translate(0, 0.71, 0.087);
    const uv = g.getAttribute('uv');
    for (let j = 0; j < uv.count; j++) uv.setY(j, 1 - (i + 1 - uv.getY(j)) / labels.length);
    instanced(group, g, sign, xf, false, varieties[i][0]);
  });
  return (season: string) => {
    for (const [mesh, off] of [
      [heads, season === 'winter'],
      [bloom, season !== 'summer'],
      [jute, season !== 'winter'],
    ] as const) {
      mesh.userData.off = off;
      mesh.visible = !off;
    }
  };
}

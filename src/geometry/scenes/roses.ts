import * as THREE from 'three';
import { setShapes } from '../../render/detail';
import { mark } from '../../render/shading';
import type { TreeRecord } from '../../types';
import { instanced, Kit, type Xf } from '../kit';
import { rng } from '../life/kit';
import { groundHeight } from '../terrain';
import { roseFoliage, roseHead } from './roseCrown';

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

// The standards are wrapped in used coffee sacks. Warp and weft step
// over one another. A darker hem collects moisture at the loose end.
function burlap(print: number) {
  const c = document.createElement('canvas');
  c.width = 224;
  c.height = 112;
  const ctx = c.getContext('2d')!,
    R = rng(1782 + print);
  const image = ctx.createImageData(c.width, c.height);
  for (let y = 0; y < c.height; y++)
    for (let x = 0; x < c.width; x++) {
      const warp = ((x >> 1) + (y >> 1)) % 2;
      const light = 186 + 35 * (warp ? x % 2 : y % 2) + 29 * R();
      const stain = Math.max(0, y - c.height + 25 + 7 * Math.sin(x * 0.074) + 6 * Math.sin(x * 0.25));
      image.data.set([light - stain, light - stain * 1.16, light - stain * 1.4, 255], (y * c.width + x) * 4);
    }
  ctx.putImageData(image, 0, 0);
  // Reused sacks in the winter photographs. One is plain and another
  // has just the green stripe. The printed ones can be tied upside down.
  ctx.scale(c.width / 512, c.height / 256);
  if (print === 1) {
    ctx.translate(403, 123);
    ctx.rotate(Math.PI);
    ctx.font = 'bold 24px monospace';
    ctx.fillStyle = 'rgba(46,39,26,.62)';
    ctx.fillText('COSECHA', 0, 0);
    ctx.fillText('CROP', 0, 27);
  } else if (print === 2) {
    ctx.fillStyle = 'rgba(28,73,43,.58)';
    ctx.fillRect(0, 82, 512, 14);
    ctx.fillRect(0, 102, 512, 4);
  } else if (print === 3) {
    ctx.fillStyle = 'rgba(43,58,33,.74)';
    ctx.font = 'bold 22px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('CAFE DO BRASIL', 166, 122);
    for (const x of [146, 186]) {
      ctx.beginPath();
      ctx.ellipse(x, 81, 11, 18, x < 166 ? -0.4 : 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(219,196,152,.83)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + (x < 166 ? -6 : 6), 67);
      ctx.quadraticCurveTo(x - 5, 81, x + (x < 166 ? 6 : -6), 95);
      ctx.stroke();
    }
  }
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  const mat = new THREE.MeshStandardMaterial({ map, vertexColors: true, side: THREE.DoubleSide, roughness: 1 });
  mark(mat, 'G_CLEAN');
  return mat;
}

function sack(fine: boolean, print: number) {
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
      h - loose * (print - 1.5) * 0.23 + r * (0.12 * Math.sin(2 * a) + 0.048 * Math.cos(5 * a)) + loose * 0.36 * Math.sin(a),
      z * (1 + f)
    );
    uv.setY(i, (h - 0.54) / 1.18);
    if (cord) col.setXYZ(i, 0.125, 0.098, 0.065);
    else if (loose > 0 && print % 2) col.setXYZ(i, 0.37 + f, 0.246 + f, 0.139 + f);
    else col.setXYZ(i, 0.366 + f, 0.326 + f, 0.267 + f);
  }
  g.computeVertexNormals();
  return g.setAttribute('color', col);
}

// Ground here is 34 cm above datum, the planted posts start at 33 cm.
// Soil and litter taper back into the lawn instead of leaving a raised rim.
function wear(post: Kit) {
  const R = rng(837);
  const patch = new THREE.CircleGeometry(1, 23).rotateX(-Math.PI / 2);
  const p = patch.getAttribute('position');
  for (let i = 1; i < p.count; i++) {
    const d = 0.079 + 0.055 * R();
    p.setXYZ(i, p.getX(i) * d, -0.012 * R(), p.getZ(i) * d * 1.17);
  }
  p.setXYZ(p.count - 1, p.getX(1), p.getY(1), p.getZ(1));
  post.add(patch, '#604733', 0, 0.019, 0.02);
  for (let i = 0; i < 3; i++) {
    const a = i * 2.4 + 0.12,
      r = 0.14 + R() * 0.34;
    post.add(
      new THREE.CircleGeometry(0.014, 6),
      i === 0 ? '#704122' : '#976739',
      Math.sin(a) * r,
      0.025,
      Math.cos(a) * r,
      -Math.PI / 2,
      0.18,
      a,
      1.82,
      1
    );
  }
}

// Only plants shedding their outer petals have fresh litter below them.
function litter(group: THREE.Group, mat: THREE.Material, standards: Xf[], colours: number[]) {
  const R = rng(691);
  const petals = new Kit();
  for (let j = 0; j < 8; j++) {
    const a = R() * 6.28,
      r = 0.12 + R() * 0.31;
    petals.add(
      new THREE.CircleGeometry(0.012 + 0.006 * R(), 7),
      j % 3 === 0 ? '#a33746' : '#ebd9bd',
      Math.sin(a) * r,
      0.023,
      Math.cos(a) * r,
      -Math.PI / 2,
      0.23 * R(),
      a,
      0.76,
      1
    );
  }
  const slots = standards.map((_, i) => i).filter((i) => i % 8 === 3 || i % 8 === 7);
  const spots = slots.map((i): Xf => [standards[i][0], standards[i][1], standards[i][2], R() * 6.28]);
  const fallen = instanced(group, petals.shape(), mat, spots, false, 'Rosenfall')!;
  slots.forEach((slot, i) => fallen.setColorAt(i, new THREE.Color(varieties[colours[slot]][1])));
  return fallen;
}

export function volksgarten(group: THREE.Group, trees: TreeRecord[]) {
  const { standards, crowns, labels, colours } = rosePlan(trees);
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.92 });
  mark(mat, 'G_CLEAN');
  const post = new Kit()
    .box(0.036, 1.04, 0.012, '#34562c', 0, 0.52, 0.072)
    .bar([0, 0, 0], [-0.009, 0.41, -0.008], 0.029, '#766e5a')
    .bar([-0.009, 0.405, -0.008], [0.005, 0.72, 0.004], 0.026, '#656450')
    .bar([0.005, 0.715, 0.004], [0, 0.93, 0], 0.026, '#625747')
    .sphere(0.024, '#584938', 0, 0.91, 0, 1.28)
    .sphere(0.017, '#615440', 0.014, 0.925, -0.011, 0.82)
    .sphere(0.016, '#4f493a', -0.019, 0.919, 0.006, 1.12)
    .sphere(0.012, '#62573e', -0.003, 0.935, 0.016, 0.82);
  for (const h of [0.41, 0.85]) {
    const x = h < 0.5 ? -0.009 : 0.002;
    post.tube(
      [
        [x - 0.016, h, -0.013],
        [x, h, -0.025],
        [x + 0.016, h, -0.013],
        [0.021, h, 0.078],
        [0, h, 0.082],
        [-0.021, h, 0.078],
      ],
      0.009,
      '#282822',
      true,
      10
    );
  }
  const Rb = rng(683);
  for (let i = 0; i < 14; i++) {
    const h = Rb() * 0.83,
      a = Rb() * 6.28;
    const t = h < 0.41 ? (-0.009 * h) / 0.41 : -0.009 + (0.014 * (h - 0.41)) / 0.31;
    post.box(0.008, 0.004 + Rb() * 0.017, 0.006, i % 2 ? '#939474' : '#aeab8d', t + 0.012 * Math.sin(a), h, t + 0.012 * Math.cos(a), a);
  }
  wear(post);
  const poles = instanced(group, post.shape(), mat, standards, true, 'Rosenstöcke')!;
  const stake = new Kit().bar([0, 0, 0], [0, 0.94, 0], 0.036, '#564e35').far();
  setShapes(poles, poles.geometry, stake, 9, stake, stake, 10);

  const foliage = roseFoliage(),
    heads: THREE.InstancedMesh[] = [],
    flowers: THREE.InstancedMesh[] = [litter(group, mat, standards, colours)];
  for (let habit = 0; habit < 8; habit++) {
    const slots = crowns.map((_, i) => i).filter((i) => i % 8 === habit);
    // Put the graft on the post even when a compact variety has a smaller crown.
    const places = slots.map((i): Xf => {
      const [x, y, z, yaw, size = 1] = crowns[i],
        stem = standards[i];
      const base = stem ? stem[1] + 0.92 * (stem[4] ?? 1) : y - 0.33;
      return [x, base + 0.32 * size, z, yaw, size];
    });
    const close = roseHead(habit, true),
      mid = roseHead(habit, false);
    const head = instanced(group, close.leaves, foliage, places, true, 'Rosenlaub')!;
    setShapes(head, head.geometry, mid.leaves, 10, mid.leaves, mid.leaves, 10);
    const bloom = instanced(group, close.flowers, mat, places, false, 'Rosenblüte')!;
    setShapes(bloom, bloom.geometry, mid.flowers, 10, mid.flowers, mid.flowers, 10);
    slots.forEach((slot, i) => bloom.setColorAt(i, new THREE.Color(varieties[colours[slot]][1])));
    heads.push(head);
    flowers.push(bloom);
  }
  const R = rng(1637),
    place = new THREE.Matrix4();
  const sacks = Array.from({ length: 4 }, (_, print) => {
    const row = standards.filter((_, i) => i % 4 === print);
    const jute = instanced(group, sack(true, print), burlap(print), row, true, 'Winterschutz')!;
    row.forEach(([x, y, z, , s = 1], i) => {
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
    const coarse = sack(false, print);
    setShapes(jute, jute.geometry, coarse, 8, coarse, coarse, 20);
    return jute;
  });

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
    for (const [meshes, off] of [
      [heads, season === 'winter'],
      [flowers, season !== 'summer'],
      [sacks, season !== 'winter'],
    ] as const)
      for (const mesh of meshes) {
        mesh.userData.off = off;
        mesh.visible = !off;
      }
  };
}

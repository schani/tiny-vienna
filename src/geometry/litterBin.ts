import * as THREE from 'three';
import { mark } from '../render/shading';
import { Kit, type P3, type Xf, instanced } from './kit';
import { printMat } from './press';

// Measured as ratios to the barrel diameter in items/waste-bin/furn-1,2.
// The mouth is a real hole. Project concentric rings about the tilted lip
// onto a hemisphere, spreading the outermost ring to the equator.
const r = 0.21,
  depth = 0.85,
  shoulder = 0.155;
function cap(n: number, rings: number, lining: boolean) {
  const p: number[] = [],
    normal: number[] = [],
    faces: number[] = [];
  for (let j = 0; j <= rings; j++) {
    const f = j / rings;
    for (let i = 0; i < n; i++) {
      const a = (2 * Math.PI * i) / n;
      // Stereographic projection from the bottom pole. A circular opening
      // remains circular in the projection, offset towards the street.
      const d = 0.323 + 0.677 * f,
        u = d * Math.sin(a),
        v = d * Math.cos(a) + 0.392 * (1 - f);
      const q = 2 / (1 + u * u + v * v),
        x = u * q,
        y = q - 1,
        z = v * q;
      const radius = lining ? r - 0.012 : r;
      p.push(x * radius, shoulder + y * radius, z * radius * depth);
      const sign = lining ? -1 : 1;
      normal.push(sign * x, sign * y, (sign * z) / depth);
      if (j) {
        const b = j * n + i,
          c = j * n + ((i + 1) % n);
        faces.push(b - n, b, c, b - n, c, c - n);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
  g.normalizeNormals();
  g.setIndex(lining ? faces.reverse() : faces);
  return g;
}

function bucket(k: Kit, z: number, y: number) {
  const grey = '#a2a6aa',
    lip = '#e9743c',
    dark = '#413b35';
  k.turn(
    [
      [0.004, -0.39],
      [0.19, -0.39],
      [0.209, -0.385],
      [0.218, -0.375],
      [0.218, -0.367],
      [0.214, -0.362],
      [r, -0.361],
    ],
    grey,
    0,
    y,
    z,
    1,
    depth,
  );
  // A shallow knock near the foot. Turn the UV join away from the
  // reader, and leave the rims on the true ellipse.
  const wall = new THREE.CylinderGeometry(r, r, 0.51, 48, 12, true, Math.PI).scale(1, 1, depth);
  const pos = wall.getAttribute('position');
  for (let j = 0; j < pos.count; j++) {
    const dx = (pos.getX(j) + 0.104) / 0.029,
      dy = (pos.getY(j) + 0.17) / 0.034;
    if (pos.getZ(j) > 0 && Math.abs(pos.getY(j)) < 0.254) pos.setZ(j, pos.getZ(j) - 0.005 * Math.exp(-dx * dx - dy * dy));
  }
  wall.computeVertexNormals();
  k.add(wall, grey, 0, y - 0.106, z, 0, 0, 0, 1, 1, 1, new THREE.CylinderGeometry(r, r, 0.51, 12, 1, true).scale(1, 1, depth));
  for (let i = 0; i < 12; i++) {
    const u = -0.154 + 0.043 * Math.sin(i * 7),
      v = -0.322 + 0.024 * Math.cos(i * 13);
    const at = (x: number, h: number): P3 => [x, y + h, z + depth * Math.sqrt(r * r - x * x)];
    k.bar(at(u, v), at(u + 0.006 + 0.004 * Math.sin(i), v - 0.004), 0.0012, i % 2 ? '#727373' : '#c5c5c2');
  }
  k.turn(
    [
      [0.208, 0.148],
      [0.208, 0.155],
      [0.197, 0.155],
      [0.197, 0.148],
    ],
    '#524e4b',
    0,
    y,
    z,
    1,
    depth,
  );
  k.turn(
    [
      [0.197, 0.155],
      [0.197, -0.12],
      [0.001, -0.12],
    ],
    dark,
    0,
    y,
    z,
    1,
    depth,
  );
  // Keep a clear throat below the opening, with a dark inner wall.
  const dome = cap(48, 10, false);
  k.add(dome, grey, 0, y, z, 0, 0, 0, 1, 1, 1, cap(16, 4, false));
  k.add(cap(48, 8, true), dark, 0, y, z, 0, 0, 0, 1, 1, 1, cap(16, 3, true));
  const edge = dome.getAttribute('position');
  const rim: P3[] = [];
  for (let i = 0; i < 24; i++) rim.push([edge.getX(i * 2) * 0.98, y + shoulder + (edge.getY(i * 2) - shoulder) * 0.98, z + edge.getZ(i * 2) * 0.98]);
  k.tube(rim, 0.017, lip, true, 48);
  const front = z + r * depth;
  for (const [radius, thick, col, at] of [
    [0.014, 0.005, '#72706e', 0],
    [0.011, 0.005, '#25252a', 0.002],
    [0.006, 0.005, '#989690', 0.004],
  ] as const)
    k.cyl(radius, radius, thick, col, 0, y - 0.332, front + at, Math.PI / 2);
  k.box(0.002, 0.007, 0.002, '#212327', 0, y - 0.332, front + 0.007, 0, 0, 0.55);
  for (const s of [-1, 1]) k.sphere(0.0035, '#6e7074', s * 0.162, y + 0.135, z + 0.116);
  k.wrap('binPhone', r + 0.002, 0.103, y - 0.213, -1.62, 1.62, 0, z, 1, depth);

  // Separate fireproof ash reservoir with a perforated metal cap, band
  // clamps and bottom plug. Only the last few centimetres clear the hood.
  const ax = 0.163,
    az = z - 0.157;
  k.cyl(0.029, 0.029, 0.614, '#d6d8d9', ax, y + 0.103, az)
    .cyl(0.03, 0.03, 0.008, '#828385', ax, y - 0.205, az)
    .wrap('ash', 0.0298, 0.07, y + 0.371, -1.72, 1.72, ax, az)
    .turn(
      [
        [0.03, 0.406],
        [0.03, 0.411],
        [0.026, 0.414],
        [0.012, 0.414],
        [0.011, 0.409],
      ],
      '#aaa9a5',
      ax,
      y,
      az,
    )
    .cyl(0.011, 0.011, 0.002, '#26201f', ax, y + 0.411, az);
  for (const off of [-0.135, 0.119]) {
    k.cyl(0.031, 0.031, 0.022, '#717679', ax, y + off, az);
    k.pad(0.052, 0.022, 0.042, 0.004, '#6a6b69', ax - 0.019, y + off, az + 0.026);
  }
  return k;
}

// Graben, reference/streets/graben/furn-10.jpg. A rolled lip and an
// elliptical throat in the sloping top, open down to the inner pan.
// Each ring is [horizontal radius, depth radius, central height, slope].
function steelDrum() {
  const kit = new Kit().add(new THREE.CylinderGeometry(0.195, 0.191, 0.08, 64), '#2e3032', 0, 0.04, 0, 0, 0, 0, 1, 1, 1, new THREE.CylinderGeometry(0.195, 0.191, 0.08, 12));
  const slope = 0.09 / 0.21;
  const part = (color: string, far: number[], rings: number[][]) => {
    const turned = (n: number, profile: number[][]) => {
      const g = new THREE.LatheGeometry(
        profile.map(([r, , y]) => new THREE.Vector2(r, y)),
        n,
      );
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const [r, d, y, s] = profile[i % profile.length];
        const z = (p.getZ(i) * d) / r, x = p.getX(i);
        // Shallow impacts in the exposed lower sheet, away from the seams.
        const dent = y > 0.1 && y < 0.6 ? Math.exp(-(((x - 0.13) / 0.05) ** 2 + ((z - 0.164) / 0.047) ** 2 + ((y - 0.28) / 0.051) ** 2)) : 0;
        p.setXYZ(i, x * (1 - 0.033 * dent), y - z * s, z * (1 - 0.033 * dent));
      }
      g.computeVertexNormals();
      // Average across the seam of the deformed cylinder.
      const v = g.attributes.normal,
        end = n * profile.length;
      for (let i = 0; i < profile.length; i++) {
        const avg = new THREE.Vector3()
          .fromBufferAttribute(v, i)
          .add(new THREE.Vector3().fromBufferAttribute(v, i + end))
          .normalize();
        for (const j of [i, i + end]) v.setXYZ(j, avg.x, avg.y, avg.z);
      }
      return g;
    };
    kit.add(turned(64, rings), color, 0, 0, 0, 0, 0, 0, 1, 1, 1, turned(12, far.map((i) => rings[i])));
  };
  part('#bcc1c4', [0, 2, 6, 8], [
    [0.193, 0.193, 0.08, 0],
    [0.206, 0.206, 0.08, 0],
    [0.21, 0.21, 0.084, 0],
    [0.21, 0.21, 0.18, 0],
    [0.21, 0.21, 0.28, 0],
    [0.21, 0.21, 0.38, 0],
    [0.21, 0.21, 0.952, slope],
    [0.209, 0.209, 0.958, slope],
    [0.205, 0.205, 0.96, slope],
  ]);
  part('#d3d7d9', [0, 5], [
    [0.205, 0.205, 0.96, slope],
    [0.115, 0.092, 0.96, slope],
    [0.11, 0.087, 0.965, slope],
    [0.105, 0.084, 0.966, slope],
    [0.101, 0.08, 0.962, slope],
    [0.1, 0.079, 0.955, slope],
  ]);
  part('#343538', [0, 2, 3], [
    [0.1, 0.079, 0.955, slope],
    [0.1, 0.079, 0.9, slope],
    [0.192, 0.192, 0.84, slope],
    [0.192, 0.192, 0.24, 0],
  ]);
  kit.add(new THREE.CylinderGeometry(0.192, 0.192, 0.008, 64), '#242526', 0, 0.236, 0, 0, 0, 0, 1, 1, 1, new THREE.CylinderGeometry(0.192, 0.192, 0.008, 12));
  // Ragged strip of paper left where an adhesive label was torn off.
  const paper = new THREE.CylinderGeometry(0.2106, 0.2106, 0.026, 14, 1, true, 0.02, 0.31);
  const pos = paper.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const a = i % 15;
    pos.setY(i, pos.getY(i) + a * 0.0011 + Math.sin(7.71 * i) * 0.006 - (i < 15 ? a * 0.0008 : 0));
  }
  kit.add(paper, '#d2c4a7', 0, 0.612, 0);
  return kit;
}

export function bins(group: THREE.Group, sites: Record<string, Xf[]>, pick: (x: number, z: number) => number) {
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.49, metalness: 0.08 });
  mat.defines = { ...mat.defines, G_CLEAN: '' };
  if (sites.steel?.length) {
    const steel = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.54, roughness: 0.35 });
    mark(steel, 'G_CLEAN', 'G_INOX');
    steel.defines.G_DRUM = '';
    instanced(group, steelDrum(), steel, sites.steel, true, 'bin-steel');
  }
  for (const kind of ['post', 'wall', 'lamp']) {
    const list = sites[kind] ?? [];
    if (!list.length) continue;
    const k = new Kit(),
      y = kind === 'post' ? 0.83 : 0.95,
      z = kind === 'post' ? 0.202 : kind === 'wall' ? 0.235 : 0.3;
    if (kind === 'post') {
      k.turn(
        [
          [0.071, 0],
          [0.071, 0.012],
          [0.066, 0.02],
          [0.042, 0.023],
          [0.038, 0.045],
          [0.03, 0.055],
          [0.03, 1.277],
          [0.029, 1.283],
        ],
        '#777d80',
        0,
        0,
        -0.03,
      );
      k.turn(
        [
          [0.032, 1.274],
          [0.032, 1.284],
          [0.028, 1.29],
          [0.002, 1.294],
        ],
        '#a8a9a6',
        0,
        0,
        -0.03,
      );
      for (const h of [0.62, 0.94]) k.cyl(0.034, 0.034, 0.033, '#595e61', 0, h, -0.03);
    }
    const back = z - r * depth;
    k.pad(0.095, 0.382, back + 0.011, 0.005, '#62676a', 0, y - 0.055, back / 2);
    for (const h of [-0.21, 0.093]) k.bar([-0.058, y + h, 0.016], [0.058, y + h, 0.016], 0.013, '#808184');
    instanced(group, bucket(k, z, y), mat, list, true, 'bin-' + kind);

    // Vary only the printed skin, keeping one shared physical model.
    for (const [i, name] of (['binJoke', 'family', 'missed'] as const).entries()) {
      const labels = new Kit().wrap(name, r + 0.002, 0.157, y + 0.063, -0.908, 0.908, 0, z, 1, depth);
      if (i !== 1) labels.wrap('sticker', r + 0.002, 0.072, y - 0.091, i ? -0.59 : 0.28, i ? -0.33 : 0.54, 0, z, 1, depth);
      instanced(
        group,
        labels.printed()!,
        printMat(),
        list.filter(([x, , z]) => Math.floor(pick(x, z) * 3) === i),
        false,
        'bin-label',
      );
    }
  }
}

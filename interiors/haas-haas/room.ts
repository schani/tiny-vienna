import { CylinderGeometry } from 'three';
import { studio, finish, brass, till, bulb } from '../kit/east.ts';
import { fittings, veneer } from '../kit/eastFit.ts';
import { details, cream, mirror } from '../kit/west.ts';
import { grain } from '../kit/westFit.ts';
import { black, cafe } from '../kit/westCafe.ts';
import type { Interior } from '../types.ts';

export function room(): Interior {
  const s = studio('haas-haas', 'Haas & Haas', 'r20567', 3.58, 4.25, Math.fround(6.98), 2.009, 2.42, 0.05);
  const { box, oval, round, at, print, strip, rand, jitter } = s;
  const { ring, rod, turned, wrap, curve } = details(s);
  const { plate, cup, floor, pendant } = cafe(s);
  const { tube, speaker } = fittings(s);
  const mahogany = veneer(0xac532f),
    plum = finish(0x632814, 0.24),
    lacquer = finish(0x21191b, 0.153, 0.19),
    green = finish(0x26372d, 0.29);
  s.shell(0xead5b0, 0x66412c, 0xc4aa89, [], []);
  floor(3.58, 6.98, 12, 7, [0x81512c, 0x996238, 0x875f42, 0x986d4d]);
  // A plaster barrel spans the long room above the cornice.
  function vault(r: number, z: number, d: number, c: number) {
    const geometry = new CylinderGeometry(r, r, d, 64, 1, true, Math.PI / 2, Math.PI)
      .rotateX(Math.PI / 2)
      .scale(1, 0.687, 1)
      .translate(0, 2.98, z);
    // The visitor sees the inner face of the barrel.
    const idx = geometry.index!;
    for (let i = 0; i < idx.count; i += 3) {
      const a = idx.getX(i);
      idx.setX(i, idx.getX(i + 2));
      idx.setX(i + 2, a);
    }
    geometry.computeVertexNormals();
    s.room.things.push({ geometry, surface: finish(c, 0.81) });
  }
  vault(1.79, -Math.fround(3.49), Math.fround(6.98), 0xfff8e9);
  for (const z of [-0.366, -2.83, -5.32, -6.83]) vault(1.76, z, 0.106, 0xe8d8ba);
  for (const z of [-1.271, -3.464, -5.742]) pendant(-0.108, 2.744, z, brass, 1150);
  speaker(0.273, -2.29, 4.174);
  // The black domed caddies stand behind wide, polished dividing stiles.
  function tin(x: number, y: number, z: number, i: number, turn: number, k = 1) {
    const r = 0.108 * k;
    turned(
      lacquer,
      x,
      y,
      z,
      [
        [0, 0],
        [0, 0.099],
        [0.009, 0.108],
        [0.026, 0.108],
        [0.032, 0.104],
        [0.26, 0.104],
        [0.267, 0.11],
        [0.286, 0.11],
        [0.296, 0.1],
        [0.325, 0.083],
        [0.337, 0.056],
        [0.339, 0.032],
        [0.361, 0.035],
        [0.367, 0.029],
        [0.37, 0],
      ].map(([a, b]) => [a * k, b * k]),
      32,
    );
    round(brass, x, y + 0.271 * k, z, r + 0.003 * k, 0.004 * k, r + 0.003 * k, 28);
    wrap('tea' + i, x, y + 0.145 * k, z, 0.1045 * k, 0.211 * k, 2.617, turn + jitter(0.108));
  }
  function run(x: number, z: number, yaw: number, n: number, levels: number) {
    const w = n * 0.286 + 0.05;
    at(x, 0, z, yaw, () => {
      box(black, 0, 1.5, -0.161, w, 2.98, 0.061);
      box(plum, 0, 0.345, 0, w, 0.673, 0.294);
      for (let k = 0; k < n; k++) {
        const u = (k - (n - 1) / 2) * 0.286;
        for (let j = 0; j < 3; j++) {
          const y = 0.163 + j * 0.2;
          box(mahogany, u, y, 0.163, 0.268, 0.188, 0.029);
          box(brass, u, y + 0.024, 0.181, 0.126, 0.056, 0.007);
          print('name' + ((k + j) % 12), u, y + 0.024, 0.185, 0.116, 0.044);
          oval(brass, u, y - 0.041, 0.196, 0.018, 0.014, 0.021, 8);
        }
        for (let l = 0; l < levels; l++) {
          const y = 0.689 + l * 0.446;
          box(mahogany, u, y, 0.006, 0.285, 0.026, 0.272);
          box(brass, u + 0.125, y + 0.196, 0.155, 0.025, 0.038, 0.006, 0.001);
        }
      }
      for (let k = 0; k <= n; k++) box(mahogany, (k - n / 2) * 0.286, 1.796, -0.058, 0.036, 2.209, 0.159);
      for (let j = 0; j < 4; j++) box(j === 2 ? brass : mahogany, 0, 2.914 + j * 0.037, 0, w + 0.006 * j, 0.037, 0.333 + j * 0.025);
      for (let j = 1; j <= levels; j++) {
        const y = 0.645 + j * 0.446;
        // The lip projects just past the lids, lighting the front of the labels.
        box(mahogany, 0, y + 0.027, 0.171, w - 0.018, 0.026, 0.108);
        for (let k = 0; k < n; k++) {
          const u = (k - (n - 1) / 2) * 0.286;
          round(brass, u, y + 0.007, 0.197, 0.026, 0.014, 0.026, 14);
          round(bulb, u, y - 0.001, 0.197, 0.021, 0.003, 0.021, 14);
        }
        strip(0, y - 0.019, 0.248, w * 0.946, 188 * w);
      }
    });
    for (let k = 0; k < n; k++)
      for (let l = 0; l < levels; l++) {
        const u = (k - (n - 1) / 2) * 0.286;
        tin(
          x + Math.cos(yaw) * u + Math.sin(yaw) * 0.024,
          0.702 + l * 0.446,
          z - Math.sin(yaw) * u + Math.cos(yaw) * 0.024,
          (k * 3 + l + Math.floor(rand() * 3)) % 12,
          yaw * 0.701,
        );
      }
  }
  for (let j = 0; j < 4; j++) run(1.584, -0.788 - 1.514 * j, -Math.PI / 2, 5, 5);
  run(-0.011, -6.737, 0, 11, 5);
  for (const z of [-5.424]) run(-1.581, z, Math.PI / 2, 5, 5);
  // Scooping counter along the left, with shallow drawers and a weighing pan.
  box(plum, -1.208, 0.533, -2.36, 1.14, 1.048, 4.435);
  box(mahogany, -1.208, 1.082, -2.36, 1.176, 0.052, 4.458);
  for (let j = 0; j < 12; j++)
    for (let k = 0; k < 5; k++) {
      const z = -0.349 - j * 0.364,
        y = 0.157 + k * 0.194;
      box(mahogany, -0.62, y, z, 0.036, 0.182, 0.346);
      box(brass, -0.599, y + 0.023, z, 0.009, 0.057, 0.132);
      at(-0.593, y + 0.023, z, Math.PI / 2, () => print('name' + j, 0, 0, 0, 0.119, 0.043));
      oval(brass, -0.586, y - 0.041, z, 0.022, 0.015, 0.017);
    }
  for (let j = 0; j < 5; j++)
    for (let k = 0; k < 3; k++) tin(-1.485 + k * 0.194, 1.108, -0.313 - j * 0.208, (k * 5 + j) % 12, 0.413, 0.764);
  box(green, -1.208, 0.542, -0.132, 1.057, 0.895, 0.027);
  print('mark', -1.206, 0.742, -0.116, 0.412, 0.134);
  till(s, -1.145, 1.108, -3.477);
  for (const x of [-0.798, -1.105, -1.421]) {
    const z = -1.535;
    turned(brass, x, 1.108, z, [
      [0, 0],
      [0, 0.075],
      [0.035, 0.06],
      [0.082, 0.025],
      [0.107, 0.119],
      [0.145, 0.136],
      [0.151, 0.135],
      [0.152, 0.131],
      [0.149, 0.129],
      [0.123, 0.12],
      [0.109, 0],
    ]);
    for (let i = 0; i < 142; i++) {
      const a = i * 2.4,
        r = 0.0094 * Math.sqrt(i);
      at(x + r * Math.cos(a), 1.274 - 0.29 * r + jitter(0.005), z + r * Math.sin(a), rand() * Math.PI, () =>
        oval([0x43351b, 0x71642a, 0x8c4721, 0x302e13][i % 4], 0, 0, 0, 0.011, 0.004, 0.005, 6),
      );
    }
  }
  for (let k = 0; k < 6; k++) for (let j = 0; j < 3; j++) tin(-1.564, 1.108 + j * 0.231, -1.993 - k * 0.175, k + j, 1.424, 0.624);
  at(-1.726, 2.263, -1.465, Math.PI / 2, () => {
    box(mahogany, 0, 0, 0, 2.73, 1.43, 0.081);
    box(mirror, 0, 0, 0.046, 2.614, 1.321, 0.021);
    for (const t of [-1, 1]) box(brass, t * 0.73, 0, 0.062, 0.016, 1.321, 0.017);
    tube(0, 0.688, 0.238, 2.537, 728);
  });
  // Gift caddies for sale on the near end of the scooping bench.
  for (let k = 0; k < 2; k++)
    for (let l = 0; l < 4; l++) {
      const x = -0.929 + k * 0.163,
        z = -0.281 - l * 0.186;
      tin(x, 1.108, z, 2 * k + l, 0.351, 0.645);
    }
  for (const z of [-1.067, -3.061, -5.178]) {
    s.room.lamps.push({ kind: 'ball', at: [-0.139, 3.397, z], r: 0.092, color: [1, 0.899, 0.72], lm: 1153 });
  }
  // The narrow right light holds a tea service, gold-edged saucers and gift tins.
  const X = 0.732,
    Z = -0.346;
  round(green, X, 0.361, Z, 0.277, 0.706);
  round(brass, X, 0.733, Z, 0.283, 0.038);
  for (const t of [-1, 1]) rod(brass, [X + t * 0.261, 0.747, Z], [X + t * 0.261, 2.307, Z], 0.009);
  for (let j = 0; j < 4; j++) {
    const y = 0.767 + j * 0.389;
    round(mahogany, X, y, Z, 0.272, 0.028);
    ring(brass, X, y, Z, 0.271, 0.006);
    if (j % 2 === 0) {
      const Y = y + 0.014;
      round(cream, X, Y + 0.012, Z, 0.057, 0.024);
      oval(cream, X, Y + 0.106, Z, 0.113, 0.102, 0.108, 28);
      for (const h of [0.053, 0.156]) ring(brass, X, Y + h, Z, 0.098, 0.002);
      for (let k = -5; k <= 5; k++) {
        const a = k * 0.287,
          x = X + 0.112 * Math.sin(a),
          z = Z + 0.107 * Math.cos(a);
        for (let j = 0; j < 5; j++)
          oval(
            j % 2 ? 0xb5335e : 0x90384c,
            x + 0.006 * Math.sin(j * 1.257) * Math.cos(a),
            Y + 0.105 + 0.006 * Math.cos(j * 1.257),
            z - 0.006 * Math.sin(j * 1.257) * Math.sin(a),
            0.005,
            0.006,
            0.004,
            8,
          );
        oval(brass, x, Y + 0.105, z, 0.004);
      }
      round(brass, X, Y + 0.192, Z, 0.069, 0.011);
      round(cream, X, Y + 0.012, Z, 0.057, 0.024);
      oval(cream, X, Y + 0.208, Z, 0.068, 0.023, 0.068);
      round(brass, X, Y + 0.236, Z, 0.018, 0.026);
      curve(cream, 0.013, [X + 0.093, Y + 0.17, Z], [X + 0.159, Y + 0.178, Z], [X + 0.157, Y + 0.092, Z], [X + 0.092, Y + 0.063, Z]);
      curve(cream, 0.019, [X - 0.086, Y + 0.086, Z], [X - 0.136, Y + 0.107, Z], [X - 0.179, Y + 0.174, Z], [X - 0.205, Y + 0.175, Z]);
      for (const t of [-1, 1]) ring(brass, X + t * 0.107, Y + 0.088, Z + 0.154, 0.048, 0.0016);
      cup(X - 0.107, Y, Z + 0.154, 0xa42e5a);
      cup(X + 0.107, Y, Z + 0.154, 0x90384c);
    } else
      for (let k = 0; k < 5; k++) {
        const a = k * Math.PI * 0.4;
        tin(X + 0.151 * Math.sin(a), y + 0.014, Z + 0.151 * Math.cos(a), (j * 3 + k) % 12, Math.sin(a) * 0.584, 0.732);
      }
    strip(X, y + 0.338, Z + 0.181, 0.323, 122);
  }
  round(green, X, 2.351, Z, 0.28, 0.089);
  ring(brass, X, 2.314, Z, 0.28, 0.007);
  for (let i = 0; i < 3; i++) plate(-0.834, 1.108 + i * 0.021, -2.31);
  at(-1.211, 1.405, -2.643, 0.45, () => {
    box(green, 0, 0, 0, 0.39, 0.594, 0.023);
    print('menu', 0, 0, 0.013, 0.364, 0.551);
  });
  for (const light of s.room.lamps) {
    light.lm *= 1.8;
    if (light.kind === 'strip') light.color = [1, 0.796, 0.594];
  }
  grain(s, 'east-veneer', 0.093);
  return s.room;
}

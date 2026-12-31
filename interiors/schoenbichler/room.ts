import { CylinderGeometry, ExtrudeGeometry, Shape, ShapeGeometry } from 'three';
import { studio, finish, brass, till, type Finish } from '../kit/east.ts';
import { forms } from '../kit/eastForm.ts';
import { fittings, veneer } from '../kit/eastFit.ts';
export function room() {
  const s = studio('schoenbichler', 'Teehandlung Schönbichler', 'r1541661', 4.92, 4.141, 8.881, 3.080981, 2.8875, 0.04);
  const { at, box, round, oval, put, pose, print, strip, jitter, rand } = s;
  const { hoop, cord, loft } = forms(s),
    f = fittings(s);
  const walnut = veneer(0x9e512c),
    honey = veneer(0xb66b36),
    rosewood = veneer(0x5f2a1e),
    cream = finish(0xffeed0, 0.58),
    tin = finish(0x191716, 0.22, 0.33),
    copper = finish(0xca8541, 0.246, 0.776);
  const colors = [0x102a24, 0x19191f, 0x1b4f45, 0x472322].map((c) => finish(c, 0.24, 0.236));
  s.shell(cream, 0x83634b, cream, [-0.938, 0.956], [-1.426, -3.744, -6.194, -7.983], 935);
  for (let i = 0; i < 10; i++)
    for (let j = 0; j < 18; j++)
      box([0xdec19b, 0xe9cda5, 0xdcb494][Math.floor(rand() * 3)], (i - 4.5) * 0.492, 0.006, -0.247 - j * 0.493, 0.49, 0.012, 0.491, 0.001);
  for (const a of [-1, 1]) {
    box(walnut, a * 2, 0.012 + 1.394, -0.0591, 0.918, 2.788, 0.118);
    box(walnut, a * 1.986, 2.914, -4.4393, 0.94, 0.224, 8.878);
    box(rosewood, a * 1.484, 2.887, -4.4393, 0.064, 0.074, 8.873);
    for (let k = 0; k < 41; k++) {
      const z = -0.193 - k * 0.211;
      round(cream, a * 1.586, 3.53, z, 0.016, 0.986, 0.016, 10);
      oval(cream, a * 1.586, 3.533, z, 0.029, 0.176, 0.029, 8);
    }
    box(cream, a * 1.584, 4.006, -4.44, 0.089, 0.068, 8.861);
  }
  const lacquer = finish(0x101015, 0.09, 0.12);
  function tea(i: number, small = false, gilt = false) {
    const mat = gilt ? finish(0xd2b269, 0.31, 0.68) : lacquer,
      r = small ? 0.051 : 0.137,
      h = small ? 0.123 : 0.257;
    round(mat, 0, h / 2, 0, r, h, r, 40);
    at(
      0,
      h,
      0,
      0,
      () => {
        loft(
          mat,
          [
            [0, r, r],
            [0.009, r * 1.008, r * 1.008],
            [0.014, r * 0.928, r * 0.928],
            [0.038, r * 0.84, r * 0.84],
            [0.051, r * 0.677, r * 0.677],
            [0.055, r * 0.605, r * 0.605],
          ],
          32,
        );
        round(mat, 0, 0.066, 0, r * 0.606, 0.023);
        round(mat, 0, 0.08, 0, r * 0.623, 0.012, r * 0.601);
      },
      0,
      0,
      small ? 0.57 : 1,
    );
    for (const y of [0.006, h - 0.005, h + 0.004]) hoop(brass, 0, y, 0, r, 0.0024, false, 32);
    if (!gilt)
      put(
        'enamel' + r,
        () => new CylinderGeometry(r + 0.00055, r + 0.00055, h * 0.87, 32, 1, true, -1.03, 2.06),
        { ...finish(0xffffff, 0.09, 0.12), map: 'interiors/schoenbichler/' + (i % 12) + '.png' },
        pose(0, h * 0.5, 0),
      );
    else {
      box(brass, 0, 0.101, r, 0.112, 0.074, 0.005);
      box(cream, 0, 0.101, r + 0.003, 0.104, 0.068, 0.003);
    }
  }
  function bay(id: number) {
    box(rosewood, 0, 1.538, -0.156, 1.191, 2.04, 0.045);
    box(walnut, 0, 0.265, 0, 1.277, 0.502, 0.366);
    for (const a of [-1, 1]) {
      box(honey, a * 0.313, 0.27, 0.194, 0.602, 0.448, 0.021);
      box(walnut, a * 0.313, 0.27, 0.21, 0.542, 0.386, 0.009);
      oval(brass, a * 0.053, 0.389, 0.228, 0.016);
      box(walnut, a * 0.619, 1.538, 0.017, 0.043, 2.04, 0.394);
      round(honey, a * 0.604, 1.5, 0.245, 0.029, 1.952, 0.029, 16);
      for (let j = 0; j < 4; j++) round(rosewood, a * 0.604, 2.479 + j * 0.026, 0.245, 0.033 + j * 0.009, 0.026, 0.042 + j * 0.009, 16);
    }
    for (let j = 0; j < 5; j++) {
      const y = 0.535 + j * 0.39;
      box(honey, 0, y, 0.038, 1.194, 0.029, 0.366);
      box(brass, 0, y, 0.222, 1.187, 0.009, 0.005);
      strip(0, y + 0.322, 0.346, 1.149, 315);
      for (let k = 0; k < 4; k++)
        at((k - 1.5) * 0.288, y + 0.015, 0.037 + jitter(0.009), jitter(0.116), () =>
          tea((j === 2 ? 8 : 4 * (j % 2)) + ((k + id) % 4), false, id === 2 && j < 3 && k < 2),
        );
    }
    box(walnut, 0, 2.594, 0.06, 1.281, 0.069, 0.49);
    box(honey, 0, 2.639, 0.065, 1.288, 0.023, 0.54);
    f.tube(0, 2.523, 0.246, 1.102, 462);
  }
  for (const a of [-1, 1]) for (let i = 0; i < 5; i++) at(a * 2.26, 0, -1.888 - i * 1.33, (-a * Math.PI) / 2, () => bay(i + (a > 0 ? 1 : 0)));
  for (let i = -1; i <= 1; i++) at(i * 1.317, 0, -8.683, 0, () => bay(i + 2));
  // Rounded plan is carried through all the mouldings down to the red foot.
  function slab(m: Finish, w: number, d: number, y: number, h: number, r: number) {
    const x = w / 2,
      z = d / 2;
    put(
      'slab' + [w, d, h, r],
      () => {
        const outline = new Shape();
        outline.moveTo(-x + r, -z);
        outline.lineTo(x - r, -z);
        outline.quadraticCurveTo(x, -z, x, -z + r);
        outline.lineTo(x, z - r);
        outline.quadraticCurveTo(x, z, x - r, z);
        outline.lineTo(-x + r, z);
        outline.quadraticCurveTo(-x, z, -x, z - r);
        outline.lineTo(-x, -z + r);
        outline.quadraticCurveTo(-x, -z, -x + r, -z);
        return new ExtrudeGeometry(outline, { depth: h, bevelEnabled: false, curveSegments: 10 }).rotateX(-Math.PI / 2);
      },
      m,
      pose(0, y, 0),
    );
  }
  function counter(w: number) {
    slab(0x9d2019, w, 0.728, 0, 0.127, 0.128);
    slab(rosewood, w + 0.008, 0.732, 0.127, 0.023, 0.129);
    slab(walnut, w - 0.03, 0.688, 0.15, 0.642, 0.118);
    for (const a of [-1, 1]) {
      box(rosewood, a * (w - 0.264) * 0.246, 0.467, 0.35, (w - 0.264) * 0.467, 0.566, 0.018, 0.008);
      box(honey, a * (w - 0.264) * 0.246, 0.467, 0.364, (w - 0.264) * 0.436, 0.532, 0.011);
      box(walnut, a * (w - 0.264) * 0.246, 0.467, 0.374, (w - 0.264) * 0.419, 0.513, 0.009);
      for (let k = 0; k < 4; k++) round(honey, a * (w * 0.5 - 0.119 - k * 0.012), 0.467, 0.354, 0.005, 0.611, 0.005, 12);
    }
    slab(rosewood, w, 0.729, 0.792, 0.029, 0.118);
    slab(honey, w + 0.033, 0.771, 0.821, 0.066, 0.136);
    slab(brass, w + 0.035, 0.773, 0.858, 0.004, 0.136);
  }
  function scale() {
    for (const a of [-1, 1]) for (const b of [-1, 1]) round(tin, a * 0.111, 0.017, b * 0.081, 0.022, 0.034);
    box(copper, 0, 0.093, 0, 0.311, 0.118, 0.246, 0.022);
    box(brass, 0, 0.049, 0, 0.322, 0.025, 0.249, 0.01);
    round(brass, 0, 0.207, 0.034, 0.079, 0.119, 0.064);
    oval(brass, 0, 0.242, 0.05, 0.079, 0.083, 0.082, 24);
    oval(copper, 0, 0.248, 0.132, 0.027, 0.027, 0.005);
    function fan() {
      const q = new Shape();
      q.moveTo(-0.033, 0);
      q.lineTo(-0.13, 0.267);
      q.quadraticCurveTo(-0.132, 0.288, -0.087, 0.302);
      q.quadraticCurveTo(0, 0.334, 0.087, 0.302);
      q.quadraticCurveTo(0.132, 0.288, 0.13, 0.267);
      q.lineTo(0.033, 0);
      q.closePath();
      return q;
    }
    put(
      'fan',
      () => new ExtrudeGeometry(fan(), { depth: 0.071, bevelSize: 0.012, bevelThickness: 0.011, bevelSegments: 4 }),
      brass,
      pose(0, 0.283, 0.013),
    );
    put(
      'dial',
      () => {
        const g = new ShapeGeometry(fan(), 28),
          { position: p, uv } = g.attributes;
        for (let k = 0; k < p.count; k++) uv.setXY(k, (p.getX(k) + 0.13) / 0.26, p.getY(k) / 0.319);
        return g;
      },
      { ...finish(0xffffff, 0.28), map: 'interiors/schoenbichler/scale.png' },
      pose(0, 0.283, 0.0954),
    );
    at(0, 0.309, 0.097, 0, () => box(tin, 0, 0.106, 0, 0.002, 0.213, 0.001, 0), 0, 0.18);
    oval(brass, 0, 0.309, 0.101, 0.009);
    cord(copper, 0.015, [
      [-0.084, 0.104, 0],
      [-0.231, 0.119, 0],
      [-0.241, 0.166, 0],
    ]);
    at(-0.241, 0.166, 0, 0, () => {
      round(brass, 0, 0.013, 0, 0.053, 0.026, 0.069);
      loft(brass, [
        [0.026, 0.066, 0.066],
        [0.057, 0.122, 0.122],
        [0.099, 0.143, 0.143],
      ]);
      hoop(brass, 0, 0.099, 0, 0.143, 0.004);
    });
    at(
      0.216,
      0.046,
      0.112,
      -0.53,
      () => {
        round(brass, 0, 0, 0, 0.041, 0.093, 0.038, 26);
        round(rosewood, 0, 0.103, 0, 0.013, 0.117, 0.016);
        hoop(brass, 0, 0.044, 0, 0.039, 0.002);
      },
      0,
      -1.55,
    );
  }
  // Gallery return across the rear of the aisle.
  box(rosewood, 0, 3.396, -8.84, 3.03, 1.468, 0.069);
  for (let j = -7; j <= 7; j++) box(walnut, 0.319 * j, 3.408, -8.79, 0.304, 1.356, 0.021);
  for (const y of [2.693, 2.801, 3.98]) box(honey, 0, y, -8.343, 3.03, 0.089, 0.793);
  for (let k = -7; k <= 7; k++) {
    round(cream, k * 0.201, 3.39, -7.983, 0.017, 1.104);
    oval(cream, k * 0.201, 3.37, -7.983, 0.031, 0.178, 0.031);
  }
  box(rosewood, 0, 2.737, -7.919, 3.03, 0.11, 0.055);
  function pot(c: Finish) {
    loft(
      c,
      [
        [0, 0.061, 0.061],
        [0.022, 0.089, 0.089],
        [0.077, 0.104, 0.104],
        [0.13, 0.081, 0.081],
        [0.144, 0.061, 0.061],
      ],
      48,
    );
    round(c, 0, 0.148, 0, 0.062, 0.015, 0.051);
    oval(brass, 0, 0.166, 0, 0.016, 0.012, 0.016);
    hoop(brass, 0, 0.14, 0, 0.067, 0.002);
    hoop(brass, 0, 0.018, 0, 0.086, 0.002);
    cord(c, 0.026, [
      [-0.073, 0.04, 0],
      [-0.124, 0.067, 0],
      [-0.148, 0.137, 0],
      [-0.182, 0.154, 0],
    ]);
    cord(c, 0.012, [
      [0.073, 0.115, 0],
      [0.137, 0.126, 0],
      [0.149, 0.064, 0],
      [0.081, 0.035, 0],
    ]);
    for (let j = -5; j <= 5; j++) oval(brass, 0.1 * Math.sin(j * 0.207), 0.077, 0.1 * Math.cos(j * 0.207), 0.005);
  }
  at(-0.585, 0.012, -0.486, 0, () => {
    counter(1.357);
    at(0.187, 0.887, -0.102, -0.174, scale);
    at(-0.449, 0.887, -0.165, 0.061, () => pot(colors[2]));
    for (const k of [0, 6, 7, 8]) at((k - 4) * 0.144, 0.887, 0.22 + jitter(0.036), jitter(0.158), () => tea(k, true));
    at(0.016, 0.887, 0.202, -0.132, () => {
      // The open tasting caddy exposes the cut tea leaves and brass measure.
      round(colors[2], 0, 0.082, 0, 0.083, 0.164, 0.083, 48);
      print('3', 0, 0.08, 0.084, 0.092, 0.12);
      hoop(brass, 0, 0.164, 0, 0.082, 0.003);
      round(0x302619, 0, 0.163, 0, 0.078, 0.003);
      for (let k = 0; k < 288; k++) {
        const a = k * 2.39997,
          r = 0.074 * Math.sqrt(k / 288);
        at(
          r * Math.sin(a),
          0.166 + rand() * 0.004,
          r * Math.cos(a),
          jitter(3),
          () => oval([0x352311, 0x51431c, 0x231916, 0xb67e34][k % 4], 0, 0, 0, 0.0016, 0.0016, 0.006, 6),
          jitter(0.342),
        );
      }
      oval(brass, 0.022, 0.179, 0.017, 0.024, 0.007, 0.032);
      at(0.084, 0.195, 0.013, 0, () => box(brass, 0, 0, 0, 0.106, 0.004, 0.012, 0.002), 0, 0.231);
    });

    print('sign', 0, 0.473, 0.387, 0.475, 0.104);
  });
  // An open sample box with six paper packets and a porcelain tasting cup.
  function sample() {
    box(honey, 0, 0.024, 0, 0.281, 0.048, 0.196);
    for (let i = -1; i <= 1; i++)
      for (let j = 0; j < 2; j++)
        at(i * 0.087, 0.048, j * 0.089 - 0.044, jitter(0.024), () => {
          box(cream, 0, 0.012, 0, 0.083, 0.024, 0.083);
          print('' + (i + j * 3 + 1), 0, 0.0242, 0, 0.069, 0.076, -Math.PI / 2);
        });
    at(
      0,
      0.031,
      -0.099,
      0,
      () => {
        box(rosewood, 0, 0.094, 0, 0.282, 0.188, 0.019);
        print('sign', 0, 0.104, 0.01, 0.259, 0.058);
      },
      -0.264,
    );
  }
  for (const a of [-1, 1])
    at(a * 2.296, 0, -0.601, (-a * Math.PI) / 2, () => {
      box(walnut, 0, 1.339, 0, 0.916, 2.65, 0.192);
      for (let j = 0; j < 5; j++) {
        box(honey, 0, 0.642 + j * 0.381, 0.251, 0.903, 0.024, 0.308);
        for (let k = -1; k <= 1; k++)
          at(k * 0.289, 0.654 + j * 0.381, 0.246, jitter(0.104), () => tea(k + 1 + (j === 2 ? 8 : 0), false, j === 4 && k === 0));
        strip(0, 0.96 + j * 0.381, 0.516, 0.89, 213);
      }
      f.tube(0, 2.614, 0.294, 0.879, 382);
    });
  at(-0.878, 0.899, -0.322, 0.076, sample);
  at(-0.072, 0.899, -0.564, -0.36, () => {
    round(cream, 0, 0.01, 0, 0.077, 0.019, 0.082);
    round(cream, 0, 0.049, 0, 0.031, 0.064, 0.052);
    round(0x884d19, 0, 0.081, 0, 0.047, 0.003);
    hoop(brass, 0, 0.082, 0, 0.052, 0.002);
    hoop(cream, 0.053, 0.055, 0, 0.019, 0.004, true);
  });
  for (const a of [-1, 1])
    at(a * 0.989, 0.012, -2.679, -a * 0.34, () => {
      counter(1.646);
      if (a > 0) at(0.11, 0.887, -0.068, -a * 0.14, scale);
      else for (let k = -1; k <= 1; k++) at(0.135 + k * 0.295, 0.887, -0.092, jitter(0.11), () => tea(k + 4, false, k === 0));
      at(-0.528, 0.887, 0.047, -0.41, () => pot(a > 0 ? cream : tin));
      for (let j = -2; j <= 2; j++) at(j * 0.136, 0.887, 0.28, jitter(0.144), () => tea(j + 4, true));
    });
  at(0.059, 0.012, -6.445, 0, () => {
    counter(2.372);
    till(s, 0.641, 0.887, 0.07);
    at(-0.576, 0.887, 0.028, 0.094, sample);
  });
  for (let i = 0; i < 8; i++)
    at(0, 3.319, -2.447, (i * Math.PI) / 4, () => {
      cord(brass, 0.012, [
        [0, 0.119, 0],
        [0, -0.106, 0.199],
        [0, -0.124, 0.38],
        [0, 0.002, 0.419],
      ]);
      round(cream, 0, 0.062, 0.419, 0.023, 0.126);
      oval({ ...cream, glow: [2, 1.36, 0.63] }, 0, 0.158, 0.419, 0.029, 0.062, 0.029);
    });
  round(brass, 0, 3.732, -2.447, 0.016, 0.804);
  oval(brass, 0, 3.327, -2.447, 0.092, 0.154, 0.092);
  s.room.lamps.push({ kind: 'ball', at: [0, 3.097, -2.447], lm: 936, r: 0.21, color: [1, 0.707, 0.415] });
  box(tin, -0.579, 2.373, -0.55, 0.486, 0.361, 0.057);
  print('tea', -0.579, 2.471, -0.521, 0.467, 0.066);
  print('sign', -0.579, 2.317, -0.521, 0.478, 0.105);
  for (const a of [-1, 1]) round(brass, -0.579 + a * 0.189, 3.346, -0.55, 0.003, 1.587);
  f.tube(-0.589, 2.726, -0.241, 1.311, 573);
  for (const l of s.room.lamps) if (l.kind === 'strip') l.color = [1, 0.727, 0.421];
  return s.room;
}

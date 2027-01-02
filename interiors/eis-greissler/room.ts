import { PlaneGeometry, QuadraticBezierCurve3, SphereGeometry, TubeGeometry, Vector3 } from 'three';
import { studio, finish } from '../kit/east.ts';
import { fittings } from '../kit/eastFit.ts';
import type { Interior } from '../types.ts';

export function room(): Interior {
  const s = studio('eis-greissler', 'Eis-Greissler', 'context-6', 2.6, 4.16, 6.92, 1.24, 3.01);
  const { box, at, oval, round, print, strip, jitter, rand } = s;
  const { windowGlass } = fittings(s);
  const white = 0xf3f0eb,
    trim = 0xebe8e0,
    metal = finish(0xc5cacc, 0.24, 0.76),
    ink = 0x143849,
    blue = 0x97bbce,
    dark = 0x292728;
  const turn = Math.PI / 2;
  s.shell(white, trim, white, [], []);
  for (let i = -5; i < 5; i++)
    for (let j = 0; j < 27; j++) {
      const x = (i + 0.5) * 0.26,
        z = (-(j + 0.5) * 6.92) / 27;
      const worn = j < 13 && Math.abs(x - 0.13 * Math.sin(j / 4)) < 0.42 + rand() * 0.2;
      const tile = worn ? 'queue' : 'karo';
      s.put(
        tile,
        () => new PlaneGeometry(0.26, 6.92 / 27),
        { ...finish(0xffffff, worn ? 0.59 : 0.25), map: 'interiors/eis-greissler/' + tile + '.png' },
        s.pose(x, 0.002, z, (Math.abs(i + 3 * j) % 2) * Math.PI, -turn),
      );
    }
  // Deep lintel over the service aisle.
  box(trim, 0, 3.235, -5.985, 2.6, 1.85, 1.86);
  for (let i = -5; i < 5; i++)
    for (let j = 0; j < 7; j++) print('karo', (i + 0.5) * 0.26, 2.31 + ((j + 0.5) * 1.85) / 7, -5.053, 0.26, 1.85 / 7);
  for (const side of [-1, 1]) {
    at(side * 1.3, 0, -3.46, -side * turn, () => {
      box(0xc9c8c4, 0, 0.148, 0.022, 6.92, 0.295, 0.044, 0.009);
      box(0xa09d96, 0, 0.023, 0.026, 6.92, 0.042, 0.052);
      box(0xd9d7cf, 0, 0.278, 0.029, 6.92, 0.036, 0.058, 0.009);
      for (let j = 0; j < 6; j++) {
        const x = j - 2.5,
          z = 0.014 + jitter(0.001);
        box(0xbab8b1, x, 1.231, 0.006, 0.988, 1.87, 0.012, 0.005);
        box(trim, x, 1.231, z - 0.002, 0.945, 1.816, 0.004, 0.002);
        print('panel' + ((j + side + 1) % 3), x, 1.231, z + 0.0003, 0.938, 1.808);
        for (const edge of [-1, 1]) {
          box(trim, x + edge * 0.477, 1.231, 0.019, 0.016, 1.863, 0.024, 0.006);
          box(trim, x, 1.231 + edge * 0.917, 0.019, 0.95, 0.022, 0.024, 0.007);
        }
      }
      const outlet = side * 2.59;
      box(trim, outlet, 0.423, 0.024, 0.158, 0.084, 0.023, 0.007);
      for (const t of [-1, 1]) {
        oval(0xbdbbb5, outlet + 0.037 * t, 0.423, 0.036, 0.026, 0.026, 0.003);
        for (const g of [-1, 1]) oval(dark, outlet + 0.037 * t + g * 0.009, 0.423, 0.039, 0.0025);
      }
      box(trim, 0, 2.25, 0.039, 6.92, 0.11, 0.078);
      box(trim, 0, 2.18, 0.025, 6.92, 0.044, 0.05);
      for (let k = 0; k < 7; k++) box(trim, k - 3, 1.23, 0.015, 0.041, 1.87, 0.03);
      box({ ...finish(white), glow: [2.8, 2.24, 1.76] }, 0, 2.307, 0.058, 6.92, 0.014, 0.031);
      for (let k = 0; k < 4; k++) strip(-2.57 + k * 1.71, 2.33, 0.057, 1.67, 830);
      const x = side * 1.5;
      box(metal, x, 1.45, 0.037, 0.79, 1.164, 0.042);
      print(side === 1 ? 'tafel' : 'karte', x, 1.45, 0.059, 0.767, 1.14);
      for (const a of [-1, 1]) for (const b of [-1, 1]) oval(metal, x + a * 0.378, 1.45 + b * 0.565, 0.06, 0.006);
      if (side === 1) print('wort', x, 2.916, 0.003, 1.18, 0.472);
      // Cupboard doors and small porcelain drawer knobs.
      for (let j = 0; j < 6; j++)
        for (let i = 0; i < 5; i++) {
          const u = -side * (0.62 + i * 0.204),
            y = 0.52 + j * 0.29;
          box(trim, u, y, 0.042, 0.201, 0.286, 0.032);
          box(white, u, y, 0.06, 0.174, 0.258, 0.012);
          oval(metal, u, y + 0.04, 0.084, 0.018);
        }
    });
  }
  for (const [z, y, r] of [
    [-1.66, 2.998, 0.157],
    [-4.115, 2.874, 0.183],
  ]) {
    round(metal, 0, 4.137, z, 0.068, 0.044);
    round(dark, 0, (4.115 + y + r) / 2, z, 0.004, 4.115 - y - r);
    round(metal, 0, y + r, z, 0.028, 0.045);
    oval({ ...finish(white), glow: [4, 3.5, 2.9] }, 0, y, z, r, r, r, 48);
    s.room.lamps.push({ kind: 'ball', at: [0, y, z], r, lm: 4050, color: [1, 0.8, 0.64] });
  }
  // The operator's axial view shows a transverse checked arch at the
  // entrance, then a much shallower plaster vault above the two pendants.
  const checked = { ...finish(0xfdfcf8, 0.36), map: 'interiors/eis-greissler/karo.png' };
  function arch(name: string, half: number, rise: number, spring: number, start: number, length: number, enamel: boolean) {
    const arc = new PlaneGeometry(2 * half, length, 96, 1);
    const { position, uv } = arc.attributes;
    let distance = 0;
    for (let i = 0; i <= 96; i++) {
      const angle = (i / 96 - 0.5) * Math.PI;
      const x = half * Math.sin(angle),
        y = spring + rise * Math.cos(angle);
      if (i) distance += Math.hypot(x - position.getX(i - 1), y - position.getY(i - 1));
      for (const row of [0, 1]) {
        const k = i + row * 97;
        position.setXYZ(k, x, y, -start - row * length);
        uv.setXY(k, distance / 0.26, (row * length) / 0.26);
      }
    }
    arc.computeVertexNormals();
    s.put(name, () => arc, enamel ? checked : white, s.pose(0, 0, 0));
  }
  arch('plaster', 1.3, 0.495, 3.661, 0, 5.055, false);
  arch('reveal', 0.62, 0.62, 2.39, 0, 0.45, true);
  for (const side of [-1, 1]) {
    const reveal = new PlaneGeometry(0.45, 2.388);
    const { uv } = reveal.attributes;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * 0.45) / 0.26, (uv.getY(i) * 2.388) / 0.26);
    s.put('return', () => reveal, checked, s.pose(side * 0.62, 1.196, -0.225, -side * turn));
    // The previous plaster face was coplanar with the checked return.
    // Recess it by the thickness of the covering, down to floor level.
    box(trim, side * 0.962, 1.195, -0.225, 0.676, 2.39, 0.45, 0.004);
  }
  // Fill the back of the entrance wall above and beside the opening.
  const back = new PlaneGeometry(1.24, 1.77, 96, 1);
  for (let i = 0; i <= 96; i++) {
    const angle = (i / 96 - 0.5) * Math.PI;
    for (const j of [0, 1])
      back.attributes.position.setXYZ(i + j * 97, -0.62 * Math.sin(angle), j ? 2.39 + 0.62 * Math.cos(angle) : 4.16, -0.45);
  }
  back.computeVertexNormals();
  s.put('spandrel', () => back, trim, s.pose(0, 0, 0));
  for (const side of [-1, 1]) box(trim, side * 0.96, 3.275, -0.225, 0.68, 1.77, 0.45, 0);
  // The checked cow is a projecting wall mount. Its pattern follows the
  // elevation of the animal, including across the jaw and neck.
  const horn = finish(0x182128, 0.21);
  at(-1.294, 2.966, -2.85, -0.17, () => {
    oval(horn, 0.022, 0, 0, 0.025, 0.285, 0.214, 48);
    oval(dark, 0.046, 0, 0, 0.016, 0.261, 0.194, 48);
    function part(x: number, y: number, z: number, a: number, b: number, c: number, roll: number) {
      const g = new SphereGeometry(1, 48, 32).scale(a, b, c).rotateZ(roll).translate(x, y, z);
      const { position, uv } = g.attributes;
      for (let i = 0; i < position.count; i++) uv.setXY(i, position.getX(i) / 0.19, position.getY(i) / 0.19);
      s.put('porcelain' + x, () => g, checked, s.pose(0, 0, 0));
    }
    part(0.144, 0.012, 0, 0.193, 0.152, 0.137, 0.12);
    part(0.298, 0.066, 0, 0.145, 0.162, 0.132, -0.3);
    part(0.424, 0.039, 0, 0.169, 0.088, 0.095, -0.46);
    oval(horn, 0.563, -0.019, 0, 0.042, 0.049, 0.089, 32);
    for (const t of [-1, 1]) {
      const ear = new SphereGeometry(1, 32, 16).scale(0.063, 0.034, 0.088).rotateZ(0.77);
      s.put('ear', () => ear, trim, s.pose(0.22, 0.142, t * 0.127));
      oval(white, 0.361, 0.121, t * 0.112, 0.029, 0.02, 0.014, 24);
      oval(horn, 0.369, 0.122, t * 0.122, 0.016, 0.017, 0.008, 24);
      oval(dark, 0.594, -0.011, t * 0.041, 0.009, 0.013, 0.014);
      const curve = new QuadraticBezierCurve3(
        new Vector3(0.245, 0.18, t * 0.086),
        new Vector3(0.218, 0.283, t * 0.179),
        new Vector3(0.328, 0.348, t * 0.189),
      );
      const tip = new TubeGeometry(curve, 24, 0.041, 16, false);
      const { position } = tip.attributes;
      for (let i = 0; i < position.count; i++) {
        const f = Math.floor(i / 17) / 24,
          p = curve.getPointAt(f);
        const v = new Vector3().fromBufferAttribute(position, i).lerp(p, f ** 1.6);
        position.setXYZ(i, v.x, v.y, v.z);
      }
      tip.computeVertexNormals();
      s.put('horn' + t, () => tip, horn, s.pose(0, 0, 0));
    }
  });
  const binX = 1.071,
    binZ = -1.049;
  round(metal, binX, 0.261, binZ, 0.12, 0.518, 0.152);
  round(dark, binX, 0.525, binZ, 0.156, 0.047, 0.16);
  round(0x77736c, binX, 0.55, binZ, 0.161, 0.027);
  round(0x211f21, binX, 0.564, binZ, 0.133, 0.002);
  for (let j = 0; j < 32; j++)
    at(binX, 0, binZ, (j * Math.PI) / 16, () => oval(0x979390, 0, 0.552 + jitter(0.006), 0.151, 0.021, 0.019, 0.015));
  // Swallows painted on the high checked frieze.
  for (const [x, y, angle] of [
    [0.68, 2.97, 0.23],
    [-0.89, 3.38, -0.27],
    [-0.71, 3.57, 0.42],
  ]) {
    at(
      x,
      y,
      -5.045,
      0,
      () => {
        oval(dark, 0, 0, 0, 0.057, 0.019, 0.002);
        for (const side of [-1, 1]) {
          at(0.046 * side, 0.036, 0, 0, () => oval(dark, 0, 0, 0, 0.072, 0.018, 0.002), 0, side * 0.64);
          at(-0.056, 0.018 * side, 0, 0, () => oval(dark, 0, 0, 0, 0.048, 0.008, 0.002), 0, -side * 0.43);
        }
      },
      0,
      angle,
    );
  }
  // Open dresser with a passage to its right.
  box(ink, -0.405, 1.15, -6.57, 1.66, 2.29, 0.14);
  for (const x of [-1.237, -0.405, 0.427]) box(trim, x, 1.14, -6.283, 0.069, 2.28, 0.56);
  for (const y of [0.91, 1.22, 1.66, 2.109, 2.23]) box(white, -0.405, y, -6.284, 1.72, 0.044, 0.565);
  for (const y of [1.66, 2.109]) {
    box({ ...finish(white), glow: [2.1, 1.84, 1.51] }, -.405, y-.027, -6.045, 1.569, .01, .021);
    strip(-.405, y-.04, -6.046, 1.55, 255);
  }
  box(trim, -0.405, 0.445, -6.283, 1.64, 0.89, 0.56);
  for (let j = 0; j < 4; j++) {
    const x = -1.036 + j * 0.414;
    round(white, x, 1.765, -6.2, 0.058, 0.159, 0.089);
    for (let k = 0; k < 16; k++) {
      const dx = jitter(0.116),
        dz = jitter(0.094);
      oval(k < 9 ? 0x557039 : [0xe2a14e, 0xd57767, white][k % 3], x + dx, 1.91 + rand() * 0.094, -6.2 + dz, 0.034, 0.04, 0.032);
    }
  }
  for (let i = 0; i < 6; i++) {
    const x = -1.115 + i * 0.121;
    round(i % 2 ? white : blue, x, 1.057, -6.14, 0.042, 0.238, 0.051);
    box(trim, x, 1.36, -6.177, 0.112, 0.228, 0.184);
    box(blue, x, 1.35, -6.081, 0.102, 0.03, 0.008);
  }
  for (let k = 0; k < 3; k++) {
    box(white, 0.009, 1.31 + k * 0.122, -6.191, 0.451, 0.119, 0.291);
    box(ink, 0.009, 1.31 + k * 0.122, -6.042, 0.411, 0.03, 0.008);
  }
  function cones(x: number, y: number, z: number, n: number) {
    round(0xc7883e, x, y + 0.086, z, 0.005, 0.172, 0.048);
    for (let j = 0; j < n; j++) round(j % 2 ? 0xe0a856 : 0xce8e42, x, y + 0.173 + j * 0.02, z, 0.047, 0.02, 0.049, 20);
  }
  for (let k = 0; k < 5; k++) cones(-0.264 + 0.134 * k, 0.938, -6.17, 3 + Math.floor(rand() * 7));
  // Refrigerated case, two inclined ranks of stainless steel pans.
  const cx = -0.303;
  box(metal, cx, 0.114, -3.759, 1.876, 0.228, 0.961);
  for (let i = 0; i < 6; i++) box(dark, cx, 0.047 + 0.023 * i, -3.273, 1.445, 0.011, 0.012, 0.002);
  box(white, cx, 0.416, -3.746, 1.934, 0.427, 1.04, 0.019);
  box(metal, cx, 0.657, -3.746, 1.938, 0.059, 1.047);
  const colours = [
    0xffeeb6, 0xebd7b3, 0xbb6a52, 0x754732, 0xf8e7d0, 0xefe1d1, 0xc12e53, 0xb8ca6b, 0xfaeaca, 0xd8c98a, 0xf8f3e3, 0xc18669, 0x843455,
    0xe2c591, 0xf8e9bf, 0xffefe2, 0xe4d8c2, 0xf6e7d7,
  ];
  at(
    cx,
    0.785,
    -3.743,
    0,
    () => {
      box(metal, 0, -0.135, 0, 1.887, 0.25, 0.874);
      for (let j = 0; j < 2; j++)
        for (let i = 0; i < 9; i++) {
          const x = (i - 4) * 0.205,
            z = 0.195 - j * 0.414,
            c = colours[j * 9 + i];
          box(metal, x, 0.01, z, 0.201, 0.05, 0.399, 0.018);
          box(c, x, 0.035, z, 0.183, 0.038, 0.376, 0.016);
          for (let k = 0; k < 9; k++) oval(c, x + jitter(0.024), 0.052 + jitter(0.006), z + (k - 4) * 0.037, 0.061, 0.017, 0.034);
          if (i % 3 === 1) for (let k = 0; k < 30; k++) oval(0x73422f, x + jitter(0.07), 0.065, z + jitter(0.149), 0.004, 0.003, 0.007, 8);
          box(white, x, 0.062, z + 0.179, 0.141, 0.006, 0.031, 0.002);
        }
    },
    0.322,
  );
  for (const x of [cx - 0.94, cx + 0.94]) {
    box(metal, x, 0.924, -3.737, 0.034, 0.505, 1.009);
    box(metal, x, 1.217, -3.73, 0.033, 0.034, 1.037);
  }
  box(metal, cx, 1.22, -3.243, 1.925, 0.036, 0.044);
  windowGlass(cx, 0.953, -3.242, 1.847, 0.539);
  windowGlass(cx, 1.235, -3.745, 1.866, 0.966, -turn);
  strip(cx, 1.18, -3.28, 1.79, 337);
  for (const x of [-1.052, 0.448]) {
    box(blue, x, 1.307, -3.883, 0.286, 0.138, 0.172);
    cones(x - 0.057, 1.293, -3.883, 16);
    for (let i = 0; i < 15; i++) round(i % 3 ? white : blue, x + 0.06, 1.38 + 0.022 * i, -3.887, 0.044, 0.052, 0.049);
  }
  box(white, cx, 1.299, -3.893, 0.342, 0.123, 0.223);
  box(ink, cx, 1.323, -3.778, 0.257, 0.046, 0.011);
  // Finger marks beside the case handle, a card holder, paper napkins and tasting spoons.
  print('corner', 0.51, 0.548, -3.225, 0.244, 0.118);
  box(metal, 0.518, 1.284, -3.476, 0.212, 0.105, 0.034);
  print('preis', 0.518, 1.284, -3.458, 0.201, 0.079);
  box(metal, -0.713, 1.29, -3.551, 0.139, 0.106, 0.105);
  for (let j = 0; j < 23; j++) box(0xf4efdf, -0.713 + jitter(0.003), 1.321 + jitter(0.006), -3.551 + j * 0.001, 0.122, 0.146, 0.001, 0);
  round(blue, 0.143, 1.304, -3.545, 0.044, 0.137, 0.058);
  for (let j = 0; j < 15; j++)
    at(
      0.143 + jitter(0.029),
      1.337,
      -3.545 + jitter(0.024),
      rand() * 6.28,
      () => {
        const wood = j % 2 ? 0xd6bb8b : 0xe4cda7;
        box(wood, 0, 0.046, 0, 0.009, 0.125, 0.003, 0.001);
        oval(wood, 0, 0.113, 0, 0.011, 0.017, 0.003);
      },
      0,
      jitter(0.34),
    );
  // Sky entering high in the doorway reaches the queue. Light bouncing off
  // the pavement comes through the foot of the glass onto the vault.
  // Diffuse daylight through the glazed entrance, measured on the
  // white counter and the sides of the queue in the operator's photo.
  s.room.lamps.push({ kind:'daySpot', at:[0,.92,.025], to:[-.23,-.464,-3.24], beam:28, r:.43, lm:1550, color:[.7,.841,1] });
  for (const side of [-1,1])
    s.room.lamps.push({ kind:'daySpot', at:[0,1.58,.025], to:[1.3*side,-.25,-2.8], beam:31, r:.34, lm:4660, color:[1,.93,.88] });
  for (const [height, dy, lm] of [
    [2.58, -2.58, 2780],
    [0.32, 3.84, 3350],
  ]) {
    s.room.lamps.push({ kind: 'daySpot', at: [0, height, 0.025], to: [0, dy, -2.08], beam: 42, r: 0.46, lm, color: height<1 ? [1,.81,.681] : [.91,.945,1] });
  }
  const photo = 'https://www.eis-greissler.at/wp-content/uploads/2023/02/eisladen-wien-innere-stadt.jpg';
  s.room.boards = {
    preis: {
      photo,
      source:
        'Der Standard, 13 March 2026, Vienna branch, https://www.derstandard.at/story/3000000312208/so-viel-kostet-2026-eine-kugel-eis-in-wiener-eissalons',
    },
    karte: { photo, sharp: true },
    tafel: { photo, sharp: true },
    wort: { photo, sharp: true, painted: true },
  };
  return s.room;
}

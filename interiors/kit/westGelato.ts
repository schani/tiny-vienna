import { Color, CylinderGeometry, Float32BufferAttribute, PlaneGeometry } from 'three';
import { finish, type Studio } from './east.ts';
import { chrome, cream } from './west.ts';
import { glass } from './westFit.ts';
import { black } from './westCafe.ts';

const flavors = [
  // Base, ripple, garnish.
  [0xffeaab, 0xeab24c, 0xfff4d9],
  [0x673021, 0x3f1612, 0x34160d],
  [0xf2848d, 0xb91e2e, 0xd82c32],
  [0xb3c168, 0x7a8e31, 0x65752c],
  [0xfff6e6, 0x52382c, 0x41241b],
  [0xffb632, 0xf87e06, 0xffbb18],
  [0xe4c3a4, 0x885028, 0xa5621d],
  [0xfffdea, 0xffdc89, 0xffe037],
  [0xbb4080, 0x6a1443, 0x591c54],
  [0xfff1d8, 0xc32f3b, 0x8c1a27],
  [0xc29972, 0x543117, 0x561f14],
  [0xace3b6, 0x519a60, 0x3a2419],
  [0xf5bd8a, 0xa4531b, 0x7c3312],
  [0xe84c38, 0xb12418, 0x911e18],
  [0xfbfbf4, 0xe5e9df, 0xffefd2],
  [0x927782, 0x43242d, 0x2c141f],
];
export function gelato(s: Studio) {
  const { box, at, round, oval, rand, jitter, put, pose, print } = s;
  const steel = finish(0xc5c6c5, 0.254, 0.721);
  // One 216 × 340 mm pan. The surface is folded back and forth with a
  // spatula. Follow that same surface for the crumbs and fruit.
  function pan(index: number) {
    const i = index % flavors.length;
    const [ice, sauce, nut] = flavors[i];
    box(steel, 0, -0.018, 0, 0.212, 0.036, 0.336, 0.009);
    const phase = rand() * 6.28,
      h = 0.062 + rand() * 0.054;
    const dune = (u: number, v: number) => {
      const flute = 16 * v + phase + 1.78 * u * u + 1.32 * Math.sin(5 * u + v);
      const edge = Math.max(0, (1 - u ** 4) * (1 - v ** 6));
      return (
        0.001 +
        edge ** 0.55 *
          (h * (1 - 0.48 * u * u - 0.23 * v * v) + 0.014 * Math.sin(flute) + 0.003 * Math.sin(2 * flute) + 0.005 * Math.cos(24 * u + 4 * v))
      );
    };
    const g = new PlaneGeometry(0.202, 0.325, 40, 62).rotateX(-Math.PI / 2);
    const p = g.attributes.position,
      colors = new Float32Array(p.count * 3);
    const base = new Color(ice),
      swirl = new Color(sauce);
    for (let j = 0; j < p.count; j++) {
      const u = p.getX(j) / 0.101,
        v = p.getZ(j) / 0.1625;
      const wave = Math.sin(11 * u + 2.1 * Math.sin(8 * v + phase) + Math.sin(17 * v));
      const f = i === 9 || i === 4 || i === 6 || i === 10 ? Math.max(0, 1 - 3 * Math.abs(wave)) : 0.107 * (1 + wave);
      p.setY(j, dune(u, v) + jitter(0.0006));
      base
        .clone()
        .lerp(swirl, f)
        .multiplyScalar(0.927 + jitter(0.069))
        .toArray(colors, 3 * j);
    }
    g.setAttribute('color', new Float32BufferAttribute(colors, 3));
    g.computeVertexNormals();
    s.room.things.push({ geometry: g, surface: finish(0xffffff, 0.306), places: [pose(0, 0, 0)] });
    for (const t of [-1, 1]) {
      box(chrome, t * 0.103, 0.001, 0, 0.005, 0.013, 0.328, 0.002);
      box(chrome, 0, 0.001, t * 0.164, 0.206, 0.013, 0.006, 0.002);
    }
    const chunks = i === 2 || i === 8 || i === 9 || i === 13;
    for (let k = 0; k < (chunks ? 17 : 54); k++) {
      const u = jitter(0.891),
        v = jitter(0.879);
      at(
        u * 0.101,
        dune(u, v),
        v * 0.1625,
        rand() * Math.PI,
        () => {
          if (chunks) oval(nut, 0, 0.002, 0, 0.01, 0.009, 0.013, 8);
          else if (i === 4 || i === 1 || i === 11) box(nut, 0, 0, 0, 0.006, 0.004, 0.013, 0);
          else oval(k % 5 ? nut : sauce, 0, 0, 0, 0.004, 0.003, 0.006, 6);
        },
        jitter(0.6),
        jitter(0.7),
      );
    }
    at(
      0,
      0.029,
      0.176,
      0,
      () => {
        box(black, 0, 0, 0, 0.134, 0.048, 0.004);
        print('flavor' + i, 0, 0, 0.0025, 0.13, 0.043);
      },
      -0.42,
    );
  }
  // Nested rolled wafers in a stainless steel socket. A fresh lip and
  // toasted seam remain visible on each cone, even in the tallest stacks.
  function cones(x: number, y: number, z: number, n: number, lean: number) {
    round(steel, x, y + 0.081, z, 0.064, 0.162, 0.081);
    round(black, x, y + 0.163, z, 0.074, 0.003);
    at(
      x,
      y + 0.161,
      z,
      0,
      () => {
        for (let j = 0; j < n; j++) {
          const a = j * 0.038;
          put(
            'waffle',
            () => new CylinderGeometry(0.052, 0.04, 0.038, 28, 1, true),
            { ...finish(0xfff4d9, 0.49), map: 'interiors/' + s.room.slug + '/waffle.png' },
            pose(0, a + 0.019, 0, j * 0.812),
          );
          round(j % 3 === 1 ? 0xba651e : 0xd38a3d, 0, a + 0.036, 0, 0.052, 0.004, 0.052, 28);
          if (j === n - 1) round(0x824315, 0, a + 0.0383, 0, 0.048, 0.001);
        }
      },
      0,
      lean,
    );
  }
  function cups(x: number, y: number, z: number, n: number, c: number) {
    round(c, x, y + 0.034, z, 0.037, 0.068, 0.048, 20);
    for (let j = 0; j < n; j++) {
      round(c, x, y + 0.071 + j * 0.012, z, 0.046, 0.01, 0.048, 20);
      round(cream, x, y + 0.077 + j * 0.012, z, 0.05, 0.003, 0.05, 20);
    }
  }
  function freezer(n: number, start: number) {
    const w = n * 0.216 + 0.042;
    box(steel, 0, 0.351, 0, w, 0.686, 0.89, 0.015);
    for (const l of [0, 1]) {
      const h = 0.765 + l * 0.084 - 0.045 - 0.694;
      at(0, 0.765 + l * 0.084 - 0.04, 0.189 - l * 0.362, 0, () => box(black, 0, 0, 0, w - 0.032, 0.008, 0.337), 0.171);
      box(black, 0, 0.694 + h / 2, 0.189 - l * 0.362, w - 0.032, h, 0.06);
    }
    box(black, 0, 0.064, 0.449, w - 0.013, 0.081, 0.029);
    for (let j = 0; j < 6; j++) box(black, 0, 0.15 + 0.036 * j, 0.447, w - 0.068, 0.014, 0.006, 0.002);
    box(chrome, 0, 0.69, 0.45, w, 0.059, 0.029);
    for (let l = 0; l < 2; l++)
      for (let j = 0; j < n; j++) {
        at((j - (n - 1) / 2) * 0.216, 0.765 + l * 0.084, 0.189 - l * 0.362, 0, () => pan((start + j + l * 7) % 16), 0.171);
      }
    for (const t of [-1, 1]) box(steel, t * (w / 2 - 0.009), 0.963, 0.431, 0.018, 0.484, 0.027);
    box(steel, 0, 1.206, -0.177, w, 0.032, 0.51);
    box(steel, 0, 1.206, 0.431, w, 0.032, 0.036);
    put('freezer-top' + w, () => new PlaneGeometry(w, 0.335), glass, pose(0, 1.21, 0.2455, 0, -Math.PI / 2));
    box(black, 0, 1.228, -0.177, w, 0.012, 0.512);
    s.strip(0, 1.147, 0.245, w - 0.06, w * 1080);
    put('freezer' + w, () => new PlaneGeometry(w - 0.036, 0.45), glass, pose(0, 0.96, 0.428));
  }
  return { pan, cones, cups, freezer };
}

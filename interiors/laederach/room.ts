import { CylinderGeometry, ExtrudeGeometry, Matrix4, Shape } from 'three';
import { studio, finish, glass, till, brass, bulb } from '../kit/east.ts';
import { cream, chrome, details } from '../kit/west.ts';
import type { Interior, Surface } from '../types.ts';

export function room(): Interior {
  const s = studio('laederach', 'Läderach', 'r2480129', 7.2, 3.86, Math.fround(6.15), 6.753427, 3.3, 0.02);
  const { box, at, round, oval, print, strip, jitter, rand, shell } = s;
  const { ring, rod } = details(s);
  const oak = { ...finish(0xffffff, 0.34), map: 'interiors/laederach/oak.png' },
    dark = finish(0x322523, 0.21),
    gold = finish(0xc48f48, 0.32, 0.72);
  const flavours = [0x713622, 0xc6c577, 0xe99898, 0xbf7041, 0x8c4729, 0x39201a].map((c) => finish(c, 0.235));
  shell(0xf9f6ef, 0xc3b7a0, 0xfffcf7, [-2.82, -1.01, 1.03, 2.94], [-0.72, -2.8, -5.35], 834);
  for (let k = -5; k <= 5; k++)
    for (let j = 0; j < 9; j++)
      box([0xe0d8c9, 0xdcd4c8, 0xe3dccf][Math.floor(rand() * 3)], k * 0.65, 0.005, -0.341 - j * 0.683, 0.648, 0.01, 0.681, 0.002);
  // Whole sheets of FrischSchoggi. Small excursions on each broken edge, a bevel
  // around the top, and nuts embedded deep enough that cut faces peek out.
  function slab(x: number, y: number, z: number, i: number, top: boolean) {
    const a = jitter(0.041),
      shape = new Shape();
    for (let j = 0; j < 4; j++)
      for (let k = 0; k < 11; k++) {
        const p = k / 11,
          u = [-0.169 + 0.338 * p, 0.169, 0.169 - 0.338 * p, -0.169][j] + jitter(0.004),
          v = [-0.141, -0.141 + 0.282 * p, 0.141, 0.141 - 0.282 * p][j] + jitter(0.005);
        if (j + k === 0) shape.moveTo(u, v);
        else shape.lineTo(u, v);
      }
    shape.closePath();
    const geometry = new ExtrudeGeometry(shape, { depth: 0.013, bevelThickness: 0.002, bevelSize: 0.0018, bevelSegments: 1 })
      .rotateX(-Math.PI / 2)
      .rotateY(a)
      .translate(x, y + 0.002, z);
    s.room.things.push({ geometry, surface: flavours[i] });
    at(x, y, z, a, () => {
      for (let u = -5; u <= 5; u++)
        for (let v = -4; v <= 4; v++) {
          if (!top && Math.abs(u) < 5 && Math.abs(v) < 4) continue;
          if (rand() < 0.18) continue;
          const nut = i === 1 ? 0x728238 : i === 2 ? 0xbb2845 : rand() > 0.46 ? 0xe7bd82 : 0xb17c49;
          at(0.029 * u + jitter(0.004), 0.016, 0.028 * v + jitter(0.004), rand() * Math.PI, () => {
            oval(i === 5 || rand() < 0.4 ? flavours[i] : nut, 0, 0, 0, 0.012, 0.006, 0.009, 8);
            if (top && rand() < 0.45) oval(0xf6d693, 0.003, 0.004, 0.002, 0.005, 0.002, 0.004, 6);
          });
        }
    });
  }
  const amber = { ...finish(0x9d481e, 0.19), glow: [0.6, 0.145, 0.018] as [number, number, number] };
  box(dark, -2.187, 0.409, -0.529, 2.251, 0.798, 0.883);
  box(amber, -2.187, 0.436, -0.083, 2.187, 0.68, 0.016);
  // Chipped amber relief behind the illuminated counter face.
  for (let i = 0; i < 29; i++)
    for (let j = 0; j < 9; j++)
      at(
        -3.23 + i * 0.0745 + jitter(0.007),
        0.145 + j * 0.073 + jitter(0.005),
        -0.065,
        0,
        () => {
          oval({ ...amber, glow: [0.17 + rand() * 0.43, 0.046 + rand() * 0.1, 0.015] }, 0, 0, 0, 0.047, 0.042, 0.015, 8);
        },
        0,
        jitter(0.68),
      );
  for (const y of [0.094, 0.775, 0.824]) box(gold, -2.187, y, -0.077, 2.238, 0.024, 0.017);
  box(chrome, -2.187, 0.827, -0.522, 2.261, 0.038, 0.89);
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 2; j++) {
      const x = -3.111 + 0.369 * i,
        z = -0.306 - 0.386 * j,
        y = 0.846 + 0.167 * j;
      if (j) box(dark, x, 0.9295, z, 0.365, 0.167, 0.38);
      const n = 2 + Math.floor(rand() * 4);
      for (let k = 0; k < n; k++) slab(x + jitter(0.004), y + k * 0.024, z + jitter(0.006), (i + 3 * j) % 6, k === n - 1);
      at(
        x + jitter(0.05),
        y + 0.047,
        z + 0.157,
        jitter(0.04),
        () => {
          box(cream, 0, 0, 0, 0.153, 0.087, 0.005);
          print('tag' + ((i + 3 * j) % 6), 0, 0, 0.0029, 0.151, 0.084);
        },
        -0.19,
      );
    }
  for (const x of [-3.302, -1.072]) {
    box(glass, x, 1.107, -0.518, 0.008, 0.524, 0.864);
    rod(chrome, [x, 0.846, -0.09], [x, 1.371, -0.09], 0.009);
  }
  box(glass, -2.187, 1.107, -0.088, 2.213, 0.521, 0.006);
  box(glass, -2.187, 1.375, -0.522, 2.251, 0.012, 0.894);
  strip(-2.187, 1.338, -0.183, 2.186, 635);
  // Semicircular praline counter. Raked steel trays follow the arc at two heights.
  const cx = 1.566,
    cz = -2.362;
  function arc(r: number, y: number, h: number, f: Surface, open = false) {
    const geometry = new CylinderGeometry(r, r, h, 96, 1, open, -Math.PI / 2, Math.PI);
    s.room.things.push({ surface: f, geometry, places: [new Matrix4().makeTranslation(cx, y, cz)] });
  }
  arc(1.512, 0.312, 0.604, oak);
  arc(1.534, 0.631, 0.034, gold);
  arc(1.538, 1.008, 0.719, glass, true);
  arc(1.553, 1.373, 0.016, glass);
  for (const y of [0.688, 1.043, 1.385]) arc(1.552, y, 0.018, gold, true);
  for (let i = 0; i <= 16; i++) {
    const a = (i / 16 - 0.5) * Math.PI;
    if (i % 4 === 0)
      rod(
        chrome,
        [cx + 1.538 * Math.sin(a), 0.65, cz + 1.538 * Math.cos(a)],
        [cx + 1.538 * Math.sin(a), 1.377, cz + 1.538 * Math.cos(a)],
        0.008,
      );
  }
  for (let j = 0; j < 2; j++)
    for (let k = 0; k < 16; k++) {
      const a = ((k + 0.5) / 16 - 0.5) * Math.PI,
        y = 0.664 + 0.375 * j;
      at(cx, y, cz, a, () => {
        box(chrome, 0, 0, 1.245, 0.182, 0.022, 0.498);
        if (j) box(glass, 0, -0.017, 1.245, 0.185, 0.011, 0.51);
        const i = (k + 2 * j) % 6;
        for (let u = -1; u <= 1; u++)
          for (let v = 0; v < 7; v++) {
            if (v < 2 && rand() < 0.23) continue;
            const z = 1.056 + v * 0.063 + jitter(0.003);
            at(u * 0.055 + jitter(0.002), 0.011, z, jitter(0.11), () => {
              if (j) {
                round(flavours[i], 0, 0.028, 0, 0.024, 0.056, 0.023, 12);
                oval(flavours[i], 0, 0.054, 0, 0.023, 0.022, 0.023, 12);
                for (let n = 0; n < 4; n++) oval(i === 2 ? 0xffecae : 0xe8bb7e, jitter(0.01), 0.076, jitter(0.008), 0.003, 0.002, 0.003, 6);
              } else {
                round(0xffeace, 0, 0.008, 0, 0.018, 0.016, 0.024, 12);
                oval(flavours[i], 0, 0.023, 0, 0.021, 0.018, 0.021, 10);
                oval(i % 2 ? cream : gold, 0, 0.041, 0, 0.007, 0.003, 0.005, 8);
              }
            });
          }
        print('tag' + i, 0, 0.054, 1.489, 0.128, 0.072, -0.23);
      });
    }
  for (let k = 0; k < 6; k++) {
    const a = (k - 2.5) * 0.48;
    at(cx + 1.283 * Math.sin(a), 1.325, cz + 1.283 * Math.cos(a), a, () => strip(0, 0, 0, 0.523, 284));
  }
  box(oak, -1.635, 0.492, -3.565, 1.46, 0.964, 0.8);
  box(cream, -1.635, 1.009, -3.565, 1.478, 0.07, 0.82);
  till(s, -1.58, 1.044, -3.52);
  // A warmer band of lights between the two courses, concealed by the metal trim.
  for (let k = 0; k < 5; k++) {
    const a = (k - 2) * 0.56;
    at(cx + 1.341 * Math.sin(a), 0.97, cz + 1.341 * Math.cos(a), a, () => strip(0, 0, 0, 0.568, 99));
  }
  // Individually wrapped tasting boxes on the wood service counter.
  for (let i = 0; i < 3; i++)
    for (let j = 0; j <= i; j++) {
      at(-2.216 + i * 0.178, 1.079 + j * 0.07, -3.273 + jitter(0.012), jitter(0.083), () => {
        box(j % 2 ? cream : gold, 0, 0, 0, 0.163, 0.07, 0.149);
        box(dark, 0, 0.022, 0, 0.165, 0.009, 0.152);
        print('box', 0, -0.007, 0.075, 0.111, 0.044);
      });
    }
  // Wordmark above the service counter, slatted timber and gilded packs.
  strip(0.275, 3.128, -5.65, 1.937, 474);
  box(cream, 0.275, 2.158, -6.079, 2.54, 2.94, 0.118);
  print('sign', 0.275, 2.493, -6.018, 2.03, 1.015);
  box(oak, 0.275, 0.568, -5.86, 2.54, 1.115, 0.526);
  function bay(w: number) {
    box(dark, 0, 1.688, -0.192, w, 3.356, 0.079);
    for (let j = -14; j <= 14; j++) box(oak, (j * w) / 29, 1.688, -0.14, w / 36, 3.348, 0.024);
    box(oak, 0, 0.343, 0.024, w, 0.663, 0.29);
    for (let l = 0; l < 5; l++) {
      const y = 0.701 + 0.506 * l;
      box(dark, 0, y, 0.007, w, 0.045, 0.265);
      box(gold, 0, y, 0.143, w, 0.012, 0.008);
      strip(0, y - 0.044, 0.094, w * 0.88, 164);
      for (let k = -3; k <= 3; k++) {
        if (rand() < 0.075) continue;
        const x = (k * w) / 7,
          colour = [gold, cream, 0xc1944a, 0x613626, 0xdac090][(l + Math.floor((k + 3) / 3)) % 5];
        if (l % 2) {
          for (let j = 0; j < 2 + ((k + 3) % 3); j++)
            at(x + jitter(0.004), y + 0.063 + j * 0.081, 0.015, jitter(0.05), () => {
              box(colour, 0, 0, 0, 0.213, 0.08, 0.192);
              box(dark, 0, 0.024, 0.097, 0.214, 0.007, 0.002);
              print('box', 0, 0, 0.0985, 0.118, 0.047);
            });
        } else
          at(x, y + 0.179, 0.009, jitter(0.092), () => {
            box(colour, 0, 0, 0, 0.196, 0.313, 0.116);
            box(brass, 0, 0.129, 0, 0.2, 0.009, 0.119);
            print('box', 0, 0.017, 0.059, 0.162, 0.079);
          });
      }
    }
  }
  for (const t of [-1, 1]) {
    at(t * 2.515, 0, -5.891, 0, () => bay(1.91));
    for (let j = 0; j < 2; j++) at(t * 3.341, 0, -2.226 - 2.335 * j, (-t * Math.PI) / 2, () => bay(2.312));
  }
  for (const x of [-2.1, 2.65]) {
    rod(dark, [x, 3.86, -2], [x, 2.569, -2], 0.007);
    round(dark, x, 2.353, -2, 0.216, 0.43, 0.112, 40);
    round(bulb, x, 2.134, -2, 0.209, 0.008);
    ring(gold, x, 2.133, -2, 0.213, 0.006);
    s.room.lamps.push({ kind: 'disc', at: [x, 2.115, -2], r: 0.17, lm: 865, color: [1, 0.75, 0.52] });
  }
  return s.room;
}

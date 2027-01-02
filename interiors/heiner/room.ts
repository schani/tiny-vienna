import { BoxGeometry, CylinderGeometry, TorusGeometry } from 'three';
import { studio, brass, bulb, till, finish, type Finish } from '../kit/east.ts';
import { veneer, crystal } from '../kit/eastFit.ts';
import { torte } from '../kit/torten.ts';

export function room() {
  const s = studio('heiner', 'L. Heiner Hofzuckerbäcker', 'r1547777', 9, 3.21, 6.5, 8.66, 2.12, 0.05);
  const { box, round, at, print, strip, oval, rand, jitter } = s;
  const wood = { ...veneer(0x8c3e23), roughness: 0.18 },
    dark = veneer(0x502312),
    cream = 0xffebc6;
  s.shell(cream, 0xc99d77, 0xffedd8, [-3, -1, 1, 3], [-0.82, -3, -5.8], 1040);
  for (let i = -7; i <= 7; i++)
    for (let j = 0; j < 13; j++)
      box(veneer([0xd3ad83, 0xd4ab76, 0xd9b68e][Math.floor(rand() * 3)]), i * 0.6, 0.006, -0.25 - j * 0.5, 0.598, 0.012, 0.498);
  function parcel() {
    box(cream, 0, 0.056, 0, 0.194, 0.112, 0.15);
    print('box', 0, 0.055, 0.0752, 0.17, 0.092);
    box(brass, 0, 0.105, 0, 0.196, 0.007, 0.152);
  }
  function stock(k: number) {
    if (k === 0) {
      parcel();
      if (rand() > 0.45) at(0, 0.112, 0, 0.04, parcel);
    } else if (k === 1) {
      round(0xbb7b39, 0, 0.104, 0, 0.072, 0.208, 0.063, 8);
      round(cream, 0, 0.232, 0, 0.064, 0.051, 0.019, 8);
      for (const sign of [-1, 1]) oval(brass, 0.023 * sign, 0.26, 0, 0.024, 0.014, 0.012, 8);
      round(cream, 0, 0.284, 0, 0.016, 0.046, 0.056, 8);
      print('gift', 0, 0.117, 0.072, 0.081, 0.065);
    } else if (k === 2) {
      round(finish(0x6b241b, 0.13), 0, 0.088, 0, 0.064, 0.176);
      round(brass, 0, 0.188, 0, 0.067, 0.024);
      print('gift', 0, 0.09, 0.0644, 0.081, 0.065);
    } else {
      box(k === 3 ? 0xba712f : 0x692623, 0, 0.091, 0, 0.163, 0.182, 0.128);
      box(brass, 0, 0.165, 0, 0.165, 0.009, 0.13);
      print('gift', 0, 0.092, 0.0645, 0.081, 0.065);
    }
  }
  function cabinet() {
    box(dark, 0, 1.45, -0.26, 1.5, 2.89, 0.08);
    box(wood, 0, 0.48, 0, 1.49, 0.96, 0.57);
    for (let k = -1; k <= 1; k++) {
      box(dark, k * 0.48, 0.51, 0.29, 0.46, 0.81, 0.02);
      box(wood, k * 0.48, 0.51, 0.31, 0.4, 0.75, 0.024);
      round(brass, k * 0.48, 0.74, 0.34, 0.022, 0.045);
    }
    for (const x of [-0.73, 0.73]) box(wood, x, 1.92, 0, 0.04, 1.94, 0.52);
    for (let j = 0; j < 5; j++) {
      const y = 0.97 + j * 0.43;
      box(wood, 0, y, 0, 1.48, 0.03, 0.56);
      box(brass, 0, y, 0.283, 1.48, 0.016, 0.011);
      if (j === 4) continue;
      let k = Math.floor(rand() * 5);
      for (let l = -3; l <= 3; l++) {
        if (rand() < 0.11) continue;
        if (rand() < 0.27) k = Math.floor(rand() * 5);
        at(l * 0.201, y + 0.015, 0.115 + jitter(0.043), jitter(0.057), () => stock(k));
      }
    }
    strip(0, 2.63, 0.19, 1.25, 510);
  }
  for (let i = 0; i < 6; i++) if (i !== 1 && i !== 2) at(-3.75 + i * 1.5, 0, -6.18, 0, cabinet);
  for (let i = 0; i < 4; i++) at(4.19, 0, -0.88 - i * 1.5, -Math.PI / 2, cabinet);
  // Stairs behind the left-hand return of the counter.
  for (let i = 0; i < 14; i++) {
    const x = -0.19 - i * 0.208,
      h = 0.164 * (i + 1);
    box(wood, x, h / 2, -5.778, 0.208, h, 1.212);
    box(cream, x, h, -5.778, 0.215, 0.034, 1.23);
    round(brass, x, h + 0.423, -5.182, 0.012, 0.846, 0.012, 10);
    round(brass, x, h + 0.557, -5.182, 0.026, 0.071);
  }
  at(-1.542, 2.071, -5.182, 0, () => box(brass, 0, 0, 0, 3.696, 0.058, 0.058, 0.022), 0, -Math.atan(0.164 / 0.208));
  // Bend the plinth, mouldings and showcase together, including their normals.
  const radius = 3.1,
    sweep = 1.1025;
  function rail(f: Finish, y: number, z: number, h: number, d: number) {
    s.put(
      'bent' + [y, z, h, d],
      () => {
        const g = new BoxGeometry(sweep, h, d, 80, 1, 1);
        const { position: p, normal: n } = g.attributes;
        for (let i = 0; i < p.count; i++) {
          const a = p.getX(i) - sweep / 2,
            r = radius + z + p.getZ(i),
            c = Math.cos(a),
            t = Math.sin(a);
          p.setXYZ(i, r * t, p.getY(i), r * c);
          n.setXYZ(i, c * n.getX(i) + t * n.getZ(i), n.getY(i), c * n.getZ(i) - t * n.getX(i));
        }
        return g;
      },
      typeof f === 'number' ? finish(f) : f,
      s.pose(1.14, y, -5.47),
    );
    box(f, 2.28, y, -2.37 + z, 2.28, h, d);
  }
  rail(wood, 0.38, 0, 0.74, 0.82);
  rail(dark, 0.08, 0.414, 0.138, 0.024);
  rail(brass, 0.595, 0.473, 0.036, 0.039);
  rail(brass, 0.715, 0.422, 0.027, 0.026);
  rail(cream, 0.77, 0, 0.049, 0.9);
  rail(crystal, 1.119, 0.43, 0.66, 0.008);
  for (let j = 0; j < 4; j++) {
    const y = 0.8 + j * 0.22;
    rail(crystal, y, 0, 0.012, 0.85);
    rail(brass, y, 0.427, 0.014, 0.024);
  }
  rail(bulb, 1.443, 0.34, 0.012, 0.017);
  for (let i = 0; i < 18; i++) {
    const a = Math.min(0, (i - 10) * 0.103);
    at(1.14 + radius * Math.sin(a) + Math.max(0, i - 10) * 0.302, 0, -5.47 + radius * Math.cos(a), a, () => {
      if (i % 2 === 0) {
        box(brass, 0, 0.595, 0.444, 0.033, 0.057, 0.074);
        box(brass, 0, 1.125, 0.423, 0.017, 0.68, 0.018);
        strip(0, 1.419, 0.34, 0.58, 133);
      }
      for (let j = 0; j < 3; j++) {
        const y = 0.807 + j * 0.22,
          f = (i * 3 + j + Math.floor(i / 3)) % 9;
        at(0, y, 0.19, jitter(0.12), () => torte(s, f));
        at(0, y, -0.12, jitter(0.13), () => torte(s, (f + 1) % 9));
        box(cream, 0, y + 0.034, 0.367, 0.127, 0.054, 0.009);
        print('tag' + f, 0, y + 0.034, 0.372, 0.123, 0.048);
      }
    });
  }
  till(s, 3.08, 1.46, -2.4);
  // Inside faces of the timber jambs, with brass pull handles and panel mouldings.
  for (const side of [-1, 1]) {
    const x = -0.71 + side * 1.203;
    box(wood, x, 1.39, -0.213, 0.908, 2.78, 0.34);
    box(dark, x, 1.36, -0.037, 0.786, 2.31, 0.025);
    box(wood, x, 1.36, -0.021, 0.701, 2.212, 0.019);
    for (const u of [0.755, 0.793, 0.99]) {
      box(brass, -0.71 + side * u, 1.34, -0.041, 0.025, 2.675, 0.042);
    }
    const a = -0.71 + side * 0.808;
    box(dark, a, 1.26, -0.246, 0.126, 2.52, 0.478);
    box(brass, a - side * 0.054, 1.254, -0.039, 0.018, 2.491, 0.058);
    at(a + side * 0.126, 1.173, -0.028, 0, () =>
      s.put('handle', () => new TorusGeometry(0.149, 0.018, 9, 32, Math.PI), brass, s.pose(0, 0, 0, 0, 0, (side * Math.PI) / 2)),
    );
  }
  // Small left-hand showcase in front of the landing.
  at(-2.65, 0, -3.04, Math.PI / 2, () => {
    box(wood, 0, 0.55, 0, 2.61, 1.09, 0.643);
    for (let i = -2; i <= 2; i++) {
      for (const y of [0.278, 0.719]) {
        box(dark, i * 0.507, y, 0.33, 0.483, 0.406, 0.026);
        box(wood, i * 0.507, y, 0.353, 0.433, 0.354, 0.026);
        box(brass, i * 0.507, y + 0.091, 0.378, 0.128, 0.016, 0.031);
      }
      at(i * 0.508, 1.107, 0.094, jitter(0.052), () => torte(s, (i + 5) % 9));
    }
    box(brass, 0, 1.099, 0, 2.632, 0.016, 0.667);
    box(crystal, 0, 1.283, 0.299, 2.612, 0.359, 0.008);
    box(crystal, 0, 1.47, 0, 2.601, 0.009, 0.61);
    box(brass, 0, 1.47, 0.297, 2.612, 0.021, 0.028);
    strip(0, 1.44, 0.23, 2.52, 495);
  });
  // Cornice across the back and satin brass recessed-light bezels.
  box(wood, 0, 2.73, -5.823, 8.94, 0.051, 0.168);
  box(cream, 0, 2.909, -5.836, 8.93, 0.293, 0.171);
  for (let j = 0; j < 4; j++)
    for (let k = 0; k < 131; k++)
      box(
        [0xc1935a, 0x986341, 0xdec492, 0xa07a4c][Math.floor(rand() * 4)],
        k * 0.068 - 4.42,
        2.802 + j * 0.064,
        -5.74,
        0.064,
        0.059,
        0.02,
        0,
      );
  for (let i = 0; i < 7; i++) {
    const a = i * 0.396 - 1.31;
    round(brass, 1.04 + 1.59 * Math.sin(a), 2.882, -3.6 + 1.366 * Math.cos(a), 0.091, 0.022);
    round(cream, 1.04 + 1.59 * Math.sin(a), 2.865, -3.6 + 1.366 * Math.cos(a), 0.071, 0.012);
  }
  // The glazed doors are recessed behind a pair of timber window boxes.
  // Keep their bases behind the exterior panelling to avoid a grazing sky reflection.
  for (const [x, count] of [
    [-3.56, 4],
    [2.85, 8],
  ]) {
    box({ ...dark, roughness: 0.64 }, x, 0.47, -0.523, count * 0.337, 0.914, 0.603);
    box(wood, x, 0.918, -0.52, count * 0.337, 0.061, 0.643);
    for (let j = 0; j < count; j++) {
      const a = x + (j - (count - 1) / 2) * 0.332;
      box(wood, a, 0.473, -0.214, 0.306, 0.722, 0.033);
      box(brass, a, 0.826, -0.191, 0.293, 0.009, 0.012);
      at(a, 0.948, -0.369, 0, () => torte(s, j % 9));
      at(a, 0.948, -0.679, 0, () => stock(j % 5));
      if (j === 1) {
        box(cream, a, 0.995, -0.21, 0.164, 0.08, 0.006);
        print('price', a, 0.995, -0.206, 0.158, 0.07);
      }
    }
  }
  // Oval milk-glass cove, three courses of small mosaic tesserae.
  for (const [r, y] of [
    [2.33, 3.08],
    [2.28, 2.947],
    [1.77, 2.915],
  ])
    at(1.04, y, -3.6, 0, () =>
      s.put('oval' + r, () => new TorusGeometry(r, 0.024, 8, 128).scale(1.21, 1, 1), brass, s.pose(0, 0, 0, 0, Math.PI / 2)),
    );
  for (const [r, y, h, f] of [
    [2.33, 3.08, 0.256, cream],
    [2.28, 2.947, 0.014, bulb],
    [1.77, 2.915, 0.052, cream],
  ] as const)
    s.put(
      'cove' + r,
      () => new CylinderGeometry(r, r, h, 120).scale(1.21, 1, 1),
      typeof f === 'number' ? finish(f) : f,
      s.pose(1.04, y, -3.6),
    );
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 210; i++) {
      const a = ((i + j * 0.5) * Math.PI) / 105;
      at(1.04 + 0.21 * 2.334 * Math.sin(a), 3.002 + j * 0.068, -3.6, a, () =>
        box([0xdbb670, 0xa8784c, 0x965a36, 0xedce93][(i + j * 3) % 4], 0, 0, 2.334, 0.065, 0.06, 0.013, 0),
      );
    }
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5;
    strip(1.04 + 2.42 * Math.cos(a), 2.89, -3.6 + 2 * Math.sin(a), 0.78, 390);
  }
  for (const z of [-4.99, -3.75, -2.51, -1.27])
    at(-4.2, 0, z, Math.PI / 2, () => {
      box(wood, 0, 0.49, 0, 1.15, 0.97, 0.51);
      for (const a of [-0.552, 0.552]) box(dark, a, 1.56, -0.08, 0.034, 1.23, 0.27);
      for (const y of [1, 1.36, 1.72, 2.08]) {
        box(brass, 0, y, 0, 1.15, 0.018, 0.44);
        for (let j = -1; j <= 1; j++) at(j * 0.32, y + 0.009, 0, 0, () => torte(s, Math.floor(rand() * 9)));
      }
    });
  const photo = 'https://www.heiner.co.at/pics/heiner/filialen/wollzeile/1011-2.jpg';
  s.room.boards = {
    tag: { photo },
    price: { photo, sharp: true },
  };
  return s.room;
}

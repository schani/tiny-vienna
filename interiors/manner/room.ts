import { CircleGeometry, PlaneGeometry } from 'three';
import { studio, finish, glass, bulb, till } from '../kit/east.ts';

export function room() {
  // The central arch at station 54.45 on Rotenturmstraße.
  const s = studio('manner', 'Manner Shop Wien 1', 'r1541660', 5.8, 4.55, 8, 2.1, 4.35, 0.75);
  const { box, at, round, print, rand, jitter, strip } = s;
  const mosaic = { ...finish(0xffffff, 0.28, 0.36), map: 'interiors/manner/tile.png' };
  const salmon = finish(0xec8677, 0.31),
    blush = 0xffb6a4,
    milk = 0xfff1df,
    iron = 0x201d20;
  s.shell(blush, iron, iron, [], []);
  // Intersecting barrel vaults. The taller of the two sections defines each groin.
  for (let i = 0; i < 2; i++) {
    const g = new PlaneGeometry(5.8, 4, 104, 72);
    const { position: p, uv } = g.attributes;
    for (let j = 0; j < p.count; j++) {
      const x = p.getX(j),
        z = p.getY(j);
      p.setXYZ(j, x, 2.31 + 2.14 * Math.sqrt(Math.max(0, 1 - Math.min((x / 2.9) ** 2, (z / 2) ** 2))), z - 2 - i * 4);
      uv.setXY(j, x * 0.9, z * 0.9);
    }
    g.computeVertexNormals();
    s.room.things.push({ geometry: g, surface: mosaic });
  }
  const floor = new PlaneGeometry(5.8, 8).rotateX(-Math.PI / 2).translate(0, 0.002, -4);
  const uv = floor.attributes.uv;
  for (let i = 0; i < 4; i++) uv.setXY(i, uv.getX(i) * 5.8, uv.getY(i) * 8);
  s.room.things.push({ geometry: floor, surface: mosaic });
  for (const sign of [-1, 1]) {
    box(mosaic, sign * 1.975, 2.27, -0.083, 1.85, 4.54, 0.166, 0);
    const x = sign * 1.53;
    box(iron, x, 3.45, -4, 0.049, 0.065, 7.49);
    for (let i = 0; i < 8; i++) {
      const z = -0.63 - i * 0.93;
      if (i % 2 === 0) {
        const roof = 2.31 + 2.14 * Math.sqrt(1 - Math.min((x / 2.9) ** 2, ((z + 2 + 4 * Math.floor(-z / 4)) / 2) ** 2));
        round(iron, x, (roof + 3.4825) / 2, z, 0.009, roof - 3.4825);
      }
      at(
        x,
        3.302,
        z,
        0,
        () => {
          round(iron, 0, 0.081, 0, 0.021, 0.075);
          round(iron, 0, 0, 0, 0.074, 0.145, 0.066);
          round(bulb, 0, -0.075, 0, 0.063, 0.006);
        },
        0,
        sign * 0.37,
      );
      s.room.lamps.push({
        kind: 'disc',
        at: [x + 0.034 * sign, 3.21, z],
        to: [sign * 0.36, -0.933, 0],
        beam: 41,
        color: [1, 0.84, 0.7],
        r: 0.062,
        lm: 780,
      });
    }
  }
  // The rose fanlight is visible from the pavement. The city arch supplies the outside mask.
  s.put(
    'fan',
    () => new CircleGeometry(1.05, 84, 0, Math.PI),
    { ...finish(0xffffff, 0.27), map: 'interiors/manner/fan.png', glow: [0.12, 0.047, 0.028] },
    s.pose(0, 3.3, -0.038),
  );
  box(0x9a5645, 0, 3.295, -0.047, 2.1, 0.048, 0.075);
  box(bulb, 0, 3.266, -0.055, 2.034, 0.01, 0.042);
  strip(0, 3.221, -0.085, 2, 180);
  const colors = [0xffa692, 0xf8d829, 0xc21224, 0xb81014, 0xebb535, 0x679b46, 0xffe2c4, 0x99493f];
  function pack(i: number, flat = false) {
    const h = flat ? 0.03 : 0.114;
    box(colors[i], 0, h / 2, 0, 0.168, h, flat ? 0.112 : 0.042, 0.006);
    if (flat) print(String(i), 0, h + 0.0001, 0, 0.161, 0.104, -Math.PI / 2);
    else print(String(i), 0, h / 2, 0.0211, 0.163, 0.109);
    for (const side of [-1, 1]) {
      box(colors[i], side * 0.087, h / 2, 0, 0.006, h * 0.9, flat ? 0.1 : 0.006, 0.001);
      if (!flat) for (let k = -1; k <= 1; k++) box(milk, side * 0.087, h / 2 + k * 0.033, 0.0035, 0.004, 0.001, 0.001, 0);
    }
  }
  function wafer() {
    // Five baked sheets, four thin hazelnut fillings, a pressed diamond pattern.
    for (let i = 0; i < 9; i++) box(i % 2 ? 0xa04927 : 0xf3be73, 0, 0.0009 + i * 0.0018, 0, 0.093, 0.0018, 0.031, 0.00035);
    for (let side of [-1, 1])
      for (let i = -12; i <= 12; i++) {
        const x = 0.00365 * i;
        const d = Math.min(0.028, 0.092 - 2 * Math.abs(x));
        at(x, 0.01635, 0, 0.69 * side, () => box(0xfad798, 0, 0, 0, 0.00055, 0.00032, d, 0));
      }
  }
  function rack(n: number, first: number) {
    const w = n * 0.196;
    box(mosaic, 0, 0.163, 0.26, w, 0.322, 0.52);
    box(milk, 0, 0.367, 0.26, w, 0.086, 0.52);
    strip(0, 0.323, 0.54, w * 0.94, 78 * w);
    for (let k = 0; k < 6; k++) {
      const y = 0.422 + 0.274 * k;
      box(glass, 0, y, 0.217, w, 0.012, 0.434);
      box(0xe5b5a5, 0, y, 0.436, w, 0.015, 0.004);
      for (let j = 0; j < n; j++) {
        const x = (j - (n - 1) / 2) * 0.196,
          id = (first + Math.floor(j / 4) + (k < 2 ? 1 : 0)) % 8;
        if (j % 4 === 1) print('price' + (id % 4), x, y, 0.439, 0.076, 0.036);
        if (rand() < 0.04) continue;
        if (k === 4 && id === 2) {
          round(colors[id], x, y + 0.119, 0.317, 0.082, 0.226, 0.082, 20);
          round(0xeab651, x, y + 0.237, 0.317, 0.085, 0.01, 0.085, 20);
          print('2', x, y + 0.129, 0.3991, 0.121, 0.086);
          continue;
        }
        for (let row = 0; row < 2; row++) {
          at(x + jitter(0.004), y + 0.006, 0.346 - row * 0.161 + jitter(0.007), jitter(0.04), () => {
            if (id === 0 || id === 1 || k === 0) {
              const count = 3 + Math.floor(rand() * 5);
              for (let h = 0; h < count; h++) at(jitter(0.002), 0.03 * h, 0, jitter(0.032), () => pack(id, true));
            } else {
              pack(id);
              at(0, 0.114, 0, jitter(0.021), () => pack(id));
            }
          });
        }
      }
    }
    box(bulb, 0, 2.105, 0.12, w, 0.034, 0.24);
    strip(0, 2.067, 0.225, w * 0.95, w * 285);
  }
  for (const side of [-1, 1])
    at(side * 2.892, 0, -3.8, (-side * Math.PI) / 2, () => {
      if (side === 1) print('script', 0, 1.39, 0.004, 6.72, 1.99);
      for (let i = -1; i <= 1; i++) at(i * 2.182, 0, 0.013, 0, () => rack(11, side === 1 ? 2 - i : i + 5));
    });
  for (const x of [-1.55, 1.55]) at(x, 0, -7.99, 0, () => rack(7, x > 0 ? 1 : 0));
  // Low raking light on the mosaic and a wash behind the deep pink islands.
  for (const z of [-1.41, -5.82])
    for (const side of [-1, 1]) {
      const x = side * 1.38;
      s.room.lamps.push({ kind: 'disc', at: [x, 3.53, z], to: [-side * 0.42, 0.91, 0], beam: 62, r: 0.049, lm: 535, color: [1, 0.72, 0.48] });
      round(bulb, x, 3.501, z, 0.048, 0.011);
      round(iron, x, 3.477, z, 0.053, 0.036);
      box(iron, side * 1.455, 3.453, z, 0.15, 0.027, 0.028);
    }
  box(salmon, 0, 1.14, -7.97, 1.38, 2.28, 0.058);
  box(iron, 0.54, 1.13, -7.925, 0.03, 0.41, 0.03);
  box(mosaic, 0, 2.605, -7.946, 5.68, 0.52, 0.086);
  print('logo', 0, 2.609, -7.902, 1.346, 0.412);
  strip(0, 2.298, -7.654, 3.86, 861);
  function island(w: number, d: number) {
    box(mosaic, 0, 0.08, 0, w - 0.115, 0.156, d - 0.115);
    for (let i = 0; i < 3; i++) box(salmon, 0, 0.263 + i * 0.219, 0, w, 0.215, d, 0.009);
    box(milk, 0, 0.87, 0, w + 0.014, 0.12, d + 0.014, 0.012);
    for (const sign of [-1, 1]) {
      box(bulb, 0, 0.151, sign * (d / 2 - 0.03), w - 0.06, 0.008, 0.025);
      strip(0, 0.131, sign * (d / 2 - 0.03), w - 0.09, 120);
      at(sign * (w / 2 - 0.032), 0.128, 0, Math.PI / 2, () => {
        box(bulb, 0, 0.023, 0, d - 0.084, 0.008, 0.022);
        strip(0, 0, 0, d - 0.098, 158);
      });
    }
  }
  at(-1.4, 0, -4.29, 0, () => {
    island(1.28, 2.43);
    till(s, 0.21, 0.93, 0.57);
  });
  for (const [x, z, w, d] of [
    [0, -0.57, 1.86, 0.85],
    [0.72, -3.25, 1.16, 2.34],
    [0.52, -6, 1.65, 1.17],
  ]) {
    at(x, 0, z, 0, () => {
      island(w, d);
      const nx = Math.floor((w - 0.1) / 0.192),
        nz = Math.floor((d - 0.13) / 0.134);
      for (let j = 0; j < nx; j++)
        for (let k = 0; k < nz; k++) {
          if (z > -1 && k === nz - 1 && (j < 3 || j >= nx - 3)) {
            at((j - (nx - 1) / 2) * 0.192, 0.93, (k - (nz - 1) / 2) * 0.134, 0, () => {
              box(milk, 0, 0.012, 0, 0.179, 0.024, 0.124);
              for (let m = -1; m <= 1; m++)
                for (let n = 0; n < 5 - Math.abs(m); n++) at(jitter(0.009), 0.024 + n * 0.01651, m * 0.04 + jitter(0.002), jitter(0.026), wafer);
            });
            continue;
          }
          const count = 2 + Math.floor(rand() * 3) + Math.round((1 - k / nz) * 6);
          const id = z > -1 ? (j > 1 && j < nx - 2 ? 0 : j < nx / 2 ? 6 : 1) : (Math.floor(j / 2) + Math.floor(k / 4)) % 8;
          at((j - (nx - 1) / 2) * 0.192, 0.93, (k - (nz - 1) / 2) * 0.134, 0, () => {
            for (let i = 0; i < count; i++) at(jitter(0.002), i * 0.03, jitter(0.002), jitter(0.04), () => pack(id, true));
            if (k === nz - 1 || (k === 0 && j % 3 !== 1)) at(0, count * 0.03, 0, jitter(0.074), () => pack(id));
          });
        }
      for (const sign of [-1, 1]) box(glass, sign * (w / 2 - 0.03), 1.079, 0, 0.008, 0.298, d - 0.06);
      box(glass, 0, 1.008, d / 2 - 0.036, w - 0.068, 0.156, 0.007);
      if (z < -1) print('logo', 0, 0.873, d / 2 + 0.008, 0.353, 0.111);
      if (z > -1) {
        box(milk, 0, 1.035, 0.411, 0.61, 0.21, 0.014);
        print('card', 0, 1.035, 0.419, 0.589, 0.193);
      }
    });
  }
  return s.room;
}

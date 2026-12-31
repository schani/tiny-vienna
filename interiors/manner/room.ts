import { ShapePath, ShapeGeometry } from 'three';
import lettering from './lettering.json' with { type: 'json' };
import { panels } from '../kit/eastPrint.ts';
import { fittings } from '../kit/eastFit.ts';
import { CircleGeometry, PlaneGeometry, TorusGeometry } from 'three';
import { studio, finish, bulb, till, brass } from '../kit/east.ts';

export function room() {
  // The central arch at station 54.45 on Rotenturmstraße.
  const s = studio('manner', 'Manner Shop Wien 1', 'r1541660', 5.8, 4.55, 8, 2.1, 4.35, 0.75);
  const { box, at, round, print, rand, jitter, strip } = s;
  const { windowGlass } = fittings(s);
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
    s.room.things.push({ geometry: g, surface: { ...finish(0xfff6ee, 0.107, 0.59), map: 'interiors/manner/copper.png' } });
  }
  const floor = new PlaneGeometry(5.8, 8).rotateX(-Math.PI / 2).translate(0, 0.002, -4);
  const uv = floor.attributes.uv;
  for (let i = 0; i < 4; i++) uv.setXY(i, uv.getX(i) * 5.8, uv.getY(i) * 8);
  s.room.things.push({ geometry: floor, surface: mosaic });
  for (const sign of [-1, 1]) {
    box(mosaic, sign * 1.975, 2.27, -0.083, 1.85, 4.54, 0.166, 0);
    const x = sign * 1.27;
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
        beam: 24,
        color: [1, 0.84, 0.7],
        r: 0.062,
        lm: 827,
      });
    }
  }
  // The rose fanlight is visible from the pavement. The city arch supplies the outside mask.
  // Shallow segment within the stone arch. Raise the lower rail to open a view beneath.
  const cut = 0.231,
    radius = 1.05,
    start = Math.asin(cut / radius);
  const fan = new CircleGeometry(radius, 96, start, Math.PI - 2 * start);
  const positions = fan.attributes.position;
  positions.setY(0, cut);
  for (let j = 0; j < positions.count; j++)
    fan.attributes.uv.setXY(j, 0.5 + positions.getX(j) / 2.1, (positions.getY(j) - cut) / (radius - cut));
  s.put('fan', () => fan, finish(0xea8874, 0.33), s.pose(0, 3.3, -0.022));
  panels(s, 'blind', 2, 1, 0, 3.918, -0.02, 0.769, 0.297);
  for (const r of [1.016, 0.978])
    s.put(
      'edging' + r,
      () => new TorusGeometry(r, 0.009, 8, 70, Math.PI - 2 * Math.asin(cut / r)),
      brass,
      s.pose(0, 3.3, -0.011, 0, 0, Math.asin(cut / r)),
    );
  box(0x923018, 0, 3.535, -0.034, 2.054, 0.041, 0.05);
  box(brass, 0, 3.543, -0.007, 2.052, 0.008, 0.004);
  strip(0, 3.493, -0.089, 1.91, 482);
  // The back edge of the blind is a warm reveal above the glass.
  box(bulb, 0, 3.506, -0.052, 2.018, 0.009, 0.022);
  for (const side of [-1, 1]) {
    at(side * 2.762, 0, -3.89, Math.PI / 2, () => {
      for (const dx of [-1.96, 1.96]) {
        box(brass, dx, 2.147, 0, 3.719, 0.023, 0.028);
        box(bulb, dx, 2.161, 0, 3.676, 0.006, 0.023);
        strip(dx, 2.183, 0, 3.642, 664);
      }
    });
  }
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
      windowGlass(0, y + 0.006, 0.217, w, 0.434, -Math.PI / 2);
      box(0xe5b5a5, 0, y, 0.436, w, 0.015, 0.004);
      for (let j = 0; j < n; j++) {
        const x = (j - (n - 1) / 2) * 0.196,
          id = (first + Math.floor(j / 4) + (k < 2 ? 1 : 0)) % 8;
        if (j % 4 === 1) print('price' + (id % 4), x, y, 0.439, 0.076, 0.036);
        if (rand() < 0.081) continue;
        if (k === 3 && j % 5 === 3) {
          box(0xf8dab3, x, y + 0.041, 0.27, 0.185, 0.07, 0.26);
          print('price' + (id % 4), x, y + 0.043, 0.4003, 0.107, 0.044);
          at(x, y + 0.076, 0.306, jitter(0.028), () => pack(id));
          continue;
        }
        if (k === 4 && id === 2) {
          round(colors[id], x, y + 0.119, 0.317, 0.082, 0.226, 0.082, 20);
          round(0xeab651, x, y + 0.237, 0.317, 0.085, 0.01, 0.085, 20);
          print('2', x, y + 0.129, 0.3991, 0.121, 0.086);
          continue;
        }
        for (let row = 0; row < 2; row++) {
          at(x + jitter(0.004), y + 0.006, 0.346 - row * 0.161 + jitter(0.007), jitter(0.04), () => {
            if (id === 0 || id === 1 || k === 0 || rand() < 0.27) {
              const count = 3 + Math.floor(rand() * 5);
              for (let h = 0; h < count; h++) at(jitter(0.002), 0.03 * h, 0, jitter(0.032), () => pack(id, true));
            } else {
              pack(id);
              if (rand() > 0.26) at(0, 0.114, 0, jitter(0.021), () => pack(rand() < 0.16 ? (id + 1) % 8 : id));
            }
          });
        }
      }
    }
    box(bulb, 0, 2.105, 0.12, w, 0.034, 0.24);
    strip(0, 2.067, 0.225, w * 0.95, w * 404);
  }
  for (const side of [-1, 1])
    at(side * 2.892, 0, -3.8, (-side * Math.PI) / 2, () => {
      if (side === 1) {
        // The side wall is wider than a single high-resolution bake texture.
        // Build the Pinyon Script outlines directly, including the letter counters.
        box(0xfac4b6, 0, 2.018, 0.002, 6.71, 2.11, 0.004, 0.001);
        const shapes = lettering.flatMap((letter) => {
          const path = new ShapePath();
          for (const [start, ...segments] of letter) {
            path.moveTo(start[0], start[1]);
            for (const [a, b, c, d, e, f] of segments) {
              if (e !== undefined) path.bezierCurveTo(a, b, c, d, e, f);
              else if (c !== undefined) path.quadraticCurveTo(a, b, c, d);
              else path.lineTo(a, b);
            }
          }
          return path.toShapes(false);
        });
        const letters = new ShapeGeometry(shapes, 8);
        letters.computeBoundingBox();
        const { min, max } = letters.boundingBox!;
        letters.center().scale(6.68 / (max.x - min.x), 1.93 / (max.y - min.y), 1);
        // Keep the tiny triangular joins of the script facing the aisle.
        const idx = letters.index!,
          p = letters.attributes.position;
        for (let i = 0; i < idx.count; i += 3) {
          const a = idx.getX(i),
            b = idx.getX(i + 1),
            c = idx.getX(i + 2);
          if ((p.getX(b) - p.getX(a)) * (p.getY(c) - p.getY(a)) < (p.getY(b) - p.getY(a)) * (p.getX(c) - p.getX(a))) idx.setXYZ(i, a, c, b);
        }
        s.put('script', () => letters, 0x143580, s.pose(0, 2.018, 0.005));
      }
      for (let k = 0; k < 3; k++) {
        strip((k - 1) * 2.182, 1.49, 0.411, 1.95, 255);
        for (let j = 0; j < 6; j++) box(0xa79581, (k - 1) * 2.182, 0.396 + j * 0.274, 0.217, 0.021, 0.036, 0.396);
      }
      for (let i = -1; i <= 1; i++) at(i * 2.182, 0, 0.013, 0, () => rack(11, side === 1 ? 2 - i : i + 5));
    });
  for (const x of [-1.55, 1.55]) at(x, 0, -7.99, 0, () => rack(7, x > 0 ? 1 : 0));
  // Low raking light on the mosaic and a wash behind the deep pink islands.
  for (const z of [-0.86, -3.46, -5.88, -7.3])
    for (const side of [-1, 1]) {
      const x = side * 1.14;
      s.room.lamps.push({ kind: 'disc', at: [x, 3.53, z], to: [-side * 0.42, 0.91, 0], beam: 44, r: 0.049, lm: 1320, color: [1, 0.72, 0.48] });
      round(bulb, x, 3.501, z, 0.048, 0.011);
      round(iron, x, 3.477, z, 0.053, 0.036);
      box(iron, side * 1.205, 3.453, z, 0.15, 0.027, 0.028);
    }
  box(salmon, 0, 1.14, -7.97, 1.38, 2.28, 0.058);
  box(iron, 0.54, 1.13, -7.925, 0.03, 0.41, 0.03);
  box(blush, 0, 2.896, -7.943, 4.92, 1.19, 0.086);
  print('mural', 0, 2.895, -7.899, 3.843, 1.105);
  for (const y of [2.29, 3.502]) box(brass, 0, y, -7.897, 4.95, 0.02, 0.013);
  strip(0, 3.558, -7.605, 4.66, 1780);
  for (const x of [-2.57, 2.57]) box(mosaic, x, 2.9, -7.954, 0.194, 1.29, 0.086);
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
  at(-1.4, 0, -4.09, 0, () => {
    island(1.28, 4.72);
    for (let i = 0; i < 4; i++) {
      const z = 1.15 + i * 0.267,
        step = 0.146 + (3 - i) * 0.048;
      box(milk, 0, 0.93 + step / 2, z, 1.163, step, 0.249);
      for (let j = 0; j < 5; j++) at((j - 2) * 0.207, 0.93 + step, z, jitter(0.04), () => pack((i + j) % 5));
    }
    till(s, 0.21, 0.93, 0.57);
  });
  for (const [x, z, w, d] of [
    [0, -0.57, 1.86, 0.85],
    [0.72, -3.25, 1.16, 2.34],
    [0.66, -6, 1.65, 1.17],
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
          const count = 1 + Math.floor(rand() * 4) + Math.round((1 - k / nz) * (z > -1 ? 4 : 6));
          const id = z > -1 ? (j > 1 && j < nx - 2 ? 0 : j < nx / 2 ? 6 : 1) : (Math.floor(j / 2) + Math.floor(k / 4)) % 8;
          at((j - (nx - 1) / 2) * 0.192, 0.93, (k - (nz - 1) / 2) * 0.134, 0, () => {
            for (let i = 0; i < count; i++) at(jitter(0.002), i * 0.03, jitter(0.002), jitter(0.04), () => pack(id, true));
            if (k === nz - 1 || (k === 0 && j % 3 !== 1)) at(0, count * 0.03, 0, jitter(0.074), () => pack(id));
          });
        }
      for (const sign of [-1, 1]) at(sign * (w / 2 - 0.03), 1.079, 0, Math.PI / 2, () => windowGlass(0, 0, 0, d - 0.06, 0.298));
      windowGlass(0, 1.008, d / 2 - 0.036, w - 0.068, 0.156);
      if (z < -1) print('logo', 0, 0.873, d / 2 + 0.008, 0.353, 0.111);
      if (z > -1) {
        box(milk, 0, 1.035, 0.411, 0.61, 0.21, 0.014);
        panels(s, 'card', 2, 1, 0, 1.035, 0.419, 0.589, 0.193);
        at(
          0.578,
          1.059,
          0.386,
          -0.061,
          () => {
            box(iron, 0, -0.056, 0, 0.008, 0.14, 0.009);
            print('offer', 0, 0.037, 0.006, 0.224, 0.089);
          },
          -0.116,
        );
      }
    });
  }
  return s.room;
}

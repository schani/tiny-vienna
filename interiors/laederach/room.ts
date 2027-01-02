import { panels } from '../kit/eastPrint.ts';
import { grain } from '../kit/westFit.ts';
import { PlaneGeometry, CylinderGeometry, ExtrudeGeometry, Matrix4, Shape } from 'three';
import { studio, finish, till, brass, bulb } from '../kit/east.ts';
import { cream, chrome, details } from '../kit/west.ts';
import { glass, ceiling, pane } from '../kit/westFit.ts';
import type { Interior, Surface } from '../types.ts';

export function room(): Interior {
  const s = studio('laederach', 'Läderach', 'r2480129', 7.2, 3.86, Math.fround(6.15), 6.753427, 3.3, 0.02);
  const { box, at, round, oval, print, strip, jitter, rand, shell } = s;
  const { ring, rod } = details(s);
  const oak = { ...finish(0xffffff, 0.34), map: 'interiors/laederach/oak.png' },
    dark = finish(0x322523, 0.21),
    gold = finish(0xc48f48, 0.32, 0.72);
  const flavours = [0x713622, 0xc6c577, 0xe99898, 0xbf7041, 0x8c4729, 0x39201a].map((c) => finish(c, 0.235));
  shell(0xb59b85, 0x90765e, 0xa68e78, [], []);
  ceiling(s, [-0.44, -3.85], 510);
  for (let k = -5; k <= 5; k++)
    for (let j = 0; j < 9; j++)
      box([0xbba08a, 0xaf937b, 0xbca487][Math.floor(rand() * 3)], k * 0.65, 0.005, -0.341 - j * 0.683, 0.648, 0.01, 0.681, 0.002);
  // A continuous poured skin. The same irregular perimeter supplies the top,
  // the snapped edge and the underside. A few nuts break through at their tips.
  function slab(x: number, y: number, z: number, i: number, top: boolean, chip = false) {
    const a = chip ? jitter(0.51) : jitter(0.105);
    const W = chip ? 0.084 : 0.157 + jitter(0.004),
      H = chip ? 0.051 : 0.137 + jitter(0.006);
    const cols = chip ? 54 : top ? 104 : 22,
      rows = chip ? 34 : top ? 90 : 18;
    const g = new PlaneGeometry(2 * W, 2 * H, cols, rows),
      p = g.attributes.position;
    const phase = rand() * 6,
      corner = rand() * 0.022 + 0.018;
    const chips = [rand(), rand(), rand(), rand()].map((u) => (u < 0.56 ? 0 : 0.23 * u));
    for (let k = 0; k < p.count; k++) {
      let u = p.getX(k),
        v = p.getY(k);
      const sx = Math.sign(u),
        sy = Math.sign(v);
      const cut = chips[(sx > 0 ? 2 : 0) + (sy > 0 ? 1 : 0)];
      const dx = Math.max(0, Math.abs(u) - W + corner),
        dy = Math.max(0, Math.abs(v) - H + corner);
      const bend = (dx * dy) / (corner * corner);
      u -= sx * bend * corner * (0.27 + cut);
      v -= sy * bend * corner * (0.27 + 0.72 * cut);
      if (chip) u *= 0.68 + (0.29 * v) / H;
      u *= 1 + 0.021 * Math.sin(phase + 42 * v) + 0.011 * Math.cos(144 * v) + 0.005 * Math.sin(437 * v);
      v *= 1 + 0.029 * Math.sin(phase + 31 * u) + 0.012 * Math.cos(122 * u) + 0.006 * Math.sin(492 * u);
      p.setXYZ(k, u, v, 0.014 + 0.0014 * Math.sin(54 * u + phase) * Math.cos(47 * v) + 0.00046 * Math.sin(223 * u + 119 * v));
    }
    const exposed: [number, number, number][] = [];
    const centres: [number, number][] = [];
    for (let trial = 0; trial < (chip ? 120 : top ? 1000 : 180); trial++) {
      const U = jitter(W - 0.012),
        V = jitter(H - 0.012);
      if (chip && Math.abs(U) > (W - 0.015) * (0.62 + (0.28 * V) / H)) continue;
      if (Math.abs(U) > W - 0.033 && Math.abs(V) > H - 0.032) continue;
      if (centres.some(([u, v]) => (U - u) ** 2 + (V - v) ** 2 < 0.017 ** 2)) continue;
      centres.push([U, V]);
      const radius = 0.012 + jitter(0.002),
        height = 0.0066 + jitter(0.0021);
      if (top && rand() < 0.114) exposed.push([U, V, height]);
      const c = Math.round(((U / W + 1) * cols) / 2),
        r = Math.round(((1 - V / H) * rows) / 2);
      for (let j = Math.max(0, r - 8); j <= Math.min(rows, r + 8); j++)
        for (let l = Math.max(0, c - 8); l <= Math.min(cols, c + 8); l++) {
          const k = j * (cols + 1) + l,
            d = ((p.getX(k) - U) ** 2 + (p.getY(k) - V) ** 2) / (radius * radius);
          if (d < 1) p.setZ(k, p.getZ(k) + height * (1 - d) ** 1.45);
        }
    }
    const outline = new Shape();
    const add = (k: number) => outline.lineTo(p.getX(k), p.getY(k));
    outline.moveTo(p.getX(0), p.getY(0));
    for (let k = 1; k <= cols; k++) add(k);
    for (let j = 1; j <= rows; j++) add(j * (cols + 1) + cols);
    for (let k = cols - 1; k >= 0; k--) add(rows * (cols + 1) + k);
    for (let j = rows - 1; j >= 1; j--) add(j * (cols + 1));
    outline.closePath();
    // The crust ends at a level rim, below the relief.
    for (let r = 0; r <= rows; r++)
      for (let c = 0; c <= cols; c++) if (r === 0 || c === 0 || r === rows || c === cols) p.setZ(r * (cols + 1) + c, 0.012);
    g.computeVertexNormals();
    const sides = new ExtrudeGeometry(outline, { bevelEnabled: false, depth: 0.012 });
    // Discard the flat upper cap under the chocolate relief.
    const q = sides.attributes.position,
      idx: number[] = [];
    for (let j = 0; j < q.count; j += 3) if (q.getZ(j) < 0.01 || q.getZ(j + 1) < 0.01 || q.getZ(j + 2) < 0.01) idx.push(j, j + 1, j + 2);
    sides.setIndex(idx);
    for (const geometry of [g, sides])
      s.room.things.push({
        geometry: geometry
          .rotateX(-Math.PI / 2)
          .rotateY(a)
          .translate(x, y, z),
        surface: flavours[i],
      });
    at(x, y, z, a, () => {
      for (const [u, v, h] of exposed)
        oval(finish(i === 1 ? 0x79833c : i === 2 ? 0x9a3548 : 0xbc8b61, 0.67), u, 0.012 + h, -v, 0.0065, 0.0038, 0.0063, 12);
    });
  }
  box(dark, -2.187, 0.409, -0.529, 2.251, 0.798, 0.883);
  box(dark, -2.187, 0.436, -0.083, 2.187, 0.68, 0.016, 0);
  panels(s, 'amber', 5, 2, -2.187, 0.436, -0.0749, 2.187, 0.68);
  for (const t of s.room.things)
    if (t.surface.map?.includes('/amber-')) {
      t.surface.glow = [0.136, 0.027, 0.003];
      t.surface.roughness = 0.17;
    }
  strip(-2.187, 0.809, -0.047, 2.155, 190);
  for (const y of [0.094, 0.775, 0.824]) box(gold, -2.187, y, -0.077, 2.238, 0.024, 0.017);
  box(chrome, -2.187, 0.827, -0.522, 2.261, 0.038, 0.89);
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 2; j++) {
      const x = -3.111 + 0.369 * i,
        z = -0.319 - 0.386 * j,
        y = 0.846 + 0.224 * j;
      if (j) box(dark, x, 0.958, z, 0.365, 0.224, 0.38);
      const n = 6 + Math.floor(rand() * 4);
      const flavour = [
        [0, 3, 0, 5, 0, 4],
        [5, 1, 4, 0, 2, 0],
      ][j][i];
      for (let k = 0; k < n; k++) slab(x + jitter(0.004), y + k * 0.021, z + jitter(0.006), flavour, k === n - 1);
      if ((i + j * 3) % 4 === 0) slab(x + jitter(0.038), y + n * 0.021, z + jitter(0.033), flavour, true, true);
      at(
        x + jitter(0.05),
        y + 0.047,
        z + 0.177,
        jitter(0.04),
        () => {
          box(cream, 0, 0, 0, 0.153, 0.087, 0.005);
          print('tag' + flavour, 0, 0, 0.0029, 0.151, 0.084);
        },
        -0.19,
      );
    }
  for (const x of [-3.302, -1.072]) {
    pane(s, x, 1.107, -0.518, 0.864, 0.524, Math.PI / 2);
    rod(chrome, [x, 0.846, -0.09], [x, 1.371, -0.09], 0.009);
  }
  pane(s, -2.187, 1.107, -0.088, 2.213, 0.521);
  pane(s, -2.187, 1.375, -0.522, 2.251, 0.894, 0, -Math.PI / 2);
  strip(-2.187, 1.338, -0.183, 2.186, 635);
  // Semicircular praline counter. Raked steel trays follow the arc at two heights.
  const cx = 1.566,
    cz = -1.699;
  function arc(r: number, y: number, h: number, f: Surface, open = false) {
    const geometry = new CylinderGeometry(r, r, h, 96, 1, open, -Math.PI / 2, Math.PI);
    s.room.things.push({ surface: f, geometry, places: [new Matrix4().makeTranslation(cx, y, cz)] });
  }
  arc(1.512, 0.312, 0.604, oak);
  arc(1.534, 0.631, 0.034, gold);
  arc(1.538, 1.008, 0.719, glass, true);
  arc(1.553, 1.373, 0.016, finish(0x57453c, 0.046, 0.87));
  for (let i = 0; i < 92; i++) {
    const a = ((i - 45.5) * Math.PI) / 92;
    at(cx, 0.315, cz, a, () => box(i % 3 === 0 ? gold : dark, 0, 0, 1.514, 0.006, 0.58, 0.005, 0));
  }
  // Stepped takeaway sleeves and point-of-sale cards on the mirrored top.
  for (const t of [-1, 1])
    at(cx + t * 1.02, 1.381, cz + 0.56, t * 0.46, () => {
      for (let k = 0; k < 4; k++)
        for (let j = 0; j < 4 - k; j++)
          at((j - (3 - k) / 2) * 0.177 + jitter(0.003), 0.045 + k * 0.09, 0, jitter(0.035), () => {
            box(k % 2 ? gold : cream, 0, 0, 0, 0.169, 0.09, 0.192);
            box(dark, 0, 0.023, 0, 0.17, 0.007, 0.195);
            print('box', 0, -0.008, 0.097, 0.144, 0.052);
          });
      box(dark, t * 0.31, 0.279, -0.151, 0.253, 0.558, 0.018);
      for (let k = 0; k < 4; k++) print('tag' + (k + (t > 0 ? 2 : 0)), t * 0.31, 0.082 + k * 0.131, -0.141, 0.229, 0.123);
    });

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
        at(0, 0.092, 1.237, 0, () => box(gold, 0, 0, 0, 0.192, 0.021, 0.527), 0.33);
        if (j) box(glass, 0, -0.017, 1.245, 0.185, 0.011, 0.51);
        const i = (k + 2 * j) % 6;
        for (let u = -1; u <= 1; u++)
          for (let v = 0; v < 9; v++) {
            if (v < 2 && rand() < 0.07) continue;
            const z = 1.021 + v * 0.055 + jitter(0.001);
            at(u * 0.06 + jitter(0.002), 0.103 + (1.237 - z) * 0.342, z, jitter(0.11), () => {
              if (j) {
                round(0xffebc4, 0, 0.007, 0, 0.024, 0.014, 0.027, 12);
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
        print('tag' + i, 0, 0.043, 1.503, 0.102, 0.055, -0.23);
      });
    }
  for (let k = 0; k < 6; k++) {
    const a = (k - 2.5) * 0.48;
    at(cx + 1.283 * Math.sin(a), 1.325, cz + 1.283 * Math.cos(a), a, () => strip(0, 0, 0, 0.523, 238));
  }
  box(oak, -1.635, 0.492, -3.565, 1.46, 0.964, 0.8);
  box(cream, -1.635, 1.009, -3.565, 1.478, 0.07, 0.82);
  till(s, -1.58, 1.044, -3.52);
  // A warmer band of lights between the two courses, concealed by the metal trim.
  for (let k = 0; k < 5; k++) {
    const a = (k - 2) * 0.56;
    at(cx + 1.341 * Math.sin(a), 0.97, cz + 1.341 * Math.cos(a), a, () => strip(0, 0, 0, 0.568, 182));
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
  strip(0.275, 3.128, -5.65, 1.937, 1070);
  box(cream, 0.275, 2.158, -6.079, 2.54, 2.94, 0.118);
  print('sign', 0.275, 2.493, -6.018, 2.48, 1.24);
  box(oak, 0.275, 0.568, -5.86, 2.54, 1.115, 0.526);
  function bay(w: number, levels = 6) {
    const h = 0.684 + levels * 0.49;
    box(dark, 0, h / 2 + 0.01, -0.192, w, h, 0.079);
    for (let j = -14; j <= 14; j++) box(oak, (j * w) / 29, h / 2 + 0.01, -0.14, w / 36, h, 0.024);
    box(oak, 0, 0.343, 0.024, w, 0.663, 0.29);
    for (let l = 0; l < levels; l++) {
      const y = 0.701 + 0.49 * l;
      box(dark, 0, y, 0.007, w, 0.045, 0.265);
      box(gold, 0, y, 0.143, w, 0.012, 0.008);
      strip(0, y - 0.044, 0.094, w * 0.88, 164);
      for (let k = -3; k <= 3; k++) {
        const x = (k * w) / 7,
          colour = [gold, cream, 0xc1944a, 0x613626, 0xdac090][(l + Math.floor((k + 3) / 3)) % 5];
        if (l % 2) {
          for (let j = 0; j < 3 + ((k + 3) % 3); j++)
            at(x + jitter(0.004), y + 0.063 + j * 0.081, 0.015, jitter(0.05), () => {
              box(colour, 0, 0, 0, 0.213, 0.08, 0.192);
              box(dark, 0, 0.024, 0.097, 0.214, 0.007, 0.002);
              print('box', 0, 0, 0.0985, 0.118, 0.047);
            });
        } else
          at(x, y + 0.179, 0.009, jitter(0.092), () => {
            box(colour, 0, 0, 0, 0.196, 0.313, 0.116);
            box(brass, 0, 0.129, 0, 0.2, 0.009, 0.119);
            print('pack' + ((l + Math.floor((k + 3) / 2)) % 5), 0, 0, 0.059, 0.19, 0.303);
            box(gold, -0.072, 0, 0.061, 0.009, 0.306, 0.003, 0);
          });
      }
    }
  }
  for (const t of [-1, 1]) {
    at(t * 2.515, 0, -5.891, 0, () => bay(1.91));
    for (let j = t < 0 ? 1 : 0; j < 3; j++) at(t * 3.367, 0, -1.09 - 1.82 * j, (-t * Math.PI) / 2, () => bay(1.79));
  }
  at(-3.367, 0, -1.508, Math.PI / 2, () => {
    box(oak, 0, 1.82, -0.164, 0.94, 3.62, 0.128);
    for (let j = 0; j < 6; j++) {
      box(brass, 0, 0.635 + j * 0.49, -0.095, 0.938, 0.012, 0.01);
    }
  });
  // Starting above the slab counter keeps its end panel clear of the left return.
  at(-3.367, 0, -0.535, Math.PI / 2, () => {
    box(oak, 0, 1.82, -0.164, 0.98, 3.62, 0.128);
    for (let j = 0; j < 4; j++) {
      const y = 1.526 + j * 0.49;
      box(dark, 0, y, 0.016, 0.98, 0.041, 0.23);
      strip(0, y - 0.038, 0.102, 0.85, 89);
      for (let k = 0; k < 4; k++)
        at((k - 1.5) * 0.23, 0.174 + y, 0.026, jitter(0.05), () => {
          box(cream, 0, 0, 0, 0.198, 0.307, 0.121);
          print('pack' + ((j + k) % 5), 0, 0, 0.061, 0.192, 0.302);
        });
    }
  });
  for (const x of [-1.38, 2.47]) {
    rod(dark, [x, 3.86, -2], [x, 2.569, -2], 0.007);
    round(dark, x, 2.353, -2, 0.216, 0.43, 0.112, 40);
    round(bulb, x, 2.134, -2, 0.209, 0.008);
    ring(gold, x, 2.133, -2, 0.213, 0.006);
    s.room.lamps.push({ kind: 'disc', at: [x, 2.115, -2], r: 0.17, lm: 865, color: [1, 0.75, 0.52] });
  }
  // Freestanding gondola behind the counter and a long band of gift packs.
  at(1.32, 0, -3.745, -0.21, () => bay(2.08, 2));
  at(-2.16, 0, -2.59, 0.19, () => bay(1.81));
  for (const lamp of s.room.lamps) if (lamp.kind === 'strip') lamp.color = [1, 0.682, 0.41];
  grain(s, 'oak', 0.128);
  const photo = 'https://guessworld.com.tw/laderach-vienna-2024/';
  s.room.boards = {
    tag: { photo },
    sign: { photo },
  };
  return s.room;
}

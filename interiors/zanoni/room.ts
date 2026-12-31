import { CylinderGeometry, ExtrudeGeometry, ShapeGeometry, Shape } from 'three';
import { studio, finish, till, bulb } from '../kit/east.ts';
import { panels } from '../kit/eastPrint.ts';
import { fittings } from '../kit/eastFit.ts';
import { black, cafe, marble } from '../kit/westCafe.ts';
import { chrome, cream, details, mirror } from '../kit/west.ts';
import { glass, grain } from '../kit/westFit.ts';
import { gelato } from '../kit/westGelato.ts';
import type { Interior, Surface } from '../types.ts';

export function room(): Interior {
  const s = studio('zanoni', 'Zanoni & Zanoni', 'r1549981', 9.4, 3.86, 7.46, 8.541438, 2.8875, 0.04);
  const { at, round, box, strip, print, oval, rand, jitter } = s;
  const { bottle, floor, cup } = cafe(s);
  const { ring, rod } = details(s);
  const { windowGlass, vent, tube } = fittings(s);
  const { cups, cones, pan } = gelato(s);
  const white = finish(0xfffcf9, 0.236),
    silver = finish(0xc3c1bc, 0.21, 0.697),
    blue = finish(0x18336c, 0.232),
    wine = finish(0xab1324, 0.234);
  s.shell(0xf4e3cd, 0x9c8d7b, 0xfff0df, [], []);
  floor(9.4, 7.46, 14, 12, [0xc7b8a5, 0xbdb09d, 0xd6cabd]);
  // Use a common centre for the rolled steel, glass, base and pans.
  const R = 13.25,
    cx = 0.562,
    cz = -R - 1.567,
    da = 0.224 / R,
    end = 15 * da + 0.002;
  function arc(f: Surface, y: number, h: number, back: number, front: number) {
    const outline = new Shape();
    for (let j = 0; j <= 80; j++) {
      const a = -end + (2 * end * j) / 80,
        x = cx + (R + front) * Math.sin(a),
        v = -cz - (R + front) * Math.cos(a);
      if (j === 0) outline.moveTo(x, v);
      else outline.lineTo(x, v);
    }
    for (let j = 80; j >= 0; j--) {
      const a = -end + (2 * end * j) / 80;
      outline.lineTo(cx + (R + back) * Math.sin(a), -cz - (R + back) * Math.cos(a));
    }
    outline.closePath();
    const geometry = (h === 0 ? new ShapeGeometry(outline) : new ExtrudeGeometry(outline, { bevelEnabled: false, depth: h }))
      .rotateX(-Math.PI / 2)
      .translate(0, y, 0);
    s.room.things.push({ geometry, surface: f });
  }
  arc(black, 0.008, 0.087, -0.418, 0.4);
  arc(white, 0.095, 0.562, -0.453, 0.449);
  arc(silver, 0.657, 0.043, -0.456, 0.456);
  arc(black, 0.7, 0.012, -0.449, 0.449);
  arc(silver, 1.174, 0.027, -0.445, -0.022);
  arc(white, 1.201, 0.017, -0.446, -0.021);
  arc(glass, 1.189, 0, -0.02, 0.409);
  arc(silver, 1.174, 0.03, 0.409, 0.447);
  const front = new CylinderGeometry(R + 0.424, R + 0.424, 0.461, 90, 1, true, -end, 2 * end).translate(cx, 0.943, cz);
  s.room.things.push({ geometry: front, surface: glass });
  function radial(a: number, draw: () => void) {
    at(cx + R * Math.sin(a), 0, cz + R * Math.cos(a), a, draw);
  }
  for (let j = 0; j < 30; j++) {
    const a = (j - 14.5) * da;
    radial(a, () => {
      for (let k = 0; k < 2; k++) {
        const z = 0.191 - 0.361 * k;
        box(black, 0, 0.727 + 0.0395 * k, z, 0.213, 0.03 + 0.079 * k, 0.037, 0.003);
        at(0, 0.778 + 0.079 * k, z, 0, () => pan((j * 3 + k * 7 + Math.floor(rand() * 3)) % 16), 0.142);
      }
    });
  }
  for (let j = 0; j <= 5; j++)
    radial((j - 2.5) * 6 * da, () => {
      box(silver, 0, 0.943, 0.428, 0.022, 0.464, 0.026);
      box(silver, 0, 1.181, 0.193, 0.022, 0.026, 0.454);
      if (j < 5) strip(0.668, 1.142, 0.028, 1.301, 1092);
    });
  for (const t of [-1, 1]) radial(t * end, () => at(0, 0.937, -0.013, Math.PI / 2, () => windowGlass(0, 0, 0, 0.863, 0.467)));
  // Tall fans of rolled cones and the smaller printed paper cups.
  for (const [j, n] of [
    [-10, 13],
    [-2, 19],
    [9, 21],
  ]) {
    radial(j * da, () => {
      for (const k of [-1, 0, 1]) cones(k * 0.176, 1.218, -0.257, n - Math.abs(k) * 4, -k * 0.247 + jitter(0.026));
      for (let l = -1; l <= 1; l++) {
        cups(l * 0.122, 1.218, -0.086, 7 + Math.floor(rand() * 9), l === 1 ? 0xe74742 : 0x2e4273);
        print('cup', l * 0.122, 1.255, -0.035, 0.071, 0.041);
      }
    });
  }
  for (const j of [-6, 5]) {
    const a = j * da;
    till(s, cx + R * Math.sin(a), 1.218, cz + (R - 0.219) * Math.cos(a));
  }
  radial(1.352 * da, () => {
    box(white, 0, 1.386, -0.15, 0.492, 0.336, 0.222, 0.016);
    print('mark', 0, 1.386, -0.037, 0.475, 0.302);
  });
  for (let j = 0; j < 5; j++)
    radial((11.1 + j * 0.588) * da, () => cups(0, 1.218, -0.198, 15 + j * 3, [0xffcf53, 0xb3d6ef, 0xf7c3d6][j % 3]));
  // Recessed service wall. Leave the side passage on the left open.
  box(white, 0.817, 1.929, -4.693, 7.591, 3.855, 0.208);
  box(black, -1.684, 1.126, -4.571, 0.965, 2.236, 0.044);
  box(0x45352c, -1.684, 1.195, -4.545, 0.859, 2.061, 0.007);
  box(mirror, 1.627, 1.581, -4.562, 4.837, 1.646, 0.054);
  box(white, 1.636, 0.526, -4.195, 4.974, 1.036, 0.637);
  box(silver, 1.636, 1.072, -4.189, 4.995, 0.056, 0.667);
  for (let j = 0; j < 4; j++) {
    const y = 1.538 + 0.41 * j;
    box(white, 1.654, y, -4.323, 4.977, 0.035, 0.404);
    strip(1.654, y - 0.043, -4.146, 4.903, 534);
  }
  for (let k = 0; k < 15; k++) {
    const x = -0.611 + k * 0.318;
    for (let i = 0; i < 5 + (k % 3); i++) {
      const y = 1.582 + i * 0.049;
      box(white, x, y, -4.276, 0.288, 0.048, 0.235, 0.018);
      box(cream, x, y + 0.01, -4.276, 0.294, 0.009, 0.241, 0.003);
    }
    for (let j = 0; j < 2; j++)
      cups(x - 0.067 + j * 0.133, 1.966, -4.27, 13 + Math.floor(rand() * 11), [0xf9de59, 0xe995b6, 0xfef4dc, 0xbadbe9][(k + j) % 4]);
    if (k % 3 === 0) for (let j = 0; j < 2; j++) bottle(x - 0.074 + j * 0.127, 2.376, -4.307, j + k, jitter(0.19));
    else
      for (let j = 0; j < 3; j++) {
        round([wine, blue, 0xfda321][(j + k) % 3], x - 0.09 + j * 0.09, 2.458, -4.27, 0.034, 0.164, 0.034, 16);
        round(chrome, x - 0.09 + j * 0.09, 2.543, -4.27, 0.034, 0.006, 0.034, 16);
      }
  }
  for (let i = 0; i < 4; i++) {
    const x = -0.435 + i * 0.869;
    box(silver, x, 1.284, -4.17, 0.67, 0.368, 0.448, 0.021);
    box(black, x, 1.312, -3.939, 0.588, 0.209, 0.022);
    for (let j = -1; j <= 1; j++) {
      round(chrome, x + j * 0.153, 1.198, -3.926, 0.022, 0.095);
      oval(j === 0 ? wine : blue, x + j * 0.153, 1.36, -3.922, 0.017);
    }
  }
  for (let j = 0; j < 4; j++) cones(3.004 + j * 0.223, 1.1, -4.202, 5, jitter(0.034));
  // A continuous light box housing frames the individual price and flavour boards.
  box(white, 0.586, 2.953, -2.806, 7.082, 1.286, 0.632);
  box(silver, 0.586, 2.323, -2.463, 7.095, 0.036, 0.061);
  for (const x of [-2.541, -0.205, 2.937]) box(silver, x, 3.681, -2.833, 0.145, 0.17, 0.189);
  const boards = ['sundae', 'coffee', 'clock', 'price', 'ice', 'special', 'vegan'];
  for (const [j, id] of boards.entries()) {
    const x = 0.586 + (j - 3) * 0.981;
    box(silver, x, 2.966, -2.483, 0.955, 1.188, 0.045);
    print(id, x, 2.966, -2.458, 0.929, 1.161);
    strip(x, 3.646, -2.281, 0.932, 390);
    if (id === 'clock')
      at(x, 3.081, -2.43, 0, () => {
        oval(white, 0, 0, 0, 0.377, 0.377, 0.019, 64);
        for (let k = 0; k < 12; k++) {
          const a = (k * Math.PI) / 6;
          at(0.325 * Math.sin(a), 0.325 * Math.cos(a), 0.021, 0, () => box(black, 0, 0, 0, 0.009, k % 3 ? 0.045 : 0.074, 0.006), 0, -a);
        }
        for (const [a, h] of [
          [-0.87, 0.205],
          [-2.913, 0.29],
        ])
          at(0, 0, 0.035, 0, () => box(blue, 0, h / 2, 0, 0.017, h, 0.009), 0, a);
        oval(wine, 0, 0, 0.044, 0.026, 0.026, 0.008);
      });
  }
  // Lilac seasonal boxes grouped in terraces over the left return.
  function gift(x: number, y: number, z: number, i: number) {
    at(x, y, z, jitter(0.071), () => {
      box(0xc79bbd, 0, 0.133, 0, 0.234, 0.266, 0.209, 0.009);
      box(0xdea9cf, 0, 0.259, 0, 0.239, 0.017, 0.214);
      print('gift' + i, 0, 0.124, 0.105, 0.23, 0.247);
    });
  }
  box(white, -3.567, 0.197, -1.641, 1.134, 0.378, 1.356);
  box(mirror, -3.567, 0.668, -2.266, 1.118, 0.558, 0.026);
  windowGlass(-3.567, 0.666, -0.961, 1.118, 0.556);
  for (const t of [-1, 1]) box(silver, -3.567 + t * 0.563, 0.666, -1.641, 0.021, 0.561, 1.35);
  for (const y of [0.396, 0.673]) {
    box(silver, -3.567, y, -1.641, 1.119, 0.021, 1.348);
    strip(-3.567, y + 0.223, -1.048, 1.033, 115);
    for (let j = 0; j < 4; j++)
      for (let k = 0; k < 3; k++) {
        const x = -3.979 + j * 0.274,
          z = -1.171 - k * 0.326;
        round(cream, x, y + 0.018, z, 0.124, 0.015);
        round((k + j) % 2 ? 0x6e351b : 0x372219, x, y + 0.077, z, 0.109, 0.102);
        for (let m = 0; m < 16; m++) {
          const a = (m * Math.PI) / 8;
          oval(cream, x + 0.081 * Math.sin(a), y + 0.133, z + 0.081 * Math.cos(a), 0.013, 0.016, 0.013);
        }
        round(wine, x, y + 0.138, z, 0.036, 0.013);
      }
  }
  box(silver, -3.567, 0.973, -1.641, 1.172, 0.051, 1.392);
  for (let i = 0; i < 4; i++) {
    const x = -3.97 + i * 0.266;
    for (let k = 0; k < 4; k++) for (let j = 0; j < 1 + k + (i % 2); j++) gift(x, 0.999 + j * 0.268, -1.212 - k * 0.258, (i + k) % 3);
    at(
      x,
      1.053,
      -1.035,
      jitter(0.047),
      () => {
        box(white, 0, 0, 0, 0.188, 0.109, 0.006);
        print('card' + (i % 3), 0, 0, 0.004, 0.181, 0.094);
      },
      -0.151,
    );
  }
  // A short run of clear bins holds the spare cones on the staff side.
  at(4.58, 0, -3.093, -Math.PI / 2, () => {
    box(mirror, 0, 1.814, 0, 2.627, 3.477, 0.034);
    for (let i = 0; i <= 4; i++) {
      const y = 0.852 + i * 0.541;
      box(white, 0, y, 0.171, 2.626, 0.03, 0.302);
      if (i < 4) {
        for (let j = 0; j < 13; j++) {
          const x = (j - 6) * 0.193;
          if (i % 2) cones(x, y + 0.015, 0.176, 5 + (j % 4), jitter(0.065));
          else cups(x, y + 0.015, 0.167, 21 + (j % 10), [0xffeac1, 0xfcc5d8, 0xc4d7ea][j % 3]);
        }
        strip(0, y + 0.486, 0.302, 2.494, 165);
      }
    }
  });
  // Glazed revolving pastry cabinet facing out past the right end of the case.
  const X = 4.041,
    Z = -0.788;
  round(white, X, 0.308, Z, 0.453, 0.6);
  round(black, X, 0.645, Z, 0.461, 0.077);
  round(chrome, X, 1.512, Z, 0.017, 1.674);
  round(white, X, 2.39, Z, 0.467, 0.096);
  for (let l = 0; l < 5; l++) {
    const y = 0.705 + l * 0.335;
    round(silver, X, y, Z, 0.431, 0.021);
    ring(chrome, X, y, Z, 0.431, 0.009);
    for (let j = 0; j < 5; j++) {
      const a = (j + 0.28 * l) * Math.PI * 0.4,
        x = X + 0.254 * Math.cos(a),
        z = Z + 0.254 * Math.sin(a);
      const f = [wine, 0x63321a, cream, 0xa37039, 0x3c2021][(j + l) % 5];
      round(cream, x, y + 0.016, z, 0.134, 0.012);
      round(f, x, y + 0.079, z, 0.12, 0.113);
      for (let n = 0; n < 18; n++) {
        const t = (n * Math.PI) / 9;
        oval((j + l) % 5 === 2 ? wine : cream, x + 0.093 * Math.cos(t), y + 0.139, z + 0.093 * Math.sin(t), 0.016, 0.014, 0.016, 10);
      }
      round(0x62321a, x, y + 0.14, z, 0.052, 0.011);
    }
    box(blue, X, y + 0.054, Z + 0.413, 0.148, 0.078, 0.009);
    print('cake' + l, X, y + 0.054, Z + 0.418, 0.141, 0.061);
    strip(X, y + 0.255, Z + 0.332, 0.444, 191);
  }
  for (const t of [-1, 1]) rod(chrome, [X + t * 0.452, 0.68, Z], [X + t * 0.452, 2.352, Z], 0.016);
  s.room.things.push({ geometry: new CylinderGeometry(0.451, 0.451, 1.654, 56, 1, true).translate(X, 1.512, Z), surface: glass });
  box(white, X, 2.583, Z, 0.807, 0.292, 0.148);
  panels(s, 'torta', 2, 1, X, 2.583, Z + 0.076, 0.791, 0.274);
  // A plain plaster vault over the corridor and seating.
  const ceiling = new CylinderGeometry(4.705, 4.705, 7.452, 96, 1, true, Math.PI / 2, Math.PI)
    .rotateX(Math.PI / 2)
    .scale(1, 0.067, 1)
    .translate(0, 3.538, -3.73);
  const indices = ceiling.index!;
  for (let j = 0; j < indices.count; j += 3) {
    const first = indices.getX(j);
    indices.setX(j, indices.getX(j + 2));
    indices.setX(j + 2, first);
  }
  ceiling.computeVertexNormals();
  s.room.things.push({ geometry: ceiling, surface: finish(0xffecd5, 0.76) });
  for (const x of [-3.178, 0.05, 3.141])
    for (const z of [-0.551, -1.938, -6.056]) {
      const y = 3.538 + Math.sqrt(4.705 ** 2 - x ** 2) * 0.067;
      round(silver, x, y - 0.009, z, 0.099, 0.047);
      round(bulb, x, y - 0.034, z, 0.082, 0.005);
      s.room.lamps.push({ kind: 'disc', at: [x, y - 0.045, z], r: 0.079, lm: 735, beam: 57, to: [0, -1, 0], color: [1, 0.812, 0.673] });
    }
  // Thin polished posts pick up the vertical light strips of the cabinet.
  for (const t of [-1, 1]) {
    const x = X + t * 0.297,
      z = Z - 0.314;
    rod(silver, [x, 0.678, z], [x, 2.348, z], 0.015);
    rod(bulb, [x, 0.678, z + 0.014], [x, 2.348, z + 0.014], 0.006);
  }
  // Staff corridor and the monochrome, fluted divider on the café side.
  for (let j = 0; j < 6; j++) {
    const z = -0.567 - j * 1.139;
    box(white, -4.493, 1.142, z, 0.352, 2.265, 0.898, 0.024);
    box(cream, -4.488, 1.839, z, 0.37, 0.591, 0.904, 0.025);
    at(-4.276, 1.281, z, Math.PI / 2, () => tube(0, 0.968, 0, 0.838, 111));
  }
  rod(white, [-3.629, 3.201, -0.015], [-3.629, 3.201, -7.386], 0.171, 0.171, 32);
  for (let i = 0; i < 6; i++) at(-3.629, 3.201, -0.563 - i * 0.985, 0, () => round(silver, 0, 0, 0, 0.183, 0.025), Math.PI / 2);
  box(mirror, -3.672, 1.783, -7.382, 1.828, 3.461, 0.032);
  for (let j = 0; j < 3; j++) {
    const z = -3.341 - 1.248 * j;
    round(black, -3.625, 0.032, z, 0.241, 0.048);
    round(silver, -3.625, 0.388, z, 0.036, 0.669);
    round(marble, -3.625, 0.753, z, 0.398, 0.067);
    cup(-3.584, 0.787, z);
  }
  vent(0.13, -1.54, 3.83);
  for (let i = 0; i < 4; i++) {
    const z = -0.567 - i * 1.139;
    at(-4.29, 1.56, z, Math.PI / 2, () => {
      box(blue, 0, 0, 0, 0.726, 0.935, 0.038);
      panels(s, 'side' + i, 2, 2, 0, 0, 0.021, 0.683, 0.876);
    });
  }
  for (const l of s.room.lamps) if (l.kind === 'strip' && l.at[2] < -3.2) l.color = [1, 0.631, 0.316];
  grain(s, 'stone', 0.231);
  return s.room;
}

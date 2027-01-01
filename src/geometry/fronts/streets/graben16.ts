import type { Pt2 } from '../../../types';
import type { Part, V3 } from '../../heroes/iconicKit';
import type { RoofModel } from '../../roofModel';
import type { Line } from '../build';

const zinc = 'metal#656c76',
  seam = 'metal#424850',
  trim = '#ddd1b9',
  wall = '#d3c6ae',
  iron = 'iron#302d30';
const tau = 2 * Math.PI;

// The LOD2 survey splits the street slopes into four faces, with a spurious 3.6 m step
// over Gramola. Keep the measured deck, circular drum, plant and all courtyard pitches.
export function graben16Roof(model: RoofModel): RoofModel {
  const street = ([x, z]: Pt2) =>
    Math.min((((x + 86.13) * 11.14 - (z + 333.73) * 10.97) / 15.635) * -1, -((x + 74.27) * 19.63 + (z + 317.34) * 13.63) / 23.9) < 1.65;
  return {
    ...model,
    faces: model.faces.filter((f) => !f.rings[0].some((p) => street(p) && f.y(...p) < 30)),
    steps: model.steps.filter((s) => !(street(s.p) && street(s.q) && Math.min(s.bottomP, s.bottomQ) < 30)),
    pieces: model.pieces.filter((o) => !street([o.x, o.z])),
    outline: model.outline.map((ring, k) =>
      k
        ? ring
        : ring.map((e, i) => {
            if (i < 9 || i > 15) return e;
            const y = i === 9 || i === 15 ? 24.3 : 29.8;
            return { ...e, spans: [{ a: 0, b: 1, ya: y, yb: y }] };
          }),
    ),
  };
}

// Fred Romero, Commons 43898353814: a line of small attic lights under the folded zinc.
function wing(p: Part, l: Line, left: boolean) {
  const { length: w, axes } = l;
  const a = left ? 0 : 1.62,
    b = left ? w - 1.62 : w;
  const metal = (y: number) => 0.04 - (y - 25.45) * 0.22;
  p.box(wall, 0, w, 24.18, 25.5, -0.36, 0);
  p.box(trim, a, b, 24.17, 24.29, -0.1, 1.23);
  p.box(zinc, a, b, 24.29, 24.35, -0.1, 1.25);
  p.box(trim, a, b, 23.96, 24.17, -0.1, 1.16);
  p.box(trim, a, b, 25.36, 25.5, -0.1, 0.095);
  p.quad(zinc, [0, 25.45, metal(25.45)], [w, 25.45, metal(25.45)], [w, 30.34, metal(30.34)], [0, 30.34, metal(30.34)]);
  p.box(zinc, 0, w, 30.26, 30.36, -1.75, -0.94, true);
  for (const x of [0, w]) {
    const side: Pt2[] = [
      [-1.6, 24.25],
      [0, 24.25],
      [0.04, 25.45],
      [-1.03, 30.34],
      [-1.6, 30.34],
    ];
    for (let i = 2; i < side.length; i++) {
      const v = (j: number): V3 => [x, side[j][1], side[j][0]];
      p.tri(zinc, v(0), v(x ? i : i - 1), v(x ? i - 1 : i));
    }
  }
  for (const y of [29.55, 29.78, 30.16]) p.box(zinc, 0, w, y, y + 0.085, metal(y) - 0.06, metal(y) + 0.065);
  const n = Math.round(w / 0.57);
  for (let i = 0; i <= n; i++) {
    const x = (w * i) / n;
    p.limb(seam, [x, 25.46, 0.05], [x, 30.29, metal(30.29) + 0.012], 0.023, 0.023, 4);
  }
  axes.forEach((x, i) => {
    p.box(trim, x - 0.82, x + 0.82, 24.38, 25.34, 0, 0.055);
    p.casement({ x, w: 1.48, lo: 24.42, hi: 25.3 }, 0.066, 'sash#e1ddce', 2, 1);
    if (left ? i % 2 === 1 : i % 2 === 0) {
      const u = x - 1.04,
        v = x + 1.04;
      p.box(seam, u, v, 26.27, 28.16, -0.59, -0.058, true);
      p.casement({ x, w: 1.86, lo: 26.38, hi: 27.89 }, -0.045, 'sash#c7c7bc', 2, 1);
      p.box(zinc, u - 0.055, v + 0.055, 28.1, 28.23, -0.67, 0.06, true);
      p.box(zinc, u, v, 26.23, 26.33, -0.24, 0.025);
    }
    // Recessed coffers in the underside of the overhang.
    for (const c of [x - 0.58, x + 0.58]) {
      p.box('#9d8d76', c - 0.39, c + 0.39, 23.92, 23.97, 0.14, 1.01);
      for (let j = 0; j <= 4; j++) {
        const t = j * 0.18;
        p.box(trim, c - 0.38 + t, c - 0.34 + t, 23.83, 23.95, 0.16, 0.93);
        p.box(trim, c - 0.39, c + 0.39, 23.84, 23.95, 0.16 + t, 0.2 + t);
      }
    }
    for (const s of [-1, 1]) {
      const u = x + s * 0.84;
      p.box(trim, u - 0.08, u + 0.08, 11.99, 12.6, 0, 0.19);
      for (let j = 0; j < 4; j++) p.ball(trim, [u, 12.07 + j * 0.13, 0.19], [0.067, 0.055, 0.042], 5);
    }
    p.box(trim, x - 0.92, x + 0.92, 12.46, 12.6, 0, 0.28);
    p.box(trim, x - 0.87, x + 0.87, 11.06, 11.19, 0, 0.22);
    for (let j = -4; j <= 4; j++) p.box(trim, x + j * 0.19 - 0.031, x + j * 0.19 + 0.031, 20.98 - 0.035 * j * j, 23.67, 0, 0.047);
    balcony(p, x);
    if (i) {
      const c = (x + axes[i - 1]) / 2;
      p.box(trim, c - 0.32, c + 0.32, 21.45, 23.82, 0, 0.12);
      p.detail(0.15, () => {
        p.ball('#b3a28d', [c, 22.57, 0.12], [0.29, 0.65, 0.105], 10);
        p.ball(trim, [c, 22.57, 0.18], [0.235, 0.565, 0.11], 10);
        p.ball(iron, [c, 20.18, 0.14], [0.36, 0.45, 0.24], 10);
        p.limb(iron, [c, 18.61, 0.12], [c, 20.15, 0.12], 0.045, 0.285, 8);
        for (const s of [-1, 1]) for (let k = 0; k < 9; k++) p.ball(iron, [c + s * 0.36, 20.16 - k * 0.2, 0.13], [0.048, 0.093, 0.055], 5);
      });
    }
  });
  mosaic(p, left ? w - 0.81 : 0.81, left);
}

function balcony(p: Part, x: number) {
  const arc = (i: number): Pt2 => [x + 0.94 * Math.sin((i * Math.PI) / 12), 0.08 + 0.73 * Math.cos((i * Math.PI) / 12)];
  const path = Array.from({ length: 13 }, (_, i) => arc(i - 6));
  p.run(
    path,
    [
      [0, 16.94],
      [0, 17.09],
    ],
    trim,
  );
  for (let i = 0; i < 12; i++) {
    const [a, b] = path[i],
      [c, d] = path[i + 1];
    p.tri(trim, [x, 17.09, 0], [a, 17.09, b], [c, 17.09, d]);
    p.tri(trim, [x, 16.94, 0], [c, 16.94, d], [a, 16.94, b]);
  }
  for (const y of [17.12, 17.84, 17.98])
    p.run(
      path,
      [
        [-0.035, y],
        [0.035, y],
        [0.035, y + 0.046],
        [-0.035, y + 0.046],
        [-0.035, y],
      ],
      iron,
    );
  for (let i = -6; i < 6; i++) {
    const [a, b] = arc(i);
    p.limb(iron, [a, 17.1, b], [a, 18, b], 0.021, 0.021, 5);
    if (i % 2 === 0)
      p.on(arc(i), arc(i + 2), (q, d) => {
        for (const s of [-1, 1]) q.arc(iron, d / 2, 17.49 + s * 0.17, 0.119, 0.141, 0.017, 0.051, 0, tau, 9);
      });
  }
  for (const s of [-1, 1]) {
    p.limb(trim, [x + s * 0.59, 16.29, 0.05], [x + s * 0.59, 16.96, 0.48], 0.076, 0.17, 7);
    p.ball(trim, [x + s * 0.59, 16.81, 0.5], [0.185, 0.156, 0.16], 7);
  }
}

// The two spandrels have opposite-facing sailing ships over tall robed figures.
function mosaic(p: Part, x: number, left: boolean) {
  const blue = 'sash#34445d',
    ivory = 'sash#e6ddc9',
    gold = 'metal#bb9760',
    red = 'sash#803e39';
  p.box(wall, x - 0.81, x + 0.81, 20.29, 27.78, -0.8, 0.13);
  p.arc(wall, x, 27.75, 0, 0.81, -0.8, 0.13, 0, Math.PI, 16);
  p.arc(trim, x, 27.75, 0.74, 0.83, 0.13, 0.2, 0, Math.PI, 16);
  p.arc(blue, x, 27.51, 0, 0.62, 0.13, 0.16, 0, tau, 20);
  p.arc(gold, x, 27.51, 0.6, 0.65, 0.13, 0.18, 0, tau, 20);
  p.prism(
    red,
    [
      [x - 0.29, 27.2],
      [x + 0.27, 27.2],
      [x + 0.48, 27.4],
      [x - 0.44, 27.4],
    ],
    0.16,
    0.18,
  );
  for (const j of [-1, 0, 1]) {
    const u = x + j * 0.245,
      h = 27.96 - Math.abs(j) * 0.16;
    p.box(gold, u - 0.013, u + 0.013, 27.4, h, 0.16, 0.2);
    const s = left ? -1 : 1;
    p.prism(
      ivory,
      [
        [u - 0.11, 27.45],
        [u + 0.1, 27.45],
        [u + s * 0.09, h],
      ],
      0.16,
      0.19,
    );
  }
  p.box(blue, x - 0.49, x + 0.49, 20.74, 26.49, 0.13, 0.155);
  for (let j = 0; j < 36; j++)
    for (const s of [-1, 1]) {
      const u = x + s * 0.42;
      p.box([gold, ivory, red, 'sash#658581'][(j + (left ? 1 : 0)) % 4], u - 0.053, u + 0.053, 20.78 + j * 0.157, 20.91 + j * 0.157, 0.155, 0.175);
    }
  p.arc(gold, x, 25.9, 0, 0.34, 0.156, 0.177, 0, tau, 12);
  p.ball('#c49472', [x, 25.84, 0.18], [0.156, 0.27, 0.045], 9);
  p.prism(
    ivory,
    [
      [x - 0.31, 21.28],
      [x + 0.31, 21.28],
      [x + 0.21, 25.54],
      [x - 0.22, 25.54],
    ],
    0.16,
    0.19,
  );
  for (let j = -2; j <= 2; j++)
    p.limb(j === 0 ? gold : left ? 'sash#829298' : 'sash#92788a', [x + j * 0.128, 21.38, 0.19], [x + j * 0.056, 24.29, 0.19], 0.035, 0.012, 4);
  for (const s of [-1, 1]) p.limb(ivory, [x + s * 0.21, 25.42, 0.18], [x + s * 0.28, 24.05, 0.18], 0.077, 0.043, 5);
}

function facet(p: Part, w: number) {
  const x = w / 2;
  for (const s of [-1, 1]) {
    p.limb('sash#ddd9c9', [x - 0.37, 14.96, -0.099], [x, 14.96 + s * 0.29, -0.099], 0.018, 0.018, 4);
    p.limb('sash#ddd9c9', [x + 0.37, 14.96, -0.099], [x, 14.96 + s * 0.29, -0.099], 0.018, 0.018, 4);
    // Four deep splayed corners turn the square reveal into an eight-sided light.
    for (const v of [-1, 1]) {
      const u = x + 0.35 * s,
        y = v > 0 ? 28.8 : 26.25;
      const triangle: Pt2[] = [
        [u, y],
        [u - 0.19 * s, y],
        [u, y - 0.34 * v],
      ];
      p.prism(trim, s === v ? triangle : triangle.reverse(), -0.18, 0.087);
      p.limb(trim, [u - 0.19 * s, y, 0.09], [u, y - 0.34 * v, 0.09], 0.055, 0.055, 6);
    }
  }
  p.ball('#b5a489', [x, 16.54, 0.135], [0.36, 0.24, 0.087], 9);
  p.ball(trim, [x, 16.54, 0.18], [0.28, 0.17, 0.084], 9);
  p.prism(
    trim,
    [
      [x - 0.37, 11.49],
      [x, 11.1],
      [x + 0.37, 11.49],
      [x, 11.85],
    ],
    0,
    0.083,
  );
  for (let j = 0; j < 3; j++) {
    const r = w * (0.38 - j * 0.087),
      y = 21.45 - j * 0.19;
    p.prism(
      trim,
      [
        [x - r, y],
        [x + r, y],
        [x + r, 26.08 - j * 0.3],
        [x, 25.59 - j * 0.23],
        [x - r, 26.08 - j * 0.3],
      ],
      0,
      0.058 + j * 0.052,
    );
  }
  for (let j = -1; j <= 1; j++) p.ball(trim, [x + 0.112 * j, 24.89, 0.17], [0.055, 0.108, 0.06], 6);
  p.box('metal#795c42', -0.075, 0.075, 4.12, 7.23, 0, 0.13);
  p.railing(iron, 0, w, 7.57, 0.92, 0.3, 0.13, 0.024);
  p.box(trim, 0, w, 7.43, 7.57, 0, 0.39);
  p.box(trim, -0.083, 0.083, 20.25, 29.45, 0, 0.14);
  p.detail(0.14, () => {
    for (let i = 0; i < 11; i++) p.ball(trim, [0, 29.29 - i * 0.206, 0.15], [0.13 - i * 0.004, 0.113, 0.125], 7);
  });
}

export function graben16(p: Part, lines: Line[]) {
  for (const i of [0, 6]) p.on(lines[i].a, lines[i].b, (q) => wing(q, lines[i], i === 0));
  const corner = lines.slice(1, 6);
  const centre: Pt2 = [-76, -320.06];
  const rim = [
    ...corner.map((l) => l.a),
    corner[4].b,
    [-75.83, -323.27],
    [-76.88, -323.09],
    [-77.85, -322.53],
    [-78.56, -321.68],
    [-78.94, -320.63],
    [-78.94, -319.52],
    [-78.56, -318.47],
    [-77.39, -317.3],
    [-76.23, -316.9],
    [-74.69, -317.06],
  ] as Pt2[];
  // All five panes look into a single shop. Most facets are too short for
  // the automatic shop grid. Bucherer lists Graben 16 as its Vienna branch.
  const length = corner.reduce((sum, l) => sum + l.length, 0);
  let offset = 0;
  for (const [i, l] of corner.entries()) {
    p.on(l.a, l.b, (q, w) => {
      facet(q, w);
      const bronze = 'metal#785b40',
        base = '#53463d',
        door = i === 4;
      q.box(base, 0, w, -0.45, door ? 0.04 : 0.45, 0, 0.13);
      q.shop('watches', 0.055, w - 0.055, door ? 0.04 : 0.45, 3.45, 0.105, {
        door,
        frame: bronze,
        unit: [-offset, length - offset],
        seed: 0.42,
      });
      for (const x of [0.035, w - 0.035]) q.box(bronze, x - 0.035, x + 0.035, 0, 4.15, 0, 0.155);
      q.box(base, 0, w, 3.45, 4.15, 0, 0.116);
      for (const y of [3.45, 4.1]) q.box(bronze, 0, w, y, y + 0.05, 0.1, 0.16);
      if (door) q.text('metal#d5bd8b', 'BUCHERER', w / 2, 3.79, 0.192, 0.122, 0.025, 6, true);
    });
    offset += l.length;
  }
  // Follow the survey drum around the back too. The rolls dip between the ribs.
  rim.forEach(([x, z], i) => {
    const [u, v] = rim[(i + 1) % rim.length];
    const at = (t: number, r: number, y: number): V3 => [centre[0] + (x + (u - x) * t - centre[0]) * r, y, centre[1] + (z + (v - z) * t - centre[1]) * r];
    // The five street facets have masonry up to the cornice. Behind them
    // the mansards slope away, leaving the flanks of the drum exposed.
    if (i >= corner.length) p.quad(zinc, at(0, 1, 25.45), at(1, 1, 25.45), at(1, 1, 29.81), at(0, 1, 29.81));
    for (let j = 0; j < 8; j++) {
      const profile = (k: number) => {
        const t = k / 8,
          d = 4 * t * (1 - t);
        return [at(t, 1, 29.81), at(t, 1, 30.53), at(t, 0.92, 30.99 - 0.23 * d), at(t, 0.84, 31.32 - 0.21 * d), at(t, 0.75, 31.61 - 0.17 * d)];
      };
      const a = profile(j),
        b = profile(j + 1);
      for (let k = 1; k < a.length; k++) {
        p.quad(zinc, a[k - 1], b[k - 1], b[k], a[k]);
        // One turned lip along the fold. Adjacent strips share their endpoints.
        if (k > 1)
          p.detail(0.064, () => {
            const lip = ([x, y, z]: V3): V3 => [x + (x - centre[0]) * 0.016, y + 0.028, z + (z - centre[1]) * 0.016];
            const up = ([x, y, z]: V3): V3 => [x, y + 0.048, z];
            p.quad(seam, a[k], b[k], lip(b[k]), lip(a[k]));
            p.quad(zinc, lip(a[k]), lip(b[k]), up(b[k]), up(a[k]));
            p.quad(seam, up(a[k]), up(b[k]), b[k], a[k]);
          });
      }
      p.tri(zinc, a[4], b[4], [centre[0], 31.68, centre[1]]);
    }
  });
}

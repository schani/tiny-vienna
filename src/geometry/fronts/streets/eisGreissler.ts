// Measured from the operator's photograph innere-stadt-1-g-scaled.jpg.
// See interiors/eis-greissler/sources.md. All artwork below is geometry.
import { Part, textWidth } from '../../heroes/iconicKit';
import type { Pt2 } from '../../../types';
import interiors from '../../interiors.json';

const ivory = 'food#f6f5ed',
  blue = 'food#174761',
  steel = 'inox#b7c2c5';
const tau = Math.PI * 2;

function badge(p: Part, x: number, y: number) {
  const r = 0.318;
  p.arc(blue, x, y, 0, r, 0.167, 0.215, 0, tau, 48);
  // Outline in the 208-unit disc. The three letters share one continuous baseline.
  function trace(m: string, start: Pt2, arcs: number[][], z: number) {
    const path: Pt2[] = [start];
    for (const [a, b, c, d] of arcs) {
      if (c === undefined) {
        path.push([a, b]);
        continue;
      }
      const [u, v] = path[path.length - 1];
      for (let j = 1; j <= 7; j++) {
        const t = j / 7,
          k = 1 - t;
        path.push([u * k * k + 2 * a * t * k + c * t * t, v * k * k + 2 * b * t * k + d * t * t]);
      }
    }
    p.prism(
      m,
      path.map(([u, v]) => [x + ((u - 130) * r) / 104, y - ((v - 148) * r) / 104]),
      z - 0.001,
      z,
    );
  }
  trace(
    ivory,
    [74, 158],
    [
      [83, 178, 119, 151],
      [115, 120],
      [108, 122],
      [106, 109],
      [127, 104],
      [135, 144],
      [137, 155, 148, 148],
      [154, 145, 152, 135],
      [165, 132],
      [168, 147],
      [191, 146, 188, 135],
      [187, 128, 169, 129],
      [151, 130, 148, 117],
      [144, 95, 188, 89],
      [191, 101],
      [160, 103, 164, 114],
      [165, 117, 181, 116],
      [201, 116, 203, 134],
      [205, 155, 157, 161],
      [155, 158],
      [137, 174, 126, 161],
      [114, 181, 85, 180],
      [58, 180, 54, 151],
      [50, 119, 80, 113],
      [102, 109, 104, 132],
      [106, 154, 74, 158],
    ],
    0.217,
  );
  trace(
    blue,
    [69, 147],
    [
      [68, 128, 82, 126],
      [90, 125, 89, 136],
      [87, 145, 69, 147],
    ],
    0.219,
  );
  trace(
    'food#acc844',
    [129, 70],
    [
      [127, 97, 111, 95],
      [99, 92, 106, 80],
      [111, 73, 129, 70],
    ],
    0.217,
  );
  const letters = new Part();
  letters.text(ivory, 'GREISSLER', 0, 0, 0.077, 0, 0, 6.7);
  const pos = letters.pos;
  for (let i = 0; i < pos.length; i += 3) {
    const u = pos[i] * 0.71,
      v = pos[i + 1];
    pos[i] = 0.975 * u - 0.222 * v;
    pos[i + 1] = 0.222 * u + 0.975 * v;
  }
  p.add(letters, x + 0.039, y - 0.157, 0.218);
}

// Seven repeats from jamb to frame. Within each half-tone square, diagonal
// bands cross the warp. At a distance the solid undercoat gives the mean.
function film(p: Part, centre: number) {
  const pitch = 0.068,
    bottom = 0.246;
  for (let i = 0; i < 7; i++)
    for (let j = 0; j < 42; j++) {
      const a = centre + (i - 3.5) * pitch,
        y = bottom + j * pitch;
      const tint = (i % 2) + (j % 2);
      p.flat([ivory, 'food#bcd5df', 'food#86b6ca'][tint], a, a + pitch, y, y + pitch, 0.119);
      if (tint !== 1) continue;
      p.detail(0.012, () => {
        for (let k = -4; k < 4; k++) {
          const line = (d: number): Pt2 => [a + pitch * Math.max(0, d), y + pitch * Math.max(0, -d)];
          const end = (d: number): Pt2 => [a + pitch * Math.min(1, 1 + d), y + pitch * Math.min(1, 1 - d)];
          const l = k / 4,
            r = l + 0.125;
          p.quad(ivory, [...line(l), 0.121], [...line(r), 0.121], [...end(r), 0.121], [...end(l), 0.121]);
        }
      });
    }
}

function plate(p: Part, x: number, y: number, r: number, cow: boolean) {
  p.arc(ivory, x, y, 0, r, 0.123, 0.149, 0, tau, 22);
  p.arc('food#e4e3da', x, y, r * 0.83, r, 0.149, 0.154, 0, tau, 22);
  const icon = new Part();
  if (cow) {
    icon.prism(
      'food#272420',
      [
        [-0.59, -0.32],
        [-0.41, 0.13],
        [-0.22, 0.12],
        [-0.18, 0.2],
        [0.42, 0.2],
        [0.52, 0.08],
        [0.44, -0.16],
        [0.54, -0.42],
        [0.44, -0.42],
        [0.26, -0.2],
        [0.21, -0.43],
        [0.15, -0.43],
        [0.16, -0.24],
        [-0.16, -0.21],
        [-0.21, -0.44],
        [-0.29, -0.44],
        [-0.3, -0.13],
        [-0.44, -0.33],
      ],
      0,
      0.009,
    );
    icon.text(blue, 'Milch', 0, 0.34, 0.19, 0.01, 0);
  } else {
    for (const t of [-1, 0, 1]) {
      icon.limb(blue, [0, -0.46, 0.012], [0.34 * t, 0.11 - 0.07 * Math.abs(t), 0.012], 0.017, 0.014);
      icon.arc(blue, 0.34 * t, 0.11 - 0.07 * Math.abs(t), 0, 0.108, 0, 0.012, 0, tau, 9);
    }
    icon.text(blue, 'Eis', 0, 0.33, 0.23, 0.01, 0);
  }
  p.add(icon, x, y, 0.151, 0, r);
}

function board(p: Part, x: number, side: number) {
  const names =
    side < 0
      ? [
          'Sauerkirsche',
          'Topfen-Rhabarber',
          'Haselnuss',
          'Edelbitter-Schokolade',
          'Apfel-Topfen',
          'Johannisbeere',
          'Erdbeere',
          'Himbeere',
          'Zwetschkenröster',
          'Marille',
        ]
      : [
          'Zotter Schokolade',
          'Vanille',
          'Butterkeks',
          'Graumohn',
          'Honig-Butterkeks',
          'Dinkel-Vanille',
          'Kürbiskernöl',
          'Zitronenmelisse',
          'Himbeere',
          'Erdbeere',
        ];
  for (const [lo, hi] of [
    [0.68, 0.815],
    [0.842, 1.374],
  ]) {
    p.box(ivory, x - 0.156, x + 0.156, lo, hi, 0.121, 0.136);
    p.box(blue, x - 0.146, x + 0.146, lo + 0.009, hi - 0.009, 0.136, 0.144);
  }
  const write = (s: string, y: number, h: number) => p.text(ivory, s, x, y, Math.min(h, 0.262 / textWidth(s, 1)), 0.146, 0);
  write('EIS-TAFEL', 1.308, 0.035);
  names.forEach((s, i) => write(s, 1.258 - i * 0.042, 0.024));
  write(side < 0 ? 'Kartenzahlung' : 'EIS-ZEIT', 0.751, 0.025);
  write(side < 0 ? 'bevorzugt!' : '11 - 20 Uhr', 0.708, 0.025);
}

export function eis14(p: Part) {
  const x = 25.45;
  const model = 1 + interiors.findIndex((shop) => shop.slug === 'eis-greissler');
  p.shop('sweets', x - 0.62, x + 0.62, 0.04, 3.01, 0.05, { model, empty: true, frame: ivory, arch: 0.62 });
  p.box(steel, x - 0.62, x + 0.62, 0, 0.04, 0, 0.16, true);
  for (const side of [-1, 1]) {
    const centre = x + side * 0.898,
      edge = x + side * 0.636;
    p.box(ivory, centre - 0.251, centre + 0.251, 0, 3.12, 0, 0.116);
    film(p, centre);
    p.box(ivory, edge - 0.024, edge + 0.024, 0, 2.39, 0.045, 0.144);
    p.box(ivory, centre - 0.249, centre + 0.249, 0.015, 0.243, 0.113, 0.149);
    p.box('food#dddcd6', centre - 0.19, centre + 0.19, 0.055, 0.202, 0.149, 0.154);
    p.box(ivory, centre - 0.182, centre + 0.182, 0.063, 0.194, 0.154, 0.158);
    const frame = x + side * 1.159;
    p.box(ivory, frame - 0.035, frame + 0.035, 0, 4.045, 0.01, 0.164);
    board(p, centre, side);
    for (const [dx, y, r] of [
      [0.079, 2.587, 0.067],
      [-0.06, 2.398, 0.086],
      [0.107, 2.157, 0.079],
      [-0.102, 1.974, 0.098],
      [0.087, 1.817, 0.083],
      [-0.058, 1.618, 0.069],
    ])
      plate(p, centre + side * dx, y + (side < 0 ? 0.046 : 0), r, y === 1.974 || y === 2.587);
    // Frameless leaves folded out beside the entrance, not across its arch.
    const glass = x + side * 0.594;
    p.quad('display#c1d8d7', [glass, 0.049, 0.065], [glass, 0.049, 0.631], [glass, 2.024, 0.631], [glass, 2.024, 0.065]);
    for (const z of [0.065, 0.631]) p.box('inox#92b4b4', glass - 0.006, glass + 0.006, 0.049, 2.024, z - 0.006, z + 0.006);
    for (const y of [0.06, 2.01]) p.box(steel, glass - 0.011, glass + 0.011, y - 0.014, y + 0.014, 0.054, 0.64);
    const pull = glass - side * 0.059;
    p.limb(steel, [pull, 0.26, 0.553], [pull, 1.83, 0.553], 0.012, 0.012, 10);
    for (const y of [0.34, 0.975, 1.744]) p.limb(steel, [glass, y, 0.553], [pull, y, 0.553], 0.011, 0.011);
  }
  p.arc(ivory, x, 2.39, 0.62, 0.664, 0.046, 0.142, 0, Math.PI, 24);
  for (let i = 0; i < 24; i++) {
    const a = (Math.PI * i) / 24,
      b = (Math.PI * (i + 1)) / 24;
    const l = x + 0.66 * Math.cos(b),
      r = x + 0.66 * Math.cos(a);
    p.quad('food#bad6df', [l, 2.39 + 0.66 * Math.sin(b), 0.115], [r, 2.39 + 0.66 * Math.sin(a), 0.115], [r, 3.12, 0.115], [l, 3.12, 0.115]);
  }
  p.box('food#e6e5df', x - 1.15, x + 1.15, 3.102, 4.05, 0, 0.126);
  p.flat('display#c6d7e2', x - 1.125, x + 1.125, 3.305, 3.977, 0.134);
  p.box(ivory, x - 1.194, x + 1.194, 3.975, 4.051, 0, 0.172);
  p.box(blue, x - 1.15, x + 1.15, 3.102, 3.314, 0.125, 0.172);
  for (const side of [-1, 1])
    p.limb(steel, [x - 0.554, 3.912, 0.16], [x - 0.554 + side * 0.051, 3.733, 0.177], 0.005, 0.005);
  badge(p, x - 0.554, 3.447);
}

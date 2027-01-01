import { Part, type Tint } from './neueBurg';
import { ROTUNDA } from './hofburgWays';
import type { Pt2 } from '../../types';

type P = [number, number, number];
const pi = Math.PI,
  step = pi / 4,
  R = ROTUNDA.r;
// The measured section has two shells and a lighting space between them.
// Styhler-Aydın & Hochreiner, figs 4–5, https://gesellschaft.bautechnikgeschichte.org/wp-content/uploads/2022/02/gbtg_band2_13__styhleraydin-hochreiner.pdf
// The inner crown is 35 m above the street (Beyond Arts, Michaelerkuppel).
// Proportions of the eight fields from Pymouss' Wien - Michaelertor Kuppel
// 20180511-01 and Falk2's I09 518 Michaelertrakt, Kuppel on Commons.
const spring = 16.5,
  rise = 35 - spring,
  crown = 0.17,
  foot = pi / 2;
const well = 0.84,
  rx = 0.237,
  ry = 0.155;
const polar = (t: number, r: number, y: number): P => [Math.sin(t) * r, y, Math.cos(t) * r];
const surface = (t: number, a: number, lift = 0): P => {
  const l = Math.hypot(rise * Math.sin(a), R * Math.cos(a));
  return polar(t, (R - (lift * rise) / l) * Math.sin(a), spring + (rise - (lift * R) / l) * Math.cos(a));
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** A raised bead. Two slopes with different normals meet on the crown. */
function bead(p: Part, m: Tint, at: (t: number, side: number) => P, n: number) {
  let a = at(0, -1),
    b = at(0, 0),
    c = at(0, 1);
  for (let i = 1; i <= n; i++) {
    const x = at(i / n, -1),
      y = at(i / n, 0),
      z = at(i / n, 1);
    p.quad(m, a, x, y, b, 0.36);
    p.quad(m, b, y, z, c, 1.04);
    a = x;
    b = y;
    c = z;
  }
}

/** One pierced sector. The last ring of the well and the first ring
 * of the plaster share every vertex, including the corners of the patch. */
function field(p: Part, t: number) {
  const at = (u: number, a: number, d = 0) => surface(t + u, a, d);
  const half = step / 2;
  const opening = (phi: number, k = 1): Pt2 => [rx * k * Math.cos(phi), well + ry * k * Math.sin(phi)];
  const rim = (phi: number, k = 1, d = 0) => at(...opening(phi, k), d);
  const bore = (phi: number, k: number, depth: number): P => {
    const [x, y, z] = rim(phi, k);
    return [x - 0.18 * depth * Math.sin(t), y + depth, z - 0.18 * depth * Math.cos(t)];
  };
  const N = 40;
  for (let i = 0; i < N; i++) {
    const edge = (j: number): Pt2 => {
      const f = (j % 10) / 10;
      switch (Math.floor(j / 10) % 4) {
        case 0:
          return [half, mix(crown, foot, f)];
        case 1:
          return [mix(half, -half, f), foot];
        case 2:
          return [-half, mix(foot, crown, f)];
        default:
          return [mix(-half, half, f), crown];
      }
    };
    const angle = (j: number) => (2 * pi * j) / N - pi / 4;
    const u = angle(i),
      v = angle(i + 1);
    const point = (j: number, k: number) => {
      const [a, b] = opening(angle(j)),
        [c, d] = edge(j);
      return at(mix(a, c, k), mix(b, d, k));
    };
    for (let j = 0; j < 9; j++) {
      const a = j / 9,
        b = (j + 1) / 9;
      p.quad('chalk', point(i, a), point(i + 1, a), point(i + 1, b), point(i, b));
    }
    // The wells go outward to a second grille and diffuse glazing in
    // the attic. The aperture facing the street remains completely open.
    const end = (phi: number) => bore(phi, 1, 2.32);
    p.quad('plaster', rim(u), end(u), end(v), rim(v), 0.98 - 0.097 * Math.sin(u));
    p.tri('blue', bore(0, 0, 2.32), end(v), end(u));
  }
  for (const [k, h] of [
    [1.03, 0.088],
    [1.105, 0.046],
  ])
    bead(p, 'white', (f, s) => rim(2 * pi * f, k + s * 0.026, h * (1 - Math.abs(s))), N);
  for (let i = 0; i < 8; i++) {
    const a = (i * pi) / 4;
    p.limb('gold', bore(0, 0, 2.26), bore(a, 0.99, 2.26), 0.019, 0.023, 4);
    p.limb('gold', bore(a, 0.63, 2.26), bore(a + pi / 4, 0.63, 2.26), 0.023, 0.023, 4);
  }

  // Recessed spandrels bow in at the fan and at both ends of the eye.
  const panel = (side: number, f: number, d: number): Pt2 => {
    const a = side === 1 ? 1.432 : 0.205;
    return [mix(0.256, 0.29, f) - 0.018 * Math.sin(pi * f) + d, mix(well + side * 0.119, a, f)];
  };
  for (const side of [-1, 1]) {
    for (const [w, d] of [
      [0.009, 0.095],
      [0.003, 0.064],
    ]) {
      const inset = w < 0.005 ? 0.017 : 0;
      for (const hand of [-1, 1])
        bead(
          p,
          'putty',
          (f, k) => {
            const [u, a] = panel(side, f, w * k - inset);
            return at(hand * u, a, d - 0.047 * Math.abs(k));
          },
          16,
        );
      bead(
        p,
        'putty',
        (f, k) =>
          at(
            (0.29 - inset) * (2 * f - 1),
            (side > 0 ? 1.432 - 0.036 * Math.sin(pi * f) : 0.205) + side * (0.5 * w * k - 0.53 * inset),
            d - 0.047 * Math.abs(k),
          ),
        16,
      );
      bead(
        p,
        'trim',
        (f, k) =>
          at(
            (0.256 - inset) * (2 * f - 1),
            well + side * (0.119 + 0.083 * Math.sin(pi * f) + 0.56 * (w * k + inset)),
            d - 0.047 * Math.abs(k),
          ),
        18,
      );
    }
  }
  // Folded sprays, in the haunches and in the narrow spaces at the crown.
  const sprig = (u: number, a: number, width: number, height: number, hand: number) => {
    const pt = (x: number, y: number, d: number) => at(u + hand * x * width, a + y * height, d);
    for (const sign of [-1, 1])
      for (let k = 0; k < 4; k++) {
        const f = k / 4;
        const root = pt(0, 0.76 * f, 0.055),
          tip = pt(sign * (1 - f), 0.38 + 0.74 * f, 0.063);
        const ridge = (s: number) => pt(sign * (0.56 - 0.45 * f + 0.095 * s), 0.36 + 0.63 * f - 0.12 * s, 0.158 - 0.085 * Math.abs(s));
        p.quad('trim', root, ridge(-1), tip, ridge(0), 0.38);
        p.quad('chalk', root, ridge(0), tip, ridge(1));
      }
  };
  for (const hand of [-1, 1]) {
    sprig(hand * 0.222, 1.392, 0.041, -0.055, hand);
    sprig(hand * 0.183, 1.021, 0.034, 0.044, hand);
    for (let j = 0; j < 4; j++) sprig(hand * (0.07 + j * 0.025), 0.266 + j * 0.069, 0.062, 0.083, hand);
  }
  sprig(0, 1.381, 0.039, -0.047, 1);
  // Rosette band. Actual folded petals stand above the recessed centres.
  for (const s of [-1, 1])
    bead(p, 'putty', (f, k) => at(half + 0.085 * s + 0.007 * k, mix(crown, foot, f), 0.107 - 0.068 * Math.abs(k)), 19);
  for (let i = 0; i < 15; i++) {
    const f = (i + 0.5) / 15,
      a = mix(crown + 0.01, foot - 0.01, f * f * 0.44 + f * 0.56);
    const w = 0.071,
      h = (0.56 + 0.88 * f) * 0.046;
    bead(
      p,
      'shade',
      (u, s) => at(half + (w + 0.007 * s) * Math.cos(u * 2 * pi), a - (h + 0.005 * s) * Math.sin(u * 2 * pi), 0.129 - 0.074 * Math.abs(s)),
      20,
    );
    const boss = at(half, a, 0.188);
    const petal = (j: number, r: number, d: number) => at(half + w * r * Math.cos((pi * j) / 4), a + h * r * Math.sin((pi * j) / 4), d);
    for (let k = 0; k < 8; k++) {
      const tip = petal(k, 0.88, 0.082),
        l = petal(k - 0.48, 0.62, 0.064),
        r = petal(k + 0.48, 0.62, 0.064);
      const fold = petal(k, 0.46, 0.165),
        base = petal(k, 0.22, 0.114);
      p.quad('creamShade', l, base, fold, tip, 0.65);
      p.quad('chalk', tip, fold, base, r);
      p.tri('white', boss, base, petal(k + 1, 0.22, 0.114));
      p.tri('putty', l, tip, petal(k - 0.5, 0.97, 0.042), 0.52);
      p.tri('putty', r, petal(k + 0.5, 0.97, 0.042), tip, 0.52);
    }
  }
  // Pendant cartouche and paired curls under the eye. Use the same
  // meridian and normal as the wall, so the leaf tips lie on the plaster.
  const crest = (x: number, y: number, d: number) => at(x * 0.172, 1.142 + y * 0.112, d);
  bead(
    p,
    'shade',
    (f, k) => crest((0.37 + k * 0.043) * Math.cos(f * 2 * pi), (0.52 + k * 0.04) * Math.sin(f * 2 * pi), 0.18 - 0.114 * Math.abs(k)),
    20,
  );
  for (const side of [-1, 1]) {
    bead(
      p,
      'trim',
      (f, k) => {
        const angle = f * pi * 2.6,
          rad = 0.39 - 0.327 * f + k * 0.043;
        return crest(side * (0.71 - rad * Math.cos(angle)), rad * Math.sin(angle) - 0.18, 0.163 - 0.083 * Math.abs(k));
      },
      20,
    );
    for (let j = 0; j < 6; j++) {
      const l = j / 5;
      const bud = crest(side * 0.18, 0.53, 0.089),
        tip = crest(side * (0.1 + 1.37 * l), 1.05 - 1.67 * l, 0.055);
      const mid = (k: number) => crest(side * (0.12 + 0.8 * l + 0.098 * k), 0.94 - 1.33 * l + 0.053 * k, 0.202 - 0.132 * Math.abs(k));
      p.quad('putty', bud, mid(-1), tip, mid(0), 0.69);
      p.quad('white', bud, mid(0), tip, mid(1));
    }
  }
  for (let k = -2; k <= 2; k++) sprig(k * 0.051, 1.166 - 0.032 * Math.abs(k), 0.045, 0.091 - 0.019 * Math.abs(k), 1);
  // Palmette finial and reverse scrolls on the stem of the cartouche.
  for (const side of [-1, 1]) {
    bead(
      p,
      'shade',
      (f, k) => {
        const angle = f * pi * 2.7,
          rad = 0.35 - 0.287 * f + k * 0.047;
        return crest(side * (0.37 - rad * Math.cos(angle)), 0.94 + rad * Math.sin(angle), 0.197 - 0.088 * Math.abs(k));
      },
      22,
    );
    for (let k = 0; k < 3; k++) sprig(side * (0.09 + 0.039 * k), 1.172 - 0.039 * k, 0.048, 0.086, side);
  }
  bead(p, 'trim', (f, k) => crest(0.041 * k, 0.4 + 1.31 * f, 0.202 - 0.092 * Math.abs(k)), 7);
  sprig(0, 1.329, 0.057, -0.061, 1);
  // Scallop lunettes at the foot.
  const shell = (a: number, r: number, d: number) => at(0.294 * r * Math.cos(a), foot - 0.008 - 0.147 * r * Math.sin(a), d);
  for (const radius of [0.91, 1]) bead(p, 'shade', (f, k) => shell(pi * f, radius + k * 0.032, 0.156 - 0.078 * Math.abs(k)), 32);
  for (const radius of [0.17, 0.25, 0.35, 0.46, 0.58, 0.71, 0.83])
    bead(p, 'putty', (f, k) => shell(pi * f, radius + k * 0.012, 0.128 - 0.069 * Math.abs(k)), 24);
  // Round the ribs into one fluted fan. The old two-tone beads gave
  // opposite highlights on either side of the middle of the fan.
  const flutes = 35,
    n = flutes * 4;
  const fold = (i: number, r: number) => {
    const a = (pi * i) / n,
      phase = (i * pi) / 2;
    const v = foot - 0.008 - 0.147 * r * Math.sin(a),
      u = t + 0.294 * r * Math.cos(a);
    const slope = 0.36 * Math.sin(phase),
      radial = rise * Math.sin(v);
    const length = Math.hypot(radial, R * Math.cos(v));
    const normal: P = [
      (-Math.sin(u) * radial) / length + slope * Math.sin(a) * Math.cos(u),
      (-R * Math.cos(v)) / length - slope * Math.cos(a),
      (-Math.cos(u) * radial) / length - slope * Math.sin(a) * Math.sin(u),
    ];
    return { pt: shell(a, r, 0.071 + 0.029 * Math.cos(phase)), normal };
  };
  for (let i = 0; i < n; i++)
    for (let j = 0; j < 3; j++) {
      const r = 0.106 + j * 0.27;
      const a = fold(i, r),
        b = fold(i + 1, r),
        c = fold(i + 1, r + 0.27),
        d = fold(i, r + 0.27);
      const tint = i % 4 === 1 || i % 4 === 2 ? 'sand' : 'chalk';
      p.soft(tint, a.pt, b.pt, c.pt, a.normal, b.normal, c.normal);
      p.soft(tint, a.pt, c.pt, d.pt, a.normal, c.normal, d.normal);
    }
}

export function cupola(p: Part, front: number) {
  for (let i = 0; i < 8; i++) field(p, front + i * step);
  const y = spring + rise * Math.cos(crown),
    r = R * Math.sin(crown);
  for (let i = 0; i < 80; i++) {
    const t = (i * pi) / 40,
      b = t + pi / 40;
    p.quad('trim', polar(t, r, y), polar(t, r, y + 0.46), polar(b, r, y + 0.46), polar(b, r, y));
    p.tri('dark', [0, y + 1, 0], polar(b, r, y + 0.46), polar(t, r, y + 0.46), 0.46);
  }
  bead(p, 'white', (u, s) => surface(u * pi * 2, crown + 0.012 - 0.011 * s, 0.15 - 0.12 * Math.abs(s)), 80);
  // Eight C scrolls of the dark wrought grille.
  for (let i = 0; i < 8; i++) {
    const t = i * step;
    p.limb('iron', [0, y + 0.2, 0], polar(t, r, y + 0.2), 0.027, 0.025, 5);
    for (const sign of [-1, 1]) {
      const pt = (j: number) => {
        const a = (j * 2 * pi * 1.25) / 15,
          d = 0.29 * (1 - (0.81 * j) / 15);
        const [x, , z] = polar(t, 0.88 + d * Math.sin(a), y);
        const [u, , v] = polar(t + pi / 2, sign * (0.29 - d * Math.cos(a)), y);
        return [x + u, y + 0.18, z + v] as P;
      };
      for (let j = 0; j < 15; j++) p.limb('sash', pt(j), pt(j + 1), 0.024, 0.022, 4);
    }
  }
}

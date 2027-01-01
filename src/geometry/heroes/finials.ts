import type { Kit, Tint, V2, V3 } from './churchKit';

// Reference photographs and licences in reference/streets/peterskirche/credits.json.
// Praefcke, außen 01 (choir), Ledl, Rückseite (lantern), Clocher Peterskirche Vienne (towers).
const GOLD = 'gilt:#ffcf57', EDGE = 'gilt:#ffde81', OLD = 'gilt:#be822f', OXIDE = '#548474';

/** Two spun hemispheres, rolled joint and the two sockets. */
export function orb(k: Kit, t: Tint, y: number, r: number, close: boolean) {
  const n = close ? (r > 0.2 ? 32 : 20) : 10;
  k.ball(t, [0, y, 0], r, n);
  if (!close) return;
  const lip = (p: V2[]) => k.lathe(t, p.map(([a, b]): V2 => [a * r, y + b * r]), 0, 0, n);
  lip([[0.99, -0.05], [1.016, -0.038], [1.019, -0.017], [1.008, 0], [1.014, 0.019], [1, 0.033], [0.99, 0.036]]);
  for (const s of [-1, 1]) {
    const p: V2[] = [[0.32, 0.93], [0.33, 0.96], [0.31, 0.99], [0.25, 1], [0.22, 1.06], [0.23, 1.09], [0.2, 1.12], [0.065, 1.12]];
    lip(s > 0 ? p : p.reverse().map(([a, b]) => [a, -b]));
  }
}

/** Folded cruciform case. A single outline avoids two coplanar bars at the crossing. */
export function roofCross(k: Kit, t: Tint, ball: Tint, h: number, r: number, end: 'latin' | 'double' | 'trefoil' | 'flared' | 'iron', centre = r) {
  const gold = t.startsWith('gilt:');
  const rim = gold ? EDGE : t;
  const w = h * (end === 'double' ? 0.019 : end === 'iron' ? 0.014 : 0.022);
  const foot = centre + r * 0.94;
  const bars = end === 'double' ? [[0.52, 0.267], [0.78, 0.172]] : [[end === 'flared' ? 0.75 : 0.7, end === 'trefoil' ? 0.17 : 0.21]];
  k.crown((close) => {
    if (r) orb(k, ball, centre, r, close);
    const line: V2[] = [[w, foot]];
    for (const [u, v] of bars) {
      const a = u * h, b = v * h;
      line.push([w, a - w], [b - w, a - w], [b, a - w * 1.25], [b, a + w * 1.25], [b - w, a + w], [w, a + w]);
    }
    line.push([w, h - w], [w * 1.28, h]);
    const outline: V2[] = [...line, ...line.reverse().map(([x, y]): V2 => [-x, y])];
    k.slab(t, outline, -w * 0.63, w * 0.63, true);
    const tip = (x: number, y: number, dx: number, dy: number) => {
      if (end === 'double') k.ball(t, [x, y, 0], w * 2.14, close ? 16 : 8);
      if (end === 'trefoil') for (const s of [-1, 0, 1])
        k.ball(t, [x + w * (s * dy + (s ? 0 : dx)), y + w * (s * dx + (s ? 0 : dy)), 0], [w * 1.05, w * 1.05, w * 0.74], close ? 12 : 6);
    };
    tip(0, h, 0, 1);
    for (const [u, v] of bars) for (const s of [-1, 1]) tip(s * v * h, u * h, s, 0);
    if (!close) return;
    k.lathe(t, [[1.8, 0], [1.85, 0.6], [1.2, 1.3], [1.14, 2.5], [1.48, 2.8], [1.4, 3.1], [0.9, 3.2]].map(([a, b]): V2 => [a * w, foot + b * w]), 0, 0, 16);
    for (let i = 0; i < outline.length; i++) {
      const a = outline[i], b = outline[(i + 1) % outline.length];
      for (const s of [-1, 1]) k.limb(rim, [...a, s * w * 0.59], [...b, s * w * 0.59], w * 0.145, w * 0.145, 6);
    }
    for (const [u, v] of bars) {
      for (const s of [-1, 1]) k.ball(rim, [0, u * h, s * w * 0.61], [0.83 * w, 0.83 * w, 0.38 * w], 12);
      if (end === 'iron') for (const s of [-1, 1]) for (const q of [-1, 1]) {
        const radius = h * 0.057;
        const pt = (i: number): V3 => {
          const a = i * Math.PI / 8, d = radius * (1 - i / 22);
          return [s * (w + radius - d * Math.cos(a)), u * h + q * (w + radius - d * Math.sin(a)), 0];
        };
        for (let j = 0; j < 15; j++) k.limb(t, pt(j), pt(j + 1), 0.32 * w, 0.32 * w, 5);
      }
    }
    if (end === 'flared' || end === 'trefoil') k.limb(OLD, [0, h, 0], [0, h + 0.13, 0], 0.011, 0.003, 8);
  });
}

/** A curved, die-struck leaf. The two faces meet at a rolled edge. */
function feather(k: Kit, t: Tint, a: V3, b: V3, c: V3, w: number, depth: number, close: boolean) {
  const n = close ? 12 : 6, sides = close ? 10 : 6;
  const at = (j: number, i: number): V3 => {
    const u = j / n, v = 1 - u, angle = i * 2 * Math.PI / sides;
    const dx = v * (b[0] - a[0]) + u * (c[0] - b[0]), dy = v * (b[1] - a[1]) + u * (c[1] - b[1]);
    const f = Math.sqrt(4 * u * v) * (1.22 - 0.68 * u);
    const r = w * f * Math.cos(angle) / (Math.hypot(dx, dy) || 1);
    const p = (i: number) => v * v * a[i] + 2 * u * v * b[i] + u * u * c[i];
    return [p(0) - r * dy, p(1) + r * dx, p(2) + f * depth * Math.sin(angle)];
  };
  k.smooth(() => {
    for (let j = 0; j < n; j++) for (let i = 0; i < sides; i++) {
      if (j) k.tri(t, at(j, i), at(j, i + 1), at(j + 1, i + 1));
      if (j + 1 < n) k.tri(t, at(j, i), at(j + 1, i + 1), at(j + 1, i));
    }
  }, 66);
  // The flange is where the two chased halves are soldered together.
  // Follow the die edge itself so the bead does not part from the breast.
  if (close && w > 0.075) for (const i of [0, sides / 2]) {
    for (let j = 0; j < n; j++) k.limb(OLD, at(j, i), at(j + 1, i), 0.004, 0.004, 5);
  }
}

/** Profile measured on the 3840 px rear view (112 px from tail to bill).
 * Unlike the dome the choir has a short spindle and the spike is above the head. */
export function weathercock(k: Kit) {
  k.crown((close) => {
    const n = close ? 32 : 12;
    k.lathe(OXIDE, [[0.27, -0.24], [0.27, 0.015], [0.25, 0.038], [0.22, 0.044], [0.112, 0.093], [0.09, 0.17], [0.07, 0.21]], 0, 0, n);
    k.lathe(OLD, [[0.084, 0.12], [0.093, 0.14], [0.063, 0.2], [0.037, 0.22], [0.035, 0.99], [0, 1]], 0, 0, n);
    orb(k, GOLD, 0.39, 0.247, close);
    k.lathe(GOLD, [[0.042, 0.69], [0.068, 0.715], [0.077, 0.75], [0.102, 0.765], [0.106, 0.788], [0.072, 0.8], [0.05, 0.84], [0.048, 0.96]], 0, 0, n);
    if (close) {
      k.lathe('#493d29', [[0.048, 0.671], [0.048, 0.692], [0.034, 0.698]], 0, 0, 16);
      k.ring(8, 0.22, () => {
        k.ball('#709988', [0, 0.045, 0], 0.014, 8);
        k.limb('#427463', [0, 0.049, 0], [0, 0.101, -0.11], 0.005, 0.004);
      });
      k.lathe('#6b9985', [[0.268, -0.008], [0.276, 0.001], [0.276, 0.014], [0.264, 0.023]], 0, 0, n);
      k.ring(6, 0.068, () => k.ball(EDGE, [0, 0.747, 0], 0.012, 8));
    }
    const leaf = (a: V3, b: V3, c: V3, w: number, d: number, t = GOLD) => feather(k, t, a, b, c, w, d, close);
    // Back, breast and the raised hackle
    leaf([-0.398, 1.103, 0], [0.23, 0.842, 0], [0.273, 1.154, 0], 0.144, 0.078);
    leaf([0.188, 0.968, 0], [0.118, 1.22, 0], [0.252, 1.405, 0], 0.087, 0.056);
    k.ball(GOLD, [0.231, 1.358, 0], [0.083, 0.078, 0.049], close ? 20 : 10);
    // Sickle feathers: three overlapping arcs, the tips bending down.
    for (let i = 0; i < 4; i++) {
      const x = -0.729 + i * 0.096, y = 1.337 - i * 0.078;
      leaf([-0.17 - i * 0.025, 1.025, i * 0.003], [-0.41, 1.666 - i * 0.077, 0], [x, y, 0], 0.067 - i * 0.005, 0.023, i % 2 ? GOLD : EDGE);
      leaf([x + 0.165, y + 0.08, 0], [x - 0.029, y + 0.05, 0], [x, y - 0.098, 0], 0.045, 0.018);
    }
    for (const s of [-1, 1]) {
      leaf([0.139, 1.071, s * 0.047], [-0.026, 1.15, s * 0.091], [-0.352, 1.048, s * 0.016], 0.083, 0.028);
      k.ball(OLD, [0.267, 1.25, s * 0.017], [0.032, 0.058, 0.019], close ? 12 : 6);
      if (!close) continue;
      k.ball(EDGE, [0.252, 1.364, s * 0.046], [0.024, 0.024, 0.01], 14);
      k.ball('#392f20', [0.253, 1.365, s * 0.055], [0.011, 0.011, 0.006], 10);
      for (let i = 0; i < 5; i++) {
        leaf([0.105, 1.109 - i * 0.019, 0.074 * s], [-0.07, 1.171 - i * 0.037, 0.119 * s], [-0.347 + i * 0.037, 1.092 - i * 0.029, 0.033 * s], 0.021, 0.01, i % 2 ? GOLD : EDGE);
        leaf([0.196, 1.337, 0.033 * s], [0.137 + i * 0.022, 1.23, 0.058 * s], [0.074 + i * 0.046, 1.111, 0.035 * s], 0.021, 0.012, i % 2 ? GOLD : EDGE);
      }
      for (const [x, y, z] of [[0.087, 1.088, 0.091], [-0.05, 1.121, 0.096], [-0.171, 1.119, 0.081]]) k.ball(OLD, [x, y, s * z], 0.009, 8);
    }
    leaf([0.265, 1.35, 0], [0.349, 1.36, 0], [0.392, 1.299, 0], 0.027, 0.021, EDGE);
    leaf([0.269, 1.315, 0], [0.314, 1.296, 0], [0.368, 1.296, 0], 0.014, 0.014, OLD);
    for (let i = 0; i < 5; i++) leaf([0.174 + i * 0.027, 1.385, 0], [0.164 + i * 0.029, 1.447, 0], [0.13 + i * 0.036, 1.454 + 0.035 * Math.sin(i * 0.78), 0], 0.026, 0.014);
    k.limb(OLD, [0.249, 1.405, 0], [0.249, 1.665, 0], 0.011, 0.002, 8);
  });
}

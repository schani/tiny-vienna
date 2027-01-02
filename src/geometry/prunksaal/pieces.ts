import { type Opening, outline, type Tint, type V2, type V3 } from '../heroes/churchKit';
import { BROWN, GOLD, type HallKit, ROSE, WALNUT, WALNUT_DARK, WALNUT_LIGHT } from './kit';

/** Carved, turned and gilt work that returns all over the hall. Every piece is drawn at the origin of its frame, looking toward +z. */

const TAU = Math.PI * 2;
const mix = (a: number, b: number, f: number) => a + (b - a) * f;
/** curve through points, for lines that swing */
export function swing(p: V3[], n = 8): V3[] {
  const out: V3[] = [], at = (i: number) => p[Math.max(0, Math.min(p.length - 1, i))];
  for (let i = 0; i + 1 < p.length; i++) for (let j = 0; j < n; j++) {
    const f = j / n, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    out.push([0, 1, 2].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * f + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * f * f + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * f ** 3)) as V3);
  }
  out.push(p[p.length - 1]);
  return out;
}
/** band along a line that gets thinner or thicker, round in section */
export function stem(k: HallKit, t: Tint, line: V3[], r: (u: number) => number, seg = 7) {
  const n = line.length - 1;
  for (let i = 0; i < n; i++) k.limb(t, line[i], line[i + 1], r(i / n), r((i + 1) / n), seg);
}
/** spiral of `turns` in the x, y plane, from its rim inward; `s` 1: winding clockwise as seen from the front */
export const spiral = (x: number, y: number, r: number, turns: number, from: number, s: number, n = 26, z = 0): V3[] => Array.from({ length: n + 1 }, (_, i): V3 => { const u = i / n, a = from - s * u * turns * TAU, R = r * (1 - 0.82 * u ** 0.85); return [x + Math.cos(a) * R, y + Math.sin(a) * R, z]; });

/** Acanthus leaf w wide, h tall, its foot at the origin, its tip rolled over `out` before the ground. Five pairs of lobes, a rib in the middle; hollow behind. */
export function acanthus(k: HallKit, t: Tint, w: number, h: number, out: number, fine = 1) {
  const n = Math.max(6, 2 * Math.round(5 * fine)), m = Math.max(7, Math.round(14 * fine));
  // the spine of the leaf: up, then over
  const spine = (v: number): [number, number] => {
    const roll = 0.72;
    if (v < roll) { const f = v / roll; return [h * 0.86 * f + h * 0.05 * f * f, out * 0.45 * f ** 2.2]; }
    const a = ((v - roll) / (1 - roll)) * 3.5, r = out * 0.36;
    return [h * 0.91 + r * 1.0 * Math.sin(a), out * 0.45 + r * (1 - Math.cos(a)) * 1.05];
  };
  const side = (v: number) => (w / 2) * (0.5 + 0.62 * Math.sin(Math.PI * Math.min(1, v * 0.86 + 0.08)) ** 0.8) * (v > 0.8 ? 1 - ((v - 0.8) / 0.2) ** 2 * 0.72 : 1) * (0.8 + 0.24 * Math.abs(Math.sin(v * Math.PI * 5.0)) ** 0.7);
  const p = (back: number) => (i: number, j: number): V3 => {
    const u = (i / n) * 2 - 1, v = j / m, [y, z] = spine(v), [y1, z1] = spine(Math.min(1, v + 0.01)), [y0, z0] = spine(Math.max(0, v - 0.01)), l = Math.hypot(y1 - y0, z1 - z0) || 1, s = side(v);
    const lobes = 0.055 * w * Math.cos(u * Math.PI * 2.5) * (0.4 + 0.6 * v), rib = 0.10 * w * Math.max(0, 1 - Math.abs(u) * 7), cup = -0.16 * w * u * u * (1 - 0.5 * v), d = 0.02 * w + lobes + rib + cup - back;
    return [u * s, y - Math.abs(u) * h * 0.07 * v - ((z1 - z0) / l) * d, z + ((y1 - y0) / l) * d];
  };
  k.net(t, n, m, p(0));
  k.net(t, n, m, p(0.035 * w), true);
}
/** long narrow leaf along a line, w wide in its middle, creased, bent forward by `fat` */
export function blade(k: HallKit, t: Tint, line: V3[], w: number, fat = w * 0.4) {
  const n = line.length - 1;
  const nor = line.map((_, i): V2 => { const [a, b] = [line[Math.max(0, i - 1)], line[Math.min(n, i + 1)]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; });
  for (const back of [0, 1]) k.net(t, 6, n, (i, j) => { const u = (i / 6) * 2 - 1, v = j / n, s = (w / 2) * Math.sin(Math.PI * (0.1 + 0.88 * v)) ** 0.7, [x, y, z] = line[j]; return [x + nor[j][0] * u * s, y + nor[j][1] * u * s, z + fat * (1 - u * u) * Math.sin(Math.PI * (0.1 + 0.88 * v)) + 0.12 * w * Math.cos(u * Math.PI * 2) - back * 0.06 * w]; }, back > 0);
}
/** husks and berries hanging in a string from the origin, `long` metres, getting smaller; `at(u)` is where, u from 0 to 1 */
export function husks(k: HallKit, t: Tint, long: number, w: number, at: (u: number) => { p: V3; tilt: number } = (u) => ({ p: [0, -u * long, 0], tilt: 0 })) {
  const n = Math.max(3, Math.round(long / (w * 0.95)));
  for (let i = 0; i < n; i++) {
    const u = (i + 0.2) / n, { p, tilt } = at(u), s = w * mix(1, 0.62, u);
    k.at(p[0], p[1], p[2], 0, () => {
      for (const e of [-1, 0, 1]) lean(k, tilt, () => petal(k, t, e * 0.55, s * 0.5, s * (e ? 0.9 : 1.15), s * 0.28));
      lean(k, tilt, () => k.ball(t, [0, -s * 0.12, s * 0.2], s * 0.17, 7));
    });
  }
}
/** draws in a frame leaning forward about x */
function lean(k: HallKit, a: number, draw: () => void) {
  if (Math.abs(a) < 0.01) return draw();
  const [c, s] = [Math.cos(a), Math.sin(a)];
  k.bent(([x, y, z]) => [x, y * c + z * s, z * c - y * s], 10, draw);
}
/** pointed petal hanging down from the origin, turned by `a` */
export function petal(k: HallKit, t: Tint, a: number, w: number, h: number, fat: number) {
  const n = 4, m = 6, [c, s] = [Math.cos(a), Math.sin(a)];
  k.net(t, n, m, (i, j) => {
    const u = (i / n) * 2 - 1, v = j / m, b = (w / 2) * Math.sin(Math.PI * Math.min(1, v * 0.92 + 0.08)) ** 0.75, x = u * b, y = -v * h;
    return [x * c - y * s, x * s + y * c, fat * (1 - u * u) * Math.sin(Math.PI * Math.min(1, 0.15 + v * 0.85)) + 0.002];
  }, true);
}
/** open flower of `n` petals, r wide from its middle */
export function rosette(k: HallKit, t: Tint, r: number, n = 6, d = r * 0.35) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    k.net(t, 4, 5, (p, q) => {
      const u = (p / 4) * 2 - 1, v = q / 5, b = r * 0.5 * Math.sin(Math.PI * (0.12 + v * 0.8)) ** 0.8, x = u * b, y = v * r;
      return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), d * (0.35 + 0.65 * Math.sin(v * 2.4)) - d * 0.45 * u * u + d * 0.12 * Math.cos(u * Math.PI)];
    });
  }
  k.ball(t, [0, 0, d * 0.7], [r * 0.24, r * 0.24, d * 0.45], 9);
}
/** scallop shell of radius r, its hinge at the origin, opening upward */
export function shell(k: HallKit, t: Tint, r: number, d: number, ribs = 9) {
  k.net(t, ribs * 4, 8, (i, j) => { const u = i / (ribs * 4), v = j / 8, a = mix(-0.35, Math.PI + 0.35, 1 - u), R = r * (0.12 + 0.88 * v) * (1 + 0.05 * Math.abs(Math.cos(u * Math.PI * ribs)) * v); return [Math.cos(a) * R, Math.sin(a) * R, d * (Math.sin(v * 2.2) * 0.8 + 0.28 * v * Math.abs(Math.cos(u * Math.PI * ribs))) ]; });
}

/** Corinthian capital h high on a shaft of radius r, or on a pier `sq` = half its widths; its foot at y = 0. Two rows of leaves, a scroll under every corner of the hollowed abacus, a flower between. */
export function capital(k: HallKit, r: number, h: number, sq?: V2, t: Tint = GOLD, fine = 1) {
  const ab = h * 0.13, bell = h - ab, w = (sq ? Math.max(...sq) : r), A = (sq ? 1.0 : 1.12) * w * 1.36;
  const [hx, hz] = sq ?? [r, r];
  if (sq) k.mould(t, [[-hx, hz], [hx, hz], [hx, -hz], [-hx, -hz]], [[-0.02, 0], [0.02, 0.02], [0, 0.05], [0, bell * 0.6], [w * 0.1, bell * 0.86], [w * 0.2, bell]], true);
  else k.lathe(t, [[r * 0.94, 0], [r * 1.05, 0.015], [r * 1.05, 0.045], [r * 0.92, 0.06], [r * 0.92, bell * 0.55], [r * 1.04, bell * 0.84], [r * 1.2, bell]], 0, 0, 24);
  const put = (n: number, turn: number, draw: () => void) => {
    if (!sq) return k.ring(n, r * 0.93, draw, turn);
    // along the faces of a pier: three below, two and the corners above
    for (let s = 0; s < 4; s++) k.at(0, 0, 0, (s * Math.PI) / 2, () => {
      const [a, b] = s % 2 ? [hz, hx] : [hx, hz], m = turn ? 2 : 3;
      for (let i = 0; i < m; i++) k.at(turn ? (i - 0.5) * a : (i - 1) * a * 0.68, 0, b, 0, draw);
      k.at(a * 0.97, 0, b * 0.97, Math.PI / 4, draw);
    });
  };
  put(8, 0, () => acanthus(k, t, w * 0.72, bell * 0.46, w * 0.36, fine));
  put(8, Math.PI / 8, () => k.at(0, bell * 0.02, 0, 0, () => acanthus(k, t, w * 0.68, bell * 0.72, w * 0.42, fine)));
  // scrolls: a pair to every corner, stems out of the leaves
  const vr = h * 0.135, cy = bell - vr * 1.05;
  for (const [ex, ez] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    const cx = ex * hx * 1.12, cz = ez * hz * 1.12, a = Math.atan2(ex, ez);
    k.at(cx, 0, cz, a - Math.PI / 2, () => {
      const line = [...swing([[-w * 0.62, bell * 0.48, 0], [-w * 0.42, bell * 0.7, 0], [-w * 0.1, bell * 0.92, 0], [vr * 0.35, cy + vr * 0.98, 0]], 5), ...spiral(vr * 0.35, cy, vr, 2, Math.PI / 2, 1, 26).slice(1)];
      for (const z of [-1, 1]) stem(k, t, line.map(([x, y]) => [x, y, z * w * 0.075 * (1 - 0.2 * Math.max(0, x))]), (u) => mix(h * 0.02, h * 0.024, Math.sin(u * 3)));
      k.arc(t, vr * 0.35, cy, 0, vr * 0.92, -w * 0.07, w * 0.07, 0, TAU, 20);
      for (const z of [-1, 1]) k.ball(t, [vr * 0.35, cy, z * w * 0.085], [vr * 0.22, vr * 0.22, vr * 0.16], 9);
      acanthus(k, t, w * 0.2, bell * 0.3, w * 0.14, 0.6);
    });
  }
  // small scrolls meeting under the flower
  for (let s = 0; s < 4; s++) k.at(0, 0, 0, (s * Math.PI) / 2, () => {
    const z = (s % 2 ? hx : hz) * 1.04;
    for (const e of [-1, 1]) stem(k, t, [...swing([[e * w * 0.5, bell * 0.5, z], [e * w * 0.42, bell * 0.72, z + 0.02], [e * w * 0.22, bell * 0.93, z + 0.03]], 4), ...spiral(e * w * 0.2, bell * 0.84, h * 0.075, 1.4, Math.PI / 2, -e, 14, z + 0.03)], () => h * 0.014, 6);
  });
  // abacus: its sides hollowed, its corners cut
  const face = (d: number): V2[] => { const [X, Z] = [hx * 1.38 + d, hz * 1.38 + d], c = w * 0.10; const p: V2[] = []; for (let s = 0; s < 4; s++) { const [a, b] = s % 2 ? [Z, X] : [X, Z], turn = ([x, z]: V2): V2 => (s === 0 ? [x, z] : s === 1 ? [z, -x] : s === 2 ? [-x, -z] : [-z, x]); for (let i = 0; i <= 10; i++) { const u = (i / 10) * 2 - 1; p.push(turn([u * (a - c), b - w * 0.24 * (1 - u * u)])); } } return p; };
  k.mould(t, face(0), [[-w * 0.5, bell], [-0.01, bell], [0, bell + ab * 0.3], [0.01, bell + ab * 0.36], [0.012, bell + ab * 0.5], [w * 0.055, bell + ab * 0.86], [w * 0.055, h], [-w * 0.9, h]], true);
  for (let s = 0; s < 4; s++) k.at(0, bell + ab * 0.35, 0, (s * Math.PI) / 2, () => k.at(0, 0, (s % 2 ? hx : hz) * 1.38 - w * 0.2, 0, () => { rosette(k, t, h * 0.085, 6); acanthus(k, t, h * 0.07, h * 0.12, h * 0.05, 0.6); }));
  void A;
}

/** Capital of the walnut pillars under the gallery, half its foot's width b, h high: on a dark ground one leaf before the middle of each face and one round each corner, a broad strap curling out of them into a scroll under each corner of the hollowed abacus. After "ÖNB 28". */
export function broadCapital(k: HallKit, b: number, h: number) {
  const t = GOLD, D: Tint = 'wood:#33251a', plate = h * 0.07, ab = h * 0.12, y0 = plate, y1 = h - ab, out = b * 1.42;
  const sq = (d: number): V2[] => [[-b - d, b + d], [b + d, b + d], [b + d, -b - d], [-b - d, -b - d]];
  k.mould(WALNUT_LIGHT, sq(0), [[-0.02, -0.02], [0.02, -0.01], [0.045, 0.012], [0.05, plate * 0.7], [0.03, plate], [-0.06, plate]], true);
  k.mould(t, sq(0), [[0.03, plate - 0.004], [0.036, plate + 0.006], [0.02, plate + 0.014], [-0.05, plate + 0.012]], true);
  k.mould(D, sq(0), [[-0.055, y0], [-0.06, h * 0.45], [-0.03, h * 0.7], [0.05, y1], [-b * 0.9, y1]], true);
  for (let s = 0; s < 4; s++) k.at(0, 0, 0, (s * Math.PI) / 2, () => {
    k.at(0, y0, b - 0.05, 0, () => acanthus(k, t, b * 0.66, h * 0.56, b * 0.3, 0.9));
    // stems that part over the middle leaf, a berry between them
    for (const e of [-1, 1]) {
      flat(k, t, [...swing([[e * b * 0.2, h * 0.42, b - 0.03], [e * b * 0.27, h * 0.6, b], [e * b * 0.2, h * 0.76, b + 0.035]], 5), ...spiral(e * b * 0.17, h * 0.69, h * 0.068, 1.3, Math.PI / 2, -e, 14, b + 0.035).slice(1)], 0.016, 0.03);
      k.at(e * b * 0.52, y0, b - 0.045, 0, () => acanthus(k, t, b * 0.36, h * 0.36, b * 0.16, 0.6));
    }
    // round the corner
    k.at(b - 0.05, y0, b - 0.05, Math.PI / 4, () => acanthus(k, t, b * 0.74, h * 0.5, b * 0.26, 0.9));
    k.at(b * 0.72, 0, b * 0.72, -Math.PI / 4, () => {
      // x runs outward along the diagonal
      const r = h * 0.155, cx = (out - b * 0.72) * 1.414 - r * 0.72, cy = y1 - r * 1.02, line = [...swing([[0.02, h * 0.4, 0], [0.05, h * 0.6, 0], [cx * 0.5, y1 - 0.012, 0], [cx, cy + r, 0]], 6), ...spiral(cx, cy, r, 1.9, Math.PI / 2, 1, 30).slice(1)];
      for (const z of [-1, 1]) flat(k, t, line.map(([x, y]) => [x, y, z * 0.045]), 0.017, 0.022);
      k.arc('gilt:#a87a30', cx, cy, 0, r * 0.93, -0.04, 0.04, 0, TAU, 20);
      for (const z of [-1, 1]) k.ball(t, [cx, cy, z * 0.045], [r * 0.24, r * 0.24, 0.02], 9);
    });
  });
  const face = (d: number): V2[] => { const A = out + d, c = b * 0.1, p: V2[] = []; for (let s = 0; s < 4; s++) { const turn = ([x, z]: V2): V2 => (s === 0 ? [x, z] : s === 1 ? [z, -x] : s === 2 ? [-x, -z] : [-z, x]); for (let i = 0; i <= 10; i++) { const u = (i / 10) * 2 - 1; p.push(turn([u * (A - c), A - b * 0.3 * (1 - u * u)])); } } return p; };
  k.mould(t, face(0), [[-b * 0.6, y1], [-0.012, y1], [0, y1 + ab * 0.12], [0, y1 + ab * 0.4], [0.014, y1 + ab * 0.5], [0.036, y1 + ab * 0.85], [0.036, h], [-b, h]], true);
  for (let s = 0; s < 4; s++) k.at(0, y1 + ab * 0.4, 0, (s * Math.PI) / 2, () => k.at(0, 0, out - b * 0.3 + 0.01, 0, () => rosette(k, t, h * 0.085, 6)));
}

/** Gilt attic base h high for a shaft of radius r or a pier: a ring of eggs, a hollow, a twisted roll */
export function base(k: HallKit, r: number, h: number, sq?: V2, t: Tint = GOLD) {
  const o = 0.2 * (sq ? Math.max(...sq) : r) + 0.03, P: V2[] = [[0, 0], [o, 0], [o, h * 0.26], [o * 0.86, h * 0.28], [o * 0.98, h * 0.36], [o * 0.98, h * 0.48], [o * 0.8, h * 0.56], [o * 0.5, h * 0.58], [o * 0.36, h * 0.66], [o * 0.36, h * 0.72], [o * 0.5, h * 0.78], [o * 0.6, h * 0.8], [o * 0.66, h * 0.87], [o * 0.58, h * 0.95], [o * 0.2, h * 0.97], [o * 0.12, h], [0, h]];
  const [hx, hz] = sq ?? [r, r];
  if (sq) k.mould(t, [[-hx, hz], [hx, hz], [hx, -hz], [-hx, -hz]], P, true);
  else { k.lathe(t, P.slice(2).map(([a, y]): V2 => [r + a, y]), 0, 0, 40); k.box(t, -r - o, r + o, 0, h * 0.27, -r - o, r + o); }
  const around = (y: number, off: number, step: number, draw: () => void) => {
    if (!sq) { const n = Math.round((TAU * (r + off)) / step); k.ring(n, r + off, () => k.at(0, y, 0, 0, draw)); return; }
    for (let s = 0; s < 4; s++) k.at(0, y, 0, (s * Math.PI) / 2, () => { const [a, b] = s % 2 ? [hz, hx] : [hx, hz], l = 2 * (a + off), n = Math.max(2, Math.round(l / step)); for (let i = 0; i < n; i++) k.at(-l / 2 + ((i + 0.5) * l) / n, 0, b + off, 0, draw); });
  };
  around(h * 0.42, o * 0.95, 0.115, () => { k.ball(t, [0, 0, 0], [0.03, h * 0.075, 0.022], 9); k.arc(t, 0, 0, 0.036, 0.046, -0.02, 0.012, 0.3, Math.PI * 2 - 0.3, 14); k.ball(t, [0.0575, 0, 0], [0.007, h * 0.07, 0.014], 6); });
  around(h * 0.875, o * 0.63, 0.055, () => k.ball(t, [0, 0, 0], [0.018, h * 0.07, 0.012], 7));
}

/** Gallery rail between two posts, l long: moulded hand and foot rails, C-scrolls set back to back, a gilt flower where two rings meet. y = 0 is the gallery's floor. */
export const RAIL = 0.98;
export function rail(k: HallKit, l: number, plain = false) {
  const t = WALNUT, y0 = 0.16, y1 = RAIL - 0.12;
  k.mould(t, [[-l / 2, 0], [l / 2, 0]], [[0, 0], [0.07, 0], [0.07, 0.05], [0.055, 0.07], [0.05, 0.1], [0.036, 0.13], [0.03, y0], [0, y0]]);
  k.mould(t, [[l / 2, 0], [-l / 2, 0]], [[0, 0], [0.07, 0], [0.07, 0.05], [0.055, 0.07], [0.05, 0.1], [0.036, 0.13], [0.03, y0], [0, y0]]);
  for (const s of [0, 1]) k.at(0, 0, 0, s * Math.PI, () => k.mould(WALNUT_LIGHT, [[-l / 2, 0], [l / 2, 0]], [[0, y1], [0.028, y1], [0.034, y1 + 0.03], [0.058, y1 + 0.045], [0.066, y1 + 0.075], [0.088, y1 + 0.085], [0.088, y1 + 0.105], [0.06, y1 + 0.12], [0, y1 + 0.124]]));
  const H = (y1 - y0) / 2, m = (y0 + y1) / 2;
  const n = Math.max(1, Math.round(l / 0.4)), w = l / n;
  const ring = (x: number, a: number) => {
    // two C facing each other, their ends curled inward
    for (const s of [-1, 1]) {
      const c = Array.from({ length: 19 }, (_, i): V3 => { const e = -1.2 + (i / 18) * 2.4; return [x + s * Math.cos(e) ** 0.9 * a, m + (Math.sin(e) / Math.sin(1.2)) * (H - 0.02), 0]; });
      const curl = (up: number) => spiral(x + s * a * 0.36 - s * 0.034, m + up * (H - 0.02) - up * 0.034, 0.046, 1.15, up > 0 ? Math.PI / 2 - s * 0.6 : -Math.PI / 2 + s * 0.6, up * -s * -1, 12);
      flat(k, t, c, 0.02, 0.028);
      for (const up of [-1, 1]) flat(k, t, curl(up), 0.012, 0.022);
    }
  };
  if (plain) {
    // a clear piece before a window: a scroll at each end and a wire lattice between
    for (const s of [-1, 1]) {
      flat(k, t, swing([[s * (l / 2 - 0.02), y0, 0], [s * (l / 2 - 0.05), m, 0], [s * (l / 2 - 0.2), y1 - 0.09, 0], [s * (l / 2 - 0.38), y1 - 0.03, 0]], 6), 0.024, 0.032);
      flat(k, t, spiral(s * (l / 2 - 0.4), y1 - 0.1, 0.068, 1.4, Math.PI / 2, -s, 16), 0.014, 0.028);
      k.at(s * (l / 2 - 0.46), y1 - 0.2, 0.012, 0, () => acanthus(k, GOLD, 0.09, 0.13, 0.05, 0.6));
    }
    for (let x = -l / 2 - H; x < l / 2; x += 0.085) for (const s of [-1, 1]) {
      const a: V2 = [x, s > 0 ? y0 : y1], b: V2 = [x + (y1 - y0), s > 0 ? y1 : y0], cut = (q: number): V2 => { const f = (q - a[0]) / (b[0] - a[0]); return [q, a[1] + (b[1] - a[1]) * f]; };
      const p = a[0] < -l / 2 ? cut(-l / 2) : a, q = b[0] > l / 2 ? cut(l / 2) : b;
      if (q[0] - p[0] > 0.02) k.limb('brass:#5b4a34', [...p, 0], [...q, 0], 0.0014, 0.0014, 3);
    }
    return;
  }
  for (let i = 0; i < n; i++) ring(-l / 2 + (i + 0.5) * w, w * 0.47);
  for (let i = 1; i < n; i++) for (const s of [0, Math.PI]) k.at(-l / 2 + i * w, m, 0, s, () => k.at(0, 0, 0.026, 0, () => rosette(k, GOLD, 0.062, 6, 0.026)));
}
/** strap of rectangular section with worn edges along a line in the x, y plane */
export function flat(k: HallKit, t: Tint, line: V3[], w: number, d: number) {
  const n = line.length - 1;
  const nor = line.map((_, i): V2 => { const [a, b] = [line[Math.max(0, i - 1)], line[Math.min(n, i + 1)]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
  const S: V2[] = [[-0.5, -0.32], [-0.36, -0.5], [0.36, -0.5], [0.5, -0.32], [0.5, 0.32], [0.36, 0.5], [-0.36, 0.5], [-0.5, 0.32]];
  k.net(t, n, 8, (i, j) => { const [u, v] = S[j % 8], p = line[i]; return [p[0] + nor[i][0] * u * w * 1.6, p[1] + nor[i][1] * u * w * 1.6, p[2] + v * d * 1.4]; }, true);
}
/** post of a rail with a sunk panel front and back, w wide */
export function post(k: HallKit, w: number, d = 0.1) {
  k.again(`prunk:post:${w}:${d}`, () => {
    k.box(WALNUT, -w / 2, w / 2, 0.12, RAIL - 0.09, -d / 2, d / 2);
    for (const s of [0, Math.PI]) k.at(0, 0, d / 2, 0, () => (s ? k.at(0, 0, -d, Math.PI, () => frame(k, w - 0.07, 0.24, RAIL - 0.2)) : frame(k, w - 0.07, 0.24, RAIL - 0.2)));
    const p: V2[] = [[-w / 2, d / 2], [w / 2, d / 2], [w / 2, -d / 2], [-w / 2, -d / 2]];
    k.mould(WALNUT, p, [[0, 0], [0.035, 0], [0.035, 0.06], [0.02, 0.09], [0.012, 0.13], [0, 0.15]], true);
    k.mould(WALNUT_LIGHT, p, [[0, RAIL - 0.13], [0.01, RAIL - 0.12], [0.016, RAIL - 0.09], [0.036, RAIL - 0.07], [0.052, RAIL - 0.05], [0.056, RAIL - 0.016], [0.03, RAIL], [-0.2, RAIL + 0.004]].filter(([x]) => x > -Math.min(w, d) / 2 || true).map(([x, y]): V2 => [Math.max(x, -Math.min(w, d) / 2 + 0.002), y]), true);
  });
}
/** raised moulding round a field w wide from y0 to y1 */
export function frame(k: HallKit, w: number, y0: number, y1: number, t: Tint = WALNUT_LIGHT, b = 0.02, notch = 0) {
  const o: V2[] = notch ? notched(w, y0, y1, notch) : [[-w / 2, y0], [w / 2, y0], [w / 2, y1], [-w / 2, y1]];
  const line = [...o, o[0]];
  k.rib(t, line, (u, v, out) => [u, v, out], b, b * 0.6);
}
/** outline of a field whose corners are cut out in quarter rounds */
export function notched(w: number, y0: number, y1: number, r: number): V2[] {
  const p: V2[] = [];
  for (const [cx, cy, a] of [[w / 2, y0, Math.PI], [w / 2, y1, -Math.PI / 2], [-w / 2, y1, 0], [-w / 2, y0, Math.PI / 2]] as V3[]) for (let i = 0; i <= 8; i++) { const e = a - (i / 8) * (Math.PI / 2); p.push([cx + Math.cos(e) * r, cy + Math.sin(e) * r]); }
  return p;
}

/** Bracket under the gallery: a scroll reaching `out` metres forward, its top at y = 0, its foot `h` lower on the wall; acanthus at the scroll, husks down its back */
export function bracket(k: HallKit, out: number, h: number, w = 0.17) {
  k.again(`prunk:bracket:${out}:${h}:${w}`, () => {
    const r = 0.17, cx = out - r - 0.05, line = swing([[0.06, -h, 0], [0.07, -h * 0.72, 0], [0.2, -h * 0.42, 0], [out * 0.45, -0.24, 0], [cx - r * 0.2, -0.08, 0], [cx, -0.02, 0]], 7);
    const under: V2[] = line.map(([x, y]) => [x, y]);
    k.at(0, 0, 0, -Math.PI / 2, () => {
      // z of this frame runs to the left of the bracket
      k.slab(WALNUT_DARK, [[0, -h], ...under, [cx, 0], [0, 0]], -w / 2, w / 2, true);
      k.arc(WALNUT_DARK, cx, -0.02 - r, 0, r * 0.95, -w / 2, w / 2, 0, TAU, 24);
      for (const s of [0, 1]) {
        const z = s ? -w / 2 : w / 2;
        flat(k, WALNUT, [...line.map(([x, y]): V3 => [x, y, z]), ...spiral(cx, -0.02 - r, r, 2.1, Math.PI / 2, 1, 34, z).slice(1)], 0.02, 0.014);
        k.ball(GOLD, [cx, -0.02 - r, z], [0.03, 0.03, 0.018], 9);
      }
    });
    // round the scroll's front lies a leaf, others below it; down the back edge hang husks
    k.at(0, -0.02 - r, cx, 0, () => { for (const x of [-0.05, 0.05, 0]) k.at(x, -r * 0.85, r * 0.62 + (x ? 0 : 0.03), 0, () => acanthus(k, GOLD, w * 0.8, r * 2.0, 0.1, 0.8)); });
    const run = (u: number) => { const i = Math.min(line.length - 2, Math.floor((1 - u) * (line.length - 1) * 0.9)), a = line[i], b = line[i + 1]; return { p: [0, a[1] - 0.012, a[0] + 0.006] as V3, tilt: Math.PI / 2 - Math.atan2(b[1] - a[1], b[0] - a[0]) }; };
    husks(k, GOLD, h * 1.15, 0.12, (u) => { const q = run(u); return { p: q.p, tilt: -Math.min(1.35, q.tilt) }; });
    k.at(0, -h - 0.02, 0.07, 0, () => { acanthus(k, GOLD, w * 0.95, 0.2, 0.08, 0.8); k.at(0, 0, 0, 0, () => petal(k, GOLD, 0, 0.12, 0.16, 0.05)); });
  });
}

// One outline per letter, including its serifs. Overlapping slabs left little
// triangles along the diagonals where a stroke projected past its serif.
const NUMERAL: Record<string, V2[]> = {
  I: [[.04,0],[.38,0],[.38,.04],[.28,.04],[.28,.96],[.38,.96],[.38,1],[.04,1],[.04,.96],[.14,.96],[.14,.04],[.04,.04]],
  V: [[0,1],[.34,1],[.34,.96],[.25,.96],[.52,.21],[.79,.96],[.69,.96],[.69,1],[.96,1],[.96,.96],[.86,.96],[.5,0],[.43,0],[.09,.96],[0,.96]],
  X: [[0,0],[.27,0],[.27,.04],[.18,.04],[.43,.43],[.69,.04],[.6,.04],[.6,0],[.96,0],[.96,.04],[.87,.04],[.52,.56],[.79,.96],[.89,.96],[.89,1],[.62,1],[.62,.96],[.72,.96],[.48,.62],[.25,.96],[.34,.96],[.34,1],[0,1],[0,.96],[.07,.96],[.39,.49],[.1,.04],[0,.04]],
  L: [[0,0],[.79,0],[.83,.21],[.79,.21],[.71,.07],[.25,.07],[.25,.96],[.35,.96],[.35,1],[0,1],[0,.96],[.1,.96],[.1,.04],[0,.04]],
};
export function numeral(k: HallKit, text: string, h: number) {
  if (k.mirrored) return k.at(0, 0, 0, 0, () => numeral(k, text, h), [-1, 1, 1]);
  const wide = (c: string) => (c === 'I' ? 0.42 : 1) * h;
  let x = -[...text].reduce((s, c) => s + wide(c), 0) / 2;
  for (const c of text) {
    k.slab('iron:#17120e', NUMERAL[c].map(([u, v]): V2 => [x + u * h, (v - 0.5) * h]), -0.002, 0.0025);
    x += wide(c);
  }
}
/** Number plate of a case, w wide: a pale painted board in gilt carving. Two ribbed horns run along its foot and cross in curled ends, a strap with two volutes holds it from above under a palmette, palm leaves sweep out to both sides; after "Prunksaal Hofbibliothek Wien 2009 PD 20091008 018". */
export function cartouche(k: HallKit, text: string, w: number, h: number, palms = 1) {
  k.at(0, -h * 0.02, 0.0605, 0, () => k.own(() => numeral(k, text, h * 0.32)));
  k.again(`prunk:cartouche:${w.toFixed(4)}:${h.toFixed(4)}:${palms}`, () => {
    const t = GOLD, a = w / 2, b = h / 2;
    const rim = (e: number, g = 0): V2 => { const [c, s] = [Math.cos(e), Math.sin(e)]; return [Math.sign(c) * Math.abs(c) ** 0.72 * (a + g), Math.sign(s) * Math.abs(s) ** 0.78 * (b + g) - (s > 0 ? 0.09 * h * Math.exp(-((c / 0.28) ** 2)) : 0)]; };
    k.net('plain:#a08c5c', 48, 8, (i, j) => { const v = j / 8, [x, y] = rim((i / 48) * TAU); return [x * v, y * v, 0.03 + 0.03 * Math.sqrt(1 - v * v * 0.9)]; }, true);
    k.slab('wood:#2b1a14', Array.from({ length: 48 }, (_, i) => rim((i / 48) * TAU, h * 0.05)), -0.02, 0.032);
    k.tube(t, Array.from({ length: 49 }, (_, i): V3 => [...rim((i / 48) * TAU, h * 0.02), 0.036]), h * 0.03, 9);
    const S = h / 0.45;
    for (const s of [-1, 1]) {
      // ribbed horn along the foot
      const horn = Array.from({ length: 64 }, (_, i): V3 => { const u = i / 63, e = u < 0.86 ? -0.35 - (u / 0.86) * 1.13 : 0, q = rim(e, h * 0.075); if (u < 0.86) return [s * q[0], q[1], 0.05]; const f = (u - 0.86) / 0.14, o = rim(-1.48, h * 0.075); return [s * (o[0] - f * 0.13 * S), o[1] + Math.sin(f * Math.PI) * 0.028 * S - f * 0.045 * S, 0.055 + 0.02 * Math.sin(f * 3) + (s > 0 ? 0.02 * f : 0)]; });
      for (let i = 0; i < 63; i++) { const u = i / 63, r = S * (0.012 + 0.022 * Math.sin(Math.PI * Math.min(1, u * 1.05)) ** 0.7); k.limb(t, horn[i], horn[i + 1], r * (i % 2 ? 0.8 : 1.12), r * (i % 2 ? 1.12 : 0.8), 9); }
      const foot = horn[63];
      stem(k, t, spiral(foot[0] - s * 0.02 * S, foot[1] - 0.012 * S, 0.034 * S, 1.3, s > 0 ? 0.4 : Math.PI - 0.4, s, 14, foot[2]), () => 0.011 * S, 7);
      // leaves up its flank
      for (const [e, size, turn] of [[-0.12, 0.23, 0.25], [0.3, 0.21, 0.1], [0.62, 0.19, -0.35]]) { const q = rim(e, h * 0.05); turned(k, s * q[0], q[1] - 0.06 * S, 0.02, s * -turn, () => acanthus(k, t, size * 0.62 * S, size * S, 0.05 * S, 0.7)); }
      // strap from above
      flat(k, t, swing([[s * 0.022 * S, b + 0.10 * S, 0.06], [s * 0.032 * S, b + 0.03 * S, 0.075], [s * 0.06 * S, b - 0.045 * S, 0.075]], 6), 0.034 * S, 0.02);
      flat(k, t, spiral(s * 0.098 * S, b - 0.035 * S, 0.046 * S, 1.5, s > 0 ? Math.PI * 0.95 : 0.05 * Math.PI, -s, 26, 0.075), 0.016 * S, 0.03);
      // palms: five long leaves out of one stalk
      if (palms) for (const [x, y, wide, d] of [[1.0, 0.34, 0.085, 0.03], [0.98, 0.17, 0.09, 0.045], [0.9, 0.02, 0.085, 0.04], [0.72, 0.42, 0.075, 0.02], [0.72, -0.1, 0.06, 0.03]]) blade(k, t, swing([[s * a * 0.72, -b * 1.02, 0.02], [s * (a * 1.05), -b * 0.86, 0.03], [s * (a + (x * palms) * 0.42 * S), (-b * 0.8 + (y * S * 0.5) * 0.35), 0.035], [s * (a + x * palms * 0.72 * S), -b * 0.55 + y * 0.72 * S, 0.02]], 7), wide * S, d);
      // sprays beside the palmette
      blade(k, t, swing([[s * 0.04 * S, b + 0.1 * S, 0.03], [s * 0.16 * S, b + 0.075 * S, 0.04], [s * 0.27 * S, b + 0.13 * S, 0.02]], 7), 0.05 * S, 0.02);
      stem(k, t, [...swing([[s * 0.03 * S, b + 0.09 * S, 0.03], [s * 0.18 * S, b + 0.05 * S, 0.04], [s * 0.3 * S, b + 0.10 * S, 0.02]], 6), ...spiral(s * 0.3 * S, b + 0.14 * S, 0.04 * S, 1.4, -Math.PI / 2, s, 16, 0.02).slice(1)], (u) => (0.014 - 0.006 * u) * S, 7);
      for (const [e, size] of [[0.42, 0.18], [0.85, 0.15]]) turned(k, s * 0.03 * S, b + 0.08 * S, 0.035, -s * e, () => acanthus(k, t, size * 0.55 * S, size * S, 0.045 * S, 0.7));
    }
    turned(k, 0, b + 0.07 * S, 0.045, 0, () => acanthus(k, t, 0.13 * S, 0.21 * S, 0.05 * S, 0.8));
  });
}
/** Dark board hanging in the head of a case between -x1 and x1, from its arch down to y = 0, with a gilt edge of small scrolls and a flower over every second joint; nothing where the plate is */
export function lambrequin(k: HallKit, x0: number, x1: number, arch: (x: number) => number) {
  const n = Math.max(1, Math.round((x1 - x0) / 0.25)), l = (x1 - x0) / n, line: V2[] = [];
  const low = (f: number) => 0.045 - 0.05 * Math.sin(Math.PI * f) ** 2;
  for (let i = 0; i <= n * 8; i++) line.push([x0 + (l * i) / 8, low((i % 8) / 8) + (i % 8 === 0 ? 0.0 : 0)]);
  for (const s of [-1, 1]) {
    const top = Array.from({ length: 25 }, (_, i): V2 => { const x = x1 - ((x1 - x0) * i) / 24; return [x, Math.max(0.05, arch(x))]; }), o = [...line, ...top].map(([x, y]): V2 => [s * x, y]);
    k.sheet('wood:#2a1a1c', s > 0 ? o : o.reverse(), [], 0);
    for (let i = 0; i < n; i++) {
      const m = x0 + (i + 0.5) * l;
      for (const e of [-1, 1]) {
        flat(k, GOLD, swing([[s * m, -0.012, 0.012], [s * (m + e * l * 0.16), -0.012, 0.012], [s * (m + e * l * 0.27), 0.018, 0.012], [s * (m + e * l * 0.42), 0.055, 0.012]], 5), 0.012, 0.018);
        flat(k, GOLD, spiral(s * (m + e * l * 0.16), 0.016, 0.027, 1.2, -Math.PI / 2, s * e, 12, 0.012), 0.008, 0.016);
        flat(k, GOLD, spiral(s * (m + e * l * 0.42), 0.032, 0.022, 1.1, Math.PI / 2, s * e, 10, 0.012), 0.008, 0.016);
      }
      if (arch(m) > 0.16) k.at(s * m, 0.095, 0.004, 0, () => rosette(k, GOLD, 0.045, 5, 0.02));
      if (i && arch(x0 + i * l) > 0.2) for (const d of [-0.017, 0, 0.017]) k.box(GOLD, s * (x0 + i * l) + d - 0.006, s * (x0 + i * l) + d + 0.006, 0.07, Math.min(0.22, arch(x0 + i * l)), 0, 0.014);
    }
  }
}
/** gilt scroll laid over a corner of radius r that is bitten out of an opening: the corner's middle at the origin, the opening to the left and below */
export function corner(k: HallKit, r: number) {
  const g = r + 0.05, line: V3[] = Array.from({ length: 17 }, (_, i): V3 => { const e = Math.PI + (i / 16) * (Math.PI / 2); return [Math.cos(e) * g * 0.86, Math.sin(e) * g * 0.86, 0.015]; });
  stem(k, GOLD, line, (u) => 0.022 + 0.016 * Math.sin(Math.PI * u), 8);
  const a = line[0], b = line[16];
  stem(k, GOLD, spiral(a[0] + 0.07, a[1] + 0.03, 0.075, 1.5, Math.PI, 1, 20, 0.02), () => 0.017, 7);
  stem(k, GOLD, spiral(b[0] + 0.03, b[1] + 0.07, 0.075, 1.5, -Math.PI / 2, -1, 20, 0.02), () => 0.017, 7);
  for (const [i, t, z] of [[4, 0.9, 0.15], [8, 0.3, 0.17], [12, -0.4, 0.15]]) turned(k, line[i][0], line[i][1], 0.02, t, () => acanthus(k, GOLD, z * 0.6, z, 0.04, 0.6));
  blade(k, GOLD, swing([[a[0] - 0.02, a[1] + 0.03, 0.02], [a[0] - 0.16, a[1] + 0.05, 0.03], [a[0] - 0.34, a[1] + 0.02, 0.015]], 6), 0.05, 0.02);
}
/** swag of leaves and small flowers along a line, r thick */
export function garland(k: HallKit, line: V3[], r: number, t: Tint = GOLD) {
  k.tube(t, line, r * 0.3, 7);
  let left = 0;
  for (let i = 1; i < line.length; i++) {
    const [p, q] = [line[i - 1], line[i]], l = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]), a = Math.atan2(q[1] - p[1], q[0] - p[0]);
    left += l;
    if (left < r * 0.75) continue;
    left = 0;
    for (const [d, s] of [[0.75, 1], [-0.75, 1], [Math.PI + 0.8, 0.8]]) turned(k, q[0], q[1], q[2] + r * 0.2, a - Math.PI / 2 + d, () => acanthus(k, t, r * 0.75 * s, r * 1.25 * s, r * 0.35, 0.5));
    if (i % 2) k.at(q[0] + Math.sin(i * 2.3) * r * 0.25, q[1] + Math.cos(i * 1.7) * r * 0.25, q[2] + r * 0.45, 0, () => rosette(k, t, r * 0.55, 5, r * 0.28));
    else k.ball(t, [q[0] + Math.sin(i * 1.9) * r * 0.3, q[1] + Math.cos(i * 2.9) * r * 0.3, q[2] + r * 0.5], [r * 0.22, r * 0.22, r * 0.22], 7);
  }
}
/** draws turned by a in the x, y plane at a place */
export function turned(k: HallKit, x: number, y: number, z: number, a: number, draw: () => void, s = 1) {
  const [c, i] = [Math.cos(a) * s, Math.sin(a) * s];
  k.bent(([u, v, w]) => [x + u * c - v * i, y + u * i + v * c, z + w * s], 10, draw);
}
/** books on boards between x0 and x1; `rows` are the clear heights from the bottom up, `top(x)` the head of the opening; the front edges at z */
export function shelves(k: HallKit, x0: number, x1: number, y0: number, rows: number[], z: number, deep: number, top: (x: number) => number, split = true, only?: Parameters<HallKit['shelf']>[6]) {
  const mid = (x0 + x1) / 2, b = 0.028;
  let y = y0;
  k.box(WALNUT_DARK, x0 - 0.03, x1 + 0.03, y0 - b, y0, z - deep, z + 0.004);
  for (const [i, h] of rows.entries()) {
    // the books of a row keep below the arch
    let a = x0, c = x1;
    while (a < mid && top(a) < y + Math.min(h, 0.17)) a += 0.04;
    while (c > mid && top(c) < y + Math.min(h, 0.17)) c -= 0.04;
    if (c - a > 0.4) for (const [p, q] of split && c - a > 1.4 ? [[a, mid - 0.018], [mid + 0.018, c]] : [[a, c]]) k.shelf(p, q, y, h, z - 0.012, deep, only);
    y += h;
    if (i < rows.length - 1) k.box(WALNUT, x0 - 0.03, x1 + 0.03, y, y + b, z - deep, z);
    y += b;
  }
  if (split) { const end = Math.min(y, top(mid)); k.box(WALNUT, mid - 0.016, mid + 0.016, y0, end, z - deep, z - 0.003); }
}
/** what is in the wall behind the front of a case: cheeks, back, ceiling */
export function cavity(k: HallKit, w: number, y0: number, y1: number, deep: number, t: Tint = WALNUT_DARK) {
  const x = w / 2;
  k.quad(t, [-x, y0, -deep], [x, y0, -deep], [x, y1, -deep], [-x, y1, -deep]);
  k.quad(t, [-x, y0, 0], [-x, y0, -deep], [-x, y1, -deep], [-x, y1, 0]);
  k.quad(t, [x, y0, -deep], [x, y0, 0], [x, y1, 0], [x, y1, -deep]);
  k.quad(t, [-x, y1, -deep], [x, y1, -deep], [x, y1, 0], [-x, y1, 0]);
  k.quad(t, [-x, y0, 0], [x, y0, 0], [x, y0, -deep], [-x, y0, -deep]);
}
/** height of a segmental or round head at x */
export const head = (o: Opening) => { const p = outline(o).filter(([, y]) => y > o.y + 0.01).sort((a, b) => a[0] - b[0]); return (x: number) => { for (let i = 0; i + 1 < p.length; i++) if (x >= p[i][0] && x <= p[i + 1][0]) { const f = (x - p[i][0]) / (p[i + 1][0] - p[i][0] || 1); return p[i][1] + (p[i + 1][1] - p[i][1]) * f; } return p[0][1]; }; };

/** hole of a case: w wide from y0 to a flat arch at y1, small coves where it springs */
export function mouth(w: number, y0: number, y1: number, rise: number, cove = 0.17): { o: V2[]; arch: (x: number) => number } {
  const a = w / 2 - cove, ys = y1 - rise - cove, R = (a * a + rise * rise) / (2 * rise), half: V2[] = [[w / 2, y0], [w / 2, ys]];
  for (let i = 1; i <= 6; i++) { const e = (i / 6) * (Math.PI / 2); half.push([w / 2 - Math.sin(e) * cove, ys + cove - Math.cos(e) * cove]); }
  for (let i = 1; i <= 14; i++) { const x = a * (1 - i / 14); half.push([x, y1 - R + Math.sqrt(R * R - x * x)]); }
  const o = [...half.slice(0, -1), half[half.length - 1], ...[...half.slice(0, -1)].reverse().map(([x, y]): V2 => [-x, y])];
  const up = half.slice(1).reverse();
  return { o, arch: (x) => { x = Math.min(w / 2, Math.abs(x)); for (let i = 0; i + 1 < up.length; i++) if (x <= up[i + 1][0]) { const f = (x - up[i][0]) / (up[i + 1][0] - up[i][0] || 1); return up[i][1] + (up[i + 1][1] - up[i][1]) * f; } return ys; } };
}
/** front of a case with that hole, moulded round it, with cheeks behind */
export function facing(k: HallKit, outer: V2[], o: V2[], deep: number) {
  k.sheet(WALNUT, outer, [o], 0);
  k.smooth(() => o.forEach((a, i) => { const b = o[(i + 1) % o.length]; k.quad(WALNUT_DARK, [...a, -deep], [...a, 0], [...b, 0], [...b, -deep]); }));
  const line = [...o, o[0]], grow = (d: number) => line.map((p, i): V2 => { const [q, r] = [line[i ? i - 1 : line.length - 2], line[i < line.length - 1 ? i + 1 : 1]], u = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1, v = Math.hypot(r[0] - p[0], r[1] - p[1]) || 1, n1: V2 = [(p[1] - q[1]) / u, -(p[0] - q[0]) / u], n2: V2 = [(r[1] - p[1]) / v, -(r[0] - p[0]) / v], c = Math.max(0.5, 1 + n1[0] * n2[0] + n1[1] * n2[1]); return [p[0] + ((n1[0] + n2[0]) / c) * d, p[1] + ((n1[1] + n2[1]) / c) * d]; });
  k.rib(WALNUT_LIGHT, grow(0.016), (u, v, z) => [u, v, z], 0.034, 0.022);
  k.rib(WALNUT, grow(0.052), (u, v, z) => [u, v, z], 0.026, 0.013);
}

const LOW = [0.54, 0.47, 0.43, 0.39, 0.36, 0.33, 0.305, 0.28, 0.26, 0.245, 0.235, 0.225];
const HIGH = [0.52, 0.49, 0.47, 0.44, 0.42, 0.40, 0.375, 0.355, 0.335, 0.32, 0.305, 0.29];
/** Case of the lower storey, w wide, its front at z = 0: plinth, veneered frame with an arched head, shelves, the number in its carving. `top`: where the ceiling under the gallery is. */
export function lowCase(k: HallKit, w: number, top: number, text: string, round = true) {
  const stile = Math.min(0.2, w * 0.11), W = w - stile * 2, y0 = 0.6, y1 = round ? 5.28 : 4.98;
  const { o, arch } = round ? mouth(W, y0, y1, 0.4) : { o: [[W / 2, y0], [W / 2, y1], [-W / 2, y1], [-W / 2, y0]] as V2[], arch: () => y1 };
  k.again(`prunk:lowCase:${w.toFixed(4)}:${top}:${round ? 1 : 0}`, () => {
    facing(k, [[-w / 2, 0.42], [w / 2, 0.42], [w / 2, top], [-w / 2, top]], o, 0.05);
    k.at(0, 0, -0.05, 0, () => cavity(k, W, y0 - 0.03, y1 + 0.02, 0.4));
    k.mould(WALNUT, [[-w / 2, 0], [w / 2, 0]], [[0, 0], [0.11, 0], [0.11, 0.1], [0.095, 0.13], [0.07, 0.15], [0.07, 0.40], [0.085, 0.42], [0.1, 0.45], [0.1, 0.475], [0.05, 0.5], [0, 0.52]]);
    for (let i = 0, n = Math.max(1, Math.round(w / 1.3)); i < n; i++) k.at(-w / 2 + ((i + 0.5) * w) / n, 0, 0.071, 0, () => frame(k, w / n - 0.2, 0.19, 0.36, WALNUT_LIGHT, 0.016));
    // the shelves end where the board hangs down
    const drop = round ? 4.78 : 4.98, f = (drop + 0.06 - y0) / LOW.reduce((s, h) => s + h + 0.028, 0);
    shelves(k, -W / 2, W / 2, y0, LOW.map((h) => h * f - 0.028 * (1 - f)), -0.055, 0.34, arch, W > 1.5);
    if (round) {
      k.at(0, drop, -0.03, 0, () => lambrequin(k, 0.3, W / 2 - 0.02, (x) => arch(x) - drop));
      k.at(0, 5.06, 0.03, 0, () => cartouche(k, text, 0.86, 0.45));
    } else k.at(0, 5.3, 0.03, 0, () => { cartouche(k, text, Math.min(0.72, w * 0.42), 0.4, 0); for (const s of [-1, 1]) k.at(s * w * 0.4, 0.22, 0, 0, () => husks(k, GOLD, 0.5, 0.09)); });
  });
}
/** Case of the upper storey standing on the gallery at y0, its cornice ending at y1 */
export function highCase(k: HallKit, w: number, y0: number, y1: number, text: string, crest: 'scroll' | 'bust' = 'scroll') {
  k.again(`prunk:highCase:${w.toFixed(4)}:${y0}:${y1}:${crest}`, () => {
    const stile = 0.24, c = 0.62, o = { y: y0 + 0.24, w: w - stile * 2, h: y1 - c - y0 - 0.38 }, { o: hole, arch } = mouth(o.w, o.y, o.y + o.h, 0.36);
    facing(k, [[-w / 2, y0], [w / 2, y0], [w / 2, y1 - c], [-w / 2, y1 - c]], hole, 0.05);
    k.at(0, 0, -0.05, 0, () => cavity(k, o.w, o.y - 0.03, o.y + o.h + 0.02, 0.38));
    for (const s of [-1, 1]) k.quad(WALNUT, ...(s < 0 ? [[-w / 2, y0, -0.7], [-w / 2, y0, 0], [-w / 2, y1 - c, 0], [-w / 2, y1 - c, -0.7]] : [[w / 2, y0, 0], [w / 2, y0, -0.7], [w / 2, y1 - c, -0.7], [w / 2, y1 - c, 0]]) as [V3, V3, V3, V3]);
    const n = HIGH.length, all = HIGH.reduce((s, h) => s + h + 0.028, 0), f = (o.h - 0.42) / all;
    shelves(k, -o.w / 2, o.w / 2, o.y, HIGH.map((h) => h * f), -0.055, 0.32, arch, w > 2);
    void n;
    // its cornice stands out over gilt consoles
    {
      const way: V2[] = [[-w / 2, -0.7], [-w / 2, 0], [w / 2, 0], [w / 2, -0.7]], a = y1 - c, dark: Tint = 'red:#6b4d3b', pale: Tint = 'red:#a38266';
      k.mould(WALNUT, way, [[0, a], [0.03, a], [0.03, a + 0.1], [0.05, a + 0.13], [0.05, a + 0.2], [0, a + 0.2]]);
      // the marble cornice of the hall goes round it
      let h = a + 0.2;
      for (const [t, d, o] of [[dark, 0.03, 0.07], [pale, 0.06, 0.1], [ROSE, 0.05, 0.15], [dark, 0.035, 0.17], [pale, 0.13, 0.31], [ROSE, 0.05, 0.35], [pale, 0.075, 0.4]] as Array<[Tint, number, number]>) { k.mould(t, way, [[0, h], [o - 0.02, h + 0.002], [o - 0.02, h + 0.012], [o, h + 0.016], [o, h + d - 0.01], [o - 0.006, h + d - 0.002], [0, h + d]]); h += d; }
    }
    k.roof(WALNUT_DARK, [[-w / 2, y1 + 0.02, 0], [w / 2, y1 + 0.02, 0], [w / 2, y1 + 0.02, -0.7], [-w / 2, y1 + 0.02, -0.7]]);
    for (const s of [-1, 1]) k.at(s * (w / 2 - stile / 2), y1 - c + 0.02, 0.01, 0, () => { k.at(0, -0.3, 0.02, 0, () => acanthus(k, GOLD, 0.2, 0.36, 0.1)); k.at(0, -0.02, 0.05, 0, () => { for (const e of [-1, 1]) stem(k, GOLD, spiral(e * 0.06, 0.03, 0.05, 1.5, Math.PI / 2, -e, 16), () => 0.011, 6); }); husks(k, GOLD, 0.75, 0.1, (u) => ({ p: [0, -0.32 - u * 0.75, 0.01], tilt: 0 })); });
    k.at(0, arch(0) - 0.44, -0.03, 0, () => lambrequin(k, 0.28, o.w / 2 - 0.02, (x) => arch(x) - arch(0) + 0.44));
    k.at(0, arch(0) - 0.18, 0.03, 0, () => cartouche(k, text, 0.74, 0.38));
    // on top: scrolls rising to a shell, or a head in a medal
    k.at(0, y1, 0.16, 0, () => {
      if (crest === 'scroll') {
        for (const s of [-1, 1]) {
          stem(k, GOLD, [...swing([[s * w * 0.42, 0.02, 0], [s * w * 0.3, 0.07, 0], [s * w * 0.18, 0.2, 0], [s * 0.18, 0.36, 0]], 7)], (u) => mix(0.02, 0.028, u), 8);
          stem(k, GOLD, spiral(s * (w * 0.42 - 0.09), 0.09, 0.1, 1.7, Math.PI / 2, -s, 24), () => 0.018, 8);
          stem(k, GOLD, spiral(s * 0.2, 0.26, 0.11, 1.7, Math.PI / 2, s, 24), () => 0.018, 8);
          for (const [x, y, a, z] of [[0.3, 0.05, 0.9, 0.24], [0.2, 0.2, 0.7, 0.24], [0.36, 0.04, -0.6, 0.18]]) turned(k, s * w * x, y, 0.01, -s * a, () => acanthus(k, GOLD, z * 0.55, z, 0.06, 0.7));
        }
        k.at(0, 0.3, 0.02, 0, () => { shell(k, GOLD, 0.17, 0.07); for (const s of [-1, 0, 1]) turned(k, s * 0.1, 0.1, 0, -s * 0.7, () => acanthus(k, GOLD, 0.14, s ? 0.24 : 0.3, 0.06, 0.8)); });
      }
    }, [1.12, 1.75, 1.6]);
  });
}

/** plain polished block of red marble with a gilt slab on it, under all columns and piers */
function socle(k: HallKit, path: V2[], r: number, y: { socle: number; plinth: number }) {
  k.mould(BROWN, path, [[0, 0], [0, y.socle - 0.004], [-0.004, y.socle], [-0.02, y.socle]], true);
  k.mould('gilt:#cf9f45', path, [[-0.02, y.socle], [-0.004, y.socle], [0, y.socle + 0.004], [0, y.plinth - 0.005], [-0.005, y.plinth], [-r + 0.001, y.plinth]], true);
}
/** Column of the hall: brown plinth, gilt base, polished shaft with its swelling, gilt capital; `y` its measures from the floor */
export function pillar(k: HallKit, t: Tint, y: { socle: number; plinth: number; base: number; neck: number; top: number }, r = 0.52) {
  k.again(`prunk:pillar:${t}:${y.socle}:${y.plinth}:${y.base}:${y.neck}:${y.top}:${r}`, () => {
    const R = r * 1.2 + 0.105;
    socle(k, [[-R, R], [R, R], [R, -R], [-R, -R]], R, y);
    k.at(0, y.plinth, 0, 0, () => base(k, r, y.base - y.plinth));
    const h = y.neck - y.base, prof: V2[] = [[r * 1.06, y.base], [r * 1.06, y.base + 0.04], [r, y.base + 0.1]];
    for (let i = 1; i <= 14; i++) { const u = i / 14; prof.push([r * (1 - 0.145 * u ** 1.9), y.base + 0.1 + (h - 0.24) * u]); }
    prof.push([r * 0.855, y.neck - 0.12], [r * 0.9, y.neck - 0.095], [r * 0.97, y.neck - 0.08], [r * 0.985, y.neck - 0.05], [r * 0.97, y.neck - 0.02], [r * 0.88, y.neck], [r * 0.5, y.neck]);
    k.lathe(t, prof, 0, 0, 64);
    k.at(0, y.neck, 0, 0, () => capital(k, r * 0.87, y.top - y.neck));
  });
}
/** the same as a square pier, half as wide and deep as given */
export function pier(k: HallKit, t: Tint, y: { socle: number; plinth: number; base: number; neck: number; top: number }, hx: number, hz: number) {
  k.again(`prunk:pier:${t}:${y.socle}:${y.plinth}:${y.base}:${y.neck}:${y.top}:${hx}:${hz}`, () => {
    const P = (d: number): V2[] => [[-hx - d, hz + d], [hx + d, hz + d], [hx + d, -hz - d], [-hx - d, -hz - d]];
    socle(k, P(0.16), Math.min(hx, hz) + 0.16, y);
    k.at(0, y.plinth, 0, 0, () => base(k, hx, y.base - y.plinth, [hx, hz]));
    k.mould(t, P(0), [[0.03, y.base], [0.03, y.base + 0.04], [0, y.base + 0.09], [0, y.neck - 0.15], [0.02, y.neck - 0.13], [0.05, y.neck - 0.1], [0.055, y.neck - 0.03], [0.02, y.neck], [-Math.min(hx, hz) * 0.9, y.neck]], true);
    k.at(0, y.neck, 0, 0, () => capital(k, hx * 0.94, y.top - y.neck, [hx * 0.92, hz * 0.92]));
  });
}

import { add, applyR, euler, mul, norm, type V3 } from '../lib/math.ts';
import { spline } from '../lib/head.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import type { Work } from '../lib/work.ts';

/** The two seated lions beside the steps of the Palace of Justice (Emanuel Pendl), after a close view of the right one; the left one is its mirror image. */
const SIDES = [-1, 1] as const;
const TAU = Math.PI * 2;
const D = Math.PI / 180;
const hash = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

/** one flame of the mane: a leaf-shaped bundle of strands along pts, ending in separate points */
function tuft(s: Sculpt, pts: V3[], r: number, out: V3, seed: number) {
  const c = spline(pts, 5), n = c.length - 1;
  const across = c.map((p, i): V3 => {
    const a = c[Math.max(0, i - 1)], b = c[Math.min(n, i + 1)], d = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
    return norm([d[1] * out[2] - d[2] * out[1], d[2] * out[0] - d[0] * out[2], d[0] * out[1] - d[1] * out[0]]);
  });
  const w = (t: number) => (0.5 + 0.5 * Math.sin(Math.min(1, t * 1.9) * 1.571)) * Math.sqrt(Math.max(0, 1 - t ** 3));
  s.tube(c, c.map((_, i) => Math.max(0.012, r * 0.86 * w(i / n))), { k: 0.008, squash: [out, 0.6] });
  for (const q of [-1, 0, 1]) {
    const L = Math.max(4, Math.round(n * (q ? 0.76 + 0.18 * hash(seed, q + 5) : 1)));
    const path = c.slice(0, L + 1).map((p, i): V3 => {
      const t = i / n, x = q * r * (0.62 * w(t) + 0.07 * Math.sin(t * 5 + seed));
      return add(add(p, mul(across[i], x)), mul(out, r * (q ? 0.24 : 0.44) * w(t)));
    });
    s.tube(path, path.map((_, i) => Math.max(0.007, r * 0.34 * w((i / L) * 0.98))), { k: 0.004 });
  }
}

/** head in its own frame (nose along +Z), Z = size: about 0.6 m from the back of the skull to the nose */
function face(s: Sculpt, at: V3, yaw: number, pitch: number, Z: number) {
  const R = euler(pitch, yaw, 0);
  const H = (x: number, y: number, z: number): V3 => add(at, applyR(R, [x * Z, y * Z, z * Z]));
  const B: [V3, V3, V3] = [applyR(R, [1, 0, 0]), applyR(R, [0, 1, 0]), applyR(R, [0, 0, 1])];
  const ell = (p: V3, r: V3, o: Parameters<Sculpt['ell']>[2]) => s.ell(p, mul(r, Z), { ...o, k: (o?.k ?? 0) * Z, basis: B });
  const tube = (p: V3[], r: number | number[], o: Parameters<Sculpt['tube']>[2] = {}) => s.tube(p, typeof r === 'number' ? r * Z : r.map((v) => v * Z), { ...o, k: (o.k ?? 0) * Z });
  s.detail(() => {
    ell(H(0, 0.02, -0.01), [0.215, 0.2, 0.225], { k: 0.04 });
    // forehead falling in one line to the nose, the muzzle deep and blunt
    tube([H(0, 0.14, 0.08), H(0, 0.112, 0.16), H(0, 0.06, 0.28), H(0, 0.015, 0.385)], [0.11, 0.078, 0.064, 0.056], { k: 0.035 });
    tube([H(0, -0.035, 0.14), H(0, -0.045, 0.25), H(0, -0.05, 0.345)], [0.14, 0.112, 0.082], { k: 0.04 });
    for (const e of SIDES) {
      ell(H(e * 0.15, -0.055, 0.08), [0.095, 0.13, 0.13], { k: 0.05 });
      ell(H(e * 0.056, -0.066, 0.35), [0.07, 0.056, 0.084], { k: 0.018 });
    }
    // lower jaw with its lip, then the opened mouth
    tube([H(0, -0.17, 0.05), H(0, -0.19, 0.2), H(0, -0.192, 0.325)], [0.12, 0.09, 0.066], { k: 0.03, squash: [B[1], 0.8] });
    tube([H(0, -0.136, 0.23), H(0, -0.14, 0.33), H(0, -0.145, 0.46)], [0.05, 0.07, 0.085], { k: 0.01, cut: true, squash: [B[1], 0.36] });
    ell(H(0, -0.166, 0.28), [0.036, 0.014, 0.09], { k: 0.006 });
    for (const e of SIDES) {
      // lip from the pads round the corner of the mouth to the chin, a fold behind it
      tube([H(e * 0.03, -0.112, 0.425), H(e * 0.08, -0.112, 0.39), H(e * 0.108, -0.122, 0.32), H(e * 0.112, -0.145, 0.27), H(e * 0.092, -0.166, 0.31), H(e * 0.05, -0.164, 0.375), H(0, -0.162, 0.392)], [0.012, 0.016, 0.017, 0.018, 0.015, 0.013, 0.012], { k: 0.008 });
      tube([H(e * 0.13, -0.06, 0.24), H(e * 0.138, -0.13, 0.215), H(e * 0.115, -0.2, 0.225)], [0.007, 0.012, 0.007], { k: 0.022, cut: true });
      tube([H(e * 0.05, -0.105, 0.395), H(e * 0.05, -0.158, 0.39)], [0.015, 0.006], { k: 0.002 });
      tube([H(e * 0.033, -0.165, 0.372), H(e * 0.033, -0.128, 0.376)], [0.011, 0.006], { k: 0.002 });
      for (let i = 0; i < 4; i++) tube([H(e * 0.03, -0.034 - i * 0.018, 0.433 - i * 0.002), H(e * 0.085, -0.03 - i * 0.02, 0.412 - i * 0.004), H(e * 0.128, -0.022 - i * 0.022, 0.345)], 0.0055, { k: 0.007, cut: true });
      // eye wide open under the heavy brow, set to the side of the bridge
      const o = (x: number, y: number, z: number) => H(e * (0.122 + x), 0.064 + y, 0.188 + z);
      ell(o(0.004, 0, 0.012), [0.052, 0.034, 0.034], { k: 0.014, cut: true });
      s.ball(o(0.002, 0, -0.018), 0.043 * Z, { k: 0.001 });
      s.ball(o(0.003, 0.002, 0.03), 0.0085 * Z, { k: 0.004, cut: true });
      tube([o(-0.05, -0.012, 0.028), o(-0.028, 0.026, 0.032), o(0.008, 0.038, 0.022), o(0.04, 0.02, -0.01), o(0.055, -0.004, -0.032)], [0.007, 0.012, 0.013, 0.011, 0.007], { k: 0.004 });
      tube([o(-0.05, -0.014, 0.028), o(-0.02, -0.032, 0.026), o(0.02, -0.032, 0.01), o(0.055, -0.006, -0.032)], [0.007, 0.01, 0.01, 0.007], { k: 0.004 });
      tube([H(e * 0.045, 0.118, 0.225), H(e * 0.1, 0.142, 0.2), H(e * 0.175, 0.112, 0.125)], [0.02, 0.026, 0.02], { k: 0.026 });
      tube([H(e * 0.066, 0.035, 0.255), H(e * 0.1, -0.005, 0.25), H(e * 0.15, -0.06, 0.2)], [0.006, 0.01, 0.006], { k: 0.02, cut: true });
    }
    tube([H(0, 0.2, 0.16), H(0, 0.13, 0.235)], [0.008, 0.01], { k: 0.025, cut: true });
    // nose leather with its nostrils
    s.slab(H(0, 0.002, 0.42), [0.128 * Z, 0.062 * Z, 0.05 * Z], 0.024 * Z, { k: 0.008, basis: B });
    tube([H(0, -0.02, 0.45), H(0, -0.1, 0.44)], 0.008, { k: 0.007, cut: true });
    for (const e of SIDES) tube([H(e * 0.028, -0.008, 0.452), H(e * 0.05, 0.004, 0.445), H(e * 0.066, -0.006, 0.415)], [0.014, 0.015, 0.009], { k: 0.003, cut: true });
    // beard under the chin
    for (let i = 0; i < 9; i++) {
      const a = (i / 8 - 0.5) * 2.4, x = Math.sin(a) * 0.07, z = 0.29 + Math.cos(a) * 0.07;
      tube([H(x * 0.9, -0.21, z - 0.02), H(x * 1.1, -0.26, z), H(x * 1.15 + 0.008 * Math.sin(i * 3), -0.305 - 0.02 * hash(i, 3), z - 0.01)], [0.028, 0.024, 0.008], { k: 0.006 });
    }
  }, 0.0148, 0.8);
  s.detail(() => {
    // hair standing up over the brow like a crown, row behind row
    for (const [ring, n, r0, len, back] of [[2, 9, 0.17, 0.2, -0.2], [1, 9, 0.17, 0.2, -0.08], [0, 8, 0.165, 0.165, 0.045]] as const)
      for (let i = 0; i < n; i++) {
        const a = (-78 + (156 * i) / (n - 1)) * D, h = hash(i, ring), L = len * (0.8 + 0.4 * h), x = Math.sin(a), y = Math.cos(a), sw = 0.035 * Math.sin(i * 2.1 + ring);
        const p = (u: number, z: number, w = 0): V3 => H(x * u * 1.12 + y * w, y * u + 0.015 - x * w * Math.sign(x) * 0.5, z + back);
        tuft(s, [p(r0 * 0.8, 0.1), p(r0 + L * 0.35, 0.095, sw * 0.4), p(r0 + L * 0.75, 0.035 + 0.03 * h, sw), p(r0 + L, -0.03 + 0.05 * h, sw * 0.4)], (0.074 + 0.014 * h) * Z, applyR(R, norm([x * 0.3, y * 0.35, 1])), i + ring * 20);
      }
    // ears, laid back in the hair
    for (const e of SIDES) {
      ell(H(e * 0.21, 0.135, 0.075), [0.066, 0.062, 0.05], { k: 0.012 });
      ell(H(e * 0.215, 0.125, 0.115), [0.042, 0.04, 0.034], { k: 0.01, cut: true });
      tuft(s, [H(e * 0.19, 0.15, 0.1), H(e * 0.235, 0.17, 0.11), H(e * 0.275, 0.12, 0.1), H(e * 0.285, 0.05, 0.09)], 0.04 * Z, applyR(R, [e * 0.4, 0.3, 0.85]), e * 3);
    }
    // long wavy locks framing the cheeks
    for (const e of SIDES) for (const [ring, n] of [[1, 4], [0, 4]] as const) for (let i = 0; i < n; i++) {
      const h = hash(i + 7, ring + e), y0 = 0.09 - i * 0.075, x0 = 0.215 + 0.05 * ring - i * i * 0.012, z0 = 0.13 - ring * 0.12 + i * 0.012, L = 0.3 + 0.08 * h, b = e * (0.05 + 0.02 * h);
      tuft(s, [H(e * x0 * 0.85, y0 + 0.04, z0), H(e * x0 + b, y0 - L * 0.22, z0 + 0.02), H(e * x0 + b * 0.8, y0 - L * 0.6, z0 + 0.03), H(e * (x0 - 0.02), y0 - L * 0.9, z0 + 0.045), H(e * (x0 + 0.03), y0 - L * 1.12, z0 + 0.05)], (0.066 + 0.012 * h) * Z, applyR(R, norm([e * 0.75, 0.1, 0.7])), i + 60 + ring * 9);
    }
  }, 0.0185, 0.8);
}

function lion(s: Sculpt, m: 1 | -1) {
  s.tone = '#d9d4c8';
  s.nearTris = 60000;
  s.farTris = 2600;
  // the lion's own slab on the moulded block of the pedestal
  s.block([0, 0.045, 0], [1.66, 0.09, 2.3]);
  s.stack([{ w: 1.66, d: 2.3, w2: 1.46, d2: 2.12, h: 0.06 }], 0.09);
  s.block([0, 0.24, 0], [1.4, 0.2, 2.06]);
  s.at({ pos: [0, 0.335, 0] }, () => s.piece(() => {
    // trunk: haunches, long sloping back, deep chest; the belly drawn up between the legs
    s.tube([[0, 0.36, -0.62], [0, 0.7, -0.5], [0, 1.08, -0.15], [0, 1.42, 0.17], [0, 1.68, 0.38]], [0.31, 0.345, 0.37, 0.37, 0.31], { k: 0.08 });
    s.tube([[0, 0.46, -0.42], [0, 0.72, -0.05], [0, 0.98, 0.3]], [0.2, 0.22, 0.27], { k: 0.09 });
    // spine and ribs under the skin
    s.tube([[0, 1.62, -0.17], [0, 1.28, -0.4], [0, 0.88, -0.77]], [0.02, 0.03, 0.03], { k: 0.05 });
    for (const e of SIDES) for (let i = 0; i < 4; i++) s.tube([[e * 0.33, 1.16 - i * 0.12, -0.1 - i * 0.1], [e * 0.36, 0.96 - i * 0.11, 0.05 - i * 0.11], [e * 0.24, 0.74 - i * 0.08, 0.1 - i * 0.13]], [0.006, 0.013, 0.006], { k: 0.03, cut: true });
    for (const e of SIDES) {
      const q = e * m > 0 ? -0.06 : 0.06; // the foreleg on the side of the tail stands a little back
      // thigh with its sinews, shank folded under it, long hind foot
      s.ell([e * 0.33, 0.44, -0.5], [0.2, 0.36, 0.4], { k: 0.06, rx: -24, rz: e * 6 });
      s.ell([e * 0.42, 0.36, -0.26], [0.125, 0.22, 0.22], { k: 0.05, rx: -14 });
      s.tube([[e * 0.46, 0.66, -0.36], [e * 0.555, 0.44, -0.44], [e * 0.52, 0.2, -0.4]], [0.008, 0.016, 0.008], { k: 0.04, cut: true });
      s.tube([[e * 0.42, 0.2, -0.84], [e * 0.47, 0.13, -0.66], [e * 0.5, 0.1, -0.3], [e * 0.52, 0.095, 0.0]], [0.12, 0.1, 0.092, 0.1], { k: 0.04 });
      paw(s, [e * 0.52, 0.0, 0.06], e * 8, 0.92);
      // shoulder blade and upper arm lying bare behind the mane
      s.ell([e * 0.3, 1.2, 0.24], [0.17, 0.36, 0.28], { k: 0.07, rx: 18 });
      s.ell([e * 0.36, 1.02, 0.12], [0.11, 0.2, 0.16], { k: 0.05, rx: -20 });
      s.tube([[e * 0.44, 1.42, 0.12], [e * 0.485, 1.2, 0.06], [e * 0.44, 0.94, 0.0]], [0.007, 0.014, 0.007], { k: 0.035, cut: true });
      // foreleg with its bones and sinews, paw
      s.tube([[e * 0.33, 1.02, 0.36], [e * 0.355, 0.78, 0.4 + q], [e * 0.355, 0.5, 0.52 + q], [e * 0.35, 0.3, 0.58 + q], [e * 0.35, 0.12, 0.6 + q]], [0.2, 0.17, 0.13, 0.108, 0.115], { k: 0.05 });
      s.ell([e * 0.355, 0.33, 0.64 + q], [0.085, 0.09, 0.06], { k: 0.04 });
      s.ell([e * 0.35, 0.82, 0.2 + q], [0.1, 0.15, 0.1], { k: 0.06 });
      for (const [x, a, b] of [[-0.045, 0.82, 0.38], [0.05, 0.78, 0.4]]) s.tube([[e * 0.355 + x, a, 0.57 + q], [e * 0.355 + x * 1.2, (a + b) / 2, 0.635 + q], [e * 0.352 + x * 0.9, b, 0.69 + q]], [0.008, 0.014, 0.007], { k: 0.03, cut: true });
      paw(s, [e * 0.35, 0, 0.7 + q], e * 5, 1.06);
      s.tube([[e * 0.24, 0.3, 0.62 + q], [e * 0.235, 0.22, 0.67 + q]], [0.036, 0.022], { k: 0.015 });
      // feathering behind the elbow
      s.detail(() => { for (let i = 0; i < 6; i++) { const w = -1.35 + i * 0.36, h = hash(i, 9), L = 0.2 + 0.09 * h, d = (l: number, up: number): V3 => [e * (0.44 - 0.04 * l), 0.92 + Math.sin(w) * L * l + up, 0.26 + q - Math.cos(w) * L * l]; tuft(s, [[e * 0.4, 0.94, 0.32 + q], d(0.35, 0), d(0.8, 0.02), d(1.2, 0.07)], 0.042, norm([e, 0.2, 0]), i + 30); } }, 0.017, 0.8);
    }
    // tail laid round one haunch, its tip hanging over the edge of the slab
    s.tube(spline([[0, 0.16, -0.94], [m * 0.36, 0.09, -1.0], [m * 0.66, 0.05, -0.9], [m * 0.745, 0.0, -0.66], [m * 0.755, -0.06, -0.34]], 5), 0.052, { k: 0.02 });
    s.detail(() => { for (let i = 0; i < 5; i++) { const y = (i - 2) * 0.024; tuft(s, [[m * 0.745, -0.055 + y * 0.4, -0.42], [m * 0.765, -0.07 + y * 1.4, -0.28], [m * 0.765, -0.09 + y * 1.3, -0.14], [m * 0.755, -0.1 + y * 0.4, -0.01 + 0.03 * Math.sin(i)]], 0.045, [m, 0.3, 0], i); } }, 0.019, 0.8);
    // mane: rows of flames one over the other on breast and neck, drawn to a point between the forelegs; the shoulders stay bare
    const rows: Array<[y: number, cz: number, rx: number, rz: number, n: number, len: number, r: number, edge: number]> = [
      [1.02, 0.42, 0.25, 0.24, 10, 0.34, 0.09, 0.45], [1.18, 0.4, 0.31, 0.31, 12, 0.36, 0.1, 0.35], [1.36, 0.36, 0.345, 0.37, 13, 0.37, 0.102, 0.2], [1.54, 0.34, 0.36, 0.385, 13, 0.37, 0.102, -0.05],
      [1.72, 0.32, 0.365, 0.38, 14, 0.36, 0.1, -0.5], [1.88, 0.28, 0.355, 0.37, 13, 0.34, 0.098, -2], [2.04, 0.24, 0.32, 0.32, 11, 0.32, 0.092, -2], [2.17, 0.2, 0.22, 0.23, 8, 0.3, 0.085, -2],
    ];
    for (const [i, [y, cz, rx, rz]] of rows.entries()) if (i < 7) s.ell([0, y, cz + (i < 4 ? 0.06 : 0)], [rx * 0.92, 0.2, rz * (i < 4 ? 0.78 : 0.94)], { k: 0.05 });
    s.detail(() => rows.forEach(([y, cz, rx, rz, n, len, r, edge], k) => {
      for (let i = 0; i < n; i++) {
        const a = ((i + 0.5 * (k % 2)) / n) * TAU, h = hash(i, k), sn = Math.sin(a), cs = Math.cos(a);
        if (cs < edge) continue;
        // behind the face the upper rows have no front
        if (k >= 5 && cs > 0.45) continue;
        const front = Math.max(0, cs), L = len * (0.82 + 0.4 * h) * (1 + (k < 2 ? 0.25 * front : 0)), sw = 0.055 * Math.sin(i * 2.7 + k * 1.3), pull = k < 2 ? 0.5 * front : k < 4 ? 0.15 * front : 0;
        const p = (u: number, o: number, w: number): V3 => {
          const q = a + w / Math.max(rx, 0.3), g = 1 - pull * u;
          return [Math.sin(q) * (rx + o) * g, y - L * u, cz + Math.cos(q) * (rz + o) - (k < 2 ? 0.05 * u * front : 0)];
        };
        tuft(s, [p(-0.12, -0.05, 0), p(0.2, 0.04, sw * 0.5), p(0.5, 0.066 + 0.03 * h, sw), p(0.78, 0.06 + 0.03 * h, sw * 0.5), p(1.0, 0.085, -sw * 0.5)], r * (0.85 + 0.3 * h), norm([sn, 0.12, cs]), i * 3 + k * 50);
      }
      // crest running out on the nape
      if (k === 7) for (let i = 0; i < 10; i++) tuft(s, [[0.09 * Math.sin(i * 2.2), 2.0 - i * 0.05, 0.02 - i * 0.03], [0.11 * Math.sin(i * 2.2), 1.93 - i * 0.05, -0.08 - i * 0.026], [0.13 * Math.sin(i * 2.2), 1.82 - i * 0.05, -0.1 - i * 0.03], [0.12 * Math.sin(i * 2.2), 1.74 - i * 0.05, -0.1 - i * 0.034]], 0.074, [0, 0.4, -0.9], i + 200);
    }), 0.021, 0.8);
    face(s, [m * 0.05, 1.96, 0.56], m * 26, -4, 1.14);
    s.focus([m * 0.12, 1.95, 0.8], 0.3);
  }, 0.036));
}
function paw(s: Sculpt, p: V3, ry: number, k: number) {
  const R = euler(0, ry, 0), P = (x: number, y: number, z: number): V3 => add(p, applyR(R, [x * k, y * k, z * k]));
  s.ell(P(0, 0.085, 0.02), [0.125 * k, 0.085 * k, 0.14 * k], { k: 0.035, ry });
  s.detail(() => {
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * 0.066, z = i === 1 || i === 2 ? 0.025 : 0;
      s.tube([P(x * 0.8, 0.12, 0.06 + z), P(x, 0.115, 0.13 + z), P(x * 1.05, 0.055, 0.185 + z)], [0.034 * k, 0.041 * k, 0.034 * k], { k: 0.008 });
      s.tube([P(x * 1.05, 0.068, 0.205 + z), P(x * 1.06, 0.03, 0.235 + z)], [0.014 * k, 0.006 * k], { k: 0.004 });
    }
  }, 0.02, 0.8);
}

const base = {
  name: 'Lion of the Palace of Justice', place: 'Justizpalast, steps', artist: 'Emanuel Pendl', year: '1881', photo: 'jus-loewe', wall: 'context-1025', fixed: true, y: 2.9, facing: 48.4,
  about: 'One of two seated lions beside the front steps, by Emanuel Pendl.',
};
export default [
  { ...base, id: 'jus-loewe-rechts', x: -913.87, z: -78.15, build: (s: Sculpt) => lion(s, 1) },
  { ...base, id: 'jus-loewe-links', x: -903.63, z: -66.6, build: (s: Sculpt) => lion(s, -1) },
] satisfies Work[];

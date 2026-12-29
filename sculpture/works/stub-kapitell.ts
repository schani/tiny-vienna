import { works } from '../lib/work.ts';
import { add, bearing, mul, norm, spline, TAU, type Sculpt, type V3 } from './alt-lib.ts';
import { sculptHead } from '../lib/head.ts';

/** Order of the front of the Dominican church: capital with an angel's head before a shell, its wings crossed under the chin, corner scrolls and a string of fruit; after "Dominikanerkirche Vienna June 2006 008". Origin: middle of the foot, on the face of the pilaster. */
const ST = '#cfc5b0', S = [-1, 1];
const hash = (i: number, k = 0) => { const v = Math.sin(i * 91.7 + k * 47.3) * 4375.85; return v - Math.floor(v); };
const at3 = (p: V3, b: V3[]) => (x: number, y: number, z = 0): V3 => add(p, add(mul(b[0], x), add(mul(b[1], y), mul(b[2], z))));

function volute(s: Sculpt, e: number) {
  // disc turned out to the corner, the coil raised on it, scales on its rim
  const n = norm([e * 0.5, -0.1, 1]), x: V3 = norm([1, 0, -e * 0.5]), b = [x, norm([n[1] * x[2] - n[2] * x[1], n[2] * x[0] - n[0] * x[2], n[0] * x[1] - n[1] * x[0]]), n], P = at3([e * 0.56, 0.98, 0.2], b), R = 0.27;
  s.detail(() => { s.drum(P(0, 0, -0.2), P(0, 0, 0.0), R * 0.93, { k: 0.01 }); s.drum(P(0, 0, -0.06), P(0, 0, -0.02), R * 1.0, { k: 0.01 }); }, 0.022, 0.8);
  s.detail(() => {
    const N = 64, T = 2.35, coil = Array.from({ length: N + 1 }, (_, i): V3 => { const t = i / N, a = (e > 0 ? Math.PI * 0.42 : Math.PI * 0.58) - e * t * T * TAU, q = R * (0.93 * (1 - t) ** 0.85 + 0.1); return P(Math.cos(a) * q, Math.sin(a) * q, 0.012 + 0.05 * t); });
    s.tube(coil, coil.map((_, i) => 0.031 - 0.012 * (i / N)), { k: 0.004 }); s.ball(P(0, 0, 0.05), 0.036, { k: 0.006 });
    for (let i = 0; i < 9; i++) { const a = e > 0 ? 0.95 - i * 0.24 : Math.PI - 0.95 + i * 0.24; s.ell(P(Math.cos(a) * R * 1.02, Math.sin(a) * R * 1.02, -0.09), [0.034, 0.034, 0.05], { k: 0.006 }); }
  }, 0.0125, 0.8);
  // acanthus running from behind the head over the scroll to its outer corner
  s.detail(() => {
    const L = spline([[e * 0.16, 0.98, 0.2], [e * 0.3, 1.17, 0.27], [e * 0.48, 1.29, 0.27], [e * 0.68, 1.27, 0.2], [e * 0.81, 1.14, 0.12]], 5); s.tube(L, L.map((_, i) => 0.05 - 0.02 * (i / L.length)), { k: 0.02 });
    for (let i = 0; i < 8; i++) { const p = L[Math.min(L.length - 2, 2 + i * 2)], q = L[Math.min(L.length - 1, 5 + i * 2)], d = norm([q[0] - p[0], q[1] - p[1], q[2] - p[2]]); for (const u of [-1, 1]) s.tube([p, add(p, [d[0] * 0.05 - u * d[1] * 0.035, d[1] * 0.05 + u * Math.abs(d[0]) * 0.035, 0.035]), add(p, [d[0] * 0.115 - u * d[1] * 0.07, d[1] * 0.115 + u * Math.abs(d[0]) * 0.07, 0.03])], [0.016, 0.022, 0.006], { k: 0.005 }); }
    s.ball([e * 0.8, 1.16, 0.15], 0.045, { k: 0.01 });
  }, 0.0145, 0.8);
}
function abacus(s: Sculpt) {
  // hollow front between two horns; section: fascia, hollow, broad roll
  const w = 0.82, face = (x: number) => 0.2 + 0.19 * (x / w) ** 2, prof: Array<[number, number]> = [[1.3, -0.06], [1.34, 0.0], [1.45, 0.012], [1.463, 0.03], [1.475, 0.062], [1.5, 0.09], [1.53, 0.1], [1.56, 0.092], [1.585, 0.062], [1.592, 0.03]];
  const out = (y: number) => { let k = 0; while (k < prof.length - 2 && prof[k + 1][0] < y) k++; const [a, b] = [prof[k], prof[k + 1]]; return a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, (y - a[0]) / (b[0] - a[0]))); };
  s.piece(() => s.shape((x, y, z) => { const o = out(y), X = Math.abs(x), slope = (0.38 * X) / (w * w); return Math.max((z - face(X) - o) / Math.hypot(1, slope), (X - w - o * 0.55 + Math.max(0, z - 0.3) * 0.5) * 0.85, 1.3 - y, y - 1.592, -0.1 - z); }, [0, 1.45, 0.15], 0.98, { k: 0.004 }), 0.021);
}
function wing(s: Sculpt, e: number) {
  // the feathers sweep from the breast out to the scroll, a crescent of long ones below two rows of small ones; the angel's right wing lies over the other
  const up = e < 0 ? 0.014 : 0;
  s.detail(() => {
    s.sheet([0, 0.5, 1].map((v) => Array.from({ length: 9 }, (_, i): V3 => { const u = i / 8, x = -0.04 + u * 0.5; return [e * x, 0.86 + 0.12 * u * u - v * (0.26 - 0.13 * u), 0.33 - 0.1 * u * u]; })), 0.05, { k: 0.01 });
    // long feathers from the scroll down to the breast, their round tips stepped, each half covering the next
    for (let i = 5; i >= 0; i--) {
      const r = 0.034, z = 0.352 + up + 0.016 * (5 - i), P = spline([[e * (0.5 - 0.012 * i), 0.925 - 0.05 * i, z - 0.085], [e * (0.34 - 0.004 * i), 0.8 - 0.048 * i, z - 0.03], [e * (0.16 + 0.012 * i), 0.7 - 0.036 * i, z + 0.004], [e * (-0.05 + 0.045 * i), 0.675 - 0.036 * i, z + 0.012]], 4), n = P.length - 1;
      s.tube(P, P.map((_, k) => r * (k === n ? 0.62 : 0.72 + 0.28 * (k / n))), { k: 0.001, squash: [norm([0, 0.35, 1]), 0.62] });
    }
    // round scales over their roots
    for (const [n, dy, z, r] of [[5, 0.0, 0.09, 0.038], [6, 0.052, 0.112, 0.034]] as const) for (let i = 0; i < n; i++) { const u = 1 - i / (n - 0.4), x = 0.06 + u * 0.42, q: V3 = [e * x, 0.77 + dy + 0.17 * u * u, 0.352 + up - 0.1 * u * u + z - 0.05 * u + 0.004 * i], d: V3 = norm([-e * 0.8, -0.55 - 0.35 * u, 0.08]); s.tube([q, add(q, mul(d, 0.05)), add(q, mul(d, 0.085))], [r * 0.8, r, r * 0.72], { k: 0.001, squash: [[0, 0, 1], 0.5] }); }
  }, 0.0105, 0.8);
}
function fruit(s: Sculpt) {
  const path = spline([[-0.5, 0.72, 0.3], [-0.37, 0.54, 0.31], [-0.18, 0.43, 0.33], [0, 0.395, 0.345], [0.18, 0.43, 0.33], [0.37, 0.54, 0.31], [0.5, 0.72, 0.3]], 6), N = path.length - 1, R = (t: number) => 0.045 + 0.105 * Math.sin(t * Math.PI) ** 0.8;
  s.detail(() => {
    s.tube(path.map((p): V3 => [p[0], p[1], p[2] - 0.05]), path.map((_, i) => R(i / N) * 0.78), { k: 0.02 });
    // apples, grapes and leaves in three rows round the string
    for (let i = 1; i < 9; i++) { const t = i / 9, p = path[Math.round(t * N)], r = R(t); for (let k = 0; k < 3; k++) {
      const a = -0.95 + k * 0.95 + (i % 2) * 0.3, q = add(p, [0.03 * (hash(i, k + 4) - 0.5), Math.sin(a) * r * 0.8, Math.cos(a) * r * 0.78 - 0.035]), f = 0.05 + 0.008 * hash(i, k) + 0.014 * Math.sin(t * Math.PI), kind = hash(i, k + 7);
      if (Math.abs(t - 0.5) < 0.1 && k === 1) continue;
      if (kind < 0.62) { const c = norm([(t - 0.5) * 0.8 + 0.4 * (hash(i, k + 2) - 0.5), Math.sin(a) * 0.7 - 0.1, 1]); s.ball(q, f, { k: 0.0008 }); s.ball(add(q, mul(c, f * 1.02)), f * 0.24, { k: 0.004, cut: true }); s.ball(add(q, mul(c, f * 0.86)), f * 0.13, { k: 0.002 }); }
      else if (kind < 0.82) for (let m = 0; m < 9; m++) s.ball(add(q, [(m % 3 - 1) * f * 0.62, (Math.floor(m / 3) - 1) * f * 0.62, f * (0.5 - 0.22 * (Math.abs(m % 3 - 1) + Math.abs(Math.floor(m / 3) - 1)))]), f * 0.42, { k: 0.002 });
      else { const d: V3 = norm([t < 0.5 ? 0.8 : -0.8, -0.5 + hash(i, k) * 0.7, 0]); s.tube([add(q, mul(d, -0.07)), add(q, [0, 0, 0.03]), add(q, mul(d, 0.085))], [0.014, 0.05, 0.008], { k: 0.003, squash: [[0, 0, 1], 0.35] }); s.tube([add(q, [d[0] * -0.05, d[1] * -0.05, 0.035]), add(q, [0, 0, 0.05]), add(q, [d[0] * 0.07, d[1] * 0.07, 0.015])], 0.005, { k: 0.002 }); }
    } }
    // full rose in the middle
    const c: V3 = [0.0, 0.405, 0.47]; s.ball(add(c, [0, 0, -0.03]), 0.07, { k: 0.006 }); for (const [n, q, z, r] of [[7, 0.068, 0.0, 0.03], [5, 0.036, 0.022, 0.026]] as const) for (let i = 0; i < n; i++) { const a = (i / n) * TAU + q * 30; s.ell(add(c, [Math.cos(a) * q, Math.sin(a) * q, z]), [r * 1.1, r * 1.1, r * 0.6], { k: 0.0025 }); } s.ball(add(c, [0, 0, 0.03]), 0.017, { k: 0.002 });
  }, 0.0135, 0.8);
  // ribbons that tie the string to the scrolls, rings of its ends
  s.detail(() => { for (const e of S) { s.tube(spline([[e * 0.68, 0.93, 0.27], [e * 0.6, 0.83, 0.32], [e * 0.52, 0.74, 0.32], [e * 0.42, 0.6, 0.31]], 4), 0.034, { k: 0.01 }); for (const t of [0.0, 0.05]) s.ring([e * (0.5 - t * 1.2), 0.715 - t * 1.8, 0.31], 0.05 + t * 0.2, 0.013, norm([e * 0.6, 1, 0]), { k: 0.004 }); s.tube(spline([[e * 0.55, 0.74, 0.27], [e * 0.6, 0.62, 0.22], [e * 0.55, 0.52, 0.17], [e * 0.6, 0.43, 0.13]], 4), [0.02, 0.024, 0.022, 0.02, 0.024, 0.02, 0.024, 0.024, 0.02, 0.024, 0.022, 0.014, 0.006], { k: 0.006, squash: [[0, 0, 1], 0.45] }); } }, 0.013, 0.8);
}
function foot(s: Sculpt) {
  s.piece(() => { s.slab([0, 0.69, 0.02], [1.3, 1.26, 0.2], 0.012, { k: 0.01 }); s.ell([0, 0.95, 0.06], [0.62, 0.42, 0.17], { k: 0.06 }); }, 0.03);
  s.detail(() => { s.slab([0, 0.02, 0.0], [1.42, 0.03, 0.17], 0.01, { k: 0.003 }); s.tube([[-0.71, 0.065, 0.06], [0.71, 0.065, 0.06]], 0.032, { k: 0.004 }); s.slab([0, 0.112, 0.02], [1.35, 0.022, 0.16], 0.006, { k: 0.003 }); }, 0.017);
  // broad leaves at the lower corners, their tips turned over
  s.detail(() => { for (const e of S) for (const [x, y, a, l, w] of [[0.52, 0.14, 0.3, 0.29, 0.105], [0.39, 0.14, -0.6, 0.2, 0.08]] as const) {
    const d: V3 = [e * Math.sin(a), Math.cos(a), 0], c: V3 = [d[1], -d[0], 0], P = (u: number, v: number): V3 => [e * x + d[0] * l * u + c[0] * w * v, y + d[1] * l * u + c[1] * w * v, 0.135 + 0.05 * Math.sin(u * 2.2) + 0.075 * Math.max(0, u - 0.55) ** 1.3 * 2 - 0.05 * v * v];
    s.sheet([0, 0.2, 0.4, 0.6, 0.8, 0.95].map((u) => [-1, -0.5, 0, 0.5, 1].map((v) => P(u - Math.abs(v) * 0.08, v * (0.45 + 0.55 * Math.sin(Math.min(1, u * 0.95 + 0.12) * Math.PI)) * 1))), 0.024, { k: 0.004 });
    s.tube([P(0.02, 0), P(0.4, 0), P(0.8, 0)].map((q): V3 => [q[0], q[1], q[2] + 0.012]), [0.013, 0.011, 0.006], { k: 0.004 }); for (const q of S) for (const u of [0.18, 0.38, 0.58]) s.tube([P(u, 0), P(u + 0.12, q * 0.42), P(u + 0.18, q * 0.75)].map((v): V3 => [v[0], v[1], v[2] + 0.009]), [0.008, 0.007, 0.004], { k: 0.004 });
  } }, 0.0135, 0.8);
}
function head(s: Sculpt) {
  // shell behind the head, scalloped, hollow
  s.detail(() => { const c: V3 = [0, 1.2, 0.2]; for (let i = 0; i < 13; i++) { const a = -0.42 + (i / 12) * (Math.PI + 0.84), d: V3 = [Math.cos(a), Math.sin(a), 0.26]; s.tube([add(c, mul(d, 0.08)), add(c, mul(d, 0.2)), add(c, mul(d, 0.29))], [0.02, 0.034, 0.041], { k: 0.007 }); } s.shape((x, y, z) => Math.max(Math.hypot(x, y - 1.2) - 0.3, Math.abs(z - 0.2 - 0.24 * Math.hypot(x, y - 1.2)) - 0.022), [0, 1.2, 0.23], 0.33, { k: 0.01 }); }, 0.0145, 0.8);
  // the kit's child head, enlarged, thick curls to the cheeks and a tuft over the brow
  const X: V3 = [1, 0, 0], Y: V3 = [0, 1, 0], Z: V3 = [0, 0, 1], B: [V3, V3, V3] = [X, Y, Z], H = (x: number, y: number, z: number): V3 => [x, y, z];
  s.at({ pos: [0, 1.075, 0.37], scale: 1.95, rx: 9 }, () => {
    s.detail(() => { sculptHead(s, H, B, 1, ST, { fem: false, child: true, age: 0, shout: false, ears: false, traits: { hollow: -1, jaw: 0.95, nose: 0.75, long: 0.8, chin: 0.85, eyes: 1.2, lips: 1.15, brow: 0.2 } }); s.limb([0, -0.07, -0.02], [0, -0.17, -0.05], 0.05, 0.06, { k: 0.01 }); }, 0.0092, 0.8);
    s.detail(() => {
      for (let i = 0; i < 44; i++) { const y = 1 - ((i + 0.5) / 44) * 1.5, a = i * 2.39996, w = Math.sqrt(Math.max(0, 1 - y * y)), d: V3 = [Math.cos(a) * w, y, Math.sin(a) * w]; if (d[2] < -0.5 || (d[2] > 0.42 && d[1] < 0.72)) continue; const c: V3 = [d[0] * 0.1, 0.028 + d[1] * 0.112, -0.012 + d[2] * 0.108], u = norm([d[1] * 0.2 - d[2], d[2] * 0.3 - d[0] * 0.2, d[0] - d[1] * 0.3]), v: V3 = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]], g = i % 2 ? 1 : -1; s.tube(Array.from({ length: 8 }, (_, k): V3 => { const q = g * k * 0.95, r = 0.021 - 0.0019 * k; return add(c, add(add(mul(u, Math.cos(q) * r), mul(v, Math.sin(q) * r)), mul(d, 0.0016 * k))); }), 0.0098, { k: 0.003 }); }
      for (const e of S) for (let i = 0; i < 3; i++) s.tube([[e * 0.088, -0.01 - i * 0.032, 0.02], [e * (0.112 + 0.006 * i), -0.03 - i * 0.032, 0.03], [e * 0.1, -0.052 - i * 0.032, 0.045], [e * 0.088, -0.035 - i * 0.032, 0.045]], [0.013, 0.015, 0.012, 0.007], { k: 0.003 });
      for (let i = 0; i < 7; i++) { const a = -1.05 + i * 0.35, q = i % 2 ? 1 : -1, c: V3 = [Math.sin(a) * 0.088, 0.083 - 0.02 * Math.abs(a), Math.cos(a) * 0.092 - 0.004]; s.tube(Array.from({ length: 8 }, (_, k): V3 => { const w = q * k * 0.9 + 1.57, r = 0.022 - 0.002 * k; return [c[0] + Math.cos(w) * r * Math.cos(a), c[1] + Math.sin(w) * r, c[2] - Math.cos(w) * r * Math.sin(a) + 0.002 * k]; }), 0.0105, { k: 0.003 }); }
      for (const e of [-1, 0, 1]) s.tube([[e * 0.02, 0.125, 0.07], [e * 0.035, 0.155, 0.085], [e * 0.04 + 0.008, 0.14, 0.112], [e * 0.022, 0.12, 0.108]], [0.014, 0.019, 0.015, 0.007], { k: 0.003 });
    }, 0.0125, 0.8);
  });
}
const build = (s: Sculpt) => { s.tone = ST; s.nearTris = 38000; s.farTris = 300; foot(s); abacus(s); for (const e of S) { volute(s, e); wing(s, e); } fruit(s); head(s); };

/** front of the church: middle of its base line on the map, the direction to its own left (seen from the square) and outwards */
const O = [659.748, -312.344], L = [0.6223, -0.7827], N = [-0.7826, -0.6225];
const place = (x: number, z: number) => ({ x: +(O[0] - x * L[0] + z * N[0]).toFixed(3), z: +(O[1] - x * L[1] + z * N[1]).toFixed(3), y: 14.86, facing: bearing(231.5) });
const [first, ...rest] = [[-11.635, 0.3], [-7.275, 0.6], [-3.75, 0.75], [3.75, 0.75], [7.275, 0.6], [11.635, 0.3]].map(([x, z]) => place(x, z));
export default works({ id: 'prediger-kapitell', name: 'Angel capital', place: 'Dominican Church', artist: 'unknown', year: '1631–1634', about: 'The capitals of the front carry the head of an angel before a shell, over a string of fruit.', ...first, also: rest, photo: 'dominikanerkirche', fixed: true, wall: 'dominikanerkirche', build });

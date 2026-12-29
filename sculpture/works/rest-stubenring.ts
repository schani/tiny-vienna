import { add, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import { spline } from '../lib/head.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { D2R, SIDES, TAU, veil, type Side } from './park-lib.ts';
import { plume, raptor, talon, wing } from './rest-tiere.ts';

/** Eagle, arms and garlands over the middle of the former War Ministry (Wilhelm Hejda, 1911-13); origin at the foot of the hanging garlands on the face of the parapet, whose top is at 2.15 m. */
function eagle(s: Sculpt) {
  s.nearTris = 78000; s.farTris = 5200; s.piece(() => s.ball([0, 4.6, 0.7], 0.02), 0.1); /* a grain that sets a coarse grid for the far skin */ s.tone = 'bronze';
  s.piece(() => {
    for (const e of SIDES) {
      wing(s, [[e * 0.5, 4.95, 0.9], [e * 2.0, 5.6, 0.75], [e * 3.55, 6.12, 0.9], [e * 3.95, 6.2, 1.05]], [[e * 1, 0.4, 0.15], [e * 0.85, -0.62, 0.05], [e * 0.3, -1, 0.0]], [0, -0.12, 1], { lp: 2.25, ls: 2.0, np: 9, nsec: 13, r: 0.2, bend: [e * 0.45, 0.1, 0] });
      // thigh in its feather breeches, shank, talons
      s.tube([[e * 0.42, 4.3, 0.95], [e * 0.45, 3.6, 1.1], [e * 0.4, 3.05, 1.15]], [0.46, 0.36, 0.2], { k: 0.08 });
      for (let k = 3; k >= 0; k--) for (let i = 0; i < 8; i++) { const a = ((i + 0.5 * (k % 2)) / 8) * TAU, y = 4.25 - k * 0.3, r = 0.43 - k * 0.075; plume(s, [e * (0.43 + 0.01 * k) + Math.sin(a) * r, y, 1.0 + k * 0.05 + Math.cos(a) * r], [Math.sin(a) * 0.05, -1, 0.05], [Math.sin(a), 0.1, Math.cos(a)], 0.52, 0.34, { t: 0.4 }); }
      talon(s, [e * 0.42, 2.86, 1.2], [e * 0.22, 0, 1], 0.42);
      raptor(s, [e * 0.3, 4.7, 1.12], [e * 0.6, 5.72, 1.45], [e * 1, 0.1, 0.5], 0.345, { shag: 5 });
    }
    // breast: one body for both necks
    s.tube([[0, 5.0, 0.9], [0, 4.65, 1.0], [0, 4.15, 0.95], [0, 3.6, 0.75]], [0.5, 0.74, 0.62, 0.32], { k: 0.14, squash: [[0, 0, 1], 0.86] });
    for (let k = 6; k >= 0; k--) { const n = 9; for (let i = 0; i < n; i++) { const u = (i + 0.5 * (k % 2) - n / 2 + 0.25) / (n / 2), a = u * 1.35, y = 5.15 - k * 0.2, r = 0.72 * Math.sqrt(Math.max(0.2, 1 - ((y - 4.65) / 1.15) ** 2)); plume(s, [Math.sin(a) * r, y, 1.0 + Math.cos(a) * r * 0.86 - 0.02], [Math.sin(a) * 0.15, -1, 0.05], [Math.sin(a), 0.15, Math.cos(a)], 0.42, 0.24, { t: 0.42 }); } }
    // spread tail behind the legs
    for (let i = -3; i <= 3; i++) plume(s, [i * 0.1, 3.6, 0.55 - 0.02 * Math.abs(i)], [i * 0.16, -1, 0.05], [0, 0, 1], 1.15, 0.38);
  }, 0.037);
}

/** thick festoon of oak and laurel leaves along pts */
function garland(s: Sculpt, pts: V3[], r: (t: number) => number, o: { ribbons?: number[]; step?: number } = {}) {
  const c = spline(pts, 8), n = c.length - 1; s.tube(c, c.map((_, i) => r(i / n) * 0.86), { k: 0.05 });
  let L = 0; const acc = c.map((p, i) => (L += i ? Math.hypot(...sub(p, c[i - 1])) : 0)), st = o.step ?? 0.26, m = Math.round(L / st);
  for (let k = 0; k < m; k++) {
    const at = ((k + 0.3) / m) * L, i = Math.max(1, acc.findIndex((v) => v >= at)), p = c[i], d = norm(sub(c[i], c[i - 1])), t = i / n, R = r(t), u = norm(Math.abs(d[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0]), z: V3 = [0, 0, 1], v = norm(sub(u, mul(d, u[0] * d[0] + u[1] * d[1])));
    if (o.ribbons?.some((q) => Math.abs(q - t) < 0.03)) continue;
    for (let j = 0; j < 6; j++) { const a = ((j + 0.5 * (k % 2)) / 5.4 - 0.5) * 3.4, e = add(mul(v, Math.sin(a)), mul(z, Math.cos(a))); plume(s, add(p, mul(e, R * 0.78)), add(d, mul(e, 0.2)), e, R * 1.05, R * 0.72, { t: 0.32 }); if ((j * 7 + k * 3) % 5 === 0) s.ball(add(p, mul(e, R * 1.02)), R * 0.2, { k: 0.01 }); }
  }
  for (const q of o.ribbons ?? []) { const i = Math.round(q * n), d = norm(sub(c[Math.min(n, i + 1)], c[Math.max(0, i - 1)])); for (const h of [-0.11, 0.02]) s.ring(add(c[i], mul(d, h)), r(q) * 0.98, 0.055, norm(add(d, [0.15, 0.1, 0])), { k: 0.03 }); }
}
function arms(s: Sculpt) {
  s.nearTris = 84000; s.farTris = 6800; s.piece(() => s.ball([0, 2.35, 0.45], 0.02), 0.1); /* a grain that sets a coarse grid for the far skin */ s.tone = 'bronze';
  s.piece(() => {
    garland(s, [[-0.75, 2.05, 0.75], [0, 1.72, 0.8], [0.75, 2.05, 0.75]], () => 0.42);
    s.tube([[-1.5, 2.3, 0.5], [0, 2.4, 0.45], [1.5, 2.3, 0.5]], 0.4, { k: 0.1 });
    s.tube([[-0.9, 2.62, 1.0], [0, 2.72, 1.1], [0.9, 2.62, 1.0]], 0.13, { k: 0.05 });
    for (const e of SIDES) side(s, e);
  }, 0.046);
}
/** all that lies on one side: colours thrown over the arms, helmet, bundle of rods and axe, spears, wreath, medal, garland */
function side(s: Sculpt, e: Side) {
  const X = (x: number, y: number, z: number): V3 => [e * x, y, z];
  garland(s, [X(3.4, 1.75, 0.55), X(4.1, 1.35, 0.5), X(5.0, 1.0, 0.45), X(5.85, 1.35, 0.42), X(6.45, 2.1, 0.4), X(6.75, 2.6, 0.35)], (t) => 0.33 + 0.06 * Math.sin(t * 3.1), { ribbons: [0.3, 0.62] });
  garland(s, [X(7.2, 2.72, 0.42), X(7.25, 2.1, 0.45), X(7.28, 1.3, 0.45), X(7.28, 0.2, 0.42)], (t) => 0.3 + 0.13 * Math.sin(t * 2.6), { ribbons: [0.12] });
  s.tube([X(6.75, 2.62, 0.3), X(7.0, 2.78, 0.38), X(7.2, 2.72, 0.36)], 0.14, { k: 0.05 });
  // two colours, their folds falling from the staff head down across the parapet and up again to the talons
  veil(s, [
    [X(4.15, 3.55, 0.75), X(3.95, 2.9, 0.9), X(3.75, 2.15, 0.85), X(3.55, 1.55, 0.6)],
    [X(3.2, 3.45, 1.0), X(3.15, 2.6, 1.15), X(3.05, 1.7, 1.0), X(3.0, 0.95, 0.6)],
    [X(2.2, 3.15, 1.1), X(2.1, 2.3, 1.25), X(2.05, 1.45, 1.05), X(2.1, 0.72, 0.6)],
    [X(1.2, 2.85, 1.15), X(1.15, 2.35, 1.35), X(1.2, 1.75, 1.2), X(1.35, 1.0, 0.65)],
    [X(0.2, 2.95, 1.2), X(0.35, 2.75, 1.4), X(0.55, 2.45, 1.35), X(0.75, 2.05, 1.05)],
  ], { folds: 6, amp: 0.13, thick: 0.13, top: 0.7, hem: 0.08, seed: 3 + e, drift: 0.8 }, 0.046);
  for (let i = 0; i < 16; i++) { const t = i / 15, a = t < 0.5 ? lerp(X(3.55, 1.5, 0.66), X(2.1, 0.7, 0.68), t * 2) : lerp(X(2.1, 0.7, 0.68), X(1.35, 0.98, 0.72), t * 2 - 1); s.tube([a, add(a, [e * 0.03, -0.17, 0.02])], [0.045, 0.03], { k: 0.02 }); }
  // embroidered wreaths and letters on the cloth, as low bosses
  for (const [x, y] of [[2.7, 2.35], [1.75, 2.1]]) for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; s.ell(X(x + Math.cos(a) * 0.27, y + Math.sin(a) * 0.22, 1.27), [0.075, 0.05, 0.06], { k: 0.03, rz: e * a / D2R }); }
  // staff head with its rings, tilted outward
  s.at({ pos: X(4.1, 2.9, 0.8), rz: -e * 62 }, () => {
    s.tube([[0, -1.1, 0], [0, 0, 0], [0, 0.62, 0]], [0.36, 0.42, 0.46], { k: 0.04 }); for (const y of [-0.5, 0.1, 0.5]) s.ring([0, y, 0], 0.45, 0.06, [0, 1, 0], { k: 0.03 });
    for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; s.ell([Math.sin(a) * 0.47, 0.3, Math.cos(a) * 0.47], [0.09, 0.14, 0.05], { k: 0.03, ry: a / D2R }); }
  });
  // spear blades and halberds thrusting out
  for (const [a, b, w] of [[X(4.0, 3.05, 0.95), X(5.75, 3.28, 1.35), 0.36], [X(4.2, 2.75, 1.0), X(5.95, 2.95, 1.2), 0.3], [X(4.0, 3.5, 0.85), X(5.35, 3.85, 1.0), 0.26]] as [V3, V3, number][]) {
    const d = norm(sub(b, a)), n = norm([-d[1] * 0.4, d[0] * 0.4 * e, 1]); s.tube([a, lerp(a, b, 0.35)], 0.09, { k: 0.02 }); s.ring(lerp(a, b, 0.36), 0.12, 0.04, d, { k: 0.02 });
    s.tube([lerp(a, b, 0.36), lerp(a, b, 0.5), lerp(a, b, 0.72), b], [0.1, w, w * 0.62, 0.02], { k: 0.01, squash: [n, 0.36] }); s.tube([lerp(a, b, 0.4), add(lerp(a, b, 0.7), mul(n, w * 0.3)), b], [0.05, 0.05, 0.015], { k: 0.02 });
  }
  // bundle of rods with the axe, bound with laurel
  { const a = X(3.7, 3.35, 0.45), b = X(6.0, 4.2, 0.55), d = norm(sub(b, a)); for (let i = 0; i < 6; i++) { const g = (i / 6) * TAU, o: V3 = [-d[1] * Math.cos(g) * 0.12, d[0] * Math.cos(g) * 0.12, Math.sin(g) * 0.12]; s.tube([add(a, o), add(lerp(a, b, 0.94), o)], 0.08, { k: 0.02 }); }
    for (const t of [0.32, 0.55, 0.78]) for (let i = 0; i < 8; i++) { const g = (i / 8) * TAU, u: V3 = [-d[1] * Math.cos(g), d[0] * Math.cos(g), Math.sin(g)]; plume(s, add(lerp(a, b, t), mul(u, 0.21)), add(d, mul(u, 0.35)), u, 0.34, 0.17, { t: 0.4 }); }
    const q = (t: number, h: number): V3 => add(lerp(a, b, t), [-d[1] * h, d[0] * h, 0.12]); s.sheet([[q(0.88, 0.05), q(0.98, 0.05)], [q(0.85, 0.3), q(1.02, 0.3)], [q(0.8, 0.5), q(1.08, 0.52)]], 0.09, { k: 0.02 }); s.tube([q(0.9, 0), q(0.99, -0.34)], [0.11, 0.02], { k: 0.02 }); s.ball(q(1.03, 0), 0.13, { k: 0.02 }); }
  // laurel wreath hung on the outside, oval medal with a head, short sword below
  { const C = X(5.65, 2.5, 0.62), R = 0.62; for (let i = 0; i < 22; i++) { const a = (i / 22) * TAU, p = add(C, [Math.cos(a) * R * 1.12, Math.sin(a) * R * 0.86, 0]), t: V3 = [-Math.sin(a), Math.cos(a) * 0.8, 0]; for (const [dx, dz] of [[0.4, 0.6], [-0.4, 0.6], [0, 1]]) plume(s, p, add(t, [Math.cos(a) * dx, Math.sin(a) * dx, dz * 0.2]), [Math.cos(a) * dx, Math.sin(a) * dx, dz], 0.3, 0.17, { t: 0.4 }); } s.ring(C, R * 0.98, 0.08, [0, 0, 1], { k: 0.02 }); }
  s.ell(X(4.75, 2.25, 0.85), [0.42, 0.32, 0.1], { k: 0.02, rz: e * 14 }); s.ring(X(4.75, 2.25, 0.93), 0.32, 0.05, [0, 0.05, 1], { k: 0.03 }); s.ell(X(4.75, 2.26, 0.96), [0.12, 0.16, 0.07], { k: 0.03 }); for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; s.ball(X(4.75 + Math.cos(a) * 0.42, 2.25 + Math.sin(a) * 0.32, 0.9), 0.055, { k: 0.015 }); }
  s.tube([X(5.55, 2.6, 0.45), X(5.62, 1.9, 0.5), X(5.66, 1.35, 0.5)], [0.09, 0.14, 0.05], { k: 0.02, squash: [[0, 0, 1], 0.45] }); s.tube([X(5.32, 2.3, 0.5), X(5.82, 2.34, 0.5)], 0.06, { k: 0.02 });
  helmet(s, X(2.05, 3.75, 1.05), e);
}
/** ancient helmet lying empty, the opening turned outward and down, crest standing up toward the eagle */
function helmet(s: Sculpt, p: V3, e: Side) {
  s.at({ pos: p, ry: e * 38, rx: 24, rz: -e * 16, scale: 1.12 }, () => s.detail(() => {
    s.ell([0, 0.05, 0], [0.5, 0.52, 0.6], { k: 0.03 }); s.tube([[0, -0.1, -0.35], [0, -0.45, -0.58]], [0.4, 0.3], { k: 0.1, squash: [[0, 0.5, 1], 0.5] });
    s.ell([0, -0.22, 0.32], [0.39, 0.44, 0.5], { k: 0.03, cut: true }); s.slab([0, -0.66, 0.1], [1.4, 0.5, 1.6], 0.03, { k: 0.03, cut: true });
    // brow band, visor plate, cheek pieces
    s.tube([-100, -60, -25, 0, 25, 60, 100].map((a): V3 => [Math.sin(a * D2R) * 0.52, 0.12 + 0.1 * Math.cos(a * D2R), Math.cos(a * D2R) * 0.62]), 0.06, { k: 0.03 });
    for (const q of SIDES) { s.sheet([[[q * 0.44, 0.08, 0.32], [q * 0.5, 0.02, -0.02]], [[q * 0.42, -0.25, 0.42], [q * 0.49, -0.25, 0.05]], [[q * 0.3, -0.55, 0.5], [q * 0.4, -0.52, 0.22]]], 0.07, { k: 0.02 }); s.ball([q * 0.52, 0.08, 0.02], 0.09, { k: 0.02 }); }
    // crest: comb of hair on a ridge
    const A = (a: number, r: number): V3 => [0, 0.05 + Math.sin(a) * r * 0.98, -Math.cos(a) * r * 1.12]; s.tube(Array.from({ length: 11 }, (_, i) => A((22 + i * 13) * D2R, 0.56)), 0.075, { k: 0.02 });
    for (let i = 0; i < 17; i++) { const a = (18 + i * 8.6) * D2R; s.tube([A(a, 0.55), A(a - 0.05, 0.75), A(a - 0.12, 0.93)], [0.07, 0.085, 0.06], { k: 0.012, squash: [[1, 0, 0], 0.9] }); }
  }, 0.036));
}

/** double eagle on the capital of the two fountains: crowned heads, wings raised, sword and laurel in the talons */
function fountainEagle(s: Sculpt) {
  s.nearTris = 34000; s.farTris = 1800; s.tone = '#5f7f74';
  s.piece(() => {
    for (const e of SIDES) {
      wing(s, [[e * 0.14, 1.12, 0.0], [e * 0.4, 1.33, -0.08], [e * 0.7, 1.47, -0.12], [e * 0.8, 1.5, -0.1]], [[e * 1, 0.42, 0.05], [e * 1, -0.42, 0.0], [e * 0.3, -1, 0.0]], [0, -0.15, 1], { lp: 0.66, ls: 0.6, np: 7, nsec: 10, r: 0.052, bend: [e * 0.12, 0, 0] });
      s.tube([[e * 0.11, 0.8, 0.02], [e * 0.15, 0.5, 0.1], [e * 0.16, 0.26, 0.12]], [0.15, 0.115, 0.055], { k: 0.03 });
      for (let k = 2; k >= 0; k--) for (let i = 0; i < 7; i++) { const a = ((i + 0.5 * (k % 2)) / 7) * TAU, r = 0.135 - k * 0.025; plume(s, [e * (0.12 + 0.015 * k) + Math.sin(a) * r, 0.78 - k * 0.12, 0.04 + k * 0.03 + Math.cos(a) * r], [0, -1, 0.1], [Math.sin(a), 0.1, Math.cos(a)], 0.17, 0.11, { t: 0.42 }); }
      talon(s, [e * 0.17, 0.12, 0.14], [e * 0.3, 0, 1], 0.15, 0.4);
      raptor(s, [e * 0.09, 1.0, 0.12], [e * 0.29, 1.2 + (e > 0 ? 0.12 : 0), 0.28], [e * 0.95, e > 0 ? 0.12 : -0.08, 0.35], 0.088, { open: true, crown: true, shag: 3 });
    }
    s.tube([[0, 1.08, 0.04], [0, 0.93, 0.06], [0, 0.72, 0.0], [0, 0.55, -0.1]], [0.13, 0.205, 0.18, 0.11], { k: 0.035 });
    for (let k = 4; k >= 0; k--) for (let i = 0; i < 9; i++) { const a = ((i + 0.5 * (k % 2)) / 8 - 0.5) * 2.7, y = 1.16 - k * 0.09, r = 0.2 * Math.sqrt(Math.max(0.2, 1 - ((y - 0.95) / 0.42) ** 2)); plume(s, [Math.sin(a) * r, y, 0.05 + Math.cos(a) * r], [Math.sin(a) * 0.15, -1, 0], [Math.sin(a), 0.1, Math.cos(a)], 0.15, 0.1, { t: 0.42 }); }
    for (let i = -3; i <= 3; i++) plume(s, [i * 0.035, 0.6, -0.12], [i * 0.17, -1, -0.45], [0, 0.4, 1], 0.5, 0.14);
    // sword in the one, laurel in the other claw
    s.tube([[-0.02, 0.1, 0.33], [-0.42, 0.2, 0.42]], [0.03, 0.036], { k: 0.008 }); s.ball([-0.45, 0.21, 0.427], 0.05, { k: 0.01 }); s.tube([[-0.1, 0.02, 0.37], [-0.14, 0.24, 0.36]], 0.024, { k: 0.008 }); s.tube([[-0.02, 0.1, 0.33], [0.05, 0.08, 0.32]], 0.03, { k: 0.01 });
    { const p = spline([[0.08, 0.1, 0.3], [0.3, 0.12, 0.34], [0.52, 0.1, 0.28], [0.68, 0.02, 0.2]], 4); s.tube(p, 0.018, { k: 0.01 }); p.forEach((q, i) => { if (i > 1) for (const f of [[0, 1, 0.3], [0, -1, 0.4], [0, 0.2, 1]] as V3[]) plume(s, q, add([0.8, 0, 0], f), [0, 0.3, 1], 0.17, 0.066, { t: 0.45 }); }); }
  }, 0.0125);
}
const at = { place: 'Regierungsgebäude, Stubenring', year: '1911–1913', fixed: true } as const;
const facing = 279.9;
export default works({
  ...at, id: 'stubenring-adler', name: 'Double-headed eagle', artist: 'Wilhelm Hejda', about: 'The bronze eagle above the former War Ministry spreads its wings over eleven metres.',
  photo: 'stubenring-adler', x: 955.29, z: -425.14, y: 32.45, scale: 1.11, facing, build: eagle,
}, {
  ...at, id: 'stubenring-trophaeen', name: 'Arms and colours under the eagle', artist: 'Wilhelm Hejda', about: 'Colours, helmets, fasces, spears and garlands on which the double eagle stands.',
  photo: 'stubenring-adler', x: 955.29, z: -425.14, y: 32.45, scale: 1.17, facing, build: arms,
}, {
  ...at, id: 'stubenring-brunnenadler', name: 'Eagle of the fountain', artist: 'unknown', about: 'Crowned double eagle with sword and laurel on the column of the fountain, one on either side of the forecourt.',
  photo: 'ministerienbrunnen', x: 945.1, z: -456.4, y: 9.0, facing, also: [{ x: 935.9, z: -402.2, y: 9, facing }], build: fountainEagle,
});

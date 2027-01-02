import { cable, net } from '../ornament.ts';
import { add, cross, dot, len, lerp, mul, norm, sub, type V3, applyR } from '../lib/math.ts';
import { drape, hoop, type DrapeOpt } from '../lib/drape.ts';
import { human, type HumanOpt, type Joints } from '../lib/figure.ts';
import { spline } from '../lib/head.ts';
import { lion, crag, lionMask } from '../lib/animals.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { inscribe, letter } from '../letters.ts';

type P2 = Array<[number, number]>;

/** Regular polygon outline (flat side to the front when rot = 0.5). */
const ngon = (r: number, n: number, rot = 0.5, cx = 0, cz = 0): P2 =>
  Array.from({ length: n }, (_, i) => {
    const a = ((i + rot) / n) * Math.PI * 2;
    return [cx + Math.sin(a) * r, cz + Math.cos(a) * r];
  });
/** Solid ring between an inner and an outer outline of the same length: basin walls and rims. */
function band(s: Sculpt, inner: P2, outer: P2, y0: number, y1: number, m: string, closed = true) {
  for (let i = 0; i < inner.length - (closed ? 0 : 1); i++) {
    const j = (i + 1) % inner.length;
    const q: P2 = [inner[i], inner[j], outer[j], outer[i]];
    s.frustum(q, q, y0, y1, m);
  }
}

type Pt = (x: number, y: number, z: number) => V3;
/** torso frame of a posed figure: x own left, y up the spine, z out of the chest, from the pelvis */
function torso(j: Joints): Pt {
  const X = norm(sub(j.shoulderL, j.shoulderR));
  const Z = norm(cross(X, sub(j.neck, j.pelvis)));
  const Y = cross(Z, X);
  return (x, y, z) => add(j.pelvis, add(add(mul(X, x), mul(Y, y)), mul(Z, z)));
}
/** head frame: x own left, y up the head, z where the face looks */
function headAt(j: Joints): Pt {
  const X = norm(cross(j.headUp, j.look));
  return (x, y, z) => add(j.head, add(add(mul(X, x), mul(j.headUp, y)), mul(j.look, z)));
}
/** cloth laid over the figure in a finer piece */
const cloth = (s: Sculpt, rails: V3[][], o: DrapeOpt = {}, k = 0.8) => s.detail(() => drape(s, rails, { thick: 0.03, top: 0.4, hem: 0.02, ...o }), (s.cell ?? 0.034) * k, 0.8);
/** closed cloth round a path of centres: sleeves, trouser legs, tunics */
const around = (s: Sculpt, path: V3[], radii: number[], o: DrapeOpt = {}, ahead: V3 = [0, 0, 1]) => cloth(s, path.map((p, i) => {
  const d = norm(sub(path[Math.min(path.length - 1, i + 1)], path[Math.max(0, i - 1)]));
  const f = sub(ahead, mul(d, dot(ahead, d)));
  const Z = norm(len(f) < 0.1 ? sub([1, 0, 0], mul(d, d[0])) : f);
  const X = cross(d, Z);
  return Array.from({ length: 12 }, (_, k): V3 => {
    const a = (k / 12) * Math.PI * 2;
    return add(p, add(mul(X, -Math.sin(a) * radii[i]), mul(Z, Math.cos(a) * radii[i])));
  });
}), { closed: true, folds: 6, amp: 0.01, top: 0.5, fall: 0.4, ...o });
/** cloth wound round the hips, its folds running round the body: P centre, r radius, h width, tilt = drop per metre toward own right */
const hipCloth = (s: Sculpt, P: V3, r: number, h: number, tilt: number, seed = 1) => cloth(s, Array.from({ length: 10 }, (_, i) => {
  const a = ((200 - i * 44) * Math.PI) / 180;
  const [x, z] = [Math.sin(a), Math.cos(a)];
  const y = x * r * tilt - i * 0.004;
  return [add(P, [x * r * 0.94, y + h * 0.5, z * r * 0.94]), add(P, [x * r * 1.08, y, z * r * 1.08]), add(P, [x * r * 1.05, y - h * (0.5 + 0.12 * Math.sin(i * 2 + seed)), z * r * 1.05])];
}), { folds: 4, amp: 0.024, top: 1, seed, thick: 0.024, fall: 0.2 });
/** head of a lion looking out of a wall facing +Z: broad muzzle, open mouth, mane swept back and down in locks; r = radius of the face */
function lionHead(s: Sculpt, r: number, m: string, fine = false) {
  s.piece(() => {
    const o = (k: number) => ({ m, k: r * k });
    s.ell([0, -r * 0.05, 0], [r * 1.05, r * 1.15, r * 0.55], o(0.1));
    for (const [n, R, l, w, z] of fine ? [[26, 0.88, 0.62, 0.11, 0.22], [24, 0.74, 0.56, 0.11, 0.42], [20, 0.6, 0.46, 0.1, 0.6]] : [[17, 0.82, 0.55, 0.16, 0.2], [13, 0.62, 0.48, 0.15, 0.46]]) for (let i = 0; i < n; i++) {
      const a = ((i + (w * 50) % 1) / n) * Math.PI * 2;
      const [x, y] = [Math.sin(a), Math.cos(a)];
      const L = l * (0.85 + 0.3 * ((i * 7) % 5) / 4);
      // upper locks rise and fall back, side locks hang
      const down = 0.32 * (1 - y);
      s.tube(spline([[x * r * R, y * r * R, r * z], [x * r * (R + L * 0.42), r * (y * (R + L * 0.5) - down * 0.15), r * (z + 0.16)], [x * r * (R + L * 0.68), r * (y * (R + L * 0.8) - down * 0.55), r * (z + 0.04)], [x * r * (R + L * 0.66), r * (y * (R + L) - down), r * (z - 0.16)]], 2), [1, 1.05, 1.1, 1, 0.9, 0.65, 0.35].map((q) => q * r * w), o(0.03));
    }
    s.ell([0, r * 0.18, r * 0.5], [r * 0.56, r * 0.5, r * 0.34], o(0.1));
    // flat bridge of the nose widening to the muzzle
    for (const q of [-1, 1]) s.limb([q * r * 0.1, r * 0.34, r * 0.74], [q * r * 0.09, -r * 0.06, r * 1.06], r * 0.13, r * 0.14, o(0.08));
    s.ell([0, -r * 0.06, r * 1.17], [r * 0.19, r * 0.1, r * 0.09], o(0.03));
    for (const q of [-1, 1]) {
      s.ell([q * r * 0.2, -r * 0.24, r * 0.92], [r * 0.29, r * 0.2, r * 0.27], o(0.06));
      s.ell([q * r * 0.43, r * 0.0, r * 0.62], [r * 0.2, r * 0.24, r * 0.2], o(0.1));
      s.ell([q * r * 0.31, r * 0.2, r * 0.82], [r * 0.14, r * 0.085, r * 0.08], { ...o(0.04), cut: true });
      s.ball([q * r * 0.3, r * 0.19, r * 0.74], r * 0.09, o(0.01));
      s.tube([[q * r * 0.12, r * 0.27, r * 0.9], [q * r * 0.3, r * 0.39, r * 0.86], [q * r * 0.52, r * 0.28, r * 0.64]], r * 0.09, o(0.05));
      s.ell([q * r * 0.62, r * 0.55, r * 0.44], [r * 0.17, r * 0.19, r * 0.12], o(0.04));
      s.ball([q * r * 0.08, -r * 0.09, r * 1.24], r * 0.035, { ...o(0.01), cut: true });
    }
    s.ell([0, -r * 0.47, r * 0.92], [r * 0.24, r * 0.13, r * 0.3], { ...o(0.03), cut: true });
    s.ell([0, -r * 0.66, r * 0.7], [r * 0.26, r * 0.12, r * 0.28], o(0.05));
  }, Math.max(0.0125, r * (fine ? 0.07 : 0.1)));
}
/** Opera fountain (Hanns Gasser, 1868): bellied basin, two fluted bowls with bronze lion spouts, three allegories round the column bundle, a seated figure on top. */
function operaFountain(s: Sculpt, east: boolean) {
  const st = 'marbleWarm';
  const wh = 'marble';
  const br = 'bronzeDark';
  s.nearTris = 132000;
  s.stack([{ r: 4.7, h: 0.2, n: 48, m: 'graniteLight' }, { r: 4.1, h: 0.2, n: 48, m: 'graniteLight' }]);
  // basin: base mouldings, gadrooned belly, frieze with rosettes, heavy rim
  s.lathe([[3.3, 0.4], [3.3, 0.5], [3.18, 0.56], [3.08, 0.66], [3.1, 0.72], [3.24, 0.84], [3.38, 0.96], [3.4, 1.02], [3.34, 1.05], [3.36, 1.3], [3.42, 1.33], [3.4, 1.4], [3.5, 1.47], [3.5, 1.58], [3.44, 1.62], [3.1, 1.62], [3.05, 1.3]], st, 64);
  s.lathe([[0, 1.0], [3.1, 1.0]], st, 32);
  s.water(3.08, 1.45);
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    s.at({ ry: (a * 180) / Math.PI }, () => s.block([0, 0.87, 3.29], [0.17, 0.05, 0.27], st, { rx: -52 }));
    s.block([Math.sin(a) * 3.42, 1.31, Math.cos(a) * 3.42], [0.12, 0.05, 0.05], st, { ry: (a * 180) / Math.PI });
  }
  for (let i = 0; i < 12; i++) s.at({ ry: i * 30 }, () => { s.at({ pos: [0, 1.18, 3.36], rx: 90 }, () => { s.lathe([[0.11, -0.02], [0.11, 0.03], [0.085, 0.04], [0.08, 0.02], [0.03, 0.025], [0.03, 0.05], [0, 0.055]], st, 12); }); });
  // three-sided stem on lion feet, a medallion with a spouting lion on each face
  const tri = (r: number, b: number): P2 => ngon(r, 3, 0).flatMap((p, i, l) => { const q = l[(i + 1) % 3]; const m = lerp([p[0], 0, p[1]], [q[0], 0, q[1]], b); const n = lerp([p[0], 0, p[1]], [q[0], 0, q[1]], 1 - b); return [[m[0], m[2]], [n[0], n[2]]] as P2; });
  s.frustum(tri(1.7, 0.2), tri(1.62, 0.2), 1.0, 1.62, st);
  s.frustum(tri(1.45, 0.2), tri(1.3, 0.2), 1.62, 1.76, st);
  s.frustum(tri(1.22, 0.2), tri(1.14, 0.2), 1.76, 2.5, st);
  s.frustum(tri(1.2, 0.2), tri(1.36, 0.2), 2.5, 2.62, st);
  for (let i = 0; i < 3; i++) s.at({ ry: 60 + i * 120 }, () => {
    s.at({ pos: [0, 2.12, 0.585], rx: 90 }, () => s.lathe([[0.36, 0], [0.36, 0.05], [0.3, 0.05], [0.28, 0.02], [0, 0.02]], st, 24, 0, 0, 1, 1));
    s.at({ pos: [0, 2.12, 0.64] }, () => lionHead(s, 0.17, br));
    s.at({ ry: 60 }, () => s.piece(() => s.tube(spline([[0, 2.45, 1.0], [0, 2.2, 1.12], [0, 1.95, 1.02], [0, 1.72, 1.2], [0, 1.64, 1.38]], 3), 0.1, { m: st, k: 0.02, squash: [[1, 0, 0], 0.8] }), 0.04));
  });
  /** fluted bowl of radius R from height y (its foot) to the rim, with n bronze lions under scallop shells */
  const bowl = (R: number, y: number, H: number, foot: number, n: number, r: number) => {
    const p = (q: number, h: number): [number, number] => [R * q, y + H * h];
    s.lathe([[foot, y], [foot * 1.12, y + H * 0.12], p(0.5, 0.2), p(0.72, 0.36), p(0.9, 0.56), p(0.97, 0.66), p(1.0, 0.68), p(0.99, 0.84), p(0.93, 0.88), p(0.94, 0.98), p(0.88, 1.0), p(0.84, 0.92), [0, y + H * 0.88]], st, 48);
    const N = n * 8;
    for (let i = 0; i < N; i++) s.at({ ry: (i / N) * 360 }, () => {
      const seg = (a: [number, number], b: [number, number], w: number) => s.block([0, (a[1] + b[1]) / 2 - 0.012, (a[0] + b[0]) / 2], [w, 0.03, Math.hypot(a[0] - b[0], a[1] - b[1])], st, { rx: (-Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI });
      const w = ((Math.PI * 2 * R) / N) * 0.55;
      seg(p(0.5, 0.2), p(0.72, 0.36), w * 0.62);
      seg(p(0.72, 0.36), p(0.9, 0.56), w * 0.85);
      s.block([0, y + H * 0.76, R * 0.998], [w * 0.55, H * 0.13, 0.02], st);
    });
    for (let i = 0; i < n; i++) s.at({ ry: ((i + 0.5) / n) * 360 }, () => s.at({ pos: [0, y + H * 0.76, R * 1.0] }, () => {
      lionHead(s, r, br);
      s.piece(() => { for (let q = -3; q <= 3; q++) s.limb([0, r * 0.8, -r * 0.1], [q * r * 0.36, r * (2.1 - Math.abs(q) * 0.18), r * (0.1 - 0.35)], r * 0.12, r * 0.2, { m: br, k: r * 0.03 }); }, Math.max(0.0125, r * 0.12));
    }));
  };
  bowl(1.98, 2.6, 0.62, 0.72, 8, 0.1);
  s.water(1.68, 3.17);
  // trefoil base, three round pedestals, the bundle of a thick fluted column and three twisted colonnettes
  s.frustum(tri(1.35, 0.32), tri(1.3, 0.32), 3.16, 3.5, st);
  s.frustum(tri(1.42, 0.32), tri(1.42, 0.32), 3.5, 3.58, st);
  for (let i = 0; i < 3; i++) {
    const a = ((i + 0.5) / 3) * Math.PI * 2;
    s.lathe([[0.42, 3.4], [0.42, 3.62], [0.38, 3.66], [0.36, 3.72], [0.38, 3.76], [0.33, 3.8], [0.33, 3.9], [0, 3.9]], st, 24, Math.sin(a) * 0.56, Math.cos(a) * 0.56);
    const b = (i / 3) * Math.PI * 2;
    const [x, z] = [Math.sin(b) * 0.25, Math.cos(b) * 0.25];
    s.lathe([[0.13, 3.58], [0.13, 3.72], [0.09, 3.76]], st, 12, x, z);
    s.piece(() => {
      s.limb([x, 3.74, z], [x, 4.4, z], 0.085, 0.08, { m: st, k: 0.01, folds: { n: 7, amp: 0.014, twist: 5 } });
      s.limb([x, 4.45, z], [x, 5.3, z], 0.078, 0.074, { m: st, k: 0.01, folds: { n: 9, amp: 0.012 } });
      for (const yy of [4.42, 5.3]) s.ring([x, yy, z], 0.082, 0.022, [0, 1, 0], { m: st, k: 0.006 });
      for (let q = 0; q < 8; q++) { const c = (q / 8) * 6.283; s.tube([[x + Math.cos(c) * 0.075, 5.32, z + Math.sin(c) * 0.075], [x + Math.cos(c) * 0.1, 5.42, z + Math.sin(c) * 0.1], [x + Math.cos(c) * 0.13, 5.46, z + Math.sin(c) * 0.13]], [0.024, 0.026, 0.018], { m: st, k: 0.008 }); }
      s.drum([x, 5.45, z], [x, 5.54, z], 0.14, { m: st, k: 0.01 });
    }, 0.026);
  }
  s.lathe([[0.24, 3.58], [0.18, 3.75], [0.17, 5.4], [0.3, 5.56]], st, 16);
  bowl(0.88, 5.52, 0.5, 0.36, 6, 0.075);
  s.water(0.74, 5.97);
  // bell-shaped foot of the seated figure: masks linked by garlands
  s.lathe([[0.44, 5.94], [0.42, 6.02], [0.32, 6.1], [0.31, 6.26], [0.36, 6.4], [0.42, 6.46], [0.43, 6.54], [0.4, 6.58], [0, 6.58]], st, 28);
  s.piece(() => {
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      const at = (b: number, r: number, y: number): V3 => [Math.sin(a + b) * r, y, Math.cos(a + b) * r];
      s.ell(at(0, 0.39, 6.4), [0.07, 0.1, 0.07], { m: st, k: 0.01 });
      s.ell(at(0, 0.45, 6.39), [0.018, 0.035, 0.02], { m: st, k: 0.006 });
      for (const q of [-1, 1]) { s.ball(at(q * 0.07, 0.445, 6.42), 0.013, { m: st, k: 0.004, cut: true }); s.tube([at(q * 0.08, 0.4, 6.5), at(q * 0.24, 0.42, 6.47), at(q * 0.2, 0.42, 6.36)], [0.03, 0.028, 0.014], { m: st, k: 0.008 }); s.limb(at(q * 0.05, 0.43, 6.33), at(q * 0.02, 0.41, 6.23), 0.026, 0.012, { m: st, k: 0.008 }); }
      s.ball(at(0, 0.445, 6.345), 0.016, { m: st, k: 0.004, cut: true });
      for (let q = 1; q < 12; q++) { const t = q / 12; s.ball(at(t * Math.PI / 2, 0.37, 6.32 - 0.16 * Math.sin(t * Math.PI)), 0.026, { m: st, k: 0.006 }); }
    }
  }, 0.0155);
  // ---------------------------------------------------------------- the three allegories
  const stand = (i: number, fn: () => void) => {
    const a = ((i + 0.5) / 3) * Math.PI * 2;
    s.at({ pos: [Math.sin(a) * 0.56, 3.88, Math.cos(a) * 0.56], ry: (a * 180) / Math.PI, scale: 0.9 }, () => s.piece(fn, 0.0205));
  };
  const o = { female: true, dress: 'gown' as const, tone: wh, hem: 0.02, headScale: 1.06, footL: [0.1, 0.07, 0.02] as V3, footR: [-0.1, 0.07, 0.09] as V3, kneeR: [-0.15, 0, 1] as V3 };
  s.tone = wh;
  /** cloth wound round the hips over bare skin: thick roll at the top, falling to the feet */
  const wrap = (j: Joints, y0: number, tilt: number, seed: number) => {
    const T = torso(j);
    const top = hoop([0, 0, 0], 0.158, 0.132).map((q) => T(q[0], y0 + (q[0] / 0.158) * tilt, q[2]));
    cloth(s, [top, hoop(add(j.pelvis, [0, -0.08, 0.01]), 0.2, 0.17), hoop([j.pelvis[0], 0.45, 0.03], 0.215, 0.19), hoop([0, 0.02, 0.05], 0.24, 0.22)], { closed: true, folds: 11, amp: 0.036, top: 0.35, seed, drift: 1.4 });
    s.detail(() => { for (const d of [0, 0.045]) s.tube([...top, top[0]].map((p) => add(p, mul(sub(p, T(0, y0, 0)), 0.09))).map((p) => add(p, [0, -d, 0])), 0.03, { k: 0.012, folds: { n: 4, amp: 0.008, twist: 2 } }); }, 0.017, 0.8);
  };
  if (!east) {
    // Leichtsinn: high-girt dress, turning a rose before her face
    stand(0, () => {
      const j = human(s, { ...o, hair: 'bun', side: 3, head: { yaw: 16, pitch: 12, tilt: 4 }, pelvis: [0.02, 0.96, 0],
        handR: [0.05, 1.27, 0.24], elbowR: [-0.9, -0.6, 0.1], palmR: { palm: [0.1, 0.5, -1], dir: [1, 0.1, 0.1], curl: 0.7 }, handL: [0.33, 1.5, 0.22], elbowL: [0.7, -1, 0], palmL: { palm: [-1, 0.2, 0.2], dir: [-0.1, 1, 0.1], curl: 0.8 } });
      const T = torso(j);
      cloth(s, [hoop([0, 0, 0], 0.17, 0.145).map((q) => T(q[0], 0.06, q[2])), hoop(add(j.pelvis, [0, -0.1, 0.01]), 0.205, 0.175), hoop([0.01, 0.45, 0.03], 0.215, 0.19), hoop([0, 0.02, 0.04], 0.245, 0.225)], { closed: true, folds: 13, amp: 0.044, top: 0.5, seed: 8, drift: 1.6 });
      // bodice overfold puffed at the hips, short sleeves
      cloth(s, [hoop([0, 0, 0], 0.13, 0.115).map((q) => T(q[0], 0.23, q[2])), hoop([0, 0, 0], 0.18, 0.155).map((q) => T(q[0], 0.13, q[2] + 0.01)), hoop([0, 0, 0], 0.235, 0.205).map((q) => T(q[0], 0.0, q[2] + 0.01)), hoop([0, 0, 0], 0.22, 0.19).map((q) => T(q[0], -0.06, q[2])), hoop([0, 0, 0], 0.19, 0.165).map((q) => T(q[0], -0.055, q[2]))], { closed: true, folds: 15, amp: 0.05, top: 0.9, seed: 4 });
      for (const [S_, E] of [[j.shoulderL, j.elbowL], [j.shoulderR, j.elbowR]]) around(s, [lerp(S_, E, -0.22), lerp(S_, E, 0.05), lerp(S_, E, 0.3), lerp(S_, E, 0.6)], [0.05, 0.078, 0.072, 0.06], { folds: 6, amp: 0.012, thick: 0.03 });
      s.detail(() => s.tube([[0.14, 0.53, 0.05], [0.09, 0.47, 0.115], [0, 0.445, 0.13], [-0.09, 0.47, 0.115], [-0.14, 0.53, 0.05]].map((q) => T(q[0], q[1], q[2])), 0.014, { k: 0.006 }), 0.0125, 0.7);
      s.detail(() => { const c = add(j.gripL, [-0.02, 0.05, 0.02]); s.ball(c, 0.034, { k: 0.004 }); for (let i = 0; i < 7; i++) s.ell(add(c, [Math.sin(i * 0.9) * 0.026, 0.004, Math.cos(i * 0.9) * 0.026]), [0.02, 0.026, 0.02], { k: 0.003 }); }, 0.012, 0.7);
    });
    // Freude: dress slipped to the hips, arms crossed at her throat, loose hair
    stand(1, () => {
      const j = human(s, { ...o, dress: 'nude', hair: 'long', locks: { ends: -0.2, wave: 0.014 }, side: -5, twist: -8, head: { yaw: -38, pitch: -4, tilt: -6 }, traits: { smile: 0.8 }, pelvis: [-0.02, 0.96, 0],
        handR: [0.1, 1.42, 0.17], elbowR: [-0.8, -0.9, 0.3], palmR: { palm: [0, 0, -1], dir: [0.6, 0.7, 0], curl: 0.4 }, handL: [-0.02, 1.36, 0.2], elbowL: [0.9, -0.8, 0.2], palmL: { palm: [0, 0.1, -1], dir: [-0.7, 0.6, 0], curl: 0.4 } });
      wrap(j, 0.12, -0.03, 3);
      cloth(s, [[[-0.2, 0.98, 0.04], [-0.12, 1.0, 0.16], [0.0, 1.0, 0.18]], [[-0.27, 0.8, 0.05], [-0.17, 0.78, 0.2], [0.0, 0.8, 0.22]], [[-0.29, 0.55, 0.05], [-0.2, 0.5, 0.22], [-0.03, 0.58, 0.24]]], { folds: 4, amp: 0.034, seed: 7 });
    });
    // Ernst: wrapped in a mantle, chin on her hand
    stand(2, () => {
      const j = human(s, { ...o, hair: 'long', locks: { ends: -0.14 }, head: { pitch: 16, yaw: 24 }, traits: { frown: 0.25, smile: -0.4 },
        handR: [-0.01, 1.4, 0.18], elbowR: [-0.4, -1, 0.2], palmR: { palm: [0, 0.3, -1], dir: [0.2, 1, 0], curl: 0.7 }, handL: [-0.12, 1.1, 0.22], elbowL: [0.8, -0.6, 0], palmL: { palm: [0, -0.1, -1], dir: [-1, 0, 0], curl: 0.5 } });
      mantled(s, j, 12);
    });
  } else {
    // Liebe: bare to the hips, both hands raised to her cheek, cloth sweeping up across the left thigh
    stand(0, () => {
      const j = human(s, { ...o, dress: 'nude', hair: 'bun', side: -4, twist: 4, head: { yaw: -32, pitch: 10, tilt: 8 }, pelvis: [0.03, 0.96, 0], traits: { smile: 0.3 },
        handR: [-0.14, 1.4, 0.24], elbowR: [-0.5, -1, 0.1], palmR: { palm: [0.6, 0, -0.6], dir: [0.3, 1, 0], curl: 0.9 }, handL: [-0.07, 1.43, 0.25], elbowL: [1, 0.1, 0.5], palmL: { palm: [-0.2, -0.3, -1], dir: [-1, 0.1, 0.1], curl: 0.9 } });
      wrap(j, 0.1, 0.0, 5);
      cloth(s, [[[-0.2, 0.96, 0.0], [-0.08, 0.98, 0.16], [0.08, 0.98, 0.16], [0.19, 0.97, 0.0]], [[-0.27, 0.68, 0.02], [-0.16, 0.72, 0.2], [0.06, 0.82, 0.22], [0.21, 0.85, 0.05]], [[-0.29, 0.28, 0.02], [-0.2, 0.34, 0.24], [0.02, 0.6, 0.26], [0.2, 0.74, 0.1]], [[-0.27, 0.08, 0.02], [-0.18, 0.12, 0.26], [0.0, 0.44, 0.27], [0.18, 0.66, 0.14]]], { folds: 5, amp: 0.04, seed: 3, drift: 1 });
    });
    // Trauer: mantle drawn over the arms, her hand before her eyes
    stand(1, () => {
      const j = human(s, { ...o, hair: 'long', locks: { ends: -0.16, wave: 0.016 }, side: 3, head: { pitch: 20, yaw: -8 },
        handR: [-0.07, 1.5, 0.21], elbowR: [-1, -0.5, 0.2], palmR: { palm: [0.15, 0, -1], dir: [0.75, 0.7, 0.05], curl: 0.35, spread: 0.3 }, handL: [-0.14, 1.12, 0.21], elbowL: [0.8, -0.5, 0.1], palmL: { palm: [0, 0, -1], dir: [-1, -0.05, -0.1], curl: 0.5 } });
      mantled(s, j, 21);
      around(s, [lerp(j.shoulderR, j.elbowR, 0.1), j.elbowR, lerp(j.elbowR, j.handR, 0.7)], [0.075, 0.075, 0.06], { folds: 5, amp: 0.014, seed: 2 });
    });
    // Rache: cloak over both shoulders, dagger held low, looking hard to her left
    stand(2, () => {
      const j = human(s, { ...o, hair: 'long', locks: { ends: -0.26, wave: 0.012 }, side: 2, head: { yaw: 58, pitch: -3 }, traits: { frown: 0.25, nose: 1.1, smile: -0.4 },
        handR: [-0.2, 0.98, 0.17], elbowR: [-1, -0.2, -0.6], holdR: [0.55, -0.35, 0.75], gripRadius: 0.016, handL: [0.12, 1.41, 0.17], elbowL: [0.7, -1, 0.5], palmL: { palm: [0, 0, -1], dir: [-0.5, 0.7, 0], curl: 0.8 } });
      s.detail(() => {
        const [g, d] = [j.gripR, norm([0.55, -0.35, 0.75] as V3)];
        s.limb(sub(g, mul(d, 0.05)), add(g, mul(d, 0.05)), 0.016, 0.016, { k: 0.003 });
        s.ball(add(g, mul(d, 0.075)), 0.022, { k: 0.003 });
        s.limb(sub(g, mul(d, 0.06)), sub(g, mul(d, 0.27)), 0.02, 0.009, { k: 0.003 });
        s.limb(add(sub(g, mul(d, 0.06)), [0, 0.045, 0.02]), add(sub(g, mul(d, 0.06)), [0, -0.045, -0.02]), 0.011, 0.011, { k: 0.003 });
      }, 0.0125, 0.7);
      around(s, [lerp(j.shoulderR, j.elbowR, -0.05), lerp(j.shoulderR, j.elbowR, 0.4), lerp(j.shoulderR, j.elbowR, 0.72)], [0.072, 0.074, 0.076], { folds: 6, amp: 0.013, seed: 2 });
      const T = torso(j);
      cloth(s, [
        [T(-0.05, 0.54, 0.08), T(0.05, 0.53, 0.1), T(0.13, 0.5, 0.09)],
        [T(-0.07, 0.36, 0.17), T(0.04, 0.36, 0.18), T(0.15, 0.34, 0.14)],
        [[-0.1, 1.0, 0.2], [0.05, 0.98, 0.22], [0.21, 0.96, 0.15]],
        [[-0.12, 0.82, 0.22], [0.05, 0.62, 0.26], [0.25, 0.42, 0.18]],
      ], { folds: 4, amp: 0.05, seed: 6, hem: 0.06, top: 0.45 });
      cloth(s, [
        [T(0.17, 0.52, 0.0), T(0.17, 0.53, -0.05), T(0.12, 0.54, -0.09)],
        [T(0.24, 0.3, -0.05), T(0.23, 0.3, -0.1), T(0.14, 0.3, -0.16)],
        [[0.27, 0.92, 0.04], [0.27, 0.92, -0.07], [0.18, 0.92, -0.18]],
        [[0.3, 0.4, 0.1], [0.3, 0.34, -0.05], [0.2, 0.3, -0.2]],
      ], { folds: 3, amp: 0.044, seed: 2, hem: 0.04 });
      cloth(s, [
        [T(0.15, 0.55, -0.05), T(0, 0.57, -0.09), T(-0.15, 0.55, -0.04), T(-0.15, 0.53, 0.05)],
        [T(0.22, 0.3, -0.12), T(0, 0.3, -0.18), T(-0.24, 0.3, -0.12), T(-0.27, 0.34, 0.0)],
        [[0.26, 0.6, -0.13], [0, 0.6, -0.23], [-0.27, 0.6, -0.14], [-0.3, 0.66, 0.0]],
        [[0.26, 0.16, -0.12], [0, 0.12, -0.24], [-0.28, 0.14, -0.15], [-0.3, 0.2, 0.0]],
      ], { folds: 7, amp: 0.034, seed: 8, hem: 0.03 });
    });
  }
  // ---------------------------------------------------------------- the seated figure on her rock
  s.at({ pos: [0, 6.56, 0], scale: 1.13 }, () => s.piece(() => {
    s.limb([0, -0.02, -0.02], [0.02, 0.36, -0.12], 0.33, 0.27, { k: 0.05, folds: { n: 5, amp: 0.02, twist: 1 } });
    for (const [x, y, z, r] of [[-0.2, 0.12, 0.12, 0.1], [0.2, 0.2, 0.02, 0.12], [0.12, 0.08, 0.2, 0.09], [-0.18, 0.3, -0.14, 0.12]]) s.ell([x, y, z], [r, r * 0.8, r], { k: 0.03 });
    if (!east) {
      // Tonkunst: laurel wreath and veil, lyre on the left thigh, right hand to the strings
      const j = human(s, { female: true, dress: 'nude', hair: 'bun', headScale: 1.06, pelvis: [0, 0.56, -0.06], lean: -3, side: 2, twist: 8, head: { yaw: -14, pitch: -6, tilt: 4 }, level: 0.6,
        footL: [0.06, 0.12, 0.3], footR: [-0.14, 0.1, 0.36], kneeL: [0.4, 0.4, 1], kneeR: [-0.35, 0.5, 1], handR: [0.03, 0.98, 0.2], elbowR: [-0.9, -0.7, 0], palmR: { palm: [0.6, 0, -0.5], dir: [0.8, 0.3, 0.3], curl: 0.6 }, handL: [0.21, 0.86, 0.2], elbowL: [1, -0.3, -0.4], palmL: { palm: [-1, 0, 0.3], dir: [-0.3, -0.2, 1], curl: 0.7 } });
      const H = headAt(j);
      const T = torso(j);
      s.detail(() => {
        for (let i = 0; i < 20; i++) { const a = (i / 20) * 6.283; const b = a + (a > Math.PI ? 0.32 : -0.32); const c = (q: number, r: number, y: number) => H(Math.sin(q) * (0.086 + r), 0.07 + y - Math.cos(q) * 0.012, Math.cos(q) * (0.104 + r) - 0.015); s.tube([c(a, 0, 0), c((a + b) / 2, 0.014, 0.022 * ((i % 3) - 0.4)), c(b, 0.03, 0.04 * ((i % 3) - 0.6))], [0.01, 0.017, 0.004], { k: 0.003 }); }
      }, 0.012, 0.7);
      // veil from the crown down her back
      cloth(s, [[H(0.075, 0.07, -0.05), H(0, 0.1, -0.09), H(-0.075, 0.07, -0.05)], [H(0.1, -0.06, -0.06), H(0, -0.04, -0.14), H(-0.1, -0.06, -0.06)], [T(0.16, 0.42, -0.1), T(0, 0.42, -0.17), T(-0.12, 0.42, -0.12)], [T(0.2, 0.2, -0.12), T(0.02, 0.2, -0.19), T(-0.1, 0.2, -0.14)]], { folds: 4, amp: 0.024, seed: 3 });
      seatedSkirt(s, j, 5);
      // folds falling between the lyre and her knee
      cloth(s, [[[0.1, 0.72, 0.12], [0.18, 0.74, 0.16], [0.28, 0.7, 0.08]], [[0.14, 0.6, 0.34], [0.22, 0.6, 0.34], [0.32, 0.58, 0.2]], [[0.15, 0.36, 0.38], [0.23, 0.34, 0.36], [0.33, 0.32, 0.22]]], { folds: 4, amp: 0.034, seed: 9, clear: 0 });
      s.detail(() => {
        const c: V3 = [0.17, 0.78, 0.25];
        for (const q of [-1, 1]) s.tube(spline([add(c, [q * 0.02, -0.04, 0]), add(c, [q * 0.1, 0.04, q * -0.03]), add(c, [q * 0.085, 0.2, q * -0.03]), add(c, [q * 0.115, 0.36, q * -0.04])], 4), 0.018, { k: 0.005 });
        s.ell(add(c, [0, 0, 0]), [0.085, 0.05, 0.034], { k: 0.01, ry: 15 });
        s.limb(add(c, [-0.12, 0.31, 0.04]), add(c, [0.12, 0.31, -0.04]), 0.014, 0.014, { k: 0.004 });
        for (let i = -2; i <= 2; i++) s.limb(add(c, [i * 0.014, 0.01, 0.0]), add(c, [i * 0.032, 0.31, -i * 0.01]), 0.0085, 0.0085, { k: 0.002 });
      }, 0.013, 0.7);
    } else {
      // Loreley: leaning on her arms and gazing down, legs drawn aside, hair streaming down her back, harp under the left arm
      const j = human(s, { female: true, dress: 'nude', hair: 'long', headScale: 1.08, pelvis: [-0.02, 0.6, -0.08], lean: 17, side: -4, twist: -6, head: { yaw: 2, pitch: 24, tilt: 4 }, locks: { ends: -0.12, wave: 0.02, vol: 1.2 },
        footL: [0.1, 0.12, 0.2], footR: [0.2, 0.22, 0.26], kneeL: [0.8, 0.5, 1], kneeR: [0.2, 0.7, 1], handR: [-0.3, 0.66, -0.02], elbowR: [-1, 0, -0.5], palmR: { palm: [0, -1, 0], dir: [-0.3, -0.3, 0.8], curl: 0.3 }, handL: [0.28, 0.68, 0.0], elbowL: [1, 0.1, -0.4], palmL: { palm: [-0.5, -0.8, 0], dir: [0.1, -0.7, 0.6], curl: 0.5 } });
      const H = headAt(j);
      const T = torso(j);
      seatedSkirt(s, j, 8);
      // cloth blown round the rock below her
      cloth(s, [[[-0.32, 0.56, -0.08], [-0.24, 0.56, 0.14], [0.0, 0.5, 0.26]], [[-0.34, 0.42, -0.02], [-0.26, 0.4, 0.2], [0.02, 0.36, 0.3]], [[-0.26, 0.32, 0.12], [-0.1, 0.24, 0.3], [0.1, 0.16, 0.34]]], { folds: 4, amp: 0.034, seed: 4 });
      // waving strands from the crown over the shoulders to the seat
      s.detail(() => {
        for (let i = 0; i < 15; i++) {
          const u = -1 + (2 * i) / 14;
          const w = (y: number) => 0.024 * Math.sin(y * 26 + i * 1.9);
          s.tube(spline([H(u * 0.066, 0.06, -0.06), H(u * 0.1, 0.0, -0.11 + 0.03 * u * u), add(T(u * 0.13, 0.5, -0.14 + 0.05 * u * u), [w(0.1), 0, 0]), add(T(u * 0.15, 0.34, -0.19 + 0.05 * u * u), [w(0.2), 0, w(0.3)]), add(T(u * 0.16 + 0.02, 0.18, -0.2 + 0.04 * u * u), [w(0.36), 0, 0]), add(T(u * 0.13 + 0.03, 0.02 - 0.06 * (i % 3), -0.19), [w(0.5), 0, 0])], 5), [0.018, 0.026, 0.03, 0.03, 0.026, 0.01].flatMap((v, k, l) => (k < 5 ? [0, 1, 2, 3, 4].map((e) => v + ((l[k + 1] - v) * e) / 5) : [v])), { k: 0.005 });
        }
      }, 0.0155, 0.8);
      // small harp
      s.detail(() => {
        const a: V3 = [0.23, 0.62, 0.05];
        const b: V3 = [0.2, 1.06, 0.12];
        const c: V3 = [0.24, 0.84, 0.3];
        s.limb(a, b, 0.024, 0.028, { k: 0.004 });
        s.tube([b, lerp(b, c, 0.5), c], [0.024, 0.02, 0.022], { k: 0.004 });
        s.limb(c, a, 0.02, 0.02, { k: 0.004 });
        for (let i = 1; i < 6; i++) s.limb(lerp(a, b, i / 6), lerp(a, c, i / 6 + 0.1), 0.0085, 0.0085, { k: 0.002 });
      }, 0.013, 0.7);
    }
  }, 0.0235));
}
/** mantle wound round a standing woman: over both shoulders and folded arms, its edge falling from the left forearm to the right ankle */
function mantled(s: Sculpt, j: Joints, seed: number) {
  const T = torso(j);
  cloth(s, [
    [T(0, 0.52, 0.11), T(0.09, 0.55, 0.07), T(0.17, 0.54, 0.0), T(0.08, 0.56, -0.09), T(-0.08, 0.56, -0.09), T(-0.16, 0.54, 0.0), T(-0.09, 0.55, 0.07)],
    [T(0, 0.36, 0.16), T(0.12, 0.36, 0.16), T(0.25, 0.34, 0.05), T(0.12, 0.34, -0.16), T(-0.12, 0.34, -0.16), T(-0.25, 0.34, 0.05), T(-0.12, 0.36, 0.16)],
    [T(0, 0.16, 0.2), T(0.1, 0.16, 0.2), T(0.24, 0.12, 0.06), T(0.12, 0.1, -0.17), T(-0.12, 0.1, -0.17), T(-0.24, 0.12, 0.06), T(-0.1, 0.16, 0.22)],
  ], { closed: true, folds: 14, amp: 0.036, top: 0.6, seed, hem: 0, drift: 1.4 });
  cloth(s, [
    [T(-0.2, 0.17, 0.06), T(-0.08, 0.18, 0.21), T(0.09, 0.16, 0.2), T(0.23, 0.13, 0.05), T(0.14, 0.1, -0.16), T(-0.1, 0.1, -0.17)],
    [[-0.24, 0.8, 0.05], [-0.13, 0.78, 0.22], [0.08, 0.82, 0.22], [0.25, 0.8, 0.05], [0.15, 0.8, -0.18], [-0.12, 0.8, -0.18]],
    [[-0.25, 0.5, 0.05], [-0.15, 0.46, 0.25], [0.07, 0.44, 0.25], [0.25, 0.44, 0.06], [0.15, 0.44, -0.19], [-0.13, 0.44, -0.19]],
    [[-0.24, 0.36, 0.04], [-0.14, 0.28, 0.26], [0.08, 0.14, 0.27], [0.27, 0.06, 0.08], [0.16, 0.06, -0.2], [-0.14, 0.08, -0.2]],
  ], { folds: 11, amp: 0.05, seed: seed + 1, drift: 2.2, top: 0.6 });
}
/** cloth over the lap of a seated nude, over the knees and down to the feet */
function seatedSkirt(s: Sculpt, j: Joints, seed: number) {
  const [L, R] = [j.kneeL, j.kneeR];
  const M = lerp(j.footL, j.footR, 0.5);
  cloth(s, [
    [add(j.pelvis, [0.2, 0.02, -0.08]), add(j.pelvis, [0.14, 0.1, 0.09]), add(j.pelvis, [-0.0, 0.08, 0.13]), add(j.pelvis, [-0.14, 0.1, 0.09]), add(j.pelvis, [-0.2, 0.02, -0.08])],
    [add(lerp(j.pelvis, L, 0.6), [0.15, -0.06, 0]), add(lerp(j.pelvis, L, 0.6), [0.04, 0.12, 0.02]), add(lerp(j.pelvis, lerp(L, R, 0.5), 0.65), [0, 0.07, 0.02]), add(lerp(j.pelvis, R, 0.6), [-0.04, 0.12, 0.02]), add(lerp(j.pelvis, R, 0.6), [-0.15, -0.06, 0])],
    [add(L, [0.11, -0.05, 0.01]), add(L, [0.03, 0.06, 0.07]), add(lerp(L, R, 0.5), [0, 0.02, 0.09]), add(R, [-0.03, 0.06, 0.07]), add(R, [-0.11, -0.05, 0.01])],
    [add(lerp(L, M, 0.5), [0.13, 0, 0]), add(lerp(L, M, 0.5), [0.05, 0, 0.11]), add(lerp(lerp(L, R, 0.5), M, 0.5), [0, 0, 0.11]), add(lerp(R, M, 0.5), [-0.05, 0, 0.11]), add(lerp(R, M, 0.5), [-0.13, 0, 0])],
    [add(M, [0.2, 0.08, -0.05]), add(M, [0.12, 0.07, 0.05]), add(M, [0, 0.09, 0.07]), add(M, [-0.12, 0.05, 0.05]), add(M, [-0.2, 0.04, -0.05])],
  ], { folds: 9, amp: 0.034, seed, top: 0.4, drift: 1.2 });
}

/** Square with cut corners: half-width h, cut c. */
const cut = (h: number, c: number): P2 => [[h - c, h], [h, h - c], [h, c - h], [h - c, -h], [c - h, -h], [-h, c - h], [-h, h - c], [c - h, h]];
/** small figure for a relief, `h` tall if it stood, its back sunk in the ground of the panel */
const mini = (s: Sculpt, x: number, y: number, h: number, ry: number, m: string, o: HumanOpt, z = 0.012) =>
  s.at({ pos: [x, y, z], ry, scale: h / 1.8 }, () => human(s, { tone: m, face: false, dress: 'robe', hem: 0.02, ...o }));
/** bronze relief panel w x h standing 2 cm proud of a wall facing +Z, its scene modelled round the origin */
function panel(s: Sculpt, w: number, h: number, m: string, scene?: () => void) {
  s.block([0, 0, -0.01], [w, h, 0.03], m);
  for (const q of [-1, 1]) {
    s.block([(q * (w - 0.035)) / 2, 0, 0.018], [0.035, h, 0.04], m);
    s.block([0, (q * (h - 0.035)) / 2, 0.018], [w, 0.035, 0.04], m);
  }
  if (!scene) return;
  s.piece(() => {
    // uneven ground
    s.tube([[-w * 0.44, -h * 0.45, 0.01], [-w * 0.1, -h * 0.43, 0.02], [w * 0.2, -h * 0.445, 0.022], [w * 0.44, -h * 0.44, 0.01]], 0.028, { m, k: 0.01 });
    scene();
  }, 0.0125);
}
/** lion looking out of a round opening, paws on the sill: head, tongue, two paws; R = half-width of the opening */
function lionPort(s: Sculpt, R: number, st: string, m: string) {
  s.at({ rx: 90 }, () => {
    s.lathe([[R * 1.16, -0.02], [R * 1.16, 0.012], [R * 1.1, 0.026], [R * 1.02, 0.02], [R, 0.004]], st, 28, 0, 0, 1, 1.18);
    s.lathe([[R, 0.004], [0, 0.004]], 'graniteBlack', 28, 0, 0, 1, 1.18);
  });
  s.at({ pos: [0, R * 0.14, R * 0.28] }, () => lionHead(s, R * 0.62, m, true));
  s.piece(() => {
    for (const q of [-1, 1]) {
      s.tube([[q * R * 0.42, -R * 0.62, -0.02], [q * R * 0.42, -R * 0.68, R * 0.4], [q * R * 0.4, -R * 0.84, R * 0.62]], [R * 0.17, R * 0.18, R * 0.17], { m, k: R * 0.08 });
      for (let t = -1.5; t < 2; t++) s.tube([[q * R * 0.4 + t * R * 0.095, -R * 0.8, R * 0.66], [q * R * 0.4 + t * R * 0.105, -R * 0.94, R * 0.76], [q * R * 0.4 + t * R * 0.1, -R * 1.07, R * 0.68]], [R * 0.062, R * 0.068, R * 0.04], { m, k: R * 0.012 });
    }
    s.ell([0, -R * 0.5, R * 0.8], [R * 0.12, R * 0.17, R * 0.07], { m, k: R * 0.02 });
  }, 0.0165);
}

/** Jointed stone steps. Turn each recessed joint over the worn nose,
 * fading it under the next riser. The central disk closes the tread. */
function fountainStep(s: Sculpt, ring: P2, i: number, stone: string, round = false) {
  const top = (i+1) * .16;
  const cuts: Array<[number, number, number]> = [];
  let length = 0;
  const pitch = round ? 1.17 + .019 * i : 1.28;
  let next = pitch * (i % 2 ? .41 : .81);
  ring.forEach(([x,z], j) => {
    const [u,v] = ring[(j+1)%ring.length];
    const span = Math.hypot(u-x,v-z);
    cuts.push([x,z,0]);
    while (next < length+span) {
      const d = next-length;
      if (d>.026 && d<span-.026) for (const w of [-.014, 0, .014]) {
        const t = (d+w)/span;
        cuts.push([x+(u-x)*t, z+(v-z)*t, w===0 ? .007 : 0]);
      }
      next += pitch;
    }
    length += span;
  });
  const rows: V3[][] = [[0,-.16],[0,-.014],[.005,-.005],[.016,0],[.43,0]].map(([inset,h]) => {
    const row = cuts.map(([x,z,joint]): V3 => {
      const k = 1 - (inset + (h<0 ? joint : 0)) / Math.hypot(x,z);
      return [x*k, top+h-(h>-.01 ? joint : 0), z*k];
    });
    return [...row,row[0]];
  });
  // Close on the axis. The last row has a single welded point.
  rows.push(rows[0].map((): V3 => [0,top,0]));
  const mesh = s['hard'], start = mesh.pos.length;
  net(s, rows, {far:true, front:null, m:stone, crease:38});
  const joints = new Set<string>();
  const key = (x: number, y: number, z: number) => [x,y,z].map(v=>Math.round(v*1e4)).join();
  for (const row of rows.slice(0,-1)) cuts.forEach((cut,j) => {
    if (cut[2]) joints.add(key(...row[j]));
  });
  for (let j=start; j<mesh.pos.length; j+=3) {
    if (joints.has(key(mesh.pos[j],mesh.pos[j+1],mesh.pos[j+2]))) {
      for (let k=0;k<3;k++) mesh.col[j+k] = Math.round(mesh.col[j+k]*.59);
    }
  }
}

/** Graben fountain (J. M. Fischer, 1804): moulded octagonal basin, pedestal with two reliefs and two spouting lions, lead saint with a boy. */
function grabenFountain(s: Sculpt, saint: 'josef' | 'leopold') {
  const st = '#e4e3df';
  const lead = '#5a6060';
  const br = '#4c5252';
  s.nearTris = saint === 'leopold' ? 112000 : 125000;
  [3.95, 3.6, 3.25].forEach((r, i) => fountainStep(s, ngon(r, 8), i, '#b4b2ae'));
  // Profile at the middle of the front return, from the two Graben
  // photographs. Radii here describe the plain face, measured out to
  // its virtual corner. The projecting strips add 7 cm on the outside.
  const profile: P2 = [
    [2.91,.48], [2.91,.637], [2.896,.655], [2.85,.663],
    [2.85,.676], [2.901,.696], [2.924,.731], [2.921,.758], [2.898,.786],
    [2.84,.80], [2.812,.842], [2.81,.875], [2.833,.905],
    [2.857,.95], [2.863,1.035], [2.849,1.115], [2.826,1.19],
    [2.825,1.227], [2.845,1.267], [2.852,1.287], [2.844,1.312],
    [2.812,1.336], [2.777,1.355], [2.771,1.386], [2.81,1.413],
    [2.88,1.432], [2.898,1.451], [2.898,1.505], [2.884,1.518],
    [2.63,1.518], [2.60,1.492], [2.60,1.476], [2.60,1.46], [2.60,1.444], [2.60,1.39], [2.60,.48], [2.91,.48],
  ];
  const M = s['hard'], start = M.pos.length;
  // Sweep a continuous section without internal caps. The narrow strips
  // at slab ends carry the darker runs where water spills from the joints.
  const half = [0, .014, .072, .112, .117, .12, .124, .129, .169, .18, .184, .19, .218, .29, .37, .436];
  const cuts = [...half, .5, ...half.slice(1).reverse().map(t => 1 - t)];
  net(s, profile.map(([r, y]) => {
    const ring = ngon(r, 8);
    const row = ring.flatMap(([x, z], i) => cuts.map((t): V3 => {
      const [u, v] = ring[(i + 1) % 8];
      const end = Math.min(t, 1 - t);
      // The coping breaks forward over each pilaster. Return square
      // to the panel with a worn arris. Leave the water side continuous.
      const rise = r < 2.7 ? 0 : end < .114 ? .07 : end < .119 ? .063 : end < .122 ? .009 : 0;
      const wear = Math.sin(y * 29 + i * 4.5 + t * 13);
      const seam = r > 2.7 && Math.abs(end - .184) < .001 ? .005 + .003 * wear : 0;
      const k = 1 + (rise - seam) / r;
      return [(x + t * (u - x)) * k, y, (z + t * (v - z)) * k];
    }));
    return [...row, row[0]];
  }), { far: true, front: null, m: st, crease: 33 });
  for (let i = start; i < M.pos.length; i += 3) {
    const x = M.pos[i], y = M.pos[i + 1], z = M.pos[i + 2];
    const a = Math.atan2(x, z) * 4 / Math.PI, bay = Math.round(a);
    const rot = (a - bay) * Math.PI / 4;
    const end = .5 - Math.abs(Math.tan(rot)) / (2 * Math.tan(Math.PI / 8));
    const phase = bay * 4.7 + (saint === 'josef' ? 1 : 0);
    const inside = Math.hypot(x, z) * Math.cos(rot) < 2.49;
    const lime = inside ? 26 * Math.exp(-(((y - 1.462) / .013) ** 2)) : 0;
    // Dark seam through the slab beside the return and a narrow trail
    // along the vertical shoulder. Both feed the groove above the roll.
    const fall = Math.max(0, 1.445 - y);
    const erosion = Math.sin(phase + 39 * y + (rot > 0 ? 2 : 0));
    const fill = .65 + .35 * Math.sin(phase * 3 + 21 * y + erosion);
    const seam = (96 + 14 * Math.sin(phase)) * fill * Math.exp(-Math.abs(end - .184) * (215 + 97 * erosion));
    const run = (41 + 15 * Math.cos(phase) + 19 * erosion) * Math.exp(-Math.abs(end - .12) * 108);
    const drip = Math.max(0, Math.sin(phase + 57 * a) * .55 + Math.sin(phase + 31 * a) * .45);
    const wash = inside ? 18 : 55 * Math.exp(-((y - .833) ** 2) * 455)
      + 80 * Math.exp(-((y - 1.382) ** 2) * 382)
      + (y > 1.44 ? .32 : 1) * (seam + run * Math.exp(-fall * 1.7) + 43 * drip * Math.exp(-fall * 4));
    for (let k = 0; k < 3; k++) M.col[i + k] = Math.max(40, M.col[i + k] - Math.round(wash - lime));
  }
  s.water(ngon(2.6, 8), 1.452);
  // pedestal: plain foot, band of running waves, die, leaf moulding, baluster cornice
  const step = (h0: number, c0: number, h1: number, c1: number, y0: number, y1: number) => s.frustum(cut(h0, c0), cut(h1, c1), y0, y1, st);
  step(0.92, 0.32, 0.92, 0.32, 1.1, 1.62);
  step(0.92, 0.32, 0.84, 0.29, 1.62, 1.68);
  step(0.8, 0.27, 0.8, 0.27, 1.68, 1.88);
  step(0.83, 0.28, 0.83, 0.28, 1.88, 1.92);
  step(0.8, 0.27, 0.68, 0.23, 1.92, 2.0);
  step(0.65, 0.21, 0.65, 0.21, 2.0, 3.12);
  step(0.68, 0.23, 0.68, 0.23, 3.12, 3.15);
  step(0.68, 0.23, 0.8, 0.27, 3.15, 3.28);
  step(0.86, 0.29, 0.86, 0.29, 3.28, 3.32);
  step(0.81, 0.27, 0.81, 0.27, 3.32, 3.46);
  step(0.87, 0.3, 0.87, 0.3, 3.46, 3.51);
  for (let i = 0; i < 8; i++) s.at({ ry: i * 45 }, () => {
    const wide = i % 2 === 0;
    /** distance of this face at half-width h with cut c */
    const face = (h: number, c: number) => (wide ? h : (h - c / 2) * Math.SQRT2);
    const n = wide ? 5 : 2;
    for (let k = 0; k < n; k++) {
      // Graben: a continuous running wave, with the crest rolled back
      // on itself. Sweep the raised lip into the cove between two curls.
      const pitch = (wide ? 1.06 : 0.27 * Math.SQRT2) / n;
      const x = (k - (n - 1) / 2) * pitch, z = face(0.8, 0.27);
      const curl: P2 = [[-0.5, -0.024], [-0.4, 0.022], [-0.25, 0.052], [-0.08, 0.064],
        [0.09, 0.059], [0.19, 0.042], [0.2, 0.019], [0.13, 0.002], [0, -0.003],
        [-0.09, 0.009], [-0.08, 0.023]];
      const lip = (path: P2) => cable(s, path.map(([u, v]) => [x + u * pitch, 1.79 + v, z]),
        0.017, { up: [0, 0, 1], flat: 1.65, m: st, n: 6, front: null });
      lip(curl);
      lip([[-0.5, -0.024], [-0.31, -0.052], [-0.11, -0.064], [0.11, -0.064], [0.31, -0.052], [0.5, -0.024]]);
    }
    const m = wide ? 14 : 5;
    for (let k = 0; k < m; k++) {
      const x = (k - (m - 1) / 2) * (wide ? 0.076 : 0.07);
      s.block([x, 3.39, face(0.81, 0.27) + 0.018], [0.03, 0.13, 0.036], st);
    }
    const eggs = wide ? 7 : 3, spacing = (wide ? 0.98 : 0.25 * Math.SQRT2) / eggs;
    for (let k = 0; k < eggs; k++) {
      const x = (k - (eggs - 1) / 2) * spacing;
      s.at({ pos: [x, 3.215, face(0.74, 0.25)], rx: wide ? 43 : 47.4 }, () => {
        s.lathe([[0, -0.071], [0.19 * spacing, -0.062], [0.33 * spacing, -0.03],
          [0.37 * spacing, 0.031], [0.31 * spacing, 0.073], [0, 0.073]], st, 8);
        if (k + 1 < eggs) {
          const dart = (r: number) => ngon(r, 4, 0, spacing / 2);
          s.frustum(dart(0.025), dart(0.01), -0.066, 0.065, st);
        }
      });
    }
  });
  s.block([0, 3.6, 0], [1.24, 0.18, 1.24], 'graniteLight');
  // lions on the flanks
  for (const q of [-90, 90]) s.at({ ry: q }, () => s.at({ pos: [0, 2.58, 0.65] }, () => lionPort(s, 0.3, st, br)));
  // reliefs in front and behind
  const rel = (ry: number, scene?: () => void) => s.at({ ry }, () => s.at({ pos: [0, 2.56, 0.655] }, () => panel(s, 0.72, 1.02, br, scene)));
  const G = -0.45;
  if (saint === 'josef') {
    // Joseph's dream: the angel stands over the sleeper, palm fronds arch behind
    rel(0, () => {
      mini(s, 0.1, G + 0.03, 0.62, -18, br, { female: true, hair: 'curly', dress: 'gown', side: 4, footL: [0.1, 0.07, -0.02], handR: [-0.62, 1.32, 0.12], elbowR: [0, -1, 0], handL: [0.24, 0.92, 0.12], head: { yaw: -30, pitch: 14 } });
      s.tube(spline([[0.14, 0.03, 0.01], [0.22, 0.1, 0.02], [0.25, 0.0, 0.02], [0.23, -0.2, 0.01]], 4), 0.034, { m: br, k: 0.006, folds: { n: 5, amp: 0.006 } });
      mini(s, -0.24, G + 0.02, 0.6, 78, br, { beard: 'full', hair: 'curly', pelvis: [0.02, 0.13, 0], lean: -20, twist: -22, footL: [0.08, 0.07, 1.0], footR: [-0.14, 0.08, 0.86], kneeR: [-0.2, 1, 0], handR: [-0.16, 0.72, 0.26], elbowR: [-1, -0.6, 0], handL: [0.1, 0.4, 0.4], head: { yaw: -20, pitch: 26 } }, 0.03);
      s.tube([[0.27, -0.2, 0.008], [0.285, 0.2, 0.008], [0.27, 0.4, 0.008]], [0.03, 0.024, 0.02], { m: br, k: 0.006 });
      for (let i = 0; i < 6; i++) s.tube(spline([[0.27, 0.36, 0.01], [0.21 - i * 0.012, 0.45 - i * 0.03, 0.018], [0.08 - i * 0.008, 0.45 - i * 0.045, 0.018], [-0.02 + i * 0.012, 0.36 - i * 0.05, 0.01]], 4), 0.0095, { m: br, k: 0.003 });
    });
    // flight into Egypt: Joseph leads the ass that carries Mary and the child
    rel(180, () => {
      const L = (a: V3, b: V3, ra: number, rb: number) => s.limb(a, b, ra, rb, { m: br, k: 0.018 });
      L([0.24, -0.1, 0.015], [-0.04, -0.09, 0.02], 0.082, 0.078);
      L([-0.06, -0.06, 0.02], [-0.21, 0.02, 0.022], 0.058, 0.044);
      L([-0.21, 0.03, 0.022], [-0.285, -0.08, 0.025], 0.042, 0.026);
      for (const q of [0, 1]) s.limb([-0.2 + q * 0.025, 0.05, 0.02], [-0.215 + q * 0.05, 0.155, 0.02], 0.015, 0.006, { m: br, k: 0.004 });
      for (const [x, f] of [[0.27, 0.05], [0.2, 0.03], [-0.02, -0.02], [-0.09, 0.02]]) { L([x, -0.14, 0.015], [x + f * 0.3, -0.29, 0.015], 0.036, 0.02); L([x + f * 0.3, -0.29, 0.015], [x + f, G + 0.03, 0.015], 0.018, 0.02); }
      s.tube([[0.305, -0.06, 0.01], [0.33, -0.16, 0.01], [0.325, -0.27, 0.01]], [0.014, 0.012, 0.016], { m: br, k: 0.004 });
      mini(s, 0.11, -0.12, 0.6, -52, br, { female: true, hat: 'hood', pelvis: [0, 0.14, 0], footL: [0.12, -0.42, 0.36], footR: [-0.08, -0.42, 0.4], handR: [-0.04, 0.5, 0.32], handL: [0.12, 0.46, 0.32], head: { yaw: 10, pitch: 24 } }, 0.05);
      s.ball([-0.005, 0.1, 0.1], 0.03, { m: br, k: 0.006 });
      s.limb([0.0, 0.07, 0.09], [0.06, 0.01, 0.1], 0.026, 0.024, { m: br, k: 0.01 });
      mini(s, -0.14, G + 0.02, 0.62, 158, br, { beard: 'full', hair: 'curly', footL: [0.13, 0.07, -0.14], footR: [-0.12, 0.07, 0.14], handL: [0.36, 0.9, 0.12], handR: [-0.2, 0.9, 0.16], head: { yaw: -30 } }, 0.05);
    });
  } else {
    // The hunting party and veil are in the measured front panel.
    s.reliefScan = true;
    rel(0);
    // founding of Klosterneuburg: Leopold and Agnes with the master builder, masons at the wall
    rel(180, () => {
      mini(s, 0.0, G + 0.05, 0.64, 4, br, { female: true, hat: 'hood', dress: 'gown', head: { yaw: -16, pitch: 8 }, handL: [0.1, 1.06, 0.24], handR: [-0.12, 1.06, 0.24] }, 0.0);
      mini(s, -0.17, G + 0.03, 0.66, 32, br, { beard: 'long', hat: 'cap', cloak: { hem: 0.05, wide: 0.28 }, handR: [0.02, 1.0, 0.36], handL: [0.24, 1.02, 0.34], head: { yaw: 10, pitch: 10 } }, 0.022);
      mini(s, 0.14, G + 0.04, 0.63, -38, br, { hair: 'curly', cloak: { hem: 0.1, wide: 0.26 }, handR: [-0.2, 1.02, 0.32], handL: [0.06, 1.02, 0.36], head: { yaw: -10, pitch: 14 } }, 0.022);
      s.slab([-0.01, -0.05, 0.13], [0.17, 0.012, 0.06], 0.004, { m: br, k: 0.004, rx: 24 });
      mini(s, 0.22, G + 0.13, 0.48, -70, br, { hat: 'hood', pelvis: [0, 0.5, 0], lean: 26, footL: [0.1, 0.07, -0.3], footR: [-0.1, 0.07, 0.1], kneeL: [0, -0.4, 1], handL: [0.1, 0.62, 0.5], handR: [-0.1, 0.62, 0.5] }, 0.012);
      mini(s, 0.17, G + 0.02, 0.42, 60, br, { hair: 'curly', dress: 'tunic', pelvis: [0, 0.46, 0], lean: 24, footL: [0.1, 0.07, -0.35], footR: [-0.1, 0.07, 0.12], kneeL: [0, -0.4, 1], handL: [0.1, 0.5, 0.5], handR: [-0.1, 0.5, 0.5] }, 0.05);
      for (let r = 0; r < 5; r++) for (let k = 0; k < 2; k++) s.slab([0.285 + (k - 0.5) * 0.062 - (r % 2) * 0.012, -0.04 + r * 0.034, 0.006], [0.056, 0.028, 0.02], 0.004, { m: br, k: 0.002 });
      s.slab([0.28, G + 0.07, 0.03], [0.13, 0.07, 0.05], 0.008, { m: br, k: 0.004 });
      s.ell([-0.29, G + 0.06, 0.02], [0.04, 0.06, 0.03], { m: br, k: 0.006, rz: 20 });
    });
  }
  s.tone = lead;
  s.at({ pos: [0, 3.69, 0], scale: 1.2 }, () => s.piece(() => {
    s.slab([0, 0.035, 0.02], [0.92, 0.07, 0.86], 0.02);
    s.at({ pos: [0, 0.06, 0] }, () => (saint === 'josef' ? stJoseph(s) : stLeopold(s)));
  }, 0.0235));
}
/** St Joseph: right shoulder bare, mantle wound over the left, staff in the right hand, the left pointing; the boy leans on him with a tablet */
function stJoseph(s: Sculpt) {
  const j = human(s, { dress: 'nude', beard: 'full', hair: 'curly', age: 0.6, headScale: 1.06, side: 5, twist: 10, lean: 3, pelvis: [-0.03, 0.96, 0], head: { yaw: 22, pitch: 24, tilt: 6 },
    footL: [0.12, 0.07, -0.02], footR: [-0.14, 0.07, 0.1], kneeR: [-0.2, 0, 1], handR: [-0.42, 1.24, 0.24], elbowR: [-1, -0.7, -0.3], holdR: [0.06, 1, 0.0], gripRadius: 0.02,
    handL: [0.66, 1.36, 0.26], elbowL: [0.2, -1, -0.2], palmL: { palm: [0.1, -0.2, -1], dir: [1, 0.2, 0.15], curl: 0.95 } });
  const T = torso(j);
  s.detail(() => {
    s.tube(spline([[-0.5, 0.02, 0.27], [-0.475, 0.5, 0.25], [-0.455, 0.95, 0.25], [-0.41, 1.52, 0.235]], 5), 0.019, { k: 0.004, folds: { n: 3, amp: 0.002, twist: 3 } });
    s.ell([-0.408, 1.54, 0.235], [0.028, 0.034, 0.028], { k: 0.006 });
    // pointing finger
    s.tube([add(j.gripL, [0.02, 0.03, 0.0]), add(j.gripL, [0.07, 0.055, 0.01]), add(j.gripL, [0.115, 0.085, 0.015])], [0.013, 0.012, 0.009], { k: 0.004 });
  }, 0.0145, 0.7);
  // long robe
  cloth(s, [
    hoop([0, 0, 0], 0.17, 0.145).map((q) => T(q[0], 0.14, q[2])),
    hoop(add(j.pelvis, [0, -0.08, 0.02]), 0.215, 0.185),
    hoop([-0.03, 0.5, 0.05], 0.25, 0.22),
    hoop([-0.03, 0.02, 0.05], 0.29, 0.25),
  ], { closed: true, folds: 16, amp: 0.056, top: 0.5, seed: 5, drift: -1.8 });
  // mantle: from the left shoulder under the right arm, its lower edge dropping to the right
  cloth(s, [
    [T(0.05, 0.5, -0.11), T(0.16, 0.44, -0.12), T(0.25, 0.26, -0.12)],
    [T(0.07, 0.58, -0.01), T(0.17, 0.57, -0.01), T(0.29, 0.44, 0.0)],
    [T(0.0, 0.47, 0.13), T(0.11, 0.42, 0.16), T(0.24, 0.3, 0.14)],
    [T(-0.1, 0.34, 0.14), T(-0.02, 0.25, 0.18), T(0.11, 0.12, 0.2)],
    [T(-0.18, 0.26, 0.05), T(-0.17, 0.14, 0.12), T(-0.1, 0.0, 0.2)],
    [T(-0.16, 0.25, -0.09), T(-0.21, 0.12, -0.07), T(-0.24, -0.04, 0.0)],
    [T(-0.01, 0.3, -0.15), T(-0.05, 0.16, -0.18), T(-0.1, -0.02, -0.2)],
  ], { folds: 6, amp: 0.036, top: 1, seed: 3 });
  // mantle ends: across the lap and down the right side, and behind to the ground
  cloth(s, [
    [T(0.2, 0.16, 0.08), T(0.08, 0.1, 0.19), T(-0.1, 0.05, 0.19), T(-0.24, 0.04, 0.02), T(-0.18, 0.05, -0.14)],
    [add(j.pelvis, [0.23, -0.12, 0.08]), add(j.pelvis, [0.1, -0.2, 0.24]), add(j.pelvis, [-0.12, -0.24, 0.24]), add(j.pelvis, [-0.28, -0.24, 0.05]), add(j.pelvis, [-0.2, -0.24, -0.18])],
    [[0.22, 0.72, 0.1], [0.07, 0.5, 0.28], [-0.16, 0.36, 0.29], [-0.34, 0.3, 0.08], [-0.25, 0.3, -0.2]],
    [[0.21, 0.66, 0.11], [0.06, 0.38, 0.29], [-0.17, 0.18, 0.31], [-0.37, 0.08, 0.1], [-0.27, 0.06, -0.22]],
  ], { folds: 10, amp: 0.058, top: 0.5, seed: 8, drift: 1.6, hem: 0.05 });
  cloth(s, [
    [T(0.2, 0.52, -0.06), T(0.05, 0.5, -0.12), T(-0.1, 0.36, -0.14)],
    [T(0.28, 0.2, -0.12), T(0.05, 0.2, -0.2), T(-0.16, 0.14, -0.18)],
    [[0.28, 0.5, -0.16], [0.02, 0.5, -0.27], [-0.24, 0.5, -0.2]],
    [[0.28, 0.04, -0.16], [0.02, 0.03, -0.3], [-0.26, 0.04, -0.22]],
  ], { folds: 7, amp: 0.04, seed: 11 });
  // the boy: nude but for a hip cloth, looking up over his shoulder, tablet against the saint's robe
  s.at({ pos: [0.36, 0, 0.14], ry: -52, scale: 0.86 }, () => {
    const b = human(s, { child: true, dress: 'nude', hair: 'curly', side: -4, twist: 10, head: { yaw: 62, pitch: -18, tilt: 6 }, footL: [0.12, 0.06, -0.06], footR: [-0.1, 0.06, 0.1],
      handL: [0.02, 0.62, 0.2], elbowL: [1, -0.4, 0.1], palmL: { palm: [-0.4, 0, -1], dir: [-1, 0, 0.1], curl: 0.6 }, handR: [-0.13, 0.86, 0.24], elbowR: [-1, -0.4, 0.2], palmR: { palm: [0.4, 0, -1], dir: [0.2, 1, 0], curl: 0.6 } });
    const P = b.pelvis;
    hipCloth(s, add(P, [0, -0.02, 0.005]), 0.135, 0.2, -0.5, 4);
    s.detail(() => {
      const [a, c] = [[-0.17, 0.42, 0.24], [0.11, 0.42, 0.26]] as V3[];
      s.sheet([[add(a, [0, 0.62, -0.02]), add(c, [0, 0.62, -0.02])], [add(a, [0, 0.3, 0.02]), add(c, [0, 0.3, 0.02])], [a, c]], 0.03, { k: 0.004 });
      s.limb(add(a, [-0.02, 0.63, -0.02]), add(c, [0.02, 0.63, -0.02]), 0.03, 0.03, { k: 0.004 });
    }, 0.0165, 0.8);
  });
}
/** St Leopold: ducal hat, ermine-collared mantle, church plan in the right hand held out to the boy, banner in the left */
function stLeopold(s: Sculpt) {
  const j = human(s, { dress: 'robe', hem: 0.03, beard: 'long', hair: 'long', locks: { ends: -0.12, wave: 0.014, vol: 1.2 }, age: 0.5, headScale: 1.07, side: -3, twist: -12, lean: 4, head: { yaw: -14, pitch: 26, tilt: -8 }, girth: 1.06,
    footL: [0.13, 0.07, 0.02], footR: [-0.12, 0.07, 0.1], handR: [-0.16, 1.2, 0.34], elbowR: [-1, -0.5, 0], palmR: { palm: [0.3, 0.2, -1], dir: [1, 0.1, 0.2], curl: 0.8 },
    handL: [0.3, 1.2, 0.24], elbowL: [1, -0.7, -0.2], holdL: [0.27, 0.95, -0.12], gripRadius: 0.02 });
  const T = torso(j);
  const H = headAt(j);
  s.detail(() => {
    // hat: scalloped fur brim standing out, low cap gathered under a cross
    const at = (a: number, r: number, y: number) => H(Math.sin(a) * r, y, Math.cos(a) * r * 1.12 - 0.015);
    for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.2832; s.tube([at(a, 0.09, 0.055), at(a, 0.118, 0.09), at(a, 0.135, 0.128)], [0.026, 0.03, 0.026], { k: 0.01 }); }
    s.ell(H(0, 0.12, -0.015), [0.11, 0.075, 0.122], { k: 0.012 });
    for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.2832; s.tube([at(a, 0.1, 0.135), at(a, 0.075, 0.18), at(a, 0.02, 0.2)], 0.014, { k: 0.008 }); }
    s.limb(H(0, 0.19, -0.01), H(0, 0.23, -0.01), 0.017, 0.013, { k: 0.004 });
    for (const [x, y] of [[-1, 0], [1, 0], [0, 1], [0, -1]]) s.limb(H(x * 0.008, 0.265 + y * 0.008, -0.01), H(x * 0.042, 0.265 + y * 0.042, -0.01), 0.0085, 0.017, { k: 0.002 });
  }, 0.0145, 0.8);
  // mantle round both shoulders and across the chest
  cloth(s, [
    [T(0.09, 0.56, -0.09), T(0.2, 0.48, -0.1), T(0.28, 0.24, -0.1)],
    [T(0.11, 0.57, 0.02), T(0.25, 0.46, 0.04), T(0.33, 0.2, 0.05)],
    [T(0.07, 0.5, 0.11), T(0.14, 0.38, 0.17), T(0.18, 0.18, 0.21)],
    [T(-0.02, 0.45, 0.13), T(0.0, 0.32, 0.2), T(0.0, 0.12, 0.24)],
    [T(-0.09, 0.5, 0.11), T(-0.15, 0.4, 0.17), T(-0.17, 0.22, 0.23)],
    [T(-0.12, 0.57, 0.02), T(-0.27, 0.46, 0.05), T(-0.36, 0.24, 0.08)],
    [T(-0.09, 0.56, -0.09), T(-0.22, 0.48, -0.1), T(-0.31, 0.26, -0.08)],
  ], { folds: 6, amp: 0.036, top: 1, seed: 6 });
  // its front edge from the left arm across the lap
  cloth(s, [
    [T(0.26, 0.26, 0.05), T(0.14, 0.2, 0.2), T(-0.03, 0.2, 0.22), T(-0.2, 0.22, 0.12)],
    [T(0.29, 0.0, 0.06), T(0.13, -0.06, 0.24), T(-0.05, -0.02, 0.25), T(-0.22, 0.02, 0.12)],
    [[0.32, 0.55, 0.1], [0.15, 0.4, 0.3], [-0.05, 0.56, 0.29], [-0.22, 0.74, 0.14]],
    [[0.33, 0.24, 0.1], [0.17, 0.12, 0.31], [-0.03, 0.4, 0.31], [-0.21, 0.66, 0.16]],
  ], { folds: 8, amp: 0.056, top: 0.6, seed: 12, drift: 1.2, hem: 0.05 });
  // and the long back
  cloth(s, [
    [T(0.27, 0.36, -0.02), T(0.13, 0.42, -0.17), T(-0.13, 0.42, -0.17), T(-0.3, 0.36, -0.02)],
    [T(0.33, 0.05, -0.04), T(0.14, 0.05, -0.23), T(-0.14, 0.05, -0.23), T(-0.36, 0.05, -0.02)],
    [[0.35, 0.45, -0.03], [0.14, 0.45, -0.28], [-0.14, 0.45, -0.28], [-0.36, 0.45, 0.0]],
    [[0.37, 0.03, -0.02], [0.14, 0.02, -0.31], [-0.14, 0.02, -0.31], [-0.37, 0.03, 0.02]],
  ], { folds: 11, amp: 0.046, seed: 9, hem: 0.01 });
  // banner: staff slanting up from the plinth past his shoulder, the cloth hanging in a triangle from its tip
  s.detail(() => {
    const [a, b] = [[-0.02, 0.01, 0.42], [0.62, 2.28, 0.1]] as V3[];
    const g = j.gripL;
    s.limb(add(g, mul(sub(a, b), (g[1] - a[1]) / (b[1] - a[1]))), add(g, mul(sub(b, a), (b[1] - g[1]) / (b[1] - a[1]))), 0.018, 0.016, { k: 0.003 });
  }, 0.0145, 0.8);
  const up = (y: number): V3 => add(j.gripL, [((y - j.gripL[1]) * 0.64) / 2.27, y - j.gripL[1], (-(y - j.gripL[1]) * 0.32) / 2.27]);
  s.detail(() => {
    s.ball(up(2.28), 0.026, { k: 0.004 });
    s.limb(up(2.29), up(2.42), 0.03, 0.006, { k: 0.004, squash: [[0, 0, 1], 0.4] });
    s.sheet([[up(2.24), lerp(up(2.24), up(1.96), 0.5), up(1.7)], [add(up(2.12), [0.08, -0.06, 0.03]), add(up(1.9), [0.1, -0.08, 0.05]), add(up(1.62), [0.07, -0.06, 0.03])], [add(up(1.98), [0.15, -0.14, 0.0]), add(up(1.78), [0.16, -0.16, 0.01]), add(up(1.56), [0.1, -0.12, 0.0])], [add(up(1.8), [0.22, -0.26, 0.04]), add(up(1.66), [0.19, -0.24, 0.05]), add(up(1.5), [0.12, -0.18, 0.03])]], 0.03, { k: 0.008 });
  }, 0.0185, 0.8);
  // the boy, his back to us, unrolls the plan
  s.at({ pos: [-0.36, 0, 0.36], ry: 142, scale: 0.86 }, () => {
    const b = human(s, { child: true, dress: 'nude', hair: 'curly', side: 3, head: { yaw: 6, pitch: -14 }, footL: [0.13, 0.06, 0.06], footR: [-0.12, 0.06, -0.12],
      handL: [0.16, 0.98, 0.22], elbowL: [1, -0.5, 0], palmL: { palm: [-0.6, 0, 0.4], dir: [0, 1, 0.3], curl: 0.5 }, handR: [-0.1, 0.8, 0.26], elbowR: [-1, -0.5, 0], palmR: { palm: [0.6, 0.2, 0.3], dir: [0, 0.4, 1], curl: 0.5 } });
    const P = b.pelvis;
    hipCloth(s, add(P, [0, -0.03, 0.005]), 0.135, 0.22, 0.4, 2);
    const B = torso(b);
    cloth(s, [[B(-0.12, 0.33, 0.02), B(-0.05, 0.36, -0.03), B(0.0, 0.34, -0.07)], [B(-0.15, 0.14, -0.05), B(-0.07, 0.14, -0.12), B(0.03, 0.14, -0.13)], [add(P, [-0.17, -0.1, -0.05]), add(P, [-0.08, -0.12, -0.16]), add(P, [0.05, -0.1, -0.16])]], { folds: 4, amp: 0.024, seed: 7 });
  });
  s.detail(() => {
    const a = add(j.gripR, [0.02, 0.02, 0.02]);
    s.sheet([[add(a, [-0.09, 0.09, 0.0]), add(a, [0.09, 0.11, 0.0])], [add(a, [-0.1, 0.0, 0.035]), add(a, [0.09, 0.02, 0.035])], [add(a, [-0.13, -0.16, 0.03]), add(a, [0.08, -0.16, 0.02])], [add(a, [-0.17, -0.36, 0.02]), add(a, [0.05, -0.38, 0.0])]], 0.026, { k: 0.006 });
    s.limb(add(a, [-0.18, -0.37, 0.03]), add(a, [0.06, -0.4, 0.0]), 0.026, 0.026, { k: 0.004 });
  }, 0.0165, 0.8);
}

/** Smooth curve of n + 1 points through c. */
function curve(c: V3[], n: number): V3[] {
  const P = (i: number) => c[Math.max(0, Math.min(c.length - 1, i))];
  return Array.from({ length: n + 1 }, (_, k) => {
    const u = (k / n) * (c.length - 1);
    const i = Math.min(c.length - 2, Math.floor(u));
    const t = u - i;
    const [a, b, d, e] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
    return [0, 1, 2].map((q) => 0.5 * (2 * b[q] + (d[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * d[q] - e[q]) * t * t + (3 * b[q] - a[q] - 3 * d[q] + e[q]) * t * t * t)) as V3;
  });
}

interface Hang {
  /** pelvis, the line from there to the neck, and where the chest faces */
  at: V3;
  up: V3;
  front: V3;
  scale: number;
  /** direction the face looks */
  look?: V3;
  cell?: number;
}
/** human() held by the pelvis in any attitude, in a piece of its own; hands, feet, elbows, knees, shafts and palms are given in the surrounding frame, as are the joints. */
function pose(s: Sculpt, h: Hang, o: HumanOpt): Joints {
  const y = norm(h.up);
  const x = norm(cross(y, h.front));
  const z = cross(x, y);
  const r = [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]];
  const D = (v?: V3): V3 | undefined => v && [dot(v, x), dot(v, y), dot(v, z)];
  const P = (v?: V3): V3 | undefined => v && mul(D(sub(v, h.at))!, 1 / h.scale);
  const palm = (q: HumanOpt['palmL']) => q && { ...q, palm: D(q.palm), dir: D(q.dir) };
  const l = h.look && norm(D(h.look)!);
  const deg = 180 / Math.PI;
  const head = l ? { yaw: Math.atan2(l[0], l[2]) * deg - (o.twist ?? 0), pitch: -Math.asin(l[1]) * deg - (o.lean ?? 0) * 0.4, tilt: o.head?.tilt } : o.head;
  const rz = Math.asin(r[3]) * deg;
  const rx = Math.atan2(-r[5], r[4]) * deg;
  const ry = Math.atan2(-r[6], r[0]) * deg;
  const j = s.at({ pos: h.at, rx, ry, rz, scale: h.scale }, () =>
    s.detail(() => human(s, {
      ...o, head, pelvis: [0, 0, 0], handL: P(o.handL), handR: P(o.handR), footL: P(o.footL), footR: P(o.footR),
      elbowL: D(o.elbowL), elbowR: D(o.elbowR), kneeL: D(o.kneeL), kneeR: D(o.kneeR), holdL: D(o.holdL), holdR: D(o.holdR), palmL: palm(o.palmL), palmR: palm(o.palmR),
    }), h.cell ?? 0.034, 1));
  const out = {} as Joints;
  for (const k of Object.keys(j) as Array<keyof Joints>) out[k] = k === 'look' || k === 'headUp' ? applyR(r, j[k]) : add(applyR(r, mul(j[k], h.scale)), h.at);
  return out;
}

/** Cloth in a finer piece of its own. */
const hang = (s: Sculpt, rails: V3[][], o: DrapeOpt, cell = 0.03) => s.detail(() => drape(s, rails, { thick: 0.045, top: 0.4, hem: 0.03, ...o }), cell, 0.9);

/** Leaf from p along d, its face toward n: midrib furrow, lobes edges times waves along the rim, tip curling back by curl. */
function leaf(s: Sculpt, p: V3, d0: V3, n0: V3, L: number, w: number, o: { curl?: number; lobes?: number; m?: string; t?: number } = {}) {
  const d = norm(d0);
  const x = norm(cross(d, n0));
  const n = cross(x, d);
  const N = o.lobes ? 14 : 8;
  s.sheet(Array.from({ length: N + 1 }, (_, i) => {
    const t = i / N;
    const a = (o.curl ?? 0.8) * t * t * 1.6;
    const c = add(p, add(mul(d, L * (t - 0.22 * t * a)), mul(n, L * (0.12 * Math.sin(t * 3) + 0.3 * t * a * 0.9))));
    const h = w * Math.max(0.12, Math.sin(Math.PI * (0.1 + 0.86 * t)) ** 0.8) * (o.lobes ? 0.8 + 0.2 * Math.cos(t * o.lobes * 6.283) : 1);
    return [-1, -0.5, 0, 0.5, 1].map((q): V3 => add(c, add(mul(x, q * h), mul(n, h * (0.4 * Math.abs(q) + (o.lobes ? 0.12 * Math.cos(t * o.lobes * 6.283) * Math.abs(q) : 0))))));
  }), o.t ?? 0.04, { m: o.m, k: 0.008 });
}

/** Rows of overlapping feathers or scales round a tube through c with radii r; up marks the middle of the row, span its reach in radians. */
function plumage(s: Sculpt, c: V3[], r: number[], w: number, up: V3, n: number, span = 5.6, o: { m?: string; lift?: number; long?: number } = {}) {
  c.forEach((p, i) => {
    const d = norm(sub(c[Math.min(c.length - 1, i + 1)], c[Math.max(0, i - 1)]));
    const x = norm(cross(up, d));
    const y = cross(d, x);
    for (let j = 0; j < n; j++) {
      const a = ((j + (i % 2) * 0.5) / n - 0.5) * span;
      const q = add(mul(y, Math.cos(a)), mul(x, Math.sin(a)));
      const t = norm(add(d, mul(q, o.lift ?? 0.2)));
      const b = norm(cross(q, t));
      s.ell(add(p, mul(q, r[i])), [w, w * 0.34, w * (o.long ?? 1.5)], { m: o.m, k: 0.005, basis: [b, cross(t, b), t] });
    }
  });
}

/** Bird's wing from root to tip, bowed toward bow; quills reach along back at the root and along the arm at the tip. Coverts lie on the side n faces. */
function pinion(s: Sculpt, root: V3, tip: V3, bow: V3, back: V3, n: V3, L: number, o: { m?: string; q?: number } = {}) {
  const d = norm(sub(tip, root));
  const b = norm(back);
  const u = norm(n);
  const arm = curve([root, add(lerp(root, tip, 0.35), bow), add(lerp(root, tip, 0.7), mul(bow, 0.8)), tip], 20);
  const S = Math.hypot(...sub(tip, root));
  s.tube(arm, arm.map((_, i) => S * (0.085 - 0.0032 * i)), { m: o.m, k: 0.03 });
  const Q = o.q ?? 13;
  for (const [cnt, len, w, out] of [[Q, 1, 0.062, 0], [Q - 2, 0.56, 0.058, 0.035], [Q - 3, 0.3, 0.052, 0.06]])
    for (let i = 0; i < cnt; i++) {
      const t = i / (cnt - 1);
      const p = add(arm[Math.round(2 + t * 18)], mul(u, S * out));
      const e = norm(add(mul(b, 1 - 0.8 * t ** 1.7), mul(d, 0.08 + 1.05 * t ** 1.7)));
      const l = L * len * (0.78 + 0.3 * Math.sin(t * 2.7));
      const at = (v: number) => add(add(p, mul(e, l * v)), mul(u, -l * 0.16 * v * v));
      const R = S * w;
      s.tube([at(0), at(0.4), at(0.8), at(1)], [R * 0.8, R, R * 0.9, R * 0.35], { m: o.m, k: 0.006, squash: [u, 0.42] });
    }
}

/** Points in a figure's head frame: own left, crown, face, in units of a life-size head. */
const headOf = (j: Joints, k: number) => {
  const X = cross(j.headUp, j.look);
  return (x: number, y: number, z: number): V3 => add(j.head, mul(add(mul(X, x), add(mul(j.headUp, y), mul(j.look, z))), k));
};
/** Wavy strands from each root, falling along d for about l, thinning to a point. */
function strands(s: Sculpt, roots: V3[], d: V3, l: number, r: number, side: V3, o: { m?: string; wave?: number } = {}) {
  const w = norm(side);
  roots.forEach((p, i) => {
    const k = l * (0.78 + 0.3 * Math.abs(Math.sin(i * 2.7 + 1)));
    const e = r * (o.wave ?? 1.1) * (i % 2 ? 1 : -1);
    const c = curve([p, add(p, add(mul(d, k * 0.35), mul(w, e))), add(p, add(mul(d, k * 0.7), mul(w, -e))), add(p, add(mul(d, k), mul(w, e * 0.7)))], 9);
    s.tube(c, c.map((_, q) => r * (1.05 - 0.85 * (q / 9) ** 2)), { m: o.m, k: r * 0.12 });
  });
}

/** Outline (counter-clockwise seen from +y with z down, i.e. front, right, back, left) moved outward by d, corners kept sharp. */
const offset = (p: P2, d: number): P2 => p.map((q, i) => {
  const a = p[(i + p.length - 1) % p.length], b = p[(i + 1) % p.length];
  const n = (u: number[], v: number[]) => { const l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1; return [-(v[1] - u[1]) / l, (v[0] - u[0]) / l]; };
  const m = n(a, q), o = n(q, b), k = d / Math.max(0.3, 1 + m[0] * o[0] + m[1] * o[1]);
  return [q[0] + (m[0] + o[0]) * k, q[1] + (m[1] + o[1]) * k];
});
/** Moulded faces round an outline: profile of [projection, height]; top = false leaves it open. */
function moulded(s: Sculpt, line: P2, prof: P2, y0: number, m: string, top = true) {
  for (let i = 0; i + 1 < prof.length; i++) s.frustum(offset(line, prof[i][0]), offset(line, prof[i + 1][0]), y0 + prof[i][1], y0 + prof[i + 1][1], m, top && i === prof.length - 2);
}

/** Fish along c, tail first: scaled body, fins, gaping mouth. */
function carp(s: Sculpt, c0: V3[], R: number, up: V3) {
  const N = 16;
  const c = curve(c0, N);
  const r = c.map((_, i) => R * (0.3 + 0.72 * Math.sin(Math.PI * (0.05 + (i / N) * 0.58)) ** 0.9));
  s.tube(c, r, { k: 0.01 });
  plumage(s, c.slice(1, N - 3), r.slice(1).map((v) => v * 0.98), R * 0.3, up, 9, 5.8, { lift: 0.06, long: 1.1 });
  const e = c[N], d = norm(sub(c[N], c[N - 1])), x = norm(cross(up, d)), u = cross(d, x);
  const h = (p: number, q: number, z: number): V3 => add(e, add(mul(x, p * R), add(mul(u, q * R), mul(d, z * R))));
  s.ell(h(0, 0.1, 0.15), [R * 1.02, R * 1.08, R * 0.95], { k: 0.012, basis: [x, u, d] });
  s.tube([h(0, 0.25, 0.7), h(0, 0.2, 1.15), h(0, 0.38, 1.5)], [R * 0.62, R * 0.5, R * 0.3], { k: 0.01, squash: [u, 0.6] });
  s.tube([h(0, -0.4, 0.6), h(0, -0.5, 1.0), h(0, -0.72, 1.3)], [R * 0.5, R * 0.4, R * 0.24], { k: 0.01, squash: [u, 0.6] });
  s.tube([h(0, -0.15, 0.95), h(0, -0.18, 1.6)], [R * 0.2, R * 0.34], { k: 0.006, cut: true });
  for (const q of [-1, 1]) {
    s.ring(h(q * 0.86, 0.42, 0.35), R * 0.26, R * 0.1, add(mul(x, q), mul(u, 0.4)), { k: 0.004 });
    s.ball(h(q * 0.84, 0.42, 0.35), R * 0.2, { k: 0.003 });
    s.tube([h(q * 0.7, 0.1, -0.3), h(q * 1.05, -0.2, -0.45), h(q * 0.7, -0.75, -0.3)], R * 0.12, { k: 0.006 });
    leaf(s, add(c[N - 3], mul(x, q * R * 0.85)), add(mul(d, -0.9), mul(x, q * 0.35)), u, R * 1.2, R * 0.36, { curl: 0.1, t: 0.026 });
  }
  const t = norm(sub(c[0], c[1])), w = norm(cross(t, x));
  for (const q of [-1, 1]) leaf(s, c[0], add(t, mul(w, q * 0.75)), x, R * 2.0, R * 0.6, { curl: 0.4 * q, t: 0.03 });
  s.sheet([4, 6, 8, 10, 12].map((i) => { const b = norm(sub(c[i + 1], c[i - 1])), v = norm(sub(up, mul(b, dot(up, b)))); return [add(c[i], mul(v, r[i] * 0.8)), add(c[i], add(mul(v, r[i] + R * 0.55 * Math.sin((i - 2) / 3.6)), mul(b, -R * 0.4)))]; }), 0.024, { k: 0.006 });
}

/** Upright slab with the outline (x, y) between two depths. */
const upright = (s: Sculpt, o: P2, z0: number, z1: number, m: string) => s.at({ rx: 90 }, () => { const q = o.map(([x, y]): [number, number] => [x, -y]); s.frustum(q, q, z0, z1, m); });
/** Wall x0..x1, y0..y1 with its face at zf round a shell-hooded niche of half-width r and elliptic depth d, floor at sill, arch springing at sp; with archivolt, imposts and keystone. */
function shellBay(s: Sculpt, x0: number, x1: number, y0: number, y1: number, zf: number, n: { x: number; r: number; sill: number; sp: number; d: number }, m: string, mi: string, flutes = 11) {
  const { x, r, sill, sp, d } = n;
  const K = 28;
  const box = (a: number, b: number, c: number, e: number) => { if (b - a > 0.01 && e - c > 0.01) s.block([(a + b) / 2, (c + e) / 2, zf - d / 2], [b - a, e - c, d], m); };
  box(x0, x - r, y0, y1);
  box(x + r, x1, y0, y1);
  box(x - r, x + r, y0, sill);
  const P = (i: number, R: number): [number, number] => { const a = (i / K) * Math.PI; return [x + Math.cos(a) * R, sp + Math.sin(a) * R]; };
  for (let i = 0; i < K; i++) {
    const [a, b] = [P(i, r), P(i + 1, r)];
    upright(s, [a, b, [b[0], y1], [a[0], y1]], zf - 0.12, zf, m);
    for (const [r0, r1, h] of [[0, 0.09, 0.03], [0.09, 0.2, 0.06], [0.2, 0.25, 0.1]]) upright(s, [P(i, r + r0), P(i + 1, r + r0), P(i + 1, r + r1), P(i, r + r1)], zf - 0.02, zf + h, m);
  }
  const arc = (R: number): P2 => Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * Math.PI; return [x + Math.cos(a) * r * R, zf - 0.012 - Math.sin(a) * d * R]; });
  const ring = (a: P2, b: P2, ya: number, yb: number, t: string) => { for (let i = 0; i + 1 < a.length; i++) { const q: P2 = [a[i], a[i + 1], b[i + 1], b[i]]; s.frustum(q, q, ya, yb, t); } };
  ring(arc(0.985), arc(1.1), sill, sp, mi);
  ring(arc(0.95), arc(1.05), sp - 0.09, sp, mi);
  ring(arc(0.97), arc(1.05), sp - 0.3, sp - 0.24, mi);
  // hood: flutes spreading from the back
  const N = flutes * 6;
  const T = 7;
  s.at({ rx: 90 }, () => {
    const q = (i: number, k: number, o: number): [number, number] => { const a = (i / N) * Math.PI, t = (k / T) * Math.PI / 2; const R = r * Math.sin(t) * (1 - 0.055 * Math.abs(Math.cos((a * flutes) % Math.PI + 1e-9)) ** 3) + o; return [x + Math.cos(a) * R, -(sp + Math.sin(a) * R)]; };
    for (let k = 0; k < T; k++) for (let i = 0; i < N; i++) {
      const z = (v: number) => zf - d * Math.cos((v / T) * Math.PI / 2);
      s.frustum([q(i, k, 0), q(i + 1, k, 0), q(i + 1, k, 0.1), q(i, k, 0.1)], [q(i, k + 1, 0), q(i + 1, k + 1, 0), q(i + 1, k + 1, 0.1), q(i, k + 1, 0.1)], z(k), z(k + 1), mi, k === T - 1);
    }
  });
  for (const e of [-1, 1]) {
    s.block([x + e * (r + 0.13), sp - 0.05, zf + 0.02], [0.34, 0.1, 0.16], m);
    s.block([x + e * (r + 0.12), sp - 0.2, zf + 0.01], [0.28, 0.2, 0.08], m);
    s.block([x + e * (r + 0.12), sp - 0.33, zf + 0.02], [0.31, 0.05, 0.12], m);
  }
}
/** Fluted Doric column on a square plinth from y0 to y1. */
function doric(s: Sculpt, x: number, z: number, y0: number, y1: number, r: number, m: string) {
  const h = y1 - y0;
  s.block([x, y0 + 0.05, z], [r * 2.7, 0.1, r * 2.7], m);
  s.lathe([[r * 1.3, y0 + 0.1], [r * 1.34, y0 + 0.16], [r * 1.28, y0 + 0.21], [r * 1.1, y0 + 0.24], [r * 1.14, y0 + 0.29], [r * 1.02, y0 + 0.34], [0, y0 + 0.34]], m, 28, x, z);
  const O = (R: number): P2 => Array.from({ length: 80 }, (_, i) => { const a = (i / 80) * 6.2832, q = R * (1 - [0, 0.045, 0.06, 0.045][i % 4]); return [x + Math.sin(a) * q, z + Math.cos(a) * q]; });
  const L = [0.34, h * 0.35, h * 0.7, h - 0.42];
  const R = [r, r * 0.985, r * 0.91, r * 0.82];
  for (let i = 0; i < 3; i++) s.frustum(O(R[i]), O(R[i + 1]), y0 + L[i], y0 + L[i + 1], m, false);
  const c = y1 - 0.42;
  s.lathe([[r * 0.86, c - 0.02], [r * 0.9, c], [r * 0.9, c + 0.05], [r * 0.83, c + 0.06], [r * 0.83, c + 0.18], [r * 0.95, c + 0.2], [r * 1.1, c + 0.26], [r * 1.14, c + 0.31], [0, c + 0.31]], m, 28, x, z);
  s.block([x, y1 - 0.055, z], [r * 2.5, 0.11, r * 2.5], m);
}
/** Outline symmetric in x from circles [cx, cz, r, from, to] (degrees, 0 = front), each grown by d. */
const lobed = (c: number[][], d: number, end: P2 = []): P2 => {
  const q = c.flatMap(([x, z, r, a, b]) => Array.from({ length: 11 }, (_, i): [number, number] => { const t = (a + ((b - a) * i) / 10) * Math.PI / 180, R = Math.max(0.03, r + d); return [x + Math.sin(t) * R, z + Math.cos(t) * R]; })).concat(end.map(([x, z]) => [x + d, z]));
  return q.concat(q.map(([x, z]): [number, number] => [-x, z]).reverse().slice(0, -1));
};
/** Loose cloth round a torso: rows of [height pelvis 0 .. neck 1, half-width, half-depth, forward shift] in life-size units, k the figure's scale. */
const chemise = (s: Sculpt, j: Joints, k: number, rows: number[][], o: DrapeOpt = {}, cell = 0.026) => {
  const up = norm(sub(j.neck, j.pelvis)), x = norm(sub(j.shoulderL, j.shoulderR)), f = norm(cross(x, up));
  hang(s, rows.map(([t, rx, rz, dz = 0]) => Array.from({ length: 22 }, (_, i): V3 => { const a = (i / 22) * 6.2832; return add(lerp(j.pelvis, j.neck, t), mul(add(mul(x, Math.sin(a) * rx), mul(f, Math.cos(a) * rz + dz)), k)); })), { closed: true, folds: 15, amp: 0.042, top: 0.7, hem: 0.01, thick: 0.045, clear: 0.005, fall: 0.25, ...o }, cell);
};
/** Closed cloth hung from hoops [centre, half-width, half-depth]: skirts, or sleeves when along is the arm. */
const hoops = (s: Sculpt, rows: Array<[V3, number, number]>, front: V3, o: DrapeOpt = {}, cell = 0.026) => hang(s, rows.map(([c, rx, rz], i) => {
  const y = norm(sub(rows[Math.max(0, i - 1)][0], rows[Math.min(rows.length - 1, i + 1)][0]));
  const x = norm(cross(y, front)), f = cross(x, y);
  return Array.from({ length: 24 }, (_, q): V3 => { const a = (q / 24) * 6.2832; return add(c, add(mul(x, Math.sin(a) * rx), mul(f, Math.cos(a) * rz))); });
}), { closed: true, folds: 13, amp: 0.06, top: 0.35, thick: 0.045, clear: 0.01, fall: 0.4, ...o }, cell);

/** Curved red-granite basin of the Michaelertrakt wall fountains; the niche belongs to the building. */
function michaelerBasin(s: Sculpt) {
  const front: P2 = [];
  for (let i = 0; i <= 16; i++) { const a = Math.PI * (i / 16); front.push([-Math.cos(a) * 3.9, 0.15 + Math.sin(a) * 2.9]); }
  const inner: P2 = front.map(([x, z]) => [x * 0.93, 0.25 + (z - 0.15) * 0.88]);
  band(s, inner, front, 0, 0.75, '#74493d', false);
  s.frustum(front, front, 0, 0.12, '#74493d');
  const lip: P2 = front.map(([x, z]) => [x * 1.02, 0.15 + (z - 0.15) * 1.03]);
  band(s, inner, lip, 0.75, 0.85, '#74493d', false);
  s.water(inner, 0.62);
}
const shift = (o: P2, dx: number, dz: number): P2 => o.map(([x, z]) => [x + dx, z + dz]);

export default works(
  // ------------------------------------------------------------------ Donnerbrunnen
  {
    id: 'donnerbrunnen',
    name: 'Providentiabrunnen (Donnerbrunnen)',
    place: 'Neuer Markt',
    artist: 'Georg Raphael Donner',
    year: '1739',
    about: 'Providentia, the wise foresight of the city government, sits above four putti with fish; on the rim recline the rivers Traun, Enns, Ybbs and March. The lead originals were replaced by bronze casts in 1873.',
    x: 52.6,
    z: -4.6,
    facing: 193,
    photo: 'donnerbrunnen',
    clear: 10,
    jets: [
      { from: [-0.16, 3.62, 1.0], v: [0, 1.6, 0.9], n: 10 },
      { from: [1.46, 3.42, 0.06], v: [1.3, 1.5, 0], n: 10 },
      { from: [0.28, 3.36, -0.9], v: [0.1, 1.6, -1.1], n: 10 },
      { from: [-1.48, 3.42, -0.08], v: [-1.3, 1.5, 0], n: 10 },
      { from: [3.2, 1.71, -2.08], v: [0.1, 0, 0.7], n: 6 },
      { from: [-2.1, 1.65, 2.78], v: [0.5, 0, 0.1], n: 6 },
    ],
    build: (s) => {
      s.nearTris = 150000;
      s.farTris = 20000;
      s.headFocus = 2;
      const st = '#9b9c9a';
      const ps = '#7c877d';
      const dir = (a: number): [number, number] => [Math.sin(a), Math.cos(a)];
      const deg = Math.PI / 180;
      // plan: round bulges front and back, slanting corner fields between pilasters carrying the rivers, straight sides
      const c0 = [2.47, 3.94];
      const [n0, t0] = [[0.69, 0.724], [0.724, -0.69]];
      const cp = (t: number, n: number): [number, number] => [c0[0] + t0[0] * t + n0[0] * n, c0[1] + t0[1] * t + n0[1] * n];
      const arc = (r: number, a1: number, k: number) => Array.from({ length: k + 1 }, (_, i): [number, number] => { const d = dir((i / k) * a1 * deg); return [d[0] * r, 3.4 + d[1] * r]; });
      const round = (q: P2): P2 => {
        const right = q.concat(q.map(([x, z]): [number, number] => [x, -z]).reverse());
        return right.concat(right.map(([x, z]): [number, number] => [-x, z]).reverse()).filter(([x, z], i, l) => { const p = l[(i + l.length - 1) % l.length]; return Math.hypot(x - p[0], z - p[1]) > 1e-3; });
      };
      // Five broad voussoirs across the centre and two ends. The
      // three narrow stations at a joint follow the full profile.
      const angles = Array.from({length:15}, (_,i) => i * 74/14)
        .concat(...[12.8, 38.4, 64].map(a => [a-.29,a,a+.29])).sort((a,b) => a-b);
      const endArc = (r: number): P2 => angles.map(a => [r*Math.sin(a*deg), 3.4+r*Math.cos(a*deg)]);
      const plan = round([...endArc(2.62), cp(0, 0.13), cp(0.38, 0.13), cp(0.38, 0), cp(1.6, 0), cp(1.6, 0.13), cp(2.0, 0.13), [cp(2.0, 0.13)[0], 2.3], [3.93, 2.3]]);
      const inner = round([...endArc(2.28), cp(0, -0.95), cp(0.38, -0.95), cp(0.38, -0.95 + 1e-2), cp(1.52, -0.94), cp(1.52, -0.95), cp(1.6, -0.95), [3.59, 2.4], [3.58, 2.38]]);
      // A circular flight in front of each bulge, with a short return
      // onto the straight steps under the reclining river figures.
      for (let i = 0; i < 4; i++) {
        const d = 1.42 - i * .36, r = 2.62 + d;
        const z = 3.855 + .95 * d, back = 3.56 + .8 * d;
        // End each concentric arc at its own landing. Offsetting
        // the re-entrant corner would fold the last few treads back.
        const angle = Math.acos((z - 3.4) / r) / deg;
        const o = round([...arc(r, angle, 20), [3.08 + d, z], [3.08 + d, back], [4.05 + d, back]]);
        fountainStep(s, o, i, '#909190', true);
      }
      const y0 = 0.64;
      // Neuer Markt, Thomas Ledl. The front course rises past the
      // low roll, swells under the neck, then turns back at the lip.
      // Keep the landing under the bronzes flush with the water rim.
      const section: P2 = [[.038, 0], [.038, .126], [.026, .145], [.028, .157],
        [.06, .177], [.071, .221], [.06, .249], [.029, .27], [.025, .323],
        [.045, .409], [.09, .512], [.115, .562], [.119, .61], [.105, .657],
        [.074, .679], [-.012, .697], [-.034, .719], [-.034, .755],
        [.025, .777], [.062, .797], [.071, .829], [.065, .855], [.03, .88]];
      const wall = s['hard'], first = wall.pos.length;
      net(s, section.map(([d, h]) => {
        const ring = offset(plan, d);
        const row = ring.map(([x, z], i): V3 => {
          const [a, b] = plan[i];
          const roundEnd = Math.abs(b) > 4.08;
          const angle = Math.atan2(Math.abs(a), Math.abs(b)-3.4) / deg;
          const joint = roundEnd && Math.abs(angle % 25.6 - 12.8) < .01 && h < .88 ? .006 : 0;
          // Straight seats have a shorter die above their plinth.
          const lift = roundEnd ? 0 : .10 * Math.sin(h / .88 * Math.PI);
          return [x - Math.sign(x)*joint*Math.sin(angle*deg), y0 + h + lift, z - Math.sign(z)*joint*Math.cos(angle*deg)];
        });
        return [...row, row[0]];
      }), { far: true, front: null, m: st, crease: 36 });
      for (let i = first; i < wall.pos.length; i += 3) {
        const h = wall.pos[i + 1] - y0;
        const dark = 32 * Math.exp(-((h - .724) ** 2) * 530) + 20 * Math.exp(-((h - .161) ** 2) * 1000);
        const z = Math.abs(wall.pos[i+2])-3.4;
        const angle = Math.atan2(Math.abs(wall.pos[i]), z) / deg;
        const seam = z > .68 && Math.abs(angle % 25.6 - 12.8) < .13 ? 51 : 0;
        for (let k = 0; k < 3; k++) wall.col[i+k] = Math.max(32, wall.col[i+k] - Math.round(dark + seam));
      }
      const rim = y0 + .88;
      const wy = rim - .04;
      const edge = offset(plan, 0.03);
      inner.forEach((_, i) => { const j = (i + 1) % inner.length; const q: P2 = [inner[i], inner[j], edge[j], edge[i]]; s.frustum(q, q, wy - 0.1, rim, st); });
      s.water(inner, wy);
      // centre: cross-shaped plinth in three tiers, the maker's plate on its back arm
      const cross0 = (w: number, l: number): P2 => [[-w, l], [w, l], [w, w], [l, w], [l, -w], [w, -w], [w, -l], [-w, -l], [-w, -w], [-l, -w], [-l, w], [-w, w]];
      moulded(s, cross0(0.5, 1.2), [[0.14, 0], [0.14, 0.2], [0.1, 0.23], [0.12, 0.27], [0.1, 0.32], [0.02, 0.34], [0, 0.38], [0, 0.56], [0.03, 0.58], [0.05, 0.62], [0.01, 0.65], [-0.02, 0.69], [-0.02, 0.72]], wy - 0.05, ps);
      s.at({ ry: 180 }, () => {
        s.block([-0.06, wy + 0.42, 1.21], [0.86, 0.17, 0.03], ps);
        letter(s, 'RAFAEL DONNER', [-0.06, wy + 0.45, 1.2265], 0.052, undefined, '#4f5a52', { fat: 0.02 });
        letter(s, 'modellirt und in Blei gegossen 1739.', [-0.06, wy + 0.38, 1.2265], 0.034, -0.8, '#4f5a52', { face: 'antiqua' });
      });
      const py = wy + 0.67;
      // drum: fluted fields to the diagonals, plain strips behind the scrolls
      const oct = Array.from({ length: 8 }, (_, i): [number, number] => { const a = (i * 45 + (i % 2 ? 1 : -1) * 7) * deg; const d = dir(a + 22.5 * deg); return [d[0] * 0.66, d[1] * 0.66]; });
      const fl: P2 = [];
      oct.forEach((p, i) => {
        const q = oct[(i + 1) % 8];
        fl.push(p);
        if (Math.hypot(q[0] - p[0], q[1] - p[1]) < 0.5) return;
        const n = 6, out = norm([p[0] + q[0], 0, p[1] + q[1]]);
        for (let k = 0; k < n; k++) for (const [t, d] of [[0.12, 0], [0.3, 0.032], [0.5, 0.042], [0.7, 0.032], [0.88, 0]]) { const u = (0.06 + 0.88 * (k + t) / n); fl.push([p[0] + (q[0] - p[0]) * u - out[0] * d, p[1] + (q[1] - p[1]) * u - out[2] * d]); }
      });
      moulded(s, oct, [[0.06, 0], [0.06, 0.06], [0.02, 0.09], [0, 0.12]], py, ps);
      s.frustum(fl, fl, py + 0.12, py + 0.72, ps, false);
      moulded(s, oct, [[0, 0.7], [0.03, 0.73], [0.08, 0.77], [0.08, 0.82], [0.02, 0.84]], py, ps);
      s.lathe([[0.6, py + 0.82], [0.6, py + 0.9], [0.57, py + 0.93], [0.55, py + 1.0], [0.5, py + 1.03], [0.44, py + 1.05], [0.44, py + 1.12], [0, py + 1.12]], ps, 40);
      const vy = py + 1.1;
      s.tone = '#647f76';
      s.piece(() => {
        // scrolls on the four arms
        for (const a of [0, 90, 180, 270]) s.at({ pos: [0, py, 0], ry: a }, () => s.detail(() => {
          const top = curve([[0, 0.6, 0.58], [0, 0.47, 0.68], [0, 0.42, 0.86], [0, 0.37, 1.04], [0, 0.23, 1.15]], 14);
          s.sheet(top.map((p) => [-0.27, -0.18, -0.09, 0, 0.09, 0.18, 0.27].map((x): V3 => [x, p[1], p[2]])), 0.05, { k: 0.006 });
          s.limb([-0.25, 0.2, 0.96], [0.25, 0.2, 0.96], 0.19, 0.19, { k: 0.01, squash: [[1, 0, 0], 0.2] });
          s.drum([-0.27, 0.2, 0.96], [0.27, 0.2, 0.96], 0.185, { k: 0.01 });
          s.slab([0, 0.22, 0.74], [0.46, 0.44, 0.3], 0.03);
          for (const x of [-0.27, 0.27]) s.tube(Array.from({ length: 34 }, (_, i): V3 => { const q = 0.9 - (i / 33) * 13.5, r = 0.185 * (1 - i / 38); return [x, 0.2 + Math.sin(q) * r, 0.96 + Math.cos(q) * r]; }), 0.02, { k: 0.004 });
          for (const x of [-0.2, -0.12, 0.12, 0.2]) s.ring([x, 0.2, 0.96], 0.187, 0.014, [1, 0, 0], { k: 0.004 });
        }, 0.026));
        const boy: HumanOpt = { child: true, girth: 1.1, hair: 'curly', locks: { vol: 1.2 } };
        const K = 0.86;
        // front: seated facing out, hair falling over his brow, the fish held upright at his right side
        s.at({ pos: [0, py, 0] }, () => {
          pose(s, { at: [0.02, 0.5, 0.86], up: [0.06, 1, 0.12], front: [0, 0, 1], scale: K, look: [0.15, -0.45, 1], cell: 0.022 }, {
            ...boy, hair: 'long', footL: [0.24, 0.1, 1.28], footR: [-0.12, 0.05, 1.32], kneeL: [0.5, 0.5, 1], kneeR: [-0.4, 0.5, 1],
            handR: [-0.2, 0.86, 1.08], elbowR: [-1, -0.4, 0], palmR: { palm: [-0.3, 0, 1], dir: [1, 0.3, 0.2], curl: 0.6 }, handL: [0.02, 0.78, 1.14], elbowL: [1, -0.4, 0.2], palmL: { palm: [-0.4, 0, -1], dir: [-1, 0, 0.2], curl: 0.6 },
          });
          s.detail(() => carp(s, [[-0.42, 0.22, 1.18], [-0.32, 0.45, 1.08], [-0.2, 0.75, 1.0], [-0.17, 1.02, 0.96], [-0.16, 1.32, 0.96]], 0.1, [-0.5, 0.2, 0.8]), 0.018);
        });
        // right: astride his scroll, back to the front, one hand on the ring of the drum, fish under the other arm
        s.at({ pos: [0, py, 0], ry: 90 }, () => {
          pose(s, { at: [0.0, 0.52, 0.88], up: [0.08, 1, 0.1], front: [0.8, 0, 0.6], scale: K, look: [0.35, -0.15, 1], cell: 0.022 }, {
            ...boy, footL: [0.36, -0.02, 0.86], kneeL: [1, 0.3, -0.1], footR: [0.02, 0.24, 1.36], kneeR: [0.2, 0.6, 1],
            handL: [0.3, 0.98, 0.46], elbowL: [0.6, -0.5, 0.2], palmL: { palm: [0, -1, 0], dir: [-0.3, 0, -1], curl: 0.3 },
            handR: [0.12, 0.72, 1.26], elbowR: [-0.8, -0.3, 0.5], palmR: { palm: [0, 1, -0.3], dir: [1, 0, 0.1], curl: 0.6 },
          });
          s.detail(() => carp(s, [[0.36, 0.5, 0.98], [0.2, 0.6, 1.1], [-0.02, 0.72, 1.2], [-0.1, 0.92, 1.24], [-0.06, 1.16, 1.34]], 0.095, [-0.4, 0, 0.9]), 0.018);
        });
        // back: bowed forward, hair over his face, the fish's tail hanging down the plinth
        s.at({ pos: [0, py, 0], ry: 180 }, () => {
          pose(s, { at: [0.02, 0.5, 0.86], up: [-0.1, 0.9, 0.42], front: [0.1, -0.3, 1], scale: K, look: [-0.15, -0.75, 0.7], cell: 0.022 }, {
            ...boy, hair: 'long', footL: [0.24, 0.1, 1.26], footR: [-0.02, 0.08, 1.3], kneeL: [0.6, 0.5, 1], kneeR: [-0.2, 0.5, 1],
            handR: [-0.3, 0.55, 1.06], elbowR: [-1, 0, -0.2], palmR: { palm: [-1, 0, 0], dir: [0, -0.6, 0.6], curl: 0.6 }, handL: [-0.12, 0.62, 1.2], elbowL: [0.8, -0.3, 0.6], palmL: { palm: [-0.6, 0, -0.6], dir: [-1, 0, 0], curl: 0.6 },
          });
          s.detail(() => carp(s, [[-0.36, -0.06, 1.3], [-0.42, 0.18, 1.14], [-0.4, 0.5, 0.98], [-0.32, 0.86, 0.9], [-0.28, 1.12, 0.86]], 0.1, [-0.9, 0.1, 0.4]), 0.018);
        });
        // left: crouching sideways, one arm raised to the ring above his head
        s.at({ pos: [0, py, 0], ry: 270 }, () => {
          pose(s, { at: [0.0, 0.5, 0.86], up: [0.1, 1, 0.1], front: [0.75, -0.1, 0.65], scale: K, look: [0.9, -0.35, 0.4], cell: 0.022 }, {
            ...boy, footL: [0.32, 0.06, 0.94], kneeL: [0.8, 0.8, 0.2], footR: [0.1, 0.2, 1.36], kneeR: [0.3, 0.8, 1],
            handL: [0.12, 1.2, 0.54], elbowL: [0.6, 0.6, 0], palmL: { palm: [0, -0.4, -1], dir: [-0.5, 0.5, -0.5], curl: 0.4 },
            handR: [0.14, 0.7, 1.24], elbowR: [-0.8, -0.2, 0.6], palmR: { palm: [0, 1, -0.3], dir: [1, 0, 0.1], curl: 0.6 },
          });
          s.detail(() => carp(s, [[0.34, 0.42, 1.02], [0.2, 0.56, 1.14], [-0.02, 0.7, 1.22], [-0.12, 0.92, 1.24], [-0.08, 1.14, 1.36]], 0.095, [-0.4, 0, 0.9]), 0.018);
        });

      }, 0.04);
      // flaring fluted seat
      const flute = (r: number, y: number, tw: number): P2 => Array.from({ length: 160 }, (_, i) => { const a = (i / 160) * 6.2832, q = r * (1 + 0.045 * Math.cos(20 * (a + tw)) * Math.min(1, (0.93 - y) * 6)); return [Math.sin(a) * q, Math.cos(a) * q]; });
      const seat: P2 = [[0.4, 0], [0.47, 0.03], [0.51, 0.08], [0.52, 0.14], [0.49, 0.2], [0.43, 0.26], [0.36, 0.34], [0.3, 0.44], [0.26, 0.56], [0.24, 0.68], [0.25, 0.78], [0.28, 0.85]];
      for (let i = 0; i + 1 < seat.length; i++) s.frustum(flute(seat[i][0], seat[i][1], seat[i][1] * 0.35), flute(seat[i + 1][0], seat[i + 1][1], seat[i + 1][1] * 0.35), vy + seat[i][1], vy + seat[i + 1][1], 'bronze', false);
      s.lathe([[0.28, vy + 0.84], [0.35, vy + 0.87], [0.37, vy + 0.91], [0.33, vy + 0.95], [0, vy + 0.95]], 'bronze', 40);
      // Providentia, turned to the right; origin at the seat
      s.at({ pos: [0, vy + 0.95, 0], ry: 90 }, () => s.piece(() => {
        const P = 1.38;
        const j = pose(s, { at: [0.02, 0.17, -0.02], up: [-0.16, 1, -0.02], front: [0.1, 0, 1], scale: P, look: [0.3, -0.6, 1], cell: 0.026 }, {
          female: true, girth: 1.08, hair: 'wavy', side: 6, twist: 6, lean: 8, headScale: 1.04,
          footL: [0.42, -0.72, 0.3], kneeL: [0.5, 0.5, 1], footR: [0.02, -0.55, 0.66], kneeR: [-0.35, 0.5, 1], level: 0.3,
          handL: [0.24, 0.46, 0.5], elbowL: [1, -0.5, -0.3], palmL: { palm: [-0.4, 0.9, 0], dir: [-0.2, 0.1, 1], curl: 0.6 },
          handR: [-0.44, 0.78, 0.3], elbowR: [-1, 0.3, -0.6], palmR: { palm: [0, -1, 0], dir: [0.3, -0.2, 1], curl: 0.4 },
        });
        const at = (p: V3, x: number, y: number, z: number): V3 => add(p, [x, y, z]);
        // gown slipping from the left breast, short sleeves
        chemise(s, j, P, [[0.62, 0.155, 0.13, 0.015], [0.42, 0.135, 0.115], [0.24, 0.165, 0.145]], { seed: 4 });
        hang(s, [
          [at(j.shoulderR, 0.02, 0.09, -0.06), at(j.shoulderR, -0.02, 0.09, 0.06), at(j.shoulderR, 0.0, -0.02, 0.13)],
          [at(j.chest, 0.02, 0.16, 0.16), at(j.chest, -0.08, 0.06, 0.22), at(j.chest, -0.19, -0.04, 0.16)],
          [at(j.chest, 0.12, -0.1, 0.2), at(j.chest, -0.02, -0.14, 0.23), at(j.chest, -0.16, -0.18, 0.15)],
        ], { folds: 5, amp: 0.028, top: 0.8, seed: 3, clear: 0.01, fall: 0.2 }, 0.024);
        for (const [S, E, n] of [[j.shoulderR, j.elbowR, 2], [j.shoulderL, j.elbowL, 5]] as Array<[V3, V3, number]>) hoops(s, [[lerp(S, E, -0.3), 0.03, 0.03], [lerp(S, E, -0.16), 0.085, 0.085], [lerp(S, E, 0.05), 0.1, 0.1], [lerp(S, E, 0.32), 0.096, 0.096], [lerp(S, E, 0.62), 0.086, 0.086]], [0.2, 0.3, 1], { folds: 6, amp: 0.025, top: 0.7, seed: n });
        // skirt across the lap, close over the thighs, falling between and beside the shins
        hang(s, [
          [at(j.pelvis, -0.28, 0.16, -0.1), at(j.pelvis, -0.2, 0.2, 0.12), at(j.pelvis, 0.0, 0.18, 0.2), at(j.pelvis, 0.2, 0.18, 0.14), at(j.pelvis, 0.28, 0.14, -0.1)],
          [at(lerp(j.pelvis, j.kneeR, 0.5), -0.16, 0.06, 0), at(lerp(j.pelvis, j.kneeR, 0.5), 0.02, 0.17, 0), at(j.pelvis, 0.02, 0.0, 0.38), at(lerp(j.pelvis, j.kneeL, 0.5), 0.0, 0.17, 0), at(lerp(j.pelvis, j.kneeL, 0.5), 0.18, 0.02, 0)],
          [at(j.kneeR, -0.12, 0.0, 0.02), at(j.kneeR, 0.02, 0.1, 0.06), lerp(at(j.kneeR, 0, -0.1, 0), j.kneeL, 0.5), at(j.kneeL, -0.02, 0.1, 0.06), at(j.kneeL, 0.13, 0.0, 0.0)],
          [at(lerp(j.kneeR, j.footR, 0.45), -0.12, 0.0, 0.0), at(lerp(j.kneeR, j.footR, 0.45), 0.0, 0.0, 0.12), at(lerp(j.kneeR, j.kneeL, 0.5), 0, -0.34, 0.02), at(lerp(j.kneeL, j.footL, 0.4), -0.04, 0.0, 0.12), at(lerp(j.kneeL, j.footL, 0.4), 0.12, 0.02, 0.0)],
          [at(lerp(j.kneeR, j.footR, 0.85), -0.14, 0.0, -0.05), at(lerp(j.kneeR, j.footR, 0.85), 0.0, 0.0, 0.1), at(lerp(j.kneeR, j.kneeL, 0.5), 0, -0.62, -0.06), at(lerp(j.kneeL, j.footL, 0.62), -0.06, 0.0, 0.1), at(lerp(j.kneeL, j.footL, 0.62), 0.12, 0.02, -0.04)],
        ], { folds: 9, amp: 0.05, top: 0.5, drift: 0.7, seed: 5, hem: 0.05, thick: 0.05, clear: 0.015 }, 0.026);
        // mantle behind her, hanging over the seat
        hang(s, [
          [at(j.shoulderR, -0.02, 0.05, -0.1), at(j.chest, 0, -0.02, -0.2), at(j.pelvis, 0.24, 0.42, -0.2)],
          [at(j.shoulderR, -0.18, -0.3, -0.14), at(j.pelvis, -0.05, 0.4, -0.28), at(j.pelvis, 0.28, 0.22, -0.2)],
          [at(j.pelvis, -0.4, 0.12, -0.1), at(j.pelvis, -0.1, 0.05, -0.34), at(j.pelvis, 0.32, 0.02, -0.2)],
          [at(j.pelvis, -0.42, -0.24, -0.04), at(j.pelvis, -0.12, -0.3, -0.4), at(j.pelvis, 0.36, -0.2, -0.16)],
          [at(j.pelvis, -0.36, -0.5, 0.02), at(j.pelvis, -0.12, -0.62, -0.36), at(j.pelvis, 0.34, -0.42, -0.1)],
        ], { folds: 6, amp: 0.1, top: 0.6, drift: 0.8, seed: 8, hem: 0.1, clear: false }, 0.028);
        s.detail(() => {
          // girdle
          const rib = (a: number, y: number): V3 => add(lerp(j.pelvis, j.chest, y), [Math.sin(a) * 0.2, 0, Math.cos(a) * 0.155]);
          s.tube(Array.from({ length: 13 }, (_, i) => rib((i / 12) * 6.283, 0.44)), 0.026, { k: 0.006 });
          // serpent wound round the left forearm, its head raised before the hand
          const a = j.elbowL, b = j.handL, d = norm(sub(b, a)), u = norm(cross(d, [0, 1, 0])), v = cross(u, d);
          const w = Array.from({ length: 30 }, (_, i): V3 => { const t = i / 29; const q = 0.4 + t * 14; return add(lerp(a, b, 0.25 + t * 0.8), add(mul(u, Math.cos(q) * 0.075), mul(v, Math.sin(q) * 0.075))); });
          s.tube([...w, add(b, [-0.02, 0.1, 0.1]), add(b, [0, 0.2, 0.12]), add(b, [0.02, 0.24, 0.2]), add(b, [0.02, 0.2, 0.28])], [...w.map((_, i) => 0.014 + 0.0006 * i), 0.034, 0.034, 0.038, 0.024], { k: 0.004 });
        }, 0.02);
        s.detail(() => {
          // tall oval shield with the two-faced head under her right arm
          const sc: V3 = [-0.5, 0.4, 0.16], sf = norm([-0.8, 0.12, 0.6]), su = norm(cross(cross(sf, [0, 1, 0]), sf)), sr = cross(su, sf);
          const S = (x: number, y: number, z = 0): V3 => add(sc, add(mul(sr, x), add(mul(su, y), mul(sf, z))));
          s.ell(sc, [0.32, 0.46, 0.05], { k: 0.01, basis: [sr, su, sf] });
          for (let i = 0; i < 40; i++) { const q = (i / 40) * 6.283; s.ball(S(Math.sin(q) * 0.31, Math.cos(q) * 0.45, 0.02), i % 2 ? 0.026 : 0.033, { k: 0.006 }); }
          s.ell(S(0, 0.05, 0.04), [0.15, 0.21, 0.085], { k: 0.015, basis: [sr, su, sf] });
          for (const q of [-1, 1]) {
            s.tube([S(q * 0.11, 0.19, 0.09), S(q * 0.155, 0.14, 0.09), S(q * 0.16, 0.1, 0.09), S(q * 0.21, 0.035, 0.085), S(q * 0.165, 0.015, 0.085)], [0.034, 0.03, 0.024, 0.028, 0.022], { k: 0.012 });
            s.tube([S(q * 0.08, 0.115, 0.125), S(q * 0.12, 0.125, 0.12), S(q * 0.155, 0.11, 0.1)], 0.016, { k: 0.008 });
            s.ball(S(q * 0.125, 0.085, 0.11), 0.02, { k: 0.005 });
            s.ell(S(q * 0.1, 0.03, 0.105), [0.045, 0.05, 0.03], { k: 0.02, basis: [sr, su, sf] });
            s.tube([S(q * 0.13, -0.015, 0.095), S(q * 0.182, -0.022, 0.085)], 0.018, { k: 0.006 });
            s.tube([S(q * 0.125, -0.052, 0.09), S(q * 0.175, -0.05, 0.085)], 0.018, { k: 0.006 });
            s.ball(S(q * 0.15, -0.1, 0.08), 0.04, { k: 0.015 });
          }
          strands(s, Array.from({ length: 6 }, (_, i) => S(-0.05 - i * 0.022, -0.08, 0.085)), mul(su, -1), 0.24, 0.026, sr);
          s.tube([S(0.06, -0.1, 0.05), S(0.05, -0.27, 0.05)], [0.09, 0.1], { k: 0.02 });
          for (let i = -2; i <= 2; i++) s.tube(curve([S(i * 0.052, 0.27 - 0.01 * i * i, 0.06), S(i * 0.045, 0.17, 0.125), S(i * 0.036, 0.05, 0.13), S(i * 0.04, -0.06, 0.11)], 10), 0.017, { k: 0.006 });
        }, 0.02);
      }, 0.04));

      // the rivers on the slanting corners: origin on the rim, x along it, z outward
      const [bx, bz] = cp(0.95, -0.42);
      const corner = (sx: number, sz: number, inward: boolean, fn: () => void) => {
        const a = Math.atan2(sx * n0[0], sz * n0[1]) / deg + (inward ? 180 : 0);
        s.at({ pos: [sx * bx, rim, sz * bz], ry: a }, () => s.piece(fn, 0.045));
      };
      const bank = (seed: number, parts: Array<[V3, V3]>) => parts.forEach(([p, r], i) => crag(s, p, r, { n: 4, seed: seed + i * 7, cell: 0.04 }));
      const R = 1.3;
      // front left: young woman facing along the rim, a fold of cloth in the raised hand, on the water side a shell that spouts
      corner(-1, 1, false, () => {
        bank(3, [[[0.1, 0.02, 0.05], [0.75, 0.1, 0.45]], [[-0.5, 0.14, 0.16], [0.24, 0.28, 0.26]]]);
        const j = pose(s, { at: [-0.12, 0.24, -0.02], up: [-0.22, 1, 0.02], front: [1, 0, 0.12], scale: R, look: [0.95, -0.35, 0.25], cell: 0.026 }, {
          female: true, girth: 1.12, hair: 'wavy', headScale: 1.04, side: -4,
          footL: [0.74, 0.12, -0.18], kneeL: [0.4, 1, -0.3], footR: [1.14, 0.1, 0.24], kneeR: [0.2, 0.7, 0.9],
          handR: [0.1, 0.84, 0.2], elbowR: [0.1, -1, 0.5], palmR: { palm: [-0.8, 0, -0.5], dir: [0, 0.8, -0.6], curl: 0.8 },
          handL: [0.02, 0.3, -0.5], elbowL: [-0.6, 0, -1], palmL: { palm: [0, 1, 0.2], dir: [0.7, -0.2, -0.4], curl: 0.6 },
        });
        const at = (p: V3, x: number, y: number, z: number): V3 => add(p, [x, y, z]);
        hang(s, [
          [at(j.pelvis, -0.16, 0.12, 0.2), at(j.pelvis, 0.08, 0.15, 0.24), at(j.pelvis, 0.2, 0.17, 0.0), at(j.pelvis, 0.06, 0.15, -0.24), at(j.pelvis, -0.16, 0.12, -0.2)],
          [at(j.pelvis, 0.06, -0.1, 0.32), at(lerp(j.pelvis, j.kneeR, 0.45), 0, 0.12, 0.14), at(j.pelvis, 0.32, 0.1, 0.0), at(lerp(j.pelvis, j.kneeL, 0.45), 0, 0.16, -0.06), at(lerp(j.pelvis, j.kneeL, 0.4), 0, -0.02, -0.2)],
          [at(lerp(j.pelvis, j.kneeR, 0.6), -0.02, -0.08, 0.2), at(lerp(j.pelvis, j.kneeR, 0.85), 0, 0.12, 0.12), at(lerp(j.kneeR, j.kneeL, 0.5), -0.06, 0.02, 0.0), at(lerp(j.pelvis, j.kneeL, 0.85), 0, 0.15, -0.04), at(lerp(j.pelvis, j.kneeL, 0.75), 0, -0.02, -0.17)],
          [at(j.kneeR, 0.06, -0.1, 0.18), at(j.kneeR, 0.12, 0.08, 0.1), at(lerp(j.kneeR, j.kneeL, 0.5), 0.08, -0.12, 0.0), at(j.kneeL, 0.06, 0.1, -0.02), at(j.kneeL, 0.02, -0.08, -0.15)],
        ], { folds: 7, amp: 0.045, top: 0.8, drift: 0.5, seed: 4, hem: 0.05, thick: 0.05, clear: 0.015 }, 0.026);
        hang(s, [
          [[-0.66, 0.42, 0.02], [-0.5, 0.47, 0.14], [-0.3, 0.42, 0.24]],
          [[-0.72, 0.3, 0.16], [-0.52, 0.3, 0.38], [-0.28, 0.3, 0.42]],
          [[-0.7, 0.14, 0.24], [-0.5, 0.14, 0.46], [-0.24, 0.14, 0.46]],
          [[-0.64, 0.02, 0.28], [-0.46, -0.05, 0.52], [-0.2, 0.02, 0.5]],
        ], { folds: 4, amp: 0.06, seed: 7, hem: 0.05, thick: 0.06, clear: 0.01 }, 0.026);
        s.detail(() => {
          // scallop, both valves ribbed
          const h0: V3 = [0.04, 0.26, -0.5], d = norm([0.85, -0.25, -0.35]), x = norm(cross([0, 1, 0], d)), n = cross(d, x);
          for (const e of [-1, 1]) s.sheet([0.05, 0.25, 0.45, 0.65, 0.85, 1].map((q) => Array.from({ length: 37 }, (_, i): V3 => {
            const a = (i / 36 - 0.5) * 2.3, R = 0.48 * q * (1 - 0.12 * a * a);
            return add(h0, add(mul(d, R * Math.cos(a)), add(mul(x, R * Math.sin(a)), mul(n, e * (0.02 + 0.07 * q + 0.05 * Math.sin(q * 3.14)) + 0.014 * q * Math.cos(i * 1.396)))));
          })), 0.032, { k: 0.006 });
          s.tube(curve([add(j.handR, [0.02, 0.1, 0.0]), add(j.handR, [0.05, 0.02, 0.04]), add(j.handR, [0.0, -0.2, 0.05]), add(j.handR, [-0.08, -0.42, 0.04]), add(j.pelvis, [0.02, 0.14, 0.2])], 14), [0.012, 0.02, 0.03, 0.04, 0.04, 0.036, 0.034, 0.036, 0.04, 0.044, 0.048, 0.05, 0.052, 0.054, 0.05], { k: 0.01, folds: { n: 5, amp: 0.012 } });
          s.ring(lerp(j.shoulderL, j.elbowL, 0.42), 0.072, 0.02, norm(sub(j.elbowL, j.shoulderL)), { k: 0.004 });
        }, 0.022);
      });
      // front right: bearded ferryman, oar over his shoulder, one leg over the rim, arm on a rock
      corner(1, 1, false, () => {
        bank(5, [[[-0.15, 0.03, 0.0], [0.75, 0.12, 0.42]], [[0.66, 0.24, 0.0], [0.33, 0.46, 0.36]], [[0.76, 0.6, 0.06], [0.32, 0.27, 0.28]], [[0.92, 0.2, 0.12], [0.16, 0.3, 0.2]]]);
        const o1: V3 = [-0.4, 0.1, 0.84], o0: V3 = [-0.14, 1.72, -0.62];
        const od = norm(sub(o0, o1));
        const g = add(o1, mul(od, 0.5));
        const j = pose(s, { at: [0.12, 0.26, 0.06], up: [0.4, 1, -0.2], front: [-0.1, 0.1, 1], scale: R, look: [-0.7, -0.5, 0.6], cell: 0.026 }, {
          muscle: 1.7, girth: 1.16, age: 0.8, hair: 'wavy', beard: 'long', headScale: 1.05,
          footL: [0.22, -0.72, 0.62], kneeL: [0.05, 0.6, 1], footR: [-1.0, 0.1, 0.2], kneeR: [-0.3, 1, 0.4], level: 0.2,
          handR: g, holdR: mul(od, 1), elbowR: [-1, -0.5, 0.1], gripRadius: 0.026,
          handL: [0.7, 0.87, 0.3], elbowL: [1, -0.4, -0.5], palmL: { palm: [0, -1, 0.1], dir: [-0.5, -0.5, 0.7], curl: 0.5 },
        });
        s.detail(() => {
          const w = norm(cross(od, [0, 1, 0.3]));
          s.limb(o1, lerp(o1, o0, 0.72), 0.03, 0.028, { k: 0.004 });
          s.limb(add(o1, mul(w, -0.15)), add(o1, mul(w, 0.15)), 0.034, 0.034, { k: 0.006 });
          const H = headOf(j, R * 1.05), X = cross(j.headUp, j.look);
          for (let i = 0; i < 16; i++) {
            const q = (i / 16) * 6.283, c = Math.cos(q), e = Math.sin(q);
            leaf(s, H(e * 0.09, 0.068 + 0.014 * (i % 2), c * 0.106 - 0.012), add(mul(X, -c), add(mul(j.headUp, i % 2 ? 0.35 : -0.05), mul(j.look, e))), add(mul(X, e), mul(j.look, c)), 0.13, 0.032, { curl: 0.1, t: 0.022 });
          }
          strands(s, [-0.05, -0.025, 0, 0.025, 0.05].map((x) => H(x, -0.12, 0.085 - 4 * x * x)), norm(add([0, -1, 0], mul(j.look, 0.1))), 0.3, 0.026, X);
          // girdle of leaves
          for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) {
            const q = 1.3 - i * 0.3, n: V3 = [Math.sin(q), 0.6, Math.cos(q)];
            leaf(s, add(j.pelvis, [Math.sin(q) * 0.215, 0.12 - row * 0.05 - i * 0.008, Math.cos(q) * 0.2 + row * 0.03]), [-Math.cos(q) * 0.7, [0.5, -0.25, -0.9][(row + i) % 3], Math.sin(q) * 0.7 + 0.2], n, 0.2, 0.034, { curl: 0.3, t: 0.022 });
          }
          s.sheet([0.68, 0.74, 0.86, 1].map((t, i) => { const p = lerp(o1, o0, t), h = [0.03, 0.065, 0.085, 0.09][i]; return [add(p, mul(w, -h)), p, add(p, mul(w, h))]; }), 0.035, { k: 0.008 });
        }, 0.022);
      });
      // back left: youth stretched over the rim toward the water, trident ready
      corner(-1, -1, true, () => {
        bank(9, [[[0.05, 0.05, -0.05], [0.8, 0.16, 0.42]], [[-0.42, 0.18, 0.05], [0.34, 0.3, 0.32]]]);
        const td: V3 = norm([0.02, 1, -0.06]);
        const g: V3 = [0.02, 0.98, 1.12];
        pose(s, { at: [0.12, 0.38, 0.0], up: [-0.42, 0.62, 0.66], front: [0.35, -0.6, 0.8], scale: R, look: [0.35, -0.8, 0.6], cell: 0.026 }, {
          muscle: 1.3, girth: 1.02, hair: 'curly', locks: { vol: 1.3 },
          footL: [1.14, 0.12, -0.1], kneeL: [0.4, 0.4, 0.8], footR: [0.78, 0.1, 0.2], kneeR: [0, 0.2, 1],
          handL: g, holdL: td, elbowL: [1, 0.3, 0.2], handR: [-0.42, 0.42, 0.52], elbowR: [-1, 0.4, 0], palmR: { palm: [0, -1, 0], dir: [0.4, -0.1, 1], curl: 0.4 }, gripRadius: 0.022,
        });
        s.detail(() => {
          const e = add(g, mul(td, -0.78));
          s.limb(add(g, mul(td, 0.6)), e, 0.024, 0.024, { k: 0.003 });
          s.limb(add(e, [-0.13, 0, 0]), add(e, [0.13, 0, 0]), 0.026, 0.026, { k: 0.004 });
          for (const x of [-0.12, 0, 0.12]) s.tube([add(e, [x, 0, 0]), add(e, [x * 1.05, -0.08, 0]), add(e, [x * 1.1, -0.24, 0])], [0.03, 0.045, 0.01], { k: 0.004, squash: [[0, 0, 1], 0.5] });
        }, 0.02);
        hang(s, [
          [[-0.3, 0.62, 0.02], [-0.02, 0.66, -0.06], [0.3, 0.54, -0.12], [0.5, 0.38, -0.02]],
          [[-0.5, 0.42, -0.1], [-0.1, 0.44, -0.24], [0.3, 0.34, -0.26], [0.6, 0.24, -0.14]],
          [[-0.68, 0.2, -0.16], [-0.2, 0.2, -0.34], [0.3, 0.16, -0.34], [0.72, 0.1, -0.22]],
          [[-0.78, 0.03, -0.18], [-0.25, 0.02, -0.4], [0.3, 0.02, -0.4], [0.8, 0.01, -0.26]],
        ], { folds: 7, amp: 0.085, top: 0.6, drift: 0.9, seed: 2, clear: 0.01, hem: 0.04, thick: 0.06 }, 0.026);
      });
      // back right: woman seated sideways, legs folded to her right, water running from the jar at her left
      corner(1, -1, true, () => {
        bank(13, [[[-0.1, 0.03, 0.0], [0.8, 0.12, 0.42]], [[0.42, 0.1, -0.06], [0.36, 0.16, 0.3]]]);
        const j = pose(s, { at: [-0.12, 0.27, -0.12], up: [0.14, 1, 0.1], front: [0.4, 0, 0.92], scale: R, look: [0.6, -0.6, 0.55], cell: 0.026 }, {
          female: true, girth: 1.12, hair: 'bun', twist: 14, lean: 10,
          footR: [-0.86, 0.1, 0.24], kneeR: [0.3, 0.35, 1], footL: [0.06, -0.06, 0.66], kneeL: [1, 0.7, 0.3],
          handR: [0.66, 0.46, 0.36], elbowR: [-0.2, -0.3, 1], palmR: { palm: [0, -1, -0.2], dir: [0.9, -0.3, 0.2], curl: 0.6 },
          handL: [0.5, 0.5, -0.12], elbowL: [0.8, 0, -1], palmL: { palm: [0, -1, 0.2], dir: [0.6, -0.2, 0.6], curl: 0.4 },
        });
        s.at({ pos: [0.38, 0.27, 0.02], ry: 51, rx: 95 }, () => s.lathe([...curve([[0.09, 0, 0], [0.15, 0.05, 0], [0.18, 0.15, 0], [0.185, 0.25, 0], [0.16, 0.36, 0], [0.1, 0.45, 0], [0.08, 0.5, 0], [0.12, 0.56, 0], [0.13, 0.59, 0]], 24).map(([x, y]): [number, number] => [x, y]), [0.1, 0.6], [0.07, 0.53], [0, 0.48]], 'bronzeGreen', 64));
        const at = (p: V3, x: number, y: number, z: number): V3 => add(p, [x, y, z]);
        chemise(s, j, R, [[0.92, 0.16, 0.105, 0], [0.76, 0.17, 0.13, 0.01], [0.6, 0.155, 0.13, 0.015], [0.4, 0.14, 0.12], [0.24, 0.17, 0.15], [0.14, 0.175, 0.15]], { seed: 6 });
        for (const [S, E, n] of [[j.shoulderR, j.elbowR, 2], [j.shoulderL, j.elbowL, 5]] as Array<[V3, V3, number]>) hoops(s, [[lerp(S, E, -0.3), 0.03, 0.03], [lerp(S, E, -0.16), 0.08, 0.08], [lerp(S, E, 0.05), 0.095, 0.095], [lerp(S, E, 0.32), 0.09, 0.09], [lerp(S, E, 0.6), 0.082, 0.082]], [0.2, 0.3, 1], { folds: 6, amp: 0.025, top: 0.7, seed: n });
        const legR = (q: number) => lerp(j.pelvis, j.kneeR, q), legL = (q: number) => lerp(j.pelvis, j.kneeL, q);
        const shinR = lerp(j.kneeR, j.footR, 0.45), shinL = lerp(j.kneeL, j.footL, 0.45);
        hang(s, [
          [at(j.pelvis, -0.26, 0.12, -0.04), at(j.pelvis, -0.1, 0.17, 0.17), at(j.pelvis, 0.1, 0.17, 0.18), at(j.pelvis, 0.26, 0.12, 0.0)],
          [at(legR(0.5), -0.18, 0.0, 0.0), at(legR(0.5), 0, 0.15, 0.1), at(legL(0.5), -0.02, 0.16, 0.02), at(legL(0.5), 0.06, 0.0, -0.17)],
          [at(legR(0.95), -0.16, 0.06, -0.02), at(legR(1), -0.02, 0.1, 0.19), at(legL(0.95), 0.0, 0.14, 0.06), at(legL(1), 0.12, 0.02, -0.12)],
          [at(shinR, 0.0, 0.03, -0.13), at(shinR, 0.04, 0.08, 0.17), at(lerp(shinR, shinL, 0.6), 0.02, 0.08, 0.06), at(shinL, 0.13, 0.02, 0.05)],
          [at(shinR, 0.02, -0.08, 0.06), at(shinR, 0.12, -0.08, 0.14), at(lerp(shinR, shinL, 0.6), 0.04, -0.06, 0.12), at(shinL, 0.06, -0.08, 0.1)],
        ], { folds: 8, amp: 0.045, top: 0.7, seed: 11, hem: 0.05, thick: 0.05, clear: 0.015, fall: 0.3 }, 0.026);
        hang(s, [
          [at(j.pelvis, 0.25, 0.13, 0.06), at(j.pelvis, 0.2, 0.15, -0.13), at(j.pelvis, -0.02, 0.15, -0.2), at(j.pelvis, -0.22, 0.14, -0.08), at(j.pelvis, -0.24, 0.12, 0.08)],
          [at(j.pelvis, 0.3, -0.02, 0.06), at(j.pelvis, 0.24, -0.02, -0.2), at(j.pelvis, 0.0, -0.02, -0.3), at(j.pelvis, -0.28, -0.02, -0.16), at(j.pelvis, -0.3, 0, 0.08)],
          [at(j.pelvis, 0.34, -0.2, 0.06), at(j.pelvis, 0.28, -0.22, -0.24), at(j.pelvis, 0.0, -0.22, -0.34), at(j.pelvis, -0.36, -0.22, -0.2), at(j.pelvis, -0.38, -0.18, 0.08)],
        ], { folds: 9, amp: 0.05, top: 0.6, seed: 12, hem: 0.04, thick: 0.05, clear: 0.015, fall: 0.3 }, 0.026);
      });
    },
  },
  // ------------------------------------------------------------------ Opernbrunnen
  {
    id: 'opernbrunnen-w',
    name: 'Opernbrunnen (west): Tonkunst',
    place: 'Staatsoper, Operngasse side',
    artist: 'Hanns Gasser',
    year: '1868',
    about: 'The western opera fountain: Music with her lyre crowns the upper bowl; round the shaft stand Frivolity, Joy and Seriousness.',
    x: -111.6,
    z: 332.6,
    facing: 288.6,
    photo: 'opernbrunnen',
    clear: 6,
    jets: [
      ...Array.from({ length: 8 }, (_, i) => { const a = ((i + 0.5) / 8) * Math.PI * 2; return { from: [Math.sin(a) * 2.1, 3.04, Math.cos(a) * 2.1] as V3, v: [Math.sin(a) * 0.5, 0.05, Math.cos(a) * 0.5] as V3, n: 6 }; }),
      ...Array.from({ length: 6 }, (_, i) => { const a = ((i + 0.5) / 6) * Math.PI * 2; return { from: [Math.sin(a) * 0.97, 5.87, Math.cos(a) * 0.97] as V3, v: [Math.sin(a) * 0.5, 0.05, Math.cos(a) * 0.5] as V3, n: 5 }; }),
    ],
    build: (s) => operaFountain(s, false),
  },
  {
    id: 'opernbrunnen-e',
    name: 'Opernbrunnen (east): Loreley',
    place: 'Staatsoper, Herbert-von-Karajan-Platz side',
    artist: 'Hanns Gasser',
    year: '1868',
    about: 'The eastern opera fountain: the Rhine siren Loreley with her harp crowns the upper bowl; round the shaft stand Love, Grief and Vengeance.',
    x: -39.2,
    z: 356.9,
    facing: 108.6,
    photo: 'opernbrunnen-e',
    clear: 6,
    jets: [
      ...Array.from({ length: 8 }, (_, i) => { const a = ((i + 0.5) / 8) * Math.PI * 2; return { from: [Math.sin(a) * 2.1, 3.04, Math.cos(a) * 2.1] as V3, v: [Math.sin(a) * 0.5, 0.05, Math.cos(a) * 0.5] as V3, n: 6 }; }),
      ...Array.from({ length: 6 }, (_, i) => { const a = ((i + 0.5) / 6) * Math.PI * 2; return { from: [Math.sin(a) * 0.97, 5.87, Math.cos(a) * 0.97] as V3, v: [Math.sin(a) * 0.5, 0.05, Math.cos(a) * 0.5] as V3, n: 5 }; }),
    ],
    build: (s) => operaFountain(s, true),
  },
  // ------------------------------------------------------------------ Graben fountains
  {
    id: 'josefsbrunnen',
    name: 'Josefsbrunnen',
    place: 'Graben, west',
    artist: 'Johann Martin Fischer',
    year: '1804',
    about: 'St Joseph with his staff points heavenward; the boy beside him holds his family tree. The lead figures replaced a group by Johann Frühwirth of about 1680.',
    x: -62.2,
    z: -337.1,
    facing: 44,
    photo: 'josefsbrunnen',
    clear: 5,
    jets: [-1, 1].map((q) => ({ from: [q * 0.93, 2.535, 0] as V3, v: [q * 1.87, 0.22, 0] as V3, n: 8 })),
    build: (s) => grabenFountain(s, 'josef'),
  },
  {
    id: 'leopoldsbrunnen',
    name: 'Leopoldsbrunnen',
    place: 'Graben, east',
    artist: 'Johann Martin Fischer',
    year: '1804',
    about: 'St Leopold, margrave and patron of Austria, with his banner; a boy unrolls the plan of the Klosterneuburg abbey church he founded.',
    x: 25.6,
    z: -251.3,
    facing: 44,
    photo: 'leopoldsbrunnen',
    clear: 5,
    jets: [-1, 1].map((q) => ({ from: [q * 0.93, 2.535, 0] as V3, v: [q * 1.87, 0.22, 0] as V3, n: 8 })),
    build: (s) => grabenFountain(s, 'leopold'),
  },
  // ------------------------------------------------------------------ Mosesbrunnen
  {
    id: 'moses',
    name: 'Mosesbrunnen',
    place: 'Franziskanerplatz',
    artist: 'Johann Martin Fischer',
    year: '1798',
    about: 'Moses with his staff, who struck water from the rock; the pedestal relief shows the Israelites drinking. The lead original was recast in bronze at the end of the 19th century.',
    x: 311.9,
    z: -39.9,
    facing: 250,
    photo: 'moses',
    clear: 4,
    jets: [{ from: [0, 1.93, -0.6], v: [0, 0.1, -0.5], n: 8 }],
    build: (s) => {
      const st = 'limestone';
      const fig = '#545855';
      s.nearTris = 80000;
      s.tone = st;
      const inner = ngon(1.72, 8, 0.5);
      [[2.12, 2.12, 0, 0.1], [2.02, 1.95, 0.1, 0.72], [1.95, 2.0, 0.72, 0.77], [2.04, 2.05, 0.77, 0.88], [2.05, 1.98, 0.88, 0.95]].forEach(([r0, r1, y0, y1]) => {
        const [a, b] = [ngon(r0, 8, 0.5), ngon(r1, 8, 0.5)];
        for (let i = 0; i < 8; i++) { const k = (i + 1) % 8; s.frustum([inner[i], inner[k], a[k], a[i]], [inner[i], inner[k], b[k], b[i]], y0, y1, st); }
      });
      s.water(inner, 0.72);
      // kerb stones and chains
      for (let i = 0; i < 8; i++) {
        const a = ((i + 0.5) / 8) * Math.PI * 2;
        const b = ((i + 1.5) / 8) * Math.PI * 2;
        s.lathe([[0.15, 0], [0.14, 0.5], [0.12, 0.6], [0.06, 0.66], [0, 0.68]], st, 12, Math.sin(a) * 2.6, Math.cos(a) * 2.6);
        for (let k = 0; k < 14; k++) {
          const p = (u: number): V3 => [2.6 * (Math.sin(a) * (1 - u) + Math.sin(b) * u), 0.5 - 0.3 * 4 * u * (1 - u), 2.6 * (Math.cos(a) * (1 - u) + Math.cos(b) * u)];
          const [q, r] = [p(0.05 + (k / 14) * 0.9), p(0.05 + ((k + 1) / 14) * 0.9)];
          const d = sub(r, q);
          s.block(lerp(q, r, 0.5), [k % 2 ? 0.02 : 0.05, k % 2 ? 0.05 : 0.02, len(d) * 1.15], 'iron', { ry: (Math.atan2(d[0], d[2]) * 180) / Math.PI, rx: (-Math.asin(d[1] / len(d)) * 180) / Math.PI });
        }
      }
      const y = s.stack([{ w: 1.42, h: 0.16 }, { w: 1.22, h: 0.46 }, { w: 1.12, h: 0.05 }, { w: 1.08, w2: 0.92, h: 0.09 }, { w: 0.86, w2: 0.84, h: 0.88 }, { w: 0.9, h: 0.03 }, { w: 0.92, w2: 1.0, h: 0.06 }, { w: 1.04, h: 0.05 }, { w: 0.8, h: 0.13 }], 0.68);
      // the Israelites drinking at the rock, and the lion spout behind
      s.at({ pos: [0, 1.89, 0.432] }, () => panel(s, 0.58, 0.76, fig, () => {
        const G = -0.33;
        mini(s, -0.1, G + 0.12, 0.44, -14, fig, { female: true, hair: 'bun', dress: 'gown', head: { pitch: 18, yaw: -20 }, handR: [-0.04, 1.28, 0.2], handL: [0.12, 1.24, 0.2] }, 0.0);
        s.ball([-0.105, 0.115, 0.07], 0.022, { m: fig, k: 0.006 });
        mini(s, -0.24, G + 0.16, 0.44, 20, fig, { female: true, hat: 'hood', head: { yaw: 10, pitch: 8 } }, -0.012);
        mini(s, -0.19, G + 0.1, 0.42, 26, fig, { beard: 'full', hair: 'curly', lean: 18, head: { pitch: 24 }, handL: [0.24, 0.9, 0.3], handR: [-0.06, 0.9, 0.34] }, 0.016);
        mini(s, -0.19, G + 0.02, 0.42, 52, fig, { female: true, hair: 'bun', pelvis: [0, 0.16, 0], lean: 8, footL: [0.16, 0.08, 0.66], footR: [-0.1, 0.08, 0.6], handL: [0.12, 0.54, 0.34], handR: [-0.06, 0.5, 0.36], head: { pitch: 26 } }, 0.05);
        mini(s, -0.12, G + 0.08, 0.26, -20, fig, { child: true, dress: 'nude', pelvis: [0, 0.3, 0], footL: [0.1, 0.07, 0.5], footR: [-0.1, 0.07, 0.5], head: { pitch: -10 } }, 0.085);
        mini(s, 0.1, G + 0.03, 0.42, 10, fig, { female: true, hat: 'cap', pelvis: [0, 0.36, 0], lean: 14, footL: [0.1, 0.07, 0.3], footR: [-0.1, 0.07, 0.3], handR: [-0.14, 0.72, 0.3], handL: [0.14, 0.7, 0.34], head: { pitch: 26, yaw: 20 } }, 0.012);
        mini(s, 0.2, G + 0.02, 0.43, -48, fig, { hair: 'curly', pelvis: [0, 0.34, 0], lean: 22, footL: [0.1, 0.07, -0.3], footR: [-0.1, 0.07, -0.24], kneeL: [0.1, -0.2, 1], kneeR: [-0.1, -0.2, 1], handL: [0.12, 0.62, 0.48], handR: [-0.1, 0.6, 0.48], head: { pitch: 30 } }, 0.05);
        s.ell([0.06, G + 0.12, 0.1], [0.036, 0.022, 0.03], { m: fig, k: 0.004 });
        for (const [x, yy, r] of [[0.27, -0.1, 0.05], [0.28, 0.06, 0.045], [0.26, 0.2, 0.04], [0.28, 0.31, 0.03], [-0.28, 0.02, 0.03], [-0.27, 0.12, 0.025]]) s.ell([x, yy, 0.0], [r * 0.7, r * 1.3, 0.022], { m: fig, k: 0.01, rz: 12 });
      }));
      s.at({ ry: 180 }, () => s.at({ pos: [0, 1.99, 0.44] }, () => {
        lionHead(s, 0.145, fig);
        s.piece(() => {
          for (const q of [-1, 1]) {
            s.tube([[q * 0.095, -0.17, -0.02], [q * 0.095, -0.19, 0.06], [q * 0.09, -0.24, 0.08]], [0.045, 0.048, 0.042], { m: fig, k: 0.016 });
            for (let t = -1.5; t < 2; t++) s.tube([[q * 0.09 + t * 0.021, -0.23, 0.1], [q * 0.09 + t * 0.023, -0.265, 0.112], [q * 0.09 + t * 0.022, -0.29, 0.092]], [0.0145, 0.015, 0.01], { m: fig, k: 0.003 });
          }
        }, 0.0125);
      }));
      s.tone = fig;
      s.at({ pos: [0, y, 0], scale: 1.07 }, () => s.piece(() => {
        s.slab([0, 0.02, 0.03], [0.62, 0.05, 0.6], 0.02);
        s.at({ pos: [0, 0.035, 0] }, () => {
          const j = human(s, { dress: 'nude', beard: 'long', hair: 'curly', age: 0.6, headScale: 1.08, traits: { frown: 0.25, hook: 0.4, long: 1.05 }, side: 5, twist: -6, lean: -3, pelvis: [-0.04, 0.96, 0.02], head: { yaw: 34, pitch: 8, tilt: 4 },
            footL: [0.13, 0.07, 0.12], footR: [-0.09, 0.07, -0.04], kneeL: [0.15, 0, 1], kneeR: [-0.15, 0, 1], handR: [-0.46, 0.98, 0.18], elbowR: [-0.8, -0.3, -0.5], palmR: { palm: [0.1, 0.7, 0.8], dir: [-0.9, -0.2, 0.4], curl: 0.35, spread: 0.6 },
            handL: [0.33, 0.8, 0.12], elbowL: [1, 0, -0.5], palmL: { palm: [-0.4, 0, 0.8], dir: [-0.1, -1, 0.1], curl: 0.6 } });
          const T = torso(j);
          const H = headAt(j);
          s.detail(() => {
            // two tufts of hair standing up like rays
            for (const q of [-1, 1]) for (let i = -1; i <= 1; i++) s.tube([H(q * 0.05 + i * 0.012, 0.09, 0.045), H(q * 0.056 + i * 0.018, 0.14, 0.05), H(q * 0.06 + i * 0.026, 0.182 - Math.abs(i) * 0.014, 0.04)], [0.016, 0.017, 0.007], { k: 0.005 });
            // two-tailed beard in heavy curls to the breastbone
            for (const q of [-1, 1]) for (let i = 0; i < 4; i++) {
              const w = (k: number) => 0.02 * Math.sin(k * 2.6 + i * 1.7 + q);
              s.tube(spline([H(q * (0.02 + i * 0.012), -0.06, 0.085 - i * 0.012), H(q * (0.03 + i * 0.014) + w(1), -0.13, 0.1 - i * 0.006), H(q * (0.036 + i * 0.014) + w(2), -0.2, 0.1 - i * 0.006), H(q * (0.04 + i * 0.012) + w(3), -0.27 + i * 0.012, 0.085)], 5), 0.021, { k: 0.005 });
            }
          }, 0.0145, 0.7);
          // tunic, over it two folds of the mantle crossing below the open throat
          around(s, [T(0, 0.46, 0), T(0, 0.34, 0), T(0, 0.14, 0)], [0.13, 0.17, 0.165], { folds: 9, amp: 0.014, seed: 4 });
          for (const q of [1, -1]) {
            const rails = [
              [T(q * 0.08, 0.57, -0.07), T(q * 0.15, 0.54, -0.09), T(q * 0.22, 0.4, -0.1)],
              [T(q * 0.085, 0.57, 0.02), T(q * 0.15, 0.57, 0.01), T(q * 0.22, 0.48, 0.02)],
              [T(q * 0.055, 0.46, 0.115), T(q * 0.12, 0.42, 0.14), T(q * 0.19, 0.34, 0.11)],
              [T(q * 0.0, 0.33, 0.155), T(q * 0.08, 0.27, 0.17), T(q * 0.16, 0.2, 0.13)],
              [T(q * -0.09, 0.2, 0.15), T(q * -0.01, 0.14, 0.18), T(q * 0.1, 0.08, 0.16)],
            ];
            cloth(s, q > 0 ? rails : rails.map((r) => [...r].reverse()), { folds: 4, amp: 0.024, top: 1, seed: 4 + q });
          }
          for (const [S_, E] of [[j.shoulderL, j.elbowL], [j.shoulderR, j.elbowR]]) around(s, [lerp(S_, E, -0.25), lerp(S_, E, 0.05), lerp(S_, E, 0.4), lerp(S_, E, 0.75)], [0.05, 0.078, 0.076, 0.078], { folds: 7, amp: 0.02, seed: 2, hem: 0.03 });
          // skirt in long folds, clinging to the free leg
          cloth(s, [
            hoop([0, 0, 0], 0.185, 0.155).map((q) => T(q[0], 0.13, q[2])),
            hoop(add(j.pelvis, [0, -0.06, 0.01]), 0.215, 0.185),
            hoop([0.02, 0.5, 0.05], 0.225, 0.2),
            hoop([0.02, 0.16, 0.05], 0.25, 0.22),
            hoop([0.02, 0.02, 0.05], 0.28, 0.25),
          ], { closed: true, folds: 13, amp: 0.05, top: 0.35, seed: 9, drift: -1.6 });
          cloth(s, Array.from({ length: 10 }, (_, i) => {
            const a = ((195 - i * 43) * Math.PI) / 180;
            const p = (y: number, r: number) => T(Math.sin(a) * 0.2 * r, y + 0.012 * Math.sin(a * 2 + 1), Math.cos(a) * 0.175 * r);
            return [p(0.21, 1.0), p(0.14, 1.12), p(0.07, 1.06)];
          }), { folds: 4, amp: 0.026, top: 1, seed: 2, fall: 0.2 });
          // mantle over the back and the left forearm
          cloth(s, [
            [T(0.19, 0.54, 0.02), T(0.1, 0.56, -0.1), T(-0.06, 0.56, -0.11), T(-0.16, 0.54, -0.04)],
            [T(0.25, 0.26, -0.04), T(0.13, 0.24, -0.2), T(-0.1, 0.24, -0.2), T(-0.25, 0.26, -0.08)],
            [[0.27, 0.72, -0.06], [0.17, 0.6, -0.22], [-0.1, 0.55, -0.23], [-0.26, 0.55, -0.1]],
            [[0.27, 0.42, -0.06], [0.17, 0.1, -0.24], [-0.1, 0.08, -0.25], [-0.26, 0.1, -0.12]],
          ], { folds: 9, amp: 0.044, seed: 6 });
          s.detail(() => { const g = j.gripL; s.limb([g[0] + 0.02, 0.0, g[2] + 0.06], add(g, [0, 0, 0.02]), 0.0145, 0.0145, { k: 0.003 }); s.limb(add(g, [0, 0, 0.02]), add(g, [-0.02, 0.5, -0.02]), 0.0145, 0.0145, { k: 0.003 }); }, 0.0145, 0.8);
        });
      }, 0.0205));
    },
  },
  // ------------------------------------------------------------------ Michaelertrakt wall fountains
  {
    id: 'macht-land',
    name: 'Die Macht zu Lande',
    place: 'Michaelertrakt of the Hofburg, Michaelerplatz',
    artist: 'Edmund Hellmer',
    year: '1897',
    about: "Austria's power on land: a youth with a sword stands over toppled giants on a rock, an eagle beside him. Its partner, Power at Sea, is across the gateway.",
    x: -298.4,
    z: -227.9,
    facing: 46,
    photo: 'macht-land',
    clear: 5,
    jets: [{ from: [-0.1, 1.72, 1.8], v: [0, 0.1, 0.35], n: 6 }, { from: [0.55, 1.95, 1.82], v: [0.1, 0.1, 0.35], n: 6 }],
    build: (s) => {
      michaelerBasin(s);
      s.tone = 'marble';
      s.nearTris = 145000;
      s.farTris = 18000;
      s.headFocus = 2;
      const rk = 'conglomerate';
      const giant: HumanOpt = { girth: 1.3, muscle: 2.2, hair: 'curly', headScale: 1.1, toes: 10 };
      s.piece(() => {
        // the cliff: base ledges, boulders in the niche, the block the youth stands on, the slab pressing on the lowest giant
        for (const [p, r, n, seed, rz] of [
          [[-0.95, 0.75, 0.75], [1.1, 0.5, 0.95], 6, 3, 4], [[0.85, 0.66, 0.7], [1.2, 0.42, 0.95], 6, 8, -4], [[0.05, 1.7, -0.25], [1.35, 1.3, 0.75], 5, 5, 0],
          [[0.2, 3.5, -0.05], [1.15, 0.85, 0.85], 5, 17, 0], [[-0.35, 3.0, 0.1], [0.55, 0.6, 0.5], 4, 12, 6], [[0.5, 2.75, 0.5], [0.42, 0.45, 0.4], 4, 19, 0], [[-1.1, 2.75, 0.2], [0.55, 0.45, 0.5], 4, 23, 0],
          [[0.35, 1.98, 1.15], [1.0, 0.3, 0.62], 5, 29, 21], [[1.3, 2.25, 0.55], [0.62, 0.34, 0.6], 4, 31, 0], [[1.75, 1.35, 0.55], [0.5, 0.72, 0.6], 5, 37, 0], [[-1.6, 1.45, 0.7], [0.55, 0.4, 0.6], 4, 41, 10],
        ] as Array<[V3, V3, number, number, number]>) crag(s, p, r, { m: rk, n, seed, rz, cell: 0.05 });
        const top = 4.16;
        s.detail(() => { s.slab([0.28, top - 0.32, -0.22], [1.75, 0.64, 1.3], 0.16, { m: rk }); s.slab([0.75, top - 0.75, -0.05], [0.95, 0.9, 0.95], 0.2, { m: rk, k: 0.1, rz: 12, ry: 20 }); s.slab([-0.25, top - 0.7, 0.0], [0.9, 0.8, 0.95], 0.18, { m: rk, k: 0.1, rz: -9, ry: -14 }); }, 0.045);

        // the youth: right arm raised, left hand on the hilt of a grounded sword, a stump at his heels
        const AT = 1.62;
        const y = pose(s, { at: [0.1, top + 0.955 * AT, -0.38], up: [0.02, 1, 0.0], front: [0.03, 0, 1], scale: AT, look: [0.02, -0.08, 1], cell: 0.028 }, {
          girth: 1.05, muscle: 1.45, hair: 'short', locks: { fringe: true, vol: 1.3 }, headScale: 1.06, side: 3, twist: -4, toes: 14, level: 0.8,
          footL: [0.24, top + 0.11, -0.42], footR: [-0.2, top + 0.11, -0.12], kneeR: [-0.15, 0, 1],
          handR: [-0.38, 7.36, -0.18], elbowR: [-1, 0.1, 0.1], palmR: { palm: [0, 0, 1], dir: [0.02, 1, 0.05], curl: 0.15, spread: 0.3 },
          handL: [0.98, 6.05, 0.12], holdL: [0.17, 0.98, -0.02], elbowL: [0.5, -0.6, -0.7], gripRadius: 0.026,
        });
        s.detail(() => {
          const d = norm([0.24, 1, -0.02]);
          const g = y.gripL;
          s.limb(add(g, mul(d, -0.12)), add(g, mul(d, 0.17)), 0.036, 0.034, { k: 0.004 });
          s.ball(add(g, mul(d, 0.22)), 0.07, { k: 0.006 });
          s.tube([add(g, [-0.2, -0.1, 0.02]), add(g, mul(d, -0.13)), add(g, [0.15, -0.17, 0.02])], [0.05, 0.036, 0.05], { k: 0.005 });
          const a = add(g, mul(d, -0.14)), b = add(g, mul(d, -1.93));
          s.sheet([0, 0.3, 0.6, 0.92, 1].map((t) => { const p = lerp(a, b, t), w = t > 0.95 ? 0.01 : 0.075 - 0.02 * t; return [add(p, [-w, 0, 0]), add(p, [0, 0, 0.02]), add(p, [w, 0, 0])]; }), 0.045, { k: 0.004 });
          s.limb([0.2, top, -0.62], [0.24, top + 0.85, -0.66], 0.26, 0.2, { k: 0.02, bump: { size: 0.1, amp: 0.012 } });
        }, 0.026);
        const Y = (x: number, dy: number, z: number): V3 => [y.pelvis[0] + x, y.pelvis[1] + dy, y.pelvis[2] + z];
        // cloak: over the left forearm, across the back, streaming out in waves at his right
        hang(s, [
          [add(y.shoulderL, [0.06, 0.04, -0.12]), add(y.elbowL, [0.02, 0.1, 0.06]), lerp(y.elbowL, y.handL, 0.55), add(lerp(y.elbowL, y.handL, 0.75), [0, -0.02, 0.08])],
          [Y(0.3, 0.35, -0.2), Y(0.46, 0.3, 0.06), Y(0.6, 0.3, 0.22), Y(0.72, 0.26, 0.24)],
          [Y(0.28, -0.1, -0.22), Y(0.44, -0.1, 0.0), Y(0.52, -0.05, 0.14), Y(0.6, 0.0, 0.16)],
          [Y(0.22, -0.7, -0.24), Y(0.34, -0.7, -0.06), Y(0.42, -0.62, 0.04), Y(0.48, -0.55, 0.06)],
          [Y(0.16, -1.25, -0.25), Y(0.24, -1.2, -0.12), Y(0.3, -1.15, -0.06), Y(0.34, -1.05, -0.04)],
        ], { folds: 5, amp: 0.065, top: 0.7, seed: 4 }, 0.027);
        hang(s, [
          [Y(0.24, 0.72, -0.22), Y(0.22, 0.3, -0.26), Y(0.2, -0.25, -0.27), Y(0.18, -0.8, -0.26), Y(0.14, -1.2, -0.26)],
          [Y(-0.14, 0.74, -0.24), Y(-0.16, 0.3, -0.27), Y(-0.16, -0.2, -0.27), Y(-0.14, -0.7, -0.26), Y(-0.1, -1.0, -0.26)],
          [Y(-0.42, 0.66, -0.18), Y(-0.46, 0.34, -0.12), Y(-0.44, -0.06, -0.16), Y(-0.4, -0.5, -0.12), Y(-0.34, -0.82, -0.14)],
          [Y(-0.66, 0.6, -0.1), Y(-0.6, 0.36, -0.2), Y(-0.82, 0.1, -0.1), Y(-0.62, -0.34, -0.16), Y(-0.5, -0.76, -0.12)],
        ], { folds: 6, amp: 0.085, top: 0.5, drift: 0.7, seed: 9, hem: 0.07, clear: false }, 0.027);
        s.detail(() => { for (const [x, z] of [[0, 0.17], [-0.03, 0.19], [0.03, 0.19]]) leaf(s, Y(x, -0.02, z), [x * 8, -1, 0.2], [0, 0, 1], 0.17, 0.05, { curl: 0.5, t: 0.03 }); }, 0.02);
        // laurel and acanthus on the ledge at his left
        s.detail(() => {
          for (const [x, y0, z, dx, dy, dz, L, w] of [[0.95, 0.05, 0.02, 0.25, 1, 0, 0.85, 0.15], [0.86, 0.05, 0.1, -0.45, 1, 0.1, 0.6, 0.13], [1.02, 0.02, 0.1, 0.95, 0.75, 0.1, 0.66, 0.14], [1.02, -0.04, 0.2, 1, 0.05, 0.35, 0.56, 0.14], [0.94, -0.08, 0.3, 0.6, -0.7, 0.5, 0.46, 0.13], [0.8, -0.08, 0.32, -0.25, -0.8, 0.5, 0.42, 0.12]])
            leaf(s, [x, top + y0, z], [dx, dy, dz], [0, 0.35, 1], L * 1.1, w, { curl: 0.25, lobes: 4, t: 0.06 });
        }, 0.026);

        // giant kneeling at the youth's right, clutching roses to his chest
        const c = pose(s, { at: [-0.98, 3.42, 0.55], up: [0.02, 0.98, 0.16], front: [0.85, -0.1, 0.55], scale: 1.68, look: [0.95, 0.12, 0.45], cell: 0.034 }, {
          ...giant, age: 0.5, lean: 6, side: -8, hair: 'curly', locks: { vol: 1.9 },
          footL: [-1.3, 2.85, 0.1], kneeL: [0.9, 0.2, 0.2], footR: [-1.1, 2.86, 0.72], kneeR: [1, -0.3, 0.9],
          handL: [-0.42, 4.02, 0.28], elbowL: [0.3, 0.2, -1], palmL: { palm: [-0.8, 0, 0.5], dir: [0, 1, 0.3], curl: 0.7 },
          handR: [-0.5, 3.98, 0.86], elbowR: [-0.5, -1, 0.7], palmR: { palm: [-0.2, 0, -1], dir: [0.3, 1, -0.2], curl: 0.8 },
        });
        s.detail(() => {
          const v = curve([[-0.28, 4.4, 0.32], [-0.4, 4.2, 0.55], [-0.52, 3.98, 0.7], [-0.44, 3.72, 0.78], [-0.32, 3.5, 0.72]], 13);
          v.forEach((p, i) => {
            for (let q = 0; q < 3; q++) {
              const o: V3 = [0.09 * Math.cos(i * 2.4 + q * 2.1), 0.04 * Math.sin(i * 1.7 + q), 0.08 * Math.sin(i * 2.4 + q * 2.1) + 0.05];
              const f = add(p, o);
              s.ball(f, 0.045, { k: 0.004 });
              s.ring(add(f, [0.0, 0.01, 0.03]), 0.048, 0.02, norm([Math.sin(i), 0.5, 1]), { k: 0.003 });
            }
            if (i % 2) leaf(s, p, [Math.cos(i * 2), Math.sin(i * 2), 0.6], [0, 0.2, 1], 0.17, 0.05, { t: 0.03 });
          });
        }, 0.022);

        // giant hurled down on his back over a spread hide, legs in the air, one fist raised
        const hide = (a: number, r: number): V3 => [-1.0 + Math.cos(a) * r * 1.05, 2.35 + Math.sin(a) * r, 0.5 - 0.1 * Math.cos(a * 3) + 0.12 * r];
        hang(s, [0.05, 0.4, 0.75, 1.0].map((r, i) => Array.from({ length: 9 }, (_, j) => hide(-0.35 + (j / 8) * 3.9, r * (1 + 0.08 * Math.sin(j * 2.1 + i))))), { folds: 9, amp: 0.17, top: 0.35, hem: 0.12, seed: 7, clear: false, thick: 0.06 }, 0.034);
        pose(s, { at: [-0.85, 2.3, 1.02], up: [-0.62, -0.62, 0.5], front: [-0.1, 0.45, 0.9], scale: 1.95, look: [0.25, -0.45, 0.85], cell: 0.036 }, {
          ...giant, shout: true, hair: 'curly', locks: { vol: 1.9 }, twist: 6,
          footR: [-0.08, 3.96, 0.92], kneeR: [0.4, -0.2, 0.9], footL: [-1.52, 3.32, 1.0], kneeL: [-0.3, 0.6, 1],
          handL: [-2.02, 2.42, 1.35], elbowL: [-0.8, -1, -0.3], fistL: true,
          handR: [-0.32, 0.98, 2.3], elbowR: [-0.3, -1, 0.7], palmR: { palm: [0.1, -1, 0.3], dir: [1, -0.15, 0.3], curl: 0.6, spread: 0.6 },
        });

        // lowest giant, crushed under the slab, glaring up through his hair
        const e = pose(s, { at: [0.85, 0.98, 1.35], up: [-0.55, 0.72, 0.32], front: [-0.1, -0.35, 1], scale: 1.88, look: [-0.12, -0.3, 1], cell: 0.036 }, {
          ...giant, hair: 'long', beard: 'goatee', age: 0.7, lean: 12, traits: { frown: 1, brow: 1.3 },
          footR: [0.24, 0.6, 1.95], kneeR: [-0.2, 1, 0.6], footL: [1.85, 0.62, 1.95], kneeL: [0.4, 0.6, 0.6],
          handR: [-0.62, 1.02, 1.9], elbowR: [-0.8, 0.3, -0.5], fistR: true,
          handL: [1.32, 1.95, 0.9], elbowL: [1, -0.4, 0.4], palmL: { palm: [-0.2, 1, 0], dir: [0, 0.4, -1], curl: 0.4 },
        });
        s.detail(() => {
          const H = headOf(e, 2.07), X = cross(e.headUp, e.look);
          strands(s, [-0.115, -0.108, -0.096, -0.08, -0.062, 0.05, 0.068, 0.085, 0.1, 0.11, 0.116].map((x) => H(x, 0.09 - 3 * x * x, 0.1 - 7 * x * x)), norm(add([0, -1, 0], mul(e.look, 0.12))), 0.4, 0.026, X);
          strands(s, [-0.19, -0.1, -0.01, 0.08, -0.15, -0.05, 0.04].map((x, i) => add(e.pelvis, [x, i < 4 ? 0.02 : -0.05, i < 4 ? 0.26 : 0.31])), [0.05, -1, 0.15], 0.26, 0.047, [1, 0, 0], { wave: 0.7 });
        }, 0.026);

        // eagle on the ledge: striding to the left with beak open, wings up
        s.detail(() => {
          const b = curve([[0.84, 3.1, 1.3], [0.96, 3.14, 1.22], [1.15, 3.12, 1.08], [1.42, 3.0, 0.85], [1.62, 2.82, 0.62]], 14);
          const r = [0.13, 0.14, 0.155, 0.175, 0.2, 0.225, 0.245, 0.265, 0.27, 0.265, 0.25, 0.22, 0.19, 0.15, 0.12];
          s.tube(b, r, { k: 0.03 });
          plumage(s, b, r.map((v) => v * 1.02), 0.066, [0, 1, 0.3], 13, 6.28, { lift: 0.22, long: 1.45 });
          // head with brow ridges and hooked bill
          const F = norm([-0.8, -0.18, 0.42]), U = norm(cross(F, cross([0, 1, 0], F))), X = cross(U, F);
          const H = (x: number, q: number, z: number) => add([0.76, 3.12, 1.36], add(mul(X, x), add(mul(U, q), mul(F, z))));
          s.ell(H(0, 0.02, 0), [0.135, 0.12, 0.16], { k: 0.03, basis: [X, U, F] });
          s.tube([H(0, 0.03, 0.1), H(0, 0.03, 0.2), H(0, -0.02, 0.29), H(0, -0.1, 0.3)], [0.08, 0.066, 0.045, 0.014], { k: 0.01, squash: [X, 0.75] });
          s.tube([H(0, -0.06, 0.08), H(0, -0.1, 0.17), H(0, -0.12, 0.23)], [0.055, 0.036, 0.014], { k: 0.008, squash: [U, 0.6] });
          for (const x of [-1, 1]) {
            s.ball(H(x * 0.098, 0.035, 0.07), 0.034, { k: 0.01, cut: true });
            s.ball(H(x * 0.085, 0.03, 0.068), 0.025, { k: 0.003 });
            s.tube([H(x * 0.12, 0.07, 0.0), H(x * 0.1, 0.082, 0.08), H(x * 0.045, 0.06, 0.15)], [0.02, 0.03, 0.016], { k: 0.008 });
          }
          // feathered thighs, scaly shanks, talons
          for (const [h, k, f] of [[[1.02, 2.98, 1.12], [0.94, 2.72, 1.26], [0.84, 2.5, 1.3]], [[1.35, 2.92, 0.98], [1.5, 2.66, 1.18], [1.58, 2.42, 1.22]]] as V3[][]) {
            const th = curve([h, k], 5);
            const tr = [0.16, 0.15, 0.135, 0.12, 0.1, 0.08];
            s.tube(th, tr, { k: 0.02 });
            plumage(s, th, tr, 0.045, [0, 0, 1], 9, 6.28, { lift: 0.1, long: 1.6 });
            s.limb(k, f, 0.06, 0.052, { k: 0.01, bump: { size: 0.04, amp: 0.006 } });
            for (const a of [-0.75, 0, 0.75, 3.1]) {
              const d: V3 = [-Math.cos(a) * 0.75 + Math.sin(a) * 0.5, 0, Math.cos(a) * 0.55 + Math.sin(a) * 0.75];
              const l = a > 3 ? 0.13 : 0.2;
              s.tube([f, add(f, add(mul(d, l * 0.6), [0, 0.03, 0])), add(f, add(mul(d, l), [0, -0.02, 0])), add(f, add(mul(d, l * 1.3), [0, -0.09, 0]))], [0.045, 0.044, 0.036, 0.01], { k: 0.006 });
            }
          }
          for (let i = 0; i < 6; i++) leaf(s, [1.6, 2.86, 0.62], [1, -0.5 + i * 0.02, 0.35 - i * 0.18], [0.3, 1, 0], 0.5, 0.06, { curl: 0.1 });
          pinion(s, [1.22, 3.24, 0.95], [2.42, 4.12, 0.75], [-0.02, 0.2, 0], [0.75, -0.55, -0.35], [-0.35, 0.2, 0.9], 0.72, { q: 14 });
          pinion(s, [0.98, 3.24, 0.95], [0.12, 3.72, 0.62], [0.05, 0.16, 0], [0.2, -0.9, -0.35], [0.25, 0.2, 0.9], 0.55, { q: 12 });
        }, 0.03);

        // the dragon beneath it: head craning up at the right, neck looping down to the pool, quilled wing broken over the rock
        s.detail(() => {
          const v = curve([[1.42, 1.95, 1.05], [1.38, 1.6, 1.4], [1.46, 1.22, 1.6], [1.7, 1.0, 1.66], [1.92, 0.82, 1.6], [2.02, 0.62, 1.62]], 26);
          const r = v.map((_, i) => 0.165 - 0.0045 * i);
          s.tube(v, r, { k: 0.02 });
          plumage(s, v, r, 0.042, [0.3, 0.3, 1], 11, 6.28, { lift: 0.05, long: 1.1 });
          const n = curve([[1.55, 2.2, 0.55], [1.85, 2.28, 0.75], [2.08, 2.42, 0.8], [2.06, 2.7, 0.72], [1.92, 2.84, 0.74]], 16);
          s.tube(n, n.map((_, i) => 0.15 - 0.003 * i), { k: 0.02 });
          plumage(s, n, n.map((_, i) => 0.15 - 0.003 * i), 0.042, [0, 0, 1], 10, 6.28, { lift: 0.05, long: 1.1 });
          s.tube([[1.93, 2.84, 0.74], [1.8, 2.9, 0.8], [1.62, 2.84, 0.86]], [0.13, 0.1, 0.055], { k: 0.015, squash: [[0, 1, 0], 0.8] });
          s.tube([[1.9, 2.76, 0.78], [1.76, 2.72, 0.84], [1.66, 2.7, 0.87]], [0.08, 0.055, 0.03], { k: 0.01 });
          for (const z of [-0.09, 0.09]) { s.ball([1.84, 2.94, 0.79 + z], 0.035, { k: 0.006 }); s.tube([[1.94, 2.92, 0.76 + z], [2.06, 3.02, 0.72 + z * 1.6]], [0.045, 0.012], { k: 0.01 }); }
          for (let row = 0; row < 3; row++) for (let i = 0; i < 9 - row; i++) {
            const t = i / 8;
            const p: V3 = [1.3 + 0.7 * t, 2.12 + 0.1 * Math.sin(t * 3) + row * 0.03, 1.22 - 0.27 * t + row * 0.05];
            leaf(s, p, [0.35 + 1.0 * t, -0.85 + 0.65 * t, 0.62 - 0.2 * t], [0, 0.7, 0.8], (0.98 - 0.28 * row) * (0.8 + 0.25 * Math.sin(t * 3 + row)), 0.052, { curl: -0.35, t: 0.03 });
          }
          s.tube(curve([[1.2, 2.1, 1.2], [1.5, 2.24, 1.14], [1.85, 2.16, 0.95]], 8), 0.09, { k: 0.02 });
        }, 0.03);
      }, 0.05);
    },
  },
  {
    id: 'macht-see',
    name: 'Die Macht zur See',
    place: 'Michaelertrakt of the Hofburg, Michaelerplatz',
    artist: 'Rudolf Weyr',
    year: '1895',
    about: "Austria's power at sea: a woman stands on a ship's prow, arm raised, above a trident-bearing sea god, tumbling giants and a sea monster. Its partner, Power on Land, is across the gateway.",
    x: -237.7,
    z: -166.3,
    facing: 46,
    photo: 'macht-see',
    clear: 5,
    jets: [{ from: [0.2, 1.2, 2.0], v: [0, 0.3, 0.9], n: 6 }, { from: [-1.0, 0.9, 2.0], v: [-0.2, 0.3, 0.8], n: 6 }],
    build: (s) => {
      michaelerBasin(s);
      s.tone = 'marble';
      s.nearTris = 145000;
      s.farTris = 18000;
      s.headFocus = 2;
      const rk = 'conglomerate';
      const giant: HumanOpt = { girth: 1.3, muscle: 2.2, hair: 'curly', headScale: 1.1, toes: 10 };
      s.piece(() => {
        // reef: broad ledges in the water, blocks under the sea god's arm and the fallen giant's hand
        for (const [p, r, n, seed, rz] of [
          [[-0.95, 0.72, 0.75], [1.15, 0.5, 0.95], 6, 3, 4], [[0.75, 0.68, 0.8], [1.25, 0.46, 1.0], 6, 8, -4], [[-0.1, 1.5, -0.1], [1.35, 1.2, 0.8], 5, 5, 0],
          [[-1.5, 1.6, 0.35], [0.6, 0.75, 0.6], 4, 11, 8], [[-0.66, 1.9, 1.1], [0.4, 0.68, 0.42], 4, 14, -6], [[0.62, 1.05, 1.75], [0.46, 0.27, 0.36], 4, 21, 5],
          [[1.62, 1.3, 0.85], [0.42, 0.4, 0.42], 4, 25, 0], [[1.25, 2.0, -0.1], [0.55, 0.8, 0.6], 4, 28, 0],
        ] as Array<[V3, V3, number, number, number]>) crag(s, p, r, { m: rk, n, seed, rz, cell: 0.05 });

        // ship's bow: planked hull with rivets and hawse-holes, gunwale mouldings, stem with a scaled panel under a volute
        const deck = 3.98, x0 = -0.12;
        const hull = (sx: number, u: number, h: number): V3 => {
          const w = 0.86 * Math.sin(Math.min(1, u * 1.15 + 0.02) * 1.571) ** 0.8 * (1 - h) ** 0.62;
          return [x0 + sx * (w + 0.05), deck - h * 1.42 - 0.1 * u * (1 - h), 0.92 - 0.38 * h - 1.35 * u * (1 - 0.35 * h)];
        };
        s.detail(() => {
          for (const sx of [-1, 1]) {
            s.sheet(Array.from({ length: 11 }, (_, i) => Array.from({ length: 11 }, (_, j) => hull(sx, j / 10, i / 10))), 0.07, { k: 0.02 });
            for (const [h, r] of [[0, 0.05], [0.1, 0.03]]) s.tube(Array.from({ length: 11 }, (_, j) => add(hull(sx, j / 10, h), [sx * 0.02, 0, 0.02])), r, { k: 0.008 });
            for (const h of [0.34, 0.52, 0.7]) s.tube(Array.from({ length: 9 }, (_, j) => add(hull(sx, 0.06 + j / 10, h - 0.12 * (j / 10)), [sx * 0.035, 0, 0.035])), 0.026, { k: 0.003, cut: true });
            for (const h of [0.18, 0.42, 0.6]) for (let j = 1; j < 6; j++) s.ball(add(hull(sx, j / 8, h), [sx * 0.03, 0, 0.03]), 0.024, { k: 0.003 });
            const c = add(hull(sx, 0.3, 0.27), [sx * 0.03, 0, 0.03]);
            s.ring(c, 0.105, 0.034, [sx * 0.6, 0, 0.8], { k: 0.006 });
            s.ball(add(c, [sx * 0.03, 0, 0.04]), 0.075, { k: 0.004, cut: true });
          }
          s.sheet(Array.from({ length: 9 }, (_, j) => [0, 0.25, 0.5, 0.75, 1].map((q): V3 => add(lerp(hull(-1, j / 8, 0), hull(1, j / 8, 0), q), [0, -0.02 + 0.06 * Math.sin(q * 3.14), 0]))), 0.07, { k: 0.02 });
          s.tube([[x0, deck + 0.05, 0.98], [x0, 3.55, 0.92], [x0, 3.0, 0.74], [x0, 2.52, 0.56]], [0.12, 0.105, 0.075, 0.04], { k: 0.01, squash: [[1, 0, 0], 0.95] });
          for (let i = 0; i < 14; i++) s.slab([x0 + ((i % 2) - 0.5) * 0.08, 3.85 - Math.floor(i / 2) * 0.07 - (i % 2) * 0.035, 1.05 - i * 0.005], [0.066, 0.05, 0.08], 0.02, { k: 0.002, rx: -14 });
          s.tube([[x0 - 0.11, 3.92, 1.0], [x0 - 0.1, 3.32, 0.93], [x0 + 0.1, 3.32, 0.93], [x0 + 0.11, 3.92, 1.0]], 0.028, { k: 0.004 });
          for (const x of [-0.085, 0, 0.085]) s.tube(curve([[x0 + x, 3.98, 1.02], [x0 + x, 4.2, 1.0], [x0 + x, 4.27, 0.86], [x0 + x, 4.16, 0.76], [x0 + x, 4.08, 0.86], [x0 + x, 4.15, 0.92]], 14), 0.042, { k: 0.002 });
          for (const x of [-0.15, 0.15]) s.tube(curve([[x0 + x, 3.98, 1.0], [x0 + x, 4.22, 0.98], [x0 + x, 4.27, 0.84], [x0 + x, 4.16, 0.78], [x0 + x, 4.13, 0.88]], 12), 0.026, { k: 0.004 });
        }, 0.022);
        // consoles and water plants under the keel
        for (const sx of [-1, 1]) s.detail(() => s.tube(curve([[x0 + sx * 0.12, 2.35, 0.75], [x0 + sx * 0.32, 2.65, 0.7], [x0 + sx * 0.42, 2.9, 0.45], [x0 + sx * 0.5, 2.95, 0.2]], 10), 0.09, { m: rk, k: 0.02, folds: { n: 5, amp: 0.02 } }), 0.036);
        s.detail(() => {
          for (const [x, y, z, dx, dy, dz, L, w] of [[0.02, 2.15, 1.1, -0.8, 0.5, 0.4, 0.5, 0.12], [0.08, 2.15, 1.15, -0.5, 0.8, 0.5, 0.42, 0.11], [0.15, 2.2, 1.1, 0.35, 1, 0.3, 0.55, 0.12], [0.0, 2.1, 1.15, -0.9, 0.1, 0.6, 0.42, 0.11], [0.1, 2.1, 1.2, 0.0, 0.6, 1, 0.4, 0.12]])
            leaf(s, [x, y, z], [dx, dy, dz], [0, 0.4, 1], L, w, { m: '#b3a07c', curl: 1.1 });
          for (const [dx, dy, L] of [[-0.9, -0.05, 0.36], [-0.5, -0.8, 0.4], [0.05, -1, 0.42], [0.65, -0.65, 0.4], [0.2, 0.7, 0.24]]) leaf(s, [-0.82 + dx * 0.04, 1.42 + dy * 0.04, 1.6], [dx, dy, 0.35], [0, 0.3, 1], L, 0.075, { curl: 0.15 });
          s.ball([-0.82, 1.42, 1.62], 0.06, { k: 0.02 });
        }, 0.03);

        // Austria on the foredeck
        const AT = 1.53;
        const a = pose(s, { at: [0, deck + 0.95 * AT, -0.32], up: [-0.05, 1, 0.03], front: [0.05, 0, 1], scale: AT, look: [0.42, -0.2, 1], cell: 0.028 }, {
          female: true, girth: 1.12, hair: 'curly', locks: { vol: 1.1 }, headScale: 1.06, side: -5, twist: 5, toes: 12, level: 0.7,
          footL: [0.1, deck + 0.1, -0.3], footR: [-0.24, deck + 0.24, 0.02], kneeR: [-0.05, 0, 1],
          handL: [0.2, 7.12, -0.08], elbowL: [1, -0.2, -0.1], palmL: { palm: [-0.2, -0.35, 0.9], dir: [-0.6, 0.8, 0.15], curl: 0.2, spread: 0.5 },
          handR: [-0.64, 5.62, 0.12], elbowR: [0.2, -1, -0.5], holdR: [-0.3, 0.93, 0.1], gripRadius: 0.028,
        });
        // tiller horn in her right hand
        s.detail(() => s.tube(curve([add(a.gripR, [0.03, 0.06, 0]), a.gripR, [-0.6, 5.36, 0.1], [-0.47, 5.18, 0.06], [-0.22, 5.12, 0.0]], 12), curve([[0.045, 0, 0], [0.04, 0, 0], [0.055, 0, 0], [0.065, 0, 0], [0.05, 0, 0]], 12).map((v) => v[0]), { k: 0.005 }), 0.026);
        // mural crown with tall pearls
        s.detail(() => {
          const U = a.headUp, F = a.look, X = cross(U, F);
          for (let i = 0; i < 9; i++) {
            const t = (i / 9) * 6.283, q = add(mul(X, Math.sin(t)), mul(F, Math.cos(t)));
            const b = add(a.head, add(mul(U, 0.17), mul(q, 0.095)));
            const e = add(b, add(mul(U, i % 2 ? 0.07 : 0.13), mul(q, 0.03)));
            s.limb(b, e, 0.026, 0.012, { k: 0.006 });
            s.ball(e, 0.021, { k: 0.002 });
          }
          s.ring(add(a.head, mul(U, 0.16)), 0.1, 0.022, U, { k: 0.004 });
        }, 0.016);
        const hp = a.pelvis;
        const at = (x: number, y: number, z: number): V3 => add(hp, [x, y, z]);
        // cloth swept round the hips from a bunch at the right groin up to the left breast, then blown out at her left; both shins bare
        hang(s, [
          [at(-0.27, 0.08, 0.1), at(-0.23, 0.0, 0.24), at(-0.13, -0.12, 0.28), at(-0.05, -0.24, 0.24)],
          [at(-0.12, 0.27, 0.22), at(-0.05, 0.1, 0.32), at(0.02, -0.12, 0.36), at(0.04, -0.4, 0.3)],
          [at(0.12, 0.46, 0.22), at(0.16, 0.2, 0.32), at(0.22, -0.12, 0.34), at(0.22, -0.56, 0.26)],
          [at(0.3, 0.52, 0.04), at(0.38, 0.22, 0.12), at(0.42, -0.14, 0.16), at(0.42, -0.72, 0.12)],
          [at(0.44, 0.38, -0.02), at(0.56, 0.16, 0.0), at(0.56, -0.24, 0.02), at(0.54, -0.92, -0.02)],
          [at(0.62, 0.26, 0.1), at(0.72, 0.08, 0.02), at(0.68, -0.32, 0.1), at(0.6, -0.98, 0.02)],
          [at(0.84, 0.36, 0.06), at(0.88, 0.14, 0.1), at(0.76, -0.24, 0.02), at(0.64, -0.8, 0.08)],
        ], { folds: 7, amp: 0.055, top: 1, drift: 0.8, seed: 3, hem: 0.05, clear: 0.01 }, 0.026);
        // the rest falling behind the standing leg
        hang(s, [
          [at(-0.02, -0.3, 0.02), at(0.24, -0.34, -0.24), at(0.46, -0.3, -0.1)],
          [at(-0.04, -0.75, -0.04), at(0.2, -0.8, -0.26), at(0.46, -0.76, -0.08)],
          [at(-0.02, -1.15, -0.1), at(0.18, -1.16, -0.28), at(0.42, -1.14, -0.08)],
          [at(-0.04, -1.44, -0.12), at(0.16, -1.44, -0.3), at(0.42, -1.44, -0.06)],
        ], { folds: 6, amp: 0.075, top: 0.45, drift: 1, seed: 6, clear: false }, 0.028);
        // behind her right side down to the scroll of foliage
        hang(s, [
          [at(-0.2, 0.05, -0.2), at(-0.32, 0.02, -0.14), at(-0.42, 0.0, -0.06)],
          [at(-0.18, -0.4, -0.26), at(-0.4, -0.42, -0.16), at(-0.56, -0.44, -0.02)],
          [at(-0.1, -0.85, -0.28), at(-0.36, -0.88, -0.18), at(-0.62, -0.84, -0.04)],
          [at(-0.04, -1.3, -0.25), at(-0.26, -1.3, -0.2), at(-0.44, -1.25, -0.1)],
        ], { folds: 4, amp: 0.07, seed: 8, clear: false }, 0.03);
        // corners of the mantle flying out at both shoulders
        hang(s, [
          [add(a.shoulderR, [0.12, 0.02, -0.14]), add(a.shoulderR, [-0.08, 0.1, -0.14]), add(a.shoulderR, [-0.34, 0.2, -0.05])],
          [add(a.shoulderR, [0.1, -0.2, -0.17]), add(a.shoulderR, [-0.1, -0.12, -0.16]), add(a.shoulderR, [-0.28, 0.02, -0.02])],
          [add(a.shoulderR, [0.08, -0.55, -0.17]), add(a.shoulderR, [-0.06, -0.5, -0.17]), add(a.shoulderR, [-0.14, -0.36, -0.12])],
        ], { folds: 3, amp: 0.05, seed: 4, clear: false }, 0.027);
        hang(s, [
          [at(0.18, 0.62, -0.18), at(0.42, 0.66, -0.12), at(0.66, 0.6, 0.02)],
          [at(0.2, 0.42, -0.2), at(0.46, 0.44, -0.1), at(0.6, 0.42, 0.06)],
          [at(0.2, 0.18, -0.22), at(0.4, 0.2, -0.16), at(0.48, 0.24, -0.04)],
        ], { folds: 3, amp: 0.05, seed: 9, clear: false }, 0.027);
        // fasces with the axe under her right foot, acanthus scroll behind
        s.detail(() => {
          for (let i = 0; i < 8; i++) { const t = (i / 8) * 6.283; s.limb([-0.72, deck + 0.1 + Math.sin(t) * 0.075, 0.12 + Math.cos(t) * 0.075], [-0.02, deck + 0.14 + Math.sin(t) * 0.075, 0.1 + Math.cos(t) * 0.075], 0.033, 0.033, { k: 0.001 }); }
          for (const x of [-0.62, -0.42]) s.ring([x, deck + 0.105, 0.12], 0.1, 0.018, [1, 0.05, 0], { k: 0.004 });
          s.limb([-0.7, deck + 0.1, 0.12], [-1.12, deck + 0.06, 0.14], 0.032, 0.028, { k: 0.004 });
          s.limb([-0.93, deck + 0.1, 0.13], [-0.93, deck + 0.3, 0.12], 0.035, 0.008, { k: 0.01 });
          s.sheet([[-0.97, -0.02, -0.89, -0.02], [-1.03, -0.13, -0.85, -0.13], [-1.12, -0.17, -0.78, -0.2]].map(([a0, ya, b0, yb]) => [0, 0.5, 1].map((t): V3 => [a0 + (b0 - a0) * t, deck + 0.06 + ya + (yb - ya) * t - 0.03 * Math.sin(t * 3.14) * (ya < -0.1 ? 1.6 : 1), 0.14])), 0.045, { k: 0.01 });
          for (const [x, y, dx, dy, L, w] of [[-0.42, 0.12, -0.35, 1, 0.6, 0.15], [-0.4, 0.1, -0.8, 0.7, 0.55, 0.14], [-0.3, 0.1, 0.1, 1, 0.5, 0.14], [-0.5, 0.05, -1, 0.25, 0.4, 0.12]]) leaf(s, [x, deck + y, -0.12], [dx, dy, 0.1], [0, 0.3, 1], L, w, { curl: 1.1, lobes: 4 });
        }, 0.024);

        // sea god: one arm on the rock, the other stretched back with the trident
        const td = norm([-0.5, 1, 0.14]);
        const tg: V3 = [-1.98, 3.72, 0.62];
        const g = pose(s, { at: [-1.36, 2.5, 0.62], up: [0.42, 0.78, 0.46], front: [0.25, -0.5, 1], scale: 1.98, look: [0.5, -0.3, 1], cell: 0.036 }, {
          ...giant, hair: 'long', beard: 'long', age: 0.8, twist: -14, shout: true,
          footL: [-1.02, 1.05, 1.62], kneeL: [-0.5, 0.3, 1], footR: [-1.95, 1.72, 0.1], kneeR: [-1, 0.7, 0.7], level: 0.5,
          handR: tg, holdR: td, elbowR: [-0.2, 0.3, -1], gripRadius: 0.022,
          handL: [-0.92, 2.52, 1.7], elbowL: [1, -0.5, -0.2], palmL: { palm: [0.1, -1, 0.1], dir: [-0.9, -0.2, 0.5], curl: 0.4 },
        });
        s.detail(() => {
          const e = add(tg, mul(td, 0.62));
          s.limb(add(tg, mul(td, -1.2)), e, 0.042, 0.038, { k: 0.004 });
          for (const t of [0.34, 0.42]) s.ball(add(tg, mul(td, t)), 0.07, { k: 0.01 });
          const w = norm(cross(td, [0.3, 0, 1]));
          s.tube([-1, -0.5, 0, 0.5, 1].map((q) => add(add(e, mul(w, q * 0.13)), mul(td, 0.05 * q * q))), 0.028, { k: 0.006 });
          for (const q of [-1, 0, 1]) {
            const b = add(e, add(mul(w, q * 0.13), mul(td, 0.04)));
            s.limb(b, add(b, mul(td, 0.24)), 0.026, 0.02, { k: 0.004 });
            s.limb(add(b, mul(td, 0.18)), add(b, mul(td, 0.36)), 0.052, 0.008, { k: 0.004 });
          }
        }, 0.026);
        // wreath of shells and water leaves, the long beard falling in ropes
        s.detail(() => {
          const U = g.headUp, F = g.look, X = cross(U, F);
          const H = headOf(g, 2.18);
          for (const sx of [-1, 1]) {
            for (const [y, z, dy, dz, L] of [[0.1, 0.06, 0.35, 0.6, 0.3], [0.1, 0.02, 0.7, -0.1, 0.34], [0.07, -0.02, 0.15, -0.35, 0.38], [0.04, -0.03, -0.35, -0.1, 0.34], [0.11, 0.07, 0.9, 0.5, 0.2]]) leaf(s, H(sx * 0.08, y, z), add(mul(X, sx), add(mul(U, dy), mul(F, dz))), add(F, mul(U, 0.5)), L, 0.048, { curl: 0.15, t: 0.035 });
          }
          strands(s, [-0.066, -0.04, -0.013, 0.013, 0.04, 0.066].map((x) => H(x, -0.1 + 1.6 * x * x, 0.088 - 3 * x * x)), norm(add([0, -1, 0], mul(F, 0.12))), 0.72, 0.045, X);
          strands(s, [-0.05, -0.02, 0.02, 0.05].map((x) => H(x, -0.13, 0.055)), [0, -1, 0], 0.62, 0.05, X);
        }, 0.024);
        // loincloth over his left thigh, its end down between the legs
        hang(s, [
          [[-1.66, 2.78, 0.86], [-1.42, 2.76, 1.05], [-1.16, 2.62, 0.98]],
          [[-1.72, 2.6, 1.0], [-1.46, 2.52, 1.22], [-1.14, 2.42, 1.08]],
          [[-1.66, 2.36, 1.02], [-1.36, 2.3, 1.2], [-1.08, 2.26, 1.02]],
          [[-1.44, 2.0, 0.84], [-1.24, 1.94, 1.0], [-1.04, 1.96, 0.92]],
          [[-1.4, 1.62, 0.76], [-1.24, 1.54, 0.86], [-1.08, 1.6, 0.82]],
        ], { folds: 4, amp: 0.075, seed: 5, clear: 0.02, thick: 0.075 }, 0.032);
        hang(s, [
          [[-2.1, 2.9, 0.4], [-1.9, 3.0, 0.3], [-1.6, 3.05, 0.2]],
          [[-2.05, 2.65, 0.4], [-1.85, 2.7, 0.34], [-1.5, 2.75, 0.2]],
          [[-1.8, 2.4, 0.3], [-1.65, 2.42, 0.3], [-1.4, 2.45, 0.2]],
        ], { folds: 3, amp: 0.07, seed: 2, clear: false }, 0.036);

        // giant thrown headlong, propped on one hand, legs in the air
        const f = pose(s, { at: [0.68, 2.42, 1.12], up: [-0.8, -0.56, 0.36], front: [0.1, -0.1, 1], scale: 1.95, look: [0.35, 0.62, 0.7], cell: 0.036 }, {
          ...giant, shout: true, side: 8, hair: 'long', locks: { vol: 1.7 },
          footL: [1.5, 3.86, 1.0], kneeL: [-0.5, 0.5, 0.8], footR: [1.55, 2.9, 0.75], kneeR: [0.5, -0.9, 0.9],
          handL: [0.76, 1.3, 1.98], elbowL: [0.9, 0.5, 0.5], palmL: { palm: [0, -1, 0], dir: [-0.35, -0.3, 0.9], curl: 0.5, spread: 0.5 },
          handR: [-0.52, 0.98, 2.1], elbowR: [0.5, -1, 0.1], palmR: { palm: [-0.1, 0.5, 1], dir: [-1, 0.1, 0.2], curl: 0.5 },
        });
        // shaggy hide at his groin, a loop of seaweed on the rock under him
        s.detail(() => {
          strands(s, Array.from({ length: 18 }, (_, i) => add(f.pelvis, [0.05 + (i % 6) * 0.058, 0.12 - (i % 3) * 0.06, 0.22 + Math.floor(i / 6) * 0.04])), [0.1, -1, 0.05], 0.48, 0.027, [1, 0, 0]);
          for (const [x, r] of [[0.2, 0.05], [0.29, 0.035]]) s.tube(curve([[x + 0.02, 1.2, 1.9], [x - 0.12, 0.95, 2.1], [x - 0.08, 0.72, 2.14], [x + 0.1, 0.66, 2.16], [x + 0.2, 0.86, 2.14], [x + 0.14, 1.16, 1.98]], 22), r, { k: 0.01, bump: { size: 0.05, amp: 0.012 } });
        }, 0.028);

        // triton reeling back against the hull, one webbed hand on the planks, scaly belly running out into a fish tail
        const t = pose(s, { at: [1.2, 2.42, 0.5], up: [-0.42, 0.9, 0.1], front: [-0.1, 0.1, 1], scale: 1.75, look: [-0.05, 0.82, 0.55], cell: 0.036 }, {
          ...giant, beard: 'long', hair: 'long', twist: -8,
          footL: [1.98, 1.62, 1.02], kneeL: [0.8, 1, 0.6], footR: [1.35, 1.6, 0.8], kneeR: [0.2, 0.2, 1],
          handR: [0.08, 3.2, 0.92], elbowR: [0.1, -1, 0.6], palmR: { palm: [-0.3, 0, -1], dir: [-0.1, 1, 0.1], curl: 0.1, spread: 0.9 },
          handL: [0.82, 4.12, 0.1], elbowL: [1, 0.2, 0], palmL: { palm: [-0.5, 0, 1], dir: [0.1, 1, 0], curl: 0.3, spread: 0.8 },
        });
        s.detail(() => {
          const c = curve([[1.12, 2.45, 0.68], [1.25, 2.05, 0.98], [1.12, 1.62, 1.3], [1.2, 1.32, 1.5], [1.48, 1.26, 1.52], [1.74, 1.34, 1.4], [1.88, 1.18, 1.42]], 26);
          const r = c.map((_, i) => 0.3 - 0.0085 * i);
          s.tube(c, r, { k: 0.03 });
          plumage(s, c.slice(0, 24), r, 0.06, [0.3, 0.4, 1], 11, 4.2, { lift: 0.06, long: 1.0 });
          // tail fin: two flukes, rayed and turned down
          for (const [dx, dy, dz, L, w] of [[0.05, -1, 0.35, 0.72, 0.27], [0.8, -0.35, 0.3, 0.5, 0.22]]) leaf(s, [1.84, 1.3, 1.42], [dx, dy, dz], [-0.3, 0.2, 1], L, w, { curl: -0.5, lobes: 5, t: 0.06 });
          // fin fringes at hip, knee and heel
          for (const [p, d] of [[[1.02, 2.62, 0.78], [-0.3, -0.7, 0.7]], [[1.16, 2.7, 0.8], [0.3, -0.8, 0.6]], [[1.3, 2.66, 0.75], [0.7, -0.5, 0.6]], [t.kneeL, [0.9, 0.2, -0.2]], [t.footL, [0.9, -0.2, 0.2]]] as V3[][]) leaf(s, p, d, [0, 0.4, 1], 0.32, 0.12, { curl: 0.8, lobes: 3, t: 0.055 });
        }, 0.034);
        // bearded gills and ear fins, plumes of sea leaves behind his back
        s.detail(() => {
          const U = t.headUp, F = t.look, X = cross(U, F);
          for (const sx of [-1, 1]) for (const [q, L] of [[0.2, 0.36], [-0.5, 0.3]]) leaf(s, add(t.head, mul(X, sx * 0.15)), add(mul(X, sx * 0.7), add(mul(U, -0.5 + q), mul(F, -0.3))), F, L, 0.09, { curl: 0.6 });
          for (const [dx, dy, dz, L] of [[1, 0.35, 0.15, 0.85], [1, 0.12, 0.3, 0.8], [1, -0.12, 0.35, 0.7], [0.75, 0.7, 0.05, 0.7], [0.9, -0.4, 0.3, 0.55], [0.8, 0.45, 0.35, 0.66]]) leaf(s, [1.12, 2.95, 0.28], [dx, dy, dz], [-0.2, 0.7, 0.8], L, 0.11, { curl: 0.75 });
        }, 0.03);
      }, 0.05);
    },
  },
  // ------------------------------------------------------------------ Witwe-von-Sarepta-Brunnen
  {
    id: 'sarepta',
    name: 'Witwe-von-Sarepta-Brunnen',
    place: 'Savoysches Damenstift courtyard, Johannesgasse',
    artist: 'Franz Xaver Messerschmidt',
    year: '1770',
    about: 'The widow of Zarephath fills the vessels two boys hold out with oil, the miracle of Elisha told in the relief above. Two lead lions of 1769 guard it.',
    x: 272.5,
    z: 112.4,
    facing: 200,
    photo: 'sarepta',
    clear: 4,
    jets: [{ from: [0.0, 2.5, 0.88], v: [0.05, 0, 0.32], n: 7 }, { from: [-0.6, 0.98, 1.02], v: [0, 0, 0.2], n: 3 }],
    build: (s) => {
      const cr = '#e2cf9c';
      const wh = '#e4ddcc';
      const lead = '#575c5c';
      s.nearTris = 130000;
      // wall, socle, double pilasters with leafy capitals
      s.block([0, 2.62, -0.05], [5.4, 5.24, 0.1], cr);
      s.block([0, 0.42, 0.25], [5.2, 0.84, 0.5], wh);
      s.block([0, 0.87, 0.27], [5.3, 0.07, 0.56], wh);
      for (const q of [-1, 1]) for (const x of [1.78, 2.33]) {
        s.stack([{ w: 0.5, d: 0.3, h: 0.1 }, { w: 0.46, d: 0.27, h: 0.05 }, { w: 0.42, d: 0.24, h: 0.05 }].map((c) => ({ ...c, m: cr })), 0.9, q * x, 0.42);
        s.block([q * x, 2.62, 0.4], [0.36, 3.04, 0.2], cr);
        s.block([q * x, 4.16, 0.41], [0.4, 0.05, 0.24], cr);
        s.frustum([[q * x - 0.18, 0.3], [q * x + 0.18, 0.3], [q * x + 0.18, 0.5], [q * x - 0.18, 0.5]], [[q * x - 0.22, 0.3], [q * x + 0.22, 0.3], [q * x + 0.22, 0.54], [q * x - 0.22, 0.54]], 4.18, 4.5, cr);
        s.block([q * x, 4.53, 0.43], [0.5, 0.06, 0.28], cr);
        s.piece(() => {
          for (const [y0, h, n] of [[4.19, 0.13, 3], [4.28, 0.14, 4]]) for (let i = 0; i < n; i++) { const u = (i - (n - 1) / 2) * 0.125; s.tube([[q * x + u, y0, 0.51], [q * x + u, y0 + h * 0.7, 0.545], [q * x + u, y0 + h, 0.58], [q * x + u, y0 + h * 0.86, 0.595]], [0.045, 0.045, 0.03, 0.018], { m: cr, k: 0.006 }); }
          for (const e of [-1, 1]) { s.ring([q * x + e * 0.19, 4.44, 0.57], 0.032, 0.02, [e * 0.6, 0, 1], { m: cr, k: 0.006 }); s.tube([[q * x + e * 0.05, 4.36, 0.545], [q * x + e * 0.12, 4.46, 0.565], [q * x + e * 0.19, 4.475, 0.57]], 0.014, { m: cr, k: 0.005 }); }
          s.ball([q * x, 4.5, 0.58], 0.03, { m: cr, k: 0.006 });
        }, 0.0205);
      }
      // entablature with the inscription
      for (const [y, h, w, d] of [[4.62, 0.1, 5.2, 0.56], [4.7, 0.06, 5.26, 0.6], [4.87, 0.28, 5.2, 0.54], [5.04, 0.06, 5.3, 0.62], [5.1, 0.07, 5.42, 0.72], [5.18, 0.09, 5.6, 0.86]]) s.block([0, y, d / 2], [w, h, d], cr);
      letter(s, 'ELISEVS MACHET EINE WITWEN REICH AN ÖHL. IV. B. K. C. IV', [0, 4.87, 0.542], 0.13, -4.95, '#5a5446', { fat: 0.016 });
      // gable with incurved flanks and scrolls, the relief of Elisha and the widow
      const g: P2 = [[1.35, 5.23], [1.3, 5.4], [1.12, 5.46], [0.95, 5.6], [0.84, 5.8], [0.8, 6.02], [0.88, 6.1]];
      for (let i = 1; i < g.length; i++) s.frustum([[-g[i - 1][0], 0], [g[i - 1][0], 0], [g[i - 1][0], 0.36], [-g[i - 1][0], 0.36]], [[-g[i][0], 0], [g[i][0], 0], [g[i][0], 0.36], [-g[i][0], 0.36]], g[i - 1][1], g[i][1], cr);
      s.block([0, 6.14, 0.22], [1.95, 0.08, 0.44], cr);
      s.block([0, 6.2, 0.24], [2.06, 0.06, 0.5], cr);
      s.piece(() => { for (const q of [-1, 1]) { const p: V3[] = []; for (let i = 0; i <= 22; i++) { const a = (i / 22) * 11 + 1.6; const r = 0.03 + 0.11 * (i / 22); p.push([q * (1.3 + Math.cos(a) * r), 5.4 + Math.sin(a) * r, 0.37]); } s.tube(p, 0.024, { m: cr, k: 0.006 }); s.tube(spline([[q * 1.17, 5.47, 0.37], [q * 0.95, 5.58, 0.37], [q * 0.83, 5.8, 0.37], [q * 0.79, 6.06, 0.37]], 4), 0.03, { m: cr, k: 0.006 }); } }, 0.0205);
      s.at({ pos: [0, 5.76, 0.37], rx: 90 }, () => { const o: P2 = [[-0.68, -0.28], [0.68, -0.28], [0.72, -0.05], [0.98, 0.28], [-0.98, 0.28], [-0.72, -0.05]]; s.frustum(o, o, 0, 0.025, lead); });
      s.at({ pos: [0, 5.76, 0.385] }, () => s.piece(() => {
        const G = -0.26;
        s.tube([[-0.88, G + 0.01, 0.01], [-0.3, G + 0.02, 0.02], [0.4, G, 0.02], [0.88, G + 0.01, 0.01]], 0.025, { m: lead, k: 0.01 });
        mini(s, 0.08, G + 0.02, 0.5, -40, lead, { beard: 'long', hair: 'balding', pelvis: [0, 0.5, 0], footL: [0.1, 0.07, 0.4], footR: [-0.1, 0.07, 0.3], handR: [-0.3, 1.1, 0.4], handL: [0.16, 0.8, 0.36], head: { pitch: 10 } }, 0.02);
        mini(s, -0.24, G + 0.02, 0.48, 70, lead, { female: true, hat: 'hood', pelvis: [0, 0.46, 0], lean: 14, footL: [0.1, 0.07, -0.3], footR: [-0.1, 0.07, 0.1], kneeL: [0, -0.4, 1], handL: [0.1, 1.0, 0.44], handR: [-0.1, 0.94, 0.44], head: { pitch: -14 } }, 0.02);
        for (const [x, h] of [[-0.44, 0.13], [-0.56, 0.1], [0.42, 0.12]]) { s.ell([x, G + 0.03 + h * 0.5, 0.02], [h * 0.4, h * 0.5, 0.03], { m: lead, k: 0.006 }); s.limb([x, G + 0.03 + h, 0.02], [x, G + 0.05 + h, 0.02], h * 0.18, h * 0.26, { m: lead, k: 0.004 }); }
        for (let i = 0; i < 6; i++) s.limb([-0.8 + i * 0.075, G + 0.03, 0.0], [-0.72 + i * 0.06, 0.2, 0.0], 0.012, 0.012, { m: lead, k: 0.004 });
        s.tube([[0.66, G + 0.02, 0.01], [0.6, -0.05, 0.015], [0.56, 0.12, 0.012]], [0.025, 0.02, 0.012], { m: lead, k: 0.005 });
        for (let i = 0; i < 16; i++) { const a = i * 2.4; const r = 0.13 * Math.sqrt(i / 16); s.ell([0.54 + Math.cos(a) * r, 0.14 + Math.sin(a) * r * 0.6, 0.012], [0.032, 0.018, 0.016], { m: lead, k: 0.004, rz: a * 57 }); }
      }, 0.0145));
      // niche in dark lead with a rolled frame, crowned cartouche and garlands
      const [R, Y, Z] = [0.84, 3.3, 0.4];
      for (const q of [-1, 1]) s.block([q * 1.2, 2.73, 0.2], [0.72, 3.66, 0.4], cr);
      s.block([0, 4.36, 0.2], [1.7, 0.4, 0.4], cr);
      for (let i = 0; i < 10; i++) { const w = R * Math.sqrt(1 - ((i + 0.5) / 10) ** 2); for (const q of [-1, 1]) s.block([(q * (w + R + 0.01)) / 2, Y + ((i + 0.5) / 10) * R, 0.2], [R + 0.01 - w, R / 10 + 0.002, 0.4], cr); }
      const bay = (r: number, d: number): P2 => Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * Math.PI; return [Math.cos(a) * r, Z - 0.02 - Math.sin(a) * d]; });
      for (let i = 0; i < 12; i++) { const [a, b] = [bay(R, 0.36), bay(R + 0.05, 0.42)]; s.frustum([a[i], a[i + 1], b[i + 1], b[i]], [a[i], a[i + 1], b[i + 1], b[i]], 0.9, Y, lead); }
      for (let k = 0; k < 9; k++) {
        const c = (q: number) => Math.cos(((q / 9) * Math.PI) / 2);
        const h = (q: number) => Y + Math.sin(((q / 9) * Math.PI) / 2) * R;
        const [a, b, a1, b1] = [bay(R * c(k), 0.36 * c(k)), bay(R * c(k) + 0.05, 0.36 * c(k) + 0.06), bay(R * c(k + 1), 0.36 * c(k + 1)), bay(R * c(k + 1) + 0.05, 0.36 * c(k + 1) + 0.06)];
        for (let i = 0; i < 12; i++) s.frustum([a[i], a[i + 1], b[i + 1], b[i]], [a1[i], a1[i + 1], b1[i + 1], b1[i]], h(k), h(k + 1), lead);
      }
      s.piece(() => {
        const arch = (r: number, z: number, t: number) => s.tube([[r, 0.92, z], [r, 2.0, z], [r, 3.3, z], ...Array.from({ length: 13 }, (_, i): V3 => { const a = (i / 12) * Math.PI; return [Math.cos(a) * r, 3.3 + Math.sin(a) * r, z]; }), [-r, 2.0, z], [-r, 0.92, z]], t, { m: lead, k: 0.01 });
        arch(0.9, 0.42, 0.07);
        arch(0.81, 0.4, 0.035);
      }, 0.03);
      s.piece(() => {
        const o = { m: lead, k: 0.012 };
        s.ell([0, 4.3, 0.46], [0.2, 0.22, 0.05], o);
        s.ell([0, 4.29, 0.5], [0.14, 0.155, 0.03], { m: 'gold', k: 0.004 });
        for (const q of [-1, 1]) {
          s.tube(spline([[q * 0.05, 4.08, 0.48], [q * 0.2, 4.1, 0.49], [q * 0.27, 4.26, 0.48], [q * 0.2, 4.42, 0.49], [q * 0.3, 4.5, 0.47]], 4), 0.036, o);
          s.ring([q * 0.3, 4.2, 0.47], 0.05, 0.025, [0, 0, 1], o);
          // garland over a peg, its tail of leaves hanging
          for (let i = 0; i < 26; i++) {
            const u = i / 25;
            const p: V3 = u < 0.62 ? [q * (0.32 + (u / 0.62) * 0.68), 4.27 - 0.13 * Math.sin((u / 0.62) * Math.PI) - (u / 0.62) * 0.04, 0.46] : [q * 1.0, 4.23 - ((u - 0.62) / 0.38) * 0.44, 0.46];
            for (const e of [-1, 1]) s.ell(add(p, [e * 0.02, e * 0.012, 0.015]), [0.03, 0.022, 0.024], { ...o, k: 0.004, rz: e * 40 });
          }
          s.ball([q * 1.0, 4.27, 0.46], 0.045, o);
        }
        for (let i = -2; i <= 2; i++) { s.tube([[i * 0.035, 4.5, 0.47], [i * 0.06, 4.57, 0.48], [i * 0.028, 4.63, 0.47]], 0.017, { ...o, k: 0.004 }); }
        s.tube([[-0.09, 4.495, 0.48], [0, 4.485, 0.5], [0.09, 4.495, 0.48]], 0.022, o);
        s.ball([0, 4.66, 0.47], 0.026, o);
      }, 0.0185);
      // sill, bell-shaped pedestal, urns
      s.block([0, 0.99, 0.64], [2.3, 0.16, 0.76], wh);
      s.stack([[1.0, 1.0, 0.05], [0.94, 0.86, 0.05], [0.86, 0.72, 0.09], [0.72, 0.62, 0.1], [0.62, 0.56, 0.12], [0.6, 0.6, 0.04]].map(([w, w2, h]) => ({ w, w2, d: w * 0.76, d2: w2 * 0.76, h, m: lead })), 1.07, 0, 0.62);
      const urn = (x: number, y: number, z: number, k: number) => s.at({ pos: [x, y, z], scale: k }, () => {
        s.lathe([[0.13, 0], [0.13, 0.03], [0.1, 0.05], [0.055, 0.1], [0.05, 0.14], [0.075, 0.17], [0.13, 0.22], [0.155, 0.27], [0.14, 0.3], [0.125, 0.33], [0.12, 0.42], [0.135, 0.5], [0.185, 0.54], [0.185, 0.565], [0.15, 0.58], [0.12, 0.61], [0.06, 0.64], [0.045, 0.67], [0.06, 0.7], [0.045, 0.74], [0.015, 0.77], [0, 0.775]], lead, 20);
        for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.283; s.block([Math.sin(a) * 0.135, 0.245, Math.cos(a) * 0.135], [0.03, 0.09, 0.03], lead, { ry: (a * 180) / Math.PI, rx: 40 }); }
        s.piece(() => { for (const q of [-1, 1]) s.tube(spline([[q * 0.13, 0.33, 0], [q * 0.21, 0.36, 0], [q * 0.2, 0.46, 0], [q * 0.25, 0.53, 0], [q * 0.2, 0.555, 0]], 3), 0.02, { m: lead, k: 0.005 }); }, 0.0165);
      });
      urn(-0.6, 1.07, 0.66, 0.92);
      urn(1.0, 1.07, 0.6, 0.92);
      s.stack([{ w: 0.3, h: 0.5, m: lead }], 1.07, 0.5, 0.48);
      urn(0.5, 1.57, 0.48, 0.94);
      s.tone = lead;
      // the widow bends to her right and pours from a ribbed jug
      s.at({ pos: [0, 1.5, 0.6], scale: 1.06 }, () => s.piece(() => {
        const j = human(s, { female: true, dress: 'gown', hem: 0.02, hair: 'bun', headScale: 1.05, side: -11, lean: 9, twist: -8, pelvis: [0.05, 0.95, -0.02], head: { yaw: -6, pitch: 26, tilt: -6 },
          footL: [0.09, 0.07, -0.04], footR: [-0.05, 0.07, 0.13], kneeR: [0.1, 0, 1], handR: [-0.34, 1.12, 0.12], elbowR: [-1, 0.25, -0.2], palmR: { palm: [0.6, -0.7, 0.3], dir: [0.5, -0.2, 1], curl: 0.7 },
          handL: [0.06, 0.92, 0.33], elbowL: [1, -0.4, 0], palmL: { palm: [-0.6, 0.6, 0], dir: [-0.8, -0.2, 0.4], curl: 0.6 } });
        const T = torso(j);
        const H = headAt(j);
        // skirt drawn back over the free leg
        cloth(s, [
          hoop([0, 0, 0], 0.15, 0.13).map((q) => T(q[0], 0.14, q[2])),
          hoop(add(j.pelvis, [0, -0.08, 0]), 0.2, 0.175),
          hoop([0.03, 0.5, 0.04], 0.2, 0.19),
          hoop([0.02, 0.02, 0.03], 0.24, 0.22),
        ], { closed: true, folds: 14, amp: 0.046, top: 0.4, seed: 6, drift: 1.6 });
        // fringed cloth tied round the hips, its ends flying at both sides
        cloth(s, [
          hoop([0, 0, 0], 0.165, 0.14, -100, 100).map((q) => T(q[0], 0.13 - Math.abs(q[0]) * 0.1, q[2])),
          hoop(j.pelvis, 0.225, 0.2, -105, 105).map((q) => add(q, [0, -0.06 - Math.cos((q[0] / 0.225) * 3) * 0.03, 0])),
          hoop(add(j.pelvis, [0, -0.2, 0]), 0.25, 0.235, -110, 110),
          hoop(add(j.pelvis, [0, -0.36, 0]), 0.27, 0.25, -112, 112).map((q) => add(q, [0, -Math.abs(q[0]) * 0.7 + 0.1, 0])),
        ], { folds: 11, amp: 0.044, top: 0.7, seed: 3, hem: 0.05, drift: -1 });
        for (const [S_, E] of [[j.shoulderL, j.elbowL], [j.shoulderR, j.elbowR]]) around(s, [lerp(S_, E, -0.22), lerp(S_, E, 0.08), lerp(S_, E, 0.4), lerp(S_, E, 0.72)], [0.05, 0.076, 0.07, 0.062], { folds: 6, amp: 0.012, thick: 0.026 });
        s.detail(() => {
          // neckline, bow and lacing of the bodice; band round her hair
          for (const q of [-1, 1]) s.tube([T(q * 0.13, 0.55, 0.03), T(q * 0.09, 0.47, 0.105), T(0, 0.42, 0.135)], 0.017, { k: 0.006 });
          for (const q of [-1, 1]) s.tube([T(0, 0.4, 0.145), T(q * 0.045, 0.42, 0.15), T(q * 0.05, 0.38, 0.15), T(0, 0.395, 0.15)], 0.0125, { k: 0.004 });
          for (let i = 0; i < 4; i++) for (const q of [-1, 1]) s.limb(T(q * 0.028, 0.22 + i * 0.04, 0.135 + i * 0.004), T(-q * 0.028, 0.25 + i * 0.04, 0.137 + i * 0.004), 0.0095, 0.0095, { k: 0.003 });
          s.tube(hoop([0, 0, 0], 0.087, 0.104, 0, 359, 20).map((q) => H(q[0], 0.09 - q[2] * 0.18, q[2] - 0.012)), 0.0125, { k: 0.004 });
        }, 0.0125, 0.7);
        // jug: belly on her hip, neck sloping down to the front
        s.detail(() => {
          const c: V3 = [-0.22, 1.01, 0.2];
          const d = norm([0.62, -0.48, 0.62] as V3);
          const u = norm(cross(d, [0, 1, 0]));
          const v = cross(u, d);
          const at = (t: number, r: number, a: number): V3 => add(add(c, mul(d, t)), add(mul(u, Math.cos(a) * r), mul(v, Math.sin(a) * r)));
          s.limb(at(-0.06, 0, 0), at(0.05, 0, 0), 0.122, 0.12, { k: 0.02 });
          for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.283; s.tube([at(-0.15, 0.05, a), at(-0.07, 0.105, a), at(0.03, 0.115, a), at(0.12, 0.07, a), at(0.17, 0.05, a)], [0.01, 0.014, 0.0145, 0.01, 0.008], { k: 0.008 }); }
          s.limb(at(0.1, 0, 0), at(0.2, 0, 0), 0.06, 0.045, { k: 0.012 });
          s.limb(at(0.2, 0, 0), at(0.25, 0, 0), 0.046, 0.075, { k: 0.008 });
          s.limb(at(0.22, 0, 0), at(0.32, 0, 0), 0.034, 0.062, { k: 0.003, cut: true });
          s.limb(at(-0.15, 0, 0), at(-0.2, 0, 0), 0.05, 0.065, { k: 0.01 });
          s.tube(spline([at(-0.1, 0.1, 1.9), at(-0.02, 0.19, 1.8), at(0.1, 0.17, 1.7), at(0.17, 0.05, 1.6)], 4), 0.017, { k: 0.006 });
        }, 0.0145, 0.8);
      }, 0.0205));
      // the boys: one sits on the edge with a leg hanging, one steps up from behind, each with his arms round a vase
      s.at({ pos: [-0.96, 1.07, 0.78], ry: 58, scale: 0.8 }, () => s.piece(() => {
        const b = human(s, { child: true, dress: 'nude', hair: 'curly', pelvis: [0, 0.13, 0], lean: 14, side: 6, head: { yaw: 12, pitch: -26 }, footR: [-0.14, -0.26, 0.06], kneeR: [-0.4, 0.3, 1], footL: [0.2, 0.06, 0.12], kneeL: [1, 0.1, 0.6],
          handL: [0.18, 0.42, 0.36], elbowL: [1, -0.4, 0], palmL: { palm: [-1, 0, 0], dir: [0, 0.2, 1], curl: 0.4 }, handR: [-0.1, 0.3, 0.38], elbowR: [-1, -0.4, 0], palmR: { palm: [1, 0, 0], dir: [0, 0, 1], curl: 0.4 } });
        cloth(s, [hoop([0, 0, 0], 0.11, 0.1, -120, 120).map((q) => add(b.pelvis, [q[0], 0.09, q[2]])), hoop([0, 0, 0], 0.15, 0.15, -120, 120).map((q) => add(b.pelvis, [q[0], 0.02, q[2]])), hoop([0, 0, 0], 0.17, 0.19, -110, 110).map((q) => add(b.pelvis, [q[0], -0.05, q[2]]))], { folds: 6, amp: 0.022, seed: 3 });
      }, 0.0175));
      s.at({ pos: [0.74, 1.05, 0.74], ry: -38, scale: 0.8 }, () => s.piece(() => {
        const b = human(s, { child: true, dress: 'nude', hair: 'short', pelvis: [-0.02, 0.5, 0], lean: 4, side: -6, twist: -14, head: { yaw: 30, pitch: 4, tilt: -8 }, footL: [0.24, 0.06, -0.1], footR: [-0.16, 0.06, 0.16], kneeL: [0.8, 0, 1], kneeR: [-0.3, 0, 1],
          handR: [-0.16, 0.92, 0.2], elbowR: [-1, 0, 0.2], palmR: { palm: [0.4, 0, -1], dir: [0.2, 1, 0], curl: 0.4 }, handL: [-0.02, 0.86, 0.24], elbowL: [1, 0.1, 0.4], palmL: { palm: [-0.2, 0, -1], dir: [-1, 0.3, 0], curl: 0.4 } });
        hipCloth(s, add(b.pelvis, [0, -0.01, 0.005]), 0.135, 0.2, -0.4, 5);
      }, 0.0175));
      // half-oval basin on two curved steps
      const oval = (a: number, b: number): P2 => Array.from({ length: 21 }, (_, i) => { const t = Math.PI * (i / 20); return [-Math.cos(t) * a, 0.5 + Math.sin(t) * b]; });
      const inner = oval(1.5, 1.2);
      const wall = (a: number, b: number, y0: number, y1: number) => { const [p, q] = [oval(a, a - 0.28), oval(b, b - 0.28)]; for (let i = 0; i < 20; i++) s.frustum([inner[i], inner[i + 1], p[i + 1], p[i]], [inner[i], inner[i + 1], q[i + 1], q[i]], y0, y1, wh); };
      s.frustum(oval(2.15, 1.84), oval(2.15, 1.84), 0, 0.12, wh);
      s.frustum(oval(1.93, 1.64), oval(1.93, 1.64), 0.12, 0.24, wh);
      for (const [a, b, y0, y1] of [[1.72, 1.72, 0.24, 0.32], [1.7, 1.63, 0.32, 0.38], [1.63, 1.72, 0.38, 0.72], [1.72, 1.7, 0.72, 0.84], [1.7, 1.78, 0.84, 0.88], [1.82, 1.84, 0.88, 0.94], [1.84, 1.78, 0.94, 0.99]]) wall(a, b, y0, y1);
      s.water(inner, 0.86);
      // lions lying on their blocks, heads turned to the visitor
      for (const q of [-1, 1]) {
        s.stack([{ w: 1.62, d: 1.0, h: 0.1, m: wh }, { w: 1.54, d: 0.92, h: 0.76, m: wh }], 0, q * 3.5, 0.7);
        s.at({ pos: [q * 3.4, 0.85, 0.66], ry: q * 62, scale: 0.72 }, () => {
          const l = lion(s, { pose: 'lie', female: true, turn: -q * 26 });
          s.at({ pos: add(l.head, [-q * 0.04, -0.02, 0.05]), ry: -q * 26 }, () => {
            lionHead(s, 0.21, lead);
            s.piece(() => { for (let i = 0; i < 26; i++) { const a = -2.3 + (i / 25) * 4.6; const r = i % 2; s.tube(spline([[Math.sin(a) * 0.17, -0.02 - r * 0.1, -0.12 + Math.cos(a) * 0.1], [Math.sin(a) * 0.27, -0.12 - r * 0.12, -0.12 + Math.cos(a) * 0.17], [Math.sin(a) * 0.25, -0.26 - r * 0.12, -0.14 + Math.cos(a) * 0.17], [Math.sin(a) * 0.2, -0.36 - r * 0.12, -0.16 + Math.cos(a) * 0.14]], 2), [0.05, 0.058, 0.058, 0.052, 0.044, 0.03, 0.014], { k: 0.01 }); } }, 0.03);
          });
        });
      }
    },
  },
  // ------------------------------------------------------------------ Isterbrunnen
  {
    id: 'ister',
    name: 'Isterbrunnen',
    place: 'Palais Niederösterreich (old Landhaus), courtyard',
    artist: 'Joseph Klieber',
    year: '1846',
    about: 'Ister, the Danube, reclines on a dolphin among reeds while a boy at his feet tips the water jug that feeds the trough.',
    x: -390.6,
    z: -434.2,
    facing: 151,
    photo: 'ister',
    clear: 3,
    jets: [{ from: [-0.03, 2.22, 0.32], v: [0, 0.0, 0.55], n: 6 }],
    build: (s) => {
      const st = '#dcd5c5';
      const gr = '#bdb6a7';
      s.nearTris = 85000;
      // trough on a moulded base, thick rounded rim
      const z0 = 0.18;
      const y = s.stack([{ w: 2.5, d: 1.34, h: 0.17, m: gr }, { w: 2.46, d: 1.3, w2: 2.38, d2: 1.22, h: 0.06, m: gr }, { w: 2.34, d: 1.18, h: 0.72, m: gr }, { w: 2.38, d: 1.22, h: 0.04, m: gr }, { w: 2.44, d: 1.28, h: 0.06, m: gr }], 0, 0, z0);
      const rect = (w: number, d: number): P2 => [[-w, z0 - d], [w, z0 - d], [w, z0 + d], [-w, z0 + d]];
      const prof: P2 = [[1.27, y], [1.36, y + 0.03], [1.4, y + 0.09], [1.405, y + 0.16], [1.37, y + 0.23], [1.3, y + 0.28], [1.2, y + 0.3]];
      const inner = rect(1.08, 0.5);
      for (let q = 1; q < prof.length; q++) for (let i = 0; i < 4; i++) {
        const k = (i + 1) % 4;
        const [a, b] = [rect(prof[q - 1][0], prof[q - 1][0] - 0.58), rect(prof[q][0], prof[q][0] - 0.58)];
        s.frustum([inner[i], inner[k], a[k], a[i]], [inner[i], inner[k], b[k], b[i]], prof[q - 1][1], prof[q][1], gr);
      }
      s.water(inner, y + 0.2);
      const top = s.stack([{ w: 2.04, d: 0.76, h: 0.52, m: gr }, { w: 1.98, d: 0.7, h: 0.15, m: gr }], y, 0, -0.08);
      s.tone = st;
      s.at({ pos: [0, top, -0.08] }, () => {
        s.piece(() => {
          // leafy ground
          s.slab([0, 0.08, 0], [1.94, 0.17, 0.62], 0.07);
          s.limb([-0.8, 0.12, 0], [0.7, 0.14, 0], 0.12, 0.13, { k: 0.06 });
          let q = 5;
          const rnd = () => ((q = (q * 9301 + 49297) % 233280) / 233280);
          for (let i = 0; i < 84; i++) {
            const x = -0.94 + (i / 83) * 1.88;
            const r = i % 3;
            const c: V3 = [x, 0.05 + r * 0.05 + rnd() * 0.02, [0.31, 0.31, 0.27][r] + rnd() * 0.02];
            const a = (rnd() - 0.5) * 2.8 - 1.57;
            const d: V3 = [Math.cos(a) * 0.07, Math.sin(a) * 0.055, 0.016];
            s.tube([sub(c, d), c, add(c, d)], [0.012, 0.034, 0.005], { k: 0.003, squash: [[0, 0.25, 1], 0.4] });
          }
          // sheaf of reed blades spilling over the edge, others standing behind the dolphin
          for (let i = 0; i < 15; i++) { const u = (i - 7) / 7; s.tube(spline([[-0.03 + u * 0.05, 0.25, 0.14], [-0.03 + u * 0.16, 0.22, 0.29], [-0.03 + u * 0.3, 0.06 + Math.abs(u) * 0.05, 0.345]], 3), [0.012, 0.018, 0.02, 0.02, 0.018, 0.013, 0.006], { k: 0.003 }); }
          for (let i = 0; i < 9; i++) { const u = (i - 4) / 4; s.tube(spline([[0.86 + u * 0.03, 0.15, -0.02 + (i % 3) * 0.05], [0.88 + u * 0.05, 0.36, -0.03 + (i % 3) * 0.05], [0.89 + u * 0.09, 0.52 + (i % 3) * 0.05, -0.02 + (i % 3) * 0.04]], 3), [0.022, 0.028, 0.03, 0.03, 0.026, 0.018, 0.006], { k: 0.004 }); }
          // small beast's head at the foot of the bank
          s.ell([-0.92, 0.12, 0.14], [0.075, 0.07, 0.08], { k: 0.02 });
          s.ell([-0.98, 0.09, 0.19], [0.045, 0.035, 0.045], { k: 0.015 });
          for (const e of [-1, 1]) s.limb([-0.9 + e * 0.045, 0.17, 0.14 - e * 0.03], [-0.89 + e * 0.07, 0.21, 0.12 - e * 0.03], 0.02, 0.01, { k: 0.006 });
        }, 0.0165);
        // dolphin: broad head under the god's left hand, body round behind him, tail fan at his shoulder
        s.piece(() => {
          s.tube(spline([[0.5, 0.29, 0.16], [0.66, 0.31, 0.1], [0.8, 0.32, -0.04], [0.8, 0.45, -0.2], [0.7, 0.68, -0.25]], 4), [0.12, 0.135, 0.145, 0.15, 0.15, 0.148, 0.145, 0.14, 0.13, 0.12, 0.11, 0.1, 0.09, 0.075, 0.065, 0.055, 0.045], { k: 0.02 });
          for (const [dy, r] of [[0.0, 0.042], [-0.075, 0.034]]) s.tube([[0.46, 0.27 + dy, 0.21], [0.36, 0.25 + dy * 1.4, 0.23], [0.29, 0.255 + dy * 1.9, 0.22]], [r * 1.7, r * 1.35, r * 1.05], { k: 0.015 });
          for (const y_ of [0.29, 0.155]) for (let i = 0; i <= 8; i++) { const a = (i / 8) * Math.PI - 0.3; s.ball([0.36 - Math.sin(a) * 0.075, y_ - (y_ > 0.2 ? 0.02 : -0.02), 0.23 + Math.cos(a) * 0.055], 0.02, { k: 0.01 }); }
          s.ell([0.52, 0.34, 0.275], [0.035, 0.028, 0.02], { k: 0.008 });
          s.ball([0.52, 0.34, 0.292], 0.016, { k: 0.002, cut: true });
          s.tube([[0.44, 0.4, 0.23], [0.52, 0.42, 0.25], [0.6, 0.38, 0.24]], 0.02, { k: 0.01 });
          for (let i = 0; i < 6; i++) s.tube([[0.58, 0.24, 0.24], [0.62 + i * 0.02, 0.18 - i * 0.004, 0.3], [0.62 + i * 0.045, 0.09 + i * 0.012, 0.31]], [0.018, 0.022, 0.008], { k: 0.005 });
          for (let i = 0; i < 7; i++) { const u = (i - 3) / 3; s.tube([[0.7, 0.66, -0.25], [0.69 + u * 0.08, 0.82, -0.27], [0.69 + u * 0.14, 0.95 - Math.abs(u) * 0.05, -0.25]], [0.03, 0.03, 0.022], { k: 0.008 }); }
        }, 0.0165);
        // Ister, his right arm on the jar, his left on the dolphin
        const ry = -74;
        const o: V3 = [0.3, 0.18, 0.0];
        const [sn, cs] = [Math.sin((ry * Math.PI) / 180), Math.cos((ry * Math.PI) / 180)];
        const W = (x: number, yy: number, z: number): V3 => { const [dx, dz] = [x - o[0], z - o[2]]; return [dx * cs - dz * sn, yy - o[1], dx * sn + dz * cs]; };
        s.at({ pos: o, ry }, () => s.piece(() => {
          const j = human(s, { dress: 'nude', muscle: 1.1, age: 0.6, girth: 1.05, headScale: 1.03, beard: 'long', hair: 'long', locks: { ends: -0.14, wave: 0.016, vol: 1.2 }, traits: { long: 1.05 }, pelvis: [0, 0.15, 0], lean: -14, twist: 42, side: 2, head: { yaw: -26, pitch: 6 },
            footR: W(-0.68, 0.25, 0.0), kneeR: [0.0, 1, 0], footL: W(-0.42, 0.24, 0.2), kneeL: [1, 0.55, 0.2], toes: 5,
            handR: W(-0.02, 0.76, 0.0), elbowR: [-1, 0.2, -0.3], palmR: { palm: [0, -1, 0.2], dir: [-0.3, -0.25, 1], curl: 0.35, spread: 0.3 },
            handL: W(0.47, 0.44, 0.2), elbowL: [0.6, -0.3, -1], palmL: { palm: [0, -1, 0], dir: [0.4, -0.3, 1], curl: 0.4, spread: 0.3 } });
          const H = headAt(j);
          s.detail(() => {
            // wreath of long reed leaves
            for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.283; const e = a + (i % 2 ? 0.55 : 0.42); const c = (b: number, r: number, h: number) => H(Math.sin(b) * (0.092 + r), 0.075 + h, Math.cos(b) * (0.11 + r) - 0.015); s.tube([c(a, 0, 0), c((a + e) / 2, 0.012, 0.02 * ((i % 3) - 0.8)), c(e, 0.026, 0.035 * ((i % 3) - 0.8))], [0.012, 0.02, 0.005], { k: 0.003 }); }
          }, 0.0125, 0.7);
          // reeds across his lap
          s.detail(() => { for (let i = 0; i < 9; i++) { const u = i / 8; s.tube(spline([add(j.pelvis, [-0.14 + u * 0.05, 0.11 - u * 0.03, 0.02]), add(j.pelvis, [-0.03 + u * 0.03, 0.17 - u * 0.05, 0.1 + u * 0.05]), add(j.pelvis, [0.1 + u * 0.02, 0.1 - u * 0.05, 0.12 + u * 0.14])], 3), [0.01, 0.017, 0.02, 0.02, 0.019, 0.013, 0.005], { k: 0.004 }); } }, 0.0145, 0.8);
        }, 0.0205));
        // round jar, its mouth to the front
        s.piece(() => {
          const c: V3 = [-0.06, 0.57, 0.05];
          const d = norm([0.12, -0.02, 1] as V3);
          const p = (t: number) => add(c, mul(d, t));
          s.ell(c, [0.182, 0.182, 0.19], { k: 0.01, ry: 7 });
          s.limb(p(0.15), p(0.2), 0.075, 0.055, { k: 0.02 });
          s.ring(p(0.215), 0.056, 0.024, d, { k: 0.008 });
          s.drum(p(0.17), p(0.27), 0.034, { k: 0.002, cut: true });
          for (const t of [0.05, 0.085]) s.ring(p(t), 0.175 - t * 0.14, 0.008, d, { k: 0.004 });
        }, 0.0135);
        // the boy stretched along the god's legs, arms round the jar
        s.at({ pos: [-0.5, 0.1, 0.03], ry: 66, scale: 0.72 }, () => s.piece(() => {
          const b = human(s, { child: true, dress: 'nude', hair: 'short', girth: 1.18, headScale: 1.14, traits: { hollow: -1, jaw: 0.85, nose: 0.8 }, pelvis: [0, 0.5, 0], lean: 42, side: -4, twist: -14, head: { yaw: -30, pitch: -14, tilt: -6 }, footL: [0.1, 0.24, -0.56], footR: [-0.1, 0.2, -0.5], kneeL: [0.3, -0.6, 1], kneeR: [-0.3, -0.6, 1],
            handR: [-0.03, 0.52, 0.56], elbowR: [-0.8, -0.8, 0], palmR: { palm: [0.5, 0.7, 0], dir: [0.5, 0, 1], curl: 0.4 }, handL: [0.33, 0.86, 0.36], elbowL: [1, 0, 0.2], palmL: { palm: [-0.8, -0.2, 0.2], dir: [-0.1, 0.1, 1], curl: 0.4 } });
          const T = torso(b);
          // short cloak blown out behind
          cloth(s, [
            [T(0.05, 0.34, -0.03), T(0.02, 0.35, -0.06), T(-0.02, 0.35, -0.06), T(-0.05, 0.34, -0.03)],
            [T(0.08, 0.27, -0.12), T(0.03, 0.29, -0.14), T(-0.02, 0.28, -0.13), T(-0.07, 0.26, -0.12)],
            [T(0.1, 0.13, -0.2), T(0.04, 0.17, -0.23), T(-0.03, 0.15, -0.21), T(-0.08, 0.12, -0.2)],
            [T(0.1, -0.05, -0.25), T(0.05, 0.0, -0.3), T(-0.02, -0.03, -0.27), T(-0.08, -0.05, -0.25)],
          ], { folds: 3, amp: 0.034, top: 0.4, seed: 4, hem: 0.05, clear: false });
          s.detail(() => s.tube([T(0.08, 0.33, 0.04), T(0, 0.29, 0.1), T(-0.08, 0.33, 0.04)], 0.014, { k: 0.006 }), 0.0165, 0.8);
        }, 0.0165));
      });
    },
  },
  // ------------------------------------------------------------------ Tuchmacherbrunnen
  {
    id: 'tuchmacher',
    name: 'Tuchmacherbrunnen',
    place: 'Tuchlauben',
    artist: 'Oskar Thiede',
    year: '1928',
    about: 'A bearded cloth-maker cuts a length from his bolt with big shears, recalling the drapers who gave the Tuchlauben its name. Four little fish heads spout into the bowl below.',
    // Centre of the surveyed octagon, FMZKGEWOGD 4003635165.
    x: 37.21,
    z: -453.38,
    facing: 30,
    photo: 'tuchmacher',
    clear: 3,
    jets: [45, 135, 225, 315].map((a) => { const r = (a * Math.PI) / 180; return { from: [Math.sin(r) * 0.45, 2.16, Math.cos(r) * 0.45] as V3, v: [Math.sin(r) * 0.5, 0.05, Math.cos(r) * 0.5] as V3, n: 5 }; }),
    build: (s) => {
      const st = '#a09a8c';
      const br = '#50716a';
      s.nearTris = 70000;
      s.stack([{ r: 1.98, n: 8, h: 0.24, m: st }, { r: 1.56, n: 8, h: 0.22, m: st }, { r: 0.69, n: 8, h: 0.27, m: st }]);
      // clustered pier
      s.lathe([[0.5, 0.73], [0.5, 1.2], [0, 1.2]], st, 16);
      for (let i = 0; i < 16; i++) { const a = ((i + 0.5) / 16) * Math.PI * 2; s.lathe([[0.115, 0.73], [0.115, 1.18], [0, 1.18]], st, 10, Math.sin(a) * 0.49, Math.cos(a) * 0.49); }
      // flaring octagonal bowl with its iron band and hooks
      const bowl = (r: number) => ngon(r / Math.cos(Math.PI / 8), 8, 0.5);
      s.frustum(bowl(0.68), bowl(1.1), 1.15, 1.78, st);
      band(s, bowl(0.98), bowl(1.13), 1.78, 1.86, st);
      band(s, bowl(1.12), bowl(1.15), 1.81, 1.85, 'bronzeDark');
      for (let i = 0; i < 8; i++) for (const x of [-0.3, 0.3]) s.at({ ry: i * 45 }, () => { s.block([x, 1.77, 1.13], [0.035, 0.14, 0.02], 'bronzeDark', { rx: 20 }); s.block([x, 1.72, 1.15], [0.03, 0.025, 0.1], 'bronzeDark'); });
      s.water(bowl(1.0), 1.81);
      // octagonal die, the bronze shield in front, a spout on each oblique side
      s.frustum(bowl(0.33), bowl(0.39), 1.78, 2.5, st);
      s.frustum(bowl(0.39), bowl(0.32), 2.5, 2.6, st);
      s.at({ pos: [0, 2.22, 0.36], rx: 94 }, () => {
        // outline x, -y seen from the front
        const o: P2 = [[-0.12, -0.27], [0.12, -0.27], [0.15, -0.24], [0.15, 0.06], [0.09, 0.3], [-0.09, 0.3], [-0.15, 0.06], [-0.15, -0.24]];
        s.frustum(o, o, 0, 0.025, 'bronzeDark');
        s.frustum(o.map(([x, y]) => [x * 0.93, y * 0.95]), o.map(([x, y]) => [x * 0.93, y * 0.95]), 0.025, 0.032, br);
      });
      s.at({ pos: [0, 2.22, 0.39], rx: 4 }, () => inscribe(s, [['Von 1456 bis Ende', 0.0165, 0.2, -0.155], ['des 18. Jahrhunderts', 0.0165, 0.155, -0.185], ['stand hier der', 0.0165, 0.11, -0.21], ['„Schöne', 0.036, 0.0, -0.24], ['Brunnen“', 0.036, -0.07, -0.25]], 0.004, '#9cc4b4', { face: 'antiqua', depth: 0.003 }));
      for (let i = 0; i < 4; i++) s.at({ ry: 45 + i * 90 }, () => s.at({ pos: [0, 2.17, 0.355] }, () => s.piece(() => {
        s.limb([0, 0, -0.02], [0, -0.005, 0.07], 0.045, 0.038, { m: br, k: 0.008 });
        s.ell([0, 0.018, 0.08], [0.036, 0.018, 0.042], { m: br, k: 0.006 });
        s.ell([0, -0.022, 0.075], [0.03, 0.014, 0.036], { m: br, k: 0.006 });
        s.ell([0, -0.002, 0.12], [0.022, 0.01, 0.03], { m: br, k: 0.002, cut: true });
        for (const q of [-1, 1]) { s.ball([q * 0.036, 0.022, 0.05], 0.0125, { m: br, k: 0.002 }); s.sheet([[[q * 0.035, 0.01, 0.0], [q * 0.085, 0.045, -0.01]], [[q * 0.035, -0.02, 0.0], [q * 0.08, -0.035, -0.01]]], 0.014, { m: br, k: 0.004 }); }
      }, 0.0085)));
      // the cloth-maker
      s.tone = br;
      s.at({ pos: [0, 2.59, 0], scale: 0.94 }, () => s.piece(() => {
        s.slab([0, 0.035, 0.03], [0.62, 0.07, 0.58], 0.012);
        s.at({ pos: [0, 0.055, 0] }, () => {
          const j = human(s, { dress: 'trousers', hair: 'cropped', beard: 'full', girth: 1.2, headScale: 1.02, traits: { brow: 1.2, jaw: 1.1 }, head: { pitch: 12, yaw: 10 }, side: -2, twist: 6, pelvis: [0.0, 0.94, 0],
            footL: [0.2, 0.08, 0.1], footR: [-0.2, 0.08, -0.04], kneeL: [0.15, 0, 1], kneeR: [-0.2, 0, 1], toes: 18, handR: [-0.21, 1.0, 0.26], elbowR: [-1, 0.1, -0.35], holdR: [0.95, 0, 0.3], gripRadius: 0.022,
            handL: [0.43, 1.07, 0.34], elbowL: [1, 0.2, -0.4], fistL: true });
          const T = torso(j);
          // tight shirt: short skirt, button band, collar, turned-back cuffs
          cloth(s, [
            hoop([0, 0, 0], 0.172, 0.15).map((q) => T(q[0], 0.1, q[2])),
            hoop([0, 0, 0], 0.202, 0.178).map((q) => T(q[0], 0.0, q[2])),
            hoop([0, 0, 0], 0.216, 0.19).map((q) => T(q[0], -0.1, q[2])),
          ], { closed: true, folds: 10, amp: 0.01, top: 0.3, thick: 0.026, fall: 0.4, seed: 3 });
          s.detail(() => {
            // buttons ride on the shirt front
            for (let i = 0; i < 6; i++) { let q = T(0, 0.06 + i * 0.075, 0.24); const d = norm(sub(T(0, 0, 1), T(0, 0, 0))); for (let k = 0; k < 12; k++) q = sub(q, mul(d, Math.max(0, s.probe(q)) * 0.8)); s.ell(add(q, mul(d, 0.003)), [0.014, 0.014, 0.009], { k: 0.002 }); }
            for (const [E, H_] of [[j.elbowL, j.handL], [j.elbowR, j.handR]]) s.limb(lerp(E, H_, 0.7), lerp(E, H_, 0.93), 0.052, 0.056, { k: 0.008, folds: { n: 5, amp: 0.004 } });
          }, 0.0135, 0.8);
          // boots with tops turned down
          for (const [K, F] of [[j.kneeL, j.footL], [j.kneeR, j.footR]]) {
            around(s, [lerp(K, F, 0.26), lerp(K, F, 0.36), lerp(K, F, 0.58)], [0.088, 0.1, 0.092], { folds: 6, amp: 0.012, thick: 0.026 });
            around(s, [lerp(K, F, 0.56), lerp(K, F, 0.78), lerp(K, F, 0.96)], [0.076, 0.074, 0.08], { folds: 7, amp: 0.012, thick: 0.024, top: 0.9 });
          }
          // the cloth: over the left forearm, its end hanging outside, the length sweeping down between his legs to the bolt
          cloth(s, [
            [[0.03, 0.97, 0.27], [0.13, 1.07, 0.27], [0.27, 1.16, 0.24], [0.41, 1.17, 0.16]],
            [[0.03, 0.89, 0.28], [0.13, 0.94, 0.29], [0.26, 0.98, 0.29], [0.4, 0.99, 0.25]],
            [[0.05, 0.75, 0.26], [0.12, 0.72, 0.28], [0.21, 0.72, 0.3], [0.31, 0.78, 0.27]],
            [[0.01, 0.52, 0.24], [0.06, 0.47, 0.28], [0.13, 0.46, 0.3], [0.21, 0.52, 0.27]],
            [[-0.13, 0.31, 0.22], [-0.03, 0.29, 0.31], [0.08, 0.31, 0.36], [0.17, 0.36, 0.33]],
            [[-0.2, 0.27, 0.12], [-0.15, 0.27, 0.27], [-0.1, 0.275, 0.4], [-0.04, 0.27, 0.46]],
          ], { folds: 3, amp: 0.02, top: 0.4, seed: 5, clear: 0.0, thick: 0.026, fall: 0.2 });
          cloth(s, [
            [[0.33, 1.13, 0.24], [0.4, 1.15, 0.12], [0.41, 1.16, 0.02]],
            [[0.46, 1.1, 0.25], [0.52, 1.11, 0.12], [0.51, 1.12, 0.0]],
            [[0.48, 0.9, 0.24], [0.56, 0.9, 0.11], [0.54, 0.92, -0.02]],
            [[0.46, 0.68, 0.22], [0.55, 0.66, 0.1], [0.53, 0.7, -0.03]],
          ], { folds: 3, amp: 0.03, top: 0.4, seed: 2, thick: 0.03 });
          // bolt lying on the plinth, its rolled end to the front
          s.detail(() => {
            const c: V3 = [-0.1, 0.135, 0.3];
            for (let i = 0; i <= 6; i++) s.limb([c[0] - 0.07 + i * 0.0233, c[1], 0.1], [c[0] - 0.07 + i * 0.0233, c[1], 0.43], 0.115, 0.115, { k: 0.004 });
            s.slab([c[0], c[1], 0.52], [0.5, 0.4, 0.1], 0.0, { k: 0.002, cut: true });
            const p: V3[] = [];
            for (let i = 0; i <= 64; i++) { const a = (i / 64) * Math.PI * 9; const q = 0.012 + 0.092 * (i / 64); p.push([c[0] + Math.cos(a) * (q + 0.07 * (0.3 + 0.7 * (i / 64))), c[1] + Math.sin(a) * q, 0.468]); }
            s.tube(p, 0.0085, { k: 0.002 });
          }, 0.0125, 0.8);
          // shears: two blades crossing at the rivet, ring handles in the fist
          s.detail(() => {
            const g = j.gripR;
            const X = norm([0.95, 0.02, 0.3] as V3);
            const at = (x: number, y: number, z = 0): V3 => add(add(g, mul(X, x)), [-z * 0.3, y, z]);
            for (const q of [-1, 1]) {
              s.tube(spline([at(-0.03, q * 0.02), at(0.05, q * 0.034), at(0.09, q * 0.006), at(0.12, -q * 0.014)], 4), 0.0125, { k: 0.003 });
              s.sheet([[at(0.1, -q * 0.022, q * 0.006), at(0.24, -q * 0.03, q * 0.006), at(0.36, -q * 0.016, q * 0.006)], [at(0.1, q * 0.004, q * 0.006), at(0.24, -q * 0.003, q * 0.006), at(0.36, -q * 0.008, q * 0.006)]], 0.012, { k: 0.002 });
            }
            s.drum(at(0.1, 0, -0.014), at(0.1, 0, 0.018), 0.016, { k: 0.002 });
          }, 0.0105, 0.8);
        });
      }, 0.0185));
    },
  },
  // ------------------------------------------------------------------ Wasserwellen-Lebens-Brunnen
  {
    id: 'wasserwellen',
    name: 'Wasserwellen-Lebens-Brunnen',
    place: 'Bruno-Kreisky-Gasse, near Ballhausplatz',
    artist: 'Hans Muhr',
    year: '1998',
    about: 'A great egg of lapis lazuli from Chile, shown at Expo 98 in Lisbon and set up here in 2000; water wells out at its top, runs over its cobbled skin and down the lapis steps into a ring channel.',
    x: -431.9,
    z: -269.4,
    facing: 270,
    photo: 'wasserwellen',
    clear: 5,
    jets: [{ from: [0, 4.2, 0], v: [0.25, 0.6, 0.1], n: 6 }, { from: [0, 4.2, 0], v: [-0.25, 0.6, -0.1], n: 6 }],
    build: (s) => {
      const tones = ['#4d6796', '#6c7a90', '#78828f', '#858d96', '#5d7096', '#7f8791'];
      s.nearTris = 90000;
      let seed = 11;
      const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
      const rr = (w: number, d: number, r: number): P2 => {
        const o: P2 = [];
        for (const [cx, cz, a0] of [[w - r, d - r, 0], [-(w - r), d - r, 90], [-(w - r), -(d - r), 180], [w - r, -(d - r), 270]])
          for (let i = 0; i <= 6; i++) { const a = ((a0 + i * 15) * Math.PI) / 180; o.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]); }
        return o;
      };
      /** points every `gap` metres along a closed outline, with the direction of its outward normal in degrees */
      const walk = (o: P2, gap: number, fn: (x: number, z: number, ry: number, i: number, w: number) => void) => {
        let i = 0;
        o.forEach(([x0, z0], k) => {
          const [x1, z1] = o[(k + 1) % o.length];
          const L = Math.hypot(x1 - x0, z1 - z0);
          if (L < 0.01) return;
          const n = Math.max(1, Math.round(L / gap));
          for (let q = 0; q < n; q++) { const u = (q + 0.5) / n; fn(x0 + (x1 - x0) * u, z0 + (z1 - z0) * u, (Math.atan2(z1 - z0, -(x1 - x0)) * 180) / Math.PI, i++, L / n); }
        });
      };
      // ring channel, its kerb of upright rounded blocks
      s.frustum(rr(2.95, 3.75, 1.0), rr(2.95, 3.75, 1.0), 0, 0.08, '#8d9296');
      walk(rr(2.84, 3.64, 0.9), 0.235, (x, z, ry, i, w) => {
        const m = tones[Math.floor(rnd() * 6)];
        const h = 0.4 + rnd() * 0.02;
        s.at({ pos: [x, 0, z], ry }, () => {
          s.block([0, h / 2, 0], [w - 0.012, h, 0.27], m);
          s.block([0, h / 2 - 0.015, 0], [w - 0.05, h - 0.03, 0.31], m);
          s.block([0, h + 0.012, 0], [w - 0.05, 0.03, 0.2], m);
        });
      });
      s.water(rr(2.72, 3.52, 0.8), 0.22);
      // three steps, their fronts streaked where the water runs
      ([[2.2, 3.0, 0.6, 0.0, 0.32], [1.78, 2.4, 0.5, 0.32, 0.56], [1.42, 1.86, 0.42, 0.56, 0.78]] as number[][]).forEach(([w, d, r, y0, y1]) => {
        s.frustum(rr(w, d, r), rr(w - 0.06, d - 0.06, r), y0, y1, '#7d8488');
        walk(rr(w - 0.03, d - 0.03, r), 0.13, (x, z, ry, i, wd) => s.block([x, (y0 + y1) / 2 + 0.004, z], [wd * (0.7 + rnd() * 0.4), y1 - y0, 0.05 + rnd() * 0.05], tones[Math.floor(rnd() * 6)], { ry }));
      });
      // the boulder: flat-topped, swelling at a quarter of its height, cobbled in upright rows between two smoother bands
      const half = (t: number) => { const P = [0.88, 0.97, 1.0, 1.0, 0.97, 0.91, 0.83, 0.73, 0.6, 0.46]; const f = Math.min(8.999, Math.max(0, t) * 9); const i = Math.floor(f); return P[i] + (P[i + 1] - P[i]) * (f - i); };
      const [y0, H] = [0.74, 3.4];
      const at = (a: number, t: number, r: number): V3 => { const e = 2 / 2.6; const [c, q] = [Math.cos(a), Math.sin(a)]; return [Math.sign(q) * Math.abs(q) ** e * r, y0 + t * H, Math.sign(c) * Math.abs(c) ** e * r]; };
      s.piece(() => {
        for (let i = 0; i < 12; i++) s.slab([0, y0 + ((i + 0.5) / 12) * H, 0], [half((i + 0.5) / 12) * 1.7, H / 12, half((i + 0.5) / 12) * 1.7], 0.14, { m: '#5f6b80', k: 0.12 });
        // cobbles packed at random, flatter ones down the middle of two opposite sides
        const set: Array<[V3, number]> = [];
        for (let i = 0; i < 9000 && set.length < 560; i++) {
          const [a, t] = [rnd() * Math.PI * 2, 0.02 + rnd() * 0.97];
          const w = (0.55 + 0.45 * half(t)) * (0.12 + rnd() * 0.045);
          const p = at(a, t, half(t) * 0.91);
          if (set.some(([q, v]) => len(sub(p, q)) < (w + v) * 0.76)) continue;
          set.push([p, w]);
          const n = norm(sub(at(a, t, 1), at(a, t, 0)));
          const side = Math.abs(p[0]) < 0.17;
          const v = rnd();
          s.ell(add(p, mul(n, 0.05)), [w * 1.3, w * (1.15 + rnd() * 0.35), side ? 0.05 : 0.082], { m: side || Math.abs(p[0]) < 0.42 ? tones[v < 0.45 ? 0 : v < 0.8 ? 4 : 1] : tones[v < 0.12 ? 4 : 1 + Math.floor(v * 3)], k: 0.022, ry: (Math.atan2(n[0], n[2]) * 180) / Math.PI, rz: (rnd() - 0.5) * 40 });
        }
      }, 0.036);
    },
  },
  // ------------------------------------------------------------------ Albrechtsbrunnen
  {
    id: 'danubius',
    name: 'Albrechtsbrunnen (Danubiusbrunnen)',
    place: 'Albertinaplatz, below the Albertina',
    artist: 'Moritz von Löhr, Johann Meixner',
    year: '1869',
    about: 'Danubius and Vindobona sit in the central arch above a trefoil basin borne by tritons. The Save and Theiss flank them. Six more rivers stand along the ramp.',
    x: -105.6,
    z: 209.2,
    facing: 144,
    photo: 'danubius',
    clear: 6,
    jets: [
      { from: [0.2, 2.8, 1.84], v: [0, 0.1, 0.6], n: 8 },
      { from: [-0.85, 2.8, 1.25], v: [-0.4, 0.1, 0.4], n: 6 },
      { from: [1.25, 2.8, 1.25], v: [0.4, 0.1, 0.4], n: 6 },
    ],
    build: (s) => {
      s.nearTris = 170000;
      s.farTris = 40000;
      s.headFocus = 2;
      const st = '#cccfd2';
      const ni = '#a2a5a7';
      const co = '#bec1c3';
      const dk = 'graniteGrey';
      const cap: P2 = [[0, 0], [0, 0.18], [0.03, 0.18], [0.03, 0.33], [0.08, 0.35], [0.08, 0.4], [0, 0.4], [0, 0.78], [0.05, 0.8], [0.1, 0.9], [0.5, 0.92], [0.5, 1.07], [0.54, 1.1], [0.62, 1.24], [0.62, 1.29], [0.02, 1.36]];
      const base: P2 = [[0.12, 0], [0.12, 0.28], [0.03, 0.36], [0, 0.38], [0, 1.72], [0.05, 1.75], [0.05, 1.85]];
      const arm = (S: V3, E: V3, to: V3, k: number, seed: number) => hoops(s, [[lerp(S, E, 0.0), 0.085 * k, 0.085 * k], [lerp(S, E, 0.5), 0.09 * k, 0.09 * k], [lerp(S, E, 0.95), 0.085 * k, 0.085 * k], [lerp(E, to, 0.4), 0.08 * k, 0.08 * k]], [0.3, 0.2, 1], { folds: 6, amp: 0.028, top: 0.7, seed, drift: 1 });
      const at = (p: V3, x: number, q: number, z: number): V3 => add(p, [x, q, z]);
      s.at({ pos: [0.2, 0, 0] }, () => {
        // central front: shell niche between double columns on tall pedestals
        shellBay(s, -3.58, 3.58, 0, 6.76, 0.3, { x: 0, r: 1.45, sill: 1.1, sp: 5.1, d: 0.92 }, st, ni, 15);
        const keystone: P2 = [[-0.14, 6.42], [0.14, 6.42], [0.2, 6.78], [-0.2, 6.78]];
        upright(s, keystone, 0.3, 0.52, st);
        for (const sx of [-1, 1]) {
          const x = sx * 2.74;
          moulded(s, [[x - 0.92, 0.98], [x + 0.92, 0.98], [x + 0.92, -0.62], [x - 0.92, -0.62]], base, 0, st);
          for (const cx of [2.3, 3.18]) doric(s, sx * cx, 0.56, 1.85, 6.74, 0.35, co);
          for (const cx of [2.3, 3.18]) s.block([sx * cx, 4.3, 0.33], [0.62, 4.88, 0.1], st);
          s.block([sx * 3.43, 3.4, -1.45], [0.36, 6.8, 1.75], st);
        }
        const plan: P2 = [[-3.66, 0.98], [-1.82, 0.98], [-1.82, 0.36], [1.82, 0.36], [1.82, 0.98], [3.66, 0.98], [3.66, -2.3], [-3.66, -2.3]];
        moulded(s, plan, cap, 6.74, st);
        for (const [x, z] of [[-3.3, 1.2], [-2.74, 1.2], [-2.18, 1.2], [-1.2, 0.58], [-0.4, 0.58], [0.4, 0.58], [1.2, 0.58], [2.18, 1.2], [2.74, 1.2], [3.3, 1.2]]) s.block([x, 7.62, z], [0.32, 0.08, 0.34], st);
        // attic: dedication between two lamp pedestals
        s.block([0, 8.55, 0.2], [3.9, 0.95, 1.3], st);
        s.block([0, 9.06, 0.2], [4.0, 0.12, 1.45], st);
        s.block([0, 8.56, 0.86], [3.3, 0.72, 0.04], '#d0d2d4');
        // The projecting cornice of each column pair leaves a clear span of 2.4 m.
        letter(s, 'FRANZ JOSEPH I.', [0, 8.74, 0.88], 0.21, -2.08, 'gold', { depth: 0.012, fat: 0.016 });
        letter(s, 'DER STADT WIEN 1869.', [0, 8.45, 0.88], 0.17, -2.12, 'gold', { depth: 0.012, fat: 0.016 });
        for (const sx of [-1, 1]) {
          const x = sx * 2.74;
          moulded(s, [[x - 0.72, 0.98], [x + 0.72, 0.98], [x + 0.72, -0.5], [x - 0.72, -0.5]], [[0.08, 0], [0.08, 0.12], [0, 0.17], [0, 0.93], [0.07, 0.97], [0.1, 1.04], [0.1, 1.13], [0, 1.17]], 8.08, st);
          s.block([x, 8.65, 0.98], [1.08, 0.5, 0.05], st);
          s.lathe([[0.1, 9.24], [0.1, 9.29], [0.035, 9.34], [0.035, 9.52], [0.07, 9.56], [0, 9.57]], 'iron', 8, x, 0.25);
          s.lathe([[0.11, 9.57], [0.21, 9.98], [0, 9.98]], '#d9d6c4', 4, x, 0.25);
          for (let i = 0; i < 4; i++) { const a = (i / 4) * 6.2832, c = Math.sin(a), d = Math.cos(a); s.at({ pos: [x, 0, 0.25] }, () => s.piece(() => s.limb([c * 0.115, 9.57, d * 0.115], [c * 0.22, 9.99, d * 0.22], 0.014, 0.014, { m: 'iron' }), 0.03)); }
          s.lathe([[0.25, 9.98], [0.25, 10.01], [0.13, 10.12], [0.1, 10.2], [0.05, 10.22], [0.02, 10.32], [0, 10.33]], 'iron', 4, x, 0.25);
        }

        // set-back bays with a river maiden each
        for (const sx of [-1, 1]) {
          const lo = sx < 0 ? -6.98 : 3.6, hi = sx < 0 ? -3.6 : 6.98;
          const zf = -2.25;
          const nx = sx * 4.72;
          shellBay(s, lo, hi, 0, 6.76, zf, { x: nx, r: 0.86, sill: 1.85, sp: 4.95, d: 0.52 }, st, ni, 9);
          moulded(s, [[lo, zf], [hi, zf], [hi, zf - 0.5], [lo, zf - 0.5]], base, 0, st);
          const px = sx * 6.42;
          moulded(s, [[px - 0.5, zf + 0.12], [px + 0.5, zf + 0.12], [px + 0.5, zf - 0.4], [px - 0.5, zf - 0.4]], [[0.04, 0], [0.12, 0], [0.12, 0.28], [0.03, 0.36], [0, 0.38], [0, 1.72], [0.05, 1.75], [0.05, 1.9], [0.08, 1.92], [0.08, 2.0], [0.02, 2.08], [0, 2.1], [0, 6.36], [0.05, 6.4], [0.05, 6.46], [0.02, 6.48], [0.02, 6.6], [0.1, 6.68], [0.1, 6.76]], 0, st);
          moulded(s, [[lo, zf + 0.05], [hi, zf + 0.05], [hi, zf - 0.5], [lo, zf - 0.5]], cap, 6.74, st);
          for (let i = 0; i < 5; i++) s.block([lo + 0.4 + i * 0.66, 7.62, zf + 0.27], [0.32, 0.08, 0.34], st);
          // mask between fruit garlands over the arch
          s.at({ pos: [nx, 6.18, zf] }, () => {
            lionMask(s, [0, 0.08, 0.12], 0.2, st);
            s.piece(() => {
              for (const e of [-1, 1]) {
                const c = curve([[e * 0.2, 0.14, 0.05], [e * 0.42, -0.06, 0.07], [e * 0.68, -0.08, 0.07], [e * 0.9, 0.2, 0.05]], 13);
                c.forEach((p, i) => { const w = 0.045 + 0.05 * Math.sin((i / 13) * 3.14); for (let q = 0; q < 4; q++) s.ball(add(p, [Math.cos(q * 1.57 + i) * w * 0.8, Math.sin(q * 1.57 + i) * w * 0.8, 0.03 * ((q + i) % 2)]), w * 0.72, { m: st, k: 0.006 }); });
                for (let i = 0; i < 7; i++) for (const q of [-1, 1]) s.ball([e * 0.96 + q * 0.035 * Math.sin(1 + i), 0.12 - i * 0.075, 0.05], 0.045 + 0.02 * Math.sin(i * 0.5), { m: st, k: 0.006 });
                for (const q of [-0.5, 0.5]) s.tube([[e * 0.93, 0.22, 0.03], [e * (0.99 + q * 0.12), 0.31, 0.04], [e * (0.93 + q * 0.2), 0.27, 0.03]], 0.022, { m: st, k: 0.006 });
              }
            }, 0.026);
          });
          s.block([nx, 2.02, zf - 0.02], [1.2, 0.34, 0.72], st);
          s.block([nx, 2.2, zf], [1.02, 0.06, 0.66], 'marbleGrey');
        }

        // lobed basin on three round steps
        for (let i = 0; i < 3; i++) s.lathe([[3.45 - i * 0.4, 0], [3.45 - i * 0.4, 0.11], [3.42 - i * 0.4, 0.15], [0, 0.15]].map(([r, y]) => [r, y + i * 0.15] as [number, number]), dk, 72, 0, 1.06);
        const L = [[0, 2.72, 0.93, 0, 84], [1.09, 2.45, 0.29, 0, 110], [1.4, 1.27, 0.93, 22, 90]];
        const bowl: P2 = [[-0.28, 0], [-0.28, 0.14], [-0.36, 0.2], [-0.42, 0.27], [-0.36, 0.33], [-0.2, 0.45], [-0.09, 0.6], [-0.05, 0.74], [-0.07, 0.8], [0.02, 0.85], [0.06, 0.92], [0.05, 0.99], [0, 1.03]];
        const B = (d: number) => lobed(L, d, [[2.33, 0.7]]);
        for (let i = 0; i + 1 < bowl.length; i++) s.frustum(B(bowl[i][0]), B(bowl[i + 1][0]), 0.45 + bowl[i][1], 0.45 + bowl[i + 1][1], dk, false);
        const [bi, bo] = [B(-0.17), B(0)];
        bi.forEach((p, i) => { const j = (i + 1) % bi.length; const q: P2 = [p, bi[j], bo[j], bo[i]]; s.frustum(q, q, 1.3, 1.48, dk); });
        s.water(bi, 1.4);

        // the shell-edged bowl the tritons carry, plinth of the group
        const S3 = [[0, 1.38, 0.44, 0, 88], [0.64, 1.02, 0.46, 12, 180]];
        s.lathe([[0.3, 2.26], [0.44, 2.42], [0.68, 2.56], [0, 2.56]], ni, 32, 0, 1.0, 1, 0.62);
        s.frustum(lobed(S3, -0.2), lobed(S3, -0.2), 2.55, 2.59, ni);
        const sh: P2 = [[-0.2, 0.07], [-0.16, 0.1], [-0.08, 0.17], [-0.03, 0.2], [0, 0.24], [0.02, 0.29], [-0.02, 0.32], [-0.1, 0.33]];
        for (let i = 0; i + 1 < sh.length; i++) s.frustum(lobed(S3, sh[i][0]), lobed(S3, sh[i + 1][0]), 2.52 + sh[i][1], 2.52 + sh[i + 1][1], ni, i === sh.length - 2);
        s.at({ pos: [0, 0, 0] }, () => s.piece(() => {
          const o = lobed(S3, -0.01);
          o.forEach(([x, z], i) => { if (i % 2 === 0 && z > 0.3) s.ball([x, 2.74, z], 0.045, { m: ni, k: 0.004 }); });
          crag(s, [0, 1.4, 1.0], [0.62, 0.5, 0.5], { m: ni, n: 4, seed: 4, cell: 0.05 });
          s.limb([0, 1.5, 0.95], [0, 2.55, 0.95], 0.32, 0.42, { m: ni, k: 0.05 });
        }, 0.045));
        s.block([0, 2.88, 0.72], [1.66, 0.12, 1.4], 'marbleGrey');

        s.piece(() => {
          s.tone = 'marbleGrey';
          // tritons: the middle one kneels to the front with both arms up, his fellows twist away to the sides
          const T = 1.2;
          const tr: HumanOpt = { muscle: 1.7, girth: 1.22, beard: 'full', hair: 'long', age: 0.5, headScale: 1.05 };
          const scales = (c0: V3[], r0: number) => s.detail(() => {
            const c = curve(c0, 44);
            const r = c.map((_, i) => r0 * (1 - 0.72 * (i / 44) ** 1.2));
            s.tube(c, r, { k: 0.02 });
            plumage(s, c.slice(4, 41), r.slice(4).map((v) => v * 0.97), 0.05, [0, 0.8, 0.6], 11, 5.4, { lift: 0.1, long: 1.2 });
            const d = norm(sub(c[44], c[41]));
            for (const q of [-0.7, 0, 0.7]) leaf(s, c[43], add(d, add([q * 0.3, q, 0], [0, 0.1, 0.2])), [0, 0.4, 1], 0.36, 0.09, { curl: 0.5, lobes: 3 });
          }, 0.026);
          pose(s, { at: [0, 1.74, 1.5], up: [0, 1, 0.1], front: [0, 0, 1], scale: T, look: [0.1, -0.65, 1], cell: 0.026 }, {
            ...tr, lean: 6, footL: [0.34, 1.35, 1.2], kneeL: [0.55, -0.3, 1], footR: [-0.34, 1.35, 1.2], kneeR: [-0.55, -0.3, 1],
            handR: [-0.32, 2.55, 1.58], elbowR: [-1, -0.2, 0.3], palmR: { palm: [0, 1, 0.1], dir: [-0.4, 0.2, 0.8], curl: 0.4 },
            handL: [0.32, 2.55, 1.58], elbowL: [1, -0.2, 0.3], palmL: { palm: [0, 1, 0.1], dir: [0.4, 0.2, 0.8], curl: 0.4 },
          });
          s.detail(() => { for (const [x, d] of [[-0.17, -0.7], [-0.09, -0.3], [0, 0], [0.09, 0.3], [0.17, 0.7]]) leaf(s, [x, 1.78 - Math.abs(x) * 0.2, 1.72], [d, -1, 0.35], [0, 0, 1], 0.24, 0.05, { curl: 0.9, t: 0.03 }); }, 0.026);
          for (const sx of [-1, 1]) {
            const m = (p: V3): V3 => [p[0] * sx, p[1], p[2]];
            const own = sx < 0;
            const near = { hand: m([0.34, 2.52, 1.42]), elbow: m([-0.2, -0.6, 1]), palm: { palm: [0, 1, 0] as V3, dir: m([-0.5, 0.3, 0.8]), curl: 0.4 } };
            const far = { hand: m([0.9, 2.58, 1.08]), elbow: m([1, -0.3, 0.3]), palm: { palm: [0, 1, 0] as V3, dir: m([0.7, 0.3, 0.5]), curl: 0.4 } };
            const [l, r] = own ? [near, far] : [far, near];
            const foot = m([1.12, 1.45, 1.25]), knee = m([0.5, -0.2, 1]);
            pose(s, { at: m([0.84, 1.72, 1.12]), up: m([-0.38, 0.95, 0.1]), front: m([0.3, 0, 1]), scale: T, look: m([0.25, -0.5, 1]), cell: 0.026 }, {
              ...tr, twist: sx * -8, footL: foot, footR: add(foot, m([-0.08, 0, 0.04])), kneeL: knee, kneeR: knee,
              handL: l.hand, elbowL: l.elbow, palmL: l.palm, handR: r.hand, elbowR: r.elbow, palmR: r.palm,
            });
            scales([[0.82, 1.78, 1.12], [1.02, 1.62, 1.4], [1.26, 1.48, 1.44], [1.22, 1.42, 1.74], [0.86, 1.42, 1.86], [0.56, 1.44, 1.84], [0.42, 1.56, 1.9]].map((p) => m(p as V3)), 0.21);
          }

          // Danubius and Vindobona on their rock
          s.tone = 'marbleGrey';
          const y = 2.94;
          for (const [p, r, seed] of [[[-0.4, 3.18, 0.5], [0.42, 0.4, 0.38], 3], [[0.42, 3.16, 0.5], [0.42, 0.4, 0.38], 8], [[-0.62, 3.06, 0.95], [0.22, 0.2, 0.24], 12]] as Array<[V3, V3, number]>) crag(s, p, r, { n: 4, seed, cell: 0.04 });
          const D = 1.65;
          const d = pose(s, { at: [-0.4, 3.72, 0.66], up: [0.04, 1, 0.02], front: [0.22, 0, 1], scale: D, look: [0.34, -0.3, 1], cell: 0.028 }, {
            muscle: 1.7, girth: 1.18, beard: 'long', hair: 'long', age: 0.85, headScale: 1.06, side: 2,
            footL: [-0.02, y + 0.13, 1.18], kneeL: [0.05, 0.6, 1], footR: [-0.72, y + 0.3, 0.98], kneeR: [-0.55, 0.5, 1],
            handR: [-0.2, 4.12, 1.24], elbowR: [-1, -0.3, 0.5], palmR: { palm: [0.1, -1, 0.1], dir: [0.8, -0.4, 0.5], curl: 0.5 },
            handL: [0.34, 4.42, 0.52], elbowL: [0.4, -0.2, -1], palmL: { palm: [0, 0, 1], dir: [1, 0, 0.2], curl: 0.4 },
          });
          s.detail(() => {
            const H = headOf(d, D * 1.06), X = cross(d.headUp, d.look);
            // reed crown over a leaf wreath, the beard in long strands
            for (let i = 0; i < 24; i++) { const t = (i / 24) * 6.283, c = Math.cos(t), q = Math.sin(t); s.limb(H(q * 0.09, 0.09, c * 0.102 - 0.01), H(q * 0.104, 0.215 + 0.018 * (i % 2), c * 0.117 - 0.01), 0.027, 0.032, { k: 0.006 }); }
            s.ell(H(0, 0.14, -0.01), [0.15, 0.13, 0.16], { k: 0.01 });
            for (let i = 0; i < 18; i++) { const t = (i / 18) * 6.283, c = Math.cos(t), q = Math.sin(t); leaf(s, H(q * 0.1, 0.075 + 0.02 * (i % 2), c * 0.115 - 0.01), add(mul(X, c * (i % 2 ? 1 : -1)), mul(d.headUp, 0.45)), add(mul(X, q), mul(d.look, c)), 0.14, 0.04, { curl: 0.5 }); }
            strands(s, [-0.06, -0.036, -0.012, 0.012, 0.036, 0.06].map((x) => H(x, -0.1 + 1.5 * x * x, 0.09 - 3 * x * x)), norm(add([0, -1, 0], mul(d.look, 0.14))), 0.5, 0.036, X);
          }, 0.02);
          // his mantle over the right thigh and round the hips
          hang(s, [
            [at(d.pelvis, -0.32, 0.12, -0.06), at(d.pelvis, -0.24, 0.16, 0.2), at(d.pelvis, 0.0, 0.1, 0.3), at(d.pelvis, 0.2, 0.12, 0.26)],
            [at(lerp(d.pelvis, d.kneeR, 0.5), -0.22, 0.02, -0.05), at(lerp(d.pelvis, d.kneeR, 0.5), -0.05, 0.2, 0.04), at(lerp(d.pelvis, d.kneeR, 0.5), 0.17, 0.0, 0.1), at(d.pelvis, 0.12, -0.08, 0.4)],
            [at(d.kneeR, -0.16, 0.02, -0.04), at(d.kneeR, -0.02, 0.17, 0.08), at(d.kneeR, 0.18, -0.02, 0.08), at(d.pelvis, 0.06, -0.3, 0.44)],
            [at(d.kneeR, -0.13, -0.28, -0.1), at(d.kneeR, 0.0, -0.26, 0.12), at(d.kneeR, 0.2, -0.32, 0.08), at(d.pelvis, 0.04, -0.52, 0.44)],
            [at(d.kneeR, -0.06, -0.6, -0.16), at(d.kneeR, 0.05, -0.52, 0.04), at(d.kneeR, 0.2, -0.62, 0.05), at(d.pelvis, 0.02, -0.7, 0.4)],
          ], { folds: 7, amp: 0.06, top: 0.7, drift: 0.8, seed: 5, hem: 0.06, thick: 0.055, clear: 0.015 }, 0.028);
          const V = 1.5;
          const v = pose(s, { at: [0.36, 3.62, 0.64], up: [-0.05, 1, 0.02], front: [0.2, 0, 1], scale: V, look: [-0.42, -0.12, 1], cell: 0.026 }, {
            female: true, girth: 1.12, hair: 'long', headScale: 1.06,
            footL: [0.72, y + 0.12, 1.08], kneeL: [0.5, 0.5, 1], footR: [0.3, y + 0.12, 1.2], kneeR: [0, 0.5, 1],
            handR: [0.34, 3.98, 1.2], elbowR: [-0.9, -0.8, 0.3], palmR: { palm: [0, -1, 0], dir: [1, -0.1, 0.3], curl: 0.5 },
            handL: [0.52, 3.96, 1.16], elbowL: [1, -0.6, 0], palmL: { palm: [0, -1, 0], dir: [-1, 0, 0.4], curl: 0.5 },
          });
          s.detail(() => {
            const H = headOf(v, V * 1.06), X = cross(v.headUp, v.look);
            for (let i = 0; i < 18; i++) { const t = (i / 18) * 6.283, c = Math.cos(t), q = Math.sin(t); s.limb(H(q * 0.08, 0.09, c * 0.09 - 0.015), H(q * 0.085, 0.155 + 0.03 * Math.max(0, c), c * 0.095 - 0.015), 0.026, 0.028, { k: 0.005 }); }
            s.ell(H(0, 0.11, -0.015), [0.115, 0.09, 0.125], { k: 0.01 });
            for (let i = 0; i < 16; i++) { const t = (i / 16) * 6.283, c = Math.cos(t), q = Math.sin(t); s.ball(H(q * 0.105, 0.08 + 0.012 * (i % 2), c * 0.115 - 0.015), 0.034, { k: 0.005 }); }
            for (const e of [-1, 1]) strands(s, [0, 0.02, 0.04].map((o) => H(e * (0.085 + o * 0.4), 0.0, 0.03 - o)), [e * 0.12, -1, 0.05], 0.34, 0.034, X);
          }, 0.02);
          chemise(s, v, V, [[0.95, 0.15, 0.1], [0.76, 0.185, 0.145, 0.02], [0.56, 0.17, 0.14, 0.015], [0.4, 0.145, 0.125], [0.28, 0.16, 0.14]], { seed: 3 });
          arm(v.shoulderR, v.elbowR, v.handR, V, 2);
          arm(v.shoulderL, v.elbowL, v.handL, V, 5);
          // gown over the knees down to the rock, her mantle across the lap and spilling over the left knee
          const mid = (q: V3, u = 0.5) => lerp(v.pelvis, q, u);
          const gap = lerp(v.kneeR, v.kneeL, 0.5);
          hang(s, [
            [at(v.pelvis, -0.27, 0.16, 0.0), at(v.pelvis, -0.12, 0.2, 0.2), at(v.pelvis, 0.12, 0.2, 0.2), at(v.pelvis, 0.28, 0.16, 0.0)],
            [at(mid(v.kneeR), -0.18, 0.04, 0), at(mid(v.kneeR), 0, 0.18, 0.02), at(mid(gap), 0, 0.12, 0.02), at(mid(v.kneeL), 0, 0.18, 0.02), at(mid(v.kneeL), 0.18, 0.04, 0)],
            [at(v.kneeR, -0.18, 0.0, 0.02), at(v.kneeR, 0, 0.13, 0.12), at(gap, 0, -0.04, 0.08), at(v.kneeL, 0, 0.13, 0.12), at(v.kneeL, 0.19, 0.0, 0.02)],
            [at(v.kneeR, -0.16, -0.36, 0.06), at(v.kneeR, 0, -0.32, 0.2), at(gap, 0, -0.36, 0.1), at(v.kneeL, 0, -0.32, 0.2), at(v.kneeL, 0.18, -0.36, 0.04)],
            [at(v.kneeR, -0.2, -0.74, 0.06), at(v.kneeR, 0, -0.76, 0.2), at(gap, 0, -0.78, 0.18), at(v.kneeL, 0, -0.76, 0.22), at(v.kneeL, 0.22, -0.74, 0.06)],
          ], { folds: 10, amp: 0.07, top: 0.35, drift: 0.7, seed: 4, hem: 0.03, thick: 0.05, clear: 0.01, fall: 0.2 }, 0.028);
          hang(s, [
            [at(v.pelvis, -0.2, 0.2, 0.2), at(v.pelvis, 0.06, 0.24, 0.26), at(v.pelvis, 0.26, 0.24, 0.16), at(v.pelvis, 0.36, 0.2, -0.06)],
            [at(v.kneeR, 0.0, 0.2, 0.02), at(gap, -0.04, 0.12, 0.08), at(v.kneeL, 0.0, 0.23, 0.04), at(v.kneeL, 0.2, 0.12, -0.1)],
            [at(v.kneeR, 0.1, 0.02, 0.2), at(gap, 0.02, -0.12, 0.2), at(v.kneeL, 0.04, 0.06, 0.24), at(v.kneeL, 0.27, -0.02, 0.0)],
            [at(v.kneeR, 0.18, -0.16, 0.24), at(gap, 0.08, -0.32, 0.26), at(v.kneeL, 0.08, -0.28, 0.28), at(v.kneeL, 0.3, -0.32, 0.04)],
          ], { folds: 7, amp: 0.06, top: 0.7, drift: 1, seed: 9, hem: 0.1, thick: 0.05, clear: 0.01, fall: 0.2 }, 0.028);
          hang(s, [
            [at(v.shoulderL, 0.02, 0.06, -0.1), at(v.shoulderL, 0.12, -0.02, -0.02), at(v.shoulderL, 0.12, -0.14, 0.08)],
            [at(v.elbowL, -0.04, 0.1, -0.16), at(v.elbowL, 0.12, 0.04, -0.06), at(v.elbowL, 0.12, -0.02, 0.1)],
            [at(v.pelvis, 0.3, 0.16, -0.2), at(v.pelvis, 0.5, 0.1, 0.0), at(v.pelvis, 0.46, 0.02, 0.24)],
            [at(v.pelvis, 0.32, -0.3, -0.2), at(v.pelvis, 0.56, -0.34, 0.06), at(v.pelvis, 0.54, -0.36, 0.3)],
            [at(v.pelvis, 0.28, -0.64, -0.2), at(v.pelvis, 0.5, -0.64, 0.06), at(v.pelvis, 0.48, -0.62, 0.3)],
          ], { folds: 5, amp: 0.06, top: 0.6, drift: 0.6, seed: 2, hem: 0.05, clear: 0.01 }, 0.028);
          // child kneeling between his feet
          pose(s, { at: [-0.42, y + 0.27, 1.16], up: [0.02, 1, 0.08], front: [0.1, 0, 1], scale: 0.72, look: [0.3, -0.12, 1], cell: 0.02 }, {
            child: true, girth: 1.05, hair: 'curly',
            footL: [-0.24, y + 0.06, 1.42], kneeL: [0.2, 0.6, 1], footR: [-0.78, y + 0.1, 1.2], kneeR: [-1, 0.3, 0.8],
            handL: [-0.2, y + 0.2, 1.42], elbowL: [1, 0, 0], handR: [-0.32, y + 0.16, 1.44], elbowR: [-1, 0, 0.2],
          });

          // the two river maidens
          s.tone = 'marbleGrey';
          const M = 1.58;
          s.at({ pos: [4.72, 2.23, -2.2] }, () => {
            const j = pose(s, { at: [0.04, 0.95 * M, -0.04], up: [0.02, 1, 0], front: [-0.05, 0, 1], scale: M, look: [-0.2, -0.26, 1], cell: 0.026 }, {
              female: true, girth: 1.16, hair: 'curly', headScale: 1.05, side: -3,
              footL: [0.16, 0.11, 0.12], footR: [-0.32, 0.3, 0.2], kneeR: [-0.1, 0, 1],
              handR: [-0.24, 1.86, 0.36], elbowR: [-1, -0.5, -0.2], palmR: { palm: [0, -0.6, -1], dir: [0.8, -0.5, 0.2], curl: 0.5 },
              handL: [0.54, 1.38, 0.14], elbowL: [1, 0, -0.4], palmL: { palm: [-1, 0, 0], dir: [0, -1, 0.2], curl: 0.6 },
            });
            crag(s, [-0.38, 0.1, 0.18], [0.24, 0.16, 0.24], { n: 3, seed: 6, cell: 0.035 });
            const p = j.pelvis;
            chemise(s, j, M, [[1.0, 0.12, 0.09], [0.8, 0.19, 0.145, 0.02], [0.6, 0.175, 0.145, 0.015], [0.4, 0.14, 0.12], [0.24, 0.165, 0.15]], { seed: 6, folds: 13, hem: 0.03 });
            hoops(s, [[at(p, 0, 0.36, 0), 0.215, 0.18], [at(p, 0, 0.02, 0.03), 0.31, 0.28], [at(p, -0.04, -0.55, 0.17), 0.39, 0.4], [at(p, 0.0, -1.36, 0.12), 0.45, 0.42]], [0, 0, 1], { folds: 13, amp: 0.09, top: 0.35, drift: 1.7, seed: 4, hem: 0.05, fall: 0.85 });
            // wide sleeves hanging from the forearms
            hang(s, [
              [at(j.shoulderR, -0.04, 0.03, 0.08), lerp(j.elbowR, j.handR, 0.35), at(lerp(j.elbowR, j.handR, 0.7), 0, 0.03, 0.03)],
              [at(j.elbowR, -0.08, -0.04, -0.06), at(j.elbowR, -0.02, -0.16, 0.08), at(lerp(j.elbowR, j.handR, 0.6), 0, -0.16, 0.05)],
              [at(j.elbowR, -0.1, -0.5, -0.08), at(j.elbowR, -0.02, -0.52, 0.06), at(j.elbowR, 0.1, -0.44, 0.1)],
              [at(j.elbowR, -0.12, -0.9, -0.08), at(j.elbowR, -0.04, -0.98, 0.04), at(j.elbowR, 0.08, -0.7, 0.08)],
            ], { folds: 4, amp: 0.06, top: 0.6, seed: 4, hem: 0.08, clear: 0.01 }, 0.027);
            hang(s, [
              [at(j.shoulderL, 0.02, 0.05, 0.08), at(j.shoulderL, 0.1, 0.0, 0.0), at(j.shoulderL, 0.08, -0.04, -0.1)],
              [at(j.elbowL, -0.04, 0.02, 0.12), at(j.elbowL, 0.12, 0.0, 0.03), at(j.elbowL, 0.08, 0.0, -0.12)],
              [at(j.handL, -0.1, -0.1, 0.04), at(j.handL, 0.1, 0.06, -0.06), at(j.handL, 0.06, 0.06, -0.16)],
              [at(j.handL, -0.08, -0.52, 0.02), at(j.handL, 0.1, -0.44, -0.04), at(j.handL, 0.08, -0.4, -0.16)],
              [at(j.handL, -0.14, -0.94, 0.0), at(j.handL, 0.04, -0.82, -0.02), at(j.handL, 0.1, -0.66, -0.14)],
            ], { folds: 5, amp: 0.055, top: 0.6, drift: 0.5, seed: 6, hem: 0.08, clear: 0.01 }, 0.027);
            s.detail(() => {
              const H = headOf(j, M * 1.05), X = cross(j.headUp, j.look);
              // chain across the breast, vine wreath, corkscrew locks
              const ch = curve([at(j.shoulderR, 0.02, 0.1, 0.12), at(j.chest, -0.1, 0.12, 0.27), at(j.chest, 0.08, 0.02, 0.31), at(j.shoulderL, 0.03, -0.14, 0.2)], 26);
              ch.forEach((q, i) => s.ell(q, i % 2 ? [0.036, 0.018, 0.026] : [0.026, 0.028, 0.02], { k: 0.003 }));
              for (let i = 0; i < 20; i++) { const t = (i / 20) * 6.283, c = Math.cos(t), q = Math.sin(t); leaf(s, H(q * 0.1, 0.085 + 0.02 * (i % 2), c * 0.115 - 0.01), add(mul(X, c * (i % 2 ? 1 : -1)), mul(j.headUp, i % 3 ? 0.5 : -0.4)), add(mul(X, q), mul(j.look, c)), 0.12, 0.042, { curl: 0.6, lobes: 3 }); }
              for (const e of [-1, 1]) for (let i = 0; i < 26; i++) { const t = i / 26; const b = H(e * (0.1 + 0.02 * t), 0.04 - t * 0.3, 0.02 + 0.05 * t); s.ball(add(b, [Math.cos(i * 1.1) * 0.022, 0, Math.sin(i * 1.1) * 0.022]), 0.036 * (1 - 0.3 * t), { k: 0.004 }); }
              // the gathered cloth in her left hand
              for (let i = 0; i < 3; i++) s.ring(at(j.handL, -0.06 + i * 0.03, -0.18 - i * 0.05, 0.05), 0.07, 0.03, norm([1, 0.3 * i, 0.6]), { k: 0.01 });
            }, 0.02);
          });
          s.at({ pos: [-4.72, 2.23, -2.2] }, () => {
            const od = norm([-0.03, 1, -0.04]);
            const j = pose(s, { at: [0, 0.95 * M, -0.04], up: [0, 1, 0], front: [0.12, 0, 1], scale: M, look: [0.05, -0.12, 1], cell: 0.026 }, {
              female: true, girth: 1.16, hair: 'long', headScale: 1.05, side: 3,
              footR: [-0.14, 0.11, 0.06], footL: [0.18, 0.13, 0.26], kneeL: [0.1, 0, 1],
              handL: [0.42, 1.98, 0.36], holdL: od, elbowL: [1, -0.6, -0.2], gripRadius: 0.026,
              handR: [-0.46, 1.38, 0.12], elbowR: [-1, 0, -0.4], palmR: { palm: [1, 0, 0], dir: [0, -1, 0.1], curl: 0.5 },
            });
            const p = j.pelvis;
            const g = j.gripL;
            s.detail(() => {
              s.limb(add(g, mul(od, 0.22)), add(g, mul(od, -0.95)), 0.04, 0.042, { k: 0.004 });
              s.sheet([0.85, 1.0, 1.3, 1.92].map((t, i) => { const c = add(g, mul(od, -t)), w = [0.04, 0.085, 0.11, 0.12][i]; return [at(c, -w, 0, 0), at(c, 0, 0, 0.015), at(c, w, 0, 0)]; }), 0.05, { k: 0.008 });
              // veil held by a tall crown
              const H = headOf(j, M * 1.05);
              for (let i = 0; i < 12; i++) { const t = (i / 12) * 6.283, c = Math.cos(t), q = Math.sin(t); s.limb(H(q * 0.08, 0.1, c * 0.09 - 0.01), H(q * 0.095, 0.2, c * 0.105 - 0.01), 0.034, 0.03, { k: 0.004 }); }
            }, 0.022);
            const H = headOf(j, M * 1.05);
            hang(s, [
              [H(-0.1, 0.09, 0.0), H(0, 0.13, -0.09), H(0.1, 0.09, 0.0)],
              [H(-0.13, -0.05, -0.02), H(0, -0.02, -0.14), H(0.13, -0.05, -0.02)],
              [at(j.shoulderR, 0.0, 0.08, -0.06), at(j.chest, 0, 0.22, -0.26), at(j.shoulderL, 0.0, 0.08, -0.06)],
              [at(j.shoulderR, -0.16, -0.36, -0.08), at(j.chest, 0, -0.3, -0.3), at(j.shoulderL, 0.16, -0.36, -0.08)],
              [at(j.shoulderR, -0.16, -1.1, -0.06), at(p, 0, -0.4, -0.3), at(j.shoulderL, 0.2, -1.1, -0.04)],
              [at(j.shoulderR, -0.1, -1.7, -0.02), at(p, 0, -1.1, -0.3), at(j.shoulderL, 0.16, -1.8, 0.0)],
            ], { folds: 8, amp: 0.06, top: 0.4, seed: 5, hem: 0.08, clear: 0.01 }, 0.028);
            chemise(s, j, M, [[1.0, 0.12, 0.09], [0.8, 0.19, 0.145, 0.02], [0.6, 0.175, 0.145, 0.015], [0.4, 0.14, 0.12], [0.2, 0.17, 0.15]], { seed: 2, folds: 13 });
            hoops(s, [[at(p, 0, 0.3, 0), 0.23, 0.19], [at(p, 0, 0.0, 0.0), 0.31, 0.26], [at(p, 0.0, -0.7, 0.03), 0.35, 0.3], [at(p, 0.02, -1.42, 0.05), 0.42, 0.36]], [0, 0, 1], { folds: 13, amp: 0.075, top: 0.3, drift: 0.4, seed: 7, hem: 0.02 });
            arm(j.shoulderR, j.elbowR, j.handR, M, 3);
            arm(j.shoulderL, j.elbowL, j.handL, M, 6);
            // mantle wound round the hips, rising to the left forearm
            hang(s, [
              [at(p, 0.34, 0.36, 0.06), at(p, 0.2, -0.1, 0.32), at(p, 0.24, -0.5, 0.36), at(p, 0.3, -0.9, 0.3)],
              [at(p, 0.12, 0.3, 0.24), at(p, 0.02, -0.14, 0.33), at(p, 0.0, -0.6, 0.36), at(p, 0.08, -1.02, 0.32)],
              [at(p, -0.12, 0.2, 0.24), at(p, -0.16, -0.2, 0.28), at(p, -0.18, -0.64, 0.28), at(p, -0.14, -1.06, 0.26)],
              [at(p, -0.32, 0.14, 0.02), at(p, -0.36, -0.24, 0.06), at(p, -0.36, -0.66, 0.08), at(p, -0.32, -1.02, 0.08)],
            ], { folds: 6, amp: 0.075, top: 1, seed: 8, clear: 0.01, thick: 0.05, fall: 0.1 }, 0.028);
          });
        }, 0.045);
      });
    },
  }
);

import { works } from '../lib/work.ts';
import { add, bearing, crisp, figure, headOf, lerp, norm, plate, spline, strand, sub, type Pose, type Sculpt, type V3 } from './alt-lib.ts';
import { drops, fold, robe, tubeCloth } from './alt-robe.ts';
import { carved, type P2 } from './hk-lib.ts';

/** Der liebe Augustin over the corbels of Griechengasse 9, carved wood, blackened, the letters gilded; signed "C. Bachma…". After two photographs. */
const WOOD = '#363534', GOLD = '#d9b548';
const K = 1.33, YAW = 58, cy = Math.cos((YAW * Math.PI) / 180), sy = Math.sin((YAW * Math.PI) / 180);
/** place given as seen from the front (figure's units), in the frame of the striding body */
const W = (x: number, y: number, z: number): V3 => [x * cy - z * sy, y, x * sy + z * cy];

/** scroll of wood along a line, seen from the front: breadth w across it, the letters stand on it */
function band(s: Sculpt, line: P2[], w: number, z: (t: number) => number, text: string, h: number, from: number) {
  const p = spline(line.map(([x, y]) => [x, y, 0] as V3), 8), at = [0]; for (let i = 1; i < p.length; i++) at.push(at[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const L = at[at.length - 1], f = (u: number) => { let i = 0; while (i < p.length - 2 && at[i + 1] < u) i++; const k = (u - at[i]) / (at[i + 1] - at[i]), d = norm(sub(p[i + 1], p[i])); return { p: lerp(p[i], p[i + 1], k), d }; };
  const N = 26; s.piece(() => s.sheet(Array.from({ length: N + 1 }, (_, i) => { const u = (i / N) * L, { p: q, d } = f(u); return [-0.5, 0, 0.5].map((e): V3 => [q[0] - d[1] * w * e, q[1] + d[0] * w * e, z(u / L)]); }), 0.045, { k: 0.004 }), 0.019);
  carved(s, text, h, (u) => { const { p: q, d } = f(from + u); return { p: [q[0] + d[1] * h * 0.5, q[1] - d[0] * h * 0.5, z((from + u) / L) + 0.018], rz: (Math.atan2(d[1], d[0]) * 180) / Math.PI }; }, 0.03, GOLD);
}

export function augustin(s: Sculpt) {
  const C = 0.0215; s.tone = WOOD; s.nearTris = 58000; s.farTris = 2600;
  s.at({ pos: [0.02, 0.0, 0.05], ry: YAW, scale: K }, () => figure(s, C, {
    dress: 'nude', muscle: 0.35, girth: 0.98, headScale: 1.12, neck: 0.05, hair: 'none', age: 0.05, traits: { nose: 1.1, chin: 1.12, lips: 1.1, jaw: 1.0, smile: 0.9, hollow: -0.7 },
    pelvis: W(-0.02, 0.84, 0), lean: 0, side: -2, twist: -44, head: { yaw: -58, pitch: -7, tilt: -4 }, toes: 2, level: 0.7,
    footR: W(-0.5, 0.19, -0.04), footL: W(0.4, 0.1, 0.02), kneeR: W(0.6, 0, 0.8), kneeL: W(0.8, 0, 0.7),
    handR: W(0.03, 1.15, 0.24), elbowR: W(-1, -0.5, 0.1), palmR: { palm: W(0.2, 0.3, -1), dir: W(1, -0.12, 0.0), curl: 0.35, spread: 0.25 },
    handL: W(0.215, 0.95, 0.14), elbowL: W(1, 0.1, -0.3), holdL: W(-0.42, 0.9, -0.05), gripRadius: 0.02,
  } as Pose, (c) => {
    const { j } = c, H = headOf(c);
    // round cap of knitted stuff with a flat top, a thin cord at its edge
    crisp(s, 0.009, () => {
      const o = c.j.head; s.shape((x, y, z) => { const v = sub([x, y, z], o), X = v[0] * H.x[0] + v[1] * H.x[1] + v[2] * H.x[2], Y = v[0] * H.u[0] + v[1] * H.u[1] + v[2] * H.u[2] - 0.1 * (v[0] * H.f[0] + v[1] * H.f[1] + v[2] * H.f[2]), Z = v[0] * H.f[0] + v[1] * H.f[1] + v[2] * H.f[2] + 0.014, a = Math.atan2(X, Z), h = (Y - 0.09) / 0.07, R = 1.0 + 0.02 * Math.sin(Math.max(0, h) * 2.6) - 0.16 * Math.max(0, h) ** 2.4, n = Math.hypot(X / 0.104, Z / 0.124); return Math.max((n - R) * 0.1 - 0.0013 * Math.sin(a * 60 + 26 * Math.sin(h * 7)) - 0.0012 * Math.sin(h * 40 + 3 * Math.sin(a * 6)), (0.09 - Y) * 0.8, (Y - 0.158 + 1.5 * (X * X + Z * Z) - 0.004 * Math.sin(a * 3)) * 0.8) * 0.75; }, H(0, 0.1, -0.01), 0.19, { k: 0.006 });
      const q = Array.from({ length: 25 }, (_, i): V3 => { const a = (i / 24) * Math.PI * 2, z = Math.cos(a) * 0.128 - 0.014; return H(Math.sin(a) * 0.108, 0.092 + 0.1 * z, z); }); s.tube(q, 0.0075, { k: 0.003 });
      // bobbed hair blown back in thick ends over the nape
      for (let q = 0; q < 2; q++) for (let i = 0; i < 13; i++) { const t = i / 12, a = 1.42 + t * 3.44, sh = 0.012 * Math.sin(i * 2.3 + q), e = (r: number, y: number, back: number): V3 => H(Math.sin(a) * 0.098 * r, y, Math.cos(a) * 0.112 * r - 0.012 - back); strand(s, q ? [e(1.0, 0.085, 0), e(1.09, 0.03, 0.004), e(1.12, -0.02, 0.012), e(1.24, -0.05 + sh, 0.03), e(1.34, -0.04 + sh, 0.045)] : [e(0.98, 0.06, 0), e(1.03, 0.0, 0.004), e(1.0, -0.06, 0.012), e(1.08, -0.1 - sh, 0.035), e(1.22, -0.105 - sh, 0.06)], [0.016, 0.022, 0.024, 0.02, 0.007], { k: 0.008, folds: { n: 4, amp: 0.0035, twist: 3 } }); }
    });
    // tunic: torn short sleeves, close to the waist, skirt in deep folds swinging back
    robe(s, C, { cell: 0.5, turn: () => -44, prof: [[1.53, 0.078, 0.074, 0, -0.005], [1.49, 0.135, 0.098], [1.45, 0.2, 0.12], [1.36, 0.215, 0.142, 0, 0.004], [1.2, 0.19, 0.138, 0, 0.006], [1.08, 0.172, 0.13, 0, 0.004], [0.98, 0.19, 0.148, 0.004, 0.006], [0.82, 0.222, 0.17, 0.02, 0.008], [0.66, 0.255, 0.185, 0.05, 0.0], [0.58, 0.268, 0.19, 0.06, 0]].map((v) => v as [number, number, number, number?, number?]), bumps: [[38, 0.76, 0.13, 0.22, 0.05], [-60, 0.7, 0.1, 0.16, 0.03]], hem: [[-180, 0.6], [-70, 0.58], [-44, 0.575], [-30, 0.6], [-18, 0.575], [-4, 0.6], [30, 0.64], [60, 0.665], [120, 0.62]],
      layers: [{ folds: [fold([[-12, 1.04], [-19, 0.85], [-24, 0.56]], 0.042, 0.05, [0.1, 1]), fold([[4, 1.0], [-2, 0.82], [-3, 0.56]], 0.05, 0.05, [0.05, 1]), fold([[-34, 1.02], [-44, 0.82], [-50, 0.56]], 0.036, 0.036, [0.1, 1]), fold([[30, 1.05], [42, 0.9], [50, 0.72]], 0.03, 0.012, [0.3, 0.2]), fold([[78, 1.02], [84, 0.84], [90, 0.6]], 0.034, 0.03, [0.1, 1]), ...drops(110, 290, 5, 1.04, 0.58, { h: 0.034, w: 0.04, seed: 4, out: 0.1 }), fold([[-40, 1.4], [-20, 1.24], [10, 1.12]], 0.022, 0.014), fold([[-60, 1.2], [-30, 1.1], [0, 1.08]], 0.02, 0.012), fold([[60, 1.3], [50, 1.16], [30, 1.07]], 0.022, 0.014)] }] });
    for (const [S, E, G, e, q] of [[j.shoulderR, j.elbowR, j.handR, -1, 3], [j.shoulderL, j.elbowL, j.handL, 1, 7]] as Array<[V3, V3, V3, number, number]>) {
      tubeCloth(s, C, S, lerp(S, E, 0.42), lerp(S, E, 0.74), { r: [0.09, 0.083, 0.082], amp: 0.007, n: 4, seed: q, cuff: false });
      crisp(s, 0.012, () => { const d = norm(sub(E, S)), u: V3 = norm([d[2], 0.01, -d[0]]), v: V3 = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]]; for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, P = (r: number, t: number): V3 => add(add(lerp(S, E, t), [u[0] * Math.cos(a) * r, u[1] * Math.cos(a) * r, u[2] * Math.cos(a) * r]), [v[0] * Math.sin(a) * r, v[1] * Math.sin(a) * r, v[2] * Math.sin(a) * r]); s.tube([P(0.071, 0.6), P(0.073, 0.76), P(0.07, 0.86 + 0.05 * (i % 2))], [0.026, 0.022, 0.005], { k: 0.008 }); } }); void e;
    }
    // bagpipe: bag of two swollen halves, mouth pipe, drone, chanter with a bell
    crisp(s, 0.014, () => {
      s.ell(W(0.055, 1.275, 0.215), [0.066, 0.115, 0.075], { k: 0.012, rz: 0 }); s.ell(W(0.170, 1.215, 0.200), [0.098, 0.13, 0.092], { k: 0.012 }); s.tube([W(0.065, 1.185, 0.240), W(0.125, 1.105, 0.200), W(0.165, 1.055, 0.170)], [0.055, 0.052, 0.03], { k: 0.02 });
      const m = H(-0.012, -0.075, 0.12), b0 = W(0.035, 1.35, 0.225); s.tube([m, lerp(m, b0, 0.5), b0], [0.028, 0.021, 0.019], { k: 0.004 }); s.ring(m, 0.02, 0.009, norm(sub(m, b0)), { k: 0.003 });
      const d0 = W(-0.005, 1.32, 0.205), d1 = add(m, W(-0.075, -0.125, 0.0)); s.tube([d0, lerp(d0, d1, 0.5), d1], [0.02, 0.024, 0.036], { k: 0.004 }); s.ring(d1, 0.029, 0.01, norm(sub(d1, d0)), { k: 0.003 });
      const G = j.gripL, u = norm(sub(G, W(0.12, 1.14, 0.18))), P = (t: number): V3 => [G[0] + u[0] * t, G[1] + u[1] * t, G[2] + u[2] * t]; s.tube([P(-0.22), P(-0.1), P(0.02), P(0.13), P(0.19), P(0.215)], [0.022, 0.019, 0.02, 0.024, 0.044, 0.05], { k: 0.003 }); s.ring(P(0.215), 0.046, 0.011, u, { k: 0.004 }); s.ring(P(-0.16), 0.022, 0.007, u, { k: 0.003 }); s.ring(P(0.09), 0.024, 0.006, u, { k: 0.003 }); s.limb(P(0.225), P(0.3), 0.036, 0.046, { k: 0.004, cut: true });
    });
    // hose with a fold at the knee; soft boots crumpled round the ankle, their toes long and pointed
    crisp(s, 0.013, () => { for (const [Kn, F, e] of [[j.kneeR, j.footR, -1], [j.kneeL, j.footL, 1]] as Array<[V3, V3, number]>) {
      const f = norm(W(0.86, e < 0 ? -0.28 : -0.05, 0.42)), g = (t: number, y: number): V3 => add(F, [f[0] * t, f[1] * t + y, f[2] * t]); s.tube([lerp(F, Kn, 0.05), F, g(0.03, -0.035)], [0.055, 0.056, 0.055], { k: 0.012 });
      s.tube([g(-0.045, -0.035), g(0.03, -0.034), g(0.11, -0.05), g(0.18, -0.062), g(0.235, e < 0 ? -0.04 : -0.062)], [0.044, 0.053, 0.048, 0.036, 0.012], { k: 0.014 });
      const d = norm(sub(Kn, F)); for (let i = 0; i < 5; i++) s.ring(add(lerp(F, Kn, 0.03 + i * 0.075), W(0.006 * Math.sin(i * 2.4), 0, 0.006 * Math.cos(i * 1.9))), 0.055 + 0.005 * Math.sin(i * 2 + e), 0.0125 + 0.003 * Math.sin(i * 3.1), norm(add(d, W(0.28 * Math.sin(i * 2.7 + e), 0, 0.2 * Math.cos(i * 1.7)))), { k: 0.008 });
    } });
    crisp(s, 0.012, () => { for (const [T, Kn] of [[j.pelvis, j.kneeR], [j.pelvis, j.kneeL]] as Array<[V3, V3]>) { s.limb(lerp(T, Kn, 0.35), lerp(T, Kn, 0.95), 0.092, 0.068, { k: 0.04 }); s.ell(add(Kn, W(0.008, 0.01, 0.008)), [0.058, 0.066, 0.06], { k: 0.04 }); }; });
  }));
  // the scroll: HIER SANG | SEIN LIED | ZUM 1. MAL
  band(s, [[-1.02, 0.97], [-0.86, 1.4], [-0.56, 1.76], [-0.3, 1.92]], 0.27, (t) => -0.17 + 0.03 * Math.sin(t * 3), 'HIER SANG', 0.185, 0.03);
  band(s, [[-1.0, 0.32], [-0.82, 0.62], [-0.56, 0.86], [-0.4, 1.2], [-0.3, 1.42]], 0.27, (t) => -0.12 - 0.05 * t, 'SEIN LIED', 0.185, 0.04);
  band(s, [[-0.42, 0.03], [-0.22, 0.12], [-0.02, 0.29], [0.13, 0.5]], 0.28, (t) => -0.1 - 0.06 * t, 'ZUM', 0.215, 0.06);
  band(s, [[0.46, 0.7], [0.7, 0.62], [0.89, 0.42], [1.0, 0.16]], 0.27, (t) => -0.16 + 0.05 * t, '1. MAL', 0.18, 0.05);
  s.piece(() => { s.sheet([[[-1.06, 1.02, -0.17], [-0.92, 0.84, -0.19]], [[-1.04, 0.66, -0.2], [-0.84, 0.66, -0.2]], [[-1.0, 0.34, -0.14], [-0.8, 0.5, -0.15]]], 0.04, { k: 0.004 }); s.sheet([[[0.05, 0.6, -0.17], [0.2, 0.42, -0.17]], [[0.2, 0.68, -0.21], [0.3, 0.5, -0.21]], [[0.48, 0.82, -0.17], [0.46, 0.57, -0.17]]], 0.04, { k: 0.004 }); }, 0.02);
}
void plate;
export default works({ id: 'lieber-augustin', name: 'Der liebe Augustin', place: 'Griechengasse 9', artist: 'C. Bachma… (signature)', year: 'not established', photo: 'augustin-griechengasse', x: 536.27, z: -516.42, y: 6.62, facing: bearing(-51.1), fixed: true,
  about: 'The ballad singer of the plague year 1679 strides along with his bagpipe. The gilded letters on the wooden scroll say that he first sang his song here.', build: augustin });

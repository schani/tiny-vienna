import type { Work } from '../lib/work.ts';
import { drape } from '../lib/drape.ts';
import { around, arc, sleeve, type Ctx } from './park-lib.ts';
import { add, bearing, cross, crisp, headOf, lerp, mul, norm, strand, sub, SIDES, TAU, type Fig, type Sculpt, type V3 } from './jus-lib.ts';

/** Shared by the works of the Deutschmeister monument (jus-dm*.ts). */
export const BRONZE = 'dmBronze';
import { TONES } from '../lib/materials.ts';
// dark brown bronze, verdigris wherever rain runs
TONES.dmBronze ??= { base: '#616b65', cav: '#26231f', top: '#8ab9aa' };
TONES.dmPatina ??= { base: '#6aa08d', cav: '#2b3f37', top: '#93cab5' };
/** middle of the monument from the laser model; it looks along the square to the south-east, away from the barracks */
export const DM: Pick<Work, 'place' | 'artist' | 'year' | 'photo' | 'x' | 'z' | 'facing' | 'series'> = { place: 'Deutschmeisterplatz', artist: 'Johannes Benk and Theodor Weber', year: '1906', photo: 'jus-deutschmeister', x: -144.8, z: -1222.85, facing: bearing(34.6) };

/** point of the round bay before the middle block: t = -1 .. 1 across, d = distance before its face at height 1.58 */
export function bay(t: number, d = 0): V3 {
  const w = 1.14, z0 = 1.12, h = 0.9, R = (w * w + h * h) / (2 * h), A = Math.asin(w / R), a = A * t, c = z0 + h - R;
  return [Math.sin(a) * (R + d), 0, c + Math.cos(a) * (R + d)];
}
/** oak leaf from p along d, lying on n: rib and rounded lobes */
export function oak(s: Sculpt, p: V3, d0: V3, n: V3, l: number, w: number) {
  const d = norm(d0), x = norm(cross(n, d)), up = norm(cross(d, x)), at = (u: number, v: number, h = 0): V3 => add(p, add(add(mul(d, u * l), mul(x, v * w)), mul(up, h + 0.012 * Math.sin(u * 3))));
  s.tube([at(0, 0, 0.004), at(0.5, 0, 0.008), at(1, 0, 0.0)], [w * 0.2, w * 0.3, w * 0.13], { k: 0.004, squash: [up, 0.4] });
  for (const q of SIDES) for (const [u, r, e] of [[0.25, 0.17, 0.36], [0.5, 0.2, 0.5], [0.74, 0.17, 0.4]]) s.limb(at(u - 0.05, 0), at(u + 0.08, q * e), w * r * 1.1, w * r * 0.85, { k: 0.004, squash: [up, 0.42] });
}
/** flintlock from the butt a to the muzzle b */
export function musket(s: Sculpt, a: V3, b: V3, k = 1) {
  const d = norm(sub(b, a)), L = Math.hypot(...sub(b, a)), u = norm(cross(cross(d, [0, 1, 0.01]), d)), p = (t: number, y = 0): V3 => add(a, add(mul(d, t * L), mul(u, y * k)));
  crisp(s, 0.016 * k, () => {
    s.tube([p(0, -0.06), p(0.08, -0.05), p(0.2, -0.012), p(0.3, 0), p(0.62, 0), p(0.86, 0.0)], [0.05, 0.045, 0.026, 0.026, 0.021, 0.017].map((r) => r * k), { k: 0.006 });
    s.tube([p(0.24, 0.018), p(1, 0.018)], 0.0125 * k, { k: 0.003 }); s.tube([p(0.36, -0.024), p(0.97, -0.018)], 0.005 * k, { k: 0.003 });
    for (const t of [0.46, 0.64, 0.84]) s.ring(p(t, 0.004), 0.025 * k, 0.006 * k, d, { k: 0.003 });
    s.tube([p(0.27, -0.02), p(0.29, -0.055), p(0.33, -0.052), p(0.345, -0.02)], 0.006 * k, { k: 0.003 });
    s.tube([p(0.26, 0.022), p(0.27, 0.07), p(0.295, 0.075)], 0.01 * k, { k: 0.004 });
  });
}
/** shako: r = radius at the brim, h = height, flare of the crown; peak, cords, cockade; `crest` = fur roach over it, `oakSprig` = field sign */
export function shako(c: Fig, o: { h?: number; flare?: number; crest?: boolean; sprig?: boolean; back?: number } = {}) {
  const { s } = c, H = headOf(c), h = o.h ?? 0.19, f = o.flare ?? 1.16, b = o.back ?? 0.1, y0 = 0.062, P = (a: number, y: number, r = 1): V3 => { const q = 0.104 + (0.104 * f - 0.104) * (y / h); return H(Math.sin(a) * q * r * 0.96, y0 + y, Math.cos(a) * q * r * 1.1 - 0.012 - b * y); };
  s.piece(() => {
    for (let i = 0; i < 8; i++) { const c0 = (u: number) => H(0, y0 + u * h, -0.012 - b * u * h); s.drum(c0(i / 8 - 0.02), c0((i + 1) / 8), 0.104 + (0.104 * f - 0.104) * ((i + 0.5) / 8), { k: 0.012 }); }
    for (const [y, r] of [[0.012, 0.011], [h - 0.012, 0.012]]) s.tube(Array.from({ length: 29 }, (_, i) => P((i / 28) * TAU, y, 1.02)), r, { k: 0.004 });
    // round peak
    s.sheet([0, 0.5, 1].map((t) => [-1, -0.6, -0.2, 0.2, 0.6, 1].map((u) => { const a = u * 1.15, q = P(a, 0.004, 1.0 + 0.42 * t * Math.cos(u * 1.35)); return add(q, mul(H.u, -0.035 * t * Math.cos(u * 1.2))); })), 0.01, { k: 0.004 });
    // plate, cockade, slung cord, chin strap
    s.ell(P(0, h * 0.45, 1.01), [0.034, 0.045, 0.012], { k: 0.004 }); s.ell(P(0, h * 0.86, 1.04), [0.024, 0.026, 0.014], { k: 0.004 });
    for (let k = 0; k < 2; k++) s.tube(Array.from({ length: 13 }, (_, i) => { const u = (i / 12) * 2 - 1; return P(u * 1.5, h * (0.86 - 0.34 * (1 - u * u)) - k * 0.017, 1.035); }), 0.006, { k: 0.003, wrinkle: { n: 30, amp: 0.0015 } } as never);
    for (const e of SIDES) s.tube([P(e * 1.5, 0.01, 1.02), H(e * 0.092, -0.03, 0.03), H(e * 0.05, -0.115, 0.062), H(0, -0.13, 0.072)], 0.0065, { k: 0.003 });
  }, 0.0115);
  if (o.crest) s.piece(() => { // tall roach of fur standing round the crown
    for (let i = 0; i < 30; i++) { const u = (i / 29) * 2 - 1, a = u * 1.45, L = 0.1 + 0.13 * Math.cos(u * 1.35); for (const z of [-0.03, 0.0, 0.03]) { const w = 0.012 * Math.sin(i * 2.3 + z * 90); strand(s, [H(Math.sin(a) * 0.105, y0 + h * 0.35 + Math.cos(a) * h * 0.66, -0.02 + z - b * h), H(Math.sin(a) * (0.128 + L * 0.12) + w, y0 + h * 0.5 + Math.cos(a) * (h * 0.7 + L * 0.5), -0.025 + z * 1.3 - b * h), H(Math.sin(a) * (0.125 + L * 0.16) - w, y0 + h * 0.62 + Math.cos(a) * (h * 0.7 + L), 0.005 + z * 1.5 - b * h)], [0.015, 0.016, 0.005], { k: 0.003 }); } }
  }, 0.0115);
  if (o.sprig) s.piece(() => { const q = P(0.0, h, 1.0); s.ball(add(q, mul(H.u, 0.02)), 0.032, { k: 0.004 }); for (let i = 0; i < 6; i++) { const a = -1.2 + i * 0.48; oak(s, add(q, [0, 0.02, 0]), norm(add([0, Math.cos(a) * 1.1, 0], mul(H.x, Math.sin(a)))), [0.1, 0.1, 1], 0.14, 0.08); } }, 0.0105);
}
/** field cap of 1880 with folded sides, small peak and oak sprig */
export function fieldCap(c: Fig) {
  const { s } = c, H = headOf(c), P = (a: number, y: number, r = 1): V3 => H(Math.sin(a) * 0.1 * r * 0.98, 0.055 + y, Math.cos(a) * 0.115 * r - 0.012 - y * 0.08);
  s.piece(() => {
    for (const [a, b, r] of [[0.05, 0.11, 0.106], [0.1, 0.15, 0.102], [0.14, 0.168, 0.094]]) s.drum(H(0, a, -0.012 - a * 0.05), H(0, b, -0.014 - b * 0.08), r, { k: 0.012 });
    s.tube(Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * TAU; return P(a, 0.052 - 0.028 * Math.cos(a), 1.06); }), 0.009, { k: 0.006 });
    for (const [a, y] of [[-0.12, 0.02], [0.12, 0.02]]) s.ball(P(a, y, 1.08), 0.007, { k: 0.002 });
    s.sheet([0, 0.5, 1].map((t) => [-1, -0.5, 0, 0.5, 1].map((u) => add(P(u * 0.95, 0.0, 1.0 + 0.36 * t * Math.cos(u * 1.3)), mul(H.u, -0.028 * t)))), 0.01, { k: 0.004 });
    for (let i = 0; i < 4; i++) oak(s, P(1.35, 0.03 + i * 0.01, 1.08), add(mul(H.u, 1), mul(H.f, 0.5 - i * 0.35)), H.x, 0.1, 0.05);
  }, 0.0105);
}
/** lapels, buttons and belts of a soldier's coat on the breast */
export function harness(c: Fig, o: { double?: boolean; belts?: boolean; waist?: boolean } = {}) {
  const { s, F, T } = c;
  crisp(s, 0.012, () => {
    for (let i = 0; i < 7; i++) for (const e of o.double === false ? [0] : SIDES) s.ball(F(e * (0.045 + 0.012 * i * 0.6), 0.09 + i * 0.058, 0.026), 0.0125, { k: 0.003 });
    s.tube([F(0.012, 0.03, 0.022), F(0.014, 0.25, 0.024), F(0.02, 0.48, 0.016)], 0.0075, { k: 0.006 });
    if (o.belts !== false) for (const e of SIDES) s.tube([F(e * 0.13, 0.5, 0.024), F(e * 0.02, 0.32, 0.034), F(-e * 0.13, 0.1, 0.028)], 0.021, { k: 0.004, squash: [[0, 0, 1], 0.4] });
    if (o.waist !== false) s.tube(Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * TAU; return T(Math.sin(a) * 0.172, 0.06, Math.cos(a) * 0.145); }), 0.02, { k: 0.005 });
  });
}
/** soldier's jacket or coat body, loose over the belt, with wrinkled sleeves and wide trousers tucked into gaiters or boots */
export function jacket(c: Fig, o: { w?: number; belt?: number; low?: number; amp?: number; seed?: number; sleeves?: [boolean, boolean]; legs?: number; end?: number } = {}) {
  const { s } = c, q = { ...c, H: headOf(c) } as unknown as Ctx, w = o.w ?? 1, b = o.belt ?? 0.07, A = (y: number, rx: number, rz: number, z = 0) => arc(q, y, rx * w, rz * w, 0, z);
  drape(s, [A(0.545, 0.085, 0.072, -0.008), A(0.505, 0.165, 0.098, -0.008), A(0.44, 0.186, 0.13, 0), A(0.34, 0.182, 0.15, 0.004), A(0.2, 0.176, 0.152, 0.008), A(b + 0.05, 0.172, 0.148, 0.004), A(b, 0.158, 0.136), A(b - 0.05, 0.176, 0.152), ...(o.low === undefined ? [] : [A(o.low, 0.205, 0.185)])], { closed: true, clear: false, folds: 9, amp: o.amp ?? 0.014, thick: 0.03, seed: o.seed ?? 3, hem: 0.01 } as never);
  s.limb(c.T(0, 0.38, 0), c.T(0, 0.08, 0), 0.13, 0.12, { k: 0.03, squash: [[0, 0, 1], 0.85] });
  for (const [i, e] of SIDES.entries()) { if (o.sleeves?.[i] !== false) sleeve(q, e, 0.066, { amp: 0.014, folds: 5, end: 1.86 }); const S = e > 0 ? c.j.shoulderL : c.j.shoulderR; s.ball(add(S, [0, -0.01, 0]), 0.075, { k: 0.04 }); }
  if (o.legs) for (const e of SIDES) { const [K, F] = e > 0 ? [c.j.kneeL, c.j.footL] : [c.j.kneeR, c.j.footR], P = c.T(e * 0.088, -0.02, 0), r = o.legs, t = o.end ?? 0.45; around(s, [P, lerp(P, K, 0.5), K, lerp(K, F, t * 0.6), lerp(K, F, t)], [r * 1.25, r * 1.12, r * 0.95, r * 0.92, r * 0.72], { folds: 6, amp: 0.014, top: 0.35, seed: 5 + e, hem: 0.01 }); s.limb(lerp(P, K, 0.6), lerp(K, F, t * 0.5), r * 0.96, r * 0.9, { k: 0.02, wrinkle: { n: 5, amp: 0.009, phase: e } }); s.ball(add(K, [0, 0, 0.01]), r * 0.98, { k: 0.03 }); }
}
/** breast plate under the helmet of the trophy */
export const cuirass = (s: Sculpt) => { s.ell([0, -0.17, -0.02], [0.17, 0.08, 0.1], { k: 0.02 }); };
void lerp;
export default [] satisfies Work[];

import { add, cross, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import { hoop } from '../lib/drape.ts';
import { spline } from '../lib/head.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { leaf, scroll } from '../ornament.ts';
import { works } from '../lib/work.ts';
import { garland } from './equestrian.ts';
import { pinions } from './museum-lib.ts';
import { lionHead, paw } from './palace-lib.ts';
import { D2R, SIDES, TAU, headOf, lace, man, mass, pose, say, veil, type Ctx, type V2 } from './park-lib.ts';
import { moustache } from './park-ring.ts';

/** Liebenberg monument: granite obelisk, bronze lion, medallion held by two genii, gilt Victory. Front +z to the Ring. */
const RED = '#7b5a4f', RD = '#6d4f46', ST = '#b3ab9a', DK = '#3c4641', GR = '#6f978a';
const sq = (h: number, d = h): V2[] => [[-h, d], [h, d], [h, -d], [-h, -d]];
const tier = (s: Sculpt, y: number, l: Array<[number, number, number, string?]>, m = RED) => { for (const [a, b, h, t] of l) { s.frustum(sq(a), sq(b), y, y + h, t ?? m); y += h; } return y; };
/** drop of acanthus and fruit on a flat bronze strip */
function strip(s: Sculpt, x: number, y0: number, y1: number, z: number) {
  s.block([x, (y0 + y1) / 2, z], [0.25, y1 - y0, 0.03], DK); s.block([x, y0 + 0.03, z + 0.02], [0.3, 0.07, 0.07], DK); s.block([x, y1 - 0.03, z + 0.02], [0.3, 0.07, 0.07], DK);
  for (let r = 0; r < 3; r++) for (const a of [-0.75, -0.4, 0, 0.4, 0.75]) leaf(s, [x, y0 + 0.08 + r * 0.03, z + 0.03 + r * 0.008], [Math.sin(a), Math.cos(a), 0.12], [0, 0, 1], 0.36 - r * 0.09 - Math.abs(a) * 0.1, 0.05, { m: DK });
  for (let i = 0; i < 5; i++) { const y = y0 + 0.55 + i * 0.13; for (const q of SIDES) leaf(s, [x, y, z + 0.02], [q * 0.8, 0.6, 0.1], [0, 0, 1], 0.12, 0.028, { m: DK }); s.drum([x, y + 0.02, z + 0.02], [x, y + 0.02, z + 0.05], 0.022, { m: DK }); }
  for (const q of SIDES) scroll(s, [x + q * 0.06, y1 - 0.12, z + 0.02], [q, 0, 0], [0, 1, 0], 0.05, q, { m: DK, w: 0.014 } as never);
}
function lion(s: Sculpt) {
  // lying across the front step, right paw forward on a captured shield; local +z = the way the body points (to the viewer's left)
  s.tone = GR;
  s.at({ pos: [0.14, 0.86, 2.78], ry: -84, scale: 1.17 }, () => {
    s.piece(() => {
      const o = { k: 0.07 };
      s.tube([[0, 0.36, -0.86], [0, 0.4, -0.6], [0, 0.38, -0.2], [0, 0.42, 0.15], [0, 0.52, 0.42]], [0.2, 0.25, 0.25, 0.28, 0.3], o); s.ell([0, 0.24, -0.25], [0.24, 0.24, 0.6], o);
      for (let i = 0; i < 6; i++) for (const q of SIDES) s.tube([[q * 0.2, 0.55, -0.32 + i * 0.08], [q * 0.262, 0.38, -0.36 + i * 0.09], [q * 0.22, 0.2, -0.38 + i * 0.09]], [0.01, 0.014, 0.01], { k: 0.03 });
      // neck
      s.tube([[0, 0.5, 0.38], [0, 0.72, 0.52], [0.02, 0.92, 0.6]], [0.31, 0.27, 0.2], o);
      // hind legs folded
      for (const q of SIDES) { s.ell([q * 0.23, 0.36, -0.62], [0.12, 0.29, 0.27], { k: 0.07 }); s.tube([[q * 0.27, 0.56, -0.44], [q * 0.3, 0.32, -0.32], [q * 0.3, 0.14, -0.52], [q * 0.29, 0.1, -0.3]], [0.12, 0.1, 0.075, 0.075], { k: 0.04 }); paw(s, [q * 0.29, 0.075, -0.26], [q * 0.1, 0, 1], [0, 1, 0], 0.085, 0.013); }
      // his right foreleg stretched out level, the left one reaching down on the shield toward the viewer
      s.tube([[-0.2, 0.42, 0.45], [-0.26, 0.2, 0.55], [-0.24, 0.1, 0.9], [-0.22, 0.1, 1.2]], [0.17, 0.13, 0.09, 0.08], { k: 0.05 }); paw(s, [-0.22, 0.085, 1.24], [0.05, 0, 1], [0, 1, 0], 0.1, 0.013);
      s.tube([[0.2, 0.46, 0.42], [0.36, 0.34, 0.6], [0.56, 0.12, 0.74], [0.74, -0.08, 0.86]], [0.18, 0.15, 0.1, 0.085], { k: 0.05 }); paw(s, [0.76, -0.11, 0.88], [0.8, -0.35, 0.45], [0.35, 1, 0], 0.1, 0.013);
      // shaggy fringes along the arms and elbows, tail with its tuft
      s.detail(() => { for (let i = 0; i < 26; i++) { const t = i / 25, q = i % 2 ? 1 : -1, a: V3 = [q * (0.24 + 0.05 * t), 0.5 - 0.24 * t, 0.3 + 0.3 * t]; s.tube([a, add(a, [q * 0.03, -0.08, -0.03]), add(a, [q * 0.01, -0.17, 0.01 * (i % 3)])], [0.022, 0.028, 0.008], { k: 0.01 }); } for (let i = 0; i < 18; i++) { const z = -0.3 + i * 0.045, q = i % 2 ? 1 : -1; s.tube([[q * 0.14, 0.12, z], [q * 0.17, 0.09, z + 0.04], [q * 0.13, 0.05, z + 0.09]], [0.03, 0.026, 0.01], { k: 0.01 }); } }, 0.015, 0.8);
      const t = spline([[0.02, 0.34, -0.98], [0.1, 0.14, -1.16], [0.2, 0.06, -1.4], [0.26, 0.1, -1.66], [0.22, 0.24, -1.72], [0.22, 0.2, -1.5], [0.26, 0.1, -1.36]], 4); s.tube(t, t.map((_, i) => 0.05 - 0.018 * (i / (t.length - 1))), { k: 0.03 }); for (let i = 0; i < 7; i++) { const a = i * 0.9, e: V3 = [0.26, 0.1, -1.36]; s.tube([e, add(e, [Math.cos(a) * 0.04, Math.sin(a) * 0.03 - 0.01, 0.07]), add(e, [Math.cos(a) * 0.02, Math.sin(a) * 0.015 - 0.03, 0.16])], [0.03, 0.035, 0.008], { k: 0.008 }); }
      s.at({ pos: [0.03, 0.98, 0.68], scale: 1.42 }, () => lionHead(s, [0, 0, 0], [0.42, 0.06, 1], [0, 1, 0], 0.55, 0.0125));
      // mane in long locks over neck, chest and shoulders
      s.detail(() => { for (let L = 0; L < 5; L++) for (let i = 0; i < 17; i++) { const a = (i / 17 + L * 0.03) * TAU, u = L / 4, r = 0.24 + 0.09 * u, c: V3 = [0.02 * (1 - u), 0.93 - 0.42 * u, 0.6 - 0.14 * u], P = (k: number, dy: number, w: number): V3 => add(c, [Math.sin(a + w) * r * k, dy, Math.cos(a + w) * r * k * 1.02]); s.tube(spline([P(0.88, 0.04, 0), P(1.1, -0.05, 0.1), P(1.08, -0.15, -0.08), P(1.1, -0.26, 0.06)], 2), [0.03, 0.036, 0.042, 0.04, 0.034, 0.022, 0.008], { k: 0.01 }); } }, 0.0155, 0.8);
    }, 0.026);
  });
  // shield with a turban helmet, quiver and staff beneath it
  s.piece(() => {
    const c: V3 = [-1.12, 0.66, 3.56], n = norm([-0.08, 0.72, 0.66]), x = norm(cross([0, 1, 0], n)), y = cross(n, x);
    s.ell(c, [0.42, 0.42, 0.075], { k: 0.01, basis: [x, y, n] } as never); for (const [r, t] of [[0.405, 0.02], [0.3, 0.012], [0.15, 0.012]]) s.ring(add(c, mul(n, r > 0.35 ? 0.02 : r > 0.2 ? 0.052 : 0.07)), r, t, n, { k: 0.006 });
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, p = add(c, add(mul(n, 0.045), add(mul(x, Math.cos(a) * 0.35), mul(y, Math.sin(a) * 0.35)))); s.ell(p, [0.035, 0.02, 0.014], { k: 0.006, basis: [x, y, n] } as never); }
    s.ell([-1.58, 0.55, 3.42], [0.17, 0.14, 0.16], { k: 0.02 }); for (let i = 0; i < 4; i++) s.ring([-1.58, 0.5 + i * 0.03, 3.4], 0.165 - i * 0.015, 0.03, norm([0.2 * (i % 2 ? 1 : -1), 1, 0.1]), { k: 0.008 }); s.limb([-1.61, 0.66, 3.4], [-1.72, 0.74, 3.38], 0.04, 0.015, { k: 0.01 });
    s.limb([-1.35, 0.47, 3.78], [-0.62, 0.5, 3.5], 0.035, 0.045, { k: 0.01 }); s.limb([-1.45, 0.46, 3.66], [-0.55, 0.46, 3.34], 0.022, 0.022, { k: 0.01 });
  }, 0.018);
}
function stone(s: Sculpt) {
  s.nearTris = 92000; s.farTris = 5000;
  // two pale steps, red granite base
  s.block([0, 0.1, 0], [8.1, 0.66, 8.1], ST); s.block([0, 0.64, 0], [6.6, 0.42, 6.6], ST);
  let y = tier(s, 0.85, [[2.24, 2.24, 0.24], [2.24, 2.14, 0.08], [2.08, 2.08, 0.34], [2.1, 2.2, 0.06], [2.22, 2.22, 0.1]]);
  y = tier(s, y, [[1.62, 1.62, 0.12], [1.6, 1.44, 0.09], [1.3, 1.3, 1.28], [1.32, 1.42, 0.07], [1.5, 1.5, 0.07], [1.5, 1.42, 0.05]]);
  // pilaster bronzes and the tablets
  for (let e = 0; e < 4; e++) s.at({ ry: e * 90, pos: [0, 0, 0] }, () => { for (const q of SIDES) { s.block([q * 0.9, 1.84, 1.38], [0.44, 0.1, 0.24], RED); strip(s, q * 0.9, 1.88, 3.1, 1.32); } });
  for (const [ry, t] of [[0, [['JOHANN ANDREAS', 0.82, 0.085], ['VON LIEBENBERG,', 0.98, 0.12], ['BÜRGERMEISTER VON WIEN', 1.0, 0.075], ['IM JAHRE MDCLXXXIII.', 0.9, 0.075]]], [180, []]] as Array<[number, Array<[string, number, number]>]>) s.at({ ry }, () => {
    s.block([0, 2.5, 1.32], [1.3, 0.8, 0.05], DK); s.block([0, 2.5, 1.345], [1.16, 0.66, 0.02], '#465049');
    for (const q of SIDES) { s.block([q * 0.62, 2.5, 1.35], [0.05, 0.8, 0.06], DK); s.block([0, 2.5 + q * 0.375, 1.35], [1.3, 0.05, 0.06], DK); for (const v of SIDES) { scroll(s, [q * 0.68, 2.5 + v * 0.3, 1.34], [q, 0, 0], [0, v, 0], 0.07, q * v, { m: DK, w: 0.018 } as never); scroll(s, [q * 0.28, 2.5 + v * 0.43, 1.34], [q, 0, 0], [0, v, 0], 0.06, q * v, { m: DK, w: 0.018 } as never); } }
    t.forEach(([a, w, h], i) => say(s, a, [0, 2.73 - i * 0.155, 1.356], h, w, '#1d2320', { depth: 0.012 }));
  });
  // pier with the medallion, obelisk, cornice
  y = tier(s, y, [[0.92, 0.92, 0.1], [0.9, 0.76, 0.1], [0.72, 0.7, 1.72]]);
  y = tier(s, y, [[0.72, 0.8, 0.05, DK], [0.82, 0.82, 0.05, DK], [0.8, 0.68, 0.06, DK]]);
  const y5 = y; y = tier(s, y, [[0.66, 0.64, 0.22], [0.6, 0.44, 3.35], [0.5, 0.5, 0.07], [0.46, 0.46, 0.42], [0.48, 0.6, 0.1], [0.62, 0.66, 0.05], [0.72, 0.72, 0.09], [0.78, 0.9, 0.08], [0.94, 0.94, 0.09]], RD);
  s.block([0, y5 + 2.2, 0], [1.02, 0.018, 1.02], '#5b423a');
  // bronze festoons and palmettes under the cornice
  for (let e = 0; e < 4; e++) s.at({ ry: e * 90, pos: [0, 0, 0] }, () => { garland(s, [[-0.42, y - 0.42, 0.47], [-0.2, y - 0.6, 0.53], [0, y - 0.66, 0.54], [0.2, y - 0.6, 0.53], [0.42, y - 0.42, 0.47]], 0.05, { m: DK }); garland(s, [[-0.44, y - 0.42, 0.46], [-0.46, y - 0.62, 0.48], [-0.45, y - 0.88, 0.47]], 0.045, { m: DK }); for (let i = 0; i < 4; i++) for (const a of [-0.7, 0, 0.7]) leaf(s, [-0.36 + i * 0.24, y - 0.37, 0.5], [Math.sin(a), Math.cos(a), 0.3], [0, 0, 1], 0.09, 0.02, { m: DK }); });
  y = tier(s, y, [[0.72, 0.72, 0.14], [0.6, 0.6, 0.12]], RED); y = tier(s, y, [[0.56, 0.52, 0.06, '#4e6b60'], [0.5, 0.36, 0.05, '#4e6b60']]);
  // bronze capital: round shaft on corner scrolls, acanthus, swags, wreath below the gilt foot
  const C = '#47594f'; s.lathe([[0.4, y - 0.02], [0.35, y + 0.12], [0.315, y + 0.4], [0.31, y + 0.62], [0.33, y + 0.64], [0.33, y + 0.68], [0.31, y + 0.7], [0.32, y + 0.78], [0.38, y + 0.82], [0.4, y + 0.88], [0.38, y + 0.93], [0, y + 0.93]], C, 40);
  for (let i = 0; i < 36; i++) { const a = (i / 36) * TAU, p: V3 = [Math.sin(a) * 0.4, y + 0.88, Math.cos(a) * 0.4]; leaf(s, p, [Math.cos(a), 0.35 * (i % 2 ? 1 : -1), -Math.sin(a)], [Math.sin(a), 0, Math.cos(a)], 0.11, 0.022, { m: C }); }
  for (let e = 0; e < 8; e++) { const a = (e / 8) * TAU, u: V3 = [Math.sin(a), 0, Math.cos(a)], t: V3 = [u[2], 0, -u[0]]; for (const b of [-0.35, 0, 0.35]) leaf(s, add(mul(u, 0.37), [0, y + 0.03, 0]), norm(add([0, 1, 0], mul(t, b))), u, 0.34 - Math.abs(b) * 0.25, 0.055, { m: GR }); const w = (e + 1) / 8 * TAU, v: V3 = [Math.sin(w), 0, Math.cos(w)], h = norm(add(u, v)); if (e % 2 === 0) garland(s, [add(mul(u, 0.32), [0, y + 0.6, 0]), add(mul(h, 0.35), [0, y + 0.48, 0]), add(mul(v, 0.33), [0, y + 0.45, 0])], 0.03, { m: C }); }
  s.tone = GR; s.piece(() => { for (let e = 0; e < 4; e++) { const a = (45 + e * 90) * D2R, u: V3 = [Math.sin(a), 0, Math.cos(a)], P = (r: number, h: number): V3 => add(mul(u, r), [0, y + h, 0]); const p = [...spline([P(0.33, 0.62), P(0.4, 0.56), P(0.36, 0.42), P(0.44, 0.28), P(0.62, 0.2)], 3), ...Array.from({ length: 9 }, (_, i) => { const b = 1.4 - i * 0.75, r = 0.095 * (1 - i * 0.085); return P(0.62 + Math.cos(b) * r, 0.1 + Math.sin(b) * r); })]; s.tube(p, p.map((_, i) => 0.032 - 0.0008 * i), { k: 0.008 }); s.ball(P(0.39, 0.63), 0.045, { k: 0.01 }); s.tube([P(0.46, 0.26), P(0.54, 0.34), P(0.56, 0.42)], [0.025, 0.022, 0.008], { k: 0.01 }); } }, 0.016);
  s.lathe([[0.3, y + 0.92], [0.3, y + 1.04], [0, y + 1.04]], 'gold', 36);
  lion(s);
  // trophy of arms on the rear step
  s.tone = GR; s.piece(() => { s.drum([0.1, 1.86, -1.95], [0.35, 1.98, -1.75], 0.24, { k: 0.01 }); s.ring([0.12, 1.87, -1.93], 0.24, 0.02, norm([0.25, 0.12, 0.2]), { k: 0.005 }); s.ell([-0.25, 1.84, -1.85], [0.2, 0.2, 0.2], { k: 0.02 }); for (let i = 0; i < 3; i++) s.ring([-0.25, 1.78 + i * 0.05, -1.85], 0.2 - i * 0.02, 0.035, norm([0.2 * (i % 2 ? 1 : -1), 1, 0]), { k: 0.008 }); s.limb([-0.25, 2.02, -1.85], [-0.25, 2.2, -1.83], 0.05, 0.012, { k: 0.02 }); s.limb([-0.6, 1.72, -2.0], [0.55, 2.35, -1.66], 0.024, 0.024, { k: 0.008 }); s.limb([0.6, 1.72, -2.0], [-0.45, 2.4, -1.66], 0.024, 0.024, { k: 0.008 }); s.sheet([[[0.2, 2.3, -1.66], [0.5, 2.34, -1.7]], [[0.3, 2.05, -1.74], [0.62, 2.0, -1.8]], [[0.45, 1.75, -1.85], [0.75, 1.72, -1.95]]], 0.03, { k: 0.01 }); }, 0.022);
}
function putti(s: Sculpt) {
  s.nearTris = 66000; s.farTris = 5000; s.headFocus = 1.5 as never;
  const Y = 3.54, G = '#5f8377', z0 = 0.71;
  // oval plate and laurel wreath
  const P = (a: number, r = 1, z = z0 + 0.05): V3 => [Math.sin(a) * 0.53 * r, 4.68 + Math.cos(a) * 0.68 * r, z];
  s.piece(() => s.ell([0, 4.68, z0], [0.52, 0.67, 0.035], { m: '#39423e', k: 0.01 }), 0.03);
  for (const q of SIDES) { s.piece(() => s.tube(Array.from({ length: 22 }, (_, i) => P(Math.PI + q * (0.03 + (i / 21) * (Math.PI - 0.03)))), 0.034, { m: DK }), 0.02);
    for (let i = 0; i < 27; i++) for (let c = 0; c < 4; c++) { const a = Math.PI + q * (0.02 + ((i + (c % 2) * 0.5) / 27) * (Math.PI - 0.06)), p = P(a), d = norm(sub(P(a + q * 0.02), p)), o = norm(sub(p, [0, 4.68, p[2]])), u = (c - 1.5) / 1.5; leaf(s, add(p, add(mul(o, u * 0.03), [0, 0, 0.018 - Math.abs(u) * 0.012])), norm(add(d, add(mul(o, u * 0.34), [0, 0, 0.16]))), norm(add([0, 0, 1], mul(o, u * 0.6))), 0.135, 0.027, { m: DK }); } }
  s.piece(() => { for (const q of SIDES) { s.tube([[0, 4.0, z0 + 0.07], [q * 0.06, 4.04, z0 + 0.1], [q * 0.13, 4.0, z0 + 0.09], [q * 0.05, 3.98, z0 + 0.09]], 0.018, { m: DK, k: 0.006 }); s.tube([[0, 4.0, z0 + 0.08], [q * 0.08, 3.9, z0 + 0.08], [q * 0.17, 3.86, z0 + 0.07]], 0.018, { m: DK, k: 0.006 }); } }, 0.013);
  // gilt half-length portrait
  const K = 1.62; s.tone = 'gold';
  s.at({ pos: [-0.02, 4.88 - 1.67 * K, z0 + 0.0] }, () => man(s, K, { muscle: 0, hair: 'none', headScale: 1.2, head: { yaw: 24, pitch: -2 }, age: 0.3, traits: { nose: 1.12, long: 0.97, brow: 0.9 } as never, handL: [0.3, 0.9, 0], handR: [-0.3, 0.9, 0] }, (c: Ctx) => {
    const { H, T } = c, S = c.s;
    c.s.slab(T(0, 0.38, 0.0), [0.44, 0.3, 0.26], 0.06, { k: 0.06 });
    const cut = (y: number) => S.slab(T(0, y, 0), [2, 1.6, 2], 0.004, { cut: true, k: 0.008 }); cut(-0.4); for (const q of SIDES) S.slab(T(q * 1.065, 0.4, 0), [1.68, 3, 3], 0.03, { cut: true, k: 0.03 }); for (const q of SIDES) S.at({ pos: T(q * 0.15, 0.425, 0), rz: q * 40 }, () => S.slab([0, -0.8, 0], [2, 1.6, 2], 0.01, { cut: true, k: 0.02 })); S.slab([0, 1.2, -1.04], [2, 4, 2], 0.004, { cut: true, k: 0.005 });
    c.f(() => {
      mass(c, { brow: 0.55, temple: 0.45, thick: () => 0.012, wave: 0.4, nape: -1, burns: -0.4 }); moustache(c, { w: 0.036, drop: 0.004, r: 0.0055, up: 0.006, n: 3 }); s.tube([H(0, -0.082, 0.104), H(0, -0.1, 0.108)], [0.007, 0.003], { k: 0.003 });
      s.ell(H(0, 0.075, -0.02), [0.082, 0.06, 0.098], { k: 0.008 }); s.tube(hoop([0, 0, 0], 0.081, 0.1, -110, 110, 14).map((q) => H(q[0], 0.085 - 0.02 * Math.cos(q[2] * 9), q[2] - 0.018)), 0.006, { k: 0.003 });
      for (const q of SIDES) s.tube([[0.07, 0.07, -0.012], [0.09, 0.02, -0.006], [0.098, -0.05, 0.0], [0.09, -0.1, 0.004]].map(([x, y, z]) => H(q * x, y, z + (q > 0 ? 0.026 : 0))), [0.022, 0.03, 0.033, 0.026], { k: 0.012 });
      for (const q of SIDES) for (let i = 0; i < 9; i++) { const a = i * 0.16, x = q * (0.082 + 0.018 * Math.sin(a * 2)), z = 0.026 + (q > 0 ? 0.034 : 0) - i * (q > 0 ? 0.01 : 0.012), w = 0.014 * Math.sin(i * 2.2), p = spline([H(q * 0.072, 0.075, z - 0.014), H(x * 1.1 + w * 0.5, 0.03, z - 0.004), H(x * 1.12 - w, -0.025, z + 0.014), H(x * 1.2 + w, -0.07, z + 0.004), H(x * 1.16 - w, -0.105, z + 0.018), H(x * 1.0, -0.12, z + 0.008), H(x * 0.93, -0.1, z + 0.026)], 3); s.tube(p, p.map((_, k) => 0.0185 * (1 - 0.4 * (k / (p.length - 1)) ** 2) * (1 + 0.26 * Math.sin(k * 1.5 + i * 0.9))), { k: 0.004 }); }
    });
    // broad lace collar
    S.detail(() => { const C = [0.655, 0.6, 0.52, 0.425].map((y, r) => hoop([0, 0, 0], 0.075 + r * 0.05, 0.075 + r * 0.04, -78 + r * 6, 78 - r * 6, 16).map((q) => T(q[0], y + 0.13 * (r / 3) * Math.abs(q[0] / 0.21) ** 2, q[2] + 0.012))); S.sheet(C, 0.02, { k: 0.006 }); for (let i = 0; i < 11; i++) { const p = C[3][3 + i]; S.ball(add(p, [0, -0.008, 0.004]), 0.016, { k: 0.004 }); S.ball(add(lerp(C[2][3 + i], C[3][3 + i], 0.4), [0, 0, 0.012]), 0.01, { k: 0.004 }); } }, 0.012, 0.8);
  }));
  // two winged boys kneel at the sides
  s.tone = G;
  for (const q of SIDES) {
    const m = (v: V3): V3 => [v[0] * q, v[1], v[2]], D = m;
    const R = q > 0, up = R ? { handR: m([0.53, 5.0, 0.84]), elbowR: D([0.7, -0.5, -0.4]), palmR: { palm: D([-0.9, 0, 0]), dir: D([-0.2, 0.9, 0.2]), curl: 0.5 }, handL: m([0.4, 3.93, 1.24]), elbowL: D([0.6, -0.2, 0.8]), footL: m([1.27, 3.61, 1.16]), kneeL: D([-0.9, -0.6, 0.2]), footR: m([1.5, 3.61, 0.86]), kneeR: D([-1, -0.4, 0]) }
      : { handL: m([0.55, 4.9, 0.82]), elbowL: D([0.7, -0.5, -0.4]), palmL: { palm: D([-0.9, 0, 0]), dir: D([-0.2, 0.9, 0.2]), curl: 0.5 }, handR: m([-0.02, 4.13, 1.16]), elbowR: D([0.4, -0.8, 0.6]), palmR: { palm: [0, -1, 0] as V3, dir: [0.9, -0.2, 0] as V3, curl: 0.3 }, footR: m([1.2, 3.61, 1.16]), kneeR: D([-0.9, -0.6, 0.2]), footL: m([1.42, 3.61, 0.84]), kneeL: D([-1, -0.4, 0]) };
    pose(s, { child: true, p: m([0.86, 3.98, 1.0]), up: D(R ? [-0.2, 0.96, 0] : [-0.3, 0.94, 0]), front: D(R ? [-0.85, 0, 0.5] : [-0.97, 0, -0.15]), look: D(R ? [-0.8, 0.25, 0.45] : [-0.75, 0.5, -0.35]), k: 1.04, cell: 0.015, girth: 0.84, hair: 'curly', headScale: 0.96, ...up }, ({ L }) => {
      const wing = (r: V3, a: V3[], e: V3[], f: V3) => pinions(s, a.map((v) => L(m(add(r, v)))), e.map((v) => L(m(add(r, v)))), 0.0135, { n: 9, w: 0.05, face: norm(sub(L(m(add(r, f))), L(m(r)))) });
      wing([0.78, 4.42, 1.1], [[0, 0, 0], [0.18, 0.1, 0.05], [0.42, 0.04, 0.05]], [[0.06, -0.24, 0.02], [0.28, -0.25, 0.04], [0.5, -0.2, 0.05], [0.72, -0.1, 0.03]], [0.1, 0.15, 1]);
      wing([0.8, 4.44, 0.86], [[0, 0, 0], [0.14, 0.17, -0.06], [0.34, 0.22, -0.1]], [[0.1, -0.16, -0.04], [0.32, -0.1, -0.08], [0.5, 0.04, -0.1], [0.62, 0.2, -0.12]], [0.1, 0.1, 1]);
    });
  }
  // the bowed shield with the family's arms
  s.at({ pos: [0.05, Y + 0.33, 1.14], rx: -18, rz: 14 }, () => { s.tone = '#46544e'; s.piece(() => {
    const X = (u: number, v: number): V3 => { const w = 0.34 * (v > 0 ? 1 - 0.16 * v : 1 - 0.55 * v * v), y = 0.25 * v + (v > 0.5 ? -0.035 * Math.cos(u * Math.PI) : 0) - (v < 0 ? 0.09 * v * v * (1 - u * u) : 0); return [u * w, y, 0.07 - 0.12 * u * u]; };
    s.sheet([1, 0.72, 0.4, 0, -0.4, -0.72, -0.95].map((v) => Array.from({ length: 13 }, (_, i) => X(i / 6 - 1, v))), 0.03, { k: 0.006 });
    const e = [...Array.from({ length: 13 }, (_, i) => X(i / 6 - 1, 1)), ...[0.72, 0.4, 0, -0.4, -0.72, -0.95].map((v) => X(1, v)), ...Array.from({ length: 13 }, (_, i) => X(1 - i / 6, -0.95)), ...[-0.72, -0.4, 0, 0.4, 0.72, 1].map((v) => X(-1, v))]; s.tube(e, 0.02, { k: 0.005 });
    s.tube([X(0, 0.95), X(0, 0), X(0, -0.9)].map((v) => add(v, [0, 0, 0.014])), 0.013, { k: 0.004 }); s.tube([X(-0.95, 0.05), X(-0.5, 0.05), X(0, 0.05), X(0.5, 0.05), X(0.95, 0.05)].map((v) => add(v, [0, 0, 0.014])), 0.013, { k: 0.004 });
    for (const [u, v] of [[-0.48, 0.5], [0.48, -0.36]]) { const c = add(X(u, v), [0, 0, 0.02]); s.tube([add(c, [0.02, -0.09, 0]), add(c, [-0.01, -0.02, 0.008]), add(c, [0.02, 0.06, 0.008]), add(c, [-0.02, 0.09, 0])], [0.018, 0.028, 0.026, 0.02], { k: 0.006 }); for (const [a, b] of [[-0.07, 0.05], [-0.07, 0.0], [0.05, -0.1], [-0.05, -0.1]]) s.tube([add(c, [0, b * 0.5, 0]), add(c, [a * 0.6, b * 0.9, 0.006]), add(c, [a, b, 0])], [0.012, 0.011, 0.006], { k: 0.004 }); s.tube([add(c, [0.03, -0.06, 0]), add(c, [0.08, -0.02, 0]), add(c, [0.07, 0.06, 0])], [0.01, 0.01, 0.014], { k: 0.004 }); }
  }, 0.013); });
}
function victoria(s: Sculpt) {
  s.nearTris = 60000; s.farTris = 5000; s.headFocus = 1.5 as never; s.tone = 'gold';
  const Y = 11.0, K = 1.42, A = (x: number, y: number, z: number): V3 => [x, Y + y, z];
  pose(s, { p: A(0, 1.36, 0), up: [0.03, 0.99, 0.02], front: [0, 0, 1], look: [-0.42, -0.22, 0.88], k: K, cell: 0.0165, female: true, dress: 'nude', hair: 'wavy', headScale: 0.98, age: 0.02, side: -3,
    handR: A(-0.4, 2.86, 0.16), elbowR: [-1, -0.1, 0.1], palmR: { palm: [0.5, 0.2, 0.8], dir: [0.2, 0.9, 0.2], curl: 0.6 }, handL: A(0.42, 1.3, 0.2), elbowL: [1, 0, -0.5], palmL: { palm: [-0.8, 0, 0.3], dir: [0, -0.95, 0.3], curl: 0.6 },
    footL: A(0.1, 0.1, -0.02), kneeL: [0.1, 0, 1], footR: A(-0.12, 0.1, 0.12), kneeR: [-0.1, 0, 1], toes: 12 }, ({ j, L }) => {
    const H = headOf(j), B = (x: number, y: number, z: number) => L(A(x, y, z));
    s.piece(() => { for (let i = 0; i < 18; i++) { const a = ((i + 0.5) / 18) * TAU, q = i % 2 ? 1 : -1, W = (b: number, h: number, k: number) => H(Math.sin(b) * 0.093 * k, 0.08 + h, -0.012 + Math.cos(b) * 0.105 * k); s.tube([W(a, 0, 1), W(a - 0.25 * Math.sign(Math.sin(a) || 1), 0.012 + q * 0.012, 1.16), W(a - 0.5 * Math.sign(Math.sin(a) || 1), 0.04 + q * 0.02, 1.26)], [0.008, 0.016, 0.004], { k: 0.003 }); } s.ell(H(0, 0.0, -0.115), [0.045, 0.045, 0.04], { k: 0.01 }); }, 0.0085);
    // wreath of laurel in the right hand, open at the top
    const h = B(-0.4, 2.96, 0.2), x: V3 = norm([0.8, 0.1, 0.55]), y: V3 = norm([-0.15, 0.95, -0.25]);
    s.piece(() => { for (const q of SIDES) for (let i = 0; i < 12; i++) { const a = -Math.PI / 2 + q * (0.05 + i * 0.235), c = add(h, mul(y, 0.13)), p = (b: number, r: number): V3 => add(c, add(mul(x, Math.cos(b) * r), mul(y, Math.sin(b) * r))); s.limb(p(a, 0.15), p(a + q * 0.24, 0.15), 0.009, 0.008, { k: 0.003 }); for (const e of SIDES) s.tube([p(a, 0.15), p(a + q * 0.22, 0.15 + e * 0.026), p(a + q * 0.4, 0.15 + e * 0.04)], [0.007, 0.016, 0.003], { k: 0.003 }); } }, 0.0085);
    // palm branch in the left, chain of flowers round the hips
    s.piece(() => { const p = spline([B(0.38, 1.22, 0.26), B(0.5, 1.45, 0.2), B(0.68, 1.66, 0.1), B(0.84, 1.76, 0.0)], 5); s.tube(p, 0.011, { k: 0.004 }); for (let i = 3; i < p.length; i++) for (const q of SIDES) { const d = norm(sub(p[i], p[i - 1])), n = norm(cross(d, [0, 0.2, 1])); s.tube([p[i], add(p[i], add(mul(d, 0.09), mul(n, q * 0.03))), add(p[i], add(mul(d, 0.17), mul(n, q * 0.026)))], [0.008, 0.013, 0.004], { k: 0.003 }); } const T = (a: number, yy: number) => add(j.pelvis, [Math.sin(a) * 0.158, yy, Math.cos(a) * 0.125]); for (let i = 0; i < 22; i++) { const a = -1.7 + (i / 21) * 3.4; s.ball(T(a, 0.09 - 0.05 * Math.cos(a) + 0.03 * Math.sin(a)), i % 7 === 3 ? 0.02 : 0.011, { k: 0.004 }); } }, 0.0085);
    for (const q of SIDES) { const f: V3 = norm([-q * 0.35, 0.1, 0.9]); pinions(s, [B(q * 0.12, 2.0, -0.2), B(q * 0.34, 2.36, -0.42), B(q * 0.72, 2.52, -0.62), B(q * 1.24, 2.78, -0.9)], [B(q * 0.14, 1.34, -0.3), B(q * 0.42, 1.42, -0.5), B(q * 0.78, 1.8, -0.72), B(q * 1.12, 2.34, -0.9), B(q * 1.38, 2.86, -1.0)], 0.0145, { n: 20, w: 0.07, face: f }); }
  });
  // cloth slipping from the hips, knotted on the right, its end blowing back over the capital
  const R = (y: number, rx: number, rz: number, a: number, b: number, x = 0, z = 0) => hoop(A(x, y, z), rx, rz, a, b, 16);
  veil(s, [R(1.52, 0.225, 0.175, -70, 290), R(1.34, 0.25, 0.21, -72, 288, 0, 0.005), R(1.05, 0.25, 0.225, -68, 284, 0, 0.02), R(0.75, 0.215, 0.205, -62, 282, 0, 0.04), R(0.45, 0.19, 0.18, -56, 280, 0.0, 0.02), R(0.22, 0.23, 0.215, -44, 276, 0.03, -0.01)], { folds: 17, amp: 0.034, seed: 6, top: 0.55, drift: 3.2, thick: 0.032 }, 0.0205);
  s.detail(() => { for (let i = 0; i < 9; i++) { const t = i / 8, a = (y: number, x: number, z: number) => A(x, y, z); const p = spline([a(1.52 - 0.02 * i, 0.26, 0.02), a(1.42 - 0.1 * t, 0.14, 0.23), a(1.34 - 0.17 * t, -0.06, 0.262), a(1.4 - 0.14 * t, -0.25, 0.12)], 3); s.tube(p, p.map(() => 0.021), { k: 0.012 }); } }, 0.017);
  veil(s, [[A(-0.24, 1.46, 0.1), A(-0.28, 1.48, 0.0)], [A(-0.36, 1.3, 0.16), A(-0.44, 1.32, -0.02)], [A(-0.4, 1.1, 0.12), A(-0.56, 1.06, -0.06)], [A(-0.34, 0.92, 0.1), A(-0.46, 0.84, -0.04)]], { folds: 4, amp: 0.07, seed: 3, top: 1 }, 0.02);
  veil(s, [[A(-0.22, 1.2, 0.02), A(-0.18, 1.2, -0.2)], [A(-0.36, 0.76, 0.06), A(-0.26, 0.76, -0.28)], [A(-0.34, 0.4, -0.02), A(-0.22, 0.38, -0.36)], [A(-0.44, 0.08, -0.08), A(-0.26, 0.06, -0.44)], [A(-0.62, -0.06, -0.2), A(-0.4, -0.08, -0.56)], [A(-0.78, -0.02, -0.3), A(-0.58, -0.06, -0.62)]], { folds: 6, amp: 0.07, seed: 8, top: 0.8 }, 0.022);
}
void lace;
const w = { place: 'Universitätsring', x: -613.6, z: -717.2, facing: 281, year: '1890', artist: 'Johann Silbernagl, Franz von Neumann', photo: 'liebenberg' };
export default works(
  { ...w, id: 'liebenberg', name: 'Liebenberg monument', clear: 5, about: 'Johann Andreas von Liebenberg was mayor of Vienna during the Ottoman siege of 1683 and died two days before the relief of the city. At the foot of the obelisk a lion rests its paw on a captured shield.', build: stone },
  { ...w, id: 'liebenberg-medaillon', name: 'Medallion of Liebenberg', fixed: true, about: 'Two genii hold the wreath around the gilt portrait of the mayor and the shield with his arms.', build: putti },
  { ...w, id: 'liebenberg-victoria', name: 'Victory', fixed: true, about: 'The gilt goddess of victory raises a laurel wreath toward the city.', build: victoria },
);

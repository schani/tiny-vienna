import { add, lerp, norm, type V3 } from '../lib/math.ts';
import { drape } from '../lib/drape.ts';
import { spline } from '../lib/head.ts';
import { leaf } from '../ornament.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { boot, bridle, cling, creases, forelock, garland, hanger, legOf, locks, mane, piping, rider, saddleCloth, sash, skirt, sleeve, steed, stirrup, strap } from './equestrian.ts';
import { D2R, SIDES, arc, buttons, ctxOf, cutRect, mass, pose, say, shawl, stud, type Pose, type V2 } from './park-lib.ts';

function pedestal(s: Sculpt) {
  const g = '#6d4a42', g2 = '#5d3f38', gr = '#8d8780', v = '#5f8f80', d = '#4c5f57';
  s.nearTris = 30000; s.farTris = 3500;
  // steps, base, shaft with chamfered corners, cornice and sloping cap; the ends face front and back
  const R = (a: number, b: number): V2[] => [[-a, b], [a, b], [a, -b], [-a, -b]], O = (a: number, b: number, c: number): V2[] => [[-a + c, b], [a - c, b], [a, b - c], [a, -b + c], [a - c, -b], [-a + c, -b], [-a, -b + c], [-a, b - c]];
  const st = (list: Array<[number, number, number, number, string?]>) => { let y = -0.1; for (const [e0, e1, h, c, m] of list) { const f = (e: number) => c ? O(1.12 + e, 2.05 + e, c) : R(1.12 + e, 2.05 + e); s.frustum(f(e0), f(e1), y, y + h, m ?? g); y += h; } };
  st([[0.95, 0.95, 0.3, 0, gr], [0.62, 0.62, 0.2, 0, gr], [0.4, 0.4, 0.5, 0], [0.4, 0.3, 0.06, 0], [0.26, 0.26, 0.22, 0], [0.26, 0.14, 0.12, 0], [0.12, 0.12, 0.1, 0], [0.0, 0.0, 2.1, 0.0], [0.0, 0.05, 0.05, 0], [0.08, 0.08, 0.08, 0], [0.1, 0.34, 0.12, 0, g2], [0.36, 0.38, 0.12, 0], [0.38, 0.1, 0.24, 0], [0.06, 0.06, 0.1, 0, g2]]);
  const Y = 4.21;
  s.frustum(R(1.12, 2.08), R(1.1, 2.06), Y, Y + 0.09, v);
  // bronze wreath of laurel round the foot of the shaft
  for (const q of SIDES) { garland(s, [[-1.24, 1.42, q * 2.18], [0, 1.42, q * 2.2], [1.24, 1.42, q * 2.18]], 0.075, { m: d, per: 7 }); garland(s, [[q * 1.25, 1.42, -2.15], [q * 1.27, 1.42, 0], [q * 1.25, 1.42, 2.15]], 0.075, { m: d, per: 10 }); }
  // tablet with the verse of Grillparzer
  s.block([0, 2.72, 2.06], [1.12, 1.16, 0.07], d); s.block([0, 2.72, 2.1], [1.0, 1.04, 0.02], '#5a6a62');
  s.at({ pos: [0, 0, 2.111] }, () => { for (const [t, y, w] of [['IN DEINEM', 2.86, 0.5], ['LAGER IST', 2.74, 0.5], ['OESTERREICH', 2.62, 0.62]] as const) say(s, t, [0, y, 0], 0.075, w, '#7d9187', { face: 'roman', depth: 0.008 });
    for (const q of SIDES) s.piece(() => { const p = Array.from({ length: 9 }, (_, i): V3 => { const a = (-160 + i * 19) * D2R; return [q * -Math.sin(a) * 0.4, 2.74 + Math.cos(a) * 0.42, 0.01]; }); s.tube(p, 0.012, { m: d }); p.forEach((c, i) => { for (const e of SIDES) { const a = (-160 + i * 19) * D2R + e * 0.5; s.ell(add(c, [q * -Math.cos(a) * 0.05, -Math.sin(a) * 0.05, 0.005]), [0.02, 0.05, 0.012], { m: d, k: 0.004, rz: 0 }); } }); }, 0.013); });
  // double eagle perched on trophies before the tablet
  s.tone = d;
  s.at({ pos: [0, 1.5, 2.36] }, () => {
    s.piece(() => {
      s.limb([0, 0.18, 0], [0, 0.52, 0.03], 0.13, 0.12, { k: 0.03 }); s.limb([0, 0.2, -0.02], [0, -0.02, 0.02], 0.1, 0.07, { k: 0.03 });
      for (const q of SIDES) {
        s.tube([[q * 0.04, 0.55, 0.03], [q * 0.09, 0.68, 0.05], [q * 0.1, 0.77, 0.07]], [0.075, 0.055, 0.052], { k: 0.02 }); s.tube([[q * 0.12, 0.785, 0.075], [q * 0.18, 0.78, 0.085], [q * 0.205, 0.74, 0.085]], [0.036, 0.024, 0.007], { k: 0.006 });
        s.tube([[q * 0.09, 0.16, 0.05], [q * 0.13, 0.06, 0.1], [q * 0.13, 0.0, 0.13]], [0.06, 0.035, 0.03], { k: 0.015 }); for (const e of [-1, 0, 1]) s.tube([[q * 0.13, 0.01, 0.13], [q * 0.13 + e * 0.04, 0.01, 0.2], [q * 0.13 + e * 0.05, -0.03, 0.22]], [0.018, 0.013, 0.004], { k: 0.005 });
        s.tube([[q * 0.08, 0.5, 0.0], [q * 0.34, 0.68, -0.02], [q * 0.72, 0.68, -0.02], [q * 1.05, 0.5, 0.0]], [0.09, 0.07, 0.055, 0.03], { k: 0.03, squash: [[0, 0, 1], 0.6] });
      }
      for (let i = 0; i < 40; i++) { const a = i * 2.4, y = 0.2 + 0.36 * (i / 40); s.ell([Math.sin(a) * 0.115, y, 0.02 + Math.cos(a) * 0.115], [0.026, 0.036, 0.018], { k: 0.004 }); }
    }, 0.02);
    // long feathers in three rows below the wing bone
    for (const q of SIDES) for (const [n, l, z, w] of [[13, 0.52, -0.01, 0.045], [12, 0.33, 0.02, 0.04], [11, 0.18, 0.045, 0.034]] as const) for (let i = 0; i < n; i++) { const t = i / (n - 1), x = 0.16 + 0.9 * t, y = 0.6 + 0.1 * Math.sin(Math.min(1, t * 1.15) * Math.PI) - 0.1 * t * t, a = 0.12 + 0.75 * t ** 1.5; leaf(s, [q * x, y, z], norm([q * Math.sin(a), -Math.cos(a), 0]), [0, 0, 1], l * (0.8 + 0.3 * Math.sin(t * 2.6)), w, { m: '#53655e' }); }
  });
  s.piece(() => { for (let i = 0; i < 9; i++) s.limb([-0.62 + 0.15 * i, 1.45 + 0.05 * Math.sin(i * 3), 2.3], [-0.2 + 0.05 * i + 0.3 * Math.sin(i * 2), 1.56, 2.52], 0.03, 0.02, { k: 0.01 }); s.ell([0, 1.47, 2.36], [0.55, 0.07, 0.17], { k: 0.03 }); }, 0.026);
}
/** the bronze reliefs of the long sides */
function reliefs(s: Sculpt) {
  const d = '#4c5f57';
  s.nearTris = 72000; s.farTris = 2500; s.tone = d;
  // long sides: his officers and his soldiers in bronze relief
  for (const q of SIDES) s.at({ pos: [q * 1.12, 1.52, 0], ry: q * 90 }, () => {
    s.block([0, 0.98, 0.0], [3.3, 1.86, 0.08], d); s.block([0, 0.98, 0.03], [3.14, 1.7, 0.03], '#475850');
    for (const y of [0.09, 1.87]) s.block([0, y, 0.05], [3.3, 0.08, 0.05], d);
    for (let i = 0; i < 8; i++) { const x = -1.3 + i * 0.371, b = i % 2, m = Math.sin(i * 2.3 + q), k = 0.84 + 0.05 * m;
      pose(s, { dress: 'trousers', hat: b ? 'kepi' : undefined, hair: 'short', beard: i % 3 === 0 ? 'moustache' : i % 3 === 1 ? 'sideburns' : undefined, k, cell: 0.024, p: [x, 0.13 + 0.96 * k, 0.05 + 0.06 * (1 - b)], front: [m * 0.9 - x * 0.3, 0, 1], look: [-x * 0.9 + m * 0.3, 0.1, 0.9], handR: [x - 0.18, 0.78 + 0.32 * b, 0.16], handL: [x + 0.17, 0.8, 0.17], footL: [x + 0.1, 0.18, 0.1], footR: [x - 0.09, 0.18, 0.06] } as Pose, (c) => {
        const t = ctxOf(s, c); s.detail(() => drape(s, [arc(t, 0.5, 0.16, 0.1), arc(t, 0.3, 0.17, 0.14), arc(t, 0.1, 0.155, 0.13), arc(t, -0.18 - 0.2 * b, 0.2, 0.17)], { closed: true, folds: 5, amp: 0.01, thick: 0.03, seed: i }), 0.026, 0.8);
        if (b) s.limb(t.T(-0.24, 0.62, 0.02), t.T(-0.2, -0.86, 0.12), 0.016, 0.022, { k: 0.004 });
      }); }
  });
}
/** horse and rider */
function riding(s: Sculpt) {
  const Y = 4.21, v = '#5f8f80';
  s.nearTris = 78000; s.farTris = 9000;
  // the field marshal on a horse at rest
  s.tone = v;
  s.at({ pos: [0, Y + 0.09, 0.1], scale: 1.86 }, () => s.piece(() => {
    const h = steed(s, { girth: 1.04, cut: 1.15, stallion: true, fl: { on: [0.17, 0, 0.62], can: 2, past: 22 }, fr: { on: [-0.15, 0, 0.34], can: 0, past: 22 }, hl: { on: [0.16, 0, -0.58], can: 14, past: 28 }, hr: { on: [-0.17, 0, -0.92], can: 6, past: 28 },
      neck: { a0: 62, a1: 46, w: 1.04, len: 1.1, yaw: 16 }, head: { nose: 56, size: 1.04, yaw: 16 } });
    s.detail(() => {
      mane(s, h, -1, 24, (t) => 0.44 - 0.1 * t, { wave: 0.03, r: 0.029, back: 0.45 });
      mane(s, h, 1, 13, () => 0.12, { wave: 0.012, r: 0.026, back: 0.6, seed: 5 });
      forelock(s, h, 6, 0.2, { sweep: -0.03 });
      const t = h.dock;
      locks(s, [add(t, [0, 0, 0.06]), add(t, [0, 0.07, -0.12]), add(t, [0, 0.02, -0.31]), add(t, [0, -0.26, -0.44]), add(t, [0.01, -0.58, -0.52]), add(t, [0.02, -0.84, -0.6])], [0.05, 0.066, 0.09, 0.11, 0.095, 0.03], 15, { wave: 0.8, w: 1.5, tip: 0.04 });
    }, 0.032, 0.8);
    const cl = saddleCloth(s, h, -0.6, 0.3, 1.36, { round: 0.02, drop: 0.36, folds: 3, amp: 0.01 });
    s.detail(() => {
      for (const c of cl) { const n = c.length - 1; piping(s, [...c.map((r) => r[0]).slice(4), ...c[n], ...c.map((r) => r[r.length - 1]).slice(4).reverse()], 0.013); piping(s, [...c.map((r) => r[3]).slice(6, n - 2), ...c[n - 3].slice(3, -3), ...c.map((r) => r[r.length - 4]).slice(6, n - 2).reverse()], 0.012); }
      strap(s, [h.B(0.3, 1.42, 0.36), h.B(0.32, 1.28, 0.6), h.B(0.23, 1.16, 0.84), h.B(0, 1.1, 0.98), h.B(-0.23, 1.16, 0.84), h.B(-0.32, 1.28, 0.6), h.B(-0.3, 1.42, 0.36)], 0.018);
      s.ball(cling(s, h.B(0, 1.1, 1.0), 0.006), 0.03, { k: 0.006 });
      strap(s, [h.B(0.38, 1.06, 0.2), h.B(0.32, 0.92, 0.2), h.B(0, 0.8, 0.2), h.B(-0.32, 0.92, 0.2), h.B(-0.38, 1.06, 0.2)], 0.024);
    }, 0.026, 0.8);
    const c = rider(s, h.B(0, 1.61, 0.0), 1.02, {
      girth: 0.98, headScale: 1.06, hair: 'none', age: 0.95, traits: { nose: 1.1, hook: 0.1, jaw: 1.05, hollow: 0.2, brow: 1.1 } as never, head: { yaw: 4, pitch: 10 }, lean: -2,
      handR: [-0.24, 1.47, 0.52], elbowR: [-0.8, -0.6, 0], palmR: { palm: [0.4, -0.75, 0.2], dir: [0.1, 0.15, 1], curl: 0.3, spread: 0.6 }, handL: [0.05, 1.08, 0.3], elbowL: [1, -0.3, -0.35], footL: [0.35, 0.16, 0.16], footR: [-0.35, 0.16, 0.16], kneeL: [0.4, 0.2, 1], kneeR: [-0.4, 0.2, 1],
    }, (c) => {
      const { s, j, T, H } = c;
      const G = drape(s, [arc(c, 0.6, 0.07, 0.064, 16, -0.01), arc(c, 0.555, 0.09, 0.08, 14, -0.01), arc(c, 0.5, 0.18, 0.115, 12), arc(c, 0.4, 0.19, 0.15, 9, 0.008), arc(c, 0.25, 0.186, 0.158, 4, 0.006), arc(c, 0.08, 0.172, 0.15, 2)], { folds: 7, amp: 0.01, top: 0.4, thick: 0.03, seed: 4, fall: 0.4 });
      creases(c, 0.14, 0.013);
      for (const sg of SIDES) {
        const [K, F] = legOf(j, sg);
        sleeve(c, sg, 0.06, { amp: 0.018, end: 1.92 });
        s.limb(lerp(T(sg * 0.09, 0, 0), K, 0.1), K, 0.106, 0.076, { k: 0.02, wrinkle: { n: 6, amp: 0.011, phase: sg } });
        const b = boot(c, sg, 0.8, 0.054, 0.07, { wrinkle: 0.009, top: 0.01 });
        c.p(() => stirrup(s, F, b.d, null));
        const S = skirt(c, sg, { knee: 0.34, side: 0.36, back: 0.42, amp: 0.05, folds: 6, y: 0.1, w: 0.176, hem: 0.03, a0: 48, behind: 0.25 });
        c.p(() => { const n = S.length - 1; s.tube(S[n], 0.014, { k: 0.004 }); s.tube(S.slice(2).map((r) => r[0]), 0.014, { k: 0.004 }); });
      }
      c.p(() => {
        shawl(c, G, { r0: 1.2, r1: 4.6, w: 0.08, notch: 0.2, t: 0.02 });
        for (const h of [0.565, 0.595, 0.622]) s.ring(T(0, h, 0.004), 0.064, 0.017, [0, 1, 0.12], { k: 0.005 });
        for (const q of SIDES) buttons(c, q * 0.06, 0.34, q * 0.045, 0.16, 4, 0.0125);
        sash(c, 0.115, 0.18, 5, 0.019, 0.006);
        hanger(s, T(0.2, 0.07, 0.1), [0.18, -0.9, -0.42], 0.84, [0, 0.4, 1], { basket: true });
        for (let i = 0; i < 3; i++) stud(s, T(0.07 + i * 0.045, 0.33, 0.2), 0.015);
      });
      c.f(() => {
        mass(c, { brow: 0.5, temple: 0.5, thick: () => 0.006, nape: -0.8, burns: -0.75 });
        for (const q of SIDES) for (let i = 0; i < 4; i++) s.tube([H(q * 0.004, -0.05 - i * 0.003, 0.106), H(q * 0.022, -0.055 - i * 0.004, 0.103), H(q * 0.046, -0.067 - i * 0.004, 0.086)], [0.007, 0.008, 0.003], { k: 0.003 });
        // general's hat worn fore and aft: brims turned up along the sides, peaks before and behind, cock's feathers over the crown
        const P = (x: number, y: number, z: number) => H(x, y - z * 0.1, z);
        s.ell(P(0, 0.1, -0.012), [0.092, 0.07, 0.108], { k: 0.006 });
        s.sheet(Array.from({ length: 4 }, (_, r) => Array.from({ length: 33 }, (_, i): V3 => { const a = (i / 32) * 2 * Math.PI, t = r / 3, fz = Math.abs(Math.cos(a)) ** 1.6; return P(Math.sin(a) * (0.086 + 0.05 * t * (1 - 0.5 * fz)), 0.062 + (0.085 * (1 - fz) - 0.03 * fz) * t ** 1.3, -0.01 + Math.cos(a) * (0.1 + 0.105 * t * fz)); })), 0.014, { k: 0.004 });
        for (let i = 0; i < 46; i++) { const a = i * 2.39996, u = (i + 0.5) / 46, r = 0.1 * Math.sqrt(u), x = Math.sin(a) * r, z = -0.012 + Math.cos(a) * r * 1.15, y = 0.2 - 0.6 * r * r / 0.1; s.tube([P(x * 0.55, y + 0.035, z * 0.6), P(x * 1.0, y + 0.03, z * 1.05), P(x * 1.18, y - 0.02, z * 1.22), P(x * 1.22, y - 0.065, z * 1.28)], [0.012, 0.016, 0.013, 0.004], { k: 0.003 }); }
      });
    });
    s.detail(() => bridle(s, h, { hand: c.W(add(c.j.gripL, [0, 0, 0.02])), curb: true, single: true, sag: 0.16, r: 0.011 }), 0.024, 0.8);
  }, 0.04));
  void spline; void cutRect;
}

export default works(
  { place: 'Stubenring', id: 'radetzky', name: 'Field Marshal Radetzky', artist: 'Kaspar von Zumbusch', year: '1892', photo: 'radetzky', x: 940.1, z: -428, facing: 280, clear: 4.5,
    about: 'Joseph Wenzel Radetzky led the Austrian army in Italy when he was over eighty. The monument stood Am Hof until 1912, then moved in front of the War Ministry.', build: riding },
  { place: 'Stubenring', id: 'radetzky-sockel', name: 'Pedestal of the Radetzky Monument', artist: 'Kaspar von Zumbusch', year: '1892', photo: 'radetzky', x: 940.1, z: -428, facing: 280, fixed: true,
    about: 'Red granite with a double eagle and a line by Grillparzer: "In your camp is Austria."', build: pedestal },
  { place: 'Stubenring', id: 'radetzky-reliefs', name: 'Reliefs of the Radetzky Monument', artist: 'Kaspar von Zumbusch', year: '1892', photo: 'radetzky', x: 940.1, z: -428, facing: 280, fixed: true,
    about: 'Officers and soldiers of the army in Italy.', build: reliefs },
);

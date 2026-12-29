import { add, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import { drape } from '../lib/drape.ts';
import { spline } from '../lib/head.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { cable, scroll } from '../ornament.ts';
import { SIDES, TAU, arc, man, mass, ribbonWall, sleeve, type V2 } from './park-lib.ts';
import { onlyNear, curls, throwOver } from './rest-lib.ts';
import { cat } from './rest-tiere.ts';

/** Mark Antony in his chariot, three lions in the yoke and one walking beside it (Arthur Strasser), on the white block beside the Secession. */
function group(s: Sculpt) {
  s.nearTris = 58000; s.farTris = 4000; s.tone = 'bronze';
  // yoke with its rams' heads, chains between the collars
  s.piece(() => {
    s.tube(spline([[-0.62, 0.98, 0.78], [-0.2, 1.08, 0.82], [0.12, 1.12, 0.86], [0.45, 1.1, 0.8], [0.86, 1.04, 0.76]], 4), 0.032, { k: 0.01 });
    for (const [x, y, z] of [[-0.2, 1.07, 1.0], [0.44, 1.09, 0.99]]) { s.tube([[x, y, z - 0.18], [x, y + 0.01, z]], [0.035, 0.05], { k: 0.01 }); s.ell([x, y - 0.01, z + 0.05], [0.045, 0.04, 0.06], { k: 0.012 }); for (const e of SIDES) s.tube(Array.from({ length: 9 }, (_, i): V3 => { const a = i * 0.7, r = 0.045 - i * 0.003; return [x + e * (0.03 + i * 0.004), y + 0.02 + Math.cos(a) * r, z - 0.02 - Math.sin(a) * r]; }), 0.014, { k: 0.004 }); }
    s.tube([[0.12, 0.62, -0.2], [0.12, 0.8, 0.3], [0.12, 1.08, 0.8]], [0.05, 0.04, 0.035], { k: 0.01 });
  }, 0.015);
  onlyNear(s, () => { for (const [a, b, sag] of [[[-0.18, 1.04, 1.04], [0.0, 0.98, 1.05], 0.05], [[0.42, 1.06, 1.03], [0.66, 0.98, 0.98], 0.07], [[-0.4, 0.9, 0.86], [-0.2, 1.02, 0.96], 0.06]] as [V3, V3, number][]) for (let i = 0; i < 9; i++) { const t = (i + 0.5) / 9, p = add(lerp(a, b, t), [0, -sag * 4 * t * (1 - t), 0]), d = norm(sub(b, a)), u: V3 = i % 2 ? [0, 1, 0] : [0, 0, 1]; cable(s, Array.from({ length: 9 }, (_, k): V3 => { const g = (k / 8) * TAU; return add(p, add(mul(d, Math.cos(g) * 0.021), mul(u, Math.sin(g) * 0.013))); }), 0.005, { n: 4, front: null }); } });
  chariot(s);
  antony(s);
}

/** lion in the middle and the lioness at his right, half a length behind */
function pair(s: Sculpt) {
  s.nearTris = 62000; s.farTris = 4500; s.tone = 'bronze';
  s.at({ pos: [0.16, 0, 0.62] }, () => cat(s, { male: true, open: 0.75, head: { yaw: 4, pitch: 9, y: 1.12, z: 0.98 }, step: [0.18, 0.06, 0.12, -0.2] }));
  s.at({ pos: [-0.52, 0, 0.34], ry: -3, scale: 0.96 }, () => cat(s, { head: { yaw: 4, pitch: 12, y: 0.98, z: 0.98 }, step: [-0.02, 0.1, -0.16, 0.14], tail: [[0, 0.88, -0.84], [-0.06, 0.66, -0.98], [-0.14, 0.42, -1.04], [-0.26, 0.36, -1.1], [-0.4, 0.42, -1.1]] }));
}
/** the lioness at his left and the one walking beside the wheel, looking up */
function others(s: Sculpt) {
  s.nearTris = 42000; s.farTris = 4000; s.tone = 'bronze';
  s.at({ pos: [0.8, 0, 0.28], ry: 5, scale: 0.97 }, () => cat(s, { open: 0.35, head: { yaw: -6, pitch: 0, y: 1.1, z: 0.96 }, step: [0.14, -0.04, 0.12, -0.14] }));
  s.at({ pos: [-1.02, 0, -0.6], ry: -4, scale: 0.92 }, () => cat(s, { head: { yaw: 26, pitch: -14, y: 1.14, z: 0.84, x: 0.03 }, step: [-0.02, 0.04, -0.05, 0.12] }));
}

function chariot(s: Sculpt) {
  const m = 'bronze', y0 = 0.42, Z = -0.62;
  for (const q of SIDES) s.at({ pos: [q * 0.66, y0, Z], rz: 90 }, () => {
    // broad-tyred wheel with four spokes and a hub
    const ring = (r: number, n = 36): V2[] => Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * TAU; return [Math.sin(a) * r, Math.cos(a) * r]; });
    s.at({ rx: -90 }, () => { ribbonWall(s, ring(0.33), ring(0.415), -0.055, 0.055, m); ribbonWall(s, ring(0.345), ring(0.4), -0.066, 0.066, m); });
    s.lathe([[0.075, -0.09], [0.09, -0.05], [0.09, 0.05], [0.075, 0.09], [0.05, 0.12], [0.0, 0.125]], m, 20);
    s.lathe([[0.0, -0.125], [0.05, -0.12], [0.075, -0.09]], m, 20);
    for (let i = 0; i < 4; i++) s.at({ ry: 45 + i * 90 }, () => s.piece(() => { s.tube([[0, 0, 0.06], [0, 0, 0.2], [0, 0, 0.35]], [0.045, 0.03, 0.046], { k: 0.006 }); s.ell([0, 0, 0.2], [0.042, 0.042, 0.03], { k: 0.006 }); }, 0.02));
  });
  s.block([0, y0, Z], [1.32, 0.07, 0.07], m);
  // chassis on a pillar of rings, floor and front board
  s.block([0, 0.3, Z + 0.1], [0.5, 0.6, 0.62], m); s.block([0, 0.64, -0.6], [0.92, 0.09, 1.1], m); s.block([0, 0.71, -0.5], [0.98, 0.05, 1.3], m);
  s.lathe([[0.1, 0.1], [0.13, 0.14], [0.1, 0.18], [0.13, 0.22], [0.1, 0.26], [0.13, 0.3], [0.1, 0.34], [0.13, 0.38], [0.1, 0.42], [0.12, 0.62]], m, 18, 0, 0.0);
  for (const q of SIDES) { cable(s, Array.from({ length: 13 }, (_, i): V3 => [q * 0.505 + q * 0.012, 0.64 + Math.cos((i / 12) * TAU) * 0.06, -0.1 + Math.sin((i / 12) * TAU) * 0.06]), 0.012, { front: null }); }
  // chair: seat, cushion rolls, high carved sides and back
  s.block([0, 0.9, -0.95], [0.9, 0.36, 0.66], m);
  s.piece(() => { s.slab([0, 1.13, -0.92], [0.94, 0.13, 0.7], 0.06, { k: 0.01 }); for (const q of SIDES) { s.ell([q * 0.44, 1.0, -0.42], [0.13, 0.11, 0.17], { k: 0.03 }); s.tube([[q * 0.36, 1.04, -0.32], [q * 0.44, 1.12, -0.42], [q * 0.53, 1.03, -0.4]], 0.02, { k: 0.02 }); } }, 0.022);
  s.block([0, 1.28, -1.26], [0.92, 0.42, 0.08], m);
  for (const q of SIDES) {
    s.block([q * 0.5, 1.42, -1.06], [0.08, 0.66, 0.4], m); s.block([q * 0.5, 1.76, -0.98], [0.085, 0.2, 0.3], m); s.block([q * 0.5, 1.875, -0.98], [0.1, 0.045, 0.32], m);
    s.at({ pos: [q * 0.5, 1.45, -0.86] }, () => { scroll(s, [0, 0.12, 0], [0, 0, -1], [0, 1, 0], 0.11, 1, { m, w: 0.08, front: null }); scroll(s, [0, -0.12, 0], [0, 0, -1], [0, -1, 0], 0.09, 1, { m, w: 0.08, front: null }); });
    // tassels and knobs down the edge of the chair
    s.piece(() => { for (let i = 0; i < 4; i++) { s.ball([q * 0.55, 1.68 - i * 0.12, -0.86 + 0.02 * (i % 2)], 0.034, { k: 0.01 }); s.tube([[q * 0.55, 1.62 - i * 0.12, -0.85], [q * 0.57, 1.55 - i * 0.12, -0.84]], [0.016, 0.03], { k: 0.01 }); } }, 0.014);
  }
}

function antony(s: Sculpt) {
  const K = 1.24, y = 1.33 - 0.66 * K;
  s.at({ pos: [0, y, -0.86], scale: K }, () => {
    s.block([0, 0.02, 0.38], [0.66, 0.06, 0.42], 'bronze');
    man(s, 1, {
      muscle: 0, hair: 'none', headScale: 1.19, pelvis: [0, 0.66, -0.06], lean: -9, twist: 2, side: 3, age: 0.5, girth: 1.3, neck: 0.0,
      head: { yaw: 6, pitch: 2, tilt: 2 }, traits: { nose: 1.12, hook: 0.3, long: 0.95, jaw: 1.24, chin: 1.2, lips: 1.1, brow: 1.2, hollow: -0.9, frown: 0.35, smile: -0.4 },
      footL: [0.17, 0.12, 0.44], footR: [-0.12, 0.12, 0.5], kneeL: [0.4, 0.5, 1], kneeR: [-0.3, 0.5, 1], toes: 14, level: 0.9,
      handL: [0.21, 1.08, 0.24], elbowL: [1, 0.35, 0.05], palmL: { palm: [-0.25, -0.85, -0.45], dir: [-0.7, -0.45, 0.45], curl: 0.4, spread: 0.2 },
      handR: [-0.45, 0.72, 0.2], elbowR: [-0.9, 0.1, -0.5], palmR: { palm: [0.3, -0.5, -0.4], dir: [0.1, -0.85, 0.45], curl: 0.5, spread: 0.15 },
    }, (c) => {
      const { j, T } = c, kL = j.kneeL, kR = j.kneeR;
      // tunic: round neck, heavy hanging folds, short sleeves
drape(s, [arc(c, 0.542, 0.098, 0.088, 0, 0.0), arc(c, 0.505, 0.175, 0.13, 0, 0.002), arc(c, 0.42, 0.222, 0.185, 0, 0.004), arc(c, 0.28, 0.225, 0.2, 0, 0.004), arc(c, 0.12, 0.235, 0.215, 0, 0.01), arc(c, -0.02, 0.25, 0.22, 0, 0.012)], { closed: true, folds: 13, amp: 0.004, top: 0.75, thick: 0.024, seed: 5, drift: 1.1, fall: 0.3 });
      for (const sg of SIDES) sleeve(c, sg, 0.09, { amp: 0.03, folds: 9, end: sg > 0 ? 0.72 : 0.52 });
      // the slack of the cloth hanging in curves from shoulder to shoulder
      throwOver(s, [[-0.19, 0.055], [-0.1, 0.012], [0, 0], [0.1, 0.012], [0.19, 0.055]].map(([x, u]) => [0.53, 0.45, 0.35, 0.24].map((y, i): V3 => T(x * (0.6 + 0.17 * i), y + u * (0.7 + i * 0.7) - (x === 0 ? 0.02 : 0), 0.03 + 0.012 * i))), { folds: 8, amp: 0.026, top: 1, seed: 4, clear: 0.02, fall: 0.1, drift: 0.7 }, 0.0135);
      // toga over the lap and legs to the feet
      throwOver(s, [
        [[0.3, 0.68, -0.18], [0.28, 0.84, 0.04], [0.12, 0.86, 0.2], [-0.05, 0.84, 0.22], [-0.2, 0.82, 0.16], [-0.32, 0.66, -0.1]],
        [[0.36, 0.6, -0.08], add(kL, [0.06, 0.08, -0.2]), add(kL, [-0.06, 0.1, -0.12]), [0.02, 0.64, 0.28], add(kR, [-0.02, 0.1, -0.14]), [-0.37, 0.54, 0.0]],
        [[0.38, 0.42, 0.05], add(kL, [0.13, 0.0, -0.02]), add(kL, [0.0, 0.07, 0.06]), [0.02, 0.5, 0.42], add(kR, [-0.02, 0.08, 0.06]), [-0.37, 0.4, 0.1]],
        [[0.39, 0.22, 0.1], add(kL, [0.12, -0.24, 0.02]), add(kL, [0.0, -0.2, 0.12]), [0.02, 0.28, 0.5], add(kR, [-0.03, -0.2, 0.12]), [-0.36, 0.22, 0.16]],
        [[0.4, 0.05, 0.12], [0.36, 0.07, 0.42], [0.18, 0.1, 0.52], [0.02, 0.09, 0.54], [-0.16, 0.12, 0.6], [-0.35, 0.05, 0.2]],
      ], { folds: 11, amp: 0.034, top: 0.6, seed: 9, drift: 1.6, hem: 0.02, fall: 0.3 }, 0.0165);
      // its upper edge, a thick roll of folds slung across the belly
      throwOver(s, [
        [[-0.33, 0.56, -0.05], [-0.34, 0.68, 0.06], [-0.33, 0.77, 0.12], [-0.29, 0.86, 0.12]], [[-0.16, 0.66, 0.26], [-0.17, 0.78, 0.27], [-0.17, 0.89, 0.25], [-0.16, 0.98, 0.22]], [[0.03, 0.68, 0.3], [0.02, 0.82, 0.3], [0.02, 0.95, 0.28], [0.02, 1.05, 0.24]], [[0.2, 0.72, 0.26], [0.2, 0.86, 0.25], [0.2, 0.99, 0.22], [0.18, 1.09, 0.18]], [[0.34, 0.74, 0.02], [0.34, 0.88, 0.0], [0.33, 1.0, -0.02], [0.3, 1.1, -0.04]],
      ], { folds: 7, amp: 0.036, top: 0.95, seed: 3, clear: 0.006, fall: 0.1, drift: 0.8 }, 0.014);
      c.f(() => { for (const e of SIDES) { s.ell(c.H(e * 0.043, -0.066, 0.018), [0.027, 0.036, 0.04], { k: 0.024 }); s.ell(c.H(e * 0.028, -0.107, 0.03), [0.03, 0.018, 0.032], { k: 0.02 }); } });
      c.f(() => { mass(c, { brow: 0.4, temple: 0.46, thick: () => 0.014, curl: [0.033, 0.009, 0.0035], nape: -0.9, burns: -0.35 }); curls(c, { n: 64, r: 0.0155, front: 56, nape: 200, lift: 0.014, seed: 4 }); });
    });
  });
}

const where = { place: 'Secession', artist: 'Arthur Strasser', year: '1899', x: -283.0, z: 614.0, y: 1.75, facing: 137, photo: 'marcanton', clear: 3 };
export default works({
  id: 'marc-anton', name: 'Marc-Anton-Gruppe', ...where,
  about: 'The Roman triumvir Mark Antony lounges in a chariot drawn by lions. The bronze won a medal at the Paris world exhibition of 1900.',
  build: group,
}, {
  id: 'marc-anton-gespann', name: 'Marc-Anton-Gruppe: Löwe und Löwin', ...where, about: 'A lion and a lioness of the team before the chariot.', build: pair,
}, {
  id: 'marc-anton-loewinnen', name: 'Marc-Anton-Gruppe: zwei Löwinnen', ...where, about: 'Two lionesses of the group; one walks beside the wheel and looks up at Mark Antony.', build: others,
});

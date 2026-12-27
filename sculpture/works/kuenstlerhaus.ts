import { add, cross, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import { drape, hoop } from '../lib/drape.ts';
import { human, type HumanOpt, type Joints } from '../lib/figure.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works, type Work } from '../lib/work.ts';
import { letter } from '../letters.ts';

const ST = '#d0c6b3', DK = '#b9ae9a';
type Fig = Joints & { H: (x: number, y: number, z: number) => V3 };
type Side = 1 | -1;

/** sleeve from the shoulder, its mouth hanging `drop` below the wrist */
function sleeve(s: Sculpt, j: Joints, q: Side, r: number, drop: number, end = 0.92) {
  const [S, E, W] = q > 0 ? [j.shoulderL, j.elbowL, j.handL] : [j.shoulderR, j.elbowR, j.handR];
  const at = (t: number) => (t < 1 ? lerp(S, E, t) : lerp(E, W, t - 1));
  const rails = [0.02, 0.5, 1, 1.5, 1 + end].map((t) => {
    const d = norm(sub(at(Math.min(2, t + 0.1)), at(Math.max(0, t - 0.1))));
    let dn = sub([0, -1, 0], mul(d, -d[1]));
    dn = Math.hypot(...dn) < 0.2 ? [0, 0, -1] : norm(dn);
    const x = cross(d, dn), f = drop * Math.max(0, (t - 0.6) / (0.4 + end)) ** 1.2, a = r * (1 + 0.15 * t);
    return Array.from({ length: 14 }, (_, i): V3 => { const w = (i / 14) * 2 * Math.PI, v = Math.sin(w); return add(at(t), add(add(mul(x, Math.cos(w) * a), mul(dn, v * a)), [0, v > 0 ? -v * f : 0, 0])); });
  });
  drape(s, rails, { closed: true, folds: 8, amp: 0.016, thick: 0.026, top: 0.6, clear: false, seed: 5 + q });
}
/** full knee-breeches gathered under the knee */
function breeches(s: Sculpt, j: Joints, q: Side) {
  const [K, F] = q > 0 ? [j.kneeL, j.footL] : [j.kneeR, j.footR];
  const P = add(j.pelvis, [q * 0.09, -0.02, 0]), k = lerp(K, F, 0.12);
  s.limb(P, lerp(P, k, 0.55), 0.125, 0.135, { k: 0.03, folds: { n: 9, amp: 0.012 } });
  s.limb(lerp(P, k, 0.55), k, 0.135, 0.088, { k: 0.03, folds: { n: 9, amp: 0.014 } });
  s.ring(k, 0.066, 0.016, norm(sub(K, F)), { k: 0.008 });
  for (const f of [-1, 1]) s.tube([add(k, [q * 0.065, 0, 0.03]), add(k, [q * 0.1, 0.02, 0.03 + f * 0.05]), add(k, [q * 0.09, -0.06, 0.03 + f * 0.05])], [0.012, 0.026, 0.012], { k: 0.006 });
}
/** short skirt of a doublet round the waist, its point in front */
const peplum = (s: Sculpt, j: Joints, l: number, point: number) => drape(s, [[0.1, 0.155, 0.128, 0], [0.02, 0.18, 0.15, 0.4], [-l, 0.21, 0.185, 1]].map(([y, rx, rz, v]) => hoop([0, 0, 0], rx, rz).map((p): V3 => add(j.pelvis, [p[0], y - point * v * Math.max(0, p[2] / rz) ** 4, p[2]]))), { closed: true, folds: 9, amp: 0.008, thick: 0.026, top: 0.5 });
const buttons = (s: Sculpt, j: Joints, y0: number, y1: number, n: number, z = 0.145) => { for (let i = 0; i < n; i++) s.ball(add(j.pelvis, [0, y0 + ((y1 - y0) * i) / (n - 1), z]), 0.012, { k: 0.002 }); };
const chain = (s: Sculpt, j: Joints, drop: number, m?: string) => {
  const c = j.chest;
  const P = (t: number): V3 => add(c, [t * 0.13, 0.17 - drop * (1 - t * t), 0.1 + 0.035 * (1 - t * t)]);
  for (let i = -8; i <= 8; i++) s.ball(P(i / 8), 0.013, { k: 0.002, m });
  s.drum(add(P(0), [0, -0.035, 0]), add(P(0), [0, -0.035, 0.018]), 0.032, { k: 0.004, m });
};

/** flat cap: soft crown over a turned-up brim */
function cap(s: Sculpt, f: Fig, r: number, tilt: number) {
  s.ell(f.H(0, 0.1, -0.015), [r * 0.95, 0.055, r * 1.08], { k: 0.012, rz: tilt });
  s.sheet([[0.93, 0.058], [1.12, 0.075], [1.2, 0.1]].map(([k, y]) => Array.from({ length: 25 }, (_, i): V3 => { const a = (i / 24) * 2 * Math.PI; return f.H(Math.sin(a) * r * k, y + 0.012 * Math.cos(2 * a) + Math.sin(a) * tilt * 0.002, Math.cos(a) * r * k * 1.12 - 0.012); })), 0.02, { k: 0.004 });
}

interface Def { id: string; name: string; full: string; by: string; year?: string; x: number; z: number; y: number; about: string; text?: [string, number]; o: HumanOpt; more: (s: Sculpt, f: Fig) => void; behind?: (s: Sculpt) => void }
/** figure 2.35 m high on a low plinth with the name cut into its front */
const artist = (d: Def): Work => ({
  id: d.id, name: d.full, place: 'Karlsplatz', artist: d.by, year: d.year ?? '', about: d.about, x: d.x, z: d.z, y: d.y, facing: 198, photo: d.id, series: 'Künstlerhaus',
  build: (s) => {
    s.nearTris = 60000;
    s.farTris = 7000;
    s.tone = ST;
    s.block([0, 0.1, 0], [1.1, 0.2, 0.86], ST);
    if (d.text) letter(s, d.text[0], [d.text[1], 0.1, 0.4315], 0.09, -0.98, '#8f8573', { fat: 0.012 });
    s.at({ pos: [0, 0.2, 0], scale: 1.29 }, () => {
      s.piece(() => {
        const j = human(s, { headScale: 1.06, ...d.o });
        const x = norm(cross(j.headUp, j.look));
        d.more(s, { ...j, H: (a, b, c) => add(j.head, add(mul(x, a), add(mul(j.headUp, b), mul(j.look, c)))) });
      }, 0.0165);
      if (d.behind) s.piece(() => d.behind!(s), 0.02);
    });
  },
});

export default works(
  artist({
    id: 'rubens', name: 'Rubens', full: 'Peter Paul Rubens', by: 'Viktor Tilgner', x: 88.1, z: 587.0, y: 1.9, text: ['P. P. RUBENS', 0],
    about: 'The Flemish painter in doublet and knee-breeches, one hand on his hip and his cloak thrown over the other arm.',
    o: {
      dress: 'breeches', hair: 'wavy', beard: 'goatee', head: { yaw: 26, pitch: -4 }, side: -2, twist: -4, age: 0.35, locks: { recede: 0.5 },
      footR: [-0.15, 0.08, -0.04], footL: [0.24, 0.08, 0.2], kneeL: [0.4, 0, 1], toes: 24,
      handR: [-0.24, 1.04, 0.05], elbowR: [-1, 0, -0.1], palmR: { palm: [1, 0, 0.1], dir: [0.6, -0.6, 0.4], curl: 0.4 },
      handL: [0.4, 1.02, 0.22], elbowL: [1, -0.1, -0.3], palmL: { palm: [0, -0.5, -1], dir: [-0.4, -1, 0.3], curl: 0.4 },
    },
    more: (s, f) => {
      for (const q of [-1, 1] as Side[]) { breeches(s, f, q); sleeve(s, f, q, 0.082, 0.02, 0.8); }
      peplum(s, f, 0.13, 0.12);
      buttons(s, f, 0.02, 0.42, 9);
      chain(s, f, 0.16);
      // lace collar
      s.sheet([[0.07, 0.03], [0.125, 0.0], [0.185, -0.035]].map(([r, y], k) => Array.from({ length: 25 }, (_, i): V3 => { const a = 0.25 + (i / 24) * (2 * Math.PI - 0.5); return add(f.neck, [Math.sin(a) * r * 1.15, y + (k === 2 && i % 2 ? 0.015 : 0), Math.cos(a) * r * (k ? 0.92 : 1)]); })), 0.02, { k: 0.004 });
      // cloak over the left shoulder, wound round both arms and falling behind
      drape(s, [
        [add(f.shoulderL, [-0.06, 0.07, 0.1]), add(f.shoulderL, [0.04, 0.09, 0]), add(f.shoulderL, [-0.05, 0.08, -0.12]), add(f.neck, [-0.05, 0, -0.14])],
        [add(f.elbowL, [-0.08, 0.02, 0.16]), add(f.elbowL, [0.1, 0.02, 0.02]), add(f.elbowL, [-0.04, 0, -0.18]), [-0.1, 1.2, -0.24]],
        [[0.36, 0.86, 0.22], [0.58, 0.84, 0.04], [0.42, 0.8, -0.2], [-0.05, 0.8, -0.26]],
        [[0.34, 0.6, 0.12], [0.5, 0.5, -0.02], [0.36, 0.42, -0.2], [-0.05, 0.36, -0.26]],
      ], { folds: 9, amp: 0.045, thick: 0.03, top: 0.6, hem: 0.05 });
      drape(s, [
        [[-0.1, 1.2, -0.2], [-0.32, 1.16, -0.16], add(f.elbowR, [-0.05, 0.06, 0])],
        [[-0.12, 0.9, -0.24], [-0.36, 0.86, -0.18], add(f.elbowR, [-0.02, -0.2, 0.08])],
        [[-0.1, 0.5, -0.24], [-0.32, 0.46, -0.2], [-0.4, 0.62, 0.02]],
      ], { folds: 7, amp: 0.045, thick: 0.03, top: 0.6, hem: 0.05, seed: 7 });
      s.tube([f.handL, [0.33, 0.86, 0.27], [0.31, 0.74, 0.25]], [0.03, 0.045, 0.02], { k: 0.01, folds: { n: 4, amp: 0.01 } });
      for (const q of [-1, 1]) { const F = q > 0 ? f.footL : f.footR; for (const e of [-1, 1]) s.ell(add(F, [q * 0.05 + e * 0.035, 0.0, 0.1]), [0.034, 0.022, 0.022], { k: 0.006, rz: e * 25 }); }
    },
    behind: (s) => { s.drum([0.2, 0, -0.16], [0.2, 0.14, -0.16], 0.2, { m: DK, k: 0.02 }); s.limb([0.2, 0.1, -0.16], [0.22, 0.75, -0.16], 0.15, 0.13, { m: DK, k: 0.03 }); s.slab([0.02, 0.26, -0.1], [0.3, 0.55, 0.05], 0.01, { m: DK, rz: -14, rx: -10, k: 0.01 }); },
  }),
  artist({
    id: 'duerer', name: 'Dürer', full: 'Albrecht Dürer', by: 'Anton Schmidgruber', x: 96.9, z: 589.9, y: 1.9,
    about: 'The Nuremberg painter with long hair and beard, his cloak gathered in one hand, the other resting on a drawing board.',
    o: {
      dress: 'robe', hem: 0.3, hair: 'long', beard: 'full', head: { yaw: 34, pitch: 8 }, twist: 6, locks: { wave: 0.02, ends: -0.16, part: 1 },
      footR: [-0.1, 0.08, 0.16], footL: [0.14, 0.08, 0], toes: 14, handR: [-0.36, 0.95, 0.12], elbowR: [-0.8, -0.2, -0.4], palmR: { palm: [0, -1, 0], dir: [-0.3, 0, 1], curl: 0.3 },
      handL: [0.12, 1.14, 0.25], elbowL: [1, -0.3, -0.1], fistL: true,
    },
    more: (s, f) => {
      for (const q of [-1, 1] as Side[]) sleeve(s, f, q, 0.085, 0.02, 0.8);
      // shoulder collar and cloak drawn across the body to the left hand
      drape(s, [
        [add(f.neck, [-0.05, 0, 0.09]), add(f.neck, [-0.1, 0.01, -0.02]), add(f.neck, [0, 0.02, -0.1]), add(f.neck, [0.1, 0.01, -0.02]), add(f.neck, [0.05, 0, 0.09])],
        [add(f.neck, [-0.1, -0.24, 0.17]), add(f.shoulderR, [-0.09, -0.12, 0.0]), add(f.neck, [0, -0.26, -0.2]), add(f.shoulderL, [0.09, -0.12, 0]), add(f.neck, [0.13, -0.24, 0.17])],
      ], { folds: 7, amp: 0.012, thick: 0.035, top: 0.4 });
      drape(s, [
        [add(f.shoulderR, [-0.02, 0.02, 0.1]), add(f.shoulderR, [-0.08, 0.02, -0.02]), add(f.neck, [0, -0.04, -0.14]), add(f.shoulderL, [0.08, 0.02, -0.02]), add(f.elbowL, [0.06, 0, 0.03])],
        [[-0.16, 1.12, 0.2], [-0.3, 1.0, -0.02], [0, 1.0, -0.22], [0.3, 1.0, -0.06], [0.3, 0.98, 0.14]],
        [[-0.2, 0.7, 0.2], [-0.32, 0.6, -0.02], [0, 0.55, -0.26], [0.3, 0.55, -0.08], [0.3, 0.6, 0.12]],
        [[-0.24, 0.2, 0.16], [-0.32, 0.14, -0.02], [0, 0.1, -0.26], [0.3, 0.2, -0.08], [0.3, 0.34, 0.1]],
      ], { folds: 13, amp: 0.035, thick: 0.03, top: 0.5, hem: 0.03 });
      drape(s, [
        [[-0.2, 1.34, 0.12], [-0.12, 1.24, 0.2], [0.02, 1.16, 0.24], [0.13, 1.14, 0.27]],
        [[-0.22, 0.98, 0.17], [-0.08, 0.92, 0.26], [0.06, 0.95, 0.27], [0.17, 1.0, 0.24]],
        [[-0.24, 0.56, 0.17], [-0.1, 0.52, 0.28], [0.08, 0.62, 0.27], [0.24, 0.72, 0.2]],
        [[-0.22, 0.3, 0.16], [-0.08, 0.36, 0.27], [0.1, 0.44, 0.27], [0.28, 0.42, 0.18]],
      ], { folds: 9, amp: 0.035, thick: 0.03, top: 0.6, hem: 0.04, seed: 4 });
      for (let i = 0; i < 4; i++) s.tube([[0.14, 1.12, 0.29], [0.18 + 0.02 * i, 0.95, 0.27], [0.22 + 0.03 * i, 0.72 - 0.05 * i, 0.22], [0.21 + 0.035 * i, 0.5 - 0.02 * (i % 2), 0.2]], [0.02, 0.03, 0.036, 0.03], { k: 0.012 });
    },
    behind: (s) => s.slab([-0.42, 0.46, 0.1], [0.07, 0.92, 0.5], 0.008, { k: 0.004, rz: 2 }),
  }),
  artist({
    id: 'leonardo', name: 'Leonardo', full: 'Leonardo da Vinci', by: 'Edmund Hofmann von Aspernburg', x: 107.6, z: 623.6, y: 2.3, text: ['LEONARDO DA VINCI', 0],
    about: 'Leonardo in old age with a long beard, in a short belted tunic under a fur-trimmed coat, sketchbooks in his right hand.',
    o: {
      dress: 'tunic', hem: 0.62, hair: 'long', beard: 'full', age: 0.9, head: { yaw: 8, pitch: 10 }, lean: 2,
      footR: [-0.12, 0.08, -0.02], footL: [0.17, 0.08, 0.22], kneeL: [0.2, 0, 1], toes: 16,
      handR: [-0.4, 0.98, 0.16], elbowR: [-1, 0.1, -0.3], palmR: { palm: [0.2, -1, 0.1], dir: [-0.2, -0.2, 1], curl: 0.5 },
      handL: [0.05, 1.32, 0.27], elbowL: [1, -0.5, 0.1], fistL: true,
    },
    more: (s, f) => {
      for (const q of [-1, 1] as Side[]) sleeve(s, f, q, 0.095, q > 0 ? 0.26 : 0.06, 0.75);
      s.sheet([0.075, 0.03].map((y) => Array.from({ length: 21 }, (_, i): V3 => { const a = (i / 20) * 2 * Math.PI; return add(f.pelvis, [Math.sin(a) * 0.178, y, Math.cos(a) * 0.152]); })), 0.022, { k: 0.003 });
      // dagger at the belt
      s.limb([0.2, 1.02, 0.17], [0.1, 0.8, 0.2], 0.02, 0.012, { k: 0.003 }); s.limb([0.2, 1.02, 0.17], [0.235, 1.12, 0.16], 0.016, 0.02, { k: 0.003 }); s.limb([0.15, 1.05, 0.18], [0.25, 1.0, 0.17], 0.013, 0.013, { k: 0.003 });
      // open coat with fur edges
      for (const q of [-1, 1] as Side[]) {
        const S = q > 0 ? f.shoulderL : f.shoulderR;
        const edge: V3[] = [add(f.neck, [q * 0.09, -0.02, 0.07]), add(f.chest, [q * 0.13, 0.02, 0.12]), [q * 0.2, 1.0, 0.13], [q * 0.27, 0.6, 0.12], [q * 0.29, 0.2, 0.12]];
        drape(s, [
          [edge[0], add(S, [q * 0.02, 0.07, 0]), add(f.neck, [q * 0.03, -0.01, -0.11])],
          [edge[1], add(S, [q * 0.1, -0.2, -0.04]), [q * 0.04, 1.22, -0.19]],
          [edge[2], [q * 0.33, 0.95, -0.04], [q * 0.03, 0.95, -0.2]],
          [edge[3], [q * 0.38, 0.55, -0.05], [q * 0.03, 0.55, -0.24]],
          [edge[4], [q * 0.4, 0.17, -0.05], [q * 0.03, 0.14, -0.27]],
        ], { folds: 7, amp: 0.028, thick: 0.03, top: 0.4, hem: 0.02, seed: 5 + q });
        for (let i = 0; i < 46; i++) { const t = (i / 45) * 3.99, k = Math.floor(t), p = lerp(edge[k], edge[k + 1], t - k); for (const e of [-1, 1]) s.ell(add(p, [e * 0.026, 0.02 * Math.sin(i * 2.3 + e), 0.012]), [0.034, 0.036, 0.022], { k: 0.022, rz: i * 50 }); }
      }
      // bonnet with ear flaps, beard in long strands
      s.ell(f.H(0, 0.075, -0.02), [0.092, 0.075, 0.11], { k: 0.004 }); s.ell(f.H(0, 0.125, -0.05), [0.045, 0.035, 0.055], { k: 0.05 });
      for (const q of [-1, 1]) s.sheet([[f.H(q * 0.097, 0.07, 0.03), f.H(q * 0.1, 0.07, -0.05)], [f.H(q * 0.1, -0.02, 0.03), f.H(q * 0.105, -0.02, -0.05)], [f.H(q * 0.095, -0.09, 0.02), f.H(q * 0.1, -0.08, -0.03)]], 0.02, { k: 0.004 });
      s.detail(() => {
        for (let i = 0; i < 15; i++) {
          const back = i % 2, o = (i - 7) * 0.0115, l = (back ? 0.33 : 0.37) - 1.3 * Math.abs(o) - 0.05 * ((i * 0.618) % 1), z = back ? -0.012 : 0, w = 0.02 * Math.sin(i * 2.3);
          s.tube([f.H(o * 0.8, -0.085, 0.1 + z), f.H(o * 1.25 + w, -0.1 - l * 0.3, 0.128 + z + w * 0.4), f.H(o * 0.95 - w, -0.1 - l * 0.65, 0.132 + z - w * 0.4), f.H(o * 0.5 + w * 0.7, -0.1 - l, 0.124 + z)], [0.013, 0.017, 0.014, 0.004], { k: 0.003 });
        }
      }, 0.0075, 0.5);
      // sketchbook and loose sheets
      s.slab([-0.44, 0.9, 0.24], [0.3, 0.05, 0.24], 0.006, { rz: 12, rx: 18, k: 0.003 }); s.slab([-0.44, 0.945, 0.24], [0.33, 0.03, 0.26], 0.004, { rz: 9, rx: 20, k: 0.003 }); s.slab([-0.43, 0.85, 0.22], [0.26, 0.04, 0.2], 0.006, { rz: 15, rx: 16, k: 0.003 });
    },
    behind: (s) => { s.limb([0.2, 0, -0.18], [0.2, 0.62, -0.18], 0.16, 0.14, { m: DK, k: 0.02 }); s.ell([0.25, 0.6, -0.1], [0.12, 0.06, 0.12], { m: DK, k: 0.02 }); },
  }),
  artist({
    id: 'tizian', name: 'Tizian', full: 'Titian', by: 'Johann Scherpe', x: 111.2, z: 624.8, y: 2.3, text: ['TIZIAN', 0.14],
    about: 'The Venetian painter in skullcap and long robe, thinking, one hand at his beard.',
    o: {
      dress: 'robe', hem: 0.04, hair: 'cropped', beard: 'full', age: 0.7, head: { yaw: 26, pitch: 6 }, lean: 1, footR: [-0.1, 0.08, 0.12], footL: [0.12, 0.08, 0.04],
      handL: [0.11, 1.5, 0.2], elbowL: [0.7, -1, 0.1], palmL: { palm: [-0.6, 0, -0.5], dir: [-0.3, 1, 0.1], curl: 0.75 },
      handR: [0.0, 1.32, 0.27], elbowR: [-1, -0.6, 0], palmR: { palm: [0, 1, 0], dir: [1, 0, 0.2], curl: 0.25 },
    },
    more: (s, f) => {
      s.ell(f.H(0, 0.075, -0.012), [0.092, 0.075, 0.112], { k: 0.004 });
      for (const q of [-1, 1] as Side[]) sleeve(s, f, q, 0.1, 0.5, 0.62);
      s.slab(add(f.handR, [0.14, 0.05, 0.02]), [0.17, 0.015, 0.12], 0.004, { rz: -4, rx: 20, k: 0.003 });
      drape(s, [
        [add(f.neck, [-0.09, 0, 0.05]), add(f.neck, [-0.07, 0, -0.09]), add(f.neck, [0.07, 0, -0.09]), add(f.neck, [0.09, 0, 0.05])],
        [[-0.26, 1.2, 0.1], [-0.22, 1.2, -0.17], [0.22, 1.2, -0.17], [0.26, 1.2, 0.1]],
        [[-0.3, 0.6, 0.14], [-0.26, 0.6, -0.22], [0.26, 0.6, -0.22], [0.3, 0.6, 0.14]],
        [[-0.34, 0.03, 0.2], [-0.3, 0.03, -0.26], [0.3, 0.03, -0.26], [0.34, 0.03, 0.18]],
      ], { folds: 13, amp: 0.028, thick: 0.03, top: 0.3 });
      for (let i = 0; i < 7; i++) { const x = -0.18 + i * 0.06; s.tube([[x * 0.6, 1.16, 0.15], [x * 0.9, 0.8, 0.2], [x * 1.15, 0.35, 0.235], [x * 1.3, 0.05, 0.26]], [0.012, 0.026, 0.03, 0.034], { k: 0.024 }); }
    },
  }),
  artist({
    id: 'bramante', name: 'Bramante', full: 'Donato Bramante', by: 'Emmerich Alexius Swoboda von Wikingen', x: 114.8, z: 626.0, y: 2.3, text: ['BRAMANTE', 0],
    about: 'The architect of the High Renaissance in cap and wide-sleeved gown, a book held to his chest, an Ionic capital behind his feet.',
    o: {
      dress: 'robe', hem: 0.26, hair: 'bob', age: 0.55, head: { yaw: 12, pitch: 2 }, footR: [-0.15, 0.08, 0.14], footL: [0.17, 0.08, 0.02], toes: 18, girth: 1.08,
      handR: [-0.46, 1.03, 0.24], elbowR: [-0.7, -0.6, -0.4], palmR: { palm: [0.1, 1, 0.3], dir: [-0.6, -0.3, 0.7], curl: 0.25 },
      handL: [0.05, 1.18, 0.27], elbowL: [1, -0.4, -0.1], palmL: { palm: [-0.2, 0.3, -1], dir: [-1, -0.2, 0.1], curl: 0.4 },
    },
    more: (s, f) => {
      for (const q of [-1, 1] as Side[]) sleeve(s, f, q, 0.095, 0.38, 0.78);
      cap(s, f, 0.098, 4);
      s.slab([-0.03, 1.25, 0.24], [0.24, 0.17, 0.05], 0.008, { rz: -28, rx: -14, k: 0.003 });
      // turned-back edges of the gown
      for (const q of [-1, 1]) s.sheet([[[q * 0.03, 1.55, 0.09], [q * 0.09, 1.55, 0.07]], [[q * 0.03, 1.4, 0.155], [q * 0.13, 1.42, 0.13]], [[q * 0.01, 1.22, 0.18], [q * 0.07, 1.24, 0.17]]], 0.024, { k: 0.006 });
      for (let i = 0; i < 8; i++) { const x = -0.21 + i * 0.06; s.tube([[x * 0.6, 1.12, 0.16], [x * 0.95, 0.8, 0.2], [x * 1.15, 0.5, 0.23], [x * 1.25, 0.27 + 0.03 * (i % 2), 0.24]], [0.012, 0.028, 0.034, 0.036], { k: 0.024 }); }
      s.sheet([[[0.0, 1.0, 0.2], [0.05, 1.0, 0.2]], [[-0.02, 0.6, 0.26], [0.05, 0.6, 0.255]], [[-0.06, 0.26, 0.3], [0.04, 0.24, 0.285]]], 0.022, { k: 0.008 });
    },
    behind: (s) => { s.slab([0.02, 0.2, -0.12], [0.46, 0.12, 0.34], 0.02, { m: DK, k: 0.01 }); for (const q of [-1, 1]) { s.ring([0.02 + q * 0.25, 0.12, -0.02], 0.08, 0.026, [0, 0, 1], { m: DK, k: 0.006 }); s.ball([0.02 + q * 0.25, 0.12, -0.02], 0.035, { m: DK, k: 0.004 }); } s.drum([0.02, 0, -0.12], [0.02, 0.14, -0.12], 0.2, { m: DK, k: 0.01 }); },
  }),
  artist({
    id: 'velazquez', name: 'Velázquez', full: 'Diego Velázquez', by: 'Anton Brenek', x: 118.5, z: 627.2, y: 2.3, text: ['VELAZQUEZ', 0.12],
    about: 'The Spanish court painter with cloak, doublet and knee-breeches, the cross of an order on his chain.',
    o: {
      dress: 'breeches', hair: 'wavy', beard: 'drooping', head: { yaw: 6, pitch: 4 }, side: 1,
      footR: [-0.1, 0.08, 0.2], footL: [0.13, 0.08, -0.02], toes: 16,
      handR: [-0.05, 1.14, 0.25], elbowR: [-1, -0.4, 0], palmR: { palm: [0.1, -0.4, -1], dir: [1, -0.1, 0.2], curl: 0.45 },
      handL: [0.24, 1.04, 0.08], elbowL: [1, 0, -0.1], palmL: { palm: [-1, 0, 0], dir: [-0.4, -0.5, 0.6], curl: 0.4 },
    },
    more: (s, f) => {
      for (const q of [-1, 1] as Side[]) { breeches(s, f, q); sleeve(s, f, q, 0.075, 0.01, 0.85); }
      peplum(s, f, 0.15, 0.03);
      buttons(s, f, -0.1, 0.4, 10, 0.15);
      chain(s, f, 0.24);
      s.sheet([0.1, 0.055].map((y) => Array.from({ length: 21 }, (_, i): V3 => { const a = (i / 20) * 2 * Math.PI; return add(f.pelvis, [Math.sin(a) * 0.176, y, Math.cos(a) * 0.15]); })), 0.022, { k: 0.003 });
      s.slab(add(f.pelvis, [0.02, 0.078, 0.158]), [0.06, 0.055, 0.02], 0.006, { k: 0.003 });
      // stiff upright collar and full curls
      s.sheet([[0.075, 0.0], [0.1, 0.045], [0.13, 0.085]].map(([r, y]) => Array.from({ length: 19 }, (_, i): V3 => { const a = 0.35 + (i / 18) * (2 * Math.PI - 0.7); return add(f.neck, [Math.sin(a) * r, y, Math.cos(a) * r]); })), 0.018, { k: 0.004 });
      for (let i = 0; i < 60; i++) { const t = (i + 0.5) / 60, a = 0.72 + ((i * 0.618) % 1) * 4.85, y = 0.13 - 0.25 * t, r = 0.095 + 0.035 * Math.sin(Math.min(1, t * 1.6) * 1.57); s.ell(f.H(Math.sin(a) * r, y, Math.cos(a) * r * 1.05 - 0.01), [0.032, 0.026, 0.032], { k: 0.01, rz: i * 40 }); }
      for (const q of [-1, 1] as Side[]) {
        const S = q > 0 ? f.shoulderL : f.shoulderR;
        drape(s, [
          [add(S, [-q * 0.04, 0.08, 0.09]), add(S, [q * 0.05, 0.06, 0]), add(f.neck, [q * 0.02, -0.02, -0.1])],
          [add(S, [q * 0.1, -0.22, 0.1]), add(S, [q * 0.17, -0.22, -0.05]), [q * 0.02, 1.2, -0.2]],
          [[q * 0.38, 0.85, 0.1], [q * 0.46, 0.83, -0.08], [q * 0.02, 0.8, -0.26]],
          [[q * 0.42, 0.5, 0.12], [q * 0.5, 0.48, -0.08], [q * 0.02, 0.36, -0.3]],
        ], { folds: 8, amp: 0.038, thick: 0.032, top: 0.4, hem: 0.03, seed: 8 + q });
      }
      for (const F of [f.footL, f.footR]) for (const e of [-1, 1]) s.ell(add(F, [e * 0.035, 0.0, 0.1]), [0.034, 0.02, 0.022], { k: 0.006, rz: e * 25 });
    },
    behind: (s) => { s.slab([-0.26, 0.4, -0.18], [0.26, 0.8, 0.26], 0.02, { m: DK, k: 0.01 }); s.slab([-0.26, 0.09, -0.18], [0.34, 0.18, 0.32], 0.02, { m: DK, k: 0.01 }); s.limb([0.22, 0.05, -0.15], [0.12, 0.5, -0.2], 0.13, 0.12, { k: 0.03, folds: { n: 6, amp: 0.02 } }); },
  }),
  artist({
    id: 'raffael', name: 'Raffael', full: 'Raphael', by: 'Johann Silbernagl', x: 147.0, z: 607.1, y: 1.9, text: ['RAPHAEL. S.', -0.13],
    about: 'Raphael as a young man in cap and short smock, gazing upward; his right hand is broken off.',
    o: {
      dress: 'tunic', hem: 0.6, hair: 'long', head: { yaw: -34, pitch: -20 }, side: -3, twist: -10,
      footR: [-0.1, 0.08, 0.06], footL: [0.14, 0.08, 0.18], toes: 12,
      handR: [-0.4, 1.36, 0.24], elbowR: [-0.3, -1, 0.1], fistR: true, handL: [-0.2, 1.2, 0.27], elbowL: [0.8, -0.6, 0.2], palmL: { palm: [-0.2, -0.6, -1], dir: [-1, -0.3, 0.1], curl: 0.4 },
    },
    more: (s, f) => {
      for (const q of [-1, 1] as Side[]) sleeve(s, f, q, 0.066, 0.0, 0.85);
      cap(s, f, 0.094, -10);
      // stump of the right hand
      const d = norm(sub(f.handR, f.elbowR));
      s.limb(f.handR, add(f.handR, mul(d, 0.05)), 0.046, 0.042, { k: 0.02 });
      // mantle over the left shoulder, down to the pedestal and across the back
      drape(s, [
        [add(f.neck, [0.06, -0.02, 0.1]), add(f.shoulderL, [0.0, 0.09, 0.05]), add(f.shoulderL, [0.02, 0.06, -0.08]), add(f.neck, [-0.05, -0.02, -0.12])],
        [[0.05, 1.22, 0.22], add(f.elbowL, [0.06, 0.05, 0.1]), add(f.elbowL, [0.08, -0.02, -0.1]), [-0.14, 1.14, -0.2]],
        [[0.12, 0.92, 0.24], [0.36, 0.95, 0.12], [0.4, 0.92, -0.12], [-0.26, 0.8, -0.18]],
        [[0.28, 0.66, 0.16], [0.44, 0.62, 0.06], [0.42, 0.58, -0.16], [-0.3, 0.32, -0.16]],
      ], { folds: 10, amp: 0.04, thick: 0.032, top: 0.5, hem: 0.03 });
      drape(s, [[[-0.17, 1.06, 0.05], [-0.2, 1.08, -0.05], [-0.12, 1.1, -0.16]], [[-0.25, 0.8, 0.08], [-0.3, 0.8, -0.06], [-0.16, 0.8, -0.2]], [[-0.24, 0.4, 0.0], [-0.27, 0.4, -0.1], [-0.12, 0.3, -0.2]]], { folds: 5, amp: 0.03, thick: 0.03, top: 0.5, hem: 0.04, seed: 9 });
    },
    behind: (s) => { s.slab([0.34, 0.26, -0.14], [0.3, 0.52, 0.32], 0.01, { m: DK, k: 0.01 }); s.slab([0.34, 0.06, -0.14], [0.38, 0.12, 0.4], 0.01, { m: DK, k: 0.01 }); s.slab([0.34, 0.55, -0.14], [0.4, 0.05, 0.42], 0.01, { m: DK, k: 0.01 }); s.slab([0.34, 0.5, -0.14], [0.35, 0.05, 0.37], 0.01, { m: DK, k: 0.01 }); },
  }),
  artist({
    id: 'michelangelo', name: 'Michelangelo', full: 'Michelangelo', by: 'Anton Paul Wagner', x: 156.1, z: 610.2, y: 1.9, text: ['MICHELANGELO', 0],
    about: 'Michelangelo in a belted tunic, head bowed in thought, his fist at his beard and one foot forward before a block of stone.',
    o: {
      dress: 'tunic', hem: 0.62, hair: 'curly', beard: 'full', age: 0.6, head: { yaw: -4, pitch: 24 }, lean: 3, girth: 1.06,
      footR: [-0.2, 0.08, 0.24], kneeR: [-0.3, 0, 1], footL: [0.15, 0.08, -0.02], toes: 18,
      handL: [0.04, 1.42, 0.26], elbowL: [0.9, -1, 0.2], fistL: true,
      handR: [0.08, 1.16, 0.27], elbowR: [-1, -0.3, 0], palmR: { palm: [0, -0.5, -1], dir: [1, -0.15, 0.1], curl: 0.45 },
    },
    more: (s, f) => {
      for (const q of [-1, 1] as Side[]) sleeve(s, f, q, 0.078, 0.02, 0.72);
      for (let i = 0; i < 9; i++) { const x = -0.16 + i * 0.04; s.tube([[x * 0.8, 1.06, 0.14], [x * 1.05, 0.85, 0.19], [x * 1.2, 0.64, 0.215]], [0.01, 0.02, 0.026], { k: 0.014 }); }
      // cloak from the left shoulder to the ground
      drape(s, [
        [add(f.neck, [0.05, 0, 0.09]), add(f.shoulderL, [0.02, 0.08, 0.04]), add(f.shoulderL, [0.02, 0.06, -0.08]), add(f.neck, [-0.12, -0.02, -0.12])],
        [[0.22, 1.24, 0.2], add(f.elbowL, [0.1, 0.02, 0.06]), add(f.elbowL, [0.06, -0.02, -0.14]), [-0.2, 1.1, -0.18]],
        [[0.28, 0.95, 0.14], [0.42, 0.88, 0.02], [0.32, 0.85, -0.2], [-0.28, 0.75, -0.16]],
        [[0.3, 0.45, 0.06], [0.42, 0.42, -0.04], [0.3, 0.4, -0.24], [-0.36, 0.35, -0.12]],
        [[0.2, 0.1, 0.0], [0.34, 0.08, -0.06], [0.24, 0.04, -0.26], [-0.4, 0.06, -0.08]],
      ], { folds: 11, amp: 0.035, thick: 0.032, top: 0.5, hem: 0.03 });
      for (let i = 0; i < 6; i++) for (const [F, K] of [[f.footL, f.kneeL], [f.footR, f.kneeR]]) s.ring(lerp(F, K, 0.12 + i * 0.09), 0.046 + i * 0.003, 0.008, norm(sub(K, F)), { k: 0.006 });
    },
    behind: (s) => { s.slab([-0.03, 0.26, -0.06], [0.3, 0.52, 0.3], 0.02, { m: DK, k: 0.01 }); s.sheet([[[-0.18, 0.55, 0.06], [0, 0.56, 0.1], [0.14, 0.54, 0.08]], [[-0.1, 0.4, 0.11], [0.02, 0.35, 0.13], [0.15, 0.3, 0.12]], [[0.02, 0.2, 0.11], [0.08, 0.12, 0.13], [0.14, 0.08, 0.12]]], 0.03, { k: 0.01 }); },
  }),
);

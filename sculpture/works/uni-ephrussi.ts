import type { Work } from '../lib/work.ts';
import { PLACES } from './uni-places.ts';
import { SIDES, TAU, across, add, bare, bearing, bosom, chiton, cloth, figure, headOf, hipCloth, lerp, pinions, skirt, sleeve, spline, sweep, type Fig, type Pose, type Sculpt, type Side, type V3 } from './uni-lib.ts';

/** Palais Ephrussi (Theophil Hansen, 1872–73): caryatids before the top storey, herms and genii of the corner towers, figures beside the portals. All of terracotta. */
const TERRA = '#cfa878', PALE = '#e3cba4', C = 0.023;

/** wavy hair parted in the middle and combed back over the ears, as a crown of locks under the cushion */
function waves(c: Fig) {
  const H = headOf(c), { s } = c;
  s.detail(() => {
    for (const e of SIDES) {
      for (let i = 0; i < 6; i++) {
        const t = i / 5, a = 0.13 - 0.1 * t; // from the parting down to the ear
        const p = spline([H(e * 0.004, 0.15 - 0.012 * i, 0.075 - 0.01 * i), H(e * 0.045, a + 0.012, 0.09 - 0.01 * i), H(e * 0.09, a - 0.02, 0.055 - 0.012 * i), H(e * 0.112, a - 0.04, 0.0 - 0.016 * i), H(e * 0.09, a - 0.05, -0.08 - 0.008 * i)], 5);
        s.tube(p, p.map((_, k) => 0.02 + 0.006 * Math.sin(k * 1.15 + i * 1.7)), { k: 0.007 });
      }
    }
  }, 0.015, 0.8);
}
/** two twisted locks on each shoulder */
function locks(c: Fig) {
  const H = headOf(c), { s, j } = c;
  s.detail(() => {
    for (const e of SIDES) for (const q of [0, 1]) {
      const S = e > 0 ? j.shoulderL : j.shoulderR;
      const p = spline([H(e * 0.09, -0.04, -0.02 - q * 0.02), H(e * 0.1, -0.13, -0.005), add(lerp(j.neck, S, 0.55), [0, 0.06, 0.05 + q * 0.012]), add(lerp(j.neck, S, 0.5 + q * 0.3), [0, -0.01 - q * 0.01, 0.095]), add(lerp(j.neck, S, 0.48 + q * 0.34), [0, -0.075, 0.105])], 6);
      s.tube(p, p.map((_, i) => 0.0185 + 0.0045 * Math.sin(i * 1.5)), { k: 0.004, folds: { n: 3, amp: 0.004, twist: 20 } });
    }
  }, 0.014, 0.8);
}
/** cushion with egg-and-dart on a ring of beads, standing on the head; y = its foot */
function cushion(s: Sculpt, x: number, y: number, z: number, r: number, h: number) {
  s.piece(() => {
    s.drum([x, y, z], [x, y + h * 0.2, z], r * 0.72, { k: 0.006 });
    for (const [a, q] of [[0.2, 0.72], [0.34, 0.8], [0.48, 0.87], [0.62, 0.93]]) s.drum([x, y + h * a, z], [x, y + h * (a + 0.17), z], r * q, { k: 0.01 });
    s.slab([x, y + h * 0.88, z], [r * 2.15, h * 0.24, r * 2.15], 0.012, { k: 0.004 });
    for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU, u: V3 = [Math.sin(a), 0, Math.cos(a)]; s.ell([x + u[0] * r * 0.9, y + h * 0.5, z + u[2] * r * 0.9], [0.028, h * 0.24, 0.028], { k: 0.005 }); const b = a + TAU / 36; s.tube([[x + Math.sin(b) * r * 0.88, y + h * 0.68, z + Math.cos(b) * r * 0.88], [x + Math.sin(b) * r * 0.82, y + h * 0.3, z + Math.cos(b) * r * 0.82]], [0.011, 0.006], { k: 0.003 }); }
    for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU; s.ball([x + Math.sin(a) * r * 0.75, y + h * 0.12, z + Math.cos(a) * r * 0.75], 0.017, { k: 0.004 }); }
  }, 0.015);
}
const woman = (o: Pose): Pose => ({ female: true, hair: 'bun', headScale: 1.24, girth: 1.06, toes: 12, traits: { long: 0.98, jaw: 1.05, nose: 1.0, lips: 1.1 }, head: { pitch: -1 }, ...o });
const S = 1.18, FOOT = 0.12;
function caryatid(s: Sculpt, o: Pose, dress: (c: Fig) => void) {
  s.tone = TERRA; s.nearTris = 26000; s.farTris = 420;
  s.piece(() => s.slab([0, 0.05, 0.02], [0.6, 0.14, 0.5], 0.008, { k: 0.004 }), 0.02);
  let top: V3 = [0, 1.8, 0];
  s.at({ pos: [0, FOOT, 0], scale: S }, () => figure(s, C, woman(o), (c) => { dress(c); waves(c); locks(c); top = headOf(c)(0, 0.165, -0.01); }));
  cushion(s, top[0] * S, FOOT + top[1] * S - 0.005, top[2] * S, 0.2, 2.44 - FOOT - top[1] * S + 0.005);
}
/** A: mantle drawn across the breast to her left shoulder, the left hand holding its end, the right arm hanging */
const mantled = (s: Sculpt) => caryatid(s, {
  side: -7, twist: 2, footL: [0.13, 0.07, 0.0], footR: [-0.15, 0.07, 0.13], kneeR: [-0.2, 0, 1],
  handR: [-0.31, 0.9, 0.1], elbowR: [-1, 0, -0.4], palmR: { palm: [0.7, 0, -0.3], dir: [0.2, -1, 0.25], curl: 0.6 }, handL: [0.215, 1.31, 0.2], elbowL: [1, -0.7, -0.35], palmL: { palm: [-0.2, 0, -1], dir: [-0.35, 0.9, 0.1], curl: 0.85 },
}, (c) => {
  const { s, j } = c;
  skirt(c, C, { folds: 21, amp: 0.045, seed: 3, top: 0.4 }); chiton(c, C, { sleeves: true, seed: 5, waist: 0.2, soft: true });
  bare(c, [-1, 1], () => {
    hipCloth(c, C, -1, { y: 1.08, hem: 0.2, low: 0.24, seed: 6, tail: 0, folds: 9, slim: true }); sweep(c, -1, 1.08, 0.24, 11, C, 0.06);
    across(c, C, 1);
  });
  sleeve(c, -1, 1.25, 0.08); sleeve(c, 1, 1.15, 0.08, 4);
  // the end hanging from the hand in a zigzag
  const h = j.handL; cloth(c.s, C, 1, [
    [add(h, [-0.02, 0.05, 0.02]), add(h, [0.02, 0.05, 0.01]), add(h, [0.05, 0.03, -0.02])],
    [add(h, [0.0, -0.32, 0.03]), add(h, [0.06, -0.33, 0.0]), add(h, [0.12, -0.32, -0.05])],
    [add(h, [-0.01, -0.78, 0.02]), add(h, [0.07, -0.82, 0.0]), add(h, [0.14, -0.72, -0.06])],
  ], { folds: 4, amp: 0.045, top: 0.5, seed: 4, hem: 0.05, clear: false });
});
/** B: girdled dress with overfold, the right hand at the right shoulder, the left arm hanging by the mantle */
const girdled = (s: Sculpt) => caryatid(s, {
  side: 6, twist: -2, footR: [-0.12, 0.07, 0.0], footL: [0.15, 0.07, 0.14], kneeL: [0.2, 0, 1],
  handR: [-0.135, 1.4, 0.17], elbowR: [-0.7, -1, 0.1], palmR: { palm: [0.25, 0, -1], dir: [0.45, 0.85, 0], curl: 0.8 }, handL: [0.32, 0.9, 0.06], elbowL: [1, 0, -0.4], palmL: { palm: [-0.8, 0, 0.1], dir: [-0.1, -1, 0.2], curl: 0.6 },
}, (c) => {
  back(c); skirt(c, C, { folds: 23, amp: 0.052, seed: 4, top: 0.25 }); bare(c, [-1, 1], () => chiton(c, C, { sleeves: true, seed: 8, waist: 0.1, soft: true }));
  pleats(c, 1);
  peplum(c, 0.1, 3);
});
/** C: thin girdled dress, both hands gathering it at the hips */
const lifting = (s: Sculpt) => caryatid(s, {
  side: -5, twist: 2, footL: [0.12, 0.07, 0.0], footR: [-0.15, 0.07, 0.13], kneeR: [-0.2, 0, 1],
  handR: [-0.27, 0.93, 0.13], elbowR: [-1, 0, -0.3], palmR: { palm: [0.9, 0, -0.1], dir: [0.1, -0.9, 0.5], curl: 0.8 }, handL: [0.28, 0.93, 0.12], elbowL: [1, 0, -0.3], palmL: { palm: [-0.9, 0, -0.1], dir: [-0.1, -0.9, 0.5], curl: 0.8 },
}, (c) => {
  const { s } = c;
  skirt(c, C, { folds: 23, amp: 0.05, seed: 7, top: 0.3 }); bare(c, [-1, 1], () => chiton(c, C, { sleeves: true, seed: 2, waist: 0.15, soft: true }));
  pleats(c, -1);
  for (const e of SIDES) { // cloth pulled up to the hands
    cloth(s, C, e, [[[0.2, 0.96, 0.17], [0.27, 0.97, 0.13], [0.3, 0.96, 0.05]], [[0.2, 0.7, 0.18], [0.29, 0.66, 0.13], [0.32, 0.7, 0.0]], [[0.2, 0.42, 0.19], [0.29, 0.34, 0.13], [0.33, 0.44, -0.02]]], { folds: 4, amp: 0.045, top: 0.6, seed: 5 + e, hem: 0.05 });
  }
});
/** deep pleats between the legs and beside the standing leg; the thigh of the free leg on side sg shows through smooth */
function pleats(c: Fig, sg: Side) {
  const { j } = c, K = sg > 0 ? j.kneeL : j.kneeR, x = K[0] * sg;
  cloth(c.s, C, sg, [
    [[-0.15, 1.0, 0.07], [-0.09, 0.99, 0.13], [-0.02, 0.98, 0.165], [0.05, 0.98, 0.16]],
    [[-0.18, 0.7, 0.09], [-0.1, 0.68, 0.18], [-0.01, 0.66, 0.2], [x - 0.09, 0.68, 0.19]],
    [[-0.2, 0.36, 0.1], [-0.11, 0.34, 0.19], [-0.01, 0.32, 0.22], [x - 0.07, 0.34, 0.22]],
    [[-0.24, 0.02, 0.1], [-0.13, 0.02, 0.21], [-0.01, 0.02, 0.25], [x - 0.04, 0.02, 0.25]],
  ], { folds: 8, amp: 0.055, top: 0.8, seed: 5, hem: 0.02, fall: 0.2 });
}
/** mantle hanging behind both shoulders down to the knees */
function back(c: Fig) {
  const { s, j } = c;
  cloth(s, C, 1, [
    [add(j.shoulderR, [-0.03, 0.05, 0.0]), add(j.neck, [-0.07, -0.02, -0.1]), add(j.neck, [0, -0.03, -0.12]), add(j.neck, [0.07, -0.02, -0.1]), add(j.shoulderL, [0.03, 0.05, 0.0])],
    [[-0.3, 1.08, -0.08], [-0.12, 1.1, -0.2], [0, 1.1, -0.22], [0.12, 1.1, -0.2], [0.33, 1.08, -0.06]],
    [[-0.31, 0.72, -0.02], [-0.14, 0.6, -0.22], [0, 0.55, -0.24], [0.14, 0.6, -0.22], [0.34, 0.7, 0.02]],
    [[-0.28, 0.5, -0.03], [-0.14, 0.35, -0.23], [0, 0.3, -0.25], [0.14, 0.35, -0.23], [0.31, 0.42, 0.0]],
  ], { folds: 11, amp: 0.045, top: 0.4, seed: 6, hem: 0.05 });
}
/** crinkled overfold round the hips: edge at height y above the pelvis, dipping at the sides */
function peplum(c: Fig, y: number, seed: number) {
  const { s, T } = c, N = 41, ring = (r: number, h: (a: number) => number): V3[] => Array.from({ length: N }, (_, i) => { const a = (i / (N - 1) - 0.5) * TAU * 0.96; return T(Math.sin(a) * (0.165 + r), h(a), Math.cos(a) * (0.14 + r) + 0.008); });
  cloth(s, C, 1, [ring(0.0, () => y + 0.02), ring(0.022, (a) => y - 0.05 - 0.035 * Math.sin(a) ** 2), ring(0.034, (a) => y - 0.075 - 0.13 * Math.sin(a) ** 2)], { folds: 24, amp: 0.032, top: 0.5, seed, hem: 0.03, cols: 110 });
  s.detail(() => { const p = ring(0.036, (a) => y - 0.075 - 0.13 * Math.sin(a) ** 2); s.tube(spline(p, 4), Array.from({ length: (N - 1) * 4 + 1 }, (_, i) => 0.015 + 0.006 * Math.sin(i * 0.95 + seed)), { k: 0.008 }); }, 0.017, 0.8);
}

/** herm: bust of a woman to below the breast, wrapped in cloth with a garland under it, cushion on the head; 1.02 m */
function herm(s: Sculpt) {
  s.tone = PALE; s.nearTris = 9000; s.farTris = 260;
  const k = 1.02, lift = -1.06 * k; let top: V3 = [0, 1.8, 0];
  s.at({ pos: [0, lift, 0], scale: k }, () => figure(s, 0.021, woman({ handL: [0.28, 0.86, -0.06], handR: [-0.28, 0.86, -0.06] }), (c) => {
    const { F, T } = c;
    chiton(c, 0.021, { sleeves: false, seed: 4, waist: 0.12, soft: true }); waves(c); locks(c); top = headOf(c)(0, 0.135, -0.01);
    s.slab([0, 0.5, 0], [1.6, 1.12, 1.2], 0.004, { cut: true, k: 0.004 });
    // arms cut away below the shoulders
    for (const e of SIDES) s.slab([e * 0.4, 0.95, 0], [0.36, 0.76, 0.9], 0.03, { cut: true, k: 0.02 });
    s.piece(() => { // garland of fruit and leaves under the breast
      for (let i = 0; i <= 8; i++) {
        const a = (i / 8 - 0.5) * 2.7, p: V3 = [Math.sin(a) * 0.2, 1.165 - 0.06 * Math.cos(a), Math.cos(a) * 0.172 + 0.012], u: V3 = [Math.cos(a), 0, -Math.sin(a)];
        s.ball(p, i % 2 ? 0.044 : 0.036, { k: 0.004 });
        for (const e of SIDES) for (const v of [0.03, -0.035]) { const q = add(p, [u[0] * 0.034 * e, v, u[2] * 0.034 * e]); s.tube([p, add(q, [Math.sin(a) * 0.02, 0, Math.cos(a) * 0.02]), add(q, [u[0] * 0.03 * e, v * 0.7, u[2] * 0.03 * e])], [0.014, 0.02, 0.006], { k: 0.003 }); }
      }
    }, 0.016);
    void F; void T;
  }));
  cushion(s, top[0] * k, lift + top[1] * k - 0.005, top[2] * k, 0.155, 1.02 - lift - top[1] * k + 0.005);
}
/** genius half lying on the arch of the half-round window. sg = 1: left of the window, head towards the crown (viewer's right) */
function genius(s: Sculpt, sg: Side) {
  s.tone = TERRA; s.nearTris = 13000; s.farTris = 380;
  const m = (p: V3): V3 => [p[0] * sg, p[1], p[2]], own = sg; // the arm nearer the crown
  const near = { hand: m([0.3, 1.74, 0.16]), elbow: m([1, -0.3, 0]) }, off = { hand: m([-0.36, 1.92, 0.12]), elbow: m([-1, 0, 0]) };
  const [L, R] = own > 0 ? [near, off] : [off, near], fa = m([0.05, 0.12, 0.1]), fb = m([-0.1, 0.09, 0.0]), ka = m([0.5, 0, 1]);
  // lies at 46° along the arch, feet towards the pilaster
  s.at({ pos: [-sg * 0.42, 0.02, 0.02], rz: -sg * 47, scale: 0.72 }, () => figure(s, 0.024, {
    child: false, female: false, dress: 'nude', muscle: 0.7, hair: 'curly', headScale: 1.15, toes: 12, head: { yaw: sg * 24, pitch: 2 }, side: -sg * 16, footL: own > 0 ? fa : fb, footR: own > 0 ? fb : fa, kneeL: own > 0 ? ka : [0, 0, 1], kneeR: own > 0 ? [0, 0, 1] : ka,
    handL: L.hand, elbowL: L.elbow, fistL: true, handR: R.hand, elbowR: R.elbow, fistR: true,
  }, (c) => {
    const { j } = c;
    // cloth round the hips, its end flying towards the feet
    cloth(s, 0.024, sg, [[[0.17, 0.99, 0.1], [0.05, 0.95, 0.17], [-0.08, 0.95, 0.16], [-0.18, 1.0, 0.06]], [[0.18, 0.8, 0.13], [0.06, 0.74, 0.2], [-0.08, 0.72, 0.18], [-0.24, 0.78, 0.06]], [[0.12, 0.62, 0.14], [0.02, 0.52, 0.2], [-0.14, 0.46, 0.16], [-0.32, 0.46, 0.05]]], { folds: 7, amp: 0.045, top: 0.5, seed: 4, hem: 0.05 });
    // two wings spread behind the shoulders
    for (const e of SIDES) {
      const A: V3 = e > 0 ? j.shoulderL : j.shoulderR, q = e === sg ? 0 : 1; // the wing towards the crown is folded up behind the head
      const arm = q ? [add(A, [-e * 0.06, 0.0, -0.09]), add(A, [e * 0.16, 0.2, -0.11]), add(A, [e * 0.36, 0.2, -0.1])] : [add(A, [-e * 0.08, -0.05, -0.1]), add(A, [-e * 0.02, 0.24, -0.11]), add(A, [e * 0.08, 0.46, -0.1])];
      const tips = q ? [add(A, [e * 0.04, -0.42, -0.1]), add(A, [e * 0.26, -0.4, -0.1]), add(A, [e * 0.5, -0.22, -0.09]), add(A, [e * 0.58, 0.06, -0.09])] : [add(A, [e * 0.12, 0.05, -0.1]), add(A, [e * 0.26, 0.2, -0.1]), add(A, [e * 0.32, 0.42, -0.09]), add(A, [e * 0.24, 0.62, -0.09])];
      pinions(s, arm, tips, 0.022, { n: 9 });
    }
  }));
}
/** nearly nude figure in the spandrel of a portal, leaning on the archivolt. sg = 1: left of the arch, head to the keystone */
function lounger(s: Sculpt, sg: Side) {
  s.tone = TERRA; s.nearTris = 9000; s.farTris = 260;
  const m = (p: V3): V3 => [p[0] * sg, p[1], p[2]], a = { hand: m([0.36, 1.5, 0.12]), elbow: m([0.6, -1, 0]) }, b = { hand: m([-0.2, 1.02, 0.18]), elbow: m([-1, 0, 0]) }, [L, R] = sg > 0 ? [a, b] : [b, a];
  const fi = m([0.06, 0.07, 0.04]), fo = m([-0.08, 0.2, 0.12]), kn = m([-0.6, 0, 1]);
  s.at({ pos: [-sg * 0.24, -0.02, 0.0], rz: -sg * 37, scale: 0.6 }, () => figure(s, 0.024, {
    female: sg > 0, dress: 'nude', hair: sg > 0 ? 'bun' : 'curly', headScale: 1.15, toes: 12, head: { yaw: sg * 26, pitch: 8 }, side: -sg * 14, footL: sg > 0 ? fi : fo, footR: sg > 0 ? fo : fi, kneeL: sg > 0 ? [0, 0, 1] : kn, kneeR: sg > 0 ? kn : [0, 0, 1], handL: L.hand, elbowL: L.elbow, handR: R.hand, elbowR: R.elbow,
  }, (c) => {
    if (sg > 0) bosom(c);
    cloth(s, 0.024, sg, [[[0.18, 0.98, 0.12], [0.06, 0.93, 0.18], [-0.08, 0.95, 0.17], [-0.2, 1.02, 0.08]], [[0.18, 0.78, 0.14], [0.04, 0.7, 0.21], [-0.1, 0.72, 0.2], [-0.27, 0.76, 0.08]], [[0.1, 0.62, 0.14], [0, 0.5, 0.2], [-0.16, 0.42, 0.18], [-0.32, 0.36, 0.06]]], { folds: 6, amp: 0.045, top: 0.5, seed: 6, hem: 0.05 });
  }));
}

const spot = (id: string) => { const [x, z, y, yaw] = PLACES[id]; return { x, z, y, facing: bearing(yaw) }; };
const make = (id: string, name: string, about: string, build: (s: Sculpt) => void, at: string[]): Work => ({ id: `uni-ephrussi-${id}`, name, place: 'Palais Ephrussi', artist: '', year: '1873', about, photo: `uni-ephrussi-${id}`, series: 'Palais Ephrussi', fixed: true, ...spot(at[0]), ...(at.length > 1 ? { also: at.slice(1).map(spot) } : {}), build });
const car = (n: number) => [...[1, 4, 7].map((i) => `caryatid-schottengasse-${i + n}`), ...[1, 4].map((i) => `caryatid-ring-${i + n}`)].filter((k) => k in PLACES);
const TOWERS = ['north-ring', 'west-ring', 'north-schottengasse'], both = (k: string, s: string) => TOWERS.map((t) => `${k}-${t}-${s}`);
export default [
  make('mantel', 'Caryatid with drawn mantle', 'One of three models that take turns below the main cornice of Theophil Hansen’s palace.', mantled, car(0)),
  make('guertel', 'Caryatid with girdled dress', 'One of three models that take turns below the main cornice of Theophil Hansen’s palace.', girdled, car(1)),
  make('kleid', 'Caryatid gathering her dress', 'One of three models that take turns below the main cornice of Theophil Hansen’s palace.', lifting, car(2)),
  make('herme', 'Herm of a woman', 'Herms carry the beam beside the windows of the corner towers.', herm, [...both('herm', 'left'), ...both('herm', 'right')]),
  make('genius-links', 'Winged genius', 'Relief over the half-round windows of the corner towers.', (s) => genius(s, 1), both('genius', 'left')),
  make('genius-rechts', 'Winged genius', 'Relief over the half-round windows of the corner towers.', (s) => genius(s, -1), both('genius', 'right')),
  make('zwickel-links', 'Reclining figure', 'Relief beside the arch of a portal.', (s) => lounger(s, 1), [...both('spandrel', 'left'), 'spandrel-main-left']),
  make('zwickel-rechts', 'Reclining figure', 'Relief beside the arch of a portal.', (s) => lounger(s, -1), [...both('spandrel', 'right'), 'spandrel-main-right']),
];

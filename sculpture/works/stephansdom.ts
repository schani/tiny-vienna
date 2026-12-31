import { add, cross, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import { drape, type DrapeOpt } from '../lib/drape.ts';
import { human, type HumanOpt, type Joints } from '../lib/figure.ts';
import { spline } from '../lib/head.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works, type Work } from '../lib/work.ts';

/**
 * Statues and gargoyles on the outside of St. Stephen's. Places are given on the cathedral's own axes, as in src/geometry/stephansdom.ts:
 * u along the nave toward the choir, v toward the south tower, `a` = degrees the front is turned from the south side (90 = choir end, -90 = west front).
 */
const T = (-35 * Math.PI) / 180;
type Spot = { x: number; z: number; y: number; facing: number; scale?: number };
const spot = (u: number, y: number, v: number, a: number, scale?: number): Spot => ({
  x: 219.82 + u * Math.cos(T) + v * Math.sin(T), z: -275.37 - u * Math.sin(T) + v * Math.cos(T), y, facing: (215 - a + 720) % 360, ...(scale ? { scale } : {}),
});
const STONE = '#a09a8f';
const place = 'Stephansdom';
const base = { place, photo: 'stephansdom-details', fixed: true, series: 'Stephansdom' } as const;

const cloth = (s: Sculpt, rails: V3[][], o: DrapeOpt = {}) => drape(s, rails, { thick: 0.04, amp: 0.035, top: 0.35, hem: 0.02, ...o });

/** feathered wing: quills hang from the arm, two short rows over them */
function wing(s: Sculpt, arm: V3[], down: V3, tip: V3, l: number, n = 11) {
  const c = spline(arm, 6);
  const at = (t: number) => { const u = t * (c.length - 1); const i = Math.min(c.length - 2, Math.floor(u)); return lerp(c[i], c[i + 1], u - i); };
  const N = norm(cross(sub(at(1), at(0)), down));
  s.tube(c, c.map((_, i) => 0.05 - (0.025 * i) / c.length), { k: 0.02 });
  for (const [row, len, w] of [[0, 1, 0.042], [1, 0.52, 0.036], [2, 0.26, 0.032]])
    for (let i = 0; i < n + row; i++) {
      const t = (i + 0.5) / (n + row);
      const d = norm(lerp(down, tip, t ** 1.2));
      const L = l * len * (0.7 + 0.35 * Math.sin((0.15 + t * 0.7) * Math.PI));
      for (const f of row ? [-1, 1] : [i % 2 ? 0.3 : -0.3]) {
        const p = add(at(t), mul(N, f * (0.02 + row * 0.012)));
        s.tube([p, add(p, mul(d, L * 0.6)), add(p, mul(d, L))], [w, w * 1.05, w * 0.45], { k: 0.003, squash: [N, 0.36] });
      }
    }
}
const book = (s: Sculpt, p: V3, r: { rx?: number; ry?: number; rz?: number } = {}) => {
  s.slab(p, [0.2, 0.27, 0.07], 0.01, { k: 0.003, ...r });
  s.slab(p, [0.18, 0.25, 0.085], 0.004, { k: 0.002, ...r });
};
/** cloak of a standing saint: over both shoulders, gathered across the front below one arm in hanging bowls */
function mantle(s: Sculpt, j: Joints, side: 1 | -1, o: { low?: number; seed?: number } = {}) {
  const [near, far] = side > 0 ? [j.shoulderL, j.shoulderR] : [j.shoulderR, j.shoulderL];
  const elbow = side > 0 ? j.elbowL : j.elbowR;
  const other = side > 0 ? j.elbowR : j.elbowL;
  const X = side;
  // back and sides
  cloth(s, [
    [add(near, [0, 0.06, 0.08]), add(near, [X * 0.05, 0.05, -0.05]), add(j.neck, [0, -0.02, -0.12]), add(far, [-X * 0.05, 0.05, -0.05]), add(far, [0, 0.06, 0.08])],
    [add(elbow, [X * 0.05, 0.02, 0.08]), add(elbow, [X * 0.08, 0, -0.08]), [0, 1.1, -0.23], add(other, [-X * 0.08, 0, -0.08]), add(other, [-X * 0.05, 0.02, 0.06])],
    [[X * 0.34, 0.62, 0.14], [X * 0.36, 0.62, -0.08], [0, 0.6, -0.27], [-X * 0.34, 0.62, -0.08], [-X * 0.33, 0.62, 0.08]],
    [[X * 0.33, o.low ?? 0.16, 0.14], [X * 0.37, 0.12, -0.08], [0, 0.08, -0.28], [-X * 0.36, 0.12, -0.08], [-X * 0.34, 0.2, 0.06]],
  ], { folds: 15, amp: 0.038, seed: o.seed ?? 3 });
  // the front: from the far hip up to the near forearm
  cloth(s, [
    [[-X * 0.27, 1.02, 0.08], [-X * 0.06, 1.02, 0.2], [X * 0.12, 1.06, 0.22], add(elbow, [-X * 0.02, 0.02, 0.12])],
    [[-X * 0.31, 0.82, 0.1], [-X * 0.08, 0.7, 0.25], [X * 0.12, 0.74, 0.27], add(elbow, [X * 0.02, -0.16, 0.12])],
    [[-X * 0.33, 0.62, 0.1], [-X * 0.1, 0.4, 0.27], [X * 0.12, 0.44, 0.29], [X * 0.31, 0.62, 0.18]],
    [[-X * 0.33, 0.5, 0.1], [-X * 0.08, 0.24, 0.27], [X * 0.14, 0.28, 0.29], [X * 0.33, 0.4, 0.17]],
  ], { folds: 6, amp: 0.05, drift: 0.6, top: 0.5, seed: (o.seed ?? 3) + 4 });
}
/** gown falling to the plinth in long folds */
function gown(s: Sculpt, o: { rx?: number; rz?: number; hem?: number; from?: number; folds?: number; seed?: number } = {}) {
  const { rx = 0.27, rz = 0.22, hem = 0.03, from = 1.12 } = o;
  const ring = (y: number, a: number, b: number): V3[] => Array.from({ length: 14 }, (_, i): V3 => { const t = (i / 14) * Math.PI * 2; return [Math.sin(t) * a, y, 0.02 + Math.cos(t) * b]; });
  cloth(s, [ring(from, 0.17, 0.14), ring(0.95, 0.2, 0.17), ring(0.5, rx * 0.88, rz * 0.9), ring(hem, rx, rz)], { closed: true, folds: o.folds ?? 15, amp: 0.034, seed: o.seed ?? 2 });
}
const plinth = (s: Sculpt, r = 0.3) => s.lathe([[0, -0.02], [r, -0.02], [r, 0.03], [r * 0.95, 0.05], [0, 0.05]], STONE, 12);

type Saint = Omit<Work, 'build' | 'x' | 'z' | 'facing' | 'place' | 'photo' | 'artist' | 'year' | 'about'> & { at: Spot[]; h?: number; about?: string; year?: string; pose: HumanOpt; dress: (s: Sculpt, j: Joints) => void };
const saint = ({ at, h = 1.95, about = 'Statue in a canopied niche on the outside of the cathedral.', year = '', pose, dress, ...w }: Saint): Work => {
  const [first, ...also] = at.map((p) => ({ ...p, scale: ((p.scale ?? h) / 1.86) }));
  return {
    ...base, ...w, artist: '', year, about, x: first.x, z: first.z, y: first.y, facing: first.facing, scale: first.scale, also,
    build: (s) => {
      s.tone = STONE;
      const deacon = pose.scannedHead;
      s.nearTris = deacon ? 84000 : 26000;
      s.farTris = 1400;
      plinth(s);
      if (deacon) s.lathe([[0, 0.04], [0.285, 0.04], [0.28, 0.076], [0, 0.076]], STONE, 12);
      s.at({ pos: [0, 0.05, 0] }, () => s.piece(() => {
        const j = human(s, { dress: 'robe', toes: 14, footL: [0.12, 0.08, 0.1], footR: [-0.12, 0.08, 0.05], headScale: 1.08, ...pose });
        dress(s, j);
        if (deacon) {
          // Turned collar at the neck of the dalmatic.
          s.detail(() => {
            for (const y of [1.485, 1.505]) s.ring([0, y, 0], 0.103, 0.011, [0, 1, 0], { k: 0.003 });
          }, 0.006);
        }
      }, deacon ? 0.012 : 0.024));
    },
  };
};

// ------------------------------------------------------------------ gargoyles
/** beast crouching on a corbel and leaning out from the wall, its mouth the spout; muzzle 1 = lion, 0 = hound */
function beast(s: Sculpt, mane: boolean) {
  s.tone = '#9b968e';
  s.nearTris = 16000;
  s.farTris = 700;
  s.piece(() => {
    const P = (x: number, y: number, z: number): V3 => [x, y, z];
    // trunk stretched from the wall upward and out
    s.tube([P(0, -0.12, -0.2), P(0, 0, 0.2), P(0, 0.12, 0.62), P(0, 0.3, 0.92)], [0.2, 0.23, 0.2, 0.15], { k: 0.05 });
    for (const x of [-1, 1]) {
      s.tube([P(x * 0.17, -0.02, 0.05), P(x * 0.25, -0.08, 0.3), P(x * 0.22, -0.34, 0.14), P(x * 0.2, -0.38, 0.3)], [0.15, 0.12, 0.07, 0.065], { k: 0.04 });
      s.tube([P(x * 0.15, 0.1, 0.62), P(x * 0.21, -0.1, 0.6), P(x * 0.18, -0.32, 0.56), P(x * 0.18, -0.35, 0.68)], [0.12, 0.08, 0.06, 0.065], { k: 0.04 });
      for (let i = -1; i <= 1; i++) for (const z of [0.32, 0.71]) s.ball(P(x * 0.19 + i * 0.045, -0.36, z), 0.03, { k: 0.012 });
      for (let i = 0; i < 4; i++) s.tube([P(x * 0.12, 0.17 + i * 0.02, 0.18 + i * 0.09), P(x * 0.225, 0.04, 0.22 + i * 0.09), P(x * 0.17, -0.12, 0.24 + i * 0.08)], 0.018, { k: 0.02 });
    }
    // head: brow, muzzle and open jaws
    const h = P(0, 0.42, 1.02);
    s.ell(h, [0.17, 0.16, 0.18], { k: 0.03 });
    s.limb(add(h, P(0, -0.01, 0.1)), add(h, P(0, 0, mane ? 0.25 : 0.32)), 0.1, 0.075, { k: 0.03 });
    s.limb(add(h, P(0, -0.12, 0.06)), add(h, P(0, -0.17, mane ? 0.21 : 0.27)), 0.07, 0.05, { k: 0.02 });
    s.limb(add(h, P(0, -0.085, 0.12)), add(h, P(0, -0.09, 0.4)), 0.045, 0.06, { cut: true, k: 0.008 });
    s.ball(add(h, P(0, 0.05, mane ? 0.3 : 0.38)), 0.035, { k: 0.015 });
    for (const x of [-1, 1]) {
      s.ell(add(h, P(x * 0.085, 0.1, 0.1)), [0.055, 0.03, 0.06], { k: 0.015 });
      s.ball(add(h, P(x * 0.095, 0.055, 0.125)), 0.033, { k: 0.004 });
      if (mane) s.ell(add(h, P(x * 0.15, 0.14, -0.03)), [0.05, 0.06, 0.03], { k: 0.01 });
      else s.tube([add(h, P(x * 0.12, 0.13, -0.02)), add(h, P(x * 0.2, 0.08, -0.1)), add(h, P(x * 0.19, -0.05, -0.12))], [0.045, 0.05, 0.025], { k: 0.01, squash: [[x, 0, 0.4], 0.5] });
      for (let i = 0; i < 3; i++) s.limb(add(h, P(x * 0.05, -0.045, 0.16 + i * 0.05)), add(h, P(x * 0.05, -0.08, 0.16 + i * 0.05)), 0.013, 0.006, { k: 0.002 });
    }
    if (mane)
      for (let r = 0; r < 3; r++)
        for (let i = 0; i < 11; i++) {
          const a = (i / 11) * Math.PI * 2 + r * 0.3;
          const R = 0.17 + r * 0.03;
          const c = add(h, P(Math.cos(a) * R, Math.sin(a) * R - r * 0.04, -0.03 - r * 0.11));
          s.tube([c, add(c, P(Math.cos(a) * 0.05, Math.sin(a) * 0.05, -0.07)), add(c, P(Math.cos(a + 0.7) * 0.06, Math.sin(a + 0.7) * 0.06 - 0.05, -0.13))], [0.05, 0.045, 0.018], { k: 0.01 });
        }
    s.tube([P(0.05, 0.05, -0.05), P(0.2, 0.2, 0.06), P(0.24, 0.12, 0.2)], [0.04, 0.03, 0.035], { k: 0.02 });
  }, 0.022);
  // corbel of leaves under it
  s.frustum([[-0.1, 0], [0.1, 0], [0.1, 0.3], [-0.1, 0.3]].reverse() as Array<[number, number]>, [[-0.26, 0], [0.26, 0], [0.26, 0.78], [-0.26, 0.78]].reverse() as Array<[number, number]>, -0.75, -0.42);
  s.block([0, -0.41, 0.36], [0.56, 0.06, 0.84]);
}
const LIONS: Spot[] = [
  spot(-32.3, 29.95, -1.75, -90, 0.72), spot(-32.3, 29.95, 3.35, -90, 0.72),
  ...[45, 135, 225, 315].flatMap((d) => { const A = Math.round(d / 90) * 90; return [-1.7, 1.7].map((e) => { const a = (A * Math.PI) / 180; return spot(25.45 + Math.sin(a) * 5.3 + Math.cos(a) * e, 78.4, 25.3 + Math.cos(a) * 5.3 - Math.sin(a) * e, A, 0.95); }); }),
  // corners of the Singertor porch
  ...[[-15.4, 22.4, -68], [-14.4, 24.1, -20], [-11.4, 24.1, 20], [-10.4, 22.4, 68]].map(([u, v, a]) => spot(u, 9, v, a, 0.72)),
  spot(0.65, 20.6, -20, 180, 1), spot(0.65, 20.6, 21.6, 0, 1),
  spot(47.9, 20.4, -17.4, 180, 1.1), spot(47.9, 20.4, 19.4, 0, 1.1), spot(60.4, 20.4, 19.2, 19, 1.1), spot(69.6, 20.4, 8.3, 23.5, 1.1), spot(73.5, 20.4, -1.62, 111, 1.1), spot(64.8, 20.4, -13.35, 118, 1.1),
];
const HOUNDS: Spot[] = [
  spot(-9.25, 20.6, -20, 180, 1), spot(-9.25, 20.6, 21.6, 0, 1), spot(10.6, 20.6, -20, 180, 1), spot(10.6, 20.6, 21.6, 0, 1),
  spot(40.25, 20.4, -17.4, 180, 1.1), spot(55.5, 20.4, -17.4, 180, 1.1), spot(40.25, 20.4, 19.4, 0, 1.1), spot(55.5, 20.4, 19.4, 0, 1.1),
  spot(64.8, 20.4, 15.6, 63, 1.1), spot(73.5, 20.4, 4.1, 73, 1.1), spot(69.7, 20.4, -6.2, 155, 1.1), spot(60.4, 20.4, -17.1, 162, 1.1),
];
const gargoyle = (id: string, name: string, at: Spot[], mane: boolean): Work => {
  const [first, ...also] = at;
  return { ...base, id, name, artist: '', year: '', about: 'Gargoyle under the parapet of the cathedral, a water spout in the shape of a beast.', ...first, also, build: (s) => beast(s, mane) };
};

export default works(
  saint({
    id: 'dom-laurentius', name: 'Hl. Laurentius', about: 'St Lawrence with the gridiron of his martyrdom, one of three statues under the west gallery.',
    at: [spot(-32.33, 27.6, -3.4, -90)],
    pose: { scannedHead: true, head: { pitch: 8 }, handR: [-0.29, 1.12, 0.29], elbowR: [-0.55, -1, -0.45], holdR: [0, 1, 0], handL: [0.2, 1.24, 0.29], elbowL: [0.56, -1, -0.38], holdL: [0.1, 1, 0] },
    dress: (s, j) => {
      gown(s, { rx: 0.25 });
      // gridiron held against his side, palm branch in the other hand
      const g = j.gripR;
      s.detail(() => {
        for (let i = 0; i < 5; i++) s.limb([-0.38 + i * 0.045, 0.42, 0.34], [-0.38 + i * 0.045, 0.98, 0.34], 0.011, 0.011, { k: 0.002 });
        for (const y of [0.42, 0.7, 0.98]) s.limb([-0.4, y, 0.34], [-0.18, y, 0.34], 0.013, 0.013, { k: 0.002 });
        s.limb([-0.29, 0.98, 0.34], add(g, [0, 0.1, 0]), 0.014, 0.014, { k: 0.002 });
        for (let i = 0; i < 7; i++) for (const e of [-1, 1]) s.limb([0.2 + i * 0.008, 1.28 + i * 0.05, 0.29], [0.2 + i * 0.008 + e * 0.056, 1.36 + i * 0.05, 0.28], 0.014, 0.006, { k: 0.004 });
        s.limb([0.19, 1.05, 0.29], [0.26, 1.7, 0.29], 0.013, 0.008, { k: 0.004 });
      }, 0.005);
      // wide sleeves of the dalmatic
      for (const [E, H, x] of [[j.elbowL, j.handL, 1], [j.elbowR, j.handR, -1]] as Array<[V3, V3, number]>) cloth(s, [[add(E, [x * 0.02, 0.07, 0.04]), add(H, [0, 0.06, 0.03])], [add(E, [x * 0.03, -0.14, 0.03]), add(H, [0, -0.1, 0.02])], [add(E, [x * 0.03, -0.42, 0.02]), add(H, [0, -0.3, 0.02])]], { folds: 4, amp: 0.025 });
      mantle(s, j, 1, { seed: 6 });
    },
  }),
  saint({
    id: 'dom-stephanus', name: 'Hl. Stephanus', about: 'St Stephen, patron of the cathedral, as a deacon with a book and the stones of his martyrdom; middle statue under the west gallery.',
    at: [spot(-32.33, 27.6, 0.8, -90)],
    pose: { scannedHead: true, handR: [-0.2, 1.2, 0.25], elbowR: [-0.56, -1, -0.38], palmR: { palm: [0.2, 1, 0], dir: [0.3, 0.1, 1], curl: 0.3 }, handL: [0.2, 1.2, 0.25], elbowL: [0.56, -1, -0.38], palmL: { palm: [0, 1, 0], dir: [-0.4, 0.1, 1], curl: 0.5 } },
    dress: (s, j) => {
      gown(s, { rx: 0.23, rz: 0.19, from: 1.3, folds: 17 });
      cloth(s, [[1.36, 0.17, 0.13], [1.1, 0.22, 0.17], [0.7, 0.25, 0.2], [0.34, 0.265, 0.215]].map(([y, a, b]) => Array.from({ length: 14 }, (_, i): V3 => { const t = (i / 14) * Math.PI * 2; return [Math.sin(t) * a, y, 0.01 + Math.cos(t) * b]; })), { closed: true, folds: 13, amp: 0.026, seed: 8 });
      for (const [E, H, x] of [[j.elbowL, j.handL, 1], [j.elbowR, j.handR, -1]] as Array<[V3, V3, number]>) cloth(s, [[add(E, [x * 0.04, 0.08, 0]), add(H, [0, 0.07, -0.04])], [add(E, [x * 0.05, -0.12, 0]), add(H, [0, -0.1, -0.05])], [add(E, [x * 0.05, -0.4, 0.02]), add(H, [x * 0.02, -0.34, -0.05])]], { folds: 5, amp: 0.025 });
      s.detail(() => {
        s.at({ pos: add(j.handR, [0.03, 0.17, 0.06]), rx: -12, ry: 14 }, () => {
          book(s, [0, 0, 0]);
          s.slab([0, 0, 0.046], [0.018, 0.17, 0.012], 0.003);
          s.slab([0, 0.035, 0.046], [0.11, 0.018, 0.012], 0.003);
          for (const x of [-0.07, 0.07]) for (const y of [-0.1, 0.1]) s.ell([x, y, 0.044], [0.011, 0.011, 0.007]);
        });
        for (const p of [[0, 0.07, 0.03], [-0.07, 0.06, 0.05], [-0.03, 0.12, 0.03]] as V3[]) s.ell(add(j.handL, p), [0.045, 0.036, 0.042], { k: 0.004 });
      }, 0.005);
    },
  }),
  saint({
    id: 'dom-michael', name: 'Erzengel Michael', about: 'The archangel Michael with spread wings and a lance over the dragon; right-hand statue under the west gallery.',
    at: [spot(-32.33, 27.6, 5, -90)],
    pose: { hair: 'curly', dress: 'robe', hem: 0.3, handR: [-0.24, 1.42, 0.22], elbowR: [-1, -0.3, 0], holdR: [-0.3, 1, -0.02], handL: [-0.06, 0.96, 0.27], elbowL: [1, -0.5, 0], holdL: [-0.3, 1, -0.02], footL: [0.13, 0.26, 0.14], footR: [-0.12, 0.2, 0.06] },
    dress: (s, j) => {
      gown(s, { rx: 0.24, rz: 0.2, hem: 0.34, folds: 12 });
      mantle(s, j, -1, { low: 0.4, seed: 5 });
      s.detail(() => {
        const d = norm(sub(j.gripL, j.gripR));
        s.limb(add(j.gripR, mul(d, -0.5)), add(j.gripL, mul(d, 0.7)), 0.016, 0.016, { k: 0.002 });
        s.limb(add(j.gripL, mul(d, 0.66)), add(j.gripL, mul(d, 0.86)), 0.032, 0.004, { k: 0.002 });
      }, 0.012);
      s.detail(() => { for (const x of [-1, 1]) wing(s, [[x * 0.08, 1.3, -0.16], [x * 0.3, 1.46, -0.17], [x * 0.52, 1.5, -0.13], [x * 0.6, 1.36, -0.1]], [x * 0.08, -1, 0], [x * 0.02, -1, 0.02], 0.98, 10); }, 0.016);
      // dragon under his feet
      s.tube([[-0.32, 0.12, 0.14], [-0.1, 0.1, 0.26], [0.16, 0.1, 0.22], [0.28, 0.14, 0], [0.1, 0.14, -0.1], [-0.2, 0.12, -0.04]], [0.07, 0.1, 0.11, 0.1, 0.09, 0.05], { k: 0.02 });
      s.limb([-0.32, 0.14, 0.16], [-0.4, 0.2, 0.28], 0.07, 0.035, { k: 0.02 });
      for (const x of [-1, 1]) s.tube([[-0.31 + x * 0.04, 0.19, 0.16], [-0.27 + x * 0.06, 0.25, 0.12]], [0.022, 0.008], { k: 0.006 });
      wing(s, [[0.1, 0.18, 0.24], [0.26, 0.3, 0.26], [0.36, 0.22, 0.22]], [0, -0.3, 0.3], [0.5, -0.6, 0.1], 0.16, 5);
    },
  }),
  gargoyle('dom-wasserspeier-loewe', 'Wasserspeier, Löwe', LIONS, true),
  gargoyle('dom-wasserspeier-hund', 'Wasserspeier, Hund', HOUNDS, false),
);

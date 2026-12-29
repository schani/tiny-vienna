import type { Mat, Part, V3 } from '../../heroes/iconicKit';

/**
 * The openwork laurel dome: about 2500 gilded leaves and 311 berries on an iron cage, every leaf by itself, open to the sky between them.
 * Centre and half axes from the laser survey: 4.7 m from the axis at the widest, top 19.8 m over the street.
 */
export const DOME = { x: 0, y: 15.55, z: -7.25, a: 4.5, b: 4.02 };
const GOLDS: Mat[] = ['metal#d8b04a', 'metal#cfa23c', 'metal#e2bd5c', 'metal#c4952f', 'metal#dcb654'];
const IRON = '#3d8a77';
/** underside of the leaves, green as the twigs */
const BACK = '#2a5f50';
const LEAVES = 2500;
const BERRIES = 311;

const rnd = (a: number, b: number) => {
  const k = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453;
  return k - Math.floor(k);
};
const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const add = (...l: V3[]): V3 => [0, 1, 2].map((i) => l.reduce((s, v) => s + v[i], 0)) as V3;
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: V3): V3 => mul(a, 1 / (Math.hypot(...a) || 1));

/** point of the shell: `u` round the axis, `v` from the top down, both in radians; k scales it */
const at = (u: number, v: number, k = 1): V3 => [DOME.x + Math.sin(v) * Math.sin(u) * DOME.a * k, DOME.y + Math.cos(v) * DOME.b * k, DOME.z + Math.sin(v) * Math.cos(u) * DOME.a * k];
const normal = (u: number, v: number): V3 => unit([(Math.sin(v) * Math.sin(u)) / DOME.a, Math.cos(v) / DOME.b, (Math.sin(v) * Math.cos(u)) / DOME.a]);

/** laurel leaf from `a` along `d`, folded along its rib, `o` is its upper side; drawn from both sides */
function leaf(p: Part, m: Mat, a: V3, d: V3, o: V3, l: number, w: number, bow: number, light: number) {
  const s = unit(cross(d, o));
  const q = (t: number, k: number, h: number): V3 => add(a, mul(d, t * l), mul(s, k * w), mul(o, h + bow * l * 4 * t * (1 - t) * 0.25));
  const rib = [q(0.06, 0, 0), q(0.36, 0, -w * 0.16), q(0.7, 0, -w * 0.13), q(1, 0, 0)];
  const edge = (e: number) => [q(0.36, e * 0.5, 0.02), q(0.7, e * 0.4, 0.015)];
  const [r, e] = [edge(1), edge(-1)];
  const both = (x: V3, y: V3, z: V3, k: number) => { p.tri(BACK, x, y, z, light * k); p.tri(m, x, z, y, light * k); };
  both(rib[0], rib[1], r[0], 0.95);
  both(rib[0], e[0], rib[1], 1.04);
  both(rib[1], rib[2], r[1], 0.95);
  both(rib[1], r[1], r[0], 0.95);
  both(rib[1], e[1], rib[2], 1.04);
  both(rib[1], e[0], e[1], 1.04);
  both(rib[2], rib[3], r[1], 0.98);
  both(rib[2], e[1], rib[3], 1.06);
}

/** lowest ring of leaves, in radians from the top */
const FOOT = 2.02;

export function dome(p: Part) {
  // cage: meridians and rings of flat iron, seen between the leaves
  const cage = 0.94;
  for (let i = 0; i < 16; i++) {
    const u = (i / 16) * 2 * Math.PI;
    for (let j = 0; j < 14; j++) p.limb(IRON, at(u, 0.14 + (j * (FOOT + 0.1 - 0.14)) / 14, cage), at(u, 0.14 + ((j + 1) * (FOOT + 0.1 - 0.14)) / 14, cage), 0.032, 0.032, 5);
  }
  for (const v of [0.14, 0.5, 0.95, 1.4, 1.85, FOOT + 0.1]) {
    const n = Math.max(12, Math.round(40 * Math.sin(v)));
    for (let i = 0; i < n; i++) p.limb(IRON, at((i / n) * 2 * Math.PI, v, cage), at(((i + 1) / n) * 2 * Math.PI, v, cage), 0.028, 0.028, 5);
  }
  // leaves in even spread, their stems climbing in turns to the left and right as on a clipped tree
  const [c0, c1] = [Math.cos(0.1), Math.cos(FOOT)];
  const tufts = Math.ceil(LEAVES / 6);
  for (let i = 0; i < LEAVES; i++) {
    const [t, k] = [Math.floor(i / 6), i % 6];
    const v = Math.acos(c0 + ((c1 - c0) * (t + 0.5)) / tufts) + 0.07 * (rnd(t, 1) - 0.5);
    const u = t * 2.399963 + 0.2 * (rnd(t, 2) - 0.5);
    const n = normal(u, v);
    const east: V3 = [Math.cos(u), 0, -Math.sin(u)];
    const up = unit(cross(n, east));
    const turn = rnd(t, 3) * 6 + k * 1.047 + (rnd(i, 3) - 0.5) * 0.5;
    const lift = 0.06 + 0.5 * rnd(i, 4);
    const flat = add(mul(up, Math.cos(turn)), mul(east, Math.sin(turn)));
    const d = unit(add(mul(flat, Math.cos(lift)), mul(n, Math.sin(lift))));
    const o = unit(add(mul(n, Math.cos(lift)), mul(flat, -Math.sin(lift)), mul(east, 0.6 * (rnd(i, 5) - 0.5))));
    const l = 0.47 + 0.16 * rnd(i, 6);
    const root = at(u, v, 0.95 + 0.05 * rnd(t, 8));
    if (!k) p.limb(IRON, at(u + 0.12, v + 0.1, cage), root, 0.022, 0.014, 4);
    leaf(p, GOLDS[Math.floor(rnd(i, 7) * GOLDS.length)], add(root, mul(d, 0.05)), d, o, l, l * 0.36, 0.5 * (rnd(i, 9) - 0.2), 0.9 + 0.2 * rnd(i, 10));
  }
  // berries stand on short stalks in twos and threes
  for (let i = 0; i < BERRIES; i++) {
    const g = Math.floor(i / 3);
    const k = (g + 0.5) / Math.ceil(BERRIES / 3);
    const v = Math.acos(c0 + (c1 - c0) * k) + 0.04 * (rnd(i, 21) - 0.5);
    const u = g * 2.399963 + 1 + ((i % 3) - 1) * (0.045 / Math.max(0.3, Math.sin(v)));
    const c = at(u, v, 1.045 + 0.02 * rnd(i, 22));
    p.limb(IRON, at(u, v, 0.96), c, 0.012, 0.01, 4);
    const r = 0.075 + 0.012 * rnd(i, 23);
    p.detail(0.16, () => p.ball(GOLDS[2], c, r, 8));
  }
}

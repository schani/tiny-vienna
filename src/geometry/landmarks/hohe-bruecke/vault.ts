import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3 } from '../../heroes/iconicKit';
import { smooth, strip } from '../../heroes/palaceKit';
import { bend, rivet } from './iron';
import { HALF, NF, SF, SPRING } from './plan';

/**
 * Passage below the bridge, drawn round x 0 with z as on the plan: corrugated sheets between curved ribs, a fluted frieze, marble strips and
 * niches above a dark band, roller shutters of the old shops below.
 */
const LEN = SF - NF;
const [WIDE, SLIM] = [1.9, (LEN - 4 * 1.9) / 5];
/** edges of the bays from the south: slim, wide, slim … */
const EDGE = Array.from({ length: 10 }, (_, i) => SF - Math.ceil(i / 2) * SLIM - Math.floor(i / 2) * WIDE);
/** angles where the marble ends and where the corrugated sheet begins */
const [A1, A2] = [0.62, 0.78];
// Tiefer Graben 08, 14 and 21 (reference/landmarks/hohe-bruecke).
// Sheltered iron has chalked to a cooler grey than the railings above.
const IRON: Mat = '#c9cac3', DULL: Mat = '#b1b5ae', DEEP: Mat = '#838481';
const MARBLE: Mat = 'marble#dedde4';
const SHUT: Mat = '#999795';
const SHADE = 0.86;

/** a surface over [angle or height, z], seen from within */
function skin(p: Part, m: Mat, at: (i: number) => Pt2, n: number, z0: number, z1: number, s: 1 | -1, light = SHADE) {
  for (let i = 0; i < n; i++) {
    const [a, b] = [at(i), at(i + 1)];
    const [q0, q1, q2, q3]: V3[] = [[s * a[0], a[1], z0], [s * a[0], a[1], z1], [s * b[0], b[1], z1], [s * b[0], b[1], z0]];
    if (s > 0) p.quad(m, q0, q1, q2, q3, light);
    else p.quad(m, q1, q0, q3, q2, light);
  }
}
/** box between two depths on the wall of side s: `x` counts inwards from the wall line of the shops */
const FACE = HALF - 0.46;
const wallBox = (p: Part, m: Mat, s: 1 | -1, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) =>
  p.box(m, Math.min(s * (FACE - x0), s * (FACE - x1)), Math.max(s * (FACE - x0), s * (FACE - x1)), y0, y1, Math.min(z0, z1), Math.max(z0, z1), true);

/** curved rib of angle section */
function rib(p: Part, z: number, w: number, d: number, a0: number, a1: number, n: number) {
  p.curve(() => {
    for (let i = 0; i < n; i++) {
      const [s, e] = [i, i + 1].map((k) => a0 + ((a1 - a0) * k) / n);
      const [i0, i1, o0, o1] = [bend(s, -d), bend(e, -d), bend(s, 0.06), bend(e, 0.06)];
      const [l, r] = [z - w / 2, z + w / 2];
      p.quad(IRON, [...i0, l], [...i0, r], [...i1, r], [...i1, l], 0.95);
      p.quad(IRON, [...o0, r], [...o1, r], [...i1, r], [...i0, r], 0.9);
      p.quad(IRON, [...i0, l], [...i1, l], [...o1, l], [...o0, l], 0.9);
    }
  });
}

export function vault(p: Part, floor: number) {
  // corrugated sheet, its waves along the street
  const waves = 78;
  const at = (i: number): Pt2 => bend(A2 + ((Math.PI - 2 * A2) * i) / (waves * 4), [0, 0.022, 0.03, 0.022][i % 4]);
  p.curve(() => { for (let k = 0; k < 5; k++) skin(p, DULL, at, waves * 4, NF + (LEN * k) / 5, NF + (LEN * (k + 1)) / 5, 1, 0.9); });
  // every rib of the shops goes over the whole vault; those at the fronts are double
  EDGE.forEach((z, i) => {
    const end = i === 0 || i === 9;
    rib(p, z + (i === 0 ? -0.05 : i === 9 ? 0.05 : 0), 0.09, 0.13, 0, end ? Math.PI : A2, end ? 60 : 14);
    if (!end) rib(p, z, 0.09, 0.13, Math.PI - A2, Math.PI, 14);
    if (!end && i % 2) rib(p, z, 0.12, 0.15, A2, Math.PI - A2, 44);
    if (!end && i % 2) for (const s of [1, -1]) for (let k = 0; k < 6; k++) {
      // small lobes where the ribs cross the frieze
      const [x, y] = bend(A2 + 0.02 + k * 0.022, -0.1);
      p.ball(IRON, [s * x, y, z + (k % 2 ? 0.08 : -0.08) * (1 - k * 0.14)], [0.03, 0.03, 0.045], 6);
    }
  });
  for (const s of [1, -1] as const) {
    // fluted frieze between two rolls
    const n = Math.round(LEN / 0.105);
    p.curve(() => {
      for (let i = 0; i < n * 4; i++) {
        const q = (k: number): [number, number] => [NF + (LEN * k) / (n * 4), [-0.05, -0.02, 0, -0.02][k % 4]];
        const [[z0, d0], [z1, d1]] = [q(i), q(i + 1)];
        for (let j = 0; j < 2; j++) {
          const [a, b] = [A1 + ((A2 - A1) * j) / 2, A1 + ((A2 - A1) * (j + 1)) / 2];
          const f = (t: number, d: number, z: number): V3 => { const [x, y] = bend(t, d); return [s * x, y, z]; };
          if (s > 0) p.quad(DULL, f(a, d0, z0), f(a, d1, z1), f(b, d1, z1), f(b, d0, z0), 0.93);
          else p.quad(DULL, f(a, d1, z1), f(a, d0, z0), f(b, d0, z0), f(b, d1, z1), 0.93);
        }
      }
    });
    for (const [a, r] of [[A1, 0.055], [A2, 0.045]]) {
      const [x, y] = bend(a, -0.03);
      p.limb(IRON, [s * x, y, NF], [s * x, y, SF], r, r, 8);
      for (let i = 0; i < n; i += 2) p.ball(IRON, [s * bend(a - 0.028, -0.05)[0], bend(a - 0.028, -0.05)[1], NF + ((i + 0.5) * LEN) / n], 0.028, 5);
    }
    // marble strips of three slabs between two ribs, and niches with a blind arch at their back
    for (let i = 0; i < 9; i++) {
      const [z1, z0] = [EDGE[i], EDGE[i + 1]];
      if (i % 2 === 0) {
        for (let k = 0; k < 4; k++) {
          const [a, b] = [(A1 * k) / 4 + (k ? 0.004 : 0), (A1 * (k + 1)) / 4 - 0.004];
          skin(p, MARBLE, (j) => bend(a + ((b - a) * j) / 3), 3, z0, z1, s, 0.93 + 0.04 * ((i + k) % 2));
        }
        skin(p, DEEP, (j) => bend((A1 * j) / 8, 0.02), 8, z0, z1, s);
        continue;
      }
      const lid = 0.46;
      skin(p, MARBLE, (j) => bend(lid - 0.012 + ((A1 - lid + 0.012) * j) / 2), 2, z0, z1, s, 0.95);
      const [lx, ly] = bend(lid);
      p.box(IRON, s * lx - 0.035, s * lx + 0.035, ly - 0.03, ly + 0.03, z0, z1, true);
      const [bx, by] = [HALF - 0.04, SPRING + 0.95];
      // sloping lid, back, cheeks
      const v = (x: number, y: number, z: number): V3 => [s * x, y, z];
      const face = (m: Mat, a: V3, b: V3, c: V3, d: V3, l: number) => (s > 0 ? p.quad(m, a, b, c, d, l) : p.quad(m, b, a, d, c, l));
      face('#b8b4b5', v(bx, by, z0), v(bx, by, z1), v(lx, ly, z1), v(lx, ly, z0), 0.8);
      const wall: Mat = 'slab#aba5a4';
      face(wall, v(bx, SPRING - 0.05, z0), v(bx, SPRING - 0.05, z1), v(bx, by, z1), v(bx, by, z0), 0.82);
      for (const [z, e] of [[z0, 1], [z1, -1]]) {
        const c: V3[] = [v(bx, SPRING, z), v(FACE + 0.02, SPRING, z), v(bend(0.2)[0], bend(0.2)[1], z), v(bend(0.33)[0], bend(0.33)[1], z), v(lx, ly, z), v(bx, by, z)];
        for (let k = 1; k + 1 < c.length; k++) s * e > 0 ? p.tri('#b1aeb0', c[0], c[k + 1], c[k], 0.85) : p.tri('#b1aeb0', c[0], c[k], c[k + 1], 0.85);
      }
      const b = new Part();
      // Shallow segmental blind arch, with the return cast into the
      // back rather than a round-headed cut-out in the stone cheek.
      const w = WIDE - 0.34;
      const arch: Pt2[] = [[-w / 2, 0], ...Array.from({ length: 13 }, (_, j): Pt2 => {
        const u = j / 6 - 1;
        return [w / 2 * u, 0.82 - 0.17 * u * u];
      }), [w / 2, 0]];
      strip(b, 'slab#938d8c', arch, arch.map(() => 0.064), -0.004, 0.033);
      // The inspection cover sits in one of the four sloping lids.
      if (i === 5 && s > 0) {
        const z = (z0 + z1) / 2;
        for (const side of [-1, 1]) {
          const a = z + side * 0.53;
          p.limb(DEEP, v(lx, ly - 0.012, a), v(bx, by - 0.012, a), 0.017, 0.017, 5);
        }
        for (const t of [0.14, 0.57]) {
          const u = lx + (bx - lx) * t, y = ly + (by - ly) * t - 0.012;
          p.limb(DEEP, v(u, y, z - 0.54), v(u, y, z + 0.54), 0.017, 0.017, 5);
        }
      }
      p.add(b, s * bx, SPRING, (z0 + z1) / 2, s > 0 ? -Math.PI / 2 : Math.PI / 2);
      // The four uplights sit on short folded brackets on the ledge.
      wallBox(p, DEEP, s, 0.05, 0.19, SPRING + 0.015, SPRING + 0.05, (z0 + z1) / 2 - 0.15, (z0 + z1) / 2 + 0.15);
      wallBox(p, '#484744', s, 0.065, 0.175, SPRING + 0.088, SPRING + 0.105, (z0 + z1) / 2 - 0.13, (z0 + z1) / 2 + 0.13);
      p.box('#8c8a7a', s * (FACE - 0.12) - 0.05, s * (FACE - 0.12) + 0.05, SPRING + 0.02, SPRING + 0.09, (z0 + z1) / 2 - 0.13, (z0 + z1) / 2 + 0.13, true);
    }
    // Raised rolled edges and triangular haunches at the band. In the
    // photograph the paint breaks first at the lower ends of the steel,
    // with rust flowing down individual joints, never across the soffit.
    EDGE.forEach((z, i) => {
      if (!i || i === EDGE.length - 1) return;
      for (const side of [-1, 1]) {
        const at = (a: number, dz: number, depth: number): V3 => {
          const [x, y] = bend(a, depth);
          return [s * x, y, z + dz * side];
        };
        const flange = (j: number) => at(A2 * j / 14, 0.043, -0.13);
        p.detail(0.05, () => {
          for (let j = 0; j < 14; j++) p.limb(IRON, flange(j), flange(j + 1), 0.016, 0.016, 5);
        });
        const brace = (j: number) => {
          const t = j / 6;
          return at(A2 + 0.082 * t, 0.052 + 0.17 * (1 - t) ** 2, -0.051 - 0.055 * t);
        };
        if (i % 2) for (let j = 0; j < 6; j++) p.limb(IRON, brace(j), brace(j + 1), 0.025, 0.025, 6);
      }
      const oxide: Mat = 'slab#96694d';
      const stain = i === 4 || i === 5 || i === 8;
      if (stain) for (let j = 0; j < 4; j++) {
        const reach = 0.018 + 0.068 * (1 + Math.sin(i * 13 + j * 8 + s)) / 2;
        const from = z + (i % 2 ? 1 : -1) * (0.092 + 0.044 * j);
        skin(p, j % 2 ? 'slab#a58670' : oxide, t => bend(0.004 + t * reach / 3, -0.004), 3, from, from + 0.008 + 0.002 * j, s);
      }
    });
    // main cornice, dark band with small posts, second cornice
    [[0.05, -0.1, -0.06], [0.16, -0.06, -0.02], [0.2, -0.02, 0.02]].forEach(([d, a, b]) => wallBox(p, IRON, s, -0.4, d, SPRING + a, SPRING + b, NF, SF));
    for (let i = 0; i < 120; i++) wallBox(p, IRON, s, 0.05, 0.09, SPRING - 0.14, SPRING - 0.1, NF + (i + 0.25) * (LEN / 120), NF + (i + 0.75) * (LEN / 120));
    wallBox(p, '#737c81', s, -0.3, 0, SPRING - 0.52, SPRING - 0.1, NF, SF);
    [[0.06, -0.6, -0.56], [0.1, -0.56, -0.51]].forEach(([d, a, b]) => wallBox(p, IRON, s, -0.3, d, SPRING + a, SPRING + b, NF, SF));
    wallBox(p, DEEP, s, -0.3, -0.1, floor, SPRING - 0.55, NF, SF);
    wallBox(p, '#8a867c', s, -0.3, 0.05, floor, floor + 0.42, NF, SF);
    EDGE.forEach((z, i) => {
      const [z0, z1] = i === 0 ? [SF - 0.08, SF] : i === 9 ? [NF, NF + 0.08] : [z - 0.04, z + 0.04];
      wallBox(p, IRON, s, -0.1, 0.06, floor + 0.4, SPRING - 0.1, z0, z1);
      for (const y of [SPRING - 0.46, SPRING - 0.17]) p.add(turned(rivetPart(), s), s * (FACE - 0.06), y, (z0 + z1) / 2);
    });
    // roller shutters: slats all the way, with a bottom bar; above the slim ones a small marble field between drooping stems
    for (let i = 0; i < 9; i++) {
      const [z1, z0] = [EDGE[i] - 0.04, EDGE[i + 1] + 0.04];
      const slim = i % 2 === 0;
      const top = SPRING - 0.6 - (slim ? 0.86 : 0);
      const k = Math.round((top - floor - 0.55) / 0.052);
      const line = (j: number): Pt2 => [FACE + 0.06 - (j % 2 ? 0.014 : 0), floor + 0.55 + ((top - floor - 0.55) * j) / (k * 2)];
      skin(p, SHUT, line, k * 2, z0, z1, s, 0.94);
      wallBox(p, SHUT, s, -0.08, -0.03, floor + 0.42, floor + 0.56, z0, z1);
      wallBox(p, DULL, s, -0.06, 0, floor + 0.44, floor + 0.47, z0, z1);
      if (!slim) {
        wallBox(p, '#5b5b52', s, -0.04, -0.02, floor + 1.25, floor + 1.3, (z0 + z1) / 2 - 0.08, (z0 + z1) / 2 + 0.08);
        continue;
      }
      const q = new Part();
      const w = z1 - z0;
      q.box(DULL, -w / 2, w / 2, 0, 0.86, -0.05, 0.02);
      q.box('marble#d7d3ca', -w / 2 + 0.1, w / 2 - 0.1, 0.1, 0.8, 0.02, 0.035);
      for (const e of [-1, 1]) {
        strip(q, IRON, smooth([[e * (w / 2 - 0.1), 0.84], [e * (w / 2 - 0.05), 0.6], [e * (w / 2 - 0.09), 0.3], [e * (w / 2 - 0.05), 0.02]], 5), Array.from({ length: 16 }, (_, j) => 0.05 - 0.002 * j), 0.02, 0.04);
        for (const y of [0.72, 0.62, 0.52]) q.ball(IRON, [e * (w / 2 - 0.12), y, 0.05], [0.022, 0.035, 0.02], 6);
      }
      p.add(q, s * FACE, top, (z0 + z1) / 2, s > 0 ? -Math.PI / 2 : Math.PI / 2);
    }
  }
}
const rivetPart = () => { const q = new Part(); rivet(q, IRON, 0, 0, 0, 0.02); return q; };
const turned = (q: Part, s: 1 | -1) => { const r = new Part(); r.add(q, 0, 0, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2); return r; };

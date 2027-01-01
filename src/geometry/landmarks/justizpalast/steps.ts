import type { Pt2 } from '../../../types';
import { Part, type V3 } from '../../heroes/iconicKit';
import { IRON, level, PALE, ROUGH } from './members';
import { PLATFORM, THRESHOLD } from './portico';

/**
 * Steps between the lions, the drive that climbs to the portico from both sides, and its curved parapets.
 * Plan from the orthophoto of 2025, heights from the laser survey. Everything runs on below the level street, as the square lies lower in places.
 */
const SETTS = 'rub#b9b3a8';
const STEP = '#d6c6a6';
const LOW = -1.6;

/** outer edge of the drive's parapet on the right: from the lion to the scroll at its end */
const BOW: Pt2[] = [[8.75, 9.3], [11, 9.3], [13, 9.32], [14.8, 9.55], [16.4, 10.0], [17.7, 10.7], [18.5, 11.6], [18.7, 12.4]];
/** the drive goes on until the street in the south, a good metre lower, is above it */
const FOOT = -1.58;
/** height of the drive by distance from the axis */
const KNOTS: Pt2[] = [[7, PLATFORM], [10, 0.4], [14, 0.08], [18, -0.42], [22, -0.76], [27, -1.12], [30.5, FOOT]];
const drive = (x: number) => {
  const a = Math.abs(x);
  for (let i = 0; i + 1 < KNOTS.length; i++) if (a < KNOTS[i + 1][0]) return KNOTS[i][1] + (KNOTS[i + 1][1] - KNOTS[i][1]) * Math.max(0, (a - KNOTS[i][0]) / (KNOTS[i + 1][0] - KNOTS[i][0]));
  return FOOT;
};

/** wall along a path with a sloping top: both faces, coping */
function parapet(p: Part, path: Pt2[], top: number[], w: number, s: number) {
  const n = path.length;
  const side = (k: number) => path.map(([x, z], i): Pt2 => {
    const [a, b] = [path[Math.max(0, i - 1)], path[Math.min(n - 1, i + 1)]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [s * (x - ((b[1] - a[1]) / l) * k), z + ((b[0] - a[0]) / l) * k];
  });
  const strip = (m: string, a: Pt2[], b: Pt2[], ya: (i: number) => number, yb: (i: number) => number, light = 1) => {
    for (let i = 0; i + 1 < n; i++) {
      const q: V3[] = [[a[i][0], ya(i), a[i][1]], [a[i + 1][0], ya(i + 1), a[i + 1][1]], [b[i + 1][0], yb(i + 1), b[i + 1][1]], [b[i][0], yb(i), b[i][1]]];
      if (s > 0) p.quad(m, q[0], q[1], q[2], q[3], light);
      else p.quad(m, q[1], q[0], q[3], q[2], light);
    }
  };
  const [o, i0] = [side(w / 2), side(-w / 2)];
  const [oo, ii] = [side(w / 2 + 0.07), side(-w / 2 - 0.07)];
  strip(PALE, o, o, () => LOW, (i) => top[i] - 0.2);
  strip(PALE, i0, i0, (i) => top[i] - 0.2, () => LOW);
  strip(PALE, oo, oo, (i) => top[i] - 0.2, (i) => top[i]);
  strip(PALE, ii, ii, (i) => top[i], (i) => top[i] - 0.2);
  strip(PALE, oo, ii, (i) => top[i], (i) => top[i], 1.03);
  strip(PALE, ii, oo, (i) => top[i] - 0.2, (i) => top[i] - 0.2, 0.7);
}

export function steps(): Part {
  const p = new Part();
  // steps to the square; below the lions they swing out in front of the pedestals
  // Schmerlingplatz, 2015 DOM and 2026 DGM. Along the centre line
  // the flight falls to -0.95 m by z=13.2 (photo b7bc1851, 2024).
  // Eleven exposed risers and one buried tread for the crossfall.
  const rise = 0.15;
  const run = 0.42;
  for (let i = 0; i < 12; i++) {
    const y = PLATFORM - (i + 1) * rise;
    const z = 8.82 + (i + 1) * run;
    const d = Math.max(0, z - 11.35);
    const w = 6.62;
    const ring: Pt2[] = [[-w, 8.4], [w, 8.4]];
    if (d) {
      const r = Math.min(d, 1.7) + 0.35;
      const n = 6;
      const c = Array.from({ length: n + 1 }, (_, k): Pt2 => { const a = (k / n) * (Math.PI / 2); return [w + 0.2 + Math.cos(a) * r, z - r + Math.sin(a) * r]; });
      ring.push([w, Math.min(11.35, c[0][1])], [c[0][0], Math.min(11.35, c[0][1])], ...c, ...c.map(([x, q]): Pt2 => [-x, q]).reverse(), [-c[0][0], Math.min(11.35, c[0][1])], [-w, Math.min(11.35, c[0][1])]);
    } else ring.push([w, z], [-w, z]);
    p.volume(ring, y - 0.5, y - 0.05, STEP, '#c4b392');
    // nosing
    p.volume(ring.map(([x, q]): Pt2 => [x * 1.003, q + (q > 9 ? 0.03 : 0)]), y - 0.05, y, STEP, STEP);
  }
  // platform and drive
  level(p, 'slab#c3bbab', [[-7, 2.5], [7, 2.5], [7, 8.84], [-7, 8.84]], PLATFORM);
  p.flat(STEP, -6.62, 6.62, PLATFORM - 0.2, PLATFORM, 8.84);
  const xs = [7, 8.5, 10, 12, 14, 16, 18, 20, 22, 24.5, 27, 30.5];
  for (const s of [-1, 1]) {
    // outer edge follows the parapet, the inner one swings to the kerb before the trees
    const outer = (x: number) => { if (x > 18.4) return 12.2 - (x - 18.4) * 0.2; let i = 0; while (i + 2 < BOW.length && BOW[i + 1][0] < x) i++; const [a, b] = [BOW[i], BOW[i + 1]]; return a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0]))); };
    const inner = (x: number) => (x < 12.6 ? 2.5 : 4.9 + Math.max(0, x - 14) * 0.16);
    for (let i = 0; i + 1 < xs.length; i++) {
      const [a, b] = [xs[i], xs[i + 1]];
      const q: V3[] = [[s * a, drive(a), inner(a)], [s * a, drive(a), outer(a)], [s * b, drive(b), outer(b)], [s * b, drive(b), inner(b)]];
      p.up(SETTS, q[0], q[1], q[2]);
      p.up(SETTS, q[0], q[2], q[3]);
      // kerb and its wall on the side of the trees
      const k = (x: number, y: number, z: number): V3 => [s * x, y, z];
      const f: V3[] = [k(a, LOW, inner(a) - 0.22), k(b, LOW, inner(b) - 0.22), k(b, drive(b) + 0.12, inner(b) - 0.22), k(a, drive(a) + 0.12, inner(a) - 0.22)];
      if (a >= 12) {
        if (s > 0) p.quad(ROUGH, f[1], f[0], f[3], f[2]);
        else p.quad(ROUGH, f[0], f[1], f[2], f[3]);
        const g: V3[] = [f[3], f[2], k(b, drive(b) + 0.12, inner(b)), k(a, drive(a) + 0.12, inner(a))];
        p.up(PALE, g[0], g[1], g[2]);
        p.up(PALE, g[0], g[2], g[3]);
        const h: V3[] = [k(a, drive(a), inner(a)), k(b, drive(b), inner(b)), g[2], g[3]];
        if (s > 0) p.quad(PALE, h[0], h[1], h[2], h[3]);
        else p.quad(PALE, h[1], h[0], h[3], h[2]);
      }
    }
    parapet(p, BOW, BOW.map(([x]) => drive(x) + 0.92), 0.5, s);
    // block with a scroll at the end of the parapet
    const coping = drive(18.75) + 0.92;
    p.box(PALE, s * 18.75 - 0.5, s * 18.75 + 0.5, LOW, coping, 12.0, 13.0, true);
    p.box(PALE, s * 18.75 - 0.58, s * 18.75 + 0.58, coping, coping + 0.16, 11.92, 13.08, true);
    p.lathe(PALE, [[0.42, coping + 0.16], [0.44, coping + 0.3], [0.3, coping + 0.48], [0, coping + 0.54]], s * 18.75, 12.5, 14);
    // pedestal of a lion: rough base, moulded shaft with sunk panels
    const [x, z0, z1] = [s * 7.72, 8.55, 11.3];
    p.box(ROUGH, x - 1.06, x + 1.06, LOW, 1.85, z0, z1, true);
    p.box(PALE, x - 1.12, x + 1.12, 1.85, 2.05, z0 - 0.06, z1 + 0.06, true);
    p.box(PALE, x - 0.92, x + 0.92, 2.05, 2.4, z0 + 0.14, z1 - 0.14, true);
    p.box(PALE, x - 0.76, x + 0.76, 2.4, 3.3, z0 + 0.3, z1 - 0.3, true);
    p.box(PALE, x - 0.88, x + 0.88, 3.3, 3.42, z0 + 0.18, z1 - 0.18, true);
    p.box(PALE, x - 0.96, x + 0.96, 3.42, 3.6, z0 + 0.1, z1 - 0.1, true);
    p.surround(PALE, { x, w: 0.86, lo: 2.62, hi: 3.1 }, z1 - 0.3, 0.09, 0.05, 0);
    // handrail along the outer steps
    const rail = (dx: number) => {
      const at = (z: number, h: number): V3 => [x - s * dx, PLATFORM - ((z - 8.82) / run) * rise + h, z];
      p.limb(IRON, at(8.4, 0.95), at(12.9, 0.95), 0.025, 0.025, 6);
      for (const z of [8.5, 9.9, 11.3, 12.8]) p.limb(IRON, at(z, -0.1), at(z, 0.95), 0.02, 0.02, 5);
    };
    rail(1.32);
  }
  // steps between the pedestals up to the doors
  for (const [c, w] of [[-4.02, 1.18], [0, 1.18], [4.02, 1.18]]) for (let i = 0; i < 5; i++) p.box(STEP, c - w, c + w, PLATFORM - 0.3, PLATFORM + (i + 1) * 0.15, 2.0, 5.0 - i * 0.33, true);
  p.box('slab#c3bbab', -6.9, 6.9, PLATFORM - 0.3, THRESHOLD, 1.4, 3.5, true);
  return p;
}

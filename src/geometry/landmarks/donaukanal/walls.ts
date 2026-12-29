import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3 } from '../../heroes/iconicKit';
import type { Shrub } from '../water/shrubs';
import { along, between, flat3, noise, row, within, type Plan } from '../water/plan';

/**
 * What is on the walls of the lower quays: graffiti, which are allowed here, and between Schwedenbrücke and Aspernbrücke the openings of
 * the gallery in which the U4 runs beside the canal. The pictures are made up in the manner of those on photographs; they change weekly.
 */
const SETS: Mat[][] = [
  ['#e0b83a', '#d5533c', '#1f2226'], ['#4fa3b8', '#e8e4d8', '#24303c'], ['#c55a8a', '#8fc0d4', '#2a2230'], ['#7fae4a', '#e7d35a', '#25301f'],
  ['#dfe3e4', '#a9b4bb', '#23272b'], ['#d9783a', '#f0dfb4', '#3a2420'], ['#7a68b4', '#c9d86a', '#1f1d2c'], ['#3f8f86', '#e59a86', '#1c2a2a'],
];
/** letters like cushions: dark rim, bright body, a glint; x 0 to w */
function piece(w: number, h: number, seed: number): Part {
  const p = new Part();
  const [body, second, rim] = SETS[Math.floor(noise(seed, 1) * SETS.length)];
  const n = Math.max(3, Math.round(w / (h * 0.5)));
  if (noise(seed, 2) > 0.45) {
    const o = Array.from({ length: 12 }, (_, i): V3 => { const a = (i / 12) * 2 * Math.PI; const k = 1 + 0.16 * (noise(seed, i + 3) - 0.5); return [w / 2 + Math.cos(a) * w * 0.56 * k, h / 2 + Math.sin(a) * h * 0.62 * k, 0.02]; });
    for (let i = 1; i < 11; i++) p.tri(second, o[0], o[i], o[i + 1]);
  }
  for (let c = 0; c < n; c++) {
    const [x, y] = [((c + 0.5) * w) / n, h / 2 + (noise(seed, c + 20) - 0.5) * h * 0.14];
    const lean = (noise(seed, c + 30) - 0.5) * 0.5;
    const shape = Array.from({ length: 9 }, (_, i): Pt2 => {
      const a = (i / 9) * 2 * Math.PI + 0.3;
      const k = 0.82 + 0.36 * noise(seed + c, i + 40);
      const s = Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))) ** -0.7;
      return [Math.cos(a) * k * s * (w / n) * 0.56, Math.sin(a) * k * s * h * 0.42];
    });
    const layer = (m: Mat, k: number, z: number, dx = 0, dy = 0) => {
      const q = shape.map(([u, v]): V3 => [x + u * k + v * lean + dx, y + v * k + dy, z]);
      for (let i = 1; i < 8; i++) p.tri(m, q[0], q[i], q[i + 1]);
    };
    layer(rim, 1.17, 0.03 + c * 0.002);
    layer(c % 2 && noise(seed, 5) > 0.6 ? second : body, 0.98, 0.06 + c * 0.002);
    // the counter of a letter: a slit, at a slant, or none
    if (noise(seed, c + 50) > 0.35) {
      const [u, v, s] = [(noise(seed, c + 55) - 0.5) * 0.25, (noise(seed, c + 60) - 0.5) * h * 0.3, 0.5 * (noise(seed, c + 65) - 0.5)];
      const [e, g] = noise(seed, c + 70) > 0.5 ? [(w / n) * 0.2, h * 0.035] : [(w / n) * 0.05, h * 0.16];
      p.quad(rim, [x + u - e, y + v - g - s * e, 0.09], [x + u + e, y + v - g + s * e, 0.09], [x + u + e, y + v + g + s * e, 0.09], [x + u - e, y + v + g - s * e, 0.09]);
    }
    p.quad('#f3f1ea', [x - w / n / 4, y + h * 0.2, 0.09], [x + w / n / 6, y + h * 0.24, 0.09], [x + w / n / 6, y + h * 0.28, 0.09], [x - w / n / 4, y + h * 0.25, 0.09]);
  }
  return p;
}
/** the wall's sides that face the water: from, to (left to right seen from there), foot, top */
function sides(plan: Plan): Array<[Pt2, Pt2, number, number]> {
  const out: Array<[Pt2, Pt2, number, number]> = [];
  const add = (a: V3, b: V3, low: number) => {
    const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
    if (l < 2.6) return;
    const at = along(plan.axis, a[0], a[2]);
    const mid: Pt2 = [between(plan.axis.map((q) => q[0]), at), between(plan.axis.map((q) => q[1]), at)];
    // p.on() faces to the left of the walk from a to b
    const face = -(b[2] - a[2]) * (mid[0] - a[0]) + (b[0] - a[0]) * (mid[1] - a[2]);
    if (face > 0.8 * l * Math.hypot(mid[0] - a[0], mid[1] - a[2])) out.push([[a[0], a[2]], [b[0], b[2]], low, (a[1] + b[1]) / 2]);
  };
  for (const [kind, high, ring, foot] of plan.walls) {
    if (kind === 'l' || high < 3) continue;
    const [r, f] = [flat3(ring), row(foot)];
    r.forEach((a, i) => { const j = (i + 1) % r.length; add(a, r[j], (f[i] + f[j]) / 2 + 1.2); add(r[j], a, (f[i] + f[j]) / 2 + 1.2); });
  }
  return out;
}
export function dress(p: Part, plan: Plan) {
  sides(plan).forEach(([a, b, foot, top], i) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const gallery = a[0] > 700 && a[0] < 935 && a[1] > -640 && top - foot > 4.4;
    if (gallery) p.on(a, b, (q) => {
      const [lo, hi] = [top - 3.6, top - 0.75];
      q.quad('#191b1b', [0.35, lo, 0.03], [l - 0.35, lo, 0.03], [l - 0.35, hi, 0.03], [0.35, hi, 0.03]);
      q.box('#b7ae9e', 0.1, l - 0.1, lo - 0.22, lo, 0, 0.2);
      q.box('#b7ae9e', 0, l, hi, hi + 0.35, 0, 0.16);
      for (const x of [0, l]) q.box('#b7ae9e', x - 0.36, x + 0.36, lo, hi, 0, 0.14);
      for (let x = 0.6; x < l - 0.4; x += 0.3) q.detail(0.03, () => q.flat('#5b655c', x, x + 0.036, lo, lo + 1.15, 0.09));
      q.box('#5b655c', 0.36, l - 0.36, lo + 1.12, lo + 1.18, 0.05, 0.12);
    });
    if (noise(a[0], a[1]) > (gallery ? 0.24 : 0.42)) return;
    const h = Math.min(gallery ? 1.2 : 2.5, (top - foot) * 0.5) * (0.72 + 0.28 * noise(i, 8));
    if (h < 0.7) return;
    const w = Math.min(l - 0.3, h * (1.6 + noise(i, 9)));
    p.on(a, b, (q) => q.add(piece(w, h, i + 0.5), 0.15 + (l - 0.3 - w) * noise(i, 3), foot + 0.35 + 0.3 * noise(i, 4), 0.02));
  });
}

/** shrubs on the green of the quays and in the beds of the floating gardens, denser there */
export function planting(plan: Plan): Shrub[] {
  const out: Shrub[] = [];
  for (const [kind, ring] of plan.floors) {
    if (kind !== 2) continue;
    const r = flat3(ring);
    const xz = r.map(([x, , z]): Pt2 => [x, z]);
    const [x0, x1, z0, z1] = [Math.min(...xz.map((q) => q[0])), Math.max(...xz.map((q) => q[0])), Math.min(...xz.map((q) => q[1])), Math.max(...xz.map((q) => q[1]))];
    const garden = x0 > 120 && x1 < 275 && z0 > -1300 && z1 < -1180 && (x1 - x0) * (z1 - z0) < 160;
    const step = garden ? 1.5 : 5.2;
    for (let x = x0 + 0.4; x < x1; x += step) for (let z = z0 + 0.4; z < z1; z += step) {
      const [u, v] = [x + (noise(x, z) - 0.5) * step, z + (noise(z, x) - 0.5) * step];
      if (!within(u, v, xz) || noise(u, v) > (garden ? 0.8 : 0.42)) continue;
      const y = r.reduce((s, q) => { const k = 1 / (0.2 + (q[0] - u) ** 2 + (q[2] - v) ** 2); return [s[0] + k * q[1], s[1] + k]; }, [0, 0]);
      const k = garden ? 0.45 + 0.4 * noise(u, 3) : 0.6 + 0.7 * noise(u, 3);
      out.push({ x: u, y: y[0] / y[1] - 0.05, z: v, r: k, h: k * 1.5, bloom: noise(v, u) > (garden ? 0.75 : 0.93) });
    }
  }
  return out;
}

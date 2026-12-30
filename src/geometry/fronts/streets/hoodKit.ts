import { type Mat, Part, type V3 } from '../../heroes/iconicKit';
import { rosette } from '../../heroes/ringOrnament';
import { chance, curl, type Pt, sprig } from './laneKit';

/** What the houses of the late baroque share: hoods that swing up over the windows, scrollwork under them, balconies of wrought iron that swell out. All on the plane z = 0. */

/** how far a hood is up at `t`, -1 to 1 along it: flat ends and between them a gable that sweeps up or a round; `arc`: a part of a circle from end to end */
export type Swing = 'gable' | 'round' | 'flat' | 'arc';
const lift = (s: Swing, t: number): number => { const g = Math.max(0, 1 - Math.abs(t) / 0.74); return s === 'flat' ? 0 : s === 'arc' ? 1 - t * t : s === 'round' ? Math.sin(Math.min(1, g * 1.35) * Math.PI / 2) ** 1.6 : (g < 0.3 ? g * g / 0.6 : g - 0.15) / 0.85; };
/** a hood: middle, foot of its ends, width, rise, how far out; `cap`: sheet metal on it */
export const swing = (p: Part, m: Mat, cap: Mat, x: number, y: number, w: number, rise: number, d: number, s: Swing, h = 0.3): void => {
  const n = s === 'flat' ? 1 : 16, steps: Pt[] = [[0.3, 0], [0.36, 0.3], [0.72, 0.42], [0.8, 0.74], [1, 0.8], [1, 1]], at = (i: number): Pt => { const t = (i / n) * 2 - 1; return [x + (t * w) / 2, y + rise * lift(s, t)]; };
  for (let i = 0; i < n; i++) {
    const [a, ya] = at(i), [b, yb] = at(i + 1);
    p.quad(m, [a, ya, 0], [b, yb, 0], [b, yb, d * 0.3], [a, ya, d * 0.3], 0.72);
    for (let k = 0; k + 1 < steps.length; k++) { const [e, u] = steps[k], [f, v] = steps[k + 1]; p.quad(m, [a, ya + u * h, e * d], [b, yb + u * h, e * d], [b, yb + v * h, f * d], [a, ya + v * h, f * d]); }
    p.quad(cap, [a, ya + h, d], [b, yb + h, d], [b, yb + h + 0.07, 0], [a, ya + h + 0.07, 0]);
  }
  for (const e of [-1, 1]) for (let k = 0; k + 1 < steps.length; k++) { const u = x + (e * w) / 2, [f, v] = steps[k], [g, r] = steps[k + 1]; const q: V3[] = [[u, y + v * h, 0], [u, y + v * h, f * d], [u, y + r * h, g * d], [u, y + r * h, 0]]; p.quad(m, ...((e > 0 ? [q[1], q[0], q[3], q[2]] : q) as [V3, V3, V3, V3]), 0.9); }
};
/** a straight gable on a ledge over a window: middle, foot, width, rise, how far out; `cap`: sheet metal on it */
export const peak = (p: Part, m: Mat, cap: Mat, x: number, y: number, w: number, rise: number, d: number): void => {
  const h = w / 2, t = 0.16; p.box(m, x - h, x + h, y, y + t, 0, d, true); p.prism(m, [[x - h * 0.9, y + t], [x + h * 0.9, y + t], [x, y + t + rise * 0.94]], 0, d * 0.32);
  for (const s of [-1, 1]) { const q: Pt[] = [[x + s * h, y + t], [x, y + t + rise], [x, y + 2 * t + rise], [x + s * h, y + 2 * t]]; p.prism(m, s > 0 ? q : [...q].reverse(), 0, d); }
  p.quad(cap, [x - h - 0.02, y + 2 * t + 0.01, d + 0.02], [x, y + 2 * t + rise + 0.01, d + 0.02], [x, y + 2 * t + rise + 0.03, 0], [x - h - 0.02, y + 2 * t + 0.03, 0]); p.quad(cap, [x, y + 2 * t + rise + 0.01, d + 0.02], [x + h + 0.02, y + 2 * t + 0.01, d + 0.02], [x + h + 0.02, y + 2 * t + 0.03, 0], [x, y + 2 * t + rise + 0.03, 0]);
};
/** two long scrolls that lean on each other under a hood, a shell between them */
export const volutes = (p: Part, m: Mat, x: number, y: number, w: number, h: number, z = 0): void => p.detail(0.06, () => {
  for (const s of [-1, 1]) {
    curl(p, m, x + s * w * 0.44, y + h * 0.78, h * 0.2, s, z, z + 0.08); curl(p, m, x + s * w * 0.13, y + h * 0.2, h * 0.17, -s, z, z + 0.08);
    let [u, v] = [x + s * w * 0.46, y + h * 0.62]; for (let k = 1; k <= 7; k++) { const t = k / 7, a = x + s * w * (0.46 - 0.33 * t), b = y + h * (0.62 - 0.56 * Math.sin((t * Math.PI) / 2)); p.limb(m, [u, v, z + 0.03], [a, b, z + 0.03], h * 0.075, h * 0.075, 5); [u, v] = [a, b]; }
    sprig(p, m, x + s * w * 0.36, y + h * 0.3, s > 0 ? -0.5 : Math.PI + 0.5, h * 0.42, h * 0.2, z, 0.05); sprig(p, m, x + s * w * 0.27, y + h * 0.3, Math.PI / 2 - s * 0.5, h * 0.36, h * 0.16, z, 0.05);
  }
  rosette(p, m, x, y + h * 0.22, z + 0.02, h * 0.16); for (let k = 0; k < 5; k++) { const a = Math.PI * (0.2 + k * 0.15); p.limb(m, [x, y + h * 0.3, z + 0.03], [x + Math.cos(a) * h * 0.3, y + h * 0.34 + Math.sin(a) * h * 0.26, z + 0.03], 0.018, 0.03, 4); }
});
/** small bracket with three grooves, as if it hung from the hood */
export const tag = (p: Part, m: Mat, x: number, y: number, w: number, h: number, d = 0.09): void => { p.box(m, x - w / 2, x + w / 2, y - h * 0.3, y, 0, d, true); for (let k = 0; k < 3; k++) p.box(m, x + (k - 1) * w * 0.3 - w * 0.11, x + (k - 1) * w * 0.3 + w * 0.11, y - h, y - h * 0.3, 0, d * 0.7); };

/** a railing of wrought iron that swells out at its foot, on a slab: from the wall round to the wall; `gilt`: crowns, leaves and studs in gold */
export const basket = (p: Part, iron: Mat, gilt: Mat | undefined, x: number, y: number, w: number, d: number, h: number, swell = 0.16): void => {
  const out = (t: number): number => swell * Math.sin(Math.PI * Math.min(1, t * 1.25) * 0.8) * (1 - t * 0.35), path: Pt[] = [[x - w / 2, 0], [x - w / 2, d], [x + w / 2, d], [x + w / 2, 0]];
  for (let e = 0; e < 3; e++) p.on(path[e], path[e + 1], (q, long) => {
    for (const [v, r] of [[0.04, 0.02], [0.16, 0.012], [0.82, 0.012], [1, 0.026]]) q.limb(iron, [-out(v), y + v * h, out(v)], [long + out(v), y + v * h, out(v)], r, r, 5);
    q.detail(0.03, () => {
      const n = Math.max(2, Math.round(long / 0.34)), c = long / n;
      for (let k = 0; k <= n; k++) { let last: V3 = [k * c, y + 0.04 * h, out(0.04)]; for (const v of [0.25, 0.5, 0.75, 1]) { const next: V3 = [k * c, y + v * h, out(v)]; if (k % 2 === 0) q.limb(iron, last, next, 0.011, 0.011, 4); last = next; } }
      for (let k = 0; k < n; k++) for (const [v, s] of [[0.34, 1], [0.62, -1]] as Pt[]) { const u = (k + 0.5) * c, z = out(v), r = c * 0.36, f = k % 2 ? 1 : -1;
        q.arc(iron, u + f * s * c * 0.08, y + v * h, r - 0.016, r, z - 0.008, z + 0.012, s > 0 ? 0.4 : Math.PI + 0.4, (s > 0 ? 0.4 : Math.PI + 0.4) + Math.PI * 1.5, 9); q.arc(iron, u - f * s * c * 0.1, y + v * h, r * 0.42, r * 0.42 + 0.014, z - 0.008, z + 0.012, 0, Math.PI * 1.7, 7); if (gilt && k % 2) q.ball(gilt, [u, y + v * h, z + 0.02], [0.03, 0.03, 0.015], 5); }
      for (let k = 0; k < n * 2; k++) q.arc(iron, (k + 0.5) * (c / 2), y + 0.9 * h, 0.035, 0.05, out(0.9) - 0.006, out(0.9) + 0.01, 0, Math.PI * 1.9, 7);
      if (gilt && e === 1) for (const [u, v, s] of [[0, 0.72, 1.1], [-0.42, 0.5, 0.9], [0.42, 0.5, 0.9]]) { const a = long / 2 + u, z = out(v) + 0.03, b = y + v * h; q.box(gilt, a - 0.12 * s, a + 0.12 * s, b, b + 0.05, z - 0.02, z + 0.03); for (let k = 0; k < 5; k++) { const t = (k - 2) / 2; q.limb(gilt, [a + t * 0.1 * s, b + 0.05, z], [a + t * 0.13 * s, b + (0.17 - 0.03 * Math.abs(t)) * s, z], 0.014, 0.008, 4); q.ball(gilt, [a + t * 0.13 * s, b + (0.19 - 0.03 * Math.abs(t)) * s, z], 0.018, 4); } for (let k = 0; k < 4; k++) sprig(q, gilt, a + (k - 1.5) * 0.07, b - 0.02, -Math.PI / 2 + (k - 1.5) * 0.4, 0.16 * s, 0.05, z); }
    });
  });
  for (const s of [-1, 1]) { const u = x + (s * w) / 2; p.limb(iron, [u, y, d], [u, y + h + 0.04, d], 0.022, 0.022, 5); p.curve(() => p.ball(gilt ?? iron, [u, y + h + 0.09, d], [0.05, 0.07, 0.05], 7)); if (gilt) p.detail(0.05, () => { for (let k = 0; k < 4; k++) sprig(p, gilt, u + s * (out(0.3 + k * 0.15) * 0.8), y + h * (0.12 + k * 0.2), Math.PI / 2 + s * (chance(k) - 0.8) * 0.5, 0.2, 0.08, d + out(0.3 + k * 0.15) * 0.8); }); }
};

/** a half round balcony: a slab `y` high over a shell on the wall, a railing whose bars swell; `rx`, `rz`: half its width, how far it stands out; `shell`: how deep the shell is, 1 as a rule */
export const belly = (p: Part, m: Mat, iron: Mat, x: number, y: number, rx: number, rz: number, h = 0.95, shell = 1): void => {
  const at = (a: number, g = 0): Pt => [x - Math.cos(a) * (rx + g), Math.sin(a) * (rz + g)], ring = (g: number): Pt[] => Array.from({ length: 17 }, (_, i) => at((Math.PI * i) / 16, g)), swell = (v: number): number => 0.17 * Math.sin(Math.PI * Math.min(1, v * 1.15));
  p.volume(ring(0.08), y - 0.12, y, m, m); p.volume(ring(0), y - 0.26, y - 0.12, m, m); p.volume(ring(-0.12), y - 0.38, y - 0.26, m, m);
  p.curve(() => { const n = 12; for (let i = 0; i < n; i++) for (const [[r, u], [e, v]] of [[[0.86, 0.36], [0.62, 0.64]], [[0.62, 0.64], [0.32, 0.84]], [[0.32, 0.84], [0.04, 0.9]]] as Array<[Pt, Pt]>) { const f = (t: number, k: number, d: number): V3 => [x - Math.cos((Math.PI * k) / n) * t * rx * 0.62, y - d * shell, Math.sin((Math.PI * k) / n) * t * rz * 0.84]; p.quad(m, f(e, i, v), f(e, i + 1, v), f(r, i + 1, u), f(r, i, u), i % 2 ? 0.86 : 1); } });
  for (const [v, r] of [[0.03, 0.018], [0.2, 0.012], [0.82, 0.012], [1, 0.024]]) { const q = ring(swell(v)); for (let i = 0; i < 16; i++) p.limb(iron, [q[i][0], y + v * h, q[i][1]], [q[i + 1][0], y + v * h, q[i + 1][1]], r, r, 5); }
  p.detail(0.03, () => { for (let k = 0; k <= 26; k++) { const a = (Math.PI * k) / 26; let last: V3 | undefined; for (const v of [0.03, 0.25, 0.5, 0.75, 1]) { const [u, z] = at(a, swell(v)), next: V3 = [u, y + v * h, z]; if (last) p.limb(iron, last, next, 0.009, 0.009, 4); last = next; } if (k % 2) { const [u, z] = at(a, 0.17); p.ball(iron, [u, y + h * 0.5, z], [0.05, 0.09, 0.05], 5); p.ball(iron, [u, y + h * 0.74, z], [0.035, 0.035, 0.035], 4); } } });
};

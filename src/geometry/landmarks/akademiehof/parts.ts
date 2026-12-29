import type { Pt2 } from '../../../types';
import type { Mat, Part, V3, Win } from '../../heroes/iconicKit';
import { stamp } from '../palais-ephrussi/kit';

/** Members of the Akademiehof: window bands, stone plates, black pillars. Heights and places from photographs laid flat against the survey. */
export const C = { panel: '#829a9e', strip: '#d9ddda', stone: '#bdb8ae', joint: '#9d988e', black: '#1f2224', white: '#e3e4e0', blind: '#8f8674', rail: 'metal#aeb4b4', glass: 'glass#8fb3b0' } as const satisfies Record<string, Mat>;
export const FLOORS = [10.5, 13.55, 16.6, 19.65];
export const TERRACE = 26.33;
const chance = (a: number, b: number): number => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };

/** four floors: a blue-green parapet, a low row of lights and a high one above it, a pale strip; `n` windows from x0 to x1 */
export function bands(p: Part, x0: number, x1: number, n: number, seed: number): void {
  const w = (x1 - x0) / n;
  FLOORS.forEach((y, f) => {
    p.box(C.panel, x0, x1, y, y + 1.3, -0.3, 0); p.box(C.strip, x0, x1, y + 2.86, y + 3.05, -0.3, 0.03); p.box(C.strip, x0, x1, y + 1.28, y + 1.36, -0.25, 0.03);
    p.detail(0.05, () => { for (let i = 0; i * w * 3 < x1 - x0; i++) p.box('#748890', x0 + i * w * 3 - 0.012, x0 + i * w * 3 + 0.012, y, y + 1.28, 0, 0.006); });
    for (let i = 0; i < n; i++) {
      const c = x0 + (i + 0.5) * w; const o: Win = { x: c, w: w - 0.06, lo: y + 1.36, hi: y + 2.86 };
      p.pane(o, -0.14, C.strip, 1, 0, 0.05, '#4c6670'); p.box(C.strip, c - w / 2, c + w / 2, y + 1.8, y + 1.88, -0.14, -0.04); p.box(C.strip, c - w / 2 - 0.045, c - w / 2 + 0.045, y + 1.3, y + 2.9, -0.14, 0.05);
      // outside blinds let down in groups
      const k = chance(Math.floor(i / 2) + seed * 7, f + seed); if (k > 0.72) p.box('#7d8486', c - w / 2 + 0.06, c + w / 2 - 0.06, y + (k > 0.86 ? 1.4 : 2.0), y + 2.86, -0.07, -0.03);
    }
    p.box(C.strip, x1 - 0.045, x1 + 0.045, y + 1.3, y + 2.9, -0.14, 0.05);
    // rod that carries the blinds, on short arms
    p.box(C.rail, x0 - 0.1, x1 + 0.1, y - 0.02, y + 0.03, 0.26, 0.31, true); p.detail(0.05, () => { for (let i = 0; i <= n; i++) p.box(C.rail, x0 + i * w - 0.015, x0 + i * w + 0.015, y, y + 0.03, 0, 0.28, true); });
  });
  p.quad('#748890', [x0, FLOORS[0], -0.3], [x1, FLOORS[0], -0.3], [x1, FLOORS[0], 0], [x0, FLOORS[0], 0]);
}
export type Piece = ['blind' | 'white' | 'window' | 'green' | 'open', number, number];
/** white fifth floor: windows, brown blinds and open loggias between white walls */
export function fifth(p: Part, l: number, list: Piece[]): void {
  const [y0, y1, a, b] = [22.7, TERRACE, 23.72, 25.4]; let at = 0;
  for (const [kind, x0, x1] of [...list, ['white', l, l] as Piece]) {
    if (x0 > at) { p.flat(C.white, at, x0, y0, y1, 0); } at = x1; if (x1 <= x0) continue;
    if (kind === 'open') {
      p.flat(C.white, x0, x1, y0, 23.0, 0); p.quad('#a8a59d', [x0, 23.0, 0], [x1, 23.0, 0], [x1, 23.0, -2.4], [x0, 23.0, -2.4]); p.quad(C.white, [x0, 23.0, 0], [x0, 23.0, -2.4], [x0, y1, -2.4], [x0, y1, 0]); p.quad(C.white, [x1, 23.0, -2.4], [x1, 23.0, 0], [x1, y1, 0], [x1, y1, -2.4]);
      const n = Math.round((x1 - x0) / 1.5); for (let i = 0; i < n; i++) p.pane({ x: x0 + ((i + 0.5) * (x1 - x0)) / n, w: (x1 - x0) / n - 0.05, lo: 23.05, hi: 25.5 }, -2.4, '#3a3f42', 1, 0, 0.07); p.flat(C.white, x0, x1, 25.5, y1, -2.4);
      p.quad('#4b4a46', [x0 + 0.3, 25.35, -0.2], [x1 - 0.3, 25.35, -0.2], [x1 - 0.3, 25.55, -2.35], [x0 + 0.3, 25.55, -2.35]); p.quad('#4b4a46', [x0 + 0.3, 25.54, -2.35], [x1 - 0.3, 25.54, -2.35], [x1 - 0.3, 25.34, -0.2], [x0 + 0.3, 25.34, -0.2]); glassRail(p, x0, x1, 23.0, -0.08); continue;
    }
    const o: Win = { x: (x0 + x1) / 2, w: x1 - x0, lo: a, hi: b }; p.wall(C.white, x0 - 0.001, x1 + 0.001, y0, y1, [o], 0, 0.16);
    const n = Math.max(1, Math.round((x1 - x0) / 1.45));
    if (kind === 'window') for (let i = 0; i < n; i++) p.pane({ x: x0 + ((i + 0.5) * o.w) / n, w: o.w / n - 0.04, lo: a, hi: b }, -0.13, C.strip, 1, 0, 0.06);
    else { const m = kind === 'blind' ? C.blind : kind === 'green' ? '#7a9c95' : '#d3d4d0'; const k = Math.max(1, Math.round(o.w / 2.4)); for (let i = 0; i < k; i++) p.flat(m, x0 + (i * o.w) / k + 0.03, x0 + ((i + 1) * o.w) / k - 0.03, a, b, -0.08); p.flat('#5d5a52', x0, x1, a, b, -0.12); }
  }
  p.box(C.rail, 0, l, 22.98, 23.03, 0.26, 0.31, true); p.box(C.white, -0.02, l + 0.02, TERRACE - 0.42, TERRACE + 0.04, -0.4, 0.12, true); glassRail(p, 0, l, TERRACE, -0.12);
}
/** glass parapet between slim posts */
export function glassRail(p: Part, x0: number, x1: number, y: number, z: number): void {
  const n = Math.max(1, Math.round((x1 - x0) / 1.6)); const w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) { const [a, b] = [x0 + i * w + 0.03, x0 + (i + 1) * w - 0.03]; p.quad(C.glass, [a, y + 0.1, z], [b, y + 0.1, z], [b, y + 0.98, z], [a, y + 0.98, z]); p.quad(C.glass, [b, y + 0.1, z - 0.01], [a, y + 0.1, z - 0.01], [a, y + 0.98, z - 0.01], [b, y + 0.98, z - 0.01]); }
  for (let i = 0; i <= n; i++) p.box(C.rail, x0 + i * w - 0.02, x0 + i * w + 0.02, y, y + 1.03, z - 0.04, z + 0.03, true); p.box(C.rail, x0, x1, y + 1.0, y + 1.05, z - 0.035, z + 0.025, true);
}
/** wall of stone plates with openings: courses 0.98 high, plates in half bond */
export function plates(p: Part, x0: number, x1: number, y0: number, y1: number, wins: Win[] = []): void {
  p.wall(C.stone, x0, x1, y0, y1, wins, 0, 0.35); const free = (x: number, y: number, h = 0): boolean => wins.every((o) => x < o.x - o.w / 2 || x > o.x + o.w / 2 || y > o.hi || y + h < o.lo);
  p.detail(0.04, () => { let k = 0; for (let y = y0; y < y1 - 0.05; y += 0.98, k++) { const cuts = [x0, ...wins.filter((o) => y > o.lo && y < o.hi).flatMap((o) => [o.x - o.w / 2, o.x + o.w / 2]).sort((a, b) => a - b), x1]; if (k) for (let i = 0; i < cuts.length; i += 2) p.flat(C.joint, cuts[i], cuts[i + 1], y - 0.008, y + 0.008, 0.004); for (let x = x0 + (k % 2 ? 0.75 : 1.5); x < x1; x += 1.5) { const t = Math.min(y1, y + 0.98); if (free(x, y, t - y)) p.flat(C.joint, x - 0.008, x + 0.008, y, t, 0.004); } } });
}
/** black framed glazing: n lights wide, rows between the marks ys */
export function black(p: Part, x0: number, x1: number, ys: number[], n: number, z: number, glass = '#3a4a50'): void {
  const w = (x1 - x0) / n; for (let i = 0; i < n; i++) for (let k = 0; k + 1 < ys.length; k++) p.pane({ x: x0 + (i + 0.5) * w, w: w - 0.04, lo: ys[k] + 0.03, hi: ys[k + 1] - 0.03 }, z, C.black, 1, 0, 0.06, glass);
  for (let i = 0; i <= n; i++) p.box(C.black, x0 + i * w - 0.06, x0 + i * w + 0.06, ys[0], ys[ys.length - 1], z, z + 0.14); for (const y of ys) p.box(C.black, x0, x1, y - 0.06, y + 0.06, z, z + 0.16);
}
/** square pillar faced in black stone */
export const pillar = (p: Part, x: number, z: number, y1: number, w = 0.95): void => stamp(p, `pillar${y1}${w}`, x, 0, z, (q) => { q.box(C.black, -w / 2, w / 2, -0.3, y1, -w / 2, w / 2, true); q.detail(0.05, () => { for (let y = 1.2; y < y1; y += 1.2) q.box('#34383a', -w / 2 - 0.004, w / 2 + 0.004, y - 0.008, y + 0.008, -w / 2 - 0.004, w / 2 + 0.004, true); }); });
/** arcade: ceiling with round lamps, shop fronts at the back */
export function arcade(p: Part, x0: number, x1: number, y: number, depth: number, shops: Array<[number, number, 'glass' | 'open' | 'wall']>): void {
  p.quad('#c9c5bb', [x0, y, -depth], [x1, y, -depth], [x1, y, 0], [x0, y, 0]); p.quad('#a7a39a', [x0, 0.24, 0], [x1, 0.24, 0], [x1, 0.24, -depth], [x0, 0.24, -depth]);
  for (let x = x0 + 1.4; x < x1; x += 2.6) p.lathe('lamp#fff3d8', [[0, y - 0.01], [0.13, y - 0.012]], x, -depth / 2, 10);
  for (const [a, b, kind] of shops) {
    if (kind === 'wall') { p.flat(C.stone, a, b, 0, y, -depth); continue; }
    if (kind === 'open') { p.flat('#24272a', a, b, 0, y, -depth - 5); p.quad('#5a5854', [a, y, -depth - 5], [b, y, -depth - 5], [b, y, -depth], [a, y, -depth]); p.quad('#8d8a82', [a, 0.24, -depth], [b, 0.24, -depth], [b, 0.24, -depth - 5], [a, 0.24, -depth - 5]); p.quad('#3a3c3d', [a, 0, -depth], [a, 0, -depth - 5], [a, y, -depth - 5], [a, y, -depth]); p.quad('#3a3c3d', [b, 0, -depth - 5], [b, 0, -depth], [b, y, -depth], [b, y, -depth - 5]); const n = 4; for (let i = 0; i < n; i++) p.pane({ x: a + ((i + 0.5) * (b - a)) / n, w: (b - a) / n - 0.1, lo: 0.3, hi: 2.9 }, -depth - 4.95, C.black, 2, 0, 0.06); continue; }
    const n = Math.max(1, Math.round((b - a) / 2.1)); black(p, a, b, [0.3, 2.45, y], n, -depth); p.box(C.black, a, b, 0, 0.32, -depth - 0.05, -depth + 0.1); const c = a + (Math.floor(n / 2) + 0.5) * ((b - a) / n); for (const s of [-1, 1]) p.box(C.rail, c + s * 0.1 - 0.015, c + s * 0.1 + 0.015, 0.9, 1.7, -depth + 0.12, -depth + 0.16);
  }
}
/** rooms on the roof: grey sheet box with louvres on one side */
export function hut(p: Part, ring: Pt2[], y0: number, y1: number): void { p.volume(ring, y0, y1, 'seam#a5aaa8', '#c4c5c0'); const c: V3 = [0, 0, 0]; ring.forEach(([x, z]) => { c[0] += x / ring.length; c[2] += z / ring.length; }); p.box(C.rail, c[0] - 0.4, c[0] + 0.4, y1, y1 + 0.35, c[2] - 0.4, c[2] + 0.4, true); }

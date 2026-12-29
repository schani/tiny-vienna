import type { Pt2 } from '../../../types';
import { Part } from '../../heroes/iconicKit';
import { palmette } from '../../heroes/ringOrnament';
import { shield } from '../arkaden/house';
import { lights } from '../arkaden/kit';
import { blocks, bracket, stamp } from '../palais-ephrussi/kit';

export const TRIM = '#dcc9ab';
export const WALL = '#cfba9a';
export const ROUGH = '#c6b08f';
export const SASH = '#6b4436';
export const GLASS = '#46565c';
const COPPER = 'metal#8fa39a';

/** plan of the bay: middle face straight, sides slanting back to the wall; `o` metres added all round */
const plan = (o: number): Pt2[] => [[-2.32 - o, 0], [-2.2 - o, 0.42 + o * 0.7], [-0.98 - o * 0.4, 1.12 + o], [0.98 + o * 0.4, 1.12 + o], [2.2 + o, 0.42 + o * 0.7], [2.32 + o, 0]];
/** same plan rounded, for slabs and cornices */
const swell = (o: number, n = 14): Pt2[] => { const r = 2.35 + o; const d = 1.24 + o; return Array.from({ length: n + 1 }, (_, i): Pt2 => { const a = Math.PI - (Math.PI * i) / n; const c = Math.cos(a); return [Math.sign(c) * Math.abs(c) ** 0.8 * r, Math.sin(a) ** 0.62 * d]; }); };
const slab = (p: Part, r: Pt2[], y0: number, y1: number, m = TRIM): void => { p.volume([...r].reverse(), y0, y1, m, m); for (let i = 1; i + 1 < r.length; i++) p.tri(m, [r[0][0], y0, r[0][1]], [r[i + 1][0], y0, r[i + 1][1]], [r[i][0], y0, r[i][1]], 0.75); };

/** bay over two storeys on four piers whose atlantes are left out; its axis is x = 0, the wall z = 0. After street pictures 1318-1 and -2 (Panoramax). */
export function oriel(p: Part): void {
  // piers behind the atlantes: rusticated foot, tapering shaft, scroll under the slab
  for (const [x, z, turn] of [[-1.98, 0.52, -0.5], [-0.98, 0.9, -0.12], [0.98, 0.9, 0.12], [1.98, 0.52, 0.5]]) stamp(p, 'oriel pier', x, 0, z, (q) => {
    q.box(TRIM, -0.3, 0.3, 3.3, 3.55, -0.95, 0.3, true); q.box(WALL, -0.26, 0.26, 3.55, 4.75, -0.95, 0.24); q.box(TRIM, -0.32, 0.32, 4.75, 4.95, -0.95, 0.32, true);
    q.box(WALL, -0.17, 0.17, 4.95, 6.6, -0.95, -0.12); q.box(TRIM, -0.3, 0.3, 6.6, 6.92, -0.95, 0.3, true); q.detail(0.08, () => { palmette(q, TRIM, 0, 3.7, 0.24, 0.36, 0.85, 0.06, 5); });
  }, turn);
  slab(p, swell(0.05), 6.92, 7.12); p.run(swell(0.05), [[0, 7.1], [0.02, 7.3], [-0.08, 7.36], [-0.08, 7.6]], TRIM);
  p.detail(0.1, () => { for (const x of [-1.7, -0.9, 0, 0.9, 1.7]) bracket(p, TRIM, x, 7.36, 7.78, Math.abs(x) > 1.5 ? 0.62 : 1.0, 0.32, 0.2); });
  slab(p, swell(0.28), 7.78, 7.95); p.run(swell(0.28), [[0, 7.9], [0.12, 8.05], [0.12, 8.16], [-0.2, 8.2]], TRIM);
  storey(p, 8.16, 9.0, 9.1, 11.85, 12.35);
  // cornice between the storeys carries the balustrade of the upper one
  slab(p, swell(-0.02), 12.35, 12.5); p.run(swell(-0.02), [[0, 12.45], [0.02, 12.78]], TRIM); p.detail(0.08, () => consoles(p, 12.5, 12.8)); slab(p, swell(0.24), 12.8, 12.92); p.run(swell(0.24), [[0, 12.88], [0.12, 13.02], [0.12, 13.12], [-0.2, 13.16]], TRIM);
  storey(p, 13.12, 13.92, 14.05, 16.5, 16.95);
  slab(p, swell(-0.02), 16.95, 17.1); p.run(swell(-0.02), [[0, 17.05], [0.02, 17.4]], TRIM); p.detail(0.08, () => consoles(p, 17.1, 17.42)); slab(p, swell(0.28), 17.42, 17.54); p.run(swell(0.28), [[0, 17.5], [0.14, 17.66], [0.14, 17.78], [-0.05, 17.82]], TRIM);
  const r = swell(0.26); for (let i = 0; i + 1 < r.length; i++) p.quad(COPPER, [r[i][0], 17.8, r[i][1]], [r[i + 1][0], 17.8, r[i + 1][1]], [r[i + 1][0] * 0.86, 18.5, 0.02], [r[i][0] * 0.86, 18.5, 0.02]);
}
const consoles = (p: Part, y0: number, y1: number): void => { const r = swell(0, 12); for (let i = 1; i < 12; i++) { const [x, z] = r[i]; const [a, b] = [r[i - 1], r[i + 1]]; const t = Math.atan2(a[1] - b[1], b[0] - a[0]); stamp(p, `oriel console${y1 - y0}`, x, y0, z, (q) => q.prism(TRIM, [[-0.08, 0.06], [0.08, 0.06], [0.08, y1 - y0], [-0.08, y1 - y0]], -0.1, 0.24), t); } };

/** one storey: balustrade between pedestals, three windows between columns, entablature */
function storey(p: Part, y0: number, rail: number, lo: number, hi: number, y1: number): void {
  const r = plan(0);
  for (let i = 0; i + 1 < r.length; i++) p.on(r[i], r[i + 1], (q, l) => {
    if (l < 0.6) { q.flat(WALL, 0, l, y0, y1, 0); return; }
    const w = i === 2 ? 1.22 : 0.74;
    q.wall(WALL, 0, l, y0, y1, [{ x: l / 2, w, lo, hi }], 0, 0.24); lights(q, { x: l / 2, w, lo, hi }, -0.2, SASH, GLASS, 1, 0, TRIM);
    q.detail(0.08, () => { for (const s of [-1, 1]) q.box(TRIM, l / 2 + s * (w / 2 + 0.07) - 0.06, l / 2 + s * (w / 2 + 0.07) + 0.06, lo, hi + 0.12, 0, 0.06); q.box(TRIM, l / 2 - w / 2 - 0.13, l / 2 + w / 2 + 0.13, hi, hi + 0.13, 0, 0.07); });
    q.balustrade(TRIM, 0.24, l - 0.24, y0, rail - y0, 0.06, 0.2, 0.16);
  });
  // pedestals and columns on the four edges
  for (const [x, z, t] of [[-2.12, 0.5, -0.5], [-1.02, 1.12, -0.2], [1.02, 1.12, 0.2], [2.12, 0.5, 0.5]]) stamp(p, `oriel column${y1 - y0}`, x, y0, z, (q) => {
    const h = y1 - y0; const e = rail - y0;
    q.box(TRIM, -0.24, 0.24, 0, e - 0.1, -0.2, 0.22, true); q.box(TRIM, -0.28, 0.28, e - 0.1, e, -0.2, 0.26, true);
    q.column(TRIM, 0, 0, e, h - 0.02, 0.15, 14, 0.34);
    q.detail(0.07, () => { for (const s of [-1, 1]) q.arc(TRIM, s * 0.17, h - 0.2, 0.015, 0.08, 0.1, 0.24, 0, Math.PI * 2, 8); palmette(q, TRIM, 0, h - 0.36, 0.15, 0.2, 0.2, 0.05, 5); q.lathe(TRIM, [[0.15, e + 0.55], [0.18, e + 0.58], [0.18, e + 0.64], [0.15, e + 0.67]], 0, 0, 12); });
  }, t);
}

/** portal between banded columns: arched door with a mask on its keystone, consoles, broken segment gable with a rail; x = 0 its axis, z = 0 the wall. After street picture 1318-3 (KartaView). */
export function portal(p: Part, gate: (q: Part) => void): void {
  const m = '#c3bba6';
  const dark = '#a79f8c';
  const d = 0.42;
  const [r, s] = [1.2, 4.1];
  // wall of the portal with its opening, banded like the columns
  const win = { x: 0, w: 2 * r, lo: 0.1, hi: s + r, arch: true };
  p.wall(dark, -2.6, 2.6, 0.1, 6.35, [win], d, d + 0.35);
  blocks(p, m, -2.58, 2.58, 0.7, 6.2, 0.46, d, 0.07, { wins: [{ x: 0, w: 2 * r + 0.7, lo: 0, hi: s }], arches: [{ x: 0, y: s, r: r + 0.35 }], len: 0.9 });
  p.arc(m, 0, s, r, r + 0.32, d, d + 0.1, 0, Math.PI, 20); for (const t of [-1, 1]) p.box(m, t * (r + 0.16) - 0.16, t * (r + 0.16) + 0.16, 0.7, s, d, d + 0.1);
  for (let i = 0; i < 9; i++) if (i !== 4) { const [a, b] = [(i + 0.06) / 9, (i + 0.94) / 9].map((v) => v * Math.PI); const f = (q: number, t: number): Pt2 => [Math.cos(t) * q, s + Math.sin(t) * q]; const l = i % 2 ? 2.0 : 1.72; p.prism(m, [f(r + 0.02, a), f(l, a), f(l, b), f(r + 0.02, b)], d, d + 0.17); }
  gate(p);
  for (const e of [-1, 1]) {
    p.box(m, e * 1.98 - 0.42, e * 1.98 + 0.42, 0.1, 1.0, d, 1.38); p.run([[e * 1.98 - 0.42, d], [e * 1.98 - 0.42, 1.38], [e * 1.98 + 0.42, 1.38], [e * 1.98 + 0.42, d]], [[0, 0.88], [0.05, 0.92], [0.05, 1.0], [-0.1, 1.04]], m); p.quad(m, [e * 1.98 - 0.42, 1.0, 1.38], [e * 1.98 + 0.42, 1.0, 1.38], [e * 1.98 + 0.42, 1.0, d], [e * 1.98 - 0.42, 1.0, d]);
    stamp(p, 'banded column', e * 1.98, 1.0, 0.96, (q) => {
      q.lathe(m, [[0.4, 0], [0.4, 0.08], [0.33, 0.14], [0.36, 0.22], [0.3, 0.28]], 0, 0, 22);
      for (let i = 0; i < 10; i++) { const y = 0.3 + i * 0.47; const R = 0.3 - i * 0.003; q.lathe(m, i % 2 ? [[R, y], [R, y + 0.47]] : [[R, y], [R + 0.055, y + 0.05], [R + 0.055, y + 0.42], [R, y + 0.47]], 0, 0, 22); }
      q.lathe(m, [[0.27, 4.98], [0.33, 5.03], [0.27, 5.08], [0.27, 5.14], [0.36, 5.24], [0.36, 5.27]], 0, 0, 22); q.box(m, -0.4, 0.4, 5.25, 5.36, -0.4, 0.4, true);
    });
    // piece of entablature over the column with a cartouche on its corner
    p.box(m, e * 1.98 - 0.44, e * 1.98 + 0.44, 6.36, 7.35, d, 1.4, true); shield(p, m, e * 1.98, 6.86, 1.4, 0.66, 0.78);
    p.run([[e * 1.98 - 0.44, d], [e * 1.98 - 0.44, 1.4], [e * 1.98 + 0.44, 1.4], [e * 1.98 + 0.44, d]], [[0, 6.36], [0.05, 6.4], [0.05, 6.52], [0, 6.56]], m);
    // half of the broken gable
    const [R, c] = [3.9, 5.15];
    for (const [a, b, z] of [[0, 0.14, 1.5], [0.14, 0.27, 1.68], [0.27, 0.36, 1.78]]) for (let i = 0; i < 6; i++) { const g = (k: number, q: number): Pt2 => { const t = 0.69 - (0.4 * k) / 6; return [e * Math.sin(t) * (R + q - 0.36), c - 0.36 + Math.cos(t) * (R + q - 0.36) - 0.02]; }; const o: Pt2[] = [g(i, a), g(i, b), g(i + 1, b), g(i + 1, a)]; p.prism(m, e > 0 ? o : o.reverse(), d, z); }
  }
  p.box(m, -1.6, 1.6, 6.36, 7.35, 0, 0.95, true);
  for (const x of [-1.15, -0.4, 0.4, 1.15]) stamp(p, 'portal console', x, 6.56, 0.95, (q) => bracket(q, m, 0, 0, 0.78, 0, 0.4, 0.3));
  p.box(m, -2.5, 2.5, 7.33, 7.48, 0, 1.42, true); p.run([[-2.46, 0], [-2.46, 1.4], [2.46, 1.4], [2.46, 0]], [[0.02, 7.44], [0.1, 7.5], [0.24, 7.64], [0.24, 7.74], [-1.5, 7.8]], m);
  p.balustrade(m, -1.0, 1.0, 7.78, 0.75, 1.05, 0.24, 0.2); p.box(m, -2.4, 2.4, 7.75, 8.3, 0, 0.75, true);
}

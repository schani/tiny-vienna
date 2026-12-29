import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3 } from '../../heroes/iconicKit';
import { hash } from '../schottenstift/kit';
import { CEILING, DECK, PLATFORM } from './pit';

/** Stairs and escalators from the street to the hall, each under a glass house. */
export interface Stair {
  /** ends of the open edge at street level, the way down to the left of a towards b seen on the map */
  a: Pt2;
  b: Pt2;
  /** length of the opening in the street */
  len: number;
  /** ends in a passage of its own instead of the hall */
  lone?: boolean;
  posters: Mat[];
}
export const STREET = 0.33;
/** from the edge of the street to the foot of the stairs */
const TOTAL = 10.9, TOP = 0.95, SLOPE = (STREET - PLATFORM) / (TOTAL - TOP - 0.25);

const corner = (s: Stair, x: number, z: number): Pt2 => { const l = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]); const [u, w] = [(s.b[0] - s.a[0]) / l, (s.b[1] - s.a[1]) / l]; return [s.a[0] + u * x - w * z, s.a[1] + w * x + u * z]; };
const wide = (s: Stair) => Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]);
/** gap the stairs need in the hall's ceiling */
export const holeOf = (s: Stair): Pt2[] => { const w = wide(s); return [corner(s, 0, 0), corner(s, w, 0), corner(s, w, TOTAL - 1.6), corner(s, 0, TOTAL - 1.6)]; };
/** ground they stand on, with a margin */
export const DOWN = (s: Stair, m: number): Pt2[] => { const w = wide(s); return [corner(s, -m, -m), corner(s, w + m, -m), corner(s, w + m, TOTAL + 1 + m), corner(s, -m, TOTAL + 1 + m)]; };
export const opening = (s: Stair): Pt2[] => { const w = wide(s); return [corner(s, 0, 0), corner(s, w, 0), corner(s, w, s.len), corner(s, 0, s.len)]; };

const STEEL = 'metal#8f8e89', BRONZE = 'metal#5e5346', STONE = ['#94866c', '#8b7d64', '#9b8d73', '#857860'];
const yAt = (z: number) => (z < TOP ? STREET : z > TOTAL - 0.25 ? PLATFORM : STREET - (z - TOP) * SLOPE);

function treads(p: Part, x0: number, x1: number, m: Mat, riser: Mat, metal: boolean) {
  const n = 33;
  const [dz, dy] = [(TOTAL - 0.25 - TOP) / n, (STREET - PLATFORM) / n];
  for (let i = 0; i < n; i++) {
    const [z, y] = [TOP + i * dz, STREET - i * dy];
    p.quad(riser, [x0, y - dy, z], [x1, y - dy, z], [x1, y, z], [x0, y, z], 0.9);
    p.up(m, [x0, y - dy, z], [x1, y - dy, z], [x1, y - dy, z + dz]); p.up(m, [x0, y - dy, z], [x1, y - dy, z + dz], [x0, y - dy, z + dz]);
    p.detail(0.04, () => { if (metal) for (const k of [0, 1]) p.quad('#c8a83a', [x0 + 0.01 + k * (x1 - x0 - 0.05), y - dy + 0.003, z + dz], [x0 + 0.04 + k * (x1 - x0 - 0.05), y - dy + 0.003, z + dz], [x0 + 0.04 + k * (x1 - x0 - 0.05), y - dy + 0.003, z], [x0 + 0.01 + k * (x1 - x0 - 0.05), y - dy + 0.003, z]); else p.quad('#4b463d', [x0, y - dy + 0.003, z + dz], [x1, y - dy + 0.003, z + dz], [x1, y - dy + 0.003, z + dz - 0.04], [x0, y - dy + 0.003, z + dz - 0.04]); });
  }
}
/** side of an escalator: steel skirt with rounded ends and a black handrail */
function cheek(p: Part, x: number) {
  const zs = [0.0, 0.05, 0.16, 0.34, 0.6, TOP, 1.7, 3, 5, 7, TOTAL - 1.4, TOTAL - 0.25, TOTAL + 0.1, TOTAL + 0.36, TOTAL + 0.54, TOTAL + 0.65, TOTAL + 0.7];
  const end = (z: number) => Math.min(1, Math.max(0, Math.min(z, TOTAL + 0.7 - z)) / 0.36);
  const hi = (z: number) => yAt(z) + 0.52 + 0.43 * Math.sqrt(1 - (1 - end(z)) ** 2);
  const lo = (z: number) => { const e = end(z); return yAt(z) + (e < 1 ? 0.52 - 0.52 * Math.sqrt(1 - (1 - e) ** 2) : 0) - (z > TOP - 0.3 && z < TOTAL ? 0.25 : 0); };
  const w = 0.055;
  p.curve(() => { for (let i = 0; i + 1 < zs.length; i++) {
    const [a, b] = [zs[i], zs[i + 1]];
    p.quad(STEEL, [x + w, lo(b), b], [x + w, lo(a), a], [x + w, hi(a), a], [x + w, hi(b), b], 0.92 + 0.1 * (i % 2)); p.quad(STEEL, [x - w, lo(a), a], [x - w, lo(b), b], [x - w, hi(b), b], [x - w, hi(a), a], 0.92 + 0.1 * (i % 2));
  } });
  p.curve(() => { for (let i = 0; i + 1 < zs.length; i++) p.limb('#1b1b1c', [x, hi(zs[i]) + 0.015, zs[i]], [x, hi(zs[i + 1]) + 0.015, zs[i + 1]], 0.05, 0.05, 7); });
  p.curve(() => { for (const at of [0, TOTAL + 0.7]) { const y = yAt(at) + 0.52; p.limb('#1b1b1c', [x, y - 0.3, at + (at ? -0.08 : 0.08)], [x, y + 0.05, at], 0.05, 0.05, 7); } });
}

export function stair(p: Part, clear: Part, s: Stair) {
  const w = wide(s);
  const q = new Part(), g = new Part();
  const end = s.lone ? TOTAL + 3.4 : TOTAL;
  // shaft: walls of conglomerate slabs down to the hall, lit from above
  const wall = (x: number, face: 1 | -1) => {
    for (let z = 0; z < end; z += 1.09) {
      const z1 = Math.min(end, z + 1.09);
      const y1 = z < s.len - 0.01 ? STREET - 0.01 : s.lone ? CEILING + 0.05 : DECK;
      for (let y = Math.floor((yAt(Math.min(z1, TOTAL)) - 0.4) / 0.42) * 0.42; y < y1; y += 0.42) {
        const [a, b] = [Math.max(PLATFORM, y), Math.min(y1, y + 0.42)];
        if (b - a < 0.02) continue;
        const m = STONE[Math.floor(hash(z + x, y) * 4)];
        if (face > 0) q.quad(m, [x, a, z1], [x, a, z], [x, b, z], [x, b, z1]); else q.quad(m, [x, a, z], [x, a, z1], [x, b, z1], [x, b, z]);
      }
    }
  };
  wall(0.02, 1); wall(w - 0.02, -1);
  if (!s.lone) for (const [x, f] of [[-0.02, -1], [w + 0.02, 1]]) { const o: V3[] = [[x, PLATFORM, 0], [x, PLATFORM, end], [x, CEILING + 0.05, end], [x, CEILING + 0.05, 0]]; if (f > 0) q.quad(STONE[1], o[1], o[0], o[3], o[2]); else q.quad(STONE[1], o[0], o[1], o[2], o[3]); q.box(STONE[2], Math.min(x, x - f * 0.04), Math.max(x, x - f * 0.04), PLATFORM, CEILING + 0.05, end - 0.02, end + 0.01, true); }
  // edge of the street deck over the lower part of the stairs
  const low = s.lone ? CEILING + 0.05 : DECK;
  q.quad('#8f897d', [0, low, s.len], [w, low, s.len], [w, STREET - 0.01, s.len], [0, STREET - 0.01, s.len]);
  q.quad('#8f897d', [w, low, s.len], [0, low, s.len], [0, STREET - 0.01, s.len], [w, STREET - 0.01, s.len]);
  q.quad('#7d776c', [0, low, s.len], [0, low, s.lone ? end : TOTAL - 1.6], [w, low, s.lone ? end : TOTAL - 1.6], [w, low, s.len], 0.9);
  if (s.lone) {
    q.quad('#9a9283', [0, PLATFORM, end], [w, PLATFORM, end], [w, PLATFORM, TOTAL - 0.3], [0, PLATFORM, TOTAL - 0.3]);
    q.quad('#4d463b', [w, PLATFORM, end], [0, PLATFORM, end], [0, low, end], [w, low, end], 0.8);
    q.box('lamp#fffbea', 0.4, w - 0.4, low - 0.05, low, end - 1.7, end - 1.56, true); q.box('lamp#fffbea', 0.4, w - 0.4, low - 0.05, low, end - 3.4, end - 3.26, true);
  } else q.box('#7c766b', 0, w, CEILING - 0.05, DECK, TOTAL - 1.6, TOTAL - 1.5, true);
  // landing, then escalator, stairs, escalator; a narrow opening has only one escalator
  q.quad('#7f7c76', [0, STREET, TOP], [w, STREET, TOP], [w, STREET, 0], [0, STREET, 0]);
  q.quad('#6f6a61', [w, PLATFORM - 0.1, 0.001], [0, PLATFORM - 0.1, 0.001], [0, STREET, 0.001], [w, STREET, 0.001]);
  q.detail(0.03, () => { for (let k = 0; k < 14; k++) q.quad('#3d3d3c', [0.3, STREET + 0.004, 0.62 - k * 0.04], [w - 0.3, STREET + 0.004, 0.62 - k * 0.04], [w - 0.3, STREET + 0.004, 0.6 - k * 0.04], [0.3, STREET + 0.004, 0.6 - k * 0.04]); });
  const E = 1.42;
  const lanes: Pt2[] = w > 4 ? [[0.12, 0.12 + E], [w - 0.12 - E, w - 0.12]] : [[0.1, 0.1 + E]];
  for (const [a, b] of lanes) { cheek(q, a + 0.14); cheek(q, b - 0.14); treads(q, a + 0.2, b - 0.2, 'metal#5d5e5c', 'metal#4a4b49', true); for (const [c, d] of [[a, a + 0.09], [b - 0.09, b]]) for (const [z0, z1] of [[TOP, 4], [4, 7], [7, TOTAL]]) q.quad('metal#77777a', [c, yAt(z1) + 0.02, z1], [d, yAt(z1) + 0.02, z1], [d, yAt(z0) + 0.02, z0], [c, yAt(z0) + 0.02, z0]); }
  const [x0, x1] = [lanes[0][1], w > 4 ? lanes[1][0] : w - 0.04];
  treads(q, x0, x1, '#a59e8e', '#8a8475', false);
  // red posts that keep prams out
  if (!s.lone) for (const [a] of lanes) { q.limb(STEEL, [a - 0.02, PLATFORM, TOTAL + 1], [a - 0.02, PLATFORM + 1.05, TOTAL + 1], 0.035, 0.035, 8); q.box('#c21f26', a - 0.08, a + 0.04, PLATFORM + 1.05, PLATFORM + 1.2, TOTAL + 0.94, TOTAL + 1.06, true); }
  for (const x of [x0 + 0.08, x1 - 0.08]) q.curve(() => { q.limb('metal#b0aea6', [x, STREET + 0.92, TOP - 0.2], [x, STREET + 0.92, TOP], 0.022, 0.022, 7); q.limb('metal#b0aea6', [x, STREET + 0.92, TOP], [x, PLATFORM + 0.92, TOTAL - 0.25], 0.022, 0.022, 7); });

  // glass house: dark kerb, bronze posts, handrail, clear panes up to the roof
  const H = 2.98;
  const side = (draw: (f: Part, c: Part) => void, x: number, z: number, turn: number) => { const f = new Part(), c = new Part(); draw(f, c); q.add(f, x, 0, z, turn); g.add(c, x, 0, z, turn); };
  const glaze = (len: number, poster?: Mat) => (f: Part, c: Part) => {
    // the exits across the street stand on a kerb of pale stone, their posts are painted green
    const [k, post]: [number, Mat] = s.lone ? [0.45, '#8c988c'] : [0.28, BRONZE];
    f.box(s.lone ? 'ashlar#a5a198' : '#4a4540', -0.1, len + 0.1, STREET - 0.05, STREET + k, -0.16, 0.16, true);
    const n = Math.max(2, Math.round(len / (s.lone ? 2 : 1.5)));
    for (let i = 0; i <= n; i++) { const x = (len * i) / n; f.box(post, x - 0.05, x + 0.05, STREET + k, H, -0.09, 0.09, true); }
    f.box(post, 0, len, H - 0.1, H, -0.05, 0.05, true);
    f.detail(0.05, () => { f.limb('metal#b4b1a8', [0, 1.4, 0.13], [len, 1.4, 0.13], 0.025, 0.025, 8); });
    for (let i = 0; i < n; i++) {
      const [a, b] = [(len * i) / n + 0.05, (len * (i + 1)) / n - 0.05];
      if (poster && i === n - 1) { f.box('#d9d8d2', a, b, STREET + k, H - 0.1, -0.03, 0.03, true); f.flat(poster, a + 0.08, b - 0.08, STREET + 0.75, H - 0.4, 0.034); f.flat('#f0ede2', a + 0.2, b - 0.3, 1.5, 1.62, 0.037); f.arc('#f0ede2', (a + b) / 2, 2.05, 0, 0.24, 0.03, 0.037, 0, 6.2832, 16); continue; }
      c.flat('#dfeeee', a, b, STREET + k, H - 0.1, 0.006); c.quad('#dfeeee', [b, STREET + k, -0.006], [a, STREET + k, -0.006], [a, H - 0.1, -0.006], [b, H - 0.1, -0.006]);
    }
  };
  side(glaze(s.len, s.posters[0]), 0, 0, -Math.PI / 2);
  side(glaze(s.len, s.posters[1]), w, s.len, Math.PI / 2);
  side(glaze(w), 0, s.len, 0);
  const turn = Math.atan2(s.a[1] - s.b[1], s.b[0] - s.a[0]);
  p.add(q, s.a[0], 0, s.a[1], turn);
  clear.add(g, s.a[0], 0, s.a[1], turn);
}

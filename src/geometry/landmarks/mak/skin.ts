import { Part, type Mat, type Win } from '../../heroes/iconicKit';
import type { Pt2 } from '../../../types';

/** Brickwork, hewn stone, windows and mouldings of Ferstel's two buildings. All of it faces +z; heights are model heights, the street lies at 0.2. */

/** grey-beige stone, three tones of it, and the darker weathered ledges */
export const STONE: Mat = '#cbbfa7';
export const STONES: Mat[] = ['#cbbfa7', '#c4b8a0', '#d2c7b0', '#bfb39b'];
export const FOOT: Mat = '#b9b2a4';
export const RED: Mat = '#a0674c';
export const RED_JOINT: Mat = '#b0937e';
const REDS: Mat[] = ['#915a43', '#ad7055', '#985e46', '#85523f', '#b0785c'];
export const YELLOW: Mat = '#ccb27f';
export const YELLOW_JOINT: Mat = '#a08c68';
const YELLOWS: Mat[] = ['#d6bd88', '#c1a672', '#d2b87d', '#c3ac7b', '#cfac70'];
/** smoke-stained yellow bricks of the fountain wall */
const OLD: Mat[] = ['#bfae8c', '#a08d6e', '#b7a27a', '#948466', '#a88f6c'];
export const CLAY: Mat = '#c4784b';
export const SASH: Mat = '#5d3c2c';
export const GLASS = '#46525a';
export const SHEET: Mat = 'metal#8d9490';
export const IRON: Mat = '#33322f';

export const pick = (a: number, b: number) => { const k = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return k - Math.floor(k); };
export const row = (n: number, first: number, pitch: number) => Array.from({ length: n }, (_, i) => first + i * pitch);

/** wall with openings in several rows: cut into storeys, one for each row */
export function pierced(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, wins: Win[], z = 0, depth = 0.1) {
  const rows: { lo: number; hi: number; list: Win[] }[] = [];
  for (const o of [...wins].sort((a, b) => a.lo - b.lo)) {
    const r = rows[rows.length - 1];
    if (r && o.lo < r.hi + 0.02) { r.hi = Math.max(r.hi, o.hi); r.list.push(o); } else rows.push({ lo: o.lo, hi: o.hi, list: [o] });
  }
  if (!rows.length) return p.wall(m, x0, x1, y0, y1, [], z, depth);
  rows.forEach((r, i) => p.wall(m, x0, x1, i ? (rows[i - 1].hi + r.lo) / 2 : y0, i + 1 < rows.length ? (r.hi + rows[i + 1].lo) / 2 : y1, r.list, z, depth));
}

const COURSE = 0.0785;
/**
 * Brick by brick on the wall at z: joints between the courses, single bricks burnt darker or paler, and up to the height `bond` the upright joints too.
 * Left out in the holes (those with `arch` have a round top).
 */
export function bricks(p: Part, x0: number, x1: number, y0: number, y1: number, holes: Win[], tone: 'red' | 'yellow' | 'old' = 'red', bond = 0, z = 0) {
  const [joint, tones] = ({ red: [RED_JOINT, REDS], yellow: [YELLOW_JOINT, YELLOWS], old: ['#8d8069', OLD] } as const)[tone];
  const n = Math.round((y1 - y0) / COURSE);
  const h = (y1 - y0) / n;
  p.detail(0.06, () => {
    for (let i = 0; i < n; i++) {
      const [a, b] = [y0 + i * h, y0 + (i + 1) * h];
      let runs: Pt2[] = [[x0, x1]];
      for (const o of holes) {
        if (b <= o.lo || a >= o.hi) continue;
        let w = o.w / 2;
        const c = o.hi - w;
        if (o.arch && a > c) w = Math.sqrt(Math.max(0, w * w - (a - c) ** 2));
        runs = runs.flatMap(([s, e]): Pt2[] => [[s, Math.min(e, o.x - w)], [Math.max(s, o.x + w), e]]).filter(([s, e]) => e - s > 0.05);
      }
      for (const [s, e] of runs) {
        p.flat(joint, s, e, a - 0.005, a + 0.005, z + 0.005);
        // the first upright joint of every course follows one bond right across the wall
        const first = Math.ceil((s - x0) / 0.26 - (i % 2) / 2);
        for (let k = first; ; k++) {
          const x = x0 + (k + (i % 2) / 2) * 0.26;
          if (x > e) break;
          if (a < bond && x > s + 0.01 && x < e - 0.01) p.flat(joint, x - 0.004, x + 0.004, a + 0.005, b - 0.005, z + 0.005);
          const q = pick(k * 1.7 + x0, i * 0.37 + y0);
          if (q < 0.065 && x + 0.255 < e && x > s) p.flat(tones[Math.floor(q * 76)], x + 0.004, x + 0.256, a + 0.005, b - 0.005, z + 0.0035);
        }
      }
    }
  });
}

/** one hewn block, its edges bevelled */
export function block(p: Part, x0: number, x1: number, y0: number, y1: number, z: number, d: number, m: Mat = STONES[Math.floor(pick(x0 + y0 * 3.1, y1) * 4)]) {
  const b = Math.min(0.03, d * 0.6);
  p.flat(m, x0 + b, x1 - b, y0 + b, y1 - b, z + d);
  p.quad(m, [x0 + b, y1 - b, z + d], [x1 - b, y1 - b, z + d], [x1, y1, z], [x0, y1, z], 1.03);
  p.quad(m, [x0, y0, z], [x1, y0, z], [x1 - b, y0 + b, z + d], [x0 + b, y0 + b, z + d], 0.86);
  p.quad(m, [x1 - b, y0 + b, z + d], [x1, y0, z], [x1, y1, z], [x1 - b, y1 - b, z + d], 0.95);
  p.quad(m, [x0, y0, z], [x0 + b, y0 + b, z + d], [x0 + b, y1 - b, z + d], [x0, y1, z], 0.95);
}

/** corner stones, long and short in turn; s = 1 runs to the right of x, -1 to the left; they meet those of the next front at the edge */
export function corner(p: Part, x: number, s: 1 | -1, y0: number, y1: number, long = 1.12, short = 0.8, d = 0.09) {
  const n = Math.round((y1 - y0) / 0.4);
  const h = (y1 - y0) / n;
  p.flat('#aa9d86', Math.min(x, x + s * short), Math.max(x, x + s * short), y0, y1, 0.009);
  for (let i = 0; i < n; i++) {
    const w = i % 2 ? short : long;
    const [a, b] = [y0 + i * h + 0.02, y0 + (i + 1) * h - 0.02];
    const m = STONES[Math.floor(pick(x + y0, i) * 4)];
    // bevelled everywhere but at the edge of the building
    const [l, r] = s > 0 ? [x - d, x + w] : [x - w, x + d];
    const [bl, br] = s > 0 ? [0, 0.03] : [0.03, 0];
    p.flat(m, l + bl, r - br, a + 0.03, b - 0.03, d);
    p.quad(m, [l + bl, b - 0.03, d], [r - br, b - 0.03, d], [r, b, 0], [l, b, 0], 1.03);
    p.quad(m, [l, a, 0], [r, a, 0], [r - br, a + 0.03, d], [l + bl, a + 0.03, d], 0.84);
    if (s > 0) p.quad(m, [r - 0.03, a + 0.03, d], [r, a, 0], [r, b, 0], [r - 0.03, b - 0.03, d], 0.95);
    else p.quad(m, [l, a, 0], [l + 0.03, a + 0.03, d], [l + 0.03, b - 0.03, d], [l, b, 0], 0.95);
  }
}

/** stone plate on the wall, with openings and closed edges */
export function plate(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, d: number, wins: Win[] = [], depth = 0.34) {
  pierced(p, m, x0, x1, y0, y1, wins, d, depth);
  p.quad(m, [x0, y0, 0], [x0, y0, d], [x0, y1, d], [x0, y1, 0], 0.93);
  p.quad(m, [x1, y0, d], [x1, y0, 0], [x1, y1, 0], [x1, y1, d], 0.93);
  p.quad(m, [x0, y1, d], [x1, y1, d], [x1, y1, 0], [x0, y1, 0]);
  p.quad(m, [x0, y0, 0], [x1, y0, 0], [x1, y0, d], [x0, y0, d], 0.75);
}

/** round fan light over a transom: spokes and a half ring; `blind` white behind it */
export function fan(p: Part, o: Win, z: number, blind = false, m: Mat = SASH) {
  const [r, c] = [o.w / 2, o.hi - o.w / 2];
  if (blind) p.arc('#e3e7e6', o.x, c, 0, r - 0.05, z, z + 0.012);
  p.box(m, o.x - r, o.x + r, c - 0.07, c + 0.07, z, z + 0.12);
  p.detail(0.05, () => {
    if (r > 0.7) p.arc(m, o.x, c, r * 0.48, r * 0.48 + 0.045, z, z + 0.06);
    for (const a of r > 0.7 ? [45, 90, 135] : [90]) {
      const [u, v] = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)];
      const i = r > 0.7 && a !== 90 ? 0.5 : 0;
      const w = 0.022;
      p.quad(m, [o.x + u * r * i + v * w, c + v * r * i - u * w, z + 0.06], [o.x + u * r + v * w, c + v * r - u * w, z + 0.06], [o.x + u * r - v * w, c + v * r + u * w, z + 0.06], [o.x + u * r * i - v * w, c + v * r * i + u * w, z + 0.06]);
    }
  });
}

/** casement window: two wings with bars, a fan light where it is round */
export function casement(p: Part, o: Win, z: number, rows = 3, blind = pick(o.x * 1.3 + o.lo, o.w) < 0.35, m: Mat = SASH, half = 2) {
  p.pane(o, z, m, 1, 1, 0.075, GLASS);
  const top = o.arch ? o.hi - o.w / 2 : o.hi;
  const wide = o.w > 1.4;
  if (o.arch) fan(p, o, z, blind && wide, m);
  if (blind && !wide) {
    const y = o.lo + (top - o.lo) * (0.1 + 0.6 * pick(o.x, o.hi));
    p.flat('#e4e4de', o.x - o.w / 2 + 0.07, o.x + o.w / 2 - 0.07, y, top - 0.02, z + 0.012, 0.95);
    if (o.arch) p.arc('#e4e4de', o.x, top, 0, o.w / 2 - 0.05, z, z + 0.012);
  }
  p.box(m, o.x - 0.05, o.x + 0.05, o.lo, top, z, z + 0.1);
  p.box(m, o.x - o.w / 2, o.x + o.w / 2, o.lo, o.lo + 0.09, z, z + 0.08);
  p.detail(0.045, () => {
    for (let i = 1; i < rows; i++) { const y = o.lo + ((top - o.lo) * i) / rows; p.flat(m, o.x - o.w / 2, o.x + o.w / 2, y - 0.02, y + 0.02, z + 0.055); }
    if (wide) for (let i = 1; i < half * 2; i++) if (i !== half) { const x = o.x - o.w / 2 + (o.w * i) / (half * 2); p.flat(m, x - 0.02, x + 0.02, o.lo, top, z + 0.058); }
  });
}

/** wrought-iron grille in front of a round-headed window: uprights with spear heads, rings along the crossbars, rays in the head */
export function grille(p: Part, o: Win, z: number) {
  const [r, c] = [o.w / 2, o.hi - o.w / 2];
  p.detail(0.05, () => {
    const n = Math.round(o.w / 0.17);
    for (let i = 1; i < n; i++) {
      const x = o.x - r + (o.w * i) / n;
      p.box(IRON, x - 0.013, x + 0.013, o.lo, c + Math.sqrt(Math.max(0, r * r - (x - o.x) ** 2)) - 0.04, z - 0.013, z + 0.013, true);
    }
    for (const y of [o.lo + 0.12, o.lo + 0.42, (o.lo + c) / 2 - 0.1, (o.lo + c) / 2 + 0.2, c - 0.14, c + 0.16]) p.box(IRON, o.x - r * 0.99, o.x + r * 0.99, y - 0.016, y + 0.016, z - 0.02, z + 0.02);
    for (const y of [o.lo + 0.27, (o.lo + c) / 2 + 0.05, c + 0.01]) for (let i = 0; i < n; i++) p.arc(IRON, o.x - r + (o.w * (i + 0.5)) / n, y, 0.05, 0.068, z, z + 0.012, 0, Math.PI * 2, 8);
    for (let i = 1; i < 8; i++) {
      const a = (i * Math.PI) / 8;
      p.limb(IRON, [o.x + Math.cos(a) * r * 0.3, c + 0.18 + Math.sin(a) * r * 0.2, z + 0.02], [o.x + Math.cos(a) * r * 0.97, c + Math.sin(a) * r * 0.97, z + 0.02], 0.012, 0.012, 4);
    }
    p.arc(IRON, o.x, c, r * 0.62, r * 0.62 + 0.03, z, z + 0.025);
  });
}

/** balustrade between posts, on the ledge y; all of one stone */
export function parapet(p: Part, m: Mat, x0: number, x1: number, y: number, top: number, z: number, group = 2.4, post = 0.36, base = m) {
  const n = Math.max(1, Math.round((x1 - x0) / group));
  const [foot, cap] = [y + 0.14, top - 0.17];
  p.box(base, x0, x1, y, foot, z - 0.17, z + 0.17, true);
  p.box(m, x0, x1, cap, top, z - 0.18, z + 0.18, true);
  for (let i = 0; i <= n; i++) {
    const c = Math.min(x1 - post / 2, Math.max(x0 + post / 2, x0 + ((x1 - x0) * i) / n));
    p.box(base, c - post / 2, c + post / 2, foot, cap, z - 0.2, z + 0.2, true);
    p.box(m, c - post / 2 - 0.05, c + post / 2 + 0.05, cap - 0.02, top + 0.06, z - 0.25, z + 0.25, true);
    if (i === n) break;
    const [a, b] = [x0 + ((x1 - x0) * i) / n + post / 2 + (i ? 0 : post / 2), x0 + ((x1 - x0) * (i + 1)) / n - post / 2 - (i + 1 < n ? 0 : post / 2)];
    const k = Math.max(1, Math.round((b - a) / 0.27));
    for (let j = 0; j < k; j++) p.baluster(m, a + ((j + 0.5) * (b - a)) / k, z, foot, cap, 0.095);
  }
}

/** row of small teeth of which one sees front, underside and flanks */
export function teeth(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, step: number, w = step * 0.55) {
  const n = Math.max(1, Math.round((x1 - x0) / step));
  p.detail(0.1, () => {
    for (let i = 0; i < n; i++) {
      const c = x0 + ((i + 0.5) * (x1 - x0)) / n;
      const [l, r] = [c - w / 2, c + w / 2];
      p.flat(m, l, r, y0, y1, z1);
      p.quad(m, [l, y0, z0], [r, y0, z0], [r, y0, z1], [l, y0, z1], 0.75);
      p.quad(m, [l, y0, z0], [l, y0, z1], [l, y1, z1], [l, y1, z0], 0.85);
      p.quad(m, [r, y0, z1], [r, y0, z0], [r, y1, z0], [r, y1, z1], 0.85);
    }
  });
}

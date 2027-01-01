import type { Pt2 } from '../../../types';
import { portraits } from './portraits';
import { Part, textWidth, type V3, type Win } from '../../heroes/iconicKit';
import { hash } from '../palais-ephrussi/kit';

/** Pieces of the Leopold-Figl-Hof: tiled walls, steel windows, balconies with folded panels, shops, the stone relief. */

/** floor of storey k above the glazed base, storeys are 3.03 m high */
export const floor = (k: number): number => 8.72 + 3.03 * k;

export const TILE = '#87493d';
export const JOINT = '#a98a7a';
export const CREAM = '#e2d0b1';
export const SLAB = '#e2d6c1';
export const INNER = '#dccbad';
export const POST = 'metal#93a9b6';
export const RAIL = 'metal#7e8b93';
export const RIM = 'metal#454d4b';
export const PANEL = '#d3d7d0';
export const SASH = '#c3c8c7';
export const SILL = 'metal#4a4f50';
export const DARK = '#2e3234';
const FROST = '#9fb0ad';

/** wall of tiles 24 by 11.5 cm, joints running through in both directions, with openings */
export function tiles(p: Part, x0: number, x1: number, y0: number, y1: number, wins: Win[] = [], z = 0): void {
  p.wall(TILE, x0, x1, y0, y1, wins, z, 0.2);
  const cut = (y: number): Pt2[] => wins.filter((w) => y > w.lo && y < w.hi).reduce((runs: Pt2[], o) => runs.flatMap(([a, b]): Pt2[] => [[a, Math.min(b, o.x - o.w / 2)], [Math.max(a, o.x + o.w / 2), b]]).filter(([a, b]) => b - a > 0.05), [[x0, x1]]);
  p.detail(0.014, () => {
    const n = Math.max(1, Math.round((y1 - y0) / 0.115));
    for (let i = 1; i < n; i++) { const y = y0 + ((y1 - y0) * i) / n; for (const [a, b] of cut(y)) p.flat(JOINT, a, b, y - 0.006, y + 0.006, z + 0.004); }
    const m = Math.max(1, Math.round((x1 - x0) / 0.24));
    for (let i = 1; i < m; i++) {
      const x = x0 + ((x1 - x0) * i) / m;
      const o = wins.find((w) => x > w.x - w.w / 2 && x < w.x + w.w / 2 && w.lo < y1 && w.hi > y0);
      for (const [a, b] of (o ? [[y0, o.lo], [o.hi, y1]] : [[y0, y1]]) as Pt2[]) if (b - a > 0.05) p.flat(JOINT, x - 0.006, x + 0.006, a, b, z + 0.004);
    }
  });
  // tiles fired a little darker or lighter
  p.detail(0.1, () => { for (let i = 0; i < ((x1 - x0) * (y1 - y0)) / 0.9; i++) {
    const m = Math.round((x1 - x0) / 0.24); const n = Math.round((y1 - y0) / 0.115); const [w, h] = [(x1 - x0) / m, (y1 - y0) / n];
    const x = x0 + Math.floor(hash(i + x0, y0) * m) * w; const y = y0 + Math.floor(hash(y0 * 3 + x1, i) * n) * h;
    if (wins.some((o) => x + w > o.x - o.w / 2 && x < o.x + o.w / 2 && y + h > o.lo && y < o.hi)) continue;
    p.flat(TILE, x + 0.006, x + w - 0.006, y + 0.006, y + h - 0.006, z + 0.003, 0.78 + 0.4 * hash(i, x));
  } });
}

/** tiled storeys k0 to k1 with the plaster bands between them and a coping at `top` */
export function clad(p: Part, x0: number, x1: number, k0: number, k1: number, top: number, wins: (k: number) => Win[] = () => [], ends: Pt2 = [0, 0]): void {
  for (let k = k0; k <= k1; k++) tiles(p, x0, x1, floor(k) + (k === 0 ? 0 : 0.13), Math.min(top, floor(k + 1) - 0.13), wins(k));
  for (let k = Math.max(1, k0); k <= k1 + 1; k++) if (floor(k) + 0.2 < top) band(p, x0 - ends[0], x1 + ends[1], floor(k));
  if (top > floor(k1 + 1) + 0.2) tiles(p, x0, x1, floor(k1 + 1) + 0.13, top - 0.06);
  p.box(RIM, x0 - ends[0], x1 + ends[1], top - 0.06, top, -0.25, 0.06, true);
}

export function band(p: Part, x0: number, x1: number, y: number): void {
  p.box(CREAM, x0, x1, y - 0.13, y + 0.13, -0.02, 0.035);
  p.box(RIM, x0, x1, y + 0.13, y + 0.15, -0.02, 0.06);
}

/** casement window with a dark sheet round it */
export function sash(p: Part, w: Win, z = -0.15, cols = 2): void {
  p.pane(w, z, SASH, cols, 1, 0.075, '#3d4c52');
  p.box(SILL, w.x - w.w / 2 - 0.05, w.x + w.w / 2 + 0.05, w.lo - 0.05, w.lo, z, 0.06);
  p.box(SILL, w.x - w.w / 2, w.x + w.w / 2, w.hi - 0.1, w.hi, z, 0.0);
}

/** steel window from pier to pier: tall lights over a low row */
export function steel(p: Part, x0: number, x1: number, lo: number, hi: number, cols: number, z = -0.22): void {
  const w: Win = { x: (x0 + x1) / 2, w: x1 - x0, lo, hi };
  p.pane(w, z, SASH, cols, 1, 0.07, '#48595c');
  p.box(SASH, x0, x1, lo + 0.68, lo + 0.76, z, z + 0.07);
  // every second light opens
  p.detail(0.05, () => { for (let i = 0; i < cols; i += 2) { const s = (x1 - x0) / cols; const a = x0 + i * s + 0.05; for (const [u, v] of [[lo + 0.78, hi - 0.06]] as Pt2[]) { p.box(SASH, a, a + 0.05, u, v, z, z + 0.09); p.box(SASH, a + s - 0.15, a + s - 0.1, u, v, z, z + 0.09); p.box(SASH, a, a + s - 0.1, u, u + 0.05, z, z + 0.09); p.box(SASH, a, a + s - 0.1, v - 0.05, v, z, z + 0.09); } } });
  p.box(SILL, x0, x1, lo - 0.05, lo + 0.01, z, 0.07);
}

/** parapet of sheet panels, each folded over its diagonals, with a rail above; from x0 to x1 in the plane z */
export function panels(p: Part, x0: number, x1: number, y: number, z: number, h = 0.8, m = PANEL): void {
  const n = Math.max(1, Math.round((x1 - x0) / 0.97)); const s = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [x0 + i * s + 0.02, x0 + (i + 1) * s - 0.02, y, y + h];
    const f = i % 2 ? 1 : 0;
    // two folded faces either side of the diagonal, the fold stands out
    const [e, g] = f ? [[a, d], [b, c]] : [[a, c], [b, d]];
    const mid: [number, number, number] = [(a + b) / 2, (c + d) / 2, z + 0.03];
    p.tri(m, [a, c, z], [b, c, z], mid); p.tri(m, [b, c, z], [b, d, z], mid); p.tri(m, [b, d, z], [a, d, z], mid); p.tri(m, [a, d, z], [a, c, z], mid);
    p.detail(0.03, () => p.limb(m, [e[0], e[1], z + 0.004], [g[0], g[1], z + 0.004], 0.012, 0.012, 4));
    p.flat(m, a, b, c, d, z - 0.012, 0.7);
    p.quad(m, [b, c, z - 0.03], [a, c, z - 0.03], [a, d, z - 0.03], [b, d, z - 0.03], 0.75);
    p.detail(0.04, () => p.box(RAIL, a - 0.035, a - 0.005, y - 0.14, y + h + 0.12, z - 0.05, z - 0.01, true));
  }
  p.box(RAIL, x0, x1, y + h + 0.1, y + h + 0.15, z - 0.055, z + 0.005, true);
}

/** slab of a balcony with its steel rim */
export function slab(p: Part, x0: number, x1: number, y: number, back: number, out: number, thick = 0.16): void {
  p.box(INNER, x0, x1, y - thick, y, back, out);
  p.quad('#fff3da', [x0, y - thick - 0.004, back], [x1, y - thick - 0.004, back], [x1, y - thick - 0.004, out], [x0, y - thick - 0.004, out], 1.7);
  p.box(RIM, x0, x1, y - 0.05, y + 0.02, out, out + 0.03);
  p.detail(0.04, () => p.box(RIM, x0, x1, y - thick - 0.02, y - thick + 0.02, out - 0.03, out + 0.02));
}

export interface Bays { x0: number; n: number; pitch: number; k0: number; k1: number; out: number; back: number; top: number; seed: number; relief?: boolean }
/** field of balconies between two end slabs, steel posts running through in front */
export function balconies(p: Part, b: Bays): void {
  const x1 = b.x0 + b.n * b.pitch;
  const [y0, y1] = [floor(b.k0), floor(b.k1 + 1)];
  for (let k = b.k0; k <= b.k1; k++) {
    const y = floor(k);
    const lowest = k === b.k0;
    slab(p, b.x0, x1, y, b.back, b.out, lowest ? 0.4 : 0.16);
    const wins: Win[] = [];
    for (let i = 0; i < b.n; i++) {
      const c = b.x0 + (i + 0.5) * b.pitch; const s = i % 2 ? 1 : -1;
      // living room with door and window, bedroom with a door only, mirrored from flat to flat
      if (i % 2 === (b.relief ? 1 : 0)) wins.push({ x: c - s * 0.42, w: 0.82, lo: y + 0.08, hi: y + 2.32 }, { x: c + s * 0.64, w: 1.3, lo: y + 0.92, hi: y + 2.32 });
      else wins.push({ x: c - s * 0.85, w: 1.15, lo: y + 0.92, hi: y + 2.32 });
    }
    wins.sort((u, v) => u.x - v.x);
    p.wall(INNER, b.x0, x1, y, floor(k + 1) - 0.16, wins, b.back, 0.12);
    for (const w of wins) { p.pane(w, b.back - 0.1, SASH, w.w > 1 ? 2 : 1, 1, 0.08, '#46555a'); p.detail(0.05, () => p.box(SILL, w.x - w.w / 2, w.x + w.w / 2, w.lo - 0.04, w.lo, b.back - 0.1, b.back + 0.05)); }
    if (!(lowest && b.relief)) panels(p, b.x0, x1, y + 0.16, b.out + 0.01);
    // screens of frosted glass between the flats
    for (let i = 1; i < b.n; i++) if (b.relief ? i === 2 || (lowest && i === 1) : hash(i * 2.3 + b.seed, k * 0.7) < 0.62) {
      const x = b.x0 + i * b.pitch - 0.06;
      p.box(FROST, x - 0.012, x + 0.012, y + 0.2, y + 2.0, b.back + 0.04, b.out - 0.1, true);
      p.detail(0.04, () => { for (const v of [y + 0.18, y + 1.1, y + 2.0]) p.box(RAIL, x - 0.02, x + 0.02, v, v + 0.04, b.back + 0.02, b.out - 0.08, true); p.box(RAIL, x - 0.02, x + 0.02, y, y + 2.04, b.out - 0.12, b.out - 0.08, true); });
    }
    // some plants and folded chairs of the people who live here
    p.detail(0.12, () => { for (let i = 0; i < b.n; i++) { const g = hash(b.seed + i * 5.1, k * 1.3); if (g > 0.78) { const x = b.x0 + (i + 0.2 + g * 0.5) * b.pitch; p.box('#8a5a43', x - 0.42, x + 0.42, y + 0.78, y + 0.98, b.out - 0.28, b.out - 0.06, true); for (let j = 0; j < 6; j++) p.ball(j % 3 ? '#4f6b35' : g > 0.9 ? '#b8455a' : '#6b7f3a', [x - 0.36 + j * 0.145, y + 1.06 + 0.06 * hash(j, g), b.out - 0.17], [0.12, 0.13, 0.12], 5); } } });
  }
  // roof slab and posts
  slab(p, b.x0, x1, y1 + 0.1, b.back, b.out, 0.22);
  p.box(RIM, b.x0 - 0.2, x1 + 0.2, y1 + 0.02, y1 + 0.16, b.back, b.out + 0.1, true);
  for (let i = 1; i < b.n; i++) { const x = b.x0 + i * b.pitch; p.box(POST, x - 0.055, x + 0.055, b.relief ? y0 + 1.1 : y0 - 0.12, y1, b.out + 0.09, b.out + 0.23, true); p.detail(0.06, () => { for (let k = b.k0 + (b.relief ? 1 : 0); k <= b.k1; k++) p.box(POST, x - 0.03, x + 0.03, floor(k) - 0.04, floor(k) + 0.02, b.out, b.out + 0.1, true); }); }
  // end walls
  for (const x of [b.x0 - 0.18, x1]) p.box(SLAB, x, x + 0.18, y0 - 0.42, y1 + 0.02, b.back, b.out + 0.06, true);
  p.detail(0.02, () => { for (let k = b.k0 + 1; k <= b.k1; k++) for (const x of [b.x0 - 0.182, x1 + 0.182]) p.quad('#bfb29b', [x, floor(k), b.back], [x, floor(k), b.out], [x, floor(k) + 0.015, b.out], [x, floor(k) + 0.015, b.back]); });
}

/** one shop between two piers; x0 and x1 the reveals */
export function shop(p: Part, x0: number, x1: number, o: { kind: 'shop' | 'door' | 'gate' | 'hall' | 'wall'; sign?: string; board?: string; ink?: string }): void {
  const z = -0.35;
  const [c, w] = [(x0 + x1) / 2, x1 - x0];
  p.box(INNER, x0, x1, 4.55, 5.1, z - 0.1, -0.02);
  if (o.kind === 'wall') { p.box(CREAM, x0, x1, 0.2, 4.6, z, -0.12); return; }
  if (o.kind === 'gate') {
    p.flat('#1c1e1f', x0, x1, 0.2, 3.6, -2.2);
    p.quad('#4c4a45', [x0, 0.2, 0], [x0, 0.2, -2.2], [x0, 3.6, -2.2], [x0, 3.6, 0]); p.quad('#4c4a45', [x1, 0.2, -2.2], [x1, 0.2, 0], [x1, 3.6, 0], [x1, 3.6, -2.2]);
    p.quad('#5a5852', [x0, 0.21, 0], [x1, 0.21, 0], [x1, 0.21, -2.2], [x0, 0.21, -2.2]); p.quad('#55534d', [x0, 3.6, -2.2], [x1, 3.6, -2.2], [x1, 3.6, 0], [x0, 3.6, 0], 0.7);
    for (let i = 1; i < 8; i++) p.detail(0.05, () => p.box('#33373a', x0, x1, 0.2 + i * 0.45, 0.24 + i * 0.45, -2.2, -2.16));
    p.box(DARK, x0, x1, 3.6, 4.55, z, -0.06);
  } else {
    if (o.kind === 'door') {
      p.pane({ x: c, w, lo: 0.24, hi: 4.55 }, z, SASH, 3, 2, 0.07, '#4a5557');
      p.box('#8f9a96', c - w / 6 + 0.04, c + w / 6 - 0.04, 0.24, 2.36, z, z + 0.1);
      p.pane({ x: c, w: w / 3 - 0.3, lo: 0.5, hi: 2.2 }, z + 0.11, '#8f9a96', 1, 1, 0.05, '#556466');
      p.limb('metal#d0d4d4', [c + w / 6 - 0.2, 0.9, z + 0.2], [c + w / 6 - 0.2, 1.7, z + 0.2], 0.02, 0.02, 6);
    } else {
      p.box('#54524e', x0, x1, 0.2, 0.55, z, -0.08);
      p.pane({ x: c, w, lo: 0.55, hi: 3.8 }, z, DARK, o.kind === 'hall' ? 3 : 2, 1, 0.07, '#4a5a5e');
      if (o.kind === 'shop') { p.box(DARK, x1 - 1.1, x1 - 1.03, 0.2, 3.8, z, z + 0.1); p.box('#54524e', x1 - 1.03, x1 - 0.06, 0.2, 0.3, z + 0.01, -0.02); }
    }
    if (o.kind !== 'door') p.box(o.board ?? DARK, x0, x1, 3.8, 4.55, z, -0.14);
  }
  if (o.sign) { const h = Math.min(0.42, (w - 0.3) / (o.sign.length * 0.86)); p.text(o.ink ?? '#e8e6df', o.sign, c, 4.17 - h / 2, h, o.kind === 'gate' ? -0.06 : o.kind === 'door' ? z + 0.1 : -0.14, 0.04); }
}

/** row of piers with shops below and steel windows above; `piers` are [x0, x1] */
export function base(p: Part, x0: number, x1: number, piers: Pt2[], low: Parameters<typeof shop>[3][], sill: number, cols: number): void {
  const gaps = piers.slice(1).map((q, i): Pt2 => [piers[i][1], q[0]]);
  const wins = gaps.map(([a, b]): Win => ({ x: (a + b) / 2, w: b - a, lo: sill, hi: 8.05 }));
  p.wall(CREAM, x0, x1, 5.1, 8.32, wins, 0, 0.24);
  p.box(CREAM, x0, x1, 8.32, floor(0), -0.05, 0.05);
  p.box(RIM, x0, x1, floor(0), floor(0) + 0.025, -0.05, 0.08);
  for (const [a, b] of piers) p.box(CREAM, a, b, 0.2, 5.1, -0.45, 0);
  gaps.forEach(([a, b], i) => { steel(p, a, b, sill, 8.05, b - a > 3.3 ? cols + 1 : cols); shop(p, a, b, low[i % low.length]); });
  p.detail(0.03, () => piers.forEach(([a, b]) => p.box('#8f8676', a, b, 0.2, 0.34, 0, 0.02)));
}

/** Emil Roth's relief on the first balcony. Coordinates on the full
 * photograph, from the upper left of the parapet. The last date uses
 * the additive spelling on the stone. */
export function relief(p: Part, x0: number, x1: number, y0: number, y1: number, z: number): void {
  const stone = '#c6b594', rim = '#d2c3a4';
  const x = (u: number) => x0 + (x1 - x0) * (u - 31) / 963;
  const y = (v: number) => y1 - (y1 - y0) * (v - 74) / 90;
  const block = (a: number, b: number, t: number, d: number, h = 0.053) =>
    p.box(rim, x(a), x(b), y(d), y(t), z, z + h);
  const cut = (o: Pt2[], h: number) => p.prism(rim, o.map(([u, v]) => [x(u), y(v)]), z, z + h);
  p.box('#b2a488', x0, x1, y0, y1, z - 0.2, z, true);
  block(31, 994, 74, 80);
  block(31, 994, 159, 164);
  const grille = (a: number, b: number, t: number, d: number, n: number) => {
    const pitch = (b - a) / n;
    for (let i = 0; i < n; i++) {
      const l = a + pitch * i, r = l + pitch, c = (t + d) / 2;
      cut([[l + 2, t], [r - 2, t], [r - 2, c - 3], [r, c - 3], [r, c + 3], [r - 2, c + 3],
        [r - 2, d], [l + 2, d], [l + 2, c + 3], [l, c + 3], [l, c - 3], [l + 2, c - 3]], 0.034);
    }
  };
  for (const [a, b, date] of [[76, 222, 'MCMXXXVIII'], [817, 953, 'MCMXXXXV']] as const) {
    grille(a, b, 81, 102, 8);
    grille(a, b, 137, 158, 8);
    block(a, b, 102, 105);
    block(a, b, 134, 137);
    const h = y(107) - y(132);
    const pitch = 5 + ((x(b) - x(a)) - textWidth(date, h, 5)) / (date.length - 1) / (h * 0.86 / 7);
    p.text(rim, date, x((a + b) / 2), y(132), h, z, 0.049, pitch);
  }
  for (const [a, b] of [[34, 72], [226, 262], [770, 812], [958, 991]]) {
    for (let i = 0; i < 3; i++) grille(a, b, 81 + i * 26, 106 + i * 26, 2);
  }
  for (const a of [31, 72, 222, 262, 294, 322, 393, 464, 522, 579, 649, 717, 765, 813, 953, 991]) block(a, a + 3, 79, 160);
  // Two nooses and the sloping blade at the opposite end.
  for (const [a, t] of [[283, 89], [309, 95]]) {
    block(a - 15, a + 7, t, t + 2);
    block(a - 1, a + 1, t, t + 12);
    const loop = (i: number, r: number): Pt2 => {
      const angle = i * Math.PI / 10;
      return [x(a + r * Math.cos(angle)), y(t + 19 + r * 1.45 * Math.sin(angle))];
    };
    p.curve(() => {
      for (let i = 0; i < 20; i++) p.prism(rim, [loop(i, 3.1), loop(i, 4.9), loop(i + 1, 4.9), loop(i + 1, 3.1)], z, z + 0.055);
    });
  }
  cut([[722, 81], [764, 81], [764, 97], [722, 114]], 0.076);
  block(722, 764, 139, 158, 0.043);
  for (const [a, b] of [[325, 393], [396, 464], [582, 649], [652, 717]]) block(a, b, 117, 121);
  p.detail(0.045, () => {
    // Each portrait row is a separate shallow carving. The low two
    // bits darken the hollows between the heads.
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
    portraits.forEach((rows, i) => p.curve(() => {
      const [a, b] = [[325, 393], [396, 464], [582, 649], [652, 717]][i >> 1];
      const [t, d] = i % 2 ? [121, 159] : [80, 117];
      const w = rows[0].length - 1, h = rows.length - 1;
      const grid = rows.map((row, j) => Array.from(row, (c, k): V3 =>
        [x(a + (b - a) * k / w), y(t + (d - t) * j / h), z + (k && j && k < w && j < h ? 0.003 + (alphabet.indexOf(c) >> 2) * 0.0036 : 0)]));
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const light = 0.43 + 0.18 * (alphabet.indexOf(rows[j][k]) & 3);
        p.quad(stone, grid[j + 1][k], grid[j + 1][k + 1], grid[j][k + 1], grid[j][k], light);
      }
    }));
    for (const v of [80, 121, 159]) for (let a = 328; a < 716; a += 15) {
      if (a > 460 && a < 580) continue;
      cut([[a - 2, v], [a + 2, v], [a, v + (v === 159 ? -4 : 4)]], 0.05);
    }
  });
  // The two central fields break the regular grille. Trace the
  // diagonal rails and projecting hands in the same crop (555 by
  // 390 pixels, starting at 1900,300 in the original photograph).
  const trace = (h: number, ...xy: number[]) => {
    const o: Pt2[] = [];
    for (let i = 0; i < xy.length; i += 2)
      o.push([(1900 + xy[i] * 555 / 810) * 1020 / 4264, (300 + xy[i + 1] * 555 / 810) * 1020 / 4264]);
    cut(o, h);
  };
  trace(0.041, 77,53, 101,27, 137,25, 243,169, 203,201, 184,162, 153,130, 137,99, 117,116, 101,215, 79,222, 79,158, 96,144, 79,133);
  trace(0.046, 122,330, 136,317, 216,396, 260,422, 285,448, 256,490, 230,454, 166,380);
  trace(0.053, 73,459, 166,406, 170,383, 192,387, 238,363, 250,321, 259,350, 312,321, 327,392, 300,356, 251,380, 247,414, 222,394, 165,424, 160,455, 141,440, 78,475);
  trace(0.065, 255,493, 291,453, 339,457, 321,477, 333,493, 321,503, 310,489, 318,518, 306,519, 278,493, 299,514, 279,518, 265,512);
  trace(0.06, 290,303, 408,302, 408,394, 372,366, 331,352);
  trace(0.048, 431,242, 546,186, 548,157, 564,177, 767,87, 768,113, 701,147, 704,193, 676,159, 539,228, 537,260, 515,243, 451,275, 433,275);
  trace(0.062, 539,89, 588,82, 646,211, 635,265, 618,288, 593,270, 592,182);
  trace(0.072, 144,241, 155,224, 226,184, 475,54, 543,21, 566,40, 525,88, 475,118, 398,146, 400,181, 365,211, 337,207, 319,275, 264,274, 243,294, 183,318, 173,347, 150,291);
  trace(0.081, 148,256, 171,227, 229,226, 245,216, 273,248, 264,271, 238,290, 200,305, 178,307);
  trace(0.073, 434,445, 460,431, 438,412, 475,397, 520,365, 600,317, 739,288, 763,309, 758,358, 709,393, 644,427, 595,417, 545,438, 483,463, 446,472);
  trace(0.083, 359,514, 378,497, 481,461, 514,427, 540,412, 594,416, 751,461, 758,485, 748,521, 704,518, 690,501, 644,490, 598,485, 572,514, 539,518, 522,506, 463,526, 405,554, 359,551);
}

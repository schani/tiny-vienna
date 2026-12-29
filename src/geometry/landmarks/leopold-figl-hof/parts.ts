import type { Pt2 } from '../../../types';
import { Part, type Win } from '../../heroes/iconicKit';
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

/**
 * Relief on the lowest balcony towards Morzinplatz, for the victims of National Socialism: stepped blocks like a wall falling to pieces,
 * the year in the middle of the left panel, two gallows beside it. The right half cannot be read in the photographs and repeats the blocks.
 */
export function relief(p: Part, x0: number, x1: number, y0: number, y1: number, z: number): void {
  const [S, L] = ['#c6b594', '#d2c3a4'];
  p.box(S, x0, x1, y0, y1, z - 0.2, z, true);
  p.box(L, x0, x1, y0, y0 + 0.05, z, z + 0.05); p.box(L, x0, x1, y1 - 0.06, y1, z, z + 0.05, true);
  const field = (a: number, b: number, c: number, d: number, seed: number): void => {
    // blocks with steps and notches between raised rims
    const n = Math.round((b - a) / 0.27); const m = Math.max(1, Math.round((d - c) / 0.3)); const [w, h] = [(b - a) / n, (d - c) / m];
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
      const r = hash(i * 1.9 + seed, j * 3.7 + 1); const [x, y] = [a + i * w, c + j * h]; const e = 0.025 + 0.03 * r;
      p.box(L, x + 0.02, x + w * (r > 0.5 ? 0.92 : 0.68), y + 0.02, y + h * 0.94, z, z + e);
      p.detail(0.06, () => { p.box(L, x + w * 0.5, x + w * 1.02, y + h * (r > 0.5 ? 0.08 : 0.4), y + h * (r > 0.5 ? 0.36 : 0.8), z, z + e + 0.015); p.flat(S, x + w * 0.3, x + w * 0.44, y + h * 0.02, y + h * 0.2, z + e + 0.002, 0.5); });
    }
  };
  const post = (x: number): void => p.box(L, x - 0.03, x + 0.03, y0 + 0.08, y1 - 0.09, z, z + 0.05);
  const teethed = (a: number, b: number): void => p.detail(0.05, () => { for (let x = a; x < b - 0.1; x += 0.23) { p.prism(L, [[x, y1 - 0.06], [x + 0.06, y1 - 0.12], [x + 0.12, y1 - 0.06]], z, z + 0.045); p.prism(L, [[x, y0 + 0.05], [x + 0.12, y0 + 0.05], [x + 0.06, y0 + 0.11]], z, z + 0.045); } });
  teethed(x0 + 0.06, x1 - 0.06);
  const [lo, hi] = [y0 + 0.13, y1 - 0.14];
  const year = (a: number): void => { p.box(L, a, a + 2.9, lo + 0.36, lo + 0.4, z, z + 0.045); p.box(L, a, a + 2.9, hi - 0.36, hi - 0.32, z, z + 0.045); p.text('#e0d3b6', 'MCMXXXVIII', a + 1.45, lo + 0.47, hi - lo - 0.9, z, 0.05, 7.2); field(a, a + 2.9, lo, lo + 0.34, a); field(a, a + 2.9, hi - 0.31, hi, a + 4); };
  const gallows = (x: number): void => { p.box(L, x - 0.3, x + 0.06, hi - 0.12, hi - 0.06, z, z + 0.06); p.box(L, x, x + 0.06, lo, hi, z, z + 0.06); p.limb(L, [x - 0.2, hi - 0.1, z + 0.03], [x - 0.2, hi - 0.38, z + 0.03], 0.016, 0.016, 5); p.detail(0.04, () => p.arc(L, x - 0.2, hi - 0.5, 0.075, 0.12, z, z + 0.05, 0, Math.PI * 2, 14)); };
  post(x0 + 0.06); field(x0 + 0.12, x0 + 0.92, lo, hi, 1); post(x0 + 1.0); year(x0 + 1.08); post(x0 + 4.06);
  field(x0 + 4.14, x0 + 5.1, lo, hi, 2); gallows(x0 + 5.5); gallows(x0 + 6.05); post(x0 + 6.3);
  field(x0 + 6.4, x0 + 9.6, lo, hi, 3); post(x0 + 9.7); field(x0 + 9.8, x1 - 0.14, lo, hi, 5); post(x1 - 0.06);
}

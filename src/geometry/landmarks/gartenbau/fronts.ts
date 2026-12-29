import type { Mat, Part, Win } from '../../heroes/iconicKit';
import { fields } from '../sonder/kit';

/** Colours and members of the Gartenbau high-rise: the slab with its even grid and the dark base with the long band of windows. */
export const C = { stone: 'slab#efeadd', stoneDark: '#cfc9bb', granite: 'slab#857b77', graniteFlat: '#857b77', panel: 'slab#99938f', steel: 'metal#a8abaa', frame: '#c9c8c2', sash: '#d8d6ce', bronze: '#4a4643', rail: 'metal#b4b7b6', gold: 'metal#c2a04f', blue: 'glow#2457c4' } as const;
/** storeys of the slab: the soffit over the recessed floor, then nine equal floors up to the edge of the first terrace */
export const SLAB = { roof: 7.4, soffit: 10.85, n: 9, h: 3.084, top: 38.6 } as const;
export const floorAt = (i: number): number => SLAB.soffit + i * SLAB.h;
const hash = (a: number, b: number): number => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

/** outer roller blind let down over a part of a window */
export function blind(p: Part, x: number, w: number, lo: number, hi: number, z: number, m: Mat = '#d3d1c8'): void {
  p.quad(m, [x - w / 2, lo, z], [x + w / 2, lo, z], [x + w / 2, hi, z], [x - w / 2, hi, z]);
  p.detail(0.05, () => { const n = Math.max(2, Math.round((hi - lo) / 0.13)); for (let i = 1; i < n; i++) { const y = lo + ((hi - lo) * i) / n; p.quad('#a9a79f', [x - w / 2, y - 0.012, z + 0.004], [x + w / 2, y - 0.012, z + 0.004], [x + w / 2, y + 0.012, z + 0.004], [x - w / 2, y + 0.012, z + 0.004]); } });
  p.box(C.frame, x - w / 2, x + w / 2, lo - 0.04, lo, z - 0.02, z + 0.03);
}

/** one field of the grid: window of a wide and a narrow light over a stone panel */
function field(p: Part, x: number, w: number, y: number, seed: number, still = false): void {
  const [sill, head] = [y + 0.98, y + 2.62]; const z = -0.2;
  p.quad(C.panel, [x - w / 2, y + 0.34, z + 0.03], [x + w / 2, y + 0.34, z + 0.03], [x + w / 2, sill - 0.05, z + 0.03], [x - w / 2, sill - 0.05, z + 0.03]);
  p.box(C.frame, x - w / 2, x + w / 2, sill - 0.06, sill, z, z + 0.11);
  const cut = x + w * 0.17;
  p.pane({ x: (x - w / 2 + cut) / 2, w: cut - x + w / 2, lo: sill, hi: head }, z, C.sash, 1, 0, 0.07); p.pane({ x: (cut + x + w / 2) / 2, w: x + w / 2 - cut, lo: sill, hi: head }, z, C.sash, 1, 0, 0.07);
  const k = hash(seed, y); if (still || k < 0.5) return;
  blind(p, x, w - 0.03, k > 0.68 ? sill + 0.02 : sill + (head - sill) * (0.25 + 2.4 * (k - 0.5)), head, z + 0.1);
}

/** joints of the stone facing on the blank parts */
function joints(p: Part, x0: number, x1: number, y0: number, y1: number): void {
  p.detail(0.04, () => {
    for (let y = y0 + SLAB.h / 4; y < y1 - 0.1; y += SLAB.h / 4) p.quad('#b9b3a5', [x0, y - 0.012, 0.006], [x1, y - 0.012, 0.006], [x1, y + 0.012, 0.006], [x0, y + 0.012, 0.006]);
  });
}

/** long front of the slab: even columns of windows between the marks */
export function grid(p: Part, l: number, cols: number[], w: number): void {
  for (let i = 0; i < SLAB.n; i++) {
    const y = floorAt(i);
    p.wall(C.stone, 0, l, y, y + SLAB.h, cols.map((x): Win => ({ x, w, lo: y + 0.34, hi: y + 2.62 })), 0, 0.22);
    cols.forEach((x, k) => field(p, x, w, y, k * 3.7 + l));
  }
  joints(p, 0, l, SLAB.soffit, SLAB.top); cap(p, l);
}
const cap = (p: Part, l: number): void => { p.box(C.stoneDark, -0.04, l + 0.04, SLAB.top, SLAB.top + 0.1, -0.5, 0.06, true); p.box(C.stoneDark, 0, l, SLAB.soffit - 0.06, SLAB.soffit, -0.4, 0.02); };

/** narrow front towards the Ring: a column of windows on either side, between them the balconies of the rooms */
export function ringFront(p: Part, l: number): void {
  const [bx0, bx1] = [5.05, l - 5.05]; const sides = [3.45, l - 3.45]; const w = 1.6; const deep = 0.75;
  for (let i = 0; i < SLAB.n; i++) {
    const y = floorAt(i); const v = bx1 - bx0;
    p.wall(C.stone, 0, l, y, y + SLAB.h, [...sides.map((x): Win => ({ x, w, lo: y + 0.34, hi: y + 2.62 })), { x: l / 2, w: v, lo: y + 0.16, hi: y + 2.86 }].sort((a, b) => a.x - b.x), 0, deep);
    for (const [k, x] of sides.entries()) field(p, x, w, y, k * 5.3 + 90);
    // the shallow loggia: four glass doors with their windows between piers
    const n = 4; const u = v / n; const doors = Array.from({ length: n }, (_, k): Win => ({ x: bx0 + (k + 0.5) * u, w: u - 0.72, lo: y + 0.2, hi: y + 2.62 }));
    p.wall(C.stone, bx0, bx1, y + 0.16, y + 2.86, doors, -deep, 0.18);
    for (const o of doors) { const c = o.x - o.w * 0.12; p.pane({ x: (o.x - o.w / 2 + c) / 2, w: c - o.x + o.w / 2, lo: o.lo, hi: o.hi }, -deep - 0.14, C.sash, 1, 0, 0.08); p.pane({ x: (c + o.x + o.w / 2) / 2, w: o.x + o.w / 2 - c, lo: o.lo, hi: o.hi }, -deep - 0.14, C.sash, 1, 0, 0.08); }
    // slab, partitions and railing
    p.box('#d5cfc1', bx0 - 0.05, bx1 + 0.05, y, y + 0.17, -0.02, 1.05, true); p.box('#b5afa2', bx0, bx1, y + 0.17, y + 0.2, -deep, 1.0, true);
    p.box(C.rail, bx0 - 0.02, bx1 + 0.02, y + 1.18, y + 1.23, 0.98, 1.04, true); for (const s of [bx0, bx1]) { p.box(C.rail, s - 0.02, s + 0.02, y + 1.18, y + 1.23, 0, 1.0, true); p.box('glass#8ca0a0', s - 0.012, s + 0.012, y + 0.28, y + 1.1, 0.04, 0.98, true); }
    for (let k = 0; k <= 8; k++) { const x = bx0 + (v * k) / 8; p.box(C.rail, x - 0.018, x + 0.018, y + 0.17, y + 1.2, 0.99, 1.03, true); if (k < 8) p.box(k % 3 === 1 ? '#a9aea9' : '#bfc2ba', x + 0.04, x + v / 8 - 0.04, y + 0.3, y + 1.08, 1.0, 1.02, true); }
    for (let k = 1; k < n; k++) p.box('#c9c3b5', bx0 + k * u - 0.05, bx0 + k * u + 0.05, y + 0.17, y + 2.1, -deep, 0.6, true);
  }
  joints(p, 0, 2.5, SLAB.soffit, SLAB.top); joints(p, l - 2.5, l, SLAB.soffit, SLAB.top); cap(p, l);
}

/** back of the slab over the lower house: two columns of windows */
export function backFront(p: Part, l: number): void {
  const cols = [3.2, l - 3.2];
  for (let i = 0; i < SLAB.n; i++) { const y = floorAt(i); const on = i > 5; p.wall(C.stone, 0, l, y, y + SLAB.h, on ? cols.map((x): Win => ({ x, w: 1.4, lo: y + 0.34, hi: y + 2.62 })) : [], 0, 0.22); if (on) cols.forEach((x, k) => field(p, x, 1.4, y, k + 40)); }
  joints(p, 0, l, SLAB.soffit, SLAB.top); cap(p, l);
}

/** glazed floor set back under the slab */
export function foot(p: Part, l: number, step: number): void {
  const [lo, hi] = [SLAB.roof, SLAB.soffit]; const n = Math.max(1, Math.round(l / step)); const u = l / n;
  const w = Array.from({ length: n }, (_, i): Win => ({ x: (i + 0.5) * u, w: u - 0.55, lo: lo + 0.75, hi: hi - 0.35 }));
  p.wall('#5e5855', 0, l, lo - 0.7, hi, w, 0, 0.15); for (const o of w) p.pane(o, -0.12, C.bronze, 2, 0, 0.07);
}

/** set-back floors on the slab: windows close together, one light and a panel in turn */
export function attic(p: Part, l: number, lo: number, hi: number, step: number, wh = 1.55): void {
  const n = Math.max(1, Math.round((l - 1.2) / step)); const u = (l - 1.2) / n; const w = Array.from({ length: n }, (_, i): Win => ({ x: 0.6 + (i + 0.5) * u, w: Math.min(1.7, u - 0.75), lo: lo + 0.75, hi: lo + 0.75 + wh }));
  p.wall(C.stone, 0, l, lo, hi, w, 0, 0.16); for (const o of w) p.pane(o, -0.13, C.sash, 2, 0, 0.07);
}

/** frames of steel over the terrace: a post on the edge and a beam back to the wall at every mark, tubes along them */
export function pergola(p: Part, l: number, marks: number[], depth: number): void {
  const [y0, y1] = [SLAB.top + 0.1, 41.1];
  for (const x of marks) { p.box(C.rail, x - 0.05, x + 0.05, y0, y1, -0.3, -0.2, true); p.box(C.rail, x - 0.05, x + 0.05, y1 - 0.12, y1, -depth, -0.2, true); }
  p.box(C.rail, marks[0], marks[marks.length - 1], y1 - 0.1, y1 - 0.02, -0.28, -0.22, true); for (const y of [y0 + 0.95, y0 + 0.55]) p.box(C.rail, 0.25, l - 0.25, y, y + 0.05, -0.28, -0.22, true);
  p.detail(0.05, () => { for (let x = 0.3; x < l - 0.2; x += 0.34) p.box(C.rail, x - 0.01, x + 0.01, y0, y0 + 0.95, -0.26, -0.24, true); });
}

/** band of windows of the first floor between its two belts of granite; `unit` is a wide, a wide and a narrow light */
export const BASE = { soffit: 3.9, sill: 5.15, head: 6.72, top: 7.95 } as const;
export function belt(p: Part, l: number, unit: number, shut: (i: number) => number = () => 0): void {
  const { soffit, sill, head, top } = BASE; const n = Math.round((l - 0.5) / unit); const u = (l - 0.5) / n;
  p.wall(C.granite, 0, l, soffit, sill, [], 0, 0); p.wall(C.granite, 0, l, head, top, [], 0, 0); p.box(C.steel, 0, l, sill - 0.05, sill + 0.03, -0.12, 0.05); p.box('#544c4a', 0, l, head - 0.05, head, -0.14, 0.01); p.box(C.steel, -0.02, l + 0.02, top, top + 0.06, -0.4, 0.04, true); p.box(C.steel, 0, l, soffit - 0.04, soffit + 0.02, -0.1, 0.03);
  p.detail(0.04, () => { for (let x = 0.68; x < l - 0.2; x += 0.68) for (const [a, b] of [[soffit + 0.02, sill - 0.05], [head, top]]) p.quad('#6b625e', [x - 0.008, a, 0.005], [x + 0.008, a, 0.005], [x + 0.008, b, 0.005], [x - 0.008, b, 0.005]); });
  p.box(C.steel, 0, 0.25, sill, head, -0.12, -0.01, true); p.box(C.steel, l - 0.25, l, sill, head, -0.12, -0.01, true);
  for (let i = 0; i < n; i++) {
    const a = 0.25 + i * u; const nar = u * 0.15; const wide = (u - nar) / 2;
    ([[a, wide], [a + wide, nar], [a + wide + nar, wide]] as const).forEach(([x, w], k) => {
      p.pane({ x: x + w / 2, w: w - 0.06, lo: sill + 0.03, hi: head - 0.05 }, -0.1, C.steel, 1, 0, k === 1 ? 0.07 : 0.045, '#53666a'); p.box(C.steel, x + w - 0.05, x + w + 0.05, sill, head, -0.12, -0.015, true);
      const s = shut(i * 3 + k); if (s > 0) blind(p, x + w / 2, w - 0.12, head - 0.05 - (head - sill - 0.1) * s, head - 0.05, -0.05, '#d9d8d1');
    });
  }
}
/** share by which the outer blinds of the base are down */
export const shutBy = (seed: number) => (i: number): number => { const k = hash(Math.floor(i / 2) + seed, 3.1); return k < 0.62 ? 0 : k < 0.8 ? 0.6 : 1; };

/** shop windows on the street: fields between steel posts, a transom, some of them doors */
export function shops(p: Part, l: number, step: number, doors: number[] = [], sheet: Record<number, string> = {}): void {
  const { soffit } = BASE; const n = Math.max(1, Math.round(l / step)); const xs = fields(0, l, n); const [lo, bar] = [0.42, 2.92];
  p.box('#8e8a86', 0, l, -0.4, lo, -0.25, 0.02); p.box(C.steel, 0, l, lo, lo + 0.06, -0.2, 0.03);
  for (let i = 0; i < n; i++) {
    const [a, b] = [xs[i], xs[i + 1]]; const door = doors.includes(i); const m = (a + b) / 2;
    p.pane({ x: m, w: b - a - 0.1, lo: bar + 0.04, hi: soffit }, -0.1, C.steel, 1, 0, 0.05, '#3f4f55');
    if (!door) { p.pane({ x: m, w: b - a - 0.1, lo: lo + 0.05, hi: bar }, -0.1, C.steel, 1, 0, 0.05, '#3f4f55'); if (sheet[i]) p.quad(sheet[i] as Mat, [a + 0.3, 0.9, -0.09], [b - 0.3, 0.9, -0.09], [b - 0.3, 2.5, -0.09], [a + 0.3, 2.5, -0.09]); }
    else {
      p.box('#77726c', a, b, 0, 0.24, -0.4, 0.06, true);
      for (const s of [-1, 1]) { const w = (b - a) / 2 - 0.08; p.pane({ x: m + (s * w) / 2, w, lo: 0.25, hi: bar }, -0.12, C.steel, 1, 0, 0.09, '#3f4f55'); p.box('metal#d2d4d2', m + s * 0.13 - 0.02, m + s * 0.13 + 0.02, 0.9, 1.75, -0.1, 0.0, true); }
    }
    p.box(C.steel, a, b, bar - 0.03, bar + 0.05, -0.12, 0);
  }
  for (const x of xs) p.box(C.steel, x - 0.06, x + 0.06, 0, soffit, -0.14, 0.05, true);
}

/** raised letters on a rack of tubes that stands on the edge of the base */
export function sign(p: Part, s: string, x: number, y: number, h: number, z: number, m: Mat, half: number, tubes = 0): void {
  for (let i = 0; i < tubes; i++) p.box('#dfe0dd', x - half, x + half, y + 0.05 + (i * h) / tubes, y + 0.11 + (i * h) / tubes, z - 0.22, z - 0.17, true);
  if (!tubes) p.box('#77726c', x - half, x + half, y - 0.07, y - 0.02, z - 0.1, z - 0.04, true);
  for (let i = 0; i < 6; i++) p.box('#77726c', x - half + 0.2 + (i * (half * 2 - 0.4)) / 5 - 0.02, x - half + 0.2 + (i * (half * 2 - 0.4)) / 5 + 0.02, Math.min(y, BASE.top) - 0.25, y + (tubes ? h : 0), z - 0.27, z - 0.22, true);
  p.text(m, s, x, y, h, z - 0.16, 0.16, 7.2);
}

import type { BuildingRecord, Pt2 } from '../../types';
import { area, Part, type V3, type Win } from './iconicKit';
import { foliage } from './edgeKit';
import { courtWall } from './looshaus';
import { leaf, scroll, husks } from './palaceKit';

/**
 * Kärntnerhof with the Hotel Astoria, Kärntner Straße 32–34 (1912), OSM 'r1541467', 'w185696195' and the corner towers
 * 'w1039294127', 'w1039294128'. Fronts from reference/streets/heroes/kaerntnerhof, roofs from the city's LOD2.1 model
 * and the 2025 orthophoto.
 */
const WALL = '#dcd8ca';
const TRIM = '#e8e4d8';
const STONE = '#eeeae0';
const FRAME = '#f1eee6';
const IRON = '#23262a';
const BLACK = '#1b1917';
const CREAM = 'slab#ddd3bd';
const NAVY = '#242a45';
const WOOD = '#3f2d20';
const COPPER = 'seam#7d9f92';
const PALE = 'seam#c3cfbd';
const DOME = '#474d55';
const DECK = '#9a9c96';

const FLOORS: Array<[number, number]> = [[9.55, 12.05], [13, 15.5], [17.25, 19.25], [20.75, 22.65]];
const CORNICE = 23.3;
const EAVES = 26;

const BANDS: Pt2[][] = [
  [[0, 12.45], [0.12, 12.5], [0.16, 12.75], [0.1, 12.85], [0, 12.9]],
  [[0, CORNICE], [0.14, 23.35], [0.18, 23.6], [0, 23.65]],
  [[0, 24.9], [0.8, 25.1], [0.95, 25.3], [1.02, 25.7], [1.15, 25.85], [1.15, EAVES], [-0.2, EAVES + 0.05]],
];

function bracket(p: Part, x: number, y: number, h: number, d: number, w = 0.42) {
  scroll(p, TRIM, x, y - h, y, 0, d, w);
}

/** bowed iron balcony over two scrolled brackets */
function balcony(p: Part, x: number, y: number, w: number, d = 1.05) {
  const pts: Pt2[] = Array.from({ length: 7 }, (_, i) => [x - w / 2 + (i * w) / 6, d * (0.55 + 0.45 * Math.sin((Math.PI * i) / 6))]);
  const plan: Pt2[] = [[x - w / 2, 0], ...pts, [x + w / 2, 0]];
  p.run(plan, [[-0.5, y - 0.3], [-0.12, y - 0.22], [0, y - 0.08], [0, y]], TRIM);
  p.volume(plan, y - 0.1, y, TRIM, null);
  for (let i = 0; i + 1 < plan.length; i++) p.on(plan[i], plan[i + 1], (q, l) => q.railing(IRON, 0, l, y, 0.95, -0.06, 0.16));
  bracket(p, x, y - 0.25, 1, d * 0.7, 0.5);
}

/** heights above the mezzanine as drawn and as built */
const FRONT_Y: Pt2[] = [[9, 9], [23.1, 24.47], [EAVES, EAVES]];
const TOWER_Y: Pt2[] = [[9, 9], [24.5, 26], [27.25, 28.75], [27.8, 29.3], [31, 31]];
function lift(p: Part, at: Pt2[]) {
  for (let i = 1; i < p.pos.length; i += 3) {
    const y = p.pos[i];
    const k = at.findIndex((q, j) => j > 0 && y > at[j - 1][0] && y <= q[0]);
    if (k > 0) p.pos[i] = at[k - 1][1] + ((y - at[k - 1][0]) / (at[k][0] - at[k - 1][0])) * (at[k][1] - at[k - 1][1]);
  }
}

/** pier between a front and the round tower: bellflowers below the eaves, broken arched gable and keystone above */
function flank(p: Part, x: number) {
  const W = 0.98;
  p.box(TRIM, x - W, x + W, 9, 26, 0, 0.14);
  husks(p, TRIM, x, 24.9, 0.14, 10.6, 0.4);
  p.box(TRIM, x - W - 0.08, x + W + 0.08, 25.92, 26.18, -1, 0.42, true);
  const arch = (d: number): Pt2[] => [[x - W - d * 0.4, 29.05 + d], ...Array.from({ length: 13 }, (_, i): Pt2 => { const u = i / 6 - 1; return [x + u * 0.84, 29.05 + d + 0.72 * Math.cos((u * Math.PI) / 2) ** 0.8]; }), [x + W + d * 0.4, 29.05 + d]];
  const rim = arch(0);
  p.prism(TRIM, [[x - W, 26.18], [x + W, 26.18], ...[...rim].reverse()], -1, 0.3);
  for (const [a, b, z] of [[-0.04, 0.1, 0.4], [0.1, 0.26, 0.52], [0.26, 0.34, 0.6]]) {
    const [lo, hi] = [arch(a), arch(b)];
    for (let i = 0; i + 1 < lo.length; i++) p.prism(TRIM, [lo[i], lo[i + 1], hi[i + 1], hi[i]], -1, z);
  }
  scroll(p, TRIM, x, 28.95, 29.5, 0.3, 0.42, 0.62);
  p.box(TRIM, x - 0.36, x + 0.36, 29.5, 30.55, -1, 0.78, true);
  p.box(COPPER, x - 0.41, x + 0.41, 30.55, 30.63, -1, 0.84, true);
}

/** cream stone front of the jeweller: lit cases in navy frames either side of the door, awning, plain wall for the name */
function jeweller(p: Part, x0: number, x1: number) {
  const c = (x0 + x1) / 2;
  const half = (x1 - x0) / 2 - 0.55;
  const opening: Win = { x: c, w: half * 2, lo: 0.2, hi: 4.05 };
  p.wall(CREAM, x0, x1, 0.2, 5.8, [opening], 0.05, 0.6);
  p.flat('warm#8d8878', c - half, c + half, 0.2, 4.05, -0.52);
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [c - half, c - 1.15] : [c + 1.15, c + half];
    p.box(NAVY, a, b, 0.2, 0.32, -0.5, -0.05);
    p.box(NAVY, a, b, 0.95, 2.65, -0.5, -0.05);
    p.flat('warm#c9ccc6', a + 0.2, b - 0.2, 1.2, 2.45, -0.03);
    for (let x = a + 0.5; x < b - 0.4; x += 0.55) p.box('#8f8a7c', x, x + 0.26, 1.25, 1.5 + ((x * 7) % 0.3), -0.03, 0);
    for (const x of [a + 0.6, (a + b) / 2, b - 0.6]) p.box(CREAM, x - 0.2, x + 0.2, 2.65, 4.05, -0.5, -0.3);
    p.box(NAVY, c + s * 1.15 - 0.1, c + s * 1.15 + 0.1, 0.2, 3.3, -0.5, 0);
  }
  p.box(NAVY, c - 1.15, c + 1.15, 3.1, 3.3, -0.5, 0);
  p.pane({ x: c, w: 2.1, lo: 0.2, hi: 3.1 }, -0.48, NAVY, 2, 1, 0.12, '#6d6a5c');
  const [y, d, drop] = [3.95, 1.5, 0.65];
  const top: V3[] = [[c - half, y, 0.05], [c + half, y, 0.05], [c + half, y - drop, d], [c - half, y - drop, d]];
  p.quad('#efe9da', top[3], top[2], top[1], top[0]);
  p.quad('#c9c3b2', top[0], top[1], top[2], top[3]);
  p.box('#efe9da', c - half, c + half, y - drop - 0.28, y - drop, d - 0.03, d, true);
}

/** pairs of windows; `iron` lists the pairs with balconies in front of the two upper floors, which lie between u0 and u1 */
function front(p: Part, x0: number, x1: number, n: number, iron: number[], [u0, u1]: Pt2, o: { letters?: string; cream?: number } = {}) {
  const step = (u1 - u0) / n;
  const c = (i: number) => u0 + (i + 0.5) * step;
  const wide = 1.18;
  const xs = Array.from({ length: n }, (_, i) => [c(i) - 1.05, c(i) + 1.05]).flat();
  FLOORS.forEach(([lo, hi], f) => {
    const wins = xs.map((x): Win => ({ x, w: f ? wide : 1.35, lo, hi }));
    p.wall(WALL, x0, x1, f ? FLOORS[f - 1][1] + 0.4 : 9, f < 3 ? hi + 0.4 : 25, wins, 0, 0.3);
    for (const w of wins) {
      p.pane(w, -0.27, FRAME, 2, 0, 0.1, '#5e6d78');
      if (f > 1) p.box(TRIM, w.x - 0.68, w.x + 0.68, lo - 0.14, lo, 0, 0.16);
      p.surround(TRIM, w, 0, 0.09, 0.06, 0);
    }
  });
  for (let i = 0; i < n; i++) {
    // ground floor glazing, black fascia, glazed mezzanine
    p.box(TRIM, c(i) - 0.3, c(i) + 0.3, 13.1, 23, 0, 0.05);
    p.box(TRIM, c(i) - 1.75, c(i) + 1.75, 20.5, 20.66, 0, 0.18);
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) p.box(TRIM, c(i) + s * 1.05 - 0.42 + k * 0.22, c(i) + s * 1.05 - 0.34 + k * 0.22, 16, 16.6, 0, 0.06);
    if (iron.includes(i)) {
      balcony(p, c(i), 16.75, 3.7);
      balcony(p, c(i), 20.25, 3.7);
    }
  }
  for (let i = 0; i <= n; i++) {
    const x = Math.min(u1 - 0.5, Math.max(u0 + 0.5, u0 + i * step));
    p.box(TRIM, x - 0.55, x + 0.55, 9, 12.3, 0, 0.14);
    for (const d of [-0.27, 0, 0.27]) p.box(WALL, x + d - 0.07, x + d + 0.07, 9.2, 11.4, 0.14, 0.2);
    for (const s of [-1, 1]) bracket(p, x + s * 0.32, 12.6, 1.1, 0.85, 0.34);
    // carved parapet blocks between the railings of the long balcony
    p.box(STONE, x - 0.62, x + 0.62, 12.85, 13.95, 0.78, 1.12, true);
    foliage(p, STONE, x, 13.4, 1.05, 0.85, 1.12);
    p.box(TRIM, x - 0.4, x + 0.4, 23.65, 24.95, 0, 0.5);
    for (let k = -2; k <= 2; k++) p.box(STONE, x + k * 0.15 - 0.05, x + k * 0.15 + 0.05, 23.5, 24.5, 0.5, 0.56);
    if (i < n) p.railing(IRON, x + 0.62, Math.min(u1 - 1.1, u0 + (i + 1) * step - 0.62), 12.87, 0.98, 0.98, 0.15);
  }
  p.box(TRIM, x0, x1, 12.62, 12.87, 0, 1.14);
  for (let i = 0; i < n * 4; i++) {
    const x = u0 + (i * step) / 4;
    if (i % 4) scroll(p, TRIM, x, 23.6, 24.98, 0, 0.72, 0.36);
    p.box(WALL, x + step / 8 - 0.27, x + step / 8 + 0.27, 23.95, 24.6, 0, 0.05);
  }
  p.run([[x0, 0], [x1, 0]], BANDS[0], TRIM);
  for (const band of BANDS.slice(1)) {
    p.run([[u0, 0], [u1, 0]], band, TRIM);
    for (const x of [u0, u1]) for (let k = 1; k + 1 < band.length; k++) for (const [a, b] of [[k, k + 1], [k + 1, k]]) p.tri(TRIM, [x, band[0][1], band[0][0]], [x, band[a][1], band[a][0]], [x, band[b][1], band[b][0]]);
  }
  if (o.letters) p.text('#2b2a28', o.letters, (u0 + u1) / 2, 19.65, 0.62, 0, 0.1, 9);

  const bay = (x1 - x0) / n;
  const bays = Array.from({ length: n }, (_, i): Win => ({ x: x0 + (i + 0.5) * bay, w: bay - 0.7, lo: 0.35, hi: 5.1 }));
  const from = o.cream ?? n;
  const edge = x0 + from * bay;
  const dark = bays.slice(0, from);
  if (from) p.wall(BLACK, x0, edge, 0.2, 5.8, dark, 0, 0.4);
  dark.forEach((w) => {
    p.pane({ ...w, hi: 3.9 }, -0.37, WOOD, 3, 1, 0.1, '#5e6a6e');
    p.pane({ ...w, lo: 3.9 }, -0.37, WOOD, 3, 1, 0.1, '#77838a');
  });
  if (from < n) jeweller(p, edge, x1);
  const mezz = bays.map((w): Win => ({ ...w, lo: 6, hi: 8.2 }));
  p.wall(BLACK, x0, x1, 5.8, 9, mezz, 0, 0.3);
  mezz.forEach((w) => p.pane(w, -0.27, WOOD, 4, 0, 0.09, '#7a8890'));
  p.box(BLACK, x0, x1, 8.25, 9, 0, 0.3);
  lift(p, FRONT_Y);
}

/** letters set round a cylinder */
function around(p: Part, s: string, cx: number, cz: number, r: number, mid: number, y: number, h: number, m: string, step: number) {
  [...s].forEach((ch, i) => {
    const a = mid + ((i - (s.length - 1) / 2) * step) / r;
    const q = new Part();
    q.text(m, ch, 0, y, h, 0, 0.06);
    p.add(q, cx + Math.sin(a) * r, 0, cz + Math.cos(a) * r, a);
  });
}

const deg = Math.PI / 180;

function tower(whole: Part, cx: number, cz: number, r: number, mid: number, sign: boolean) {
  const p = new Part();
  const at = (a: number, d = 0): Pt2 => [cx + Math.sin(mid + a) * (r + d), cz + Math.cos(mid + a) * (r + d)];
  const ring = (n: number, d: number, step = 12): Pt2[] => Array.from({ length: 2 * n + 2 }, (_, i) => at((i - n - 0.5) * step * deg, d));
  const floors = [...FLOORS, [24.95, 27.25] as [number, number]];
  const tops = [12.6, 16.2, 20, 24, 29.2];
  for (let j = -10; j <= 10; j++)
    p.on(at((j - 0.5) * 12 * deg), at((j + 0.5) * 12 * deg), (q, l) => {
      const open = Math.abs(j) < 2 || Math.abs(j) === 4;
      q.flat(BLACK, 0, l, 0.2, 9, 0);
      if (Math.abs(j) < 8) {
        q.pane({ x: l / 2, w: l - 0.04, lo: 0.4, hi: 5.2 }, 0.03, WOOD, 1, 2, 0.05, '#5e6a6e');
        if (Math.abs(j) % 4 !== 2) q.pane({ x: l / 2, w: l - 0.02, lo: 6, hi: 8.2 }, 0.03, WOOD, 1, 0, 0.05, '#7a8890');
        else q.arc('metal#c2a35a', l / 2, 7.1, 0.1, 0.2, 0.02, 0.06, 0, Math.PI * 2, 8);
      }
      floors.forEach(([lo, hi], f) => {
        const w: Win = { x: l / 2, w: Math.abs(j) < 2 ? l - 0.1 : l - 0.02, lo, hi };
        q.wall(WALL, 0, l, f ? tops[f - 1] : 9, tops[f], open ? [w] : [], 0, 0.24);
        if (open) q.pane(w, -0.2, FRAME, Math.abs(j) < 2 ? 1 : 2, 0, 0.09, '#5e6d78');
        if (open && (f === 3 || f === 2)) q.box(TRIM, 0, l, lo - 0.18, lo, 0, 0.16);
      });
      if (Math.abs(j) === 3 || Math.abs(j) === 5) for (let y = 25; y < 27.3; y += 0.24) q.box(TRIM, 0, l, y, y + 0.12, 0, 0.07);
      if (Math.abs(j) % 3 === 2 && Math.abs(j) < 7) for (const [y, d] of [[12.6, 0.95], [16.1, 0.8]]) (y < 14 || Math.abs(j) < 4) && bracket(q, l / 2, y, 1.1, d, 0.42);
    });
  const run = (d: number, prof: Pt2[], m: string) => p.run(ring(10, d), prof, m);
  run(0, [[0, 8.2], [0.3, 8.25], [0.34, 9], [0, 9.02]], BLACK);
  run(0, [[0, 12.55], [1, 12.62], [1.12, 12.7], [1.12, 12.88], [-0.1, 12.9]], TRIM);
  run(0, [[0, 23.25], [0.12, 23.3], [0.12, 23.42], [0, 23.45]], TRIM);
  run(0, [[0, 24.45], [0.14, 24.5], [0.14, 24.66], [0, 24.7]], TRIM);
  run(0, [[0, 27.6], [0.1, 27.62], [0.1, 27.8], [0, 27.82]], TRIM);
  run(0, [[0, 29], [0.2, 29.1], [0.25, 29.6], [0.55, 29.85], [0.6, 30.4], [0.85, 30.6], [0.9, 31], [-0.8, 31.15], [-0.8, 30.9]], TRIM);
  p.volume(Array.from({ length: 24 }, (_, i): Pt2 => at(i * 15 * deg, -0.2)), 30.5, 31.1, '#8b8f8d', WALL);
  // parapet of the long balcony: carved middle blocks, iron between
  const parapet = ring(7, 0.95);
  parapet.slice(0, -1).forEach((a, i) => p.on(a, parapet[i + 1], (q, l) => {
    const j = Math.abs(i - 7);
    if (j === 2 || j === 3) {
      q.box(STONE, 0, l, 12.88, 14, -0.15, 0.1, true);
      foliage(q, STONE, l / 2, 13.45, l * 0.86, 0.85, 0.1);
    } else q.railing(IRON, 0, l, 12.88, 1.02, 0, 0.15);
  }));
  // upper balcony with its drum
  const drum = ring(4, 0.85);
  p.run(drum, [[-0.75, 15.85], [-0.2, 15.95], [0, 16.1], [0.06, 16.3], [0, 16.32], [-0.75, 16.33]], TRIM);
  p.run(drum, [[0, 16.32], [0, 17.5], [-0.1, 17.52]], sign ? '#1f2d3c' : IRON);
  drum.slice(0, -1).forEach((a, i) => p.on(drum[i + 1], a, (q, l) => q.flat(IRON, 0, l, 16.3, 17.5, 0.06)));
  if (sign) around(p, 'HOTEL ASTORIA', cx, cz, r + 0.88, mid, 16.55, 0.72, 'glow#d9bb62', 0.66);
  around(p, 'KÄRNTNERHOF', cx, cz, r + 0.02, mid, 23.72, 0.5, '#2b2a28', 0.52);
  // ribbed dome, wreath on top
  const prof: Pt2[] = [[3.55, 31.1], [3.55, 31.6], [3.4, 31.75], [3.4, 32.9], [3.36, 33.9], [3.2, 34.9], [2.87, 35.85], [2.32, 36.7], [1.6, 37.35], [0.85, 37.75], [0.7, 38.05]];
  p.lathe(DOME, prof, cx, cz, 20);
  for (let i = 0; i < 20; i++) {
    const a = i * 18 * deg;
    for (let k = 2; k + 2 < prof.length; k++) p.limb('#5b626b', [cx + Math.sin(a) * prof[k][0], prof[k][1], cz + Math.cos(a) * prof[k][0]], [cx + Math.sin(a) * prof[k + 1][0], prof[k + 1][1], cz + Math.cos(a) * prof[k + 1][0]], 0.07, 0.06, 4);
  }
  p.lathe('#5b626b', [[0.85, 38], [0.95, 38.2], [0.7, 38.45], [0, 38.5]], cx, cz, 12);
  for (let i = 0; i < 6; i++) leaf(p, DOME, cx, 38.4, cz + 0.5, 0.42, 0.85, 0.3, i * 60 * deg, cx, cz);
  lift(p, TOWER_Y);
  whole.add(p, 0, 0, 0);
}

/** attic storey on Kärntner Straße: segmental gables over wide lunettes */
function gables(p: Part, x0: number, x1: number, n: number) {
  const step = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const c = x0 + (i + 0.5) * step;
    const W = step / 2 - 0.45;
    const curve = (rise: number, w: number, y: number): Pt2[] => Array.from({ length: 11 }, (_, k) => {
      const a = (k * Math.PI) / 10;
      return [c + Math.cos(a) * w, y + rise * Math.sin(a)];
    });
    const [outer, light] = [curve(1.55, W, 27.35), curve(1.35, W - 0.45, 26.75)];
    p.prism(WALL, [[c - W, EAVES], [c + W, EAVES], ...outer], -1.4, 0);
    p.prism('warm#6b7d88', [[c - W + 0.45, 26.12], [c + W - 0.45, 26.12], ...light], -0.3, 0.02);
    for (let k = 1; k < 10; k++) {
      const [a, b] = [light[k], light[k + 1] ?? light[k]];
      p.limb(TRIM, [light[k - 1][0], light[k - 1][1], 0.06], [a[0], a[1], 0.06], 0.09, 0.09, 4);
      if (b !== a && k % 2 === 1) p.box(FRAME, a[0] - 0.04, a[0] + 0.04, 26.12, a[1], 0.02, 0.06);
    }
    outer.forEach((a, k) => k && p.quad(COPPER, [outer[k - 1][0], outer[k - 1][1] + 0.05, 0.12], [outer[k - 1][0], outer[k - 1][1] + 0.05, -1.5], [a[0], a[1] + 0.05, -1.5], [a[0], a[1] + 0.05, 0.12]));
  }
  for (let i = 0; i <= n; i++) {
    const x = x0 + i * step;
    p.box(TRIM, x - 0.5, x + 0.5, EAVES, 27.7, -1.3, 0.1);
    p.limb('#a9c0ae', [x, 27.4, 0.18], [x, 26, 0.3], 0.07, 0.07, 5);
  }
}

export function buildKaerntnerhof(s: BuildingRecord, n: BuildingRecord): Part {
  const p = new Part();
  const [NE, NW]: Pt2[] = [n.outer[19], n.outer[17]];
  const [SW, SE]: Pt2[] = [s.outer[4], s.outer[6]];
  const [ES, EN]: Pt2[] = [s.outer[14], n.outer[27]];
  p.on(NE, NW, (q, len) => {
    const u0 = 3.55;
    front(q, 2, len, 9, [0, 4, 8], [u0, len]);
    flank(q, 2.42);
    for (let i = 1; i < 9; i++) {
      const x = u0 + ((i + 0.5) * (len - u0)) / 9;
      q.box(COPPER, x - 1.4, x + 1.4, 26.4, 27.5, -1.9, -0.75);
      q.pane({ x, w: 2.6, lo: 26.5, hi: 27.4 }, -0.73, '#6f8a80', 5, 1, 0.07, '#4a565b');
    }
  });
  p.on(SW, SE, (q, len) => {
    front(q, 0, len - 0.9, 9, [0, 4, 8], [0, 39.65]);
    flank(q, 40.8);
  });
  p.on(ES, EN, (q, len) => {
    front(q, 1.1, len - 1.4, 6, [0, 5], [3.45, 29.55], { letters: 'HOTEL  ASTORIA', cream: 2 });
    for (const x of [2.3, 30.7]) flank(q, x);
    gables(q, 7.8, 25.2, 4);
  });
  tower(p, 38.59, 167.42, 4.05, 117.3 * deg, true);
  tower(p, 27.82, 201.24, 3.95, 27.2 * deg, false);

  const slopes: Array<[V3[], string]> = [
    [[[-2.2, 150.8, 26.05], [38.6, 163.6, 26.05], [36.8, 166.5, 30], [-3.2, 153.9, 30]], COPPER],
    [[[-14.8, 191.6, 26.05], [26, 204.5, 26.05], [25.6, 201, 30], [-14.1, 188.4, 30]], PALE],
    [[[32.4, 195.2, 28.2], [39.2, 174.4, 28.2], [39.8, 172.1, 28.2], [38, 171.9, 30], [30.4, 194.6, 30], [29.3, 198.6, 30], [30.8, 200.3, 28.2]], COPPER],
  ];
  for (const [f, m] of slopes) p.faces([f], () => m, EAVES, TRIM);
  const flat = (pts: Pt2[], y: number, m: string, base = EAVES - 1) => p.volume(pts, base, y, m, '#d8d4c6');
  flat([[-3.2, 153.9], [36.8, 166.5], [34.2, 169.7], [-4.3, 157.6]], 29.95, COPPER);
  flat([[-14.1, 188.4], [25.6, 201], [25.7, 196.6], [15.5, 193.3], [15.4, 193.8], [4.6, 190.4], [4.8, 189.9], [-12.8, 184.3]], 30, COPPER);
  flat([[25.7, 196.6], [29.5, 197.6], [38, 171.9], [34.2, 169.7], [30, 183.2]], 30, COPPER);
  flat([[-1.8, 164.7], [-4.2, 172.4], [5.4, 175.4], [7.8, 167.8], [11.4, 169], [13.3, 163.1], [-4.3, 157.6], [-6.2, 163.3]], 25.2, DECK, 20);
  flat([[3, 183.2], [5.4, 175.4], [-4.2, 172.4], [-6.7, 180.1], [-11.1, 178.7], [-12.8, 184.3], [4.8, 189.9], [6.5, 184.3]], 25.2, DECK, 20);
  flat([[18.9, 173], [22.2, 174], [22.6, 172.6], [26, 173.6], [23.6, 181.2], [29.9, 183.2], [34.2, 169.7], [21.3, 165.6]], 29, 'seam#9fb0a4');
  flat([[26, 173.6], [23.6, 181.2], [29.9, 183.2], [32.2, 176]], 29.05, DECK);
  flat([[19.3, 194.5], [20, 192.3], [22.4, 193.1], [21.7, 195.3], [25.7, 196.6], [29.9, 183.2], [23.6, 181.2], [21.2, 189], [18.8, 188.3], [18, 190.8], [16.5, 190.3], [15.5, 193.3]], 28.9, '#cfc3ad');
  flat([[21.5, 188.2], [27.7, 190], [29.9, 183.2], [23.6, 181.2]], 28.95, DECK);
  flat([[15.2, 182.7], [10.5, 181.2], [9.4, 181.7], [8.9, 183.3], [7.1, 182.7], [4.6, 190.4], [15.4, 193.8], [16.5, 190.3], [13.7, 189.4], [15.3, 184.3]], 31, '#a3a5a0');
  flat([[21.4, 165.2], [13.3, 162.7], [11, 170.4], [12.7, 171], [12.2, 172.5], [12.7, 173.7], [17.4, 175.2], [18.5, 174.5]], 30.8, '#a3a5a0');
  flat([[15.3, 184.3], [13.7, 189.4], [18, 190.8], [19.6, 185.7]], 33.4, '#b3b4ae');
  flat([[-6.4, 164.1], [-8.6, 171], [-4.2, 172.4], [-1.8, 164.7]], 14.8, DECK, 0.2);

  // skylights on the south slope, plant, chimneys
  const at = (x: number, z: number): Pt2 => [-20 + x / 20.14, 147 + z / 20.14];
  const rs = Math.atan2(SW[1] - SE[1], SE[0] - SW[0]);
  p.on(SW, SE, (q) => {
    const on = (x: number, w: number, a: number, b: number, m: string) => {
      const pt = (u: number, t: number): V3 => [u, 26.05 + t * 3.95 + 0.14, 0.1 - t * 3.3];
      q.quad(m, pt(x - w / 2, a), pt(x + w / 2, a), pt(x + w / 2, b), pt(x - w / 2, b));
    };
    for (const x of [3, 6.2, 9, 10.9, 12.6, 16.2, 17.8, 21]) on(x, 1, 0.25, 0.7, 'warm#5d6a70');
    for (const x of [24.6, 29.5, 34.2]) for (const d of [-0.95, 0, 0.95]) for (const t of [0.12, 0.38, 0.64]) on(x + d, 0.85, t, t + 0.22, 'warm#5d6a70');
  });
  p.plant(...at(728, 842), 33.4, 3.4, 2.4, rs, 3, 2, 1.5);
  p.plant(...at(740, 808), 33.4, 1.8, 1.1, rs, 1, 1, 1.4);
  p.plant(...at(612, 833), 31, 2, 1.1, rs, 2, 1, 1);
  const duct = new Part();
  duct.box('#d9dcda', -2.3, 2.3, 0.2, 1.5, -0.6, 0.6, true);
  duct.box('#d9dcda', 1.5, 4.2, 0.2, 1.2, 0.6, 1.5, true);
  p.add(duct, ...((c) => [c[0], 31, c[1]] as V3)(at(625, 742)), rs);
  for (const [x, z, y] of [[595, 298, 29.9], [540, 275, 29.9], [880, 380, 29], [352, 365, 25.2], [348, 520, 25.2], [275, 598, 25.2], [208, 755, 25.2], [430, 850, 30], [1010, 700, 29], [980, 790, 28.9], [955, 895, 28.9], [310, 795, 30]]) p.chimney(...at(x, z), y - 1, y + 1.7, 1.2, 0.8, rs, '#d8d3c4');
  p.box('#59655f', 27, 29.6, 29, 29.35, 169.3, 171.6, true);

  // yard and party walls
  const walls = (ring: Pt2[], i0: number, i1: number, draw: (q: Part, l: number) => void) => {
    for (let i = i0; i < i1; i++) {
      const [a, b] = area(ring) > 0 ? [ring[i], ring[i + 1]] : [ring[i + 1], ring[i]];
      p.on(a, b, draw);
    }
  };
  const court = (q: Part, l: number) => (l > 4 ? courtWall(q, l, 0.2, 28.8, 3.7, '#ddd9cb') : q.flat('#ddd9cb', 0, l, 0.2, 28.8, 0));
  const party = (q: Part, l: number) => q.flat('#d3cebf', 0, l, 0.2, 25.6, 0);
  walls(s.outer, 16, 27, court);
  walls(n.outer, 1, 13, court);
  walls(s.outer, 0, 4, party);
  walls(n.outer, 13, 17, party);
  return p;
}

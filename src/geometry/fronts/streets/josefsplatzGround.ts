import type { Pt2 } from '../../../types';
import { Part, textWidth, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { frame as panel, volute } from '../../heroes/palaceKit';
import { festoon, leaf } from '../../heroes/ringOrnament';
import { shield } from '../../landmarks/arkaden/house';
import { blocks, voussoirs } from '../../landmarks/palais-ephrussi/kit';
import type { DisplayTile } from '../../shopRooms';
import type { Pieces } from '../plan';

/** Ground floors round the Stallburggasse that the photographs show: they lie before the plain wall of the shop zone, `bare` keeps the generic shops away. */
type Kind = Exclude<DisplayTile, 'vacant'>;
const GILT = 'metal#c9a24a';

/** as large as `h`, or as wide as the board allows, around x; y is the middle */
const letters = (q: Part, m: Mat, s: string, x: number, y: number, h: number, z: number, wide: number, serif = false): void => {
  const k = h * Math.min(1, wide / textWidth(s, h, 6.6));
  for (const by of [-0.03, 0.03]) q.text(m, s, x + by * k, y - k / 2, k, serif ? z : z + (by > 0 ? 0.004 : 0.003), serif ? 0.012 : 0, 6.6, serif);
};
/** glass in a frame: the pane lies 5 cm before the wall */
function glass(q: Part, m: Mat, kind: Kind, a: number, b: number, lo: number, hi: number, o: { door?: boolean; bar?: number; unit?: Pt2; posts?: number[]; w?: number; arch?: number } = {}): void {
  q.shop(kind, a, b, lo, hi, 0.05, { frame: m, door: o.door, unit: o.unit, arch: o.arch });
  const w = o.w ?? 0.07;
  if (!o.arch) panel(q, m, a, b, lo, hi, 0.05, w, 0.07);
  if (o.bar) q.box(m, a, b, o.bar - 0.035, o.bar + 0.035, 0.05, 0.11);
  for (const x of o.posts ?? []) q.box(m, x - w / 2, x + w / 2, lo, hi, 0.05, 0.12);
}

// ---------------------------------------------------------------- Bräuner-Hof: one black and green front under the glass storey

interface HofBay { a: number; b: number; kind: Kind; board: Mat; ink?: Mat; s?: string[]; door?: 'left' | 'mid' | 'right'; fence?: boolean; frame?: Mat }
const PINE = 'sash#24332e', BOARD = 'sash#2b3d37', SOOT = 'sash#1e2326', WINE = 'sash#5b2b2a', NAVY = 'sash#1f2a40', TOP = 3.9;
function hofFront(length: number, bays: HofBay[], wall: Pt2[] = [], out = 0) {
  return (p: Part, { x0 }: { x0: number }): void => {
    const q = new Part();
    for (const { a, b, kind, board, ink = GILT, s = [], door, fence, frame = PINE } of bays) {
      const l = a + 0.12, r = b - 0.12, w = r - l, dw = Math.min(1.05, w), at = door === 'left' ? l : door === 'right' ? r - dw : (l + r - dw) / 2, unit: Pt2 = [l, r];
      const runs: Pt2[] = !door ? [[l, r]] : ([[l, at], [at + dw, r]] as Pt2[]).filter(([u, v]) => v > u);
      if (door) { glass(q, frame, kind, at, at + dw, 0.02, 2.62, { door: true, unit }); q.box('#8d887e', at, at + dw, -1, 0.03, 0, 0.3); }
      for (const [u, v] of runs) {
        if (v - u < 0.3) { q.box(frame, u, v, -1, 2.62, 0, 0.12); continue; }
        glass(q, frame, kind, u, v, 0.48, 2.62, { unit, posts: v - u > 2.6 ? [u + (v - u) / 2] : [] });
        q.box(frame, u, v, -1, 0.48, 0, 0.15); if (v - u > 0.5) panel(q, frame, u + 0.08, v - 0.08, 0.1, 0.4, 0.15, 0.05, 0.02);
      }
      // small lights between the window and the board
      q.box(frame, l, r, 2.62, 2.74, 0, 0.14); glass(q, frame, kind, l, r, 2.74, 3.2, { unit, w: 0.05 });
      q.detail(0.04, () => { const n = Math.max(2, Math.round(w / 0.42)); for (let i = 1; i < n; i++) q.box(frame, l + (w * i) / n - 0.016, l + (w * i) / n + 0.016, 2.76, 3.18, 0.05, 0.09); });
      q.box(board, l, r, 3.2, 3.82, 0, 0.15); panel(q, board, l, r, 3.2, 3.82, 0.15, 0.05, 0.025);
      s.forEach((t, i) => letters(q, ink, t, (l + r) / 2, 3.51 + ((s.length - 1) / 2 - i) * 0.26, s.length > 1 ? 0.18 : 0.29, 0.15, w - 0.3));
      if (fence) q.detail(0.03, () => { const n = Math.round(w / 0.12); for (let i = 0; i <= n; i++) q.box('iron#22282a', l + (w * i) / n - 0.009, l + (w * i) / n + 0.009, 0.06, 1.12, 0.34, 0.358); for (const y of [0.14, 1.04]) q.box('iron#22282a', l, r, y, y + 0.03, 0.335, 0.365); });
    }
    for (const x of new Set(bays.flatMap((b) => [b.a, b.b]))) {
      const u = Math.max(0, x - 0.12), v = Math.min(length, x + 0.12);
      q.box(PINE, u, v, -1, TOP, 0, 0.2); q.box(PINE, Math.max(0, u - 0.02), Math.min(length, v + 0.02), -1, 0.5, 0, 0.23);
      q.detail(0.05, () => { if (v - u > 0.2) { panel(q, PINE, u + 0.04, v - 0.04, 0.62, 3.1, 0.2, 0.03, 0.016); q.lathe(PINE, [[0.07, 0], [0.05, 0.02], [0, 0.03]].map(([r, y]) => [r, 3.5 + y]) as Pt2[], x, 0.2, 10); } });
    }
    q.run([[0, 0], ...wall.map(([x]): Pt2 => [x, 0]), [length, 0]], [[0, 3.8], [0.21, 3.82], [0.25, 3.86], [0.25, 3.94], [0, 3.98]], SOOT);
    if (out) q.box(PINE, 0, length, -1, TOP, -out, 0);
    p.add(q.follow(wall, length), x0, 0, out);
  };
}
const M4 = 44.07 / 12, bay4 = (k: number, more: Omit<HofBay, 'a' | 'b'>): HofBay => ({ a: k * M4, b: (k + 1) * M4, ...more }), CAFE = { kind: 'cafe', board: BOARD } as const;
const M0 = 12.58 / 3;
/** the wall in the Stallburggasse stands out a little in the middle */
export const BENT: Pt2[] = [[21.43, 0.28], [37.28, 0.274]];
/** slab with a panel where the front turns the corner */
const turn = (length: number) => (p: Part, { x0 }: { x0: number }): void => {
  p.box(PINE, x0, x0 + length, -1, TOP, 0, 0.12); p.box(PINE, x0, x0 + length, -1, 0.5, 0, 0.16); panel(p, PINE, x0 + 0.1, x0 + length - 0.1, 0.65, 3.05, 0.12, 0.05, 0.02);
  p.box(BOARD, x0, x0 + length, 3.2, 3.82, 0.1, 0.15); p.run([[x0, 0], [x0 + length, 0]], [[0, 3.8], [0.21, 3.82], [0.25, 3.86], [0.25, 3.94], [0, 3.98]], SOOT);
};
/** round corner at the Dorotheergasse: a deep board, the door behind a grille of gilt rings */
function cityGalerie(p: Part, { x0 }: { x0: number }): void {
  const q = new Part(), L = 2.12, l = 0.36, r = L - 0.36, out = 0.17;
  q.box(PINE, 0, L, -1, TOP, -out, 0);
  for (const [a, b] of [[0, l], [r, L]]) { q.box(PINE, a, b, -1, 2.72, 0, 0.18); panel(q, PINE, a + 0.07, b - 0.07, 0.6, 2.5, 0.18, 0.035, 0.018); }
  glass(q, PINE, 'art', l, r, 0.02, 2.72, { door: true });
  q.detail(0.03, () => { for (let i = 0; i < 8; i++) for (let k = 0; k < 12; k++) q.arc('metal#a98b45', l + 0.17 + (i * (r - l - 0.34)) / 7, 0.42 + k * 0.18, 0.05, 0.07, 0.112, 0.112, 0, Math.PI * 2, 6); });
  q.box(BOARD, 0.04, L - 0.04, 2.72, 3.84, 0, 0.2); panel(q, BOARD, 0.04, L - 0.04, 2.72, 3.84, 0.2, 0.06, 0.03);
  letters(q, GILT, 'CITY-GALERIE', L / 2, 3.44, 0.27, 0.2, L - 0.3); letters(q, GILT, 'Prof. Dr. Heinrich Fuchs', L / 2, 3.0, 0.15, 0.2, L - 0.4);
  q.run([[0, 0], [L, 0]], [[0, 3.8], [0.25, 3.82], [0.29, 3.86], [0.29, 3.94], [0, 3.98]], SOOT);
  p.add(q, x0, 0, out);
}
/** black frames of the glass storey, which ends after two bays in the Dorotheergasse */
function glassEnd(p: Part, { x0 }: { x0: number }): void {
  const q = new Part(), E = 7.7, m = '#2a3035';
  for (const [a, b] of [[0, 0.21], [3.64, 4.06], [7.49, E]]) q.box(m, a, b, 3.9, 7.0, 0, 0.09);
  for (const [a, b] of [[3.9, 4.15], [6.75, 7.0]]) q.box(m, 0, E, a, b, 0, 0.09);
  // the leaning strip of glass over it
  q.run([[0, 0], [E, 0], [E, -0.02]], [[0, 6.95], [0.34, 7.0], [0.34, 7.58], [0.37, 7.62], [0.29, 7.65], [0, 7.74]], m);
  for (const x of [1.925, 5.775]) q.pane({ x, w: 3.43, lo: 4.15, hi: 6.75 }, 0.015, 'metal#262b2f', 3, 2, 0.07);
  q.quad(m, [E, 6.95, 0.34], [E, 6.95, 0], [E, 7.7, 0], [E, 7.62, 0.34]);
  p.add(q, x0, 0, 0);
}

// ---------------------------------------------------------------- Palais Attems

const STONE = '#cbc5bb', ROUGH = '#c4beb3', DARK = 'sash#2a2624', BLACKGREEN = 'sash#22302b';
/** courses of stone round the openings, with a plinth */
function courses(q: Part, a: number, b: number, wins: Win[], top = 4.55): void {
  blocks(q, ROUGH, a, b, 0.55, top, 0.5, 0, 0.05, { wins: wins.map((o) => ({ ...o, arch: false })), len: 99 });
  let x = a; for (const o of [...wins].filter((w) => w.lo < 0.5).sort((u, v) => u.x - v.x)) { if (o.x - o.w / 2 > x) q.box('#b3ada2', x, o.x - o.w / 2, -1, 0.55, 0, 0.08); x = Math.max(x, o.x + o.w / 2); }
  if (x < b) q.box('#b3ada2', x, b, -1, 0.55, 0, 0.08);
}
const ledge = (q: Part, a: number, b: number): void => q.run([[a, 0], [b, 0]], [[0, 4.72], [0.08, 4.76], [0.1, 4.86], [0.18, 4.92], [0.18, 5.0], [0, 5.04]], STONE);
/** board and windows of a small shop in wood, standing before the wall */
function stall(q: Part, a: number, b: number, o: { m: Mat; kind: Kind; s?: string; ink?: Mat; second?: string; door?: number; serif?: boolean }): void {
  const { m, kind, door } = o, l = a + 0.1, r = b - 0.1, unit: Pt2 = [l, r];
  q.box(m, a, b, 3.5, 4.4, 0, 0.17); panel(q, m, a, b, 3.5, 4.4, 0.17, 0.06, 0.03); q.run([[a, 0], [b, 0]], [[0, 4.4], [0.2, 4.4], [0.26, 4.48], [0.26, 4.54], [0, 4.6]], m);
  for (const x of [a, b - 0.1]) q.box(m, x, x + 0.1, -1, 3.5, 0, 0.17);
  const cut = door === undefined ? [] : [door - 0.5, door + 0.5], runs: Pt2[] = door === undefined ? [[l, r]] : ([[l, cut[0]], [cut[1], r]] as Pt2[]).filter(([u, v]) => v > u);
  if (door !== undefined) glass(q, m, kind, cut[0], cut[1], 0.02, 3.5, { door: true, unit });
  for (const [u, v] of runs) { if (v - u < 0.3) { q.box(m, u, v, -1, 3.5, 0, 0.14); continue; } q.box(m, u, v, -1, 0.5, 0, 0.14); if (v - u > 0.5) panel(q, m, u + 0.06, v - 0.06, 0.08, 0.42, 0.14, 0.05, 0.02); glass(q, m, kind, u, v, 0.5, 3.5, { unit, bar: 2.75 }); }
  const x = (a + b) / 2, wide = b - a - 0.35;
  if (o.s) letters(q, o.ink ?? GILT, o.s, x, o.second ? 4.12 : 3.95, o.second ? 0.24 : 0.32, 0.17, wide, o.serif);
  if (o.second) letters(q, o.ink ?? GILT, o.second, x, 3.76, 0.22, 0.17, wide, o.serif);
}
/** Stallburggasse from the jeweller at the left corner over the carved gate to the row of small shops */
function attemsLong(p: Part, { x0 }: { x0: number }): void {
  const q = new Part(), L = 42.65, g = 18.65, half = 1.12, spring = 2.55;
  const holes: Win[] = [{ x: 3.05, w: 4.1, lo: 0, hi: 3.55 }, { x: 8.2, w: 4.0, lo: 0, hi: 4.45 }, { x: 13.5, w: 5.7, lo: 0, hi: 4.45 }, { x: g, w: 3.5, lo: 0, hi: 5 }, { x: 24.47, w: 8.75, lo: 0, hi: 4.65 }, { x: 35.5, w: 12.2, lo: 0, hi: 4.65 }];
  courses(q, 0.01, L - 0.01, holes); ledge(q, 0, 16.9); ledge(q, 20.4, L);
  // the jeweller: one opening of dark metal, the door at its right
  glass(q, DARK, 'jewelry', 1.0, 3.95, 0.12, 3.55, { unit: [1, 5.1], posts: [2.45], w: 0.1 }); glass(q, 'sash#5a3423', 'jewelry', 3.95, 5.1, 0.02, 3.55, { door: true, unit: [1, 5.1], w: 0.1 }); q.box(DARK, 1.0, 3.95, -1, 0.12, 0, 0.12);
  letters(q, GILT, 'J·F·WRANA', 3.05, 4.05, 0.32, 0.05, 3.4, true);
  // two fronts of large panes
  q.box(DARK, 6.2, 10.2, 3.55, 4.45, 0, 0.12); glass(q, DARK, 'jewelry', 6.2, 8.8, 0.35, 3.55, { unit: [6.2, 10.2], w: 0.1 }); q.box(DARK, 6.2, 8.8, -1, 0.35, 0, 0.12); glass(q, DARK, 'jewelry', 8.8, 10.2, 0.02, 3.55, { door: true, unit: [6.2, 10.2] });
  const steel = 'metal#a6a49d'; q.box(steel, 10.65, 16.35, 3.55, 4.45, 0, 0.1); glass(q, steel, 'gift', 10.65, 12.9, 0.3, 3.55, { unit: [10.65, 16.35], w: 0.06 }); glass(q, steel, 'gift', 12.9, 14.1, 0.02, 3.55, { door: true, unit: [10.65, 16.35] }); glass(q, steel, 'gift', 14.1, 16.35, 0.3, 3.55, { unit: [10.65, 16.35], w: 0.06 });
  for (const [a, b] of [[10.65, 12.9], [14.1, 16.35]]) q.box(steel, a, b, -1, 0.3, 0, 0.12);
  // gate: a dark passage under a carved arch, curls and a shield up to the balcony
  { const c = new Part(), m = STONE;
    c.flat('#25211e', -half, half, -1, spring, 0.03); c.arc('#25211e', 0, spring, 0, half, 0.02, 0.03, 0, Math.PI, 18);
    for (const s of [-1, 1]) { panel(c, 'sash#3a2e27', s * half * 0.5 - half * 0.42, s * half * 0.5 + half * 0.42, 0.1, 2.45, 0.03, 0.09, 0.05); c.box('sash#3a2e27', s * half * 0.5 - half * 0.42, s * half * 0.5 + half * 0.42, 0.1, 0.95, 0.03, 0.06); }
    c.box('sash#3a2e27', -half, half, spring - 0.06, spring + 0.08, 0.03, 0.12); for (const a of [0.55, 1.05, Math.PI / 2, 2.1, 2.6]) c.limb('sash#3a2e27', [0, spring, 0.06], [Math.cos(a) * half, spring + Math.sin(a) * half, 0.06], 0.025, 0.025, 4);
    c.arc(m, 0, spring, half, half + 0.2, 0, 0.24, 0, Math.PI, 22); c.arc(m, 0, spring, half + 0.2, half + 0.36, 0, 0.16, 0, Math.PI, 22); voussoirs(c, m, 0, spring, half + 0.37, half + 0.62, 6, 0, 0.09);
    for (const s of [-1, 1] as const) {
      c.box(m, Math.min(s * half, s * 1.72), Math.max(s * half, s * 1.72), -1, 0.6, 0, 0.3); c.box(m, Math.min(s * half, s * 1.48), Math.max(s * half, s * 1.48), 0.6, spring, 0, 0.22); c.box(m, Math.min(s * half, s * 1.56), Math.max(s * half, s * 1.56), spring - 0.16, spring, 0, 0.3);
      volute(c, m, s * 1.32, 4.36, 0.08, 0.3, s, 0.24, 1.8); c.detail(0.12, () => { leaf(c, m, [s * 0.42, 4.2], [s * 1.12, 4.52], 0.34, 0.1, 0.16, s * 0.14); leaf(c, m, [s * 1.5, 4.1], [s * 1.62, 3.45], 0.26, 0.08, 0.12, s * 0.08); festoon(c, m, s > 0 ? 0.45 : -1.25, s > 0 ? 1.25 : -0.45, 4.78, 0.1, 0.2, 0.07); });
    }
    c.run([[-1.75, 0], [1.75, 0]], [[0, 4.84], [0.18, 4.88], [0.3, 5.0], [0.34, 5.1], [0, 5.16]], m); shield(c, m, 0, 4.3, 0.2, 0.74, 0.95);
    q.add(c, g, 0, 0); }
  stall(q, 20.1, 22.75, { m: BLACKGREEN, kind: 'antiques', s: 'Christian Stadler', door: 21.9 });
  stall(q, 22.85, 25.8, { m: 'sash#1f1d1c', kind: 'fashion2', s: 'HANDSCHUH', second: 'Christl', ink: '#e6e0d0', door: 24.3 });
  stall(q, 25.9, 28.8, { m: 'sash#6e2422', kind: 'art', s: 'KUNST-STUBE', ink: '#e2d3ae', door: 27.35 });
  stall(q, 29.45, 33.3, { m: BLACKGREEN, kind: 'art', s: 'Galerie', door: 32.4 });
  stall(q, 33.6, 37.1, { m: BLACKGREEN, kind: 'antiques', s: 'CITY-ANTIK', door: 35.3 });
  stall(q, 37.3, 41.55, { m: 'sash#6a2a2d', kind: 'jewelry', door: 39.4 });
  p.add(q, x0, 0, 0);
}
/** Habsburgergasse, from the arched window to the jeweller under the oriel; the first six metres stand behind a tree in every photograph */
function attemsHabs(p: Part, { x0 }: { x0: number }): void {
  const q = new Part(), white = 'sash#dcdad3', L = 23.87;
  const holes: Win[] = [{ x: 10.6, w: 1.75, lo: 0.7, hi: 4.25 }, { x: 13.35, w: 1.5, lo: 0, hi: 3.9 }, { x: 16.8, w: 1.5, lo: 0, hi: 3.7 }, { x: 18.45, w: 1.35, lo: 0, hi: 3.6 }, { x: 21.45, w: 3.0, lo: 0, hi: 3.55 }];
  courses(q, 6.05, L - 0.01, holes); ledge(q, 0, L);
  glass(q, white, 'gift', 9.85, 11.35, 0.75, 3.95, { arch: 0.75, posts: [], bar: 3.15 }); q.arc(white, 10.6, 3.2, 0.68, 0.8, 0, 0.13, 0, Math.PI, 18); for (const x of [9.8, 11.28]) q.box(white, x, x + 0.12, 0.7, 3.2, 0, 0.13); q.box(white, 9.75, 11.45, 0.62, 0.75, 0, 0.18); q.box(white, 10.57, 10.63, 0.75, 3.95, 0.05, 0.1);
  glass(q, DARK, 'beauty', 12.65, 14.05, 0.1, 2.95, { door: true }); q.box(DARK, 12.65, 14.05, 2.95, 3.25, 0, 0.14); q.prism('sash#1d1b1b', [[12.65, 3.25], [14.05, 3.25], ...Array.from({ length: 13 }, (_, i): Pt2 => [13.35 + Math.cos((Math.PI * i) / 12) * 0.7, 3.25 + Math.sin((Math.PI * i) / 12) * 0.55])], 0, 0.16); letters(q, '#e4ddca', 'MARIA', 13.35, 3.45, 0.18, 0.16, 0.9);
  q.flat('#1c1a19', 16.1, 17.5, -1, 3.7, 0.02); panel(q, DARK, 16.1, 17.5, 0, 3.7, 0.02, 0.1, 0.1); for (const s of [-1, 1]) panel(q, DARK, 16.8 + s * 0.33 - 0.27, 16.8 + s * 0.33 + 0.27, 0.15, 2.7, 0.02, 0.08, 0.05); q.box(DARK, 16.1, 17.5, 2.78, 2.9, 0.02, 0.1);
  glass(q, DARK, 'jewelry', 17.8, 19.1, 0.12, 3.6, { w: 0.08 }); glass(q, DARK, 'jewelry', 19.98, 22.92, 0.12, 3.55, { posts: [21.0, 21.95], w: 0.09 }); for (const [a, b] of [[17.8, 19.1], [19.98, 22.92]]) q.box(DARK, a, b, -1, 0.12, 0, 0.12);
  letters(q, GILT, 'J·F·WRANA', 21.45, 4.05, 0.3, 0.05, 2.7, true);
  p.add(q, x0, 0, 0);
}

// ---------------------------------------------------------------- Hungarian house

const RED = 'sash#7b3a32', PALE = 'sash#dfe0dc', SERPENTINE = '#2c3a37', BOX = '#e6e4e0';
/** window in a broad flat frame of red paint */
function redWindow(q: Part, x: number, w: number, lo: number, hi: number, kind: Kind, door = false): void {
  q.box(RED, x - w / 2 - 0.2, x + w / 2 + 0.2, door ? -1 : lo - 0.18, hi + 0.2, 0, 0.045);
  glass(q, PALE, kind, x - w / 2, x + w / 2, door ? 0.02 : lo, hi, { door, bar: door ? undefined : lo + (hi - lo) * 0.62, posts: door || w < 1 ? [] : [x] });
}
/** plastered wall with a dark foot */
const foot = (q: Part, a: number, b: number): void => q.box('#8f938d', a, b, -1, 0.62, 0, 0.05);
/** Dorotheergasse, the last eight metres before the corner. x0: left end of the line */
function hungarianSide(p: Part, { x0 }: { x0: number }): void {
  const q = new Part(); foot(q, 18.05, 19.1); foot(q, 21.2, 22.95); foot(q, 25.05, 26.4);
  redWindow(q, 20.15, 1.5, 0.75, 3.3, 'cafe'); redWindow(q, 24.0, 1.5, 0.02, 3.3, 'cafe', true);
  q.box('glow#efeee6', 23.2, 24.8, 2.75, 3.3, 0, 0.2); letters(q, '#5d8a35', 'Cafe', 24.0, 3.02, 0.3, 0.2, 1);
  // case with the bill of fare
  panel(q, 'metal#8d918f', 21.4, 22.8, 1.05, 3.4, 0, 0.08, 0.1); q.box('#d8d3c4', 21.45, 22.75, 1.1, 3.35, 0, 0.05); q.detail(0.1, () => { ['#b5542e', '#6f7f3b', '#a9783c', '#8c3b2b'].forEach((m, i) => q.box(m, 21.75, 22.6, 2.75 - i * 0.44, 3.1 - i * 0.44, 0.05, 0.06)); });
  q.box('#1f5a3a', 25.25, 26.2, 2.72, 4.66, 0, 0.12); panel(q, '#cfd6cb', 25.25, 26.2, 2.72, 4.66, 0.12, 0.03, 0.01);
  for (const [s, y, h] of [["L'ASINO", 4.32, 0.17], ['CHE RIDE', 4.08, 0.17], ['EINGANG', 3.24, 0.12], ['25 Meter', 3.06, 0.1]] as const) letters(q, '#dfe6d8', s, 25.72, y, h, 0.13, 0.8);
  p.add(q.follow([[13.44, -0.206]], 26.4), x0, 0, 0);
}
/** the short stretch at the corner of the Augustinerstraße, 8.8 m */
function hungarianCorner(p: Part, { x0 }: { x0: number }): void {
  const q = new Part(); foot(q, 0, 1.85); foot(q, 3.15, 5.1); foot(q, 6.9, 8.8);
  redWindow(q, 2.5, 0.9, 0.75, 3.15, 'restaurant'); redWindow(q, 6.0, 1.3, 0.02, 2.95, 'restaurant', true);
  q.box('#1f5a3a', 5.2, 6.8, 3.2, 4.4, 0, 0.28); panel(q, '#cfd6cb', 5.2, 6.8, 3.2, 4.4, 0.28, 0.03, 0.01); letters(q, '#dfe6d8', "L'ASINO", 6, 4.0, 0.24, 0.285, 1.3); letters(q, '#dfe6d8', 'CHE RIDE', 6, 3.62, 0.24, 0.285, 1.3);
  p.add(q, x0, 0, 0);
}
/** Augustinerstraße: a red window, the gate (drawn apart), a shutter, a narrow green shop, and the souvenir shop in green serpentine with white cases */
function hungarianLong(p: Part, { x0 }: { x0: number }): void {
  const q = new Part(), wood = 'sash#6f4a30'; foot(q, 0, 2.5); redWindow(q, 3.15, 0.85, 0.75, 3.15, 'restaurant'); foot(q, 3.8, 4.15);
  // rolled steel before the shop next to the gate
  q.box(wood, 7.9, 10.75, 3.0, 3.6, 0, 0.2); for (const x of [7.9, 10.6]) q.box(wood, x, x + 0.15, -1, 4.7, 0, 0.18); q.flat('#6c5a48', 8.05, 10.6, -1, 3.0, 0.03); q.flat('#6c5a48', 8.05, 10.6, 3.6, 4.7, 0.03);
  q.detail(0.05, () => { for (let y = 0.05; y < 4.66; y += 0.11) if (y < 2.92 || y > 3.62) q.box('#7d6a56', 8.05, 10.6, y, y + 0.07, 0.03, 0.055); });
  // the narrow shop
  q.box(PALE, 10.8, 10.9, -1, 4.72, 0, 0.16); q.box(SERPENTINE, 10.9, 13.6, 3.35, 4.72, 0, 0.14);
  glass(q, BLACKGREEN, 'books', 10.95, 11.75, 0.6, 3.35, { unit: [10.95, 13.55] }); glass(q, BLACKGREEN, 'books', 11.75, 12.7, 0.02, 3.35, { door: true, unit: [10.95, 13.55] }); glass(q, BLACKGREEN, 'books', 12.7, 13.55, 0.6, 3.35, { unit: [10.95, 13.55] }); for (const [a, b] of [[10.95, 11.75], [12.7, 13.55]]) q.box(BLACKGREEN, a, b, -1, 0.6, 0, 0.13);
  { const c = new Part(); c.lathe('#e8e6de', [[0.42, 0], [0.42, 0.05], [0, 0.06]], 0, 0, 20); const t = new Part(); for (let i = 0; i < c.pos.length; i += 9) t.tri(c.tint[i / 9], ...([0, 3, 6].map((k): V3 => [c.pos[i + k], c.pos[i + k + 2] * -0.55, c.pos[i + k + 1]]) as [V3, V3, V3])); q.add(t, 12.2, 3.62, 0.14); }
  // the souvenir shop: slabs of stone, white cases with a board over each pane
  const cases: Array<[number, number, string?, string?]> = [[14.3, 16.95, 'Austria Corner'], [17.15, 17.75], [18.1, 20.3, 'GESCHENKARTIKEL', 'GIFTS - DVD - CD'], [20.5, 21.0], [23.85, 24.6], [24.9, 26.85, 'SOUVENIRS', 'GIFTS - DVD - CD'], [27.1, 27.9], [28.1, 29.65, 'Austria Corner'], [29.8, 30.5]], dark: Pt2[] = [];
  let x = 13.65; for (const [a, b] of [...cases, [21.1, 23.7] as [number, number]].sort((u, v) => u[0] - v[0])) { dark.push([x, a]); x = b; } dark.push([x, 30.69]);
  for (const [a, b] of dark) if (b > a) q.box(SERPENTINE, a, b, -1, 3.62, 0, 0.1);
  for (const [a, b] of cases) q.box(SERPENTINE, a, b, -1, 0.42, 0, 0.1);
  q.box(SERPENTINE, 13.65, 30.69, 3.62, 4.62, 0, 0.1); q.box('metal#9a9f9d', 13.6, 30.69, 4.6, 4.74, 0, 0.3);
  for (const [a, b, s, t] of cases) {
    q.shop('gift', a, b, 0.42, 2.82, 0.05, { frame: BOX, unit: [14, 30.5] }); panel(q, BOX, a, b, 0.42, 3.62, 0.05, 0.075, 0.09); q.box(BOX, a, b, 2.82, 3.6, 0, 0.09);
    const ink = '#a2323a', c = (a + b) / 2, w = b - a - 0.3; if (s) letters(q, ink, s, c, t ? 3.36 : 3.24, t ? 0.19 : 0.3, 0.09, w); if (t) letters(q, ink, t, c, 3.05, 0.15, 0.09, w);
  }
  // the entrance stands forward in a frame of brown wood
  panel(q, wood, 21.1, 23.7, -1, 3.9, 0, 0.24, 0.42); q.box(BOX, 21.34, 23.46, 2.9, 3.66, 0, 0.3); letters(q, '#a2323a', 'Austria Corner', 22.4, 3.28, 0.3, 0.3, 1.8); q.shop('gift', 21.34, 23.46, 0.02, 2.9, 0.05, { frame: 'metal#8a8d8c', door: true, unit: [14, 30.5] });
  p.add(q, x0, 0, 0);
}
/** oval sign with the bust of the composer, seen from both sides, on two arms; x0: its place along the wall */
function mozart(p: Part, { x0, y }: { x0: number; y: number }): void {
  const q = new Part(), c = 0.78;
  for (const s of [1, -1]) {
    const t = new Part(), oval = (m: Mat, r: number, x: number, v: number, k: number, z: number): void => t.curve(() => { for (let i = 0; i < 24; i++) { const at = (j: number): V3 => [x + Math.cos((j * Math.PI) / 12) * r, v + Math.sin((j * Math.PI) / 12) * r * k, z]; t.tri(m, [x, v, z], at(i), at(i + 1)); } });
    oval('#241d1b', 0.56, 0, 0, 1.28, 0.1); oval('#3d2f22', 0.5, 0, 0, 1.3, 0.106);
    t.detail(0.12, () => { oval('#a72c2b', 0.33, 0, -0.42, 0.55, 0.11); oval('#e9e4da', 0.1, 0.02, -0.24, 1.1, 0.114); oval('#e4e0d8', 0.23, -0.03, 0.16, 1.2, 0.112); oval('#d9ab8c', 0.155, 0.03, 0.08, 1.35, 0.118); });
    for (let i = 0; i < 24; i++) { const at = (j: number, z: number): V3 => [Math.cos((j * Math.PI) / 12) * 0.56, Math.sin((j * Math.PI) / 12) * 0.56 * 1.28, z]; t.quad('#241d1b', at(i, 0), at(i + 1, 0), at(i + 1, 0.1), at(i, 0.1)); }
    q.add(t, 0, 0, c, (s * Math.PI) / 2);
  }
  for (const v of [-0.35, 0.35]) q.limb('iron#3a3a38', [0, v, 0], [0, v, c - 0.45], 0.025, 0.025, 5);
  p.add(q, x0, y, 0);
}

export const ground: Pieces = {
  josefsplatzHofBraeuner: hofFront(12.58, [{ a: 0, b: M0, ...CAFE, s: ['CAFE', 'BRÄUNERHOF'], door: 'right' }, { a: M0, b: M0 * 2, kind: 'cafe', board: NAVY }, { a: M0 * 2, b: 12.58, kind: 'art', board: SOOT, s: ['GALERIE KOVACEK & ZETTER'], ink: '#d8d6cf' }]),
  josefsplatzHofCorner: hofFront(1.8, [{ a: 0, b: 1.8, kind: 'cafe', board: BOARD }], [], 0.13),
  josefsplatzHofLong: hofFront(44.07, [
    bay4(0, { ...CAFE, s: ['CAFÉ BRÄUNERHOF'] }), bay4(1, CAFE), bay4(2, { ...CAFE, door: 'mid' }), bay4(3, CAFE), bay4(4, { kind: 'restaurant', board: SOOT, door: 'left' }), bay4(5, { kind: 'gift', board: 'sash#6d3b30', door: 'right' }),
    bay4(6, { kind: 'home', board: SOOT, door: 'mid' }), bay4(7, { kind: 'fashion2', board: WINE, door: 'right' }), bay4(8, { kind: 'antiques', board: WINE, door: 'left' }), bay4(9, { kind: 'antiques', board: SOOT, s: ['KUNST ANTIQUITÄTEN'], ink: '#d9d6cc', door: 'mid' }),
    { a: 10 * M4, b: 10.52 * M4, kind: 'jewelry', board: WINE, s: ['FINE JEWELS &', "OBJETS D'ART"], ink: '#d8b98a' }, { a: 10.52 * M4, b: 11 * M4, kind: 'art', board: BOARD, s: ['GEMÄLDE'], fence: true }, bay4(11, { kind: 'antiques', board: BOARD, s: ['ANTIQUITÄTEN'], fence: true }),
  ], BENT),
  josefsplatzHofDorothea: hofFront(19.27, [
    { a: 0, b: 3.85, kind: 'art', board: BOARD, s: ['KUNSTHANDLUNG'], fence: true }, { a: 3.85, b: 5.7, kind: 'hotel', board: SOOT, door: 'mid', frame: SOOT }, { a: 5.7, b: 7.7, kind: 'home', board: SOOT, frame: SOOT }, { a: 7.7, b: 9.8, kind: 'home', board: SOOT, door: 'left', frame: SOOT },
    { a: 9.8, b: 13.2, kind: 'antiques', board: SOOT, s: ['STIL & ANTIK'], ink: '#d9d6cc', door: 'right', frame: SOOT }, { a: 13.2, b: 15.9, kind: 'bar', board: SOOT, s: ["NIGHTFLY'S"], ink: '#d9d6cc', door: 'mid', frame: SOOT }, { a: 15.9, b: 19.27, kind: 'jewelry', board: SOOT, s: ['WIENER VINTAGE'], ink: '#d9d6cc', door: 'left', frame: SOOT },
  ]),
  josefsplatzHofCity: cityGalerie, josefsplatzHofGlassEnd: glassEnd,
  josefsplatzHofTurn1: turn(0.8), josefsplatzHofTurn3: turn(1.13), josefsplatzHofTurn5: turn(1.27), josefsplatzHofTurn7: turn(1.0),
  josefsplatzAttemsLong: attemsLong, josefsplatzAttemsHabs: attemsHabs,
  josefsplatzHungarianSide: hungarianSide, josefsplatzHungarianCorner: hungarianCorner, josefsplatzHungarianLong: hungarianLong, josefsplatzMozart: mozart,
};

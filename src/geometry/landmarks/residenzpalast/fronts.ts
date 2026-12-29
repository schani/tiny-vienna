import type { Pt2 } from '../../../types';
import { Part, type Win } from '../../heroes/iconicKit';
import { bevel, stamp } from '../palais-ephrussi/kit';
import { diamond, walk } from '../sonder/kit';

/** Fronts of the Residenzpalast: three glazed storeys below, three storeys in glazed tiles above, set 35 cm back. */
export const C = {
  black: 'sky#16151a', ink: '#1b1a1e', bronze: '#4b3a2e', gold: 'metal#d9ae3c', pale: '#cfc6b4', granite: '#94614a', brown: '#5c463c', brownDark: '#46352d',
  tile: 'rub#a79a90', grid: '#6b6873', light: 'rub#c3b3a0', dark: 'rub#7c6e66', frame: '#ebe9e3', iron: '#2f3036', soffit: '#4a4550', wood: '#a98c72',
} as const;
export const GLASS = '#40504f';
/** storeys: gold band over the shops, both glazed floors, gold band and ledge under the balcony, windows of the tiled floors, frieze and eaves */
export const Y = { band: 6.02, f1: [6.15, 8.95], f2: [9.9, 12.3], band2: 12.42, ledge: 13.45, floor: 13.6, rows: [[14.0, 16.45], [17.85, 20.35], [21.75, 24.25]], frieze: 24.42, eaves: 25.15, top: 26.41 } as const;
export const BACK = 0.35;

/** row of gilt studs in a dark strip, lying from x0 to x1 */
export function studs(p: Part, x0: number, x1: number, y: number, z = 0): void {
  p.box(C.ink, x0, x1, y - 0.09, y + 0.09, z, z + 0.05);
  const n = Math.max(1, Math.round((x1 - x0) / 0.3));
  p.detail(0.1, () => { for (let i = 0; i < n; i++) { const x = x0 + ((i + 0.5) * (x1 - x0)) / n; p.box(i % 2 ? C.pale : C.gold, x - (i % 2 ? 0.075 : 0.055), x + (i % 2 ? 0.075 : 0.055), y - (i % 2 ? 0.03 : 0.055), y + (i % 2 ? 0.03 : 0.055), z + 0.05, z + 0.085); } });
}
/** the same standing */
export function studsUp(p: Part, x: number, y0: number, y1: number, z = 0, w = 0.09): void {
  stamp(p, `studs${(y1 - y0).toFixed(2)}${w}`, x, y0, z, (q) => {
    const h = y1 - y0;
    q.box(C.ink, -w, w, 0, h, 0, 0.05);
    const n = Math.max(1, Math.round(h / 0.3));
    q.detail(0.1, () => { for (let i = 0; i < n; i++) { const y = ((i + 0.5) * h) / n; const [a, b] = i % 2 ? [0.03, 0.075] : [0.055, 0.055]; q.box(i % 2 ? C.pale : C.gold, -a, a, y - b, y + b, 0.05, 0.085); } });
  });
}

/** glazing of one bay: a wide light between two narrow ones, each with its transom */
function lights(p: Part, a: number, b: number, lo: number, hi: number, z: number): void {
  const w = b - a;
  const cuts = [a, a + w * 0.29, a + w * 0.75, b];
  for (let i = 0; i < 3; i++) p.pane({ x: (cuts[i] + cuts[i + 1]) / 2, w: cuts[i + 1] - cuts[i], lo, hi }, z, C.bronze, 1, 0, 0.06, GLASS);
  for (const c of [cuts[1], cuts[2]]) p.box(C.bronze, c - 0.06, c + 0.06, lo, hi, z, z + 0.12);
  p.box(C.bronze, a, b, lo - 0.06, lo + 0.05, z, z + 0.14);
}

export interface Glazed { x0: number; x1: number; marks: number[]; shops: Array<'glass' | 'stone' | 'none'>; edge?: boolean }
/** the three lower storeys between granite piers */
export function lower(p: Part, { x0, x1, marks, shops }: Glazed): void {
  // narrow fields beyond the outer strips
  for (const [a, b] of [[x0, marks[0]], [marks[marks.length - 1], x1]]) if (b - a > 0.02) p.box(C.ink, a, b, -0.6, Y.band2 + 0.1, -0.3, 0);
  p.box(C.black, x0, x1, 4.75, Y.band - 0.09, -0.3, 0);
  p.box(C.black, x0, x1, Y.f1[1], Y.f2[0], -0.3, 0);
  p.box(C.black, x0, x1, Y.band2 + 0.09, Y.ledge, -0.3, 0);
  p.box(C.ink, x0, x1, Y.band - 0.09, Y.band + 0.13, -0.3, 0);
  p.box(C.ink, x0, x1, Y.f2[1], Y.band2 + 0.1, -0.3, 0);
  studs(p, x0, x1, Y.band);
  studs(p, x0, x1, Y.band2);
  marks.forEach((m, i) => {
    studsUp(p, m, Y.band + 0.09, Y.band2 - 0.09);
    if (!i) return;
    const a = marks[i - 1] + 0.09;
    const b = m - 0.09;
    lights(p, a, b, Y.f1[0], Y.f1[1], -0.14);
    lights(p, a, b, Y.f2[0], Y.f2[1], -0.14);
    const kind = shops[i - 1];
    if (kind === 'glass') {
      p.box(C.ink, a - 0.1, b + 0.1, -0.6, 0.55, -0.3, 0.02);
      const c = (a + b) / 2;
      for (const [u, v] of [[a - 0.09, c], [c, b + 0.09]]) p.pane({ x: (u + v) / 2, w: v - u, lo: 0.55, hi: 4.75 }, -0.12, C.bronze, 1, 1, 0.05, '#5b6a66');
      p.box(C.bronze, c - 0.05, c + 0.05, 0.55, 4.75, -0.12, 0.0);
    } else if (kind === 'stone') {
      const w: Win = { x: (a + b) / 2, w: 1.75, lo: 0.75, hi: 4.35 };
      p.wall(C.brown, a - 0.09, b + 0.09, -0.6, 4.75, [w], 0.05, 0.35);
      p.box(C.brownDark, a - 0.09, b + 0.09, -0.6, 0.55, 0.05, 0.14);
      p.pane(w, -0.3, C.bronze, 1, 1, 0.07, '#4b5552');
      p.detail(0.12, () => { for (let k = 0; k < 14; k++) p.box(C.bronze, w.x - 0.8 + k * 0.123, w.x - 0.75 + k * 0.123, 3.45, 4.3, -0.26, -0.2); });
      for (const e of [a + 0.28, b - 0.28]) p.box(C.brown, e - 0.24, e + 0.24, 0.55, 4.75, 0.05, 0.13);
      studsUp(p, m, 0.6, 4.7, 0.05);
    }
  });
}
/** ledge over the shops with its gilt band and the iron rail of the walk behind it; `path` is the lower front line */
export function ledge(p: Part, path: Pt2[]): void {
  p.run(path, [[0, Y.ledge - 0.04], [0.16, Y.ledge], [0.16, Y.ledge + 0.12], [0.24, Y.ledge + 0.16], [0.24, Y.floor + 0.05], [-BACK - 0.02, Y.floor + 0.07]], C.soffit);
  walk(p, path, 0.6, 'ledge studs', (q) => q.detail(0.1, () => { q.box(C.gold, -0.06, 0.06, -0.045, 0.045, 0, 0.035); q.box(C.pale, 0.21, 0.39, -0.025, 0.025, 0, 0.03); }), Y.ledge + 0.06, 0.16);
}
/** granite pier with its round head over the ledge */
export function pier(p: Part, x0: number, x1: number, z0 = -0.3, d = 0.3, m: string = C.granite, top = 14.45): void {
  const r = (x1 - x0) / 2;
  const n = 6;
  for (let i = 0; i < n; i++) p.box(m, x0, x1, (i ? 0.2 + (i * (top - r - 0.2)) / n : -0.6) + 0.008, 0.2 + ((i + 1) * (top - r - 0.2)) / n - 0.008, z0, d, true, 0.97 + (i % 3) * 0.025);
  p.box('#8d4f2f', x0 + 0.01, x1 - 0.01, -0.6, top - r, z0 + 0.01, d - 0.01);
  p.arc(m, x0 + r, top - r, 0, r, z0, d, 0, Math.PI, 14);
  p.arc(m, x0 + r, top - r, 0, r, z0 - 0.001, z0, 0, Math.PI, 14);
}

/** gilt flower in a dark diamond */
const flower = (p: Part, x: number, y: number, s: number): void => stamp(p, `flower${s}`, x, y, 0, (q) => q.detail(0.12, () => {
  diamond(q, C.gold, 0, 0, 0.74 * s, 0.84 * s, 0.02);
  diamond(q, C.dark, 0, 0, 0.42 * s, 0.48 * s, 0.026);
  for (const [u, v] of [[0, 0], [0.17, 0], [-0.17, 0], [0, 0.2], [0, -0.2]]) { const e = 0.05 * s; bevel(q, C.gold, [[u * s - e, v * s - e], [u * s + e, v * s - e], [u * s + e, v * s + e], [u * s - e, v * s + e]], 0.026, 0.03, 0.02); }
}));
/** panel of tiles between two windows: diamonds over two storeys, a gilt flower, upright ribs below */
export function strip(p: Part, x: number, w: number, dark: boolean, small = false): void {
  const [y0, y1] = [17.8, 24.4];
  const n = small ? 13 : 7;
  const h = (y1 - y0) / n;
  p.flat(dark ? C.light : C.tile, x - w / 2, x + w / 2, y0, y1, 0.012);
  for (let i = 0; i < n; i++) {
    diamond(p, dark ? C.dark : C.light, x, y0 + (i + 0.5) * h, Math.min(w * 0.94, h), h, 0.02);
    if (i) p.detail(0.06, () => p.box(C.grid, x - 0.03, x + 0.03, y0 + i * h - 0.03, y0 + i * h + 0.03, 0.02, 0.035));
  }
  flower(p, x, 17.1, small ? 0.55 : 1);
  if (small) for (const d of [-0.22, 0.22]) p.detail(0.06, () => diamond(p, C.gold, x, 17.1 + d * 1.35, 0.12, 0.12, 0.022));
  const ribs = Math.max(2, Math.round(w / 0.21));
  for (let i = 0; i < ribs; i++) { const c = x - w / 2 + ((i + 0.5) * w) / ribs; p.box(i % 2 ? C.dark : C.grid, c - 0.055, c + 0.055, Y.floor, 16.45, 0, 0.05); }
}
/** dark lines of tiles that frame panels and windows */
const line = (p: Part, x0: number, x1: number, y0: number, y1: number): void => p.box(C.grid, x0, x1, y0, y1, 0, 0.04);

/** the tiled storeys: strips at `at`, a window between each two; drawn on z = 0 */
export function upper(p: Part, x0: number, x1: number, at: number[], w = 1.05, win = 1.76): void {
  const wins: Win[] = at.slice(1).flatMap((b, i) => Y.rows.map(([lo, hi]) => ({ x: (at[i] + b) / 2, w: win, lo, hi })));
  Y.rows.forEach((r, i) => p.wall(C.tile, x0, x1, i ? Y.rows[i - 1][1] + 0.7 : Y.floor - 0.1, i < 2 ? r[1] + 0.7 : Y.eaves + 0.2, wins.filter((o) => o.lo === r[0]), 0, 0.16));
  for (const o of wins) {
    p.pane(o, -0.15, C.frame, 2, 0, 0.085, '#48586a');
    p.box(C.frame, o.x - o.w / 2, o.x + o.w / 2, o.lo - 0.04, o.lo + 0.03, -0.15, 0.05);
  }
  at.forEach((x, i) => {
    strip(p, x, w, i % 2 === 1);
    for (const s of [-1, 1]) { const c = x + s * (w / 2 + 0.1); if (c > x0 && c < x1) line(p, c - 0.1, c + 0.1, Y.floor, Y.frieze + 0.05); }
  });
  for (const y of [16.55, 17.7, 20.45, 21.62, 24.35]) {
    let a = x0;
    for (const o of [...at.slice(1).map((b, i) => (at[i] + b) / 2), null]) { const e = o === null ? x1 : o; if (y === 16.55 || y === 17.7 || y === 24.35) { line(p, a, e, y - 0.07, y + 0.07); a = e; } else if (o !== null) line(p, o - win / 2 - 0.1, o + win / 2 + 0.1, y - 0.07, y + 0.07); }
  }
}

/** frieze with dark blocks, open eaves on timber beams, dark moulded edge; `path` is the line of the tiled walls */
export function eaves(p: Part, path: Pt2[]): void {
  p.run(path, [[0, Y.frieze], [0.03, Y.frieze + 0.02], [0.03, Y.eaves + 0.1]], C.grid);
  walk(p, path, 0.62, 'frieze', (q) => { q.box(C.light, -0.13, 0.13, 0.12, 0.62, 0.03, 0.07); }, Y.frieze);
  const out = 1.42;
  p.run(path, [[0, Y.eaves + 0.14], [out, Y.eaves + 0.3]], C.wood);
  walk(p, path, 0.74, 'beam', (q) => q.box(C.soffit, -0.11, 0.11, 0, 0.22, 0, 1.3), Y.eaves + 0.02);
  p.run(path, [[1.24, Y.eaves + 0.05], [out - 0.05, Y.eaves + 0.05], [out, Y.eaves + 0.14], [out, Y.eaves + 0.42], [out + 0.1, Y.eaves + 0.5], [out + 0.1, Y.eaves + 0.72], [out + 0.2, Y.eaves + 0.82], [out + 0.2, Y.top - 0.1], [out + 0.08, Y.top - 0.02], [0.2, Y.top + 0.02]], C.soffit);
  p.run(path, [[1.24, Y.eaves + 0.28], [1.24, Y.eaves + 0.05]], C.soffit);
}


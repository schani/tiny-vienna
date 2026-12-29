import type { Pt2 } from '../../../types';
import { Part, type Mat, type Win } from '../../heroes/iconicKit';
import { rosette } from '../../heroes/ringOrnament';
import { gate } from '../arkaden/block';
import { stamp } from '../palais-ephrussi/kit';
import { courses, DARK, PALE, pierced, rays, SMOOTH, split, TRIM, type Ogive } from './stone';

/** Windows and storeys of the Planungshaus, on the plane z = 0 of a front. Heights fitted to "Felderstraße 04" with the eaves of the city's building model. */
export const BRICK = '#9c8d75';
const JOINT = '#76684f';
export const WOOD = '#a06d35';
const GLASS = '#48565c';
export const COPPER = '#6d9c80';

/** pair of casements with a post between and a transom, frame of oiled oak */
export const casement = (p: Part, x: number, w: number, lo: number, hi: number, z = -0.26, arch = false): void => { p.pane({ x, w, lo, hi, arch }, z, WOOD, 2, 0, 0.085, GLASS); p.detail(0.1, () => { const t = arch ? hi - w / 2 : hi; p.box(WOOD, x - 0.07, x + 0.07, lo, t, z, z + 0.1); if (!arch) p.box(WOOD, x - w / 2, x + w / 2, lo + (hi - lo) * 0.66, lo + (hi - lo) * 0.72, z, z + 0.11); for (const s of [-1, 1]) p.box(WOOD, x + s * w * 0.25 - 0.016, x + s * w * 0.25 + 0.016, lo + (hi - lo) * 0.7, t, z, z + 0.05); }); };

/** wall of small brown bricks: every second bed joint is drawn */
export function bricks(p: Part, x0: number, x1: number, y0: number, y1: number, wins: Win[], depth = 0.3): void {
  p.wall(BRICK, x0, x1, y0, y1, wins, 0, depth);
  p.detail(0.02, () => { for (let y = y0 + 0.08; y < y1; y += 0.165) { let x = x0; for (const w of wins.filter((o) => o.lo < y && o.hi > y).sort((a, b) => a.x - b.x)) { p.flat(JOINT, x, w.x - w.w / 2, y, y + 0.014, 0.004); x = w.x + w.w / 2; } p.flat(JOINT, x, x1, y, y + 0.014, 0.004); } });
}

/** sunk stone panel between two windows: rings in a lozenge on the pavilions, a cut lozenge with a small flower elsewhere */
export const panel = (p: Part, x: number, w: number, y0: number, y1: number, rose: boolean, z = -0.1): void => stamp(p, `panel${w}${y1 - y0}${rose}`, x, (y0 + y1) / 2, z, (q) => {
  const [a, h] = [w / 2, (y1 - y0) / 2];
  const m = '#857b6b';
  q.box(m, -a, a, -h, h, -0.16, 0);
  for (const s of [-1, 1]) { q.box(TRIM, s * (a - 0.045) - 0.045, s * (a - 0.045) + 0.045, -h, h, 0, 0.05); q.box(TRIM, -a, a, s * (h - 0.045) - 0.045, s * (h - 0.045) + 0.045, 0, 0.05); }
  const rim = (r: number, t: number, d: number, b: Mat) => { const [u, v] = [r * a, r * h]; const o: Pt2[] = [[-u, 0], [0, -v], [u, 0], [0, v]]; o.forEach((c, i) => { const n = o[(i + 1) % 4]; const k = 1 - t / r; q.prism(b, [c, n, [n[0] * k, n[1] * k], [c[0] * k, c[1] * k]], 0, d); }); };
  q.detail(0.08, () => {
    if (rose) { rim(0.8, 0.09, 0.06, TRIM); q.lathe(TRIM, [[0, 0]], 0, 0, 3); for (const [r0, r1, d] of [[0.36, 0.44, 0.1], [0.2, 0.28, 0.14], [0, 0.12, 0.2]]) q.arc(TRIM, 0, 0, r0 * h * 1.05, r1 * h * 1.05, 0, d, 0, Math.PI * 2, 16); for (const s of [-1, 1]) { q.ball(TRIM, [0, s * h * 0.62, 0.02], [0.07, 0.1, 0.06], 6); q.ball(TRIM, [s * a * 0.62, 0, 0.02], [0.1, 0.07, 0.06], 6); } }
    else { rim(0.86, 0.06, 0.05, TRIM); rim(0.66, 0.05, 0.035, TRIM); rosette(q, TRIM, 0, 0, 0.0, 0.15); }
  });
});

/** three (or n) small pointed lights on white colonnettes under a waving hood of bricks */
export function lights(p: Part, x: number, n: number): void {
  stamp(p, `lights${n}`, x, 0, 0, (q) => {
    const step = 0.7;
    for (let i = 0; i < n; i++) {
      const c = (i - (n - 1) / 2) * step;
      q.pane({ x: c, w: 0.62, lo: 27.1, hi: 29.75 }, -0.3, WOOD, 1, 0, 0.06, GLASS);
      if (i) { const e = c - step / 2; q.box('#b8ae9c', e - 0.1, e + 0.1, 27.05, 27.2, -0.24, 0.0); q.limb('#d9d5cb', [e, 27.2, -0.11], [e, 28.72, -0.11], 0.075, 0.07, 9); q.quad('#a89d89', [e - 0.07, 28.72, -0.02], [e + 0.07, 28.72, -0.02], [e + 0.12, 29.0, 0.01], [e - 0.12, 29.0, 0.01]); q.box('#a89d89', e - 0.12, e + 0.12, 28.7, 29.02, -0.24, -0.02); q.detail(0.06, () => { for (const s of [-1, 1]) q.arc('#b8ae9c', e + s * 0.07, 28.9, 0, 0.055, -0.02, 0.03, 0, Math.PI * 2, 7); }); }
      // hood follows the point
      const o: Ogive = { x: c, r: 0.36, s: 29.0, h: 0.92 };
      const l = lineOf(o); q.detail(0.08, () => { for (let k = 0; k + 1 < l.length; k++) q.limb('#a08d73', [...l[k], 0.02], [...l[k + 1], 0.02], 0.045, 0.045, 5); });
    }
    for (const s of [-1, 1]) q.ball('#a08d73', [s * ((n - 1) / 2 * step + 0.36), 28.97, 0.02], 0.07, 6);
    q.box(TRIM, -(n * step) / 2 - 0.1, (n * step) / 2 + 0.1, 26.98, 27.1, -0.2, 0.08);
  });
}
const lineOf = (o: Ogive): Pt2[] => { const n = 5; const c = (o.h * o.h - o.r * o.r) / (2 * o.r); const e = Math.acos(c / (o.r + c)); const l = Array.from({ length: n + 1 }, (_, i): Pt2 => { const a = Math.PI - (e * i) / n; return [o.x + c + Math.cos(a) * (o.r + c), o.s + Math.sin(a) * (o.r + c)]; }); return [...l, ...l.slice(0, -1).reverse().map(([x, y]): Pt2 => [2 * o.x - x, y])]; };
export const triple = (x: number, n: number): Ogive[] => Array.from({ length: n }, (_, i) => ({ x: x + (i - (n - 1) / 2) * 0.7, r: 0.28, s: 29.0, h: 0.74 }));

/** carved disc below the eaves of the pavilions */
const disc = (p: Part, x: number): void => stamp(p, 'disc', x, 30.35, 0, (q) => q.detail(0.1, () => { q.arc(TRIM, 0, 0, 0.3, 0.4, 0, 0.12, 0, Math.PI * 2, 18); q.arc('#7d7363', 0, 0, 0, 0.3, 0, 0.03, 0, Math.PI * 2, 14); q.arc(TRIM, 0.04, 0.04, 0.12, 0.2, 0, 0.1, 0.6, 5.2, 10); q.ball(TRIM, [0.05, 0.05, 0.04], [0.1, 0.1, 0.08], 7); for (const a of [0.8, 2.3, 4.2]) q.ball(TRIM, [Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0.03], [0.08, 0.06, 0.06], 6); }));

/** all from the cornice over the ground arches to the eaves; a pavilion has split stones below and rings in its panels */
export function storeys(p: Part, l: number, xs: number[], o: { rough: boolean; w?: number; n?: number; worn?: number[] }): void {
  const { rough, w = 1.75, n = 3, worn = [0, l] } = o;
  const s: Win[] = xs.map((x) => ({ x, w, lo: 12.25, hi: 15.3 }));
  p.wall(rough ? DARK : SMOOTH, 0, l, 11.2, 16.1, s, 0, 0.34);
  if (rough) courses(p, 0.02, l - 0.02, 12.15, 15.68, { wins: s.map((v) => ({ ...v, w: v.w + 0.5, lo: 12, hi: 15.75 })), worn, h: 0.44 });
  else p.detail(0.02, () => { for (let y = 12.6; y < 16; y += 0.55) { let x = 0; for (const v of s.filter((q) => q.hi > y)) { p.flat('#5f574b', x, v.x - v.w / 2, y, y + 0.016, 0.004); x = v.x + v.w / 2; } p.flat('#5f574b', x, l, y, y + 0.016, 0.004); } });
  for (const x of xs) {
    casement(p, x, w, 12.25, 15.3);
    if (rough) for (const t of [-1, 1]) p.box(TRIM, x + t * (w / 2 + 0.12) - 0.12, x + t * (w / 2 + 0.12) + 0.12, 12.1, 15.3, 0, 0.05);
    // lintel of three stones
    const h = w / 2 + (rough ? 0.24 : 0.18); p.prism(TRIM, [[x - h, 15.3], [x + h, 15.3], [x + h + 0.12, 15.78], [x - h - 0.12, 15.78]], 0, 0.1); p.box(TRIM, x - 0.2, x + 0.2, 15.3, 15.86, 0, 0.14);
  }
  // two storeys of brick, window over window with a carved panel between
  bricks(p, 0, l, 16.4, 25.4, xs.flatMap((x) => [{ x, w, lo: 17.45, hi: 25.0 }]), 0.26);
  for (const x of xs) {
    p.box(BRICK, x - w / 2, x + w / 2, 20.2, 22.2, -0.4, -0.12); casement(p, x, w, 17.5, 20.25); casement(p, x, w, 22.15, 24.95); p.flat(BRICK, x - w / 2, x + w / 2, 24.9, 25.1, -0.1);
    p.box(TRIM, x - w / 2, x + w / 2, 20.25, 20.42, -0.3, -0.02); p.box(TRIM, x - w / 2 - 0.04, x + w / 2 + 0.04, 22.0, 22.16, -0.3, 0.06);
    panel(p, x, w, 20.42, 22.0, rough);
  }
  // small lights under the eaves
  const t = xs.flatMap((x) => triple(x, n));
  pierced(p, BRICK, 0, l, 27.0, 31.2, t, 0, 0.28);
  p.flat(BRICK, 0, l, 26.4, 27.02, 0);
  p.detail(0.02, () => { for (let y = 27.1; y < 31; y += 0.165) { const list = y < 29.7 ? xs.map((x): Pt2 => [x - n * 0.35 - 0.04, x + n * 0.35 + 0.04]) : []; let x = 0; for (const [a, b] of list) { p.flat(JOINT, x, a, y, y + 0.014, 0.004); x = b; } p.flat(JOINT, x, l, y, y + 0.014, 0.004); } });
  for (const x of xs) lights(p, x, n);
  if (rough) { const d = xs.length > 1 ? xs[1] - xs[0] : 0; for (const x of [xs[0] - d / 2 - 0.15, ...xs.slice(0, -1).map((v) => v + d / 2), xs[xs.length - 1] + d / 2 + 0.15]) if (d && x > 0.45 && x < l - 0.45) disc(p, x); }
}

/** dark glazed panel window under a pointed head: three lights above, two windows or a glazed entrance below */
export function great(p: Part, x: number, door: boolean): Ogive {
  const o: Ogive = { x, r: 1.85, s: 6.95, h: 2.75 };
  const z = -0.42;
  p.box(DARK, x - o.r, x + o.r, door ? 5.25 : 2.0, 7.1, z - 0.1, z + 0.02);
  // glass follows the head
  const n = 8; const at = (i: number): Pt2 => { const y = 7.1 + ((o.h - 0.17) * i) / n; return [half(o, y), y]; };
  for (let i = 0; i < n; i++) { const [[a, y0], [b, y1]] = [at(i), at(i + 1)]; p.quad(`warm${GLASS}`, [x - a, y0, z], [x + a, y0, z], [x + b, y1, z], [x - b, y1, z]); }
  p.detail(0.09, () => {
    const l = lineOf({ ...o, r: o.r - 0.05, h: o.h - 0.05 }); for (let i = 0; i + 1 < l.length; i++) p.limb(WOOD, [...l[i], z + 0.03], [...l[i + 1], z + 0.03], 0.07, 0.07, 5);
    for (const u of [-0.62, 0.62]) p.box(WOOD, x + u - 0.07, x + u + 0.07, 7.1, 7 + o.h * 0.86, z, z + 0.12);
    for (const u of [-1.2, -0.3, 0.3, 1.2]) p.box(WOOD, x + u - 0.025, x + u + 0.025, 7.1, u > -1 && u < 1 ? 9.4 : 8.45, z, z + 0.07);
    for (const [y, t] of [[7.14, 0.08], [8.3, 0.08]]) p.box(WOOD, x - half(o, y), x + half(o, y), y - t, y + t, z, z + 0.11);
  });
  p.box(TRIM, x - o.r, x + o.r, 6.86, 7.02, z, -0.08);
  if (door) {
    for (const s of [-1, 1]) { p.pane({ x: x + s * 1.18, w: 1.25, lo: 0.2, hi: 5.2 }, z - 0.04, 'metal#8c9497', 1, 3, 0.06, '#5d7272'); }
    p.box(PALE, x - 0.52, x + 0.52, 0.1, 5.3, z - 0.1, z + 0.18); p.box(TRIM, x - o.r, x + o.r, 5.2, 5.36, z, z + 0.24); p.detail(0.05, () => { for (const e of [-1, 1]) { p.box(TRIM, x + e * 1.7 - 0.05, x + e * 1.7 + 0.05, 5.5, 6.7, z + 0.02, z + 0.06); p.box(TRIM, x - 1.75, x + 1.75, 6.1 + e * 0.6 - 0.05, 6.1 + e * 0.6 + 0.05, z + 0.02, z + 0.06); } });
  } else {
    for (const s of [-1, 1]) { p.box(DARK, x + s * 1.75 - 0.1, x + s * 1.75 + 0.1, 2.0, 6.86, z, z + 0.1); casement(p, x + s * 0.93, 1.3, 2.75, 5.75, z + 0.02); for (const e of [-1, 1]) p.box(SMOOTH, x + s * 0.93 + e * 0.72 - 0.07, x + s * 0.93 + e * 0.72 + 0.07, 2.6, 5.9, z + 0.02, z + 0.12); p.box(SMOOTH, x + s * 0.93 - 0.79, x + s * 0.93 + 0.79, 5.75, 5.95, z + 0.02, z + 0.14); p.box(PALE, x + s * 0.93 - 0.8, x + s * 0.93 + 0.8, 2.58, 2.75, z + 0.02, z + 0.2); }
    p.box(PALE, x - o.r, x + o.r, 0.1, 2.0, z - 0.1, 0.02); p.box(TRIM, x - o.r, x + o.r, 1.94, 2.06, z, 0.03);
  }
  return o;
}
const half = (o: Ogive, y: number): number => { if (y <= o.s) return o.r; const c = (o.h * o.h - o.r * o.r) / (2 * o.r); return Math.max(0.02, Math.sqrt(Math.max(0, (o.r + c) ** 2 - (y - o.s) ** 2)) - c); };

/** pale plinth with a moulded edge and barred cellar windows, leaving `gaps` open */
export function plinth(p: Part, l: number, cellar: number[], gaps: Pt2[] = []): void {
  let x = 0;
  for (const [a, b] of [...gaps, [l, l] as Pt2]) { if (a - x > 0.05) { p.box(PALE, x, a, 0.1, 0.55, 0, 0.16); p.box(PALE, x, a, 0.55, 1.95, 0, 0.1); p.run([[x, 0], [a, 0]], [[0.1, 1.8], [0.15, 1.86], [0.15, 1.95], [0.06, 2.05], [0, 2.1]], PALE); } x = b; }
  for (const c of cellar) { p.box('#23272a', c - 0.42, c + 0.42, 0.6, 1.45, 0.08, 0.112); p.detail(0.05, () => { p.surround(PALE, { x: c, w: 0.84, lo: 0.6, hi: 1.45 }, 0.1, 0.09, 0.05, 0.06); for (let k = -3; k <= 3; k++) p.box('#4b5052', c + k * 0.12 - 0.012, c + k * 0.12 + 0.012, 0.6, 1.45, 0.11, 0.135); for (const y of [0.85, 1.2]) p.box('#4b5052', c - 0.42, c + 0.42, y - 0.012, y + 0.012, 0.11, 0.14); }); }
}

/** two lower storeys of the side streets: square windows, a fan of upright split stones, round-headed windows; a door with a copper canopy at axis `door` */
export function lower(p: Part, l: number, xs: number[], door: number, worn: number[]): void {
  const w = 1.6;
  const [g, u]: Win[][] = [xs.map((x, i) => (i === door ? { x, w: 1.9, lo: 0.9, hi: 5.0 } : { x, w, lo: 2.85, hi: 5.85 })), xs.map((x) => ({ x, w: 1.5, lo: 7.7, hi: 10.5, arch: true }))];
  p.wall(DARK, 0, l, 0.1, 6.7, g, 0, 0.4); p.wall(DARK, 0, l, 6.7, 11.25, u, 0, 0.4);
  xs.forEach((x, i) => {
    casement(p, x, 1.5, 7.7, 10.5, -0.34, true); p.box(PALE, x - 0.92, x + 0.92, 7.52, 7.7, -0.1, 0.18);
    if (i !== door) { casement(p, x, w, 2.85, 5.85, -0.34); p.box(PALE, x - w / 2 - 0.12, x + w / 2 + 0.12, 2.68, 2.85, -0.1, 0.16); for (const t of [-1, 1]) p.box(TRIM, x + t * (w / 2 + 0.07) - 0.07, x + t * (w / 2 + 0.07) + 0.07, 2.85, 5.85, 0, 0.04); for (let k = 0; k < 7; k++) { const e = (v: number, y: number): Pt2 => [x + ((v - 3.5) / 3.5) * (y < 6 ? 0.9 : 1.1), y]; split(p, ['#867c6b', '#786f60', '#918775'][(k + i) % 3], [e(k, 5.87), e(k + 1, 5.87), e(k + 1, k % 2 ? 7.35 : 7.1), e(k, k % 2 ? 7.35 : 7.1)], 0, 0.16); } }
    // rays round the upper window
    for (let k = 0; k < 9; k++) { const [a, b] = [k, k + 1].map((v) => (v * Math.PI) / 9); const r1 = k % 2 ? 1.5 : 1.3; const f = (r: number, t: number): Pt2 => [x + Math.cos(t) * r, 9.75 + Math.sin(t) * r]; split(p, ['#867c6b', '#786f60', '#918775'][k % 3], [f(0.78, a), f(r1, a), f(r1, b), f(0.78, b)], 0, 0.13); }
  });
  courses(p, 0.02, l - 0.02, 2.1, 11.15, { worn, wins: [...g.map((v, i) => ({ ...v, w: i === door ? 2.7 : 1.92, lo: 2.2, hi: i === door ? 6.3 : 5.86 })), ...xs.filter((_, i) => i !== door).map((x) => ({ x, w: 2.25, lo: 5.86, hi: 7.3 })), ...u.map((v) => ({ ...v, w: 1.62, lo: 7.5, hi: 9.75 })), ...u.map((v) => ({ ...v, w: 2.85, lo: 9.75, hi: 10.95 }))] });
  plinth(p, l, xs.filter((_, i) => i !== door), door < 0 ? [] : [[xs[door] - 1.35, xs[door] + 1.35]]);
  if (door >= 0) entrance(p, xs[door]);
}

/** side door: pale jambs, stone cheeks and four steps, green copper canopy on struts */
function entrance(p: Part, x: number): void {
  for (const s of [-1, 1]) { p.box(PALE, x + s * 1.15 - 0.2, x + s * 1.15 + 0.2, 0.1, 5.0, 0, 0.14); p.box(PALE, x + s * 1.42 - 0.17, x + s * 1.42 + 0.17, 0.1, 1.25, 0, 1.25); p.box(PALE, x + s * 1.42 - 0.2, x + s * 1.42 + 0.2, 1.25, 1.36, 0, 1.3); p.ball(PALE, [x + s * 1.42, 1.58, 1.05], [0.17, 0.22, 0.17], 9); p.detail(0.04, () => { p.limb('#26292b', [x + s * 1.12, 1.75, 0.05], [x + s * 1.12, 1.05, 1.5], 0.025, 0.025, 6); p.limb('#26292b', [x + s * 1.12, 1.05, 1.5], [x + s * 1.12, 0.2, 1.5], 0.025, 0.025, 6); }); }
  p.box(PALE, x - 1.35, x + 1.35, 5.0, 5.45, 0, 0.16);
  for (let i = 0; i < 4; i++) p.box('#b9b09d', x - 1.25, x + 1.25, 0.1 + i * 0.2, 0.3 + i * 0.2, -0.4, 1.3 - i * 0.33);
  gate(p, x, 1.9, 0.9, 5.0, -0.36, '#6b4a2b', '#7d5835');
  const [y, d] = [5.75, 1.9];
  p.box(COPPER, x - 1.9, x + 1.9, y - 0.22, y - 0.05, 0, d, true);
  p.quad(COPPER, [x - 1.95, y - 0.05, d + 0.04], [x + 1.95, y - 0.05, d + 0.04], [x + 1.55, y + 0.85, 0.05], [x - 1.55, y + 0.85, 0.05]);
  for (const s of [-1, 1]) { const q: Array<[number, number, number]> = [[x + s * 1.95, y - 0.05, d + 0.04], [x + s * 1.95, y - 0.05, 0], [x + s * 1.55, y + 0.85, 0.05]]; if (s > 0) p.tri(COPPER, q[0], q[1], q[2], 0.9); else p.tri(COPPER, q[1], q[0], q[2], 0.9); p.limb('#3c4a44', [x + s * 1.6, 4.4, 0.1], [x + s * 1.6, y - 0.2, d - 0.3], 0.045, 0.045, 6); }
  p.detail(0.05, () => { for (let i = 1; i < 8; i++) { const [a, b] = [x - 1.95 + (3.9 * i) / 8, x - 1.55 + (3.1 * i) / 8]; p.limb(COPPER, [a, y - 0.03, d + 0.04], [b, y + 0.87, 0.06], 0.025, 0.025, 5); } p.dentils(COPPER, x - 1.9, x + 1.9, y - 0.34, y - 0.22, d - 0.08, d, 0.2, 0.12); });
}

/** ground floor of a pavilion with great pointed windows */
export function base(p: Part, l: number, at: Array<[number, boolean]>, worn: number[]): void {
  const list = at.map(([x, door]) => great(p, x, door));
  pierced(p, DARK, 0, l, 0.1, 11.25, list, 0, 0.44, TRIM);
  for (const o of list) rays(p, o, 7, 1.45, 2.95, 11.1, false);
  courses(p, 0.02, l - 0.02, 2.1, 11.15, { worn, arches: list.map((o) => ({ ...o, ring: 1.15 })) });
  plinth(p, l, [], list.map((o): Pt2 => [o.x - o.r, o.x + o.r]));
}

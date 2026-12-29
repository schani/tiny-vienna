import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { leaf, rosette } from '../../heroes/ringOrnament';
import { blocks, stamp } from '../palais-ephrussi/kit';
import { archivolt } from './kit';

/**
 * The covered walks round the City Hall, open for people: piers on the outlines of the city survey, arches with coffered soffits,
 * painted groin vaults between cross arches, shop fronts at the back, stone floor, tie rods and lanterns.
 * Drawn in the frame of a front: x along it, z = -depth. After "FelderstraßeWien 01" and "Reichsratsstraße 09a" on Wikimedia Commons.
 */
export interface Paint { field: Mat; edge: Mat; line: Mat; rib: Mat; arch: Mat; panel: Mat; motif: Mat; plain?: boolean }
/** olive and terracotta of the house in the Felderstraße; gilded ground in its further bays; the lighter vaults on cream */
export const GOLD: Paint = { field: '#c9a865', edge: '#8f5a34', line: '#75703f', rib: '#9a7a40', arch: '#8c6a4a', panel: '#6f3f2e', motif: '#7d5a36' };
export const OLIVE: Paint = { field: '#8b8354', edge: '#a8623a', line: '#c9a45a', rib: '#a5844a', arch: '#8c6a4a', panel: '#6f3f2e', motif: '#c4ab6a' };
export const CREAM: Paint = { field: '#d9c69a', edge: '#b9793f', line: '#c79c4a', rib: '#b08c4e', arch: '#a68758', panel: '#8a5238', motif: '#a87a3c' };
/** one coat of paint, mouldings only */
export const SAND: Paint = { field: '#d9c391', edge: '#d3bb86', line: '#e2cf9f', rib: '#dcc797', arch: '#d6bd86', panel: '#c8ad76', motif: '#e2cf9f', plain: true };
export const GREY: Paint = { field: '#d2cabb', edge: '#cbc2b1', line: '#dad3c5', rib: '#d6cebf', arch: '#cbc2b1', panel: '#b9af9c', motif: '#d8d0c1', plain: true };
export const WHITE: Paint = { field: '#ece9e2', edge: '#c79b4a', line: '#d8b872', rib: '#dcd8cf', arch: '#e4e0d8', panel: '#d2a552', motif: '#d9d4ca' };

/** pier: outline in x and depth, body from d0 to d1 */
export interface Pier { x0: number; x1: number; d0: number; d1: number; poly: Pt2[] }
export interface Stone { rough: Mat; smooth: Mat; trim: Mat; wood: Mat; course?: number }

/** quad turned so that it is seen from the point e */
export function towards(p: Part, m: Mat, a: V3, b: V3, c: V3, d: V3, e: V3, light = 1): void {
  const n = [(b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])];
  if (n[0] * (e[0] - a[0]) + n[1] * (e[1] - a[1]) + n[2] * (e[2] - a[2]) > 0) p.quad(m, a, b, c, d, light); else p.quad(m, d, c, b, a, light);
}

/** pier with a smooth foot, bossed courses towards street and openings, leaf pilasters inside, moulded head */
export function pier(p: Part, s: Stone, q: Pier, spring: number, blocked = true): void {
  const ring: Pt2[] = q.poly.map(([x, d]) => [x, -d]);
  const sum = ring.reduce((a, c, i) => { const n = ring[(i + 1) % ring.length]; return a + c[0] * n[1] - n[0] * c[1]; }, 0);
  // walked with the street side from left to right, as mouldings want it
  if (sum > 0) ring.reverse();
  p.volume(ring, 0.1, spring, s.trim, s.smooth);
  const out = (prof: Pt2[]) => p.run(ring, prof, s.trim, true);
  out([[0.09, 0.1], [0.09, 0.86], [0.06, 0.93], [0.03, 0.99], [0, 1.02]]);
  out([[0, spring - 0.42], [0.03, spring - 0.4], [0.03, spring - 0.34], [0.01, spring - 0.32], [0.01, spring - 0.2], [0.06, spring - 0.14], [0.12, spring - 0.06], [0.12, spring], [0, spring + 0.004]]);
  if (blocked) {
    const h = s.course ?? 0.41;
    const front = q.poly.filter(([, d]) => d < q.d0 + 0.12).map(([x]) => x);
    const [a, b] = [Math.min(...front), Math.max(...front)];
    p.on([a, -q.d0], [b, -q.d0], (w, l) => blocks(w, s.rough, 0.02, l - 0.02, 1.03, spring - 0.44, h, 0, 0.055, { len: 0.75 }));
    // second front plane of a pier that stands on a corner of the wall
    ring.forEach(([x, z], i) => { const [u, v] = ring[(i + 1) % ring.length]; if (u - x > 0.6 && Math.abs(v - z) < 0.06 && -z > q.d0 + 0.12 && -z < q.d0 + 0.8) p.on([x, z], [u, v], (w, l) => blocks(w, s.rough, 0.02, l - 0.02, 1.03, spring - 0.44, h, 0, 0.055, { len: 0.75 })); });
    const deep = Math.min(0.92, q.d1 - q.d0 - 0.1);
    for (const [x, t] of [[a, 0], [b, 1]]) if (deep > 0.4) p.on(...((t ? [[x, -q.d0], [x, -q.d0 - deep]] : [[x, -q.d0 - deep], [x, -q.d0]]) as [Pt2, Pt2]), (w, l) => blocks(w, s.rough, 0.02, l - 0.02, 1.03, spring - 0.44, h, 0, 0.045, { len: 0.95 }));
  }
}

/** band of an elliptic arch across the plane of x and y, between z0 and z1, with coloured fields on its underside */
export function crossArch(p: Part, m: Mat, half: number, y: number, rise: number, thick: number, z0: number, z1: number, field: Mat | null, flower: Mat | null, n = 14): void {
  const at = (i: number, k = 0): Pt2 => { const t = Math.PI * (1 - i / n); return [Math.cos(t) * (half + k), y + Math.sin(t) * (rise + k)]; };
  p.curve(() => {
    for (let i = 0; i < n; i++) {
      const [a, b, c, d] = [at(i), at(i + 1), at(i + 1, thick), at(i, thick)];
      p.quad(m, [...a, z1], [...b, z1], [...c, z1], [...d, z1], 0.95);
      p.quad(m, [...b, z0], [...a, z0], [...d, z0], [...c, z0], 0.95);
      p.quad(m, [...a, z0], [...b, z0], [...b, z1], [...a, z1], 0.86);
    }
  });
  if (!field) return;
  // sunk fields with a flower in each, seven round the arch
  const w = z1 - z0;
  const count = 7;
  p.detail(0.09, () => {
    for (let i = 0; i < count; i++) {
      const [a, b] = [(i + 0.1) / count, (i + 0.9) / count].map((v) => v * n);
      const inner = (v: number): Pt2 => at(v, -0.006);
      const steps = 3;
      for (let k = 0; k < steps; k++) {
        const [u, v] = [inner(a + ((b - a) * k) / steps), inner(a + ((b - a) * (k + 1)) / steps)];
        p.quad(field, [...u, z0 + w * 0.16], [...v, z0 + w * 0.16], [...v, z1 - w * 0.16], [...u, z1 - w * 0.16], 0.9);
      }
      if (flower) { const c = at((a + b) / 2, -0.02); p.ball(flower, [c[0], c[1], (z0 + z1) / 2], 0.06, 6); for (let k = 0; k < 6; k++) { const t = (k * Math.PI) / 3; const g = at((a + b) / 2 + Math.cos(t) * 0.3, -0.02); p.ball(flower, [g[0], g[1], (z0 + z1) / 2 + Math.sin(t) * w * 0.17], [0.05, 0.035, 0.05], 5); } }
    }
  });
}

/** groin vault over a rectangle, painted: bands along groins and walls, tendrils and a medallion in every quarter */
export function groin(p: Part, c: Paint, x0: number, x1: number, z0: number, z1: number, y: number, rise: number): void {
  const [cx, cz, hx, hz] = [(x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2];
  const eye: V3 = [cx, y - 3, cz];
  // quarter k, s from the middle outwards, t across from groin to groin
  const at = (k: number, s: number, t: number, off = 0): V3 => {
    const [u, v] = k === 0 ? [t * s, s] : k === 1 ? [t * s, -s] : k === 2 ? [s, t * s] : [-s, t * s];
    return [cx + u * hx, y + rise * Math.sqrt(Math.max(0, 1 - (t * s) ** 2)) - off, cz + v * hz];
  };
  const S = [0, 0.2, 0.4, 0.6, 0.76, 0.88, 0.94, 1];
  const T = [-1, -0.9, -0.84, -0.6, -0.3, 0, 0.3, 0.6, 0.84, 0.9, 1];
  for (let k = 0; k < 4; k++) {
    p.curve(() => {
      for (let i = 0; i + 1 < S.length; i++) for (let j = 0; j + 1 < T.length; j++) {
        const edge = Math.min(j, T.length - 2 - j);
        const m = edge === 0 || i === S.length - 2 ? c.edge : edge === 1 || i === S.length - 3 ? c.line : c.field;
        const q = [at(k, S[i], T[j]), at(k, S[i + 1], T[j]), at(k, S[i + 1], T[j + 1]), at(k, S[i], T[j + 1])] as const;
        if (i === 0) { const f = [...q]; f[0] = at(k, 0.001, T[j]); f[3] = at(k, 0.001, T[j + 1]); towards(p, m, f[0], f[1], f[2], f[3], eye, 0.95); } else towards(p, m, ...q, eye, 0.95);
      }
    });
    // painted ornament follows the curve of the quarter, a hand's breadth of paint only
    if (!c.plain) p.detail(0.04, () => {
      const line = (m: Mat, pts: Pt2[], w: number) => { for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; const [nx, ny] = [(-(b[1] - a[1]) / l) * w, ((b[0] - a[0]) / l) * w]; const g = (s: number, t: number) => at(k, s, t / Math.max(0.3, s), 0.012); towards(p, m, g(a[0] + nx, a[1] + ny), g(b[0] + nx, b[1] + ny), g(b[0] - nx, b[1] - ny), g(a[0] - nx, a[1] - ny), eye); } };
      const ring = (s: number, r: number, n: number, a0 = 0, a1 = Math.PI * 2, o = 0): Pt2[] => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [s + Math.cos(a) * r, o + Math.sin(a) * r]; });
      line(c.motif, ring(0.7, 0.13, 14), 0.016);
      line(c.edge, ring(0.7, 0.095, 12), 0.012);
      line(c.motif, ring(0.7, 0.04, 8), 0.028);
      for (const g of [-1, 1]) {
        for (const [q, o, w] of [[0.88, 0.62, 0.04], [0.9, 0.12, 0.05], [0.62, 0.38, 0.045], [0.45, 0.1, 0.03]]) line(c.motif, ring(q, w, 6, g * 0.5, g * 5.2, g * o * Math.min(1, q)), 0.009);
        for (const [q, o] of [[0.8, 0.2], [0.66, 0.24], [0.9, 0.36], [0.56, 0.3]]) line(c.edge, [[q - 0.02, g * o], [q + 0.02, g * (o + 0.02)]], 0.016);
        line(c.motif, ring(0.72, 0.1, 9, g * 0.4, g * 4.6, g * 0.3), 0.011);
        line(c.motif, ring(0.74, 0.055, 7, g * 2.6, g * 7.4, g * 0.31), 0.01);
        line(c.motif, ring(0.5, 0.075, 9, -g * 0.6, g * 4.2, g * 0.16), 0.011);
        line(c.motif, ring(0.83, 0.05, 7, g * 1.2, g * 6, g * 0.47), 0.01);
        line(c.motif, [[0.34, 0], [0.42, g * 0.07], [0.48, g * 0.02], [0.55, 0]], 0.012);
      }
      line(c.motif, [[0.2, 0], [0.56, 0]], 0.012);
    });
  }
  // moulded groins and a round boss where they meet
  for (const [u, v] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    const n = 9;
    for (let i = 0; i < n; i++) {
      const g = (s: number): V3 => [cx + u * s * hx, y + rise * Math.sqrt(Math.max(0, 1 - s * s)) - 0.01, cz + v * s * hz];
      const curve = (q: number) => 1 - (1 - q) ** 1.6;
      p.limb(c.rib, g(curve(i / n)), g(curve((i + 1) / n)), 0.055, 0.055, 6);
    }
  }
  p.lathe(c.line, [[0, y + rise - 0.1], [0.2, y + rise - 0.1], [0.34, y + rise - 0.06], [0.42, y + rise + 0.02]], cx, cz, 14);
}

/** wrought lantern on three rods, 2.3 m from the hook to its tip */
export function lantern(p: Part, x: number, y: number, z: number): void {
  stamp(p, 'arcade lantern', x, y, z, (q) => {
    const m = '#23262a';
    const glow = 'lamp#e9e2c4';
    q.limb(m, [0, 0, 0], [0, -0.55, 0], 0.018, 0.018, 6);
    q.lathe(m, [[0, -0.42], [0.09, -0.46], [0.05, -0.56], [0.15, -0.6], [0.17, -0.7], [0.1, -0.74]], 0, 0, 10);
    for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; q.limb(m, [Math.cos(a) * 0.14, -0.68, Math.sin(a) * 0.14], [Math.cos(a) * 0.27, -1.22, Math.sin(a) * 0.27], 0.012, 0.012, 5); }
    q.lathe(m, [[0.05, -0.92], [0.09, -1.0], [0.08, -1.1], [0.2, -1.16], [0.31, -1.22], [0.31, -1.27], [0.26, -1.28]], 0, 0, 6);
    q.lathe(glow, [[0.17, -1.86], [0.25, -1.28]], 0, 0, 6);
    for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; q.limb(m, [Math.cos(a) * 0.255, -1.27, Math.sin(a) * 0.255], [Math.cos(a) * 0.175, -1.87, Math.sin(a) * 0.175], 0.016, 0.014, 5); q.detail(0.06, () => q.ball(m, [Math.cos(a) * 0.32, -1.2, Math.sin(a) * 0.32], [0.04, 0.05, 0.04], 5)); }
    q.lathe(m, [[0.05, -2.2], [0.03, -2.1], [0.11, -2.02], [0.16, -1.94], [0.2, -1.87], [0.17, -1.85]], 0, 0, 6);
    q.ball(m, [0, -2.24, 0], [0.04, 0.06, 0.04], 6);
  });
}

/** wooden shop front that fills an arch: panels below, tall panes, transom, fan of bars; `door` puts a pair of wings in the middle */
export function shop(p: Part, m: Mat, x: number, w: number, spring: number, z: number, door: boolean, glass = '#2f3b40', name = ''): void {
  const r = w / 2;
  const [y0, sill, top] = [0.2, 0.78, spring - 0.12];
  p.pane({ x, w, lo: spring + 0.12, hi: spring + r, arch: true }, z, m, 1, 0, 0.09, glass);
  p.box(m, x - r, x + r, top - 0.1, spring + 0.14, z, z + 0.16);
  p.box(m, x - r, x + r, top - 0.16, top - 0.08, z, z + 0.22);
  // fan: three bars and a half ring
  p.arc(m, x, spring + 0.12, r * 0.44, r * 0.44 + 0.06, z, z + 0.07, 0, Math.PI, 12);
  for (const a of [0.25, 0.5, 0.75]) { const t = a * Math.PI; p.limb(m, [x + Math.cos(t) * r * 0.46, spring + 0.12 + Math.sin(t) * r * 0.46, z + 0.04], [x + Math.cos(t) * r * 0.98, spring + 0.12 + Math.sin(t) * r * 0.98, z + 0.04], 0.03, 0.03, 5); }
  const half = door ? 0.95 : 0;
  const n = door ? 1 : 3;
  const fields: Pt2[] = door ? [[x - r, x - half], [x + half, x + r]] : [[x - r, x + r]];
  for (const [a, b] of fields) {
    const k = door ? Math.max(1, Math.round((b - a) / 1.3)) : n;
    for (let i = 0; i < k; i++) {
      const [c, e] = [a + ((b - a) * i) / k, a + ((b - a) * (i + 1)) / k];
      p.pane({ x: (c + e) / 2, w: e - c, lo: sill, hi: top - 0.1 }, z, m, 1, 1, 0.07, glass);
      p.box(m, c, e, y0, sill, z - 0.05, z + 0.06);
      p.detail(0.06, () => { p.box(m, c + 0.12, e - 0.12, y0 + 0.16, sill - 0.12, z + 0.06, z + 0.1); p.box(m, c, e, sill - 0.04, sill + 0.03, z, z + 0.16); });
      p.box(m, c - 0.05, c + 0.05, y0, top, z, z + 0.12);
    }
    p.box(m, b - 0.05, b + 0.05, y0, top, z, z + 0.12);
  }
  if (door) for (const s of [-1, 1]) {
    const c = x + s * half * 0.5;
    p.pane({ x: c, w: half - 0.02, lo: 1.0, hi: 2.75 }, z, m, 1, 1, 0.1, glass);
    p.box(m, c - half / 2 + 0.01, c + half / 2 - 0.01, y0 + 0.02, 1.0, z - 0.04, z + 0.05);
    p.detail(0.05, () => { p.box(m, c - 0.32, c + 0.32, 0.36, 0.86, z + 0.05, z + 0.085); p.box('metal#c2a35e', x + s * 0.1 - 0.018, x + s * 0.1 + 0.018, 1.1, 1.5, z + 0.05, z + 0.11, true); });
    p.pane({ x: c, w: half, lo: 2.85, hi: top - 0.1 }, z, m, 1, 1, 0.07, glass);
  }
  if (door) p.box(m, x - half, x + half, 2.73, 2.87, z, z + 0.1);
  if (name) p.text('metal#c9a95a', name, x, top - 0.02, 0.2, z + 0.16, 0.02, 7);
}

export interface Walk {
  piers: Pier[]; stone: Stone; paint: Paint | ((i: number) => Paint);
  /** depth of the wall at the back, height where the arches spring, thickness of the outer wall */
  back: number; spring: number; thick?: number; rise?: number;
  /** shop, door or bare wall behind bay i */
  /** stilting of the arch of bay i, ends of the wall at the back, bays to leave out */
  lift?: (i: number) => number; ends?: Pt2; only?: (i: number) => boolean;
  /** 'open': another walk goes on there; `vault`: false where the other walk draws the vault */
  vault?: (i: number) => boolean; behind?: (i: number) => 'shop' | 'door' | 'wall' | 'open'; glass?: string; name?: (i: number) => string; lamp?: (i: number) => boolean;
}

/** straight stretch of the walk: bay i lies between piers i and i + 1; the piers themselves are drawn with `pier` */
export function walk(p: Part, w: Walk): void {
  const { piers, stone: s, back, spring } = w;
  const thick = w.thick ?? 1.0;
  for (let i = 0; i + 1 < piers.length; i++) {
    if (w.only && !w.only(i)) continue;
    const up = w.lift?.(i) ?? 0;
    const [a, b] = [piers[i], piers[i + 1]];
    const d0 = Math.max(a.d0, b.d0);
    const [l, r] = [a.x1, b.x0];
    const c = (l + r) / 2;
    const rad = (r - l) / 2;
    const paint = typeof w.paint === 'function' ? w.paint(i) : w.paint;
    const zi = -d0 - thick;
    // inside of the outer wall, over the arch
    const wide = [(a.x0 + a.x1) / 2, (b.x0 + b.x1) / 2];
    const top = spring + up + rad + 0.55;
    p.on([wide[1], zi], [wide[0], zi], (q, len) => {
      const o: Win = { x: wide[1] - c, w: rad * 2, lo: spring, hi: spring + up + rad, arch: true };
      q.wall(s.smooth, 0, len, spring, top, [o], 0, 0);
      archivolt(q, s.trim, o.x, spring + up, [[rad, rad + 0.1, 0.05], [rad + 0.1, rad + 0.22, 0.08]], 0);
    });
    soffit(p, s, c, spring + up, rad, -d0, zi);
    const [v0, v1] = [nib(a, 1), nib(b, 0)];
    if (w.vault?.(i) !== false) groin(p, paint, v0, v1, -back, zi, spring, w.rise ?? rad + 0.18);
    if (w.lamp ? w.lamp(i) : i % 2 === 0) lantern(p, c, spring + (w.rise ?? rad + 0.18) - 0.08, (zi - back) / 2);
    // wall at the back
    const kind = w.behind?.(i) ?? 'shop';
    if (kind === 'open') continue;
    const [e, f] = [i ? wide[0] : w.ends?.[0] ?? l - 0.2, i + 2 < piers.length ? wide[1] : w.ends?.[1] ?? r + 0.2];
    const rs = Math.min(rad, (v1 - v0) / 2 - 0.35, 2.15);
    p.on([e, -back], [f, -back], (q, len) => {
      const o: Win = { x: c - e, w: rs * 2, lo: 0.2, hi: spring + rs, arch: true };
      q.wall(s.smooth, 0, len, 0.1, spring + rad + 0.6, kind === 'wall' ? [] : [o], 0, 0.3);
      if (kind === 'wall') { archivolt(q, s.trim, o.x, spring, [[rs - 0.16, rs, 0.05]], 0); for (const t of [-1, 1]) q.box(s.trim, o.x + t * (rs - 0.08) - 0.08, o.x + t * (rs - 0.08) + 0.08, 1.0, spring, 0, 0.05); return; }
      archivolt(q, s.trim, o.x, spring, [[rs, rs + 0.12, 0.05], [rs + 0.12, rs + 0.26, 0.08]], 0);
      for (const t of [-1, 1]) { const [g, h] = [o.x + t * rs, o.x + t * (rs + 0.26)]; q.box(s.trim, Math.min(g, h), Math.max(g, h), 0.2, spring, 0, 0.06); q.box(s.trim, Math.min(g, h) - 0.03, Math.max(g, h) + 0.03, spring - 0.16, spring, 0, 0.1); }
      shop(q, s.wood, o.x, rs * 2, spring, -0.3, kind === 'door', w.glass, w.name?.(i) ?? '');
    });
  }
  // cross arches from pier to wall, standing on pilasters with leaf capitals
  piers.forEach((q, i) => {
    const [n0, n1] = [nib(q, 0), nib(q, 1)];
    const x = (n0 + n1) / 2;
    const hw = Math.min(2, (n1 - n0) / 2);
    const paint = typeof w.paint === 'function' ? w.paint(Math.min(i, piers.length - 2)) : w.paint;
    const reach = back - q.d1;
    if (reach < 1.5) return;
    p.on([x - hw - 0.12, -back], [x + hw + 0.12, -back], (g, len) => backPilaster(g, s, len, spring));
    p.on([x, -q.d1], [x, -back], (g, len) => {
      const inner = len - 0.34;
      const m = new Part();
      crossArch(m, paint.arch, inner / 2, spring, (w.rise ?? 2.4) - 0.42, 0.6, -hw, hw, paint.panel, paint.motif);
      g.add(m, inner / 2, 0, 0);
      // iron tie
      g.limb('#3a3836', [0, spring + 0.12, 0], [inner, spring + 0.12, 0], 0.028, 0.028, 6);
    });
    p.on([n1, -q.d1], [n0, -q.d1], (g, len) => innerPilaster(g, s, len, spring));
  });
}

/** edge of the narrow inner part of a pier */
const nib = (q: Pier, side: 0 | 1): number => {
  const xs = q.poly.filter(([, d]) => d > q.d1 - 0.12).map(([x]) => x);
  return side ? Math.max(...xs) : Math.min(...xs);
};

/** carved underside of a street arch: seven framed fields with tendrils */
export function soffit(p: Part, s: Stone, x: number, y: number, r: number, z0: number, z1: number): void {
  const w = z0 - z1;
  const n = 7;
  p.detail(0.07, () => {
    for (let i = 0; i < n; i++) {
      const [a, b] = [(i + 0.09) / n, (i + 0.91) / n].map((t) => t * Math.PI);
      const strip = (m: Mat, t0: number, t1: number, k: number, u: number, v: number, light = 0.9) => { const q = 4; for (let j = 0; j < q; j++) { const [e, f] = [t0 + ((t1 - t0) * j) / q, t0 + ((t1 - t0) * (j + 1)) / q]; const g = (t: number, z: number): V3 => [x + Math.cos(t) * (r - k), y + Math.sin(t) * (r - k), z]; towards(p, m, g(e, u), g(f, u), g(f, v), g(e, v), [x, y, (u + v) / 2], light); } };
      const [u, v] = [z1 + w * 0.16, z0 - w * 0.16];
      const t = 0.045;
      const da = t / r;
      strip(s.trim, a, b, 0.03, u, u + t); strip(s.trim, a, b, 0.03, v - t, v);
      strip(s.trim, a, a + da, 0.03, u, v); strip(s.trim, b - da, b, 0.03, u, v);
      strip(s.smooth, a + da, b - da, 0.006, u + t, v - t, 0.8);
      const c = (a + b) / 2;
      const mid = (z0 + z1) / 2;
      const on = (g: number, z: number, k = 0.02): V3 => [x + Math.cos(g) * (r - k), y + Math.sin(g) * (r - k), z];
      const half = (b - a) / 2 - da * 2;
      const wave = (v: number): V3 => on(c + v * half, mid + Math.sin(v * 7) * w * 0.15);
      for (let j = 0; j < 12; j++) { const [e, f] = [-1 + j / 6, -1 + (j + 1) / 6]; const [k, l] = [wave(e), wave(f)]; towards(p, s.trim, [k[0], k[1], k[2] - 0.016], [l[0], l[1], l[2] - 0.016], [l[0], l[1], l[2] + 0.016], [k[0], k[1], k[2] + 0.016], [x, y, mid]); }
      for (const v of [-0.78, -0.42, 0.42, 0.78]) for (const e of [-1, 1]) { const g = c + v * half; const h = da * 1.5; towards(p, s.trim, on(g - h, mid + e * w * 0.05), on(g, mid + e * w * 0.02), on(g + h, mid + e * w * 0.13), on(g, mid + e * w * 0.22), [x, y, mid], 1.05); }
      const flower = Array.from({ length: 9 }, (_, k) => { const t = (k * Math.PI) / 4; return on(c + (Math.cos(t) * 0.11) / r, mid + Math.sin(t) * 0.11, 0.035); });
      for (let k = 0; k < 8; k += 2) towards(p, s.trim, on(c, mid, 0.06), flower[k], flower[k + 1], flower[k + 2], [x, y, mid], 1.05);
    }
  });
}

/** pilaster on the inner face of a pier: panel with ornament below, plain shaft, leaf capital */
function innerPilaster(p: Part, s: Stone, l: number, spring: number): void {
  if (l > 1.6) { const n = Math.round(l / 0.75); for (let i = 0; i < n; i++) small(p, s, ((i + 0.5) * l) / n, 0.44, spring); return; }
  small(p, s, l / 2, Math.min(0.5, l * 0.72), spring);
}
const backPilaster = (p: Part, s: Stone, l: number, spring: number): void => { p.box(s.smooth, 0, l, 0.1, spring, 0, 0.16); p.run([[0, 0], [l, 0]], [[0.24, 0.1], [0.24, 0.8], [0.2, 0.92], [0.16, 1.0]], s.trim); p.run([[0, 0], [l, 0]], [[0.16, spring - 0.2], [0.24, spring - 0.12], [0.28, spring - 0.05], [0.28, spring], [0, spring]], s.trim); p.on([0, 0.16], [l, 0.16], (q) => small(q, s, l / 2, Math.min(0.5, l * 0.55), spring)); };
function small(p: Part, s: Stone, x: number, w: number, y1: number): void {
  stamp(p, `inner${s.trim}${w}${y1}`, x, 0, 0, (q) => {
    const c = y1 - 0.62;
    q.box(s.smooth, -w / 2, w / 2, 1.0, c, 0, 0.09);
    q.detail(0.05, () => {
      for (const t of [-1, 1]) q.box(s.trim, t * w * 0.4 - 0.02, t * w * 0.4 + 0.02, 1.12, c - 0.08, 0.09, 0.11);
      q.box(s.trim, -w / 2 - 0.03, w / 2 + 0.03, 2.15, 2.24, 0, 0.13);
      for (let i = 0; i < 3; i++) for (const t of [-1, 1]) leaf(q, s.trim, [t * 0.02, 1.2 + i * 0.29], [t * w * 0.24, 1.42 + i * 0.29], 0.08, 0.09, 0.03, t * 0.1);
      rosette(q, s.trim, 0, 2.06, 0.09, 0.07);
    });
    // capital
    q.box(s.trim, -w / 2 - 0.02, w / 2 + 0.02, c - 0.05, c, 0, 0.12);
    q.quad(s.trim, [-w / 2, c, 0.1], [w / 2, c, 0.1], [w * 0.6, y1 - 0.2, 0.18], [-w * 0.6, y1 - 0.2, 0.18], 0.86);
    q.detail(0.08, () => { for (const t of [-1, 0, 1]) leaf(q, s.trim, [t * w * 0.34, c + 0.02], [t * w * 0.38, c + 0.26], w * 0.36, 0.12, 0.07); for (const t of [-1, 1]) { leaf(q, s.trim, [t * w * 0.17, c + 0.1], [t * w * 0.2, c + 0.36], w * 0.34, 0.13, 0.08); q.arc(s.trim, t * w * 0.5, y1 - 0.27, 0, 0.075, 0.12, 0.22, 0, Math.PI * 2, 8); } });
  });
}

/** paving inside: pale slabs, darker band along both sides and across at every pier; y a finger above the pavement */
export function paving(p: Part, x0: number, x1: number, d0: number, d1: number, cross: number[] = [], pale: Mat = '#d3c8b4', dark: Mat = '#9a7464'): void {
  const flat = (m: Mat, a: number, b: number, c: number, d: number, y: number) => p.quad(m, [a, y, -c], [b, y, -c], [b, y, -d], [a, y, -d]);
  p.box('#b9b1a2', x0, x1, 0.0, 0.285, -d1, -d0);
  flat(pale, x0, x1, d0 + 0.02, d1, 0.29);
  p.detail(0.05, () => {
    for (const d of [d0 + 0.95, d1 - 0.75]) flat(dark, x0, x1, d, d + 0.26, 0.296);
    for (const x of cross) flat(dark, x - 0.16, x + 0.16, d0 + 1.2, d1 - 0.75, 0.296);
  });
  p.detail(0.02, () => {
    const n = Math.round((x1 - x0) / 0.8);
    for (let i = 1; i < n; i++) flat('#a89d8a', x0 + ((x1 - x0) * i) / n - 0.006, x0 + ((x1 - x0) * i) / n + 0.006, d0 + 0.1, d1, 0.294);
    for (let d = d0 + 0.8; d < d1; d += 0.8) flat('#a89d8a', x0, x1, d - 0.006, d + 0.006, 0.294);
  });
}

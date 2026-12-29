import type { Pt2 } from '../../../types';
import { Part, type Mat, type Win } from '../../heroes/iconicKit';
import { carve, cartouche } from '../../heroes/hofburgOrnament';
import { scrollwork } from '../../heroes/palaceKit';
import { leaf, mask, palmette, rosette } from '../../heroes/ringOrnament';
import { bevel, blocks, bracket, stamp } from '../palais-ephrussi/kit';
import { archivolt, corbels, frame, hooded, joints, keystone, lights, tendril } from './kit';

/**
 * Storeys of the tenement palaces round the City Hall, told as rows of windows: every house gives its own axes, heights and members.
 * All is drawn on the plane z = 0 of a front, +z towards the street.
 */
export type Head = 'none' | 'slab' | 'gable' | 'crest' | 'broken' | 'key';
export interface Bay { x: number; w: number; parts?: number; arch?: boolean; head?: Head; lo?: number; hi?: number; columns?: boolean; bare?: boolean; open?: boolean }
export interface Row {
  y0: number; y1: number; lo: number; hi: number; bays: Bay[];
  wall: Mat; trim: Mat; rough?: Mat; face?: 'rough' | 'joints' | 'plain'; course?: number; len?: number;
  head?: Head; frieze?: number; gable?: number; frame?: number; out?: number; columns?: boolean; post?: number; sash?: Mat; glass?: string; sill?: boolean; apron?: 'panel' | 'balusters'; blind?: boolean;
}

/** upright ornament for tall panels: vase, stem with paired leaves and flowers, bud */
const candelabrum = (q: Part, m: Mat, w: number, h: number): void => {
  const n = Math.max(2, Math.round(h / 0.62));
  const s = h / n;
  q.box(m, -0.022, 0.022, -h / 2, h / 2, 0, 0.04);
  for (let i = 0; i < n; i++) {
    const y = -h / 2 + (i + 0.35) * s;
    const g = w * (0.5 - 0.22 * (i / n));
    if (i % 2) rosette(q, m, 0, y + s * 0.3, 0.03, Math.min(0.15, g * 0.36)); else q.ball(m, [0, y + s * 0.25, 0.03], [g * 0.24, s * 0.2, 0.07], 7);
    for (const e of [-1, 1]) { leaf(q, m, [e * 0.03, y - s * 0.25], [e * g * 0.92, y + s * 0.18], s * 0.32, 0.02, 0.06, e * 0.14, true); q.arc(m, e * g * 0.62, y + s * 0.38, s * 0.07, s * 0.15, 0, 0.05, 0, Math.PI * 2, 7); }
  }
  leaf(q, m, [0, h / 2 - s * 0.4], [0, h / 2], s * 0.3, 0.02, 0.07, 0, true);
};
/** scrolls and shield over a window or between storeys; tall panels get a candelabrum instead */
export const shield = (p: Part, m: Mat, x: number, y: number, z: number, w: number, h: number): void => stamp(p, `shield${m}${w}${h}`, x, y, z, (q) => q.detail(0.1, () => {
  if (h > w * 1.55) { candelabrum(q, m, w, h); return; }
  if (h > 0.8) { carve(q, m, cartouche(0, 0, 0, w, h), 1); return; }
  // small ones are only read as an oval between scrolls
  q.ball(m, [0, 0, 0], [w * 0.24, h * 0.42, 0.1], 7);
  for (const s of [-1, 1]) { q.arc(m, s * w * 0.34, h * 0.24, h * 0.06, h * 0.2, 0, 0.09, 0, Math.PI * 2, 8); q.arc(m, s * w * 0.3, -h * 0.28, h * 0.05, h * 0.16, 0, 0.08, 0, Math.PI * 2, 7); }
}));

/** gable of two arcs broken in the middle round a shield */
export function broken(p: Part, m: Mat, x: number, y: number, half: number, rise: number, out: number, z = 0): void {
  const r = (half * half + rise * rise) / (2 * rise);
  const t = Math.asin(half / r);
  for (const s of [-1, 1]) for (const [a, b, d] of [[-0.02, 0.09, out * 0.75], [0.09, 0.2, out]]) {
    const n = 7;
    for (let i = 0; i < n; i++) {
      const g = (k: number, e: number): Pt2 => { const q = t * (1 - (0.68 * k) / n); return [x + s * Math.sin(q) * (r + e), y + rise - r + Math.cos(q) * (r + e)]; };
      const o: Pt2[] = [g(i, a), g(i, b), g(i + 1, b), g(i + 1, a)];
      p.prism(m, s > 0 ? o : o.reverse(), z, z + d);
    }
  }
  const e = Math.sin(t * 0.32) * r;
  for (const s of [-1, 1]) stamp(p, `volute${m}${out}`, x + s * e, y + rise * 0.88, z, (q) => { q.arc(m, 0, 0, 0.03, 0.13, 0, out, 0, Math.PI * 2, 12); q.lathe(m, [[0.001, 0]], 0, 0, 4); });
  shield(p, m, x, y + rise * 0.62, z + 0.12, half * 0.9, rise * 1.25);
}

/** small column or pilaster beside a window */
export function post(p: Part, m: Mat, x: number, w: number, y0: number, y1: number, round: boolean): void {
  if (round) stamp(p, `post${m}${w}${y1 - y0}`, x, y0, 0, (q) => {
    const h = y1 - y0;
    const c = w * 1.15;
    q.box(m, -w * 0.62, w * 0.62, 0, 0.3, 0, w * 1.3);
    q.column(m, 0, w * 0.62, 0.3, h, w * 0.4, 10, c);
    q.detail(0.08, () => { for (const s of [-1, 1]) q.arc(m, s * w * 0.42, h - w * 0.36, 0, w * 0.17, w * 0.9, w * 1.12, 0, Math.PI * 2, 8); palmette(q, m, 0, h - c * 0.95, w * 0.96, w * 0.6, c * 0.5, 0.05, 5); });
    q.box(m, -w / 2, w / 2, 0.3, h, -0.01, 0.05);
  });
  else {
    const h = y1 - y0;
    stamp(p, `pil${m}${w}${h}`, x, y0, 0, (q) => {
      q.box(m, -w / 2, w / 2, 0, h, 0, 0.11);
      q.run([[-w / 2, 0], [w / 2, 0]], [[0.16, 0], [0.16, 0.14], [0.11, 0.2]], m);
      q.run([[-w / 2, 0], [w / 2, 0]], [[0.11, h - 0.2], [0.18, h - 0.1], [0.18, h], [0, h]], m);
      q.detail(0.05, () => { const [a, b] = [0.32, h - 0.34]; for (const s of [-1, 1]) q.box(m, s * w * 0.34 - 0.018, s * w * 0.34 + 0.018, a, b, 0.11, 0.14); for (const y of [a, b]) q.box(m, -w * 0.36, w * 0.36, y - 0.018, y + 0.018, 0.11, 0.14); for (const k of [0.3, 0.5, 0.7]) rosette(q, m, 0, a + (b - a) * k, 0.11, w * (k === 0.5 ? 0.24 : 0.15)); });
    });
  }
}

/** one storey from x0 to x1 */
export function row(p: Part, x0: number, x1: number, r: Row): void {
  const { wall, trim, sash = '#e4e0d6', glass = '#3c4a52', frame: b = 0.2, post: gap = 0.3, out = 0.34, face = 'plain' } = r;
  const wins = r.bays.map((o): Win => ({ x: o.x, w: o.w, lo: o.lo ?? r.lo, hi: o.hi ?? r.hi, arch: o.arch }));
  p.wall(wall, x0, x1, r.y0, r.y1, wins, 0, 0.3);
  const free = wins.map((w, i): Win => { const c = r.columns || r.bays[i].columns ? 0.42 : b; return { x: w.x, w: w.w + 2 * c, lo: w.lo - 0.2, hi: w.hi + b + (face === 'rough' ? 0.04 : 0) }; });
  if (face === 'rough') blocks(p, r.rough ?? trim, x0 + 0.02, x1 - 0.02, r.y0, r.y1, r.course ?? 0.42, 0, 0.05, { wins: free, len: r.len ?? 1.1 });
  if (face === 'joints') joints(p, r.rough ?? '#8d8269', x0, x1, r.y0, r.y1, r.course ?? 0.5, free, r.len ?? 1.4);
  r.bays.forEach((o, i) => {
    const w = wins[i];
    if (o.open) return;
    if (o.arch) p.pane(w, -0.24, sash, 2, 0, 0.065, glass); else lights(p, w, -0.24, sash, glass, o.parts ?? 1, gap, trim);
    if (o.bare) return;
    const half = w.w / 2;
    const round = o.columns ?? r.columns;
    const head = o.head ?? r.head ?? 'none';
    const top = w.hi + (o.arch ? 0.02 : 0);
    if (o.arch) {
      const y = w.hi - half;
      archivolt(p, trim, w.x, y, [[half, half + b * 0.5, 0.06], [half + b * 0.5, half + b, 0.11]]);
      for (const s of [-1, 1]) { post(p, trim, w.x + s * (half + b * 0.55), b * 1.1, w.lo, y, false); }
      stamp(p, `ak${trim}${b}`, w.x, w.hi - 0.06, 0, (q) => keystone(q, trim, 0, 0, b + 0.2, 0.18, 0.26, 0.02, 0.15));
    } else if (round) {
      const n = o.parts ?? 1;
      const v = (w.w - gap * (n - 1)) / n;
      const c = Math.max(0.2, Math.min(0.32, gap * 0.85));
      for (let k = 0; k <= n; k++) post(p, trim, k === 0 ? w.x - half - 0.2 : k === n ? w.x + half + 0.2 : w.x - half + k * (v + gap) - gap / 2, c, w.lo - 0.02, top + 0.1, true);
      p.run([[w.x - half - 0.44, 0], [w.x + half + 0.44, 0]], [[0, top + 0.08], [0.3, top + 0.1], [0.3, top + 0.2], [0.34, top + 0.22], [0, top + 0.3]], trim);
    } else frame(p, trim, w, b, 0.11, 0, r.sill !== false);
    const y = top + (round ? 0.28 : b);
    const hw = half + (round ? 0.55 : b + 0.18);
    const { frieze = 0.36, gable = 0.6 } = r;
    if (head === 'slab' || head === 'crest') hooded(p, trim, w.x, y, hw, half, { frieze, drop: Math.min(0.75, frieze + 0.35), out });
    if (head === 'gable') hooded(p, trim, w.x, y, hw, half, { frieze, drop: Math.min(0.75, frieze + 0.35), out, gable });
    if (head === 'crest') { const t = y + frieze + 0.28; shield(p, trim, w.x, t + gable * 0.42, 0.1, Math.min(1.1, half * 1.2), gable * 0.95); for (const s of [-1, 1]) stamp(p, `crest${trim}${gable}${s}`, w.x + s * half * 0.75, t, 0, (q) => q.detail(0.08, () => { q.arc(trim, 0, 0.13, 0.05, 0.13, 0, 0.12, 0, Math.PI * 2, 10); q.arc(trim, -s * 0.22, 0.02, 0.14, 0.24, 0, 0.1, 0, Math.PI, 8); })); }
    if (head === 'broken') { hooded(p, trim, w.x, y, hw, half, { frieze: Math.min(frieze, 0.24), drop: 0.5, out }); broken(p, trim, w.x, y + Math.min(frieze, 0.24) + 0.28, hw, gable, out + 0.06); }
    if (head === 'key') stamp(p, `kk${trim}`, w.x, w.hi - 0.04, 0.02, (q) => keystone(q, trim, 0, 0, 0.55, 0.28, 0.42, 0, 0.2));
    if (r.apron && w.lo - r.y0 > 0.5) {
      const [a, c] = [r.y0 + 0.16, w.lo - 0.24];
      if (r.apron === 'balusters') { p.flat(trim, w.x - half, w.x + half, a, c, 0.02, 0.7); p.balustrade(trim, w.x - half - 0.05, w.x + half + 0.05, a, c - a, 0.12, 0.24, 0.16); }
      else p.detail(0.05, () => { p.box(trim, w.x - half - b, w.x + half + b, a, c, 0, 0.05); for (const y2 of [a + 0.06, c - 0.09]) p.box(trim, w.x - half + 0.02, w.x + half - 0.02, y2, y2 + 0.03, 0.05, 0.08); tendril(p, trim, w.x - half + 0.1, w.x + half - 0.1, (a + c) / 2, (c - a) * 0.62, 0.05); });
    }
  });
}

/** arches of the walk on the street side: wall over the springing, blocks, moulded ring, carved keystone */
export interface Arches { spring: number; y1: number; at: Array<{ x: number; r: number; up?: number }>; wall: Mat; trim: Mat; rough?: Mat; thick: number; ring?: number; key: 'beard' | 'mask' | 'shield' | 'none'; keyTop: number; beads?: boolean; course?: number; seams?: boolean }
export function arches(p: Part, x0: number, x1: number, o: Arches): void {
  const { at, spring, ring = 0.44, trim } = o;
  p.wall(o.wall, x0, x1, spring, o.y1, at.map(({ x, r, up = 0 }) => ({ x, w: r * 2, lo: spring, hi: spring + up + r, arch: true })), 0, o.thick);
  if (o.rough) blocks(p, o.rough, x0 + 0.02, x1 - 0.02, spring + 0.02, o.y1, o.course ?? 0.42, 0, 0.05, { arches: at.map(({ x, r, up = 0 }) => ({ x, y: spring + up, r: r + ring })), len: 0.95 });
  else if (o.seams) joints(p, '#a9a498', x0, x1, spring + 0.02, o.y1, o.course ?? 0.42, at.map(({ x, r }) => ({ x, w: (r + ring) * 1.62, lo: spring - 1, hi: spring + r * 0.8 })), 1.0);
  for (const { x, r, up = 0 } of at) {
    const spring = o.spring + up;
    if (up) for (const s of [-1, 1]) { const [a, b] = [x + s * r, x + s * (r + ring)]; p.box(trim, Math.min(a, b), Math.max(a, b), o.spring, spring, 0, 0.09); }
    archivolt(p, trim, x, spring, [[r, r + ring * 0.3, 0.05], [r + ring * 0.3, r + ring * 0.68, 0.09], [r + ring * 0.68, r + ring * 0.86, 0.15], [r + ring * 0.86, r + ring, 0.1]], 0, 0, Math.PI, 22);
    if (o.beads !== false) p.detail(0.06, () => { const n = Math.round((r * Math.PI) / 0.17); for (let i = 0; i < n; i++) { const a = ((i + 0.5) * Math.PI) / n; p.ball(trim, [x + Math.cos(a) * (r + ring * 0.58), spring + Math.sin(a) * (r + ring * 0.58), 0.1], [0.045, 0.045, 0.04], 5); } });
    if (o.key === 'none') continue;
    const [a, h] = [spring + r - 0.05, o.keyTop - spring - r + 0.05];
    stamp(p, `arch key ${o.key}${trim}${h.toFixed(2)}`, x, a, 0, (q) => {
      bevel(q, trim, [[-0.26, 0], [0.26, 0], [0.4, h * 0.9], [-0.4, h * 0.9]], 0, 0.24, 0.03);
      q.box(trim, -0.46, 0.46, h * 0.88, h * 0.97, 0, 0.36);
      if (o.key === 'shield') { shield(q, trim, 0, h * 0.52, 0.26, 0.95, h * 0.95); return; }
      mask(q, trim, 0, h * 0.5, 0.26, h * 0.62, o.key === 'beard');
      q.detail(0.08, () => { for (const s of [-1, 1]) { q.arc(trim, s * 0.38, h * 0.74, 0.02, 0.13, 0.05, 0.3, 0, Math.PI * 2, 10); q.arc(trim, s * 0.32, h * 0.18, 0.02, 0.09, 0.05, 0.27, 0, Math.PI * 2, 8); } });
    });
  }
}

/** moulded band; `teeth` hangs dentils under it */
export function belt(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, d: number, teeth = false): void {
  const h = y1 - y0;
  p.run([[x0, 0], [x1, 0]], [[0, y0], [d * 0.3, y0], [d * 0.34, y0 + h * 0.3], [d * 0.5, y0 + h * 0.36], [d * 0.8, y0 + h * 0.62], [d, y0 + h * 0.68], [d, y0 + h * 0.9], [d * 0.92, y0 + h * 0.94], [0, y1]], m);
  if (teeth) p.detail(0.08, () => p.dentils(m, x0 + 0.03, x1 - 0.03, y0 + h * 0.34, y0 + h * 0.62, 0, d * 0.72, 0.21));
}

export interface Balcony { x0: number; x1: number; y: number; d: number; m: Mat; iron?: Mat; rail?: 'scroll' | 'bars' | 'stone'; h?: number; step?: number; at?: number[]; drop?: number; posts?: number[]; sides?: boolean }
/** balcony: moulded slab with coffers underneath, brackets, iron or stone rail; y is the floor */
export function balcony(p: Part, o: Balcony): void {
  const { x0, x1, y, d, m, iron = '#24262a', rail = 'scroll', h = 0.95, drop = 0.62, sides = true } = o;
  p.box(m, x0 + 0.06, x1 - 0.06, y - 0.2, y, 0, d - 0.06, true);
  p.run([[x0 + 0.06, 0], [x0 + 0.06, d - 0.06], [x1 - 0.06, d - 0.06], [x1 - 0.06, 0]], [[0, y - 0.24], [0.02, y - 0.2], [0.02, y - 0.13], [0.07, y - 0.09], [0.07, y + 0.02], [0, y + 0.03]], m);
  const count = Math.max(1, Math.round((x1 - x0) / (o.step ?? 1.45)));
  const at = o.at ?? Array.from({ length: count + 1 }, (_, i) => x0 + 0.24 + ((x1 - x0 - 0.48) * i) / count);
  for (const x of at) stamp(p, `bb${m}${d}${drop}`, x, y - 0.2 - drop, 0, (q) => { bracket(q, m, 0, 0, drop, 0, d * 0.86, 0.26); q.box(m, -0.17, 0.17, drop - 0.07, drop, 0, d * 0.9); q.detail(0.07, () => palmette(q, m, 0, drop * 0.05, d * 0.3, 0.22, drop * 0.42, 0.06, 5)); });
  p.detail(0.06, () => { for (let i = 0; i + 1 < at.length; i++) { const [a, b] = [at[i] + 0.24, at[i + 1] - 0.24]; if (b - a < 0.3) continue; for (const [u, v, s, t] of [[a, b, 0.12, 0.17], [a, b, d - 0.24, d - 0.19], [a, a + 0.05, 0.12, d - 0.19], [b - 0.05, b, 0.12, d - 0.19]]) p.box(m, u, v, y - 0.235, y - 0.19, s, t, true); p.ball(m, [(a + b) / 2, y - 0.21, d / 2], [0.13, 0.04, 0.13], 8); } });
  if (rail === 'stone') { p.balustrade(m, x0 + 0.1, x1 - 0.1, y, h, d - 0.16, 0.27, 0.2); if (sides) for (const x of [x0 + 0.1, x1 - 0.1]) p.on(x < (x0 + x1) / 2 ? [x, 0] : [x, d - 0.1], x < (x0 + x1) / 2 ? [x, d - 0.1] : [x, 0], (q, l) => q.balustrade(m, 0, l, y, h, -0.02, 0.27, 0.18)); return; }
  const cuts = [x0 + 0.08, ...(o.posts ?? []), x1 - 0.08];
  for (let i = 0; i + 1 < cuts.length; i++) {
    const [a, b] = [cuts[i] + (i ? 0.17 : 0), cuts[i + 1] - (i + 2 < cuts.length ? 0.17 : 0)];
    if (rail === 'scroll') scrollwork(p, iron, a, b, y + 0.07, y + h - 0.05, d - 0.1, h * 0.52); else p.railing(iron, a, b, y + 0.02, h, d - 0.1, 0.13, 0.03);
    p.box(iron, a, b, y + h - 0.04, y + h + 0.01, d - 0.14, d - 0.06, true);
  }
  for (const x of o.posts ?? []) { p.box(m, x - 0.17, x + 0.17, y, y + h, d - 0.4, d - 0.02); p.run([[x - 0.17, d - 0.02], [x + 0.17, d - 0.02]], [[0, y + h - 0.12], [0.05, y + h - 0.06], [0.05, y + h], [0, y + h + 0.02]], m); p.flat(m, x - 0.17, x + 0.17, y, y + h, d - 0.4); p.quad(m, [x - 0.17, y + h, d - 0.02], [x + 0.17, y + h, d - 0.02], [x + 0.17, y + h, d - 0.4], [x - 0.17, y + h, d - 0.4]); }
  if (sides) for (const x of [x0 + 0.1, x1 - 0.1]) p.on([x, 0], [x, d - 0.1], (q, l) => { for (const s of [0, 1]) { const t = new Part(); if (rail === 'scroll') scrollwork(t, iron, 0, l, y + 0.07, y + h - 0.05, 0, h * 0.52); else t.railing(iron, 0, l, y + 0.02, h, 0, 0.13, 0.03); q.add(t, s ? l : 0, 0, 0, s ? Math.PI : 0); } });
}

/** main cornice on corbels */
export function cornice(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, d: number, step = 0.72, gutter: Mat = 'metal#6f7470'): void {
  const t = y1 - 0.52;
  p.run([[x0, 0], [x1, 0]], [[0, y0 - 0.22], [0.1, y0 - 0.16], [0.1, y0 - 0.04], [0.04, y0]], m);
  p.box(m, x0, x1, y0 - 0.02, t, 0, 0.05);
  corbels(p, m, x0, x1, y0 + 0.02, t, d * 0.72, step, 0.24);
  p.box(m, x0, x1, t - 0.02, t + 0.12, 0, d * 0.8, true);
  p.run([[x0, 0], [x1, 0]], [[d * 0.8, t], [d * 0.8, t + 0.2], [d * 0.86, t + 0.24], [d, t + 0.42], [d, y1], [0, y1 + 0.05]], m);
  p.run([[x0, 0], [x1, 0]], [[d - 0.02, y1 - 0.02], [d + 0.05, y1], [d + 0.05, y1 + 0.05], [d - 0.1, y1 + 0.06]], gutter);
}

/** corner strip of long and short blocks */
export function quoins(p: Part, m: Mat, x: number, side: 1 | -1, y0: number, y1: number, w = 0.75, h = 0.42): void {
  const n = Math.round((y1 - y0) / h);
  const s = (y1 - y0) / n;
  for (let i = 0; i < n; i++) { const l = i % 2 ? w : w * 0.66; const [a, b] = side > 0 ? [x, x + l] : [x - l, x]; bevel(p, m, [[a, y0 + i * s + 0.012], [b, y0 + i * s + 0.012], [b, y0 + (i + 1) * s - 0.012], [a, y0 + (i + 1) * s - 0.012]], 0, 0.06, 0.025); }
}

/** niche with a shell head between two small pilasters, empty */
export function niche(p: Part, m: Mat, dark: Mat, x: number, y0: number, y1: number, w: number): void {
  const r = w / 2;
  const s = y1 - r;
  p.box(m, x - r - 0.32, x + r + 0.32, y0 - 0.3, y0, 0, 0.3);
  p.flat(dark, x - r, x + r, y0, s, 0.012, 0.75);
  p.curve(() => { for (let i = 0; i < 12; i++) { const [a, b] = [i, i + 1].map((k) => (k * Math.PI) / 12); p.tri(dark, [x, s, 0.012], [x + Math.cos(a) * r, s + Math.sin(a) * r, 0.012], [x + Math.cos(b) * r, s + Math.sin(b) * r, 0.012], 0.82); } });
  p.detail(0.06, () => { for (let i = 1; i < 8; i++) { const a = (i * Math.PI) / 8; p.limb(m, [x, s, 0.02], [x + Math.cos(a) * r * 0.94, s + Math.sin(a) * r * 0.94, 0.03], 0.02, 0.045, 5); } });
  archivolt(p, m, x, s, [[r, r + 0.1, 0.12], [r + 0.1, r + 0.17, 0.17]]);
  for (const e of [-1, 1]) post(p, m, x + e * (r + 0.14), 0.24, y0, s, false);
  p.run([[x - r - 0.34, 0], [x + r + 0.34, 0]], [[0, y1 + 0.16], [0.16, y1 + 0.18], [0.24, y1 + 0.28], [0.24, y1 + 0.34], [0, y1 + 0.38]], m);
  shield(p, m, x, y1 + 0.62, 0.1, w * 1.0, 0.55);
}

/** segment gable over columns or pilasters: slab, moulded arc, carved field; `half` half width, `y` underside */
export const segment = (p: Part, m: Mat, x: number, y: number, half: number, rise: number, out = 0.46): void => stamp(p, `segment${m}${half}${rise}${out}`, x, y, 0, (q) => {
  q.run([[-half, 0], [half, 0]], [[0, 0], [out * 0.65, 0.02], [out, 0.16], [out, 0.22], [0, 0.26]], m);
  const h = half - 0.02;
  const r = (h * h + rise * rise) / (2 * rise);
  const a = Math.asin(h / r);
  const c = 0.22 + rise - r;
  for (const [i, o, d] of [[0, 0.12, out * 0.85], [0.12, 0.2, out + 0.04]]) q.arc(m, 0, c, r - 0.06 + i, r - 0.06 + o, 0, d, Math.PI / 2 - a, Math.PI / 2 + a, 14);
  shield(q, m, 0, 0.24 + rise * 0.42, 0.06, half * 1.05, rise * 0.8);
});

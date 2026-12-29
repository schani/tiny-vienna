import type { Pt2 } from '../../../types';
import { Part, type V3, type Win } from '../../heroes/iconicKit';
import { crest, foliage } from '../../heroes/edgeKit';
import { scroll, shell, smooth, spiral, strip } from '../../heroes/palaceKit';
import { festoon, leaf, mask, palmette, rosette } from '../../heroes/ringOrnament';
import { archivolt } from '../arkaden/kit';
import { arabesque, escutcheon } from '../einzelhaus/kit';
import { bevel, bracket, capital, hash, stamp } from '../palais-ephrussi/kit';
import { glazing, HW, LIGHT, LOW, RED, rough, ROWS, SASH, GLASS, stud, TRIM, WALL } from './order';

/** Oriels beside the corners and the column portals. */

/** half breadth and depth of an oriel */
const [B, D] = [1.68, 0.95];

/** round column of the oriel, one kind for every floor */
function shaft(p: Part, x: number, z: number, y0: number, y1: number, kind: 0 | 1 | 2): void {
  stamp(p, `shaft${kind}${(y1 - y0).toFixed(2)}`, x, y0, z, (q) => {
    const h = y1 - y0;
    q.box(TRIM, -0.24, 0.24, 0, 0.1, -0.24, 0.24, true);
    q.lathe(TRIM, [[0.23, 0.1], [0.24, 0.15], [0.2, 0.2], [0.21, 0.24], [0.18, 0.28]], 0, 0, 14);
    const c = h - 0.36;
    q.lathe(TRIM, [[0.18, 0.28], [0.178, h * 0.5], [0.155, c]], 0, 0, 14);
    // drums between fluted stretches below, carved foot in the middle, fluted shaft above
    if (kind === 0) for (const k of [0.16, 0.36, 0.56, 0.76]) q.lathe(TRIM, [[0.17, h * k], [0.225, h * k + 0.02], [0.225, h * k + 0.2], [0.17, h * k + 0.22]], 0, 0, 14);
    if (kind === 1) { q.lathe(TRIM, [[0.18, 0.28], [0.21, 0.34], [0.2, 0.86], [0.22, 0.9], [0.18, 0.95]], 0, 0, 14); q.detail(0.06, () => { for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; const [u, v] = [Math.sin(a) * 0.2, Math.cos(a) * 0.2]; q.ball(TRIM, [u, 0.5 + (i % 2) * 0.2, v], [0.06, 0.1, 0.06], 6); } }); }
    if (kind) q.detail(0.05, () => { for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; const [f, g] = [kind === 1 ? 1.0 : 0.34, c - 0.06]; q.limb(TRIM, [Math.sin(a) * 0.172, f, Math.cos(a) * 0.172], [Math.sin(a) * 0.152, g, Math.cos(a) * 0.152], 0.022, 0.02, 4); } });
    // capital with leaves and small scrolls
    q.lathe(TRIM, [[0.155, c], [0.18, c + 0.02], [0.155, c + 0.05], [0.16, c + 0.1], [0.24, h - 0.08]], 0, 0, 12);
    for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2; const o = new Part(); palmette(o, TRIM, 0, c + 0.06, 0.16, 0.24, 0.2, 0.05, 5); for (const s of [-1, 1]) o.arc(TRIM, s * 0.16, h - 0.12, 0, 0.055, 0.13, 0.22, 0, Math.PI * 2, 8); q.add(o, 0, 0, 0, a); }
    q.box(TRIM, -0.25, 0.25, h - 0.08, h, -0.25, 0.25, true);
  });
}

/** three floors of glass between columns on a slab that two atlantes carry (listed as sculptures) */
export const oriel = (p: Part, x: number, z0: number): void => stamp(p, 'oriel', x, 0, z0, (q) => {
  const box: Pt2[] = [[-B, 0], [-B, D], [B, D], [B, 0]];
  const posts: Pt2[] = [[-B - 0.0, 0], [-B, D + 0.04], [-B + 0.5, D + 0.04]];
  void posts;
  const ring = (y: number, prof: Pt2[]): void => q.run(box, prof.map(([d, v]): Pt2 => [d, y + v]), TRIM);
  // underside with coffers
  q.box(TRIM, -B, B, 7.6, 7.76, 0, D, true);
  ring(7.6, [[0, 0], [0.05, 0.03], [0.07, 0.14], [0.2, 0.22], [0.26, 0.36], [0.26, 0.48], [0.04, 0.56]]);
  q.detail(0.08, () => { for (const [a, b, c, d] of [[-0.9, 0.9, 0.16, 0.24], [-0.9, 0.9, 0.76, 0.84], [-0.9, -0.82, 0.16, 0.84], [0.82, 0.9, 0.16, 0.84]]) q.box(TRIM, a, b, 7.54, 7.6, c, d, true); rosette(q, TRIM, 0, 0, 0, 0.01); });
  for (const s of [-1, 1]) {
    // heavy scroll that rests on the atlas, tapering foot below
    const c = s * 1.32;
    scroll(q, TRIM, c, 6.72, 7.58, 0.04, 0.86, 0.36);
    q.box(TRIM, c - 0.26, c + 0.26, 7.5, 7.62, 0, 1.0);
    const [a, b, y0, y1] = [0.19, 0.3, 4.24, 5.5];
    q.prism(TRIM, [[c - a, y0], [c + a, y0], [c + b, y1], [c - b, y1]], 0, 0.32);
    q.detail(0.05, () => { for (let i = -2; i <= 2; i++) q.prism(TRIM, [[c + i * 0.075 - 0.025, y0 + 0.12], [c + i * 0.075 + 0.025, y0 + 0.12], [c + i * 0.12 + 0.036, y1 - 0.08], [c + i * 0.12 - 0.036, y1 - 0.08]], 0.32, 0.36); });
    q.box(TRIM, c - 0.26, c + 0.26, 4.18, 4.32, 0, 0.4); q.box(TRIM, c - 0.36, c + 0.36, 5.46, 5.56, 0, 0.42, true);
  }
  const floors: Array<{ foot: number; lo: number; hi: number; top: number; kind: 0 | 1 | 2 }> = [
    { foot: 8.1, lo: 9.0, hi: 11.08, top: 12.55, kind: 0 }, { foot: 12.5, lo: 13.78, hi: 16.52, top: 18.0, kind: 1 }, { foot: 17.9, lo: 18.72, hi: 20.62, top: 21.5, kind: 2 }];
  for (const [i, f] of floors.entries()) {
    const arch = i === 2;
    const face = (r: Part, l: number, wins: Win[]): void => {
      r.wall(TRIM, 0, l, f.foot, f.top, wins, 0, 0.24);
      for (const w of wins) { r.pane(w, -0.2, SASH, 1, 2, 0.06, GLASS); if (arch) archivolt(r, TRIM, w.x, w.hi - w.w / 2, [[w.w / 2, w.w / 2 + 0.05, 0.04], [w.w / 2 + 0.05, w.w / 2 + 0.11, 0.07]]); if (hash(w.x + i, 3) < 0.6) r.flat('#e6e2d6', w.x - w.w / 2 + 0.07, w.x + w.w / 2 - 0.07, w.lo + (w.hi - w.lo) * 0.5, w.hi - (arch ? w.w / 2 : 0.07), -0.185, 0.88); }
    };
    // flanks with one narrow window, front with two
    q.on([-B, 0], [-B, D], (r, l) => face(r, l, [{ x: l * 0.4, w: 0.52, lo: f.lo, hi: f.hi, arch }]));
    q.on([B, D], [B, 0], (r, l) => face(r, l, [{ x: l * 0.6, w: 0.52, lo: f.lo, hi: f.hi, arch }]));
    q.on([-B, D], [B, D], (r) => {
      face(r, 2 * B, [-0.7, 0.7].map((u) => ({ x: B + u, w: 0.95, lo: f.lo, hi: f.hi, arch })));
      // pilaster between the two lights
      r.box(TRIM, B - 0.14, B + 0.14, f.lo - 0.02, f.hi - (arch ? 0.42 : 0), 0, 0.09); r.box(TRIM, B - 0.18, B + 0.18, f.lo - 0.02, f.lo + 0.12, 0, 0.13); r.box(TRIM, B - 0.18, B + 0.18, f.hi - (arch ? 0.52 : 0.14), f.hi - (arch ? 0.4 : 0), 0, 0.14);
      if (i === 1) r.box(TRIM, B - 0.1, B + 0.1, f.lo + 0.2, f.lo + 0.9, 0.09, 0.13);
    });
    for (const s of [-1, 1]) {
      shaft(q, s * (B - 0.18), D + 0.08, f.lo, f.hi + 0.12, f.kind);
      // half column where the flank meets the wall
      q.box(TRIM, s * (B + 0.05) - 0.08, s * (B + 0.05) + 0.08, f.lo, f.hi + 0.1, 0, 0.2);
    }
    // parapet: posts under the columns, ornament between
    const [y0, y1] = [f.foot + (i ? 0.42 : 0.12), f.lo - 0.1];
    const path: Pt2[] = [[-B, 0], [-B, D - 0.44], [-B - 0.07, D - 0.44], [-B - 0.07, D + 0.32], [-B + 0.46, D + 0.32], [-B + 0.46, D + 0.02], [B - 0.46, D + 0.02], [B - 0.46, D + 0.32], [B + 0.07, D + 0.32], [B + 0.07, D - 0.44], [B, D - 0.44], [B, 0]];
    q.run(path, [[0, y0 - 0.02], [0.03, y0], [0.03, y0 + 0.08], [0, y0 + 0.1], [0, y1 - 0.02], [0.05, y1], [0.07, y1 + 0.08], [0, y1 + 0.12], [-0.3, y1 + 0.12]], TRIM);
    const [c, h] = [(y0 + y1) / 2 + 0.03, y1 - y0 - 0.16];
    for (const s of [-1, 1]) {
      const u = s * (B - 0.2);
      if (i === 0) stud2(q, u, c, D + 0.32, h * 0.36); else if (i === 1) { for (const e of [-1, 1]) q.arc(TRIM, u + e * 0.1, c - 0.02, 0.05, 0.095, D + 0.32, D + 0.36, e < 0 ? Math.PI * 0.5 : -Math.PI * 0.5, e < 0 ? Math.PI * 1.5 : Math.PI * 0.5, 8); } else arabesque(q, TRIM, u, c, D + 0.32, 0.34, h, 0.03);
      for (const e of [-1, 1]) { const v = s * 0.62 + e * 0.3; void v; }
      if (i === 0) mask(q, TRIM, s * 0.62, c, D + 0.03, h * 0.7); else if (i === 1) for (const e of [-1, 1]) { const v = s * 0.62 + e * 0.32; q.detail(0.05, () => q.prism(TRIM, [[v - 0.14, c], [v, c - 0.12], [v + 0.14, c], [v, c + 0.12]], D + 0.02, D + 0.05)); } else { q.arc(TRIM, s * 0.7, c, 0.07, 0.13, D + 0.02, D + 0.05, 0, Math.PI * 2, 12); rosette(q, TRIM, s * 0.7, c, D + 0.03, 0.07); }
      q.detail(0.05, () => { for (const [a, b, d, e] of [[0.18, 1.12, c - h / 2, c - h / 2 + 0.03], [0.18, 1.12, c + h / 2 - 0.03, c + h / 2]]) q.box(TRIM, Math.min(s * a, s * b), Math.max(s * a, s * b), d, e, D + 0.02, D + 0.05); q.box(TRIM, s * 0.18 - 0.015, s * 0.18 + 0.015, c - h / 2, c + h / 2, D + 0.02, D + 0.05); });
    }
    // entablature: stands forward over the columns, garlands in the frieze of the middle floor
    const t = f.hi + 0.12;
    const e = f.top - (i === 2 ? 0 : 0.02);
    q.run(path, [[-0.1, t], [0.0, t], [0.0, t + 0.12], [0.03, t + 0.13], [0.03, t + 0.22], [-0.02, t + 0.25], [-0.02, e - 0.42], [0.05, e - 0.38], [0.05, e - 0.28], [0.18, e - 0.2], [0.24, e - 0.08], [0.24, e], [-0.05, e + 0.08]], TRIM);
    if (i === 1) for (const s of [-1, 1]) { festoon(q, TRIM, s * 0.12, s * 1.12, t + 0.56, D + 0.03, 0.2, 0.07); rosette(q, TRIM, s * 0.06, t + 0.6, D + 0.02, 0.08); }
    if (i === 1) q.dentils(TRIM, -B, B, e - 0.38, e - 0.28, D, D + 0.12, 0.13, 0.07);
    if (i === 2) q.dentils(TRIM, -B, B, e - 0.38, e - 0.29, D, D + 0.12, 0.13, 0.07);
    q.volume([[-B - 0.24, 0], [-B - 0.24, D + 0.3], [B + 0.24, D + 0.3], [B + 0.24, 0]], e, e + 0.06, 'metal#8f9695', null);
  }
  // segment gable broken round a shield, lead behind it
  const y = 21.52;
  for (const s of [-1, 1]) {
    const line = Array.from({ length: 9 }, (_, i): Pt2 => { const u = 1.86 - (1.5 * i) / 8; return [s * u, 0.86 * (1 - (u / 1.9) ** 2)]; });
    const o = s > 0 ? line.reverse() : line;
    crest(q, TRIM, 0, y, o, 0.3, D - 0.04, 0.1, TRIM); crest(q, TRIM, 0, y + 0.1, o, 0.3, D + 0.12, 0.1);
    strip(q, TRIM, spiral(s * 0.62, y + 0.3, 0.17, s > 0 ? 0.5 : 0, s * 1.4, 14), Array(15).fill(0.06), D * 0.25 + 0.28, 0.1);
    leaf(q, TRIM, [s * 0.8, y + 0.2], [s * 1.3, y + 0.1], 0.4, 0.55, 0.08, s * 0.1);
  }
  escutcheon(q, TRIM, 0, y + 0.52, D + 0.1, 0.7, 1.16);
  q.box(TRIM, -0.3, 0.3, y, y + 0.9, 0.3, D + 0.1);
  const roof: V3[] = [[-1.95, y, D + 0.1], [1.95, y, D + 0.1], [1.95, y, 0], [-1.95, y, 0]];
  const peak = Array.from({ length: 9 }, (_, i): V3 => { const u = -1.9 + (3.8 * i) / 8; return [u, y + 0.9 * (1 - (u / 1.95) ** 2) + 0.14, 0]; });
  for (let i = 0; i < 8; i++) { const [a, b] = [peak[i], peak[i + 1]]; q.quad('metal#8f9695', [a[0], a[1], D], [b[0], b[1], D], b, a); }
  void roof;
});
const stud2 = (p: Part, x: number, y: number, z: number, r: number): void => { p.detail(0.05, () => { for (const [a, b, c, d] of [[-1.3, 1.3, -1.3, -1.1], [-1.3, 1.3, 1.1, 1.3], [-1.3, -1.1, -1.3, 1.3], [1.1, 1.3, -1.3, 1.3]]) p.box(TRIM, x + a * r, x + b * r, y + c * r, y + d * r, z, z + 0.025); }); stud(p, x, y, z, r); };

/** pierced stone rail along a path: rings between two bands */
export function pierced(p: Part, path: Pt2[], y0: number, y1: number, ends = true): void {
  for (let i = 0; i + 1 < path.length; i++) p.on(path[i], path[i + 1], (q, l) => {
    q.box(TRIM, 0, l, y0, y0 + 0.1, -0.12, 0.12, true); q.box(TRIM, -0.02, l + 0.02, y1 - 0.12, y1, -0.15, 0.15, true);
    if (l < 0.25) { q.box(TRIM, 0, l, y0, y1, -0.09, 0.09, true); return; }
    const n = Math.max(1, Math.round(l / 0.44));
    const [c, r] = [(y0 + y1) / 2 - 0.01, (y1 - y0 - 0.2) / 2];
    for (let k = 0; k < n; k++) stamp(q, `ring${r.toFixed(2)}`, ((k + 0.5) * l) / n, c, 0, (t) => { for (const s of [0, Math.PI]) { const o = new Part(); o.arc(TRIM, 0, 0, r * 0.52, r * 0.86, 0, 0.09, 0, Math.PI * 2, 12); for (const e of [-1, 1]) { o.prism(TRIM, [[e * 0.22 - 0.06, -r], [e * 0.22 + 0.06, -r], [e * 0.22 + 0.035, 0], [e * 0.22 - 0.035, 0]], 0, 0.08); o.prism(TRIM, [[e * 0.22 - 0.035, 0], [e * 0.22 + 0.035, 0], [e * 0.22 + 0.06, r], [e * 0.22 - 0.06, r]], 0, 0.08); } t.add(o, 0, 0, 0, s); } });
  });
  void ends;
}

/** six smooth columns on pedestals before the gate, entablature with a balcony that bows out in the middle, second balcony on three scrolls */
export function portal(p: Part, c: number, hotel: boolean): void {
  const [ped, foot, cap, ent] = [2.14, 2.26, 6.76, 7.82];
  const at = (u: number): number => c + u;
  // wall of the gate, a hand behind the front
  const [r, spring] = [0.98, 4.62];
  const door: Win = { x: c, w: 2 * r, lo: 0.2, hi: spring + r, arch: true };
  p.wall(LIGHT, at(-1.3), at(1.3), 0.2, 7.4, [door], -0.23, 0.55);
  for (const s of [-1, 1]) p.quad(LIGHT, ...((s < 0 ? [[at(-1.3), 0.2, 0], [at(-1.3), 0.2, -0.23], [at(-1.3), 7.4, -0.23], [at(-1.3), 7.4, 0]] : [[at(1.3), 0.2, -0.23], [at(1.3), 0.2, 0], [at(1.3), 7.4, 0], [at(1.3), 7.4, -0.23]]) as [V3, V3, V3, V3]));
  archivolt(p, TRIM, c, spring, [[r, r + 0.12, 0.05], [r + 0.12, r + 0.24, 0.09]], -0.23, 0, Math.PI, 24);
  for (const s of [-1, 1]) { const [a, b] = [at(s * r), at(s * 1.28)]; p.box(TRIM, Math.min(a, b), Math.max(a, b), 0.2, spring - 0.14, -0.23, -0.14); p.box(TRIM, Math.min(a, b) - 0.04, Math.max(a, b) + 0.02, spring - 0.14, spring, -0.23, -0.08); }
  // carved group over the arch is a spray of leaves round a shield here
  foliage(p, TRIM, c, spring + r + 0.42, 2.1, 1.0, -0.2);
  escutcheon(p, TRIM, c, spring + r + 0.5, -0.1, 0.72, 1.0);
  // doors: glazed upper panels, glass fan
  const z = -0.68;
  p.pane({ x: c, w: 2 * r, lo: spring + 0.02, hi: spring + r, arch: true }, z, SASH, 2, 0, 0.07, GLASS);
  p.box('#3b2f26', at(-r), at(r), spring - 0.22, spring + 0.04, z, z + 0.16);
  for (const s of [-1, 1]) {
    const w: Win = { x: at(s * 0.49), w: 0.62, lo: 1.35, hi: spring - 0.5 };
    p.wall('#4a3a2e', Math.min(c, at(s * r)), Math.max(c, at(s * r)), 0.2, spring - 0.2, [w], z + 0.06, 0.06);
    p.pane(w, z, '#4a3a2e', 1, 3, 0.04, GLASS);
    p.box('#574537', w.x - 0.3, w.x + 0.3, 0.42, 1.18, z + 0.06, z + 0.1); p.box('#4a3a2e', w.x - 0.2, w.x + 0.2, 0.52, 1.08, z + 0.1, z + 0.13);
  }
  p.box('#4a3a2e', c - 0.05, c + 0.05, 0.2, spring - 0.2, z + 0.06, z + 0.13);
  p.detail(0.03, () => p.limb('metal#b79a56', [c + 0.12, 1.05, z + 0.16], [c + 0.12, 1.45, z + 0.16], 0.018, 0.018, 7));
  p.box('#a29b8d', at(-1.28), at(1.28), 0.02, 0.24, -0.7, 0.62, true);
  // pedestals: single at the ends, pairs beside the gate
  for (const s of [-1, 1]) for (const [u, w, cols] of [[5.72, 1.05, [0]], [2.35, 2.1, [-0.52, 0.52]]] as Array<[number, number, number[]]>) {
    const m = at(s * u);
    const path: Pt2[] = [[m - w / 2, 0], [m - w / 2, 1.0], [m + w / 2, 1.0], [m + w / 2, 0]];
    p.run(path, [[0.12, 0.02], [0.12, 0.85], [0.07, 0.93], [0, 0.98], [0, ped - 0.24], [0.05, ped - 0.2], [0.05, ped - 0.12], [0.12, ped - 0.08], [0.12, ped], [-0.35, ped + 0.02]], WALL);
    p.box(WALL, m - w / 2 + 0.05, m + w / 2 - 0.05, ped - 0.05, ped + 0.012, 0, 0.95, true);
    p.detail(0.05, () => { for (const [a, b, d, e] of [[-w / 2 + 0.14, w / 2 - 0.14, 1.1, 1.13], [-w / 2 + 0.14, w / 2 - 0.14, 1.75, 1.78], [-w / 2 + 0.14, -w / 2 + 0.17, 1.1, 1.78], [w / 2 - 0.17, w / 2 - 0.14, 1.1, 1.78]]) p.box(WALL, m + a, m + b, d, e, 1.0, 1.02); });
    for (const k of cols) stamp(p, 'tuscan', m + k, ped, 0.56, (q) => {
      const h = cap - ped;
      q.box(LIGHT, -0.5, 0.5, 0, 0.12, -0.5, 0.5, true);
      q.lathe(LIGHT, [[0.49, 0.12], [0.52, 0.18], [0.49, 0.26], [0.44, 0.28], [0.4, 0.36], [0.405, h * 0.32], [0.38, h * 0.66], [0.345, h - 0.46], [0.375, h - 0.44], [0.375, h - 0.4], [0.345, h - 0.38], [0.345, h - 0.24], [0.42, h - 0.12], [0.42, h - 0.1]], 0, 0, 26);
      q.box(LIGHT, -0.45, 0.45, h - 0.1, h, -0.45, 0.45, true);
    });
    // pilasters behind the columns
    for (const k of cols) { p.box(LIGHT, m + k - 0.4, m + k + 0.4, 0.2, cap, 0, 0.12); p.box(LIGHT, m + k - 0.45, m + k + 0.45, cap - 0.12, cap, 0, 0.17); }
  }
  void foot;
  // architrave and frieze with small brackets lie on the columns, open over the gate
  for (const s of [-1, 1]) {
    const [a, b] = [Math.min(at(s * 1.3), at(s * 6.28)), Math.max(at(s * 1.3), at(s * 6.28))];
    p.box(LIGHT, a, b, cap, 7.34, 0, 1.0, true);
    const path: Pt2[] = [[a, 0], [a, 1.0], [b, 1.0], [b, 0]];
    p.run(path, [[0, cap], [0.03, cap + 0.02], [0.03, cap + 0.2], [0.07, cap + 0.22], [0.07, cap + 0.3], [0, cap + 0.32]], LIGHT);
    const n = 9;
    for (let i = 0; i < n; i++) stamp(p, 'mutule', a + ((i + 0.5) * (b - a)) / n, 7.06, 1.0, (q) => { bracket(q, TRIM, 0, 0, 0.3, 0, 0.2, 0.2); q.detail(0.04, () => { for (const e of [-0.06, 0, 0.06]) q.box(TRIM, e - 0.02, e + 0.02, -0.08, 0.02, 0, 0.05); }); });
  }
  const bow = Array.from({ length: 13 }, (_, i): Pt2 => { const a = Math.PI * (1 - i / 12); return [at(Math.cos(a) * 1.55), 1.0 + Math.sin(a) * 0.72]; });
  const edge: Pt2[] = [[at(-6.28), 0], [at(-6.28), 1.0], ...bow, [at(6.28), 1.0], [at(6.28), 0]];
  p.run(edge, [[0, 7.34], [0.2, 7.38], [0.2, 7.46], [0.3, 7.52], [0.32, 7.62], [0.38, 7.7], [0.38, ent], [-0.1, ent + 0.03]], TRIM);
  p.volume([[at(-6.5), 0], ...edge.slice(1, -1).map(([x, y]): Pt2 => [x, y + 0.2]), [at(6.5), 0]], 7.36, ent + 0.02, '#b9b3a5', TRIM);
  // shell-shaped bowl under the bow
  p.curve(() => { const rows = [[0.0, 6.62, 0.15], [0.4, 6.72, 0.5], [0.72, 6.96, 0.82], [0.95, 7.36, 1.0]]; for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i < 24; i++) { const v = (k: number, [f, y, g]: number[]): V3 => { const a = Math.PI * (1 - k / 24); const rib = 1 + 0.05 * Math.cos(k * Math.PI); return [at(Math.cos(a) * 1.5 * Math.max(0.12, f) * rib), y, 0.25 + Math.sin(a) * 1.42 * g * rib]; }; p.quad(TRIM, v(i, rows[j]), v(i + 1, rows[j]), v(i + 1, rows[j + 1]), v(i, rows[j + 1]), i % 2 ? 1.04 : 0.92); } });
  palmette(p, TRIM, c, 6.36, 0.36, 0.5, 0.4, 0.1, 7);
  // rail with posts at the ends
  const rail: Pt2[] = [[at(-6.36), 0], [at(-6.36), 0.62]];
  const back: Pt2[] = [[at(6.36), 0.62], [at(6.36), 0]];
  pierced(p, [...rail], ent, 8.48); pierced(p, [...back], ent, 8.48);
  pierced(p, [[at(-5.2), 1.12], [at(-1.62), 1.12]], ent, 8.48); pierced(p, [[at(1.62), 1.12], [at(5.2), 1.12]], ent, 8.48);
  const front = Array.from({ length: 7 }, (_, i): Pt2 => { const a = Math.PI * (1 - i / 6); return [at(Math.cos(a) * 1.62), 1.12 + Math.sin(a) * 0.72]; });
  pierced(p, front, ent, 8.48);
  for (const s of [-1, 1]) {
    const m = at(s * 5.78);
    p.box(TRIM, m - 0.6, m + 0.6, ent, 8.42, 0.62, 1.22, true); p.run([[m - 0.6, 0.62], [m - 0.6, 1.22], [m + 0.6, 1.22], [m + 0.6, 0.62]], [[0, 8.34], [0.05, 8.36], [0.05, 8.48], [-0.3, 8.49]], TRIM); p.box(TRIM, m - 0.6, m + 0.6, 8.38, 8.48, 0.62, 1.2, true);
    stud2(p, m, 8.12, 1.22, 0.16);
    p.box(TRIM, at(s * 1.62) - 0.1, at(s * 1.62) + 0.1, ent, 8.46, 1.0, 1.24, true);
  }
  // second balcony, three axes wide, on three heavy scrolls
  const [h, d] = [2.86, 1.2];
  for (const u of [-2.5, 0, 2.5]) stamp(p, 'great scroll', at(u), 0, 0, (q) => { scroll(q, TRIM, 0, 10.7, 11.98, 0.04, 1.02, 0.42); q.box(TRIM, -0.28, 0.28, 11.9, 12.04, 0, 1.12); palmette(q, TRIM, 0, 10.6, 0.1, 0.36, 0.34, 0.08, 7); });
  p.box(TRIM, at(-h), at(h), 12.0, 12.4, 0, d, true);
  p.run([[at(-h), 0], [at(-h), d], [at(h), d], [at(h), 0]], [[0, 12.0], [0.05, 12.04], [0.05, 12.14], [0.16, 12.24], [0.22, 12.36], [0.22, 12.48], [-0.1, 12.5]], TRIM);
  for (const s of [-1, 1]) {
    const m = at(s * (h - 0.28));
    p.box(TRIM, m - 0.27, m + 0.27, 12.46, 13.14, d - 0.44, d + 0.08, true); p.box(TRIM, m - 0.32, m + 0.32, 13.06, 13.2, d - 0.48, d + 0.13, true); stud2(p, m, 12.78, d + 0.08, 0.15);
    p.on(s < 0 ? [at(-h + 0.12), 0] : [at(h - 0.12), d - 0.44], s < 0 ? [at(-h + 0.12), d - 0.44] : [at(h - 0.12), 0], (q, l) => q.balustrade(TRIM, 0, l, 12.48, 0.72, -0.05, 0.24, 0.2));
  }
  p.balustrade(TRIM, at(-h + 0.56), at(-0.14), 12.48, 0.72, d - 0.14, 0.25, 0.22); p.balustrade(TRIM, at(0.14), at(h - 0.56), 12.48, 0.72, d - 0.14, 0.25, 0.22);
  p.box(TRIM, at(-0.14), at(0.14), 12.48, 13.2, d - 0.24, d + 0.04, true);
  if (hotel) dressed(p, c, at); else {
    // steel rails that were set on top of the stone one
    for (const y of [8.66, 8.84, 9.0]) { const o = [[at(-6.3), 1.0], [at(-1.62), 1.0], ...front.map(([x, v]): Pt2 => [x, v - 0.12]), [at(1.62), 1.0], [at(6.3), 1.0]] as Pt2[]; for (let i = 0; i + 1 < o.length; i++) p.limb('#d9d9d4', [o[i][0], y, o[i][1]], [o[i + 1][0], y, o[i + 1][1]], 0.018, 0.018, 5); }
    for (const u of [-6.3, -4.7, -3.1, -1.62, 1.62, 3.1, 4.7, 6.3]) p.limb('#d9d9d4', [at(u), 8.48, 1.0], [at(u), 9.0, 1.0], 0.02, 0.02, 5);
    p.box('#cfc8b6', at(-2.0) - 0.55, at(-2.0) + 0.55, 1.5, 1.92, 1.0, 1.04); p.text('#3b3b3b', 'COINVEST', at(-2.0), 1.64, 0.13, 1.045, 0.005);
  }
}

/** cloth banner across the front between two arms, lettered on both sides */
function banner(p: Part, x: number, y0: number, y1: number, z0: number, z1: number): void {
  const w = z1 - z0;
  for (const s of [0, 1]) p.on(s ? [x + 0.02, z1] : [x - 0.02, z0], s ? [x + 0.02, z0] : [x - 0.02, z1], (q) => cloth(q, w / 2, y0, y1, w));
  for (const y of [y0 - 0.06, y1 + 0.06]) p.box('#59616a', x - 0.05, x + 0.05, y - 0.05, y + 0.05, 0, z1 + 0.06, true);
}
function cloth(q: Part, x: number, y0: number, y1: number, w: number): void {
  const n = 14;
  q.curve(() => { for (let i = 0; i < 6; i++) for (let j = 0; j < n; j++) { const v = (a: number, b: number): V3 => [x - w / 2 + (w * a) / 6, y0 + ((y1 - y0) * b) / n, 0.02 + 0.018 * Math.sin(a * 2.1 + b * 0.4) * Math.sin((Math.PI * b) / n)]; q.quad(RED, v(i, j), v(i + 1, j), v(i + 1, j + 1), v(i, j + 1)); } });
  const c = y0 + (y1 - y0) * 0.5;
  const k = w / 1.1;
  q.tri('#ece4d6', [x - 0.24 * k, c + 0.55 * k, 0.05], [x + 0.24 * k, c + 0.55 * k, 0.05], [x + 0.02, c + 0.8 * k, 0.05]);
  for (const [i, s] of ['HOTEL', 'RATHAUS', 'PARK'].entries()) q.text('#ece4d6', s, x, c + (0.26 - i * 0.24) * k, 0.16 * k, 0.045, 0.004, 6.4, true);
}
/** what the hotel in no. 17 adds: banners, awnings, round canopy over the door */
function dressed(p: Part, c: number, at: (u: number) => number): void {
  for (const s of [-1, 1]) banner(p, at(s * 2.92), 13.4, 21.2, 0.22, 1.32);
  for (const k of [-1.5, -0.5, 0.5, 1.5]) {
    const x = at(k * 2.87);
    p.quad(RED, [x - 0.72, 10.35, 0.85], [x + 0.72, 10.35, 0.85], [x + 0.72, 11.0, 0.14], [x - 0.72, 11.0, 0.14]); p.quad(RED, [x + 0.72, 10.35, 0.85], [x - 0.72, 10.35, 0.85], [x - 0.72, 11.0, 0.14], [x + 0.72, 11.0, 0.14], 0.7);
    for (const s of [-1, 1]) { const t: V3[] = [[x + s * 0.72, 10.35, 0.85], [x + s * 0.72, 11.0, 0.14], [x + s * 0.72, 10.35, 0.14]]; p.tri(RED, t[0], t[1], t[2], 0.85); p.tri(RED, t[0], t[2], t[1], 0.85); }
    // scalloped edge
    for (let i = 0; i < 9; i++) { const a = x - 0.72 + i * 0.16; p.prism(RED, [[a, 10.36], [a, 10.2], [a + 0.08, 10.14], [a + 0.16, 10.2], [a + 0.16, 10.36]], 0.84, 0.86); }
  }
  for (const s of [-1, 1]) { const x = at(s * 1.83); p.on([x - 0.28, 1.1], [x + 0.28, 1.1], (q) => cloth(q, 0.28, 2.55, 4.75, 0.56)); for (const y of [2.52, 4.78]) p.limb('#59616a', [x - 0.34, y, 1.1], [x + 0.34, y, 1.1], 0.025, 0.025, 6); }
  // barrel canopy
  p.curve(() => { for (let i = 0; i < 12; i++) { const v = (k: number, z: number): V3 => { const a = (k / 12) * Math.PI; return [c - Math.cos(a) * 1.02, 3.0 + Math.sin(a) * 1.06, z]; }; p.quad(RED, v(i, 1.55), v(i, -0.1), v(i + 1, -0.1), v(i + 1, 1.55)); p.quad(RED, v(i, -0.1), v(i, 1.55), v(i + 1, 1.55), v(i + 1, -0.1), 0.6); p.tri(RED, [c, 3.0, 1.55], v(i + 1, 1.55), v(i, 1.55)); p.tri(RED, [c, 3.0, 1.54], v(i, 1.54), v(i + 1, 1.54), 0.6); } });
  for (let i = 0; i < 12; i++) { const a = c - 1.02 + i * 0.17; p.prism(RED, [[a, 3.02], [a, 2.86], [a + 0.085, 2.8], [a + 0.17, 2.86], [a + 0.17, 3.02]], 1.53, 1.56); }
  // clipped bushes in tubs beside the way in
  for (const s of [-1, 1]) for (const u of [1.12, 3.72]) stamp(p, 'bush', at(s * u), 0.2, 1.2, (q) => { q.box('#4b4f52', -0.26, 0.26, 0, 0.6, -0.26, 0.26, true); for (let i = 0; i < 16; i++) { const [a, h] = [i * 2.4, 0.72 + (i % 8) * 0.12]; const r = 0.22 * Math.sin(0.5 + (i % 8) * 0.33); q.ball(i % 3 ? '#4a6038' : '#3d5230', [Math.sin(a) * r, h, Math.cos(a) * r], [0.17, 0.2, 0.17], 6); } });
}

export { bevel, capital, glazing, HW, LOW, rough, ROWS, shell, smooth, WALL, cloth };

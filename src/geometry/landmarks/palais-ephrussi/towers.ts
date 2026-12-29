import type { Pt2 } from '../../../types';
import { Part, type V3, type Win } from '../../heroes/iconicKit';
import { festoon, leaf, mask, palmette } from '../../heroes/ringOrnament';
import { spiral, strip } from '../../heroes/palaceKit';
import { band, boss, garland, steps } from '../universitaet/light';
import { along, C, headCapital, sashes, stamp, teeth, vine } from './kit';
import { first, ground, mainStorey, portal, Y } from './storeys';

/** Corner towers: a portal with a balcony, one wide window in each storey, and above the main cornice a tall storey with a half-round window. */
export const TOP = 29.25;
const T = { ped: 21.6, base: 21.92, pil: 26.83, cap: 27.5, wall: 28.45 };
/** axes of the inner pilasters from the middle */
const IN = 1.89;

export function lower(p: Part, L: number, seed: number, sign: string): void {
  const c = L / 2;
  const free = c - 2.065;
  const panel: Pt2 = free > 1.8 ? [0.42, 1.66] : [0.4, 1.05];
  const door = [{ x: c, r: 1.1, ys: 3.73, kind: 'door' as const }];
  ground(p, 0, L, { arches: door, smooth: [[c - 2.065, c + 2.065]], panels: [panel, [L - panel[1], L - panel[0]]], seed, sign });
  portal(p, [c - 1.665, c + 1.665], door);
  first(p, 0, L, [c], 1.57, 1.19, 0.27, seed);
  mainStorey(p, 0, L, [0.34, c - IN, c + IN, L - 0.34], [c], 1.5, 1.36, 1.11, 0.25);
}

/** storey above the main cornice, on the two street sides */
export function upper(p: Part, L: number): void {
  const c = L / 2;
  const W = -0.13;
  const y0 = Y.main1 - 0.06;
  const half = IN - 0.33;
  // field between the pilasters stands open for the window with its lunette
  p.wall(C.cream, 0, c - half, y0, T.wall, [], W);
  p.wall(C.cream, c + half, L, y0, T.wall, [], W);
  const door: Win = { x: c, w: 1.06, lo: y0, hi: 23.84 };
  p.wall(C.cream, c - half, c + half, y0, 24.86, [door], -0.42, 0.24);
  sashes(p, door, -0.64);
  for (const s of [-1, 1]) {
    const x = c + s * half;
    const e: V3[] = [[x, y0, s < 0 ? W : -0.42], [x, y0, s < 0 ? -0.42 : W], [x, T.cap, s < 0 ? -0.42 : W], [x, T.cap, s < 0 ? W : -0.42]];
    p.quad(C.cream, ...(e as [V3, V3, V3, V3]), 0.9);
    // tapering shafts for the herms, with a side post beside each
    const h = c + s * 0.77;
    const a = [0.13, 0.17];
    const q = (k: number, y: number, z: number): V3 => [h + k, y, z];
    const [z0, z1] = [-0.42, -0.16];
    p.quad(C.pale, q(-a[0], 21.1, z1), q(a[0], 21.1, z1), q(a[1], 22.9, z1 + 0.03), q(-a[1], 22.9, z1 + 0.03));
    p.quad(C.pale, q(a[0], 21.1, z1), q(a[0], 21.1, z0), q(a[1], 22.9, z0), q(a[1], 22.9, z1 + 0.03), 0.9);
    p.quad(C.pale, q(-a[0], 21.1, z0), q(-a[0], 21.1, z1), q(-a[1], 22.9, z1 + 0.03), q(-a[1], 22.9, z0), 0.9);
    p.box(C.pale, h - 0.2, h + 0.2, y0, 21.1, z0, z1 + 0.05);
    p.box(C.pale, h - 0.18, h + 0.18, 22.9, 23.0, z0, z1 + 0.02);
    const g = c + s * 1.4;
    p.box(C.cream, g - 0.13, g + 0.13, y0, 23.84, -0.42, -0.26);
    p.run([[g - 0.13, -0.26], [g + 0.13, -0.26]], [[0.02, 23.72], [0.06, 23.78], [0.09, 23.84], [0, 23.9]], C.terra);
  }
  // beam under the lunette
  p.run([[c - half, -0.42], [c + half, -0.42]], [[0.24, 24.02], [0.24, 24.14], [0.26, 24.15], [0.26, 24.28], [0.3, 24.33], [0.24, 24.36], [0.24, 24.5], [0.27, 24.52], [0.27, 24.66], [0.36, 24.7], [0.4, 24.78], [0.4, 24.84], [-0.1, 24.92]], C.cream);
  p.quad(C.cream, [c - half, 24.02, -0.42], [c + half, 24.02, -0.42], [c + half, 24.02, -0.18], [c - half, 24.02, -0.18], 0.8);
  teeth(p, C.cream, [[c - half, -0.15], [c + half, -0.15]], 24.53, 24.65, 0, 0.06, 0.13);
  lunette(p, c, half);
  // underside of the beam where the wall below stands back
  p.quad(C.cream, [0, T.cap, W - 0.2], [L, T.cap, W - 0.2], [L, T.cap, 0], [0, T.cap, 0], 0.8);
  // pilasters on pedestals, the outer ones with sunk fields between
  const pils = [0.34, c - IN, c + IN, L - 0.34];
  p.run([[0, W], [c - half, W]], [[0.07, y0], [0.07, T.ped - 0.12], [0.13, T.ped - 0.05], [0.13, T.ped], [0, T.ped + 0.04]], C.cream);
  p.run([[c + half, W], [L, W]], [[0.07, y0], [0.07, T.ped - 0.12], [0.13, T.ped - 0.05], [0.13, T.ped], [0, T.ped + 0.04]], C.cream);
  for (const x of pils) stamp(p, 'attic-pilaster', x, 0, W, (q) => {
    const d = -W;
    const a: Pt2[] = [[-0.34, 0], [0.34, 0]];
    q.run(a, [[d + 0.12, y0], [d + 0.12, T.ped - 0.14], [d + 0.17, T.ped - 0.06], [d + 0.2, T.ped], [0, T.ped + 0.04]], C.cream);
    q.run(a, [[d + 0.1, T.ped + 0.02], [d + 0.1, T.ped + 0.1], [d + 0.06, T.ped + 0.13], [d + 0.07, T.ped + 0.2], [d + 0.02, T.ped + 0.24], [d, T.base]], C.cream);
    q.box(C.cream, -0.34, 0.34, T.ped + 0.2, T.pil, 0, d);
    headCapital(q, C.terra, 0, T.pil, T.cap, 0.66, d);
  });
  for (const [a, b] of [[0.68, c - IN - 0.34], [c + IN + 0.34, L - 0.68]]) {
    // band half way up and a frame above it
    p.run([[a, W], [b, W]], [[0.02, 24.6], [0.06, 24.63], [0.04, 24.72], [0.09, 24.78], [0.09, 24.84], [0, 24.87]], C.cream);
    if (b - a > 0.3) for (const [l, r, lo, hi] of [[a + 0.06, a + 0.1, 24.98, 26.72], [b - 0.1, b - 0.06, 24.98, 26.72], [a + 0.1, b - 0.1, 24.98, 25.02], [a + 0.1, b - 0.1, 26.68, 26.72]]) p.box(C.brickJoint, l, r, lo, hi, W, W + 0.025);
    swags(p, a, b, W);
  }
  architrave(p, 0, L);
  // railing bowed out before the window
  const bow = new Part();
  vine(bow, 0, 2.5, Y.main1 + 0.02, 0.84, 0);
  for (let i = 0; i < bow.pos.length; i += 3) bow.pos[i + 2] += 0.34 * (1 - (bow.pos[i] / 1.25) ** 2);
  p.add(bow, c, 0, 0.2);
  for (const s of [-1, 1]) p.on(s < 0 ? [c - 1.25, 0] : [c + 1.25, 0.2], s < 0 ? [c - 1.25, 0.2] : [c + 1.25, 0], (q, l) => { for (const y of [0.02, 0.44, 0.82]) q.box(C.gold, 0, l, Y.main1 + y, Y.main1 + y + 0.03, -0.012, 0.012, true); });
}

/** terracotta frieze between two capitals: a garland under leaves */
function swags(p: Part, a: number, b: number, W: number): void {
  p.box(C.terra, a - 0.02, b + 0.02, T.pil, T.cap, W, W + 0.05);
  const w = b - a;
  const n = Math.max(1, Math.round(w / 1.25));
  for (let i = 0; i < n; i++) {
    const [l, r] = [a + (i * w) / n, a + ((i + 1) * w) / n];
    const m = (l + r) / 2;
    const k = Math.min(1, (r - l) / 1.1);
    garland(p, C.terra, l + 0.1 * k, r - 0.1 * k, T.cap - 0.16, W + 0.06, 0.2 * k + 0.05, 0.075 * k + 0.02, 8);
    for (const s of [-1, 1]) leaf(p, C.terra, [m, T.pil + 0.06], [m + s * 0.4 * k, T.pil + 0.16], 0.4, W + 0.05, 0.05, s * 0.15);
    palmette(p, C.terra, m, T.cap - 0.2, W + 0.05, 0.3 * k, 0.17, 0.05, 5);
    if (i) mask(p, C.terra, l, T.pil + 0.4, W + 0.05, 0.4);
  }
}

function architrave(p: Part, a: number, b: number): void {
  p.run([[a, 0], [b, 0]], [[0, T.cap - 0.01], [0, T.cap + 0.13], [0.02, T.cap + 0.14], [0.02, T.cap + 0.3], [0.05, T.cap + 0.31], [0.05, T.cap + 0.38], [0.1, T.cap + 0.46], [0, T.cap + 0.5], [0, T.wall + 0.02]], C.cream);
}

/** half-round window in a heavy arch, the terracotta relief above it: garlands between heads, leaves, a head on the keystone */
function lunette(p: Part, c: number, half: number): void {
  const [y, r, R] = [24.9, 1.24, 1.5];
  const z = -0.3;
  const glass: Win = { x: c, w: r * 2, lo: y - 0.01, hi: y + r, arch: true };
  p.wall(C.cream, c - half, c + half, 24.84, T.cap, [glass], z, 0.24);
  p.pane(glass, z - 0.24, C.sash, 2, 0, 0.09, '#33434b');
  p.box(C.sash, c - 0.07, c + 0.07, y, y + r, z - 0.24, z - 0.13);
  p.box(C.sash, c - r * 0.93, c + r * 0.93, y + 0.46, y + 0.52, z - 0.24, z - 0.15);
  band(p, C.cream, c, y, steps(r, R).map(([a, h]): Pt2 => [a, h * 0.8 + z]), 0, Math.PI, 20);
  // ground of the relief: everything between the arch and the beam
  const m = C.terra;
  const n = 16;
  const at = (i: number): Pt2 => { const a = Math.PI - (Math.PI * i) / n; return [c + Math.cos(a) * R, y + Math.sin(a) * R]; };
  for (let i = 0; i < n; i++) { const [a, b] = [at(i), at(i + 1)]; if (Math.max(a[1], b[1]) > y + 0.5) p.quad(m, [...a, z + 0.06], [...b, z + 0.06], [b[0], T.cap, z + 0.06], [a[0], T.cap, z + 0.06], 0.78); }
  for (const s of [-1, 1]) {
    const q = c + s * (half - 0.02);
    p.quad(m, ...((s < 0 ? [[q, y + 0.55, z + 0.06], [c + s * R, y + 0.55, z + 0.06], [c + s * R, T.cap, z + 0.06], [q, T.cap, z + 0.06]] : [[c + s * R, y + 0.55, z + 0.06], [q, y + 0.55, z + 0.06], [q, T.cap, z + 0.06], [c + s * R, T.cap, z + 0.06]]) as [V3, V3, V3, V3]), 0.78);
    // two garlands on each side, heads where they hang, scrolling leaves below
    for (const [a, b, sag] of [[0.12, 0.72, 0.2], [0.8, 1.42, 0.24]]) garland(p, m, Math.min(c + s * a, c + s * b), Math.max(c + s * a, c + s * b), T.cap - 0.18, z + 0.08, sag, 0.085, 9);
    mask(p, m, c + s * 0.76, T.cap - 0.22, z + 0.07, 0.3);
    mask(p, m, c + s * 1.46, T.cap - 0.24, z + 0.06, 0.24);
    for (const [u, v, a, b] of [[0.35, 2.32, 0.62, 2.18], [0.7, 2.12, 0.98, 1.92], [1.36, 1.45, 1.46, 1.85], [1.3, 1.35, 1.48, 1.0], [1.2, 2.2, 1.45, 2.06], [1.05, 1.98, 1.35, 1.98]]) leaf(p, m, [c + s * u, y + v - 0.1], [c + s * a, y + b - 0.1], 0.5, z + 0.06, 0.07, s * 0.15);
    // acanthus scrolls that follow the arch, a flower in each
    for (const [u, v, k, t] of [[1.24, 1.66, 0.16, 0.1], [1.08, 1.98, 0.19, 0.35], [0.78, 2.17, 0.16, 0.45], [0.42, 2.27, 0.12, 0.5], [1.42, 1.22, 0.07, 0]]) {
      strip(p, m, spiral(c + s * u, y + v, k, s > 0 ? t : 0.5 - t, s * 1.4, 14), Array.from({ length: 15 }, (_, i) => 0.055 - i * 0.002), z + 0.06, 0.07);
      boss(p, m, c + s * u, y + v, z + 0.07, 0.045, 0.045, 0.06);
      for (let i = 0; i < 4; i++) { const a = (t + i * 0.25) * Math.PI * 2; leaf(p, m, [c + s * u + Math.cos(a) * k * 0.95, y + v + Math.sin(a) * k * 0.95], [c + s * u + Math.cos(a + 0.6) * k * 1.65, y + v + Math.sin(a + 0.6) * k * 1.65], 0.5, z + 0.055, 0.06, 0.18, true); }
    }
  }
  stamp(p, 'lunette-key', c, 0, z, (q) => {
    q.prism(m, [[-0.12, y + r - 0.04], [0.12, y + r - 0.04], [0.17, y + R + 0.12], [-0.17, y + R + 0.12]], 0, 0.26);
    mask(q, m, 0, y + r + 0.17, 0.24, 0.36);
    q.box(m, -0.21, 0.21, y + R + 0.12, y + R + 0.19, 0, 0.34);
  });
  festoon(p, m, c - 0.32, c + 0.32, T.cap - 0.12, z + 0.1, 0.12, 0.05);
}

/** side of a tower that rises over the roofs: smooth, with the frieze carried on */
export function plain(p: Part, L: number, y0: number, cap0 = true, cap1 = true): void {
  const W = -0.13;
  p.wall(C.cream, 0, L, y0, T.wall, [], W);
  const ends: Pt2 = [cap0 ? 0.68 : 0, cap1 ? L - 0.68 : L];
  for (const x of [...(cap0 ? [0.34] : []), ...(cap1 ? [L - 0.34] : [])]) {
    p.box(C.cream, x - 0.34, x + 0.34, y0, T.pil, W, 0);
    headCapital(p, C.terra, x, T.pil, T.cap, 0.66, 0);
  }
  swags(p, ends[0], ends[1], W);
  architrave(p, 0, L);
}

/** cornice round the whole tower with lions' heads on its gutter, low hipped roof of seamed sheet */
export function crown(p: Part, ring: Pt2[], hip: [Pt2, Pt2, number]): void {
  const w = T.wall;
  p.run(ring, [[0.0, w - 0.05], [0.04, w], [0.04, w + 0.15], [0.12, w + 0.17], [0.16, w + 0.24], [0.62, w + 0.27], [0.62, w + 0.4], [0.65, w + 0.42], [0.68, w + 0.52], [0.76, w + 0.7], [0.78, w + 0.74], [0.78, TOP + 0.03]], C.cream, true);
  teeth(p, C.cream, ring, w + 0.01, w + 0.14, 0.04, 0.11, 0.135, true);
  along(p, [...ring, ring[0]], 1.62, 'lion', w + 0.55, 0.66, (q) => { mask(q, C.terra, 0, 0, 0, 0.26, true); q.box(C.terra, -0.03, 0.03, -0.08, -0.04, 0.05, 0.16, true); });
  // roof: four faces to the short ridge, standing seams, edge with a drip
  const o = ring.map((_, i): Pt2 => { const [a, b, d] = [ring[(i + 3) % 4], ring[i], ring[(i + 1) % 4]]; const u = (s: Pt2, t: Pt2): Pt2 => { const l = Math.hypot(t[0] - s[0], t[1] - s[1]); return [(t[0] - s[0]) / l, (t[1] - s[1]) / l]; }; const [e, f] = [u(a, b), u(d, b)]; return [b[0] + (e[0] + f[0]) * 0.8, b[1] + (e[1] + f[1]) * 0.8]; });
  const [r0, r1, h] = hip;
  const tip = (q: Pt2): Pt2 => (Math.hypot(q[0] - r0[0], q[1] - r0[1]) < Math.hypot(q[0] - r1[0], q[1] - r1[1]) ? r0 : r1);
  p.faces(o.map((a, i) => { const b = o[(i + 1) % 4]; const [s, t] = [tip(a), tip(b)]; const f: V3[] = [[a[0], a[1], TOP + 0.05], [b[0], b[1], TOP + 0.05], [t[0], t[1], h]]; return s === t ? f : [...f, [s[0], s[1], h] as V3]; }), () => 'seam#a9b4b6', TOP, C.sheet);
  for (const a of o) { const t = tip(a); p.limb(C.sheet, [a[0], TOP + 0.07, a[1]], [t[0], h + 0.02, t[1]], 0.045, 0.045, 5); }
  p.limb(C.sheet, [r0[0], h + 0.02, r0[1]], [r1[0], h + 0.02, r1[1]], 0.05, 0.05, 5);
  p.limb('#6c7072', [r0[0], h, r0[1]], [r0[0], h + 2.6, r0[1]], 0.025, 0.012, 5);
}

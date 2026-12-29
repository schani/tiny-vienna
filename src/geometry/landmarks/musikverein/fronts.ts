import type { Pt2 } from '../../../types';
import { Part, type V3, type Win } from '../../heroes/iconicKit';
import { door, mirrored } from '../parlament/order';
import { boss } from '../universitaet/light';
import { archivolt, belly, box3, BUFF, carve, drop, eared, FOOT, gable, GLASS, GILT, ionic, IRON, JOINT, L, leafPilasterCap, leafy, PALE, RED, rough, SASH, stamp, swagPanel, TERRA, tuscan, victory, wrap } from './parts';

/** what stands in a bay of the ground floor */
export type Kind = 'window' | 'door' | 'shop' | 'portal' | 'blank' | 'none';
export interface Bay { x: number; kind: Kind; sign?: string }
export interface Front {
  /** middles of the pilasters */
  pil: number[];
  bays: Bay[];
  w?: number;
  d?: number;
  /** shifts the choice of rooms behind the panes */
  seed?: number;
}

/** window of the main storey: moulded frame, frieze, gable, balusters under its sill */
function mainStone(q: Part): void {
  const o: Win = { x: 0, w: 1.2, lo: 10.35, hi: 12.95 };
  q.surround(BUFF, o, 0, 0.27, 0.12, 0);
  for (const s of [-1, 1]) q.box(BUFF, s > 0 ? 0.87 : -0.97, s > 0 ? 0.97 : -0.87, 12.72, 13.22, 0, 0.12);
  q.box(BUFF, -0.9, 0.9, 13.22, 13.32, 0, 0.09);
  gable(q, 0, 1.24, 13.3, 0);
  // field with balusters in the pedestal zone
  q.box(BUFF, -0.75, 0.75, 10.14, 10.35, 0, 0.2);
  q.flat('#a89a80', -0.62, 0.62, 9.38, 9.98, -0.1);
  for (const [x0, x1, y0, y1] of [[-0.68, -0.6, 9.3, 10.06], [0.6, 0.68, 9.3, 10.06], [-0.6, 0.6, 9.98, 10.06], [-0.6, 0.6, 9.3, 9.38]]) q.box(BUFF, x0, x1, y0, y1, -0.1, 0.05);
  for (let i = 0; i < 4; i++) stamp(q, 'sillBaluster', (i - 1.5) * 0.3, 9.38, 0, (r) => belly(r, TERRA, 0.6, 0.1));
}
/** window of the ground floor between two leafy strips under a gable */
function lowStone(q: Part): void {
  for (const s of [-1, 1]) {
    leafPilasterCap(q, s * 0.86, 0.4, L.base, 4.62, 0.14);
    q.box(PALE, s * 0.62 - 0.03, s * 0.62 + 0.03, L.base, 4.62, 0, 0.05);
  }
  q.run([[-1.1, 0], [1.1, 0]], [[0.16, 4.62], [0.16, 4.76], [0.2, 4.78], [0.2, 4.9], [0.26, 4.95], [0.26, 5.0], [0.12, 5.02], [0.12, 5.3]], PALE);
  gable(q, 0, 1.18, 5.28, 0, PALE, 0.4, 0.42);
}

/** ground floor and main storey along the wall z = 0 from x0 to x1 */
export function storeys(p: Part, x0: number, x1: number, f: Front): void {
  const [w, d, e] = [f.w ?? 1.15, f.d ?? 0.4, (f.seed ?? 0) * 0.0031];
  const G: Record<Kind, Array<Omit<Win, 'x'>>> = {
    window: [{ w: 1.22, lo: L.base, hi: 4.6 }, { w: 1.06, lo: 6.12, hi: 7.6 }],
    door: [{ w: 1.22, lo: 0.5, hi: 4.6 }, { w: 1.06, lo: 6.12, hi: 7.6 }],
    shop: [{ w: 2.35, lo: 0.42, hi: 4.9 }, { w: 1.06, lo: 6.12, hi: 7.6 }],
    portal: [{ w: 2.87, lo: 0.36, hi: 6.92, arch: true }],
    blank: [], none: [],
  };
  const low: Win[] = f.bays.flatMap((b) => G[b.kind].map((o) => ({ ...o, x: b.x })));
  const tall = low.filter((o) => o.lo < 1);
  const wins = f.bays.filter((b) => b.kind !== 'none');
  const main: Win[] = wins.map((b) => ({ x: b.x, w: 1.2, lo: 10.35, hi: 12.95 }));
  const small: Win[] = wins.map((b) => ({ x: b.x, w: 1.02, lo: 14.97, hi: 16.28 }));
  // walls
  p.wall(JOINT, x0, x1, 0.1, 5.34, low.filter((o) => o.lo < 5), 0, 0.32);
  p.wall(PALE, x0, x1, 5.34, L.arch + 0.1, low.filter((o) => o.hi > 5.4), 0, 0.26);
  p.wall(BUFF, x0, x1, L.arch + 0.1, L.stand, [], 0);
  p.wall(RED, x0, x1, L.stand, 14, main, 0, 0);
  p.wall(RED, x0, x1, 14, L.beam + 0.1, small, 0, 0);
  for (const [list, a, b] of [[main, 10.3, 13], [small, 14.9, 16.4]] as const) for (const o of list) p.wall(BUFF, o.x - o.w / 2 - 0.02, o.x + o.w / 2 + 0.02, a, b, [o], -0.015, 0.24);
  // pedestal, its mouldings broken by the doors
  let at = x0;
  for (const o of [...tall.sort((a, b) => a.x - b.x), { x: x1 + 1, w: 2, lo: 0, hi: 0 }]) {
    const end = o.x - o.w / 2 - (o.w > 2 ? 0.14 : 0);
    if (end - at > 0.1) {
      p.run([[at, 0], [end, 0]], [[0.12, 0.1], [0.12, L.plinth], [0.08, L.plinth + 0.05], [0.08, L.plinth + 0.1], [0.02, L.plinth + 0.18]], FOOT);
      p.run([[at, 0], [end, 0]], [[0, L.die - 0.06], [0.06, L.die - 0.03], [0.1, L.die + 0.02], [0.1, L.die + 0.1], [0, L.base]], FOOT);
    }
    at = o.x + o.w / 2 + (o.w > 2 ? 0.14 : 0);
  }
  const strip = (b: Bay): number => (b.kind === 'shop' ? 1.48 : b.kind === 'portal' ? 1.9 : 1.1);
  const cut: Win[] = f.bays.filter((b) => b.kind !== 'blank' && b.kind !== 'none').map((b) => ({ x: b.x, w: strip(b) * 2, lo: b.kind === 'window' ? L.base : 0, hi: b.kind === 'portal' ? 8 : 5.5 }));
  rough(p, x0, x1, L.plinth + 0.2, L.die - 0.07, 0, cut);
  rough(p, x0, x1, L.base + 0.03, 5.34, 0, cut);
  for (const b of f.bays) if (b.kind === 'blank' || b.kind === 'none') {
    const [l, r] = [Math.max(x0, ...f.pil.filter((x) => x < b.x)), Math.min(x1, ...f.pil.filter((x) => x > b.x))];
    p.flat(JOINT, l, r, 5.34, L.arch, 0.008);
    rough(p, l, r, 5.34, L.arch - 0.02, 0.008);
  }
  for (const x of f.pil) {
    tuscan(p, box3(x, w, d));
    // pedestal and pilaster of the main storey
    wrap(p, box3(x, w * 0.8 + 0.2, d - 0.02), [[0.03, L.ledge], [0.03, L.ledge + 0.12], [0, L.ledge + 0.16], [0, L.stand], [-0.2, L.stand + 0.01]], BUFF);
    ionic(p, box3(x, w * 0.8, d - 0.05));
  }
  // moulding along the foot of the red wall, round the pedestals
  const sill = f.pil.flatMap((x): Pt2[] => box3(x, w * 0.8 + 0.2, d - 0.02)).filter(([x]) => x > x0 && x < x1);
  p.run([[x0, 0], ...sill, [x1, 0]], [[0, L.stand - 0.16], [0.04, L.stand - 0.14], [0.08, L.stand - 0.07], [0.08, L.stand - 0.01], [0, L.stand]], BUFF);
  p.run([[x0, 0], [x1, 0]], [[0.05, L.ledge], [0.05, L.ledge + 0.12], [0, L.ledge + 0.15]], BUFF);
  for (const b of f.bays) {
    const { x, kind } = b;
    if (kind === 'none') continue;
    stamp(p, 'mainStone', x, 0, 0, mainStone);
    const [m, s] = [{ x, w: 1.2, lo: 10.35, hi: 12.95 }, { x, w: 1.02, lo: 14.97, hi: 16.28 }];
    p.pane(m, -0.24 - e, SASH, 2, 0, 0.085, GLASS);
    p.box(SASH, x - 0.6, x + 0.6, 12.03, 12.17, -0.24, -0.15);
    stamp(p, 'smallStone', x, 0, 0, (q) => eared(q, BUFF, { ...s, x: 0 }, 0, 0.23, 0.08));
    p.pane(s, -0.22 - e, SASH, 2, 2, 0.075, GLASS);
    if (kind === 'blank') continue;
    if (kind !== 'portal') {
      const z: Win = { x, w: 1.06, lo: 6.12, hi: 7.6 };
      stamp(p, 'mezzStone', x, 0, 0, (q) => eared(q, BUFF, { ...z, x: 0 }, 0, 0.18, 0.09, 1));
      p.pane(z, -0.22 - e, SASH, 2, 2, 0.075, GLASS);
      for (const t of [-1, 1]) drop(p, x + t * (kind === 'shop' ? 1.2 : 0.985), 7.72, 0, 1.62);
    }
    if (kind === 'window' || kind === 'door') stamp(p, 'lowStone', x, 0, 0, lowStone);
    if (kind === 'window') {
      p.box(FOOT, x - 0.62, x + 0.62, L.base - 0.03, L.base + 0.03, -0.26, 0.12);
      p.pane({ x, w: 1.22, lo: L.base + 0.03, hi: 4.6 }, -0.26 - e, SASH, 2, 0, 0.085, GLASS);
      p.box(SASH, x - 0.61, x + 0.61, 3.56, 3.72, -0.26, -0.16);
    }
    if (kind === 'door') {
      p.box(FOOT, x - 0.61, x + 0.61, 0.3, 0.5, -0.4, 0.1);
      door(p, x, 1.22, 0.5, 4.6, -0.3, { m: '#2f2a27', rows: 2, glass: 1, light: 0.95 });
    }
    if (kind === 'shop') shop(p, x, e, b.sign);
    if (kind === 'portal') portal(p, x);
    if (b.sign) shelter(p, x, b.sign[1] === 'Ü' ? 1 : -1);
  }
}

/** broad glazed entrance between pale jambs with moulded caps, a ledge above it; `sign` in gilt letters over the door */
function shop(p: Part, x: number, e: number, sign?: string): void {
  const m = '#4a4038';
  stamp(p, 'shopStone', x, 0, 0, (q) => {
    for (const s of [-1, 1]) {
      q.box(PALE, s * 1.33 - 0.15, s * 1.33 + 0.15, 0.1, 4.66, 0, 0.1);
      q.box(FOOT, s * 1.33 - 0.18, s * 1.33 + 0.18, 0.1, 0.62, 0, 0.16);
      const [l, r] = [s * 1.33 - 0.155, s * 1.33 + 0.155];
      q.run([[l, -0.28], [l, 0.1], [r, 0.1], [r, 0]], [[0, 4.62], [0.03, 4.64], [0.03, 4.7], [0.08, 4.78], [0.08, 4.88], [0, 4.9]], PALE);
    }
    q.run([[-1.5, 0], [1.5, 0]], [[0, 4.9], [0.1, 4.9], [0.1, 5.24], [0.14, 5.26], [0.14, 5.32], [0.26, 5.4], [0.28, 5.46], [0, 5.52]], PALE);
  });
  p.box(FOOT, x - 1.17, x + 1.17, 0.1, 0.3, -0.5, 0.05);
  const z = -0.34;
  const [lo, mid] = [0.3, 3.62];
  // three lights over the beam, small pilasters between them
  p.pane({ x, w: 2.35, lo: mid + 0.12, hi: 4.9 }, z - e, m, 3, 0, 0.1, GLASS);
  p.box(m, x - 1.175, x + 1.175, 4.72, 4.9, z, z + 0.12);
  p.box(m, x - 1.175, x + 1.175, 4.68, 4.74, z, z + 0.17);
  p.box(m, x - 1.175, x + 1.175, mid - 0.05, mid + 0.17, z, z + 0.14);
  p.box(m, x - 1.175, x + 1.175, mid + 0.17, mid + 0.22, z, z + 0.2);
  for (const c of [-0.39, 0.39]) {
    p.box(m, x + c - 0.085, x + c + 0.085, lo, 4.72, z, z + 0.1);
    p.box(m, x + c - 0.05, x + c + 0.05, lo + 0.9, 4.6, z + 0.1, z + 0.125);
    for (const y of [mid + 0.24, 4.56]) p.box(m, x + c - 0.1, x + c + 0.1, y, y + 0.08, z + 0.1, z + 0.15);
  }
  // door in the middle, side lights, panels at the foot
  const top = sign ? 2.72 : mid;
  p.pane({ x, w: 2.35, lo: lo + 0.72, hi: top }, z - e - 0.002, m, 3, 0, 0.1, GLASS);
  if (sign) {
    p.pane({ x, w: 2.35, lo: top + 0.24, hi: mid }, z - e - 0.004, m, 3, 0, 0.1, GLASS);
    p.box(m, x - 1.175, x + 1.175, top - 0.02, top + 0.28, z, z + 0.16);
    p.text(GILT, sign, x, top + 0.055, 0.15, z + 0.17, 0.02, 7.4, true);
  }
  p.box(m, x - 1.175, x + 1.175, lo, lo + 0.72, z - 0.02, z + 0.05);
  for (const c of [-0.78, 0, 0.78]) {
    p.box(m, x + c - 0.27, x + c + 0.27, lo + 0.14, lo + 0.6, z + 0.05, z + 0.075);
    p.box(m, x + c - 0.2, x + c + 0.2, lo + 0.21, lo + 0.53, z + 0.075, z + 0.1, false, 1.12);
  }
  p.box(GILT, x + 0.24, x + 0.28, 1.2, 1.55, z + 0.05, z + 0.07);
  p.limb(GILT, [x + 0.26, 1.28, z + 0.11], [x + 0.26, 1.5, z + 0.11], 0.015, 0.015, 6);
}

/** glass roof on iron beams hung on two rods: x and half width, wall and front, underside of the rim, height at the wall, how far the sides lean in */
export function canopy(p: Part, x: number, w: number, z0: number, z1: number, y: number, t: number, lean: number): void {
  const m = '#8b979d';
  const c = new Part();
  // rim with studs
  for (const [y0, y1, d] of [[y, y + 0.3, 0.06], [y - 0.06, y, 0.12], [y + 0.3, y + 0.37, 0.12]]) {
    c.box(m, -w - d + 0.06, w + d - 0.06, y0, y1, z1 - 0.12, z1 + d, true);
    for (const s of [-1, 1]) c.box(m, s * w - (s > 0 ? 0.12 : d), s * w + (s > 0 ? d : 0.12), y0, y1, z0, z1 - 0.1, true);
  }
  const l = z1 - z0;
  const [nx, nz] = [Math.round(w * 4.9), Math.round(l * 2.3)];
  c.detail(0.05, () => {
    const stud = (q: Part, u: number, z: number): void => stamp(q, 'stud', u, y + 0.15, z, (r) => boss(r, '#a5b0b5', 0, 0, 0, 0.035, 0.035, 0.03, 6));
    for (let i = 0; i < nx; i++) stud(c, -w + 0.2 + (i * (2 * w - 0.4)) / (nx - 1), z1 + 0.06);
    for (const s of [-1, 1]) c.on(s > 0 ? [w + 0.06, z1] : [-w - 0.06, z0], s > 0 ? [w + 0.06, z0] : [-w - 0.06, z1], (q) => { for (let i = 0; i < nz; i++) stud(q, 0.2 + (i * (l - 0.4)) / (nz - 1), 0); });
  });
  // lean-to of glass, highest at the wall, falling to the front and both sides
  const [e, v] = [y + 0.37, w - lean];
  const [a, b, g, d]: V3[] = [[-w, e, z1], [w, e, z1], [v, t, z0], [-v, t, z0]];
  const G = 'sky#8fa1a6';
  c.quad(G, a, b, g, d);
  c.tri(G, b, [w, e, z0], g);
  c.tri(G, [-w, e, z0], a, d);
  c.quad('#b9c2c2', a, d, g, b, 0.7);
  const bar = (i: V3, j: V3): void => c.limb(m, i, j, 0.022, 0.022, 4);
  const n = Math.round(w * 4);
  for (let i = 0; i <= n; i++) bar([-w + (i * 2 * w) / n, e + 0.02, z1], [-v + (i * 2 * v) / n, t + 0.02, z0]);
  if (lean > 0.5) for (const s of [-1, 1]) for (let i = 1; i < 6; i++) { const k = i / 6; bar([s * w, e + 0.02, z1 + (z0 - z1) * k], [s * (w + (v - w) * k), e + 0.02 + (t - e) * k, z1 + (z0 - z1) * k]); }
  c.quad('#7c868a', [-w, y + 0.02, z0], [w, y + 0.02, z0], [w, y + 0.02, z1], [-w, y + 0.02, z1], 0.8);
  // lamps in the soffit, rods
  for (const s of [-1, 1]) for (let i = 0; i < nz - 4; i++) c.lathe('lamp#efe9d8', [[0.07, y - 0.01], [0.0, y - 0.03]], s * w * 0.65, z0 + 0.6 + i * 0.75, 8);
  p.add(c, x, 0, 0);
}
/** rod from the pilaster to the rim */
export function rod(p: Part, a: V3, b: V3): void {
  p.limb('#b9c6cc', a, b, 0.03, 0.03, 6);
  p.box(IRON, a[0] - 0.08, a[0] + 0.08, a[1] - 0.1, a[1] + 0.1, a[2] - 0.05, a[2] + 0.02);
}

/** the two entrances beside the portal of Bösendorferstraße: canopy, rods, rain pipe down the pilaster next to the portal */
function shelter(p: Part, x: number, s: number): void {
  const [w, y] = [1.78, 3.12];
  canopy(p, x, w, 0, 1.95, y, 3.92, 0.3);
  for (const k of [-1, 1]) rod(p, [x + k * 1.98, 5.62, 0.46], [x + k * 1.7, 3.72, 1.5]);
  const u = x + s * 1.93;
  const pipe: V3[] = [[x + s * 1.72, y + 0.05, 0.7], [u, y - 0.12, 0.5], [u, 2.35, 0.5], [u, 2.02, 0.72], [u, 0.2, 0.72]];
  for (let i = 0; i + 1 < pipe.length; i++) p.limb('#565d61', pipe[i], pipe[i + 1], 0.045, 0.045, 8);
  for (const h of [2.6, 1.4]) p.limb('#565d61', [u, h, h > 2 ? 0.5 : 0.72], [u, h + 0.05, h > 2 ? 0.5 : 0.72], 0.06, 0.06, 8);
}

/** double door of dark wood filling the portal: small panes on top, tall ones cut by a round window, panels at the foot */
function gate(p: Part, x: number, w: number, y0: number, y1: number, z: number): void {
  const m = '#5a3426';
  const G = 'glass#39444a';
  p.flat(m, x - w / 2, x + w / 2, y0, y1, z);
  p.box(m, x - w / 2, x + w / 2, y1 - 0.4, y1, z, z + 0.14);
  p.box(m, x - w / 2, x + w / 2, y1 - 0.46, y1 - 0.4, z, z + 0.2);
  // number of the house
  p.box('#ece8de', x - 0.16, x + 0.16, y1 - 0.34, y1 - 0.12, z + 0.14, z + 0.155);
  const n = z + 0.158;
  const y2 = y1 - 0.23;
  p.detail(0.04, () => { for (const [a, b, c, d] of [[-0.07, -0.045, -0.06, 0.06], [0.0, 0.075, 0.04, 0.06], [0.055, 0.075, 0, 0.04], [0.0, 0.075, -0.01, 0.01], [0.0, 0.02, -0.04, -0.01], [0.0, 0.075, -0.06, -0.04]]) p.flat('#2a2623', x + a, x + b, y2 + c, y2 + d, n); });
  p.box('#2b2624', x - 0.045, x + 0.045, y0, y1 - 0.46, z, z + 0.1);
  const at = (v: number): number => y0 + (v * (y1 - 0.46 - y0)) / 4.3;
  for (const s of [-1, 1]) {
    const q = new Part();
    const [a, b] = [0.09, w / 2 - 0.06];
    const c = (a + b) / 2;
    // styles and rails round the openings
    for (const [l, r] of [[a - 0.04, a + 0.07], [c - 0.045, c + 0.045], [b - 0.09, b + 0.02]]) q.box(m, l, r, 0, at(4.3), 0, 0.06);
    for (const [l, r] of [[0, 0.24], [0.82, 0.94], [3.42, 3.54], [4.2, 4.3]]) q.box(m, a, b, at(l), at(r), 0, 0.058);
    q.box(m, a, b, at(0.24), at(0.29), 0, 0.09);
    const pane = (l: number, r: number, lo: number, hi: number, i: number): void => {
      for (const [k, f] of [[0.0, 0.05], [0.03, 0.035]]) {
        q.box(m, l + k, r - k, lo + k, lo + k + 0.03, 0, f); q.box(m, l + k, r - k, hi - k - 0.03, hi - k, 0, f);
        q.box(m, l + k, l + k + 0.03, lo + k, hi - k, 0, f); q.box(m, r - k - 0.03, r - k, lo + k, hi - k, 0, f);
      }
      q.flat(i ? G : m, l + 0.06, r - 0.06, lo + 0.06, hi - 0.06, i ? 0.008 : 0.02);
      if (!i) q.box(m, l + 0.12, r - 0.12, lo + 0.12, hi - 0.12, 0.02, 0.05, false, 1.12);
    };
    for (const [l, r] of [[a + 0.07, c - 0.045], [c + 0.045, b - 0.09]]) {
      pane(l, r, at(0.29), at(0.82), 0);
      pane(l, r, at(0.94), at(3.42), 1);
      pane(l, r, at(3.54), at(4.2), 1);
    }
    // round window in the middle, its ring joined to the styles
    const y = at(2.05);
    q.arc(m, c, y, 0, 0.33, 0, 0.062, 0, Math.PI * 2, 20);
    q.arc(m, c, y, 0.2, 0.25, 0.06, 0.1, 0, Math.PI * 2, 20);
    q.arc(m, c, y, 0.3, 0.33, 0.06, 0.085, 0, Math.PI * 2, 20);
    q.arc(G, c, y, 0, 0.2, 0.05, 0.066, 0, Math.PI * 2, 16);
    q.box(m, a, b, y - 0.05, y + 0.05, 0, 0.055);
    if (s > 0) {
      q.box(GILT, a - 0.005, a + 0.045, at(0.98), at(1.3), 0.06, 0.075);
      q.limb(GILT, [a + 0.02, at(1.1), 0.12], [a + 0.02, at(1.24), 0.12], 0.018, 0.018, 6);
    }
    p.add(s > 0 ? q : mirrored(q), x, 0, z);
  }
}

/** round-headed side door: lattice in its lunette, winged women with lyre and lute, lion's head on the keystone */
function portal(p: Part, x: number): void {
  const o: Win = { x, w: 2.87, lo: 0.36, hi: 6.92, arch: true };
  archivolt(p, o, 0.02, 0.44, PALE);
  for (const s of [-1, 1]) {
    p.box(PALE, x + s * 1.65 - 0.2, x + s * 1.65 + 0.2, 0.1, 5.1, 0, 0.16);
    p.box(FOOT, x + s * 1.65 - 0.24, x + s * 1.65 + 0.24, 0.1, 0.72, 0, 0.22);
    haunch(p, x, 5.485, 0.12, s as 1 | -1, 0.94, s > 0 ? 1 : 0);
  }
  p.run([[x - 1.85, 0], [x + 1.85, 0]], [[-0.3, 5.08], [0.18, 5.08], [0.18, 5.2], [0.22, 5.22], [0.22, 5.32], [0.32, 5.42], [0.32, 5.48], [-0.3, 5.5]], PALE);
  const z = -0.3;
  p.pane({ x, w: 2.87, lo: 5.49, hi: 6.925, arch: true }, z, SASH, 3, 1, 0.07, GLASS);
  // wrought lattice with flowers on its crossings, held by the round of the arch
  p.detail(0.05, () => {
    const r = 1.42;
    for (let k = -7; k <= 7; k++) for (const s of [-1, 1]) {
      const c = (k * 0.37) / Math.SQRT1_2;
      // the line y = s u + c cut by the half circle
      const h = 2 * r * r - c * c;
      if (h <= 0) continue;
      let [u0, u1] = [(-s * c - Math.sqrt(h)) / 2, (-s * c + Math.sqrt(h)) / 2];
      if (s > 0) u0 = Math.max(u0, -c);
      else u1 = Math.min(u1, c);
      if (u1 - u0 < 0.05) continue;
      const t = 0.014;
      const v = (u: number, g: number): V3 => [x + u, 5.49 + s * u + c + g, z + 0.12];
      p.quad(IRON, v(u0, -t), v(u1, -t), v(u1, t), v(u0, t));
    }
    for (let i = -2; i <= 2; i++) for (let j = 0; j < 3; j++) {
      const [u, y] = [(i + (j % 2 ? 0.5 : 0)) * 0.74, 0.37 * j + 0.2];
      if (Math.hypot(u, y) < 1.3) boss(p, IRON, x + u, 5.49 + y, z + 0.12, 0.05, 0.05, 0.03, 8);
    }
  });
  gate(p, x, 2.87, 0.4, 5.08, z - 0.02);
  p.box(FOOT, x - 1.6, x + 1.6, 0.1, 0.26, 0, 0.75);
  p.box(FOOT, x - 1.5, x + 1.5, 0.26, 0.42, -0.35, 0.4);
  for (const s of [-1, 1]) lantern(p, x + s * 2.35, 3.75, 0.4);
}

/** the figure on one haunch of an arch whose middle is (x, y) */
export function haunch(p: Part, x: number, y: number, z: number, s: 1 | -1, k: number, t: 0 | 1): void {
  const q = new Part();
  carve(q, `victory${t}`, 0, 0, 0, [0.44, 0.24, 2.06, 2.42], () => victory(t), 0.24, 0.054, TERRA, s < 0);
  p.add(q, x, y, z, 0, k);
}

/** street lantern on a scrolled arm standing out from the wall at z; y is the arm */
export function lantern(p: Part, x: number, y: number, z: number, out = 0.75): void {
  p.box(IRON, x - 0.05, x + 0.05, y - 0.3, y + 0.25, z, z + 0.04);
  p.limb(IRON, [x, y, z], [x, y, z + out], 0.025, 0.02, 6);
  const q = new Part();
  stamp(q, `lamp${out}`, 0, 0, 0, (r) => {
    for (const [u, v, c] of [[0.16, -0.12, 0.11], [0.38, -0.1, 0.09], [0.56, -0.07, 0.06]]) r.arc(IRON, u, v, c - 0.018, c, -0.012, 0.012, 0, Math.PI * 2, 10);
    r.limb(IRON, [0.05, -0.28, 0], [out * 0.8, 0, 0], 0.014, 0.012, 5);
    r.lathe(IRON, [[0.02, 0], [0.05, 0.06], [0.03, 0.12], [0.1, 0.2]], out, 0, 6);
    r.lathe('glow#e9dfc4', [[0.1, 0.2], [0.21, 0.68]], out, 0, 6);
    for (let i = 0; i < 6; i++) {
      const [c, s] = [Math.sin((i / 6) * 2 * Math.PI), Math.cos((i / 6) * 2 * Math.PI)];
      r.limb(IRON, [out + c * 0.1, 0.2, s * 0.1], [out + c * 0.215, 0.68, s * 0.215], 0.012, 0.012, 4);
    }
    r.lathe(IRON, [[0.24, 0.67], [0.24, 0.71], [0.1, 0.88], [0.1, 0.94], [0.12, 0.95], [0.05, 1.0], [0.03, 1.05], [0.045, 1.09], [0, 1.16]], out, 0, 6);
  });
  p.add(q, x, y, z, -Math.PI / 2);
}

/** glazed case with concert bills: dark slatted sides, moulded head, lamps on a rail */
export function bills(p: Part, x: number, w: number, y0: number, y1: number, z: number, cols: number, rows: number, seed: number): void {
  const d = 0.22;
  p.box('#26282a', x - w / 2, x + w / 2, y0, y1, z, z + d);
  p.box('#1f2123', x - w / 2 - 0.05, x + w / 2 + 0.05, y1 - 0.16, y1, z, z + d + 0.1);
  p.box('#1f2123', x - w / 2 - 0.08, x + w / 2 + 0.08, y1, y1 + 0.05, z, z + d + 0.14);
  p.detail(0.05, () => { for (let y = y0 + 0.08; y < y1 - 0.24; y += 0.07) for (const s of [-1, 1]) p.box('#34373a', x + s * (w / 2 - 0.09) - 0.08, x + s * (w / 2 - 0.09) + 0.08, y, y + 0.03, z + d, z + d + 0.02); });
  const [a, b, c, e] = [x - w / 2 + 0.2, x + w / 2 - 0.2, y0 + 0.08, y1 - 0.22];
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const [u, v] = [(b - a) / cols, (e - c) / rows];
    const [l, r, lo, hi] = [a + i * u + 0.03, a + (i + 1) * u - 0.03, c + j * v + 0.03, c + (j + 1) * v - 0.03];
    const k = (i * 3 + j * 5 + seed) % 4;
    const m = ['#b3935a', '#e8e5dc', '#b3935a', '#8e2f27'][k];
    const ink = k === 3 ? '#e9d9a8' : '#2c2620';
    p.flat(m, l, r, lo, hi, z + d + 0.012);
    p.detail(0.05, () => {
      let y = hi - 0.1;
      for (let n = 0; y > lo + 0.06; n++) {
        const [t, q] = [n === 1 ? 0.09 : 0.035, 0.45 + 0.5 * Math.abs(Math.sin(n * 2.7 + seed + i))];
        const g = ((r - l) * (1 - q)) / 2;
        p.flat(ink, l + g, r - g, y - t, y, z + d + 0.016);
        y -= t + 0.045;
      }
    });
  }
  p.limb('#c9cac6', [x - w / 2 + 0.05, y1 + 0.2, z + 0.45], [x + w / 2 - 0.05, y1 + 0.2, z + 0.45], 0.014, 0.014, 5);
  for (const s of [-1, 1]) {
    p.limb('#c9cac6', [x + s * w * 0.32, y1 + 0.05, z], [x + s * w * 0.32, y1 + 0.2, z + 0.45], 0.012, 0.012, 5);
    p.box('lamp#e6e6e0', x + s * w * 0.32 - 0.1, x + s * w * 0.32 + 0.1, y1 + 0.1, y1 + 0.19, z + 0.4, z + 0.5);
  }
}

/** hall storey along z = 0: arched windows between leafy pilasters at `pil`, red fields at the ends */
export function hall(p: Part, x0: number, x1: number, pil: number[], arches: number[], seed: number, w = 0.66, d = 0.35): void {
  const wins: Win[] = arches.map((x) => ({ x, w: 1.2, lo: L.floor, hi: 22.98, arch: true }));
  const y = L.top;
  p.wall(BUFF, x0, x1, y - 0.2, L.floor, [], 0);
  p.wall(RED, x0, x1, L.floor, 23.62, wins, 0, 0);
  for (const o of wins) p.wall(BUFF, o.x - 0.62, o.x + 0.62, L.floor, 23.0, [o], -0.015, 0.5);
  p.wall(BUFF, x0, x1, 23.62, L.beam2 + 0.1, [], 0);
  p.box(BUFF, x0, x1, L.floor, L.floor + 0.22, 0, 0.05);
  // pedestals under the pilasters, one moulding along them all
  const path = pil.flatMap((x): Pt2[] => box3(x, w + 0.18, d + 0.04)).filter(([x]) => x > x0 && x < x1);
  const line: Pt2[] = [[x0, 0], ...path, [x1, 0]];
  wrap(p, line, [[0.05, y], [0.05, y + 0.3], [0.01, y + 0.36], [0, L.floor - 0.24], [0.03, L.floor - 0.22], [0.09, L.floor - 0.12], [0.1, L.floor - 0.02], [0, L.floor]], BUFF);
  p.run([[x0, 0], [x1, 0]], [[0, 23.6], [0.08, 23.62], [0.08, 23.74], [0.12, 23.76], [0.12, 23.9], [0.16, 23.94], [0.16, 23.98], [0, 24.0]], BUFF);
  for (const x of pil) leafy(p, box3(x, w, d), seed === 0);
  const sorted = [x0, ...pil, x1];
  for (let i = 0; i + 1 < sorted.length; i++) {
    const [a, b] = [sorted[i] + (i ? w / 2 : 0), sorted[i + 1] - (i + 2 < sorted.length ? w / 2 : 0)];
    if (b - a < 0.6) continue;
    const n = Math.max(1, Math.round((b - a) / 1.9));
    for (let k = 0; k < n; k++) {
      const u = (b - a) / n;
      stamp(p, `swag${u.toFixed(2)}`, a + (k + 0.5) * u, 24.0, 0, (q) => swagPanel(q, -u / 2, u / 2, 0, L.beam2 - 24.0, 0.02));
    }
  }
  wins.forEach((o, i) => {
    p.pane(o, -0.48 - seed * 0.003 - (i % 3) * 0.0017, SASH, 2, 0, 0.085, GLASS);
    for (const [y0, y1, q] of [[21.12, 21.26, 0.1], [22.3, 22.44, 0.12]]) p.box(SASH, o.x - 0.6, o.x + 0.6, y0, y1, -0.48, -0.48 + q);
    const rich = seed === 0;
    stamp(p, `hallArch${rich}`, o.x, 0, 0, (q) => {
      const c: Win = { ...o, x: 0 };
      for (const s of [-1, 1]) {
        q.box(BUFF, s > 0 ? 0.6 : -0.92, s > 0 ? 0.92 : -0.6, L.floor, 22.1, 0, 0.15);
        q.box(BUFF, s > 0 ? 0.57 : -0.96, s > 0 ? 0.96 : -0.57, L.floor, L.floor + 0.3, 0, 0.18);
        q.run([[s > 0 ? 0.6 : -0.92, -0.3], [s > 0 ? 0.6 : -0.92, 0.15], [s > 0 ? 0.92 : -0.6, 0.15], [s > 0 ? 0.92 : -0.6, 0]], [[0, 22.06], [0.03, 22.08], [0.03, 22.14], [0.09, 22.26], [0.09, 22.34], [0, 22.4]], BUFF);
        boss(q, TERRA, s * 0.78, 23.38, 0, 0.1, 0.1, 0.05, 8);
      }
      archivolt(q, c, 0, 0.34, BUFF, 0.26);
      // over the wings the parapets hide the pedestals
      if (!rich) return;
      // balusters under the sill
      q.flat('#a89a80', -0.68, 0.68, y + 0.55, L.floor - 0.36, 0.07);
      for (const s of [-1, 1]) q.box(BUFF, s > 0 ? 0.62 : -0.74, s > 0 ? 0.74 : -0.62, y + 0.5, L.floor - 0.3, 0, 0.16);
      q.box(BUFF, -0.74, 0.74, L.floor - 0.4, L.floor - 0.28, 0, 0.16);
      q.box(BUFF, -0.74, 0.74, y + 0.42, y + 0.55, 0, 0.16);
      for (let k = 0; k < 4; k++) stamp(q, 'hallBaluster', (k - 1.5) * 0.3, y + 0.55, 0.08, (r) => belly(r, TERRA, L.floor - 0.95 - y, 0.11));
    });
  });
}

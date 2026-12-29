import type { Pt2 } from '../../../types';
import { pilaster } from '../../heroes/eastKit';
import { offset, Part, type Win } from '../../heroes/iconicKit';
import { frame } from '../../heroes/palaceKit';
import { arcade, atticPier, atticWindow, balcony, belWindow, garland, grille, mezzWindow, pinkWall, rustic, thirdWindow } from './members';
import { BAY, CORNER, END, FAR, PARTY, PATH, REAR, RING, SOUTH, STONE, TRIM, WALL, Y } from './plan';

/** Five storeys round the block: rusticated ground floor with arches, mezzanine, two storeys under Corinthian giant pilasters, attic storey. */
interface Face {
  /** window axes and giant pilasters, metres from the left end */
  axes: number[];
  pilasters?: number[];
  /** doors among the arches */
  doors?: number[];
  white?: boolean;
  /** axes whose main-floor window opens on a balcony */
  balconies?: number[];
}
const W = 1.28;
const PW = 0.82;

function face(p: Part, a: Pt2, b: Pt2, o: Face) {
  p.on(a, b, (q, l) => {
    const at = (lo: number, hi: number, w = W): Win[] => o.axes.map((x) => ({ x, w, lo, hi }));
    const arches: Win[] = o.axes.map((x, i) => ({ x, w: 1.92, lo: o.doors?.includes(i) ? 0.24 : Y.plinth + 0.1, hi: Y.arch, arch: true }));
    const pil = o.pilasters ?? [];
    // ground floor
    q.wall(STONE, 0, l, 0.2, Y.base + 0.1, arches, 0, 0.32);
    rustic(q, STONE, 0, l, Y.plinth, Y.base - 0.02, 0.11, 0.43, 1.15, arches, 0.6);
    let x = 0;
    for (const w of [...arches, { x: l + 1, w: 2, lo: 0, hi: 0 }]) {
      const e = w.lo < Y.plinth ? w.x - w.w / 2 : w.lo ? -1 : l;
      if (e < 0) continue;
      q.box('clean#cfc8b9', x, e, 0.2, Y.plinth, 0, 0.17);
      x = w.x + w.w / 2;
    }
    arches.forEach((w, i) => arcade(q, w, o.doors?.includes(i)));
    // mezzanine: posts and balusters under the windows, cushioned blocks between them
    const mezz = at(Y.mezz[0], Y.mezz[1]);
    const low = at(Y.ledge + 0.16, Y.mezz[0] - 0.2, 1.4);
    q.wall(WALL, 0, l, Y.base + 0.1, Y.mezz[0] - 0.1, low, 0, 0.14);
    q.wall(WALL, 0, l, Y.mezz[0] - 0.1, Y.band + 0.1, mezz, 0, 0.24);
    rustic(q, WALL, 0, l, Y.mezz[0] + 0.02, Y.mezz[1] + 0.5, 0.055, 0.57, 1.1, mezz.map((w) => ({ ...w, w: w.w + 0.74, hi: w.hi + 1 })), 0, 0.03);
    for (const w of mezz) {
      mezzWindow(q, w);
      grille(q, w.x, 1.4, Y.ledge + 0.16, Y.mezz[0] - 0.2);
      for (const s of [-1, 1]) q.box(TRIM, w.x + s * 0.86 - 0.16, w.x + s * 0.86 + 0.16, Y.ledge, Y.mezz[0] - 0.1, 0, 0.12);
    }
    // main floor and the one above it
    const bel = at(Y.bel[0], Y.bel[1]);
    const third = at(Y.third[0], Y.third[1]);
    const foot = at(Y.foot + 0.16, Y.foot + 0.86, 1.4);
    q.wall(WALL, 0, l, Y.band + 0.1, Y.foot + 1.1, foot, 0, 0.14);
    const busy = [...bel.map((w) => ({ ...w, w: W + 0.88, hi: Y.hood })), ...bel.map((w) => ({ ...w, w: W + 1.2, lo: Y.hood, hi: Y.hood + 0.9 })), ...third.map((w) => ({ ...w, w: W + 0.4, lo: w.lo - 0.4, hi: w.hi + 0.35 })), ...pil.map((c) => ({ x: c, w: PW, lo: 0, hi: 30 }))];
    pinkWall(q, 0, l, [...bel, ...third], busy, o.white ? WALL : undefined);
    q.box(TRIM, 0, l, Y.foot + 1.0, Y.foot + 1.12, 0, 0.09);
    for (const w of bel) {
      belWindow(q, w);
      if (!o.balconies?.some((i) => o.axes[i] === w.x)) grille(q, w.x, 1.4, Y.foot + 0.16, Y.foot + 0.86);
      for (const s of [-1, 1]) q.box(TRIM, w.x + s * 0.9 - 0.18, w.x + s * 0.9 + 0.18, Y.foot, Y.foot + 1.0, 0, 0.13);
    }
    for (const w of third) thirdWindow(q, w);
    for (const c of pil) {
      q.box(TRIM, c - PW * 0.62, c + PW * 0.62, Y.foot, Y.foot + 1.0, 0, 0.26);
      q.box(TRIM, c - PW * 0.7, c + PW * 0.7, Y.foot + 1.0, Y.foot + 1.14, 0, 0.33);
      pilaster(q, TRIM, c, PW, Y.foot + 1.14, Y.order, 0, 0.17, 'corinthian');
      atticPier(q, c, PW * 0.86);
    }
    // attic storey: plain fields framed between the brackets
    const top = at(Y.top[0], Y.top[1]);
    q.wall(WALL, 0, l, Y.order + 0.2, Y.frieze + 0.6, top, 0, 0.24);
    const free: Pt2[] = [];
    let from = 0;
    for (const [c, h] of [...top.map((w): Pt2 => [w.x, W / 2 + 0.52]), ...pil.map((c): Pt2 => [c, PW * 0.55]), [l + 1, 1] as Pt2].sort((u, v) => u[0] - v[0])) {
      if (c - h - from > 0.7) free.push([from + 0.12, c - h - 0.1]);
      from = c + h;
    }
    for (const w of top) atticWindow(q, w);
    for (const [u, v] of free) frame(q, TRIM, u, v, Y.attic + 0.24, Y.top[1] + 0.3, 0, 0.09, 0.04);
    for (const i of o.balconies ?? []) balcony(q, o.axes[i] - 1.2, o.axes[i] + 1.2, Y.foot + 0.05, 0.95, [o.axes[i] - 0.85, o.axes[i] + 0.85], 0.62, 0.3, 0.86);
  });
}

/** mouldings that run round all fronts */
function rings(p: Part) {
  p.run(PATH, [[0, Y.base - 0.04], [0.1, Y.base], [0.12, Y.base + 0.16], [0.16, Y.base + 0.2], [0.34, Y.base + 0.36], [0.38, Y.base + 0.48], [0.1, Y.ledge]], TRIM);
  p.run(PATH, [[0, Y.mezz[0] - 0.16], [0.1, Y.mezz[0] - 0.14], [0.12, Y.mezz[0] - 0.02], [0, Y.mezz[0]]], TRIM);
  p.run(PATH, [[0, Y.band - 0.1], [0.05, Y.band - 0.06], [0.05, Y.band + 0.14], [0.1, Y.band + 0.17], [0.1, Y.band + 0.34], [0.32, Y.band + 0.42], [0.36, Y.band + 0.58], [0.4, Y.band + 0.66], [0.08, Y.foot]], TRIM);
  // entablature of the order
  const o = Y.order;
  p.run(PATH, [[0.12, o - 0.02], [0.2, o], [0.2, o + 0.2], [0.24, o + 0.22], [0.24, o + 0.44], [0.3, o + 0.5], [0.2, o + 0.54], [0.2, o + 0.98], [0.26, o + 1.02], [0.26, o + 1.2], [0.52, o + 1.3], [0.56, o + 1.5], [0.66, o + 1.62], [0.66, o + 1.68], [0.1, Y.attic + 0.02]], TRIM);
  // main cornice on brackets
  const f = Y.frieze;
  p.run(PATH, [[0, f - 0.42], [0.1, f - 0.38], [0.1, f - 0.16], [0.18, f - 0.1], [0.08, f - 0.06], [0.08, f + 0.56], [0.14, f + 0.62], [0.2, f + 0.72], [0.2, f + 1.24], [0.98, f + 1.28], [1.0, f + 1.3], [1.0, f + 1.7], [1.08, f + 1.76], [1.18, f + 2.08], [1.2, f + 2.26], [0.4, f + 2.5], [-0.3, f + 2.5]], TRIM);
  const each = (d: number, draw: (q: Part, l: number, i: number) => void) => { const r = offset(PATH, d, false); for (let i = 0; i + 1 < r.length; i++) p.on(r[i], r[i + 1], (q, l) => draw(q, l, i)); };
  each(0, (q, l) => {
    if (l < 0.6) return;
    q.dentils(TRIM, 0.05, l - 0.05, Y.band + 0.2, Y.band + 0.33, 0.1, 0.24, 0.19, 0.11);
    q.dentils(TRIM, 0.05, l - 0.05, o + 1.04, o + 1.19, 0.26, 0.42, 0.2, 0.12);
    // egg row and scrolled brackets
    const n = Math.round(l / 0.66);
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) * l) / n;
      q.box(TRIM, x - 0.13, x + 0.13, f + 0.98, f + 1.25, 0.2, 0.86);
      q.box(TRIM, x - 0.11, x + 0.11, f + 0.86, f + 0.98, 0.2, 0.5);
      q.arc(TRIM, x, f + 0.93, 0, 0.09, 0.5, 0.55, 0, Math.PI * 2, 8);
    }
    q.detail(0.08, () => { const k = Math.round(l / 0.17); for (let i = 0; i < k; i++) q.ball(TRIM, [((i + 0.5) * l) / k, f + 0.66, 0.19], [0.055, 0.075, 0.05], 6); });
  });
}

/** balustrade between posts on the main cornice, a solid wall with garlands over the bay */
function parapet(p: Part) {
  const [a, b] = [Y.eaves - 0.02, Y.rail];
  const r = offset(PATH, -0.28, false);
  const post = (q: Part, x: number, w = 0.62, h = b + 0.12) => {
    q.box(TRIM, x - w / 2, x + w / 2, a, h - 0.16, -0.24, 0.24, true);
    q.box(TRIM, x - w / 2 - 0.07, x + w / 2 + 0.07, h - 0.16, h, -0.31, 0.31, true);
    q.box(TRIM, x - w / 2 - 0.04, x + w / 2 + 0.04, a, a + 0.24, -0.28, 0.28, true);
  };
  const steps: Array<[Pt2, Pt2, number]> = [];
  for (let i = 0; i + 1 < r.length; i++) steps.push([r[i], r[i + 1], i]);
  for (const [u, v, i] of steps) p.on(u, v, (q, l) => {
    const round = i >= 3 && i <= 6;
    const bay = i === 8 || i === 9 || i === 10;
    if (bay) {
      const h = b + 0.42;
      q.box(TRIM, -0.2, l + 0.2, a, h - 0.2, -0.2, 0.2, true);
      q.box(TRIM, -0.26, l + 0.26, h - 0.2, h - 0.04, -0.28, 0.28, true);
      if (i !== 9) return;
      for (const x of [0.35, 0.35 + (l - 0.7) / 3, 0.35 + (2 * (l - 0.7)) / 3, l - 0.35]) post(q, x, 0.72, h + 0.06);
      for (let k = 0; k < 3; k++) { const s = (l - 0.7) / 3; const x = 0.35 + s * k; q.add(((g) => { garland(g, x + 0.5, x + s - 0.5, h - 0.62); return g; })(new Part()), 0, 0, 0.21); frame(q, TRIM, x + 0.44, x + s - 0.44, a + 0.3, h - 0.32, 0.2, 0.05, 0.03); }
      return;
    }
    if (round || l < 0.95) { q.box(TRIM, -0.05, l + 0.05, a, b - 0.04, -0.24, 0.24, true); q.box(TRIM, -0.08, l + 0.08, b - 0.04, b + 0.12, -0.31, 0.31, true); return; }
    const n = Math.max(1, Math.round(l / 2.3));
    for (let k = 0; k <= n; k++) post(q, 0.31 + ((l - 0.62) * k) / n);
    for (let k = 0; k < n; k++) q.balustrade(TRIM, 0.62 + ((l - 0.62) * k) / n, ((l - 0.62) * (k + 1)) / n, a, b - a, 0, 0.27, 0.26);
  });
}

/** the round corner between its two pilasters */
function corner(p: Part) {
  for (let i = 0; i + 1 < CORNER.length; i++) p.on(CORNER[i], CORNER[i + 1], (q, l) => {
    q.flat(STONE, 0, l, 0.2, Y.base + 0.1, 0);
    q.box('clean#cfc8b9', -0.03, l + 0.03, 0.2, Y.plinth, 0, 0.17);
    q.flat(WALL, 0, l, Y.base + 0.1, Y.foot + 1.1, 0);
    q.flat(STONE, 0, l, Y.foot + 1.1, Y.order + 0.2, 0);
    q.flat(WALL, 0, l, Y.order + 0.2, Y.frieze + 0.6, 0);
    const n = 10;
    for (let k = 0; k < n; k++) { const s = (Y.base - 0.02 - Y.plinth) / n; const y = Y.plinth + s * k; q.box(STONE, -0.02, l + 0.02, y + 0.02, y + s - 0.02, 0, 0.1); }
    // smooth half round pier through the mezzanine
    q.box(TRIM, -0.02, l + 0.02, Y.mezz[0], Y.mezz[0] + 0.16, 0, 0.13);
    q.box(TRIM, -0.02, l + 0.02, Y.mezz[0] + 0.16, Y.band - 0.1, 0, 0.09);
    for (let y = Y.foot + 1.13; y < Y.order; y += 0.31) q.flat('#cbb3a2', 0, l, y - 0.009, y + 0.009, 0.006);
  });
}

export function fronts(): Part {
  const p = new Part();
  face(p, ...RING, { axes: Array.from({ length: 7 }, (_, i) => 1.95 + i * 3.54), doors: [3], balconies: [] });
  // long balcony on four big scrolls over the entrance
  p.on(...RING, (q) => balcony(q, 7.0, 18.15, Y.ledge + 0.1, 1.25, [7.3, 10.8, 14.35, 17.85], 1.35, 0.5));
  face(p, ...END, { axes: [3.5], pilasters: [0.52, 5.35], balconies: [0] });
  p.on(...END, (q) => balcony(q, 1.55, 5.45, Y.ledge + 0.1, 1.25, [2.0, 5.0], 1.35, 0.5));
  corner(p);
  face(p, ...SOUTH, { axes: [3.05], pilasters: [0.52] });
  p.on(SOUTH[1], BAY[0], side);
  face(p, ...BAY, { axes: [2.41, 5.94, 9.47], pilasters: [0.52, 4.17, 7.7, 11.12], white: true, doors: [1], balconies: [0, 1, 2] });
  p.on(BAY[1], FAR[0], side);
  face(p, ...FAR, { axes: [1.55], pilasters: [4.55] });
  p.on(FAR[1], REAR[0], (q, l) => { q.flat(STONE, 0, l, 0.2, Y.base + 0.1, 0); q.flat(WALL, 0, l, Y.base + 0.1, Y.frieze + 0.6, 0); rustic(q, STONE, 0, l, Y.plinth, Y.base - 0.02, 0.11, 0.43, 1.15); q.box('clean#cfc8b9', 0, l, 0.2, Y.plinth, 0, 0.17); });
  face(p, ...REAR, { axes: Array.from({ length: 7 }, (_, i) => 2.6 + i * 3.56), pilasters: [0.52, 25.7], doors: [3] });
  for (let i = 0; i + 1 < PARTY.length; i++) p.on(PARTY[i], PARTY[i + 1], (q, l) => q.flat('#cfc7b8', 0, l, 0.2, Y.eaves, 0));
  rings(p);
  parapet(p);
  return p;
}

/** the two short sides of the bay */
function side(q: Part, l: number) {
  const mid = l / 2;
  q.flat(STONE, 0, l, 0.2, Y.base + 0.1, 0);
  q.box('clean#cfc8b9', 0, l, 0.2, Y.plinth, 0, 0.17);
  rustic(q, STONE, 0, l, Y.plinth, Y.base - 0.02, 0.11, 0.43, 1.15);
  q.flat(WALL, 0, l, Y.base + 0.1, Y.frieze + 0.6, 0);
  rustic(q, WALL, 0, l, Y.mezz[0] + 0.02, Y.mezz[1] + 0.5, 0.055, 0.57, 1.1, [], 0, 0.03);
  q.box(TRIM, 0, l, Y.foot + 1.0, Y.foot + 1.12, 0, 0.09);
  q.box(TRIM, mid - PW * 0.62, mid + PW * 0.62, Y.foot, Y.foot + 1.0, 0, 0.26);
  q.box(TRIM, mid - PW * 0.7, mid + PW * 0.7, Y.foot + 1.0, Y.foot + 1.14, 0, 0.33);
  pilaster(q, TRIM, mid, PW, Y.foot + 1.14, Y.order, 0, 0.17, 'corinthian');
  atticPier(q, mid, PW * 0.86);
}

import { type StoneKit, type V2, type V3 } from './kit';
import { FLOOR } from './porch';
import { LEN, LOWER, NW, SW } from './west';

/**
 * Steps before the west door with their iron fence, from "Maria am Gestade Wien 2010 Westportal 1" (Commons). The yard falls away toward the river bank:
 * the flight goes on below its level. Kept apart from the church, for it must not be bent onto the ground.
 */
const STEP = '#b4b0a5';
const RISE = 0.19;
const TREAD = 0.31;
/** level the fence stands on */
const YARD = FLOOR - 8 * RISE;
/** outline of the fence: half of a long eight-sided figure */
const RIM: V2[] = [[3.35, 0], [3.35, 1.3], [2.3, 2.27], [1.2, 2.27]];

export function stairs(k: StoneKit) {
  k.moved(LOWER, () => k.front(NW, SW, () => k.at(LEN / 2 - 0.02, 0, 0, 0, () => {
    // up to the door: the last ones between the piers of the porch, in red marble
    for (let i = 0; i < 8; i++) {
      const y = FLOOR - i * RISE;
      const z = -0.62 + i * TREAD + (i ? 0.05 : 0);
      const inner = z < 0.5;
      const w = inner ? 0.86 + ((z + 0.95) / 1.3) * 0.6 : 2.2 + 0.12 * i;
      blocks(k, i < 2 ? '#c7a795' : STEP, -w, w, y - RISE - 0.03, y, inner ? -1.2 : 0.02, z);
    }
    // the platform and two steps with cut-off corners
    for (let i = 0; i < 2; i++) {
      const d = 0.24 + i * 0.36;
      const half: V2[] = [[3.35 + d, 0.02], [3.35 + d, 1.3 + d * 0.42], [2.3 + d * 0.42, 2.27 + d]];
      const ring: V2[] = [...half.map(([x, z]): V2 => [-x, z]), ...half.slice().reverse()];
      const y = YARD - i * RISE;
      k.deck(STEP, ring, y);
      for (let j = 0; j + 1 < ring.length; j++) k.front(ring[j], ring[j + 1], (l) => {
        const n = Math.max(1, Math.round(l / 1.7));
        for (let m = 0; m < n; m++) k.box(STEP, (m * l) / n + 0.004, ((m + 1) * l) / n - 0.004, y - RISE - 0.05, y + 0.001, -0.05, 0, 0.88 + 0.16 * k.rnd());
      });
    }
    // straight on down, between cheeks, where the street lies lower
    for (let i = 2; i < 8; i++) k.box(STEP, -2.6, 2.6, YARD - i * RISE - RISE - 0.02, YARD - i * RISE, 0.1, 2.87 + (i - 1) * TREAD, 0.92 + 0.1 * k.rnd());
    for (const s of [-1, 1]) {
      const [z0, z1] = [2.4, 2.87 + 7 * TREAD];
      const [y0, y1] = [YARD - 2 * RISE - 0.02, YARD - 8 * RISE];
      k.at(s * 2.78, 0, 0, -Math.PI / 2, () => k.slab(STEP, [[z0, y1 - 1], [z1, y1 - 1], [z1, y1 + 0.3], [z0 + 0.8, y0], [z0, y0]], -0.18, 0.18, true));
    }
    fence(k);
  })));
}

/** a course of long stones, each a little different */
function blocks(k: StoneKit, t: typeof STEP | '#c7a795', x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) {
  let x = x0;
  while (x < x1 - 0.01) {
    let e = x + 1.1 + 0.9 * k.rnd();
    if (x1 - e < 0.6) e = x1;
    const l = 0.88 + 0.16 * k.rnd();
    k.box(t, x, e - 0.006, y0, y1 - 0.02, z0, z1, l);
    k.quad(t, [x, y1 - 0.02, z1], [e - 0.006, y1 - 0.02, z1], [e - 0.006, y1, z1 - 0.025], [x, y1, z1 - 0.025], l);
    k.quad(t, [x, y1, z1 - 0.025], [e - 0.006, y1, z1 - 0.025], [e - 0.006, y1, z0], [x, y1, z0], l);
    x = e;
  }
}

const I = '#232323';
/** forged flower: four leaves bending out, a bud in the middle */
function flower(k: StoneKit, x: number, y: number, s: number) {
  k.at(x, y, 0, 0, () => {
    k.ring(4, 0, () => k.rib(I, [[0, 0, 0.01 * s], [0, 0.05 * s, 0.05 * s], [0, 0.1 * s, 0.075 * s], [0, 0.09 * s, 0.11 * s]], 0.014 * s, 4), Math.PI / 4);
    k.lathe(I, [[0.012 * s, 0], [0.035 * s, 0.06 * s], [0.02 * s, 0.12 * s], [0, 0.15 * s]], 0, 0, 5);
  });
}

/** wrought iron about both halves of the platform: a lattice, two rails with buds between them, flowers on top, spear heads hanging below; the way to the door stays open */
function fence(k: StoneKit) {
  for (const s of [-1, 1]) {
    const pts = RIM.map(([x, z]): V2 => [s * x, z]);
    pts.forEach(([x, z], i) => {
      if (!i) return;
      const heavy = i === 2;
      const top = heavy ? 2.75 : 2.6;
      k.at(x, YARD, z, 0, () => {
        const r = heavy ? 0.04 : 0.028;
        k.box(I, -r, r, 0, top, -r, r);
        k.fine(() => { for (const y of [0.42, 1.2, 1.95, 2.3]) k.box(I, -r - 0.012, r + 0.012, y, y + 0.045, -r - 0.012, r + 0.012); });
        if (heavy && s > 0) {
          // the cross stands on the right
          k.box(I, -0.028, 0.028, top, 3.15, -0.02, 0.02);
          k.box(I, -0.2, 0.2, 2.92, 2.97, -0.02, 0.02);
          for (const [a, b] of [[-0.22, 2.945], [0.22, 2.945], [0, 3.17]]) k.fine(() => k.ring(3, 0, () => k.ball(I, [a, b, 0.0], [0.03, 0.045, 0.03], 5)));
          for (const [a, b] of [[-0.21, 2.945], [0.21, 2.945], [0, 3.17]]) for (const [c, d] of [[0.035, 0], [-0.035, 0], [0, 0.035], [0, -0.035]]) k.ball(I, [a + c, b + d, 0], [0.022, 0.022, 0.014], 5);
        } else flower(k, 0, top, 1.5);
      });
    });
    for (let i = 0; i + 1 < pts.length; i++) {
      const [a, b] = s < 0 ? [pts[i], pts[i + 1]] : [pts[i + 1], pts[i]];
      k.front(a, b, (l) => k.at(0, YARD, 0, 0, () => panel(k, l)));
    }
    // two curls beside the last post
    for (const [y, d] of [[0.75, 1], [1.55, -1]]) k.at(s * 3.38, YARD + y, 1.3, s > 0 ? 0 : Math.PI, () => k.rib(I, Array.from({ length: 18 }, (_, j): V3 => { const t = j / 17; const r = 0.17 * (1 - t * 0.8); return [0.17 - Math.cos(t * 8) * r, d * Math.sin(t * 8) * r * 1.5, 0]; }), 0.01, 5));
  }
}

function panel(k: StoneKit, l: number) {
  for (const y of [0.42, 1.88, 2.06, 2.29]) k.box(I, 0, l, y, y + 0.03, -0.012, 0.018);
  // lattice of flat bars, those of one direction before the others
  const [y0, y1] = [0.45, 1.88];
  const h = y1 - y0;
  const step = 0.135;
  const slope = 1.05;
  for (const [d, z] of [[1, 0.006], [-1, -0.008]]) for (let c = -h / slope; c < l; c += step) {
    // clip the bar to the panel
    const u0 = Math.max(0, d > 0 ? -c : 0);
    const run = h / slope;
    const xs = [Math.max(0, c), Math.min(l, c + run)];
    if (xs[1] - xs[0] < 0.03) continue;
    const Y = (x: number) => (d > 0 ? y0 + (x - c) * slope : y1 - (x - c) * slope);
    k.bars(I, [{ p: [[xs[0], Y(xs[0])], [xs[1], Y(xs[1])]], w: 0.02, d: 0.008 }], 0, 0, z + u0 * 0);
  }
  k.fine(() => {
    // curls caught in the meshes
    for (let i = 0; i < l * 14; i++) {
      const [x, y, r, t] = [0.08 + k.rnd() * (l - 0.16), y0 + 0.1 + k.rnd() * (h - 0.2), 0.035 + 0.025 * k.rnd(), k.rnd() * 6];
      k.rib(I, Array.from({ length: 6 }, (_, j): V3 => [x + Math.cos(t + j * 0.8) * r, y + Math.sin(t + j * 0.8) * r, 0.014]), 0.006, 3);
    }
  });
  const n = Math.max(3, Math.round(l / 0.24));
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) * l) / n;
    k.box(I, x - 0.012, x + 0.012, 1.9, 2.46, -0.01, 0.014);
    k.fine(() => {
      flower(k, x, 2.44, 0.95);
      for (const e of [-1, 1]) {
        k.rib(I, [[x, 2.12, 0.01], [x + e * 0.035, 2.16, 0.012], [x + e * 0.06, 2.21, 0.012], [x + e * 0.05, 2.25, 0.012]], 0.009, 4);
        k.ball(I, [x + e * 0.055, 2.2, 0.012], [0.02, 0.028, 0.01], 5);
        k.rib(I, [[x, 1.98, 0.01], [x + e * 0.05, 1.97, 0.012], [x + e * 0.085, 1.92, 0.012]], 0.008, 4);
      }
    });
    for (const o of [-0.25, 0.25]) {
      const c = x + (o * l) / n;
      k.limb(I, [c, 0.42, 0], [c, 0.2, 0], 0.009, 0.009, 4);
      k.fine(() => k.lathe(I, [[0, 0.09], [0.03, 0.17], [0.009, 0.22]], c, 0, 4));
      k.fine(() => k.ball(I, [c, 0.52, 0.01], [0.02, 0.035, 0.01], 5));
    }
  }
}

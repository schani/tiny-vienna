import type { Pt2 } from '../../../types';
import { bays } from '../../heroes/eastKit';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { frame, scroll } from '../../heroes/palaceKit';
import { mask, rosette, shape } from '../../heroes/ringOrnament';
import { archOpening, halfIonic, HEAD, parapet, pedestal } from './front';
import { band, console_, steps } from './light';
import { courtPavilion, glazedDoor, tuscan } from './centre';
import { longFront } from './sides';
import { AXIS, BELT, C, CAP, keystone, mir, PIL, SILL, stamp } from './plan';

/** The great court with its arcades, and the plain light wells in the wings. */

/** court floor and the floor of the walks, three steps higher; both lie well over the street */
export const YARD = 3.4;
export const WALK = 3.85;
const DEPTH = 5.6;
const M = C.court;
const [RED, PALE, YOLK, WHITE] = ['#cb8270', '#c8c6a6', '#d8bd7e', '#e9dfc4'];

/** triglyph frieze over the arcade: [x0, x1] at the height of the belt */
function triglyphs(p: Part, len: number): void {
  const n = Math.round(len / 0.88);
  for (let i = 0; i < n; i++) stamp(p, 'triglyph', ((i + 0.5) * len) / n, 0, 0.05, (q) => {
    for (const x of [-0.14, 0, 0.14]) q.box(M, x - 0.045, x + 0.045, 10.95, 11.42, 0, 0.07);
    q.box(M, -0.2, 0.2, 11.42, 11.48, 0, 0.09);
    q.box(M, -0.2, 0.2, 10.84, 10.89, 0, 0.08);
  });
}

/** pattern of one bay of the marble floor: black and red bands round pale fields, a bent red band in the middle */
function floorBay(p: Part, w: number, d: number): void {
  const [B, R] = ['#3a3936', '#b06b50'];
  const y = WALK + 0.004;
  const at = (x: number, z: number, k = 0): V3 => [x, y + k, z];
  const rect = (m: Mat, x0: number, x1: number, z0: number, z1: number, k = 0) => p.quad(m, at(x0, z1, k), at(x1, z1, k), at(x1, z0, k), at(x0, z0, k));
  const [a, b, f, g] = [-w / 2 + 0.55, w / 2 - 0.55, -d + 0.5, -0.5];
  const ring = (m: Mat, x0: number, x1: number, z0: number, z1: number, t: number, k: number) => { rect(m, x0, x1, z0, z0 + t, k); rect(m, x0, x1, z1 - t, z1, k); rect(m, x0, x0 + t, z0 + t, z1 - t, k); rect(m, x1 - t, x1, z0 + t, z1 - t, k); };
  p.detail(0.12, () => {
    ring(B, a, b, f, g, 0.22, 0);
    const s = (g - f - 0.44) / 4;
    for (const [z0, z1] of [[f + 0.22, f + 0.22 + s], [g - 0.22 - s, g - 0.22]]) ring(R, a + 0.24, b - 0.24, z0 + 0.03, z1 - 0.03, 0.16, 0.002);
    for (const z of [f + 0.22 + s, g - 0.22 - s]) rect(B, a + 0.22, b - 0.22, z - 0.1, z + 0.1, 0.004);
    const [z0, z1, c] = [f + 0.45 + s, g - 0.45 - s, 0];
    ring(R, a + 0.24, b - 0.24, z0, z1, 0.15, 0.001);
    for (const k of [-1, 1]) p.quad(R, at(k < 0 ? a + 0.4 : c - 0.1, k < 0 ? z0 + 0.15 : z1 - 0.15), at(k < 0 ? a + 0.62 : c + 0.12, k < 0 ? z0 + 0.15 : z1 - 0.15), at(k < 0 ? c + 0.12 : b - 0.4, k < 0 ? z1 - 0.15 : z0 + 0.15), at(k < 0 ? c - 0.1 : b - 0.62, k < 0 ? z1 - 0.15 : z0 + 0.15));
  });
}

/** cross vault of one bay, drawn from below, with moulded ribs and an oval in its crown */
function vault(p: Part, w: number, d: number, open: number, spring: number): void {
  const [nx, nz] = [10, 8];
  const [R, H] = [w / 2 - 0.3, 1.75];
  const rise = (x: number, z: number) => {
    const u = Math.min(1, Math.abs(z) / (d / 2));
    const v = Math.min(1, Math.abs(x) / R);
    return spring + Math.max(H * Math.sqrt(1 - u * u), (open / 2 + 0.12) * Math.sqrt(1 - v * v));
  };
  const at = (i: number, j: number): V3 => {
    const [x, z] = [Math.sin(((i / nx - 0.5) * Math.PI)) * R, Math.sin(((j / nz - 0.5) * Math.PI)) * (d / 2)];
    return [x, rise(x, z), z - d / 2];
  };
  p.curve(() => { for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) p.quad(YOLK, at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), 1.25); });
  // broad rib over the piers at both ends
  for (const s of [-1, 1]) for (let j = 0; j < nz; j++) {
    const q = (k: number, x: number, lift = 0): V3 => { const z = Math.sin((k / nz - 0.5) * Math.PI) * (d / 2); return [x, spring + H * Math.sqrt(Math.max(0, 1 - (2 * z / d) ** 2)) - 0.1 + lift, z - d / 2]; };
    const [x0, x1] = s < 0 ? [-w / 2, -R] : [R, w / 2];
    p.quad(WHITE, q(j, x0), q(j, x1), q(j + 1, x1), q(j + 1, x0), 1.1);
    const e = s < 0 ? x1 : x0;
    if (s < 0) p.quad(WHITE, q(j, e), q(j, e, 0.12), q(j + 1, e, 0.12), q(j + 1, e), 0.9);
    else p.quad(WHITE, q(j, e, 0.12), q(j, e), q(j + 1, e), q(j + 1, e, 0.12), 0.9);
  }
  p.detail(0.12, () => {
    for (let i = 0; i < 20; i++) {
      const q = (k: number, r: number, y: number): V3 => { const a = (k / 20) * Math.PI * 2; return [Math.cos(a) * 0.85 * r, spring + H - y, Math.sin(a) * 0.5 * r - d / 2]; };
      p.quad(WHITE, q(i, 0.86, 0.1), q(i + 1, 0.86, 0.1), q(i + 1, 1.05, 0.1), q(i, 1.05, 0.1));
    }
    // moulded lines that lie on the vault
    const trace = (o: Pt2[], w: number, m: Mat = WHITE) => { for (let i = 0; i + 1 < o.length; i++) {
      const [a, b] = [o[i], o[i + 1]];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const [nx, nz] = [(-(b[1] - a[1]) / l) * w * 0.5, ((b[0] - a[0]) / l) * w * 0.5];
      const q = (c: Pt2, s: number): V3 => [c[0] + nx * s, rise(c[0] + nx * s, c[1] + nz * s) - 0.03, c[1] + nz * s - d / 2];
      p.quad(m, q(a, -1), q(b, -1), q(b, 1), q(a, 1), 1.15);
    } };
    // groins, where the cross vault meets the long one
    const groin = Array.from({ length: 9 }, (_, i): Pt2 => {
      const x = R * (0.985 - (i / 8) * 0.62);
      const h = (open / 2 + 0.12) * Math.sqrt(1 - (x / R) ** 2);
      return [x, (d / 2) * Math.sqrt(Math.max(0, 1 - (h / H) ** 2))];
    }).filter(([, z]) => z < (d / 2) * 0.97);
    for (const s of [-1, 1]) for (const t of [-1, 1]) {
      trace(groin.map(([x, z]): Pt2 => [x * s, z * t]), 0.11);
      const [x, z] = groin[groin.length - 1];
      trace([[x * s, z * t], [0.95 * s, 0.32 * t]], 0.07);
      // small scroll in each quarter
      trace(Array.from({ length: 11 }, (_, i): Pt2 => { const a = (i / 10) * Math.PI * 1.7; return [s * (1.42 + Math.cos(a) * 0.17), t * (0.5 + Math.sin(a) * 0.17)]; }), 0.045);
    }
    for (const s of [-1, 1]) trace([[s * 0.95, 0.3], [s * (R - 0.2), 0.95], [s * (R - 0.2), -0.95], [s * 0.95, -0.3]], 0.05);
  });
}

type Side = 'windows' | 'stairs';
/** arcade of n arches with the walk behind it */
function arcade(p: Part, len: number, x0: number, n: number, side: Side): void {
  const step = (len - 2 * x0) / n;
  const [open, hi] = [3.0, 9.7];
  const spring = hi - open / 2;
  const xs = Array.from({ length: n }, (_, i) => x0 + (i + 0.5) * step);
  const wins = xs.map((x): Win => ({ x, w: open, lo: WALK, hi, arch: true }));
  p.wall(M, 0, len, WALK, PIL + 0.2, wins, 0, 1.0);
  // inner face of the piers, in the shade of the walk
  const q = new Part();
  q.wall('#b9ae98', -len, 0, WALK, spring + 1.75, wins.map((w) => ({ ...w, x: -w.x })), 0, 0);
  p.add(q, 0, 0, -1.0, Math.PI);
  for (const v of wins) stamp(p, 'court-arch', v.x, 0, 0, (s) => {
    const r = open / 2;
    for (const k of [-1, 1]) {
      const [a, b] = k > 0 ? [r, r + 0.24] : [-r - 0.24, -r];
      s.box(M, a, b, WALK, WALK + 0.5, 0, 0.12);
      s.box(M, a, b, WALK + 0.5, spring - 0.42, 0, 0.05);
      for (const [y, h, d] of [[spring - 0.42, 0.07, 0.12], [spring - 0.35, 0.16, 0.07], [spring - 0.19, 0.08, 0.15], [spring - 0.11, 0.11, 0.21]]) {
        s.box(M, a, b, y, y + h, 0, d);
        const e = k * r;
        s.box(M, Math.min(e, e - k * d * 0.6), Math.max(e, e - k * d * 0.6), y, y + h, -1.06, d, true);
      }
      s.box(M, Math.min(k * r, k * (r - 0.1)), Math.max(k * r, k * (r - 0.1)), WALK, WALK + 0.42, -1.06, 0.12, true);
    }
    band(s, M, 0, spring, steps(r, r + 0.31), 0, Math.PI, 16);
    keystone(s, M, 0, hi - 0.04, hi + 0.66, 0.02, 0.24, (k) => mask(k, M, 0, hi + 0.3, 0.26, 0.42, true));
  });
  for (let i = 0; i <= n; i++) {
    const x = x0 + i * step;
    pedestal(p, '#d2cabb', x, 1.12, 0.62, WALK, WALK + 0.95);
    stamp(p, `tuscan${M}`, x, 0, 0.1, (s) => tuscan(s, M, WALK + 0.95, PIL + 0.15, 0.42));
  }
  triglyphs(p, len);
  // three steps down to the lawn, the floor of the walk, the vault, the wall with its windows and doors
  for (let i = 0; i < 3; i++) p.box('#c9c4b8', 0, len, YARD, WALK - i * 0.15, 0, 0.72 + i * 0.36, false, 0.98 - (i % 2) * 0.05);
  const D = DEPTH - 1;
  const inner = new Part();
  inner.quad('slab#d9d2c2', [0, WALK, 1.0], [len, WALK, 1.0], [len, WALK, -D], [0, WALK, -D], 0.95);
  const back: Win[] = side === 'windows' ? xs.map((x): Win => ({ x, w: 1.5, lo: 5.55, hi: 8.35 })) : [2, 8, 13].map((k): Win => ({ x: xs[k], w: 1.7, lo: WALK + 1.05, hi: 7.4 }));
  const wall = new Part();
  wall.wall(RED, 0, len, WALK, spring + 1.75, back, 0, 0.3);
  wall.box('#b3ac9d', 0, len, WALK, WALK + 0.36, 0, 0.08);
  for (const v of back) {
    if (side === 'windows') {
      wall.pane(v, -0.26, C.sash, 2, 0, 0.1);
      stamp(wall, 'walk-window', v.x, 0, 0, (s) => {
        s.surround('#c9c1b2', { ...v, x: 0 }, 0, 0.3, 0.14, 0);
        s.box('#c9c1b2', -1.2, 1.2, 5.33, 5.55, 0, 0.3);
        for (const k of [-1, 1]) console_(s, '#c9c1b2', k * 0.92, 4.8, 5.33, 0, 0.27, 0.24);
      });
    } else stairDoor(wall, v);
  }
  // pale pilasters carry the ribs; a bust stands before every other one
  for (let i = 0; i <= n; i++) {
    const x = x0 + i * step;
    wall.box(PALE, x - 0.28, x + 0.28, WALK + 0.3, spring - 0.34, 0, 0.14);
    wall.box('#b3ac9d', x - 0.34, x + 0.34, WALK, WALK + 0.36, 0, 0.22);
    for (const [y, h, d] of [[spring - 0.34, 0.12, 0.2], [spring - 0.22, 0.1, 0.27], [spring - 0.12, 0.12, 0.36]]) wall.box(WHITE, x - 0.28 - (d - 0.14) * 0.5, x + 0.28 + (d - 0.14) * 0.5, y, y + h, 0, d);
    if (i % 2 || i === 0 || i === n) continue;
    wall.box('#bfb8ab', x - 0.24, x + 0.24, WALK, WALK + 0.12, 0.3, 0.78, true);
    wall.box('#cdc6b8', x - 0.19, x + 0.19, WALK + 0.12, WALK + 1.32, 0.35, 0.73, true);
    wall.box('#cdc6b8', x - 0.23, x + 0.23, WALK + 1.32, WALK + 1.4, 0.31, 0.77, true);
  }
  if (side === 'stairs') for (const [k, x] of xs.entries()) if (![2, 8, 13].includes(k)) tablet(wall, x + 0.1 * ((k % 3) - 1), k);
  inner.add(wall, 0, 0, -D);
  for (const [k, x] of xs.entries()) {
    stamp(inner, `floor${step.toFixed(2)}`, x, 0, 0, (s) => floorBay(s, step, D));
    stamp(inner, `vault${step.toFixed(2)}`, x, 0, 0, (s) => vault(s, step, D, open, spring));
    if (k % 2) {
      inner.limb('#6d6a62', [x, spring + 1.7, -D / 2], [x, 7.75, -D / 2], 0.012, 0.012, 4);
      inner.ball('lamp#f3efe2', [x, 7.5, -D / 2], 0.24, 18);
    }
    // benches between the piers
    if (k % 3 === 1) stamp(inner, 'bench', x, WALK, 0.55, (s) => {
      for (const z of [-0.2, -0.05, 0.1]) s.box('#5e4232', -1.1, 1.1, 0.42, 0.46, z, z + 0.12, true);
      for (const y of [0.62, 0.78]) s.box('#5e4232', -1.1, 1.1, y, y + 0.12, 0.26, 0.3, true);
      for (const u of [-0.8, 0.8]) { s.box('#6b6f72', u - 0.03, u + 0.03, 0, 0.42, -0.16, 0.22, true); s.box('#6b6f72', u - 0.03, u + 0.03, 0.42, 0.9, 0.24, 0.28, true); }
    });
  }
  // yellow end walls with a dark red niche
  for (const [e, r] of [[x0 + 0.001, Math.PI / 2], [len - x0 - 0.001, -Math.PI / 2]] as const) {
    const s = new Part();
    const v: Win = { x: 0, w: 2.7, lo: WALK, hi: 8.9, arch: true };
    s.wall('#dcc58a', -D / 2, D / 2, WALK, spring + 1.75, [v], 0, 0.8);
    s.flat('#8c2f2a', -1.4, 1.4, WALK, 9, -0.8);
    s.surround(WHITE, v, 0, 0.3, 0.12, 0);
    s.box('#b3ac9d', -D / 2, D / 2, WALK, WALK + 0.36, 0, 0.08);
    s.box('#c9c1b2', -0.55, 0.55, WALK, WALK + 0.9, -0.76, -0.2, true);
    if (x0 > 0.3) inner.box(M, r > 0 ? 0 : len - x0, r > 0 ? x0 : len, WALK, spring + 1.75, -D, 0);
    inner.add(s, e, 0, -D / 2, r);
  }
  p.add(inner, 0, 0, -1.0);
}
/** stone doorway of a staircase, five steps up between cheeks */
function stairDoor(p: Part, v: Win): void {
  const G = '#c9c1b2';
  p.quad('#4f3322', [v.x - 0.85, v.lo, -0.28], [v.x + 0.85, v.lo, -0.28], [v.x + 0.85, v.hi, -0.28], [v.x - 0.85, v.hi, -0.28]);
  for (const s of [-1, 1]) {
    p.pane({ x: v.x + s * 0.42, w: 0.62, lo: v.lo + 0.9, hi: v.hi - 0.2 }, -0.25, '#5b3b27', 1, 3, 0.07);
    frame(p, '#6a4630', v.x + s * 0.42 - 0.34, v.x + s * 0.42 + 0.34, v.lo + 0.1, v.lo + 0.8, -0.27, 0.06, 0.03);
    p.box(G, v.x + s * 1.08 - 0.23, v.x + s * 1.08 + 0.23, WALK, v.hi, 0, 0.22);
    scroll(p, G, v.x + s * 1.08, v.hi, v.hi + 0.5, 0.1, 0.3, 0.3);
    p.box('#d0c8b9', v.x + s * 1.35 - 0.16, v.x + s * 1.35 + 0.16, WALK, WALK + 1.75, 0, 0.5);
    p.box('#d0c8b9', v.x + s * 1.35 - 0.16, v.x + s * 1.35 + 0.16, WALK, WALK + 0.95, 0.5, 1.5);
  }
  p.box(G, v.x - 1.3, v.x + 1.3, v.hi, v.hi + 0.5, 0, 0.16);
  p.text('#4b473f', 'STIEGE', v.x, v.hi + 0.14, 0.2, 0.17, 0.01, 7.4, true);
  p.hood(G, v.x, 1.4, v.hi + 0.5, 0, 1, 0.46, 0.55);
  for (let i = 0; i < 6; i++) p.box('#c5bfb1', v.x - 1.2, v.x + 1.2, WALK, WALK + 0.175 * (i + 1), 0, 1.75 - i * 0.29);
}
/** small wall monuments: a dark or pale slab in a frame, by turns gabled, round-headed or plain */
function tablet(p: Part, x: number, k: number): void {
  const [m, f] = [['#4a4640', '#8a5d3c', '#d9d1c1', '#5b5348'][k % 4], ['#cfc6b5', '#3d3a35', '#e4dccb'][k % 3]];
  const [w, h, y] = [0.42 + 0.09 * (k % 3), 1.0 + 0.16 * (k % 4), 5.65 + 0.12 * (k % 3)];
  p.box(m, x - w, x + w, y, y + h, 0, 0.07);
  frame(p, f, x - w - 0.09, x + w + 0.09, y - 0.09, y + h + 0.09, 0, 0.1, 0.13);
  p.box(f, x - w - 0.18, x + w + 0.18, y - 0.2, y - 0.08, 0, 0.2);
  if (k % 3 === 0) p.hood(f, x, w + 0.12, y + h + 0.1, 0, 1, 0.22, 0.32);
  else if (k % 3 === 1) p.arc(f, x, y + h + 0.06, 0, w * 0.8, 0, 0.1, 0, Math.PI, 12);
  p.arc(f, x, y + h * 0.62, 0.24, 0.3, 0.07, 0.11, 0, Math.PI * 2, 18);
  p.arc(m, x, y + h * 0.62, 0, 0.24, 0.07, 0.085, 0, Math.PI * 2, 18);
  for (let i = 0; i < 3; i++) p.detail(0.03, () => p.box(f, x - w * 0.7, x + w * 0.7, y + 0.12 + i * 0.09, y + 0.15 + i * 0.09, 0.07, 0.078));
}

/** two-storeyed walls beside the middle block: three glazed doors below, three round-headed windows above */
function frontSide(p: Part, len: number): void {
  const xs = bays(0.55, len - 0.55, 3);
  const doors = xs.map((x): Win => ({ x, w: 2.7, lo: WALK, hi: 9.5, arch: true }));
  p.wall(M, 0, len, YARD, PIL + 0.2, doors, 0, 0.8);
  p.box('#c9c4b8', 0, len, YARD, WALK, 0, 0.72);
  p.box('#c9c4b8', 0, len, YARD, WALK - 0.15, 0, 1.08);
  p.box('#c9c4b8', 0, len, YARD, WALK - 0.3, 0, 1.44);
  for (const v of doors) glazedDoor(p, v, M);
  p.wall(M, 0, len, BELT, CAP + 0.1, xs.map((x): Win => ({ x, w: 2.45, lo: SILL, hi: HEAD, arch: true })), 0, 0.46);
  const step = (len - 1.1) / 3;
  for (let i = 0; i < 4; i++) {
    const x = 0.55 + i * step;
    pedestal(p, '#d2cabb', x, 1, 0.6, WALK, WALK + 0.95);
    stamp(p, `tuscan${M}`, x, 0, 0.1, (s) => tuscan(s, M, WALK + 0.95, PIL + 0.15, 0.42));
    pedestal(p, M, x, 1, 0.56);
    halfIonic(p, M, x);
  }
  for (const x of xs) {
    archOpening(p, M, x, 2.45, { bosses: false });
    parapet(p, M, x - 1.36, x + 1.36, BELT, SILL);
  }
  triglyphs(p, len);
}
/** court face of the middle block over its ground floor */
function pavilionUp(p: Part, len: number): void {
  const xs = [-1, 0, 1].map((k) => len / 2 + k * 4.75);
  p.wall(M, 0, len, BELT, CAP + 0.1, xs.map((x): Win => ({ x, w: 2.7, lo: SILL, hi: HEAD, arch: true })), 0, 0.46);
  for (const x of xs) {
    archOpening(p, M, x, 2.7, { bosses: false });
    parapet(p, M, x - 1.6, x + 1.6, BELT, SILL);
  }
  for (const k of [-1.5, -0.5, 0.5, 1.5]) {
    pedestal(p, M, len / 2 + k * 4.75, 1.12, 0.6);
    halfIonic(p, M, len / 2 + k * 4.75);
  }
  for (const x of [1.35, len - 1.35]) frame(p, M, x - 0.9, x + 0.9, SILL + 0.3, CAP - 0.4, 0, 0.08, 0.05);
}

export const COURT = { u0: -38.8, u1: 31.6, uP: 25.8, w: 22.8, wP: 9.7 };
/** the lines of the cornices round the court, left to right seen from inside */
export const RIM: Pt2[] = [[COURT.u1, COURT.w], [COURT.u0, COURT.w], mir([COURT.u0, COURT.w]), mir([COURT.u1, COURT.w])];

export function greatCourt(p: Part): void {
  const { u0, u1, uP, w, wP } = COURT;
  p.on([u1, w], [u0, w], (q, l) => { arcade(q, l, 0.3, 16, 'stairs'); longFront(q, l, 16, M, true); });
  p.on(mir([u0, w]), mir([u1, w]), (q, l) => { arcade(q, l, 0.3, 16, 'windows'); longFront(q, l, 16, M, true); });
  p.on([u0, w], mir([u0, w]), (q, l) => { arcade(q, l, 1.0, 10, 'windows'); longFront(q, l, 10, M, true); });
  p.on([u1, wP], [u1, w], frontSide);
  p.on(mir([u1, w]), mir([u1, wP]), frontSide);
  p.on(mir([uP, wP]), [uP, wP], (q, l) => { courtPavilion(q, l, YARD); triglyphs(q, l); pavilionUp(q, l); });
  for (const [a, b] of [[[uP, wP], [u1, wP]], [mir([u1, wP]), mir([uP, wP])]] as Array<[Pt2, Pt2]>) p.on(a, b, (q, l) => {
    q.wall(M, 0, l, YARD, PIL + 0.2, [], 0, 0);
    q.courses(M, 0, l, YARD + 0.9, PIL, 0, 0.05, 0.6, [], 1.5, 0.05);
    q.box(M, 0, l, YARD, YARD + 0.9, 0, 0.16);
    triglyphs(q, l);
    q.wall(M, 0, l, BELT, CAP + 0.1, [], 0, 0);
    q.box(M, 0, l, BELT, SILL, 0, 0.12);
    frame(q, M, 0.8, l - 0.8, SILL + 0.3, CAP - 0.4, 0, 0.08, 0.05);
  });
  ground(p);
}

/** pale paving in front of the middle block, lawn towards the library, the round deck, the inlaid shadow of a woman */
function ground(p: Part): void {
  const { u0, u1, w } = COURT;
  const n = 2 * AXIS - w;
  const y = YARD;
  const plane = (m: Mat, pts: Pt2[], h: number) => p.volume(pts, h - 0.03, h, m, null);
  plane('slab#c9c0b0', [[u0, w], [u1, w], [u1, n], [u0, n]], y);
  const lawn: Pt2[] = [[-37, 20.6], [-0.2, 20.6], [-0.2, 5.6]];
  for (let i = 0; i <= 12; i++) { const a = Math.PI / 2 + 0.2 - (i / 12) * (Math.PI + 0.4); lawn.push([1.2 - Math.sin(a + Math.PI / 2 - Math.PI / 2) * 0 - 4.9 * Math.cos((i / 12 - 0.5) * 1.9), AXIS + 0.3 + 5.4 * Math.sin((0.5 - i / 12) * 1.9) * 1.15]); }
  lawn.push([-0.2, -5.6], [-0.2, -21.6], [-37, -21.6]);
  plane('#6c7e50', lawn, y + 0.05);
  p.run([...lawn].reverse(), [[0.14, y], [0.14, y + 0.07], [0, y + 0.07]], '#b9b3a6', true);
  // round timber deck
  p.lathe('#6d655a', [[3.75, y], [3.75, y + 0.42], [3.85, y + 0.42], [3.85, y + 0.5]], -16.5, -0.7, 40);
  for (let i = 0; i < 26; i++) {
    const x = -3.8 + i * 0.295;
    const h = Math.sqrt(Math.max(0, 3.84 ** 2 - (x + 0.14) ** 2));
    p.box('#7d7467', -16.5 + x, -16.5 + x + 0.275, y + 0.46, y + 0.505, -0.7 - h, -0.7 + h, false, 0.92 + 0.16 * ((i * 7) % 5) * 0.2);
  }
  // Der Muse reicht's: silhouette in dark granite, its feet at the fountain
  const woman: Pt2[] = [[-3.2, -1], [1, -3.5], [4, -6], [8, -8.7], [7.6, -9.9], [9, -10.9], [11.4, -11.1], [12.6, -10], [12.3, -11.4], [13.4, -12.6], [15.2, -12.8], [16, -11.4], [15, -9.9], [17, -10.6], [19, -12.8], [19.8, -13.4], [20.2, -12.6], [18.5, -10.2], [15.5, -8], [12, -6.3], [9.5, -3.5], [7.5, -1.4], [4.5, 1.6], [2.2, 4.3], [0.3, 5.4], [0.2, 4.4], [3, 1.4], [5, -1.5], [6.2, -4.5], [4, -3.4], [0.2, -1.2], [-3, 0.1]];
  const q = new Part();
  shape(q, 'slab#5d5c58', woman.map(([a, b]): Pt2 => [a, -b]), 0);
  for (let i = 0; i < q.pos.length; i += 9) p.up('slab#5d5c58', ...([0, 3, 6].map((k): V3 => [q.pos[i + k], y + 0.012, -q.pos[i + k + 1]]) as [V3, V3, V3]));
  // base of the Kastalia fountain
  const S = '#cfc9bc';
  p.box(S, -5.1, -2.9, y, y + 0.22, -1.5, 0.7, true);
  p.box(S, -4.85, -3.15, y + 0.22, y + 0.5, -1.25, 0.45, true);
  p.box(S, -4.7, -3.3, y + 0.5, y + 1.5, -1.1, 0.3, true);
  p.box(S, -4.82, -3.18, y + 1.5, y + 1.66, -1.22, 0.42, true);
  p.on([-3.3, 0.3], [-3.3, -1.1], (s, l) => { mask(s, S, l / 2, y + 1.05, 0, 0.42, true); rosette(s, S, 0.25, y + 1.05, 0, 0.12); rosette(s, S, l - 0.25, y + 1.05, 0, 0.12); });
  p.lathe(S, [[0.36, y + 0.3], [0.62, y + 0.52], [0.66, y + 0.6], [0.55, y + 0.6], [0.4, y + 0.5], [0, y + 0.46]], -2.75, AXIS, 20);
  // round of dark steps let into the paving
  for (let i = 0; i < 4; i++) {
    const [r, a0, a1] = [4.2 - i * 0.55, -0.5, 2.3];
    for (let k = 0; k < 18; k++) {
      const at = (j: number, q: number, h: number): V3 => { const a = a0 + ((a1 - a0) * j) / 18; return [19 + Math.cos(a) * q, y + h, 4 + Math.sin(a) * q]; };
      const h = 0.44 - i * 0.12;
      p.up('#5b5a58', at(k, r, h), at(k + 1, r, h), at(k + 1, r - 0.55, h));
      p.up('#5b5a58', at(k, r, h), at(k + 1, r - 0.55, h), at(k, r - 0.55, h));
      p.quad('#6a6866', at(k, r - 0.55, h - 0.12), at(k + 1, r - 0.55, h - 0.12), at(k + 1, r - 0.55, h), at(k, r - 0.55, h));
      if (!i) p.quad('#6a6866', at(k + 1, r, 0), at(k, r, 0), at(k, r, h), at(k + 1, r, h));
    }
  }
  // glass box over the stairs to the lecture rooms below
  p.box('sky#b8d2cb', -36.4, -31.6, y, y + 1.15, 17.6, 19.6, true);
}

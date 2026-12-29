import { type Mat, type Part, type V3, type Win } from '../../heroes/iconicKit';
import type { Pt2 } from '../../../types';
import { COPPER, FOOT, GLASS, GUTTER, hewn, IRON, LIME, pick, pierced, pipe, SHADE, trim, WHITE } from './skin';

/**
 * Nave with its aisles, transept and choir up to the main cornice, and their roofs. Bays, buttresses and outlines from the survey; the roofs
 * follow the laser heights, which lie lower at the eaves than the city's roof model.
 */

const S = [-1, 1] as const;
const RIDGE = 33.4;
const EAVE = 24.95;
/** the slope is gentler over the lowest metre */
const BEND = 0.15;
const LOW = 25.75;
const DARK: Mat = '#33383a';
/** new tiles towards the convent, old ones towards the lane */
const NEW: Mat = 'tile#9d624e';
const OLD: Mat = 'tile#74574a';

/** outer line of transept, choir and towers, left to right seen from outside */
export const BODY: Pt2[] = [[7.2, -24.75], [12.4, -24.75], [12.6, -49.5], [-11.24, -50], [-11.45, -25.25], [-7.2, -25.25]];
/** buttresses along the nave */
const FINS = [-4.95, -11.85, -18.75];
/** middles of the bays */
const BAYS = [-2.9, -8.4, -15.3, -22];

export function nave(p: Part) {
  for (const s of S) {
    clerestory(p, s);
    aisle(p, s);
  }
  transept(p);
  roof(p);
}

/** wall seen from the side s from zf (towards the square) to zb; t turns a depth into the length along the wall */
function flank(p: Part, s: number, [xf, zf]: Pt2, [xb, zb]: Pt2, draw: (q: Part, t: (z: number) => number, len: number) => void) {
  const [a, b]: Pt2[] = s > 0 ? [[xf, zf], [xb, zb]] : [[xb, zb], [xf, zf]];
  p.on(a, b, (q, len) => draw(q, (z) => (s > 0 ? ((zf - z) / (zf - zb)) * len : ((z - zb) / (zf - zb)) * len), len));
}

/** half-round window divided by a frame of iron, or a round one */
function lunette(p: Part, o: Win, z: number) {
  const r = o.w / 2;
  p.pane({ ...o, lo: o.hi - r }, z, DARK, 1, 1, 0.06, GLASS);
  p.detail(0.05, () => {
    const n = Math.round(o.w / 0.6);
    for (let i = 1; i < n; i++) { const x = -r + (o.w * i) / n; p.box(DARK, o.x + x - 0.022, o.x + x + 0.022, o.hi - r, o.hi - r + Math.sqrt(r * r - x * x), z, z + 0.05); }
    for (let y = 0.45; y < r; y += 0.45) { const w = Math.sqrt(r * r - y * y); p.box(DARK, o.x - w, o.x + w, o.hi - r + y - 0.02, o.hi - r + y + 0.02, z, z + 0.045); }
  });
}

function oculus(p: Part, m: Mat, x: number, y: number, rx: number, ry: number, z: number, half: number, y0: number, y1: number) {
  const n = 28;
  const at = (i: number, k = 1): Pt2 => { const a = (i / n) * 2 * Math.PI; return [x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]; };
  // wall round the hole: from each point out to the rectangle
  const box = (i: number): Pt2 => { const a = (i / n) * 2 * Math.PI; const [c, s] = [Math.cos(a), Math.sin(a)]; const [u, v] = [half / Math.max(1e-6, Math.abs(c)), (s > 0 ? y1 - y : y - y0) / Math.max(1e-6, Math.abs(s))]; const k = Math.min(u, v); return [x + c * k, y + s * k]; };
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [at(i), box(i), box(i + 1), at(i + 1)];
    p.quad(m, [...a, z], [...b, z], [...c, z], [...d, z]);
    // corner of the rectangle between two rays
    if (Math.abs(b[0] - c[0]) > 1e-6 && Math.abs(b[1] - c[1]) > 1e-6) { const e: Pt2 = [Math.abs(b[0] - x) > half - 1e-6 ? b[0] : c[0], Math.abs(b[1] - y0) < 1e-6 || Math.abs(b[1] - y1) < 1e-6 ? b[1] : c[1]]; p.tri(m, [...b, z], [...e, z], [...c, z]); }
  }
  p.curve(() => { for (let i = 0; i < n; i++) { const [a, b] = [at(i), at(i + 1)]; p.quad(m, [...a, z], [...b, z], [...b, z - 0.35], [...a, z - 0.35], 0.78); } });
  p.curve(() => { for (let i = 0; i < n; i++) p.quad(LIME, [...at(i, 1.04), z + 0.02], [...at(i, 1.22), z + 0.02], [...at(i + 1, 1.22), z + 0.02], [...at(i + 1, 1.04), z + 0.02]); });
  for (let i = 0; i < n; i++) p.tri(`glass${GLASS}`, [x, y, z - 0.33], [...at(i), z - 0.33], [...at(i + 1), z - 0.33]);
  p.box(DARK, x - 0.03, x + 0.03, y - ry, y + ry, z - 0.33, z - 0.27);
  p.box(DARK, x - rx, x + rx, y - 0.03, y + 0.03, z - 0.33, z - 0.28);
}

function clerestory(p: Part, s: 1 | -1) {
  flank(p, s, [s * 7.24, -1.4], [s * 7.24, -25.3], (q, t) => {
    // piers between the bays carry on as strips up to the cornice
    const cuts = [-1.4, ...FINS, -25.3];
    for (let i = 0; i < 4; i++) {
      const [a, b] = [t(cuts[i]), t(cuts[i + 1])].sort((u, v) => u - v);
      const x = t(BAYS[i]);
      const half = Math.min(x - a, b - x, 1.4);
      const win: Win[] = i ? [{ x, w: 3.5, lo: 20.25, hi: 22.0, arch: true }] : [];
      q.wall(WHITE, a, b, 15.5, 22.45, win, 0, 0.32);
      oculus(q, WHITE, x, 23.42, 0.62, 0.5, 0, half, 22.45, 24.4);
      q.flat(WHITE, a, x - half, 22.45, 24.4, 0);
      q.flat(WHITE, x + half, b, 22.45, 24.4, 0);
      for (const o of win) {
        lunette(q, o, -0.3);
        q.arc(LIME, x, 20.25, 1.78, 1.93, 0, 0.03, 0, Math.PI, 20);
        q.box(SHADE, x - 1.95, x + 1.95, 20.12, 20.25, -0.3, 0.08);
      }
    }
    const [l, r] = [t(s > 0 ? -1.4 : -25.3), t(s > 0 ? -25.3 : -1.4)];
    q.box(WHITE, l, r, 24.4, 24.55, 0, 0.1);
    q.run([[l, 0], [r, 0]], [[0.1, 24.5], [0.14, 24.6], [0.24, 24.7], [0.24, 24.82], [0.3, 24.88]], WHITE);
    q.run([[l, 0], [r, 0]], [[0.28, 24.86], [0.44, 24.9], [0.46, 25.0], [0.3, 25.02]], GUTTER);
  });
  // buttresses with a steep lid of black sheet metal
  for (const z of FINS) {
    const [i, o] = [7.2, 9.08];
    const h = 0.5;
    const yo = 22.1;
    const yi = 23.75;
    const side = (zz: number, k: number) => {
      const q: V3[] = [[s * i, 16.5, zz], [s * o, 16.5, zz], [s * o, yo, zz], [s * i, yi, zz]];
      if (s * k > 0) p.quad(WHITE, q[0], q[1], q[2], q[3], 0.95); else p.quad(WHITE, q[1], q[0], q[3], q[2], 0.95);
    };
    side(z + h, 1);
    side(z - h, -1);
    p.on(s > 0 ? [o, z + h] : [-o, z - h], s > 0 ? [o, z - h] : [-o, z + h], (q, len) => {
      q.flat(WHITE, 0, len, 16.5, yo, 0);
      q.quad('metal#4a4f50', [-0.06, yo - 0.04, 0.08], [len + 0.06, yo - 0.04, 0.08], [len + 0.06, yi, i - o], [-0.06, yi, i - o]);
      q.quad('metal#4a4f50', [-0.06, yo - 0.12, 0.08], [len + 0.06, yo - 0.12, 0.08], [len + 0.06, yo - 0.04, 0.08], [-0.06, yo - 0.04, 0.08]);
      q.quad('metal#4a4f50', [len + 0.06, yo - 0.12, 0.08], [len + 0.06, yi - 0.1, i - o], [len + 0.06, yi, i - o], [len + 0.06, yo - 0.04, 0.08]);
      q.quad('metal#4a4f50', [-0.06, yi - 0.1, i - o], [-0.06, yo - 0.12, 0.08], [-0.06, yo - 0.04, 0.08], [-0.06, yi, i - o]);
      q.detail(0.05, () => q.limb('metal#4a4f50', [len / 2, yo - 0.02, 0.09], [len / 2, yi + 0.02, i - o], 0.025, 0.025, 4));
    });
  }
}

/** lozenge grille of a small window */
function lattice(p: Part, o: Win, z: number) {
  p.detail(0.03, () => {
    const n = 5;
    const w = o.w / n;
    const h = (o.hi - o.lo) / n;
    for (let i = -n; i < n; i++) for (const e of S) {
      // straight bar from edge to edge
      const pts: Pt2[] = [];
      for (let k = 0; k <= n; k++) { const u = i + k; if (u >= 0 && u <= n) pts.push([o.x + e * (u * w - o.w / 2), o.lo + k * h]); }
      if (pts.length > 1) p.limb(IRON, [...pts[0], z], [...pts[pts.length - 1], z], 0.012, 0.012, 4);
    }
  });
}

function aisle(p: Part, s: 1 | -1) {
  const [xf, xb] = s < 0 ? [-12.05, -11.52] : [12.1, 11.2];
  const top = 15.72;
  flank(p, s, [xf, -1.95], [xb, -25.2], (q, t, len) => {
    const wins: Win[] = [];
    for (const [lo, hi] of [[4.35, 5.4], [7.3, 8.35], [10.3, 11.35], [13.25, 14.3]]) wins.push({ x: t(-3.45), w: 1.02, lo, hi });
    if (s < 0) for (const z of BAYS.slice(1)) wins.push({ x: t(z), w: 1.35, lo: 8.7, hi: 11.2, arch: true }, { x: t(z), w: 0.95, lo: 13.25, hi: 14.25 });
    pierced(q, WHITE, 0, len, 2.9, top, wins, 0, 0.3);
    hewn(q, 0, len, 0.2, 2.75, 0.12, 'foot', 0.55, 1.1);
    q.run([[0, 0], [len, 0]], [[0.12, 2.75], [0.17, 2.78], [0.17, 2.86], [0, 2.95]], FOOT);
    for (const o of wins) {
      q.pane(o, -0.28, DARK, o.arch ? 2 : 1, o.arch ? 4 : 1, 0.05, '#3c4448');
      if (!o.arch) { trim(q, LIME, o, 0, 0.16, 0.025, LIME); lattice(q, o, -0.12); } else {
        const c = o.hi - o.w / 2;
        q.arc(LIME, o.x, c, o.w / 2 + 0.01, o.w / 2 + 0.17, 0, 0.03, 0, Math.PI, 14);
        for (const e of S) q.box(LIME, o.x + e * (o.w / 2 + 0.09) - 0.08, o.x + e * (o.w / 2 + 0.09) + 0.08, o.lo, c, 0, 0.031);
        q.box(LIME, o.x - o.w / 2 - 0.22, o.x + o.w / 2 + 0.22, o.lo - 0.12, o.lo, 0, 0.12);
      }
    }
    // strips between the bays, joined below the cornice
    const lesene = (a: number, b: number) => { const [l, r] = [t(a), t(b)].sort((u, v) => u - v); q.box(WHITE, l, r, 2.9, 14.95, 0, 0.09); q.box(FOOT, l - 0.04, r + 0.04, 0.2, 2.8, 0.1, 0.22); };
    const strips: Pt2[] = [[-1.95, -2.3], [-4.6, -5.5], [-11.2, -12.5], [-18.1, -19.4], [-24.4, -25.15]];
    for (const [a, b] of strips) if (s < 0 || a > -5) lesene(a, b);
    q.box(WHITE, 0, len, 14.95, 15.3, 0, 0.09);
    q.run([[0, 0], [len, 0]], [[0.09, 15.25], [0.13, 15.32], [0.22, 15.44], [0.22, 15.55], [0.28, 15.62]], WHITE);
    q.run([[0, 0], [len, 0]], [[0.26, 15.6], [0.42, 15.64], [0.44, 15.74], [0.26, 15.76]], GUTTER);
    pipe(q, t(s < 0 ? -5.05 : -4.95), 0.3, 15.6, 0.1);
    if (s < 0) {
      pipe(q, t(-24.75), 0.3, 15.6, 0.1);
      // iron-bound door of the crypt and two vents in the foot
      const x = t(-8.4);
      q.box(SHADE, x - 0.62, x + 0.62, 0.2, 2.35, 0.12, 0.2);
      q.flat('#4f4438', x - 0.46, x + 0.46, 0.25, 2.2, 0.21);
      q.detail(0.05, () => { for (let i = 1; i < 6; i++) q.flat('#3c3329', x - 0.46 + i * 0.153, x - 0.452 + i * 0.153, 0.25, 2.2, 0.213); for (const y of [0.6, 1.8]) q.box(IRON, x - 0.44, x + 0.3, y, y + 0.05, 0.21, 0.225); });
      for (const z of [-15.3, -22]) { const v = t(z); q.box(SHADE, v - 0.42, v + 0.42, 1.0, 1.7, 0.12, 0.15); q.flat('#26292a', v - 0.34, v + 0.34, 1.08, 1.62, 0.153); q.detail(0.04, () => { for (let i = 0; i < 5; i++) q.box(IRON, v - 0.28 + i * 0.14 - 0.012, v - 0.28 + i * 0.14 + 0.012, 1.08, 1.62, 0.155, 0.18); }); }
    }
  });
  // lean-to roof against the nave
  const T: Mat = s < 0 ? 'tile#7a5748' : 'seam#5d6262';
  const at = (x: number, z: number): V3 => [s * x, 0, z];
  const y = (x: number) => 19.3 - ((x - 7.24) * 3.55) / 4.9;
  const e = [Math.abs(xf) + 0.4, Math.abs(xb) + 0.4];
  const q: V3[] = [[e[0], y(e[0]), -1.6], [e[1], y(e[1]), -25.3], [7.2, 19.33, -25.3], [7.2, 19.33, -1.6]].map(([a, b, c]) => [at(a, c)[0], b, c]);
  p.up(T, q[0], q[1], q[2]);
  p.up(T, q[0], q[2], q[3]);
  p.limb(COPPER, [s * 7.3, 19.36, -1.6], [s * 7.3, 19.36, -25.3], 0.09, 0.09, 6);
}

/** high walls of transept and choir; the towers and the rear have their own file */
function transept(p: Part) {
  const [y0, y1] = [0.2, 24.1];
  for (const s of S) {
    const [a, b]: Pt2[] = s > 0 ? [BODY[1], BODY[2]] : [BODY[4], BODY[3]];
    flank(p, s, a, b, (q, t, len) => {
      const zf = a[1];
      const big: Win = { x: t(-32.9), w: 3.6, lo: 17.2, hi: 21.8, arch: true };
      const wins: Win[] = [big];
      for (const [z, lo] of [[-42.2, 21.6], [-46.9, 21.8], [-46.9, 18.3], [-46.9, 13.0]]) wins.push({ x: t(z), w: 0.95, lo, hi: lo + 1.1 });
      if (s < 0) for (const z of [-29, -36.8]) wins.push({ x: t(z), w: 1.0, lo: 8.7, hi: 10.4 });
      // the small windows by the tower stand above one another, so that end is a field of its own
      const cut = t(-44.7);
      pierced(q, WHITE, Math.min(cut, s > 0 ? len : 0), Math.max(cut, s > 0 ? len : 0), y0 + 2.7, y1, wins.filter((o) => (o.x > cut) === s > 0), 0, 0.35);
      pierced(q, WHITE, Math.min(cut, s > 0 ? 0 : len), Math.max(cut, s > 0 ? 0 : len), y0 + 2.7, y1, wins.filter((o) => (o.x > cut) !== s > 0), 0, 0.35);
      hewn(q, 0, len, y0, 2.75, 0.12, 'foot', 0.55, 1.2);
      q.run([[0, 0], [len, 0]], [[0.12, 2.75], [0.17, 2.78], [0.17, 2.86], [0, 2.95]], FOOT);
      for (const o of wins) {
        if (!o.arch) { q.pane(o, -0.3, DARK, 1, 1, 0.05, '#3c4448'); trim(q, LIME, o, 0, 0.13, 0.025, LIME); lattice(q, o, -0.12); continue; }
        // tall window in three lights below a half circle
        const c = o.hi - o.w / 2;
        q.pane(o, -0.32, WHITE, 1, 1, 0.1, GLASS);
        for (const e of S) q.box(WHITE, o.x + e * 0.62 - 0.09, o.x + e * 0.62 + 0.09, o.lo, c + 1.6, -0.32, -0.06);
        q.box(WHITE, o.x - 1.8, o.x + 1.8, c - 0.09, c + 0.09, -0.32, -0.08);
        q.detail(0.05, () => { for (let y = o.lo + 0.5; y < o.hi; y += 0.5) { const w = y > c ? Math.sqrt(Math.max(0, 3.24 - (y - c) ** 2)) : 1.8; q.box(DARK, o.x - w, o.x + w, y - 0.018, y + 0.018, -0.32, -0.27); } for (const u of [-1.2, -0.3, 0, 0.3, 1.2]) q.box(DARK, o.x + u - 0.015, o.x + u + 0.015, o.lo, c + Math.sqrt(3.24 - u * u), -0.32, -0.27); });
        q.arc(LIME, o.x, c, 1.81, 2.0, 0, 0.04, 0, Math.PI, 20);
        for (const e of S) q.box(LIME, o.x + e * 1.9 - 0.1, o.x + e * 1.9 + 0.1, o.lo, c, 0, 0.041);
        q.box(SHADE, o.x - 2.1, o.x + 2.1, o.lo - 0.14, o.lo, -0.3, 0.16);
      }
      for (const [u, v] of [[zf, zf - 1.1], [-39.4, -40.8], [-43.2, -44.2], [-48.6, b[1]]]) { const [l, r] = [t(u), t(v)].sort((m, n) => m - n); q.box(WHITE, l, r, 2.9, 23.55, 0, 0.1); q.box(FOOT, l, r, 0.2, 2.8, 0.1, 0.22); }
      q.box(WHITE, 0, len, 23.55, y1, 0, 0.1);
      pipe(q, t(-41.2), 0.3, 24.3, 0.1);
      if (s < 0) pipe(q, t(-26.6), 0.3, 24.3, 0.1);
    });
    // gable walls towards the square on either side of the nave
    const [l, r]: Pt2[] = s > 0 ? [BODY[0], BODY[1]] : [BODY[4], BODY[5]];
    p.on(l, r, (q, len) => { q.flat(WHITE, 0, len, 0.2, y1, 0); q.box(WHITE, 0, len, 23.55, y1, 0, 0.1); });
    // joint between aisle and transept
    if (s < 0) { p.box(WHITE, -11.54, -10.9, 2.8, 15.72, -25.45, -25.1, true); p.box(FOOT, -11.66, -10.9, 0.2, 2.8, -25.45, -25.1, true); }
  }
  // main cornice all the way round, towers and gable stand on it
  p.run(BODY, [[0, 24.05], [0.1, 24.05], [0.14, 24.2], [0.24, 24.32], [0.3, 24.4], [0.3, 24.5], [0.52, 24.56], [0.52, 24.76], [0.6, 24.84], [0.66, 24.94]], WHITE);
  p.run(BODY, [[0.66, 24.93], [0.68, 24.99], [-0.6, 25.28]], COPPER);
}

/** slopes of nave, transept and choir as [x, z, y] */
export const ROOFS: { m: Mat; f: V3[] }[] = (() => {
  const out: { m: Mat; f: V3[] }[] = [];
  const mix = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 0];
  /** slope between eaves a–b and ridge d–c, with the bend */
  const add = (m: Mat, a: V3, b: V3, c: V3, d: V3) => {
    const [e, f] = [mix(a, d, BEND), mix(b, c, BEND)];
    e[2] = f[2] = LOW;
    out.push({ m, f: [a, b, f, e] });
    out.push({ m, f: Math.hypot(c[0] - d[0], c[1] - d[1]) < 0.05 ? [e, f, c] : [e, f, c, d] });
  };
  const y = EAVE + 0.06;
  const zr = -33.1;
  const E: [number, number] = [-11.95, 12.95];
  const R: [number, number] = [-7.1, 7.9];
  const [cl, cr, cx] = [-5.45, 7.15, 0.85];
  const front = -24.8;
  const rear = -40.75;
  for (const s of S) {
    const [e, r] = s < 0 ? [E[0], R[0]] : [E[1], R[1]];
    const nx = s * 7.62;
    add(s < 0 ? OLD : NEW, [nx, -1.3, y], [nx, front, y], [0, zr, RIDGE], [0, -1.3, RIDGE]);
    add(s < 0 ? OLD : 'tile#8a5747', [nx, front, y], [e, front, y], [r, zr, RIDGE], [0, zr, RIDGE]);
    add(s < 0 ? OLD : 'tile#94604d', [e, front, y], [e, rear, y], [r, zr, RIDGE], [r, zr, RIDGE]);
    const c = s < 0 ? cl : cr;
    add(OLD, [e, rear, y], [c, rear, y], [cx, zr, RIDGE], [r, zr, RIDGE]);
    add(OLD, [c, rear, y], [c, -49.3, y], [cx, -49.3, 33.1], [cx, zr, RIDGE]);
  }
  return out;
})();

function roof(p: Part) {
  for (const { m, f } of ROOFS) p.faces([f], () => m, 60, m);
  const line = (a: V3, b: V3, m: Mat, r = 0.12) => p.limb(m, [a[0], a[2] + 0.03, a[1]], [b[0], b[2] + 0.03, b[1]], r, r, 6);
  // ridge tiles; hips and valleys carry sheet copper
  const zr = -33.1;
  line([0, -1.3, RIDGE], [0, zr, RIDGE], 'tile#8a5747');
  line([-7.1, zr, RIDGE], [7.9, zr, RIDGE], COPPER);
  line([0.85, zr, RIDGE], [0.85, -49.3, 33.1], 'tile#7a5748');
  for (const { f } of ROOFS) if (f.length === 4 || f.length === 3) for (let i = 0; i < f.length; i++) {
    const [a, b] = [f[i], f[(i + 1) % f.length]];
    // sloping edges that belong to two faces
    if (Math.abs(a[2] - b[2]) < 0.3 || a[2] > b[2]) continue;
    if (Math.abs(a[0] - b[0]) < 0.1 || Math.abs(a[1] - b[1]) < 0.1) continue;
    line(a, b, COPPER, 0.1);
  }
  // flat corners between transept and towers
  p.volume([[-11.3, -40.7], [-11.3, -44.1], [-5.3, -44.1], [-5.3, -40.7]], 24.4, 25.05, 'seam#7fa593', null);
  p.volume([[12.6, -40.7], [12.6, -43.6], [6.9, -43.6], [6.9, -40.7]], 24.4, 25.05, 'seam#7fa593', null);
  // hooks against snow, dormer windows of iron, lightning rod along the ridge
  for (const s of S) {
    const slope = (d: number) => LOW + ((RIDGE - LOW) * (d - 1.14)) / 6.48;
    p.detail(0.06, () => {
      for (const d of [1.5, 2.1]) {
        const [x, y] = [s * (7.62 - d), slope(d)];
        for (let z = -2; z > -25; z -= 1.15) p.limb(GUTTER, [x, y, z], [x + s * 0.05, y + 0.22, z], 0.016, 0.016, 4);
        p.limb(GUTTER, [x + s * 0.05, y + 0.18, -1.6], [x + s * 0.05, y + 0.18, -25.5], 0.018, 0.018, 4);
      }
    });
    for (const z of [-7.2, -13.6, -20.4]) {
      const d = 2.6 + pick(z, s) * 0.5;
      hatch(p, s * (7.62 - d), slope(d), z, s);
    }
  }
  p.detail(0.03, () => { for (let z = -3; z > -33; z -= 3) p.limb(IRON, [0, RIDGE + 0.1, z], [0, RIDGE + 0.32, z], 0.01, 0.01, 4); p.limb(IRON, [0, RIDGE + 0.32, -1.5], [0, RIDGE + 0.32, -33], 0.008, 0.008, 4); });
}

/** small roof light of sheet iron lying on the slope */
function hatch(p: Part, x: number, y: number, z: number, s: number) {
  const at = (u: number, v: number, h: number): V3 => [x - s * v * 0.65 + s * h * 0.76, y + v * 0.76 + h * 0.65, z + u];
  const c: Pt2[] = [[-0.35, -0.3], [0.35, -0.3], [0.35, 0.35], [-0.35, 0.35]];
  const top = c.map(([u, v]) => at(s > 0 ? -u : u, v, 0.14));
  const low = c.map(([u, v]) => at(s > 0 ? -u : u, v, -0.1));
  p.quad('metal#8c9492', top[0], top[1], top[2], top[3]);
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; p.quad('metal#6e7674', low[i], low[j], top[j], top[i]); }
  const g = c.map(([u, v]) => at((s > 0 ? -u : u) * 0.8, v * 0.8, 0.15));
  p.quad('sky#8fa3aa', g[0], g[1], g[2], g[3]);
}

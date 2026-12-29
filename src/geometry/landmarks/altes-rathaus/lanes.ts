import type { Pt2 } from '../../../types';
import { Part, type Mat } from '../../heroes/iconicKit';
import { smooth, strip, volute } from '../../heroes/palaceKit';
import { festoon, rosette } from '../../heroes/ringOrnament';
import { COPPER, FOOT, IRON, LEAD, plate, sprig } from './parts';
import { type Bay, CORNICE, EAVE, eaves, LANE, LANE_DARK, mouldings, quiet } from './quiet';

/** Fronts to Salvatorgasse and Stoß im Himmel, after "Wien 01 Salvatorgasse a" and "Wien 01 Stoß im Himmel a" (Gugerell, CC0); axes measured there with the vanishing points. */
const EAST_END: Pt2 = [122.23, -655.56];
const [N1, N2, W1, W2]: Pt2[] = [[67.21, -698.69], [66.24, -698.59], [28.67, -662.46], [28.88, -661.03]];
const GATE = 15.8;
const STONE: Mat = '#cfc2a2';

export function lanes(p: Part) {
  const at = (a: Pt2, b: Pt2, x: number): Pt2 => { const k = x / Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
  p.on(EAST_END, N1, (q, len) => {
    const bays = Array.from({ length: 15 }, (_, i): Bay => ({ x: GATE + 4.65 * (i - 3), low: i === 3 ? 'none' : i < 3 ? 'window' : 'bars', hood: 'flat' }));
    quiet(q, 0, len, bays, LANE, { mould: false, holes: [{ x: GATE, w: 2.3, lo: FOOT, hi: 3.62, arch: true }] });
    portal(q, GATE);
    q.box('#eceae0', GATE - 3.52, GATE - 2.84, 4.5, 4.95, 0, 0.03); q.box('#4a4d50', GATE - 3.54, GATE - 2.82, 4.48, 4.97, 0, 0.022);
    q.detail(0.02, () => { q.text('#26282a', '1. STADT', GATE - 3.18, 4.82, 0.06, 0.031, 0); q.text('#26282a', 'SALVATOR', GATE - 3.18, 4.66, 0.1, 0.031, 0, 6, true); q.text('#26282a', 'GASSE', GATE - 3.18, 4.55, 0.06, 0.031, 0); });
    pipe(q, 49.8, EAVE); pipe(q, 0.25, EAVE);
    // small cellar openings with gratings under the windows
    for (const b of bays) if (b.low !== 'none') { q.box('#1d1e1f', b.x - 0.45, b.x + 0.45, 0.28, 0.72, 0.045, 0.056); q.detail(0.03, () => { for (let i = 0; i < 7; i++) q.box(IRON, b.x - 0.42 + i * 0.14 - 0.012, b.x - 0.42 + i * 0.14 + 0.012, 0.28, 0.72, 0.056, 0.075); }); }
  });
  // corner cut off between the lanes; its guard stone
  p.on(N1, N2, (q, len) => { quiet(q, 0, len, [], LANE, { mould: false }); q.lathe('#a79f8f', [[0.34, FOOT], [0.33, 0.6], [0.27, 0.82], [0.12, 0.92], [0, 0.94]], len / 2, 0.2, 12); });
  p.on(N2, W1, (q, len) => {
    const step = 34.75;
    const all = Array.from({ length: 12 }, (_, i): Bay => ({ x: 2.2 + 4.2 * i, low: i === 4 ? 'tall' : 'window', hood: 'flat' }));
    quiet(q, 0, step, all.slice(0, 8), LANE_DARK, { mould: false, smooth: true });
    quiet(q, step, len, all.slice(8), LANE_DARK, { mould: false, smooth: true, attic: false });
    q.wall(LANE_DARK.wall, step, 35.15, CORNICE, EAVE, [], 0, 0.1);
    q.box('#eceae0', 4.0, 4.6, 4.55, 5.05, 0, 0.03); q.detail(0.02, () => { q.text('#a33b32', 'STOSS', 4.3, 4.86, 0.09, 0.031, 0, 6, true); q.text('#a33b32', 'IM HIMMEL', 4.3, 4.68, 0.075, 0.031, 0, 6, true); });
    pipe(q, 34.95, EAVE); pipe(q, 17.0, EAVE);
  });
  p.on(W1, W2, (q, len) => quiet(q, 0, len, [], LANE_DARK, { mould: false, smooth: true, attic: false }));
  // mouldings run round the corners; the belt stops at the portal
  const all: Pt2[] = [EAST_END, N1, N2, W1, W2];
  mouldings(p, LANE, all, false, [[EAST_END, at(EAST_END, N1, GATE - 2.45)], [at(EAST_END, N1, GATE + 2.45), N1, N2, W1, W2]]);
  eaves(p, LANE, [EAST_END, N1, N2, at(N2, W1, 35.15)]);
}

/** copper downpipe with its clips */
export function pipe(p: Part, x: number, y: number, y0 = FOOT) {
  p.curve(() => { p.lathe(COPPER, [[0.065, y0], [0.065, y - 1.1]], x, 0.17, 9); p.limb(COPPER, [x, y - 1.1, 0.17], [x, y - 0.35, 0.44], 0.065, 0.065, 8); p.lathe(COPPER, [[0.065, y - 0.38], [0.14, y - 0.2], [0.15, y - 0.05]], x, 0.44, 9); });
  for (let v = y0 + 1.6; v < y - 1.2; v += 2.4) p.lathe(COPPER, [[0.066, v], [0.085, v + 0.01], [0.085, v + 0.07], [0.066, v + 0.08]], x, 0.17, 9);
  p.lathe('#5d5f5e', [[0.085, y0], [0.085, 1.2], [0.066, 1.25]], x, 0.17, 9);
}

/** gate between two piers set at an angle to the street; the cornice swings up over the arch */
function portal(p: Part, x: number) {
  const q = new Part();
  const [half, foot, tip, d] = [2.4, 1.32, 1.84, 0.82];
  for (const s of [-1, 1] as const) {
    // plan of the pier: outer face, edge, inner face
    const o: Pt2[] = s < 0 ? [[-half, 0], [-tip, d], [-foot, 0]] : [[foot, 0], [tip, d], [half, 0]];
    q.run(o, [[0, FOOT], [0, 4.86]], STONE);
    q.run(o, [[0.13, FOOT], [0.13, 0.42], [0.07, 0.5], [0.1, 0.55], [0.1, 0.62], [0.05, 0.7], [0.06, 0.74], [0, 0.78]], STONE);
    q.run(o, [[0, 3.52], [0.05, 3.55], [0.05, 3.59], [0, 3.62]], STONE);
    q.run(o, [[0, 4.0], [0.06, 4.02], [0.06, 4.14], [0.1, 4.17], [0.12, 4.26], [0, 4.28]], STONE);
    q.run(o, [[0, 4.5], [0.06, 4.54], [0.1, 4.64], [0.24, 4.7], [0.26, 4.8], [0.33, 4.88], [0, 4.98]], STONE);
    // capitals: two scrolls on each face with a cloth between them
    for (let i = 0; i < 2; i++) q.on(o[i], o[i + 1], (c, len) => {
      const m: Mat = '#9d9077';
      c.box(m, 0.02, len - 0.02, 3.62, 3.74, 0, 0.05); c.box(m, -0.03, len + 0.03, 3.94, 4.0, 0, 0.1);
      for (const t of [-1, 1] as const) { volute(c, m, len / 2 + t * (len / 2 - 0.13), 3.83, 0.03, 0.135, t === 1 ? -1 : 1, 0.12, 1.7); if (i === (s < 0 ? 1 : 0)) sprig(c, m, len / 2 + t * (len / 2 - 0.16), 3.62, 0.04, 0.12, 0.62, 0.06, Math.PI); }
      c.detail(0.05, () => { festoon(c, m, len / 2 - 0.28, len / 2 + 0.28, 3.84, 0.05, 0.16, 0.05); rosette(c, m, len / 2, 3.88, 0.06, 0.07, 0.05); });
    });
  }
  // wall between the piers up to the swinging cornice
  const [r, y] = [1.15, 2.47];
  const arc = Array.from({ length: 21 }, (_, i): Pt2 => { const a = Math.PI * (1 - i / 20); return [Math.cos(a) * r, y + Math.sin(a) * r]; });
  const sweep = smooth([[-1.5, 4.62], [-1.2, 4.6], [-0.98, 4.62], [-0.78, 4.76], [-0.52, 4.96], [0, 5.05], [0.52, 4.96], [0.78, 4.76], [0.98, 4.62], [1.2, 4.6], [1.5, 4.62]], 3);
  const top = (u: number) => { for (let i = 0; i + 1 < sweep.length; i++) if (u <= sweep[i + 1][0]) { const k = (u - sweep[i][0]) / (sweep[i + 1][0] - sweep[i][0]); return sweep[i][1] + (sweep[i + 1][1] - sweep[i][1]) * k; } return 4.62; };
  for (let i = 0; i < 20; i++) { const [a, b] = [arc[i], arc[i + 1]]; q.quad('#b9ab89', [...a, 0.14], [...b, 0.14], [b[0], top(b[0]), 0.14], [a[0], top(a[0]), 0.14]); q.quad(STONE, [...b, 0.14], [...a, 0.14], [...a, -0.4], [...b, -0.4], 0.8); }
  for (const s of [-1, 1]) { q.box(STONE, Math.min(s * r, s * 1.5), Math.max(s * r, s * 1.5), FOOT, 4.62, -0.4, 0.14, true); q.box('#a89c80', Math.min(s * (r - 0.04), s * 1.5), Math.max(s * (r - 0.04), s * 1.5), FOOT, 0.5, -0.4, 0.2, true); }
  q.arc(STONE, 0, y, r, r + 0.2, 0.14, 0.2, 0, Math.PI, 26); q.arc(STONE, 0, y, r + 0.13, r + 0.2, 0.2, 0.25, 0, Math.PI, 26);
  // imposts, keystone, carved spandrels
  for (const s of [-1, 1]) for (const [a, b, e] of [[y - 0.34, y - 0.26, 0.05], [y - 0.26, y - 0.1, 0.02], [y - 0.1, y - 0.04, 0.08], [y - 0.04, y + 0.03, 0.13]]) q.box('#94876c', Math.min(s * (r - e), s * 1.42), Math.max(s * (r - e), s * 1.42), a, b, -0.36, 0.16 + e, true);
  plate(q, STONE, [[-0.12, y + r - 0.02], [0.12, y + r - 0.02], [0.24, 4.9], [-0.24, 4.9]], 0.14, 0.27);
  q.detail(0.1, () => { for (const s of [-1, 1] as const) { const c: Pt2[] = smooth([[0.34, 4.52], [0.5, 4.66], [0.66, 4.55], [0.62, 4.3], [0.8, 4.12], [0.98, 4.2], [0.96, 4.36], [0.86, 4.34]], 4).map(([u, v]): Pt2 => [s * u, v]); strip(q, '#a89b7b', c, c.map((_, k) => 0.07 - k * 0.0012), 0.14, 0.04); for (const [u, v, a] of [[0.5, 4.6, 0.3], [0.64, 4.4, -1.2], [0.74, 4.16, 2.2], [0.96, 4.12, 2.6], [1.02, 4.3, -0.4]]) sprig(q, '#a89b7b', s * u, v, 0.14, 0.13, 0.22, 0.045, s * a); } });
  for (const [lift, z, t] of [[-0.1, 0.2, 0.08], [-0.02, 0.36, 0.1], [0.08, 0.5, 0.12]] as const) {
    for (let i = 0; i + 1 < sweep.length; i++) { const [a, b] = [sweep[i], sweep[i + 1]]; q.quad(STONE, [a[0], a[1] + lift, z], [b[0], b[1] + lift, z], [b[0], b[1] + lift + t, z], [a[0], a[1] + lift + t, z]); q.quad(STONE, [b[0], b[1] + lift, z], [a[0], a[1] + lift, z], [a[0], a[1] + lift, 0.1], [b[0], b[1] + lift, 0.1], 0.7); q.quad(lift > 0 ? LEAD : STONE, [a[0], a[1] + lift + t, z], [b[0], b[1] + lift + t, z], [b[0], b[1] + lift + t + (lift > 0 ? 0.06 : 0), 0], [a[0], a[1] + lift + t + (lift > 0 ? 0.06 : 0), 0]); }
  }
  leaves(q, r, y);
  q.box('#8f8b83', -r, r, FOOT, 0.05, -0.55, 0.2);
  p.add(q, x, 0, 0);
}

/** green double door with raised panels, moulded transom and a panelled half-round over it */
function leaves(q: Part, r: number, y: number) {
  const [m, hi, lo]: Mat[] = ['#35524a', '#40605a', '#29423b'];
  q.box(m, -r, r, 0.04, y, -0.42, -0.34);
  q.arc(m, 0, y, 0, r, -0.42, -0.34, 0, Math.PI, 24);
  for (const s of [-1, 1]) {
    for (const [a, b] of [[0.24, 0.95], [1.12, 1.95]]) { const [l, e] = [s * 0.57 - 0.4, s * 0.57 + 0.4]; q.box(hi, l, e, a, b, -0.34, -0.31); q.box(lo, l + 0.07, e - 0.07, a + 0.07, b - 0.07, -0.31, -0.305); q.box(hi, l + 0.13, e - 0.13, a + 0.13, b - 0.13, -0.31, -0.28); }
    for (const [i, a] of [[0, 0.42], [1, 0.62]] as const) { const o: Pt2[] = Array.from({ length: 9 }, (_, k): Pt2 => { const t = (k / 8) * (Math.PI / 2 - 0.12); return [s * (0.1 + Math.sin(t) * (r - 0.22 - i * 0.1)), y + 0.16 + i * 0.08 + Math.cos(t) * (r - 0.34 - i * 0.16)]; }); for (let k = 0; k < 8; k++) q.limb(hi, [...o[k], -0.33], [...o[k + 1], -0.33], 0.03, 0.03, 5); void a; }
    q.ball('metal#3a3c3d', [s * 0.12, 1.08, -0.27], 0.035, 7); for (let k = 0; k < 10; k++) { const [u, v] = [(k / 10) * Math.PI * 2, ((k + 1) / 10) * Math.PI * 2]; q.limb('metal#3a3c3d', [s * 0.12 + Math.cos(u) * 0.06, 1.0 + Math.sin(u) * 0.06, -0.26], [s * 0.12 + Math.cos(v) * 0.06, 1.0 + Math.sin(v) * 0.06, -0.26], 0.01, 0.01, 4); }
  }
  q.box(lo, -0.02, 0.02, 0.06, y, -0.34, -0.325); q.box(hi, 0.02, 0.09, 0.06, y, -0.34, -0.3);
  for (const [a, b, z] of [[y - 0.12, y - 0.04, -0.28], [y - 0.04, y + 0.05, -0.22], [y + 0.05, y + 0.1, -0.17]]) q.box(hi, -r, r, a, b, -0.36, z);
}

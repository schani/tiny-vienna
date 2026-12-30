import { type Mat, Part, type V3, type Win } from '../../heroes/iconicKit';
import { leaf, mask, palmette, stroke, vase, wreath } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { curl, type Draw, type Pt } from './laneKit';
import { coping } from './lugeckPieces';

/** Things that only the houses on Tuchlauben have. They stand on the plane z = 0 of their front, x in metres from its left end. */

// ---------------------------------------------------------------- 1, the house on the narrow end between Naglergasse and Bognergasse
/** round tower that hangs at a corner from the first floor up: middle and radius, the directions of its windows in degrees from straight ahead (positive to the right), from where to where it goes round */
export interface Drum { x: number; z: number; r: number; wins: number[]; from: number; to: number }
const RAD = Math.PI / 180, HALF = 15;
const ringAt = (o: Drum, a: number, r = o.r): Pt => [o.x + Math.sin(a * RAD) * r, o.z + Math.cos(a * RAD) * r];
/** its corners from left to right, and which of its faces have a window */
const faces = (o: Drum, r = o.r): { path: Pt[]; wins: boolean[] } => {
  const a: number[] = [o.from], wins: boolean[] = [], go = (to: number): void => { const s = a[a.length - 1], n = Math.max(1, Math.round((to - s) / 10)); for (let i = 1; i <= n; i++) { a.push(s + ((to - s) * i) / n); wins.push(false); } };
  for (const w of o.wins) { if (w - HALF > a[a.length - 1] + 0.5) go(w - HALF); a.push(w + HALF); wins.push(true); }
  if (o.to > a[a.length - 1] + 0.5) go(o.to); return { path: a.map((v) => ringAt(o, v, r)), wins };
};
export interface DrumLook { wall: Mat; trim: Mat; sash: Mat; roof: Mat }
/** storeys: [foot, head, sill, head of the window, kind]; 0: blocks with joints, 1: arched with a crest and a rail of balusters, 2: fluted strips and a frieze, 3: plain with a small ledge */
export const drumTower = (o: Drum, rows: Array<[number, number, number, number, 0 | 1 | 2 | 3]>, top: number, c: DrumLook): Draw => (p) => {
  const { path, wins } = faces(o), q = new Part(), ledge = (y: number, d: number, h: number): void => q.run(path, [[0, y - h * 0.55], [d * 0.35, y - h * 0.45], [d * 0.45, y - h * 0.15], [d, y], [d, y + h * 0.3], [d * 0.3, y + h * 0.45], [0, y + h * 0.5]], c.trim);
  for (let i = 0; i + 1 < path.length; i++) q.on(path[i], path[i + 1], (s, long) => { for (const [y0, y1, lo, hi, kind] of rows) {
    const w: Win = { x: long / 2, w: long - 0.2, lo, hi, arch: kind === 1 }; s.wall(c.wall, 0, long, y0, y1, wins[i] ? [w] : [], 0, 0.18);
    if (!wins[i]) { if (!kind) s.detail(0.05, () => { for (let y = y0 + 0.55; y < y1 - 0.5; y += 0.52) s.box('#8f908d', 0, long, y - 0.02, y + 0.02, 0.001, 0.004); }); continue; }
    s.casement(w, -0.15, c.sash, 2, kind === 1 ? 3 : 2);
    for (const u of [0, 1]) s.box(c.trim, u ? long - 0.1 : 0, u ? long : 0.1, lo, kind === 1 ? hi - w.w / 2 : hi, 0, 0.06); s.box(c.trim, 0, long, lo - 0.12, lo, 0, 0.14, true);
    if (kind === 1) { s.arc(c.trim, long / 2, hi - w.w / 2, w.w / 2, w.w / 2 + 0.1, 0, 0.07, 0, Math.PI, 12); s.balustrade(c.trim, 0, long, y0 + 0.12, 0.86, 0.02, 0.19, 0.24); }
    else { s.box(c.trim, 0, long, hi, hi + 0.12, 0, 0.07); s.box(c.trim, -0.06, long + 0.06, hi + 0.34, hi + 0.46, 0, 0.17, true); s.prism(c.trim, [[long / 2 - 0.14, hi], [long / 2 + 0.14, hi], [long / 2 + 0.2, hi + 0.4], [long / 2 - 0.2, hi + 0.4]], 0, 0.14); }
  } });
  for (const [y0, y1, lo, hi, kind] of rows) {
    ledge(y0 + 0.06, kind === 0 ? 0.3 : 0.24, 0.34); if (kind === 2) { ledge(y1 - 0.62, 0.12, 0.18); ledge(y1 - 0.1, 0.42, 0.3); } if (kind === 1) ledge(lo - 0.1, 0.14, 0.2);
    // strips and ornament between the windows, a crest over the arched ones
    q.detail(0.05, () => o.wins.forEach((a, i) => {
      const on = (b: number, draw: (s: Part) => void): void => { const s = new Part(); draw(s); const [x, z] = ringAt(o, b); q.add(s, x, 0, z, b * RAD); };
      for (const b of i ? [a - 21] : [a - 21, a - 30].slice(0, 1)) on(b, (s) => { if (kind === 2) for (const u of [-0.12, 0, 0.12]) s.box(c.trim, u - 0.035, u + 0.035, lo - 0.3, hi + 0.2, 0, 0.05); if (kind === 1) { s.box(c.trim, -0.13, 0.13, lo, hi - 0.1, 0, 0.09); curl(s, c.trim, 0, hi, 0.13, 1, 0.03, 0.26); s.box(c.trim, -0.17, 0.17, hi + 0.14, hi + 0.3, 0, 0.3, true); } });
      on(a + 21, (s) => { if (kind === 2) for (const u of [-0.12, 0, 0.12]) s.box(c.trim, u - 0.035, u + 0.035, lo - 0.3, hi + 0.2, 0, 0.05); if (kind === 1) { s.box(c.trim, -0.13, 0.13, lo, hi - 0.1, 0, 0.09); curl(s, c.trim, 0, hi, 0.13, 1, 0.03, 0.26); s.box(c.trim, -0.17, 0.17, hi + 0.14, hi + 0.3, 0, 0.3, true); } });
      if (kind === 2) for (const b of [a - 22, a - 8, a + 8, a + 22]) on(b, (s) => { curl(s, c.trim, -0.1, y1 - 0.36, 0.12, 1, 0, 0.07); leaf(s, c.trim, [0.02, y1 - 0.46], [0.24, y1 - 0.28], 0.12, 0.06, 0.02); });
      if (kind === 1) on(a, (s) => { const n = 12, k = 0.86, pts = Array.from({ length: n + 1 }, (_, j): Pt => { const t = (j / n) * 2 - 1, v = Math.max(0, 1 - Math.abs(t) * 1.28); return [t * k, hi + 0.3 + 0.62 * Math.sqrt(v * (2 - v))]; }); coping(s, c.trim, pts, 0.1, -0.12, 0.2); coping(s, c.trim, pts.map(([u, v]): Pt => [u * 1.05, v]), 0.08, -0.12, 0.3, 0.09); wreath(s, c.trim, 0, hi + 0.46, 0.04, 0.22); for (const g of [-1, 1]) { curl(s, c.trim, g * 0.42, hi + 0.34, 0.12, g, 0, 0.12); leaf(s, c.trim, [g * 0.2, hi + 0.4], [g * 0.6, hi + 0.2], 0.16, 0.1, 0.04); } });
    }));
  }
  // low drum over the last ledge with slits, dome with round lights, a tall finial of turned stone
  const y = rows[rows.length - 1][1], e = o.r + 0.02; q.run(path, [[0, y - 0.45], [0.16, y - 0.3], [0.2, y - 0.1], [0.46, y], [0.46, y + 0.12], [0, y + 0.2]], c.trim); q.run(path, [[-0.04, y + 0.15], [-0.04, y + 1.05], [0.05, y + 1.08], [0.24, y + 1.25], [0.24, y + 1.36], [-0.3, y + 1.44]], c.wall);
  for (const a of o.wins) { const s = new Part(); s.box('#3c4042', -0.4, 0.4, y + 0.5, y + 0.82, -0.02, 0.012); s.box(c.trim, -0.48, 0.48, y + 0.82, y + 0.9, 0, 0.06, true); const [x, z] = ringAt(o, a, o.r - 0.03); q.add(s, x, 0, z, a * RAD); }
  const d = y + 1.4; q.curve(() => { q.lathe(c.roof, [[e * 0.9, d], [e * 0.9, d + 0.37], [e * 0.84, d + 0.49], [e * 0.84, d + 0.85], [e * 0.76, d + 1.34], [e * 0.62, d + 1.83], [e * 0.42, d + 2.20], [e * 0.24, d + 2.39], [e * 0.2, d + 2.62], [e * 0.27, d + 2.71], [e * 0.27, d + 2.85], [e * 0.13, d + 2.99], [e * 0.2, d + 3.20], [e * 0.21, d + 3.39], [e * 0.1, d + 3.60], [e * 0.075, d + 4.03], [e * 0.13, d + 4.17], [e * 0.12, d + 4.33], [e * 0.05, d + 4.49], [e * 0.045, d + 4.88], [0, top]], o.x, o.z, 18); });
  for (const a of o.wins) { const s = new Part(); s.arc(c.roof, 0, 0, 0.2, 0.36, -0.3, 0.14, 0, Math.PI * 2, 14); s.box(c.roof, -0.44, 0.44, -0.46, -0.34, -0.3, 0.2, true); for (let k = 0; k < 12; k++) { const [u, v] = [(k / 12) * Math.PI * 2, ((k + 1) / 12) * Math.PI * 2]; s.tri('#39434a', [0, 0, 0.02], [Math.cos(u) * 0.2, Math.sin(u) * 0.2, 0.02], [Math.cos(v) * 0.2, Math.sin(v) * 0.2, 0.02]); } const [x, z] = ringAt(o, a, e * 0.84); q.add(s, x, d + 0.98, z, a * RAD); }
  p.add(q, 0, 0, 0);
};
/** what carries it: a hanging bell with consoles, a fluted bowl, a woman in long cloth with her arms at her veil, a round fluted foot: heights of the foot's end, of her head, of the tower's floor; she looks along `turn` */
export const maiden = (x: number, z: number, [y0, y1, y2]: V3, turn: number, r: number, cx: number, cz: number, stone: Mat, wall: Mat, side: 1 | -1): Draw => (p) => {
  p.curve(() => {
    p.lathe(wall, [[0.74, 0], [0.74, 0.42], [0.64, 0.5], [0.62, 0.62], [0.55, 0.66], [0.55, y0 - 0.5], [0.62, y0 - 0.44], [0.66, y0 - 0.3], [0.6, y0 - 0.24], [0.6, y0 - 0.06], [0.52, y0], [0, y0]], x, z, 16);
    const h = y2 - y1; p.lathe(wall, [[0, y1 - 0.04], [0.3, y1], [0.62, y1 + h * 0.12], [0.72, y1 + h * 0.24], [0.72, y1 + h * 0.3], [0.6, y1 + h * 0.33], [0.64, y1 + h * 0.42], [0.84, y1 + h * 0.62], [1.3, y1 + h * 0.74]], x, z, 18);
    p.lathe(wall, [[0.9, y1 + h * 0.6], [1.25, y1 + h * 0.69], [r * 0.72, y1 + h * 0.8], [r * 0.9, y1 + h * 0.86], [r + 0.16, y1 + h * 0.95], [r + 0.2, y2 + 0.04], [r, y2 + 0.1]], cx, cz, 24);
  });
  p.detail(0.06, () => { for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI * 2; if (Math.cos(a - turn) < -0.2) continue; const [u, v] = [x + Math.sin(a) * 0.56, z + Math.cos(a) * 0.56]; p.limb(wall, [u, 0.75, v], [u, y0 - 0.55, v], 0.05, 0.05, 5); } for (let k = 0; k < 7; k++) { const a = turn + (k - 3) * 0.5, s = new Part(), h = y2 - y1; s.box(wall, -0.1, 0.1, 0, h * 0.34, -0.1, 0.16); curl(s, wall, 0, h * 0.02, 0.1, 1, 0.1, 0.26); p.add(s, x + Math.sin(a) * 0.78, y1 + h * 0.4, z + Math.cos(a) * 0.78, a); } });
  const q = new Part(), H = y1 - y0, k = H / 4.4, m = stone;
  // she stands on her left leg; skirt in deep folds, belt, bosom, head bent to the side, veil from the head down her back
  q.curve(() => { q.lathe(m, [[0.5, 0], [0.53, 0.12], [0.47, 0.7], [0.44, 1.5], [0.43, 2.05], [0.4, 2.35], [0.31, 2.62], [0.33, 2.8], [0.38, 3.0], [0.36, 3.2], [0.22, 3.4], [0.12, 3.48], [0, 3.5]], 0, 0, 14); q.limb(m, [0.12, 2.2, 0.2], [0.17, 1.15, 0.33], 0.2, 0.17, 8); q.limb(m, [0.17, 1.15, 0.33], [0.13, 0.1, 0.34], 0.17, 0.2, 8); q.limb(m, [0.02, 3.4, 0.02], [side * -0.05, 3.7, 0.07], 0.115, 0.1, 8); q.ball(m, [side * -0.07, 3.9, 0.11], [0.19, 0.25, 0.21], 10); q.ball(m, [side * -0.05, 3.98, 0.02], [0.25, 0.24, 0.25], 9); q.ball(m, [0, 3.04, 0.2], [0.33, 0.2, 0.2], 10); });
  q.curve(() => { // arms: one raised high to the veil, the other hand at the shoulder
    q.limb(m, [side * -0.34, 3.26, 0.04], [side * -0.74, 3.42, 0.2], 0.125, 0.1, 7); q.limb(m, [side * -0.74, 3.42, 0.2], [side * -0.34, 4.0, 0.16], 0.1, 0.065, 7); q.ball(m, [side * -0.3, 4.05, 0.15], [0.09, 0.07, 0.08], 6); q.limb(m, [side * 0.34, 3.24, 0.04], [side * 0.55, 2.82, 0.2], 0.125, 0.1, 7); q.limb(m, [side * 0.55, 2.82, 0.2], [side * 0.3, 3.36, 0.32], 0.095, 0.065, 7); q.ball(m, [side * 0.27, 3.42, 0.32], [0.08, 0.09, 0.07], 6);
    const veil: V3[] = [[side * -0.12, 4.16, -0.02], [side * 0.14, 4.12, -0.04], [side * 0.27, 3.86, -0.06], [side * 0.32, 3.5, -0.12], [side * 0.36, 3.1, -0.14], [side * 0.33, 2.7, -0.12], [side * 0.3, 2.2, -0.1]]; for (let i = 0; i + 1 < veil.length; i++) q.limb(m, veil[i], veil[i + 1], 0.14, 0.14, 7); });
  q.detail(0.05, () => { q.ball(m, [side * -0.075, 3.89, 0.31], [0.03, 0.06, 0.04], 5); for (let i = 0; i < 13; i++) { const a = -1.5 + i * 0.25, w = i % 3; q.limb(m, [Math.sin(a) * 0.44, 2.2 - w * 0.12, Math.cos(a) * 0.42], [Math.sin(a + 0.08) * (0.5 + w * 0.015), 0.04, Math.cos(a + 0.08) * (0.5 + w * 0.02)], 0.045, 0.075, 5); } for (let i = 0; i < 6; i++) { const t = i / 5; q.limb(m, [side * -0.42, 2.5 - t * 0.3, 0.12], [side * 0.4, 2.2 - t * 0.55, 0.26], 0.05, 0.06, 5); } for (let i = 0; i < 7; i++) { const a = -1.2 + i * 0.4; q.limb(m, [Math.sin(a) * 0.3, 2.62, Math.cos(a) * 0.29], [Math.sin(a) * 0.36, 3.2, Math.cos(a) * 0.3], 0.03, 0.03, 4); } q.limb(m, [-0.32, 2.62, 0.1], [0.32, 2.64, 0.1], 0.05, 0.05, 5); });
  p.add(q, x, y0, z, turn, k);
};
/** walls behind and beside her, from left to right */
export const behind = (path: Pt[], y: number, m: Mat): Draw => (p) => { for (let i = 0; i + 1 < path.length; i++) p.on(path[i], path[i + 1], (s, long) => s.wall(m, 0, long, 0, y, [], 0, 0)); };
/** head of a lion with a ribbon and a heavy garland of fruit: [middle, head] */
export const lionDrops = (xs: number[], y: number, m: Mat, s: 1 | -1): Draw => (p) => { for (const x of xs) stamp(p, `tu lion ${s}`, x, y, 0, (q) => { mask(q, m, 0, 0, 0.04, 0.62); q.detail(0.07, () => { for (const g of [-1, 1]) { stroke(q, m, [[g * 0.1, -0.3], [g * 0.34, -0.42], [g * 0.3, -0.62]], 0.08, 0.05); leaf(q, m, [g * 0.2, 0.1], [g * 0.42, 0.3], 0.16, 0.08, 0.05); } for (let k = 0; k < 16; k++) { const t = k / 15; q.ball(m, [s * t * t * 0.75 + Math.sin(k * 2.3) * 0.08, -0.5 - Math.sin(t * Math.PI * 0.62) * 1.15 + Math.cos(k * 1.7) * 0.05, 0.1], [0.13, 0.12, 0.11], 5); } }); }); };
/** balcony of two colours before three windows: four heavy scrolled brackets, square posts, balusters: middle of its left and right end, foot, depth */
export const twinBalcony = (a: number, b: number, d: number, m: Mat, rail: Mat): Draw => (p, { y }) => {
  p.box(m, a - 0.1, b + 0.1, y - 0.2, y, 0, d + 0.1, true); p.box(m, a, b, y - 0.42, y - 0.2, 0, d - 0.06, true);
  for (const x of [a + 0.32, a + (b - a) * 0.36, a + (b - a) * 0.64, b - 0.32]) { const w = x === a + 0.32 || x === b - 0.32 ? 0.3 : 0.18; p.box(m, x - w, x + w, y - 0.72, y - 0.42, 0, d * 0.88, true); p.box(m, x - w * 0.85, x + w * 0.85, y - 1.1, y - 0.72, 0, d * 0.5, true); curl(p, m, x, y - 0.98, 0.17, 1, d * 0.3, d * 0.62); p.box(m, x - w * 0.7, x + w * 0.7, y - 1.7, y - 1.1, 0, 0.18); p.detail(0.06, () => leaf(p, m, [x, y - 1.1], [x, y - 1.75], w, 0.24, 0.1)); }
  const q = new Part(); q.run([[a, 0], [a, d], [b, d], [b, 0]], [[-0.24, y], [0.02, y], [0.02, y + 0.16], [-0.24, y + 0.16]], rail); q.run([[a, 0], [a, d], [b, d], [b, 0]], [[-0.26, y + 0.88], [0.05, y + 0.88], [0.05, y + 1.04], [-0.26, y + 1.04]], rail); p.add(q, 0, 0, 0);
  const posts = [a + 0.18, a + (b - a) * 0.345, a + (b - a) * 0.655, b - 0.18]; for (const x of posts) { p.box(rail, x - 0.18, x + 0.18, y, y + 0.96, d - 0.27, d + 0.03); } posts.slice(1).forEach((e, i) => { const s = posts[i], n = Math.round((e - s - 0.3) / 0.24); for (let k = 0; k < n; k++) p.baluster(rail, s + 0.18 + ((e - s - 0.36) * (k + 0.5)) / n, d - 0.11, y + 0.16, y + 0.88, 0.075); }); for (const x of [a + 0.11, b - 0.11]) for (let k = 0; k < 3; k++) p.baluster(rail, x, 0.2 + k * 0.27, y + 0.16, y + 0.88, 0.075);
};
/** arched window between two smaller ones: pilasters with fluted scrolls, a bow over the middle, round wreaths over the sides: middle, sill, head */
export const archTriple = (x: number, lo: number, hi: number, side: number, m: Mat): Draw => (p) => {
  const y = hi + 0.5; for (const s of [-1, 1]) { const c = x + s * 0.72; p.box(m, c - 0.13, c + 0.13, lo - 0.4, y - 0.42, 0, 0.12); p.box(m, c - 0.18, c + 0.18, y - 0.1, y, 0, 0.32, true); curl(p, m, c, y - 0.28, 0.14, s, 0.08, 0.3); wreath(p, m, x + s * side, hi - 0.12, 0.02, 0.27); p.box(m, x + s * side - 0.42, x + s * side + 0.42, y - 0.06, y + 0.05, 0, 0.16, true); p.box(m, x + s * (side + 0.52) - 0.08, x + s * (side + 0.52) + 0.08, lo - 0.4, y - 0.06, 0, 0.07); }
  const n = 14, pts = Array.from({ length: n + 1 }, (_, i): Pt => { const t = (i / n) * 2 - 1; return [x + t * 0.95, y + 0.62 * Math.sqrt(Math.max(0, 1 - t * t))]; }); p.prism(m, [...pts].reverse(), 0, 0.06); coping(p, m, pts, 0.1, 0, 0.24); coping(p, m, pts.map(([u, v]): Pt => [x + (u - x) * 1.05, v]), 0.1, 0, 0.36, 0.09); p.box(m, x - side - 0.7, x - 0.9, y + 0.05, y + 0.18, 0, 0.26, true); p.box(m, x + 0.9, x + side + 0.7, y + 0.05, y + 0.18, 0, 0.26, true);
  p.detail(0.06, () => { wreath(p, m, x, y + 0.24, 0.06, 0.2); for (const s of [-1, 1]) { curl(p, m, x + s * 0.42, y + 0.12, 0.13, s, 0.05, 0.16); leaf(p, m, [x + s * 0.2, y + 0.3], [x + s * 0.66, y + 0.2], 0.16, 0.1, 0.06); } });
};
/** crests on fluted scrolls over arched windows, a rail of balusters below: [middle, sill, head], half width */
export const scrollBows = (list: V3[], half: number, m: Mat): Draw => (p) => { for (const [x, lo, hi] of list) stamp(p, `tu bow ${m}${half}${(hi - lo).toFixed(2)}`, x, lo, 0, (q) => {
  const h = hi - lo, y = h + 0.45; for (const s of [-1, 1]) { const c = s * (half + 0.2); q.box(m, c - 0.12, c + 0.12, -0.1, y - 0.7, 0, 0.09); q.box(m, c - 0.16, c + 0.16, y - 0.12, y, 0, 0.32, true); curl(q, m, c, y - 0.3, 0.14, s, 0.06, 0.3); q.detail(0.05, () => { for (const u of [-0.07, 0, 0.07]) q.box(m, c + u - 0.02, c + u + 0.02, y - 0.95, y - 0.46, 0.08, 0.15); }); }
  const n = 12, k = half + 0.36, pts = Array.from({ length: n + 1 }, (_, i): Pt => { const t = (i / n) * 2 - 1; return [t * k, y + 0.46 * Math.sqrt(Math.max(0, 1 - t * t))]; }); coping(q, m, pts, 0.09, 0, 0.26); coping(q, m, pts.map(([u, v]): Pt => [u * 1.05, v]), 0.09, 0, 0.38, 0.08); q.prism(m, [...pts].reverse(), 0, 0.05); q.prism(m, [[-0.12, h - 0.04], [0.12, h - 0.04], [0.2, y + 0.06], [-0.2, y + 0.06]], 0, 0.26); q.detail(0.06, () => { for (const s of [-1, 1]) { leaf(q, m, [s * 0.18, y + 0.1], [s * 0.6, y + 0.05], 0.16, 0.08, 0.05); } });
}); };
/** laurel rings with an apron of fluting between windows: [middle, head] */
export const ringAprons = (list: Pt[], m: Mat): Draw => (p) => { for (const [x, y] of list) stamp(p, `tu ring ${m}`, x, y, 0, (q) => { q.box(m, -0.3, 0.3, -2.0, 0, 0, 0.03); wreath(q, m, 0, -0.45, 0.03, 0.27); q.ball(m, [0, -0.45, 0.04], [0.12, 0.12, 0.05], 6); q.box(m, -0.24, 0.24, -0.9, -0.82, 0, 0.12, true); q.detail(0.05, () => { for (let k = 0; k < 5; k++) q.box(m, -0.2 + k * 0.1 - 0.03, -0.2 + k * 0.1 + 0.03, -1.35, -0.9, 0.03, 0.08); for (let k = 0; k < 5; k++) q.ball(m, [0, -1.45 - k * 0.11, 0.05], [0.08 - k * 0.012, 0.06, 0.05], 5); }); }); };
/** gable over the front: window in a ring of stone, steps with scrolls on both sides, posts with tall urns, an obelisk on top: middle, half width, foot, top */
export const ringGable = (x: number, half: number, y: number, top: number, wall: Mat, m: Mat, roof: Mat): Draw => (p) => {
  const q = new Part(), r = 1.5, c = 1.55, v: Win = { x: 0, w: 0.84, lo: 0.62, hi: 2.35 }; q.wall(wall, -half, half, 0, 0.62, [], 0, 0); q.box(m, -half - 0.05, half + 0.05, 0.5, 0.64, -0.3, 0.16, true);
  const n = 18, at = (k: number): Pt => { const a = (k / n) * Math.PI; return [Math.cos(a) * r, c + Math.sin(a) * r]; }; q.wall(wall, -r, r, 0.6, c, [{ ...v, hi: c }], 0, 0.3); for (let k = 0; k < n; k++) { const [a, b] = [at(k), at(k + 1)]; if (Math.max(a[1], b[1]) - c > 0) { const inn = (u: Pt): Pt => [Math.max(-0.42, Math.min(0.42, u[0] * 0.3)), Math.max(c, Math.min(2.35, c + (u[1] - c) * 0.6))]; const [d, e] = [inn(a), inn(b)]; q.quad(wall, [a[0], a[1], 0], [b[0], b[1], 0], [e[0], e[1], 0], [d[0], d[1], 0]); } }
  q.arc(m, 0, c, r * 0.8, r * 0.95, 0, 0.16, -0.25, Math.PI + 0.25, 20); q.arc(m, 0, c, r * 0.95, r * 1.12, -0.35, 0.28, 0, Math.PI, 20); q.pane(v, -0.28, 'sash#55585a', 1, 3); for (const s of [-1, 1]) q.box(m, s * 0.5 - 0.08, s * 0.5 + 0.08, 0.62, 2.35, 0, 0.12); q.box(m, -0.62, 0.62, 2.35, 2.5, 0, 0.2, true);
  for (const s of [-1, 1]) { const u = s * (half - 0.35); q.box(wall, u - 0.32, u + 0.32, 0.6, 1.55, -0.34, 0.1); q.box(m, u - 0.4, u + 0.4, 1.55, 1.68, -0.4, 0.2, true); q.box(wall, u - 0.2, u + 0.2, 1.68, 2.15, -0.26, 0.04); vase(q, roof, u, 2.15, -0.1, 0.85); curl(q, m, s * (r + 0.35), 0.98, 0.34, s, -0.2, 0.12); curl(q, m, s * (r + 0.06), 1.6, 0.2, -s, -0.1, 0.14); }
  const t = top - y; q.box(wall, -0.46, 0.46, c + r - 0.15, t - 1.7, -0.36, 0.12); q.box(m, -0.6, 0.6, t - 1.7, t - 1.55, -0.44, 0.22, true); q.prism(wall, [[-0.4, t - 1.55], [0.4, t - 1.55], [0.24, t - 0.85], [-0.24, t - 0.85]], -0.3, 0.06); q.box(m, -0.32, 0.32, t - 0.85, t - 0.75, -0.36, 0.12, true); q.curve(() => q.lathe(roof, [[0.1, t - 0.75], [0.09, t - 0.6], [0.2, t - 0.45], [0.22, t - 0.28], [0.1, t - 0.12], [0, t]], 0, -0.12, 9)); q.detail(0.07, () => palmette(q, m, 0, c + r + 0.1, 0.12, 0.5, 0.45, 0.1, 5));
  p.add(q, x, y, 0);
};
/** steep slate roof behind the ledge with a hollow ledge on top: from, to, foot, head, start and depth */
export const slateBox = (a: number, b: number, y0: number, y1: number, z0: number, z1: number, deep: number, m: Mat, lip: Mat, lights: number[] = []): Draw => (p) => {
  const c: V3[] = [[a, y0, z0], [b, y0, z0], [b - 0.5, y1, z1], [a + 0.5, y1, z1]]; p.quad(m, c[0], c[1], c[2], c[3]); p.quad(m, [b, y0, z0], [b, y0, -deep], [b - 0.5, y1, -deep], [b - 0.5, y1, z1]); p.quad(m, [a, y0, -deep], [a, y0, z0], [a + 0.5, y1, z1], [a + 0.5, y1, -deep]);
  p.run([[a + 0.5, -deep], [a + 0.5, z1], [b - 0.5, z1], [b - 0.5, -deep]], [[0, y1 - 0.3], [0.1, y1 - 0.18], [0.36, y1], [0.36, y1 + 0.1], [-0.5, y1 + 0.14]], lip); p.quad(lip, [a + 0.5, y1 + 0.08, -deep], [a + 0.5, y1 + 0.08, z1], [b - 0.5, y1 + 0.08, z1], [b - 0.5, y1 + 0.08, -deep]);
  for (const x of lights) { const at = (u: number, t: number, d: number): V3 => [u, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t + d]; p.quad('metal#5f676c', at(x - 0.45, 0.14, 0.07), at(x + 0.45, 0.14, 0.07), at(x + 0.45, 0.58, 0.07), at(x - 0.45, 0.58, 0.07)); p.quad('#8496a0', at(x - 0.38, 0.17, 0.085), at(x + 0.38, 0.17, 0.085), at(x + 0.38, 0.55, 0.085), at(x - 0.38, 0.55, 0.085)); }
};
/** grey panels of the shop: square strips from the pavement to under the windows of the mezzanine, ledges across */
export const panelShop = (long: number, strips: Pt[], y0: number, y1: number, m: Mat): Draw => (p) => { for (const [x, w] of strips) { p.box(m, x - w / 2, x + w / 2, 0, y1 - 0.12, 0, 0.07); p.box(m, x - w / 2 - 0.03, x + w / 2 + 0.03, 0, 0.3, 0, 0.1, true); p.box(m, x - w / 2 + 0.05, x + w / 2 - 0.05, y0 + 0.2, y1 - 0.3, 0.07, 0.085); } p.box(m, 0, long, y1 - 0.12, y1, 0, 0.16, true); p.box(m, 0, long, y0 + 0.05, y0 + 0.13, 0, 0.09, true); };
export const urnRow = (xs: number[], y: number, h: number, m: Mat): Draw => (p) => { for (const x of xs) vase(p, m, x, y, -0.1, h); };


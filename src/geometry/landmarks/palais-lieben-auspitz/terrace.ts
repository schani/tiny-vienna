import type { Pt2 } from '../../../types';
import { type Mat, Part, type V3 } from '../../heroes/iconicKit';
import { shrub, smooth } from '../../heroes/palaceKit';
import { BAY, STEEL, TRIM } from './plan';

/** Café Landtmann outdoors: steel canopy with its awnings, glass winter garden, low wall with flower boxes, tables, sign; planters and glass strip on the Ring. */
const CLOTH = '#cfcac0';
const INK = '#4a4c4f';
const rnd = (i: number, k: number) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };

/** a flat drawing laid on a plane: `map` gives the place of (x, y) lifted by z */
function laid(p: Part, draw: (q: Part) => void, map: (x: number, y: number, z: number) => V3) {
  const q = new Part();
  draw(q);
  q.tint.forEach((m, i) => {
    const [a, b, c] = [0, 3, 6].map((k) => map(q.pos[i * 9 + k], q.pos[i * 9 + k + 1], q.pos[i * 9 + k + 2]));
    p.tri(m, a, b, c, q.light[i]);
  });
}
const both = (p: Part, m: Mat, a: V3, b: V3, c: V3, d: V3) => { p.quad(m, a, b, c, d); p.quad(m, d, c, b, a, 0.75); };

function canopy(p: Part) {
  const [z0, z1] = [-14.75, -0.15];
  const [u0, u1, r0, r1, top] = [21.75, 32.75, 26.25, 28.75, 5.05];
  p.box(STEEL, r0, r1, top - 0.12, top, z0, z1, true);
  p.box('#6f7577', r0 + 0.15, r1 - 0.15, top, top + 0.05, z0 + 0.15, z1 - 0.15, true);
  const slope = (u: number) => (u > r1 ? top - 0.1 - ((u - r1) / (u1 - r1)) * 2.0 : top - 0.1 - ((r0 - u) / (r0 - u0)) * 1.55);
  // cloth in lengths of 1.5 m that sag a little between the arms
  const n = 10;
  for (const [a, b] of [[r1, u1], [r0, u0]]) for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) {
    const at = (t: number, s: number): V3 => { const u = a + (b - a) * s; return [u, slope(u) - 0.09 * Math.sin(Math.PI * s), z0 + (z1 - z0) * t]; };
    const q: [V3, V3, V3, V3] = [at(i / n, k / 4), at((i + 1) / n, k / 4), at((i + 1) / n, (k + 1) / 4), at(i / n, (k + 1) / 4)];
    if (b > a) both(p, CLOTH, ...q); else both(p, CLOTH, q[3], q[2], q[1], q[0]);
  }
  const run = u1 - r1;
  laid(p, (q) => q.text(INK, 'LANDTMANN', 7.3, 0.95, 1.9, 0, 0, 6.4), (x, y, z) => { const u = u1 - (y / Math.hypot(run, 2)) * run; const s = (u - r1) / run; return [u + 0.02, slope(u) - 0.09 * Math.sin(Math.PI * s) + 0.03 + z, z1 - x]; });
  // valances with wavy hems
  for (const [a, b, s] of [[[u1, z1], [u1, z0], 1], [[u0, z0], [u0, z1], 0]] as Array<[Pt2, Pt2, number]>) p.on(a, b, (q, l) => {
    const y = slope(s ? u1 : u0);
    const m = 48;
    for (let i = 0; i < m; i++) {
      const [x, w] = [(l * i) / m, l / m];
      both(q, CLOTH, [x, y - 0.34 - (i % 2 ? 0.05 : 0), 0], [x + w, y - 0.34 - (i % 2 ? 0 : 0.05), 0], [x + w, y, 0], [x, y, 0]);
    }
    if (s) q.text(INK, 'RESTAURANT CAFE LANDTMANN', l / 2, y - 0.27, 0.2, 0.006, 0, 6.6);
  });
  // letters standing on the edge
  p.on([r1, z1], [r1, z0], (q, l) => {
    q.box(STEEL, 0.2, l - 0.2, top, top + 0.1, -0.1, 0.02, true);
    q.box(STEEL, 0.3, l - 0.3, top + 0.42, top + 0.47, -0.08, -0.04, true);
    for (let i = 0; i < 12; i++) q.box(STEEL, 0.6 + ((l - 1.2) * i) / 11 - 0.02, 0.6 + ((l - 1.2) * i) / 11 + 0.02, top + 0.1, top + 0.8, -0.08, -0.04, true);
    q.text('glow#f4efe2', 'RESTAURANT CAFE LANDTMANN', l / 2, top + 0.14, 0.72, -0.03, 0.09, 6.9);
  });
  // posts in pairs with arms under the cloth
  for (const z of [-1.4, -5.4, -9.5, -13.5]) {
    for (const u of [r0 + 0.15, r1 - 0.15]) {
      p.box(STEEL, u - 0.09, u + 0.09, 0.2, top - 0.1, z - 0.09, z + 0.09, true);
      p.box(STEEL, u - 0.2, u + 0.2, 0.2, 0.26, z - 0.2, z + 0.2, true);
    }
    for (let y = 1.2; y < 4.6; y += 0.85) p.limb(STEEL, [r0 + 0.2, y, z], [r1 - 0.2, y + 0.85, z], 0.018, 0.018, 4);
    for (const [u, r] of [[u1 - 0.05, r1], [u0 + 0.05, r0]]) {
      p.limb(STEEL, [r, top - 0.36, z], [u, slope(u) - 0.18, z], 0.04, 0.03, 5);
      p.limb(STEEL, [r, top - 1.5, z], [r + (u - r) * 0.55, slope(r + (u - r) * 0.55) - 0.12, z], 0.028, 0.028, 5);
      p.limb(STEEL, [r + (u - r) * 0.3, slope(r + (u - r) * 0.3) - 0.12, z], [r + (u - r) * 0.42, top - 1.5 + ((slope(r + (u - r) * 0.55) - 0.12 - top + 1.5) * 0.42) / 0.55, z], 0.02, 0.02, 4);
    }
  }
  for (const u of [u0 + 0.05, u1 - 0.05]) p.limb(STEEL, [u, slope(u) - 0.03, z0], [u, slope(u) - 0.03, z1], 0.035, 0.035, 6);
  // hanging lamps
  for (const z of [-3.4, -7.4, -11.5]) for (const u of [24, 30.4]) {
    p.limb(STEEL, [u, 3.3, z], [u, slope(u) - 0.1, z], 0.008, 0.008, 4);
    p.lathe('#f1e8d2', [[0.24, 3.05], [0.1, 3.3], [0.02, 3.34]], u, z, 14);
    p.lathe('lamp#ffe9bf', [[0, 3.07], [0.22, 3.07]], u, z, 12);
  }
}

/** glass front bent over into a glass roof along the southern side */
function garden(p: Part) {
  const GLASS = 'glass#4d686c';
  const prof = (wall: number): Pt2[] => [[21.7, 0.3], [21.7, 1.6], [21.45, 2.5], [20.7, 3.2], [19.6, 3.65], [wall, 4.0]];
  const z = [-20.1, -18.85, -17.6, -16.4, -15.24, -14.08, -12.92, -11.76, -10.6, -9.44, -8.28, -7.12, -5.96, -4.8, -3.6, -2.4, -1.3];
  const wide = (v: number) => v > -5.9 || v < -17.65;
  const at = (k: number) => prof(wide(z[k]) ? 15.6 : 17.8);
  for (let i = 0; i + 1 < z.length; i++) {
    const u = prof(wide((z[i] + z[i + 1]) / 2) ? 15.6 : 17.8);
    for (let k = 0; k + 1 < u.length; k++) {
      const v = [z[i], z[i + 1]].flatMap((d) => [k, k + 1].map((j): V3 => [u[j][0], u[j][1], d]));
      p.up(GLASS, v[1], v[0], v[2]);
      p.up(GLASS, v[1], v[2], v[3]);
    }
  }
  z.forEach((v, i) => { const u = at(i); for (let k = 0; k + 1 < u.length; k++) p.limb(STEEL, [u[k][0] + 0.02, u[k][1] + 0.02, v], [u[k + 1][0], u[k + 1][1] + 0.02, v], 0.045, 0.045, 5); });
  for (const [u, y] of prof(17.8).slice(0, 5)) p.limb(STEEL, [u + 0.02, y + 0.02, z[0]], [u + 0.02, y + 0.02, z[z.length - 1]], 0.03, 0.03, 5);
  p.box('#4a4f4e', 21.55, 21.8, 0.2, 0.34, z[0], z[z.length - 1], true);
  // end walls
  for (const [v, s] of [[z[z.length - 1], 1], [z[0], -1]]) {
    const u = prof(15.6);
    const o: V3[] = [[15.6, 0.3, v], ...u.map(([x, y]): V3 => [x, y, v])];
    for (let k = 1; k + 1 < o.length; k++) s > 0 ? p.tri(GLASS, o[0], o[k], o[k + 1]) : p.tri(GLASS, o[0], o[k + 1], o[k]);
    for (const x of [16.8, 18, 19.2, 20.4]) p.box(STEEL, x - 0.03, x + 0.03, 0.3, x < 19.6 ? 3.7 : 3.3, v - 0.04, v + 0.04, true);
    p.box(STEEL, 15.6, 21.7, 2.3, 2.37, v - 0.04, v + 0.04, true);
  }
}

/** round table with a cloth and chairs of bent wood */
function table(p: Part, x: number, z: number, i: number) {
  const q = new Part();
  q.detail(0.05, () => {
    q.lathe('#efeadf', [[0.42, 0.72], [0.43, 0.94], [0, 0.95]], 0, 0, 14);
    q.limb(STEEL, [0, 0.22, 0], [0, 0.75, 0], 0.03, 0.03, 5);
    q.lathe(STEEL, [[0.24, 0.2], [0.05, 0.25]], 0, 0, 8);
    if (i % 3 === 0) { q.limb('#b7a26a', [0, 0.95, 0], [0, 1.2, 0], 0.012, 0.012, 5); q.lathe('lamp#ffe9bf', [[0.1, 1.18], [0.055, 1.34]], 0, 0, 10); }
    const n = 3 + (i % 2);
    for (let k = 0; k < n; k++) {
      const c = new Part();
      const m = '#5a4030';
      c.lathe('#a98a5c', [[0.2, 0.62], [0.2, 0.66], [0, 0.66]], 0, 0, 10);
      for (const [a, b] of [[-0.15, -0.14], [0.15, -0.14], [-0.15, 0.15], [0.15, 0.15]]) c.limb(m, [a * 1.15, 0.2, b * 1.15], [a, 0.63, b], 0.014, 0.014, 4);
      const back: V3[] = [[-0.17, 0.64, 0.17], [-0.16, 0.95, 0.22], [0, 1.1, 0.25], [0.16, 0.95, 0.22], [0.17, 0.64, 0.17]];
      for (let j = 0; j < 4; j++) c.limb(m, back[j], back[j + 1], 0.014, 0.014, 4);
      for (let j = 1; j < 4; j++) c.limb(m, [-0.17 + j * 0.085, 0.64, 0.18], [-0.17 + j * 0.085, 1.0, 0.23], 0.008, 0.008, 4);
      const a = (k / n) * Math.PI * 2 + rnd(i, 3) * 2;
      q.add(c, Math.sin(a) * 0.66, 0, Math.cos(a) * 0.66, a + (rnd(i, k + 5) - 0.5) * 0.5);
    }
  });
  p.add(q, x, 0, z);
}

/** low flowers and leaves along the top of a box from a to b */
function flowers(p: Part, a: Pt2, b: Pt2, y: number, w: number, k: number) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  p.on(a, b, (q) => q.detail(0.06, () => {
    const n = Math.round(l * 26);
    for (let i = 0; i < n; i++) {
      const [x, z, t] = [rnd(i, k) * l, (rnd(i, k + 1) - 0.5) * w, rnd(i, k + 2) * Math.PI * 2];
      const h = 0.1 + 0.16 * rnd(i, k + 3);
      const bloom = i % 4 === 0;
      const m = bloom ? ['#e2b93a', '#f3ecd9', '#c8443c', '#8c5aa0'][Math.floor(rnd(i, k + 4) * 4)] : ['#47682f', '#5b7d3a', '#3b5a2c'][i % 3];
      const r = bloom ? 0.045 : 0.075;
      const [c, s] = [Math.cos(t) * r, Math.sin(t) * r];
      both(q, m, [x - c, y + h * 0.6, z - s], [x + s * 0.5, y + h, z - c * 0.5], [x + c, y + h * 0.9, z + s], [x - s * 0.5, y + h * 0.7, z + c * 0.5]);
      if (!bloom) both(q, m, [x, y - 0.02, z], [x + c * 0.4, y + h * 0.5, z + s * 0.4], [x + c * 0.2, y + h, z + s * 0.2], [x - c * 0.3, y + h * 0.5, z - s * 0.3]);
    }
  }));
}

/** open wall of cast stone, a flower box as its coping, that curves round the terrace */
function rim(p: Part) {
  const line = smooth([[33.9, -9], [33.9, -4], [33.1, -0.4], [31.2, 2.6], [28.4, 4.4], [25.4, 5.1], [22.6, 5.2]], 5).slice(0, 31).reverse();
  const back = smooth([[24.2, -20.3], [26.8, -19.2], [30.2, -17.2], [32.9, -13.8], [33.9, -9]], 6).slice(0, 25).reverse();
  const path = [...line, ...back.slice(1)];
  let left = 0;
  let k = 0;
  for (let i = 0; i + 1 < path.length; i++) {
    const [a, b] = [path[i], path[i + 1]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 0.05) continue;
    p.on(a, b, (q) => {
      q.box('#bdb7a9', -0.03, l + 0.03, 0.2, 0.34, -0.21, 0.21, true);
      q.box(TRIM, -0.03, l + 0.03, 0.78, 1.02, -0.24, 0.24, true);
      q.flat('#4a3b2c', 0, l, 1.0, 1.02, 0.02);
      for (; left < l; left += 1.05) q.box(TRIM, left - 0.17, left + 0.17, 0.34, 0.78, -0.17, 0.17, true);
      left -= l;
    });
    flowers(p, a, b, 1.02, 0.34, i * 7);
    if (i % 5 === 2) {
      const [x, z] = a;
      p.limb('#c9b57c', [x, 1.0, z], [x, 2.05, z], 0.02, 0.016, 6);
      p.limb('#c9b57c', [x, 1.9, z - 0.22], [x, 1.9, z + 0.22], 0.012, 0.012, 5);
      for (const s of [-1, 1]) { p.lathe('lamp#ffedc8', [[0.13, 1.92], [0.08, 2.16]], x, z + s * 0.22, 12); p.lathe('#efe3c4', [[0.135, 1.9], [0.135, 1.93]], x, z + s * 0.22, 12); }
      k++;
    }
  }
  return k;
}

/** white parasol with four, or eight, sides */
function shade(p: Part, x: number, z: number, w: number, d: number, n: number, y: number) {
  const at = (i: number): V3 => n === 4 ? [x + (i % 4 === 1 || i % 4 === 2 ? 1 : -1) * w * 0.5, y, z + (i % 4 < 2 ? 1 : -1) * d * 0.5] : [x + Math.sin((i * Math.PI) / 4) * w * 0.5, y, z + Math.cos((i * Math.PI) / 4) * d * 0.5];
  const c: V3 = [x, y + 0.85, z];
  for (let i = 0; i < n; i++) {
    const [a, b] = [at(i), at(i + 1)];
    p.tri('#eee7d8', a, b, c);
    p.tri('#eee7d8', b, a, c, 0.8);
    both(p, '#e6dfcf', [a[0], y - 0.22, a[2]], [b[0], y - 0.22, b[2]], b, a);
    p.limb('#9a8a6c', [x, y + 0.1, z], a, 0.014, 0.012, 4);
  }
  p.limb('#8d7a58', [x, 0.2, z], [x, y + 0.95, z], 0.045, 0.035, 8);
  p.box('#8a877f', x - 0.4, x + 0.4, 0.2, 0.32, z - 0.4, z + 0.4, true);
}

/** oval board across the corner, read from both sides */
function sign(p: Part) {
  const oval = (a: number, b: number): Pt2[] => Array.from({ length: 36 }, (_, i): Pt2 => [Math.cos((i * Math.PI) / 18) * a, Math.sin((i * Math.PI) / 18) * b]);
  for (const s of [-1, 1]) {
    const q = new Part();
    q.prism('#23272a', oval(1.36, 0.88), 0, 0.13);
    q.prism('lamp#fbf8ef', oval(1.27, 0.79), 0.1, 0.145);
    q.text('#1c1f22', 'CAFE', 0, 0.28, 0.26, 0.147, 0, 6.8);
    q.text('#1c1f22', 'LANDTMANN', 0, -0.17, 0.33, 0.147, 0, 6.3);
    q.text('#1c1f22', 'WIEN 1873', 0, -0.46, 0.13, 0.147, 0, 6.6);
    p.add(q, 14.7, 8.7, 2.05, (s * Math.PI) / 2);
  }
  p.box('#23272a', 14.62, 14.78, 8.35, 9.05, 0, 0.75, true);
  for (const y of [8.4, 9.0]) p.limb('#23272a', [14.7, y, 0], [14.7, y, 0.8], 0.03, 0.03, 5);
}

/** the side on the Ring: glass strip on rods with a string of bulbs, planters, olive trees */
function ringSide(p: Part) {
  for (const [a, b] of [[-13.4, 8.7], [9.6, 14.4]]) {
    const [y, d] = [3.45, 1.75];
    p.quad('glass#5f7672', [a, y, d], [b, y, d], [b, y + 0.12, 0.12], [a, y + 0.12, 0.12]);
    p.quad('glass#5f7672', [a, y + 0.1, 0.12], [b, y + 0.1, 0.12], [b, y - 0.02, d], [a, y - 0.02, d], 0.7);
    p.limb('#8d9594', [a, y, d], [b, y, d], 0.035, 0.035, 6);
    const n = Math.round((b - a) / 1.77);
    for (let i = 0; i <= n; i++) {
      const x = a + ((b - a) * i) / n;
      p.limb('#9aa2a1', [x, y + 0.12, 0.1], [x, y, d], 0.025, 0.025, 5);
      p.limb('#9aa2a1', [x, 4.95, 0.12], [x, y + 0.03, d - 0.15], 0.012, 0.012, 4);
    }
    const m = Math.round((b - a) / 0.45);
    for (let i = 0; i < m; i++) p.ball('lamp#ffe2a6', [a + ((i + 0.5) * (b - a)) / m, y - 0.12 - 0.05 * Math.sin((i * Math.PI) / 4) ** 2, d], 0.035, 6);
  }
  for (let i = 0; i < 17; i++) {
    const x = -12.6 + i * 1.18;
    if (i === 10 || i === 11) continue;
    p.box('#77756f', x - 0.54, x + 0.54, 0.2, 0.78, 3.95, 4.5, true);
    p.box('#4a3b2c', x - 0.48, x + 0.48, 0.74, 0.8, 4.0, 4.45, true);
    const m = ['#4f6d38', '#7b8a3c', '#3f5f34', '#5e7c3f'][i % 4];
    shrub(p, m, [x - 0.24, 1.02 + 0.08 * rnd(i, 1), 4.2], [0.3, 0.3 + 0.1 * rnd(i, 2), 0.27]);
    shrub(p, m, [x + 0.24, 1.0 + 0.1 * rnd(i, 4), 4.24], [0.3, 0.26 + 0.14 * rnd(i, 5), 0.27]);
    flowers(p, [x - 0.5, 4.38], [x + 0.5, 4.38], 0.85, 0.2, i * 11 + 200);
  }
  for (const x of [-12.2, -6.4, 8.6]) {
    p.box('#77756f', x - 0.45, x + 0.45, 0.2, 1.0, 4.7, 5.6, true);
    p.limb('#6d5f4a', [x, 0.95, 5.15], [x + 0.08, 1.9, 5.1], 0.09, 0.07, 7);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const c: V3 = [x + Math.sin(a) * 0.55, 2.7 + 0.3 * rnd(i, x + 9), 5.1 + Math.cos(a) * 0.55];
      p.limb('#6d5f4a', [x + 0.08, 1.85, 5.1], c, 0.05, 0.02, 5);
      shrub(p, ['#6f8059', '#7d8d66', '#64754f'][i % 3], c, [0.62, 0.55, 0.6]);
    }
    shrub(p, '#75865f', [x + 0.05, 3.3, 5.1], [0.7, 0.55, 0.7]);
  }
  for (let i = 0; i < 11; i++) if (i !== 6) table(p, -12.2 + i * 1.95, 2.55 + 0.25 * (rnd(i, 8) - 0.5), i * 3 + 1);
}

export function terrace(): Part {
  const p = new Part();
  canopy(p);
  garden(p);
  rim(p);
  sign(p);
  ringSide(p);
  shade(p, 18.9, 1.2, 6.4, 4.2, 4, 2.7);
  shade(p, 28.2, 1.7, 4.6, 4.2, 8, 2.65);
  shade(p, 28.4, -16.4, 4.8, 3.4, 8, 2.65);
  let i = 0;
  for (const [x, z] of [[17.2, 0.6], [17.4, 2.6], [20.4, 0.4], [20.6, 2.5], [23.6, 1.4], [23.8, 3.6], [26.4, 2.9], [30.0, 0.9], [29.4, 2.6], [23.4, -2.3], [23.5, -4.6], [23.3, -7.1], [23.6, -9.3], [23.4, -11.7], [23.5, -13.9], [25.2, -3.4], [25.1, -8.2], [25.3, -12.4], [30, -2.4], [29.8, -4.9], [30.2, -7.2], [30, -9.7], [30.1, -12.1], [30.2, -14.2], [32.2, -3.6], [32.3, -6.1], [32.2, -8.6], [32.4, -11.0], [27.6, -16.6], [25.2, -17.4]]) table(p, x, z, i++);
  // the theatre in the basement has its name under the balconies of the bay
  p.on(...BAY, (q, l) => { for (const y of [9.52, 9.86]) q.box(STEEL, l / 2 - 2.2, l / 2 + 2.2, y, y + 0.04, 0.58, 0.61, true); for (const x of [-2, 2]) q.limb(STEEL, [l / 2 + x, 9.7, 0.05], [l / 2 + x, 9.7, 0.6], 0.02, 0.02, 4); });
  p.on(...BAY, (q, l) => q.text('metal#c9c4b4', 'THEATER TRIBÜNE', l / 2, 9.5, 0.4, 0.62, 0.05, 7));
  return p;
}

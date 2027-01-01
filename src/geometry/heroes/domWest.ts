import { archFrieze, type V2, type V3 } from './churchKit';
import { AXIS } from './domRoof';
import type { Bar } from './domTracery';
import { DEEP, type DomKit, type Glazed, GILT, HOLE, TRIM } from './domKit';
import { buttress } from './domTowers';

/** West front and Riesentor, after "Wien Stephansdom Heidentuerme", "Wien - Riesentor 1" to "11" and "Stephansdom Heiligenfiguren Westfassade", Commons */

export const WEST = -32;
const TAU = Math.PI * 2;
/** cleaned stone of the west front, brown stone of the porch, its carvings, its blue-grey sheet */
const [PALE, PORCH, CARVED, DIM, LEAD] = ['block:#b7b3ac', 'block:#968d80', '#a0978a', '#8a8175', 'sheet:#5d6b75'];
/** west window under the sky */
const BLUE = 'glass:#3a7fb5';
const NICHE = '#4c443a';
/** copper as it goes in the rain of a century: brown, green in its seams */
const PIPE = '#5d6259';

type Wrap = (u: number, v: number, h: number) => V3;
/** ridged bars laid on a curved surface; u to the right, v up, h out of it */
const relief = (k: DomKit, t: string, list: Bar[], on: Wrap) => k.fine(() => {
  for (const { p, w, d } of list) {
    const n = p.length;
    const side = p.map((_, i): V2 => {
      const [a, b] = [p[Math.max(0, i - 1)], p[Math.min(n - 1, i + 1)]];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [((a[1] - b[1]) / l) * w * 0.5, ((b[0] - a[0]) / l) * w * 0.5];
    });
    const at = (i: number, s: number, h: number) => on(p[i][0] + side[i][0] * s, p[i][1] + side[i][1] * s, h);
    for (let i = 0; i + 1 < n; i++) {
      k.quad(t, at(i, 1, 0), at(i, 0, d), at(i + 1, 0, d), at(i + 1, 1, 0));
      k.quad(t, at(i, 0, d), at(i, -1, 0), at(i + 1, -1, 0), at(i + 1, 0, d));
    }
  }
});
const line = (p: V2[], w: number, d = w * 0.6): Bar => ({ p, w, d });
const circle = (x: number, y: number, r: number, w: number, n = 20): Bar => line(Array.from({ length: n + 1 }, (_, i): V2 => [x + Math.cos((i / n) * TAU) * r, y + Math.sin((i / n) * TAU) * r]), w);

// ---------------------------------------------------------------- Riesentor

/** shafts from the outermost to the one beside the door: place, distance between two, direction inward and toward the opening */
const SHAFTS = Array.from({ length: 6 }, (_, i): V2 => [2.42 - 0.235 * i, 0.85 - 0.42 * i]);
const PITCH = Math.hypot(0.235, 0.42);
const OUT: V2 = [-0.42 / PITCH, 0.235 / PITCH];
/** spring of the round arches */
const SPRING = 4.4;
const step = (i: number, o: number): V2 => [2.42 - 0.235 * i + OUT[0] * o, 0.85 - 0.42 * i + OUT[1] * o];

/** plaited bands, scales of leaves or a climbing scroll on a round shaft */
function shaft(k: DomKit, x: number, z: number, i: number) {
  const [y0, y1, r] = [0.78, 3.28, 0.1];
  k.solidLathe(CARVED, [[0.17, 0.5], [0.17, 0.58], [0.13, 0.62], [0.13, 0.67], [0.15, 0.7], [r, 0.78], [r, y1], [r + 0.045, y1 + 0.03], [r + 0.045, y1 + 0.08], [r + 0.01, y1 + 0.1]], x, z, 14);
  const on: Wrap = (u, v, h) => [x + Math.sin(u / r) * (r + h), v, z + Math.cos(u / r) * (r + h)];
  // only the half that faces the opening is carved
  const [lo, hi] = [-0.21 * TAU * r * 1.9, 0.12 * TAU * r * 1.9];
  const list: Bar[] = [];
  if (i % 3 === 0) {
    const pitch = 0.21;
    for (const s of [-1, 1])
      for (let q = -3; q < (y1 - y0) / pitch + 1; q++) {
        const p: V2[] = [];
        for (let j = 0; j <= 6; j++) {
          const u = lo + ((hi - lo) * j) / 6;
          const v = y0 + q * pitch + (s > 0 ? u - lo : hi - u) * 1.55;
          if (v > y0 && v < y1) p.push([u, v]);
        }
        if (p.length > 1) for (const e of [-0.022, 0.022]) list.push(line(p.map(([u, v]): V2 => [u, v + e]), 0.034, 0.018));
      }
  } else if (i % 3 === 1) {
    const rows = 20;
    const [w, l] = [(hi - lo) / 5, ((y1 - y0) / rows) * 1.35];
    for (let j = 0; j < rows; j++)
      for (let q = 0; q < 5; q++) {
        const [u, v] = [lo + (q + (j % 2 ? 0.75 : 0.25)) * w, y0 + ((j + 1) / rows) * (y1 - y0) - 0.01];
        const [a, b, c, d] = [on(u, v - l, 0.002), on(u + w * 0.52, v - l * 0.35, 0.012), on(u, v, 0.034), on(u - w * 0.52, v - l * 0.35, 0.012)];
        const m = on(u, v - l * 0.4, 0.024);
        for (const [e, f] of [[a, b], [b, c], [c, d], [d, a]]) k.tri(CARVED, m, e, f);
      }
  } else {
    const wave: V2[] = [];
    for (let j = 0; j <= 40; j++) wave.push([(lo + hi) / 2 + Math.sin(j * 0.63) * 0.065, y0 + ((y1 - y0) * j) / 40]);
    list.push(line(wave, 0.03, 0.022));
    for (let j = 0; j < 8; j++) {
      const [c, s, v] = [(lo + hi) / 2, j % 2 ? 1 : -1, y0 + ((j + 0.5) / 8) * (y1 - y0)];
      list.push(line(Array.from({ length: 16 }, (_, q): V2 => { const a = q * 0.4; return [c + s * (0.02 + Math.cos(a) * (0.066 - q * 0.0029)), v + Math.sin(a) * (0.075 - q * 0.0032)]; }), 0.026, 0.024));
    }
  }
  relief(k, CARVED, list, on);
  // the capital round this core is a work of the sculpture kit
  k.solidLathe(DIM, [[0.09, 3.36], [0.1, 3.7], [0.17, 3.92]], x, z, 12);
}

/** funnel portal inside the porch; the figures on it are works of the sculpture kit */
function riesentor(k: DomKit) {
  k.deck('block:#8f867a', [[-2.8, 1.75], [2.8, 1.75], [1.5, -1.7], [-1.5, -1.7]], 0.24);
  k.both(() => {
    // jambs: a salient corner between every two shafts, everything steps along the same broken line above
    const zig = (near: number, far: number, end = 5.75): V2[] => {
      const p: V2[] = [step(end, far)];
      for (let i = 5; i >= 0; i--) p.push(step(i, near), ...(i ? [step(i - 0.5, far)] : []));
      return [...p, step(-0.6, far)];
    };
    k.mould(PORCH, zig(-0.1, 0.09), [[0, 0.2], [0, 3.32]]);
    k.mould(CARVED, zig(-0.1, 0.09), [[0, 3.1], [0.03, 3.13], [0.03, 3.18], [0, 3.2]]);
    k.mould(PORCH, zig(0.05, 0.12, 5.3), [[0.12, 0.2], [0.12, 0.42], [0.08, 0.5], [-0.1, 0.52]]);
    k.mould(PORCH, zig(-0.1, 0.03), [[0, 3.3], [0.02, 3.9]]);
    // blocks over the capitals with the band of carvings between two rolls
    const block: V2[] = [step(5.7, 0.08)];
    for (let i = 5; i >= 0; i--) block.push(step(i + 0.26, 0.2), step(i - 0.26, 0.2), ...(i ? [step(i - 0.5, 0.09)] : []));
    block.push(step(-0.7, 0.12));
    k.mould(CARVED, block, [[-0.06, 3.88], [0, 3.9], [0.045, 3.94], [0.045, 3.98], [0, 4.02], [-0.03, 4.04], [-0.03, 4.3], [0.03, 4.32], [0.06, 4.36], [0.06, 4.41], [0.02, 4.45], [-0.5, 4.45]]);
    SHAFTS.forEach(([x, z], i) => shaft(k, x, z, i));
    // iron grille with palmettes before the shafts
    for (let i = 0; i <= 12; i++) k.box('#2b3436', 1.14 + i * 0.1 - 0.009, 1.14 + i * 0.1 + 0.009, 0.25, 2.95, 1.28, 1.3);
    for (const y of [0.4, 1.7, 2.7, 2.95]) k.box('#2b3436', 1.12, 2.36, y - 0.014, y + 0.014, 1.275, 1.31);
    for (const [x, r] of [[1.44, 0.17], [1.75, 0.22], [2.06, 0.17]])
      for (let q = -3; q <= 3; q++) {
        // slender leaf, rounded at the tip and curling outward
        const [a, l] = [q * 0.42, r * (1.25 - Math.abs(q) * 0.09)];
        const at = (u: number, w: number): V2 => { const b = a + q * 0.12 * u * u; return [x + Math.sin(b) * u * l + Math.cos(b) * w, 2.96 + Math.cos(b) * u * l - Math.sin(b) * w]; };
        const half = [[0.05, 0.006], [0.35, 0.012], [0.65, 0.022], [0.85, 0.024], [0.96, 0.015]];
        k.slab('#2b3436', [...half.map(([u, w]) => at(u, w)), at(1, 0), ...[...half].reverse().map(([u, w]) => at(u, -w))].reverse(), 1.28, 1.3, true);
      }
    // hollow side of the porch in front of the funnel
    k.quad(PORCH, [2.62, 0.2, 0.7], [2.62, 0.2, 1.2], [2.62, 8.2, 1.2], [2.62, 8.2, 0.7]);
  });
  // round arches one behind the other; each band has its own ornament
  const N = 40;
  const arch = (q: number, o: number, a: number): V3 => {
    const [r, z] = [2.42 - 0.235 * q + OUT[0] * o, 0.85 - 0.42 * q + OUT[1] * o];
    return [Math.cos(a) * r, SPRING + Math.sin(a) * r, z];
  };
  const swept = (t: string, prof: V2[]) => {
    const nor = (j: number, a: number): V3 => {
      const [p, q] = [prof[Math.max(0, j - 1)], prof[Math.min(prof.length - 1, j + 1)]];
      const [u, v, w] = [arch(p[0], p[1], a), arch(q[0], q[1], a), [-Math.sin(a), Math.cos(a), 0]];
      const d = [v[0] - u[0], v[1] - u[1], v[2] - u[2]];
      return [d[2] * w[1] - d[1] * w[2], d[0] * w[2] - d[2] * w[0], d[1] * w[0] - d[0] * w[1]];
    };
    for (let i = 0; i < N; i++) {
      const [a, b] = [(i / N) * Math.PI, ((i + 1) / N) * Math.PI];
      for (let j = 0; j + 1 < prof.length; j++) {
        const [p, q] = [prof[j], prof[j + 1]];
        const c: V3[] = [arch(...p, a), arch(...q, a), arch(...q, b), arch(...p, b)];
        const n = [nor(j, a), nor(j + 1, a), nor(j + 1, b), nor(j, b)];
        k.tri(t, c[0], c[2], c[1], 1, undefined, [n[0], n[2], n[1]]);
        k.tri(t, c[0], c[3], c[2], 1, undefined, [n[0], n[3], n[2]]);
      }
    }
  };
  for (let i = 0; i < 6; i++) swept(CARVED, Array.from({ length: 8 }, (_, j): V2 => { const a = (j / 7) * Math.PI; return [i - (Math.cos(a) * 0.08) / PITCH, 0.01 + Math.sin(a) * 0.09]; }));
  for (let i = -1; i < 6; i++) {
    swept(PORCH, [[i + 0.1, 0], [i + 0.9, 0]]);
    if (i < 0 || i > 4) continue;
    const r = 2.42 - 0.235 * (i + 0.5);
    const L = Math.PI * r;
    const [lo, hi] = [0.18 * PITCH, 0.82 * PITCH];
    const w = hi - lo;
    const n = Math.round(L / (w * [0.5, 0.62, 0.9, 0.62, 1][i]));
    const s = L / n;
    const list: Bar[] = [];
    if (i < 2) {
      // billets in two or three rows
      for (let q = 0; q < n; q++) for (let j = 0; j < 3; j++) if ((q + j + i) % 2) list.push(line([[q * s, lo + (j + 0.5) * (w / 3)], [(q + 1) * s, lo + (j + 0.5) * (w / 3)]], (w / 3) * 0.86, 0.05));
    } else if (i === 2) {
      for (let q = 0; q < n; q++) for (const e of [0, 1]) list.push(line([[(q + e) * s, lo], [(q + 1 - e) * s, hi]], 0.05, 0.035));
    } else if (i === 3) {
      for (const o of [0, 0.075, 0.15]) list.push(line(Array.from({ length: 2 * n + 1 }, (_, q): V2 => [(q * s) / 2, lo + 0.02 + o + (q % 2 ? w * 0.45 : 0)]), 0.05, 0.04));
    } else {
      for (let q = 0; q < n; q++) list.push(circle((q + 0.5) * s, (lo + hi) / 2, s * 0.4, 0.05), circle((q + 0.5) * s, (lo + hi) / 2, s * 0.13, 0.05, 6));
    }
    relief(k, CARVED, list, (u, v, h) => arch(i + v / PITCH, h, u / r));
  }
  // wall over the funnel, as high as the pointed arch of the porch
  k.sheet(PORCH, [...Array.from({ length: 25 }, (_, i): V2 => [-Math.cos((i / 24) * Math.PI) * 2.47, SPRING + Math.sin((i / 24) * Math.PI) * 2.47]), [2.9, SPRING], [2.9, 8.3], [-2.9, 8.3], [-2.9, SPRING]], [], 0.95);
  // door under a lintel with rounded corners, the field with Christ between angels above it
  const field: V2[] = Array.from({ length: 25 }, (_, i): V2 => [Math.cos((i / 24) * Math.PI) * 1.2, SPRING + Math.sin((i / 24) * Math.PI) * 1.2]);
  k.sheet(DIM, field, [], -1.42);
  k.sheet(PORCH, [[-1.3, 0.2], [-1.05, 0.2], [-1.05, 3.6], [-0.98, 3.85], [-0.8, 4], [-0.8, 4.1], [0.8, 4.1], [0.8, 4], [0.98, 3.85], [1.05, 3.6], [1.05, 0.2], [1.3, 0.2], [1.3, SPRING], [-1.3, SPRING]], [], -1.36);
  k.mould(CARVED, [[-1.2, -1.42], [1.2, -1.42]], [[0, 4.3], [0.09, 4.33], [0.09, 4.4], [0, 4.43]]);
  // the leaves of the door move: geometry/dom/doors.ts
}

/** porch before the west wall, local z = 1.75 at its front */
function porch(k: DomKit) {
  k.pierced(PORCH, -5.55, 5.55, 0.2, 9.7, 1.75, [{ x: 0, y: 0.2, w: 4.7, h: 7.6, top: 'blunt', fill: null, splay: 0.36, deep: 0.6, lights: 1, hood: false, jamb: '#a89b86' }]);
  k.bars(CARVED, [{ p: outlineOf(2.76), w: 0.13, d: 0.1 }], 0, 0, 1.75);
  for (const s of [-1, 1]) {
    k.quad(PORCH, s < 0 ? [-5.55, 0.2, 0] : [5.55, 0.2, 1.75], s < 0 ? [-5.55, 0.2, 1.75] : [5.55, 0.2, 0], s < 0 ? [-5.55, 9.7, 1.75] : [5.55, 9.7, 0], s < 0 ? [-5.55, 9.7, 0] : [5.55, 9.7, 1.75]);
    // slits: under the eaves, beside the arch, near the ground
    for (const [x, y, h] of [[4.74, 9, 0.6], [4.33, 5.75, 0.62], [4.48, 2.3, 0.66]]) {
      k.box(HOLE, s * x - 0.13, s * x + 0.13, y, y + h, 1.75, 1.755);
      if (y < 9) k.arc(HOLE, s * x, y + h, 0, 0.13, 1.75, 1.755, 0, Math.PI, 8);
    }
    // recess of a crouching lion: slab, colonnette
    const [a, b] = [Math.min(s * 4.38, s * 5.55), Math.max(s * 4.38, s * 5.55)];
    k.box(NICHE, a, b, 4.42, 5.22, 1.75, 1.757);
    k.box(CARVED, a - 0.05, b + 0.03, 5.2, 5.3, 1.75, 2.12);
    k.box(CARVED, a - 0.02, b, 5.3, 5.36, 1.75, 2.07);
    k.solidLathe(CARVED, [[0.09, 4.42], [0.09, 4.48], [0.05, 4.53], [0.05, 5.02], [0.09, 5.1], [0.1, 5.2]], s * 5.02, 2, 8);
    // frieze of leaves beside the arch
    const [c, d] = [Math.min(s * 2.72, s * 5.58), Math.max(s * 2.72, s * 5.58)];
    k.box(NICHE, c, d, 4.06, 4.36, 1.75, 1.8);
    for (const y of [3.98, 4.34]) k.box(CARVED, c, d, y, y + 0.08, 1.75, 1.93);
    const L = d - c;
    const wave = Array.from({ length: 49 }, (_, i): V2 => [c + (L * i) / 48, 4.2 + Math.sin((i / 48) * TAU * 6) * 0.09]);
    k.bars(CARVED, [{ p: wave, w: 0.052, d: 0.06 }], 0, 0, 1.79);
    for (let q = 0; q < 12; q++) {
      const x = c + (L * (q + 0.5)) / 12;
      k.leaf(CARVED, x, 4.2 + (q % 2 ? 0.05 : -0.05), 1.78, 0.105, q % 2 ? 1.2 : -1.2);
    }
    // colonnette and capital under the pointed arch
    k.solidLathe(CARVED, [[0.12, 0.2], [0.12, 0.6], [0.08, 0.7], [0.08, 3.9], [0.14, 4.02], [0.17, 4.2], [0.19, 4.24], [0.19, 4.34]], s * 2.52, 1.62, 8);
    // rain pipe: lengths pushed into each other, held by clamps, a cast shoe at its foot
    const [px, pz] = [s * 5.72, 1.62];
    k.lathe('#4a4c48', [[0.085, 0.2], [0.085, 0.34], [0.078, 0.36], [0.078, 1.5], [0.09, 1.52], [0.092, 1.6], [0.08, 1.63]], px, pz, 14);
    k.lathe(PIPE, [[0.062, 1.55], [0.062, 3.3], [0.071, 3.31], [0.071, 3.42], [0.062, 3.44], [0.062, 5.25], [0.071, 5.26], [0.071, 5.37], [0.062, 5.39], [0.062, 7.2], [0.071, 7.21], [0.071, 7.32], [0.062, 7.34], [0.062, 9.4]], px, pz, 14);
    for (const y of [2.4, 4.4, 6.4, 8.3]) {
      k.lathe('#565a52', [[0.063, y], [0.074, y + 0.004], [0.074, y + 0.04], [0.063, y + 0.044]], px, pz, 14);
      k.limb('#565a52', [px, y + 0.022, pz - 0.07], [px, y + 0.022, pz - 0.24], 0.012, 0.012, 6);
      for (const e of [-1, 1]) { k.box('#565a52', px + e * 0.074, px + e * 0.1, y + 0.004, y + 0.04, pz - 0.012, pz + 0.012); k.ball('#4c4f49', [px + e * 0.088, y + 0.022, pz + 0.014], 0.008, 6); }
    }
  }
  // recesses of the figures and beasts; the outer left one opens to the side as well
  for (const [x, w, y, h] of [[-5.25, 0.56, 6.75, 1.42], [-3.37, 0.42, 7.22, 0.98], [3.42, 0.9, 7.4, 0.68], [4.98, 0.9, 6.98, 1.02]]) k.box(NICHE, x - w / 2, x + w / 2, y, y + h, 1.75, 1.757);
  // lean-to roof of sheet
  k.box('#4a5057', -5.85, 5.85, 9.6, 9.78, 0, 2.2);
  k.quad(LEAD, [-5.9, 9.78, 2.25], [5.9, 9.78, 2.25], [5.9, 10.35, 0.95], [-5.9, 10.35, 0.95]);
  k.quad(LEAD, [-3.2, 10.35, 0.95], [3.2, 10.35, 0.95], [2.7, 11.9, 0.02], [-2.7, 11.9, 0.02]);
  for (const s of [-1, 1]) {
    k.roof(LEAD, [[s * 3.2, 10.35, 0.95], [s * 5.9, 10.35, 0.95], [s * 5.9, 10.75, 0.02], [s * 2.7, 10.75, 0.02]]);
    k.tri(LEAD, [s * 3.2, 10.35, 0.95], [s * 2.7, s > 0 ? 10.75 : 11.9, 0.02], [s * 2.7, s > 0 ? 11.9 : 10.75, 0.02]);
    k.quad(LEAD, s < 0 ? [-5.9, 9.78, 0] : [5.9, 9.78, 2.25], s < 0 ? [-5.9, 9.78, 2.25] : [5.9, 9.78, 0], s < 0 ? [-5.9, 10.35, 0.95] : [5.9, 10.75, 0], s < 0 ? [-5.9, 10.75, 0] : [5.9, 10.35, 0.95]);
  }
  for (let x = -5.6; x <= 5.7; x += 0.62) k.limb('#6d7b85', [x, 9.8, 2.25], [x, 10.37, 0.95], 0.02, 0.02, 4);
}
/** pointed arch of the porch, hw wide each way, as an open line */
const outlineOf = (hw: number): V2[] => Array.from({ length: 25 }, (_, i): V2 => {
  const u = i / 24;
  const s = u < 0.5 ? 1 : -1;
  const a = (u < 0.5 ? u * 2 : 2 - u * 2) * Math.acos(0.41 / 1.41);
  return [s * hw * (1.41 * Math.cos(a) - 0.41), 7.8 + (hw - 2.35) - hw * Math.sqrt(1.82) + 1.41 * hw * Math.sin(a)];
});

// ---------------------------------------------------------------- west front

const dentils = (k: DomKit, x0: number, x1: number, y: number, z: number) => {
  const n = Math.round((x1 - x0) / 0.26);
  for (let i = 0; i < n; i++) k.box(TRIM, x0 + ((i + 0.25) * (x1 - x0)) / n, x0 + ((i + 0.75) * (x1 - x0)) / n, y, y + 0.17, z, z + 0.14);
};

/** round-headed twin window with a pierced quatrefoil under a wide arch */
function twin(k: DomKit, x: number, y: number) {
  k.box(HOLE, x - 0.75, x + 0.75, y, y + 2.6, -0.8, -0.75);
  const hole = (cx: number): V2[] => [[cx - 0.24, y], [cx + 0.24, y], [cx + 0.24, y + 1.1], [cx + 0.2, y + 1.3], [cx + 0.08, y + 1.36], [cx, y + 1.5], [cx - 0.08, y + 1.36], [cx - 0.2, y + 1.3], [cx - 0.24, y + 1.1]];
  const eye = Array.from({ length: 24 }, (_, i): V2 => { const a = (i / 24) * TAU; const r = 0.11 + 0.05 * Math.cos(4 * a); return [x + Math.sin(a) * r, y + 1.76 + Math.cos(a) * r]; });
  const head = Array.from({ length: 17 }, (_, i): V2 => [x + Math.cos((i / 16) * Math.PI) * 0.76, y + 1.75 + Math.sin((i / 16) * Math.PI) * 0.76]);
  k.sheet(TRIM, [[x - 0.76, y], [x + 0.76, y], ...head], [hole(x - 0.33), hole(x + 0.33), eye], -0.35);
  for (const e of [-0.66, 0, 0.66]) k.solidLathe(TRIM, [[0.09, y], [0.06, y + 0.12], [0.055, y + 0.98], [0.1, y + 1.12], [0.1, y + 1.18]], x + e, -0.28, 8);
}

/** west front with the Riesentor; local x runs south from the axis, +z toward the square */
export function westFront(k: DomKit) {
  k.at(WEST, 0, AXIS, -Math.PI / 2, () => {
    // middle: great window, saints and gallery, reaching in front of the towers
    k.pierced(PALE, -7.4, 7.4, 9.5, 30.2, 0, [{ x: 0, y: 12.4, w: 3.8, h: 13, top: 'gothic', lights: 4, head: 'six', pane: 'grid', tint: BLUE, splay: 0.72, deep: 1.1 }]);
    for (const s of [-1, 1]) k.quad(PALE, s > 0 ? [7.4, 19, 0] : [-7.4, 19, -2.4], s > 0 ? [7.4, 19, -2.4] : [-7.4, 19, 0], s > 0 ? [7.4, 30.2, -2.4] : [-7.4, 30.2, 0], s > 0 ? [7.4, 30.2, 0] : [-7.4, 30.2, -2.4]);
    for (const x of [-4.2, 0, 4.2]) k.saint(x, 27.6, 0.02, 1.95, false);
    for (const x of [-5.1, -3.2, -1.05, 1.05, 3.2, 5.1]) k.box(HOLE, x - 0.1, x + 0.1, 28.2, 28.4, 0, 0.01);
    k.leafCornice(15, 30.3, 0, 0.5);
    k.quad(PALE, [-9.6, 20, -2.4], [9.6, 20, -2.4], [9.6, 32.4, -2.4], [-9.6, 32.4, -2.4]);
    for (const [a, b, n] of [[-7.5, -4.7, 3], [-3.75, -0.45, 3], [0.45, 3.75, 3], [4.7, 7.5, 3]]) k.fans(a, b, 30.45, 1.4, 0.15, n);
    for (const x of [-4.2, 0, 4.2]) k.box(TRIM, x - 0.47, x + 0.47, 30.45, 31.85, -0.04, 0.3);
    for (const x of [-4.2, 0, 4.2]) k.pinnacle(TRIM, x, 30.4, 0.2, 4.6, 0.54, 0, 5, 0.6);
    riesentor(k);
    porch(k);
    // solid stone behind the faces, so that no sky shows where two of them do not quite meet
    for (const s of [-1, 1]) {
      const thick = (t: string, a: number, b: number, top: number, back: number, front: number) => k.box(t, Math.min(s * a, s * b), Math.max(s * a, s * b), 0.2, top, back, front);
      thick(PALE, 3.4, 13.4, 9.4, -6, -1.2);
      thick(PORCH, 3.4, 5.42, 9.5, -1.2, 1.62);
    }

    for (const s of [-1, 1]) {
      const X = (v: number) => s * v;
      const span = (a: number, b: number): V2 => [Math.min(X(a), X(b)), Math.max(X(a), X(b))];
      // thicker wall beside the great window
      const [c, d] = span(2.75, 6.6);
      k.box(PALE, c, d, 9.5, 19.7, -0.1, 0.32);
      k.box(TRIM, c - 0.05, d + 0.05, 19.7, 19.85, 0, 0.42);
      k.quad(TRIM, [c - 0.05, 19.85, 0.42], [d + 0.05, 19.85, 0.42], [d + 0.05, 20.2, 0], [c - 0.05, 20.2, 0]);
      for (const [x, y, h, w, z] of [[4.65, 24.8, 0.95, 0.36, 0], [4.65, 21.9, 0.75, 0.36, 0], [4.85, 14.6, 0.85, 0.24, 0.32], [4.62, 12, 0.85, 0.24, 0.32]]) {
        k.box(TRIM, X(x) - w / 2 - 0.09, X(x) + w / 2 + 0.09, y - 0.09, y + h + 0.09, z - 0.1, z + 0.025);
        k.box(w > 0.3 ? BLUE : HOLE, X(x) - w / 2, X(x) + w / 2, y, y + h, z, z + 0.03);
      }
      const [e, f] = span(5.55, 6.7);
      k.box(PALE, e, f, 0.2, 9.6, -0.1, 0.02);
      // walls below the Heidentürme between two engaged columns, ending in a low gable
      const G = 9.55;
      const [a, b] = span(6.4, 13.7);
      k.pierced(PALE, a, b, 0.2, 22.8, 0, [{ x: X(G), y: 10.85, w: 2.2, h: 2.2, top: 'oval', fill: null, splay: 0.25, deep: 0.45, hood: false }, s < 0 ? { x: X(G), y: 15.7, w: 1.5, h: 2.5, top: 'round', fill: null, splay: 0.36, deep: 0.45 } : { x: X(G), y: 15.7, w: 0.42, h: 2.4, top: 'round', splay: 0.42, deep: 0.6, lights: 1, pane: 'grid', hood: false }], [[a, 0.2], [b, 0.2], [b, 19.4], [X(G) + 3.1, 19.6], [X(G), 22.8], [X(G) - 3.1, 19.6], [a, 19.4]]);
      k.gable(X(G), 19.5, 0.2, 3.05, 3.2, { fill: 'none', step: 9, cope: 0.24, thick: 0.45, finial: 0.8, back: true });
      dial(k, X(G), 11.95, s);
      if (s < 0) twin(k, X(G), 15.7);
      else k.box(TRIM, X(G) - 0.8, X(G) + 0.8, 15.5, 15.68, 0, 0.15);
      for (const [x, r, top] of [[6.3, 0.42, 15.4], [6.95, 0.2, 14.4], [13.1, 0.42, 15.4], [12.4, 0.2, 14.4]])
        k.solidLathe(TRIM, [[r * 1.4, 0.2], [r * 1.4, 1.1], [r * 1.15, 1.2], [r * 1.2, 1.32], [r, 1.45], [r, top - 0.55], [r * 1.12, top - 0.5], [r, top - 0.44], [r * 1.45, top - 0.1], [r * 1.5, top]], X(x), 0.05, 12);
      // strip above the outer column
      const [g, h] = span(12.6, 13.7);
      k.box(PALE, g, h, 15.4, 19.2, -0.1, 0.4);
      k.quad(TRIM, [g, 19.2, 0.4], [h, 19.2, 0.4], [h, 19.7, 0.1], [g, 19.7, 0.1]);
      k.box(PALE, g, h, 19.2, 22.6, -1.2, 0.1);
      k.box(TRIM, g - 0.1, h + 0.1, 22.6, 22.8, -1.3, 0.25);
      k.quad(TRIM, [g - 0.1, 22.8, 0.25], [h + 0.1, 22.8, 0.25], [h + 0.1, 23.6, -1.2], [g - 0.1, 23.6, -1.2]);
      // column that ends under the clock
      k.lathe(TRIM, [[0.38, 0.2], [0.38, 1.1], [0.28, 1.4], [0.28, 9.35], [0.33, 9.42], [0.3, 9.5], [0.42, 9.78], [0.42, 9.9], [0.2, 10.1], [0.12, 10.35], [0, 10.42]], X(G), 0.05, 12);
      for (const y of [7.9, 14.75])
        for (const [p, q] of y > 9 ? [span(7.15, 12.2)] : [span(7.15, G - 0.3), span(G + 0.3, 12.2)]) {
          k.at((p + q) / 2, 0, 0, 0, () => archFrieze(k, TRIM, q - p, y - 0.17, 0, 0.62, true));
          dentils(k, p, q, y - 0.17, 0);
          k.mould(TRIM, [[p, 0], [q, 0]], [[0, y], [0.2, y + 0.04], [0.26, y + 0.18], [0, y + 0.3]]);
        }
      k.plinth([[a, 0], [b, 0]], 1.05, 0.2);
      k.masonry(...span(7.15, 12.2), 1.2, 7.62, 0, { course: 0.52 });
      k.quad(PALE, [a, 19.4, 0], [b, 19.4, 0], [b, 24, -1.6], [a, 24, -1.6]);
      if (s < 0) northSlabs(k);
      else southSlabs(k);
      chapel(k, s);
    }
  });
  k.roof(DEEP, [[-31.8, 30.6, -4.7], [-31.8, 30.6, 6.3], [-28.6, 30.6, 6.3], [-28.6, 30.6, -4.7]]);
}

/** clock to the north, dark roundel to the south, both in a ring of ochre leaves */
function dial(k: DomKit, x: number, y: number, s: number) {
  const GOLD = '#a8936a';
  k.arc(GOLD, x, y, 1.14, 1.42, -0.1, 0.1, 0, TAU, 40);
  k.arc('#8d7a55', x, y, 1.02, 1.14, -0.4, 0.02, 0, TAU, 40);
  const n = 30;
  for (let i = 0; i < n; i++) k.leaf(GOLD, x + Math.cos((i / n) * TAU) * 1.28, y + Math.sin((i / n) * TAU) * 1.28, 0.08, 0.13, (i / n) * TAU + (i % 2 ? 0.9 : -0.9));
  if (s > 0) {
    k.arc('#4b4335', x, y, 0, 1.05, -0.45, -0.3, 0, TAU, 40);
    for (const r of [0.86, 0.52]) k.arc('#7a6a45', x, y, r, r + 0.03, -0.3, -0.28, 0, TAU, 40);
    return k.arc('#5c7480', x, y, 0, 0.3, -0.3, -0.28, 0, TAU, 24);
  }
  // twelve scallops round the dial
  for (let i = 0; i < 12; i++) k.arc(GOLD, x + Math.cos(((i + 0.5) / 12) * TAU) * 0.86, y + Math.sin(((i + 0.5) / 12) * TAU) * 0.86, 0.235, 0.29, -0.3, -0.12, ((i + 0.5) / 12) * TAU - 1.45, ((i + 0.5) / 12) * TAU + 1.45, 8);
  k.arc('#78a3ab', x, y, 0.8, 1.1, -0.42, -0.3, 0, TAU, 40);
  k.clock(x, y, -0.33, 0.84, '#75829a', '#273244', '#78a3ab', GILT);
}

/** relief in a niche, aedicule over a red slab, slit between them */
function northSlabs(k: DomKit) {
  const SLAB = '#b5a78f';
  for (const [a, b, y0, y1] of [[-11.75, -11.6, 2.65, 5], [-10.4, -10.25, 2.65, 5], [-11.6, -10.4, 2.65, 2.75], [-11.6, -10.4, 4.95, 5]]) k.box(SLAB, a, b, y0, y1, 0, 0.17);
  k.box(SLAB, -11.85, -10.15, 5.0, 5.14, 0, 0.3);
  k.box(SLAB, -11.8, -10.2, 2.45, 2.65, 0, 0.26);
  // lunette over an oblong field; the figures in them are a work of the sculpture kit
  k.pierced(SLAB, -11.6, -10.4, 2.75, 4.95, 0.17, [{ x: -11, y: 3.2, w: 0.86, h: 1.62, top: 'round', fill: null, jamb: SLAB, splay: 0.07, deep: 0.14, lights: 1, hood: false }]);
  k.box('#8d8068', -11.6, -10.4, 2.75, 4.95, 0, 0.045);
  k.box(SLAB, -11.43, -10.57, 4.18, 4.28, 0.04, 0.2);
  k.slab(SLAB, [[-11.7, 2.45], [-11.45, 2.25], [-10.55, 2.25], [-10.3, 2.45]], 0, 0.2);
  k.box(SLAB, -8.75, -7.05, 0.9, 3.55, 0, 0.14);
  k.box('#8d6e63', -8.4, -7.4, 0.95, 2.35, 0.14, 0.17);
  k.inscribe({ lines: ['ANNO · DOMINI · MDXXIII', 'STARB · DIE · ERBAR', 'FRAW · MARGRET', 'DES · CASPAR · STRAVBEN', 'BVRGER · ZV · WIENN', 'EELICHE · HAVSFRAW', 'DER · SELE · GOT', 'GNEDIG · SEY · AMEN'], x: -7.9, y: 1.81, z: 0.174, w: 0.86, h: 1.02, stone: '#7c5d53', over: 'cross' });
  k.box(SLAB, -8.46, -7.34, 2.35, 2.45, 0.14, 0.26);
  k.arc('#a49679', -7.9, 2.5, 0, 0.5, 0.14, 0.17, 0, Math.PI, 16);
  k.arc(SLAB, -7.9, 2.5, 0.5, 0.6, 0.14, 0.24, 0, Math.PI, 16);
  for (const x of [-8.6, -7.2]) k.column(SLAB, x, 0.24, 0.95, 3.4, 0.085, 'tuscan', 10);
  k.box(SLAB, -8.85, -6.95, 3.4, 3.6, 0, 0.42);
  k.at(-7.9, 0, 0, 0, () => k.pediment(SLAB, '#a49679', -0.95, 0.95, 3.6, 0.55, 0.3, 0.44, 0.1));
}
/** gabled tablet, baroque cartouche under a lead hood, red slab, dark aedicule */
function southSlabs(k: DomKit) {
  const [PALEST, LEAD, RED, BLACK] = ['#cfc6b2', '#4c5450', '#96796c', '#5f574a'];
  k.box(PALEST, 7.43, 8.19, 2.45, 3.62, 0, 0.1);
  k.box('#ded6c4', 7.52, 8.10, 2.55, 3.46, 0.1, 0.115);
  k.inscribe({ lines: ['D · O · M', 'HIC · IACET', 'IOANNES · CASPARVS', 'NEVBÖCK', 'IVR · VTR · DOCTOR', 'VIENNENSIS', 'QVI · OBIIT · ANNO', 'MDXCIV', 'XV · CAL · SEPT', 'R · I · P'], x: 7.81, y: 3.005, z: 0.117, w: 0.56, h: 0.89, stone: '#ded6c4' });
  k.box(PALEST, 7.38, 8.24, 3.62, 3.7, 0, 0.16);
  k.slab(PALEST, [[7.40, 3.7], [8.22, 3.7], [7.81, 3.92]], 0, 0.13);
  for (const s of [-1, 1]) k.bars(LEAD, [line([[7.81, 3.96], [7.81 + s * 0.52, 3.69]], 0.05, 0.22)], 0, 0, 0);
  k.slab(PALEST, [[7.49, 2.45], [7.60, 2.26], [7.81, 2.2], [8.02, 2.26], [8.13, 2.45]], 0, 0.1);
  const C = 8.7;
  const outline = (q: number): V2[] => {
    const half: V2[] = [[0, 2.24], [0.24, 2.28], [0.4, 2.42], [0.43, 2.62], [0.37, 2.76], [0.43, 2.9], [0.45, 3.3], [0.4, 3.48], [0.3, 3.62], [0.17, 3.7], [0.12, 3.86], [0, 3.92]];
    const p = [...half, ...half.slice(1, -1).reverse().map(([x, y]): V2 => [-x, y])];
    return p.map(([x, y]) => [C + x * q, 3.08 + (y - 3.08) * q]);
  };
  k.slab('#a39482', outline(1), 0, 0.12);
  const ring = (q: number) => line([...outline(q), outline(q)[0]], 0.055, 0.07);
  k.bars('#b3a48f', [ring(0.94), ring(0.72)], 0, 0, 0.11);
  k.arc(RED, C, 3.14, 0, 0.29, 0.1, 0.13, 0, TAU, 32);
  k.inscribe({ lines: ['STA · VIATOR', 'ET · LEGE', 'MARIA · ELISABETHA', 'NATA · WEISSIN', 'VIXIT · ANNOS · XLI', 'OBIIT · DIE · IV', 'MARTII · MDCCXIII'], x: C, y: 3.14, z: 0.132, w: 0.56, h: 0.56, stone: '#8d6e61', ink: 'rgba(222,186,104,.95)', shape: 'oval' });
  k.box('#b5a88f', C - 0.2, C + 0.2, 2.42, 2.66, 0.1, 0.14);
  k.inscribe({ lines: ['REQVIESCAT', 'IN · PACE'], x: C, y: 2.54, z: 0.142, w: 0.38, h: 0.22, stone: '#b5a88f' });
  k.bars(LEAD, [line([[C - 0.5, 3.4], [C - 0.42, 3.56], [C - 0.2, 3.74], [C - 0.13, 3.92], [C, 3.99], [C + 0.13, 3.92], [C + 0.2, 3.74], [C + 0.42, 3.56], [C + 0.5, 3.4]], 0.05, 0.24)], 0, 0, 0);
  for (const s of [-1, 1])
    for (const [x, y, r] of [[0.37, 3.36, 0.1], [0.36, 2.74, 0.09]])
      k.bars('#b3a48f', [line(Array.from({ length: 12 }, (_, i): V2 => { const a = i * 0.55; return [C + s * (x - Math.cos(a) * r * (1 - i * 0.06)), y + Math.sin(a) * r * (1 - i * 0.06)]; }), 0.045, 0.06)], 0, 0, 0.11);
  k.box(RED, 9.95, 10.72, 1.2, 2.86, 0, 0.12);
  k.inscribe({ lines: ['Hie ligt begraben', 'der ersam vnd weis', 'Hanns Rechperger', 'des Rats vnd Burger', 'zu Wienn · der gestorben', 'ist am Mitichen vor', 'Sannd Jorigen tag', 'Anno Domini', 'M · CCCC · LXXXXVIII', 'dem got genad'], x: 10.335, y: 2.02, z: 0.124, w: 0.63, h: 1.48, stone: '#8a6c60', over: 'arms' });
  k.box('#5d8478', 9.9, 10.77, 2.86, 2.93, 0, 0.22);
  // pilasters, entablature and a segment over the dark slab
  k.box(BLACK, 10.84, 12.12, 1.2, 3.42, 0, 0.1);
  k.inscribe({ lines: ['MEMENTO · MORI', 'SISTE · GRADVM', 'QVISQVIS · ES', 'HOC · SVB · LAPIDE', 'EXPECTAT', 'BEATAM · RESVRRECTIONEM', 'FRANCISCVS · ANTONIVS', 'KIRCHMAYR', 'CANONICVS · AD · S · STEPH', 'AETATIS · SVAE · LXVI', 'A · D · MDCCXXXIV', 'ORATE · PRO · EO'], x: 11.48, y: 2.275, z: 0.121, w: 0.72, h: 1.85, stone: '#4b463f', ink: 'rgba(216,190,128,.92)', over: 'skull' });
  for (const x of [10.97, 11.99]) {
    k.box(BLACK, x - 0.1, x + 0.1, 1.2, 3.3, 0.1, 0.2);
    k.box('#6d6455', x - 0.13, x + 0.13, 3.3, 3.42, 0, 0.24);
  }
  k.box('#8f8570', 10.76, 12.2, 3.42, 3.56, 0, 0.3);
  const seg = Array.from({ length: 13 }, (_, i): V2 => { const a = (i / 12) * Math.PI; return [11.48 - Math.cos(a) * 0.68, 3.56 + Math.sin(a) * 0.62]; });
  k.slab(BLACK, seg, 0, 0.1);
  k.box('#8f8570', 11.12, 11.84, 3.74, 3.82, 0.1, 0.14);
  k.bars(LEAD, [line(seg.map(([x, y]): V2 => [11.48 + (x - 11.48) * 1.08, 3.54 + (y - 3.56) * 1.08]), 0.07, 0.3)], 0, 0, 0);
}

/** double chapel at the outer end */
function chapel(k: DomKit, s: number) {
  const X = (v: number) => s * v;
  // it goes on for a bit behind the wall of the tower, which stands forward
  const [c, d] = [Math.min(X(13.2), X(21.4)), Math.max(X(13.2), X(21.4))];
  const upper: Glazed = { x: X(17.2), y: 15.3, w: 1.75, h: 5.1, top: 'gothic', lights: 3, pane: 'blue', head: 'upper', splay: 0.45 };
  k.pierced(PALE, c, d, 0.2, 21.4, -0.05, [{ x: X(17.2), y: 7.2, w: 3.3, h: 3.3, top: 'oval', splay: 0.35, deep: 0.6, hood: false }, upper]);
  k.at(X(17.55), 0, 0, 0, () => {
    k.plinth([[-3.8, 0], [3.8, 0]], 1.45, 0.16);
    k.masonry(-3.8, 3.8, 1.6, 4.6, -0.04, { course: 0.42 });
    k.mould(TRIM, [[-3.8, 0], [3.8, 0]], [[0, 13.1], [0.25, 13.25], [0.25, 13.4], [0, 13.7]]);
    k.leafCornice(7.6, 21.4, 0, 0.4);
    k.parapet(-3.8, 3.8, 21.6, 1.35, 0.12);
  });
  k.at(X(20.7), 0, 0, 0, () => buttress(k, 1.35, 1, { head: 20.6, pin: 29.4, saint: 8.6, blind: true }));
}

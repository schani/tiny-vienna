import * as THREE from 'three';
import { groundHeight } from '../terrain';
import { cell, type Motif } from './art';
import { FIR, Kit, rnd, rope, type V3 } from './kit';
import { HUTS, PEOPLE, TABLES, UMBRELLAS } from './sites';
import type { Kits } from './streets';
import { setShapes } from '../../render/detail';
import { CLOSE } from '../kit';

const FLOOR = 0.28;
const BULB = '#ffdc9a';

/** Things on shelves and on a counter against a lit back wall, more hanging over it; the front looks to +z. */
function counter(k: Kit, w: number, front: number, wood: string, light: string, goods: string[], fine: boolean) {
  const back = front - 0.75, of = (i: number) => goods[Math.floor(i) % goods.length];
  k.paint(light, 0.42).boards(true).quad([-w / 2, 1, back], [w / 2, 1, back], [w / 2, 2.1, back], [-w / 2, 2.1, back]);
  k.paint(wood, 0, 0.8).box(0, 0.94, front - 0.32, w, 0.07, 0.95);
  if (!fine) {
    for (const [y, h, z] of [[1.01, 0.18, front - 0.4], [1.45, 0.16, back + 0.08], [1.75, 0.16, back + 0.08]])
      for (let i = 0; i < 6; i++) k.paint(of(i + y * 9), 0.16).box(((i + 0.5) / 6 - 0.5) * w, y, z, w / 7, h, 0.12, true);
    return;
  }
  for (const y of [1.42, 1.72]) {
    k.paint(wood, 0.1, 0.9).box(0, y - 0.03, back + 0.09, w, 0.03, 0.18);
    const n = Math.round(w / 0.15);
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n - 0.5) * w, h = 0.13 + rnd(i, y) * 0.08;
      // jars and bottles in runs of a kind
      k.paint(of(i / 4 + y * 7), 0.22, 0.85 + 0.3 * rnd(i, 7)).turned(x, y, back + 0.09, i % 8 < 4 ? [[0.05, 0], [0.045, h], [0, h]] : [[0.036, 0], [0.036, h * 0.75], [0.012, h * 1.2]], 6);
    }
  }
  const n = Math.round(w / 0.42);
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) / n - 0.5) * (w - 0.1), z = front - 0.38, c = of(i);
    if (i % 3 === 0) {
      // a basket heaped with balls
      k.paint('#8a5f34', 0.08).turned(x, 1.01, z, [[0.12, 0], [0.17, 0.1], [0.15, 0.1]], 10);
      for (let q = 0; q < 6; q++) k.paint(q % 3 ? c : of(i + 1), 0.16).ball(x + Math.sin(q * 1.26) * 0.085 * +(q > 0), 1.13 + 0.05 * +(q === 0), z + Math.cos(q * 1.26) * 0.085 * +(q > 0), 0.055, 7, 4);
    } else if (i % 3 === 1) {
      for (let q = 0; q < 4; q++) k.paint(q % 2 ? c : '#efe4cf', 0.16).turned(x - 0.12 + q * 0.08, 1.01, z + (q % 2) * 0.09, [[0.03, 0], [0.036, 0.1], [0.028, 0.1], [0.026, 0.02]], 8);
    } else {
      k.paint(c, 0.16).box(x, 1.01, z, 0.26, 0.05, 0.2);
      k.box(x - 0.03, 1.06, z, 0.18, 0.06, 0.15);
      k.paint(of(i + 2), 0.16).box(x + 0.02, 1.12, z, 0.12, 0.05, 0.1);
    }
  }
  const m = Math.round(w / 0.17);
  for (let i = 0; i < m; i++) {
    const x = ((i + 0.5) / m - 0.5) * (w - 0.1), y = 1.98 - rnd(i, 8) * 0.1;
    k.paint('#5b4632').rod([x, 2.1, front - 0.24], [x, y, front - 0.24], 0.004);
    k.paint(of(i / 2), 0.2).ball(x, y - 0.045, front - 0.24, 0.05, 6, 4);
  }
}

/** Gabled hut of light wood, bulbs along the gable: Am Hof. */
function gableHut(fine: boolean): THREE.BufferGeometry {
  const k = new Kit(true), W = 2.8, D = 2.4, f = D / 2 - 0.1, wood = '#a0683a';
  k.paint(wood).boards().box(0, -0.5, 0, W - 0.1, 1.45, 2 * f);
  k.box(0, 0.9, -f + 0.4, W - 0.1, 1.4, 0.8);
  for (const s of [-1, 1]) k.paint(wood, 0, 0.85).box(s * (W / 2 - 0.12), 0.9, f - 0.75, 0.14, 1.4, 1.5);
  k.paint(wood, 0, 0.92).boards(true).box(0, 2.1, 0, W - 0.1, 0.25, 2 * f);
  const e = 2.25, r = 3.35, x = W / 2 + 0.02, z = D / 2 + 0.22;
  for (const s of [1, -1]) {
    const g: V3[] = [[-x, e, s * f], [x, e, s * f], [0, r - 0.05, s * f]];
    k.paint(wood, 0, 1.12).boards().tri(s > 0 ? g[0] : g[1], s > 0 ? g[1] : g[0], g[2]);
    const a: V3[] = [[s * x, e - 0.02, -f - 0.1], [s * x, e - 0.02, z], [0, r, z], [0, r, -f - 0.1]];
    const under = a.map(([p, y, q]): V3 => [p, y - 0.05, q]);
    k.paint('#75604a').boards();
    if (s > 0) k.quad(a[1], a[0], a[3], a[2]);
    else k.quad(a[0], a[1], a[2], a[3]);
    k.paint('#4d2f1a').boards();
    if (s > 0) k.quad(under[0], under[1], under[2], under[3]);
    else k.quad(under[1], under[0], under[3], under[2]);
    // verge board
    k.paint('#5b3820');
    const v: V3[] = [[s * x, e - 0.13, z + 0.01], [s * x, e + 0.03, z + 0.01], [0, r + 0.05, z + 0.01], [0, r - 0.11, z + 0.01]];
    if (s > 0) k.quad(v[0], v[1], v[2], v[3]);
    else k.quad(v[3], v[2], v[1], v[0]);
    for (let i = 0; i < 6; i++) {
      const t = (i + 0.4) / 6, [bx, by] = [s * x * (1 - t), e + (r - e) * t - 0.03];
      if (fine) k.paint('#2b2622').rod([bx, by, z], [bx, by, z + 0.05], 0.022);
      k.paint(BULB, 1).bulb(bx, by, z + 0.09, 0.055);
    }
  }
  if (fine) {
    k.fir(rope([-x + 0.1, e, z - 0.04], [x - 0.1, e, z - 0.04], 0.14, 6), 0.13);
    k.fir(Array.from({ length: 13 }, (_, i): V3 => [Math.sin(i * 0.5236) * 0.2, 2.72 + Math.cos(i * 0.5236) * 0.2, z - 0.02]), 0.09, 3);
    for (const s of [-1, 1]) k.paint('#b3201a').turned(s * 0.09, e - 0.2, z + 0.08, [[0.01, -0.07], [0.09, 0], [0.01, 0.07]], 8, 1, 1, 1, 0.5);
  } else k.paint(FIR[1]).rods(rope([-x + 0.1, e, z - 0.04], [x - 0.1, e, z - 0.04], 0.14, 3), 0.12);
  counter(k, W - 0.4, f, wood, '#ffbf6a', ['#b3261e', '#e6c15a', '#f1e8d6', '#5a7a3a', '#a65a2a'], fine);
  return k.build();
}

/** Brown hut with green trim, fir along the eaves: Freyung. */
function eaveHut(fine: boolean): THREE.BufferGeometry {
  const k = new Kit(true), W = 3, D = 2.4, f = D / 2 - 0.1, wood = '#8a5730', green = '#27452f';
  k.paint(wood).boards().box(0, -0.5, 0, W - 0.08, 1.45, 2 * f);
  k.box(0, 0.9, -f + 0.4, W - 0.08, 1.4, 0.8);
  k.paint(green).box(0, 0.86, f, W - 0.04, 0.1, 0.12);
  for (const s of [-1, 1]) k.paint(green).box(s * (W / 2 - 0.1), 0.9, f - 0.7, 0.12, 1.4, 1.4);
  k.paint(green, 0, 0.8).boards(true).box(0, 2.1, 0, W - 0.08, 0.3, 2 * f);
  const z = D / 2 + 0.35, x = W / 2;
  k.paint('#5a564b').boards();
  k.quad([-x, 2.36, z], [x, 2.36, z], [x, 2.95, 0], [-x, 2.95, 0]);
  k.quad([x, 2.36, -z + 0.25], [-x, 2.36, -z + 0.25], [-x, 2.95, 0], [x, 2.95, 0]);
  k.paint('#3a2b1c').boards().quad([x, 2.31, z], [-x, 2.31, z], [-x, 2.6, 0], [x, 2.6, 0]);
  k.paint(wood, 0, 0.7).box(0, 2.29, z, W, 0.1, 0.03);
  for (const s of [-1, 1]) {
    const g: V3[] = [[s * x * 0.98, 2.36, s * z * 0.9], [s * x * 0.98, 2.36, -s * z * 0.9], [s * x * 0.98, 2.94, 0]];
    k.paint(wood, 0, 0.9).boards().tri(g[0], g[1], g[2]);
  }
  if (fine) k.fir(rope([-x, 2.4, z + 0.03], [x, 2.4, z + 0.03], 0, 2), 0.18, 1);
  else k.paint(FIR[1]).rods([[-x, 2.4, z + 0.03], [x, 2.4, z + 0.03]], 0.16);
  for (let i = 0; i < 9; i++) {
    const u = ((i + 0.5) / 9 - 0.5) * W;
    k.paint(BULB, 1).bulb(u, 2.27 + 0.03 * (i % 2), z + 0.17, 0.05);
    if (fine && i % 3 === 1) k.paint('#b3201a', 0.05).ball(u + 0.17, 2.4, z + 0.19, 0.055, 8, 5);
  }
  counter(k, W - 0.35, f, wood, '#ffcf85', ['#e8d9b8', '#a3271f', '#d8a640', '#3f6b45', '#8a5a34'], fine);
  return k.build();
}

/** Dark hut with a round-arched front, fir and glowing rings on the roof: Stephansplatz. */
function archHut(fine: boolean): THREE.BufferGeometry {
  const k = new Kit(true), W = 2.9, D = 2.4, f = D / 2 - 0.12, body = '#4b4139', R = W / 2 - 0.22;
  k.paint(body).boards().box(0, -0.5, 0, W, 1.45, 2 * f);
  k.box(0, 0.9, -f + 0.4, W, 1.65, 0.8);
  for (const s of [-1, 1]) k.box(s * (W / 2 - 0.05), 0.9, f - 0.7, 0.1, 1.65, 1.4);
  const n = fine ? 24 : 10, H = 2.55, y = 1.2;
  const arc = (i: number): V3 => [-Math.cos((i / n) * Math.PI) * R, y + Math.sin((i / n) * Math.PI) * 1.05, f];
  k.quad([-W / 2, 0.9, f], [-R, 0.9, f], [-R, H, f], [-W / 2, H, f]);
  k.quad([R, 0.9, f], [W / 2, 0.9, f], [W / 2, H, f], [R, H, f]);
  for (let i = 0; i < n; i++) {
    const a = arc(i), b = arc(i + 1);
    k.paint(body, 0, 1.15).boards().quad(a, b, [b[0], H, f], [a[0], H, f]);
    k.paint('#ffd89a', 0.5).quad([a[0], a[1], f - 0.16], [b[0], b[1], f - 0.16], b, a);
  }
  if (fine) k.paint('#2a2420').rods(Array.from({ length: n + 1 }, (_, i) => arc(i)), 0.03);
  k.paint('#332c27').box(0, H, 0.18, W + 0.06, 0.16, D + 0.5);
  const z = D / 2 + 0.44;
  if (fine) k.fir([[-W / 2, H + 0.1, z], [W / 2, H + 0.1, z]], 0.15, 2);
  else k.paint(FIR[1]).rods([[-W / 2, H + 0.1, z], [W / 2, H + 0.1, z]], 0.14);
  for (let i = 0; i < 10; i++) k.paint(BULB, 1).bulb(((i + 0.5) / 10 - 0.5) * W, H + 0.08 + rnd(i, 2) * 0.1, z + 0.14, 0.045);
  counter(k, W - 0.4, f, body, '#ffb98a', ['#c23a34', '#e9dfcf', '#d99a2e', '#7d4a86', '#5e8f86'], fine);
  return k.build();
}

const COATS = ['#2b3038', '#3c4654', '#5a2323', '#1f2a3d', '#6d5a45', '#8a7a64', '#39452f', '#7a1f28', '#22262b', '#b9ad9a', '#2f5168', '#4a3a52'];
const HATS = ['#8c2b2b', '#d9d2c4', '#2b3038', '#55606e', '#c08a3a', '#3f5a48'];

const TROUSERS = ['#23262e', '#30394a', '#3b332c', '#2f3f5c'];
const HAIR = ['#4a3322', '#2a211c', '#8a6a44', '#8f8a84', '#6b3f26'];

/** Someone standing at a hut in a winter coat, by turns with a mug. */
function person(i: number): THREE.BufferGeometry {
  const k = new Kit(true);
  const coat = COATS[Math.floor(rnd(i, 1) * COATS.length)], long = rnd(i, 5) > 0.55;
  for (const q of [-1, 1]) {
    k.paint(TROUSERS[i % 4]).turned(q * 0.09, 0.05, 0, [[0.055, 0], [0.065, 0.4], [0.09, 0.85]], 8);
    k.paint('#1f1c1a').turned(q * 0.1, 0, 0.045, [[0.055, 0], [0.058, 0.05], [0.03, 0.1], [0, 0.1]], 8, 1, 1, 1, 2);
  }
  k.paint(coat);
  k.turned(0, 0, 0, [long ? [0.24, 0.5] : [0.2, 0.76], long ? [0.21, 0.85] : [0.2, 0.85], [0.185, 1.05], [0.215, 1.28], [0.2, 1.4], [0.12, 1.47], [0.06, 1.49]], 12, 1, 1, 1, 0.68);
  // one hand to the mug or both in the pockets
  const mug = i % 2 === 1;
  for (const q of [-1, 1]) {
    const up = mug && q > 0;
    const hand: V3 = up ? [0.1, 1.17, 0.27] : [q * 0.2, 0.9, 0.12];
    k.paint(coat, 0, 0.92).rods([[q * 0.185, 1.38, 0], [q * 0.25, 1.24, -0.02], [q * 0.27, 1.1, 0], hand], 0.055);
    if (!up) continue;
    k.paint('#d8a98a').ball(...hand, 0.042, 8, 5);
    k.paint(['#a3271f', '#2f5168', '#e8dfc9'][i % 3]).turned(0.07, 1.14, 0.31, [[0.034, 0], [0.036, 0.09], [0.028, 0.09], [0.026, 0.03]], 8);
  }
  const skin = ['#d8a98a', '#e0b699', '#c08d6c', '#d8a98a', '#8a5c42'][Math.floor(rnd(i, 3) * 5)];
  k.paint(rnd(i, 7) > 0.4 ? HATS[(i * 5) % HATS.length] : coat, 0, 0.9).turned(0, 1.42, 0.005, [[0.09, 0], [0.1, 0.05], [0.07, 0.1]], 10);
  k.paint(skin).turned(0, 1.62, 0.015, [[0, -0.13], [0.055, -0.11], [0.08, -0.04], [0.088, 0.03], [0.075, 0.09], [0, 0.13]], 12, 1, 1, 0.95, 1.1);
  k.ball(0, 1.605, 0.112, 0.014, 6, 4);
  const hat = rnd(i, 4) > 0.45;
  if (hat) {
    k.paint(HATS[i % HATS.length]).turned(0, 1.645, 0, [[0.1, 0], [0.104, 0.04], [0.092, 0.09], [0.055, 0.135], [0, 0.15]], 12, 1, 1, 0.97, 1.1);
    if (i % 3 === 0) k.ball(0, 1.81, 0, 0.032, 8, 5);
  }
  const hair = HAIR[Math.floor(rnd(i, 9) * 5)];
  if (!hat) k.paint(hair).turned(0, 1.655, -0.012, [[0.1, -0.02], [0.1, 0.04], [0.08, 0.095], [0, 0.125]], 12, 1, 1, 0.97, 1.08);
  k.paint(hair).turned(0, 1.5, -0.04, i % 3 ? [[0.05, 0.06], [0.085, 0.1], [0.095, 0.17]] : [[0.1, -0.02], [0.1, 0.06], [0.1, 0.17]], 10, 1, 1, 0.97, 0.85);
  return k.build();
}

function personFromAfar(i: number): THREE.BufferGeometry {
  const k = new Kit(true);
  k.paint(TROUSERS[i % 4]).turned(0, 0, 0, [[0.13, 0], [0.16, 0.8]], 5, 1, 1, 1, 0.6);
  k.paint(COATS[Math.floor(rnd(i, 1) * COATS.length)]).turned(0, 0, 0, [[0.24, 0.7], [0.27, 1.3], [0.08, 1.48]], 6, 1, 1, 1, 0.68);
  k.paint(rnd(i, 4) > 0.45 ? HATS[i % HATS.length] : HAIR[Math.floor(rnd(i, 9) * 5)]).ball(0, 1.63, 0, 0.12, 5, 3);
  return k.build();
}

/** Table to stand at, a barrel or a post with a round top. */
function table(barrel: boolean, fine: boolean): THREE.BufferGeometry {
  const s = new Kit(true), n = fine ? 16 : 6;
  if (barrel) {
    s.paint('#7a5230').boards().turned(0, 0, 0, [[0.27, 0], [0.33, 0.22], [0.355, 0.5], [0.33, 0.8], [0.28, 1.02]], n);
    for (const [y, r] of [[0.1, 0.302], [0.28, 0.342], [0.74, 0.34], [0.92, 0.306]]) s.paint('#4a4642').turned(0, y, 0, [[r, 0], [r, 0.05]], n);
  } else s.paint('#4a4038').turned(0, 0, 0, [[0.24, 0], [0.24, 0.02], [0.04, 0.05], [0.04, 1.04]], n);
  s.paint(barrel ? '#8d6238' : '#a97c4e').boards().turned(0, 1.02, 0, [[0.36, 0], [0.4, 0.01], [0.4, 0.045], [0, 0.045]], n);
  for (let k = 0; fine && k < 3; k++) s.paint(['#e8dfc9', '#a3271f', '#2f5168'][k]).turned(Math.sin(k * 2.1) * 0.22, 1.065, Math.cos(k * 2.1) * 0.22, [[0.034, 0], [0.037, 0.09], [0.029, 0.09], [0.027, 0.03]], 8);
  return s.build();
}

/** Parasol folded for the winter. */
function furled(cloth: string, fine: boolean): THREE.BufferGeometry {
  const s = new Kit(true), n = fine ? 12 : 5;
  s.paint('#3a3a3a').turned(0, 0, 0, [[0.3, 0], [0.3, 0.05], [0.05, 0.09]], n);
  s.paint('#8a6a46').rod([0, 0, 0], [0, 1.4, 0], 0.036);
  s.paint(cloth).turned(0, 1.1, 0, [[0.05, 0.02], [0.2, 0], [0.22, 0.25], [0.16, 0.7], [0.12, 0.76], [0.15, 0.9], [0.1, 1.6], [0.03, 2.02], [0, 2.05]], n);
  // folds of the cloth
  for (let k = 0; fine && k < 8; k++) {
    const a = k * 0.785, f = (r: number, y: number): V3 => [Math.sin(a) * r, y, Math.cos(a) * r];
    s.rods([f(0.2, 1.1), f(0.215, 1.35), f(0.15, 1.8), f(0.115, 1.86), f(0.145, 2), f(0.09, 2.7), f(0.03, 3.1)], 0.02);
  }
  return s.build();
}

/** Fir with bulbs and a star. */
function tree(k: Kits, x: number, y: number, z: number, h: number, r: number) {
  const s = k.solid.at(x, y, z, 0.3);
  s.paint('#4a3424').box(0, -0.4, 0, 0.3, 1.6, 0.3);
  s.paint('#16291b').turned(0, 0, 0, [[r * 0.5, 0.75], [r * 0.3, h * 0.5], [0.02, h - 0.1]], 10);
  // drooping boughs, each a spine with twigs to both sides
  const boughs = Math.round(h * 16);
  for (let i = 0; i < boughs; i++) {
    const t = Math.sqrt((i + 0.5) / boughs), a = i * 2.39996 + 1, y0 = h - 0.15 - (h - 0.85) * t, l = r * (t * (0.86 + 0.24 * rnd(i, 2)) + 0.05);
    const [c, n] = [Math.cos(a), Math.sin(a)];
    const at = (q: number, side: number, drop = 0): V3 => [n * l * q + c * side, y0 - l * (0.1 + 0.32 * q * q) - drop, c * l * q - n * side];
    const twigs = 3 + Math.round(l * 2.2);
    for (let q = 0; q < twigs; q++) {
      const u = 0.3 + (0.62 * q) / twigs, w = l * 0.36 * (1.15 - u);
      s.paint(FIR[(i + q) % 3], 0, 0.8 + 0.6 * rnd(i, q));
      for (const e of [-1, 1]) {
        const tri: V3[] = [at(u - 0.05, 0), at(u + 0.12, 0), at(u + 0.2, e * w, 0.05 * l)];
        const up: V3[] = tri.map(() => [n * 0.5 + c * e * 0.4, 0.8, c * 0.5 - n * e * 0.4]);
        s.tri(tri[0], tri[1], tri[2], undefined, undefined, undefined, up);
        s.tri(tri[1], tri[0], tri[2], undefined, undefined, undefined, up);
      }
    }
    const tip: V3[] = [at(0.85, -0.05 * l), at(0.85, 0.05 * l), at(1.05, 0)];
    s.tri(tip[1], tip[0], tip[2]);
    s.tri(tip[0], tip[1], tip[2]);
  }
  const n = Math.round(h * 18);
  for (let i = 0; i < n; i++) {
    const t = Math.sqrt((i + 0.5) / n), a = i * 2.39996;
    s.paint(BULB, 1).bulb(Math.sin(a) * (r * t * 0.93 + 0.1), h - (h - 0.8) * t - r * t * 0.22, Math.cos(a) * (r * t * 0.93 + 0.1), 0.055);
  }
  k.motifs.at(x, y, z, 0.3).paint('#ffe6a8');
  for (const q of [0, Math.PI / 2]) {
    k.motifs.at(x, y, z, 0.3 + q);
    k.motifs.quad([-0.45, h - 0.15, 0], [0.45, h - 0.15, 0], [0.45, h + 0.75, 0], [-0.45, h + 0.75, 0], ...cell('star'));
  }
  k.lights.push({ x, y: y + h * 0.4, z, color: BULB, power: 0.9, reach: h + 6 });
}

/** Board on two posts over a way in; the text reads from +z. */
function gate(k: Kits, m: Motif, x: number, z: number, yaw: number, w: number, h: number, arch: boolean) {
  const y = FLOOR + groundHeight(x, z);
  const s = k.solid.at(x, y, z, yaw);
  for (const q of [-1, 1]) {
    s.paint('#6b4426').box(q * (w / 2 + 0.1), -0.4, 0, 0.24, 3.9 + h, 0.24);
    s.fir([[q * (w / 2 + 0.1), 0.2, 0.05], [q * (w / 2 + 0.1), 3.3 + h, 0.05]], 0.24, q + 2);
  }
  if (arch) s.paint('#5a3a20').box(0, 3.15, -0.09, w, h, 0.12);
  const top: V3[] = Array.from({ length: 17 }, (_, i) => [((i / 16) * 2 - 1) * (w / 2 + 0.1), 3.2 + h + Math.sin((i / 16) * Math.PI) * (arch ? 1.1 : 0.22), 0]);
  s.fir(top, 0.2, 7);
  top.forEach(([a, b]) => s.paint(BULB, 1).bulb(a, b + 0.03, 0.2, 0.055));
  k.motifs.at(x, y, z, yaw).paint('#ffd9a0', 0, 0.3);
  k.motifs.quad([-w / 2, 3.15, 0.02], [w / 2, 3.15, 0.02], [w / 2, 3.15 + h, 0.02], [-w / 2, 3.15 + h, 0.02], ...cell(m));
  if (arch) for (const q of [-0.9, 0, 0.9]) k.motifs.paint('#ffe6a8').quad([q - 0.35, 3.2 + h, 0.05], [q + 0.35, 3.2 + h, 0.05], [q + 0.35, 3.9 + h, 0.05], [q - 0.35, 3.9 + h, 0.05], ...cell('star'));
  k.lights.push({ x: x + Math.sin(yaw), y: y + 3.4, z: z + Math.cos(yaw), color: BULB, power: 0.6, reach: 9 });
}

export function buildMarkets(kits: Kits, material: THREE.Material): THREE.InstancedMesh[] {
  const { solid, motifs, strings, lights } = kits;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), tone = new THREE.Color();
  const place = (name: string, hut: (fine: boolean) => THREE.BufferGeometry, width: number, list: number[][], power: number) => {
    const mesh = new THREE.InstancedMesh(hut(true), material, list.length);
    setShapes(mesh, mesh.geometry, hut(false), CLOSE);
    mesh.name = `christmas-huts-${name}`;
    mesh.castShadow = mesh.receiveShadow = true;
    list.forEach(([x, z, yaw, w, d], i) => {
      const y = FLOOR + groundHeight(x, z), high = 0.96 + rnd(i, 9) * 0.08;
      mesh.setMatrixAt(i, m.compose(new THREE.Vector3(x, y, z), q.setFromAxisAngle(up, yaw), new THREE.Vector3(w / width, d > 3 ? 1.35 : high, d / 2.4)));
      mesh.setColorAt(i, tone.setHSL(0.09, 0.12, 0.86 + rnd(i, 6) * 0.14));
      const f = d / 2 + 0.5;
      lights.push({ x: x + Math.sin(yaw) * f, y: y + 1.9, z: z + Math.cos(yaw) * f, color: '#ffc27a', power, reach: 7 });
    });
    return mesh;
  };
  const huts = [
    place('hof', gableHut, 2.8, [...HUTS.hof, ...HUTS.bar], 0.4),
    place('freyung', eaveHut, 3, [...HUTS.freyung, ...HUTS.farmers], 0.4),
    place('stephansplatz', archHut, 2.9, HUTS.stephansplatz, 0.4),
  ];

  HUTS.stephansplatz.forEach(([x, z, yaw, w], i) => {
    if (i % 5 === 4) return;
    motifs.at(x, FLOOR + groundHeight(x, z), z, yaw).paint('#ffdf9e', 0, 0.75);
    const h = 1.35 + rnd(i) * 0.35, s = i % 2 ? 1 : -1;
    motifs.quad([(-s * w) / 2, 2.72, 1.3], [(s * w) / 2, 2.72, 1.3], [(s * w) / 2, 2.72 + h, 1.3], [(-s * w) / 2, 2.72 + h, 1.3], ...cell('rings'));
  });

  // nativity along the backs of the first row on the Freyung
  const row = HUTS.freyung.slice(0, 16);
  row.forEach(([x, z, yaw, w, d], i) => {
    const [u0, v0, u1, v1] = cell(i < 8 ? 'nativityRight' : 'nativityLeft');
    const a = u1 + ((u0 - u1) * (i % 8)) / 8, b = u1 + ((u0 - u1) * ((i % 8) + 1)) / 8;
    motifs.at(x, FLOOR + groundHeight(x, z), z, yaw + Math.PI).paint('#ffd9a8', 0, 0.16);
    motifs.quad([-w / 2 - 0.08, 0.2, d / 2 + 0.05], [w / 2 + 0.08, 0.2, d / 2 + 0.05], [w / 2 + 0.08, 2.3, d / 2 + 0.05], [-w / 2 - 0.08, 2.3, d / 2 + 0.05], b, v0, a, v1);
  });
  const punch = HUTS.freyung.find((h) => h[3] > 5)!;
  motifs.at(punch[0], FLOOR + groundHeight(punch[0], punch[1]), punch[1], punch[2]).paint('#ffe2b0', 0, 0.4);
  motifs.quad([-1.8, 3.5, 1.6], [1.8, 3.5, 1.6], [1.8, 4.4, 1.6], [-1.8, 4.4, 1.6], ...cell('punch'));

  tree(kits, 177.5, 0.3 + groundHeight(177.5, -236.5), -236.5, 12, 2.9);
  tree(kits, -303, 0.3 + groundHeight(-303, -634.3), -634.3, 9, 2);
  const [bx, bz] = HUTS.bar[0];
  tree(kits, bx, 4.3 + groundHeight(bx, bz), bz, 4.5, 1.2);

  // Am Hof: mast with a star, strings of bulbs to the huts around
  const mx = -168.5, mz = -537.2, my = FLOOR + groundHeight(mx, mz);
  solid.at(mx, my, mz).paint('#5a3a20').turned(0, -0.4, 0, [[0.15, 0], [0.1, 10.4], [0, 10.4]], 12);
  for (const a of [0, Math.PI / 2]) {
    motifs.at(mx, my, mz, a + 0.6).paint('#ffe6a8');
    motifs.quad([-0.7, 9.7, 0], [0.7, 9.7, 0], [0.7, 11.1, 0], [-0.7, 11.1, 0], ...cell('star'));
  }
  strings.at(0, 0, 0).paint(BULB);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.2;
    const line = rope([mx, my + 9.8, mz], [mx + Math.sin(a) * 13, my + 3.6, mz + Math.cos(a) * 13], 1, 8);
    for (let j = 1; j <= 8; j++) strings.quad([line[j - 1][0], line[j - 1][1] - 0.22, line[j - 1][2]], [line[j][0], line[j][1] - 0.22, line[j][2]], line[j], line[j - 1], (j - 1) * 0.42, -0.068, j * 0.42, 0);
  }
  lights.push({ x: mx, y: my + 6, z: mz, color: BULB, power: 0.9, reach: 16 });

  gate(kits, 'hof', -192, -533.6, -0.75, 5, 0.95, true);
  gate(kits, 'freyung', -381.5, -634.8, -1.45, 4.2, 1.3, false);
  gate(kits, 'freyung', -304.6, -629.8, 1.35, 4.2, 1.3, false);

  const crowd = (name: string, near: THREE.BufferGeometry, far: THREE.BufferGeometry, list: number[][]) => {
    const mesh = new THREE.InstancedMesh(near, material, list.length);
    setShapes(mesh, near, far, CLOSE);
    mesh.name = `christmas-${name}`;
    mesh.castShadow = mesh.receiveShadow = true;
    list.forEach(([x, z, yaw = x, s = 1], i) => mesh.setMatrixAt(i, m.compose(new THREE.Vector3(x, FLOOR + groundHeight(x, z), z), q.setFromAxisAngle(up, yaw), new THREE.Vector3(s, s, s))));
    return mesh;
  };
  const pick = (list: number[][], test: (e: number[], i: number) => boolean) => list.filter(test);
  const atHof = ([x, z]: number[]) => HUTS.hof.some((h) => Math.hypot(h[0] - x, h[1] - z) < 6);
  const barrels = pick(TABLES, (_, i) => i % 3 === 0), stands = pick(TABLES, (_, i) => i % 3 > 0);
  const LOOKS = 14;
  return [
    ...huts,
    crowd('barrels', table(true, true), table(true, false), barrels),
    crowd('tables', table(false, true), table(false, false), stands),
    crowd('umbrellas-hof', furled('#5b2f26', true), furled('#5b2f26', false), pick(UMBRELLAS, atHof)),
    crowd('umbrellas', furled('#1f5a3c', true), furled('#1f5a3c', false), pick(UMBRELLAS, (e) => !atHof(e))),
    ...Array.from({ length: LOOKS }, (_, k) =>
      crowd(`people-${k}`, person(k), personFromAfar(k), pick(PEOPLE, (_, i) => i % LOOKS === k).map(([x, z, yaw], i) => [x, z, yaw, 0.94 + rnd(i, k) * 0.14]))
    ),
  ];
}

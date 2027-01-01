import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { carve, cartouche } from '../../heroes/hofburgOrnament';
import { husks, leaf, swag } from '../../heroes/palaceKit';
import { rosette } from '../../heroes/ringOrnament';
import { rustic } from '../palais-lieben-auspitz/members';
import { CORNERS, GOLD, IRON, MARBLE } from './iron';
import { DECK, ENDS, high, low, NC, NF, PAVED, SC, SF, side, STAIR, UNDER } from './plan';
import { ornate } from './rail';
import { Track } from './iron';

/** Limestone at the ends of the bridge: portals in the lower street, parapets above them, stairs, and the feet of the houses that the hill hid. */

const STONE: Mat = '#cbbfa8';
const TONES: Mat[] = ['#cdc1ab', '#c4b69d', '#d2c8b5', '#bfae93', '#c9bca3'];
const CARVED: Mat = '#b7a88e';
const HOUSE: Mat = '#cfcabb';
const PLASTER: Mat = 'plaster#d6cfbd';

const hash = (a: number, b: number) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
/** slabs of uneven tone with fine joints; openings are left out */
function slabs(p: Part, x0: number, x1: number, y0: number, y1: number, wins: Win[], seed: number) {
  const n = Math.round((y1 - y0) / 0.4);
  for (let i = 0; i < n; i++) {
    const [a, b] = [y0 + ((y1 - y0) * i) / n + 0.005, y0 + ((y1 - y0) * (i + 1)) / n - 0.005];
    let free: Pt2[] = [[x0, x1]];
    for (const w of wins) if (w.lo < b && w.hi > a) free = free.flatMap(([l, r]): Pt2[] => ([[l, Math.min(r, w.x - w.w / 2)], [Math.max(l, w.x + w.w / 2), r]] as Pt2[]).filter(([u, v]) => v - u > 0.04));
    for (const [l, r] of free) {
      const k = Math.max(1, Math.round((r - l) / 0.85));
      const cut = Array.from({ length: k + 1 }, (_, j) => l + ((r - l) * (j + (j > 0 && j < k ? (hash(i + seed, j) - 0.5) * 0.5 : 0))) / k);
      for (let j = 0; j < k; j++) p.box(TONES[Math.floor(hash(i * 7 + seed, j + 3) * 5)], cut[j] + 0.004, cut[j + 1] - 0.004, a, b, 0, 0.014);
    }
  }
}

/** line in capitals of two sizes, small letters standing for the lower ones; squeezed to `fit` where it is longer */
function inscribe(p: Part, m: Mat, line: string, x: number, y: number, h: number, z: number, fit: number) {
  const q = new Part();
  let at = 0;
  for (const ch of line) {
    const k = ch === ch.toUpperCase() ? h : h * 0.68;
    if (ch === ' ') { at += h * 0.42; continue; }
    if (ch === '.' || ch === '-') {
      const w = ch === '.' ? 0.14 : 0.34;
      q.flat(m, at, at + w * h, ch === '.' ? 0 : h * 0.3, ch === '.' ? w * h : h * 0.4, 0);
      at += (w + 0.12) * h;
      continue;
    }
    const g = new Part();
    const [base, mark] = ({ ä: ['A', 2], ü: ['U', 2], ó: ['O', 1] } as Record<string, [string, number]>)[ch] ?? [ch.toUpperCase(), 0];
    g.text(m, base, 0, 0, k, 0, 0, 6.4, true);
    let [l, r] = [1, -1];
    for (let i = 0; i < g.pos.length; i += 3) [l, r] = [Math.min(l, g.pos[i]), Math.max(r, g.pos[i])];
    for (let i = 0; i < mark; i++) { const u = (l + r) / 2 + (mark > 1 ? (i - 0.5) * k * 0.34 : 0); g.flat(m, u - k * 0.07, u + k * 0.07, k * 1.1, k * 1.24, 0); }
    q.add(g, at - l, 0, 0);
    at += r - l + h * 0.13;
  }
  const s = Math.min(1, fit / at);
  for (let i = 0; i < q.tint.length; i++) {
    const [a, b, c] = [0, 3, 6].map((k): V3 => [x + (q.pos[i * 9 + k] - at / 2) * s, y + q.pos[i * 9 + k + 1], z]);
    p.tri(m, a, b, c);
    p.like(q, i);
  }
}

type Kind = 'stairs' | 'plaque' | 'plain';
/** portal w wide with the arms of the city; `kind` tells what fills it */
function portal(p: Part, w: number, floor: number, kind: Kind, seed: number, m = 1.2) {
  const [hw, top] = [0.56, UNDER + 0.05];
  const [head, sill] = [floor + 2.5, floor + 3.2];
  const door: Win = { x: m, w: hw * 2, lo: floor, hi: head };
  const light: Win = { x: m, w: hw * 2, lo: sill, hi: sill + 1.12 };
  const open = kind === 'stairs';
  p.wall(STONE, 0, w, floor - 0.3, sill - 0.3, open ? [door] : [], 0, 0.42);
  p.wall(STONE, 0, w, sill - 0.3, top, open ? [light] : [], 0, 0.42);
  for (const x of [0, w]) p.box(STONE, x - 0.02, x + 0.02, floor - 0.3, top + 0.4, -0.7, 0, true);
  p.box(STONE, 0, w, top, top + 0.3, -0.7, 0);
  slabs(p, 0, w, floor + 0.38, top - 0.45, [{ ...door, x: m, w: hw * 2 + 0.42, hi: sill + 1.75 }], seed);
  // plinth, corner roll towards the house, cornice
  p.box(STONE, 0, m - hw - 0.2, floor - 0.3, floor + 0.38, 0, 0.05);
  p.box(STONE, m + hw + 0.2, w, floor - 0.3, floor + 0.38, 0, 0.05);
  p.lathe(STONE, [[0.06, floor], [0.06, top - 0.5]], w - 0.03, 0.0, 10, -Math.PI / 2, Math.PI / 2);
  [[0.05, -0.45, -0.4], [0.1, -0.4, -0.32], [0.16, -0.32, -0.22], [0.12, -0.22, -0.16]].forEach(([d, a, b]) => p.box(STONE, 0, w, top + a, top + b, 0, d));
  // jambs, stepped back, and the depressed arch over the upper opening
  for (const s of [-1, 1]) {
    const e = (u: number) => m + s * u;
    const bar = (u: number, v: number, a: number, b: number, d: number, k = STONE) => p.box(k, Math.min(e(u), e(v)), Math.max(e(u), e(v)), a, b, 0, d);
    bar(hw, hw + 0.13, floor + 0.38, sill + 1.12, 0.05);
    bar(hw + 0.13, hw + 0.2, floor + 0.38, sill + 1.5, 0.085, CARVED);
    bar(hw + 0.2, hw + 0.28, sill + 0.4, sill + 1.7, 0.03);
  }
  const arch = (r: number, up: number): Pt2[] => Array.from({ length: 13 }, (_, i): Pt2 => { const a = (i / 12) * Math.PI; return [m + Math.cos(a) * r, light.hi - 0.34 + Math.sin(a) * up]; });
  const [inner, outer] = [arch(hw, 0.34), arch(hw + 0.2, 0.62)];
  for (let i = 0; i < 12; i++) {
    p.quad(CARVED, [...inner[i], 0.07], [...outer[i], 0.07], [...outer[i + 1], 0.07], [...inner[i + 1], 0.07]);
    p.quad(CARVED, [...outer[i], 0.07], [...outer[i], 0], [...outer[i + 1], 0], [...outer[i + 1], 0.07]);
    p.quad(STONE, [...inner[i + 1], 0.07], [...inner[i + 1], -0.3], [...inner[i], -0.3], [...inner[i], 0.07], 0.85);
    // spandrel between the arch and the straight head behind it
    p.quad(STONE, [inner[i][0], inner[i][1], 0.005], [inner[i][0], light.hi + 0.02, 0.005], [inner[i + 1][0], light.hi + 0.02, 0.005], [inner[i + 1][0], inner[i + 1][1], 0.005]);
  }
  p.box(STONE, m - hw - 0.3, m + hw + 0.3, sill + 1.66, sill + 1.74, 0, 0.11);
  // lintel with drops, sill above it
  p.box(STONE, m - hw - 0.2, m + hw + 0.2, head, sill - 0.12, -0.1, 0.1, true);
  p.box(CARVED, m - hw - 0.14, m + hw + 0.14, head + 0.1, sill - 0.18, 0.1, 0.13);
  p.box(STONE, m - hw - 0.24, m + hw + 0.24, sill - 0.12, sill, -0.3, 0.16, true);
  for (let i = 0; i < 9; i++) p.lathe(CARVED, [[0, head - 0.1], [0.03, head - 0.085], [0.045, head - 0.04], [0.045, head + 0.02]], m + (i - 4) * 0.125, 0.06, 9);
  if (open) p.text('#8d7f68', 'AUFGANG', m, head + 0.2, 0.26, 0.13, 0.018, 6.6, true);
  // arms: shield between scrolls, mural crown, garlands of fruit falling to both sides
  const y = sill + 1.72;
  carve(p, CARVED, cartouche(m, y, 0.1, 0.72, 0.78), 1);
  p.prism(CARVED, [[m - 0.15, y + 0.17], [m - 0.16, y - 0.05], [m, y - 0.22], [m + 0.16, y - 0.05], [m + 0.15, y + 0.17]], 0.2, 0.3);
  p.box(STONE, m - 0.03, m + 0.03, y - 0.13, y + 0.16, 0.3, 0.325);
  p.box(STONE, m - 0.13, m + 0.13, y + 0.01, y + 0.07, 0.3, 0.325);
  const crown = (r: number, a: number, b: number, k: number) => {
    p.lathe(CARVED, [[r * 0.86, a], [r, a + 0.02], [r * 0.9, a + 0.05], [r * 0.9, b - 0.08], [r, b - 0.06], [r, b], [0, b]], m, 0.12, 14);
    for (let i = 0; i < k; i++) { const t = ((i + 0.5) / k - 0.5) * Math.PI; const q = new Part(); q.box(CARVED, -0.03, 0.03, 0, 0.055, -0.03, 0.01, true); p.add(q, m + Math.sin(t) * r, b, 0.12 + Math.cos(t) * r, t); }
  };
  crown(0.25, y + 0.42, y + 0.62, 7);
  crown(0.15, y + 0.62, y + 0.82, 5);
  p.lathe(CARVED, [[0.09, y + 0.82], [0.1, y + 0.9], [0.05, y + 0.97], [0, y + 0.98]], m, 0.12, 10);
  for (const s of [-1, 1]) {
    swag(p, CARVED, m + s * 0.3, m + s * 0.72, y - 0.02, 0.09, 0.12, 0.1, 3);
    husks(p, CARVED, m + s * 0.24, y - 0.16, 0.18, 0.5, 0.15);
    husks(p, CARVED, m + s * 0.72, y - 0.08, 0.1, 0.62, 0.14);
    for (let i = 0; i < 5; i++) p.ball(CARVED, [m + s * (0.7 + 0.05 * (i % 2)), y - 0.16 - i * 0.09, 0.15], 0.05 - i * 0.005, 7);
    leaf(p, CARVED, m + s * 0.24, y + 0.24, 0.15, 0.1, 0.24, 0.08, s * 0.8);
  }
  // guard stones and a rounded step
  for (const s of [-1, 1]) p.lathe(TONES[2], [[0.2, floor - 0.3], [0.2, floor + 0.55], [0.17, floor + 0.66], [0.09, floor + 0.74], [0, floor + 0.76]], m + s * (hw + 0.22), 0.1, 14);
  if (open) {
    p.volume([[m - hw - 0.4, 0], ...Array.from({ length: 9 }, (_, i): Pt2 => [m - (hw + 0.4) * Math.cos((i / 8) * Math.PI), 0.02 + 0.5 * Math.sin((i / 8) * Math.PI)])], floor - 0.3, floor + 0.13, '#a59f92', '#a59f92');
    for (let i = 1; i < 8; i++) { const [a, b] = [i, i + 1].map((k): V3 => [m - (hw + 0.3) * Math.cos((k / 9) * Math.PI), floor + 0.134, 0.02 + 0.42 * Math.sin((k / 9) * Math.PI)]); p.limb('#c9a227', a, b, 0.016, 0.016, 5); }
    return;
  }
  // blind portals: stone slabs in the door, the tablet of the builders or a plain one above
  p.box(CARVED, m - hw, m + hw, floor, head, -0.08, 0.004);
  slabs(p, m - hw + 0.03, m + hw - 0.03, floor + 0.05, head - 0.12, [], seed + 9);
  p.prism(MARBLE, [[m - hw, sill], [m + hw, sill], ...arch(hw, 0.34)], 0, 0.045);
  for (const [u, v] of [[-1, 0.1], [1, 0.1], [-1, 0.51], [1, 0.51]]) rosette(p, GOLD, m + u * (hw - 0.08), sill + v, 0.045, 0.028, 0.02);
  if (kind === 'plaque') {
    // [line, foot, height], capitals in front of smaller ones
    const rows: Array<[string, number, number]> = [['nach den Plänen', 0.83, 0.05], ['d.Archit-Jos.HACKHOFER u.', 0.71, 0.072], ['d.Ober-Ing.Karl CHRISTL', 0.6, 0.072], ['ausgeführt von der', 0.5, 0.042], ['Brückenbau Anst-Anton BIRó u.', 0.36, 0.072], ['Hofbaumeister-Heinz GERL', 0.24, 0.072]];
    for (const [t, v, h] of rows) inscribe(p, GOLD, t, m, sill + v, h, 0.049, hw * 2 - 0.12);
  }
}

/** parapet of limestone round an eastern corner, with a ball on its first pier */
function parapet(p: Part, line: Pt2[], first: boolean) {
  const [a, b] = [DECK + 0.012, DECK + 1.08];
  p.curve(() => p.run(line, [[-0.24, a], [-0.24, b - 0.02], [-0.22, b], [0.06, b], [0.08, b - 0.02], [0.08, b - 0.1], [0.05, b - 0.12], [0.05, a + 0.3], [0.075, a + 0.27], [0.075, a]], STONE));
  // the inner face, seen from the pavement
  const back = [...line].reverse();
  p.curve(() => p.run(back, [[0.24, a], [0.24, b - 0.02], [0.22, b]], STONE));
  const [x, z] = first ? line[0] : line[line.length - 1];
  p.lathe(TONES[2], [[0.24, a], [0.24, a + 0.14], [0.2, a + 0.18], [0.2, b - 0.06], [0.23, b - 0.03], [0.23, b + 0.04], [0.1, b + 0.07], [0.09, b + 0.12]], x, z, 18);
  p.ball(TONES[2], [x, b + 0.29, z], 0.19, 18);
}

/** flight from the portal up to the pavement, lit by round glasses let into it */
function stairs(p: Part, floor: number) {
  const { z, half, foot, head, open } = STAIR;
  const top = high(head, z) + 0.12;
  const n = 50;
  const [r, t] = [(top - floor - 0.13) / n, (head - foot) / n];
  for (let i = 0; i < n; i++) p.box('#aaa69b', foot + i * t, foot + (i + 1) * t + 0.02, floor + 0.13 + i * r - (i ? 0.1 : 0), floor + 0.13 + (i + 1) * r, z - half, z + half, true, 0.95);
  const W: Mat = '#d9d4c6';
  p.box('#aaa69b', foot - 0.75, foot + 0.02, floor - 0.1, floor + 0.13, z - half, z + half, true);
  const under = high(open, z) - 0.02;
  const lid = (x: number) => Math.min(Math.max(floor + ((x - foot) / t) * r + 3.18, floor + 4.6), under);
  for (const s of [-1, 1]) {
    // cheeks follow the flight
    const q = (x: number, y: number): V3 => [x, y, z + s * half];
    const wall = (x0: number, x1: number, y0: number, y1: number, h0: number, h1: number, m: Mat, k: number) => (s < 0 ? p.quad(m, q(x0, y0), q(x1, y1), q(x1, h1), q(x0, h0), k) : p.quad(m, q(x1, y1), q(x0, y0), q(x0, h0), q(x1, h1), k));
    const at = (x: number) => floor + 0.13 + ((x - foot) / t) * r - 0.05;
    for (let i = 0; i < 8; i++) {
      const [a, b] = [i, i + 1].map((k) => foot - 0.42 + ((head - foot + 0.42) * k) / 8);
      const roof = (x: number) => (x > open - 0.01 ? high(x, z) + 0.12 : lid(x));
      wall(a, b, at(a) - 0.3, at(b) - 0.3, at(a) + 1.1, at(b) + 1.1, '#b9b4a4', 0.9);
      wall(a, b, at(a) + 1.1, at(b) + 1.1, Math.max(at(a) + 1.1, roof(a)), Math.max(at(b) + 1.1, roof(b)), W, 0.92);
    }
    p.limb('#5b5f58', [foot, at(foot) + 0.95, z + s * (half - 0.07)], [head - 0.2, at(head) + 0.95, z + s * (half - 0.07)], 0.022, 0.022, 7);
  }
  // ceiling under the pavement, sloping with the flight, with a lamp now and then
  for (let i = 0; i < 8; i++) {
    const [a, b] = [i, i + 1].map((k) => foot - 0.42 + ((open - foot + 0.42) * k) / 8);
    p.quad(W, [a, lid(a), z + half], [a, lid(a), z - half], [b, lid(b), z - half], [b, lid(b), z + half], 0.85);
    if (i % 3 === 1) p.box('lamp#fff1d0', (a + b) / 2 - 0.12, (a + b) / 2 + 0.12, lid((a + b) / 2) - 0.12, lid((a + b) / 2) - 0.03, z - 0.09, z + 0.09, true);
  }
  // edge of the opening
  const y = (x: number) => high(x, z) + 0.12;
  p.box('#8f8c85', open - 0.14, open, y(open) - 0.3, y(open) + 0.1, z - half - 0.12, z + half + 0.1, true);
  p.quad(W, [open + 0.001, under - 0.1, z + half], [open + 0.001, under - 0.1, z - half], [open + 0.001, y(open), z - half], [open + 0.001, y(open), z + half]);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
    const [a, b] = [i, i + 1].map((k) => open + ((head - open) * k) / 6);
    p.box('#8f8c85', a, b, Math.min(y(a), y(b)) - 0.1, Math.max(y(a), y(b)) + 0.06, z + (s < 0 ? -half - 0.12 : half), z + (s < 0 ? -half : half + 0.1), true);
  }
  // glasses in the pavement
  for (let i = 0; i < 22; i++) for (let k = 0; k < 4; k++) {
    const [x, u] = [foot + 0.5 + i * 0.29, z - 0.45 + k * 0.3];
    p.arc.call(flat(p, x, high(x, u) + 0.125, u), '#77766f', 0, 0, 0.075, 0.1, 0, 0.004, 0, Math.PI * 2, 14);
    p.arc.call(flat(p, x, high(x, u) + 0.125, u), 'sky#9fb0b0', 0, 0, 0, 0.075, 0, 0.004, 0, Math.PI * 2, 14);
  }
}
/** a pen that lays what it draws flat on the ground at once */
function flat(p: Part, x: number, y: number, z: number): Part {
  const q = new Part();
  const old = q.arc.bind(q);
  q.arc = (...a: Parameters<Part['arc']>) => {
    old(...a);
    for (let i = 0; i < q.pos.length; i += 9) {
      const [u, v, w] = [0, 3, 6].map((k): V3 => [x + q.pos[i + k], y + q.pos[i + k + 2], z - q.pos[i + k + 1]]);
      p.up(q.tint[i / 9], u, v, w);
      p.like(q, i / 9);
    }
  };
  return q;
}

/** lower storeys of a corner house along the ravine, u from left to right as seen from the street */
function feet(p: Part, len: number, at: (u: number) => number, look: number) {
  const top = -0.3;
  const floor = Math.min(at(0), at(len)) - 0.25;
  const n = Math.max(1, Math.round(len / 3.7));
  const b = len / n;
  const shops: Win[] = [], mezz: Win[] = [];
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * b;
    shops.push({ x, w: Math.min(2.5, b - 0.9), lo: PAVED + 0.12, hi: -5.05 });
    mezz.push({ x, w: Math.min(2.3, b - 1.0), lo: -3.55, hi: -1.45 });
  }
  p.wall(HOUSE, 0, len, floor, -4.55, shops, 0, 0.3);
  p.wall(HOUSE, 0, len, -4.55, top, mezz, 0, 0.26);
  p.box('#9f998c', 0, len, floor, PAVED + 0.5, 0, 0.03);
  for (const x of [0, len]) p.box(HOUSE, x - 0.02, x + 0.02, floor, top, -0.7, 0, true);
  for (const w of shops) p.box(HOUSE, w.x - w.w / 2, w.x + w.w / 2, floor, PAVED + 0.12, -0.3, 0.035);
  rustic(p, HOUSE, 0, len, PAVED + 0.55, -4.75, 0.07, 0.46, 1.1, shops, 0, 0.05);
  rustic(p, HOUSE, 0, len, -3.6, -1.1, 0.07, 0.42, 1.1, mezz.map((w) => ({ ...w, w: w.w + 0.3 })), 0, 0.05);
  p.box(PLASTER, 0, len, -4.72, -4.6, 0, 0.12);
  p.box(PLASTER, 0, len, -4.6, -3.72, 0, 0.03);
  [[0.1, -1.05, -0.95], [0.05, -0.95, -0.6], [0.16, -0.6, -0.45], [0.24, -0.45, top]].forEach(([d, a, c]) => p.box(PLASTER, 0, len, a, c, 0, d));
  // ledge back to the house above
  p.quad(PLASTER, [0, top, 0], [len, top, 0], [len, top, -0.7], [0, top, -0.7]);
  shops.forEach((w, i) => {
    const k = (i + look) % 4;
    if (k === 1) {
      // steel shutter with a small sign
      p.box('#8f9496', w.x - w.w / 2, w.x + w.w / 2, w.lo, w.hi, -0.25, -0.2);
      for (let y = w.lo + 0.1; y < w.hi; y += 0.09) p.box('#7e8385', w.x - w.w / 2, w.x + w.w / 2, y, y + 0.014, -0.2, -0.192);
    } else if (k === 3) {
      const d: Mat = '#5b4a38';
      p.pane({ ...w, lo: w.hi - 0.75 }, -0.2, d, 3, 0, 0.07);
      p.box(d, w.x - w.w / 2, w.x + w.w / 2, w.lo, w.hi - 0.72, -0.26, -0.2);
      for (const s of [-1, 1]) for (const [a, c] of [[0.15, 0.85], [1.0, 2.1]]) p.box('#6a5743', w.x + s * w.w * 0.25 - w.w * 0.17, w.x + s * w.w * 0.25 + w.w * 0.17, w.lo + a, w.lo + c, -0.2, -0.17);
    } else {
      p.box('#6d6b63', w.x - w.w / 2, w.x + w.w / 2, w.lo, w.lo + 0.42, -0.25, -0.12);
      p.pane({ ...w, lo: w.lo + 0.42 }, -0.18, '#6d6b63', 2, 1, 0.07);
      p.box('#4c5a57', w.x - w.w / 2, w.x + w.w / 2, w.hi - 0.4, w.hi, -0.17, -0.08);
    }
  });
  for (const w of mezz) {
    p.pane(w, -0.16, '#efece2', 3, 1, 0.07);
    p.surround(PLASTER, w, 0, 0.14, 0.08, 0.12);
  }
}
/** the city's inscription on the stone beside the stairs */
const name = (p: Part, x: number) => { p.text('#a3957c', 'HOHE', x, -1.62, 0.33, 0.014, 0.012, 7, true); p.text('#a3957c', 'BRUECKE', x - 0.1, -2.08, 0.33, 0.014, 0.012, 6.4, true); };

export function stone(p: Part) {
  const floor = (x: number, z: number) => low(x, z) + 0.12;
  const onWall = (k: 1 | 2, z0: number, z1: number, draw: (q: Part, len: number) => void, d: number) => {
    // seen from the street the east wall runs from north to south, the west wall the other way
    const s = k === 2 ? 1 : -1;
    const [a, b] = k === 2 ? [z0, z1] : [z1, z0];
    p.on([side(a, k) - s * d, a], [side(b, k) - s * d, b], draw);
  };
  onWall(2, SF, SC, (q, l) => { portal(q, l, floor(6, SF + 1), 'stairs', 3); name(q, l - 1.05); }, 0.1);
  onWall(1, SF, SC, (q, l) => portal(q, l, floor(-6, SF + 1), 'plain', 5, l - 1.2), 0.1);
  onWall(2, NC, NF, (q, l) => portal(q, l, floor(7, NF - 1), 'plain', 11, l - 1.2), 0.1);
  onWall(1, NC, NF, (q, l) => portal(q, l, floor(-5, NF - 1), 'plaque', 17), 0.1);
  parapet(p, CORNERS.se, true);
  parapet(p, CORNERS.ne, false);
  stairs(p, floor(6, SF + 1));
  // pavement on the four rounded corners
  for (const [c, x] of [[CORNERS.sw, side(SC, 1)], [CORNERS.se, side(SC, 2)], [CORNERS.ne, side(NC, 2)], [CORNERS.nw, side(NC, 1)]] as Array<[Pt2[], number]>) {
    const z = Math.abs(c[0][1]) < Math.abs(c[c.length - 1][1]) ? c[0][1] : c[c.length - 1][1];
    p.volume([...c, [x + Math.sign(x) * 0.4, c[0][0] === x ? c[0][1] : c[c.length - 1][1]], [x + Math.sign(x) * 0.4, z]], DECK - 0.1, DECK, 'clean#908e88', null);
  }
  // balcony of the corner house in the south-west, level with the footway
  const out = (z: number) => side(z, 1) + 1.15;
  const [b0, b1] = [SC + 0.12, SC + 2.6];
  const slab: Pt2[] = [[side(b0, 1) - 0.3, b0], [out(b0), b0], [out(b1), b1], [side(b1, 1) - 0.3, b1]];
  p.volume(slab, DECK - 0.34, DECK, '#8f8d88', PLASTER);
  p.run([slab[3], slab[2], slab[1], slab[0]], [[0.02, DECK - 0.34], [0.05, DECK - 0.12], [0.12, DECK - 0.08], [0.12, DECK - 0.02], [0, DECK]], '#8d9296');
  p.quad(PLASTER, [slab[0][0], DECK - 0.34, b0], [slab[1][0], DECK - 0.34, b0], [slab[2][0], DECK - 0.34, b1], [slab[3][0], DECK - 0.34, b1], 0.85);
  const edge = new Track([[side(b1, 1), b1 - 0.08], [out(b1) - 0.08, b1 - 0.08], [out(b0) - 0.08, b0 + 0.08], [side(b0, 1), b0 + 0.08]]);
  ornate(p, edge, 0.02, 1.0, 1.0);
  ornate(p, edge, 1.08, edge.length - 1.08, 1.25);
  ornate(p, edge, edge.length - 1.0, edge.length - 0.02, 1.0);
  // houses beyond the portals
  onWall(2, SC, ENDS.south, (q, l) => feet(q, l, (u) => low(5, SC + u), 1), 0.05);
  onWall(1, SC, ENDS.south, (q, l) => feet(q, l, (u) => low(-8, ENDS.south - u), 0), 0.05);
  onWall(2, ENDS.north, NC, (q, l) => feet(q, l, (u) => low(8, ENDS.north + u), 2), 0.05);
  onWall(1, ENDS.north, NC, (q, l) => feet(q, l, (u) => low(-5, NC - u), 3), 0.05);
  // railing round the head of the stairs
  const { z, half, head, open } = STAIR;
  guard(p, [open - 0.07, z + half + 0.05], [open - 0.07, z - half - 0.06], high(open, z) + 0.22 - DECK, true);
  guard(p, [open - 0.07, z - half - 0.06], [head, z - half - 0.06], high(open, z) + 0.2 - DECK, false);
  // granite cubes along both kerbs, on the bridge every 2.8 metres
  for (const [u, v] of [[-7.1, -5.35], [-4.3, -5.4], [-1.5, -5.45], [1.3, -5.5], [4.1, -5.55], [6.9, -5.6], [-7.0, 0.95], [-4.2, 0.9], [-1.4, 0.85], [1.4, 0.8], [4.2, 0.75], [7.0, 0.72]]) {
    const q = new Part();
    const [a, b] = [0.235, 0.215];
    const y = high(u, v) + 0.12;
    const c = (r: number, h: number): V3[] => [[-r, h, r], [r, h, r], [r, h, -r], [-r, h, -r]];
    const [f, t] = [c(a, y), c(b, y + 0.47)];
    for (let i = 0; i < 4; i++) q.quad('#aeaeac', f[i], f[(i + 1) % 4], t[(i + 1) % 4], t[i]);
    const t2 = c(b - 0.02, y + 0.49);
    for (let i = 0; i < 4; i++) q.quad('#b8b8b6', t[i], t[(i + 1) % 4], t2[(i + 1) % 4], t2[i]);
    q.quad('#bcbcba', t2[0], t2[1], t2[2], t2[3]);
    p.add(q, u, 0, v, (hash(u, v) - 0.5) * 0.12);
  }
}

/** railing at the stairs: square bars, in its short side a motif of two rings and a heart-shaped plate */
function guard(p: Part, a: Pt2, b: Pt2, dy: number, motif: boolean) {
  p.on(a, b, (q0, l) => {
    const q = new Part();
    const [lo, hi] = [DECK, DECK + 1.08];
    for (const [y, h] of [[lo + 0.06, 0.03], [lo + 0.16, 0.022], [lo + 0.27, 0.022], [hi - 0.28, 0.022], [hi - 0.18, 0.022], [hi - 0.02, 0.035]]) q.box(IRON, 0, l, y, y + h, -0.018, 0.018, true);
    const n = Math.max(1, Math.round(l / 2.4));
    for (let i = 0; i <= n; i++) {
      const x = (l * i) / n;
      q.box(IRON, x - 0.035, x + 0.035, lo - 0.05, hi, -0.035, 0.035, true);
      for (const y of [lo + 0.02, lo + 0.08, hi - 0.16, hi - 0.1, hi - 0.04]) q.box(IRON, x - 0.05, x + 0.05, y, y + 0.03, -0.05, 0.05, true);
    }
    for (let i = 0; i < n; i++) {
      const [x0, w] = [(l * i) / n, l / n];
      const m = x0 + w / 2;
      const bar = (x: number, u: number, v: number) => q.box(IRON, x - 0.012, x + 0.012, u, v, -0.022, 0.022, true);
      const k = motif ? [0.09, 0.27, 0.73, 0.91] : [0.06, 0.16, 0.3, 0.42, 0.58, 0.7, 0.84, 0.94];
      for (const t of k) bar(x0 + w * t, lo + 0.07, hi - 0.1);
      for (const s of [-1, 1]) {
        bar(m + s * 0.045, lo + 0.07, hi - 0.1);
        for (const e of motif ? [0.32, 0.36] : [0.24, 0.27]) {
          bar(m + s * w * e, lo + 0.12, hi - 0.13);
          for (const y of [lo + 0.12, lo + 0.38, hi - 0.34, hi - 0.14]) q.box(IRON, m + s * w * e - 0.022, m + s * w * e + 0.022, y, y + 0.03, -0.022, 0.022, true);
        }
      }
      if (!motif && i % 2) continue;
      for (const f of [0, Math.PI]) {
        const r = new Part();
        const c = (lo + hi) / 2 - 0.03;
        for (const s of [-1, 1]) {
          r.arc(IRON, s * 0.2, c, 0.15, 0.172, 0.01, 0.026, 0, Math.PI * 2, 22);
          r.arc(IRON, s * 0.16, c + 0.09, 0.055, 0.075, 0.01, 0.026, 0, Math.PI * 2, 16);
          r.arc(IRON, s * 0.16, c + 0.09, 0, 0.03, 0.01, 0.024, 0, Math.PI * 2, 12);
          r.box(IRON, s * 0.2 - 0.02, s * 0.2 + 0.02, c - 0.25, c - 0.16, 0.0, 0.03, true);
        }
        r.prism(IRON, [[0, c - 0.13], [0.07, c - 0.08], [0.11, c + 0.0], [0.085, c + 0.09], [0.05, c + 0.13], [-0.05, c + 0.13], [-0.085, c + 0.09], [-0.11, c], [-0.07, c - 0.08]], 0.012, 0.022);
        for (const s of [-1, 0, 1]) leaf(r, IRON, s * 0.035, c + 0.12, 0.022, 0.06, 0.12, 0.02, s * 0.5);
        r.limb(IRON, [-0.13, hi - 0.06, 0], [0.13, hi - 0.06, 0], 0.035, 0.035, 10);
        q.add(r, m, 0, 0, f);
      }
    }
    q0.add(q, 0, dy, 0);
  });
}

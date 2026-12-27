import { groundHeight } from '../terrain';
import type { TreeRecord } from '../../types';
import type { ChristmasLight } from '../christmas';
import { cell, type Motif } from './art';
import { type Kit, rnd, rope, type V3 } from './kit';
import { STREETS } from './sites';

const WARM = '#ffcf87';
const GOLD = '#ffb84d';
const SOFT = '#ffe0b0';
const WHITE = '#e8efff';
const METAL = '#c99a45';
const TILE = 3.2;

export interface Kits {
  strings: Kit;
  motifs: Kit;
  solid: Kit;
  lights: ChristmasLight[];
}

/** Lights over the streets. Across the street is x, along it z. */
export function hangStreets({ strings, motifs, solid, lights }: Kits, trees: TreeRecord[]) {
  const base = (s: number[]) => 0.25 + groundHeight(s[0], s[1]);
  const place = (s: number[], shift = 0, along = 0, turn = 0): V3 => {
    const [x, z, yaw] = s;
    const p: V3 = [x + Math.cos(yaw) * shift + Math.sin(yaw) * along, base(s), z - Math.sin(yaw) * shift + Math.cos(yaw) * along];
    for (const k of [strings, motifs, solid]) k.at(...p, yaw + turn);
    return p;
  };
  const light = (p: V3, y: number, color: string, power: number, reach: number) => lights.push({ x: p[0], y: p[1] + y, z: p[2], color, power, reach });
  const cable = (a: V3, b: V3, sag = 0.2, r = 0.025) => solid.paint('#3a3833').rods(rope(a, b, sag, sag > 0.4 ? 6 : 2), r);
  const motif = (m: Motif, x: number, y: number, z: number, w: number, h: number, tint = '#ffffff', shade = 1) =>
    motifs.paint(tint, 0, shade).quad([x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y + h, z], [x - w / 2, y + h, z], ...cell(m));

  /** Strings hanging from a rope; `depth` may change from string to string. */
  const curtain = (pts: V3[], depth: (i: number) => number, tint: string, density = 1, shade = 1) => {
    strings.paint(tint, 0, shade);
    let u = 0;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      const v = u + (Math.hypot(b[0] - a[0], b[2] - a[2]) / TILE) * density;
      const d = depth(i);
      strings.quad([a[0], a[1] - d, a[2]], [b[0], b[1] - d, b[2]], b, a, u, (-d / TILE) * density, v, 0);
      u = v;
    }
  };
  /** One row of bulbs along a line. */
  const beads = (pts: V3[], tint: string, size = 0.3, shade = 1) => curtain(pts, () => size, tint, 0.2 / size, shade);
  const circle = (r: number, y: number, n: number, sx = 1, sz = 1): V3[] => Array.from({ length: n + 1 }, (_, i) => [Math.sin((i / n) * Math.PI * 2) * r * sx, y, Math.cos((i / n) * Math.PI * 2) * r * sz]);

  // chandeliers with two garlands of light each, crown at 0
  const skin: [number, number][] = [[0.3, -7.7], [1, -7.4], [1.7, -6.8], [2.15, -6], [2.3, -5.2], [2.2, -4.9], [1.6, -4], [1, -3], [0.6, -2], [0.38, -1], [0.3, 0]];
  STREETS.graben.forEach((s) => {
    const p = place(s);
    const top = 15.2, w = s[3];
    strings.paint(SOFT).turned(0, top, 0, skin, 32, 5, TILE);
    solid.paint(METAL, 0.12);
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2, c = Math.cos(a), n = Math.sin(a);
      solid.rods(skin.map(([r, y]) => [n * (r + 0.02), top + y, c * (r + 0.02)] as V3), 0.028);
      const arm = ([r, y]: number[]): V3 => [n * r, top + y, c * r];
      solid.rods([[2.28, -4.95], [2.55, -5.2], [2.85, -5.1], [2.9, -4.75]].map(arm), 0.04);
    }
    solid.rods(circle(2.32, top - 4.92, 24), 0.09);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8 + 0.06) * Math.PI * 2;
      solid.rods([[0.25, 0], [0.55, 0.55], [1.05, 0.6], [1.3, 0.2]].map(([r, y]) => [Math.sin(a) * r, top + y, Math.cos(a) * r] as V3), 0.045);
      solid.bulb(Math.sin(a) * 1.3, top + 0.05, Math.cos(a) * 1.3, 0.2);
    }
    solid.ball(0, top - 8, 0, 0.26);
    solid.paint('#fff0d2', 0.75);
    for (let k = 0; k < 12; k++) solid.ball(Math.sin((k / 12) * Math.PI * 2) * 2.9, top - 4.5, Math.cos((k / 12) * Math.PI * 2) * 2.9, 0.24);
    for (const side of [-1, 1]) {
      const line = rope([side * 0.25, top + 1.1, 0], [side * (w - 1), top - 2.6, 0], 1.7, 10);
      const wide = (i: number) => 0.25 + 1.05 * (i / 10) ** 0.8;
      strings.paint(SOFT, 0, 0.9);
      for (let i = 1; i <= 10; i++) {
        const a = line[i - 1], b = line[i], q = wide(i - 1), r = wide(i);
        const u0 = Math.abs(a[0]) / TILE, u1 = Math.abs(b[0]) / TILE;
        // two leaves of a net
        for (const drop of [0.35, 0]) strings.quad([a[0], a[1] - drop, a[2] - q], [b[0], b[1] - drop, b[2] - r], [b[0], b[1] - drop, b[2] + r], [a[0], a[1] - drop, a[2] + q], u0 + drop, 0, u1 + drop, (q + r) / TILE);
      }
    }
    for (const k of [-1, 1]) {
      cable([0, top + 1.2, 0], [k * w, top + 3.4, 0]);
      for (const z of [-1.2, 1.2]) cable([k * (w - 1), top - 2.6, z], [k * w, top + 1, z], 0);
    }
    light(p, top - 5, WARM, 2.2, 26);
  });

  // sheets of light strings from front to front
  STREETS.kohlmarkt.forEach((s, i) => {
    const p = place(s), w = s[3] - 0.5;
    curtain(rope([-w, 12.2, 0], [w, 12.2, 0], 0.5, 8), (k) => 2.9 + rnd(i, k) * 0.8, SOFT, 0.55, 0.9);
    cable([-w - 0.5, 12.2, 0], [w + 0.5, 12.2, 0], 0.5);
    light(p, 9.5, WARM, 0.8, 17);
  });
  STREETS.wollzeile.forEach((s) => {
    const p = place(s), w = s[3] - 0.4;
    const line = rope([-w, 9.4, 0], [w, 9.4, 0], 0.5, 8);
    curtain(line, () => 2.5, GOLD, 0.62, 0.85);
    curtain(line.map(([x, y]) => [x, y - 2.5, 0] as V3), () => 0.5, GOLD, 1.4, 0.95);
    cable([-w - 0.4, 9.4, 0], [w + 0.4, 9.4, 0], 0.5);
    light(p, 7.4, GOLD, 0.7, 15);
  });
  STREETS.wallner.forEach((s, i) => {
    const p = place(s), w = s[3] - 0.4;
    curtain(rope([-w, 11.6, 0], [w, 11.6, 0], 0.4, 8), (k) => 3.4 + rnd(i, k) * 1.6, GOLD, 0.5, 0.9);
    cable([-w - 0.4, 11.6, 0], [w + 0.4, 11.6, 0], 0.4);
    light(p, 8.8, GOLD, 0.6, 15);
  });

  // oval lamps of strings with a wavy hem, by turns left and right of the middle
  STREETS.kaerntner.forEach((s, i) => {
    const p = place(s);
    const y = 12.4 + (rnd(i) - 0.5) * 0.8;
    const ring = circle(1, y, 24, 2.9, 1.7);
    const hem = (k: number) => 2.2 + 0.7 * Math.sin((k / 24) * Math.PI * 6 + i);
    curtain(ring, hem, SOFT, 0.6, 0.9);
    beads(ring, SOFT, 0.24);
    beads(circle(1, y - 1.05, 24, 2.95, 1.75), SOFT, 0.24);
    solid.paint('#b9b2a2').rods(circle(1, y, 24, 2.9, 1.7), 0.045);
    for (let k = -1; k <= 1; k++) motif('flake', k * 1.7, y - 2.6 + (k ? 0 : 0.5), k * 0.5, 1.6, 1.6, '#a9c4ff');
    cable([-s[3], y + 1.2, 0], [s[4], y + 1.2, 0]);
    for (const k of [-1, 1]) cable([k * 2.8, y, 0], [0, y + 1.1, 0], 0);
    light(p, y - 2, WARM, 0.8, 18);
  });

  // red balls four metres across, spirals beside them
  STREETS.rotenturm.forEach((s) => {
    const p = place(s), y = 11.4;
    solid.paint('#8e0f12', 0.1).ball(0, y, 0, 1.95, 32, 20);
    strings.paint('#ff1d14', 0, 0.78).turned(0, y, 0, Array.from({ length: 17 }, (_, k) => [Math.sin((k / 16) * Math.PI) * 2.03, -Math.cos((k / 16) * Math.PI) * 2.03] as [number, number]), 32, 3, TILE * 1.2);
    solid.paint('#7b2320').turned(0, y + 1.9, 0, [[0.36, 0], [0.36, 0.42], [0, 0.42]], 16);
    for (const k of [-1, 1]) cable([k * 0.3, y + 2.2, 0], [k * s[3], y + 4.5, 0]);
    light(p, y, '#ff3a26', 2, 22);
  });
  STREETS.banners.forEach((s) => {
    for (const k of [-1, 1]) {
      const x = k * (s[3] - 1.2);
      place(s);
      motif('spiral', x, 6, 0, 1.2, 6, '#ffffff', 0.45);
      light(place(s, x), 8, '#ff4a30', 0.4, 10);
    }
  });

  // cylinders of light strings held by rings
  const tube = (p: V3, y: number, r: number, h: number, inner: boolean) => {
    strings.paint(WARM, 0, 0.95).turned(0, y, 0, [[r, 0], [r, h]], 24, Math.max(1, Math.round(((2 * Math.PI * r) / TILE) * 0.6)), TILE * 1.4);
    if (inner) strings.turned(0, y - 0.6, 0, [[r * 0.55, 0], [r * 0.55, h * 0.8]], 16, 1, TILE * 1.4);
    for (const k of [0, 0.34, 0.67, 1]) {
      solid.paint('#8c8472').rods(circle(r + 0.01, y + h * k, 24), 0.022);
      if (k === 0 || k === 1) beads(circle(r + 0.05, y + h * k + 0.12, 24), WARM, 0.24, 0.8);
    }
    for (const k of [-1, 1]) cable([k * r, y + h, 0], [0, y + h + 0.9, 0], 0);
    light(p, y + h / 2, WARM, 1.1, 18);
  };
  STREETS.herrengasse.forEach((s, i) => {
    const p = place(s);
    tube(p, 7.6 + rnd(i) * 1.2, 1.1, 5.2, i % 2 === 0);
    const y = 7.6 + rnd(i) * 1.2 + 6.1;
    cable([-s[3], y + 0.6, 0], [s[3], y + 0.6, 0], 0.6);
  });
  STREETS.bognergasse.forEach((s, i) => {
    // four stand together at Heidenschuss
    const at = i ? [[0, 0]] : [[-4.2, 0], [-1.4, 1.2], [1.4, -1.2], [4.2, 0]];
    at.forEach(([x, z], k) => tube(place(s, x, z), 7.4 + rnd(i, k) * 1.4, 1.1, 5, !i || i % 2 === 0));
    place(s);
    cable([-s[3], 14.6, 0], [s[3], 14.6, 0], 0.6);
  });
  STREETS.naglergasse.forEach((s, i) => {
    tube(place(s), 7 + rnd(i) * 0.8, 0.7, 3.6, false);
    cable([-s[3], 12.4, 0], [s[3], 12.4, 0], 0.5);
  });

  // six long canopies
  STREETS.tuchlauben.forEach((s) => {
    const p = place(s), w = Math.min(s[3] - 1.2, 5), L = 10.3;
    strings.paint(WARM, 0, 0.7);
    for (let k = 0; k < 6; k++) {
      const a = -w + (k * w) / 3, b = a + w / 3;
      const y = (x: number) => 10.4 - 1.1 * (1 - (x / w) ** 2);
      strings.quad([a, y(a), L], [b, y(b), L], [b, y(b), -L], [a, y(a), -L], a / TILE, 0, b / TILE, (L * 2) / TILE);
    }
    for (const z of [-L, 0, L]) cable([-s[3], 10.6, z], [s[3], 10.6, z], 0.9);
    light(p, 9, WARM, 1.2, 20);
  });

  // icicles on a rope
  STREETS.bauernmarkt.forEach((s, i) => {
    const p = place(s), w = s[3] - 0.3;
    curtain(rope([-w, 11, 0], [w, 11, 0], 1.4, 22), (k) => 0.9 + rnd(i, k) * 1.1, SOFT, 1.1, 0.95);
    cable([-s[3], 11, 0], [s[3], 11, 0], 1.4);
    light(p, 9, WARM, 1, 17);
  });

  // three candles to a cable
  STREETS.dorotheergasse.slice(0, 15).forEach((s, i) => {
    const p = place(s), w = s[3] - 1;
    cable([-s[3], 11.4, 0], [s[3], 11.4, 0], 0.3);
    for (let k = -1; k <= 1; k++) {
      const x = k * w * 0.62, y = 7.6 + rnd(i, k + 1) * 1.4;
      solid.paint('#fff0cf', 0.95).turned(x, y, 0, [[0, 0], [0.075, 0], [0.075, 1.98], [0.03, 2.03]], 10);
      solid.paint('#ffb347', 1).bulb(x, y + 2.16, 0, 0.15);
      cable([x, y + 2.2, 0], [x, 11.2, 0], 0, 0.02);
    }
    light(p, 8.6, WARM, 0.7, 14);
  });

  // discs of mirrors and spokes
  STREETS.spiegelgasse.forEach((s, i) => {
    const p = place(s), y = 7.4 + rnd(i) * 0.6;
    motif('spokes', 0, y, 0, 2.6, 2.6, '#fff0d0', 0.9);
    solid.paint('#b8c0c8', 0.15).ball(0, y + 1.3, 0, 0.27, 16, 10);
    solid.paint('#77736a').rods([[-1.35, y - 0.05, 0], [1.35, y - 0.05, 0], [1.35, y + 2.65, 0], [-1.35, y + 2.65, 0], [-1.35, y - 0.05, 0]], 0.03);
    cable([-s[3], y + 3.4, 0], [0, y + 2.65, 0]);
    cable([s[3], y + 3.4, 0], [0, y + 2.65, 0]);
    light(p, y + 1.3, SOFT, 0.8, 16);
  });

  // bars of a carol
  STREETS.annagasse.forEach((s) => {
    const p = place(s), w = Math.min(3, s[3] - 0.45);
    motif('staff', 0, 6.7, 0, w * 2, w * 0.54, '#ffffff', 0.9);
    cable([-s[3], 6.8 + w * 0.45, 0], [s[3], 6.8 + w * 0.45, 0], 0);
    light(p, 7, '#ffe6bd', 0.7, 14);
  });

  // gold crowns between swags
  STREETS.habsburgergasse.forEach((s) => {
    const p = place(s), y = 8.6, w = s[3];
    const c = Math.min(2.6, w * 0.6), g = w - c / 2 - 0.4;
    motif('crown', 0, y, 0, c, c, '#ffd58c', 0.9);
    solid.paint('#5a564c').rods([[-c / 2, y, 0], [c / 2, y, 0], [c / 2, y + c, 0], [-c / 2, y + c, 0], [-c / 2, y, 0]], 0.015);
    // the picture is drawn with its high corner on the right
    for (const k of [-1, 1]) {
      const a = k * (c / 2 + 0.1), b = k * (c / 2 + 0.1 + g);
      motifs.paint('#ffdca0', 0, 0.9).quad([a, y - 0.6, 0], [b, y - 0.6, 0], [b, y + 2.3, 0], [a, y + 2.3, 0], ...cell('swag'));
    }
    cable([-w, y + c + 0.4, 0], [w, y + c + 0.4, 0], 0.2);
    light(p, y + 1, GOLD, 0.9, 15);
  });

  // stars on cables over the square, clear of the fountain
  let stars = 0;
  STREETS.neuermarkt.forEach((s, i) => {
    place(s);
    const w = s[3], line = rope([-w, 11, 0], [w, 11, 0], 1.4, 24);
    solid.paint('#3a3833').rods(line, 0.03);
    for (let k = 0; k < 10 && stars < 48; k++) {
      const [x, y] = line[2 + k * 2 + (k > 4 ? 1 : 0)];
      if (Math.hypot(s[0] + x - 52.6, s[1] + 4.6) < 4.5) continue;
      const size = [1, 1.5, 0.9, 2.5, 1.1, 1.8, 0.9, 2.1][(k * 3 + i * 5) % 8], drop = 0.4 + rnd(i, k) * 2.2;
      motif('sisi', x, y - drop - size, 0, size, size, WHITE, 0.4);
      solid.rod([x, y, 0], [x, y - drop, 0], 0.018);
      stars++;
      if (k % 3 === 1) lights.push({ x: s[0] + x, y: base(s) + y - drop, z: s[1], color: WHITE, power: 0.6, reach: 13 });
    }
  });
  for (const t of trees) {
    if (t.x < 14 || t.x > 62 || t.z < -60 || t.z > 72) continue;
    const y = 0.25 + (t.y ?? 0) + groundHeight(t.x, t.z), low = t.h * 0.34, r = t.r * 0.86;
    strings.at(t.x, y, t.z).paint(WARM, 0, 0.75).turned(0, 0, 0, [[0.3, 0], [0.8, 0.12], [1, 0.38], [0.92, 0.62], [0.6, 0.85], [0.1, 0.98]].map(([q, v]) => [q * r, low + v * (t.h - low)] as [number, number]), 12, Math.max(1, Math.round(r)), TILE * 1.3);
    strings.turned(0, 0, 0, [[0.14, 0.4], [0.14, low + 0.4]], 5, 1, TILE);
    lights.push({ x: t.x, y: y + t.h * 0.55, z: t.z, color: GOLD, power: 0.35 + t.r * 0.15, reach: 10 });
  }
  return { stars };
}

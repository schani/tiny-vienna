import type { Kit, Opening, V2, V3 } from './churchKit';
import { cornice, ngon } from './churchKit';
import { cut, hollowOut } from './churchPeter';

/**
 * Front and towers of the Jesuitenkirche (Andrea Pozzo, 1703–05); nave and choir are in jesuitenkirche.ts.
 * After Commons "Jesuit-Church Vienna facade", "Wien Jesuitenkirche Front" and "Jesuitchurch Vienna". x runs along the front from its middle.
 * Niche figures, inscriptions and the arms over the door: sculpture/works/jesuiten.ts.
 */
const WHITE = '#efece1';
const BUFF = '#dcc8a8';
const CAP = '#d2bd9c';
const SHELL = '#cbbfa8';
const STONE = 'limestone:#c9c0ae';
const LEAD = '#57504a';
const COPPER = '#5f8f7b';
const DARK = '#3d5a50';
const GOLD = 'gilt:#e0b040';
const OAK = '#4a3427';
const IRON = '#26302b';
const SASH = '#50575d';
const SLATS = '#3a3029';

const W = 13.58;
const DEPTH = 6.7;
const PILASTERS = [-12.6, -7.6, -3.05, 3.05, 7.6, 12.6];
const [MID, TOP, ATTIC, EAVES] = [13, 22.7, 24.9, 32.2];
const TOWER = 10.17;

const bend = (n: number, f: (u: number) => V2): V2[] => Array.from({ length: n + 1 }, (_, i) => f(i / n));
/** plan of the front, breaking forward by d over the pilasters of half width w */
const breaks = (d: number, w: number): V2[] => [[-W, -DEPTH], [-W, 0], ...PILASTERS.flatMap((x): V2[] => [[x - w, 0], [x - w, d], [x + w, d], [x + w, 0]]), [W, 0], [W, -DEPTH]];

function entablature(k: Kit, y0: number, y1: number) {
  const h = y1 - y0;
  const [d, w] = [0.3, 0.8];
  const at = (u: number) => y0 + h * u;
  const p = breaks(d, w);
  k.mould(BUFF, p, [[0, y0], [0.08, y0], [0.08, at(0.1)], [0.13, at(0.11)], [0.13, at(0.2)], [0.18, at(0.23)], [0.05, at(0.25)], [0.05, at(0.64)], [0.12, at(0.66)], [0.14, at(0.69)], [0.14, at(0.78)], [0.4, at(0.8)], [0.42, at(0.87)], [0.52, at(0.9)], [0.6, at(0.97)], [0.6, y1], [-0.1, y1 + 0.02]]);
  k.mould(LEAD, p, [[0.62, y1 - 0.03], [0.62, y1 + 0.03], [-0.1, y1 + 0.16]]);
  for (let i = 2; i + 3 < p.length; i++) {
    const [[a, z], [b, z1]] = [p[i], p[i + 1]];
    if (z !== z1) continue;
    const n = Math.round((b - a) / 0.26);
    for (let j = 0; j < n; j++) { const x = a + ((j + 0.5) * (b - a)) / n; k.box(BUFF, x - 0.07, x + 0.07, at(0.7), at(0.785), z + 0.12, z + 0.3); }
  }
}

/** saint's niche under a hood */
function niche(k: Kit, x: number, y: number, kind: 'tri' | 'seg') {
  const o: Opening = { x, y, w: 1.3, h: 2.75, top: 'round' };
  hollowOut(k, SHELL, o, 0, 0.58);
  k.surround(BUFF, o, 0.17, 0, 0.1, true);
  for (const s of [-1, 1]) {
    k.box(BUFF, x + s * 0.93 - 0.09, x + s * 0.93 + 0.09, y, y + 2, 0, 0.06);
    k.box(BUFF, x + s * 0.87 - 0.2, x + s * 0.87 + 0.2, y + 2, y + 2.13, 0, 0.15);
    k.box(BUFF, x + s * 0.93 - 0.09, x + s * 0.93 + 0.09, y + 2.13, y + 2.98, 0, 0.06);
  }
  k.box(BUFF, x - 1.02, x + 1.02, y - 0.2, y, 0, 0.16);
  k.box(BUFF, x - 1.08, x + 1.08, y - 0.06, y, 0, 0.24);
  k.pediment(BUFF, BUFF, x - 1.16, x + 1.16, y + 2.95, kind === 'seg' ? 0.68 : 0.72, 0.08, 0.42, 0.13, kind);
}

/** window frame with stepped corners */
function eared(k: Kit, o: Opening, b = 0.2, z = 0.1) {
  k.surround(BUFF, o, b, 0, z);
  for (const s of [-1, 1]) for (const y of [o.y - b, o.y + o.h - 0.24]) k.box(BUFF, o.x + s * (o.w / 2 + b), o.x + s * (o.w / 2 + b + 0.1), y, y + b + 0.24, 0, z);
  k.box(BUFF, o.x - o.w / 2 - b, o.x + o.w / 2 + b, o.y - b, o.y, 0, z);
}

function lowerStorey(k: Kit) {
  const door = (s: number): Opening => ({ x: s * 5.35, y: 0.55, w: 1.7, h: 3.15, fill: OAK, bars: [2, 3], bar: '#5c4334', deep: 0.3 });
  const small = [-10.1, -5.35, 5.35, 10.1].map((x): Opening => ({ x, y: 8.3, w: 1.45, h: 1.6, bars: [4, 3], bar: SASH, deep: 0.3 }));
  const main: Opening = { x: 0, y: 0.75, w: 2.5, h: 4.55, fill: OAK, deep: 0.5 };
  const slit = (s: number): Opening => ({ x: s * 10.1, y: 3, w: 0.16, h: 1.8, deep: 0.3 });
  k.wall(WHITE, -W, W, 0.2, 11.3, 0, [main, door(-1), door(1), slit(-1), slit(1), ...small]);
  small.forEach((o) => eared(k, o));
  for (const s of [-1, 1]) {
    k.box(BUFF, s < 0 ? -W : 6.7, s < 0 ? -6.7 : W, 0.2, 0.9, 0, 0.14);
    const d = door(s);
    k.surround(BUFF, d, 0.24, 0, 0.14, true);
    // light over the side door between small scrolls
    for (const u of [-1, 1]) {
      k.box(BUFF, d.x + u * 0.98 - 0.13, d.x + u * 0.98 + 0.13, 3.5, 4.1, 0, 0.2);
      k.volute(CAP, d.x + u * 1.12, 4.72, 0.17, 0, 0.16, u);
    }
    k.box(BUFF, d.x - 1.35, d.x + 1.35, 4.1, 4.22, 0, 0.3);
    k.box(BUFF, d.x - 1.22, d.x + 1.22, 3.98, 4.1, 0, 0.2);
    k.box(BUFF, d.x - 1.02, d.x + 1.02, 4.22, 5.5, 0, 0.1);
    k.box('glass:#39444d', d.x - 0.74, d.x + 0.74, 4.52, 5.12, 0.1, 0.11);
    for (let i = -4; i <= 4; i++) for (const u of [-1, 1]) {
      const c = d.x + i * 0.165;
      if (Math.abs(i * 0.165 + u * 0.15) < 0.7) k.limb(SASH, [c - u * 0.15, 4.52, 0.12], [c + u * 0.15, 5.12, 0.12], 0.012, 0.012, 4);
    }
    k.pediment(BUFF, BUFF, d.x - 1.3, d.x + 1.3, 5.45, 0.85, 0.1, 0.46, 0.15);
    // blind field with a slit
    const f: Opening = { x: s * 10.1, y: 2.5, w: 1.6, h: 2.85 };
    k.surround(BUFF, f, 0.24, 0, 0.12);
    k.box(BUFF, f.x - 1.04, f.x + 1.04, 2.26, 2.5, 0, 0.12);
    k.box(BUFF, f.x - 0.92, f.x + 0.92, 5.35, 5.8, 0, 0.1);
    k.pediment(BUFF, BUFF, f.x - 1.32, f.x + 1.32, 5.75, 0.85, 0.1, 0.46, 0.15);
  }
  for (const x of PILASTERS) {
    k.box(BUFF, x - 0.82, x + 0.82, 0.2, 1.45, 0, 0.4);
    k.box(BUFF, x - 0.76, x + 0.76, 1.45, 1.7, 0, 0.34);
    k.pilaster(BUFF, x, 1.7, 11.2, 1.36, 0, 0.28);
  }
}

function portal(k: Kit) {
  for (let i = 0; i < 4; i++) k.box('#b5aea2', -5.6 - i * 0.3, 5.6 + i * 0.3, 0.2, 0.75 - i * 0.14, 0, 1.4 + i * 0.4);
  // oak leaves with latticed lights, the wicket open
  k.box('#1d1916', -1.2, -0.05, 0.75, 2.75, -0.5, -0.47);
  k.box('#3d2b20', -1.25, 1.25, 2.75, 2.95, -0.5, -0.38);
  for (const s of [-1, 1]) {
    k.box('#5a4130', s * 0.62 - 0.45, s * 0.62 + 0.45, 3.1, 5.1, -0.5, -0.44);
    k.box('glass:#39444d', s * 0.62 - 0.26, s * 0.62 + 0.26, 3.4, 4.8, -0.44, -0.43);
    for (const u of [-1, 1]) for (let i = 0; i < 4; i++) k.limb('#6d665c', [s * 0.62 - u * 0.24, 3.42 + i * 0.35, -0.42], [s * 0.62 + u * 0.24, 3.77 + i * 0.35, -0.42], 0.014, 0.014, 4);
  }
  for (const [a, b] of [[0.95, 1.6], [1.75, 2.6]]) k.box('#5a4130', 0.18, 1.08, a, b, -0.5, -0.44);
  k.box('#3d2b20', -0.04, 0.04, 2.95, 5.3, -0.5, -0.4);
  k.surround(BUFF, { x: 0, y: 0.75, w: 2.5, h: 4.55 }, 0.16, 0, 0.14, true);
  for (const s of [-1, 1]) {
    k.box(BUFF, s * 1.95 - 0.44, s * 1.95 + 0.44, 0.7, 5.55, 0, 0.16);
    k.box(BUFF, s * 1.95 - 0.44, s * 1.95 + 0.44, 0.7, 1.3, 0, 1.06);
    k.column(BUFF, s * 1.95, 0.62, 1.3, 5.55, 0.29, 'corinth', 20, CAP);
  }
  const plan: V2[] = [[-2.45, 0], [-2.45, 0.96], [-1.45, 0.96], [-1.45, 0.55], [1.45, 0.55], [1.45, 0.96], [2.45, 0.96], [2.45, 0]];
  k.mould(BUFF, plan, [[-0.96, 5.55], [0, 5.55], [0, 5.72], [0.05, 5.74], [0.05, 5.86], [0, 5.88], [0, 6.2], [0.08, 6.24], [0.24, 6.34], [0.3, 6.46], [-0.96, 6.5]]);
  // halves of a segmental gable
  for (const s of [-1, 1]) {
    const a = bend(12, (u): V2 => { const t = 0.25 + u * 1.1; return [s * (2.78 - 2 * (1 - Math.cos(t))), 6.18 + 1.4 * Math.sin(t)]; });
    for (const [r0, r1, z] of [[0, 0.13, 0.98], [0.13, 0.26, 1.16]]) k.smooth(() => k.slab(BUFF, [...a.map(([x, y]): V2 => [x, y + r0]), ...[...a].reverse().map(([x, y]): V2 => [x, y + r1])], 0, z, true), 30);
    k.slab(BUFF, [...a, [a[12][0], 6.48]], 0, 0.5);
    k.volute(CAP, s * 1.12, 7.15, 0.26, 0, 0.46, s);
    k.slab(CAP, [[s * 0.98, 7.4], [s * 1.12, 7.4], [s * 1.06, 7.9], [s * 0.98, 8.7]], 0, 0.36);
    k.box(BUFF, s * 0.86 - 0.12, s * 0.86 + 0.12, 6.48, 9.15, 0, 0.36);
    k.box(BUFF, s * 0.86 - 0.15, s * 0.86 + 0.15, 8.95, 9.15, 0, 0.4);
    lamp(k, s * 3.4);
  }
  k.box(BUFF, -0.98, 0.98, 6.48, 6.85, 0, 0.42);
  k.box('#2b2622', -0.76, 0.76, 6.85, 9.05, 0, 0.12);
  k.box(BUFF, -1, 1, 9.05, 9.3, 0, 0.34);
  k.pediment(BUFF, BUFF, -1.25, 1.25, 9.28, 0.95, 0.24, 0.62, 0.15);
}

/** candelabrum by the steps */
function lamp(k: Kit, x: number) {
  const z = 2.2;
  k.lathe(STONE, [[0.3, 0.2], [0.3, 0.5], [0.22, 0.58], [0.2, 1.3], [0.26, 1.36], [0.26, 1.46], [0.1, 1.48]], x, z, 16);
  k.lathe(IRON, [[0.1, 1.46], [0.12, 1.6], [0.05, 1.75], [0.045, 3], [0.09, 3.08], [0.05, 3.16], [0.05, 3.5], [0.16, 3.62], [0.19, 3.66]], x, z, 12);
  k.lathe('#f1ead6', [[0.17, 3.66], [0.29, 4.2]], x, z, 6);
  k.lathe(IRON, [[0.33, 4.18], [0.33, 4.22], [0.2, 4.42], [0.12, 4.5], [0.12, 4.6], [0.04, 4.68], [0.03, 4.85], [0, 4.88]], x, z, 6, [1, 1], 1e-4);
  for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; k.limb(IRON, [x + Math.sin(a) * 0.18, 3.66, z + Math.cos(a) * 0.18], [x + Math.sin(a) * 0.3, 4.2, z + Math.cos(a) * 0.3], 0.014, 0.014, 4); }
  for (const s of [-1, 1]) k.volute(IRON, x + s * 0.12, 3.42, 0.09, z - 0.02, z + 0.02, s);
}

function upperStorey(k: Kit) {
  const light: Opening = { x: 0, y: 13.75, w: 2.3, h: 5.25, top: 'round', bars: [5, 10], bar: '#8c9298', deep: 0.4 };
  const side = [-5.35, 5.35].map((x): Opening => ({ x, y: 13.95, w: 1.45, h: 2.4, top: 'round', bars: [4, 6], bar: '#8c9298', deep: 0.4 }));
  const saints = [-1, 1].flatMap((s): Array<[number, number, 'tri' | 'seg']> => [[s * 10.1, 13.7, 'tri'], [s * 10.1, 17.64, 'seg'], [s * 5.35, 17.64, 'seg']]);
  k.wall(WHITE, -W, W, MID, 21, 0, [light, ...side, ...saints.map(([x, y]) => cut({ x, y, w: 1.3, h: 2.75, top: 'round' }))]);
  k.surround(BUFF, light, 0.26, 0, 0.12);
  k.box(BUFF, -1.62, 1.62, 13.5, 13.75, 0, 0.26);
  k.slab(BUFF, [[-0.13, 18.95], [0.13, 18.95], [0.2, 19.45], [-0.2, 19.45]], 0, 0.28);
  for (const s of [-1, 1]) {
    k.box(BUFF, s * 1.62 - 0.21, s * 1.62 + 0.21, 13.75, 17.5, 0, 0.08);
    k.box(BUFF, s * 1.62 - 0.32, s * 1.62 + 0.32, 17.45, 17.72, 0, 0.3);
    // console under the gable
    k.at(s * 1.62, 0, 0, -Math.PI / 2, () => k.smooth(() => k.slab(CAP, [[0, 17.72], [0.16, 17.74], [0.18, 18.2], [0.3, 18.65], [0.4, 18.95], [0.38, 19.2], [0, 19.2]], -0.24, 0.24, true), 40));
    k.leaf(CAP, s * 1.62, 18.1, 0.26, 0.34, 0.8, 0.12);
    k.box(BUFF, s * 1.62 - 0.3, s * 1.62 + 0.3, 19.2, 19.4, 0, 0.46);
  }
  k.pediment(BUFF, BUFF, -2.15, 2.15, 19.38, 1.35, 0.1, 0.72, 0.22);
  for (const o of side) {
    k.surround(BUFF, o, 0.17, 0, 0.1, true);
    for (const s of [-1, 1]) k.box(BUFF, o.x + s * 1.02 - 0.1, o.x + s * 1.02 + 0.1, 13.95, 16.6, 0, 0.06), k.box(BUFF, o.x + s * 0.98 - 0.2, o.x + s * 0.98 + 0.2, 15.55, 15.68, 0, 0.15);
    k.box(BUFF, o.x - 1.15, o.x + 1.15, 13.72, 13.95, 0, 0.2);
    k.pediment(BUFF, BUFF, o.x - 1.2, o.x + 1.2, 16.6, 0.74, 0.08, 0.44, 0.13);
  }
  for (const [x, y, kind] of saints) niche(k, x, y, kind);
  for (const x of PILASTERS) {
    k.box(BUFF, x - 0.78, x + 0.78, MID, 13.75, 0, 0.36);
    k.pilaster(BUFF, x, 13.75, 21, 1.26, 0, 0.26, 'ionic', CAP);
    // gilt sun between the volutes
    k.ball(GOLD, [x, 20.62, 0.46], [0.13, 0.13, 0.07], 12);
    for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8, r = i % 2 ? 0.24 : 0.31; k.limb(GOLD, [x + Math.cos(a) * 0.1, 20.62 + Math.sin(a) * 0.1, 0.47], [x + Math.cos(a) * r, 20.62 + Math.sin(a) * r, 0.46], 0.026, 0.004, 4); }
  }
}

function parapet(k: Kit) {
  k.box(WHITE, -W, W, TOP, 24.4, -0.7, 0);
  k.at(0, 0, -0.7, Math.PI, () => k.wall(WHITE, -W, W, TOP, 24.4, 0));
  for (const x of PILASTERS) k.box(BUFF, x - 0.66, x + 0.66, TOP, 24.4, 0, 0.2);
  const p = breaks(0.2, 0.68);
  k.mould(BUFF, p, [[0, 24.38], [0.05, 24.4], [0.08, 24.52], [0.2, 24.62], [0.28, 24.76], [0.28, ATTIC - 0.04], [-0.5, ATTIC]]);
  k.mould(LEAD, p, [[0.3, ATTIC - 0.06], [0.3, ATTIC], [-0.75, ATTIC + 0.03]]);
  // the wall goes on behind the cornice, seen from the roofs
  k.at(0, 0, -0.7, Math.PI, () => k.wall(WHITE, -W, W, 24.4, ATTIC + 0.02, 0));
}

/** gable between scrolls, the name of Jesus in a wreath of rays on top */
function gable(k: Kit) {
  const [back, y1] = [-0.7, 31.2];
  const o: Opening = { x: 0, y: 26.3, w: 1.95, h: 2, fill: SLATS, bars: [2, 9], bar: '#54463b', deep: 0.35 };
  k.wall(WHITE, -3.5, 3.5, ATTIC, y1, 0, [o]);
  k.at(0, 0, back, Math.PI, () => k.wall(WHITE, -3.5, 3.5, ATTIC, y1, 0));
  k.surround(BUFF, o, 0.2, 0, 0.12);
  k.box(BUFF, -1.35, 1.35, 26.12, 26.3, 0, 0.2);
  // panel with a festoon under the sill
  k.box(BUFF, -1.35, 1.35, 25.42, 25.5, 0, 0.1);
  for (const s of [-1, 1]) k.box(BUFF, s * 1.31 - 0.04, s * 1.31 + 0.04, 25.5, 26.12, 0, 0.1);
  k.smooth(() => {
    const at = (u: number): V3 => [u * 0.62, 26 - 0.26 * (1 - Math.abs(Math.abs(u) - 0.5) * 2) ** 0.8, 0.08];
    for (let i = 0; i < 16; i++) k.limb(CAP, at(-1 + i / 8), at(-1 + (i + 1) / 8), 0.05 + 0.03 * Math.sin((i / 8) * Math.PI) ** 2, 0.05 + 0.03 * Math.sin(((i + 1) / 8) * Math.PI) ** 2, 8);
  }, 60);
  for (const s of [-1, 1]) k.box(BUFF, s * 1.24 - 0.15, s * 1.24 + 0.15, 26.3, 28.62, 0, 0.08);
  k.pediment(BUFF, WHITE, -1.7, 1.7, 28.65, 1.15, 0.05, 0.6, 0.2, 'seg');
  for (const s of [-1, 1]) {
    k.pilaster(BUFF, s * 2.9, ATTIC, y1, 1.15, 0, 0.22, 'corinth', CAP);
    const [cx, cy] = [5.15, 26.35];
    const edge: V2[] = [...bend(24, (u): V2 => { const a = -Math.PI / 2 + u * 3.4; return [cx + 1.42 * Math.cos(a), cy + 1.42 * Math.sin(a)]; }), [4.35, 27.95], ...bend(12, (u): V2 => { const a = (u * Math.PI) / 2; return [4.35 - 0.85 * Math.sin(a), 27.95 + 1.95 * (1 - Math.cos(a))]; })];
    const m = edge.map(([x, y]): V2 => [s * x, y]);
    k.slab(WHITE, [...m, [s * 3.5, ATTIC], [s * cx, ATTIC]], back, 0, true);
    // rolled rim
    const rim = (q: V2, i: number, e: number): V2 => { const [a, b] = [edge[Math.max(0, i - 1)], edge[Math.min(edge.length - 1, i + 1)]]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [s * (q[0] - ((b[1] - a[1]) / l) * e), q[1] + ((b[0] - a[0]) / l) * e]; };
    k.smooth(() => { for (let i = 0; i + 1 < edge.length; i++) k.slab(BUFF, [rim(edge[i], i, -0.05), rim(edge[i + 1], i + 1, -0.05), rim(edge[i + 1], i + 1, 0.15), rim(edge[i], i, 0.15)], back - 0.05, 0.08, true); }, 30);
    k.volute(WHITE, s * cx, cy, 1.18, -0.05, 0.07, s, 3);
  }
  const plan: V2[] = [[-3.55, back], [-3.55, 0], ...[-2.9, 2.9].flatMap((x): V2[] => [[x - 0.62, 0], [x - 0.62, 0.24], [x + 0.62, 0.24], [x + 0.62, 0]]), [3.55, 0], [3.55, back]];
  k.mould(BUFF, plan, cornice(0.5, y1, 32.2));
  k.at(0, 0, back, Math.PI, () => k.wall(WHITE, -3.55, 3.55, y1, 32.2, 0));
  k.pediment(BUFF, WHITE, -4.15, 4.15, 32.05, 2.05, 0.05, 0.72, 0.24);
  k.slab(WHITE, [[-3.9, 32.1], [3.9, 32.1], [0, 33.9]], back, 0, true);
  for (const s of [-1, 1]) k.slab(LEAD, [[0, 34.1], [s * 4.2, 32.29], [s * 4.2, 32.35], [0, 34.17]], back - 0.05, 0.78, true);
  k.box(BUFF, -0.42, 0.42, 34, 35, -0.5, 0.34);
  k.box(BUFF, -0.52, 0.52, 34.98, 35.12, -0.6, 0.44);
  k.box(BUFF, -0.52, 0.52, 34, 34.2, -0.6, 0.44);
  k.at(0, 36.55, -0.08, 0, () => {
    k.lathe(GOLD, [[0.2, -1.43], [0.1, -1.3], [0.06, -1]], 0, 0, 12);
    k.arc(GOLD, 0, 0, 0.62, 0.7, -0.05, 0.05, 0, 2 * Math.PI, 48);
    k.at(0, 0, 0, Math.PI, () => k.arc(GOLD, 0, 0, 0.62, 0.7, -0.05, 0.05, 0, 2 * Math.PI, 48));
    for (let i = 0; i < 48; i++) { const a = (i * Math.PI) / 24, r = [1.14, 0.86, 1, 0.86][i % 4]; k.limb(GOLD, [Math.cos(a) * 0.68, Math.sin(a) * 0.68, 0], [Math.cos(a) * r, Math.sin(a) * r, 0], 0.028, 0.005, 4); }
    const bar = (x0: number, x1: number, y: number, v: number) => k.box(GOLD, x0, x1, y, v, -0.03, 0.03);
    const post = (x: number) => { bar(x - 0.035, x + 0.035, -0.26, 0.26); bar(x - 0.08, x + 0.08, -0.28, -0.24); bar(x - 0.08, x + 0.08, 0.24, 0.28); };
    [-0.4, -0.16, 0.16].forEach(post);
    bar(-0.16, 0.16, -0.02, 0.03);
    bar(-0.02, 0.02, 0.03, 0.46);
    bar(-0.1, 0.1, 0.32, 0.36);
    k.smooth(() => {
      const c = (i: number): V3 => { const t = i / 14; const a = t < 0.5 ? 0.6 + t * 2 * 4.1 : 1.56 - (t - 0.5) * 2 * 4.1; return [0.42 + Math.cos(a) * 0.11, (t < 0.5 ? 0.13 : -0.13) + Math.sin(a) * 0.13, 0]; };
      for (let i = 0; i < 14; i++) k.limb(GOLD, c(i), c(i + 1), 0.035, 0.035, 6);
    }, 60);
    for (const x of [-0.13, 0, 0.13]) k.limb(GOLD, [0, -0.52, 0], [x, -0.34, 0], 0.012, 0.022, 5);
  });
}

function tower(k: Kit) {
  const a = 3.4;
  k.ring(4, a, (i) => {
    const o: Opening = { x: 0, y: 25.35, w: 1.75, h: 4.3, top: 'round', fill: SLATS, bars: [1, 18], bar: '#54463b', deep: 0.4 };
    k.wall(WHITE, -a, a, i ? MID : ATTIC, 31.2, 0, [o]);
    k.surround(BUFF, o, 0.2, 0, 0.1, true);
    for (const s of [-1, 1]) k.box(BUFF, s * 1.02 - 0.2, s * 1.02 + 0.2, 28.65, 28.8, 0, 0.18);
    k.slab(BUFF, [[-0.1, 29.6], [0.1, 29.6], [0.15, 29.98], [-0.15, 29.98]], 0, 0.18);
    k.box(BUFF, -1.25, 1.25, 25.15, 25.35, 0, 0.22);
    for (let j = 0; j < 6; j++) k.lathe(BUFF, [[0.1, 25.35], [0.1, 25.43], [0.06, 25.48], [0.12, 25.72], [0.12, 25.8], [0.055, 26.06], [0.1, 26.14], [0.1, 26.2]], -0.72 + j * 0.288, 0.08, 10);
    k.box(BUFF, -1.05, 1.05, 26.2, 26.36, -0.1, 0.24);
    for (const s of [-1, 1]) k.pilaster(BUFF, s * 2.72, ATTIC, 31.2, 1.15, 0, 0.2, 'corinth', CAP);
  });
  k.mould(BUFF, [[-a, a], [a, a], [a, -a], [-a, -a]], [[0, 31.2], [0.22, 31.2], [0.22, 31.4], [0.28, 31.44], [0.28, 31.54], [0.2, 31.58], [0.2, 31.76], [0.3, 31.84], [0.55, 31.92], [0.6, 32.04], [0.68, EAVES]], true);
  k.mould(DARK, [[-a, a], [a, a], [a, -a], [-a, -a]], [[0.7, EAVES - 0.04], [0.72, EAVES + 0.06], [-0.9, EAVES + 0.42]], true);
  const eight = (t: string, prof: V2[]) => k.mould(t, ngon(8, 1), prof.map(([r, y]): V2 => [r - 1, y]), true);
  eight(DARK, [[3.35, 32.3], [3.35, 32.5], [3.2, 32.6], [2.85, 33.6], [2.6, 34.15], [2.72, 34.25], [2.72, 34.4], [2.45, 34.5], [2.4, 34.95], [2.6, 35.05], [2.6, 35.2]]);
  k.ring(8, 2.98, () => k.at(0, 0, 0, 0, () => {
    // sunk triangles on the skirt
    const z = (y: number) => 3.2 - ((y - 32.6) / 1.0) * 0.35 - 2.98 + 0.03;
    k.tri(COPPER, [-0.75, 32.78, z(32.78)], [0.75, 32.78, z(32.78)], [0, 33.42, z(33.42)]);
  }));
  // bulb with gadroons
  const bulb: V2[] = [[2.5, 35.2], [2.78, 35.42], [3, 35.85], [3.1, 36.4], [3.12, 36.95], [3.02, 37.5], [2.8, 38.05], [2.5, 38.55], [2.2, 38.95], [2.05, 39.2]];
  k.smooth(() => {
    const n = 96;
    const at = (i: number, [r, y]: V2): V3 => {
      const t = ((i / n) * 2 * Math.PI) % (Math.PI / 4);
      const flat = Math.cos(Math.PI / 8) / Math.cos(t - Math.PI / 8);
      const q = r * (0.55 + 0.45 * flat * 1.04) * (1 + 0.022 * Math.abs(Math.cos((i / n) * 24 * Math.PI)));
      const a = (i / n) * 2 * Math.PI + Math.PI / 8;
      return [Math.sin(a) * q, y, Math.cos(a) * q];
    };
    for (let j = 0; j + 1 < bulb.length; j++) for (let i = 0; i < n; i++) k.quad(COPPER, at(i, bulb[j]), at(i + 1, bulb[j]), at(i + 1, bulb[j + 1]), at(i, bulb[j + 1]));
  }, 35);
  eight(DARK, [[2.05, 39.15], [2.2, 39.25], [2.2, 39.45], [1.85, 39.7], [1.7, 40.3], [1.65, 40.55], [1.85, 40.65], [1.85, 40.85], [1.2, 40.9]]);
  k.ring(4, 1.8, () => { for (const s of [-1, 1]) k.at(s * 0.11, 40.05, 0.03, 0, () => k.arc(GOLD, 0, 0, 0.06, 0.1, -0.02, 0.02, 0, 2 * Math.PI, 16)); });
  k.ring(8, 1.28, () => {
    k.wall(DARK, -0.55, 0.55, 40.85, 43.5, 0, [{ x: 0, y: 41.2, w: 0.5, h: 1.7, top: 'round', fill: '#1c2422', deep: 0.18 }]);
    k.box(DARK, -0.4, 0.4, 41.05, 41.18, 0, 0.12);
    k.at(0.53, 0, 0, Math.PI / 8, () => {
      k.box(DARK, -0.17, 0.17, 40.85, 41.1, -0.1, 0.4);
      k.lathe(DARK, [[0.13, 41.1], [0.11, 41.2], [0.1, 42.9], [0.15, 42.98]], 0, 0.22, 10);
      k.box(DARK, -0.17, 0.17, 42.98, 43.4, -0.1, 0.4);
    });
  });
  eight(DARK, [[1.3, 43.35], [1.75, 43.4], [1.75, 43.6], [2.05, 43.8], [2.1, 43.98], [1.8, 44.1], [1.5, 44.6], [1.4, 45.1], [1.45, 45.2], [1.45, 45.3]]);
  eight(COPPER, [[1.42, 45.3], [1.05, 45.55], [0.86, 45.95], [0.72, 46.8], [0.56, 47.9], [0.4, 49], [0.26, 50.1]]);
  k.lathe(GOLD, [[0.3, 50.05], [0.32, 50.15], [0.16, 50.3], [0.14, 50.55], [0.36, 50.75], [0.5, 51.05], [0.5, 51.3], [0.36, 51.55], [0.44, 51.6], [0.46, 51.72], [0.4, 51.95], [0.2, 52.15], [0.08, 52.25]], 0, 0, 16);
  for (let i = 0; i < 8; i++) { const c = (i * Math.PI) / 4; k.limb(GOLD, [Math.sin(c) * 0.42, 51.62, Math.cos(c) * 0.42], [Math.sin(c) * 0.52, 51.98, Math.cos(c) * 0.52], 0.06, 0.03, 6); }
  k.box(GOLD, -0.05, 0.05, 52.2, 54.6, -0.04, 0.04);
  for (const [y, w] of [[53.95, 0.36], [53.3, 0.56]]) {
    k.box(GOLD, -w, w, y - 0.05, y + 0.05, -0.04, 0.04);
    for (const s of [-1, 1]) k.box(GOLD, s * w - 0.04, s * w + 0.04, y - 0.12, y + 0.12, -0.045, 0.045);
  }
  k.box(GOLD, -0.12, 0.12, 54.54, 54.62, -0.045, 0.045);
}

export function buildJesuitFront(k: Kit) {
  lowerStorey(k);
  portal(k);
  entablature(k, 11.2, MID);
  upperStorey(k);
  entablature(k, 20.98, TOP);
  parapet(k);
  gable(k);
  for (const s of [-1, 1]) k.at(s * TOWER, 0, -3.4, 0, () => tower(k));
}

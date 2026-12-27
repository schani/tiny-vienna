import { block, foliage, type Plan } from './edgeKit';
import { SCHOEN, SCHOEN_COURTS, SCHOEN_RING } from './edgeRoofs';
import type { Part, Win } from './iconicKit';
import { frame, shell } from './palaceKit';
import { Lean } from './westKit';

/**
 * Palais Schönborn-Batthyány, Renngasse 4.
 * Front measured from Commons "WienPalaisBatthyanySchoenborn"; outline from OpenStreetMap, roofs and heights from the city's LOD2.1 model.
 * Court and back are plain: no photograph of them was used.
 */
const PALE = '#ddd8c8';
const TRIM = '#e6e2d4';
const GREY = '#b3a78f';
const DARK = '#9c917b';
const SASH = '#f1f0ea';
const OAK = '#4a3527';
const TILE = 'tile#a35a42';
const LEAD = 'seam#7d8280';

const EAVES = 19.9;
const STRING = 7.8;
const MID = 22.6;
/** half width of the light middle part */
const HALF = 10.1;
/** sill, top and width of the windows from the ground up */
const ROWS: Array<[number, number, number]> = [[1.2, 3.1, 1.6], [4, 7.1, 1.6], [9.1, 12.4, 1.65], [16, 17.8, 1.65]];

function part(p: Part, wall: string, trim: string, a: number, b: number, xs: number[], z: number, skip: number[]) {
  const wins = (r: number) => xs.filter((_, i) => r > 1 || !skip.includes(i)).map((x): Win => ({ x, w: ROWS[r][2], lo: ROWS[r][0], hi: ROWS[r][1] }));
  p.wall(wall, a, b, 0.2, 3.5, wins(0), z, 0.3);
  p.wall(wall, a, b, 3.5, STRING, wins(1), z, 0.3);
  p.wall(wall, a, b, STRING, 14.4, wins(2), z, 0.3);
  p.wall(wall, a, b, 14.4, EAVES, wins(3), z, 0.25);
  for (const r of [0, 1, 2, 3]) for (const w of wins(r)) {
    p.pane(w, z - 0.14, SASH, 3, r === 1 || r === 2 ? 6 : 4, 0.07);
    p.surround(trim, w, z, 0.16, 0.07, 0.16);
    if (r === 2) {
      for (const s of [-1, 1]) p.box(trim, w.x + s * 0.98 - 0.1, w.x + s * 0.98 + 0.1, 12.5, 13.1, z, z + 0.24);
      p.box(trim, w.x - 0.85, w.x + 0.85, 12.6, 13, z, z + 0.08);
      p.hood(trim, w.x, 1.15, 13.05, z, 0, 0.42);
    }
  }
  p.box(trim, a, b, STRING - 0.3, STRING, z, z + 0.14);
  p.box(trim, a, b, STRING, STRING + 0.25, z, z + 0.24);
  p.box(DARK, a, b, 0.2, 0.7, z, z + 0.1);
}

function portal(p: Part, x: number, z: number) {
  const gate: Win = { x, w: 2.5, lo: 0.2, hi: 5.4, arch: true };
  p.wall(TRIM, x - 2.6, x + 2.6, 0.2, 7.2, [gate], z + 0.75, 0.75);
  for (const s of [-1, 1]) p.box(TRIM, x + s * 2.6 - 0.02, x + s * 2.6 + 0.02, 0.2, 7.2, z, z + 0.75);
  p.pane(gate, z + 0.05, OAK, 2, 4, 0.14, '#553c2c');
  p.surround(TRIM, gate, z + 0.75, 0.2, 0.1, 0);
  shell(p, TRIM, x, 5.55, z + 0.8, 0.5);
  for (const s of [-1, 1]) {
    for (const d of [1.7, 2.45]) {
      p.box(TRIM, x + s * d - 0.36, x + s * d + 0.36, 0.2, 1.2, z, z + 1.5);
      p.column(TRIM, x + s * d, z + 1.12, 1.2, 6.7, 0.28, 10);
    }
    p.box(TRIM, x + s * 2.07 - 0.85, x + s * 2.07 + 0.85, 6.7, 7.4, z, z + 1.55);
    // side door, oval niche for a vase
    const n = x + s * 4.05;
    p.flat(OAK, n - 0.55, n + 0.55, 0.2, 2.9, z + 0.03);
    p.surround(TRIM, { x: n, w: 1.1, lo: 0.2, hi: 2.9 }, z, 0.2, 0.1, 0);
    const oval = Array.from({ length: 14 }, (_, i): [number, number] => [n + Math.cos((i * Math.PI) / 7) * 0.72, 5.3 + Math.sin((i * Math.PI) / 7) * 1.35]);
    p.prism(TRIM, oval.map(([u, v]): [number, number] => [n + (u - n) * 1.22, 5.3 + (v - 5.3) * 1.14]), z, z + 0.08);
    p.prism(DARK, oval, z + 0.08, z + 0.1);
  }
  p.box(TRIM, x - 1.3, x + 1.3, 6.7, 7.4, z, z + 1.3);
  p.box(TRIM, x - 3, x + 3, 7.4, 7.75, z, z + 1.8, true);
  p.balustrade(TRIM, x - 2.9, x + 2.9, 7.75, 0.95, z + 1.6, 0.34, 0.24);
}

function front(p: Part, len: number) {
  const step = 4.02;
  const xs = Array.from({ length: 11 }, (_, i) => MID + (i - 5) * step);
  part(p, GREY, DARK, 0, MID - HALF, xs.slice(0, 3), 0, []);
  part(p, GREY, DARK, MID + HALF, len, xs.slice(8), 0, []);
  for (const [a, b] of [[0, MID - HALF], [MID + HALF, len]]) for (let y = 1.1; y < 18.4; y += 0.62) {
    const cut = xs.filter((x) => x > a && x < b);
    let from = a;
    for (const x of [...cut, b + 1.05]) {
      p.flat('#968b76', from, Math.min(b, x - 1.05), y, y + 0.05, 0.012);
      from = x + 1.05;
    }
  }
  const z = 0.35;
  part(p, PALE, TRIM, MID - HALF, MID + HALF, xs.slice(3, 8), z, [1, 2, 3]);
  for (const s of [-1, 1]) p.box(PALE, MID + s * HALF - 0.02, MID + s * HALF + 0.02, 0.2, EAVES, 0, z);
  portal(p, MID, z);
  // giant pilasters with leafy capitals, panels of stucco over the windows
  for (let i = 0; i < 6; i++) {
    const x = Math.min(MID + HALF - 0.55, Math.max(MID - HALF + 0.55, MID + (i - 2.5) * step));
    p.box(TRIM, x - 0.55, x + 0.55, STRING + 0.25, 8.9, z, z + 0.28);
    p.prism(TRIM, [[x - 0.32, 8.9], [x + 0.32, 8.9], [x + 0.48, 15.6], [x - 0.48, 15.6]], z, z + 0.2);
    foliage(p, TRIM, x, 16.7, 1.3, 2, z + 0.24);
    p.box(TRIM, x - 0.6, x + 0.6, 17.9, 18.2, z, z + 0.36);
  }
  xs.slice(3, 8).forEach((x, i) => {
    if (i === 2) return;
    frame(p, TRIM, x - 0.95, x + 0.95, 13.6, 15.5, z, 0.1, 0.06);
    foliage(p, TRIM, x, 14.55, 1.5, 1.3, z + 0.05);
  });
  p.run([[0, 0], [MID - HALF, 0], [MID - HALF, z], [MID + HALF, z], [MID + HALF, 0], [len, 0]], [[0.02, 18.3], [0.14, 18.4], [0.14, 18.9], [0.35, 19.1], [0.7, 19.5], [0.8, EAVES], [-0.6, EAVES + 0.25]], [GREY, GREY, GREY, GREY, GREY, LEAD]);
}

export function buildSchoenborn(): Part {
  const p = new Lean();
  const r = SCHOEN_RING;
  const plan: Plan = { wall: '#d5cdba', sash: SASH, rows: ROWS, bay: 4 };
  block(p, { ring: r, courts: SCHOEN_COURTS, faces: SCHOEN, tile: (_f, s) => (s > 0.15 ? TILE : undefined), flat: LEAD, wall: '#d5cdba', base: 14, fronts: [16, 17, 18, 19, 20], street: plan, yard: plan });
  p.on(r[16], r[21], front);
  return p;
}

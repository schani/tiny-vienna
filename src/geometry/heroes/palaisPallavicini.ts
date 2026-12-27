import type { BuildingRecord, Pt2 } from '../../types';
import { Part, type V3, type Win } from './iconicKit';
import { along, bands, court, frame, meets, onEdge, passage, roof, scroll, swag } from './palaceKit';
import { PALLAVICINI } from './palaceRoofs';

/**
 * Palais Pallavicini, Josefsplatz 5 (Ferdinand von Hohenberg 1784, caryatids and attic figures by Franz Anton Zauner in sculpture/works/palace-pallavicini.ts).
 * Front from Commons "Palais Pallavicini1", porch from "Karyatiden Palais Pallavicini Wien 2019 a",
 * colours from reference/streets/josefsplatz/1 (2022); roof from the city's LOD2.1 model and the 2025 orthophoto.
 */
const WALL = '#e6dfd0';
const TRIM = '#d2c8b0';
const BAND = '#dfd7c5';
const FOOT = '#b7b2a6';
const WHITE = '#f1f0ea';
const COPPER = 'seam#86c3a4';
const TILE = 'tile#7d4a3c';
const TILE_COURT = 'tile#b2694c';
const FRAME = '#d9d4c8';
const CREST = '#ebe7dd';
const OAK = '#7a4027';
const LEAD = 'metal#8b959a';
const GLASS = '#4d565a';

const STRING = 5.55;

function mainWindow(p: Part, x: number, plain = false) {
  const w: Win = { x, w: 1.5, lo: 9.7, hi: 13.1 };
  p.pane(w, -0.22, WHITE, 2, 4, 0.08, GLASS);
  p.surround(TRIM, w, 0, 0.2, 0.09, 0);
  p.box(TRIM, x - 1.12, x + 1.12, 9.42, 9.7, 0, 0.24);
  if (plain) return;
  // relief under the sill between two blocks
  p.box(TRIM, x - 0.98, x + 0.98, 8.5, 9.42, 0, 0.06);
  swag(p, BAND, x - 0.7, x + 0.7, 9.2, 0.06, 0.25, 0.13, 5);
  for (const s of [-1, 1]) {
    scroll(p, TRIM, x + s * 1.02, 8.55, 9.42, 0, 0.2, 0.22);
    scroll(p, TRIM, x + s * 1.06, 12.7, 13.95, 0, 0.38, 0.24);
  }
  p.box(TRIM, x - 1.02, x + 1.02, 8.35, 8.5, 0, 0.16);
  p.box(TRIM, x - 0.9, x + 0.9, 13.3, 13.9, 0, 0.08);
  p.dentils(BAND, x - 0.75, x + 0.75, 13.45, 13.75, 0.08, 0.14, 0.3, 0.2);
  p.hood(TRIM, x, 1.28, 13.95, 0, 1, 0.5, 0.72);
}

function front(p: Part, len: number, xs: number[], gate = -1, plain = false) {
  const door: Win[] = gate >= 0 ? [{ x: xs[gate], w: 2.9, lo: 0.2, hi: 4.45 }] : [];
  const cafe = gate >= 0 ? xs.length - 1 : -1;
  const low = xs.flatMap((x, i): Win[] => (i === gate ? [] : [{ x, w: 1.7, lo: i === cafe ? 0.2 : 1, hi: 3.75 }]));
  const mezz = xs.map((x): Win => ({ x, w: 1.35, lo: 6.05, hi: 7.95 }));
  const main = xs.map((x): Win => ({ x, w: 1.5, lo: 9.7, hi: 13.1 }));
  p.wall(BAND, 0, len, 0.2, STRING - 0.5, [...door, ...low], 0, 0.3);
  p.wall(WALL, 0, len, STRING - 0.5, 8.3, mezz, 0, 0.24);
  p.wall(WALL, 0, len, 8.3, 17.4, main, 0, 0.24);
  p.box(FOOT, 0, door.length ? door[0].x - 1.45 : len, 0.2, 0.72, 0, 0.16);
  if (door.length) p.box(FOOT, door[0].x + 1.45, len, 0.2, 0.72, 0, 0.16);
  const cut = [...door, ...low].map((w) => ({ ...w, w: w.w + 0.3 }));
  bands(p, TRIM, 0, len, 0.8, 4.85, 0, 0.13, 0.5, cut, 0.12);
  p.run([[0, 0], [len, 0]], [[0.02, STRING - 0.45], [0.16, STRING - 0.4], [0.2, STRING - 0.22], [0.36, STRING - 0.12], [0.36, STRING], [0, STRING + 0.12]], TRIM);
  low.forEach((w) => {
    p.pane({ ...w, lo: Math.max(1, w.lo) }, -0.26, WHITE, 2, 0, 0.1, GLASS);
    if (w.lo < 0.5) p.box('#3a3230', w.x - 0.85, w.x + 0.85, 0.2, 2.9, -0.28, -0.24);
    // key blocks run up through the joints
    p.box(TRIM, w.x - 0.28, w.x + 0.28, 3.75, 4.85, 0, 0.2);
    p.box(TRIM, w.x - 1, w.x + 1, 0.86, 1, 0, 0.2);
  });
  mezz.forEach((w) => {
    p.pane(w, -0.2, WHITE, 2, 0, 0.08, GLASS);
    p.surround(TRIM, w, 0, 0.16, 0.07, 0.12);
  });
  xs.forEach((x) => mainWindow(p, x, plain));
  p.dentils(TRIM, 0, len, 17.72, 17.95, 0, 0.3, 0.42, 0.24);
}

/** porch on four figures with a parted pediment */
function portal(p: Part, x: number) {
  for (const s of [-1, 1]) {
    const c = x + s * 2.02;
    p.box(FRAME, c - 0.62, c + 0.62, 0.2, 1.2, 0, 1.75);
    p.box(FRAME, c - 0.7, c + 0.7, 1.2, 1.36, 0, 1.83);
    p.box(FRAME, c - 0.6, c + 0.6, 1.36, 4.45, 0, 0.16);
    // curved half gable with its metal back
    const n = 7;
    const at = (i: number): Pt2 => [x + s * (2.75 - (1.75 * i) / n), 5.5 + 1.15 * Math.sin((i / n) * 1.45)];
    for (let i = 0; i < n; i++) {
      const [a, b] = [at(i), at(i + 1)];
      const o: Pt2[] = [[a[0], a[1] - 0.02], [a[0], a[1] + 0.16], [b[0], b[1] + 0.16], [b[0], b[1] - 0.02]];
      p.prism(FRAME, s < 0 ? o.reverse() : o, 0, 1.95);
      const q: Pt2[] = [[a[0], 5.45], [a[0], a[1]], [b[0], b[1]], [b[0], 5.45]];
      p.prism(FRAME, s < 0 ? q.reverse() : q, 0, 1.45);
      p.up(LEAD, [a[0], a[1] + 0.18, 0], [b[0], b[1] + 0.18, 0], [b[0], b[1] + 0.18, 2]);
      p.up(LEAD, [a[0], a[1] + 0.18, 0], [b[0], b[1] + 0.18, 2], [a[0], a[1] + 0.18, 2]);
    }
  }
  p.box(FRAME, x - 2.62, x + 2.62, 4.45, 4.95, 0, 1.75);
  p.dentils(FRAME, x - 2.6, x + 2.6, 4.95, 5.12, 0, 1.85, 0.3, 0.16);
  p.box(FRAME, x - 2.8, x + 2.8, 5.12, 5.4, 0, 2);
  p.box(LEAD, x - 2.7, x + 2.7, 5.4, 5.46, 0, 1.9);
  // the oak leaves of the gate stand open
  p.wall('#c9c0b2', x - 1.45, x + 1.45, 0.2, 4.45, [{ x, w: 2.7, lo: 0.2, hi: 4.35, arch: true }], -0.3, 0.1);
  for (const s of [-1, 1]) {
    p.box(OAK, x + s * 1.3 - 0.06, x + s * 1.3 + 0.06, 0.25, 2.95, -1.9, -0.5, true);
    for (const y of [0.5, 1.7]) p.box('#5f382a', x + s * 1.2 - 0.05, x + s * 1.2 + 0.05, y, y + 1, -1.7, -0.7, true);
  }
}

/** tablet with the year, under the eagle and between the resting figures */
function crest(p: Part, x: number, y: number) {
  p.box('#e3dfd3', x - 1.55, x + 1.55, y, y + 1.35, -0.5, 0.18);
  p.box(CREST, x - 1.7, x + 1.7, y + 1.35, y + 1.55, -0.6, 0.26);
  p.box(CREST, x - 1.65, x + 1.65, y - 0.02, y + 0.16, -0.5, 0.26);
  for (const [w, h] of [[1.42, 0.24], [1.24, 0.12]]) {
    frame(p, CREST, x - w, x + w, y + h + 0.08, y + 1.35 - h + 0.06, 0.18, 0.06, 0.05);
  }
  p.text('#6f5d33', 'MDCCLXXXIII', x, y + 0.53, 0.32, 0.18, 0.02);
}

/** parapet over the copper slope, pierced by balusters over the axes in `open` */
function parapet(p: Part, len: number, open: number[], y0: number, y1: number, z: number) {
  const cuts = open.map((x): [number, number] => [x - 0.85, x + 0.85]);
  let s = 0;
  for (const [a, b] of [...cuts, [len, len]]) {
    p.box(WALL, s, a, y0, y1 - 0.14, z - 0.35, z, true);
    if (b > a) {
      p.box(WALL, a, b, y0, y0 + 0.3, z - 0.35, z, true);
      for (let i = 0; i < 6; i++) p.lathe(TRIM, [[0.07, y0 + 0.3], [0.12, y0 + 0.55], [0.06, y1 - 0.14]], a + ((i + 0.5) * (b - a)) / 6, z - 0.17, 5);
    }
    s = b;
  }
  p.box(TRIM, 0, len, y1 - 0.14, y1, z - 0.42, z + 0.07, true);
}

export function buildPallavicini(b: BuildingRecord): Part {
  const p = new Part();
  const o = b.outer;
  const [north, south, back] = [o[0], o[1], o[12]];

  const bay = 4.4;
  p.on(north, south, (q, len) => {
    const xs = Array.from({ length: 11 }, (_, i) => len / 2 + (i - 5) * bay);
    front(q, len, xs, 5);
    portal(q, len / 2);
    parapet(q, len, [0, 1, 2, 3, 7, 8, 9, 10].map((i) => xs[i]), 19.35, 20.65, 0);
    const c = new Part();
    crest(c, 0, 0);
    q.add(c, len / 2, 19.6, 0.05, 0, 1.22);
  });
  p.on(back, north, (q, len) => {
    const n = Math.round(len / bay);
    front(q, len, Array.from({ length: n }, (_, i) => ((i + 0.5) * len) / n), -1, true);
    parapet(q, len, [], 19.35, 20.65, 0);
  });

  p.run([back, north, south], [[0, 17.3], [0.08, 17.35], [0.1, 17.7], [0.3, 17.75], [0.34, 18], [0.95, 18.15], [1, 18.45], [1.18, 18.6], [1.22, 18.72], [0.7, 18.95], [0.3, 19.2], [0.05, 19.45]],
    [...Array(8).fill(TRIM), ...Array(3).fill(COPPER)]);

  roof(p, PALLAVICINI, 18.6, (f: V3[], s) => {
    if (s < 0.1) return undefined;
    // slopes to the streets are old brown tiles, those to the court newer
    const x = f.reduce((a, v) => a + v[0], 0) / f.length;
    const z = f.reduce((a, v) => a + v[1], 0) / f.length;
    return x < -176 || z < -84 ? TILE : TILE_COURT;
  }, 'seam#8d9190', WALL);

  // solar panels on the flat ridge, chimneys beside them
  const ry = Math.atan2(north[1] - south[1], south[0] - north[0]);
  for (let i = 0; i < 17; i++) {
    const t = i / 16;
    const q = new Part();
    q.quad('metal#1f2a3a', [-0.6, 0.15, 1.25], [0.6, 0.45, 1.25], [0.6, 0.45, -1.25], [-0.6, 0.15, -1.25]);
    q.box('#8d9190', 0.55, 0.6, 0, 0.45, -1.2, 1.2, true);
    p.add(q, -176 + 7.6 * t, 24.8, -73 + 23.5 * t, ry);
  }
  for (const [x, z] of [[-171.6, -73.5], [-169.2, -66], [-167, -58.5], [-164.8, -51], [-162.6, -43.5]]) p.chimney(x, z, 23, 26, 1.7, 0.7, ry, '#c9bfae');
  p.chimney(-173.6, -36.5, 20, 25.4, 1.6, 1.4, ry, '#dcd8cd');

  const gate = along(north, south, Math.hypot(south[0] - north[0], south[1] - north[1]) / 2, -0.3);
  const inner = meets(gate, along(north, south, Math.hypot(south[0] - north[0], south[1] - north[1]) / 2, -9), b.holes[0]);
  passage(p, gate, inner, 2.9, 4.45, '#c9c0b2');
  for (const h of b.holes) {
    court(p, h, (q, len, a, c) => {
      const s = onEdge(a, c, inner);
      const n = Math.max(1, Math.round(len / 3.6));
      const xs = Array.from({ length: n }, (_, k) => ((k + 0.5) * len) / n);
      const rows: Array<[number, number, number]> = [[1.2, 3.6, 1.4], [6, 7.9, 1.2], [9.7, 12.8, 1.35], [14.6, 16.4, 1.2]];
      rows.forEach(([lo, hi, w], r) => {
        const wins = xs.filter((x) => r || s < 0 || Math.abs(x - s) > 2.3).map((x): Win => ({ x, w, lo, hi }));
        if (!r && s > 0) wins.push({ x: s, w: 2.9, lo: 0.2, hi: 4.45, arch: true });
        q.wall('#cdc3b4', 0, len, r ? rows[r][0] - 0.7 : 0.2, r < 3 ? rows[r + 1][0] - 0.7 : 18.8, wins, 0, 0.2);
        wins.filter((v) => v.lo > 0.5).forEach((v) => q.pane(v, -0.18, WHITE, 2, 0, 0.08, GLASS));
      });
      q.box('#bfb5a6', 0, len, 5, 5.2, 0, 0.12);
      q.box('#bfb5a6', 0, len, 18, 18.4, 0, 0.35);
    });
    p.volume(h, 0, 0.24, '#b3ab9b', null);
  }
  for (let i = 1; i < 12; i++) p.on(o[i], o[i + 1], (q, len) => q.flat('#c2b8a9', 0, len, 0.2, 18.8, 0));
  return p;
}

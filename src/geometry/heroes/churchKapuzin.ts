import type { Kit, Opening, V2 } from './churchKit';
import { band, cornice, dormer, flags, ngon } from './churchKit';
import { LINES, SHAPES } from './kapuzinFresco';
import { paint } from './painting';

const WALL = '#d99873';
const WING = '#ecebe6';
const SIDE = '#e6dfc8';
const COPING = '#55534f';
const FRESCO = '#b87748';
const STONE = 'limestone:#c9bca2';
const FRAME = '#d3cab8';
const TILE = 'tile:#8d4a38';
const TILE_DARK = 'tile:#6e4236';
const CROSS = '#8f2f26';
const IRON = '#2f3236';
const GLASS = 'glass:#4a4a4c';
const BAR = '#6f6c68';
const COPPER = 'sheet:#8fbfa8';
const CREAM = '#dcbf98';

/** axis of nave and gable */
const M = 2.1;
const [X0, X1, ZF, ZB] = [-5.9, 10.1, 12.1, -12.9];
const [EAVES, TOP] = [13, 24.4];

const PAINT: Record<string, string> = { robe: '#bd9068', light: '#deb884', edge: '#8a4a3b', skin: '#b98d74', hair: '#5f3230', hairl: '#a07455', sash: '#7b4528', blue: '#596a93', sky: '#8f9dba', plum: '#7a4246', wing: '#b17c5a', green: '#74745a', slate: '#525c57', band: '#a47a66', ground: '#a67a4e', ember: '#b2683b', dark: '#4b3130', bar: '#4c5647' };

/** painting on the gable: Christ and Mary beside the cross, Francis kneeling below, angels */
function fresco(k: Kit) {
  const s = (y: number) => ((25.6 - y) * 7.9) / 11.4;
  k.sheet(FRESCO, [[-s(15.1), 15.1], [-3.35, 14.6], [-2.77, 14.1], ...Array.from({ length: 19 }, (_, i): V2 => { const a = Math.PI * (0.8 - i / 30); return [Math.cos(a) * 2.2, 11.7 + Math.sin(a) * 2.2]; }), [3.26, 14.6], [s(14.9), 14.9], [0, 25.4]], [], 0.02);
  paint(k, PAINT, SHAPES, LINES, 0.02, 0.045);
}

function front(k: Kit) {
  const w = 8;
  const rose: Opening = { x: 0, y: 9.55, w: 4.3, h: 4.3, top: 'oval', fill: null, deep: 0.02 };
  const sides = [-4.35, 4.35].map((x): Opening => ({ x, y: 7, w: 1.55, h: 3.4, top: 'round', fill: GLASS, bars: [4, 8], bar: BAR, deep: 0.5 }));
  k.wall(WALL, -w, w, 0.2, 14.2, 0, [rose, ...sides], [[-w, 0.2], [w, 0.2], [w, 14.2], [0, 25.6], [-w, 14.2]]);
  // round window in a splayed stone reveal
  k.smooth(() => {
    for (let i = 0; i < 48; i++) {
      const p = (r: number, j: number, z: number): [number, number, number] => [Math.cos((j / 48) * 2 * Math.PI) * r, 11.7 + Math.sin((j / 48) * 2 * Math.PI) * r, z];
      k.quad(FRAME, p(2.15, i, 0.03), p(2.15, i + 1, 0.03), p(1.5, i + 1, -0.75), p(1.5, i, -0.75));
    }
  });
  k.arc(FRAME, 0, 11.7, 2.12, 2.3, 0, 0.1, 0, 2 * Math.PI, 48);
  k.arc(GLASS, 0, 11.7, 0, 1.52, -0.8, -0.75, 0, 2 * Math.PI, 48);
  for (const d of [-0.9, -0.45, 0, 0.45, 0.9]) {
    const l = Math.sqrt(1.5 ** 2 - d * d);
    k.box(BAR, d - 0.03, d + 0.03, 11.7 - l, 11.7 + l, -0.75, -0.7);
    k.box(BAR, -l, l, 11.7 + d - 0.03, 11.7 + d + 0.03, -0.75, -0.7);
  }
  for (const o of sides) {
    k.surround(FRAME, o, 0.32, 0, 0.12, true);
    k.box(FRAME, o.x - 1.2, o.x + 1.2, 6.65, 7, 0, 0.22);
  }
  fresco(k);
  for (const [a, b, c, d] of [[-0.32, 0.32, 15.2, 23.7], [-1.8, 1.8, 21.7, 22.35]]) k.box(CROSS, a, b, c, d, 0.05, 0.4);
  for (const x of [-1.2, 1.2]) k.box('#7d2620', x - 0.02, x + 0.02, 21.7, 22.36, 0.4, 0.42);
  for (let y = 16; y < 23.5; y += 1.4) k.box('#7d2620', -0.33, 0.33, y, y + 0.05, 0.4, 0.42);
  // plinth, verge
  for (const [a, b] of [[-w, -3.25], [3.25, w]]) {
    k.box(STONE, a, b, 0.2, 1.7, 0, 0.18);
    for (let x = a + 0.9; x < b; x += 1.1) k.box('#ab9f88', x, x + 0.04, 0.25, 1.65, 0.18, 0.19);
    k.box('#ab9f88', a, b, 0.95, 0.99, 0.18, 0.19);
  }
  for (const s of [-1, 1]) {
    k.slab('#9dbfae', [[0, 25.6], [s * (w + 0.12), 14.05], [s * (w + 0.12), 14.4], [0, 25.98]], -0.7, 0.16, true);
    k.at(s * w, 0, -0.35, (s * Math.PI) / 2, () => k.wall(WALL, -0.35, 0.35, 0.2, 14.2, 0, []));
    k.box(FRAME, s * w - 0.25, s * w + 0.25, 13.7, 14.2, -0.7, 0.2);
  }
  k.at(0, 0, -0.7, Math.PI, () => k.sheet(WALL, [[-w, EAVES], [w, EAVES], [w, 14.2], [0, 25.6], [-w, 14.2]], [], 0));
  flags(k, -5, 4.8);

  // porch
  const [p, d] = [3.25, 2.3];
  for (const [i, e] of [[0, 1.5], [1, 1.05], [2, 0.6]]) k.box('#b7aa94', -p - 0.5 + i * 0.2, p + 0.5 - i * 0.2, 0.2 + i * 0.15, 0.35 + i * 0.15, 0, d + e);
  const door: Opening = { x: 0, y: 0.65, w: 2.6, h: 4.5, top: 'round', fill: IRON, deep: 0.55 };
  k.at(0, 0, d, 0, () => {
    k.wall(WALL, -p, p, 0.3, 6, 0, [door]);
    k.surround(FRAME, door, 0.36, 0, 0.16, true);
    for (let x = -1.08; x <= 1.1; x += 0.36) k.box('#454a50', x - 0.02, x + 0.02, 0.65, 3.8, -0.55, -0.5);
    for (let y = 1; y < 3.9; y += 0.36) k.box('#454a50', -1.3, 1.3, y - 0.02, y + 0.02, -0.55, -0.5);
    k.box('#454a50', -1.3, 1.3, 3.75, 3.95, -0.55, -0.42);
    for (const x of [-0.75, 0, 0.75]) k.scroll('#5d626a', x, 4.35, 0.25, -0.54, -0.44);
    for (const s of [-1, 1]) k.box(STONE, s * 2.42 - 0.83, s * 2.42 + 0.83, 0.3, 1.7, 0, 0.12);
  });
  for (const s of [-1, 1]) k.at(s * p, 0, d / 2, (s * Math.PI) / 2, () => {
    const o: Opening = { x: 0, y: 4, w: 0.95, h: 0.95, top: 'oval', fill: GLASS, deep: 0.25 };
    const q: Opening = { x: 0, y: 0.5, w: 0.95, h: 2.1, fill: IRON, deep: 0.3 };
    k.wall(WALL, -d / 2, d / 2, 0.3, 6, 0, [o, q]);
    k.surround(FRAME, o, 0.16, 0, 0.08);
    k.surround(STONE, q, 0.2, 0, 0.1, true);
  });
  const path: V2[] = [[-p, 0], [-p, d], [p, d], [p, 0]];
  k.mould(FRAME, path, cornice(0.42, 5.9, 6.4));
  k.pediment(FRAME, WALL, -p - 0.45, p + 0.45, 6.35, 1.75, d + 0.05, d + 0.48, 0.22);
  for (const s of [-1, 1]) k.roof(COPPER, [[s * (p + 0.6), 6.62, d + 0.56], [0, 8.2, d + 0.56], [0, 8.2, 0], [s * (p + 0.6), 6.62, 0]]);
}

function body(k: Kit) {
  for (const [x, s] of [[X0, -1], [X1, 1]]) k.at(x, 0, 0, (s * Math.PI) / 2, () => {
    const [a, b] = [-s * ZF, -s * ZB].sort((p, q) => p - q);
    k.wall(SIDE, a, b, 0.2, EAVES, 0, s > 0 ? [{ x: 5, y: 9.3, w: 1.6, h: 2.4, top: 'round', fill: GLASS, bars: [3, 5], bar: BAR }] : []);
    k.mould(CREAM, [[a, 0], [b, 0]], cornice(0.55, EAVES - 0.6, EAVES));
  });
  k.at(M, 0, ZB, Math.PI, () => k.sheet(SIDE, [[-8, 0.2], [8, 0.2], [8, EAVES], [0, TOP - 0.1], [-8, EAVES]], [], 0));
  for (const s of [-1, 1]) k.roof(s < 0 ? TILE : TILE_DARK, [[M + s * 8.6, EAVES - 0.2, ZF - 0.6], [M + s * 8.6, EAVES - 0.2, ZB - 0.2], [M, TOP, ZB - 0.2], [M, TOP, ZF - 0.6]]);
  k.limb('#a55a44', [M, TOP + 0.02, ZF - 0.6], [M, TOP + 0.02, ZB - 0.2], 0.17, 0.17, 5);
  for (const s of [-1, 1]) for (const [z, y] of [[-6, 17], [4, 17], [-1, 20]]) k.at(M + s * (TOP - y) * 0.744, y, z, (s * Math.PI) / 2, () => dormer(k, '#8d5a4a', TILE, 0.7, 0.6, 0.9));

  // chapel wing with lunettes above the street wall
  const [a, f, r, T] = [-14.2, 4.3, -5.8, 20.3];
  const lunette = (x: number): Opening => ({ x, y: 7.9, w: 4, h: 2, top: 'round', fill: GLASS, bars: [8, 4], bar: BAR });
  const E = 12.3;
  k.at((a + X0) / 2, 0, f, 0, () => {
    const o = lunette(0.2);
    k.wall(WING, (a - X0) / 2, (X0 - a) / 2, 0.2, E, 0, [o]);
    k.surround(FRAME, o, 0.25, 0, 0.1, true);
  });
  k.at(a, 0, (f + r) / 2, -Math.PI / 2, () => {
    const o = lunette(0);
    k.wall(WING, (r - f) / 2, (f - r) / 2, 0.2, E, 0, [o]);
    k.surround(FRAME, o, 0.25, 0, 0.1, true);
  });
  k.at((a + X0) / 2, 0, r, Math.PI, () => k.wall(WING, (a - X0) / 2, (X0 - a) / 2, 0.2, E, 0, [lunette(0)]));
  k.mould(CREAM, [[X0, r], [a, r], [a, f], [X0, f]], cornice(0.5, E - 0.5, E));
  const y = E - 0.15;
  const [zm, xe] = [-0.75, -11.2];
  k.roof(TILE, [[a - 0.5, y, f + 0.5], [X0 + 5, y, f + 0.5], [X0 + 5, T, zm], [xe, T, zm]]);
  k.roof(TILE_DARK, [[a - 0.5, y, r - 0.5], [X0 + 5, y, r - 0.5], [X0 + 5, T, zm], [xe, T, zm]]);
  k.roof(TILE, [[a - 0.5, y, r - 0.5], [a - 0.5, y, f + 0.5], [xe, T, zm]]);
  k.limb('#a55a44', [xe, T, zm], [X0 + 5, T, zm], 0.15, 0.15, 5);
  for (const z of [f + 0.5, r - 0.5]) k.limb('#a55a44', [a - 0.5, y, z], [xe, T, zm], 0.13, 0.13, 4);
}

function wings(k: Kit) {
  // entrance to the imperial crypt
  k.edges([[X1, 12.3], [18.7, 14.9]], false, (l) => {
    const h = l / 2;
    const gate: Opening = { x: 1.3, y: 0.2, w: 3, h: 4.6, top: 'round', fill: '#24262a', deep: 0.5 };
    k.wall(WING, -h, h, 0.2, 8.6, 0, [gate]);
    k.surround(FRAME, gate, 0.42, 0, 0.16, true);
    k.surround('#e2dac8', gate, 0.12, 0.1, 0.22, true);
    for (let x = 0.1; x < 2.7; x += 0.4) k.box('#4a4e54', x - 0.03, x + 0.03, 0.2, 3.4, -0.5, -0.45);
    k.box('#4a4e54', -0.2, 2.8, 3.3, 3.5, -0.5, -0.4);
    for (const x of [0.7, 1.3, 1.9]) k.scroll('#5d626a', x, 3.95, 0.24, -0.49, -0.4);
    for (const [a, b] of [[-h, -0.65], [3.25, h]]) k.box(STONE, a, b, 0.2, 1.5, 0, 0.12);
    // sign: emblem above a line of capitals
    k.arc(IRON, 1.3, 7, 0.2, 0.34, 0, 0.08, 0, 2 * Math.PI, 12);
    k.box(IRON, 1.1, 1.5, 6.6, 6.72, 0, 0.08);
    for (let i = 0; i < 14; i++) {
      const x = -0.95 + i * 0.34;
      k.box(IRON, x, x + 0.07, 5.85, 6.3, 0, 0.07);
      k.box(IRON, x, x + 0.22, i % 3 === 0 ? 6.22 : 6.05, i % 3 === 0 ? 6.3 : 6.13, 0, 0.07);
      if (i % 2) k.box(IRON, x + 0.15, x + 0.22, 5.85, 6.3, 0, 0.07);
    }
    flags(k, -2.6, 4.9);
    k.mould(COPING, [[-h, 0], [h, 0]], band(0.22, 8.6, 8.8));
    k.box(WING, -h, h, 0.2, 8.6, -0.9, -0.6);
    k.deck(COPING, [[-h, 0.2], [h, 0.2], [h, -0.9], [-h, -0.9]], 8.8);
  });

  // street wall to the south, open where the d'Aviano niche stands; 1.6 m proud of the friary wall the city model draws
  k.edges([[-21.2, 6.5], [-21.2, 8.97], [X0, 11.76]], false, (l, i) => {
    const h = l / 2;
    if (!i) return k.box(WING, -h, h, 0.2, 8.4, -0.3, 0);
    const slot: Opening = { x: -h + 5.7, y: 1.7, w: 1.8, h: 0.9, fill: '#3a3a3c', bars: [6, 3], bar: '#77756f', deep: 0.25 };
    const door: Opening = { x: -h + 1.9, y: 0.25, w: 1.35, h: 2.6, fill: '#2f2a26', deep: 0.6 };
    const niche: Opening = { x: h - 4.4, y: 0.2, w: 4.4, h: 6, fill: WING, deep: 1.55 };
    k.wall(WING, -h, h, 0.2, 8.2, 0, [slot, door, niche]);
    k.surround(FRAME, slot, 0.22, 0, 0.1);
    k.surround(STONE, door, 0.6, 0, 0.2, true);
    k.box(STONE, door.x - 1.6, door.x + 1.6, 3.5, 3.85, 0, 0.4);
    for (const [a, b] of [[-h + 3.6, h - 6.6], [h - 2.2, h]]) k.box(STONE, a, b, 0.2, 1.4, 0, 0.12);
    k.box('#24242a', -h + 4.2, -h + 8.2, 3.6, 5.5, 0, 0.08);
    k.box('#c9a34a', -h + 5.5, -h + 7.9, 4.6, 4.85, 0.08, 0.1);
    k.box('#d9d4c8', -h + 5.5, -h + 7.4, 5, 5.2, 0.08, 0.1);
    k.mould(COPING, [[-h, 0], [h, 0]], band(0.2, 8.2, 8.4));
    k.box(WING, -h, h, 6.3, 8.2, -0.5, -0.01);
    k.deck(COPING, [[-h, 0.2], [h, 0.2], [h, -0.5], [-h, -0.5]], 8.4);
  });
  k.deck('sheet:#a7b7a0', [[-21.2, 8.97], [X0, 11.76], [X0, 4.3], [-14.2, 4.3], [-19, 3]], 7);
}

/** wooden belfry with a copper spire over the friary behind the choir */
function belfry(k: Kit) {
  k.at(2.45, 0, -21.1, 0, () => {
    const r = 1.85;
    k.ring(8, r, () => {
      const w = r * Math.tan(Math.PI / 8);
      k.wall('#5d554d', -w, w, 13.5, 21.6, 0, [{ x: 0, y: 18.6, w: 0.85, h: 2.1, top: 'round', fill: '#25211e', deep: 0.25 }]);
      for (let y = 18.9; y < 20.3; y += 0.32) k.box('#7a7066', -0.42, 0.42, y, y + 0.08, -0.2, -0.05);
      k.at(w, 0, 0, Math.PI / 8, () => k.box('#4a433c', -0.1, 0.1, 13.5, 21.6, -0.2, 0.06));
      k.box('#4a433c', -w, w, 17.9, 18.2, 0, 0.1);
    });
    k.mould('#4a433c', ngon(8, r), cornice(0.4, 21.3, 21.9), true);
    k.lathe(COPPER, [[2.6, 21.8], [2.2, 22.3], [1.6, 23.3], [1.05, 24.8], [0.5, 26.7], [0.12, 28]], 0, 0, 8, [1, 1], Math.PI / 8);
    k.cross('#4b4a44', 0, 27.9, 0, 2.2);
  });
}

/** Kapuzinerkirche; +z to the Neuer Markt front, +x to the north. */
export function buildKapuzinerkirche(k: Kit) {
  body(k);
  k.at(M, 0, ZF + 0.1, 0, () => front(k));
  wings(k);
  belfry(k);
}

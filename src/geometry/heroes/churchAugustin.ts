import type { Kit, Opening, V2, V3 } from './churchKit';
import { band, cornice, dormer, ngon } from './churchKit';

const WALL = '#cac8c1';
const STONE = '#c1beb5';
const EDGE = '#a29e95';
const TOWER = '#e8e6e0';
const SAND = '#c2ae8b';
const DARK = '#6f5f4a';
const TILE_RED = 'tile:#87604f';
const TILE = 'tile:#64564b';
const LEAD = '#5d625f';
const COPPER = '#79ab95';
const GLASS = 'glass:#4b5254';
const BAR = '#a9a89f';
const GOLD = 'gilt:#e0b040';

/** stepped buttress with a gabled head; origin at the wall */
function buttress(k: Kit, x: number, w: number, d: number, y0: number, y1: number) {
  const steps: V2[] = [[y0 + (y1 - y0) * 0.42, d], [y0 + (y1 - y0) * 0.74, d * 0.84], [y1 - 1.1, d * 0.66]];
  let y = y0;
  for (const [t, p] of steps) {
    k.box(STONE, x - w / 2, x + w / 2, y, t, 0, p);
    k.quad(EDGE, [x - w / 2 - 0.05, t, p + 0.1], [x + w / 2 + 0.05, t, p + 0.1], [x + w / 2 + 0.05, t + 0.45, p * 0.8], [x - w / 2 - 0.05, t + 0.45, p * 0.8]);
    y = t;
  }
  const p = d * 0.66;
  k.slab(WALL, [[x - w / 2 - 0.08, y1 - 1.15], [x + w / 2 + 0.08, y1 - 1.15], [x, y1 + 0.5]], 0, p + 0.06);
  for (const s of [-1, 1]) k.quad(EDGE, [x + s * (w / 2 + 0.16), y1 - 1.25, p + 0.1], [x, y1 + 0.55, p + 0.1], [x, y1 + 0.55, 0], [x + s * (w / 2 + 0.16), y1 - 1.25, 0]);
}
/** pointed window with stone reveal and close glazing bars */
const window_ = (k: Kit, x: number, y: number, w: number, h: number): Opening => {
  const o: Opening = { x, y, w, h, top: 'gothic', fill: GLASS, bars: [4, Math.round(h / 0.95)], bar: BAR, deep: 0.55 };
  k.surround(WALL, o, 0.24, 0, 0.1);
  k.box(BAR, x - 0.07, x + 0.07, y, y + h - w * 0.5, -0.55, -0.42);
  return o;
};
const eyelet = (k: Kit, x: number, y: number) => {
  k.arc('#3a3733', x, y, 0, 0.2, 0, 0.02, 0, 2 * Math.PI, 8);
  k.arc(EDGE, x, y, 0.2, 0.32, 0, 0.06, 0, 2 * Math.PI, 8);
};
const gutter = (k: Kit, path: V2[], y: number) => {
  k.mould(WALL, path, [[0, y - 0.6], [0.12, y - 0.55], [0.3, y - 0.2], [0.3, y - 0.1]]);
  k.mould(LEAD, path, [[0.3, y - 0.1], [0.5, y - 0.1], [0.5, y + 0.05], [0.2, y + 0.1]]);
};

function nave(k: Kit) {
  const [x0, x1, zf, zb] = [-3.5, 42.3, 10.1, -11.6];
  k.at(0, 0, zf, 0, () => {
    const holes = [9.1, 16.2, 23.2, 30.2, 37.4].map((x) => window_(k, x, x > 13 && x < 27 ? 10.2 : 7.4, 2.3, x > 13 && x < 27 ? 8.2 : 11));
    const arch: Opening = { x: 37.6, y: 0.2, w: 4.6, h: 5.6, top: 'seg', fill: '#6b6153', deep: 0.8 };
    const niche: Opening = { x: 1.2, y: 7.6, w: 1.1, h: 2.2, top: 'round', fill: '#8b8271', deep: 0.4 };
    k.wall(WALL, x0, x1, 0.2, 20.2, 0, [...holes, arch, niche]);
    k.box('#2e2a26', 36.6, 38.4, 0.3, 3, -0.8, -0.74);
    for (const x of [-3, 5.65, 12.65, 19.7, 26.7, 33.7, 41.6]) buttress(k, x, x < 0 ? 1.3 : 0.95, x < 0 || x > 40 ? 2.5 : 2.05, x > 13 && x < 26 ? 8.7 : 0.2, 18.8);
    for (const x of [1.2, 9.1, 16.2, 23.2, 30.2, 37.4]) eyelet(k, x - 2.1, 19);
    k.box(EDGE, x0, 13, 0.2, 1.2, 0, 0.16);
    k.box(EDGE, 26.3, 35.2, 0.2, 1.2, 0, 0.16);
    k.box('#3b3a38', 31.6, 32.4, 2.2, 3.5, 0, 0.08);
  });
  gutter(k, [[x0, zf], [x1, zf]], 20.3);
  k.at(0, 0, zb, Math.PI, () => k.wall(WALL, -x1, -x0, 0.2, 20, 0, []));
  gutter(k, [[x1, zb], [x0, zb]], 20.1);
  for (const [x, f] of [[x0, -1], [x1, 1]]) k.at(x, 0, -0.7, (f * Math.PI) / 2, () => {
    k.sheet(WALL, [[-10.85, 0.2], [10.85, 0.2], [10.85, 20.2], [0, 36.3], [-10.85, 20.2]], [], 0);
    for (const s of [-1, 1]) k.slab('#a39a89', [[0, 36], [s * 11.2, 19.9], [s * 11.2, 20.5], [0, 36.7]], -0.45, 0.12, true);
  });
  k.roof(TILE_RED, [[x0, 20.2, zf + 0.35], [x1, 20.2, zf + 0.35], [x1, 36.1, -0.6], [x0, 36.1, -0.6]]);
  k.roof(TILE, [[x0, 20, zb - 0.35], [x1, 20, zb - 0.35], [x1, 36.1, -0.6], [x0, 36.1, -0.6]]);
  k.limb('#7a5a4a', [x0, 36.15, -0.6], [x1, 36.15, -0.6], 0.2, 0.2, 5);
  for (const x of [3.5, 33.5]) k.at(x, 21, zb + 0.4, Math.PI, () => dormer(k, '#d8d5cc', '#c9cdcc', 1.5, 1.6, 3));
  for (const [x, y] of [[4, 24], [14, 24], [24, 24], [34, 24], [9, 28.5], [29, 28.5]]) k.at(x, y, zf - (y - 20.2) * 0.673, 0, () => dormer(k, '#8d7566', TILE_RED, 0.7, 0.6, 0.9));
}

/** double-arched porch between two buttresses, covered in blind tracery */
function porch(k: Kit) {
  const [a, b, z, t] = [12.9, 26.4, 12.3, 8.2];
  k.at((a + b) / 2, 0, z, 0, () => {
    const w = (b - a) / 2;
    const arches = [-3.25, 3.25].map((x): Opening => ({ x, y: 0.2, w: 3.1, h: 5.9, top: 'gothic', fill: null, deep: 1.7 }));
    k.wall(WALL, -w, w, 0.2, t, 0, arches);
    for (const o of arches) {
      k.surround('#c8bfae', o, 0.26, 0, 0.16, true);
      k.surround('#9c9281', { ...o, w: 2.7, h: 5.5 }, 0.2, -0.5, -0.2, true);
      k.box('#2c2722', o.x - 1.6, o.x + 1.6, 0.2, 6.2, -1.72, -1.68);
      k.box('#54442f', o.x - 0.95, o.x + 0.95, 0.2, 3.4, -1.7, -1.6);
      k.box('#3a2f22', o.x - 0.03, o.x + 0.03, 0.2, 3.4, -1.6, -1.56);
    }
    k.box(EDGE, -w, -w + 1.55, 0.2, 1, 0, 0.14);
    k.box(EDGE, w - 1.55, w, 0.2, 1, 0, 0.14);
    k.box(EDGE, -1.55, 1.55, 0.2, 1, 0, 0.14);
    for (let x = -w + 0.22; x < w; x += 0.56) {
      const d = Math.min(Math.abs(x + 3.25), Math.abs(x - 3.25));
      const y0 = d > 1.85 ? 1 : 3.4 + Math.sqrt(Math.max(0, 1 - (d / 1.85) ** 2)) * 3.05;
      k.box('#c8bfae', x - 0.05, x + 0.05, y0, 6.9, 0, 0.1);
    }
    const n = 24;
    for (let i = 0; i < n; i++) {
      const [p, q] = [-w + (i * 2 * w) / n, -w + ((i + 1) * 2 * w) / n];
      k.limb('#c8bfae', [p, 6.95, 0.05], [q, 7.95, 0.05], 0.05, 0.05, 4);
      k.limb('#c8bfae', [p, 7.95, 0.05], [q, 6.95, 0.05], 0.05, 0.05, 4);
    }
    k.box('#c8bfae', -w, w, 6.85, 6.97, 0, 0.12);
    k.mould('#4b4844', [[-w, 0], [w, 0]], cornice(0.35, 8, 8.35));
    k.roof('#54514c', [[-w, 8.35, 0.35], [w, 8.35, 0.35], [w, 9, -2.2], [-w, 9, -2.2]]);
    k.limb('#4b4844', [w - 0.1, 0.2, 0.3], [w - 0.1, 8.1, 0.3], 0.07, 0.07, 5);
  });
  for (const x of [a, b]) k.at(x, 0, z - 1.1, x < 20 ? -Math.PI / 2 : Math.PI / 2, () => k.wall(WALL, -1.1, 1.1, 0.2, 8.3, 0, []));
}

function choir(k: Kit) {
  const E = 25.2;
  const line: V2[] = [[-32.8, 5.2], [-3.5, 5.2]];
  k.at(0, 0, 5.2, 0, () => {
    const holes = [-23.3, -17.8, -12].map((x) => window_(k, x, 5.9, x < -20 ? 1.7 : 2.3, 17));
    k.wall(WALL, -32.8, -3.5, 0.2, E, 0, holes);
    for (const x of [-20.6, -15, -9]) buttress(k, x, 1.25, 1.9, 0.2, 23.2);
    for (const x of [-23.3, -18.9, -16.6, -13.2, -10.8, -6.2]) eyelet(k, x, 24.1);
    k.limb('#4b4844', [-8, 5, 0.12], [-8, 24.6, 0.12], 0.08, 0.08, 5);
  });
  gutter(k, line, E + 0.1);
  const apse: V2[] = [[-32.8, -8.3], [-36.2, -8.6], [-40.8, -6.8], [-43.1, -3.6], [-43.1, 0.6], [-40.8, 3.9], [-36.2, 5.7], [-32.8, 5.2]];
  k.edges(apse, false, (l, i) => {
    k.wall(WALL, -l / 2, l / 2, 0.2, E, 0, i > 0 && i < 6 ? [window_(k, 0, 8, i % 2 ? 1.9 : 1.6, 14.5)] : []);
    if (i > 0) k.at(-l / 2, 0, 0, 0, () => buttress(k, 0, 1, 1.3, 0.2, 23));
  });
  gutter(k, apse, E + 0.1);
  k.at(0, 0, -8.3, Math.PI, () => {
    const holes = [7, 12.3, 17.8, 23.3, 29].map((x) => window_(k, x, 14.5, 2.1, 8.8));
    k.wall(WALL, 3.5, 32.8, 0.2, E, 0, holes);
    for (const x of [9.7, 15, 20.6, 26.2]) buttress(k, x, 1.1, 1.5, 0.2, 23.2);
  });
  gutter(k, [[-3.5, -8.3], [-32.8, -8.3]], E + 0.1);
  const top: V3 = [-35.4, 34.2, -1.4];
  k.roof(TILE, [[-32.8, E, 5.6], [-3.5, E, 5.6], [-3.5, 34.2, -1.4], top]);
  k.roof(TILE, [[-32.8, E, -8.7], [-3.5, E, -8.7], [-3.5, 34.2, -1.4], top]);
  const e: V2[] = [[-32.8, -8.7], [-36.4, -9], [-41.1, -7.1], [-43.5, -3.7], [-43.5, 0.7], [-41.1, 4.2], [-36.4, 6.1], [-32.8, 5.6]];
  for (let i = 0; i + 1 < e.length; i++) {
    k.roof('tile:#7d5647', [[e[i][0], E, e[i][1]], [e[i + 1][0], E, e[i + 1][1]], top]);
    k.limb('#7a5a4a', [e[i][0], E, e[i][1]], top, 0.12, 0.12, 4);
  }
  k.limb('#7a5a4a', [-3.5, 34.25, -1.4], top, 0.18, 0.18, 5);
  for (const [x, y] of [[-30, 28], [-22, 28], [-14, 28], [-7, 28]]) for (const s of [1, -1]) k.at(x, y, -1.4 + s * (34.2 - y) * 0.79, s > 0 ? 0 : Math.PI, () => dormer(k, '#8d8478', TILE, 0.7, 0.6, 0.9));
  // tracery balustrade over the shops
  k.at(-15.1, 0, 10, 0, () => {
    k.box(WALL, -11.4, 11.4, 5, 5.2, -0.35, 0.08);
    k.box('#8d8471', -11.4, 11.4, 5.2, 6.1, -0.25, -0.12);
    for (let i = 0; i < 58; i++) {
      const x = -11.2 + (i * 22.4) / 57;
      k.box(WALL, x - 0.05, x + 0.05, 5.2, 6.1, -0.14, 0.02);
      if (i < 57) k.arc(WALL, x + 0.196, 5.85, 0.1, 0.19, -0.14, 0, 0, Math.PI, 4);
    }
    for (const x of [-11.2, -5.5, 0, 5.6, 11.2]) k.box(WALL, x - 0.3, x + 0.3, 5, 6.15, -0.4, 0.12);
    k.box(COPPER, -11.6, 11.6, 6.1, 6.25, -0.45, 0.2);
  });
}

function tower(k: Kit) {
  k.at(-29.9, 0, 6.5, 0, () => {
    const [a, d] = [3.1, 2.7];
    const sq = (g: number): V2[] => [[-a + g, d - g], [a - g, d - g], [a - g, -d + g], [-a + g, -d + g]];
    const face = (draw: (half: number, i: number) => void, g = 0) => k.edges(sq(g), true, (l, i) => draw(l / 2, i));
    face((h) => {
      const slits: Opening[] = [8.5, 15.5, 22].map((y) => ({ x: 0, y, w: 0.42, h: 1.5, top: 'gothic', fill: '#3b352e', deep: 0.4 }));
      k.wall(TOWER, -h, h, 0.2, 29.8, 0, slits);
      k.box('#cfc7b5', -h, h, 0.2, 1.4, 0, 0.14);
    });
    // string course, lifted over the clocks
    face((h) => {
      k.box(SAND, -h - 0.2, -1.25, 29.5, 29.8, 0, 0.24);
      k.box(SAND, 1.25, h + 0.2, 29.5, 29.8, 0, 0.24);
      k.box(SAND, -1.4, 1.4, 30.3, 30.55, 0, 0.28);
      for (const s of [-1, 1]) k.box(SAND, s * 1.3 - 0.12, s * 1.3 + 0.12, 28.2, 30.4, 0, 0.2);
      k.box(TOWER, -1.2, 1.2, 29.2, 30.35, -0.3, 0.02);
      k.clock(0, 29, 0.06, 0.95, '#efece2', '#c49a3c', '#2b2a28', [1.2, 20]);
      k.arc('#23221f', 0, 29, 0, 0.42, 0.1, 0.13, 0, 2 * Math.PI, 14);
    });
    k.mould(TOWER, sq(0.3), [[0.3, 29.8], [0, 30.3]], true);
    face((h) => {
      const o: Opening = { x: 0, y: 36.1, w: 1.35, h: 5.2, top: 'gothic', fill: '#2a2622', deep: 0.5 };
      k.wall(TOWER, -h, h, 29.8, 45.2, 0, [o]);
      k.surround(SAND, o, 0.16, 0, 0.1);
      k.box(SAND, -0.95, 0.95, 35.85, 36.1, 0, 0.2);
      k.box(SAND, -0.08, 0.08, 36.1, 39.2, -0.4, -0.15);
      for (const s of [-1, 1]) k.arc(SAND, s * 0.33, 39, 0.2, 0.33, -0.4, -0.15, 0, Math.PI, 6);
      k.arc(SAND, 0, 39.65, 0.12, 0.26, -0.4, -0.15, 0, 2 * Math.PI, 8);
      for (let y = 36.4; y < 39; y += 0.4) k.quad('#8a7f6d', [-0.6, y, -0.2], [0.6, y, -0.2], [0.6, y + 0.22, -0.4], [-0.6, y + 0.22, -0.4]);
    }, 0.3);
    // gallery with corner bays on corbels
    const [A, D] = [2.8, 2.4];
    const corner: V2[] = [[-0.65, 0], [-0.65, 0.13], [-0.33, 0.45], [0.13, 0.45], [0.45, 0.13], [0.45, -0.33], [0.13, -0.65], [0, -0.65]];
    const bay: V2[] = [[-0.42, 0], [-0.24, 0.2], [0.24, 0.2], [0.42, 0]];
    const rim: V2[] = [];
    for (const [u, v] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) {
      const p = corner.map(([x, z]): V2 => [u * (A + x), v * (D + z)]);
      rim.push(...(u * v > 0 ? p : p.reverse()));
      rim.push(...bay.map(([l, o]): V2 => (u === v ? [u * (A + o), -u * l] : [-u * l, v * (D + o)])));
    }
    k.mould(DARK, rim, [[0, 45.05], [0.06, 45.1], [0.08, 45.2], [0.2, 45.32], [0.22, 45.42], [0.32, 45.5], [0.32, 45.62], [0.2, 45.72], [-0.12, 45.72]], true);
    for (const u of [-1, 1]) for (const v of [-1, 1]) {
      const oct = ngon(8, 0.6).map(([x, z]): V2 => [x + u * (A - 0.1), z + v * (D - 0.1)]);
      k.mould(DARK, oct, [[-0.5, 44.05], [-0.36, 44.2], [-0.34, 44.32], [-0.2, 44.44], [-0.18, 44.58], [-0.02, 44.7], [0, 44.8], [0, 45.1]], true);
    }
    face((h) => {
      k.box(DARK, -h + 0.55, h - 0.55, 44.72, 44.8, 0, 0.12);
      const n = Math.round((h - 0.6) / 0.24);
      for (let i = -n; i <= n; i++) {
        const x = (i / n) * (h - 0.75);
        if (i % 2) k.ball(DARK, [x, 44.95, 0.03], [0.12, 0.12, 0.07], 8);
        else k.leaf(DARK, x, 44.8, 0, 0.26, 0.28, 0.1);
      }
    }, 0.3);
    // parapet with round tracery
    k.mould(SAND, sq(0.3), [[0, 45.7], [0.04, 45.72], [0.04, 45.8], [0, 45.82]], true);
    k.mould(SAND, sq(0.3), [[-0.16, 46.4], [0.05, 46.4], [0.08, 46.45], [0.08, 46.56], [0, 46.62], [-0.16, 46.62]], true);
    face((h) => {
      const n = Math.round((2 * h) / 0.6), w = (2 * h) / n;
      for (let i = 0; i < n; i++) {
        const x = -h + (i + 0.5) * w;
        k.arc(SAND, x, 46.1, 0.2, 0.29, -0.13, 0, 0, 2 * Math.PI, 20);
        k.at(0, 0, -0.13, Math.PI, () => k.arc(SAND, -x, 46.1, 0.2, 0.29, -0.01, 0, 0, 2 * Math.PI, 20));
        k.box(SAND, x - w / 2 - 0.04, x - w / 2 + 0.04, 45.8, 46.42, -0.13, 0);
      }
    }, 0.3);
    k.deck(LEAD, sq(0.1), 45.75);
    const pinnacle = (x: number, z: number, h: number, w: number) => k.at(x, 0, z, Math.PI / 4, () => {
      const y = 45.7 + h * 0.52;
      k.box(SAND, -w, w, 45.7, y, -w, w);
      for (let i = 0; i < 4; i++) k.at(0, 0, 0, (i * Math.PI) / 2, () => {
        const niche: Opening = { x: 0, y: 46.3, w: w * 0.95, h: y - 46.3 + w * 0.35, top: 'gothic' };
        k.surround(SAND, niche, w * 0.22, w, w + 0.05);
        k.box(SAND, -w * 0.45, w * 0.45, 45.7, 46.12, w, w + 0.12);
        k.slab(DARK, [[-w * 0.55, 46.12], [w * 0.55, 46.12], [0, 46.36]], w, w + 0.14);
        k.slab(SAND, [[-w, y], [w, y], [0, y + w * 2.1]], 0, w);
        for (const s of [-1, 1]) {
          k.slab(DARK, s > 0 ? [[w * 1.2, y - 0.04], [w * 1.2, y + 0.05], [0, y + w * 2.6], [0, y + w * 2.1]] : [[0, y + w * 2.1], [0, y + w * 2.6], [-w * 1.2, y + 0.05], [-w * 1.2, y - 0.04]], w * 0.9, w + 0.07);
          k.quad(SAND, ...((s > 0 ? [[w, y, 0], [w, y, w], [0, y + w * 2.1, w], [0, y + w * 2.1, 0]] : [[0, y + w * 2.1, 0], [0, y + w * 2.1, w], [-w, y, w], [-w, y, 0]]).reverse() as [V3, V3, V3, V3]));
          k.ball(DARK, [s * w * 1.1, y, w * 1.05], w * 0.24, 8);
        }
      });
      k.lathe(SAND, [[w * 1.3, y + w * 0.5], [w * 0.42, 45.7 + h * 0.98]], 0, 0, 4, [1, 1], Math.PI / 4);
    });
    for (const u of [-1, 1]) {
      for (const v of [-1, 1]) pinnacle(u * 2.85, v * 2.45, 2.75, 0.25);
      pinnacle(u * 2.85, 0, 2.3, 0.2);
      pinnacle(0, u * 2.45, 2.3, 0.2);
    }
    // spire, its faces pierced by slits near the foot
    const [R0, R1, Y0, Y1] = [1.72, 0.3, 45.75, 54.8];
    k.lathe('#c9b592', [[R0, Y0], [R1, Y1]], 0, 0, 8, [1, 1], Math.PI / 8);
    k.ring(8, 0, () => {
      const face_ = (x: number, y: number): V3 => [x, y, (R0 + ((R1 - R0) * (y - Y0)) / (Y1 - Y0)) * Math.cos(Math.PI / 8) + 0.02];
      for (const [y0, y1, w] of [[46.8, 47.75, 0.15], [47.95, 48.75, 0.12], [48.95, 49.6, 0.09]]) {
        k.quad('#4a3f33', face_(-w, y0), face_(w, y0), face_(w, y1 - w * 1.6), face_(-w, y1 - w * 1.6));
        k.tri('#4a3f33', face_(-w, y1 - w * 1.6), face_(w, y1 - w * 1.6), face_(0, y1));
      }
      const g = Math.PI / 8;
      const edge = (r: number, y: number): V3 => [Math.sin(g) * r, y, Math.cos(g) * r];
      k.limb(SAND, edge(R0, Y0), edge(R1, Y1), 0.09, 0.05, 6);
    });
    k.mould(DARK, ngon(8, 0.24), [[0, 54.6], [0.16, 54.72], [0.2, 54.8], [0.2, 54.94], [0.1, 55.02], [-0.24, 55.02]], true);
    k.limb(GOLD, [0, 56.4, 0], [0, 57.5, 0], 0.035, 0.03, 8);
    k.limb(GOLD, [-0.3, 57.12, 0], [0.3, 57.12, 0], 0.03, 0.03, 8);
  });
}

/** Augustinerkirche; x along the Augustinerstrasse to the north, +z toward the street, choir at -x. */
export function buildAugustinerkirche(k: Kit) {
  nave(k);
  porch(k);
  choir(k);
  tower(k);
}

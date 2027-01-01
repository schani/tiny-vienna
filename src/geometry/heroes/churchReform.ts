import type { Kit, Opening, V2, V3 } from './churchKit';
import { band, cornice, flags, rect } from './churchKit';

// both photographs show a white house in the same shade beside it; the pilasters are only a little paler than the wall
/** colours read off two photographs, Wien - Reformierte Stadtkirche (1) and (2), by C.Stadler/Bwag on Wikimedia Commons, CC BY-SA 4.0 */
const YELLOW = '#ddb976';
const GROOVE = '#c6a05e';
const CREAM = '#e6d5a9';
const PALE = '#e2c78c';
const STONE = '#b9b3a3';
const BARE = '#cfc3a4';
const COPPER = '#6d9a80';
const COPPER_LIGHT = '#8ab59b';
const TILE = 'tile:#6b594b';
const GLASS = 'glass:#3c464b';
const IRON = '#39403d';

/** lathe profile rounded through its points */
const turned = (p: V2[]): V2[] => p.slice(1).flatMap((b, i) => {
  const [o, a, c] = [p[Math.max(0, i - 1)], p[i], p[Math.min(p.length - 1, i + 2)]];
  return Array.from({ length: 4 }, (_, j): V2 => {
    const u = (j + 1) / 4;
    const f = (n: 0 | 1) => 0.5 * (2 * a[n] + (b[n] - o[n]) * u + (2 * o[n] - 5 * a[n] + 4 * b[n] - c[n]) * u * u + (3 * a[n] - o[n] - 3 * b[n] + c[n]) * u * u * u);
    return [Math.max(0, f(0)), f(1)];
  });
});
/** copper vase with a tapering top, h tall and r wide in its belly */
// Plankengasse 02, Reformierte Stadtkirche, 2009 (reference/streets/luther-reform).
// The vase ends in a separate bud above two rolled shoulders.
const finial = (k: Kit, x: number, y: number, z: number, h: number, r: number) =>
  k.at(x, y, z, 0, () => k.crown((close) => {
    const section: V2[] = [[0.73, 0], [0.73, 0.03], [0.44, 0.08], [0.4, 0.14], [0.86, 0.24],
      [1, 0.34], [0.93, 0.4], [0.47, 0.47], [0.44, 0.51], [0.63, 0.55], [0.53, 0.59],
      [0.26, 0.62], [0.32, 0.69], [0.47, 0.75], [0.38, 0.83], [0, 1]];
    const profile = (t: string, p: V2[]) => k.lathe(t, p.map(([a, b]): V2 => [a * r, b * h]), 0, 0, close ? 24 : 10);
    profile(COPPER, close ? [section[0], ...turned(section)] : section);
    if (!close) return;
    for (const [a, b] of [[1, 0.34], [0.63, 0.55], [0.48, 0.75]]) {
      profile(COPPER_LIGHT, [[a - 0.06, b - 0.017], [a + 0.043, b - 0.008], [a + 0.044, b + 0.003], [a - 0.048, b + 0.017]]);
    }
    profile('#507260', [[0.72, 0.005], [0.83, 0.01], [0.82, 0.035], [0.67, 0.04]]);
  }));

/** Mid axis and front plane of the street face. */
const [MX, MZ] = [1.25, 11.6];
const HALF = 7.85;

function front(k: Kit) {
  const door: Opening = { x: 0, y: 0.35, w: 3, h: 4.2, fill: IRON, deep: 0.6 };
  const loft: Opening = { x: 0, y: 7, w: 1.9, h: 3, top: 'round', fill: GLASS, bars: [4, 5], bar: '#dcd8cb', deep: 0.4 };
  const side = [-5.4, 5.4].flatMap((x): Opening[] => [
    { x, y: 1.6, w: 1.3, h: 2.3, fill: GLASS, bars: [4, 5], bar: '#4a4f4c', deep: 0.35 },
    { x, y: 5, w: 1.6, h: 2, top: 'round', fill: GLASS, bars: [4, 3], bar: '#dcd8cb', deep: 0.35 },
  ]);
  k.wall(YELLOW, -HALF, HALF, 0.2, 13.6, 0, [door, loft, ...side]);
  for (let y = 2; y < 11; y += 1.05) for (const s of [-1, 1]) {
    k.box(GROOVE, s * 2.25 - 0.45, s * 2.25 + 0.45, y, y + 0.06, 0, 0.012);
    k.box(GROOVE, s * 6.4 - 0.25, s * 6.4 + 0.25, y, y + 0.06, 0, 0.012);
  }
  for (const o of side) k.surround(CREAM, o, 0.18, 0, 0.08);
  for (const x of [-5.4, 5.4]) k.box(CREAM, x - 1.1, x + 1.1, 4.5, 4.75, 0, 0.25);
  // gate with panelled iron leaves under a straight cornice
  k.surround(CREAM, door, 0.45, 0, 0.22, true);
  for (const x of [-1.47, -0.73, 0, 0.73, 1.47]) k.box('#565e59', x - 0.04, x + 0.04, 0.35, 4.5, -0.6, -0.52);
  for (let y = 0.35; y < 4.6; y += 0.7) k.box('#565e59', -1.5, 1.5, y - 0.03, y + 0.03, -0.6, -0.52);
  k.box(YELLOW, -1.95, 1.95, 5, 5.6, 0, 0.15);
  k.mould(CREAM, [[-2.2, 0], [2.2, 0]], cornice(0.55, 5.5, 6.1));
  for (const x of [-1.75, 1.75]) k.box(CREAM, x - 0.25, x + 0.25, 4.95, 5.55, 0, 0.34);
  // window with ears, scrolls and a bent gable
  k.surround(STONE, loft, 0.3, 0, 0.16);
  k.box(STONE, -1.7, 1.7, 6.4, 6.8, 0, 0.3);
  for (const s of [-1, 1]) {
    k.box(STONE, s * 1.35 - 0.12, s * 1.35 + 0.12, 7, 10, 0, 0.18);
    k.arc(STONE, s * 1.55, 7, 0.08, 0.3, 0, 0.22, 0, 2 * Math.PI, 8);
    k.slab(STONE, [[s * 1.75, 10], [s * 1.75, 10.25], [s * 0.85, 10.35], [0, 11.1], [0, 10.75], [s * 0.8, 10]], 0, 0.3);
  }
  k.box(STONE, -0.2, 0.2, 9.7, 10.7, 0, 0.34);
  // giant Ionic pilasters
  for (const x of [-7.25, -3.35, 3.35, 7.25]) {
    k.box(PALE, x - 0.72, x + 0.72, 0.2, 1.5, 0, 0.42);
    k.pilaster(PALE, x, 1.5, 11.5, 1.05, 0, 0.3, 'ionic', STONE);
    for (const u of [-0.3, 0, 0.3]) k.box(CREAM, x + u - 0.08, x + u + 0.08, 12, 12.35, 0, 0.42);
  }
  k.box(YELLOW, -HALF, HALF, 11.5, 12.7, 0, 0.32);
  k.mould(CREAM, [[-HALF, 0.3], [HALF, 0.3]], band(0.08, 11.5, 11.75));
  k.mould(CREAM, [[-HALF, -1], [-HALF, 0.3], [HALF, 0.3], [HALF, -1]], cornice(0.65, 12.6, 13.6));
  k.pediment(CREAM, YELLOW, -5, 5, 13.5, 2.3, 0.1, 0.95, 0.32, 'seg');
  // halves of a broken triangular gable, balustrades behind them
  for (const s of [-1, 1]) {
    k.slab(YELLOW, [[s * HALF, 13.6], [s * 3.6, 13.6], [s * 3.6, 16.5], [s * HALF, 14.5]], -0.1, 0.06);
    k.slab(CREAM, [[s * (HALF + 0.4), 14.3], [s * 3.6, 16.45], [s * 3.6, 16.95], [s * (HALF + 0.4), 14.8]], -0.3, 0.6, true);
    k.box(YELLOW, s * 5.7 - 2.1, s * 5.7 + 2.1, 13.6, 16.3, -1.1, -0.15);
    k.box(CREAM, s * 6.1 - 1.75, s * 6.1 + 1.75, 16.25, 16.5, -1.15, 0);
    k.at(0, 0, -0.5, 0, () => k.balusters(STONE, s * 6 - 1.3, s * 6 + 1.3, 16.5, 17.7, 0));
    finial(k, s * 7.5, 17.85, -0.52, 2.35, 0.42);
    for (const x of [4.55, 7.5]) k.box(CREAM, s * x - 0.3, s * x + 0.3, 16.5, 17.85, -0.85, -0.2);
  }
  k.at(5.4, 0, 0.1, 0, () => flags(k, -2.05, 4.6));
}

function tower(k: Kit) {
  // clock storey
  const [w, d] = [3.75, 5];
  k.at(0, 0, 0, 0, () => {
    k.box(YELLOW, -w, w, 13.6, 19.2, -d, 0);
    for (const s of [-1, 1]) {
      k.box(PALE, s * (w - 0.42) - 0.42, s * (w - 0.42) + 0.42, 13.6, 19.2, 0, 0.12);
      k.box(CREAM, s * 2.75 - 0.2, s * 2.75 + 0.2, 16.9, 18.9, 0, 0.3);
      k.scroll(CREAM, s * 2.95, 16.5, 0.55, 0, 0.35);
    }
    k.clock(0, 17.6, 0.12, 1, '#e8e4d8', '#22211f', '#c9c2ae', [8.7, 14]);
    k.arc('#1d1c1b', 0, 17.6, 0, 0.5, 0.17, 0.2, 0, 2 * Math.PI, 40);
    for (const [a, l] of [[1.62, 0.42], [-1.67, 0.5]]) k.limb('gilt:#d8b45a', [0, 17.6, 0.25], [Math.sin(a) * l, 17.6 + Math.cos(a) * l, 0.25], 0.045, 0.02, 6);
    k.mould(CREAM, rect(-w, w, -d, 0.1), cornice(0.45, 19, 19.7), true);
    k.deck(COPPER_LIGHT, rect(-w - 0.4, w + 0.4, -d - 0.4, 0.5), 19.72);
    const rail = (z: number, len: number) => {
      for (const s of [-1, 1]) k.balusters(STONE, s > 0 ? 2.6 : -len + 0.7, s > 0 ? len - 0.7 : -2.6, 19.8, 21.4, z, 0.36);
      k.balusters(STONE, -0.95, 0.95, 19.8, 21.4, z + 0.12, 0.36);
    };
    rail(-0.15, w + 0.2);
    for (const s of [-1, 1]) {
      k.at(s * (w - 0.15), 0, -d / 2, (s * Math.PI) / 2, () => k.balusters(STONE, -d / 2 + 0.6, d / 2 - 0.6, 19.8, 21.4, 0, 0.42));
      for (const z of [-0.25, -d + 0.3]) {
        k.box(CREAM, s * (w - 0.2) - 0.42, s * (w - 0.2) + 0.42, 19.7, 21.5, z - 0.42, z + 0.42);
        finial(k, s * (w - 0.2), 21.5, z, 2.3, 0.4);
      }
    }
  });
  k.at(0, 19.7 * (1 - STRETCH), 0, 0, () => belfry(k, -d / 2), [1, STRETCH, 1]);
}

/** heights read off a photo, stretched to the recorded 42 m of the tower */
const STRETCH = 1.104;
function belfry(k: Kit, c: number) {
  const h = 2.35;
  const sq = (r: number): V2[] => rect(-r, r, c - r, c + r);
  k.edges(sq(h), true, () => {
    const o: Opening = { x: 0, y: 21.6, w: 1.6, h: 3.7, fill: '#2c3733', deep: 0.4 };
    k.wall(PALE, -h, h, 19.7, 26.8, 0, [o]);
    k.surround(CREAM, o, 0.2, 0, 0.1);
    k.arc(CREAM, 0, 25.4, 0.95, 1.15, 0, 0.14, 0.35, Math.PI - 0.35, 8);
    for (let y = 21.7; y < 25.2; y += 0.3) k.quad('#4a5f56', [-0.8, y, -0.12], [0.8, y, -0.12], [0.8, y + 0.22, -0.34], [-0.8, y + 0.22, -0.34]);
    for (const s of [-1, 1]) {
      k.pilaster(CREAM, s * 1.92, 19.8, 26.1, 0.72, 0, 0.16);
      k.slab(CREAM, [[s * 2.75, 26.4], [s * 2.75, 26.85], [s * 1.2, 27], [0, 27.95], [0, 27.5], [s * 1.1, 26.6]], -0.3, 0.42, true);
    }
    k.sheet(PALE, [[-1.2, 26.5], [1.2, 26.5], [0, 27.6]], [], 0.05);
  });
  k.mould(CREAM, sq(h), band(0.2, 25.95, 26.2), true);
  // copper spire: scrolls and round windows, lantern, bulb and rod
  k.at(0, 0, c, 0, () => {
    k.lathe(COPPER, [[3.4, 26.8], [3.1, 27.4], [2.9, 28.2], [2.3, 29.2], [2.1, 29.9]], 0, 0, 4, [1, 1], Math.PI / 4);
    k.ring(4, 1.75, () => {
      k.box(COPPER, -0.75, 0.75, 27.4, 29.4, -0.5, 0.3);
      k.arc(COPPER_LIGHT, 0, 28.6, 0.36, 0.56, 0.2, 0.42, 0, 2 * Math.PI, 10);
      k.arc('#26302c', 0, 28.6, 0, 0.36, 0.2, 0.32, 0, 2 * Math.PI, 10);
      k.pediment(COPPER_LIGHT, COPPER, -0.9, 0.9, 29.3, 0.6, 0.2, 0.45, 0.12, 'seg');
    });
    k.ring(4, 2.75, () => k.at(0, 0, 0, Math.PI / 2, () => k.scroll(COPPER_LIGHT, 0, 27.6, 0.55, -0.22, 0.22)), Math.PI / 4);
    k.mould(COPPER_LIGHT, rect(-1.5, 1.5, -1.5, 1.5), cornice(0.3, 29.7, 30.1), true);
    k.deck(COPPER, rect(-1.6, 1.6, -1.6, 1.6), 30.1);
    k.ring(4, 2, () => finial(k, 0, 30, 0, 2.4, 0.3), Math.PI / 4);
    k.edges(rect(-1.05, 1.05, -1.05, 1.05), true, () => {
      k.wall(COPPER, -1.05, 1.05, 30.1, 33, 0, [{ x: 0, y: 30.7, w: 1, h: 1.7, top: 'round', fill: null, deep: 0.35 }]);
      for (const s of [-1, 1]) k.box(COPPER_LIGHT, s * 0.82 - 0.16, s * 0.82 + 0.16, 30.1, 32.8, 0, 0.16);
      k.box(COPPER_LIGHT, -0.14, 0.14, 32.3, 32.9, 0, 0.22);
    });
    k.mould(COPPER_LIGHT, rect(-1.05, 1.05, -1.05, 1.05), cornice(0.35, 32.8, 33.3), true);
    const q = Math.SQRT2;
    k.lathe(COPPER, [[1.35 * q, 33.3], [0.9 * q, 33.7], [0.75 * q, 34.3], [0.85 * q, 34.7], [0.55 * q, 35], [0.28 * q, 35.4]], 0, 0, 4, [1, 1], Math.PI / 4);
    k.lathe(COPPER, turned([[0.3, 35.3], [0.42, 35.7], [0.18, 36], [0.34, 36.3], [0.12, 36.6], [0.12, 37.2], [0.42, 37.6], [0.42, 37.9], [0.1, 38.2], [0, 38.4]]), 0, 0, 14);
    k.crown((close) => k.lathe('#435f52', [[0.18, 38.13], [0.21, 38.16], [0.2, 38.23], [0.09, 38.27], [0.074, 38.38], [0.04, 39.62], [0, 39.9]], 0, 0, close ? 18 : 8));
  });
}

function body(k: Kit) {
  const [x0, x1, zb, zf] = [-6.7, 9.1, -15, 10.6];
  k.at((x0 + x1) / 2, 0, zb, Math.PI, () => k.sheet(BARE, [[-7.9, 0.2], [7.9, 0.2], [7.9, 12.5], [-7.9, 12.5]], [], 0));
  // long sides, toward the lane and the court: two bays with a semicircular window each
  for (const s of [-1, 1]) k.at(s > 0 ? x1 : x0, 0, 0, (s * Math.PI) / 2, () => {
    const [a, b] = s > 0 ? [-MZ, -zb] : [zb, 5.4];
    const lights = (s > 0 ? [-0.5, 9.3] : [-9.3, 0.5]).map((x): Opening => ({ x, y: 7, w: 5, h: 2.6, top: 'round', fill: GLASS, deep: 0.45 }));
    k.wall(YELLOW, a, b, 0.2, 12.4, 0, lights);
    for (const o of lights) {
      k.surround(CREAM, o, 0.25, 0, 0.08);
      k.box(CREAM, o.x - 2.8, o.x + 2.8, 6.75, 7, 0, 0.16);
      for (const u of [-0.85, 0.85]) k.box(CREAM, o.x + u - 0.14, o.x + u + 0.14, 7, 9.35, -0.45, -0.1);
      if (s > 0) for (const u of [-1.3, 1.3]) k.box(GROOVE, o.x + u - 0.95, o.x + u + 0.95, 1.6, 6, 0, 0.02);
      else {
        // former main doors
        k.box(IRON, o.x - 0.9, o.x + 0.9, 0.2, 3.6, 0, 0.06);
        for (const u of [-1.25, 1.25]) k.limb(CREAM, [o.x + u, 0.3, 0.1], [o.x + u, 3.9, 0.1], 0.26, 0.22, 8);
        k.box(CREAM, o.x - 1.7, o.x + 1.7, 3.9, 4.6, 0, 0.45);
        k.arc(STONE, o.x, 5.55, 0, 0.6, 0, 0.1, 0, 2 * Math.PI, 14);
      }
    }
    if (s > 0) {
      const door: Opening = { x: -6.4, y: 0.3, w: 1.2, h: 2.5, fill: IRON, deep: 0.3 };
      k.surround(CREAM, door, 0.22, 0, 0.1, true);
      k.box(IRON, door.x - 0.6, door.x + 0.6, 0.3, 2.8, 0, 0.03);
    }
    for (const x of s > 0 ? [-4.4, 4.4, 14.3] : [-14.3, -4.4, 4.7]) k.pilaster(PALE, x, 0.2, 11.6, 0.9, 0, 0.14);
    k.box(CREAM, a, b, 0.2, 0.9, 0, 0.1);
    k.mould(CREAM, [[a, 0], [b, 0]], cornice(0.35, 11.6, 12.4));
  });
  const [r, h] = [1.2, 19.9];
  k.at(0, 0, zb, Math.PI, () => k.sheet(BARE, [[-x1, 12.5], [-x0, 12.5], [-r, h]], [], 0));
  const [a, b]: V3[] = [[r, h, zb], [r, h, 6.8]];
  k.roof(TILE, [[x0 - 0.1, 12.5, zb], [x0 - 0.1, 12.5, zf], [r - 3.7, 16.1, zf], b, a]);
  k.roof(TILE, [[x1 + 0.1, 12.5, zb], [x1 + 0.1, 12.5, zf], [r + 3.7, 16.1, zf], b, a]);
  k.limb('#84604d', a, b, 0.16, 0.16, 4);
  for (const x of [x0 - 0.1, x1 + 0.1]) k.box('#5f7f70', x - 0.35, x + 0.35, 12.4, 12.62, zb, x < 0 ? 5.4 : zf);
  // solar panels on the court side
  const pane = (x: number): number => 12.62 + ((x - x0) * (h - 12.5)) / (r - x0);
  k.quad('#2f3a42', [-4.6, pane(-4.6), 0.8], [-0.6, pane(-0.6), 0.8], [-0.6, pane(-0.6), -6.5], [-4.6, pane(-4.6), -6.5]);
}

/** parish house on the left and the wings around the court */
function parish(k: Kit) {
  const pane = (x: number, y: number, w: number, h: number): Opening => ({ x, y, w, h, fill: GLASS, bars: [2, 3], bar: '#d6d2c4', deep: 0.25 });
  const EDGE = '#6b5232';
  k.edges([[-23.1, 10.7], [-6.6, 11.4]], false, (l) => {
    const holes: Opening[] = [];
    for (let i = 0; i < 6; i++) {
      const x = -l / 2 + 1.5 + i * 2.7;
      if (i === 4) holes.push({ x, y: 0.2, w: 1.7, h: 3.7, fill: '#33291f', deep: 0.4 });
      else holes.push(pane(x, 1.2, 1.1, 2.7));
      holes.push(pane(x, 6, 1.1, 2.7), pane(x, 10.4, 1.05, 1.6));
      for (const y of [4.25, 9.05]) k.box(EDGE, x - 0.85, x + 0.85, y, y + 0.22, 0, 0.25);
      k.box(EDGE, x - 0.75, x + 0.75, 5.75, 5.95, 0, 0.18);
    }
    for (const o of holes) k.surround(GROOVE, o, 0.14, 0, 0.06, o.w > 1.5);
    k.wall(YELLOW, -l / 2, l / 2, 0.2, 13.1, 0, holes);
    k.box(BARE, -l / 2, l / 2, 0.2, 0.9, 0, 0.08);
    k.mould(GROOVE, [[-l / 2, 0], [l / 2, 0]], band(0.12, 4.9, 5.15));
    k.mould(CREAM, [[-l / 2, 0], [l / 2, 0]], cornice(0.4, 12.6, 13.2));
  });
  // court walls, then the party walls
  const court: V2[] = [[-6.7, 5.4], [-15.8, 5.2], [-13.3, -8.4], [-6.7, -8.2]];
  k.edges(court, false, (l, i) => {
    const holes = [1.4, 5.4, 9.3].flatMap((y) => Array.from({ length: Math.floor(l / 2.6) }, (_, j) => pane((j + 0.5 - Math.floor(l / 2.6) / 2) * 2.6, y, 1.1, 2)));
    k.wall(CREAM, -l / 2, l / 2, 0.2, i ? 12.5 : 14.6, 0, holes);
  });
  k.edges([[-6.7, -14.9], [-19.3, -14.2], [-20.7, -5.2], [-21.2, -2], [-23.1, 10.7]], false, (l, i) => k.sheet(BARE, [[-l / 2, 0.2], [l / 2, 0.2], [l / 2, i === 3 ? 13.2 : i ? 19.2 : 15.5], ...(i === 3 ? [[l / 2 - 3.6, 16.4], [l / 2 - 3.6, 19.2]] as V2[] : []), [-l / 2, i ? 19.2 : 15.5]], [], 0));
  const [a, b, c, d]: V3[] = [[-22.7, 19.3, 7.3], [-19.8, 16.4, 7.4], [-17.6, 14.6, 5], [-13.4, 12.5, -8.4]];
  k.roof(TILE, [[-23.3, 13.2, 11], [-6.6, 13.2, 11.6], [-6.6, 16.4, 7.8], [-22.7, 16.4, 7.3]]);
  k.roof(TILE, [b, [-6.6, 16.4, 7.8], [-6.6, 14.5, 5.2], c]);
  k.roof(TILE, [a, b, c, [-15.6, 12.5, 5], d, [-19.4, 19.3, -14.3], [-21.2, 19.3, -2]]);
  k.tri(BARE, [-22.7, 16.4, 7.35], [-19.8, 16.4, 7.4], a);
  k.roof('sheet:#5f8f7c', [d, [-6.7, 12.5, -8.2], [-6.7, 15.5, -14.9], [-19.4, 15.5, -14.3]]);
  k.tri(BARE, d, [-19.4, 15.5, -14.3], [-19.4, 19.3, -14.3]);
  k.tri(BARE, d, [-19.4, 19.3, -14.3], [-19.4, 15.5, -14.3]);
  for (const [x, z, y] of [[-20.6, 9, 16.6], [-8.6, 8.9, 17.2], [-16.7, 5.2, 16.4]]) {
    k.box(CREAM, x - 0.6, x + 0.6, 13.5, y, z - 0.35, z + 0.35);
    k.box(STONE, x - 0.7, x + 0.7, y, y + 0.2, z - 0.45, z + 0.45);
  }
}

/** Reformierte Stadtkirche; +z is the front on the Dorotheergasse. */
export function buildReformierteStadtkirche(k: Kit) {
  k.at(MX, 0, MZ, 0, () => {
    front(k);
    tower(k);
  });
  body(k);
  parish(k);
}

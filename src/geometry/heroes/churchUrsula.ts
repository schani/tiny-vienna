import { roofCross } from './finials';
import type { Kit, Opening, V2, V3 } from './churchKit';
import { band, cornice, flags, rect } from './churchKit';

const WALL = '#e6d9bf';
const LIGHT = '#ece2cd';
const FRAME = '#cdb68c';
const STONE = 'limestone:#c2ab84';
const PLINTH = '#cbb995';
const DOOR = '#7a4129';
const IRON = '#35353a';
const COPPER = 'sheet:#86c9ae';
const DARK = 'sheet:#64897c';
const GUTTER = '#6f675c';
const TILE = 'tile:#9a6b58';
const TILE_DARK = 'tile:#744f42';
const RIDGE = '#a57a66';
const GLASS = 'glass:#434b52';

const [W, F] = [9.5, 13.9];
const PILASTERS = [-8.95, -6.75, -2.55, 2.55, 6.75, 8.95];

function grille(k: Kit, o: Opening) {
  const [x0, x1, y0, y1] = [o.x - o.w / 2, o.x + o.w / 2, o.y, o.y + o.h * 0.88];
  for (let c = x0 - (y1 - y0); c < x1; c += 0.32) {
    const [a, b] = [Math.max(x0, c), Math.min(x1, c + (y1 - y0))];
    if (b - a < 0.08) continue;
    k.limb(IRON, [a, y0 + a - c, 0.02], [b, y0 + b - c, 0.02], 0.026, 0.026, 4);
    k.limb(IRON, [x0 + x1 - a, y0 + a - c, 0.02], [x0 + x1 - b, y0 + b - c, 0.02], 0.026, 0.026, 4);
  }
}

/** basket in front of the lower part of a window */
function basket(k: Kit, x: number, y: number, w: number) {
  for (let i = 0; i <= 8; i++) k.box(IRON, x - w / 2 + (i * w) / 8 - 0.02, x - w / 2 + (i * w) / 8 + 0.02, y, y + 0.95, 0.1, 0.14);
  for (const h of [0, 0.45, 0.95]) k.box(IRON, x - w / 2, x + w / 2, y + h - 0.02, y + h + 0.03, 0, 0.15);
}

function bay(k: Kit, x: number, rows: Opening[]) {
  const [low, mid, top] = rows;
  for (const o of rows) {
    k.box(FRAME, x - 1, x - o.w / 2 - 0.12, o.y - 0.3, o.y + o.h + 0.35, 0, 0.07);
    k.box(FRAME, x + o.w / 2 + 0.12, x + 1, o.y - 0.3, o.y + o.h + 0.35, 0, 0.07);
    k.box(FRAME, x - 1, x + 1, o.y - 0.4, o.y - 0.12, 0, 0.1);
    k.sheet(FRAME, [[x - 1, o.y + o.h + 0.12], [x + 1, o.y + o.h + 0.12], [x + 1, o.y + o.h + 0.35], [x - 1, o.y + o.h + 0.35]], [], 0.07);
    k.surround(STONE, o, 0.13, 0, 0.12);
    for (const s of [-1, 1]) k.box(FRAME, x + s * 1.02 - 0.09, x + s * 1.02 + 0.09, o.y + o.h - 0.3, o.y + o.h + 0.1, 0, 0.1);
  }
  k.mould(FRAME, [[x - 1.1, 0], [x - 1.1, 0.12], [x + 1.1, 0.12], [x + 1.1, 0]], cornice(0.3, low.y + low.h + 0.55, low.y + low.h + 0.9));
  for (const o of [mid, top]) k.pediment(FRAME, WALL, x - 1.15, x + 1.15, o.y + o.h + 0.35, 0.8, 0.08, 0.45, 0.16, 'seg');
  grille(k, low);
  grille(k, mid);
  basket(k, x, top.y, top.w);
}

function portal(k: Kit, door: Opening, mid: Opening, top: Opening) {
  k.surround(STONE, door, 0.3, 0, 0.2, true);
  k.surround('#b59c74', door, 0.1, 0.2, 0.28, true);
  for (const s of [-1, 1]) {
    k.box(PLINTH, s * 1.66 - 0.36, s * 1.66 + 0.36, 0.2, 1.5, 0, 0.62);
    k.pilaster(STONE, s * 1.66, 1.5, 4.85, 0.5, 0, 0.42);
    k.box(STONE, s * 1.66 - 0.34, s * 1.66 + 0.34, 4.85, 5.4, 0, 0.5);
    // broken pediment
    k.slab(STONE, [[s * 2.2, 5.75], [s * 0.95, 6.55], [s * 0.95, 6.28], [s * 2.2, 5.6]], 0, 0.85);
    k.slab(FRAME, [[s * 1.95, 5.75], [s * 0.95, 6.3], [s * 0.95, 5.75]], 0, 0.45);
    k.urn(FRAME, s * 1.05, 6.35, 0.5, 0.7);
    // carved leaves of the door
    k.box(DOOR, s < 0 ? -0.95 : 0.02, s < 0 ? -0.02 : 0.95, 0.5, 3.5, -0.4, -0.3);
    k.box('#8c4d31', s * 0.48 - 0.32, s * 0.48 + 0.32, 1.7, 3.1, -0.3, -0.24);
    k.box('#8c4d31', s * 0.48 - 0.32, s * 0.48 + 0.32, 0.7, 1.4, -0.3, -0.24);
    k.box('#8c4d31', s * 0.48 - 0.36, s * 0.48 + 0.36, 3.75, 4.35, -0.35, -0.28);
  }
  k.box('#8c4d31', -0.95, 0.95, 3.48, 3.65, -0.4, -0.2);
  k.box('#8c4d31', -0.06, 0.06, 0.5, 4.5, -0.4, -0.18);
  k.box(STONE, -1.35, 1.35, 4.85, 5.4, 0, 0.3);
  k.mould(STONE, [[-2.05, 0], [-2.05, 0.5], [-1.3, 0.5], [-1.3, 0.3], [1.3, 0.3], [1.3, 0.5], [2.05, 0.5], [2.05, 0]], cornice(0.34, 5.35, 5.75));
  k.box('#aaa294', -1.4, 1.4, 0.2, 0.36, 0, 1);
  k.box('#b5ad9f', -1.25, 1.25, 0.36, 0.5, -0.3, 0.75);
  k.surround(FRAME, mid, 0.3, 0, 0.1);
  k.arc(FRAME, 0, 9.05, 0.95, 1.25, 0, 0.4, 0.25, Math.PI - 0.25, 12);
  for (const s of [-1, 1]) k.box(FRAME, s < 0 ? -1.6 : 1.1, s < 0 ? -1.1 : 1.6, 9.15, 9.35, 0, 0.36);
  grille(k, mid);
  k.surround(FRAME, top, 0.24, 0, 0.1);
  k.box(FRAME, -1.2, 1.2, top.y - 0.25, top.y, 0, 0.16);
  basket(k, 0, top.y, top.w);
}

function front(k: Kit) {
  const rows = (x: number): Opening[] => [[2.65, 2.35], [6.65, 2.7], [11.15, 2.1]].map(([y, h]): Opening => ({ x, y, w: 1.3, h, top: 'round', fill: GLASS, bars: [2, 4], bar: '#b9ad97', deep: 0.4 }));
  const [l, r] = [rows(-4.65), rows(4.65)];
  const door: Opening = { x: 0, y: 0.5, w: 1.9, h: 4.05, fill: '#5e3220', deep: 0.4 };
  const mid: Opening = { x: 0, y: 6.4, w: 1.5, h: 3.2, top: 'round', fill: GLASS, bars: [3, 6], bar: '#a89f8f', deep: 0.4 };
  const top: Opening = { x: 0, y: 10.4, w: 1.6, h: 4.5, top: 'round', fill: GLASS, bars: [4, 8], bar: '#d8d0c0', deep: 0.4 };
  const niches = [-7.85, 7.85].flatMap((x) => [[5.7, 3.6], [11.3, 3.5]].map(([y, h]): Opening => ({ x, y, w: 1.1, h, top: 'round', fill: '#cdbf9f', deep: 0.5 })));
  k.wall(WALL, -W, W, 0.2, 17.3, 0, [door, mid, top, ...l, ...r, ...niches]);
  bay(k, -4.65, l);
  bay(k, 4.65, r);
  portal(k, door, mid, top);
  for (const o of niches) k.box(WALL, o.x - 0.7, o.x + 0.7, o.y + o.h - 0.62, o.y + o.h - 0.48, 0, 0.08);
  k.box('#3a3632', -8.05, -7.75, 6.9, 7.6, -0.5, -0.46);

  // plinth and pilasters break forward together
  const run: V2[] = [];
  for (const x of PILASTERS) run.push([x - 0.5, 0], [x - 0.5, 0.18], [x + 0.5, 0.18], [x + 0.5, 0]);
  for (const [a, b] of [[-W, -2.02], [2.02, W]]) {
    k.box(PLINTH, a, b, 0.2, 1.45, 0, 0.16);
    k.box('#d5c5a3', a, b, 1.45, 1.65, 0, 0.24);
  }
  for (const x of [-5.4, 4.2]) k.box('#3c3833', x, x + 0.75, 0.45, 1.05, 0.16, 0.18);
  for (const x of PILASTERS) {
    k.box(PLINTH, x - 0.55, x + 0.55, 0.2, 1.45, 0, 0.36);
    k.box('#d5c5a3', x - 0.6, x + 0.6, 1.45, 1.65, 0, 0.44);
    k.box(LIGHT, x - 0.45, x + 0.45, 1.65, 14.7, 0, 0.18);
    k.mould(FRAME, [[x - 0.45, 0], [x - 0.45, 0.18], [x + 0.45, 0.18], [x + 0.45, 0]], [[0, 14.55], [0.05, 14.55], [0.05, 14.7], [0, 14.72], [0, 14.95], [0.12, 15.05], [0.22, 15.25], [0.22, 15.4], [0, 15.4]]);
    k.box(LIGHT, x - 0.45, x + 0.45, 15.4, 16.35, 0, 0.18);
  }
  k.mould(FRAME, run, band(0.06, 15.55, 15.8));
  k.mould(FRAME, [[-W, 0], ...run, [W, 0]], cornice(0.65, 16.3, 17.3));
  k.deck(GUTTER, [[-W, 0.8], [W, 0.8], [W, -1.6], [-W, -1.6]], 17.31);
  flags(k, -7.85, 5.2);
  k.box('#e8e4da', 7.4, 8.1, 1.9, 3.1, 0, 0.08);
}

/** pedimented attic between scrolls, balls and obelisks */
function attic(k: Kit) {
  const tall = 1.12;
  k.at(0, 17.3 * (1 - tall), F - 0.15, 0, () => {
    const [w, y0, y1] = [5.3, 17.3, 22.2];
    k.box(LIGHT, -w, w, y0, y1, -1, 0);
    k.box(LIGHT, -w, w, y0, 17.7, 0, 0.12);
    for (const s of [-1, 1]) {
      for (const x of [4.75, 2.55]) {
        k.box(LIGHT, s * x - 0.42, s * x + 0.42, y0, 21.2, 0, 0.16);
        k.mould(FRAME, [[s * x - 0.42, 0], [s * x - 0.42, 0.16], [s * x + 0.42, 0.16], [s * x + 0.42, 0]], cornice(0.16, 21.1, 21.5));
      }
      k.surround(WALL, { x: s * 3.65, y: 18, w: 0.9, h: 2.9 }, 0.08, 0, 0.06);
      // scroll leaning on the attic, ball, obelisk
      const p: V2[] = [[s * w, 17.3], [s * w, 20.2]];
      for (let i = 0; i <= 8; i++) {
        const a = (i / 8) * (Math.PI / 2);
        p.push([s * (w + 0.55 + 1.5 * (1 - Math.cos(a))), 19.7 - 1.7 * Math.sin(a)]);
      }
      p.push([s * 7.55, 18.35], [s * 7.85, 17.95], [s * 7.9, 17.3]);
      k.slab(LIGHT, p, -0.75, 0, true);
      k.scroll(LIGHT, s * (w + 0.42), 20.35, 0.55, -0.85, 0.15);
      k.box(LIGHT, s * 7.45 - 0.3, s * 7.45 + 0.3, 18.2, 18.65, -0.7, 0);
      k.ball(LIGHT, [s * 7.45, 19, -0.35], 0.42, 10);
      k.box(LIGHT, s * 8.7 - 0.55, s * 8.7 + 0.55, 17.3, 18.4, -0.95, 0.15);
      k.mould(LIGHT, rect(s * 8.7 - 0.55, s * 8.7 + 0.55, -0.95, 0.15), cornice(0.14, 18.35, 18.6), true);
      k.lathe(LIGHT, [[0.62, 18.6], [0.24, 21.4], [0, 21.5]], s * 8.7, -0.4, 4, [1, 1], Math.PI / 4);
      k.ball(LIGHT, [s * 8.7, 21.65, -0.4], 0.27, 8);
      k.box(LIGHT, s * 4.95 - 0.3, s * 4.95 + 0.3, 23, 23.35, -0.6, 0);
      k.lathe(LIGHT, [[0.2, 23.35], [0.34, 23.6], [0.36, 23.85], [0.25, 24.05], [0, 24.1]], s * 4.95, -0.3, 8);
    }
    k.surround(WALL, { x: 0, y: 18.1, w: 3.2, h: 2.7 }, 0.1, 0, 0.07);
    k.mould(LIGHT, [[-w, -1], [-w, 0.16], [w, 0.16], [w, -1]], [[0, 21.5], [0.06, 21.5], [0.06, 21.8], [0, 21.85]]);
    k.mould(LIGHT, [[-w, -1], [-w, 0.16], [w, 0.16], [w, -1]], cornice(0.5, 22, 22.75));
    k.box(LIGHT, -w, w, 22, 22.75, -1, 0.16);
    k.pediment(LIGHT, WALL, -4.5, 4.5, 22.7, 2.1, 0.12, 0.6, 0.24);
    k.at(0, 0, -1, Math.PI, () => k.sheet(LIGHT, [[-w, y1], [w, y1], [w, 22.75], [4.5, 22.75], [0, 24.7], [-4.5, 22.75], [-w, 22.75]], [], 0));
    k.box(LIGHT, -0.4, 0.4, 24.4, 25.05, -0.4, 0.4);
    k.cross('gilt:#d8a93c', 0, 25, 0, 2);
  }, [1, tall, 1]);
}

function tower(k: Kit) {
  const r = 1.62;
  k.at(-0.15, 0, 11.15, 0, () => {
    k.ring(4, r, () => {
      const o = [-0.72, 0.72].map((x): Opening => ({ x, y: 28.45, w: 0.95, h: 2.05, top: 'round', fill: '#1f2623', deep: 0.3 }));
      k.wall(DARK, -r, r, 22, 31.4, 0, o);
      for (const q of o) for (let y = 28.55; y < 30.2; y += 0.2) k.box('#6d9a8a', q.x - 0.45, q.x + 0.45, y, y + 0.08, -0.22, -0.06);
      for (const x of [-r + 0.12, 0, r - 0.12]) {
        k.box('#5d8f7f', x - 0.12, x + 0.12, 28.3, 31.2, 0, 0.1);
        k.box('#5d8f7f', x - 0.17, x + 0.17, 29.85, 30, 0, 0.16);
      }
      // arched gable breaking the cornice
      k.arc(DARK, 0, 31.2, 0, 1.05, -0.2, 0.12, 0, Math.PI, 12);
      k.arc(COPPER, 0, 31.2, 1.02, 1.25, -0.3, 0.42, 0, Math.PI, 12);
      for (const s of [-1, 1]) k.scroll(COPPER, s * 1.13, 31.05, 0.17, 0, 0.44);
    });
    const sq = rect(-r, r, -r, r);
    k.mould('#3f6357', sq, [[0, 27.8], [0.2, 27.85], [0.24, 28.1], [0, 28.3]], true);
    // the cornice runs only at the corners
    for (const a of [-1, 1]) for (const b of [-1, 1]) k.box('#4d7466', a * 1.6 - 0.36, a * 1.6 + 0.36, 31.1, 31.45, b * 1.6 - 0.36, b * 1.6 + 0.36);
    const q = Math.SQRT2;
    k.lathe(COPPER, [[1.75, 31.4], [1.5, 31.6], [1.62, 32], [1.72, 32.45], [1.62, 32.95], [1.3, 33.35], [0.8, 33.55], [0.62, 33.65]].map(([x, y]): V2 => [x * q, y]), 0, 0, 4, [1, 1], Math.PI / 4);
    k.ring(4, 1.55, () => {
      k.arc(COPPER, 0, 32.75, 0.16, 0.34, -0.3, 0.2, 0, 2 * Math.PI, 10);
      k.arc('#2a312e', 0, 32.75, 0, 0.17, -0.3, 0.12, 0, 2 * Math.PI, 8);
    });
    // lantern
    k.ring(4, 0.6, () => {
      const o: Opening = { x: 0, y: 33.8, w: 0.5, h: 0.95, top: 'round', fill: '#39434a', deep: 0.2 };
      k.wall(COPPER, -0.6, 0.6, 33.5, 35, 0, [o]);
      for (const s of [-1, 1]) k.box(COPPER, s * 0.47 - 0.11, s * 0.47 + 0.11, 33.6, 34.9, 0, 0.1);
    });
    k.mould('#4d7466', rect(-0.6, 0.6, -0.6, 0.6), cornice(0.32, 34.85, 35.15), true);
    k.lathe(COPPER, [[1.25, 35.12], [0.7, 35.3], [0.72, 35.55], [0.5, 35.7], [0.14, 35.8], [0.09, 36.6]], 0, 0, 4, [1, 1], Math.PI / 4);
    k.at(0, 36.53, 0, 0, () => roofCross(k, '#6b5636', 'gilt:#c9a04a', 1.97, 0.32, 'double'));
  });
}

function body(k: Kit) {
  const [x0, x1, zb, E] = [-9.6, 9.5, -14, 16.6];
  for (const [x, s] of [[x0, -1], [x1, 1]]) k.at(x, 0, 0, (s * Math.PI) / 2, () => {
    const [a, b] = s > 0 ? [-F, -zb] : [zb, F];
    const o = [-10.5, -6, -1.5, 3].map((z): Opening => ({ x: -s * z, y: 9, w: 2, h: 4.8, top: 'round', fill: GLASS, bars: [3, 6], bar: '#b9ad97' }));
    k.wall(WALL, a, b, 0.2, E, 0, o);
    for (const q of o) k.surround(LIGHT, q, 0.22, 0, 0.07);
    k.mould(LIGHT, [[a, 0], [b, 0]], cornice(0.45, E - 0.6, E));
  });
  k.at(0, 0, zb, Math.PI, () => {
    k.wall(WALL, -x1, -x0, 0.2, E, 0);
    k.mould(LIGHT, [[-x1, 0], [-x0, 0]], cornice(0.45, E - 0.6, E));
  });
  // hipped main roof; cross roofs run into the convent on both sides
  const [f, r]: V3[] = [[0.3, 27.5, 9.7], [0.3, 27.5, -8.9]];
  const [e0, e1, z1] = [x0 - 0.4, x1 + 0.4, 12.6];
  k.roof(TILE_DARK, [[e0, E - 0.2, zb - 0.4], [e0, E - 0.2, z1], f, r]);
  k.roof(TILE, [[e1, E - 0.2, zb - 0.4], [e1, E - 0.2, z1], f, r]);
  k.roof(TILE, [[e0, E - 0.2, zb - 0.4], [e1, E - 0.2, zb - 0.4], r]);
  k.roof(TILE_DARK, [[e0, E - 0.2, z1], [e1, E - 0.2, z1], f]);
  k.ridge(RIDGE, f, r, 0.16);
  for (const x of [e0, e1]) k.ridge(RIDGE, [x, E - 0.2, zb - 0.4], r, 0.13);
  for (const s of [-1, 1]) {
    const x = s < 0 ? x0 : x1;
    k.roof(TILE_DARK, [[x, 18.3, 13], [s * 5.5, 18.3, 13], [s * 3.6, 23, 9.4], [x, 23, 9.4]]);
    k.roof(TILE, [[x, 17.4, 4.6], [s * 8.4, 17.4, 4.6], [s * 3.6, 23, 9.4], [x, 23, 9.4]]);
    k.ridge(RIDGE, [x, 23, 9.4], [s * 3.6, 23, 9.4], 0.13);
    k.at(x, 0, 0, (s * Math.PI) / 2, () => k.sheet(WALL, [[-s * 4.6, E - 0.5], [-s * 13, E - 0.5], [-s * 13, 18.25], [-s * 9.4, 22.9], [-s * 4.6, 17.35]], [], 0.01));
  }
  for (const x of [-5.5, -1.8, 1.8]) k.box(LIGHT, x - 0.35, x + 0.35, 17.5, 19.4, -13.3, -12.4);
}

/** Ursulinenkirche; +z to the Johannesgasse, +x to the west. */
export function buildUrsulinenkirche(k: Kit) {
  body(k);
  k.at(0, 0, F, 0, () => front(k));
  attic(k);
  tower(k);
}

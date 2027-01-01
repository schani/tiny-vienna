import type { Kit, Opening, Tint, V2, V3 } from './churchKit';
import { band, cornice, dormer, flags, lean, ngon, outline } from './churchKit';

const WHITE = '#e6e0d3';
const TRIM = '#efeadf';
const DEEP = '#cfc8ba';
const FIGURE = '#ded5c2';
const PLASTER = '#d8d1c2';
const STONE = 'limestone:#b9aa8b';
const EDGE = '#9c8f75';
const INFILL = '#c4b692';
const TILE = 'tile:#64544a';
const TILE_RED = 'tile:#a05a40';
const LEAD = '#5b6163';
const COPPER = '#6fa894';
const WOOD = '#4a3426';
const GLASS = 'glass:#39444d';

const sash = (k: Kit, x: number, y: number, w: number, h: number): Opening => {
  const o: Opening = { x, y, w, h, fill: GLASS, bars: [2, 3], bar: '#5d5247', deep: 0.3 };
  k.surround(TRIM, o, 0.16, 0, 0.07);
  k.box(TRIM, x - w / 2 - 0.35, x + w / 2 + 0.35, y - 0.3, y - 0.12, 0, 0.2);
  return o;
};
/** giant pilaster on a plinth, with the entablature stepping forward over it */
function giant(k: Kit, x: number, w = 1.1) {
  k.box(WHITE, x - w * 0.75, x + w * 0.75, 6.9, 8.2, 0, 0.5);
  k.pilaster(TRIM, x, 8.2, 18, w, 0, 0.32);
  k.box(WHITE, x - w * 0.62, x + w * 0.62, 18, 19.5, 0, 0.4);
  for (const s of [-1, 0, 1]) k.box(TRIM, x + s * w * 0.32 - 0.08, x + s * w * 0.32 + 0.08, 18.35, 19.3, 0.4, 0.5);
}
/** small statue niche under a broken gable, over a low window */
function aedicule(k: Kit, x: number, curved = false): Opening {
  const o: Opening = { x, y: 11.2, w: 1.25, h: 2.7, top: 'round', fill: DEEP, deep: 0.5 };
  k.surround(TRIM, o, 0.2, 0, 0.14);
  for (const s of [-1, 1]) k.box(TRIM, x + s * 0.95 - 0.14, x + s * 0.95 + 0.14, 11, 14, 0, 0.24);
  k.box(TRIM, x - 1.25, x + 1.25, 10.7, 11, 0, 0.35);
  k.pediment(TRIM, WHITE, x - 1.3, x + 1.3, 14.1, 0.95, 0.08, 0.4, 0.16, curved ? 'seg' : 'tri');
  k.pediment(TRIM, WHITE, x - 1.1, x + 1.1, 9.3, 0.8, 0.08, 0.3, 0.14);
  return o;
}
/** bowl heaped with flowers */
function vase(k: Kit, x: number, y: number, z: number, h: number) {
  k.lathe(FIGURE, ([[0.2, 0], [0.2, 0.05], [0.1, 0.1], [0.12, 0.16], [0.27, 0.28], [0.33, 0.42], [0.29, 0.55], [0.17, 0.63], [0.18, 0.68], [0.29, 0.73], [0.29, 0.77], [0, 0.77]] as V2[]).map(([r, v]): V2 => [r * h, y + v * h]), x, z, 14);
  for (let i = 0; i < 11; i++) { const a = i * 2.4, r = 0.21 * Math.sqrt(1 - i / 11); k.ball(FIGURE, [x + Math.cos(a) * r * h, y + (0.8 + i * 0.014) * h, z + Math.sin(a) * r * h], 0.095 * h, 6); }
}
const entablature = (k: Kit, path: V2[]) => k.mould(TRIM, path, cornice(0.75, 19.4, 20.9));

/** front on the square; its own axis turns a little away from the nave */
function front(k: Kit) {
  // recessed middle above the terrace
  const big: Opening = { x: 0, y: 7.6, w: 2.6, h: 7.7, fill: 'glass:#8d9693', bars: [6, 13], bar: '#dcd8cc', deep: 0.45 };
  const eye: Opening = { x: 0, y: 15.75, w: 1.9, h: 1.3, top: 'oval', fill: GLASS, bars: [3, 2], bar: '#dcd8cc', deep: 0.4 };
  const holes = [big, eye];
  for (const x of [-6.75, 6.75]) holes.push(aedicule(k, x), sash(k, x, 15.8, 1.3, 2.2), { x, y: 7, w: 1.2, h: 2, fill: WOOD, deep: 0.25 });
  k.wall(WHITE, -9.4, 9.4, 6.8, 20.9, 0, holes);
  k.surround(TRIM, big, 0.35, 0, 0.16);
  k.surround(TRIM, eye, 0.2, 0, 0.12);
  for (const s of [-1, 1]) {
    k.box(TRIM, s * 2.05 - 0.28, s * 2.05 + 0.28, 7, 15.3, 0, 0.3);
    k.box(TRIM, s * 2.05 - 0.42, s * 2.05 + 0.42, 15.3, 15.7, 0, 0.45);
    for (const x of [3.35, 4.75]) giant(k, s * x);
    giant(k, s * 8.6, 0.8);
  }
  k.arc(TRIM, 0, 15.7, 1.75, 2.3, 0, 0.45, 0, Math.PI, 12);
  for (const s of [-1, 1]) entablature(k, s < 0 ? [[-9.4, 0], [-5.55, 0], [-5.55, 0.45], [-2.6, 0.45], [-2.6, 0]] : [[2.6, 0], [2.6, 0.45], [5.55, 0.45], [5.55, 0], [9.4, 0]]);
  // attic, broad segmental gable, scrolls and the upper storey
  k.box(WHITE, -9, 9, 20.9, 24.4, -1.6, -0.15);
  k.box(TRIM, -9.1, 9.1, 24.1, 24.4, -1.7, 0.05);
  // segmental gable, open below for the arms
  for (const [d, e, z] of [[0, 0.2, 1.05], [0.2, 0.42, 0.85], [0.42, 0.6, 0.55], [0.6, 0.95, 0.25]]) k.arc(TRIM, 0, 17.72, 6.08 - e, 6.08 - d, -0.15, z, 0.512, Math.PI - 0.512);
  k.box(WHITE, -5.1, 5.1, 24.4, 33.2, -1.6, -0.75);
  for (const s of [-1, 1]) {
    k.box(WHITE, s * 3.8 - 1.45, s * 3.8 + 1.45, 24.4, 33.2, -1.6, 0.05);
    k.box(TRIM, s * 3.8 - 1.55, s * 3.8 + 1.55, 24.4, 25.3, -1.6, 0.2);
    for (const x of [3.05, 4.6]) k.pilaster(TRIM, s * x, 25.3, 32.2, 0.85, 0.05, 0.22);
    k.scroll(WHITE, s * 6.85, 26.1, 1.65, -1.4, 0.02);
    k.slab(WHITE, [[s * 5.2, 24.4], [s * 7, 24.4], [s * 6.6, 27.6], [s * 5.7, 28.6], [s * 5.2, 30]], -1.4, -0.15, true);
    k.box(TRIM, s * 7 - 0.5, s * 7 + 0.5, 27.6, 27.9, -1.2, -0.2);
    vase(k, s * 5, 34.5, -0.6, 1.5);
  }
  const niche: Opening = { x: 0, y: 27.6, w: 1.7, h: 3.5, top: 'round', fill: DEEP, deep: 0.45 };
  k.surround(TRIM, niche, 0.22, -0.25, -0.1);
  k.sheet(WHITE, [[-2.35, 24.4], [2.35, 24.4], [2.35, 33.2], [-2.35, 33.2]], [outline(niche)], -0.22);
  k.at(0, 0, -0.2, 0, () => k.wall(TRIM, -1.4, 1.4, 26.4, 32.2, 0, [niche]));
  k.box(TRIM, -1.7, 1.7, 32.1, 32.5, -0.25, 0.2);
  k.box(TRIM, -1.2, 1.2, 27.2, 27.6, -0.25, 0.25);
  k.mould(TRIM, [[-5.2, -1.6], [-5.2, 0.1], [-2.4, 0.1], [-2.4, -0.2], [2.4, -0.2], [2.4, 0.1], [5.2, 0.1], [5.2, -1.6]], cornice(0.65, 33.1, 34.4));
  k.pediment(TRIM, WHITE, -4.4, 4.4, 34.3, 2.9, -0.4, 0.5, 0.4);
  k.arc(TRIM, 0, 32.6, 2.75, 3.1, -0.5, 0.2, 0.75, Math.PI - 0.75, 10);
  k.box(TRIM, -0.5, 0.5, 36.7, 37.4, -0.9, 0.3);
  k.roof(LEAD, [[-5.2, 34.4, -1.6], [5.2, 34.4, -1.6], [5.2, 34.4, 0], [-5.2, 34.4, 0]]);

  // terrace over the three doors
  k.at(0, 0, 7.8, 0, () => {
    const gate: Opening = { x: 0, y: 0.2, w: 2.7, h: 4.5, fill: WOOD, deep: 0.5 };
    const doors = [-7.1, 7.1].map((x): Opening => ({ x, y: 0.2, w: 1.7, h: 3, fill: WOOD, deep: 0.4 }));
    k.wall(WHITE, -9.4, 9.4, 0.2, 6.2, 0, [gate, ...doors]);
    for (const o of [gate, ...doors]) k.surround(TRIM, o, 0.26, 0, 0.12, true);
    for (const o of doors) k.pediment(TRIM, WHITE, o.x - 1.45, o.x + 1.45, 3.75, 0.85, 0.05, 0.4, 0.15, 'seg');
    // Wien-Kirche-am-Hof-1.jpg. Two single leaves and a double gate
    // under a dark transom. The plinth stops at each reveal.
    for (const o of doors) k.doorFields(o, '#593d2a', '#39261d', 2, true);
    k.doorFields({ ...gate, h: 3.5 }, '#60432f', '#36251c', 3);
    k.box('glass:#252b2c', -1.35, 1.35, 3.7, 4.7, -0.5, -0.47);
    for (let i=-5; i<=5; i++) k.box('#39342d', i*0.24-0.017, i*0.24+0.017, 3.7, 4.7, -0.47, -0.43);
    k.box(WOOD, -1.35, 1.35, 3.65, 3.77, -0.46, -0.35);
    for (const x of [-9, -4.1, 4.1, 9]) k.box(WHITE, x - 0.75, x + 0.75, 0.2, 6.2, 0, 0.2);
    for (const x of [-2.3, 2.3]) k.box(WHITE, x - 0.5, x + 0.5, 0.2, 6.2, 0, 0.14);
    for (const [a,b] of [[-9.4,-7.95],[-6.25,-1.35],[1.35,6.25],[7.95,9.4]]) k.box(DEEP, a, b, 0.2, 0.8, 0, 0.24);
    k.mould(TRIM, [[-9.4, 0], [9.4, 0]], cornice(0.45, 6.1, 6.8));
    k.at(-4.9, 0, 0.2, 0, () => flags(k, 0, 3.9));
    const P = [-8.7, -5.9, -3, 3, 5.9, 8.7];
    for (let i = 0; i + 1 < P.length; i++) k.balusters(TRIM, P[i] + 0.3, P[i + 1] - 0.3, 6.8, 7.8, 0, 0.42);
    for (const x of P) {
      k.box(TRIM, x - 0.32, x + 0.32, 6.8, 7.9, -0.3, 0.3);
      vase(k, x, 7.9, 0, 1.15);
    }
  });
  k.roof(LEAD, [[-9.4, 6.8, 0], [9.4, 6.8, 0], [9.4, 6.8, 7.9], [-9.4, 6.8, 7.9]]);
}

/** one wing beside the terrace: three storeys over a ground floor, segmental gable over the inner bay; mirrored for the left */
function wing(k: Kit, back: number) {
  const [a, b, z] = [9, 22.9, 7.5];
  k.at(0, 0, z, 0, () => {
    const holes: Opening[] = [];
    for (const x of [13, 19.2]) {
      for (const [y, h] of [[8, 2.7], [12.2, 2.9], [16.2, 2.3]]) {
        holes.push(sash(k, x, y, 1.45, h));
        k.box(TRIM, x - 1, x + 1, y + h + 0.45, y + h + 0.62, 0, 0.22);
      }
      const g: Opening = { x, y: 0.2, w: 2.7, h: 4.5, fill: x < 15 ? WOOD : 'glass:#2f3336', deep: 0.4 };
      k.surround(TRIM, g, 0.2, 0, 0.1, true);
      holes.push(g);
    }
    k.wall(WHITE, a, b, 0.2, 20.9, 0, holes);
    for (const x of [10, 16.1, 22.1]) {
      giant(k, x);
      k.box(WHITE, x - 0.85, x + 0.85, 0.2, 6.2, 0, 0.3);
    }
    k.box(DEEP, a, b, 0.2, 0.8, 0, 0.34);
    k.mould(TRIM, [[a - 0.1, 0.1], [b, 0.1]], cornice(0.4, 6.1, 6.8));
    k.pediment(TRIM, WHITE, a - 0.3, 17.3, 20.6, 2.7, 0.1, 1.05, 0.38, 'seg');
    k.box(WHITE, a, 17.2, 20.6, 21.6, -1, 0.05);
    k.box(TRIM, 12.4, 13.6, 22.8, 23.4, -0.8, 0.5);
    k.box(TRIM, 16.4, 17.2, 21, 22.6, -0.6, 0.4);
    vase(k, 16.8, 22.6, -0.1, 1.5);
  });
  entablature(k, [[a, 0], [a, z], [b, z], [b, back]]);
  // side toward the terrace
  k.at(a, 0, 3.9, -Math.PI / 2, () => {
    k.wall(WHITE, -3.9, 3.6, 0.2, 20.9, 0, [aedicule(k, 0, true), sash(k, 0, 15.8, 1.3, 2.2)]);
    for (const x of [-2.6, 2.6]) giant(k, x, 1);
    k.pediment(TRIM, WHITE, -3.3, 3.4, 20.6, 2.4, 0, 0.85, 0.35, 'seg');
    k.box(WHITE, -1.6, 1.6, 21, 24.3, -1, -0.1);
    k.box(TRIM, -1.8, 1.8, 24.3, 24.6, -1.1, 0.05);
    vase(k, -1, 24.6, -0.5, 1.6);
    for (const x of [-2.9, 3]) {
      k.box(TRIM, x - 0.35, x + 0.35, 21, 22.3, -0.7, 0);
      vase(k, x, 22.3, -0.35, 1.3);
    }
  });
  k.at(b, 0, (z + back) / 2, Math.PI / 2, () => k.wall(PLASTER, -(z - back) / 2, (z - back) / 2, 0.2, 20.9, 0, []));
  k.at((a + b) / 2, 0, back, Math.PI, () => k.wall(PLASTER, -(b - a) / 2, (b - a) / 2, 0.2, 20.9, 0, []));
  const [m, y, h] = [(z + back) / 2, 20.8, 24.3];
  const [p, q]: V3[] = [[a + 2.5, h, m], [b - 3, h, m]];
  k.roof(TILE, [[a, y, z + 0.28], [b + 0.4, y, z + 0.28], q, p]);
  k.roof(TILE, [[a, y, back - 0.3], [b + 0.4, y, back - 0.3], q, p]);
  k.roof(TILE, [[b + 0.4, y, z + 0.28], [b + 0.4, y, back - 0.3], q]);
  k.roof(TILE, [[a, y, z + 0.28], [a, y, back - 0.3], p]);
  k.limb('#8a5a45', p, q, 0.16, 0.16, 4);
}

function buttress(k: Kit, t: Tint, x: number, w: number, d: number, y1: number, y0 = 0.2) {
  for (const [a, b, p] of [[y0, y0 + (y1 - y0) * 0.6, d], [y0 + (y1 - y0) * 0.6, y1, d * 0.72]]) {
    k.box(t, x - w / 2, x + w / 2, a, b, -0.1, p);
    k.quad(EDGE, [x - w / 2 - 0.05, b, p + 0.1], [x + w / 2 + 0.05, b, p + 0.1], [x + w / 2 + 0.05, b + (b === y1 ? 1.4 : 0.5), b === y1 ? 0 : p * 0.7], [x - w / 2 - 0.05, b + (b === y1 ? 1.4 : 0.5), b === y1 ? 0 : p * 0.7]);
  }
}
const gutter = (k: Kit, path: V2[], y: number) => {
  k.mould(TRIM, path, [[0, y - 0.5], [0.3, y - 0.12], [0.3, y - 0.06]]);
  k.mould(LEAD, path, [[0.3, y - 0.06], [0.5, y - 0.06], [0.5, y + 0.08], [0.2, y + 0.12]]);
};

function nave(k: Kit) {
  const [x0, x1, zb, zf] = [-13.3, 6.9, -22.9, 15.5];
  k.at(x0, 0, 0, -Math.PI / 2, () => {
    const holes = [8.4, 0.2, -8.6, -17.3].map((x): Opening => ({ x, y: 15.8, w: 2.6, h: 5.4, top: 'gothic', fill: 'glass:#454b4d', bars: [3, 5], bar: '#8f8a7e', deep: 0.5 }));
    for (const o of holes) k.surround(STONE, o, 0.22, 0, 0.05);
    k.wall(PLASTER, zb, zf, 0.2, 23.5, 0, holes);
    for (const x of [4.6, -4.2, -13, -21.8]) buttress(k, PLASTER, x, 1.3, 1.6, 21.4, 9);
  });
  gutter(k, [[x0, zb], [x0, zf]], 23.5);
  k.at(x1, 0, (zb + zf) / 2, Math.PI / 2, () => k.wall(PLASTER, (zb - zf) / 2, (zf - zb) / 2, 0.2, 25.6, 0, []));
  gutter(k, [[x1, zf], [x1, zb]], 25.6);
  const [r, h] = [-2.3, 35.9];
  k.slab(PLASTER, [[x0, 15], [x1, 15], [x1, 25.9], [r, h + 0.2], [x0, 23.8]], 14, 14.3, true);
  k.roof(TILE, [[x0 - 0.4, 23.4, 14.2], [x0 - 0.4, 23.4, zb], [r, h, zb], [r, h, 14.2]]);
  k.roof('tile:#6e5a4d', [[x1 + 0.4, 25.5, 14.2], [x1 + 0.4, 25.5, zb], [r, h, zb], [r, h, 14.2]]);
  k.limb('#9b5b42', [r, h, zb], [r, h, 14.2], 0.2, 0.2, 5);
  // gable over the choir
  k.at(0, 0, zb, Math.PI, () => {
    k.sheet(PLASTER, [[-x1, 0.2], [-x0, 0.2], [-x0, 23.4], [-r, h], [-x1, 25.6]], [], 0);
    for (const [x, y] of [[x0, 23.4], [x1, 25.6]]) k.slab(EDGE, [[-x, y - 0.2], [-r, h - 0.2], [-r, h + 0.45], [-x, y + 0.45]], -0.5, 0.25, true);
    for (const [x, y] of [[-3.4, 30.2], [8, 26.6]]) k.box('#3a342d', x - 0.35, x + 0.35, y, y + 1, 0, 0.06);
  });
  for (const [z, y] of [[8, 28], [-6.5, 28]]) k.at(x0 - 0.4 + (y - 23.4) * 0.888 - 0.6, y, z, -Math.PI / 2, () => dormer(k, '#77624f', TILE, 0.9, 0.7, 1.6));

  // chapels and sacristy along the north side
  const p: V3[] = [[-13.3, 12.1, 14.8], [-20.5, 12.1, 9.4], [-20.4, -30.2, 9.4], [-17, -30.2, 9.4], [-13.3, -23, 14.8]];
  lean(k, WHITE, TILE_RED, [...p].reverse(), [0, 1, 2, 3, 4]);
  k.at(-20.45, 0, 0, -Math.PI / 2, () => {
    const holes: Opening[] = [];
    for (let i = 0; i < 9; i++) {
      const x = 9.6 - i * 4.65;
      holes.push(sash(k, x, 1.6, 1.3, 1.9), sash(k, x, 6, 1.3, 1.9));
    }
    k.wall(WHITE, -30.2, 12.1, 0.2, 9.4, 0, holes);
    k.box(DEEP, -30.2, 12.1, 0.2, 0.9, 0, 0.08);
    k.box(TRIM, -30.2, 12.1, 4.8, 5, 0, 0.08);
  });
  gutter(k, [[-9.7, -30.2], [-20.45, -30.2], [-20.45, 12.1]], 9.4);
  k.at(-15.1, 0, -30.2, Math.PI, () => {
    const door: Opening = { x: -3.6, y: 0.2, w: 1.3, h: 2.9, fill: WOOD, deep: 0.3 };
    k.wall(WHITE, -5.4, 5.35, 0.2, 9.4, 0, [door, sash(k, -3.6, 6, 1.1, 1.7), sash(k, 0, 1.6, 1.2, 1.9), sash(k, 0, 6, 1.2, 1.9), sash(k, 3.4, 1.6, 1.2, 1.9), sash(k, 3.4, 6, 1.2, 1.9)]);
    k.doorFields(door, '#594230', '#31251e', 2);
    k.quad(LEAD, [-4.7, 3.5, 0.9], [-2.5, 3.5, 0.9], [-2.5, 4.1, 0], [-4.7, 4.1, 0]);
  });
  k.roof(TILE_RED, [[-20.4, 9.4, -30.5], [-9.7, 9.4, -30.5], [-9.7, 14.4, -24], [-13.3, 14.8, -23]]);
}

/** Gothic choir: tall arches, glazed below and walled up above */
function choir(k: Kit) {
  const E = 22.6;
  const arch = (x: number, w: number): Opening[] => {
    const o: Opening = { x, y: 5.6, w, h: 14.6, top: 'gothic', fill: INFILL, deep: 0.5 };
    k.surround(STONE, o, 0.22, 0, 0.06);
    k.surround(EDGE, { ...o, w: w - 0.6, h: 14.2 }, 0.14, -0.5, -0.36, true);
    k.box('glass:#50585a', x - w / 2 + 0.5, x + w / 2 - 0.5, 6, 13.2, -0.5, -0.4);
    for (let i = 1; i < 3; i++) k.box('#9b9484', x - w / 2 + 0.5 + (i * (w - 1)) / 3 - 0.06, x - w / 2 + 0.5 + (i * (w - 1)) / 3 + 0.06, 6, 13.2, -0.4, -0.3);
    for (let y = 7.2; y < 13; y += 1.2) k.box('#7d7a70', x - w / 2 + 0.5, x + w / 2 - 0.5, y - 0.04, y + 0.04, -0.4, -0.35);
    k.box(EDGE, x - w / 2, x + w / 2, 5.4, 5.65, -0.5, 0.2);
    return [o];
  };
  const wall = (l: number, holes: Opening[]) => {
    k.wall(STONE, -l / 2, l / 2, 0.2, E, 0, holes);
    k.box(EDGE, -l / 2, l / 2, 0.2, 1.2, 0, 0.2);
  };
  k.at(-9.8, 0, -35.95, -Math.PI / 2, () => {
    wall(26.1, [-10.1, -3.5, 3.1, 9.2].flatMap((x) => arch(x, 2.6)));
    for (const x of [-6.8, 0, 6.7]) buttress(k, STONE, x, 1.1, 1.9, 19.8);
    for (const x of [-11.9, -8.4, -5, -1.8, 1.7, 4.9, 8, 11]) k.arc('#4b4336', x, 21.3, 0, 0.24, 0, 0.03, 0, 2 * Math.PI, 6);
  });
  k.at(3.2, 0, -35.95, Math.PI / 2, () => wall(26.1, [9.9].flatMap((x) => arch(x, 2.2))));
  const apse: V2[] = [[3.2, -49], [-0.2, -52.4], [-5.8, -52.4], [-9.8, -49]];
  k.edges(apse, false, (l) => {
    wall(l, arch(0, 2.6));
    for (const s of [-1, 1]) k.arc('#4b4336', s * 1.8, 21.3, 0, 0.24, 0, 0.03, 0, 2 * Math.PI, 6);
  });
  for (const [x, z, a] of [[3.2, -49, 115], [-0.2, -52.4, 158], [-5.8, -52.4, 202], [-9.8, -49, 245]]) k.at(x, 0, z, (a * Math.PI) / 180, () => buttress(k, STONE, 0, 1.15, 1.9, 20));
  gutter(k, [[3.2, -23], ...apse, [-9.8, -23]], E + 0.1);
  const [r, h] = [-3.1, 31.5];
  const top: V3 = [r, h, -48.7];
  k.roof(TILE, [[-10.2, E, -22.9], [-10.2, E, -49.1], top, [r, h, -22.9]]);
  k.roof('tile:#7d5848', [[3.6, E, -22.9], [3.6, E, -49.1], top, [r, h, -22.9]]);
  const e: V2[] = [[3.6, -49.1], [0, -52.8], [-6, -52.8], [-10.2, -49.1]];
  for (let i = 0; i < 3; i++) k.roof(TILE, [[e[i][0], E, e[i][1]], [e[i + 1][0], E, e[i + 1][1]], top]);
  for (const a of e) k.limb('#9b5b42', [a[0], E, a[1]], top, 0.13, 0.13, 4);
  k.limb('#9b5b42', [r, h, -22.9], top, 0.17, 0.17, 5);
  k.at(-7.6, 25.6, -40.2, -Math.PI / 2, () => dormer(k, '#8d7f69', TILE, 1.5, 1.3, 2.4));
  // copper ridge turret
  k.at(r, 0, -47, 0, () => {
    k.box(COPPER, -0.95, 0.95, 30.2, 32.6, -0.95, 0.95);
    k.box('#88bba9', -1.1, 1.1, 32.5, 32.7, -1.1, 1.1);
    for (const x of [-1, 1]) for (const z of [-1, 1]) k.box(COPPER, x * 0.72 - 0.12, x * 0.72 + 0.12, 32.7, 34.2, z * 0.72 - 0.12, z * 0.72 + 0.12);
    k.box('#33403b', -0.6, 0.6, 32.7, 34.2, -0.6, 0.6);
    k.mould('#88bba9', ngon(4, 0.85), band(0.25, 34.2, 34.4), true);
    k.lathe(COPPER, [[1.45, 34.4], [0.75, 34.9], [0.3, 35.9], [0, 36.3]], 0, 0, 4, [1, 1], Math.PI / 4);
    k.cross('#3f5a51', 0, 36.2, 0, 1.6);
  });
  // two small shops between the buttresses of the apse
  for (const [i, wall_, frame, door] of [[0, '#e9e4d6', '#5b3527', '#4a2c20'], [1, '#2f5a45', '#d9a52e', '#c98f22']] as Array<[number, Tint, Tint, Tint]>) k.edges([apse[i], apse[i + 1]], false, (l) => {
    const [a, b] = [-l / 2 + 0.6, l / 2 - 0.6];
    k.box(wall_, a, b, 0.2, 2.9, 0, 1.5);
    k.quad('sheet:#4f8f76', [a - 0.1, 2.8, 1.8], [b + 0.1, 2.8, 1.8], [b + 0.1, 4.3, 0], [a - 0.1, 4.3, 0]);
    for (const s of [-1, 1]) k.tri('#4f8f76', [s * (b + 0.1), 2.8, 0], [s * (b + 0.1), 2.8, 1.8 * s > 0 ? 1.8 : 0], [s * (b + 0.1), 4.3, 0]);
    k.box(door, -0.45, 0.45, 0.3, 2.3, 1.5, 1.56);
    for (const s of [-1, 1]) {
      k.box(GLASS, s * 1.2 - 0.35, s * 1.2 + 0.35, 1.1, 2.2, 1.5, 1.54);
      for (const t of [-1, 1]) k.box(frame, s * 1.2 + t * 0.48 - 0.12, s * 1.2 + t * 0.48 + 0.12, 1, 2.3, 1.5, 1.57);
    }
  });
}

/** link between the south wing and the convent, flat metal roofs */
function link(k: Kit) {
  k.box(PLASTER, 7, 15.7, 0.2, 23.4, 5.5, 13.4);
  k.box(LEAD, 7, 15.9, 23.4, 23.6, 5.4, 13.6);
}

/** Kirche am Hof; +z is the front on the square with its terrace, the Gothic nave and choir lie behind. */
export function buildKircheAmHof(k: Kit) {
  k.at(-1.6, 0, 15.7, (-6 * Math.PI) / 180, () => {
    front(k);
    wing(k, -3.6);
    k.at(0, 0, 0, 0, () => wing(k, -1), [-1, 1, 1]);
  });
  nave(k);
  choir(k);
  link(k);
}

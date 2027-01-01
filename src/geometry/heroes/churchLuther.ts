import { roofCross } from './finials';
import type { Kit, Opening, V2, V3 } from './churchKit';
import { band, cornice, flags } from './churchKit';

const GREY = '#dcd8cf';
const LIGHT = '#e7e3da';
const BASE = 'block:#c6c1b6';
const SHADE = '#bfbab0';
const YARD = '#d6d0c2';
const TILE_RED = 'tile:#8f6150';
const TILE = 'tile:#66564c';
const LEAD = '#6b7072';
const GLASS = 'glass:#39444d';
const WOOD = '#5a3524';

/** middle bay of the grey front on the lane: portal, blind arch window, pediment and bell gable */
function front(k: Kit) {
  const W = 5.85;
  const door: Opening = { x: 0, y: 0.7, w: 1.95, h: 4.4, top: 'round', fill: WOOD, deep: 0.35 };
  const low = [-3.9, 3.9].map((x): Opening => ({ x, y: 2.2, w: 1.15, h: 1.8, fill: GLASS, bars: [2, 2], bar: '#cfd0c8', deep: 0.3 }));
  k.wall(BASE, -W, W, 0.2, 5.6, 0.15, [door, ...low]);
  k.mould(BASE, [[-W, -0.6], [-W, 0.15]], [[0, 0.2], [0, 5.6]]);
  k.mould(BASE, [[W, 0.15], [W, -0.6]], [[0, 0.2], [0, 5.6]]);
  k.box('#a9adac', -W, -2.5, 0.2, 0.75, 0.15, 0.25);
  k.box('#a9adac', 2.5, W, 0.2, 0.75, 0.15, 0.25);
  for (const o of low) k.box(LIGHT, o.x - 0.9, o.x + 0.9, 1.9, 2.15, 0.15, 0.5);
  k.at(0, 0, 0.15, 0, () => {
    k.surround(LIGHT, door, 0.3, 0, 0.14, true);
    for (const s of [-1, 1]) for (let y = 1; y < 3.8; y += 1.3) k.box('#47291b', s * 0.5 - 0.32, s * 0.5 + 0.32, y, y + 1, -0.35, -0.3);
    k.box(LIGHT, -0.14, 0.14, 4.9, 5.4, 0, 0.25);
  });
  for (let i = 0; i < 3; i++) k.box('#c9bfa8', -1.3, 1.3, 0.2, 0.7 - i * 0.17, 0.15, 0.5 + i * 0.3);
  k.mould(LIGHT, [[-W, 0.15], [W, 0.15]], band(0.2, 5.45, 5.75));
  // Tuscan portal with roundels in the frieze
  for (const s of [-1, 1]) {
    k.box(SHADE, s * 1.85 - 0.45, s * 1.85 + 0.45, 0.2, 0.85, 0.15, 1.15);
    k.column(LIGHT, s * 1.85, 0.72, 0.85, 5.3, 0.3);
  }
  k.box(SHADE, -2.3, 2.3, 5.3, 6.35, 0.1, 1);
  for (const x of [-1.5, -0.5, 0.5, 1.5]) k.arc(LIGHT, x, 5.85, 0.22, 0.34, 1, 1.08, 0, 2 * Math.PI, 24);
  for (const x of [-2.02, -1, 0, 1, 2.02]) k.box(LIGHT, x - 0.1, x + 0.1, 5.45, 6.25, 1, 1.07);
  k.pediment(SHADE, SHADE, -2.55, 2.55, 6.35, 1.45, 0.85, 1.25, 0.2);

  // upper storeys with giant Ionic pilasters
  const arch: Opening = { x: 0, y: 7.7, w: 2.4, h: 5.1, top: 'round', fill: '#d1d2cd', bars: [2, 5], bar: '#eeebe3', deep: 0.3 };
  const holes = [arch];
  for (const x of [-3.75, 3.75]) for (const [y, h, w] of [[6.6, 1.8, 1.15], [9.5, 1.6, 1.15], [13.45, 0.55, 0.9]]) {
    const o: Opening = { x, y, w, h, fill: GLASS, bars: h > 1 ? [2, 3] : [2, 1], bar: '#6b625a', deep: 0.3 };
    holes.push(o);
    if (h > 1) k.box(LIGHT, x - 0.8, x + 0.8, y - 0.25, y - 0.05, 0, 0.18);
  }
  k.wall(GREY, -W + 0.2, W - 0.2, 5.6, 14.9, 0.05, holes);
  k.mould(GREY, [[-W + 0.2, -0.6], [-W + 0.2, 0.05]], [[0, 5.6], [0, 14.9]]);
  k.mould(GREY, [[W - 0.2, 0.05], [W - 0.2, -0.6]], [[0, 5.6], [0, 14.9]]);
  for (let y = 6.3; y < 12.6; y += 0.7) for (const s of [-1, 1]) k.box(SHADE, s * 1.8 - 0.4, s * 1.8 + 0.4, y, y + 0.04, 0.05, 0.065);
  k.surround(LIGHT, arch, 0.32, 0.05, 0.22);
  k.box(LIGHT, -0.22, 0.22, 12.6, 13.2, 0.05, 0.42);
  k.box(LIGHT, -1.75, 1.75, 7.35, 7.7, 0.05, 0.3);
  for (const s of [-1, 1]) {
    k.arc(LIGHT, s * 3.75, 12.15, 0.55, 0.74, 0.05, 0.2, 0, 2 * Math.PI, 36);
    k.box(LIGHT, s * 3.75 - 0.75, s * 3.75 + 0.75, 11.25, 11.4, 0.05, 0.2);
    for (let i = 0; i < 6; i++) k.box(LIGHT, s * 3.75 - 0.68 + i * 0.24, s * 3.75 - 0.52 + i * 0.24, 11.08, 11.25, 0.05, 0.16);
    for (const x of [2.65, 4.9]) {
      k.box(LIGHT, s * x - 0.5, s * x + 0.5, 5.7, 7, 0.05, 0.42);
      k.pilaster(LIGHT, s * x, 7, 12.8, 0.72, 0.05, 0.24, 'ionic');
      for (const u of [-0.2, 0, 0.2]) k.box(SHADE, s * x + u - 0.05, s * x + u + 0.05, 7.4, 9, 0.29, 0.33);
      for (const u of [-0.2, 0, 0.2]) k.box(LIGHT, s * x + u - 0.07, s * x + u + 0.07, 13.45, 14.2, 0.05, 0.34);
    }
  }
  k.mould(LIGHT, [[-W + 0.2, 0.05], [W - 0.2, 0.05]], band(0.28, 12.8, 13.1));
  for (let x = -5.3; x < 5.4; x += 0.53) k.box(LIGHT, x - 0.12, x + 0.12, 14.3, 14.55, 0.05, 0.42);
  k.pediment(LIGHT, GREY, -W, W, 14.55, 2.35, 0.1, 0.75, 0.32);
  // attic with pedestals and vases, curved shoulders, bell gable
  k.box(GREY, -4.95, 4.95, 14.9, 16.1, -1, -0.15);
  for (const s of [-1, 1]) {
    k.balusters(LIGHT, s * 3.5 - 1, s * 3.5 + 1, 16.1, 16.9, -0.45, 0.36);
    k.box(GREY, s * 4.9 - 0.4, s * 4.9 + 0.4, 15.4, 17.1, -0.9, -0.1);
    k.box(LIGHT, s * 4.9 - 0.5, s * 4.9 + 0.5, 17.1, 17.3, -1, 0);
    k.lathe(LIGHT, [[0.2, 17.3], [0.34, 17.7], [0.34, 18.2], [0.22, 18.4], [0.26, 18.5], [0, 18.7]], s * 4.9, -0.5, 8);
    const curve = Array.from({ length: 8 }, (_, i): V2 => { const a = (i / 7) * (Math.PI / 2); return [s * (4.5 - Math.sin(a) * 2.5), 19.1 - Math.cos(a) * 1.9 + 0.0]; });
    k.slab(GREY, [[s * 2, 16.6], [s * 4.5, 16.6], ...curve], -0.8, -0.3, true);
    curve.slice(1).forEach((b, i) => k.limb(LIGHT, [curve[i][0], curve[i][1], -0.55], [b[0], b[1], -0.55], 0.14, 0.14, 4));
  }
  const bell: Opening = { x: 0, y: 17, w: 1.25, h: 2.2, top: 'round', fill: '#2c2e2f', deep: 0.5 };
  k.at(0, 0, -0.1, 0, () => {
    k.wall(GREY, -2.1, 2.1, 15.8, 19.7, 0, [bell]);
    k.box(GREY, -2.1, 2.1, 15.8, 19.7, -1.1, -0.52);
    for (const s of [-1, 1]) k.quad(GREY, [s * 2.1, 15.8, s > 0 ? 0 : -1.1], [s * 2.1, 15.8, s > 0 ? -1.1 : 0], [s * 2.1, 19.7, s > 0 ? -1.1 : 0], [s * 2.1, 19.7, s > 0 ? 0 : -1.1]);
    k.surround(LIGHT, bell, 0.2, 0, 0.12);
    k.box(LIGHT, -0.09, 0.09, 17, 18.5, -0.4, -0.1);
    k.arc(LIGHT, 0, 18.75, 0.12, 0.24, -0.4, -0.1, 0, 2 * Math.PI, 24);
    for (let y = 17.1; y < 18.6; y += 0.25) k.box('#4b4d4c', -0.6, 0.6, y, y + 0.06, -0.45, -0.3);
    k.box(LIGHT, -0.14, 0.14, 19.1, 19.6, 0, 0.24);
    for (const x of [-1.65, -1.12, 1.12, 1.65]) k.pilaster(LIGHT, x, 16.6, 19.4, 0.4, 0, 0.14);
    k.pediment(LIGHT, GREY, -2.35, 2.35, 19.6, 1.35, -0.1, 0.4, 0.26, 'seg');
    k.box(GREY, -1.5, 1.5, 19.7, 20.5, -1.1, -0.2);
    k.at(0, 20.8, -0.3, 0, () => roofCross(k, 'gilt:#e4be63', 'gilt:#e4be63', 1.9, 0, 'trefoil'));
  });
  k.at(4.7, 0, 0.2, 0, () => flags(k, 0, 4.7));
}

/** cross-shaped body in the yard under four crossing roofs */
function body(k: Kit) {
  k.at(-9.9, 0, -17.1, (-8.5 * Math.PI) / 180, () => {
    const E = 17.1;
    const R = 24.1;
    // reach of the arms to the front, right, back and left
    for (const [turn, w, l] of [[0, 6.1, 13.4], [Math.PI / 2, 6, 9.2], [Math.PI, 6.1, 11.8], [-Math.PI / 2, 6, 8.9]]) k.at(0, 0, 0, turn, () => {
      k.sheet(YARD, [[-w, 0.2], [w, 0.2], [w, E], [0, R - 0.1], [-w, E]], [], l);
      for (const s of [-1, 1]) {
        k.quad(YARD, [s * w, 0.2, s > 0 ? l : 0], [s * w, 0.2, s > 0 ? 0 : l], [s * w, E, s > 0 ? 0 : l], [s * w, E, s > 0 ? l : 0]);
        const lit = (turn === 0 && s < 0) || (Math.abs(turn) === Math.PI / 2 && s * turn < 0) || (turn === Math.PI && s > 0);
        k.roof(lit ? TILE_RED : TILE, [[0, R, 0], [0, R, l + 0.15], [s * (w + 0.3), E - 0.3, l + 0.15], [s * (w + 0.3), E - 0.3, w + 0.3]]);
      }
      k.limb('#a5a7a4', [0, R, 0], [0, R, l + 0.15], 0.14, 0.14, 4);
    });
    for (const a of [1, 3, 5, 7]) k.at(0, 0, 0, (a * Math.PI) / 4, () => k.limb('#a5a7a4', [0, R, 0], [0, E - 0.25, 8.9], 0.14, 0.14, 4));
  });
  // low roof between bell gable and body
  const [m, b, f] = [-11.6, -3.6, -1.1] as const;
  const top: V3[] = [[m, 20, f], [m, 20, b]];
  for (const s of [-1, 1]) k.roof(LEAD, [[m + s * 2.1, 17.6, f], [m + s * 2.1, 17.6, b], top[1], top[0]]);
}

/** Lutherische Stadtkirche; +z is the Dorotheergasse, the cross-shaped church stands in the yard behind its front. */
export function buildLutherischeStadtkirche(k: Kit) {
  // clear of the wall of the house it belongs to
  k.at(-11.6, 0, 0.5, 0, () => front(k));
  body(k);
}

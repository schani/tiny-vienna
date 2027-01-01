import type { Kit, Opening, Tint, V2, V3 } from './churchKit';
import { band, cornice, dormer, lean, ngon } from './churchKit';

const WALL = '#cdbd9b';
const STONE = 'limestone:#d6c8a8';
const EDGE = '#a89a7c';
const PLASTER = '#a79f86';
const LINE = '#7f7864';
const TILE = 'tile:#86543f';
const TILE_DARK = 'tile:#5f463c';
const TILE_NEW = 'tile:#805a4d';
const TILE_ANNEXE = 'tile:#54453c';
const LEAD = '#5c6468';
const COPPER = 'sheet:#8fb0a2';
const GLASS = 'glass:#43504f';
const DARK = '#322c26';

const pointed = (x: number, y: number, w: number, h: number, fill: Tint = GLASS, deep = 0.55): Opening => ({ x, y, w, h, top: 'gothic', fill, deep });

/** pointed window: mullions, small arches over the lights and circles in the head */
function tracery(k: Kit, x: number, y: number, w: number, h: number, lights = 4): Opening {
  const o = pointed(x, y, w, h);
  k.surround(STONE, o, 0.3, 0, 0.1);
  k.box(LEAD, x - w / 2 - 0.3, x + w / 2 + 0.3, y - 0.25, y, 0, 0.3);
  const s = y + h - w * 0.866;
  const [za, zb] = [-0.45, -0.28];
  const l = w / lights;
  for (let i = 1; i < lights; i++) k.box(STONE, x - w / 2 + i * l - 0.07, x - w / 2 + i * l + 0.07, y, s, za, zb);
  for (let i = 0; i < lights; i++) k.arc(STONE, x - w / 2 + (i + 0.5) * l, s - 0.02, l * 0.4, l * 0.54, za, zb, 0, Math.PI, 6);
  k.arc(STONE, x, s + w * 0.42, w * 0.19, w * 0.24, za, zb, 0, 2 * Math.PI, 10);
  if (lights > 2) for (const e of [-1, 1]) k.arc(STONE, x + e * w * 0.24, s + w * 0.2, w * 0.1, w * 0.145, za, zb, 0, 2 * Math.PI, 8);
  for (let v = y + 1.1; v < s; v += 1.1) k.box('#6d6f66', x - w / 2, x + w / 2, v - 0.03, v + 0.03, -0.54, -0.5);
  return o;
}
/** stepped buttress; origin at the wall */
function buttress(k: Kit, x: number, w: number, d: number, y0: number, y1: number, pinnacle = true) {
  const steps: V2[] = [[y0 + (y1 - y0) * 0.45, d], [y0 + (y1 - y0) * 0.75, d * 0.8], [y1, d * 0.6]];
  let y = y0;
  for (const [t, p] of steps) {
    k.box(WALL, x - w / 2, x + w / 2, y, t, -0.1, p);
    k.quad(EDGE, [x - w / 2 - 0.06, t - 0.05, p + 0.12], [x + w / 2 + 0.06, t - 0.05, p + 0.12], [x + w / 2 + 0.06, t + 0.6, p * 0.75], [x - w / 2 - 0.06, t + 0.6, p * 0.75]);
    y = t;
  }
  if (!pinnacle) return;
  const z = d * 0.4;
  k.box(STONE, x - w * 0.42, x + w * 0.42, y1, y1 + 0.9, 0, z + 0.3);
  for (const s of [-1, 1]) k.quad(EDGE, [x + s * w * 0.55, y1 + 0.7, z + 0.42], [x, y1 + 1.7, z + 0.42], [x, y1 + 1.7, 0], [x + s * w * 0.55, y1 + 0.7, 0]);
  k.tri(STONE, [x - w * 0.5, y1 + 0.75, z + 0.4], [x + w * 0.5, y1 + 0.75, z + 0.4], [x, y1 + 1.65, z + 0.4]);
  k.lathe(STONE, [[0.3, y1 + 0.9], [0.1, y1 + 2.7], [0.24, y1 + 2.85], [0.1, y1 + 3.05], [0.14, y1 + 3.2], [0, y1 + 3.35]], x, z - 0.15, 4, [1, 1], Math.PI / 4);
}
const eyelets = (k: Kit, xs: number[], y: number) => {
  for (const x of xs) {
    k.arc(DARK, x, y, 0, 0.2, 0, 0.02, 0, 2 * Math.PI, 6);
    k.arc(EDGE, x, y, 0.2, 0.33, 0, 0.06, 0, 2 * Math.PI, 8);
  }
};
const gutter = (k: Kit, path: V2[], y: number, closed = false) => {
  k.mould(STONE, path, [[0, y - 0.65], [0.1, y - 0.6], [0.32, y - 0.2], [0.32, y - 0.1]], closed);
  k.mould(LEAD, path, [[0.32, y - 0.1], [0.55, y - 0.1], [0.55, y + 0.06], [0.2, y + 0.12]], closed);
};
/** recessed pointed doorway of `n` orders standing `d` before the wall */
function portal(k: Kit, x: number, w: number, h: number, d: number, n: number): Opening {
  const b = 0.34;
  for (let i = 0; i < n; i++) {
    const g = (n - 1 - i) * b;
    const o = pointed(x, 0.2, w + 2 * g, h + g);
    k.surround(i % 2 ? STONE : '#c2b28e', o, i ? b : 0.75, -0.3, d - (i * d) / n, true);
    if (i) for (const s of [-1, 1]) k.limb(STONE, [x + s * (w / 2 + g + 0.17), 0.9, d - (i * d) / n + 0.05], [x + s * (w / 2 + g + 0.17), 0.2 + h - w * 0.87, d - (i * d) / n + 0.05], 0.1, 0.1, 5);
  }
  return pointed(x, 0.2, w, h, '#c9b993', 0.35);
}

/** faces between successive lines of equal length, each at its own depth */
const strips = (k: Kit, mat: string, lines: V2[][], z: number[]) => k.smooth(() => {
  for (let i = 0; i + 1 < lines.length; i++) for (let j = 0; j + 1 < lines[i].length; j++) {
    const p = (m: number, n: number): V3 => [lines[m][n][0], lines[m][n][1], z[m]];
    k.quad(mat, p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1));
  }
});

/** west door: moulded splay with three hollows for statues, archivolts of the same profile, two leaves under a tympanum */
function mainPortal(k: Kit): Opening {
  const [C, Y, FLOOR] = [2.24, 5, 0.5];
  const line = (hw: number): V2[] => {
    const R = C + hw, top = Math.acos(C / R);
    return [[hw, FLOOR], [hw, 1.4], ...Array.from({ length: 13 }, (_, i): V2 => [Math.cos((i / 12) * top) * R - C, Y + Math.sin((i / 12) * top) * R])];
  };
  // section of the jamb from the door outward: x from the axis, z; hollows between groups of rolls
  const sec: V2[] = [];
  const [a, b]: V2[] = [[1.75, -0.35], [4.15, 1.28]];
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [ux, uz] = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  const push = (t: number, d: number) => sec.push([a[0] + ux * t * L - uz * d, a[1] + uz * t * L + ux * d]);
  const roll = (t: number, r: number) => { for (let i = 0; i <= 5; i++) { const q = (i / 5) * Math.PI; push(t - (Math.cos(q) * r) / L, Math.sin(q) * r); } };
  push(0, 0);
  for (const t of [0.13, 0.44, 0.75]) {
    roll(t - 0.105, 0.05);
    for (let i = 0; i <= 5; i++) { const u = i / 5; push(t - 0.075 + u * 0.15, -0.16 * Math.sin(u * Math.PI)); }
    roll(t + 0.105, 0.05);
    if (t < 0.7) roll(t + 0.155, 0.075);
  }
  roll(0.92, 0.09);
  push(1, 0);
  const lines = sec.map(([x]) => line(x));
  k.both(() => strips(k, STONE, lines, sec.map(([, z]) => z)));
  // face band with its slope behind the crockets, plinth, steps
  const [o0, o1] = [line(4.15), line(4.42)];
  k.both(() => {
    strips(k, STONE, [o0, o1], [1.28, 1.28]);
    strips(k, EDGE, [o1, o1], [1.28, 0]);
  });
  for (const s of [-1, 1]) {
    k.slab(STONE, ([[1.68, -0.35], [1.68, -0.18], [4.02, 1.42], [5.05, 1.42], [5.05, 0], [4.2, 0]] as V2[]).map(([x, z]): V2 => [s * x, z]), 0, 0);
    const foot: V2[] = s > 0 ? [[1.66, -0.3], [4.05, 1.38], [5.05, 1.38], [5.05, 0]] : [[-5.05, 0], [-5.05, 1.38], [-4.05, 1.38], [-1.66, -0.3]];
    k.edges(foot, false, (l) => k.wall(STONE, -l / 2, l / 2, 0.2, 0.85, 0, []));
    k.mould(STONE, foot, [[0, 0.8], [0.07, 0.83], [0.07, 0.9], [0.01, 0.98], [-0.06, 1.12]]);
    // pier with its statue's shafts and pinnacle
    k.at(s * 4.62, 0, 0.72, 0, () => {
      k.box(STONE, -0.42, 0.42, 0.2, 5, -0.72, 0.42);
      k.box(STONE, -0.3, 0.3, 5, 8.7, -0.72, 0.1);
      k.box(STONE, -0.26, 0.26, 8.7, 10.6, -0.5, 0.42);
      for (const e of [-1, 1]) k.limb(STONE, [e * 0.3, 1.1, 0.42], [e * 0.3, 4.9, 0.42], 0.06, 0.06, 8);
      k.lathe(STONE, [[0.36, 10.55], [0.3, 10.7], [0.04, 12.2]], 0, -0.04, 4, [1, 1], Math.PI / 4);
      for (let i = 0; i < 4; i++) k.at(0, 0, -0.04, (i * Math.PI) / 2, () => k.tri(STONE, [-0.32, 10.5, 0.34], [0.32, 10.5, 0.34], [0, 11.15, 0.34]));
    });
  }
  // tympanum: field, two small arches, lintel, mullion, doors
  k.sheet('#cbbc99', [[-1.75, Y], [1.75, Y], ...line(1.75).slice(3), ...line(1.75).slice(3, -1).reverse().map(([x, y]): V2 => [-x, y])], [], -0.32);
  for (const x of [-0.875, 0.875]) {
    k.surround(STONE, pointed(x, Y, 1.36, 2.5), 0.2, -0.32, -0.14, true);
    k.surround(STONE, pointed(x, Y, 1.24, 2.35), 0.07, -0.32, -0.22, true);
  }
  k.box(STONE, -1.78, 1.78, 4.72, 5.02, -0.5, -0.1);
  k.box(STONE, -0.2, 0.2, 0.3, 4.75, -0.5, -0.12);
  k.limb(STONE, [0, 0.9, -0.1], [0, 3, -0.1], 0.13, 0.13, 10);
  k.lathe(STONE, [[0.34, 0.3], [0.34, 0.62], [0.24, 0.74], [0.27, 0.82], [0.13, 0.95]], 0, -0.1, 8);
  for (const s of [-1, 1]) {
    k.sheet('#4a2d20', [[s < 0 ? -1.78 : 0.18, 0.3], [s < 0 ? -0.18 : 1.78, 0.3], [s < 0 ? -0.18 : 1.78, 4.75], [s < 0 ? -1.78 : 0.18, 4.75]], [], -0.42);
    k.box('#3b2219', s < 0 ? -1.76 : 0.2, s < 0 ? -0.2 : 1.76, 3.3, 3.48, -0.42, -0.34);
    for (const e of [-0.56, 0.02, 0.6]) k.box('#3b2219', s * 0.97 + e - 0.05, s * 0.97 + e + 0.03, 0.35, 3.3, -0.42, -0.37);
    for (const e of [-0.52, -0.17, 0.17, 0.52]) k.surround('#3b2219', pointed(s * 0.97 + e, 3.5, 0.26, 0.95), 0.035, -0.42, -0.38);
    // quarter-round shoulders of the opening
    for (const e of [-1, 1]) k.slab(STONE, Array.from({ length: 7 }, (_, i): V2 => { const q = (i / 6) * (Math.PI / 2); return [s * 0.97 + e * (0.77 - 0.34 + Math.sin(q) * 0.34), 4.4 + Math.cos(q) * 0.34]; }).concat([[s * 0.97 + e * 0.77, 4.75]]), -0.42, -0.14, true);
  }
  k.box('#c9bd9f', -4.2, 4.2, 0.2, 0.36, 0.2, 1.9);
  k.box('#c9bd9f', -3.6, 3.6, 0.36, 0.5, -0.4, 1.3);
  return { ...pointed(0, 0.2, 3.5, 8, '#4a2d20', 0.6) };
}

function west(k: Kit) {
  k.at(0, 0, 20.6, 0, () => {
    const slits = [[-11, 25.8, 0.7, 1.7], [0, 25.6, 0.7, 1.7], [11, 25.4, 0.7, 1.7], [-2, 33.6, 0.65, 1.6], [2, 33.4, 0.65, 1.6]].map(([x, y, w, h]) => pointed(x, y, w, h, DARK, 0.4));
    const doors = [portal(k, -10.9, 4.2, 7.1, 0.5, 3), mainPortal(k), portal(k, 10.8, 4.2, 7.1, 0.5, 3)];
    k.wall(WALL, 0, 0, 0, 0, 0, [tracery(k, -10.9, 9.7, 4, 13), tracery(k, 0, 11.7, 4.4, 10.3), tracery(k, 10.8, 9.7, 4, 12.4), ...doors, ...slits], [[-17.1, 0.2], [18.1, 0.2], [18.1, 22.8], [5.6, 40.8], [-5.6, 40.8], [-17.1, 25.3]]);
    k.box(EDGE, -17.1, -7, 24.2, 24.5, 0, 0.18);
    k.box(EDGE, -5, 5, 23.8, 24.1, 0, 0.18);
    k.box(EDGE, 7, 16.9, 24, 24.3, 0, 0.18);
    for (const [a, b] of [[-13.4, -6.9], [-5.1, 5.1], [6.9, 13.4]]) k.box(EDGE, a, b, 29.2, 29.4, 0, 0.14);
    // blind arches in the gable
    for (const x of [-2, 2]) {
      k.surround(STONE, pointed(x, 29.4, 3.3, 9.6), 0.22, 0, 0.16);
      k.box(STONE, x - 0.07, x + 0.07, 29.4, 33, 0, 0.1);
      k.box(STONE, x - 1.65, x + 1.65, 32.9, 33.1, 0, 0.12);
    }
    for (const x of [-5.95, 5.95]) {
      buttress(k, x, 1.5, 1.5, 0.2, 24.6, false);
      buttress(k, x, 1.25, 0.85, 24.6, 40, false);
    }
    for (const [x0, y0, x1, y1] of [[-17.3, 25, -5.5, 41], [18.3, 22.5, 5.5, 41]]) k.slab(EDGE, [[x0, y0], [x1, y1], [x1, y1 - 0.45], [x0, y0 - 0.45]], -0.4, 0.2, true);
    k.box(LEAD, -5.9, 5.9, 40.75, 41, -0.5, 0.35);
    for (const x of [-10.9, 10.8]) {
      k.box(STONE, x - 0.09, x + 0.09, 0.2, 5.3, -0.35, -0.1);
      for (const s of [-1, 1]) {
        k.surround(STONE, pointed(x + s * 1.05, 0.2, 1.8, 5.5), 0.1, -0.35, -0.2, true);
        k.limb(STONE, [x + s * 3.7, 4.5, 0.2], [x + s * 3.7, 9.2, 0.2], 0.12, 0.08, 5);
      }
      k.box(LEAD, x - 3.9, x + 3.9, 9.35, 9.6, 0, 0.5);
    }
    k.box(EDGE, -17.1, -14, 5.4, 5.65, 0, 0.18);
    k.box('#2e2b28', 13.6, 14.2, 2, 2.8, 0, 0.08);
  });
  // corner buttresses
  k.at(-16.4, 0, 20, -Math.PI / 4, () => buttress(k, 0, 1.7, 2.9, 0.2, 22.2));
  k.at(16.2, 0, 20.6, 0, () => buttress(k, 0, 1.7, 2.6, 0.2, 21));
  // stair turret with a stone spire
  const o = ngon(8, 1.35, 18.5, 21.2);
  k.edges(o, true, (l, i) => k.wall(WALL, -l / 2, l / 2, 0.2, 28.4, 0, [pointed(0, 25.2, 0.5, 2.1, DARK, 0.35), ...(i === 7 || i === 0 ? [8, 14, 20].map((y): Opening => ({ x: 0, y, w: 0.3, h: 1, fill: DARK, deep: 0.3 })) : [])]));
  for (const y of [5.6, 24.4, 28.2]) k.mould(EDGE, o, band(0.16, y, y + 0.28), true);
  k.lathe(STONE, [[1.62, 28.45], [0.16, 35.4], [0.3, 35.6], [0.1, 35.9]], 18.5, 21.2, 8, [1, 1], Math.PI / 8);
  k.limb(LEAD, [18.5, 35.8, 21.2], [18.5, 37.2, 21.2], 0.04, 0.03, 4);
  k.box('gilt:#c9a24a', 18.5, 19.1, 36.7, 37, 21.18, 21.22);
}

function nave(k: Kit) {
  // north wall; its own x runs along the map frame's z
  k.at(-17.1, 0, 0, -Math.PI / 2, () => {
    const holes = [16.1, 8, 0.4, -7.2, -14.9].map((x) => tracery(k, x, 15.3, 3.9, 7.5));
    k.wall(WALL, -23.6, 20.6, 0.2, 25.3, 0, holes);
    for (const x of [12, 4.1, -3.3, -11, -18.7]) buttress(k, x, 1.3, 2.7, 0.2, 21.8);
    k.box(EDGE, -23.6, 20.6, 14.3, 14.55, 0, 0.18);
    k.box(EDGE, -23.6, 3, 5.4, 5.7, 0, 0.18);
    k.box(EDGE, -23.6, 3, 0.2, 1, 0, 0.2);
    eyelets(k, [18.2, 13.9, 10.2, 5.8, 2.6, -1.8, -4.9, -9.4, -12.6, -17, -20.4], 24.1);
  });
  k.at(17.4, 0, 0, Math.PI / 2, () => {
    const holes = [-8.8, -1.1, 6.5, 14.2].map((x) => tracery(k, x, 15.4, 3.7, 6.2));
    // round window next to the stair turret
    const c: Opening = { x: -15.4, y: 16.6, w: 3.6, h: 3.6, top: 'oval', fill: GLASS, deep: 0.55 };
    for (const [g, z] of [[0.45, 0.12], [0.22, 0.02]]) k.surround(STONE, c, g, -0.2, z);
    k.arc(STONE, -15.4, 18.4, 0.2, 0.36, -0.45, -0.25, 0, 2 * Math.PI, 8);
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8;
      k.limb(STONE, [-15.4 + Math.cos(a) * 0.35, 18.4 + Math.sin(a) * 0.35, -0.35], [-15.4 + Math.cos(a) * 1.8, 18.4 + Math.sin(a) * 1.8, -0.35], 0.05, 0.05, 4);
      k.arc(STONE, -15.4 + Math.cos(a + 0.196) * 1.4, 18.4 + Math.sin(a + 0.196) * 1.4, 0.16, 0.25, -0.4, -0.28, 0, 2 * Math.PI, 6);
    }
    k.wall(WALL, -20.6, 19.6, 0.2, 22.8, 0, [...holes, c]);
    for (const x of [-12.5, -5, 2.7, 10.4, 18]) buttress(k, x, 1.3, 3.4, 9, 20.4);
    eyelets(k, [-17.6, -14.4, -10.6, -7, -3.2, 1, 4.5, 8.5, 12.3, 16], 21.9);
  });
  gutter(k, [[-17.1, -23.6], [-17.1, 20.8]], 25.3);
  gutter(k, [[17.4, 20.8], [17.4, -19.6]], 22.9);
  const [r, top] = [0.4, 49];
  const hip: V3 = [r, top, 18.2];
  const mid = (x: number, y: number, t: number): [number, number] => [x + (r - x) * t, y + (top - y) * t];
  const [nx, ny] = mid(-17.6, 25.2, 0.42);
  const [sx, sy] = mid(17.9, 22.9, 0.42);
  const E: V3 = [-5.4, 41.1, -21];
  // steep tiled roof, half-hipped to the west, running into the tower
  k.roof(TILE_NEW, [[-17.6, 25.2, 20.5], [nx, ny, 20.5], [nx, ny, -21.9], [-17.6, 25.2, -23.6]]);
  k.roof(TILE_DARK, [[nx, ny, 20.5], [-5.6, 40.9, 20.5], hip, [r, top, -18.4], [-5.4, 41.1, -18.4], E, [nx, ny, -21.9]]);
  k.roof(TILE, [[17.9, 22.9, 20.5], [sx, sy, 20.5], [sx, sy, -19.5], [17.9, 22.9, -19.5]]);
  k.roof('tile:#7c4e3d', [[sx, sy, 20.5], [5.6, 40.9, 20.5], hip, [r, top, -19.5], [sx, sy, -19.5]]);
  k.roof(TILE, [[-5.8, 40.9, 20.8], [5.8, 40.9, 20.8], hip]);
  k.limb('#7c5244', hip, [r, top, -18.4], 0.2, 0.2, 5);
  for (const s of [-5.6, 5.6]) k.limb('#7c5244', [s, 41, 20.6], hip, 0.14, 0.14, 4);
  k.lathe(COPPER.replace('sheet:', ''), [[0.16, top], [0.1, top + 0.9], [0.34, top + 1.2], [0.1, top + 1.5], [0.05, top + 2.8]], r, 18.2, 6);
  for (const [z, y] of [[13, 28], [6.5, 28], [-2, 28], [11, 33.4], [4.5, 33.4], [-6, 33.4]]) {
    k.at(-17.6 + (y - 25.2) * 0.757 - 0.5, y, z, -Math.PI / 2, () => dormer(k, '#6b5546', TILE, 0.9, 0.7, 1.4));
    k.at(17.9 - (y - 22.9) * 0.67 + 0.5, y, z, Math.PI / 2, () => dormer(k, '#6b5546', TILE, 0.9, 0.7, 1.4));
  }
}

/** plastered east gable, polygonal choir of the north aisle, octagonal tower */
function east(k: Kit) {
  k.at(0, 0, -19.6, Math.PI, () => {
    const slits = [[-15.4, 25.6], [-5.6, 28], [-5.4, 37], [-2, 32.2]].map(([x, y]) => pointed(x, y, 0.85, 1.7, '#7b4a38', 0.35));
    k.wall(PLASTER, 0, 0, 0, 0, 0, slits, [[-17.4, 23.2], [5, 23.2], [5, 43], [-0.4, 48.9], [-17.4, 23.6]]);
    k.sheet(WALL, [[-17.4, 0.2], [5, 0.2], [5, 23.2], [-17.4, 23.2]], [], 0);
    k.box(EDGE, -17.4, -8.4, 23.2, 23.5, 0, 0.2);
    k.box(PLASTER, -8.4, -7, 18, 38, 0, 0.7);
    k.quad(LINE, [-8.5, 37.9, 0.8], [-6.9, 37.9, 0.8], [-6.9, 39.4, 0], [-8.5, 39.4, 0]);
    for (const [y, a] of [[29.2, -13], [34.6, -9.6], [40.4, -5.6]] as V2[]) {
      k.box(LINE, a, -8.4 > a ? -8.4 : a, y, y + 0.22, 0, 0.14);
      k.box(LINE, Math.max(a, -7), 0, y, y + 0.22, 0, 0.14);
    }
    k.slab('#6f5a4c', [[-17.9, 23.1], [-0.4, 49.3], [-0.4, 48.8], [-17.9, 22.6]], -0.3, 0.3, true);
    buttress(k, -17.2, 1.3, 1.1, 9, 23);
  });
  const E: V3 = [-5.4, 41.1, -21];
  const apse: V2[] = [[-4.5, -23.9], [-7.7, -27.2], [-13.4, -27.2], [-17.1, -23.6]];
  k.edges(apse, false, (l, i) => {
    k.wall(WALL, -l / 2, l / 2, 0.2, 25, 0, [tracery(k, 0, 6.2, i === 1 ? 2.6 : 2.2, 16.6, 2)]);
    k.box(EDGE, -l / 2, l / 2, 5.2, 5.5, 0, 0.18);
    k.box(EDGE, -l / 2, l / 2, 0.2, 1, 0, 0.22);
    if (i === 1) eyelets(k, [-1.9, 1.9], 24.1);
  });
  for (const [x, z, a] of [[-7.7, -27.2, 157], [-13.4, -27.2, 203], [-17.1, -23.6, 248]]) k.at(x, 0, z, (a * Math.PI) / 180, () => buttress(k, 0, 1.05, 1.9, 0.2, 21.8));
  gutter(k, apse, 25.1);
  const e: V3[] = [[-4.1, 25, -24.2], [-7.5, 25, -27.7], [-13.6, 25, -27.7], [-17.6, 25.2, -23.6]];
  for (let i = 0; i < 3; i++) {
    k.roof(TILE, [e[i], e[i + 1], E]);
    k.limb('#7c5244', e[i + 1], E, 0.13, 0.13, 4);
  }
  k.at(-10.5, 27.5, -25.9, Math.PI, () => dormer(k, '#6b5546', TILE, 0.8, 0.6, 1));

  const [cx, cz] = [-2.1, -20.8];
  const oct = (r: number) => ngon(8, r, cx, cz);
  k.edges(oct(3.75), true, (l, i) => k.wall(WALL, -l / 2, l / 2, 0.2, 24.6, 0, i === 4 ? [tracery(k, 0, 6.2, 1.5, 14, 2)] : i === 3 ? [pointed(0, 21.2, 0.7, 1.2, DARK, 0.4)] : []));
  k.mould(LINE, oct(3.4), [[0.45, 24.5], [0.55, 24.6], [0.55, 24.75], [0, 25.3]], true);
  const stages = [24.6, 30.6, 36, 40.9, 45.5, 49.2];
  k.edges(oct(3.4), true, (l, i) => {
    const slits = stages.slice(0, 5).filter((_, j) => i === 3 || i === 0 || (i === 5 && j % 2 === 0)).map((y) => pointed(0, y + 2, 0.5, 1.3, DARK, 0.4));
    k.wall(PLASTER, -l / 2, l / 2, 24.6, 49.4, 0, slits);
    const bell = pointed(0, 50, 1.25, 3.7, DARK, 0.75);
    k.wall('#a99a7f', -l / 2, l / 2, 49.4, 57.7, 0, [bell, pointed(0, 55.5, 0.42, 1.3, DARK, 0.4)]);
    k.surround('#b8aa8d', bell, 0.28, 0, 0.12);
    for (let y = 50.2; y < 52.9; y += 0.42) k.quad('#6a5a4a', [-0.6, y, -0.35], [0.6, y, -0.35], [0.6, y + 0.3, -0.6], [-0.6, y + 0.3, -0.6]);
    k.quad(LINE, [-l / 2, 49.3, 0.3], [l / 2, 49.3, 0.3], [l / 2 - 0.3, 50, 0], [-l / 2 + 0.3, 50, 0]);
  });
  for (const y of stages.slice(1)) k.mould(LINE, oct(3.4), [[0, y - 0.12], [0.2, y - 0.06], [0.2, y + 0.06], [0, y + 0.3]], true);
  k.mould(EDGE, oct(3.4), [[0, 54.2], [0.28, 54.45], [0.3, 54.65], [0, 54.95]], true);
  k.mould('#3f4a47', oct(3.4), [[0, 57.4], [0.4, 57.6], [0.42, 57.8], [0, 57.9]], true);
  const cap = oct(3.8);
  cap.forEach((a, i) => {
    const b = cap[(i + 1) % 8];
    k.roof(COPPER, [[a[0], 57.8, a[1]], [b[0], 57.8, b[1]], [cx, 60.2, cz]]);
    k.limb('#7c9c90', [a[0], 57.82, a[1]], [cx, 60.2, cz], 0.06, 0.06, 4);
  });
  k.ball('#7c9c90', [cx, 60.4, cz], 0.28, 6);
  k.limb(LEAD, [cx, 60.4, cz], [cx, 62.2, cz], 0.05, 0.03, 4);
}

/** mullioned rectangular window */
function cross(k: Kit, x: number, y: number, w: number, h: number): Opening {
  const o: Opening = { x, y, w, h, fill: 'glass:#3d4245', deep: 0.4 };
  k.surround(STONE, o, 0.16, 0, 0.08);
  k.box(STONE, x - 0.07, x + 0.07, y, y + h, -0.4, -0.12);
  if (h > 1.4) k.box(STONE, x - w / 2, x + w / 2, y + h * 0.62, y + h * 0.62 + 0.12, -0.4, -0.12);
  return o;
}

/** polygonal chapel block beside the tower */
function chapel(k: Kit) {
  const p: V2[] = [[16.4, -18.6], [16.3, -25], [13.4, -27.9], [9.1, -27.9], [5.8, -25.2]];
  k.edges(p, false, (l, i) => {
    const w = i === 0 ? 1.7 : 1.9;
    const holes = [pointed(0, 2.4, 1.6, 2.3), cross(k, 0, 7.2, w, 2.7), cross(k, 0, 11.8, w - 0.3, 1.9), ...[-0.55, 0.55].map((x) => pointed(x, 15.4, 0.75, 1.6))];
    k.surround(STONE, holes[0], 0.25, 0, 0.1);
    k.wall(WALL, -l / 2, l / 2, 0.2, 18.4, 0, holes);
    k.box(STONE, -w / 2 - 0.1, w / 2 + 0.1, 6.3, 7, 0, 0.1);
    for (const y of [5.4, 10.9, 14.6]) k.box(STONE, -l / 2, l / 2, y, y + 0.22, 0, 0.18);
    k.box(EDGE, -l / 2, l / 2, 0.2, 1.1, 0, 0.2);
  });
  for (const [x, z, a] of [[16.3, -25, 112], [13.4, -27.9, 157], [9.1, -27.9, 200], [5.8, -25.2, 235]]) k.at(x, 0, z, (a * Math.PI) / 180, () => buttress(k, 0, 0.75, 0.9, 0.2, 14.2, false));
  gutter(k, p, 18.4);
  const A: V3 = [11.2, 29.4, -21.6];
  const e: V3[] = [[17, 18.4, -19], [16.8, 18.4, -25.2], [13.6, 18.4, -28.5], [8.9, 18.4, -28.5], [5.3, 18.4, -25.4], [4.4, 18.4, -19.6]];
  e.forEach((a, i) => {
    k.roof(TILE_ANNEXE, [a, e[(i + 1) % 6], A]);
    if (i < 5) k.limb('#8a4a36', a, A, 0.11, 0.11, 4);
  });
  k.lathe(STONE, [[0.3, 29.3], [0.12, 30.2], [0.28, 30.5], [0.06, 30.9]], A[0], A[2], 6);
  // stair block between chapel and tower
  k.at(3.4, 0, -24.4, Math.PI, () => {
    const holes = [1.6, 5.2, 8.2, 11.6].map((y) => cross(k, 0, y, 1.3, y < 3 ? 1.8 : 1.3));
    k.wall(WALL, -2.4, 2.4, 0.2, 18.8, 0, [...holes, ...[-0.5, 0.5].map((x) => pointed(x, 15.2, 0.7, 1.5))]);
    for (const y of [4.6, 14.2]) k.box(STONE, -2.4, 2.4, y, y + 0.2, 0, 0.14);
  });
  gutter(k, [[5.9, -24.4], [1, -24.4]], 18.9);
  k.roof(TILE_ANNEXE, [[5.9, 18.9, -24.7], [1, 18.9, -24.7], [1, 24.3, -19.6], [5.9, 24.3, -19.6]]);
}

/** two-storeyed passage with open arches along the south side */
function arcade(k: Kit) {
  const X = 22.8;
  const bays = [-18.6, -12.5, -5, 2.7, 10.4, 18];
  k.at(X, 0, 0, Math.PI / 2, () => {
    const holes: Opening[] = [];
    bays.slice(0, -1).forEach((a, i) => {
      const [c, w] = [(a + bays[i + 1]) / 2, bays[i + 1] - a];
      for (const s of [-1, 1]) holes.push(pointed(c + s * w * 0.215, 0.2, 2.2, 5, '#4b4338', 2.4));
      for (const [j, u] of [-0.33, -0.11, 0.11, 0.33].entries()) {
        const o: Opening = { x: c + u * w, y: 6.9, w: 0.95, h: 2.4, fill: j === 1 || j === 2 ? 'glass:#3d4245' : '#cbbb98', deep: j === 1 || j === 2 ? 0.35 : 0.12 };
        k.surround(STONE, o, 0.1, 0, 0.05);
        holes.push(o);
      }
    });
    k.wall(WALL, -18.9, 19.9, 0.2, 10.7, 0, holes);
    k.box(STONE, -18.9, 19.9, 6.3, 6.5, 0, 0.14);
    for (const x of [...bays, 19.4]) if (x !== -18.6) buttress(k, x, 0.95, 0.75, 0.2, 8.7, false);
  });
  k.edges([[19.8, 21.4], [22.8, 18.9]], false, (l) => k.wall(WALL, -l / 2, l / 2, 0.2, 10.9, 0, [cross(k, 0, 6.9, 1, 2.2)]));
  k.roof(TILE_ANNEXE, [[17.4, 15, 20], [19.4, 13.3, 21.2], [23.2, 10.7, 19.1], [23.2, 10.7, -19.6], [17.4, 15, -19.6]]);
  gutter(k, [[19.8, 21.6], [22.8, 18.9], [22.8, -19.6]], 10.75);
  for (const z of [15, 8.5, 1, -6.5, -14]) k.at(21.4, 11.9, z, Math.PI / 2, () => dormer(k, '#6b5546', TILE_ANNEXE, 0.8, 0.4, 1));
  // gate block at the east end
  const p: V2[] = [[22.8, -19.6], [22.8, -24.2], [16.4, -24.2]];
  k.edges(p, false, (l, i) => {
    const o = pointed(0, 0.2, 2.5, 4.7, '#231f1a', 2);
    if (i) {
      for (const [g, z] of [[0.75, 0.3], [0.4, 0.14]]) k.surround(STONE, o, g, -0.2, z, true);
      k.wall(WALL, -l / 2, l / 2, 0.2, 10.9, 0, [o]);
      k.box(WALL, -1.5, 1.5, 6.4, 10.1, 0, 0.8);
      k.slab(STONE, [[-1.6, 6.4], [1.6, 6.4], [0.9, 5.5], [-0.9, 5.5]], 0, 0.6);
      k.box('glass:#3d4245', -0.7, 0.7, 7.3, 9.3, 0.8, 0.84);
      k.surround(STONE, { x: 0, y: 7.3, w: 1.4, h: 2, top: 'seg' }, 0.16, 0.8, 0.95);
      k.box(STONE, -0.04, 0.04, 7.3, 9.3, 0.84, 0.9);
      k.quad(LEAD, [-1.7, 10.1, 1], [1.7, 10.1, 1], [1.7, 10.8, 0], [-1.7, 10.8, 0]);
    } else k.wall(WALL, -l / 2, l / 2, 0.2, 10.9, 0, [pointed(0, 0.2, 2.4, 5, '#4b4338', 1.8)]);
    k.box(EDGE, -l / 2, l / 2, 6.3, 6.5, 0, 0.12);
  });
  k.at(22.6, 0, -24, Math.PI / 2 + Math.PI / 4, () => buttress(k, 0, 0.9, 0.9, 0.2, 8.7, false));
  gutter(k, p, 10.9);
  const A: V3 = [19.9, 15.6, -21.6];
  const e: V3[] = [[23.3, 10.9, -19.2], [23.3, 10.9, -24.7], [16.6, 10.9, -24.7], [16.6, 10.9, -19.2]];
  e.forEach((a, i) => {
    k.roof(TILE_ANNEXE, [a, e[(i + 1) % 4], A]);
    k.limb('#8a4a36', a, A, 0.1, 0.1, 4);
  });
  k.lathe(STONE, [[0.12, 15.4], [0.08, 16.6], [0.2, 16.8], [0, 17]], A[0], A[2], 6);
}

/** curved hood below a window; its shell and scrolls are a sculpted work */
function hood(k: Kit, mat: string) {
  const line = (d: number): V2[] => Array.from({ length: 21 }, (_, i): V2 => {
    const u = i / 10 - 1, bell = Math.abs(u) > 0.72 ? 0 : (1 + Math.cos((u / 0.72) * Math.PI)) / 2;
    return [-u * (0.95 + d * 0.5), 7.02 + bell * 0.36 + d];
  });
  strips(k, mat, [line(0), line(0), line(0.05), line(0.09), line(0.09), line(0.16), line(0.2)], [0, 0.1, 0.12, 0.2, 0.3, 0.36, 0.36]);
  strips(k, LEAD, [line(0.2), line(0.32)], [0.36, 0]);
}

/** open niche of the crucifix: two piers, a trefoil gable of continuous moulding, lead skirt below */
function calvary(k: Kit, mat: string, back: string) {
  const SPRING = 11.9;
  const trefoil = (d: number): V2[] => {
    const [a, b, r, R] = [[1.2, 12.45], [0, 12.95], 0.55 + d, 0.8 + d];
    const [dx, dy] = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(dx, dy), m = (r * r - R * R + L * L) / (2 * L), h = Math.sqrt(r * r - m * m);
    const q: V2 = [a[0] + (dx * m + dy * h) / L, a[1] + (dy * m - dx * h) / L];
    const arc = (c: number[], w: number, t0: number, t1: number, n: number) => Array.from({ length: n + 1 }, (_, i): V2 => [c[0] + Math.cos(t0 + ((t1 - t0) * i) / n) * w, c[1] + Math.sin(t0 + ((t1 - t0) * i) / n) * w]);
    const cusp = Math.atan2(q[1] - a[1], q[0] - a[0]);
    const right = [...arc(a, r, -Math.asin(Math.min(0.55 / r, 1)), cusp, 14), ...arc(b, R, Math.atan2(q[1] - b[1], q[0]), Math.PI / 2, 12)];
    return [...right, ...right.slice(0, -1).reverse().map(([x, y]): V2 => [-x, y])];
  };
  const inner = trefoil(0);
  k.sheet(back, [[-1.2, 11.5], [1.2, 11.5], ...inner], [], -0.55);
  strips(k, back, [inner, inner], [-0.55, 0.12]);
  strips(k, mat, [0, 0, 0.05, 0.09, 0.2, 0.24, 0.28, 0.36, 0.4].map(trefoil), [0.1, 0.14, 0.17, 0.12, 0.12, 0.2, 0.3, 0.34, 0.34]);
  strips(k, LEAD, [trefoil(0.4), trefoil(0.42)], [0.34, -0.95]);
  for (const s of [-1, 1]) {
    k.pilaster(mat, s * 1.45, 7.3, 11.6, 0.5, 0, 0.14);
    k.mould(mat, [[s * 1.45 - 0.27, -0.55], [s * 1.45 - 0.27, 0.14], [s * 1.45 + 0.27, 0.14], [s * 1.45 + 0.27, -0.55]], cornice(0.16, 11.55, SPRING), true);
    k.box(mat, s * 1.45 - 0.27, s * 1.45 + 0.27, 11.5, SPRING, -0.55, 0.14);
  }
  // finial
  k.box(mat, -0.2, 0.2, 14.05, 14.4, -0.25, 0.15);
  k.lathe(mat, [[0.12, 14.4], [0.09, 14.5], [0.2, 14.72], [0.21, 14.85], [0.1, 15], [0.08, 15.05], [0.13, 15.15], [0.06, 15.4], [0, 15.42]], 0, -0.05, 14);
  // skirt
  const skirt = (w: number): V2[] => [[-w, 0], [-w, 0.05], [w, 0.05], [w, 0]];
  k.mould(LEAD, skirt(1.15), [[0.45, 7.3], [0.3, 7.42], [0.14, 7.62], [0.04, 7.86], [0, 8.1]]);
  k.mould(mat, skirt(1.5), cornice(0.28, 7, 7.3));
  k.box(mat, -1.5, 1.5, 6.5, 7.3, 0, 0.05);
}

/** plastered annexe on the north side with its own portal */
function annexe(k: Kit) {
  const [BLUE, CREAM, ROOF] = ['#cfd5dc', '#e6dcb8', 'tile:#5d463d'];
  // the roof stops behind the open gable of the crucifix
  const NICHE = [6.2, 9.6];
  for (const [z0, z1, x0] of [[3.4, NICHE[0], -20], [NICHE[0], NICHE[1], -19.35], [NICHE[1], 21.4, -20]])
    lean(k, BLUE, ROOF, [[-17.1, z0, 14.6], [x0, z0, 11.5 + ((x0 + 20) / 2.9) * 3.1], [x0, z1, 11.5 + ((x0 + 20) / 2.9) * 3.1], [-17.1, z1, 14.6]], [0, 1, 2, 3]);
  for (const [z, a] of [[21.3, 0], [3.4, Math.PI]]) k.at(-18.55, 0, z, a, () => {
    const niche: Opening = { x: -0.35, y: 8.3, w: 0.95, h: 1.95, top: 'round', fill: '#8f9399', deep: 0.45 };
    k.wall(BLUE, -1.45, 1.45, 0.2, 14.6, 0, a ? [] : [niche], a ? [[-1.45, 0.2], [1.45, 0.2], [1.45, 11.5], [-1.45, 14.6]] : [[-1.45, 0.2], [1.45, 0.2], [1.45, 14.6], [-1.45, 11.5]]);
    if (!a) k.surround(CREAM, niche, 0.2, 0, 0.1);
  });
  k.at(-20, 0, 0, -Math.PI / 2, () => {
    const holes: Opening[] = [];
    for (const x of [14.6, 18.9]) {
      const w: Opening = { x, y: 8, w: 1.35, h: 2.3, fill: 'glass:#3d4245', bars: [2, 3], bar: '#a89a7a', deep: 0.3 };
      const b: Opening = { x, y: 0.2, w: 3, h: 5, top: 'seg', fill: BLUE, deep: 0.3 };
      k.surround(CREAM, w, 0.25, 0, 0.1);
      k.surround(CREAM, b, 0.35, 0, 0.12, true);
      k.arc(CREAM, x, 6.7, 0.9, 1.15, 0, 0.14, 0.5, Math.PI - 0.5, 6);
      k.box('glass:#3d4245', x - 0.75, x + 0.75, 3.9, 4.7, -0.3, -0.26);
      holes.push(w, b);
    }
    const door: Opening = { x: 7.9, y: 0.5, w: 1.9, h: 3.7, top: 'round', fill: '#2b2520', deep: 0.5 };
    const ovals = [5.2, 10.6].map((x): Opening => ({ x, y: 3.7, w: 1.1, h: 0.85, top: 'oval', fill: 'glass:#3d4245', deep: 0.3 }));
    k.surround(CREAM, door, 0.3, 0, 0.2, true);
    for (const o of ovals) k.surround(CREAM, o, 0.18, 0, 0.08);
    k.wall(BLUE, 3.4, 21.3, 0.2, 11.5, 0, [...holes, door, ...ovals, { x: 7.9, y: 8.1, w: 2.4, h: 3.4, fill: BLUE, deep: 0.55 }]);
    k.box('#6b3a26', 9.05, 10, 0.5, 3.3, 0.1, 0.25);
    k.box('#c9c1ad', 6.4, 9.4, 0.2, 0.5, 0, 0.9);
    for (const x of [3.9, 12, 20.8]) {
      k.pilaster(CREAM, x, 0.2, 5.8, 0.7, 0, 0.14);
      k.pilaster(CREAM, x, 6.2, 11, 0.7, 0, 0.14);
    }
    for (const x of [6.5, 9.3]) k.pilaster(CREAM, x, 0.2, 5.8, 0.55, 0, 0.3);
    k.mould(CREAM, [[3.4, 0], [21.3, 0]], band(0.22, 5.8, 6.15));
    k.quad(LEAD, [5.4, 6.2, 0.7], [10.4, 6.2, 0.7], [10.4, 6.6, 0], [5.4, 6.6, 0]);
    k.box('#7d5a4a', 6.9, 8.9, 4.7, 5.6, 0, 0.12);
    for (const x of [14.6, 18.9]) k.at(x, 0, 0, 0, () => hood(k, CREAM));
    k.at(7.9, 0, 0, 0, () => calvary(k, CREAM, BLUE));
  });
  for (const [z0, z1] of [[3.4, NICHE[0]], [NICHE[1], 21.3]]) gutter(k, [[-20, z1], [-20, z0]], 11.6);
  for (const z of [15, 19]) k.box('#8d9aa4', -19.2, -18.5, 12.7, 13.2, z - 0.35, z + 0.35);
}

/** Minoritenkirche; +z is the west front with its three portals, the tower stands at the east end of the nave. */
export function buildMinoritenkirche(k: Kit) {
  west(k);
  nave(k);
  east(k);
  chapel(k);
  arcade(k);
  annexe(k);
}

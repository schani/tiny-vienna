import type { Kit, Opening, V2, V3 } from './churchKit';
import { cornice, dormer, flags, lean, ngon } from './churchKit';

const WALL = '#ecdfc0';
const TRIM = '#e6cf98';
const STONE = '#cbbd9f';
const PLINTH = '#c4b495';
const TOWER = '#eee9dc';
const SHADE = '#dcd5c4';
const COPPER = 'sheet:#8dcdb3';
const COPPER_LIGHT = 'sheet:#a5dbc4';
const COPPER_DARK = '#3b5a50';
const GUTTER = '#4a453f';
const SLATE = 'tile:#77736b';
const SLATE_DARK = 'tile:#55534f';
const GREEN = 'sheet:#8d9a86';
const GLASS = 'glass:#545a5c';
const WOOD = '#6d3f22';
const IRON = '#2c2d2f';

/** nave: street wall line of the clerestory, back wall, ridge, eaves */
const [ZN, ZB, ZR, E, T] = [8.3, -1.9, 3.3, 14.8, 20.4];
const [XW, XT] = [-18.8, 8];
/** low aisle wall on the Annagasse */
const [ZS, H] = [10.3, 8.2];
const BUTTRESS = [-8.6, -4.5, -0.3, 3.9];

/** lattice over an opening, clipped to its box */
function lattice(k: Kit, o: Opening, t: string, z: number, step = 0.3) {
  const [x0, x1, y0, y1] = [o.x - o.w / 2, o.x + o.w / 2, o.y, o.y + o.h * (o.top ? 0.88 : 1)];
  for (let c = x0 - (y1 - y0); c < x1; c += step) {
    const a = Math.max(x0, c);
    const b = Math.min(x1, c + (y1 - y0));
    if (b - a < 0.08) continue;
    k.limb(t, [a, y0 + a - c, z], [b, y0 + b - c, z], 0.022, 0.022, 4);
    k.limb(t, [x0 + x1 - a, y0 + a - c, z], [x0 + x1 - b, y0 + b - c, z], 0.022, 0.022, 4);
  }
}

function nave(k: Kit) {
  const window = (x: number): Opening => ({ x, y: 8.9, w: 1.75, h: 4.2, top: 'round', fill: GLASS, bars: [2, 4], bar: '#7d4a36' });
  // street side
  k.at(0, 0, ZN, 0, () => {
    const o = [-11, -6.55, -2.4, 1.8, 6].map(window);
    k.wall(WALL, -14, XT, 0.2, E, 0, o, [[-10, 0.2], [XT, 0.2], [XT, E], [-14, E], [-14, 7.35], [-10, 7.35]]);
    for (const q of o) k.surround(TRIM, q, 0.26, 0, 0.06, true);
  });
  // eaves and gutter run round the buttress heads
  const run: V2[] = [[-14, ZN]];
  for (const x of BUTTRESS) {
    k.box(WALL, x - 0.7, x + 0.7, 0.2, E, ZN, ZN + 1.35);
    run.push([x - 0.7, ZN], [x - 0.7, ZN + 1.35], [x + 0.7, ZN + 1.35], [x + 0.7, ZN]);
    k.quad(SLATE_DARK, [x - 1.05, E - 0.05, ZN + 1.7], [x + 1.05, E - 0.05, ZN + 1.7], [x + 1.05, E + 1.1, ZN - 0.1], [x - 1.05, E + 1.1, ZN - 0.1]);
    for (const s of [-1, 1]) k.quad(SLATE_DARK, ...((s > 0 ? [[x + 1.05, E - 0.05, ZN + 1.7], [x + 1.05, E - 0.05, ZN], [x + 1.05, E + 1.1, ZN - 0.1], [x + 1.05, E + 1.1, ZN - 0.1]] : [[x - 1.05, E - 0.05, ZN], [x - 1.05, E - 0.05, ZN + 1.7], [x - 1.05, E + 1.1, ZN - 0.1], [x - 1.05, E + 1.1, ZN - 0.1]]) as [V3, V3, V3, V3]));
  }
  run.push([XT, ZN]);
  k.mould(TRIM, run, cornice(0.36, E - 0.75, E - 0.12));
  k.mould(GUTTER, run, [[0.3, E - 0.12], [0.5, E - 0.12], [0.5, E + 0.06], [0, E + 0.12]]);
  // pier beside the porch, full height
  k.box(WALL, XW, -14, 0.2, E, 0, 9.5);
  k.mould(TRIM, [[XW, 9.5], [-14, 9.5], [-14, ZN]], cornice(0.36, E - 0.75, E - 0.12));
  k.mould(GUTTER, [[XW, 9.5], [-14, 9.5], [-14, ZN]], [[0.3, E - 0.12], [0.5, E - 0.12], [0.5, E + 0.06], [0, E + 0.12]]);
  k.quad(SLATE_DARK, [XW, E, 9.9], [-13.6, E, 9.9], [-13.6, E + 1.3, ZN - 0.4], [XW, E + 1.3, ZN - 0.4]);
  k.box(PLINTH, XW, -13.8, 0.2, 1.5, 9.5, 9.7);
  k.box(WOOD, -16.6, -15.4, 1.6, 3.6, 9.5, 9.68);
  k.box('#c9b98d', -16.45, -15.55, 1.8, 3.4, 9.68, 9.7);
  // courtyard side
  k.at(0, 0, ZB, Math.PI, () => {
    const o = [-6, -1.8, 2.4, 6.55].map(window);
    k.wall(WALL, -XT, -XW, 0.2, E, 0, o);
    for (const q of o) k.surround(TRIM, q, 0.26, 0, 0.06, true);
    for (const x of BUTTRESS) k.slab(WALL, [[-x - 0.6, 0.2], [-x + 0.6, 0.2], [-x + 0.6, 13.6], [-x - 0.6, 13.6]], 0, 1.1);
    k.mould(TRIM, [[-XT, 0], [-XW, 0]], cornice(0.4, E - 0.6, E - 0.05));
  });
  const y = E - 0.05;
  k.roof(SLATE, [[XW, y, ZN + 0.45], [XT, y, ZN + 0.45], [XT, T, ZR], [XW, T, ZR]]);
  k.roof(SLATE_DARK, [[XW, y, ZB - 0.45], [XT, y, ZB - 0.45], [XT, T, ZR], [XW, T, ZR]]);
  k.limb(GUTTER, [XW, T, ZR], [XT, T, ZR], 0.13, 0.13, 5);
  for (const [x, s] of [[XW, -1], [XT, 1]]) k.at(x, 0, ZR, (s * Math.PI) / 2, () => {
    const [a, b] = [-s * (ZN - ZR), -s * (ZB - ZR)].sort((p, q) => p - q);
    k.sheet(WALL, [[a, 0.2], [b, 0.2], [b, y], [0, T - 0.1], [a, y]], [], 0);
  });
  // dormer on the courtyard slope
  k.at(-5.1, 16, -0.9, Math.PI, () => dormer(k, '#8d9a86', GREEN, 1.2, 1.1, 1.8));
}

function aisle(k: Kit) {
  const [a, b] = [-10, XT];
  k.at(0, 0, ZS, 0, () => {
    const o = [-6.4, -2.7, 1.2, 4.6].map((x, i): Opening => ({ x, y: i % 2 ? 4.5 : 4.3, w: 1.15, h: i % 2 ? 1.9 : 2.3, top: 'round', fill: '#3a3a38', deep: 0.35 }));
    const low = [1.2, 4.6].map((x): Opening => ({ x, y: 1.75, w: 0.6, h: 0.75, fill: IRON, deep: 0.25 }));
    k.wall(WALL, a, b, 0.2, H, 0, [...o, ...low]);
    for (const q of o) {
      k.surround(TRIM, q, 0.14, 0, 0.05);
      lattice(k, q, '#a9a391', 0.02, 0.27);
    }
    for (const q of low) k.surround(TRIM, q, 0.12, 0, 0.05);
    k.box(PLINTH, a - 0.06, b, 0.2, 1.2, 0, 0.08);
    for (let x = a + 1; x < b; x += 1.35) k.box('#a4957a', x, x + 0.03, 0.22, 1.19, 0.08, 0.09);
    for (const x of [-7.9, -3.3, 2.4]) k.box(IRON, x, x + 0.35, 0.45, 0.8, 0.08, 0.1);
    // concert banner and flags
    k.box('#28365a', -9.2, -7, 1.45, 3.6, 0.02, 0.07);
    k.box('#d8cfb8', -9, -7.6, 3.2, 3.4, 0.07, 0.08);
    k.box('#a98a4a', -9.1, -7.1, 1.8, 2.7, 0.07, 0.08);
    flags(k, -6.6, 3.55);
  });
  k.at(a, 0, (ZS + 7.6) / 2, -Math.PI / 2, () => {
    const l = (ZS - 7.6) / 2;
    const o: Opening = { x: 0.05, y: 4.1, w: 1.2, h: 2.4, fill: IRON, deep: 0.3 };
    k.wall(WALL, -l, l, 0.2, H, 0, [o]);
    k.surround(TRIM, o, 0.2, 0, 0.05);
    for (let i = 1; i < 6; i++) k.box('#5a5854', o.x - 0.6 + i * 0.2 - 0.02, o.x - 0.6 + i * 0.2 + 0.02, 4.1, 6.5, -0.1, -0.06);
    for (let i = 1; i < 12; i++) k.box('#5a5854', o.x - 0.6, o.x + 0.6, 4.1 + i * 0.2 - 0.02, 4.1 + i * 0.2 + 0.02, -0.1, -0.06);
    k.box(PLINTH, -l, l, 0.2, 1.2, 0, 0.08);
    k.box(WOOD, -0.6, 0.5, 1.4, 3.1, 0, 0.12);
    k.box('#8a9aa6', -0.48, 0.38, 1.52, 2.98, 0.12, 0.13);
  });
  // canopy over the porch continues the aisle eaves
  k.box(WALL, -14, a, 7.35, H, 7.5, ZS);
  k.mould(TRIM, [[-14.1, ZN + 1], [-14.1, ZS], [b, ZS]], cornice(0.4, H - 0.75, H));
  k.mould(GUTTER, [[-14.1, ZN + 1], [-14.1, ZS], [b, ZS]], [[0.3, H], [0.5, H], [0.5, H + 0.14], [0, H + 0.18]]);
  k.quad(SLATE_DARK, [-10.4, H + 0.1, ZS + 0.5], [b, H + 0.1, ZS + 0.5], [b, H + 1.1, ZN], [-10.4, H + 1.1, ZN]);
  k.quad(COPPER, [-14.6, H + 0.1, ZS + 0.5], [-10.4, H + 0.1, ZS + 0.5], [-10.4, H + 1.1, ZN], [-13.9, H + 1.1, ZN]);
  k.quad(COPPER, [-14.6, H + 0.1, ZN + 1], [-14.6, H + 0.1, ZS + 0.5], [-13.9, H + 1.1, ZN], [-13.9, H + 1.1, ZN]);
  // scroll bracket on the pier
  k.at(-13.95, 0, 9.9, Math.PI / 2, () => {
    k.scroll(STONE, -0.1, 7.05, 0.32, -0.45, 0.05);
    k.scroll(STONE, 0.28, 6.2, 0.18, -0.45, 0.05);
    k.slab(STONE, [[-0.4, 7.35], [0.45, 7.35], [0.45, 6.1], [0.12, 6.2], [0.05, 6.8]], -0.45, -0.02, true);
  });
}

/** main portal in the porch at the west end */
function portal(k: Kit) {
  k.at(-12, 0, 7.6, 0, () => {
    const door: Opening = { x: 0, y: 0.6, w: 1.9, h: 3.8, fill: IRON, deep: 0.45 };
    const niche: Opening = { x: 0, y: 5.35, w: 0.95, h: 1.55, top: 'round', fill: '#b9ab8d', deep: 0.5 };
    k.wall(WALL, -2, 2, 0.2, 7.4, 0, [door, niche]);
    k.surround(STONE, door, 0.34, 0, 0.16, true);
    k.surround('#bcae90', door, 0.12, 0.16, 0.24, true);
    for (const s of [-1, 1]) {
      k.box(STONE, s * 1.32 - 0.16, s * 1.32 + 0.16, 0.6, 4.4, 0, 0.12);
      k.scroll(STONE, s * 1.35, 4.2, 0.16, 0, 0.32);
      k.box(WOOD, s < 0 ? -0.92 : 0.02, s < 0 ? -0.02 : 0.92, 0.6, 3.05, -0.45, -0.36);
      k.box('#8a5430', s * 0.47 - 0.3, s * 0.47 + 0.3, 0.8, 1.6, -0.36, -0.32);
      k.box('#38302a', s * 0.47 - 0.28, s * 0.47 + 0.28, 1.8, 2.8, -0.36, -0.33);
      // halves of the broken pediment
      const x = s * 1.6;
      k.slab(STONE, [[x, 5.05], [s * 0.72, 5.75], [s * 0.72, 5.5], [x, 4.95]], 0, 0.42);
      k.box(STONE, s * 0.68 - 0.1, s * 0.68 + 0.1, 5.3, 6.6, 0, 0.16);
      k.scroll(STONE, s * 0.78, 6.5, 0.15, 0, 0.2);
      // open lattice gates
      k.at(s * 1.75, 0, 1.6, s * 1.25, () => {
        lattice(k, { x: 0, y: 0.6, w: 0.95, h: 1.9 }, IRON, 0, 0.2);
        for (const e of [-0.48, 0.48]) k.box(IRON, e - 0.02, e + 0.02, 0.5, 2.6, -0.02, 0.02);
        k.arc(IRON, 0, 2.45, 0.44, 0.48, -0.02, 0.02, 0, Math.PI, 8);
      });
    }
    k.box(WOOD, -0.95, 0.95, 3.05, 3.2, -0.45, -0.32);
    lattice(k, { x: 0, y: 3.2, w: 1.9, h: 1.2 }, '#5c5a55', -0.3, 0.24);
    k.box(STONE, -1.45, 1.45, 4.4, 4.7, 0, 0.18);
    k.mould(STONE, [[-1.5, 0], [-1.5, 0.12], [1.5, 0.12], [1.5, 0]], cornice(0.28, 4.7, 5));
    k.surround(STONE, niche, 0.16, 0, 0.14, true);
    k.box(STONE, -0.75, 0.75, 5.2, 5.36, 0, 0.24);
    k.pediment(STONE, SHADE, -0.95, 0.95, 6.98, 0.5, 0.05, 0.28, 0.1);
    k.box('#a8a297', -2, 2.1, 0.2, 0.4, 0, 2.9);
    k.box('#b3ada2', -2, 2, 0.4, 0.6, 0, 2.3);
  });
  // corner stone with a scroll
  k.box(PLINTH, -14.6, -14, 0.2, 0.9, 9.6, 10.2);
  k.at(-14.1, 0, 10.1, Math.PI / 2, () => k.scroll(PLINTH, 0, 1, 0.2, -0.5, 0));
}

/** house of the Oblates in front of the tower */
function house(k: Kit) {
  const Y = 16.9;
  const plan: V2[] = [[8, -1.8], [8, ZS], [18.4, 11.2], [18.9, -1.8]];
  k.edges([...plan, plan[0]], false, (l, i) => {
    const o: Opening[] = [];
    if (i === 1) for (const [r, y] of [[0, 14], [1, 10.7], [2, 7.2], [3, 3.6]]) for (const x of [-3.2, 0.2, 3.4]) o.push({ x, y, w: 1.05, h: r === 3 ? 2 : r === 0 ? 1.4 : 1.9, fill: r === 3 ? '#3a3a38' : GLASS, bars: r === 3 ? undefined : [2, 3], bar: '#e8e4d8', deep: 0.22 });
    if (i === 0) o.push({ x: l / 2 - 1.6, y: 14, w: 1.05, h: 1.4, fill: GLASS, bars: [2, 3], bar: '#e8e4d8', deep: 0.22 });
    const door: Opening = { x: -3.2, y: 0.3, w: 1.3, h: 2.5, fill: WOOD, deep: 0.3 };
    k.wall(WALL, -l / 2, l / 2, 0.2, Y, 0, i === 1 ? [...o, door] : o);
    for (const q of o) {
      k.surround(TRIM, q, 0.14, 0, 0.05);
      if (q.y === 3.6) {
        lattice(k, q, '#a9a391', 0.03, 0.24);
        k.box(TRIM, q.x - 0.8, q.x + 0.8, 3.35, 3.55, 0, 0.18);
      } else k.box(TRIM, q.x - 0.7, q.x + 0.7, q.y - 0.18, q.y - 0.05, 0, 0.14);
    }
    if (i !== 1) return;
    k.box(PLINTH, -l / 2, -3.95, 0.2, 1.2, 0, 0.08);
    k.box(PLINTH, -2.45, l / 2, 0.2, 1.2, 0, 0.08);
    for (const s of [-1, 1]) {
      k.box('#d2c8b2', -3.2 + s * 0.85 - 0.2, -3.2 + s * 0.85 + 0.2, 0.2, 2.8, 0, 0.2);
      k.box('#7d4a28', -3.2 + s * 0.32 - 0.25, -3.2 + s * 0.32 + 0.25, 0.5, 2.6, -0.3, -0.26);
    }
    k.mould('#d2c8b2', [[-4.3, 0], [-4.3, 0.12], [-2.1, 0.12], [-2.1, 0]], cornice(0.2, 2.8, 3.1));
    k.box('#d2c8b2', -3.7, -2.7, 3.1, 3.3, 0, 0.25);
  });
  k.mould(TRIM, plan, cornice(0.4, Y - 0.5, Y));
  k.mould(GUTTER, plan, [[0.32, Y], [0.5, Y], [0.5, Y + 0.14], [0, Y + 0.18]]);
  k.roof(GREEN, [[7.6, Y + 0.12, 10.8], [18.8, Y + 0.12, 11.7], [18.9, 18.8, 6.8], [7.8, 18.8, 6.8]]);
  k.roof(GREEN, [[7.8, 18.8, 6.8], [18.9, 18.8, 6.8], [19.2, 18.3, -2], [7.8, 18.3, -2]]);
  for (const x of [8, 18.7]) k.at(x, 0, 0, x < 10 ? -Math.PI / 2 : Math.PI / 2, () => k.sheet(WALL, x < 10 ? [[-1.8, Y], [10.4, Y], [6.8, 18.75], [-1.8, 18.25]] : [[-10.8, Y], [1.8, Y], [1.8, 18.25], [-6.8, 18.75]], [], 0));
  k.box('#9a5a44', 17.2, 18.2, 18, 20.4, 3.5, 5);
}

function tower(k: Kit) {
  const [r, n] = [3.35, 8];
  const w = r * Math.tan(Math.PI / n);
  k.at(12.35, 0, 3.5, 0, () => {
    k.ring(n, r, (i) => {
      const bell: Opening = { x: 0, y: 23.1, w: 1.25, h: 3.9, top: 'round', fill: '#2b2826', deep: 0.4 };
      k.wall(TOWER, -w, w, 14, 31, 0, i % 2 ? [] : [bell]);
      for (const s of [-1, 1]) {
        const x = s * (w - 0.24);
        k.box(TOWER, x - 0.24, x + 0.24, 20.8, 28.75, 0, 0.13);
        k.box(TOWER, x - 0.24, x + 0.24, 28.65, 28.75, 0, 0.2);
        k.arc(SHADE, s * (w - 0.42), 28.95, 0, 0.19, 0, 0.3, 0, 2 * Math.PI, 8);
        k.box(TOWER, x - 0.3, x + 0.3, 29.1, 29.25, 0, 0.26);
        k.box(TOWER, x - 0.24, x + 0.24, 15, 20.3, 0, 0.1);
      }
      k.box(SHADE, -w, w, 20.35, 20.75, 0, 0.22);
      if (i % 2) {
        k.box('#2a2a2c', -0.84, 0.84, 27.45, 29.1, 0, 0.08);
        k.clock(0, 28.27, 0.1, 0.72, '#f3f0e8', '#26262a', '#f3f0e8', [10.4, 22]);
        k.arc('#2a2a2c', 0, 28.27, 0, 0.4, 0.1, 0.17, 0, 2 * Math.PI, 12);
        k.limb('gilt:#e2b440', [0, 28.27, 0.24], [-0.28, 28.5, 0.24], 0.07, 0.04, 4);
        k.limb('gilt:#e2b440', [0, 28.27, 0.24], [0.42, 28.02, 0.24], 0.06, 0.03, 4);
        k.surround(SHADE, { x: 0, y: 23.2, w: 1.45, h: 3.9 }, 0.09, 0, 0.06);
        k.surround(SHADE, { x: 0, y: 21.1, w: 1.45, h: 1.6 }, 0.09, 0, 0.06);
      } else {
        k.surround(TOWER, bell, 0.2, 0, 0.1, true);
        k.slab(TOWER, [[-0.14, 26.9], [0.14, 26.9], [0.26, 27.9], [-0.26, 27.9]], 0, 0.24);
        k.box(SHADE, -0.42, 0.42, 27.9, 28.05, 0, 0.28);
        for (let y = 23.3; y < 26.2; y += 0.26) k.box('#4d463f', -0.6, 0.6, y, y + 0.09, -0.32, -0.12);
        k.surround(SHADE, { x: 0, y: 21.1, w: 1.45, h: 1.6 }, 0.09, 0, 0.06);
      }
      k.surround(SHADE, { x: 0, y: 15.2, w: 1.6, h: 4.6 }, 0.09, 0, 0.06);
    });
    k.mould(TOWER, ngon(n, r + 0.1), [[0, 29.25], [0.06, 29.25], [0.1, 29.9], [0.2, 30], [0.24, 30.35], [0.5, 30.65], [0.72, 30.75], [0.78, 31.1], [0.1, 31.2]], true);
    k.mould(GUTTER, ngon(n, r + 0.1), [[0.7, 31.1], [0.86, 31.12], [0.8, 31.24], [-0.4, 31.4]], true);
    helmet(k);
  });
}

/** the points with two more on a smooth curve inside each step */
const curve = (p: V2[]): V2[] => p.flatMap((b, i) => {
  if (i === p.length - 1) return [b];
  const [a, c, d] = [p[Math.max(0, i - 1)], p[i + 1], p[Math.min(p.length - 1, i + 2)]];
  const at = (t: number, j: 0 | 1) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3);
  return [0, 1 / 3, 2 / 3].map((t): V2 => [at(t, 0), at(t, 1)]);
});

function helmet(k: Kit) {
  const turn = Math.PI / 8;
  const f = 1 / Math.cos(Math.PI / 8);
  const oct = (t: string, p: V2[]) => k.lathe(t, p.map(([x, y]): V2 => [x * f, y]), 0, 0, 8, [1, 1], turn);
  const [foot, bulb]: V2[][] = [[[3.6, 31.25], [3.15, 31.6], [2.75, 32.4], [2.55, 33.5]], [[2.95, 34.1], [3.4, 34.5], [3.62, 35.2], [3.55, 36], [3.2, 36.8], [2.6, 37.4], [2.15, 38], [1.95, 38.8], [1.8, 39.1]]].map((p) => curve(p as V2[]));
  oct(COPPER_LIGHT, foot);
  oct(COPPER_DARK, [[2.55, 33.5], [2.6, 33.9], [2.95, 34.1]]);
  oct(COPPER, bulb);
  // ribs over the edges, dark dormers in the hollow of the bulb
  for (let i = 0; i < 8; i++) {
    const a = (i + 0.5) * (Math.PI / 4);
    const p = ([x, y]: V2): V3 => [Math.sin(a) * x * f, y, Math.cos(a) * x * f];
    for (const [t, line] of [[COPPER_LIGHT, foot], [COPPER_DARK, [foot[foot.length - 1], [2.6, 33.9], bulb[0]]], [COPPER_LIGHT, bulb]] as Array<[string, V2[]]>)
      for (let j = 0; j + 1 < line.length; j++) k.limb(t, p(line[j]), p(line[j + 1]), 0.12, 0.12, 4);
  }
  k.ring(8, 3.12, () => {
    k.arc('#26352f', 0, 34.35, 0, 0.52, -0.3, 0.42, 0, Math.PI, 8);
    k.arc(COPPER, 0, 34.35, 0.5, 0.68, -0.3, 0.52, 0, Math.PI, 8);
  });
  // lantern with oval panels
  oct(COPPER, [[1.8, 39.1], [1.62, 39.4], [1.5, 40.1], [1.45, 41.6], [1.62, 41.7], [1.62, 41.85], [1.85, 42.05], [1.85, 42.2], [1.3, 42.35]]);
  k.ring(8, 1.47, (i) => {
    for (const s of [-1, 1]) k.box(COPPER_LIGHT, s * 0.48 - 0.1, s * 0.48 + 0.1, 39.6, 41.6, -0.1, 0.12);
    if (i % 2) return;
    const o: Opening = { x: 0, y: 40.15, w: 0.68, h: 1.1, top: 'oval' };
    k.surround(COPPER_LIGHT, o, 0.12, 0, 0.16);
    for (const [x, h] of [[-0.24, 0.24], [0.24, 0.24], [0, 0.36]]) k.leaf(COPPER_LIGHT, x, 41.24, 0.1, 0.26, h, 0.1);
    for (const s of [-1, 1]) {
      k.volute(COPPER_LIGHT, s * 0.4, 41.2, 0.1, 0.02, 0.18, s, 1.6);
      k.volute(COPPER_LIGHT, s * 0.13, 40, 0.09, 0.02, 0.18, -s, 1.6);
    }
  });
  oct(COPPER, [[1.3, 42.3], [1.05, 42.75], [0.72, 43.2], [0.68, 43.6], [0.95, 43.75], [0.98, 44], [0.62, 44.25], [0.36, 44.7], [0.3, 45.1], [0.46, 45.2], [0.44, 45.4], [0.16, 45.7], [0.07, 46.5]]);
  k.ring(4, 1.25, () => {
    k.at(0, 0, 0, Math.PI / 2, () => k.scroll(COPPER, 0, 42.65, 0.34, -0.16, 0.16));
    // fluted shell
    const rows: V3[] = [[0.12, 42.3, 0.12], [0.24, 42.48, 0.36], [0.34, 42.72, 0.46], [0.34, 42.98, 0.38], [0.22, 43.18, 0.14], [0.04, 43.24, -0.12]];
    const at = (j: number, i: number): V3 => {
      const [w, y, z] = rows[j];
      return [(i / 8 - 1) * w, y, z - (i / 8 - 1) ** 2 * (z + 0.5) + (i % 4 > 1 ? 0 : 0.05) * Math.min(1, w * 5)];
    };
    k.smooth(() => { for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i < 16; i++) k.quad(COPPER_LIGHT, at(j, i), at(j, i + 1), at(j + 1, i + 1), at(j + 1, i)); }, 50);
  }, Math.PI / 4);
  // crown and the sun with the monogram
  k.limb(IRON, [0, 46.4, 0], [0, 47.72, 0], 0.045, 0.035, 8);
  const GREEN = '#5e8c78';
  k.lathe(GREEN, [[0.2, 46.86], [0.25, 46.84], [0.27, 46.92], [0.25, 47], [0.2, 46.98]], 0, 0, 20);
  k.ring(6, 0, () => {
    const hoop: V3[] = [[0, 46.98, 0.25], [0, 47.14, 0.33], [0, 47.3, 0.27], [0, 47.38, 0.12], [0, 47.36, 0]];
    for (let j = 0; j + 1 < hoop.length; j++) k.limb(GREEN, hoop[j], hoop[j + 1], 0.03, 0.03, 4);
    k.leaf(GREEN, 0, 46.98, 0.24, 0.12, 0.16, 0.05);
  });
  k.ball(GREEN, [0, 47.42, 0], 0.07, 8);
  k.at(0, 48.05, 0, -0.5, () => {
    const PALE = 'gilt:#d7c476';
    k.arc(PALE, 0, 0, 0.27, 0.31, -0.03, 0.03, 0, 2 * Math.PI, 28);
    k.crown((close) => {
      if (close) {
        for (const r of [0.273, 0.307]) k.arc('gilt:#efdc93', 0, 0, r - 0.004, r + 0.004, -0.035, 0.035, 0, 2 * Math.PI, 64);
      }
      for (let i = 0; i < 28; i++) {
        const [c, d, l] = [Math.cos((i * Math.PI) / 14), Math.sin((i * Math.PI) / 14), i % 2 ? 0.44 : 0.52];
        k.limb(PALE, [c * 0.3, d * 0.3, 0], [c * l, d * l, 0], 0.025, 0.003, close ? 9 : 4);
        if (close && i % 2 === 0) k.ball('gilt:#f2dc99', [c * 0.29, d * 0.29, 0], [0.013, 0.013, 0.042], 10);
      }
    });
    // IHS
    for (const x of [-0.18, -0.08, 0.06]) k.box(PALE, x - 0.016, x + 0.016, -0.16, 0.16, -0.02, 0.02);
    k.box(PALE, -0.08, 0.06, -0.016, 0.016, -0.02, 0.02);
    k.box(PALE, -0.026, 0.006, 0, 0.27, -0.02, 0.02);
    const bend: V2[] = [[0.23, 0.11], [0.19, 0.16], [0.14, 0.13], [0.14, 0.06], [0.21, -0.05], [0.21, -0.13], [0.16, -0.16], [0.11, -0.12]];
    for (let j = 0; j + 1 < bend.length; j++) k.limb(PALE, [...bend[j], 0], [...bend[j + 1], 0], 0.02, 0.02, 4);
  });
}

/** chapel, sacristy and wing round the courtyard */
function court(k: Kit) {
  k.at(-11.2, 0, -6.9, 0, () => {
    k.ring(8, 3.5, (i) => {
      const w = 3.5 * Math.tan(Math.PI / 8);
      k.wall(WALL, -w, w, 0.2, 8.3, 0, i % 2 ? [] : [{ x: 0, y: 4.6, w: 1.2, h: 2.4, top: 'round', fill: GLASS, bars: [2, 3] }]);
    });
    k.mould(TRIM, ngon(8, 3.5), cornice(0.35, 7.8, 8.3), true);
    k.lathe(GREEN, [[4.2, 8.25], [3.4, 9.4], [1.9, 10.6], [0.8, 11.1], [0, 11.3]], 0, 0, 8, [1, 1], Math.PI / 8);
    k.cross(IRON, 0, 11.2, 0, 1.4);
  });
  lean(k, WALL, GREEN, [[-16.2, ZB, 5.2], [-16, -14.3, 4.9], [-8.5, -14, 4.9], [-8.4, -11.5, 4.9], [-5.9, -8.3, 5.2], [-5.9, ZB, 5.6]].reverse() as V3[], [5]);
  const [x0, x1, z0, z1, y, t] = [0.2, 9.3, -8.8, ZB, 9.3, 11];
  k.edges([[x1, z1], [x1, z0], [x0, z0], [x0, z1]], false, (l) => {
    k.wall(WALL, -l / 2, l / 2, 0.2, y, 0, [-0.28, 0.28].flatMap((u) => [2, 5.8].map((v): Opening => ({ x: u * l, y: v, w: 1, h: 1.7, fill: GLASS, bars: [2, 3], bar: '#e8e4d8', deep: 0.22 }))));
    k.box(TRIM, -l / 2, l / 2, y - 0.3, y, 0, 0.2);
  });
  k.lathe(WALL, [[1, 0.2], [1, 9.3]], 0.6, -8.4, 10);
  k.lathe(SLATE_DARK, [[1.15, 9.3], [0, 10.5]], 0.6, -8.4, 10);
  const m = (z0 + z1) / 2;
  k.roof(SLATE, [[x0 - 0.3, y, z1], [x1 + 0.3, y, z1], [x1 - 2.6, t, m], [x0 + 2.6, t, m]]);
  k.roof(SLATE_DARK, [[x0 - 0.3, y, z0 - 0.3], [x1 + 0.3, y, z0 - 0.3], [x1 - 2.6, t, m], [x0 + 2.6, t, m]]);
  k.roof(SLATE, [[x1 + 0.3, y, z0 - 0.3], [x1 + 0.3, y, z1], [x1 - 2.6, t, m]]);
  k.roof(SLATE_DARK, [[x0 - 0.3, y, z0 - 0.3], [x0 - 0.3, y, z1], [x0 + 2.6, t, m]]);
  // wing behind the tower
  k.edges([[18.9, -1.8], [19.1, -12.9], [13.3, -13], [13.3, -1.8]], false, (l) => {
    const n = Math.max(1, Math.floor(l / 3));
    const o = Array.from({ length: n }, (_, i) => [2, 6, 10, 13.8].map((v): Opening => ({ x: ((i + 0.5) / n - 0.5) * l, y: v, w: 1, h: 1.7, fill: GLASS, bars: [2, 3], bar: '#e8e4d8', deep: 0.22 }))).flat();
    k.wall(WALL, -l / 2, l / 2, 0.2, 16.9, 0, o);
    k.box(TRIM, -l / 2, l / 2, 16.5, 16.9, 0, 0.25);
  });
  k.roof(SLATE_DARK, [[19.3, 16.9, -1.8], [19.4, 16.9, -13.2], [13, 18.9, -13.2], [13, 18.9, -1.8]]);
  k.at(0, 0, -13, Math.PI, () => k.sheet(WALL, [[-19.1, 16.9], [-13.3, 16.9], [-13.3, 18.8]], [], 0));
  k.at(13.3, 0, 0, -Math.PI / 2, () => k.sheet(WALL, [[-13, 16.9], [-1.8, 16.9], [-1.8, 18.8], [-13, 18.8]], [], 0));
}

/** Annakirche; +z to the Annagasse, +x to the east. */
export function buildAnnakirche(k: Kit) {
  nave(k);
  aisle(k);
  portal(k);
  house(k);
  tower(k);
  court(k);
}

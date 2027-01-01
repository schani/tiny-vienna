import { orb } from './finials';
import type { Kit, Opening, V2, V3 } from './churchKit';
import { band, cornice, flags } from './churchKit';

const WALL = '#eeeeeb';
const BASE = '#dcdad4';
const STONE = '#bab4a9';
const RELIEF = '#a9a498';
const TOWER = '#dcd9d0';
const RED = '#b23a32';
const TABLET = '#a8685c';
const IRON = '#2f3134';
const LEAD = 'sheet:#5b5d60';
const TILE = 'tile:#7d5c4a';
const RIDGE = '#8a6654';
const GLASS = 'glass:#3d4a5a';

/** axis of the front, half its width, its plane */
const [M, W, F] = [-0.3, 6.1, 11.75];

function malteseCross(k: Kit, t: string, x: number, y: number, z: number, r: number) {
  for (let i = 0; i < 4; i++) {
    const [c, s] = [Math.cos((i * Math.PI) / 2), Math.sin((i * Math.PI) / 2)];
    const p = (u: number, v: number): V3 => [x + (u * c - v * s) * r, y + (u * s + v * c) * r, z];
    k.quad(t, p(0.05, 0), p(1, -0.42), p(0.72, 0), p(1, 0.42));
    k.quad(t, p(0.05, 0), p(1, 0.42), p(0.72, 0), p(1, -0.42));
  }
}

/** row of running scrolls between two mouldings */
function waveBand(k: Kit, x0: number, x1: number, y: number) {
  k.box(STONE, x0, x1, y, y + 0.34, 0, 0.05);
  const n = Math.round((x1 - x0) / 0.36);
  const wave: V2[] = [[-0.2, -0.12], [-0.06, -0.11], [0.06, -0.06], [0.11, 0.02], [0.06, 0.1], [-0.02, 0.11], [-0.07, 0.05], [-0.04, -0.01], [0.02, 0]];
  for (let i = 0; i < n; i++) k.at(x0 + ((i + 0.5) * (x1 - x0)) / n, y + 0.17, 0, 0, () => {
    for (let j = 0; j + 1 < wave.length; j++) {
      const [[a, b], [c, d]] = [wave[j], wave[j + 1]];
      const l = Math.hypot(c - a, d - b);
      const [u, v] = [((b - d) / l) * 0.018, ((c - a) / l) * 0.018];
      k.quad('#d8cfbb', [a - u, b - v, 0.09], [c - u, d - v, 0.09], [c + u, d + v, 0.09], [a + u, b + v, 0.09]);
      k.quad('#a79d8a', [c - u, d - v, 0.09], [a - u, b - v, 0.09], [a - u, b - v, 0.05], [c - u, d - v, 0.05]);
    }
  });
}

function pilasters(k: Kit) {
  for (const x of [-5.1, -2.2, 2.2, 5.1]) {
    k.box(BASE, x - 0.68, x + 0.68, 3.55, 4.05, 0, 0.42);
    k.pilaster(STONE, x, 4.05, 13, 0.98, 0, 0.24, 'corinth');
    for (let i = 0; i < 6; i++) k.box('#cfc3aa', x - 0.45 + i * 0.165, x - 0.375 + i * 0.165, 4.5, 11.8, 0.24, 0.3);
  }
}

/** sunk panels of the outer bays; lamps and rosettes are sculpted works */
function panels(k: Kit, x: number) {
  for (const [y, w, h] of [[4.6, 1.16, 3.55], [9.7, 1.12, 1.12]]) {
    k.box(RELIEF, x - w / 2, x + w / 2, y, y + h, 0, 0.05);
    k.surround('#c4b89f', { x, y, w, h }, 0.09, 0, 0.12);
  }
}

function centre(k: Kit, door: Opening, lunette: Opening) {
  // doorway
  k.surround(STONE, door, 0.38, 0, 0.3, true);
  k.surround('#cbbfa6', door, 0.12, 0.3, 0.36, true);
  k.box('#cbbfa6', -1.35, 1.35, 4.83, 5.12, 0, 0.3);
  k.mould(STONE, [[-1.4, 0.3], [1.4, 0.3]], cornice(0.42, 5.1, 5.45));
  k.box(STONE, -1.4, 1.4, 5.1, 5.45, 0, 0.3);
  for (const s of [-1, 1]) {
    k.box('#7d4a26', s < 0 ? -0.88 : 0.02, s < 0 ? -0.02 : 0.88, 0.3, 3.3, -0.5, -0.42);
    for (const [a, b] of [[0.5, 1.2], [1.4, 2.1], [2.3, 3.1]]) k.box('#8f5930', s * 0.45 - 0.28, s * 0.45 + 0.28, a, b, -0.42, -0.38);
  }
  k.box('#6a3d20', -0.9, 0.9, 3.3, 3.5, -0.5, -0.34);
  for (let i = -3; i <= 3; i++) k.limb('#55504a', [0, 3.55, -0.42], [i * 0.27, 4.4, -0.42], 0.02, 0.02, 4);
  k.arc('#55504a', 0, 3.55, 0.4, 0.45, -0.45, -0.4, 0, Math.PI, 10);

  // inscription
  k.box(TABLET, -1.35, 1.35, 7.35, 8.15, 0, 0.1);
  k.inscribe({ lines: ['DIVO · IOANNI · BAPTISTAE', 'SACRVM', 'ORDO · HIEROSOLYMITANVS', 'RESTAVRAVIT · MDCCCVIII'], x: 0, y: 7.75, z: 0.103, w: 2.66, h: 0.76, stone: TABLET, ink: 'rgba(228,190,110,.95)' });
  k.box('#8d5247', -1.42, 1.42, 8.15, 8.27, 0, 0.18);
  for (const s of [-1, 1]) k.box('#8d5247', s * 1.1 - 0.24, s * 1.1 + 0.24, 7.27, 7.35, 0, 0.1);
  k.surround(STONE, lunette, 0.24, 0, 0.14, true);
  k.box(STONE, -1.65, 1.65, 9.3, 9.5, 0, 0.2);
}

function pediment(k: Kit) {
  const P = 5.75;
  const run: V2[] = [[-P, 0], [-P, 0.3], [P, 0.3], [P, 0]];
  k.box(STONE, -P, P, 13, 14.95, 0, 0.3);
  k.mould(STONE, run, band(0.08, 13.3, 13.62));
  k.box(RELIEF, -P, P, 13.72, 14.22, 0.3, 0.33);
  for (let x = -P + 0.2; x < P; x += 0.38) {
    k.arc('#d2c7af', x, 13.97, 0.09, 0.14, 0.33, 0.38, 0, 2 * Math.PI, 14);
    k.arc('#d2c7af', x, 13.97, 0, 0.05, 0.33, 0.37, 0, 2 * Math.PI, 8);
  }
  for (let x = -P; x < P; x += 0.24) k.box(STONE, x, x + 0.14, 14.3, 14.46, 0.3, 0.44);
  k.mould(STONE, run, cornice(0.72, 14.5, 15.2));
  for (let x = -P + 0.1; x < P; x += 0.72) k.box('#c9bda4', x, x + 0.26, 14.66, 14.84, 0.3, 0.86);
  k.pediment(STONE, '#d8d0be', -P - 0.7, P + 0.7, 15.18, 2.75, 0.3, 1.05, 0.24);
  // modillions climbing below the raking cornice
  for (const s of [-1, 1]) for (let i = 1; i < 8; i++) {
    const x = 6.1 - i * 0.78;
    k.box('#c9bda4', s * x - 0.13, s * x + 0.13, 15.42 + i * 0.27 - 0.32, 15.42 + i * 0.27 - 0.12, 0.3, 0.85);
  }
  for (const s of [-1, 1]) k.roof(LEAD, [[s * (P + 0.72), 15.45, 1.1], [0, 17.97, 1.1], [0, 17.97, 0], [s * (P + 0.72), 15.45, 0]]);
  k.cross('#b9a26a', 0, 17.95, 0.7, 0.95);
}

/** upper wall, attic with curved shoulders and belfry */
function tower(k: Kit) {
  const slit: Opening = { x: 0, y: 20.15, w: 0.62, h: 1.05, top: 'gothic', fill: IRON, deep: 0.4 };
  k.mould(BASE, [[-W, -2], [-W, 0], [W, 0], [W, -2]], cornice(0.42, 19.05, 19.95));
  k.box(WALL, -W, W, 19.95, 21.45, -2, -0.05);
  k.box(LEAD, -W - 0.08, W + 0.08, 21.45, 21.55, -2.05, 0.05);
  for (const s of [-1, 1]) for (const x of [4, 5]) k.box(BASE, s * x - 0.03, s * x + 0.03, 20, 21.45, -0.05, 0);
  k.at(0, 0, 0.08, 0, () => {
    k.wall(WALL, -3.1, 3.1, 19.95, 21.95, 0, [slit]);
    k.surround(STONE, slit, 0.12, 0, 0.06, true);
  });
  k.box(WALL, -3.1, 3.1, 19.95, 21.95, -2, -0.4);
  for (const s of [-1, 1]) k.box(WALL, s < 0 ? -3.1 : 3, s < 0 ? -3 : 3.1, 19.95, 21.95, -0.4, 0.08);
  k.mould(BASE, [[-3.1, -2], [-3.1, 0.08], [3.1, 0.08], [3.1, -2]], cornice(0.28, 21.95, 22.35));
  k.deck(LEAD, [[-3.3, 0.3], [3.3, 0.3], [3.3, -2], [-3.3, -2]], 22.34);
  const h = 1.6;
  const Z = -0.25 - h;
  for (const s of [-1, 1]) {
    const p: V2[] = [[0, 22.35], [s * 2.85, 22.35]];
    for (let i = 0; i <= 6; i++) p.push([s * (2.6 - 0.02 * i - 0.8 * Math.sin((i / 6) * (Math.PI / 2))), 22.75 + 0.75 * (1 - Math.cos((i / 6) * (Math.PI / 2)))]);
    p.push([0, 23.5]);
    k.slab(TOWER, p, -1.6, -0.3, true);
  }
  k.box(TOWER, -h, h, 21, 23.2, Z - h, Z + h);
  k.at(0, 0, Z, 0, () => {
    const q = h + 0.12;
    k.box(TOWER, -q, q, 22.3, 23.1, -q, q);
    k.mould(STONE, [[-q, q], [q, q], [q, -q], [-q, -q]], cornice(0.24, 23.05, 23.5), true);
    k.deck(LEAD, [[-q - 0.2, q + 0.2], [q + 0.2, q + 0.2], [q + 0.2, -q - 0.2], [-q - 0.2, -q - 0.2]], 23.49);
    k.ring(4, h, () => {
      const o: Opening = { x: 0, y: 26.75, w: 1.15, h: 1.6, top: 'round', fill: '#2c2d2e', deep: 0.3 };
      k.wall(TOWER, -h, h, 23.4, 29, 0, [o]);
      k.surround(STONE, o, 0.14, 0, 0.07);
      for (let y = 26.85; y < 28.1; y += 0.17) k.box('#55585a', -0.52, 0.52, y, y + 0.07, -0.25, -0.08);
      k.box('#d8d4ca', -0.04, 0.04, 26.75, 28.3, -0.12, -0.04);
      k.box(STONE, -0.85, -0.75, 23.5, 24.8, 0, 0.05);
      k.box(STONE, 0.75, 0.85, 23.5, 24.8, 0, 0.05);
      k.clock(0, 25.3, 0.06, 0.82, '#e9e4d8', '#26282b', '#26282b', [3.3, 42]);
      k.arc('#26282b', 0, 25.3, 0.44, 0.475, 0.06, 0.08, 0, 2 * Math.PI, 48);
    });
    const sq: V2[] = [[-h, h], [h, h], [h, -h], [-h, -h]];
    k.mould(STONE, sq, cornice(0.16, 26.35, 26.65), true);
    k.mould(STONE, sq, cornice(0.28, 28.85, 29.3), true);
    k.lathe(LEAD, [[2.72, 29.28], [2.5, 29.5], [2.2, 30.2], [1.7, 30.95], [1, 31.5], [0.35, 31.75], [0.16, 32]], 0, 0, 4, [1, 1], Math.PI / 4);
    k.limb(IRON, [0, 31.9, 0], [0, 33.6, 0], 0.06, 0.04, 5);
    k.crown((close) => orb(k, IRON, 32.4, 0.28, close));
    k.at(0, 33.9, 0, 0, () => malteseCross(k, '#e4d8b0', 0, 0, 0, 0.5));
  });
}

/** long banner of the order on a pole that leans out above the pediment */
function banner(k: Kit) {
  const [a, b]: V3[] = [[0.1, 20.4, 0.1], [0.75, 23.9, 1.9]];
  k.limb('#d9d6cd', a, b, 0.06, 0.04, 5);
  const n = 16;
  const at = (i: number): [V3, V3] => {
    const u = i / n;
    const y = 23.8 - u * 13.6;
    const z = 1.85 + Math.sin(u * 6) * 0.12 - u * 0.25;
    const w = 0.12 + Math.min(1, u * 3) * 1.25;
    const x = 0.72 + u * 0.25;
    return [[x, y, z], [x + w, y + 0.1, z + 0.22 * Math.sin(u * 5 + 1)]];
  };
  for (let i = 0; i < n; i++) {
    const [[p, q], [r, s]] = [at(i), at(i + 1)];
    const t = i % 2 ? RED : '#bd4339';
    k.quad(t, r, s, q, p);
    k.quad(t, p, q, s, r);
  }
  malteseCross(k, '#f2efe8', 1.45, 16.8, 2.12, 0.6);
}

function body(k: Kit) {
  // nave between its neighbours, five-sided choir with buttresses
  const plan: V2[] = [[5.8, 10], [5.8, -8.5], [3.1, -12.4], [-2, -12.3], [-5.1, -9.1], [-5.3, -6.1], [-6.35, 10]];
  const E = 17.4;
  k.edges(plan, false, (l, i) => {
    const o: Opening[] = i > 0 && i < 4 ? [{ x: 0, y: 6.5, w: Math.min(1.7, l * 0.4), h: 8.2, top: 'gothic', fill: GLASS, bars: [2, 7], bar: '#b7ae9d' }] : [];
    k.wall(WALL, -l / 2, l / 2, 0.2, E, 0, o);
    for (const q of o) k.surround(STONE, q, 0.2, 0, 0.08, true);
    k.box(STONE, -l / 2, l / 2, E - 0.35, E, 0, 0.18);
  });
  for (const [x, z, a, h] of [[-5.6, -9.9, -2.4, 13.3], [-1.9, -13, -2.8, 13.3], [3.7, -12.9, 2.6, 13.3], [6.1, -9.4, 2.2, 15]]) k.at(x, 0, z, a, () => {
    k.box(BASE, -0.6, 0.6, 0.2, h, -1, 0.75);
    k.slab(LEAD, [[-0.68, h], [0.68, h], [0.68, h + 0.1], [-0.68, h + 0.1]], -1, 0.85, true);
    k.quad(LEAD, [-0.65, h, 0.8], [0.65, h, 0.8], [0.65, h + 1.6, -0.8], [-0.65, h + 1.6, -0.8]);
    for (const s of [-1, 1]) k.at(0.6 * s, 0, 0, (s * Math.PI) / 2, () => k.sheet(BASE, s > 0 ? [[-0.75, h], [0.8, h], [0.8, h + 1.55]] : [[-0.8, h], [0.75, h], [-0.8, h + 1.55]], [], 0));
  });
  const eave = plan.map(([x, z]): V3 => [x * 1.05, E, z < 0 ? z * 1.02 : z]);
  const [f, r]: V3[] = [[-0.2, 26.7, 5.6], [-0.2, 26.7, -7]];
  k.roof(TILE, [eave[0], f, r, eave[1]]);
  for (let i = 1; i < 5; i++) k.roof('tile:#745443', [eave[i], eave[i + 1], r]);
  k.roof('tile:#5b463b', [eave[5], eave[6], f, r]);
  k.roof('tile:#6b4f41', [eave[6], eave[0], f]);
  k.ridge(RIDGE, f, r, 0.15);
  for (const i of [0, 1, 2, 3, 4, 6]) k.ridge(RIDGE, i === 0 || i === 6 ? f : r, eave[i], 0.11);
}

/** Malteserkirche; +z to the Kärntner Straße, +x to the south. */
export function buildMalteserkirche(k: Kit) {
  body(k);
  k.at(M, 0, F, 0, () => {
    const door: Opening = { x: 0, y: 0.3, w: 1.8, h: 4.15, fill: '#26282b', deep: 0.5 };
    const lunette: Opening = { x: 0, y: 9.5, w: 2.75, h: 1.375, top: 'round', fill: GLASS, bars: [6, 2], bar: '#8a5a44', deep: 0.3 };
    k.wall(WALL, -W, W, 0.2, 19.95, 0, [door, lunette]);
    for (const s of [-1, 1]) {
      k.at(s * W, 0, -1, (s * Math.PI) / 2, () => k.sheet(WALL, [[-1, 0.2], [1, 0.2], [1, 21.45], [-1, 21.45]], [], 0));
      const [a, b] = [s < 0 ? -W : 1.3, s < 0 ? -1.3 : W];
      k.box(BASE, a, b, 0.2, 3.35, 0, 0.22);
      k.box(BASE, a, b, 0.2, 0.85, 0.22, 0.32);
      k.box(STONE, a, b, 3.35, 3.55, 0, 0.36);
      panels(k, s * 3.65);
      waveBand(k, s * 3.65 - 0.93, s * 3.65 + 0.93, 8.75);
    }
    k.at(0, 0, -2, Math.PI, () => k.sheet(WALL, [[-W, 16], [W, 16], [W, 21.45], [-W, 21.45]], [], 0));
    k.box('#b0a996', -1.3, 1.3, 0.2, 0.32, -0.3, 0.6);
    waveBand(k, -1.68, 1.68, 8.75);
    pilasters(k);
    centre(k, door, lunette);
    pediment(k);
    tower(k);
    banner(k);
    flags(k, 3.9, 3.35);
  });
}

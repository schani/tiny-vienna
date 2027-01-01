import { roofCross, orb } from './finials';
import type { Kit, Opening, V2, V3 } from './churchKit';
import { archFrieze, band, cornice, dormer, lean, ngon } from './churchKit';

const WHITE = '#efede6';
const SHADE = '#dedbd2';
const CREAM = '#ece6d4';
const STONE = 'block:#b8a88b';
const PLASTER = '#e9dfb8';
const TILE = 'tile:#634e41';
const TILE_NEW = 'tile:#b06a48';
const RIDGE = '#a65a3e';
const LEAD = '#6d7677';
const SPIRE = 'sheet:#5a544e';
const GLASS = 'glass:#4a504e';
const GRILLE = '#5c5f5c';
const GOLD = 'gilt:#e0b040';

/** height of the portico roof the Fall of the Angels stands on */
const DECK = 5;
const [EAVES, TOP] = [19.1, 31.2];

function west(k: Kit) {
  const Z = 33.4;
  // wings; the tower rises over the right one
  for (const [x0, x1, c] of [[-11.2, -6.3, -8.7], [6.3, 13.7, 9.6]]) {
    const low: Opening = { x: c, y: 2.3, w: c > 0 ? 2.1 : 1.8, h: 3.8, top: 'seg', fill: GLASS, bars: [6, 9], bar: GRILLE };
    const round: Opening = { x: c, y: 14.1, w: c > 0 ? 2.2 : 1.9, h: c > 0 ? 2.2 : 1.9, top: 'oval', fill: GLASS, bars: [4, 4], bar: GRILLE };
    const z = 32.6;
    k.wall(WHITE, x0, x1, 0.2, 19.7, z, [low, round]);
    k.surround(WHITE, low, 0.3, z, z + 0.14, true);
    k.surround(WHITE, round, 0.28, z, z + 0.14);
    k.box(SHADE, x0, x1, 0.2, 1, z, z + 0.16);
    k.box(WHITE, x0, x1, 7.3, 7.6, z, z + 0.2);
    k.mould(WHITE, [[x0, z], [x1, z]], cornice(0.5, 17.4, 18.1));
    k.mould(LEAD, [[x0, z], [x1, z]], [[0.1, 19.6], [0.3, 19.65], [0.3, 19.85], [-1.4, 19.95]]);
    k.box(WHITE, x0, x1, 0.2, 19.6, z - 1.4, z - 0.6);
  }
  k.box('#4b4a44', 11.7, 12.9, 3, 4.3, 32.6, 32.72);
  k.arc('#5f5d54', 12.3, 3.65, 0.36, 0.5, 32.7, 32.78, 0, 2 * Math.PI, 14);

  // middle: channelled ground floor, giant order, arched window
  const block: V2[] = [[-6.3, 32.6], [-6.3, Z], [6.3, Z], [6.3, 32.6]];
  k.edges([block[0], block[1]], false, (l) => k.wall(WHITE, -l / 2, l / 2, 0.2, 19, 0));
  k.edges([block[2], block[3]], false, (l) => k.wall(WHITE, -l / 2, l / 2, 0.2, 19, 0));
  k.at(0, 0, Z, 0, () => {
    const door: Opening = { x: 0, y: 0.5, w: 2.3, h: 3.3, top: 'round', fill: '#33291f', deep: 0.9 };
    k.wall(WHITE, -6.3, 6.3, 0.2, 7.5, 0, [door]);
    k.surround(SHADE, door, 0.3, 0, 0.16, true);
    k.box('#4a3b2c', -0.05, 0.05, 0.5, 2.6, -0.9, -0.82);
    k.box('#4a3b2c', -1.15, 1.15, 2.6, 2.8, -0.9, -0.8);
    for (let y = 1.4; y < 7.2; y += 0.62) for (const s of [-1, 1]) k.box('#c9c6bd', s * 4.05 - 2.25, s * 4.05 + 2.25, y, y + 0.06, 0, 0.012);
    k.box(SHADE, -6.45, 6.45, 0.2, 1, 0, 0.18);
    k.box(WHITE, -6.5, 6.5, 7.25, 7.6, 0, 0.26);
    const recess: Opening = { x: 0, y: 7.9, w: 4.4, h: 8.4, top: 'round', fill: null, deep: 0.55 };
    const light: Opening = { x: 0, y: 7.9, w: 2.9, h: 7.6, top: 'round', fill: GLASS, bars: [7, 14], bar: GRILLE, deep: 0.35 };
    k.wall(WHITE, -6.3, 6.3, 7.5, 19, 0, [recess]);
    k.wall(WHITE, -2.25, 2.25, 7.8, 16.4, -0.55, [light]);
    k.box(SHADE, -1.6, 1.6, 7.6, 7.9, -0.6, 0.1);
    for (let i = 0; i < 9; i++) k.box('#3c4040', -1.4 + i * 0.35 - 0.025, -1.4 + i * 0.35 + 0.025, 7.9, 10.4 + 0.12 * (i % 2), -0.55, -0.5);
    for (const s of [-1, 1]) {
      k.box(WHITE, s * 1.85 - 0.45, s * 1.85 + 0.45, 13.9, 14.3, -0.6, 0.14);
      k.box(WHITE, s * 2.5 - 0.35, s * 2.5 + 0.35, 13.9, 14.3, 0, 0.16);
      k.box(WHITE, s * 4.32 - 0.4, s * 4.32 + 0.4, 13.9, 14.25, 0, 0.12);
      for (const x of [3.35, 5.3]) {
        k.box(WHITE, s * x - 0.78, s * x + 0.78, 7.6, 8, 0, 0.42);
        k.pilaster(WHITE, s * x, 8, 17.3, 1.22, 0, 0.3, 'ionic', WHITE);
      }
    }
  });
  k.mould(WHITE, block, [[0.24, 17.3], [0.24, 17.65], [0.3, 17.65], [0.3, 18], [0.36, 18.05], [0.24, 18.15], [0.24, 18.6]]);
  k.mould(WHITE, block, cornice(1.05, 18.6, 19.9));
  k.mould(LEAD, block, [[1.07, 19.83], [1.07, 19.9], [-0.6, 20.15]]);
  k.deck(LEAD, [[-6.3, Z], [6.3, Z], [6.3, 31], [-6.3, 31]], 20.05);
  for (let i = 0; i < 38; i++) k.box(WHITE, -6.5 + i * 0.35, -6.5 + i * 0.35 + 0.19, 18.85, 19.1, Z + 0.2, Z + 0.62);

  // clock gable between urns
  k.at(0, 0, 32.9, 0, () => {
    k.box(WHITE, -4.1, 4.1, 20, 20.9, -1.2, 0.12);
    k.box(WHITE, -3.95, 3.95, 20.9, 25.7, -1.1, 0);
    for (const s of [-1, 1]) {
      k.box(WHITE, s * 3.45 - 0.52, s * 3.45 + 0.52, 20.9, 25.6, 0, 0.16);
      k.box(SHADE, s * 3.45 - 0.3, s * 3.45 + 0.3, 21.3, 24.4, 0.16, 0.17);
      k.box(WHITE, s * 3.45 - 0.58, s * 3.45 + 0.58, 24.6, 24.75, 0, 0.24);
      for (let i = 0; i < 5; i++) k.box(WHITE, s * 3.45 - 0.44 + i * 0.2, s * 3.45 - 0.35 + i * 0.2, 24.85, 25.4, 0.16, 0.24);
      k.box(WHITE, s * 5.35 - 0.62, s * 5.35 + 0.62, 20, 21.05, -0.7, 0.45);
      k.box(WHITE, s * 5.35 - 0.7, s * 5.35 + 0.7, 21, 21.18, -0.78, 0.53);
      k.box(WHITE, s * 4.5 - 0.45, s * 4.5 + 0.45, 20, 20.7, -0.6, 0.1);
      k.lathe(WHITE, [[0.36, 21.18], [0.36, 21.35], [0.16, 21.5], [0.42, 21.85], [0.52, 22.4], [0.5, 22.8], [0.38, 23], [0.42, 23.1], [0.28, 23.15], [0.45, 23.35], [0.4, 23.5], [0, 23.6]], s * 5.35, -0.12, 12);
    }
    k.pediment(WHITE, WHITE, -4.45, 4.45, 25.6, 2.3, 0.1, 0.55, 0.3);
    for (const s of [-1, 1]) k.roof(LEAD, [[s * 4.5, 25.95, 0.5], [0, 27.95, 0.5], [0, 27.95, -1.4], [s * 4.5, 25.95, -1.4]]);
    k.at(0, 0, -1.15, Math.PI, () => k.slab(WHITE, [[-4, 25.6], [4, 25.6], [0, 27.8]], -0.2, 0));
    k.arc(WHITE, 0, 22.9, 1.05, 1.3, 0, 0.16, 0, 2 * Math.PI, 20);
    k.clock(0, 22.9, 0.04, 0.98, '#f3f0e6', '#26241f', '#45423a');
    k.arc('#26241f', 0, 22.9, 0.28, 0.42, 0.08, 0.11, 0, 2 * Math.PI, 36);
    k.box(WHITE, -0.4, 0.4, 27.8, 28.3, -0.6, 0.2);
    k.at(0, 28.2, -0.2, 0, () => roofCross(k, GOLD, GOLD, 2.7, 0.22, 'trefoil'));
  });
}

function portico(k: Kit) {
  const y = DECK;
  const plan: V2[] = [[-4.1, 33.4], [-4.1, 36.9], [-3.35, 36.9], [-3.35, 37.6], [3.35, 37.6], [3.35, 36.9], [4.1, 36.9], [4.1, 33.4]];
  const inner = plan.map(([x, z]): V2 => [x * 0.94, z - 0.25]);
  k.box('#aaa69d', -4.5, 4.5, 0.2, 0.36, 33.4, 38.2);
  k.box('#b5b1a7', -4.2, 4.2, 0.36, 0.52, 33.4, 37.8);
  for (const s of [-1, 1]) {
    for (const [x, z] of [[1.95, 37], [2.85, 37], [3.65, 36.25], [3.65, 34.9]]) k.column(WHITE, s * x, z, 0.52, y - 0.9, 0.29, 'tuscan', 12);
    k.pilaster(WHITE, s * 3.65, 0.5, y - 0.9, 0.6, 33.4, 0.2);
  }
  // The architrave returns over all eight capitals. A deck faces up
  // and left the capitals two centimetres below the ceiling. Carry the
  // plaster down to their abaci, with a shallow stepped inner reveal.
  // www.michaelerkirche.at/geschichte/restaurierungen/portal-kirche/
  const bottom = y - .90;
  const soffit = (a: number, b: number, start: number, end: number) =>
    k.quad(SHADE, [a,bottom,start], [b,bottom,start], [b,bottom,end], [a,bottom,end]);
  soffit(inner[0][0], inner[7][0], inner[0][1], inner[1][1]);
  soffit(inner[2][0], inner[5][0], inner[2][1], inner[3][1]);
  k.mould(WHITE, [[-2.94,33.52],[-2.94,36.39],[2.94,36.39],[2.94,33.52]],
    [[0,bottom+.01],[.032,bottom-.04],[.068,bottom-.04],[.098,bottom-.09],
     [.16,bottom-.09],[.17,bottom+.01]],true);
  k.mould(WHITE, inner, [[0, y - 0.9], [0, y - 0.74], [0.05, y - 0.74], [0.05, y - 0.68], [0, y - 0.68], [0, y - 0.34]]);
  // triglyphs with emblems between them
  k.edges(inner, false, (l) => {
    const n = Math.max(1, Math.round(l / 0.75));
    for (let i = 0; i <= n; i++) {
      const x = (i / n - 0.5) * (l - 0.24);
      for (const d of [-0.08, 0, 0.08]) k.box(WHITE, x + d - 0.03, x + d + 0.03, y - 0.67, y - 0.36, 0, 0.05);
      if (i < n && l > 1) k.arc(SHADE, x + (l - 0.24) / n / 2, y - 0.52, 0.04, 0.13, 0, 0.05, 0, 2 * Math.PI, 8);
    }
  });
  k.mould(WHITE, inner, cornice(0.42, y - 0.34, y - 0.07));
  k.deck(LEAD, plan, y);
  k.pediment(WHITE, WHITE, -3.6, 3.6, y - 0.1, 1.3, 37.2, 37.75, 0.18);
  for (const s of [-1, 1]) k.roof('sheet:#6d7677', [[s * 3.75, y - 0.02, 37.75], [0, y + 1.25, 37.75], [0, y + 1.25, 33.4], [s * 3.75, y - 0.02, 33.4]]);
}

function tower(k: Kit) {
  k.at(9.15, 0, 28.75, 0, () => {
    const stage = (r: number, y0: number, y1: number, o: (i: number) => Opening | null, shaft = 0) => {
      const w = r * Math.tan(Math.PI / 8);
      k.ring(8, r, (i) => {
        const hole = o(i);
        k.wall(CREAM, -w, w, y0, y1, 0, hole ? [hole] : []);
        if (hole && hole.w > 0.8) {
          k.surround(CREAM, hole, 0.1, 0, 0.07, true);
          k.slab(CREAM, [[hole.x - hole.w / 2 - 0.12, hole.y - 0.12], [hole.x + hole.w / 2 + 0.12, hole.y - 0.12], [hole.x + hole.w / 2 + 0.12, hole.y], [hole.x - hole.w / 2 - 0.12, hole.y]], 0, 0.16);
        }
        if (shaft) k.at(w, 0, 0, Math.PI / 8, () => k.box(CREAM, -shaft, shaft, y0, y1, -0.3, 0.05));
      });
    };
    const string = (r: number, y: number, o = 0.28) => k.mould('#b9b3a4', ngon(8, r), [[0, y - 0.18], [o, y - 0.02], [o, y + 0.06], [0, y + 0.34]], true);
    const frieze = (r: number, y: number, step: number) => k.ring(8, r, () => archFrieze(k, CREAM, r * 0.8, y, 0, step, true));
    // pointed niche with a small light under tracery
    const niche = (r: number, y: number, w: number, h: number, low: number, high: number, slats = false) => k.ring(8, r, () => {
      k.box(slats ? '#2b2724' : GLASS, -w * 0.32, w * 0.32, y + low, y + high, -0.42, -0.36);
      if (slats) for (let q = y + low + 0.2; q < y + high; q += 0.42) k.quad('#8a8478', [-w * 0.36, q, -0.16], [w * 0.36, q, -0.16], [w * 0.36, q + 0.24, -0.36], [-w * 0.36, q + 0.24, -0.36]);
      for (const s of [-1, 1]) k.arc(CREAM, s * w * 0.16, y + high, w * 0.1, w * 0.2, -0.42, -0.2, 0, Math.PI, 5);
      k.arc(CREAM, 0, y + high + w * 0.36, w * 0.1, w * 0.2, -0.42, -0.2, 0, 2 * Math.PI, 20);
    });
    stage(3.72, 19.8, 26.8, () => null, 0.16);
    frieze(3.72, 26.5, 0.92);
    string(3.72, 26.8);
    stage(3.68, 26.9, 33.2, () => ({ x: 0, y: 28, w: 1.35, h: 3.9, top: 'gothic', fill: CREAM, deep: 0.42 }), 0.16);
    niche(3.68, 28, 1.35, 3.9, 1.15, 2.6);
    frieze(3.68, 32.95, 0.92);
    string(3.68, 33.2);
    stage(3.64, 33.3, 39.4, () => ({ x: 0, y: 33.9, w: 1.45, h: 4.5, top: 'gothic', fill: CREAM, deep: 0.42 }), 0.16);
    niche(3.64, 33.9, 1.45, 4.5, 0.35, 3.15, true);
    // leaf panel under the parapet, leaves again in the hollow of its cornice
    k.ring(8, 3.64, () => {
      k.box(CREAM, -1.28, 1.28, 38.46, 38.52, 0, 0.08);
      k.box(CREAM, -1.28, 1.28, 38.94, 39.0, 0, 0.08);
      for (let i = 0; i < 9; i++) {
        const x = -1.14 + i * 0.285;
        if (i % 2) k.ball(CREAM, [x, 38.73, 0.03], [0.1, 0.13, 0.06], 8);
        else k.leaf(CREAM, x, 38.54, 0, 0.32, 0.36, 0.07);
      }
      for (let i = 0; i < 11; i++) k.leaf(CREAM, -1.5 + i * 0.3, 39.2, 0.27, 0.27, 0.36, 0.22);
    });
    // tracery parapet
    k.mould(CREAM, ngon(8, 3.64), [[0, 39.1], [0.2, 39.25], [0.45, 39.55], [0.5, 39.8], [0.36, 39.85], [0.36, 39.95]], true);
    k.ring(8, 4, () => {
      const w = 4 * Math.tan(Math.PI / 8);
      k.box('#cfc8b4', -w, w, 39.9, 41.2, -0.3, -0.04);
      // two rows of arches crossing each other
      const n = 3, d = (2 * w) / n;
      for (let i = 0; i <= n; i++) {
        const [l, r] = [i > 0 ? 1 : 0.5, i < n ? 0 : 0.5];
        k.arc(CREAM, -w + i * d, 40.02, d * 0.88, d, -0.04, 0.05, r * Math.PI, l * Math.PI, 12);
        k.arc(CREAM, -w + i * d, 41.08, d * 0.88, d, -0.04, 0.05, (2 - l) * Math.PI, (2 - r) * Math.PI, 12);
      }
      for (let i = 0; i < n; i++) k.arc(CREAM, -w + (i + 0.5) * d, 40.55, 0.1, 0.18, -0.04, 0.06, 0, 2 * Math.PI, 14);
      k.box(CREAM, -w, w, 41.1, 41.35, -0.34, 0.1);
      k.box(CREAM, w - 0.12, w + 0.12, 39.9, 41.35, -0.3, 0.1);
    });
    k.deck(LEAD, ngon(8, 3.8), 40);
    stage(3.12, 39.9, 45.2, () => ({ x: 0, y: 40.6, w: 1.05, h: 3.4, top: 'gothic', fill: '#d9d7cd', deep: 0.35 }), 0.12);
    k.ring(8, 3.12, () => {
      k.box(CREAM, -0.04, 0.04, 40.6, 43.2, -0.35, -0.22);
      k.arc(CREAM, 0, 43.3, 0.12, 0.22, -0.35, -0.22, 0, 2 * Math.PI, 20);
    });
    frieze(3.12, 44.95, 0.82);
    string(3.12, 45.2, 0.22);
    stage(3.12, 45.3, 50.6, (i) => (i % 2 ? { x: 0, y: 46.1, w: 0.62, h: 2.5, top: 'gothic', fill: '#d9d7cd', deep: 0.3 } : null), 0.12);
    k.ring(4, 3.12, () => {
      k.box('#f4f1e8', -1.18, 1.18, 45.95, 48.45, 0, 0.1);
      for (const [x0, x1, y0, y1] of [[-1.18, 1.18, 48.39, 48.45], [-1.18, 1.18, 45.95, 46.01], [-1.18, -1.12, 45.95, 48.45], [1.12, 1.18, 45.95, 48.45]]) k.box('#1f1e1c', x0, x1, y0, y1, 0.1, 0.115);
      k.arc('#1f1e1c', 0, 47.2, 0.36, 0.62, 0.1, 0.13, 0, 2 * Math.PI, 40);
      k.numerals('#1f1e1c', 0, 47.2, 0.115, 1.14);
      for (const [a, l] of [[2.35, 0.5], [-1.95, 0.72]]) {
        k.limb(GOLD, [0, 47.2, 0.17], [Math.sin(a) * l, 47.2 + Math.cos(a) * l, 0.17], 0.06, 0.04, 6);
        k.arc(GOLD, Math.sin(a) * l * 0.8, 47.2 + Math.cos(a) * l * 0.8, 0.05, 0.13, 0.15, 0.2, 0, 2 * Math.PI, 16);
      }
      k.ball(GOLD, [0, 47.2, 0.17], 0.09, 8);
      for (const s of [-1, 1]) k.box('#b5402f', s * 0.95 - 0.13, s * 0.95 + 0.13, 48.1, 48.35, 0.1, 0.12);
      for (const s of [-1, 1]) k.box('#f4f1e8', s * 0.95 - 0.13, s * 0.95 + 0.13, 48.19, 48.26, 0.12, 0.125);
    });
    frieze(3.12, 49.75, 0.82);
    k.mould(CREAM, ngon(8, 3.12), [[0, 49.7], [0.1, 49.8], [0.1, 50.2], [0.35, 50.5]], true);
    // spire with flared foot
    k.lathe('#4c4742', [[3.95, 50.3], [4, 50.42], [3.9, 50.5]], 0, 0, 8, [1, 1], Math.PI / 8);
    k.lathe(SPIRE, [[4.02, 50.45], [3.35, 51.6], [2.75, 53.2], [2.3, 55.2], [1.85, 58.4], [1.35, 62.4], [0.85, 67], [0.42, 71.6], [0.16, 75]], 0, 0, 8, [1, 1], Math.PI / 8);
    for (let i = 0; i < 8; i++) {
      const a = Math.PI / 8 + (i * Math.PI) / 4;
      const P: V2[] = [[4.02, 50.5], [3.35, 51.6], [2.75, 53.2], [2.3, 55.2], [1.85, 58.4], [1.35, 62.4], [0.85, 67], [0.42, 71.6], [0.16, 75]];
      for (let j = 0; j + 1 < P.length; j++) k.limb('#6b645c', [Math.sin(a) * P[j][0], P[j][1], Math.cos(a) * P[j][0]], [Math.sin(a) * P[j + 1][0], P[j + 1][1], Math.cos(a) * P[j + 1][0]], 0.07, 0.06, 4);
    }
    k.lathe('#57514b', [[0.2, 74.8], [0.3, 75], [0.14, 75.2]], 0, 0, 8);
    k.at(0, 75, 0, 0, () => roofCross(k, '#4a4138', GOLD, 2.9, 0.41, 'iron'));
  });
  // block under the tower, its roof running on into the house beside it
  k.box(WHITE, 6.2, 13.7, 0.2, 19.9, 22, 31.4);
  k.roof(TILE, [[6.2, 19.9, 32.2], [13.7, 19.9, 32.2], [13.7, 26, 26.3], [6.2, 26, 26.3]]);
  k.roof(TILE, [[6.2, 19.9, 21.6], [13.7, 19.9, 21.6], [13.7, 26, 26.3], [6.2, 26, 26.3]]);
  for (const x of [6.2, 13.7]) k.at(x, 0, 26.4, x > 9 ? Math.PI / 2 : -Math.PI / 2, () => k.sheet(WHITE, [[-4.8, 19.8], [4.8, 19.8], [0, 25.9]], [], 0));
}

const ridge = (k: Kit, ...p: V3[]) => p.slice(1).forEach((b, i) => k.ridge(RIDGE, p[i], b, 0.17));
const lancet = (k: Kit, x: number, y: number, w: number, h: number): Opening => {
  const o: Opening = { x, y, w, h, top: 'gothic', fill: GLASS, bars: [3, 8], bar: '#9a8f7a', deep: 0.6 };
  k.surround('#a9997c', o, 0.22, 0, 0.1);
  return o;
};
function buttress(k: Kit, x: number, y1: number, d: number, w = 1) {
  k.box(STONE, x - w / 2, x + w / 2, 0.2, y1 - 3.2, 0, d);
  k.box(STONE, x - w / 2, x + w / 2, y1 - 3.2, y1, 0, d * 0.6);
  k.quad('#97886e', [x - w / 2, y1 - 3.3, d + 0.08], [x + w / 2, y1 - 3.3, d + 0.08], [x + w / 2, y1 - 2.4, d * 0.6], [x - w / 2, y1 - 2.4, d * 0.6]);
  k.pediment('#a9997c', STONE, x - w / 2 - 0.12, x + w / 2 + 0.12, y1 - 0.1, 0.8, d * 0.6, d * 0.6 + 0.12, 0.12);
  k.quad('#97886e', [x - w / 2, y1, d * 0.6], [x + w / 2, y1, d * 0.6], [x + w / 2, y1 + 0.9, 0], [x - w / 2, y1 + 0.9, 0]);
}

function body(k: Kit) {
  const eave = (path: V2[]) => {
    k.mould('#a9997c', path, [[0, EAVES - 0.45], [0.3, EAVES - 0.25], [0.3, EAVES - 0.1]]);
    k.mould('#7f8c8e', path, [[0.3, EAVES - 0.1], [0.55, EAVES - 0.1], [0.55, EAVES + 0.06], [0.3, EAVES + 0.06]]);
  };
  // nave
  for (const s of [-1, 1]) k.at(s * 6.3, 0, 0, (s * Math.PI) / 2, () => {
    const u = (z: number) => -s * z;
    const [a, b] = [u(4.4), u(32)].sort((p, q) => p - q);
    const holes: Opening[] = s < 0 ? [8, 15, 22, 28].map((z) => ({ x: u(z), y: 14, w: 3.4, h: 3, top: 'round', fill: GLASS, bars: [4, 3], bar: GRILLE, deep: 0.5 })) : [];
    k.wall(STONE, a, b, 0.2, EAVES, 0, holes);
    holes.forEach((o) => k.surround('#a9997c', o, 0.25, 0, 0.1));
    if (s < 0) for (const z of [11.5, 18.5, 25]) buttress(k, u(z), 17.6, 1.1);
    // choir beyond the chapels
    const [c, d] = [u(-30.2), u(-8)].sort((p, q) => p - q);
    k.wall(STONE, c, d, 0.2, EAVES, 0, [lancet(k, u(-26), 8.4, 2, 8.6)]);
    buttress(k, u(-29.4), 17, 1.2);
  });
  const apse: V2[] = [[6.3, -30.2], [3, -33.6], [-3, -33.6], [-6.3, -30.2]];
  k.edges(apse, false, (l, i) => {
    k.wall(STONE, -l / 2, l / 2, 0.2, EAVES, 0, [lancet(k, 0, 8.4, i === 1 ? 2.2 : 1.8, 8.6)]);
    if (i) buttress(k, -l / 2, 17, 1.2);
  });
  eave([[6.3, -8.2], ...apse, [-6.3, -8.2]]);
  eave([[-6.3, 4.4], [-6.3, 32]]);
  eave([[6.3, 22], [6.3, 4.4]]);
  const E = 6.75;
  for (const s of [-1, 1]) {
    k.roof(TILE, [[s * E, EAVES - 0.2, 32.3], [s * 2.45, 26.7, 32.3], [0, TOP, 25], [0, TOP, -28.8], [s * E, EAVES - 0.2, -30.4]]);
    k.roof(TILE, [[s * E, EAVES - 0.2, -30.4], [0, TOP, -28.8], [s * 3.2, EAVES - 0.2, -34]]);
    ridge(k, [s * E, EAVES, -30.4], [0, TOP, -28.8], [s * 3.2, EAVES, -34]);
    ridge(k, [s * 2.45, 26.7, 32.3], [0, TOP, 25]);
  }
  k.roof(TILE, [[-3.2, EAVES - 0.2, -34], [3.2, EAVES - 0.2, -34], [0, TOP, -28.8]]);
  k.roof(TILE, [[-2.45, 26.7, 32.3], [2.45, 26.7, 32.3], [0, TOP, 25]]);
  k.sheet(WHITE, [[-E, EAVES], [E, EAVES], [2.45, 26.7], [-2.45, 26.7]], [], 32.3);
  ridge(k, [0, TOP, 25], [0, TOP, -28.8]);
  k.limb('#5f8576', [0, TOP, -28.8], [0, TOP + 2, -28.8], 0.08, 0.05, 5);
  k.at(0, 0, -28.8, 0, () => k.crown((close) => orb(k, GOLD, TOP + 1.2, 0.2, close)));

  // transept: gabled to the north, hipped to the south
  const [Z0, Z1, M] = [-8.2, 4.4, -1.9];
  k.at(-16.6, 0, M, -Math.PI / 2, () => {
    const o = lancet(k, 0, 9, 2.6, 8.4);
    k.wall(STONE, -6.3, 6.3, 0.2, TOP, 0, [o], [[-6.3, 0.2], [6.3, 0.2], [6.3, EAVES], [0, TOP - 0.1], [-6.3, EAVES]]);
    for (const x of [-5.6, 5.6]) buttress(k, x, 17.6, 1.1);
    for (const s of [-1, 1]) k.slab('#a9997c', [[0, TOP - 0.1], [s * 6.7, EAVES - 0.4], [s * 6.7, EAVES], [0, TOP + 0.3]], -0.5, 0.15);
  });
  k.at(17.4, 0, M, Math.PI / 2, () => {
    const o: Opening = { x: -0.6, y: 9, w: 3, h: 7.2, top: 'round', fill: GLASS, bars: [4, 7], bar: GRILLE, deep: 0.9 };
    k.wall('#e6e0d0', -6.3, 6.3, 0.2, EAVES, 0, [o]);
    archFrieze(k, '#c9bda2', 12.6, EAVES - 0.4, 0, 0.75);
    for (const x of [-5.7, 5.7]) buttress(k, x, 17.2, 0.9);
  });
  for (const [z, f] of [[Z0, -1], [Z1, 1]]) for (const [x0, x1] of [[-16.6, -6.3], [6.3, 17.4]])
    k.at((x0 + x1) / 2, 0, z, f > 0 ? 0 : Math.PI, () => {
      const l = x1 - x0;
      const side = lancet(k, 0, 13.6, 1.7, 3.8);
      k.wall(STONE, -l / 2, l / 2, 0.2, EAVES, 0, x0 < 0 && f > 0 ? [side] : []);
      archFrieze(k, '#a9997c', l, EAVES - 0.4, 0, 0.75);
    });
  eave([[6.3, Z1], [17.4, Z1], [17.4, Z0], [6.3, Z0]]);
  eave([[-6.3, Z0], [-16.6, Z0]]);
  eave([[-16.6, Z1], [-6.3, Z1]]);
  const y = EAVES - 0.2;
  k.roof(TILE, [[-16.8, y, Z1 + 0.45], [17.9, y, Z1 + 0.45], [13.8, TOP, M], [-16.8, TOP, M]]);
  k.roof(TILE_NEW, [[-16.8, y, Z0 - 0.45], [0, y, Z0 - 0.45], [0, TOP, M], [-16.8, TOP, M]]);
  k.roof(TILE, [[0, y, Z0 - 0.45], [17.9, y, Z0 - 0.45], [13.8, TOP, M], [0, TOP, M]]);
  k.roof(TILE, [[17.9, y, Z1 + 0.45], [17.9, y, Z0 - 0.45], [13.8, TOP, M]]);
  ridge(k, [-16.8, TOP, M], [13.8, TOP, M], [17.9, EAVES, Z1 + 0.45]);
  ridge(k, [13.8, TOP, M], [17.9, EAVES, Z0 - 0.45]);

  // small white dormers
  const up = (h: number) => ((TOP - h) / (TOP - EAVES)) * 6.75;
  for (const s of [-1, 1]) for (const [z, h] of [[-26, 21.5], [-19, 24.5], [-13, 21.5], [10, 21.5], [18, 24.5], [24, 21.5]]) k.at(s * up(h), h, z, (s * Math.PI) / 2, () => dormer(k, WHITE, TILE, 0.8, 0.9, 1.1));
  for (const f of [-1, 1]) for (const [x, h] of [[-12, 22], [11, 22]]) k.at(x, h, M + f * up(h), f > 0 ? 0 : Math.PI, () => dormer(k, WHITE, TILE, 0.8, 0.9, 1.1));
  k.at(16.7, 21.4, M, Math.PI / 2, () => dormer(k, WHITE, TILE, 0.8, 0.9, 1.1));
}

function aisles(k: Kit) {
  // north aisle on the court behind the Kohlmarkt: tiles by the front, sheet beside the transept, a domed octagon between them;
  // plans run with the outside on their right
  const h = (x: number) => 15.1 + x * 0.33;
  lean(k, PLASTER, TILE_NEW, [[-6.3, 6.9, h(-6.3)], [-11.6, 19.7, h(-11.6)], [-11.6, 28.6, h(-11.6)], [-6.3, 30.6, h(-6.3)]], [0, 3]);
  lean(k, PLASTER, 'sheet:#b9bab2', [[-6.3, 3.4, h(-6.3)], [-18.2, 3.4, h(-18.2)], [-17.8, 14.4, h(-17.8)], [-11.6, 19.7, h(-11.6)], [-6.3, 6.9, h(-6.3)]], [0, 2, 3, 4]);
  lean(k, PLASTER, 'sheet:#80827c', [[-11.6, 20.2, 8.9], [-17.7, 21.6, 8.9], [-19.4, 26.2, 8.7], [-11.6, 29, 8.9]], [0, 3]);
  k.at(-14.9, 0, 17.3, 0, () => {
    k.mould(PLASTER, ngon(8, 2.85), [[0, 0.2], [0, 9.6]], true);
    k.mould('#7f8c8e', ngon(8, 2.85), [[0, 9.5], [0.3, 9.6], [0.3, 9.75]], true);
    k.lathe('sheet:#8b8f8b', [[3.4, 9.7], [0.8, 10.9]], 0, 0, 8, [1, 1], Math.PI / 8);
    k.lathe('#7fae98', [[0.85, 10.8], [0.8, 11.2], [0.6, 11.6], [0.3, 11.85], [0, 11.95]], 0, 0, 10);
  });

  // south aisle of rubble stone; the Mount of Olives stands in its western bay
  const [a, b, W] = [4.4, 19.45, 19.3];
  k.roof(TILE, [[6.3, 19, a], [15, 14, a], [15, 14, b], [6.3, 19, b]]);
  k.roof(TILE_NEW, [[15, 14, a], [W + 0.4, 10.2, a], [W + 0.4, 10.2, b], [15, 14, b]]);
  k.at(0, 0, a, Math.PI, () => k.sheet(PLASTER, [[-W, 0.2], [-6.3, 0.2], [-6.3, 19], [-15, 14], [-W, 10.5]], [], 0));
  k.at(0, 0, b, 0, () => k.sheet(PLASTER, [[6.3, 0.2], [W, 0.2], [W, 10.5], [15, 14], [6.3, 19]], [], 0));
  k.at(W, 0, 0, Math.PI / 2, () => {
    const bay: Opening = { x: -17.45, y: 0.2, w: 4, h: 5.1, fill: PLASTER, deep: 1.3 };
    const light: Opening = { x: -17.45, y: 5.8, w: 3, h: 1.9, top: 'round', fill: GLASS, bars: [8, 4], bar: GRILLE, deep: 0.35 };
    k.wall(STONE, -b, -a, 0.2, 10.5, 0, [bay, light]);
    for (const [x, r] of [[-17.45, 1.65], [-12.2, 1.6], [-7.2, 1.6]]) k.arc('#a9997c', x, x < -15 ? 6.2 : 6.5, r, r + 0.35, 0, 0.05, 0, Math.PI, 12);
    // pent roof with its gutter over the niche
    k.quad(LEAD, [-b, 5.3, 0.55], [-15.45, 5.3, 0.55], [-15.45, 5.75, 0], [-b, 5.75, 0]);
    k.box('#7f8c8e', -b, -15.45, 5.18, 5.32, 0.4, 0.58);
    buttress(k, -14.9, 8.9, 1.1, 0.9);
    k.box(STONE, -10.1, -9.3, 6, 7.4, 0, 0.5);
    k.quad('#97886e', [-10.2, 7.4, 0.7], [-9.2, 7.4, 0.7], [-9.2, 8.1, 0], [-10.2, 8.1, 0]);
    k.mould('#a9997c', [[-b, 0], [-a, 0]], [[0, 9.85], [0.3, 10.05], [0.3, 10.2]]);
    k.box('#7f8c8e', -b, -a, 10.15, 10.3, 0.25, 0.48);
  });
  // single-storey shop in front of the other bays
  k.edges([[W, 15.4], [22.7, 15.4], [23.5, 14.4], [23.3, 4.4], [W, 4.4]], false, (l, i) => {
    const holes: Opening[] = i === 0 ? [{ x: 0.6, y: 3.3, w: 0.7, h: 1.1, fill: '#2d302f', bars: [4, 6], bar: GRILLE, deep: 0.2 }]
      : i === 2 ? [{ x: -4, y: 0.3, w: 1.2, h: 2.7, fill: '#23282b', deep: 0.3 }, { x: -0.7, y: 0.5, w: 3.2, h: 2.5, bars: [2, 1], bar: '#23282b', deep: 0.3 }, { x: 3.2, y: 0.3, w: 1.2, h: 2.5, fill: '#23282b', deep: 0.3 }] : [];
    k.wall('#e6dcae', -l / 2, l / 2, 0.2, 6, 0, holes);
    if (i === 2) k.box('#d9cfa0', -l / 2, l / 2, 4.55, 4.65, 0, 0.05);
  });
  const shop: V2[] = [[W, 15.4], [22.7, 15.4], [23.5, 14.4], [23.3, 4.4]];
  k.mould('#6d7677', shop, [[0, 5.9], [0.25, 5.95], [0.25, 6.12]]);
  k.deck('sheet:#6d7677', [...shop, [W, 4.4]], 6.1);
  // chapels beside the choir, with polygonal ends
  lean(k, STONE, TILE, [[6.3, -8, 20], [14.4, -7.8, 12.8], [14.4, -17.9, 12.8], [12, -20.3, 12.9], [6.3, -20.3, 12.9], [6.3, -13.5, 20]], [0, 4, 5], (l, i, y) => {
    if (i === 1) for (const x of [-2.6, 2.6]) k.slab(GLASS, [[x - 0.7, 5], [x + 0.7, 5], [x + 0.7, 9.6], [x, 10.8], [x - 0.7, 9.6]], -0.1, 0.03);
    k.box('#7f8c8e', -l / 2, l / 2, y - 0.15, y, 0, 0.4);
  });
  lean(k, STONE, TILE, [[-6.3, -12.9, 20], [-6.3, -22, 12.4], [-11.4, -21.9, 12.5], [-13.1, -20.2, 12.4], [-14.7, -16.6, 12.5], [-14.5, -8.1, 12.6], [-6.3, -8, 20]], [0, 5, 6], (l, i, y) => {
    if (i === 4) for (const x of [-2, 2]) k.slab(GLASS, [[x - 0.7, 5], [x + 0.7, 5], [x + 0.7, 9.6], [x, 10.8], [x - 0.7, 9.6]], -0.1, 0.03);
    k.box('#7f8c8e', -l / 2, l / 2, y - 0.15, y, 0, 0.4);
  });
}

/** Michaelerkirche; origin at the crossing, +z to the Michaelerplatz front. */
export function buildMichaelerkirche(k: Kit) {
  body(k);
  aisles(k);
  west(k);
  portico(k);
  tower(k);
}

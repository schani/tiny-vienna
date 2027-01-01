import * as THREE from 'three';
import { air } from '../../render/breeze';
import { G, mark } from '../../render/shading';
import type { CityData } from '../../types';
import { contextId } from '../context';
import { isOpen } from '../corrections';
import { ORIGIN, TURN } from '../heroes/neueBurgSite';
import { buildingBase, groundHeight } from '../terrain';

type V3 = [number, number, number];

const UP = new THREE.Vector3(0, 1, 0);
const COLS = 20;
const ROWS = 6;
/** sides of a pole */
const ROUND = 10;
/** below this zoom a flag is less than 20 pixels wide */
const COARSE = 3;

// =============================================================================
// CLOTH
// =============================================================================

/** texels of one design in the atlas; designs are drawn 300 wide and 200 high, hoist at the left */
const CELL_W = 340, CELL_H = 228, EDGE = 3;
const GRID = 6;

type Ctx = CanvasRenderingContext2D;
type Paint = (g: Ctx) => void;

const RED = '#c4222f', WHITE = '#f4f1ea', BLUE = '#26428f', NAVY = '#1d2c5e', GOLD = '#efc23a', GREEN = '#2c7a4b', BLACK = '#1c1c1c';

const box = (g: Ctx, c: string, x: number, y: number, w: number, h: number) => {
  g.fillStyle = c;
  g.fillRect(x, y, w, h);
};
const plain = (c: string): Paint => (g) => box(g, c, 0, 0, 300, 200);
const bars = (...c: string[]): Paint => (g) => c.forEach((k, i) => box(g, k, 0, (i * 200) / c.length, 300, 200 - (i * 200) / c.length));
const pales = (...c: string[]): Paint => (g) => c.forEach((k, i) => box(g, k, (i * 300) / c.length, 0, 300 - (i * 300) / c.length, 200));
const shape = (g: Ctx, c: string, d: string) => {
  g.fillStyle = c;
  g.fill(new Path2D(d));
};
const line = (g: Ctx, c: string, width: number, d: string) => {
  g.strokeStyle = c;
  g.lineWidth = width;
  g.stroke(new Path2D(d));
};
const disc = (g: Ctx, c: string, x: number, y: number, r: number) => {
  g.fillStyle = c;
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.fill();
};
const star = (g: Ctx, c: string, x: number, y: number, r: number, turn = 0) => {
  g.fillStyle = c;
  g.beginPath();
  for (let k = 0; k < 10; k++) {
    const a = turn + (k * Math.PI) / 5, q = k % 2 ? r * 0.382 : r;
    g.lineTo(x + Math.sin(a) * q, y - Math.cos(a) * q);
  }
  g.fill();
};
/** Nordic cross: widths of the arms in units of the hoist */
const cross = (field: string, arm: string, x: number, wide: number, inner?: string, thin = 0): Paint => (g) => {
  plain(field)(g);
  for (const [c, w] of [[arm, wide], [inner, thin]] as const) {
    if (!c) continue;
    box(g, c, x - w / 2, 0, w, 200);
    box(g, c, 0, 100 - w / 2, 300, w);
  }
};
const shield = (x: number, y: number, w: number, h: number) =>
  `M${x} ${y}h${w}v${h * 0.55}c0 ${h * 0.28} ${-w * 0.3} ${h * 0.4} ${-w / 2} ${h * 0.45}c${-w * 0.2} ${-h * 0.05} ${-w / 2} ${-h * 0.17} ${-w / 2} ${-h * 0.45}z`;
/** draws only within a path */
const within = (g: Ctx, d: string, draw: () => void) => {
  g.save();
  g.clip(new Path2D(d));
  draw();
  g.restore();
};

const MAPLE = 'M150 38l-10 19c-1 2-3 2-5 1l-8-4 6 30c1 5-3 5-5 3l-13-15-2 8c0 1-2 2-3 2l-17-4 5 16c1 3 2 4-1 5l-6 3 28 23c1 1 2 3 1 4l-3 9 29-4c2 0 3 1 3 3l-2 31h6l-2-31c0-2 1-3 3-3l29 4-3-9c-1-1 0-3 1-4l28-23-6-3c-3-1-2-2-1-5l5-16-17 4c-1 0-3-1-3-2l-2-8-13 15c-2 2-6 2-5-3l6-30-8 4c-2 1-4 1-5-1z';

const DESIGNS = {
  pole: plain('#d6d6d2'),
  AT: bars(RED, WHITE, RED),
  EU: (g) => {
    plain('#1f3f99')(g);
    for (let k = 0; k < 12; k++) star(g, GOLD, 150 + Math.sin((k * Math.PI) / 6) * 66.7, 100 - Math.cos((k * Math.PI) / 6) * 66.7, 11.1);
  },
  DE: bars(BLACK, RED, GOLD),
  UK: (g) => {
    plain(NAVY)(g);
    line(g, WHITE, 40, 'M0 0L300 200M0 200L300 0');
    // the red arms lie to one side of the white ones, turning about the centre
    for (const [x, y, side] of [[0, 0, 1], [300, 200, 1], [300, 0, 1], [0, 200, 1]]) {
      const [dx, dy] = [150 - x, 100 - y], l = Math.hypot(dx, dy);
      const [nx, ny] = [(-dy / l) * 13.3 * side, (dx / l) * 13.3 * side];
      shape(g, RED, `M${x} ${y}L150 100l${nx} ${ny}L${x + nx} ${y + ny}z`);
    }
    box(g, WHITE, 116.7, 0, 66.6, 200);
    box(g, WHITE, 0, 66.7, 300, 66.6);
    box(g, RED, 130, 0, 40, 200);
    box(g, RED, 0, 80, 300, 40);
  },
  US: (g) => {
    for (let k = 0; k < 13; k++) box(g, k % 2 ? WHITE : RED, 0, (k * 200) / 13, 300, 200 / 13 + 1);
    box(g, NAVY, 0, 0, 120, (200 * 7) / 13);
    for (let row = 0; row < 9; row++) for (let k = 0; k < (row % 2 ? 5 : 6); k++) star(g, WHITE, 10 + k * 20 + (row % 2) * 10, 10.8 + row * 10.8, 6);
  },
  JP: (g) => {
    plain(WHITE)(g);
    disc(g, '#bc1f35', 150, 100, 60);
  },
  white: plain(WHITE),
  crimson: plain('#8a1f2c'),
  shopRed: plain('#8a1a22'),
  // A. E. Köchert, Neuer Markt: reads from the free end towards the pole
  shopNavy: (g) => {
    plain('#1b2550')(g);
    g.save();
    g.scale(-1, 1);
    g.fillStyle = '#c3bfb6';
    g.font = '25px Georgia, "Times New Roman", serif';
    g.textBaseline = 'middle';
    g.fillText('A.E.KÖCHERT', -196, 90, 128);
    g.restore();
    line(g, '#c3bfb6', 3, 'M218 90h8M242 82l16 8-16 8zM226 90h16');
    for (const y of [75, 90, 105]) {
      g.beginPath();
      g.arc(214, y, 7, 0, 7);
      g.stroke();
    }
  },
  BE: pales(BLACK, GOLD, RED),
  BG: bars(WHITE, GREEN, RED),
  CA: (g) => {
    pales(RED, WHITE, WHITE, RED)(g);
    shape(g, RED, MAPLE);
  },
  CH: (g) => {
    plain('#d5232c')(g);
    box(g, WHITE, 130, 40, 40, 120);
    box(g, WHITE, 90, 80, 120, 40);
  },
  CZ: (g) => {
    bars(WHITE, RED)(g);
    shape(g, BLUE, 'M0 0L150 100L0 200z');
  },
  DK: cross(RED, WHITE, 100, 28.6),
  EE: bars('#3b78c2', BLACK, WHITE),
  ES: (g) => {
    bars(RED, GOLD, GOLD, RED)(g);
    for (const x of [66, 125]) {
      box(g, '#e8e4d8', x, 88, 8, 42);
      box(g, '#c79a2b', x - 2, 84, 12, 5);
      box(g, '#c79a2b', x - 2, 129, 12, 5);
      line(g, RED, 4, `M${x - 3} 116l14-8`);
    }
    const arms = shield(80, 84, 40, 50);
    within(g, arms, () => {
      box(g, RED, 80, 84, 20, 24);
      box(g, WHITE, 100, 84, 20, 24);
      box(g, GOLD, 80, 108, 20, 30);
      box(g, RED, 100, 108, 20, 30);
      shape(g, '#d9ae35', 'M84 104v-12h3v3h2v-5h3v5h2v-3h3v12z');
      shape(g, '#8c3a78', 'M105 104l1-6-3-3 5-4 6 2 2 5-2 6h-3l-1-3-2 3z');
      for (const x of [83, 88, 93, 98]) box(g, RED, x, 108, 2.4, 30);
      line(g, '#d9ae35', 1.6, 'M100 108l20 26M120 108l-20 26M110 108v26M100 120h20');
      disc(g, BLUE, 100, 108, 4.5);
    });
    line(g, '#a67c1f', 1.6, arms);
    shape(g, '#c79a2b', 'M84 82l-3-12 6 4 4-8 4 6 5-9 5 9 4-6 4 8 6-4-3 12z');
    shape(g, RED, 'M87 80l1-6 6-3h12l6 3 1 6z');
  },
  FI: cross(WHITE, '#21447f', 100, 54),
  FR: pales(BLUE, WHITE, RED),
  GR: (g) => {
    const sky = '#2f6db5';
    for (let k = 0; k < 9; k++) box(g, k % 2 ? WHITE : sky, 0, (k * 200) / 9, 300, 200 / 9 + 1);
    box(g, sky, 0, 0, 111, 111);
    box(g, WHITE, 44.4, 0, 22.2, 111);
    box(g, WHITE, 0, 44.4, 111, 22.2);
  },
  HR: (g) => {
    bars(RED, WHITE, BLUE)(g);
    const arms = shield(122, 62, 56, 78);
    within(g, arms, () => {
      box(g, WHITE, 120, 60, 60, 90);
      for (let j = 0; j < 7; j++) for (let i = 0; i < 5; i++) if ((i + j) % 2 === 0) box(g, '#d3202c', 122 + i * 11.2, 62 + j * 11.2, 11.2, 11.2);
    });
    line(g, '#d3202c', 2, arms);
    ['#6fa9d8', NAVY, '#6fa9d8', NAVY, '#6fa9d8'].forEach((c, i) => {
      const x = 121 + i * 11.6, y = 60 - 5 * Math.sin(((i + 0.5) / 5) * Math.PI);
      shape(g, c, `M${x} ${y}l-1-14 3 3 3.8-6 3.8 6 3-3-1 14z`);
      disc(g, GOLD, x + 5.8, y - 6, 2.2);
    });
  },
  HU: bars(RED, WHITE, GREEN),
  IE: pales(GREEN, WHITE, '#e2843a'),
  IT: pales(GREEN, WHITE, RED),
  LT: bars(GOLD, GREEN, RED),
  LU: bars(RED, WHITE, '#4f9bd2'),
  LV: bars('#8a2632', '#8a2632', WHITE, '#8a2632', '#8a2632'),
  NL: bars('#ad2230', WHITE, '#264a8c'),
  NO: cross(RED, WHITE, 100, 50, NAVY, 25),
  PL: bars(WHITE, '#cf2340'),
  PT: (g) => {
    pales(GREEN, GREEN, RED, RED, RED)(g);
    // armillary sphere behind the shield
    g.strokeStyle = GOLD;
    g.lineWidth = 5;
    for (const [rx, ry, turn] of [[48, 48, 0], [48, 15, 0], [48, 17, -0.45], [15, 48, 0], [48, 32, 0.9]]) {
      g.beginPath();
      g.ellipse(120, 100, rx, ry, turn, 0, 7);
      g.stroke();
    }
    shape(g, WHITE, shield(95, 70, 50, 62));
    shape(g, RED, shield(97, 72, 46, 58));
    shape(g, WHITE, shield(105, 80, 30, 40));
    for (const [x, y] of [[120, 86], [120, 97], [120, 108], [110.5, 97], [129.5, 97]]) shape(g, BLUE, shield(x - 3.6, y - 4, 7.2, 9));
    for (const [x, y] of [[101, 77], [120, 75.5], [139, 77], [101, 98], [139, 98], [106, 114], [134, 114]]) box(g, GOLD, x - 2.6, y - 2.6, 5.2, 5.2);
  },
  RO: pales('#1f3b86', GOLD, RED),
  SE: cross('#2a62a8', GOLD, 112, 40),
  SI: (g) => {
    bars(WHITE, BLUE, RED)(g);
    const arms = shield(58, 34, 44, 58);
    within(g, arms, () => {
      box(g, BLUE, 56, 32, 50, 64);
      shape(g, WHITE, 'M56 76l9-10 5 4 10-19 10 19 5-4 9 10v24h-48z');
      line(g, BLUE, 2.4, 'M58 79q5.5-4 11 0t11 0 11 0 11 0M58 85q5.5-4 11 0t11 0 11 0 11 0');
      for (const [x, y] of [[80, 45], [72, 39], [88, 39]]) star(g, GOLD, x, y, 3.6);
    });
    line(g, RED, 2.4, arms);
  },
  SK: (g) => {
    bars(WHITE, BLUE, RED)(g);
    shape(g, WHITE, shield(46, 46, 88, 112));
    const arms = shield(51, 51, 78, 101);
    within(g, arms, () => {
      box(g, '#d3202c', 50, 50, 80, 110);
      for (const [x, y, r] of [[68, 138, 16], [112, 138, 16], [90, 134, 20]]) disc(g, BLUE, x, y, r);
      box(g, BLUE, 50, 138, 80, 22);
      shape(g, WHITE, 'M86 120V60q4 2 8 0v60zM72 72q18 4 36 0v9q-18-4-36 0zM66 91q24 5 48 0v10q-24-5-48 0z');
    });
  },
  TR: (g) => {
    plain('#d5202b')(g);
    disc(g, WHITE, 100, 100, 50);
    disc(g, '#d5202b', 112.5, 100, 40);
    star(g, WHITE, 162, 100, 25, -Math.PI / 2);
  },
  UA: bars('#2f6db5', GOLD),
} satisfies Record<string, Paint>;
type Design = keyof typeof DESIGNS;
const NAMES = Object.keys(DESIGNS) as Design[];
const SHEET_W = 2048, SHEET_H = Math.ceil(NAMES.length / GRID) * CELL_H;

function atlas(): THREE.Texture {
  const canvas = document.createElement('canvas');
  canvas.width = SHEET_W;
  canvas.height = SHEET_H;
  const g = canvas.getContext('2d')!;
  NAMES.forEach((name, i) => {
    g.save();
    g.translate((i % GRID) * CELL_W, Math.floor(i / GRID) * CELL_H);
    g.beginPath();
    g.rect(0, 0, CELL_W, CELL_H);
    g.clip();
    // the margin repeats the cloth, so that neighbours do not bleed in from afar
    for (const k of [1.035, 1]) {
      g.save();
      g.translate(CELL_W / 2, CELL_H / 2);
      g.scale(((CELL_W - 2 * EDGE) / 300) * k, ((CELL_H - 2 * EDGE) / 200) * k);
      g.translate(-150, -100);
      g.beginPath();
      g.rect(0, 0, 300, 200);
      g.clip();
      (DESIGNS[name] as Paint)(g);
      g.restore();
    }
    g.restore();
  });
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.anisotropy = 8;
  return t;
}

// =============================================================================
// WHERE FLAGS HANG
// =============================================================================

interface Flag {
  design: Design;
  /** hoist edge from its lower to its upper end */
  a: THREE.Vector3;
  b: THREE.Vector3;
  fly: number;
  /** building index + 1, 0 for poles of their own */
  bld: number;
}
interface Pole {
  a: THREE.Vector3;
  b: THREE.Vector3;
  r: number;
  bld: number;
}

const OSCE: Design[] = ['AT', 'BE', 'BG', 'CA', 'CH', 'CZ', 'DE', 'DK', 'EE', 'ES', 'FI', 'FR', 'UK', 'GR', 'HR', 'HU', 'IE', 'IT', 'LT', 'LU', 'LV', 'NL', 'NO', 'PL', 'PT', 'RO', 'SE', 'SI', 'SK', 'TR', 'UA'];

function sites(data: CityData): { flags: Flag[]; poles: Pole[] } {
  const flags: Flag[] = [];
  const poles: Pole[] = [];
  const index = new Map(data.buildings.map((b, i) => [b.id, i]));
  const own = (id: string) => index.get(id) ?? -1;
  /** the blocks at the map edge follow the city's buildings */
  const edge = (i: number) => data.buildings.length + i - Array.from({ length: i }, (_, k) => contextId(k)).filter((id) => isOpen({ id })).length;
  const v = (p: V3, lift: number) => new THREE.Vector3(p[0], p[1] + lift, p[2]);

  const mast = (design: Design, i: number, x: number, z: number, top: number, hoist: number, fly: number) => {
    const y = top - 0.12 + buildingBase(i);
    flags.push({ design, a: new THREE.Vector3(x, y - hoist, z), b: new THREE.Vector3(x, y, z), fly, bld: i + 1 });
  };
  /** cloth hanging from the part t0..t1 of a pole that leans out from a wall */
  const lean = (design: Design, i: number, foot: V3, tip: V3, t0: number, t1: number, fly: number, pole = false) => {
    const [p, q] = [v(foot, buildingBase(i)), v(tip, buildingBase(i))];
    flags.push({ design, a: p.clone().lerp(q, t0), b: p.clone().lerp(q, t1), fly, bld: i + 1 });
    if (pole) poles.push({ a: p, b: q, r: 0.035, bld: i + 1 });
  };
  /** local frame of the Neue Burg */
  const burg = (x: number, z: number): [number, number] => [ORIGIN[0] + x * Math.cos(TURN) + z * Math.sin(TURN), ORIGIN[1] - x * Math.sin(TURN) + z * Math.cos(TURN)];

  // Hofburg: President's office, Neue Burg, congress centre of the OSCE, Burgtor
  const leopold = own('w1105055550');
  mast('AT', leopold, ...burg(126.8, -238), 38.6, 1.8, 2.7);
  mast('EU', leopold, ...burg(121, -238), 38.6, 1.8, 2.7);
  mast('AT', own('w1041903648'), ...burg(0, 2.2), 51, 2.7, 4);
  const hall = own('w293340835');
  OSCE.forEach((d, k) => {
    const z = -64.8 + (k + 0.5) * (19.2 / OSCE.length);
    const [p, q] = [burg(73.5, z), burg(71.9, z)];
    lean(d, hall, [p[0], 7.7, p[1]], [q[0], 9.1, q[1]], 0.25, 1, 1.4);
  });
  mast('AT', edge(0), -547.88, 55.67, 23.3, 1.5, 2.3);
  for (const [d, x] of [['AT', 130.6], ['EU', 123.2]] as const) {
    const [px, pz] = burg(x, -259.5);
    const y = groundHeight(px, pz) + 0.2;
    const [a, b] = [new THREE.Vector3(px, y, pz), new THREE.Vector3(px, y + 8.4, pz)];
    poles.push({ a, b, r: 0.055, bld: 0 });
    flags.push({ design: d, a: new THREE.Vector3(px, y + 6.7, pz), b: new THREE.Vector3(px, y + 8.25, pz), fly: 2.3, bld: 0 });
  }

  // Bundeskanzleramt: roof, and beside the portal
  mast('AT', edge(735), -470.2, -254, 29.84, 1.5, 2.25);
  mast('EU', edge(735), -449.6, -259.6, 29.84, 1.5, 2.25);
  lean('AT', edge(735), [-470.15, 4.4, -249.8], [-469.65, 5.7, -247.95], 0.3, 1, 1.5, true);

  // hotels
  const sacher = own('r1541459');
  (['US', 'DE', 'UK', 'AT', 'EU'] as const).forEach((d, k) => lean(d, sacher, [-18.38 + k * 1.36, 9.9, 247.89 + k * 0.505], [-18.9 + k * 1.36, 11.5, 249.3 + k * 0.505], 0.3, 1, 1.7));
  const bristol = own('w35336495');
  (['crimson', 'JP', 'AT', 'US', 'EU', 'DE'] as const).forEach((d, k) => lean(d, bristol, [17.09 + k * 1.612, 7.3, 403.91 + k * 0.54], [16.62 + k * 1.612, 8.9, 405.33 + k * 0.54], 0.3, 1, 1.7));
  mast('white', bristol, 14.95, 354.49, 39.6, 1.5, 2.3);
  mast('AT', bristol, 1.93, 393.67, 39.6, 1.5, 2.3);
  const imperial = edge(459);
  mast('AT', imperial, 233.56, 536.79, 44.1, 1.5, 2.2);
  const ring = (t: number, d: number): [number, number] => [257 - 0.947 * t + 0.322 * d, 543.8 - 0.322 * t - 0.947 * d];
  ([['EU', -2.3], ['US', -1.45], ['white', -0.55], ['white', 0.5], ['AT', 2.3]] as const).forEach(([d, x]) => {
    const [p, q] = [ring(24.45 + x, 1.3), ring(24.45 + x, 2.75)];
    lean(d, imperial, [p[0], 6.2, p[1]], [q[0], 8.3, q[1]], 0.3, 1, 1.75, true);
  });

  // over shop doors
  const shop = (id: string, d: Design, x: number, y: number, z: number, nx: number, nz: number) => lean(d, own(id), [x, y, z], [x + nx * 2.2, y + 0.9, z + nz * 2.2], 0.25, 0.95, 1.5);
  shop('r151792', 'AT', -312.51, 6.9, -407.94, -0.89, 0.46);
  shop('r151792', 'EU', -311.78, 6.9, -406.51, -0.89, 0.46);
  shop('r2375209', 'shopRed', 193.66, 4.9, 221.09, 0.31, -0.95);
  shop('w170277877', 'shopNavy', 48.1, 4.9, -52.14, 0.97, 0.24);
  (['AT', 'DE', 'EU'] as const).forEach((d, k) => shop('w177923882', d, 128.91 + k * 1.055, 6.9, 242.73 + k * 0.41, -0.36, 0.93));
  (['AT', 'EU', 'US', 'DE'] as const).forEach((d, k) => shop('w185696195', d, 23.93 - k * 1.527, 6.4, 159.06 - k * 0.477, 0.3, -0.95));
  return { flags, poles };
}

// =============================================================================
// MESH
// =============================================================================

export interface Flags {
  mesh: THREE.Mesh;
  setWind: (wind: number) => void;
  update: (dt: number, zoom: number) => void;
}

export function buildFlags(data: CityData): Flags {
  const { flags, poles } = sites(data);
  const perFlag = (COLS + 1) * (ROWS + 1);
  const n = flags.length * perFlag + poles.length * (ROUND + 1) * 2;
  const pos = new Float32Array(n * 3);
  const nor = new Float32Array(n * 3);
  const uv = new Float32Array(n * 2);
  const bld = new Float32Array(n);
  /** unit vector along the fly, and share of the way from the hoist */
  const run = new Float32Array(n * 4);
  /** phase, swing in metres, share of the way up the hoist, depth of the folds in metres */
  const sway = new Float32Array(n * 4);
  /** one over fly and hoist */
  const size = new Float32Array(n * 2);
  // cloth, poles, then the cloth again in a few large pieces for the view from afar
  const index: number[] = [], coarse: number[] = [];

  const cell = (d: Design, u: number, w: number): [number, number] => {
    const i = NAMES.indexOf(d);
    return [
      ((i % GRID) * CELL_W + EDGE + u * (CELL_W - 2 * EDGE)) / SHEET_W,
      1 - (Math.floor(i / GRID) * CELL_H + EDGE + (1 - w) * (CELL_H - 2 * EDGE)) / SHEET_H,
    ];
  };

  flags.forEach((f, k) => {
    const o = k * perFlag;
    for (let j = 0; j <= ROWS; j++)
      for (let i = 0; i <= COLS; i++) {
        const q = o + j * (COLS + 1) + i;
        uv.set(cell(f.design, i / COLS, j / ROWS), q * 2);
        bld[q] = f.bld;
        size.set([1 / f.fly, 1 / f.a.distanceTo(f.b)], q * 2);
        if (i < COLS && j < ROWS) index.push(q, q + 1, q + COLS + 2, q, q + COLS + 2, q + COLS + 1);
        const top = q + ROWS * (COLS + 1);
        if (i < COLS && !j && i % 4 === 0) coarse.push(q, q + 4, top + 4, q, top + 4, top);
      }
  });

  const cloth = index.length;
  const [d, e, g, p] = [0, 1, 2, 3].map(() => new THREE.Vector3());
  poles.forEach((s, k) => {
    const o = flags.length * perFlag + k * (ROUND + 1) * 2;
    d.subVectors(s.b, s.a).normalize();
    e.crossVectors(d, Math.abs(d.y) > 0.95 ? p.set(1, 0, 0) : UP).normalize();
    g.crossVectors(e, d);
    for (let i = 0; i <= ROUND; i++) {
      const a = (i / ROUND) * 2 * Math.PI, q = o + i * 2;
      [s.a, s.b].forEach((end, m) => {
        p.set(0, 0, 0).addScaledVector(e, Math.cos(a)).addScaledVector(g, Math.sin(a)).toArray(nor, (q + m) * 3);
        p.multiplyScalar(s.r).add(end).toArray(pos, (q + m) * 3);
        uv.set(cell('pole', 0.5, 0.5), (q + m) * 2);
        bld[q + m] = s.bld;
      });
      if (i < ROUND) index.push(q, q + 1, q + 3, q, q + 3, q + 2);
    }
  });

  const geo = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(pos, 3);
  const norAttr = new THREE.BufferAttribute(nor, 3);
  const runAttr = new THREE.BufferAttribute(run, 4);
  const swayAttr = new THREE.BufferAttribute(sway, 4);
  geo.setAttribute('position', posAttr);
  geo.setAttribute('normal', norAttr);
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.setAttribute('aBld', new THREE.BufferAttribute(bld, 1));
  geo.setAttribute('aRun', runAttr);
  geo.setAttribute('aSway', swayAttr);
  geo.setAttribute('aSize', new THREE.BufferAttribute(size, 2));
  const fine = index.length;
  geo.setIndex(index.concat(coarse));

  const uPhase = G.gCloth;
  const mat = new THREE.MeshStandardMaterial({ map: atlas(), roughness: 0.85, side: THREE.DoubleSide });
  mark(mat, 'G_CLEAN', 'G_NO_SNOW');
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uPhase = uPhase;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
attribute vec4 aRun;
attribute vec4 aSway;
attribute vec2 aSize;
uniform float uPhase;
// how far the cloth stands out, and its slope along the fly and up the hoist
vec3 wave() {
  float u = aRun.w, v = aSway.z;
  float a = u * 6.6 + v * 1.3 + aSway.x, b = u * 11.0 - v * 0.9 + aSway.x * 2.3;
  float grow = u * ( 1.6 - 0.6 * u ), w = sin( a ) + 0.35 * sin( b );
  vec3 h = aSway.y * sin( uPhase + aSway.x ) * vec3( grow * w, ( 1.6 - 1.2 * u ) * w + grow * ( 6.6 * cos( a ) + 3.85 * cos( b ) ), grow * ( 1.3 * cos( a ) - 0.32 * cos( b ) ) );
  float c = v * 13.0 + u * 1.8 + aSway.x * 3.1 + 0.35 * sin( uPhase * 0.31 + aSway.x ), d = v * 21.0 - u * 1.1 + aSway.x;
  float deep = u * ( 1.7 - 0.7 * u ), f = sin( c ) + 0.4 * sin( d );
  return h + aSway.w * vec3( deep * f, ( 1.7 - 1.4 * u ) * f + deep * ( 1.8 * cos( c ) - 0.44 * cos( d ) ), deep * ( 13.0 * cos( c ) + 8.4 * cos( d ) ) );
}`
      )
      .replace('#include <beginnormal_vertex>', 'vec3 w = wave();\nvec3 objectNormal = normalize( normal - aRun.xyz * w.y * aSize.x - cross( normal, aRun.xyz ) * w.z * aSize.y );')
      .replace('#include <begin_vertex>', 'vec3 transformed = position + normal * w.x;');
  };
  mat.customProgramCacheKey = () => 'tiny-wien-flags-v2';
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'flags';
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;

  const [hoist, side, blow, dir, at] = [0, 1, 2, 3, 4].map(() => new THREE.Vector3());
  const downwind = new THREE.Vector3(), previous = new THREE.Vector3();
  let shape = -1;
  const setWind = (wind: number) => {
    if (wind === shape && previous.equals(air.value)) return;
    if (wind < 0.015 && shape >= 0 && shape < 0.015) return;
    previous.copy(air.value);
    downwind.set(air.value.x, 0, air.value.y).normalize();
    shape = wind;
    flags.forEach((f, k) => {
      const o = k * perFlag;
      hoist.subVectors(f.b, f.a);
      const standing = Math.hypot(hoist.x, hoist.z) < 0.01;
      if (standing) {
        // it streams downwind and droops in a light breeze
        blow.copy(downwind);
      } else {
        // it hangs from the leaning pole and swings along the wall
        blow.set(hoist.z, 0, -hoist.x).normalize();
        blow.multiplyScalar(blow.dot(downwind));
      }
      const push = standing ? THREE.MathUtils.clamp(0.25 + wind * 1.1, 0, 1) : THREE.MathUtils.clamp(0.06 + wind * 0.55, 0, 0.7);
      const amp = standing ? f.fly * (0.02 + 0.055 * Math.min(1.2, wind)) : 0.03 + 0.09 * wind;
      const fold = hoist.length() * (standing ? 0.022 : 0.03);
      at.copy(f.a);
      for (let i = 0; i <= COLS; i++) {
        const u = i / COLS;
        // the pull of the wind grows towards the free edge of a hanging flag; a flying one sags there
        const lift = standing ? push - (1 - push) * 0.75 * u : push * (0.4 + 0.8 * u);
        const a = standing ? (1 - lift) * 1.35 : Math.PI / 2 - lift * 1.3;
        dir.copy(blow).normalize().multiplyScalar(Math.cos(a) * (standing ? 1 : blow.length()));
        dir.y = -Math.sin(a);
        dir.normalize();
        if (i) at.addScaledVector(dir, f.fly / COLS);
        side.crossVectors(dir, hoist).normalize();
        for (let j = 0; j <= ROWS; j++) {
          const q = o + j * (COLS + 1) + i, v = j / ROWS;
          pos[q * 3] = at.x + hoist.x * v;
          pos[q * 3 + 1] = at.y + hoist.y * v;
          pos[q * 3 + 2] = at.z + hoist.z * v;
          side.toArray(nor, q * 3);
          dir.toArray(run, q * 4);
          run[q * 4 + 3] = u;
          sway[q * 4] = k * 1.7;
          sway[q * 4 + 1] = amp;
          sway[q * 4 + 2] = v;
          sway[q * 4 + 3] = fold;
        }
      }
    });
    for (const a of [posAttr, norAttr, runAttr, swayAttr]) a.needsUpdate = true;
  };
  setWind(air.value.z);
  return {
    mesh,
    setWind,
    update: (dt, zoom) => {
      if (zoom < COARSE) geo.setDrawRange(cloth, Infinity);
      else geo.setDrawRange(0, fine);
      if (shape > 0.015) uPhase.value = (uPhase.value + dt * (1.4 + 4 * shape) * THREE.MathUtils.smoothstep(shape, 0.015, 0.14)) % (Math.PI * 200);
    },
  };
}

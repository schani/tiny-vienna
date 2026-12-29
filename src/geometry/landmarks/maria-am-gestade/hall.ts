import { DEEP, type StoneKit, TRIM, type V2, type V3 } from './kit';
import { socket } from './porch';

/**
 * Inside of the hall before the south portal of the choir: a vault of two bays, on its west wall four saints under one row of canopies with a relief above.
 * From "Maria am Gestade, Gewändefiguren am Seitenportal" by Claudia Höller (Commons, CC BY-SA 3.0 at). That picture shows a corner of a gold mosaic over the doors
 * but not what is on it, so only its ground is laid here.
 */
export const HALL_FLOOR = 0.6;
/** corners of the room: south-west, south-east, north-east, north-west */
const ROOM: V2[] = [[42.3, -743.82], [48.05, -742.62], [48.72, -744.82], [44.4, -745.7]];
/** middles of the two doors along the back wall, one to a bay */
export const DOORS = [1.8, 3.97];
const [SPRING, RISE] = [4.75, 1.55];

export function hall(k: StoneKit) {
  k.deck('#a59c8a', ROOM, HALL_FLOOR);
  // the sides of the front walls that look into the room
  for (const [a, b, xs, hw, top] of [[ROOM[1], ROOM[0], [1.5, 4.62], 1.05, 5.7], [ROOM[2], ROOM[1], [1.1], 0.85, 5.3]] as Array<[V2, V2, number[], number, number]>) k.front(a, b, (len) => {
    const arch = (x: number): V2[] => { const s = top - hw * Math.sqrt(3); return [[x - hw, HALL_FLOOR], [x + hw, HALL_FLOOR], ...Array.from({ length: 13 }, (_, i): V2 => { const u = 1 - i / 6; return [x + u * hw, s + Math.sqrt(Math.max(0, 4 * hw * hw - (Math.abs(u) * hw + hw) ** 2))]; })]; };
    k.sheet(TRIM, [[0, HALL_FLOOR - 0.3], [len, HALL_FLOOR - 0.3], [len, 6.6], [0, 6.6]], xs.map((x) => arch(x).reverse()), 0, 0.85);
  });
  vault(k);
  k.front(ROOM[0], ROOM[3], (len) => saints(k, len));
  k.front([43.75, -745.8], [48.9, -744.75], () => { for (const x of DOORS) k.at(x, 0, 0.03, 0, () => gold(k)); });
}

function vault(k: StoneKit) {
  const [a, b, c, d] = ROOM;
  const f = (t: number) => (1 - Math.abs(2 * t - 1) ** 2) ** 0.62;
  for (const bay of [0, 1]) {
    const at = (u: number, v: number, low = 0): V3 => {
      const w = (bay + u) / 2;
      const p = (i: 0 | 1) => (a[i] + (b[i] - a[i]) * w) * (1 - v) + (d[i] + (c[i] - d[i]) * w) * v;
      return [p(0), SPRING + RISE * Math.max(f(u), f(v)) - low, p(1)];
    };
    const n = 12;
    k.smooth(() => {
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const q = [at(i / n, j / n), at((i + 1) / n, j / n), at((i + 1) / n, (j + 1) / n), at(i / n, (j + 1) / n)];
        k.quad(TRIM, q[0], q[1], q[2], q[3], 0.84);
        k.quad(TRIM, q[1], q[0], q[3], q[2], 0.84);
      }
    }, 35);
    const line = (g: (t: number) => V3) => Array.from({ length: 15 }, (_, i) => g(i / 14));
    k.rib(TRIM, line((t) => at(t, t, 0.03)), 0.055, 6);
    k.rib(TRIM, line((t) => at(t, 1 - t, 0.03)), 0.055, 6);
    for (const v of [0.02, 0.98]) k.rib(TRIM, line((t) => at(t, v, 0.02)), 0.045, 6);
    for (const u of bay ? [0.98] : [0.02, 1]) k.rib(TRIM, line((t) => at(u, t, 0.02)), u === 1 ? 0.07 : 0.045, 6);
    const [x, y, z] = at(0.5, 0.5, 0.05);
    k.lathe(TRIM, [[0.02, y - 0.12], [0.13, y - 0.09], [0.15, y - 0.03], [0.1, y + 0.03]], x, z, 10);
    k.at(x, 0, z, 0, () => k.ring(8, 0.06, () => k.bud(TRIM, 0, y - 0.09, 0.02, 0.13)));
    // shafts in the corners and between the bays
    for (const [u, v] of bay ? [[0.985, 0.03], [0.985, 0.97]] : [[0.015, 0.03], [0.015, 0.97], [1, 0.03], [1, 0.97]]) {
      const [sx, , sz] = at(u, v);
      k.lathe(TRIM, [[0.13, HALL_FLOOR], [0.13, HALL_FLOOR + 0.2], [0.07, HALL_FLOOR + 0.34], [0.065, SPRING - 0.12], [0.1, SPRING - 0.05], [0.1, SPRING + 0.03]], sx, sz, 8);
    }
  }
}

/** bench, four sockets with thin shafts between them, a row of cusped canopies with a cresting, a ledge for the relief */
function saints(k: StoneKit, len: number) {
  const [x0, x1] = [0.12, len - 0.12];
  const step = (x1 - x0) / 4;
  const [cap, hang, plate] = [3.42, 3.5, 4.0];
  k.quad(TRIM, [0, HALL_FLOOR, 0.02], [len, HALL_FLOOR, 0.02], [len, 6.35, 0.02], [0, 6.35, 0.02], 0.96);
  k.box(TRIM, 0, len, HALL_FLOOR, 1.05, 0, 0.5);
  k.mould(TRIM, [[0, 0.5], [len, 0.5]], [[0, 0.98], [0.05, 1.02], [0.05, 1.08], [-0.03, 1.11]]);
  k.deck(TRIM, [[0, 0.02], [0, 0.48], [len, 0.48], [len, 0.02]], 1.105);
  for (let i = 0; i < 4; i++) {
    const x = x0 + (i + 0.5) * step;
    k.at(x, 0, 0.27, 0, () => socket(k, 0.25, 1.72, 1.1));
    k.sheet(DEEP, [[x - step * 0.42, 1.5], [x + step * 0.42, 1.5], ...Array.from({ length: 13 }, (_, j): V2 => { const a = (j / 12) * Math.PI; return [x + Math.cos(a) * step * 0.42, cap + 0.04 + Math.sin(a) * step * 0.42]; })], [], 0.03);
    k.bars(TRIM, [{ p: Array.from({ length: 13 }, (_, j): V2 => { const a = (j / 12) * Math.PI; return [x + Math.cos(a) * step * 0.45, cap + 0.03 + Math.sin(a) * step * 0.45]; }), w: 0.04, d: 0.05 }], 0, 0, 0.02);
    // little vault under the canopy
    const boss: V3 = [x, 3.86, 0.26];
    for (const e of [-0.5, 0.5]) {
      const bow = (p: V3, q: V3): V3[] => Array.from({ length: 7 }, (_, j): V3 => { const t = j / 6; return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * Math.sin((t * Math.PI) / 2), p[2] + (q[2] - p[2]) * t]; });
      k.rib(TRIM, bow([x + e * step, cap + 0.02, 0.05], boss), 0.016, 5);
      k.rib(TRIM, bow([x + e * step, hang + 0.06, 0.47], boss), 0.016, 5);
    }
    k.at(x, 0, 0.26, 0, () => { k.lathe(TRIM, [[0.01, 3.76], [0.05, 3.78], [0.05, 3.86]], 0, 0, 8); k.ring(6, 0.03, () => k.bud(TRIM, 0, 3.78, 0, 0.07)); });
  }
  for (let i = 0; i <= 4; i++) {
    const x = x0 + i * step;
    k.lathe(TRIM, [[0.05, 1.1], [0.05, 1.2], [0.028, 1.26], [0.026, cap - 0.1], [0.045, cap - 0.06], [0.03, cap - 0.03], [0.055, cap + 0.03]], x, 0.05, 7);
  }
  // front of the canopies, its ends turned back to the wall
  const path: V2[] = [[0.03, 0.03], [0.2, 0.5], [len - 0.2, 0.5], [len - 0.03, 0.03]];
  k.box(DEEP, 0.1, len - 0.1, plate - 0.06, plate, 0.02, 0.42);
  k.edges(path, false, (w, side) => {
    const n = side === 1 ? 4 : 1;
    const s = w / n;
    const crown = (u: number) => hang + 0.23 * (1 - Math.abs(2 * u - 1) ** 1.5);
    for (let i = 0; i < n; i++) {
      const o = -w / 2 + i * s;
      const arc: V2[] = Array.from({ length: 15 }, (_, j): V2 => [o + (j / 14) * s, crown(j / 14)]);
      k.slab(TRIM, [...arc, [o + s, plate + 0.12], [o, plate + 0.12]], -0.07, 0, true);
      k.bars(TRIM, [{ p: arc.map(([x, y]): V2 => [x, y + 0.03]), w: 0.05, d: 0.06 }, { p: arc.map(([x, y]): V2 => [x, y + 0.095]), w: 0.022, d: 0.035 }], 0, 0, 0);
      k.fine(() => {
        // hanging cusps, leaves on the arch
        k.bars(TRIM, [{ p: Array.from({ length: 31 }, (_, j): V2 => { const u = j / 30; return [o + u * s, crown(u) - 0.012 - 0.05 * (1 - Math.abs(Math.sin(u * Math.PI * 3)))]; }), w: 0.022, d: 0.04 }], 0, 0, -0.03);
        for (const [u, z] of [[0.5, 0.2], [0.3, 0.09], [0.7, 0.09]]) k.at(o + u * s, crown(u) + 0.08, 0.04, 0, () => { for (const t of [-0.9, 0, 0.9]) k.at(0, 0, 0, t, () => k.bud(TRIM, 0, 0, 0, z)); });
      });
    }
    for (let i = side === 1 ? 0 : 1; i < (side === 1 ? n + 1 : 1); i++) k.at(-w / 2 + i * s, 0, 0, 0, () => {
      // hanging end with a rose, a stem of leaves growing up from it
      k.lathe(TRIM, [[0.01, hang - 0.1], [0.055, hang - 0.08], [0.06, hang - 0.03], [0.035, hang + 0.02], [0.045, hang + 0.1]], 0, 0, 8);
      k.ring(6, 0.035, () => k.bud(TRIM, 0, hang - 0.07, 0, 0.075));
      k.limb(TRIM, [0, hang + 0.08, 0.02], [0, plate + 0.02, 0.05], 0.026, 0.014, 5);
      for (const y of [0.16, 0.26, 0.36, 0.45]) for (const t of [-1.1, 0, 1.1]) k.at(0, hang + y, 0.03, t, () => k.bud(TRIM, 0, 0, 0, 0.085));
    });
    // carved frieze and the little battlements over it
    k.fine(() => {
      for (let i = 0, m = Math.max(3, Math.round(w / 0.11)); i < m; i++) {
        const x = -w / 2 + ((i + 0.5) * w) / m;
        k.bars(TRIM, [{ p: Array.from({ length: 7 }, (_, j): V2 => { const a = (j / 6) * Math.PI; return [x + Math.cos(a) * 0.045, plate + 0.21 + Math.sin(a) * 0.05]; }), w: 0.018, d: 0.025 }], 0, 0, 0.03);
        k.bud(TRIM, x, plate + 0.22, 0.03, 0.06);
        k.box(TRIM, x - 0.028, x + 0.028, plate + 0.39, plate + 0.44, 0.0, 0.06);
      }
    });
  });
  k.mould(TRIM, path, [[0, plate + 0.06], [0.05, plate + 0.09], [0.07, plate + 0.14], [0.03, plate + 0.18], [0.03, plate + 0.3], [0.08, plate + 0.34], [0.08, plate + 0.39], [-0.04, plate + 0.4]]);
  k.deck(DEEP, [[0.05, 0.03], [0.2, 0.47], [len - 0.2, 0.47], [len - 0.05, 0.03]], plate + 0.395);
  // ledge of the relief and the arch round it
  k.mould(TRIM, [[0, 0.02], [len, 0.02]], [[0, 4.5], [0.06, 4.54], [0.1, 4.62], [0.24, 4.66], [0.24, 4.74], [0, 4.76]]);
}

/** ground of the mosaic over a door: stones of gold in a frame */
function gold(k: StoneKit) {
  const [w, y0, h] = [0.92, 4.62, 1.2];
  const top = (x: number) => y0 + 0.35 + (h - 0.35) * Math.sqrt(Math.max(0, 1 - (Math.abs(x) / w) ** 1.9));
  const o: V2[] = [[-w, y0], [w, y0], ...Array.from({ length: 17 }, (_, i): V2 => { const x = w * Math.cos((i / 16) * Math.PI); return [x, top(x)]; })];
  k.sheet('#96712f', o, [], 0.02);
  k.bars(TRIM, [{ p: [...o, o[0]], w: 0.07, d: 0.08 }], 0, 0, 0.01);
  k.fine(() => {
    const s = 0.036;
    for (let y = y0 + s; y < y0 + h; y += s) for (let x = -w + s; x < w; x += s) {
      const e = Math.min(w - Math.abs(x), top(x) - y, y - y0);
      if (e < 0.05) continue;
      const t = e < 0.09 ? '#6f2f22' : e < 0.13 ? '#2f4a58' : k.rnd() < 0.12 ? '#e0bd62' : '#b98a34';
      k.quad(t, [x - s / 2, y - s / 2, 0.026], [x + s / 2, y - s / 2, 0.026], [x + s / 2, y + s / 2, 0.026], [x - s / 2, y + s / 2, 0.026], 0.8 + 0.35 * k.rnd());
    }
  });
}

import { type Light, MARGIN, MORTAR, RENDER, type RubbleKit, type Tint, type V2, type V3 } from './kit';

/**
 * Nave, choir, tower and porch chamber. Plan, ridge and the tower's height from the survey (roofs.json of the city, less 2.15 m: its zero lies lower than the square);
 * openings and heights above the paving measured in photographs with solved cameras: Dr. János Korom 2016 (Flickr, CC BY-SA 2.0), "Vienna 1971" for the south side,
 * checked with the wheels of a bicycle that leans on the chamber. The windows of the choir are taken from the side that shows; the fifth one of the south side is assumed.
 */
const TILE: Tint = 'tile:#6f5a4c';
const LEAD: Tint = 'sheet:#4a3e38';
const DARK: Tint = '#191614';
const FOOT = -3.4;
export const SW: V2 = [315.34, -653.89];
const SE: V2 = [330.73, -643.21];
const NE: V2 = [335.05, -656.82];
const NW: V2 = [323.65, -664.78];
/** tower: south-west, south-east, north-east, north-west */
export const TOWER: V2[] = [[315.88, -661.88], [320.36, -659.06], [323.25, -663.75], [318.92, -666.44]];
const RIDGE = 14.15;
/** walls under the roof from the south-west corner round the choir, with the height of the eaves */
const RING: Array<[number, number, number]> = [[...SW, 6.3], [...SE, 6.3], [333.34, -643.68, 6.3], [334.57, -645.5, 6.3], [338.97, -647.17, 6.25], [340.58, -649.88, 6.3], [340.55, -653.15, 6.45], [...NE, 6.6], [...NW, 6.6]];
const R1: V3 = [319.42, RIDGE, -659.76];
const R2: V3 = [333.84, RIDGE, -649.67];

export function church(k: RubbleKit) {
  south(k);
  north(k);
  choir(k);
  roof(k);
  gable(k);
  tower(k);
  chamber(k);
}

function south(k: RubbleKit) {
  k.front(SW, SE, (len) => {
    const door: Light = { x: 5.55, y: 0.1, w: 1.72, h: 2.5, top: 'gothic', fill: null, deep: 0.02 };
    const lights: Light[] = [
      { x: 2.65, y: 2.55, w: 1.12, h: 2.05, top: 'gothic', in: [0.46, 2.92, 1.28], deep: 0.42 },
      { x: 6.2, y: 2.78, w: 1.12, h: 1.92, top: 'gothic', in: [0.52, 2.95, 1.2], deep: 0.42 },
      { x: 9.55, y: 1.9, w: 1.3, h: 2.55, top: 'gothic', in: [0.8, 2.15, 2.0], deep: 0.42 },
      { x: 13.2, y: 1.95, w: 1.25, h: 2.5, top: 'gothic', in: [0.78, 2.2, 1.95], deep: 0.42 },
      { x: 16.6, y: 1.95, w: 1.25, h: 2.5, top: 'gothic', in: [0.78, 2.2, 1.95], deep: 0.42 },
    ];
    const small: Light = { x: 2.78, y: 1.42, w: 0.78, h: 0.72, in: [0.44, 1.58, 0.42], deep: 0.3, fill: DARK };
    const all = [door, ...lights, small];
    k.front2(MORTAR, 0, len, FOOT, 6.3, all);
    for (const o of [...lights, small]) k.margin(o);
    // plain fields of render, once painted
    const field: Light[] = [{ x: 7.85, y: 3.1, w: 1.15, h: 1.5 }, { x: 11.35, y: 3.05, w: 1.3, h: 1.6 }];
    for (const f of field) { k.box(RENDER, f.x - f.w / 2, f.x + f.w / 2, f.y, f.y + f.h, -0.01, 0.03); k.box(MARGIN, f.x - f.w / 2 - 0.06, f.x + f.w / 2 + 0.06, f.y + f.h, f.y + f.h + 0.05, 0, 0.05); }
    k.rubble(0, len, 0.2, 6.15, [...all, ...field]);
    quoins(k, 0.02, 0.6, 5.9, 1);
    portal(k, door);
    notice(k, 2.75, 0.72);
    plaque(k, 1.05, 2.5);
    pipe(k, 3.95, 6.05, 0.15);
    // bench of old gravestones and blocks along the foot, up to the door
    bench(k, 0, 4.62, 0.62, 0.5);
    for (const [a, b] of [[6.5, len]]) k.box(MARGIN, a, b, FOOT, 0.42, 0, 0.09);
  });
}

/** long and short stones at a corner */
function quoins(k: RubbleKit, x: number, y0: number, y1: number, s: number) {
  let y = y0;
  for (let i = 0; y < y1; i++) {
    const h = 0.26 + 0.12 * k.rnd();
    const w = i % 2 ? 0.28 + 0.08 * k.rnd() : 0.52 + 0.14 * k.rnd();
    k.box(k.rnd() > 0.5 ? '#b2a68f' : '#a0947c', Math.min(x, x + s * w), Math.max(x, x + s * w), y, y + h - 0.02, -0.02, 0.035, 0.94 + 0.12 * k.rnd());
    y += h;
  }
}

/** south door: hollow and roll run round a pointed arch; two leaves of dark red boards */
function portal(k: RubbleKit, o: Light) {
  const at = (b: number, z: number) => ({ x: o.x, y: 0.1, w: o.w - b * 2, h: o.h - b, top: 'gothic' as const, z });
  const steps = [at(-0.1, 0.07), at(0, 0.07), at(0.06, 0), at(0.1, -0.1), at(0.15, -0.06), at(0.2, -0.16), at(0.26, -0.3), at(0.33, -0.34)];
  const N = 27;
  const line = (s: (typeof steps)[number]): V2[] => {
    const hw = s.w / 2;
    const spring = s.y + s.h - hw * Math.sqrt(3);
    const arc = Array.from({ length: 12 }, (_, i): V2 => { const a = ((i + 1) / 12) * (Math.PI / 3); return [s.x - hw + 2 * hw * Math.cos(a), spring + 2 * hw * Math.sin(a)]; });
    return [[s.x + hw, 0.1], [s.x + hw, spring], ...arc, ...arc.slice(0, -1).reverse().map(([x, y]): V2 => [2 * s.x - x, y]), [s.x - hw, spring], [s.x - hw, 0.1]].slice(0, N) as V2[];
  };
  k.smooth(() => {
    for (let i = 0; i + 1 < steps.length; i++) {
      const [a, b] = [line(steps[i]), line(steps[i + 1])];
      for (let j = 0; j + 1 < a.length; j++) k.quad('#a5977f', [...b[j], steps[i + 1].z], [...a[j], steps[i].z], [...a[j + 1], steps[i].z], [...b[j + 1], steps[i + 1].z], i % 2 ? 0.92 : 1);
    }
  }, 25);
  const e = line(steps[0]);
  for (let j = 0; j + 1 < e.length; j++) k.quad('#a5977f', [...e[j], 0.07], [...e[j], 0], [...e[j + 1], 0], [...e[j + 1], 0.07]);
  const d = line(steps[steps.length - 1]);
  const R: Tint = '#4a2422';
  k.sheet(R, [...d], [], -0.34);
  k.fine(() => {
    const hw = steps[steps.length - 1].w / 2;
    for (let i = -4; i <= 4; i++) { const x = o.x + (i * hw) / 4.2; k.box('#2c1514', x - 0.006, x + 0.006, 0.14, 2.22 - Math.abs(x - o.x) * 0.95, -0.34, -0.33); }
    k.box('#5a2e2b', o.x - 0.045, o.x + 0.045, 0.14, 2.2, -0.34, -0.3);
    for (const s of [-1, 1]) for (const y of [0.5, 1.55]) k.box('#26201d', Math.min(o.x + s * 0.08, o.x + s * (hw - 0.02)), Math.max(o.x + s * 0.08, o.x + s * (hw - 0.02)), y, y + 0.045, -0.34, -0.325);
    for (const s of [-1, 1]) { k.ball('#9b8250', [o.x + s * 0.11, 1.12, -0.27], 0.032, 8); k.lathe('#7d683f', [[0.035, 1.04], [0.035, 1.045]], o.x + s * 0.11, -0.3, 8); }
  });
  k.box('#8f8779', o.x - 0.98, o.x + 0.98, -0.2, 0.3, -0.34, 0.36);
}

/** glazed box for notices in a wooden frame */
function notice(k: RubbleKit, x: number, y: number) {
  const [w, h] = [1.1, 0.58];
  k.box('#8b4f2a', x - w / 2, x + w / 2, y, y + h, 0, 0.12);
  k.box('#7d95a8', x - w / 2 + 0.06, x + w / 2 - 0.06, y + 0.06, y + h - 0.06, 0.1, 0.124);
  k.fine(() => {
    for (const [a, b, u, v, t] of [[-0.42, 0.1, 0.24, 0.34, '#eceae2'], [-0.14, 0.16, 0.22, 0.28, '#f2f0ea'], [0.12, 0.26, 0.2, 0.2, '#e6e2d6'], [0.14, 0.08, 0.17, 0.13, '#5a3530']] as Array<[number, number, number, number, Tint]>) {
      k.box(t, x + a, x + a + u, y + b, y + b + v, 0.12, 0.127);
      for (let i = 1; i < v / 0.035; i++) k.box('#85837f', x + a + 0.02, x + a + u * (0.6 + 0.3 * k.rnd()), y + b + i * 0.035, y + b + i * 0.035 + 0.008, 0.127, 0.128);
    }
  });
}

/** sign of the city: white shield with four small flags in red and white */
function plaque(k: RubbleKit, x: number, y: number) {
  k.slab('#e8e5dc', [[x - 0.24, y], [x + 0.24, y], [x + 0.3, y + 0.64], [x - 0.3, y + 0.64]], 0.02, 0.07);
  k.fine(() => {
    for (const [v, w] of [[0.5, 0.36], [0.42, 0.22], [0.31, 0.4], [0.26, 0.42], [0.21, 0.4], [0.16, 0.36], [0.11, 0.2]]) k.box(v > 0.4 ? '#9c7b3c' : '#8b8579', x - w / 2, x + w / 2, y + v, y + v + (v > 0.4 ? 0.045 : 0.014), 0.07, 0.074);
  });
  const I: Tint = '#2d2b2a';
  k.limb(I, [x, y + 0.72, 0], [x, y + 0.72, 0.16], 0.02, 0.02, 6);
  for (const s of [-1.5, -0.55, 0.55, 1.5]) {
    const tip: V3 = [x + s * 0.4, y + 1.85 - Math.abs(s) * 0.12, 0.42];
    k.limb(I, [x + s * 0.03, y + 0.72, 0.14], tip, 0.011, 0.008, 5);
    // cloth hanging from the pole, slightly blown to the side
    const p = (u: number, v: number): V3 => { const q = 0.25 + 0.72 * u; return [x + s * 0.03 + (tip[0] - x - s * 0.03) * q + v * 0.27 * (s > 0 ? 1 : 1), y + 0.72 + (tip[1] - y - 0.72) * q - v * 0.24 - 0.12 * v * u, 0.14 + 0.28 * q + 0.035 * Math.sin(u * 9 + v * 4 + s * 3)]; };
    k.smooth(() => {
      for (let i = 0; i < 10; i++) for (let j = 0; j < 3; j++) {
        const c: V3[] = [p(i / 10, j / 3), p((i + 1) / 10, j / 3), p((i + 1) / 10, (j + 1) / 3), p(i / 10, (j + 1) / 3)];
        const t: Tint = j === 1 ? '#efece6' : '#b8262b';
        k.quad(t, c[0], c[1], c[2], c[3]);
        k.quad(t, c[1], c[0], c[3], c[2]);
      }
    }, 80);
  }
}

function pipe(k: RubbleKit, x: number, y1: number, y0: number) {
  k.lathe(LEAD, [[0.055, y0], [0.055, y1]], x, 0.12, 10);
  k.lathe(LEAD, [[0.055, y1], [0.1, y1 + 0.12], [0.1, y1 + 0.3]], x, 0.14, 8);
  k.fine(() => { for (let y = y0 + 0.5; y < y1; y += 1.7) { k.lathe(LEAD, [[0.075, y], [0.075, y + 0.05]], x, 0.12, 10); k.box(LEAD, x - 0.02, x + 0.02, y, y + 0.04, 0, 0.08); } });
}

/** masonry bench: worn blocks with a rounded, sloping top */
function bench(k: RubbleKit, x0: number, x1: number, h0: number, h1: number) {
  let x = x0;
  while (x < x1 - 0.02) {
    let e = Math.min(x1, x + 0.6 + 0.7 * k.rnd());
    if (x1 - e < 0.4) e = x1;
    const h = 0.2 + h0 + (h1 - h0) * ((x - x0) / (x1 - x0));
    const l = 0.92 + 0.14 * k.rnd();
    const t: Tint = k.rnd() > 0.5 ? '#a39a88' : '#b1a792';
    k.box(t, x, e - 0.012, FOOT, h - 0.16, -0.05, 0.27, l);
    const prof: V2[] = [[0.27, h - 0.16], [0.33, h - 0.14], [0.34, h - 0.08], [0.28, h - 0.03], [0.04, h + 0.07], [0, h + 0.08]];
    k.smooth(() => { for (let i = 0; i + 1 < prof.length; i++) k.quad(t, [x, prof[i][1], prof[i][0]], [e - 0.012, prof[i][1], prof[i][0]], [e - 0.012, prof[i + 1][1], prof[i + 1][0]], [x, prof[i + 1][1], prof[i + 1][0]], l); }, 60);
    for (const [a, s] of [[x, -1], [e - 0.012, 1]]) k.at(a, 0, 0, (s * Math.PI) / 2, () => { const o: V2[] = [[0, h - 0.2], ...prof.map(([z, y]): V2 => [-s * z, y])]; k.sheet(t, s > 0 ? o : o.reverse(), [], 0, l); });
    x = e;
  }
}

function north(k: RubbleKit) {
  k.front(NE, NW, (len) => {
    const lights: Light[] = [
      { x: 3.45, y: 1.2, w: 1.02, h: 3.05, top: 'gothic', in: [0.82, 1.5, 2.55], deep: 0.4 },
      { x: 5.5, y: 1.25, w: 0.86, h: 2.45, top: 'gothic', in: [0.42, 1.65, 1.85], deep: 0.4 },
      { x: 7.75, y: 1.35, w: 0.8, h: 2.75, top: 'gothic', in: [0.7, 1.35, 2.6], deep: 0.45 },
      { x: 9.75, y: 0.2, w: 0.5, h: 0.95, top: 'gothic', in: [0.42, 0.25, 0.8], deep: 0.25, fill: MARGIN },
      { x: 11.7, y: 0.2, w: 0.45, h: 0.95, top: 'gothic', in: [0.38, 0.25, 0.8], deep: 0.25, fill: MARGIN },
      { x: 10.9, y: 3.75, w: 0.95, h: 0.8, in: [0.72, 3.85, 0.62], deep: 0.3, fill: DARK },
      { x: 9.05, y: 1.75, w: 0.12, h: 1.1, deep: 0.3, fill: DARK },
    ];
    const door: Light = { x: 8.55, y: -0.9, w: 0.74, h: 1.95, deep: 0.16, fill: '#2a2624' };
    const all = [...lights, door];
    k.front2(MORTAR, 0, len, FOOT, 6.6, all);
    // the first window stands in a square frame with its corners cut
    const f = lights[0];
    const [a, b] = [f.x - 0.78, f.x + 0.78];
    k.bars(MARGIN, [{ p: [[a, 1.1], [a, 4.55], [a + 0.28, 4.9], [b - 0.28, 4.9], [b, 4.55], [b, 1.1]], w: 0.14, d: 0.07 }], 0, 0, 0);
    k.box(MARGIN, a - 0.1, b + 0.1, 0.98, 1.12, 0, 0.11);
    k.margin(f, 0.12, false);
    for (const o of lights.slice(1, 6)) k.margin(o, 0.13);
    const frame: Light = { x: f.x, y: 1, w: 1.7, h: 3.9 };
    k.rubble(0, len, -0.9, 6.45, [...all, frame]);
    // block with a sloping cap beside the small door, step before it
    k.box(MARGIN, 7.62, 8.12, FOOT, 0.92, 0, 0.42);
    k.quad(MARGIN, [7.56, 0.92, 0.5], [8.18, 0.92, 0.5], [8.18, 1.12, 0], [7.56, 1.12, 0]);
    k.quad(MARGIN, [7.56, 0.86, 0.5], [8.18, 0.86, 0.5], [8.18, 0.92, 0.5], [7.56, 0.92, 0.5]);
    k.box(MARGIN, 8.2, 8.95, 1.06, 1.18, 0, 0.1);
    k.box('#97907f', 8.1, 9.05, FOOT, -0.78, 0, 0.36);
    k.fine(() => { for (let x = 8.26; x < 8.9; x += 0.11) k.box('#1b1816', x, x + 0.01, -0.85, 1.02, -0.16, -0.152); k.ball('#a08a58', [8.82, 0.05, -0.12], 0.028, 8); });
    k.creeper(0.2, len, -0.9, () => 6.4, 34, 0, all);
    // ivy hangs from the eaves in one thick curtain, "Ruprechtskirche Vienna" seen from the north; longer toward the tower
    k.creeper(4, len, 4.4, () => 6.5, 60, 300, all);
    k.creeper(9.2, len, -0.9, () => 5, 40, 420, all);
    k.mats([[4.2, 6.15, 0.75, 0.5], [5.6, 6.0, 0.9, 0.62], [7.0, 5.8, 1.0, 0.85], [8.6, 5.65, 1.1, 1.0], [10.1, 5.75, 0.95, 0.9], [11.6, 5.5, 1.1, 1.2], [6.6, 5.0, 0.35, 0.5], [9.6, 4.7, 0.4, 0.55], [12.1, 4.0, 0.7, 0.9]], 0.3, len, 6.42, all);
    pipe(k, 0.12, 6.35, -0.9);
  });
  // the wall steps back to the tower
  k.front(NW, TOWER[2], (len) => { k.quad(MORTAR, [0, FOOT, 0], [len, FOOT, 0], [len, 7.85, 0], [0, 6.45, 0]); k.rubble(0, len, -0.9, 6.4, []); });
}

function choir(k: RubbleKit) {
  for (let i = 1; i < 7; i++) {
    const [a, b] = [RING[i], RING[i + 1]];
    k.front([a[0], a[1]], [b[0], b[1]], (len) => {
      const w = len > 2.5 ? 1.05 : 0.86;
      const o: Light = { x: len / 2, y: 1.5, w, h: 3.1, top: 'gothic', in: [w * 0.52, 1.9, 2.4], deep: 0.42 };
      const top = Math.min(a[2], b[2]);
      k.front2(MORTAR, 0, len, FOOT, top, [o], [[0, FOOT], [len, FOOT], [len, b[2]], [0, a[2]]]);
      k.margin(o, 0.14);
      k.rubble(0, len, -2.6, top - 0.15, [o]);
      k.box(MARGIN, 0, len, FOOT, -1.6, 0, 0.1);
      quoins(k, 0.01, 0.3, top - 0.3, 1);
      quoins(k, len - 0.01, 0.3, top - 0.3, -1);
      if (i > 4) k.creeper(0.1, len - 0.1, -1.5, () => top - 0.2, 26, i > 5 ? 500 : 120, [o]);
    });
  }
}

/** eaves line moved out by d */
const outward = (d: number): V3[] => RING.map(([x, z, y], i) => {
  const n = (p: number): V2 => { const [a, b] = [RING[p], RING[p + 1]]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
  const u = n(Math.max(0, i - 1));
  const v = n(Math.min(RING.length - 2, i));
  const q = Math.max(0.5, 1 + u[0] * v[0] + u[1] * v[1]);
  return [x + ((u[0] + v[0]) / q) * d, y - d * 0.72, z + ((u[1] + v[1]) / q) * d];
});

function roof(k: RubbleKit) {
  const e = outward(0.36);
  const te: V3 = [TOWER[1][0], RIDGE, TOWER[1][1]];
  const tn: V3 = [TOWER[2][0], 8.05, TOWER[2][1]];
  // a hand's breadth over the west gable
  const w = [0.12, 0.083];
  k.roof(TILE, [[e[0][0] - w[0], e[0][1], e[0][2] - w[1]], e[1], R2, [R1[0] - w[0], RIDGE, R1[2] - w[1]]]);
  for (let i = 1; i < 7; i++) k.roof(TILE, [e[i], e[i + 1], R2], 0.97 + 0.03 * (i % 2));
  k.roof(TILE, [e[7], e[8], tn, te, R2]);
  k.limb(LEAD, e[8], tn, 0.05, 0.05, 6);
  k.ridge('#8a5a45', [R1[0], RIDGE + 0.02, R1[2]], [R2[0], RIDGE + 0.02, R2[2]], 0.12);
  for (let i = 1; i < 8; i++) if (i !== 3) k.ridge('#805444', [e[i][0], e[i][1] + 0.05, e[i][2]], [R2[0], RIDGE, R2[2]], 0.09);
  k.limb(LEAD, [e[3][0], e[3][1] + 0.04, e[3][2]], [R2[0], RIDGE - 0.05, R2[2]], 0.07, 0.05, 6);
  // eaves: board, gutter with its hooks
  // every line of them is moved out from the wall as one ring, so the corners close
  const line = (d: number, drop: number): V3[] => outward(d).map(([x, , z], i) => [x, RING[i][2] - drop, z]);
  const strip = (t: Tint, p: V3[], q: V3[], s?: number) => { for (let i = 0; i + 1 < p.length; i++) k.quad(t, p[i], p[i + 1], q[i + 1], q[i], s); };
  strip('#6e6353', line(0, 0.24), line(0.34, 0.3), 0.7);
  const half = Array.from({ length: 7 }, (_, j) => { const t = Math.PI + (j / 6) * Math.PI; return line(0.42 + Math.cos(t) * 0.075, 0.29 - Math.sin(t) * 0.075); });
  k.smooth(() => { for (let j = 0; j < 6; j++) { strip(LEAD, half[j + 1], half[j]); strip(LEAD, half[j], half[j + 1], 0.6); } }, 40);
  // single tiles that were put in later, some paler, some redder
  patches(k, e[0], e[1], R2, [R1[0], RIDGE, R1[2]], 110, 1);
  patches(k, e[7], e[8], te, R2, 60, 0.8);
  k.front(SW, SE, () => { for (const x of [4.95, 14.2]) dormer(k, x, 6.3, 7.15); });
  k.front(NE, NW, () => { for (const x of [1.4, 9.4]) dormer(k, x, 6.6, 6.75); });
}

/** single tiles lying on the slope with eaves a–b and ridge d–c, a finger's breadth proud of it, up to `end` along the eaves */
function patches(k: RubbleKit, a: V3, b: V3, c: V3, d: V3, n: number, end: number) {
  const sub = (p: V3, q: V3): V3 => [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
  const unit = (p: V3): V3 => { const l = Math.hypot(...p); return [p[0] / l, p[1] / l, p[2] / l]; };
  const cross = (p: V3, q: V3): V3 => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  const along = unit(sub(b, a));
  const nor = unit(cross(along, sub(d, a)));
  const up = cross(nor, along);
  k.fine(() => {
    for (let i = 0; i < n; i++) {
      const [u, v] = [0.03 + k.rnd() * (end - 0.06), 0.02 + 0.9 * k.rnd()];
      const o = [0, 1, 2].map((j) => (a[j] * (1 - u) + b[j] * u) * (1 - v) + (d[j] * (1 - u) + c[j] * u) * v);
      const t: Tint = (['#6e4a3a', '#64493d', '#4d372e', '#7a5646', '#554640'] as Tint[])[Math.floor(k.rnd() * 5)];
      const q = (x: number, y: number, h: number): V3 => [o[0] + along[0] * x + up[0] * y + nor[0] * h, o[1] + along[1] * x + up[1] * y + nor[1] * h, o[2] + along[2] * x + up[2] * y + nor[2] * h];
      k.quad(t, q(0, 0, 0.022), q(0.17, 0, 0.022), q(0.17, 0.17, 0.014), q(0, 0.17, 0.014), 0.9 + 0.2 * k.rnd());
      k.quad(t, q(0, 0, 0), q(0.17, 0, 0), q(0.17, 0, 0.022), q(0, 0, 0.022), 0.85);
    }
  });
}

/** white dormer with a small window under a gable of boards */
function dormer(k: RubbleKit, x: number, eave: number, run: number) {
  const slope = (RIDGE - eave) / run;
  const z = -1.05;
  const y = eave + 1.05 * slope - 0.05;
  const W: Tint = '#d9d4c8';
  const hw = 0.46;
  const E = y + 0.86;
  const top = y + 1.32;
  k.at(0, 0, z, 0, () => {
    k.front2(W, 0, 0, 0, 0, [{ x, y: y + 0.24, w: 0.46, h: 0.46, deep: 0.12, fill: 'glass:#33383c' }], [[x - hw, y], [x + hw, y], [x + hw, E], [x, top], [x - hw, E]]);
    k.fine(() => {
      k.box('#6b6256', x - 0.012, x + 0.012, y + 0.24, y + 0.7, -0.11, -0.09);
      for (const s of [-1, 1]) k.box(W, Math.min(x + s * 0.23, x + s * 0.29), Math.max(x + s * 0.23, x + s * 0.29), y + 0.18, y + 0.76, 0, 0.03);
      k.box(W, x - 0.32, x + 0.32, y + 0.16, y + 0.22, 0, 0.06);
      k.box(W, x - 0.29, x + 0.29, y + 0.7, y + 0.76, 0, 0.03);
    });
    // cheeks and roof run back into the slope
    const back = (h: number) => -(h - y) / slope - 0.1;
    for (const s of [-1, 1]) {
      const c: V3[] = [[x + s * hw, y - 0.1, 0], [x + s * hw, E, back(E)], [x + s * hw, E, 0]];
      if (s > 0) k.tri(W, c[0], c[1], c[2], 0.9); else k.tri(W, c[0], c[2], c[1], 0.9);
      const o = hw + 0.13;
      const low = E - 0.1;
      const r: V3[] = [[x + s * o, low, 0.14], [x + s * o, low, back(low)], [x, top + 0.06, back(top + 0.06)], [x, top + 0.06, 0.14]];
      k.quad(TILE, r[0], ...((s > 0 ? [r[1], r[2], r[3]] : [r[3], r[2], r[1]]) as [V3, V3, V3]));
      // bargeboards and the closed side under the overhang
      k.slab(W, [[x + s * o, low - 0.07], [x + s * o, low], [x, top + 0.06], [x, top - 0.02]], 0.1, 0.15, true);
      k.quad('#8d867a', ...((s > 0 ? [r[3], r[2], r[1], r[0]] : [r[0], r[1], r[2], r[3]]).map(([a, b, c]): V3 => [a, b - 0.02, c]) as [V3, V3, V3, V3]), 0.7);
    }
    k.box(W, x - hw - 0.1, x + hw + 0.1, E - 0.06, E, 0, 0.12);
    k.ridge('#8a5a45', [x, top + 0.07, 0.12], [x, top + 0.07, back(top + 0.06)], 0.06);
  });
}

function gable(k: RubbleKit) {
  k.front([319.27, -659.74], SW, (len) => {
    const o: Light = { x: 0.72, y: 6.75, w: 0.5, h: 1.45, deep: 0.25, fill: '#231f1c' };
    k.front2(MORTAR, 0, len, FOOT, 0, [o], [[0, FOOT], [len, FOOT], [len, 6.2], [0, RIDGE - 0.12]]);
    k.margin(o, 0.07);
    k.fine(() => { for (const y of [7.1, 7.5, 7.9]) k.box('#14110f', o.x - 0.25, o.x + 0.25, y, y + 0.03, -0.24, -0.2); });
    const top = (x: number) => RIDGE - 0.35 - ((RIDGE - 6.3) * x) / len;
    k.rubble(0, len, 3.6, 13.6, [o], (x, y) => y < top(x) - 0.12);
    quoins(k, len - 0.01, 3.9, 5.9, -1);
    // edge of the roof: board and tin
    k.slab(LEAD, [[-0.05, RIDGE - 0.2], [len + 0.4, 5.85], [len + 0.4, 6.05], [-0.05, RIDGE + 0.03]], 0, 0.15, true);
  });
}

function tower(k: RubbleKit) {
  const TOP = 17.35;
  TOWER.forEach((a, f) => k.front(a, TOWER[(f + 1) % 4], (len) => {
    const c = f === 0 ? 2.62 : len / 2;
    const single: Light = { x: c, y: 15.2, w: 0.78, h: 1.55, top: 'round', deep: 0.5, fill: DARK };
    const pair = (y: number, h: number): Light[] => [-1, 1].map((s) => ({ x: c + s * 0.41, y, w: 0.58, h, top: 'round' as const, deep: 0.62, fill: DARK }));
    const rows = [pair(12.05, 1.55), ...(f === 1 ? [] : [pair(8.9, 1.6)])];
    const holes: Light[] = [single, ...rows.flat()];
    if (f === 0) holes.push({ x: 3.42, y: 6.75, w: 0.16, h: 0.45, deep: 0.3, fill: DARK });
    const door: Light = { x: 4.05, y: -0.95, w: 0.82, h: 1.95, top: 'round', deep: 0.3, fill: '#4a2f33' };
    if (f === 2) holes.push(door);
    // the walls lean in very slightly
    k.front2('#a0937d', 0, len, FOOT, TOP, holes);
    k.margin(single, 0.1);
    for (const p of rows) {
      const [y, h] = [p[0].y, p[0].h];
      // small column between the lights: base, shaft, block under the arches
      k.box(MARGIN, c - 0.12, c + 0.12, y, y + 0.1, -0.42, -0.1);
      k.lathe(MARGIN, [[0.1, y + 0.1], [0.1, y + 0.15], [0.07, y + 0.2], [0.066, y + h - 0.58], [0.1, y + h - 0.46]], c, -0.26, 12);
      k.slab(MARGIN, [[c - 0.1, y + h - 0.46], [c + 0.1, y + h - 0.46], [c + 0.13, y + h - 0.29], [c - 0.13, y + h - 0.29]], -0.6, -0.02);
      k.box(MARGIN, c - 0.8, c + 0.8, y - 0.09, y, 0, 0.05);
      // beams of the bell frame in the dark
      for (const s of [-1, 1]) k.box('#3b3128', c + s * 0.41 - 0.05, c + s * 0.41 + 0.05, y, y + h * 0.8, -0.6, -0.52);
    }
    // the top storey bears a coat of grey render; below it comes off and shows squared blocks, then rough stone
    let wander = 0;
    const line = Array.from({ length: 61 }, (_, i): V2 => { wander = wander * 0.93 + (k.rnd() - 0.5) * 0.3; return [0.012 + (i * (len - 0.024)) / 60, 14.6 + wander + 0.06 * k.rnd() + (i < 12 ? (12 - i) * 0.03 : 0)]; });
    const edge = (x: number) => line[Math.max(0, Math.min(60, Math.round((x / len) * 60)))][1];
    const coat: V2[] = [[0.012, TOP], ...line, [len - 0.012, TOP]];
    const arch = (o: Light, g: number): V2[] => { const r = o.w / 2 + g; const y = o.y + o.h - o.w / 2; return [[o.x - r, o.y - g], [o.x + r, o.y - g], ...Array.from({ length: 13 }, (_, i): V2 => { const t = (i * Math.PI) / 12; return [o.x + Math.cos(t) * r, y + Math.sin(t) * r]; })]; };
    k.sheet('#857c6d', coat, [arch(single, 0.1)], 0.014);
    k.fine(() => {
      let y = 10.4; while (y < 15) { const h = 0.16 + 0.17 * k.rnd(); for (let x = 0.05 + 0.2 * k.rnd(); x < len - 0.5; ) { const w = 0.35 + 0.4 * k.rnd(); if (y + h < edge(x) - 0.05 && x + w < len - 0.05 && k.rnd() > 0.38 && !holes.some((o) => x < o.x + o.w / 2 + 0.03 && x + w > o.x - o.w / 2 - 0.03 && y + h > o.y - 0.1 && y < o.y + o.h + 0.03)) k.box(k.rnd() > 0.5 ? '#aca18b' : '#a59983', x, x + w, y, y + h - 0.015, 0, 0.01, 0.94 + 0.1 * k.rnd()); x += w + 0.015; } y += h; }
    });
    k.rubble(0, len, f === 0 ? 4 : -1, 10.6, holes, (x, y) => Math.sin(x * 1.7 + y * 0.9 + f * 2) + Math.sin(y * 2.3 - x) > -0.55);
    quoins(k, 0.01, f === 2 ? -0.8 : 4, 14.2, 1);
    quoins(k, len - 0.01, f === 2 ? -0.8 : 4, 14.2, -1);
    if (f === 2) {
      // pedestal of Saint Rupert behind a low iron fence; the figure is a sculpture
      k.box('#b4a88f', 1.5, 2.6, FOOT, -0.75, 0.2, 1.3);
      k.box('#bfb39a', 1.62, 2.48, -0.75, 0.2, 0.32, 1.18);
      k.box('#a9a184', 1.5, 2.6, 0.2, 0.3, 0.2, 1.3);
      k.box('#a9a184', 1.62, 2.48, 0.3, 0.42, 0.32, 1.18);
      const rail = (x0: number, z0: number, x1: number, z1: number) => { for (const y of [-0.55, 0.12]) k.limb('#3c3733', [x0, y, z0], [x1, y, z1], 0.014, 0.014, 4); const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / 0.14); for (let i = 0; i <= n; i++) { const [x, z] = [x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n]; k.limb('#3c3733', [x, FOOT, z], [x, 0.18, z], 0.01, 0.009, 4); k.fine(() => k.lathe('#3c3733', [[0.012, 0.18], [0, 0.28]], x, z, 4)); } };
      rail(0.9, 1.75, 3.3, 1.75);
      rail(0.9, 0.05, 0.9, 1.75);
      rail(3.3, 0.05, 3.3, 1.75);
      k.margin(door, 0.12, false); k.creeper(0.1, len, -1, (x) => 13.6 + Math.sin(x * 3), 70, 1100, holes);
      k.mats([[len - 0.35, 6.4, 0.4, 2.3], [len - 0.5, 10.6, 0.5, 1.5], [len - 1.2, 8.2, 0.9, 0.6], [1.0, 8.1, 0.9, 0.55], [0.4, 10, 0.4, 1.8], [len / 2, 12.9, 1.5, 0.5], [0.9, 5.2, 0.8, 1.2], [len - 1.3, 4.2, 1, 1.1]], 0.05, len - 0.03, 14, holes, 130); }
    if (f === 3) { k.creeper(0.1, len, 0, (x) => 14 + Math.sin(x * 2.4), 80, 1000, holes); k.mats([[0.35, 8.6, 0.4, 2.6], [0.6, 5.0, 0.6, 1.4], [len - 0.45, 7.2, 0.5, 1.9], [1.6, 8.2, 0.9, 0.5], [len - 1.1, 10.9, 0.9, 0.5], [2.2, 4.4, 1.1, 0.9], [len - 0.9, 3.6, 0.8, 1.1]], 0.05, len - 0.03, 13.6, holes, 130); }
    if (f === 0) k.creeper(0.1, 2.2, 4.4, (x) => 13.4 - x * 2, 34, 260, holes);
    if (f === 1) k.creeper(2.8, len, 9.5, (x) => 13.2 + Math.sin(x * 3), 24, 200, holes);
  }));
  // roof that flares out at the foot
  const [cx, cz] = [(TOWER[0][0] + TOWER[2][0]) / 2, (TOWER[0][1] + TOWER[2][1]) / 2];
  const prof: Array<[number, number]> = [[1.17, TOP - 0.06], [1.04, TOP + 0.3], [0.9, TOP + 0.85], [0.74, TOP + 1.75], [0.55, TOP + 3.2], [0.34, TOP + 5.1], [0.13, TOP + 7.0], [0.03, TOP + 7.8]];
  const q = (i: number, j: number): V3 => [cx + (TOWER[i % 4][0] - cx) * prof[j][0], prof[j][1], cz + (TOWER[i % 4][1] - cz) * prof[j][0]];
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j + 1 < prof.length; j++) k.quad(TILE, q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1));
    for (let j = 0; j + 1 < prof.length; j++) k.ridge('#805444', [q(i, j)[0], q(i, j)[1] + 0.02, q(i, j)[2]], q(i, j + 1), 0.07);
    // soffit of boards, edge of tin
    const inn: V3 = [TOWER[i][0], TOP - 0.02, TOWER[i][1]];
    const next: V3 = [TOWER[(i + 1) % 4][0], TOP - 0.02, TOWER[(i + 1) % 4][1]];
    k.quad('#5d5346', q(i + 1, 0), q(i, 0), inn, next, 0.7);
    const [a, b] = [q(i, 0), q(i + 1, 0)];
    k.limb(LEAD, a, b, 0.045, 0.045, 6);
  }
  // green cross with two bars on a knob
  const G: Tint = '#6f9a86';
  k.at(cx, TOP + 7.7, cz, 0.55, () => {
    k.lathe(G, [[0.14, -0.35], [0.08, 0], [0.05, 0.1]], 0, 0, 8);
    k.ball(G, [0, 0.22, 0], 0.12, 10);
    k.limb(G, [0, 0.3, 0], [0, 1.75, 0], 0.035, 0.028, 6);
    for (const [y, w] of [[1.05, 0.36], [1.38, 0.24]]) { k.limb(G, [-w, y, 0], [w, y, 0], 0.028, 0.028, 6); for (const s of [-1, 1]) k.ball(G, [s * w, y, 0], 0.05, 6); }
    k.ball(G, [0, 1.8, 0], 0.05, 6);
  });
}

/** white chamber before the tower: low walls, notice boards of the parish, hipped roof against the gable */
function chamber(k: RubbleKit) {
  const [A, B]: V2[] = [[314.29, -660.87], [311.44, -656.55]];
  const N: V2 = [315.22, -660.32];
  const W: Tint = '#e4e1d8';
  const E = 3.8;
  k.front(A, B, (len) => {
    k.sheet(W, [[0, FOOT], [len, FOOT], [len, E], [0, E]], [], 0);
    bench2(k, len);
    // three boards with the thoughts of the parish on them, in aluminium frames
    for (const c of [len - 0.85, len - 2.25, len - 3.65]) {
      k.box('#b9b9b5', c - 0.55, c + 0.55, 1.6, 3.3, 0, 0.04);
      k.box('#e9e8e2', c - 0.51, c + 0.51, 1.64, 3.26, 0.03, 0.045);
      k.fine(() => { for (let i = 0; i < 17; i++) { if (i === 3 || i === 9) continue; const w = i < 2 ? 0.7 : 0.45 + 0.4 * k.rnd(); k.box('#8e8c86', c - 0.42, c - 0.42 + w, 3.08 - i * 0.085, 3.08 - i * 0.085 + (i < 2 ? 0.035 : 0.014), 0.045, 0.047); } });
    }
    cornice(k, len);
  });
  k.front(B, SW, (len) => {
    k.front2(W, 0, len, FOOT, E, [{ x: 2.36, y: 2.32, w: 1.0, h: 1.36, in: [0.66, 2.6, 0.98], deep: 0.34, fill: '#1d1a18' }]);
    k.fine(() => { for (let x = 2.1; x < 2.66; x += 0.09) k.limb('#38332e', [x, 2.6, -0.28], [x, 3.58, -0.28], 0.009, 0.009, 5); });
    k.box('#6d5a48', 2.03, 2.07, 2.6, 3.58, -0.34, -0.3);
    k.box('#6d5a48', 2.65, 2.69, 2.6, 3.58, -0.34, -0.3);
    bench(k, 0, len, 0.72, 0.62);
    cornice(k, len);
  });
  k.front(N, A, (len) => k.sheet(W, [[0, FOOT], [len, FOOT], [len, E], [0, E]], [], 0));
  k.front([318.21, -658.16], N, (len) => k.sheet(W, [[0, FOOT], [len, FOOT], [len, E], [0, E]], [], 0));
  // roof: short ridge running to the gable
  const e: V3[] = [[314.05, E + 0.02, -661.3], [311.0, E + 0.02, -656.68], [315.2, E + 0.02, -653.8], [318.3, E + 0.02, -658.4]];
  const [r, s]: V3[] = [[314.3, 5.75, -657.55], [316.75, 5.75, -656.0]];
  const T: Tint = 'tile:#94604a';
  k.roof(T, [e[0], e[1], r]);
  k.roof(T, [e[1], e[2], s, r]);
  k.roof(T, [e[3], e[0], r, s]);
  k.ridge('#94604a', r, s, 0.085);
  k.ridge('#94604a', e[1], r, 0.08);
  k.ridge('#94604a', e[0], r, 0.08);
  k.limb(LEAD, [s[0], s[1], s[2]], e[2], 0.05, 0.05, 6);
  for (const [a, b] of [[e[0], e[1]], [e[1], e[2]]]) { k.limb(LEAD, [a[0], a[1] - 0.05, a[2]], [b[0], b[1] - 0.05, b[2]], 0.06, 0.06, 8); }
  k.deck('#5d5346', e.map(([x, , z]): V2 => [x, z]), E - 0.02);
  // boards under the eaves, seen from the square
  const [e0, e1, e2, e3] = e.map(([x, , z]): V3 => [x, E - 0.03, z]);
  k.quad('#8d8578', e3, e2, e1, e0);
}
const bench2 = (k: RubbleKit, len: number) => bench(k, 0, len, 0.5, 0.72);
function cornice(k: RubbleKit, len: number) {
  k.mould('#e4e1d8', [[0, 0], [len, 0]], [[0, 3.5], [0.04, 3.54], [0.1, 3.66], [0.2, 3.72], [0.2, 3.79], [0, 3.8]]);
}

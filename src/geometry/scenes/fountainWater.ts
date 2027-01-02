/**
 * How the water of each fountain runs, in the statue's own metres and after the photographs in reference/photos.
 * The outlines of the basins are in basins.json, made by sculpture/basins.ts.
 */

type V3 = [number, number, number];

export interface Jet {
  from: V3;
  /** metres per second */
  v: V3;
  /** at the spout, in metres */
  r?: number;
  /** share of the way after which it falls into drops */
  breaks?: number;
  /** 0 clear .. 1 white */
  white?: number;
  /** drops that fly with it */
  spray?: number;
  /** maximum radius of the rings where a narrow trough catches the jet */
  rings?: number;
  /** height where it ends, when that is not a basin */
  to?: number;
  /** instead of gravity: water that runs down a surface */
  a?: V3;
}

export interface Fountain {
  /** colour at the edge and in the middle, one pair for all basins or one per basin */
  water: [string, string] | Array<[string, string]>;
  jets?: Jet[];
  lively?: number;
  /** x, z, radius of what stands in the lowest basin */
  island?: [number, number, number];
}

const RAD = Math.PI / 180;
const around = (n: number, turn: number, r: number, y: number, out: number, up: number, more: Partial<Jet> = {}): Jet[] =>
  Array.from({ length: n }, (_, i) => {
    const a = ((i + turn) / n) * 2 * Math.PI;
    return { from: [Math.sin(a) * r, y, Math.cos(a) * r], v: [Math.sin(a) * out, up, Math.cos(a) * out], ...more };
  });
/** strands side by side between two points */
const curtain = (n: number, a: V3, b: V3, v: V3, more: Partial<Jet> = {}): Jet[] =>
  Array.from({ length: n }, (_, i) => {
    const t = n > 1 ? i / (n - 1) : 0.5, odd = Math.sin(i * 7.3 + a[0] * 5);
    return {
      from: [0, 1, 2].map((k) => a[k] + (b[k] - a[k]) * t + (k === 1 ? 0 : odd * 0.012)) as V3,
      v: [v[0] + (b[0] - a[0]) * (t - 0.5) * 0.5 + odd * 0.05, v[1], v[2] * (1 + odd * 0.18)] as V3,
      r: 0.008 + 0.004 * odd,
      breaks: 0.3 + 0.15 * odd,
      spray: 6,
      ...more,
    };
  });

/** Drops all along the rim of the three-lobed bowl that the tritons carry. */
const danubiusDrips = (): Jet[] =>
  [[0, 1.38, 0.47, -58, 58], [0.64, 1.02, 0.49, 14, 118], [-0.64, 1.02, 0.49, -118, -14]].flatMap(([x, z, r, a, b]) => {
    const n = Math.round(((b - a) * RAD * r) / 0.085);
    return Array.from({ length: n + 1 }, (_, i): Jet => {
      const t = (a + ((b - a) * i) / n) * RAD, odd = Math.sin(i * 7.3 + x * 5);
      return { from: [x + Math.sin(t) * r, 2.79, z + Math.cos(t) * r], v: [Math.sin(t) * 0.08, 0, Math.cos(t) * 0.08], r: 0.004 + 0.001 * odd, breaks: 0, white: 0.8, spray: 11 };
    });
  });

const operaBowls: Fountain = {
  water: [['#7f8a7e', '#59675d'], ['#7f8a7e', '#66736a'], ['#7f8a7e', '#66736a']],
  jets: [...around(8, 0.5, 2.1, 3.04, 0.5, 0.05, { r: 0.009, breaks: 0.35, spray: 10 }), ...around(6, 0.5, 0.97, 5.87, 0.5, 0.05, { r: 0.007, breaks: 0.25, spray: 12 })],
  island: [0, 0, 1.3],
};

const lapisWater = (): Jet[] => {
  const out: Jet[] = [];
  // down the boulder, whose girth is close to a parabola
  for (let i = 0; i < 44; i++) {
    const a = (i / 44) * 2 * Math.PI, e = 2 / 2.6;
    const dir: [number, number] = [Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** e, Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** e];
    out.push({ from: [dir[0] * 0.44, 4.14, dir[1] * 0.44], v: [dir[0] * 0.64, -1.45, dir[1] * 0.64], a: [dir[0] * -0.42, -0.1, dir[1] * -0.42], r: 0.05, breaks: 1.6, white: 0.5, to: 0.82, spray: 0 });
  }
  // over the steps, whose corners are round
  for (const [w, d, r, y0, y1] of [[1.42, 1.86, 0.42, 0.56, 0.78], [1.78, 2.4, 0.5, 0.32, 0.56], [2.2, 3.0, 0.6, 0.22, 0.32]]) {
    const n = Math.round((w + d) * 8);
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) / n) * 2 * Math.PI, s = Math.sin(a), c = Math.cos(a);
      const k = Math.min(w / Math.max(1e-6, Math.abs(s)), d / Math.max(1e-6, Math.abs(c)));
      let [x, z] = [s * k, c * k];
      const [ex, ez] = [Math.abs(x) - (w - r), Math.abs(z) - (d - r)];
      if (ex > 0 && ez > 0) {
        const f = r / Math.hypot(ex, ez);
        [x, z] = [Math.sign(x) * (w - r + ex * f), Math.sign(z) * (d - r + ez * f)];
      }
      const l = Math.hypot(x, z);
      out.push({ from: [x + (x / l) * 0.02, y1 + 0.012, z + (z / l) * 0.02], v: [(x / l) * 0.18, -0.25, (z / l) * 0.18], r: 0.05, breaks: 1.6, white: 0.7, to: y0 + 0.01, spray: 0 });
    }
  }
  // it wells up at the top
  out.push(...around(9, 0.2, 0.12, 4.12, 0.7, 1.1, { r: 0.03, breaks: 0.6, white: 1, to: 4.1, spray: 5 }));
  return out;
};

const rotenturm: Fountain = {
  water: ['#3d4646', '#262d2e'],
  jets: [
    { from: [0, 0.68, 0], v: [0, 5.6, 0], r: 0.018, breaks: 0.55, white: 0.9, spray: 70 },
    ...around(6, 0, 0, 0.68, 0.3, 5.1, { r: 0.007, breaks: 0.4, white: 0.6, spray: 12 }),
  ],
  lively: 1.3,
};

const BOWLS: [string, string] = ['#8d8d66', '#6f7050'];

const tritonPool: Fountain = { water: ['#686e4f', '#364532'], island: [0, 0, 1.22], lively: 0.79 };

// Each bronze lion issues one coherent stream. Its mouth is 0.93 m
// from the pillar axis, 1.08 m above the water (Leopoldsbrunnen, 5.jpg).
const graben: Fountain = {
  water: ['#b6cfce', '#8ba9ab'], island: [0, 0, .9],
  jets: around(2, .5, .93, 2.535, 1.87, .22, { r: .018, breaks: .74, white: .63, spray: 12, rings: .5 }),
};

export const FOUNTAINS: Record<string, Fountain> = {
  'mt-triton-hofmann': tritonPool,
  'mt-triton-haerdtl': tritonPool,
  'mt-triton-lap': tritonPool,
  'mt-triton-elder': tritonPool,
  pinguine: { water: ['#625b40', '#353724'], lively: 1.15, island: [0.2, 0.2, 0.16] },
  donauweibchen: { water: ['#b2c0b9', '#86938e'], lively: 0.5 },
  quelle: { water: ['#968e74', '#675c46'] },
  hannakenbrunnen: { water: ['#aaa38b', '#78735c'] },
  volksgartenbrunnen: { water: ['#a6b0a3', '#68776d'], lively: 1.2 },
  'volksgartenbrunnen-becken': { water: ['#878862', '#515c3e'], island: [0, 0, 1.05], lively: 0.72 },
  // Jar mouths and inclinations from the carved figures. The water
  // falls just inside the lip of the 1.36 m deep receiving trough.
  'elisabeth-brunnen': {
    water: ['#9f9f85', '#666b57'],
    jets: [
      { from: [-1.371, 3.152, 0.398], v: [0.709, -0.866, 0.943], r: 0.011, breaks: 0.89, white: 0.12, spray: 4, rings: 0.32 },
      { from: [1.452, 3.351, 0.571], v: [-0.222, -0.244, 0.682], r: 0.012, breaks: 0.87, white: 0.14, spray: 5, rings: 0.28 },
    ],
  },
  'elisabeth-schale': {
    water: ['#a1aa98', '#677669'], lively: 1.2,
    jets: [{ from: [0, 1.98, 0], v: [0.046, 2.6, 0.034], r: 0.013, breaks: 0.46, white: 0.24, spray: 14, rings: 0.39 }],
  },
  donnerbrunnen: {
    water: ['#a3d6d0', '#6faaa9'], lively: 1.18,
    jets: [
      { from: [-0.16, 3.62, 1.0], v: [0, 1.6, 0.9], r: .02, breaks: .52, white: .71, spray: 19 },
      { from: [1.46, 3.42, 0.06], v: [1.3, 1.5, 0], r: .02, breaks: .52, white: .71, spray: 19 },
      { from: [0.28, 3.36, -0.9], v: [0.1, 1.6, -1.1], r: .02, breaks: .52, white: .71, spray: 19 },
      { from: [-1.48, 3.42, -0.08], v: [-1.3, 1.5, 0], r: .02, breaks: .52, white: .71, spray: 19 },
      { from: [3.2, 1.71, -2.08], v: [0.1, 0, 0.7], r: .016, breaks: .68, white: .57, spray: 6 },
      { from: [-2.1, 1.65, 2.78], v: [0.5, 0, 0.1], r: .016, breaks: .68, white: .57, spray: 6 },
    ],
    island: [0, 0, 1.1],
  },
  danubius: { water: ['#5c605a', '#393e3b'], jets: danubiusDrips() },
  josefsbrunnen: graben,
  leopoldsbrunnen: graben,
  // The bright arcs clear the rust-stained ledges on all four lobes.
  austriabrunnen: {
    water: ['#938858', '#504e39'], lively: 0.94, island: [0, 0, 0.88],
    jets: around(4, 0, 0.904, 2.035, 1.69, 0.12, { r: 0.022, breaks: 0.49, white: 0.69, spray: 39, rings: 0.62 }),
  },
  andromedabrunnen: {
    water: ['#717965', '#3e483e'],
    jets: [{ from: [0, 1.5, 0.37], v: [0.04, 0, 0.81], r: 0.011, spray: 15, rings: 0.31 }],
  },
  donaunixenbrunnen: { water: [['#54402d', '#21180f'], ['#5a4c38', '#40362a']], jets: around(3, 0, 0.76, 1.87, 0.15, -0.1, { r: 0.012, breaks: 0.6, spray: 10 }), island: [0, 0, 0.45] },
  // The little spout in the mask, below the seated Kastalia.
  'uni-kastalia': {
    water: ['#898c75', '#515955'], lively: 0.36,
    jets: [{ from: [0.01, -0.68, 0.84], v: [0, -0.22, 0.94], r: 0.008, white: 0.14, spray: 3, breaks: 0.9, rings: 0.26 }],
  },
  tuchmacher: { water: ['#828a78', '#646e60'], jets: around(4, 0.5, 0.465, 2.165, 0.5, 0.05, { r: 0.009, breaks: 0.75, spray: 6, rings: 0.29 }), island: [0, 0, 0.36] },
  'opernbrunnen-e': operaBowls,
  'opernbrunnen-w': operaBowls,
  'macht-land': {
    water: ['#4d463a', '#29261f'],
    lively: 1.5,
    jets: [
      ...curtain(5, [0.42, 1.95, 1.82], [0.66, 1.95, 1.82], [0.05, 0.1, 0.4], { white: 0.7 }),
      ...curtain(4, [-0.24, 1.72, 1.8], [0.04, 1.72, 1.8], [0, 0.1, 0.35], { white: 0.6 }),
    ],
  },
  'macht-see': {
    water: ['#3d9c8f', '#1c7468'],
    lively: 1.5,
    jets: [
      ...curtain(7, [0.02, 1.2, 2.0], [0.38, 1.2, 2.0], [0, 0.3, 0.7], { white: 0.8 }),
      ...curtain(4, [-1.12, 0.9, 2.0], [-0.88, 0.9, 2.0], [-0.1, 0.3, 0.6], { white: 0.6 }),
    ],
  },
  schweizerhof: {
    water: ['#4a4c44', '#2c2f2a'],
    jets: Array.from({ length: 7 }, (_, i) => ({ from: [0.02, 1.27, 0.46] as V3, v: [(i - 3) * 0.07, 0, 0.35 - Math.abs(i - 3) * 0.03] as V3, r: 0.01, breaks: 0.6, white: 0.75, spray: 6 })),
  },
  'triton-nymphe': {
    water: ['#3c452e', '#161c14'],
    jets: [
      { from: [-0.28, 2.5, 0.28], v: [-2.3, 1.2, 2.6], r: 0.014, breaks: 0.55, spray: 34 },
      { from: [0.35, 2.0, -0.5], v: [2.0, 0.9, -2.2], r: 0.012, breaks: 0.55, spray: 28 },
    ],
    island: [0, 0, 1.6],
    lively: 0.8,
  },
  'fleischmarkt-brunnen': rotenturm,
  'ertlgasse-brunnen': rotenturm,
  moses: { water: ['#87917f', '#5f6c62'], jets: [{ from: [0, 1.93, -0.6], v: [0, 0.1, -0.5], r: 0.01, breaks: 0.6, spray: 10 }], island: [0, 0, 0.7], lively: 0.8 },
  sarepta: {
    water: ['#6d6e5e', '#4a4c41'],
    jets: [
      { from: [0, 2.5, 0.88], v: [0.05, 0, 0.32], r: 0.011, breaks: 0.5, spray: 12 },
      { from: [-0.6, 0.98, 1.02], v: [0, 0, 0.2], r: 0.007, breaks: 1.2, spray: 2 },
    ],
  },
  'palmenhaus-brunnen': {
    water: [['#536038', '#384423'], ['#46532d', '#2c3817']],
    lively: 0.48,
    jets: Array.from({ length: 75 }, (_, i) => {
      const a = Math.PI * ((i + 1.5) / 77), odd = Math.sin(i * 5.7);
      return { from: [Math.cos(a) * 1.6, 0.86, 0.2 + Math.sin(a) * 1.03] as V3, v: [Math.cos(a) * 0.12, 0, Math.sin(a) * 0.12] as V3, r: 0.005 + 0.0031 * odd, breaks: 0.65 + 0.3 * odd, white: 0.28, spray: 1, rings: 0.13 };
    }),
  },
  'delphin-links': { water: BOWLS, jets: [...curtain(2, [-1.13, 3.08, 0.35], [-1.13, 3.08, 0.5], [-0.12, 0, 0.05], { r: 0.005 }), { from: [0.35, 3.08, 0.78], v: [0, 0, 0.12], r: 0.005, breaks: 0.2, spray: 8 }], lively: 0.7 },
  'delphin-rechts': { water: BOWLS, jets: [{ from: [-0.3, 3.08, 0.79], v: [0, 0, 0.12], r: 0.006, breaks: 0.35, spray: 8 }], lively: 0.7 },
  wasserwellen: { water: ['#7d8a96', '#66737f'], jets: lapisWater(), lively: 1.4 },
  vermaehlungsbrunnen: { water: ['#8f9684', '#6b7566'] },
  herkules: {
    water: [],
    jets: [
      { from: [0.21, 2.3, 0.06], v: [0, 7.4, 0.1], r: 0.026, breaks: 0.5, white: 1, spray: 150, to: 0.3 },
      // it falls back in lumps and drops, most of them to one side
      ...Array.from({ length: 16 }, (_, i): Jet => {
        const a = i * 2.4, out = 0.12 + 0.045 * i;
        return { from: [0.21 + Math.sin(a) * 0.05, 5 - 0.03 * i, 0.12], v: [Math.sin(a) * out + 0.15, 0.4, Math.cos(a) * out + 0.35], r: i % 4 ? 0.005 : 0.011, breaks: 0, white: 1, spray: 24, to: 0.3 };
      }),
    ],
  },
};

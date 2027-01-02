/**
 * Compare the silhouette of the packed Pestsäule with the four views
 * in sculpture/scans/README.md. Each calibrated 3x4 camera maps local
 * metres to homogeneous pixels. Each row records y, left and right x.
 * The view angle, unobserved depth and crop correction are estimates.
 * Test the visible cloud tiers, with all their figures in place.
 */
import { readFileSync } from 'node:fs';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { statueBytes } from '../src/geometry/statueBytes.ts';

const survey = [
  {
    view: 'East',
    camera: [
      [-38.417020317, 1.116301426, -40.486889871, 516.783319146],
      [-31.095331108, -50.084957265, 14.883006309, 1120.791214657],
      [-0.029974662, 0.002694506, 0.014346626, 1.0]
    ],
    rows: [
      [718, 383, 652],
      [684, 404, 639],
      [605, 423, 607],
      [572, 425, 601],
      [543, 427, 593],
      [485, 468, 572],
      [454, 469, 564],
      [425, 450, 566],
      [407, 460, 551],
      [350, 469, 576]
    ]
  },
  {
    view: 'Leopold',
    camera: [
      [47.559678034, 5.95353825, -44.978294369, 451.435208511],
      [-17.744254734, -54.840225037, -28.840296251, 1248.206724835],
      [-0.015538366, 0.007399544, -0.025254996, 1.0]
    ],
    rows: [
      [810.439, 294.39, 580.122],
      [756.756, 330.756, 581.854],
      [718.659, 348.073, 562.805],
      [659.78, 368.854, 552.415],
      [625.146, 374.049, 548.951],
      [566.268, 361.927, 542.024],
      [512.585, 417.341, 531.634],
      [465.829, 412.146, 533.366],
      [424.268, 419.073, 519.512],
      [367.122, 441.585, 498.732]
    ]
  },
  {
    view: 'Son',
    camera: [
      [21.41406042, 10.945878701, -99.014646511, 452.192504019],
      [-58.275034248, -76.406498393, -25.045542671, 1624.670785278],
      [-0.039462219, 0.014167753, -0.016960139, 1.0]
    ],
    rows: [
      [958, 291, 676],
      [902, 334, 659],
      [845, 349, 644],
      [815, 334, 617],
      [760, 350, 609],
      [705, 350, 611],
      [668, 359, 613],
      [606, 417, 559],
      [555, 392, 547],
      [524, 371, 560],
      [452, 411, 544],
      [395, 426, 580]
    ]
  },
  {
    view: 'Father',
    camera: [
      [14.139604637, 0.933446434, 37.023018123, 266.222050392],
      [21.168856668, -35.052125192, -3.424569891, 770.912827231],
      [0.029833688, 0.004869294, -0.004826314, 1.0]
    ],
    rows: [
      [502, 163, 328],
      [481, 167, 324],
      [440, 184, 319],
      [414, 198, 325],
      [376, 209, 317],
      [340, 213, 307],
      [311, 230, 310],
      [272, 234, 302],
      [234, 225, 301],
      [205, 224, 306]
    ]
  }
];

const read = name => readFileSync(new URL('../public/data/' + name, import.meta.url));
const record = JSON.parse(read('statues.json')).find(r => r.id === 'pestsaeule');
await MeshoptDecoder.ready;
for (const [level, lod] of record.lods.entries()) {
  const file = level ? read('statues.bin').subarray(lod.off) : read('statues/pestsaeule.bin');
  const buffer = statueBytes(file, lod);
  const p = new Int16Array(buffer, 0, 4 * lod.n);
  const index = new (lod.wide ? Uint32Array : Uint16Array)(buffer, 16 * lod.n, lod.i);
  for (const { view, camera, rows } of survey) {
    const [x, y, w] = camera.map(([a, b, c, d]) => {
      const values = new Float64Array(lod.n);
      const origin = a * lod.c[0] + b * lod.c[1] + c * lod.c[2] + d;
      for (let i = 0; i < lod.n; i++) {
        values[i] = origin + lod.s * (a * p[4 * i] + b * p[4 * i + 1] + c * p[4 * i + 2]);
      }
      return values;
    });
    for (let i = 0; i < lod.n; i++) {
      x[i] /= w[i];
      y[i] /= w[i];
    }
    const errors = [];
    for (const [row, left, right] of rows) {
      let lo = Infinity, hi = -Infinity, zLo, zHi, iLo, iHi;
      for (let i = 0; i < index.length; i += 3) {
        // Intersect both edges so that open boundaries also count.
        for (let j = 0; j < 3; j++) {
          const a = index[i + j], b = index[i + (j + 1) % 3];
          if ((y[a] < row) === (y[b] < row)) continue;
          const t = (row - y[a]) / (y[b] - y[a]);
          const u = x[a] + t * (x[b] - x[a]);
          const depth = 1 / ((1 - t) / w[a] + t / w[b]);
          if (u < lo) { lo = u; zLo = depth; iLo = a; }
          if (u > hi) { hi = u; zHi = depth; iHi = a; }
        }
      }
      for (const [u, target, depth] of [[lo, left, zLo], [hi, right, zHi]]) {
        const scale = Math.hypot(...camera[0].slice(0, 3).map((v, k) => v - target * camera[2][k]));
        errors.push(100 * Math.abs(u - target) * depth / scale);
        if (process.argv.includes("--rows")) {
          const vertex = u === lo ? iLo : iHi;
          const xyz = lod.c.map((v, k) => (v + lod.s * p[4 * vertex + k]).toFixed(3));
          console.log(view, row, u === lo ? "left" : "right", ((u - target) * depth * 100 / scale).toFixed(1), "cm along image x, vertex", ...xyz);
        }
      }
    }
    const mean = errors.reduce((a, b) => a + b, 0) / errors.length;
    console.log(level ? 'far' : 'near', view, errors.length, 'edges, mean cm', mean.toFixed(1));
    if (!(mean < 15)) process.exitCode = 1;
  }
}

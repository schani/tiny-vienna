import { panels } from '../kit/eastPrint.ts';
import { grain } from '../kit/westFit.ts';
import { studio, finish, brass, till } from '../kit/east.ts';
import { cream, details, mirror } from '../kit/west.ts';
import { glass, pane } from '../kit/westFit.ts';
import type { Matrix4 } from 'three';
import type { Interior, Thing } from '../types.ts';

export function room(layer: 'all' | 'display' | 'rear' = 'all'): Interior {
  const s = studio('altmann', 'Altmann & Kühne', 'w185832579', 4.2, 3.73, Math.fround(5.55), 3.024906, 3.3, 0.02);
  const { at, box, oval, print, round, shell, strip, rand, jitter } = s;
  const { ring, rod, curve } = details(s);
  const wood = { ...finish(0xffffff, 0.28), map: 'interiors/altmann/walnut.png' },
    dark = finish(0x382117, 0.22);
  const papers = Array.from({ length: 8 }, (_, i) => ({
    ...finish(0xffffff, 0.38),
    map: 'interiors/altmann/paper' + i + '.png',
  }));
  const chocolate = [0x52271d, 0x341914, 0x885036, 0xf6e5bb, 0xd7a592].map((c) => finish(c, 0.24));
  shell(0xf2e6cd, 0x8d7152, 0xe8ceb0, [-1.46, 0.23, 1.53], [-0.53, -2.57, -4.53], 271);
  // A pleated paper cup surrounds each piece. The garnish follows its flavour.
  function bonbon(i: number) {
    round(cream, 0, 0.009, 0, 0.014, 0.018, 0.021, 12);
    for (let k = 0; k < 10; k++) round(cream, 0.018 * Math.cos(k * 0.62832), 0.013, 0.018 * Math.sin(k * 0.62832), 0.002, 0.014, 0.003, 4);
    if (i === 3) box(brass, 0, 0.019, 0, 0.026, 0.019, 0.026, 0.003);
    else oval(chocolate[i], 0, 0.018, 0, 0.016, 0.012, 0.016, 10);
    if (i === 2) oval(cream, 0, 0.03, 0, 0.007, 0.004, 0.005, 8);
    else if (i !== 3) round(i === 4 ? cream : brass, 0, 0.031, 0, 0.003, 0.003, 0.003, 6);
  }
  function pack(i: number, w = 0.194, h = 0.091, d = 0.149) {
    box(papers[i], 0, h * 0.39, 0, w, h * 0.78, d, 0.002);
    box(papers[i], 0, h * 0.89, 0, w + 0.004, h * 0.22, d + 0.004, 0.002);
    box(brass, 0, h * 0.775, d / 2 + 0.002, w, 0.003, 0.002, 0.0006);
    print('label', 0, h * 0.41, d / 2 + 0.0006, w * 0.42, h * 0.46);
  }
  function chest(x: number, y: number, z: number, i: number, n: number, yaw: number) {
    at(x, y, z, yaw, () => {
      const h = n * 0.076;
      box(papers[i], 0, h + 0.012, 0, 0.252, 0.024, 0.197);
      box(papers[i], 0, h / 2, -0.092, 0.242, h, 0.012);
      for (const t of [-1, 1]) box(papers[i], t * 0.116, h / 2, 0, 0.012, h, 0.182);
      for (let j = 0; j < n; j++) {
        const dz = j === 0 ? 0.131 : 0.004;
        box(brass, 0, j * 0.076 + 0.006, dz, 0.218, 0.012, 0.168, 0.001);
        for (const t of [-1, 1]) box(papers[i], 0.105 * t, j * 0.076 + 0.041, dz, 0.007, 0.058, 0.165, 0.001);
        box(papers[i], 0, j * 0.076 + 0.04, dz + 0.085, 0.218, 0.068, 0.01);
        print('label', -0.054, j * 0.076 + 0.04, dz + 0.0903, 0.081, 0.036);
        oval(brass, 0, j * 0.076 + 0.048, dz + 0.095, 0.009);
        if (!j)
          for (let k = 0; k < 5; k++)
            for (let l = 0; l < 3; l++) at((k - 2) * 0.041, 0.012, dz + 0.054 - l * 0.048, jitter(0.25), () => bonbon((i + k + l) % 5));
      }
    });
    for (let j = 0; j < n; j++) {
      const r = (j ? 0.004 : 0.131) + 0.103;
      ring(brass, x + r * Math.sin(yaw), y + 0.032 + j * 0.076, z + r * Math.cos(yaw), 0.016, 0.002, 0, 20);
    }
  }
  // Retain the placement matrices themselves. The kit batches identical
  // shapes, so a box in the window can share a mesh with stock at the back.
  const display = new Set<Matrix4>();
  let start = new Map<Thing, number>();
  function begin() {
    start = new Map(s.room.things.map(t => [t, t.places?.length ?? 0]));
  }
  function end() {
    for (const t of s.room.things)
      for (const m of t.places?.slice(start.get(t) ?? 0) ?? []) display.add(m);
  }
  begin();
  // Front display in the left-hand opening. Clear walking line along the right.
  box(wood, -0.48, 0.26, -0.555, 2.04, 0.52, 0.994, 0.015);
  for (const y of [0.051, 0.458, 0.51]) box(brass, -0.48, y, -0.055, 2.035, 0.012, 0.012);
  for (let k = 0; k < 3; k++) {
    box(wood, -0.48, 0.557 + 0.222 * k, -0.24 - 0.311 * k, 2.035, 0.072, 0.307);
    if (k) box(dark, -0.48, 0.52 + 0.111 * k, -0.24 - 0.311 * k, 2.023, 0.222 * k, 0.297);
  }
  for (let j = 0; j < 3; j++) {
    const x = -1.114 + j * 0.641;
    chest(x, 0.815, -0.597, [2, 0, 1][j], j === 1 ? 4 : 3, jitter(0.073));
    for (const t of [-1, 1])
      for (let k = 0; k < (j === 1 ? 2 : 3); k++)
        at(x + t * 0.197 + jitter(0.005), 1.037 + 0.09 * k, -0.877, jitter(0.136), () =>
          pack((4 * j + k + (t < 0 ? 0 : 2)) % 8, 0.17, 0.09),
        );
    at(x, 0.593, -0.245, jitter(0.088), () => {
      box(papers[j], 0, 0.017, 0, 0.264, 0.034, 0.2);
      box(brass, 0, 0.035, 0, 0.251, 0.003, 0.193);
      for (let a = 0; a < 5; a++)
        for (let b = 0; b < 4; b++) at(0.047 * (a - 2), 0.037, 0.046 * (b - 1.5), jitter(0.18), () => bonbon((a + b * j + 2) % 5));
    });
    for (let t of [-1, 1]) at(x + t * 0.224, 0.593, -0.241, jitter(0.1), () => pack(4 + j, 0.141, 0.087, 0.137));
  }
  // Satin ties around two upright sample boxes with loose loops.
  for (const x of [-1.114, 0.168]) {
    box(papers[5], x, 1.176, -0.852, 0.171, 0.278, 0.079);
    box(brass, x, 1.176, -0.81, 0.016, 0.278, 0.006, 0.002);
    for (const t of [-1, 1])
      curve(brass, 0.006, [x, 1.311, -0.81], [x + 0.051 * t, 1.347, -0.813], [x + 0.062 * t, 1.325, -0.807], [x, 1.31, -0.801]);
  }
  // Recessed walnut front with two brass fillets and a central enamel plaque.
  for (let k = -1; k <= 1; k++) {
    const x = -0.48 + k * 0.656;
    box(dark, x, 0.264, -0.054, 0.606, 0.309, 0.009);
    box(wood, x, 0.264, -0.047, 0.583, 0.284, 0.007);
    for (const t of [-1, 1]) {
      box(brass, x + t * 0.287, 0.264, -0.042, 0.004, 0.268, 0.003, 0.0008);
      box(brass, x, 0.264 + t * 0.134, -0.042, 0.575, 0.004, 0.003, 0.0008);
    }
  }
  for (const x of [-1.446, 0.477]) for (const z of [-0.18, -0.786]) rod(brass, [x, 1.4, z], [x, 3.73, z], 0.009);
  for (const y of [1.44, 1.971]) {
    pane(s, -0.484, y + 0.0085, -0.49, 1.957, 0.632, 0, -Math.PI / 2);
    const edge = finish(0x35664b, .115, .12);
    box(edge, -.484, y+.0045, -.171, 1.957, .008, .006, .001);
    box(brass, -.484, y+.0005, -.175, 1.956, .001, .002, .0004);
    for(const x of [-1.46,.492])box(edge,x,y+.0045,-.49,.004,.008,.632,.001);
    strip(-0.484, y - 0.034, -0.292, 1.84, 422);
    for (let j = -3; j <= 3; j++) {
      const i = (j + 4 + (y > 1.5 ? 2 : 0)) % 8;
      if (j % 3 === 0 && y > 1.5) continue;
      at(-0.485 + j * 0.259, y + 0.0085, -0.452 + jitter(0.022), jitter(0.15), () => {
        for (let k = 0; k < (j % 2 ? 2 : 1); k++)
          at(jitter(0.005), k * 0.099, 0, jitter(0.061), () => pack((i + k) % 8, 0.209, 0.099, 0.166));
      });
    }
  }
  // Display shopping bags. Two raised cord handles on each.
  for (const x of [-1.228, 0.275]) {
    box(papers[x < 0 ? 6 : 0], x, 2.152, -0.48, 0.228, 0.345, 0.141);
    for (const z of [-0.548, -0.412]) detailsBag(x, z);
  }
  function detailsBag(x: number, z: number) {
    curve(brass, 0.004, [x - 0.057, 2.324, z], [x - 0.047, 2.41, z], [x, 2.438, z], [x + 0.047, 2.41, z], [x + 0.057, 2.324, z]);
  }
  end();
  // Stock cases have continuous brass nosings and glass sliding doors.
  function cabinet(w: number) {
    box(wood, 0, 1.52, -0.185, w, 3.04, 0.078);
    box(wood, 0, 0.429, 0.026, w, 0.858, 0.344);
    box(dark, 0, 0.896, 0.063, w, 0.076, 0.463);
    box(wood, 0, 2.985, 0.032, w, 0.124, 0.36);
    strip(0, 2.887, 0.137, w - 0.216, 88);
    for (let j = 0; j < 3; j++) box(brass, 0, 2.944 + j * 0.039, 0.216, w, 0.008, 0.009);
    for (const t of [-1, 1]) {
      box(dark, t * 0.39, 0.42, 0.226, 0.612, 0.559, 0.012);
      box(wood, t * 0.39, 0.42, 0.235, 0.575, 0.529, 0.009);
      for (const u of [-1, 1]) box(brass, t * 0.39, 0.42 + u * 0.251, 0.241, 0.534, 0.004, 0.003, 0);
    }

    for (const t of [-1, 1]) box(wood, t * (w / 2 - 0.024), 1.93, 0.012, 0.046, 1.992, 0.316);
    for (let j = 0; j < 5; j++) {
      const y = 0.959 + j * 0.384;
      box(glass, 0, y, 0, w - 0.093, 0.015, 0.293);
      if (j > 0) strip(0, y - 0.031, 0.127, w - 0.18, 66);
      box(brass, 0, y, 0.15, w - 0.084, 0.012, 0.008, 0.001);
      for (let k = -3; k <= 3; k++) {
        if (rand() < 0.021) continue;
        const i = Math.floor(8 * rand()),
          n = 2 + Math.floor(3 * rand());
        if (j === 0 && k % 2 === 0) {
          const x = k * 0.218;
          round(glass, x, y + 0.105, 0, 0.081, 0.195, 0.08, 24);
          round(brass, x, y + 0.211, 0, 0.083, 0.017);
          for (let p = 0; p < 25; p++) {
            const a = p * 2.39996;
            oval(chocolate[p % 5], x + 0.052 * Math.cos(a), y + 0.03 + 0.0061 * p, 0.052 * Math.sin(a), 0.019, 0.018, 0.018, 8);
          }
          continue;
        }
        if ((j + k) % 3 === 0) {
          const x = k * 0.218;
          round(papers[i], x, y + 0.085, 0, 0.085, 0.155);
          round(papers[(i + 2) % 8], x, y + 0.177, 0, 0.088, 0.029);
          round(brass, x, y + 0.161, 0, 0.089, 0.004);
          continue;
        }
        for (let l = 0; l < n; l++)
          at(k * 0.218 + jitter(0.004), y + 0.0075 + l * 0.082, jitter(0.016), jitter(0.058), () => pack(i, 0.182, 0.082));
      }
    }
    for (const t of [-1, 1]) {
      box(wood, t * 0.39, 0.433, 0.211, 0.728, 0.716, 0.026);
      oval(brass, t * 0.077, 0.69, 0.245, 0.018);
      box(brass, t * 0.084, 1.673, 0.194, 0.009, 0.218, 0.018, 0.002);
      box(brass, t * 0.38 - 0.371, 1.93, 0.186, 0.009, 1.94, 0.009);
    }
  }
  for (const t of [-1, 1]) for (let j = 0; j < 3; j++) at(t * 1.873, 0, -0.855 - j * 1.646, (-t * Math.PI) / 2, () => cabinet(1.64));
  for (const x of [-0.828, 0.828]) at(x, 0, -5.309, 0, () => cabinet(1.65));
  for (const t of [-1, 1]) {
    for (let j = 0; j < 3; j++) pane(s, t * 1.695, 1.93, -0.855 - j * 1.646, 1.536, 1.94, (-t * Math.PI) / 2);
    pane(s, t * 0.828, 1.93, -5.131, 1.536, 1.94);
  }
  box(wood, 0, 3.304, -5.35, 3.33, 0.52, 0.316);
  // Slender brass rail and a cornice at both sides of the aisle.
  for (const t of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      const z = -0.855 - j * 1.646;
      for (const x of [1.646, 1.678]) rod(brass, [t * x, 1.009, z - 0.79], [t * x, 1.009, z + 0.79], 0.006);
      for (const q of [-0.75, 0, 0.75]) rod(brass, [t * 1.663, 0.935, z + q], [t * 1.663, 1.015, z + q], 0.008);
    }
    box(wood, t * 1.881, 3.59, -2.76, 0.384, 0.181, 5.485);
    box(brass, t * 1.678, 3.538, -2.76, 0.024, 0.018, 5.485);
  }
  // A glass-topped sales island with a tray of each assortment.
  box(wood, -0.4, 0.452, -3.394, 2.28, 0.904, 0.804);
  box(brass, -0.4, 0.911, -3.394, 2.302, 0.014, 0.823);
  for (let j = -3; j <= 3; j++)
    for (let l = 0; l < 2; l++) {
      const x = -0.4 + j * 0.318,
        z = -3.394 + (l - 0.5) * 0.349;
      box(dark, x, 0.934, z, 0.301, 0.032, 0.316);
      for (let i = 0; i < 6; i++)
        for (let k = 0; k < 6; k++) at(x + (i - 2.5) * 0.047, 0.95, z + (k - 2.5) * 0.049, jitter(0.1), () => bonbon((j + l + 5) % 5));
    }
  for (const x of [-1.51, 0.71]) for (const z of [-3.79, -3]) round(brass, x, 1.076, z, 0.014, 0.315);
  box(glass, -0.4, 1.244, -3.394, 2.307, 0.021, 0.852);
  pane(s, -0.4, 1.073, -2.975, 2.297, 0.313);
  strip(-0.4, 1.206, -3.07, 2.11, 469);
  till(s, 0.265, 1.255, -3.481);
  for (let i = -1; i <= 1; i++)
    for (let j = 0; j <= 1 - i; j++)
      at(-0.946 + i * 0.232, 1.255 + j * 0.091, -3.343 + jitter(0.027), jitter(0.16), () => pack((i + 4) % 8));
  for (const t of [-1, 1]) {
    box(mirror, t * 2.06, 3.39, -2.77, 0.055, 0.57, 5.42);
    for (let k = 0; k < 3; k++) box(k === 1 ? brass : wood, t * (2.04 - 0.024 * k), 3.098 + 0.032 * k, -2.77, 0.087, 0.032, 5.47);
  }
  for (const z of [-1.61, -3.62]) {
    rod(brass, [0, 3.73, z], [0, 3.028, z], 0.009);
    ring(brass, 0, 3.008, z, 0.299, 0.018);
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3,
        x = 0.299 * Math.cos(a),
        Z = z + 0.299 * Math.sin(a);
      rod(brass, [0, 3.028, z], [x, 3.008, Z], 0.009);
      oval({ ...cream, glow: [4, 3, 1.7] }, x, 3.099, Z, 0.064, 0.093, 0.064, 16);
    }
    s.room.lamps.push({ kind: 'ball', at: [0, 2.986, z], r: 0.21, lm: 790, color: [1, 0.74, 0.43] });
  }
  begin();
  // Miniature vanity chests. Mirror, side compartments and loop handles.
  for (let j = 0; j < 3; j++) {
    const x = -1.114 + j * 0.641,
      y = 0.839 + (j === 1 ? 4 : 3) * 0.076,
      z = -0.635,
      i = [2, 0, 1][j];
    oval(papers[i], x, y + 0.118, z, 0.112, 0.131, 0.026, 32);
    oval(mirror, x, y + 0.134, z + 0.025, 0.088, 0.088, 0.005, 36);
    ring(brass, x, y + 0.134, z + 0.029, 0.089, 0.004, 0, 44);
    for (const t of [-1, 1])
      at(x + t * 0.081, y, z + 0.086, 0, () => {
        box(papers[i], 0, 0.038, 0, 0.078, 0.076, 0.083);
        box(brass, 0, 0.075, 0, 0.081, 0.005, 0.086);
        oval(brass, 0, 0.034, 0.044, 0.007);
      });
  }
  // Rose tins, layered cheeks of petals on mint enamel.
  function rose(x: number, y: number, z: number, r: number) {
    round(0xb5c878, x, y + 0.027, z, r, 0.054, r, 28);
    round(brass, x, y + 0.053, z, r + 0.002, 0.005, r + 0.002, 28);
    oval(0xd3dc90, x, y + 0.056, z, r, 0.016, r, 24);
    for (let j = 0; j < 9; j++) {
      const a = j * 2.4;
      at(x + 0.011 * Math.cos(a), y + 0.073, z + 0.011 * Math.sin(a), a, () =>
        oval(j % 2 ? 0xb01b31 : 0xd8313b, 0, 0, 0, 0.011, 0.005, 0.006, 8),
      );
    }
    for (const t of [-1, 1]) at(x + 0.026 * t, y + 0.071, z + 0.01, t * 0.58, () => oval(0x446738, 0, 0, 0, 0.014, 0.003, 0.006, 8));
  }
  // Independent shifts keep the stock behind the window unchanged.
  for (const upper of [false,true]) {
    const n=upper?2:5;
    for(let k=-n;k<=n;k++){
      if(upper&&k===0)continue;
      const t=k*2.31+(upper?2.82:.47);
      at(-.48 + k*(upper?.168:.149)+.008*Math.sin(t),upper?1.9795:1.4485,
        -.255+.011*Math.cos(t),.69*Math.sin(t*1.43),()=>rose(0,0,0,.062));
    }
  }
  // Bright satin bows sit on the upper shelf.
  for (let k = -2; k <= 2; k++) {
    const x = -0.48 + k * 0.258,
      y = 1.98,
      z = -0.664;
    const satin = finish([0x632875, 0xd7a52b, 0x911538, 0x355958, 0xa72539][k + 2], 0.24, 0.28);
    at(x, y, z, 0, () => {
      pack((k + 6) % 8, 0.177, 0.147, 0.123);
      box(satin, 0, 0.074, 0.065, 0.029, 0.148, 0.006);
      box(satin, 0, 0.15, 0, 0.029, 0.006, 0.137);
    });
    for (const t of [-1, 1]) {
      curve(
        satin,
        0.007,
        [x, y + 0.156, z],
        [x + 0.049 * t, y + 0.209, z - 0.016],
        [x + 0.078 * t, y + 0.181, z + 0.021],
        [x, y + 0.156, z + 0.007],
      );
      curve(satin, 0.006, [x, y + 0.156, z], [x + 0.059 * t, y + 0.147, z + 0.071], [x + 0.086 * t, y + 0.091, z + 0.076]);
    }
  }
  end();
  for (let j = -3; j <= 3; j++)
    for (let k = 0; k < 10; k++)
      box([0x926d48, 0xa67750, 0xad885a][(j + k + 3) % 3], j * 0.599, 0.002, -0.277 - k * 0.554, 0.597, 0.004, 0.552, 0.001);
  for (const l of s.room.lamps)
    if (l.kind === 'strip') l.color = [1, 0.674, 0.39];
    else if (l.kind === 'disc') l.beam = 33;
  // Silhouettes along the pale frieze in the Travel Europe interior.
  for (const t of [-1, 1])
    for (let j = 0; j < 3; j++)
      at(t * 1.859, 3.278, -0.855 - j * 1.646, (-t * Math.PI) / 2, () => {
        box(cream, 0, 0, 0, 1.64, 0.423, 0.049);
        panels(s, 'frieze', 5, 1, 0, 0, 0.025, 1.621, 0.394);
      });
  begin();
  // Tilted sample lids with a praline in each cup.
  for (const x of [-1.382, -0.799, -0.151, 0.439]) {
    at(
      x,
      0.852,
      -0.561,
      jitter(0.042),
      () => {
        box(papers[x < -0.5 ? 6 : 0], 0, 0, 0, 0.172, 0.034, 0.263);
        box(brass, 0, 0.018, 0, 0.162, 0.003, 0.251);
        for (let i = -1; i <= 1; i++)
          for (let j = -2; j <= 2; j++) at(i * 0.049, 0.02, j * 0.047, jitter(0.136), () => bonbon((i + j + 5) % 5));
      },
      0.15,
    );
  }
  end();
  // Fluted ceiling roses and wiring to the pendant canopies.
  for (const z of [-1.61, -3.62]) {
    for (let k = 0; k < 4; k++) round(k % 2 ? cream : brass, 0, 3.721 - k * 0.014, z, 0.19 - 0.039 * k, 0.014);
    ring(brass, 0, 3.722, z, 0.251, 0.006);
  }
  for (let j = 0; j < 8; j++) box(0xb59b7a, 0, 3.728, -0.39 - j * 0.676, 3.369, 0.004, 0.006, 0);
  for (const x of [-1.287, 1.287]) for (let i = 0; i < 10; i++) box(dark, x, 3.726, -1.453 - i * 0.021, 0.368, 0.008, 0.01, 0);
  grain(s, 'walnut', 0.128);
  if (layer !== 'all') {
    s.room.things = s.room.things.flatMap(t => {
      if (t.surface.clear && layer === "rear") return [t];
      const show = t.places?.filter(m => display.has(m)) ?? [];
      if (!show.length) return layer === 'rear' ? [t] : [];
      if (layer === 'display') return [{ ...t, places: show }];
      const keep = t.places!.filter(m => !display.has(m));
      const shadow = { ...t, places: show, surface: { ...t.surface, indirectOnly: true } };
      return keep.length ? [{ ...t, places: keep }, shadow] : [shadow];
    });
  }
  return s.room;
}

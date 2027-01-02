import { CylinderGeometry } from 'three';
import { studio, finish, till, brass, type Finish } from '../kit/east.ts';
import { fittings, veneer } from '../kit/eastFit.ts';
export function room() {
  const s = studio('dombuchhandlung', 'Facultas Dombuchhandlung', 'r2253273', 8.8, 3.97, 9.557, 8.558566, 3.3, 0.02);
  const { at, box, round, print, pose, put, rand, jitter, strip } = s,
    f = fittings(s);
  const walnut = veneer(0x542f22),
    dark = veneer(0x38241e),
    white = finish(0xfff5df, 0.691),
    paper = finish(0xe9debd, 0.808),
    steel = finish(0xc0bcb5, 0.248, 0.756);
  const wraps = [0xb03924, 0x18354a, 0x2d7061, 0xd17933, 0x673146, 0x292e36, 0xf1dbc3, 0xe0b753, 0xe8e5d7, 0xc4c6b3, 0xfdf7ed, 0xf3f0e2];
  s.shell(white, 0xc5b297, white, [], []);
  // Shallow plaster barrel vaults between the piers.
  for (let j = -1; j <= 1; j++) {
    const x = j * 2.932;
    put('vault', () => new CylinderGeometry(2.147, 2.147, 9.548, 72, 1, true, -0.751, 1.502), white, pose(x, 1.794, -4.78, 0, -Math.PI / 2));
    for (const z of [-1.025, -3.42, -5.782, -8.176]) {
      round(steel, x, 3.801, z, 0.005, 0.272);
      round(0xf6f2e5, x, 3.616, z, 0.09, 0.11, 0.058);
      round({ ...white, glow: [1.6, 1.21, 0.83] }, x, 3.559, z, 0.083, 0.005);
      s.room.lamps.push({ kind: 'disc', at: [x, 3.54, z], to: [0, -1, 0], beam: 47, r: 0.078, color: [1, 0.83, 0.667], lm: 625 });
    }
  }
  for (const side of [-1, 1])
    for (const z of [-2.247, -5.62, -8.467]) {
      const x = side * 1.466;
      box(white, x, 2.832, z, 0.451, 1.434, 0.655);
      box(walnut, x, 1.054, z, 0.493, 2.086, 0.692);
      for (let j = 1; j < 13; j++) box(dark, x, j * 0.158, z + 0.347, 0.49, 0.006, 0.002, 0);
      box(steel, x, 2.106, z, 0.512, 0.018, 0.705);
      box(steel, x, 2.927, z + 0.349, 0.108, 0.117, 0.042);
      box(steel, x, 2.941, z + 0.443, 0.018, 0.019, 0.162);
      round(steel, x, 2.891, z + 0.517, 0.079, 0.103, 0.05);
      round({ ...white, glow: [1.68, 1.211, 0.81] }, x, 2.837, z + 0.517, 0.068, 0.005);
      s.room.lamps.push({ kind: 'disc', at: [x, 2.825, z + 0.517], to: [0, -1, -0.22], beam: 39, r: 0.057, lm: 135, color: [1, 0.8, 0.624] });
      for (let j = 0; j < 3; j++) print('s' + (j + 4), x, 2.55 - j * 0.132, z + 0.328, 0.405, 0.096);
    }
  function volume(i: number, w: number, h: number, t: number, face = true) {
    const cover = wraps[i % wraps.length];
    box(paper, 0, h / 2, 0, w - 0.005, h - 0.005, t - 0.004, 0.001);
    for (const a of [-1, 1]) box(cover, 0, h / 2, a * (t / 2 - 0.001), w, h, 0.002, 0.0007);
    box(cover, -w / 2 + 0.001, h / 2, 0, 0.004, h, t, 0.0019);
    if (face) {
      print('cover' + (i % 18), 0, h / 2, t / 2 + 0.0002, w - 0.002, h - 0.002);
      for (const a of [-1, 1]) box(0xc8b691, w / 2 - 0.0024, h / 2, a * t * 0.192, 0.0005, h - 0.006, 0.0005, 0);
      box(brass, -w / 2 - 0.0012, h * 0.82, 0, 0.0006, 0.004, t - 0.002, 0);
    }
  }
  function shelves(w: number, bay: number) {
    box(dark, 0, 1.322, -0.153, w, 2.12, 0.04);
    box(walnut, 0, 0.13, 0.02, w, 0.26, 0.382);
    for (const x of [-w / 2 + 0.014, w / 2 - 0.014]) box(walnut, x, 1.376, 0.021, 0.028, 2.232, 0.321);
    for (let j = 0; j < 6; j++) {
      const y = 0.27 + j * 0.346;
      box(white, 0, y, 0.028, w - 0.056, 0.024, 0.322);
      let u = -w / 2 + 0.038;
      while (u < w / 2 - 0.074) {
        const front = rand() < 0.154 && u < w / 2 - 0.237,
          wd = front ? 0.166 : 0.02 + rand() * 0.039,
          h = 0.177 + rand() * 0.133,
          i = Math.floor(rand() * 90);
        if (u + wd > w / 2 - 0.034) break;
        at(u + wd / 2, y + 0.012, 0.049 + jitter(0.03), jitter(0.021), () => {
          if (front) volume(i, wd, h, 0.038);
          else {
            const c = wraps[i % 12],
              ink = i % 12 > 5 ? 0x432833 : 0xeeddba;
            box(c, 0, h / 2, 0, wd, h, 0.163, 0);
            box(paper, 0, h + 0.0005, -0.002, wd - 0.004, 0.001, 0.153, 0);
            for (let l = 0; l < 4; l++)
              box(ink, 0, l === 3 ? 0.023 : h - 0.022 - l * 0.011, 0.082, wd * (l === 2 ? 0.44 : 0.722), 0.005, 0.001, 0);
          }
        });
        u += wd + 0.003;
      }
    }
    box(white, 0, 2.365, 0.036, w - 0.056, 0.17, 0.345);
    at(0, 2.364, 0.247, 0, () => box(white, 0, 0, 0, w - 0.036, 0.217, 0.016), -0.385);
    print('s' + (bay % 8), 0, 2.347, 0.282, 0.39, 0.093, -0.385);
    f.tube(0, 2.267, 0.202, w - 0.099, 259);
  }
  for (let i = -3; i <= 3; i++) at(i * 1.234, 0, -9.357, 0, () => shelves(1.226, i + 4));
  for (const a of [-1, 1])
    for (let j = 0; j < 6; j++) at(a * 4.209, 0, -1.951 - j * 1.21, (-a * Math.PI) / 2, () => shelves(1.204, j + (a + 1)));
  function display(w: number, id: number) {
    box(dark, 0, 0.292, 0, w, 0.584, 0.812);
    box(walnut, 0, 0.31, 0.414, w - 0.029, 0.532, 0.015);
    for (const x of [-w / 2 + 0.029, 0, w / 2 - 0.029]) box(white, x, 0.315, 0.431, 0.018, 0.532, 0.017);
    const levels = id === 2 ? 2 : 3;
    for (let j = 0; j < levels; j++) {
      const y = 0.59 + j * 0.246,
        z = 0.278 - 0.271 * j;
      box(walnut, 0, y + 0.096, z - 0.013, w - 0.036, 0.199, 0.244);
      box(white, 0, y + 0.21, z, w + 0.008, 0.028, 0.266);
      const n = Math.floor(w / 0.208);
      for (let k = 0; k < n; k++) {
        const i = (id * 3 + k * 7 + j * 5 + Math.floor(rand() * 4)) % 18,
          x = ((k - (n - 1) / 2) * (w - 0.053)) / n;
        at(x, y + 0.224, z + 0.015, jitter(0.077), () => {
          const t = 0.021 + 0.013 * rand(),
            h = 0.207 + 0.087 * rand();
          if ((k + j + id) % 4 === 0 || rand() < 0.192) {
            const count = 2 + Math.floor(rand() * 4);
            for (let b = 0; b < count; b++)
              at(jitter(0.004), t * (b + 0.5), 0.105, jitter(0.047), () => volume(i, 0.153, 0.221, t), -Math.PI / 2);
          } else {
            box(steel, 0, 0.079, -0.063, 0.014, 0.155, 0.009);
            at(0, 0.008, 0.049, 0, () => volume(i, 0.156 + rand() * 0.022, h, t), -0.304 + jitter(0.056));
          }
        });
      }
      for (let b = -1; b <= 1; b++) {
        const x = b * w * 0.349;
        box(white, x, y + 0.194, z + 0.13, 0.141, 0.046, 0.008);
        print('s' + ((j + id + b + 1) % 8), x, y + 0.194, z + 0.1342, 0.139, 0.044);
      }
      box(brass, 0, y + 0.233, z + 0.126, w, 0.018, 0.007);
      if (j < levels - 1) strip(0, y + 0.441, z + 0.079, w - 0.04, 177 * w);
    }
    box(walnut, 0, 0.716, -0.419, w, 0.349, 0.03);
    if (levels === 3) box(walnut, 0, 1.013, -0.419, w, 0.245, 0.03);
    if (levels === 2) {
      box(white, 0, 0.817, -0.269, w, 0.043, 0.272);
      for (let k = -3; k <= 3; k++) {
        const n = k === 0 ? 16 : 6 + Math.round(rand() * 4);
        for (let j = 0; j < n; j++)
          at(0.237 * k + jitter(0.014), 0.852 + j * 0.027, -0.165, jitter(0.079), () => volume(k + 6, 0.173, 0.213, 0.027), -Math.PI / 2);
        if (k === 0 || Math.abs(k) === 2) at(0.237 * k, 0.842 + n * 0.027, -0.227, -0.117 * k, () => volume(k + 6, 0.174, 0.288, 0.032), -0.143);
      }
    }
    for (const a of [-1, 1])
      for (let j = 0; j < levels; j++) {
        box(white, a * (w / 2 - 0.01), 0.686 + j * 0.246, 0.278 - 0.271 * j, 0.016, 0.198, 0.219);
      }
    for (let i = 0; i < 10; i++) box(veneer(0x78472d), 0, 0.064 + i * 0.053, 0.4219, w - 0.037, 0.002, 0.001, 0);
    print('shop', 0, 0.343, 0.441, 0.486, 0.093);
    for (const a of [-1, 1]) print('s' + ((id + (a + 1)) % 8), a * w * 0.305, 0.346, 0.441, 0.222, 0.054);
  }
  for (const [x, w, i] of [
    [-2.853, 2.678, 1],
    [-0.403, 1.874, 2],
    [2.854, 2.683, 4],
  ])
    at(x, 0, -0.517, 0, () => display(w, i));
  for (let i = 0; i < 2; i++) at(-2.796, 0, -3.338 - i * 2.635, Math.PI / 2, () => display(1.962, 5 + i));
  at(2.829, 0, -4.096, -0.155, () => {
    box(white, 0, 0.472, 0, 1.915, 0.944, 0.776);
    box(walnut, 0, 0.968, 0, 1.986, 0.048, 0.842);
    till(s, 0.368, 0.992, -0.043);
    for (let j = 0; j < 3; j++) box(dark, -0.187, 0.196 + j * 0.253, 0.389, 0.726, 0.144, 0.008, 0.003);
    for (let j = 0; j < 6; j++) at(-0.594, 0.992 + 0.013 + j * 0.026, 0.197, jitter(0.11), () => volume(8, 0.164, 0.237, 0.026), -Math.PI / 2);
    for (const a of [-1, 1]) round(steel, a * 0.465, 3.01, 0, 0.004, 1.309);
    box(white, 0, 2.304, 0, 1.251, 0.313, 0.038);
    print('s8', 0, 2.304, 0.0195, 1.242, 0.301);
  });
  for (const x of [-2.85, -0.4, 2.86]) {
    f.tube(x, 2.917, -0.38, 1.669, 429);
    for (const a of [-1, 1]) round(steel, x + a * 0.769, 3.213, -0.38, 0.004, 0.557);
  }
  for (const a of [-1, 1])
    at(a * 4.343, 0, -0.657, (-a * Math.PI) / 2, () => {
      box(walnut, 0, 1.398, 0, 1.249, 2.786, 0.103);
      for (let k = -1; k <= 1; k++)
        for (let j = 0; j < 3; j++) {
          const x = k * 0.323,
            y = 1.551 + j * 0.373;
          box(white, x, y, 0.061, 0.312, 0.354, 0.02);
          print('cover' + (k + 5 * j + 2), x, y, 0.072, 0.193, 0.284);
        }
      f.tube(0, 2.546, 0.183, 1.112, 267);
    });
  for (const [x, w] of [
    [-2.866, 2.62],
    [2.858, 2.61],
  ]) {
    box(walnut, x, 2.692, -1.239, w, 0.311, 0.063);
    box(white, x, 2.556, -1.202, w, 0.021, 0.015);
    for (let k = 0; k < 3; k++) print('s' + (k + (x < 0 ? 3 : 0)), x + (k - 1) * 0.781, 2.684, -1.206, 0.238, 0.058);
    for (const a of [-1, 1]) round(steel, x + a * 0.916, 3.208, -1.239, 0.004, 0.726);
  }
  for (const [x, z] of [
    [-3.684, -2.217],
    [3.563, -2.813],
    [0.526, -7.52],
  ]) {
    round(steel, x, 0.806, z, 0.015, 1.608);
    round(dark, x, 0.036, z, 0.174, 0.051);
    round({ ...white, glow: [1.46, 1.147, 0.662] }, x, 1.61, z, 0.182, 0.328, 0.121);
    s.room.lamps.push({ kind: 'ball', at: [x, 1.425, z], lm: 174, r: 0.067, color: [1, 0.74, 0.414] });
  }
  const photo = 'https://cdn.prod.website-files.com/5f1dac05cea92f56480833d9/5f68b46138ac6c2c486e6e6d_Dombuchhandlung%202.jpg';
  s.room.boards = {
    shop: { photo },
    s: { photo },
  };
  return s.room;
}

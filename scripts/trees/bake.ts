/**
 * Grows the trees of the district and draws their leaves and bark -> public/data/trees/. Run with node, from anywhere:
 *   node scripts/trees/bake.ts [trees] [leaves] [boughs] [barks] [tufts] [litter] [species …]     without a word: all of it
 * Needs ImageMagick. The scans it draws from lie in reference/trees (see credits.json there); TREES names another folder.
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deserialize, serialize } from 'node:v8';
import { Worker } from 'node:worker_threads';
import { MeshoptEncoder } from 'meshoptimizer/encoder';
import { JOINT, POINT, SHOOT, type Head, type Model } from '../../src/geometry/flora/format.ts';
import { grow } from './grow.ts';
import type { One } from './growOne.ts';
import { BARKS, LITTER, LYING, MODELS, SPRAYS, TUFTS } from './species.ts';
import { drawSpray, type Scan, type Spray } from './twigs.ts';

const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = join(HERE, '../..'), OUT = join(ROOT, 'public/data/trees'), FROM = process.env.TREES ?? join(ROOT, 'reference/trees');
const words = process.argv.slice(2), jobs = words.filter((w) => ['trees', 'leaves', 'boughs', 'barks', 'tufts', 'litter'].includes(w)), only = words.filter((w) => !jobs.includes(w));
const doing = (w: string) => !jobs.length || jobs.includes(w);
mkdirSync(OUT, { recursive: true });
await MeshoptEncoder.ready;
const LAYERS = Object.entries(SPRAYS).filter(([name]) => !LYING.includes(name)).map(([name, { span, needles, scans }]) => ({ name, span, bare: needles || name === 'taxus' || name === 'bloom' || name === 'candle' || name === 'panicle' || !scans.length ? 0 : 1 }));

if (doing('trees')) {
  const models: Model[] = [], parts: Uint8Array[] = [];
  let at = 0;
  const pack = (d: Uint8Array, n: number, size: number): [number, number] => {
    const out = MeshoptEncoder.encodeVertexBuffer(d, n, size), pad = new Uint8Array((out.length + 3) & ~3);
    pad.set(out);
    parts.push(pad);
    at += pad.length;
    return [at - pad.length, out.length];
  };
  // a tree whose recipe is the same as last time is not grown again
  const KEPT = join(ROOT, 'node_modules/.cache/trees'), recipe = readFileSync(join(HERE, 'grow.ts'), 'utf8') + readFileSync(join(HERE, 'growOne.ts'), 'utf8');
  mkdirSync(KEPT, { recursive: true });
  const queue = MODELS.flatMap((m, k) => Array.from({ length: m.variants }, (_, v) => {
    const hash = createHash('md5').update(recipe + JSON.stringify([m.seed, v, m.habit, Array.from({ length: 21 }, (_, i) => m.habit.shape(i / 20))])).digest('hex');
    return { m, k, v, file: join(KEPT, hash), one: null as One | null };
  }));
  const left = queue.filter((q) => {
    if (existsSync(q.file)) q.one = deserialize(readFileSync(q.file)) as One;
    return !q.one;
  }).sort((a, b) => b.m.habit.r - a.m.habit.r);
  await Promise.all(Array.from({ length: Math.min(4, left.length) }, async () => {
    const w = new Worker(join(HERE, 'growOne.ts'));
    for (let q; (q = left.shift()); ) {
      const { k, v } = q;
      q.one = await new Promise<One>((done, fail) => (w.once('message', done), w.once('error', fail), w.postMessage([k, v])));
      writeFileSync(q.file, serialize(q.one));
      w.removeAllListeners('error');
    }
    await w.terminate();
  }));
  for (const { m, one } of queue) {
    const { shoots, points, joints, branches } = one!, n = shoots.length / SHOOT, k = points.length / POINT, j = joints.length / JOINT, a = pack(shoots, n, SHOOT), b = pack(points, k, POINT), c = pack(joints, j, JOINT);
    models.push({ kind: m.kind, h: m.habit.h, r: m.habit.r, clear: m.habit.clear, girth: m.habit.girth, size: m.habit.shoot, shoots: n, points: k, joints: j, branches, at: [...a, ...b, ...c] });
    console.log(m.kind.padEnd(9), m.habit.h, m.habit.r, 'shoots', n, 'points', k, 'joints', j, 'kB', ((a[1] + b[1]) / 1e3).toFixed(0));
  }
  const barks = Object.entries(BARKS).map(([name, { size }]) => ({ name, size }));
  writeFileSync(join(OUT, 'trees.bin'), Buffer.concat(parts));
  // the page has to know which trees there are before their shapes have come
  writeFileSync(join(ROOT, 'src/geometry/flora/models.json'), `${JSON.stringify({ models: models.map((m) => ({ ...m, size: +m.size.toFixed(3) })), leaves: LAYERS, barks } satisfies Head)}\n`);
  // where the bulbs hang on a Christmas tree: at the tips of the outermost shoots of the first fir, as far as may be from one another, in centimetres
  const first = MODELS.find((m) => m.kind === 'fir')!, { r, clear, h } = first.habit;
  const tips = grow(first.habit, first.seed * 7).shoots.filter((q) => q.at[1] > clear && Math.hypot(q.at[0], q.at[2]) > r * (1 - q.at[1] / h) * 0.72).map((q) => q.at.map((v, k) => v + q.along[k] * q.size * 0.55 + (k === 1 ? 0.03 : 0)));
  const free = tips.map(() => Infinity), bulbs: number[] = [];
  for (let next = 0; bulbs.length < 260 * 3; next = free.indexOf(Math.max(...free))) {
    bulbs.push(...tips[next].map((v) => Math.round(v * 100)));
    tips.forEach((t, i) => (free[i] = Math.min(free[i], Math.hypot(...t.map((v, k) => v - tips[next][k])))));
  }
  writeFileSync(join(ROOT, 'src/geometry/christmas/bulbs.json'), `${JSON.stringify(bulbs)}\n`);
  console.log('trees.bin', (at / 1e6).toFixed(2), 'MB,', models.length, 'models,', models.reduce((n, m) => n + m.shoots, 0), 'shoots');
}

const webp = (file: string, w: number, h: number, d: Uint8Array, quality: number) =>
  execFileSync('magick', ['-size', `${w}x${h}`, '-depth', '8', 'rgb:-', '-quality', String(quality), '-define', 'webp:use-sharp-yuv=1', '-define', 'webp:method=6', file], { input: d });

const found = (s: Spray): Scan[] => s.scans.map((q) => ({ ...q, file: ['fan', 'petal'].includes(q.file) ? q.file : join(FROM, q.file), mask: q.mask && join(FROM, q.mask) }));
/** four shoots to a picture, the last one bare; beside the colour the gaps, then smaller: light through and the way they face, depth */
const SIDE = 512;
if (doing('leaves'))
  for (const [name, spray] of Object.entries(SPRAYS)) {
    if (LYING.includes(name) || (only.length && !only.includes(name))) continue;
    const s = { ...spray, scans: found(spray) };
    const W = SIDE * 2.5, d = new Uint8Array(W * SIDE * 3), H = SIDE / 2, Q = H / 2;
    for (let i = 0; i < 4; i++) {
      const { look, form } = drawSpray(name === 'taxus' && i === 3 ? { ...s, arils: true } : s, H, 7 + i * 13, i === 3 && !!LAYERS.find((l) => l.name === name)!.bare), cx = (i % 2) * H, cy = (i >> 1) * H;
      // under the gaps the colour goes on, so that no edge gets a rim
      const rgb = spread(look, H), rest = spread(form.map((v, k) => (k % 4 === 3 ? v : v)), H, look);
      for (let y = 0; y < H; y++)
        for (let x = 0; x < H; x++) {
          const o = (y * H + x) * 4, at = ((y + cy) * W + x + cx) * 3;
          for (let k = 0; k < 3; k++) d[at + k] = rgb[o + k];
          d.fill(look[o + 3], at + SIDE * 3, at + SIDE * 3 + 3);
        }
      for (let y = 0; y < Q; y++)
        for (let x = 0; x < Q; x++) {
          const mean = (k: number) => (rest[(y * 2 * H + x * 2) * 4 + k] + rest[(y * 2 * H + x * 2 + 1) * 4 + k] + rest[((y * 2 + 1) * H + x * 2) * 4 + k] + rest[((y * 2 + 1) * H + x * 2 + 1) * 4 + k]) / 4;
          const X = SIDE * 2 + (i % 2) * Q + x, Y = (i >> 1) * Q + y;
          d.set([mean(0), mean(1), mean(3)], (Y * W + X) * 3);
          d.fill(mean(2), ((Y + H) * W + X) * 3, ((Y + H) * W + X) * 3 + 3);
        }
    }
    const file = join(OUT, `leaf-${name}.webp`);
    webp(file, W, SIDE, d, spray.needles ? 62 : 82);
    console.log(file, (readFileSync(file).length / 1e3).toFixed(0), 'kB');
  }

/** For afar, where one picture stands for many shoots: a row for each kind with boughs of two and of four shoots' width, then the same bare; colour, gaps, form, depth beside each other. */
if (doing('boughs')) {
  const N = 256, W = N * 16, d = new Uint8Array(W * N * LAYERS.length * 3);
  LAYERS.forEach(({ name, bare }, row) => {
    const s = { ...SPRAYS[name], scans: found(SPRAYS[name]) };
    for (let i = 0; i < 4; i++) {
      // drawn finer, then made smaller
      const F = 1, { look, form } = drawSpray(name === 'taxus' && i >= 2 ? { ...s, arils: true } : s, N * F, 107 + i * 13, i > 1 && !!bare, 0, 0, name === 'candle' || name === 'panicle' ? 1 : i % 2 ? 4 : 2), rgb = spread(look, N * F), rest = spread(form, N * F, look);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const mean = (a: Uint8Array, k: number) => { let m = 0; for (let v = 0; v < F; v++) for (let u = 0; u < F; u++) m += a[((y * F + v) * N * F + x * F + u) * 4 + k]; return m / F ** 2; };
        const put = (part: number, v: number[]) => d.set(v, ((row * N + y) * W + (part * 4 + i) * N + x) * 3);
        put(0, [mean(rgb, 0), mean(rgb, 1), mean(rgb, 2)]);
        put(1, Array(3).fill(mean(look, 3)));
        put(2, [mean(rest, 0), mean(rest, 1), mean(rest, 3)]);
        put(3, Array(3).fill(mean(rest, 2)));
      }
    }
  });
  const file = join(OUT, 'boughs.webp');
  webp(file, W, N * LAYERS.length, d, 84);
  console.log(file, (readFileSync(file).length / 1e3).toFixed(0), 'kB');
}

/** pictures beside each other in rows; the shade between the leaves is in the colour, for the page lights a tuft as a whole */
function sheet(name: string, N: number, cols: number, cells: Array<ReturnType<typeof drawSpray>>): void {
  const rows = Math.ceil(cells.length / cols), d = new Uint8Array(N * cols * N * rows * 4);
  cells.forEach(({ look, form }, i) => {
    const rgb = spread(look, N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const o = (y * N + x) * 4, at = ((y + Math.floor(i / cols) * N) * N * cols + x + (i % cols) * N) * 4, shade = look[o + 3] ? 0.45 + (0.6 * form[o + 2]) / 255 : 0.8;
      for (let k = 0; k < 3; k++) d[at + k] = Math.min(255, rgb[o + k] * shade);
      d[at + 3] = look[o + 3];
    }
  });
  const file = join(OUT, `${name}.webp`);
  execFileSync('magick', ['-size', `${N * cols}x${N * rows}`, '-depth', '8', 'rgba:-', '-quality', '78', '-define', 'webp:method=6', '-define', 'webp:alpha-quality=80', '-define', 'webp:exact=true', file], { input: d });
  console.log(file, (readFileSync(file).length / 1e3).toFixed(0), 'kB');
}

if (doing('tufts')) sheet('tufts', 384, 3, TUFTS.map(([, many, spray], i) => drawSpray({ ...spray, scans: found(spray) }, 384, 31 + i, false, many)));
if (doing('litter')) sheet('litter', 256, 4, LITTER.map((spray, i) => drawSpray({ ...spray, scans: found(spray) }, 256, 71 + i, false, 0, spray.twigs)));

/** fills the gaps with what lies next to them */
function spread(a: Uint8Array, n: number, gaps = a): Uint8Array {
  const levels: Array<{ n: number; c: Float32Array; w: Float32Array }> = [];
  let c = new Float32Array(n * n * 4), w = new Float32Array(n * n);
  for (let i = 0; i < n * n; i++) {
    w[i] = gaps[i * 4 + 3] > 200 ? 1 : gaps[i * 4 + 3] > 0 ? 0.05 : 0;
    for (let k = 0; k < 4; k++) c[i * 4 + k] = a[i * 4 + k] * w[i];
  }
  levels.push({ n, c, w });
  while (n > 1) {
    const m = n >> 1, C = new Float32Array(m * m * 4), W = new Float32Array(m * m);
    for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
      const p = (y * 2 + j) * n + x * 2 + i, q = y * m + x;
      W[q] += w[p];
      for (let k = 0; k < 4; k++) C[q * 4 + k] += c[p * 4 + k];
    }
    levels.push({ n: m, c: C, w: W });
    [n, c, w] = [m, C, W];
  }
  const { n: N } = levels[0], out = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++)
    for (let l = 0; l < levels.length; l++) {
      const L = levels[l], q = (y >> l) * L.n + (x >> l);
      if (L.w[q] < 0.04) continue;
      for (let k = 0; k < 4; k++) out[(y * N + x) * 4 + k] = L.c[q * 4 + k] / L.w[q];
      break;
    }
  return out;
}

/** colour above, below it the two slopes of the surface and its height */
const BARK = 512;
if (doing('barks'))
  for (const [name, b] of Object.entries(BARKS)) {
    if (LYING.includes(name) || (only.length && !only.includes(name))) continue;
    const read = (file: string) => {
      const args = [join(FROM, 'bark', file)];
      if (b.crop) args.push('-crop', b.crop, '+repage');
      return execFileSync('magick', [...args, '-resize', `${BARK}x${BARK}!`, '-colorspace', 'sRGB', '-depth', '8', 'rgb:-'], { maxBuffer: 1 << 27 });
    };
    const diff = read(`${b.from}_diff.jpg`), nor = read(`${b.from}_nor_gl.jpg`), disp = read(`${b.from}_disp.jpg`), d = new Uint8Array(BARK * BARK * 6);
    const broad = execFileSync('magick', ['-size', `${BARK}x${BARK}`, '-depth', '8', 'rgb:-', '-virtual-pixel', 'tile', '-blur', '0x28', 'rgb:-'], { input: diff, maxBuffer: 1 << 27 });
    // the photograph gives the pattern, the species its mean colour; broad stripes of light, moss or lichen would show where the picture repeats
    const mean = [0, 1, 2].map((k) => { let s = 0; for (let i = k; i < diff.length; i += 3) s += diff[i]; return s / (BARK * BARK); }), even = b.even ?? 0.85;
    for (let i = 0; i < BARK * BARK; i++) {
      const c = [0, 1, 2].map((k) => (diff[i * 3 + k] / mean[k]) * (mean[k] / Math.max(8, broad[i * 3 + k])) ** even), grey = (c[0] + c[1] + c[2]) / 3;
      for (let k = 0; k < 3; k++) d[i * 3 + k] = Math.min(255, b.tone[k] * (b.keep * c[k] + (1 - b.keep) * grey) ** (b.contrast ?? 1));
      d.set([nor[i * 3], nor[i * 3 + 1], disp[i * 3]], (BARK * BARK + i) * 3);
    }
    // a knot that comes back every metre betrays the picture: something plain is laid over it
    for (const [x, y, r, fx, fy] of b.mend ?? []) {
      const was = d.slice(), R = Math.round(r * BARK), wrap = (v: number) => ((Math.round(v) % BARK) + BARK) % BARK;
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
        const w = Math.min(1, Math.max(0, (1 - Math.hypot(i, j * 0.8) / R) * 3)), to = (wrap(y * BARK + j) * BARK + wrap(x * BARK + i)) * 3, from = (wrap(fy * BARK + j) * BARK + wrap(fx * BARK + i)) * 3;
        for (const half of [0, BARK * BARK * 3]) for (let k = 0; k < 3; k++) d[half + to + k] = was[half + to + k] * (1 - w) + was[half + from + k] * w;
      }
    }
    const file = join(OUT, `bark-${name}.webp`);
    webp(file, BARK, BARK * 2, d, 78);
    console.log(file, (readFileSync(file).length / 1e3).toFixed(0), 'kB');
  }
if (!existsSync(join(OUT, 'credits.json'))) console.log('credits.json is missing in', OUT);

/**
 * Grows the trees of the district and draws their leaves and bark -> public/data/trees/. Run with node, from anywhere:
 *   node scripts/trees/bake.ts [trees] [leaves] [barks] [species …]     without a word: all of it
 * Needs ImageMagick. The scans it draws from lie in reference/trees (see credits.json there); TREES names another folder.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MeshoptEncoder } from 'meshoptimizer/encoder';
import { fold, POINT, REACH, SHOOT, TAU, THICKEST, type Head, type Model } from '../../src/geometry/flora/format.ts';
import { grow } from './grow.ts';
import { BARKS, MODELS, SPRAYS } from './species.ts';
import { drawSpray } from './twigs.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..'), OUT = join(ROOT, 'public/data/trees'), FROM = process.env.TREES ?? join(ROOT, 'reference/trees');
const words = process.argv.slice(2), jobs = words.filter((w) => ['trees', 'leaves', 'barks'].includes(w)), only = words.filter((w) => !jobs.includes(w));
const doing = (w: string) => !jobs.length || jobs.includes(w);
mkdirSync(OUT, { recursive: true });
await MeshoptEncoder.ready;
const LAYERS = Object.keys(SPRAYS);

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
  const short = (v: number) => Math.max(-32767, Math.min(32767, Math.round((v / REACH) * 32767)));
  const byte = (v: number) => Math.max(-127, Math.min(127, Math.round(v * 127))), share = (v: number) => Math.max(0, Math.min(255, Math.round(v * 255)));
  for (const m of MODELS)
    for (let v = 0; v < m.variants; v++) {
      const { branches, shoots } = grow(m.habit, m.seed + v * 101);
      const s = new Uint8Array(shoots.length * SHOOT), sv = new DataView(s.buffer);
      shoots.forEach((q, i) => {
        const o = i * SHOOT, a = fold(q.along), f = fold(q.face);
        q.at.forEach((p, k) => sv.setInt16(o + k * 2, short(p), true));
        sv.setUint8(o + 6, share(q.size / 2));
        sv.setUint8(o + 7, (i * 7919) % 251);
        [...a, ...f].forEach((p, k) => sv.setInt8(o + 8 + k, byte(p)));
        q.tau.forEach((p, k) => sv.setInt8(o + 12 + k, byte(p / TAU)));
        sv.setUint8(o + 16, share(q.sky));
      });
      const n = branches.reduce((sum, b) => sum + b.sky.length, 0), p = new Uint8Array(n * POINT), pv = new DataView(p.buffer);
      let i = 0;
      for (const b of branches)
        b.sky.forEach((sky, k) => {
          const o = i++ * POINT;
          for (let a = 0; a < 3; a++) pv.setInt16(o + a * 2, short(b.pts[k * 4 + a]), true);
          pv.setUint16(o + 6, Math.min(65535, Math.round((b.pts[k * 4 + 3] / THICKEST) * 65535)), true);
          pv.setUint8(o + 8, share(sky));
          pv.setUint8(o + 9, b.order);
        });
      const a = pack(s, shoots.length, SHOOT), b = pack(p, n, POINT);
      models.push({ kind: m.kind, form: m.form, h: m.habit.h, r: m.habit.r, clear: m.habit.clear, size: m.habit.shoot, shoots: shoots.length, points: n, branches: branches.map((q) => q.sky.length), at: [...a, ...b] });
      console.log(m.kind, m.form ?? '', m.habit.h, m.habit.r, 'shoots', shoots.length, 'points', n);
    }
  const barks = Object.entries(BARKS).map(([name, { size }]) => ({ name, size }));
  writeFileSync(join(OUT, 'trees.bin'), Buffer.concat(parts));
  // the page has to know which trees there are before their shapes have come
  writeFileSync(join(ROOT, 'src/geometry/flora/models.json'), `${JSON.stringify({ models: models.map((m) => ({ ...m, size: +m.size.toFixed(3) })), leaves: LAYERS, barks } satisfies Head)}\n`);
  console.log('trees.bin', (at / 1e6).toFixed(2), 'MB,', models.length, 'models,', models.reduce((n, m) => n + m.shoots, 0), 'shoots');
}

const webp = (file: string, w: number, h: number, d: Uint8Array, quality: number) =>
  execFileSync('magick', ['-size', `${w}x${h}`, '-depth', '8', 'rgb:-', '-quality', String(quality), '-define', 'webp:use-sharp-yuv=1', '-define', 'webp:method=6', file], { input: d });

/** four shoots to a picture, the last one bare; beside the colour the gaps, then smaller: light through and the way they face, depth */
const SIDE = 1024;
if (doing('leaves'))
  for (const [name, spray] of Object.entries(SPRAYS)) {
    if (only.length && !only.includes(name)) continue;
    const s = { ...spray, scans: spray.scans.map((q) => ({ ...q, file: join(FROM, q.file), mask: q.mask && join(FROM, q.mask) })) };
    const W = SIDE * 2.5, d = new Uint8Array(W * SIDE * 3), H = SIDE / 2, Q = H / 2;
    for (let i = 0; i < 4; i++) {
      const { look, form } = drawSpray(s, H, 7 + i * 13, i === 3 && !s.needles), cx = (i % 2) * H, cy = (i >> 1) * H;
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
    webp(file, W, SIDE, d, 82);
    console.log(file, (readFileSync(file).length / 1e3).toFixed(0), 'kB');
  }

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
    if (only.length && !only.includes(name)) continue;
    const read = (file: string) => {
      const args = [join(FROM, 'bark', file)];
      if (b.crop) args.push('-crop', b.crop, '+repage');
      return execFileSync('magick', [...args, '-resize', `${BARK}x${BARK}!`, '-colorspace', 'sRGB', '-depth', '8', 'rgb:-'], { maxBuffer: 1 << 27 });
    };
    const diff = read(`${b.from}_diff.jpg`), nor = read(`${b.from}_nor_gl.jpg`), disp = read(`${b.from}_disp.jpg`), d = new Uint8Array(BARK * BARK * 6);
    // the photograph gives the pattern, the species its mean colour
    const mean = [0, 1, 2].map((k) => { let s = 0; for (let i = k; i < diff.length; i += 3) s += diff[i]; return s / (BARK * BARK); });
    for (let i = 0; i < BARK * BARK; i++) {
      const grey = (diff[i * 3] / mean[0] + diff[i * 3 + 1] / mean[1] + diff[i * 3 + 2] / mean[2]) / 3;
      for (let k = 0; k < 3; k++) d[i * 3 + k] = Math.min(255, b.tone[k] * (b.keep * (diff[i * 3 + k] / mean[k]) + (1 - b.keep) * grey) ** (b.contrast ?? 1));
      d.set([nor[i * 3], nor[i * 3 + 1], disp[i * 3]], (BARK * BARK + i) * 3);
    }
    const file = join(OUT, `bark-${name}.webp`);
    webp(file, BARK, BARK * 2, d, 78);
    console.log(file, (readFileSync(file).length / 1e3).toFixed(0), 'kB');
  }
if (!existsSync(join(OUT, 'credits.json'))) console.log('credits.json is missing in', OUT);

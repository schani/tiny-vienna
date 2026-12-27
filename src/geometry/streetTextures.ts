import * as THREE from 'three';

// Paving of Viennese streets (SIS Belag codes), drawn at true scale. Each returns a texture and the metres one repeat covers.

export interface SurfaceTex {
  tex: THREE.CanvasTexture;
  metres: number;
}

type Ctx = CanvasRenderingContext2D;
type Rnd = () => number;

function rng(seed: number): Rnd {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pick = <T>(r: Rnd, list: T[]): T => list[Math.floor(r() * list.length)];

function canvas(w: number, h = w) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return { c, ctx: c.getContext('2d')! };
}

export function smooth(c: HTMLCanvasElement, repeat = true): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(c);
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  if (repeat) tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}
const finish = (c: HTMLCanvasElement, metres: number): SurfaceTex => ({ tex: smooth(c), metres });

const drawn = new Map<() => SurfaceTex, SurfaceTex>();
/** The texture, drawn once for all who use it. */
export function shared(draw: () => SurfaceTex): SurfaceTex {
  const t = drawn.get(draw) ?? draw();
  drawn.set(draw, t);
  return t;
}

const N = 256;
let clouds: HTMLCanvasElement | undefined;
let grit: HTMLCanvasElement | undefined;

/** Tileable noise as black and white of varying opacity: `clouds` drifts over an eighth of the tile, `grit` from texel to texel. */
function noise(fine: boolean): HTMLCanvasElement {
  const have = fine ? grit : clouds;
  if (have) return have;
  const { c, ctx } = canvas(N);
  const img = ctx.createImageData(N, N);
  const r = rng(fine ? 7 : 5);
  const v = new Float32Array(N * N);
  for (const [cells, gain] of fine ? [[256, 0.65], [128, 0.35]] : [[8, 0.5], [16, 0.3], [32, 0.2]]) {
    const g = Float32Array.from({ length: cells * cells }, () => r() * 2 - 1);
    const step = N / cells;
    for (let y = 0; y < N; y++) {
      const gy = y / step, y0 = Math.floor(gy), fy = (gy - y0) ** 2 * (3 - 2 * (gy - y0)), y1 = (y0 + 1) % cells;
      for (let x = 0; x < N; x++) {
        const gx = x / step, x0 = Math.floor(gx), fx = (gx - x0) ** 2 * (3 - 2 * (gx - x0)), x1 = (x0 + 1) % cells;
        const a = g[y0 * cells + x0] * (1 - fx) + g[y0 * cells + x1] * fx;
        const b = g[y1 * cells + x0] * (1 - fx) + g[y1 * cells + x1] * fx;
        v[y * N + x] += (a * (1 - fy) + b * fy) * gain;
      }
    }
  }
  const px = new Uint32Array(img.data.buffer);
  for (let i = 0; i < v.length; i++) px[i] = (Math.min(255, Math.abs(v[i]) * 255) << 24) | (v[i] > 0 ? 0xffffff : 0);
  ctx.putImageData(img, 0, 0);
  if (fine) grit = c;
  else clouds = c;
  return c;
}

/** Lays noise over the whole tile, `times` repeats of it. */
export function mottle(ctx: Ctx, fine: boolean, times: number, strength: number) {
  const w = ctx.canvas.width / times;
  ctx.save();
  ctx.globalAlpha = strength;
  for (let x = 0; x < times; x++) for (let y = 0; y < ctx.canvas.height / w; y++) ctx.drawImage(noise(fine), x * w, y * w, w, w);
  ctx.restore();
}

const ground = (S: number, color: string) => {
  const { c, ctx } = canvas(S);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, S, S);
  return { c, ctx };
};

/** Four-sided stone with worn corners, repeated over the edges of the tile. */
function stone(ctx: Ctx, S: number, x: number, y: number, w: number, h: number, worn: number, r: Rnd, wobble: number) {
  const j = () => (r() - 0.5) * wobble;
  const p = [[x + j(), y + j()], [x + w + j(), y + j()], [x + w + j(), y + h + j()], [x + j(), y + h + j()]];
  for (const ox of x + w > S ? [0, -S] : x < 0 ? [0, S] : [0])
    for (const oy of y + h > S ? [0, -S] : y < 0 ? [0, S] : [0]) {
      ctx.beginPath();
      ctx.moveTo((p[0][0] + p[3][0]) / 2 + ox, (p[0][1] + p[3][1]) / 2 + oy);
      for (let i = 0; i < 4; i++) ctx.arcTo(p[i][0] + ox, p[i][1] + oy, p[(i + 1) % 4][0] + ox, p[(i + 1) % 4][1] + oy, worn);
      ctx.closePath();
      ctx.fill();
    }
}

interface Laying {
  metres: number;
  /** depths of the courses in metres, repeated; scaled so that they fill the tile */
  courses: number[];
  length: (r: Rnd) => number;
  tone: (r: Rnd) => string;
  joint: number;
  worn: number;
  wobble?: number;
  /** metres a course swings to the side */
  bow?: number;
}

/** Stones in courses across the tile. */
function lay(ctx: Ctx, S: number, l: Laying, r: Rnd) {
  const k = S / l.metres;
  const depths: number[] = [];
  for (let sum = 0, i = 0; sum < l.metres - 0.02; sum += l.courses[i++ % l.courses.length]) depths.push(l.courses[i % l.courses.length]);
  const fit = S / depths.reduce((a, b) => a + b, 0);
  let y = 0;
  for (const d of depths) {
    const h = d * fit;
    const parts: number[] = [];
    for (let sum = 0; sum < l.metres; sum += parts[parts.length - 1]) parts.push(l.length(r));
    const f = S / parts.reduce((a, b) => a + b, 0);
    let x = r() * parts[0] * f;
    for (const part of parts) {
      const w = part * f, g = l.joint * k;
      const at = x % S;
      ctx.fillStyle = l.tone(r);
      const swing = l.bow ? Math.sin(((at + w / 2) / S) * Math.PI * 2) * l.bow * k : 0;
      stone(ctx, S, at + g / 2, y + g / 2 + swing, w - g, h - g, l.worn * k, r, (l.wobble ?? 0) * k);
      x += w;
    }
    y += h;
  }
}

/** Green-coated cycle path (Ringstraße). */
export function bikeGreenTex(): SurfaceTex {
  const S = 256;
  const { c, ctx } = ground(S, '#3f8466');
  mottle(ctx, false, 1, 0.08);
  mottle(ctx, true, 1, 0.12);
  return finish(c, 5.12);
}

/** Smooth pale grey-beige surface with faint straight seams (Heldenplatz). */
export function gravelTex(): SurfaceTex {
  const S = 512;
  const { c, ctx } = ground(S, '#c3beb3');
  mottle(ctx, false, 1, 0.07);
  mottle(ctx, true, 2, 0.1);
  ctx.fillStyle = 'rgba(120,112,100,0.35)';
  ctx.fillRect(0, 0, S, 1.4);
  return finish(c, 9.6);
}

/** Cast concrete with saw-cut joints. */
export function concreteTex(): SurfaceTex {
  const S = 512;
  const { c, ctx } = ground(S, '#a9a69f');
  mottle(ctx, false, 1, 0.1);
  mottle(ctx, true, 2, 0.1);
  ctx.fillStyle = 'rgba(70,66,60,0.45)';
  ctx.fillRect(0, 0, S, 1.6);
  ctx.fillRect(0, 0, 1.6, S);
  return finish(c, 4.8);
}

/** Concrete track slabs around tram rails. */
export function concreteSlabTex(): SurfaceTex {
  const S = 512;
  const { c, ctx } = ground(S, '#9e9b95');
  const r = rng(81);
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = `rgba(${r() < 0.5 ? '255,250,240' : '30,28,24'},${0.03 + r() * 0.04})`;
    ctx.fillRect((i % 2) * (S / 2), Math.floor(i / 2) * (S / 2), S / 2, S / 2);
  }
  mottle(ctx, false, 1, 0.08);
  mottle(ctx, true, 2, 0.1);
  ctx.fillStyle = 'rgba(60,57,52,0.5)';
  for (const v of [0, S / 2]) {
    ctx.fillRect(0, v, S, 2);
    ctx.fillRect(v, 0, 2, S);
  }
  return finish(c, 4.8);
}

/** Short strokes in all directions, repeated over the edges. */
function blades(ctx: Ctx, S: number, n: number, len: number, width: number, tones: string[], r: Rnd) {
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  for (const tone of tones) {
    ctx.strokeStyle = tone;
    ctx.beginPath();
    for (let i = 0; i < n / tones.length; i++) {
      const x = r() * S, y = r() * S, a = r() * Math.PI * 2, l = len * (0.6 + r() * 0.8);
      const dx = Math.cos(a) * l, dy = Math.sin(a) * l;
      for (const ox of x < len * 1.5 ? [0, S] : x > S - len * 1.5 ? [0, -S] : [0])
        for (const oy of y < len * 1.5 ? [0, S] : y > S - len * 1.5 ? [0, -S] : [0]) {
          ctx.moveTo(x + ox, y + oy);
          ctx.quadraticCurveTo(x + ox + dx * 0.6 + dy * 0.2, y + oy + dy * 0.6 - dx * 0.2, x + ox + dx, y + oy + dy);
        }
    }
    ctx.stroke();
  }
}

/** Soft round dots, repeated over the edges. */
function dots(ctx: Ctx, S: number, n: number, size: number, tones: string[], r: Rnd) {
  for (let i = 0; i < n; i++) {
    const x = r() * S, y = r() * S, q = size * (0.6 + r() * 0.7);
    ctx.fillStyle = pick(r, tones);
    for (const ox of x < q ? [0, S] : x > S - q ? [0, -S] : [0])
      for (const oy of y < q ? [0, S] : y > S - q ? [0, -S] : [0]) {
        ctx.beginPath();
        ctx.arc(x + ox, y + oy, q, 0, 7);
        ctx.fill();
      }
  }
}

export function grassTex(): SurfaceTex {
  const S = 512;
  const { c, ctx } = ground(S, '#75885a');
  mottle(ctx, false, 1, 0.12);
  blades(ctx, S, 5200, 8, 1.4, ['rgba(92,112,68,0.55)', 'rgba(140,160,106,0.5)', 'rgba(110,132,80,0.6)', 'rgba(152,166,116,0.35)', 'rgba(78,96,58,0.4)'], rng(91));
  mottle(ctx, false, 2, 0.06);
  return finish(c, 4.8);
}

export function flowerTex(): SurfaceTex {
  const S = 512;
  const r = rng(101);
  const { c, ctx } = ground(S, '#5d7a48');
  mottle(ctx, false, 2, 0.2);
  blades(ctx, S, 1800, 14, 4, ['#4f6b3d', '#6f8d56', '#7f9c63', '#58763f'], r);
  dots(ctx, S, 900, 6, ['#cf4a42', '#e8bf48', '#dd7fa6', '#efe9da', '#9468bd'], r);
  dots(ctx, S, 500, 2, ['#f3d873', '#7a4a2c'], r);
  return finish(c, 3.2);
}

export function shrubTex(): SurfaceTex {
  const S = 512;
  const r = rng(111);
  const { c, ctx } = ground(S, '#40572f');
  mottle(ctx, false, 2, 0.3);
  blades(ctx, S, 3600, 9, 7, ['#3f5633', '#4c6641', '#5d774b', '#6d8758', '#536d44'], r);
  return finish(c, 3.2);
}

/** Kerb stones end to end along u, one stone wide. */
export function kerbTex(): THREE.CanvasTexture {
  const { c, ctx } = canvas(512, 32);
  const r = rng(71);
  const lengths = [1.1, 0.8, 1, 1.2, 0.9, 1];
  let x = 0;
  for (const l of lengths) {
    const w = (l / 6) * 512;
    ctx.fillStyle = pick(r, ['#c6c2ba', '#bdb9b1', '#cecac2', '#b8b4ac']);
    ctx.fillRect(x, 0, w, 32);
    ctx.fillStyle = 'rgba(60,56,50,0.75)';
    ctx.fillRect(x, 0, 1.3, 32);
    x += w;
  }
  mottle(ctx, true, 2, 0.12);
  return smooth(c);
}

/** Bare tree pits and unpaved strips: compacted soil with gravel. */
export function soilTex(): SurfaceTex {
  const S = 512;
  const r = rng(121);
  const { c, ctx } = ground(S, '#767063');
  mottle(ctx, false, 1, 0.16);
  dots(ctx, S, 1300, 2.6, ['#89837a', '#665f55', '#969085', '#6f695f', '#a49f95'], r);
  mottle(ctx, true, 2, 0.12);
  return finish(c, 3.2);
}

/** Sedum on the floor of the Michaelerplatz excavation: yellow-green cushions with russet drifts. */
export function sedumTex(): SurfaceTex {
  const S = 512;
  const r = rng(131);
  const { c, ctx } = ground(S, '#62684a');
  for (let i = 0; i < 150; i++) {
    const x = r() * S, y = r() * S, q = 20 + r() * 45;
    const tone = pick(r, ['110,78,68', '121,88,74', '122,135,81', '101,117,69']);
    for (const ox of [-S, 0, S])
      for (const oy of [-S, 0, S]) {
        if (x + ox < -q || x + ox > S + q || y + oy < -q || y + oy > S + q) continue;
        const g = ctx.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, q);
        g.addColorStop(0, `rgba(${tone},0.5)`);
        g.addColorStop(1, `rgba(${tone},0)`);
        ctx.fillStyle = g;
        ctx.fillRect(x + ox - q, y + oy - q, 2 * q, 2 * q);
      }
  }
  ctx.globalAlpha = 0.5;
  dots(ctx, S, 7000, 1.7, ['#8c9562', '#717b4e', '#949f6c', '#7f6355', '#70584d', '#50573d'], r);
  ctx.globalAlpha = 1;
  mottle(ctx, true, 2, 0.12);
  return finish(c, 6);
}

/** Old rubble masonry: uneven stones in rough courses. */
export function rubbleTex(): SurfaceTex {
  const S = 512;
  const r = rng(132);
  const { c, ctx } = ground(S, '#6b6559');
  for (let y = 0; y < S; ) {
    const h = Math.min(30 + r() * 28, S - y < 30 ? S - y : S);
    for (let x = -r() * 40; x < S - 14; ) {
      const w = 34 + r() * 62;
      ctx.fillStyle = pick(r, ['#a39987', '#968e7f', '#aea595', '#8a8378', '#9c8d77', '#908372', '#b8b1a4', '#83685c']);
      stone(ctx, S, x + 2.5, y + 2.5, w - 5, h - 5, 9, r, 7);
      x += w;
    }
    y += h;
  }
  mottle(ctx, false, 1, 0.2);
  mottle(ctx, true, 2, 0.22);
  return finish(c, 2.2);
}

/** Weathered brickwork, bricks 28 x 7 cm. */
export function brickworkTex(): SurfaceTex {
  const S = 512;
  const r = rng(133);
  const { c, ctx } = ground(S, '#857b6f');
  const W = S / 8, H = S / 32;
  for (let j = 0; j < 32; j++)
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = pick(r, ['#805f52', '#8c6a5b', '#76564b', '#977868', '#71564e', '#978675']);
      stone(ctx, S, i * W + (j % 2) * W * 0.5 + 1.2, j * H + 1.2, W - 2.4, H - 2.4, 2.5, r, 1.6);
    }
  mottle(ctx, false, 1, 0.24);
  mottle(ctx, true, 2, 0.16);
  return finish(c, 2.3);
}

/** Tactile guidance strips: light ribbed concrete. */
export function tactileTex(): SurfaceTex {
  const S = 128;
  const { c, ctx } = ground(S, '#98958d');
  for (let i = 0; i < 8; i++) {
    const g = ctx.createLinearGradient(i * 16, 0, (i + 1) * 16, 0);
    g.addColorStop(0, 'rgba(80,75,66,0.4)');
    g.addColorStop(0.28, 'rgba(255,253,246,0.22)');
    g.addColorStop(0.7, 'rgba(255,253,246,0.12)');
    g.addColorStop(1, 'rgba(80,75,66,0.4)');
    ctx.fillStyle = g;
    ctx.fillRect(i * 16, 0, 16, S);
  }
  return finish(c, 0.4);
}

/** Cast iron, one square each from the top: gully grate, round manhole lid, square cover with a round lid, tree grate. */
export const IRON_ROWS = 4;
export function castIronAtlas(): THREE.CanvasTexture {
  const T = 256;
  const { c, ctx } = canvas(T, T * IRON_ROWS);
  const cell = (row: number, draw: () => void) => {
    ctx.save();
    ctx.translate(0, row * T);
    ctx.beginPath();
    ctx.rect(0, 0, T, T);
    ctx.clip();
    draw();
    ctx.restore();
  };
  const disc = (r: number, fill: string) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(T / 2, T / 2, r, 0, 7);
    ctx.fill();
  };
  const slot = (x: number, y: number, w: number, h: number, fill: string) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, Math.min(w, h) / 2);
    ctx.fill();
  };
  /** raised studs on rings round the middle */
  const studs = (from: number, to: number) => {
    for (let q = from; q <= to; q += 13)
      for (let i = 0, n = Math.round((q * 6.283) / 15); i < n; i++) {
        const a = (i / n) * 6.283 + q, x = T / 2 + Math.cos(a) * q, y = T / 2 + Math.sin(a) * q;
        ctx.fillStyle = '#3a3936';
        ctx.fillRect(x - 4, y - 3, 9, 8);
        ctx.fillStyle = '#69665f';
        ctx.fillRect(x - 4, y - 4, 8, 7);
      }
  };
  cell(0, () => {
    ctx.fillStyle = '#4b4945';
    ctx.fillRect(0, 0, T, T);
    for (let i = 0; i < 9; i++) for (const x of [18, 136]) slot(x, 16 + i * 26, 102, 14, '#131312');
  });
  cell(1, () => {
    ctx.fillStyle = '#55524d';
    ctx.fillRect(0, 0, T, T);
    disc(114, '#2b2a28');
    disc(109, '#504e49');
    studs(44, 100);
    disc(33, '#3a3936');
    disc(29, '#5a5751');
    for (const y of [72, 184]) slot(T / 2 - 12, y - 5, 24, 10, '#171615');
  });
  cell(2, () => {
    ctx.fillStyle = '#5b5852';
    ctx.fillRect(0, 0, T, T);
    ctx.strokeStyle = '#33312e';
    ctx.lineWidth = 5;
    ctx.strokeRect(5, 5, T - 10, T - 10);
    disc(104, '#262523');
    disc(99, '#53504b');
    studs(18, 90);
  });
  cell(3, () => {
    ctx.fillStyle = '#403e3b';
    ctx.fillRect(0, 0, T, T);
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.translate(T / 2, T / 2);
      ctx.rotate((i * Math.PI) / 2);
      for (let k = 0; k < 7; k++) {
        const y = -T / 2 + 12 + k * 13, half = T / 2 - 14 - k * 13;
        slot(-half, y, half - 3, 6, '#141413');
        slot(3, y, half - 3, 6, '#141413');
      }
      ctx.restore();
    }
    disc(36, '#5b4a3a');
  });
  mottle(ctx, true, 1, 0.12);
  return smooth(c, false);
}

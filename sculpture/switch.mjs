// Paired, isolated views at the inward walking switch, 900 CSS px high,
// DPR 2, 62 degree vertical FOV. Four coverage samples per device pixel.
// Fixed diffuse daylight and a mid-grey background separate changes of
// geometry and baked colour from the street's moving light and passers-by.
import { statueBytes } from '../src/geometry/statueBytes.ts';
export const limit = 12;
export function mesh(l, bytes) {
  const buf = statueBytes(bytes, l),
    n = l.n;
  return {
    l,
    p: new Int16Array(buf, 0, n * 4),
    normal: new Int8Array(buf, n * 8, n * 4),
    rgb: new Uint8Array(buf, n * 12, n * 4),
    ix: new (l.wide ? Uint32Array : Uint16Array)(buf, n * 16, l.i),
  };
}
const linear = Float32Array.from({ length: 256 }, (_, i) => (i / 255) ** 2.2);
const focal = (2 * 900) / (2 * Math.tan((31 * Math.PI) / 180));
function render({ l, p, normal, rgb, ix }, near, angle, tilt, scale, N, record = false) {
  const owner = record ? new Int32Array(N * N) : null,
    U = record ? new Float32Array(N * N) : null,
    W = record ? new Float32Array(N * N) : null;
  const s = Math.sin(angle),
    c = Math.cos(angle),
    h = Math.sin(tilt),
    b = Math.cos(tilt);
  const v = new Float32Array(p.length),
    depth = new Float32Array(N * N),
    image = new Float32Array(N * N);
  image.fill(190);
  for (let i = 0; i < p.length; i += 4) {
    const x = l.c[0] - near.c[0] + p[i] * l.s,
      y = l.c[1] - near.c[1] + p[i + 1] * l.s,
      z = l.c[2] - near.c[2] + p[i + 2] * l.s;
    const f = s * x + c * z,
      d = focal - scale * (b * f + h * y),
      k = (2 * scale * focal) / d;
    v[i] = N / 2 + k * (c * x - s * z);
    v[i + 1] = N / 2 + k * (b * y - h * f);
    v[i + 2] = 1 / d;
    const key = Math.max(0, (-0.5 * normal[i] + 0.62 * normal[i + 1] + 0.6 * normal[i + 2]) / 127);
    v[i + 3] =
      (0.2126 * linear[rgb[i]] + 0.7152 * linear[rgb[i + 1]] + 0.0722 * linear[rgb[i + 2]]) *
      (0.47 + (0.12 * normal[i + 1]) / 127 + 0.75 * key);
  }
  for (let i = 0; i < ix.length; i += 3) {
    const a = 4 * ix[i],
      b = 4 * ix[i + 1],
      c = 4 * ix[i + 2],
      x = v[a],
      y = v[a + 1],
      ux = v[b] - x,
      uy = v[b + 1] - y,
      vx = v[c] - x,
      vy = v[c + 1] - y,
      det = ux * vy - uy * vx;
    if (det <= 1e-9) continue;
    const left = Math.max(0, Math.ceil(Math.min(x, v[b], v[c]) - 0.5)),
      right = Math.min(N - 1, Math.floor(Math.max(x, v[b], v[c]) - 0.5));
    const bottom = Math.max(0, Math.ceil(Math.min(y, v[b + 1], v[c + 1]) - 0.5)),
      top = Math.min(N - 1, Math.floor(Math.max(y, v[b + 1], v[c + 1]) - 0.5));
    for (let t = bottom; t <= top; t++)
      for (let r = left; r <= right; r++) {
        const u = ((r + 0.5 - x) * vy - (t + 0.5 - y) * vx) / det,
          w = ((t + 0.5 - y) * ux - (r + 0.5 - x) * uy) / det,
          q = 1 - u - w;
        if (u < 0 || w < 0 || q < 0) continue;
        const j = t * N + r,
          d = q * v[a + 2] + u * v[b + 2] + w * v[c + 2];
        if (d <= depth[j]) continue;
        if (record) {
          owner[j] = i;
          U[j] = u;
          W[j] = w;
        }
        depth[j] = d;
        image[j] = Math.min(255, 255 * (q * v[a + 3] + u * v[b + 3] + w * v[c + 3]) ** (1 / 2.2));
      }
  }
  return { image, depth, owner, u: U, w: W };
}
function compare(a, b, n) {
  const N = 2 * n,
    sums = new Float32Array(n * n),
    mask = new Uint8Array(n * n);
  let peak = 0,
    miss = 0,
    at = 0;
  for (let y = 0; y < n; y++) {
    let row = 0;
    for (let x = 0; x < n; x++) {
      const j = y * n + x,
        i = 2 * (y * N + x);
      let sum = 0,
        A = 0,
        B = 0;
      for (let k = 0; k < 4; k++) {
        const u = i + (k & 1) + (k >> 1) * N;
        sum += a.image[u] - b.image[u];
        A += a.depth[u] > 0;
        B += b.depth[u] > 0;
      }
      mask[j] = (A >= 2 ? 1 : 0) | (B >= 2 ? 2 : 0);
      row += Math.abs(sum) / 4;
      sums[j] = row + (y ? sums[j - n] : 0);
      if (x >= 32 && y >= 32) {
        const e = sums[j] - sums[j - 32] - sums[j - 32 * n] + sums[j - 32 * n - 32];
        if (e > peak) {
          peak = e;
          at = j;
        }
      }
    }
  }
  // Ignore a one-pixel boundary displacement. Measure connected
  // components of the remaining silhouette difference in device pixels.
  const outside = [];
  for (let j = n + 1; j < mask.length - n - 1; j++) {
    if (mask[j] === 0 || mask[j] === 3) continue;
    let union = 0;
    for (let k = j - n; k <= j + n; k += n) union |= mask[k - 1] | mask[k] | mask[k + 1];
    if (union !== 3) outside.push(j);
  }
  mask.fill(0);
  for (const j of outside) mask[j] = 1;
  const edge = [];
  for (const j of outside) {
    if (!mask[j]) continue;
    const queue = [j];
    mask[j] = 0;
    for (let i = 0; i < queue.length; i++) {
      const q = queue[i];
      for (let k = q - n; k <= q + n; k += n)
        for (let t = k - 1; t <= k + 1; t++)
          if (mask[t]) {
            mask[t] = 0;
            queue.push(t);
          }
    }
    miss = Math.max(miss, queue.length);
    if (queue.length >= 6) for (const q of queue) edge.push(q);
  }
  let holes = 0,
    over = 0,
    shift = 0,
    shade = 0;
  for (let y = 0; y < 32; y++)
    for (let x = 0; x < 32; x++) {
      const j = at - y * n - x,
        i = 2 * (Math.floor(j / n) * N + (j % n));
      for (const k of [i, i + 1, i + N, i + N + 1]) {
        const d = Math.abs(a.image[k] - b.image[k]) / 4096;
        if (!a.depth[k]) over += d;
        else if (!b.depth[k]) holes += d;
        else if (Math.abs(1 / a.depth[k] - 1 / b.depth[k]) > 2) shift += d;
        else shade += d;
      }
    }
  return {
    peak: peak / 1024,
    miss,
    at,
    edge,
    kind: ['missing', 'extra', 'depth', 'shade'][[holes, over, shift, shade].indexOf(Math.max(holes, over, shift, shade))],
  };
}

// Each comparison uses the same optical centre for both meshes. Heights
// above or below the switch sphere use the pole (a conservative stress test).
export function views(record, fine, px) {
  const {
    y,
    scale = 1,
    lods: [near],
  } = record;
  const span = near.hi.map((v, i) => v - near.lo[i]);
  const k = px / Math.max(...span);
  const n = Math.ceil((1.05 * Math.hypot(...span) * k) / Math.sqrt(1 - ((0.8661 * px) / focal) ** 2)) + 66;
  const tilt = Math.asin(Math.max(-1, Math.min(1, ((1.88 - (y ?? 0.2) - near.c[1] * scale) * k) / (focal * scale))));
  const cache = new Map();
  function* pairs(small, recordHits = false) {
    for (let deg = 0; deg < 360; deg += 45) {
      const args = [near, (deg * Math.PI) / 180, tilt, k, 2 * n, recordHits];
      const a = cache.get(deg) ?? render(fine, ...args);
      if (n <= 310 && recordHits) cache.set(deg, a);
      yield { a, b: render(small, ...args), deg };
    }
  }
  function measure(small, onPeak, onEdge) {
    let peak = 0,
      angle = 0,
      miss = 0,
      kind;
    for (const { a, b, deg } of pairs(small, !!onEdge)) {
      const result = compare(a, b, n);
      if (result.edge.length) onEdge?.(a, b, n, result.edge);
      if (result.peak > peak) {
        peak = result.peak;
        angle = deg;
        kind = result.kind;
        onPeak?.(a, b, n, result.at);
      }
      miss = Math.max(miss, result.miss);
    }
    return { peak, angle, miss, kind };
  }
  return { measure, pairs };
}

import { statueBytes } from '../src/geometry/statueBytes.ts';
const N = 96,
  size = N * N,
  field = 8;
const linear = Float32Array.from({ length: 256 }, (_, i) => (i / 255) ** 2.2);
const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
export function lab(r, g, b) {
  const x = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.9505),
    y = f(0.2126 * r + 0.7152 * g + 0.0722 * b),
    z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.089);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
function project(l, bytes, lo, hi, weights) {
  const buf = statueBytes(bytes, l);
  const at = new Int16Array(buf, 0, l.n * 4),
    paint = new Uint8Array(buf, l.n * 12, l.n * 4);
  const ix = l.wide ? new Uint32Array(buf, l.n * 16, l.i) : new Uint16Array(buf, l.n * 16, l.i);
  const step = (N - 2) / Math.max(...hi.map((v, i) => v - lo[i]));
  const p = new Float32Array(at.length),
    rgb = new Float32Array(p.length);
  for (let i = 0; i < p.length; i += 4)
    for (let k = 0; k < 3; k++) {
      p[i + k] = N * 0.5 + step * (l.c[k] + l.s * at[i + k] - (hi[k] + lo[k]) * 0.5);
      rgb[i + k] = linear[paint[i + k]];
    }
  const out = new Float32Array(size * 6 * 4);
  for (let z = 0; z < 3; z++) {
    const x = (z + 1) % 3,
      y = (z + 2) % 3;
    for (let i = 0; i < ix.length; i += 3) {
      const a = ix[i] * 4,
        b = ix[i + 1] * 4,
        c = ix[i + 2] * 4;
      const ax = p[a + x],
        ay = p[a + y],
        bx = p[b + x],
        by = p[b + y],
        cx = p[c + x],
        cy = p[c + y];
      const ux = bx - ax,
        uy = by - ay,
        vx = cx - ax,
        vy = cy - ay,
        det = ux * vy - uy * vx;
      if (Math.abs(det) < 1e-7) continue;
      const left = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - 0.5)),
        right = Math.min(N - 1, Math.floor(Math.max(ax, bx, cx) - 0.5));
      const bottom = Math.max(0, Math.ceil(Math.min(ay, by, cy) - 0.5)),
        top = Math.min(N - 1, Math.floor(Math.max(ay, by, cy) - 0.5));
      for (let t = bottom; t <= top; t++)
        for (let s = left; s <= right; s++) {
          const u = ((s + 0.5 - ax) * vy - (t + 0.5 - ay) * vx) / det,
            v = ((t + 0.5 - ay) * ux - (s + 0.5 - ax) * uy) / det,
            w = 1 - u - v;
          if (u < 0 || v < 0 || w < 0) continue;
          const d = w * p[a + z] + u * p[b + z] + v * p[c + z];
          for (let j = 0; j < 2; j++) {
            const depth = j ? N - d : d,
              k = ((2 * z + j) * size + t * N + s) * 4;
            if (depth <= out[k]) continue;
            out[k] = depth;
            if (weights) {
              const at = (k / 4) * 6;
              weights[at] = a;
              weights[at + 1] = b;
              weights[at + 2] = c;
              weights[at + 3] = w;
              weights[at + 4] = u;
              weights[at + 5] = v;
            }
            for (let q = 0; q < 3; q++) out[k + 1 + q] = w * rgb[a + q] + u * rgb[b + q] + v * rgb[c + q];
          }
        }
    }
  }
  return out;
}
export function compare(near, fine, coarse, small, fit = false) {
  if (!coarse.n) return { mean: 0, peak: 0, fields: 0 };
  const weights = fit ? new Float32Array(size * 6 * 6) : null;
  const a = project(near, fine, near.lo, near.hi);
  const b = project(coarse, small, near.lo, near.hi, weights);
  const constraints = [];
  let sum = 0,
    peak = 0,
    fields = 0;
  for (let y = 0; y < N * 6; y += field)
    for (let x = 0; x < N; x += field) {
      const row = fit ? new Map() : null;
      const ca = [0, 0, 0],
        cb = [0, 0, 0];
      let count = 0;
      for (let t = y; t < y + field; t++)
        for (let s = x; s < x + field; s++) {
          const k = (t * N + s) * 4;
          if (!a[k] || !b[k]) continue;
          for (let j = 0; j < 3; j++) ((ca[j] += a[k + j + 1]), (cb[j] += b[k + j + 1]));
          if (weights)
            for (let j = 0; j < 3; j++) {
              const q = (k / 4) * 6 + j,
                index = weights[q];
              row.set(index, (row.get(index) ?? 0) + weights[q + 3]);
            }
          count++;
        }
      if (count < 8) continue;
      const aa = lab(...ca.map((v) => v / count)),
        bb = lab(...cb.map((v) => v / count));
      const de = Math.hypot(...aa.map((v, i) => v - bb[i]));
      if (fit) constraints.push({ row: [...row], target: ca, count });
      sum += de;
      peak = Math.max(peak, de);
      fields++;
    }
  const mean = sum / fields;
  if (!fit || !fields || mean <= 1.5) return { mean, peak, fields };
  // A sparse row is the sum of barycentric weights contributing to the
  // field. Simultaneous weighted residual correction in linear light.
  const buffer = statueBytes(small, coarse);
  const bytes = new Uint8Array(buffer, coarse.n * 12, coarse.n * 4);
  const original = bytes.slice(),
    rgb = Float32Array.from(bytes, (b) => linear[b]);
  const prev = rgb.slice(),
    step = new Float32Array(rgb.length),
    inv = new Float32Array(rgb.length);
  const affected = [];
  for (const { row, count } of constraints)
    for (const [i, w] of row) {
      if (!inv[i] && w > 0) affected.push(i);
      inv[i] += w / count;
    }
  for (let pass = 0; pass < 42; pass++) {
    step.fill(0);
    for (const { row, target, count } of constraints) {
      let [r, g, b] = target;
      for (const [i, w] of row) {
        r -= w * rgb[i];
        g -= w * rgb[i + 1];
        b -= w * rgb[i + 2];
      }
      for (const [i, w] of row) {
        const s = w / (count * count);
        step[i] += s * r;
        step[i + 1] += s * g;
        step[i + 2] += s * b;
      }
    }
    for (const i of affected)
      for (let k = i; k < i + 3; k++) {
        const now = rgb[k];
        rgb[k] = Math.max(
          linear[Math.max(0, original[k] - 32)],
          Math.min(linear[Math.min(255, original[k] + 32)], rgb[k] + step[k] / inv[i] + 0.64 * (now - prev[k])),
        );
        prev[k] = now;
      }
  }
  for (const i of affected) for (let k = i; k < i + 3; k++) bytes[k] = Math.round(255 * rgb[k] ** (1 / 2.2));
  let after = 0;
  for (const { row, target, count } of constraints) {
    const v = [0, 0, 0];
    for (const [i, w] of row) for (let j = 0; j < 3; j++) v[j] += w * linear[bytes[i + j]];
    const old = lab(...target.map((q) => q / count)),
      next = lab(...v.map((q) => q / count));
    after += Math.hypot(...old.map((q, j) => q - next[j]));
  }
  if (after >= sum) return { mean, peak, fields };
  return { mean, peak, fields, bytes, after: after / fields };
}

// Only replace the colour stream. Quantisation of positions, the material
// code in the fourth byte, indices and all close geometry stay unchanged.
export function matchFar(fine, small, encoder) {
  const { bytes } = compare(fine.lod, fine.bin, small.lod, small.bin, true);
  if (!bytes) return;
  const { len, n } = small.lod;
  const colour = encoder.encodeVertexBuffer(bytes, n, 4),
    start = len[0] + len[1];
  small.bin = Buffer.concat([small.bin.subarray(0, start), colour, small.bin.subarray(start + len[2])]);
  len[2] = colour.length;
}

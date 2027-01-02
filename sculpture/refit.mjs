import { mesh, views, limit } from './switch.mjs';
import { statueSwitchPixels } from '../src/geometry/statueBytes.ts';
import { MeshoptEncoder as E } from 'meshoptimizer/encoder';
import { MeshoptSimplifier as S } from 'meshoptimizer/simplifier';
await Promise.all([E.ready, S.ready]);
function reduce(m, px, target, lock) {
  const { p, normal, rgb, l } = m;
  const pos = Float32Array.from(p, (v) => v * l.s);
  const attr = new Float32Array(l.n * 6);
  for (let i = 0; i < l.n; i++)
    for (let c = 0; c < 3; c++) {
      attr[i * 6 + c] = normal[i * 4 + c] / 127;
      attr[i * 6 + 3 + c] = rgb[i * 4 + c] / 255;
    }
  const ix = Uint32Array.from(m.ix);
  const [count] = S.simplifyWithUpdate(
    ix,
    pos,
    4,
    attr,
    6,
    [0.45 / px, 0.45 / px, 0.45 / px, 1 / px, 1 / px, 1 / px],
    lock,
    Math.min(ix.length, 3 * Math.floor(target)),
    Infinity,
    ['Permissive'],
  );
  if (!count) return null;
  const indices = ix.slice(0, count),
    [map, n] = E.reorderMesh(indices, true, true);
  const P = new Int16Array(n * 4),
    N = new Int8Array(n * 4),
    C = new Uint8ClampedArray(n * 4);
  const s = lock ? l.s : Math.max(l.s, 0.002);
  for (let i = 0; i < map.length; i++) {
    const j = map[i];
    if (j === 0xffffffff) continue;
    const a = 6 * i,
      inv = 127 / (Math.hypot(attr[a], attr[a + 1], attr[a + 2]) || 1);
    for (let q = 0; q < 3; q++) {
      P[4 * j + q] = Math.min(32767, Math.max(-32767, Math.round(pos[i * 4 + q] / s)));
      N[4 * j + q] = Math.round(inv * attr[a + q]);
      C[4 * j + q] = 255 * attr[a + q + 3];
    }
    C[4 * j + 3] = rgb[4 * i + 3];
  }
  const parts = [
    ...[P, N, C].map((a) => E.encodeVertexBuffer(new Uint8Array(a.buffer), n, a.BYTES_PER_ELEMENT * 4)),
    E.encodeIndexBuffer(new Uint8Array(indices.buffer), count, 4),
  ];
  const lod = { ...l, n, i: count, wide: n > 65535, s, len: parts.map((a) => a.length) };
  return { lod, bin: Buffer.concat(parts) };
}

const linear = Float32Array.from({ length: 256 }, (_, i) => (i / 255) ** 2.2);
// Solve for the six vertex attributes using the fine surface sampled at
// the same subpixels. The only off-diagonal entries of WᵀW are between
// corners of a triangle, so store three per triangle and apply in place.
// A weak prior retains vertices hidden in all eight views.
function fit(fine, m, views) {
  const { l, ix, rgb, normal } = m;
  const cross = new Float64Array(ix.length),
    diag = new Float64Array(l.n),
    mass = new Float64Array(l.n),
    rhs = new Float64Array(l.n * 6),
    t = new Float64Array(6);
  const v = new Float64Array(l.n * 6);
  for (let j = 0; j < l.n; j++)
    for (let c = 0; c < 3; c++) {
      v[j * 6 + c] = normal[j * 4 + c] / 127;
      v[j * 6 + c + 3] = linear[rgb[j * 4 + c]];
    }
  const w = new Float64Array(3);
  for (const { a, b } of views.pairs(m, true)) {
    for (let j = 0; j < a.depth.length; j++) {
      if (!a.depth[j] || !b.depth[j]) continue;
      const d = Math.abs(1 / a.depth[j] - 1 / b.depth[j]);
      const weight = 1 / (1 + 0.09 * d * d);
      const f = a.owner[j],
        g = b.owner[j];
      t.fill(0);
      for (let z = 0; z < 3; z++) {
        const off = fine.ix[f + z] * 4,
          alpha = z === 0 ? 1 - a.u[j] - a.w[j] : z === 1 ? a.u[j] : a.w[j];
        for (let c = 0; c < 3; c++) {
          t[c] += (alpha * fine.normal[off + c]) / 127;
          t[c + 3] += alpha * linear[fine.rgb[off + c]];
        }
      }
      w[0] = 1 - b.u[j] - b.w[j];
      w[1] = b.u[j];
      w[2] = b.w[j];
      for (let z = 0; z < 3; z++) {
        const idx = ix[g + z],
          q = weight * w[z];
        mass[idx] += q;
        diag[idx] += q * w[z];
        cross[g + z] += q * w[(z + 1) % 3];
        for (let c = 0; c < 6; c++) rhs[6 * idx + c] += q * t[c];
      }
    }
  }
  const r = new Float64Array(rhs.length);
  for (let i = 0; i < l.n; i++) {
    const prior = 0.12 + 0.012 * mass[i];
    diag[i] += prior;
    mass[i] += prior;
    for (let c = 0; c < 6; c++) rhs[i * 6 + c] += prior * v[i * 6 + c];
  }
  for (let it = 0; it < 15; it++) {
    r.set(rhs);
    for (let i = 0; i < ix.length; i++) {
      if (!cross[i]) continue;
      const a = 6 * ix[i],
        b = 6 * ix[i % 3 === 2 ? i - 2 : i + 1];
      for (let c = 0; c < 6; c++) {
        r[a + c] -= cross[i] * v[b + c];
        r[b + c] -= cross[i] * v[a + c];
      }
    }
    for (let i = 0; i < l.n; i++)
      for (let c = 0; c < 6; c++) {
        const j = i * 6 + c;
        v[j] = Math.max(c < 3 ? -1 : 0, Math.min(1, v[j] + (r[j] - diag[i] * v[j]) / mass[i]));
      }
  }
  for (let i = 0; i < l.n; i++) {
    const a = i * 6,
      scale = 127 / Math.max(1, Math.hypot(v[a], v[a + 1], v[a + 2]));
    for (let c = 0; c < 3; c++) {
      normal[4 * i + c] = Math.round(scale * v[a + c]);
      rgb[4 * i + c] = Math.round(255 * v[a + c + 3] ** (1 / 2.2));
    }
  }
}

export function candidate(fine, original, px, ratio, views, lock = null) {
  const built = ratio ? reduce(fine, px, Math.max(24, original.lod.i / 3) * ratio, lock) : original;
  if (!built?.lod.i) return null;
  const small = mesh(built.lod, built.bin);
  fit(fine, small, views);
  const { n, len } = built.lod;
  const parts = [
    built.bin.subarray(0, len[0]),
    E.encodeVertexBuffer(new Uint8Array(small.normal.buffer, small.normal.byteOffset, small.normal.byteLength), n, 4),
    E.encodeVertexBuffer(small.rgb, n, 4),
    built.bin.subarray(
      len[0] + len[1] + len[2],
      len.reduce((a, b) => a + b),
    ),
  ];
  return { lod: { ...built.lod, len: parts.map((a) => a.length), px }, bin: Buffer.concat(parts), ...views.measure(small) };
}

// A connected piece beyond a one-pixel dilation of the other silhouette
// can be a missing hand or the tip of a spear. Protect the fine triangles
// at these samples, including their neighbours, on the next contraction.
function protect(fine, small, camera, lock) {
  camera.measure(small, null, (a, b, n, edge) => {
    for (const j of edge) {
      const i = 2 * (Math.floor(j / n) * 2 * n + (j % n));
      for (const k of [i, i + 1, i + 2 * n, i + 2 * n + 1]) {
        if (!a.depth[k]) continue;
        for (let t = 0; t < 3; t++) lock[fine.ix[a.owner[k] + t]] = 1;
      }
    }
  });
  const { ix } = fine,
    prev = lock.slice();
  for (let i = 0; i < ix.length; i += 3) {
    const a = ix[i],
      b = ix[i + 1],
      c = ix[i + 2];
    if (prev[a] || prev[b] || prev[c]) lock[a] = lock[b] = lock[c] = 1;
  }
}

// Choices include the shipped mesh. Try the original switch first, then
// reduce projected span only for outliers that cannot meet the patch limit.
export function choose(record, fine, old, camera, choices) {
  const px = statueSwitchPixels(old.lod);
  const byBytes = (a, b) => a.bin.length - b.bin.length;
  const valid = (t) => t.peak < limit;
  const safe = (t) => valid(t) && t.miss < 6;
  const acceptable = choices.filter(valid).sort(byBytes);
  const cheapest = acceptable[0];
  const best = acceptable.find(safe);
  if (best === cheapest && best) return best;
  if (cheapest) {
    let start = cheapest;
    const lock = new Uint8Array(fine.l.n);
    for (let round = 0; round < 2; round++) {
      protect(fine, mesh(start.lod, start.bin), camera, lock);
      const target = cheapest.lod.i / 3 + lock.reduce((a, b) => a + b) * 1.3;
      const next = candidate(fine, old, px, target / Math.max(24, old.lod.i / 3), camera, lock);
      if (!next) break;
      // A single high-valence fan can lock almost the entire fine mesh.
      if (next.lod.i > 3 * old.lod.i && next.bin.length > old.bin.length + 30000) break;
      if (best && best.bin.length <= next.bin.length) break;
      if (safe(next)) return next;
      start = next;
    }
  }
  if (best) return best;
  for (const scale of [0.95, 0.9, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3, 0.2, 0.15, 0.1, 0.05, 0.02]) {
    const span = px * scale;
    const shot = views(record, fine, span);
    for (const trial of choices.slice().sort(byBytes)) {
      const result = shot.measure(mesh(trial.lod, trial.bin));
      if (safe(result)) return { ...trial, ...result, lod: { ...trial.lod, px: span } };
    }
  }
  throw Error('No acceptable switch for ' + record.id);
}

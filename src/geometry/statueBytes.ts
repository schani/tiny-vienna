import { MeshoptDecoder } from 'meshoptimizer/decoder';

export interface StatueLod {
  /** where it begins in its file, and how long its four parts are there: places, directions, colours, indices */
  off: number;
  /** Stored length of a separately deflated far mesh, if smaller. */
  packed?: number;
  /** Largest projected span in device pixels tested for this far mesh. */
  px?: number;
  len: [number, number, number, number];
  n: number;
  i: number;
  wide: boolean;
  c: [number, number, number];
  s: number;
  lo: [number, number, number];
  hi: [number, number, number];
}

/** Invert scripts/pack_statue_paint.mjs directly into the material
 * attribute. The fourth byte identifies letters, reliefs and finishes. */
function readPaint(raw: Uint8Array, into: Uint8Array): void {
  const n = into.length / 4, count = (raw.length - n - 1) / 4;
  const colors = new Uint32Array(into.buffer, into.byteOffset, n);
  let k = n + 1, r = 0, g = 0, b = 0, a = 0;
  for (let i = 0; i < n; i++) {
    const back = raw[i + 1];
    if (back) { colors[i] = colors[i - back]; continue; }
    r += raw[k]; g += raw[k + count]; b += raw[k + count * 2]; a += raw[k + count * 3];
    k++;
    colors[i] = ((r + g) & 255) | ((g & 255) << 8) | (((b + g) & 255) << 16) | (a << 24);
  }
}

/** Deterministic Hastings acos matching scripts/pack_statue_mesh.mjs. */
function fastAcos(x: number): number {
  const y = x < 0 ? (x < -1 ? 1 : -x) : (x > 1 ? 1 : x);
  const r = Math.sqrt(1 - y) * (1.5707288 + y * (-0.2121144 + y * (0.074261 - y * 0.0187293)));
  return x < 0 ? 3.1415927 - r : r;
}

const STACK_MAX = 64, MAX_STACK = 2048;
const EMPTY_I32 = new Int32Array(0);
const EMPTY_U8 = new Uint8Array(0);
/** Exact rounded integer square root for radius-127 sphere reconstruction (16 KB). */
const SPHERE_SQRT = Uint8Array.from({ length: 16130 }, (_, r2) => Math.round(Math.sqrt(r2)));

/** Accumulate face normals into sx/sy/sz; separated so V8 specialises monomorphic index views. */
function accumNormals(pos: Int16Array, idx: Uint16Array | Uint32Array, nt: number, sx: Float32Array, sy: Float32Array, sz: Float32Array, useAngle: boolean): void {
  const end = nt * 3;
  if (!useAngle) {
    for (let t = 0; t < end; t += 3) {
      const a = idx[t], b = idx[t + 1], c = idx[t + 2];
      const a4 = a << 2, b4 = b << 2, c4 = c << 2;
      const ax = pos[a4], ay = pos[a4 + 1], az = pos[a4 + 2];
      const ex = pos[b4] - ax, ey = pos[b4 + 1] - ay, ez = pos[b4 + 2] - az;
      const fx = pos[c4] - ax, fy = pos[c4 + 1] - ay, fz = pos[c4 + 2] - az;
      const nx = ey * fz - ez * fy, ny = ez * fx - ex * fz, nz = ex * fy - ey * fx;
      sx[a] += nx; sy[a] += ny; sz[a] += nz;
      sx[b] += nx; sy[b] += ny; sz[b] += nz;
      sx[c] += nx; sy[c] += ny; sz[c] += nz;
    }
  } else {
    for (let t = 0; t < end; t += 3) {
      const a = idx[t], b = idx[t + 1], c = idx[t + 2];
      const a4 = a << 2, b4 = b << 2, c4 = c << 2;
      const ax = pos[a4], ay = pos[a4 + 1], az = pos[a4 + 2];
      const ex = pos[b4] - ax, ey = pos[b4 + 1] - ay, ez = pos[b4 + 2] - az;
      const fx = pos[c4] - ax, fy = pos[c4 + 1] - ay, fz = pos[c4 + 2] - az;
      const nx = ey * fz - ez * fy, ny = ez * fx - ex * fz, nz = ex * fy - ey * fx;
      const l = Math.sqrt(nx * nx + ny * ny + nz * nz);
      if (!l) continue;
      const gx = fx - ex, gy = fy - ey, gz = fz - ez;
      const le = Math.sqrt(ex * ex + ey * ey + ez * ez) || 1;
      const lf = Math.sqrt(fx * fx + fy * fy + fz * fz) || 1;
      const lg = Math.sqrt(gx * gx + gy * gy + gz * gz) || 1;
      const wa = fastAcos((ex * fx + ey * fy + ez * fz) / (le * lf)) / l;
      const wb = fastAcos(-(ex * gx + ey * gy + ez * gz) / (le * lg)) / l;
      const wc = fastAcos((fx * gx + fy * gy + fz * gz) / (lf * lg)) / l;
      sx[a] += nx * wa; sy[a] += ny * wa; sz[a] += nz * wa;
      sx[b] += nx * wb; sy[b] += ny * wb; sz[b] += nz * wb;
      sx[c] += nx * wc; sy[c] += ny * wc; sz[c] += nz * wc;
    }
  }
}

/** Reconstruct sparse alpha runs into rgb[i*4 + 3]. */
function decodeAlpha(aRunBuf: Uint8Array, rgb: Uint8Array, n: number): void {
  const len = aRunBuf.length;
  let ai = 0, aAt = 0, curA = 255;
  while (aAt < len) {
    let run = 0, sh = 0, b: number;
    do { b = aRunBuf[aAt++]; run |= (b & 127) << sh; sh += 7; } while (b & 128);
    for (let end = ai + run; ai < end; ai++) rgb[(ai << 2) + 3] = curA;
    let nextA = 0; sh = 0;
    do { b = aRunBuf[aAt++]; nextA |= (b & 127) << sh; sh += 7; } while (b & 128);
    curA = nextA;
  }
  for (; ai < n; ai++) rgb[(ai << 2) + 3] = curA;
}

/** Reconstruct exact int8 normals from incident face normals and unit-sphere residuals. */
function decodeNormals(pos: Int16Array, idx: Uint16Array | Uint32Array, duv: Uint8Array, dd2: Uint8Array, ddEsc: Uint8Array, nor: Int8Array, n: number, nt: number, useAngle: boolean): void {
  const sx = new Float32Array(n), sy = new Float32Array(n), sz = new Float32Array(n);
  accumNormals(pos, idx, nt, sx, sy, sz, useAngle);
  let ddAt = 0;
  for (let i = 0; i < n; i++) {
    const x = sx[i], y = sy[i], z = sz[i];
    const l = Math.sqrt(x * x + y * y + z * z) || 1, inv = 127 / l;
    const gx = Math.round(x * inv), gy = Math.round(y * inv), gz = Math.round(z * inv);
    const du = (duv[i] << 24) >> 24, dv0 = (duv[n + i] << 24) >> 24;
    const dc = (dd2[i >> 2] >>> ((i & 3) * 2)) & 3;
    const dd = dc === 0 ? 0 : dc === 1 ? 1 : dc === 2 ? -1 : ((ddEsc[ddAt++] << 24) >> 24);
    const ax = gx < 0 ? -gx : gx, ay = gy < 0 ? -gy : gy, az = gz < 0 ? -gz : gz;
    let nx: number, ny: number, nz: number;
    if (ax >= ay && ax >= az) {
      ny = ((gy + du) << 24) >> 24; nz = ((gz + dv0) << 24) >> 24;
      const r2 = 16129 - ny * ny - nz * nz;
      nx = (((gx < 0 ? -1 : 1) * (r2 > 0 ? SPHERE_SQRT[r2] : 0) + dd) << 24) >> 24;
    } else if (ay >= az) {
      nx = ((gx + du) << 24) >> 24; nz = ((gz + dv0) << 24) >> 24;
      const r2 = 16129 - nx * nx - nz * nz;
      ny = (((gy < 0 ? -1 : 1) * (r2 > 0 ? SPHERE_SQRT[r2] : 0) + dd) << 24) >> 24;
    } else {
      nx = ((gx + du) << 24) >> 24; ny = ((gy + dv0) << 24) >> 24;
      const r2 = 16129 - nx * nx - ny * ny;
      nz = (((gz < 0 ? -1 : 1) * (r2 > 0 ? SPHERE_SQRT[r2] : 0) + dd) << 24) >> 24;
    }
    const o4 = i << 2;
    nor[o4] = nx; nor[o4 + 1] = ny; nor[o4 + 2] = nz;
  }
}

/** Decode place-welded connectivity, plane-parallelogram positions and neighbour-predicted RGB. */
function decodeTopology(
  n: number, nt: number, np: number, cd: number, hasSplits: boolean, useLin: boolean, kRi: number, kBi: number,
  clers: Uint8Array, escBuf: Uint8Array, oldPBuf: Uint8Array, ffBuf: Uint8Array, foBuf: Uint8Array,
  sbBuf: Uint8Array, smBuf: Uint8Array, ceBuf: Uint8Array, posB: Uint8Array, posOv: Uint8Array,
  sameBits: Uint8Array, encCol: Uint8Array, pos: Int16Array, rgb: Uint8Array, idx: Uint16Array | Uint32Array
): void {
  const placePos = new Int16Array(np * 3);
  const stPA = new Int32Array(MAX_STACK), stPB = new Int32Array(MAX_STACK), stPD = new Int32Array(MAX_STACK);
  const stQA = hasSplits ? new Int32Array(MAX_STACK) : EMPTY_I32;
  const stQB = hasSplits ? new Int32Array(MAX_STACK) : EMPTY_I32;
  let stLen = 0;
  const leaves = new Int32Array(np).fill(-1), comes = new Int32Array(np).fill(-1);
  const latestCorner = hasSplits ? new Int32Array(np).fill(-1) : EMPTY_I32;
  const prevCorner = hasSplits ? new Int32Array(n).fill(-1) : EMPTY_I32;
  const ps3 = new Int32Array(3), hints3 = new Int32Array(3), qs3 = new Int32Array(3);

  let nextP = 0, nextV = 0, escAt = 0, oldPAt = 0, ffAt = 0, foAt = 0, smAt = 0, ceAt = 0, ovAt = 0, colAt = 0, lastFreeP = 0;
  const np2 = np * 2, cd2 = cd * 2;

  for (let t = 0; t < nt; t++) {
    const code = (clers[t >> 2] >>> ((t & 3) * 2)) & 3;
    let pa = 0, pb = 0, pd = 0, pc = 0, hintA = -1, hintB = -1, isNewP = false, isFree = false, fmask = 0;
    if (code < 3) {
      const ei = --stLen;
      pa = stPB[ei]; pb = stPA[ei]; pd = stPD[ei];
      if (hasSplits) { hintA = stQB[ei]; hintB = stQA[ei]; }
      if (code === 0) { isNewP = true; pc = nextP++; }
      else if (code === 1) pc = leaves[pa];
      else pc = comes[pb];
    } else {
      const eop = escBuf[escAt++];
      if (eop === 255) {
        isFree = true;
        fmask = ffBuf[ffAt++];
      } else {
        const kind = eop >>> 6;
        const hit = kind === 1 ? (eop & 63) : ((eop & 63) + 1);
        const ei = stLen - 1 - hit;
        pa = stPB[ei]; pb = stPA[ei]; pd = stPD[ei];
        if (hasSplits) { hintA = stQB[ei]; hintB = stQA[ei]; }
        stLen--;
        for (let m = ei; m < stLen; m++) {
          stPA[m] = stPA[m + 1]; stPB[m] = stPB[m + 1]; stPD[m] = stPD[m + 1];
          if (hasSplits) { stQA[m] = stQA[m + 1]; stQB[m] = stQB[m + 1]; }
        }
        if (kind === 0) { isNewP = true; pc = nextP++; }
        else if (kind === 2) pc = leaves[pa];
        else if (kind === 3) pc = comes[pb];
        else {
          let z = 0, sh = 0, b: number;
          do { b = oldPBuf[oldPAt++]; z |= (b & 127) << sh; sh += 7; } while (b & 128);
          pc = pa + ((z >>> 1) ^ -(z & 1));
        }
      }
    }

    if (!isFree) {
      if (isNewP) {
        let zu = posB[pc]; if (zu === 255) { zu = posOv[ovAt] | (posOv[ovAt + 1] << 8); ovAt += 2; }
        let zv = posB[np + pc]; if (zv === 255) { zv = posOv[ovAt] | (posOv[ovAt + 1] << 8); ovAt += 2; }
        let zw = posB[np2 + pc]; if (zw === 255) { zw = posOv[ovAt] | (posOv[ovAt + 1] << 8); ovAt += 2; }
        const ru = (zu >>> 1) ^ -(zu & 1), rv = (zv >>> 1) ^ -(zv & 1), rw = (zw >>> 1) ^ -(zw & 1);
        const a = pa * 3, b = pb * 3, d = pd * 3;
        const ax = placePos[a], ay = placePos[a + 1], az = placePos[a + 2];
        const bx = placePos[b] - ax, by = placePos[b + 1] - ay, bz = placePos[b + 2] - az;
        const dx = placePos[d] - ax, dy = placePos[d + 1] - ay, dz = placePos[d + 2] - az;
        const nx = by * dz - bz * dy, ny = bz * dx - bx * dz, nz = bx * dy - by * dx;
        const mx = nx < 0 ? -nx : nx, my = ny < 0 ? -ny : ny, mz = nz < 0 ? -nz : nz;
        const c = mx >= my && mx >= mz ? 0 : my >= mz ? 1 : 2;
        const u = c === 2 ? 0 : c + 1, v = u === 2 ? 0 : u + 1;
        const xu = ((placePos[b + u] - placePos[d + u] + placePos[a + u] + ru) << 16) >> 16;
        const xv = ((placePos[b + v] - placePos[d + v] + placePos[a + v] + rv) << 16) >> 16;
        const nu = u === 0 ? nx : u === 1 ? ny : nz, nv = v === 0 ? nx : v === 1 ? ny : nz, nc = c === 0 ? nx : c === 1 ? ny : nz;
        const gc = nc ? placePos[a + c] - Math.round((nu * (xu - placePos[a + u]) + nv * (xv - placePos[a + v])) / nc)
                      : placePos[b + c] - placePos[d + c] + placePos[a + c];
        const o3 = pc * 3;
        placePos[o3 + u] = xu; placePos[o3 + v] = xv; placePos[o3 + c] = ((gc + rw) << 16) >> 16;
      }

      let qa: number, qb: number, qc: number;
      if (!hasSplits || !(sbBuf[t >> 3] & (1 << (t & 7)))) {
        qa = hasSplits ? hintA : pa;
        qb = hasSplits ? hintB : pb;
        if (isNewP) {
          qc = nextV++;
          const o4 = qc << 2, o3 = pc * 3;
          pos[o4] = placePos[o3]; pos[o4 + 1] = placePos[o3 + 1]; pos[o4 + 2] = placePos[o3 + 2];
          if (useLin && (sameBits[qc >> 3] & (1 << (qc & 7)))) {
            const p4 = qa << 2;
            rgb[o4] = rgb[p4]; rgb[o4 + 1] = rgb[p4 + 1]; rgb[o4 + 2] = rgb[p4 + 2];
          } else {
            const a4 = qa << 2, b4 = qb << 2;
            const pr = (rgb[a4] + rgb[b4]) >> 1, pg = (rgb[a4 + 1] + rgb[b4 + 1]) >> 1, pb0 = (rgb[a4 + 2] + rgb[b4 + 2]) >> 1;
            const dgB = encCol[colAt], g = (pg + dgB) & 255;
            if (useLin) {
              const dg = (dgB << 24) >> 24;
              rgb[o4] = (pr + ((kRi * dg + 32) >> 6) + encCol[cd + colAt]) & 255;
              rgb[o4 + 1] = g;
              rgb[o4 + 2] = (pb0 + ((kBi * dg + 32) >> 6) + encCol[cd2 + colAt]) & 255;
            } else {
              rgb[o4] = (g + (pr - pg) + encCol[cd + colAt]) & 255;
              rgb[o4 + 1] = g;
              rgb[o4 + 2] = (g + (pb0 - pg) + encCol[cd2 + colAt]) & 255;
            }
            colAt++;
          }
          if (hasSplits) { prevCorner[qc] = latestCorner[pc]; latestCorner[pc] = qc; }
        } else {
          qc = hasSplits ? latestCorner[pc] : pc;
        }
      } else {
        const cm = smBuf[smAt++];
        ps3[0] = pa; ps3[1] = pb; ps3[2] = pc;
        hints3[0] = hintA; hints3[1] = hintB; hints3[2] = -1;
        for (let j = 0; j < 3; j++) {
          const cc = (cm >>> (j * 2)) & 3, pp = ps3[j], hi = hints3[j];
          if (cc === 1) {
            const nv = nextV++, o4 = nv << 2, o3 = pp * 3;
            pos[o4] = placePos[o3]; pos[o4 + 1] = placePos[o3 + 1]; pos[o4 + 2] = placePos[o3 + 2];
            const parA = j === 0 ? hintA : qs3[0];
            const parB = j === 0 ? -1 : j === 1 ? hintB : qs3[1];
            if (useLin && (sameBits[nv >> 3] & (1 << (nv & 7)))) {
              const p4 = parA << 2;
              rgb[o4] = rgb[p4]; rgb[o4 + 1] = rgb[p4 + 1]; rgb[o4 + 2] = rgb[p4 + 2];
            } else {
              let pr = 0, pg = 0, pb0 = 0;
              if (parA >= 0 && parB >= 0) {
                pr = (rgb[parA << 2] + rgb[parB << 2]) >> 1; pg = (rgb[(parA << 2) + 1] + rgb[(parB << 2) + 1]) >> 1; pb0 = (rgb[(parA << 2) + 2] + rgb[(parB << 2) + 2]) >> 1;
              } else if (parA >= 0) { pr = rgb[parA << 2]; pg = rgb[(parA << 2) + 1]; pb0 = rgb[(parA << 2) + 2]; }
              const dgB = encCol[colAt], g = (pg + dgB) & 255;
              if (useLin) {
                const dg = (dgB << 24) >> 24;
                rgb[o4] = (pr + ((kRi * dg + 32) >> 6) + encCol[cd + colAt]) & 255;
                rgb[o4 + 1] = g;
                rgb[o4 + 2] = (pb0 + ((kBi * dg + 32) >> 6) + encCol[cd2 + colAt]) & 255;
              } else {
                rgb[o4] = (g + (pr - pg) + encCol[cd + colAt]) & 255;
                rgb[o4 + 1] = g;
                rgb[o4 + 2] = (g + (pb0 - pg) + encCol[cd2 + colAt]) & 255;
              }
              colAt++;
            }
            prevCorner[nv] = latestCorner[pp]; latestCorner[pp] = nv;
            qs3[j] = nv;
          } else {
            const def = hi >= 0 ? hi : latestCorner[pp];
            if (cc === 0) qs3[j] = def;
            else {
              let z = 0, sh = 0, b: number;
              do { b = ceBuf[ceAt++]; z |= (b & 127) << sh; sh += 7; } while (b & 128);
              let rank = (z >>> 1) ^ -(z & 1), c = latestCorner[pp];
              for (; c !== -1; c = prevCorner[c]) { if (c === def) continue; if (rank-- === 0) break; }
              qs3[j] = c;
            }
          }
        }
        qa = qs3[0]; qb = qs3[1]; qc = qs3[2];
      }
      const t3 = t * 3;
      idx[t3] = qa; idx[t3 + 1] = qb; idx[t3 + 2] = qc;
      if (leaves[pb] === pa) leaves[pb] = -1;
      if (comes[pa] === pb) comes[pa] = -1;
      if (pb !== pc) {
        if (leaves[pc] === pb || comes[pb] === pc) { if (leaves[pc] === pb) leaves[pc] = -1; if (comes[pb] === pc) comes[pb] = -1; }
        else {
          leaves[pb] = pc; comes[pc] = pb;
          if (stLen === MAX_STACK) {
            stPA.copyWithin(0, MAX_STACK - STACK_MAX); stPB.copyWithin(0, MAX_STACK - STACK_MAX); stPD.copyWithin(0, MAX_STACK - STACK_MAX);
            if (hasSplits) { stQA.copyWithin(0, MAX_STACK - STACK_MAX); stQB.copyWithin(0, MAX_STACK - STACK_MAX); }
            stLen = STACK_MAX;
          }
          stPA[stLen] = pb; stPB[stLen] = pc; stPD[stLen] = pa;
          if (hasSplits) { stQA[stLen] = qb; stQB[stLen] = qc; }
          stLen++;
        }
      }
      if (pc !== pa) {
        if (leaves[pa] === pc || comes[pc] === pa) { if (leaves[pa] === pc) leaves[pa] = -1; if (comes[pc] === pa) comes[pc] = -1; }
        else {
          leaves[pc] = pa; comes[pa] = pc;
          if (stLen === MAX_STACK) {
            stPA.copyWithin(0, MAX_STACK - STACK_MAX); stPB.copyWithin(0, MAX_STACK - STACK_MAX); stPD.copyWithin(0, MAX_STACK - STACK_MAX);
            if (hasSplits) { stQA.copyWithin(0, MAX_STACK - STACK_MAX); stQB.copyWithin(0, MAX_STACK - STACK_MAX); }
            stLen = STACK_MAX;
          }
          stPA[stLen] = pc; stPB[stLen] = pa; stPD[stLen] = pb;
          if (hasSplits) { stQA[stLen] = qc; stQB[stLen] = qa; }
          stLen++;
        }
      }
    } else {
      for (let j = 0; j < 3; j++) {
        if (fmask & (1 << j)) {
          const pp = nextP++;
          let zu = posB[pp]; if (zu === 255) { zu = posOv[ovAt] | (posOv[ovAt + 1] << 8); ovAt += 2; }
          let zv = posB[np + pp]; if (zv === 255) { zv = posOv[ovAt] | (posOv[ovAt + 1] << 8); ovAt += 2; }
          let zw = posB[np2 + pp]; if (zw === 255) { zw = posOv[ovAt] | (posOv[ovAt + 1] << 8); ovAt += 2; }
          const ru = (zu >>> 1) ^ -(zu & 1), rv = (zv >>> 1) ^ -(zv & 1), rw = (zw >>> 1) ^ -(zw & 1);
          const a = j === 0 ? (pp > 0 ? (pp - 1) * 3 : -1) : ps3[j - 1] * 3;
          if (a >= 0) {
            placePos[pp * 3] = ((placePos[a] + ru) << 16) >> 16;
            placePos[pp * 3 + 1] = ((placePos[a + 1] + rv) << 16) >> 16;
            placePos[pp * 3 + 2] = ((placePos[a + 2] + rw) << 16) >> 16;
          } else { placePos[pp * 3] = ru; placePos[pp * 3 + 1] = rv; placePos[pp * 3 + 2] = rw; }
          ps3[j] = pp;
        } else {
          let z = 0, sh = 0, b: number;
          do { b = foBuf[foAt++]; z |= (b & 127) << sh; sh += 7; } while (b & 128);
          lastFreeP += (z >>> 1) ^ -(z & 1);
          ps3[j] = lastFreeP;
        }
      }
      const isSplit = hasSplits && (sbBuf[t >> 3] & (1 << (t & 7))) !== 0;
      const cm = isSplit ? smBuf[smAt++] : (((fmask & 1) ? 1 : 0) | ((fmask & 2) ? 4 : 0) | ((fmask & 4) ? 16 : 0));
      for (let j = 0; j < 3; j++) {
        const cc = (cm >>> (j * 2)) & 3, pp = ps3[j];
        if (cc === 1) {
          const nv = nextV++, o4 = nv << 2, o3 = pp * 3;
          pos[o4] = placePos[o3]; pos[o4 + 1] = placePos[o3 + 1]; pos[o4 + 2] = placePos[o3 + 2];
          const parA = j === 0 ? (nv > 0 ? nv - 1 : -1) : j === 1 ? qs3[0] : qs3[1];
          const parB = j === 2 ? qs3[0] : -1;
          if (useLin && (sameBits[nv >> 3] & (1 << (nv & 7)))) {
            const p4 = parA << 2;
            rgb[o4] = rgb[p4]; rgb[o4 + 1] = rgb[p4 + 1]; rgb[o4 + 2] = rgb[p4 + 2];
          } else {
            let pr = 0, pg = 0, pb0 = 0;
            if (parA >= 0 && parB >= 0) {
              pr = (rgb[parA << 2] + rgb[parB << 2]) >> 1; pg = (rgb[(parA << 2) + 1] + rgb[(parB << 2) + 1]) >> 1; pb0 = (rgb[(parA << 2) + 2] + rgb[(parB << 2) + 2]) >> 1;
            } else if (parA >= 0) { pr = rgb[parA << 2]; pg = rgb[(parA << 2) + 1]; pb0 = rgb[(parA << 2) + 2]; }
            const dgB = encCol[colAt], g = (pg + dgB) & 255;
            if (useLin) {
              const dg = (dgB << 24) >> 24;
              rgb[o4] = (pr + ((kRi * dg + 32) >> 6) + encCol[cd + colAt]) & 255;
              rgb[o4 + 1] = g;
              rgb[o4 + 2] = (pb0 + ((kBi * dg + 32) >> 6) + encCol[cd2 + colAt]) & 255;
            } else {
              rgb[o4] = (g + (pr - pg) + encCol[cd + colAt]) & 255;
              rgb[o4 + 1] = g;
              rgb[o4 + 2] = (g + (pb0 - pg) + encCol[cd2 + colAt]) & 255;
            }
            colAt++;
          }
          if (hasSplits) { prevCorner[nv] = latestCorner[pp]; latestCorner[pp] = nv; }
          qs3[j] = nv;
        } else if (cc === 0) {
          qs3[j] = hasSplits ? latestCorner[pp] : pp;
        } else {
          let z = 0, sh = 0, b: number;
          do { b = ceBuf[ceAt++]; z |= (b & 127) << sh; sh += 7; } while (b & 128);
          let rank = (z >>> 1) ^ -(z & 1);
          const def = latestCorner[pp];
          let c = def;
          for (; c !== -1; c = prevCorner[c]) { if (c === def) continue; if (rank-- === 0) break; }
          qs3[j] = c;
        }
      }
      const t3 = t * 3;
      idx[t3] = qs3[0]; idx[t3 + 1] = qs3[1]; idx[t3 + 2] = qs3[2];
      for (let j = 0; j < 3; j++) {
        const ea = ps3[j], eb = ps3[(j + 1) % 3], ed = ps3[(j + 2) % 3];
        if (ea === eb) continue;
        if (leaves[eb] === ea || comes[ea] === eb) { if (leaves[eb] === ea) leaves[eb] = -1; if (comes[ea] === eb) comes[ea] = -1; }
        else {
          leaves[ea] = eb; comes[eb] = ea;
          if (stLen === MAX_STACK) {
            stPA.copyWithin(0, MAX_STACK - STACK_MAX); stPB.copyWithin(0, MAX_STACK - STACK_MAX); stPD.copyWithin(0, MAX_STACK - STACK_MAX);
            if (hasSplits) { stQA.copyWithin(0, MAX_STACK - STACK_MAX); stQB.copyWithin(0, MAX_STACK - STACK_MAX); }
            stLen = STACK_MAX;
          }
          stPA[stLen] = ea; stPB[stLen] = eb; stPD[stLen] = ed;
          if (hasSplits) { stQA[stLen] = qs3[j]; stQB[stLen] = qs3[(j + 1) % 3]; }
          stLen++;
        }
      }
    }
  }
}

/** Invert scripts/pack_statue_mesh.mjs (magic byte 0x02) directly into the
 * GPU-ready pos/nrm/col/idx buffer with zero attribute loss. */
function readMesh(raw: Uint8Array, l: StatueLod): ArrayBuffer {
  const n = l.n, nt = l.i / 3;
  const dv = new DataView(raw.buffer, raw.byteOffset, 48);
  const flags = raw[1];
  const useAngle = (flags & 1) !== 0;
  const useLin = (flags & 2) !== 0;
  const hasSplits = (flags & 4) !== 0;
  const kRi = (raw[2] << 24) >> 24, kBi = (raw[3] << 24) >> 24;
  const np = dv.getUint32(4, true);
  const escLen = dv.getUint32(8, true);
  const oldPLen = dv.getUint32(12, true);
  const ffLen = dv.getUint32(16, true);
  const foLen = dv.getUint32(20, true);
  const smLen = dv.getUint32(24, true);
  const ceLen = dv.getUint32(28, true);
  const posOvLen = dv.getUint32(32, true);
  const ddEscLen = dv.getUint32(36, true);
  const aRunLen = dv.getUint32(40, true);
  const cd = dv.getUint32(44, true);

  let off = 48;
  const clers = raw.subarray(off, (off += (nt + 3) >> 2));
  const escBuf = raw.subarray(off, (off += escLen));
  const oldPBuf = raw.subarray(off, (off += oldPLen));
  const ffBuf = raw.subarray(off, (off += ffLen));
  const foBuf = raw.subarray(off, (off += foLen));
  const sbBuf = raw.subarray(off, (off += hasSplits ? ((nt + 7) >> 3) : 0));
  const smBuf = raw.subarray(off, (off += smLen));
  const ceBuf = raw.subarray(off, (off += ceLen));
  const posB = raw.subarray(off, (off += np * 3));
  const posOv = raw.subarray(off, (off += posOvLen));
  const duv = raw.subarray(off, (off += n * 2));
  const dd2 = raw.subarray(off, (off += (n + 3) >> 2));
  const ddEsc = raw.subarray(off, (off += ddEscLen));
  const aRunBuf = raw.subarray(off, (off += aRunLen));
  const sameBits = useLin ? raw.subarray(off, (off += (n + 7) >> 3)) : EMPTY_U8;
  const encCol = raw.subarray(off);

  const size = l.wide ? 4 : 2;
  const into = new Uint8Array(n * 16 + l.i * size);
  const pos = new Int16Array(into.buffer, 0, n * 4);
  const nor = new Int8Array(into.buffer, n * 8, n * 4);
  const rgb = new Uint8Array(into.buffer, n * 12, n * 4);
  const idx = l.wide ? new Uint32Array(into.buffer, n * 16, l.i) : new Uint16Array(into.buffer, n * 16, l.i);

  decodeTopology(n, nt, np, cd, hasSplits, useLin, kRi, kBi, clers, escBuf, oldPBuf, ffBuf, foBuf, sbBuf, smBuf, ceBuf, posB, posOv, sameBits, encCol, pos, rgb, idx);
  decodeAlpha(aRunBuf, rgb, n);
  decodeNormals(pos, idx, duv, dd2, ddEsc, nor, n, nt, useAngle);
  return into.buffer;
}

/** One shape as it lies in memory: places, directions, colours, indices one after the other. `coded`: its bytes in the file (sculpture/bake.ts). */
export function statueBytes(coded: Uint8Array, l: StatueLod): ArrayBuffer {
  if (coded.length && coded[0] === 2) return readMesh(coded, l);
  const size = l.wide ? 4 : 2, into = new Uint8Array(l.n * 16 + l.i * size);
  let from = 0, to = 0;
  for (const [k, bytes] of [8, 4, 4, size].entries()) {
    const count = k < 3 ? l.n : l.i, part = coded.subarray(from, (from += l.len[k])), room = into.subarray(to, (to += count * bytes));
    if (!count) continue;
    if (k === 2 && part[0] === 0) readPaint(part, room);
    else if (k < 3) MeshoptDecoder.decodeVertexBuffer(room, count, bytes, part);
    else MeshoptDecoder.decodeIndexBuffer(room, count, bytes, part);
  }
  return into.buffer;
}

// The stored channels are bytes. Round to the very same unsigned short
// once per possible input rather than taking four powers per vertex.
const LINEAR = Uint16Array.from({ length: 256 }, (_, x) => Math.pow(x / 255, 2.2) * 65535);
export function linearPaint(rgb: Uint8Array): Uint16Array {
  const lin = new Uint16Array(rgb.length);
  for (let i = 0; i < rgb.length; i++) lin[i] = LINEAR[rgb[i]];
  return lin;
}

/** Retain the original switch for works that have not yet been measured. */
export function statueSwitchPixels(far: StatueLod): number {
  return far.px ?? (far.n ? 2.4 * Math.sqrt(far.n) : 32);
}

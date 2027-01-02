/**
 * Lossless geometric mesh packer for public/data/statues/*.bin (and far statues.bin).
 *
 * Preserves the exact triangle multiset and exact quantized vertex attributes
 * (Int16 position, Int8 normal, Uint8 RGBA — zero geometric or colour error):
 *   1. Welds vertices at identical quantized positions into unique places, then
 *      traverses triangles across open place-edges (keeping relief panels contiguous),
 *      closing boundary ears via leaves[pa]/comes[pb] and pruning closed edges.
 *   2. Codes connectivity with 2-bit top-of-stack opcodes + compact escape/delta
 *      streams + 1-bit split-corner flag per triangle.
 *   3. Predicts each new place via in-plane parallelogram + exact triangle-plane
 *      projection, stored as 0..254 zigzag bytes plus a sparse uint16 overflow stream.
 *   4. Predicts vertex normals from incident face normals (area-weighted, or
 *      angle-weighted when L1 error drops > 20%) and reconstructs the dominant
 *      component on the radius-127 sphere with a 2-bit residual stream.
 *   5. Stores sparse alpha runs and predicts RGB from connected triangle neighbours
 *      (choosing plain or linear R/B-on-G slope + exact-match bitset by entropy).
 *
 * Magic byte 0x02 at offset 0 distinguishes this format from meshopt (0xa0/0xa1).
 * Falls back to scripts/pack_statue_paint.mjs whenever the new stream is not smaller.
 */
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { promisify } from 'node:util';
import { deflateRaw, gzip } from 'node:zlib';
import { packStatue as packPaint } from './pack_statue_paint.mjs';

const zip = promisify(gzip);
const defRaw = promisify(deflateRaw);

const STACK_MAX = 64;
const MAX_STACK = 2048;

const zz = (v) => ((v << 1) ^ (v >> 31)) >>> 0;

/** Deterministic Hastings acos matching src/geometry/statueBytes.ts. */
function fastAcos(x) {
  const y = x < 0 ? (x < -1 ? 1 : -x) : (x > 1 ? 1 : x);
  const r = Math.sqrt(1 - y) * (1.5707288 + y * (-0.2121144 + y * (0.074261 - y * 0.0187293)));
  return x < 0 ? 3.1415927 - r : r;
}

function encodeVarints(arr) {
  const out = [];
  for (let i = 0; i < arr.length; i++) {
    let z = zz(arr[i]);
    while (z >= 128) { out.push((z & 127) | 128); z >>>= 7; }
    out.push(z);
  }
  return Uint8Array.from(out);
}

function encodeUvarints(arr) {
  const out = [];
  for (let i = 0; i < arr.length; i++) {
    let z = arr[i] >>> 0;
    while (z >= 128) { out.push((z & 127) | 128); z >>>= 7; }
    out.push(z);
  }
  return Uint8Array.from(out);
}

function entropyBytes(u8) {
  if (!u8.length) return 0;
  const cnt = new Uint32Array(256);
  for (let i = 0; i < u8.length; i++) cnt[u8[i]]++;
  let h = 0;
  const inv = 1 / u8.length;
  for (let i = 0; i < 256; i++) if (cnt[i]) h -= cnt[i] * Math.log2(cnt[i] * inv);
  return h / 8;
}

/** Decode legacy meshopt (or pack_statue_paint) buffer into raw pos/nrm/col/idx views. */
function decodeLegacy(raw, lod) {
  const n = lod.n, ni = lod.i, size = lod.wide ? 4 : 2;
  const buf = new ArrayBuffer(n * 16 + ni * size);
  const pos = new Int16Array(buf, 0, n * 4);
  const nor = new Int8Array(buf, n * 8, n * 4);
  const rgb = new Uint8Array(buf, n * 12, n * 4);
  const idx = lod.wide ? new Uint32Array(buf, n * 16, ni) : new Uint16Array(buf, n * 16, ni);
  let off = 0;
  MeshoptDecoder.decodeVertexBuffer(new Uint8Array(buf, 0, n * 8), n, 8, raw.subarray(off, (off += lod.len[0])));
  MeshoptDecoder.decodeVertexBuffer(new Uint8Array(buf, n * 8, n * 4), n, 4, raw.subarray(off, (off += lod.len[1])));
  MeshoptDecoder.decodeVertexBuffer(rgb, n, 4, raw.subarray(off, (off += lod.len[2])));
  MeshoptDecoder.decodeIndexBuffer(new Uint8Array(buf, n * 16, ni * size), ni, size, raw.subarray(off, (off += lod.len[3])));
  return { pos, nor, rgb, idx };
}

/** Encode decoded mesh attributes into uncompressed format v2 bytes, or null if not applicable. */
export function encodeStatueMesh(pos, nor, rgb, idx, lod) {
  const n = lod.n, nt = lod.i / 3;
  if (n < 64 || nt < 32 || (lod.i % 3) !== 0) return null;

  // Verify padding bytes are zero (format v2 assumes pos[3]===0 and nor[3]===0).
  for (let i = 3; i < n * 4; i += 4) if (pos[i] !== 0 || nor[i] !== 0) return null;

  // 1. Weld identical quantized (x, y, z) positions into unique places.
  const placeMap = new Map();
  const placeOfOldV = new Int32Array(n);
  let numPlaces = 0;
  for (let i = 0; i < n; i++) {
    const k = ((pos[i * 4] + 32768) * 65536 + (pos[i * 4 + 1] + 32768)) * 65536 + (pos[i * 4 + 2] + 32768);
    let p = placeMap.get(k);
    if (p === undefined) { p = numPlaces++; placeMap.set(k, p); }
    placeOfOldV[i] = p;
  }

  // 2. Partition triangles so inset relief panels (alpha === 32, incl. Mozart's 3 sides) stay contiguous.
  const triGroup = new Uint8Array(nt);
  let hasRelief = false;
  const cy = lod.c[1], cz = lod.c[2], sc = lod.s;
  for (let t = 0; t < nt; t++) {
    const a = idx[t * 3];
    if (rgb[a * 4 + 3] === 32) {
      hasRelief = true;
      const wz = cz + pos[a * 4 + 2] * sc;
      const wy = cy + pos[a * 4 + 1] * sc;
      triGroup[t] = wz < 0 ? 1 : wy > 2 ? 2 : 3;
    }
  }
  const groups = hasRelief ? [0, 1, 2, 3] : [0];

  // 3. Build half-edge hash table on unique places.
  const numHE = nt * 3;
  const cap = 1 << Math.ceil(Math.log2(Math.max(16, numHE * 2)));
  const mask = cap - 1;
  const hU = new Int32Array(cap).fill(-1);
  const hV = new Int32Array(cap);
  const hHead = new Int32Array(cap).fill(-1);
  const hNext = new Int32Array(numHE).fill(-1);
  const hashE = (u, v) => (Math.imul(u, 2654435761) ^ Math.imul(v, 2246822519)) & mask;
  for (let t = 0; t < nt; t++) {
    const p0 = placeOfOldV[idx[t * 3]], p1 = placeOfOldV[idx[t * 3 + 1]], p2 = placeOfOldV[idx[t * 3 + 2]];
    const ps = [[p0, p1, 0], [p1, p2, 1], [p2, p0, 2]];
    for (let j = 0; j < 3; j++) {
      const u = ps[j][0], v = ps[j][1];
      if (u === v) continue;
      let h = hashE(u, v);
      while (hU[h] !== -1 && (hU[h] !== u || hV[h] !== v)) h = (h + 1) & mask;
      hU[h] = u; hV[h] = v;
      const he = t * 3 + j;
      hNext[he] = hHead[h];
      hHead[h] = he;
    }
  }

  const visited = new Uint8Array(nt);
  const oldPToNewP = new Int32Array(numPlaces).fill(-1);
  const oldVToNewV = new Int32Array(n).fill(-1);
  const newVToOldV = new Int32Array(n);
  const placePos = new Int16Array(numPlaces * 3);
  let nextP = 0, nextV = 0;

  const stPA = new Int32Array(MAX_STACK), stPB = new Int32Array(MAX_STACK), stPD = new Int32Array(MAX_STACK);
  const stQA = new Int32Array(MAX_STACK), stQB = new Int32Array(MAX_STACK);
  const stOldPA = new Int32Array(MAX_STACK), stOldPB = new Int32Array(MAX_STACK);
  let stLen = 0;
  const leaves = new Int32Array(numPlaces).fill(-1), comes = new Int32Array(numPlaces).fill(-1);
  const latestCorner = new Int32Array(numPlaces).fill(-1), prevCorner = new Int32Array(n).fill(-1);

  const clers = new Uint8Array((nt + 3) >> 2);
  const escOps = [], oldPlaces = [], freeFlags = [], freeOldPlaces = [];
  const splitBits = new Uint8Array((nt + 7) >> 3);
  const splitMasks = [], cornerExtra = [];
  const outIdx = new Uint32Array(nt * 3);
  let outT = 0;

  const pMode = new Uint8Array(numPlaces);
  const pA = new Int32Array(numPlaces), pB = new Int32Array(numPlaces), pD = new Int32Array(numPlaces);
  const colParent = new Int32Array(n).fill(-1), colParentB = new Int32Array(n).fill(-1);

  const findTwin = (u, v, grp) => {
    let h = hashE(u, v);
    while (hU[h] !== -1) {
      if (hU[h] === u && hV[h] === v) {
        for (let he = hHead[h]; he !== -1; he = hNext[he]) {
          const t = (he / 3) | 0;
          if (!visited[t] && triGroup[t] === grp) return he;
        }
        return -1;
      }
      h = (h + 1) & mask;
    }
    return -1;
  };

  const pushEdge = (pa, pb, pd, qa, qb, opa, opb) => {
    if (pa === pb) return;
    if (leaves[pb] === pa || comes[pa] === pb) {
      if (leaves[pb] === pa) leaves[pb] = -1;
      if (comes[pa] === pb) comes[pa] = -1;
      return; // Closed boundary edge: do not push onto open-edge stack.
    }
    leaves[pa] = pb;
    comes[pb] = pa;
    if (stLen === MAX_STACK) {
      stPA.copyWithin(0, MAX_STACK - STACK_MAX); stPB.copyWithin(0, MAX_STACK - STACK_MAX); stPD.copyWithin(0, MAX_STACK - STACK_MAX);
      stQA.copyWithin(0, MAX_STACK - STACK_MAX); stQB.copyWithin(0, MAX_STACK - STACK_MAX);
      stOldPA.copyWithin(0, MAX_STACK - STACK_MAX); stOldPB.copyWithin(0, MAX_STACK - STACK_MAX);
      stLen = STACK_MAX;
    }
    stPA[stLen] = pa; stPB[stLen] = pb; stPD[stLen] = pd;
    stQA[stLen] = qa; stQB[stLen] = qb;
    stOldPA[stLen] = opa; stOldPB[stLen] = opb;
    stLen++;
  };

  const resolveCorner = (ov, np, hint, parA, parB) => {
    let nv = oldVToNewV[ov];
    if (nv === -1) {
      nv = nextV++;
      oldVToNewV[ov] = nv;
      newVToOldV[nv] = ov;
      prevCorner[nv] = latestCorner[np];
      latestCorner[np] = nv;
      colParent[nv] = parA;
      colParentB[nv] = parB;
      return { nv, code: 1 };
    }
    const def = hint >= 0 ? hint : latestCorner[np];
    if (nv === def) return { nv, code: 0 };
    let rank = 0;
    for (let c = latestCorner[np]; c !== -1; c = prevCorner[c]) {
      if (c === def) continue;
      if (c === nv) { cornerExtra.push(rank); return { nv, code: 2 }; }
      rank++;
    }
    return null;
  };

  let lastFreeP = 0;
  for (const grp of groups) {
    let scanT = 0;
    while (true) {
      let hit = -1, twinHE = -1;
      const limit = stLen < STACK_MAX ? stLen : STACK_MAX;
      for (let d = 0; d < limit; d++) {
        const ei = stLen - 1 - d;
        const he = findTwin(stOldPB[ei], stOldPA[ei], grp);
        if (he !== -1) { hit = d; twinHE = he; break; }
      }
      if (hit !== -1) {
        const ei = stLen - 1 - hit;
        const pa = stPB[ei], pb = stPA[ei], pd = stPD[ei];
        const hintA = stQB[ei], hintB = stQA[ei];
        const opa = stOldPB[ei], opb = stOldPA[ei];
        stLen--;
        for (let m = ei; m < stLen; m++) {
          stPA[m] = stPA[m + 1]; stPB[m] = stPB[m + 1]; stPD[m] = stPD[m + 1];
          stQA[m] = stQA[m + 1]; stQB[m] = stQB[m + 1];
          stOldPA[m] = stOldPA[m + 1]; stOldPB[m] = stOldPB[m + 1];
        }
        const t = (twinHE / 3) | 0, k = twinHE % 3;
        visited[t] = 1;
        const oa = idx[t * 3 + k], ob = idx[t * 3 + ((k + 1) % 3)], oc = idx[t * 3 + ((k + 2) % 3)];
        const opc = placeOfOldV[oc];
        let pc = oldPToNewP[opc], isNewP = false;
        if (pc === -1) {
          isNewP = true; pc = nextP++; oldPToNewP[opc] = pc;
          placePos[pc * 3] = pos[oc * 4]; placePos[pc * 3 + 1] = pos[oc * 4 + 1]; placePos[pc * 3 + 2] = pos[oc * 4 + 2];
          pMode[pc] = 2; pA[pc] = pa; pB[pc] = pb; pD[pc] = pd;
          if (hit === 0) clers[outT >> 2] |= (0 << ((outT & 3) * 2));
          else { clers[outT >> 2] |= (3 << ((outT & 3) * 2)); escOps.push(hit - 1); }
        } else if (pc === leaves[pa] && hit <= 63) {
          if (hit === 0) clers[outT >> 2] |= (1 << ((outT & 3) * 2));
          else { clers[outT >> 2] |= (3 << ((outT & 3) * 2)); escOps.push(128 + hit - 1); }
        } else if (pc === comes[pb] && hit <= 62) {
          if (hit === 0) clers[outT >> 2] |= (2 << ((outT & 3) * 2));
          else { clers[outT >> 2] |= (3 << ((outT & 3) * 2)); escOps.push(192 + hit - 1); }
        } else {
          clers[outT >> 2] |= (3 << ((outT & 3) * 2)); escOps.push(64 + hit);
          oldPlaces.push(pc - pa);
        }
        const ra = resolveCorner(oa, pa, hintA, hintA, -1);
        if (!ra) return null;
        const rb = resolveCorner(ob, pb, hintB, ra.nv, hintB);
        if (!rb) return null;
        const rc = resolveCorner(oc, pc, -1, ra.nv, rb.nv);
        if (!rc) return null;
        const expected = isNewP ? 16 : 0;
        const actual = ra.code | (rb.code << 2) | (rc.code << 4);
        if (actual !== expected) { splitBits[outT >> 3] |= (1 << (outT & 7)); splitMasks.push(actual); }
        outIdx[outT * 3] = ra.nv; outIdx[outT * 3 + 1] = rb.nv; outIdx[outT * 3 + 2] = rc.nv;
        outT++;
        if (leaves[pb] === pa) leaves[pb] = -1;
        if (comes[pa] === pb) comes[pa] = -1;
        pushEdge(pb, pc, pa, rb.nv, rc.nv, opb, opc);
        pushEdge(pc, pa, pb, rc.nv, ra.nv, opc, opa);
      } else {
        while (scanT < nt && (visited[scanT] || triGroup[scanT] !== grp)) scanT++;
        if (scanT >= nt) break;
        const t = scanT++;
        visited[t] = 1;
        const oV0 = idx[t * 3], oV1 = idx[t * 3 + 1], oV2 = idx[t * 3 + 2];
        const oV = [oV0, oV1, oV2];
        const oP = [placeOfOldV[oV0], placeOfOldV[oV1], placeOfOldV[oV2]];
        const nP = [0, 0, 0];
        let fmask = 0;
        for (let j = 0; j < 3; j++) {
          let np = oldPToNewP[oP[j]];
          if (np === -1) {
            fmask |= (1 << j); np = nextP++; oldPToNewP[oP[j]] = np;
            placePos[np * 3] = pos[oV[j] * 4]; placePos[np * 3 + 1] = pos[oV[j] * 4 + 1]; placePos[np * 3 + 2] = pos[oV[j] * 4 + 2];
            if (j === 0) { pMode[np] = np > 0 ? 1 : 0; pA[np] = np - 1; }
            else { pMode[np] = 1; pA[np] = nP[j - 1]; }
          } else { freeOldPlaces.push(np - lastFreeP); lastFreeP = np; }
          nP[j] = np;
        }
        clers[outT >> 2] |= (3 << ((outT & 3) * 2)); escOps.push(255); freeFlags.push(fmask);
        const r0 = resolveCorner(oV[0], nP[0], -1, nextV > 0 ? nextV - 1 : -1, -1);
        if (!r0) return null;
        const r1 = resolveCorner(oV[1], nP[1], -1, r0.nv, -1);
        if (!r1) return null;
        const r2 = resolveCorner(oV[2], nP[2], -1, r1.nv, r0.nv);
        if (!r2) return null;
        const expected = ((fmask & 1) ? 1 : 0) | ((fmask & 2) ? 4 : 0) | ((fmask & 4) ? 16 : 0);
        const actual = r0.code | (r1.code << 2) | (r2.code << 4);
        if (actual !== expected) { splitBits[outT >> 3] |= (1 << (outT & 7)); splitMasks.push(actual); }
        outIdx[outT * 3] = r0.nv; outIdx[outT * 3 + 1] = r1.nv; outIdx[outT * 3 + 2] = r2.nv;
        outT++;
        pushEdge(nP[0], nP[1], nP[2], r0.nv, r1.nv, oP[0], oP[1]);
        pushEdge(nP[1], nP[2], nP[0], r1.nv, r2.nv, oP[1], oP[2]);
        pushEdge(nP[2], nP[0], nP[1], r2.nv, r0.nv, oP[2], oP[0]);
      }
    }
  }
  if (outT !== nt || nextV !== n || nextP !== numPlaces) return null;

  const rPos = new Int16Array(n * 4), rNor = new Int8Array(n * 4), rRgb = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    const o = newVToOldV[i];
    rPos[i * 4] = pos[o * 4]; rPos[i * 4 + 1] = pos[o * 4 + 1]; rPos[i * 4 + 2] = pos[o * 4 + 2];
    rNor[i * 4] = nor[o * 4]; rNor[i * 4 + 1] = nor[o * 4 + 1]; rNor[i * 4 + 2] = nor[o * 4 + 2];
    rRgb[i * 4] = rgb[o * 4]; rRgb[i * 4 + 1] = rgb[o * 4 + 1]; rRgb[i * 4 + 2] = rgb[o * 4 + 2]; rRgb[i * 4 + 3] = rgb[o * 4 + 3];
  }

  // 4. Plane-parallelogram position residuals (0..254 byte + uint16 overflow).
  const posB = new Uint8Array(numPlaces * 3);
  const posOv = [];
  for (let i = 0; i < numPlaces; i++) {
    let ru, rv, rw;
    if (pMode[i] === 2) {
      const a = pA[i] * 3, b = pB[i] * 3, d = pD[i] * 3;
      const ax = placePos[a], ay = placePos[a + 1], az = placePos[a + 2];
      const bx = placePos[b] - ax, by = placePos[b + 1] - ay, bz = placePos[b + 2] - az;
      const dx = placePos[d] - ax, dy = placePos[d + 1] - ay, dz = placePos[d + 2] - az;
      const nx = by * dz - bz * dy, ny = bz * dx - bx * dz, nz = bx * dy - by * dx;
      const mx = nx < 0 ? -nx : nx, my = ny < 0 ? -ny : ny, mz = nz < 0 ? -nz : nz;
      const c = mx >= my && mx >= mz ? 0 : my >= mz ? 1 : 2;
      const u = c === 2 ? 0 : c + 1, v = u === 2 ? 0 : u + 1;
      const gu = placePos[b + u] - placePos[d + u] + placePos[a + u];
      const gv = placePos[b + v] - placePos[d + v] + placePos[a + v];
      const xu = placePos[i * 3 + u], xv = placePos[i * 3 + v], xc = placePos[i * 3 + c];
      ru = ((xu - gu) << 16) >> 16; rv = ((xv - gv) << 16) >> 16;
      const nu = u === 0 ? nx : u === 1 ? ny : nz, nv = v === 0 ? nx : v === 1 ? ny : nz, nc = c === 0 ? nx : c === 1 ? ny : nz;
      const gc = nc ? placePos[a + c] - Math.round((nu * (xu - placePos[a + u]) + nv * (xv - placePos[a + v])) / nc)
                    : placePos[b + c] - placePos[d + c] + placePos[a + c];
      rw = ((xc - gc) << 16) >> 16;
    } else if (pMode[i] === 1) {
      const a = pA[i] * 3;
      ru = ((placePos[i * 3] - placePos[a]) << 16) >> 16;
      rv = ((placePos[i * 3 + 1] - placePos[a + 1]) << 16) >> 16;
      rw = ((placePos[i * 3 + 2] - placePos[a + 2]) << 16) >> 16;
    } else {
      ru = placePos[i * 3]; rv = placePos[i * 3 + 1]; rw = placePos[i * 3 + 2];
    }
    const zu = zz(ru), zv = zz(rv), zw = zz(rw);
    if (zu < 255) posB[i] = zu; else { posB[i] = 255; posOv.push(zu); }
    if (zv < 255) posB[numPlaces + i] = zv; else { posB[numPlaces + i] = 255; posOv.push(zv); }
    if (zw < 255) posB[2 * numPlaces + i] = zw; else { posB[2 * numPlaces + i] = 255; posOv.push(zw); }
  }
  const posOvBuf = new Uint8Array(posOv.length * 2);
  for (let i = 0; i < posOv.length; i++) { posOvBuf[i * 2] = posOv[i] & 255; posOvBuf[i * 2 + 1] = (posOv[i] >>> 8) & 255; }

  // 5. Face-normal + unit-sphere 2-component normal residuals.
  const makeNrm = (useAngle) => {
    const sx = new Float32Array(n), sy = new Float32Array(n), sz = new Float32Array(n);
    for (let t = 0; t < nt * 3; t += 3) {
      const a = outIdx[t], b = outIdx[t + 1], c = outIdx[t + 2];
      const ax = rPos[a * 4], ay = rPos[a * 4 + 1], az = rPos[a * 4 + 2];
      const ex = rPos[b * 4] - ax, ey = rPos[b * 4 + 1] - ay, ez = rPos[b * 4 + 2] - az;
      const fx = rPos[c * 4] - ax, fy = rPos[c * 4 + 1] - ay, fz = rPos[c * 4 + 2] - az;
      const nx = ey * fz - ez * fy, ny = ez * fx - ex * fz, nz = ex * fy - ey * fx;
      if (!useAngle) {
        sx[a] += nx; sy[a] += ny; sz[a] += nz; sx[b] += nx; sy[b] += ny; sz[b] += nz; sx[c] += nx; sy[c] += ny; sz[c] += nz;
      } else {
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
    const duv = new Uint8Array(n * 2);
    const dd2 = new Uint8Array((n + 3) >> 2);
    const ddEsc = [];
    let l1 = 0;
    for (let i = 0; i < n; i++) {
      const x = sx[i], y = sy[i], z = sz[i], l = Math.sqrt(x * x + y * y + z * z) || 1, inv = 127 / l;
      const gx = Math.round(x * inv), gy = Math.round(y * inv), gz = Math.round(z * inv);
      const nx = rNor[i * 4], ny = rNor[i * 4 + 1], nz = rNor[i * 4 + 2];
      const ax = gx < 0 ? -gx : gx, ay = gy < 0 ? -gy : gy, az = gz < 0 ? -gz : gz;
      let du, dv, u, v, gdom, ndom;
      if (ax >= ay && ax >= az) { du = ny - gy; dv = nz - gz; u = ny; v = nz; gdom = gx; ndom = nx; }
      else if (ay >= az) { du = nx - gx; dv = nz - gz; u = nx; v = nz; gdom = gy; ndom = ny; }
      else { du = nx - gx; dv = ny - gy; u = nx; v = ny; gdom = gz; ndom = nz; }
      const r2 = 16129 - u * u - v * v;
      const predDom = (gdom < 0 ? -1 : 1) * Math.round(Math.sqrt(r2 > 0 ? r2 : 0));
      const dd = ((ndom - predDom) << 24) >> 24;
      duv[i] = du & 255; duv[n + i] = dv & 255;
      if (dd === 0) dd2[i >> 2] |= (0 << ((i & 3) * 2));
      else if (dd === 1) dd2[i >> 2] |= (1 << ((i & 3) * 2));
      else if (dd === -1) dd2[i >> 2] |= (2 << ((i & 3) * 2));
      else { dd2[i >> 2] |= (3 << ((i & 3) * 2)); ddEsc.push(dd & 255); }
      l1 += (du < 0 ? -du : du) + (dv < 0 ? -dv : dv) + (dd < 0 ? -dd : dd);
    }
    return { duv, dd2, ddEsc: Uint8Array.from(ddEsc), l1 };
  };
  const nArea = makeNrm(false);
  const nAngle = makeNrm(true);
  // Only pay the decode cost of angle-weighted normals when they cut L1 residual by > 20%.
  const useAngle = nAngle.l1 < nArea.l1 * 0.80;
  const nrm = useAngle ? nAngle : nArea;

  // 6. Sparse alpha runs + neighbour-predicted RGB (plain vs linear slope + exact-match bitset).
  const aRuns = [];
  let curA = 255, run = 0;
  for (let i = 0; i < n; i++) {
    const a = rRgb[i * 4 + 3];
    if (a === curA) run++;
    else { aRuns.push(run, a); curA = a; run = 1; }
  }
  const aRunBuf = encodeUvarints(aRuns);

  const colPlain = new Uint8Array(n * 3);
  for (let i = 0; i < n; i++) {
    const pa = colParent[i], pb = colParentB[i];
    const rv = rRgb[i * 4], gv = rRgb[i * 4 + 1], bv = rRgb[i * 4 + 2];
    let pr = 0, pg = 0, pb0 = 0;
    if (pa >= 0 && pb >= 0) {
      pr = (rRgb[pa * 4] + rRgb[pb * 4]) >> 1; pg = (rRgb[pa * 4 + 1] + rRgb[pb * 4 + 1]) >> 1; pb0 = (rRgb[pa * 4 + 2] + rRgb[pb * 4 + 2]) >> 1;
    } else if (pa >= 0) { pr = rRgb[pa * 4]; pg = rRgb[pa * 4 + 1]; pb0 = rRgb[pa * 4 + 2]; }
    colPlain[i] = (gv - pg) & 255;
    colPlain[n + i] = ((rv - gv) - (pr - pg)) & 255;
    colPlain[2 * n + i] = ((bv - gv) - (pb0 - pg)) & 255;
  }

  let meanG = 0, meanR = 0, meanB = 0;
  for (let i = 0; i < n; i++) { meanG += rRgb[i * 4 + 1]; meanR += rRgb[i * 4]; meanB += rRgb[i * 4 + 2]; }
  meanG /= n; meanR /= n; meanB /= n;
  let sGG = 1, sRG = 0, sBG = 0;
  for (let i = 0; i < n; i++) { const dg = rRgb[i * 4 + 1] - meanG; sGG += dg * dg; sRG += dg * (rRgb[i * 4] - meanR); sBG += dg * (rRgb[i * 4 + 2] - meanB); }
  const kRi = Math.max(-127, Math.min(127, Math.round((sRG / sGG) * 64)));
  const kBi = Math.max(-127, Math.min(127, Math.round((sBG / sGG) * 64)));
  const sameBits = new Uint8Array((n + 7) >> 3);
  const dG = [], dR = [], dB = [];
  for (let i = 0; i < n; i++) {
    const pa = colParent[i], pb = colParentB[i];
    const rv = rRgb[i * 4], gv = rRgb[i * 4 + 1], bv = rRgb[i * 4 + 2];
    if (pa >= 0 && rv === rRgb[pa * 4] && gv === rRgb[pa * 4 + 1] && bv === rRgb[pa * 4 + 2]) {
      sameBits[i >> 3] |= (1 << (i & 7));
      continue;
    }
    let pr = 0, pg = 0, pb0 = 0;
    if (pa >= 0 && pb >= 0) {
      pr = (rRgb[pa * 4] + rRgb[pb * 4]) >> 1; pg = (rRgb[pa * 4 + 1] + rRgb[pb * 4 + 1]) >> 1; pb0 = (rRgb[pa * 4 + 2] + rRgb[pb * 4 + 2]) >> 1;
    } else if (pa >= 0) { pr = rRgb[pa * 4]; pg = rRgb[pa * 4 + 1]; pb0 = rRgb[pa * 4 + 2]; }
    const dg = ((gv - pg) << 24) >> 24;
    dG.push(dg & 255);
    dR.push((rv - (pr + ((kRi * dg + 32) >> 6))) & 255);
    dB.push((bv - (pb0 + ((kBi * dg + 32) >> 6))) & 255);
  }
  const dGBuf = Uint8Array.from(dG), dRBuf = Uint8Array.from(dR), dBBuf = Uint8Array.from(dB);
  const hPlain = entropyBytes(colPlain.subarray(0, n)) + entropyBytes(colPlain.subarray(n, 2 * n)) + entropyBytes(colPlain.subarray(2 * n, 3 * n));
  const hLin = entropyBytes(sameBits) + entropyBytes(dGBuf) + entropyBytes(dRBuf) + entropyBytes(dBBuf);
  const useLin = hLin < hPlain;
  const colBuf = useLin ? Buffer.concat([sameBits, dGBuf, dRBuf, dBBuf]) : colPlain;

  const escBuf = Uint8Array.from(escOps);
  const oldPBuf = encodeVarints(oldPlaces);
  const ffBuf = Uint8Array.from(freeFlags);
  const foBuf = encodeVarints(freeOldPlaces);
  const hasSplits = splitMasks.length > 0;
  const sbBuf = hasSplits ? splitBits : new Uint8Array(0);
  const smBuf = hasSplits ? Uint8Array.from(splitMasks) : new Uint8Array(0);
  const ceBuf = hasSplits ? encodeVarints(cornerExtra) : new Uint8Array(0);

  const hdr = new Uint8Array(48);
  const dv = new DataView(hdr.buffer);
  hdr[0] = 2;
  hdr[1] = (useAngle ? 1 : 0) | (useLin ? 2 : 0) | (hasSplits ? 4 : 0);
  hdr[2] = kRi & 255;
  hdr[3] = kBi & 255;
  dv.setUint32(4, numPlaces, true);
  dv.setUint32(8, escBuf.length, true);
  dv.setUint32(12, oldPBuf.length, true);
  dv.setUint32(16, ffBuf.length, true);
  dv.setUint32(20, foBuf.length, true);
  dv.setUint32(24, smBuf.length, true);
  dv.setUint32(28, ceBuf.length, true);
  dv.setUint32(32, posOvBuf.length, true);
  dv.setUint32(36, nrm.ddEsc.length, true);
  dv.setUint32(40, aRunBuf.length, true);
  dv.setUint32(44, useLin ? dGBuf.length : n, true);

  return Buffer.concat([hdr, clers, escBuf, oldPBuf, ffBuf, foBuf, sbBuf, smBuf, ceBuf, posB, posOvBuf, nrm.duv, nrm.dd2, nrm.ddEsc, aRunBuf, colBuf]);
}

/** Pack a near statue (.bin -> .bin.gz). Falls back to pack_statue_paint if not smaller. */
export async function packStatueMesh(raw, lod) {
  if (!lod || lod.n < 64 || lod.i < 96) return packPaint(raw, lod);
  await MeshoptDecoder.ready;
  const { pos, nor, rgb, idx } = decodeLegacy(raw, lod);
  const encoded = encodeStatueMesh(pos, nor, rgb, idx, lod);
  if (!encoded) return packPaint(raw, lod);
  const next = await zip(encoded, { level: 9 });
  const fallbackLod = { ...lod, len: [...lod.len] };
  const prev = await packPaint(raw, fallbackLod);
  if (next.length >= prev.length) {
    lod.len = fallbackLod.len;
    return prev;
  }
  lod.len = [encoded.length, 0, 0, 0];
  return next;
}

/** Pack one far statue block for public/data/statues.bin (raw deflate). */
export async function packFarStatueMesh(raw, lod) {
  const bytes = lod.len.reduce((a, b) => a + b, 0);
  const origDef = bytes > 1024 ? await defRaw(raw, { level: 9 }) : raw;
  const origPacked = bytes > 1024 && bytes - origDef.length > 1024;
  const bestOrig = origPacked ? origDef : raw;
  const fallback = () => (origPacked ? { bytes: origDef, packed: origDef.length, len: lod.len } : { bytes: raw, packed: undefined, len: lod.len });
  if (!lod.n || lod.n < 64 || lod.i < 96) return fallback();
  await MeshoptDecoder.ready;
  const { pos, nor, rgb, idx } = decodeLegacy(raw, lod);
  const encoded = encodeStatueMesh(pos, nor, rgb, idx, lod);
  if (!encoded) return fallback();
  const next = await defRaw(encoded, { level: 9 });
  if (next.length >= bestOrig.length) return fallback();
  return { bytes: next, packed: next.length, len: [encoded.length, 0, 0, 0] };
}

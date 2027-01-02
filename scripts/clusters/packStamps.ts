import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import * as THREE from 'three';
import type { StampDef, StampRef } from '../../src/geometry/dom/outKit';
import { packCorners } from '../../src/render/clusterCorners';
import { STAMP_MARK, decomposeSimilarity } from '../../src/render/stamps';

const SCALE4 = 4; // cluster raw quantizes to 1/8192; scaling input by 4 gives 1/32768 (0.0305 mm)!
const LOD_THRESHOLDS = [0, 0.003, 0.012, 0.04, 0.15, 1e9];

interface PackedMesh {
  radius: number;
  corners: Uint8Array; // 16 bytes per vertex (packCorners with step=1/32768)
  indices: number[]; // local vertex indices across all LODs
  lods: Array<{ err: number; indexOffset: number; indexCount: number }>;
}

/** Build a canonical stamp mesh with exact LOD 0 (step = 1/32768 m) and crack-free meshoptimizer LODs. */
function buildCanonicalMesh(def: StampDef, stuffs: readonly string[]): PackedMesh {
  // 1. Deduplicate corners at 1/32768 m grid (via x4 into 1/8192 grid for cluster raw)
  let most = 0;
  for (const p of def.parts) most += p.pos.length / 3;
  const rawCorner = new DataView(new ArrayBuffer(most * 28));
  const rawIndex = new Uint32Array(most);
  const size = 1 << Math.ceil(Math.log2(most * 1.5 + 2));
  const head = new Int32Array(size).fill(-1);
  const next = new Int32Array(most);
  const words = new Int32Array(rawCorner.buffer);
  let n = 0, m = 0;
  const f = new Float32Array(7), w = new Int32Array(f.buffer), b = new Uint8Array(f.buffer);
  let maxR2 = 0;

  for (const p of def.parts) {
    const stuff = stuffs.indexOf(p.finish);
    if (stuff < 0) throw new Error(`no such stuff: ${p.finish}`);
    for (let t = 0; t < p.pos.length; t += 9) {
      const three: number[] = [];
      for (let c = 0; c < 3; c++) {
        const o = t + c * 3;
        const px = p.pos[o], py = p.pos[o + 1], pz = p.pos[o + 2];
        const r2 = px * px + py * py + pz * pz;
        if (r2 > maxR2) maxR2 = r2;
        f[0] = Math.round(px * 32768) / 8192; // px * 4 quantized to 1/8192 (= px quantized to 1/32768)
        f[1] = Math.round(py * 32768) / 8192;
        f[2] = Math.round(pz * 32768) / 8192;
        for (let a = 0; a < 3; a++) f[3 + a] = Math.round(p.nor[o + a] * 1000) / 1000 + 0;
        for (let a = 0; a < 3; a++) b[24 + a] = Math.round(Math.sqrt(Math.min(1, p.col[o + a])) * 255);
        b[27] = stuff;
        let h = 0;
        for (let a = 0; a < 7; a++) h = Math.imul(h ^ w[a], 16777619) ^ (h >>> 13);
        h = (h ^ (h >>> 15)) & (size - 1);
        let e = head[h];
        find: for (; e >= 0; e = next[e]) { for (let a = 0; a < 7; a++) if (words[e * 7 + a] !== w[a]) continue find; break; }
        if (e < 0) { e = n; words.set(w, n * 7); next[n] = head[h]; head[h] = n++; }
        three.push(e);
      }
      if (three[0] !== three[1] && three[1] !== three[2] && three[0] !== three[2]) for (const e of three) rawIndex[m++] = e;
    }
  }

  // 2. Run `cluster raw ... keep=0` to build the crack-free LOD DAG
  const temp = mkdtempSync(join(tmpdir(), 'stamp-'));
  const rawPath = join(temp, 'm.raw');
  const twgPath = join(temp, 'm.twg');
  writeFileSync(rawPath, new Uint8Array(new Uint32Array([n, m]).buffer));
  writeFileSync(rawPath, new Uint8Array(rawCorner.buffer, 0, n * 28), { flag: 'a' });
  writeFileSync(rawPath, new Uint8Array(rawIndex.buffer, 0, m * 4), { flag: 'a' });
  const { status } = spawnSync(process.env.CLUSTER ?? 'cluster', ['raw', rawPath, twgPath, 'keep=0'], { stdio: 'pipe' });
  if (status !== 0) {
    rmSync(temp, { recursive: true, force: true });
    throw new Error(`cluster failed on stamp ${def.key}`);
  }

  // 3. Parse TWG1 header + decode all pages into a unified vertex pool
  const headBuf = readFileSync(twgPath);
  const hu = new Uint32Array(headBuf.buffer, headBuf.byteOffset, headBuf.byteLength / 4);
  const hf = new Float32Array(headBuf.buffer, headBuf.byteOffset, headBuf.byteLength / 4);
  const ng = hu[3], np = hu[4];
  const groupErr = new Float32Array(ng);
  const groupPage = new Uint32Array(ng);
  let roots = 0;
  for (let g = 0; g < ng; g++) {
    groupErr[g] = hf[12 + g * 6 + 4];
    groupPage[g] = hu[12 + g * 6 + 5];
    if (groupErr[g] > 1e20) roots = g + 1;
  }
  const po = 12 + ng * 6;
  interface DecPage { first: number; starts: Uint32Array; parts: Int32Array; vmap: Uint32Array; idx: Uint32Array }
  const decPages: DecPage[] = [];
  const binCache = new Map<number, Buffer>();

  // Deduplicate 20-byte decoded corners across pages into one vertex buffer
  const vKeyToIdx = new Map<string, number>();
  const allCorners20: number[] = []; // 5 int32s per vertex

  for (let p = 0; p < np; p++) {
    const [part, at, bytes, corners, indices, clusters, first, groups] = hu.subarray(po + p * 8, po + p * 8 + 8);
    let bin = binCache.get(part);
    if (!bin) binCache.set(part, (bin = readFileSync(twgPath.replace(/twg$/, `${part}.bin`))));
    const slice = new Uint8Array(bin.buffer, bin.byteOffset + at, bytes);
    const [nv, ni] = new Uint32Array(slice.buffer, slice.byteOffset, 2);
    const pad = (x: number) => (x + 3) & ~3;
    const cOff = 8 + pad(nv) + pad(ni);
    const vBuf = new Uint8Array(corners * 20);
    const iBuf = new Uint32Array(indices);
    MeshoptDecoder.decodeVertexBuffer(vBuf, corners, 20, slice.subarray(8, 8 + nv));
    MeshoptDecoder.decodeIndexBuffer(new Uint8Array(iBuf.buffer), indices, 4, slice.subarray(8 + pad(nv), 8 + pad(nv) + ni));
    const table = new Int32Array(slice.buffer, slice.byteOffset + cOff, clusters * 7);
    const parts = new Int32Array(clusters * 3);
    for (let i = 0; i < clusters; i++) {
      parts[i * 3] = table[i * 7 + 4];
      parts[i * 3 + 1] = table[i * 7 + 5];
      parts[i * 3 + 2] = table[i * 7 + 6];
    }
    const starts = new Uint32Array(groups + 1);
    starts.set(new Uint32Array(slice.buffer, slice.byteOffset + cOff + clusters * 28, groups));
    starts[groups] = clusters;

    const vWords = new Int32Array(vBuf.buffer);
    const vmap = new Uint32Array(corners);
    for (let i = 0; i < corners; i++) {
      const o = i * 5;
      const key = `${vWords[o]},${vWords[o + 1]},${vWords[o + 2]},${vWords[o + 3]},${vWords[o + 4]}`;
      let vi = vKeyToIdx.get(key);
      if (vi === undefined) {
        vi = vKeyToIdx.size;
        vKeyToIdx.set(key, vi);
        allCorners20.push(vWords[o], vWords[o + 1], vWords[o + 2], vWords[o + 3], vWords[o + 4]);
      }
      vmap[i] = vi;
    }
    decPages.push({ first, starts, parts, vmap, idx: iBuf });
  }
  rmSync(temp, { recursive: true, force: true });

  // 4. Extract crack-free DAG cuts at each error threshold
  const outIndices: number[] = [];
  const lods: Array<{ err: number; indexOffset: number; indexCount: number }> = [];
  let prevCount = -1;

  for (const thresh of LOD_THRESHOLDS) {
    const stack: number[] = [];
    const refined = new Uint8Array(ng);
    for (let g = 0; g < roots; g++) stack.push(g);
    const cut: number[] = [];
    let actualErr = 0;

    while (stack.length) {
      const g = stack.pop()!;
      const dp = decPages[groupPage[g]];
      const k = g - dp.first;
      for (let c = dp.starts[k]; c < dp.starts[k + 1]; c++) {
        const finer = dp.parts[c * 3];
        if (finer >= 0) {
          const ferr = groupErr[finer] / SCALE4;
          if (thresh === 0 || ferr > thresh) {
            if (!refined[finer]) {
              refined[finer] = 1;
              stack.push(finer);
            }
            continue;
          }
          if (ferr > actualErr) actualErr = ferr;
        }
        const firstIdx = dp.parts[c * 3 + 1], cnt = dp.parts[c * 3 + 2];
        for (let j = 0; j < cnt; j++) cut.push(dp.vmap[dp.idx[firstIdx + j]]);
      }
    }

    if (thresh === 0) {
      if (cut.length !== m) throw new Error(`stamp ${def.key} LOD0 mismatch: got ${cut.length} vs ${m}`);
      actualErr = 0;
    }
    if (cut.length === 0) continue;
    // Skip duplicate LODs that didn't reduce triangles meaningfully (except LOD 0)
    if (lods.length > 0 && cut.length >= prevCount * 0.85) continue;
    lods.push({ err: actualErr, indexOffset: outIndices.length, indexCount: cut.length });
    for (let j = 0; j < cut.length; j++) outIndices.push(cut[j]);
    prevCount = cut.length;
  }

  // 5. Compact used vertices and pack to 16-byte GPU format (step = 1/32768)
  const used = new Int32Array(vKeyToIdx.size).fill(-1);
  const packedWords: number[] = [];
  let usedCount = 0;
  for (let i = 0; i < outIndices.length; i++) {
    const old = outIndices[i];
    let nw = used[old];
    if (nw < 0) {
      nw = usedCount++;
      used[old] = nw;
      const o = old * 5;
      packedWords.push(allCorners20[o], allCorners20[o + 1], allCorners20[o + 2], allCorners20[o + 3], allCorners20[o + 4]);
    }
    outIndices[i] = nw;
  }
  const cBuf = new Int32Array(packedWords).buffer;
  const packed = new Uint8Array(packCorners(cBuf, 1 / 32768));
  return { radius: Math.sqrt(maxR2), corners: packed, indices: outIndices, lods };
}

export interface StampPackInput {
  defs: StampDef[];
  /** Piece place sets and their piece-local stamp refs */
  pieces: Array<{ places: THREE.Matrix4[]; stamps: StampRef[] }>;
  stuffs: readonly string[];
}

/** Pack canonical stamp meshes + placeSets + local stamp transforms into a gzipped `stamps.bin`. */
export async function writeStampsBin(outPath: string, input: StampPackInput): Promise<{ rawBytes: number; gzBytes: number; meshes: number; localStamps: number; worldStamps: number; lod0Tris: number }> {
  await MeshoptDecoder.ready;

  // Keep only defs actually referenced by at least one stamp in a piece with >= 1 place
  const usedMeshKeys = new Set<string>();
  const activePieces = input.pieces.filter((p) => p.places.length > 0 && p.stamps.length > 0);
  for (const p of activePieces) for (const s of p.stamps) usedMeshKeys.add(s.meshKey);

  const defs = input.defs.filter((d) => usedMeshKeys.has(d.key));
  const meshIdxByKey = new Map<string, number>();
  defs.forEach((d, i) => meshIdxByKey.set(d.key, i));

  // Build canonical meshes with LODs
  const packedMeshes = defs.map((d) => buildCanonicalMesh(d, input.stuffs));

  // Concatenate corners and indices across all meshes
  let totalCorners = 0, totalIndices = 0, lod0Tris = 0;
  const meshMeta: Array<{ radius: number; lods: Array<{ err: number; indexOffset: number; indexCount: number }> }> = [];
  for (const pm of packedMeshes) {
    const vBase = totalCorners, iBase = totalIndices;
    meshMeta.push({
      radius: pm.radius,
      lods: pm.lods.map((l) => ({ err: l.err, indexOffset: iBase + l.indexOffset, indexCount: l.indexCount })),
    });
    lod0Tris += pm.lods[0].indexCount / 3;
    totalCorners += pm.corners.byteLength / 16;
    totalIndices += pm.indices.length;
    void vBase;
  }

  // Group piece-local stamps by (pieceIdx, meshIdx)
  const groups: Array<{ piece: number; mesh: number; refs: StampRef[] }> = [];
  let totalLocal = 0, worldStamps = 0;
  activePieces.forEach((p, pi) => {
    const byMesh = new Map<number, StampRef[]>();
    for (const ref of p.stamps) {
      const mi = meshIdxByKey.get(ref.meshKey)!;
      let arr = byMesh.get(mi);
      if (!arr) byMesh.set(mi, (arr = []));
      arr.push(ref);
    }
    for (const [mi, refs] of byMesh) {
      groups.push({ piece: pi, mesh: mi, refs });
      totalLocal += refs.length;
      worldStamps += refs.length * p.places.length;
    }
  });

  // Compute exact byte size
  let headerBytes = 32;
  for (const mm of meshMeta) headerBytes += 8 + mm.lods.length * 12;
  for (const p of activePieces) headerBytes += 4 + p.places.length * 64;
  headerBytes += groups.length * 12;
  const cornerBytes = totalCorners * 16;
  const indexBytes = totalIndices * 4;
  const localBytes = totalLocal * 32;
  const totalBytes = headerBytes + cornerBytes + indexBytes + localBytes;

  const buf = new ArrayBuffer(totalBytes);
  const dv = new DataView(buf);
  const u8 = new Uint8Array(buf);
  let at = 0;
  const pu32 = (v: number) => { dv.setUint32(at, v, true); at += 4; };
  const pf32 = (v: number) => { dv.setFloat32(at, v, true); at += 4; };

  pu32(STAMP_MARK);
  pu32(1);
  pu32(meshMeta.length);
  pu32(activePieces.length);
  pu32(groups.length);
  pu32(totalLocal);
  pu32(totalCorners);
  pu32(totalIndices);

  for (const mm of meshMeta) {
    pu32(mm.lods.length);
    pf32(mm.radius);
    for (const l of mm.lods) {
      pf32(l.err);
      pu32(l.indexOffset);
      pu32(l.indexCount);
    }
  }
  for (const p of activePieces) {
    pu32(p.places.length);
    for (const m of p.places) for (let k = 0; k < 16; k++) pf32(m.elements[k]);
  }
  for (const g of groups) {
    pu32(g.piece);
    pu32(g.mesh);
    pu32(g.refs.length);
  }

  // Write corners
  let vBase = 0;
  const vBases: number[] = [];
  for (const pm of packedMeshes) {
    vBases.push(vBase);
    u8.set(pm.corners, at);
    at += pm.corners.byteLength;
    vBase += pm.corners.byteLength / 16;
  }
  // Write global indices
  const idxOut = new Uint32Array(buf, at, totalIndices);
  let ic = 0;
  packedMeshes.forEach((pm, mi) => {
    const vb = vBases[mi];
    for (let j = 0; j < pm.indices.length; j++) idxOut[ic++] = pm.indices[j] + vb;
  });
  at += indexBytes;

  // Write local stamps (32 B each: pos.xyz, signedScale, quat.xyzw)
  const localOut = new Float32Array(buf, at, totalLocal * 8);
  const pos = new THREE.Vector3(), quat = new THREE.Quaternion();
  let lc = 0;
  for (const g of groups) {
    for (const ref of g.refs) {
      const s = decomposeSimilarity(ref.matrix, pos, quat);
      const o = lc * 8;
      localOut[o] = pos.x;
      localOut[o + 1] = pos.y;
      localOut[o + 2] = pos.z;
      localOut[o + 3] = s;
      localOut[o + 4] = quat.x;
      localOut[o + 5] = quat.y;
      localOut[o + 6] = quat.z;
      localOut[o + 7] = quat.w;
      lc++;
    }
  }

  const gz = gzipSync(Buffer.from(buf), { level: 9 });
  writeFileSync(outPath, gz);
  return { rawBytes: totalBytes, gzBytes: gz.byteLength, meshes: defs.length, localStamps: totalLocal, worldStamps, lod0Tris };
}

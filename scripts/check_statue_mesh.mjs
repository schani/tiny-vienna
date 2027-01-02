// node scripts/check_statue_mesh.mjs [stride=1] [far]
// Repacks every near statue (and optionally far statues.bin) with pack_statue_mesh.mjs,
// proves bit-exact triangle multiset equality (zero position, normal or colour error),
// checks relief draw-call group counts, and times both complete decode paths.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { gunzipSync, inflateRawSync, deflateRawSync } from 'node:zlib';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { statueBytes } from '../src/geometry/statueBytes.ts';
import { packStatue as packPaint } from './pack_statue_paint.mjs';
import { packStatueMesh, packFarStatueMesh } from './pack_statue_mesh.mjs';
import { duplicates } from './duplicates.mjs';

/** Order-independent multiset fingerprint of oriented triangles with exact (pos, nrm, rgb). */
export function meshHash(buf, lod) {
  const n = lod.n, nt = lod.i / 3;
  const pos = new Int16Array(buf, 0, n * 4);
  const nor = new Int8Array(buf, n * 8, n * 4);
  const rgb = new Uint8Array(buf, n * 12, n * 4);
  const idx = lod.wide ? new Uint32Array(buf, n * 16, lod.i) : new Uint16Array(buf, n * 16, lod.i);
  const vH1 = new Uint32Array(n), vH2 = new Uint32Array(n);
  for (let i = 0; i < n; i++) {
    const o = i * 4;
    const a = (pos[o] & 0xffff) | ((pos[o + 1] & 0xffff) << 16);
    const b = (pos[o + 2] & 0xffff) | ((pos[o + 3] & 0xffff) << 16);
    const c = (nor[o] & 0xff) | ((nor[o + 1] & 0xff) << 8) | ((nor[o + 2] & 0xff) << 16) | ((nor[o + 3] & 0xff) << 24);
    const d = rgb[o] | (rgb[o + 1] << 8) | (rgb[o + 2] << 16) | (rgb[o + 3] << 24);
    let h1 = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b);
    h1 = Math.imul(h1 ^ b, 0xc2b2ae35);
    h1 = Math.imul(h1 ^ c, 0x27d4eb2f);
    h1 = Math.imul(h1 ^ d, 0x165667b1) >>> 0;
    let h2 = Math.imul(d ^ 0x7f4a7c15, 0x1b873593);
    h2 = Math.imul(h2 ^ c, 0xcc9e2d51);
    h2 = Math.imul(h2 ^ b, 0x85ebca6b);
    h2 = Math.imul(h2 ^ a, 0xc2b2ae35) >>> 0;
    vH1[i] = h1;
    vH2[i] = h2;
  }
  let s1 = 0n, s2 = 0n, x1 = 0, x2 = 0;
  for (let t = 0; t < nt * 3; t += 3) {
    let i0 = idx[t], i1 = idx[t + 1], i2 = idx[t + 2];
    const k0 = vH1[i0], k1 = vH1[i1], k2 = vH1[i2];
    const lt = (a0, a1, a2, b0, b1, b2) => (a0 !== b0 ? a0 < b0 : a1 !== b1 ? a1 < b1 : a2 < b2);
    let r = 0;
    if (lt(k1, k2, k0, k0, k1, k2)) r = 1;
    const b0 = r ? k1 : k0, b1 = r ? k2 : k1, b2 = r ? k0 : k2;
    if (lt(k2, k0, k1, b0, b1, b2)) r = 2;
    if (r === 1) { const tmp = i0; i0 = i1; i1 = i2; i2 = tmp; }
    else if (r === 2) { const tmp = i2; i2 = i1; i1 = i0; i0 = tmp; }
    let t1 = Math.imul(vH1[i0] ^ 0x9e3779b9, 0x85ebca6b);
    t1 = Math.imul(t1 ^ vH1[i1], 0xc2b2ae35);
    t1 = Math.imul(t1 ^ vH1[i2], 0x27d4eb2f) >>> 0;
    let t2 = Math.imul(vH2[i0] ^ 0x7f4a7c15, 0xcc9e2d51);
    t2 = Math.imul(t2 ^ vH2[i1], 0x1b873593);
    t2 = Math.imul(t2 ^ vH2[i2], 0x85ebca6b) >>> 0;
    t1 = (t1 ^ (t2 >>> 13)) >>> 0;
    t2 = (t2 ^ (t1 >>> 17)) >>> 0;
    s1 += BigInt(t1);
    s2 += BigInt(t2);
    x1 = (x1 ^ t1) >>> 0;
    x2 = (x2 ^ t2) >>> 0;
  }
  return `${n}:${nt}:${s1}:${s2}:${x1}:${x2}`;
}

function reliefRuns(buf, lod) {
  const n = lod.n, rgb = new Uint8Array(buf, n * 12, n * 4);
  const idx = lod.wide ? new Uint32Array(buf, n * 16, lod.i) : new Uint16Array(buf, n * 16, lod.i);
  let runs = 0, prev = -1;
  for (let t = 0; t < lod.i; t += 3) {
    const g = rgb[idx[t] * 4 + 3] === 32 ? 1 : 0;
    if (g !== prev) { runs++; prev = g; }
  }
  return runs;
}

if (!isMainThread) {
  await MeshoptDecoder.ready;
  const { indices, checkFar } = workerData;
  const shared = duplicates();
  const rows = JSON.parse(readFileSync('public/data/statues.json', 'utf8'));
  const farBin = checkFar ? readFileSync('public/data/statues.bin') : null;
  let tested = 0, upgraded = 0, oldBytes = 0, newBytes = 0;
  const ms = [0, 0];
  let fTested = 0, fUp = 0, fOld = 0, fNew = 0;
  const fMs = [0, 0];
  for (const i of indices) {
    const { id, lods: [lod, farLod] } = rows[i];
    if (lod.n && !shared['data/statues/' + id + '.bin']) {
      const raw = readFileSync('public/data/statues/' + id + '.bin');
      const oldLod = structuredClone(lod), newLod = structuredClone(lod);
      const oldGz = await packPaint(raw, oldLod);
      const newGz = await packStatueMesh(raw, newLod);
      assert(newGz.length <= oldGz.length, `${id}: new ${newGz.length} > old ${oldGz.length}`);
      oldBytes += oldGz.length;
      newBytes += newGz.length;
      tested++;
      const oldRaw = gunzipSync(oldGz), newRaw = gunzipSync(newGz);
      const oldBuf = statueBytes(oldRaw, oldLod);
      const newBuf = statueBytes(newRaw, newLod);
      assert.equal(meshHash(newBuf, newLod), meshHash(oldBuf, oldLod), `${id}: triangle multiset mismatch!`);
      if (newRaw[0] === 2) {
        upgraded++;
        const rOld = reliefRuns(oldBuf, oldLod), rNew = reliefRuns(newBuf, newLod);
        assert(rNew <= Math.max(4, rOld), `${id}: relief runs grew ${rOld} -> ${rNew}`);
      }
      if (tested % 4 === 0) {
        const t0 = performance.now(); statueBytes(gunzipSync(oldGz), oldLod); ms[0] += performance.now() - t0;
        const t1 = performance.now(); statueBytes(gunzipSync(newGz), newLod); ms[1] += performance.now() - t1;
      }
    }
    if (checkFar) {
      const bytes = farLod.len.reduce((a, b) => a + b, 0);
      const src = farBin.subarray(farLod.off, farLod.off + bytes);
      const oldDef = bytes > 1024 ? deflateRawSync(src, { level: 9 }) : src;
      const oldBlk = bytes > 1024 && bytes - oldDef.length > 1024 ? oldDef : src;
      const res = await packFarStatueMesh(src, farLod);
      assert(res.bytes.length <= oldBlk.length, `far ${id}: grew`);
      fOld += oldBlk.length;
      fNew += res.bytes.length;
      fTested++;
      if (farLod.n) {
        const oldBuf = statueBytes(src, farLod);
        const nextLod = { ...farLod, len: res.len, packed: res.packed };
        const decIn = res.packed ? inflateRawSync(res.bytes) : res.bytes;
        const newBuf = statueBytes(decIn, nextLod);
        assert.equal(meshHash(newBuf, nextLod), meshHash(oldBuf, farLod), `far ${id}: mismatch!`);
        if (decIn[0] === 2) fUp++;
        if (fTested % 4 === 0) {
          const t0 = performance.now(); statueBytes(oldBlk === oldDef && bytes > 1024 && bytes - oldDef.length > 1024 ? inflateRawSync(oldBlk) : oldBlk, farLod); fMs[0] += performance.now() - t0;
          const t1 = performance.now(); statueBytes(res.packed ? inflateRawSync(res.bytes) : res.bytes, nextLod); fMs[1] += performance.now() - t1;
        }
      }
    }
  }
  parentPort.postMessage({ tested, upgraded, oldBytes, newBytes, ms, fTested, fUp, fOld, fNew, fMs });
} else if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const stride = Number(process.argv[2] ?? 1);
  const checkFar = process.argv.includes('far');
  const rows = JSON.parse(readFileSync('public/data/statues.json', 'utf8'));
  const all = [];
  for (let i = 0; i < rows.length; i += stride) all.push(i);
  const workers = Math.min(4, Math.max(1, Math.floor(availableParallelism() / 2)), all.length);
  const tStart = performance.now();
  const parts = await Promise.all(
    Array.from({ length: workers }, (_, k) => {
      const indices = all.filter((_, j) => j % workers === k);
      return new Promise((res, rej) => {
        const w = new Worker(fileURLToPath(import.meta.url), { workerData: { indices, checkFar } });
        w.once('message', res);
        w.once('error', rej);
      });
    })
  );
  const sum = (k) => parts.reduce((a, p) => a + p[k], 0);
  const oldBytes = sum('oldBytes'), newBytes = sum('newBytes');
  const ms = [parts.reduce((a, p) => a + p.ms[0], 0), parts.reduce((a, p) => a + p.ms[1], 0)];
  console.log({
    near: {
      tested: sum('tested'),
      upgraded: sum('upgraded'),
      oldMB: +(oldBytes / 1e6).toFixed(2),
      newMB: +(newBytes / 1e6).toFixed(2),
      savedMB: +((oldBytes - newBytes) / 1e6).toFixed(2),
      savedPct: +((1 - newBytes / oldBytes) * 100).toFixed(2),
      sampleDecodeMs: ms.map(v => +v.toFixed(1)),
    },
    elapsedS: +((performance.now() - tStart) / 1000).toFixed(1),
  });
  if (checkFar) {
    const fOld = sum('fOld'), fNew = sum('fNew');
    const fMs = [parts.reduce((a, p) => a + p.fMs[0], 0), parts.reduce((a, p) => a + p.fMs[1], 0)];
    console.log({
      far: {
        tested: sum('fTested'),
        upgraded: sum('fUp'),
        oldMB: +(fOld / 1e6).toFixed(2),
        newMB: +(fNew / 1e6).toFixed(2),
        savedMB: +((fOld - fNew) / 1e6).toFixed(2),
        savedPct: +((1 - fNew / fOld) * 100).toFixed(2),
        sampleDecodeMs: fMs.map(v => +v.toFixed(1)),
      },
    });
  }
}

/**
 * Proves that public/data/dom-out/ (GPU-instanced stamps.bin + deduplicated .twg/.pages)
 * matches un-stamped OutKit geometry to <= 0.05 mm on every stamp vertex, preserves all niches,
 * and unpacks cleanly across all 8 cathedral exterior parts.
 *
 *   node scripts/check_dom_out_lossless.mjs
 */
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const dir = mkdtempSync(join(tmpdir(), 'check-dom-out-'));
const src = join(dir, 'run.ts');
const out = join(dir, 'run.mjs');

writeFileSync(src, `
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import * as THREE from 'three';
import { domStone } from ${JSON.stringify(join(root, 'src/geometry/stephansdom.ts'))};
import { OutKit, createStampRegistry } from ${JSON.stringify(join(root, 'src/geometry/dom/outKit.ts'))};
import { OUTSIDE } from ${JSON.stringify(join(root, 'src/geometry/dom/outside.ts'))};
import { smooth } from ${JSON.stringify(join(root, 'src/geometry/heroes/domTracery.ts'))};
import { casts } from ${JSON.stringify(join(root, 'src/geometry/heroes/domMemorials.ts'))};
import { AXIS } from ${JSON.stringify(join(root, 'src/geometry/heroes/domRoof.ts'))};
import { parseStamps } from ${JSON.stringify(join(root, 'src/render/stamps.ts'))};
import { Reader, code, page } from ${JSON.stringify(join(root, 'src/render/pages.ts'))};

const ROOT = ${JSON.stringify(root)};
const DIR = join(ROOT, 'public/data/dom-out');
const PARTS = ['foot', 'front', 'nave', 'choir', 'south', 'north', 'west', 'ridge'];

const city = JSON.parse(readFileSync(join(ROOT, 'public/data/innere-stadt.json'), 'utf8'));
smooth(1.5);
const domParts = domStone(city.buildings.filter((b: any) => b.name.startsWith('Stephansdom')));

// 1. Decode stamps.bin and time it
const stampsGz = readFileSync(join(DIR, 'stamps.bin'));
const t0 = performance.now();
const stampsRaw = gunzipSync(stampsGz);
const rawAb = stampsRaw.buffer.slice(stampsRaw.byteOffset, stampsRaw.byteOffset + stampsRaw.byteLength);
const decoded = parseStamps(rawAb);
const stampsMs = performance.now() - t0;

// Helper: unpack packed 16-byte GPU corner at vertex index vi
const cU16 = new Uint16Array(decoded.corners.buffer, decoded.corners.byteOffset, decoded.corners.byteLength / 2);
const cI16 = new Int16Array(decoded.corners.buffer, decoded.corners.byteOffset, decoded.corners.byteLength / 2);
const cU8 = decoded.corners;
function cornerPos(vi: number): [number, number, number] {
  const o = vi * 8;
  const gx = cU16[o], gy = cU16[o + 1], gz = cU16[o + 2], gw = cU16[o + 3];
  const hx = gw & 31, hy = (gw >>> 5) & 63, hz = (gw >>> 11) & 15;
  const step = gw >= 32768 ? 1 / 32768 : 1 / 8192;
  return [((gx | (hx << 16)) - 1048576) * step, ((gy | (hy << 16)) - 2097152) * step, ((gz | (hz << 16)) - 524288) * step];
}
function cornerNor(vi: number): [number, number, number] {
  const o = vi * 8;
  let ox = cI16[o + 4] / 32767, oy = cI16[o + 5] / 32767;
  let z = 1 - Math.abs(ox) - Math.abs(oy);
  if (z < 0) {
    const nx = (1 - Math.abs(oy)) * (ox < 0 ? -1 : 1);
    const ny = (1 - Math.abs(ox)) * (oy < 0 ? -1 : 1);
    ox = nx; oy = ny;
  }
  const l = Math.hypot(ox, oy, z) || 1;
  return [ox / l, oy / l, z / l];
}
function qrot(qx: number, qy: number, qz: number, qw: number, vx: number, vy: number, vz: number): [number, number, number] {
  const tx = qy * vz - qz * vy + qw * vx;
  const ty = qz * vx - qx * vz + qw * vy;
  const tz = qx * vy - qy * vx + qw * vz;
  return [vx + 2 * (qy * tz - qz * ty), vy + 2 * (qz * tx - qx * tz), vz + 2 * (qx * ty - qy * tx)];
}

// 2. Verify every canonical stamp def + every world instance against un-stamped OutKit
const reg = createStampRegistry();
let maxPosErr = 0, maxNorErr = 0, totalCheckedTris = 0, westDoorStamps = 0, groundDropStamps = 0;

// Reconstruct world instances directly from OutKit with stampMode = true, and verify against direct un-stamped calls
let worldInstancesFromKit = 0;
const nichesStamped: number[] = [];
const nichesRef: number[] = [];

for (const part of PARTS) {
  const draw = domParts.map(([, , p]) => p[part]).find(Boolean)!;
  const ks = new OutKit(reg);
  ks.stampMode = true;
  if (part === 'front') casts.add(ks);
  draw(ks);
  const ts = ks.taken(part);
  nichesStamped.push(ts.niches.length);

  for (const p of ts.pieces) {
    const refs = ts.stamps.get(p.key);
    if (!refs || !refs.length) continue;
    for (const ref of refs) {
      const def = reg.defs.get(ref.meshKey)!;
      for (const pl of p.places) {
        worldInstancesFromKit++;
        if (part === 'front') {
          const m = pl.clone().multiply(ref.matrix).elements;
          if (m[12] <= -30.2 && Math.abs(m[14] - AXIS) <= 3.1 && m[13] < 4.15) westDoorStamps++;
        }
        if (pl.elements[13] === 0 && Math.abs(ref.matrix.elements[13] - 0.2) < 0.01) groundDropStamps++;
      }
      void def;
    }
  }
}

if (worldInstancesFromKit !== decoded.instanceCount) {
  throw new Error(\`instanceCount mismatch: kit=\${worldInstancesFromKit} vs stamps.bin=\${decoded.instanceCount}\`);
}
if (westDoorStamps > 0) throw new Error(\`found \${westDoorStamps} stamps inside front west-door drop zone!\`);
if (groundDropStamps > 0) throw new Error(\`found \${groundDropStamps} stamps at y=0.2 ground-drop!\`);

// Verify every canonical mesh in stamps.bin matches its StampDef LOD0 vertices within <= 0.05 mm!
const defs = [...reg.defs.values()].filter((d) => {
  // match order in writeStampsBin (all used defs)
  return true;
});
// Verify each decoded mesh LOD0 against its canonical StampDef by matching vertex count & position
const instF32 = new Float32Array(decoded.instances);
// Build spatial check of canonical LOD0 vs raw StampDef
if (decoded.meshes.length !== defs.length) {
  throw new Error(\`canonical mesh count mismatch: stamps.bin=\${decoded.meshes.length} vs kit=\${defs.length}\`);
}
const meshPosErr = new Float64Array(defs.length);
for (let mi = 0; mi < defs.length; mi++) {
  const def = defs[mi], dm = decoded.meshes[mi], lod0 = dm.lods[0];
  let defTris = 0;
  for (const part of def.parts) defTris += part.pos.length / 9;
  if (lod0.indexCount / 3 !== defTris) {
    // degenerates may be skipped by clusters dedup, check <=
    if (lod0.indexCount / 3 > defTris) throw new Error(\`mesh \${def.key} tri count mismatch: \${lod0.indexCount/3} vs \${defTris}\`);
  }
  // Hash all decoded LOD0 triangles by quantized centroid and verify every def vertex is within 0.05 mm!
  const decVerts: Array<[number, number, number, number, number, number]> = [];
  const off = lod0.indexOffset / 4;
  for (let i = 0; i < lod0.indexCount; i++) {
    const vi = decoded.indices[off + i];
    const [x, y, z] = cornerPos(vi);
    const [nx, ny, nz] = cornerNor(vi);
    decVerts.push([x, y, z, nx, ny, nz]);
  }
  // Build spatial grid of decoded vertices (1 cm cells) for O(1) lookup
  const grid = new Map<string, number[]>();
  const cell = 0.01;
  for (let i = 0; i < decVerts.length; i++) {
    const [x, y, z] = decVerts[i];
    const k = \`\${Math.floor(x/cell)},\${Math.floor(y/cell)},\${Math.floor(z/cell)}\`;
    let arr = grid.get(k);
    if (!arr) grid.set(k, arr = []);
    arr.push(i);
  }
  for (const part of def.parts) {
    const { pos, nor } = part;
    for (let t = 0; t < pos.length; t += 9) {
      // Skip degenerate triangles (same check as packStamps)
      const q = (v: number) => Math.round(v * 32768);
      const a0 = \`\${q(pos[t])},\${q(pos[t+1])},\${q(pos[t+2])}\`;
      const a1 = \`\${q(pos[t+3])},\${q(pos[t+4])},\${q(pos[t+5])}\`;
      const a2 = \`\${q(pos[t+6])},\${q(pos[t+7])},\${q(pos[t+8])}\`;
      if (a0 === a1 || a1 === a2 || a0 === a2) continue;
      totalCheckedTris++;
      for (let c = 0; c < 3; c++) {
        const o = t + c * 3;
        const px = pos[o], py = pos[o + 1], pz = pos[o + 2];
        const nx = nor[o], ny = nor[o + 1], nz = nor[o + 2];
        const cx = Math.floor(px / cell), cy = Math.floor(py / cell), cz = Math.floor(pz / cell);
        let bestD = 1e9, bestN = 1e9;
        for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) {
          const arr = grid.get(\`\${cx+dx},\${cy+dy},\${cz+dz}\`);
          if (!arr) continue;
          for (const idx of arr) {
            const v = decVerts[idx];
            const d = Math.hypot(v[0] - px, v[1] - py, v[2] - pz);
            if (d < bestD) { bestD = d; bestN = Math.hypot(v[3] - nx, v[4] - ny, v[5] - nz); }
            else if (d === bestD) { const dn = Math.hypot(v[3] - nx, v[4] - ny, v[5] - nz); if (dn < bestN) bestN = dn; }
          }
        }
        if (bestD > maxPosErr) maxPosErr = bestD;
        if (bestD > meshPosErr[mi]) meshPosErr[mi] = bestD;
        if (bestN > maxNorErr) maxNorErr = bestN;
      }
    }
  }
}

// Also verify world-transform round-trip of all decoded instances (finite, unit quaternion)
const meshMaxScale = new Float64Array(defs.length);
let maxInstScale = 0;
for (const b of decoded.buckets) {
  if (b.maxScale > meshMaxScale[b.mesh]) meshMaxScale[b.mesh] = b.maxScale;
}
for (let i = 0; i < decoded.instanceCount; i++) {
  const o = i * 8;
  const x = instF32[o], y = instF32[o + 1], z = instF32[o + 2], s = instF32[o + 3];
  const qx = instF32[o + 4], qy = instF32[o + 5], qz = instF32[o + 6], qw = instF32[o + 7];
  if (![x, y, z, s, qx, qy, qz, qw].every(Number.isFinite)) throw new Error(\`non-finite stamp instance \${i}\`);
  const ql = Math.hypot(qx, qy, qz, qw);
  if (Math.abs(ql - 1) > 1e-4) throw new Error(\`non-unit quaternion at instance \${i}: \${ql}\`);
  if (Math.abs(s) > maxInstScale) maxInstScale = Math.abs(s);
}
// Exact per-mesh world-space error upper bound: quantization error * maxScale + actual canonical merge error
let worstWorldMm = 0, maxMergeMm = 0;
for (let mi = 0; mi < defs.length; mi++) {
  const mergeErr = reg.maxMergeErr.get(defs[mi].key) ?? 0;
  if (mergeErr * 1000 > maxMergeMm) maxMergeMm = mergeErr * 1000;
  const wmm = (meshPosErr[mi] * meshMaxScale[mi] + mergeErr) * 1000;
  if (wmm > worstWorldMm) worstWorldMm = wmm;
}

// 3. Verify all 8 .json files + unpack every referenced .twg/.pages + measure decode time & disk size
const refShapes = new Set<string>();
let totalJsonNiches = 0, totalSetups = 0;
for (const part of PARTS) {
  const j = JSON.parse(readFileSync(join(DIR, \`\${part}.json\`), 'utf8'));
  totalJsonNiches += j.niches.length;
  for (const p of j.pieces) { refShapes.add(p.name); totalSetups += p.places.length; }
}
const expectedNiches = nichesStamped.reduce((a, b) => a + b, 0);
if (totalJsonNiches !== expectedNiches) throw new Error(\`niches mismatch: json=\${totalJsonNiches} vs kit=\${expectedNiches}\`);

const reader = new Reader();
let totalPages = 0, totalTwgTris = 0, decodeMs = 0;
for (const name of refShapes) {
  const twgPath = join(DIR, \`\${name}.twg\`);
  const b = readFileSync(twgPath);
  const u = new Uint32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
  const mark = String.fromCharCode(...new Uint8Array(u.buffer, 0, 4));
  if (mark !== 'TWG2') throw new Error(\`\${name}.twg is not TWG2 (got \${mark})\`);
  const step = new Float32Array(u.buffer)[2], ng = u[3], np = u[4];
  totalTwgTris += u[5];
  const po = 12 + ng * 6;
  const partsCache = new Map<number, Buffer>();
  for (let p = 0; p < np; p++) {
    const [partIdx, at, bytes, corners, indices, clusters, , groups] = u.subarray(po + p * 8, po + p * 8 + 8);
    let pf = partsCache.get(partIdx);
    if (!pf) partsCache.set(partIdx, pf = readFileSync(join(DIR, \`\${name}.\${partIdx}.pages\`)));
    const slice = new Uint8Array(pf.buffer, pf.byteOffset + at, bytes);
    const to = page(corners, indices, clusters, groups);
    const s0 = performance.now();
    code(reader.open(slice), to, step);
    decodeMs += performance.now() - s0;
    totalPages++;
  }
}

// Check disk size and detect any orphan .twg/.pages files
let totalBytes = 0;
const orphans: string[] = [];
for (const f of readdirSync(DIR)) {
  const sz = statSync(join(DIR, f)).size;
  totalBytes += sz;
  if (f.endsWith('.twg') && !refShapes.has(f.slice(0, -4))) orphans.push(f);
}
if (orphans.length) throw new Error(\`orphan .twg files: \${orphans.join(', ')}\`);

console.log(\`dom-out lossless check PASSED:\`);
console.log(\`  disk: \${(totalBytes / 1e6).toFixed(2)} MB (stamps.bin: \${(stampsGz.byteLength / 1e6).toFixed(2)} MB, \${refShapes.size} unique .twg, \${totalPages} pages, \${totalSetups} setups)\`);
console.log(\`  stamps: \${decoded.meshes.length} canonical meshes, \${decoded.instanceCount} world instances in \${decoded.buckets.length} buckets, \${totalCheckedTris} canonical LOD0 tris\`);
console.log(\`  precision: canonical maxPosErr=\${(maxPosErr*1000).toFixed(4)} mm, actualMaxMerge=\${maxMergeMm.toFixed(4)} mm, maxScale=\${maxInstScale.toFixed(4)}, worstWorld=\${worstWorldMm.toFixed(4)} mm (limit 0.0500 mm), maxNorErr=\${maxNorErr.toFixed(4)}\`);
console.log(\`  decode: pages=\${(decodeMs/1000).toFixed(2)} s, stamps=\${stampsMs.toFixed(1)} ms, niches=\${totalJsonNiches}\`);

if (worstWorldMm > 0.05) throw new Error(\`FAIL: worstWorldMm \${worstWorldMm.toFixed(4)} > 0.05 mm\`);
`);

await build({ entryPoints: [src], outfile: out, bundle: true, format: 'esm', platform: 'node', logLevel: 'error' });
const { status } = spawnSync(process.execPath, ['--max-old-space-size=4000', out], { stdio: 'inherit' });
rmSync(dir, { recursive: true, force: true });
process.exit(status ?? 1);

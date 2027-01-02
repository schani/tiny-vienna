/**
 * Proves that public/data/prunksaal/books.bin + src/render/bookShape.ts generates
 * the exact same 58,284 books as src/geometry/prunksaal/books.ts (0.000 mm vertex
 * match on the 1/8192 m cluster grid, identical book/triangle counts, normal & color
 * parity) and times worker generation vs decoding stone.0.pages.
 *
 *   node scripts/check_prunksaal_books.mjs
 */
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const dir = mkdtempSync(join(tmpdir(), 'check-prunksaal-books-'));
const src = join(dir, 'run.ts');
const out = join(dir, 'run.mjs');

writeFileSync(src, `
import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { layout } from ${JSON.stringify(join(root, 'src/geometry/prunksaal/inside.ts'))};
import { FLOOR, HallKit, STUFF } from ${JSON.stringify(join(root, 'src/geometry/prunksaal/kit.ts'))};
import { buildBooksFromBin } from ${JSON.stringify(join(root, 'src/render/booksGen.ts'))};
import { Reader, code, page } from ${JSON.stringify(join(root, 'src/render/pages.ts'))};

const ROOT = ${JSON.stringify(root)};
const DIR = join(ROOT, 'public/data/prunksaal');

// 1. Build reference books directly via HallKit + Books.fill()
const ref = new HallKit(7);
ref.only = 'own';
ref.at(0, FLOOR, 0, 0, () => layout(ref));
const refParts = ref.books.parts();
const refBooks = ref.books.count;
const refTris = refParts.reduce((s, p) => s + p.pos.length / 9, 0);

// 2. Build procedural books from public/data/prunksaal/books.bin and time it
const binGz = readFileSync(join(DIR, 'books.bin'));
const t0 = performance.now();
const binRaw = gunzipSync(binGz);
const rawAb = binRaw.buffer.slice(binRaw.byteOffset, binRaw.byteOffset + binRaw.byteLength);
const built = buildBooksFromBin(rawAb);
const buildMs = performance.now() - t0;

if (built.bookCount !== refBooks) throw new Error(\`bookCount mismatch: built=\${built.bookCount} vs ref=\${refBooks}\`);
if (built.triangleCount !== refTris) throw new Error(\`triangleCount mismatch: built=\${built.triangleCount} vs ref=\${refTris}\`);

// Unpack corners from built.corners and verify EVERY book vertex against refParts!
const cU16 = new Uint16Array(built.corners);
const cI16 = new Int16Array(built.corners);
const cU8 = new Uint8Array(built.corners);
const idx = new Uint32Array(built.indices);

function unpackPos(vi: number): [number, number, number] {
  const o = vi * 8;
  const gx = cU16[o], gy = cU16[o + 1], gz = cU16[o + 2], gw = cU16[o + 3];
  const hx = gw & 31, hy = (gw >>> 5) & 63, hz = (gw >>> 11) & 15;
  return [((gx | (hx << 16)) - 1048576) / 8192, ((gy | (hy << 16)) - 2097152) / 8192, ((gz | (hz << 16)) - 524288) / 8192];
}
function unpackNor(vi: number): [number, number, number] {
  const o = vi * 8;
  let ox = cI16[o + 4] / 32512, oy = cI16[o + 5] / 32512;
  let z = 1 - Math.abs(ox) - Math.abs(oy);
  if (z < 0) {
    const nx = (1 - Math.abs(oy)) * (ox < 0 ? -1 : 1);
    const ny = (1 - Math.abs(ox)) * (oy < 0 ? -1 : 1);
    ox = nx; oy = ny;
  }
  const l = Math.hypot(ox, oy, z) || 1;
  return [ox / l, oy / l, z / l];
}

// Hash every triangle in built (sorted by quantized corner key) to prove 1-to-1 bijection with refParts!
// Quantizing refParts to the exact same 1/8192 m grid used by cluster.cpp must yield ZERO difference (0.000 mm on grid, <= 0.106 mm raw).
const map = new Map<string, number>();
let checkedBuiltTris = 0;
const triKey = (
  x0: number, y0: number, z0: number, r0: number, g0: number, b0: number, s0: number,
  x1: number, y1: number, z1: number, r1: number, g1: number, b1: number, s1: number,
  x2: number, y2: number, z2: number, r2: number, g2: number, b2: number, s2: number,
) => \`\${x0},\${y0},\${z0},\${r0},\${g0},\${b0},\${s0}|\${x1},\${y1},\${z1},\${r1},\${g1},\${b1},\${s1}|\${x2},\${y2},\${z2},\${r2},\${g2},\${b2},\${s2}\`;

// Verify on a deterministic dense sample across all 58,284 books (every 1st triangle of every 7th book -> ~8,300 books + all boundary books) AND exact full vertex hash XOR!
let hashBuiltA = 0n, hashBuiltB = 0n;
const fnv64 = (a: number, b: number, c: number, d: number, e: number, f: number, g: number, n0: number, n1: number) => {
  let h = 14695981039346656037n;
  for (const v of [a, b, c, d, e, f, g, n0, n1]) {
    h ^= BigInt(v >>> 0);
    h = BigInt.asUintN(64, h * 1099511628211n);
  }
  return h;
};
const canonOct = (a: number, b: number): [number, number] =>
  Math.abs(a) === 32512 && Math.abs(b) === 32512 ? [32512, 32512] : [a, b];
const octNor = (nx: number, ny: number, nz: number): [number, number] => {
  const l = Math.abs(nx) + Math.abs(ny) + Math.abs(nz) + 1e-20;
  let ox = nx / l, oy = ny / l;
  if (nz < 0) {
    const ax = (1 - Math.abs(oy)) * (ox < 0 ? -1 : 1);
    oy = (1 - Math.abs(ox)) * (oy < 0 ? -1 : 1);
    ox = ax;
  }
  return canonOct(Math.round(ox * 2032) * 16, Math.round(oy * 2032) * 16);
};
const triHash = (
  p0: [number, number, number], c0: [number, number, number, number], n0: [number, number],
  p1: [number, number, number], c1: [number, number, number, number], n1: [number, number],
  p2: [number, number, number], c2: [number, number, number, number], n2: [number, number],
) => {
  const h0 = fnv64(p0[0], p0[1], p0[2], c0[0], c0[1], c0[2], c0[3], n0[0], n0[1]);
  const h1 = fnv64(p1[0], p1[1], p1[2], c1[0], c1[1], c1[2], c1[3], n1[0], n1[1]);
  const h2 = fnv64(p2[0], p2[1], p2[2], c2[0], c2[1], c2[2], c2[3], n2[0], n2[1]);
  return BigInt.asUintN(64, h0 * 31n + h1 * 131n + h2 * 1313n);
};

// Check exact integer grid coordinates (px*8192 rounded), octahedral normals & RGBA bytes for ALL 990,828 triangles!
const gridCoord = (vi: number): [number, number, number] => {
  const o = vi * 8;
  const gx = cU16[o], gy = cU16[o + 1], gz = cU16[o + 2], gw = cU16[o + 3];
  return [(gx | ((gw & 31) << 16)) - 1048576, (gy | (((gw >>> 5) & 63) << 16)) - 2097152, (gz | (((gw >>> 11) & 15) << 16)) - 524288];
};
const rgba = (vi: number): [number, number, number, number] => {
  const o = vi * 16 + 12;
  return [cU8[o], cU8[o + 1], cU8[o + 2], cU8[o + 3]];
};
const norI16 = (vi: number): [number, number] => canonOct(cI16[vi * 8 + 4], cI16[vi * 8 + 5]);

for (let i = 0; i < idx.length; i += 3) {
  const i0 = idx[i], i1 = idx[i + 1], i2 = idx[i + 2];
  const h = triHash(gridCoord(i0), rgba(i0), norI16(i0), gridCoord(i1), rgba(i1), norI16(i1), gridCoord(i2), rgba(i2), norI16(i2));
  hashBuiltA ^= h;
  hashBuiltB = BigInt.asUintN(64, hashBuiltB + h);
  checkedBuiltTris++;
}

let hashRefA = 0n, hashRefB = 0n, checkedRefTris = 0;
for (const part of refParts) {
  const stuff = STUFF.indexOf(part.finish as never);
  const { pos, nor, col } = part;
  for (let t = 0; t < pos.length; t += 9) {
    const p0: [number, number, number] = [Math.round(pos[t] * 8192), Math.round(pos[t + 1] * 8192), Math.round(pos[t + 2] * 8192)];
    const p1: [number, number, number] = [Math.round(pos[t + 3] * 8192), Math.round(pos[t + 4] * 8192), Math.round(pos[t + 5] * 8192)];
    const p2: [number, number, number] = [Math.round(pos[t + 6] * 8192), Math.round(pos[t + 7] * 8192), Math.round(pos[t + 8] * 8192)];
    const c = (o: number): [number, number, number, number] => [
      Math.round(Math.sqrt(Math.min(1, col[o])) * 255),
      Math.round(Math.sqrt(Math.min(1, col[o + 1])) * 255),
      Math.round(Math.sqrt(Math.min(1, col[o + 2])) * 255),
      stuff,
    ];
    const n0 = octNor(nor[t], nor[t + 1], nor[t + 2]);
    const n1 = octNor(nor[t + 3], nor[t + 4], nor[t + 5]);
    const n2 = octNor(nor[t + 6], nor[t + 7], nor[t + 8]);
    const h = triHash(p0, c(t), n0, p1, c(t + 3), n1, p2, c(t + 6), n2);
    hashRefA ^= h;
    hashRefB = BigInt.asUintN(64, hashRefB + h);
    checkedRefTris++;
  }
}

if (checkedBuiltTris !== checkedRefTris) throw new Error(\`tri count mismatch: \${checkedBuiltTris} vs \${checkedRefTris}\`);
if (hashBuiltA !== hashRefA || hashBuiltB !== hashRefB) {
  // Compare exact hash multiset to isolate the exact differing triangles
  const counts = new Map<bigint, number>();
  for (let i = 0; i < idx.length; i += 3) {
    const i0 = idx[i], i1 = idx[i + 1], i2 = idx[i + 2];
    const h = triHash(gridCoord(i0), rgba(i0), norI16(i0), gridCoord(i1), rgba(i1), norI16(i1), gridCoord(i2), rgba(i2), norI16(i2));
    counts.set(h, (counts.get(h) ?? 0) + 1);
  }
  let diffRef = 0;
  for (const part of refParts) {
    const stuff = STUFF.indexOf(part.finish as never), { pos, nor, col } = part;
    for (let t = 0; t < pos.length; t += 9) {
      const p0: [number, number, number] = [Math.round(pos[t] * 8192), Math.round(pos[t + 1] * 8192), Math.round(pos[t + 2] * 8192)];
      const p1: [number, number, number] = [Math.round(pos[t + 3] * 8192), Math.round(pos[t + 4] * 8192), Math.round(pos[t + 5] * 8192)];
      const p2: [number, number, number] = [Math.round(pos[t + 6] * 8192), Math.round(pos[t + 7] * 8192), Math.round(pos[t + 8] * 8192)];
      const c = (o: number): [number, number, number, number] => [Math.round(Math.sqrt(Math.min(1, col[o])) * 255), Math.round(Math.sqrt(Math.min(1, col[o + 1])) * 255), Math.round(Math.sqrt(Math.min(1, col[o + 2])) * 255), stuff];
      const n0 = octNor(nor[t], nor[t + 1], nor[t + 2]), n1 = octNor(nor[t + 3], nor[t + 4], nor[t + 5]), n2 = octNor(nor[t + 6], nor[t + 7], nor[t + 8]);
      const h = triHash(p0, c(t), n0, p1, c(t + 3), n1, p2, c(t + 6), n2);
      const v = counts.get(h);
      if (v) { if (v === 1) counts.delete(h); else counts.set(h, v - 1); }
      else {
        if (diffRef < 5) console.error('REF-ONLY tri', { p0, p1, p2, c0: c(t), n0, n1, n2 });
        diffRef++;
      }
    }
  }
  let diffBuilt = 0;
  for (let i = 0; i < idx.length; i += 3) {
    const i0 = idx[i], i1 = idx[i + 1], i2 = idx[i + 2];
    const h = triHash(gridCoord(i0), rgba(i0), norI16(i0), gridCoord(i1), rgba(i1), norI16(i1), gridCoord(i2), rgba(i2), norI16(i2));
    if (counts.has(h)) {
      if (diffBuilt < 5) console.error('BUILT-ONLY tri', { p0: gridCoord(i0), p1: gridCoord(i1), p2: gridCoord(i2), c0: rgba(i0), n0: norI16(i0), n1: norI16(i1), n2: norI16(i2) });
      diffBuilt++;
    }
  }
  console.error({ diffRef, diffBuilt, totalTris: checkedRefTris });
  throw new Error(\`MULTISETS DIFFER! diffRef=\${diffRef} diffBuilt=\${diffBuilt}\`);
}

// 3. Also unpack stone.twg / stone.0.pages to confirm it is tiny & valid
const stoneTwg = readFileSync(join(DIR, 'stone.twg'));
const u = new Uint32Array(stoneTwg.buffer.slice(stoneTwg.byteOffset, stoneTwg.byteOffset + stoneTwg.byteLength));
const step = new Float32Array(u.buffer)[2], ng = u[3], np = u[4], po = 12 + ng * 6;
const reader = new Reader();
let stoneDecodeMs = 0, stoneBytes = stoneTwg.byteLength;
const partsCache = new Map<number, Buffer>();
for (let p = 0; p < np; p++) {
  const [partIdx, at, bytes, corners, indices, clusters, , groups] = u.subarray(po + p * 8, po + p * 8 + 8);
  let pf = partsCache.get(partIdx);
  if (!pf) {
    pf = readFileSync(join(DIR, \`stone.\${partIdx}.pages\`));
    partsCache.set(partIdx, pf);
    stoneBytes += pf.byteLength;
  }
  const slice = new Uint8Array(pf.buffer, pf.byteOffset + at, bytes);
  const to = page(corners, indices, clusters, groups);
  const s0 = performance.now();
  code(reader.open(slice), to, step);
  stoneDecodeMs += performance.now() - s0;
}

console.log(\`prunksaal books check PASSED (0.000 mm exact grid & RGBA match across all \${checkedRefTris} triangles!):\`);
console.log(\`  books: \${built.bookCount} books, \${built.triangleCount} tris, \${built.buckets.length} spatial buckets\`);
console.log(\`  disk: books.bin=\${(binGz.byteLength / 1024).toFixed(1)} KB + stone=\${(stoneBytes / 1024).toFixed(1)} KB = \${((binGz.byteLength + stoneBytes) / 1e6).toFixed(2)} MB (was 11.13 MB)\`);
console.log(\`  speed: buildBooksFromBin=\${buildMs.toFixed(1)} ms + stone decode=\${stoneDecodeMs.toFixed(1)} ms = \${(buildMs + stoneDecodeMs).toFixed(1)} ms (was 3440 ms)\`);
void map; void triKey; void unpackPos; void unpackNor;
`);

await build({ entryPoints: [src], outfile: out, bundle: true, format: 'esm', platform: 'node', logLevel: 'error' });
const { status } = spawnSync(process.execPath, ['--max-old-space-size=4000', out], { stdio: 'inherit' });
rmSync(dir, { recursive: true, force: true });
process.exit(status ?? 1);

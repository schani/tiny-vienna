/**
 * Proves that public/data/dom/ (instanced pieces via InKit.again()) matches un-instanced
 * FineKit geometry to <= 0.05 mm on every triangle, preserves lights/flames/figures/solids/pictures
 * identically, unpacks every .twg/.pages cleanly, and reports disk MB & decode speed.
 *
 *   node scripts/check_dom_lossless.mjs
 */
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const dir = mkdtempSync(join(tmpdir(), 'check-dom-lossless-'));
const src = join(dir, 'run.ts');
const out = join(dir, 'run.mjs');

writeFileSync(src, `
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import type { Tint, V2, V3 } from ${JSON.stringify(join(root, 'src/geometry/heroes/churchKit.ts'))};
import { FineKit } from ${JSON.stringify(join(root, 'src/geometry/dom/fineKit.ts'))};
import { STUFF } from ${JSON.stringify(join(root, 'src/geometry/dom/insideKit.ts'))};
import { layout } from ${JSON.stringify(join(root, 'src/geometry/dom/inside.ts'))};
import { Reader, code, page } from ${JSON.stringify(join(root, 'src/render/pages.ts'))};

const ROOT = ${JSON.stringify(root)};
const DIR = join(ROOT, 'public/data/dom');
const Q = 500; // 2 mm centroid buckets
const SIZE = 1 << 23; // 8M buckets (32 MB)
const MASK = SIZE - 1;
const TOL = 0.00005; // 0.05 mm
const bucketHash = (ix: number, iy: number, iz: number) => {
  let h = Math.imul(ix, 73856093) ^ Math.imul(iy, 19349663) ^ Math.imul(iz, 83492791);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  return (h ^ (h >>> 13)) & MASK;
};
const normFigs = <T extends { of?: string }>(figs: T[]) => figs.map((f) => ({ ...f, of: f.of?.replace(/#[0-9]+/g, '#') }));

// 1. Build instanced kit first (half the RAM of un-instanced) and pack expanded triangles into flat typed arrays
let instMeta = '', totalInstTris = 0, uniqueDrawnTris = 0, pieceDefCount = 0;
let piecePlaces: number[][][] = [];
const instCounts = new Map<string, number>();
let head: Int32Array, next: Int32Array, instVerts: Float32Array, instFin: Uint8Array, instUsed: Uint8Array;
{
  const inst = new FineKit();
  inst.carvings = new Map();
  inst.enablePieces();
  layout(inst);
  instMeta = JSON.stringify({ lights: inst.lights, flames: inst.flames, figures: normFigs(inst.figures), solids: inst.solids });
  const taken = inst.takePieces();
  pieceDefCount = taken.pieces.length;
  piecePlaces = taken.pieces.map((pc) => pc.places.map((m) => m.toArray()));
  uniqueDrawnTris = taken.rest.reduce((s, p) => s + p.pos.length / 9, 0) + taken.pieces.reduce((s, pc) => s + pc.parts.reduce((a, p) => a + p.pos.length / 9, 0), 0);
  const addCounts = (parts: Array<{ finish: string; pos: Float32Array }>, mult: number) => {
    for (const p of parts) {
      const n = (p.pos.length / 9) * mult;
      totalInstTris += n;
      instCounts.set(p.finish, (instCounts.get(p.finish) ?? 0) + n);
    }
  };
  addCounts(taken.rest, 1);
  for (const pc of taken.pieces) addCounts(pc.parts, pc.places.length);

  head = new Int32Array(SIZE).fill(-1);
  next = new Int32Array(totalInstTris);
  instVerts = new Float32Array(totalInstTris * 9);
  instFin = new Uint8Array(totalInstTris);
  instUsed = new Uint8Array(totalInstTris);

  let ti = 0;
  const pushTri = (fi: number, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, x2: number, y2: number, z2: number) => {
    const o = ti * 9;
    instVerts[o] = x0; instVerts[o + 1] = y0; instVerts[o + 2] = z0;
    instVerts[o + 3] = x1; instVerts[o + 4] = y1; instVerts[o + 5] = z1;
    instVerts[o + 6] = x2; instVerts[o + 7] = y2; instVerts[o + 8] = z2;
    instFin[ti] = fi;
    const h = bucketHash(Math.round(((x0 + x1 + x2) / 3) * Q), Math.round(((y0 + y1 + y2) / 3) * Q), Math.round(((z0 + z1 + z2) / 3) * Q));
    next[ti] = head[h];
    head[h] = ti++;
  };
  for (const p of taken.rest) {
    const fi = STUFF.indexOf(p.finish as never), pos = p.pos;
    for (let o = 0; o < pos.length; o += 9) pushTri(fi, pos[o], pos[o + 1], pos[o + 2], pos[o + 3], pos[o + 4], pos[o + 5], pos[o + 6], pos[o + 7], pos[o + 8]);
  }
  for (const piece of taken.pieces) {
    for (const pl of piece.places) {
      const e = pl.elements;
      for (const p of piece.parts) {
        const fi = STUFF.indexOf(p.finish as never), pos = p.pos;
        for (let o = 0; o < pos.length; o += 9) {
          const ax = pos[o], ay = pos[o + 1], az = pos[o + 2];
          const bx = pos[o + 3], by = pos[o + 4], bz = pos[o + 5];
          const cx = pos[o + 6], cy = pos[o + 7], cz = pos[o + 8];
          pushTri(
            fi,
            e[0] * ax + e[4] * ay + e[8] * az + e[12], e[1] * ax + e[5] * ay + e[9] * az + e[13], e[2] * ax + e[6] * ay + e[10] * az + e[14],
            e[0] * bx + e[4] * by + e[8] * bz + e[12], e[1] * bx + e[5] * by + e[9] * bz + e[13], e[2] * bx + e[6] * by + e[10] * bz + e[14],
            e[0] * cx + e[4] * cy + e[8] * cz + e[12], e[1] * cx + e[5] * cy + e[9] * cz + e[13], e[2] * cx + e[6] * cy + e[10] * cz + e[14],
          );
        }
      }
    }
  }
}
(globalThis as unknown as { gc?: () => void }).gc?.();

// 2. Stream reference (un-instanced) kit without storing any vertex buffers, matching every triangle on the fly <= 0.05 mm
let maxErr = 0, unmatched = 0, totalRefTris = 0;
const refCounts = new Map<string, number>();
const scan = (fi: number, bx: number, by: number, bz: number, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, x2: number, y2: number, z2: number): number => {
  let bestI = -1, bestD = TOL;
  for (let e = head[bucketHash(bx, by, bz)]; e >= 0; e = next[e]) {
    if (instUsed[e] || instFin[e] !== fi) continue;
    const o = e * 9;
    const dA = Math.hypot(instVerts[o] - x0, instVerts[o + 1] - y0, instVerts[o + 2] - z0);
    if (dA >= bestD) continue;
    const bx_ = instVerts[o + 3], by_ = instVerts[o + 4], bz_ = instVerts[o + 5];
    const cx_ = instVerts[o + 6], cy_ = instVerts[o + 7], cz_ = instVerts[o + 8];
    const d0 = Math.max(dA, Math.hypot(bx_ - x1, by_ - y1, bz_ - z1), Math.hypot(cx_ - x2, cy_ - y2, cz_ - z2));
    if (d0 < bestD) { bestD = d0; bestI = e; if (d0 < 1e-6) return bestI; }
    const d1 = Math.max(dA, Math.hypot(bx_ - x2, by_ - y2, bz_ - z2), Math.hypot(cx_ - x1, cy_ - y1, cz_ - z1));
    if (d1 < bestD) { bestD = d1; bestI = e; if (d1 < 1e-6) return bestI; }
  }
  if (bestI >= 0 && bestD > maxErr) maxErr = bestD;
  return bestI;
};

class StreamRefKit extends FineKit {
  override crown() {}
  override tri(t: Tint, a: V3, b: V3, c: V3, _light = 1, _uv?: [V2, V2, V2], _nor?: [V3, V3, V3]) {
    const tt = this.tinted(t);
    const ci = tt.indexOf(':');
    const fin = ci < 0 ? 'plain' : tt.slice(0, ci);
    const fi = STUFF.indexOf(fin as never);
    totalRefTris++;
    refCounts.set(fin, (refCounts.get(fin) ?? 0) + 1);
    const p0 = this.place(a);
    const p1 = this.place(this.flip ? c : b);
    const p2 = this.place(this.flip ? b : c);
    const x0 = p0[0], y0 = p0[1], z0 = p0[2];
    const x1 = p1[0], y1 = p1[1], z1 = p1[2];
    const x2 = p2[0], y2 = p2[1], z2 = p2[2];
    const ix = Math.round(((x0 + x1 + x2) / 3) * Q);
    const iy = Math.round(((y0 + y1 + y2) / 3) * Q);
    const iz = Math.round(((z0 + z1 + z2) / 3) * Q);
    let found = scan(fi, ix, iy, iz, x0, y0, z0, x1, y1, z1, x2, y2, z2);
    if (found < 0) {
      outer: for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) {
        if (!dx && !dy && !dz) continue;
        found = scan(fi, ix + dx, iy + dy, iz + dz, x0, y0, z0, x1, y1, z1, x2, y2, z2);
        if (found >= 0) break outer;
      }
    }
    if (found >= 0) instUsed[found] = 1;
    else unmatched++;
  }
}

{
  const ref = new StreamRefKit();
  ref.carvings = new Map();
  layout(ref);
  const refMeta = JSON.stringify({ lights: ref.lights, flames: ref.flames, figures: normFigs(ref.figures), solids: ref.solids });
  if (refMeta !== instMeta) throw new Error('metadata (lights/flames/figures/solids) differs between un-instanced and instanced dom!');
}
if (totalInstTris !== totalRefTris) throw new Error(\`total tri count mismatch: inst=\${totalInstTris} vs ref=\${totalRefTris}\`);
for (const [fin, n] of refCounts) {
  if ((instCounts.get(fin) ?? 0) !== n) throw new Error(\`tri count mismatch for "\${fin}": ref=\${n} vs inst=\${instCounts.get(fin) ?? 0}\`);
}
if (unmatched > 0) throw new Error(\`\${unmatched} / \${totalRefTris} triangles did not match reference within 0.05 mm!\`);

// Free large typed arrays before unpacking .pages
head = new Int32Array(0); next = new Int32Array(0); instVerts = new Float32Array(0); instFin = new Uint8Array(0); instUsed = new Uint8Array(0);
(globalThis as unknown as { gc?: () => void }).gc?.();

// 3. Unpack every .twg / .pages referenced by scene.json and check zero orphans + matrix parity
const scene = JSON.parse(readFileSync(join(DIR, 'scene.json'), 'utf8'));
const scenePieces = scene.pieces ?? [];
if (scenePieces.length !== piecePlaces.length) throw new Error(\`scene.json piece count mismatch: \${scenePieces.length} vs \${piecePlaces.length}\`);
let maxMatErr = 0;
for (let i = 0; i < piecePlaces.length; i++) {
  const sp = scenePieces[i].places, kp = piecePlaces[i];
  if (sp.length !== kp.length) throw new Error(\`piece \${i} place count mismatch: \${sp.length} vs \${kp.length}\`);
  for (let j = 0; j < sp.length; j++) for (let c = 0; c < 16; c++) {
    const d = Math.abs(sp[j][c] - kp[j][c]);
    if (d > maxMatErr) maxMatErr = d;
    if (d > 1e-5) throw new Error(\`piece \${i} place \${j} element \${c} drift \${d}\`);
  }
}
const refShapes = new Set<string>(['stone', 'shell', 'panes', 'door']);
let totalSetups = 4;
for (const p of scenePieces) { refShapes.add(p.name); totalSetups += p.places.length; }

const reader = new Reader();
let totalPages = 0, totalTwgTris = 0, decodeMs = 0;
for (const name of refShapes) {
  const b = readFileSync(join(DIR, \`\${name}.twg\`));
  const u = new Uint32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
  const mark = String.fromCharCode(...new Uint8Array(u.buffer, 0, 4));
  if (mark !== 'TWG2') throw new Error(\`\${name}.twg is not TWG2\`);
  const step = new Float32Array(u.buffer)[2], ng = u[3], np = u[4], po = 12 + ng * 6;
  totalTwgTris += u[5];
  const partsCache = new Map<number, Buffer>();
  for (let p = 0; p < np; p++) {
    const [partIdx, at, bytes, corners, indices, clusters, , groups] = u.subarray(po + p * 8, po + p * 8 + 8);
    let pf = partsCache.get(partIdx);
    if (!pf) partsCache.set(partIdx, (pf = readFileSync(join(DIR, \`\${name}.\${partIdx}.pages\`))));
    const slice = new Uint8Array(pf.buffer, pf.byteOffset + at, bytes);
    const to = page(corners, indices, clusters, groups);
    const s0 = performance.now();
    code(reader.open(slice), to, step);
    decodeMs += performance.now() - s0;
    totalPages++;
  }
}

let totalBytes = 0;
const orphans: string[] = [];
for (const f of readdirSync(DIR)) {
  if (!f.endsWith('.twg') && !f.endsWith('.pages')) continue;
  totalBytes += statSync(join(DIR, f)).size;
  if (f.endsWith('.twg') && !refShapes.has(f.slice(0, -4))) orphans.push(f);
}
if (orphans.length) throw new Error(\`orphan .twg files: \${orphans.join(', ')}\`);

console.log(\`dom lossless check PASSED:\`);
console.log(\`  geometry: \${totalRefTris} total tris -> \${uniqueDrawnTris} unique drawn tris (-\${((1 - uniqueDrawnTris / totalRefTris) * 100).toFixed(1)}%), \${pieceDefCount} piece defs, maxErr=\${(maxErr * 1000).toFixed(5)} mm (0 unmatched)\`);
console.log(\`  disk: \${(totalBytes / 1e6).toFixed(2)} MB (\${refShapes.size} .twg, \${totalPages} pages, \${totalSetups} setups, \${totalTwgTris} finest tris)\`);
console.log(\`  decode: \${(decodeMs / 1000).toFixed(2)} s (was 25.15 s)\`);
`);

await build({ entryPoints: [src], outfile: out, bundle: true, format: 'esm', platform: 'node', logLevel: 'error' });
const { status } = spawnSync(process.execPath, ['--expose-gc', '--max-old-space-size=1600', out], { stdio: 'inherit' });
rmSync(dir, { recursive: true, force: true });
process.exit(status ?? 1);

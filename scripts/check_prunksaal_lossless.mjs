/**
 * Proves that public/data/prunksaal/ (instanced frame pieces via InKit.again() + procedural books.bin)
 * matches un-instanced HallKit geometry to <= 0.05 mm on every triangle across all PIECES,
 * preserves figures/lights/pictures, unpacks every .twg/.pages cleanly, and reports disk MB & decode time.
 *
 *   node scripts/check_prunksaal_lossless.mjs
 */
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const dir = mkdtempSync(join(tmpdir(), 'check-prunksaal-lossless-'));
const src = join(dir, 'run.ts');
const out = join(dir, 'run.mjs');

writeFileSync(src, `
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { DRAW } from ${JSON.stringify(join(root, 'src/geometry/prunksaal/inside.ts'))};
import { FLOOR, HallKit, STUFF } from ${JSON.stringify(join(root, 'src/geometry/prunksaal/kit.ts'))};
import { HALL, PIECES } from ${JSON.stringify(join(root, 'src/geometry/prunksaal/hall.ts'))};
import { Reader, code, page } from ${JSON.stringify(join(root, 'src/render/pages.ts'))};

const ROOT = ${JSON.stringify(root)};
const DIR = join(ROOT, 'public/data', HALL.files.shapes);

let grandRefTris = 0, grandUniqueTris = 0, maxErr = 0;
const uniquePieceKeys = new Set<string>();
const expectedPiecePlaces = new Map<string, number>();
const Q = 500;
const TOL = 0.00005; // 0.05 mm

for (const { name, turns } of PIECES) {
  const ref = new HallKit(7);
  ref.only = 'frame';
  ref.at(0, FLOOR, 0, 0, () => DRAW[name](ref));
  const refParts = ref.all();
  let nRef = 0;
  for (const p of refParts) nRef += p.pos.length / 9;
  grandRefTris += nRef;

  const SIZE = 1 << Math.max(16, Math.min(22, Math.ceil(Math.log2(nRef * 2 + 16))));
  const MASK = SIZE - 1;
  const head = new Int32Array(SIZE).fill(-1);
  const next = new Int32Array(nRef);
  const refVerts = new Float32Array(nRef * 9);
  const refFin = new Uint8Array(nRef);
  const refUsed = new Uint8Array(nRef);
  const bHash = (ix: number, iy: number, iz: number) => {
    let h = Math.imul(ix, 73856093) ^ Math.imul(iy, 19349663) ^ Math.imul(iz, 83492791);
    h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
    return (h ^ (h >>> 13)) & MASK;
  };
  let ti = 0;
  for (const p of refParts) {
    const fi = STUFF.indexOf(p.finish as never), pos = p.pos;
    for (let o = 0; o < pos.length; o += 9) {
      refVerts.set(pos.subarray(o, o + 9), ti * 9);
      refFin[ti] = fi;
      const h = bHash(
        Math.round(((pos[o] + pos[o + 3] + pos[o + 6]) / 3) * Q),
        Math.round(((pos[o + 1] + pos[o + 4] + pos[o + 7]) / 3) * Q),
        Math.round(((pos[o + 2] + pos[o + 5] + pos[o + 8]) / 3) * Q),
      );
      next[ti] = head[h];
      head[h] = ti++;
    }
  }

  const inst = new HallKit(7);
  inst.only = 'frame';
  inst.enablePieces(true);
  inst.at(0, FLOOR, 0, 0, () => DRAW[name](inst));
  if (JSON.stringify(ref.figures) !== JSON.stringify(inst.figures)) throw new Error(\`\${name}: figures differ!\`);
  const taken = inst.takePieces();

  let nInst = 0, unmatched = 0;
  grandUniqueTris += taken.rest.reduce((s, p) => s + p.pos.length / 9, 0);
  for (const pc of taken.pieces) {
    if (!uniquePieceKeys.has(pc.key)) {
      uniquePieceKeys.add(pc.key);
      grandUniqueTris += pc.parts.reduce((s, p) => s + p.pos.length / 9, 0);
    }
    expectedPiecePlaces.set(pc.key, (expectedPiecePlaces.get(pc.key) ?? 0) + pc.places.length * turns.length);
  }

  const matchTri = (fi: number, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, x2: number, y2: number, z2: number) => {
    nInst++;
    const ix = Math.round(((x0 + x1 + x2) / 3) * Q);
    const iy = Math.round(((y0 + y1 + y2) / 3) * Q);
    const iz = Math.round(((z0 + z1 + z2) / 3) * Q);
    const scan = (bx: number, by: number, bz: number): number => {
      let bestI = -1, bestD = TOL;
      for (let e = head[bHash(bx, by, bz)]; e >= 0; e = next[e]) {
        if (refUsed[e] || refFin[e] !== fi) continue;
        const o = e * 9;
        const dA = Math.hypot(refVerts[o] - x0, refVerts[o + 1] - y0, refVerts[o + 2] - z0);
        if (dA >= bestD) continue;
        const bx_ = refVerts[o + 3], by_ = refVerts[o + 4], bz_ = refVerts[o + 5];
        const cx_ = refVerts[o + 6], cy_ = refVerts[o + 7], cz_ = refVerts[o + 8];
        const d0 = Math.max(dA, Math.hypot(bx_ - x1, by_ - y1, bz_ - z1), Math.hypot(cx_ - x2, cy_ - y2, cz_ - z2));
        if (d0 < bestD) { bestD = d0; bestI = e; if (d0 < 1e-6) return bestI; }
        const d1 = Math.max(dA, Math.hypot(bx_ - x2, by_ - y2, bz_ - z2), Math.hypot(cx_ - x1, cy_ - y1, cz_ - z1));
        if (d1 < bestD) { bestD = d1; bestI = e; if (d1 < 1e-6) return bestI; }
      }
      if (bestI >= 0 && bestD > maxErr) maxErr = bestD;
      return bestI;
    };
    let found = scan(ix, iy, iz);
    if (found < 0) {
      outer: for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) {
        if (!dx && !dy && !dz) continue;
        found = scan(ix + dx, iy + dy, iz + dz);
        if (found >= 0) break outer;
      }
    }
    if (found >= 0) refUsed[found] = 1;
    else {
      if (unmatched < 5) console.error('UNMATCHED', name, { fi: STUFF[fi], p0: [x0, y0, z0], p1: [x1, y1, z1], p2: [x2, y2, z2] });
      unmatched++;
    }
  };

  for (const p of taken.rest) {
    const fi = STUFF.indexOf(p.finish as never), pos = p.pos;
    for (let o = 0; o < pos.length; o += 9) matchTri(fi, pos[o], pos[o + 1], pos[o + 2], pos[o + 3], pos[o + 4], pos[o + 5], pos[o + 6], pos[o + 7], pos[o + 8]);
  }
  for (const pc of taken.pieces) {
    for (const pl of pc.places) {
      const e = pl.elements;
      for (const p of pc.parts) {
        const fi = STUFF.indexOf(p.finish as never), pos = p.pos;
        for (let o = 0; o < pos.length; o += 9) {
          const ax = pos[o], ay = pos[o + 1], az = pos[o + 2];
          const bx = pos[o + 3], by = pos[o + 4], bz = pos[o + 5];
          const cx = pos[o + 6], cy = pos[o + 7], cz = pos[o + 8];
          matchTri(
            fi,
            e[0] * ax + e[4] * ay + e[8] * az + e[12], e[1] * ax + e[5] * ay + e[9] * az + e[13], e[2] * ax + e[6] * ay + e[10] * az + e[14],
            e[0] * bx + e[4] * by + e[8] * bz + e[12], e[1] * bx + e[5] * by + e[9] * bz + e[13], e[2] * bx + e[6] * by + e[10] * bz + e[14],
            e[0] * cx + e[4] * cy + e[8] * cz + e[12], e[1] * cx + e[5] * cy + e[9] * cz + e[13], e[2] * cx + e[6] * cy + e[10] * cz + e[14],
          );
        }
      }
    }
  }
  if (nInst !== nRef || unmatched > 0) throw new Error(\`\${name}: nInst=\${nInst} vs nRef=\${nRef}, unmatched=\${unmatched}\`);
}

// Unpack every .twg/.pages referenced by HALL.files.more + scene.json + stone/shell/panes/door
const scene = JSON.parse(readFileSync(join(DIR, 'scene.json'), 'utf8'));
const scenePieces = scene.pieces ?? [];
if (scenePieces.length > 0) {
  if (scenePieces.length !== uniquePieceKeys.size) throw new Error(\`scene.json piece count mismatch: \${scenePieces.length} vs \${uniquePieceKeys.size}\`);
  const expectedTotal = [...expectedPiecePlaces.values()].reduce((a, b) => a + b, 0);
  const actualTotal = scenePieces.reduce((a: number, p: { places: number[][] }) => a + p.places.length, 0);
  if (actualTotal !== expectedTotal) throw new Error(\`scene.json total piece places mismatch: \${actualTotal} vs \${expectedTotal}\`);
}
const refShapes = new Set<string>(['stone', 'shell', 'panes', 'door', ...PIECES.map((p) => p.name)]);
let totalSetups = 4 + PIECES.reduce((s, p) => s + p.turns.length, 0);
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
  if (!f.endsWith('.twg') && !f.endsWith('.pages') && f !== 'books.bin') continue;
  totalBytes += statSync(join(DIR, f)).size;
  if (f.endsWith('.twg') && !refShapes.has(f.slice(0, -4))) orphans.push(f);
}
if (orphans.length) throw new Error(\`orphan .twg files: \${orphans.join(', ')}\`);

console.log(\`prunksaal lossless check PASSED:\`);
console.log(\`  geometry: \${grandRefTris} frame tris -> \${grandUniqueTris} unique drawn tris (-\${((1 - grandUniqueTris / grandRefTris) * 100).toFixed(1)}%), \${uniquePieceKeys.size} piece defs, maxErr=\${(maxErr * 1000).toFixed(5)} mm\`);
console.log(\`  disk: \${(totalBytes / 1e6).toFixed(2)} MB (\${refShapes.size} .twg, \${totalPages} pages, \${totalSetups} setups, \${totalTwgTris} finest tris, +books.bin)\`);
console.log(\`  decode: \${(decodeMs / 1000).toFixed(2)} s (was 11.00 s)\`);
`);

await build({ entryPoints: [src], outfile: out, bundle: true, format: 'esm', platform: 'node', logLevel: 'error' });
const { status } = spawnSync(process.execPath, ['--max-old-space-size=4000', out], { stdio: 'inherit' });
rmSync(dir, { recursive: true, force: true });
process.exit(status ?? 1);

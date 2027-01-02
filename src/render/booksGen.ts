import SPINES from '../geometry/prunksaal/spines.json';
import { onOval } from '../geometry/prunksaal/plan';

/**
 * Pure worker-safe procedural generator for the Prunksaal's 58,284 books.
 * Zero Three.js or DOM imports so Vite bundles `books.worker.ts` to ~15 KB.
 * Produces the exact 16-byte GPU vertex layout of `Clusters` (step = 1/8192 m).
 */

export const BOOKS_MARK = 0x4b425754; // 'TWBK'
export const BOOK_STUFF = 21; // STUFF.indexOf('book') — verified in bookShape.ts
export const LEATHER_STUFF = 22; // STUFF.indexOf('leather') — verified in bookShape.ts
const STEP_INV = 8192;

interface SpineEntry { wide: number; set: number; color: [number, number, number] }
const SPINE_LIST = (SPINES as unknown as { spines: SpineEntry[] }).spines;
const SPINE_RGB = new Uint8Array(SPINE_LIST.length * 3);
for (let i = 0; i < SPINE_LIST.length; i++) {
  const c = SPINE_LIST[i].color;
  SPINE_RGB[i * 3] = Math.round(Math.sqrt(Math.min(1, c[0])) * 255);
  SPINE_RGB[i * 3 + 1] = Math.round(Math.sqrt(Math.min(1, c[1])) * 255);
  SPINE_RGB[i * 3 + 2] = Math.round(Math.sqrt(Math.min(1, c[2])) * 255);
}
const LEAF_RED = [Math.round(0.55 * 255), Math.round(0.2 * 255), Math.round(0.14 * 255)] as const;
const LEAF_TAN = [Math.round(0.62 * 255), Math.round(0.52 * 255), Math.round(0.38 * 255)] as const;
const COL_M = [0, 64, 128, 191, 255] as const;

// Exact WALL_WAY polyline from src/geometry/prunksaal/oval.ts
const WAY_N = 141;
const WAY_PX = new Float64Array(WAY_N);
const WAY_PZ = new Float64Array(WAY_N);
const WAY_AT = new Float64Array(WAY_N);
const WAY_DX = new Float64Array(WAY_N - 1);
const WAY_DZ = new Float64Array(WAY_N - 1);
{
  for (let i = 0; i < WAY_N; i++) {
    const [x, z] = onOval(20 + (i / 140) * 70);
    WAY_PX[i] = x;
    WAY_PZ[i] = z;
    if (i > 0) {
      const dx = x - WAY_PX[i - 1], dz = z - WAY_PZ[i - 1];
      const l = Math.hypot(dx, dz) || 1;
      WAY_AT[i] = WAY_AT[i - 1] + l;
      WAY_DX[i - 1] = dx / l;
      WAY_DZ[i - 1] = dz / l;
    }
  }
}

function wayGo(s: number, out: Float64Array): void {
  let i = 0;
  while (i < WAY_N - 2 && WAY_AT[i + 1] < s) i++;
  const l = WAY_AT[i + 1] - WAY_AT[i] || 1;
  const f = (s - WAY_AT[i]) / l;
  const d0 = WAY_DX[i], d1 = WAY_DZ[i];
  const j = f < 0.5 ? Math.max(0, i - 1) : Math.min(WAY_N - 2, i + 1);
  const e0 = WAY_DX[j], e1 = WAY_DZ[j];
  const w = Math.abs(f - 0.5);
  const k = (i === 0 && f < 0.5) || (i === WAY_N - 2 && f > 0.5) ? 0 : Math.min(0.5, w);
  const g = d0 * e0 + d1 * e1 < 0.8 ? 0 : k;
  const u = d0 * (1 - g) + e0 * g, v = d1 * (1 - g) + e1 * g;
  const m = Math.hypot(u, v) || 1;
  out[0] = WAY_PX[i] + (WAY_PX[i + 1] - WAY_PX[i]) * f;
  out[1] = WAY_PZ[i] + (WAY_PZ[i + 1] - WAY_PZ[i]) * f;
  out[2] = -v / m;
  out[3] = u / m;
}

export interface BookBucket {
  first: number; // byte offset into IBO
  count: number; // index count
  cx: number; cy: number; cz: number;
  radius: number;
}

export interface BuiltBooks {
  corners: ArrayBuffer;
  indices: ArrayBuffer;
  coarseIndices: ArrayBuffer;
  buckets: BookBucket[];
  bookCount: number;
  vertexCount: number;
  triangleCount: number;
}

/** Generate all books from a raw (gunzipped) `books.bin` buffer directly into packed 16-byte GPU corners + indices. */
export function buildBooksFromBin(raw: ArrayBuffer): BuiltBooks {
  const dv = new DataView(raw);
  let at = 0;
  const u32 = () => { const v = dv.getUint32(at, true); at += 4; return v; };
  const f64 = () => { const v = dv.getFloat64(at, true); at += 8; return v; };
  const mark = u32(), version = u32();
  if (mark !== BOOKS_MARK || version !== 2) throw new Error(`bad books.bin: ${mark.toString(16)} v${version}`);
  let seed = u32();
  const numBoards = u32();
  const expectedBooks = u32();

  // Pre-allocate exact/slightly-padded buffers: 27 verts/book (432 B), 51 idx/book (204 B), plus 8 verts/board + 36 idx/board for coarse shadows
  const maxVerts = expectedBooks * 27 + numBoards * 8 + 1024;
  const maxIdx = expectedBooks * 51 + 1024;
  const cornerBuf = new ArrayBuffer(maxVerts * 16);
  const cU16 = new Uint16Array(cornerBuf);
  const cI16 = new Int16Array(cornerBuf);
  const cU8 = new Uint8Array(cornerBuf);
  const indexBuf = new Uint32Array(maxIdx);
  const coarseBuf = new Uint32Array(numBoards * 36);

  let vCur = 0;
  let iCur = 0;
  let cCur = 0;
  let bookCount = 0;

  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  // Pack one corner directly into 16-byte GPU layout (bit-identical to Heap.part() Float32 + cluster.cpp + packCorners step=1/8192)
  const putVert = (px: number, py: number, pz: number, nx: number, ny: number, nz: number, r: number, g: number, b: number, stuff: number): number => {
    const idx = vCur++;
    const x = Math.round(Math.fround(px) * STEP_INV) + 1048576;
    const y = Math.round(Math.fround(py) * STEP_INV) + 2097152;
    const z = Math.round(Math.fround(pz) * STEP_INV) + 524288;
    const s = idx * 8;
    cU16[s] = x & 0xffff;
    cU16[s + 1] = y & 0xffff;
    cU16[s + 2] = z & 0xffff;
    cU16[s + 3] = (x >>> 16) | ((y >>> 16) << 5) | ((z >>> 16) << 11);
    const fnx = Math.fround(nx), fny = Math.fround(ny), fnz = Math.fround(nz);
    const l = Math.abs(fnx) + Math.abs(fny) + Math.abs(fnz) + 1e-20;
    let ox = fnx / l, oy = fny / l;
    if (fnz < 0) {
      const ax = (1 - Math.abs(oy)) * (ox < 0 ? -1 : 1);
      oy = (1 - Math.abs(ox)) * (oy < 0 ? -1 : 1);
      ox = ax;
    }
    cI16[s + 4] = Math.round(ox * 2032) * 16;
    cI16[s + 5] = Math.round(oy * 2032) * 16;
    const o = idx * 16 + 12;
    cU8[o] = r; cU8[o + 1] = g; cU8[o + 2] = b; cU8[o + 3] = stuff;
    return idx;
  };

  interface BoardRange { first: number; count: number; minX: number; minY: number; minZ: number; maxX: number; maxY: number; maxZ: number }
  const boardRanges: BoardRange[] = [];

  const wOut = new Float64Array(4);
  const ptOut = new Float64Array(3);
  const p0Out = new Float64Array(3);
  const p1Out = new Float64Array(3);
  let bType = 0;
  let ox = 0, oy = 0, oz = 0, ux = 0, uy = 0, uz = 0, vx = 0, vy = 0, vz = 0, dx = 0, dy = 0, dz = 0;
  let bs0 = 0, bsU = 0, by0 = 0, bz0 = 0, bsx = 1, bsy = 1, bsz = 1, bFloor = 0;
  let bLong = 0, bHigh = 0, bDeep = 0;
  let bMinX = 0, bMinY = 0, bMinZ = 0, bMaxX = 0, bMaxY = 0, bMaxZ = 0;

  const evalAt = (u: number, y: number, d: number, out: Float64Array) => {
    if (bType === 0) {
      out[0] = ox + ux * u + vx * y + dx * d;
      out[1] = oy + uy * u + vy * y + dy * d;
      out[2] = oz + uz * u + vz * y + dz * d;
    } else {
      wayGo(bs0 + bsU * u, wOut);
      const lz = bz0 - d;
      out[0] = bsx * (wOut[0] + wOut[2] * lz);
      out[1] = bsy * (by0 + y) + bFloor;
      out[2] = bsz * (wOut[1] + wOut[3] * lz);
    }
  };
  const evalTurn = (u: number, a: number, b: number, c: number, out: Float64Array) => {
    evalAt(u, 0.1, 0.1, p0Out);
    evalAt(u + a * 0.01, 0.1 + b * 0.01, 0.1 - c * 0.01, p1Out);
    const rx = p1Out[0] - p0Out[0], ry = p1Out[1] - p0Out[1], rz = p1Out[2] - p0Out[2];
    const l = Math.hypot(rx, ry, rz) || 1;
    out[0] = rx / l; out[1] = ry / l; out[2] = rz / l;
  };

  const spinePx = new Float64Array(10), spinePy = new Float64Array(10), spinePz = new Float64Array(10);
  const spineNx = new Float64Array(5), spineNy = new Float64Array(5), spineNz = new Float64Array(5);
  const upN = new Float64Array(3), ltN = new Float64Array(3), rtN = new Float64Array(3);
  const nTmp = new Float64Array(3);

  const emitBook = (u: number, w: number, h: number, back: number, kind: number, lean: number) => {
    const round = Math.min(0.32 * w, 0.014);
    const tilt = Math.tan(lean);
    const yScale = 1 - Math.abs(tilt) * 0.12;
    const hy = h * yScale;
    const hx = h * tilt;

    for (let i = 0; i <= 4; i++) {
      const e = i * 0.5 - 1;
      const z = back - round * Math.sqrt(Math.max(0, 1 - e * e * 0.98));
      const x0 = u + (i * 0.25) * w;
      evalAt(x0, 0, z, ptOut);
      spinePx[i] = ptOut[0]; spinePy[i] = ptOut[1]; spinePz[i] = ptOut[2];
      evalAt(x0 + hx, hy, z, ptOut);
      spinePx[5 + i] = ptOut[0]; spinePy[5 + i] = ptOut[1]; spinePz[5 + i] = ptOut[2];
      const ne = e * 0.82;
      evalTurn(u, ne, 0, Math.sqrt(1 - ne * ne), nTmp);
      spineNx[i] = nTmp[0]; spineNy[i] = nTmp[1]; spineNz[i] = nTmp[2];
    }

    const vBase = vCur;
    for (let i = 0; i <= 4; i++) putVert(spinePx[i], spinePy[i], spinePz[i], spineNx[i], spineNy[i], spineNz[i], kind, COL_M[i], 0, BOOK_STUFF);
    for (let i = 0; i <= 4; i++) putVert(spinePx[5 + i], spinePy[5 + i], spinePz[5 + i], spineNx[i], spineNy[i], spineNz[i], kind, COL_M[i], 255, BOOK_STUFF);
    for (let i = 0; i < 4; i++) {
      indexBuf[iCur++] = vBase + i; indexBuf[iCur++] = vBase + i + 1; indexBuf[iCur++] = vBase + 5 + i + 1;
      indexBuf[iCur++] = vBase + i; indexBuf[iCur++] = vBase + 5 + i + 1; indexBuf[iCur++] = vBase + 5 + i;
    }

    const deep = Math.min(bDeep - 0.02, h * 0.72);
    evalTurn(u, 0, 1, 0, upN);
    evalTurn(u, -1, 0, 0, ltN);
    evalTurn(u, 1, 0, 0, rtN);
    const tr = SPINE_RGB[kind * 3], tg = SPINE_RGB[kind * 3 + 1], tb = SPINE_RGB[kind * 3 + 2];
    const leaf = random() < 0.3 ? LEAF_RED : LEAF_TAN;
    const hLeaf = (h - 0.004) * yScale, xLeaf = (h - 0.004) * tilt;

    const vl = vCur;
    evalAt(u + xLeaf, hLeaf, back, ptOut); putVert(ptOut[0], ptOut[1], ptOut[2], upN[0], upN[1], upN[2], leaf[0], leaf[1], leaf[2], LEATHER_STUFF);
    evalAt(u + w + xLeaf, hLeaf, back, ptOut); putVert(ptOut[0], ptOut[1], ptOut[2], upN[0], upN[1], upN[2], leaf[0], leaf[1], leaf[2], LEATHER_STUFF);
    evalAt(u + w + xLeaf, hLeaf, deep, ptOut); putVert(ptOut[0], ptOut[1], ptOut[2], upN[0], upN[1], upN[2], leaf[0], leaf[1], leaf[2], LEATHER_STUFF);
    evalAt(u + xLeaf, hLeaf, deep, ptOut); putVert(ptOut[0], ptOut[1], ptOut[2], upN[0], upN[1], upN[2], leaf[0], leaf[1], leaf[2], LEATHER_STUFF);
    indexBuf[iCur++] = vl; indexBuf[iCur++] = vl + 1; indexBuf[iCur++] = vl + 2;
    indexBuf[iCur++] = vl; indexBuf[iCur++] = vl + 2; indexBuf[iCur++] = vl + 3;

    const vc = vCur;
    for (let i = 0; i <= 4; i++) putVert(spinePx[5 + i], spinePy[5 + i], spinePz[5 + i], upN[0], upN[1], upN[2], tr, tg, tb, LEATHER_STUFF);
    for (let i = 1; i <= 3; i++) {
      indexBuf[iCur++] = vc; indexBuf[iCur++] = vc + i; indexBuf[iCur++] = vc + i + 1;
    }

    const vlt = vCur;
    evalAt(u, 0, deep, ptOut); putVert(ptOut[0], ptOut[1], ptOut[2], ltN[0], ltN[1], ltN[2], tr, tg, tb, LEATHER_STUFF);
    evalAt(u, 0, back, ptOut); putVert(ptOut[0], ptOut[1], ptOut[2], ltN[0], ltN[1], ltN[2], tr, tg, tb, LEATHER_STUFF);
    evalAt(u + hx, hy, back, ptOut); putVert(ptOut[0], ptOut[1], ptOut[2], ltN[0], ltN[1], ltN[2], tr, tg, tb, LEATHER_STUFF);
    evalAt(u + hx, hy, deep, ptOut); putVert(ptOut[0], ptOut[1], ptOut[2], ltN[0], ltN[1], ltN[2], tr, tg, tb, LEATHER_STUFF);
    indexBuf[iCur++] = vlt; indexBuf[iCur++] = vlt + 1; indexBuf[iCur++] = vlt + 2;
    indexBuf[iCur++] = vlt; indexBuf[iCur++] = vlt + 2; indexBuf[iCur++] = vlt + 3;

    const vrt = vCur;
    evalAt(u + w, 0, back, ptOut); putVert(ptOut[0], ptOut[1], ptOut[2], rtN[0], rtN[1], rtN[2], tr, tg, tb, LEATHER_STUFF);
    evalAt(u + w, 0, deep, ptOut); putVert(ptOut[0], ptOut[1], ptOut[2], rtN[0], rtN[1], rtN[2], tr, tg, tb, LEATHER_STUFF);
    evalAt(u + w + hx, hy, deep, ptOut); putVert(ptOut[0], ptOut[1], ptOut[2], rtN[0], rtN[1], rtN[2], tr, tg, tb, LEATHER_STUFF);
    evalAt(u + w + hx, hy, back, ptOut); putVert(ptOut[0], ptOut[1], ptOut[2], rtN[0], rtN[1], rtN[2], tr, tg, tb, LEATHER_STUFF);
    indexBuf[iCur++] = vrt; indexBuf[iCur++] = vrt + 1; indexBuf[iCur++] = vrt + 2;
    indexBuf[iCur++] = vrt; indexBuf[iCur++] = vrt + 2; indexBuf[iCur++] = vrt + 3;

    bookCount++;
  };

  const nSpines = SPINE_LIST.length;
  for (let bi = 0; bi < numBoards; bi++) {
    bType = u32();
    if (bType === 0) {
      ox = f64(); oy = f64(); oz = f64();
      ux = f64(); uy = f64(); uz = f64();
      vx = f64(); vy = f64(); vz = f64();
      dx = f64(); dy = f64(); dz = f64();
      bLong = f64(); bHigh = f64(); bDeep = f64();
    } else {
      bs0 = f64(); bsU = f64(); by0 = f64(); bz0 = f64();
      bsx = f64(); bsy = f64(); bsz = f64(); bFloor = f64();
      bLong = f64(); bHigh = f64(); bDeep = f64();
    }

    bMinX = bMinY = bMinZ = Infinity;
    bMaxX = bMaxY = bMaxZ = -Infinity;
    const vb = vCur;
    for (let k = 0; k < 8; k++) {
      evalAt(k & 1 ? bLong : 0, k & 2 ? bHigh * 0.88 : 0, k & 4 ? bDeep * 0.7 : 0.015, ptOut);
      const px = ptOut[0], py = ptOut[1], pz = ptOut[2];
      if (px < bMinX) bMinX = px; if (px > bMaxX) bMaxX = px;
      if (py < bMinY) bMinY = py; if (py > bMaxY) bMaxY = py;
      if (pz < bMinZ) bMinZ = pz; if (pz > bMaxZ) bMaxZ = pz;
      putVert(px, py, pz, 0, 1, 0, 100, 80, 60, LEATHER_STUFF);
    }
    const boxTris = [0, 1, 3, 0, 3, 2, 4, 6, 7, 4, 7, 5, 0, 4, 5, 0, 5, 1, 2, 3, 7, 2, 7, 6, 0, 2, 6, 0, 6, 4, 1, 5, 7, 1, 7, 3];
    for (let k = 0; k < 36; k++) coarseBuf[cCur++] = vb + boxTris[k];

    const first = iCur;
    const high = bHigh - 0.012;
    let u = 0.004;
    const usual = high * (0.80 + 0.13 * random());
    while (u < bLong - 0.012) {
      const from = Math.floor(random() * nSpines);
      const set = SPINE_LIST[from].set;
      const many = 1 + Math.floor(random() ** 2 * 9);
      const h0 = Math.min(high, usual * (0.86 + 0.2 * random()));
      const back = 0.012 + 0.03 * random() ** 2;
      for (let j = 0; j < many && u < bLong - 0.012; j++) {
        const idx = (from + j) % nSpines;
        const s = SPINE_LIST[idx];
        if (s.set !== set) break;
        const h = Math.min(high, h0 * (0.985 + 0.02 * random()));
        const w = Math.max(0.011, Math.min(0.115, s.wide * h * (0.94 + 0.12 * random())));
        if (u + w > bLong - 0.004) { u = bLong; break; }
        emitBook(u, w, h, back + 0.006 * random(), idx, 0);
        u += w + 0.0008 + 0.0012 * random();
      }
      if (random() < 0.035 && bLong - u > 0.25) {
        const gap = 0.03 + 0.05 * random();
        const lean = -Math.min(0.24, gap / usual);
        const lfrom = Math.floor(random() * nSpines);
        u += gap;
        for (let j = 0; j < 2 + random() * 3; j++) {
          const idx = (lfrom + j) % nSpines;
          const s = SPINE_LIST[idx];
          const h = usual * 0.95;
          const w = Math.max(0.014, Math.min(0.07, s.wide * h));
          if (u + w > bLong - 0.01) break;
          emitBook(u, w, h, 0.02, idx, lean);
          u += w / Math.cos(lean) + 0.002;
        }
        u += 0.004;
      }
    }
    if (iCur > first) boardRanges.push({ first, count: iCur - first, minX: bMinX, minY: bMinY, minZ: bMinZ, maxX: bMaxX, maxY: bMaxY, maxZ: bMaxZ });
  }

  interface Cell { boards: BoardRange[]; count: number; minX: number; minY: number; minZ: number; maxX: number; maxY: number; maxZ: number }
  const cells = new Map<string, Cell>();
  for (const br of boardRanges) {
    const cx = Math.floor(((br.minX + br.maxX) * 0.5) / 10);
    const cy = Math.floor(((br.minY + br.maxY) * 0.5) / 7);
    const cz = Math.floor(((br.minZ + br.maxZ) * 0.5) / 10);
    const k = `${cx},${cy},${cz}`;
    let c = cells.get(k);
    if (!c) cells.set(k, (c = { boards: [], count: 0, minX: Infinity, minY: Infinity, minZ: Infinity, maxX: -Infinity, maxY: -Infinity, maxZ: -Infinity }));
    c.boards.push(br);
    c.count += br.count;
    if (br.minX < c.minX) c.minX = br.minX; if (br.maxX > c.maxX) c.maxX = br.maxX;
    if (br.minY < c.minY) c.minY = br.minY; if (br.maxY > c.maxY) c.maxY = br.maxY;
    if (br.minZ < c.minZ) c.minZ = br.minZ; if (br.maxZ > c.maxZ) c.maxZ = br.maxZ;
  }

  const sortedIndices = new Uint32Array(iCur);
  const buckets: BookBucket[] = [];
  let cursor = 0;
  for (const c of cells.values()) {
    const first = cursor * 4;
    for (const br of c.boards) {
      sortedIndices.set(indexBuf.subarray(br.first, br.first + br.count), cursor);
      cursor += br.count;
    }
    const cx = (c.minX + c.maxX) * 0.5, cy = (c.minY + c.maxY) * 0.5, cz = (c.minZ + c.maxZ) * 0.5;
    buckets.push({ first, count: c.count, cx, cy, cz, radius: Math.hypot(c.maxX - cx, c.maxY - cy, c.maxZ - cz) + 0.25 });
  }

  const finalCorners = cornerBuf.slice(0, vCur * 16);
  return {
    corners: finalCorners,
    indices: sortedIndices.buffer,
    coarseIndices: coarseBuf.buffer,
    buckets,
    bookCount,
    vertexCount: vCur,
    triangleCount: iCur / 3,
  };
}

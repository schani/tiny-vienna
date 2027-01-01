import { free } from '../render/free';
import type { RoadsDetail } from './streets';

/**
 * Lossless compact binary encoding of public/data/roads-detail.json for production builds (vite.config.ts).
 * Encodes surfaces, walls, zebras, and context as delta-coded zigzag varints (exact 0.01 m / 0.001 seed),
 * keeping small metadata fields as UTF-8 JSON, wrapped in raw deflate (magic "RDB1").
 */

const MAGIC = 0x31424452; // "RDB1"

function pushVarint(out: number[], v: number): void {
  let u = v >>> 0;
  while (u >= 0x80) {
    out.push((u & 0x7f) | 0x80);
    u >>>= 7;
  }
  out.push(u);
}

function pushZigzag(out: number[], n: number): void {
  pushVarint(out, ((n << 1) ^ (n >> 31)) >>> 0);
}

class Reader {
  pos = 0;
  constructor(private readonly b: Uint8Array) {}
  u8(): number { return this.b[this.pos++]; }
  uvar(): number {
    let v = 0, shift = 0;
    for (;;) {
      const byte = this.b[this.pos++];
      v |= (byte & 0x7f) << shift;
      if (byte < 0x80) return v >>> 0;
      shift += 7;
    }
  }
  svar(): number {
    const u = this.uvar();
    return (u >>> 1) ^ -(u & 1);
  }
}

/** Encodes RoadsDetail into an uncompressed binary payload (to be deflate-raw compressed by vite.config.ts). */
export function encodeRoadsPayload(r: RoadsDetail): Uint8Array {
  const types: string[] = [], typeId = new Map<string, number>();
  const mats: string[] = [], matId = new Map<string, number>();
  const ys: number[] = [], yId = new Map<number, number>();
  const idxOf = <T>(arr: T[], map: Map<T, number>, v: T): number => {
    let id = map.get(v);
    if (id === undefined) { id = arr.length; arr.push(v); map.set(v, id); }
    return id;
  };

  // 1. Surfaces: meta streams + delta-coded x/z coord streams (carrying last coord across nearby surfaces)
  const surfMeta: number[] = [], surfDx: number[] = [], surfDz: number[] = [];
  pushVarint(surfMeta, r.surfaces.length);
  let slx = 0, slz = 0;
  for (const s of r.surfaces) {
    surfMeta.push(idxOf(types, typeId, s[0]), idxOf(mats, matId, s[1]), idxOf(ys, yId, s[2]));
    pushZigzag(surfMeta, Math.round(s[3] * 1000));
    const nRings = s.length - 4;
    pushVarint(surfMeta, nRings);
    for (let k = 4; k < s.length; k++) {
      const ring = s[k] as number[];
      pushVarint(surfMeta, ring.length >> 1);
      for (let i = 0; i < ring.length; i += 2) {
        const x = Math.round(ring[i] * 100), z = Math.round(ring[i + 1] * 100);
        pushZigzag(surfDx, x - slx);
        pushZigzag(surfDz, z - slz);
        slx = x; slz = z;
      }
    }
  }

  // 2. Walls: 7 numbers per wall [x1, z1, x2, z2, y0, y1, flag]
  const wallYs: number[] = [], wallYId = new Map<number, number>();
  const nWalls = r.walls.length / 7;
  const wDx1: number[] = [], wDz1: number[] = [], wDx2: number[] = [], wDz2: number[] = [], wY0: number[] = [], wY1: number[] = [], wF: number[] = [];
  let lx = 0, lz = 0;
  for (let i = 0; i < r.walls.length; i += 7) {
    const x1 = Math.round(r.walls[i] * 100), z1 = Math.round(r.walls[i + 1] * 100);
    const x2 = Math.round(r.walls[i + 2] * 100), z2 = Math.round(r.walls[i + 3] * 100);
    pushZigzag(wDx1, x1 - lx);
    pushZigzag(wDz1, z1 - lz);
    pushZigzag(wDx2, x2 - x1);
    pushZigzag(wDz2, z2 - z1);
    wY0.push(idxOf(wallYs, wallYId, r.walls[i + 4]));
    wY1.push(idxOf(wallYs, wallYId, r.walls[i + 5]));
    pushZigzag(wF, Math.round(r.walls[i + 6]));
    lx = x2; lz = z2;
  }

  // 3. Zebras
  const zMeta: number[] = [], zDx: number[] = [], zDz: number[] = [];
  pushVarint(zMeta, r.zebras.length);
  let zx = 0, zz = 0;
  for (const ring of r.zebras) {
    pushVarint(zMeta, ring.length >> 1);
    for (let i = 0; i < ring.length; i += 2) {
      const x = Math.round(ring[i] * 100), z = Math.round(ring[i + 1] * 100);
      pushZigzag(zDx, x - zx);
      pushZigzag(zDz, z - zz);
      zx = x; zz = z;
    }
  }

  // 4. Context buildings (stored in its own section so workers can unpack only context when needed)
  const ctxColors: string[] = [], ctxColId = new Map<string, number>();
  const ctxBuf: number[] = [];
  const ctx = r.context ?? [];
  pushVarint(ctxBuf, ctx.length);
  for (const c of ctx) {
    pushZigzag(ctxBuf, Math.round((c[0] as number) * 100));
    pushVarint(ctxBuf, idxOf(ctxColors, ctxColId, c[1] as string));
    const nPts = (c.length - 2) >> 1;
    pushVarint(ctxBuf, nPts);
    let cx = 0, cz = 0;
    for (let i = 2; i < c.length; i += 2) {
      const x = Math.round((c[i] as number) * 100), z = Math.round((c[i + 1] as number) * 100);
      pushZigzag(ctxBuf, x - cx);
      pushZigzag(ctxBuf, z - cz);
      cx = x; cz = z;
    }
  }

  const rest = { ...r, surfaces: [], walls: [], zebras: [], context: undefined };
  const head = new TextEncoder().encode(JSON.stringify({ rest, types, mats, ys, wallYs, nWalls, ctxColors }));
  const sections = [
    head,
    new Uint8Array(ctxBuf),
    new Uint8Array(surfMeta), new Uint8Array(surfDx), new Uint8Array(surfDz),
    new Uint8Array(wDx1), new Uint8Array(wDz1), new Uint8Array(wDx2), new Uint8Array(wDz2), new Uint8Array(wY0), new Uint8Array(wY1), new Uint8Array(wF),
    new Uint8Array(zMeta), new Uint8Array(zDx), new Uint8Array(zDz),
  ];
  const headerBytes = 4 + sections.length * 4;
  let total = headerBytes;
  for (const s of sections) total += s.length;
  const out = new Uint8Array(total);
  const dv = new DataView(out.buffer);
  dv.setUint32(0, MAGIC, true);
  let at = headerBytes;
  sections.forEach((s, i) => {
    dv.setUint32(4 + i * 4, s.length, true);
    out.set(s, at);
    at += s.length;
  });
  return out;
}

async function inflateRoads(buf: ArrayBuffer): Promise<Uint8Array> {
  const b = new Uint8Array(buf);
  if (b.length >= 4 && new DataView(buf).getUint32(0, true) === MAGIC) return b;
  const source = new Blob([buf]);
  free(b);
  const raw = await new Response(source.stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer();
  return new Uint8Array(raw);
}

function decodeContext(sec: Uint8Array, ctxColors: string[]): Array<Array<number | string>> {
  const rd = new Reader(sec);
  const n = rd.uvar();
  const out: Array<Array<number | string>> = new Array(n);
  for (let i = 0; i < n; i++) {
    const h = rd.svar() / 100;
    const col = ctxColors[rd.uvar()];
    const pts = rd.uvar();
    const rec: Array<number | string> = new Array(2 + pts * 2);
    rec[0] = h;
    rec[1] = col;
    let cx = 0, cz = 0;
    for (let k = 0; k < pts; k++) {
      cx += rd.svar();
      cz += rd.svar();
      rec[2 + k * 2] = cx / 100;
      rec[3 + k * 2] = cz / 100;
    }
    out[i] = rec;
  }
  return out;
}

export function decodeRoadsPayload(bytes: Uint8Array): RoadsDetail {
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (dv.getUint32(0, true) !== MAGIC) throw new Error('bad roads binary');
  const nSec = 15;
  const sec: Uint8Array[] = [];
  let at = 4 + nSec * 4;
  for (let i = 0; i < nSec; i++) {
    const len = dv.getUint32(4 + i * 4, true);
    sec.push(bytes.subarray(at, at + len));
    at += len;
  }
  const { rest, types, mats, ys, wallYs, nWalls, ctxColors } = JSON.parse(new TextDecoder().decode(sec[0])) as {
    rest: RoadsDetail; types: string[]; mats: string[]; ys: number[]; wallYs: number[]; nWalls: number; ctxColors: string[];
  };

  // Context
  const context = decodeContext(sec[1], ctxColors);

  // Surfaces
  const rMeta = new Reader(sec[2]), rDx = new Reader(sec[3]), rDz = new Reader(sec[4]);
  const nSurf = rMeta.uvar();
  const surfaces: RoadsDetail['surfaces'] = new Array(nSurf);
  let slx = 0, slz = 0;
  for (let i = 0; i < nSurf; i++) {
    const t = types[rMeta.u8()], m = mats[rMeta.u8()], y = ys[rMeta.u8()], seed = rMeta.svar() / 1000;
    const nRings = rMeta.uvar();
    const entry = new Array(4 + nRings) as RoadsDetail['surfaces'][number];
    entry[0] = t; entry[1] = m; entry[2] = y; entry[3] = seed;
    for (let k = 0; k < nRings; k++) {
      const nPts = rMeta.uvar();
      const ring = new Array<number>(nPts * 2);
      for (let p = 0; p < nPts; p++) {
        slx += rDx.svar();
        slz += rDz.svar();
        ring[p * 2] = slx / 100;
        ring[p * 2 + 1] = slz / 100;
      }
      entry[4 + k] = ring;
    }
    surfaces[i] = entry;
  }

  // Walls
  const rw0 = new Reader(sec[5]), rw1 = new Reader(sec[6]), rw2 = new Reader(sec[7]), rw3 = new Reader(sec[8]);
  const wy0 = sec[9], wy1 = sec[10], rwF = new Reader(sec[11]);
  const walls = new Array<number>(nWalls * 7);
  let lx = 0, lz = 0;
  for (let i = 0; i < nWalls; i++) {
    const x1 = lx + rw0.svar(), z1 = lz + rw1.svar();
    const x2 = x1 + rw2.svar(), z2 = z1 + rw3.svar();
    const o = i * 7;
    walls[o] = x1 / 100; walls[o + 1] = z1 / 100;
    walls[o + 2] = x2 / 100; walls[o + 3] = z2 / 100;
    walls[o + 4] = wallYs[wy0[i]]; walls[o + 5] = wallYs[wy1[i]];
    walls[o + 6] = rwF.svar();
    lx = x2; lz = z2;
  }

  // Zebras
  const rzMeta = new Reader(sec[12]), rzDx = new Reader(sec[13]), rzDz = new Reader(sec[14]);
  const nZeb = rzMeta.uvar();
  const zebras: number[][] = new Array(nZeb);
  let zx = 0, zz = 0;
  for (let i = 0; i < nZeb; i++) {
    const nPts = rzMeta.uvar();
    const ring = new Array<number>(nPts * 2);
    for (let p = 0; p < nPts; p++) {
      zx += rzDx.svar();
      zz += rzDz.svar();
      ring[p * 2] = zx / 100;
      ring[p * 2 + 1] = zz / 100;
    }
    zebras[i] = ring;
  }

  rest.surfaces = surfaces;
  rest.walls = walls;
  rest.zebras = zebras;
  if (context.length) rest.context = context;
  else delete rest.context;
  return rest;
}

/** Reads either roads-detail.bin (production) or roads-detail.json (dev). */
export async function readRoads(file: Blob | null): Promise<RoadsDetail | null> {
  if (!file) return null;
  const head = new Uint8Array(await file.slice(0, 1).arrayBuffer());
  if (head[0] === 0x7b) return JSON.parse(await file.text()) as RoadsDetail;
  const bytes = await inflateRoads(await file.arrayBuffer());
  const roads = decodeRoadsPayload(bytes);
  free(bytes);
  return roads;
}

/** Reads only `context` from roads-detail.bin/.json for worker startup without allocating surfaces or walls. */
export async function readRoadsContext(file: Blob | null): Promise<RoadsDetail['context']> {
  if (!file) return undefined;
  const head = new Uint8Array(await file.slice(0, 1).arrayBuffer());
  if (head[0] === 0x7b) return (JSON.parse(await file.text()) as RoadsDetail).context;
  const bytes = await inflateRoads(await file.arrayBuffer());
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (dv.getUint32(0, true) !== MAGIC) throw new Error('bad roads binary');
  const len0 = dv.getUint32(4, true), len1 = dv.getUint32(8, true);
  const start = 4 + 15 * 4;
  const { ctxColors } = JSON.parse(new TextDecoder().decode(bytes.subarray(start, start + len0))) as { ctxColors: string[] };
  const context = decodeContext(bytes.subarray(start + len0, start + len0 + len1), ctxColors);
  free(bytes);
  return context;
}

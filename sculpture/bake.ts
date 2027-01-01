/**
 * Bakes sculpture/works/*.ts into public/data/statues.{json,bin}.
 *   node sculpture/bake.ts            all works
 *   node sculpture/bake.ts mozart …   only these, into .statue-cache (for the lab)
 * Each work is cached by a hash of its own file, what that imports, and the kit.
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { MeshoptEncoder } from 'meshoptimizer/encoder';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { matchFar } from './colour.mjs';
import { Sculpt, type MeshData } from './lib/sculpt.ts';
import { appendScan } from './scans/read.ts';
import type { Work } from './lib/work.ts';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const cacheDir = join(root, '.statue-cache');
const LODS = [1, 2.6];

/** Files outside lib/ that a work imports, and those imported by them. */
function helpersOf(file: string, found = new Set<string>()): string[] {
  for (const [, path] of readFileSync(file, 'utf8').matchAll(/from '(\.[^']*\.ts)'/g)) {
    const f = join(dirname(file), path);
    if (dirname(f) === join(here, 'lib') || found.has(f)) continue;
    found.add(f);
    helpersOf(f, found);
  }
  return [...found].sort();
}

async function loadWorks(): Promise<Array<{ work: Work; key: string; file: string }>> {
  const read = (d: string) => readdirSync(join(here, d)).filter((f) => f.endsWith('.ts')).sort();
  const kit = createHash('sha1');
  for (const f of read('lib')) if (f !== 'work.ts') kit.update(readFileSync(join(here, 'lib', f)));
  const kitHash = kit.digest('hex');
  const out = [];
  for (const f of read('works')) {
    const file = join(here, 'works', f);
    const own = createHash('sha1').update(kitHash).update(readFileSync(file)).digest('hex').slice(0, 12);
    // what it takes from other works and from the folder above counts as well
    const helpers = helpersOf(file);
    const key = helpers.length ? helpers.reduce((h, f) => h.update(readFileSync(f)), createHash('sha1').update(own)).digest('hex').slice(0, 12) : own;
    const mod = (await import(file)) as { default: Work[] };
    for (const work of mod.default) {
      const scans = [work.id + '-cast.gz', work.id + '.gz'].map(name => join(here, 'scans', name)).filter(file => existsSync(file));
      let hash = key;
      if (scans.length) {
        const h = createHash('sha1').update(key).update(readFileSync(join(here, 'scans/read.ts')));
        for (const scan of scans) h.update(readFileSync(scan));
        hash = h.digest('hex').slice(0, 12);
      }
      out.push({ work, key: hash, file });
    }
  }
  return out;
}

/** Layout per LOD: int16 xyz+pad, int8 nrm+pad, uint8 rgb+pad, then uint16/uint32 indices (4-byte aligned). */
function encode(meshes: MeshData[], granite?: Sculpt['granite'], reliefStart?: number[]) {
  const chunks: Buffer[] = [];
  let off = 0;
  const lods = meshes.map((m, level) => {
    const n = m.pos.length / 3;
    const lo = [Infinity, Infinity, Infinity];
    const hi = [-Infinity, -Infinity, -Infinity];
    m.pos.forEach((v, i) => {
      lo[i % 3] = Math.min(lo[i % 3], v);
      hi[i % 3] = Math.max(hi[i % 3], v);
    });
    const c = lo.map((v, i) => (v + hi[i]) / 2);
    const s = Math.max(...lo.map((v, i) => (hi[i] - v) / 2)) / 32767;
    const pos = new Int16Array(n * 4);
    const nrm = new Int8Array(n * 4);
    const col = new Uint8Array(n * 4).fill(255);
    for (let i = 0; i < n; i++)
      for (let k = 0; k < 3; k++) {
        pos[i * 4 + k] = Math.round((m.pos[i * 3 + k] - c[k]) / s);
        nrm[i * 4 + k] = Math.round(m.nrm[i * 3 + k] * 127);
        col[i * 4 + k] = m.col[i * 3 + k];
      }
    if (granite) for (let i = 0; i < n; i++) {
      const y = m.pos[i * 3 + 1];
      if (y >= granite[0] && y <= granite[1]) col[i * 4 + 3] = granite[2] ? 64 : 128;
    }
    if (reliefStart) for (let i = reliefStart[level]; i < n; i++) col[i * 4 + 3] = 32;
    const wide = n > 65535;
    const idx = wide ? new Uint32Array(m.idx) : new Uint16Array(m.idx.length + (m.idx.length & 1));
    if (!wide) idx.set(m.idx);
    const start = off;
    for (const a of [pos, nrm, col, idx]) {
      const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength);
      chunks.push(b);
      off += b.length;
    }
    return { off: start, n, i: m.idx.length, wide, c: c.map((v) => +v.toFixed(4)), s, lo: lo.map((v) => +v.toFixed(2)), hi: hi.map((v) => +v.toFixed(2)) };
  });
  return { bin: Buffer.concat(chunks), lods };
}

type Lod = { off: number; n: number; i: number; wide: boolean; c: number[]; s: number };

/** finest step of the corners as shipped, in metres */
const STEP = [0.0005, 0.002];

/** Marks the faces of raised letters: runs of corners with one colour and direction, again and again along a line. */
function letters(pos: Int16Array, nor: Int8Array, rgb: Uint8Array, scale: number): Array<[number, number]> {
  const lines = new Map<string, Array<[number, number]>>();
  const same = (a: number, b: number) => rgb[a] === rgb[b] && rgb[a + 1] === rgb[b + 1] && rgb[a + 2] === rgb[b + 2] && nor[a] === nor[b] && nor[a + 1] === nor[b + 1] && nor[a + 2] === nor[b + 2];
  for (let i = 0, j = 0; i < pos.length; i = j) {
    let wide = 0;
    for (j = i + 4; j < pos.length && same(i, j); j += 4) wide = Math.max(wide, Math.abs(pos[j] - pos[i]), Math.abs(pos[j + 1] - pos[i + 1]), Math.abs(pos[j + 2] - pos[i + 2]));
    if (j - i < 24 || wide * scale > 0.6) continue;
    const key = [rgb[i], rgb[i + 1], rgb[i + 2], nor[i], nor[i + 1], nor[i + 2]].join();
    lines.set(key, [...(lines.get(key) ?? []), [i, j]]);
  }
  return [...lines.values()].filter((l) => l.length > 3).flat();
}

/** A shape as it is shipped: the four parts in the code of meshoptimizer one after the other, their lengths in `len`. Corners in the order of the
 *  triangles; the fourth byte of the colours is 0 on raised letters and 64/128 on polished porphyry/granite. */
function pack(bin: Buffer, l: Lod, step: number): { bin: Buffer; lod: Lod & { len: number[] } } {
  if (!l.n || !l.i) return { bin: Buffer.alloc(0), lod: { ...l, n: 0, i: 0, wide: false, len: [0, 0, 0, 0] } };
  const buf = bin.buffer.slice(bin.byteOffset + l.off, bin.byteOffset + bin.length) as ArrayBuffer;
  const pos = new Int16Array(buf, 0, l.n * 4), nrm = new Int8Array(buf, l.n * 8, l.n * 4), col = new Uint8Array(buf, l.n * 12, l.n * 4);
  // Repeated small faces on a carved panel can also look like letters.
  for (const [a, b] of letters(pos, nrm, col, l.s)) {
    for (let i = a; i < b; i += 4) if (col[i + 3] !== 32) col[i + 3] = 0;
  }
  const s = Math.max(l.s, step);
  for (let i = 0; i < pos.length; i++) pos[i] = Math.round((pos[i] * l.s) / s);
  const idx = Uint32Array.from(l.wide ? new Uint32Array(buf, l.n * 16, l.i) : new Uint16Array(buf, l.n * 16, l.i));
  const [to, n] = MeshoptEncoder.reorderMesh(idx, true, true);
  const sorted = (a: Int16Array | Int8Array | Uint8Array): Uint8Array => {
    const from = new Uint8Array(a.buffer, a.byteOffset, a.byteLength), size = from.length / l.n, out = new Uint8Array(n * size);
    for (let v = 0; v < l.n; v++) if (to[v] !== 0xffffffff) out.set(from.subarray(v * size, (v + 1) * size), to[v] * size);
    return MeshoptEncoder.encodeVertexBuffer(out, n, size);
  };
  const parts = [sorted(pos), sorted(nrm), sorted(col), MeshoptEncoder.encodeIndexBuffer(new Uint8Array(idx.buffer), idx.length, 4)];
  return { bin: Buffer.concat(parts), lod: { ...l, off: 0, n, s, wide: n > 65535, len: parts.map((x) => x.length) } };
}

/** Far mesh as shipped: specks under 0.25 m dropped, corners closer than `cell` merged when they face the same way.
 *  A screen pixel covers 0.4 m where far meshes are drawn. */
function thin(bin: Buffer, l: Lod, cell: number): { bin: Buffer; lod: Lod } {
  const buf = bin.buffer.slice(bin.byteOffset + l.off, bin.byteOffset + bin.length) as ArrayBuffer;
  const pos = new Int16Array(buf, 0, l.n * 4), nrm = new Int8Array(buf, l.n * 8, l.n * 4), col = new Uint8Array(buf, l.n * 12, l.n * 4);
  const idx = l.wide ? new Uint32Array(buf, l.n * 16, l.i) : new Uint16Array(buf, l.n * 16, l.i);
  // connected parts, joined at equal positions
  const up = new Int32Array(l.n);
  const root = (v: number): number => { while (up[v] !== v) v = up[v] = up[up[v]]; return v; };
  const at = new Map<string, number>();
  for (let v = 0; v < l.n; v++) {
    const k = `${pos[v * 4]},${pos[v * 4 + 1]},${pos[v * 4 + 2]}`;
    up[v] = at.get(k) ?? v;
    if (up[v] === v) at.set(k, v);
  }
  for (let t = 0; t < l.i; t += 3) for (const q of [1, 2]) up[root(idx[t + q])] = root(idx[t]);
  const box = new Map<number, number[]>();
  for (let v = 0; v < l.n; v++) {
    const r = root(v);
    const b = box.get(r) ?? [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
    for (let a = 0; a < 3; a++) { b[a] = Math.min(b[a], pos[v * 4 + a]); b[a + 3] = Math.max(b[a + 3], pos[v * 4 + a]); }
    box.set(r, b);
  }
  const speck = (v: number) => { const b = box.get(root(v))!; return Math.hypot(b[3] - b[0], b[4] - b[1], b[5] - b[2]) * l.s < 0.25; };
  const g = cell / l.s;
  const slot = new Map<string, number>();
  const sum: number[][] = [];
  const to = new Int32Array(l.n);
  for (let v = 0; v < l.n; v++) {
    const k = [0, 1, 2].map((a) => `${Math.floor(pos[v * 4 + a] / g)},${Math.round(nrm[v * 4 + a] / 90)}`).join();
    let i = slot.get(k);
    if (i === undefined) { slot.set(k, (i = sum.length)); sum.push(new Array(10).fill(0)); }
    to[v] = i;
    for (let a = 0; a < 3; a++) { sum[i][a] += pos[v * 4 + a]; sum[i][a + 3] += nrm[v * 4 + a]; sum[i][a + 6] += col[v * 4 + a]; }
    sum[i][9]++;
  }
  const at3 = (i: number) => [0, 1, 2].map((a) => Math.floor(sum[i][a] / sum[i][9] / g)).join();
  const used = new Map<number, number>();
  const out: number[] = [];
  const seen = new Set<string>();
  for (let t = 0; t < l.i; t += 3) {
    if (speck(idx[t])) continue;
    const c = [to[idx[t]], to[idx[t + 1]], to[idx[t + 2]]];
    const cells = c.map(at3);
    if (cells[0] === cells[1] || cells[1] === cells[2] || cells[0] === cells[2]) continue;
    const k = [...c].sort((a, b) => a - b).join();
    if (seen.has(k)) continue;
    seen.add(k);
    for (const v of c) { if (!used.has(v)) used.set(v, used.size); out.push(used.get(v)!); }
  }
  const n = used.size;
  const P = new Int16Array(n * 4), N = new Int8Array(n * 4), C = new Uint8Array(n * 4).fill(255);
  for (const [from, i] of used) {
    const q = sum[from];
    const len = Math.hypot(q[3], q[4], q[5]) || 1;
    for (let a = 0; a < 3; a++) { P[i * 4 + a] = Math.round(q[a] / q[9]); N[i * 4 + a] = Math.round((q[a + 3] / len) * 127); C[i * 4 + a] = Math.round(q[a + 6] / q[9]); }
  }
  const wide = n > 65535;
  const I = wide ? new Uint32Array(out) : new Uint16Array(out.length + (out.length & 1));
  if (!wide) I.set(out);
  return { bin: Buffer.concat([P, N, C, I].map((a) => Buffer.from(a.buffer))), lod: { ...l, off: 0, n, i: out.length, wide } };
}

/** Tour order: a short walk past all works, starting at the Pestsäule. */
function walk<T extends { id: string; x: number; z: number }>(works: T[]): T[] {
  const d = (a: T, b: T) => Math.hypot(a.x - b.x, a.z - b.z);
  const left = works.filter((w) => w.id !== 'pestsaeule');
  const path = works.filter((w) => w.id === 'pestsaeule');
  while (left.length) {
    const here = path[path.length - 1];
    const k = here ? left.reduce((b, w, i) => (d(here, w) < d(here, left[b]) ? i : b), 0) : 0;
    path.push(...left.splice(k, 1));
  }
  for (let better = true; better; ) {
    better = false;
    for (let i = 1; i < path.length - 1; i++)
      for (let j = i + 1; j < path.length; j++) {
        const next = path[j + 1];
        if (d(path[i - 1], path[j]) + (next ? d(path[i], next) : 0) < d(path[i - 1], path[i]) + (next ? d(path[j], next) : 0) - 1e-6) {
          path.splice(i, j - i + 1, ...path.slice(i, j + 1).reverse());
          better = true;
        }
      }
  }
  return path;
}

if (!isMainThread) {
  const all = await loadWorks();
  for (const id of workerData.ids as string[]) {
    const { work, key } = all.find((w) => w.work.id === id)!;
    try {
      const t = performance.now();
      const s = new Sculpt();
      work.build(s);
      const steps = LODS.map((l) => s.bake(l));
      const scan = join(here, 'scans', id + '.gz');
      // Casts use ordinary stone shading even when the same work also
      // has mapped reliefs. Only the latter get the panel marker.
      const cast = join(here, 'scans', id + '-cast.gz');
      if (existsSync(cast)) appendScan(cast, steps);
      const reliefStart = s.reliefScan ? steps.map((m) => m.pos.length / 3) : undefined;
      if (existsSync(scan)) appendScan(scan, steps);
      const { bin, lods } = encode(steps, s.granite, reliefStart);
      writeFileSync(join(cacheDir, `${id}.bin`), bin);
      writeFileSync(join(cacheDir, `${id}.json`), JSON.stringify({ key, lods }));
      parentPort!.postMessage({ id, ok: true, tris: lods[0].i / 3, size: lods[0].hi.map((h, i) => +(h - lods[0].lo[i]).toFixed(1)), ms: Math.round(performance.now() - t) });
    } catch (e) {
      parentPort!.postMessage({ id, ok: false, err: String((e as Error).stack ?? e) });
    }
  }
} else {
  mkdirSync(cacheDir, { recursive: true });
  const only = process.argv.slice(2);
  const all = await loadWorks();
  const ids = all.map((w) => w.work.id);
  const dup = ids.filter((v, i) => ids.indexOf(v) !== i);
  if (dup.length) throw new Error(`Duplicate work ids: ${dup}`);
  const unknown = only.filter((i) => !ids.includes(i));
  if (unknown.length) throw new Error(`Unknown ids: ${unknown}. Known: ${ids.join(', ')}`);
  const cached = (id: string) => {
    const f = join(cacheDir, `${id}.json`);
    return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : null;
  };
  const todo = all.filter((w) => (!only.length || only.includes(w.work.id)) && cached(w.work.id)?.key !== w.key).map((w) => w.work.id);
  const n = Math.min(todo.length, Math.max(1, Math.floor(availableParallelism() / 2)));
  let failed = 0;
  await Promise.all(
    Array.from({ length: n }, (_, k) => {
      const mine = todo.filter((_, i) => i % n === k);
      return new Promise<void>((res, rej) => {
        const w = new Worker(fileURLToPath(import.meta.url), { workerData: { ids: mine } });
        w.on('message', (m) => {
          if (!m.ok) failed++;
          console.log(m.ok ? `${m.id}: ${m.tris} tris, ${m.size.join(' x ')} m, ${m.ms} ms` : `${m.id} FAILED\n${m.err}`);
        });
        w.on('error', rej);
        w.on('exit', () => res());
      });
    })
  );
  if (failed) process.exit(1);

  if (!only.length) {
    const photos = join(root, 'public/photos/statues/credits.json');
    const credits = existsSync(photos) ? JSON.parse(readFileSync(photos, 'utf8')) : {};
    // far meshes share one file loaded at startup; each near mesh is its own file, fetched when the camera comes close
    const nearDir = join(root, 'public/data/statues');
    rmSync(nearDir, { recursive: true, force: true });
    mkdirSync(nearDir);
    const bins: Buffer[] = [];
    await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready]);
    let off = 0;
    let nearBytes = 0;
    const shown = all.map((w) => w.work).filter((w) => !w.hidden);
    const list = [...walk(shown.filter((w) => !w.fixed)), ...shown.filter((w) => w.fixed)].map((work) => {
      const { build: _b, preserveFar, ...meta } = work;
      const [near, far] = cached(work.id).lods as Lod[];
      const bin = readFileSync(join(cacheDir, `${work.id}.bin`));
      const fine = pack(bin, near, STEP[0]);
      writeFileSync(join(nearDir, `${work.id}.bin`), fine.bin);
      nearBytes += fine.bin.length;
      const thinned = preserveFar ? { bin, lod: far } : thin(bin, far, 0.09);
      const small = pack(thinned.bin, thinned.lod, STEP[1]);
      matchFar(fine, small, MeshoptEncoder);
      bins.push(small.bin);
      off += small.bin.length;
      return { ...meta, credit: credits[work.photo] ?? null, lods: [fine.lod, { ...small.lod, off: off - small.bin.length }] };
    });
    writeFileSync(join(root, 'public/data/statues.bin'), Buffer.concat(bins));
    writeFileSync(join(root, 'public/data/statues.json'), JSON.stringify(list));
    console.log(`Packed ${list.length} works: far ${(off / 1e6).toFixed(1)} MB, near ${(nearBytes / 1e6).toFixed(1)} MB in ${list.length} files`);
  }
}

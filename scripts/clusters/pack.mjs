/**
 * Packs what cluster.cpp has written about as small as it gets (src/render/pages.ts says how), without losing anything: every page is
 * unpacked again and must be the same bit for bit before the old files go. The bakes call this by themselves.
 *
 *   node scripts/clusters/pack.mjs public/data/dom [more folders or .twg files] [jobs=4]
 *   node scripts/clusters/pack.mjs check <folder with the unpacked shapes> <folder with the packed ones>   compares them all
 *
 * 'TWG1' becomes 'TWG2': the same head, but `at` and `bytes` of its pages speak of name.0.pages, name.1.pages and so on, where pages
 * stand one after the other without gaps. What is packed already is left alone.
 */
import { closeSync, existsSync, openSync, readFileSync, readSync, readdirSync, renameSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { Reader, Writer, code, page } from '../../src/render/pages.ts';

const PART = 12 << 20, reader = new Reader();
const mark = (u) => String.fromCharCode(...new Uint8Array(u.buffer, 0, 4));
const words = (file) => { const b = readFileSync(file); return new Uint32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };

/** all pages of a shape as they were before packing, whichever way they are stored */
export function* unpacked(file) {
  const u = words(file), step = new Float32Array(u.buffer)[2], old = mark(u) === 'TWG1', o = 12 + u[3] * 6, open = new Map();
  for (let p = 0; p < u[4]; p++) {
    const [part, at, bytes, corners, indices, clusters, , groups] = u.subarray(o + p * 8, o + p * 8 + 8), to = page(corners, indices, clusters, groups);
    if (!open.has(part)) open.set(part, openSync(file.replace(/twg$/, `${part}.${old ? 'bin' : 'pages'}`), 'r'));
    const b = new Uint8Array(bytes);
    if (readSync(open.get(part), b, 0, bytes, at) !== bytes) throw new Error(`${file} ends too soon`);
    if (old) {
      const [nv, ni] = new Uint32Array(b.buffer, 0, 2), pad = (n) => (n + 3) & ~3, c = 8 + pad(nv) + pad(ni), table = new Int32Array(b.buffer, c, clusters * 7), balls = new Int32Array(to.spheres.buffer);
      MeshoptDecoder.decodeVertexBuffer(to.corners, corners, 20, b.subarray(8, 8 + nv));
      MeshoptDecoder.decodeIndexBuffer(new Uint8Array(to.index.buffer), indices, 4, b.subarray(8 + pad(nv), 8 + pad(nv) + ni));
      for (let i = 0; i < clusters; i++) { balls.set(table.subarray(i * 7, i * 7 + 4), i * 4); to.parts.set(table.subarray(i * 7 + 4, i * 7 + 7), i * 3); }
      to.starts.set(new Uint32Array(b.buffer, c + clusters * 28, groups));
      to.starts[groups] = clusters;
    } else code(reader.open(b), to, step);
    yield to;
  }
  for (const f of open.values()) closeSync(f);
}
const same = (a, b) => Object.keys(a).every((k) => a[k].byteLength === b[k].byteLength && !Buffer.compare(Buffer.from(a[k].buffer), Buffer.from(b[k].buffer)));

export async function pack(file) {
  await MeshoptDecoder.ready;
  const u = words(file), step = new Float32Array(u.buffer)[2], o = 12 + u[3] * 6;
  if (mark(u) === 'TWG2') return null;
  if (mark(u) !== 'TWG1') throw new Error(`${file} is not a clustered shape`);
  const parts = [[]], olds = new Set();
  let p = 0, at = 0, before = 0, after = 0;
  for (const was of unpacked(file)) {
    const w = new Writer(), q = o + p++ * 8;
    code(w, structuredClone(was), step);
    const b = w.close(), back = page(u[q + 3], u[q + 4], u[q + 5], u[q + 7]);
    code(reader.open(b), back, step);
    if (!same(was, back)) throw new Error(`${file}, page ${p - 1}: does not come back as it was`);
    if (at > PART) { parts.push([]); at = 0; }
    olds.add(u[q]);
    before += u[q + 2];
    u[q] = parts.length - 1; u[q + 1] = at; u[q + 2] = b.length;
    parts[parts.length - 1].push(b);
    at += b.length;
    after += b.length;
  }
  new Uint8Array(u.buffer).set(Buffer.from('TWG2'));
  const base = file.replace(/twg$/, '');
  parts.forEach((b, i) => writeFileSync(`${base}${i}.pages`, Buffer.concat(b)));
  for (let i = parts.length; existsSync(`${base}${i}.pages`); i++) unlinkSync(`${base}${i}.pages`);
  writeFileSync(`${file}.new`, new Uint8Array(u.buffer));
  renameSync(`${file}.new`, file);
  for (const i of olds) unlinkSync(`${base}${i}.bin`);
  return { file, pages: p, before, after };
}

/** whether two folders hold the same shapes, bit for bit once unpacked */
async function compare(file, other) {
  await MeshoptDecoder.ready;
  const a = words(file), b = words(other), o = 12 + a[3] * 6;
  if (a.length !== b.length || a.some((x, i) => i && x !== b[i] && !(i >= o && i < o + a[4] * 8 && (i - o) % 8 < 3))) throw new Error(`${file}: the heads differ`);
  const it = unpacked(other);
  let pages = 0;
  for (const was of unpacked(file)) if (!same(was, it.next().value)) throw new Error(`${file}, page ${pages} differs`); else pages++;
  return { file, pages, before: 0, after: 0 };
}

if (!isMainThread) parentPort.on('message', async ([file, other]) => { try { parentPort.postMessage({ done: other ? await compare(file, other) : await pack(file) }); } catch (e) { parentPort.postMessage({ error: String(e?.stack ?? e) }); } });
else if (process.argv[1] === import.meta.filename) {
  const args = process.argv.slice(2).filter((a) => !a.startsWith('jobs=')), jobs = Number(process.argv.find((a) => a.startsWith('jobs='))?.slice(5) ?? 4);
  const shapes = (d) => (d.endsWith('.twg') ? [d] : readdirSync(d).filter((f) => f.endsWith('.twg')).map((f) => join(d, f)));
  const work = args[0] === 'check' ? shapes(args[1]).map((f) => [f, join(args[2], f.slice(args[1].length))]) : args.flatMap(shapes).map((f) => [f]);
  // the largest first, so that they do not come last and alone
  work.sort((a, b) => statSync(b[0]).size - statSync(a[0]).size);
  let pages = 0, before = 0, after = 0, files = 0, failed = 0;
  await Promise.all(Array.from({ length: Math.min(jobs, work.length) }, async () => {
    const w = new Worker(new URL(import.meta.url));
    for (let job; (job = work.shift()); ) {
      const { done, error } = await new Promise((f) => { w.once('message', f); w.postMessage(job); });
      if (error) { failed++; console.error(error); } else if (done) { files++; pages += done.pages; before += done.before; after += done.after; }
    }
    await w.terminate();
  }));
  console.log(args[0] === 'check' ? `${files} shapes with ${pages} pages: ${failed ? `${failed} differ` : 'the same bit for bit'}` : `${files} shapes with ${pages} pages: ${(before / 1e6).toFixed(1)} MB became ${(after / 1e6).toFixed(1)}${failed ? `, ${failed} failed` : ''}`);
  process.exitCode = failed || (args[0] === 'check' && !files) ? 1 : 0;
}

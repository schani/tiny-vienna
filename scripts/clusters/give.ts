import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import type { InKit } from '../../src/geometry/dom/insideKit';

/** Hands triangles from a kit to the cluster tool, cluster.cpp, and what comes out to pack.mjs. */
export type Parts = ReturnType<InKit['layers']>[number]['parts'];

/** corners that are the same become one */
export function clusters(out: string, name: string, parts: Parts, stuffs: readonly string[], keep = 0.0005) {
  let most = 0;
  for (const p of parts) most += p.pos.length / 3;
  const corner = new DataView(new ArrayBuffer(most * 28)), index = new Uint32Array(most);
  const size = 1 << Math.ceil(Math.log2(most * 1.5 + 2)), head = new Int32Array(size).fill(-1), next = new Int32Array(most);
  const words = new Int32Array(corner.buffer);
  let n = 0, m = 0;
  const f = new Float32Array(7), w = new Int32Array(f.buffer), b = new Uint8Array(f.buffer);
  for (const p of parts) {
    const stuff = stuffs.indexOf(p.finish);
    if (stuff < 0) throw new Error(`no such stuff: ${p.finish}`);
    for (let t = 0; t < p.pos.length; t += 9) {
      const three: number[] = [];
      for (let c = 0; c < 3; c++) {
        const o = t + c * 3;
        for (let a = 0; a < 3; a++) { f[a] = Math.round(p.pos[o + a] * 8192) / 8192; f[3 + a] = Math.round(p.nor[o + a] * 1000) / 1000 + 0; }
        if (!f.subarray(0, 6).every(Number.isFinite)) throw new Error('a corner that is nowhere; node scripts/check_dom.mjs all says whose');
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
      if (three[0] !== three[1] && three[1] !== three[2] && three[0] !== three[2]) for (const e of three) index[m++] = e;
    }
  }
  const temp = mkdtempSync(join(tmpdir(), 'dom-raw-'));
  const raw = join(temp, `${name}.raw`);
  writeFileSync(raw, new Uint8Array(new Uint32Array([n, m]).buffer));
  writeFileSync(raw, new Uint8Array(corner.buffer, 0, n * 28), { flag: 'a' });
  writeFileSync(raw, new Uint8Array(index.buffer, 0, m * 4), { flag: 'a' });
  const { status } = spawnSync(process.env.CLUSTER ?? 'cluster', ['raw', raw, join(out, `${name}.twg`), `keep=${keep}`], { stdio: 'inherit' });
  if (!process.env.KEEP) rmSync(temp, { recursive: true });
  if (status !== 0) throw new Error(`cluster did not finish: ${name}`);
  if (spawnSync(process.execPath, [resolve(process.env.ROOT ?? '.', 'scripts/clusters/pack.mjs'), join(out, `${name}.twg`)], { stdio: 'inherit' }).status !== 0) throw new Error(`could not be packed: ${name}`);
}

import { closeSync, openSync, readFileSync, readSync } from 'node:fs';
import { MARK, Reader, code, page } from '../src/render/pages.ts';

/** Reads the clustered shapes of scripts/clusters/cluster.cpp, packed by pack.mjs beside it, for scripts: triangles that stray from the full shape by at most `error`. */
export interface Triangles { pos: Float32Array; /** as -1…1 */ nor: Float32Array; /** 0…255, stuff in the fourth */ col: Uint8Array; index: Uint32Array; lo: number[]; hi: number[] }
export async function triangles(file: string, error: number): Promise<Triangles> {
  const b = readFileSync(file), head = b.buffer.slice(b.byteOffset, b.byteOffset + b.length);
  const f = new Float32Array(head), u = new Uint32Array(head), step = f[2], [ng, np] = [u[3], u[4]], reader = new Reader();
  if (u[0] !== MARK) throw new Error(`${file} is not packed; node scripts/clusters/pack.mjs ${file}`);
  const strays = (g: number) => (g < 0 ? 0 : f[12 + g * 6 + 4]);
  const pos: number[] = [], nor: number[] = [], col: number[] = [], index: number[] = [];
  const parts = new Map<number, number>();
  for (let p = 0; p < np; p++) {
    const [part, at, bytes, corners, indices, clusters, first, groups] = u.subarray(12 + ng * 6 + p * 8);
    let any = false;
    for (let g = first; g < first + groups; g++) any ||= strays(g) > error;
    if (!any) continue;
    if (!parts.has(part)) parts.set(part, openSync(file.replace(/twg$/, `${part}.pages`), 'r'));
    const raw = new Uint8Array(bytes), to = page(corners, indices, clusters, groups);
    readSync(parts.get(part)!, raw, 0, bytes, at);
    code(reader.open(raw), to, step);
    const { corners: v, index: ix, parts: info, starts } = to, w = new Int32Array(v.buffer);
    const at0 = pos.length / 3, used = new Int32Array(corners).fill(-1);
    let n = 0;
    for (let g = 0; g < groups; g++) {
      if (strays(first + g) <= error) continue;
      for (let i = starts[g]; i < starts[g + 1]; i++) {
        const [finer, from, count] = info.subarray(i * 3, i * 3 + 3);
        if (strays(finer) > error) continue;
        for (let e = from; e < from + count; e++) {
          const q = ix[e];
          if (used[q] < 0) {
            used[q] = at0 + n++;
            for (let a = 0; a < 3; a++) pos.push(w[q * 5 + a] * step);
            normal(v, q * 20 + 12, nor);
            col.push(v[q * 20 + 16], v[q * 20 + 17], v[q * 20 + 18], v[q * 20 + 19]);
          }
          index.push(used[q]);
        }
      }
    }
  }
  for (const d of parts.values()) closeSync(d);
  return { pos: new Float32Array(pos), nor: new Float32Array(nor), col: new Uint8Array(col), index: new Uint32Array(index), lo: [...f.subarray(6, 9)], hi: [...f.subarray(9, 12)] };
}
function normal(v: Uint8Array, o: number, out: number[]) {
  const d = new DataView(v.buffer), x = Math.max(-1, d.getInt16(o, true) / 32767), y = Math.max(-1, d.getInt16(o + 2, true) / 32767);
  const z = 1 - Math.abs(x) - Math.abs(y), t = Math.max(0, -z), a = x + (x >= 0 ? -t : t), b = y + (y >= 0 ? -t : t), l = Math.hypot(a, b, z) || 1;
  out.push(a / l, b / l, z / l);
}

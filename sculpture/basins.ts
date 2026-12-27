/**
 * Reads the outlines of all water surfaces from the baked statues: `node sculpture/basins.ts`, after a fountain was baked anew.
 * Writes src/geometry/scenes/basins.json: per statue a list of [height, x, z, x, z, …] in its own metres.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const data = join(root, 'public/data');
const records: Array<{ id: string; lods: Array<{ off: number; n: number; i: number; wide: boolean; c: number[]; s: number }> }> = JSON.parse(readFileSync(join(data, 'statues.json'), 'utf8'));
const lin = (v: number) => Math.pow(v / 255, 2.2);
const area = (o: number[][]) => o.reduce((s, [x, z], i) => { const [a, b] = o[(i + 1) % o.length]; return s + x * b - a * z; }, 0) / 2;

const out: Record<string, number[][]> = {};
for (const { id, lods: [l] } of records) {
  const file = readFileSync(join(data, 'statues', `${id}.bin`));
  const bin = file.buffer.slice(file.byteOffset, file.byteOffset + file.length) as ArrayBuffer;
  const pos = new Int16Array(bin, 0, l.n * 4), nor = new Int8Array(bin, l.n * 8, l.n * 4), rgb = new Uint8Array(bin, l.n * 12, l.n * 4);
  const idx = l.wide ? new Uint32Array(bin, l.n * 16, l.i) : new Uint16Array(bin, l.n * 16, l.i);
  // the same test as in src/geometry/statueMesh.ts
  const isWater = (v: number) => { const [r, g, b] = [lin(rgb[v * 4]), lin(rgb[v * 4 + 1]), lin(rgb[v * 4 + 2])]; return b > g && b - r > 0.25 && nor[v * 4 + 1] > 120; };
  /** edges that belong to one triangle only, by height */
  const edges = new Map<string, Map<string, [string, string]>>();
  for (let t = 0; t < l.i; t += 3) {
    const c = [idx[t], idx[t + 1], idx[t + 2]];
    if (!c.every(isWater)) continue;
    const y = ((pos[c[0] * 4 + 1] + pos[c[1] * 4 + 1] + pos[c[2] * 4 + 1]) / 3) * l.s + l.c[1];
    const level = [...edges.keys()].find((k) => Math.abs(Number(k) - y) < 0.03) ?? y.toFixed(3);
    if (!edges.has(level)) edges.set(level, new Map());
    const at = edges.get(level)!;
    const p = c.map((v) => `${(pos[v * 4] * l.s + l.c[0]).toFixed(2)},${(pos[v * 4 + 2] * l.s + l.c[2]).toFixed(2)}`);
    for (let k = 0; k < 3; k++) {
      const [a, b] = [p[k], p[(k + 1) % 3]];
      if (a === b) continue;
      if (!at.delete(`${b}|${a}`)) at.set(`${a}|${b}`, [a, b]);
    }
  }
  for (const [y, set] of edges) {
    const next = new Map([...set.values()]);
    while (next.size) {
      const loop: string[] = [];
      for (let a: string | undefined = next.keys().next().value; a && next.has(a); ) {
        loop.push(a);
        const b: string = next.get(a)!;
        next.delete(a);
        a = b;
      }
      const o = loop.map((q) => q.split(',').map(Number));
      if (Math.abs(area(o)) > 0.4) (out[id] ??= []).push([Number(y), ...o.flat()]);
    }
  }
}
writeFileSync(join(root, 'src/geometry/scenes/basins.json'), JSON.stringify(out));
for (const [id, list] of Object.entries(out)) console.log(id, list.map((o) => `${o[0]} (${(o.length - 1) / 2})`).join(' '));

// node scripts/check_statue_stone.mjs > stone.tsv
// Rank surfaces below the pale-marble grain threshold. Count area, not
// vertices (a broad panel may have only two triangles). Include enclosed
// faces conservatively. Bronze, water and explicit granite are separate.
import { readFileSync } from 'node:fs';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { statueBytes } from '../src/geometry/statueBytes.ts';

await MeshoptDecoder.ready;
const read = file => readFileSync(new URL('../public/data/' + file, import.meta.url));
const rows = JSON.parse(read('statues.json')), results = [];
for (const row of rows) {
  const l = row.lods[0], bin = statueBytes(read('statues/' + row.id + '.bin'), l);
  const pos = new Int16Array(bin, 0, 4 * l.n), rgb = new Uint8Array(bin, 12 * l.n, 4 * l.n);
  const ix = new (l.wide ? Uint32Array : Uint16Array)(bin, 16 * l.n, l.i);
  const totals = new Map();
  for (let i = 0; i < ix.length; i += 3) {
    const a = ix[i] * 4, b = ix[i + 1] * 4, c = ix[i + 2] * 4;
    const r = rgb[a], g = rgb[a + 1], blue = rgb[a + 2];
    if (rgb[a + 3] !== 255 || g > r && g >= blue || blue < r * .72 ||
        g > 174 || g < 54 || blue > r + 36) continue;
    const x = pos[b] - pos[a], y = pos[b + 1] - pos[a + 1], z = pos[b + 2] - pos[a + 2];
    const u = pos[c] - pos[a], v = pos[c + 1] - pos[a + 1], w = pos[c + 2] - pos[a + 2];
    const area = Math.hypot(y*w-z*v, z*u-x*w, x*v-y*u) * (l.s * (row.scale ?? 1)) ** 2 / 2;
    // Check the colour alone to reveal accidental matches on castings.
    const veined = r > 255 * .13 ** (1/2.2) && g > r * 1.14 ** (1/2.2)
      && blue > g * 1.06 ** (1/2.2) && blue < r * 1.38 ** (1/2.2);
    const kind = row.photo === 'elisabeth' && g > r && blue > g && blue - r < 32 ? 'bookmatched' : veined ? 'similar RGB' : blue > g && g > r ? 'blue-grey' : r - blue > 15 ? 'warm' : 'grey';
    const record = totals.get(kind) ?? { area: 0, colors: new Map() };
    record.area += area;
    const color = (r << 16) + (g << 8) + blue;
    record.colors.set(color, (record.colors.get(color) ?? 0) + area);
    totals.set(kind, record);
  }
  for (const [kind, { area, colors }] of totals) {
    const [color, largest] = [...colors].sort((a,b) => b[1] - a[1])[0];
    results.push({ id: row.id, kind, area, largest, hex: color.toString(16).padStart(6,'0') });
  }
}
console.log('work\ttint\tm²\tmost common RGB\tm² in this RGB');
for (const r of results.sort((a,b) => b.largest - a.largest))
  console.log([r.id,r.kind,r.area.toFixed(3),r.hex,r.largest.toFixed(3)].join('\t'));
console.error(rows.length, 'works inspected');

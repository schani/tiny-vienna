// After replacing a sculpture, run node scripts/check_statue_switch.mjs --out=EMPTY_DIR its-id to write a trial statues.json and statues.bin with just that far form refitted.
// Copy both trial files to public/data together, then run node scripts/check_statue_switch.mjs its-id and remove its old exception once it passes.
// With no arguments, check the whole city. --refit reports a dry run and
// --shots=DIR writes the worst input pairs with the 32 px patch outlined.
// miss is the largest 8-connected group beyond the one-pixel tolerance.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { statueSwitchPixels } from '../src/geometry/statueBytes.ts';
import { mesh, views, limit } from '../sculpture/switch.mjs';

const read = (name) => readFileSync(new URL('../public/data/' + name, import.meta.url));
const ids = new Set(process.argv.slice(2));
function option(prefix) {
  const arg = [...ids].find((a) => a.startsWith(prefix));
  if (arg) {
    ids.delete(arg);
    return arg.slice(prefix.length);
  }
}
const out = option('--out='),
  shots = option('--shots=');
const refit = ids.delete('--refit') || !!out;
if (out && !ids.size) throw Error('Pass explicit statue ids when writing a pack.');
const records = JSON.parse(read('statues.json')),
  pack = read('statues.bin');
for (const id of ids) if (!records.some((r) => r.id === id)) throw Error('Unknown statue ' + id);
await MeshoptDecoder.ready;
const rows = [],
  changes = new Map();
const exceptions = JSON.parse(readFileSync(new URL('./statue_switch_exceptions.json', import.meta.url)));
let failed = 0;
function photo(id, a, b, n, at) {
  const N = 2 * n,
    image = Buffer.alloc(2 * N * N);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const j = y * N + x,
        t = (N - 1 - y) * N * 2 + x;
      const X = 2 * (at % n) - x,
        Y = 2 * Math.floor(at / n) - y;
      const border = X >= -2 && X <= 64 && Y >= -2 && Y <= 64 && (X < 0 || X >= 62 || Y < 0 || Y >= 62);
      image[t] = border ? 0 : a.image[j];
      image[t + N] = border ? 0 : b.image[j];
    }
  writeFileSync(join(shots, id + '.pgm'), Buffer.concat([Buffer.from('P5 ' + 2 * N + ' ' + N + ' 255\n'), image]));
}
function original(lod) {
  return { lod, bin: pack.subarray(lod.off, lod.off + lod.len.reduce((a, b) => a + b)) };
}
for (const record of records) {
  const {
    id,
    lods: [near, far],
  } = record;
  if (ids.size && !ids.has(id)) continue;
  const fine = mesh(near, read('statues/' + id + '.bin'));
  const px = statueSwitchPixels(far),
    camera = views(record, fine, px);
  const old = original(far);
  const before = camera.measure(mesh(far, old.bin), shots ? photo.bind(null, id) : null);
  let best = { ...old, ...before };
  if (refit) {
    const { candidate, choose } = await import('../sculpture/refit.mjs');
    const choices = [best];
    for (const ratio of [0, 0.5, 0.75, 1, 1.5, 2]) {
      const trial = candidate(fine, old, px, ratio, camera);
      if (!trial) continue;
      choices.push(trial);
    }
    best = choose(record, fine, choices[0], camera, choices);
    if (best.bin !== old.bin || best.lod !== old.lod) changes.set(id, best);
  }
  const { peak, angle, miss, kind } = best;
  // Existing exceptions may improve but cannot grow. Each pair limits
  // both the patch difference and the connected silhouette error.
  const [allowedPeak, allowedMiss] = exceptions[id] ?? [0, 5];
  if ((peak >= limit && peak > allowedPeak) || miss > allowedMiss) failed++;
  rows.push({
    id,
    px: Math.round(best.lod.px ?? px),
    before: before.peak.toFixed(3),
    peak: peak.toFixed(3),
    angle,
    miss,
    kind,
    growth: best.bin.length - old.bin.length,
  });
}
console.log('id\tpx\tbefore\tpeak\tangle\tmiss\tkind\tbytes added');
for (const row of rows.sort((a, b) => b.peak - a.peak)) console.log(Object.values(row).join('\t'));
console.error(
  rows.length,
  'statues,',
  rows.filter((r) => +r.peak >= limit).length,
  'over limit,',
  failed,
  'regressions,',
  changes.size,
  'changed,',
  rows.reduce((a, r) => a + r.growth, 0),
  'bytes added',
);
if (failed) process.exitCode = 1;
if (out) {
  let off = 0;
  const bins = [];
  for (const r of records) {
    const { lod, bin } = changes.get(r.id) ?? original(r.lods[1]);
    r.lods[1] = { ...lod, off };
    bins.push(bin);
    off += bin.length;
  }
  writeFileSync(join(out, 'statues.bin'), Buffer.concat(bins), { flag: 'wx' });
  writeFileSync(join(out, 'statues.json'), JSON.stringify(records), { flag: 'wx' });
}

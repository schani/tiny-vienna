// node scripts/check_arrival_order.mjs
// Verifies near-30m arrival priority across Sections (rank, sectionOrder,
// nearest-edge distance) and Builders (no double-queued builds, idle worker
// preserved for fine reads/jumps, post-opening fast-first, near houses ahead
// of live street drape+thin tiles) at all six reference jump targets.
import assert from 'node:assert/strict';
import { readFile, unlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build, stop } from 'esbuild';

const root = process.cwd();
const out = join(tmpdir(), 'arrival-order-' + process.pid + '.mjs');

const stubPlugin = {
  name: 'stub',
  setup(b) {
    b.onResolve({ filter: /\?worker&url$/ }, () => ({ path: 'w', namespace: 'v' }));
    b.onLoad({ filter: /.*/, namespace: 'v' }, () => ({ contents: 'export default "";' }));
    b.onLoad({ filter: /src\/geometry\/(builders|works)\.ts$/ }, async ({ path }) => ({
      contents: (await readFile(path, 'utf8')).replace(/new URL\([^)]+\)/g, '""'),
      loader: 'ts',
    }));
  },
};

await build({
  stdin: {
    resolveDir: join(root, 'src'),
    contents: `
      export { Sections, sectionOrder } from './geometry/sections';
      export { Builders } from './geometry/builders';
    `,
  },
  bundle: true, format: 'esm', platform: 'node',
  define: { 'import.meta.env': '{}', '__BUILD__': '""' },
  outfile: out, logLevel: 'error',
  plugins: [stubPlugin],
});
await stop();

globalThis.window = { innerWidth: 1000, innerHeight: 700 };
const { Sections, sectionOrder, Builders } = await import(out);
await unlink(out);

const JUMPS = [
  ['graben-b', -60, -262, -45],
  ['graben', 20, -150, 60],
  ['stephansplatz', 246, -217, -86],
  ['ring', -727, -309, -11],
  ['roses', -688.94, -255.4, 78],
  ['kaerntner', 115, 45, 170],
];

// 1. Live sectionOrder: near house square beats live ground tile (drape+thin)
// at every jump target even when both cover the viewer's position.
for (const [name, x, z, az] of JUMPS) {
  const fx = -Math.sin(az * Math.PI / 180), fz = -Math.cos(az * Math.PI / 180);
  const views = [
    { x, z, near: true, area: (px, pz, r) => Math.hypot(px - x, pz - z) < 80 + r, pixel: 0, dot: () => 0, ahead: [fx, fz] },
    { x, z, near: true, radius: 145, area: (px, pz, r) => Math.hypot(px - x, pz - z) < 145 + r, pixel: 0, dot: () => 0 },
  ];
  const houseSec = { work: { kind: 'houses', id: 'houses near', records: [], box: [x - 64, z - 64, x + 64, z + 64] }, x, z, reach: 90, records: [], spots: [[x, z, 20, 25]] };
  const groundSec = { work: { kind: 'ground', id: 'ground tile', tile: [x - 256, z - 256, x + 256, z + 256] }, x, z, reach: 360, records: [], spots: [[x, z, 360, 5]] };
  const farHouse = { work: { kind: 'houses', id: 'houses far', records: [], box: [x + 200, z + 200, x + 456, z + 456] }, x: x + 328, z: z + 328, reach: 180, records: [], spots: [[x + 328, z + 328, 180, 25]] };
  assert(
    sectionOrder(houseSec, views) < sectionOrder(groundSec, views),
    `${name}: near house (${sectionOrder(houseSec, views)}) must rank ahead of live ground tile (${sectionOrder(groundSec, views)})`,
  );
  assert(
    sectionOrder(groundSec, views) < sectionOrder(farHouse, views),
    `${name}: near ground tile must rank ahead of far house`,
  );
}

// 2. Piece rank(p): nearest-edge distance puts <= 30 m quartered houses ahead of
// huge-radius ground tiles, wide trim, and all pieces > 30 m at all six jump targets.
for (const [name, x, z, az] of JUMPS) {
  const fx = -Math.sin(az * Math.PI / 180), fz = -Math.cos(az * Math.PI / 180);
  const cone = {
    x, z, near: true, pixel: 0, dot: () => 0, ahead: [fx, fz],
    area: (px, pz, r) => {
      const dx = px - x, dz = pz - z, d = Math.hypot(dx, dz);
      return d < 80 + r && (d < r + 5 || (dx * fx + dz * fz) / d > 0.3);
    },
  };
  const disc145 = { x, z, near: true, radius: 145, pixel: 0, dot: () => 0, area: (px, pz, r) => Math.hypot(px - x, pz - z) < 145 + r };
  const host = { views: () => [cone, disc145], land() {}, furnish: async () => {}, hang: async () => {}, strip() {} };
  const sec = new Sections(new Builders(), [], host, 1.6e8);
  const mkPiece = (key, kind, box) => {
    const [x0, z0, x1, z1] = box;
    const w = (x1 - x0) / 4, d = (z1 - z0) / 4, r = Math.hypot(w, d);
    return {
      key,
      section: { work: { kind, id: key } },
      note: { key, box, error: 0.1, upTo: Infinity, top: 25, bytes: 1e6, count: 1 },
      x: (x0 + x1) / 2, z: (z0 + z1) / 2, r: 2 * r,
      spots: [1, 3].flatMap(i => [1, 3].map(j => [x0 + i * w, z0 + j * d, r, 25])),
      state: 'away', blob: null, kept: true, last: 0, lastAt: 0,
    };
  };
  // Quartered house 5 m ahead (128 m box), huge 512 m ground tile 0 m away,
  // 256 m wide trim 0 m away, 512 m ground tile 45 m ahead, 128 m house 60 m ahead.
  const qFront5 = mkPiece('houses q -1 -3', 'houses', [x + fx * 5 - 10, z + fz * 5 - 10, x + fx * 5 + 118, z + fz * 5 + 118]);
  const qBehind10 = mkPiece('houses q behind', 'houses', [x - fx * 15 - 10, z - fz * 15 - 10, x - fx * 15 + 10, z - fz * 15 + 10]);
  const groundHere = mkPiece('ground tile', 'ground', [x - 256, z - 256, x + 256, z + 256]);
  const wideHere = mkPiece('houses wide', 'houses', [x - 128, z - 128, x + 128, z + 128]);
  const groundFar45 = mkPiece('ground far', 'ground', [x + fx * 500 - 256, z + fz * 500 - 256, x + fx * 500 + 256, z + fz * 500 + 256]);
  // Force groundFar45 box to sit 45 m away on the forward axis while spanning 512 m.
  const gx0 = x + fx * 45 + (fx < 0 ? -512 : 0), gz0 = z + fz * 45 + (fz < 0 ? -512 : 0);
  const bigFar = mkPiece('ground 45m', 'ground', [gx0, gz0, gx0 + 512, gz0 + 512]);
  const house60 = mkPiece('houses 60m', 'houses', [x + fx * 65 - 5, z + fz * 65 - 5, x + fx * 65 + 5, z + fz * 65 + 5]);

  const rFront5 = sec.rank(qFront5);
  const rBehind10 = sec.rank(qBehind10);
  const rGroundHere = sec.rank(groundHere);
  const rWideHere = sec.rank(wideHere);
  const rBigFar = sec.rank(bigFar);
  const rHouse60 = sec.rank(house60);

  assert(rFront5 < rGroundHere, `${name}: house at arm's length (${rFront5}) must beat ground tile (${rGroundHere})`);
  assert(rFront5 < rWideHere, `${name}: house quarter (${rFront5}) must beat wide sparse trim (${rWideHere})`);
  assert(rFront5 < rBehind10, `${name}: house in front (${rFront5}) must beat house behind (${rBehind10})`);
  assert(rBehind10 < rBigFar, `${name}: <=30m piece (${rBehind10}) must beat 512m piece at 45m (${rBigFar})`);
  assert(rBehind10 < rHouse60, `${name}: <=30m piece (${rBehind10}) must beat 60m piece (${rHouse60})`);
}

// 3. Builders scheduling: never double-queue builds, reserve 1 worker while
// background caching when >= 2 workers exist, pause far spare builds while near
// pieces wait, and use fast-first post-opening.
{
  const builders = new Builders();
  const sent = [];
  builders.list = [0, 1].map((id) => ({
    at: new Set(), owes: new Set(),
    worker: { postMessage: (j) => sent.push({ worker: id, do: j.do, work: j.work?.id ?? j.key, first: j.first && [...j.first] }) },
  }));
  const farA = { id: 'houses farA', kind: 'houses', records: [], box: [500, 500, 756, 756] };
  const farB = { id: 'houses farB', kind: 'houses', records: [], box: [800, 800, 1056, 1056] };
  const nearQ = { id: 'houses nearQ', kind: 'houses', records: [], box: [-128, -384, 0, -256] };
  let jumped = false;
  builders.make(farA, () => 100, true);
  builders.make(farB, () => 200, true);
  builders.make(nearQ, () => (jumped ? -500 : 300), true);
  await new Promise(r => setImmediate(r));
  // Moving (still=false) with no needed pieces: no far spare builds burn workers.
  assert.equal(sent.length, 0, 'far spare builds must wait while not still');
  // Standing still with no needed pieces: at most 1 of 2 workers takes a far spare build (1 stays free for instant fine reads/jumps).
  builders.background(true, new Set());
  assert.equal(sent.length, 1, 'keep one worker idle for fine reads and sudden jumps');
  assert.equal(sent[0].work, 'houses farA');
  // Now jump to nearQ: the free worker immediately takes nearQ with fast-first!
  jumped = true;
  const got = [];
  builders.background(false, new Set([nearQ]), new Map([[nearQ, ['houses nearQ -1 -3']]]), (w, k) => got.push([w.id, k]));
  assert.equal(sent.length, 2, 'nearQ must start immediately on the reserved free worker');
  assert.equal(sent[1].work, 'houses nearQ');
  assert.deepEqual(sent[1].first, ['houses nearQ -1 -3']);
  assert.notEqual(sent[1].worker, sent[0].worker, 'nearQ must use the free worker, never double-queue behind farA');
  // Urgent <= 30m fine read preempts distant fine read.
  const fineSent = [];
  builders.list[1].owes.clear();
  builders.list[1].at.clear();
  builders.list[1].worker.postMessage = (j) => fineSent.push(j.key);
  void builders.fine('w', 'distant-piece', null, () => -4900);
  void builders.fine('w', 'near-30m-piece', null, () => -7995);
  await new Promise(r => setImmediate(r));
  assert.equal(fineSent[0], 'near-30m-piece', 'urgent <=30m fine read must dispatch before distant fine read');
}

console.log('Arrival order checks passed across all 6 jump targets and worker queue scenarios.');
process.exit(0);

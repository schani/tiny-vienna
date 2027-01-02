// node scripts/check_arrival_order.mjs
// Verifies near-30m arrival priority across Sections (rank, sectionOrder,
// nearest-edge distance) and Builders (no double-queued builds, idle worker
// preserved for fine reads/jumps, post-opening fast-first, near houses ahead
// of live street drape+thin tiles) at all six reference jump targets.
import assert from 'node:assert/strict';
import { readFile, readdir, unlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { build, stop } from 'esbuild';

const root = process.cwd();
const out = join(tmpdir(), 'arrival-order-' + process.pid + '.mjs');

const stubPlugin = {
  name: 'stub',
  setup(b) {
    b.onResolve({ filter: /\?worker&url$/ }, () => ({ path: 'w', namespace: 'v' }));
    b.onLoad({ filter: /.*/, namespace: 'v' }, () => ({ contents: 'export default "";' }));
    b.onResolve({ filter: /^virtual:fronts-index$/ }, () => ({ path: 'f', namespace: 'stub-f' }));
    b.onLoad({ filter: /.*/, namespace: 'stub-f' }, () => ({ contents: 'export const HOUSE_STREETS={}; export const BROUGHT=[]; export const LOAD_STREET={};' }));
    b.onResolve({ filter: /\/store$/ }, () => ({ path: 'store', namespace: 'stub-s' }));
    b.onLoad({ filter: /.*/, namespace: 'stub-s' }, () => ({ contents: 'export const fetchKept = async () => null; export const keep = async () => null; export const keptParts = async () => new Set(); export const tidy = async () => {};' }));
    b.onResolve({ filter: /\/typefaces$/ }, () => ({ path: 'tf', namespace: 'stub-t' }));
    b.onLoad({ filter: /.*/, namespace: 'stub-t' }, () => ({ contents: 'export const typefaces = async () => {};' }));
    b.onResolve({ filter: /\/heroWorks$/ }, () => ({ path: 'hw', namespace: 'stub-h' }));
    b.onLoad({ filter: /.*/, namespace: 'stub-h' }, () => ({ contents: 'export const buildHero = async () => { throw new Error(); };' }));
    b.onLoad({ filter: /src\/geometry\/heroes\.ts$/ }, async (args) => {
      const dir = resolve(root, 'src/geometry/landmarks');
      const entries = await Promise.all((await readdir(dir)).filter((f) => f.endsWith('.json')).sort().map(async (f) => [f.slice(0, -5), JSON.parse(await readFile(join(dir, f), 'utf8'))]));
      const src = (await readFile(args.path, 'utf8')).replace(/export const LANDMARK_FILES[^;]+;/, `export const LANDMARK_FILES = ${JSON.stringify(entries)};`);
      return { contents: src, loader: 'ts', resolveDir: dirname(args.path) };
    });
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
      export { Sections, sectionOrder, squares, grounds } from './geometry/sections';
      export { Builders } from './geometry/builders';
      export { Workshop } from './geometry/works';
      export { loadTerrain, getRelief } from './geometry/terrain';
    `,
  },
  bundle: true, format: 'esm', platform: 'node',
  define: { 'import.meta.env': '{}', '__BUILD__': '""' },
  outfile: out, logLevel: 'error',
  plugins: [stubPlugin],
});
await stop();

globalThis.window = { innerWidth: 1000, innerHeight: 700 };
const { Sections, sectionOrder, squares, grounds, Builders, Workshop, loadTerrain, getRelief } = await import(out);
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
  // Completing fast-first must NOT immediately re-launch a full build while still moving.
  builders.list[sent[1].worker].owes.clear();
  builders.take(builders.list[sent[1].worker].at, { n: 2, first: [['houses nearQ -1 -3', []]] });
  assert.equal(got.length, 1, 'onFirst callback must receive delivered fine geometry');
  assert.equal(sent.length, 2, 'completing fast-first must defer the full cache build, not launch it immediately');
  // Urgent <= 30m fine read preempts distant fine read.
  const fineSent = [];
  builders.list[1].owes.clear();
  builders.list[1].at.clear();
  builders.list[1].worker.postMessage = (j) => fineSent.push(j.key);
  void builders.fine('w', 'distant-piece', null, () => -4900);
  void builders.fine('w', 'near-30m-piece', null, () => -7995);
  await new Promise(r => setImmediate(r));
  assert.equal(fineSent[0], 'near-30m-piece', 'urgent <=30m fine read must dispatch before distant fine read');

  // With 3 workers at rest (REST=3), still run at most 1 background spare build so 2 workers stay free.
  const b3 = new Builders();
  const sent3 = [];
  b3.list = [0, 1, 2].map((id) => ({
    at: new Set(), owes: new Set(),
    worker: { postMessage: (j) => sent3.push({ worker: id, do: j.do, work: j.work?.id ?? j.key }) },
  }));
  b3.make(farA, () => 100, true);
  b3.make(farB, () => 200, true);
  b3.make(nearQ, () => 300, true);
  await new Promise(r => setImmediate(r));
  b3.background(true, new Set());
  assert.equal(sent3.length, 1, 'at most one background spare build may run at a time with 3 workers');

  // Never trap a fast fine read on a worker stuck in a multi-second build,
  // and wake waiting fine reads on 'kept' even when no more builds are pending.
  b3.waiting.length = 0;
  b3.list[1].owes.add(991); b3.list[2].owes.add(992);
  void b3.fine('w', 'far-fine', null, () => -4900);
  void b3.fine('w', 'near-fine', null, () => -7990);
  await new Promise(r => setImmediate(r));
  assert.equal(sent3.length, 1, 'fine reads must wait in queue while every worker is busy building');
  b3.list[2].owes.delete(992);
  b3.take(b3.list[2].at, { n: 992, kept: {} });
  assert.equal(sent3[1]?.work, 'near-fine', 'near <=30m fine read must dispatch first once a worker frees up');
  assert.equal(sent3[1]?.worker, 2, 'fine read must dispatch to the worker that freed up first');

  // Opening priority: unwrap preempts fine/picture reads, and a spare build uses
  // all workers once shipped opening parts have gone quiet.
  const bOpen = new Builders();
  const sentOpen = [];
  bOpen.list = [0, 1].map((id) => ({
    at: new Set(), owes: new Set(), heavy: false, builds: 0,
    worker: { postMessage: (j) => sentOpen.push({ worker: id, do: j.do, work: j.work?.id ?? j.key, first: j.first && [...j.first] }) },
  }));
  bOpen.shipment = { quiet: false, cost: new Map() };
  const openA = { id: 'houses a', kind: 'houses', records: [], box: [0, 0, 10, 10] };
  const openB = { id: 'houses b', kind: 'houses', records: [], box: [10, 10, 20, 20] };
  bOpen.focus({ missing: new Set([openA]), detail: new Map([[openA, 1e6], [openB, 1e6]]), keys: new Map(), receive() {} });
  bOpen.make(openA, () => 10, true, Promise.resolve());
  bOpen.make(openB, () => 20, true, Promise.resolve());
  await new Promise(r => setImmediate(r));
  assert.equal(sentOpen.length, 1, 'while shipment is not quiet during opening, reserve 1 worker for incoming unwraps');
  // An unwrap must preempt even an urgent -8000 fine read during opening.
  bOpen.list[0].owes.clear();
  bOpen.list[0].at.clear();
  bOpen.list[1].owes.add(999);
  bOpen.waiting.length = 0;
  sentOpen.length = 0;
  void bOpen.fine('w', 'urgent-fine', null, () => -8000);
  void bOpen.ask({ do: 'unwrap', n: 500, work: openA, have: [], blob: new Blob(), common: null }, () => 250);
  await new Promise(r => setImmediate(r));
  assert.equal(sentOpen[0]?.do, 'unwrap', 'during opening, coarse unwrap must preempt fine reads');
  // Once shipment is quiet and no unwrap is queued, all workers may build.
  bOpen.shipment.quiet = true;
  bOpen.list[0].owes.clear(); bOpen.list[0].at.clear();
  bOpen.list[1].owes.clear(); bOpen.list[1].at.clear();
  bOpen.waiting.length = 0;
  sentOpen.length = 0;
  bOpen.make(openA, () => 10, true, Promise.resolve());
  bOpen.make(openB, () => 20, true, Promise.resolve());
  await new Promise(r => setImmediate(r));
  assert.equal(sentOpen.length, 2, 'once shipment is quiet and no unwrap waits, all workers must build');

  // Post-opening fast-first anti-loop: if first() returns without clearing a needed piece,
  // retrying the same key set must fall through to a full build instead of looping first().
  const bLoop = new Builders();
  const sentLoop = [];
  bLoop.list = [0, 1].map((id) => ({
    at: new Set(), owes: new Set(), heavy: false, builds: 0,
    worker: { postMessage: (j) => sentLoop.push({ n: j.n, first: j.first && [...j.first] }) },
  }));
  const tileWork = { id: 'ground -2 -1 / -3 -1', kind: 'ground', tile: [-768, -256, -512, 0] };
  bLoop.make(tileWork, () => -500, true, Promise.resolve());
  await new Promise(r => setImmediate(r));
  bLoop.background(false, new Set([tileWork]), new Map([[tileWork, ['ground -2 -1 / -3 -1 -3 -1']]]), () => {});
  assert.deepEqual(sentLoop[0]?.first, ['ground -2 -1 / -3 -1 -3 -1'], 'first attempt uses fast-first');
  bLoop.list[0].owes.clear();
  bLoop.take(bLoop.list[0].at, { n: sentLoop[0].n, first: [] });
  bLoop.background(false, new Set([tileWork]), new Map([[tileWork, ['ground -2 -1 / -3 -1 -3 -1']]]), () => {});
  assert.equal(sentLoop.length, 2, 'unmet piece must re-dispatch');
  assert.deepEqual(sentLoop[1]?.first, [], 'second attempt for same unmet key set must run full build instead of looping first()');

  // Post-opening running/jump starvation check (reproduces 5632 RUN run-graben & JUMP graben):
  // With EDGE=4 workers and faraway unshipped outer-city builds (!spare, order >= 1000) queued:
  // (a) faraway outer-city builds must NOT fill all 4 workers while moving or while shipped parts arrive,
  // (b) shipped unwraps (both near and out-of-view) must dispatch ahead of faraway outer-city builds,
  // (c) when a near house section lands and becomes needed mid-run, faraway builds must pause and a free
  //     worker must immediately start fast-first on it,
  // (d) after fast-first succeeds, revisiting the same evicted piece must still use fast-first (not full build).
  const bRun = new Builders();
  const sentRun = [];
  bRun.list = [0, 1, 2, 3].map((id) => ({
    at: new Set(), owes: new Set(), heavy: false, builds: 0,
    worker: { postMessage: (j) => sentRun.push({ worker: id, n: j.n, do: j.do, id: j.work?.id ?? j.key, spare: j.spare, first: j.first && [...j.first] }) },
  }));
  bRun.most = 4;
  bRun.shipment = { quiet: false, cost: new Map() };
  const farGrounds = ['ground 1 -2', 'ground 2 -1', 'ground 1 1', 'houses 3 -3'].map((id) => ({ id, kind: 'houses', records: [], box: [1000, 1000, 1256, 1256] }));
  const grabenSub6 = { id: 'houses -1 -2 / -1 -3 / -1 -6', kind: 'houses', records: [], box: [-96, -411, -7, -310] };
  const grabenSub5 = { id: 'houses -1 -2 / -1 -3 / -1 -5', kind: 'houses', records: [], box: [-22, -331, 8, -296] };
  // Queue 4 faraway unshipped outer-city builds (!spare, order 1200..1500) plus 2 shipped Graben unwraps (one out-of-view order 4100, one near order 20).
  farGrounds.forEach((w, i) => bRun.make(w, () => 1200 + i * 100, false, Promise.resolve()));
  void bRun.ask({ do: 'unwrap', n: 901, work: grabenSub5, have: [], blob: new Blob(), common: null }, () => 4100);
  void bRun.ask({ do: 'unwrap', n: 902, work: grabenSub6, have: [], blob: new Blob(), common: null }, () => 20);
  await new Promise((r) => setImmediate(r));
  // Both shipped unwraps must dispatch ahead of faraway unshipped builds, and at least 2 workers must remain idle (not hijacked by faraway builds).
  const idleAfter = bRun.list.filter((w) => !w.owes.size).length;
  assert(sentRun.some((s) => s.do === 'unwrap' && s.id === grabenSub6.id), 'near shipped unwrap must dispatch immediately, not starve behind faraway builds');
  assert(sentRun.some((s) => s.do === 'unwrap' && s.id === grabenSub5.id), 'out-of-view shipped unwrap must dispatch ahead of faraway unshipped builds');
  assert(idleAfter >= 2, `at least 2 of 4 workers must stay free of faraway builds while moving/unwrapping (got idle=${idleAfter})`);
  // Now simulate running down Graben: sub6 and sub5 both land and need fast-first while faraway builds remain queued.
  for (const w of bRun.list) w.at.clear();
  bRun.make(grabenSub6, () => -600, true, Promise.resolve());
  bRun.make(grabenSub5, () => -582, true, Promise.resolve());
  await new Promise((r) => setImmediate(r));
  sentRun.length = 0;
  bRun.background(false, new Set([grabenSub6, grabenSub5]), new Map([[grabenSub6, [grabenSub6.id]], [grabenSub5, [grabenSub5.id]]]), () => true);
  assert(sentRun.some((s) => s.id === grabenSub6.id && s.first?.length === 1), 'near Graben sub-square -1 -6 must start fast-first immediately mid-run');
  assert(sentRun.some((s) => s.id === grabenSub5.id && s.first?.length === 1), 'near Graben sub-square -1 -5 must start fast-first immediately mid-run without waiting behind faraway builds');
  assert(!sentRun.some((s) => farGrounds.some((f) => f.id === s.id)), 'no faraway unshipped build may start while near running pieces are needed');
  // Completing fast-first for sub6 successfully must clear firstTried so revisiting after eviction still uses fast-first.
  const sub6Job = sentRun.find((s) => s.id === grabenSub6.id);
  bRun.list[sub6Job.worker].owes.clear();
  bRun.take(bRun.list[sub6Job.worker].at, { n: sub6Job.n, first: [[grabenSub6.id, []]] });
  sentRun.length = 0;
  bRun.background(false, new Set([grabenSub6]), new Map([[grabenSub6, [grabenSub6.id]]]), () => true);
  assert.deepEqual(sentRun[0]?.first, [grabenSub6.id], 'revisiting an evicted piece after successful fast-first must use fast-first again, not a slow full build');

  // Post-opening jump & run worker reservation (reproduces 5633 run-graben 13 coarse frames & slower jumps):
  // (a) 30..80 m lookahead fast-first builds (-180..-120) must NOT fill all 4 workers (leave >=1 idle for sudden jumps/unwraps),
  // (b) out-of-view shipped unwraps (o=4100) must dispatch ahead of 30..80 m lookahead builds so shipped quarters are landed before run-graben,
  // (c) <=30 m fast-first builds (-600) must NEVER wait behind out-of-view shipped unwraps (o=4100).
  const bJump = new Builders();
  const sentJump = [];
  bJump.list = [0, 1, 2, 3].map((id) => ({
    at: new Set(), owes: new Set(), heavy: false, builds: 0,
    worker: { postMessage: (j) => sentJump.push({ worker: id, n: j.n, do: j.do, id: j.work?.id ?? j.key }) },
  }));
  bJump.most = 4;
  const lookA = { id: 'houses lookA', kind: 'houses', records: [], box: [50, 50, 114, 114] };
  const lookB = { id: 'houses lookB', kind: 'houses', records: [], box: [60, 60, 124, 124] };
  const lookC = { id: 'houses lookC', kind: 'houses', records: [], box: [70, 70, 134, 134] };
  const lookD = { id: 'houses lookD', kind: 'houses', records: [], box: [80, 80, 144, 144] };
  const near30 = { id: 'houses near30', kind: 'houses', records: [], box: [-10, -10, 10, 10] };
  const farUnwrap = { id: 'houses -1 -2 / -1 -3 / -1 -6', kind: 'houses', records: [], box: [-96, -411, -7, -310] };
  bJump.make(lookA, () => -180, true, Promise.resolve());
  bJump.make(lookB, () => -160, true, Promise.resolve());
  bJump.make(lookC, () => -140, true, Promise.resolve());
  bJump.make(lookD, () => -120, true, Promise.resolve());
  bJump.make(near30, () => -590, true, Promise.resolve());
  await new Promise((r) => setImmediate(r));
  void bJump.ask({ do: 'unwrap', n: 950, work: farUnwrap, have: [], blob: new Blob(), common: null }, () => 4100);
  bJump.background(false, new Set([lookA, lookB, lookC, lookD, near30]), new Map([
    [near30, [near30.id]], [lookA, [lookA.id]], [lookB, [lookB.id]], [lookC, [lookC.id]], [lookD, [lookD.id]],
  ]), () => true);
  // First dispatched must be near30 (<=30m beats far unwrap), second must be farUnwrap (far unwrap beats 30..80m lookahead),
  // and at least 1 worker must stay free of >30m lookahead builds!
  assert.equal(sentJump[0]?.id, near30.id, '<=30m near build must dispatch before far shipped unwrap');
  assert.equal(sentJump[1]?.id, farUnwrap.id, 'out-of-view shipped unwrap must dispatch ahead of 30..80m lookahead builds');
  const lookCount = sentJump.filter((s) => s.id.startsWith('houses look')).length;
  assert(lookCount <= 2, `30..80m lookahead builds must keep at least 1 worker idle (dispatched ${lookCount} alongside near30 on 4 workers)`);
  assert(bJump.list.filter((w) => !w.owes.size).length >= 1, 'at least 1 worker must remain free for sudden jumps/unwraps while 30..80m lookahead builds run');
}

// 4. Post-opening Sections.focus & look: never treat 145 m prefetch as urgent
// full build, never let unkept wall textures disable first(), and hold off >30m
// kept fetches while <=30m kept pieces are still pending.
{
  const builders = new Builders();
  let bgArgs = null;
  Object.defineProperty(builders, 'alone', { value: false });
  builders.list = [0, 1].map(() => ({ at: new Set(), owes: new Set(), worker: { postMessage() {} } }));
  builders.background = (still, needed, keys) => { bgArgs = { still, needed, keys }; };
  const fineAsked = [];
  builders.fine = (_w, key) => { fineAsked.push(key); return new Promise(() => {}); };
  const v0 = { x: 0, z: 0, near: true, pixel: 0, dot: () => 0, area: (px, pz, r) => Math.hypot(px, pz) < 40 + r };
  const v1 = { x: 0, z: 0, near: true, radius: 145, pixel: 0, dot: () => 0, area: (px, pz, r) => Math.hypot(px, pz) < 145 + r };
  const host = { views: () => [v0, v1], land() {}, furnish: async () => {}, hang: async () => {}, strip() {} };
  const sNear = { work: { kind: 'houses', id: 'houses near', records: [], box: [-10, -10, 10, 10] }, x: 0, z: 0, reach: 15, records: [] };
  const sPrefetch = { work: { kind: 'houses', id: 'houses 100m', records: [], box: [90, -10, 110, 10] }, x: 100, z: 0, reach: 15, records: [] };
  const sec = new Sections(builders, [sNear, sPrefetch], host, 1.6e8);
  sec.opened();
  const mk = (key, section, box, kept) => ({
    key, section, note: { key, box, error: 0.1, upTo: Infinity, top: 25, bytes: 1e6, count: 1 },
    x: (box[0] + box[2]) / 2, z: (box[1] + box[3]) / 2, r: 15,
    spots: [[(box[0] + box[2]) / 2, (box[1] + box[3]) / 2, 15, 25]],
    state: 'away', blob: null, kept, last: 0, lastAt: 0,
  });
  sec.pieces.push(
    mk('near-unkept', sNear, [-5, -5, 5, 5], false),
    mk('far-unkept-100m', sPrefetch, [90, -5, 110, 5], false),
    mk('near-kept', sNear, [-5, -5, 5, 5], true),
    mk('far-kept-100m', sPrefetch, [90, -5, 110, 5], true),
  );
  // Simulate an unkept large wall texture owned by sNear.
  sec.walls.set({ kept: false, state: 'small', below: 1, size: { width: 512, height: 512 }, last: 0, mark: 'm', textures: [] }, [sNear]);
  sec.look(false);
  assert(bgArgs.needed.has(sNear.work), 'unkept <=30m piece must be marked needed');
  assert(!bgArgs.needed.has(sPrefetch.work), '145m prefetch piece must NOT be marked urgent needed');
  assert.deepEqual(bgArgs.keys.get(sNear.work), ['near-unkept'], 'unkept wall texture must NOT disable fast-first post-opening');
  assert.deepEqual(fineAsked, ['near-kept'], 'must hold off >30m kept fetches while <=30m kept pieces are pending');

  // Landing queue priority: <=30m fine upload beats coarse landing, in-view coarse landing
  // beats >30m fine upload, and out-of-view coarse landing beats behind-you 145m v1 fine upload.
  const landOrder = [];
  const pClose = mk('close-fine', sNear, [-5, -5, 5, 5], true);
  const pMid = mk('mid-v0-fine', sNear, [35, -5, 45, 5], true);
  const pBack = mk('back-v1-fine', sPrefetch, [90, -5, 110, 5], true);
  const secLand = new Sections(builders, [sNear, sPrefetch], {
    views: () => [v0, v1], land() {},
    furnish: async (batch) => { for (const b of batch) landOrder.push(b.piece); },
    hang: async () => {}, strip() {},
  }, 1.6e8);
  const nearLandOrd = secLand.landOrder(sNear);
  const farLandOrd = secLand.landOrder(sPrefetch);
  assert(secLand.rank(pClose) < nearLandOrd, `<=30m fine upload (${secLand.rank(pClose)}) must beat in-view coarse landing (${nearLandOrd})`);
  assert(nearLandOrd < secLand.rank(pMid), `in-view coarse landing (${nearLandOrd}) must beat >30m fine upload (${secLand.rank(pMid)})`);
  assert(secLand.rank(pMid) < farLandOrd, `in-cone v0 fine upload (${secLand.rank(pMid)}) must beat out-of-view coarse landing (${farLandOrd})`);
  assert(farLandOrd < secLand.rank(pBack), `out-of-view coarse landing (${farLandOrd}) must beat 145m v1 fine upload (${secLand.rank(pBack)})`);
}

// 5. Real squares() & grounds() splits: every inner-city house section stays
// small (<= 16 inner buildings, never an unsplit monolith), and every street
// surface centre and kerb wall midpoint falls inside exactly one ground tile.
{
  const [city, rd, replacedJson] = await Promise.all([
    readFile(join(root, 'public/data/innere-stadt.json'), 'utf8').then(JSON.parse),
    readFile(join(root, 'public/data/roads-detail.json'), 'utf8').then(JSON.parse),
    readFile(join(root, 'src/geometry/replaced.json'), 'utf8').then(JSON.parse),
  ]);
  const replaced = new Set(Object.values(replacedJson).flat());
  const records = [
    ...city.buildings,
    ...(rd.context ?? []).map((c, i) => {
      const outer = [];
      for (let k = 2; k < c.length; k += 2) outer.push([c[k], c[k + 1]]);
      return { id: `context-${i}`, name: '', outer, h: c[0] };
    }),
  ];
  const skip = new Set(records.flatMap((b, i) => (replaced.has(b.id) || b.name?.startsWith('Stephansdom')) ? [i] : []));
  const secs = squares(records, skip);
  let seenRecs = 0, maxInner = 0;
  for (const s of secs) {
    seenRecs += s.records.length;
    const inner = s.records.reduce((n, i) => n + (records[i].id.startsWith('context-') ? 0 : 1), 0);
    if (inner > maxInner) maxInner = inner;
  }
  assert.equal(seenRecs, records.length - skip.size, 'squares() must partition every unskipped building exactly once');
  assert(maxInner <= 16, `inner house sections must stay small (got maxInner=${maxInner})`);
  // At Graben (20, -150), every house section within 30 m must be split small (<= 10 inner houses) so no 23 m house waits >5 s.
  for (const s of secs) {
    const [x0, z0, x1, z1] = s.work.box;
    const edge = Math.hypot(Math.max(0, x0 - 20, 20 - x1), Math.max(0, z0 - (-150), -150 - z1));
    if (edge <= 30) {
      const inner = s.records.reduce((n, i) => n + (records[i].id.startsWith('context-') ? 0 : 1), 0);
      assert(inner <= 10, `Graben near house section ${s.work.id} (${edge.toFixed(1)} m) must have <= 10 inner houses (got ${inner})`);
    }
  }
  // Along run-graben (-48, -322, az=-125°, 88 m at full speed), every house section that comes
  // within 20 m of the runner must already enter walkCone(80 m) at least 24 m ahead (or be within 30 m at start)
  // so 64 m sub-squares always have >2 s lead time before reaching 20 m.
  {
    const az = -125 * Math.PI / 180, fx = -Math.sin(az), fz = -Math.cos(az);
    const edgeBox = (box, x, z) => Math.hypot(Math.max(0, box[0] - x, x - box[2]), Math.max(0, box[1] - z, z - box[3]));
    const inCone80 = (s, x, z) => {
      const [x0, z0, x1, z1] = s.work.box;
      const w = (x1 - x0) / 4, d = (z1 - z0) / 4, r = Math.hypot(w, d);
      return [1, 3].some((i) => [1, 3].some((j) => {
        const dx = x0 + i * w - x, dz = z0 + j * d - z, dist = Math.hypot(dx, dz);
        return dist - r < 22 || (dist - r < 80 && dx * fx + dz * fz > 0.35 * dist - r * 1.25);
      }));
    };
    for (const s of secs) {
      let firstCone = -1, first20 = -1;
      for (let step = 0; step <= 88; step++) {
        const x = -48 + step * fx, z = -322 + step * fz;
        if (firstCone < 0 && inCone80(s, x, z)) firstCone = step;
        if (first20 < 0 && edgeBox(s.work.box, x, z) <= 20) first20 = step;
      }
      if (first20 < 0) continue;
      if (edgeBox(s.work.box, -48, -322) <= 30) continue;
      assert(firstCone >= 0 && first20 - firstCone >= 24, `run-graben house ${s.work.id} enters walkCone at d=${firstCone}m and hits <=20m at d=${first20}m (<24m lead)`);
    }
  }

  const gSecs = grounds(rd).filter(s => s.work.tile);
  const tiles = gSecs.map(s => s.work.tile);
  // No two ground tiles may overlap.
  for (let i = 0; i < tiles.length; i++) {
    for (let j = i + 1; j < tiles.length; j++) {
      const [a0, b0, a1, b1] = tiles[i], [c0, d0, c1, d1] = tiles[j];
      const overlap = a0 < c1 && a1 > c0 && b0 < d1 && b1 > d0;
      assert(!overlap, `ground tiles ${gSecs[i].work.id} and ${gSecs[j].work.id} overlap`);
    }
  }
  const hits = (x, z) => {
    let n = 0;
    for (const [x0, z0, x1, z1] of tiles) if (x >= x0 && z >= z0 && x < x1 && z < z1) n++;
    return n;
  };
  const perTile = new Int32Array(tiles.length);
  for (const [, , , , ring] of rd.surfaces) {
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (let i = 0; i < ring.length; i += 2) {
      if (ring[i] < x0) x0 = ring[i]; if (ring[i] > x1) x1 = ring[i];
      if (ring[i + 1] < z0) z0 = ring[i + 1]; if (ring[i + 1] > z1) z1 = ring[i + 1];
    }
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    let found = 0;
    for (let t = 0; t < tiles.length; t++) {
      const [tx0, tz0, tx1, tz1] = tiles[t];
      if (cx >= tx0 && cz >= tz0 && cx < tx1 && cz < tz1) { found++; perTile[t]++; }
    }
    assert.equal(found, 1, `surface centre (${cx.toFixed(1)}, ${cz.toFixed(1)}) matched ${found} ground tiles`);
  }
  assert(Math.max(...perTile) <= 1500, `every ground tile must hold <= 1500 surfaces (max=${Math.max(...perTile)})`);
  const W = rd.walls ?? [];
  for (let i = 0; i < W.length; i += 7) {
    const mx = (W[i] + W[i + 2]) / 2, mz = (W[i + 1] + W[i + 3]) / 2;
    assert(hits(mx, mz) <= 1, `wall midpoint (${mx.toFixed(1)}, ${mz.toFixed(1)}) matched >1 ground tile`);
  }

  // 6. Fast-first piece count parity on 256 m quartered ground tiles (ring, roses, kaerntner, kohlmarkt):
  // Workshop.first() must produce the exact mesh count recorded by Workshop.build() for every piece,
  // or Sections.focus() receive() rejects the delivered fine piece and the street underfoot stays coarse.
  const terrainBuf = await readFile(join(root, 'public/data/terrain.bin'));
  const fakeCtx = new Proxy({
    createLinearGradient: () => ({ addColorStop() {} }),
    createRadialGradient: () => ({ addColorStop() {} }),
    measureText: () => ({ width: 10 }),
    getImageData: (_x, _y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }),
    createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }),
  }, { get: (t, k) => (k in t ? t[k] : () => {}) });
  class FakeCanvas { constructor(w = 1, h = 1) { this.width = w; this.height = h; } getContext() { return fakeCtx; } }
  globalThis.OffscreenCanvas = FakeCanvas;
  globalThis.document = { baseURI: 'http://localhost/', createElement: () => new FakeCanvas() };
  globalThis.location = { href: 'http://localhost/' };
  globalThis.fetch = async () => ({
    ok: true, status: 200, headers: new Headers(),
    arrayBuffer: async () => terrainBuf.buffer.slice(terrainBuf.byteOffset, terrainBuf.byteOffset + terrainBuf.byteLength),
  });
  await loadTerrain();
  const blobOf = async (p) => new Blob([await readFile(join(root, p))]);
  const files = {
    city: await blobOf('public/data/innere-stadt.json'),
    roads: await blobOf('public/data/roads-detail.json'),
    meta: await blobOf('public/data/context-meta.json'),
    facades: await blobOf('public/data/facades.json'),
    ridges: await blobOf('public/data/ridges.json'),
    shops: await blobOf('public/data/shops.json'),
    streetscape: await blobOf('public/data/streetscape.json'),
    roofs: null, cover: null, traffic: null, statues: null,
  };
  const shop = new Workshop({ files, around: null, landmarks: [], now: false, fonts: '' });
  shop.setSite({ relief: getRelief(), skip: new Set(), replaced: [], clearings: [], cell: 0.25, mark: 'test' });
  for (const id of ['ground -2 -1 / -3 -1', 'ground -2 -1 / -3 -2', 'ground 0 0 / 0 0', 'ground -1 -1 / -1 -1']) {
    const sec = gSecs.find((s) => s.work.id === id);
    assert(sec, `missing ground tile ${id}`);
    const { built } = await shop.build(sec.work, new Set());
    const keys = built.pieces.map((p) => p.key);
    const firstMap = new Map(await shop.first(sec.work, keys, null));
    for (const p of built.pieces) {
      const f = firstMap.get(p.key);
      assert(f && f.length === p.count, `${id} piece ${p.key}: first() returned ${f?.length ?? 'NONE'}, build() recorded ${p.count}`);
    }
  }
}

console.log('Arrival order checks passed across all 6 jump targets, worker queue scenarios, and ground fast-first parity.');
process.exit(0);

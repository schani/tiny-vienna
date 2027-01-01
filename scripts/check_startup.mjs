// node scripts/check_startup.mjs
// Exercise the opening queue with workers that record every job they receive.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stop, transformSync } from 'esbuild';

async function check() {
  const { code } = transformSync(readFileSync('src/geometry/builders.ts', 'utf8'), { loader: 'ts', format: 'esm' });
  const source = code.replace(/^import .*;$/gm, '') + '\nconst pictures = new Set();';
  const { Builders } = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
  const jobs = [];
  const builders = new Builders(); // no OffscreenCanvas in node
  builders.list = [{ at: new Set(), owes: new Set(), worker: { postMessage: (j) => jobs.push(j.work.id) } }];
  const [off, next, missing, light, heavy] = ['off', 'next', 'missing', 'light', 'heavy'].map(id => ({ id, kind: 'ground' }));
  builders.focus({ keys: new Map(), missing: new Set([missing]), detail: new Map([[light, 10], [heavy, 100]]) });
  for (const work of [off, next, light, heavy, missing]) builders.make(work, () => 1, work === heavy || work === light);
  await new Promise(resolve => setImmediate(resolve));
  const finish = n => {
    builders.take(builders.list[0].at, { n, built: {} });
    builders.list[0].owes.delete(n);
    builders.take(builders.list[0].at, { n, kept: {} });
  };
  assert.deepEqual(jobs, ['missing']);
  finish(4);
  assert.deepEqual(jobs, ['missing', 'heavy']);
  finish(3);
  assert.deepEqual(jobs, ['missing', 'heavy', 'light']);
  finish(2);
  assert.equal(jobs.length, 3);
  builders.focus({ keys: new Map(), missing: new Set([next]), detail: new Map() });
  assert.equal(jobs.at(-1), 'next');
  finish(1);
  builders.focus();
  assert.deepEqual(jobs, ['missing', 'heavy', 'light', 'next', 'off']);
  // The first response delivers geometry without settling the cache job.
  // The same job must run once more after ready with no partial request.
  const early = new Builders(), sent = [], seen = [];
  early.list = [{ at: new Set(), owes: new Set(), worker: { postMessage: (j) => sent.push(structuredClone(j)) } }];
  early.focus({ missing: new Set(), detail: new Map([[heavy, 200]]), keys: new Map([[heavy, ['visible']]]),
    receive: (work, piece) => seen.push([work.id, piece]) });
  const { built, kept } = early.make(heavy, () => 1, true);
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(sent[0].first, ['visible']);
  early.list[0].owes.delete(0);
  early.take(early.list[0].at, { n: 0, first: [['visible', []]] });
  assert.deepEqual(seen, [['heavy', 'visible']]);
  assert.equal(sent.length, 1);
  early.focus();
  early.list[0].owes.clear();
  early.background(false, new Set());
  assert.equal(sent.length, 1, 'no cache regeneration in motion');
  early.background(true, new Set());
  assert.equal(sent.length, 2);
  assert.deepEqual(sent[1].first, []);
  early.take(early.list[0].at, { n: 0, built: null });
  early.take(early.list[0].at, { n: 0, kept: {} });
  await Promise.all([built, kept]);
  const deferred = new Builders(), posted = [];
  deferred.list = [0, 1].map(() => ({ at: new Set(), owes: new Set(), worker: { postMessage: j => posted.push(j.work.id) } }));
  for (const work of [off, light, heavy]) {
    deferred.deferred.add(work);
    deferred.make(work, () => 0, true);
  }
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(posted, []);
  deferred.background(true, new Set());
  assert.deepEqual(posted, ['off'], 'only one background cache job');
  deferred.background(false, new Set([heavy]));
  assert.deepEqual(posted, ['off', 'heavy'], 'a newly visible missing piece cannot wait for idle');
  deferred.take(deferred.list[0].at, { n: 0, built: null });
  deferred.list[0].owes.delete(0);
  deferred.take(deferred.list[0].at, { n: 0, kept: {} });
  assert.deepEqual(posted, ['off', 'heavy'], 'stay paused while the camera moves');
  deferred.background(true, new Set());
  assert.deepEqual(posted, ['off', 'heavy', 'light']);
  console.log('Opening view, changing camera and deferred cache jobs passed.');
}

try {
  await check();
} finally {
  stop();
}

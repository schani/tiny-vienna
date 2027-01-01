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
  builders.focus({ missing: new Set([missing]), detail: new Map([[light, 10], [heavy, 100]]) });
  for (const work of [off, next, light, heavy, missing]) builders.make(work, () => 1, work === heavy || work === light);
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(jobs, ['missing', 'heavy']);
  builders.take(builders.list[0].at, { n: 4, built: {} });
  assert.deepEqual(jobs, ['missing', 'heavy', 'light']);
  builders.take(builders.list[0].at, { n: 3, built: {} });
  assert.equal(jobs.length, 3);
  builders.focus({ missing: new Set([next]), detail: new Map() });
  assert.equal(jobs.at(-1), 'next');
  builders.take(builders.list[0].at, { n: 2, built: {} });
  builders.focus();
  assert.deepEqual(jobs, ['missing', 'heavy', 'light', 'next', 'off']);
  console.log('Opening view, changing camera and background queue passed.');
}

try {
  await check();
} finally {
  stop();
}

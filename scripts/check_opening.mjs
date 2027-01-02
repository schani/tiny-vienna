// Run through check_walkers.mjs with the city's full population and a paused clock.
import assert from 'node:assert/strict';

export async function walkLink(M) {
  const fetch = globalThis.fetch, ranges = [];
  globalThis.fetch = async (url, init) => {
    if (url.endsWith('/people.bin')) ranges.push(new Headers(init?.headers).get('range'));
    return fetch(url, init);
  };
  try {
    await M.loadCitizens('data/', true);
    await M.shapeCitizens(true);
    assert.deepEqual(ranges, [null], 'walk link must fetch the whole cast once');
  } finally {
    globalThis.fetch = fetch;
  }
}

export async function opening(M, crowd) {
  M.setLifeView(() => true, false, 13);
  crowd.setHour(14);
  crowd.update(0);
  const walkers = crowd.people().filter(a => a.shown && !a.low);
  const cells = new Map(), cast = new Set();
  const cell = ({ x, z }) => Math.floor(x / 3) * 5000 + Math.floor(z / 3);
  for (const { w } of walkers) {
    const k = cell(w);
    if (!cells.has(k)) cells.set(k, []);
    cells.get(k).push(w);
    cast.add(w.mesh.look[w.slot * 8 + 2] >>> 24);
  }
  let min = Infinity, peak = 0, corner = 0;
  for (const { w } of walkers) {
    let count = 1;
    const k = cell(w);
    for (let row = k - 5000; row <= k + 5000; row += 5000)
      for (let j = row - 1; j <= row + 1; j++)
        for (const b of cells.get(j) ?? []) {
          if (b === w) continue;
          const d = Math.hypot(w.x - b.x, w.z - b.z);
          min = Math.min(min, d);
          if (d < 3) count++;
        }
    peak = Math.max(peak, count);
    if (Math.hypot(w.x - 166.5, w.z + 267) < 32) corner = Math.max(corner, count);
  }
  console.log({ walkers: walkers.length, scans: cast.size, min, peak, corner });
  assert(walkers.length > 6000 && !cast.has(0), 'missing walkers or unassigned scans');
  assert(min >= .5 && peak <= 16 && corner <= 14, 'overlapping walkers or a crowd clump');
  for (const who of cast) {
    M.beginCitizenFocus();
    assert(M.citizensNearReady(), 'empty view waits for offscreen people');
    M.noteCitizen(who, 60, 16);
    assert(M.citizensNearReady(true), 'background held the foreground');
    M.noteCitizen(who, 60, 15);
    assert(!M.citizensNearReady(true), 'untextured walker admitted at 15 m');
  }
}

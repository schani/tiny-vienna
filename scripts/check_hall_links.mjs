/**
 * Open two real walking links from a cold page. Run under the city browser lock.
 * URL=http://localhost:4173/ node scripts/check_hall_links.mjs [picture-folder]
 * Set PLAYWRIGHT to a folder with playwright-core and CHROMIUM to the executable.
 */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const turn = 127 * Math.PI / 180;
export const starts = [
  ['pulpit', 217.3, -278.4, -81],
  ['library', -247.81 - 14 * Math.cos(turn), -8.1 + 14 * Math.sin(turn), 37],
];

export async function checkLink(page, url, [name, x, z, az], pictures) {
  const link = new URL(url);
  link.search = '?x=' + x + '&z=' + z + '&az=' + az + '&walk&clock=13';
  await page.goto(link.href, { waitUntil: 'commit' });
  await page.waitForFunction(() => document.body?.dataset.ready === '1' && window.__tinyWien?.walk.on, null, { timeout: 90000 });
  const at = await page.evaluate(() => {
    const { walk, indoors } = window.__tinyWien;
    const { x, y, z } = walk.at;
    return { x, y, z, az: walk.azimuth, hall: indoors.title(walk.camera.position), free: indoors.free(x, z, walk.at), floor: indoors.floor(x, y, z) };
  });
  console.log(name, at);
  assert.match(at.hall ?? '', name === 'library' ? /Prunksaal/ : /Stephan/, 'Expected the requested hall before walking begins');
  assert.ok(Math.hypot(at.x - x, at.z - z) < 0.001, 'The walker moved away from the linked point');
  assert.ok(Math.cos(at.az - az * Math.PI / 180) > 0.99999, 'The walker lost the linked bearing');
  assert.equal(at.free, true);
  assert.equal(at.y, at.floor);
  if (pictures) {
    await page.waitForTimeout(3500);
    await page.screenshot({ path: join(pictures, name + '.jpg'), quality: 95 });
  }
  if (name === 'pulpit') {
    // This link is 13 cm inside the pew enclosure. Step diagonally out into
    // the aisle, then check that ordinary walking cannot re-enter the pew.
    const escaped = await page.evaluate(([x, z]) => {
      const { walk, indoors } = window.__tinyWien;
      const start = walk.at.clone();
      walk.keys.add('ShiftLeft');
      walk.keys.add('KeyS');
      walk.keys.add('KeyD');
      for (let i = 0; i < 20; i++) walk.update(1 / 60);
      walk.keys.clear();
      return walk.at.distanceTo(start) > 0.2 && indoors.free(x, z, walk.at) === false;
    }, [x, z]);
    assert.ok(escaped, 'The walker must be able to leave the pew edge for the aisle');
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { chromium } = createRequire(process.env.PLAYWRIGHT ?? import.meta.url)('playwright-core');
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM ?? '/usr/bin/chromium', args: ['--use-angle=gl-egl', '--enable-gpu', '--ignore-gpu-blocklist'] });
  try {
    for (const start of starts) {
      const page = await browser.newPage({ viewport: { width: 1000, height: 700 }, deviceScaleFactor: 2 });
      await checkLink(page, process.env.URL ?? 'http://localhost:4173/', start, process.argv[2]);
      await page.close();
    }
  } finally {
    await browser.close();
  }
}

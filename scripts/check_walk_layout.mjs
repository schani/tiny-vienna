// Exercise the real markup and stylesheet without loading the city or a GPU.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright-core');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium' });
try {
  const page = await browser.newPage({ deviceScaleFactor: 2 });
  await page.route('**/*', route => route.abort());
  await page.setContent(readFileSync('index.html', 'utf8').replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, ''));
  await page.addStyleTag({ path: 'src/style.css' });
  await page.evaluate(() => {
    document.body.className = 'on-foot';
    for (const id of ['minimap', 'walk-bar']) document.getElementById(id).hidden = false;
    document.getElementById('walk-street').textContent = 'Kärntner Ring';
  });
  for (const [width, height] of [[750, 525], [1024, 640], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    for (const looking of [false, true]) {
      await page.evaluate(on => document.body.classList.toggle('looking', on), looking);
      const [map, badge, bar] = await Promise.all(['.minimap', '.badge', '.walk-bar'].map(s => page.locator(s).boundingBox()));
      assert(map && bar);
      for (const box of [badge, bar].filter(Boolean))
        assert(map.x + map.width <= box.x || box.x + box.width <= map.x ||
          map.y + map.height <= box.y || box.y + box.height <= map.y, JSON.stringify({width, height, looking, map, box}));
      console.log(width, height, looking, 'clear');
    }
  }
  const statues = JSON.parse(readFileSync('public/data/statues.json'));
  const sample = statues.find(r => r.id === 'weinheber');
  await page.evaluate(r => {
    document.body.className = '';
    for (const id of ['minimap', 'walk-bar']) document.getElementById(id).hidden = true;
    for (const id of ['inspector', 'insp-photo', 'tour-nav']) document.getElementById(id).hidden = false;
    document.getElementById('insp-kicker').textContent = r.place;
    document.getElementById('insp-title').textContent = r.name;
    document.getElementById('insp-desc').textContent = r.about;
    document.querySelector('#insp-photo a').textContent = r.credit.artist;
    document.getElementById('tour-count').textContent = '1 / 100';
    document.getElementById('insp-meta').textContent = r.artist + ' · ' + r.year;
  }, sample);
  for (const [width, height] of [[1280, 560], [1024, 600], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    const [card, badge, controls] = await Promise.all(['#inspector', '.badge', '.controls'].map(s => page.locator(s).boundingBox()));
    console.log(width, height, card, badge, controls);
    assert(card.x + card.width <= badge.x || badge.y + badge.height <= card.y);
    assert(badge.x + badge.width <= controls.x);
  }
} finally { await browser.close(); }

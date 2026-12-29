// Pictures from the street, beside the photographs they are to match:
//   node scripts/fronts/look.mjs <url of the dev server> <folder for the pictures> <spots.json> [names,…]
// spots.json: { "name": { "x": 11, "z": -261, "az": 140, "pitch": 0.35, "season": "summer", "clock": 15, "photo": "/path/of/photo.jpg" }, … }
// x, z, az come from `run.mjs houses`; pitch is in radians, upwards positive. With `photo` there is also <name>-beside.png: photo | ours.
// Add ?x=-20&z=-290&around=260 to the address and only that part of the city is built, which is a lot faster.
// PLAYWRIGHT: a folder that has playwright-core; CHROMIUM: the browser. Errors of the page and of its shaders are printed.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { extname } from 'node:path';
const { chromium } = createRequire(process.env.PLAYWRIGHT ?? import.meta.url)('playwright-core');
const [url, out, file, only] = process.argv.slice(2);
const spots = JSON.parse(fs.readFileSync(file, 'utf8'));
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM ?? '/usr/bin/chromium', headless: true, args: ['--use-angle=gl-egl', '--enable-gpu', '--ignore-gpu-blocklist'] });
let bad = false;
try {
  const page = await browser.newPage({ viewport: { width: 1000, height: 660 } });
  // Macs have 16 textures for a shader; more of them has to fail here as well
  await page.addInitScript(() => {
    const was = WebGL2RenderingContext.prototype.linkProgram;
    WebGL2RenderingContext.prototype.linkProgram = function (p) {
      was.call(this, p);
      let n = 0;
      for (let i = 0; i < this.getProgramParameter(p, this.ACTIVE_UNIFORMS); i++) { const u = this.getActiveUniform(p, i); if (/SAMPLER/.test(Object.keys(WebGL2RenderingContext).find((k) => WebGL2RenderingContext[k] === u.type && /SAMPLER/.test(k)) ?? '')) n += u.size; }
      if (n > 16) console.error(`Shader Error: ${n} textures, a Mac has 16`);
    };
  });
  const said = new Set(), say = (t) => { if (!said.has(t.slice(0, 80))) { said.add(t.slice(0, 80)); console.log(t.slice(0, 600)); bad = true; } };
  page.on('pageerror', (e) => say(e.message));
  page.on('console', (m) => m.type() === 'error' && say(m.text()));
  await page.goto(url);
  await page.waitForFunction(() => window.__tinyWien?.sections.whole, null, { timeout: 240000 });
  await page.addStyleTag({ content: 'body > :not(#canvas-wrap){visibility:hidden!important}' });
  for (const [name, s] of Object.entries(spots)) {
    if (only && !only.split(',').includes(name)) continue;
    await page.evaluate((s) => {
      const t = window.__tinyWien;
      t.setSeason(s.season ?? 'summer');
      t.setWeather(s.weather ?? 'clear');
      t.setClock(s.clock ?? 14);
      if (t.walk.on) t.setWalk(false);
      t.setWalk(true, s.x, s.z, (s.az * Math.PI) / 180);
    }, s);
    // fine shapes come one by one
    await page.waitForTimeout(5000);
    await page.evaluate((s) => { window.__tinyWien.walk.pitch = s.pitch ?? 0.2; }, s);
    await page.waitForTimeout(600);
    const png = await page.screenshot({ path: `${out}/${name}.png` });
    if (s.photo) {
      const two = await browser.newPage({ viewport: { width: 2100, height: 660 } });
      const src = (b, type) => `data:image/${type};base64,${b.toString('base64')}`;
      await two.setContent(`<body style="margin:0;background:#fff"><div id="b" style="display:inline-flex;gap:8px"><img height="660" src="${src(fs.readFileSync(s.photo), extname(s.photo).slice(1).toLowerCase().replace('jpg', 'jpeg'))}"><img height="660" src="${src(png, 'png')}"></div></body>`);
      await two.locator('#b').screenshot({ path: `${out}/${name}-beside.png` });
      await two.close();
    }
    console.log(name);
  }
} finally {
  await browser.close();
}
process.exit(bad ? 1 : 0);

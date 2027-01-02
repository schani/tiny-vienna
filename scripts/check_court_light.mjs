// node scripts/check_court_light.mjs — incident light on a neutral surface.
// The sources use scene irradiance, except for the passage fixtures, which
// add radiance after Lambert shading. Multiply those by pi to recover lux.
// Pass a build URL to check the post-camera image in Chromium too.
import { createRequire } from 'node:module';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { sampleCourt, scenes } from './court_samples.mjs';
import assert from 'node:assert/strict';
import { height, lookAt, sunAt } from '../src/render/sky.ts';
import { ceiling } from '../src/geometry/portalSection.ts';

const read = name => readFileSync(new URL('../src/' + name, import.meta.url), 'utf8');
const ways = JSON.parse(read('geometry/throughWays.json'));
const shader = read('render/shading.ts'), lamps = read('geometry/passageLight.ts'), caseLight = read('geometry/teaFloor.ts');
const Y = ({ r, g, b }) => .2126 * r + .7152 * g + .0722 * b;
const rgb = ([r, g, b]) => Y({ r, g, b });
const sun = sunAt('summer', 15), sky = lookAt(height(sun), { rain: 0, snow: 0, fog: 0 });
assert.ok(height(sun) > 45);
const unit = Number(read('render/sky.ts').match(/\[45, ([\d.]+),/)[1]) * 1000;
const open = (Y(sky.sun) * sky.sunPower * sun.y + Y(sky.skyLight) * sky.skyPower) * unit;
const portals = (Y(sky.horizon) + Y(sky.zenith)) * Math.PI * unit;
const numbers = (s, re) => s.match(re).slice(1).map(Number);
const [fixture] = numbers(lamps, /else hallFill .*?mix\(1\.,([.\d]+),hallDay\)/);
const [ambient, facing] = numbers(lamps, /float sky = ([.\d]+) \+ ([.\d]+)\*incidence/);
const [caseSky, caseUp] = numbers(caseLight, /gSkyPower \* \(([.\d]+) \+ ([.\d]+)\*up/);
const [stock, pendant] = numbers(caseLight, /casePower = mix\(1\.,([.\d]+),teaDay\), pendantPower = mix\(1\.,([.\d]+),teaDay\)/);
const [bounce] = numbers(lamps, /max\(0\.,gSolar.y\) \* ([.\d]+)/);
const paving = rgb([sky.sun.r, sky.sun.g*.9, sky.sun.b*.77]) * sky.sunPower * sun.y * bounce * Math.PI * unit;
const paint = rgb(numbers(shader, /returnLight = incident \* vec3\( ([.\d]+), ([.\d]+), ([.\d]+) /));
const [returnBase, returnBand] = numbers(shader, /returnLight = .*\* \( ([.\d]+) \+ ([.\d]+) \* band/);
const court = opening => open * paint * (returnBase + returnBand * Math.sqrt(opening));
const strip = rgb(numbers(caseLight, /casePower \* diffuseColor.rgb \* vec3\(([.\d]+),([.\d]+),([.\d]+)\)/));
const shop = strip * Math.PI * unit * stock / (1 + .75 * (2.42 - 1.82) ** 2);
const bulb = rgb(numbers(lamps, /hallDay\) \* vec3\(([.\d]+),([.\d]+),([.\d]+)\)/));
const check = (name, lx, low, high) => {
  console.log(name, Math.round(lx), 'lx');
  assert.ok(lx >= low && lx <= high, name + ' outside ' + low + '–' + high + ' lx');
};
check('Open horizontal', open, 80000, 100000);
for (const opening of [.004, .025, .07]) check('Court wall, opening ' + opening, court(opening), 1000, 5000);
check('Tea display at 1.82 m', shop, 500, 1000);
for (const way of ways.filter(w => ['domherren', 'singer', 'orderGate', 'tea'].includes(w.finish))) {
  const { path, width, finish } = way, a = path[0], b = path.at(-1);
  const length = Math.hypot(a[0] - b[0], a[1] - b[1]);
  let lx;
  if (finish === 'tea') {
    const pool = rgb(numbers(caseLight.split('float poolTea =')[1], /pendantPower \* vec3\(([.\d]+),([.\d]+),([.\d]+)\)/));
    const pitch = (length - 1.36) / 4, h = ceiling(way) - .852 - .23;
    const rows = rgb(numbers(caseLight, /shelf \* vec3\(([.\d]+),([.\d]+),([.\d]+)\)/));
    lx = rows * 2 * Math.PI * unit / (1 + ((width-.288)/2/2.42)**2)
       + pool * pendant * Math.PI * unit * (1 + (pitch / 2 / h) ** 2) ** -1.5
       + portals * (caseSky + caseUp) * 2 / (1 + Math.PI * (length / 2) ** 2 / ((width - .288) * h));
  } else {
    // Side wall at mid-height, facing the central pendant.
    const segment = Math.floor((path.length - 1) / 2);
    const [x, z] = path[segment], [u, v] = path[segment + 1];
    const span = Math.hypot(u - x, v - z), nx = (v - z) / span, nz = (x - u) / span;
    const wx = (x + u - nx * width) / 2, wz = (z + v - nz * width) / 2;
    const h = finish === 'domherren' ? 2.813 : ceiling(way) - (path.length === 2 ? .49 : .08);
    const spots = (finish === 'singer' ? [.15, .5, .85] : [1/6, .5, 5/6]).map((s, i) => {
      const k = path.length === 2 ? 0 : i;
      return path[k].map((val, j) => val + (path[k + 1][j] - val) * (path.length === 2 ? s : .5));
    });
    const depth = Math.max(0, Math.min(...[a,b].map(([x,z], i) => {
      const dx = spots[2*i][0] - x, dz = spots[2*i][1] - z;
      return ((wx-x)*dx + (wz-z)*dz) / Math.hypot(dx,dz);
    })));
    const cover = 1 - 1 / (1 + (depth / (.64 * width))**2);
    lx = [a, b, ...spots].reduce((sum, [x, z], i) => {
      const dx = x - wx, dz = z - wz, d2 = dx*dx + dz*dz + ((i < 2 ? 1.6 : h) - 1.5) ** 2;
      const cos = Math.max(0, (dx*nx + dz*nz) / Math.sqrt(d2));
      return sum + (i < 2 ? cover * (portals * (ambient + facing*cos) / (1 + Math.PI * d2 / (width*h))
        + paving / (1 + d2/(width*h))**2)
        : Math.PI * unit * bulb * fixture * (.28 + .72*cos) / (.85 + d2));
    }, 0);
  }
  if (finish === 'tea') check(finish, lx, 300, 600);
  else check(finish, lx, 50, 350);
  assert.ok(court(.025) > shop && shop > lx);
  console.log('Court / passage / shop', (court(.025)/lx).toFixed(1), '1', (shop/lx).toFixed(1));
}
assert.ok(sunAt('summer', 21).y < 0);
for (const s of [caseLight, lamps]) assert.match(s, /Day = smoothstep\(0\.,.20,gSolar.y\)/);

// NODE_PATH must include playwright-core. Use the actual shipped materials,
// worker, light grid, camera and output transfer function at Mac pixel density.
if (process.argv[2]) {
  const { chromium } = createRequire(import.meta.url)('playwright-core');
  const profile = mkdtempSync(join(tmpdir(), 'court-light-'));
  let browser;
  try {
    browser = await chromium.launchPersistentContext(profile, {
      executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
      args: ['--use-angle=gl-egl', '--enable-gpu', '--ignore-gpu-blocklist'],
      viewport: { width: 1000, height: 700 }, deviceScaleFactor: 2,
    });
    const page = browser.pages()[0] || await browser.newPage();
    const failures = [];
    page.on('pageerror', e => failures.push(e.message));
    await page.goto(new URL('/?x=247&z=-208', process.argv[2]).href, { waitUntil: 'commit' });
    await page.waitForFunction(() => document.body?.dataset.ready === '1', null, { timeout: 90000 });
    for (const [name, x, z, angle, regions] of scenes) {
      await page.evaluate(([x,z,angle]) => {
        const T = window.__tinyWien;
        T.setSeason('summer');
        T.setClock(15);
        if (T.walk.on) T.setWalk(false);
        T.setWalk(true, x, z, angle * Math.PI / 180);
        T.walk.pitch = -2 * Math.PI / 180;
      }, [x,z,angle]);
      await page.waitForTimeout(2750);
      await page.evaluate(() => window.__tinyWien.pipeline.adapt(100));
      const drawn = await page.evaluate(sampleCourt, regions);
      console.log(name, 'median L*', drawn);
      const limits = {
        wall: name === 'dom5a-in-15' ? [45,88] : [25,58], paving: [14,40], court: name === 'dom5a-in-15' ? [56,90] : [70,98], arch: [9,40],
        floor: [40,65], street: [75,98], vault: [25,70], facade: [40,65], display: [15,50],
      };
      for (const [key, value] of Object.entries(drawn)) {
        const [lo, hi] = limits[key];
        if (!(value >= lo && value <= hi)) failures.push(name + ' ' + key + ' L* ' + value + ' outside ' + lo + '–' + hi);
      }
    }
    assert.deepEqual(failures, []);
  } finally {
    await browser?.close();
    rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
  }
}

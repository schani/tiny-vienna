// node scripts/check_court_light.mjs — incident light on a neutral surface.
// The sources use scene irradiance, except for the passage fixtures, which
// add radiance after Lambert shading. Multiply those by pi to recover lux.
import { readFileSync } from 'node:fs';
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
const [mouth, fixture] = numbers(lamps, /if \(i<2\) hallFill .*?mix\(1\.,([.\d]+),hallDay\)[\s\S]*?else hallFill .*?mix\(1\.,([.\d]+),hallDay\)/);
const [stock, pendant] = numbers(caseLight, /casePower = mix\(1\.,([.\d]+),teaDay\), pendantPower = mix\(1\.,([.\d]+),teaDay\)/);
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
    const pool = rgb(numbers(caseLight, /pendantPower \* vec3\(([.\d]+),([.\d]+),([.\d]+)\)/));
    const pitch = (length - 1.36) / 4, h = ceiling(way) - .852 - .23;
    lx = pool * pendant * Math.PI * unit * (1 + (pitch / 2 / h) ** 2) ** -1.5
       + portals * numbers(caseLight, /gSkyPower \* ([.\d]+) \* \(aperture/)[0] * 2 / (1 + (length / 2) ** 2 / (4.4 * (width / 2 - .144)));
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
    lx = [a, b, ...spots].reduce((sum, [x, z], i) => {
      const dx = x - wx, dz = z - wz, d2 = dx*dx + dz*dz + ((i < 2 ? 1.6 : h) - 1.5) ** 2;
      const cos = Math.max(0, (dx*nx + dz*nz) / Math.sqrt(d2));
      return sum + (i < 2 ? portals * mouth * (.09 + .18*cos) / (1 + d2 / (2.2*width))
        : Math.PI * unit * bulb * fixture * (.28 + .72*cos) / (.85 + d2));
    }, 0);
  }
  check(finish, lx, 50, 200);
  assert.ok(court(.025) > shop && shop > lx);
  console.log('Court / passage / shop', (court(.025)/lx).toFixed(1), '1', (shop/lx).toFixed(1));
}
assert.ok(sunAt('summer', 21).y < 0);
for (const s of [caseLight, lamps]) assert.match(s, /Day = smoothstep\(0\.,.20,gSolar.y\)/);

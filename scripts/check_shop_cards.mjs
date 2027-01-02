// Exercise real trim, menu, vacancy and ironwork builders without a browser.
import { strict as assert } from 'node:assert';
import { build } from 'esbuild';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const dir = mkdtempSync(join(tmpdir(), 'cards-'));
const drawn = [],
  cards = [];
globalThis.onTypeset = (lines) => cards.push(...lines);
const context = new Proxy(
  {
    fillText(text) {
      drawn.push(text);
    },
    getImageData(x, y, w, h) {
      return { data: new Uint8ClampedArray(w * h * 4) };
    },
    measureText(text) {
      return {
        width: 56 * text.length,
        actualBoundingBoxLeft: 0,
        actualBoundingBoxRight: 56 * text.length,
        actualBoundingBoxAscent: 70,
        actualBoundingBoxDescent: 20,
      };
    },
  },
  { get: (target, k) => target[k] ?? (() => ({ addColorStop() {} })) },
);
globalThis.document = { createElement: () => ({ getContext: () => context, style: {} }) };
globalThis.Path2D = class {};
try {
  const outfile = join(dir, 'shop.mjs');
  await build({
    stdin: {
      resolveDir: process.cwd(),
      contents: "export {buildShopfronts} from './src/geometry/shopfronts'; export {Color} from 'three'",
    },
    outfile,
    bundle: true,
    format: 'esm',
    platform: 'node',
    plugins: [
      {
        name: 'capture',
        setup(b) {
          b.onLoad({ filter: /\/shopfronts\.ts$/ }, ({ path }) => ({
            loader: 'ts',
            contents: readFileSync(path, 'utf8').replace(
              'const letters = createLetterAtlas(pendingText);',
              'globalThis.onTypeset(pendingText); const letters = createLetterAtlas(pendingText);',
            ),
          }));
        },
      },
    ],
  });
  const { buildShopfronts, Color } = await import(pathToFileURL(outfile));
  const jobs = ['restaurant', 'cafe', 'vacant', null].map((display, i) => ({
    bIdx: i,
    ax: 0,
    az: i * 5,
    bx: 3.6,
    bz: i * 5,
    street: '',
    roadKind: 'residential',
    archetype: 'palais',
    gfTop: 4,
    hash: i,
    pois: display
      ? [{ s: 1.8, poi: { name: i === 0 ? 'Gasthaus am Markt' : 'Café am Platz', kind: display, cat: 'amenity', street: '', osm: '', b: String(i), brand: '', hn: '' } }]
      : [],
    style: { display, frame: 'wood', letters: 'fascia', noDoor: false },
    portalS: null,
    houseNumber: '',
    wallCol: new Color('#eee'),
    arched: false,
  }));
  const { group } = buildShopfronts(jobs, []);
  for (const text of ['Gasthaus am Markt', 'Café am Platz', 'Wiener Küche', 'Beispielkarte · Allergene bitte im Haus erfragen', 'Kaffee & Mehlspeisen', 'Auskunft im Haus', 'Zu vermieten', 'Geschäftslokal']) {
    assert(!drawn.includes(text), 'Canvas lettering: ' + text);
    assert(
      cards.some((row) => row.text === text),
      'Missing type: ' + text,
    );
  }
  assert.equal(cards.filter((row) => row.text.endsWith(' €')).length, 24);
  for (const row of cards) assert(row.size > 0 && row.foot?.every(Number.isFinite), row.text);
  const bars = group.getObjectByName('window-grilles');
  assert(bars && bars.userData.fine > 0 && bars.userData.fine < 1 / 9);
  bars.geometry.computeBoundingBox();
  const { min, max } = bars.geometry.boundingBox;
  assert(max.z - min.z > 0.03 && max.y - min.y >= 1.88 && min.y >= 1.11 && min.y <= 1.14);
  // The fixture has a 1.5 m opening centred on x=1.8, from y=1.1 to 3.
  // Test each rail, not just the bounding box, for purchase in both jambs.
  const positions = bars.geometry.getAttribute('position');
  const rails = new Map(), uprights = new Set();
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i), y = positions.getY(i);
    if (x < 1.03 || x > 2.57) rails.set(y, (rails.get(y) ?? 0) | (x < 1.8 ? 1 : 2));
    if (y > 3) uprights.add(x);
  }
  assert(rails.size >= 6 && [...rails.values()].every((ends) => ends === 3), 'free end on a cross rail');
  assert.equal(uprights.size / 2, 14, 'expected 11 cm centres');
  console.log(cards.length, 'lines, 24 prices, projected grille depth', Math.round((max.z - min.z) * 1000), 'mm');
} finally {
  rmSync(dir, { recursive: true, force: true });
}

// node scripts/check_signs.mjs --menus exercises every ordinary and hero
// shopfront. Before individual menus there were 19 cards and two designs.
const sites = [];
export function instrument(src) {
  globalThis.siteMenu = (x, z, name, columns) => sites.push({ x, z, name, dishes: columns.flat().map(([dish]) => dish) });
  const line = 'const columns = menuFor(x, z, cafe);';
  assert(src.includes(line));
  return src.replace(line, line + ' globalThis.siteMenu(x, z, name, columns);');
}
export function reportMenus() {
  const designs = new Map();
  const pool = new Set();
  for (const site of sites) {
    assert(site.name && site.dishes.length === 12 && new Set(site.dishes).size === 12, JSON.stringify(site));
    for (const dish of site.dishes) pool.add(dish);
    const key = site.dishes.slice().sort().join('|');
    const nearby = designs.get(key) ?? [];
    for (const other of nearby) assert(Math.hypot(other.x - site.x, other.z - site.z) >= 100, site.name + ' repeats ' + other.name);
    nearby.push(site);
    designs.set(key, nearby);
  }
  console.log(sites.length, 'menu cases,', designs.size, 'distinct selections,', pool.size, 'dishes on display');
  assert(sites.length >= 19 && designs.size >= 19);
}

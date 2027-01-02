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
      ? [{ s: 1.8, poi: { name: 'Test', kind: display, cat: 'amenity', street: '', osm: '', b: String(i), brand: '', hn: '' } }]
      : [],
    style: { display, frame: 'wood', letters: 'fascia', noDoor: false },
    portalS: null,
    houseNumber: '',
    wallCol: new Color('#eee'),
    arched: false,
  }));
  const { group } = buildShopfronts(jobs, []);
  for (const text of ['Wiener Küche', 'Wiener Schnitzel', 'Kaffee & Mehlspeisen', 'Einspänner', 'Zu vermieten', 'Geschäftslokal']) {
    assert(!drawn.includes(text), 'Canvas lettering: ' + text);
    assert(
      cards.some((row) => row.text === text),
      'Missing type: ' + text,
    );
  }
  assert.equal(cards.filter((row) => row.text.endsWith(' €')).length, 14);
  for (const row of cards) assert(row.size > 0 && row.foot?.every(Number.isFinite), row.text);
  const bars = group.getObjectByName('window-grilles');
  assert(bars && bars.userData.fine > 0 && bars.userData.fine < 1 / 9);
  bars.geometry.computeBoundingBox();
  const { min, max } = bars.geometry.boundingBox;
  assert(max.z - min.z > 0.03 && max.y - min.y >= 1.89);
  console.log(cards.length, 'lines, 14 prices, projected grille depth', Math.round((max.z - min.z) * 1000), 'mm');
} finally {
  rmSync(dir, { recursive: true, force: true });
}

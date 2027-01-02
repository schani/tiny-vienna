// node scripts/check_rooms.mjs [older-shopRooms.ts]
// Requires esbuild, a C compiler and Mesa EGL/GLES3. No browser or city server.
// Render the actual map shader in software, including the same deferred calls
// for the walls, display and hall. The reference traverses at most 2 mm per step.
import { build } from 'esbuild';
import { GROUND, groundFiles, layGround } from './relief.mjs';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const dir = mkdtempSync(join(tmpdir(), 'shop-rays-'));
const file = 'src/geometry/shopRooms.ts';
const read = name => readFileSync(name, 'utf8');
const source = read(file);
const tested = process.argv[2] ? read(process.argv[2]) : source;

// Collect the rooms actually requested, including the hand-built fronts.
async function district() {
  const outfile = join(dir, 'buildings.mjs');
  await build({
    stdin: {
      resolveDir: process.cwd() + '/src',
      contents: GROUND + `export {buildBuildings} from './geometry/buildings';
        export {buildHeroShopfronts} from './geometry/heroShopfronts';
        export {ROOMS, roomOf} from './geometry/shopRooms';
        export {openRoofs} from './geometry/houseWorks';
        export {FRONTS} from './geometry/fronts';
        export {PIECES} from './geometry/fronts/pieces';
        export {painted} from './palette';`,
    },
    bundle: true, platform: 'node', format: 'esm', outfile,
    plugins: [await groundFiles(process.cwd()), { name: 'capture', setup(api) {
      api.onLoad({ filter: /shopfronts\.ts$/ }, ({ path }) => ({
        loader: 'ts', contents: read(path).replace('const dark = stoneFrame && luma(fc) < 0.32;',
          '$& if (dark) globalThis.polished.push([F.p(nm, 0, 0), label, fc.toArray()]);'),
      }));
      api.onLoad({ filter: /shopRooms\.ts$/ }, () => ({
        loader: 'ts', contents: source.replace('const ROOMS:', 'export const ROOMS:')
          .replace('const cm =', 'globalThis.capture?.(kind, unit, code); const cm ='),
      }));
    } }],
  });
  const rooms = new Map();
  globalThis.polished = [];
  globalThis.capture = (kind, unit, code) => {
    if (!unit.model) rooms.set([kind, unit.seed, unit.width].join(), { kind, code: code & 0x3fffff, ...unit });
  };
  globalThis.Path2D = class {};
  const flat = new Uint8ClampedArray(4 * 2048 * 2048).fill(92);
  const context = new Proxy({ getImageData: (x, y, width, height) => ({ width, height, data: flat }), measureText: () => ({ width: 50, actualBoundingBoxLeft: 0,
    actualBoundingBoxRight: 50, actualBoundingBoxAscent: 60, actualBoundingBoxDescent: 20 }) },
    { get: (t, k) => t[k] ?? (() => ({ addColorStop() {}, data: [] })) });
  globalThis.window = { innerWidth: 1000, innerHeight: 1000 };
  globalThis.document = { createElement: () => ({ getContext: () => context, style: {} }), createElementNS: () => ({ style: {} }) };
  const city = await import(pathToFileURL(outfile));
  const json = name => JSON.parse(read('public/data/' + name + '.json'));
  globalThis.fetch = async url => new Response(readFileSync(join('public', url)));
  const { files } = await layGround(city, process.cwd());
  const data = json('innere-stadt'), roads = json('roads-detail'), shops = json('shops');
  city.correct(data, roads);
  const roofs = city.openRoofs(Uint8Array.from(readFileSync('public/data/roofs.bin')).buffer, json('ridges'));
  const { records } = city.recordsOf(data, roads.context, json('context-meta'), roofs);
  const replaced = new Set([...Object.values(JSON.parse(read('src/geometry/replaced.json'))).flat(), ...files.flatMap(([, f]) => f.replaces)]);
  const facades = city.painted(json('facades'));
  const fronts = { fronts: city.FRONTS, pieces: city.PIECES, brought: new Set([...city.FRONTS.values()].flatMap(f => f.parts ?? [])) };
  // Dark metal beside glazing can look like granite. Count the two
  // materials separately and check that metal gets the street reflection.
  const metal = new Set();
  function frames(group) {
    group.traverse(o => {
      if (o.material?.defines?.G_SHEET === undefined) return;
      if (o.material.defines.G_PANES === undefined) throw Error('Missing metal reflection');
      const { aBld, color, normal, position } = o.geometry.attributes;
      if (!aBld) return;
      for (let i = 0; i < position.count; i += 3) {
        if (position.getY(i) > 5 || Math.abs(normal.getY(i)) >= .45) continue;
        if (Math.max(color.getX(i), color.getY(i), color.getZ(i)) >= .08) continue;
        metal.add(aBld.getX(i) - 1);
      }
    });
  }
  frames(city.buildHeroShopfronts(data.buildings, shops, b => replaced.has(b.id), []));
  const index = new Map(records.map((b, i) => [b, i]));
  for (let i = 0; i < data.buildings.length; i += 20) {
    frames(city.buildBuildings(records, b => replaced.has(b.id) || index.get(b) < i || index.get(b) >= i + 20, shops, roofs, facades, fronts).group);
  }
  console.log(metal.size, 'building IDs with dark metal below five metres');
  if (process.env.LIST_GRANITE) console.log(JSON.stringify([...metal].map(i => records[i]?.id)));
  const granite = globalThis.polished.filter(([, , rgb]) => Math.min(...rgb) > .58 * Math.max(...rgb));
  console.log(globalThis.polished.length, 'polished shopfronts,', granite.length, 'with granite frames');
  if (!metal.size || !granite.length) throw Error('Missing shop frame material');
  if (process.env.LIST_GRANITE) console.log(JSON.stringify(granite));
  delete globalThis.polished;
  delete globalThis.capture;
  const samples = [];
  for (const kind of Object.keys(city.ROOMS)) {
    for (let j = 0; j < 32; j++) {
      const unit = { seed: (j + .5) / 32, width: 6, from: 0 };
      const {room} = city.roomOf(kind, 2, 3, 0, 0, unit, [0, 6], false);
      samples.push({kind, code: room[2], ...unit});
    }
  }
  return { all: [...rooms.values()], samples };
}

const rail = r => (r.code >> 4 & 15) === 4 && r.width >= 2.8 &&
  ((r.code >> 8 & 15) === 5 || (r.code >> 12 & 15) === 5);
const slice = (s, a, b) => {
  const begin = s.indexOf(a), end = s.indexOf(b, begin);
  if (begin < 0 || end < 0) throw Error('Room shader changed near ' + a);
  return s.slice(begin, end);
};
function shader(s, cases, fine) {
  // In the slow reference evaluate the wall rack immediately, so that even
  // a regression in the hall's deferred selection cannot hide it in both.
  if (fine) {
    const flush = slice(s, '  if ( qClothes ) sClothes(', '\n');
    const hall = '  // the middle of the room';
    if (!s.includes(hall)) throw Error('Cannot locate wall/hall boundary');
    s = s.replace(hall, flush + '\n  qClothes = false;\n' + hall);
  }
  return `#version 300 es
precision highp float;
precision highp int;
out vec4 result;
${slice(s, 'int sGoods', 'vec3 sTint')}
const vec3 rooms[${cases.length}] = vec3[](
  ${cases.map(r => 'vec3(' + [r.code, r.seed, r.width].join(', ') + ')').join(',\n  ')}
);
void main() {
  int row = int(gl_FragCoord.y);
  vec3 config = rooms[row / 8];
  int code = int(config.x);
  vec4 vShop = vec4(.15, config.z, config.y, floor(config.z * 100.));
  vec2 size = vec2(config.z, 2.75);
  bool empty = (row & 1) == 0;
  ${slice(s, '  sGoods = code &', '\n}')}
  ${slice(s, '  sSeed = abs(vShop.z);', '  vec3 into =')}
  // Eight near/far and oblique views through a clear door or a stocked window.
  float u = gl_FragCoord.x / 24.;
  float h = fract(gl_FragCoord.x * .61803 + float(row & 7) * .27);
  float x = (row & 2) == 0 ? .19 : .81;
  vec3 origin = vec3(x * sBox.x, 1.62, 0.);
  vec3 target = vec3(u * sBox.x, h * 2.9, sBox.z);
  if ((row & 4) == 0) target.xz = vec2(x < .5 ? 0. : sBox.x, u * sBox.z);
  vec3 way = normalize(target - origin);
  float end = length(target - origin);
  if (way.y > 0.) end = min(end, (sBox.y-origin.y)/way.y);
  float px = .0005;
  int most = ${fine ? '32768' : slice(s, '  int most = ', ', stage =').slice('  int most = '.length)};
  float t = 0.;
  for (int i = 0; i <= most; ++i) {
    sWay = way;
    sRay = sSight = t < end;
    sTo = sRay ? way : vec3(0.);
    float d = sMap(origin + way*t);
    if (${fine === 'solid' ? 'sNear <= 0.' : fine ? 'sNear <= .0025' : 'sNear < .0015'} || t >= end || i == most) {
      float mm = floor(t * 1000.);
      // Distinguish suspended cloth from shirts worn by mannequins.
      float surface = sId == 2. && (sAt.x < 0. || sAt.z == 9.) && sHall == 4 ? 32. : sId;
      result = vec4(surface, floor(mm/256.), mod(mm,256.), i == most && sNear >= .0015 && t < end ? 1. : 0.) / 255.;
      return;
    }
    t = min(end, t + ${fine ? '.002' : 'd'});
  }
}`;
}

function draw(s, cases, fine) {
  const result = execFileSync(join(dir, 'probe'), ['24', String(cases.length * 8)], {
    input: shader(s, cases, fine),
    env: { ...process.env, EGL_PLATFORM: 'surfaceless', LIBGL_ALWAYS_SOFTWARE: '1', LP_NUM_THREADS: '3' },
  });
  if (result.length !== cases.length * 8 * 24 * 4) throw Error('Incomplete room probe');
  return result;
}

// Sample the middle of each occupied hanger cell in 256 generated racks.
// Read the actual cut, dye and print chosen by the production distance field.
function wardrobe(s) {
  const code = `#version 300 es
precision highp float;
precision highp int;
out vec4 result;
${slice(s, 'int sGoods', 'vec3 sTint')}
void main() {
  float slot = floor(gl_FragCoord.x) - 7.;
  vec4 rack = sHash(vec2(gl_FragCoord.y, 2.));
  sNear = sSafe = 9.;
  qBarOff = qBarAlong = 0.;
  qBar = vec3(.68, 1.45, .11);
  qPrintSide = 1.;
  sClothes(vec3((slot + .5) * .096, 1.10, .05), .68, 1.45, rack);
  float style = -sAt.x - 1.;
  result = sId == 2. ? vec4(floor(style / 16.) / 255., mod(floor(style),16.) / 255., fract(style), 1.) : vec4(0.);
}`;
  const pixels = execFileSync(join(dir, 'probe'), ['14', '256'], {
    input: code, env: { ...process.env, EGL_PLATFORM: 'surfaceless', LIBGL_ALWAYS_SOFTWARE: '1', LP_NUM_THREADS: '3' },
  });
  let pieces = 0, patterned = 0;
  for (let row = 0; row < 256; row++) {
    const cuts = new Set(), dyes = new Set();
    for (let column = 0; column < 14; column++) {
      const i = (row * 14 + column) * 4;
      if (!pixels[i+3]) continue;
      cuts.add(pixels[i]);
      dyes.add(pixels[i+1]);
      pieces++;
      if (pixels[i+2] > 204) patterned++;
    }
    if (cuts.size < 2 || dyes.size < 2) throw Error('Uniform rack ' + row);
  }
  console.log({ pieces, patterned });
  if (patterned < .15 * pieces || patterned > .25 * pieces) throw Error('Unexpected pattern frequency');
}

try {
  const { all, samples } = await district();
  const racks = all.filter(rail);
  const covered = new Set();
  const types = samples.filter(r => {
    const keys = [r.kind, ...[0, 4, 8, 12, 16, 19].map((shift, i) =>
      i + '/' + (r.code >> shift & [15, 15, 15, 15, 7, 3][i]))];
    if (keys.every(k => covered.has(k))) return false;
    keys.forEach(k => covered.add(k));
    return true;
  });
  console.log(all.length, 'procedural units,', racks.length, 'overlapping rack layouts,', types.length, 'representative rooms');
  execFileSync('cc', ['scripts/room_probe.c', '-o', join(dir, 'probe'), '-lEGL', '-lGLESv2']);
  wardrobe(source);
  for (const cases of [types, racks]) {
    if (!cases.length) throw Error('Missing test cases');
    // The shipped marcher accepts a surface within 1.5 mm. At grazing incidence
    // the first point inside the solid can be much farther down the ray.
    // Bracket it with a second reference expanded by that tolerance plus
    // one half-step. Reject hits outside this interval by more than 1 cm.
    const hits = draw(tested, cases, false), ref = draw(tested, cases, 'solid'), near = draw(tested, cases, 'near');
    let missed = 0, extra = 0, exhausted = 0, missingCloth = 0;
    const failures = new Set(), kinds = {};
    for (let i = 0; i < hits.length; i += 4) {
      const delta = (hits[i+1]-ref[i+1])*256 + hits[i+2]-ref[i+2];
      if (hits[i+3] || ref[i+3] || near[i+3]) exhausted++;
      if ((near[i+1]-hits[i+1])*256 + near[i+2]-hits[i+2] > 10) extra++;
      if (delta <= 10) continue;
      missed++;
      kinds[ref[i]] = (kinds[ref[i]] || 0) + 1;
      if (ref[i] === 32 && rail(cases[Math.floor(i/768)])) {
        missingCloth++;
        failures.add(Math.floor(i/768));
      }
    }
    console.log({ rays: hits.length / 4, missed, extra, exhausted, missingCloth, rooms: failures.size, kinds });
    if (missed || extra || exhausted) process.exitCode = 1;
  }
} finally {
  rmSync(dir, { recursive: true, force: true });
}
process.exit(process.exitCode ?? 0);

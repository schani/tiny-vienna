// node --max-old-space-size=330 scripts/check_signs.mjs [--write] after build_street_signs.py and keep_inner.py.
// Render only a narrow elevation around each plate, in the plate's own coordinate system.
import { readFileSync, readdirSync, writeFileSync, rmSync, mkdtempSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { Box3, Ray, Triangle, Vector3 } from 'three';
import { build } from 'esbuild';
import { GROUND, layGround, groundFiles } from './relief.mjs';

// The glyph audit needs the builders and all their computed strings. It
// does not need the depth images or any material or placement changes.
const auditMenus = process.argv.includes('--menus') ? await import('./check_shop_cards.mjs') : null;
const glyphs = process.argv.includes('--glyphs') ? await import('./check_glyphs.mjs') : null;
if (glyphs) {
  globalThis.checkDrawn = glyphs.checkDrawn;
  globalThis.missingCell = glyphs.missingCell;
}
const pictures = process.argv.includes('--pictures') ? await import('./check_pictures.mjs') : null;
const root = process.cwd(),
  dir = mkdtempSync(join(tmpdir(), 'plates-'));
const path = 'public/data/streetscape.json',
  raw = readFileSync(path, 'utf8');
const json = (name) => JSON.parse(readFileSync('public/data/' + name + '.json'));
// --review file.json takes a subset of the current sign tuples for a second
// pass with pedestrian sight lines and a wider search along the wall.
const all = JSON.parse(raw).signs;
// --fit searches for another position on the same front without dropping
// duplicates or trying the separate eight-metre sight-line test.
const fit = process.argv.includes('--fit');
// --strict fails on any obstruction. With --review, also require every
// selected tuple to exist and be visible from all three pedestrian distances.
const strict = process.argv.includes('--strict');
const review = process.argv.includes('--review');
const selected = review ? new Set(JSON.parse(readFileSync(process.argv[process.argv.indexOf('--review') + 1])).map((s) => JSON.stringify(s))) : null;
const signs = review ? all.filter((s) => selected.has(JSON.stringify(s))) : all;
if (strict && selected && (!selected.size || signs.length !== selected.size)) throw Error('Missing survey plates');
const reach = review ? 11 : 3.65,
  mid = review ? 165 : 77;
const log = (...args) => {
  if (process.env.DEBUG) console.error(Math.round(performance.now()), Math.round(process.memoryUsage().rss / 1e6), ...args);
};
// A neutral plaster channel for the rounded corners. The window holes come
// from the sheet's numerical specification below, not the colour texture.
const flat = new Uint8ClampedArray(4 * 2048 * 2048).fill(92);
// Headless canvas for texture-only draws. Use approximate typesetting for glyph
// quads. Raised letters on hand-built fronts are the actual stroke triangles.
const contexts = new Proxy(
  {
    fillText: (text) => glyphs?.checkDrawn('canvas', text),
    strokeText: (text) => glyphs?.checkDrawn('canvas', text),
    createImageData: (width, height) => ({ width, height, data: new Uint8ClampedArray(width * height * 4) }),
    getImageData: (x, y, width, height) => ({ width, height, data: flat }),
    measureText: (s) => (glyphs?.checkDrawn('canvas', s), {
      width: s.length * 58,
      actualBoundingBoxLeft: 0,
      actualBoundingBoxRight: s.length * 58,
      actualBoundingBoxAscent: 70,
      actualBoundingBoxDescent: 20,
    }),
  },
  { get: (t, k) => t[k] ?? (() => ({ addColorStop() {}, data: [] })) },
);
globalThis.Path2D = class {};
globalThis.window = { innerWidth: 1000, innerHeight: 1000 };
globalThis.document = { createElement: () => ({ getContext: () => contexts, style: {} }), createElementNS: () => ({ style: {} }) };
globalThis.fetch = async (u) => new Response(readFileSync(join(root, 'public', u)));
async function geometry() {
  const outfile = join(dir, 'models.mjs');
  const contents =
    GROUND +
    `
    export { openRoofs } from './geometry/houseWorks'; export { buildBuildings } from './geometry/buildings';
    export { buildHeroShopfronts } from './geometry/heroShopfronts';
    export { buildStands } from './geometry/stands';
    export { streetKiosk, kiosk } from './geometry/kiosk';
    export { buildBitzinger } from './geometry/heroes/bitzinger';
    export { Part } from './geometry/heroes/iconicKit';
    export { PIECES } from './geometry/fronts/pieces';
    export { FRONTS } from './geometry/fronts';
    export { painted } from './palette';
    export { tagMesh } from './geometry/cutaway';
    export { recipesOf } from './render/recipes';
    export { setStreetscapeSurfaces, gy, buildLamps } from './geometry/streetscape';
    export { furnitureSpace } from './geometry/ground';
    export { plateHistory } from './geometry/streetPlate';
    export { buildHero } from './geometry/heroWorks';
    export { Group, Matrix4, MeshBasicMaterial, MeshStandardMaterial } from 'three';
    export { PLACES } from 'sign-check:places';
  `;
  const mods = readdirSync('src/geometry/landmarks')
    .filter((f) => f.endsWith('.ts'))
    .map((f) => "'./landmarks/" + f + "':()=>import('./landmarks/" + f + "')")
    .join(',');
  await build({
    stdin: { resolveDir: join(root, 'src'), contents },
    platform: 'node',
    format: 'esm',
    bundle: true,
    splitting: true,
    outdir: dir,
    outExtension: { '.js': '.mjs' },
    entryNames: 'models',
    plugins: [
      await groundFiles(root),
      {
        name: 'surface',
        setup(b) {
          // These are the same places and lazy modules the renderer imports via Vite.
          b.onResolve({ filter: /^sign-check:places$/ }, () => ({ path: 'places', namespace: 'check' }));
          b.onLoad({ filter: /.*/, namespace: 'check' }, () => {
            const body = readFileSync('src/geometry/heroes.ts', 'utf8').match(/const PLACES:[^;]+;/)[0];
            return { loader: 'ts', contents: 'export ' + body };
          });
          b.onLoad({ filter: /\/heroWorks\.ts$/ }, ({ path }) => ({
            loader: 'ts',
            contents: readFileSync(path, 'utf8').replace(/const LANDMARKS = .*;/, 'const LANDMARKS = {' + mods + '};'),
          }));
          // A character can exist in the canvas font but be absent from the
          // specific atlas used for this run of lettering (e.g. CRÊPES).
          if (auditMenus) b.onLoad({ filter: /\/shopfronts\.ts$/ }, ({ path }) => ({
            loader: 'ts', contents: auditMenus.instrument(readFileSync(path, 'utf8')),
          }));
          if (glyphs) b.onLoad({ filter: /\/shopLetters\.ts$/ }, ({ path }) => {
            const src = readFileSync(path, 'utf8');
            if (!src.includes('if (cell) out.push')) throw Error('Cannot instrument shop letter atlas');
            return { loader: 'ts', contents: src.replace('if (cell) out.push',
              "if (!cell && ch.trim()) globalThis.missingCell(s.face, ch, text); if (cell) out.push") };
          });
          if (glyphs) b.onLoad({ filter: /\/hofburgLetters\.ts$/ }, ({ path }) => ({
            loader: 'ts',
            contents: readFileSync(path, 'utf8').replace('const list = [...line]', "globalThis.checkDrawn('roman', line); const list = [...line]"),
          }));
          // Keep ground floors. Skip normals, which are immaterial to a depth test.
          b.onLoad({ filter: /\/iconicKit\.ts$/ }, ({ path }) => ({
            loader: 'ts',
            contents: readFileSync(path, 'utf8')
              .replace('const c = h / 7;', glyphs ? "globalThis.checkDrawn('raised', s); const c = h / 7;" : "m = 'streetInk#ffffff'; const c = h / 7;")
              .replace('mesh.castShadow = kind', "if(kind==='streetInk') mesh.material.userData.streetInk=true; mesh.castShadow = kind")
              .replace('const nor = normals(p)', pictures ? 'const nor = normals(p)' : 'const nor = new Float32Array(p.pos.length)')
              .replace('p.tint.forEach((m, i) => {', 'p.tint.forEach((m, i) => { if (Math.min(pos[i*9+1],pos[i*9+4],pos[i*9+7]) > 7) return;'),
          }));
          b.onLoad({ filter: /\/streetscape\.ts$/ }, ({ path }) => ({ loader: 'ts', contents: readFileSync(path, 'utf8') + '\nexport {gy, buildLamps};' }));
        },
      },
    ],
  });
  const M = await import(outfile);
  const { footprints, files } = await layGround(M, root);
  const city = json('innere-stadt'),
    roads = json('roads-detail'),
    shops = json('shops'),
    facades = M.painted(json('facades'));
  M.correct(city, roads);
  const roofs = M.openRoofs(Uint8Array.from(readFileSync('public/data/roofs.bin')).buffer, json('ridges'));
  const { records: buildings } = M.recordsOf(city, roads.context, json('context-meta'), roofs);
  M.setStreetscapeSurfaces(roads, city.parks);
  M.settle(JSON.parse(raw).off ?? []);
  if (glyphs) {
    let stands = 0;
    const visit = (model) => { model.free(); stands++; };
    visit(M.buildBitzinger(buildings.find(b => b.id === 'w202489567')));
    M.buildStands(buildings, shops, (id, name, ring, front) => {
      const p = new M.Part();
      M.kiosk(p, id, name, ring, front);
      visit(p);
      return [];
    });
    for (const [x, , , , name] of JSON.parse(raw).kiosks) {
      const p = M.streetKiosk(x, name);
      if (p) visit(p);
    }
    console.log(stands, 'stands checked against their letter atlas');
    if (stands < 21) throw Error('Incomplete stand coverage');
  }
  if (!glyphs && !pictures && !auditMenus) {
    prepare(M);
    const lamps = new M.Group();
    const clearings = json('statues').filter(s => s.clear).map(({x,z,clear}) => ({x,z,r:clear}));
    const clear = M.furnitureSpace((x,z) => footprints.at(x,z).some(i => buildings[i].h >= 1), clearings);
    M.buildLamps(lamps, JSON.parse(raw), clear, new M.MeshStandardMaterial(), new M.MeshBasicMaterial({transparent:true}));
    lamps.updateMatrixWorld(true);
    lamps.traverse(o => {
      if (o.name === 'lamps-wall') M.tagMesh(o, (x,z) => footprints.nearest(x,z,2));
    });
    await M.drape(lamps, undefined, true);
    scan(lamps, M, true);
  }
  const replaced = new Set([...Object.values(JSON.parse(readFileSync('src/geometry/replaced.json'))).flat(), ...files.flatMap(([, f]) => f.replaces)]);
  // Keep the lower rows of drawn fronts. Retain global building indices for
  // the terrain lift even though only twelve houses are live at a time.
  const low = new Map(
    [...M.FRONTS].map(([id, f]) => [
      id,
      { ...f, rows: f.rows.filter((r) => r.y[0] < 7), members: f.members.filter((m) => !(typeof m.y === 'number' ? m.y > 8 : m.y?.[0] > 8)) },
    ]),
  );
  const fronts = { fronts: glyphs || auditMenus ? M.FRONTS : low, pieces: M.PIECES, brought: new Set([...M.FRONTS.values()].flatMap((p) => p.parts ?? [])) };
  const near = glyphs || pictures || auditMenus ? buildings.map((_, i) => i) : buildings
    .map((b, i) => {
      for (let j = 0; j < b.outer.length; j++) {
        const [x, z] = b.outer[j],
          [u, v] = b.outer[(j + 1) % b.outer.length];
        const dx = u - x,
          dz = v - z;
        if (
          signs.some(([a, c]) => {
            const t = Math.min(1, Math.max(0, ((a - x) * dx + (c - z) * dz) / (dx * dx + dz * dz)));
            return (a - x - t * dx) ** 2 + (c - z - t * dz) ** 2 < (review ? 121 : 13);
          })
        )
          return i;
      }
      return -1;
    })
    .filter((i) => i >= 0);
  const houses = near.filter((i) => !replaced.has(buildings[i].id));
  log('houses', houses.length, 'replaced', near.length - houses.length);

  const num = new Map(buildings.map((b, i) => [b, i]));
  for (let j = 0; j < houses.length; j += 12) {
    const own = new Set(houses.slice(j, j + 12));
    const { group } = M.buildBuildings(buildings, (b) => !own.has(num.get(b)), shops, roofs, facades, fronts);

    if (glyphs || auditMenus) continue;
    group.updateMatrixWorld(true);
    group.traverse((o) => {
      if (o.isMesh) M.tagMesh(o, (x, z) => footprints.nearest(x, z, 6, own));
    });
    M.raiseBuildings(group, 'house');
    scan(group, M);
  }
  const shop = M.buildHeroShopfronts(city.buildings, shops, (b) => replaced.has(b.id), []);
  if (auditMenus) return;
  if (!glyphs) { M.raiseBuildings(shop, 'landmark'); scan(shop, M); }
  const ids = new Set(near.map((i) => buildings[i].id));

  const tasks = files.filter(([, f]) => f.replaces.some((id) => ids.has(id))).map(([name, f]) => ['landmarks/' + name, f.replaces]);
  for (const [name, [x, z, r]] of Object.entries(M.PLACES)) {
    if (name.startsWith('stephansdom') && !near.some((i) => buildings[i].name.startsWith('Stephansdom'))) continue;
    if (glyphs || pictures || signs.some(([a, b]) => Math.hypot(a - x, b - z) < r + (review ? reach : 3))) tasks.push([name, []]);
  }

  for (const [name, ids] of tasks) {
    const {
      hero: { group },
      own,
    } = await M.buildHero(name, city, buildings, ids);
    const set = new Set(buildings.flatMap((b, i) => (own(b) ? [i] : [])));
    if (glyphs) continue;
    group.updateMatrixWorld(true);
    group.traverse((o) => {
      if (o.isMesh) M.tagMesh(o, (x, z) => footprints.nearest(o.userData.of?.[0] ?? x, o.userData.of?.[1] ?? z, 5, set));
    });
    M.raiseBuildings(group, 'landmark');
    scan(group, M);
  }

  log('done');
}
// 4 cm columns, 3 cm rows. Keep the nearest surface to the street, in millimetres,
// plus two bits for masonry, trim, openings and lettering. No city-sized depth map.
const W = 2 * mid + 1,
  H = 155,
  none = -32768,
  plates = [],
  cells = new Map();
function prepare(M) {
  for (const s of signs) {
    const [x, z, a] = s,
      nx = Math.sin(a),
      nz = Math.cos(a);
    const floor = (x, z) => M.groundHeight(x + 0.09 * nx, z + 0.09 * nz) + M.gy(x + nx, z + nz);
    const old = !!M.plateHistory(x, z, s[3]);
    const halfW = old ? .342 : .462, halfH = old ? .208 : .1535, lift = s[4] ?? 0;
    const p = {
      old, halfW, halfH,
      clear: new Box3(new Vector3(-halfW, lift-halfH, .076), new Vector3(halfW, lift+halfH, 1.6)),
      blocked: new Set(),
      lamps: [],
      triangles: [],
      pavement: (x, z) => M.groundHeight(x, z) + M.gy(x, z),
      s,
      x,
      z,
      nx,
      nz,
      floor,
      y: floor(x, z) + 3.3,
      grid: new Int16Array(W * H).fill(none),
    };
    plates.push(p);
    for (let i = Math.floor((x - reach) / 8); i <= Math.floor((x + reach) / 8); i++)
      for (let j = Math.floor((z - reach) / 8); j <= Math.floor((z + reach) / 8); j++) {
        const key = i * 10000 + j;
        if (!cells.has(key)) cells.set(key, []);
        cells.get(key).push(p);
      }
  }
}
// Texture-defined openings on the ordinary houses. Follow the storey and
// column layout in facadeMaterial.ts, interpolating the wall UVs at each sample.
function glazing(sheet, t, h, k) {
  const [cols, rows, per] = sheet.grid;
  const u = cols * (t[9] + h * (t[11] - t[9]) + k * (t[13] - t[9])),
    v = per * (t[10] + h * (t[12] - t[10]) + k * (t[14] - t[10]));
  const y = Math.floor(v),
    row = rows === 1 ? 0 : rows === 2 ? ((y % 2) + 2) % 2 : y < 0 || y > 90 ? 3 : y < 2 ? y : 2 + (y % 2);
  const [l, b, r, a] = sheet.openings[row];
  return y < 190 && u - Math.floor(u) >= l && u - Math.floor(u) <= r && v - y >= b && v - y <= a;
}
const triangle = new Triangle();
function project(p, t, kind, sheet, lamp) {
  const { x, z, nx, nz, grid } = p;
  const a = (t[0] - x) * nz - (t[2] - z) * nx,
    b = (t[3] - x) * nz - (t[5] - z) * nx,
    c = (t[6] - x) * nz - (t[8] - z) * nx;
  if (review && !fit && Math.min(a, b, c) <= 0.5 && Math.max(a, b, c) >= -0.5) {
    const depth = (j) => (t[j] - x) * nx + (t[j + 2] - z) * nz;
    if (Math.max(depth(0), depth(3), depth(6)) > 0.105 && Math.min(depth(0), depth(3), depth(6)) <= 8.1) p.triangles.push(t.slice(0, 9));
  }
  const l = Math.max(0, Math.ceil(mid + 25 * Math.min(a, b, c))),
    r = Math.min(W - 1, Math.floor(mid + 25 * Math.max(a, b, c)));
  const u = t[1] - p.y,
    v = t[4] - p.y,
    w = t[7] - p.y;
  const bottom = Math.max(0, Math.ceil(37 + Math.min(u, v, w) / 0.03)),
    top = Math.min(H - 1, Math.floor(37 + Math.max(u, v, w) / 0.03));
  const d = (t[0] - x) * nx + (t[2] - z) * nz,
    e = (t[3] - x) * nx + (t[5] - z) * nz,
    f = (t[6] - x) * nx + (t[8] - z) * nz;
  if (Math.max(d, e, f) < -1.8 || Math.min(d, e, f) > 1.6) return;
  // A pipe or an awning seen edge on can fall between all grid samples.
  // Check the complete plate and the space immediately in front of it.
  if (Math.max(d,e,f) >= .076 && Math.min(a,b,c) <= p.halfW && Math.max(a,b,c) >= -p.halfW) {
    triangle.a.set(a,u,d);
    triangle.b.set(b,v,e);
    triangle.c.set(c,w,f);
    if (p.clear.intersectsTriangle(triangle)) p.blocked.add(lamp ? 'lamp' : 'front');
  }
  if (lamp) {
    // Re-check potential replacement positions. A lamp can block a sign
    // but its mast must never become a candidate mounting surface.
    if (Math.min(u,v,w) < 2 && Math.max(u,v,w) > -1.1 && Math.max(d,e,f) >= -1.7 && l <= r)
      p.lamps.push(new Triangle(new Vector3(a,u,d), new Vector3(b,v,e), new Vector3(c,w,f)));
    return;
  }
  if (bottom > top || l > r) return;
  const det = (b - a) * (w - u) - (c - a) * (v - u);
  if (Math.abs(det) < 1e-9) return;
  // A slanting return or the side of a pier cannot carry a plate in this plane.
  if (!kind && Math.hypot((e - d) * (w - u) - (f - d) * (v - u), (e - d) * (c - a) - (f - d) * (b - a)) > 0.42 * Math.abs(det)) kind = 1;
  for (let j = bottom; j <= top; j++) {
    const y = (j - 37) * 0.03 - u;
    for (let i = l; i <= r; i++) {
      const x = (i - mid) * 0.04 - a;
      const h = (x * (w - u) - y * (c - a)) / det,
        k = (y * (b - a) - x * (v - u)) / det;
      if (h < -1e-6 || k < -1e-6 || h + k > 1.000001) continue;
      const depth = d + h * (e - d) + k * (f - d),
        index = j * W + i;
      if (depth >= -1.8 && depth <= 1.6)
        grid[index] = Math.max(grid[index], Math.round(depth * 1000) * 4 + (sheet && glazing(sheet, t, h, k) ? 2 : kind));
    }
  }
}
function scan(group, M, lamp = false) {
  if (pictures) return pictures.inspect(group);
  group.updateMatrixWorld(true);
  const t = new Float64Array(15),
    mat = new M.Matrix4();
  group.traverse((o) => {
    if (!o.isMesh || o.name === 'shop-glow') return;
    const g = o.geometry,
      pos = g.attributes.position,
      m = o.material;
    const names = M.recipesOf(m).map((x) => x[0]);
    const sheet = M.recipesOf(m).find((x) => x[0] === 'facade')?.[1];
    const letters = m.userData.streetInk || names.includes('letters');
    if (m.transparent && !letters) return;
    const kind = letters
      ? 3
      : g.attributes.aRoom || names.includes('rooms') || m.roughness < 0.25
        ? 2
        : o.parent.name.endsWith('shopfronts') || m.metalness > 0.15
          ? 1
          : 0;
    for (let n = 0; n < (o.isInstancedMesh ? o.count : 1); n++) {
      if (o.isInstancedMesh) {
        o.getMatrixAt(n, mat);
        mat.premultiply(o.matrixWorld);
      } else mat.copy(o.matrixWorld);
      const a = mat.elements;
      for (let i = 0; i < (g.index?.count ?? pos.count); i += 3) {
        for (let j = 0; j < 3; j++) {
          const k = g.index ? g.index.getX(i + j) : i + j,
            x = pos.getX(k),
            y = pos.getY(k),
            z = pos.getZ(k);
          if (sheet) {
            t[9 + 2 * j] = g.attributes.uv.getX(k);
            t[10 + 2 * j] = g.attributes.uv.getY(k);
          }
          for (let h = 0; h < 3; h++) t[j * 3 + h] = a[h] * x + a[4 + h] * y + a[8 + h] * z + a[12 + h];
        }
        if (!Number.isFinite(t[0] + t[3] + t[6] + t[2] + t[5] + t[8])) continue;
        const l = Math.min(t[0], t[3], t[6]),
          r = Math.max(t[0], t[3], t[6]),
          b = Math.min(t[2], t[5], t[8]),
          f = Math.max(t[2], t[5], t[8]);
        for (let u = Math.floor(l / 8); u <= Math.floor(r / 8); u++)
          for (let v = Math.floor(b / 8); v <= Math.floor(f / 8); v++) {
            const near = cells.get(u * 10000 + v);
            if (near)
              for (const p of near)
                if (
                  p.y + 3.6 >= Math.min(t[1], t[4], t[7]) &&
                  p.y - (review ? 2.5 : 1.2) <= Math.max(t[1], t[4], t[7]) &&
                  p.x >= l - reach &&
                  p.x <= r + reach &&
                  p.z >= b - reach &&
                  p.z <= f + reach
                )
                  project(p, t, kind, sheet, lamp);
          }
      }
    }
  });
}
// The back of the plate is at +75 mm and the enamel at +107. Allow the
// mounting screws to bridge up to ten centimetres and some plaster relief.
// Report overlaps in samples out of 23 x 11. A missing strip at the end
// is a corner, a completely unsupported plate is just floating.
function inspect(p, i, j) {
  const g = p.grid;
  let hidden = 0,
    opening = 0,
    sunk = 0,
    missing = 0,
    corner = 0,
    letter = 0;
  const dx = p.old ? 8 : 11, dy = p.old ? 7 : 5;
  for (let y = j - dy; y <= j + dy; y++)
    for (let x = i - dx; x <= i + dx; x++) {
      const a = g[y * W + x],
        d = a >> 2;
      if (d >= 107 && d <= 707) hidden++;
      if (d > 82 && (d < 107 || d > 707)) sunk++;
      if ((a & 3) === 2) opening++;
      if ((a & 3) === 3) letter++;
      if (d < -25) missing++;
      if ((x === i - dx || x === i + dx) && d < -180) corner++;
    }
  return { hidden, letter, opening, sunk, float: missing > 25 ? missing : 0, corner: corner >= 6 && missing < 245 ? corner : 0 };
}
// Candidate centres range from 2.52 to 4.98 m high and up to 2.48 m
// either way along the front. Prefer lifting over lowering into pedestrians.
const moves = [];
for (let i = review ? -150 : -62; i <= (review ? 150 : 62); i++)
  for (let j = -26; j <= 56; j++) moves.push({ i, j, cost: Math.hypot(i * 0.04, j * 0.03) * (j < 0 ? 1.4 : 1) });
moves.sort((a, b) => a.cost - b.cost);
const round = (n) => Math.round(n * 1000) / 1000;
function choose(p) {
  const {
    s: [x, z, yaw, name],
    nx,
    nz,
    grid,
  } = p;
  let best = null,
    score = Infinity;
  // Leave room for a border of bare plaster. If space is tight, accept shallow
  // mouldings at the sides, but keep the mounting point on the wall.
  for (const level of [0, 1, 2]) {
    const tight = level > 0;
    for (const { i, j, cost } of moves) {
      if (cost > score) break;
      const k = i + mid,
        l = j + 37,
        centre = grid[l * W + k],
        depth = centre >> 2;
      if (centre & 3 || depth < -1700 || depth > 1450) continue;
      // A measured wall may turn slightly from the direction of the footprint.
      // Recover the slope across 80 cm, then test the whole rectangle against it.
      const slope = level === 2 ? ((grid[l * W + k + 10] >> 2) - (grid[l * W + k - 10] >> 2)) / 800 : 0;
      if (Math.abs(slope) > 0.4) continue;
      let hi = depth,
        lo = depth;
      let clear = true;
      const span = (p.old ? 9 : 12) + (tight ? 0 : 1),
        rise = (p.old ? 8 : 6) + (tight ? 0 : 2);
      check: for (let y = l - rise; y <= l + rise; y++)
        for (let x = k - span; x <= k + span; x++) {
          const v = grid[y * W + x];
          const z = (v >> 2) - 40 * (x - k) * slope;
          hi = Math.max(hi, z);
          lo = Math.min(lo, z);
          if ((v & 3) >= (tight ? 2 : 1) || hi - lo > (tight ? 88 : 56)) {
            clear = false;
            break check;
          }
        }
      if (!clear) continue;
      // The renderer puts the back 75 mm out from the anchor. Leave 2 mm
      // for rounding and keep the new centre at the sampled world elevation.
      const angle = round(yaw - Math.atan(slope)),
        off = hi / 1000;
      const a = round(x + i * 0.04 * nz + off * nx - 0.073 * Math.sin(angle)),
        b = round(z - i * 0.04 * nx + off * nz - 0.073 * Math.cos(angle));
      const more = round(p.y + j * 0.03 - p.floor(a, b) - 3.3);
      if (review && !fit && (Math.abs(off) > 0.45 || Math.hypot(a - x, b - z) > 6 || Math.abs(angle - yaw) > 0.08)) continue;
      if (fit && Math.hypot(a-x,b-z,more-(p.s[4]??0)) < .022) continue;
      if (more < -0.8 || more > 1.7) continue;
      if (p.lamps.length) {
        const box = new Box3(
          new Vector3(.04*i-p.halfW, .03*j-p.halfH, off),
          new Vector3(.04*i+p.halfW, .03*j+p.halfH, off+1.53),
        );
        if (p.lamps.some(t => box.intersectsTriangle(t))) continue;
      }
      if (
        (review && all.some((q) => q !== p.s && Math.hypot(q[0] - a, q[1] - b) < 1.12)) ||
        plates.some((q) => q !== p && q.s && Math.hypot(q.s[0] - a, q.s[1] - b) < 1.12)
      )
        continue;
      const distance = Math.hypot(cost, off - 0.073);
      if (distance < score) {
        best = [a, b, angle, name, more];
        score = distance;
      }
    }
    if (best) break;
  }
  return best;
}
// Trace from the enamel toward the eye. Include projecting horizontal
// surfaces, which have no area in a front elevation.
function sight(p, more) {
  const { x, z, nx, nz, y, triangles } = p;
  const ray = new Ray(),
    hit = new Vector3(),
    a = new Vector3(),
    b = new Vector3(),
    c = new Vector3();
  return [4, 6, 8].map((d) => {
    const ex = x + d * nx,
      ez = z + d * nz;
    const eye = new Vector3(ex, p.pavement(ex, ez) + 1.68, ez);
    return [
      [-p.halfW, -p.halfH],
      [p.halfW, -p.halfH],
      [0, 0],
      [-p.halfW, p.halfH],
      [p.halfW, p.halfH],
    ]
      .map(([u, v]) => {
        ray.origin.set(x + 0.107 * nx + u * nz, y + more + v, z + 0.107 * nz - u * nx);
        ray.direction.subVectors(eye, ray.origin).normalize();
        return triangles.some(
          (t) =>
            ray.intersectTriangle(a.fromArray(t), b.fromArray(t, 3), c.fromArray(t, 6), false, hit) &&
            hit.distanceTo(ray.origin) < eye.distanceTo(ray.origin),
        )
          ? 'X'
          : '.';
      })
      .join('');
  });
}
function lift(p) {
  const base = p.s[4] ?? 0,
    before = sight(p, base);
  console.log(p.s[3], base, before);
  if (!before.join('').includes('X')) return;
  for (let n = 1; base + 0.01 * n <= 1.700001; n++) {
    const h = round(base + 0.01 * n);
    const row = 37 + Math.round(h / 0.03);
    if (p.grid[row * W + mid] & 3) continue;
    if (Object.values(inspect(p, mid, 37 + Math.round(h / 0.03))).some(Boolean)) continue;
    const after = sight(p, h);
    // Allow 2 cm below the enamel for the rim and rounding.
    if (
      !after.join('').includes('X') &&
      !sight(p, h - 0.02)
        .join('')
        .includes('X')
    ) {
      console.log('lift', h, after);
      return [...p.s.slice(0, 4), h];
    }
  }
  console.log('no lift');
}

function report() {
  const counts = {};
  let bad = 0,
    moved = 0;
  for (const p of plates) {
    const f = inspect(p, mid, 37 + Math.round((p.s[4] ?? 0) / 0.03));
    const flags = Object.keys(f).filter((k) => f[k]);
    for (const obstacle of p.blocked) {
      console.log('obstruction', obstacle, JSON.stringify(p.s));
      f[obstacle] = 1;
      flags.push(obstacle);
    }
    if (3.3 + (p.s[4] ?? 0) > 5 || 3.3 + (p.s[4] ?? 0) < 2.5) flags.push('height');
    if (strict && review && !fit && !flags.length) {
      const rays = sight(p, p.s[4] ?? 0);
      if (!rays.join('').includes('X')) continue;
      f.sight = rays.join('/');
      flags.push('sight');
    }
    if (!flags.length) {
      if (!review || fit) continue;
      const next = lift(p);
      if (next) {
        p.s = next;
        moved++;
      }
      continue;
    }
    bad++;
    for (const k of flags) counts[k] = (counts[k] ?? 0) + 1;
    if (!strict && review && !fit && (f.hidden || f.letter)) {
      const other = all.find((q) => q !== p.s && q[3] === p.s[3] && Math.hypot(q[0] - p.x, q[1] - p.z) <= 60 && !signs.includes(q));
      if (other) {
        console.log('drop', p.s, 'near', other);
        p.s = null;
        continue;
      }
    }
    const next = strict ? null : choose(p);
    console.log(JSON.stringify(p.s), flags.map((k) => k + '=' + (f[k] ?? p.s[4])).join(' '), ...(strict ? [] : ['->', next ? JSON.stringify(next) : 'no free wall']));
    if (next) {
      p.s = next;
      moved++;
    }
  }

  console.log(signs.length, 'plates,', bad, 'affected,', moved, 'moves', counts);
  if (strict && bad) throw Error(bad + ' obstructed street plates');
  if (process.argv.includes('--write')) {
    const updated = raw.replace(
      JSON.stringify(all),
      JSON.stringify(all.map((s) => (signs.includes(s) ? plates[signs.indexOf(s)].s : s)).filter(Boolean)),
    );
    if (updated === raw && moved) throw Error('unknown signs format');
    writeFileSync(path, updated);
  }
}
try {
  await geometry();
  if (glyphs) glyphs.reportGlyphs();
  else if (pictures) pictures.summary();
  else if (auditMenus) auditMenus.reportMenus();
  else report();
} finally {
  rmSync(dir, { recursive: true, force: true });
}
process.exit(process.exitCode ?? 0);

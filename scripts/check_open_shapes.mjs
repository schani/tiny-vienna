// node scripts/check_open_shapes.mjs <output directory> [--collect <group>]
// Requires g++ (C++17), ImageMagick and fontconfig. Allow 10 GB scratch space.
// Run with --step repeatedly in a fresh directory to yield the memory lane
// between collectors and every four million triangles. The cursor is kept
// in step.json, including the offset of the last completed slice.
// --resume reuses the staged buffers and completed .rows after an interruption.
// --report rerenders the top 40 from a finished run. --test uses a tiny fixture.
// Rank the sampled views by reverse faces and narrow through-gaps in steradians.
// Each score uses a 95 × 65 depth buffer. A map view uses the equivalent
// perspective distance at maximum zoom, as in the original width metric.
// The output counts sampled lines of sight. A single fault can produce several
// probes. Check the pictures before treating an apparent opening as a defect.
import { readdirSync, readFileSync, writeFileSync, openSync, closeSync, writeSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { Group, Matrix4, Vector3 } from 'three';
import { drawnModels } from './drawn_models.mjs';
import { sections } from './body_sections.mjs';
import { reachableStreets } from './reachable_streets.mjs';
import { landmarkWalks } from './walks.mjs';

const [out, cmd, part] = process.argv.slice(2);
const json = (name) => JSON.parse(readFileSync('public/data/' + name + '.json', 'utf8'));
if (!out) throw Error('Supply a work directory');
mkdirSync(out, { recursive: true });

async function collect(key) {
  const meta = [],
    ids = new Map();
  const file = join(out, key);
  const fd = openSync(file + '.bin', 'w');
  const block = new Float32Array(10000 * 10),
    word = new Uint32Array(block.buffer);
  let n = 0,
    count = 0,
    idx = 0;
  function flush() {
    if (n) writeSync(fd, block, 0, n * 4);
    n = 0;
  }
  // Named landmarks and ordinary houses can share the same passage.
  const wanted = new Set(process.argv.slice(5));
  const want = (name) => {
    if (key === 'passages') return name === 'houses' || wanted.has(name);
    return key === 'dom'
      ? name.startsWith('stephansdom/')
      : key === 'foot'
        ? name.startsWith('foot/')
        : key === 'heroes'
          ? !/^(stephansdom|foot|houses|landmarks)/.test(name)
          : key === 'landmarks'
            ? name.startsWith('landmarks/') && (process.argv.length <= 5 || process.argv.slice(5).includes(name.slice(10)))
            : key === name;
  };
  const audit = (group, label, buildings) => {
    group.updateMatrixWorld(true);
    const matrix = new Matrix4(),
      v = new Vector3();
    const start = count;
    group.traverseVisible((o) => {
      if (!o.isMesh || !o.geometry.attributes.position) return;
      const { position: p, aBld } = o.geometry.attributes,
        index = o.geometry.index?.array;
      const mats = [o.material].flat(),
        mode = o.userData.lod?.over > 0 ? 1 : label.startsWith('stephansdom/') ? 1 : label.startsWith('foot/') ? 2 : 0;
      const draw = o.geometry.drawRange,
        end = Math.min(index?.length ?? p.count, draw.start + draw.count);
      const base = o.name || o.parent?.name || o.geometry.type;
      let prev, operation, id;
      for (let j = 0; j < (o.isInstancedMesh ? o.count : 1); j++) {
        if (o.isInstancedMesh) {
          o.getMatrixAt(j, matrix);
          matrix.premultiply(o.matrixWorld);
        } else matrix.copy(o.matrixWorld);
        const reverse = matrix.determinant() < 0;
        for (let i = draw.start; i + 2 < end; i += 3) {
          const b = aBld?.getX(aBld.isInstancedBufferAttribute ? j : index ? index[i] : i) ?? 0;
          const op = p.origin?.[i / 3] || o.geometry.type;
          if (b !== prev || op !== operation) {
            prev = b;
            operation = op;
            const rec = buildings?.[b - 1];
            const info = JSON.stringify([label, rec?.id ?? '', rec?.name ?? '', base, op, mode, mats[0].side]);
            if (!ids.has(info)) {
              ids.set(info, meta.length);
              meta.push(JSON.parse(info));
            }
            id = ids.get(info);
          }
          for (let k = 0; k < 3; k++) {
            const l = i + (reverse && k ? 3 - k : k);
            v.fromBufferAttribute(p, index ? index[l] : l).applyMatrix4(matrix);
            block[n++] = v.x;
            block[n++] = v.y;
            block[n++] = v.z;
          }
          word[n++] = id;
          if (n === block.length) flush();
          count++;
        }
      }
    });
    if (++idx % 50 === 0 || count - start > 800000) console.error(key, label, idx, count);
  };
  try {
    await drawnModels({
      audit,
      full: true,
      want,
      batchSize: 12,
      houseIds: wanted.size ? wanted : undefined,
      async start(M, city, roads, all, tasks) {
        if (key === 'grid') {
          const marker = join(out, 'without-sections');
          if (process.env.OPEN_BAKE === '1') {
            M.indexBodies(false);
            writeFileSync(marker, 'No baked sections');
          } else if (existsSync(marker)) unlinkSync(marker);
          const footprints = M.indexFootprints(all);
          const clearing = json('statues')
            .filter((r) => r.clear)
            .map(({ x, z, clear: r }) => ({ x, z, r }));
          const grid = M.buildWalkMap(
            city,
            json('traffic'),
            json('statues'),
            json('streetscape'),
            roads,
            Object.values(await landmarkWalks(process.cwd())),
            false,
            M.furnitureSpace((x, z) => footprints.at(x, z).some((i) => all[i].h >= 1), clearing),
          );
          const { w, h, ox, oz, res } = grid;
          const { reach, count: best } = await reachableStreets(M, grid);
          // Recheck the sampled centres against all house outlines. Only the
          // explicitly walkable parts of buildings (arcades, passages) may overlap.
          const overlaps = [];
          function checkHouse(id, rings) {
            grid.fillRings(rings, (i) => {
              // Split levels have their own walls and can legitimately pass below a building.
              if (reach[i] && !grid.accessibleFloors.has(i) && !M.belowAt(ox + ((i % w) + 0.5) * res, oz + (Math.floor(i / w) + 0.5) * res))
                overlaps.push([id, ox + ((i % w) + 0.5) * res, oz + (Math.floor(i / w) + 0.5) * res]);
            });
          }
          for (const b of all) if (b.minH < 2.6 && b.h > 0) checkHouse(b.id, [b.outer, ...(b.holes ?? [])]);
          checkHouse('Grauhaus bookshop', [M.BOOKSHOP_FOOTPRINT]);
          writeFileSync(join(out, 'walk-overlap.json'), JSON.stringify(overlaps));
          if (overlaps.length) throw Error('Reachable house interiors: ' + overlaps.length + ' ' + JSON.stringify(overlaps.slice(0, 4)));
          writeFileSync(
            join(out, 'walk.bin'),
            Buffer.concat([Buffer.from(new Float32Array([w, h, ox, oz, res]).buffer), Buffer.from(reach.buffer)]),
          );
          console.error('walk', best, w, h);
        }
        if (key === 'statues') {
          await M.MeshoptDecoder.ready;
          const far = readFileSync('public/data/statues.bin');
          for (const r of json('statues'))
            for (const [i, l] of r.lods.entries()) {
              if (!l.n) continue;
              const coded = i
                ? far.subarray(l.off, l.off + l.len.reduce((a, b) => a + b))
                : readFileSync('public/data/statues/' + r.id + '.bin');
              const m = M.statueMesh(M.statueBytes(coded, l), l, r.id === 'herkules' ? 0.6 : undefined, '', !i);
              const g = new Group();
              g.add(m);
              for (const place of [r, ...(r.also ?? [])]) {
                g.position.set(place.x, place.y ?? 0.2, place.z);
                g.rotation.y = (Math.PI * (180 - place.facing)) / 180;
                g.scale.setScalar(place.scale ?? 1);
                audit(g, (i ? 'map-statue/' : 'near-statue/') + r.id);
              }
            }
        }
        if (key === 'street') {
          const footprints = M.indexFootprints(all);
          M.setStreetscapeData(json('streetscape'));
          const clearing = json('statues')
            .filter((r) => r.clear)
            .map(({ x, z, clear: r }) => ({ x, z, r }));
          const { group } = await M.buildFurniture(city, (x, z) => footprints.at(x, z).some((i) => all[i].h >= 1), clearing);
          audit(group, 'street');
        }
      },
    });
  } finally {
    flush();
    closeSync(fd);
    writeFileSync(file + '.json', JSON.stringify(meta));
    console.error('total', key, count);
  }
}

import { statSync, renameSync, unlinkSync, appendFileSync, createReadStream, createWriteStream, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { createInterface } from 'node:readline';
import { once } from 'node:events';
import { execFileSync } from 'node:child_process';

const files = ['dom', 'foot', 'heroes', 'landmarks', 'street', 'statues', 'houses'];
const kinds = ['turned', 'extruded', 'joint'];
const data = (key) => JSON.parse(readFileSync(join(out, key + '.json'), 'utf8'));
const lines = (file) => createInterface({ input: createReadStream(join(out, file)), crlfDelay: Infinity });
const modes = (key) => {
  const m = Buffer.from(
    data(key).map(([label, , , , , mode]) => (label.startsWith('map-statue/') ? 1 : label.startsWith('near-statue/') ? 2 : mode)),
  );
  writeFileSync(join(out, key + '.modes'), m);
};
const run = (bin, args, input, output, env = {}) => {
  const r = input ? openSync(join(out, input), 'r') : 0,
    w = output ? openSync(join(out, output), 'w') : 1;
  try {
    execFileSync(bin, args, { cwd: out, stdio: [r, w, 2], env: { ...process.env, ...env } });
  } finally {
    if (input) closeSync(r);
    if (output) closeSync(w);
  }
};
async function pack() {
  const dst = createWriteStream(join(out, 'probes'));
  for (const [group, key] of files.entries()) {
    const records = data(key);
    const seen = new Set();
    for await (const l of lines(key + '.rows')) {
      const fields = l.split(' '),
        id = Number(fields[1]),
        mode = records[id][5];
      if (mode && mode !== 2 - Number(fields[2])) continue;
      if (fields[0] === '2' && fields[12] === '0' && Number(fields[11]) < 1.99) continue;
      // Collapse repeated probes of a joint within 10 cm in the same material.
      const point = [fields[0], fields[2], id, ...fields.slice(6, 9).map((x) => Math.round(Number(x) * 10))].join('/');
      if (seen.has(point)) continue;
      seen.add(point);
      fields[1] = group * 1000000 + id;
      if (!dst.write(fields.join(' ') + '\n')) await once(dst, 'drain');
    }
  }
  dst.end();
  await once(dst, 'finish');
}

function source(key, label, op, mesh) {
  const module = label.split('/')[0];
  if (mesh === 'hofburg-palmenhaus') return 'heroes/palmenhaus';
  if (mesh === 'opera-neighbours') return 'heroes/operaNeighbours';
  if (key === 'foot') return 'dom/outKit';
  if (key === 'dom') return 'heroes/dom' + ({ towers: 'Towers', choir: 'Body', nave: 'Body' }[label.split('/')[1]] || 'Kit');
  if (key === 'houses') return mesh === 'front' ? 'fronts/build' : 'buildings';
  if (key === 'street') return 'streetscape';
  if (key === 'statues') return 'statueMesh';
  if (key === 'landmarks') return label;
  return (
    'heroes/' +
    ({
      inner: 'landmarksInner',
      west: 'landmarksWest',
      east: 'landmarksEast',
      churches: 'viennaChurches',
      iconic: 'iconicBuildings',
      staatsoper: 'staatsoperAndAlbertina',
      hofburg: mesh.includes('passage') ? 'hofburgPassages' : 'hofburgComplex',
    }[module] || module)
  );
}
function link(map, x, y, z, ex, ey, ez) {
  const dx = ex - x,
    dz = ez - z,
    dy = ey - y;
  const a = (Math.atan2(dx, dz) * 180) / Math.PI;
  const q = new URL(process.env.URL || 'https://schani.github.io/tiny-vienna/');
  // Map links take a ground target. Move it along the line of sight.
  if (map) {
    const t = (y - 0.2) / dy;
    q.search = new URLSearchParams({
      x: (x - t * dx).toFixed(3),
      z: (z - t * dz).toFixed(3),
      az: a.toFixed(2),
      el: ((Math.atan2(dy, Math.hypot(dx, dz)) * 180) / Math.PI).toFixed(1),
      zoom: 80,
      clock: 15,
    });
  } else q.search = new URLSearchParams({ x: ex, z: ez, walk: 1, az: a.toFixed(2), clock: 15 });
  return q.href;
}

async function report(input = 'detailed') {
  const all = files.map(data);
  const basins = JSON.parse(readFileSync('src/geometry/scenes/basins.json', 'utf8'));
  const statues = new Map(json('statues').map((r) => [r.id, r]));
  const houses = new Map();
  for (const path of readdirSync('src/geometry/fronts', { recursive: true })) {
    if (!path.endsWith('.ts')) continue;
    const file = 'src/geometry/fronts/' + path;
    for (const [, osm] of readFileSync(file, 'utf8').matchAll(/\bhouse:\s*['"]([^'"]+)['"]/g)) houses.set(osm, file);
  }
  const rows = [],
    counts = [0, 0, 0],
    joints = [],
    pairs = new Map();
  const record = (id) => (id >= 0 ? all[Math.floor(id / 1000000)][id % 1000000] : null);
  function origin(id) {
    if (!record(id)) return 'unresolved';
    const [label, osm, , mesh, op] = record(id);
    return (mesh === 'front' && houses.get(osm)) || 'src/geometry/' + source(files[Math.floor(id / 1000000)], label, op, mesh) + '.ts';
  }
  let double = 0,
    unknown = 0;
  let reverse = 0;
  const areas =
    input === 'detailed' && existsSync(join(out, 'areas'))
      ? readFileSync(join(out, 'areas'), 'utf8').trim().split('\n').filter(Boolean)
      : null;
  let index = 0;
  for await (const line of lines(input)) {
    if (areas && index >= areas.length) throw Error('Missing view area');
    const [reversed, open] = areas ? areas[index++].split(' ').map(Number) : [0, 0];
    const area = reversed + open;
    if (!Number.isFinite(area) || area < 0) throw Error('Invalid view area');
    const [kind, id, map, ex, ey, ez, x, y, z, size, deg, depth, back, face, left, right, width] = line.split(' ').map(Number);
    const group = Math.floor(id / 1000000),
      key = files[group];
    const [label, osm, where, mesh, op] = all[group][id % 1000000];
    const site = where || osm || (key === 'street' ? mesh : label);
    // Fountain rims are intentional. Match only the horizontal water
    // section of this sculpture, leaving its pedestal and ornaments in play.
    if (key === 'statues' && kind !== 2) {
      const id = label.split('/')[1],
        r = statues.get(id);
      if (basins[id]?.some(([level]) => [r, ...(r.also ?? [])].some((p) => Math.abs(y - (p.y ?? 0.2) - level * (p.scale ?? 1)) < 0.015)))
        continue;
    }
    // The exposed 62 mm rainwater risers at the west portal end at 9.4 m (domWest.ts).
    if (key === 'dom' && kind === 0 && Math.abs(y - 9.4) < 0.002 && Math.abs(size - 0.124) < 0.001) continue;
    // The wrought-iron rail panels are open between their bars and rings.
    // Match the drawing family on both flanks, regardless of the location.
    if (kind === 2 && !back && [left, right].every((i) => record(i)?.[3] === 'quay-ironwork')) continue;
    const src = origin(id);
    const camera = map ? 'map' : 'walk';
    const side = record(face)?.[6];
    const material = !back ? 'clear' : side === 2 ? 'double' : side === 0 ? 'single' : side === 1 ? 'reverse' : 'unknown';
    if (material === 'double') double++;
    if (material === 'unknown') unknown++;
    const url = link(map, x, y, z, ex, ey, ez);
    const pair = kind === 2 ? [origin(left), origin(right)].sort() : ['', ''];
    const text = [
      kinds[kind],
      area.toPrecision(7),
      reversed.toPrecision(7),
      open.toPrecision(7),
      deg.toFixed(3),
      site,
      src,
      mesh,
      op,
      x.toFixed(3),
      y.toFixed(3),
      z.toFixed(3),
      camera,
      material,
      ...pair,
      url,
    ].join('\t');
    if (kind === 2 && !back) {
      const band = map ? 'map' : y <= 0.55 ? 'foot' : y <= 2.2 ? 'eye' : 'above';
      const w = width <= 0.4 ? Math.round(width * 1000) : 0;
      const priority = (band === 'foot' || band === 'eye') && w >= 20 ? 0 : map ? 2 : 1;
      const key = [priority, band, ...pair].join('\t');
      pairs.set(key, (pairs.get(key) || 0) + 1);
      joints.push({ priority, deg, text: [key, w, deg.toFixed(3), site, x, y, z, url].join('\t') });
    }
    rows.push({ line: line.split(' ').slice(0, 13).join(' '), text, area, deg, kind, site, x, y, z, low: side === 2 || side === 1 });
    counts[kind]++;
    reverse += back;
  }
  if (areas && areas.length !== index) throw Error('Area and material passes disagree on the number of views');
  rows.sort((a, b) => b.area - a.area || Number(a.low) - Number(b.low) || b.deg - a.deg);
  const header =
    'kind\tsolidAngleSr\treversedSr\topenSr\tdegrees\tplace\tsource\tmesh\toperation\tx\ty\tz\tcamera\thitMaterial\tflank1\tflank2\tlink\n';
  const columns = 'priority\tband\tflank1\tflank2\t';
  writeFileSync(
    join(out, 'joints.tsv'),
    columns +
      'widthUpperBoundMm\tdegrees\tplace\tx\ty\tz\tlink\n' +
      joints
        .sort((a, b) => a.priority - b.priority || b.deg - a.deg)
        .map((r) => r.text)
        .join('\n') +
      '\n',
  );
  writeFileSync(
    join(out, 'pairs.tsv'),
    columns +
      'count\n' +
      [...pairs]
        .sort(([a, m], [b, n]) => Number(a[0]) - Number(b[0]) || n - m)
        .map(([k, n]) => k + '\t' + n)
        .join('\n') +
      '\n',
  );
  writeFileSync(join(out, 'findings.tsv'), header + rows.map((r) => r.text).join('\n') + '\n');
  const top = rows.slice(0, 40);
  writeFileSync(join(out, 'top'), top.map((r) => r.line).join('\n') + '\n');
  const summary = {
    turned: counts[0],
    extruded: counts[1],
    joint: counts[2],
    backFaces: reverse,
    double,
    unknown,
    clear: rows.length - reverse,
  };
  writeFileSync(join(out, 'counts.json'), JSON.stringify(summary, null, 2));
  console.log(summary);
  return top;
}
function pictures(top) {
  if (!top.length) return;
  run('./scan', ['--sheet', ...files], 'top');
  const args = [
    '-limit',
    'thread',
    '1',
    '-size',
    '1940x' + (Math.ceil(top.length / 5) * 309 + 70),
    'xc:#161e25',
    '-font',
    execFileSync('fc-match', ['-f', '%{file}', 'sans'], { encoding: 'utf8' }),
    '-pointsize',
    '20',
    '-fill',
    'white',
    '-annotate',
    '+10+31',
    'Open borders and joints    /    msr = millisteradians    /    red = reverse face    /    blue = no local hit    /    centre = probe',
  ];
  for (const [i, r] of top.entries()) {
    const x = (i % 5) * 388 + 4,
      y = Math.floor(i / 5) * 309 + 50;
    args.push(
      'probe-' + i + '.ppm',
      '-geometry',
      '+' + x + '+' + y,
      '-composite',
      '-fill',
      '#21edc2',
      '-draw',
      `circle ${x + 190},${y + 130} ${x + 192},${y + 130}`,
      '-fill',
      '#faf8ee',
      '-pointsize',
      '13',
      '-annotate',
      `+${x + 5}+${y + 278}`,
      `${i + 1}. ${kinds[r.kind]}   ${(1000 * r.area).toFixed(2)} msr   ${r.site.slice(0, 26).replace(/[%\\]/g, '')}`,
      '-fill',
      '#cdd8e2',
      '-annotate',
      `+${x + 5}+${y + 296}`,
      [r.x, r.y, r.z].map((v) => v.toFixed(2)).join('   '),
    );
  }
  run('magick', [...args, 'open-shapes.png']);
  const esc = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  writeFileSync(
    join(out, 'index.html'),
    '<!doctype html><meta charset=utf-8><title>Open shapes</title><img width="100%" src="open-shapes.png"><ol>' +
      top
        .map((r) => {
          const a = r.text.split('\t');
          return '<li><a href="' + esc(a.pop()) + '">' + esc(a.join(' · ')) + '</a></li>';
        })
        .join('') +
      '</ol><a href="findings.tsv">All candidate sightlines</a>',
  );
}
async function step() {
  const state = join(out, 'step.json');
  const { stage, key, index } = existsSync(state) ? data('step') : { stage: 'collect', key: 'grid', index: 0 };
  function save(stage, key = files[0], index = 0) {
    writeFileSync(state + '.new', JSON.stringify({ stage, key, index }));
    renameSync(state + '.new', state);
    console.log('Next', stage, key, index);
  }
  if (stage === 'done') return console.log('Complete');
  const next = files[files.indexOf(key) + 1];
  if (stage === 'collect') {
    await collect(key);
    if (key !== 'grid') modes(key);
    return next ? save('collect', next) : save('build');
  }
  if (stage === 'build') {
    run('g++', ['-std=c++17', '-O3', resolve('scripts/open_shapes.cpp'), '-o', 'scan']);
    return save('probe');
  }
  if (stage === 'pack') {
    await pack();
    return save('visible');
  }
  if (stage === 'report') {
    pictures(await report());
    return save('done');
  }
  const more = statSync(join(out, key + '.bin')).size > (index + 1) * 4000000 * 40;
  const env = { OPEN_PART: String(index) };
  if (stage === 'probe') {
    run('./scan', [key], null, key + '.rows.' + index, env);
    if (!more) {
      const dest = join(out, key + '.rows');
      writeFileSync(dest + '.tmp', '');
      for (let k = 0; k <= index; k++) appendFileSync(dest + '.tmp', readFileSync(dest + '.' + k));
      renameSync(dest + '.tmp', dest);
    }
  } else {
    const classify = stage === 'classify',
      area = stage === 'area';
    const args = area ? ['--area', key] : classify ? ['--classify', ...files.map((f) => (f === key ? f : '-'))] : ['--visible', key];
    const prev = join(out, stage + '.' + key + '.' + (index - 1));
    const prior = files[files.indexOf(key) - 1];
    if (index) env.OPEN_READ = resolve(prev);
    else if (prior) env.OPEN_READ = resolve(out, stage + '.' + prior + '.last');
    if (more || next) env.OPEN_WRITE = resolve(out, stage + '.' + key + '.' + (more ? index : 'last'));
    run(
      './scan',
      args,
      classify || area ? 'visible' : 'probes',
      env.OPEN_WRITE ? 'scratch' : area ? 'areas' : classify ? 'detailed' : 'visible',
      env,
    );
    save(more || next ? stage : area ? 'report' : classify ? 'area' : 'classify', more ? key : next, more ? index + 1 : 0);
    if (env.OPEN_READ) unlinkSync(env.OPEN_READ);
    return;
  }
  if (more) return save(stage, key, index + 1);
  return next ? save(stage, next) : save('pack');
}

function fixture() {
  // Two open pillars, one capped one and a narrow slot between two walls.
  // Add a cap in a *separate* mesh file to test the city-wide occlusion pass.
  const dir = join(out, 'fixture');
  mkdirSync(dir, { recursive: true });
  const grid = new Uint16Array(100 * 100).fill(32788);
  writeFileSync(
    join(dir, 'walk.bin'),
    Buffer.concat([Buffer.from(new Float32Array([100, 100, -25, -25, 0.5]).buffer), Buffer.from(grid.buffer)]),
  );
  const shell = [],
    cover = [];
  const tri = (dst, a, b, c) => dst.push(...a, ...b, ...c, 0);
  function pillar(x, n, cap) {
    const q = (i, y) => [x + 0.6 * Math.sin((i * 2 * Math.PI) / n), y, 0.6 * Math.cos((i * 2 * Math.PI) / n)];
    for (let i = 0; i < n; i++) {
      tri(shell, q(i, 0), q(i + 1, 0), q(i + 1, 1));
      tri(shell, q(i, 0), q(i + 1, 1), q(i, 1));
      if (cap) tri(cap, [x, 1, 0], q(i, 1), q(i + 1, 1));
    }
  }
  pillar(-12, 12);
  pillar(-6, 4);
  pillar(0, 8, shell);
  pillar(6, 8, cover);
  for (const [a, b] of [
    [10, 11.97],
    [12.03, 14],
  ]) {
    tri(shell, [a, 0, 0], [b, 0, 0], [b, 4, 0]);
    tri(shell, [a, 0, 0], [b, 4, 0], [a, 4, 0]);
  }
  for (const [name, body] of Object.entries({ shell, cover }))
    writeFileSync(join(dir, name + '.bin'), Buffer.from(new Float32Array(body).buffer));
  const scan = (args, input, env = {}) =>
    execFileSync(resolve(out, 'scan'), args, { cwd: dir, input, encoding: 'utf8', env: { ...process.env, ...env } });
  // Eye height is 1.88 m. Double the pillar heights for a horizontal
  // section. The four pillars each contain four grid centres, while
  // the two unconnected walls must never enclose a sample.
  const tall = shell.slice();
  for (let i = 0; i < tall.length; i += 10) for (const k of [1, 4, 7]) tall[i + k] *= 2;
  writeFileSync(join(dir, 'tall.bin'), Buffer.from(new Float32Array(tall).buffer));
  const enclosed = scan(['--inside', 'tall'])
    .trim()
    .split('\n')
    .filter((l) => l.split(' ')[3] === '4');
  if (enclosed.length !== 16) throw Error('Wrong enclosed cell count ' + enclosed.length);
  const examples = [-12, -6, 0, 6, 12].map((x) => ['tall', x + 0.25, 0.25]);
  const input = examples.map(([, x, z], i) => [i, 0, x, z].join(' ')).join('\n');
  const { shapes, open } = sections(examples, scan(['--sections', 'tall'], input));
  if (shapes.length !== 4 || open.length !== 1 || open[0][1] !== 12.25) throw Error('Incorrect pillar sections');
  const first = scan(['shell']);
  const last = scan(['--visible', 'shell', 'cover'], first);
  for (const mode of ['--visible', '--classify', '--area']) {
    const input = mode === '--visible' ? first : last;
    const split = mode === '--classify';
    scan(split ? [mode, 'shell', '-'] : [mode, 'shell'], input, { OPEN_PART: '0', OPEN_WRITE: 'state' });
    const resumed = scan(split ? [mode, '-', 'cover'] : [mode, 'cover'], input, { OPEN_PART: '0', OPEN_READ: 'state' });
    if (resumed !== scan([mode, 'shell', 'cover'], input)) throw Error('Checkpoint mismatch for ' + mode);
  }
  const scores = scan(['--area', 'shell', 'cover'], last)
    .trim()
    .split('\n')
    .map((line) => line.split(' ').map(Number));
  if (!scores.some(([red]) => red > 0) || !scores.some(([, gap]) => gap > 0))
    throw Error('Missing reverse or gap area: ' + JSON.stringify(scores));
  const hits = last
    .trim()
    .split('\n')
    .filter(Boolean)
    .map((l) => l.split(' ').map(Number));
  for (const [k, x] of [
    [0, -12],
    [1, -6],
    [2, 12],
  ])
    if (!hits.some((r) => r[0] === k && Math.abs(r[6] - x) < 0.01)) throw Error('Missing ' + k + ' at ' + x + '\n' + last);
  if (hits.some((r) => Math.abs(r[6]) < 7 && r[6] > -5)) throw Error('Capped pillar reported');
  console.log('Open round and square pillars, covered and closed rims, narrow joint OK');
}
if (cmd === '--step') await step();
else if (cmd === '--test') {
  run('g++', ['-std=c++17', '-O3', resolve('scripts/open_shapes.cpp'), '-o', 'scan']);
  fixture();
} else if (cmd === '--collect') await collect(part);
else if (cmd === '--report') pictures(await report(part));
else if (cmd === '--rank') await report(part);
else {
  if (cmd !== '--resume') {
    for (const key of ['grid', ...files])
      execFileSync(process.execPath, ['--max-old-space-size=660', 'scripts/check_open_shapes.mjs', out, '--collect', key], {
        stdio: 'inherit',
      });
  }
  run('g++', ['-std=c++17', '-O3', resolve('scripts/open_shapes.cpp'), '-o', 'scan']);
  for (const key of files) {
    modes(key);
    if (cmd !== '--resume' || !existsSync(join(out, key + '.rows'))) run('./scan', [key], null, key + '.rows');
  }
  await pack();
  run('./scan', ['--visible', ...files], 'probes', 'visible');
  run('./scan', ['--classify', ...files], 'visible', 'detailed');
  run('./scan', ['--area', ...files], 'visible', 'areas');
  pictures(await report());
}
process.exit(0);

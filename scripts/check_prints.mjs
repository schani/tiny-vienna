import './check_type.mjs';
/** node scripts/check_prints.mjs. Check every design in the street atlas.
 * Metres across and down at the largest placement. The face of each drum
 * is measured along the arc. Eye height 1.68 m, camera near plane 12 cm.
 * The distance is a lower bound, before guards, walls and oblique viewing. */
import { build, stop } from 'esbuild';
import { strict as assert } from 'node:assert';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const tmp = mkdtempSync(join(tmpdir(), 'check-print-'));
try {
  const outfile = join(tmp, 'art.mjs');
  await build({
    stdin: {
      contents: `
    import './src/render/shading';
    export { historic, plateHistory, plateShape, castLines, blueRows, blueLines } from './src/geometry/streetPlate';
    export { cellOf, SHEET } from './src/geometry/prints';
    export { posterId, posterLayout } from './src/geometry/posterType';
    export { scaleOf, panels } from './src/geometry/press';
    export { Kit } from './src/geometry/kit';
    export { buildFlights } from './src/geometry/stairFlights';
    export { approach } from './src/geometry/stairwell';
    export { stairCells } from './src/geometry/stairInk';
    export { cityLamps } from './src/render/lamps';
    export { shapesIn } from './src/render/detail';
    export { bins } from './src/geometry/litterBin';
    export { coffeeTable, woodenChair, buildLamps } from './src/geometry/streetscape';
    export { Group, Raycaster, Vector3, Mesh, PlaneGeometry, MeshStandardMaterial } from 'three';
    export { lettered } from './src/geometry/shopLetters';
    export { patch } from './src/geometry/cutaway';
    export { unify } from './src/render/programs';
  `,
      resolveDir: process.cwd(),
    },
    format: 'esm',
    platform: 'node',
    outfile,
    bundle: true,
    plugins: [{
      name: 'furniture',
      setup(b) {
        b.onLoad({ filter: /\/streetscape\.ts$/ }, ({ path }) => ({
          loader: 'ts', contents: readFileSync(path, 'utf8') + '\nexport { coffeeTable, woodenChair, buildLamps };',
        }));
      },
    }],
  });
  const { cityLamps, shapesIn, coffeeTable, woodenChair, buildLamps, Kit, buildFlights, approach, stairCells, cellOf, SHEET, posterId, posterLayout, scaleOf, panels, bins, Group, Raycaster, Vector3, Mesh, PlaneGeometry, MeshStandardMaterial, lettered, patch, unify } = await import(pathToFileURL(outfile));
  const { historic, plateHistory, plateShape, castLines, blueRows, blueLines } = await import(pathToFileURL(outfile));
  const { signs } = JSON.parse(readFileSync('public/data/streetscape.json'));
  // The normal fallback to old-style type would hide a missing plate glyph.
  const { cells: glyphs } = JSON.parse(readFileSync('src/geometry/inscription.json'));
  for (const [x, z, , name] of signs) {
    const plate = plateHistory(x, z, name);
    const at = new Group().matrix;
    const rows = plate ? castLines(plate, at) : blueLines(blueRows(x, z, name), at);
    for (const row of rows) {
      assert(row.at.elements.every(Number.isFinite));
      for (const c of row.lines[0]) if (c.trim()) assert(glyphs[row.face + c], name + ' ' + c);
    }
  }
  assert(glyphs.enamelst && glyphs.enamelti);
  for (const plate of historic) {
    assert.equal(signs.filter(([x, z, , name]) => plateHistory(x, z, name) === plate).length, 1, plate.source);
    assert.deepEqual(
      castLines(plate, new Group().matrix).flatMap((row) => row.lines),
      plate.rows,
    );
  }
  for (const variant of [...historic.keys(), 7, 8, 9]) {
    const style = historic[variant] ? (historic[variant].red ? 2 : 1) : 0;
    for (const distant of style ? [false] : [false, true]) {
      const g = plateShape(style, variant, distant);
      assert(g.attributes.position.array.every(Number.isFinite));
      if (!distant) {
        g.computeBoundingBox();
        assert(g.boundingBox.min.z + 0.09 <= -0.025, 'street plate fasteners must reach recessed masonry');
      }
      const uv = g.attributes.uv;
      for (let i = 0; i < uv.count; i++) assert.equal(Math.floor(uv.getX(i) / 12), variant);
      g.dispose();
    }
  }
  const ad = [1.293, 2.5],
    band = [0.687, 0.103, 0.95],
    toilet = [0.5, 0.42, 3.47],
    lens = [0.2, 0.2, 3.15],
    tablet = [0.86, 0.6];
  const size = {
    holbein: ad,
    museum: ad,
    concert: [1.114, 1.52],
    jubilee: ad,
    binJoke: [0.385, 0.157, 1.013],
    family: [0.385, 0.157, 1.013],
    missed: [0.385, 0.157, 1.013],
    binPhone: band,
    ash: [0.103, 0.07, 1.321],
    sticker: [0.056, 0.072, 0.859],
    post: [0.165, 0.135, 1.34],
    telekom: [0.74, 0.2],
    water: [0.459, 0.26, 1.56],
    taxi: [0.49, 0.66, 2.5],
    ticket: [0.36, 0.1],
    ticketPanel: [0.34, 0.9],
    stop: [0.86, 0.565, 2.55],
    timetable: [0.5, 0.69],
    map: [0.98, 1.26],
    wc: toilet,
    damen: toilet,
    herren: toilet,
    ubahn: [0.76, 0.76, 3.75],
    dock: [0.12, 0.12, 0.642],
    stele: [0.26, 2.18, 2.2],
    dog: [0.25, 0.275, 1.18],
    board: [1.24, 0.558, 2.85],
    red: lens,
    amber: [0.2, 0.2, 2.86],
    green: [0.2, 0.2, 2.57],
    wait: [0.2, 0.2, 2.08],
    raabLeft: tablet,
    raabRight: tablet,
  };
  // Ask the real builders for the planes and curved sheets. Work in the
  // datum of each landing, except for emergency stops at street level.
  // Keep the least density and the nearest attainable height independently.
  const data = JSON.parse(readFileSync('public/data/streetscape.json'));
  const png = readFileSync('src/geometry/stairInk.png');
  const atlasW = png.readUInt32BE(16), atlasH = png.readUInt32BE(20);
  const near = new Map();
  for (const entrance of data.stairwells) {
    const { bottom } = approach(entrance, data.pavilions);
    const letters = new Kit();
    letters.label = (geometry, name, x, y) => {
      assert(Object.hasOwn(SHEET,name),'Unknown stair print: '+name);
      assert(Object.hasOwn(stairCells,name),'Missing stair distance field: '+name);
      const {width,radiusTop,thetaLength,height} = geometry.parameters;
      const metres = width ?? radiusTop * thetaLength;
      const level = name === 'escalatorStop' ? y : y + bottom;
      assert(Number.isFinite(metres + height + level) && metres>0 && height>0,'Invalid placement: '+name);
      const distance = Math.max(.12,Math.abs(level-1.68)-height/2);
      const [w,h] = SHEET[name];
      const prior = size[name];
      if (!prior || Math.min(w/metres,h/height)<Math.min(w/prior[0],h/prior[1])) size[name]=[metres,height,level];
      near.set(name,Math.min(distance,near.get(name)??Infinity));
      return letters;
    };
    buildFlights(entrance,data.pavilions,0,new Kit(),new Kit(),letters,new Kit(),new Kit(),{group:new Group(),wares:new Kit(),panes:new Kit()});
  }
  const ctx = new Proxy({}, { get: (o, k) => o[k] ?? (() => ({ addColorStop() {} })) });
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
  const layout = posterLayout().image;
  assert(layout.width === 1024 && layout.height > 4 && layout.data.length*4 < 1024*1024);
  const cells = [];
  console.log('Design         near ≥ m   sheet px/mm   focus px/mm   text lines    largest W×H @ centre height (m)');
  for (const [name, [w, h, draw]] of Object.entries(SHEET)) {
    assert(Object.hasOwn(size,name), 'No placed dimensions for print: '+name);
    const [a, b, c, d] = cellOf(name);
    assert(a > 0 && b > 0 && c < 1 && d < 1 && a < c && b < d, name);
    for (const [x, y, u, v, other] of cells) assert(u <= a || v <= b || x >= c || y >= d, name + ' overlaps ' + other);
    cells.push([a, b, c, d, name]);
    const [width, height, y = 1.68] = size[name];
    const distance = near.get(name) ?? Math.max(0.12, Math.abs(1.68 - y) - height / 2);
    const ppm = Math.min(w / width, h / height),
      focus = ppm * scaleOf(name);
    let lines = 0;
    ctx.fillText = (text) => {
      assert(text.trim(), name);
      lines++;
    };
    draw(ctx, w, h);
    const cell = stairCells[name];
    if (cell) {
      // The baked map is twice the source art dimensions in each axis.
      // The red channel is a distance field, green is filtered ink area.
      const [l,b,r,t] = cell;
      assert(Math.abs((r-l)*atlasW-2*w)<.01 && Math.abs((t-b)*atlasH-2*h)<.01, name+' stale stair atlas');
    }
    console.log(name.padEnd(16), distance.toFixed(2), '       ', (ppm / 1000).toFixed(2), '       ',
      cell ? 'SDF' : (focus / 1000).toFixed(2), '      ', lines, '       ',
      width.toFixed(3)+'×'+height.toFixed(3), size[name].length===3 ? '@ '+y.toFixed(3) : '');
    if (!['wait', 'red', 'amber', 'green', 'ubahn'].includes(name)) {
      assert(lines > 0, name + ' has no type');
      const id = posterId(name);
      if (cell) continue;
      if (id < 0) assert(focus >= 1100, name + ' falls below the close-up density floor');
      else {
        // Here the close-up canvas contains only the paper. Test the
        // continuous type independently, and require all source pixels.
        const rows = new Set(layout.data.slice(id*4096, (id+1)*4096));
        rows.delete(0);
        assert.equal(rows.size,lines,name+' lost a line');
        const [minW,minH] = { holbein:[1038,1528], museum:[3072,3086], jubilee:[600,840], concert:[2100,2940] }[name];
        assert(w*scaleOf(name)>=minW && h*scaleOf(name)>=minH,name+' loses original art');
      }
    }
  }
  for (const name of ['holbein', 'museum']) {
    const b = readFileSync('public/data/prints/' + name + '.webp');
    assert.equal(b.toString('ascii', 8, 12), 'WEBP');
  }
  for (const key of ['bins', 'columns', 'vending']) {
    const counts = {};
    for (const [, , , kind] of data[key]) counts[kind] = (counts[kind] ?? 0) + 1;
    console.log(key, counts);
  }
  const group = new Group();
  bins(group, { post: [[0, 0, 0, 0]] }, () => 0);
  group.updateMatrixWorld(true);
  assert.equal(panels(group).length, 4);
  // Look into the basket along the opening axis. A solid dome or a lid
  // over the equator intercepts this ray above the inner wall.
  const axis = new Vector3(0, 0.74, 0.67).normalize();
  const origin = new Vector3(0, 0.985, 0.202).addScaledVector(axis, 0.65);
  const hits = new Raycaster(origin, axis.negate()).intersectObject(group, true);
  assert(hits.length && hits[0].distance > 0.7, 'blocked basket mouth or missing interior');
  console.log('Throat clear, first surface at', hits[0].distance.toFixed(3), 'm');
  // The Graben drum has a real throat. Look for the pan through the
  // centre, then a sloping, solid annulus all around it.
  const drum = new Group();
  bins(drum, { steel: [[0, 0, 0, 0]] }, () => 0);
  drum.updateMatrixWorld(true);
  const down = (x, z) => new Raycaster(new Vector3(x, 1.68, z), new Vector3(0, -1, 0)).intersectObject(drum, true)[0]?.point.y;
  assert(Math.abs(down(0, 0) - 0.24) < 0.001, 'steel drum has a blocked throat or missing pan');
  for (let k = 0; k < 16; k++) {
    const x = 0.155 * Math.cos(k * Math.PI / 8), z = 0.155 * Math.sin(k * Math.PI / 8);
    assert(Math.abs(down(x, z) - (0.96 - z * 0.09 / 0.21)) < 0.001, 'hole in the sloping rim');
  }
  // Look down through both cup and glass mouths. The liquid must sit
  // below the rim and above the cloth. Probe the stretcher between legs.
  const table = new Mesh(coffeeTable().shape(), new MeshStandardMaterial());
  const chair = new Mesh(woodenChair().shape(), new MeshStandardMaterial());
  const height = (mesh, x, z, from = 1.5) => new Raycaster(new Vector3(x, from, z), new Vector3(0, -1, 0)).intersectObject(mesh)[0]?.point.y;
  for (const sign of [-1, 1]) {
    assert(Math.abs(height(table, sign * 0.201, -sign * 0.05) - 0.802) < 0.001, 'blocked coffee cup');
    assert(height(table, sign * 0.238, -sign * 0.05) > 0.808, 'missing porcelain rim');
    assert(Math.abs(height(table, sign * 0.181, sign * 0.1) - 0.832) < 0.001, 'blocked water glass');
    assert(Math.abs(height(chair, sign * 0.184, 0, 0.405) - 0.354) < 0.003, 'missing horizontal stretcher');
  }
  const triangles = (g) => (g.index?.count ?? g.attributes.position.count) / 3;
  function cost(name, shapes) {
    const count = (level) => shapes.reduce((n, s) => n + triangles(s[level]), 0);
    console.log(name, count('near'), 'near,', count('far'), 'far triangles');
  }
  cost('Graben bin', [shapesIn(drum.children[0])]);
  assert(triangles(shapesIn(drum.children[0]).far) <= 250, 'coarse bin exceeds 250 triangles');
  for (const make of [coffeeTable, woodenChair]) {
    const k = make();
    cost(make.name, [{ near: k.shape(), far: k.far() }]);
  }
  for (const [kind, h, span, n] of [['ped', 7.3, 1.36, 1], ['ped1', 9.6, 0.99, 1], ['ped2', 9.6, 0.97, 2]]) {
    const lamps = new Group(), light = new MeshStandardMaterial();
    buildLamps(lamps, { lamps: [[kind, 0, 0, 0]] }, () => true, light, new MeshStandardMaterial());
    lamps.updateMatrixWorld(true);
    const mast = lamps.getObjectByName('lamps-' + kind), glass = lamps.getObjectByName('bowls-' + kind);
    cost(kind, [shapesIn(mast), shapesIn(glass)]);
    // A coarse lamp must retain both the arch crest and the broad lip.
    const { near, far } = shapesIn(mast);
    for (const g of [near, far]) {
      g.computeBoundingBox();
      const pos = g.attributes.position;
      let radius = 0;
      for (let i = 0; i < pos.count; i++) {
        if (Math.abs(pos.getY(i) - h) < 0.1 && Math.abs(pos.getZ(i) - span) < 0.1) radius = Math.max(radius, Math.abs(pos.getX(i)));
      }
      assert(radius > 0.235 && radius < 0.275, 'missing lamp shade rim');
    }
    assert(Math.abs(near.boundingBox.max.y - far.boundingBox.max.y) < 0.035, 'arch changes height with distance');
    // The gap between the opal bell and shade used to expose the sky.
    const cover = new Raycaster(new Vector3(0.236, 6, span), new Vector3(0, 1, 0)).intersectObject(mast);
    assert(cover.length, 'open underside of the bell lamp');
    glass.geometry.computeBoundingBox();
    const { min, max } = glass.geometry.boundingBox;
    assert(max.y - min.y < 0.085 && Math.abs(min.y - h + 0.056) < 0.001, 'oversized glass');
    const lights = cityLamps(lamps, [light], [], () => 0.2);
    assert.equal(lights.length, n);
    for (const [i, l] of lights.entries()) {
      assert(l.down && l.shielded && Math.abs(l.y - h - 0.212) < 0.001 && Math.abs(l.z - (i ? -span : span)) < 0.001, 'source outside the shade');
    }
  }
  // City materials get their bend in two passes, sometimes in different
  // frames. Ink and its backing must be attached to the same building.
  group.add(new Mesh(new PlaneGeometry(), lettered(new MeshStandardMaterial())));
  for (const early of [true, false]) unify(group, patch, () => null, early);
  group.traverse((o) => {
    if (!o.isMesh) return;
    assert(o.material.customProgramCacheKey().endsWith('|squash'), 'surface escaped the street bend');
    assert.equal(o.geometry.getAttribute('aBld').getX(0), 0);
  });
} finally {
  rmSync(tmp, { recursive: true, force: true });
  await stop();
}
process.exit(0);

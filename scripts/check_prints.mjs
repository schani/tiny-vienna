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
    export { cellOf, SHEET } from './src/geometry/prints';
    export { posterId, posterLayout } from './src/geometry/posterType';
    export { scaleOf, panels } from './src/geometry/press';
    export { bins } from './src/geometry/litterBin';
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
  });
  const { cellOf, SHEET, posterId, posterLayout, scaleOf, panels, bins, Group, Raycaster, Vector3, Mesh, PlaneGeometry, MeshStandardMaterial, lettered, patch, unify } = await import(pathToFileURL(outfile));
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
  const ctx = new Proxy({}, { get: (o, k) => o[k] ?? (() => ({ addColorStop() {} })) });
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
  const layout = posterLayout().image;
  assert(layout.width === 1024 && layout.height > 4 && layout.data.length*4 < 1024*1024);
  const cells = [];
  console.log('Design         near ≥ m   sheet px/mm   focus px/mm   text lines');
  for (const [name, [w, h, draw]] of Object.entries(SHEET)) {
    const [a, b, c, d] = cellOf(name);
    assert(a > 0 && b > 0 && c < 1 && d < 1 && a < c && b < d, name);
    for (const [x, y, u, v, other] of cells) assert(u <= a || v <= b || x >= c || y >= d, name + ' overlaps ' + other);
    cells.push([a, b, c, d, name]);
    const [width, height, y = 1.68] = size[name];
    const distance = Math.max(0.12, Math.abs(1.68 - y) - height / 2);
    const ppm = Math.min(w / width, h / height),
      focus = ppm * scaleOf(name);
    let lines = 0;
    ctx.fillText = (text) => {
      assert(text.trim(), name);
      lines++;
    };
    draw(ctx, w, h);
    console.log(name.padEnd(16), distance.toFixed(2), '       ', (ppm / 1000).toFixed(2), '       ', (focus / 1000).toFixed(2), '      ', lines);
    if (!['wait', 'red', 'amber', 'green', 'ubahn'].includes(name)) {
      assert(lines > 0, name + ' has no type');
      const id = posterId(name);
      if (id < 0) assert(focus >= 1100, name + ' falls below the close-up density floor');
      else {
        // Here the close-up canvas contains only the paper. Test the
        // continuous type independently, and require all source pixels.
        const rows = new Set(layout.data.slice(id*4096, (id+1)*4096));
        rows.delete(0);
        assert.equal(rows.size,lines,name+' lost a line');
        const [minW,minH] = { holbein:[1038,1528], museum:[1550,1557], jubilee:[600,840], concert:[2100,2940] }[name];
        assert(w*scaleOf(name)>=minW && h*scaleOf(name)>=minH,name+' loses original art');
      }
    }
  }
  for (const name of ['holbein', 'museum']) {
    const b = readFileSync('public/data/prints/' + name + '.webp');
    assert.equal(b.toString('ascii', 8, 12), 'WEBP');
  }
  const data = JSON.parse(readFileSync('public/data/streetscape.json'));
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

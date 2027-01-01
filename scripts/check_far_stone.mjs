// node scripts/check_far_stone.mjs
// Use --churches for the church kit, including the cathedral triangle budget.
// Add --all to enumerate the authored distance levels of every landmark.
// A substring after --all selects just the matching builders.
// Check the actual city model after weathering and welding, including the
// downward faces a pedestrian sees before the detailed cathedral arrives.
import { build } from 'esbuild';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const dir = mkdtempSync(join(tmpdir(), 'far-stone-'));
try {
  const outfile = join(dir, 'kit.mjs');
  await build({
    stdin: { resolveDir: join(process.cwd(), 'src'), contents: `
      export { CHURCHES, buildViennaChurches } from './geometry/heroes/viennaChurches';
      export { buildStephansdom } from './geometry/stephansdom';
      export { DomKit, weather, TRIM } from './geometry/heroes/domKit';
      export { MeshStandardMaterial, Ray, Vector3 } from 'three';
      export { taskFor } from './render/shapes';
      export { shape } from './render/weld';` },
    bundle: true, format: 'esm', platform: 'node', outfile, define: { 'import.meta.env': '{}' },
  });
  const { CHURCHES, buildViennaChurches, buildStephansdom, DomKit, weather, TRIM, MeshStandardMaterial, Ray, Vector3, taskFor, shape } = await import(outfile);
  const material = new MeshStandardMaterial();
  const finishes = new Proxy({}, { get: () => material });
  for (const cell of [0.55, 0.75]) for (const [name, draw] of [
    ['hood', k => k.saint(0, 20, 0, 1.5)],
    ['low hood', k => k.saint(0, 20, 0, 1.5, false)],
    ['pinnacle', k => k.pinnacle(TRIM, 0, 20, 0, 3, 0.55)],
  ]) {
    const k = new DomKit();
    draw(k);
    const edges = new Map();
    let faces = 0;
    for (const m of k.meshes(finishes)) {
      if (!m.userData.lod || m.userData.lod.upTo) continue;
      weather(m.geometry, () => 0, 0.7, 2.5);
      const task = taskFor(m, 0, cell, 'sole');
      assert.equal(task.coarse, null, name + ' simplified twice');
      const { arrays, chunks, index } = shape(task).near;
      for (const { corner, from, count } of chunks) for (let i = from; i < from + count; i += 3) {
        const p = [0, 1, 2].map(j => new Vector3().fromArray(arrays[0], (corner + index[i+j]) * 3));
        const keys = p.map(v => v.toArray().map(x => Math.round(x * 1e5)).join(','));
        for (let j = 0; j < 3; j++) {
          const a = keys[j], b = keys[(j+1)%3];
          const key = a < b ? a+' '+b : b+' '+a;
          edges.set(key, (edges.get(key) ?? 0) + (a < b ? 1 : -1));
        }
        const [a, b, c] = p;
        const longest = Math.max(a.distanceToSquared(b), b.distanceToSquared(c), c.distanceToSquared(a));
        assert(b.sub(a).cross(c.sub(a)).length() > 0.01 * longest, name + ' needle');
        faces++;
      }
    }
    assert(faces && [...edges.values()].every(v => v === 0), name + ' open or reversed edge');
    console.log(cell, name, faces);
  }
  if (['--all', '--churches'].includes(process.argv[2])) {
    const { drawnModels } = await import('./drawn_models.mjs');
    const filter = process.argv[3] ?? '';
    let landmarks = 0, levels = 0, dom = 0;
    function audit(group, name) {
      landmarks++;
      let total = 0, soffits = 0, changed = 0;
      group.updateMatrixWorld(true);
      group.traverseVisible(m => {
        if (!m.isMesh || m.isInstancedMesh || m.userData.lod?.upTo) return;
        if (!m.userData.lod && !m.material.userData?.carved) return;
        const pos = m.geometry.attributes.position;
        if (m.geometry.index || pos.isInterleavedBufferAttribute) return;
        const task = taskFor(m, 0, 0.55, 'shared');
        const src = pos.array.slice();
        // A unique source corner survives sorting into draw chunks. Check
        // winding and displacement by comparing the ordered triples exactly.
        task.parts.push({ name: 'source', size: 1, stride: 1, offset: 0, normalized: false,
          array: Float32Array.from({ length: pos.count }, (_, i) => i) });
        const result = shape(task);
        const { arrays, index, chunks } = result.coarse ?? result.near;
        const ids = arrays[result.layout.find(p => p.name === 'source').at];
        const a = new Vector3(), b = new Vector3(), c = new Vector3();
        for (const { from, count, corner } of chunks) for (let i = from; i < from + count; i += 3) {
          const src0 = ids[corner + index[i]];
          for (let j = 0; j < 3; j++) {
            const t = corner + index[i+j];
            if (ids[t] !== src0+j || arrays[0][3*t] !== src[3*(src0+j)] ||
                arrays[0][3*t+1] !== src[3*(src0+j)+1] || arrays[0][3*t+2] !== src[3*(src0+j)+2]) changed++;
          }
          a.fromArray(src, 3*src0);
          const n = b.fromArray(src, 3*src0+3).sub(a).cross(c.fromArray(src, 3*src0+6).sub(a));
          if (a.y > 12 && n.y < 0 && n.y > -0.06 && Math.hypot(n.x,n.z) < -0.4*n.y) soffits++;
        }
        assert.equal(index.length, pos.count, name + ' dropped faces');
        total += pos.count / 3;
      });
      if (!total) return;
      levels++;
      console.log(name, { total, soffits, changed });
      assert.equal(changed, 0, name + ' displaced corners');
      if (name.startsWith('stephansdom/')) dom += total;
    }
    if (process.argv[2] === '--churches') {
      // A ray through each of three storeys of the northern Heidenturm.
      // At this oblique angle the side of the opening alone hides the sky.
      // Pixel centres in the original southwest view at 1230 × 840.
      const eye = new Vector3(-58, 8.23486, 58);
      const z = new Vector3(-9.1, 19.93486, 12.8).sub(eye).normalize();
      const x = z.clone().cross(new Vector3(0, 1, 0)).normalize(), y = x.clone().cross(z);
      const f = 420 / Math.tan(52 * Math.PI / 180);
      const rays = [[466, 332], [465, 350], [463, 371]].map(([u, v]) =>
        new Ray(eye, z.clone().addScaledVector(x, (u + 0.5 - 615) / f).addScaledVector(y, (420 - v - 0.5) / f).normalize()));
      const parts = JSON.parse(readFileSync('public/data/innere-stadt.json')).buildings.filter(b => b.name.startsWith('Stephansdom'));
      for (const share of ['towers', 'choir', 'nave']) {
        const { group } = buildStephansdom(parts, share);
        if (share === 'choir') {
          const a = new Vector3(), b = new Vector3(), c = new Vector3(), hit = new Vector3();
          group.traverseVisible(m => {
            if (!m.isMesh || m.userData.lod?.upTo || !rays.length) return;
            const p = m.geometry.attributes.position;
            for (let i = 0; i < p.count; i += 3) {
              a.fromBufferAttribute(p, i);
              b.fromBufferAttribute(p, i+1);
              c.fromBufferAttribute(p, i+2);
              for (let j = rays.length-1; j >= 0; j--) {
                if (rays[j].intersectTriangle(a, b, c, true, hit) && Math.abs(hit.z + 9.38) < 0.01) rays.splice(j, 1);
              }
            }
          });
          assert.equal(rays.length, 0, 'sky through a tower window reveal');
        }
        audit(group, 'stephansdom/' + share);
      }
      for (const [name] of CHURCHES) audit(buildViennaChurches({}, name).group, 'churches/' + name);
      assert(dom > 0 && dom <= 120000, 'cathedral shell triangle budget ' + dom);
    } else {
      await drawnModels({
        full: true,
        want: name => name !== 'houses' && !name.startsWith('foot/') && name.includes(filter),
        audit,
      });
    }
    console.log({ landmarks, levels, dom });
    assert(landmarks && (filter || levels));
  }
} finally {
  rmSync(dir, { recursive: true, force: true });
}
// Importing the renderer starts the frame scheduler’s MessageChannel.
process.exit(0);

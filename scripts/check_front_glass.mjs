// Exercise the window, flag and shop branches of meshes together on every
// authored front. Omit masonry to keep peak memory low. Test lamp coverage
// in a common ground plane, as each panel and lamp receive the same offset.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { openModels } from './walk_models.mjs';
import { checkShopLights } from './check_shop_lights.mjs';
import { UNMAPPED } from '../src/geometry/windowAddress.ts';
globalThis.Path2D = class {};
const { city, load, tmp } = await openModels(process.cwd());
let unmapped = 0,
  recovered = 0,
  checked = 0,
  missing = 0,
  fronts = 0,
  shops = 0,
  lit = 0,
  glass = 0,
  flags = 0;
try {
  const m = await load(
    'front-lamps',
    `export {drawFront} from './fronts/build';export {FRONTS} from './fronts';export {PIECES} from './fronts/pieces';export {ensureWinding} from './rings';export {meshes,Part} from './heroes/iconicKit';export {displayLights} from '../render/lamps';export {Group,MeshStandardMaterial} from 'three';`,
  );
  for (const b of city.all) {
    const plan = m.FRONTS.get(b.id);
    if (!plan) continue;
    const ring = m.ensureWinding(b.outer, true),
      n = ring.length;
    const part = m.drawFront(plan, ring, (k) => (ring === b.outer ? k : (n - 2 - k + n) % n), undefined, m.PIECES);
    if (!part) continue;
    fronts++;
    const p = new m.Part(),
      pos = part.pos,
      raw = { shop: [], fabric: [] };
    part.tint.forEach((t, i) => {
      const k = t.split('#')[0];
      if (!['glass', 'warm', 'shop', 'fabric'].includes(k)) return;
      const j = p.tint.length,
        v = (a) => Array.from(pos.slice(i * 9 + a, i * 9 + a + 3));
      p.tri(t, v(0), v(3), v(6));
      if (!part.rooms[i] && (k === 'glass' || k === 'warm')) unmapped++;
      if (part.rooms[i]) p.rooms[j] = part.rooms[i];
      if (part.wares[i]) p.wares[j] = part.wares[i];
      if (k === 'shop' || k === 'fabric')
        raw[k].push(...(part.rooms[i] ?? (k === 'shop' ? [0.5, 0.02, 0.5, 0.02, 0.5, 0.02] : [0, 0, 0, 0, 0, 0])));
    });
    part.free();
    const group = new m.Group();
    group.name = b.id;
    for (const mesh of m.meshes(p, city.data, b.id, (kind, usual) => {
      const mat = kind === 'shop' ? new m.MeshStandardMaterial() : usual();
      mat.name = kind;
      return mat;
    })) {
      const k = mesh.material.name,
        a = mesh.geometry.attributes;
      assert.equal(a.uv.count, a.position.count);
      if (k === 'fabric' || k === 'shop') assert.deepEqual(a.uv.array, new Float32Array(raw[k]));
      if (k === 'fabric') {
        flags += a.uv.count / 3;
        assert.equal(mesh.userData.moves, 6);
      }
      if (k === 'shop') {
        shops += a.position.count / 3;
        assert(a.aShop && a.aRoom);
      } else assert(!a.aRoom && !a.aShop);
      if (k === 'glass' || k === 'warm') {
        glass += a.position.count / 3;
        assert('G_CASEMENT' in mesh.material.defines);
        for (let i = 0; i < a.uv.count; i += 3) if (a.uv.getX(i) !== UNMAPPED) recovered++;
      }
      group.add(mesh);
    }
    const zero = () => 0,
      sources = m.displayLights(group, zero, zero);
    lit += sources.length;
    const result = checkShopLights(group, sources, zero, zero, false);
    checked += result.checked;
    missing += result.missing.length;
    assert.deepEqual(result.missing, [], b.id);
  }
  console.log({
    unmapped,
    recovered: recovered - (glass - unmapped),
    reflectiveOnly: glass - recovered,
    fronts,
    glass,
    flags,
    shops,
    lit,
    checked,
    missing,
  });
  assert(missing === 0 && checked > 0 && recovered > glass - unmapped);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
process.exit(0);

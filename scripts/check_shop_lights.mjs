// Audit hand-built fronts before the builder packs their meshes. Use a fresh
// unminified scratch build without baked parts or a persistent browser cache.
// For each JS bundle containing function displayLights, pipe it into a temp
// file, then replace the scratch copy. Load the city and collect SHOP_LIGHT
// console messages from its workers. Each line names a parcel, triangles
// checked and any uncovered positions in world metres. No production hook.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export function checkShopLights(group, lamps, base, street, report = true) {
  const sources = lamps.filter(l => l.color === '#ffe2b4' && l.power > 0);
  let checked = 0;
  const missing = [];
  group.updateMatrixWorld(true);
  group.traverse(mesh => {
    if (!mesh.isMesh) return;
    const { attributes, index, drawRange } = mesh.geometry;
    const { position, aRoom, aShop, aFoot, aBld } = attributes;
    if (!aRoom || !aShop || aFoot) return;
    // Independent of the emitter calculation. Find the world bounds of
    // each glazed triangle, including arch fans.
    const end = Math.min(drawRange.start + drawRange.count, index?.count ?? position.count);
    const point = mesh.position.clone(), lo = point.clone(), hi = point.clone();
    for (let k = drawRange.start; k + 2 < end; k += 3) {
      const i = index ? index.getX(k) : k;
      const r = aRoom.count === 1 ? 0 : i;
      if (aRoom.getZ(r) >= 8388608 || aRoom.getX(r) <= 0 || aRoom.getY(r) <= 0) continue;
      lo.set(Infinity, Infinity, Infinity);
      hi.set(-Infinity, -Infinity, -Infinity);
      for (let j = k; j < k + 3; j++) {
        point.fromBufferAttribute(position, index ? index.getX(j) : j).applyMatrix4(mesh.matrixWorld);
        lo.min(point);
        hi.max(point);
      }
      checked++;
      const c = lo.lerp(hi, 0.5);
      const b = aBld ? aBld.getX(aBld.count === 1 ? 0 : i) - 1 : -1;
      c.y += b >= 0 || mesh.userData.rigid ? base(b) : street(c.x, c.z);
      if (!sources.some(l => c.distanceTo(l) < l.reach)) missing.push(c.toArray().map(v => +v.toFixed(2)));
    }
  });
  if (checked && report) console.warn('SHOP_LIGHT', JSON.stringify({ id: group.name, checked, missing }));
  return { checked, missing };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const source = readFileSync(0, 'utf8');
  const hook = /function displayLights\((\w+), (\w+), (\w+)\) \{[^]*?\n  return (\w+);\n\}/;
  if (!source.match(hook)) throw new Error('Missing displayLights hook. Check the unminified bundle.');
  process.stdout.write(source.replace(hook, (fn, group, base, street, out) =>
    fn.replace('  return ' + out + ';', '  (' + checkShopLights + ')(' + [group, out, base, street].join(', ') + ');\n  return ' + out + ';')
  ));
}

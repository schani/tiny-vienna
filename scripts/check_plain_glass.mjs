// Node 22.18+. Survey the actual glass buffers after the triangle fans have
// been built. A sloping roof, the return of a box or a railing isn't a room.
import assert from 'node:assert/strict';
import { rmSync } from 'node:fs';
import { openModels } from './walk_models.mjs';
import { UNMAPPED } from '../src/geometry/windowAddress.ts';

globalThis.Path2D ??= class {};
const { raw, tmp } = await openModels(process.cwd());
try {
  for (const key of process.argv.length > 2 ? process.argv.slice(2) : ['iconic/w110548902', 'neueBurg']) {
    const { group } = await raw(key);
    let glass = 0,
      rooms = 0,
      bare = 0,
      lit = 0,
      missing = 0;
    const examples = [];
    group.traverse((o) => {
      const d = o.material?.defines;
      if (!d || !('G_PANE' in d)) return;
      const { position: p, uv } = o.geometry.attributes;
      const emissive = o.material.emissive.r > 0;
      for (let i = 0; i < p.count; i += 3) {
        glass++;
        if (emissive) lit++;
        if ('G_CASEMENT' in d && uv && uv.getX(i) !== UNMAPPED) {
          rooms++;
          for (const get of [(j) => uv.getX(j), (j) => uv.getY(j)]) {
            const id = Math.floor(get(i) * 0.5 + 0.25);
            for (let j = i; j < i + 3; j++) assert.equal(Math.floor(get(j) * 0.5 + 0.25), id);
          }
          continue;
        }
        bare++;
        const width = Math.hypot(p.getX(i + 1) - p.getX(i), p.getZ(i + 1) - p.getZ(i));
        const height = p.getY(i + 2) - p.getY(i);
        if (width > 0.19 && height > 0.24 && Math.abs(p.getY(i) - p.getY(i + 1)) < 0.02) {
          missing++;
          if (examples.length < 3) examples.push([p.getX(i), p.getY(i), p.getZ(i), width, height].map((v) => +v.toFixed(2)));
        }
      }
    });
    console.log(key, { glass, lit, rooms, bare, missing, examples });
    assert(rooms > 0 && missing === 0);
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
process.exit(0);

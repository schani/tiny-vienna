// The cathedral uses the exterior kit, outside check_tight's landmark list.
// Test the full arch independently of the wall and the relief behind it.
import { strict as assert } from 'node:assert';
import { Vector3 } from 'three';
import { OutKit } from '../src/geometry/dom/outKit';
import { lackner, oilMount } from '../src/geometry/heroes/domLackner';

const kit = new OutKit();
oilMount(kit);
const frame = kit.taken('frame');
const width = 960, height = 300, dot = new Vector3();
const hit = new Uint8Array(width * height);
for (const { parts, places } of frame.pieces) for (const matrix of places) for (const { pos } of parts) {
  const point = (i: number) => {
    dot.fromArray(pos, i).applyMatrix4(matrix);
    return [(dot.x - lackner.x) * 500 + width / 2, (dot.y - lackner.y - .65) * 500];
  };
  for (let i = 0; i < pos.length; i += 9) {
    const [a, b] = point(i), [c, d] = point(i + 3), [e, f] = point(i + 6);
    const det = (c-a)*(f-b)-(d-b)*(e-a);
    if (Math.abs(det) < 1e-7) continue;
    for (let y = Math.max(0, Math.ceil(Math.min(b,d,f))); y <= Math.min(height-1, Math.max(b,d,f)); y++) {
      for (let x = Math.max(0, Math.ceil(Math.min(a,c,e))); x <= Math.min(width-1, Math.max(a,c,e)); x++) {
        const u = ((x-a)*(f-b)-(y-b)*(e-a))/det, v = ((c-a)*(y-b)-(d-b)*(x-a))/det;
        if (u >= -1e-7 && v >= -1e-7 && u+v <= 1.0000001) hit[y*width+x] = 1;
      }
    }
  }
}
let holes = 0;
for (let x = 0; x < width; x++) {
  const reveal = 1.055 - .353 * ((x-width/2)/498.5)**2;
  for (let y = Math.ceil((reveal-.65)*500)+1; y < 280; y++) holes += 1-hit[y*width+x];
}
console.log('Lackner arch at 2 mm resolution, uncovered samples', holes);
assert.equal(holes, 0);

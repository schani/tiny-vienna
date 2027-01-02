import { select } from './features';
import { Greens } from '../../src/geometry/greens';
import * as THREE from 'three';
import { rustic } from '../../src/geometry/landmarks/palais-lieben-auspitz/members';
import { elevations } from './tool';
import { frontPart, meshes, Part } from '../../src/geometry/heroes/iconicKit';
import { supple } from '../../src/render/crooked';
import { taskFor } from '../../src/render/shapes';
import { shape } from '../../src/render/weld';
import { crate, cratesReady } from '../../src/render/crate';
import { corners } from '../../src/geometry/drawers';

// Sweep one grid cell in height. A bevel that survives at just one
// phase can grow from centimetres to a whole dark course.
function* courses() {
  for (const angle of [-0.73, 0, 0.33, 1.41]) for (let j = 0; j < 16; j++) {
    const part = new Part(), stones = new Part();
    stones.flat('#f1e5c6', -3, 3, 0, 10, 0);
    rustic(stones, '#f1e5c6', -3, 3, 0.2, 9.8, 0.06, 0.55, 3, [], 0, 0.035);
    part.add(stones, -134.46, 1.25 + j * 0.55 / 16, -633.8, angle);
    yield { id: `rustic ${angle} ${j}`, part, base: 0, angles: [angle] };
  }
}

// Check the two spring points and every shared edge, including after
// placing a stamp at an angle. A dropped span can leave two connected
// islands and escape the individual loose-triangle test.
function checkArch() {
  const placed = frontPart('#efede0', () => {
    const arch = new Part(), p = new Part();
    arch.arc('#ecdece', 0, 0, 1, 1.2, 0, .1);
    p.add(arch, -134, 2, -633, .4);
    return p;
  });
  const { pos, levels } = placed;
  const ribbon = levels.flatMap((role, i) => role === 2 ? [i] : []);
  if (ribbon.length !== 16) throw Error('Expected eight spans for a half arch');
  const point = (i: number, k: number) => pos.slice(9*i+3*k, 9*i+3*k+3).join();
  for (let i = 2; i < ribbon.length; i += 2) {
    if (point(ribbon[i-1], 2) !== point(ribbon[i], 0) || point(ribbon[i-1], 1) !== point(ribbon[i], 1))
      throw Error('Break in the arch at span ' + i/2);
  }
  for (const i of [ribbon[0], ribbon[15]]) if (Math.abs(pos[9*i+1] - 2) > 1e-5 && Math.abs(pos[9*i+7] - 2) > 1e-5)
    throw Error('Arch misses the spring line');
  placed.free();
}

/** Plain materials keep the check independent of the DOM and of lighting. */
export async function* fronts(masonry: boolean) {
  checkArch();
  await cratesReady;
  for await (const { id, part, base, angles } of masonry ? courses() : elevations()) {
    const profile = select(id, part, base);
    const list = [], fine = [], materials = [], hero = [];
    const box = new THREE.Box3(), per = new Map(), detail = new Map();
    for (const m of meshes(part, { buildings: [] }, '', name => new THREE.MeshStandardMaterial({ name }), { greens: new Greens(), index: -1, front: !masonry })) {
      if ((m as THREE.InstancedMesh).isInstancedMesh || Array.isArray(m.material)) continue;
      m.geometry.translate(0, base, 0);
      if (!masonry) supple(m.geometry);
      m.geometry.computeBoundingBox();
      box.union(m.geometry.boundingBox!);
      const task = taskFor(m, 0, 0.55, 'sole');
      if (task.coarse) {
        task.coarse.walls = true;
        task.coarse.front = !masonry;
        task.coarse.pane = m.material.name === 'glass' || m.material.name === 'warm';
      }
      const r = shape(task);
      if (!r.near) continue;
      const material = materials.length;
      materials.push({ name: m.material.name, colors: {}, props: {} });
      if (m.material.name === 'glass' || m.material.name === 'warm') hero.push(material);
      const piece = [id, fine.length];
      corners(r.near, detail);
      fine.push(r.near);
      r.near = null;
      if (r.coarse) corners(r.coarse, per);
      list.push({ matrix: m.matrix.elements, material, userData: { shape: r, piece, fine: m.userData.fine } });
    }
    const { min, max } = box;
    const pieces = [{ key: id, box: [min.x,min.z,max.x,max.z], upTo: Infinity, angles }];
    const built = { authored: true, pieces, parcel: { meshes: list, materials }, hero, windows: [] };
    yield { id, profile, main: await crate(built, per), fine: await crate(fine, detail) };
  }
}

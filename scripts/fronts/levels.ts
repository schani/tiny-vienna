import { Greens } from "../../src/geometry/greens";
import * as THREE from 'three';
import { rustic } from '../../src/geometry/landmarks/palais-lieben-auspitz/members';
import { elevations } from './tool';
import { meshes, Part } from '../../src/geometry/heroes/iconicKit';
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

/** Plain materials keep the check independent of the DOM and of lighting. */
export async function* fronts(masonry: boolean) {
  await cratesReady;
  for await (const { id, part, base, angles } of masonry ? courses() : elevations()) {
    const list = [], fine = [], materials = [], hero = [];
    const box = new THREE.Box3(), per = new Map(), detail = new Map();
    for (const m of meshes(part, { buildings: [] }, '', name => new THREE.MeshStandardMaterial({ name }), { greens: new Greens(), index: -1 })) {
      if ((m as THREE.InstancedMesh).isInstancedMesh || Array.isArray(m.material)) continue;
      m.geometry.translate(0, base, 0);
      if (!masonry) supple(m.geometry);
      m.geometry.computeBoundingBox();
      box.union(m.geometry.boundingBox!);
      const task = taskFor(m, 0, 0.55, 'sole');
      const r = shape(task);
      if (!r.near) continue;
      const material = materials.length;
      materials.push({ colors: {}, props: {} });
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
    const built = { pieces, parcel: { meshes: list, materials }, hero, windows: [] };
    yield { id, main: await crate(built, per), fine: await crate(fine, detail) };
  }
}

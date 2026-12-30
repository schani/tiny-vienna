import * as THREE from 'three';
import { covered } from '../geometry/cover';
import { glazed } from '../geometry/facadeMaterial';
import { pavingMaterial } from '../geometry/paving';
import { laidByHand, ROOF_SPAN, strewn } from '../geometry/roofSheets';
import { flapping, ownGlow } from '../geometry/shopfronts';
import { letterMaterial } from '../geometry/shopLetters';
import { furnished } from '../geometry/shopRooms';
import { statueMaterial } from '../geometry/statueMesh';
import { mark } from './shading';

/**
 * One mesh for each shader program that the city needs, so that the driver compiles them while the shapes are still being built.
 * A program missing here is no fault, only a wait before the first picture.
 */
export function sampleMaterials(): THREE.Group {
  const all = new THREE.Group();
  const paving = new Set<THREE.Material>((['kerb', 'asphalt', 'granite'] as const).map(pavingMaterial));
  mark(pavingMaterial('asphalt'), 'G_ROAD');
  const picture = new THREE.DataTexture(new Uint8Array(4), 1, 1);
  picture.needsUpdate = true;
  const box = new THREE.BoxGeometry();
  const show = (mat: THREE.Material, as: 'mesh' | 'instances' | 'both' = 'mesh', shadow = true) => {
    for (const inst of as === 'both' ? [false, true] : [as === 'instances']) {
      const mesh = inst ? new THREE.InstancedMesh(box, mat, 1) : new THREE.Mesh(box, mat);
      mesh.castShadow = shadow && !mat.transparent;
      mesh.receiveShadow = true;
      // those that belong to houses
      mesh.userData.tagged = !paving.has(mat) && mat !== statueMaterial;
      all.add(mesh);
    }
  };
  const lit = (o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ map: picture, vertexColors: true, ...o });

  for (const side of [THREE.FrontSide, THREE.DoubleSide])
    for (const transparent of [false, true]) show(lit({ side, transparent }), 'both');
  show(statueMaterial);

  // walls and roofs
  const wall = glazed(lit(), picture, { grid: [1, 1, 1], pier: 0, openings: [[0, 0, 1, 1], [0, 0, 1, 1], [0, 0, 1, 1], [0, 0, 1, 1]], deep: [0, 0, 0], frame: '#fff', accent: [0, 0, 0, 0] });
  mark(wall, 'G_PLASTER');
  show(wall);
  const back = lit();
  mark(back, 'G_PLASTER', 'G_BACK');
  show(back);
  for (const [cols, rows, stray] of [[16, 18, 1], [0, 0, 0.6], [8, 12, 1]]) show(covered(laidByHand(lit(), cols, rows, stray)));
  show(covered(strewn(lit()), ROOF_SPAN.gravel));
  for (const [cols, rows, stray] of [[8, 26, 0.3], [0, 0, 0.5], [16, 18, 1], [0, 0, 0.6], [20, 24, 0.8]]) show(laidByHand(lit(), cols, rows, stray), stray === 0.6 || cols === 16 ? 'both' : 'mesh');

  // shops
  show(furnished(lit({ map: null })), 'mesh', false);
  show(letterMaterial(picture, '#fff', 0.1), 'mesh', false);
  show(ownGlow(lit()));
  show(ownGlow(lit({ map: null })));
  show(flapping(lit({ side: THREE.DoubleSide })));
  show(lit({ emissiveMap: picture, alphaTest: 0.5 }));
  show(new THREE.MeshLambertMaterial({ emissiveMap: picture, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), 'mesh', false);

  // streets
  for (const ground of ['G_LAWN', 'G_PATH', 'G_SOIL', 'G_CONCRETE'] as const) {
    const mat = lit();
    mark(mat, ground);
    show(mat, 'mesh', false);
  }
  for (const mat of paving) show(mat, 'mesh', false);
  return all;
}

import * as THREE from 'three';
import { covered } from '../geometry/cover';
import { glazed } from '../geometry/facadeMaterial';
import { carMaterials } from '../geometry/life/carShader';
import { dogSample } from '../geometry/life/dogs';
import { materials as rideMaterials } from '../geometry/life/ride';
import { laidWith, pavingMaterial } from '../geometry/paving';
import { laidByHand, ROOF_SPAN, strewn } from '../geometry/roofSheets';
import { flapping, ownGlow } from '../geometry/shopfronts';
import { letterMaterial } from '../geometry/shopLetters';
import { furnished } from '../geometry/shopRooms';
import { statueMaterial } from '../geometry/statueMesh';
import { rock } from '../geometry/wallStone';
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
  // unify() keeps vertexColors=false only when the geometry carries a color attribute that the material ignores
  const boxCol = box.clone();
  boxCol.setAttribute('color', new THREE.BufferAttribute(new Float32Array(boxCol.getAttribute('position').count * 3), 3));
  const show = (mat: THREE.Material, as: 'mesh' | 'instances' | 'both' = 'mesh', shadow = true, tagged = !paving.has(mat) && mat !== statueMaterial, geo: THREE.BufferGeometry = box) => {
    for (const inst of as === 'both' ? [false, true] : [as === 'instances']) {
      const mesh = inst ? new THREE.InstancedMesh(geo, mat, 1) : new THREE.Mesh(geo, mat);
      mesh.castShadow = shadow && !mat.transparent;
      mesh.receiveShadow = true;
      // those that belong to houses
      mesh.userData.tagged = tagged;
      all.add(mesh);
    }
  };
  const lit = (o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ map: picture, vertexColors: true, ...o });

  for (const side of [THREE.FrontSide, THREE.DoubleSide])
    for (const transparent of [false, true]) show(lit({ side, transparent }), 'both');
  // plain meshes whose corners carry unused vertex colours (kept vertexColors: false by unify)
  show(lit({ vertexColors: false }), 'both', false, true, boxCol);
  show(lit({ vertexColors: false, transparent: true }), 'mesh', false, true, boxCol);
  show(lit({ vertexColors: false, side: THREE.DoubleSide, transparent: true }), 'mesh', false, true, boxCol);
  show(statueMaterial);

  // walls and roofs (mark G_PLASTER before glazed() so define order matches facadeMaterial.ts)
  const wall = lit();
  mark(wall, 'G_PLASTER');
  glazed(wall, { grid: [1, 1, 1], pier: 0, openings: [[0, 0, 1, 1], [0, 0, 1, 1], [0, 0, 1, 1], [0, 0, 1, 1]], deep: [0, 0, 0], frame: '#fff', accent: [0, 0, 0, 0] });
  show(wall);
  const plaster = lit();
  mark(plaster, 'G_PLASTER');
  show(plaster, 'mesh', false);
  const back = lit();
  mark(back, 'G_PLASTER', 'G_BACK');
  show(back);
  for (const [cols, rows, stray] of [[16, 18, 1], [0, 0, 0.6], [8, 12, 1]]) show(covered(laidByHand(lit(), cols, rows, stray)));
  show(covered(strewn(lit()), ROOF_SPAN.gravel));
  for (const [cols, rows, stray] of [[8, 26, 0.3], [0, 0, 0.5], [16, 18, 1], [0, 0, 0.6], [20, 24, 0.8]]) show(laidByHand(lit(), cols, rows, stray), stray === 0.6 || cols === 16 ? 'both' : 'mesh');
  for (const [cols, rows, stray] of [[0, 0, 0.6], [16, 18, 1]]) show(laidByHand(lit({ vertexColors: false }), cols, rows, stray), 'mesh', false);

  // shops & landmarks
  show(furnished(lit({ map: null })), 'mesh', false);
  show(letterMaterial(picture, '#fff', 0.1), 'mesh', false);
  show(ownGlow(lit()));
  show(ownGlow(lit({ map: null })));
  show(flapping(lit({ side: THREE.DoubleSide })));
  show(lit({ emissiveMap: picture, alphaTest: 0.5 }));
  show(new THREE.MeshLambertMaterial({ emissiveMap: picture, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), 'mesh', false);

  const marked = (o: THREE.MeshStandardMaterialParameters, ...flags: Parameters<typeof mark>[1][]) => {
    const m = lit(o);
    mark(m, ...flags);
    return m;
  };
  show(marked({}, 'G_CLEAN'), 'both', false);
  show(marked({ side: THREE.DoubleSide }, 'G_CLEAN'), 'instances', false);
  show(marked({ transparent: true }, 'G_CLEAN'), 'mesh', false);
  show(marked({ side: THREE.DoubleSide, transparent: true }, 'G_CLEAN'), 'mesh', false);
  show(marked({ side: THREE.DoubleSide }, 'G_CLEAN', 'G_BASE'), 'mesh', false);
  show(marked({ side: THREE.DoubleSide, alphaTest: 0.5 }, 'G_CLEAN', 'G_SPRIG'), 'instances', true);
  show(marked({}, 'G_TIMBER', 'G_PANES'), 'mesh', false);
  show(marked({}, 'G_PANES', 'G_PANE'), 'mesh', false);
  const casement = lit({ map: null });
  casement.defines = { ...casement.defines, USE_UV: '', G_CASEMENT: '' };
  mark(casement, 'G_PANES', 'G_PANE');
  show(casement, 'mesh', false);
  show(marked({}, 'G_WORN'), 'mesh', false);
  show(marked({}, 'G_MIRROR'), 'mesh', false);
  // mineral stone variants drawn at the opening view (walking-only stones are compiled in prepareMinerals)
  for (const mineral of [rock.limestone, rock.sandstone, rock.granite]) {
    const stone = lit();
    stone.defines = { ...stone.defines, G_MINERAL: mineral };
    show(stone);
  }

  // streets & squashed paving on courtyards/landmarks
  for (const ground of ['G_LAWN', 'G_PATH', 'G_SOIL', 'G_CONCRETE'] as const) show(marked({}, ground), 'mesh', false);
  for (const mat of paving) show(mat, 'mesh', false, false);
  const graniteRoad = laidWith(new THREE.MeshStandardMaterial({ roughness: 0.9, vertexColors: true }), 'granite');
  mark(graniteRoad, 'G_ROAD');
  show(graniteRoad, 'mesh', false, false);
  for (const kind of ['kerb', 'asphalt', 'granite'] as const) {
    const mat = laidWith(new THREE.MeshStandardMaterial({ roughness: 0.9, vertexColors: true }), kind);
    if (kind === 'asphalt') mark(mat, 'G_ROAD');
    show(mat, 'mesh', false, true);
  }

  // vehicles (cars & trams): their InstancedMeshes are created lazily on first commit, so compile them up front
  const car = carMaterials({ wheel: new THREE.Vector4(), drives: 0 }, true);
  const carBody = new THREE.InstancedMesh(box, car.solid, 1);
  carBody.castShadow = carBody.receiveShadow = true;
  carBody.customDepthMaterial = car.depth;
  const carGlass = new THREE.InstancedMesh(box, car.clear, 1);
  const [rideMat, rideDepth] = rideMaterials();
  const rideMesh = new THREE.InstancedMesh(box, rideMat, 1);
  rideMesh.castShadow = rideMesh.receiveShadow = true;
  rideMesh.customDepthMaterial = rideDepth;
  const dog = dogSample(picture);
  const dogMesh = new THREE.Mesh(box, dog.material);
  dogMesh.castShadow = dogMesh.receiveShadow = true;
  dogMesh.customDepthMaterial = dog.depth;
  all.add(carBody, carGlass, rideMesh, dogMesh);
  return all;
}

/** Walking-only mineral stone variants (outer landmarks), compiled in parallel once the city is open. */
export function streetMineralMaterials(): THREE.Group {
  const all = new THREE.Group();
  const box = new THREE.BoxGeometry();
  for (const mineral of [rock.conglomerate, rock.rubble, rock.fineAggregate]) {
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true });
    mat.defines = { ...mat.defines, G_MINERAL: mineral };
    const mesh = new THREE.Mesh(box, mat);
    mesh.castShadow = mesh.receiveShadow = true;
    all.add(mesh);
  }
  return all;
}

import { copyMaterial } from '../../render/copyMaterial';
import { rock } from '../wallStone';
import * as THREE from 'three';
import type { CityData } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, offset, Part } from '../heroes/iconicKit';
import { IN_HALL, LONE, opening } from './schottentor/form';
import { hall } from './schottentor/hall';
import { pit } from './schottentor/pit';
import { subways } from './schottentor/subway';
import { canopy, platform, shelter } from './schottentor/shelter';
import { stair } from './schottentor/stairs';
import { outward } from './schottenstift/kit';

/**
 * Schottentor interchange (Kurt Schlauss, 1961), called Jonas-Reindl: open pit with the lower tram loop round it, stairs and flat roofs.
 * Rim, stairs, roofs: surface map and laser scan of the city (data.wien.gv.at, CC BY 4.0); the rest: photographs in reference/landmarks/schottentor.
 * All ground inside the `cuts` belongs to this model; the upper loop with its rails is the city's.
 * The subways to the three stairs across the street are assumed (see SUBWAYS in schottentor/form.ts).
 */
let glass: THREE.MeshStandardMaterial | undefined;
let walls: THREE.MeshStandardMaterial | undefined;
let aggregate: THREE.MeshStandardMaterial | undefined;

export default (data: CityData): HeroModuleResult => {
  const p = new Part(), under = new Part(), clear = new Part();
  pit(p);
  hall(under);
  subways(under);
  for (const s of IN_HALL) stair(under, clear, s);
  for (const s of LONE) stair(under, clear, s);
  shelter(p, IN_HALL);
  platform(p);
  for (const s of LONE.slice(1)) canopy(p, offset(outward(opening(s)), 0.35, true), { deep: 0.3, lamps: 1.3, top: 3.14, slim: true });

  // the hall is lit day and night: by night its plain walls and floor glow faintly in the light of the strips
  walls ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, emissive: new THREE.Color('#7a5a2c'), emissiveIntensity: 0 });
  walls.userData.share = 0.36;
  glass ??= new THREE.MeshStandardMaterial({ color: '#d5e6e6', roughness: 0.06, metalness: 0, transparent: true, opacity: 0.2, depthWrite: false });
  const below = meshes(under, data);
  for (const m of below) {
    const s = m.material as THREE.MeshStandardMaterial;
    if (s.map || s.metalness || s.roughness !== 0.8) continue;
    if (s.defines?.G_MINERAL) {
      aggregate ??= copyMaterial(walls);
      aggregate.defines = { ...walls.defines, G_MINERAL: rock.fineAggregate };
      m.material = aggregate;
    } else m.material = walls;
  }
  const panes = meshes(clear, data);
  for (const m of panes) { m.material = glass; m.castShadow = false; }
  const group = new THREE.Group();
  group.name = 'schottentor';
  group.add(...meshes(p, data), ...below, ...panes);
  return { group, emissiveMaterials: [...litSkins(), walls, ...(aggregate ? [aggregate] : [])], skipIds: [] };
};

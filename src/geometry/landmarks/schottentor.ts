import * as THREE from 'three';
import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, offset, Part } from '../heroes/iconicKit';
import { hall } from './schottentor/hall';
import { pit } from './schottentor/pit';
import { canopy, platform, shelter } from './schottentor/shelter';
import { opening, stair, type Stair } from './schottentor/stairs';
import { outward } from './schottenstift/kit';

/**
 * Schottentor interchange (Kurt Schlauss, 1961), called Jonas-Reindl: open pit with the lower tram loop round it, stairs and flat roofs.
 * Rim, stairs, roofs: surface map and laser scan of the city (data.wien.gv.at, CC BY 4.0); the rest: photographs in reference/landmarks/schottentor.
 * All ground inside the `cuts` belongs to this model; the upper loop with its rails is the city's.
 */
const IN_HALL: Stair[] = [
  { a: [-622.4, -843.2], b: [-625.9, -848.4], len: 11.45, posters: ['#1d3f86', '#c8102e'] },
  { a: [-587.8, -873.1], b: [-586.0, -870.5], len: 6.5, posters: ['#e8b321', '#3f7d4e'] },
  { a: [-573.2, -876.8], b: [-578.4, -873.2], len: 8.4, posters: ['#3f7d4e', '#c8102e'] },
];
const LONE: Stair[] = [
  { a: [-570.3, -852.5], b: [-566.7, -847.3], len: 9.1, lone: true, posters: ['#c8102e', '#1d3f86'] },
  { a: [-557.3, -895.5], b: [-551.9, -899.1], len: 7.95, lone: true, posters: ['#e8b321', '#1d3f86'] },
  { a: [-532.5, -870.8], b: [-537.8, -867.1], len: 7.95, lone: true, posters: ['#3f7d4e', '#e8b321'] },
];

let glass: THREE.MeshStandardMaterial | undefined;
let walls: THREE.MeshStandardMaterial | undefined;

export default (data: CityData): HeroModuleResult => {
  const p = new Part(), under = new Part(), clear = new Part();
  pit(p);
  hall(under, IN_HALL);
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
  for (const m of below) { const s = m.material as THREE.MeshStandardMaterial; if (!s.map && !s.metalness && s.roughness === 0.8) m.material = walls; }
  const panes = meshes(clear, data);
  for (const m of panes) { m.material = glass; m.castShadow = false; }
  const group = new THREE.Group();
  group.name = 'schottentor';
  group.add(...meshes(p, data), ...below, ...panes);
  return { group, emissiveMaterials: [...litSkins(), walls], skipIds: [] };
};

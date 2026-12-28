import type * as THREE from 'three';
import { countUses } from '../render/compact';
import { isDense, taskFor } from '../render/shapes';
import { recipesOf } from '../render/recipes';
import { shape } from '../render/weld';
import type { BuildingRecord, CityData } from '../types';
import { tagMesh } from './cutaway';
import { indexFootprints } from './footprints';
import type { HeroModuleResult } from './heroTypes';
import { buildHofburgComplex } from './heroes/hofburgComplex';
import { buildIconicBuildings } from './heroes/iconicBuildings';
import { buildLandmarksEast } from './heroes/landmarksEast';
import { buildLandmarksInner } from './heroes/landmarksInner';
import { buildLandmarksWest } from './heroes/landmarksWest';
import { buildNeueBurg } from './heroes/neueBurg';
import { buildStaatsoperAndAlbertina } from './heroes/staatsoperAndAlbertina';
import { buildViennaChurches } from './heroes/viennaChurches';
import { mergeStatic } from './mergeStatic';
import { pack, type Parcel } from './parcel';
import { buildStephansdom, type DomShare } from './stephansdom';
import { raiseBuildings, setRelief, type Relief } from './terrain';

/** Builds one landmark module ready to draw: model, building numbers, one mesh per material, height of the ground. */

export interface City { data: CityData; buildings: BuildingRecord[]; relief: Relief; /** metres that coarse twins may leave out */ cell: number }
export interface BuiltHero { parcel: Parcel; glowing: number[]; skipIds: string[]; steamPoints: HeroModuleResult['steamPoints'] }

const isDom = (b: BuildingRecord) => b.name.startsWith('Stephansdom');
const dom = (share: DomShare) => (data: CityData): HeroModuleResult => {
  const { group, lit } = buildStephansdom(data.buildings.filter(isDom), share);
  return { group, emissiveMaterials: lit, skipIds: [], skipPredicate: isDom };
};
/** Those with the same name before the dash become one. */
export const HEROES = {
  'stephansdom-towers': dom('towers'),
  'stephansdom-choir': dom('choir'),
  'stephansdom-nave': dom('nave'),
  staatsoper: buildStaatsoperAndAlbertina,
  hofburg: buildHofburgComplex,
  neueBurg: buildNeueBurg,
  churches: buildViennaChurches,
  iconic: buildIconicBuildings,
  inner: buildLandmarksInner,
  west: buildLandmarksWest,
  east: buildLandmarksEast,
} satisfies Record<string, (data: CityData) => HeroModuleResult>;
export type HeroName = keyof typeof HEROES;

/** Returns the builder for one city. */
export function heroWorks(city: City): (name: HeroName) => { hero: BuiltHero; moved: Transferable[] } {
  setRelief(city.relief);
  const footprints = indexFootprints(city.buildings);
  const { data } = city;
  return (name) => {
    const hero: HeroModuleResult = HEROES[name](data);
    const { group } = hero;
    const mine = (b: BuildingRecord) => hero.skipIds.includes(b.id) || !!hero.skipPredicate?.(b);
    // each mesh learns which building it belongs to: one of the module's own if close, else any neighbour
    const own = new Set(data.buildings.flatMap((b, i) => (mine(b) ? [i] : [])));
    group.updateMatrixWorld(true);
    group.traverse((o) => {
      if (!(o as THREE.Mesh).isMesh) return;
      tagMesh(o as THREE.Mesh, (x, z) => {
        const i = footprints.nearest(x, z, 5, own);
        return i >= 0 ? i : footprints.nearest(x, z, 24);
      });
    });
    mergeStatic(group);
    raiseBuildings(group, 'landmark');
    group.updateMatrixWorld(true);
    countUses(group);
    group.traverse((o) => {
      const m = o as THREE.Mesh<THREE.BufferGeometry, THREE.Material>;
      if (!m.isMesh || (m as unknown as THREE.InstancedMesh).isInstancedMesh || !isDense(m)) return;
      if (!recipesOf(m.material).length && !Object.values(m.material).some((v) => (v as THREE.Texture | null)?.isTexture)) m.geometry.deleteAttribute('uv');
      m.userData.shape = shape(taskFor(m, 0, city.cell, 'shared'));
    });
    const { parcel, extra, moved } = pack(group, hero.emissiveMaterials);
    return { hero: { parcel, glowing: extra, skipIds: [...hero.skipIds, ...city.buildings.filter(mine).map((b) => b.id)], steamPoints: hero.steamPoints }, moved };
  };
}

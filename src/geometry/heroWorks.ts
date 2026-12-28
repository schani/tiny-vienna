import * as THREE from 'three';
import type { BuildingRecord, CityData } from '../types';
import type { HeroModuleResult } from './heroTypes';
import { buildHofburgComplex } from './heroes/hofburgComplex';
import { buildIconicBuildings } from './heroes/iconicBuildings';
import { buildLandmarksEast } from './heroes/landmarksEast';
import { buildLandmarksInner } from './heroes/landmarksInner';
import { buildLandmarksWest } from './heroes/landmarksWest';
import { buildNeueBurg } from './heroes/neueBurg';
import { buildStaatsoperAndAlbertina } from './heroes/staatsoperAndAlbertina';
import { buildViennaChurches } from './heroes/viennaChurches';
import { buildStephansdom, type DomShare } from './stephansdom';

/** Finds the module that builds a landmark. */

const isDom = (b: BuildingRecord) => b.name.startsWith('Stephansdom');
const dom = (data: CityData, share?: string): HeroModuleResult => {
  const { group, lit } = buildStephansdom(data.buildings.filter(isDom), share as DomShare);
  return { group, emissiveMaterials: lit, skipIds: [], skipPredicate: isDom };
};
/** `only`: the part after the slash in heroes.ts */
const HEROES: Record<string, (data: CityData, only?: string) => HeroModuleResult> = {
  stephansdom: dom,
  staatsoper: buildStaatsoperAndAlbertina,
  hofburg: buildHofburgComplex,
  neueBurg: buildNeueBurg,
  churches: buildViennaChurches,
  iconic: buildIconicBuildings,
  inner: buildLandmarksInner,
  west: buildLandmarksWest,
  east: buildLandmarksEast,
};

const LANDMARKS = import.meta.glob<{ default: (data: CityData) => HeroModuleResult }>('./landmarks/*.ts');

/** `data`: the records of the city model; `all`: with those at the edge of the map */
export async function buildHero(name: string, data: CityData, all: BuildingRecord[], replaces: string[]): Promise<{ hero: HeroModuleResult; own: (b: BuildingRecord) => boolean }> {
  const [module, only] = name.split('/');
  if (module === 'landmarks') {
    const hero = (await LANDMARKS[`./landmarks/${only}.ts`]()).default({ ...data, buildings: all });
    const ids = new Set([...replaces, ...hero.skipIds]);
    return { hero, own: (b) => ids.has(b.id) || !!hero.skipPredicate?.(b) };
  }
  const hero = HEROES[module](data, only);
  const ids = new Set(hero.skipIds);
  return { hero, own: (b) => ids.has(b.id) || !!hero.skipPredicate?.(b) };
}

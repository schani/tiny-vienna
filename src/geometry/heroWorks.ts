import type { BuildingRecord, CityData } from '../types';
import type { HeroModuleResult } from './heroTypes';
import type { DomShare } from './stephansdom';

/** Finds the module that builds a landmark, loading each lazily so workers need not fetch or compile every hero up front. */

const isDom = (b: BuildingRecord) => b.name.startsWith('Stephansdom');
const dom = async (data: CityData, share?: string): Promise<HeroModuleResult> => {
  const { buildStephansdom } = await import('./stephansdom');
  const { group, lit } = buildStephansdom(data.buildings.filter(isDom), share as DomShare);
  return { group, emissiveMaterials: lit, skipIds: [], skipPredicate: isDom };
};
/** `only`: the part after the slash in heroes.ts */
const HEROES: Record<string, (data: CityData, only?: string) => Promise<HeroModuleResult>> = {
  stephansdom: dom,
  staatsoper: async (data) => (await import('./heroes/staatsoperAndAlbertina')).buildStaatsoperAndAlbertina(data),
  hofburg: async (data) => {
    const hero = (await import('./heroes/hofburgComplex')).buildHofburgComplex(data);
    await (await import('./heroes/schweizerVault')).paintVault(hero.group);
    return hero;
  },
  neueBurg: async (data) => (await import('./heroes/neueBurg')).buildNeueBurg(data),
  churches: async (data, only) => (await import('./heroes/viennaChurches')).buildViennaChurches(data, only),
  iconic: async (data, only) => (await import('./heroes/iconicBuildings')).buildIconicBuildings(data, only),
  inner: async (data, only) => (await import('./heroes/landmarksInner')).buildLandmarksInner(data, only),
  west: async (data, only) => (await import('./heroes/landmarksWest')).buildLandmarksWest(data, only),
  east: async (data, only) => (await import('./heroes/landmarksEast')).buildLandmarksEast(data, only),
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
  const hero = await HEROES[module](data, only);
  const ids = new Set(hero.skipIds);
  return { hero, own: (b) => ids.has(b.id) || !!hero.skipPredicate?.(b) };
}

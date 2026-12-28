import * as THREE from 'three';
import type { BuiltHero, HeroName } from './heroWorks';
import { unpack } from './parcel';

export interface Hero {
  group: THREE.Group;
  /** windows that light up at night */
  glowing: THREE.MeshStandardMaterial[];
  /** buildings it replaces */
  skipIds: string[];
  steamPoints: Array<{ x: number; y: number; z: number }>;
  setNightMode: (night: boolean) => void;
}

/** the longest first */
export const HERO_JOBS: HeroName[] = ['stephansdom-towers', 'stephansdom-choir', 'stephansdom-nave', 'west', 'east', 'staatsoper', 'hofburg', 'neueBurg', 'churches', 'inner', 'iconic'];

/** Puts together what the workers have built, by name. */
export function receiveHeroes(built: Array<[HeroName, BuiltHero]>): { stephansdom: Hero; others: Hero[] } {
  const heroes = new Map<string, Hero>();
  for (const [name, { parcel, glowing, skipIds, steamPoints }] of built) {
    const { group, materials } = unpack(parcel);
    const nightly = materials.filter((m) => m.userData.night) as THREE.MeshStandardMaterial[];
    const hero: Hero = {
      group, skipIds, steamPoints: steamPoints ?? [], glowing: glowing.map((i) => materials[i] as THREE.MeshStandardMaterial),
      setNightMode: (night) => nightly.forEach((m) => (m.emissiveIntensity = m.userData.night[night ? 1 : 0])),
    };
    const [whole] = name.split('-'), first = heroes.get(whole);
    if (!first) {
      heroes.set(whole, hero);
      continue;
    }
    first.group.add(...group.children);
    first.glowing.push(...hero.glowing);
    const others = first.setNightMode;
    first.setNightMode = (night) => {
      others(night);
      hero.setNightMode(night);
    };
  }
  const { stephansdom, ...others } = Object.fromEntries(heroes);
  return { stephansdom, others: Object.values(others) };
}

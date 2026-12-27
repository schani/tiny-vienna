import * as THREE from 'three';
import type { BuiltHero, City, HeroName } from './heroWorks';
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
const NAMES: HeroName[] = ['stephansdom', 'east', 'staatsoper', 'west', 'hofburg', 'neueBurg', 'churches', 'iconic', 'inner'];

/** Starts the workers that build the landmarks; they load their code until `build` is called. */
export function hireHeroBuilders(): (city: City) => Promise<Record<HeroName, Hero>> {
  const able = typeof OffscreenCanvas !== 'undefined';
  const workers = able ? Array.from({ length: Math.min(5, Math.max(2, (navigator.hardwareConcurrency || 4) - 2)) }, () => new Worker(new URL('./heroes.worker.ts', import.meta.url), { type: 'module' })) : [];
  return async (city) => {
    const built = {} as Record<HeroName, Hero>;
    const take = (name: HeroName, { parcel, glowing, skipIds, steamPoints }: BuiltHero) => {
      const { group, materials } = unpack(parcel);
      const nightly = materials.filter((m) => m.userData.night) as THREE.MeshStandardMaterial[];
      built[name] = {
        group, skipIds, steamPoints: steamPoints ?? [], glowing: glowing.map((i) => materials[i] as THREE.MeshStandardMaterial),
        setNightMode: (night) => nightly.forEach((m) => (m.emissiveIntensity = m.userData.night[night ? 1 : 0])),
      };
    };
    if (!able) {
      const build = (await import('./heroWorks')).heroWorks(city);
      for (const name of NAMES) take(name, build(name).hero);
      return built;
    }
    // shared out beforehand: the page is too busy to hand on work
    const share = workers.map((): HeroName[] => []);
    NAMES.forEach((name, k) => share[(k / workers.length) & 1 ? workers.length - 1 - (k % workers.length) : k % workers.length].push(name));
    await Promise.all(
      workers.map(
        (w, i) =>
          new Promise<void>((done, fail) => {
            const mine = share[i];
            w.onerror = (e) => fail(new Error(`${mine[0]}: ${e.message}`));
            w.onmessage = (e: MessageEvent<BuiltHero>) => {
              take(mine.shift()!, e.data);
              if (mine.length) return;
              w.terminate();
              done();
            };
            w.postMessage(city);
            for (const name of mine) w.postMessage(name);
          })
      )
    );
    return built;
  };
}

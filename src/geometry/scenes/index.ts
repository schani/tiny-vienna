import { concourses } from './concourse';
import { setHands } from '../clockHands';
import * as THREE from 'three';
import type { CityData } from '../../types';
import type { StatueRecord } from '../statues';
import type { StreetscapeData } from '../streetscape';
import { G } from '../../render/shading';
import { buildPlumes } from '../life/smoke';
import { buildFlags } from './flags';
import { buildFolk, SCENE_SPOTS } from './folk';
import { buildFountains } from './fountains';
import { flowerClock } from './flowerClock';
import { waterfowl } from './waterfowl';
import { buildPond } from './pond';
import { poolRims } from './pools';
import { elisabethGarden } from './elisabeth';
import { steamSources } from './steam';

export { SCENE_SPOTS };

export interface SceneState {
  /** 0..1 */
  night: number;
  /** 0..24 */
  hour: number;
  season: 'spring' | 'summer' | 'autumn' | 'winter';
  weather: 'clear' | 'rain' | 'snow' | 'fog';
  /** 0..1.5 */
  wind: number;
}

export interface Scenes {
  group: THREE.Group;
  set(s: SceneState): void;
  /** `hidden`: statues that are not drawn just now */
  update(dt: number, view: { x: number; z: number; zoom: number }, hidden: (r: StatueRecord) => boolean): void;
}

/** people and steam are smaller than two pixels below this zoom */
const NEAR = 2;
const PEOPLE = Object.values(SCENE_SPOTS).flat().concat({ x: -283, z: 146, r: 16 });
const POND = { x: -309.9, z: 189.2, r: 20 };

/**
 * Flags in the wind, the fountains, the pond of the Burggarten, steam, and small groups of people.
 * The flags carry `aBld`: pass the group to `cutaway.adopt`, so that they sink with a flattened building.
 */
export function buildScenes(data: CityData, streetscape: StreetscapeData | null, statues: StatueRecord[], renderer: THREE.WebGLRenderer): Scenes {
  const group = new THREE.Group();
  group.name = 'scenes';
  const passages = concourses(streetscape, renderer);
  group.add(passages.group);
  const flags = buildFlags(data);
  const pond = buildPond(data);
  const birds = waterfowl(group);
  const clock = flowerClock();
  group.add(clock.group);
  const garden = elisabethGarden(data);
  group.add(...garden.fixed, ...garden.pads);
  const fountains = buildFountains(statues);
  const steam = buildPlumes(steamSources(streetscape?.kiosks ?? []));
  const folk = buildFolk(data, streetscape?.kiosks);
  group.add(flags.mesh, fountains.group, steam.mesh, folk.group);
  if (pond.mesh) group.add(pond.mesh, ...poolRims(data));

  let ducks: THREE.InstancedMesh | null = null;
  return {
    group,
    set: (s) => {
      const winter = s.season === 'winter';
      setHands(G.gHands.value, s.hour);
      clock.set(s.hour, s.season);
      const cold = winter || s.season === 'autumn' || s.weather === 'snow';
      const open = s.hour < 4 || s.hour >= 8;
      flags.setWind(s.wind);
      pond.setIce(winter);
      birds.season(s.season);
      garden.setAutumn(s.season === 'autumn');
      for (const pad of garden.pads) pad.visible = !winter;
      G.gFreeze.value = winter ? 1 : 0;
      pond.setWind(s.wind);
      // the city drains its monumental fountains from November to spring
      fountains.setRunning(!winter);
      fountains.setWind(s.wind);
      steam.setShare({ vent: cold && open ? 1 : 0 });
      folk.set(s);
    },
    update: (dt, view, hidden) => {
      const reach = 700 / view.zoom + 10;
      const inView = (p: { x: number; z: number; r: number }) => Math.hypot(p.x - view.x, p.z - view.z) < reach + p.r;
      passages.update(view, dt);
      flags.update(dt, view.zoom);
      fountains.update(dt, view, hidden);
      birds.update(dt, view);
      steam.mesh.visible = view.zoom >= NEAR;
      if (steam.mesh.visible) steam.update();
      folk.group.visible = view.zoom >= NEAR && folk.count() > 0 && (PEOPLE.some(inView) || folk.stalls.some(inView));
      if (folk.group.visible) folk.update(dt);
      if (!pond.mesh || view.zoom < NEAR) return;
      if (!inView(POND)) return pond.update(dt, null);
      ducks ??= (group.parent?.getObjectByName('ducks') as THREE.InstancedMesh | undefined) ?? null;
      pond.update(dt, ducks);
    },
  };
}

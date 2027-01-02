import * as THREE from 'three';
import { belowFloor, belowFree, belowKnown, belowStand, loadBelow } from './geometry/below';
import { cathedralPlace } from './geometry/dom/place';
import type { Footprints } from './geometry/footprints';
import { WALKS } from './geometry/heroes';
import { covered as underBridge } from './geometry/landmarks/hohe-bruecke/level';
import { ROAD, TRACK, type WalkGrid } from './geometry/life/grid';
import { surfaceOf } from './geometry/parcel';
import { readPanels, streetPanels, type Panel } from './geometry/press';
import { LIBRARY, libraryPlace } from './geometry/prunksaal/place';
import type { Sections } from './geometry/sections';
import { createSkyline, type SkylineFn } from './geometry/skyline';
import type { RoadsDetail } from './geometry/streets';
import { buildingBase, groundHeight, standingLift } from './geometry/terrain';
import type { Trees } from './geometry/trees';
import { Minimap } from './minimap';
import type { Grid } from './postprocess/pipeline';
import { Beyond } from './render/beyond';
import { Facade } from './render/facade';
import { Horizon } from './render/horizon';
import { Indoors } from './render/indoors';
import { interiors } from './render/interiors';
import type { BuildingRecord, CityData } from './types';
import { Walk } from './walk';

export interface StreetInit {
  renderer: THREE.WebGLRenderer;
  canvas: HTMLCanvasElement;
  mapCanvas: HTMLCanvasElement;
  data: CityData;
  roadsDetail: RoadsDetail | null;
  allBuildings: BuildingRecord[];
  raisedBuildings: BuildingRecord[];
  footprints: Footprints;
  skip: Set<number>;
  eavesOf: (i: number) => number[] | null;
  noHorizon: boolean;
  sceneTarget: () => THREE.WebGLRenderTarget;
  grid: () => Grid;
  lights: { sun: THREE.DirectionalLight; sky: THREE.HemisphereLight; direction: THREE.Vector3 };
  preparePart: (part: THREE.Object3D) => Promise<void>;
  trees: Trees;
  sections: Sections;
  onBeyondLamps: (at: Array<{ x: number; y: number; z: number }>) => void;
  onBeyondTouch: () => void;
  livingGrid: () => WalkGrid | null;
  gardenFloor: (x: number, z: number, y: number) => number | false | null;
  pendingPanels: Panel[];
}

export interface StreetRuntime {
  indoors: Indoors;
  facade: Facade;
  beyond: Beyond;
  walk: Walk;
  minimap: Minimap;
  horizon: Horizon | null;
  skyline: SkylineFn;
  underBridge: typeof underBridge;
  loadBelow: typeof loadBelow;
  belowKnown: typeof belowKnown;
  readPanels: typeof readPanels;
  streetPanels: typeof streetPanels;
  interiors: typeof interiors;
}

export function createStreetMode(init: StreetInit): StreetRuntime {
  const { renderer, canvas, mapCanvas, data, roadsDetail, allBuildings, raisedBuildings, footprints, skip, eavesOf, noHorizon, sceneTarget, grid, lights, preparePart, trees, sections, onBeyondLamps, onBeyondTouch, livingGrid, pendingPanels } = init;

  // the inside of the cathedral, its floor as high as the square before the west door
  const cathedral = new THREE.Matrix4().makeRotationY(THREE.MathUtils.degToRad(-35)).setPosition(219.82, 0, -275.37);
  const threshold = new THREE.Vector3(-34.5, 0, 0.8).applyMatrix4(cathedral);
  cathedral.elements[13] = groundHeight(threshold.x, threshold.z);
  // the State Hall stands in the axes of the library's outside
  const library = new THREE.Matrix4().makeRotationY(LIBRARY.turn).setPosition(LIBRARY.x, 0, LIBRARY.z);
  const portal = new THREE.Vector3(-29.6, 0, 12).applyMatrix4(library);
  library.elements[13] = groundHeight(portal.x, portal.z);
  const indoors = new Indoors(renderer, [cathedralPlace(cathedral), libraryPlace(library)], sceneTarget, grid);

  // the walls stand as high as on the map; the floor within lies lower, level with the pavement at the west door
  const walls = cathedral.clone();
  walls.elements[13] = buildingBase(allBuildings.findIndex((b) => b.name.startsWith('Stephansdom')));
  const facade = new Facade(renderer, walls, sceneTarget);

  // what the streets look out on where the map ends
  const beyond = new Beyond(
    lights,
    () => allBuildings.flatMap((b, i) => (b.isPart ? [] : [{ outer: b.outer, top: buildingBase(i) + b.h }])),
    preparePart,
    { surface: surfaceOf, trees, hung: (picture, places) => sections.hangsAlso(picture, places), lamps: onBeyondLamps },
    onBeyondTouch
  );

  // on foot through the streets
  const walk = new Walk(
    canvas,
    livingGrid,
    (x, z, on) => {
      const palm = init.gardenFloor(x, z, walk.at.y);
      if (typeof palm === 'number') return palm;
      const floor = indoors.floor(x, walk.at.y, z);
      if (floor !== null) return floor;
      const low = belowFloor(x, z, walk.at.y);
      if (low !== null) return low;
      const y = on.height(x, z, on.free(x, z, ROAD | TRACK) ? 0.32 : 0.2);
      return y + standingLift(x, y, z);
    },
    (x, z, from) => {
      const palm = init.gardenFloor(x, z, from.y);
      return palm === null ? indoors.free(x, z, from) ?? belowFree(x, z, from.y) : palm !== false;
    },
    (x, z) => {
      const palm = init.gardenFloor(x, z, Infinity);
      return typeof palm === 'number' ? [x, palm, z] : belowStand(x, z);
    }
  );

  const minimap = new Minimap(mapCanvas, data, roadsDetail, allBuildings, data.landmarks);

  // a house somebody can walk through does not hide what lies behind it
  const passable = new Set(WALKS.flatMap((w) => w.open.flatMap((ring) => ring.flatMap(([x, z]) => footprints.at(x, z)))));
  const byPlan = (i: number): boolean => !skip.has(i) && !passable.has(i);
  const horizon = noHorizon ? null : new Horizon(raisedBuildings, byPlan, eavesOf);
  const skyline = createSkyline(allBuildings, raisedBuildings, passable);

  if (pendingPanels.length) streetPanels(pendingPanels);

  return { indoors, facade, beyond, walk, minimap, horizon, skyline, underBridge, loadBelow, belowKnown, readPanels, streetPanels, interiors };
}

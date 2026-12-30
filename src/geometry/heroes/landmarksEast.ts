import * as THREE from 'three';
import type { BuildingRecord, CityData } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { buildDomus, buildJesuitenkolleg } from './alteUniversitaet';
import { backs } from './backs';
import { buildGriechenkirche } from './griechenkirche';
import { buildHotelImperial } from './hotelImperial';
import { litSkins, meshes, type Part } from './iconicKit';
import { buildJesuitenkirche } from './jesuitenkirche';
import { buildKuenstlerhaus } from './kuenstlerhaus';
import { buildNeueAula } from './neueAula';
import { buildPalaisCoburg, coburgLawn } from './palaisCoburg';
import { buildPalaisLudwigViktor } from './palaisLudwigViktor';
import { buildRonacher } from './ronacher';

/** the names of the records replaced here; blocks at the map edge are found by name, see context.ts */
const BUILDINGS: Array<[string, () => Part]> = [
  ['Palais Coburg', buildPalaisCoburg],
  ['Imperial', buildHotelImperial],
  ['Neue Aula', buildNeueAula],
  ['Künstlerhaus Wien', buildKuenstlerhaus],
  ['Jesuitenkirche (St. Ignatius)', buildJesuitenkirche],
  ['Domus Universitatis', buildDomus],
  ['Jesuitenkolleg', buildJesuitenkolleg],
  ['Griechenkirche zur Heiligen Dreifaltigkeit', buildGriechenkirche],
  ['Palais Erzherzog Ludwig Viktor', buildPalaisLudwigViktor],
];

/** garden terrace of the Palais Coburg; not by height, which the city's roof model corrects */
const terrace = (b: BuildingRecord) => b.id === 'context-907' || b.id === 'context-909';

const RONACHER = ['w33720936', 'w1039514308', 'w1039514309', 'w1039514310', 'w1039514311'];

/** `only`: one of them, by its name in the list */
export function buildLandmarksEast(data: CityData, only?: string): HeroModuleResult {
  const root = new THREE.Group();
  root.name = 'hero-landmarks-east';
  for (const [name, build] of BUILDINGS) if (!only || name === only) root.add(...(name === 'Imperial' ? meshes(build(), data) : backs(meshes(build(), data), name === 'Neue Aula' ? 0.12 : undefined)));
  // its bastion wall runs along a street that falls away, up to 20 m from the palace
  if (only === 'Palais Coburg') for (const m of root.children) m.userData.of = [490, 27];
  if (!only || only === 'Palais Coburg') for (const m of meshes(coburgLawn(), data)) {
    // of no building: it goes up and down with the ground
    m.geometry.setAttribute('aBld', new THREE.BufferAttribute(new Uint16Array(m.geometry.getAttribute('position').count), 1));
    root.add(m);
  }
  if (!only || only === 'Ronacher') root.add(...backs(meshes(buildRonacher(), data, RONACHER[0]), 0.12));
  const names = new Set(BUILDINGS.map(([name]) => name));
  return { group: root, emissiveMaterials: litSkins(), skipIds: RONACHER, skipPredicate: (b) => names.has(b.name) || b.name === 'Ronacher' || terrace(b) };
}

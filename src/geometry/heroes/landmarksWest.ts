import * as THREE from 'three';
import type { BuildingRecord, CityData } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { buildAkademie } from './akademie';
import { backs } from './backs';
import { buildOffice } from './ballhausplatzOffice';
import { buildBundeskanzleramt } from './bundeskanzleramt';
import { buildBurgtor } from './burgtor';
import { litSkins, meshes, type Part } from './iconicKit';
import { buildFerstel } from './palaisFerstel';
import { buildPalaisHarrach } from './palaisHarrach';
import { buildPalaisKinsky } from './palaisKinsky';
import { buildLiechtenstein } from './palaisLiechtenstein';
import { buildPalaisModena } from './palaisModena';
import { buildSchoenborn } from './palaisSchoenborn';
import { buildSchottenkirche } from './schottenkirche';
import { buildSchubladkasten } from './schubladkasten';

/** buildings made of blocks at the map edge, whose records are found by name, see context.ts */
const BLOCKS: Array<[string, () => Part]> = [
  ['Burgtor', buildBurgtor],
  ['Bundeskanzleramt', buildBundeskanzleramt],
  ['Palais Ferstel', buildFerstel],
  ['Palais Kinsky', buildPalaisKinsky],
  ['Palais Harrach', buildPalaisHarrach],
  ['Palais Modena', buildPalaisModena],
  ['Akademie der bildenden Künste', buildAkademie],
  ['Schottenkirche', buildSchottenkirche],
  ['Schubladkastenhaus', buildSchubladkasten],
  ['Stadtpalais Liechtenstein', buildLiechtenstein],
  ['Palais Schönborn-Batthyány', buildSchoenborn],
];
/** where small faces too are seen from behind, through arches and over low roofs */
const SMALL = new Set(['Palais Harrach', 'Schubladkastenhaus']);
const OFFICE = 'r3934517';
/** bell tower of the Schottenkirche and the sacristy at its foot, which bear the name of the abbey */
const belfry = (b: BuildingRecord) => b.name === 'Schottenstift' && b.outer.every(([x, z]) => Math.hypot(x + 341, z + 655) < 18);

/** `only`: one of them, by its name in the list */
export function buildLandmarksWest(data: CityData, only?: string): HeroModuleResult {
  const root = new THREE.Group();
  root.name = 'hero-landmarks-west';
  for (const [name, build] of BLOCKS) if (!only || name === only) root.add(...backs(meshes(build(), data), name === 'Palais Ferstel' ? 0.03 : SMALL.has(name) ? 0.12 : undefined));
  if (!only || only === 'office') root.add(...backs(meshes(buildOffice(), data, OFFICE), 1));
  const names = new Set(BLOCKS.map(([name]) => name));
  return { group: root, emissiveMaterials: litSkins(), skipIds: [OFFICE], skipPredicate: (b) => names.has(b.name) || belfry(b) };
}

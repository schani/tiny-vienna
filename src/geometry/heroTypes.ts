import * as THREE from 'three';
import type { BuildingRecord, CityData } from '../types';

/**
 * Shared contract for bespoke handcrafted hero landmark builders.
 * Every hero module returns its Three.js Group, any emissive materials that should
 * glow during Golden Hour / Evening (by the part `userData.share` if set; others may carry `userData.night`: their glow by day and by night), and the exact OSM building IDs (or predicate)
 * it replaces so the procedural building generator skips those coarse OSM boxes.
 */
export interface HeroModuleResult {
  group: THREE.Group;
  emissiveMaterials: THREE.MeshStandardMaterial[];
  skipIds: string[];
  skipPredicate?: (b: BuildingRecord) => boolean;
  /** Lamp centres in the same local height datum as the landmark. */
  lamps?: import('../render/lightGrid').GridLamp[];
  /** Lamps on a quay already lifted into world space with its mesh. */
  settledLamps?: import('../render/lightGrid').GridLamp[];
  steamPoints?: Array<{ x: number; y: number; z: number }>;
}

export type HeroModuleBuilder = (data: CityData) => HeroModuleResult;

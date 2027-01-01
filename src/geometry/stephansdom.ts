import * as THREE from 'three';
import type { BuildingRecord } from '../types';
import type { Tint } from './heroes/churchKit';
import { bodyParts, buildDomBody } from './heroes/domBody';
import { DomKit, domMaterials, weather } from './heroes/domKit';
import { buildDomRoofs } from './heroes/domRoof';
import { heathenTower, northTower, southTower } from './heroes/domTowers';
import { corners, DomSurvey } from './stephansdomParts';

/** origin and turn of the cathedral's own axes: -x is the west front, +z the side of the south tower */
export const ORIGIN = new THREE.Vector3(219.82, 0, -275.37);
export const TURN = THREE.MathUtils.degToRad(-35);

type Soot = (x: number, y: number, z: number) => number;
/** the stonework in parts: how far soot has blackened each at a place, and how to draw it */
export function domStone(parts: BuildingRecord[]): Array<[Soot, (k: DomKit) => void, Record<string, (k: DomKit) => void>]> {
  const [cos, sin] = [Math.cos(TURN), Math.sin(TURN)];
  const survey = new DomSurvey(parts, ([x, z]) => [(x - ORIGIN.x) * cos - (z - ORIGIN.z) * sin, (x - ORIGIN.x) * sin + (z - ORIGIN.z) * cos]);
  const all: ReturnType<typeof domStone> = [];
  /** `name`, or the parts it can be drawn in, for scripts/bake_dom_out.ts */
  const part = (name: string | Record<string, (k: DomKit) => void>, soot: Soot, draw: (k: DomKit) => void) => all.push([soot, draw, typeof name === 'string' ? { [name]: draw } : name]);
  const { smoothstep } = THREE.MathUtils;

  part('south', (_x, y) => 0.46 + 0.14 * smoothstep(y, 30, 95), (k) => k.at(25.45, 0, 25.3, 0, () => southTower(k)));
  part(
    'north',
    (_x, y) => (y > 43.4 ? 0.12 : 1 - 0.45 * smoothstep(y, 28, 43)),
    (k) =>
      northTower(
        k,
        (
          [
            ['w485310801', 0.2, 14.4],
            ['w664607080', 14.4, 29],
            ['w664607079', 29, 43.4],
          ] as const
        ).map(([id, y0, y1]) => ({ p: survey.outline(id), y0, y1 })),
        corners,
        [25.7, -24.3],
      ),
  );
  part('west', (_x, y) => 0.18 + (y > 53 ? 0.15 : 0), (k) => {
    k.at(-27.9, 0, 10.4, 0, () => heathenTower(k, 65.6, true));
    k.at(-27.8, 0, -8.8, 0, () => heathenTower(k, 66.3, false));
  });
  part(bodyParts(survey), (x, y, z) => (z < -23 && x > 14 && x < 37 ? 0.8 : x > 36 ? 0.16 : z < 0 ? 0.38 : 0.36) + (y > 20.6 && x < 36 ? (z < 0 ? 0.4 : 0.24) : 0), (k) => {
    buildDomBody(k, survey);
  });
  return all;
}

/**
 * St. Stephen's Cathedral on its surveyed plan (OpenStreetMap), with roof levels from the city's LOD2.1 model.
 * South tower 136.4 m, north tower 68.3 m, Heidentürme 65.6 and 66.3 m.
 */
export type DomShare = 'towers' | 'choir' | 'nave';
/** what several workers draw at the same time, about as much for each */
const SHARES: Record<DomShare, string[]> = { towers: ['south', 'roofs'], choir: ['north', 'west', 'front', 'ridge', 'choir'], nave: ['nave', 'foot'] };

export function buildStephansdom(parts: BuildingRecord[], share: DomShare): { group: THREE.Group; lit: THREE.MeshStandardMaterial[] } {
  const mine = SHARES[share];
  const root = new THREE.Group();
  root.name = 'stephansdom-hero';
  root.position.copy(ORIGIN);
  root.rotation.y = TURN;
  /** [part, how far soot has blackened it at a height] */
  const stone = domStone(parts).flatMap(([soot, , named]) => {
    const draws = Object.entries(named).filter(([name]) => mine.includes(name));
    if (!draws.length) return [];
    const k = new DomKit();
    for (const [, draw] of draws) draw(k);
    return [[k, soot] as [DomKit, Soot]];
  });
  const mats = domMaterials();
  const stones = new Set([mats.finishes.plain, mats.finishes.block, mats.finishes.joint]);
  for (const [k, soot] of stone)
    for (const m of k.meshes(mats.finishes)) {
      if (stones.has(m.material as THREE.Material)) {
        // Keep the shared edges of the permanent shell intact. Extra
        // vertices for streaks belong to the two closer levels only.
        const { lod } = m.userData;
        const limit = lod?.over === 0 ? 1.7 : lod?.upTo ? 2.5 : Infinity;
        weather(m.geometry, soot, m.material === mats.finishes.block ? 0.015 : 0.7, limit);
      }
      root.add(m);
    }
  if (mine.includes('roofs')) root.add(buildDomRoofs());
  return { group: root, lit: mats.lit };
}

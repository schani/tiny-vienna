import * as THREE from 'three';
import type { CityData } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { backs } from './backs';
import { counterSkin } from './counter';
import { buildBitzinger } from './bitzinger';
import { buildDorotheum } from './dorotheum';
import { buildGrabenhof } from './grabenhof';
import { buildHaasHaus } from './haasHaus';
import { litSkins, meshes, type Part } from './iconicKit';
import { buildHochhaus } from './hochhausHerrengasse';
import { buildKaerntnerhof } from './kaerntnerhof';
import { buildLooshaus } from './looshaus';
import { buildEquitable } from './palaisEquitable';
import { buildSteffl } from './steffl';

/** houses one looks into from above or through a court, unless their walls have backs */
const OPEN = new Set(['w110548902', 'w1030675367', 'w185696195', 'r2480159', 'w108526992', 'w110548909']);

/** `only`: one of them, by the record that names it */
export function buildIconicBuildings(data: CityData, only?: string): HeroModuleResult {
  const root = new THREE.Group();
  root.name = 'hero-iconic-buildings';

  const skipIds: string[] = [];
  const steamPoints: Array<{ x: number; y: number; z: number }> = [];

  const byId = new Map(data.buildings.map((b) => [b.id, b]));

  const built = (id: string, part: () => Part, ...ids: string[]) => {
    skipIds.push(id, ...ids);
    if (!only || id === only) root.add(...(OPEN.has(id) ? backs(meshes(part(), data, id)) : meshes(part(), data, id, id === 'w202489567' ? counterSkin : undefined)));
  };

  if (byId.has('w110548902')) built('w110548902', () => buildHaasHaus(), 'w1194026755');

  const loos = byId.get('w107222887');
  if (loos) built('w107222887', () => buildLooshaus(loos));

  const tower = ['w1030675366', 'w1030675367', 'w1030675368', 'w1030675369', 'w1030675370', 'w1030675371'].flatMap((id) => byId.get(id) ?? []);
  if (tower.length === 6) built(tower[1].id, () => buildHochhaus(tower), ...tower.map((b) => b.id));
  const equitable = byId.get('w110548909');
  if (equitable) built(equitable.id, () => buildEquitable(equitable), 'w1039294129');
  const [south, north] = [byId.get('r1541467'), byId.get('w185696195')];
  if (south && north) built(north.id, () => buildKaerntnerhof(south, north), south.id, 'w1039294127', 'w1039294128');

  if (byId.has('r2480159')) built('r2480159', () => buildGrabenhof(), 'r2480162');
  const steffl = byId.get('w170277876');
  if (steffl) built(steffl.id, () => buildSteffl(steffl));

  const dorotheum = byId.get('w108526992');
  if (dorotheum) built(dorotheum.id, () => buildDorotheum(dorotheum));

  const stand = byId.get('w202489567');
  if (stand) {
    built(stand.id, () => buildBitzinger(stand));
  }

  return { group: root, emissiveMaterials: litSkins(), skipIds, steamPoints };
}

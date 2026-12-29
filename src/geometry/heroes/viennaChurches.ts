import * as THREE from 'three';
import type { BuildingRecord, CityData } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { backs } from './backs';
import { churchFinishes, Kit } from './churchKit';
import { buildAnnakirche } from './churchAnna';
import { buildAugustinerkirche } from './churchAugustin';
import { buildFranziskanerkirche } from './churchFranz';
import { buildKircheAmHof } from './churchHof';
import { buildJesuitFront } from './churchJesuit';
import { buildKapuzinerkirche } from './churchKapuzin';
import { buildLutherischeStadtkirche } from './churchLuther';
import { buildMalteserkirche } from './churchMalteser';
import { buildMichaelerkirche } from './churchMichael';
import { buildMinoritenkirche } from './churchMinorit';
import { buildPeterskirche } from './churchPeter';
import { buildReformierteStadtkirche } from './churchReform';
import { buildSchottenFront } from './churchSchotten';
import { buildUrsulinenkirche } from './churchUrsula';

// ============================================================================
// EXACT OSM BUILDING IDs REPLACED BY THIS HERO MODULE (31 parts / 10 churches)
// ============================================================================
const SKIP_IDS: string[] = [
  // 1. Peterskirche (4 parts: oval dome nave, twin diagonal towers, Portikus)
  'w1022428202',
  'w1022428204',
  'w1022428205',
  'w1075766875',
  // 2. Michaelerkirche (7 parts: nave, transept, west facade, pediment, Doric portico, 77m spire)
  'w1023577651',
  'w1023577652',
  'w1023577653',
  'w1023577654',
  'w1023577655',
  'w1023577656',
  'w1023577657',
  // 3. Kapuzinerkirche & Kapuzinergruft (2 parts: church on Neuer Markt, belfry of the friary)
  'w108670400',
  'w1257573803',
  // 4. Klosterkirche hl. Anna / Annakirche (3 parts: nave, tower shaft, onion dome)
  'w149297019',
  'w1039554004',
  'w1039554005',
  // 5. Franziskanerkirche St. Hieronymus (5 parts: nave, 55m onion tower, twin turrets, portal)
  'w1272026721',
  'w1272026722',
  'w1272026723',
  'w1272026724',
  'w1272026725',
  // 6. Augustinerkirche (4 parts: Gothic nave, Gothic choir/apse, 66m neo-Gothic bell tower)
  'w1532970450',
  'w1272026720',
  'w1023577649',
  'w1023577650',
  // 7. Malteserkirche hl. Johannes der Täufer (2 parts: nave + Kärntner Str. belfry)
  'w149297025',
  'w1038108265',
  // 8. Ursulinenkirche (1 part on Johannesgasse)
  'w149297035',
  // 9. Lutherische Stadtkirche (1 part behind Dorotheergasse 18)
  'w116758233',
  // 10. Reformierte Stadtkirche (2 parts: church, parish house around the court)
  'w508994840',
  'r1541403',
];

/** churches whose outlying blocks at the map edge are modelled here too */
const WHOLE = new Set(['Peterskirche', 'Michaelerkirche', 'St. Hieronymus', 'Minoritenkirche']);

/** Kirche am Hof without the convent wing that shares its name */
const amHof = (b: BuildingRecord) => b.name === 'Kirche Am Hof' && !['Seitzergasse', 'Seitzergasse 5'].includes(b.address);

/** name, origin on the map, turn of its own axes, builder */
export const CHURCHES: Array<[string, number, number, number, (k: Kit) => void]> = [
  ['peterskirche', -2.42, -370.22, -49.1, buildPeterskirche],
  ['michaelerkirche', -189.2, -210.64, -105.1, buildMichaelerkirche],
  ['augustinerkirche', -170, 45, 105.5, buildAugustinerkirche],
  ['franziskanerkirche', 341.75, -10.68, -130.5, buildFranziskanerkirche],
  ['kapuzinerkirche', -2.44, 44.33, 65.7, buildKapuzinerkirche],
  ['malteserkirche', 87.54, 121.39, -105.7, buildMalteserkirche],
  ['annakirche', 147.79, 183.46, -20.6, buildAnnakirche],
  ['ursulinenkirche', 262.29, 182.53, 155.5, buildUrsulinenkirche],
  ['minoritenkirche', -460, -380, -112.2, buildMinoritenkirche],
  ['kirche-am-hof', -110, -535, -112.2, buildKircheAmHof],
  ['jesuitenkirche', 557.47, -315.515, -29.83, buildJesuitFront],
  ['schottenkirche', -398.9, -657, -86.71, buildSchottenFront],
  ['lutherische-stadtkirche', -103.25, -56.56, 58.3, buildLutherischeStadtkirche],
  ['reformierte-stadtkirche', -94, -90, 55.6, buildReformierteStadtkirche],
];

/** churches that show nothing of their inside; the walls of the others get backs */
const CLOSED = new Set(['augustinerkirche', 'malteserkirche', 'ursulinenkirche', 'kapuzinerkirche']);

/** fronts whose gable stands free over the roof behind */
const FREE = new Set(['jesuitenkirche', 'schottenkirche', 'reformierte-stadtkirche']);

/** `only`: one of them, by its name in the list */
export function buildViennaChurches(_data: CityData, only?: string): HeroModuleResult {
  const group = new THREE.Group();
  group.name = 'vienna-historic-churches-hero';

  const finishes = churchFinishes();
  for (const [name, x, z, turn, build] of CHURCHES) {
    if (only && name !== only) continue;
    const kit = new Kit();
    build(kit);
    const root = new THREE.Group();
    root.name = `church-${name}`;
    root.position.set(x, 0, z);
    root.rotation.y = THREE.MathUtils.degToRad(turn);
    root.add(...(CLOSED.has(name) ? kit.meshes(finishes) : backs(kit.meshes(finishes), FREE.has(name) ? 0.1 : undefined)));
    group.add(root);
  }

  return {
    group,
    emissiveMaterials: [finishes.glass],
    skipIds: [...SKIP_IDS],
    skipPredicate: (b) => WHOLE.has(b.name) || amHof(b),
  };
}

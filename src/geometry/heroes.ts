import { along, type Section } from './sections';
import type { Walks } from './life/walkmap';
import replaced from './replaced.json';
import heroWalks from './heroes/walks.json';

const owners: Record<string, string[]> = replaced;

/**
 * Where the landmarks stand. The modules in heroes/ are listed here, `x, z, radius`; those in landmarks/ bring a file with their place,
 * see "Adding a landmark" in the README. After the slash: which of its buildings a module makes, each loaded on its own.
 */
const PLACES: Record<string, [x: number, z: number, reach: number]> = {
  'stephansdom/towers': [226, -240, 21],
  'stephansdom/choir': [240, -269, 83],
  'stephansdom/nave': [237, -262, 89],
  staatsoper: [-75, 248, 216],
  hofburg: [-313, -13, 267],
  neueBurg: [-400, 51, 228],
  'churches/peterskirche': [-1, -371, 35],
  'churches/michaelerkirche': [-191, -213, 44],
  'churches/augustinerkirche': [-172, 45, 49],
  'churches/franziskanerkirche': [346, -9, 42],
  'churches/kapuzinerkirche': [-2, 48, 29],
  'churches/malteserkirche': [87, 121, 17],
  'churches/annakirche': [149, 183, 29],
  'churches/ursulinenkirche': [262, 182, 24],
  'churches/minoritenkirche': [-458, -378, 42],
  'churches/kirche-am-hof': [-100, -539, 51],
  'churches/jesuitenkirche': [559, -318, 18],
  'churches/schottenkirche': [-378, -657, 28],
  'churches/lutherische-stadtkirche': [-121, -55, 21],
  'churches/reformierte-stadtkirche': [-97, -86, 29],
  'west/Burgtor': [-539, 48, 52],
  'west/Bundeskanzleramt': [-476, -296, 71],
  'west/Palais Ferstel': [-344, -526, 66],
  'west/Palais Kinsky': [-457, -605, 55],
  'west/Palais Harrach': [-361, -573, 54],
  'west/Palais Modena': [-324, -316, 65],
  'west/Akademie der bildenden Künste': [-359, 520, 71],
  'west/Schottenkirche': [-365, -658, 37],
  'west/Schubladkastenhaus': [-318, -651, 20],
  'west/Stadtpalais Liechtenstein': [-542, -409, 50],
  'west/Palais Schönborn-Batthyány': [-249, -647, 40],
  'west/office': [-387, -300, 58],
  'east/Palais Coburg': [490, 27, 67],
  'east/Imperial': [227, 558, 46],
  'east/Neue Aula': [508, -321, 48],
  'east/Künstlerhaus Wien': [126, 592, 58],
  'east/Jesuitenkirche (St. Ignatius)': [569, -339, 39],
  'east/Domus Universitatis': [538, -339, 26],
  'east/Jesuitenkolleg': [606, -314, 87],
  'east/Griechenkirche zur Heiligen Dreifaltigkeit': [553, -514, 21],
  'east/Palais Erzherzog Ludwig Viktor': [381, 527, 37],
  'east/Ronacher': [391, 121, 51],
  'inner/r1540898': [-115, 51, 48],
  'inner/r1541444': [-163, -62, 42],
  'inner/r2302029': [-146, -21, 45],
  'inner/r2509778': [215, 78, 49],
  'inner/r1541660': [261, -343, 60],
  'inner/w93791686': [124, -423, 31],
  'inner/w135593627': [22, -203, 36],
  'inner/w185196000': [297, -117, 7],
  'inner/r1615597': [412, -176, 4],
  'iconic/w110548902': [113, -251, 28],
  'iconic/w107222887': [-246, -262, 28],
  'iconic/w1030675367': [-277, -363, 28],
  'iconic/w110548909': [104, -186, 31],
  'iconic/w185696195': [14, 178, 41],
  'iconic/r2480159': [-63, -281, 47],
  'iconic/w170277876': [156, -34, 50],
  'iconic/w108526992': [-87, -15, 57],
  'iconic/w202489567': [-112, 224, 6],
};

export interface LandmarkFile {
  title: string;
  kicker: string;
  about: string;
  /** x, z, and the radius it takes up */
  at: [number, number];
  reach: number;
  /** ids of the records it stands for */
  replaces: string[];
  /** surveyed height of the ground its model stands on, when that is not to be taken from the terrain */
  base?: number;
  /** ground that the model brings itself: holes in the street (scripts/ramps.py) */
  cuts?: Array<Array<[number, number]>>;
  /** outline of its ramps and stairs, where the ground keeps its true slope as well */
  yard?: Array<[number, number]>;
  /** covered walks at street level, for life/walkmap.ts; written by scripts/build_walks.mjs */
  walks?: Walks;
  /** floodlight after dusk: strength, negative where the light is cool white */
  lit?: number;
  view: { x: number; z: number; zoom: number; azimuth: number; tilt: number };
}
export const LANDMARK_FILES: Array<[key: string, file: LandmarkFile]> = Object.entries(import.meta.glob<LandmarkFile>('./landmarks/*.json', { eager: true, import: 'default' })).map(([path, file]) => [path.slice(12, -5), file]);

/** arcades and passages of all landmarks */
export const WALKS = [...Object.values(heroWalks), ...LANDMARK_FILES.flatMap(([, f]) => f.walks ?? [])] as Walks[];

/** all records that a landmark replaces */
export const REPLACED: string[] = [...Object.values(owners).flat().sort(), ...LANDMARK_FILES.flatMap(([, f]) => f.replaces)];

export const landmarkSections = (): Section[] => [
  ...Object.entries(PLACES).map(([id, [x, z, reach]]): Section => ({ work: { kind: 'landmark', id, replaces: owners[id] ?? [] }, x, z, reach, records: [] })),
  ...LANDMARK_FILES.map(([key, { at: [x, z], reach, replaces, cuts }]): Section => ({ work: { kind: 'landmark', id: `landmarks/${key}`, replaces }, x, z, reach, records: [], spots: cuts && along(cuts) })),
];

import * as THREE from 'three';
import { type Figure, STUFF } from './insideKit';
import { HALF } from './scans';
import { pierSaint } from './piers';

/** Which scan stands where. The names are those of scripts/bake_scans.mjs. */
export interface Stand { scan: string; place: THREE.Matrix4; /** colour in linear light, and stuff */ tint: THREE.Vector4; /** what lies lower, as a share of the height, is not there */ cut: number }

const WOMEN = ['catherine', 'veronica', 'ecclesia', 'brigitta', 'kunigunde', 'synagoga', 'pudicitia', 'polyhymnia', 'priestess', 'sorrows'];
const APOSTLES = ['matthew', 'mark', 'luke', 'peter', 'paul', 'baptist', 'simeon', 'abbot', 'zechariah'], KINGS = ['leopold', 'ludwig', 'david'];
const BISHOPS = ['bishop', 'stanislaus', 'adalbert'], MONKS = ['antonius', 'nepomuk', 'abbot', 'francis', 'simeon'], ANGELS = ['angel', 'winged', 'gazing'];
/** what a figure is, by the names the plan gives them; first match counts. A number: of what the plan says, so tall it is */
const CAST: Array<[RegExp, string[], number?]> = [
  [/kopf-baertig/, ['cleric']],
  [/kopf-jung/, ['cleric']],
  [/annexe-kopf|cherub/, ['cherub', 'mask']],
  [/putto|engel/, ANGELS],
  [/maria|madonna/, ['immaculata', 'madonna'], 0.95],
  [/hoffnung|glaube|margarete/, ['ecclesia', 'synagoga', 'priestess', 'veronica', 'catherine']],
  [/ruestung|michael/, ['florian', 'longinus', 'donatus', 'michael']],
  [/bischof|gregor|chorrock/, BISHOPS],
  [/moench|franziskus|benedikt|umhang|prediger|ignatius|jesuit/, MONKS],
  [/hieronymus|petrus|paulus|simon|thaddaeus|johannes|philippus|spruchband|laurentius|stephanus|betend/, APOSTLES],
  [/schwert/, ['paul', 'catherine', 'longinus', 'donatus', 'florian']],
  [/koenig/, [...KINGS, 'kunigunde', 'catherine']],
  [/buch/, [...APOSTLES, 'brigitta', 'nepomuk']],
  [/./, WOMEN],
];
/** what must not be seen from behind: hollow, or without a back */
const HOLLOW = new Set(['adalbert', 'stanislaus', 'peter', 'zechariah', 'longinus', 'veronica', 'paul']);

export const half = (scan: string) => HALF[scan];

/** no two alike stand near each other, as far as there are enough */
export function stands(figures: Figure[]): Stand[] {
  figures = figures.map((f) => {
    if (f.id.startsWith('dom-carving-')) return f;
    const id = pierSaint(f);
    return id ? { ...f, id } : f;
  });
  const done: Array<{ key: string; at: number[] }> = [];
  // the ones asked for by name count from the start, so that a double of theirs is not put near them
  for (const f of figures) if (HALF[f.id.replace('~', '')]) done.push({ key: `${f.id.replace('~', '')},1`, at: f.at });
  return figures.filter((f) => !f.inStone).map((given) => {
    // The cathedral kit supplies these pieces at their actual size and
    // origin. The material also goes to the indirect light bake.
    if (given.id.startsWith('dom-carving-')) {
      const place = new THREE.Matrix4().makeRotationY(given.turn).scale(new THREE.Vector3().setScalar(given.h));
      place.setPosition(...given.at);
      const c = new THREE.Color(given.tint);
      return { scan: given.id, place, tint: new THREE.Vector4(c.r, c.g, c.b, STUFF.indexOf('plain')), cut: -Infinity };
    }
    // `name~`: seen in a mirror
    const turned = given.id.endsWith('~'), f = turned ? { ...given, id: given.id.slice(0, -1) } : given;
    // a name of a scan means just that one
    const [, scans, size = 1] = HALF[f.id] ? [0, [f.id], 1] as const : CAST.find(([r]) => r.test(f.id))!;
    const whole = HALF[f.id] || f.back !== undefined ? scans : scans.filter((s) => !HOLLOW.has(s));
    const choice = (whole.length ? whole : scans).flatMap((s) => (HALF[f.id] ? [[s, turned ? -1 : 1]] : [[s, 1], [s, -1]]) as Array<[string, number]>);
    let best = choice[0], most = -Infinity;
    for (const c of choice) {
      const key = c.join(), same = done.filter((d) => d.key.split(',')[0] === c[0]);
      // far from its likes, and none much oftener than the others; the same turned round counts as a little different
      const least = Math.min(45, ...same.map((d) => Math.hypot(d.at[0] - f.at[0], (d.at[1] - f.at[1]) * 0.7, d.at[2] - f.at[2]) * (d.key === key ? 1 : 1.25))) - same.length * 2.5;
      if (least > most) { most = least; best = c; }
    }
    if (!HALF[f.id]) done.push({ key: best.join(), at: f.at });
    const [hw, hd] = HALF[best[0]], [c0, s0] = [Math.abs(Math.cos(f.own)), Math.abs(Math.sin(f.own))];
    const h = Math.min(f.h * size, f.wide === undefined ? 1e9 : f.wide / (hw * c0 + hd * s0)), forward = f.back === undefined ? 0 : Math.max(0, h * (hd * c0 + hw * s0) - f.back), to = f.turn - f.own;
    const [kind, color] = f.tint?.includes(':') ? f.tint.split(':') : ['plain', f.tint || '#b3a48f'];
    const place = new THREE.Matrix4().makeTranslation(f.at[0] + Math.sin(to) * forward, f.at[1], f.at[2] + Math.cos(to) * forward).multiply(new THREE.Matrix4().makeRotationY(f.turn)).multiply(new THREE.Matrix4().makeScale(best[1] * h, h, h));
    const c = new THREE.Color(color);
    return { scan: best[0], place, tint: new THREE.Vector4(c.r, c.g, c.b, STUFF.indexOf(kind as never)), cut: f.cut ? f.cut / f.h : -Infinity };
  });
}

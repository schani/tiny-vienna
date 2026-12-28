import * as THREE from 'three';
import { type Figure, STUFF } from './insideKit';

/** Which scan stands where. The names are those of scripts/bake_scans.mjs. */
export interface Stand { scan: string; place: THREE.Matrix4; /** colour in linear light, and stuff */ tint: THREE.Vector4; /** what lies lower, as a share of the height, is not there */ cut: number }

const WOMEN = ['ecclesia', 'kunigunde', 'synagoga', 'pudicitia', 'polyhymnia'], MEN = ['baptist', 'francis', 'adalbert'];
/** what a figure is, by the names the plan gives them; first match counts. A number: of what the plan says, so tall it is */
const CAST: Array<[RegExp, string[], number?]> = [
  [/kopf-baertig/, ['cleric']],
  [/kopf-jung/, ['cleric']],
  [/annexe-kopf/, ['child']],
  [/putto|engel|michael/, ['gabriel']],
  [/maria|madonna/, ['madonna'], 0.8],
  [/hoffnung|glaube|margarete/, ['ecclesia', 'synagoga', 'pudicitia']],
  [/ruestung/, ['risen']],
  [/bischof|gregor|chorrock/, ['adalbert']],
  [/moench|franziskus|benedikt|umhang|prediger|ignatius|jesuit/, ['francis', 'adalbert']],
  [/hieronymus|paulus|petrus|simon|thaddaeus|johannes|philippus|spruchband|laurentius|stephanus|betend/, MEN],
  [/schwert/, ['kunigunde', 'baptist', 'ecclesia']],
  [/koenig/, ['kunigunde', 'adalbert', 'synagoga']],
  [/buch/, ['francis', 'polyhymnia', 'baptist', 'pudicitia']],
  [/./, WOMEN],
];

/** half as wide and half as deep as the scans are, of their height */
const HALF: Record<string, [number, number]> = {
  adalbert: [0.22, 0.13], baptist: [0.15, 0.11], child: [0.4, 0.24], cleric: [0.5, 0.29], diadem: [0.38, 0.17], dolorosa: [0.35, 0.22], ecclesia: [0.17, 0.16],
  francis: [0.19, 0.19], gabriel: [0.17, 0.36], king: [0.37, 0.41], kunigunde: [0.15, 0.13], madonna: [0.22, 0.25], magi: [0.57, 0.12], pieta: [0.49, 0.26], polyhymnia: [0.25, 0.14],
  moses: [0.38, 0.38], prophet: [0.19, 0.06], pudicitia: [0.18, 0.15], risen: [0.19, 0.15], scroll: [0.19, 0.06], singers: [0.32, 0.17], slab: [0.23, 0.13], synagoga: [0.16, 0.11], temple: [0.52, 0.14], veil: [0.38, 0.26], virgin: [0.3, 0.2], tondo: [0.46, 0.08], zuccone: [0.46, 0.31],
};
export const half = (scan: string) => HALF[scan];

/** no two alike stand near each other, as far as there are enough */
export function stands(figures: Figure[]): Stand[] {
  const done: Array<{ key: string; at: number[] }> = [];
  return figures.map((f) => {
    // a name of a scan means just that one
    const [, scans, size = 1] = HALF[f.id] ? [0, [f.id], 1] as const : CAST.find(([r]) => r.test(f.id))!;
    // the bishop from the tomb has no back: only for places where nobody gets behind him
    const whole = HALF[f.id] || f.back !== undefined ? scans : scans.filter((s) => s !== 'adalbert');
    const choice = (whole.length ? whole : MEN.slice(0, 2)).flatMap((s) => (HALF[f.id] ? [[s, 1]] : [[s, 1], [s, -1]]) as Array<[string, number]>);
    let best = choice[0], most = -1;
    for (const c of choice) {
      const key = c.join(), least = Math.min(1e3, ...done.filter((d) => d.key.split(',')[0] === c[0]).map((d) => Math.hypot(d.at[0] - f.at[0], (d.at[1] - f.at[1]) * 0.7, d.at[2] - f.at[2]) * (d.key === key ? 1 : 1.6)));
      if (least > most) { most = least; best = c; }
    }
    done.push({ key: best.join(), at: f.at });
    const [hw, hd] = HALF[best[0]], [c0, s0] = [Math.abs(Math.cos(f.own)), Math.abs(Math.sin(f.own))];
    const h = Math.min(f.h * size, f.wide === undefined ? 1e9 : f.wide / (hw * c0 + hd * s0)), forward = f.back === undefined ? 0 : Math.max(0, h * (hd * c0 + hw * s0) - f.back), to = f.turn - f.own;
    const [kind, color] = f.tint?.includes(':') ? f.tint.split(':') : ['plain', f.tint || '#b3a48f'];
    const place = new THREE.Matrix4().makeTranslation(f.at[0] + Math.sin(to) * forward, f.at[1], f.at[2] + Math.cos(to) * forward).multiply(new THREE.Matrix4().makeRotationY(f.turn)).multiply(new THREE.Matrix4().makeScale(best[1] * h, h, h));
    const c = new THREE.Color(color);
    return { scan: best[0], place, tint: new THREE.Vector4(c.r, c.g, c.b, STUFF.indexOf(kind as never)), cut: f.cut ? f.cut / f.h : -Infinity };
  });
}

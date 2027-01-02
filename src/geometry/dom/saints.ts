import * as THREE from 'three';
import { HALF } from './scans';

/** Who stands in the tabernacles outside: whole figures only, as one walks round them. */
// Densest groups first, then the most distant unused likeness. In facade PARTS order.
// The same assignments and scales are baked into the distant cathedral.
const WHO = [
  'francis', 'leopold', 'brigitta', 'ludwig', 'catherine', 'bishop', 'simeon', 'ecclesia',
  'abbot', 'david', 'luke', 'abbot', 'kunigunde', 'sorrows', 'antonius', 'baptist',
  'mark', 'abbot', 'kunigunde', 'luke', 'david', 'synagoga', 'ludwig', 'sorrows',
  'brigitta', 'catherine', 'ludwig', 'brigitta', 'francis', 'david', 'luke', 'ecclesia',
  'baptist', 'bishop', 'antonius', 'simeon', 'leopold', 'mark', 'matthew', 'catherine',
  'matthew', 'sorrows', 'mark', 'synagoga', 'antonius', 'baptist', 'leopold', 'kunigunde',
  'ecclesia', 'bishop', 'francis', 'brigitta',
];

export function saints(niches: Array<{ place: number[]; h: number }>, stuff: number): Array<{ scan: string; place: THREE.Matrix4; tint: THREE.Vector4 }> {
  let n = 0;
  return niches.flatMap(({ place, h }) => {
    const m = new THREE.Matrix4().fromArray(place), [x, y] = [m.elements[12], m.elements[13]];
    // three on the west front are statues of the city, which has them after photographs
    if (x < -31 && y > 27 && y < 28.5) return [];
    const scan = WHO[n % WHO.length];
    n++;
    // as wide as the niche allows
    const s = Math.min(h * 0.97, (h * 0.235) / HALF[scan][0]);
    // Retain the warm hue, with the reflectance of adjoining ashlar. The knight
    // and book bearer measure b* +17 and +19 (Franganillo, 23 May 2019).
    const cleaned = x < -31 && y > 9 && y < 9.4;
    const c = new THREE.Color(cleaned ? '#968268' : n % 3 ? '#7d766c' : '#847d72');
    return [{ scan, place: m.multiply(new THREE.Matrix4().makeScale(s, s, s)), tint: new THREE.Vector4(c.r, c.g, c.b, stuff) }];
  });
}

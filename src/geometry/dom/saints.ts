import * as THREE from 'three';
import { HALF } from './scans';

/** Who stands in the tabernacles outside: whole figures only, as one walks round them. */
const WHO = ['luke', 'catherine', 'bishop', 'matthew', 'ecclesia', 'leopold', 'abbot', 'kunigunde', 'mark', 'ludwig', 'synagoga', 'antonius', 'baptist', 'brigitta', 'florian', 'simeon', 'polyhymnia', 'nepomuk', 'david', 'priestess', 'donatus', 'francis', 'sorrows', 'michael', 'pudicitia'];

export function saints(niches: Array<{ place: number[]; h: number }>, stuff: number): Array<{ scan: string; place: THREE.Matrix4; tint: THREE.Vector4 }> {
  let n = 0;
  return niches.flatMap(({ place, h }) => {
    const m = new THREE.Matrix4().fromArray(place), [x, y] = [m.elements[12], m.elements[13]];
    // three on the west front are statues of the city, which has them after photographs
    if (x < -31 && y > 27 && y < 28.5) return [];
    const scan = WHO[n % WHO.length], side = Math.floor(n / WHO.length) % 2 ? -1 : 1;
    n++;
    // as wide as the niche allows
    const s = Math.min(h * 0.97, (h * 0.235) / HALF[scan][0]);
    const c = new THREE.Color(n % 3 ? '#7d766c' : '#847d72');
    return [{ scan, place: m.multiply(new THREE.Matrix4().makeScale(side * s, s, s)), tint: new THREE.Vector4(c.r, c.g, c.b, stuff) }];
  });
}

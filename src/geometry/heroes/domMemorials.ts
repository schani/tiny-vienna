import type { V2, V3 } from './churchKit';
import type { DomKit } from './domKit';

/** Centres in the west elevation, relative to AXIS. The writing field is
 * measured on the rectified photograph, down from the top, in fractions. */
export const stones = [
  { id: 75, file: 'Wien,_der_Stephansdom,_Epitaph-1.jpg', x: 8.756, y: 3.136, w: .868, h: 1.72,
    text: [.202, .418, .80, .687], tint: '#aea8a6', tile: [4, 4, 1536, 3056] },
  { id: 77, file: 'Wien,_der_Stephansdom,_Epitaph-3.jpg', x: 10.291, y: 2.055, w: .754, h: 1.48,
    text: [.11, .166, .89, .556], tint: '#817370', tile: [1548, 4, 1328, 2616] },
];
export const sheet = [2880, 3072];
export type Stone = typeof stones[number];
/** In the walking bake each carved slab has its own cluster hierarchy. */
export const casts = new WeakSet<DomKit>();

/** Cross-section of the copper sheet, from the chase in the masonry
 * to a folded drip and back underneath. Sweep in the plane of the wall. */
function cap(k: DomKit, path: V2[], depth: number, tint: string) {
  const section: V2[] = [[-.006,.028],[.025,.027],[depth-.006,.007],[depth,.004],[depth+.002,-.015],
    [depth,-.021],[depth-.006,-.023],[depth-.01,-.019],[depth-.006,-.014],[depth-.006,0],[.025,.021],[-.006,.022]];
  const rings = path.map(([x,y], i) => {
    const a = path[Math.max(0,i-1)], b = path[Math.min(path.length-1,i+1)];
    const u = b[0]-a[0], v = b[1]-a[1], d = Math.hypot(u,v);
    return section.map(([z,h]): V3 => [x-v*h/d,y+u*h/d,z]);
  });
  for (let i=1; i<rings.length; i++) for (let j=0; j<section.length; j++) {
    const a = rings[i-1], b = rings[i], l = (j+1)%section.length;
    k.quad(tint,a[j],a[l],b[l],b[j]);
  }
  for (const i of [0,rings.length-1]) {
    const r = rings[i];
    for (const [a,b,c] of [[0,1,10],[0,10,11],[1,2,9],[1,9,10],[2,3,9],[3,4,8],[3,8,9],[4,5,8],[5,6,8],[6,7,8]])
      k.tri(tint,r[a],r[i ? b : c],r[i ? c : b]);
  }
}

export function memorialPair(k: DomKit) {
  for (const stone of stones) k.at(stone.x, stone.y, 0, 0, () => {
    const a = stone.w/2, b = stone.h/2;
    if (!casts.has(k)) {
      const half: V2[] = stone.id === 75 ? [[0,-b],[.26,-.815],[.411,-.69],[a,.238],[.39,.52],[.26,.52],[.25,.365],[.18,.624],[.076,.706],[.07,.826],[0,b]]
        : [[0,-b],[a,-b],[a,b],[0,b]];
      k.slab(stone.tint,[...half,...half.slice(1,-1).reverse().map(([x,y]): V2 => [-x,y])],-.005,.113);
    }
    if (stone.id === 75) {
      // Trace of the double ogee above the cherub and the two skulls.
      const half: V2[] = [[0,1.024],[.056,1.019],[.107,.996],[.15,.948],[.19,.851],[.23,.785],[.301,.719],
        [.397,.676],[.446,.63],[.471,.574],[.481,.515],[.488,.429],[.494,.402],[.501,.396]];
      cap(k,[...half.slice(1).reverse().map(([x,y]): V2 => [-x,y]),...half],.266,'sheet:#485453');
    } else cap(k,[[-.414,b+.012],[.414,b+.012]],.212,'sheet:#447e79');
    for (const sign of [-1,1]) {
      const x = sign * (stone.id===75 ? .14 : .273);
      const lip = stone.id===75 ? .146 : .137;
      k.at(x,-b+(stone.id===75 ? .014 : .002),0,Math.PI/2,() => k.slab('matt:#4a4744',
        [[.004,-.013],[-lip,-.013],[-lip-.01,-.007],[-lip-.01,.029],[-lip,.029],[-lip,0],[.004,0]],-.014,.014));
    }
  });
}

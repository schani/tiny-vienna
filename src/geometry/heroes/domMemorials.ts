import type { V2, V3 } from './churchKit';
import type { DomKit } from './domKit';

/** Centres in the west elevation, relative to AXIS. The writing field is
 * measured on the rectified photograph, down from the top, in fractions. */
export const stones = [
  { id: 75, file: 'Wien,_der_Stephansdom,_Epitaph-1.jpg', x: 8.756, y: 3.136, w: .868, h: 1.72,
    text: [.202, .418, .80, .687], tint: '#aea8a6', tile: [1024, 4, 1012, 2176],
    field: [.194,.409,.805,.699], print: [.057,.343,.943,.755] },
  { id: 77, file: 'Wien,_der_Stephansdom,_Epitaph-3.jpg', x: 10.291, y: 2.055, w: .754, h: 1.48,
    text: [.11, .166, .89, .556], tint: '#817370', tile: [2044, 4, 1012, 2176],
    field: [.106,.134,.894,.624], print: [.047,.092,.953,.684] },
  { id: 74, file: 'Wien,_der_Stephansdom,_Epitaph_mit_Relief_der_Auferstehung_Christi.jpg', x: 7.711, y: 3.038, w: .971, h: 1.735,
    text: [.232, .636, .759, .772], tint: '#b3aaa1', tile: [4, 4, 1012, 2176],
    field: [.207,.277,.787,.782], print: [.043,.194,.949,.914] },
  { id: 76, file: 'Wien,_der_Stephansdom,_Epitaph-2.jpg', x: 11.425, y: 2.294, w: 1.123, h: 2.071,
    text: [.249, .297, .717, .537], tint: '#a38780', tile: [3064, 4, 1012, 2176],
    field: [.212,.279,.757,.929], print: [.046,.058,.934,.956] },
];
export const sheet = [4080, 2184];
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

export function southSlabs(k: DomKit) {
  k.at(7.957,1.691,0,0,()=>resistance(k));
  for (const stone of stones) k.at(stone.x, stone.y, 0, 0, () => {
    const a = stone.w/2, b = stone.h/2;
    if (!casts.has(k)) {
      const half: V2[] = stone.id === 75 ? [[0,-b],[.26,-.815],[.411,-.69],[a,.238],[.39,.52],[.26,.52],[.25,.365],[.18,.624],[.076,.706],[.07,.826],[0,b]]
        : stone.id === 74 ? [[0,-b],[.19,-b],[.24,-.74],[.41,-.68],[.45,-.53],[.41,-.49],[.41,.41],[a,.596],[0,b]]
        : stone.id === 76 ? [[0,-b],[.501,-b],[.549,-.925],[.46,-.872],[.46,.605],[a,.74],[.314,.764],[.35,b],[0,b]]
        : [[0,-b],[a,-b],[a,b],[0,b]];
      k.slab(stone.tint,[...half,...half.slice(1,-1).reverse().map(([x,y]): V2 => [-x,y])],-.005,.113);
    }
    if (stone.id === 74) {
      cap(k,[[-.526,.625],[-.513,.662],[-.021,.926],[.004,.932],[.03,.922],[.507,.665],[.517,.623]],.246,'sheet:#4c5457');
      return;
    }
    if (stone.id === 76) {
      const half: V2[] = [[0,1.266],[.142,1.254],[.267,1.227],[.367,1.191],[.433,1.144],
        [.473,1.093],[.519,.978],[.565,.934],[.598,.889],[.612,.825],[.613,.723]];
      cap(k,[...half.slice(1).reverse().map(([x,y]): V2 => [-x,y]),...half],.291,'sheet:#414e4b');
      return;
    }
    if (stone.id === 75) {
      // Trace of the double ogee above the cherub and the two skulls.
      const half: V2[] = [[0,1.024],[.056,1.019],[.107,.996],[.15,.948],[.19,.851],[.23,.785],[.301,.719],
        [.397,.676],[.446,.63],[.471,.574],[.481,.515],[.488,.429],[.494,.402],[.501,.396]];
      cap(k,[...half.slice(1).reverse().map(([x,y]): V2 => [-x,y]),...half],.266,'sheet:#485453');
    } else cap(k,[[-.414,b+.012],[.414,b+.012]],.212,'sheet:#42514e');
    for (const sign of [-1,1]) {
      const x = sign * (stone.id===75 ? .14 : .273);
      const lip = stone.id===75 ? .146 : .137;
      k.at(x,-b+(stone.id===75 ? .014 : .002),0,Math.PI/2,() => k.slab('matt:#4a4744',
        [[.004,-.013],[-lip,-.013],[-lip-.01,-.007],[-lip-.01,.029],[-lip,.029],[-lip,0],[.004,0]],-.014,.014));
    }
  });
}

/** The O5 resistance mark below the two left stones, after Rs1421's
 * Stephansdom-Vienna-O5-00. Front of the ashlar with two recessed cuts.
 * The walking shader traces the clear pane between the four edge fixings. */
function resistance(k: DomKit) {
  const oval = (r: number): V2[] => Array.from({length: 40}, (_, i) => {
    const a = i*Math.PI/20, y = Math.sin(a)*(.071+r);
    return [-.057 + Math.cos(a)*(.048+r) + .24*y, .015+y];
  });
  const five: V2[] = [[.145,.081],[.073,.081],[.057,.022],[.091,.025],[.118,.019],[.132,.004],
    [.135,-.02],[.129,-.041],[.117,-.057],[.096,-.065],[.076,-.064],[.059,-.058],[.049,-.047]];
  const side = (r: number): V2[] => five.map(([x,y],i) => {
    const [u,v] = five[Math.max(0,i-1)], [a,b] = five[Math.min(five.length-1,i+1)];
    const d = Math.hypot(a-u,b-v);
    return [x+r*(b-v)/d,y-r*(a-u)/d];
  });
  const digit = (r: number) => [...side(r), ...side(-r).reverse()];
  const pale = 'stone:#a39e8e', edge = 'stone:#c3bb9f', cut = 'stone:#777161';
  const outside = oval(.0055), inside = oval(-.0055), numeral = digit(.005);
  const rim: V2[] = [[-.234,-.18],[.234,-.18],[.24,-.174],[.24,.18],[.234,.186],[-.234,.186],[-.24,.18],[-.24,-.174]];
  k.sheet(pale,rim,[outside,numeral],.014);
  k.sheet(pale,inside,[],.014);
  k.sheet(cut,oval(.0015),[oval(-.0015)],.01);
  k.sheet(cut,digit(.0014),[],.01);
  const bevel = (a: V2[], b: V2[], far: number, near: number) => a.forEach(([x,y],i) => {
    const j = (i+1)%a.length;
    k.quad(edge,[x,y,far],[...a[j],far],[...b[j],near],[...b[i],near]);
  });
  bevel(rim,rim,-.003,.014);
  bevel(oval(.0015).reverse(),outside.reverse(),.01,.014);
  bevel(oval(-.0015),inside,.01,.014);
  bevel(digit(.0014).reverse(),numeral.reverse(),.01,.014);
  for (const x of [-.233,.233]) for (const y of [-.174,.174]) {
    k.arc('matt:#66635b',x,y,0,.007,-.005,.058,0,Math.PI*2,12);
    k.arc('matt:#979589',x,y,0,.013,.058,.063,0,Math.PI*2,20);
    k.arc('matt:#b0aea2',x,y,0,.011,.063,.065,0,Math.PI*2,20);
  }
}

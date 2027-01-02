import type { V2, V3 } from './churchKit';
import type { DomKit } from './domKit';

/** Centres in the west elevation, relative to AXIS. The writing field is
 * measured on the rectified photograph, down from the top, in fractions. */
export const stones = [
  { bay: 0, id: 75, file: 'Wien,_der_Stephansdom,_Epitaph-1.jpg', x: 8.756, y: 3.136, w: .868, h: 1.72,
    text: [.202, .418, .80, .687], tint: '#aea8a6', tile: [1024, 4, 1012, 2176],
    field: [.194,.409,.805,.699], print: [.057,.343,.943,.755] },
  { bay: 0, id: 77, file: 'Wien,_der_Stephansdom,_Epitaph-3.jpg', x: 10.291, y: 2.055, w: .754, h: 1.48,
    text: [.11, .166, .89, .556], tint: '#817370', tile: [2044, 4, 1012, 2176],
    field: [.106,.134,.894,.624], print: [.047,.092,.953,.684] },
  { bay: 0, id: 74, file: 'Wien,_der_Stephansdom,_Epitaph_mit_Relief_der_Auferstehung_Christi.jpg', x: 7.711, y: 3.038, w: .971, h: 1.735,
    text: [.232, .636, .759, .772], tint: '#b3aaa1', tile: [4, 4, 1012, 2176],
    field: [.207,.277,.787,.782], print: [.043,.194,.949,.914] },
  { bay: 0, id: 76, file: 'Wien,_der_Stephansdom,_Epitaph-2.jpg', x: 11.425, y: 2.294, w: 1.123, h: 2.071,
    text: [.249, .297, .717, .537], tint: '#a38780', tile: [3064, 4, 1012, 2176],
    field: [.212,.279,.757,.929], print: [.046,.058,.934,.956] },
  { bay: 1, id: 16, file: 'Epitaph_1_Stefansdom_Vienna.jpg', x: -8.175, y: 3.08, w: 1.79, h: 3.24,
    text: [0.3247, 0.4198, 0.6838, 0.515], tint: '#a08c7c', tile: [4, 4, 1560, 2872],
    field: [0.235, 0.28, 0.76, 0.767], print: [0.074, 0.125, 0.944, 0.84] },
  { bay: 1, id: 66, file: 'Stephansdom_Wien,_außen.jpg', x: -11, y: 3.935, w: 1.652, h: 2.68,
    text: [0.2439, 0.9288, 0.8107, 0.9557], tint: '#a59888', tile: [1572, 4, 1304, 2056],
    field: [0.122, 0.308, 0.867, 0.956], print: [0.069, 0.18, 0.935, 0.967] },
  { bay: 1, id: 166, file: 'Stephansdom_Wien,_außen.jpg', x: -11.843, y: 2.102, w: 0.58, h: 0.959,
    text: [0.2844, 0.0915, 0.7679, 0.2332], tint: '#ac8874', tile: [1572, 2068, 576, 808],
    field: [0.166, 0.08, 0.846, 0.726], print: [0.091, 0.05, 0.899, 0.792] },
  { bay: 2, id: 78, file: 'Wien,_der_Stephansdom,_Epitaph-4.jpg', x: 14.718, y: 3.56, w: 1.635, h: 3.65,
    text: [0.287, 0.7541, 0.7151, 0.8334], tint: '#987e71', tile: [4, 4, 940, 2176],
    field: [0.217, 0.316, 0.772, 0.85], print: [0.084, 0.234, 0.935, 0.925] },
  { bay: 2, id: 79, file: 'Wien,_der_Stephansdom,_Epitaph-5.jpg', x: 16.343, y: 2.917, w: 0.982, h: 2.18,
    text: [0.3024, 0.1682, 0.7584, 0.7206], tint: '#95776a', tile: [952, 4, 940, 2176],
    field: [0.274, 0.085, 0.803, 0.752], print: [0.141, 0.076, 0.867, 0.846] },
  { bay: 2, id: 80, file: 'Wien,_der_Stephansdom,_Epitaph-6.jpg', x: 17.548, y: 3.529, w: 1.337, h: 2.234,
    text: [0.2579, 0.8052, 0.7257, 0.946], tint: '#b7afa3', tile: [1900, 4, 1040, 1712],
    field: [0.234, 0.36, 0.738, 0.957], print: [0.077, 0.179, 0.892, 0.968] },
  { bay: 2, id: 81, file: 'Wien,_der_Stephansdom,_Epitaph-7.jpg', x: 19.132, y: 3.465, w: 1.69, h: 2.727,
    text: [0.1767, 0.8054, 0.7621, 0.9009], tint: '#9f8474', tile: [2948, 4, 1128, 2176],
    field: [0.133, 0.095, 0.831, 0.928], print: [0.058, 0.064, 0.948, 0.957] },
  { bay: 2, id: 180, file: 'Austria_Vienna_2022-37.jpg', x: 17.553, y: 1.928, w: 1.029, h: 0.754,
    text: [0.079, 0.1193, 0.8825, 0.6358], tint: '#c9aca7', tile: [1900, 1724, 1040, 456],
    field: [0.071, 0.05, 0.913, 0.64], print: [0.06, 0.038, 0.925, 0.71] },
];
export const bays = [
  { file: 'dom-marble.ktx2', sheet: [4080, 2184] },
  { file: 'dom-north-pair.ktx2', sheet: [2880, 2880] },
  { file: 'dom-eligius.ktx2', sheet: [4080, 2184] },
  { file: 'dom-lackner.ktx2', sheet: [2688, 2940] },
];
export type Stone = typeof stones[number];
/** In the walking bake each carved slab has its own cluster hierarchy. */
export const casts = new WeakSet<DomKit>();

/** Cross-section of the copper sheet, from the chase in the masonry
 * to a folded drip and back underneath. Sweep in the plane of the wall. */
function cap(k: DomKit, path: V2[], depth: number, tint: string, flare = 0) {
  const section: V2[] = [[-.006,.028],[.025,.027],[depth-.006,.007],[depth,.004],[depth+.002,-.015],
    [depth,-.021],[depth-.006,-.023],[depth-.01,-.019],[depth-.006,-.014],[depth-.006,0],[.025,.021],[-.006,.022]];
  const rings = path.map(([x,y], i) => {
    const a = path[Math.max(0,i-1)], b = path[Math.min(path.length-1,i+1)];
    const u = b[0]-a[0], v = b[1]-a[1], d = Math.hypot(u,v);
    // The bell hoods open out from the stone towards the square.
    // Their underside is visible even when looking almost straight on.
    return section.map(([z,h]): V3 => {
      const inset = flare * (1 - z/depth);
      return [x * (1 - inset) - v*h/d, y - inset * Math.max(0,y-.6) + u*h/d, z];
    });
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

// The wall of the Eligius chapel stands behind the face of the tower.
export const wallInset = (stone: Stone) => stone.bay === 2 ? .05 : 0;

export function slabOutline(stone: Stone): V2[] {
  const a = stone.w/2, b = stone.h/2;
  const half: V2[] = stone.id === 16 ? [[0,-b],[a*.84,-b],[a*.74,b*.61],[a,b*.8],[0,b]]
    : stone.id === 66 ? [[0,-b],[a*.74,-b],[a*.86,-b*.88],[a*.81,b*.86],[a,b],[0,b]]
    : stone.id === 78 ? [[0,-b],[.1,-b],[.16,-1.49],[.46,-1.24],[.48,-.79],[.71,-.69],[a,.11],[.64,.42],[a,.65],[.28,1.19],[.16,1.52],[.08,b],[0,b]]
    : stone.id === 80 ? [[0,-b],[.38,-.96],[.57,-.73],[.45,.56],[a,.82],[0,b]]
    : stone.id === 81 ? [[0,-b],[.32,-1.15],[.62,-1.13],[a,-.67],[.61,-.61],[.61,.57],[.76,.81],[0,b]]
    : stone.id === 75 ? [[0,-b],[.26,-.815],[.411,-.69],[a,.238],[.39,.52],[.26,.52],[.25,.365],[.18,.624],[.076,.706],[.07,.826],[0,b]]
    : stone.id === 74 ? [[0,-b],[.19,-b],[.24,-.74],[.41,-.68],[.45,-.53],[.41,-.49],[.41,.41],[a,.596],[0,b]]
    : stone.id === 76 ? [[0,-b],[.501,-b],[.549,-.925],[.46,-.872],[.46,.605],[a,.74],[.314,.764],[.35,b],[0,b]]
    : [[0,-b],[a,-b],[a,b],[0,b]];
  return [...half,...half.slice(1,-1).reverse().map(([x,y]): V2 => [-x,y])];
}

export function westMemorials(k: DomKit) {
  k.at(7.957,1.691,0,0,()=>resistance(k));
  for (const stone of stones) k.at(stone.x, stone.y, -wallInset(stone), 0, () => {
    const a = stone.w/2, b = stone.h/2;
    if (!casts.has(k)) {
      k.slab(stone.tint,slabOutline(stone),-.005,.113);
    }
    if (stone.bay !== 0) {
      if (stone.bay === 2) chapelCover(k,stone);
      if (stone.id === 166 || stone.id === 79) for (const sign of [-1,1]) {
        const u = sign * a * (stone.id === 79 ? .64 : .8);
        const drop = stone.id === 79 ? .249 : .036;
        k.at(u,-b,0,Math.PI/2,()=>k.slab('matt:#49443f',
          [[.006,-drop],[-.034,-drop],[-.073,-drop*.55],[-.119,-.016],[-.119,.035],
           [-.104,.035],[-.101,.002],[-.055,-drop*.51],[-.025,-drop+.017],[.006,-drop+.017]],-.018,.018));
      }
      return;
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

/** Traces of the four folded canopies under the Eligius chapel window. */
export function chapelCover(k: DomKit, { id, h }: Stone) {
  const b = h/2;
  if (id === 79) cap(k,[[-.63,b+.04],[-.61,b+.113],[-.016,b+.169],[.027,b+.17],[.606,b+.111],[.626,b+.067]],.235,'sheet:#40494b');
  if (id === 80) cap(k,[[-.715,b-.192],[-.706,b-.131],[-.018,b+.098],[.021,b+.1],[.648,b-.132],[.661,b-.188]],.268,'sheet:#424d4f');
  if (id === 78 || id === 81) {
    const half: V2[] = id === 78
      ? [[0,2.155],[.081,2.148],[.13,2.116],[.164,2.04],[.217,1.918],[.292,1.828],[.431,1.706],
         [.608,1.59],[.747,1.461],[.839,1.313],[.898,1.088],[.931,.836],[.942,.59]]
      : [[0,1.735],[.08,1.713],[.176,1.62],[.248,1.492],[.372,1.387],[.555,1.32],[.701,1.246],
         [.801,1.151],[.85,1.027],[.884,.876],[.891,.731]];
    cap(k,[...half.slice(1).reverse().map(([x,y]):V2=>[-x,y]),...half],id===78 ? .56 : .48, id===78?'sheet:#384945':'sheet:#41494a', id===78 ? .128 : .08);
  }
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

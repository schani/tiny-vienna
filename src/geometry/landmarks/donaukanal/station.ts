import earcut from 'earcut';
import type { GridLamp } from '../../../render/lightGrid';
import type { Pt2 } from '../../../types';
import { offset, Part, type Mat, type V3 } from '../../heroes/iconicKit';
import { DECK, ENTRY, FLOOR, HALL } from './afloat';
import { bars, glazing } from './ships';

/**
 * Schiffstation Wien City with the restaurant Motto am Fluss, by fasch&fuchs, 2010: a long white hull of steel on slanting legs beside the
 * lower quay, a wooden deck level with the street, a glass hall under a folded white roof, covered ramps to both bridges.
 * Plan from the air photograph, heights from photographs (the laser scan is older than the building).
 */
const WHITE: Mat = '#e2e3df', WOOD: Mat = '#9a8d7c', RAIL: Mat = 'metal#c9cdcd', RED: Mat = '#c62f2c';
export const ROOF: Pt2[] = [[558.1, -678.3], [580.6, -671.9], [603.9, -662.8], [619.4, -654.4], [615, -649.2], [600.6, -654.4], [586.1, -661.1], [560.6, -676.7]];
const TOP = 4.3;
export const WEST: Pt2[] = [[523.3,-681.1],[550.3,-681.3],[550.3,-677.8],[524.8,-678.3]];
export const EAST: Pt2[] = [[619.4,-654.4],[633.7,-638.9],[630.6,-638],[615,-649.2]];

// Fasch & Fuchs, Schiffstation Wien City, pp. 17–20. The lower quay
// sees the steel lining, not the upper deck through the open fascias.
// https://faschundfuchs.com/index.php?id=273&inc=file
export const lining: Mat = 'metal#dedfdc';
function soffit(p: Part, ring: Pt2[], height: (q: Pt2, i: number) => number) {
  const pts = ring.map((q,i): V3 => [q[0],height(q,i),q[1]]);
  // Earcut winds counterclockwise in XZ, i.e. down in world space.
  const ix = earcut(ring.flat());
  for (let i=0; i<ix.length; i+=3) p.tri(lining,pts[ix[i]],pts[ix[i+1]],pts[ix[i+2]]);
  // The large glossy panels have short slits, not a continuous dark
  // grid. Locate the two ends on the same folded surface as the lining.
  const on = (x: number, z: number): V3 | null => {
    for (let i=0; i<ix.length; i+=3) {
      const a=pts[ix[i]], b=pts[ix[i+1]], c=pts[ix[i+2]];
      const dx=b[0]-a[0], dz=b[2]-a[2], ex=c[0]-a[0], ez=c[2]-a[2];
      const det=dx*ez-dz*ex, u=((x-a[0])*ez-(z-a[2])*ex)/det, v=((z-a[2])*dx-(x-a[0])*dz)/det;
      if (u>=0 && v>=0 && u+v<=1) return [x,a[1]+u*(b[1]-a[1])+v*(c[1]-a[1])-.004,z];
    }
    return null;
  };
  const [x,z] = ring[0], [u,v] = ring[1], l = Math.hypot(u-x,v-z);
  const along = (a: number,b: number) => on(x+((u-x)*a-(v-z)*b)/l,z+((v-z)*a+(u-x)*b)/l);
  const xs=ring.map(([a,b])=>((a-x)*(u-x)+(b-z)*(v-z))/l);
  const zs=ring.map(([a,b])=>((b-z)*(u-x)-(a-x)*(v-z))/l);
  p.detail(.12, () => {
    for (let a=Math.min(...xs)+.7; a<Math.max(...xs); a+=1.52)
      for (let b=Math.min(...zs)+.65; b<Math.max(...zs); b+=1.22) {
        const start=along(a,b-.125), end=along(a,b+.125);
        if (start && end) p.limb('metal#636661',start,end,.009,.009,4);
      }
  });
}

/** The ramp covers are inclined planes. Their legs meet the underside
 * at different heights even within a single V. */
const slab = (p: Part, ring: Pt2[], y: (q: Pt2, i: number) => number, d: number, m: Mat) => {
  const top = ring.map((q,i): V3 => [q[0],y(q,i),q[1]]);
  const ix = earcut(ring.flat());
  for (let i=0; i<ix.length; i+=3) p.up(m,top[ix[i]],top[ix[i+1]],top[ix[i+2]]);
  soffit(p,ring,(q,i)=>y(q,i)-d);
  top.forEach((a,i) => {
    const b = top[(i+1)%top.length];
    const u: V3 = [a[0],a[1]-d,a[2]], v: V3 = [b[0],b[1]-d,b[2]];
    p.quad(m,u,v,b,a);
    p.quad(m,v,u,a,b);
    // The folded aluminium fascia returns under a narrow shadow joint.
    p.limb('metal#a5a8a4',u,v,.026,.026,6);
    const n = Math.max(1, Math.round(Math.hypot(v[0]-u[0],v[2]-u[2])/2.4));
    for (let j=1;j<n;j++) {
      const q: V3 = [u[0]+(v[0]-u[0])*j/n,u[1]+(v[1]-u[1])*j/n,u[2]+(v[2]-u[2])*j/n];
      p.limb('metal#858982',q,[q[0],q[1]+d,q[2]],.007,.007,4);
    }
  });
};
export function station(p: Part, quay: number) {
  const lamps: GridLamp[] = [];
  // hull: deck of planks in a white band
  p.volume(DECK, FLOOR - 1.25, FLOOR, WOOD, WHITE);
  p.volume(ENTRY, FLOOR + 0.01 - 0.35, FLOOR + 0.01, '#8d8981', WHITE);
  soffit(p,DECK,()=>FLOOR-1.25);
  soffit(p,ENTRY,()=>FLOOR-.34);
  // planks run across: thin shadows
  const north = DECK.slice(0, 5);
  p.detail(0.03, () => north.slice(0, -1).forEach((a, i) => {
    const b = north[i + 1];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (let t = 0.6; t < l; t += 0.6) {
      const q: Pt2 = [a[0] + ((b[0] - a[0]) * t) / l, a[1] + ((b[1] - a[1]) * t) / l];
      const o: Pt2 = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
      const e = 3.6;
      p.quad('#6f6558', [q[0] + 0.02 * o[1], FLOOR + 0.012, q[1] - 0.02 * o[0]], [q[0] + o[0] * e, FLOOR + 0.012, q[1] + o[1] * e], [q[0] + o[0] * e - 0.03 * o[1], FLOOR + 0.012, q[1] + o[1] * e + 0.03 * o[0]], [q[0] - 0.02 * o[1], FLOOR + 0.012, q[1] + 0.02 * o[0]]);
    }
  }));
  // arrival hall below, dark glass behind white legs in pairs
  p.volume(HALL, quay - 0.6, quay + 0.12, '#8b8d8a', '#5b6062');
  glazing(p, HALL, quay + 0.1, FLOOR - 1.25, { wall: '#5b6062', sill: 0.1, head: 0.2, step: 2.1, post: '#4a5052', glass: 'glass#2b3a42' });
  const legs = (a: Pt2, b: Pt2, lo: number, hi: number | ((q: Pt2) => number), inset: number, step: number, r: number, paving?: number[]) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.max(1, Math.round(l / step));
    const o: Pt2 = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
    const at = (t: number, y: number, d: number): V3 => [a[0] + ((b[0] - a[0]) * t) / n + o[0] * d, y, a[1] + ((b[1] - a[1]) * t) / n + o[1] * d];
    for (let i = 0; i < n; i++) for (const s of [0.08, 0.92]) {
      const head = at(i+s,0,inset === 0 ? -1.45 : inset*.4);
      head[1] = typeof hi === 'number' ? hi : hi([head[0],head[2]])-.42+r;
      const foot = at(i+.5,paving ? paving[i]-.12 : lo,inset);
      p.limb(WHITE,foot,head,r,r,8);
      if (paving && s < .5) {
        // The night photograph and the architects' account (p. 12)
        // place the light in the paving, washing the V from below.
        const [x,y,z] = at(i+.5,paving[i],inset+.47);
        p.lathe('metal#7d8381',[[.15,y-.1],[.15,y+.025],[.106,y+.029]],x,z,12);
        p.lathe('lamp#eff3df',[[.107,y+.023],[.107,y+.026],[0,y+.026]],x,z,12);
        lamps.push({x,y:y+.055,z,color:'#e9f5dc',power:2.3,reach:8.4});
      }
    }
  };
  // On the river front the V feet sit on the lip of the hall slab.
  for (let i = 0; i < 2; i++) legs(HALL[i], HALL[i + 1], quay, FLOOR - 1.2, 0, 6.5, 0.17);
  // Local paving levels at the recessed lights, interpolated from the
  // triangulated plan.floors before the common water/lift adjustment.
  legs(DECK[0], DECK[1], quay, FLOOR - 1.2, 1.4, 8, 0.17, [-6.414,-6.351,-6.315,-6.293]);
  legs(DECK[3], DECK[4], quay, FLOOR - 1.2, 1.4, 8, 0.17, [-6.331,-6.400,-6.365]);
  // restaurant and its roof, a flat fold higher in the middle
  glazing(p, offset(ROOF, -0.75, true), FLOOR, TOP - 0.15, { wall: WHITE, sill: 0.08, head: 0.2, step: 1.9, post: '#c9cccb', w: 0.09 });
  slab(p, ROOF, (_, i) => TOP + [0.1, 0.35, 0.45, 0.1, 0, 0.3, 0.3, 0][i], 0.55, WHITE);
  p.lathe('metal#aeb4b5', [[0.7, TOP + 0.3], [0.7, TOP + 1.1], [0.5, TOP + 1.2], [0, TOP + 1.2]], 603.2, -657.2, 14);
  p.lathe('metal#aeb4b5', [[0.45, TOP + 0.3], [0.45, TOP + 0.8], [0, TOP + 0.85]], 586, -664.8, 12);
  // roofs over the ramps, on slanting legs in pairs
  const west = ([x]: Pt2) => 3.3 + (x - 523) * .03;
  const east = ([x]: Pt2) => 4.2 - (x - 617) * .055;
  slab(p, WEST, west, .42, WHITE);
  slab(p, EAST, east, .42, WHITE);
  legs([550,-678.2],[525,-678.6],FLOOR,west,.2,8,.12);
  legs([525,-680.9],[550,-681],FLOOR,west,.2,8,.12);
  legs([619.2,-654],[633,-639.2],FLOOR,east,.2,7,.12);
  legs([630.4,-638.5],[615.4,-649.4],FLOOR,east,.2,7,.12);
  // Continuous service casing on the inner edge of each ramp (p. 19).
  for (const [a,b,level] of [[WEST[0],WEST[1],west],[EAST[0],EAST[1],east]] as const) {
    const l = Math.hypot(b[0]-a[0],b[1]-a[1]);
    const at = (t: number): V3 => {
      const q: Pt2 = [a[0]+(b[0]-a[0])*t-(b[1]-a[1])*.84/l,a[1]+(b[1]-a[1])*t+(b[0]-a[0])*.84/l];
      return [q[0],level(q)-.474,q[1]];
    };
    p.limb('metal#d9dcd9',at(.075),at(.925),.082,.082,10);
    for (let j=1;j<8;j++) p.limb('metal#9fa5a3',at(j/8-.001),at(j/8+.001),.091,.091,10);
  }
  // name on the roof of the western ramp, towards the street
  const sign = new Part();
  sign.text(RED, 'SCHIFFSTATION', 7.4, 0, 1, 0, 0.1, 6.6);
  sign.text('#dfe2e1', 'CITY', 17.4, 0, 1.2, 0, 0.1, 6.6);
  sign.box('#8d9290', 1, 20, -0.12, -0.04, -0.03, 0.08, true);
  p.add(sign, 527, 4.02, -678.1, 0);
  // slanting steel rail with netting along the water
  const edge = DECK.slice(0, 5).map(([x, z]): V3 => [x, FLOOR, z]);
  bars(p, edge, 1.12, RAIL, 1.6, 4);
  bars(p, [[519.6, FLOOR, -682.4], [520.2, FLOOR, -681.93]], 1.12, RAIL, 1.6, 4);
  bars(p, [[521.8, FLOOR, -680.67], [524.8, FLOOR, -678.3]], 1.12, RAIL, 1.6, 4);
  // tables on the deck
  p.detail(0.16, () => {
    for (let i = 0; i < 34; i++) {
      const t = i / 34;
      const [a, b] = [DECK[1], DECK[2]];
      const x = a[0] + (b[0] - a[0]) * t + 1.4 + (i % 2) * 0.55, z = a[1] + (b[1] - a[1]) * t + 1.5 + (i % 2) * 1.6;
      p.lathe('#e9e7e0', [[0.36, FLOOR + 0.72], [0.36, FLOOR + 0.75], [0, FLOOR + 0.75]], x, z, 10);
      p.limb('#6b7072', [x, FLOOR, z], [x, FLOOR + 0.72, z], 0.03, 0.03, 4);
      for (const s of [-1, 1]) {
        p.box('#c8c2b4', x + s * 0.62 - 0.2, x + s * 0.62 + 0.2, FLOOR + 0.42, FLOOR + 0.46, z - 0.2, z + 0.2, true);
        p.box('#c8c2b4', x + s * 0.82 - 0.02, x + s * 0.82 + 0.02, FLOOR + 0.42, FLOOR + 0.85, z - 0.2, z + 0.2, true);
      }
    }
  });
  for (let i = 0; i < 3; i++) p.parasol(553.8 + i * 2.6, -680.6 + i * 0.75, FLOOR, 2.7, 2.7, 0.28);
  for (const x of [521, 523.4, 525.8]) {
    p.limb('metal#c5c9c9', [x, 0.2, -676.6], [x, 6, -676.6], 0.05, 0.04, 6);
    for (const s of [1, -1]) p.quad(RED, s > 0 ? [x, 2.4, -676.6] : [x + 0.8, 2.4, -676.6], s > 0 ? [x + 0.8, 2.4, -676.6] : [x, 2.4, -676.6], s > 0 ? [x + 0.8, 5.8, -676.6] : [x, 5.8, -676.6], s > 0 ? [x, 5.8, -676.6] : [x + 0.8, 5.8, -676.6]);
  }
  return lamps;
}

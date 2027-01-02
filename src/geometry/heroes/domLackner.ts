/** Lackner's Mount of Olives, 1502. East end of the Apostles' Choir.
 * Measured in the Praefcke elevation at 5.1 mm/px. The width between
 * the neighbouring buttresses is the scale constraint, not a survey. */
import type { DomKit } from './domKit';
import type { V2 } from './churchKit';

export const lackner = { x: 57.96, y: 2.20, z: 19.1 };

export function oilMount(k: DomKit) {
  const pale = '#b1a694', trace = '#a19686', lead = 'sheet:#514d44';
  const { x, y } = lackner;
  k.at(x,y,0,0,()=>{
    // Arcades under the mensa and the segmental mouldings over the scene.
    const arc = (r: number,top: number,rise: number) => Array.from({length:49},(_,i):V2=>{
      const t=(i-24)/24;
      return [r*t,top-rise*t*t];
    });
    const sill = [[-1.32,0],[1.32,0]] as V2[];
    k.mould(pale,sill,[[0,-1.217],[.29,-1.217],[.32,-1.194],[.34,-1.142],[.44,-1.126],[.466,-1.103],[.466,-1.065],[.45,-1.056],[0,-1.056]]);
    for (const s of [-1,1]) {
      const opening = Array.from({length:29},(_,i):V2=>{
        const a=i*Math.PI/56;
        return [s*.855*Math.sin(a),-2.0+.721*Math.cos(a)];
      });
      k.slab(pale,[...opening,[s*1.24,-2],[s*1.24,-1.207],[0,-1.207]],.08,.32);
      for (let j=1;j<opening.length;j++) {
        const [a,b]=opening[j-1], [c,d]=opening[j];
        k.quad(trace,[a,b,.288],[c,d,.288],[c,d,.335],[a,b,.335]);
      }
      // Paired shafts and their octagonal feet are visible up to the springing.
      for (const [u,z,r] of [[.981,.307,.051],[1.06,.253,.044],[1.181,.239,.076]]) {
        k.solidLathe(pale,[[r*1.2,-1.056],[r*1.2,-.866],[r*1.26,-.854],[r*1.15,-.83],[r*.63,-.807],[r*.59,-.284],[r*.76,-.265],[r*1.12,-.25],[r*1.12,-.223],[r*.72,-.21],[r*.72,1.214]],s*u,z,8);
      }
      k.box(trace,s*1.083-.153,s*1.083+.153,-1.057,1.227,-.012,.203);
    }
    for (const [rise,z,thick] of [[1.055,.347,.052],[1.116,.393,.034],[1.163,.415,.026]]) {
      const p=arc(.997,rise,.353);
      k.slab(pale,[...p,...arc(.997,rise+thick,.353).reverse()],-.005,z);
    }
    k.slab(trace,[...arc(1.09,1.055,.422),[1.09,1.226],[-1.09,1.226]],-.015,.268);
    k.mould(pale,sill,[[0,1.194],[.265,1.194],[.28,1.205],[.284,1.228],[.346,1.245],[.356,1.265],[.44,1.281],[.46,1.305],[0,1.305]]);
    k.mould(lead,sill,[[0,1.331],[.49,1.307],[.494,1.286],[.5,1.287],[.497,1.315],[0,1.34]]);
  });
}

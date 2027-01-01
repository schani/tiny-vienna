import type { Pt2 } from '../../../types';

// Maria Theresia. See monument.ts for the survey and the four flights.
// The chain runs round all eight faces, 48 cm back from the granite lip.
export const MONUMENT = { x: -684.46, z: 176.7, ry: Math.atan2(0.74629, -0.66562) };
const c = Math.cos(MONUMENT.ry), s = Math.sin(MONUMENT.ry);
export const plinthPoint = (x: number, z: number): Pt2 => [MONUMENT.x+c*x+s*z,MONUMENT.z-s*x+c*z];
export const FACE = (15.1 + 3.35) / Math.SQRT2;
const side = (15.1 - 3.35) / Math.SQRT2;
export const treads = [[0, 3.1, 1.11], [1, 2.55, 0.74], [2, 2, 0.37]];
export const plinth = [0,1,2,3].flatMap(k => [-side,side].map(x => {
  const a = k * Math.PI / 2;
  return plinthPoint(x*Math.cos(a)+FACE*Math.sin(a),FACE*Math.cos(a)-x*Math.sin(a));
}));

export function plinthFloor(x: number, z: number) {
  const dx=x-MONUMENT.x, dz=z-MONUMENT.z;
  const u=Math.abs(c*dx-s*dz), v=Math.abs(s*dx+c*dz);
  const across=Math.min(u,v), out=Math.max(u,v)-FACE;
  if (out <= 0 && u+v <= 15.1*Math.SQRT2) {
    if (out <= -0.48 || across>2) return 'wall';
    return 0.86;
  }
  if (out > 0) for(let i=treads.length-1;i>=0;i--){
    const [k,w,d]=treads[i];
    if (out<=d && across<=w) return 0.42+k*0.22;
  }
}

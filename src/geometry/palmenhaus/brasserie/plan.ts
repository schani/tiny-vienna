/** Ohmann's middle hall. Dimensions from terrace.ts and the measured envelope in
 * heroes/palmenhaus.ts. Within this file x=0 is the door, z increases gardenwards.
 * Furniture is estimated from https://www.palmenhaus.at/impressionen/ (F21 a01,
 * a02, a19, Lounge, Mezzanin and S17 Interior Abend). See also the 1998 review
 * https://www.nextroom.at/building.php?_inc=press&id=2000&sid=4905 . */
export const centre = -16.95, floor = 0.95;
export const trees = [[-5.65,3.96],[5.65,3.96],[-9.35,-.65],[9.35,-.65],[-13.72,-3.6],[13.72,-3.6],[-2.7,-.65],[2.7,-.65]];
export type Spot = { x:number; y:number; z:number; az:number; kind:string };
export const seats: Spot[] = [], posts: Spot[] = [];
export const tables: {x:number; z:number; w:number; d:number; round:boolean}[] = [];
export const benches: {x:number; z:number; w:number; side:number; lounge:boolean}[] = [];
const bounds: number[][] = [];
function block(x:number,z:number,w:number,d:number) { bounds.push([x-w/2,x+w/2,z-d/2,z+d/2]); }
function seat(x:number,z:number,side:number,kind='chair') {
  seats.push({x:x+centre,y:floor+(kind==='stool'?.76:.46),z,az:side===1?0:Math.PI,kind});
  if(kind!=='bench') block(x,z,Math.abs(x)>10&&z>0?.57:.5,.56);
}
function row(x:number,z:number,w:number,side:number,count:number,lounge=false) {
  benches.push({x,z,w,side,lounge});
  block(x,z,w,.62);
  for(let i=0;i<count;i++){
    const u=x+(i-(count-1)/2)*w/count;
    const wide=lounge?.74:i%3===1?.72:.67;
    tables.push({x:u,z:z+side*.71,w:wide,d:.67,round:false});
    block(u,z+side*.71,wide,.67);
    seat(u,z+.04*side,side,'bench');
    seat(u,z+1.36*side,-side);
  }
}
for(const [x,z] of trees) block(x,z,1.17,1.17);
for(const s of [-1,1]){
  row(s*3.35,4.13,3.18,-1,4);
  row(s*7.66,4.13,2.61,-1,3);
  for(const face of [-1,1]) row(s*6,-.65+.37*face,5.25,face,6);
  row(s*12.91,3.76,4.35,-1,5,true);
  row(s*12.91,.28,4.35,1,5,true);
  for(let i=0;i<4;i++){
    const x=s*(10.65+1.26*i),z=-5.75;
    tables.push({x,z,w:.79,d:.79,round:true});block(x,z,.79,.79);
    seat(x,z+.76,-1);seat(x,z-.76,1);
  }
}
block(0,-6.22,16.9,.86);
block(0,-8.93,18.3,1.58);
block(12.19,-8.48,6.85,1.87);
for(let i=0;i<18;i++)seat(-6.97+i*.82,-5.24,-1,'stool');
for(const x of [-6.2,-2.6,1.4,5.9])posts.push({x:centre+x,y:floor,z:-7.36,az:0,kind:'bartender'});
for(const x of [-9.6,0,9.6])posts.push({x:centre+x,y:floor,z:-3.62,az:Math.PI,kind:'waiter'});
/** The service aisle behind the bar is not a public shortcut. The shell tests
 * its own walls and the moving entrance leaves. */
export function free(x:number,z:number):number|false {
  x-=centre;
  if(Math.abs(x)>15.55 || z< -9.05 || (z< -6.1 && Math.abs(x)<8.75))return false;
  for(const [a,b,c,d] of bounds)if(x>a-.24 && x<b+.24 && z>c-.24 && z<d+.24)return false;
  return floor;
}

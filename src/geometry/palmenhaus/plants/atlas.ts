import * as T from 'three';
import {Batch,shape,pi,V,pigment} from './kit';
import {paint} from './pattern';

// Attacus atlas. The falcate forewing extends beyond the hooked tip;
// the clear triangular windows, transverse bands and eyespot are colour
// on two separately arched, overlapping pairs of wings.
export async function atlas(b:Batch,x:number,y:number,z:number,yaw:number){
 const o=new V(x,y,z),q=new T.Quaternion().setFromEuler(new T.Euler(-pi/2,yaw,0,'YXZ'));
 const local=(u:number,v:number,w:number)=>new V(.119*u,-.119*v,.119*w).applyQuaternion(q).add(o);
 for(const hind of [false,true]){
 const m=pigment(await paint((r,t,n)=>{
 const k=r+.044*Math.sin(10*t+1.6)+.024*Math.sin(19*t);
 const vein=Math.cos(52*t+2*r);
 const grit=n*24+6*vein+7*Math.sin(137*r+vein*5);
 const shade=(a:number,b:number,c:number)=>[a+grit,b+grit,c+grit];
 const window=Math.max(Math.abs(t-.37)*.79+.51*(.59-r),r-.49);
 if(window<.1)return shade(225,221,194);
 if(window<.13)return shade(41,27,29);
 if(!hind&&t<.38&&r>.74){
 if(Math.hypot((t-.123)*22,(r-.91)*35)<1)return shade(30,18,31);
 if(t>.14&&t<.25&&r<.97)return shade(229,130,59);
 return shade(252,210,131);
 }
 if(r>.962)return shade(237,185,107);
 if(hind&&r>.88&&vein>.12)return shade(117,49,24);
 if(Math.abs(k-.653)<.015||Math.abs(k-.196)<.017)return shade(250,217,187);
 if(Math.abs(k-.689)<.031)return shade(78,49,55);
 if(k<.19)return shade(143,59,36);
 return shade(182+vein*13,75+r*29,43+r*21);
 },256));
 const border=new T.CatmullRomCurve3((hind?[[.42,.04],[.57,-.25],[.45,-.49],[.22,-.74],[.076,-.73],[.05,-.45],[.04,-.22]]:[[.44,.28],[.74,.36],[.94,.27],[1,.09],[.84,.145],[.66,-.11],[.4,-.22],[.24,-.11]]).map(([x,z])=>new V(x,0,z)));
 for(const side of [-1,1])b.put('atlas'+hind+side,()=>{
 const pos:number[]=[],idx:number[]=[],uv:number[]=[];
 for(let j=0;j<=72;j++){
 const t=j/72,p=border.getPoint(t);
 for(let i=0;i<=16;i++){
 const r=i/16,a=pos.length/3;
 pos.push(side*(.023+p.x*r),-.11*r-.009*Math.cos(52*t)*r-(hind?0:.022),p.z*r+(hind?-.054:.028));
 uv.push(r,t);
 if(i&&j)idx.push(a-18,a-17,a,a-18,a,a-1);
 }}
 return shape(pos,idx,uv)
 },m,o,new V(.119,.119,.119),q,0xffffff);
 }
 for(let i=0;i<9;i++)b.ball(local(0,.028,.07-.038*i),.007-.00024*i,.0038,.005,i%2?0x993c26:0xb46743,q);
 for(const s of [-1,1])b.rod(local(0,.024,.09),local(s*.12,.09,.25),.00057,0x9f542e);
}

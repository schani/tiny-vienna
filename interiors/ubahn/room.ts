import * as T from 'three';
import { concourseLayout, type Concourse } from '../../src/geometry/scenes/concourseLayout';
import { commuters } from './commuters';
import type { Interior, Surface } from '../types';

// A shared capture per line family. The actual station name, glass, metal
// fittings, validators and first bay stay as geometry in the street model.
export function room(): Interior {
  const kind = (process.env.HALL ?? 'oper') as Concourse;
  const oper = kind === 'oper', dom = kind === 'dom', orange = kind === 'u3';
  const enamel = oper ? '#a29982' : dom ? '#bb3832' : orange ? '#e26b24' : '#99518a';
  const room: Interior = { slug: kind, shop: { name: kind, building: 'passage' }, size: [12,3.18,38],
    aperture: { x0: 2.8, x1: 9.2, y0: 0, y1: 2.84 }, things: [], lamps: [] };
  function box(x:number,y:number,z:number,w:number,h:number,d:number,c:string,map?:string,lit=0) {
    const color = new T.Color(c).toArray() as Surface['color'];
    room.things.push({ geometry: new T.BoxGeometry(w,h,d).translate(x,y,z),
      surface: { color, map, roughness: .53, glow: lit ? [lit,lit*.97,lit*.91] : undefined } });
  }
  const dir=process.argv[2];
  const left=oper?2.12:dom?2.45:2.22, right=12-left;
  const floor=oper?'#c0bda6':dom?'#827c7a':'#a49e95';
  box(6,-.059,-19,12,.115,38,floor);
  Object.assign(room.things.at(-1)!.surface,{metal:oper?.218:.113,roughness:.084});
  box(6,3.13,-19,12,.1,38,dom?'#343133':oper?'#deddd6':'#2a292d');
  // The final bay turns right behind a short return. Recessed panels,
  // ceiling downlights and a glazed display continue into the turn.
  box(6,1.54,-38,12,3.09,.12,'#37393a');
  box(4.5,1.53,-33.9,4.17,3.07,.15,'#666660');
  for(let j=0;j<6;j++){
    box(2.77+.69*j,1.61,-33.81,.676,2.81,.05,j%2?'#a09c92':'#a29f94');
    box(7.01+j*.54,1.57,-37.88,.51,2.94,.11,'#52544e');
    box(6.97+j*.59,3.01,-35.65,.16,.06,.27,'#fffbe9',undefined,2.2);
  }
  box(4.37,1.49,-33.71,1.19,1.73,.053,'#292e2f');
  box(4.37,1.49,-33.665,1.12,1.62,.024,'#eceae4','interiors/ubahn/schiele.webp');
  box(6.46,1.54,-35.47,.21,3.08,3.11,'#66625d');
  box(11.72,1.54,-35.56,.11,3.08,4.92,'#464844');
  box(9.27,2.63,-32.9,1.18,.19,.08,'#f9eee1',undefined,1.5);
  for(const [x,side] of [[left,1],[right,-1]]) {
    const inset=x-side*.66;
    if(oper||dom||side===1) box(inset,1.54,-16.5,.1,3.1,33,'#25262a');
    for(let j=0;j<38;j++) {
      if(side===-1 && j>=33) continue;
      if((oper||dom)&&side===1&&j>=3&&j<18) continue;
      if(!oper&&!dom&&side===-1&&j>=9&&j<14) continue;
      box(x,1.55,-j-.5,.09,3.1,.985,kind==='u2'?'#383336':dom?'#cac8bd':'#dfded9');
      box(x+side*.05,.1,-j-.5,.035,.20,.997,'#5b5c5a');
    }
  }
  if(dom) {
    for(let j=0;j<78;j++) box(6,3.049,-.12-.49*j,7.2,.06,.035,'#6c6664');
    for(let i=0;i<48;i++) box(2.48+i*.15,3.05,-19,.012,.06,38,'#797674');
  }
  for (const x of (oper?[3.08,5.13,7.13,8.91]:dom?[3.96,8.04]:[2.8,5.85,9.2])) {
    for(let j=0;j<8;j++){
      const z=-2.375-j*4.75;
      if(j===7 && x<8)continue;
      box(x,3.03,z,.142,.091,4.74,'#656666');
      box(x,2.978,z,.101,.016,4.42,'#fcfcfa',undefined,2.3);
      room.lamps.push({kind:'strip',at:[x,2.94,z],r:.055,to:[0,0,2.19],color:[1,.99,.96],lm:1450});
    }
  }
  // Polished round cladding and dark kick plates along the shop line.
  for(const z of [-4.85,-11.85,-18.85,-25.85,-32.85]){
    const x=dom?3.12:9.13;
    if(orange||kind==='u2') box(3.09,1.54,z,.57,3.08,.67,orange?'#cdcac4':'#59504a');
    else for(const [r,y,h,c] of [[.307,1.615,2.93,.48],[.313,.075,.15,.19]]){
      room.things.push({geometry:new T.CylinderGeometry(r,r,h,48).translate(x,y,z),
        surface:{color:[c,c,c*.98],roughness:.26,metal:.25}});
    }
  }
  if (oper || dom) {
    // Glazed left-hand display windows. Cases of leather bags, with
    // curved handles and clasps, under individual shelf lights.
    for(let j=0;j<5;j++){
      const z=-4.5-3*j;
      box(left,1.42,z,.062,2.84,.034,'#525553');
      box(left,.117,z,.18,.234,3,'#525454');
      box(left,2.78,z,.21,.5,3,'#41413d');
      box(left,1.38,z+1.495,.103,2.76,.03,'#595858');
      const pane=new T.PlaneGeometry(3,2.31).rotateY(Math.PI/2).translate(left+.012,1.38,z);
      room.things.push({geometry:pane,surface:{color:[.86,.9,.89],roughness:.05,clear:.86}});
      if(dom) {
        // Dark glazing and steel mullions along the left of the U1 approach.
        box(left-.46,1.47,z,.06,2.52,2.99,'#272a2b');
        for(const offset of [-.63,.63]) box(left-.09,1.46,z+offset,.14,2.51,.04,'#707574');
        continue;
      }
      for(let tier=0;tier<3;tier++) {
        const y=.32+tier*.72;
        box(left-.29,y,z,.55,.035,2.96,'#9b886f');
        box(left-.21,y+.663,z,.084,.018,2.86,'#fff5ed',undefined,.79);
        for(const o of [-1.05,-.35,.35,1.05]) box(left-.08,y+.622,z+o,.058,.033,.046,'#fff2b6',undefined,3.1);
        for(let b=0;b<5;b++){
          const cx=left-.282,cz=z-1.2+b*.59, h=.23+.032*((b+2*tier+j)%4);
          const color=['#8d5035','#344857','#b19161','#46423d','#93483c'][(j+b+2*tier)%5];
          box(cx,y+.02+h/2,cz,.20,h,.39,color,undefined,.006);
          box(cx+.104,y+.02+h*.67,cz,.018,.042,.061,'#c0a460');
          room.things.push({geometry:new T.TorusGeometry(.093,.013,6,18,Math.PI).rotateY(Math.PI/2)
            .translate(cx,y+h+.02,cz),surface:{color:[.125,.085,.053],roughness:.66}});
        }
      }
    }
  } else {
    // The Herrengasse and Schottentor side flights climb out behind
    // separate enamel fascias, with dark cheeks and steel rails.
    for(let j=0;j<18;j++) {
      box(right+.15+j*.29,.08+j*.164,-10.38,.302,.164,2.21,'#9f9a91');
      box(right+.15+j*.29,.08+j*.164,-12.62,.302,.164,2.21,orange?'#9f9a91':'#414548');
      box(right+.021+j*.29,.167+j*.164,-10.38,.031,.01,2.21,j===0?'#ebd35e':'#505152');
    }
    for(const z of [-9.14,-13.86]){
      box(right+2.61,1.66,z,5.23,3.35,.14,orange?'#dfdfd9':'#373537');
    }
    if(!orange){
      const skirt=new T.BoxGeometry(5.93,.94,.16).rotateZ(.515).translate(right+2.61,1.9,-11.5);
      room.things.push({geometry:skirt,surface:{color:[.28,.29,.30],metal:.32,roughness:.18}});
      box(right-.06,2.41,-11.5,.09,.09,4.45,'#ffefd3',undefined,1.9);
    }
    for(const z of [-9.31,-11.5,-13.69]) {
      const rail=new T.CylinderGeometry(.036,.036,5.93,12).rotateZ(-1.056).translate(right+2.61,2.32,z);
      room.things.push({geometry:rail,surface:{color:[.29,.27,.25],metal:.28,roughness:.23}});
    }
    box(right-.12,2.79,-11.5,.23,.48,5,enamel);
    box(right-.25,2.79,-11.5,.041,.406,4.45,'#ffffff',dir+'/flight.png');
  }
  // Orient the printed panels and both ticket machines toward the aisle.
  function wall(start:number,side:number,x:number,z:number){
    for(const t of room.things.slice(start)) t.geometry.rotateY(side*Math.PI/2).translate(x,0,z);
  }
  const panel=(x:number,y:number,z:number,w:number,h:number,file:string)=>
    box(x,y,z,w,h,.036,'#ffffff',file);
  let start=room.things.length;
  box(0,1.38,0,1.38,1.77,.08,'#353533');
  panel(0,1.38,.07,1.30,1.69,'interiors/ubahn/schiele.webp');
  wall(start,-1,right-.092,oper||dom?-10.1:-18.5);
  start=room.things.length;
  box(0,1.46,0,2.38,1.63,.12,'#434345');
  panel(0,1.46,.086,2.28,1.52,dir+'/network.png');
  wall(start,-1,right-.114,-15.75);
  start=room.things.length;
  for (const [i,x] of [7.19,7.99].entries()) {
    const y=1.38-i*.16;
    box(x,.94,-9.56,.76,1.88,.66,'#a51e2d');
    box(x,.83,-9.21,.65,1.63,.07,'#a9a9a7');
    panel(x,1.766,-9.20,.65,.167,dir+'/tickets.png');
    box(x-.081,y,-9.158,.40,.31,.045,'#222627');
    panel(x-.081,y,-9.131,.356,.269,dir+'/screen.png');
    box(x+.208,y,-9.15,.121,.201,.061,'#333939');
    box(x+.208,y+.041,-9.116,.089,.049,.011,'#66926b');
    box(x,y-.517,-9.16,.452,.152,.071,'#262623');
    box(x,y-.579,-9.102,.466,.026,.106,'#858481');
  }
  wall(start,-1,right-9.94,-14.56);
  const signX = concourseLayout[kind].sign;
  box(signX,2.54,-7.8,2.53,.49,.18,'#15181a');
  // The renderer projects the exit lettering onto this board at full screen resolution.
  for (const x of [signX-1,signX+1]) box(x,2.9,-7.8,.035,.36,.035,'#686967');

  if(oper) {
    for(const [i,x] of [6.56,8.31].entries()) {
      box(x,2.54,-7.8,1.75,.49,.18,i?'#007346':'#863b83');
      box(x,2.9,-7.8,.035,.36,.035,'#686967');
    }
  }
  commuters(room,kind);
  return room;
}

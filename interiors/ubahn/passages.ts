import * as T from 'three';
import type {Interior, Surface} from '../types';
import {concourseLayout, section, type Concourse} from '../../src/geometry/scenes/concourseLayout';
import {commuters} from './commuters';

export function passage(room:Interior,kind:Concourse) {
  const dir=process.argv[2], {sign}=concourseLayout[kind];
  const opera=kind==='oper', ring=kind==='museumsquartier';
  const [half,height,turn]=section[kind];
  room.size=[half*2,height,opera?114:38];
  const left=6-half,right=6+half;
  const steel='#817e72',black='#23242a';
  const put=(geometry:T.BufferGeometry,c:string,props:Partial<Surface>={})=>{
    room.things.push({geometry,surface:{color:new T.Color(c).toArray() as Surface['color'],roughness:.56,...props}});
  };
  const box=(x:number,y:number,z:number,w:number,h:number,d:number,c:string,props?:Partial<Surface>,yaw=0)=>
    put(new T.BoxGeometry(w,h,d).rotateY(yaw).translate(x,y,z),c,props);
  const polish={metal:.25,roughness:.095};
  const glow={glow:[3.3,3.09,2.76]} as Partial<Surface>;
  const tube=(x:number,z:number,w:number,d:number,lm:number)=>{
    box(x,height-.038,z,w+.048,.073,d+.045,black);
    box(x,height-.081,z,w,.017,d,'#fff8ed',glow);
    room.lamps.push({kind:'strip',at:[x,height-.115,z],to:[w*.48,0,d*.48],color:[1,.955,.838],r:.043,lm});
  };
  function pier(x:number,z:number,r:number,c:string){
    put(new T.CylinderGeometry(r,r,height-.12,48).translate(x,(height+.12)/2,z),c,polish);
    put(new T.CylinderGeometry(r+.013,r+.013,.12,48).translate(x,.06,z),'#44433e',polish);
    for(let j=0;j<4;j++) {
      const a=j*Math.PI/2;
      box(x+r*Math.cos(a),height*.5,z+r*Math.sin(a),.01,height,.009,'#383834');
    }
  }
  function frame(x:number,z:number,w:number,file:string,yaw:number) {
    box(x,1.43,z,w+.08,1.77,.08,'#393832',polish,yaw);
    box(x+.054*Math.sin(yaw),1.43,z+.054*Math.cos(yaw),w,1.69,.024,'#f4f3ec',{map:file},yaw);
  }
  box(6,-.059,-18,17,.115,43,opera?'#e5dbba':ring?'#ae9672':'#c5946f',{metal:opera?.39:ring?.24:.3,roughness:opera?.132:.18});
  box(6,height+.061,-18,17,.12,43,opera?'#b69f83':ring?'#201b0f':'#100e0c',{metal:opera?.105:ring?.034:.012,roughness:.14});
  if(!opera) box(6,height/2,-38,17,height,.12,opera?'#454341':ring?'#142140':'#b1a89a');
  for(let j=0;j<40;j++){
    const z=1.5-j;
    box(6,height-.002,z,14,.007,.01,black);
    for(const side of [-1,1]){
      const x=side>0?left:right;
      if(opera&&side>0)continue;
      box(x,height*.5,z,.093,height,.986,opera?'#baa996':ring?'#00011a':'#d9d1b9',
        {metal:ring?.018:.08,roughness:ring?.022:.16});
      box(x+side*.051,.084,z,.047,.168,.998,steel,polish);
      if(ring) box(x+side*.053,2.72,z,.023,.208,.993,'#dddae2',glow);
    }
  }
  if(opera){
    // The second gallery stays open to the right. Its final bays turn
    // behind the last set of display cases, beyond the line of piers.
    box(8,-.059,-77.2,21,.115,73.4,'#d7cdb1',{metal:.31,roughness:.136});
    box(8,height+.061,-77.2,21,.12,73.4,'#b6ad93');
    for(let j=0;j<18;j++) {
      const z=-39.75-j*4.16, offset=Math.max(0,j-11)**2*.156;
      for(const side of [-1,1]){
        const x=6+side*3.96+offset;
        box(x,1.47,z,.23,2.95,4.34,'#837f71',polish);
        box(x-side*.138,1.45,z,.078,2.29,3.91,j%4?'#8c9792':'#635748',polish);
        box(x-side*.19,2.64,z,.081,.073,3.87,'#e9e6d9',glow);
      }
      if(j%2===0) pier(8.82+offset,z,.318,'#99917e');
      box(6+offset,height-.078,z,.18,.04,3.83,'#eeeeed',glow);
      if(j%2===0)room.lamps.push({kind:'strip',at:[6+offset,2.8,z],to:[0,0,3.65],color:[1,.99,.94],r:.04,lm:3800});
    }
    box(12,1.47,-113,10,2.95,.21,'#5b635d');
    for(let i=0;i<11;i++)box(6.74+.14*i,2.896,-19,.016,.022,38,steel);
    // The highly polished frontage bows toward the aisle. Each bay has a
    // thin mullion, a display light and a second, recessed shop wall.
    for(let k=0;k<13;k++){
      box(.32,1.48,-12.4-2*k,.14,2.95,2.03,'#77756c',polish);
      box(.42,2.49,-12.4-2*k,.13,.066,1.94,'#f7ebe1',glow);
    }
    for(let j=0;j<25;j++) {
      const z=.2-1.52*j, x=1.48+.71*Math.cos(z*.139), angle=Math.atan(-.099*Math.sin(z*.139));
      box(x-.78,1.45,z,.088,2.91,1.6,'#343333');
      put(new T.PlaneGeometry(1.528,2.88).rotateY(Math.PI/2+angle).translate(x,1.44,z),
        '#cbd2cb',{clear:.82,roughness:.02});
      box(x+.76*Math.sin(angle),1.46,z+.76*Math.cos(angle),.066,2.92,.043,'#807e70',polish);
      for(const y of [.09,2.53])box(x,y,z,.147,.126,1.56,steel,polish,angle);
      for(let n=0;n<3;n++){
        const y=.37+n*.69;
        box(x-.41,y,z,.61,.021,1.52,'#867157',polish,angle);
        box(x-.33,y+.54,z,.053,.012,1.29,'#ffedb4',{glow:[.54,.49,.37]},angle);
        for(let k=0;k<3;k++){
          const cz=z+(k-1)*.49, h=.22+.033*((k+n+j)%5),cx=x-.39+(k-1)*.49*Math.sin(angle);
          box(cx,y+h/2,cz,.208,h,.356,['#784429','#614631','#813e37','#1a3439','#957446','#263027','#704436'][(k*3+n*3+j*j+n*j)%7],{glow:[.009,.005,.003]});
          box(cx+.107,y+h*.68,cz,.01,.035,.065,'#be9445');
          put(new T.TorusGeometry(.082,.011,6,16,Math.PI).rotateY(Math.PI/2).translate(cx,y+h,cz),'#674426');
        }
      }
    }
    for(let i=0;i<6;i++){
      pier(9.61,-2.9-6.4*i,.465,'#aba598');
      box(10.29,1.47,-6.53-i*5.03,2.74,2.94,4.93,'#756d60',polish);
      for(let j=0;j<3;j++){
        const z=-5.02-5.03*i-j*1.47;
        box(8.91,1.43,z,.081,2.23,1.39,'#727a74',polish);
        box(8.84,1.43,z,.068,1.97,1.13,'#8a9086',{glow:[.104,.107,.087]});
        for(const y of [.64,1.29,1.99]){
          box(8.794,y,z,.087,.022,1.14,steel);
          for(let k=0;k<4;k++) {
            const h=.11+.06*((k+j*3+i)%4);
            box(8.78,y+h/2,z-.4+.27*k,.08,h,.19,['#765443','#b69654','#666450','#a69697'][(i+k+j)%4]);
          }
        }
      }
    }
    frame(8.76,-9.31,1.18,'interiors/ubahn/schiele.webp',-Math.PI/2);
    for(const x of [3.94,6.16,7.95])for(let j=0;j<8;j++)tube(x,-1.1-j*4.72,.096,3.04,2990);

    // An illuminated ticket recess opens toward the entrance.
    box(8.81,1.4,-5.38,1.64,2.8,.26,'#682721');
    box(8.12,1.4,-5.98,.26,2.8,1.33,'#882c28');
    for(const x of [8.45,9.21]){
      box(x,.946,-5.08,.75,1.89,.46,'#a13839');
      box(x,.83,-4.83,.66,1.61,.048,'#827e77');
      box(x,1.74,-4.83,.64,.162,.04,'#ffffff',{map:dir+'/tickets.png'});
      box(x-.058,1.27,-4.79,.415,.303,.036,'#f9faf8',{map:dir+'/screen.png'});
      box(x,.7,-4.788,.417,.104,.055,'#202221');
      box(x,.628,-4.741,.462,.033,.126,'#898374');
    }
  } else if(ring) {
    // The stair climbs obliquely on the right, beside a separate moving lane.
    const stop=16.4;
    for(let j=0;j<19;j++){
      const depth=-stop-.295*j;
      box(5.93,.088+.173*j,depth,3.96,.176,.3,'#a19480');
      box(5.93,.176+.173*j,depth+.124,3.96,.011,.044,j===0?'#ddac31':'#413932');
      box(8.64,.088+.173*j,depth,1.15,.176,.3,'#53524b',polish);
      for(let i=0;i<23;i++)box(8.12+.046*i,.176+.173*j,depth,.012,.006,.285,'#252420');
    }
    for(const x of [3.91,7.99,9.29]){
      const slope=-Math.atan2(.173,.295);
      put(new T.BoxGeometry(.176,1,6.49).rotateX(-slope).translate(x,2.14,-19.04),'#4b4b44',polish);
      put(new T.CylinderGeometry(.049,.049,6.47,12).rotateX(-Math.PI/2-slope).translate(x,2.65,-19.04),'#242423');
    }
    for(const x of [4.12,7.75,8.16,9.11]) {
      put(new T.CylinderGeometry(.036,.036,6.43,12).rotateX(.53-Math.PI/2).translate(x,2.49,-19.04),'#1a1916');
      for(let i=0;i<5;i++)box(x,.49+i*.519,-16.4-i*.885,.039,.99,.042,steel);
      box(x,.041,-16.21,.19,.072,.28,'#d3a31a');
    }
    for(let j=0;j<16;j++) {
      const z=-16.25-j*.295;
      box(5.93,.156+.173*j,z,3.92,.022,.018,'#544437');
      box(8.66,.146+.173*j,z,1.09,.021,.018,'#342d21');
    }
    for(let j=0;j<18;j++)box(5.27,3.252,-1.45-j*1.52,2.78,.019,.022,black);

    box(5.91,.011,-15.73,4.1,.013,.086,'#e1bd54');
    box(2.49,1.71,-18.22,2.71,3.42,5.36,'#10184e',polish);
    for(let j=0;j<5;j++)pier(3.32,-8.6-6*j,.329,'#928571');
    frame(left+.115,-6.3,1.25,'interiors/ubahn/museumsquartier.webp',Math.PI/2);
    frame(right-.115,-9.12,2.33,dir+'/network.png',-Math.PI/2);
    for(let j=0;j<8;j++) {
      box(5.27,3.33,-2.39-j*4.7,2.81,.14,4.66,'#231e14',{metal:.05,roughness:.115});
      for(const x of [2.91,7.91])tube(x,-2.54-j*4.7,1.96,.266,2780);
    }
    box(2.06,2.51,-6.16,.178,.59,4.23,'#6a695f');
    box(2.169,2.51,-6.16,4.13,.498,.041,'#ffffff',{map:dir+'/flight.png'},Math.PI/2);
  } else {
    stubentor();
  }
  for(const t of room.things)t.geometry.translate(-6,0,0).rotateY(turn).translate(6,0,0);
  for(const l of room.lamps) {
    const rotate=(p:number[],offset:number)=>new T.Vector3(p[0]-offset,p[1],p[2]).applyAxisAngle(new T.Vector3(0,1,0),turn);
    const p=rotate(l.at,6);
    l.at=[6+p.x,p.y,p.z];
    if(l.to)l.to=rotate(l.to,0).toArray() as [number,number,number];
  }
  {
    if(opera||ring) box(sign,2.54,-7.8,2.53,.49,.18,'#15181a');
    if(opera||ring)for(const x of [sign-1,sign+1])box(x,(height+2.79)/2,-7.8,.027,height-2.78,.027,steel);
    if(opera)for(const [i,x] of [6.56,8.31].entries())box(x,2.54,-7.8,1.75,.49,.18,i?'#007346':'#863b83');
  }
  commuters(room,kind);
  return room;

  function stubentor() {
    for(let j=0;j<7;j++) {
      tube(2.53,-2.41-5.28*j,.13,5.25,3100);
      tube(9.66,-2.41-5.28*j,.12,5.25,2370);
    }
    for(let j=0;j<29;j++)box(2.45+j*.151,3.049,-18,.03,.075,38,'#201d1b');
    for(let j=0;j<4;j++){
      box(2.19,.51,-1.56-j*1.33,.76,1.04,1.315,'#e3dfce');
      box(2.19,1.13,-1.56-j*1.33,.83,.12,1.32,'#efefe7',glow);
    }
    for(let j=0;j<9;j++){
      const x=1.72+j*.515;
      box(x,1.54,-19.4,.505,3.08,1.14,j<4?'#69675e':'#d6c9b3',polish);
      box(x,2.63,-18.81,.51,.089,.06,'#ee8024');
    }
    box(2.91,1.28,-18.77,2.06,2.55,.17,'#343b3f');
    for(let j=0;j<3;j++)box(2.23+.68*j,1.24,-18.65,.629,2.46,.14,'#8d9592',polish);
    box(4.8,1.48,-18.63,.61,1.75,.04,'#f9f9f9',{map:'interiors/ubahn/stubentor.webp'});


    // Surveyed wall fragment. Use a continuous irregular surface, with
    // Gugerell's limestone detail wrapped around the exposed masonry.
    const g=new T.BoxGeometry(4.2,2.36,1.41,191,105,16);
    const p=g.getAttribute('position'),uv=g.getAttribute('uv');
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const noise=.032*Math.sin(11*x+14*y+5*z)+.023*Math.cos(31*x+18*y+28*z)+.013*Math.sin(69*x+53*y-38*z);
      const u=(x+2.1)/4.2, v=y/2.36+.5;
      const crest=1.91+.24*Math.sin(4.13*u)+.28*Math.exp(-((u-.365)**2)*76)+.055*Math.sin(19*u+z);
      const front=Math.min(1,Math.max(0,z/.707+.5));
      const row=Math.floor(v*17);
      const brick=u>.61 && v>.28 && v<.72;
      const joint=(x:number)=>Math.min(1,Math.abs(x-Math.round(x))*16);
      const relief=brick?.041*joint(v*17)*joint(x*3.54+row*.5):.014*Math.sin(x*129+y*68);
      p.setXYZ(i,x*(1-.075*v)+noise*.69,crest*v+noise*.61,
        z*(1.14-.28*v)+noise*.41+.26*Math.sin(x*2.12)+relief);
      // Sample inside the detached wall silhouette on the photograph.
      const sx=.083+.779*u+.056*(front-.5);
      const sy=.237+.021*Math.sin(8.7*u)+.101*Math.exp(-((u-.411)**2)*74);
      uv.setXY(i,sx,sy+v*(.55+.039*Math.sin(4.3*u)-sy*.19));
    }
    g.computeVertexNormals();
    for(let row=0;row<4;row++)for(let j=0;j<4;j++){
      const x=.48+j*.299+.12*(row%2),y=.79+row*.119,z=.696-.066*y+.26*Math.sin(x*2.12);
      const block=new T.BoxGeometry(.282,.097,.089,4,2,1).rotateZ(.022*Math.sin(row*3+j))
        .translate(x,y,z).rotateY(-.18).translate(6.36,0,-4.92);
      put(block,(row+j)%3?'#f6c899':'#c79671',{map:'interiors/ubahn/rubble.webp'});
    }
    put(g.rotateY(-.18).translate(6.36,0,-4.92),'#fff9ec',{map:'interiors/ubahn/rubble.webp'});
    box(8.37,1.52,-10.24,4.93,3.06,3.54,'#b4aa94',polish);
    for(let i=0;i<10;i++)box(6.13+.48*i,1.54,-8.448,.471,3.07,.082,'#d0c7b9',polish);
    room.lamps.push({kind:'strip',at:[6.59,2.93,-2.94],to:[1.87,0,0],color:[1,.93,.81],lm:3420,r:.06});
    box(8.95,.004,-4.63,4.43,.011,10.71,'#978d79');
    for(const x of [8.77,8.91]) box(x,.011,-4.63,.046,.008,10.71,'#373434');
    for(const z of [-2.54,-2.42]) box(8.84,.012,z,4.34,.007,.047,'#373434');
  }
}

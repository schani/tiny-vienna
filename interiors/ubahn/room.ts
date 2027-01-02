import * as T from 'three';
import { concourseLayout, section, type Concourse } from '../../src/geometry/scenes/concourseLayout';
import { passage } from './passages';
import { commuters } from './commuters';
import type { Interior, Surface } from '../types';

// Floor, lining, centres of the ceiling lights, poster width and signed
// distance (positive on the left), network board and ticket machine depth.
// Zero means the fixture is outside the captured part of this station.
const fittings: Record<Exclude<Concourse,'oper'|'stubentor'|'museumsquartier'>,[string,string,number[],number,number,number,number]> = {
  karlsplatz:      ['#dfd7d0','#c8b6a0',[3.15,5.17,7.23,9.41],.62,18.5,0,0],
  dom:             ['#61534b','#ab9a84',[3.96,8.04],1.07,-8.51,22.5,0],
  u3:              ['#807166','#b8ae96',[2.8,9.2],.54,18.5,0,0],
  u2:              ['#888880','#666868',[2.67,4.41,6.16,7.87,9.4],.61,16,6.6,18.8],
  volkstheater:    ['#d5d0be','#18171a',[3.13,8.94],1.23,4,0,0],
  rathaus:         ['#7b7973','#bbb9ab',[3.15,8.91],.65,5.3,11,0],
};

// A capture for each distribution hall. The actual station name, glass, metal
// fittings, validators and first bay stay as geometry in the street model.
export function room(): Interior {
  const kind = (process.env.HALL ?? 'oper') as Concourse;
  const oper = kind === 'oper', dom = kind === 'dom', orange = kind === 'u3';
  const karls=kind==='karlsplatz', ring=kind==='museumsquartier', jonas=kind==='u2';
  const stuben=kind==='stubentor', volk=kind==='volkstheater', rat=kind==='rathaus';
  const {column,first,pitch,round}=concourseLayout[kind];
  const flight=orange||jonas;
  const mosaic = volk && process.env.LEHMDEN !== '0';
  const enamel = dom ? '#bb3832' : orange ? '#e26b24' : '#99518a';
  const room: Interior = { slug: kind, shop: { name: kind, building: 'passage' }, size: [12,3.18,38],
    aperture: { x0: 2.8, x1: 9.2, y0: 0, y1: 2.84 }, things: [], lamps: [] };
  if(oper||ring||stuben) return passage(room,kind);
  const [half,height,turn,radius]=section[kind];
  const sx=half/(dom?3.55:3.78), sy=height/3.08;
  room.size=[2*half,height,38];
  function box(x:number,y:number,z:number,w:number,h:number,d:number,c:string,map?:string,lit=0) {
    const color = new T.Color(c).toArray() as Surface['color'];
    room.things.push({ geometry: new T.BoxGeometry(w,h,d).translate(x,y,z),
      surface: { color, map, roughness: .53, glow: lit ? [lit,lit*.97,lit*.91] : undefined } });
  }
  const dir=process.argv[2];
  const left=dom?2.45:2.22, right=12-left;
  const [floor,lining,lights,width,posterDepth,network,tickets]=fittings[kind];
  box(6,-.059,-19,12,.115,38,floor);
  Object.assign(room.things.at(-1)!.surface,{metal:rat?.36:jonas?.13:.228,roughness:jonas?.215:.123});
  box(6,3.13,-19,12,.1,38,dom?'#070708':karls?'#8f837a':orange||volk?'#070708':jonas?'#3c3935':'#080709');
  box(6,1.54,-38,12,3.09,.12,'#37393a');
  {
    // Keep a view down the long axis past each return, lift or flight.
    const exit=({dom:3.95,u3:8.21,u2:4.87,karlsplatz:4.6,rathaus:4.33,volkstheater:6.14})[kind];
    const stop=orange?27:rat?35:karls?24:dom?36:jonas?28:30;
    const finish=dom?'#bfbeb8':rat?'#646163':orange?'#e4decd':'#8d9390';
    for(let i=0;i<10;i++) {
      box(2.58+i*.76,1.53,-37.89,.75,3.05,.058,finish);
      box(2.58+i*.76,2.52,-37.85,.757,.19,.028,enamel);
    }
    if(jonas) {
      for(let i=0;i<18;i++) {
        box(exit,.081+i*.165,-stop-i*.296,3.44,.164,.3,'#95948c');
        box(exit,.166+i*.165,-stop-i*.296+.13,3.44,.01,.03,'#4f4f50');
      }
      for(const side of [-1,1]) box(exit+side*1.77,1.54,-stop-2.5,.095,3.08,5.3,finish);
      box(exit,2.73,-stop+.2,3.62,.55,.23,enamel);
    } else if(karls||rat) {
      box(exit,1.54,-stop,3.36,3.08,2.74,finish);
      for(const side of [-1,1]) {
        box(exit+side*.417,1.12,-stop+1.402,.826,2.24,.046,'#62666a');
        box(exit+side*.417,1.42,-stop+1.436,.72,1.36,.032,'#343f45');
      }
      box(exit,2.49,-stop+1.42,.84,.19,.09,'#e4eee6',undefined,1.26);
    } else if(volk) {
      box(exit,2.09,-stop,7.52,1.92,.19,'#393534');
      if(mosaic) box(exit,2.09,-stop+.11,7.4,1.82,.04,'#ffffff','interiors/ubahn/lehmden.webp');
      for(let i=0;i<7;i++) box(exit+(i-3)*1.233,2.09,-stop+.14,.022,1.86,.025,'#282628');
    } else {
      for(let j=0;j<5;j++) {
        const x=exit+(j-2)*.65;
        box(x,1.54,-stop,.644,3.08,1.9,finish);
        box(x,2.72,-stop+.97,.65,.155,.052,enamel);
      }
      if(orange) box(exit,1.59,-stop+1.02,2.02,1.35,.045,'#faf9f6',dir+'/network.png');
    }
  }
  for(const [x,side] of [[left,1],[right,-1]]) {
    const inset=x-side*.66;
    if(!flight||side===1) box(inset,1.54,-16.5,.1,3.1,33,'#25262a');
    for(let j=0;j<38;j++) {
      if(dom&&side===1&&j>=3&&j<18) continue;
      if(flight&&side===-1&&j>=(orange?6:9)&&j<14) continue;
      box(x,1.55,-j-.5,.09,3.1,.985,dom&&j%5===0?'#161516':lining);
      if(dom) {
        Object.assign(room.things.at(-1)!.surface,{metal:.235,roughness:.069});
        box(x+side*.048,2.72,-j-.5,.018,.72,.999,'#0b0a0b');
        box(x+side*.052,1.73,-j-.5,.009,.012,.999,'#181817');
        box(x+side*.052,1.24,-j,.009,2.48,.018,'#171818');
      }
      if(rat||orange) box(x+side*.06,2.64,-j-.5,.048,.19,.999,enamel);
      box(x+side*.05,.1,-j-.5,.035,.20,.997,'#5b5c5a');
    }
  }
  if(dom) {
    for(let j=0;j<78;j++) box(6,3.049,-.12-.49*j,7.2,.06,.035,'#272526');
    for(let i=0;i<48;i++) box(2.48+i*.15,3.05,-19,.012,.06,38,'#25241f');
  }
  for (const x of lights) {
    for(let j=0;j<8;j++){
      const z=-2.375-j*4.75;
      box(x,3.03,z,karls?1.74:.142,.091,karls?.45:4.74,'#656666');
      box(x,2.978,z,karls?1.68:.101,.016,karls?.39:4.42,'#fcfcfa',undefined,2.3);
      room.lamps.push({kind:'strip',at:[x,2.94,z],r:.055,to:karls?[.82,0,0]:[0,0,2.19],color:[1,.99,.96],lm:karls?1130:orange?2100:volk?2410:rat?2310:dom?1900:1620});
    }
  }
  // Polished round cladding and dark kick plates along the shop line.
  for(let i=0;i<5;i++){
    const x=column,z=-first-i*pitch;
    if(-z>=38) break;
    if(karls) {
      // Bedding planes of vein-cut travertine continue round the corners.
      const pier=new T.BoxGeometry(1.04,3.08,1.95,24,165,38).translate(x,1.54,z);
      const p=pier.getAttribute('position'), rgb=[];
      for(let j=0;j<p.count;j++) {
        const t=p.getX(j)+.7*p.getZ(j), h=p.getY(j);
        const bed=h+.019*Math.sin(t*3.1+i)+.008*Math.sin(11*t+5*h)+.003*Math.sin(21*t);
        const vein=Math.pow(.5+.5*Math.cos(33*bed+2*Math.sin(9*bed)),9);
        const pore=Math.sin(157*t+1763*h)*Math.sin(121*t-792*h);
        const tone=.86+.103*Math.sin(12*bed+i)+.12*pore-.285*vein;
        rgb.push(tone,tone*(.815-.07*vein),tone*(.647-.115*vein));
      }
      pier.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
      room.things.push({geometry:pier,surface:{color:[.59,.48,.397],roughness:.35,metal:.061}});
    } else if(!round) box(x,1.54,z,.57,3.08,.67,lining);
    else for(const [r,y,h,c] of [[radius,1.615,2.93,.48],[radius+.006,.075,.15,.19]]){
      room.things.push({geometry:new T.CylinderGeometry(r,r,h,48).scale(1/sx,1,1).translate(6+(x-6)/sx,y,z),
        surface:{color:jonas?[.037,.033,.031]:dom?[.23,.24,.25]:[c,c,c*.98],roughness:dom?.102:.26,metal:dom?.36:.25}});
    }
  }
  if(jonas) {
    // Blue edge lights and steel balustrades on the ascending pair.
    for(let j=0;j<20;j++) {
      const z=-5.7-j*.314;
      box(3.42,.075+j*.151,z,1.62,.151,.315,'#343535');
      box(3.42,.151+j*.151,z+.114,1.62,.009,.042,'#898b8c');
    }
    for(const x of [2.57,3.42,4.27]) {
      const from=room.things.length;
      box(0,0,0,.093,.5,6.94,'#373837');
      box(0,.277,0,.068,.06,6.95,'#18181a');
      for(const s of [-1,1]) box(s*.049,.167,0,.009,.044,6.91,'#296dda');
      for(const t of room.things.slice(from)) {
        if(t===room.things[from+2]||t===room.things[from+3]) t.surface.glow=[.047,.269,1.64];
        else Object.assign(t.surface,{metal:.39,roughness:.16});
        t.geometry.rotateX(.448).translate(x,1.93,-8.67);
      }
    }
    // Schottenpassage. Shop glazing opposite the climbing escalator,
    // a ribbed soffit around the column and a violet fascia in the turn.
    for(let i=0;i<62;i++) box(6,3.055,-.22-i*.44,7.52,.047,.065,'#595854');
    for(let i=0;i<6;i++) {
      const z=-4-i*1.77;
      box(left+.07,1.46,z,.05,2.52,1.75,'#253039');
      box(left+.125,2.72,z,.16,.32,1.765,i<3?'#53514a':'#76396d');
      for(let j=0;j<4;j++) {
        box(left+.19,.47+j*.48,z,.22,.03,1.71,'#8c8272');
        for(let n=0;n<5;n++) box(left+.2,.62+j*.48,z-.65+.32*n,.11,.26,.22,
          ['#987343','#65574a','#6a868d','#b4aaa2','#805556'][(i*2+j+n*3)%5]);
      }
      box(left+.32,1.42,z-.858,.051,2.57,.04,'#787a74');
      const pane=new T.PlaneGeometry(1.74,2.52).rotateY(Math.PI/2).translate(left+.32,1.42,z);
      room.things.push({geometry:pane,surface:{color:[.85,.91,.91],clear:.82,roughness:.07}});
    }
  }
  if(karls) {
    // The shallow illuminated red and glass case in Karlsplatzpassage.
    for(let j=0;j<5;j++) {
      const z=-4.15-1.25*j;
      box(left+.06,1.48,z,.06,2.71,1.25,j===2?'#ad3934':'#919695');
      for(const y of [.24,1.04,1.82,2.57]) box(left+.26,y,z,.39,.033,1.24,'#bdc2bc');
      box(left+.46,1.45,z+.61,.04,2.56,.044,'#767875');
      const pane=new T.PlaneGeometry(1.22,2.51).rotateY(Math.PI/2).translate(left+.46,1.45,z);
      room.things.push({geometry:pane,surface:{color:[.81,.9,.92],clear:.64,roughness:.06}});
    }
  }
  if(karls) {
    // Travertine pier and notice recess at the T junction.
    for(let i=0;i<4;i++){
      const x=6.23+.921*i;
      box(x,1.54,-22,.914,3.08,.39,'#aa9989');
      box(x,1.54,-21.739,.889,1.38,.13,'#7c4a32');
      box(x,1.54,-21.654,.807,1.29,.051,'#d2d2cf',dir+['/fare.png','/network.png','/links.png','/poster.png'][i]);
    }
    for(let j=0;j<31;j++)box(6,3.068,-.4-j*1.21,7.52,.017,.013,'#191818');
    for(let j=0;j<9;j++)box(2.22+.85*j,3.063,-19,.013,.022,38,'#2e2826');
  }
  if(orange) {
    // The Minoritenplatz stair has a projecting white soffit, with its
    // outer corner well into the concourse and the sign on the long face.
    const end=room.things.length;
    box(0,2.754,0,5.88,.63,1.62,'#f1ebe3');
    for(const y of [2.48,3.01]) box(0,y,.819,5.87,.046,.03,'#e66216');
    box(-.38,2.732,.835,3.68,.349,.032,'#ffffff',dir+'/flight.png');
    box(0,2.429,0,5.86,.018,1.62,'#726960');
    box(0,2.415,.43,5.62,.014,.047,'#f1e8ce',undefined,1.42);
    // The leading corner drops to the low return. Keep every part of
    // the fascia, sign and diffuser in the same pitched local frame.
    for(const t of room.things.slice(end))
      t.geometry.translate(0,-2.754,0).rotateZ(.139).rotateY(-.95).translate(8.57,2.507,-10.32);
    for(let j=0;j<=8;j++) {
      const h=j<3?1.91:3.08;
      box(6.87+j*.27,h/2,-12.44,.039,h,.047,'#39322a');
    }
    for(const h of [.81,1.03]) {
      const handrail=new T.CylinderGeometry(.027,.027,2.45,12).rotateZ(-1.145).translate(7.95,h+.49,-12.44);
      room.things.push({geometry:handrail,surface:{color:[.32,.31,.3],metal:.34,roughness:.2}});
    }
    for(let i=0;i<5;i++)box(right+.01,1.56,-6.08+i*.46,.17,3.11,.444,'#b9a989');
    for(let i=0;i<7;i++) {
      box(right-.78,1.51,-14.28-i*.52,1.56,3.02,.513,'#9c9689');
      box(right-1.41,1.51,-14.02-i*.52,.009,3.02,.014,'#313639');
    }
    for(const z of [-9.3,-13.75]) for(let i=0;i<7;i++)
      box(right+.116+i*.578,.54+i*.328,z,.042,1.067,.044,'#62584d');
    box(3.23,.012,-15,.049,.012,30,'#ffd34d');
    for(const z of [-8.96,-8.71])box(7.54,.01,z,4.32,.007,.042,'#453f37');
    for(const x of [5.41,5.62])box(x,.01,-4.53,.031,.007,8.77,'#453f37');
  }
  if(rat) {
    // Rough washed aggregate on the pier and the wall behind the orange cases.
    function aggregate(g:T.BufferGeometry) {
      const p=g.getAttribute('position'), rgb=[];
      for(let i=0;i<p.count;i++) {
        const t=Math.sin(p.getX(i)*73.44+p.getY(i)*87.263+p.getZ(i)*126.32)*43758.547;
        const n=2*(t-Math.floor(t))-1;
        const v=n<-.85?.097:n>.72?.93:.67+.31*n;
        rgb.push(v,v*.96,v*.93);
      }
      g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
      room.things.push({geometry:g,surface:{color:[1,.99,.96],roughness:.89}});
    }
    aggregate(new T.CylinderGeometry((radius+.002)/sx,(radius+.002)/sx,2.92,148,148)
      .scale(1,1,sx).translate(6+(column-6)/sx,1.615,-first));
    for(let i=0;i<4;i++)
      aggregate(new T.PlaneGeometry(5.1,2.34,209,113).rotateY(Math.PI/2).translate(left+.077,1.37,-2.55-i*5.1));
    for(const [i,z] of [-6.76,-8.53].entries()){
      box(left+.155,1.42,z,.142,1.34,1.59,'#db681b');
      box(left+.241,1.42,z,.04,1.22,1.47,'#ddd9d3',i?dir+'/network.png':dir+'/schedule.png');
    }
    for(const x of [8.02,8.17])box(x,.008,-19,.056,.018,38,'#edc341');
    box(8.93,.095,-19,1.29,.18,38,'#24232a');
    box(9.51,1.39,-19,.2,2.71,38,'#19181a');
    box(7.43,2.44,-11.8,2.27,.74,.139,'#282425');
    box(7.43,2.44,-11.71,2.16,.671,.045,'#ffffff',dir+'/departure.png');
    for(let j=0;j<62;j++)box(8.61,3.055,-.17-.57*j,2.22,.033,.045,'#938a7e');
  }
  if(volk) {
    // The mosaic wraps the three high walls around the well. The sign
    // and ticket machines belong to the approach, not the gallery.
    for(let j=0;j<19;j++)box(6,2.981,-1.35-j*1.55,7.54,.156,.207,'#0b0b0e');
    for(const side of [-1,1]){
      const x=6+side*3.53;
      const image=side<0?'west':'east';
      const panel=new T.PlaneGeometry(23.8,1.46).rotateY(-side*Math.PI/2).translate(x,2.08,-17.74);
      if(mosaic) room.things.push({geometry:panel,surface:{color:[.48,.51,.38],map:'interiors/ubahn/lehmden-'+image+'.webp',roughness:.43}});
      for(let j=0;j<7;j++)box(x,2.11,-5.84-j*3.96,.177,1.71,.086,'#686765');
      box(x,1.29,-17.74,.211,.084,24.46,'#4d3935');
      box(x,1.18,-17.74,.14,.054,24.46,'#fff8e8',undefined,2.3);
      box(6+side*2.65,.43,-17,1.72,.86,26,'#241f20');
      for(let j=0;j<21;j++) {
        box(6+side*1.704,.52,-4.65-j*1.24,.03,.84,1.207,j%2?'#312f2e':'#342f2d');
        box(6+side*1.674,.71,-4.65-j*1.24,.028,.035,1.23,'#fff4dd',undefined,.68);
      }
      box(6+side*1.77,.53,-17,.084,1.04,26,'#464340');
      box(6+side*1.74,1.07,-17,.136,.069,26,'#827564');
      box(6+side*1.52,.008,-17,.04,.012,26,'#e3bf69');
      for(let j=0;j<6;j++) room.lamps.push({kind:'strip',at:[x-side*.22,1.29,-8-j*3.87],
        r:.032,to:[0,0,1.89],color:[1,.971,.918],lm:490});
    }
    room.lamps.push({kind:'strip',at:[6,2.26,-28.68],r:.04,to:[2.54,0,0],color:[.95,.96,1],lm:2480});
  }
  if (dom) {
    // The glazed left side of the U1 approach.
    for(let j=0;j<5;j++){
      const z=-4.5-3*j;
      box(left,1.42,z,.062,2.84,.034,'#525553');
      box(left,.117,z,.18,.234,3,'#525454');
      box(left,2.78,z,.21,.5,3,'#41413d');
      box(left,1.38,z+1.495,.103,2.76,.03,'#595858');
      const pane=new T.PlaneGeometry(3,2.31).rotateY(Math.PI/2).translate(left+.012,1.38,z);
      room.things.push({geometry:pane,surface:{color:[.86,.9,.89],roughness:.05,clear:.86}});
      if(dom) {
        if(j===1||j===2) {
          // Inside the viewing window, recessed stone bays and brick archivolts.
          box(left-.57,1.48,z,.09,2.66,2.99,'#433932');
          const warm=new T.Color('#c19160').toArray() as Surface['color'];
          for(const side of [-1,1]) box(left-.35,.85,z+side*1.23,.35,1.42,.32,'#957356',undefined,.11);
          for(let n=0;n<17;n++) {
            const a=(n+.5)*Math.PI/17;
            const arch=new T.BoxGeometry(.31,.23,.218).rotateX(Math.PI/2-a)
              .translate(left-.35,1.52+1.03*Math.sin(a),z+1.23*Math.cos(a));
            room.things.push({geometry:arch,surface:{color:warm,roughness:.94,glow:[.18,.105,.05]}});
          }
          for(let r=0;r<9;r++) for(let n=0;n<6;n++) {
            box(left-.495,.28+.235*r,z-1.04+n*.405,.057,.23,.399,(n+r)%3?'#877059':'#6a523d',undefined,.077);
          }
          room.lamps.push({kind:'strip',at:[left-.12,.31,z],r:.04,to:[0,0,.55],color:[1,.68,.42],lm:94});
          continue;
        }
        // Dark glazing and steel mullions along the left of the U1 approach.
        box(left-.46,1.47,z,.06,2.52,2.99,'#272a2b');
        for(const offset of [-.63,.63]) box(left-.09,1.46,z+offset,.14,2.51,.04,'#707574');
        continue;
      }
    }
  } else if(flight) {
    // The Herrengasse and Schottentor side flights climb out behind
    // separate enamel fascias, with dark cheeks and steel rails.
    for(let j=0;j<18;j++) {
      box(right+.15+j*.29,.08+j*.164,-10.38,.302,.164,2.21,'#9f9a91');
      box(right+.15+j*.29,.08+j*.164,-12.62,.302,.164,2.21,orange?'#9f9a91':'#414548');
      box(right+.021+j*.29,.167+j*.164,-10.38,.031,.01,2.21,j===0?'#ebd35e':'#505152');
    }
    for(const z of (orange?[-13.86]:[-9.14,-13.86])){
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
    if(jonas) {
      box(right-.12,2.79,-11.5,.23,.48,5,enamel);
      const fascia=new T.BoxGeometry(4.45,.406,.041).rotateY(-Math.PI/2).translate(right-.25,2.79,-11.5);
      room.things.push({geometry:fascia,surface:{color:[1,1,1],map:dir+'/flight.png',roughness:.5}});
    }
  }
  // Orient the printed panels and both ticket machines toward the aisle.
  function wall(start:number,side:number,x:number,z:number){
    for(const t of room.things.slice(start)) t.geometry.rotateY(side*Math.PI/2).translate(x,0,z);
  }
  const panel=(x:number,y:number,z:number,w:number,h:number,file:string)=>
    box(x,y,z,w,h,.036,'#ffffff',file);
  const poster=kind;
  const posterSide=Math.sign(posterDepth);
  let start=room.things.length;
  box(0,1.38,0,width+.08,1.77,.08,'#353533');
  panel(0,1.38,.07,width,1.69,'interiors/ubahn/'+poster+'.webp');
  if(dom) {
    for(const side of [-1,1]) box(side*(width/2+.015),1.38,.091,.025,1.74,.016,'#e7f2ff',undefined,1.35);
    room.lamps.push({kind:'strip',at:[right-.59,1.38,posterDepth],r:.026,to:[0,.76,0],color:[.84,.95,1],lm:495});
  }
  wall(start,posterSide,posterSide===1?left+.092:right-.092,-Math.abs(posterDepth));
  if(network) {
    start=room.things.length;
    box(0,1.46,0,2.38,1.63,.12,'#434345');
    panel(0,1.46,.086,2.28,1.52,dir+'/network.png');
    wall(start,-1,right-.114,-network);
  }
  if(tickets) {
    start=room.things.length;
    for (const [i,x] of (karls?[7.19,7.99]:[7.19]).entries()) {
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
    wall(start,-1,right-9.94,-tickets-7.59);
  }
  // Each passage has its own section and approach angle. Keep the
  // lettering and the adult scans in capture metres.
  for(const t of room.things) t.geometry.translate(-6,0,0).scale(sx,sy,1).rotateY(turn).translate(6,0,0);
  for(const l of room.lamps) {
    const transform=(v:number[],cx:number)=>{
      const p=new T.Vector3((v[0]-cx)*sx,v[1]*sy,v[2]).applyAxisAngle(new T.Vector3(0,1,0),turn);
      return [p.x+cx,p.y,p.z] as [number,number,number];
    };
    l.at=transform(l.at,6);
    if(l.to) l.to=transform(l.to,0);
  }
  const signX = concourseLayout[kind].sign;
  if(!volk && !orange && !rat)box(signX,2.54,-7.8,2.53,.49,.18,dom?'#a31a10':'#15181a');
  // The renderer projects the exit lettering onto this board at full screen resolution.
  if(!volk && !orange && !rat)for (const x of [signX-1,signX+1]) box(x,(height+2.78)/2,-7.8,.035,height-2.78,.035,'#686967');

  commuters(room,kind);
  return room;
}

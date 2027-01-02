import * as THREE from 'three';
import { operDisplay } from './operDisplay';
import type { Kit, P3 } from './kit';
import { approach, stopDividers, warningFields, type Entrance } from './stairwell';

// The name at the OSM entrance node names the exit, not the station.
export function stationAt(s: Entrance) {
  switch (s.name) {
    case 'Kärntner Straße': return s.z < 0 ? 'stephansplatz' : 'karlsplatz';
    case 'Graben': case 'Stephansplatz': return 'stephansplatz';
    case 'Minoritenplatz': case 'Herrengasse': return 'herrengasse';
    case 'Ring': case 'Babenbergerstraße': return 'museumsquartier';
    case 'Bellariastraße': case 'Lerchenfelder Straße': return 'volkstheater';
    case 'Parkring': case 'Dr.-Karl-Lueger-Platz': case 'Wollzeile': return 'stubentor';
    case 'Hohenstaufengasse': return 'schottentor';
    case 'Josefstädter Straße': return 'rathaus';
    default: return 'karlsplatz';
  }
}

/** The walking line wears into a shallow, darker hollow. The last few
 * treads retain moisture at the wall, away from the stream of shoes. */
function tread(solid: Kit, polished: Kit, width: number, run: number, rise: number, x: number, y: number, z: number,
    r: number, col: string, remaining: number, fascia: number) {
  const geometry=new THREE.BoxGeometry(width,rise+.06,run+.004,10);
  const pos=geometry.getAttribute('position'), colors=[];
  const seed=Math.sin(x*138.31+z*71.2)*917.13;
  const fraction=(v:number)=>v-Math.floor(v);
  const shift=.15*(fraction(seed)-.5);
  const tone=new THREE.Color(col);
  for (let j=0;j<pos.count;j++) {
    const u=pos.getX(j)/width;
    const worn=Math.exp(-Math.pow((u-shift)/.29,2));
    const value=(1-.24*worn)*(.97+.06*fraction(seed*3));
    if (pos.getY(j)>0) pos.setY(j,pos.getY(j)-.003*worn);
    // Warm spill from the curved light box. Attenuate across its ends
    // and leave the back of the riser in shadow.
    const spill=pos.getY(j)>0 ? fascia*(1-.7*u*u) : 0;
    colors.push(tone.r*value+spill,tone.g*value+.93*spill,tone.b*value+.81*spill);
  }
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  solid.add(geometry,null,x,y-rise/2-.03,z,0,r);
  // A flattened scrap of gum or the edge of a drying patch, not a
  // repeating noise field. Nothing runs over the nosing.
  const damp=remaining<=5 && fraction(seed*4)<.56;
  if (!damp && fraction(seed*17)>.11) return;
  const side=fraction(seed*7)<.5?-1:1;
  const w=damp ? .06+.075*fraction(seed*13) : .011+.009*fraction(seed*12);
  const d=damp ? .041+.028*fraction(seed) : w*.76;
  const o=side*width*(damp ? .36 : .13+.22*fraction(seed*11));
  const path=new THREE.Shape();
  for (let j=0;j<12;j++) {
    const a=j*Math.PI/6, radius=.74+.29*fraction(seed*(j+1));
    const u=w*Math.cos(a)*radius,v=d*Math.sin(a)*radius;
    if (j===0) path.moveTo(u,v); else path.lineTo(u,v);
  }
  path.closePath();
  const h=y-.003*Math.exp(-Math.pow((o/width-shift)/.29,2))+.002;
  (damp ? polished : solid).add(new THREE.ShapeGeometry(path).rotateX(-Math.PI/2),damp?'#575752':'#45433e',
    x+o*Math.cos(r),h,z-o*Math.sin(r),0,r);
}

/** Open stairwell, lower return and the first bay inside the passage. */
export function buildFlights(s: Entrance, roofs: [string, number, number[]][] | undefined, G: number, solid: Kit, lit: Kit, letters: Kit, polished: Kit, steel: Kit, display: {group: THREE.Group; wares: Kit; panes: Kit}) {
  const plan = approach(s, roofs);
  const { top, last, opening, end, bottom, lanes } = plan;
  const station = stationAt(s);
  const oper = station === 'karlsplatz' && s.z < 460 && s.t === 'ubahn';
  const shops=oper && s.name==='Oper', chapel=s.name==='Stephansplatz';
  const dom=s.t==='ubahn' && station==='stephansplatz', graben=s.name==='Graben' && dom;
  const dark=oper || dom;
  // Wall colours from the entrance and station photographs in
  // interiors/ubahn/sources.md. Keep the early U2 and later U3 distinct.
  const violet=station==='volkstheater' || station==='schottentor' || station==='rathaus';
  const passage = station==='stubentor' ? '#44494b' : station==='herrengasse' ? '#dccfb9' :
    station==='schottentor' ? '#383536' : station==='rathaus' ? '#625958' :
    station==='volkstheater' ? s.name==='Bellariastraße' ? '#384652' : '#594e50' :
    station==='museumsquartier' ? '#796a67' : '#b3b1a8';
  const rail = '#afb5b7', stone = station === 'stubentor' ? '#77797a' : dom ? '#4a484d' : oper ? '#353638' : violet ? '#736b68' : station==='herrengasse' ? '#c8bca9' : '#ada99f';
  const floor = G - bottom;
  const length = end - last.length, a = (last.length + end) / 2;
  const ceiling = Math.min(2.72, bottom - .25);
  const cover = last === top ? .8 : 0;
  // The outdoor lighting grid ends at street level. Bake a local diffuse
  // term on the receiving surfaces instead. u is irradiance, v height
  // above the walking line. Neither is shared with the pavement overhead.
  const outside=():[number,number]=>[0,5];
  const stripStart=cover+.24, coveRadius=Math.min(last.width/2-.24,2.65);
  const lighting=(x:number,y:number,z:number):[number,number]=>{
    const [along,o]=last.local(x,z), d=along-last.length, h=y-floor;
    const walk=h+Math.min(0,d)*last.drop/last.length;
    if (h<-.16 || d>length+.015 || Math.abs(o)>last.width/2+.02 || along<0) return outside();
    if (s.t==='loos') {
      // Warm transom above the iron door and the lantern by the stairs.
      const door=1/(1+.74*((length-d)**2+o*o+(2.18-h)**2));
      return [.18+.83*door+.21/(1+.23*along*along),walk];
    }
    if (s.t!=='ubahn' || y>=G-.01 || (d>=cover && h>ceiling+.01)) return [0,walk];
    // Only the cross light at the mouth sees the lower treads. Behind
    // the lintel the long tubes, cove and display windows light the bay.
    const dy=ceiling-.1-h;
    const cross=1.8/(1+.27*dy*dy+.61*(d-stripStart)**2);
    if (d<0) return [cross*Math.max(0,1+d/last.length),walk];
    const into=Math.max(0,Math.min(1,(d+.12)/(cover+.2)));
    const line=(offset:number)=>1/(1+.32*((o-offset)**2+dy*dy));
    let room=0;
    if (oper) {
      const dr=Math.hypot(d-length/2,o)-coveRadius;
      room=1.85/(1+.33*(dr*dr+dy*dy));
      if (shops) {
        const gap=Math.max(0,Math.abs(d-length/2)-2.18);
        const lateral=last.width/2-.14-Math.abs(o);
        room+=.93/(1+gap*gap+.64*lateral*lateral+(h-1.26)**2);
      }
    } else if (dom) room=1.65*line(0);
    else {
      const offset=last.width/2-.22;
      room=.87*(line(offset)+line(-offset))+(violet?0:.49*line(0));
    }
    return [Math.min(1.75,cross+room*into),walk];
  };
  solid.coordinates=polished.coordinates=lighting;
  const point = (f: typeof top, a: number, o: number, h: number): P3 => {
    const [x, z] = f.point(a, o);
    return [x, G + h, z];
  };
  // Two lateral entrances in the Oper block. Line the covered vestibule
  // up to the cut in the street facade. The door side stays open.
  const bristol = Math.hypot(s.x-1.14,s.z-391.58)<.1;
  if (bristol || Math.hypot(s.x+20.59,s.z-455.5)<.1) {
    const door = bristol ? -2.6 : 2.05;
    const inside = bristol ? 3.07 : -1.62;
    const width = Math.abs(door-inside), mid = (door+inside)/2;
    const rear = bristol ? -3.41 : -3.54;
    const [x,z] = top.point(rear/2,mid);
    solid.box(width,.12,-rear,'#d1cbc1',x,G-.06,z,top.r);
    solid.box(width,.17,-rear,'#cdc6ba',x,G+3.17,z,top.r);
    const [bx,bz]=top.point(rear,mid);
    solid.box(width,3.17,.15,'#beb7ab',bx,G+1.59,bz,top.r);
    const [ix,iz]=top.point(rear/2,inside);
    solid.box(.14,3.17,-rear,'#99958f',ix,G+1.59,iz,top.r);
    for (const t of [.22,.75]) {
      const [lx,lz]=top.point(t*rear,mid);
      solid.box(width-.33,.1,.22,'#777871',lx,G+3.05,lz,top.r);
      lit.box(width-.41,.028,.16,'#fafaf8',lx,G+2.99,lz,top.r);
    }
    const [px,pz]=top.point(bristol ? -1.96 : -2.4,door);
    solid.box(.22,.38,bristol?2.9:2.15,'#393d40',px,G+2.91,pz,top.r);
    const [tx,tz]=top.point(bristol ? -1.96 : -2.4,door+Math.sign(door)*.123);
    letters.print('karlsplatz',1.98,.285,tx,G+2.91,tz,top.r+Math.sign(door)*Math.PI/2);
  }
  // Ribbed warning fields before the stair nosing, metal comb plates on
  // escalators. Minoritenplatz has tactile_paving=no on both flights.
  for (const {mid, moving, w, centre: [x,z], length} of warningFields(s,plan)) {
    if (moving) {
      steel.box(w,.029,length,'#828787',x,G-.0095,z,top.r);
      for (const edge of [0,top.length]) {
        const edgeY=G-(edge ? top.drop : 0), dir=edge ? 1 : -1;
        const [mx,mz]=top.point(edge+dir*.13,mid);
        solid.box(w-.05,.024,.26,'#95958f',mx,edgeY+.015,mz,top.r);
        for (let j=0;j<42;j++) {
          const [tx,tz]=top.point(edge+dir*.095,mid+(w-.055)*((j+.5)/42-.5));
          steel.box(.012,.012,.21,'#afb2ae',tx,edgeY+.032,tz,top.r);
        }
      }
    } else {
      // Two rows of inset fluted stone. The channels expose the darker
      // base, with only 3 mm of relief above the surrounding paving.
      const n=Math.ceil(w/.42), span=w/n;
      solid.box(w,.026,length,'#666461',x,G-.011,z,top.r);
      for (let j=0;j<n;j++) for (let k=0;k<12;k++) {
        const [u,v]=top.point(-.7+(k+.5)*.64/12,mid+(j+.5-n/2)*span);
        const tone=['#999794','#a29f99','#97958f','#a09c97'][(j*3+(k<6?0:1))%4];
        solid.box(span-.004,.004,.045,tone,u,G+.003,v,top.r);
      }
    }
  }
  // Stephansplatz and Graben, reference/streets/items/u-bahn-entrance/furn-1,2.
  // One stop box and guard at each divider, outside the moving belts.
  const brass='#ae8556';
  for (const o of stopDividers(s,lanes)) {
    const [u,v]=top.point(-.07,o);
    steel.cyl(.029,.034,1.9,'#766653',u,G+.95,v);
    solid.pad(.16,.54,.15,.022,'#af2231',u,G+1.72,v,top.r);
    const [tx,tz]=top.point(-.158,o);
    letters.print('escalatorStop',.117,.36,tx,G+1.78,tz,top.r+Math.PI);
    for (const [depth,r,c] of [[.15,.052,'#e4ba51'],[.174,.035,'#d22422']] as const) {
      const [x,z]=top.point(-depth,o);
      solid.add(new THREE.CylinderGeometry(r,r,.024,18).rotateX(Math.PI/2),c,x,G+1.527,z,0,top.r);
    }
    for (const d of [-.22,-1.04]) {
      const [x,z]=top.point(d,o);
      steel.cyl(.026,.03,.89,brass,x,G+.445,z);
      steel.cyl(.067,.075,.025,'#765b40',x,G+.013,z);
    }
    const P=(a:number,h:number)=>point(top,a,o,h);
    steel.tube([P(-1.04,.88),P(-1,.956),P(-.91,.98),P(-.34,.98),P(-.25,.96),P(-.22,.88)],.058,brass);
    steel.bar(P(-1.04,.46),P(-.22,.46),.032,brass);
  }
  for (const f of plan.flights) {
    const run = f.length / f.steps, rise = f.drop / f.steps;
    const bands = f === top ? lanes : [{ width: f.width - .24, moving: false, mid: 0 }];
    for (const { width, moving, mid } of bands) {
      for (let i = 0; i < f.steps; i++) {
        const [x, z] = f.point((i + .5) * run, mid);
        // Recess the fixed bed below the lowest point of the moving step.
        const y = G - f.start - (i + 1) * rise - (moving ? rise*.7 : 0);
        const light = Math.round((moving ? 110 : 131) - 49 * (i / f.steps));
        const col = moving ? `rgb(${light-7},${light},${light+3})` : `rgb(${light},${light-4},${light-10})`;
        if (moving) {
          solid.box(width, rise + .06, run + .004, col, x, y - rise / 2 - .03, z, f.r);
          continue;
        }
        const distance=f.length+.55-(i+.5)*run;
        const height=y-(floor+Math.min(2.72,bottom-.25)+.326);
        const spill=oper && height<0 ? .55*-height/Math.pow(1+distance*distance+height*height,1.5) : 0;
        tread(solid,polished,width,run,rise,x,y,z,f.r,col,f.steps-i,spill);
        const [nx, nz] = f.point((i + 1) * run - .022, mid);
        const [ux, uz] = f.point((i + 1) * run - .007, mid);
        solid.pad(width-.022,.032,.046,.009,i%3 ? '#85837e' : '#928f89',ux,y-.019,uz,f.r);
        solid.box(width - .04, .009, .024, i === 0 || i === f.steps - 1 ? '#d9ceaa' : '#504e49', nx, y, nz, f.r);
      }
      if (dom && !moving && f===top) {
        const [tx,tz]=f.point(-.036,mid);
        solid.box(width-.08,.006,.065,'#e5bd49',tx,G+.005,tz,f.r);
      }
      const side = width / 2 - .058;
      for (const sign of [-1, 1]) {
        const o = mid + sign * side;
        const p = (a: number, h: number) => point(f, a, o, h - f.start - a * f.drop / f.length);
        if (moving) {
          // Separate machinery cheeks leave the tread clear. Roll the
          // rubber belt down into the newel, ahead of the comb plate.
          const [x, z] = f.point(f.length / 2, o);
          const tilt = Math.atan2(f.drop, f.length);
          const casing = new THREE.BoxGeometry(.112, 1.02 * Math.cos(tilt), Math.hypot(f.drop, f.length)).rotateX(tilt).rotateY(f.r);
          steel.add(casing, '#b3babe', x, G - f.start - f.drop / 2 + .44, z);
          solid.bar(p(0, .965), p(f.length, .965), .084, '#26282b');
          const bow = [p(.18, .965), p(0, .965), point(f, -.32, o, .955-f.start), point(f, -.52, o, .83-f.start), point(f, -.58, o, .58-f.start), point(f, -.48, o, .36-f.start), point(f, -.22, o, .29-f.start), p(.1,.29)];
          solid.tube(bow, .082, '#242428', false, 14);
          const [bx, bz] = f.point(-.12, o);
          // Rolled nose follows the half-turn of the rubber belt.
          const profile=new THREE.Shape();
          profile.moveTo(.22,.928);
          profile.lineTo(-.16,.928);
          profile.absarc(-.16,.62,.308,Math.PI/2,3*Math.PI/2,false);
          profile.lineTo(-.07,.312);
          profile.lineTo(-.07,.035);
          profile.lineTo(.22,.035);
          profile.closePath();
          const nose=new THREE.ExtrudeGeometry(profile,{depth:.092,bevelThickness:.009,bevelSize:.009,bevelSegments:2,curveSegments:8});
          nose.translate(0,0,-.046).rotateY(-Math.PI/2);
          steel.add(nose,'#919899',bx,G-f.start,bz,0,f.r);
          const inner=o-sign*.058;
          const at=(d:number,h:number,inset=0)=>point(f,d,inner-sign*inset,h-f.start-d*f.drop/f.length);
          // Continuous backing and combed bristles at the moving skirt.
          steel.bar(at(.03,.105),at(f.length-.03,.105),.037,'#606566');
          solid.bar(at(.03,.086,.018),at(f.length-.03,.086,.018),.029,'#29282a');
          for (const d of [.26,.95,f.length-.48]) {
            lit.bar(at(d,.16,.005),at(d+.19,.16,.005),.018,'#c2e2ff');
          }
          // Recessed instruction field: hold the rail, stand with a child,
          // no prams. Draw symbols on both inward faces.
          const board=(d:number,h:number,w:number,height:number,offset:number,c:string)=>{
            const [x,z]=f.point(d,inner-sign*offset);
            solid.box(.004,height,w,c,x,G+h,z,f.r);
          };
          board(.28,.49,.358,.305,.003,'#aa2631');
          board(.28,.49,.34,.286,.006,'#233349');
          for (let k=0;k<3;k++) {
            const d=.175+k*.105;
            board(d,.556,.088,.102,.009,'#385274');
            const head=(a:number,y:number)=>{const [x,z]=f.point(a,inner-sign*.015);solid.sphere(.012,'#f1ebda',x,G+y,z)};
            head(d,.587);
            board(d,.544,.018,.053,.013,'#eeeadd');
            board(d+.018,.556,.042,.008,.013,'#eeeadd');
            if (k===1) { head(d-.025,.555); board(d-.025,.53,.012,.026,.013,'#eeeadd'); }
            const [x,z]=f.point(d,inner-sign*.013);
            solid.ring(.039,.009,'#ce3434',x,G+.427,z,f.r);
            solid.bar(point(f,d-.03,inner-sign*.016,.457),point(f,d+.03,inner-sign*.016,.397),.007,'#db4341');
            board(d,.427,.044,.017,.011,'#e3e1d6');
          }
          const [lx,lz]=f.point(-.593,o);
          steel.pad(.102,.29,.038,.014,'#48494a',lx,G+.547,lz,f.r);
          const descending=s.esc>1 && mid===lanes.find(l=>l.moving)?.mid;
          const [ix,iz]=f.point(-.606,o);
          lit.add(new THREE.CylinderGeometry(.036,.036,.016,14).rotateX(Math.PI/2),descending?'#63d89d':'#de524a',ix,G+.611,iz,0,f.r);
          const [tx,tz]=f.point(-.618,o);
          if (!descending) solid.box(.051,.012,.009,'#f2e5dc',tx,G+.611,tz,f.r);
          else for (const dir of [-1,1]) {
            solid.bar(point(f,-.618,o+dir*.019,.619),point(f,-.618,o,.6),.008,'#f2e5dc');
          }
          steel.box(.071,.064,.017,'#a4adb0',ix,G+.481,iz,f.r);
        } else {
          if (dom) {
            for (const h of [.69,.96]) {
              steel.bar(p(0,h),p(f.length,h),.055,brass);
              steel.tube([p(0,h),point(f,-.12,o,h),point(f,-.2,o,h-.085),point(f,-.18,o,h-.17),point(f,-.09,o,h-.2)],.053,brass);
            }
          } else steel.bar(p(0, .96), p(f.length, .96), .055, rail);
          for (let j = 0, n = Math.ceil(f.length / 1.7); j <= n; j++) {
            const a = f.length * j / n;
            steel.bar(p(a, -.18), p(a, .96), .044, dom?brass:rail);
          }
        }
      }
    }
  }
  // The intermediate landings occupy a full quadrant, with no wall
  // between the end of the flight and the start of the return.
  if (s.pit) {
    const lo = Math.min(...s.pit.map(p => p[1])), hi = s.turn?.[2] === 90 ? s.turn[1] : Math.max(...s.pit.map(p => p[1]));
    const reach = Math.max(...s.pit.map(p => p[0])) - top.length;
    const [x, z] = top.point(top.length + reach / 2, (lo + hi) / 2);
    solid.box(hi - lo, .18, reach, '#474647', x, G - top.drop - .09, z, top.r);
    const rows=Math.ceil(reach/.5), cols=Math.ceil((hi-lo)/.64);
    for (let i=0;i<rows;i++) for (let j=0;j<cols;j++) {
      const [u,v]=top.point(top.length+(i+.5)*reach/rows,lo+(j+.5)*(hi-lo)/cols);
      const edge=j===0 || j===cols-1 || i===rows-1;
      const tint=edge?'#68645e':['#858079','#817e79','#7e7975'][(i+2*j)%3];
      solid.box((hi-lo)/cols-.007,.012,reach/rows-.007,tint,u,G-top.drop-.001,v,top.r);
    }
  }
  if (s.name === 'Parkring') {
    const [wx,wz] = top.point(0,-1.75);
    solid.box(last.width,.55,.13,stone,wx,G-.275,wz,top.r);
  }
  const [headX, headZ] = top.point(-.04);
  solid.box(top.width, .6, .09, stone, headX, G - .3, headZ, top.r);
  // Close the sides of the flights down to the invert. Stop the cheek at
  // the landing, leaving the opening into the lower flight clear.
  for (const f of plan.flights) for (const side of [-1, 1]) {
    const [x, z] = f.point(f.length / 2, side * (f.width / 2 - .05));
    const cap = f === top ? .01 : -.1;
    solid.box(.115, bottom + .15 + cap, f.length, s.t==='loos'?'#534e49':stone, x, G + (cap - bottom - .15) / 2, z, f.r);
    if (s.t==='ubahn' && station==='karlsplatz' && !oper) {
      // Resselpark and Karlsplatz: recessed rectangular side lamps.
      for (let j=0;j<2;j++) {
        const d=(.41+.4*j)*f.length;
        const [ux,uz]=f.point(d,side*(f.width/2-.116));
        const y=G-f.start-d*f.drop/f.length+1.24;
        solid.box(.042,.27,.52,'#474846',ux,y,uz,f.r);
        lit.box(.057,.192,.448,'#fafaf8',ux,y,uz,f.r);
      }
    }
    if (s.t!=='loos') {
      const joints=Math.ceil(f.length/1.42), span=f.length/joints;
      const panels=graben ? ['#46464b','#525053','#505258'] : dom ? ['#434245','#484649','#403f42'] : ['#3d3b3b','#393737','#423f3c'];
      for (let j=0;j<joints;j++) {
        const [tx,tz]=f.point((j+.5)*span,side*(f.width/2-.12));
        const h=f.start+f.drop*(j+1)/joints+.1;
        const tint=dark ? panels[j%3] : new THREE.Color(stone).multiplyScalar([.95,1,.98][j%3]).getStyle();
        (dark?polished:solid).add(new THREE.BoxGeometry(.038,h,span-.012,1,Math.ceil(h/.72),2),
          tint,tx,G-h/2,tz,0,f.r);
      }
    }
  }
  if (s.pit) for (let i = 1; i < opening.length; i++) {
    const [x, z] = opening[i-1], [u, v] = opening[i];
    // At the end of the return the lintel goes above the continuing stairs.
    const h = i === 3 && s.name === 'Minoritenplatz' ? .2 : bottom + .14;
    solid.box(.12, h, Math.hypot(u-x, v-z), stone, (x+u)/2, G - h/2, (z+v)/2, Math.atan2(u-x,v-z));
  }
  const [x, z] = last.point(a);
  (oper ? polished : solid).add(new THREE.BoxGeometry(last.width,.2,length+.02,8,1,16),
    oper ? '#aba497' : dom ? '#626164' : '#726f68', x, floor - .1, z, 0,last.r);
  const [ex, ez] = last.point(end + .09);
  if (s.t==='passage') {
    // O – der Klub, dark return and flush double leaves under the lintel.
    // The model stops at the threshold before the bend to the cloakroom.
    for(const side of [-1,1]) {
      const [ux,uz]=last.point(a,side*(last.width/2-.121));
      polished.box(.042,ceiling,length,'#28272a',ux,floor+ceiling/2,uz,last.r);
      const [x,z]=last.point(end-.048,side*.441);
      solid.pad(.873,2.38,.078,.012,'#28272a',x,floor+1.19,z,last.r);
      for(const h of [.15,2.25]) steel.box(.855,.038,.115,'#786646',x,floor+h,z,last.r);
      const [hx,hz]=last.point(end-.16,side*.102);
      steel.cyl(.021,.021,.82,'#b99e71',hx,floor+1.19,hz);
      for(const h of [.84,1.54]) steel.box(.027,.027,.087,'#98805c',hx,floor+h,hz,last.r);
    }
    const [ux,uz]=last.point(end-.123);
    lit.box(1.72,.032,.09,'#f9cf8a',ux,floor+2.44,uz,last.r);
  }
  if (s.t==='loos') {
    // Graben: white glazed running bond, oxblood frieze, iron doors.
    // The east flight is the ladies' entrance even if streamed on its own.
    const ladies=s.x>-60, side=ladies?-1:1;
    const enamel=display.wares;
    for (let row=0;row<Math.floor(bottom/.105);row++) {
      const h=(row+.5)*.105;
      const start=Math.max(0,(bottom-h-.16)*top.length/top.drop);
      for (let j=Math.floor(start/.21);j*.21<end;j++) {
        const d=(j+.5-.5*(row%2))*.21;
        const left=Math.max(start,d-.105),right=Math.min(end,d+.105);
        if (right-left<.012) continue;
        const band=Math.floor(bottom/.105)-row;
        // The lower checker border follows the fall one course at a time.
        const stepBand=row-Math.floor((bottom-Math.min(d,top.length)*top.drop/top.length+1.04)/.105);
        const red=band===4 || (band===5 && j%2===0) || (band>6 && stepBand===0 && j%2===0);
        const shade=Math.round(206+19*Math.exp(-((d-end+1)**2)/2)+((j*7+row*3)%8));
        const tint=red?'#703236':row===0?'#564942':`rgb(${shade+5},${shade},${shade-9})`;
        for(const dir of [-1,1]) {
          const [u,v]=top.point((left+right)/2,dir*(top.width/2-.118));
          polished.box(.023,.100,right-left-.005,tint,u,floor+h,v,top.r);
        }
      }
    }
    for(const dir of [-1,1]) {
      const [u,v]=last.point(a,dir*(last.width/2-.099));
      solid.box(.018,ceiling,length,'#504b44',u,floor+ceiling/2,v,last.r);
    }
    // Return the courses around the lintel at the edge of the street.
    for (let row=Math.ceil(ceiling/.105);row<Math.floor(bottom/.105);row++) {
      const band=Math.floor(bottom/.105)-row;
      for (let j=-5;j<=5;j++) {
        const o=(j+.5*(row%2))*.21;
        const lo=Math.max(-last.width/2+.12,o-.105),hi=Math.min(last.width/2-.12,o+.105);
        if (hi-lo<.012) continue;
        const [u,v]=last.point(last.length+.698,(lo+hi)/2);
        const red=band===4 || (band===5 && j%2===0);
        polished.box(hi-lo-.005,.100,.025,red?'#703236':j%2?'#dedcd5':'#e4e1da',u,floor+(row+.5)*.105,v,last.r);
      }
    }
    const panel=(o:number,h:number,w:number,height:number,c:string,inset:number)=>{
      const [u,v]=last.point(end-inset,o*side);
      enamel.box(w,height,.024,c,u,floor+h,v,last.r);
    };
    panel(0,ceiling/2,last.width-.22,ceiling,'#56514e',.018);
    for (let row=0;row<Math.floor(ceiling/.105);row++) for(let j=-5;j<=5;j++) {
      const o=(j+.5*(row%2))*.21;
      const lo=Math.max(-last.width/2+.12,o-.105),hi=Math.min(last.width/2-.12,o+.105);
      if (hi-lo<.012 || (Math.abs(o)<.62 && row<23)) continue;
      const [u,v]=last.point(end-.037,(lo+hi)/2*side);
      polished.box(hi-lo-.005,.1,.024,j%2?'#e8e4da':'#dddcd4',u,floor+(row+.5)*.105,v,last.r);
    }
    panel(0,1.19,1.44,2.38,'#352a23',.056);
    panel(0,1.04,1.29,2.03,ladies?'#978674':'#46403e',.075);
    for (const o of [-.59,-.36,.36,.59]) {
      panel(o,1.04,.026,2.05,'#4c4138',.096);
      for (let i=0;i<9;i++) panel(o,.11+i*.229,.014,.014,'#aa947c',.112);
    }
    for (const h of [.13,.36,1.98]) panel(0,h,1.29,.037,'#493f38',.096);
    const brace=(o:number,h:number):P3=>{
      const [bx,bz]=last.point(end-.099,side*o);
      return [bx,floor+h,bz];
    };
    enamel.bar(brace(-.34,1.95),brace(.34,.39),.026,'#50443a');
    for (const o of [-1,1]) enamel.bar(brace(o*.57,.39),brace(o*.38,1.95),.021,'#51453b');
    // Two external hinge plates on the jamb, a horizontal latch and
    // the separate screw heads visible on the sheet-metal leaves.
    for(const h of [.48,1.71]) {
      panel(.607,h,.14,.181,ladies?'#746653':'#36302b',.119);
      panel(.645,h,.034,.214,'#736e65',.14);
      for(const dy of [-.061,.061]) panel(.571,h+dy,.016,.016,'#ada48f',.143);
    }
    if(ladies) {
      panel(.547,1.22,.165,.033,'#c29868',.124);
      panel(.613,1.22,.046,.096,'#967946',.147);
    } else {
      panel(-.424,1.08,.041,.196,'#6c6153',.121);
      panel(-.489,1.12,.155,.037,'#ac9c7f',.15);
    }
    panel(0,2.18,1.16,.335,'#ffecc3',.08);
    const [u,v]=last.point(end-.105);
    letters.print(ladies?'damenDoor':'herrenDoor',1.12,.31,u,floor+2.18,v,last.r+Math.PI);
    for (let j=-1;j<=1;j++) for (let k=0;k<2;k++) {
      const [fx,fz]=last.point(a+(k-.5)*length/2,j*.62);
      solid.box(.613,.009,length/2-.006,j===0?'#68645c':'#605d56',fx,floor,fz,last.r);
    }
    const [dx,dz]=last.point(a+.16,side*.48);
    solid.box(.29,.012,.29,'#383530',dx,floor+.003,dz,last.r);
    for (let i=-5;i<=5;i++) {
      const [ux,uz]=last.point(a+.16+i*.024,side*.48);
      steel.box(.266,.01,.009,'#89847c',ux,floor+.011,uz,last.r);
    }
  }
  // The Opernpassage rotunda has a circular cove, high-gloss brown
  // cylindrical columns and shops under a continuous light. Reconstruct
  // the first arc of it before the captured continuation beyond the doors.
  if (oper) {
    const radius=coveRadius;
    const [mx,mz]=last.point(a);
    solid.add(new THREE.CylinderGeometry(radius,radius,.17,40), '#b6b1a6',mx,floor+ceiling-.082,mz);
    lit.add(new THREE.RingGeometry(radius-.06,radius+.06,64).rotateX(Math.PI/2),'#fafaf8',mx,floor+ceiling-.123,mz);
    lit.add(new THREE.RingGeometry(radius-.24,radius-.17,64).rotateX(Math.PI/2),'#fafaf8',mx,floor+ceiling-.173,mz);
    for (const rr of [radius-.28,radius-.21,radius-.14]) {
      polished.add(new THREE.RingGeometry(rr-.019,rr+.019,64).rotateX(-Math.PI/2),'#80684c',mx,floor+.008,mz);
    }
    for (const sign of [-1,1]) {
      for (const d of [-2.22,2.22]) {
        const [px,pz]=last.point(a+d,sign*(last.width/2-.21));
        polished.add(new THREE.CylinderGeometry(.22,.22,ceiling-.08,28),'#784130',px,floor+ceiling/2,pz);
        for (const y of [.08,ceiling-.08]) steel.cyl(.225,.225,.135,'#d2ba89',px,floor+y,pz);
      }
      if (!shops) continue;
      // Cabinets recessed behind the wall plane. Sweet counter on the
      // Oper side, travel cases opposite, as in Jonasgrotte and the panorama.
      const at=(d:number,inset:number)=>last.point(a+d,sign*(last.width/2-inset));
      const block=(kit:Kit,d:number,y:number,inset:number,w:number,h:number,depth:number,c:string)=>{
        const [u,v]=at(d,inset);
        kit.box(depth,h,w,c,u,floor+y,v,last.r);
      };
      const cafe=sign>0;
      block(solid,0,1.23,-.52,4.5,2.48,.14,cafe?'#623522':'#46382e');
      for (const edge of [-2.235,2.235]) block(solid,edge,1.23,-.177,.091,2.48,.704,'#634832');
      block(solid,0,.245,-.135,4.45,.49,.62,'#554537');
      for (const d of [-2.18,0,2.18]) block(steel,d,1.28,.139,.046,2.53,.065,'#c6ac77');
      for (const d of [-1.1,1.1]) block(display.panes,d,1.26,.127,2.15,1.58,.014,'#e2d4b6');
      const [gx,gz]=at(0,0);
      operDisplay(display.group,cafe,display.wares,letters,gx,floor,gz,last.r-sign*Math.PI/2);
      block(solid,0,2.25,.105,4.39,.412,.134,cafe?'#71272d':'#eee5d0');
      const [sx,sz]=at(0,.186);
      letters.print(cafe?'operCafe':'operKangal',cafe?2.43:1.95,.325,sx,floor+2.25,sz,last.r-sign*Math.PI/2);
    }
  }
  if (chapel) {
    // Stephansplatz, cathedral exit. Behind the window the chapel drops
    // below the passage. The spiral, pier and pointed ribs stand apart
    // from the rough masonry so the view changes along the glass.
    const masonry=display.wares;
    const at=(d:number,h:number,recess:number):P3=>{
      const [x,z]=last.point(a+d,last.width/2+recess);
      return [x,floor+h,z];
    };
    const block=(kit:Kit,d:number,h:number,r:number,w:number,t:number,b:number,c:string)=>
      kit.box(b,t,w,c,...at(d,h,r),last.r);
    block(masonry,0,1.11,2.51,4.58,4.98,.14,'#64503e');
    block(masonry,0,-1.36,1.19,4.58,.12,2.68,'#49392b');
    block(masonry,0,3.49,1.19,4.58,.14,2.68,'#392c21');
    for(const dir of [-1,1]) {
      block(masonry,dir*2.24,1.09,1.18,.12,4.86,2.66,'#796045');
      block(masonry,dir*2.15,1.29,-.12,.19,2.58,.22,'#262629');
    }
    for(let row=0;row<23;row++) for(let j=0;j<14;j++) {
      const d=-2.25+(j+.5*(row%2))*.348, h=-1.23+row*.21;
      if(Math.abs(d)>2.17)continue;
      const light=1/(1+.74*(d+.88)**2+.39*(h-.41)**2);
      const v=Math.round(96+131*light+14*Math.sin(j*17+row*7));
      block(masonry,d,h,2.41+.011*Math.cos(row*5+j),.345,.206,.086,
        `rgb(${v},${Math.round(v*.86)},${Math.round(v*.66)})`);
    }
    for(const d of [-1.93,.22]) {
      for(let j=0;j<12;j++) {
        const shade=124+Math.round(22*Math.sin(j*4+d));
        block(masonry,d,-1.17+.215*j,1.56,.41,.212,.59,`rgb(${shade},${shade-20},${shade-43})`);
      }
      block(masonry,d,1.31,1.56,.48,.13,.67,'#ad8f65');
    }
    for(const dir of [-1,1]) for(const r of [1.42,2.16]) {
      const rib=(i:number)=>{
        const t=i/13;
        return at(-.855+dir*1.075*(1-t*t),1.36+1.28*t,r);
      };
      for(let i=0;i<13;i++) masonry.bar(rib(i),rib(i+1),.136,i%3?'#ac926e':'#bfa57b');
    }
    const stair=(i:number,r:number,h:number)=>at(1.26+r*Math.cos(i*.295),-1.22+i*.168+h,1.14+r*Math.sin(i*.295));
    masonry.cyl(.062,.068,4.8,'#242120',...at(1.26,1.07,1.14));
    for(let i=0;i<27;i++) {
      masonry.add(new THREE.BoxGeometry(.178,.044,.653),'#29241f',...stair(i,.345,0),0,last.r+i*.295);
      masonry.bar(stair(i,.636,0),stair(i,.636,.86),.021,'#2f2923');
      masonry.bar(stair(i,.636,.86),stair(i+1,.636,.86),.036,'#211e19');
    }
    block(masonry,0,.29,-.067,4.46,.58,.23,'#353337');
    block(masonry,0,2.43,-.067,4.46,.55,.23,'#29282a');
    block(display.panes,0,1.36,-.121,4.15,1.59,.018,'#bfcfd1');
    for(const h of [.58,2.14]) block(steel,0,h,-.154,4.21,.048,.078,'#777873');
    for(const d of [-2.06,.22,2.06]) block(steel,d,1.36,-.154,.038,1.58,.078,'#646866');
  }
  // Passage lining. Stone panels continue around the reveal, with a
  // recessed kick below. Stubentor has a light tiled dado under dark walls.
  if (s.t === 'ubahn') {
    const count = Math.round(length / 1.2);
    for (const sign of [-1,1]) {
      for (let i = 0; i < count; i++) {
        const [px,pz] = last.point(last.length + (i+.5)*length/count, sign * (last.width/2-.129));
        if ((shops || (chapel && sign===1)) && i>=2 && i<6) continue;
        const cladding = oper ? '#b6b3ad' : dom ? i%2 ? '#56555b':'#5d5c61' : passage;
        (dark ? polished : solid).box(.045, 2.22, length/count-.014,cladding,px,floor+1.27,pz,last.r);
        if (station === 'stubentor') {
          for (const j of [-1,1]) {
            const [tx,tz]=last.point(last.length+(i+.5+j*.25)*length/count,sign*(last.width/2-.145));
            solid.box(.058,.87,length/count/2-.012,'#e5e0d5',tx,floor+.56,tz,last.r);
            lit.box(.068,.09,length/count/2-.01,'#fafaf8',tx,floor+1.045,tz,last.r);
          }
        }
      }
      // Recessed enamel line band above the stone joints.
      if (station!=='stubentor' && !oper) {
        const colour = station==='stephansplatz' ? '#ad3632' : station==='herrengasse' ? '#d16f28' : station==='karlsplatz' ? '#27735c' : '#83547e';
        const [sx,sz]=last.point(a,sign*(last.width/2-.16));
        solid.box(.023,.108,length-.19,colour,sx,floor+2.24,sz,last.r);
      }
      if (s.name==='Parkring' && sign===1) {
        const [fx,fz]=last.point(a,last.width/2-.16);
        solid.box(.024,1.035,6.44,'#262626',fx,floor+1.82,fz,last.r);
      }
      const [px,pz] = last.point(a, sign * (last.width/2-.135));
      solid.box(.065, .14, length, '#464949', px, floor+.078, pz, last.r);
    }
    // Flush joints between the transverse courses of floor slabs.
    // Only the upper face of a flush joint can be seen, and there are thousands.
    const joint=(w: number,d: number,tx: number,tz: number)=>
      solid.add(new THREE.PlaneGeometry(w,d).rotateX(-Math.PI/2),'#635f59',tx,floor+.0025,tz,0,last.r,0);
    const course=length/(count*2);
    for(let row=0;row<count*2;row++) {
      // Half-bond 60 × 120 cm slabs, with the two cut ends against
      // the skirtings. The bronze rings sit above the flush grout.
      for(let o=(row%2?.6:0)-1.2*Math.floor(last.width/2.4);o<last.width/2-.155;o+=1.2){
        if(o<=-last.width/2+.155) continue;
        const [tx,tz]=last.point(last.length+(row+.5)*course,o);
        joint(.007,course-.008,tx,tz);
      }
    }
    for (let i = 1; i < count * 2; i++) {
      const [tx,tz] = last.point(last.length + i*length/(count*2));
      joint(last.width-.27,.007,tx,tz);
    }
    if (s.name !== 'Minoritenplatz') for (let i = -2; i <= 2; i++) {
      const [tx,tz] = last.point(a, i*.063);
      solid.box(.025,.012,length-.6,'#b8b7ad',tx,floor+.006,tz,last.r);
    }
    // Paired clear leaves at the transition to the captured distribution hall.
    // Slim aluminium frames and push bars leave a sight line to the validators.
    const span = last.width - .27;
    const n = Math.max(2,2*Math.round(span/2.3)), leaf = span/n;
    // Keep the complete sign below the suspended slats and central tube.
    const head = ceiling - (dom ? .14 : 0);
    const high = head - .4;
    for (let i=0;i<=n;i++) {
      const [px,pz] = last.point(end-.18, i*leaf-span/2);
      solid.box(.048,high,.073,'#858b8c',px,floor+high/2,pz,last.r);
      if (i===n) break;
      const [gx,gz] = last.point(end-.18,(i+.5)*leaf-span/2);
      display.panes.box(leaf-.046,high-.075,.013,'#e1e8e7',gx,floor+high/2,gz,last.r);
      solid.box(leaf,.085,.059,'#737c80',gx,floor+.043,gz,last.r);
      solid.box(leaf,.048,.069,'#aeb3b4',gx,floor+1,gz,last.r);
      const [hx,hz] = last.point(end-.24,(i+(i%2?.14:.86))*leaf-span/2);
      solid.cyl(.018,.018,.55,'#bcc0bd',hx,floor+1.04,hz);
      for (const h of [.79,1.29]) solid.box(.03,.03,.125,'#888e8e',hx,floor+h,hz,last.r);
    }
    if (span>2) {
      // Free standing Wiener Linien Entwerter. No turnstiles.
      const [vx,vz] = last.point(end-1.2,span/2-.2);
      solid.cyl(.044,.055,1.03,'#838b8f',vx,floor+.51,vz);
      solid.pad(.18,.36,.2,.016,'#155b9e',vx,floor+1.1,vz,last.r);
      const [tx,tz] = last.point(end-1.302,span/2-.2);
      solid.box(.128,.036,.012,'#22292b',tx,floor+1.19,tz,last.r);
      solid.box(.105,.028,.012,'#e3cb7b',tx,floor+1.14,tz,last.r);
    }
    const signWidth = Math.min(span-.12, 2.25);
    const [gx1,gz1] = last.point(end-.25);
    const [gx2,gz2] = last.point(end-.341);
    solid.box(span, .41, .155, '#323639', gx1, floor + head - .2, gz1, last.r);
    letters.print(station,signWidth,signWidth/6.94,gx2,floor+head-.2,gz2,last.r+Math.PI);
  }
  solid.box(last.width, ceiling + .15, .18, '#474947', ex, floor + ceiling / 2, ez, last.r);
  for (const side of [-1,1]) {
    const [wx, wz] = last.point(a, side * (last.width / 2 - .05));
    if (shops || (chapel && side===1)) {
      for(const d of [-.375,.375]) {
        const [bx,bz]=last.point(a+length*d,side*(last.width/2-.05));
        solid.box(.12,bottom+.1,length/4,'#978365',bx,G-bottom/2-.05,bz,last.r);
      }
      if(chapel) continue;
      const [bx,bz]=last.point(a,side*(last.width/2+.27));
      solid.box(.84,bottom-2.35,length/2,'#bca884',bx,floor+2.4+(bottom-2.35)/2,bz,last.r);
    } else solid.box(.12, bottom + .1, length, dom ? '#434347' : '#9a958c', wx, G - bottom / 2 - .05, wz, last.r);
  }
  if (last !== top) {
    // Where the street resumes, cover the remaining steps as far as the
    // lower passage. Leave at least 2.1 m over the first covered tread.
    const edge = plan.coveredFrom;
    const span = last.length - edge;
    const [rx, rz] = last.point(edge + span / 2);
    solid.box(last.width, .16, span, '#7c7b77', rx, G - .185, rz, last.r);
    const [lx, lz] = last.point(last.length + .075);
    if (bottom - ceiling > .25) solid.box(last.width, bottom - ceiling - .25, .15, '#717674', lx, G - (bottom - ceiling + .25) / 2, lz, last.r);
  }
  const [cx, cz] = last.point(a + cover/2);
  solid.add(new THREE.BoxGeometry(last.width,.15,length-cover,8,1,12),
    oper ? '#c1bbae' : dom || station==='herrengasse' ? '#35363d' : violet ? '#473f42' : '#797772', cx, floor + ceiling + .075, cz, 0,last.r);
  if (cover) {
    const [lx, lz] = last.point(last.length + cover);
    solid.box(last.width, bottom - ceiling, .18, '#7d817f', lx, G - (bottom - ceiling) / 2, lz, last.r);
  }
  if (dom) {
    // Slatted suspended ceiling and central interrupted tube on the Graben.
    for (let j=-12;j<=12;j++) {
      const [ux,uz]=last.point(a+cover/2,j*(last.width-.58)/24);
      solid.box(.042,.075,length-cover-.13,'#272930',ux,floor+ceiling-.04,uz,last.r);
    }
    for (let j=0;j<5;j++) {
      const [ux,uz]=last.point(last.length+cover+(j+.5)*(length-cover)/5);
      lit.box(.112,.046,(length-cover)/5-.07,'#fafaf8',ux,floor+ceiling-.102,uz,last.r);
    }
  } else if (!oper && !violet) lit.box(.14, .035, length - cover - .22, '#fafaf8', cx, floor + ceiling - .016, cz, last.r);
  if (s.t === 'ubahn') {
    // Across the lip above the flight. On the Oper side the fascia is
    // lettered OPERNPASSAGE (Jonasgrotte Abgang, Wikimedia Commons).
    const pos = last.length + cover;
    const [sx,sz] = last.point(pos);
    if (oper && bottom-ceiling>.62) {
      // Shallow bow below the glazed railing. Use the same centre for
      // opal glass, rolled surrounds and letters, so they stay flush.
      const span=last.width-.3, radius=4*span, half=Math.asin(span/(2*radius));
      const centre=last.point(pos+radius-.31);
      // Under a second flight the house plinth projects in front of
      // the lintel. Suspend the band one riser lower to keep both ends
      // readable from the head, still above the door frame.
      const inset = last === top ? 0 : last.drop / last.steps;
      const facing=last.r+Math.PI, y=floor+ceiling+.326-inset;
      const band=(kit:Kit,r:number,h:number,dy:number,color:string)=>{
        const g=new THREE.CylinderGeometry(r,r,h,36,1,true,facing-half,2*half);
        kit.add(g,color,centre[0],y+dy,centre[1]);
      };
      band(lit,radius,.49,0,'#fafaf8');
      for (const side of [-1,1]) band(steel,radius+.006,.06,side*.269,'#747168');
      const arc=Math.min(half*.9,2.07/radius);
      letters.wrap('opernpassage',radius+.023,.49,y,facing-arc,facing+arc,...centre);
      for (const side of [-1,1]) {
        const [u,v]=last.point(pos-.108,side*(span/2+.023));
        steel.box(.066,.61,.25,'#655f57',u,y,v,last.r);
      }
    } else {
      const width = Math.min(last.width - .3,2.54);
      const h = width / (dom ? 8.06 : 6.94);
      const y = floor + ceiling + h/2 + .06;
      solid.box(width+.107,h+.092,.23,'#333638',sx,y,sz,last.r);
      const [px,pz] = last.point(pos-.129);
      letters.print(dom?'domBox':oper?'opernpassage':station,width,h,px,y,pz,last.r+Math.PI);
      if (dom) {
        const row=y+h/2+.163;
        solid.box(width+.1,.242,.205,'#1e2229',sx,row,sz,last.r);
        // White direction arrows, lift, stairs and escalator symbols.
        const icon=(o:number,u:number,v:number):P3=>{
          const [x,z]=last.point(pos-.11,o+u);
          return [x,row+v,z];
        };
        for (const side of [-1,1]) {
          const o=side*1.145;
          solid.bar(icon(o,-.077,0),icon(o,.077,0),.019,'#f1eee2');
          for (const t of [-1,1]) solid.bar(icon(o,side*.073,0),icon(o,0,t*.071),.019,'#f1eee2');
          for (const u of [-.09,.09]) solid.bar(icon(side*.89,u,-.083),icon(side*.89,u,.083),.014,'#f1eee2');
          for (const v of [-.083,.083]) solid.bar(icon(side*.89,-.09,v),icon(side*.89,.09,v),.014,'#f1eee2');
          for (const u of [-.035,.035]) {
            solid.bar(icon(side*.89,u,-.054),icon(side*.89,u,.021),.023,'#f1eee2');
            solid.sphere(.018,'#f1eee2',...icon(side*.89,u,.044));
          }
        }
        for(let j=0;j<4;j++){
          const x=.055*j-.64,y=.038*j-.075;
          solid.bar(icon(x,0,y),icon(x,.055,y),.014,'#f1eee2');
          solid.bar(icon(x,.055,y),icon(x,.055,y+.038),.014,'#f1eee2');
        }
        solid.tube([icon(-.27,0,-.065),icon(-.21,0,-.065),icon(-.08,0,.065),icon(-.02,0,.065)],.03,'#f1eee2');
        solid.bar(icon(-.16,0,-.01),icon(-.16,0,.04),.023,'#f1eee2');
        solid.sphere(.019,'#f1eee2',...icon(-.16,0,.067));
      }
    }
    // One louvred light at the head of the inner bay.
    const [hx,hz] = last.point(last.length+stripStart);
    if (!oper && !dom) for (const o of [-1, 1]) {
      const [tx,tz] = last.point(a+cover/2,o*(last.width/2-.22));
      solid.box(.145, .06, length-cover-.3, '#575e60', tx, floor+ceiling-.03, tz, last.r);
      lit.box(.088, .014, length-cover-.35, '#fafaf8', tx, floor+ceiling-.065, tz, last.r);
    }
    solid.box(last.width-.22,.09,.22,'#626467',hx,floor+ceiling-.045,hz,last.r);
    lit.box(last.width-.28,.025,.157,'#fafaf8',hx,floor+ceiling-.097,hz,last.r);
  }
  solid.coordinates=polished.coordinates=outside;
  return plan;
}

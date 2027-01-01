import * as THREE from 'three';
import type { Kit, P3 } from './kit';
import { approach, type Entrance } from './stairwell';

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

/** Open stairwell, lower return and the first bay inside the passage. */
export function buildFlights(s: Entrance, roofs: [string, number, number[]][] | undefined, G: number, solid: Kit, lit: Kit, letters: Kit, glass: Kit) {
  const plan = approach(s, roofs);
  const { top, last, opening, end, bottom, lanes } = plan;
  const station = stationAt(s);
  const oper = station === 'karlsplatz' && s.z < 460 && s.t === 'ubahn';
  const rail = '#afb5b7', stone = station === 'stubentor' ? '#77797a' : station === 'stephansplatz' ? '#8c8980' : '#ada99f';
  const floor = G - bottom;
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
      lit.box(width-.41,.028,.16,'#fff5db',lx,G+2.99,lz,top.r);
    }
    const [px,pz]=top.point(bristol ? -1.96 : -2.4,door);
    solid.box(.22,.38,bristol?2.9:2.15,'#393d40',px,G+2.91,pz,top.r);
    const [tx,tz]=top.point(bristol ? -1.96 : -2.4,door+Math.sign(door)*.116);
    letters.print('karlsplatz',1.98,.285,tx,G+2.91,tz,top.r+Math.sign(door)*Math.PI/2);
  }
  // Ribbed warning fields before the stair nosing, metal comb plates on
  // escalators. Minoritenplatz has tactile_paving=no on both flights.
  if (s.t === 'ubahn' && s.name !== 'Minoritenplatz') for (const l of lanes) {
    const [x,z] = top.point(-.38, l.mid);
    const w = l.width - .17;
    solid.box(w, .03, .69, l.moving ? '#737978' : '#d4cfc1', x, G + .002, z, top.r);
    if (l.moving) {
      for (const edge of [0,top.length]) {
        const edgeY=G-(edge ? top.drop : 0), dir=edge ? 1 : -1;
        const [mx,mz]=top.point(edge+dir*.13,l.mid);
        solid.box(w-.05,.024,.26,'#95958f',mx,edgeY+.015,mz,top.r);
        for (let j=0;j<42;j++) {
          const [tx,tz]=top.point(edge+dir*.095,l.mid+(l.width-.225)*((j+.5)/42-.5));
          solid.box(.012,.012,.21,'#d6b858',tx,edgeY+.032,tz,top.r);
        }
      }
    } else for (let j = 0; j < 9; j++) {
      const [a,b] = top.point(-.67 + j*.072, l.mid);
      solid.box(w - .02, .009, .023, '#e2dece', a, G + .02, b, top.r);
    }
  }
  for (const f of plan.flights) {
    const run = f.length / f.steps, rise = f.drop / f.steps;
    const bands = f === top ? lanes : [{ width: f.width - .24, moving: false, mid: 0 }];
    for (const { width, moving, mid } of bands) {
      for (let i = 0; i < f.steps; i++) {
        const [x, z] = f.point((i + .5) * run, mid);
        // Recess the fixed bed below the lowest point of the moving step.
        const y = G - f.start - (i + 1) * rise - (moving ? rise*.7 : 0);
        const light = Math.round((moving ? 110 : 165) - 74 * (i / f.steps));
        const col = moving ? `rgb(${light-7},${light},${light+3})` : `rgb(${light},${light-4},${light-10})`;
        solid.box(width, rise + .06, run + .004, col, x, y - rise / 2 - .03, z, f.r);
        if (moving) continue;
        const [nx, nz] = f.point((i + 1) * run - .022, mid);
        const [ux, uz] = f.point((i + 1) * run - .007, mid);
        solid.pad(width-.022,.032,.046,.009,i%3 ? '#b4afa6' : '#b9b2a7',ux,y-.019,uz,f.r);
        solid.box(width - .04, .014, .047, i === 0 || i === f.steps - 1 ? '#ece2c8' : '#726e69', nx, y, nz, f.r);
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
          solid.add(casing, '#848d91', x, G - f.start - f.drop / 2 + .44, z);
          solid.bar(p(0, .965), p(f.length, .965), .084, '#26282b');
          const bow = [p(.18, .965), p(0, .965), point(f, -.32, o, .955-f.start), point(f, -.52, o, .83-f.start), point(f, -.58, o, .58-f.start), point(f, -.48, o, .36-f.start), point(f, -.22, o, .29-f.start), p(.1,.29)];
          solid.tube(bow, .082, '#242428', false, 14);
          const [bx, bz] = f.point(-.12, o);
          solid.pad(.111, .87, .74, .05, '#969da0', bx, G - f.start + .49, bz, f.r);
        } else {
          solid.bar(p(0, .96), p(f.length, .96), .055, rail);
          for (let j = 0, n = Math.ceil(f.length / 1.7); j <= n; j++) {
            const a = f.length * j / n;
            solid.bar(p(a, -.18), p(a, .96), .044, rail);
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
    solid.box(hi - lo, .18, reach, stone, x, G - top.drop - .09, z, top.r);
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
    solid.box(.115, bottom + .15 + cap, f.length, stone, x, G + (cap - bottom - .15) / 2, z, f.r);
  }
  if (s.pit) for (let i = 1; i < opening.length; i++) {
    const [x, z] = opening[i-1], [u, v] = opening[i];
    // At the end of the return the lintel goes above the continuing stairs.
    const h = i === 3 && s.name === 'Minoritenplatz' ? .2 : bottom + .14;
    solid.box(.12, h, Math.hypot(u-x, v-z), stone, (x+u)/2, G - h/2, (z+v)/2, Math.atan2(u-x,v-z));
  }
  const length = end - last.length, a = (last.length + end) / 2;
  const ceiling = Math.min(2.72, bottom - .25);
  const [x, z] = last.point(a);
  solid.box(last.width, .2, length + .02, '#726f68', x, floor - .1, z, last.r);
  const [ex, ez] = last.point(end + .09);
  // Passage lining. Stone panels continue around the reveal, with a
  // recessed kick below. Stubentor has a light tiled dado under dark walls.
  if (s.t === 'ubahn') {
    const count = Math.round(length / 1.2);
    for (const sign of [-1,1]) {
      for (let i = 0; i < count; i++) {
        const [px,pz] = last.point(last.length + (i+.5)*length/count, sign * (last.width/2-.129));
        solid.box(.045, 2.22, length/count-.014, station === 'stubentor' ? '#44494b' : i%3 ? '#a5a09a' : '#aaa69d', px, floor+1.27, pz, last.r);
        if (station === 'stubentor') {
          for (const j of [-1,1]) {
            const [tx,tz]=last.point(last.length+(i+.5+j*.25)*length/count,sign*(last.width/2-.145));
            solid.box(.058,.87,length/count/2-.012,'#e5e0d5',tx,floor+.56,tz,last.r);
            lit.box(.068,.09,length/count/2-.01,'#fff9e5',tx,floor+1.045,tz,last.r);
          }
        }
      }
      // Recessed enamel line band above the stone joints.
      if (station!=='stubentor') {
        const colour = station==='stephansplatz' ? '#ad3632' : station==='herrengasse' ? '#d16f28' : oper ? '#a39980' : station==='karlsplatz' ? '#27735c' : '#83547e';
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
    for (let i = 1; i < count * 2; i++) {
      const [tx,tz] = last.point(last.length + i*length/(count*2));
      solid.box(last.width-.27, .009, .012, '#535452', tx, floor, tz, last.r);
    }
    if (s.name !== 'Minoritenplatz') for (let i = -2; i <= 2; i++) {
      const [tx,tz] = last.point(a, i*.063);
      solid.box(.025,.012,length-.6,'#b8b7ad',tx,floor+.006,tz,last.r);
    }
    // Paired clear leaves at the transition to the captured distribution hall.
    // Slim aluminium frames and push bars leave a sight line to the validators.
    const span = last.width - .27;
    const n = Math.max(2,2*Math.round(span/2.3)), leaf = span/n;
    const high = ceiling - .4;
    for (let i=0;i<=n;i++) {
      const [px,pz] = last.point(end-.18, i*leaf-span/2);
      solid.box(.048,high,.073,'#858b8c',px,floor+high/2,pz,last.r);
      if (i===n) break;
      const [gx,gz] = last.point(end-.18,(i+.5)*leaf-span/2);
      glass.box(leaf-.046,high-.075,.013,'#e1e8e7',gx,floor+high/2,gz,last.r);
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
    const [gx2,gz2] = last.point(end-.331);
    solid.box(span, .41, .155, '#323639', gx1, floor + ceiling - .2, gz1, last.r);
    letters.print(station,signWidth,signWidth/6.94,gx2,floor+ceiling-.2,gz2,last.r+Math.PI);
  }
  solid.box(last.width, ceiling + .15, .18, '#474947', ex, floor + ceiling / 2, ez, last.r);
  for (const side of [-1,1]) {
    const [wx, wz] = last.point(a, side * (last.width / 2 - .05));
    solid.box(.12, bottom + .1, length, '#9a958c', wx, G - bottom / 2 - .05, wz, last.r);
  }
  const cover = last === top ? .8 : 0;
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
  solid.box(last.width, .15, length - cover, '#797772', cx, floor + ceiling + .075, cz, last.r);
  if (cover) {
    const [lx, lz] = last.point(last.length + cover);
    solid.box(last.width, bottom - ceiling, .18, '#7d817f', lx, G - (bottom - ceiling) / 2, lz, last.r);
  }
  lit.box(.14, .035, length - cover - .22, '#fff5de', cx, floor + ceiling - .016, cz, last.r);
  if (s.t === 'ubahn') {
    // Across the lip above the flight. On the Oper side the fascia is
    // lettered OPERNPASSAGE (Jonasgrotte Abgang, Wikimedia Commons).
    const sign = oper ? 'opernpassage' : station;
    const width = Math.min(last.width - .3, oper ? 3.4 : 2.54);
    const h = width / (oper ? 7.94 : 6.94);
    const pos = last.length + cover;
    const [sx,sz] = last.point(pos);
    const y = floor + ceiling + h/2 + .04;
    solid.box(width+.06,h+.055,.23,'#505655',sx,y,sz,last.r);
    const [px,pz] = last.point(pos-.119);
    letters.print(sign,width,h,px,y,pz,last.r+Math.PI);
    // One louvred light at the head of the inner bay.
    const [hx,hz] = last.point(pos+.24);
    for (const o of [-1, 1]) {
      const [tx,tz] = last.point(a+cover/2,o*(last.width/2-.22));
      solid.box(.145, .06, length-cover-.3, '#575e60', tx, floor+ceiling-.03, tz, last.r);
      lit.box(.088, .014, length-cover-.35, '#fff9ef', tx, floor+ceiling-.065, tz, last.r);
    }
    solid.box(last.width-.22,.09,.22,'#626467',hx,floor+ceiling-.045,hz,last.r);
    lit.box(last.width-.28,.025,.157,'#fff3d6',hx,floor+ceiling-.097,hz,last.r);
  }
  return plan;
}

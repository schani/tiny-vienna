import type { stationAt } from '../stairFlights';

// Capture-space metres. The offline mesh exporter and the pinhole shader
// share the column line and the closest silhouettes. Each person
// has a lateral position, distance behind the glass, yaw and stride.
function hall(sign:number, column:number, first:number, pitch:number, round:boolean,
    passengers:[number,number,number,number][]) {
  return {sign,column,first,pitch,round,passengers};
}
export const concourseLayout = {
  oper: hall(4.42,9.61,2.9,6.4,true,[[5.13,14.6,2.95,.17],[7.13,17.4,-2.76,-.22]]),
  karlsplatz: hall(7.72,4.19,10.3,9,false,[[7.4,12,2.87,.24]]),
  dom: hall(5.96,3.67,4.32,12,true,[[6.54,22.4,2.71,-.12],[5.63,17.7,-2.92,.22]]),
  u3: hall(5.85,3.09,39,6,false,[[8.615,11.242,1.79,.085],[3.61,10.52,-1.49,.18]]),
  u2: hall(6.09,6.64,9.5,6.8,true,[[3.39,9.63,2.48,.21],[5.23,14.5,-.18,-.23],[7.83,18.3,-1.68,.18],[9.11,12.3,-2.93,.22],[8.01,6.12,-2.87,-.16],[4.87,7.47,3.09,.19]]),
  museumsquartier: hall(5.07,3.32,8.6,6,true,[]),
  volkstheater: hall(5.37,3.38,39,6.2,true,[[5.77,17.5,3.06,.17]]),
  stubentor: hall(3.82,1.2,39,6,false,[[2.64,6.3,2.96,-.22]]),
  rathaus: hall(5.12,5.33,6.5,10.4,true,[[4.76,9.21,2.75,.18],[5.74,15.36,-2.94,-.15],[8.69,10.71,2.85,.174]]),
};
export type Concourse = keyof typeof concourseLayout;

// Half width, soffit height, heading from the plane, circular support radius.
export const section: Record<Concourse,[number,number,number,number]> = {
  oper:[5.88,2.95,.033,.465], museumsquartier:[4.49,3.42,-.119,.329], stubentor:[4.83,3.09,.16,0],
  karlsplatz:[5.46,2.86,-.076,0], dom:[3.25,3.22,.021,.536], u2:[6.71,3.51,.033,.411],
  u3:[4.23,3.75,.224,0], volkstheater:[5.37,4.93,0,.307], rathaus:[4.61,3.04,-.234,.599],
};

// Oper and Karlsplatz share one station but open onto different passages.
// No default family for a newly surveyed station.
export function hallAt(name:ReturnType<typeof stationAt>, z:number): Concourse {
  switch(name) {
    case 'karlsplatz': return z<460?'oper':'karlsplatz';
    case 'stephansplatz': return 'dom';
    case 'herrengasse': return 'u3';
    case 'schottentor': return 'u2';
    default: return name;
  }
}

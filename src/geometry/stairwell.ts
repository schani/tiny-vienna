/** Survey point is the head of the flight, not its centre. Same dimensions as scripts/ramps.py. */
export function stairwell(s: { x: number; z: number; r: number; len: number; w: number }, roofs?: Array<[string, number, number[]]>) {
  const u = Math.sin(s.r), v = Math.cos(s.r);
  const at = (a: number, o = 0): [number, number] => [s.x + u * a + v * o, s.z + v * a - u * o];
  const [x, z] = at(s.len / 2);
  const roofed = !!roofs?.some(([kind, , r]) => {
    if (kind !== 'glass') return false;
    let inside = false;
    for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2)
      if (r[i + 1] > z !== r[j + 1] > z && x < ((r[j] - r[i]) * (z - r[i + 1])) / (r[j + 1] - r[i + 1]) + r[i]) inside = !inside;
    return inside;
  });
  return { at, roofed, len: roofed ? 6.8 : s.len, w: roofed ? 5.2 : s.w };
}

export type Entrance = {
  t: string; x: number; z: number; r: number; len: number; w: number; esc: number; name: string;
  level?: number; lanes: string; steps: number;
  pit?: [number, number][];
  turn?: [along: number, across: number, degrees: number, length: number, count: number];
};

type Point = [number, number];
type Roof = [string, number, number[]];

/** Local +z runs down the stairs. Share all the surveyed widths, risers,
 * intermediate landings and below-street limits with the camera. */
export function approach(s: Entrance, roofs?: Roof[]) {
  const { at, roofed, len, w } = stairwell(s, roofs);
  const count = s.steps || Math.round(len / .38);
  const depth = count * (s.turn ? .174 : .16);
  const pit: Point[] = s.pit ?? [[0, -w / 2], [len + .8, -w / 2], [len + .8, w / 2], [0, w / 2]];
  const opening = pit.map(([a, o]) => at(a, o));
  const escalator = s.esc ? Math.min(1.8, (w - .24 - (s.lanes.includes('s') ? 1.9 : 0)) / s.esc) : 0;
  let offset = -w / 2 + .12;
  const lanes = [...s.lanes].map(k => {
    const width = k === 's' ? w - .24 - escalator * s.esc : s.lanes.includes('s') ? escalator : (w - .24) / s.esc;
    const mid = offset + width / 2;
    offset += width;
    return { mid, width, moving: k === 'e' };
  });
  const flight = (x: number, z: number, r: number, length: number, steps: number, width: number, start: number, drop: number) => {
    const u = Math.sin(r), v = Math.cos(r);
    const point = (a: number, o = 0): Point => [x + u * a + v * o, z + v * a - u * o];
    const local = (px: number, pz: number): Point => [(px - x) * u + (pz - z) * v, (px - x) * v - (pz - z) * u];
    return { point, local, r, length, steps, width, start, drop };
  };
  const top = flight(s.x, s.z, s.r, len, count, w, 0, depth);
  const flights = [top];
  if (s.turn) {
    const [a, o, angle, length, n] = s.turn;
    flights.push(flight(...at(a, o), s.r + angle * Math.PI / 180, length, n, w, depth, .17 * n));
  }
  const last = flights[flights.length - 1];
  const end = last.length + (s.t === 'ubahn' ? 9 : 1.4);
  const bottom = last.start + last.drop;
  // Survey cuts are inset under the stone coping (scripts/ramps.py).
  const coveredFrom = s.pit ? Math.max(...opening.map(p => last.local(...p)[0])) - .06 : last === top ? len + .78 : .78;
  return { at, opening, roofed, len, w, count, depth, lanes, flights, top, last, end, bottom, coveredFrom };
}

/** Centres of the red stop pillars and brass dividers at the two banks
 * pictured in reference/streets/items/u-bahn-entrance/furn-1,2. */
export function stopDividers(s: Entrance, lanes: ReturnType<typeof approach>['lanes']) {
  if (s.t!=='ubahn' || (s.name!=='Graben' && s.name!=='Stephansplatz')) return [];
  return lanes.slice(1).map(l=>l.mid-l.width/2);
}


/** Warning tiles and escalator combs are set into the paving. Use one
 * outline for the recess, the bed visible from afar and the fine relief. */
export function warningFields(s: Entrance, plan: ReturnType<typeof approach>) {
  if (s.t !== 'ubahn' || s.name === 'Minoritenplatz') return [];
  return plan.lanes.map(({ mid, width, moving }) => {
    const w = width - .17, length = moving ? .69 : .64;
    const centre = plan.top.point(-.38, mid);
    const outline = [[-1,-1], [1,-1], [1,1], [-1,1]].flatMap(([a,o]) =>
      plan.top.point(-.38 + a * (length / 2 - .001), mid + o * (w / 2 - .001)));
    return { mid, moving, w, length, centre, outline };
  });
}

import { AXIS } from '../heroes/domRoof';
import type { Tint, V2, V3 } from '../heroes/churchKit';
import { CELL, DEEPER, type InKit, pointed, STONE } from './insideKit';

/** Vaults: every ceiling is the upper of two pointed barrels that cross, and ribs in a net are laid on its underside. */

export type Net = 'star' | 'rhombs' | 'cross';
export interface Vault {
  /** walls or arches it stands on, x along the nave and d from the middle */
  x: V2;
  d: V2;
  /** height where it starts, of its crown, and of the arches toward the sides */
  foot: number;
  top: number;
  side: number;
  net: Net;
  /** what carries an arch across at the end toward the west, toward the east */
  arches?: [boolean, boolean];
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** the larger of two, rounded where they meet */
const over = (a: number, b: number, k = 0.3) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k * 0.25; };

export class Ceiling {
  readonly list: Array<Vault & { at: (x: number, d: number) => number }> = [];
  add(v: Vault): this {
    const [cx, cd] = [(v.x[0] + v.x[1]) / 2, (v.d[0] + v.d[1]) / 2];
    const f = pointed((v.d[1] - v.d[0]) / 2, v.top - v.foot), g = pointed((v.x[1] - v.x[0]) / 2, v.side - v.foot);
    this.list.push({ ...v, at: (x, d) => v.foot + over(f(d - cd), g(x - cx)) });
    return this;
  }
  /** height over a place on the floor, a little more than nothing knows where no vault is */
  at(x: number, d: number, other = 22): number {
    let best = Infinity, y = other;
    for (const v of this.list) {
      const out = Math.max(v.x[0] - x, x - v.x[1], v.d[0] - d, d - v.d[1], 0);
      if (out < best && out < 1.2) [best, y] = [out, v.at(Math.min(v.x[1], Math.max(v.x[0], x)), Math.min(v.d[1], Math.max(v.d[0], d)))];
    }
    return y;
  }
}

/** ways of the ribs in one quarter of a bay: 1 is the wall, 0 the middle */
const NETS: Record<Net, V2[][]> = {
  star: [
    [[1, 1], [0.66, 0.5], [0.3, 0]],
    [[1, 1], [0.46, 0.68], [0, 0.34]],
    [[0.66, 0.5], [1, 0]],
    [[0.46, 0.68], [0, 1]],
    [[0.66, 0.5], [0.34, 0.33], [0.46, 0.68]],
    [[0.34, 0.33], [0, 0]],
  ],
  rhombs: [
    [[1, 1], [0.52, 0.3], [0.4, 0]],
    [[1, 1], [0.32, 0.55], [0, 0.42]],
    [[0.4, 0], [0.2, 0.2], [0, 0.42]],
    [[0.52, 0.3], [1, 0]],
    [[0.32, 0.55], [0, 1]],
    [[0.2, 0.2], [0.52, 0.3]],
    [[0.2, 0.2], [0.32, 0.55]],
  ],
  cross: [[[1, 1], [0, 0]]],
};

// Optional observer for the ceiling audit. Both profiles are in the
// current frame. An empty call ends the piece so it cannot support itself.
type SurveyKit = InKit & { joint?: (kind?: 'rib' | 'rim', ends?: V3[][], shoulders?: V3[][]) => void };

/** moulded rib along points under a ceiling; `up` is the way out of the room */
export function rib(k: SurveyKit, p: V3[], up: V3[], w: number, h: number, t: Tint = STONE, sharedFoot = false) {
  const draw = (prof: V2[], step: number) => {
    const keep = p.map((_, i) => i).filter((i) => i % step === 0 || i === p.length - 1);
    const side = keep.map((i): V3 => {
      const [a, b] = [p[Math.max(0, i - 1)], p[Math.min(p.length - 1, i + 1)]];
      const u = up[i];
      const [x, y, z] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const c: V3 = [y * u[2] - z * u[1], z * u[0] - x * u[2], x * u[1] - y * u[0]];
      const l = Math.hypot(...c) || 1;
      return [c[0] / l, c[1] / l, c[2] / l];
    });
    const at = (i: number, j: number): V3 => {
      const [o, d] = prof[j], q = p[keep[i]], u = up[keep[i]], s = side[i];
      return [q[0] + s[0] * o * w - u[0] * d * h, q[1] + s[1] * o * w - u[1] * d * h, q[2] + s[2] * o * w - u[2] * d * h];
    };
    k.smooth(() => {
      const start = sharedFoot && step === 1 ? 1 : 0;
      if (k.joint) {
        const section = (i: number) => prof.map((_, j) => at(i, j));
        k.joint('rib', [section(start), section(keep.length - 1)], [section(start + 1), section(keep.length - 2)]);
      }
      for (let i = start; i + 1 < keep.length; i++) for (let j = 0; j + 1 < prof.length; j++) {
        const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1);
        // At the fork the centre of the roll is still common to both
        // ribs. The first rib owns the triangle from the seat to it.
        if (i === 1 && start === 1 && prof[j + 1][0] === 0) k.tri(t, a, b, c);
        else k.quad(t, a, b, c, at(i, j + 1));
      }
      k.joint?.();
    }, 50);
  };
  // hollow flanks, a rounded edge below
  k.either(
    () => draw([[-0.5, -0.1], [-0.5, 0.22], [-0.36, 0.3], [-0.24, 0.5], [-0.26, 0.66], [-0.2, 0.86], [0, 1], [0.2, 0.86], [0.26, 0.66], [0.24, 0.5], [0.36, 0.3], [0.5, 0.22], [0.5, -0.1]], 1),
    () => draw([[-0.5, -0.1], [-0.4, 0.3], [-0.2, 0.9], [0.2, 0.9], [0.4, 0.3], [0.5, -0.1]], k.which === 'far' ? 2 : 1),
  );
}

/** the cells of a vault, its net of ribs, and the arches at its ends */
export function vault(k: SurveyKit, v: ReturnType<() => Ceiling['list'][number]>, tint: Tint = CELL) {
  const [cx, cd, hx, hd] = [(v.x[0] + v.x[1]) / 2, (v.d[0] + v.d[1]) / 2, (v.x[1] - v.x[0]) / 2, (v.d[1] - v.d[0]) / 2];
  const y = (x: number, d: number) => v.at(x, d);
  // the shells are steep at the springing: rows closer together there
  const ease = (u: number) => Math.sin((u * Math.PI) / 2);
  // Learicorn, Stephansdom Zentralgewölbe / Seitengewölbe (Commons):
  // alternate bays have a six-ribbed rope ring. The intervening bays
  // have a crossing, the side aisles an open lozenge without a boss.
  // Wien.Stephansdom58.jpg shows the two extra ribs across the nave.
  const nave = v.net === 'star' && v.foot > 16;
  const tower = cd > 17;
  const ring = nave && ((cx > -18 && cx < -10) || (cx > 0 && cx < 10));
  const opening = ring || tower;
  const radius = tower ? 1.44 : .65;
  const crown = y(cx, cd);
  const cell = (i: number, j: number): V3 => {
    const x = cx + hx * ease(i / 19 - 1), d = cd + hd * ease(j / 19 - 1);
    return [x, y(x, d), AXIS + d];
  };
  if (!opening) k.net(tint, 38, 38, cell);
  else {
    // Leave a real opening in the plaster. Run the four strips down to
    // the same sampled edge as the uncut shell, then into the stone.
    const m = tower ? 6 : 3, lo = 19 - m, hi = 19 + m;
    k.net(tint, lo, 38, cell);
    k.net(tint, lo, 38, (i,j) => cell(i + hi, j));
    k.net(tint, 2*m, lo, (i,j) => cell(i + lo, j));
    k.net(tint, 2*m, lo, (i,j) => cell(i + lo, j + hi));
    for (const side of [-1,1]) for (const along of [false,true]) {
      k.net(tint, 2*m, 1, (i,j) => {
        const a = 19 + side * (along ? m-i : i-m), b = 19 + side*m;
        const p = along ? cell(a,b) : cell(b,a);
        if (!j) return p;
        const u = p[0]-cx, v = p[2]-AXIS-cd, r = radius/Math.hypot(u,v);
        const x = cx+r*u, d = cd+r*v;
        return [x, y(x,d), AXIS+d];
      });
    }
  }
  const up = (x: number, d: number): V3 => {
    const e = 0.06;
    const c = (a: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, a));
    const [gx, gd] = [(y(c(x + e, ...v.x), d) - y(c(x - e, ...v.x), d)) / (2 * e), (y(x, c(d + e, ...v.d)) - y(x, c(d - e, ...v.d))) / (2 * e)];
    const l = Math.hypot(gx, 1, gd);
    return [-gx / l, 1 / l, -gd / l];
  };
  const seats = new Set<string>();
  const lay = (way: V2[], w: number, h: number) => {
    const p: V3[] = [], n: V3[] = [];
    for (let i = 0; i + 1 < way.length; i++) {
      const [a, b] = [way[i], way[i + 1]];
      const m = Math.max(4, Math.round(Math.hypot((b[0] - a[0]) * hx, (b[1] - a[1]) * hd) / 0.42));
      for (let q = i ? 1 : 0; q <= m; q++) {
        const [x, d] = [cx + hx * 0.985 * lerp(a[0], b[0], q / m), cd + hd * 0.985 * lerp(a[1], b[1], q / m)];
        p.push([x, y(x, d) + 0.02, AXIS + d]);
        n.push(up(x, d));
      }
    }
    // Terminate the diagonal at the stone, in metres. A percentage of
    // a bay leaves the wider vaults disconnected from their rings.
    if (opening && way.at(-1)!.every(a=>a===0)) {
      while (p.length > 1 && Math.hypot(p.at(-1)![0]-cx,p.at(-1)![2]-AXIS-cd)<radius+.16) {
        p.pop(); n.pop();
      }
      const last = p.at(-1)!;
      const u = last[0]-cx, d = last[2]-AXIS-cd;
      const r = (radius+.035)/Math.hypot(u,d), x1 = cx+r*u, d1 = cd+r*d;
      p.push([x1,y(x1,d1),AXIS+d1]);
      n.push([0,1,0]);
    }
    // The inset net stops above the impost, leaving the open cut of
    // each diagonal visible. Carry its moulding down into the support.
    const [sx, sd] = way[0];
    let shared = false;
    // Only the arcade springs from a free pier. At the outside walls
    // and tower portals the rib already dies into the masonry.
    if (Math.abs(sx) === 1 && Math.abs(sd) === 1 && Math.abs(cd + hd * sd) < 8) {
      const x = cx + hx * sx, d = cd + hd * sd;
      const reach = 0.49;
      // Two diagonals leave each corner of a star or rhomb net.
      // They share the bottom segment up to the fork. Draw it once.
      const seat = way[0].join(',');
      shared = seats.has(seat);
      seats.add(seat);
      p.unshift([x, v.foot - 0.42, AXIS + d + sd * reach], [x, v.foot + 0.24, AXIS + d]);
      n.unshift([0, 0, sd], [sx * 0.6, 0, sd * 0.8]);
    }
    if (Math.abs(sx)===1 && Math.abs(sd)===1 && Math.abs(cd+hd*sd)>=8) {
      p.unshift([cx + hx * sx, y(cx + hx * sx, cd + hd * sd), AXIS + cd + hd * sd]);
      n.unshift([sx*.6,0,sd*.8]);
    }
    // The eastern side choirs end in a splayed wall (shell.ts). Stop
    // the diagonal where it enters that wall, not in the blind corner
    // of the rectangular shell almost two metres behind it.
    if (v.net === 'cross' && v.x[1] === 63.4 && sx === 1 && Math.abs(cd + hd * sd) > 16) {
      const outside = ([x, , z]: V3) => (x - 59.6) / 3.8 + (Math.abs(z - AXIS) - 16.7) / 2.8;
      while (p.length > 2 && outside(p[1]) > 0) { p.shift(); n.shift(); }
      const a = outside(p[0]), b = outside(p[1]);
      const t = a / (a - b);
      const x = lerp(p[0][0], p[1][0], t), d = lerp(p[0][2], p[1][2], t) - AXIS;
      p[0] = [x, y(x, d), AXIS + d];
      n[0] = up(x, d);
    }
    rib(k, p, n, w, h, STONE, shared);
  };
  // The south tower has two interlocking squares around its octagon.
  // Lay the eight vertices out in metres so the long bay does not stretch them.
  const dx = 2.55 / (.985 * hx), dz = 2.55 / (.985 * hd);
  const corner: V2 = [dx * Math.SQRT1_2, dz * Math.SQRT1_2];
  const towerNet: V2[][] = [
    [[1, 1], corner, [0, corner[1]]],
    [[1, 1], [dx, 0], [0, dz]],
    [[1, 1], [0, dz]],
    [corner, [corner[0], 0]],
    [corner, [0, 0]],
    [[dx, 0], [0, 0]],
    [[0, dz], [0, 0]],
  ];
  for (const way of tower ? towerNet : NETS[v.net]) for (const s of [-1, 1]) for (const t of [-1, 1]) {
    if (way.every(([a]) => a === 0) && s > 0) continue;
    if (way.every(([, b]) => b === 0) && t > 0) continue;
    lay(way.map(([a, b]): V2 => [a * s, b * t]), v.net === 'cross' ? 0.3 : 0.23, v.net === 'cross' ? 0.32 : 0.26);
  }
  if (ring) for (const side of [-1,1]) lay([[0,side*.34],[0,0]],.23,.26);
  // Choir bosses sit directly over the crossing of four diagonal ribs.
  // The round nave opening has a recessed reveal. In the south tower
  // the octagonal hatch is closed (Wien Dom St. Stephan Gewölbe des
  // Stephansturms, Commons), with two diagonal braces under the lid.
  k.at(cx, crown, AXIS + cd, 0, () => {
    const boss = (t: Tint, profile: V2[], count: number, turn = 0) => {
      const n = turn ? count : k.round(Math.max(...profile.map(([r]) => r)), count);
      k.joint?.('rim', Array.from({ length: n }, (_, i) => {
        const a = turn + i * 2 * Math.PI / n;
        return profile.slice(-2).map(([r, y]): V3 => [r * Math.sin(a), y, r * Math.cos(a)]);
      }));
      k.lathe(t, profile, 0, 0, count, [1, 1], turn);
      k.joint?.();
    };
    if (opening) {
      const r = radius, seg = tower ? 8 : 40, turn = tower ? Math.PI/8 : 0;
      const bottom = y(cx,cd+r+.16) - crown - .32;
      boss(STONE, [[r-.15,.28],[r-.15,bottom+.09],[r-.09,bottom+.02],
        [r-.04,bottom+.02],[r,bottom],[r+.1,bottom],[r+.16,bottom+.11],[r+.16,.04]], seg, turn);
      const lid: Tint = tower ? 'wood:#36404a' : '#17130f';
      k.lathe(lid, [[0,.24],[r-.12,.24],[r-.12,.29]],0,0,seg,[1,1],turn);
      if (tower) for (const s of [-1,1])
        k.at(0,0,0,s*Math.PI/4,()=>k.box('wood:#4c5356',-1.2,1.2,s > 0 ? .14 : .128,.25,-.045,.045));
    } else if (v.net === 'cross' || (v.net === 'star' && !nave)) {
      const r = .3;
      boss(DEEPER, [[0,-.4],[r*.5,-.36],[r*.62,-.28],[r,-.24],[r*1.05,.06]], 14);
      k.fine(() => k.ring(6, r*.62, () => k.at(0,-.33,0,0,()=>k.ball(STONE,[0,0,0],[.09,.05,.09],6))));
    }
  });
  const [west, east] = v.arches ?? [true, true];
  for (const [on, x] of [[west, v.x[0]], [east, v.x[1]]] as const) {
    if (!on) continue;
    const f = pointed(hd, v.top - v.foot);
    const N = 40;
    const p: V3[] = [], n: V3[] = [];
    for (let i = 0; i <= N; i++) {
      const d = hd * ease((2 * i) / N - 1) * 0.999;
      const e = 0.02, g = (f(Math.min(hd, d + e)) - f(Math.max(-hd, d - e))) / (2 * e);
      const l = Math.hypot(1, g);
      p.push([x, v.foot + f(d) + 0.03, AXIS + cd + d]);
      n.push([0, 1 / l, -g / l]);
    }
    // Bury the ends of the transverse rib too. Its half-metre roll
    // projects farther into the room than the diagonal ribs.
    for (const side of [-1, 1]) {
      const d = cd + side * hd;
      const base: V3 = [x, v.foot - 0.54, AXIS + d + side * 0.72];
      const normal: V3 = [0, 0, side];
      if (side < 0) { p.unshift(base); n.unshift(normal); }
      else { p.push(base); n.push(normal); }
    }
    rib(k, p, n, 0.72, 0.5);
  }
}

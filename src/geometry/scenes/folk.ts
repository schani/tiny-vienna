import * as THREE from 'three';
import { fronts, outlying } from '../kioskSites';
import type { StreetscapeData } from '../streetscape';
import type { CityData } from '../../types';
import { baseOf, groundHeight } from '../terrain';
import { BodyMesh, WEAR, wears } from '../life/bodyMesh';
import { bodyShapes, type BodyKind } from '../life/figures';
import { pick, rng } from '../life/kit';
import { hex, outfit, UMBRELLAS, type Role } from '../life/wardrobe';
import { hands, Walker, type GestureName } from '../life/walker';
import type { SceneState } from './index';

/** Small groups with something to do; every place is clear of furniture, tracks and carriageways. */

/** paving over the level street that groundHeight() lifts, and lawn */
const PAVING = 0.32;
const LAWN = 0.1;

const CAPACITY: Record<BodyKind, number> = { man: 60, woman: 60, child: 4, costume: 44, lady: 40 };

type Act = 'stand' | 'eat' | 'photo' | 'talk' | 'walk';
interface Person {
  w: Walker;
  act: Act;
  facing: number;
  phase: number;
}
/** a couple on its way from the kerb to the doors */
interface Guest {
  who: Array<{ w: Walker; side: number; umbrella: boolean }>;
  from: [number, number];
  to: [number, number];
  /** metres walked, seconds until the next arrival */
  gone: number;
  wait: number;
}

interface Look {
  /** height of the steps or the lawn over the street */
  y?: number;
  scale?: number;
  umbrella?: string | null;
  role?: Role;
  vendor?: boolean;
  top?: string;
  bottom?: string;
  accent?: string;
  /** more to wear or hold */
  with?: number[];
  gesture?: GestureName;
  /** seat height */
  seat?: number;
  legs?: number;
  kneesOut?: number;
}

const GUESTS = ['#b58f94', '#7f97a6', '#a89a72', '#86987c', '#96849e', '#b89a80'];

const toward = (x: number, z: number, tx: number, tz: number) => Math.atan2(tx - x, tz - z);

export interface Spot {
  x: number;
  z: number;
  r: number;
}
/** the ground these groups need for themselves; the street crowd should walk round it */
export const SCENE_SPOTS: Record<'stand' | 'wedding' | 'opera' | 'cathedral', Spot[]> = {
  stand: [{ x: -107.6, z: 222.6, r: 3.2 }, { x: -103.6, z: 220.4, r: 3 }, { x: -111.9, z: 228.7, r: 1.4 }, { x: -115.6, z: 220.6, r: 1.4 }],
  wedding: [{ x: -21.8, z: -353.4, r: 2.8 }, { x: -24.8, z: -354.5, r: 0.8 }],
  opera: [{ x: -92.1, z: 375.9, r: 1.2 }, { x: -85.4, z: 379.7, r: 1.2 }, { x: -80, z: 379.5, r: 1.2 }, { x: -98.5, z: 374.9, r: 1.2 }],
  cathedral: [{ x: 182.8, z: -297.4, r: 1.2 }],
};

export interface Folk {
  stalls: Spot[];
  group: THREE.Group;
  /** people on stage */
  count: () => number;
  set: (s: SceneState) => void;
  update: (dt: number) => void;
}

export function buildFolk(data: CityData, kiosks: StreetscapeData['kiosks'] = []): Folk {
  const group = new THREE.Group();
  group.name = 'folk';
  const shapes = bodyShapes();
  const cast = Object.fromEntries(
    (Object.keys(CAPACITY) as BodyKind[]).map((k) => {
      const m = new BodyMesh(shapes[k], CAPACITY[k], `folk-${k}`, undefined, k);
      group.add(m.mesh);
      return [k, m];
    })
  ) as Record<BodyKind, BodyMesh>;

  let people: Person[] = [];
  let guests: Guest[] = [];
  let state: SceneState = { night: 0, hour: 15, season: 'spring', weather: 'clear', wind: 0.4 };
  let R = rng(1);

  const place = (kind: BodyKind, x: number, z: number, yaw: number, act: Act, look: Look = {}): Walker | null => {
    const mesh = cast[kind];
    const i = mesh.alloc();
    if (i < 0) return null;
    const w = new Walker(mesh, i, kind, look.scale ?? 0.945 + R() * 0.1, R);
    const l = outfit(R, kind, look.role ?? 'street', state.season);
    if (look.top) l.top = l.coat = hex(look.top);
    if (look.bottom) l.bottom = hex(look.bottom);
    if (look.accent) l.accent = hex(look.accent);
    if (look.vendor) l.mask = (l.mask & ~wears(WEAR.COAT, WEAR.SCARF, WEAR.BEANIE, WEAR.JACKET)) >>> 0;
    if (look.with) l.mask = (l.mask | wears(...look.with)) >>> 0;
    if (act === 'eat' || look.gesture === 'eat' || look.vendor) l.mask = (l.mask & ~wears(WEAR.CARRIER, WEAR.PHONE, WEAR.UMBRELLA, WEAR.BACKPACK, WEAR.CROSSBODY)) >>> 0;
    if (look.seat) l.mask = (l.mask & ~wears(WEAR.SKIRT, WEAR.COAT, WEAR.BACKPACK, WEAR.CROSSBODY, WEAR.CARRIER)) >>> 0;
    const wet = state.weather === 'rain' || (state.weather === 'snow' && R() < 0.3);
    if (wet && look.umbrella !== null) {
      l.mask = ((l.mask & ~wears(WEAR.CARRIER)) | wears(WEAR.UMBRELLA)) >>> 0;
      l.accent = hex(look.umbrella ?? pick(R, UMBRELLAS));
    }
    else if (act === 'photo') l.mask = ((l.mask & ~wears(WEAR.CARRIER)) | wears(WEAR.PHONE)) >>> 0;
    mesh.dress(i, l);
    Object.assign(w, { x, z, yaw, y: look.y ?? null, seat: look.seat ?? 0, legsOut: look.legs ?? 0.42 });
    if (look.kneesOut) w.feet.out = look.kneesOut;
    const held = hands(l.mask);
    w.gesture = look.gesture ?? (act === 'photo' && held === 'phone' ? 'photo' : held !== 'free' ? held : act === 'eat' ? 'eat' : act === 'talk' ? 'talk' : pick(R, ['free', 'pockets', 'folded', 'free'] as GestureName[]));
    if (act !== 'walk') people.push({ w, act: held === 'umbrella' ? 'stand' : act, facing: yaw, phase: R() * 20 });
    return w;
  };
  const anyone = (): BodyKind => (R() < 0.5 ? 'man' : 'woman');

  /** people around a point, facing each other */
  const circle = (x: number, z: number, r: number, n: number, act: Act, turn: number, who?: (k: number) => [BodyKind, Look]) => {
    for (let k = 0; k < n; k++) {
      const a = turn + (k / n) * Math.PI * 2;
      const [px, pz] = [x + Math.sin(a) * r, z + Math.cos(a) * r];
      const [kind, look] = who?.(k) ?? [anyone(), {}];
      place(kind, px, pz, toward(px, pz, x, z), act, look);
    }
  };

  // ---------------------------------------------------------------------------------------------------------------------
  /** Sausage stand behind the opera, open from eight in the morning until four at night. */
  const sausageStand = (size: number) => {
    const wait = Math.round(3 + size * 9);
    // In the kiosk and across the sill, in the same axes as the steelwork.
    const at = (x: number, z: number): [number, number] => [-112.2975 + .9742*x + .2257*z, 224.1275 - .2257*x + .9742*z];
    place('man', ...at(1.16, .32), 1.71, 'talk', { vendor: true, top: '#991e21', bottom: '#292321', with: [WEAR.CAP], accent: '#381f1a', umbrella: null });
    place('woman', ...at(-.47, .94), .34, 'stand', { vendor: true, top: '#991e21', bottom: '#252225', umbrella: null, gesture: 'talk' });
    const guests = [[3.06,.01,-1.32],[3.29,-.86,-.96],[3.98,-.61,-1.04],[1.04,2.5,3.2],[.22,-2.58,.46]];
    for (const [k,[x,z,yaw]] of guests.slice(0, Math.round(2 + size * 3)).entries()) {
      place(anyone(), ...at(x,z), yaw + .08*(R()-.5), k===0?'talk':k===1?'stand':'eat', { umbrella: null });
    }
    const line: Array<[number, number]> = [[-107.7, 223], [-106.95, 222.75], [-106.2, 222.45], [-105.5, 222.05], [-104.85, 221.55], [-104.3, 220.95], [-103.85, 220.25], [-103.45, 219.5], [-103, 218.75], [-102.4, 218.2], [-101.7, 217.85], [-100.95, 217.7]];
    for (let k = 0; k < Math.min(wait, line.length); k++) {
      const [x, z] = line[k];
      const [px, pz] = k ? line[k - 1] : [-109.5, 223.5];
      place(anyone(), x + (R() - 0.5) * 0.24, z + (R() - 0.5) * 0.3, toward(x, z, px, pz) + (R() - 0.5) * 1.1, 'stand');
    }
    const tables: Array<[number, number, number, number]> = [[-115.6, 220.6, 0.72, 4], [-111.9, 228.7, 0.72, 4]];
    tables.slice(0, Math.round(1 + size * 4)).forEach(([x, z, r, n], k) => circle(x, z, r, size > 0.5 ? n : 2, 'eat', k * 1.3 + 0.4));
  };

  // The service edge, in the same ring order as shops.json. From a narrow
  // booth the attendant works in the centre, elsewhere a step behind the grill.
  const edge: Record<string, number> = {
    w351265513: 1, w462196757: 2, w537251665: 8, w1140381276: 3, w1140381277: 3,
    w1140381278: 4, w1140381279: 0, w1184653263: 5, w1184653264: 0, w1201803761: 2,
    w1201803762: 2, w1414449504: 1, w1429933399: 3,
  };
  const staff = data.buildings.flatMap(({ id, outer }) => {
    const i = edge[id];
    if (i === undefined) return [];
    const a = outer[i], b = outer[(i+1)%outer.length];
    const x = outer.reduce((t,p)=>t+p[0],0)/outer.length, z = outer.reduce((t,p)=>t+p[1],0)/outer.length;
    const u = (a[0]+b[0])/2-x, v = (a[1]+b[1])/2-z;
    const f = Math.max(0,1-1.14/Math.hypot(u,v));
    return [{ id,x:x+u*f,z:z+v*f,yaw:Math.atan2(u,v) }];
  });
  for (const [x,z,yaw,r] of kiosks) {
    if (!outlying[x]) continue;
    const d = Math.max(0,r*.43-.91);
    staff.push({id:outlying[x][0],x:x+d*Math.sin(yaw),z:z+d*Math.cos(yaw),yaw});
  }
  const sellers = () => {
    for (const {id,x,z,yaw} of staff) {
      const [kind,apron] = fronts[id];
      if (state.hour >= 20 && ['flowers','gift','press','waffles'].includes(kind)) continue;
      // The rubber mat is level with the plinth, 16 cm above the slab.
      // Its support follows the building foundation, not the sloping road.
      const y = id in edge ? .36 + baseOf(id) - groundHeight(x, z) : null;
      place(anyone(),x,z,yaw+.34*(R()-.5),'talk',{vendor:true, y: y ?? undefined, umbrella:null,
        top:'#'+apron, bottom:'#272525', accent:'#e7d6b4', with:R()<.4?[WEAR.CAP]:[]});
    }
  };

  /** Wedding party on the steps of St Peter's. */
  const wedding = () => {
    // forward: away from the portal
    const [fx, fz] = [-0.756, 0.655];
    const at = (side: number, out: number): [number, number] => [-20.18 + fx * out + fz * side, -354.73 + fz * out - fx * side];
    const front = Math.atan2(fx, fz);
    const [top, middle, foot] = [0.85, 0.68, 0.27];
    const rows: Array<[number, number, number, 'gown' | 'suit' | 'skirt']> = [
      [-2.2, 1, top, 'gown'], [-1.45, 0.98, top, 'suit'], [-0.6, 1, top, 'suit'], [0.15, 0.98, top, 'skirt'], [0.95, 1, top, 'suit'], [1.75, 0.98, top, 'gown'],
      [-1.95, 1.48, middle, 'suit'], [-1.1, 1.48, middle, 'gown'], [1.2, 1.48, middle, 'suit'], [2.15, 1.48, middle, 'skirt'],
      [1.35, 2.75, foot, 'gown'], [2.1, 2.7, foot, 'suit'],
    ];
    for (const [side, out, y, kind] of rows) {
      const [x, z] = at(side, out);
      const c = pick(R, GUESTS);
      const facing = front - 0.25 - side * 0.05;
      if (kind === 'suit') place('costume', x, z, facing, 'stand', { y, role: 'suit', accent: c });
      else if (kind === 'gown') place('lady', x, z, facing, 'stand', { y, role: 'gown', top: c, bottom: c });
      else place('woman', x, z, facing, 'stand', { y, top: c, bottom: c, with: [WEAR.SKIRT, WEAR.BARE_SHINS] });
    }
    const pair = front - 0.55;
    place('lady', ...at(-0.42, 2.8), pair, 'stand', { y: foot, role: 'bride', scale: 0.99, umbrella: null });
    place('costume', ...at(0.36, 2.72), pair, 'stand', { y: foot, role: 'groom', scale: 1.02, umbrella: '#e9e6e0' });
    // flower girl, photographer
    place('child', ...at(-1.45, 2.65), pair, 'stand', { y: foot, top: '#e8e2d8', bottom: '#d9b7b9', with: [WEAR.SKIRT, WEAR.BARE_SHINS], scale: 0.86, umbrella: null });
    const [px, pz] = at(-2.9, 3.65);
    place('man', px, pz, toward(px, pz, ...at(0, 2.7)), 'photo', { y: foot, top: '#24262b', bottom: '#34302c', umbrella: null });
  };

  // frame of the opera's loggia: x along the front, z out to the Ring
  const TURN = THREE.MathUtils.degToRad(-18.5);
  const opera = (x: number, z: number): [number, number] => [-61.69 + x * Math.cos(TURN) + z * Math.sin(TURN), 304.5 - x * Math.sin(TURN) + z * Math.cos(TURN)];
  const evening = (man: boolean): [BodyKind, Look] => (man ? ['costume', { role: 'elegant' }] : ['lady', { role: 'gown' }]);

  /** The audience arrives under the arches on the Ring. */
  const arrivals = () => {
    for (const [x, z, n, t] of [[-6.2, 77.4, 3, 0.3], [1.4, 78.8, 2, 1.1], [6.4, 76.9, 3, 2], [-12.6, 78.4, 2, 0.8]]) {
      const [wx, wz] = opera(x, z);
      const third = R() < 0.5;
      circle(wx, wz, 0.55, n, 'talk', t, (k) => evening(k === 0 || (k === 2 && !third)));
    }
    for (let k = 0; k < 9; k++) {
      const arch = -9.5 + (k % 5) * 4.65;
      const from = opera(-13 + ((k * 7.3) % 25), 82.2);
      const to = opera(arch, 69.4);
      const who: Guest['who'] = [];
      const alone = k % 4 === 3;
      for (const [man, side] of alone ? ([[true, 0]] as const) : ([[true, -0.33], [false, 0.33]] as const)) {
        const [kind, look] = evening(man);
        const w = place(kind, from[0], from[1], toward(...from, ...to), 'walk', look);
        if (w) who.push({ w, side, umbrella: w.gesture === 'umbrella' });
      }
      guests.push({ who, from, to, gone: ((k * 3.7) % 11) - 2, wait: 2 + (k % 3) * 2.5 });
    }
  };

  /** Visitors before the Giant's Door: phones up, or posing with the door behind them. */
  const cathedral = (size: number) => {
    const [ox, oz, nx, nz] = [189.5, -294.5, -0.813, -0.582];
    const at = (out: number, side: number): [number, number] => [ox + nx * out - nz * side, oz + nz * out + nx * side];
    const door = Math.atan2(-nx, -nz);
    const spots: Array<[number, number, Act | 'pose']> = [
      [7.2, -1.6, 'pose'], [7.3, -0.9, 'pose'], [10.6, -1.3, 'photo'], [12.4, 2.2, 'photo'], [8.6, 3.4, 'pose'], [12, 4.2, 'photo'], [13.6, -3, 'photo'],
      [14.4, 0.6, 'stand'], [14.1, 1.4, 'photo'], [10.2, -4.4, 'photo'], [11, -5, 'stand'], [15.6, -1.4, 'photo'], [9.4, 1, 'stand'], [15.4, 3.4, 'stand'], [16, 4.1, 'photo'], [9.8, 5.8, 'photo'],
    ];
    for (const [out, side, act] of spots.slice(0, Math.round(spots.length * size))) {
      const [x, z] = at(out, side);
      place(anyone(), x, z, act === 'pose' ? door + Math.PI : door + (R() - 0.5) * 0.3, act === 'pose' ? 'stand' : act, { role: 'tourist' });
    }
  };

  /** Readers and chess players on the lawn of the Burggarten. */
  const lawn = () => {
    const spots: Array<[number, number, number, 'reader' | 'chess']> = [
      [-288.2, 139.4, 0.6, 'reader'], [-281.6, 146.2, 2.4, 'chess'], [-276.4, 139.6, 4.3, 'reader'], [-290.6, 150.8, 1.6, 'reader'],
      [-284.6, 155.2, 5.4, 'reader'], [-275.4, 152.4, 0.2, 'chess'], [-286.2, 132.8, 3.3, 'reader'], [-279.4, 160.4, 2.9, 'reader'],
    ];
    for (const [x, z, yaw, kind] of spots) {
      if (data.trees.some((t) => Math.hypot(t.x - x, t.z - z) < 1.6)) continue;
      const cloth = pick(R, ['#8a4a40', '#4a6478', '#a88a58', '#5f6f52']);
      const sit = { y: LAWN, seat: 0.13, umbrella: null } as const;
      if (kind === 'reader') {
        const man = R() < 0.45;
        place(man ? 'costume' : 'lady', x, z, yaw, 'stand', { ...sit, legs: 0.52, accent: cloth, with: [WEAR.BLANKET, WEAR.BOOK], gesture: 'read' });
        continue;
      }
      const [fx, fz] = [Math.sin(yaw), Math.cos(yaw)];
      place('costume', x - fx * 0.78, z - fz * 0.78, yaw, 'stand', { ...sit, legs: 0.3, kneesOut: 0.9, accent: cloth, with: [WEAR.BLANKET, WEAR.CHESS], gesture: 'lap' });
      place(anyone(), x + fx * 0.78, z + fz * 0.78, yaw + Math.PI, 'stand', { ...sit, legs: 0.3, kneesOut: 0.9, gesture: 'lap' });
    }
  };

  // ---------------------------------------------------------------------------------------------------------------------
  /** how busy each place is, in steps so that the hour can run without reshuffling everyone */
  const program = (s: SceneState) => {
    const h = s.hour;
    const dry = s.weather === 'clear' || s.weather === 'fog';
    const busy = h >= 4 && h < 8 ? 0 : h < 4 ? 0.5 : h < 11 ? 0.2 : h < 17 ? 0.45 : h < 18.5 ? 0.7 : 1;
    const warmSeason = s.season === 'summer' || s.season === 'spring';
    return {
      stand: busy * (dry ? 1 : 0.7),
      wedding: warmSeason && h >= 13 && h < 17.5 ? 1 : 0,
      // the house is closed in July and August
      opera: s.season !== 'summer' && h >= 18 && h < 20 ? 1 : 0,
      cathedral: h < 8 || h >= 22 ? 0 : (h >= 10 && h < 19 ? 1 : 0.5) * (dry ? 1 : 0.6),
      lawn: warmSeason && s.weather === 'clear' && h >= 10 && h < 19.5 && s.night < 0.35 ? 1 : 0,
    };
  };

  let shown = '';
  const set = (s: SceneState) => {
    state = s;
    const p = program(s);
    const key = JSON.stringify([p, s.season, s.weather, s.hour >= 20]);
    if (key === shown) return;
    shown = key;
    people = [];
    guests = [];
    for (const m of Object.values(cast)) m.count = 0;
    // each scene draws its own numbers, so one does not change with another
    const acts: Array<[number, () => void]> = [
      [p.stand, () => sausageStand(p.stand)],
      [p.wedding, wedding],
      [p.opera, arrivals],
      [p.cathedral, () => cathedral(p.cathedral)],
      [p.lawn, lawn],
      [s.hour >= 8 && s.hour < 24 ? 1 : 0, sellers],
    ];
    acts.forEach(([on, play], k) => {
      R = rng(7919 * (k + 3));
      if (on) play();
    });
    update(0);
  };

  const ground = (x: number, z: number) => PAVING + groundHeight(x, z);
  /** steps and lawns are given from the level street */
  const street = (x: number, z: number) => groundHeight(x, z);
  const update = (dt: number) => {
    for (const p of people) {
      p.phase += dt;
      // phones go up and down again; eyes wander, feet follow now and then
      if (p.act === 'photo') p.w.gesture = (p.phase * 0.13) % 1 < 0.72 ? 'photo' : 'free';
      else if (p.act === 'talk') p.w.gesture = Math.sin(p.phase * 0.5) > 0.3 ? 'talk' : 'free';
      if (!p.w.seat) p.w.move(p.w.yaw, 0, 9, dt);
      p.w.show(dt, p.w.y === null ? ground : street);
    }
    for (const g of guests) {
      const [dx, dz] = [g.to[0] - g.from[0], g.to[1] - g.from[1]];
      const l = Math.hypot(dx, dz), yaw = Math.atan2(dx, dz);
      const last = g.gone;
      g.gone += dt * 0.95;
      if (g.gone > l + g.wait * 0.95) g.gone = 0;
      for (const { w, side, umbrella } of g.who) {
        if (g.gone < 0 || g.gone > l) {
          w.hide();
          continue;
        }
        const from = g.gone < last;
        w.x = g.from[0] + (dx / l) * g.gone + (dz / l) * side;
        w.z = g.from[1] + (dz / l) * g.gone - (dx / l) * side;
        w.yaw = yaw;
        w.speed = 0.95;
        if (from) w.forget();
        w.here = Math.min(1, g.gone / 0.8, (l - g.gone) / 0.8);
        // furled under the arches
        const up = umbrella && g.gone < l * 0.75;
        if (umbrella && up !== (w.gesture === 'umbrella')) {
          w.gesture = up ? 'umbrella' : 'free';
          const at = w.slot * 8 + 7;
          w.mesh.setMask(w.slot, (up ? w.mesh.look[at] | wears(WEAR.UMBRELLA) : w.mesh.look[at] & ~wears(WEAR.UMBRELLA)) >>> 0);
        }
        w.show(dt, ground);
      }
    }
    for (const m of Object.values(cast)) if (m.count) m.commit();
  };

  return { group, stalls: staff.map(({ x, z }) => ({ x, z, r: 2 })), count: () => Object.values(cast).reduce((n, m) => n + m.count, 0), set, update };
}

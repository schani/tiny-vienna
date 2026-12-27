import * as THREE from 'three';

export type Season = 'spring' | 'summer' | 'autumn' | 'winter';
export type Weather = 'clear' | 'rain' | 'snow' | 'fog';

/** a day that stands for each season */
const DAY: Record<Season, [month: number, day: number]> = { spring: [4, 22], summer: [7, 5], autumn: [10, 20], winter: [12, 21] };

const LAT = THREE.MathUtils.degToRad(48.2061);
const LON = 16.37;

export const seasonOf = (month: number): Season => (month === 12 || month <= 2 ? 'winter' : month <= 5 ? 'spring' : month <= 8 ? 'summer' : 'autumn');

/** Towards the sun over Vienna; `clock` is local time in hours, summer time from spring to October. */
export function sunAt(season: Season, clock: number, out = new THREE.Vector3()): THREE.Vector3 {
  const [month, day] = DAY[season];
  const n = Math.floor((275 * month) / 9) - 2 * Math.floor((month + 9) / 12) + day - 30;
  const b = (2 * Math.PI * (n - 81)) / 364;
  const equation = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);
  const zone = season === 'winter' ? 1 : 2;
  const hourAngle = THREE.MathUtils.degToRad((clock - zone + LON / 15 + equation / 60 - 12) * 15);
  const g = (2 * Math.PI * (n - 1)) / 365;
  const decl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g);
  const up = Math.sin(LAT) * Math.sin(decl) + Math.cos(LAT) * Math.cos(decl) * Math.cos(hourAngle);
  const west = Math.cos(decl) * Math.sin(hourAngle);
  const south = Math.sin(LAT) * Math.cos(decl) * Math.cos(hourAngle) - Math.cos(LAT) * Math.sin(decl);
  return out.set(-west, up, south).normalize();
}

export const height = (sun: THREE.Vector3) => THREE.MathUtils.radToDeg(Math.asin(sun.y));

/** The evening hour at which the sun stands `deg` above the horizon. */
export function eveningAt(season: Season, deg: number): number {
  let lo = 13, hi = 24;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (height(sunAt(season, mid)) > deg) lo = mid;
    else hi = mid;
  }
  return lo;
}

export interface Look {
  background: THREE.Color;
  sun: THREE.Color;
  sunPower: number;
  skyLight: THREE.Color;
  groundLight: THREE.Color;
  skyPower: number;
  zenith: THREE.Color;
  horizon: THREE.Color;
  fill: number;
  windows: number;
  lamps: number;
  statues: number;
  night: number;
  /** picture grade: warmth of the lights, tint of the darks, contrast, saturation */
  lift: THREE.Color;
  gain: THREE.Color;
  contrast: number;
  saturation: number;
}

type Raw = { [K in keyof Look]: Look[K] extends number ? number : string };

/** Hand-picked looks by height of the sun in degrees. */
const KEYS: Array<[number, Raw]> = [
  [-9, { background: '#222e49', sun: '#a9c2ee', sunPower: 0.62, skyLight: '#5b78b0', groundLight: '#3b333a', skyPower: 1.0, zenith: '#1d2c50', horizon: '#46587f', fill: 0.12, windows: 1.65, lamps: 2.6, statues: 0.42, night: 0.85, lift: '#0a1022', gain: '#ffffff', contrast: 1.0, saturation: 1.06 }],
  [-4, { background: '#465274', sun: '#c9a2a8', sunPower: 0.0, skyLight: '#7d8cc4', groundLight: '#57475a', skyPower: 1.25, zenith: '#33477c', horizon: '#b88a92', fill: 0.16, windows: 1.45, lamps: 2.2, statues: 0.36, night: 0.62, lift: '#0b0d20', gain: '#fff4f0', contrast: 1.0, saturation: 1.08 }],
  [1, { background: '#b89a94', sun: '#ff8a4a', sunPower: 0.9, skyLight: '#b9a9c4', groundLight: '#7d6470', skyPower: 1.3, zenith: '#5f74a8', horizon: '#f0ae84', fill: 0.2, windows: 0.85, lamps: 1.6, statues: 0.16, night: 0.32, lift: '#120a18', gain: '#fff0e2', contrast: 1.02, saturation: 1.08 }],
  [8, { background: '#e5cab0', sun: '#ffae5e', sunPower: 3.6, skyLight: '#c3bcd2', groundLight: '#8d6c6b', skyPower: 1.15, zenith: '#7f97c4', horizon: '#f6cf9f', fill: 0.2, windows: 0.35, lamps: 0.5, statues: 0.06, night: 0.12, lift: '#120a10', gain: '#fff5e6', contrast: 1.07, saturation: 1.12 }],
  [17, { background: '#eadcc6', sun: '#ffe9c8', sunPower: 3.5, skyLight: '#d2dbee', groundLight: '#c4b7a5', skyPower: 1.3, zenith: '#7ea3d4', horizon: '#ece2cc', fill: 0.18, windows: 0.0, lamps: 0.12, statues: 0, night: 0.0, lift: '#0a0808', gain: '#fffdf8', contrast: 1.07, saturation: 1.07 }],
  [32, { background: '#e9e6dd', sun: '#fff5e2', sunPower: 3.35, skyLight: '#d3e1f6', groundLight: '#cdc8c0', skyPower: 1.42, zenith: '#6f9bd6', horizon: '#e9e6da', fill: 0.16, windows: 0.0, lamps: 0.12, statues: 0, night: 0.0, lift: '#060606', gain: '#ffffff', contrast: 1.07, saturation: 1.06 }],
];

const parsed = KEYS.map(([at, raw]) => {
  const look = {} as Record<string, unknown>;
  for (const [k, v] of Object.entries(raw)) look[k] = typeof v === 'string' ? new THREE.Color(v) : v;
  return { at, look: look as unknown as Look };
});

const blank = (): Look => {
  const l = {} as Record<string, unknown>;
  for (const [k, v] of Object.entries(parsed[0].look)) l[k] = v instanceof THREE.Color ? v.clone() : v;
  return l as unknown as Look;
};

const blend = (out: Look, a: Look, b: Look, t: number) => {
  const o = out as unknown as Record<string, unknown>;
  for (const k of Object.keys(a)) {
    const [x, y] = [(a as unknown as Record<string, unknown>)[k], (b as unknown as Record<string, unknown>)[k]];
    if (x instanceof THREE.Color) (o[k] as THREE.Color).lerpColors(x, y as THREE.Color, t);
    else o[k] = (x as number) + ((y as number) - (x as number)) * t;
  }
};

/** The look at a height of the sun, dulled by the weather (each 0..1). */
export function lookAt(deg: number, weather: { rain: number; snow: number; fog: number }, out: Look = blank()): Look {
  const i = parsed.findIndex((k) => k.at > deg);
  if (i === 0) blend(out, parsed[0].look, parsed[0].look, 0);
  else if (i < 0) blend(out, parsed[parsed.length - 1].look, parsed[parsed.length - 1].look, 0);
  else blend(out, parsed[i - 1].look, parsed[i].look, THREE.MathUtils.smoothstep(deg, parsed[i - 1].at, parsed[i].at));
  const grey = Math.min(1, Math.max(weather.rain, weather.snow, weather.fog * 0.9));
  if (grey > 0) {
    const day = 1 - out.night;
    const cloud = new THREE.Color(weather.rain > weather.snow ? '#a3adb9' : '#ced8e6').multiplyScalar(0.1 + 0.9 * day);
    out.sunPower *= 1 - 0.88 * grey;
    out.skyPower *= 1 + (weather.snow > weather.rain ? 0.5 : 0.35) * grey * day;
    for (const c of [out.background, out.horizon, out.zenith]) c.lerp(cloud, (0.9 - 0.3 * out.night) * grey);
    out.skyLight.lerp(new THREE.Color('#cfdcf0'), 0.8 * grey * day);
    out.gain.lerp(new THREE.Color('#ffffff'), grey);
    out.lift.multiplyScalar(1 - 0.6 * grey);
    out.saturation *= 1 - 0.14 * grey;
    // lamps come on in gloom
    out.windows = Math.max(out.windows, 0.5 * grey * day);
    out.lamps = Math.max(out.lamps, 0.9 * grey * day);
  }
  return out;
}

const MOON = new THREE.Vector3(0.5, 0.68, 0.55).normalize();
/** Where the shadows come from: the sun, or after dusk the moon in the south-east. */
export const lightFrom = (sun: THREE.Vector3): THREE.Vector3 => (height(sun) > -4 ? sun : MOON);

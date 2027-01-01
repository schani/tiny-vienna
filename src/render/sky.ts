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
  /** the sun as the church gets it, whose windows and exposure were set for a paler one */
  churchSun: number;
  churchZenith: THREE.Color;
  churchHorizon: THREE.Color;
  skyLight: THREE.Color;
  groundLight: THREE.Color;
  skyPower: number;
  /** Extra sky power used when the shop interiors were baked. */
  shopFill: number;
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

type Raw = Omit<{ [K in keyof Look]: Look[K] extends number ? number : string }, 'churchSun' | 'churchZenith' | 'churchHorizon' | 'shopFill'>;

/** Hand-picked looks by height of the sun in degrees. */
const KEYS: Array<[number, Raw]> = [
  [-9, { background: '#222e49', sun: '#b3c3e0', sunPower: 0.46, skyLight: '#64769c', groundLight: '#3b333a', skyPower: 1.0, zenith: '#1a2440', horizon: '#454f68', fill: 0.12, windows: 1.65, lamps: 2.6, statues: 0.42, night: 0.85, lift: '#0a1022', gain: '#ffffff', contrast: 1.0, saturation: 1.06 }],
  [-4, { background: '#465274', sun: '#c9a2a8', sunPower: 0.0, skyLight: '#a3adbf', groundLight: '#54535a', skyPower: 3.1, zenith: '#6c88b0', horizon: '#c3c7cd', fill: 0.16, windows: 1.45, lamps: 2.2, statues: 0.36, night: 0.62, lift: '#0b0d20', gain: '#fffaf6', contrast: 1.0, saturation: 1.08 }],
  // the sky sheds sixty lux now and seven hundred at sunrise, a street lamp ten: from here on the lamps only glow
  [-1.5, { background: '#8b8f9f', sun: '#e0a088', sunPower: 0.1, skyLight: '#b4bac8', groundLight: '#6a676c', skyPower: 3.0, zenith: '#7e98bd', horizon: '#d8cdc8', fill: 0.16, windows: 0.72, lamps: 0.95, statues: 0.24, night: 0.42, lift: '#0c0c1a', gain: '#fffaf4', contrast: 1.0, saturation: 1.06 }],
  [1, { background: '#b89f9a', sun: '#ff9a5e', sunPower: 0.8, skyLight: '#c0c0cc', groundLight: '#7d7078', skyPower: 2.6, zenith: '#7089b8', horizon: '#efbb98', fill: 0.18, windows: 0.3, lamps: 0.5, statues: 0.1, night: 0.24, lift: '#100a16', gain: '#fff4ea', contrast: 1.02, saturation: 1.06 }],
  [8, { background: '#e5cab0', sun: '#ffae5e', sunPower: 3.6, skyLight: '#c3bcd2', groundLight: '#8d6c6b', skyPower: 1.15, zenith: '#7f97c4', horizon: '#f6cf9f', fill: 0.2, windows: 0.02, lamps: 0.3, statues: 0.06, night: 0.12, lift: '#120a10', gain: '#fff5e6', contrast: 1.07, saturation: 1.12 }],
  [17, { background: '#eadcc6', sun: '#ffe9c8', sunPower: 3.5, skyLight: '#d2dbee', groundLight: '#c4b7a5', skyPower: 1.3, zenith: '#7ea3d4', horizon: '#ece2cc', fill: 0.18, windows: 0.0, lamps: 0.12, statues: 0, night: 0.0, lift: '#0a0808', gain: '#fffdf8', contrast: 1.07, saturation: 1.07 }],
  [32, { background: '#e9e6dd', sun: '#fff5e2', sunPower: 3.35, skyLight: '#d3e1f6', groundLight: '#cdc8c0', skyPower: 1.42, zenith: '#6f9bd6', horizon: '#e9e6da', fill: 0.16, windows: 0.0, lamps: 0.12, statues: 0, night: 0.0, lift: '#060606', gain: '#ffffff', contrast: 1.07, saturation: 1.06 }],
];

/**
 * Daylight as it is measured (IES clear and overcast skies), in thousands of lux: the sun on a surface that faces it, the sky on open ground.
 * Eyes and cameras adapt to it: `unit` is how many of them make 1 in the picture. Colours of the sky are its luminance (irradiance / pi) in the same units.
 */
const clear = (deg: number) => {
  const up = Math.max(0.002, Math.sin(THREE.MathUtils.degToRad(deg)));
  return { sun: 125 * Math.exp(-0.26 / up), sky: 0.8 + 15.5 * Math.sqrt(up) };
};
/** under a closed cover: the sky on open ground, in units of the picture, and how bright the cover is there on the whole */
const COVERED = { rain: 3.4, snow: 3.5, fog: 3.2 };

const luminance = (c: THREE.Color) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
/**
 * What a blue sky sheds, less half of its colour, which cameras balance away. On 998 photographs of these streets under a blue sky
 * paving in the shade has a Lab b of 0.6 in the middle (half of them between -2 and 3) and is 3 bluer than paving in the sun.
 */
const BLUE = new THREE.Color(0.602, 0.67, 0.782);
/** Third: how much of the sun's own colour the camera takes for white. Paving in the sun is grey on photographs of the day. */
const DAYLIGHT: Array<{ at: number; unit: number; sun: THREE.Color; zenith: THREE.Color; horizon: THREE.Color }> = (
  [
    [8, 6, 0.3, '#ffc78c', [0.075, 0.18, 0.36], [0.66, 0.5, 0.36]],
    [17, 11.5, 0.65, '#ffe3bf', [0.055, 0.155, 0.36], [0.45, 0.46, 0.5]],
    [30, 14.2, 0.85, '#fff1dc', [0.052, 0.16, 0.38], [0.34, 0.43, 0.56]],
    [45, 15.4, 0.85, '#fff5e2', [0.055, 0.17, 0.4], [0.33, 0.43, 0.58]],
  ] as Array<[number, number, number, string, [number, number, number], [number, number, number]]>
).map(([at, unit, white, sun, zenith, horizon]) => {
  const light = new THREE.Color(sun), cast = [light.r, light.g, light.b].map((v) => v ** -white);
  /** the same light as the camera takes it down, no brighter */
  const seen = (r: number, g: number, b: number) => {
    const c = new THREE.Color(r, g, b), was = luminance(c);
    c.setRGB(r * cast[0], g * cast[1], b * cast[2]);
    return c.multiplyScalar(was / luminance(c));
  };
  return { at, unit, sun: seen(light.r, light.g, light.b), zenith: seen(...zenith), horizon: seen(...horizon) };
});

const [sunHue, zenithHue, horizonHue] = [new THREE.Color(), new THREE.Color(), new THREE.Color()];

/** puts the measured day in the place of the painted one; dusk and night stay as they are */
function measured(deg: number, out: Look): void {
  const share = THREE.MathUtils.smoothstep(deg, 0.5, 8);
  if (!share) return;
  const i = Math.max(1, DAYLIGHT.findIndex((k) => k.at > deg)), b = DAYLIGHT[deg >= 45 ? 3 : i], a = DAYLIGHT[deg >= 45 ? 3 : i - 1];
  const t = a === b ? 0 : THREE.MathUtils.clamp((deg - a.at) / (b.at - a.at), 0, 1);
  const unit = a.unit + (b.unit - a.unit) * t, { sun, sky } = clear(deg);
  out.skyLight.lerp(BLUE, share);
  out.sun.lerp(sunHue.lerpColors(a.sun, b.sun, t), share);
  out.zenith.lerp(zenithHue.lerpColors(a.zenith, b.zenith, t), share);
  out.horizon.lerp(horizonHue.lerpColors(a.horizon, b.horizon, t), share);
  out.sunPower = THREE.MathUtils.lerp(out.sunPower, sun / unit / luminance(out.sun), share);
  // IES clear diffuse horizontal illuminance, SERI/TR-254-1703 eq. 2-17.
  const diffuse = sky / unit / luminance(out.skyLight);
  out.skyPower = THREE.MathUtils.lerp(out.skyPower, diffuse, share);
  out.shopFill = 0.2 * diffuse * share;
  // shapes stand out by themselves
  out.fill *= 1 - share;
}

const parsed = KEYS.map(([at, raw]) => {
  const look = {} as Record<string, unknown>;
  for (const [k, v] of Object.entries(raw)) look[k] = typeof v === 'string' ? new THREE.Color(v) : v;
  return { at, look: look as unknown as Look };
});

const blank = (): Look => {
  const l = {} as Record<string, unknown>;
  for (const [k, v] of Object.entries(parsed[0].look)) l[k] = v instanceof THREE.Color ? v.clone() : v;
  Object.assign(l, { churchSun: 0, churchZenith: new THREE.Color(), churchHorizon: new THREE.Color() });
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
  out.churchSun = out.sunPower;
  out.churchZenith.copy(out.zenith);
  out.churchHorizon.copy(out.horizon);
  out.shopFill = 0;
  measured(deg, out);
  const grey = Math.min(1, Math.max(weather.rain, weather.snow, weather.fog * 0.9));
  if (grey > 0) {
    const day = 1 - out.night;
    const cloud = new THREE.Color(weather.rain > weather.snow ? '#a9aeb6' : '#d2d8e0').multiplyScalar(0.1 + 0.9 * day);
    out.churchSun *= 1 - 0.88 * grey;
    // no shadows under a closed cover, but at night the picture needs some light from the side
    out.shopFill *= 1 - grey * day;
    out.sunPower *= 1 - (0.97 - 0.09 * out.night) * grey;
    out.skyLight.lerp(new THREE.Color('#e8e6e2'), 0.8 * grey * day);
    const total = weather.rain + weather.snow + weather.fog, open = (weather.rain * COVERED.rain + weather.snow * COVERED.snow + weather.fog * COVERED.fog) / total;
    const late = THREE.MathUtils.lerp(0.6, 1, THREE.MathUtils.smoothstep(deg, -4, 12));
    out.skyPower = THREE.MathUtils.lerp(out.skyPower, (open / luminance(out.skyLight)) * late, grey * day);
    for (const c of [out.background, out.churchZenith, out.churchHorizon]) c.lerp(cloud, (0.9 - 0.3 * out.night) * grey);
    // Half again as bright overhead as in the middle, half as bright at its foot, as clouds are. Cameras hold such a sky back:
    // on photographs walls and paving are nearer to it than they are to the eye
    const pale = cloud.clone().multiplyScalar(((open / Math.PI) * 0.67 * late) / luminance(cloud) / (0.1 + 0.9 * day)).lerp(cloud, out.night);
    out.zenith.lerp(zenithHue.copy(pale).multiplyScalar(1 + 0.35 * day), (0.9 - 0.3 * out.night) * grey);
    out.horizon.lerp(horizonHue.copy(pale).multiplyScalar(1 - 0.2 * day), (0.9 - 0.3 * out.night) * grey);
    out.gain.lerp(new THREE.Color('#ffffff'), grey);
    out.lift.multiplyScalar(1 - 0.6 * grey);
    out.saturation *= 1 - 0.14 * grey;
    // lamps come on in gloom, but a lit room is no match for even a grey day
    const dim = 1 - 0.94 * THREE.MathUtils.smoothstep(deg, 3, 15);
    out.windows = Math.max(out.windows, 0.5 * grey * day * dim);
    out.lamps = Math.max(out.lamps, 0.9 * grey * day * dim);
  }
  return out;
}

const MOON = new THREE.Vector3(0.5, 0.68, 0.55).normalize();
/** Where the shadows come from: the sun, or after dusk the moon in the south-east. */
export const lightFrom = (sun: THREE.Vector3): THREE.Vector3 => (height(sun) > -4 ? sun : MOON);

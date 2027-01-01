import { twilightAt } from './twilight';
import * as THREE from 'three';
import type { Pipeline } from '../postprocess/pipeline';
import type { LightGrid } from './lightGrid';
import { setBreeze } from './breeze';
import { G } from './shading';
import { windowUse } from './windowRooms';
import { height, lightFrom, lookAt, sunAt, type Look, type Season, type Weather } from './sky';

export interface Lights {
  sun: THREE.DirectionalLight;
  sky: THREE.HemisphereLight;
  fill: THREE.DirectionalLight;
}

const ease = (from: number, to: number, dt: number, seconds: number) => {
  const step = dt / seconds;
  return Math.abs(to - from) <= step ? to : from + Math.sign(to - from) * step;
};

/** Clock, season and weather, and everything in the picture that follows from them. */
export class Atmosphere {
  clock = 15;
  season: Season = 'spring';
  weather: Weather = 'clear';
  /** hours that pass per second */
  speed = 0;
  /** towards the light that casts the shadows */
  readonly light = new THREE.Vector3(0, 1, 0);
  look: Look;
  time = 0;
  private readonly now = { rain: 0, snow: 0, fog: 0, wet: 0, cover: 0 };
  /** Actual solar direction, including below the horizon. */
  readonly sunDir = new THREE.Vector3();
  private readonly viewSun = new THREE.Vector3();
  private readonly mist = new THREE.Color();

  constructor(private scene: THREE.Scene, private lights: Lights, private grid: LightGrid, private pipeline: Pipeline, private onLook: (l: Look, a: Atmosphere) => void) {
    this.look = lookAt(40, { rain: 0, snow: 0, fog: 0 });
    scene.fog = new THREE.FogExp2('#ffffff', 0.00024);
    scene.background = new THREE.Color();
  }

  get rain() {
    return this.now.rain;
  }
  get air() {
    return this.now;
  }
  private get wind() {
    return this.weather === 'rain' ? 1.1 : this.weather === 'fog' ? 0.08 : this.season === 'autumn' ? 0.7 : 0.4;
  }

  /** the sun as the church gets it */
  readonly churchSun = new THREE.Color();

  /** `jump`: no gentle change of weather */
  update(dt: number, camera: THREE.Camera, zoom: number, flattened: boolean, jump = false): void {
    this.time += dt;
    if (this.speed) this.clock = (this.clock + this.speed * dt) % 24;
    const { now, weather } = this;
    const to = (v: number, goal: number, s: number) => (jump ? goal : ease(v, goal, dt, s));
    now.rain = to(now.rain, weather === 'rain' ? 1 : 0, 2);
    now.snow = to(now.snow, weather === 'snow' ? 1 : 0, 2);
    now.fog = to(now.fog, weather === 'fog' ? 1 : 0, 3);
    now.wet = to(now.wet, weather === 'rain' ? 1 : weather === 'fog' ? 0.25 : 0, 5);
    now.cover = to(now.cover, weather === 'snow' ? 1 : 0, 6);

    sunAt(this.season, this.clock, this.sunDir);
    const deg = height(this.sunDir);
    const l = lookAt(deg, now, this.look);
    this.light.copy(lightFrom(this.sunDir));
    if (this.light.y < 0.05) this.light.setY(0.05).normalize();

    const { sun, sky, fill } = this.lights;
    sun.color.copy(l.sun);
    // Below civil twilight the old direction is only a reference for the
    // captured rooms. A fixed south-east light cannot represent the moon.
    const dusk = THREE.MathUtils.smoothstep(-deg, 4, 9);
    sun.intensity = deg <= -4 ? 0 : l.sunPower;
    this.churchSun.copy(l.sun).multiplyScalar(l.churchSun);
    sky.color.copy(l.skyLight);
    sky.groundColor.copy(l.groundLight);
    sky.intensity = l.skyPower * (1 - 0.5 * dusk);
    fill.intensity = l.fill * (1 - dusk);
    (this.scene.background as THREE.Color).copy(l.background);
    (this.scene.fog as THREE.FogExp2).color.copy(l.horizon).lerp(l.background, 0.5);

    this.grid.setSun(this.light);
    G.gSunLight.value.copy(l.sun).multiplyScalar(sun.intensity);
    G.gRoomSun.value.copy(l.sun).multiplyScalar(l.sunPower);
    G.gZenith.value.copy(l.zenith);
    G.gHorizon.value.copy(l.horizon);
    G.gEarth.value.copy(l.groundLight).multiplyScalar(0.55);
    // Blue sky is brightest down at the horizon. A closed cover is so overhead, but less than the books have it: walls under it are 1.6 to 2.2 times as bright as paving
    const grey = Math.max(now.rain, now.snow, now.fog), day = THREE.MathUtils.smoothstep(deg, 0, 12);
    G.gSolar.value.set(this.sunDir.x, this.sunDir.y, this.sunDir.z, twilightAt(this.sunDir.y, grey));
    // Canopy follows the trees' leaf-out. Preserve the lighting used to bake shop windows.
    const leaves = this.season === 'winter' ? 0.15 : this.season === 'spring' ? 0.7 : 1;
    G.gDome.value.set(1 + THREE.MathUtils.lerp(0.1, -0.04, grey) * day, 1 + THREE.MathUtils.lerp(-0.35, 0.12, grey) * day, leaves, (l.skyPower + l.shopFill) / sky.intensity);
    G.gSkyPower.value = 1 - 0.45 * l.night;
    windowUse(this.clock, l.windows, G.gWindowUse.value);
    G.gLampOn.value = THREE.MathUtils.clamp((l.lamps - 0.12) / 1.6, 0, 1.4);
    G.gFlood.value = THREE.MathUtils.clamp((l.lamps - 1.2) / 1.2, 0, 1);
    G.gTime.value = this.time;
    G.gWind.value = to(G.gWind.value, this.wind, 6);
    setBreeze(this.time, G.gWind.value, dt);
    G.gClouds.value = 0.42 * (1 - Math.max(now.rain, now.snow, now.fog)) * (1 - l.night);
    G.gSnow.value = now.cover;
    G.gWet.value = now.wet;
    G.gMist.value.set(0.012 * now.fog, 15);
    // haze thickens towards the back of the overview only
    G.gHaze.value = 0.13 * THREE.MathUtils.smoothstep(2.4 - zoom, 0, 1.3) + 0.25 * now.fog;
    G.gClose.value = THREE.MathUtils.smoothstep(zoom, 2.5, 6);
    G.gOpen.value += ((flattened ? 1 : 0) - G.gOpen.value) * Math.min(1, dt * 6);

    // The celestial direction must not jump to the shadow rig at −4°.
    // Only the night edge lighting fades over to it after twilight.
    this.viewSun.copy(this.sunDir).lerp(this.light, THREE.MathUtils.smoothstep(-deg, 8, 11)).normalize().transformDirection(camera.matrixWorldInverse);
    this.pipeline.setMood({ night: l.night, sun: this.viewSun, rain: now.rain, snow: now.snow, wet: now.wet, horizon: G.gHorizon.value, fog: now.fog, mist: this.mist.copy(l.horizon).multiplyScalar(G.gSkyPower.value), lift: l.lift, gain: l.gain, contrast: l.contrast, saturation: l.saturation });
    this.onLook(l, this);
  }
}

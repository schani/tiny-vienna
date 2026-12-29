import type { IsometricCameraController } from './camera';
import { LANDMARK_FILES } from './geometry/heroes';
import type { Pt2 } from './types';

interface Stop {
  at: Pt2;
  zoom: number;
  azimuth: number;
  tilt?: number;
}

/** Wide and near in turn; the streets lead to what each view is about. */
const STOPS: Stop[] = [
  { at: [215, -265], zoom: 2.4, azimuth: -125 },
  { at: [60, -275], zoom: 4.2, azimuth: -70 },
  { at: [-90, -290], zoom: 4.5, azimuth: 55 },
  { at: [-240, -215], zoom: 3.4, azimuth: 40 },
  { at: [-330, -40], zoom: 2.2, azimuth: -20, tilt: 40 },
  { at: [-280, 170], zoom: 3, azimuth: 15 },
  { at: [-120, 180], zoom: 4, azimuth: -60 },
  { at: [-65, 325], zoom: 2.8, azimuth: 20 },
  { at: [70, 60], zoom: 4.5, azimuth: 0 },
  { at: [325, -20], zoom: 4.5, azimuth: -35 },
];
{
  // then round the landmarks that bring their own view, always on to the nearest, and at last the whole
  const left = LANDMARK_FILES.map(([, { view: v }]): Stop => ({ at: [v.x, v.z], zoom: v.zoom, azimuth: v.azimuth, tilt: v.tilt }));
  while (left.length) {
    const [x, z] = STOPS[STOPS.length - 1].at, far = left.map(({ at }) => Math.hypot(at[0] - x, at[1] - z));
    STOPS.push(...left.splice(far.indexOf(Math.min(...far)), 1));
  }
  STOPS.push({ at: [60, -45], zoom: 1.08, azimuth: -38 });
}
const STAY = 16;
const TURN = 0.9;
/** seconds without a touch before the tour starts by itself */
const IDLE = 240;

/** A slow flight past the landmarks, ended by any touch. */
export class Tour {
  on = false;
  private at = -1;
  private left = 0;
  private idle = 0;

  constructor(private camera: IsometricCameraController, private onChange: (on: boolean) => void) {
    for (const e of ['pointerdown', 'wheel', 'keydown'])
      window.addEventListener(
        e,
        (ev) => {
          this.idle = 0;
          if (this.on && !(ev.target as Element).closest?.('#btn-tour')) this.set(false);
        },
        { passive: true, capture: true }
      );
  }

  set(on: boolean): void {
    if (on === this.on) return;
    this.on = on;
    this.left = 0;
    this.camera.pace = on ? 0.55 : 9.5;
    if (!on) this.camera.stay();
    this.onChange(on);
  }

  /** `free`: nothing is being looked at that the tour would take away */
  update(dt: number, free: boolean): void {
    if (!this.on) {
      this.idle = free ? this.idle + dt : 0;
      if (this.idle > IDLE) this.set(true);
      return;
    }
    this.left -= dt;
    if (this.left <= 0) {
      this.left = STAY;
      this.at = (this.at + 1) % STOPS.length;
      const s = STOPS[this.at];
      this.camera.flyTo(...s.at, s.zoom, s.azimuth, undefined, s.tilt ?? 34);
    }
    this.camera.drift(TURN * dt);
  }
}

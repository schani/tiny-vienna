import * as THREE from 'three';
import type { CameraState, IsometricCameraController } from './camera';
import type { Spot } from './geometry/sections';

/** the opening view, in which the picture was taken: scripts/bake_poster.mjs */
const AT = new THREE.Vector3(60, 0, -45), AZIMUTH = THREE.MathUtils.degToRad(-38), ELEVATION = THREE.MathUtils.degToRad(34), ZOOM = 1.08;
/** metres from the top to the bottom of the screen at zoom 1 */
const TALL = 660;
/** and of the picture */
const TALL_ALL = 1000;
/** width of the picture for its height, and of the hole in it: screens are wide */
const WIDE = 1.6;
/** half the diagonal of the picture, measured like that: no hole is wider */
const ALL = 720;
const RIGHT = new THREE.Vector3(Math.cos(AZIMUTH), 0, -Math.sin(AZIMUTH));
const UP = new THREE.Vector3(-Math.sin(ELEVATION) * Math.sin(AZIMUTH), Math.cos(ELEVATION), -Math.sin(ELEVATION) * Math.cos(AZIMUTH));

/** How far from the middle of a view, in metres up the screen, the nearest of some places begins to show. */
export function clearAround({ target, azimuth, elevation }: CameraState, spots: Iterable<Spot>): number {
  const [c, s, steep, flat] = [Math.cos(azimuth), Math.sin(azimuth), Math.sin(elevation), Math.cos(elevation)];
  let least = Infinity;
  for (const [x, z, r, top] of spots) {
    const dx = x - target.x, dz = z - target.z, across = Math.max(0, Math.abs(dx * c - dz * s) - r), up = (-dx * s - dz * c) * steep;
    const low = up - r * steep, high = up + r * steep + top * flat;
    least = Math.min(least, Math.hypot(across / WIDE, Math.max(0, low, -high)));
  }
  return least;
}

/**
 * What one sees while the city is being built: a finished picture of it, and how far the work has come.
 * The camera has no perspective, so the flat picture follows it exactly when it is moved or zoomed.
 * The city takes its place from the middle outwards: a hole in the picture grows as the parts around come to stand.
 */
export class Loading {
  private readonly loader = document.getElementById('loader')!;
  private readonly poster = document.getElementById('poster');
  private readonly bar = document.getElementById('load-bar')!;
  private readonly text = document.getElementById('load-text')!;
  private share = 0;
  private timer = 0;
  private last = performance.now();
  /** somebody moves the picture, or tries to */
  used = false;
  /** the city can be used */
  private opened = false;
  /** the picture is gone */
  over = false;
  /** the middle of the hole and its size, as it is and as it shall be */
  private readonly hole = { at: AT, r: 0, goal: 0 };

  constructor(private readonly controller: IsometricCameraController) {
    requestAnimationFrame(this.follow);
    for (const kind of ['pointerdown', 'wheel', 'keydown']) window.addEventListener(kind, () => (this.used = true), { once: true, passive: true });
  }

  /** whether there is a picture to stand for what is missing */
  get covers(): boolean {
    return !!this.poster;
  }

  private readonly follow = (now: number) => {
    if (this.opened) return;
    requestAnimationFrame(this.follow);
    if (!this.poster) return;
    this.controller.update(Math.min(0.05, (now - this.last) / 1000));
    this.last = now;
    this.place();
  };
  private place(): void {
    const { x, y, z, zoom } = this.controller.view, off = new THREE.Vector3(x, y, z).sub(AT);
    const scale = (window.innerHeight * zoom) / TALL;
    this.poster!.style.transform = `translate(-50%, -50%) translate(${(-off.dot(RIGHT) * scale).toFixed(2)}px, ${(off.dot(UP) * scale).toFixed(2)}px) scale(${(zoom / ZOOM).toFixed(5)})`;
  }

  /** `share` of all the work is done; `now`: what is being done next */
  add(share: number, now?: string): void {
    this.share = Math.min(1, this.share + share);
    if (now) this.text.textContent = now;
    // each time the browser puts its window together the graphics driver drops the work on the city, which costs it far more than the bar
    this.timer ||= window.setTimeout(() => {
      this.timer = 0;
      this.bar.style.transform = `scaleX(${this.share.toFixed(3)})`;
      this.bar.parentElement!.setAttribute('aria-valuenow', String(Math.round(this.share * 100)));
    }, 400);
  }

  /** The city is there, `clear` metres around the middle of the view. */
  open(clear: number): void {
    this.opened = true;
    this.add(1);
    document.body.classList.remove('loading');
    if (!this.poster) return this.end();
    this.loader.classList.add('open');
    this.hole.at = this.controller.state.target.clone();
    this.clear(clear);
    // what is set by hand does not show in the picture
    for (const kind of ['click', 'input']) document.addEventListener(kind, (e) => (e.target as Element).closest?.('button, input') && this.end());
  }
  /** it now stands so far from there */
  clear(r: number): void {
    this.hole.goal = Math.max(this.hole.goal, Math.min(r, ALL));
  }
  /** with every frame, once it is open */
  update(dt: number): void {
    if (this.over) return;
    const { hole, poster } = this, { zoom, azimuth, elevation } = this.controller.view;
    if (hole.r > ALL * 0.97 || Math.abs(azimuth - AZIMUTH) + Math.abs(elevation - ELEVATION) > 0.003 || zoom > 3 * ZOOM) return this.end();
    this.place();
    if (hole.goal - hole.r < 0.5) return;
    hole.r += (hole.goal - hole.r) * (1 - Math.exp(-4 * dt)) + 0.3;
    const off = hole.at.clone().sub(AT), size = (hole.r / TALL_ALL) * 100;
    const mask = `radial-gradient(${size.toFixed(2)}% ${size.toFixed(2)}% at ${(50 + (off.dot(RIGHT) / TALL_ALL / WIDE) * 100).toFixed(2)}% ${(50 - (off.dot(UP) / TALL_ALL) * 100).toFixed(2)}%, transparent 86%, #000)`;
    for (const name of ['mask-image', '-webkit-mask-image']) poster!.style.setProperty(name, mask);
  }

  private end(): void {
    if (this.over) return;
    this.over = true;
    this.loader.classList.add('hidden');
    setTimeout(() => this.loader.remove(), 700);
  }
}

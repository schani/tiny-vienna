import * as THREE from 'three';
import type { IsometricCameraController } from './camera';

/** the opening view, in which the picture was taken: scripts/bake_poster.mjs */
const AT = new THREE.Vector3(60, 0, -45), AZIMUTH = THREE.MathUtils.degToRad(-38), ELEVATION = THREE.MathUtils.degToRad(34), ZOOM = 1.08;
/** metres from the top to the bottom of the screen at zoom 1 */
const TALL = 660;
const RIGHT = new THREE.Vector3(Math.cos(AZIMUTH), 0, -Math.sin(AZIMUTH));
const UP = new THREE.Vector3(-Math.sin(ELEVATION) * Math.sin(AZIMUTH), Math.cos(ELEVATION), -Math.sin(ELEVATION) * Math.cos(AZIMUTH));

/**
 * What one sees while the city is being built: a finished picture of it, and how far the work has come.
 * The camera has no perspective, so the flat picture follows it exactly when it is moved or zoomed.
 */
export class Loading {
  private readonly loader = document.getElementById('loader')!;
  private readonly poster = document.getElementById('poster');
  private readonly bar = document.getElementById('load-bar')!;
  private readonly text = document.getElementById('load-text')!;
  private share = 0;
  private open = true;
  private last = performance.now();

  constructor(private readonly controller: IsometricCameraController) {
    requestAnimationFrame(this.follow);
  }

  private readonly follow = (now: number) => {
    if (!this.open) return;
    requestAnimationFrame(this.follow);
    if (!this.poster) return;
    this.controller.update(Math.min(0.05, (now - this.last) / 1000));
    this.last = now;
    const { x, y, z, zoom } = this.controller.view, off = new THREE.Vector3(x, y, z).sub(AT);
    const scale = (window.innerHeight * zoom) / TALL;
    this.poster.style.transform = `translate(-50%, -50%) translate(${(-off.dot(RIGHT) * scale).toFixed(2)}px, ${(off.dot(UP) * scale).toFixed(2)}px) scale(${(zoom / ZOOM).toFixed(5)})`;
  };

  /** `share` of all the work is done; `now`: what is being done next */
  add(share: number, now?: string): void {
    this.share = Math.min(1, this.share + share);
    this.bar.style.transform = `scaleX(${this.share.toFixed(3)})`;
    this.bar.parentElement!.setAttribute('aria-valuenow', String(Math.round(this.share * 100)));
    if (now) this.text.textContent = now;
  }

  /** The city itself is there. */
  end(): void {
    this.open = false;
    this.add(1);
    document.body.classList.remove('loading');
    this.loader.classList.add('hidden');
    setTimeout(() => this.loader.remove(), 700);
  }
}

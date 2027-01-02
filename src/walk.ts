import * as THREE from 'three';
import type { WalkGrid } from './geometry/life/grid';

/** eyes above the ground, metres */
const EYES = 1.68;
/**
 * As fast as in Doom: the marine runs 16.7 units a tick, 35 ticks a second, and is 56 units tall. With 1.8 m that makes 18.7 m/s.
 * Shift strolls, to look at things.
 */
const PACE = 18.7, STROLL = 2.6;
/** how quickly one gets going, and slides to a stop */
const PUSH = 6.5, SLIDE = 7.5;
/** no step may leap over a wall */
const STEP = 0.2;
const TALL = THREE.MathUtils.degToRad(62), TALLER = THREE.MathUtils.degToRad(70);

/**
 * On foot through the streets: W A S D or the arrows to go, the mouse to look around, Shift to stroll, Space to jump.
 * With fingers, the left half of the screen walks and the right half looks around.
 */
export class Walk {
  on = false;
  readonly camera = new THREE.PerspectiveCamera(62, 1, 0.12, 2500);
  /** where the feet are */
  readonly at = new THREE.Vector3();
  /** as for the map: the direction one comes from */
  azimuth = 0;
  private pitch = 0;
  private readonly speed = new THREE.Vector2();
  private rise = 0;
  private lift = 0;
  private stride = 0;
  private sway = 0;
  private haste = 0;
  private readonly keys = new Set<string>();
  private readonly stick = { id: -1, x: 0, y: 0, dx: 0, dy: 0 };
  private readonly look = { id: -1, x: 0, y: 0 };
  /** the mouse has just been caught or let go */
  onHold?: (held: boolean) => void;
  onLeave?: () => void;

  constructor(
    private readonly dom: HTMLElement,
    private readonly grid: () => WalkGrid | null,
    /** height of the paving */
    private readonly ground: (x: number, z: number, on: WalkGrid) => number,
    /** where one can go under a roof; null for places the grid knows about */
    private readonly under: (x: number, z: number, from: THREE.Vector3) => boolean | null = () => null,
    /** ground off the streets where one can start, a quay for instance */
    private readonly aside: (x: number, z: number) => [x: number, y: number, z: number] | null = () => null
  ) {
    document.addEventListener('pointerlockchange', () => this.on && this.onHold?.(this.held));
    document.addEventListener('mousemove', (e) => this.on && this.held && this.turn(e.movementX, e.movementY, 0.0021));
    window.addEventListener('keydown', (e) => {
      if (!this.on || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.code === 'Escape') return this.onLeave?.();
      this.keys.add(e.code);
      if (/^(Space|Arrow)/.test(e.code)) e.preventDefault();
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('blur', () => this.keys.clear());
    dom.addEventListener('pointerdown', (e) => {
      if (!this.on) return;
      if (e.pointerType === 'mouse') this.hold();
      const slot = e.pointerType !== 'mouse' && e.clientX < window.innerWidth * 0.45 ? this.stick : this.look;
      if (slot.id >= 0) return;
      Object.assign(slot, { id: e.pointerId, x: e.clientX, y: e.clientY });
    });
    dom.addEventListener('pointermove', (e) => {
      if (!this.on || this.held) return;
      if (e.pointerId === this.stick.id) {
        this.stick.dx = THREE.MathUtils.clamp((e.clientX - this.stick.x) / 55, -1, 1);
        this.stick.dy = THREE.MathUtils.clamp((e.clientY - this.stick.y) / 55, -1, 1);
      } else if (e.pointerId === this.look.id) {
        this.turn(e.clientX - this.look.x, e.clientY - this.look.y, 0.0046);
        Object.assign(this.look, { x: e.clientX, y: e.clientY });
      }
    });
    const up = (e: PointerEvent) => {
      if (e.pointerId === this.stick.id) Object.assign(this.stick, { id: -1, dx: 0, dy: 0 });
      if (e.pointerId === this.look.id) this.look.id = -1;
    };
    dom.addEventListener('pointerup', up);
    dom.addEventListener('pointercancel', up);
  }

  /** 0..1 of full speed */
  get dash(): number {
    return this.haste;
  }
  /** radians above the horizon that one looks */
  get tilt(): number {
    return this.pitch;
  }

  get held(): boolean {
    return document.pointerLockElement === this.dom;
  }
  /** catches the mouse, where there is one */
  hold(): void {
    if (this.held || !matchMedia('(pointer: fine)').matches) return;
    // refused right after it was let go; the next click works
    Promise.resolve(this.dom.requestPointerLock?.() as unknown).catch(() => undefined);
  }

  private turn(dx: number, dy: number, by: number): void {
    // some browsers report a leap when the mouse is caught
    if (Math.abs(dx) > 400 || Math.abs(dy) > 400) return;
    this.azimuth -= dx * by;
    this.pitch = THREE.MathUtils.clamp(this.pitch - dy * by, -1.45, 1.45);
  }

  /** false while nobody knows yet where one can stand */
  enter(x: number, z: number, azimuth: number, floor?: number): boolean {
    const grid = this.grid();
    if (!grid) return false;
    const off = floor === undefined ? this.aside(x, z) : [x, floor, z];
    const spot = off ? [off[0], off[2]] : this.free(grid, x, z);
    if (!spot) return false;
    // from high up one lands on whatever is on top
    this.at.set(spot[0], off?.[1] ?? Infinity, spot[1]);
    this.at.y = this.ground(spot[0], spot[1], grid);
    this.azimuth = azimuth;
    this.pitch = 0.04;
    this.speed.set(0, 0);
    this.rise = this.lift = this.haste = 0;
    this.keys.clear();
    this.on = true;
    this.hold();
    this.aim();
    return true;
  }

  leave(): void {
    this.on = false;
    this.keys.clear();
    this.stick.id = this.look.id = -1;
    this.stick.dx = this.stick.dy = 0;
    if (this.held) document.exitPointerLock();
  }

  /** nearest place in the open: with some room around it, and not in a walled-in yard */
  private free(grid: WalkGrid, x: number, z: number): [number, number] | null {
    for (let r = 0; r < 120; r += 0.75)
      for (let k = 0, n = Math.max(1, Math.round(r * 5)); k < n; k++) {
        const a = (k / n) * Math.PI * 2, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r;
        if (grid.clearOfPosts(px, pz) && grid.canWalk(px, pz) && grid.canWalk(px + 1, pz) && grid.canWalk(px - 1, pz) &&
            grid.canWalk(px, pz + 1) && grid.canWalk(px, pz - 1) && this.roomy(grid, px, pz)) return [px, pz];
      }
    return null;
  }
  private roomy(grid: WalkGrid, x: number, z: number): boolean {
    const seen = new Set<number>([0]);
    const open: Array<[number, number]> = [[0, 0]];
    for (let i = 0; i < open.length && open.length < 700; i++)
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const [p, q] = [open[i][0] + di, open[i][1] + dj], key = p * 4096 + q;
        if (seen.has(key) || !grid.canWalk(x + p * 1.5, z + q * 1.5)) continue;
        seen.add(key);
        open.push([p, q]);
      }
    return open.length >= 700;
  }

  update(dt: number): void {
    const grid = this.grid();
    if (!grid) return;
    const has = (...codes: string[]) => codes.some((c) => this.keys.has(c));
    let ahead = Number(has('KeyW', 'ArrowUp')) - Number(has('KeyS', 'ArrowDown')) - this.stick.dy;
    let aside = Number(has('KeyD')) - Number(has('KeyA')) + this.stick.dx;
    // the arrows turn, for those who walk with one hand
    this.azimuth += (Number(has('ArrowLeft')) - Number(has('ArrowRight'))) * 1.7 * dt;
    const push = Math.hypot(ahead, aside);
    if (push > 1) [ahead, aside] = [ahead / push, aside / push];
    const pace = has('ShiftLeft', 'ShiftRight') ? STROLL : PACE;
    const [sin, cos] = [Math.sin(this.azimuth), Math.cos(this.azimuth)];
    const to = new THREE.Vector2(-sin * ahead + cos * aside, -cos * ahead - sin * aside).multiplyScalar(pace);
    this.speed.lerp(to, 1 - Math.exp(-(push ? PUSH : SLIDE) * dt));

    for (let left = this.speed.length() * dt; left > 1e-5; left -= STEP) if (!this.go(grid, Math.min(left, STEP))) break;

    if (has('Space') && this.lift === 0) this.rise = 3.4;
    this.rise -= 9.8 * dt;
    this.lift = Math.max(0, this.lift + this.rise * dt);
    if (this.lift === 0) this.rise = 0;
    this.at.y += (this.ground(this.at.x, this.at.z, grid) - this.at.y) * (1 - Math.exp(-(11 + this.speed.length()) * dt));
    const fast = this.speed.length();
    // legs do not go any faster than this
    this.stride += Math.min(fast / 0.78, 3.6) * dt;
    this.sway += ((this.lift ? 0 : Math.min(1, fast / STROLL)) - this.sway) * Math.min(1, dt * 6);
    this.haste += (Math.min(1, fast / PACE) - this.haste) * Math.min(1, dt * 7);
    this.aim();
  }

  /** One short step along a wall rather than into it; false where there is no way on. */
  private go(grid: WalkGrid, far: number): boolean {
    const way = Math.atan2(this.speed.y, this.speed.x);
    const { x, z } = this.at;
    const free = (px: number, pz: number) => this.under(px, pz, this.at) ?? grid.canWalk(px, pz);
    for (const off of [0, 0.35, -0.35, 0.7, -0.7, 1.05, -1.05, 1.35, -1.35]) {
      const by = far * Math.cos(off), a = way + off;
      const [nx, nz] = [x + Math.cos(a) * by, z + Math.sin(a) * by];
      // an arm's length from walls, shoulders included
      if (!grid.clearOfPosts(nx, nz, this.at.y) || [-0.8, 0, 0.8].some((b) => !free(nx + Math.cos(a + b) * 0.4, nz + Math.sin(a + b) * 0.4)) || !free(nx, nz)) continue;
      this.at.x = nx;
      this.at.z = nz;
      return true;
    }
    this.speed.multiplyScalar(0.3);
    return false;
  }

  private aim(): void {
    const { camera, at } = this;
    camera.aspect = this.dom.clientWidth / Math.max(1, this.dom.clientHeight);
    // upright screens see as much of the street as wide ones
    camera.fov = THREE.MathUtils.radToDeg(camera.aspect < 1 ? Math.min(1.5, 2 * Math.atan(Math.tan(TALL / 2) / Math.sqrt(camera.aspect))) : TALL + (TALLER - TALL) * this.haste ** 2);
    camera.updateProjectionMatrix();
    const step = this.stride * Math.PI, bob = 1 + 1.1 * this.haste;
    const side = Math.sin(step) * 0.012 * this.sway * bob;
    camera.position.set(at.x + Math.cos(this.azimuth) * side, at.y + EYES + this.lift + Math.abs(Math.sin(step)) * 0.028 * this.sway * bob, at.z - Math.sin(this.azimuth) * side);
    camera.rotation.set(this.pitch, this.azimuth, 0, 'YXZ');
    camera.updateMatrixWorld();
  }
}

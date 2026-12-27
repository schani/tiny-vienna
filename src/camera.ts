import * as THREE from 'three';

export interface CameraState {
  target: THREE.Vector3;
  azimuth: number; // radians
  elevation: number; // radians
  zoom: number;
}

const MIN_ZOOM = 0.55;
const MAX_ZOOM = 80;
/** flights may go closer: the smallest statue is 9 cm tall */
const MAX_FLIGHT_ZOOM = 2500;

/**
 * Smooth, damped orthographic isometric camera controller inspired by Tiny Oslo:
 * - Left-drag pans along the ground plane
 * - Right-drag, Shift+drag, or Q/E orbits 360° smoothly
 * - Scroll wheel zooms smoothly
 * - flyTo() animates cleanly to any landmark postcard
 */
export class IsometricCameraController {
  readonly camera: THREE.OrthographicCamera;
  private dom: HTMLElement;
  private halfViewBase = 330; // base orthographic half-height in meters at zoom = 1

  private current: CameraState;
  private goal: CameraState;

  private isDragging = false;
  private dragMode: 'pan' | 'orbit' = 'pan';
  private lastX = 0;
  private lastY = 0;
  private downX = 0;
  private downY = 0;
  private movedDist = 0;
  private keys = new Set<string>();

  /** screen area covered by a card, in px from the left and the bottom; the view centres in what is left */
  readonly covered = { left: 0, bottom: 0 };
  private shift = { x: 0, y: 0 };

  /** size of the pixel raster */
  grid = { w: 1, h: 1 };

  /** how quickly the picture follows; slow for the tour */
  pace = 9.5;

  private keepIn: (x: number, z: number) => [number, number];
  onClick?: (clientX: number, clientY: number) => void;
  onDoubleClick?: (clientX: number, clientY: number) => void;
  onAzimuthChange?: (azimuthRad: number) => void;
  private shownAzimuth = NaN;

  constructor(dom: HTMLElement, keepIn: (x: number, z: number) => [number, number], private ground: (x: number, z: number) => number = () => 0) {
    this.dom = dom;
    this.keepIn = keepIn;

    this.camera = new THREE.OrthographicCamera();

    // Opening postcard view: looking slightly northwest across Staatsoper -> Kärntner Straße -> Stephansdom!
    this.current = {
      target: new THREE.Vector3(60, 0, -45),
      azimuth: THREE.MathUtils.degToRad(-38),
      elevation: THREE.MathUtils.degToRad(34),
      zoom: 1.08,
    };
    this.goal = {
      target: this.current.target.clone(),
      azimuth: this.current.azimuth,
      elevation: this.current.elevation,
      zoom: this.current.zoom,
    };

    this.aim(this.camera, this.current, this.shift);
    this.bindEvents();
  }

  flyTo(x: number, z: number, zoom = 1.65, azimuthDeg?: number, y = this.ground(x, z), elevationDeg?: number) {
    this.goal.target.set(x, y, z);
    this.goal.zoom = THREE.MathUtils.clamp(zoom, MIN_ZOOM, MAX_FLIGHT_ZOOM);
    if (elevationDeg !== undefined) this.goal.elevation = THREE.MathUtils.degToRad(elevationDeg);
    if (azimuthDeg !== undefined) {
      // turn the short way round
      const a = THREE.MathUtils.degToRad(azimuthDeg);
      this.goal.azimuth = a + Math.round((this.current.azimuth - a) / (Math.PI * 2)) * Math.PI * 2;
    }
  }

  /** puts the view centre back on the ground after panning */
  private settle() {
    this.goal.target.y = this.ground(this.goal.target.x, this.goal.target.z);
  }

  reset() {
    this.flyTo(60, -45, 1.08, -38);
    this.goal.elevation = THREE.MathUtils.degToRad(34);
  }

  /** ends a flight where it is */
  stay() {
    this.goal.target.copy(this.current.target);
    Object.assign(this.goal, { azimuth: this.current.azimuth, elevation: this.current.elevation, zoom: this.current.zoom });
  }

  zoomBy(factor: number) {
    this.goal.zoom = THREE.MathUtils.clamp(this.goal.zoom * factor, MIN_ZOOM, MAX_ZOOM);
  }

  rotateStep(deg = 45) {
    this.goal.azimuth += THREE.MathUtils.degToRad(deg);
  }

  get zoom() {
    return this.current.zoom;
  }
  get target(): THREE.Vector3 {
    return this.current.target;
  }
  get state(): Readonly<CameraState> {
    return this.current;
  }
  /** middle of the screen beside the view centre, in metres */
  get offset() {
    const perPixel = (this.halfViewBase * 2) / (this.dom.clientHeight * this.current.zoom);
    return { x: -this.shift.x * perPixel, y: -this.shift.y * perPixel };
  }
  /** what the camera shows right now */
  get view() {
    const { zoom, azimuth, elevation, target } = this.current;
    return { zoom, azimuth, elevation, x: target.x, z: target.z };
  }
  get elevation() {
    return this.goal.elevation;
  }

  toggleTilt() {
    const deg = THREE.MathUtils.radToDeg(this.goal.elevation);
    this.goal.elevation = THREE.MathUtils.degToRad(deg < 42 ? 52 : 34);
  }

  update(dt: number) {
    // Keyboard orbit & pan
    const rotSpeed = 1.35 * dt;
    if (this.keys.has('KeyQ')) this.goal.azimuth -= rotSpeed;
    if (this.keys.has('KeyE')) this.goal.azimuth += rotSpeed;

    const panSpeed = (220 / this.current.zoom) * dt;
    const forwardX = -Math.sin(this.current.azimuth);
    const forwardZ = -Math.cos(this.current.azimuth);
    const rightX = Math.cos(this.current.azimuth);
    const rightZ = -Math.sin(this.current.azimuth);

    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) {
      this.goal.target.x += forwardX * panSpeed;
      this.goal.target.z += forwardZ * panSpeed;
    }
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) {
      this.goal.target.x -= forwardX * panSpeed;
      this.goal.target.z -= forwardZ * panSpeed;
    }
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) {
      this.goal.target.x += rightX * panSpeed;
      this.goal.target.z += rightZ * panSpeed;
    }
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) {
      this.goal.target.x -= rightX * panSpeed;
      this.goal.target.z -= rightZ * panSpeed;
    }

    if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight'].some((c) => this.keys.has(c))) this.settle();

    [this.goal.target.x, this.goal.target.z] = this.keepIn(this.goal.target.x, this.goal.target.z);

    this.follow(this.current, this.shift, dt);
    this.aim(this.camera, this.current, this.shift);
    if (this.current.azimuth === this.shownAzimuth) return;
    this.shownAzimuth = this.current.azimuth;
    this.onAzimuthChange?.(this.shownAzimuth);
  }

  /** moves a view towards the goal, and onto it at the end */
  private follow(s: CameraState, shift: { x: number; y: number }, dt: number) {
    const { goal, covered } = this;
    const k = 1 - Math.exp(-this.pace * dt);
    s.target.lerp(goal.target, k);
    s.azimuth += (goal.azimuth - s.azimuth) * k;
    s.elevation += (goal.elevation - s.elevation) * k;
    s.zoom += (goal.zoom - s.zoom) * k;
    if (Math.abs(goal.azimuth - s.azimuth) < 3e-4) s.azimuth = goal.azimuth;
    if (Math.abs(goal.elevation - s.elevation) < 3e-4) s.elevation = goal.elevation;
    if (Math.abs(goal.zoom - s.zoom) < 3e-4 * s.zoom) s.zoom = goal.zoom;
    shift.x += (covered.left / 2 - shift.x) * k;
    shift.y += (covered.bottom / 2 - shift.y) * k;
  }

  /** Aims `camera` where the view will be in `ahead` seconds, with `margin` grid pixels more on each side. */
  foresee(camera: THREE.OrthographicCamera, ahead: number, margin: number): CameraState {
    const s = { ...this.current, target: this.current.target.clone() };
    const shift = { ...this.shift };
    this.follow(s, shift, ahead);
    this.aim(camera, s, shift, margin);
    return s;
  }

  /** The view centre keeps to a raster of whole pixels fixed to the city, so that still things do not shimmer and one picture can slide over another. */
  private aim(camera: THREE.OrthographicCamera, s: CameraState, shift: { x: number; y: number }, margin = 0) {
    const { clientWidth: w, clientHeight: h } = this.dom;
    const aspect = w / Math.max(1, h);
    camera.left = -this.halfViewBase * aspect;
    camera.right = this.halfViewBase * aspect;
    camera.top = this.halfViewBase;
    camera.bottom = -this.halfViewBase;
    camera.near = -1500;
    camera.far = 2500;
    camera.zoom = s.zoom;

    const [sinA, cosA, sinE, cosE] = [Math.sin(s.azimuth), Math.cos(s.azimuth), Math.sin(s.elevation), Math.cos(s.elevation)];
    const back = new THREE.Vector3(cosE * sinA, sinE, cosE * cosA);
    const right = new THREE.Vector3(cosA, 0, -sinA);
    const up = new THREE.Vector3(-sinE * sinA, cosE, -sinE * cosA);
    const { w: gw, h: gh } = this.grid;
    const at = s.target.clone();
    for (const [axis, pitch] of [[right, (this.halfViewBase * 2 * aspect) / (gw * s.zoom)], [up, (this.halfViewBase * 2) / (gh * s.zoom)]] as const) {
      const along = s.target.dot(axis);
      at.addScaledVector(axis, Math.round(along / pitch) * pitch - along);
    }
    camera.position.copy(at).addScaledVector(back, 720);
    camera.lookAt(at);
    const [px, py] = [w / gw, h / gh];
    camera.setViewOffset(w, h, (-Math.round(shift.x / px) - margin) * px, (Math.round(shift.y / py) - margin) * py, w + 2 * margin * px, h + 2 * margin * py);
    camera.updateMatrixWorld();
  }

  private bindEvents() {
    this.dom.addEventListener('contextmenu', (e) => e.preventDefault());

    this.dom.addEventListener('pointerdown', (e) => {
      this.isDragging = true;
      this.dragMode = e.button === 2 || e.shiftKey ? 'orbit' : 'pan';
      this.lastX = e.clientX;
      this.lastY = e.clientY;
      this.downX = e.clientX;
      this.downY = e.clientY;
      this.movedDist = 0;
      this.dom.setPointerCapture(e.pointerId);
    });

    this.dom.addEventListener('pointermove', (e) => {
      if (!this.isDragging) return;
      const dx = e.clientX - this.lastX;
      const dy = e.clientY - this.lastY;
      this.movedDist += Math.hypot(dx, dy);
      this.lastX = e.clientX;
      this.lastY = e.clientY;

      if (this.dragMode === 'orbit') {
        this.goal.azimuth -= dx * 0.0065;
        this.goal.elevation = THREE.MathUtils.clamp(
          this.goal.elevation + dy * 0.005,
          THREE.MathUtils.degToRad(22),
          THREE.MathUtils.degToRad(68)
        );
      } else {
        // Screen-space meters per pixel for orthographic camera
        const metersPerPx = (this.halfViewBase * 2) / (this.dom.clientHeight * this.current.zoom);
        const sinE = Math.max(0.35, Math.sin(this.current.elevation));
        const rightX = Math.cos(this.current.azimuth);
        const rightZ = -Math.sin(this.current.azimuth);
        const fwdX = -Math.sin(this.current.azimuth);
        const fwdZ = -Math.cos(this.current.azimuth);

        this.goal.target.x += (-dx * rightX + (dy / sinE) * fwdX) * metersPerPx;
        this.goal.target.z += (-dx * rightZ + (dy / sinE) * fwdZ) * metersPerPx;
        this.settle();
      }
    });

    this.dom.addEventListener('pointerup', (e) => {
      if (!this.isDragging) return;
      this.isDragging = false;
      this.dom.releasePointerCapture(e.pointerId);
      if (this.movedDist < 6 && e.button === 0) {
        this.onClick?.(this.downX, this.downY);
      }
    });

    this.dom.addEventListener('dblclick', (e) => this.onDoubleClick?.(e.clientX, e.clientY));

    this.dom.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        const factor = Math.exp(-e.deltaY * 0.0014);
        this.zoomBy(factor);
      },
      { passive: false }
    );

    window.addEventListener('keydown', (e) => {
      this.keys.add(e.code);
      if (e.code === 'Equal' || e.code === 'NumpadAdd') this.zoomBy(1.22);
      if (e.code === 'Minus' || e.code === 'NumpadSubtract') this.zoomBy(1 / 1.22);
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
  }
}

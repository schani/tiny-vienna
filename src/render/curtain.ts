import * as THREE from 'three';

/**
 * What the last pictures tell about what cannot be seen in the next. Most of a city stands behind something: every few frames the farthest
 * and the nearest depth of each block of the picture are read back, without waiting for them. What lies wholly behind them, allowing for how far
 * the walker has come since, is hidden. To be taken before anything is drawn that moves by itself.
 */

/** dots to a block; metres in front of or behind what hides it that make no difference */
const BLOCK = 32, SLACK = 0.25;
/** frames from one look to the next; and blocks around one that may matter once somebody has moved */
const PAUSE = 3, REACH = 7;
/** Reading waits until the driver has done all it was given: frames to wait at most after it took more than so many milliseconds. */
const LONGEST = 240, SLOW = 5;
/** a floor 1.6 m below the eye: how much one over the distance changes from block to block, times what a block is wide one metre away; with some to spare */
const SLOPE = 0.8;

const BLOCKS = /* glsl */ `
precision highp float;
uniform highp sampler2D uDepth;
layout( location = 0 ) out vec4 most;
void main() {
  ivec2 from = ivec2( gl_FragCoord.xy ) * ${BLOCK}, end = min( from + ${BLOCK}, textureSize( uDepth, 0 ) );
  float far = 0.0, near = 1.0;
  for ( int y = from.y; y < end.y; y ++ ) for ( int x = from.x; x < end.x; x ++ ) {
    float d = texelFetch( uDepth, ivec2( x, y ), 0 ).r;
    far = max( far, d );
    near = min( near, d );
  }
  most = vec4( far, near, 0.0, 0.0 );
}`;

/** how one looked when a picture was taken */
class Look {
  readonly view = new THREE.Matrix4();
  readonly eye = new THREE.Vector3();
  /** screen halves per unit to the side, one unit ahead */
  wide = 1;
  high = 1;
  set(camera: THREE.PerspectiveCamera): void {
    this.view.copy(camera.matrixWorldInverse);
    this.eye.setFromMatrixPosition(camera.matrixWorld);
    this.wide = camera.projectionMatrix.elements[0];
    this.high = camera.projectionMatrix.elements[5];
  }
  like(camera: THREE.PerspectiveCamera): boolean {
    return this.wide === camera.projectionMatrix.elements[0] && this.high === camera.projectionMatrix.elements[5] && this.view.elements.every((v, i) => Math.abs(v - camera.matrixWorldInverse.elements[i]) < 1e-5);
  }
}

export class Curtain {
  private readonly material = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: 'in vec3 position;\nvoid main() { gl_Position = vec4( position.xy * 2.0, 0.0, 1.0 ); }', fragmentShader: BLOCKS, depthTest: false, depthWrite: false, uniforms: { uDepth: { value: null } } });
  private readonly sheet = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.material);
  private readonly scene = new THREE.Scene();
  private readonly flat = new THREE.Camera();
  private target: THREE.WebGLRenderTarget | null = null;
  private buffer: WebGLBuffer | null = null;
  private coming: WebGLSync | null = null;
  private raw = new Float32Array(0);
  private wait = 0;
  private pause = PAUSE;
  /** the picture on its way, and the one that has come */
  private asked = new Look();
  private had = new Look();
  /** what it was asked for: shapes may have come since */
  private askedFor = '';
  private known = false;
  private columns = 0;
  private rows = 0;
  /** blocks across the picture, which may end within one */
  private across = 1;
  private up = 1;
  /** metres ahead: the farthest and nearest in each block, and up to where things can show now */
  private far = new Float32Array(0);
  private near = new Float32Array(0);
  private open = new Float32Array(0);
  private moved = -1;
  private still = false;
  /** rises whenever it may hide something else */
  version = 0;

  constructor(private readonly renderer: THREE.WebGLRenderer) {
    this.sheet.frustumCulled = false;
    this.scene.add(this.sheet);
  }

  /** what it draws with, for having the program made beforehand */
  get pass(): [THREE.Scene, THREE.Mesh, THREE.Camera, THREE.Material[], THREE.WebGLRenderTarget] {
    return [this.scene, this.sheet, this.flat, [this.material], new THREE.WebGLRenderTarget(1, 1, { type: THREE.FloatType, depthBuffer: false })];
  }

  /** Looks at the depths in `frame`; `shapes`: tells which there are. */
  take(frame: THREE.WebGLRenderTarget, camera: THREE.PerspectiveCamera, shapes: string): void {
    const { renderer } = this;
    if (this.coming || --this.wait > 0 || !renderer.extensions.has('EXT_color_buffer_float')) return;
    if (this.known && this.askedFor === shapes && this.had.like(camera)) return;
    this.wait = this.pause;
    this.askedFor = shapes;
    const [w, h] = [Math.ceil(frame.width / BLOCK), Math.ceil(frame.height / BLOCK)], gl = renderer.getContext() as WebGL2RenderingContext;
    if (this.target?.width !== w || this.target.height !== h) {
      this.target?.dispose();
      this.target = new THREE.WebGLRenderTarget(w, h, { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false });
      this.raw = new Float32Array(w * h * 4);
      this.buffer ??= gl.createBuffer();
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, this.buffer);
      gl.bufferData(gl.PIXEL_PACK_BUFFER, this.raw.byteLength, gl.STREAM_READ);
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
      this.known = false;
    }
    [this.across, this.up] = [frame.width / BLOCK, frame.height / BLOCK];
    this.asked.set(camera);
    const { near, far } = camera, was = renderer.getRenderTarget();
    this.range = [near, far];
    this.material.uniforms.uDepth.value = frame.depthTexture;
    renderer.setRenderTarget(this.target);
    renderer.render(this.scene, this.flat);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, this.buffer);
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.FLOAT, 0);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
    this.coming = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    renderer.setRenderTarget(was);
  }
  private range = [0.1, 1000];

  /** Nothing is known any more: another place, or indoors. */
  drop(): void {
    if (this.known) this.version++;
    this.known = false;
    this.askedFor = '';
  }

  /** A new frame: takes in what has come, and allows for the way from there to here. `calm`: nothing else is on its way to the driver. */
  behold(camera: THREE.PerspectiveCamera, calm: boolean): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (calm && this.coming && gl.getSyncParameter(this.coming, gl.SYNC_STATUS) === gl.SIGNALED) {
      gl.deleteSync(this.coming);
      this.coming = null;
      const start = performance.now();
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, this.buffer);
      gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, this.raw);
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
      this.pause = performance.now() - start > SLOW ? Math.min(LONGEST, this.pause * 4) : Math.max(PAUSE, this.pause >> 1);
      const { width, height } = this.target!, [n, f] = this.range, ahead = (d: number) => (d >= 1 ? Infinity : (n * f) / (f - d * (f - n)));
      if (this.far.length !== width * height) [this.far, this.near, this.open] = [0, 1, 2].map(() => new Float32Array(width * height)) as [Float32Array<ArrayBuffer>, Float32Array<ArrayBuffer>, Float32Array<ArrayBuffer>];
      for (let i = 0; i < this.far.length; i++) [this.far[i], this.near[i]] = [ahead(this.raw[i * 4]), ahead(this.raw[i * 4 + 1])];
      [this.columns, this.rows] = [width, height];
      [this.had, this.asked] = [this.asked, this.had];
      this.known = this.askedFor !== '';
      this.moved = -1;
    }
    if (!this.known) return;
    const e = camera.matrixWorld.elements, { eye } = this.had, still = this.had.like(camera), moved = still ? 0 : Math.hypot(e[12] - eye.x, e[13] - eye.y, e[14] - eye.z) + 0.03;
    if (moved > 3) return this.drop();
    if (this.moved >= 0 && still === this.still && Math.abs(moved - this.moved) < 0.005) return;
    [this.moved, this.still] = [moved, still];
    this.version++;
    this.spread(moved);
  }

  /**
   * From `moved` metres to the side an edge gives way to what is behind it, and nobody knows how far that goes on: around every edge all is open, as far as it can
   * have shifted. Elsewhere a block hides no more than those around it do that could come in its place.
   */
  private spread(moved: number): void {
    const { far, near, open, columns, rows } = this;
    open.set(far);
    if (!moved) return;
    // blocks that something one metre away shifts by; a step ahead counts at the edges of the picture as well
    const focal = Math.max((this.had.wide * this.across) / 2, (this.had.high * this.up) / 2), shift = 1.5 * moved * focal;
    // a floor or a wall that runs away from the eye changes that much within a block, by one over its distance; more is an edge
    const steep = SLOPE / focal;
    const edge = (i: number, j: number) => 1 / near[i] - 1 / far[j] > steep;
    for (let y = 0; y < rows; y++) for (let x = 0; x < columns; x++) {
      const i = y * columns + x, r = Math.min(REACH, Math.ceil(shift / near[i]));
      let most = edge(i, i) ? Infinity : far[i];
      // between two blocks: the nearer one's back to the other's front
      if (x + 1 < columns && 1 / far[i] - 1 / near[i + 1] > steep) most = Infinity;
      if (x && 1 / far[i] - 1 / near[i - 1] > steep) most = Infinity;
      if (y + 1 < rows && 1 / far[i] - 1 / near[i + columns] > steep) most = Infinity;
      if (y && 1 / far[i] - 1 / near[i - columns] > steep) most = Infinity;
      for (let b = Math.max(0, y - r); b <= Math.min(rows - 1, y + r); b++) for (let k = b * columns + Math.max(0, x - r), end = b * columns + Math.min(columns - 1, x + r); k <= end; k++) if (open[k] < most) open[k] = most;
    }
  }

  /** Whether a box in the world, by its middle and half its size, is hidden. */
  hides(x: number, y: number, z: number, hx: number, hy: number, hz: number): boolean {
    if (!this.known) return false;
    const e = this.had.view.elements;
    const ahead = -(e[2] * x + e[6] * y + e[10] * z + e[14]), deep = Math.abs(e[2]) * hx + Math.abs(e[6]) * hy + Math.abs(e[10]) * hz, n = ahead - deep, f = ahead + deep;
    if (n < 1) return false;
    const u = e[0] * x + e[4] * y + e[8] * z + e[12], w = Math.abs(e[0]) * hx + Math.abs(e[4]) * hy + Math.abs(e[8]) * hz;
    const v = e[1] * x + e[5] * y + e[9] * z + e[13], t = Math.abs(e[1]) * hx + Math.abs(e[5]) * hy + Math.abs(e[9]) * hz;
    const { wide, high, columns, rows, open, across, up } = this.at();
    let l = Math.floor((((u - w) / (u - w > 0 ? f : n)) * wide * 0.5 + 0.5) * across), r = Math.floor((((u + w) / (u + w > 0 ? n : f)) * wide * 0.5 + 0.5) * across);
    let b = Math.floor((((v - t) / (v - t > 0 ? f : n)) * high * 0.5 + 0.5) * up), o = Math.floor((((v + t) / (v + t > 0 ? n : f)) * high * 0.5 + 0.5) * up);
    if (this.still) {
      // what was outside still is
      [l, b, r, o] = [Math.max(0, l), Math.max(0, b), Math.min(columns - 1, r), Math.min(rows - 1, o)];
    } else if (l < 0 || b < 0 || r >= columns || o >= rows) return false;
    for (let k = b; k <= o; k++) for (let i = k * columns + l, end = k * columns + r; i <= end; i++) if (open[i] > n - SLACK) return false;
    return true;
  }
  private at() {
    return { wide: this.had.wide, high: this.had.high, columns: this.columns, rows: this.rows, open: this.open, across: this.across, up: this.up };
  }
}

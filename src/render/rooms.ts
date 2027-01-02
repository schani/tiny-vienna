import { showArt } from '../geometry/shopArt';
import { drawShopFolk, shopFolk } from '../geometry/shopFolk';
import { interiorRevision } from './interiorShader';
import { G } from './shading';
import * as THREE from 'three';
import type { Pass } from './cumulus';

/**
 * What is seen through shop windows on foot. To follow a line of sight through a furnished room costs more than anything else in a street.
 * So it is done for every second dot of the frame, as on a chess board, which makes a picture of nothing but the rooms, half as wide as
 * the frame. When the panes are drawn into the frame, each second dot finds its own there, and those between take theirs from the four
 * beside them. Frames, edges and reflections keep all dots.
 * And of that picture only every second row is new, the even and the odd ones by turns. The others are taken from the picture before:
 * the new rows tell how far off things are there, so where they were in it.
 */
export const roomView = {
  /** while the picture is made the depths of the frame, so that no hidden pane is worked out; afterwards the picture */
  uSeen: { value: null as THREE.Texture | null },
  /** 0: no picture, 1: it is being made, 2: it is there; which rows are being made, 2 more where a picture has not the digits to tell how far off things are */
  uSeenAs: { value: new THREE.Vector2() },
};

const rooms = new WeakSet<THREE.Material>();
export const isRoom = (m: THREE.Mesh): boolean => !Array.isArray(m.material) && rooms.has(m.material);
export const roomy = (mat: THREE.Material): void => void rooms.add(mat);

export const SEEN = /* glsl */ `
uniform highp sampler2D uSeen;
uniform vec2 uSeenAs;
/** the dot of the frame that is worked out here for the picture */
ivec2 sDot() { return 2 * ivec2( gl_FragCoord.xy ) + ( int( uSeenAs.y ) & 1 ); }
/** number of the shop and how far off what one sees there is, in one */
float sMark( float mine, float far ) { return uSeenAs.y > 1.5 ? mine : mine + min( far, 127.0 ) / 128.0; }
/** what the picture holds for a dot of the frame that has been worked out, if it shows the shop with this number */
vec4 sPick( ivec2 i, float mine ) {
  vec4 c = texelFetch( uSeen, ivec2( i.x >> 1, i.y ), 0 );
  return c.a == mine ? vec4( c.rgb, 1.0 ) : vec4( 0.0 );
}
/** what the picture shows of the shop with this number; w: 0 if nothing */
vec4 sSeen( float mine ) {
  ivec2 i = ivec2( gl_FragCoord.xy ), o = ivec2( 1, 0 );
  bool own = ( ( i.x ^ i.y ) & 1 ) == 0;
  if ( own ) {
    vec4 c = sPick( i, mine );
    if ( c.w > 0.0 ) return c;
  }
  // at an edge the dot itself may have been hidden, those across it were not
  vec4 a = sPick( i + ( own ? ivec2( - 1, - 1 ) : - o.xy ), mine ), b = sPick( i + ( own ? ivec2( 1, 1 ) : o.xy ), mine );
  vec4 c = sPick( i + ( own ? ivec2( - 1, 1 ) : - o.yx ), mine ), d = sPick( i + ( own ? ivec2( 1, - 1 ) : o.yx ), mine );
  vec4 sum = a + b + c + d;
  if ( sum.w > 3.5 ) {
    // along an edge, not across it
    float e = dot( abs( a.rgb - b.rgb ), vec3( 1.0 ) ), f = dot( abs( c.rgb - d.rgb ), vec3( 1.0 ) );
    sum = e < 0.7 * f ? a + b : f < 0.7 * e ? c + d : sum;
  }
  return sum.w > 0.0 ? vec4( sum.rgb / sum.w, 1.0 ) : vec4( 0.0 );
}
`;

/** the new rows and the picture before make the picture */
const JOIN = /* glsl */ `
precision highp float;
precision highp int;
uniform highp sampler2D uNew, uOld;
uniform mat4 uBack, uWas;
uniform vec3 uEye;
uniform vec2 uFrame;
uniform float uOdd, uKnown, uStill, uPatch;
layout( location = 0 ) out vec4 result;
void main() {
  ivec2 i = ivec2( gl_FragCoord.xy );
  int odd = int( uOdd ), row = i.y & 1;
  if ( row == odd ) {
    vec4 c = texelFetch( uNew, ivec2( i.x, i.y >> 1 ), 0 );
    result = vec4( c.rgb, floor( c.a ) );
    return;
  }
  if ( uPatch > 0.5 ) discard;
  // the four new ones across the corners of this one
  int low = ( i.y - 1 - odd ) >> 1, left = i.x - 1 + row;
  ivec2 last = textureSize( uNew, 0 ) - 1;
  vec4 four[ 4 ];
  float mine = 0.0, off = 128.0;
  for ( int k = 0; k < 4; k ++ ) {
    four[ k ] = texelFetch( uNew, clamp( ivec2( left + ( k & 1 ), low + ( k >> 1 ) ), ivec2( 0 ), last ), 0 );
    float far = fract( four[ k ].a );
    if ( four[ k ].a >= 1.0 && far < off ) { off = far; mine = floor( four[ k ].a ); }
  }
  if ( mine == 0.0 ) { result = vec4( 0.0 ); return; }
  vec3 least = vec3( 1e9 ), most = vec3( 0.0 ), sum = vec3( 0.0 );
  float n = 0.0;
  for ( int k = 0; k < 4; k ++ ) if ( floor( four[ k ].a ) == mine ) { vec3 c = four[ k ].rgb; least = min( least, c ); most = max( most, c ); sum += c; n += 1.0; }
  result = vec4( sum / n, mine );
  if ( uKnown < 0.5 ) return;
  // where that was in the picture before
  vec4 to = uBack * vec4( ( vec2( float( 2 * i.x + row ), float( i.y ) ) + 0.5 ) / uFrame * 2.0 - 1.0, 1.0, 1.0 );
  vec4 was = uWas * vec4( uEye + normalize( to.xyz / to.w - uEye ) * off * 128.0, 1.0 );
  vec2 q = ( was.xy / was.w * 0.5 + 0.5 ) * uFrame;
  if ( was.w <= 0.0 || any( lessThan( q, vec2( 0.0 ) ) ) || any( greaterThanEqual( q, uFrame ) ) ) return;
  int y = int( q.y );
  float x = ( q.x - 0.5 - float( y & 1 ) ) * 0.5;
  // what has not moved is taken as it is
  if ( uStill > 0.5 ) { x = float( i.x ); y = i.y; }
  int x0 = int( floor( x ) ), end = textureSize( uOld, 0 ).x - 1;
  vec4 a = texelFetch( uOld, ivec2( clamp( x0, 0, end ), y ), 0 ), b = texelFetch( uOld, ivec2( clamp( x0 + 1, 0, end ), y ), 0 );
  float wa = a.a == mine ? 1.0 - fract( x ) : 0.0, wb = b.a == mine ? fract( x ) : 0.0;
  if ( wa + wb < 0.01 ) return;
  vec3 old = ( a.rgb * wa + b.rgb * wb ) / ( wa + wb );
  if ( uStill < 0.5 ) { vec3 more = 0.25 * ( most - least ) + 0.01; old = clamp( old, least - more, most + more ); }
  result.rgb = max( old, vec3( 0.0 ) );
}`;

export class RoomView {
  /** Visible skin, clothes and hair, with the same alternating projection as fresh. */
  private figures: THREE.WebGLRenderTarget | null = null;
  /** every second row, new */
  private fresh: THREE.WebGLRenderTarget | null = null;
  /** the picture and the one before */
  private pictures: THREE.WebGLRenderTarget[] = [];
  private odd = 0;
  private known = false;
  private fine = true;
  private stillFrames = 0;
  private lastState = '';
  private cloudKey = '';
  private refreshLeft = 0;
  private band = 0;
  private figuresOdd = -1;
  private readonly eye = new THREE.Vector3();
  private readonly was = new THREE.Matrix4();
  private readonly now = new THREE.Matrix4();
  private readonly lens = new THREE.Matrix4();
  private readonly joint = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    vertexShader: 'void main() { gl_Position = vec4( position.xy * 2.0, 0.0, 1.0 ); }',
    fragmentShader: JOIN,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    uniforms: {
      uNew: { value: null }, uOld: { value: null }, uBack: { value: new THREE.Matrix4() }, uWas: { value: this.was }, uEye: { value: new THREE.Vector3() }, uFrame: { value: new THREE.Vector2() },
      uOdd: { value: 0 }, uKnown: { value: 0 }, uStill: { value: 0 }, uPatch: { value: 0 },
    },
  });
  private readonly sheet = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.joint);
  private readonly flat = new THREE.Camera();

  constructor(private readonly renderer: THREE.WebGLRenderer) {
    this.sheet.frustumCulled = false;
  }

  /** `paint` draws the panes that may be in view. Afterwards, until `done`, they show the picture. */
  make(frame: THREE.WebGLRenderTarget, camera: THREE.PerspectiveCamera, state: string, panes: THREE.Mesh[], paint: (to: THREE.WebGLRenderTarget) => void): void {
    const { renderer } = this, u = this.joint.uniforms;
    const [w, h, rows] = [Math.ceil(frame.width / 2), frame.height, Math.ceil(frame.height / 2)];
    if (this.fresh?.width !== w || this.fresh.height !== rows || this.pictures[0].height !== h) {
      this.drop();
      const plain = { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter };
      // number and distance need more digits than half a float has; phones without them make do with the new rows
      this.fine = renderer.extensions.has('EXT_color_buffer_float');
      this.fresh = new THREE.WebGLRenderTarget(w, rows, { ...plain, type: this.fine ? THREE.FloatType : THREE.HalfFloatType });
      this.pictures = [0, 1].map(() => new THREE.WebGLRenderTarget(w, h, { ...plain, type: THREE.HalfFloatType, depthBuffer: false }));
    }
    this.now.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    state += `|${interiorRevision}|${showArt(camera, panes)}`;
    const still = this.known && this.fine && state === this.lastState && this.now.elements.every((v, i) => Math.abs(v - this.was.elements[i]) < 1e-7);
    this.lastState = state;
    if (still) this.stillFrames++;
    else {
      this.stillFrames = 0;
      this.refreshLeft = 0;
      this.band = 0;
      this.figuresOdd = -1;
    }

    // Once both parities have been rendered for a still camera and unchanged light, only cloud shadow drift can change a shop interior.
    // Reuse the finished picture while cloud light is steady; when a cloud edge passes, sweep 1/6th of the screen per frame in place.
    const BANDS = 6;
    const patch = this.stillFrames >= 2;
    this.eye.setFromMatrixPosition(camera.matrixWorld);
    const sun = G.gRoomSun.value, veil = G.gVeil.value;
    let cloudKey = '0';
    if (sun.r + sun.g + sun.b > 0.002) {
      if (veil.w > 0.5) {
        const at = veil.x + veil.y * this.eye.x + veil.z * this.eye.z;
        const span = 50 * Math.hypot(veil.y, veil.z);
        if (at - span >= 1) cloudKey = '1';
        else if (at + span <= 0.04) cloudKey = 'm';
        else cloudKey = `v${Math.round(THREE.MathUtils.clamp(at, 0.04, 1) * 150)},${Math.round(veil.y * 4000)},${Math.round(veil.z * 4000)}`;
      } else if (G.gClouds.value > 0.01) {
        cloudKey = `c${Math.round(G.gClouds.value * 100)},${Math.round(G.gDrift.value.x * 1.5)},${Math.round(G.gDrift.value.y * 1.5)}`;
      } else {
        cloudKey = '1';
      }
    }
    let band = 0;
    if (patch) {
      if (cloudKey !== this.cloudKey) {
        this.cloudKey = cloudKey;
        this.refreshLeft = BANDS * 2;
      }
      if (this.refreshLeft <= 0) {
        roomView.uSeen.value = this.pictures[1].texture;
        roomView.uSeenAs.value.x = 2;
        return;
      }
      band = this.band;
      this.band = (this.band + 1) % (BANDS * 2);
      this.refreshLeft--;
    } else {
      this.cloudKey = cloudKey;
      this.refreshLeft = 0;
    }
    const odd = patch ? (band >= BANDS ? 1 : 0) : (this.odd = 1 - this.odd);
    const e = camera.projectionMatrix.elements;
    roomView.uSeen.value = frame.depthTexture;
    roomView.uSeenAs.value.set(1, odd + (this.fine ? 0 : 2));
    // each new dot stands exactly where its own is in the frame, which may be an odd number of dots wide or high
    this.lens.copy(camera.projectionMatrix);
    for (const [k, size, half] of [[0, frame.width, w], [5, h, rows]]) {
      const part = size / (2 * half);
      e[k] *= part;
      e[8 + k / 5] = e[8 + k / 5] * part + (part - 1 + (0.5 - odd) / half) * e[11];
    }
    const y0 = patch ? Math.floor(((band % BANDS) * rows) / BANDS) : 0;
    const y1 = patch ? Math.floor((((band % BANDS) + 1) * rows) / BANDS) : rows;
    if (patch) {
      this.fresh.scissorTest = true;
      this.fresh.scissor.set(0, y0, w, y1 - y0);
    } else this.fresh.scissorTest = false;
    // The six successive bands share a camera, light state and parity. Reuse the same visibility
    // buffer for all six instead of transforming every triangle again for each narrow strip.
    if (shopFolk.uShopFolkHere.value) {
      if (!patch || !this.figures || this.figuresOdd !== odd) {
        this.figures ??= new THREE.WebGLRenderTarget(w, rows, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
        drawShopFolk(renderer, camera, panes, this.figures);
        this.figuresOdd = odd;
      } else {
        shopFolk.uShopFolk.value = this.figures.texture;
      }
    }
    renderer.setRenderTarget(this.fresh);
    renderer.clear();
    paint(this.fresh);
    this.fresh.scissorTest = false;
    camera.projectionMatrix.copy(this.lens);

    if (patch) {
      // pictures[1] is the last finished complete picture; overwrite only row == odd in the active band (uOld is unused -> no feedback loop)
      const current = this.pictures[1];
      const py0 = y0 * 2, py1 = Math.min(h, y1 * 2);
      current.scissorTest = true;
      current.scissor.set(0, py0, w, py1 - py0);
      u.uNew.value = this.fresh.texture;
      u.uOld.value = null;
      u.uOdd.value = odd;
      u.uPatch.value = 1;
      renderer.setRenderTarget(current);
      renderer.render(this.sheet, this.flat);
      current.scissorTest = false;
      roomView.uSeen.value = current.texture;
      roomView.uSeenAs.value.x = 2;
      return;
    }

    const [picture, before] = this.pictures;
    u.uNew.value = this.fresh.texture;
    u.uOld.value = before.texture;
    u.uBack.value.copy(this.now).invert();
    u.uEye.value.setFromMatrixPosition(camera.matrixWorld);
    u.uFrame.value.set(frame.width, h);
    u.uOdd.value = odd;
    u.uKnown.value = this.known && this.fine ? 1 : 0;
    u.uStill.value = still ? 1 : 0;
    u.uPatch.value = 0;
    renderer.setRenderTarget(picture);
    renderer.render(this.sheet, this.flat);
    this.was.copy(this.now);
    this.known = true;
    this.pictures.reverse();
    roomView.uSeen.value = picture.texture;
    roomView.uSeenAs.value.x = 2;
  }

  done(): void {
    roomView.uSeen.value = null;
    roomView.uSeenAs.value.x = 0;
  }

  /** what it draws with, for having the program made beforehand */
  get pass(): Pass {
    const scene = new THREE.Scene();
    scene.add(this.sheet);
    return [scene, this.sheet, this.flat, [this.joint], new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false })];
  }

  /** whether its offscreen targets are currently allocated */
  get allocated(): boolean {
    return !!this.fresh || !!this.figures || this.pictures.length > 0;
  }

  /** not needed on the map */
  drop(): void {
    this.done();
    this.figures?.dispose();
    this.figures = null;
    shopFolk.uShopFolk.value = null;
    this.fresh?.dispose();
    for (const t of this.pictures) t.dispose();
    this.fresh = null;
    this.pictures = [];
    this.known = false;
    this.stillFrames = 0;
    this.lastState = '';
    this.cloudKey = '';
    this.refreshLeft = 0;
    this.band = 0;
    this.figuresOdd = -1;
  }
}

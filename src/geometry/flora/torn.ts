import * as THREE from 'three';
import { mark } from '../../render/shading';
import { history, HISTORY } from '../../render/breeze';

/**
 * Leaves that a hard gust tears off the trees near the eye. Each has its turn every few seconds and flies only if the wind blows hard enough
 * at its place at that moment; where it is follows from the time alone, so nothing has to be remembered.
 */
const TREES = 8, EACH = 14, TURN = 8;

export class Torn extends THREE.Mesh<THREE.InstancedBufferGeometry, THREE.MeshStandardMaterial> {
  private readonly trees = new Int32Array(TREES).fill(-1);
  private readonly crown = new THREE.InstancedBufferAttribute(new Float32Array(TREES * EACH * 4), 4);
  private readonly tint = new THREE.InstancedBufferAttribute(new Float32Array(TREES * EACH * 4), 4);
  constructor(uTurn: { value: number }) {
    const g = new THREE.InstancedBufferGeometry(), mat = new THREE.MeshStandardMaterial({ roughness: 0.8, side: THREE.DoubleSide });
    g.setAttribute('position', new THREE.Float32BufferAttribute([-0.62, 0, -1, 0.62, 0, -1, 0.62, 0, 1, -0.62, 0, 1], 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    g.instanceCount = 0;
    mark(mat, 'G_CLEAN', 'G_NO_SNOW');
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, history, { uTurn });
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>
// middle of the crown and how far it reaches; colour, and half its height
attribute vec4 aCrown, aTint;
uniform float gTime, gWind, uTurn;
varying vec3 vTone;
varying vec2 vLeaf;
${HISTORY}
float hash( float n ) { return fract( sin( n * 12.9898 ) * 43758.5453 ); }`)
        .replace('#include <beginnormal_vertex>', `
  float mine = float( gl_InstanceID ), luck = hash( mine * 1.7 + 0.3 ), turn_ = gTime / ${TURN}.0 + luck, cell_ = floor( turn_ ), since = ( turn_ - cell_ ) * ${TURN}.0;
  vec3 dice = vec3( hash( mine + cell_ * 3.1 ), hash( mine * 2.3 + cell_ * 1.7 ), hash( mine * 0.7 + cell_ * 5.3 ) );
  float round_ = dice.x * 6.2832, high = dice.y * 1.7 - 0.8;
  vec3 from = aCrown.xyz + vec3( cos( round_ ) * aCrown.w * sqrt( max( 0.0, 1.0 - high * high ) ), high * aTint.w, sin( round_ ) * aCrown.w * sqrt( max( 0.0, 1.0 - high * high ) ) ) * 0.95;
  float blows = length( airAgo( since ).xy ) * min( 1.3, gWind * gWind * 1.6 );
  bool flies = blows > 0.42 + 0.5 * dice.z;
  float t1 = gTime * ( 3.0 + 3.0 * luck ) + mine, t2 = gTime * ( 4.5 + 4.0 * dice.x ) + mine * 2.0;
  vec3 lSpin = normalize( vec3( cos( t1 ), 0.8 * sin( t2 ), sin( t1 ) ) ), objectNormal = normalize( cross( lSpin, vec3( sin( t2 * 0.7 ), 1.0, cos( t1 * 0.6 ) ) ) ), lSide = cross( objectNormal, lSpin );`)
        .replace('#include <begin_vertex>', `
  // at first slow, then as fast as the wind, sinking and rocking
  float gone = since * since / ( since + 0.5 );
  vec3 transformed = from + vec3( sin( t1 * 0.6 ), 0.5 * sin( t2 * 0.45 ), cos( t1 * 0.5 ) ) * 0.4 * min( 1.0, since );
  transformed.xz += carried( since ) * ( 5.5 * gWind * since / ( since + 0.5 ) );
  transformed.y += 0.5 * sin( min( since, 3.0 ) ) - gone * ( 0.75 + 0.5 * dice.z );
  float size = flies ? smoothstep( 0.0, 0.15, since ) * smoothstep( ${TURN}.0, ${TURN - 0.5}, since ) * ( 0.035 + 0.025 * luck ) : 0.0;
  transformed += ( lSide * position.x + lSpin * position.z ) * size;
  vLeaf = position.xz;
  vTone = aTint.rgb * mix( vec3( 0.075, 0.115, 0.05 ), vec3( 0.55 ), uTurn ) * ( 0.8 + 0.5 * luck );`)
        .replace('#include <fog_vertex>', '#include <fog_vertex>\n  if ( size <= 0.0 ) gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 );');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vTone;\nvarying vec2 vLeaf;')
        .replace('#include <color_fragment>', `diffuseColor.rgb = vTone;
  if ( abs( vLeaf.x ) > 0.62 * sqrt( max( 0.0, 1.0 - vLeaf.y * vLeaf.y ) ) * ( 0.75 - 0.25 * vLeaf.y ) + 0.03 ) discard;`);
    };
    mat.customProgramCacheKey = () => 'tiny-wien-torn-leaves';
    super(g, mat);
    g.setAttribute('aCrown', this.crown);
    g.setAttribute('aTint', this.tint);
    Object.assign(this, { name: 'torn leaves', frustumCulled: false, visible: false, receiveShadow: true });
  }
  /** `near`: the trees next to the eye; one that stays among them keeps its leaves. `of`: x, y, z and reach of its crown, colour, half its height. */
  from(near: number[], of: (tree: number) => { crown: number[]; tint: number[] }): void {
    const { trees } = this, come = near.filter((i) => !trees.includes(i));
    for (let k = 0; k < TREES; k++) {
      if (near.includes(trees[k])) continue;
      const i = come.shift() ?? -1;
      if (i === trees[k]) continue;
      trees[k] = i;
      const { crown, tint } = i < 0 ? { crown: [0, -500, 0, 0], tint: [0, 0, 0, 0] } : of(i);
      for (let q = k * EACH; q < (k + 1) * EACH; q++) {
        this.crown.set(crown, q * 4);
        this.tint.set(tint, q * 4);
      }
      this.crown.needsUpdate = this.tint.needsUpdate = true;
    }
    this.geometry.instanceCount = trees.some((i) => i >= 0) ? TREES * EACH : 0;
  }
  static readonly TREES = TREES;
}

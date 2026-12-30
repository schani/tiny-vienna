import * as THREE from 'three';

/**
 * What is seen through shop windows on foot. To follow a line of sight through a furnished room costs more than anything else in a street.
 * So it is done for every second dot of the frame, as on a chess board: the panes are drawn into a picture of their own, half as wide,
 * with nothing but the rooms on it. When they are drawn into the frame, each second dot finds its own there, and those between take
 * theirs from the four beside them. Frames, edges and reflections keep all dots.
 */
export const roomView = {
  /** while the picture is made the depths of the frame, so that no hidden pane is worked out; afterwards the picture */
  uSeen: { value: null as THREE.Texture | null },
  /** 0: no picture, 1: it is being made, 2: it is there; how far the lines of sight of two dots side by side are apart, at one metre */
  uSeenAs: { value: new THREE.Vector2() },
};

const rooms = new WeakSet<THREE.Material>();
export const isRoom = (m: THREE.Mesh): boolean => !Array.isArray(m.material) && rooms.has(m.material);
export const roomy = (mat: THREE.Material): void => void rooms.add(mat);

export const SEEN = /* glsl */ `
uniform highp sampler2D uSeen;
uniform vec2 uSeenAs;
/** the dot of the frame that is worked out here for the picture */
ivec2 sDot() { ivec2 i = ivec2( gl_FragCoord.xy ); return ivec2( 2 * i.x + ( i.y & 1 ), i.y ); }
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

export class RoomView {
  private target: THREE.WebGLRenderTarget | null = null;

  constructor(private readonly renderer: THREE.WebGLRenderer) {}

  /** `paint` draws the panes that may be in view. Afterwards, until `done`, they show the picture. */
  make(frame: THREE.WebGLRenderTarget, camera: THREE.PerspectiveCamera, paint: (to: THREE.WebGLRenderTarget) => void): void {
    const [w, h] = [Math.ceil(frame.width / 2), frame.height];
    this.target ??= new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    this.target.setSize(w, h);
    roomView.uSeen.value = frame.depthTexture;
    const e = camera.projectionMatrix.elements, [scale, aside] = [e[0], e[8]];
    roomView.uSeenAs.value.set(1, 2 / (scale * frame.width));
    // a frame an odd number of dots wide ends in the middle of the last of the picture
    const part = frame.width / (2 * w);
    e[0] = scale * part;
    e[8] = aside * part + (part - 1) * e[11];
    this.renderer.setRenderTarget(this.target);
    this.renderer.clear();
    paint(this.target);
    [e[0], e[8]] = [scale, aside];
    roomView.uSeen.value = this.target.texture;
    roomView.uSeenAs.value.x = 2;
  }

  done(): void {
    roomView.uSeen.value = null;
    roomView.uSeenAs.value.x = 0;
  }

  /** not needed on the map */
  drop(): void {
    this.done();
    this.target?.dispose();
    this.target = null;
  }
}

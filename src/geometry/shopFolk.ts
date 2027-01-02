import { display } from '../render/shopDisplay';
import { rememberArt } from './shopArt';
import * as THREE from 'three';
import { release } from '../render/compact';
import { free } from '../render/free';
import { maybeGunzip, need } from '../need';
import type { Answer, Ask } from './life/squeeze.worker';

/**
 * Keep the local frames of the shop panes before the renderer releases
 * the vertex buffers. A room can have several windows and a recessed door, each its own aperture.
 */
interface Pane {
  origin: THREE.Vector3;
  out: THREE.Vector3;
  bounds: THREE.Vector4;
  seed: number;
  people: Person[];
}
interface Person { slot: number; x: number; z: number; turn: number }
const windows = new WeakMap<THREE.BufferGeometry, Pane[]>();
const fract = (x: number) => x - Math.floor(x);

/** Same floor plan as the ray marcher. Only the first occupied cell has guests. The other tables
 * leave room for the aisle and for viewing the party through a neighbouring window. */
function party(width: number, code: number, seed: number): Person[] {
  const people: Person[] = [];
  const hall = (code >> 4) & 15, counter = !!(code & 2097152);
  const depth = 5.8 + 2.8 * fract(13 * seed), pick = Math.floor(seed * 9973);
  if (counter && width >= 2.4) {
    // Leave the till clear.
    people.push({ slot: hall === 9 ? 9 : 6 + pick % 2, x: width * .5, z: depth - .87, turn: 0 });
  }
  const salon = hall === 11, shoes = hall === 12, desk = hall === 9;
  if (!(salon || shoes || desk || hall === 1 || hall === 2)) return people;
  const w = width - 1, d = depth - 1.15 - (counter ? 2.3 : .55);
  const nx = Math.max((salon || shoes) && width >= 2.4 ? 1 : 0, Math.floor(w / (salon ? 2.25 : 2)));
  const nz = Math.floor(d / (desk ? 1.8 : 2));
  if (!nx || !nz) return people;
  const x = .5 + (Math.floor(seed * nx) + .5) * w / nx, z = 1.15 + .5 * d / nz;
  if (shoes || salon) {
    const turn = seed < .5 ? 1.22 : -1.22;
    people.push({ slot: 4 + pick % 2, x, z, turn });
    if (salon) people.push({ slot: 8, x: x - Math.sin(turn) * .415, z: z + Math.cos(turn) * .415, turn });
  } else if (desk) {
    people.push({ slot: 3 * (pick % 2), x, z: z + .62, turn: 0 });
  } else {
    const turn = 1.18 + seed * .78;
    for (let i = 0; i < 2; i++) {
      const a = turn + Math.PI * i, r = hall === 2 ? .645 : .605;
      people.push({ slot: (pick + i) % 4, x: x - Math.sin(a) * r, z: z + Math.cos(a) * r, turn: a });
    }
  }
  return people;
}

export function rememberPanes(g: THREE.BufferGeometry): void {
  const { aRoom: room, aShop: shop, position, normal, uv } = g.attributes;
  if (!room || !shop || windows.has(g)) return;
  const panes: Pane[] = [], { start, count } = g.drawRange;
  const end = Math.min(start + count, g.index?.count ?? position.count);
  let previous = -1, left = -1, bottom = -1;
  for (let k = start; k < end; k += 3) {
    const i = g.index ? g.index.getX(k) : k;
    // A constant attribute has a single entry even when the geometry is indexed.
    const r = room.count === 1 ? 0 : i, a = shop.count === 1 ? 0 : i;
    const seed = shop.getZ(a), width = shop.getY(a), x = room.getW(r), y = shop.getX(a);
    if (previous === seed && left === x && bottom === y) continue;
    previous = seed;
    left = x;
    bottom = y;
    rememberArt(g, room.getZ(r), i, room.getX(r), room.getY(r));
    if (width <= 0) continue;
    const people = party(width, room.getZ(r), seed);
    if (!people.length) continue;
    const w = room.getX(r), h = room.getY(r);
    const j = normal.count === 1 ? 0 : i;
    const out = new THREE.Vector3(normal.getX(j), 0, normal.getZ(j)).normalize();
    const origin = new THREE.Vector3().fromBufferAttribute(position, i);
    origin.addScaledVector(new THREE.Vector3(out.z, 0, -out.x), -(x + uv.getX(i) * w));
    origin.y -= y + uv.getY(i) * h;
    panes.push({ origin, out, bounds: new THREE.Vector4(x, y, x + w, y + h), people, seed });
  }
  windows.set(g, panes);
}

// The people are drawn at the very same sample positions as the room. Keep their first surface,
// before lighting, in a single RGBA16F attachment. Each channel holds an exact integer <= 2047:
// six bits of sRGB and five of the octahedral normal or shop tag. Alpha is metres from the pane.
export const shopFolk = {
  uShopFolk: { value: null as THREE.Texture | null },
  uShopFolkHere: { value: 0 },
};
export const SHOP_FOLK = /* glsl */ `
uniform highp sampler2D uShopFolk;
uniform float uShopFolkHere;
float sFolk( out vec3 col, out vec3 n ) {
  vec4 hit = texelFetch( uShopFolk, ivec2( gl_FragCoord.xy ), 0 );
  if ( hit.a <= 0. || floor( hit.b / 64. ) != floor( sSeed * 32. ) ) return -1.;
  col = pow( mod( hit.rgb, 64. ) / 63., vec3( 2.2 ) ) * .64;
  vec2 f = floor( hit.rg / 64. ) / 15.5 - 1.;
  n = vec3( f, 1. - abs( f.x ) - abs( f.y ) );
  n.xy -= clamp( -n.z, 0., 1. ) * mix( vec2( -1. ), vec2( 1. ), step( 0., f ) );
  n = normalize( n );
  return hit.a;
}
`;

const material = new THREE.ShaderMaterial({
  uniforms: { atlas: { value: null as THREE.Texture | null } },
  side: THREE.DoubleSide,
  vertexShader: /* glsl */ `
    attribute vec4 anchor, opening, pose;
    attribute vec3 facing;
    varying vec3 point, slope;
    varying vec2 coord;
    flat varying vec4 aperture;
    flat varying vec3 eye;
    flat varying float tag;
    void main() {
      // Rocketbox faces +Z. Room coordinates run right, up and into the shop.
      mat2 turn = mat2( -pose.z, -pose.w, pose.w, -pose.z );
      point = position / 12000.;
      point.xz = pose.xy + turn * point.xz;
      slope = normal;
      slope.xz = turn * normal.xz;
      vec3 right = vec3( facing.z, 0., -facing.x );
      vec3 delta = cameraPosition - anchor.xyz;
      eye = vec3( dot( right, delta ), delta.y, -dot( delta, facing ) );
      vec3 world = anchor.xyz + right * point.x + vec3( 0., point.y, 0. ) - facing * point.z;
      gl_Position = projectionMatrix * viewMatrix * vec4( world, 1. );
      aperture = opening;
      if ( anchor.w < 0. ) aperture.y = pose.y;
      tag = anchor.w;
      coord = mod( uv, 65536. ) / 65535.;
    }`,
  fragmentShader: /* glsl */ `
    uniform highp sampler2DArray atlas;
    varying vec3 point, slope;
    varying vec2 coord;
    flat varying vec4 aperture;
    flat varying vec3 eye;
    flat varying float tag;
    void main() {
      vec3 ray = point - eye;
      float part = tag < 0. ? 1. : point.z / ray.z;
      vec2 pane = point.xy - part * ray.xy;
      if ( tag >= 0. && ( any( lessThan( pane, aperture.xy ) ) || any( greaterThan( pane, aperture.zw ) ) ) ) discard;
      vec4 c = texture( atlas, vec3( fract( coord.x * 2. ), coord.y, floor( coord.x * 2. ) ) );
      if ( c.a < .42 ) discard;
      if ( tag < 0. && aperture.x > .5 && point.y < 1.225 && ( point.z - aperture.y < .267 || abs( point.x ) > .18 ) ) {
        float value = dot( c.rgb, vec3( .27, .6, .13 ) );
        float collar = smoothstep( 1.095, 1.155, point.y ) * ( 1.0 - smoothstep( .052, .089, abs( point.x ) ) );
        c.rgb = mix( vec3( .039, .075, .125 ) + value * vec3( .16, .24, .34 ), c.rgb, collar );
      }
      vec3 n = faceforward( normalize( slope ), ray, slope );
      n /= dot( abs( n ), vec3( 1. ) );
      vec2 f = n.z >= 0. ? n.xy : ( 1. - abs( n.yx ) ) * mix( vec2( -1. ), vec2( 1. ), step( 0., n.xy ) );
      gl_FragColor = vec4( round( 63. * c.rgb ) + 64. * vec3( round( ( f + 1. ) * 15.5 ), tag < 0. ? -tag - 1. : tag ), part * length( ray ) );
    }`,
});

const stage = new THREE.Scene();
const cast: THREE.InstancedBufferGeometry[] = [];
const origin = new THREE.Vector3(), out = new THREE.Vector3();
const clip = new THREE.Frustum(), projection = new THREE.Matrix4(), body = new THREE.Sphere(new THREE.Vector3(), 1.16);
const capacity = 128;

function place(mesh: THREE.Mesh, eye: THREE.Vector3): void {
  const panes = windows.get(mesh.geometry);
  if (!panes) return;
  for (const pane of panes) {
    origin.copy(pane.origin).applyMatrix4(mesh.matrixWorld);
    out.copy(pane.out).transformDirection(mesh.matrixWorld);
    const dx = eye.x - origin.x, dz = eye.z - origin.z;
    const distance = dx * out.x + dz * out.z, along = dx * out.z - dz * out.x;
    const b = pane.bounds;
    if (distance <= 0) continue;
    for (const { slot, x, z, turn } of pane.people) {
      // Conservative projection of the body through the opening. Many shops have several panes.
      const t = distance / (distance + z), u = along + (x - along) * t;
      const reach = t * (.72 + Math.abs(x - along) * .72 / (distance + z - .72));
      if (u + reach < b.x || u - reach > b.z) continue;
      body.center.set(origin.x + x * out.z - z * out.x, origin.y + .9, origin.z - x * out.x - z * out.z);
      if (!clip.intersectsSphere(body)) continue;
      const g = cast[slot], i = g.instanceCount;
      if (i >= capacity) continue;
      const a = g.attributes;
      a.anchor.setXYZW(i, origin.x, origin.y, origin.z, Math.floor(pane.seed * 32));
      a.facing.setXYZ(i, out.x, out.y, out.z);
      a.opening.setXYZW(i, b.x, b.y, b.z, b.w);
      a.pose.setXYZW(i, x, z, Math.cos(turn), Math.sin(turn));
      g.instanceCount++;
    }
  }
}

export function drawShopFolk(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera, panes: THREE.Mesh[], target: THREE.WebGLRenderTarget): void {
  for (const g of cast) g.instanceCount = 0;
  const eye = new THREE.Vector3().setFromMatrixPosition(camera.matrixWorld);
  clip.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
  if (shopFolk.uShopFolkHere.value) for (const pane of panes) place(pane, eye);
  // Passengers share this stage later in the frame.
  if (display) stage.add(display.group);
  try {
    drawCast.render(renderer, camera, target);
  } finally {
    if (display) stage.remove(display.group);
  }
  shopFolk.uShopFolk.value = target.texture;
}

/** The two camera passes run sequentially. Only the colour/depth images
 * live separately. Negative tags suppress the storefront aperture test. */
export const drawCast = {
  begin() {
    for (const g of cast) g.instanceCount = 0;
  },
  passenger(slot: number, m: ArrayLike<number>, x: number, z: number, yaw: number, tag: number, driver = false, floor = .36) {
    const g = cast[slot], i = g.instanceCount;
    if (i >= capacity) return;
    const a = g.attributes;
    a.anchor.setXYZW(i, m[12], m[13] + (driver ? .49 : floor), m[14], -tag - 1);
    a.opening.setX(i, driver ? 1 : 0);
    a.facing.setXYZ(i, -m[8], 0, -m[10]);
    a.pose.setXYZW(i, -x, z, -Math.cos(yaw), Math.sin(yaw));
    g.instanceCount++;
  },
  render(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera, target: THREE.WebGLRenderTarget) {
    for (const g of cast) if (g.instanceCount) {
      for (const key of ['anchor', 'facing', 'opening', 'pose']) g.attributes[key].needsUpdate = true;
    }
    renderer.setRenderTarget(target);
    renderer.clear();
    renderer.render(stage, camera);
  },
};

async function loadCast(base: string): Promise<void> {
  const buf = await need(base + 'people/shopfolk.bin', async (r) => maybeGunzip(await r.arrayBuffer()));
  for (let offset = 0; offset < buf.byteLength;) {
    const [vertices, count] = new Uint32Array(buf, offset, 2);
    offset += 8;
    const g = new THREE.InstancedBufferGeometry();
    const data = new THREE.InterleavedBuffer(new Int16Array(buf.slice(offset, offset + vertices * 16)), 8);
    g.setAttribute('position', new THREE.InterleavedBufferAttribute(data, 3, 0));
    g.setAttribute('normal', new THREE.InterleavedBufferAttribute(data, 3, 3, true));
    g.setAttribute('uv', new THREE.InterleavedBufferAttribute(data, 2, 6));
    offset += vertices * 16;
    const idx = new THREE.BufferAttribute(new Uint16Array(buf.slice(offset, offset + count * 2)), 1);
    g.setIndex(idx);
    // the renderer asks for the sphere in the same step, right after the upload: without it there it looks for corners that are gone
    g.computeBoundingSphere();
    release(g.getAttribute('position'));
    release(idx);
    offset += count * 2;
    for (const key of ['anchor', 'facing', 'opening', 'pose']) {
      const n = key === 'facing' ? 3 : 4;
      g.setAttribute(key, new THREE.InstancedBufferAttribute(new Float32Array(capacity * n), n).setUsage(THREE.DynamicDrawUsage));
    }
    const mesh = new THREE.Mesh(g, material);
    mesh.frustumCulled = false;
    stage.add(mesh);
    cast.push(g);
  }
  free(new Uint8Array(buf));
}

const SIDE = 2048, MANY = 2;
let wanted = false;
/** Fetches them. */
export function dressShopFolk(renderer: THREE.WebGLRenderer, base: string): void {
  if (wanted) return;
  wanted = true;
  const models = loadCast(base).then(() => true, (error) => {
    console.error('could not load shop figures', error);
    return false;
  });
  const gl = renderer.getContext() as WebGL2RenderingContext, s3 = gl.getExtension('WEBGL_compressed_texture_s3tc');
  const blocks = !!s3, side = blocks ? SIDE : SIDE / 2, format = blocks ? s3!.COMPRESSED_RGBA_S3TC_DXT5_EXT : gl.RGBA8;
  const worker = new Worker(new URL('./life/squeeze.worker.ts', import.meta.url), { type: 'module' });
  worker.onerror = () => console.error('nobody serves in the shops');
  worker.onmessage = async ({ data }: MessageEvent<Answer>) => {
    worker.terminate();
    if (data.error) return void console.error('nobody serves in the shops', data.error);
    if (!(await models)) return;
    const raw = gl.createTexture()!, t = new THREE.DataArrayTexture(null, side, side, MANY);
    const layer = (i: number): void => {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, raw);
      if (i === 0) {
        gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.log2(side) + 1, format, side, side, MANY);
        gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      }
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
      data.sizes[i].forEach((d, l) => {
        const n = side >> l;
        if (blocks) gl.compressedTexSubImage3D(gl.TEXTURE_2D_ARRAY, l, 0, 0, i, n, n, 1, format, d);
        else gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, l, 0, 0, i, n, n, 1, gl.RGBA, gl.UNSIGNED_BYTE, d);
      });
      renderer.resetState();
      // one picture per frame
      if (i + 1 < MANY) return void requestAnimationFrame(() => layer(i + 1));
      Object.assign(renderer.properties.get(t) as object, { __webglTexture: raw, __webglInit: true, __version: 0 });
      material.uniforms.atlas.value = t;
      shopFolk.uShopFolkHere.value = 1;
    };
    layer(0);
  };
  worker.postMessage({ url: new URL(`${base}people/shopfolk.webp`, location.href).href, side, many: MANY, gaps: true, blocks } satisfies Ask);
}

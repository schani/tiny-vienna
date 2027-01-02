import * as THREE from 'three';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { need } from '../../../need';
import { TURN } from '../../terrace';
import type { Context } from '../types';

/** The city-wide scan arrays have no spare layer. This two-layer array
 * lives only while the glasshouse is resident. One sampler covers both. */
async function scans() {
  if (typeof document === 'undefined') return null;
  const bitmap = await need('./data/surfaces/grotto.jpg', async (response) =>
    createImageBitmap(await response.blob(), { colorSpaceConversion: 'none' }),
  );
  const canvas = document.createElement('canvas');
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(bitmap, 0, 0);
  bitmap.close();
  const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  const texture = new THREE.DataArrayTexture(new Uint8Array(data.buffer), canvas.width, canvas.height / 2, 2);
  canvas.width = canvas.height = 0;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

// RGB stores OpenGL normal xy and relative diffuse luminance. Project the
// slopes into the tangent plane before moving them into camera space.
const projection = /* glsl */ `
varying vec4 grottoPoint;
varying vec3 grottoAxis;
uniform highp sampler2DArray grottoScan;
vec4 strata(vec3 p, vec3 n, float layer) {
  vec3 w = n*n;
  w *= w;
  w /= max(.00001, dot(w,vec3(1.)));
  vec3 a = texture(grottoScan,vec3(p.zy,layer)).rgb*2.-1.;
  vec3 b = texture(grottoScan,vec3(p.xz,layer)).rgb*2.-1.;
  vec3 c = texture(grottoScan,vec3(p.xy,layer)).rgb*2.-1.;
  vec3 slope = vec3(0.,a.yx)*w.x + vec3(b.x,0.,b.y)*w.y + vec3(c.xy,0.)*w.z;
  return vec4(slope,1.+dot(w,vec3(a.z,b.z,c.z)));
}
`;

/** The packed net is split into contiguous patches with local 16-bit
 * indices. Normals were computed before splitting to avoid seams. */
export async function grotto(group: THREE.Group, ctx: Context) {
  const [bytes, scan] = await Promise.all([need('./data/grotto.bin', (r) => r.arrayBuffer()), scans(), MeshoptDecoder.ready]);
  const file = new DataView(bytes);
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.89 });
  mat.addEventListener('dispose', () => scan?.dispose());
  const axis = new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationY(TURN));
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.grottoScan = { value: scan };
    shader.uniforms.grottoBasis = { value: axis };
    shader.vertexShader =
      'attribute float woodShare; varying vec4 grottoPoint; varying vec3 grottoAxis;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n grottoPoint=vec4(position/2650.,woodShare); grottoAxis=normal;',
      );
    shader.fragmentShader =
      'uniform mat3 grottoBasis;\n' +
      projection +
      '\n' +
      shader.fragmentShader.replace(
        '#include <normal_fragment_maps>',
        `
      #include <normal_fragment_maps>
      vec3 qRock = grottoPoint.xyz;
      vec3 axisRock = normalize(grottoAxis);
      vec4 stone = strata(qRock/2.7,axisRock,0.);
      float bole = (1.-step(7.,qRock.x))*clamp((-qRock.z-1.18)*3.5,0.,1.)*clamp((qRock.y-2.96)*3.4,0.,1.);
      // Blend the sampled slopes, never the coordinates. Interpolating
      // between orthogonal grain frames collapses one axis at the join.
      // The scanned willow grows diagonally across the tile. Follow the
      // axis of each stem and shear the fibres back towards the vertical.
      vec3 fibres = vec3(qRock.x*1.72-.62*qRock.y,qRock.y,qRock.z*1.72-.62*qRock.y);
      vec4 standingWood = strata(fibres,axisRock,1.);
      standingWood.y -= .36*(standingWood.x+standingWood.z);
      vec4 leaningWood = strata(vec3(qRock.xz,-qRock.y), vec3(axisRock.xz,-axisRock.y),1.);
      vec4 spanWood = strata(qRock.yxz,axisRock.yxz,1.);
      vec4 wood = mix(standingWood, vec4(leaningWood.x,-leaningWood.z,leaningWood.yw),bole);
      float fallen = (1.-smoothstep(1.31,1.63,abs(qRock.x))) * smoothstep(-1.13,-.98,qRock.z) * smoothstep(3.,3.18,qRock.y);
      wood = mix(wood,spanWood.yxzw,fallen);
      vec4 sampleRock = mix(stone,wood,grottoPoint.w);
      // A second frequency breaks up the centimetre-scale relief on
      // the walls of the hollow. The array mip chain filters both passes.
      vec4 flake = strata(qRock*vec3(5.7,2.3,5.7)+.31,axisRock,1.);
      vec4 sand = strata(qRock*1.84+.27,axisRock,0.);
      vec4 fineRock = mix(sand,flake,grottoPoint.w);
      sampleRock.xyz += .59*fineRock.xyz;
      vec3 tiltRock = sampleRock.xyz - axisRock*dot(axisRock,sampleRock.xyz);
      normal = normalize(normal + mat3(viewMatrix)*grottoBasis*tiltRock*1.14);
      float spray = 1.-smoothstep(.37,1.24,length(qRock.xz-vec2(-1.26,-1.2)));
      float wetRock = max(spray*(1.-smoothstep(2.36,3.54,qRock.y)),1.-smoothstep(.87,1.28,qRock.y+.084*sampleRock.w));
      roughnessFactor=mix(.87,.175,wetRock);
      // The diffuse scan is already in the vertex colours. Keep the fine
      // fibres visible in shade without squaring the same shadows twice.
      float detail = mix(clamp(stone.w*stone.w,.28,1.72),clamp(1.+2.35*(wood.w-1.),.18,2.15),grottoPoint.w);
      detail *= clamp(1.+1.27*(fineRock.w-1.),.48,1.69);
      diffuseColor.rgb*=detail*(1.-.29*wetRock);
    `,
      );
  };
  let at = 0;
  const word = () => {
    const n = file.getUint32(at, true);
    at += 4;
    return n;
  };
  while (at < bytes.byteLength) {
    const count = word(),
      length = word();
    const geo = new THREE.BufferGeometry();
    const sizes = [word(), word(), word(), word()];
    for (const [i, name] of ['position', 'normal', 'color', 'index'].entries()) {
      const size = sizes[i];
      const src = new Uint8Array(bytes, at, size);
      at += size;
      if (i === 3) {
        const idx = new Uint16Array(length);
        MeshoptDecoder.decodeIndexBuffer(new Uint8Array(idx.buffer), length, 2, src);
        geo.setIndex(new THREE.BufferAttribute(idx, 1));
      } else {
        const data = i === 0 ? new Int16Array(4 * count) : i === 1 ? new Int8Array(4 * count) : new Uint8Array(4 * count);
        MeshoptDecoder.decodeVertexBuffer(new Uint8Array(data.buffer), count, i === 0 ? 8 : 4, src);
        const channel = new THREE.InterleavedBuffer(data, 4);
        geo.setAttribute(name, new THREE.InterleavedBufferAttribute(channel, 3, 0, i !== 0));
        if (i === 2) geo.setAttribute('woodShare', new THREE.InterleavedBufferAttribute(channel, 1, 3, true));
      }
      await ctx.checkpoint();
    }
    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = 'Baumbrücke';
    mesh.position.set(-52.5, 0, -3.85);
    mesh.scale.setScalar(1 / 2650);
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
  }
}

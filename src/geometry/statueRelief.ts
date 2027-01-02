import * as THREE from 'three';
import { need } from '../need';
import { mark } from '../render/shading';
import { statueMaterial } from './statueMesh';
import { plainLimit, printLimit, projectReliefs } from './reliefProjection';

/** A small print on each inset slab. Each draw has just one map and skips
 * the procedural stone finish. The baked marble remains if a print fails. */
export function statueReliefs(id: string, mesh: THREE.Mesh, redraw: () => void): number {
  const projection = projectReliefs(id, mesh);
  if (!projection) return 0;
  const { uv, panels, metal } = projection, g = mesh.geometry;
  let gone = false;
  const prints = panels.map(({ file, footprint }) => {
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: metal ? 0.65 : 0.76, metalness: metal ? 0.12 : 0 });
    mark(mat, 'G_CLEAN');
    mat.onBeforeCompile = (shader, renderer) => {
      statueMaterial.onBeforeCompile(shader, renderer);
      if (!mat.map) return;
      shader.uniforms.uReliefGilding = { value: id === 'pestsaeule' ? 1 : 0 };
      shader.uniforms.uReliefArea = { value: footprint };
      shader.uniforms.uReliefBase = { value: new THREE.Color(metal ? 0x505b54 : 0xb2aa99) };
      // A triangle's projected area divided by its real area gives the
      // cosine to the source camera, independent of the player's view.
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float uReliefGilding;\nuniform vec3 uReliefArea;\nuniform vec3 uReliefBase;')
        .replace('#include <map_fragment>', `#include <map_fragment>
{
  vec2 du = dFdx(vMapUv), dv = dFdy(vMapUv);
  float area = vMapUv.y >= 776. / 1430. ? uReliefArea.z :
    (vMapUv.x >= 656. / 1192. ? uReliefArea.y : uReliefArea.x);
  float projected = abs(du.x * dv.y - du.y * dv.x) * area;
  float surface = length(cross(dFdx(vViewPosition), dFdy(vViewPosition)));
  float visible = smoothstep(${plainLimit}, ${printLimit}, projected / max(surface, 1e-14));
  // Gold leaf covers the three corner shields. On returns almost normal
  // to the print plane the recessed metal still reflects the sky.
  float shield = uReliefGilding * (1. - step(1200. / 1872., vMapUv.x)) * (1. - step(612. / 1536., vMapUv.y));
  vec3 ground = mix(uReliefBase, vec3(.31, .142, .019), shield);
  diffuseColor.rgb = mix(ground, diffuseColor.rgb, visible);
  diffuseColor.rgb *= mix(vec3(1.), vec3(.76, .645, .53), shield);
}`)
        .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
{
  float leaf = uReliefGilding * smoothstep(.035, .15, diffuseColor.g - diffuseColor.b)
    * smoothstep(.18, .46, diffuseColor.r);
  metalnessFactor = mix(metalnessFactor, .83, leaf);
  roughnessFactor = mix(roughnessFactor, .265, leaf);
}`);
    };
    void need(`./data/statues/${file}.webp`, async r => createImageBitmap(await r.blob(), { colorSpaceConversion: 'none' }))
      .then(bitmap => {
        if (gone) return bitmap.close();
        const t = new THREE.Texture(bitmap);
        t.onUpdate = () => bitmap.close();
        t.flipY = false;
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 4;
        t.minFilter = THREE.LinearMipmapLinearFilter;
        t.needsUpdate = true;
        mat.vertexColors = false;
        mat.map = t;
        mat.needsUpdate = true;
        redraw();
      }).catch(console.warn);
    return mat;
  });
  mesh.material = [statueMaterial, ...prints];
  g.addEventListener('dispose', () => {
    gone = true;
    for (const mat of prints) {
      mat.map?.image.close();
      mat.map?.dispose();
      mat.dispose();
    }
  });
  // UV buffer plus the RGBA maps with their mip chains, for LOD eviction.
  return uv.byteLength + Math.ceil(panels.reduce((sum, p) => sum + p.area, 0) * 4 * 4 / 3);
}

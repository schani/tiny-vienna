import * as THREE from 'three';

/**
 * A depth-only WebGL2 render target with no color attachment. Three.js r174 always attaches a color texture when
 * initializing a WebGLRenderTarget; creating the framebuffer and depth texture directly (as nave.ts does for lamp
 * shadows) avoids allocating dead R8 color attachments on shadow maps.
 */
export function depthOnlyTarget(
  renderer: THREE.WebGLRenderer,
  w: number,
  h: number,
  options: {
    type: typeof THREE.UnsignedShortType | typeof THREE.UnsignedIntType;
    filter: THREE.MinificationTextureFilter;
    compare?: THREE.TextureComparisonFunction;
  }
): THREE.WebGLRenderTarget {
  const gl = renderer.getContext() as WebGL2RenderingContext;
  const internal = options.type === THREE.UnsignedShortType ? gl.DEPTH_COMPONENT16 : gl.DEPTH_COMPONENT24;
  const glFilter = options.filter === THREE.LinearFilter ? gl.LINEAR : gl.NEAREST;
  const raw = gl.createTexture()!;
  const frame = gl.createFramebuffer()!;
  gl.bindTexture(gl.TEXTURE_2D, raw);
  gl.texStorage2D(gl.TEXTURE_2D, 1, internal, w, h);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, glFilter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, glFilter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  if (options.compare !== undefined) {
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, raw, 0);
  gl.drawBuffers([gl.NONE]);
  gl.clearDepth(1);
  gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.bindTexture(gl.TEXTURE_2D, null);
  renderer.resetState();

  const depth = new THREE.DepthTexture(w, h, options.type);
  depth.minFilter = options.filter;
  depth.magFilter = options.filter === THREE.LinearFilter ? THREE.LinearFilter : THREE.NearestFilter;
  if (options.compare !== undefined) depth.compareFunction = options.compare;
  Object.assign(renderer.properties.get(depth) as object, { __webglTexture: raw, __webglInit: true, __version: 0 });
  depth.addEventListener('dispose', () => {
    gl.deleteTexture(raw);
    renderer.properties.remove(depth);
  });

  const target = new THREE.WebGLRenderTarget(w, h, { count: 0, depthTexture: depth });
  Object.defineProperty(target, 'texture', { value: depth, configurable: true });
  Object.assign(renderer.properties.get(target) as object, { __webglFramebuffer: frame, __webglDepthTexture: raw, __boundDepthTexture: depth });
  target.addEventListener('dispose', () => {
    gl.deleteFramebuffer(frame);
    // The framebuffer is external to Three. Its attachment must follow it on every exit.
    depth.dispose();
    renderer.properties.remove(target);
  });
  return target;
}

import * as THREE from 'three';
import { need } from '../need';
import type { Hall } from './hall';

/** pixels of a strip that is handed over in one frame */
const STRIP = 256;
const breath = () => new Promise<void>((go) => requestAnimationFrame(() => go()));

/**
 * The picture a hall has for its lighting pass, see `Hall.paint`: painted vaults above, below them the backs of books, which come as 32 across and 8 down
 * and are laid 128 across and 2 down here, and below those the city before the windows. It is large, so it is handed to the graphics card in strips, one in a frame.
 */
export async function paper(renderer: THREE.WebGLRenderer, base: string, p: NonNullable<Hall['paint']>, gone: () => boolean): Promise<THREE.Texture | null> {
  const gl = renderer.getContext() as WebGL2RenderingContext;
  const load = (f: string) => need(`${base}${f}`, async (r) => createImageBitmap(await r.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }));
  const [vaults, backs, view] = await Promise.all([load(p.vaults), load(p.backs), load(p.view)]);
  // a card that cannot hold it gets half of it
  const k = Math.max(p.w, p.h) > (gl.getParameter(gl.MAX_TEXTURE_SIZE) as number) ? 0.5 : 1, [w, h] = [p.w * k, p.h * k];
  const raw = gl.createTexture()!, texture = new THREE.Texture();
  const bind = () => { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, raw); };
  bind();
  gl.texStorage2D(gl.TEXTURE_2D, Math.floor(Math.log2(Math.max(w, h))) + 1, gl.SRGB8_ALPHA8, w, h);
  const most = gl.getExtension('EXT_texture_filter_anisotropic');
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  if (most) gl.texParameterf(gl.TEXTURE_2D, most.TEXTURE_MAX_ANISOTROPY_EXT, 4);
  renderer.resetState();
  const put = async (from: ImageBitmap, sx: number, sy: number, sw: number, sh: number, x: number, y: number) => {
    const piece = await createImageBitmap(from, sx, sy, sw, sh, k < 1 ? { resizeWidth: sw * k, resizeHeight: sh * k, premultiplyAlpha: 'none' } : { premultiplyAlpha: 'none' });
    await breath();
    if (gone()) return piece.close();
    bind();
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, x * k, y * k, gl.RGBA, gl.UNSIGNED_BYTE, piece);
    piece.close();
    renderer.resetState();
  };
  for (let y = 0; y < p.spines && !gone(); y += STRIP) await put(vaults, 0, y, p.w, STRIP, 0, y);
  const row = backs.height / 8;
  for (let r = 0; r < 8 && !gone(); r++) await put(backs, 0, r * row, backs.width, row, (r % 4) * backs.width, p.spines + Math.floor(r / 4) * row);
  for (let y = 0; y < view.height && !gone(); y += STRIP) await put(view, 0, y, p.w, STRIP, 0, p.outside + y);
  for (const picture of [vaults, backs, view]) picture.close();
  Object.assign(renderer.properties.get(texture) as object, { __webglTexture: raw, __webglInit: true, __version: 0 });
  // three.js lets go of what it knows only from its own lists
  texture.addEventListener('dispose', () => { gl.deleteTexture(raw); renderer.properties.remove(texture); });
  if (gone()) return texture;
  bind();
  gl.generateMipmap(gl.TEXTURE_2D);
  renderer.resetState();
  return texture;
}

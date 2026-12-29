import * as THREE from 'three';

/** corners the graphics card gets in one go at most: about a million triangles */
export const MOST = 3e6;
let sum = 0, hand = () => {};

/** To be called before so many corners are drawn past `meter`. */
export function load(corners: number): void {
  if (sum && sum + corners > MOST) hand();
  sum += corners;
}

/**
 * Hands the work over whenever that many corners have come together. Apple's graphics chips, and others that draw tile by tile, first
 * store all corners between two such points: with the 30 million triangles of the whole city that is gigabytes, and a chip that is
 * at one piece of work for too long is taken for hung.
 */
export function meter(renderer: THREE.WebGLRenderer): void {
  const gl = renderer.getContext() as WebGL2RenderingContext;
  const { flush, drawArrays, drawElements, drawArraysInstanced, drawElementsInstanced } = gl;
  hand = gl.flush = () => {
    sum = 0;
    flush.call(gl);
  };
  gl.drawArrays = (mode, first, count) => (load(count), drawArrays.call(gl, mode, first, count));
  gl.drawElements = (mode, count, type, at) => (load(count), drawElements.call(gl, mode, count, type, at));
  gl.drawArraysInstanced = (mode, first, count, n) => (load(count * n), drawArraysInstanced.call(gl, mode, first, count, n));
  gl.drawElementsInstanced = (mode, count, type, at, n) => (load(count * n), drawElementsInstanced.call(gl, mode, count, type, at, n));
}

// Cubic interpolation with the four-neighbour colour bound used
// in AMD FidelityFX FSR 1 EASU. The kernel here is independent of EASU.
// https://github.com/GPUOpen-Effects/FidelityFX-FSR/blob/master/ffx-fsr/ffx_fsr1.h
/*
Copyright (c) 2021 Advanced Micro Devices, Inc. All rights reserved.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies
of the Software, and to permit persons to whom the Software is furnished to do
so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
export const enlarge = /* glsl */ `
uniform sampler2D tImage;
uniform float uDetail;
varying vec2 vUv;
// The smaller of two consecutive slopes, or zero at a local extremum.
vec3 slope(vec3 a, vec3 b) {
  return max(min(a,b), 0.0) + min(max(a,b), 0.0);
}
vec3 tangent(vec3 a, vec3 b, vec2 at, vec2 stepUV, float t) {
  vec3 left = a - texture2D(tImage, at - stepUV).rgb;
  vec3 right = texture2D(tImage, at + 2.0 * stepUV).rgb - b;
  // Recover fine alternating lines only where the slope reverses.
  // The smaller slope limits the correction. On a step it vanishes.
  vec3 peak = mix(slope(left, a-b), slope(b-a, -right), smoothstep(0.0, 1.0, t));
  return 0.35 * peak + t * (1.0 - t) * mix(slope(left, b-a), -slope(b-a, right), t);
}
void main() {
  vec3 linearRGB = texture2D(tImage, vUv).rgb;
  if (uDetail <= 0.0) { gl_FragColor = vec4(linearRGB, 1.0); return; }
  vec2 size = vec2(textureSize(tImage, 0));
  vec2 p = vUv * size - 0.5;
  vec2 f = fract(p), base = floor(p) + 0.5;
  vec2 dx = vec2(1.0, 0.0), dy = dx.yx;
  vec3 a = texture2D(tImage, base / size).rgb;
  vec3 b = texture2D(tImage, (base + dx) / size).rgb;
  vec3 c = texture2D(tImage, (base + dy) / size).rgb;
  vec3 d = texture2D(tImage, (base + 1.0) / size).rgb;
  // Cubic Hermite on the four edges, with no mixed derivative.
  // A step against the sky then has zero tangent on both sides.
  vec2 t = smoothstep(0.0, 1.0, f);
  vec3 x = mix(mix(a, b, t.x), mix(c, d, t.x), t.y);
  vec3 horizontal = mix(tangent(a,b,base/size,dx/size,f.x), tangent(c,d,(base+dy)/size,dx/size,f.x), t.y);
  vec3 vertical = mix(tangent(a,c,base/size,dy/size,f.y), tangent(b,d,(base+dx)/size,dy/size,f.y), t.x);
  vec3 detail = horizontal + vertical;
  vec3 cubic = clamp(x + detail, min(min(a,b),min(c,d)), max(max(a,b),max(c,d)));
  gl_FragColor = vec4(mix(linearRGB, cubic, uDetail), 1.0);
}`;

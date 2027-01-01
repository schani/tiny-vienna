// Nothing but the clouds of the sky: see cloud_pictures.mjs.
import * as THREE from 'three';
import { Cumulus, cumulus, FOLD } from '../src/render/cumulus';
const q = new URLSearchParams(location.search), g = (k: string, d: number) => Number(q.get(k) ?? d);
const r = new THREE.WebGLRenderer({ antialias: false }); r.setSize(1100, 760); document.body.appendChild(r.domElement);
const cam = new THREE.PerspectiveCamera(g('fov', 62), 1100 / 760, 1, 10), rad = Math.PI / 180;
cam.rotation.set(g('tilt', 50) * rad, g('az', 180) * rad, 0, 'YXZ'); cam.updateMatrixWorld();
const sa = g('sunaz', 235) * rad, sh = g('sunalt', 52) * rad, sun = new THREE.Vector3(Math.sin(sa) * Math.cos(sh), Math.sin(sh), -Math.cos(sa) * Math.cos(sh));
const m = new THREE.ShaderMaterial({ depthTest: false, uniforms: { ...cumulus, inv: { value: cam.matrixWorld.clone().multiply(cam.projectionMatrixInverse) } },
  vertexShader: 'varying vec2 v; void main(){ v = position.xy; gl_Position = vec4(position.xy,1.,1.); }',
  fragmentShader: `varying vec2 v; uniform mat4 inv; uniform sampler2D uHeaps; ${FOLD}
  void main(){ vec4 f = inv*vec4(v,.5,1.); vec3 d = normalize(f.xyz/f.w); vec4 s = textureLod(uHeaps, skyFold(d), 0.); vec3 c = vec3(.13,.32,.72);
  vec3 lit = vec3(1.,.96,.9)*3.2*.2*4.*s.r*s.r*.8 + vec3(.34,.45,.62)*1.6*1.5*s.g*s.g; c = mix(c, lit/max(s.a,.01), s.a); gl_FragColor = vec4(pow(c/(1.+.25*c), vec3(1./2.2)),1.); }` });
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m), scene = new THREE.Scene(); quad.frustumCulled = false; scene.add(quad);
const C = new Cumulus(r, '/data/') as any, eye = new THREE.Vector3(); let n = 0; const t0 = performance.now();
const loop = () => { for (let i = 0; i < 4; i++) C.step(sun, 0.01, eye); r.render(scene, cam); (window as any).rounds = C.rounds; (window as any).state = C.state; (window as any).ms = performance.now() - t0; requestAnimationFrame(loop) }; loop();

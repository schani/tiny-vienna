import * as T from 'three';
import { front } from './front';
import fragmentShader from './window.glsl?raw';
import day from './maps/window-day.webp';
import night from './maps/window-night.webp';
import depth from './maps/window-depth.png';
import salonDay from './maps/salon-day.webp';
import salonNight from './maps/salon-night.webp';

const el = (id: string) => document.getElementById(id)!;
const renderer = new T.WebGLRenderer({ antialias: true });
const canvas = renderer.domElement;
document.body.prepend(canvas);
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(51, 1, 0.03, 50);
const shop = front(scene);
const loader = new T.TextureLoader();
const load = async (url: string) => {
  const texture = await loader.loadAsync(url);
  texture.generateMipmaps = false;
  texture.minFilter = T.LinearFilter;
  return texture;
};
const sets = [Promise.all([load(day), load(salonDay)])];
const uniforms = {
  views: { value: null as T.Texture | null },
  salon: { value: null as T.Texture | null },
  distances: { value: null as T.Texture | null },
  evening: { value: 0 },
  diagram: { value: false },
};
const material = new T.ShaderMaterial({
  uniforms,
  fragmentShader,
  vertexShader: `
  varying vec2 pane;
  void main(){
    pane=position.xy;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`,
});
const windowPane = new T.Mesh<T.BufferGeometry, T.Material>(shop.pane, material);
scene.add(windowPane);
function resize() {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
resize();
addEventListener('resize', resize);
let x = -0.41,
  z = 2.22,
  yaw = -0.151,
  pitch = 0.029,
  drift = true;
const stop = () => {
  drift = false;
};
const keys = new Set<string>();
let drag: number | undefined;
canvas.onpointerdown = (e) => {
  stop();
  drag = e.pointerId;
  canvas.setPointerCapture(drag);
};
canvas.onpointermove = (e) => {
  if (drag !== e.pointerId) return;
  yaw = T.MathUtils.clamp(yaw + e.movementX * 0.0035, -1.48, 1.48);
  pitch = T.MathUtils.clamp(pitch + e.movementY * 0.0035, -0.77, 0.76);
};
canvas.onlostpointercapture = () => {
  drag = undefined;
};
addEventListener('keydown', (e) => {
  stop();
  keys.add(e.key.toLowerCase());
});
addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
addEventListener('blur', () => keys.clear());
for (const button of document.querySelectorAll<HTMLButtonElement>('[data-key]')) {
  button.onpointerdown = (e) => {
    stop();
    button.setPointerCapture(e.pointerId);
    keys.add(button.dataset.key!);
  };
  button.onlostpointercapture = () => keys.delete(button.dataset.key!);
}
const pressed = (id: string, v: boolean) => el(id).setAttribute('aria-pressed', String(v));
function compare(old: boolean) {
  windowPane.material = old ? shop.old : material;
  pressed('new', !old);
  pressed('old', old);
}
let requested = 0;
async function lighting(k: number) {
  requested = k;
  sets[k] ??= Promise.all([load(night), load(salonNight)]);
  const [views, room] = await sets[k];
  if (k !== requested) return;
  uniforms.views.value = views;
  uniforms.salon.value = room;
  uniforms.evening.value = k;
  shop.light(Boolean(k));
  pressed('day', !k);
  pressed('night', !!k);
  (el('grid') as HTMLImageElement).src = k ? night : day;
}
el('old').onclick = () => compare(true);
el('new').onclick = () => compare(false);
el('night').onclick = () => lighting(1);
el('day').onclick = () => lighting(0);
el('how').onclick = () => {
  const info = document.querySelector('aside')!;
  info.hidden = !info.hidden;
  if (!info.hidden) compare(false);
  pressed('how', !info.hidden);
  uniforms.diagram.value = !info.hidden;
};
(el('depth') as HTMLImageElement).src = depth;
document.querySelector('nav')!.onpointerdown = stop;

const held = (a: string, b: string) => Number(keys.has(a) || keys.has(b));
let last = 0,
  start = 0;
function frame(ms: number) {
  if (!start) start = ms;
  const dt = Math.min(0.05, (ms - last) / 1000);
  last = ms;
  const forward = held('w', 'arrowup') - held('s', 'arrowdown');
  const right = held('d', 'arrowright') - held('a', 'arrowleft');
  x += dt * 1.24 * (right * Math.cos(yaw) - forward * Math.sin(yaw));
  z -= dt * 1.24 * (forward * Math.cos(yaw) + right * Math.sin(yaw));
  if (drift) {
    x = -0.41 + 0.67 * Math.sin((ms - start) * 0.00023);
    yaw = Math.atan2(x, z + 0.49);
  }
  x = T.MathUtils.clamp(x, -6.5, 6.5);
  z = T.MathUtils.clamp(z, 0.51, 8);
  camera.position.set(x, 1.59, z);
  camera.rotation.set(pitch, yaw, 0, 'YXZ');
  renderer.render(scene, camera);
  document.body.dataset.ready = '1';
}
async function init() {
  const [distances] = await Promise.all([load(depth), lighting(0)]);
  uniforms.distances.value = distances;
  el('loading').remove();
  renderer.setAnimationLoop(frame);
  Object.assign(window, {
    demel: {
      pose(lateral: number, distance: number, aim = 0, tilt = 0.03) {
        stop();
        x = lateral;
        z = distance;
        yaw = Math.atan2(x - aim, z + 0.42);
        pitch = tilt;
      },
      lighting,
      compare,
    },
  });
}
init().catch((e) => {
  el('loading').textContent = 'The window could not load.';
  console.error(e);
});

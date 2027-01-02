import * as T from 'three';
import { front } from './front';
import { displays } from './display';
import fragmentShader from './window.glsl?raw';
import street from './maps/street.webp';
import lamps from './maps/lamps.webp';

const el = (id: string) => document.getElementById(id)!;
// The city's Stage stores shadow depth in red. This standalone renderer
// uses Three's native packed RGBA shadows with the same lit materials.
T.ShaderChunk.shadowmap_pars_fragment = T.ShaderChunk.shadowmap_pars_fragment.replace(
  'texture2D( depths, uv ).r',
  'unpackRGBAToDepth( texture2D( depths, uv ) )',
);
const renderer = new T.WebGLRenderer({ antialias: true });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;
const canvas = renderer.domElement;
document.body.prepend(canvas);
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(65, 1, 0.035, 60);
const tex = () => ({ value: null as T.Texture | null });
const evening = { value: 0 },
  diagram = { value: false },
  reference = { value: false };
const uniforms = {
  salon: tex(),
  leftViews: tex(),
  centreViews: tex(),
  rightViews: tex(),
  distances: tex(),
  diagram,
  reference,
};
const vertexShader = `varying vec2 pane,local;
  void main(){
    pane=position.xy; local=uv;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`;
const material = new T.ShaderMaterial({ uniforms, vertexShader, fragmentShader, depthWrite: false });
const reflected = tex();
const glass = new T.ShaderMaterial({
  uniforms: { reflected, evening, diagram },
  vertexShader,
  transparent: true,
  depthWrite: false,
  fragmentShader: `
 varying vec2 pane,local;
 uniform sampler2D reflected;
 uniform float evening;
 uniform bool diagram;
 void main(){
   vec2 d=(pane-cameraPosition.xy)/cameraPosition.z;
   float cosTheta=inversesqrt(1.+dot(d,d));
   vec2 uv=(pane+d*13.+vec2(42,11))/vec2(84,36);
   uv+=.00016*sin(pane.xy*9.+pane.yx*3.);
   vec3 image=texture(reflected,clamp(uv,.001,.999)).rgb;
   float F=.108+.62*pow(1.-cosTheta,4.);
   // Screen blending leaves reflected light most visible over dark areas.
   vec3 c=image*F*mix(1.49,.97,evening);
   if(diagram)c=mix(c,vec3(1.,.79,.33),1.-smoothstep(.0008,.0024,abs(local.x-local.y)));
   gl_FragColor=vec4(c,1.);
 }`,
  blending: T.CustomBlending,
  blendSrc: T.OneFactor,
  blendDst: T.OneMinusSrcColorFactor,
});
const shop = front(scene, material, glass);
const goods = displays(scene, evening, reflected);
const urls = import.meta.glob<string>('./maps/*.{webp,png}', { query: '?url', import: 'default', eager: true });
const path = (file: string) => urls['./maps/' + file];
const loader = new T.TextureLoader();
async function load(url: string, mips = false) {
  const t = await loader.loadAsync(url);
  t.generateMipmaps = mips;
  t.minFilter = mips ? T.LinearMipmapLinearFilter : T.LinearFilter;
  return t;
}
const lightingFiles = (time: string) =>
  ['room-' + time, ...[0, 1, 2].map((i) => 'counter-' + time + '-' + i), 'eggs-' + time].map((n) =>
    path(n + '.webp'),
  );
let requested = 0;
let active: T.Texture[] = [];
const pressed = (id: string, v: boolean) => el(id).setAttribute('aria-pressed', String(v));
async function lighting(k: number) {
  const version = ++requested;
  const time = k ? 'night' : 'day';
  const next = await Promise.all([...lightingFiles(time), k ? lamps : street].map((url, i) => load(url, i >= 4)));
  if (version !== requested) {
    next.forEach((t) => t.dispose());
    return;
  }
  [
    uniforms.salon.value,
    uniforms.leftViews.value,
    uniforms.centreViews.value,
    uniforms.rightViews.value,
    goods.eggs.value,
    reflected.value,
  ] = next;
  active.forEach((t) => t.dispose());
  active = next;
  evening.value = k;
  shop.light(!!k);
  pressed('day', !k);
  pressed('night', !!k);
}

function compare(old: boolean) {
  shop.compare(old);
  goods.root.visible = !old && !reference.value;
  pressed('new', !old);
  pressed('old', old);
}
function resize() {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const height = Math.max(1, innerHeight - 60);
  renderer.setSize(innerWidth, height);
  camera.aspect = innerWidth / height;
  camera.updateProjectionMatrix();
}
resize();
addEventListener('resize', resize);
let x = 1.06,
  z = 5.08,
  yaw = 0.217,
  pitch = 0.117,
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
  yaw = T.MathUtils.clamp(yaw + e.movementX * 0.0035, -1.46, 1.46);
  pitch = T.MathUtils.clamp(pitch + e.movementY * 0.0035, -0.66, 0.73);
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
el('old').onclick = () => compare(true);
el('new').onclick = () => compare(false);
el('night').onclick = () => lighting(1);
el('day').onclick = () => lighting(0);
el('how').onclick = () => {
  const info = document.querySelector('aside')!;
  info.hidden = !info.hidden;
  if (!info.hidden) {
    compare(false);
    (el('grid') as HTMLImageElement).src = path('counter-day-1.webp');
    (el('depth') as HTMLImageElement).src = path('guide.webp');
  }
  pressed('how', !info.hidden);
  diagram.value = !info.hidden;
};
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
    const t = Math.min(1, (ms - start) / 27000),
      s = t * t * (3 - 2 * t);
    x = 1.06 - 1.84 * s;
    z = 5.08 - 3.63 * s;
    yaw = Math.atan2(x + 0.22 + 0.62 * s, z + 0.72);
    pitch = 0.117 - 0.077 * s;
  }
  x = T.MathUtils.clamp(x, -5.3, 5.3);
  z = T.MathUtils.clamp(z, 0.51, 8);
  camera.position.set(x, 1.68, z);
  camera.rotation.set(pitch, yaw, 0, 'YXZ');
  renderer.render(scene, camera);
  document.body.dataset.ready = '1';
}
function pose(lateral: number, distance: number, aim = 0, tilt = 0.045, fov = 58) {
  stop();
  x = lateral;
  z = distance;
  yaw = Math.atan2(x - aim, z + 0.42);
  pitch = tilt;
  camera.fov = fov;
  camera.updateProjectionMatrix();
}
// For the reference comparison use the same off-axis window and principal
// point as the offline renderer. No frame, reflections or window goods.
function truth(index: number) {
  const lateral = index === 17 ? -1.5 : 0.9,
    distance = index === 17 ? 3.7 : 2.3;
  pose(lateral, distance, lateral, 0);
  compare(false);
  reference.value = true;
  shop.facade.visible = goods.root.visible = shop.skin.visible = false;
  renderer.setPixelRatio(1);
  renderer.setSize(768, 768);
  const s = camera.near / distance;
  camera.projectionMatrix.makePerspective(
    (-1.49 - lateral) * s,
    (-0.15 - lateral) * s,
    0.67 * s,
    -0.67 * s,
    camera.near,
    camera.far,
  );
}
async function init() {
  const [depth] = await Promise.all([load(path('range.webp')), lighting(0)]);
  depth.magFilter = depth.minFilter = T.NearestFilter;
  uniforms.distances.value = depth;
  el('loading').remove();
  renderer.setAnimationLoop(frame);
  Object.assign(window, {
    demel: {
      pose,
      lighting,
      compare,
      truth,
      renderer,
      scene,
      camera,
      freeze() {
        stop();
        renderer.setAnimationLoop(null);
        frame(performance.now());
      },
      draw() {
        frame(performance.now());
      },
    },
  });
}
init().catch((e) => {
  el('loading').textContent = 'The window could not load.';
  console.error(e);
});

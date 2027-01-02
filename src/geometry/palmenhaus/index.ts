import { cafeDatum, cafeFloor } from './lamps';
import * as THREE from 'three';
import { ORIGIN, TOP, TURN, PAVING, toWorld } from '../terrace';
import type { LivingCitySystem } from '../living';
import type { Context, Part, Place } from './types';
import { passage, wing } from './passage';

const rooms = import.meta.glob<Part>('./*/index.ts');
const c = Math.cos(TURN),
  s = Math.sin(TURN);
const localX = (x: number, z: number) => (x - ORIGIN[0]) * c - (z - ORIGIN[1]) * s;
const localZ = (x: number, z: number) => (x - ORIGIN[0]) * s + (z - ORIGIN[1]) * c;

/** The glasshouse is drawn in the moving pass, including its near shadow
 * casters. Nothing in the room chunks is fetched on a district-wide view. */
export function palmenhaus(renderer: THREE.WebGLRenderer, base: number, living: LivingCitySystem, winter: () => boolean) {
  const group = new THREE.Group();
  const origin = base + TOP - PAVING;
  cafeDatum.value = origin + cafeFloor;
  group.name = 'Palmenhaus';
  group.position.set(ORIGIN[0], origin, ORIGIN[1]);
  group.rotation.y = TURN;
  group.updateMatrixWorld();
  const total = Object.keys(rooms).length;
  const parts = new Map<string, { part: Part; model: THREE.Group }>();
  const registered = new Set<string>();
  let pending: Promise<void> | undefined,
    wanted = false,
    retryAt = 0;
  let title: string | null = null,
    inside = 0;
  let locate: Context['shoulder'];
  const guests = (name: string, part: Part) => {
    if (registered.has(name)) return;
    registered.add(name);
    const present = (hour: number) =>
      parts.has(name) && (name === 'butterfly' ? hour >= 10 && hour < (winter() ? 15.75 : 17.75) : hour >= 9 && hour < 23);
    const put = (p: Place, seated: boolean) => {
      const [x, z] = toWorld([p.x, p.z]);
      const floor = seated
        ? name === 'brasserie'
          ? p.y - (p.kind === 'stool' ? 0.76 : 0.46)
          : name === 'butterfly'
            ? 0.9
            : PAVING
        : p.y;
      living.addRoomGuest({
        x,
        z,
        shoulder: name === 'butterfly' && p.kind === 'visitor' && p.x === -41.8 ? (fn) => { locate = fn; } : undefined,
        yaw: p.az + TURN,
        seat: seated ? p.y - floor : 0,
        footrest: p.footrest,
        floor: origin + floor,
        way: p.way?.map(toWorld),
        outside: name === 'exterior',
        staff: /cashier|waiter|bartender/.test(p.kind),
        present,
      });
    };
    for (const p of part.posts) put(p, false);
    // Adjacent tables fill at different rates and the terrace is sparser.
    part.seats.forEach((p, i) => {
      if ((i * 37 + 11) % 100 < (name === 'exterior' ? 38 : 63)) put(p, true);
    });
  };
  const drop = () => {
    for (const { part, model } of parts.values()) {
      group.remove(model);
      part.dispose(model);
    }
    parts.clear();
  };
  async function load() {
    let start = performance.now();
    const ctx: Context = {
      shoulder(point) {
        if (!locate?.(point)) return false;
        point.set(localX(point.x, point.z), point.y - origin, localZ(point.x, point.z));
        return true;
      },
      maxTextures: renderer.capabilities.maxTextures,
      maxTextureSize: renderer.capabilities.maxTextureSize,
      quality: renderer.capabilities.maxTextureSize >= 4096 ? 'high' : 'low',
      loader: new THREE.TextureLoader(),
      materials: new Map(),
      async checkpoint() {
        if (performance.now() - start < 5) return;
        await new Promise((resolve) => setTimeout(resolve, 0));
        start = performance.now();
      },
    };
    for (const name of ['exterior', 'butterfly', 'brasserie', 'plants']) {
      const read = rooms['./' + name + '/index.ts'];
      if (!read || parts.has(name)) continue;
      const part = await read();
      const model = await part.build(ctx);
      if (!wanted) {
        part.dispose(model);
        return;
      }
      if (name !== 'exterior') {
        const sheltered = new Set<THREE.Material>();
        model.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            if (Array.isArray(obj.material)) obj.material.forEach((m) => sheltered.add(m));
            else sheltered.add(obj.material);
          }
        });
        for (const m of sheltered) m.defines = { ...m.defines, G_NO_SNOW: '', G_GLASSHOUSE: '' };
      }
      group.add(model);
      model.updateWorldMatrix(true, true);
      parts.set(name, { part, model });
      if (part.posts.length || part.seats.length) void living.peopled.then(() => guests(name, part));
      await ctx.checkpoint();
    }
  }
  function request(x: number, z: number, enabled = true) {
    const dist = Math.hypot(Math.max(0, -77.5 - x, x + 1), Math.max(0, -10 - z, z - 5));
    wanted = enabled && dist < (wanted ? 85 : 65);
    if (!wanted) {
      if (parts.size) drop();
      return;
    }
    if (!pending && performance.now() >= retryAt && parts.size < total)
      pending = load()
        .catch((e) => {
          retryAt = performance.now() + 15000;
          console.error('Palmenhaus', e);
        })
        .finally(() => {
          pending = undefined;
        });
    return pending;
  }
  function floor(wx: number, wz: number, wy: number) {
    if (!wanted) return null;
    const x = localX(wx, wz),
      z = localZ(wx, wz);
    const result = passage(x, z, wy - origin, parts.get('butterfly')?.part, parts.get('brasserie')?.part, parts.get('exterior')?.part);
    // a room that is merely free says nothing about its floor: the street decides
    if (typeof result !== 'number') return result === false ? false : null;
    if (parts.get('plants')?.part.free(x, z) === false) return false;
    return result + origin;
  }
  return {
    group,
    get title() {
      return title;
    },
    get inside() {
      return inside;
    },
    floor,
    async arrival(wx: number, wz: number) {
      await request(localX(wx, wz), localZ(wx, wz));
      return floor(wx, wz, origin + 0.9);
    },
    update(wx: number, wz: number, dt: number, seconds: number, night: number, walking: boolean, eye: THREE.Vector3, enabled = true) {
      const x = localX(wx, wz),
        z = localZ(wx, wz);
      request(x, z, enabled);
      const room = walking && wing(x, z);
      title = room === 'butterfly' ? 'Schmetterlinghaus' : room === 'brasserie' ? 'Palmenhaus' : null;
      inside += ((title ? 1 : 0) - inside) * (1 - Math.exp(-dt * 4));
      if (!title && inside < 0.001) inside = 0;
      if (parts.size) {
        const ex = localX(eye.x, eye.z),
          ez = localZ(eye.x, eye.z);
        for (const { part, model } of parts.values()) part.update(model, seconds, night, ex, eye.y - origin, ez, !!room);
      }
    },
  };
}

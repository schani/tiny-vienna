// Run with node scripts/check_signs.mjs --pictures. Reuse its terrain, front and landmark builders.
import { readFileSync } from 'node:fs';
import { Vector3 } from 'three';
const panes = new Map(), runs = new Map();
export function inspect(group) {
  group.updateMatrixWorld(true);
  group.traverse(o => {
    if (!o.isMesh) return;
    const g = o.geometry, { aRoom: room, aShop: shop, position, normal, uv } = g.attributes;
    if (!room || !shop) return;
    for (let i = 0; i < position.count; i++) {
      const r = room.count === 1 ? 0 : i, s = shop.count === 1 ? 0 : i;
      const seed = shop.getZ(s), code = room.getZ(r), x = room.getW(r), y = shop.getX(s);
      const key = [seed, x, y, code].join('/');
      if (panes.has(key)) continue;
      const width = shop.getY(s), run = shop.getW(s), a = Math.floor(run / 4096) / 100, b = run % 4096 / 100;
      const out = new Vector3().fromBufferAttribute(normal, normal.count === 1 ? 0 : i).transformDirection(o.matrixWorld);
      const p = new Vector3().fromBufferAttribute(position, i).applyMatrix4(o.matrixWorld);
      p.addScaledVector(new Vector3(out.z, 0, -out.x), room.getX(r) * (.5 - uv.getX(i)));
      const pane = { seed, code, x, y, paneWidth: room.getX(r), height: room.getY(r), width: width < 0 ? (-width % 64) : width, a, b,
        at: [p.x, p.z, Math.atan2(out.x, out.z)], goods: code & 15, hall: code >> 4 & 15, back: code >> 8 & 15, side: code >> 12 & 15 };
      panes.set(key,pane);
      const id = [seed,code,width,run].join('/');
      if (pane.goods && code < 8388608 && (!runs.has(id) || x < runs.get(id).x)) runs.set(id,pane);
    }
  });
}
export function summary() {
  // Both candidates must survive a march step. The old shared qThing
  // silently dropped the near half of the leftmost easel beside a side wall.
  const source = readFileSync(new URL('../src/geometry/shopRooms.ts',import.meta.url),'utf8');
  const easel = source.slice(source.indexOf('void sEasel('),source.indexOf('void sJewels('));
  if (!easel.includes('sPicture(') || easel.includes('qThing') || /thing\(\s*(7|16)\s*,/.test(source))
    throw Error('An easel or wall picture can be displaced by the other candidate');
  if (!source.includes('sRun = clamp(sRun,') || !source.includes('sWallH - 1.56'))
    throw Error('Check the shader bounds against the CPU estimates');
  const types = {}, bad = [], slots = new Set();
  let over = 0, easels = 0, repeats = 0;
  for (const p of runs.values()) {
    const { goods, a, b, width } = p;
    types[goods] = (types[goods] ?? 0) + 1;
    if (a < 0 || b > width + .0051 || b <= a) over++;
    const lo = Math.max(.08,Math.min(width-.08,a)), hi = Math.max(.08,Math.min(width-.08,b));
    if (hi-lo < (goods === 7 ? .6 : .1)) continue;
    if (lo < 0 || hi > width) bad.push(p);
    if (goods === 7) {
      const n = Math.max(1,Math.floor((hi-lo)/Math.max(1.05,width/24))), w = (hi-lo)/n;
      for (let i=0; i<n; i++) {
        const mid = lo + (i+.5)*w, span = Math.min(.47,.5*w-.025);
        const slot = Math.floor(mid/Math.max(1,width/24));
        if (mid-span < lo || mid+span > hi || slot >= 24 || .42+.34+.012 > .88 || .61+2*span > 1.56) bad.push(p);
        const id = [p.seed,p.code,width,slot].join('/');
        if (slots.has(id)) repeats++;
        slots.add(id);
        easels++;
      }
    }
    if (goods === 7 && process.env.GALLERY) console.log(JSON.stringify(p));
  }
  console.log({panes:panes.size, runs:runs.size, types, over, easels, repeats, bad:bad.length},bad.slice(0,3));
  if (bad.length || repeats) process.exitCode = 1;
}

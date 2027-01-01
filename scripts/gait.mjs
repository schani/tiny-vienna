function outfits(people, conflicts) {
  const bins = new Map();
  let pairs = 0;
  const delta = (a, b) => ((a >> 16) - (b >> 16)) ** 2 + (((a >> 8) & 255) - ((b >> 8) & 255)) ** 2 + ((a & 255) - (b & 255)) ** 2;
  for (const { w } of people) {
    if (!w.here) continue;
    const a = w.mesh.look, at = w.slot * 8, who = a[at + 2] >>> 24;
    if (!who) throw Error('Missing model');
    const top = a[at] & 0xffffff, bottom = a[at + 1] & 0xffffff;
    const key = who * 10000000 + Math.floor(w.x / 15) * 1000 + Math.floor(w.z / 15);
    for (let x = key - 1000; x <= key + 1000; x += 1000)
      for (let z = x - 1; z <= x + 1; z++) {
        const list = bins.get(z);
        if (!list) continue;
        for (const o of list) {
          if ((o.w.x - w.x) ** 2 + (o.w.z - w.z) ** 2 > 225) continue;
          pairs++;
          const distance = Math.sqrt(delta(top, o.top) + .6 * delta(bottom, o.bottom));
          if (distance < 60) conflicts.set([who, w.slot, o.w.slot].join('/'), [w.x, w.z, distance, top.toString(16), o.top.toString(16)]);
        }
      }
    if (!bins.has(key)) bins.set(key, []);
    bins.get(key).push({ w, top, bottom });
  }
  return pairs;
}

// Exercise the far → offscreen → close path, including a paused camera flight.
// In contact the planted sole must stay at its world-space footfall, including
// on stairs and over relief. The swinging foot clears the pavement by design.
function firstSeparation(people) {
  // Only compare bodies on the same level. A bridge can cross a quay.
  const cells = new Map();
  let nearest = Infinity;
  for (const { w, low, mode } of people) {
    if (!w.here) continue;
    const x = Math.floor(w.x), z = Math.floor(w.z);
    for (let i = x - 1; i <= x + 1; i++) for (let j = z - 1; j <= z + 1; j++) {
      for (const o of cells.get(i * 10000 + j) ?? []) {
        if (o.low !== low || (o.mode === 'stand' && mode === 'stand')) continue;
        const gap = Math.hypot(w.x - o.w.x, w.z - o.w.z);
        if (gap < .35 && gap < nearest) console.log('Overlapping starts', w.x, w.z, mode, o.mode, low, gap);
        nearest = Math.min(nearest, gap);
      }
    }
    const key = x * 10000 + z;
    if (!cells.has(key)) cells.set(key, []);
    cells.get(key).push({ w, low, mode });
  }
  return nearest;
}

export function gait(M, crowd, traffic, seconds) {
  const { P, POSE, soleInWorld, stepLength } = M;
  const walkers = crowd.people().map(({ w }) => ({ w, plant: [null, null] }));
  M.setLifeView(() => true, true, 1);
  crowd.update(.1);
  const separation = firstSeparation(crowd.people());
  // Target swatches before scene lighting. Use exactly the bytes read by
  // the near and distant figures, including clothes with no dyeable fabric.
  const tones = [0, 0, 0];
  for (const { w } of walkers) {
    const top = w.mesh.look[w.slot * 8];
    const value = .2126 * ((top >> 16) & 255) + .7152 * ((top >> 8) & 255) + .0722 * (top & 255);
    tones[value < 85 ? 0 : value < 165 ? 1 : 2]++;
  }
  console.log('Upper garments, dark/middle/light', tones);
  console.log('Initial minimum distance between walker centres (m)', separation);
  M.setLifeView(() => false, false, 40);
  crowd.update(0);
  M.setLifeView(() => true, false, 40);
  const worst = {}, at = {};
  function record(key, value, w) {
    if (!Number.isFinite(value)) throw Error(key);
    if (value <= (worst[key] ?? -Infinity)) return;
    worst[key] = value;
    at[key] = [w.x, w.z, w.speed, w.feet.swing, w.turn];
  }
  const dt = 1 / 30;
  const conflicts = new Map();
  let contacts = 0, pairs = 0;
  const measured = new Set(), bad = new Set();
  for (let frame = 0; frame <= seconds / dt; frame++) {
    traffic.update(frame ? dt : 0);
    crowd.update(frame ? dt : 0);
    if (frame % 15 === 0) pairs += outfits(walkers, conflicts);
    for (const { w, plant } of walkers) {
      if (w.here <= 0 || w.seat) { plant.fill(null); continue; }
      const p = w.mesh.p, o = w.slot * POSE, s = w.size;
      if (!p[o + P.SCALE]) continue;
      measured.add(w);
      if (Math.abs(p[o + P.SWAY]) > .04) bad.add(w);
      const x = p[o + P.LX] - p[o + P.SWAY], z = p[o + P.LZ];
      const dx = p[o + P.RX] - p[o + P.LX], dz = p[o + P.RZ] - z;
      const t = Math.min(1, Math.max(0, -(x * dx + z * dz) / (dx * dx + dz * dz || 1)));
      record('lean', Math.abs(p[o + P.LEAN]) * 180 / Math.PI, w);
      record('sway', Math.abs(p[o + P.SWAY]), w);
      // Pelvis projection relative to the support interval, in metres.
      const hip = w.limbs.hip * s;
      const half = Math.max(.25 * hip, stepLength(w.speed, hip)) / 2;
      record('excess', Math.hypot(x + t * dx, z + t * dz) * s - half, w);
      for (let k = 0; k < 2; k++) {
        if (w.feet.swing === k) { plant[k] = null; continue; }
        const sole = soleInWorld(p, o, w.limbs, k);
        if (!plant[k]) { plant[k] = sole; contacts++; }
        record('slip', Math.hypot(sole[0] - plant[k][0], sole[2] - plant[k][2]), w);
        record('height', Math.abs(sole[1] - w.feet.y[k]), w);
      }
    }
  }
  console.log(measured.size, 'agents', seconds, 'seconds', contacts, 'contacts', bad.size, 'excessive hip shifts', worst);
  console.log(pairs, 'same-body pairs within 15 m, checked every half second,', conflicts.size, 'clashes', [...conflicts].slice(0, 5));
  if (conflicts.size || !contacts || measured.size !== walkers.length || separation < .35 || worst.lean > 8 || worst.sway > .04 || worst.excess > 0 || worst.slip > .03 || worst.height > .02) {
    console.log('Worst positions, speeds, swinging foot and turn', at);
    throw Error('gait');
  }
}

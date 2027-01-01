// node scripts/check_walkers.mjs 60 9000 40 squares [hour] [season] [rain]
// Manual foreground sample from reference/streets, excluding coachmen and
// people too small or too occluded to classify. Counts are approximate.
//                                  people  together  visible bags  seated
// graben/life-1.jpg                   22       14          9          0
// graben/life-4.jpg                   21       13          7          0
// stephansplatz/life-4.jpg 15:52      23       15          4          3
// stephansplatz/life-1.jpg dusk       17        6          3          0
// schottenkirche/Schottenkirche-11    11        7          4          3
// schottenkirche/Schottenkirche-12    10        6          3          0
// Photos cannot show every bag, or tell friends from strangers with
// certainty. Check for regressions around the pooled 59% and 29%.
// WKW 2024, Graben 13/28 and Kärntner Straße 16/19, both directions.
// https://www.wko.at/wien/verkehr-betriebsstandort/passantenfrequenz-kaerntnerstrasse-2024.pdf p.4
import assert from 'node:assert/strict';

const sites = [
  ['Freyung', -325, -616], ['Heldenplatz', -422, 25], ['Volksgarten', -618, -241],
  ['Burggarten', -359, 178], ['Stadtpark', 678, 255],
  // Gate endpoints are the actual facing frontages, independent of the
  // 35 m observation circles. Graben r1541448 edge 9 to r2480083 edge 14.
  ['Graben', -12, -282, [-16.38,-267.29,1.375,-289.115]],
  // Kärntner Straße w170277894 to w170277876.
  ['Kärntner Straße', 108, -20, [99.8,-32.635,119.5,-35.24]], ['Stephansplatz', 218, -220], ['Opernring', -60, 340],
  // Rotenturmstraße 14 and 19, roads-detail.json context 6 and 5.
  ['Rotenturmstraße', 356, -504, [363.53,-497.77,349.35,-510.64]],
];
const percent = (value, total) => Math.round(value * 100 / Math.max(1, total));

export function squares(M, crowd, traffic, seconds, ss) {
  // Bench sample without café chairs, which are built by the renderer.
  const R = M.rng(99);
  for (const [x,z,yaw,type] of ss.benches) {
    if (type === 'stone' || R() > .55) continue;
    const off = R() < .5 ? -.5 : .45, c = Math.cos(yaw), s = Math.sin(yaw);
    crowd.addStatic('sitter', x + off*c - .09*s, z - off*s - .09*c, yaw, { night: R() < .2 });
  }
  M.setLifeView((x,z,r) => sites.some(([,u,v]) => (x-u)**2 + (z-v)**2 < (48+r)**2), false, 40);
  const hour = +(process.argv[6] || 16), season = process.argv[7] || 'summer', rain = process.argv[8] === 'rain';
  crowd.setSeason(season);
  crowd.setRain(rain);
  if (crowd.setHour) crowd.setHour(hour); else crowd.setBusy(hour < 8 ? .35 : hour < 19 ? 1 : .6);
  const rows = sites.map(([name]) => ({name, count: 0, small: 0, groups: 0, carry: 0, seats: 0, crossings: 0}));
  const walkers = crowd.people(), previous = sites.map(() => new Map());
  for (let frame = 0; frame <= seconds*15; frame++) {
    traffic.update(1/15);
    crowd.update(1/15);
    for (const person of walkers) {
      const {w} = person;
      if (w.here < .5 || person.low) continue;
      for (let i = 0; i < sites.length; i++) {
        const [,x,z,gate] = sites[i], dx = w.x-x, dz = w.z-z, row = rows[i];
        if (dx*dx + dz*dz > 35**2) continue;
        if (frame % 15 === 0) {
          row.count++;
          if (person.companion >= 0) {
            const other = walkers[person.companion];
            assert.ok(other?.grouped, 'Unmatched companion');
            if (other.w.here >= .5 && Math.hypot(w.x-other.w.x, w.z-other.w.z) < 2) {
              row.small++;
              row.groups++;
            }
          } else if (person.grouped || person.mode === 'follow') row.groups++;
          if (w.mesh.look[8*w.slot+7] & 0x401c000) row.carry++;
          if (w.seat) row.seats++;
        }
        if (gate) {
          const [x0,z0,x1,z1] = gate, u = x1-x0, v = z1-z0;
          const t = (w.x-x0)*v - (w.z-z0)*u, along = (w.x-x0)*u + (w.z-z0)*v;
          if (along >= 0 && along <= u*u + v*v && t*previous[i].get(w) < 0) row.crossings++;
          previous[i].set(w,t);
        }
      }
    }
  }
  const samples = rows.filter(r => ['Graben','Stephansplatz','Freyung'].includes(r.name));
  const sum = k => samples.reduce((n,r) => n+r[k],0);
  const groups = percent(sum('groups'),sum('count')), bags = percent(sum('carry'),sum('count'));
  console.log({hour,season,rain,groups,bags});
  console.table(rows.map(r => ({
    place: r.name, people: +(r.count/(seconds+1)).toFixed(1), '2–5 %': percent(r.small,r.count),
    'groups %': percent(r.groups,r.count), 'bags %': percent(r.carry,r.count),
    'sitting %': percent(r.seats,r.count), 'gate/min': Math.round(r.crossings*60/seconds),
  })));
  if (!crowd.setHour || seconds < 60 || season !== 'summer' || rain) return;
  if (hour === 16) {
    for (const r of rows.slice(0,2)) assert.ok(r.count/(seconds+1) >= 20, r.name+' empty');
    for (const r of rows) {
      const rate = r.crossings*60/seconds;
      if (r.name === 'Graben' || r.name === 'Kärntner Straße') assert.ok(rate >= 60 && rate <= 85, r.name+' through traffic');
      if (r.name === 'Rotenturmstraße') assert.ok(rate >= 30 && rate <= 55, r.name+' through traffic');
    }
    assert.ok(groups >= 48 && groups <= 70, 'Small groups and guided walks');
    assert.ok(bags >= 21 && bags <= 40, 'Bags outside reference range');
  }
  if (hour === 1) assert.ok(groups < 30, 'Too many night tours');
}

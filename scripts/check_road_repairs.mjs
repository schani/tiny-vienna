import assert from 'node:assert/strict';
import { crossing, insideRoad, stripIntersects } from '../src/geometry/roadRepairs.ts';

const asphalt = () => ({ asphalt: true, y: 0 });
const rows = [[-2, -7, -2, 8, 0], [3, 8, 3, -7, 0]];
for (const theta of [0, .17, .38, 1.8, 3.7, 5.4]) {
  const c = Math.cos(theta), s = Math.sin(theta);
  function turn(x, z) { return [c*x - s*z, s*x + c*z]; }
  const kerbs = rows.map(([x,z,u,v,y]) => [...turn(x,z),...turn(u,v),y]);
  const cut = crossing(kerbs, asphalt, 0, 0, c, s);
  assert.ok(cut && Math.abs(cut.left - 2) < 1e-8 && Math.abs(cut.right - 3) < 1e-8);
  assert.equal(crossing(kerbs.slice(1), asphalt, 0, 0, c, s), null);
  assert.equal(crossing(kerbs, asphalt, 0, 0, -s, c), null);
}
for (const obstacle of [null, {y:0,asphalt:false}, {y:.12,asphalt:true}]) {
  assert.equal(crossing(rows, (x) => x > .8 && x < 1.5 ? obstacle : asphalt(), 0, 0, 1, 0), null);
}

const a = [0, 0], b = [3, 0], half = .3;
const outer = [[-.5,-1], [4,-1], [4,1], [-.5,1]];
assert.ok(insideRoad(a,b,half,outer,[],[]));
assert.ok(!insideRoad(a,b,half,outer,[[[.9,.15],[1,.23],[1,.15]]],[]));
assert.ok(!insideRoad(a,b,half,outer,[],[[[1,-3],[1,2]]]));
assert.ok(!insideRoad(a,b,half,outer,[],[[[-1,.38],[5,.38]]]));
assert.ok(!insideRoad(a,b,half,outer,[],[[[3.08,-1],[3.08,1]]]));
assert.ok(!insideRoad(a,[4,0],half,outer,[],[]));
assert.ok(!stripIntersects(a,b,half,[-1,-.1],[.1,1]));
assert.ok(stripIntersects(a,b,half,[.9,-.2],[2,.2]));

// Independent of the stamps in walkmap. Project the drawn street furniture
// into the same half-metre cells, including the instance transforms. Compare
// only where no house, tree, statue, wall or water already blocks the ground.
export async function invisible(M, data, T, statues, ss, rd, walks, grid, clear, list) {
  const bare = M.buildWalkMap(data, T, statues, {}, rd, walks, false, clear);
  M.setStreetscapeSurfaces(rd, data.parks);
  const { group } = await M.buildStreetscape(ss, clear, new M.MeshStandardMaterial(), new M.MeshBasicMaterial());
  group.updateMatrixWorld(true);
  const coverage = new Uint8Array(grid.cells.length);
  const v = new Float64Array(9),
    local = new M.Matrix4(),
    world = new M.Matrix4();
  group.traverseVisible((o) => {
    const p = o.geometry?.attributes.position;
    if (!p || !o.isMesh) return;
    const index = o.geometry.index,
      n = index?.count ?? p.count;
    const flag = o.userData.seasons ? 2 : 1;
    for (let inst = 0; inst < (o.isInstancedMesh ? o.count : 1); inst++) {
      if (o.isInstancedMesh) o.getMatrixAt(inst, local);
      else local.identity();
      const m = world.multiplyMatrices(o.matrixWorld, local).elements;
      for (let k = 0; k < n; k += 3) {
        for (let j = 0; j < 3; j++) {
          const ix = index ? index.getX(k + j) : k + j;
          const x = p.getX(ix),
            y = p.getY(ix),
            z = p.getZ(ix);
          for (let r = 0; r < 3; r++) v[3 * j + r] = m[r] * x + m[r + 4] * y + m[r + 8] * z + m[r + 12];
        }
        // Only head to shin. Ignore roofs, paving and kerbs.
        const floor = grid.height(v[0], v[2]);
        if (Math.max(v[1], v[4], v[7]) < floor + 0.3 || Math.min(v[1], v[4], v[7]) > floor + 2) continue;
        // Conservative projection: triangle bounds may hide a false positive
        // but will never report a wall cutting across the body as absent.
        const x0 = Math.max(0, Math.floor((Math.min(v[0], v[3], v[6]) - grid.ox) * 2)),
          x1 = Math.min(grid.w - 1, Math.floor((Math.max(v[0], v[3], v[6]) - grid.ox) * 2));
        const z0 = Math.max(0, Math.floor((Math.min(v[2], v[5], v[8]) - grid.oz) * 2)),
          z1 = Math.min(grid.h - 1, Math.floor((Math.max(v[2], v[5], v[8]) - grid.oz) * 2));
        for (let j = z0; j <= z1; j++) for (let i = x0; i <= x1; i++) coverage[j * grid.w + i] |= flag;
      }
    }
  });
  const racks = new Set();
  for (const [x, z, yaw, n] of ss.bikeRacks) grid.fillRings([M.rectPts(x, z, yaw, Math.max(1.2, n * 0.8), 1.8)], (i) => racks.add(i));
  // Reachable boundary of a blocked cell. Allow a full cell around it for
  // shoulder clearance and the quantisation of the two rasters.
  for (const winter of [false, true]) {
    grid.winter = winter;
    const hits = new Set(),
      oldRacks = new Set();
    for (let i = 0; i < grid.cells.length; i++) {
      if (!(grid.cells[i] & 193) && !racks.has(i)) continue;
      const x = grid.ox + ((i % grid.w) + 0.5) * grid.res,
        z = grid.oz + (Math.floor(i / grid.w) + 0.5) * grid.res;
      if (!bare.canWalk(x, z) || !grid.clearOfPosts(x, z) || M.belowFloor(x, z) !== null) continue;
      const blocked = !grid.canWalk(x, z);
      if (!blocked && !racks.has(i)) continue;
      if (winter && grid.cells[i] & 64) continue; // the market belongs to another mesh
      let seen = false,
        approach = false;
      for (let j = -1; j <= 1; j++)
        for (let k = -1; k <= 1; k++) {
          if (coverage[i + j * grid.w + k] & (winter ? 1 : 3)) seen = true;
          if (grid.canWalk(x + k * 0.5, z + j * 0.5)) approach = true;
        }
      if (seen || !approach) continue;
      if (blocked) hits.add(i);
      if (racks.has(i)) oldRacks.add(i);
    }
    console.log('invisible', winter ? 'winter' : 'summer', hits.size, 'candidate cells', oldRacks.size, 'unbacked rack cells');
    if (list)
      for (const i of hits)
        console.log(
          'invisible cell',
          winter ? 'winter' : 'summer',
          grid.ox + ((i % grid.w) + 0.5) * grid.res,
          grid.oz + (Math.floor(i / grid.w) + 0.5) * grid.res,
        );
  }
  grid.winter = false;
}

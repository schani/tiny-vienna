// node scripts/check_landmark_far_colors.mjs
// Checks every landmark's stand-in (unloaded) wall vs roof colours and roof band heights,
// and verifies that landmarks' coarse/far meshes separate wall and roof colours (never collapsing
// a whole building to its roof colour).
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build, stop } from 'esbuild';
import { mockCanvas } from './walk_models.mjs';

const tmp = mkdtempSync(join(tmpdir(), 'landmark-far-colors-'));
mockCanvas();

try {
  const outfile = join(tmp, 'check.mjs');
  await build({
    stdin: {
      resolveDir: join(process.cwd(), 'src'),
      contents: `
        export { parseRoofs, roofKeys, roofTone, eavesMin, withRealHeights } from './geometry/roofModel';
        export { contextRecords } from './geometry/context';
        export { resolveWallColor, resolveRoofColor, painted } from './palette';
        export { sheathe } from './geometry/corrections';
        export { shape } from './render/weld';
        export { taskFor, isDense } from './render/shapes';
        export { blocks, sectionOrder } from './geometry/sections';
        export { default as regierungsgebaeude } from './geometry/landmarks/regierungsgebaeude';
        export { default as residenzpalast } from './geometry/landmarks/residenzpalast';
        export { default as postsparkasse } from './geometry/landmarks/postsparkasse';
        export { default as rathaus } from './geometry/landmarks/rathaus';
        export { default as parlament } from './geometry/landmarks/parlament';
        export { default as burgtheater } from './geometry/landmarks/burgtheater';
        export { default as khm } from './geometry/landmarks/khm';
        export { default as nhm } from './geometry/landmarks/nhm';
        export { default as dominikanerkirche } from './geometry/landmarks/dominikanerkirche';
        export { default as universitaet } from './geometry/landmarks/universitaet';
      `,
    },
    bundle: true,
    format: 'esm',
    platform: 'node',
    outfile,
    logLevel: 'error',
  });
  const mod = await import(outfile);
  const THREE = await import('three');

  // 1. Check stand-in wall & roof colours for ALL landmarks with replaced records
  const city = JSON.parse(readFileSync('public/data/innere-stadt.json', 'utf8'));
  const facades = mod.painted(JSON.parse(readFileSync('public/data/facades.json', 'utf8')));
  const roads = JSON.parse(readFileSync('public/data/roads-detail.json', 'utf8'));
  const meta = JSON.parse(readFileSync('public/data/context-meta.json', 'utf8'));
  const ridges = JSON.parse(readFileSync('public/data/ridges.json', 'utf8'));
  const roofsBuf = readFileSync('public/data/roofs.bin');
  const roofs = mod.sheathe({ ...mod.parseRoofs(roofsBuf.buffer.slice(roofsBuf.byteOffset, roofsBuf.byteOffset + roofsBuf.byteLength)), ridges });

  const records = [...city.buildings, ...mod.contextRecords(roads.context ?? [], meta)];
  const blds = mod.withRealHeights(records, roofs);
  const rKeys = mod.roofKeys(blds);
  const idxById = new Map();
  blds.forEach((b, i) => { if (!idxById.has(b.id)) idxById.set(b.id, i); });

  const lmDir = 'src/geometry/landmarks';
  let standChecked = 0;
  const badStands = [];
  for (const f of readdirSync(lmDir).sort()) {
    if (!f.endsWith('.json')) continue;
    const id = f.replace('.json', '');
    const info = JSON.parse(readFileSync(join(lmDir, f), 'utf8'));
    if (!info.replaces?.length) continue;
    standChecked++;
    let hasWall = false, hasRoof = false;
    for (const rid of info.replaces) {
      const i = idxById.get(rid);
      if (i === undefined) continue;
      const b = blds[i], rk = rKeys[i];
      const wall = facades[rid]?.wall ? new THREE.Color(facades[rid].wall) : mod.resolveWallColor(b);
      const roof = mod.roofTone(roofs, rk) ?? mod.resolveRoofColor(b);
      if (wall.r + wall.g + wall.b > 0.05) hasWall = true;
      if (roof.r + roof.g + roof.b > 0.05) hasRoof = true;
      // Stand-in wall must not be bright verdigris green unless the building has green copper cladding
      // (flag any strong copper-green wall that is far greener than red and not a glass/copper building)
      if (wall.g > wall.r + 0.08 && wall.b > wall.r + 0.04 && !['residenzpalast', 'k47', 'juridicum'].includes(id)) {
        badStands.push(`${id}/${rid}: green wall #${wall.getHexString()}`);
      }
    }
    if (!hasWall || !hasRoof) badStands.push(`${id}: missing stand-in colour (wall=${hasWall}, roof=${hasRoof})`);
  }
  assert.deepEqual(badStands, [], 'Bad landmark stand-in colours: ' + badStands.join('; '));

  // Verify Regierungsgebaeude stand-in has distinct cream wall, green copper roof, and visible roof band (>5 m)
  const reg = JSON.parse(readFileSync(join(lmDir, 'regierungsgebaeude.json'), 'utf8'));
  let regBand = 0, regRoofGreen = false;
  for (const rid of reg.replaces) {
    const i = idxById.get(rid);
    if (i === undefined) continue;
    const b = blds[i], rk = rKeys[i];
    const es = mod.eavesMin(roofs, rk, 0)?.filter((v) => Number.isFinite(v) && v > 0);
    const eave = es?.length ? es.sort((a, b) => a - b)[es.length >> 1] : b.h;
    regBand = Math.max(regBand, b.h - eave);
    const roof = mod.roofTone(roofs, rk) ?? mod.resolveRoofColor(b);
    if (roof.g > roof.r && roof.b > roof.r) regRoofGreen = true;
  }
  assert.ok(regBand > 5, `Regierungsgebaeude stand-in needs a visible roof band (>5 m), got ${regBand.toFixed(1)} m`);
  assert.ok(regRoofGreen, 'Regierungsgebaeude stand-in roof must be copper green');

  // Verify blocks() stand-in geometry for Regierungsgebaeude renders both cream walls and visible green roof band sides
  const regIds = reg.replaces.map((rid) => idxById.get(rid)).filter((i) => i !== undefined);
  const regGeo = mod.blocks(regIds, blds, (i) => {
    const b = blds[i], rk = rKeys[i];
    const es = mod.eavesMin(roofs, rk, 0)?.filter((v) => Number.isFinite(v));
    const eave = es?.length ? es.sort((a, b) => a - b)[es.length >> 1] : undefined;
    return { wall: facades[b.id]?.wall, roof: mod.roofTone(roofs, rk), eave };
  });
  const regNor = regGeo.getAttribute('normal'), regCol = regGeo.getAttribute('color');
  let regWallVerts = 0, regRoofSideVerts = 0, regGreenRoofVerts = 0;
  for (let v = 0; v < regNor.count; v++) {
    const ny = regNor.getY(v), cr = regCol.getX(v), cg = regCol.getY(v), cb = regCol.getZ(v);
    if (Math.abs(ny) < 0.1) regWallVerts++;
    else if (ny > 0.4 && ny < 0.9) {
      regRoofSideVerts++;
      if (cg > cr && cb > cr) regGreenRoofVerts++;
    }
  }
  assert.ok(regWallVerts > 100, 'Regierungsgebaeude stand-in missing wall vertices');
  assert.ok(regRoofSideVerts > 100 && regGreenRoofVerts > 100, `Regierungsgebaeude stand-in missing visible green roof band sides (${regGreenRoofVerts}/${regRoofSideVerts})`);

  // Verify projected-size skyline ordering from dom10/y2 pose (59.9, -294.6) looking toward (206.5, -265.2)
  const [ex, ez] = [59.9, -294.6], [tx, tz] = [206.5, -265.2];
  const fl = Math.hypot(tx - ex, tz - ez), [fx, fz] = [(tx - ex) / fl, (tz - ez) / fl];
  const lmSections = readdirSync(lmDir).filter((f) => f.endsWith('.json')).map((f) => {
    const id = f.replace('.json', ''), j = JSON.parse(readFileSync(join(lmDir, f), 'utf8'));
    return { work: { kind: 'landmark', id: `landmarks/${id}`, replaces: j.replaces ?? [] }, x: j.at?.[0] ?? 0, z: j.at?.[1] ?? 0, reach: j.reach ?? 20, records: [] };
  }).filter((s) => s.reach > 0 && s.reach < 400);
  const view0 = { x: ex, z: ez, near: true, pixel: 0, dot: () => 0.01, ahead: [fx, fz], area: (px, pz, r) => Math.hypot(px - ex, pz - ez) - r < 80 };
  const view1 = { x: ex, z: ez, near: true, radius: 145, pixel: 0, dot: () => 0.01, area: (px, pz, r) => Math.hypot(px - ex, pz - ez) < 145 + r };
  const ranked = lmSections.map((s) => ({ id: s.work.id, ord: mod.sectionOrder(s, [view0, view1]) })).sort((a, b) => a.ord - b.ord);
  const regRank = ranked.findIndex((r) => r.id === 'landmarks/regierungsgebaeude');
  console.log(`  dom10/y2 skyline landmark rank of regierungsgebaeude: #${regRank + 1} / ${ranked.length} (top 8: ${ranked.slice(0, 8).map((r) => r.id.slice(10)).join(', ')})`);
  assert.ok(regRank >= 0 && regRank < 12, `regierungsgebaeude should rank in top 12 skyline landmarks, got #${regRank + 1}`);

  // 2. Check actual coarse/far meshes of major landmarks (produced by weld.ts shape() at cell=0.55)
  const coarseSamples = ['regierungsgebaeude', 'residenzpalast', 'postsparkasse', 'rathaus', 'parlament', 'burgtheater', 'khm', 'nhm', 'dominikanerkirche', 'universitaet'];
  const badCoarse = [];
  for (const name of coarseSamples) {
    const built = mod[name]({ ...city, buildings: blds });
    built.group.updateMatrixWorld(true);
    let minY = Infinity, maxY = -Infinity;
    const meshes = [];
    built.group.traverse((o) => {
      if (!o.isMesh || o.isInstancedMesh) return;
      const pos = o.geometry.getAttribute('position');
      if (!pos?.count) return;
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      minY = Math.min(minY, o.geometry.boundingBox.min.y);
      maxY = Math.max(maxY, o.geometry.boundingBox.max.y);
      meshes.push(o);
    });
    const splitY = minY + (maxY - minY) * 0.62;
    let wR = 0, wG = 0, wB = 0, wA = 0, rR = 0, rG = 0, rB = 0, rA = 0;
    let distinctColors = new Set();
    const accumulate = (pos, colArr, cStride, cOff, idx, matCol) => {
      const n = idx ? idx.length : pos.length / 3;
      const sc = colArr instanceof Uint16Array ? 1 / 65535 : colArr instanceof Uint8Array ? 1 / 255 : 1;
      for (let t = 0; t + 2 < n; t += 3) {
        const i0 = idx ? idx[t] : t, i1 = idx ? idx[t + 1] : t + 1, i2 = idx ? idx[t + 2] : t + 2;
        const ax = pos[i0 * 3], ay = pos[i0 * 3 + 1], az = pos[i0 * 3 + 2];
        const bx = pos[i1 * 3], by = pos[i1 * 3 + 1], bz = pos[i1 * 3 + 2];
        const cx = pos[i2 * 3], cy = pos[i2 * 3 + 1], cz = pos[i2 * 3 + 2];
        const ux = bx - ax, uy = by - ay, uz = bz - az, vx = cx - ax, vy = cy - ay, vz = cz - az;
        const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
        const area = Math.hypot(nx, ny, nz) * 0.5;
        if (area < 0.05) continue;
        const nny = ny / (area * 2);
        const midY = (ay + by + cy) / 3;
        let cr = matCol[0], cg = matCol[1], cb = matCol[2];
        if (colArr) {
          cr *= ((colArr[i0 * cStride + cOff] + colArr[i1 * cStride + cOff] + colArr[i2 * cStride + cOff]) / 3) * sc;
          cg *= ((colArr[i0 * cStride + cOff + 1] + colArr[i1 * cStride + cOff + 1] + colArr[i2 * cStride + cOff + 1]) / 3) * sc;
          cb *= ((colArr[i0 * cStride + cOff + 2] + colArr[i1 * cStride + cOff + 2] + colArr[i2 * cStride + cOff + 2]) / 3) * sc;
        }
        distinctColors.add(`${Math.round(cr * 12)},${Math.round(cg * 12)},${Math.round(cb * 12)}`);
        if (Math.abs(nny) < 0.4 && midY < splitY) { wR += cr * area; wG += cg * area; wB += cb * area; wA += area; }
        else if (nny > 0.35 && midY >= splitY) { rR += cr * area; rG += cg * area; rB += cb * area; rA += area; }
      }
    };
    for (const m of meshes) {
      const mat = Array.isArray(m.material) ? m.material[0] : m.material;
      const mc = mat?.color ? mat.color.toArray() : [1, 1, 1];
      if (mod.isDense(m)) {
        const res = mod.shape(mod.taskFor(m, 0, 0.55, 'keep'));
        if (!res.coarse) continue;
        const pos = res.coarse.arrays[0];
        const colDef = res.layout.find((l) => l.name === 'color');
        const colConst = res.constants.find((c) => c.name === 'color')?.value;
        const useMc = colConst ? [mc[0] * colConst[0], mc[1] * colConst[1], mc[2] * colConst[2]] : mc;
        accumulate(pos, colDef ? res.coarse.arrays[colDef.at] : null, colDef?.stride ?? 3, colDef?.offset ?? 0, res.coarse.index, useMc);
      } else {
        const p = m.geometry.getAttribute('position'), c = m.geometry.getAttribute('color');
        accumulate(p.array, c?.array ?? null, c?.itemSize ?? 3, 0, m.geometry.index?.array ?? null, mc);
      }
    }
    const wc = wA ? [wR / wA, wG / wA, wB / wA] : [0, 0, 0];
    const rc = rA ? [rR / rA, rG / rA, rB / rA] : [0, 0, 0];
    const diff = Math.hypot(wc[0] - rc[0], wc[1] - rc[1], wc[2] - rc[2]);
    const hex = ([r, g, b]) => '#' + new THREE.Color(r, g, b).getHexString();
    console.log(`  coarse ${name.padEnd(20)} wall=${hex(wc)} roof=${hex(rc)} diff=${diff.toFixed(3)} tones=${distinctColors.size}`);
    if (distinctColors.size < 3 || diff < 0.04) badCoarse.push(`${name}: coarse wall=${hex(wc)} roof=${hex(rc)} diff=${diff.toFixed(3)} tones=${distinctColors.size}`);
  }
  assert.deepEqual(badCoarse, [], 'Coarse/far landmarks with single colour: ' + badCoarse.join('; '));
  console.log(`OK: ${standChecked} landmark stand-ins and ${coarseSamples.length} major landmarks coarse/far wall-vs-roof colours verified.`);
} finally {
  rmSync(tmp, { recursive: true, force: true });
  stop();
}
process.exit(0);

import * as T from 'three';

// Collapse a full leaf onto its two folded halves. The same sparse control
// vertices drive both meshes. Interpolate UV, normal and colour as well as
// position so that even a variegated leaf keeps its markings through the switch.
export function fold(source: T.BufferGeometry, rows: number[][], n: number) {
  const idx: number[] = [],
    vertices: number[] = [],
    weights: number[][] = [];
  for (const row of rows) {
    const base = vertices.length;
    for (let i = 0; i <= n; i++) {
      const k = Math.round((i * (row.length / 2 - 1)) / n);
      vertices.push(row[2 * k], row[2 * k + 1]);
      const j = base + 2 * i;
      if (i === 1) idx.push(j - 2, j, j + 1);
      else if (i > 1) idx.push(j - 2, j, j - 1);
      if (i > 1 && i < n) idx.push(j, j + 1, j - 1);
    }

    for (let i = 0; i < row.length; i += 2) {
      const first = row[i],
        last = row[i + 1],
        s = (i * n) / (row.length - 2),
        j = Math.min(n - 1, Math.floor(s)),
        t = s - j;
      for (let k = first; k <= (row[i + 2] ?? source.attributes.position.count) - 1; k++) {
        if (k > last + 1) break;
        const f = Math.min(1, Math.abs((source.attributes.uv.getX(k) - 0.5) * 2)),
          p = base + 2 * j;
        // Map the first and last strips into the triangular tips.
        if (!j) weights[k] = [p, p + 2, p + 3, 1 - t, t * (1 - f), t * f];
        else if (j === n - 1) weights[k] = [p, p + 1, p + 2, (1 - t) * (1 - f), (1 - t) * f, t];
        else if (f + t <= 1) weights[k] = [p, p + 1, p + 2, 1 - t - f, f, t];
        else weights[k] = [p + 3, p + 2, p + 1, t + f - 1, 1 - f, 1 - t];
      }
    }
    if (!base) for (let i = 0; i < idx.length; i += 3) [idx[i], idx[i + 1]] = [idx[i + 1], idx[i]];
  }
  const far = new T.BufferGeometry();
  far.setIndex(idx);
  for (const name of ['position', 'normal', 'uv', 'color']) {
    const a = source.getAttribute(name),
      s = a.itemSize,
      data = new Float32Array(vertices.length * s);
    vertices.forEach((v, i) => {
      for (let k = 0; k < s; k++) data[i * s + k] = a.array[v * s + k];
    });
    far.setAttribute(name, new T.BufferAttribute(data, s));
    const target = new Float32Array(a.count * s);
    weights.forEach(([i, j, l, u, v, w], p) => {
      for (let k = 0; k < s; k++) target[p * s + k] = u * data[i * s + k] + v * data[j * s + k] + w * data[l * s + k];
    });
    source.setAttribute('distant' + name, new T.BufferAttribute(target, s));
  }
  return far;
}

export type Aim = { x: number; y: number; z: number; inside: boolean; limit: number };
export type Change = (aim: Aim) => void;
export function details() {
  const changes: Change[] = [];
  // One bin per metre cube, regardless of species. Select by distance
  // to the cell centre, avoiding changes in priority on a camera turn.
  const bins = new Map<number, { x: number; y: number; z: number; cost: number }>();
  let budget = 0;
  const range = { value: 0 };
  const viewer = { value: new T.Vector4() };
  const decorated = new Map<T.Material, T.Material>();
  function near(source: T.Material) {
    if (decorated.has(source)) return decorated.get(source)!;
    const m = source.clone();
    // MeshStandardMaterial.copy resets defines to STANDARD. Preserve
    // transmission and the cuticle when the detailed blade takes over.
    m.defines = { ...source.defines };
    decorated.set(source, m);
    m.customProgramCacheKey = () => 'glasshouse-blade';
    m.onBeforeCompile = (shader) => {
      shader.uniforms.glasshouseEye = viewer;
      shader.uniforms.glasshouseRange = range;
      shader.vertexShader =
        `
    uniform vec4 glasshouseEye;uniform float glasshouseRange;
    attribute vec3 distantposition, distantnormal, distantcolor;
    attribute vec2 distantuv;
   ` +
        shader.vertexShader
          .replace(
            '#include <uv_vertex>',
            `
    vec3 cell = floor(instanceMatrix[3].xyz)+.5;
    float detail = (1.-smoothstep(glasshouseRange*.56,glasshouseRange,distance(cell,glasshouseEye.xyz)))*glasshouseEye.w;
    #include <uv_vertex>
    #ifdef USE_MAP
      vMapUv=mix(distantuv,vMapUv,detail);
    #endif`,
          )
          .replace(
            '#include <color_vertex>',
            `
    #include <color_vertex>
    vColor.xyz=mix(distantcolor*instanceColor,vColor.xyz,detail);`,
          )
          .replace(
            '#include <beginnormal_vertex>',
            '#include <beginnormal_vertex>\nobjectNormal=mix(distantnormal,objectNormal,detail);',
          )
          .replace(
            '#include <begin_vertex>',
            '#include <begin_vertex>\ntransformed=mix(distantposition,transformed,detail);',
          );
    };
    return m;
  }
  function split(mesh: T.InstancedMesh, far: T.BufferGeometry) {
    const mat = mesh.material as T.Material;
    const coarse = new T.InstancedMesh(far, mat, mesh.count);
    coarse.name = mesh.name + ' distant';
    mesh.material = near(mat);
    const cells = new Map<number, { x: number; y: number; z: number; ids: number[]; close: boolean }>();
    const src = mesh.instanceMatrix.array,
      rgb = mesh.instanceColor!.array;
    for (let i = 0; i < mesh.count; i++) {
      const x = Math.floor(src[i * 16 + 12]) + 0.5,
        y = Math.floor(src[i * 16 + 13]) + 0.5,
        z = Math.floor(src[i * 16 + 14]) + 0.5,
        key = x * 1024 + y * 32 + z;
      let cell = cells.get(key);
      if (!cell) cells.set(key, (cell = { x, y, z, ids: [], close: true }));
      cell.ids.push(i);
      let bin = bins.get(key);
      if (!bin) bins.set(key, (bin = { x, y, z, cost: 0 }));
      bin.cost += (mesh.geometry.index!.count - far.index!.count) / 3;
    }
    coarse.instanceColor = new T.InstancedBufferAttribute(new Float32Array(rgb.length), 3);
    coarse.castShadow = coarse.receiveShadow = true;
    mesh.computeBoundingSphere();
    coarse.boundingSphere = mesh.boundingSphere!.clone();
    // Each plant instance belongs to exactly one draw. Move only a cell
    // that changed level and fill the hole with the last live instance.
    // No re-sorting, new arrays or full matrix copies on a camera turn.
    const groups = [...cells.values()];
    const slot = new Int32Array(mesh.count),
      fineId = new Int32Array(mesh.count),
      farId = new Int32Array(mesh.count);
    for (let i = 0; i < mesh.count; i++) slot[i] = fineId[i] = i;
    coarse.count = 0;
    const copy = (to: T.InstancedMesh, dst: number, from: T.InstancedMesh, src: number) => {
      const a = to.instanceMatrix.array,
        b = from.instanceMatrix.array;
      for (let j = 0; j < 16; j++) a[16 * dst + j] = b[16 * src + j];
      const c = to.instanceColor!.array,
        d = from.instanceColor!.array;
      for (let j = 0; j < 3; j++) c[3 * dst + j] = d[3 * src + j];
    };
    const change = ({ x, y, z, inside, limit }: Aim) => {
      let dirty = false;
      for (let i = 0; i < groups.length; i++) {
        const c = groups[i],
          close = inside && (c.x - x) ** 2 + (c.y - y) ** 2 + (c.z - z) ** 2 < limit;
        if (close === c.close) continue;
        dirty = true;
        c.close = close;
        const src = close ? coarse : mesh,
          dst = close ? mesh : coarse;
        const from = close ? farId : fineId,
          to = close ? fineId : farId;
        for (let j = 0; j < c.ids.length; j++) {
          const id = c.ids[j],
            which = slot[id],
            last = --src.count;
          copy(dst, dst.count, src, which);
          to[dst.count] = id;
          slot[id] = dst.count++;
          if (which !== last) {
            copy(src, which, src, last);
            from[which] = from[last];
            slot[from[which]] = which;
          }
        }
      }
      if (!dirty) return;
      mesh.visible = !!mesh.count;
      coarse.visible = !!coarse.count;
      mesh.instanceMatrix.needsUpdate =
        mesh.instanceColor!.needsUpdate =
        coarse.instanceMatrix.needsUpdate =
        coarse.instanceColor!.needsUpdate =
          true;
    };
    changes.push(change);
    change({ x: 0, y: 0, z: 0, inside: false, limit: 0 });
    return coarse;
  }
  const aim: Aim = { x: 0, y: 0, z: 0, inside: false, limit: 0 };
  let cells: Array<{ x: number; y: number; z: number; cost: number }> = [];
  let order: Uint32Array, distances: Float32Array;
  function ready(g: T.Group, smallerWing: T.Group) {
    let base = 0;
    g.traverse((obj) => {
      if (obj instanceof T.InstancedMesh) base += (obj.count * obj.geometry.index!.count) / 3;
    });
    // Only one interior is visible. Reserve both exterior layers for the
    // overlapping doorway transition, and the larger interior.
    let hidden = 0;
    smallerWing.traverse((obj) => {
      if (obj instanceof T.InstancedMesh) hidden += (obj.count * obj.geometry.index!.count) / 3;
    });
    budget = Math.max(21000, 745000 - base + hidden);
    cells = [...bins.values()];
    order = new Uint32Array(cells.length);
    distances = new Float32Array(cells.length);
  }
  function limit(x: number, y: number, z: number) {
    // The first excluded cell supplies the radius. This is continuous
    // through exchanges of order, even when their triangle costs differ.
    let n = 0;
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i],
        d = (c.x - x) ** 2 + (c.y - y) ** 2 + (c.z - z) ** 2;
      if (d >= 16) continue;
      let j = n++;
      while (j && distances[j - 1] > d) {
        distances[j] = distances[j - 1];
        order[j] = order[j - 1];
        j--;
      }
      order[j] = i;
      distances[j] = d;
    }
    let remaining = budget;
    for (let j = 0; j < n; j++) {
      remaining -= cells[order[j]].cost;
      if (remaining < 0) return Math.max(0, distances[j] - 0.0001);
    }
    return 16;
  }
  function update(x: number, y: number, z: number, inside: boolean) {
    if (x === aim.x && y === aim.y && z === aim.z && inside === aim.inside) return;
    aim.x = x;
    aim.y = y;
    aim.z = z;
    aim.inside = inside;
    aim.limit = inside ? limit(x, y, z) : 0;
    range.value = Math.max(0.01, Math.sqrt(aim.limit) - 0.015);
    const edge = Math.min(2.6 - z, x + 69.15, -32.8 - x, z + 9.8);
    const hall = Math.min(5.05 - z, x + 32.8, -1.1 - x, z + 9.8);
    viewer.value.set(x, y, z, inside ? T.MathUtils.smoothstep(Math.max(edge, hall), 0, 0.85) : 0);
    for (let i = 0; i < changes.length; i++) changes[i](aim);
  }
  return { split, ready, update };
}

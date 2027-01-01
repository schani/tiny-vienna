// node scripts/fronts/run.mjs audit-roofs DIR [house|street] [--sheets]
// Geometric screening. A discrepancy is a photo review candidate, not proof of a defect.
import { mkdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import earcut from 'earcut';
import type { Pt2 } from '../../src/types';
import { Part, type V3 } from '../../src/geometry/heroes/iconicKit';
import { clearStamps } from '../../src/geometry/landmarks/palais-ephrussi/kit';
import { frontHeight, aboveFront, recessedAttic } from '../../src/geometry/fronts/roofJoin';
import { drawFront, layLines, type Line } from '../../src/geometry/fronts/build';
import type { FrontPlan } from '../../src/geometry/fronts/plan';
import { STREETS } from '../../src/geometry/fronts/streets';
import { PieceKind, RoofMaterial, type RoofModel } from '../../src/geometry/roofModel';

type House = { back: boolean; ring: Pt2[]; toRing: (i: number) => number; model: RoofModel; kind: Parameters<typeof drawFront>[3] };
// Reproduce the former whole-span filter on an older checkout for comparison.
const legacy = process.env.LEGACY_JOIN === '1';
function remainder(plan: FrontPlan, i: number, edge: RoofModel['outline'][0][0]) {
  const top = legacy ? plan.top : frontHeight(plan, i);
  return {
    top,
    spans: legacy
      ? edge.spans.filter((s) => Math.min(s.ya, s.yb) > top + 0.5 && Math.max(s.ya, s.yb) < (plan.clear ?? Infinity))
      : aboveFront(edge, top, plan.clear).spans,
  };
}
const categories = ['covered', 'open', 'blank', 'partial', 'material', 'tower', 'attic', 'mismatch', 'firewall'];
export function audit(dir: string, get: (id: string) => House, only?: string, sheets = false) {
  mkdirSync(dir, { recursive: true });
  const list = [],
    counts = categories.map(() => 0);
  let page = 0,
    cells: Buffer[] = [],
    labels: string[] = [];
  const flush = () => {
    if (!cells.length) return;
    const w = only ? 768 : 288,
      h = only ? 640 : 240,
      n = only ? 1 : 3,
      rows = Math.ceil(cells.length / n);
    const rgb = Buffer.alloc(w * 2 * n * (h + 24) * rows * 3, 36);
    cells.forEach((c, i) => {
      for (let j = 0; j < h; j++) c.copy(rgb, ((Math.floor(i / n) * (h + 24) + j) * n + (i % n)) * w * 6, j * w * 6, (j + 1) * w * 6);
    });
    execFileSync(
      'magick',
      [
        '-size',
        w * 2 * n + 'x' + (h + 24) * rows,
        '-depth',
        '8',
        'rgb:-',
        '-fill',
        'white',
        '-pointsize',
        '14',
        ...labels.flatMap((s, i) => ['-annotate', '+' + ((i % n) * 2 * w + 4) + '+' + (Math.floor(i / n) * (h + 24) + h + 17), s]),
        dir + '/sheet-' + page++ + '.jpg',
      ],
      { input: rgb },
    );
    cells = [];
    labels = [];
  };
  for (const [street, { fronts }] of Object.entries(STREETS))
    for (const plan of fronts) {
      if (only && only !== street && only !== plan.house) continue;
      const { model, ring, toRing, kind, back } = get(plan.house);
      const raw = plan.roof?.(model) ?? model;
      // Keep plan edge indices but reverse the parametric direction within each edge.
      const m = back
        ? {
            ...raw,
            outline: [
              raw.outline[0].map((edge) => ({
                ...edge,
                spans: edge.spans.map((s) => ({ a: 1 - s.b, b: 1 - s.a, ya: s.yb, yb: s.ya })).reverse(),
              })),
            ],
          }
        : raw;
      const lines = layLines(plan, ring, toRing);
      for (const index of [...(plan.atticTrim ?? []), ...Object.keys(plan.atticDepth ?? {}).map(Number)]) {
        if (!lines[index]) throw new Error(plan.house + ' missing attic line ' + index);
      }
      const reasons = new Set<string>(),
        spans = [],
        flags: string[] = [];
      const p = sheets || process.env.PANES ? drawFront(plan, ring, toRing, kind) : undefined;
      const glazing = p ? panes(p, m, plan, ring, toRing) : [];
      if (glazing.some((g) => g.behind)) reasons.add('covered');
      let score = 0;
      for (const [i, line] of plan.lines.entries()) {
        const top = legacy ? plan.top : frontHeight(plan, i),
          l = lines[i];
        const edges = line.edges.flatMap((e) => m.outline[0][e].spans);
        const heights = edges.flatMap((s) => [s.ya, s.yb]);
        const max = Math.max(...heights),
          min = Math.min(...heights);
        const rows = plan.rows.filter((r, k) => (!r.lines || r.lines.includes(i)) && line.rows?.[k] !== null);
        const drawn = Math.max(top, ...rows.map((r) => r.y[1]));
        const high = line.edges.flatMap((e) => {
          const j = toRing(e),
            a = ring[j],
            b = ring[(j + 1) % ring.length],
            length = Math.hypot(a[0] - b[0], a[1] - b[1]);
          return remainder(plan, i, m.outline[0][e]).spans.map((s) => ({ ...s, length }));
        });
        const mark = (s: string) => {
          reasons.add(s);
          flags.push(i + '-' + s);
        };
        const area = high.reduce((n, s) => n + (s.b - s.a) * s.length * ((s.ya + s.yb) / 2 - top), 0);
        if (high.some((s) => Math.min(s.ya, s.yb) > top + 0.5) && area > 2) {
          mark('blank');
          score += area;
        }
        if (!p && high.length && rows.some((r) => r.hi !== undefined && r.hi > top && r.at?.length !== 0 && r.lo !== undefined && r.lo < max))
          mark('covered');
        if (
          line.edges.some((e) => {
            const edge = m.outline[0][e],
              result = remainder(plan, i, edge);
            return edge.spans.some((s) => {
              const t = s.ya > s.yb ? s.a : s.b,
                high = Math.max(s.ya, s.yb);
              return (
                high > top + 0.3 &&
                high < (plan.clear ?? Infinity) &&
                !result.spans.some((c) => c.a <= t && c.b >= t && Math.max(c.ya, c.yb) >= high - 0.01)
              );
            });
          })
        )
          mark('open');
        if (
          area > 2 &&
          max - min > 1.5 &&
          l.length > 4 &&
          high.filter((s) => Math.min(s.ya, s.yb) > top + 0.5).length < edges.length &&
          high.some((s) => Math.min(s.ya, s.yb) > top + 0.5)
        )
          mark('partial');
        if (area > 2 && max > plan.top + 2 && l.length < 5 && drawn > plan.top + 1 && glazing.some((g) => g.line === i && g.behind)) mark('tower');
        if (area > 8 && max > top + 2.5 && !m.pieces.some((p) => p.kind === PieceKind.Dormer || p.kind === PieceKind.Window)) mark('attic');
        if (max > top + 0.3 || min < top - 0.3) mark('mismatch');
        if (area > 1 && line.edges.some((e) => m.outline[0][e].party)) mark('firewall');
        spans.push([i, +l.length.toFixed(2), top, min, max]);
      }
      if (m.faces.some((f) => f.material === RoofMaterial.Grey && f.pitch > 1.8 && f.color.r + f.color.g + f.color.b <= 1.35)) reasons.add('material');
      categories.forEach((c, i) => {
        if (reasons.has(c)) counts[i]++;
      });
      const exposed = [0, 0];
      const main = lines[Number(process.env.FRONT_LINE)] ?? lines.reduce((a, b) => (a.length > b.length ? a : b));
      const dx = (main.b[0] - main.a[0]) / main.length,
        dz = (main.b[1] - main.a[1]) / main.length;
      const view = [(main.a[0] + main.b[0]) / 2 - 14 * dz, (main.a[1] + main.b[1]) / 2 + 14 * dx, (Math.atan2(-dz, dx) * 180) / Math.PI];
      list.push({
        street,
        glazing,
        exposed,
        view,
        sheet: page,
        cell: cells.length,
        id: plan.house,
        score: Math.round(score),
        reasons: [...reasons],
        flags,
        spans,
        photos: plan.photos,
      });
      if (sheets && p) {
        roof(p, plan, m, ring, toRing);
        cells.push(render(p, main, plan.top, only ? 768 : 288, only ? 640 : 240, exposed));
        labels.push(street + ' ' + plan.house + ' ' + [...reasons].join(' '));

        if (cells.length === (only ? 1 : 15)) flush();
      }
      if (!legacy && plan.house === 'w107971974') {
        if (reasons.has('covered') || reasons.has('open') || reasons.has('blank') || reasons.has('mismatch'))
          throw new Error('Graben 16: broken junction at ' + flags.join(', '));
        if (p && (!p.tint.some((s, i) => s.startsWith('metal#') && p.pos[i * 9 + 1] > 31.45) || Math.max(...lines.map((l) => l.length)) < 23))
          throw new Error('Graben 16: missing zinc roof or incomplete outline');
        if (p) {
          // The five window facets end where the cap turns back over the two
          // receding slopes. Both corners need a continuous return below it.
          const pos = p.pos;
          for (const [x, z] of [lines[1].a, lines[5].b]) {
            const joined = p.tint.some((m, i) => {
              const at = (j: number, y: number) =>
                Math.hypot(pos[j] - x, pos[j + 1] - y, pos[j + 2] - z) < 0.01;
              return m.startsWith('metal#') && (at(i * 9, 25.45) || at(i * 9 + 3, 25.45)) && at(i * 9 + 6, 29.81);
            });
            if (!joined) throw new Error('Graben 16: open shoulder below the cap');
          }
        }
      }
      if (p) clearStamps();
    }
  flush();
  writeFileSync(
    dir + '/audit.json',
    JSON.stringify(
      list.sort((a, b) => b.score - a.score),
      null,
      1,
    ),
  );
  console.log(list.length, Object.fromEntries(categories.map((c, i) => [c, counts[i]])));
  return list.length > 0;
}

function roof(p: Part, plan: FrontPlan, m: RoofModel, ring: Pt2[], toRing: House['toRing']) {
  for (const f of m.faces) {
    if (plan.clear && f.rings[0].every((v) => f.y(...v) >= plan.clear!)) continue;
    if (plan.tilted && f.rings[0].some((v) => f.y(...v) >= plan.tilted!)) continue;
    const points = f.rings.flat(),
      tris = earcut(
        points.flat(),
        f.rings.slice(1).map((_, i) => f.rings.slice(0, i + 1).flat().length),
      );
    const v = (i: number): V3 => [points[i][0], f.y(...points[i]), points[i][1]];
    for (let i = 0; i < tris.length; i += 3) p.tri('#' + f.color.getHexString(), v(tris[i]), v(tris[i + 1]), v(tris[i + 2]));
  }
  for (const s of m.steps)
    if (Math.max(s.topP, s.topQ) < (plan.clear ?? Infinity))
      p.quad('#afa799', [s.p[0], s.bottomP, s.p[1]], [s.q[0], s.bottomQ, s.q[1]], [s.q[0], s.topQ, s.q[1]], [s.p[0], s.topP, s.p[1]]);
  for (const [i, l] of plan.lines.entries())
    for (const e of l.edges) {
      const j = toRing(e),
        a = ring[j],
        b = ring[(j + 1) % ring.length];
      const v = (t: number, h: number): V3 => [a[0] + t * (b[0] - a[0]), h, a[1] + t * (b[1] - a[1])];
      const { top, spans } = remainder(plan, i, m.outline[0][e]);
      if (!legacy && plan.atticDepth?.[i]) {
        recessedAttic(p, a, b, { ...m.outline[0][e], spans }, top, plan.atticDepth[i], plan.wall);
        continue;
      }
      for (const s of spans) p.quad('join#bcb4a6', v(s.a, top), v(s.b, top), v(s.b, s.yb), v(s.a, s.ya));
    }
}

// CPU z-buffer. Both cameras use the same front, from the pavement and above its right end.
function render(p: Part, l: Line, top: number, w: number, h: number, exposed: number[]) {
  const pixels = Buffer.alloc(6 * w * h, 218),
    pos = p.pos;
  const ux = (l.b[0] - l.a[0]) / l.length,
    uz = (l.b[1] - l.a[1]) / l.length;
  const size = Math.max(l.length * 1.17, top * 1.62);
  for (const above of [0, 1]) {
    const cover = new Uint8Array(w * h);
    const depth = new Float32Array(w * h).fill(Infinity);
    const yaw = above ? 0.48 : 0.08,
      dist = above ? size : Math.max(14, size * 0.56),
      y0 = above ? top + size * 0.55 : 1.7;
    const pitch = Math.atan2((above ? top * 0.95 : top * 0.57) - y0, dist),
      focal = (w * Math.hypot(dist, (above ? top * 0.95 : top * 0.57) - y0)) / size;
    const v = (i: number): V3 => {
      const x = pos[i] - l.a[0],
        z = pos[i + 2] - l.a[1],
        dy = pos[i + 1] - y0;
      const u = x * ux + z * uz - l.length / 2,
        d = z * ux - x * uz;
      const right = u * Math.cos(yaw) - d * Math.sin(yaw),
        forward = dist - d * Math.cos(yaw) - u * Math.sin(yaw);
      const t = forward * Math.cos(pitch) + dy * Math.sin(pitch);
      return [w / 2 + (focal * right) / t, h / 2 - (focal * (dy * Math.cos(pitch) - forward * Math.sin(pitch))) / t, 1 / t];
    };
    for (let i = 0; i < pos.length; i += 9) {
      if (p.tint[i / 9].startsWith('stain')) continue;
      const [x, y, z] = v(i),
        [a, b, c] = v(i + 3),
        [d, e, f] = v(i + 6);
      const det = (a - x) * (e - y) - (b - y) * (d - x);
      if (Math.abs(det) < 0.03 || Math.min(z, c, f) <= 0) continue;
      const lo = Math.max(0, Math.ceil(Math.min(x, a, d))),
        hi = Math.min(w - 1, Math.floor(Math.max(x, a, d)));
      const bot = Math.min(h - 1, Math.floor(Math.max(y, b, e)));
      const col = parseInt(p.tint[i / 9].split('#')[1] || '82776a', 16),
        k =
          0.63 +
          (0.35 * Math.abs(det)) / Math.hypot(det, (((c - z) * (e - y) - (f - z) * (b - y)) * w) / z, (((a - x) * (f - z) - (d - x) * (c - z)) * w) / z);
      for (let r = Math.max(0, Math.ceil(Math.min(y, b, e))); r <= bot; r++)
        for (let s = lo; s <= hi; s++) {
          const u = ((s - x) * (e - y) - (r - y) * (d - x)) / det,
            t = ((r - y) * (a - x) - (s - x) * (b - y)) / det;
          if (u < 0 || t < 0 || u + t > 1) continue;
          const q = -(z + u * (c - z) + t * (f - z)),
            idx = r * w + s;
          if (q >= depth[idx]) continue;
          depth[idx] = q;
          cover[idx] = +(p.tint[i / 9] === 'join#bcb4a6');
          const j = (r * 2 * w + above * w + s) * 3;
          pixels[j] = (col >> 16) * k;
          pixels[j + 1] = ((col >> 8) & 255) * k;
          pixels[j + 2] = (col & 255) * k;
        }
    }
    exposed[above] = cover.reduce((n, i) => n + i, 0);
  }
  return pixels;
}

// Test panes against the actual outline plane in metres. Tiny transoms and trims
// must not make an otherwise unglazed party wall count as a window.
function panes(p: Part, m: RoofModel, plan: FrontPlan, ring: Pt2[], toRing: House['toRing']) {
  const pos = p.pos,
    panes = [];
  for (let i = 0; i < p.tint.length; i++) {
    const j = i * 9,
      y = (pos[j + 1] + pos[j + 4] + pos[j + 7]) / 3;
    if (y <= plan.top + 0.08 || !/^(glass|warm|sky)#/.test(p.tint[i])) continue;
    panes.push({ y, x: (pos[j] + pos[j + 3] + pos[j + 6]) / 3, z: (pos[j + 2] + pos[j + 5] + pos[j + 8]) / 3 });
  }
  const hits = [];
  for (const [i, l] of plan.lines.entries())
    for (const e of l.edges) {
      const j = toRing(e),
        a = ring[j],
        b = ring[(j + 1) % ring.length],
        dx = b[0] - a[0],
        dz = b[1] - a[1],
        L = Math.hypot(dx, dz);
      const { top, spans } = remainder(plan, i, m.outline[0][e]);
      if (!spans.length) continue;
      const depths = [];
      for (const { x, y, z } of panes) {
        const t = ((x - a[0]) * dx + (z - a[1]) * dz) / (L * L),
          d = ((z - a[1]) * dx - (x - a[0]) * dz) / L;
        if (t <= 0 || t >= 1 || Math.abs(d) > 3 || y <= top + 0.08) continue;
        if (spans.some((s) => t >= s.a && t <= s.b && y < s.ya + ((s.yb - s.ya) * (t - s.a)) / (s.b - s.a))) depths.push(d);
      }
      if (depths.length)
        hits.push({
          line: i,
          edge: e,
          glazed: depths.length,
          behind: depths.filter((d) => d > (legacy ? 0 : (plan.atticDepth?.[i] ?? 0)) + 0.01).length,
          deepest: +Math.max(...depths).toFixed(2),
        });
    }
  return hits;
}

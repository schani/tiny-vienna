import type { Area } from '../render/detail';
import type { BuildingRecord, Pt2 } from '../types';
import { openings } from './throughWays';

/**
 * Exact single-point angular elevation skyline for opening on foot:
 * finds houses and landmarks in the line of sight up to 170 m (or further when taller than 8% of picture height),
 * skipping buildings fully hidden behind nearer solid walls.
 */

const BINS = 512;
const REACH = 170;
const MIN_FRAC = 0.08;
const MAX_RANGE = 900;

interface Entry {
  outer: Pt2[];
  cx: number;
  cz: number;
  r: number;
  key: string;
  roofTop: number;
  wallTop: number;
  wantedBase: boolean;
  solid: boolean;
}

const spotKey = (x: number, z: number): string => `${Math.round(x * 2)},${Math.round(z * 2)}`;

export type SkylineFn = (eyeX: number, eyeY: number, eyeZ: number, fx: number, fz: number, aspect: number) => Area;

export function createSkyline(allBuildings: BuildingRecord[], raisedBuildings: BuildingRecord[], passable: ReadonlySet<number>): SkylineFn {
  const entries: Entry[] = [];
  const recordKeys = new Set<string>();
  for (let i = 0; i < raisedBuildings.length; i++) {
    const b = raisedBuildings[i], raw = allBuildings[i];
    if (!b || b.outer.length < 3 || raw.h < 4) continue;
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (const [px, pz] of b.outer) {
      if (px < x0) x0 = px;
      if (px > x1) x1 = px;
      if (pz < z0) z0 = pz;
      if (pz > z1) z1 = pz;
    }
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    let r = 0;
    for (const [px, pz] of b.outer) {
      const d = Math.hypot(px - cx, pz - cz);
      if (d > r) r = d;
    }
    const key = spotKey(cx, cz);
    recordKeys.add(key);
    const roofTop = b.h;
    const wallTop = roofTop - (b.roofShape === 'flat' ? 0 : Math.max(0, b.roofH || 0)) - 1.0;
    const isDom = raw.name.startsWith('Stephansdom');
    // Grounded solid walls occlude behind them; elevated overhangs (minH > 2) and low open portals do not.
    // Multi-story passable buildings (>= 15 m, e.g. Hofburg Michaelertrakt) only open at ground arches; their upper walls still block skylines behind them.
    const solid = (isDom || ((!passable.has(i) || raw.h >= 15) && !(openings.get(raw.id)?.length))) && !(raw.minH && raw.minH > 2) && raw.h >= 6;
    entries.push({ outer: b.outer, cx, cz, r, key, roofTop, wallTop, wantedBase: true, solid });
  }

  let cacheKey = '';
  let cached: Area | null = null;
  const occSlope = new Float32Array(BINS);

  return (eyeX, eyeY, eyeZ, fx, fz, aspect) => {
    const ck = `${Math.round(eyeX)} ${Math.round(eyeY)} ${Math.round(eyeZ)} ${Math.round(fx * 50)} ${Math.round(fz * 50)} ${Math.round(aspect * 20)}`;
    if (ck === cacheKey && cached) return cached;
    cacheKey = ck;

    const rx = -fz, rz = fx;
    const halfV = aspect < 1 ? Math.min(0.75, Math.atan(Math.tan((31 * Math.PI) / 180) / Math.sqrt(aspect))) : (31 * Math.PI) / 180;
    const tanHalfV = Math.tan(halfV);
    const tanHalfH = tanHalfV * aspect * 1.04;
    const secHalfH = Math.hypot(1, tanHalfH);

    occSlope.fill(-9);
    const cands: Array<{ e: Entry; nearD: number; wanted: boolean; edges: Array<[number, number, number, number]> }> = [];

    for (let i = 0; i < entries.length; i++) {
      const e = entries[i];
      const cdx = e.cx - eyeX, cdz = e.cz - eyeZ;
      const alongC = cdx * fx + cdz * fz;
      if (alongC + e.r <= 0.5 || alongC - e.r > MAX_RANGE) continue;
      const acrossC = Math.abs(cdx * rx + cdz * rz);
      if (acrossC - e.r * secHalfH > (alongC + e.r) * tanHalfH) continue;

      const pts = e.outer, n = pts.length;
      const edges: Array<[number, number, number, number]> = [];
      let minD = Infinity;
      for (let k = 0; k < n; k++) {
        const a = pts[k], z = pts[(k + 1) % n];
        let aAlong = (a[0] - eyeX) * fx + (a[1] - eyeZ) * fz;
        let zAlong = (z[0] - eyeX) * fx + (z[1] - eyeZ) * fz;
        let aAcross = (a[0] - eyeX) * rx + (a[1] - eyeZ) * rz;
        let zAcross = (z[0] - eyeX) * rx + (z[1] - eyeZ) * rz;
        if (aAlong <= 0.5 && zAlong <= 0.5) continue;
        if (aAlong <= 0.5) {
          const t = (0.5 - aAlong) / (zAlong - aAlong);
          aAlong = 0.5;
          aAcross += (zAcross - aAcross) * t;
        }
        if (zAlong <= 0.5) {
          const t = (0.5 - zAlong) / (aAlong - zAlong);
          zAlong = 0.5;
          zAcross += (aAcross - zAcross) * t;
        }
        let u0 = aAcross / aAlong, u1 = zAcross / zAlong;
        let d0 = aAlong, d1 = zAlong;
        if (u0 > u1) { [u0, u1] = [u1, u0]; [d0, d1] = [d1, d0]; }
        if (u1 < -tanHalfH || u0 > tanHalfH) continue;
        const span = u1 - u0;
        if (span > 1e-6) {
          if (u0 < -tanHalfH) { const t = (-tanHalfH - u0) / span; d0 = 1 / ((1 - t) / d0 + t / d1); u0 = -tanHalfH; }
          if (u1 > tanHalfH) { const t = (tanHalfH - u0) / (u1 - u0); d1 = 1 / ((1 - t) / d0 + t / d1); u1 = tanHalfH; }
        }
        const ed = Math.min(d0, d1);
        if (ed < minD) minD = ed;
        edges.push([u0, u1, d0, d1]);
      }
      if (!edges.length) continue;
      const nearD = Math.max(1, minD);
      const frac = Math.max(0, e.roofTop - eyeY) / (2 * nearD * tanHalfV);
      const wanted = e.wantedBase && (nearD < REACH || frac >= MIN_FRAC);
      if (!wanted && !e.solid) continue;
      cands.push({ e, nearD, wanted, edges });
    }
    cands.sort((a, b) => a.nearD - b.nearD);

    const visibleKeys = new Set<string>();
    for (const c of cands) {
      if (c.wanted) {
        let vis = c.nearD < 22;
        if (!vis) {
          for (const [u0, u1, d0, d1] of c.edges) {
            const b0 = Math.max(0, Math.floor(((u0 + tanHalfH) / (2 * tanHalfH)) * BINS));
            const b1 = Math.min(BINS - 1, Math.ceil(((u1 + tanHalfH) / (2 * tanHalfH)) * BINS));
            const span = Math.max(1e-6, u1 - u0);
            for (let bin = b0; bin <= b1; bin++) {
              const u = -tanHalfH + ((bin + 0.5) / BINS) * (2 * tanHalfH);
              const t = Math.max(0, Math.min(1, (u - u0) / span));
              const invD = (1 - t) / d0 + t / d1;
              if ((c.e.roofTop - eyeY) * invD > occSlope[bin]) { vis = true; break; }
            }
            if (vis) break;
          }
        }
        if (vis) visibleKeys.add(c.e.key);
      }
      if (c.e.solid && c.e.wallTop > eyeY) {
        for (const [u0, u1, d0, d1] of c.edges) {
          const b0 = Math.max(0, Math.ceil(((u0 + tanHalfH) / (2 * tanHalfH)) * BINS));
          const b1 = Math.min(BINS - 1, Math.floor(((u1 + tanHalfH) / (2 * tanHalfH)) * BINS));
          const span = Math.max(1e-6, u1 - u0);
          for (let bin = b0; bin <= b1; bin++) {
            const u = -tanHalfH + ((bin + 0.5) / BINS) * (2 * tanHalfH);
            const t = Math.max(0, Math.min(1, (u - u0) / span));
            const invD = (1 - t) / d0 + t / d1;
            const sl = (c.e.wallTop - eyeY) * invD;
            if (sl > occSlope[bin]) occSlope[bin] = sl;
          }
        }
      }
    }

    const snapOcc = new Float32Array(occSlope);
    cached = (px, pz, r, top) => {
      const k = spotKey(px, pz);
      if (recordKeys.has(k)) return visibleKeys.has(k);
      // Fallback for synthetic landmark spots without a matching building record.
      const dx = px - eyeX, dz = pz - eyeZ, d = Math.hypot(dx, dz);
      if (d - r < 22) return true;
      const along = dx * fx + dz * fz;
      if (along + r <= 0.5 || along - r > MAX_RANGE) return false;
      const across = dx * rx + dz * rz;
      if (Math.abs(across) - r * secHalfH > (along + r) * tanHalfH) return false;
      const nearD = Math.max(1, along - r);
      const h = top !== undefined ? Math.max(0, top - 12 - eyeY) : 20;
      if (nearD >= REACH && h / (2 * nearD * tanHalfV) < MIN_FRAC) return false;
      const uMid = across / Math.max(1, along);
      const uHalf = (r / Math.max(1, nearD)) * secHalfH;
      const b0 = Math.max(0, Math.floor(((uMid - uHalf + tanHalfH) / (2 * tanHalfH)) * BINS));
      const b1 = Math.min(BINS - 1, Math.ceil(((uMid + uHalf + tanHalfH) / (2 * tanHalfH)) * BINS));
      const sl = (top !== undefined ? top - eyeY : 20) / nearD;
      for (let bin = b0; bin <= b1; bin++) if (sl > snapOcc[bin]) return true;
      return false;
    };
    return cached;
  };
}

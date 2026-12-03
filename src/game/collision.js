// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — Geometria de colision 2D: distancias, circulos, linea de vision y separacion
//  src/game/collision.js
// =====================================================================
import { ARENA } from '../world/arena.js';

export function d2(ax, az, bx, bz) { const dx = ax - bx, dz = az - bz; return Math.sqrt(dx * dx + dz * dz); }
// primer contacto de un segmento con un círculo (0..1) o -1
export function segCircle(ax, az, bx, bz, cx, cz, r) {
  const dx = bx - ax, dz = bz - az, fx = ax - cx, fz = az - cz;
  const c = fx * fx + fz * fz - r * r;
  if (c <= 0) return 0;
  const a = dx * dx + dz * dz; if (a < 1e-9) return -1;
  const b = 2 * (fx * dx + fz * dz);
  let disc = b * b - 4 * a * c; if (disc < 0) return -1;
  disc = Math.sqrt(disc);
  const t = (-b - disc) / (2 * a);
  return t >= 0 && t <= 1 ? t : -1;
}
export function rayCircle(ox, oz, dx, dz, cx, cz, r) {
  const fx = ox - cx, fz = oz - cz, b = fx * dx + fz * dz, c = fx * fx + fz * fz - r * r;
  const disc = b * b - c; if (disc < 0) return -1;
  const s = Math.sqrt(disc), t1 = -b - s, t2 = -b + s;
  return t1 > 0 ? t1 : t2 > 0 && c > 0 ? t2 : -1;
}
export function losBlocked(ax, az, bx, bz) { for (const p of ARENA.pillars) if (segCircle(ax, az, bx, bz, p.x, p.z, p.r * 0.9) >= 0) return true; return false; }
export function resolveStatic(pos, r, vel, bounce = 0) {
  let hit = false;
  for (const p of ARENA.pillars) {
    const dx = pos.x - p.x, dz = pos.z - p.z, min = p.r + r, dd = dx * dx + dz * dz;
    if (dd < min * min) {
      const d = Math.sqrt(dd) || 1e-4, nx = dx / d, nz = dz / d;
      pos.x = p.x + nx * min; pos.z = p.z + nz * min;
      if (vel) { const vn = vel.x * nx + vel.z * nz; if (vn < 0) { vel.x -= (1 + bounce) * vn * nx; vel.z -= (1 + bounce) * vn * nz; } }
      hit = true;
    }
  }
  const R = ARENA.R - r, d = Math.hypot(pos.x, pos.z);
  if (d > R) {
    const nx = pos.x / d, nz = pos.z / d; pos.x = nx * R; pos.z = nz * R;
    if (vel) { const vn = vel.x * nx + vel.z * nz; if (vn > 0) { vel.x -= (1 + bounce) * vn * nx; vel.z -= (1 + bounce) * vn * nz; } }
    hit = true;
  }
  return hit;
}

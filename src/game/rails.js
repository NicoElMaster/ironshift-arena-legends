// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — Riel perforante: trazado instantaneo que atraviesa filas
//  src/game/rails.js
// =====================================================================
import * as THREE from 'three';
import { FX, sparkBurst } from '../engine/fx/effects.js';
import { additive } from '../engine/materials.js';
import { rand } from '../engine/math.js';
import { ARENA } from '../world/arena.js';
import { rayCircle } from './collision.js';
import { damageEnemy } from './combat.js';
import { G } from './state.js';

// ---------------- riel perforante (impacto instantáneo) ----------------
export const RAIL = { items: [] };
export function initRails(scene) {
  const g = new THREE.BoxGeometry(1, 1, 1); g.translate(0, 0, 0.5);
  for (let i = 0; i < 8; i++) {
    const outer = new THREE.Mesh(g, additive(0xffffff, 0.8)), inner = new THREE.Mesh(g, additive(0xffffff, 1));
    outer.visible = inner.visible = false; outer.renderOrder = inner.renderOrder = 5;
    scene.add(outer); scene.add(inner);
    RAIL.items.push({ outer, inner, t: 0, life: 0.2, on: false, L: 1 });
  }
}
export function railShot(ox, oy, oz, dx, dz, dmg, range, col, kind) {
  let L = range;
  for (const p of ARENA.pillars) { const t = rayCircle(ox, oz, dx, dz, p.x, p.z, p.r); if (t > 0 && t < L) L = t; }
  const tw = rayCircle(ox, oz, dx, dz, 0, 0, ARENA.R + 0.4); if (tw > 0 && tw < L) L = tw;
  for (const e of G.enemies) {
    if (!e.alive || e.spawnT > 0.3) continue;
    const ex = e.pos.x - ox, ez = e.pos.z - oz, t = ex * dx + ez * dz;
    if (t < 0 || t > L + e.r) continue;
    if (Math.abs(ex * dz - ez * dx) < e.r + 0.35) {
      damageEnemy(e, dmg, kind);
      sparkBurst(FX.sparks, e.pos.x, oy, e.pos.z, 8, col, 8, 0.35, 0.24, 6);
      if (e.def.light) { e.knock.x += dx * 7; e.knock.z += dz * 7; }
    }
  }
  const it = RAIL.items.find((r) => !r.on) || RAIL.items[0];
  it.on = true; it.t = 0; it.L = L;
  const a = Math.atan2(dx, dz);
  for (const ms of [it.outer, it.inner]) { ms.visible = true; ms.position.set(ox, oy, oz); ms.rotation.set(0, a, 0); }
  it.outer.material.color.setRGB(col[0] * 0.8, col[1] * 0.8, col[2] * 0.8); it.inner.material.color.setRGB(2.6, 2.6, 2.8);
  for (let i = 1; i <= 8; i++) { const k = (i / 8) * L; FX.sparks.emit(ox + dx * k, oy, oz + dz * k, rand(-1, 1), rand(0, 1.5), rand(-1, 1), 0.35, 0.5, 0.05, col[0], col[1], col[2], { drag: 3 }); }
  sparkBurst(FX.sparks, ox + dx * L, oy, oz + dz * L, 10, col, 9, 0.4, 0.26, 6);
  G.shake = Math.max(G.shake, 0.1);
}
export function updateRails(dt) {
  for (const it of RAIL.items) {
    if (!it.on) continue;
    it.t += dt;
    const k = it.t / it.life;
    if (k >= 1) { it.on = false; it.outer.visible = it.inner.visible = false; continue; }
    const w = 1 - k;
    it.outer.scale.set(0.42 * w + 0.05, 0.42 * w + 0.05, it.L); it.inner.scale.set(0.12 * w + 0.02, 0.12 * w + 0.02, it.L);
    it.outer.material.opacity = w * 0.8; it.inner.material.opacity = w;
  }
}

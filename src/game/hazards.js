// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — Peligros persistentes en el suelo: charcos de plasma y estelas quemantes
//  src/game/hazards.js
// =====================================================================
import * as THREE from 'three';
import { FX } from '../engine/fx/effects.js';
import { additive } from '../engine/materials.js';
import { HPI, rand } from '../engine/math.js';
import { TEX } from '../engine/textures.js';
import { d2 } from './collision.js';
import { damageEnemy } from './combat.js';
import { G, P } from './state.js';

// ---------------- estela de plasma (peligros en el suelo) ----------------
export const HZ = { items: [], t: 0 };
export function initHazards(scene) {
  const g = new THREE.PlaneGeometry(2, 2); g.rotateX(-HPI);
  for (let i = 0; i < 44; i++) {
    const ms = new THREE.Mesh(g, additive(0xff4fd8, 0.7, TEX.glow)); ms.visible = false; ms.renderOrder = 2; scene.add(ms);
    HZ.items.push({ ms, on: false, x: 0, z: 0, t: 0, life: 2.6, r: 1.3, tick: 0 });
  }
}
function dropHazard(x, z, r = 1.3, life = 2.6) {
  const it = HZ.items.find((h) => !h.on) || HZ.items[(HZ.t++) % HZ.items.length];
  it.on = true; it.x = x; it.z = z; it.t = 0; it.life = life; it.r = r; it.tick = 0;
  it.ms.position.set(x, 0.09, z); it.ms.scale.setScalar(r); it.ms.visible = true;
}
export function plasmaTrail(dt) {
  P.trailT = (P.trailT || 0) - dt;
  if (P.trailT > 0) return;
  P.trailT = 0.055;
  dropHazard(P.pos.x - Math.sin(P.heading) * 1.4, P.pos.z - Math.cos(P.heading) * 1.4);
}
export function updateHazards(dt) {
  for (const h of HZ.items) {
    if (!h.on) continue;
    h.t += dt; h.tick -= dt;
    const k = h.t / h.life;
    if (k >= 1) { h.on = false; h.ms.visible = false; continue; }
    h.ms.material.opacity = 0.75 * (1 - k * k) * (0.8 + Math.random() * 0.2);
    h.ms.scale.setScalar(h.r * (0.8 + 0.25 * Math.sin(h.t * 9)));
    if (Math.random() < 0.12) FX.sparks.emit(h.x + rand(-0.6, 0.6), 0.2, h.z + rand(-0.6, 0.6), 0, rand(2, 4), 0, 0.4, 0.4, 0.05, 2.8, 0.7, 2.4, { drag: 2 });
    if (h.tick <= 0) {
      h.tick = 0.25;
      for (const e of G.enemies) if (e.alive && e.spawnT <= 0 && d2(e.pos.x, e.pos.z, h.x, h.z) < h.r + e.r) damageEnemy(e, 8 * P.mods.ram, 'plasma');
    }
  }
}

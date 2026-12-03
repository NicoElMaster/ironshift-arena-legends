// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — Recogidas: ionita, reparacion y potenciadores
//  src/world/pickups.js
// =====================================================================
import * as THREE from 'three';
import { SND } from '../engine/audio.js';
import { FX } from '../engine/fx/effects.js';
import { CY, TOR } from '../engine/geometry.js';
import { glow } from '../engine/materials.js';
import { rand } from '../engine/math.js';
import { addOD } from '../game/combat.js';
import { applyPower, initPwPickups, makePickupMesh } from '../game/powers.js';
import { addXP } from '../game/progression.js';
import { G, P } from '../game/state.js';
import { UI } from '../ui/hud.js';
import { ARENA } from './arena.js';

// ---------------- recolección: ionita y núcleos de reparación ----------------
export const PK = { pools: { ion: [], heal: [] }, geo: {}, mat: {}, ring: null, halo: null };
export function initPickups() {
  PK.geo = { ion: new THREE.OctahedronGeometry(0.3, 0), heal: CY(0.2, 0.2, 0.42, 12) };
  PK.mat = { ion: glow(0x3ad7ff, 3.6), heal: glow(0x46ff8a, 3.2) };
  PK.ring = TOR(0.34, 0.035, 6, 20);
  initPwPickups();
}
export function spawnPickup(kind, x, z) {
  let p = PK.pools[kind].pop();
  if (!p) p = makePickupMesh(kind);
  p.t = 0; p.vx = rand(-4, 4); p.vz = rand(-4, 4); p.x = x; p.z = z; p.attract = false;
  p.mesh.position.set(x, 0.9, z); p.mesh.visible = true;
  ARENA.scene.add(p.mesh); G.pickups.push(p);
}
export function releasePickup(p) { ARENA.scene.remove(p.mesh); PK.pools[p.kind].push(p); }
export function updatePickups(dt) {
  const mag = 5.6 * P.mods.magnet, grab = P.mech && P.mech.T > 0.5 ? 1.9 : 1.4;
  for (let i = G.pickups.length - 1; i >= 0; i--) {
    const p = G.pickups[i];
    p.t += dt;
    p.vx *= Math.exp(-4 * dt); p.vz *= Math.exp(-4 * dt);
    p.x += p.vx * dt; p.z += p.vz * dt;
    const L = Math.hypot(p.x, p.z); if (L > ARENA.R - 1) { p.x *= (ARENA.R - 1) / L; p.z *= (ARENA.R - 1) / L; }
    const dx = P.pos.x - p.x, dz = P.pos.z - p.z, d = Math.hypot(dx, dz);
    if (P.alive && (d < mag || G.vacuum > 0)) p.attract = true;
    if (p.attract && P.alive && d > 0.01) { const s = Math.min(d, (16 + Math.max(0, mag - d) * 4) * dt); p.x += dx / d * s; p.z += dz / d * s; }
    p.mesh.position.set(p.x, 0.8 + Math.sin(p.t * 3 + i) * 0.15, p.z);
    const pw = p.kind.startsWith('pw_'), life = pw ? 16 : 14;
    p.core.rotation.y += dt * (pw ? 2 : 3); p.core.rotation.x = p.kind === 'ion' ? 0.4 : 0;
    if (pw) { p.mesh.children[p.mesh.children.length - 1].rotation.z += dt * 2.4; p.mesh.position.y += 0.25; }
    p.mesh.visible = p.t < life - 3 || Math.floor(p.t * 8) % 2 === 0;
    if (P.alive && d < grab) {
      if (p.kind === 'ion') { G.ion += G.ionMult; addXP(G.ionMult); addOD(4); G.score += 10; SND.pickup('ion'); }
      else if (p.kind === 'heal') { P.hp = Math.min(P.maxHp, P.hp + P.maxHp * 0.25); SND.pickup('heal'); UI.popup(P.pos.x, 3.4, P.pos.z, '+REPARACIÓN', false); }
      else applyPower(p.kind.slice(3));
      FX.sparks.emit(p.x, 0.9, p.z, 0, 2, 0, 0.3, 1.2, 0.2, p.kind === 'ion' ? 0.5 : 0.6, p.kind === 'ion' ? 2.2 : 2.6, p.kind === 'ion' ? 2.8 : 1.2, { drag: 3 });
      releasePickup(p); G.pickups.splice(i, 1); continue;
    }
    if (p.t > life) { releasePickup(p); G.pickups.splice(i, 1); }
  }
}

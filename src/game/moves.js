// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — Dash, turbo, torreta de vehiculo y especiales de embestida
//  src/game/moves.js
// =====================================================================
import { SND } from '../engine/audio.js';
import { FX, smokePuff, sparkBurst } from '../engine/fx/effects.js';
import { clamp, rand } from '../engine/math.js';
import { Input } from '../ui/input.js';
import { d2 } from './collision.js';
import { damageEnemy } from './combat.js';
import { G, P, colorArr } from './state.js';
import { _xw, nearestEnemy } from './weapons.js';

// ---------------- dash (robot) ----------------
export function tryDash() {
  if (!P.alive || P.dashCd > 0 || P.mech.target !== 0 || P.mech.busy) return false;
  const mv = Input.move; let dx = mv.x, dz = mv.y; const L = Math.hypot(dx, dz);
  if (L < 0.2) { dx = Math.sin(P.bodyYaw); dz = Math.cos(P.bodyYaw); } else { dx /= L; dz /= L; }
  P.dashT = 0.17; P.dashX = dx; P.dashZ = dz; P.dashCd = 1.3 * P.mods.dashCd; P.inv = Math.max(P.inv, 0.28); P.dashHits.length = 0;
  SND.dash();
  const c = colorArr(P.def.accent, 2);
  for (let i = 0; i < 14; i++) FX.sparks.emit(P.pos.x + rand(-0.4, 0.4), rand(0.3, 2.6), P.pos.z + rand(-0.4, 0.4), -dx * rand(4, 10), rand(-0.5, 0.5), -dz * rand(4, 10), 0.3, 0.45, 0.05, c[0], c[1], c[2], { drag: 3 });
  return true;
}
export function dashStep() {
  const c = colorArr(P.def.accent, 1.8);
  FX.sparks.emit(P.pos.x + rand(-0.3, 0.3), rand(0.4, 2.8), P.pos.z + rand(-0.3, 0.3), 0, 0.2, 0, 0.25, 0.7, 0.2, c[0], c[1], c[2], { drag: 4, a: 0.7 });
  if (P.mods.dashDmg <= 0) return;
  for (const e of G.enemies) {
    if (!e.alive || e.spawnT > 0 || P.dashHits.includes(e)) continue;
    if (d2(e.pos.x, e.pos.z, P.pos.x, P.pos.z) < e.r + 1.1) {
      P.dashHits.push(e); damageEnemy(e, P.mods.dashDmg * P.mods.dmg, 'dash');
      e.knock.x += P.dashX * (e.def.light ? 12 : 3); e.knock.z += P.dashZ * (e.def.light ? 12 : 3);
      sparkBurst(FX.sparks, e.pos.x, 1.2, e.pos.z, 10, c, 8, 0.3, 0.24, 6);
    }
  }
}

// ---------------- torreta automática del vehículo ----------------
export function vehicleTurret(dt) {
  P.turretCd -= dt;
  if (P.turretCd > 0) return;
  const m = P.mech; _xw.copy(m.turretPos); m.root.localToWorld(_xw);
  const tgt = nearestEnemy(_xw.x, _xw.z, 22, true);
  if (!tgt) { P.turretCd = 0.12; return; }
  P.turretCd = 0.24 / (P.mods.turret * P.mods.rate * (P.odT > 0 ? 1.8 : 1));
  const sp = 62, lead = d2(tgt.pos.x, tgt.pos.z, _xw.x, _xw.z) / sp;
  let ux = tgt.pos.x + tgt.vel.x * lead - _xw.x, uz = tgt.pos.z + tgt.vel.z * lead - _xw.z;
  const UL = Math.hypot(ux, uz) || 1; ux /= UL; uz /= UL;
  const c = colorArr(P.def.accent, 2.2), y = clamp(_xw.y, 1.0, 3.2);
  FX.pb.spawn(_xw.x, y, _xw.z, ux * sp, 0, uz * sp, { dmg: 8 * P.mods.dmg * P.mods.turret * (P.odT > 0 ? 1.25 : 1), life: 0.6, color: c, w: 0.75, len: 1.0, src: 'turret' });
  FX.sparks.emit(_xw.x, y, _xw.z, ux * 3, 0, uz * 3, 0.06, 0.9, 0.3, c[0], c[1], c[2], { drag: 6 });
  SND.shot('turret', 0, 0.7);
}

// ---------------- embestidas especiales ----------------
export function quakeBlast(x, z, R, dmg) {
  FX.boom.spawn(x, 0.4, z, { color: 0xffb347, size: 2.2, ring: R, life: 0.6, light: 110 });
  smokePuff(x, 0.3, z, 8, 1.6, 0.16);
  FX.debris.burst(x, 0.4, z, 14, 0x6a5a48, 9, 0.9);
  sparkBurst(FX.sparks, x, 0.4, z, 40, [2.6, 1.6, 0.6], 12, 0.6, 0.3, 10);
  for (const e of G.enemies) {
    if (!e.alive || e.spawnT > 0) continue;
    const dx = e.pos.x - x, dz = e.pos.z - z, d = Math.hypot(dx, dz);
    if (d > R + e.r) continue;
    damageEnemy(e, dmg * (1 - (d / R) * 0.45), 'quake');
    const k = (e.def.boss ? 1.5 : e.def.light ? 20 : 8) * (1 - d / (R + e.r));
    e.knock.x += dx / (d || 1) * k; e.knock.z += dz / (d || 1) * k;
    e.stun = Math.max(e.stun || 0, e.def.boss ? 0.2 : 0.9);
  }
  SND.quake(); G.shake = Math.max(G.shake, 0.55); G.hitStop = Math.max(G.hitStop, 0.05);
}
export function drillRam(dt) {
  P.drillTick = (P.drillTick || 0) - dt;
  const fx = Math.sin(P.heading), fz = Math.cos(P.heading);
  if (Math.random() < 0.6) { const tx = P.pos.x + fx * 3.3, tz = P.pos.z + fz * 3.3; FX.sparks.emit(tx, 1.0, tz, rand(-5, 5), rand(1, 5), rand(-5, 5), 0.3, 0.3, 0.05, 2.6, 2.0, 1.0, { drag: 2, grav: 9 }); }
  if (P.drillTick > 0) return;
  P.drillTick = 0.09;
  let hit = false;
  for (const e of G.enemies) {
    if (!e.alive || e.spawnT > 0) continue;
    const dx = e.pos.x - P.pos.x, dz = e.pos.z - P.pos.z;
    const fwd = dx * fx + dz * fz, side = dx * fz - dz * fx;
    if (fwd < 0.4 || fwd > 3.6 + e.r || Math.abs(side) > 1.0 + e.r) continue;
    damageEnemy(e, P.def.ram.dmg * P.mods.ram, 'ram');
    hit = true;
    const sg = side >= 0 ? 1 : -1, k = e.def.boss ? 0.8 : e.def.light ? 9 : 4;
    e.knock.x += fz * sg * k + fx * k * 0.6; e.knock.z += -fx * sg * k + fz * k * 0.6;
    sparkBurst(FX.sparks, e.pos.x, 1.0, e.pos.z, 6, [2.8, 2.0, 0.9], 9, 0.3, 0.22, 8);
    if (e.def.boss) P.vSpeed *= 0.85;
  }
  if (hit) { G.shake = Math.max(G.shake, 0.2); SND.drill(); }
}

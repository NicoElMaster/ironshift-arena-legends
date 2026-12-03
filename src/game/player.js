// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — Control del jugador: apuntado, movimiento en robot y en vehiculo, transformacion
//  src/game/player.js
// =====================================================================
import * as THREE from 'three';
import { SND } from '../engine/audio.js';
import { FX, sparkBurst } from '../engine/fx/effects.js';
import { PI, TAU, V3, angDiff, clamp, damp, dampAngle, rand } from '../engine/math.js';
import { Input } from '../ui/input.js';
import { ARENA } from '../world/arena.js';
import { callAlly } from './ally.js';
import { d2, losBlocked, resolveStatic } from './collision.js';
import { checkRam, damageEnemy, endOverdrive, spinAttack, startTurbo, tryOverdrive, updateFire } from './combat.js';
import { plasmaTrail } from './hazards.js';
import { dashStep, tryDash, vehicleTurret } from './moves.js';
import { G, P, _v1, cam, colorArr } from './state.js';
import { autoFireTarget } from './weapons.js';

// ---------------- jugador ----------------
const _ray = new THREE.Raycaster(), _aimPlane = new THREE.Plane(new V3(0, 1, 0), -1.6);
function updateAim(dt) {
  if (Input.mode === 'touch') {
    const tgt = findAutoTarget();
    P.autoT = tgt;
    if (tgt) P.aimPoint.set(tgt.pos.x, 1.6, tgt.pos.z);
    else {
      const mv = Input.move;
      if (Math.hypot(mv.x, mv.y) > 0.2) P.aimPoint.set(P.pos.x + mv.x * 10, 1.6, P.pos.z + mv.y * 10);
      else P.aimPoint.set(P.pos.x + Math.sin(P.bodyYaw) * 10, 1.6, P.pos.z + Math.cos(P.bodyYaw) * 10);
    }
  } else {
    _ray.setFromCamera(Input.ndc, cam);
    if (_ray.ray.intersectPlane(_aimPlane, _v1)) P.aimPoint.copy(_v1);
  }
  const ay = Math.atan2(P.aimPoint.x - P.pos.x, P.aimPoint.z - P.pos.z);
  P.aimYaw = Input.mode === 'touch' ? dampAngle(P.aimYaw, ay, 16, dt) : ay;
}
function findAutoTarget() {
  let best = null, bs = 1e9;
  for (const e of G.enemies) {
    if (!e.alive || e.spawnT > 0.2) continue;
    const d = d2(e.pos.x, e.pos.z, P.pos.x, P.pos.z);
    if (d > 30) continue;
    const ang = Math.abs(angDiff(P.bodyYaw, Math.atan2(e.pos.x - P.pos.x, e.pos.z - P.pos.z)));
    const s = d + ang * 4 + (losBlocked(P.pos.x, P.pos.z, e.pos.x, e.pos.z) ? 25 : 0) - (e.def.boss ? 4 : 0);
    if (s < bs) { bs = s; best = e; }
  }
  return best;
}
function robotMove(dt, mv, ml) {
  const def = P.def, m = P.mech;
  const spd = def.rSpeed * P.mods.speed * (P.odT > 0 ? 1.12 : 1) * (m.busy ? 0.8 : 1);
  if (P.dashT > 0) { P.dashT -= dt; P.vel.x = P.dashX * 34; P.vel.z = P.dashZ * 34; dashStep(); }
  else { P.vel.x = damp(P.vel.x, mv.x * spd, 11, dt); P.vel.z = damp(P.vel.z, mv.y * spd, 11, dt); }
  const speed = Math.hypot(P.vel.x, P.vel.z);
  let moveSign = 1;
  if (ml > 0.15) {
    const mdir = Math.atan2(mv.x, mv.y);
    let desired = mdir;
    if (Math.abs(angDiff(mdir, P.aimYaw)) > 1.95) { desired = mdir + PI; moveSign = -1; }
    P.bodyYaw = dampAngle(P.bodyYaw, desired, 10, dt);
  } else if (Math.abs(angDiff(P.bodyYaw, P.aimYaw)) > 0.9) P.bodyYaw = dampAngle(P.bodyYaw, P.aimYaw, 6, dt);
  return { speedN: clamp(speed / (def.rSpeed * 0.9), 0, 1), moveSign, aimRel: angDiff(P.bodyYaw, P.aimYaw), firing: (P.wantFire && m.T < 0.25 && m.target === 0) || P.burst > 0, turn: 0, accel: 0, vspeed: 0 };
}
function vehicleMove(dt, mv, ml) {
  const def = P.def;
  const turbo = P.turboT > 0;
  const vmax = def.vSpeed * P.mods.speed * (turbo ? 1.65 : 1) * (P.odT > 0 ? 1.1 : 1);
  let throttle = 0, turnRate = 0;
  if (ml > 0.15) {
    const desired = Math.atan2(mv.x, mv.y);
    const diff = angDiff(P.heading, desired);
    const maxTurn = def.turn * (turbo ? 0.8 : 1) * dt;
    const tr = clamp(diff, -maxTurn, maxTurn);
    P.heading += tr; turnRate = tr / Math.max(dt, 1e-4);
    throttle = ml * (Math.abs(diff) > 2.3 ? 0.45 : 1);
  }
  if (turbo) throttle = 1;
  const prev = P.vSpeed;
  P.vSpeed = damp(P.vSpeed, throttle * vmax, throttle > 0 ? (turbo ? 5 : 1.9) : 1.4, dt);
  const fx = Math.sin(P.heading), fz = Math.cos(P.heading);
  const grip = def.grip * (turbo ? 0.7 : 1);
  P.vel.x = damp(P.vel.x, fx * P.vSpeed, grip, dt); P.vel.z = damp(P.vel.z, fz * P.vSpeed, grip, dt);
  if (P.spinT > 0) P.spinAng += dt * 21; else P.spinAng = damp(P.spinAng, Math.round(P.spinAng / TAU) * TAU, 10, dt);
  P.turn = damp(P.turn, turnRate, 10, dt);
  return { speedN: 0, turn: P.turn, accel: (P.vSpeed - prev) / Math.max(dt, 1e-4), vspeed: P.vSpeed, firing: false };
}
export function updatePlayer(dt) {
  const m = P.mech, def = P.def;
  if (!P.alive) { m.update(dt, {}); return; }
  P.fireCd -= dt; P.turboCd -= dt; P.transCd -= dt; P.inv -= dt; P.shDelay -= dt; P.dashCd -= dt;
  if (P.turboT > 0) P.turboT -= dt;
  if (P.spinT > 0) P.spinT -= dt;
  if (P.odT > 0) { P.odT -= dt; if (P.odT <= 0) endOverdrive(); }
  if (P.hurtT > 0) { P.hurtT -= dt; m.setHurt(Math.max(0, P.hurtT / 0.25) * 0.7); }
  if (P.shDelay <= 0 && P.sh < P.maxSh) P.sh = Math.min(P.maxSh, P.sh + 18 * P.mods.shRegen * dt);
  if (P.mods.regen > 0 && P.hp < P.maxHp) P.hp = Math.min(P.maxHp, P.hp + P.mods.regen * dt);
  if (Input.transformPressed) tryTransform();
  if (Input.odPressed) tryOverdrive();
  if (Input.allyPressed) callAlly();
  if (Input.dashPressed) { if (m.target === 0) tryDash(); else if (m.T > 0.92 && P.turboCd <= 0) startTurbo(); }
  updateAim(dt);
  const mv = Input.move, ml = Math.min(1, Math.hypot(mv.x, mv.y));
  const veh = m.T > 0.5;
  P.wantFire = !veh && (Input.fire || (Input.autoFire && autoFireTarget()));
  const st = veh ? vehicleMove(dt, mv, ml) : robotMove(dt, mv, ml);
  P.pos.x += P.vel.x * dt; P.pos.z += P.vel.z * dt;
  const hit = resolveStatic(P.pos, veh ? m.vehWid * 0.48 : 0.85, P.vel, veh ? 0.3 : 0);
  if (hit && veh) {
    if (P.vSpeed > def.vSpeed * 0.6) { G.shake = Math.max(G.shake, 0.2); sparkBurst(FX.sparks, P.pos.x, 0.8, P.pos.z, 8, [2.4, 1.8, 1.0], 6, 0.35, 0.22, 9); }
    P.vSpeed *= 0.55;
  }
  m.root.position.x = P.pos.x; m.root.position.z = P.pos.z;
  m.root.rotation.y = veh ? P.heading + P.spinAng : P.bodyYaw;
  m.update(dt, st);
  if (P.odT > 0) m.setGlow(1.7 + 0.5 * Math.sin(G.t * 12));
  if (def.ram.kind === 'phase' && P.inv > 0) m.root.visible = Math.floor(G.t * 22) % 2 === 0; else m.root.visible = true;
  if (!veh) updateFire(dt);
  else {
    if (Input.firePressed && P.turboCd <= 0 && m.T > 0.92) startTurbo();
    if (P.turboT > 0) {
      const c = colorArr(def.accent, 2);
      for (const tp of m.thrusters) { _v1.copy(tp); m.root.localToWorld(_v1); FX.sparks.emit(_v1.x, _v1.y, _v1.z, rand(-1, 1) - P.vel.x * 0.2, rand(0, 1), rand(-1, 1) - P.vel.z * 0.2, 0.35, 0.5, 0.1, c[0], c[1], c[2], { drag: 3 }); }
      if (def.ram.kind === 'phase' && Math.random() < 0.5) FX.sparks.emit(P.pos.x, 1.1, P.pos.z, 0, 0.3, 0, 0.45, 2.4, 1.5, 0.3, 1.1, 1.3, { drag: 4, a: 0.5 });
      if (def.ram.kind === 'plasma') plasmaTrail(dt);
    }
    m.drillBoost = def.ram.kind === 'drill' && P.turboT > 0 ? 30 : 0;
    checkRam(dt);
    if (m.T > 0.92) vehicleTurret(dt);
  }
  if (P.spinT > 0 && def.ram.kind === 'spin') spinAttack(dt);
  ARENA.muzzleLight.intensity = damp(ARENA.muzzleLight.intensity, 0, 25, dt);
}
export function updateTrails(dt) {
  const m = P.mech; if (!m) return;
  const k = m.T > 0.6 && P.alive ? clamp(Math.hypot(P.vel.x, P.vel.z) / (P.def.vSpeed * 0.6), 0, 1) * (P.turboT > 0 ? 1.8 : 1) : 0;
  for (let i = 0; i < P.trails.length; i++) { _v1.copy(m.thrusters[i]); m.root.localToWorld(_v1); P.trails[i].update(_v1, k, dt); }
}

// ---------------- transformación ----------------
function tryTransform() {
  const m = P.mech;
  if (!P.alive || m.busy || P.transCd > 0) return;
  const toVeh = m.target === 0;
  if (toVeh) { P.heading = P.bodyYaw; P.vSpeed = Math.min(P.def.vSpeed, Math.hypot(P.vel.x, P.vel.z) + 5); P.turn = 0; }
  else { P.bodyYaw = P.heading + P.spinAng; P.spinAng = 0; P.turboT = 0; P.spinT = 0; }
  m.setMode(toVeh);
  P.transCd = 0.15 + (toVeh ? m.durV : m.durR) / m.tfK;
  SND.transform(toVeh);
  sparkBurst(FX.sparks, P.pos.x, 1.6, P.pos.z, 24, colorArr(P.def.accent, 2), 7, 0.6, 0.3, 3);
}
export function onTransformMid(m) {
  const x = P.pos.x, z = P.pos.z, c = P.def.accent;
  FX.boom.spawn(x, 1.4, z, { color: c, size: 1.3, ring: 4, life: 0.4, light: 70 });
  sparkBurst(FX.sparks, x, 1.4, z, 40, colorArr(c, 2.4), 11, 0.55, 0.35, 4);
  const R = 4.8 * Math.sqrt(P.mods.pulse);
  for (const e of G.enemies) {
    if (!e.alive) continue;
    const dx = e.pos.x - x, dz = e.pos.z - z, d = Math.hypot(dx, dz);
    if (d < R) { damageEnemy(e, 18 * P.mods.pulse, 'pulse'); const k = (e.def.light ? 16 : 5) * (1 - d / R) + 2; e.knock.x += dx / (d || 1) * k; e.knock.z += dz / (d || 1) * k; }
  }
  if (P.mods.pulse > 1) FX.boom.spawn(x, 0.4, z, { color: c, size: 0.6, ring: R, life: 0.45, noCore: true });
  G.shake = Math.max(G.shake, 0.22);
}

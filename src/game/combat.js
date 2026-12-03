// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — Disparo, embestidas, Overdrive y resolucion de daño
//  src/game/combat.js
// =====================================================================
import { SND } from '../engine/audio.js';
import { FX, smokePuff, sparkBurst } from '../engine/fx/effects.js';
import { TAU, clamp, pick, rand } from '../engine/math.js';
import { UI } from '../ui/hud.js';
import { Input } from '../ui/input.js';
import { endBeam } from '../world/beam.js';
import { spawnPickup } from '../world/pickups.js';
import { releaseSnipe } from '../world/snipe.js';
import { ALLY, chispaBlast } from './ally.js';
import { d2 } from './collision.js';
import { drillRam, quakeBlast } from './moves.js';
import { PW_IDS } from './powers.js';
import { G, P, colorArr } from './state.js';
import { PLAYER_KIND, fireWeapon } from './weapons.js';

// ---------------- armas ----------------
export function updateFire(dt) {
  const m = P.mech, f = P.def.fire;
  const canFire = m.T < 0.25 && m.target === 0;
  if (P.wantFire && canFire && P.fireCd <= 0 && m.aim > 0.5) {
    P.fireCd = f.rate / (P.mods.rate * (P.odT > 0 ? 2.6 : 1));
    if (f.burst) { P.burst = f.burst; P.burstT = 0; } else fireShot();
  }
  if (P.burst > 0) { P.burstT -= dt; if (P.burstT <= 0) { fireShot(); P.burst--; P.burstT = f.burstGap; } }
}
function fireShot() {
  fireWeapon({ m: P.mech, def: P.def, px: P.pos.x, pz: P.pos.z, ax: P.aimPoint.x, az: P.aimPoint.z, yaw: P.aimYaw, dmgK: P.mods.dmg, ally: false, st: P.st, assist: Input.mode !== 'touch', tgt: Input.mode === 'touch' ? P.autoT : null });
}

// ---------------- vehículo: turbo y embestida ----------------
export function startTurbo() {
  const r = P.def.ram;
  P.turboT = r.kind === 'spin' ? 0.8 : r.kind === 'drill' ? 1.3 : 1.05;
  P.turboCd = r.cd * P.mods.turboCd * (P.odT > 0 ? 0.35 : 1);
  P.vSpeed = Math.max(P.vSpeed, P.def.vSpeed * 1.25);
  if (r.kind === 'phase') P.inv = Math.max(P.inv, 0.6);
  if (r.kind === 'spin') P.spinT = 0.8;
  SND.turbo();
  G.shake = Math.max(G.shake, 0.12);
  FX.boom.spawn(P.pos.x, 0.6, P.pos.z, { color: P.def.accent, size: 1.0, ring: 3.2, life: 0.35, noCore: true });
  if (r.kind === 'quake') quakeBlast(P.pos.x + Math.sin(P.heading) * 1.8, P.pos.z + Math.cos(P.heading) * 1.8, 6, 46 * P.mods.ram);
}
export function spinAttack(dt) {
  P.spinTick = (P.spinTick || 0) - dt;
  if (P.spinTick > 0) return;
  P.spinTick = 0.1;
  const x = P.pos.x, z = P.pos.z;
  for (const e of G.enemies) {
    if (!e.alive || e.spawnT > 0) continue;
    const dx = e.pos.x - x, dz = e.pos.z - z, d = Math.hypot(dx, dz);
    if (d < 3.6 + e.r) {
      damageEnemy(e, 16 * P.mods.ram, 'ram');
      const k = e.def.light ? 14 : 4; e.knock.x += dx / (d || 1) * k; e.knock.z += dz / (d || 1) * k;
      sparkBurst(FX.sparks, e.pos.x, 1.2, e.pos.z, 6, [2.6, 1.2, 0.4], 8, 0.3, 0.22, 6);
    }
  }
  const c = colorArr(P.def.accent, 2);
  for (let i = 0; i < 6; i++) { const a = rand(0, TAU); FX.sparks.emit(x + Math.cos(a) * 3, 0.6, z + Math.sin(a) * 3, -Math.sin(a) * 9, 0.5, Math.cos(a) * 9, 0.25, 0.4, 0.1, c[0], c[1], c[2], { drag: 2 }); }
}
export function checkRam(dt) {
  const r = P.def.ram, spd = Math.hypot(P.vel.x, P.vel.z), vmax = P.def.vSpeed;
  const turbo = P.turboT > 0;
  if (r.kind === 'drill' && turbo) { drillRam(dt); return; }
  if (!turbo && spd < vmax * 0.8) return;
  const fx = Math.sin(P.heading), fz = Math.cos(P.heading);
  const reach = P.mech.vehLen * 0.45;
  for (const e of G.enemies) {
    if (!e.alive || e.ramCd > 0 || e.spawnT > 0) continue;
    const dx = e.pos.x - P.pos.x, dz = e.pos.z - P.pos.z, d = Math.hypot(dx, dz);
    if (d > reach + e.r) continue;
    const dot = (dx * fx + dz * fz) / (d || 1);
    if (dot < 0.15 && d > e.r + P.mech.vehWid * 0.5) continue;
    e.ramCd = 0.45;
    const dmg = r.dmg * P.mods.ram * (turbo ? 1 : 0.55) * clamp(spd / vmax, 0.6, 1.5);
    damageEnemy(e, dmg, 'ram');
    const heavy = !e.def.light;
    const kk = (heavy ? (e.def.boss ? 2 : 7) : 22) * r.knock;
    e.knock.x += (dx / (d || 1)) * kk * 0.6 + fx * kk * 0.6; e.knock.z += (dz / (d || 1)) * kk * 0.6 + fz * kk * 0.6;
    FX.boom.spawn(e.pos.x, 1.0, e.pos.z, { color: 0xffd27a, size: 1.4, ring: 3.2, life: 0.35, light: 60 });
    sparkBurst(FX.sparks, e.pos.x, 1.0, e.pos.z, 22, [2.8, 2.0, 0.8], 12, 0.45, 0.3, 8);
    if (r.kind === 'thermal') thermalBlast(e.pos.x, e.pos.z);
    if (r.kind === 'shield') P.sh = Math.min(P.maxSh, P.sh + 12);
    if (heavy && e.alive) { P.vSpeed *= 0.25; P.vel.multiplyScalar(-0.35); P.turboT = 0; }
    G.hitStop = Math.max(G.hitStop, heavy ? 0.06 : 0.035);
    G.shake = Math.max(G.shake, heavy ? 0.45 : 0.3);
    SND.ram();
  }
}
function thermalBlast(x, z) {
  FX.boom.spawn(x, 1.0, z, { color: 0xff5a1a, size: 2.6, ring: 4.6, life: 0.55, light: 120 });
  sparkBurst(FX.sparks, x, 1, z, 34, [2.8, 1.0, 0.2], 10, 0.7, 0.4, 3);
  smokePuff(x, 0.8, z, 5, 1.4, 0.1);
  for (const e of G.enemies) {
    if (!e.alive) continue;
    const d = d2(e.pos.x, e.pos.z, x, z);
    if (d < 4.6 + e.r) damageEnemy(e, 38 * P.mods.ram * (1 - d / 6), 'ram');
  }
}

// ---------------- overdrive ----------------
export function tryOverdrive() {
  if (!P.alive || P.od < 100 || P.odT > 0) return;
  P.od = 0; P.odT = 8 + P.mods.odDur;
  const x = P.pos.x, z = P.pos.z, R = 12 * Math.sqrt(P.mods.odPulse);
  FX.boom.spawn(x, 1.5, z, { color: 0xffc83d, size: 3.2, ring: R, life: 0.75, light: 160, lightLife: 0.5 });
  sparkBurst(FX.sparks, x, 1.5, z, 90, [2.6, 2.0, 0.6], 18, 0.8, 0.45, 2);
  for (const e of G.enemies) {
    if (!e.alive) continue;
    const dx = e.pos.x - x, dz = e.pos.z - z, d = Math.hypot(dx, dz);
    if (d < R) {
      damageEnemy(e, 70 * P.mods.odPulse * (1 - (d / R) * 0.5), 'pulse');
      const k = (e.def.boss ? 2 : e.def.light ? 24 : 9) * (1 - d / R);
      e.knock.x += dx / (d || 1) * k; e.knock.z += dz / (d || 1) * k;
    }
  }
  for (const b of FX.eb.items) if (b.on && d2(b.p.x, b.p.z, x, z) < R) FX.eb.kill(b);
  SND.overdrive(); G.shake = 0.7; G.hitStop = 0.08;
  UI.odActive(true);
}
export function endOverdrive() { P.odT = 0; if (P.mech) P.mech.setGlow(1); UI.odActive(false); }
export function addOD(v) { if (P.odT > 0) return; P.od = Math.min(100, P.od + v * P.mods.odGain); }

// ---------------- daño ----------------
export function hurtPlayer(dmg) {
  if (!P.alive || P.inv > 0) return;
  if (P.pw.barrier > 0) { SND.shieldHit(); sparkBurst(FX.sparks, P.pos.x, 1.6, P.pos.z, 8, [0.9, 1.8, 2.8], 7, 0.3, 0.22, 3); return; }
  if (P.mech.busy) dmg *= 0.35;
  if (P.turboT > 0 && P.def.ram.kind === 'shield') dmg *= 0.25;
  P.shDelay = 2.5 - P.mods.shDelay;
  if (P.sh > 0) {
    const a = Math.min(P.sh, dmg); P.sh -= a; dmg -= a;
    SND.shieldHit();
    if (P.sh <= 0) { SND.shieldBreak(); sparkBurst(FX.sparks, P.pos.x, 1.6, P.pos.z, 30, [0.5, 1.6, 2.8], 9, 0.5, 0.28, 3); }
  }
  if (dmg > 0) { P.hp -= dmg; SND.hit(); UI.hurt(Math.min(1, dmg / 25)); P.hurtT = 0.25; P.mech.jolt = 1; }
  G.shake = Math.max(G.shake, 0.18);
  if (P.hp <= 0) killPlayer();
}
function killPlayer() {
  P.alive = false; P.hp = 0;
  const x = P.pos.x, z = P.pos.z;
  FX.boom.spawn(x, 1.6, z, { color: 0xff7a2a, size: 4.2, ring: 9, life: 1.0, light: 200, lightLife: 0.8 });
  sparkBurst(FX.sparks, x, 1.6, z, 120, [2.8, 1.4, 0.4], 16, 1.0, 0.5, 6);
  smokePuff(x, 1, z, 14, 2.2, 0.08);
  FX.debris.burst(x, 1.6, z, 28, 0x8a8f99, 12, 1.4);
  P.mech.root.visible = false;
  for (const t of P.trails) t.k = 0;
  SND.boom(4); G.shake = 1; G.slowT = 1.4; G.deadT = 1.9;
  endOverdrive();
  UI.bossBar(false);
}
export function damageEnemy(e, dmg, kind) {
  if (!e.alive) return;
  if (PLAYER_KIND(kind)) {
    if (P.pw.fury > 0) dmg *= 2;
    if (P.mods.crit > 0 && Math.random() < P.mods.crit) { dmg *= 3; if (G.t - G.critT > 0.35) { G.critT = G.t; UI.popup(e.pos.x, e.def.h + e.y + 0.9, e.pos.z, 'CRÍTICO', false); } }
  }
  e.hp -= dmg; e.flash = 0.07;
  if (e.def.boss) UI.bossHp(e.hp / e.maxHp);
  if (e.hp <= 0) killEnemy(e, kind);
}
function killEnemy(e, kind) {
  e.alive = false; e.deadT = 0.0; e.setFlash(false);
  const s = e.def.boom, x = e.pos.x, z = e.pos.z;
  FX.boom.spawn(x, e.def.h * 0.6 + e.y, z, { color: e.def.boss ? 0xd02aff : 0xff7a2a, size: 1.6 * s, ring: 3 * s, life: 0.55 + s * 0.08, light: 60 + s * 30 });
  sparkBurst(FX.sparks, x, e.def.h * 0.6 + e.y, z, Math.round(22 * s), [2.8, 1.3, 0.4], 9 + s * 2, 0.7, 0.32, 8);
  smokePuff(x, 0.8, z, Math.round(3 * s), 1.1 * Math.sqrt(s), 0.1);
  FX.debris.burst(x, e.def.h * 0.5 + e.y, z, Math.round(6 * s), 0x4a3a5e, 8 + s * 2, Math.sqrt(s));
  SND.boom(s);
  G.shake = Math.max(G.shake, 0.12 * s);
  G.kills++;
  G.combo++; G.comboT = 2.6;
  const mult = 1 + Math.min(20, G.combo - 1) * 0.1;
  const pts = Math.round(e.def.score * (1 + 0.1 * (G.wave - 1)) * mult * (kind === 'ram' ? 1.5 : 1));
  G.score += pts;
  UI.popup(x, e.def.h + e.y + 0.5, z, '+' + pts + (kind === 'ram' ? ' EMBESTIDA' : ''), e.def.boss || kind === 'ram');
  addOD(e.def.boss ? 30 : 2.5);
  if (!ALLY.on) G.allyCharge = Math.min(100, G.allyCharge + (e.def.boss ? 40 : 5.5) * P.mods.allyGain);
  for (let i = 0; i < e.def.ion; i++) spawnPickup('ion', x + rand(-0.6, 0.6), z + rand(-0.6, 0.6));
  if (Math.random() < e.def.heal) spawnPickup('heal', x, z);
  if (Math.random() < e.def.pw) spawnPickup('pw_' + pick(PW_IDS), x + rand(-0.5, 0.5), z + rand(-0.5, 0.5));
  if (e.type === 'chispa') chispaBlast(e, true);
  if (e.line) { releaseSnipe(e.line); e.line = null; }
  if (e.def.boss) { spawnPickup('heal', x + 1, z); G.boss = null; UI.bossBar(false); G.slowT = 1.2; G.hitStop = 0.15; UI.banner('JEFE DERROTADO', 'SOBERANO ECLIPSE', '+' + pts + ' puntos', true, 2.2); if (G.beam && G.beam.e === e) endBeam(); }
}

// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — Refuerzo aliado: otra leyenda controlada por la maquina
//  src/game/ally.js
// =====================================================================
import { SND } from '../engine/audio.js';
import { FX, sparkBurst } from '../engine/fx/effects.js';
import { PI, V3, angDiff, clamp, damp, dampAngle, pick, rand } from '../engine/math.js';
import { ERAS, HEROES, HERO_ORDER } from '../mechs/legends.js';
import { HERO_CACHE, getHero } from '../mechs/roster.js';
import { UI } from '../ui/hud.js';
import { ARENA } from '../world/arena.js';
import { d2, losBlocked, resolveStatic } from './collision.js';
import { damageEnemy, hurtPlayer } from './combat.js';
import { G, P, colorArr } from './state.js';
import { fireWeapon, nearestEnemy } from './weapons.js';

// ---------------- Refuerzo Multiversal ----------------
export const ALLY = { on: false, m: null, def: null, id: null, t: 0, dur: 12, phase: 'off', pos: new V3(), vel: new V3(), bodyYaw: 0, aimYaw: 0, heading: 0, vSpeed: 0, fireCd: 0, burst: 0, burstT: 0, st: { alt: 0 }, tgt: null, retT: 0, leaveT: 0, aim: new V3(), side: 1, hits: [] };
function pickAllyId(last = null) {
  const others = HERO_ORDER.filter((id) => id !== G.heroId);
  const built = others.filter((id) => HERO_CACHE[id]), fresh = built.filter((id) => id !== last);
  const pool = fresh.length ? fresh : built.length ? built : others;
  const era = HEROES[G.heroId].era, diff = pool.filter((id) => HEROES[id].era !== era);
  return pick(diff.length ? diff : pool);
}
export function prepareAlly() { ALLY.id = pickAllyId(); getHero(ALLY.id); }
export function prebuildOneHero() {
  const miss = HERO_ORDER.filter((id) => !HERO_CACHE[id]);
  if (miss.length) getHero(pick(miss));
}
export function callAlly() {
  if (ALLY.on || !P.alive || G.allyCharge < 100) return false;
  if (!ALLY.id || ALLY.id === G.heroId) prepareAlly();
  const m = getHero(ALLY.id), def = HEROES[ALLY.id];
  G.allyCharge = 0;
  Object.assign(ALLY, { on: true, m, def, t: 0, dur: 12 + P.mods.allyDur, phase: 'enter', fireCd: 0.4, burst: 0, tgt: null, retT: 0, side: Math.random() < 0.5 ? 1 : -1 });
  ALLY.hits.length = 0;
  const a = P.bodyYaw + PI + rand(-0.7, 0.7);
  let x = P.pos.x + Math.sin(a) * 9, z = P.pos.z + Math.cos(a) * 9;
  const L = Math.hypot(x, z); if (L > ARENA.R - 4) { x *= (ARENA.R - 4) / L; z *= (ARENA.R - 4) / L; }
  ALLY.pos.set(x, 0, z); ALLY.vel.set(0, 0, 0);
  const e0 = nearestEnemy(P.pos.x, P.pos.z, 20);
  const tx = e0 ? e0.pos.x : P.pos.x, tz = e0 ? e0.pos.z : P.pos.z;
  ALLY.heading = Math.atan2(tx - x, tz - z); ALLY.vSpeed = def.vSpeed * 1.25;
  m.baseY = 0; m.tfK = 1.9; m.drillBoost = 0; m.footstep = null;
  m.setMode(true, true); m.setGlow(1.5); m.setHurt(0); m.root.visible = true;
  m.onMid = () => { FX.boom.spawn(ALLY.pos.x, 1.4, ALLY.pos.z, { color: def.accent, size: 1.2, ring: 3.6, life: 0.4 }); sparkBurst(FX.sparks, ALLY.pos.x, 1.4, ALLY.pos.z, 24, colorArr(def.accent, 2.2), 8, 0.5, 0.3, 4); };
  m.root.position.set(x, 0, z); m.root.rotation.set(0, ALLY.heading, 0);
  ARENA.scene.add(m.root);
  FX.boom.spawn(x, 1.5, z, { color: 0xb36bff, size: 3, ring: 6, life: 0.7, light: 120 });
  sparkBurst(FX.sparks, x, 1.5, z, 50, [1.6, 0.8, 2.8], 10, 0.7, 0.32, 0);
  SND.ally();
  UI.banner('REFUERZO MULTIVERSAL', def.name, 'Desde la era ' + ERAS.find((e) => e.id === def.era).name + ' · ' + ALLY.dur + ' s', false, 1.6);
  return true;
}
export function dismissAlly(instant) {
  if (!ALLY.m) { ALLY.on = false; return; }
  const m = ALLY.m;
  if (!instant && m.root.parent) {
    FX.boom.spawn(ALLY.pos.x, 1.5, ALLY.pos.z, { color: 0xb36bff, size: 2.4, ring: 5, life: 0.6, light: 90 });
    sparkBurst(FX.sparks, ALLY.pos.x, 1.5, ALLY.pos.z, 40, [1.6, 0.8, 2.8], 9, 0.6, 0.3, 0);
  }
  if (m.root.parent) m.root.parent.remove(m.root);
  m.setGlow(1); m.tfK = 1; m.drillBoost = 0; m.onMid = null; m.setMode(false, true);
  ALLY.on = false; ALLY.phase = 'off'; ALLY.m = null;
  ALLY.id = pickAllyId(ALLY.id);
}
export function updateAlly(dt) {
  if (!ALLY.on) return;
  const m = ALLY.m, def = ALLY.def;
  ALLY.t += dt;
  if (!P.alive && ALLY.phase !== 'leave') { ALLY.phase = 'leave'; ALLY.leaveT = 0.5; }
  m.setGlow(1.35 + 0.25 * Math.sin(ALLY.t * 9));
  if (ALLY.phase === 'enter' || ALLY.phase === 'leave') {
    const fx = Math.sin(ALLY.heading), fz = Math.cos(ALLY.heading);
    if (ALLY.phase === 'leave') { ALLY.leaveT -= dt; ALLY.vSpeed = damp(ALLY.vSpeed, m.T > 0.9 ? def.vSpeed * 1.4 : 0, 3, dt); }
    ALLY.vel.set(fx * ALLY.vSpeed, 0, fz * ALLY.vSpeed);
    ALLY.pos.addScaledVector(ALLY.vel, dt);
    if (resolveStatic(ALLY.pos, 1.1, ALLY.vel, 0)) ALLY.heading += 0.9 * dt * 6;
    if (ALLY.phase === 'enter') {
      for (const e of G.enemies) {
        if (!e.alive || e.spawnT > 0 || ALLY.hits.includes(e)) continue;
        if (d2(e.pos.x, e.pos.z, ALLY.pos.x, ALLY.pos.z) < e.r + 1.8) {
          ALLY.hits.push(e); damageEnemy(e, def.ram.dmg * 0.8, 'ally');
          const k = e.def.boss ? 1 : e.def.light ? 18 : 6; e.knock.x += fx * k; e.knock.z += fz * k;
          FX.boom.spawn(e.pos.x, 1.0, e.pos.z, { color: 0xffd27a, size: 1.2, ring: 2.8, life: 0.3 }); SND.ram();
        }
      }
      if (ALLY.t > 0.85) { ALLY.phase = 'fight'; ALLY.bodyYaw = ALLY.heading; m.setMode(false); }
    } else if (ALLY.leaveT <= 0 && (m.T > 0.95 || !P.alive)) { dismissAlly(false); return; }
    m.root.position.x = ALLY.pos.x; m.root.position.z = ALLY.pos.z; m.root.rotation.y = ALLY.heading;
    m.update(dt, { vspeed: ALLY.vSpeed, turn: 0, accel: 0 });
    return;
  }
  // combate en modo robot
  ALLY.retT -= dt;
  if (ALLY.retT <= 0 || !ALLY.tgt || !ALLY.tgt.alive) { ALLY.retT = 0.5; ALLY.tgt = nearestEnemy(P.pos.x, P.pos.z, 30, false) || nearestEnemy(ALLY.pos.x, ALLY.pos.z, 30); }
  const t = ALLY.tgt;
  let gx, gz;
  if (t) {
    const dx = ALLY.pos.x - t.pos.x, dz = ALLY.pos.z - t.pos.z, d = Math.hypot(dx, dz) || 1, want = def.fire.type === 'grenade' ? 10 : 8;
    const ox = -dz / d * ALLY.side * 2.5, oz = dx / d * ALLY.side * 2.5;
    gx = t.pos.x + dx / d * want + ox; gz = t.pos.z + dz / d * want + oz;
    ALLY.aim.set(t.pos.x + t.vel.x * 0.15, 1.6, t.pos.z + t.vel.z * 0.15);
  } else {
    gx = P.pos.x + Math.cos(P.bodyYaw) * 3.5 * ALLY.side; gz = P.pos.z - Math.sin(P.bodyYaw) * 3.5 * ALLY.side;
    ALLY.aim.set(ALLY.pos.x + Math.sin(ALLY.bodyYaw) * 8, 1.6, ALLY.pos.z + Math.cos(ALLY.bodyYaw) * 8);
  }
  const mx = gx - ALLY.pos.x, mz = gz - ALLY.pos.z, md = Math.hypot(mx, mz);
  const spd = def.rSpeed * 0.85 * clamp(md / 2.5, 0, 1);
  ALLY.vel.x = damp(ALLY.vel.x, md > 0.3 ? mx / md * spd : 0, 7, dt); ALLY.vel.z = damp(ALLY.vel.z, md > 0.3 ? mz / md * spd : 0, 7, dt);
  ALLY.pos.addScaledVector(ALLY.vel, dt);
  resolveStatic(ALLY.pos, 0.85, ALLY.vel, 0);
  const ay = Math.atan2(ALLY.aim.x - ALLY.pos.x, ALLY.aim.z - ALLY.pos.z);
  ALLY.aimYaw = dampAngle(ALLY.aimYaw, ay, 10, dt);
  ALLY.bodyYaw = dampAngle(ALLY.bodyYaw, ALLY.aimYaw, 6, dt);
  const firing = !!t && !m.busy && m.target === 0 && !losBlocked(ALLY.pos.x, ALLY.pos.z, t.pos.x, t.pos.z);
  ALLY.fireCd -= dt;
  const f = def.fire;
  if (firing && ALLY.fireCd <= 0 && m.aim > 0.5) {
    ALLY.fireCd = f.rate * 1.2;
    if (f.burst) { ALLY.burst = f.burst; ALLY.burstT = 0; } else allyShot();
  }
  if (ALLY.burst > 0) { ALLY.burstT -= dt; if (ALLY.burstT <= 0) { allyShot(); ALLY.burst--; ALLY.burstT = f.burstGap; } }
  m.root.position.x = ALLY.pos.x; m.root.position.z = ALLY.pos.z; m.root.rotation.y = ALLY.bodyYaw;
  m.update(dt, { speedN: clamp(Math.hypot(ALLY.vel.x, ALLY.vel.z) / (def.rSpeed * 0.8), 0, 1), moveSign: 1, aimRel: angDiff(ALLY.bodyYaw, ALLY.aimYaw), firing: firing || ALLY.burst > 0 });
  if (ALLY.t > ALLY.dur) { ALLY.phase = 'leave'; ALLY.leaveT = 0.9; ALLY.heading = ALLY.bodyYaw; ALLY.vSpeed = 0; m.setMode(true); }
}
function allyShot() {
  fireWeapon({ m: ALLY.m, def: ALLY.def, px: ALLY.pos.x, pz: ALLY.pos.z, ax: ALLY.aim.x, az: ALLY.aim.z, yaw: ALLY.aimYaw, dmgK: 0.65 * P.mods.dmg, ally: true, st: ALLY.st, assist: false, tgt: ALLY.tgt });
}

// ---------------- Chispa: dron kamikaze ----------------
export function chispaBlast(e, killed) {
  const x = e.pos.x, z = e.pos.z, R = 2.8;
  if (e.decal && e.decal.on) FX.decals.kill(e.decal);
  e.decal = null;
  FX.boom.spawn(x, 0.8, z, { color: 0xffb020, size: 1.6, ring: R, life: 0.45, light: 70 });
  sparkBurst(FX.sparks, x, 0.8, z, 24, [2.8, 1.6, 0.4], 10, 0.5, 0.3, 6);
  SND.boom(1.1); G.shake = Math.max(G.shake, 0.2);
  if (!killed && P.alive && d2(P.pos.x, P.pos.z, x, z) < R + 0.6) hurtPlayer(e.def.dmg * e.dmgK);
  for (const o of G.enemies) if (o !== e && o.alive && o.spawnT <= 0 && d2(o.pos.x, o.pos.z, x, z) < R + o.r) damageEnemy(o, killed ? 34 : 18, 'chain');
}

// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — Comportamiento de enemigos: direccion, estados de combate y animacion por tipo
//  src/world/ai.js
// =====================================================================
import { SND } from '../engine/audio.js';
import { FX, sparkBurst } from '../engine/fx/effects.js';
import { TAU, clamp, damp, dampAngle, rand } from '../engine/math.js';
import { chispaBlast } from '../game/ally.js';
import { d2, losBlocked, rayCircle, resolveStatic } from '../game/collision.js';
import { hurtPlayer } from '../game/combat.js';
import { enemyTS } from '../game/progression.js';
import { G, P, _v1 } from '../game/state.js';
import { _xv } from '../game/weapons.js';
import { UI } from '../ui/hud.js';
import { ARENA } from './arena.js';
import { startBeam } from './beam.js';
import { EM, releaseEnemy, takeEnemy } from './enemies.js';
import { fireShell } from './projectiles.js';
import { releaseSnipe, takeSnipe } from './snipe.js';

function steer(e, tx, tz, spd, dt, k = 6) {
  let dx = tx - e.pos.x, dz = tz - e.pos.z;
  const d = Math.hypot(dx, dz);
  if (d < 0.25 || spd <= 0) { e.vel.x = damp(e.vel.x, 0, k, dt); e.vel.z = damp(e.vel.z, 0, k, dt); return; }
  dx /= d; dz /= d;
  let ax = 0, az = 0;
  for (const p of ARENA.pillars) {
    const px = p.x - e.pos.x, pz = p.z - e.pos.z, pd = Math.hypot(px, pz), range = p.r + e.r + 2.6;
    if (pd > range || pd < 1e-3) continue;
    const ahead = (px * dx + pz * dz) / pd; if (ahead < 0.15) continue;
    const w = (1 - pd / range) * 1.7 * ahead;
    if (dx * pz - dz * px > 0) { ax += dz * w; az += -dx * w; } else { ax += -dz * w; az += dx * w; }
  }
  dx += ax; dz += az; const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L;
  const arrive = clamp(d / 2, 0.25, 1);
  e.vel.x = damp(e.vel.x, dx * spd * arrive, k, dt); e.vel.z = damp(e.vel.z, dz * spd * arrive, k, dt);
}
function enemyShootDir(e, a, speed, dmg, life = 3, kind = 0, y = 1.4) {
  const ox = e.pos.x + Math.sin(a) * (e.r + 0.3), oz = e.pos.z + Math.cos(a) * (e.r + 0.3);
  FX.eb.spawn(ox, y + e.y, oz, Math.sin(a) * speed, 0, Math.cos(a) * speed, { dmg, life, color: kind === 2 ? [2.8, 0.5, 0.5] : kind ? [2.4, 0.3, 1.0] : [1.7, 0.25, 2.5], w: kind === 2 ? 1.7 : kind ? 1.5 : 1.1, len: kind === 2 ? 2.4 : 1.3 });
  FX.sparks.emit(ox, y + e.y, oz, 0, 0, 0, 0.08, 0.9, 0.3, 1.8, 0.3, 2.4, { drag: 5 });
}
function enemyShoot(e, y, speed, dmg, spread, kind = 0) {
  const lead = d2(P.pos.x, P.pos.z, e.pos.x, e.pos.z) / speed * 0.5;
  const a = Math.atan2(P.pos.x + P.vel.x * lead - e.pos.x, P.pos.z + P.vel.z * lead - e.pos.z) + rand(-spread, spread);
  enemyShootDir(e, a, speed, dmg, 3.2, kind, y);
  SND.eshot(kind);
}

const AI = {
  scout(e, dt) {
    const toX = P.pos.x - e.pos.x, toZ = P.pos.z - e.pos.z, dist = Math.hypot(toX, toZ) || 1;
    const spd = e.def.speed * e.spdK;
    e.slot += dt * 0.35 * e.orbit;
    let tx, tz, s = spd;
    if (e.lunge > 0) {
      e.lunge -= dt; tx = P.pos.x; tz = P.pos.z; s = spd * 2.3;
      if (dist < e.r + 1.1 && !e.lungeHit) { hurtPlayer(8 * e.dmgK); e.lungeHit = true; }
    } else {
      const R = 5.2 + Math.sin(e.t * 0.7 + e.slot) * 1.2;
      tx = P.pos.x + Math.cos(e.slot) * R; tz = P.pos.z + Math.sin(e.slot) * R;
      e.lungeCd -= dt;
      if (dist < 9 && e.lungeCd <= 0 && P.alive && !losBlocked(e.pos.x, e.pos.z, P.pos.x, P.pos.z)) { e.lunge = 0.5; e.lungeHit = false; e.lungeCd = rand(3.2, 5.2); }
    }
    steer(e, tx, tz, P.alive ? s * 0.85 : 0, dt, 7);
    e.fireCd -= dt;
    if (e.fireCd <= 0 && dist < 22 && e.lunge <= 0 && P.alive) {
      if (!losBlocked(e.pos.x, e.pos.z, P.pos.x, P.pos.z)) { e.burst = G.wave < 3 ? 2 : 3; e.burstT = 0; }
      e.fireCd = rand(2.8, 4.2) * (G.wave < 3 ? 1.25 : 1);
    }
    if (e.burst > 0) { e.burstT -= dt; if (e.burstT <= 0) { e.burst--; e.burstT = 0.13; enemyShoot(e, 1.25, 17, 6 * e.dmgK, 0.06, 0); } }
    e.yaw = dampAngle(e.yaw, Math.atan2(toX, toZ), 8, dt);
  },
  gunner(e, dt) {
    const toX = P.pos.x - e.pos.x, toZ = P.pos.z - e.pos.z, dist = Math.hypot(toX, toZ) || 1;
    const want = 12 + Math.sin(e.slot + e.t * 0.3) * 2, nx = toX / dist, nz = toZ / dist;
    let mx = 0, mz = 0;
    if (dist < want - 2) { mx -= nx; mz -= nz; } else if (dist > want + 3) { mx += nx; mz += nz; }
    mx += -nz * e.orbit * 0.5; mz += nx * e.orbit * 0.5;
    if (Math.random() < dt * 0.12) e.orbit *= -1;
    steer(e, e.pos.x + mx * 4, e.pos.z + mz * 4, e.def.speed * e.spdK, dt, 3);
    e.y = 0.55 + Math.sin(e.t * 2.4 + e.slot) * 0.18;
    e.fireCd -= dt;
    if (e.fireCd <= 0 && dist < 30 && P.alive) {
      if (!losBlocked(e.pos.x, e.pos.z, P.pos.x, P.pos.z)) {
        const a = Math.atan2(toX, toZ);
        for (let i = -1; i <= 1; i++) enemyShootDir(e, a + i * 0.15, 15, 8 * e.dmgK, 3.4, 0, 1.9);
        SND.eshot(0);
      }
      e.fireCd = rand(2.4, 3.2);
    }
    e.yaw = dampAngle(e.yaw, Math.atan2(toX, toZ), 6, dt);
  },
  brute(e, dt) {
    const toX = P.pos.x - e.pos.x, toZ = P.pos.z - e.pos.z, dist = Math.hypot(toX, toZ) || 1;
    if (e.state === 'stomp') {
      e.stT -= dt; e.vel.multiplyScalar(Math.exp(-8 * dt));
      if (e.stT <= 0) {
        e.state = 0; e.atkT = 2.6;
        FX.boom.spawn(e.pos.x, 0.5, e.pos.z, { color: 0xff3a5a, size: 2, ring: 4.4, life: 0.5, light: 70 });
        sparkBurst(FX.sparks, e.pos.x, 0.4, e.pos.z, 26, [2.6, 0.6, 0.8], 10, 0.5, 0.3, 6);
        SND.boom(1.5); G.shake = Math.max(G.shake, 0.35);
        if (P.alive && dist < 4.4 + 0.8) { hurtPlayer(18 * e.dmgK); P.vel.x += (toX / dist) * 12; P.vel.z += (toZ / dist) * 12; }
      }
    } else {
      steer(e, P.pos.x, P.pos.z, P.alive && dist > 5 ? e.def.speed * e.spdK : e.def.speed * 0.35, dt, 3);
      e.atkT -= dt;
      if (dist < 3.6 && e.atkT <= 0 && P.alive) { e.state = 'stomp'; e.stT = 0.65; FX.decals.spawn(e.pos.x, e.pos.z, 4.4, 0.65, 0xff3a5a); }
      e.fireCd -= dt;
      if (e.fireCd <= 0 && dist < 28 && dist > 5 && P.alive) {
        const mz = e.b.mortar; mz.updateWorldMatrix(true, false); mz.getWorldPosition(_v1);
        fireShell('mortar', _v1.x, _v1.y + 0.6, _v1.z, clamp(P.pos.x + P.vel.x * 0.9, -26, 26), clamp(P.pos.z + P.vel.z * 0.9, -26, 26), { dur: 1.35, r: 3.2, dmg: 22 * e.dmgK, color: 0xff3a5a, arc: 7 });
        e.fireCd = rand(3.0, 4.2); e.recoil = 1;
        FX.sparks.emit(_v1.x, _v1.y + 0.6, _v1.z, 0, 3, 0, 0.25, 1.6, 0.4, 2.6, 0.8, 0.6, { drag: 3 });
        SND.eshot(1);
      }
    }
    e.yaw = dampAngle(e.yaw, Math.atan2(toX, toZ), 3, dt);
  },
  boss(e, dt) {
    const toX = P.pos.x - e.pos.x, toZ = P.pos.z - e.pos.z, dist = Math.hypot(toX, toZ) || 1;
    e.atkT -= dt;
    if (e.state === 'walk') {
      if (dist > 13) steer(e, P.pos.x, P.pos.z, e.def.speed * e.spdK, dt, 2);
      else if (dist < 8) steer(e, e.pos.x - toX / dist * 3, e.pos.z - toZ / dist * 3, e.def.speed * 0.6, dt, 2);
      else steer(e, e.pos.x, e.pos.z, 0, dt, 2);
      e.yaw = dampAngle(e.yaw, Math.atan2(toX, toZ), 2.5, dt);
      if (e.atkT <= 0 && P.alive) {
        const scouts = G.enemies.filter((o) => o.alive && o.type === 'scout').length;
        const r = Math.random();
        e.state = dist > 22 ? (r < 0.5 ? 'barrage' : 'beam') : r < 0.34 ? 'barrage' : r < 0.64 ? 'beam' : r < 0.86 || scouts > 3 ? 'volley' : 'summon';
        e.stT = 0; e.fired = false;
      }
    } else {
      e.vel.multiplyScalar(Math.exp(-6 * dt));
      e.stT += dt;
      if (e.state === 'barrage') {
        if (e.stT > 0.6 && !e.fired) {
          e.fired = true;
          const n = 8 + Math.min(6, Math.floor(G.wave / 3 - 1) * 2);
          for (let i = 0; i < n; i++) {
            const a = rand(0, TAU), r = i === 0 ? 0 : rand(1.5, 8.5);
            let tx = P.pos.x + P.vel.x * 0.5 + Math.cos(a) * r, tz = P.pos.z + P.vel.z * 0.5 + Math.sin(a) * r;
            const L = Math.hypot(tx, tz); if (L > ARENA.R - 2) { tx *= (ARENA.R - 2) / L; tz *= (ARENA.R - 2) / L; }
            fireShell('missile', 0, 0, 0, tx, tz, { delay: 0.9 + i * 0.09, dur: 0.45, r: 2.6, dmg: 20 * e.dmgK, color: 0xff3a5a });
          }
          for (const k of ['podL', 'podR']) { const pd = e.b[k]; pd.updateWorldMatrix(true, false); pd.getWorldPosition(_v1); sparkBurst(FX.sparks, _v1.x, _v1.y + 0.4, _v1.z, 16, [2.6, 0.5, 0.8], 8, 0.4, 0.3, -6); }
          SND.missile(); SND.alarm();
        }
        if (e.stT > 1.7) { e.state = 'walk'; e.atkT = rand(1.8, 2.8); }
      } else if (e.state === 'beam') {
        if (!e.fired) { startBeam(e); e.fired = true; }
        if (!G.beam) { e.state = 'walk'; e.atkT = rand(2.0, 3.0); }
      } else if (e.state === 'volley') {
        if (e.stT > 0.45 && !e.fired) {
          e.fired = true;
          for (let i = 0; i < 18; i++) enemyShootDir(e, i / 18 * TAU + e.t, 13, 10 * e.dmgK, 3.6, 1, 2.4);
          SND.eshot(1); FX.boom.spawn(e.pos.x, 3.2, e.pos.z, { color: 0xd02aff, size: 2.4, ring: 5, life: 0.4, noCore: true });
        }
        if (e.stT > 1.1) { e.state = 'walk'; e.atkT = rand(1.4, 2.2); }
      } else if (e.state === 'summon') {
        if (e.stT > 0.5 && !e.fired) {
          e.fired = true;
          for (let k = 0; k < 3; k++) { const a = e.yaw + (k - 1) * 0.9; let x = e.pos.x + Math.sin(a) * 4.5, z = e.pos.z + Math.cos(a) * 4.5; const L = Math.hypot(x, z); if (L > ARENA.R - 3) { x *= (ARENA.R - 3) / L; z *= (ARENA.R - 3) / L; } spawnEnemy('scout', { x, z }); }
        }
        if (e.stT > 1.3) { e.state = 'walk'; e.atkT = rand(1.8, 2.6); }
      }
    }
  },
};

const ANIM = {
  scout(e, dt) {
    const sp = Math.hypot(e.vel.x, e.vel.z) / e.def.speed;
    e.phase += dt * 12 * clamp(sp, 0.2, 2.2);
    const s = Math.sin(e.phase) * clamp(sp, 0, 1.2);
    e.pose('thL', -0.3 - s * 0.6); e.pose('thR', -0.3 + s * 0.6);
    e.pose('shinL', 0.5 + Math.max(0, -s) * 0.6); e.pose('shinR', 0.5 + Math.max(0, s) * 0.6);
    e.pose('torso', 0.25 * clamp(sp, 0, 1) + (e.lunge > 0 ? 0.35 : 0));
    e.pose('shL', s * 0.5 - (e.burst > 0 ? 1.2 : 0)); e.pose('shR', -s * 0.5 - (e.burst > 0 ? 1.4 : 0));
    e.offs('pelvis', 0, Math.abs(Math.cos(e.phase)) * 0.06, 0);
  },
  gunner(e, dt) {
    const t = e.t;
    e.pose('wingL', 0, Math.sin(t * 3) * 0.12, Math.sin(t * 6) * 0.08);
    e.pose('wingR', 0, -Math.sin(t * 3) * 0.12, -Math.sin(t * 6) * 0.08);
    e.pose('thL', 0.3 + Math.sin(t * 2) * 0.1); e.pose('thR', 0.25 - Math.sin(t * 2) * 0.1);
    e.pose('shinL', 0.4); e.pose('shinR', 0.5);
    e.pose('shR', -1.3); e.pose('shL', -1.0, -0.4); e.pose('foR', -0.2); e.pose('foL', -0.6);
    e.pose('torso', -Math.hypot(e.vel.x, e.vel.z) * 0.02);
  },
  brute(e, dt) {
    const sp = Math.hypot(e.vel.x, e.vel.z) / e.def.speed;
    e.phase += dt * 6 * clamp(sp, 0.2, 1.6);
    const s = Math.sin(e.phase) * clamp(sp, 0, 1);
    e.pose('thL', -s * 0.45); e.pose('thR', s * 0.45);
    e.pose('shinL', Math.max(0, s) * 0.5); e.pose('shinR', Math.max(0, -s) * 0.5);
    const st = e.state === 'stomp' ? 1 - e.stT / 0.65 : 0;
    e.pose('shL', s * 0.35 - st * 2.4); e.pose('shR', -s * 0.35 - st * 2.4);
    e.pose('torso', 0.1 + st * -0.25);
    e.recoil = damp(e.recoil || 0, 0, 6, dt);
    e.pose('mortar', e.recoil * 0.4);
    e.offs('pelvis', 0, Math.abs(Math.cos(e.phase)) * 0.08 - st * 0.15, 0);
  },
  boss(e, dt) {
    const sp = Math.hypot(e.vel.x, e.vel.z) / e.def.speed;
    e.phase += dt * 4 * clamp(sp, 0.15, 1.5);
    const s = Math.sin(e.phase) * clamp(sp, 0, 1);
    e.pose('thL', -0.25 - s * 0.35); e.pose('thR', -0.25 + s * 0.35);
    e.pose('shinL', 0.4 + Math.max(0, s) * 0.3); e.pose('shinR', 0.4 + Math.max(0, -s) * 0.3);
    let armUp = 0, lean = 0;
    if (e.state === 'barrage') armUp = Math.min(1, e.stT / 0.5);
    if (e.state === 'beam') lean = G.beam && G.beam.t < G.beam.charge ? -0.25 : 0.1;
    if (e.state === 'summon') armUp = 0.6;
    e.pose('shL', s * 0.25 - armUp * 2.4, 0, armUp * 0.3); e.pose('shR', -s * 0.25 - armUp * 2.4, 0, -armUp * 0.3);
    e.pose('torso', lean);
    e.pose('podL', -armUp * 0.4); e.pose('podR', -armUp * 0.4);
    e.offs('pelvis', 0, Math.abs(Math.cos(e.phase)) * 0.12, 0);
    EM.core.emissiveIntensity = 4.5 + (G.beam ? 4 + Math.sin(G.t * 30) * 2 : Math.sin(G.t * 3) * 1.2);
  },
};

export function spawnEnemy(type, at) {
  const e = takeEnemy(type);
  let x, z;
  if (at) { x = at.x; z = at.z; }
  else {
    const gs = ARENA.gates.slice().sort((a, b) => d2(b.x, b.z, P.pos.x, P.pos.z) - d2(a.x, a.z, P.pos.x, P.pos.z));
    const g = gs[Math.floor(Math.random() * 2)];
    x = g.x + rand(-2.5, 2.5); z = g.z + rand(-2.5, 2.5);
  }
  e.pos.set(x, 0, z); e.alive = true; e.spawnT = 0.7;
  const sc = 1 + 0.12 * (G.wave - 1);
  e.maxHp = e.hp = e.def.hp * (e.def.boss ? 1 + 0.45 * (Math.floor(G.wave / 3) - 1) : sc);
  e.dmgK = 1 + 0.06 * (G.wave - 1); e.spdK = 1 + Math.min(0.35, 0.03 * (G.wave - 1));
  e.yaw = Math.atan2(P.pos.x - x, P.pos.z - z);
  e.obj.position.set(x, 0, z); e.obj.scale.setScalar(0.01); e.obj.rotation.y = e.yaw;
  ARENA.scene.add(e.obj); G.enemies.push(e);
  FX.boom.spawn(x, 1.2, z, { color: 0xc23cff, size: e.def.boss ? 4 : 1.4, ring: e.def.boss ? 7 : 2.6, life: 0.6, light: e.def.boss ? 120 : 0 });
  sparkBurst(FX.sparks, x, 1.0, z, e.def.boss ? 60 : 16, [1.6, 0.4, 2.4], 6, 0.7, 0.3, -2);
  SND.spawn();
  if (e.def.boss) { G.boss = e; e.state = 'walk'; e.atkT = 2.5; UI.bossBar(true); UI.bossHp(1); UI.banner('¡ALERTA!', 'SOBERANO ECLIPSE', 'Comandante de la Legión Umbra', true, 2.4); SND.alarm(); }
  return e;
}
export function updateEnemies(dt) {
  dt *= enemyTS();
  let alive = 0;
  for (let i = G.enemies.length - 1; i >= 0; i--) {
    const e = G.enemies[i];
    if (!e.alive) {
      if (e.line) { releaseSnipe(e.line); e.line = null; }
      if (e.decal && e.decal.on && e.type === 'chispa') FX.decals.kill(e.decal);
      e.decal = null; releaseEnemy(e); G.enemies.splice(i, 1); continue;
    }
    alive++;
    e.t += dt;
    if (e.ramCd > 0) e.ramCd -= dt;
    if (e.flash > 0) { e.flash -= dt; e.setFlash(true); } else e.setFlash(false);
    if (e.spawnT > 0) {
      e.spawnT -= dt; e.obj.scale.setScalar(clamp(1 - e.spawnT / 0.7, 0.01, 1));
      e.obj.position.set(e.pos.x, e.y, e.pos.z); e.obj.rotation.y = e.yaw;
      ANIM[e.type](e, dt);
      continue;
    }
    e.obj.scale.setScalar(1);
    if (e.stun > 0) {
      e.stun -= dt; e.vel.multiplyScalar(Math.exp(-8 * dt));
      if (e.line) { releaseSnipe(e.line); e.line = null; if (e.state === 'aim') { e.state = 'move'; e.atkT = 1; } }
      if (Math.random() < 0.25) FX.sparks.emit(e.pos.x + rand(-0.3, 0.3), e.def.h + e.y + 0.3, e.pos.z + rand(-0.3, 0.3), 0, 1, 0, 0.3, 0.3, 0.05, 2.6, 2.2, 0.6, { drag: 3 });
    } else AI[e.type](e, dt);
    e.pos.x += (e.vel.x + e.knock.x) * dt; e.pos.z += (e.vel.z + e.knock.z) * dt;
    e.knock.multiplyScalar(Math.exp(-5 * dt));
    resolveStatic(e.pos, e.r, e.knock, 0.3);
    for (const o of G.enemies) {
      if (o === e || !o.alive) continue;
      const dx = e.pos.x - o.pos.x, dz = e.pos.z - o.pos.z, min = e.r + o.r, dd = dx * dx + dz * dz;
      if (dd < min * min && dd > 1e-6) { const d = Math.sqrt(dd), push = (min - d) * 0.5; e.pos.x += dx / d * push; e.pos.z += dz / d * push; }
    }
    if (P.alive) {
      const pr = P.mech.T > 0.5 ? P.mech.vehWid * 0.48 : 0.85;
      const dx = e.pos.x - P.pos.x, dz = e.pos.z - P.pos.z, min = e.r + pr, dd = dx * dx + dz * dz;
      if (dd < min * min && dd > 1e-6) {
        const d = Math.sqrt(dd), push = min - d, share = e.def.boss ? 0.1 : e.def.light ? 0.7 : 0.35;
        e.pos.x += dx / d * push * share; e.pos.z += dz / d * push * share;
        P.pos.x -= dx / d * push * (1 - share); P.pos.z -= dz / d * push * (1 - share);
      }
    }
    resolveStatic(e.pos, e.r, null, 0);
    e.obj.position.set(e.pos.x, e.y, e.pos.z); e.obj.rotation.y = e.yaw;
    ANIM[e.type](e, dt);
  }
  G.aliveCount = alive;
}

Object.assign(AI, {
  chispa(e, dt) {
    const toX = P.pos.x - e.pos.x, toZ = P.pos.z - e.pos.z, dist = Math.hypot(toX, toZ) || 1;
    if (e.state === 'arm') {
      e.stT -= dt; e.vel.multiplyScalar(Math.exp(-6 * dt));
      e.flash = Math.floor(e.stT * 14) % 2 ? 0.05 : 0;
      if (e.stT <= 0) { e.alive = false; e.setFlash(false); chispaBlast(e, false); }
    } else {
      const w = Math.sin(e.t * 5 + e.slot) * 2.6;
      steer(e, P.pos.x - toZ / dist * w, P.pos.z + toX / dist * w, P.alive ? e.def.speed * e.spdK : 0, dt, 5);
      if (dist < 2.3 && P.alive) { e.state = 'arm'; e.stT = 0.5; e.decal = FX.decals.spawn(e.pos.x, e.pos.z, 2.8, 0.5, 0xffb020); SND.beep(); }
    }
    e.y = 0.15 + Math.sin(e.t * 9 + e.slot) * 0.08;
    e.yaw += dt * 7;
  },
  vigia(e, dt) {
    const toX = P.pos.x - e.pos.x, toZ = P.pos.z - e.pos.z, dist = Math.hypot(toX, toZ) || 1;
    if (e.state === 'aim') {
      e.stT -= dt; e.vel.multiplyScalar(Math.exp(-10 * dt));
      e.yaw = dampAngle(e.yaw, Math.atan2(toX, toZ), 3.2, dt);
      const g = e.b.gun; g.updateWorldMatrix(true, false); _xv.set(0, 0, 1.8).applyMatrix4(g.matrixWorld);
      const dx = Math.sin(e.yaw), dz = Math.cos(e.yaw);
      let L = 50;
      for (const p of ARENA.pillars) { const t = rayCircle(_xv.x, _xv.z, dx, dz, p.x, p.z, p.r); if (t > 0 && t < L) L = t; }
      const tw = rayCircle(_xv.x, _xv.z, dx, dz, 0, 0, ARENA.R + 0.4); if (tw > 0 && tw < L) L = tw;
      if (e.line) {
        const k = 1 - e.stT / 1.1;
        e.line.ms.position.copy(_xv); e.line.ms.rotation.set(0, e.yaw, 0); e.line.ms.scale.set(0.05 + k * 0.08, 0.05 + k * 0.08, L);
        e.line.ms.material.opacity = 0.25 + 0.55 * k * (0.7 + 0.3 * Math.sin(e.t * 40));
      }
      if (e.stT <= 0) {
        releaseSnipe(e.line); e.line = null;
        const ox = _xv.x - dx * (e.r + 0.3), oz = _xv.z - dz * (e.r + 0.3);
        FX.eb.spawn(ox, _xv.y, oz, dx * 48, 0, dz * 48, { dmg: e.def.dmg * e.dmgK, life: 1.4, color: [2.8, 0.5, 0.5], w: 1.7, len: 2.4 });
        sparkBurst(FX.sparks, _xv.x, _xv.y, _xv.z, 12, [2.8, 0.6, 0.5], 7, 0.3, 0.25, 0);
        SND.snipe(); e.recoil = 1;
        e.state = 'move'; e.atkT = rand(1.8, 2.8); e.goal = null;
      }
    } else {
      if (!e.goal || d2(e.pos.x, e.pos.z, e.goal.x, e.goal.z) < 1.2) {
        const a = Math.atan2(e.pos.x - P.pos.x, e.pos.z - P.pos.z) + rand(-0.9, 0.9), r = rand(17, 24);
        let gx = P.pos.x + Math.sin(a) * r, gz = P.pos.z + Math.cos(a) * r;
        const L = Math.hypot(gx, gz); if (L > ARENA.R - 2.5) { gx *= (ARENA.R - 2.5) / L; gz *= (ARENA.R - 2.5) / L; }
        e.goal = { x: gx, z: gz };
      }
      steer(e, e.goal.x, e.goal.z, e.def.speed * e.spdK, dt, 4);
      e.yaw = dampAngle(e.yaw, Math.atan2(toX, toZ), 4, dt);
      e.atkT -= dt;
      if (e.atkT <= 0 && dist < 36 && P.alive && !losBlocked(e.pos.x, e.pos.z, P.pos.x, P.pos.z)) {
        const ln = takeSnipe();
        if (ln) { e.line = ln; e.state = 'aim'; e.stT = 1.1; SND.charge(); } else e.atkT = 0.5;
      }
    }
  },
});
Object.assign(ANIM, {
  chispa(e) { e.offs('body', 0, 0, 0); },
  vigia(e, dt) {
    const sp = Math.hypot(e.vel.x, e.vel.z) / e.def.speed;
    e.phase += dt * 8 * clamp(sp, 0, 1.5);
    e.recoil = damp(e.recoil || 0, 0, 7, dt);
    for (let i = 0; i < 3; i++) e.pose('leg' + i, Math.sin(e.phase + i * 2.1) * 0.12 * clamp(sp, 0, 1));
    e.offs('hub', 0, Math.abs(Math.sin(e.phase)) * 0.06 * clamp(sp, 0, 1), 0);
    e.pose('gun', -e.recoil * 0.3 + (e.state === 'aim' ? -0.05 : 0));
  },
});

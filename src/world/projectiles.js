// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — Proyectiles, teledirigidos y casquillos con pool por tipo
//  src/world/projectiles.js
// =====================================================================
import * as THREE from 'three';
import { SND } from '../engine/audio.js';
import { FX, smokePuff, sparkBurst } from '../engine/fx/effects.js';
import { SP } from '../engine/geometry.js';
import { glow } from '../engine/materials.js';
import { PI, angDiff, clamp, lerp, rand } from '../engine/math.js';
import { d2, segCircle } from '../game/collision.js';
import { damageEnemy, hurtPlayer } from '../game/combat.js';
import { enemyTS } from '../game/progression.js';
import { G, P, colorArr } from '../game/state.js';
import { nearestEnemy } from '../game/weapons.js';
import { ARENA } from './arena.js';
import { EM } from './enemies.js';
import { spawnPickup } from './pickups.js';

// ---------------- proyectiles ----------------
export function updateProjectiles(dt) {
  const R2 = (ARENA.R + 0.3) * (ARENA.R + 0.3);
  for (const b of FX.pb.items) {
    if (!b.on) continue;
    b.life -= dt;
    if (b.life <= 0) { FX.pb.kill(b); continue; }
    if (b.kind === 2) homing(b, dt);
    const ax = b.p.x, az = b.p.z, bx = ax + b.v.x * dt, bz = az + b.v.z * dt;
    let tHit = 2, hitE = null, kind = 0;
    for (const p of ARENA.pillars) { const t = segCircle(ax, az, bx, bz, p.x, p.z, p.r); if (t >= 0 && t < tHit) { tHit = t; kind = 1; } }
    if (bx * bx + bz * bz > R2 && tHit > 1) { tHit = 1; kind = 2; }
    for (const e of G.enemies) {
      if (!e.alive || e.spawnT > 0.3 || b.hits.includes(e)) continue;
      const t = segCircle(ax, az, bx, bz, e.pos.x, e.pos.z, e.r + 0.25);
      if (t >= 0 && t < tHit) { tHit = t; hitE = e; kind = 3; }
    }
    if (!kind) { b.p.x = bx; b.p.z = bz; continue; }
    const hx = lerp(ax, bx, Math.min(1, tHit)), hz = lerp(az, bz, Math.min(1, tHit));
    const col = FX.pb.mesh.instanceColor;
    const cr = col.getX(b.i), cg = col.getY(b.i), cb = col.getZ(b.i);
    if (kind === 3) {
      damageEnemy(hitE, b.dmg, b.src === 'ally' ? 'ally' : b.src === 'turret' ? 'turret' : b.kind === 2 ? 'missile' : 'shot');
      if (b.kind === 2) sparkBurst(FX.sparks, hx, b.p.y, hz, 8, [2.8, 1.2, 2.4], 8, 0.35, 0.3, 6);
      SND.enemyHit();
      sparkBurst(FX.sparks, hx, b.p.y, hz, 6, [cr, cg, cb], 7, 0.3, 0.22, 6);
      if (hitE.def.light) { hitE.knock.x += b.v.x * 0.025; hitE.knock.z += b.v.z * 0.025; }
      if (b.pierce > 0) { b.pierce--; b.hits.push(hitE); b.p.x = bx; b.p.z = bz; continue; }
    } else sparkBurst(FX.sparks, hx, b.p.y, hz, 5, [cr, cg, cb], 5, 0.25, 0.2, 6);
    FX.pb.kill(b);
  }
  const pr = P.mech && P.mech.T > 0.5 ? 1.1 : 0.72, edt = dt * enemyTS();
  for (const b of FX.eb.items) {
    if (!b.on) continue;
    b.life -= edt;
    if (b.life <= 0) { FX.eb.kill(b); continue; }
    const ax = b.p.x, az = b.p.z, bx = ax + b.v.x * edt, bz = az + b.v.z * edt;
    let tHit = 2, kind = 0;
    for (const p of ARENA.pillars) { const t = segCircle(ax, az, bx, bz, p.x, p.z, p.r); if (t >= 0 && t < tHit) { tHit = t; kind = 1; } }
    if (bx * bx + bz * bz > R2 && tHit > 1) { tHit = 1; kind = 2; }
    if (P.alive && P.inv <= 0) { const t = segCircle(ax, az, bx, bz, P.pos.x, P.pos.z, pr); if (t >= 0 && t < tHit) { tHit = t; kind = 3; } }
    if (!kind) { b.p.x = bx; b.p.z = bz; continue; }
    const hx = lerp(ax, bx, Math.min(1, tHit)), hz = lerp(az, bz, Math.min(1, tHit));
    if (kind === 3) hurtPlayer(b.dmg);
    sparkBurst(FX.sparks, hx, b.p.y, hz, 6, [1.8, 0.3, 2.4], 5, 0.3, 0.22, 6);
    FX.eb.kill(b);
  }
}
function homing(b, dt) {
  b.age += dt;
  let t = b.tgt;
  if (!t || !t.alive) t = b.tgt = nearestEnemy(b.p.x, b.p.z, 18);
  const sp = Math.hypot(b.v.x, b.v.z) || 1, nsp = Math.min(sp + dt * 40, 52);
  let dx = b.v.x / sp, dz = b.v.z / sp;
  if (t && b.age > 0.08) {
    const cur = Math.atan2(dx, dz), want = Math.atan2(t.pos.x - b.p.x, t.pos.z - b.p.z);
    const a = cur + clamp(angDiff(cur, want), -b.turn * dt, b.turn * dt);
    dx = Math.sin(a); dz = Math.cos(a);
  }
  b.v.x = dx * nsp; b.v.z = dz * nsp;
  if (Math.random() < 0.6) FX.smoke.emit(b.p.x, b.p.y, b.p.z, 0, 0.3, 0, 0.35, 0.22, 0.55, 0.5, 0.45, 0.55, { a: 0.32, drag: 2 });
}

// ---------------- morteros y misiles ----------------
export const SHELL = { pools: { e: [], p: [], w: [] }, mats: null };
export function takeShellMesh(k = 'e') {
  if (!SHELL.mats) SHELL.mats = { e: [SP(0.3, 10, 8), EM.hot], p: [SP(0.24, 10, 8), glow(0xffc070, 4)], w: [SP(0.6, 12, 9), glow(0xff6a2a, 3.2)] };
  let m = SHELL.pools[k].pop();
  if (!m) { m = new THREE.Mesh(SHELL.mats[k][0], SHELL.mats[k][1]); m.castShadow = false; m.userData.mk = k; }
  ARENA.scene.add(m); m.visible = false;
  return m;
}
export function releaseShell(s) { if (s.mesh) { ARENA.scene.remove(s.mesh); SHELL.pools[s.mesh.userData.mk || 'e'].push(s.mesh); s.mesh = null; } if (s.decal && s.decal.on) FX.decals.kill(s.decal); }
export function fireShell(kind, sx, sy, sz, tx, tz, o) {
  const owner = o.owner || 'e', mk = owner === 'p' || owner === 'a' ? 'p' : owner === 'w' ? 'w' : 'e';
  G.shells.push({ kind, sx, sy, sz, tx, tz, t: 0, dur: o.dur, delay: o.delay || 0, r: o.r, dmg: o.dmg, arc: o.arc || 6, owner, color: o.color ?? 0xff3a5a, decal: FX.decals.spawn(tx, tz, o.r, (o.delay || 0) + o.dur, o.color), mesh: takeShellMesh(mk) });
}
export function updateShells(dt) {
  const edt = dt * enemyTS();
  for (let i = G.shells.length - 1; i >= 0; i--) {
    const s = G.shells[i], sdt = s.owner === 'e' ? edt : dt;
    if (s.delay > 0) { s.delay -= sdt; continue; }
    s.t += sdt;
    const k = clamp(s.t / s.dur, 0, 1);
    let x, y, z;
    if (s.kind === 'mortar' || s.kind === 'grenade') { x = lerp(s.sx, s.tx, k); z = lerp(s.sz, s.tz, k); y = lerp(s.sy, 0.3, k) + Math.sin(PI * k) * s.arc; }
    else if (s.kind === 'meteor') { x = lerp(s.sx, s.tx, k); z = lerp(s.sz, s.tz, k); y = lerp(s.sy, 0.3, k); }
    else { x = s.tx; z = s.tz; y = lerp(24, 0.3, k * k); }
    s.mesh.visible = true; s.mesh.position.set(x, y, z);
    if (s.owner === 'w') {
      FX.sparks.emit(x, y, z, rand(-1, 1), 2, rand(-1, 1), 0.45, 1.4, 0.2, 2.8, 1.1, 0.3, { drag: 1 });
      if (Math.random() < 0.5) FX.smoke.emit(x, y, z, 0, 0.5, 0, 0.9, 0.8, 2, 0.12, 0.1, 0.1, { a: 0.5, drag: 1 });
    } else if (s.owner === 'e') FX.sparks.emit(x, y, z, rand(-0.5, 0.5), 1, rand(-0.5, 0.5), 0.3, 0.6, 0.1, 2.4, 0.5, 0.8, { drag: 1 });
    else FX.sparks.emit(x, y, z, rand(-0.4, 0.4), 0.6, rand(-0.4, 0.4), 0.22, 0.4, 0.06, 2.6, 1.6, 0.5, { drag: 1 });
    let boom = k >= 1, bx = s.tx, bz = s.tz;
    if (!boom && (s.kind === 'mortar' || s.kind === 'grenade')) for (const p of ARENA.pillars) if (y < p.h && d2(x, z, p.x, p.z) < p.r) { boom = true; bx = x; bz = z; break; }
    if (!boom && s.kind === 'grenade' && y < 1.8 && k > 0.3) for (const e of G.enemies) if (e.alive && e.spawnT <= 0 && d2(x, z, e.pos.x, e.pos.z) < e.r + 0.35) { boom = true; bx = x; bz = z; break; }
    if (boom) { explodeShell(s, bx, bz); releaseShell(s); G.shells.splice(i, 1); }
  }
}
function explodeShell(s, x, z) {
  const pl = s.owner === 'p' || s.owner === 'a', w = s.owner === 'w';
  const col = pl ? s.color : w ? 0xff6a2a : 0xff3a5a;
  FX.boom.spawn(x, 0.8, z, { color: col, size: s.r * 0.7, ring: s.r, life: 0.5, light: pl ? 45 : 70 });
  sparkBurst(FX.sparks, x, 0.6, z, pl ? 16 : 22, pl ? colorArr(col, 2.4) : [2.8, 0.7, 0.6], 10, 0.5, 0.3, 8);
  smokePuff(x, 0.5, z, pl ? 2 : 3, 1.2, 0.1);
  SND.boom(pl ? 0.8 : 1.2); G.shake = Math.max(G.shake, pl ? 0.1 : 0.22);
  if (pl) {
    for (const e of G.enemies) {
      if (!e.alive || e.spawnT > 0.3) continue;
      const d = d2(e.pos.x, e.pos.z, x, z);
      if (d < s.r + e.r) { damageEnemy(e, s.dmg * (1 - 0.4 * d / (s.r + e.r)), s.owner === 'a' ? 'ally' : 'grenade'); if (e.def.light) { e.knock.x += (e.pos.x - x) / (d || 1) * 7; e.knock.z += (e.pos.z - z) / (d || 1) * 7; } }
    }
    return;
  }
  if (P.alive && d2(P.pos.x, P.pos.z, x, z) < s.r + 0.6) hurtPlayer(s.dmg);
  if (w) {
    for (const e of G.enemies) if (e.alive && e.spawnT <= 0 && d2(e.pos.x, e.pos.z, x, z) < s.r + e.r) damageEnemy(e, 40, 'world');
    FX.debris.burst(x, 0.6, z, 6, 0x5a4a40, 7, 0.8);
    if (Math.random() < 0.5) spawnPickup('ion', x, z);
  }
}

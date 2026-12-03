// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — Rayo continuo de los enemigos vigia
//  src/world/beam.js
// =====================================================================
import * as THREE from 'three';
import { SND } from '../engine/audio.js';
import { FX, sparkBurst } from '../engine/fx/effects.js';
import { additive } from '../engine/materials.js';
import { HPI, clamp, dampAngle, easeIO, lerp } from '../engine/math.js';
import { rayCircle } from '../game/collision.js';
import { hurtPlayer } from '../game/combat.js';
import { enemyTS } from '../game/progression.js';
import { G, P } from '../game/state.js';
import { ARENA } from './arena.js';

// ---------------- rayo de fusión del jefe ----------------
const BEAM = {};
export function initBeam(scene) {
  const g = new THREE.BoxGeometry(1, 1, 1); g.translate(0, 0, 0.5);
  BEAM.outer = new THREE.Mesh(g, additive(0xffffff, 0.75)); BEAM.outer.material.color.setRGB(2.2, 0.35, 2.4);
  BEAM.inner = new THREE.Mesh(g, additive(0xffffff, 1)); BEAM.inner.material.color.setRGB(2.6, 2.2, 2.8);
  const tg = new THREE.PlaneGeometry(1, 1); tg.translate(0, 0.5, 0); tg.rotateX(HPI);
  BEAM.tele = new THREE.Mesh(tg, additive(0xff2a50, 0.5));
  for (const m of [BEAM.outer, BEAM.inner, BEAM.tele]) { m.visible = false; m.renderOrder = 5; scene.add(m); }
}
export function startBeam(e) {
  const base = Math.atan2(P.pos.x - e.pos.x, P.pos.z - e.pos.z);
  const dir = Math.random() < 0.5 ? 1 : -1;
  G.beam = { e, t: 0, charge: 1.0, dur: 1.6, a0: base - 0.95 * dir, a1: base + 0.95 * dir, hitCd: 0 };
  SND.charge();
}
export function endBeam() { G.beam = null; if (BEAM.outer) { BEAM.outer.visible = BEAM.inner.visible = BEAM.tele.visible = false; } }
export function updateBeam(dt) {
  const b = G.beam; if (!b) return;
  dt *= enemyTS();
  const e = b.e;
  if (!e.alive || !P.alive) { endBeam(); return; }
  b.t += dt; b.hitCd -= dt;
  const firing = b.t > b.charge;
  let a = b.a0;
  if (firing) {
    const k = clamp((b.t - b.charge) / b.dur, 0, 1);
    a = lerp(b.a0, b.a1, easeIO(k));
    if (!b.sound) { b.sound = true; SND.beam(b.dur); }
    if (k >= 1) { endBeam(); return; }
  }
  e.yaw = dampAngle(e.yaw, a, 10, dt);
  const dx = Math.sin(a), dz = Math.cos(a), ox = e.pos.x + dx * 1.6, oz = e.pos.z + dz * 1.6;
  let L = 60;
  for (const p of ARENA.pillars) { const t = rayCircle(ox, oz, dx, dz, p.x, p.z, p.r); if (t > 0 && t < L) L = t; }
  const tw = rayCircle(ox, oz, dx, dz, 0, 0, ARENA.R + 0.4); if (tw > 0 && tw < L) L = tw;
  if (!firing) {
    BEAM.tele.visible = true; BEAM.outer.visible = BEAM.inner.visible = false;
    BEAM.tele.position.set(ox, 0.08, oz); BEAM.tele.rotation.set(0, a, 0); BEAM.tele.scale.set(1.0 + b.t * 1.4, 1, L);
    BEAM.tele.material.opacity = 0.25 + 0.35 * Math.abs(Math.sin(b.t * 14));
  } else {
    BEAM.tele.visible = false; BEAM.outer.visible = BEAM.inner.visible = true;
    BEAM.outer.position.set(ox, 2.0, oz); BEAM.outer.rotation.set(0, a, 0); BEAM.outer.scale.set(2.0 + Math.sin(b.t * 40) * 0.2, 1.4, L);
    BEAM.inner.position.set(ox, 2.0, oz); BEAM.inner.rotation.set(0, a, 0); BEAM.inner.scale.set(0.7, 0.6, L);
    const ex = ox + dx * L, ez = oz + dz * L;
    sparkBurst(FX.sparks, ex, 1.5, ez, 3, [2.6, 0.5, 2.4], 9, 0.35, 0.3, 4);
    G.shake = Math.max(G.shake, 0.12);
    const px = P.pos.x - ox, pz = P.pos.z - oz, t = px * dx + pz * dz, perp = Math.abs(px * dz - pz * dx);
    if (t > 0 && t < L && perp < 1.3 + (P.mech.T > 0.5 ? 1.0 : 0.6) && b.hitCd <= 0) { hurtPlayer(20 * e.dmgK); b.hitCd = 0.4; }
  }
}

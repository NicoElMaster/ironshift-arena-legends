// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — Potenciadores temporales y su representacion visual
//  src/game/powers.js
// =====================================================================
import * as THREE from 'three';
import { SND } from '../engine/audio.js';
import { FX, sparkBurst } from '../engine/fx/effects.js';
import { CY, SP, TOR } from '../engine/geometry.js';
import { additive, glow } from '../engine/materials.js';
import { HPI, PI } from '../engine/math.js';
import { UI } from '../ui/hud.js';
import { PK } from '../world/pickups.js';
import { G, P, colorArr } from './state.js';

// ---------------- potenciadores ----------------
export const PWT = {
  triple: { name: 'DISPARO TRIPLE', short: 'TRIPLE', color: 0xff8f2a, css: '#ff8f2a', dur: 10 },
  barrier: { name: 'BARRERA TOTAL', short: 'BARRERA', color: 0x8fc8ff, css: '#8fc8ff', dur: 6 },
  magnet: { name: 'IMÁN TOTAL', short: 'IMÁN', color: 0xb36bff, css: '#b36bff', dur: 12 },
  fury: { name: 'FURIA x2', short: 'FURIA', color: 0xff3b4b, css: '#ff5a66', dur: 10 },
  chrono: { name: 'CAMPO CRONOS', short: 'CRONOS', color: 0xffe14a, css: '#ffe14a', dur: 8 },
};
export const PW_IDS = Object.keys(PWT);
export const PWS = { bubble: null };
export function initPwPickups() {
  PK.geo.pw_triple = SP(0.16, 10, 8);
  PK.geo.pw_barrier = CY(0.3, 0.3, 0.16, 6);
  PK.geo.pw_magnet = TOR(0.22, 0.08, 8, 16, PI * 1.3);
  PK.geo.pw_fury = new THREE.OctahedronGeometry(0.34, 0);
  PK.geo.pw_chrono = CY(0.0, 0.26, 0.3, 10);
  for (const id of PW_IDS) { PK.pools['pw_' + id] = []; PK.mat['pw_' + id] = glow(PWT[id].color, 3.8); }
  PK.halo = TOR(0.5, 0.03, 6, 28);
}
export function makePickupMesh(kind) {
  const mesh = new THREE.Group();
  const core = new THREE.Mesh(PK.geo[kind], PK.mat[kind]); mesh.add(core);
  if (kind === 'heal') { const r = new THREE.Mesh(PK.ring, PK.mat.heal); r.rotation.x = HPI; mesh.add(r); }
  if (kind === 'pw_triple') { for (const a of [0, 2.1, 4.2]) { const s = new THREE.Mesh(PK.geo[kind], PK.mat[kind]); s.position.set(Math.cos(a) * 0.22, 0, Math.sin(a) * 0.22); core.add(s); } }
  if (kind === 'pw_chrono') { const s = new THREE.Mesh(PK.geo[kind], PK.mat[kind]); s.rotation.x = PI; s.position.y = -0.3; core.add(s); core.position.y = 0.15; }
  if (kind.startsWith('pw_')) { for (const rx of [HPI, 0.3]) { const r = new THREE.Mesh(PK.halo, PK.mat[kind]); r.rotation.x = rx; mesh.add(r); } }
  return { kind, mesh, core, vx: 0, vz: 0, t: 0 };
}
export function initPowerFX(scene) {
  const b = new THREE.Mesh(SP(1.7, 20, 14), additive(0x8fc8ff, 0.2)); b.visible = false; b.renderOrder = 6; scene.add(b); PWS.bubble = b;
}
export function applyPower(id) {
  const d = PWT[id];
  P.pw[id] = d.dur;
  if (id === 'magnet') G.vacuum = Math.max(G.vacuum, 1.5);
  if (id === 'barrier') P.sh = P.maxSh;
  SND.power();
  UI.popup(P.pos.x, 3.6, P.pos.z, d.name, true);
  FX.boom.spawn(P.pos.x, 1.4, P.pos.z, { color: d.color, size: 1.6, ring: 4.5, life: 0.5, light: 70 });
  sparkBurst(FX.sparks, P.pos.x, 1.4, P.pos.z, 30, colorArr(d.color, 2.4), 9, 0.6, 0.3, 3);
}
export function updatePowers(dt) {
  for (const id of PW_IDS) if (P.pw[id] > 0) P.pw[id] = Math.max(0, P.pw[id] - dt);
  if (P.pw.magnet > 0) G.vacuum = Math.max(G.vacuum, 0.2);
  const b = PWS.bubble; if (!b) return;
  const on = P.alive && P.pw.barrier > 0;
  b.visible = on;
  if (on) {
    const veh = P.mech.T > 0.5;
    b.position.set(P.pos.x, 1.5 + (veh ? P.mech.hoverH : 0), P.pos.z);
    b.scale.setScalar((veh ? 1.6 : 1.05) * (1 + Math.sin(G.t * 8) * 0.03));
    b.material.opacity = P.pw.barrier < 1.5 ? (Math.floor(G.t * 10) % 2 ? 0.06 : 0.2) : 0.18;
  }
}

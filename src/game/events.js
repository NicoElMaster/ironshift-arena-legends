// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — Eventos de arena que cambian las reglas durante una oleada
//  src/game/events.js
// =====================================================================
import { SND } from '../engine/audio.js';
import { FX } from '../engine/fx/effects.js';
import { TAU, pick, rand } from '../engine/math.js';
import { ARENA } from '../world/arena.js';
import { spawnPickup } from '../world/pickups.js';
import { fireShell } from '../world/projectiles.js';
import { d2 } from './collision.js';
import { PWT, PW_IDS } from './powers.js';
import { G, P } from './state.js';

// ---------------- eventos de oleada ----------------
export const EVENTS = {
  meteor: { name: 'LLUVIA DE METEORITOS', sub: 'Esquiva las marcas rojas · los fragmentos dan ionita' },
  swarm: { name: 'ENJAMBRE DE CHISPAS', sub: 'Drones kamikaze: dispárales antes de que exploten' },
  double: { name: 'IONITA DOBLE', sub: 'Cada cristal vale doble experiencia' },
  supply: { name: 'SUMINISTROS', sub: 'Potenciadores lanzados a la arena' },
};
export function pickEvent(n) {
  if (n < 2 || n % 3 === 0) return null;
  if (n === 2) return 'supply';
  if (n === 4) return 'swarm';
  return pick(['meteor', 'swarm', 'double', 'supply', 'meteor']);
}
export function startEvent(ev) {
  G.event = ev; G.evT = 1.2; G.ionMult = ev === 'double' ? 2 : 1;
  if (!ev) return;
  if (ev === 'swarm') { for (let i = 0; i < 7; i++) G.queue.unshift('chispa'); G.maxAlive += 6; }
  if (ev === 'supply') {
    const ids = PW_IDS.slice();
    for (let i = 0; i < 2; i++) {
      const id = ids.splice(Math.floor(Math.random() * ids.length), 1)[0], a = rand(0, TAU), r = rand(6, 15);
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      spawnPickup('pw_' + id, x, z);
      FX.boom.spawn(x, 1.0, z, { color: PWT[id].color, size: 1.4, ring: 3, life: 0.6 });
    }
  }
}
export function updateEvents(dt) {
  if (G.event !== 'meteor' || G.waveState !== 'fighting') return;
  G.evT -= dt;
  if (G.evT > 0) return;
  G.evT = rand(1.3, 2.1);
  const n = Math.random() < 0.4 ? 2 : 1;
  for (let i = 0; i < n; i++) {
    const near = i === 0 && Math.random() < 0.6;
    let x, z;
    if (near) { const a = rand(0, TAU), r = rand(0.5, 4.5); x = P.pos.x + P.vel.x * 0.7 + Math.cos(a) * r; z = P.pos.z + P.vel.z * 0.7 + Math.sin(a) * r; }
    else { const a = rand(0, TAU), r = Math.sqrt(Math.random()) * (ARENA.R - 3); x = Math.cos(a) * r; z = Math.sin(a) * r; }
    const L = Math.hypot(x, z); if (L > ARENA.R - 2) { x *= (ARENA.R - 2) / L; z *= (ARENA.R - 2) / L; }
    if (ARENA.pillars.some((p) => d2(x, z, p.x, p.z) < p.r)) continue;
    fireShell('meteor', x + 16, 34, z + 9, x, z, { dur: 1.15, r: 2.7, dmg: 16, color: 0xff6a2a, owner: 'w' });
  }
  SND.meteor();
}

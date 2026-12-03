// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — Catalogo de mejoras que se ofrecen al subir de nivel
//  src/game/upgrades.js
// =====================================================================
import { G, P } from './state.js';

// ---------------- mejoras tácticas ----------------
export const UPGRADES = [
  { id: 'dmg', name: 'Plasma Mejorado', tag: 'Ofensiva', icon: 'bolt', desc: '+20% de daño en todas tus armas.', max: 5, apply() { P.mods.dmg *= 1.2; } },
  { id: 'rate', name: 'Cadencia Rápida', tag: 'Ofensiva', icon: 'rate', desc: '+15% de velocidad de disparo.', max: 5, apply() { P.mods.rate *= 1.15; } },
  { id: 'pierce', name: 'Proyectiles Perforantes', tag: 'Ofensiva', icon: 'pierce', desc: 'Tus disparos atraviesan a un enemigo más.', max: 3, apply() { P.mods.pierce += 1; } },
  { id: 'armor', name: 'Blindaje de Ionita', tag: 'Defensa', icon: 'shield', desc: '+30 de integridad máxima y la restaura.', max: 5, apply() { P.maxHp += 30; P.hp += 30; } },
  { id: 'shield', name: 'Escudo Ampliado', tag: 'Defensa', icon: 'hex', desc: '+35 de escudo máximo y recarga 25% más rápida.', max: 4, apply() { P.maxSh += 35; P.sh = P.maxSh; P.mods.shRegen *= 1.25; P.mods.shDelay += 0.3; } },
  { id: 'repair', name: 'Reparación de Emergencia', tag: 'Soporte', icon: 'wrench', desc: 'Restaura el 60% de la integridad al instante.', max: 99, apply() { P.hp = Math.min(P.maxHp, P.hp + P.maxHp * 0.6); } },
  { id: 'turbo', name: 'Turbo Destructivo', tag: 'Vehículo', icon: 'turbo', desc: '+50% de daño de embestida y 20% menos de enfriamiento.', max: 4, apply() { P.mods.ram *= 1.5; P.mods.turboCd *= 0.8; } },
  { id: 'engine', name: 'Motor Afinado', tag: 'Movilidad', icon: 'speed', desc: '+10% de velocidad en modo robot y vehículo.', max: 4, apply() { P.mods.speed *= 1.1; } },
  { id: 'magnet', name: 'Imán de Ionita', tag: 'Soporte', icon: 'magnet', desc: 'Atraes recursos desde más lejos y el Overdrive carga 25% más rápido.', max: 3, apply() { P.mods.magnet *= 1.6; P.mods.odGain *= 1.25; } },
  { id: 'od', name: 'Overdrive Prolongado', tag: 'Especial', icon: 'star', desc: '+3 s de Overdrive y pulso de choque 40% más fuerte.', max: 3, apply() { P.mods.odDur += 3; P.mods.odPulse *= 1.4; } },
];

// ---------------- mejoras de nivel adicionales ----------------
UPGRADES.push(
  { id: 'dash', name: 'Propulsores de Impulso', tag: 'Movilidad', icon: 'dash', desc: 'Dash 25% más frecuente y daña a quien atraviesas.', max: 3, apply() { P.mods.dashCd *= 0.75; P.mods.dashDmg += 24; } },
  { id: 'turret', name: 'Torreta Reforzada', tag: 'Vehículo', icon: 'turret', desc: '+40% de daño y cadencia de la torreta automática del vehículo.', max: 4, apply() { P.mods.turret *= 1.4; } },
  { id: 'crit', name: 'Núcleo Crítico', tag: 'Ofensiva', icon: 'crit', desc: '+12% de probabilidad de golpe crítico (daño triple).', max: 3, apply() { P.mods.crit += 0.12; } },
  { id: 'ally', name: 'Enlace Multiversal', tag: 'Especial', icon: 'ally', desc: 'El refuerzo dura 4 s más y su carga sube 30% más rápido.', max: 3, apply() { P.mods.allyDur += 4; P.mods.allyGain *= 1.3; G.allyCharge = Math.min(100, G.allyCharge + 25); } },
  { id: 'pulse', name: 'Onda de Transformación', tag: 'Especial', icon: 'bolt', desc: 'Transformarte libera una onda el doble de fuerte y más amplia.', max: 3, apply() { P.mods.pulse *= 1.8; } },
  { id: 'regen', name: 'Nanorreparación', tag: 'Defensa', icon: 'wrench', desc: 'Regeneras 2 puntos de integridad por segundo.', max: 3, apply() { P.mods.regen += 2; } },
);

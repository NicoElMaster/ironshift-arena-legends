// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — Registro central de efectos y atajos de uso
//  src/engine/fx/effects.js
// =====================================================================
import { TAU, rand } from '../math.js';
import { Booms, Decals } from './impacts.js';
import { FLASH, initFlashLights, updateFlashLights } from './lights.js';
import { BoltPool, Debris, Particles } from './pools.js';

export const FX = {};
export function initFX(scene) {
  FX.pb = new BoltPool(scene, 280, 0.085);
  FX.eb = new BoltPool(scene, 280, 0.14);
  FX.sparks = new Particles(scene, 2000, true);
  FX.smoke = new Particles(scene, 500, false);
  FX.debris = new Debris(scene, 150);
  FX.boom = new Booms(scene, 18);
  FX.decals = new Decals(scene, 30);
  initFlashLights(scene, 3);
}
export function updateFX(dt) {
  FX.pb.sync(); FX.eb.sync();
  FX.sparks.update(dt); FX.smoke.update(dt);
  FX.debris.update(dt); FX.boom.update(dt); FX.decals.update(dt);
  updateFlashLights(dt);
}
export function clearFX() {
  FX.pb.clear(); FX.eb.clear(); FX.sparks.clear(); FX.smoke.clear(); FX.debris.clear(); FX.boom.clear(); FX.decals.clear();
  for (const l of FLASH.lights) l.intensity = 0;
}
export function sparkBurst(PS, x, y, z, n, col, speed = 8, life = 0.5, size = 0.28, grav = 9) {
  for (let i = 0; i < n; i++) {
    const a = rand(0, TAU), u = rand(-0.2, 1), r = Math.sqrt(1 - Math.min(1, u * u)), s = speed * rand(0.35, 1);
    PS.emit(x, y, z, Math.cos(a) * r * s, u * s + speed * 0.2, Math.sin(a) * r * s, life * rand(0.6, 1.25), size, size * 0.15, col[0], col[1], col[2], { drag: 2.2, grav });
  }
}
export function smokePuff(x, y, z, n, size = 1.2, dark = 0.12) {
  for (let i = 0; i < n; i++) {
    const c = dark * rand(0.7, 1.3);
    FX.smoke.emit(x + rand(-0.5, 0.5), y + rand(0, 0.6), z + rand(-0.5, 0.5), rand(-1, 1), rand(1.2, 3), rand(-1, 1), rand(0.9, 1.7), size * rand(0.8, 1.2), size * rand(2.2, 3.2), c, c, c * 1.1, { drag: 1.4, a: 0.55, r1: c * 0.6, g1: c * 0.6, b1: c * 0.7 });
  }
}

// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — Luces de fogonazo recicladas con presupuesto fijo
//  src/engine/fx/lights.js
// =====================================================================
import * as THREE from 'three';

export const FLASH = { lights: [], i: 0 };
export function initFlashLights(scene, n = 3) {
  for (let k = 0; k < n; k++) { const l = new THREE.PointLight(0xffffff, 0, 24, 2); l.userData.t = 0; l.userData.life = 0.2; l.userData.k = 0; scene.add(l); FLASH.lights.push(l); }
}
export function flashLight(x, y, z, color, intensity, life = 0.22) {
  if (!FLASH.lights.length) return;
  const l = FLASH.lights[FLASH.i++ % FLASH.lights.length];
  l.position.set(x, y, z);
  if (color && color.isColor) l.color.copy(color); else l.color.setHex(color ?? 0xffaa55);
  l.userData.k = intensity; l.userData.t = 0; l.userData.life = life; l.intensity = intensity;
}
export function updateFlashLights(dt) {
  for (const l of FLASH.lights) {
    if (l.intensity <= 0) continue;
    l.userData.t += dt;
    const k = 1 - l.userData.t / l.userData.life;
    l.intensity = k > 0 ? l.userData.k * k * k : 0;
  }
}

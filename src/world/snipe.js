// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — Lineas de puntería de los francotiradores
//  src/world/snipe.js
// =====================================================================
import * as THREE from 'three';
import { additive } from '../engine/materials.js';

export const SNIPE = { items: [] };
export function initSnipeLines(scene) {
  const g = new THREE.BoxGeometry(1, 1, 1); g.translate(0, 0, 0.5);
  for (let i = 0; i < 6; i++) { const ms = new THREE.Mesh(g, additive(0xff2a3c, 0.6)); ms.visible = false; ms.renderOrder = 5; scene.add(ms); SNIPE.items.push({ ms, on: false }); }
}
export function takeSnipe() { const it = SNIPE.items.find((s) => !s.on); if (it) { it.on = true; it.ms.visible = true; } return it || null; }
export function releaseSnipe(it) { if (it) { it.on = false; it.ms.visible = false; } }

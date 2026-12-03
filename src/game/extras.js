// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — Montaje y desmontaje de todos los subsistemas de partida
//  src/game/extras.js
// =====================================================================
import { SNIPE, initSnipeLines, releaseSnipe } from '../world/snipe.js';
import { HZ, initHazards } from './hazards.js';
import { PWS, initPowerFX } from './powers.js';
import { RAIL, initRails } from './rails.js';

// ---------------- inicialización y limpieza ----------------
export function initExtras(scene) {
  initRails(scene); initHazards(scene); initPowerFX(scene); initSnipeLines(scene);
}
export function clearExtras() {
  for (const it of RAIL.items) { it.on = false; it.outer.visible = it.inner.visible = false; }
  for (const h of HZ.items) { h.on = false; h.ms.visible = false; }
  for (const s of SNIPE.items) releaseSnipe(s);
  if (PWS.bubble) PWS.bubble.visible = false;
}

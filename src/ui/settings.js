// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — Ajustes en partida: sonido, auto-disparo, calidad y pausa
//  src/ui/settings.js
// =====================================================================
import { SND } from '../engine/audio.js';
import { store } from '../engine/math.js';
import { Q } from '../engine/renderer.js';
import { onResize } from '../game/loop.js';
import { G, P } from '../game/state.js';
import { ARENA } from '../world/arena.js';
import { EPOOL } from '../world/enemies.js';
import { UI } from './hud.js';
import { Input } from './input.js';

export function toggleMute() { SND.init(); SND.setMuted(!SND.muted); UI.refreshButtons(); }
export function toggleAutoFire() {
  Input.autoFire = !Input.autoFire; store.set('ironshift.auto', Input.autoFire);
  if (G.state === 'play' && P.alive) UI.popup(P.pos.x, 3.4, P.pos.z, Input.autoFire ? 'AUTO-DISPARO: SÍ' : 'AUTO-DISPARO: NO', false);
  SND.ui();
}
export function toggleQuality() {
  const high = Q.level !== 'high';
  Q.level = high ? 'high' : 'low'; Q.bloom = high; Q.enemyShadows = high;
  Q.dpr = Math.min(window.devicePixelRatio || 1, high ? 2 : 1.25);
  store.set('ironshift.quality', Q.level);
  for (const t in EPOOL) for (const e of EPOOL[t]) for (const ms of e.meshes) ms.castShadow = high && !ms.material.userData.noShadow;
  for (const e of G.enemies) for (const ms of e.meshes) ms.castShadow = high && !e.mats[e.meshes.indexOf(ms)].userData.noShadow;
  const sun = ARENA.sun, size = high ? 2048 : 1024;
  if (sun && sun.shadow.mapSize.x !== size) { if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } sun.shadow.mapSize.set(size, size); }
  onResize(); UI.refreshButtons();
}
export function pauseGame() { if (G.state !== 'play') return; G.state = 'pause'; Input.mouseFire = false; Input.touchFire = false; SND.engine(false, 0, false); UI.show('pause'); }
export function resumeGame() { if (G.state !== 'pause') return; G.state = 'play'; UI.show('hud'); }

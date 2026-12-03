// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — Bucle principal, camara de juego, pantalla de titulo, precalentado y gobernador de rendimiento
//  src/game/loop.js
// =====================================================================
import * as THREE from 'three';
import { SND } from '../engine/audio.js';
import { FX, sparkBurst, updateFX } from '../engine/fx/effects.js';
import { PARTICLE_SETS } from '../engine/fx/pools.js';
import { initMaterials } from '../engine/materials.js';
import { clamp, damp, lerp, rand, store } from '../engine/math.js';
import { Q, draw, fatal, initEnvironment, renderer, resizeRenderer } from '../engine/renderer.js';
import { initTextures } from '../engine/textures.js';
import { ERAS, HEROES, HERO_ORDER } from '../mechs/legends.js';
import { HERO_CACHE, getHero } from '../mechs/roster.js';
import { $, fmt } from '../ui/dom.js';
import { HG, enterHangar, updateHangar } from '../ui/hangar.js';
import { UI } from '../ui/hud.js';
import { Input } from '../ui/input.js';
import { toggleQuality } from '../ui/settings.js';
import { spawnEnemy, updateEnemies } from '../world/ai.js';
import { ARENA, buildArena, placeShadowCam, updateArena } from '../world/arena.js';
import { initBeam, updateBeam } from '../world/beam.js';
import { initEnemyTemplates, releaseEnemy, takeEnemy } from '../world/enemies.js';
import { HANGAR, buildHangar } from '../world/hangar.js';
import { initPickups, releasePickup, spawnPickup, updatePickups } from '../world/pickups.js';
import { SHELL, takeShellMesh, updateProjectiles, updateShells } from '../world/projectiles.js';
import { SNIPE } from '../world/snipe.js';
import { endRun, updateWaves } from '../world/waves.js';
import { ALLY, callAlly, updateAlly } from './ally.js';
import { damageEnemy, hurtPlayer } from './combat.js';
import { EVENTS, startEvent, updateEvents } from './events.js';
import { initExtras } from './extras.js';
import { HZ, updateHazards } from './hazards.js';
import { updatePlayer, updateTrails } from './player.js';
import { PWS, PWT, PW_IDS, applyPower, updatePowers } from './powers.js';
import { addXP, openLevelUp } from './progression.js';
import { RAIL, updateRails } from './rails.js';
import { clearArena, startRun } from './run.js';
import { G, P, REC, cam, camLook, colorArr } from './state.js';

function updateCamera(dt) {
  const m = P.mech, vk = m ? m.T : 0, aspect = innerWidth / innerHeight;
  const far = aspect < 1 ? 1.32 : 1;
  const H = lerp(15.5, 18.5, vk) * far, BK = lerp(9.5, 11.5, vk) * far;
  const aimK = Input.mode !== 'touch' && P.alive && vk < 0.5 ? 0.12 : 0;
  const lx = P.pos.x + P.vel.x * 0.22 + (P.aimPoint.x - P.pos.x) * aimK;
  const lz = P.pos.z + P.vel.z * 0.22 + (P.aimPoint.z - P.pos.z) * aimK;
  camLook.x = damp(camLook.x, clamp(lx, -26, 26), 5, dt); camLook.z = damp(camLook.z, clamp(lz, -26, 26), 5, dt);
  let sx = 0, sy = 0;
  if (G.shake > 0) { sx = rand(-1, 1) * G.shake; sy = rand(-1, 1) * G.shake; G.shake = Math.max(0, G.shake - dt * 1.8); }
  cam.position.set(camLook.x + sx, H + sy, camLook.z + BK);
  cam.lookAt(camLook.x + sx * 0.5, 0.5, camLook.z);
  const fovT = (aspect < 1 ? 56 : 46) + (P.turboT > 0 ? 6 : 0) + (P.odT > 0 ? 2 : 0);
  if (Math.abs(cam.fov - fovT) > 0.05) { cam.fov = damp(cam.fov, fovT, 6, dt); cam.updateProjectionMatrix(); }
  placeShadowCam(camLook.x, camLook.z);
}
function updateGame(dtRaw) {
  let ts = 1;
  if (G.hitStop > 0) { G.hitStop -= dtRaw; ts = 0.06; }
  else if (G.slowT > 0) { G.slowT -= dtRaw; ts = 0.4; }
  const dt = dtRaw * ts;
  G.t += dt;
  if (G.comboT > 0) { G.comboT -= dt; if (G.comboT <= 0) G.combo = 0; }
  if (G.vacuum > 0) G.vacuum -= dt;
  updatePlayer(dt);
  updateAlly(dt);
  updateEnemies(dt);
  updateProjectiles(dt);
  updateShells(dt);
  updateBeam(dt);
  updatePickups(dt);
  updateHazards(dt);
  updateRails(dt);
  updatePowers(dt);
  updateEvents(dt);
  updateWaves(dt);
  updateTrails(dt);
  updateFX(dt);
  updateArena(dt);
  if (!P.alive) { G.deadT -= dtRaw; if (G.deadT <= 0) endRun(); }
  if (G.lvT > 0) G.lvT -= dtRaw;
  else if (G.pendingLv > 0 && P.alive && G.state === 'play') openLevelUp();
  updateCamera(dtRaw);
  UI.hud(dtRaw);
  if (P.mech && G.state === 'play') SND.engine(P.alive && P.mech.T > 0.5, clamp(Math.hypot(P.vel.x, P.vel.z) / P.def.vSpeed, 0, 1.4), P.turboT > 0);
}
export function showTitle() {
  clearArena();
  G.state = 'title';
  const m = getHero(G.heroId);
  ARENA.scene.add(m.root);
  m.baseY = 0; m.root.position.set(0, 0, 0); m.root.rotation.set(0, 0.6, 0); m.root.visible = true;
  m.setMode(false, true); m.setGlow(1); m.setHurt(0); m.footstep = null; m.tfK = 1; m.drillBoost = 0;
  m.onMid = (mm) => { const acc = HEROES[mm.id].accent; FX.boom.spawn(0, 1.4, 0, { color: acc, size: 2, ring: 5, life: 0.5, light: 80 }); sparkBurst(FX.sparks, 0, 1.4, 0, 30, colorArr(acc, 2.2), 9, 0.55, 0.3, 4); };
  G.titleT = 0;
  document.documentElement.style.setProperty('--accent', ERAS.find((e) => e.id === HEROES[G.heroId].era).color);
  $('bestGlobal').textContent = fmt(REC.global);
  UI.show('title');
}
function updateTitle(dt) {
  G.titleT += dt;
  const m = getHero(G.heroId);
  if (G.titleT > 4.6 && !m.busy) { m.setMode(m.target === 0); G.titleT = 0; }
  m.update(dt, {});
  const a = performance.now() * 0.00011, aspect = innerWidth / innerHeight, wide = aspect >= 1;
  const r = wide ? 14 : 19, side = wide ? 3.6 : 0;
  cam.position.set(Math.sin(a) * r, wide ? 5.2 : 8, Math.cos(a) * r);
  cam.lookAt(-Math.cos(a) * side, wide ? 1.6 : -1.6, Math.sin(a) * side);
  if (cam.fov !== 42) { cam.fov = 42; cam.updateProjectionMatrix(); }
  placeShadowCam(0, 0);
  updateFX(dt); updateArena(dt);
}
function setParticleScale(c) {
  const k = renderer.domElement.height / (2 * Math.tan(THREE.MathUtils.degToRad(c.fov) / 2));
  for (const ps of PARTICLE_SETS) ps.setScale(k);
}
export function onResize() {
  resizeRenderer();
  cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix();
  if (HANGAR.cam) { HANGAR.cam.aspect = cam.aspect; HANGAR.cam.updateProjectionMatrix(); }
}
function prewarm() {
  const tmp = [];
  for (const t of ['scout', 'gunner', 'brute', 'chispa', 'vigia', 'boss']) { const e = takeEnemy(t); e.obj.position.set(0, -60, 0); ARENA.scene.add(e.obj); tmp.push(e); }
  spawnPickup('ion', 0, 0); spawnPickup('heal', 0, 0);
  for (const id of PW_IDS) spawnPickup('pw_' + id, 0, 0);
  const shs = ['e', 'p', 'w'].map((k) => { const sh = takeShellMesh(k); sh.visible = true; return sh; });
  const fxv = [RAIL.items[0].outer, RAIL.items[0].inner, HZ.items[0].ms, SNIPE.items[0].ms, PWS.bubble];
  for (const o of fxv) o.visible = true;
  try { renderer.compile(ARENA.scene, cam); } catch (err) { /* compilación diferida */ }
  for (const o of fxv) o.visible = false;
  for (const e of tmp) releaseEnemy(e);
  for (const p of G.pickups) releasePickup(p);
  G.pickups.length = 0;
  for (const sh of shs) { ARENA.scene.remove(sh); SHELL.pools[sh.userData.mk].push(sh); }
}

let lastT = performance.now(), errShown = false;
const PERF = { ema: 1 / 60, t: 0, done: false };
function perfGovernor(dt) {
  if (G.state !== 'play' || PERF.done) return;
  PERF.ema = PERF.ema * 0.97 + dt * 0.03; PERF.t += dt;
  if (PERF.t > 6 && PERF.ema > 0.026 && Q.level === 'high') {
    PERF.done = true; toggleQuality();
    UI.banner('RENDIMIENTO', 'CALIDAD AJUSTADA', 'Modo de calidad baja para mantener la fluidez', false, 2.4);
  }
}
function frame(now) {
  requestAnimationFrame(frame);
  let dt = (now - lastT) / 1000; lastT = now;
  if (!(dt > 0)) dt = 0; if (dt > 0.1) dt = 0.1;
  perfGovernor(dt);
  try {
    Input.update();
    switch (G.state) {
      case 'title': updateTitle(dt); setParticleScale(cam); draw(ARENA.scene, cam); break;
      case 'hangar': updateHangar(dt); setParticleScale(HANGAR.cam); draw(HANGAR.scene, HANGAR.cam); break;
      case 'play': updateGame(dt); setParticleScale(cam); draw(ARENA.scene, cam); break;
      case 'upgrade': updateFX(dt * 0.08); updateArena(dt); updateCamera(dt); UI.hud(0); draw(ARENA.scene, cam); break;
      case 'over': updateFX(dt * 0.6); updateArena(dt); updateCamera(dt); UI.hud(dt); draw(ARENA.scene, cam); break;
      default: draw(ARENA.scene, cam);
    }
    Input.endFrame();
  } catch (err) {
    console.error(err);
    if (!errShown) { errShown = true; fatal('Error en ejecución: ' + (err && err.message)); }
  }
}

export async function boot() {
  const step = (p, t) => { $('ldFill').style.width = Math.round(p * 100) + '%'; $('ldText').textContent = t; return new Promise((r) => setTimeout(r, 20)); };
  await step(0.05, 'Calibrando reactores');
  initEnvironment(); initTextures(); initMaterials();
  await step(0.22, 'Forjando la arena de Ferrum');
  buildArena(); initBeam(ARENA.scene); initPickups(); initExtras(ARENA.scene);
  await step(0.42, 'Preparando el hangar');
  buildHangar();
  await step(0.58, 'Convocando a la Legión Umbra');
  initEnemyTemplates();
  const saved = store.get('ironshift.hero', 'atlas');
  G.heroId = HEROES[saved] ? saved : 'atlas';
  await step(0.72, 'Ensamblando a ' + HEROES[G.heroId].name);
  getHero(G.heroId);
  await step(0.88, 'Compilando sombreadores');
  prewarm();
  UI.init();
  onResize();
  await step(1, 'Listo');
  window.__ironReady = true;
  if (window.__IRON_DEBUG) window.__iron = { G, P, HEROES, HERO_ORDER, ERAS, damageEnemy, hurtPlayer, spawnEnemy, startRun, enterHangar, showTitle, UI, HG, ARENA, FX, getHero, Input, SND, frame, ALLY, callAlly, applyPower, addXP, PWT, PW_IDS, EVENTS, startEvent, spawnPickup, HERO_CACHE, RAIL, HZ };
  $('loading').classList.remove('on');
  showTitle();
  requestAnimationFrame(frame);
}

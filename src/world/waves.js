// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — Composicion y ritmo de las oleadas, jefes y cierre de partida
//  src/world/waves.js
// =====================================================================
import { SND } from '../engine/audio.js';
import { FX } from '../engine/fx/effects.js';
import { rand, store } from '../engine/math.js';
import { prebuildOneHero } from '../game/ally.js';
import { EVENTS, pickEvent, startEvent } from '../game/events.js';
import { G, P, REC } from '../game/state.js';
import { HEROES } from '../mechs/legends.js';
import { UI } from '../ui/hud.js';
import { spawnEnemy } from './ai.js';

// ---------------- oleadas ----------------
function planWave(n) {
  const boss = n % 3 === 0;
  let scouts = Math.round(4 + n * 1.6), gunners = n >= 2 ? Math.round((n - 1) * 1.1) : 0, brutes = n >= 3 ? Math.floor((n - 1) / 2) : 0;
  let chispas = n >= 2 ? Math.round(1 + n * 0.8) : 0, vigias = n >= 4 ? Math.floor((n - 2) / 2) : 0;
  if (boss) { scouts = Math.round(scouts * 0.5); gunners = Math.round(gunners * 0.5); brutes = Math.max(0, brutes - 1); chispas = Math.round(chispas * 0.5); vigias = Math.max(0, vigias - 1); }
  const q = [];
  for (let i = 0; i < scouts; i++) q.push('scout');
  for (let i = 0; i < gunners; i++) q.push('gunner');
  for (let i = 0; i < brutes; i++) q.push('brute');
  for (let i = 0; i < chispas; i++) q.push('chispa');
  for (let i = 0; i < vigias; i++) q.push('vigia');
  for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; }
  if (boss) q.splice(Math.min(2, q.length), 0, 'boss');
  return q;
}
function startWave(n) {
  G.wave = n; G.queue = planWave(n); G.spawnT = 0.35; G.waveState = 'fighting';
  G.maxAlive = Math.min(18, 6 + Math.floor(n * 1.2));
  const ev = pickEvent(n);
  startEvent(ev);
  if (ev) UI.banner('OLEADA ' + n + ' · EVENTO', EVENTS[ev].name, EVENTS[ev].sub, false, 2.0);
  else if (n % 3 === 0) UI.banner('¡ALERTA DE JEFE!', 'OLEADA ' + n, 'El Soberano Eclipse se acerca', true, 1.4);
  else UI.banner('OLEADA ' + n, n === 1 ? 'SOBREVIVE' : 'EN COMBATE', n >= 4 ? 'Vigías francotiradores en el perímetro' : n >= 3 ? 'Colosos detectados' : n >= 2 ? 'Cuervos y Chispas en camino' : 'Escuadrones de Rastreadores', false, 1.5);
}
export function updateWaves(dt) {
  if (G.waveState === 'fighting') {
    if (G.queue.length) {
      G.spawnT -= dt;
      if (G.spawnT <= 0 && G.aliveCount < G.maxAlive) { const t = G.queue.shift(); spawnEnemy(t); G.spawnT = t === 'chispa' ? rand(0.15, 0.3) : rand(0.35, 0.75) * (G.wave < 3 ? 1.15 : 1); }
    } else if (G.aliveCount === 0 && !G.enemies.length) waveClear();
  } else if (G.waveState === 'clear') {
    G.waveT -= dt;
    if (G.waveT <= 0 && P.alive) startWave(G.wave + 1);
  } else if (G.waveState === 'countdown') {
    G.waveT -= dt;
    if (G.waveT <= 0) startWave(G.wave + 1);
  }
}
function waveClear() {
  G.waveState = 'clear'; G.waveT = 2.3;
  const bonus = 250 * G.wave;
  G.score += bonus; G.vacuum = 1.8; G.event = null;
  for (const b of FX.eb.items) if (b.on) FX.eb.kill(b);
  const nx = G.wave + 1;
  UI.banner('OLEADA ' + G.wave + ' COMPLETADA', nx % 3 === 0 ? '¡JEFE A LA VISTA!' : 'SIGUIENTE: OLEADA ' + nx, '+' + bonus + ' puntos de bonificación', nx % 3 === 0, 2.0);
  SND.clear();
  prebuildOneHero();
}
// ---------------- fin de partida y récords ----------------
export function endRun() {
  if (G.state !== 'play') return;
  G.state = 'over';
  const era = HEROES[G.heroId].era;
  let isNew = false;
  if (G.score > (REC[era] || 0)) { REC[era] = G.score; isNew = true; }
  if (G.score > REC.global) { REC.global = G.score; isNew = true; }
  store.set('ironshift.records', REC);
  SND.engine(false, 0, false);
  UI.gameOver({ score: G.score, wave: G.wave, kills: G.kills, isNew, best: REC[era], era });
}

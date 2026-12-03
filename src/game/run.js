// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — Arranque y limpieza de una partida
//  src/game/run.js
// =====================================================================
import { SND } from '../engine/audio.js';
import { FX, clearFX } from '../engine/fx/effects.js';
import { Ribbon } from '../engine/fx/impacts.js';
import { PI, rand } from '../engine/math.js';
import { HEROES } from '../mechs/legends.js';
import { getHero } from '../mechs/roster.js';
import { UI } from '../ui/hud.js';
import { ARENA } from '../world/arena.js';
import { endBeam } from '../world/beam.js';
import { releaseEnemy } from '../world/enemies.js';
import { releasePickup } from '../world/pickups.js';
import { releaseShell } from '../world/projectiles.js';
import { dismissAlly, prepareAlly } from './ally.js';
import { clearExtras } from './extras.js';
import { onTransformMid } from './player.js';
import { xpNeed } from './progression.js';
import { G, P, camLook } from './state.js';

// ---------------- partida ----------------
function resetMods() {
  P.mods = { dmg: 1, rate: 1, speed: 1, ram: 1, turboCd: 1, shRegen: 1, shDelay: 0, magnet: 1, odGain: 1, pierce: 0, odDur: 0, odPulse: 1, dashCd: 1, dashDmg: 0, turret: 1, crit: 0, allyDur: 0, allyGain: 1, pulse: 1, regen: 0 };
}
export function startRun(heroId) {
  clearArena();
  G.heroId = heroId;
  const def = HEROES[heroId], m = getHero(heroId);
  P.def = def; P.mech = m;
  ARENA.scene.add(m.root);
  m.baseY = 0; m.root.visible = true; m.tfK = 1.7; m.drillBoost = 0;
  m.root.position.set(0, 0, 8); m.root.rotation.set(0, PI, 0);
  m.setMode(false, true);
  m.onMid = onTransformMid;
  m.footstep = () => { SND.step(def.heavy); const c = 0.18; FX.smoke.emit(P.pos.x + rand(-0.3, 0.3), 0.15, P.pos.z + rand(-0.3, 0.3), rand(-1, 1), 0.6, rand(-1, 1), 0.6, 0.5, 1.4, c, c, c, { a: 0.35, drag: 2 }); };
  resetMods();
  P.pos.set(0, 0, 8); P.vel.set(0, 0, 0); P.heading = PI; P.bodyYaw = PI; P.aimYaw = PI; P.vSpeed = 0; P.turn = 0; P.spinAng = 0;
  P.aimPoint.set(0, 1.6, 0);
  P.maxHp = def.hp; P.hp = def.hp; P.maxSh = def.shield; P.sh = def.shield;
  P.shDelay = 0; P.fireCd = 0; P.burst = 0; P.burstT = 0; P.alt = 0;
  P.turboT = 0; P.turboCd = 0; P.spinT = 0; P.od = 0; P.odT = 0; P.transCd = 0; P.inv = 0; P.hurtT = 0; P.alive = true; P.autoT = null;
  P.dashT = 0; P.dashCd = 0; P.dashX = 0; P.dashZ = 1; P.turretCd = 0.5; P.wantFire = false; P.drillTick = 0; P.trailT = 0;
  for (const k in P.pw) P.pw[k] = 0;
  P.st.alt = 0;
  for (const tp of m.thrusters) P.trails.push(new Ribbon(ARENA.scene, 28, def.id === 'vega' ? 0.3 : 0.42, def.accent));
  G.score = 0; G.wave = 0; G.kills = 0; G.combo = 0; G.comboT = 0; G.ion = 0; G.upCounts = {}; G.newRecord = false;
  G.slowT = 0; G.hitStop = 0; G.deadT = 0; G.shake = 0; G.vacuum = 0;
  G.level = 1; G.xp = 0; G.xpNeed = xpNeed(1); G.pendingLv = 0; G.lvT = 0; G.allyCharge = 60; G.event = null; G.evT = 0; G.ionMult = 1;
  G.waveState = 'countdown'; G.waveT = 1.5;
  prepareAlly();
  camLook.set(0, 0, 8);
  G.state = 'play';
  UI.showHUD(def);
  UI.banner('PREPÁRATE', 'OLEADA 1', 'Arena orbital de Ferrum', false, 1.4);
}
export function clearArena() {
  for (const e of G.enemies) releaseEnemy(e);
  G.enemies.length = 0; G.boss = null; G.aliveCount = 0;
  for (const s of G.shells) releaseShell(s);
  G.shells.length = 0;
  for (const p of G.pickups) releasePickup(p);
  G.pickups.length = 0;
  endBeam();
  dismissAlly(true);
  clearExtras();
  clearFX();
  for (const t of P.trails) t.dispose();
  P.trails = [];
  if (P.mech) { P.mech.setGlow(1); P.mech.setHurt(0); P.mech.root.visible = true; P.mech.drillBoost = 0; }
  P.alive = false;
  G.queue = []; G.waveState = 'idle';
  UI.bossBar(false); UI.odActive(false);
  SND.engine(false, 0, false);
}

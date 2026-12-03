// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — Experiencia, niveles y eleccion de mejora
//  src/game/progression.js
// =====================================================================
import { SND } from '../engine/audio.js';
import { FX } from '../engine/fx/effects.js';
import { TAU, rand } from '../engine/math.js';
import { UI } from '../ui/hud.js';
import { Input } from '../ui/input.js';
import { G, P, colorArr } from './state.js';
import { UPGRADES } from './upgrades.js';

export const enemyTS = () => (P.pw && P.pw.chrono > 0 ? 0.45 : 1);

// ---------------- experiencia y niveles ----------------
export function xpNeed(L) { return 6 + (L - 1) * 5; }
export function addXP(v) {
  if (!P.alive) return;
  G.xp += v;
  while (G.xp >= G.xpNeed) {
    G.xp -= G.xpNeed; G.level++; G.xpNeed = xpNeed(G.level); G.pendingLv++;
    G.lvT = 0.45;
    SND.levelup();
    const c = colorArr(P.def.accent, 2.4);
    FX.boom.spawn(P.pos.x, 1.6, P.pos.z, { color: 0xffffff, size: 1.4, ring: 5, life: 0.55, light: 80, noCore: true });
    for (let i = 0; i < 26; i++) { const a = rand(0, TAU); FX.sparks.emit(P.pos.x + Math.cos(a) * 1.2, 0.3, P.pos.z + Math.sin(a) * 1.2, 0, rand(5, 9), 0, 0.7, 0.4, 0.06, c[0], c[1], c[2], { drag: 1.5 }); }
    UI.popup(P.pos.x, 3.8, P.pos.z, '¡NIVEL ' + G.level + '!', true);
  }
}
export function openLevelUp() {
  const avail = UPGRADES.filter((u) => (G.upCounts[u.id] || 0) < u.max && u.id !== 'repair');
  const opts = [];
  if (P.hp < P.maxHp * 0.5) opts.push(UPGRADES.find((u) => u.id === 'repair'));
  while (opts.length < 3 && avail.length) opts.push(avail.splice(Math.floor(Math.random() * avail.length), 1)[0]);
  G.state = 'upgrade';
  Input.mouseFire = false; Input.touchFire = false;
  SND.engine(false, 0, false);
  UI.showUpgrades(opts, (u) => {
    u.apply(); G.upCounts[u.id] = (G.upCounts[u.id] || 0) + 1;
    SND.select();
    G.pendingLv = Math.max(0, G.pendingLv - 1); G.lvT = 0.25;
    G.state = 'play'; P.inv = Math.max(P.inv, 0.6);
    UI.show('hud');
    UI.popup(P.pos.x, 3.6, P.pos.z, u.name, false);
  }, 'NIVEL ' + (G.level - G.pendingLv + 1));
}

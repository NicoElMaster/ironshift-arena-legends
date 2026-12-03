// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — HUD de combate: barras, oleada, puntos, avisos y ventanas modales
//  src/ui/hud.js
// =====================================================================
import { SND } from '../engine/audio.js';
import { clamp } from '../engine/math.js';
import { Q } from '../engine/renderer.js';
import { ALLY } from '../game/ally.js';
import { EVENTS } from '../game/events.js';
import { showTitle } from '../game/loop.js';
import { PWT, PW_IDS } from '../game/powers.js';
import { startRun } from '../game/run.js';
import { G, P, REC, cam } from '../game/state.js';
import { ERAS } from '../mechs/legends.js';
import { $, HUDC, ICONS, _pv, fmt, setScale, setText, toggleClass } from './dom.js';
import { HG, capturePortrait, enterHangar, hangarTransform, selectEra } from './hangar.js';
import { Input, bindInput } from './input.js';
import { pauseGame, resumeGame, toggleAutoFire, toggleMute, toggleQuality } from './settings.js';

export const UI = {
  cur: 'loading', vig: 0, pops: [], popI: 0, _bt: 0, _upDone: false, _upOpts: null, _upCb: null, pwEls: [],
  init() {
    for (const id of PW_IDS) {
      const el = document.createElement('span'); el.className = 'pw'; el.style.setProperty('--c', PWT[id].css);
      $('pwRow').appendChild(el); this.pwEls.push({ id, el, short: PWT[id].short, on: false, txt: '' });
    }
    $('btnAuto').onclick = () => toggleAutoFire();
    for (let i = 0; i < 14; i++) { const el = document.createElement('div'); el.className = 'pop'; el.style.opacity = '0'; $('popups').appendChild(el); this.pops.push({ el, x: 0, y: 0, z: 0, t: 0, life: 1, on: false }); }
    for (const e of ERAS) {
      const b = document.createElement('button'); b.className = 'tab'; b.dataset.era = e.id;
      b.innerHTML = '<b>' + e.name + '</b><small>' + e.sub + '</small>';
      b.onclick = () => { SND.init(); SND.ui(); selectEra(e.id, false); };
      $('eraTabs').appendChild(b);
    }
    $('btnPause').innerHTML = '<svg viewBox="0 0 24 24">' + ICONS.pause + '</svg>';
    this.refreshButtons();
    $('btnPlay').onclick = () => { SND.init(); SND.select(); enterHangar(); };
    $('btnBack').onclick = () => { SND.ui(); showTitle(); };
    $('btnTransform').onclick = () => { SND.init(); hangarTransform(); };
    $('btnEnter').onclick = () => { SND.init(); SND.select(); G.portrait = capturePortrait(HG.mech); startRun(HG.hero); UI.show('hud'); };
    $('btnResume').onclick = () => resumeGame();
    $('btnRestart').onclick = () => { startRun(G.heroId); UI.show('hud'); };
    $('btnChange').onclick = () => enterHangar();
    $('btnQuit').onclick = () => showTitle();
    $('btnSound').onclick = () => toggleMute();
    $('btnQuality').onclick = () => toggleQuality();
    $('btnMute').onclick = () => toggleMute();
    $('btnPause').onclick = () => { if (G.state === 'play') pauseGame(); else if (G.state === 'pause') resumeGame(); };
    $('btnAgain').onclick = () => { startRun(G.heroId); UI.show('hud'); };
    $('btnChange2').onclick = () => enterHangar();
    $('bestGlobal').textContent = fmt(REC.global);
    bindInput();
  },
  show(name) {
    const overlay = name === 'pause' || name === 'upgrade' || name === 'gameover';
    for (const id of ['loading', 'title', 'hangar', 'hud', 'pause', 'upgrade', 'gameover']) $(id).classList.toggle('on', id === name || (id === 'hud' && overlay));
    $('hud').classList.toggle('dim', name === 'upgrade');
    this.cur = name;
    this.refreshControls();
  },
  refreshControls() {
    const playing = this.cur === 'hud';
    const touch = Input.mode === 'touch';
    $('reticle').style.display = playing && !touch ? 'block' : 'none';
    document.body.classList.toggle('aiming', playing && !touch);
    $('touch').classList.toggle('on', playing && touch);
    document.body.classList.toggle('touchui', touch);
  },
  refreshButtons() {
    $('btnMute').innerHTML = '<svg viewBox="0 0 24 24">' + (SND.muted ? ICONS.mute : ICONS.sound) + '</svg>';
    $('btnSound').textContent = 'Sonido: ' + (SND.muted ? 'no' : 'sí');
    $('btnQuality').textContent = 'Calidad: ' + (Q.level === 'high' ? 'alta' : 'baja');
  },
  showHUD(def) {
    for (const k in HUDC) delete HUDC[k];
    $('hudName').textContent = def.name;
    const era = ERAS.find((e) => e.id === def.era);
    $('hudEra').textContent = 'Era ' + era.name + ' · ' + def.vehicle;
    document.documentElement.style.setProperty('--accent', era.color);
    $('hudPortrait').style.backgroundImage = G.portrait ? 'url(' + G.portrait + ')' : 'linear-gradient(135deg,' + def.colors[0] + ',' + def.colors[1] + ')';
    for (const p of this.pops) { p.on = false; p.el.style.opacity = '0'; }
    this.vig = 0; $('vignette').style.opacity = '0';
    this.show('hud');
  },
  banner(b1, b2, b3, boss, dur = 1.8) {
    $('bn1').textContent = b1; $('bn2').textContent = b2; $('bn3').textContent = b3 || '';
    const el = $('banner'); el.classList.toggle('boss', !!boss); el.classList.add('on');
    clearTimeout(this._bt); this._bt = setTimeout(() => el.classList.remove('on'), dur * 1000);
  },
  popup(x, y, z, text, big) {
    const it = this.pops[this.popI++ % this.pops.length];
    it.x = x; it.y = y; it.z = z; it.t = 0; it.life = big ? 1.4 : 1.0; it.on = true;
    it.el.textContent = text; it.el.className = 'pop' + (big ? ' big' : '');
  },
  hurt(k) { this.vig = Math.max(this.vig, 0.35 + 0.55 * k); },
  bossBar(on) { $('bossBar').classList.toggle('on', !!on); },
  bossHp(k) { setScale($('bossFill'), k); },
  odActive(on) { $('odGlow').style.opacity = on ? '1' : '0'; },
  showUpgrades(opts, cb, title) {
    $('upTitle').innerHTML = (title ? '<span class="up-lv">' + title + '</span> · ' : '') + 'ELIGE UNA MEJORA';
    const wrap = $('upCards'); wrap.innerHTML = '';
    this._upDone = false; this._upOpts = opts; this._upCb = cb;
    opts.forEach((u, i) => {
      const b = document.createElement('button'); b.className = 'ucard';
      const lvl = G.upCounts[u.id] || 0;
      b.innerHTML = '<div class="u-ico"><svg viewBox="0 0 24 24">' + ICONS[u.icon] + '</svg></div><div><div class="u-tag">' + u.tag + (lvl && u.max < 99 ? ' · nivel ' + (lvl + 1) : '') + '</div><div class="u-name">' + u.name + '</div><div class="u-desc">' + u.desc + '</div></div><div class="u-key">Tecla ' + (i + 1) + '</div>';
      b.onclick = () => UI.pickUpgrade(i);
      wrap.appendChild(b);
    });
    this.show('upgrade');
  },
  pickUpgrade(i) { if (this._upDone || !this._upOpts || !this._upOpts[i]) return; this._upDone = true; this._upCb(this._upOpts[i]); },
  gameOver(s) {
    $('goScore').textContent = fmt(s.score); $('goWave').textContent = String(s.wave); $('goKills').textContent = String(s.kills);
    const r = $('goRec');
    r.classList.toggle('new', s.isNew);
    r.textContent = s.isNew ? '¡Nuevo récord! Era ' + ERAS.find((e) => e.id === s.era).name + ': ' + fmt(s.best) : 'Récord de la era: ' + fmt(s.best) + ' · Global: ' + fmt(REC.global);
    $('bestGlobal').textContent = fmt(REC.global);
    this.show('gameover');
  },
  hud(dt) {
    if (!P.def) return;
    const m = P.mech;
    setScale($('barHp'), P.hp / P.maxHp); setScale($('barSh'), P.sh / Math.max(1, P.maxSh));
    setScale($('barOd'), P.odT > 0 ? P.odT / (8 + P.mods.odDur) : P.od / 100);
    setText('txtHp', Math.ceil(Math.max(0, P.hp)) + ' / ' + P.maxHp);
    setText('txtSh', Math.ceil(P.sh) + ' / ' + P.maxSh);
    setText('txtOd', P.odT > 0 ? 'ACTIVO ' + P.odT.toFixed(1) + ' s' : Math.floor(P.od) + '%');
    const odReady = P.od >= 100 && P.odT <= 0;
    toggleClass('bOd', 'ready', odReady); toggleClass('tOD', 'ready', odReady);
    toggleClass('bHp', 'low', P.hp / P.maxHp < 0.3);
    setText('hudWave', String(Math.max(1, G.wave)));
    setText('hudEnemies', 'Enemigos: ' + (G.aliveCount + G.queue.length));
    setText('hudScore', fmt(G.score)); setText('hudIon', String(G.ion));
    toggleClass('hudCombo', 'on', G.combo > 1);
    if (G.combo > 1) setText('hudCombo', 'x' + (1 + Math.min(20, G.combo - 1) * 0.1).toFixed(1) + ' COMBO');
    const veh = m.target === 1;
    toggleClass('mRobot', 'on', !veh); toggleClass('mVeh', 'on', veh);
    const tcd = P.def.ram.cd * P.mods.turboCd;
    setScale($('cdTurbo').firstChild, veh ? 1 - clamp(P.turboCd / tcd, 0, 1) : 0);
    toggleClass('cdTurbo', 'ready', veh && P.turboCd <= 0 && !m.busy);
    setScale($('cdTrans').firstChild, 1 - clamp(P.transCd / (0.15 + m.durV / m.tfK), 0, 1));
    toggleClass('cdTrans', 'ready', P.transCd <= 0 && !m.busy);
    const dcd = 1.3 * P.mods.dashCd;
    setScale($('cdDash').firstChild, veh ? 0 : 1 - clamp(P.dashCd / dcd, 0, 1));
    toggleClass('cdDash', 'ready', !veh && P.dashCd <= 0 && !m.busy);
    setText('tFire', veh ? 'TURBO' : 'FUEGO');
    setText('tDash', veh ? 'TURBO' : 'DASH');
    toggleClass('tDash', 'ready', veh ? P.turboCd <= 0 && !m.busy : P.dashCd <= 0 && !m.busy);
    setScale($('barXp'), G.xp / G.xpNeed); setText('hudLvl', String(G.level));
    const allyReady = !ALLY.on && G.allyCharge >= 100;
    setScale($('barAlly'), ALLY.on ? clamp(1 - ALLY.t / ALLY.dur, 0, 1) : G.allyCharge / 100);
    setText('txtAlly', ALLY.on ? (ALLY.def ? ALLY.def.name + ' ' : '') + Math.ceil(Math.max(0, ALLY.dur - ALLY.t)) + ' s' : allyReady ? (Input.mode === 'touch' ? 'LISTO' : 'LISTO · Q') : Math.floor(G.allyCharge) + '%');
    toggleClass('bAlly', 'ready', allyReady); toggleClass('tAlly', 'ready', allyReady);
    for (const c of this.pwEls) {
      const t = P.pw[c.id] || 0, on = t > 0;
      if (c.on !== on) { c.on = on; c.el.classList.toggle('on', on); }
      if (on) { const s = c.short + ' ' + Math.ceil(t); if (c.txt !== s) { c.txt = s; c.el.textContent = s; } }
    }
    toggleClass('btnAuto', 'on', Input.autoFire);
    setText('btnAuto', Input.autoFire ? 'AUTO: SÍ' : 'AUTO: NO');
    setText('hudEvent', G.event && G.waveState === 'fighting' ? 'EVENTO · ' + EVENTS[G.event].name : '');
    this.vig = Math.max(0, this.vig - dt * 1.6);
    const lowHp = P.alive && P.hp / P.maxHp < 0.3 ? 0.18 + 0.12 * Math.sin(performance.now() * 0.008) : 0;
    const v = Math.max(this.vig, lowHp);
    if (Math.abs((this._vigShown || 0) - v) > 0.01) { this._vigShown = v; $('vignette').style.opacity = v.toFixed(2); }
    for (const it of this.pops) {
      if (!it.on) continue;
      it.t += dt;
      if (it.t >= it.life) { it.on = false; it.el.style.opacity = '0'; continue; }
      _pv.set(it.x, it.y + it.t * 1.6, it.z).project(cam);
      const sx = (_pv.x * 0.5 + 0.5) * innerWidth, sy = (-_pv.y * 0.5 + 0.5) * innerHeight, k = it.t / it.life;
      it.el.style.transform = 'translate(' + sx.toFixed(1) + 'px,' + sy.toFixed(1) + 'px) translate(-50%,-50%) scale(' + (1 + (1 - k) * 0.2).toFixed(2) + ')';
      it.el.style.opacity = (1 - k * k * k).toFixed(2);
    }
    if (Input.mode !== 'touch') { const r = $('reticle'); r.style.transform = 'translate(' + Input.mx + 'px,' + Input.my + 'px)'; }
  },
};

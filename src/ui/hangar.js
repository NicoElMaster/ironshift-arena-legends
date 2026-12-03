// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — Hangar: seleccion de era y de leyenda, vista previa girable y retratos
//  src/ui/hangar.js
// =====================================================================
import { SND } from '../engine/audio.js';
import { sparkBurst } from '../engine/fx/effects.js';
import { QT, V3, damp, lerp, smooth, store } from '../engine/math.js';
import { renderer } from '../engine/renderer.js';
import { clearArena } from '../game/run.js';
import { G, REC, colorArr } from '../game/state.js';
import { ERAS, HEROES, HERO_ORDER } from '../mechs/legends.js';
import { getHero } from '../mechs/roster.js';
import { HANGAR, setHangarEra } from '../world/hangar.js';
import { $, fmt } from './dom.js';
import { UI } from './hud.js';

// ---------------- hangar ----------------
export const HG = { era: 'retro', hero: 'atlas', mech: null, rotV: 0.28, drag: null };
export function enterHangar() {
  clearArena();
  G.state = 'hangar';
  UI.show('hangar');
  selectEra(HEROES[G.heroId].era, true);
}
export function selectEra(era, keepHero) {
  HG.era = era;
  const E = ERAS.find((x) => x.id === era);
  document.documentElement.style.setProperty('--accent', E.color);
  setHangarEra(era);
  for (const b of $('eraTabs').children) b.classList.toggle('on', b.dataset.era === era);
  const list = HERO_ORDER.filter((id) => HEROES[id].era === era);
  const wrap = $('cards'); wrap.innerHTML = '';
  for (const id of list) {
    const h = HEROES[id], b = document.createElement('button');
    b.className = 'card'; b.dataset.id = id;
    b.innerHTML = '<div class="c-name">' + h.name + '</div><div class="c-role">' + h.role + '</div><div class="c-chips">' + h.colors.map((c) => '<i style="background:' + c + '"></i>').join('') + '</div>';
    b.onclick = () => { SND.init(); selectHero(id, false); };
    wrap.appendChild(b);
  }
  $('hgBest').textContent = fmt(REC[era] || 0);
  selectHero(keepHero && HEROES[G.heroId].era === era ? G.heroId : list[0], true);
}
function selectHero(id, silent) {
  HG.hero = id; G.heroId = id; store.set('ironshift.hero', id);
  const h = HEROES[id], E = ERAS.find((e) => e.id === h.era);
  for (const c of $('cards').children) c.classList.toggle('on', c.dataset.id === id);
  $('hgEra').textContent = 'Era ' + E.name + ' · ' + E.sub;
  $('hgName').textContent = h.name; $('hgRole').textContent = h.role; $('hgDesc').textContent = h.desc;
  $('hgWeapon').textContent = h.weapon; $('hgVehicle').textContent = h.vehicle; $('hgSpecial').textContent = h.special;
  const stats = [['Salud', h.stats.hp], ['Velocidad', h.stats.spd], ['Potencia de fuego', h.stats.pow]];
  $('hgStats').innerHTML = stats.map(([n, v]) => '<div class="stat"><span>' + n + '</span><div class="track">' + Array.from({ length: 10 }, (_, i) => '<i class="' + (i < v ? 'f' : '') + '"></i>').join('') + '</div><b>' + v + '</b></div>').join('');
  const m = getHero(id);
  if (HG.mech && HG.mech !== m && HG.mech.root.parent) HG.mech.root.parent.remove(HG.mech.root);
  HG.mech = m;
  HANGAR.slot.add(m.root);
  m.baseY = 0; m.root.position.set(0, 0, 0); m.root.rotation.set(0, 0, 0);
  m.setMode(false, true); m.onMid = () => hangarFlash(0.7); m.footstep = null; m.tfK = 1; m.drillBoost = 0;
  m.setGlow(1); m.setHurt(0); m.root.visible = true;
  $('btnTransform').textContent = '⇄ Transformar'; $('modeTag').textContent = 'MODO ROBOT';
  if (!silent) { SND.select(); hangarFlash(1); }
}
export function hangarTransform() {
  const m = HG.mech; if (!m || m.busy) return;
  const toV = m.target === 0;
  m.setMode(toV); SND.transform(toV);
  $('btnTransform').textContent = toV ? '⇄ Volver a robot' : '⇄ Transformar';
  $('modeTag').textContent = toV ? 'MODO VEHÍCULO' : 'MODO ROBOT';
}
function hangarFlash(k = 1) {
  const acc = HEROES[HG.hero].accent;
  sparkBurst(HANGAR.fx, 0, 1.6, 0, Math.round(40 * k), colorArr(acc, 2.4), 7, 0.7, 0.3, 2);
  HANGAR.flash.color.setHex(acc); HANGAR.flash.intensity = 35 * k;
}
export function updateHangar(dt) {
  const m = HG.mech; if (!m) return;
  if (!HG.drag) HG.rotV = damp(HG.rotV, 0.28, 1.5, dt);
  HANGAR.tt.rotation.y += HG.rotV * dt;
  m.update(dt, {});
  const aspect = innerWidth / innerHeight, vk = smooth(m.T), narrow = innerWidth < 820 || innerHeight < 520;
  let dist = lerp(m.robotH * 1.9 + 2.4, Math.max(m.vehLen, 3.8) * 1.3 + 2.6, vk);
  if (aspect < 1) dist *= 1.15 / Math.max(0.5, aspect);
  const lookY = lerp(m.robotH * 0.52, 0.95, vk);
  const cam2 = HANGAR.cam;
  cam2.position.set(0, lookY + dist * 0.22, dist);
  cam2.lookAt(0, lookY - (narrow ? dist * 0.14 : 0), 0);
  HANGAR.fx.update(dt);
  HANGAR.flash.intensity = damp(HANGAR.flash.intensity, 0, 5, dt);
  HANGAR.ringMat.emissiveIntensity = 2.6 + Math.sin(performance.now() * 0.003) * 0.6;
}
export function capturePortrait(m) {
  try {
    m.setMode(false, true); m.update(0, {});
    m.root.updateMatrixWorld(true);
    const hp = new V3(); m.bones.head.getWorldPosition(hp);
    const q = new QT(); m.root.getWorldQuaternion(q);
    const fwd = new V3(0.42, 0.12, 1).normalize().applyQuaternion(q);
    const c = HANGAR.pcam;
    c.aspect = innerWidth / innerHeight; c.updateProjectionMatrix();
    c.position.copy(hp).addScaledVector(fwd, 2.3); c.position.y += 0.1;
    c.lookAt(hp.x, hp.y - 0.12, hp.z);
    renderer.render(HANGAR.scene, c);
    const src = renderer.domElement, S = 160, cc = document.createElement('canvas'); cc.width = cc.height = S;
    const sz = Math.min(src.width, src.height) * 0.5;
    cc.getContext('2d').drawImage(src, (src.width - sz) / 2, (src.height - sz) / 2, sz, sz, 0, 0, S, S);
    return cc.toDataURL('image/jpeg', 0.86);
  } catch (e) { return ''; }
}

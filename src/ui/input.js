// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — Entrada unificada: teclado, raton y mandos tactiles
//  src/ui/input.js
// =====================================================================
import * as THREE from 'three';
import { SND } from '../engine/audio.js';
import { store } from '../engine/math.js';
import { IS_TOUCH, canvas } from '../engine/renderer.js';
import { onResize, showTitle } from '../game/loop.js';
import { G } from '../game/state.js';
import { HANGAR } from '../world/hangar.js';
import { $ } from './dom.js';
import { HG, hangarTransform } from './hangar.js';
import { UI } from './hud.js';
import { pauseGame, resumeGame, toggleAutoFire, toggleMute } from './settings.js';

export const Input = {
  keys: new Set(), ndc: new THREE.Vector2(0, 0), mx: innerWidth / 2, my: innerHeight / 2,
  move: new THREE.Vector2(), fire: false, firePressed: false, transformPressed: false, odPressed: false, dashPressed: false, allyPressed: false,
  autoFire: !!store.get('ironshift.auto', IS_TOUCH),
  mode: IS_TOUCH ? 'touch' : 'mouse', joy: { id: null, ox: 0, oy: 0, x: 0, y: 0 }, touchFire: false, mouseFire: false,
  update() {
    let x = 0, y = 0;
    const k = this.keys;
    if (k.has('KeyA') || k.has('ArrowLeft')) x -= 1;
    if (k.has('KeyD') || k.has('ArrowRight')) x += 1;
    if (k.has('KeyW') || k.has('ArrowUp')) y -= 1;
    if (k.has('KeyS') || k.has('ArrowDown')) y += 1;
    if (this.joy.id !== null) { x = this.joy.x; y = this.joy.y; }
    const L = Math.hypot(x, y); if (L > 1) { x /= L; y /= L; }
    this.move.set(x, y);
    this.fire = this.mouseFire || this.touchFire;
  },
  endFrame() { this.firePressed = false; this.transformPressed = false; this.odPressed = false; this.dashPressed = false; this.allyPressed = false; },
  setMode(m) { if (this.mode === m) return; this.mode = m; UI.refreshControls(); },
};

export function bindInput() {
  addEventListener('keydown', (e) => {
    Input.keys.add(e.code);
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    if (e.repeat) return;
    if (G.state === 'play') {
      if (Input.mode === 'touch') Input.setMode('mouse');
      if (e.code === 'Space') Input.transformPressed = true;
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') Input.dashPressed = true;
      if (e.code === 'KeyE') Input.odPressed = true;
      if (e.code === 'KeyQ') Input.allyPressed = true;
      if (e.code === 'KeyF') toggleAutoFire();
      if (e.code === 'Escape' || e.code === 'KeyP') pauseGame();
    } else if (G.state === 'pause') { if (e.code === 'Escape' || e.code === 'KeyP') resumeGame(); }
    else if (G.state === 'upgrade') { const m = /^Digit([123])$/.exec(e.code); if (m) UI.pickUpgrade(+m[1] - 1); }
    else if (G.state === 'hangar') {
      if (e.code === 'Space') { SND.init(); hangarTransform(); }
      if (e.code === 'Enter') $('btnEnter').click();
      if (e.code === 'Escape') showTitle();
    } else if (G.state === 'title' && (e.code === 'Enter' || e.code === 'Space')) $('btnPlay').click();
    else if (G.state === 'over' && e.code === 'Enter') $('btnAgain').click();
    if (e.code === 'KeyM') toggleMute();
  });
  addEventListener('keyup', (e) => Input.keys.delete(e.code));
  addEventListener('blur', () => { Input.keys.clear(); Input.mouseFire = false; Input.touchFire = false; pauseGame(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pauseGame(); });
  addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') {
      if (G.state === 'play') { if (e.button === 0) { Input.mouseFire = true; Input.firePressed = true; } if (e.button === 2) Input.odPressed = true; }
      if (Input.mode !== 'mouse' && G.state === 'play') Input.setMode('mouse');
    } else {
      if (Input.mode !== 'touch') Input.setMode('touch');
      if (G.state === 'play' && e.clientX < innerWidth * 0.55 && Input.joy.id === null) {
        Input.joy.id = e.pointerId; Input.joy.ox = e.clientX; Input.joy.oy = e.clientY; Input.joy.x = Input.joy.y = 0;
        const j = $('joy'); j.style.left = e.clientX + 'px'; j.style.top = e.clientY + 'px'; j.classList.add('on');
        $('joyKnob').style.transform = 'translate(0px,0px)';
      }
    }
    if (G.state === 'hangar') HG.drag = { x: e.clientX, id: e.pointerId };
  });
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') {
      Input.mx = e.clientX; Input.my = e.clientY;
      Input.ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    }
    if (e.pointerId === Input.joy.id) {
      const dx = e.clientX - Input.joy.ox, dy = e.clientY - Input.joy.oy, R = 58, L = Math.hypot(dx, dy), k = L > R ? R / L : 1;
      Input.joy.x = (dx * k) / R; Input.joy.y = (dy * k) / R;
      $('joyKnob').style.transform = 'translate(' + (dx * k).toFixed(1) + 'px,' + (dy * k).toFixed(1) + 'px)';
    }
    if (HG.drag && e.pointerId === HG.drag.id) { const dx = e.clientX - HG.drag.x; HG.drag.x = e.clientX; HANGAR.tt.rotation.y += dx * 0.01; HG.rotV = dx * 0.5; }
  });
  const up = (e) => {
    if (e.pointerType === 'mouse' && e.button === 0) Input.mouseFire = false;
    if (e.pointerId === Input.joy.id) { Input.joy.id = null; Input.joy.x = Input.joy.y = 0; $('joy').classList.remove('on'); }
    if (HG.drag && e.pointerId === HG.drag.id) HG.drag = null;
  };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  const hold = (id, down, release) => {
    const el = $(id);
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); SND.init(); el.classList.add('press'); down(); });
    const end = (e) => { el.classList.remove('press'); if (release) release(); };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); el.addEventListener('pointerleave', end);
  };
  hold('tFire', () => { Input.touchFire = true; Input.firePressed = true; }, () => { Input.touchFire = false; });
  hold('tTrans', () => { Input.transformPressed = true; });
  hold('tOD', () => { Input.odPressed = true; });
  hold('tDash', () => { Input.dashPressed = true; });
  hold('tAlly', () => { Input.allyPressed = true; });
  addEventListener('resize', onResize);
}

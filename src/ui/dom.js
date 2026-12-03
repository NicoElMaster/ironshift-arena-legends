// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — Acceso al DOM y escritura de la interfaz sin reflujos innecesarios
//  src/ui/dom.js
// =====================================================================
import { V3, clamp } from '../engine/math.js';

export const $ = (id) => document.getElementById(id);
export const fmt = (n) => Math.round(n).toLocaleString('es-CO');
export const ICONS = {
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  rate: '<path d="M5 5l7 7-7 7M12 5l7 7-7 7"/>',
  pierce: '<circle cx="12" cy="12" r="5"/><path d="M2 12h20M17 7l5 5-5 5"/>',
  shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/>',
  hex: '<path d="M12 2 21 7v10l-9 5-9-5V7z"/><path d="M12 8v8M8 12h8"/>',
  wrench: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.5-.5-.5-2.5z"/>',
  turbo: '<path d="M12 2c2 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 3 3 5 1-2 1-5 1-9z"/>',
  speed: '<path d="M3 17a9 9 0 0 1 18 0M12 17l5-6"/>',
  magnet: '<path d="M6 3v8a6 6 0 0 0 12 0V3h-4v8a2 2 0 0 1-4 0V3z"/>',
  star: '<path d="M12 2l3 7 7 .5-5.5 4.5L18 21l-6-4-6 4 1.5-7L2 9.5 9 9z"/>',
  sound: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>',
  mute: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9l5 6M21 9l-5 6"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  dash: '<path d="M3 12h9M5 7h7M5 17h7M14 5l7 7-7 7"/>',
  turret: '<path d="M4 19h16M7 19v-4h10v4M12 15V9l7-3"/>',
  crit: '<circle cx="12" cy="12" r="3"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6"/>',
  ally: '<circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M2 20c1-3 3.5-5 6-5s5 2 6 5M10 20c1-3 3.5-5 6-5s5 2 6 5"/>',
};

export const HUDC = {};
export function setText(id, v) { if (HUDC[id] !== v) { HUDC[id] = v; $(id).textContent = v; } }
export function setScale(el, k) { k = Math.round(clamp(k, 0, 1) * 500) / 500; if (el._k !== k) { el._k = k; el.style.transform = 'scaleX(' + k + ')'; } }
export function toggleClass(id, c, on) { const key = id + '.' + c; if (HUDC[key] !== on) { HUDC[key] = on; $(id).classList.toggle(c, on); } }
export const _pv = new V3();

// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — Punto de entrada: arranque del juego y recarga en caliente
//  src/main.js
// =====================================================================
import { store } from './engine/math.js';
import { fatal } from './engine/renderer.js';
import { boot } from './game/loop.js';
import { G } from './game/state.js';
import { HEROES } from './mechs/legends.js';

const HOT = window.claude && window.claude.hot;
const start = (data) => {
  if (data && HEROES[data.hero]) store.set('ironshift.hero', data.hero);
  try { if (HOT && HOT.snapshot) HOT.snapshot(() => ({ hero: G.heroId })); } catch (e) { /* sin recarga en caliente */ }
  boot().catch((err) => { console.error(err); fatal('No se pudo iniciar: ' + (err && err.message)); });
};
if (HOT && HOT.ready) HOT.ready(start); else start((HOT && HOT.data) || {});

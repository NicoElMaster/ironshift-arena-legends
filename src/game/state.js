// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — Estado global de la partida, estado del jugador, camara y records
//  src/game/state.js
// =====================================================================
import * as THREE from 'three';
import { V3, store } from '../engine/math.js';

export const G = {
  state: 'boot', heroId: 'atlas', t: 0, slowT: 0, hitStop: 0, shake: 0,
  score: 0, wave: 0, kills: 0, combo: 0, comboT: 0, ion: 0,
  enemies: [], boss: null, queue: [], spawnT: 0, waveState: 'idle', waveT: 0, maxAlive: 10, aliveCount: 0,
  shells: [], pickups: [], beam: null, deadT: 0, upCounts: {}, vacuum: 0, titleT: 0, newRecord: false,
  level: 1, xp: 0, xpNeed: 6, pendingLv: 0, lvT: 0, allyCharge: 0, event: null, evT: 0, ionMult: 1, critT: 0,
};
export const P = { pos: new V3(), vel: new V3(), heading: 0, bodyYaw: 0, aimYaw: 0, aimPoint: new V3(), mods: {}, trails: [], alive: false, def: null, mech: null, pw: { triple: 0, barrier: 0, magnet: 0, fury: 0, chrono: 0 }, st: { alt: 0 }, dashHits: [] };
export const cam = new THREE.PerspectiveCamera(48, innerWidth / innerHeight, 0.5, 900);
export const camLook = new V3();
export const REC = Object.assign({ global: 0, retro: 0, titan: 0, neon: 0 }, store.get('ironshift.records', {}));
export const _v1 = new V3(), _v2 = new V3(), _col = new THREE.Color();
export const colorArr = (hex, k = 1) => { _col.setHex(hex); return [_col.r * k, _col.g * k, _col.b * k]; };

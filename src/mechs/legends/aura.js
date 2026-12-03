// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — AURA — Era Neon — jet VTOL
//  src/mechs/legends/aura.js
// =====================================================================
import * as THREE from 'three';
import { BX, CY, PL, SP, TOR, put, side, sym } from '../../engine/geometry.js';
import { MAT, glow, paint } from '../../engine/materials.js';
import { HPI, TAU, V3 } from '../../engine/math.js';
import { TEX } from '../../engine/textures.js';
import { Mech, foldStd, skeleton } from '../mech.js';

// ---------------------------------------------------------------------
//  AURA — Era Neón — jet VTOL (plata / violeta / neón magenta)
// ---------------------------------------------------------------------
export function buildAura() {
  const m = new Mech('aura');
  const C = {
    w: paint(0xe4e6ee, { metal: 0.55, rough: 0.2, irid: 0.25 }), v: paint(0x5b34d6, { metal: 0.5, rough: 0.26 }), k: paint(0x1b1d26, { metal: 0.5, rough: 0.36, bumpMap: TEX.panelFine }),
    neon: glow(0xff4fd8, 4), eye: glow(0xffa6f2, 5.5), fan: glow(0xff6ae6, 2.6),
  };
  const d = { hipH: 1.45, pelvisW: 0.44, hipX: 0.24, waistY: 0.22, torsoY: 0.2, chestH: 0.86, chestW: 0.96, chestD: 0.52, neckY: 0.88, headY: 0.07, shX: 0.68, shY: 0.7, upper: 0.48, fore: 0.48, thigh: 0.64, shin: 0.68, ankleH: 0.16, limbR: 0.1, footL: 0.64, footW: 0.34, hand: 0.95, waistR: 0.11 };
  const B = skeleton(m, d);
  m.gunSide = -1; m.robotH = 3.2; m.vehLen = 4.8; m.vehWid = 2.6; m.hoverH = 1.15; m.stepRate = 7.8; m.lean = 0.35; m.pitchK = 0.02;
  m.turretPos.set(0, 0.9, 2.0);
  const T = B.torso;
  // ---- torso con turbina central luminosa ----
  put(T, PL(sym([0, 0.3, 0.46, 0.28, 0.5, 0.06, 0.26, -0.14, 0, -0.1]), 0.5, 0.03), C.w, 0, 0.66, -0.03);
  put(T, PL(sym([0, 0.2, 0.3, 0.16, 0.18, -0.12, 0, -0.18]), 0.06, 0.015), C.v, 0, 0.66, 0.24);
  put(T, CY(0.17, 0.17, 0.06, 26), MAT.dark, 0, 0.5, 0.27, HPI, 0, 0);
  put(T, CY(0.13, 0.13, 0.07, 22), C.fan, 0, 0.5, 0.29, HPI, 0, 0);
  put(T, TOR(0.17, 0.02, 6, 28), C.neon, 0, 0.5, 0.3);
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; put(T, BX(0.03, 0.12, 0.02, 0.006), C.k, Math.cos(a) * 0.07, 0.5 + Math.sin(a) * 0.07, 0.33, 0, 0, a + HPI); }
  put(T, BX(0.6, 0.36, 0.42, 0.04), C.k, 0, 0.14, -0.02);
  side((s) => put(T, BX(0.02, 0.32, 0.02, 0.005), C.neon, s * 0.31, 0.16, 0.2));
  put(T, PL(sym([0, 0.44, 0.44, 0.4, 0.48, -0.06, 0.28, -0.38, 0, -0.42]), 0.08, 0.025), C.w, 0, 0.46, -0.28);
  // fuselaje → columna dorsal (morro hacia arriba, cabina hacia atrás)
  const fu = new THREE.Group();
  put(fu, PL([-2.2, -0.2, 1.2, -0.25, 2.3, 0.0, 1.3, 0.28, 0.2, 0.4, -1.6, 0.34, -2.25, 0.15], 0.9, 0.05, 'side'), C.w);
  put(fu, PL([-1.9, -0.27, 1.1, -0.31, 1.4, -0.21, -1.8, -0.17], 0.94, 0.02, 'side'), C.k);
  put(fu, SP(0.42, 16, 10), MAT.glass, 0, 0.3, 0.72, 0, 0, 0, 0.62, 0.45, 1.3);
  side((s) => { put(fu, BX(0.02, 0.03, 2.6, 0.006), C.neon, s * 0.46, 0.05, -0.2); put(fu, BX(0.18, 0.22, 0.5, 0.03), C.k, s * 0.5, 0.02, 0.55); });
  put(fu, BX(0.03, 0.03, 1.6, 0.006), C.neon, 0, 0.36, -0.9);
  m.part(fu, m.anchor(T, 0, 0.36, -0.44, -HPI, 0, 0, 0.32), [0, 0.95, 0], [0, 0, 0], 1, [0.35, 0.88], { arc: 0.8 });
  // alas delta con turbinas de sustentación → cuchillas de antebrazo
  side((s, L) => {
    const wg = new THREE.Group();
    put(wg, PL([0, 0.9, 1.85, -0.5, 1.92, -0.82, 0.6, -0.9, 0, -0.95], 0.08, 0.02, 'top'), C.w, 0, 0, 0, 0, 0, 0, s, 1, 1);
    put(wg, PL([0.2, 0.55, 1.5, -0.4, 1.55, -0.55, 0.2, -0.3], 0.09, 0.01, 'top'), C.v, 0, 0.005, 0, 0, 0, 0, s, 1, 1);
    put(wg, BX(1.4, 0.025, 0.04, 0.006), C.neon, s * 1.0, 0.03, -0.88);
    put(wg, CY(0.36, 0.36, 0.1, 24), C.k, s * 0.85, 0, -0.3);
    put(wg, CY(0.3, 0.3, 0.11, 24), C.fan, s * 0.85, 0, -0.3);
    put(wg, TOR(0.36, 0.02, 6, 26), C.neon, s * 0.85, 0.05, -0.3, HPI, 0, 0);
    const fan = new THREE.Group(); fan.userData.keep = true; fan.position.set(s * 0.85, 0.07, -0.3); wg.add(fan);
    for (let i = 0; i < 5; i++) put(fan, BX(0.07, 0.015, 0.28, 0.005), C.k, 0, 0, 0, 0, i / 5 * TAU, 0);
    wg.userData.spinner = fan; wg.userData.r = 0.3; wg.userData.spinAxis = 'y';
    put(wg, BX(0.16, 0.14, 0.8, 0.04), C.v, s * 1.2, -0.1, 0.15);
    m.part(wg, m.anchor(B['el' + L], s * 0.18, -0.12, 0, 0, 0, -s * HPI, 0.45), [s * 0.42, 0.92, -0.2], [0, 0, 0], 1, [0.36, 0.86], { arc: 0.7 });
  });
  // derivas de cola → aletas de hombro
  side((s, L) => {
    const fin = new THREE.Group();
    put(fin, PL([0, 0, 0.5, 0, 0.1, 0.75, -0.25, 0.78, -0.2, 0.55], 0.06, 0.015, 'side'), C.v);
    put(fin, BX(0.07, 0.03, 0.42, 0.008), C.neon, 0, 0.05, 0.22);
    m.part(fin, m.anchor(B['sh' + L], s * 0.12, 0.2, -0.06, 0, 0, -s * 0.2, 0.62), [s * 0.42, 1.2, -1.75], [0, 0, -s * 0.35], 1, [0.45, 0.92], { arc: 0.5 });
  });
  // toberas → pantorrillas
  side((s, L) => {
    const th = new THREE.Group();
    put(th, CY(0.15, 0.19, 0.5, 16), C.k, 0, 0, 0, HPI, 0, 0);
    put(th, CY(0.12, 0.12, 0.02, 16), C.neon, 0, 0, -0.26, HPI, 0, 0);
    put(th, TOR(0.17, 0.02, 6, 20), C.v, 0, 0, -0.22);
    m.part(th, m.anchor(B['knee' + L], 0, -0.36, -0.24, 0, 0, 0, 0.8), [s * 0.25, 1.0, -2.3], [0, 0, 0], 1, [0.35, 0.85]);
  });
  // vainas de microcohetes en los hombros
  side((s, L) => {
    const pod = new THREE.Group(); pod.position.set(s * 0.06, 0.28, -0.02); B['sh' + L].add(pod);
    put(pod, BX(0.26, 0.2, 0.42, 0.04), C.v);
    for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) put(pod, CY(0.04, 0.04, 0.02, 10), C.neon, (c - 0.5) * 0.11, (r - 0.5) * 0.09, 0.215, HPI, 0, 0);
    m.muzzles.push(m.anchor(pod, 0, 0, 0.26));
  });
  // ---- cabeza estilizada sin rostro ----
  const H = B.head;
  put(H, PL(sym([0, 0.36, 0.13, 0.34, 0.19, 0.18, 0.17, 0.02, 0.09, -0.06, 0, -0.07]), 0.36, 0.03), C.w, 0, 0.04, -0.02);
  put(H, PL(sym([0, 0.12, 0.15, 0.1, 0.16, -0.02, 0, -0.04]), 0.06, 0.015), C.k, 0, 0.14, 0.16);
  put(H, BX(0.26, 0.035, 0.03, 0.006), C.eye, 0, 0.2, 0.2);
  side((s) => put(H, PL([0, 0, -0.08, 0.02, -0.28, 0.16, -0.24, 0.2, -0.02, 0.1], 0.025, 0.008, 'side'), C.v, s * 0.19, 0.24, -0.01, 0, 0, s * 0.25));
  put(H, BX(0.03, 0.1, 0.2, 0.008), C.neon, 0, 0.38, -0.02);
  // ---- brazos y piernas ----
  side((s, L) => {
    const S = B['sh' + L], E = B['el' + L];
    put(S, PL([-0.22, -0.16, 0.24, -0.16, 0.28, 0.1, 0.12, 0.24, -0.2, 0.22, -0.26, 0.04], 0.42, 0.03, 'side'), C.w, s * 0.1, 0.06, 0);
    put(S, BX(0.22, 0.36, 0.24, 0.04), C.k, 0, -0.26, 0);
    put(E, PL([-0.13, 0.06, 0.13, 0.06, 0.15, -0.4, -0.11, -0.46], 0.28, 0.03), C.w, 0, -0.04, 0.01, 0, 0, 0, s, 1, 1);
    put(E, BX(0.02, 0.32, 0.02, 0.005), C.neon, s * 0.15, -0.22, 0.1);
  });
  side((s, L) => {
    const Hp = B['hip' + L], K = B['knee' + L], An = B['ankle' + L];
    put(Hp, PL(sym([0, 0.26, 0.16, 0.24, 0.15, -0.22, 0, -0.28]), 0.32, 0.03), C.w, 0, -0.32, 0.03);
    put(K, PL(sym([0, 0.13, 0.11, 0.05, 0.07, -0.13, 0, -0.18]), 0.12, 0.03), C.v, 0, 0.02, 0.16);
    put(K, PL(sym([0, 0.32, 0.2, 0.28, 0.18, -0.28, 0, -0.34]), 0.34, 0.03), C.w, 0, -0.36, 0.02);
    put(K, BX(0.02, 0.46, 0.02, 0.005), C.neon, s * 0.11, -0.36, 0.2);
    put(An, PL([-0.12, 0, -0.1, 0.12, 0.14, 0.14, 0.42, 0.04, 0.36, 0, 0, 0], 0.32, 0.02, 'side'), C.k, 0, -0.14, 0);
    put(An, BX(0.3, 0.04, 0.22, 0.01), C.v, 0, -0.04, 0.2);
  });
  foldStd(m, { pelvis: [0, 0.75, -0.3], compact: 0.55 });
  m.thrusters = [new V3(0.25, 1.0, -2.6), new V3(-0.25, 1.0, -2.6)];
  m.finalize();
  return m;
}

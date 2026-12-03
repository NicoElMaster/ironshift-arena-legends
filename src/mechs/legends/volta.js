// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — VOLTA — Era Retro — buggy de arena
//  src/mechs/legends/volta.js
// =====================================================================
import * as THREE from 'three';
import { BX, CY, PL, TOR, lampRound, put, side, sym, tube, vgroup, wheel } from '../../engine/geometry.js';
import { MAT, glow, paint } from '../../engine/materials.js';
import { HPI, PI, TAU, V3 } from '../../engine/math.js';
import { Mech, foldStd, skeleton } from '../mech.js';

// ---------------------------------------------------------------------
//  VOLTA — Era Retro — buggy de arena (turquesa / crema / amarillo)
// ---------------------------------------------------------------------
export function buildVolta() {
  const m = new Mech('volta');
  const C = {
    t: paint(0x12bdb2, { metal: 0.5, rough: 0.26 }), w: paint(0xd8d6ce, { metal: 0.12, rough: 0.34 }), y: paint(0xffc72a, { metal: 0.35, rough: 0.3 }),
    eye: glow(0xa6ff3d, 5), lamp: glow(0xfffbe6, 5), core: glow(0xa6ff3d, 3),
  };
  const d = { hipH: 1.2, pelvisW: 0.46, hipX: 0.24, waistY: 0.16, torsoY: 0.18, chestH: 0.78, chestW: 0.86, chestD: 0.52, neckY: 0.8, headY: 0.06, shX: 0.6, shY: 0.64, upper: 0.42, fore: 0.42, thigh: 0.52, shin: 0.53, ankleH: 0.15, limbR: 0.1, footL: 0.66, footW: 0.36, hand: 0.95, waistR: 0.13 };
  const B = skeleton(m, d);
  m.gunSide = -1; m.robotH = 2.75; m.vehLen = 3.8; m.vehWid = 2.0; m.stepRate = 8.6; m.lean = 0.12;
  const T = B.torso;
  put(T, BX(0.9, 0.36, 0.5, 0.08), C.w, 0, 0.62, -0.02);
  put(T, BX(0.7, 0.34, 0.44, 0.05), MAT.gun, 0, 0.16, -0.02);
  put(T, CY(0.12, 0.12, 0.05, 18), MAT.chrome, 0, 0.18, 0.2, HPI, 0, 0);
  put(T, CY(0.08, 0.08, 0.06, 16), C.core, 0, 0.18, 0.22, HPI, 0, 0);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; put(T, BX(0.05, 0.05, 0.04, 0.01), MAT.chrome, Math.cos(a) * 0.14, 0.18 + Math.sin(a) * 0.14, 0.2, 0, 0, a); }
  put(T, PL(sym([0, 0.42, 0.42, 0.4, 0.46, -0.1, 0.3, -0.36, 0, -0.38]), 0.08, 0.03), C.t, 0, 0.42, -0.28);
  side((s) => put(T, BX(0.07, 0.4, 0.4, 0.02), C.y, s * 0.44, 0.3, 0));
  // morro → pecho
  const nose = new THREE.Group();
  put(nose, PL(sym([0, 0.55, 0.5, 0.55, 0.62, 0.3, 0.62, -0.45, 0, -0.45]), 0.1, 0.035, 'top'), C.t);
  put(nose, PL(sym([0, 0.55, 0.09, 0.55, 0.09, -0.45, 0, -0.45]), 0.02, 0.008, 'top'), C.y, 0, 0.06, 0);
  put(nose, BX(1.1, 0.08, 0.12, 0.03), MAT.chrome, 0, -0.04, 0.6);
  m.part(nose, m.anchor(T, 0, 0.4, 0.3, HPI - 0.12, 0, 0, 0.72), [0, 0.98, 1.2], [0.22, 0, 0], 1, [0.38, 0.88], { arc: 0.5 });
  // barra de faros
  const lb = new THREE.Group();
  put(lb, BX(0.9, 0.06, 0.06, 0.02), MAT.chrome);
  side((s) => { const l = lampRound(0.1, C.lamp); l.position.set(s * 0.26, 0, 0.05); lb.add(l); });
  m.part(lb, m.anchor(T, 0, 0.78, 0.24, 0, 0, 0, 0.7), [0, 1.74, 0.62], [0, 0, 0], 1, [0.5, 0.95], { arc: 0.6 });
  // motor → mochila
  const en = new THREE.Group();
  put(en, BX(0.62, 0.42, 0.5, 0.05), MAT.gun);
  put(en, BX(0.5, 0.12, 0.42, 0.03), MAT.chromeDark, 0, 0.26, 0);
  put(en, CY(0.13, 0.13, 0.12, 16), MAT.chrome, 0, 0.38, 0.05);
  for (let i = 0; i < 4; i++) { const x = -0.21 + i * 0.14; tube(en, [x, 0.1, -0.26], [x, 0.55, -0.38], 0.03, MAT.chrome, 8); }
  side((s) => put(en, BX(0.04, 0.3, 0.4, 0.01), MAT.vent, s * 0.33, -0.02, 0));
  m.part(en, m.anchor(T, 0, 0.42, -0.42, 0, 0, 0, 0.78), [0, 1.02, -1.18], [0, 0, 0], 1, [0.35, 0.9], { arc: 0.5 });
  // ---- cabeza: casco redondo con gafas de piloto ----
  const H = B.head;
  put(H, BX(0.34, 0.31, 0.34, 0.1), C.w, 0, 0.17, 0);
  put(H, PL([-0.2, 0, 0.18, 0, 0.14, 0.07, -0.12, 0.09], 0.05, 0.015, 'side'), C.t, 0, 0.31, 0);
  put(H, BX(0.36, 0.06, 0.36, 0.015), MAT.dark, 0, 0.19, 0);
  side((s) => { put(H, CY(0.062, 0.068, 0.05, 16), MAT.chrome, s * 0.075, 0.19, 0.17, HPI, 0, 0); put(H, CY(0.048, 0.048, 0.02, 16), C.eye, s * 0.075, 0.19, 0.2, HPI, 0, 0); });
  put(H, BX(0.16, 0.07, 0.05, 0.015), MAT.gun, 0, 0.07, 0.165);
  for (let i = 0; i < 3; i++) put(H, BX(0.12, 0.012, 0.02, 0.004), MAT.dark, 0, 0.05 + i * 0.02, 0.192);
  // ---- brazos con ruedas delanteras ----
  side((s, L) => {
    const S = B['sh' + L], E = B['el' + L];
    put(S, BX(0.4, 0.3, 0.44, 0.11), C.t, s * 0.08, 0.08, 0);
    put(S, BX(0.42, 0.05, 0.46, 0.015), C.y, s * 0.08, 0.17, 0);
    put(S, BX(0.24, 0.34, 0.26, 0.05), C.w, 0, -0.22, 0);
    put(E, BX(0.3, 0.36, 0.32, 0.06), C.t, 0, -0.2, 0.01);
    put(E, BX(0.2, 0.08, 0.2, 0.03), C.w, 0, 0.05, -0.02);
    m.part(wheel(0.42, 0.32, { side: s }), m.anchor(E, s * 0.2, -0.2, 0, 0, 0, 0, 0.7), [s * 0.92, 0.42, 1.2], [0, 0, 0], 1, [0.3, 0.8], { arc: 0.7, spinAxis: [0, 0, 1], spin: s * PI });
  });
  const gun = new THREE.Group(); B.handR.add(gun); gun.position.set(0, -0.1, 0.1);
  put(gun, BX(0.12, 0.3, 0.16, 0.03), C.w, 0, -0.08, 0);
  put(gun, BX(0.13, 0.12, 0.12, 0.03), C.t, 0, 0.02, 0.06);
  put(gun, CY(0.035, 0.035, 0.28, 10), MAT.chrome, 0, -0.36, 0.02);
  put(gun, TOR(0.05, 0.015, 6, 14), C.core, 0, -0.3, 0.02, HPI, 0, 0);
  put(gun, TOR(0.05, 0.015, 6, 14), C.core, 0, -0.4, 0.02, HPI, 0, 0);
  m.muzzles.push(m.anchor(gun, 0, -0.52, 0.02));
  // ---- piernas con ruedas traseras ----
  side((s, L) => {
    const Hp = B['hip' + L], K = B['knee' + L], An = B['ankle' + L];
    put(Hp, BX(0.32, 0.4, 0.34, 0.07), C.t, 0, -0.27, 0.02);
    put(K, PL(sym([0, 0.13, 0.13, 0.08, 0.13, -0.08, 0, -0.16]), 0.1, 0.03), C.y, 0, 0, 0.16);
    put(K, BX(0.36, 0.5, 0.4, 0.07), C.w, 0, -0.28, -0.01);
    put(K, BX(0.38, 0.1, 0.42, 0.02), C.t, 0, -0.14, -0.01);
    m.part(wheel(0.55, 0.48, { side: s }), m.anchor(K, s * 0.26, -0.3, -0.02, 0, 0, 0, 0.62), [s * 0.92, 0.55, -1.1], [0, 0, 0], 1, [0.25, 0.75], { arc: 0.5 });
    put(An, BX(0.38, 0.18, 0.66, 0.07), C.w, 0, -0.08, 0.12);
    put(An, BX(0.4, 0.08, 0.3, 0.03), C.t, 0, -0.1, 0.32);
  });
  // ---- vehículo: piso, asientos, jaula antivuelco, pontones y alerón ----
  {
    const v = vgroup(0, 0.66, 0);
    v.P(BX(1.5, 0.12, 3.2, 0.04), MAT.dark, 0, 0.62, 0);
    v.P(BX(1.2, 0.08, 0.6, 0.03), MAT.chromeDark, 0, 0.56, 1.5);
    side((s) => {
      v.P(BX(0.46, 0.12, 0.5, 0.04), MAT.dark, s * 0.32, 0.76, 0.0);
      v.P(BX(0.46, 0.6, 0.12, 0.05), C.t, s * 0.32, 1.06, -0.24, -0.15, 0, 0);
      v.P(BX(0.07, 0.07, 3.0, 0.02), MAT.gun, s * 0.6, 0.7, 0);
    });
    v.P(TOR(0.15, 0.025, 6, 18), MAT.dark, 0, 1.12, 0.5, -0.5, 0, 0);
    m.part(v.g, m.anchor(B.pelvis, 0, 0, 0, 0, 0, 0, 0.04), [0, 0.66, 0], [0, 0, 0], 1, [0.3, 0.85]);
  }
  {
    const v = vgroup(0, 1.4, 0.1);
    side((s) => {
      v.T([s * 0.68, 0.7, 0.85], [s * 0.62, 1.72, 0.55], 0.045, C.w);
      v.T([s * 0.62, 1.72, 0.55], [s * 0.62, 1.78, -0.45], 0.045, C.w);
      v.T([s * 0.62, 1.78, -0.45], [s * 0.7, 0.72, -0.75], 0.045, C.w);
      v.T([s * 0.62, 1.72, 0.55], [s * 0.6, 0.86, 1.5], 0.04, C.w);
    });
    v.T([-0.62, 1.72, 0.55], [0.62, 1.72, 0.55], 0.045, C.w);
    v.T([-0.62, 1.78, -0.45], [0.62, 1.78, -0.45], 0.045, C.w);
    v.T([-0.62, 1.78, -0.45], [0.62, 1.72, 0.55], 0.035, C.w);
    m.part(v.g, m.anchor(T, 0, 0.4, -0.3, 0, 0, 0, 0.04), [0, 1.4, 0.1], [0, 0, 0], 1, [0.45, 0.95], { arc: 0.6 });
  }
  {
    const v = vgroup(0, 0.88, 0.2);
    side((s) => { v.P(PL([-0.7, 0, 0.6, 0, 0.75, 0.18, 0.5, 0.3, -0.6, 0.28], 0.2, 0.03, 'side'), C.t, s * 0.78, 0.74, 0.2); v.P(BX(0.03, 0.06, 1.2, 0.01), C.y, s * 0.89, 0.92, 0.2); });
    m.part(v.g, m.anchor(T, 0, 0.2, 0, 0, 0, 0, 0.04), [0, 0.88, 0.2], [0, 0, 0], 1, [0.5, 0.95]);
  }
  {
    const v = vgroup(0, 1.55, -1.45);
    v.P(PL(sym([0, 0.2, 0.62, 0.2, 0.66, -0.2, 0, -0.2]), 0.05, 0.015, 'top'), C.t, 0, 1.62, -1.5);
    side((s) => v.P(BX(0.05, 0.3, 0.2, 0.015), MAT.gun, s * 0.45, 1.45, -1.45));
    side((s) => v.P(BX(0.18, 0.08, 0.04, 0.01), MAT.tail, s * 0.5, 0.86, -1.72));
    m.part(v.g, m.anchor(T, 0, 0.7, -0.3, 0, 0, 0, 0.04), [0, 1.55, -1.45], [0, 0, 0], 1, [0.55, 1.0]);
  }
  foldStd(m, { pelvis: [0, 0.84, -0.1], compact: 0.72 });
  m.thrusters = [new V3(0.25, 1.0, -1.55), new V3(-0.25, 1.0, -1.55)];
  m.finalize();
  return m;
}

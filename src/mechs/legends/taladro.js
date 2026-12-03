// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — TALADRO — Era Titan — perforadora oruga
//  src/mechs/legends/taladro.js
// =====================================================================
import * as THREE from 'three';
import { BX, CY, PL, TOR, piston, put, side, sym, vgroup } from '../../engine/geometry.js';
import { MAT, glow, paint } from '../../engine/materials.js';
import { HPI, TAU, V3 } from '../../engine/math.js';
import { TEX } from '../../engine/textures.js';
import { Mech, foldStd, skeleton } from '../mech.js';

// ---------------------------------------------------------------------
//  TALADRO — Era Titán — perforadora oruga (carmesí / grafito / acero)
// ---------------------------------------------------------------------
export function buildTaladro() {
  const m = new Mech('taladro');
  const C = {
    r: paint(0x9e1f2c, { metal: 0.55, rough: 0.3 }), k: paint(0x2b2e33, { metal: 0.6, rough: 0.42, bumpMap: TEX.panelFine }), s: paint(0x8d949c, { metal: 0.92, rough: 0.24 }),
    g: glow(0x7af0ff, 4.2), eye: glow(0xb0f6ff, 5.5), hot: glow(0xff6a2a, 3.4),
  };
  const d = { hipH: 1.62, pelvisW: 0.64, hipX: 0.34, waistY: 0.22, torsoY: 0.22, chestH: 1.02, chestW: 1.18, chestD: 0.7, neckY: 1.0, headY: 0.07, shX: 0.9, shY: 0.8, upper: 0.54, fore: 0.56, thigh: 0.68, shin: 0.74, ankleH: 0.2, limbR: 0.14, footL: 0.82, footW: 0.48, hand: 1.15, waistR: 0.16 };
  const B = skeleton(m, d);
  m.gunSide = 1; m.robotH = 3.62; m.vehLen = 5.8; m.vehWid = 2.8; m.stepRate = 6.2; m.lean = 0.04; m.pitchK = 0.01;
  m.turretPos.set(0, 1.99, 1.5);
  B.handR.scale.setScalar(0.01);
  const T = B.torso;
  // ---- torso en capas con núcleo luminoso ----
  put(T, PL(sym([0, 0.3, 0.56, 0.28, 0.62, 0.02, 0.4, -0.16, 0, -0.12]), 0.6, 0.04), C.r, 0, 0.74, -0.04);
  put(T, PL(sym([0, 0.2, 0.46, 0.18, 0.5, -0.02, 0.32, -0.12, 0, -0.1]), 0.68, 0.03), C.k, 0, 0.7, -0.05);
  put(T, CY(0.15, 0.15, 0.06, 20), MAT.dark, 0, 0.62, 0.32, HPI, 0, 0);
  put(T, CY(0.1, 0.1, 0.07, 18), C.g, 0, 0.62, 0.34, HPI, 0, 0);
  put(T, TOR(0.15, 0.022, 6, 22), C.s, 0, 0.62, 0.35);
  put(T, BX(0.86, 0.42, 0.56, 0.05), MAT.gun, 0, 0.16, -0.02);
  for (let i = 0; i < 3; i++) put(T, BX(0.7 - i * 0.1, 0.07, 0.05, 0.015), C.r, 0, 0.04 + i * 0.12, 0.27);
  side((s) => piston(T, [s * 0.3, 0.0, 0.26], [s * 0.44, 0.44, 0.3], 0.03));
  put(T, PL(sym([0, 0.52, 0.52, 0.5, 0.58, -0.05, 0.4, -0.42, 0, -0.46]), 0.1, 0.03), C.k, 0, 0.5, -0.36);
  // motor con escapes → cubierta trasera
  const en = new THREE.Group();
  put(en, BX(1.0, 0.6, 0.7, 0.05), C.k);
  put(en, BX(0.86, 0.06, 0.6, 0.02), MAT.vent, 0, 0.31, 0);
  side((s) => { put(en, CY(0.09, 0.1, 0.7, 12), MAT.chromeDark, s * 0.36, 0.55, -0.12); put(en, CY(0.07, 0.07, 0.03, 12), C.hot, s * 0.36, 0.9, -0.12); });
  put(en, BX(1.02, 0.06, 0.72, 0.015), C.r, 0, -0.28, 0);
  m.part(en, m.anchor(T, 0, 0.55, -0.62, 0, 0, 0, 0.62), [0, 1.84, -1.6], [0, 0, 0], 1, [0.4, 0.9], { arc: 0.7 });
  // barrena: antebrazo derecho ⇄ proa del vehículo (gira sobre su eje)
  const dr = new THREE.Group();
  const spin = new THREE.Group(); spin.userData.keep = true; dr.add(spin);
  dr.userData.spinner = spin; dr.userData.r = 0.5; dr.userData.spinAxis = 'z';
  put(spin, CY(0, 0.5, 1.5, 18), C.s, 0, 0, 0.95, HPI, 0, 0);
  for (let k = 0; k < 3; k++) for (let i = 0; i < 6; i++) {
    const t = i / 6, a = k / 3 * TAU + t * 2.6, r = 0.5 * (1 - t) + 0.02, z = 0.28 + t * 1.3;
    put(spin, BX(0.08, 0.07, 0.3, 0.015), C.k, Math.cos(a) * r, Math.sin(a) * r, z, 0, 0, a);
  }
  put(dr, CY(0.56, 0.56, 0.24, 20), C.r, 0, 0, 0.08, HPI, 0, 0);
  put(dr, TOR(0.5, 0.03, 6, 26), C.g, 0, 0, 0.22);
  put(dr, CY(0.32, 0.42, 0.3, 14), MAT.gun, 0, 0, -0.14, HPI, 0, 0);
  m.part(dr, m.anchor(B.elR, 0, -0.2, 0.02, HPI, 0, 0, 0.6), [0, 1.0, 1.95], [0, 0, 0], 1, [0.36, 0.86], { arc: 0.6 });
  // riel perforante: mano izquierda ⇄ torreta superior
  const rc = new THREE.Group();
  put(rc, BX(0.22, 0.56, 0.28, 0.04), C.k, 0, -0.18, 0);
  side((s) => put(rc, BX(0.04, 1.0, 0.1, 0.012), C.s, s * 0.07, -0.72, 0.04));
  for (let i = 0; i < 4; i++) put(rc, TOR(0.1, 0.022, 6, 16), C.g, 0, -0.42 - i * 0.16, 0.04, HPI, 0, 0);
  put(rc, BX(0.2, 0.1, 0.16, 0.03), C.r, 0, -1.2, 0.04);
  put(rc, BX(0.3, 0.12, 0.34, 0.03), C.r, 0, 0.1, 0.0);
  m.muzzles.push(m.anchor(rc, 0, -1.28, 0.04));
  m.part(rc, m.anchor(B.handL, 0, -0.1, 0.1, 0, 0, 0, 1), [0, 1.95, 0.2], [-HPI, 0, 0], 1, [0.42, 0.9], { arc: 0.6 });
  // ---- cabeza blindada con dos ranuras ópticas ----
  const H = B.head;
  put(H, PL(sym([0, 0.42, 0.16, 0.4, 0.22, 0.22, 0.2, 0.02, 0.12, -0.06, 0, -0.07]), 0.4, 0.03), C.k, 0, 0.04, -0.02);
  put(H, PL(sym([0, 0.1, 0.2, 0.07, 0.2, -0.04, 0, -0.06]), 0.44, 0.02), C.r, 0, 0.36, -0.02);
  side((s) => put(H, BX(0.035, 0.12, 0.03, 0.008), C.eye, s * 0.07, 0.21, 0.2));
  put(H, BX(0.2, 0.08, 0.05, 0.015), C.s, 0, 0.08, 0.18);
  put(H, CY(0.035, 0.04, 0.04, 12), C.g, 0, 0.32, 0.2, HPI, 0, 0);
  side((s) => put(H, BX(0.06, 0.2, 0.24, 0.02), C.r, s * 0.22, 0.2, -0.02));
  // ---- hombros y brazos ----
  side((s, L) => {
    const S = B['sh' + L], E = B['el' + L];
    put(S, PL([-0.3, -0.2, 0.32, -0.2, 0.38, 0.12, 0.2, 0.32, -0.26, 0.3, -0.36, 0.06], 0.6, 0.04, 'side'), C.r, s * 0.14, 0.12, 0);
    put(S, PL([-0.26, -0.28, 0.28, -0.28, 0.3, 0.02, -0.28, 0.0], 0.66, 0.03, 'side'), C.k, s * 0.12, 0.0, 0);
    put(S, BX(0.3, 0.42, 0.32, 0.05), C.k, 0, -0.3, 0);
    put(E, BX(0.38, 0.5, 0.4, 0.06), C.r, 0, -0.26, 0.01);
    put(E, BX(0.4, 0.08, 0.42, 0.02), C.s, 0, -0.46, 0.01);
  });
  // ---- piernas con orugas ----
  const track = () => {
    const g = new THREE.Group();
    put(g, BX(0.6, 0.82, 4.3, 0.24), MAT.rubber);
    for (let i = 0; i < 5; i++) { const z = -1.6 + i * 0.8; put(g, CY(0.27, 0.27, 0.64, 16), MAT.joint, 0, -0.08, z, 0, 0, HPI); put(g, CY(0.12, 0.12, 0.66, 10), C.s, 0, -0.08, z, 0, 0, HPI); }
    put(g, BX(0.64, 0.08, 4.0, 0.02), C.k, 0, 0.4, 0);
    return g;
  };
  side((s, L) => {
    const Hp = B['hip' + L], K = B['knee' + L], An = B['ankle' + L];
    put(Hp, BX(0.44, 0.54, 0.46, 0.06), C.r, 0, -0.34, 0.03);
    put(Hp, BX(0.46, 0.4, 0.4, 0.04), C.k, s * 0.04, -0.36, -0.03);
    put(K, PL(sym([0, 0.18, 0.18, 0.1, 0.16, -0.12, 0, -0.22]), 0.14, 0.03), C.s, 0, 0, 0.22);
    put(K, BX(0.54, 0.76, 0.58, 0.06), C.r, 0, -0.4, -0.02);
    put(K, BX(0.56, 0.12, 0.6, 0.02), C.k, 0, -0.2, -0.02);
    m.part(track(), m.anchor(K, s * 0.37, -0.4, -0.04, HPI, 0, 0, 0.22), [s * 1.05, 0.42, -0.2], [0, 0, 0], 1, [0.28, 0.8], { arc: 0.4 });
    put(An, BX(0.5, 0.22, 0.84, 0.06), C.k, 0, -0.1, 0.12);
    put(An, BX(0.52, 0.08, 0.34, 0.02), C.r, 0, -0.04, 0.4);
  });
  // ---- casco del vehículo ----
  {
    const v = vgroup(0, 1.0, -0.2);
    v.P(PL([-2.3, 0.62, 1.6, 0.62, 1.95, 0.95, 1.75, 1.45, -2.0, 1.55, -2.35, 1.1], 1.5, 0.05, 'side'), C.r, 0, 0, 0);
    v.P(BX(1.3, 0.05, 2.4, 0.015), MAT.vent, 0, 1.52, -0.7);
    side((s) => {
      v.P(PL([-2.4, 0.78, 1.95, 0.78, 2.15, 0.6, 2.0, 0.92, -2.3, 0.98], 0.08, 0.02, 'side'), C.r, s * 1.37, 0, 0);
      v.P(BX(0.05, 0.04, 4.0, 0.01), C.g, s * 1.42, 0.86, -0.2);
      v.P(BX(0.2, 0.1, 0.04, 0.01), MAT.tail, s * 0.55, 1.2, -2.36);
      v.P(BX(0.22, 0.12, 0.04, 0.01), C.g, s * 0.52, 1.2, 1.9, -0.3, 0, 0);
    });
    v.P(BX(1.4, 0.3, 0.4, 0.05), C.k, 0, 0.75, 1.65);
    v.P(CY(0.34, 0.4, 0.3, 18), C.k, 0, 1.7, -0.45);
    v.P(BX(0.4, 0.06, 0.04, 0.01), C.eye, 0, 1.74, -0.1);
    m.part(v.g, m.anchor(T, 0, 0.3, 0, 0, 0, 0, 0.04), [0, 1.0, -0.2], [0, 0, 0], 1, [0.35, 0.88]);
  }
  foldStd(m, { pelvis: [0, 1.05, -0.3], compact: 0.72 });
  m.thrusters = [new V3(0.75, 0.35, -2.45), new V3(-0.75, 0.35, -2.45)];
  m.finalize();
  return m;
}

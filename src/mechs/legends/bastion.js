// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — BASTION — Era Titan — blindado de asalto 8x8
//  src/mechs/legends/bastion.js
// =====================================================================
import * as THREE from 'three';
import { BX, CY, PL, TOR, lampRect, piston, put, side, sym, tube, vgroup, wheel } from '../../engine/geometry.js';
import { MAT, glow, paint } from '../../engine/materials.js';
import { HPI, TAU, V3 } from '../../engine/math.js';
import { TEX } from '../../engine/textures.js';
import { Mech, foldStd, skeleton } from '../mech.js';

// ---------------------------------------------------------------------
//  BASTIÓN — Era Titán — blindado de asalto 8x8 (grafito / cobre / llamas)
// ---------------------------------------------------------------------
export function buildBastion() {
  const m = new Mech('bastion');
  const C = {
    f: paint(0xffffff, { map: TEX.flames, metal: 0.62, rough: 0.3 }), ft: paint(0xffffff, { map: TEX.flamesTop, metal: 0.62, rough: 0.3 }),
    g: paint(0x2b3036, { metal: 0.72, rough: 0.34 }), cu: paint(0xb5602a, { metal: 0.92, rough: 0.28, cc: 0.6 }),
    eye: glow(0x3dffa0, 5.5), core: glow(0x3dffa0, 3.5), lamp: glow(0xf2fff8, 4.5),
  };
  const d = { hipH: 1.62, pelvisW: 0.72, hipX: 0.37, waistY: 0.22, torsoY: 0.24, chestH: 1.05, chestW: 1.25, chestD: 0.75, neckY: 1.0, headY: 0.05, shX: 0.92, shY: 0.84, upper: 0.56, fore: 0.56, thigh: 0.72, shin: 0.72, ankleH: 0.18, limbR: 0.15, footL: 0.86, footW: 0.5, hand: 1.2, waistR: 0.19 };
  const B = skeleton(m, d);
  m.gunSide = -1; m.robotH = 3.75; m.vehLen = 5.8; m.vehWid = 2.8; m.stepRate = 6.2; m.lean = 0.06;
  const T = B.torso;
  // pecho multicapa
  put(T, PL(sym([0, 0.55, 0.66, 0.5, 0.72, 0.05, 0.5, -0.5, 0, -0.56]), 0.12, 0.03), C.cu, 0, 0.6, 0.3);
  side((s) => put(T, PL([0, 0, 0.36, 0.12, 0.42, 0.42, 0.1, 0.5, -0.02, 0.3], 0.5, 0.03), C.g, s * 0.32, 0.74, -0.05, 0, 0, 0, s, 1, 1));
  put(T, PL(sym([0, 0.2, 0.34, 0.24, 0.4, 0, 0, -0.04]), 0.5, 0.03), C.g, 0, 1.0, -0.12);
  put(T, CY(0.13, 0.13, 0.12, 18), C.core, 0, 0.04, 0.3, HPI, 0, 0);
  put(T, TOR(0.17, 0.035, 8, 20), MAT.chromeDark, 0, 0.04, 0.34);
  side((s) => { piston(T, [s * 0.3, -0.06, 0.24], [s * 0.42, 0.42, 0.28], 0.035); tube(T, [s * 0.14, -0.08, 0.3], [s * 0.22, 0.36, 0.34], 0.026, MAT.dark, 6); });
  put(T, PL(sym([0, 0.55, 0.62, 0.5, 0.68, -0.1, 0.45, -0.48, 0, -0.52]), 0.1, 0.03), C.g, 0, 0.55, -0.4);
  // glacis frontal con llamas → pecho
  const gl = new THREE.Group();
  put(gl, PL(sym([0, 0.48, 0.58, 0.44, 0.66, 0.1, 0.5, -0.42, 0, -0.5]), 0.12, 0.035), C.f);
  put(gl, PL(sym([0, 0.3, 0.3, 0.26, 0.34, -0.02, 0, -0.12]), 0.05, 0.015), C.g, 0, 0.1, 0.075);
  put(gl, PL(sym([0, 0.08, 0.12, 0, 0, -0.08]), 0.04, 0.01), C.cu, 0, 0.12, 0.11);
  side((s) => { const l = lampRect(0.2, 0.07, C.lamp); l.position.set(s * 0.4, -0.3, 0.07); gl.add(l); });
  put(gl, BX(0.5, 0.04, 0.03, 0.008), C.eye, 0, 0.38, 0.07);
  m.part(gl, m.anchor(T, 0, 0.6, 0.42, 0, 0, 0, 0.85), [0, 1.36, 2.4], [-0.95, 0, 0], 1, [0.38, 0.88], { arc: 0.6 });
  // torreta → mochila
  const tu = new THREE.Group();
  put(tu, PL([-0.75, 0, 0.55, 0, 0.75, 0.22, 0.5, 0.48, -0.65, 0.48, -0.8, 0.25], 1.5, 0.04, 'side'), C.g, 0, -0.24, 0);
  put(tu, CY(0.22, 0.22, 0.06, 16), C.cu, -0.25, 0.27, -0.15);
  side((s) => { for (let i = 0; i < 3; i++) put(tu, CY(0.045, 0.045, 0.2, 8), MAT.dark, s * 0.68, 0.05, 0.3 - i * 0.12, 0.7, 0, s * 0.4); });
  put(tu, BX(0.12, 0.18, 0.12, 0.02), MAT.gun, 0.35, 0.33, 0.25);
  put(tu, BX(0.1, 0.04, 0.02, 0.005), C.eye, 0.35, 0.36, 0.32);
  put(tu, BX(1.52, 0.06, 0.5, 0.015), C.cu, 0, 0.0, -0.45);
  m.part(tu, m.anchor(T, 0, 0.62, -0.62, 0, 0, 0, 0.78), [0, 1.98, -0.25], [0, 0, 0], 1, [0.42, 0.92], { arc: 0.8 });
  // cañón de ráfaga de tres tubos → torreta
  const can = new THREE.Group();
  put(can, BX(0.36, 0.32, 0.7, 0.05), C.g);
  put(can, BX(0.38, 0.06, 0.72, 0.015), C.cu, 0, 0.17, 0);
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + HPI; put(can, CY(0.05, 0.05, 1.0, 10), MAT.chromeDark, Math.cos(a) * 0.09, Math.sin(a) * 0.09, 0.75, HPI, 0, 0); }
  put(can, CY(0.17, 0.17, 0.12, 16), C.g, 0, 0, 0.5, HPI, 0, 0);
  put(can, CY(0.17, 0.17, 0.08, 16), C.g, 0, 0, 1.12, HPI, 0, 0);
  put(can, CY(0.1, 0.1, 0.04, 12), C.core, 0, 0, 0.36, HPI, 0, 0);
  m.muzzles.push(m.anchor(can, 0, 0, 1.3));
  m.part(can, m.anchor(B.elR, 0, -0.32, 0.26, HPI, 0, 0, 0.85), [0, 2.06, 1.05], [0, 0, 0], 1, [0.4, 0.9], { arc: 0.7 });
  // ---- cabeza hundida con doble riel ----
  const H = B.head;
  put(H, PL(sym([0, 0.36, 0.17, 0.32, 0.22, 0.12, 0.18, -0.02, 0, -0.06]), 0.4, 0.03), C.g, 0, 0.06, -0.02);
  side((s) => put(H, BX(0.025, 0.1, 0.36, 0.008), C.cu, s * 0.05, 0.43, -0.02));
  side((s) => put(H, BX(0.11, 0.035, 0.03, 0.006), C.eye, s * 0.075, 0.25, 0.2, 0, 0, -s * 0.22));
  put(H, BX(0.22, 0.16, 0.05, 0.015), MAT.dark, 0, 0.11, 0.19);
  for (let i = 0; i < 3; i++) put(H, BX(0.2, 0.018, 0.02, 0.004), MAT.chromeDark, 0, 0.06 + i * 0.045, 0.218);
  side((s) => put(H, PL([0, 0, 0.1, 0.04, 0.12, 0.2, 0.02, 0.24], 0.26, 0.015), C.cu, s * 0.16, 0.04, 0.02, 0, 0, 0, s, 1, 1));
  // ---- hombros masivos con ruedas ----
  side((s, L) => {
    const S = B['sh' + L], E = B['el' + L];
    put(S, PL([0, -0.2, 0.42, -0.14, 0.5, 0.18, 0.3, 0.42, -0.12, 0.36, -0.18, 0.1], 0.74, 0.04), C.f, s * 0.12, 0.2, 0, 0, 0, 0, s, 1, 1);
    put(S, PL([0.05, 0.3, 0.32, 0.36, 0.38, 0.5, 0.0, 0.46], 0.6, 0.02), C.cu, s * 0.12, 0.2, 0, 0, 0, 0, s, 1, 1);
    put(S, BX(0.36, 0.44, 0.38, 0.05), C.g, 0, -0.3, 0);
    put(S, BX(0.38, 0.06, 0.4, 0.015), C.cu, 0, -0.14, 0);
    put(E, PL([-0.2, 0.1, 0.2, 0.1, 0.24, -0.5, -0.18, -0.56], 0.44, 0.04), C.g, 0, -0.06, 0.02, 0, 0, 0, s, 1, 1);
    put(E, BX(0.3, 0.1, 0.3, 0.03), C.cu, 0, 0.06, -0.02);
    for (let k = 0; k < 2; k++) {
      m.part(wheel(0.52, 0.42, { side: s, spokes: 6, rimMat: C.g }), m.anchor(S, s * 0.56, -0.04, k ? -0.27 : 0.27, 0, 0, 0, 0.6), [s * 1.26, 0.52, k ? 0.85 : 2.0], [0, 0, 0], 1, [0.3, 0.8], { arc: 0.9 });
    }
  });
  put(B.elL, PL([0, 0.2, 0.08, 0.26, 0.1, -0.4, 0, -0.5], 0.36, 0.03), C.cu, 0.24, -0.3, 0);
  // ---- piernas ----
  side((s, L) => {
    const Hp = B['hip' + L], K = B['knee' + L], An = B['ankle' + L];
    put(Hp, PL(sym([0, 0.25, 0.22, 0.22, 0.24, -0.25, 0, -0.32]), 0.46, 0.04), C.f, 0, -0.35, 0.04);
    put(Hp, BX(0.08, 0.5, 0.36, 0.02), C.cu, s * 0.25, -0.34, 0);
    put(K, PL(sym([0, 0.2, 0.17, 0.12, 0.15, -0.14, 0, -0.24]), 0.16, 0.03), C.cu, 0, 0.02, 0.24);
    put(K, PL(sym([0, 0.36, 0.28, 0.3, 0.3, -0.36, 0, -0.4]), 0.56, 0.04), C.g, 0, -0.38, -0.02);
    put(K, BX(0.5, 0.08, 0.6, 0.015), C.cu, 0, -0.62, -0.02);
    m.part(wheel(0.52, 0.42, { side: s, spokes: 6, rimMat: C.g }), m.anchor(K, s * 0.36, -0.36, 0.02, 0, 0, 0, 0.62), [s * 1.26, 0.52, -0.55], [0, 0, 0], 1, [0.25, 0.75], { arc: 0.6 });
    m.part(wheel(0.52, 0.42, { side: s, spokes: 6, rimMat: C.g }), m.anchor(K, s * 0.06, -0.42, -0.36, 0, 0, 0, 0.6), [s * 1.26, 0.52, -1.7], [0, 0, 0], 1, [0.3, 0.8], { arc: 0.5 });
    put(An, BX(0.5, 0.2, 0.86, 0.06), C.g, 0, -0.09, 0.12);
    put(An, PL([0, 0, 0.22, 0, 0.22, 0.12, 0.05, 0.22, 0, 0.22], 0.52, 0.025, 'side'), C.cu, 0, -0.18, 0.46);
    put(An, BX(0.36, 0.18, 0.26, 0.03), MAT.gun, 0, -0.1, -0.32);
  });
  // ---- casco del vehículo ----
  {
    const v = vgroup(0, 1.15, -0.1);
    v.P(PL([-2.85, 0.62, 2.55, 0.62, 2.85, 1.02, 2.0, 1.72, -2.7, 1.72, -2.9, 1.25], 2.36, 0.05, 'side'), C.g, 0, 0, 0);
    v.P(PL(sym([0, 1.0, 1.0, 1.0, 1.0, -1.0, 0, -1.0]), 0.04, 0.012, 'top'), C.ft, 0, 1.73, 0.6);
    v.P(BX(1.6, 0.04, 1.4, 0.01), MAT.vent, 0, 1.74, -1.7);
    side((s) => {
      v.P(BX(0.3, 0.22, 0.3, 0.03), MAT.chromeDark, s * 0.85, 1.62, -2.6);
      v.P(BX(0.22, 0.08, 0.04, 0.01), MAT.tail, s * 1.0, 1.35, -2.86);
      v.P(BX(0.03, 0.06, 0.5, 0.008), C.eye, s * 1.19, 1.55, 1.5);
      v.P(PL([-2.6, 0, 2.2, 0, 2.4, 0.5, -2.7, 0.5], 0.08, 0.02, 'side'), C.cu, s * 1.36, 1.08, 0);
      for (let i = 0; i < 3; i++) v.P(BX(0.2, 0.32, 0.6, 0.03), C.g, s * 1.47, 1.32, 1.2 - i * 1.15);
    });
    v.P(CY(0.25, 0.25, 0.06, 16), C.cu, 0.55, 1.76, 0.95);
    m.part(v.g, m.anchor(T, 0, 0.35, -0.1, 0, 0, 0, 0.04), [0, 1.15, -0.1], [0, 0, 0], 1, [0.35, 0.88], { arc: 0.6 });
  }
  foldStd(m, { pelvis: [0, 1.12, -0.35], compact: 0.72 });
  m.thrusters = [new V3(0.85, 1.62, -2.85), new V3(-0.85, 1.62, -2.85)];
  m.finalize();
  return m;
}

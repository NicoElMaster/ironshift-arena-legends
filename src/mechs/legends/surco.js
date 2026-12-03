// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — SURCO — Era Retro — tractor minero
//  src/mechs/legends/surco.js
// =====================================================================
import * as THREE from 'three';
import { BX, CY, PL, SP, grille, lampRound, put, side, sym, vgroup, wheel } from '../../engine/geometry.js';
import { MAT, glow, paint } from '../../engine/materials.js';
import { HPI, PI, TAU, V3 } from '../../engine/math.js';
import { Mech, foldStd, skeleton } from '../mech.js';
import { arcPts } from '../parts.js';

// ---------------------------------------------------------------------
//  SURCO — Era Retro — tractor minero (cobalto / crema / cobre)
// ---------------------------------------------------------------------
export function buildSurco() {
  const m = new Mech('surco');
  const C = {
    b: paint(0x2a5bd7, { metal: 0.45, rough: 0.27 }), w: paint(0xd9d2c0, { metal: 0.12, rough: 0.36 }), c: paint(0xc8742a, { metal: 0.9, rough: 0.3, cc: 0.6 }),
    eye: glow(0xffc46b, 4.8), lamp: glow(0xfff4d6, 5), amb: glow(0xffa020, 3.8),
  };
  const d = { hipH: 1.52, pelvisW: 0.62, hipX: 0.32, waistY: 0.2, torsoY: 0.22, chestH: 0.98, chestW: 1.12, chestD: 0.66, neckY: 0.98, headY: 0.07, shX: 0.82, shY: 0.78, upper: 0.5, fore: 0.52, thigh: 0.64, shin: 0.7, ankleH: 0.2, limbR: 0.14, footL: 0.8, footW: 0.46, hand: 1.12 };
  const B = skeleton(m, d);
  m.gunSide = -1; m.robotH = 3.45; m.vehLen = 5.3; m.vehWid = 2.5; m.stepRate = 6.6; m.lean = 0.06;
  m.turretPos.set(0, 2.92, -0.85);
  const T = B.torso;
  // ---- torso ----
  put(T, BX(1.16, 0.5, 0.64, 0.06), C.w, 0, 0.76, -0.03);
  put(T, BX(1.18, 0.06, 0.66, 0.015), C.c, 0, 0.52, -0.03);
  side((s) => put(T, BX(0.26, 0.42, 0.62, 0.06), C.b, s * 0.5, 0.74, -0.02));
  put(T, BX(0.92, 0.44, 0.56, 0.05), MAT.gun, 0, 0.2, -0.02);
  put(T, PL(sym([0, 0.52, 0.5, 0.5, 0.56, -0.05, 0.4, -0.42, 0, -0.46]), 0.1, 0.03), C.b, 0, 0.5, -0.34);
  side((s) => { for (let i = 0; i < 3; i++) put(T, CY(0.025, 0.025, 0.03, 8), C.c, s * 0.5, 0.6 + i * 0.12, 0.3, HPI, 0, 0); });
  // capó largo → pecho
  const hood = new THREE.Group();
  put(hood, PL(sym([0, 0.95, 0.46, 0.95, 0.56, 0.8, 0.56, -0.95, 0, -0.95]), 0.12, 0.035, 'top'), C.b);
  side((s) => { for (let i = 0; i < 4; i++) put(hood, BX(0.12, 0.03, 0.26, 0.01), MAT.vent, s * 0.32, 0.07, 0.55 - i * 0.36); });
  put(hood, BX(0.08, 0.03, 1.8, 0.01), C.c, 0, 0.075, 0);
  m.part(hood, m.anchor(T, 0, 0.5, 0.36, HPI, 0, 0, 0.5), [0, 1.52, 1.18], [0, 0, 0], 1, [0.38, 0.86], { arc: 0.6 });
  // parrilla → abdomen
  const gr = grille(0.8, 0.56, 7, MAT.chrome, MAT.chromeDark);
  m.part(gr, m.anchor(T, 0, 0.16, 0.3, 0, 0, 0, 0.62), [0, 1.04, 2.16], [0, 0, 0], 1, [0.42, 0.88]);
  side((s) => m.part(lampRound(0.11, C.lamp), m.anchor(T, s * 0.42, 0.9, 0.3, 0, 0, 0, 0.9), [s * 0.36, 1.34, 2.18], [0, 0, 0], 1, [0.45, 0.9]));
  // cabina → mochila (con mortero en el techo)
  const cab = new THREE.Group();
  put(cab, BX(1.5, 0.14, 1.36, 0.04), C.b, 0, 0.62, 0);
  put(cab, BX(1.56, 0.05, 1.42, 0.015), C.c, 0, 0.53, 0);
  side((s) => {
    for (const z of [-0.62, 0.62]) put(cab, BX(0.08, 1.12, 0.08, 0.02), C.w, s * 0.7, 0, z);
    put(cab, BX(0.03, 0.9, 1.1, 0.01), MAT.glass, s * 0.7, 0.02, 0);
  });
  put(cab, BX(1.3, 0.9, 0.03, 0.01), MAT.glass, 0, 0.02, 0.64);
  put(cab, BX(1.3, 0.9, 0.03, 0.01), MAT.glass, 0, 0.02, -0.64);
  put(cab, BX(1.48, 0.12, 1.34, 0.03), MAT.gun, 0, -0.55, 0);
  put(cab, CY(0.09, 0.11, 0.14, 12), C.amb, 0.52, 0.76, 0.46);
  put(cab, CY(0.24, 0.28, 0.14, 16), MAT.gun, 0, 0.76, 0);
  put(cab, CY(0.08, 0.09, 0.56, 12), MAT.gun, 0, 0.9, 0.24, 1.1, 0, 0);
  put(cab, CY(0.1, 0.1, 0.06, 12), C.c, 0, 1.0, 0.47, 1.1, 0, 0);
  m.part(cab, m.anchor(T, 0, 0.58, -0.64, 0, 0, 0, 0.5), [0, 1.92, -0.85], [0, 0, 0], 1, [0.4, 0.92], { arc: 0.9 });
  // chimenea → hombro derecho
  const ex = new THREE.Group();
  put(ex, CY(0.08, 0.09, 1.0, 12), MAT.chrome, 0, 0.5, 0);
  put(ex, CY(0.12, 0.12, 0.42, 12, true), C.c, 0, 0.3, 0);
  put(ex, BX(0.22, 0.03, 0.22, 0.01), MAT.chromeDark, 0, 1.04, 0.02, -0.35, 0, 0);
  m.part(ex, m.anchor(B.shR, -0.05, 0.28, -0.2, 0, 0, 0, 0.55), [0.32, 1.52, 1.55], [0, 0, 0], 1, [0.5, 0.95], { arc: 0.6 });
  // ---- cabeza: casco de minero con lámpara frontal ----
  const H = B.head;
  put(H, BX(0.4, 0.3, 0.4, 0.08), C.w, 0, 0.17, 0);
  put(H, SP(0.25, 18, 12), C.b, 0, 0.3, -0.01, 0, 0, 0, 1, 0.62, 1.05);
  put(H, CY(0.29, 0.31, 0.035, 22), C.b, 0, 0.3, 0.02);
  put(H, BX(0.04, 0.12, 0.42, 0.01), C.c, 0, 0.42, -0.01);
  const hl = lampRound(0.05, C.lamp); hl.position.set(0, 0.36, 0.25); H.add(hl);
  put(H, BX(0.38, 0.11, 0.035, 0.012), MAT.chrome, 0, 0.19, 0.195);
  put(H, BX(0.34, 0.07, 0.04, 0.012), C.eye, 0, 0.19, 0.205);
  put(H, BX(0.28, 0.1, 0.06, 0.02), MAT.gun, 0, 0.06, 0.18);
  for (let i = 0; i < 3; i++) put(H, BX(0.03, 0.07, 0.02, 0.006), MAT.dark, -0.06 + i * 0.06, 0.06, 0.212);
  side((s) => { put(H, CY(0.07, 0.07, 0.06, 14), C.c, s * 0.22, 0.17, 0, 0, 0, HPI); put(H, CY(0.03, 0.035, 0.05, 10), C.amb, s * 0.18, 0.4, -0.08); });
  // ---- brazos: lanzagranadas (der.) y pala-escudo (izq.) ----
  side((s, L) => {
    const S = B['sh' + L], E = B['el' + L];
    put(S, BX(0.5, 0.42, 0.58, 0.08), C.b, s * 0.1, 0.08, 0);
    put(S, BX(0.52, 0.06, 0.6, 0.02), C.c, s * 0.1, -0.1, 0);
    put(S, BX(0.3, 0.42, 0.32, 0.05), C.w, 0, -0.28, 0);
    const fd = new THREE.Group();
    put(fd, PL(arcPts(1.04, 1.16, 0.25, PI - 0.25, 10), 0.64, 0.03, 'side'), C.b);
    put(fd, PL(arcPts(1.15, 1.19, 0.3, PI - 0.3, 10), 0.66, 0.01, 'side'), C.c);
    m.part(fd, m.anchor(S, s * 0.16, -0.2, 0, 0, 0, 0, 0.4), [s * 1.05, 0.95, -1.2], [0, 0, 0], 1, [0.4, 0.9], { arc: 0.7 });
    put(E, BX(0.4, 0.48, 0.42, 0.06), C.w, 0, -0.26, 0.01);
    put(E, BX(0.42, 0.1, 0.44, 0.02), C.b, 0, -0.44, 0.01);
    m.part(wheel(0.5, 0.34, { side: s, rimMat: C.c }), m.anchor(E, s * 0.25, -0.24, 0, 0, 0, 0, 0.72), [s * 0.92, 0.5, 1.62], [0, 0, 0], 1, [0.3, 0.8], { arc: 0.7, spinAxis: [0, 0, 1], spin: s * PI });
  });
  const gl = new THREE.Group(); B.handR.add(gl); gl.position.set(0, -0.1, 0.12);
  put(gl, BX(0.18, 0.5, 0.24, 0.03), MAT.gun, 0, -0.12, 0);
  put(gl, CY(0.17, 0.17, 0.26, 12), C.c, 0, -0.38, 0.04);
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; put(gl, CY(0.035, 0.035, 0.28, 8), MAT.dark, Math.cos(a) * 0.11, -0.38, 0.04 + Math.sin(a) * 0.11); }
  put(gl, CY(0.09, 0.09, 0.5, 12), MAT.gun, 0, -0.74, 0.04);
  put(gl, CY(0.115, 0.1, 0.08, 12), MAT.chrome, 0, -1.0, 0.04);
  put(gl, BX(0.03, 0.18, 0.06, 0.01), C.amb, 0.1, -0.1, 0.1);
  m.muzzles.push(m.anchor(gl, 0, -1.06, 0.04));
  // pala frontal: escudo del antebrazo izquierdo ⇄ cucharón del tractor
  const bk = new THREE.Group();
  put(bk, PL([0, 0, 0.72, 0, 0.74, 0.06, 0.08, 0.09, 0.08, 0.62, 0, 0.64], 2.4, 0.02, 'side'), C.b);
  side((s) => put(bk, PL([0, 0, 0.72, 0, 0.08, 0.62, 0, 0.62], 0.05, 0.01, 'side'), C.c, s * 1.2, 0, 0));
  for (let i = 0; i < 7; i++) put(bk, BX(0.1, 0.05, 0.16, 0.012), MAT.chrome, -0.96 + i * 0.32, 0.02, 0.8);
  put(bk, BX(2.3, 0.05, 0.05, 0.01), C.amb, 0, 0.56, 0.06);
  m.part(bk, m.anchor(B.elL, 0.02, -0.08, 0.24, 0, 0, HPI, 0.42), [0, 0.12, 2.28], [0, 0, 0], 1, [0.4, 0.9], { arc: 0.6 });
  // ---- piernas con las ruedas traseras gigantes ----
  side((s, L) => {
    const Hp = B['hip' + L], K = B['knee' + L], An = B['ankle' + L];
    put(Hp, BX(0.42, 0.5, 0.44, 0.06), C.w, 0, -0.33, 0.02);
    put(Hp, BX(0.44, 0.08, 0.46, 0.02), C.b, 0, -0.1, 0.02);
    put(K, PL(sym([0, 0.17, 0.17, 0.1, 0.17, -0.12, 0, -0.2]), 0.12, 0.03), C.c, 0, 0, 0.21);
    put(K, BX(0.52, 0.72, 0.56, 0.06), C.b, 0, -0.38, -0.02);
    put(K, BX(0.54, 0.1, 0.58, 0.02), C.w, 0, -0.66, -0.02);
    m.part(wheel(0.95, 0.56, { side: s, spokes: 6, rimMat: C.c }), m.anchor(K, s * 0.38, -0.36, -0.1, 0, 0, 0, 0.5), [s * 1.05, 0.95, -1.2], [0, 0, 0], 1, [0.25, 0.78], { arc: 0.5 });
    put(An, BX(0.48, 0.22, 0.8, 0.06), C.b, 0, -0.1, 0.12);
    put(An, BX(0.5, 0.06, 0.3, 0.015), C.c, 0, -0.04, 0.42);
    put(An, BX(0.32, 0.16, 0.2, 0.03), MAT.gun, 0, -0.1, -0.3);
  });
  // ---- piezas exclusivas del vehículo ----
  {
    const v = vgroup(0, 1.0, 1.15);
    v.P(BX(1.0, 0.92, 1.9, 0.06), MAT.gun, 0, 1.02, 1.15);
    side((s) => {
      v.P(BX(0.05, 0.6, 1.5, 0.02), C.b, s * 0.52, 1.1, 1.2);
      for (let i = 0; i < 4; i++) v.P(BX(0.04, 0.42, 0.06, 0.01), MAT.vent, s * 0.545, 1.12, 0.65 + i * 0.3);
    });
    v.P(BX(0.9, 0.12, 0.3, 0.03), MAT.chrome, 0, 0.62, 2.12);
    m.part(v.g, m.anchor(T, 0, 0.3, 0, 0, 0, 0, 0.04), [0, 1.0, 1.15], [0, 0, 0], 1, [0.35, 0.88], { arc: 0.6 });
  }
  {
    const v = vgroup(0, 0.8, 0);
    side((s) => v.P(BX(0.16, 0.24, 4.2, 0.03), MAT.gun, s * 0.42, 0.72, 0.1));
    v.P(BX(1.5, 0.6, 1.5, 0.05), MAT.gun, 0, 1.05, -1.1);
    v.P(CY(0.16, 0.16, 2.0, 12), MAT.dark, 0, 0.95, -1.2, 0, 0, HPI);
    v.P(CY(0.1, 0.1, 1.7, 10), MAT.dark, 0, 0.5, 1.62, 0, 0, HPI);
    v.P(BX(0.5, 0.14, 0.3, 0.03), MAT.chromeDark, 0, 0.85, -2.05);
    side((s) => {
      v.P(BX(0.26, 0.12, 0.04, 0.01), MAT.tail, s * 0.5, 1.2, -1.86);
      v.T([s * 1.12, 1.5, 0.05], [s * 1.12, 0.5, 2.24], 0.07, C.c);
      v.T([s * 0.8, 1.25, -0.25], [s * 1.12, 1.15, 0.6], 0.045, MAT.chrome);
      v.P(BX(0.3, 0.2, 0.3, 0.03), MAT.gun, s * 1.0, 1.42, -0.02);
    });
    m.part(v.g, m.anchor(B.pelvis, 0, 0, 0, 0, 0, 0, 0.04), [0, 0.8, 0], [0, 0, 0], 1, [0.3, 0.85]);
  }
  foldStd(m, { pelvis: [0, 1.0, -0.4], compact: 0.74 });
  m.thrusters = [new V3(1.05, 0.3, -2.25), new V3(-1.05, 0.3, -2.25)];
  m.finalize();
  return m;
}

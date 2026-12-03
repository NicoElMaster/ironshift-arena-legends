// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — ATLAS — Era Retro — camion de rescate 6x6
//  src/mechs/legends/atlas.js
// =====================================================================
import * as THREE from 'three';
import { BX, CY, PL, grille, lampRound, put, side, sym, vgroup, wheel } from '../../engine/geometry.js';
import { MAT, glow, paint } from '../../engine/materials.js';
import { HPI, PI, V3 } from '../../engine/math.js';
import { Mech, foldStd, skeleton } from '../mech.js';

// ---------------------------------------------------------------------
//  ATLAS — Era Retro — camión de rescate 6x6 (naranja / blanco / cromo)
// ---------------------------------------------------------------------
export function buildAtlas() {
  const m = new Mech('atlas');
  const C = {
    o: paint(0xff5f12, { metal: 0.45, rough: 0.26 }), w: paint(0xd6d4cc, { metal: 0.12, rough: 0.34 }), r: paint(0xd02a1c, { metal: 0.5, rough: 0.28 }),
    eye: glow(0xffd27a, 4.5), lamp: glow(0xfff6dc, 5), redL: glow(0xff2a1a, 3.6), amb: glow(0xffa020, 3.6),
  };
  const d = { hipH: 1.55, pelvisW: 0.6, hipX: 0.31, waistY: 0.2, torsoY: 0.22, chestH: 0.95, chestW: 1.05, chestD: 0.62, neckY: 0.98, headY: 0.07, shX: 0.76, shY: 0.78, upper: 0.5, fore: 0.5, thigh: 0.66, shin: 0.7, ankleH: 0.19, limbR: 0.13, footL: 0.75, footW: 0.42, hand: 1.1 };
  const B = skeleton(m, d);
  m.twoHanded = true; m.gunSide = -1; m.robotH = 3.45; m.vehLen = 5.4; m.vehWid = 2.4; m.stepRate = 7.0;
  const T = B.torso;
  // ---- torso ----
  put(T, BX(1.12, 0.46, 0.6, 0.06), C.w, 0, 0.74, -0.03);
  put(T, BX(1.14, 0.06, 0.62, 0.015), C.r, 0, 0.86, -0.03);
  side((s) => put(T, BX(0.3, 0.38, 0.6, 0.06), C.w, s * 0.5, 0.72, -0.02));
  put(T, BX(0.9, 0.42, 0.54, 0.05), MAT.gun, 0, 0.18, -0.02);
  side((s) => { for (let i = 0; i < 3; i++) put(T, BX(0.05, 0.05, 0.44, 0.012), MAT.dark, s * 0.46, 0.06 + i * 0.1, -0.02); });
  put(T, PL(sym([0, 0.52, 0.52, 0.48, 0.56, -0.05, 0.38, -0.4, 0, -0.44]), 0.1, 0.03), C.o, 0, 0.5, -0.33);
  side((s) => put(T, BX(0.08, 0.5, 0.46, 0.02), C.o, s * 0.53, 0.34, 0));
  // capó → pecho
  const hood = new THREE.Group();
  put(hood, PL(sym([0, 0.5, 0.66, 0.5, 0.74, 0.38, 0.74, -0.5, 0, -0.5]), 0.12, 0.035, 'top'), C.o);
  put(hood, PL(sym([0, 0.5, 0.12, 0.5, 0.12, -0.5, 0, -0.5]), 0.03, 0.01, 'top'), C.w, 0, 0.07, 0);
  side((s) => put(hood, BX(0.22, 0.03, 0.42, 0.01), MAT.vent, s * 0.42, 0.07, -0.05));
  m.part(hood, m.anchor(T, 0, 0.5, 0.34, HPI, 0, 0, 0.7), [0, 1.44, 2.08], [0, 0, 0], 1, [0.38, 0.86], { arc: 0.6 });
  // parrilla
  const gr = grille(0.9, 0.5, 8);
  put(gr, BX(1.0, 0.1, 0.12, 0.03), MAT.chrome, 0, -0.3, 0.02);
  m.part(gr, m.anchor(T, 0, 0.06, 0.3, 0, 0, 0, 0.62), [0, 1.0, 2.62], [0, 0, 0], 1, [0.42, 0.88]);
  side((s) => m.part(lampRound(0.12, C.lamp), m.anchor(T, s * 0.4, 0.06, 0.31, 0, 0, 0, 0.85), [s * 0.74, 1.12, 2.66], [0, 0, 0], 1, [0.45, 0.9]));
  // barra de luces de rescate
  const lb = new THREE.Group();
  put(lb, BX(1.3, 0.1, 0.26, 0.03), C.w);
  for (let i = 0; i < 4; i++) put(lb, BX(0.26, 0.08, 0.2, 0.02), i % 3 === 0 ? C.redL : C.amb, -0.48 + i * 0.32, 0.06, 0);
  m.part(lb, m.anchor(T, 0, 1.0, -0.22, 0, 0, 0, 0.62), [0, 2.34, 1.32], [0, 0, 0], 1, [0.55, 1.0], { arc: 0.8 });
  // escalera
  const lad = new THREE.Group();
  side((s) => put(lad, BX(0.06, 0.06, 2.2, 0.015), MAT.chrome, s * 0.34, 0, 0));
  for (let i = 0; i < 8; i++) put(lad, CY(0.025, 0.025, 0.66, 8), MAT.chrome, 0, 0, -1.0 + i * 0.285, 0, 0, HPI);
  m.part(lad, m.anchor(T, 0, 0.42, -0.42, -HPI, 0, 0, 0.42), [0, 2.04, -1.3], [0, 0, 0], 1, [0.5, 0.95], { arc: 0.7 });
  // ---- cabeza: visor ámbar y faro frontal ----
  const H = B.head;
  put(H, BX(0.42, 0.34, 0.42, 0.07), C.w, 0, 0.19, -0.01);
  put(H, PL(sym([0, 0.06, 0.18, 0.06, 0.22, -0.05, 0, -0.05]), 0.44, 0.02), C.o, 0, 0.385, -0.01);
  put(H, BX(0.3, 0.17, 0.06, 0.02), MAT.gun, 0, 0.1, 0.2);
  for (let i = 0; i < 4; i++) put(H, BX(0.026, 0.08, 0.02, 0.006), MAT.dark, -0.06 + i * 0.04, 0.09, 0.236);
  put(H, BX(0.37, 0.1, 0.04, 0.015), MAT.chrome, 0, 0.225, 0.195);
  put(H, BX(0.33, 0.065, 0.05, 0.012), C.eye, 0, 0.225, 0.205);
  put(H, CY(0.045, 0.05, 0.05, 14), MAT.chrome, 0, 0.33, 0.2, HPI, 0, 0);
  put(H, CY(0.035, 0.035, 0.02, 14), C.lamp, 0, 0.33, 0.228, HPI, 0, 0);
  side((s) => { put(H, CY(0.09, 0.09, 0.07, 16), C.o, s * 0.235, 0.19, 0, 0, 0, HPI); put(H, CY(0.05, 0.05, 0.03, 12), MAT.chrome, s * 0.275, 0.19, 0, 0, 0, HPI); });
  put(H, BX(0.26, 0.06, 0.1, 0.02), C.w, 0, 0.02, 0.17);
  // ---- brazos ----
  side((s, L) => {
    const S = B['sh' + L], E = B['el' + L];
    put(S, BX(0.5, 0.42, 0.6, 0.09), C.w, s * 0.1, 0.1, 0);
    put(S, BX(0.52, 0.07, 0.62, 0.02), C.o, s * 0.1, 0.24, 0);
    put(S, BX(0.3, 0.42, 0.32, 0.05), C.o, 0, -0.28, 0);
    m.part(wheel(0.55, 0.42, { side: s }), m.anchor(S, s * 0.42, -0.02, 0, 0, 0, 0, 0.72), [s * 1.08, 0.55, 1.72], [0, 0, 0], 1, [0.3, 0.8], { arc: 0.9, spinAxis: [0, 1, 0], spin: s * PI });
    const fd = new THREE.Group();
    put(fd, PL([-0.62, 0, -0.55, 0.32, -0.25, 0.5, 0.25, 0.5, 0.55, 0.32, 0.62, 0, 0.5, 0, 0.42, 0.2, 0.2, 0.34, -0.2, 0.34, -0.42, 0.2, -0.5, 0], 0.32, 0.03, 'side'), C.o);
    m.part(fd, m.anchor(S, s * 0.3, 0.1, 0, 0, 0, 0, 0.02), [s * 1.0, 0.79, 1.72], [0, 0, 0], 1, [0.5, 0.95]);
    put(E, BX(0.38, 0.46, 0.4, 0.06), C.w, 0, -0.25, 0.01);
    put(E, BX(0.4, 0.1, 0.42, 0.02), C.o, 0, -0.43, 0.01);
    put(E, BX(0.03, 0.22, 0.08, 0.01), C.amb, s * 0.2, -0.2, 0.05);
    put(E, BX(0.26, 0.1, 0.24, 0.03), C.w, 0, 0.06, -0.02);
  });
  // rifle pulsar
  const rifle = new THREE.Group(); B.handR.add(rifle); rifle.position.set(0, -0.12, 0.13);
  put(rifle, BX(0.15, 0.46, 0.22, 0.03), MAT.gun, 0, -0.12, 0);
  put(rifle, BX(0.16, 0.3, 0.12, 0.03), C.o, 0, -0.08, 0.12);
  put(rifle, CY(0.05, 0.05, 0.62, 12), MAT.chrome, 0, -0.62, 0.02);
  for (let i = 0; i < 3; i++) put(rifle, CY(0.075, 0.075, 0.04, 14), MAT.dark, 0, -0.42 - i * 0.12, 0.02);
  put(rifle, CY(0.07, 0.06, 0.12, 12), MAT.gun, 0, -0.96, 0.02);
  side((s) => put(rifle, CY(0.03, 0.03, 0.18, 10), C.amb, s * 0.085, -0.14, 0.03));
  put(rifle, BX(0.1, 0.2, 0.24, 0.03), MAT.gun, 0, 0.18, -0.02);
  m.muzzles.push(m.anchor(rifle, 0, -1.04, 0.02));
  // ---- piernas ----
  side((s, L) => {
    const Hp = B['hip' + L], K = B['knee' + L], An = B['ankle' + L];
    put(Hp, CY(0.17, 0.17, 0.08, 16), C.o, s * 0.1, 0, 0, 0, 0, HPI);
    put(Hp, BX(0.4, 0.5, 0.42, 0.06), C.o, 0, -0.34, 0.03);
    put(Hp, BX(0.06, 0.4, 0.34, 0.02), C.w, s * 0.21, -0.34, 0.02);
    put(K, PL(sym([0, 0.16, 0.16, 0.1, 0.16, -0.1, 0, -0.2]), 0.12, 0.03), C.w, 0, 0.0, 0.2);
    put(K, BX(0.5, 0.72, 0.56, 0.06), C.w, 0, -0.38, -0.02);
    put(K, BX(0.52, 0.12, 0.58, 0.02), C.o, 0, -0.18, -0.02);
    put(K, BX(0.14, 0.035, 0.035, 0.01), MAT.chrome, 0, -0.45, 0.27);
    m.part(wheel(0.55, 0.42, { side: s }), m.anchor(K, s * 0.32, -0.42, 0.0, 0, 0, 0, 0.7), [s * 1.08, 0.55, -0.55], [0, 0, 0], 1, [0.25, 0.75], { arc: 0.5 });
    m.part(wheel(0.55, 0.42, { side: s }), m.anchor(K, s * 0.05, -0.42, -0.1, 0, 0, 0, 0.02), [s * 1.08, 0.55, -1.75], [0, 0, 0], 1, [0.35, 0.85], { arc: 0.4 });
    put(An, BX(0.44, 0.2, 0.74, 0.06), C.w, 0, -0.1, 0.12);
    put(An, PL([0, 0, 0.18, 0, 0.18, 0.12, 0.04, 0.2, 0, 0.2], 0.46, 0.025, 'side'), C.o, 0, -0.18, 0.4);
    put(An, BX(0.42, 0.04, 0.06, 0.012), MAT.chrome, 0, -0.03, 0.52);
    put(An, BX(0.3, 0.16, 0.2, 0.03), MAT.gun, 0, -0.1, -0.28);
  });
  // ---- carrocería exclusiva del vehículo ----
  {
    const v = vgroup(0, 1.62, 0.9);
    v.P(BX(2.1, 1.3, 1.36, 0.08), C.o, 0, 1.62, 0.9);
    v.P(PL(sym([0, 0.68, 1.04, 0.68, 1.04, -0.68, 0, -0.68]), 0.06, 0.02, 'top'), C.w, 0, 2.29, 0.9);
    v.P(BX(1.8, 0.56, 0.05, 0.02), MAT.glass, 0, 1.95, 1.585, -0.12, 0, 0);
    side((s) => {
      v.P(BX(0.05, 0.5, 0.86, 0.02), MAT.glass, s * 1.055, 1.95, 0.95);
      v.P(BX(0.07, 0.3, 0.12, 0.02), MAT.chrome, s * 1.18, 1.86, 1.42);
      v.P(BX(0.05, 0.1, 1.38, 0.015), C.w, s * 1.06, 1.3, 0.9);
      v.P(BX(0.04, 0.05, 0.18, 0.01), MAT.chrome, s * 1.07, 1.55, 0.55);
    });
    m.part(v.g, m.anchor(T, 0, 0.5, -0.2, 0, 0, 0, 0.04), [0, 1.62, 0.9], [0, 0, 0], 1, [0.45, 0.95], { arc: 1.0 });
  }
  {
    const v = vgroup(0, 1.42, -1.3);
    v.P(BX(2.24, 1.04, 2.56, 0.07), C.w, 0, 1.42, -1.3);
    side((s) => {
      v.P(BX(0.04, 0.16, 2.5, 0.01), C.o, s * 1.125, 1.62, -1.3);
      for (let i = 0; i < 3; i++) { v.P(BX(0.03, 0.6, 0.7, 0.01), MAT.gun, s * 1.122, 1.3, -0.45 - i * 0.82); v.P(BX(0.04, 0.04, 0.16, 0.01), MAT.chrome, s * 1.14, 1.36, -0.45 - i * 0.82); }
    });
    v.P(BX(2.0, 0.14, 0.08, 0.03), MAT.chrome, 0, 0.98, -2.6);
    side((s) => v.P(BX(0.26, 0.14, 0.04, 0.01), MAT.tail, s * 0.82, 1.2, -2.585));
    v.P(BX(0.6, 0.12, 0.04, 0.01), C.amb, 0, 1.82, -2.585);
    m.part(v.g, m.anchor(T, 0, 0.3, -0.25, 0, 0, 0, 0.04), [0, 1.42, -1.3], [0, 0, 0], 1, [0.4, 0.92], { arc: 0.8 });
  }
  {
    const v = vgroup(0, 0.62, 0);
    side((s) => v.P(BX(0.2, 0.26, 5.0, 0.03), MAT.gun, s * 0.5, 0.66, 0));
    for (const z of [1.72, -0.55, -1.75]) v.P(CY(0.08, 0.08, 2.0, 10), MAT.dark, 0, 0.55, z, 0, 0, HPI);
    v.P(BX(2.2, 0.2, 0.18, 0.04), MAT.chrome, 0, 0.72, 2.74);
    side((s) => { v.P(BX(0.3, 0.06, 0.7, 0.015), MAT.chrome, s * 1.0, 0.62, 0.85); v.P(CY(0.22, 0.22, 0.8, 16), MAT.chrome, s * 0.82, 0.8, 0.15, HPI, 0, 0); });
    m.part(v.g, m.anchor(B.pelvis, 0, 0, 0, 0, 0, 0, 0.04), [0, 0.62, 0], [0, 0, 0], 1, [0.3, 0.85]);
  }
  {
    const v = vgroup(0, 0.95, 2.8);
    side((s) => v.T([s * 0.85, 0.62, 2.8], [s * 0.85, 1.28, 2.8], 0.05, MAT.chrome));
    v.T([-0.85, 1.28, 2.8], [0.85, 1.28, 2.8], 0.05, MAT.chrome);
    v.T([-0.85, 0.84, 2.84], [0.85, 0.84, 2.84], 0.045, MAT.chrome);
    v.P(BX(0.5, 0.16, 0.16, 0.03), MAT.gun, 0, 0.72, 2.86);
    m.part(v.g, m.anchor(B.pelvis, 0, 0.1, 0.25, 0, 0, 0, 0.04), [0, 0.95, 2.8], [0, 0, 0], 1, [0.6, 1.0]);
  }
  {
    const st = new THREE.Group();
    put(st, CY(0.09, 0.1, 1.0, 14), MAT.chrome, 0, 0, 0);
    put(st, CY(0.1, 0.09, 0.06, 14), MAT.chrome, 0, 0.5, 0);
    put(st, BX(0.24, 0.3, 0.06, 0.02), MAT.gun, 0, -0.1, 0.1);
    m.part(st, m.anchor(T, -0.35, 0.95, -0.3, 0, 0, 0, 0.04), [-0.95, 2.05, 0.15], [0, 0, 0], 1, [0.55, 0.95]);
  }
  foldStd(m, { pelvis: [0, 1.06, -0.2], compact: 0.78 });
  m.thrusters = [new V3(0.8, 0.75, -2.65), new V3(-0.8, 0.75, -2.65)];
  m.finalize();
  return m;
}

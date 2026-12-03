// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — VEGA — Era Neon — monociclo de energia
//  src/mechs/legends/vega.js
// =====================================================================
import * as THREE from 'three';
import { BX, CY, PL, SP, TOR, put, side, sym, vgroup } from '../../engine/geometry.js';
import { MAT, glow, paint } from '../../engine/materials.js';
import { HPI, PI, V3 } from '../../engine/math.js';
import { Mech, skeleton } from '../mech.js';

// ---------------------------------------------------------------------
//  VEGA — Era Neón — monociclo de energía (jade / blanco / grafito / cian)
// ---------------------------------------------------------------------
export function buildVega() {
  const m = new Mech('vega');
  const C = {
    j: paint(0x1fb486, { metal: 0.62, rough: 0.28 }), w: paint(0xd0d6d9, { metal: 0.2, rough: 0.36 }), g: paint(0x23272d, { metal: 0.7, rough: 0.36 }),
    neon: glow(0x5ff7ff, 4.2), eye: glow(0x9ffaff, 5.5),
  };
  const d = { hipH: 1.5, pelvisW: 0.42, hipX: 0.21, waistY: 0.2, torsoY: 0.18, chestH: 0.8, chestW: 0.82, chestD: 0.48, neckY: 0.82, headY: 0.07, shX: 0.56, shY: 0.68, upper: 0.48, fore: 0.48, thigh: 0.68, shin: 0.68, ankleH: 0.14, limbR: 0.085, footL: 0.5, footW: 0.26, hand: 0.9, waistR: 0.1 };
  const B = skeleton(m, d);
  m.dual = true; m.robotH = 3.05; m.vehLen = 2.4; m.vehWid = 1.3; m.stepRate = 9; m.lean = 0.42; m.ringR = 1.15;
  const T = B.torso;
  put(T, PL(sym([0, 0.2, 0.36, 0.18, 0.42, 0.02, 0.26, -0.1, 0, -0.06]), 0.42, 0.03), C.w, 0, 0.66, -0.03);
  put(T, BX(0.5, 0.26, 0.36, 0.04), C.g, 0, 0.1, -0.02);
  put(B.waist, TOR(0.15, 0.018, 6, 24), C.neon, 0, 0.12, 0, HPI, 0, 0);
  side((s) => put(T, PL([0, 0, 0.26, 0.04, 0.3, 0.3, 0.04, 0.32], 0.36, 0.025), C.j, s * 0.12, 0.14, -0.02, 0, 0, 0, s, 1, 1));
  put(T, PL(sym([0, 0.4, 0.38, 0.36, 0.42, -0.1, 0.26, -0.34, 0, -0.38]), 0.07, 0.025), C.g, 0, 0.42, -0.26);
  // cápsula frontal → pecho
  const pf = new THREE.Group();
  put(pf, PL(sym([0, 0.36, 0.3, 0.32, 0.4, 0.06, 0.3, -0.3, 0, -0.36]), 0.14, 0.04), C.j);
  put(pf, PL(sym([0, 0.2, 0.18, 0.17, 0.2, 0.0, 0, -0.06]), 0.04, 0.012), MAT.glass, 0, 0.06, 0.09);
  put(pf, BX(0.24, 0.05, 0.03, 0.008), MAT.lamp, 0, -0.18, 0.09);
  side((s) => put(pf, BX(0.02, 0.4, 0.02, 0.005), C.neon, s * 0.34, 0, 0.07, 0, 0, s * 0.25));
  m.part(pf, m.anchor(T, 0, 0.44, 0.28, 0, 0, 0, 0.88), [0, 1.15, 0.42], [0, 0, 0], 1, [0.4, 0.9], { arc: 0.5 });
  // cápsula trasera con tobera → mochila
  const pr = new THREE.Group();
  put(pr, PL(sym([0, 0.32, 0.32, 0.28, 0.38, -0.04, 0.24, -0.3, 0, -0.34]), 0.2, 0.04), C.g);
  put(pr, CY(0.12, 0.15, 0.14, 16), MAT.chromeDark, 0, -0.04, -0.14, HPI, 0, 0);
  put(pr, CY(0.1, 0.1, 0.02, 16), C.neon, 0, -0.04, -0.215, HPI, 0, 0);
  m.part(pr, m.anchor(T, 0, 0.44, -0.32, 0, 0, 0, 0.85), [0, 1.1, -0.4], [0, 0, 0], 1, [0.4, 0.9], { arc: 0.4 });
  // medias ruedas: halo dividido a la espalda → rueda única
  const halfRing = (bottom) => {
    const g = new THREE.Group();
    const sp = new THREE.Group(); sp.userData.keep = true; g.add(sp);
    const inner = new THREE.Group(); inner.rotation.x = bottom ? PI : 0; sp.add(inner);
    put(inner, TOR(0.95, 0.2, 10, 30, PI), MAT.rubber, 0, 0, 0, 0, HPI, 0, 1, 1, 1.7);
    put(inner, TOR(0.74, 0.05, 6, 30, PI), C.g, 0, 0, 0, 0, HPI, 0, 1, 1, 3);
    side((s) => put(inner, TOR(0.79, 0.022, 5, 30, PI), C.neon, s * 0.2, 0, 0, 0, HPI, 0));
    m.rings.push(sp);
    return g;
  };
  m.part(halfRing(false), m.anchor(T, 0.17, 0.52, -0.5, 0, HPI, -HPI, 0.5, 'ZYX'), [0, 1.15, 0], [0, 0, 0], 1, [0.3, 0.85], { arc: 1.2, spinAxis: [1, 0, 0], spin: PI * 0.5 });
  m.part(halfRing(true), m.anchor(T, -0.17, 0.52, -0.5, 0, HPI, -HPI, 0.5, 'ZYX'), [0, 1.15, 0], [0, 0, 0], 1, [0.3, 0.85], { arc: 1.2, spinAxis: [1, 0, 0], spin: -PI * 0.5 });
  // aletas estabilizadoras → pantorrillas
  side((s, L) => {
    const fn = new THREE.Group();
    put(fn, PL([-0.4, -0.06, 0.3, -0.04, 0.42, 0.1, -0.2, 0.16, -0.5, 0.06], 0.06, 0.015, 'side'), C.j);
    put(fn, BX(0.02, 0.02, 0.8, 0.004), C.neon, s * 0.035, 0.12, -0.05);
    m.part(fn, m.anchor(B['knee' + L], s * 0.14, -0.32, 0, -HPI, 0, 0, 0.75), [s * 0.58, 1.02, -0.05], [0, 0, 0], 1, [0.4, 0.9], { arc: 0.5 });
  });
  // buje central con rodillos
  {
    const v = vgroup(0, 1.15, 0);
    v.P(CY(0.22, 0.22, 0.86, 18), C.g, 0, 1.15, 0, 0, 0, HPI);
    side((s) => { v.P(CY(0.28, 0.28, 0.05, 20), MAT.chrome, s * 0.45, 1.15, 0, 0, 0, HPI); v.P(TOR(0.24, 0.02, 6, 20), C.neon, s * 0.48, 1.15, 0, 0, HPI, 0); });
    for (const a of [HPI, -0.5, PI + 0.5]) v.P(CY(0.07, 0.07, 0.4, 12), MAT.chrome, 0, 1.15 + Math.sin(a) * 0.66, Math.cos(a) * 0.66, 0, 0, HPI);
    m.part(v.g, m.anchor(T, 0, 0.3, 0, 0, 0, 0, 0.04), [0, 1.15, 0], [0, 0, 0], 1, [0.4, 0.9]);
  }
  // ---- cabeza: domo con visor envolvente y aleta trasera ----
  const H = B.head;
  put(H, SP(0.17, 18, 14), C.j, 0, 0.2, -0.01, 0, 0, 0, 1, 1.05, 1.12);
  put(H, TOR(0.175, 0.03, 8, 20, HPI), C.eye, 0, 0.2, -0.01, HPI, 0, PI / 4, 1, 1.12, 1);
  put(H, PL(sym([0, 0.1, 0.1, 0.08, 0.11, -0.02, 0, -0.08]), 0.04, 0.01), C.w, 0, 0.1, 0.16);
  put(H, PL([0, 0, -0.1, 0.06, -0.42, -0.12, -0.38, -0.18, -0.06, -0.06], 0.04, 0.012, 'side'), C.j, 0, 0.32, -0.08);
  put(H, BX(0.02, 0.02, 0.3, 0.004), C.neon, 0, 0.34, -0.22, -0.4, 0, 0);
  // ---- brazos con blásteres de muñeca ----
  side((s, L) => {
    const S = B['sh' + L], E = B['el' + L], Hd = B['hand' + L];
    put(S, PL([-0.18, 0.12, 0.16, 0.16, 0.24, -0.02, 0.1, -0.12, -0.2, -0.08], 0.36, 0.03), C.j, s * 0.06, 0.06, 0, 0, 0, 0, s, 1, 1);
    put(S, BX(0.2, 0.34, 0.22, 0.04), C.w, 0, -0.24, 0);
    put(E, BX(0.22, 0.36, 0.24, 0.05), C.j, 0, -0.22, 0.01);
    put(E, BX(0.02, 0.3, 0.02, 0.005), C.neon, s * 0.115, -0.22, 0.08);
    const bl = new THREE.Group(); Hd.add(bl); bl.position.set(0, -0.02, 0.12);
    put(bl, BX(0.1, 0.24, 0.1, 0.02), C.g, 0, -0.05, 0);
    put(bl, CY(0.03, 0.03, 0.2, 10), MAT.chrome, 0, -0.24, 0.0);
    put(bl, CY(0.045, 0.045, 0.02, 12), C.neon, 0, -0.12, 0);
    m.muzzles.push(m.anchor(bl, 0, -0.36, 0));
  });
  // ---- piernas ----
  side((s, L) => {
    const Hp = B['hip' + L], K = B['knee' + L], An = B['ankle' + L];
    put(Hp, PL(sym([0, 0.28, 0.14, 0.26, 0.13, -0.26, 0, -0.32]), 0.26, 0.025), C.j, 0, -0.34, 0.04);
    put(Hp, BX(0.02, 0.42, 0.02, 0.005), C.neon, s * 0.135, -0.34, 0.1);
    put(K, PL(sym([0, 0.1, 0.09, 0.06, 0.07, -0.08, 0, -0.14]), 0.1, 0.02), C.w, 0, 0.02, 0.12);
    put(K, PL(sym([0, 0.32, 0.15, 0.28, 0.13, -0.3, 0, -0.34]), 0.28, 0.025), C.w, 0, -0.34, 0.02);
    put(K, BX(0.17, 0.3, 0.1, 0.02), C.g, 0, -0.42, -0.12);
    put(An, PL([-0.12, 0.03, -0.1, 0.13, 0.16, 0.15, 0.5, 0.05, 0.42, 0, 0, 0], 0.2, 0.02, 'side'), C.j, 0, -0.14, 0);
  });
  // plegado: se enrosca dentro del buje
  m.setFold('pelvis', { p: [0, 1.15, 0.05], r: [0.35, 0, 0], a: 0.05, b: 0.5 });
  m.setFold('waist', { r: [0.5, 0, 0], a: 0.05, b: 0.45 });
  m.setFold('torso', { r: [0.45, 0, 0], a: 0.05, b: 0.45 });
  m.setFold('head', { p: [0, -0.1, 0.02], s: 0.5, a: 0, b: 0.3 });
  side((s, L) => {
    m.setFold('hip' + L, { r: [-2.0, 0, 0], a: 0.05, b: 0.5 });
    m.setFold('knee' + L, { r: [2.5, 0, 0], a: 0.1, b: 0.55 });
    m.setFold('ankle' + L, { r: [0.8, 0, 0], a: 0.15, b: 0.55 });
    m.setFold('sh' + L, { r: [-0.9, 0, -s * 0.2], a: 0, b: 0.4 });
    m.setFold('el' + L, { r: [-1.7, 0, 0], a: 0.05, b: 0.45 });
  });
  m.compact = 0.45; m.compactWin = [0.3, 0.8]; m.pivot.set(0, 1.15, 0);
  m.thrusters = [new V3(0, 1.08, -0.66)];
  m.finalize();
  return m;
}

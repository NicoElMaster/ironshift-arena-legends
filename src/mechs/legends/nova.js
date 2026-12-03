// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — NOVA — Era Titan — hiperauto de cuña
//  src/mechs/legends/nova.js
// =====================================================================
import * as THREE from 'three';
import { BX, CY, PL, piston, put, side, sym, tube, vgroup, wheel } from '../../engine/geometry.js';
import { MAT, glow, paint } from '../../engine/materials.js';
import { HPI, V3 } from '../../engine/math.js';
import { TEX } from '../../engine/textures.js';
import { Mech, foldStd, skeleton } from '../mech.js';

// ---------------------------------------------------------------------
//  NOVA — Era Titán — hiperauto de cuña (blanco perla / carbono / naranja)
// ---------------------------------------------------------------------
export function buildNova() {
  const m = new Mech('nova');
  const C = {
    s: paint(0xffffff, { map: TEX.stripes, metal: 0.55, rough: 0.2, irid: 0.3 }), w: paint(0xdcdee2, { metal: 0.55, rough: 0.22, irid: 0.3 }),
    k: paint(0x16181c, { metal: 0.45, rough: 0.32, bumpMap: TEX.panelFine }), o: paint(0xff6418, { metal: 0.5, rough: 0.28 }),
    eye: glow(0xff7a1a, 5.5), core: glow(0xff6a10, 3.5), lamp: glow(0xeef8ff, 5),
  };
  const d = { hipH: 1.62, pelvisW: 0.5, hipX: 0.26, waistY: 0.2, torsoY: 0.2, chestH: 0.88, chestW: 0.95, chestD: 0.55, neckY: 0.9, headY: 0.07, shX: 0.66, shY: 0.74, upper: 0.5, fore: 0.52, thigh: 0.74, shin: 0.72, ankleH: 0.16, limbR: 0.1, footL: 0.62, footW: 0.3, hand: 1.0, waistR: 0.12 };
  const B = skeleton(m, d);
  m.gunSide = -1; m.robotH = 3.3; m.vehLen = 4.6; m.vehWid = 2.15; m.stepRate = 8.0; m.lean = 0.14;
  const T = B.torso;
  put(T, PL(sym([0, 0.2, 0.42, 0.2, 0.5, 0.0, 0.36, -0.14, 0, -0.1]), 0.5, 0.03), C.k, 0, 0.72, -0.04);
  side((s) => put(T, PL([0, 0, 0.3, 0.05, 0.36, 0.32, 0.06, 0.36], 0.46, 0.03), C.w, s * 0.18, 0.18, -0.02, 0, 0, 0, s, 1, 1));
  put(T, CY(0.08, 0.08, 0.06, 14), C.core, 0, 0.06, 0.24, HPI, 0, 0);
  side((s) => { piston(T, [s * 0.18, -0.08, 0.18], [s * 0.26, 0.32, 0.22], 0.025); tube(T, [s * 0.08, -0.06, 0.24], [s * 0.12, 0.3, 0.26], 0.02, MAT.dark, 6); });
  put(T, PL(sym([0, 0.42, 0.44, 0.38, 0.5, -0.1, 0.32, -0.38, 0, -0.42]), 0.08, 0.03), C.w, 0, 0.42, -0.28);
  // tapa del motor (tomas hexagonales) → pecho
  const ec = new THREE.Group();
  put(ec, PL(sym([0, 0.55, 0.52, 0.5, 0.62, 0.2, 0.6, -0.5, 0, -0.56]), 0.1, 0.03, 'top'), C.s);
  for (let i = 0; i < 3; i++) side((s) => {
    put(ec, PL(sym([0, 0.08, 0.1, 0.04, 0.1, -0.04, 0, -0.08]), 0.04, 0.008, 'top'), C.core, s * 0.36, 0.05, 0.25 - i * 0.22);
    put(ec, BX(0.2, 0.02, 0.15, 0.005), MAT.dark, s * 0.36, 0.08, 0.25 - i * 0.22);
  });
  m.part(ec, m.anchor(T, 0, 0.4, 0.3, HPI, 0, 0, 0.78), [0, 1.0, -1.15], [0.06, 0, 0], 1, [0.38, 0.88], { arc: 0.5 });
  // cúpula de cristal → espalda
  const cp = new THREE.Group();
  put(cp, PL([-0.75, 0, 0.75, 0, 0.45, 0.28, -0.25, 0.34, -0.7, 0.12], 1.3, 0.06, 'side'), MAT.glass);
  put(cp, BX(0.36, 0.05, 0.9, 0.015), C.k, 0, 0.34, -0.12, 0.08, 0, 0);
  m.part(cp, m.anchor(T, 0, 0.45, -0.34, -HPI, 0, 0, 0.62), [0, 0.92, 0.1], [0, 0, 0], 1, [0.42, 0.9], { arc: 0.7 });
  // guardabarros delanteros con faros finos → hombreras
  side((s, L) => {
    const fd = new THREE.Group();
    put(fd, PL([-0.7, -0.05, -0.62, 0.3, -0.3, 0.42, 0.45, 0.4, 0.72, 0.16, 0.72, -0.05, 0.45, -0.05, 0.36, 0.14, 0.18, 0.24, -0.18, 0.24, -0.36, 0.14, -0.45, -0.05], 0.42, 0.04, 'side'), C.w);
    put(fd, BX(0.3, 0.035, 0.03, 0.008), C.lamp, 0, 0.2, 0.7);
    put(fd, BX(0.44, 0.02, 0.6, 0.005), C.o, 0, 0.42, -0.1);
    m.part(fd, m.anchor(B['sh' + L], s * 0.1, 0.14, 0, 0, 0, 0, 0.72), [s * 0.82, 0.6, 1.4], [0, 0, 0], 1, [0.38, 0.86], { arc: 0.6 });
  });
  // morro con divisor → cadera
  const ns = new THREE.Group();
  put(ns, PL(sym([0, 0.3, 0.5, 0.28, 0.82, 0.05, 0.82, -0.3, 0, -0.3]), 0.12, 0.03, 'top'), C.s);
  put(ns, BX(1.5, 0.04, 0.14, 0.01), C.k, 0, -0.08, 0.3);
  put(ns, BX(0.6, 0.06, 0.04, 0.01), MAT.dark, 0, -0.02, 0.32);
  m.part(ns, m.anchor(B.pelvis, 0, -0.02, 0.26, HPI, 0, 0, 0.42), [0, 0.6, 1.95], [0.12, 0, 0], 1, [0.45, 0.92], { arc: 0.5 });
  // alerón trasero → espalda alta
  const wg = new THREE.Group();
  put(wg, PL(sym([0, 0.16, 0.85, 0.14, 0.9, -0.12, 0, -0.16]), 0.05, 0.015, 'top'), C.k, 0, 0.28, 0);
  side((s) => { put(wg, BX(0.04, 0.3, 0.2, 0.01), C.k, s * 0.4, 0.1, 0.0); put(wg, PL([-0.18, 0, 0.18, 0, 0.12, 0.12, -0.14, 0.14], 0.03, 0.01, 'side'), C.o, s * 0.91, 0.3, 0); });
  m.part(wg, m.anchor(T, 0, 0.95, -0.4, 0, 0, 0, 0.72), [0, 1.08, -1.98], [0, 0, 0], 1, [0.5, 0.95], { arc: 0.8 });
  // ruedas con calipers naranja
  side((s, L) => {
    m.part(wheel(0.38, 0.32, { side: s, spokes: 10, caliper: C.o }), m.anchor(T, s * 0.46, 0.6, -0.32, 0, 0, 0, 0.8), [s * 0.94, 0.38, 1.38], [0, 0, 0], 1, [0.3, 0.8], { arc: 0.8 });
    m.part(wheel(0.4, 0.36, { side: s, spokes: 10, caliper: C.o }), m.anchor(B['knee' + L], s * 0.22, -0.36, -0.04, 0, 0, 0, 0.8), [s * 0.94, 0.4, -1.38], [0, 0, 0], 1, [0.25, 0.75], { arc: 0.5 });
  });
  // pontones laterales → antebrazos
  side((s, L) => {
    const sp = new THREE.Group();
    put(sp, PL([-0.6, 0, 0.6, 0, 0.5, 0.24, -0.55, 0.3], 0.16, 0.03, 'side'), C.w);
    put(sp, PL([-0.1, 0.05, 0.4, 0.05, 0.32, 0.18, -0.05, 0.2], 0.06, 0.01, 'side'), MAT.dark, s * 0.07, 0, 0);
    put(sp, BX(0.02, 0.03, 0.9, 0.005), C.o, s * 0.085, 0.27, 0);
    m.part(sp, m.anchor(B['el' + L], s * 0.15, -0.26, 0, -HPI, 0, 0, 0.55), [s * 1.0, 0.45, -0.35], [0, 0, 0], 1, [0.35, 0.85], { arc: 0.5 });
  });
  // zaga con escapes y difusor → espalda baja
  const re = new THREE.Group();
  put(re, BX(1.9, 0.42, 0.2, 0.05), C.k);
  put(re, BX(1.6, 0.05, 0.03, 0.01), MAT.tail, 0, 0.12, -0.11);
  for (const x of [-0.28, -0.12, 0.12, 0.28]) put(re, CY(0.055, 0.06, 0.12, 12), MAT.chrome, x, -0.08, -0.12, HPI, 0, 0);
  for (let i = 0; i < 5; i++) put(re, BX(0.025, 0.14, 0.3, 0.005), MAT.dark, -0.5 + i * 0.25, -0.2, -0.05);
  m.part(re, m.anchor(B.pelvis, 0, 0.02, -0.3, 0, 0, 0, 0.45), [0, 0.6, -2.18], [0, 0, 0], 1, [0.4, 0.9]);
  // carrocería exclusiva: piso, puertas, ancas, cofre
  {
    const v = vgroup(0, 0.55, 0);
    v.P(BX(1.8, 0.14, 4.1, 0.04), MAT.dark, 0, 0.3, 0);
    v.P(PL(sym([0, 0.45, 0.6, 0.45, 0.6, -0.45, 0, -0.45]), 0.08, 0.02, 'top'), C.s, 0, 0.8, 1.25, 0.16, 0, 0);
    side((s) => {
      v.P(PL([-0.95, 0.22, 0.95, 0.22, 0.9, 0.66, -0.9, 0.74], 0.1, 0.03, 'side'), C.w, s * 0.98, 0, 0);
      v.P(BX(0.02, 0.04, 1.6, 0.006), C.o, s * 1.04, 0.62, 0);
      v.P(PL([-0.72, -0.05, -0.62, 0.32, -0.25, 0.46, 0.5, 0.42, 0.7, 0.2, 0.7, -0.05, 0.47, -0.05, 0.38, 0.15, 0.2, 0.26, -0.2, 0.26, -0.38, 0.15, -0.47, -0.05], 0.4, 0.04, 'side'), C.w, s * 0.84, 0.6, -1.38);
    });
    m.part(v.g, m.anchor(B.pelvis, 0, 0, 0, 0, 0, 0, 0.04), [0, 0.55, 0], [0, 0, 0], 1, [0.35, 0.88]);
  }
  // ---- cabeza afilada con visor en V ----
  const H = B.head;
  put(H, PL(sym([0, 0.38, 0.12, 0.34, 0.2, 0.16, 0.16, 0.0, 0.07, -0.05, 0, -0.06]), 0.36, 0.03), C.w, 0, 0.04, -0.02);
  side((s) => put(H, BX(0.12, 0.03, 0.03, 0.006), C.eye, s * 0.06, 0.23, 0.17, 0, 0, s * 0.35));
  put(H, PL([-0.22, 0, 0.12, 0, 0.18, 0.05, -0.18, 0.16], 0.04, 0.012, 'side'), C.o, 0, 0.38, -0.04);
  side((s) => put(H, PL([0, 0, 0.07, 0.03, 0.08, 0.17, 0.0, 0.2], 0.2, 0.012), C.k, s * 0.14, 0.05, 0.05, 0, 0, 0, s, 1, 1));
  put(H, BX(0.1, 0.06, 0.05, 0.012), MAT.gun, 0, 0.08, 0.16);
  // ---- brazos y cañón integrado ----
  side((s, L) => {
    const S = B['sh' + L], E = B['el' + L];
    put(S, BX(0.24, 0.36, 0.26, 0.05), C.w, 0, -0.22, 0);
    put(S, BX(0.26, 0.05, 0.28, 0.012), C.k, 0, -0.08, 0);
    put(E, PL([-0.14, 0.06, 0.14, 0.06, 0.16, -0.42, -0.12, -0.5], 0.3, 0.03), C.w, 0, -0.04, 0.01, 0, 0, 0, s, 1, 1);
    put(E, BX(0.2, 0.06, 0.2, 0.02), C.o, 0, -0.48, 0.01);
  });
  const ac = new THREE.Group(); B.elR.add(ac); ac.position.set(0, -0.3, 0.17);
  put(ac, BX(0.16, 0.42, 0.14, 0.03), C.k);
  put(ac, CY(0.045, 0.05, 0.5, 12), MAT.chrome, 0, -0.42, 0.0);
  for (let i = 0; i < 3; i++) put(ac, CY(0.065, 0.065, 0.03, 14), C.core, 0, -0.3 - i * 0.09, 0.0);
  m.muzzles.push(m.anchor(ac, 0, -0.7, 0.0));
  // ---- piernas largas ----
  side((s, L) => {
    const Hp = B['hip' + L], K = B['knee' + L], An = B['ankle' + L];
    put(Hp, PL(sym([0, 0.3, 0.17, 0.28, 0.16, -0.26, 0, -0.32]), 0.32, 0.03), C.s, 0, -0.36, 0.05);
    put(K, PL(sym([0, 0.12, 0.11, 0.08, 0.09, -0.1, 0, -0.16]), 0.12, 0.025), C.o, 0, 0.02, 0.15);
    put(K, PL(sym([0, 0.34, 0.2, 0.3, 0.17, -0.3, 0, -0.36]), 0.34, 0.03), C.w, 0, -0.36, 0.02);
    put(K, BX(0.06, 0.5, 0.06, 0.015), C.k, 0, -0.36, 0.2);
    put(An, PL([-0.16, 0.04, -0.12, 0.16, 0.2, 0.18, 0.58, 0.06, 0.5, 0, -0.1, 0], 0.26, 0.025, 'side'), C.w, 0, -0.16, 0.0);
    put(An, BX(0.22, 0.05, 0.2, 0.01), C.k, 0, -0.14, -0.1);
  });
  foldStd(m, { pelvis: [0, 0.74, -0.1], compact: 0.6 });
  m.setFold('ankleL', { r: [1.3, 0, 0], a: 0.15, b: 0.5 }); m.setFold('ankleR', { r: [1.3, 0, 0], a: 0.15, b: 0.5 });
  m.thrusters = [new V3(0.22, 0.52, -2.32), new V3(-0.22, 0.52, -2.32)];
  m.finalize();
  return m;
}

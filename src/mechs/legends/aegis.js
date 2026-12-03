// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — AEGIS — Era Neon — tanque flotante
//  src/mechs/legends/aegis.js
// =====================================================================
import * as THREE from 'three';
import { BX, CY, PL, TOR, put, side, sym, vgroup } from '../../engine/geometry.js';
import { MAT, glow, paint } from '../../engine/materials.js';
import { HPI, V3 } from '../../engine/math.js';
import { Mech, foldStd, skeleton } from '../mech.js';

// ---------------------------------------------------------------------
//  AEGIS — Era Neón — tanque flotante (marfil / oro / acero / neón cian)
// ---------------------------------------------------------------------
export function buildAegis() {
  const m = new Mech('aegis');
  const C = {
    i: paint(0xd4cebf, { metal: 0.22, rough: 0.44, cc: 0.5, ccr: 0.2 }), au: paint(0xc9a046, { metal: 1, rough: 0.26, cc: 0.4 }), st: paint(0x55637a, { metal: 0.7, rough: 0.36 }),
    neon: glow(0x2fe4ff, 4), eye: glow(0x6ff2ff, 5.5), pad: glow(0x2fe4ff, 3.2),
  };
  const d = { hipH: 1.58, pelvisW: 0.5, hipX: 0.27, waistY: 0.24, torsoY: 0.2, chestH: 0.98, chestW: 1.1, chestD: 0.6, neckY: 0.98, headY: 0.08, shX: 0.84, shY: 0.8, upper: 0.52, fore: 0.52, thigh: 0.68, shin: 0.72, ankleH: 0.18, limbR: 0.11, footL: 0.66, footW: 0.36, hand: 1.05, waistR: 0.11 };
  const B = skeleton(m, d);
  m.twoHanded = true; m.gunSide = -1; m.robotH = 3.45; m.vehLen = 5.1; m.vehWid = 2.8; m.hoverH = 0.42; m.stepRate = 6.8; m.lean = 0.08;
  const T = B.torso;
  put(T, PL(sym([0, 0.24, 0.5, 0.24, 0.58, 0.04, 0.34, -0.12, 0, -0.08]), 0.52, 0.03), C.i, 0, 0.74, -0.03);
  put(T, PL(sym([0, 0.1, 0.18, 0.08, 0.2, -0.04, 0, -0.08]), 0.3, 0.02), C.au, 0, 0.96, 0.05);
  put(B.waist, TOR(0.18, 0.02, 6, 24), C.neon, 0, 0.12, 0, HPI, 0, 0);
  put(T, BX(0.62, 0.3, 0.44, 0.04), C.st, 0, 0.12, -0.02);
  for (let i = 0; i < 3; i++) put(T, BX(0.5, 0.05, 0.05, 0.012), C.i, 0, 0.02 + i * 0.09, 0.22);
  put(T, PL(sym([0, 0.46, 0.5, 0.42, 0.55, -0.08, 0.3, -0.42, 0, -0.46]), 0.08, 0.025), C.i, 0, 0.5, -0.3);
  side((s) => put(T, BX(0.02, 0.6, 0.02, 0.004), C.neon, s * 0.42, 0.42, -0.35));
  // pecho en V → proa del casco
  const hf = new THREE.Group();
  side((s) => {
    put(hf, PL([0, 0.42, 0.58, 0.36, 0.62, 0.12, 0.1, -0.46, 0, -0.5], 0.12, 0.03), C.i, 0, 0, 0, 0, s * 0.25, 0, s, 1, 1);
    put(hf, BX(0.46, 0.025, 0.02, 0.005), C.neon, s * 0.3, 0.3, 0.0, 0, s * 0.25, -s * 0.1);
  });
  put(hf, PL(sym([0, 0.06, 0.16, -0.06, 0.16, -0.12, 0, 0.0]), 0.06, 0.01), C.au, 0, -0.36, 0.07);
  m.part(hf, m.anchor(T, 0, 0.5, 0.34, 0, 0, 0, 0.82), [0, 1.0, 2.25], [-0.75, 0, 0], 1, [0.38, 0.88], { arc: 0.6 });
  // escudo cometa → techo blindado
  const sd = new THREE.Group();
  put(sd, PL(sym([0, 0.62, 0.34, 0.5, 0.4, 0.1, 0.22, -0.4, 0, -0.66]), 0.1, 0.035), C.au);
  put(sd, PL(sym([0, 0.52, 0.28, 0.42, 0.33, 0.1, 0.18, -0.33, 0, -0.56]), 0.04, 0.01), C.i, 0, 0, 0.06);
  put(sd, BX(0.03, 0.8, 0.02, 0.006), C.neon, 0, 0, 0.085);
  put(sd, BX(0.4, 0.03, 0.02, 0.006), C.neon, 0, 0.18, 0.085);
  m.part(sd, m.anchor(B.elL, 0.22, -0.3, 0, 0, HPI, 0, 0.8), [0, 1.68, -0.75], [-HPI, 0, 0], 1, [0.42, 0.9], { arc: 0.9 });
  // cañón gemelo → torreta
  const tc = new THREE.Group();
  put(tc, BX(0.3, 0.2, 0.62, 0.04), C.st);
  put(tc, BX(0.32, 0.04, 0.64, 0.01), C.au, 0, 0.12, 0);
  side((s) => {
    put(tc, CY(0.045, 0.05, 0.8, 12), MAT.chrome, s * 0.08, 0, 0.62, HPI, 0, 0);
    put(tc, CY(0.07, 0.07, 0.06, 14), C.neon, s * 0.08, 0, 0.36, HPI, 0, 0);
    m.muzzles.push(m.anchor(tc, s * 0.08, 0, 1.04));
  });
  put(tc, BX(0.06, 0.04, 0.5, 0.01), C.neon, 0.16, 0.02, 0);
  m.part(tc, m.anchor(B.handR, 0, -0.1, 0.1, HPI, 0, 0, 0.8), [0, 2.02, 0.75], [0, 0, 0], 1, [0.42, 0.9], { arc: 0.7 });
  // torreta → mochila
  const tu = new THREE.Group();
  put(tu, PL([-0.7, 0, 0.5, 0, 0.7, 0.18, 0.4, 0.4, -0.6, 0.4, -0.75, 0.2], 1.3, 0.04, 'side'), C.i, 0, -0.2, 0);
  put(tu, BX(1.32, 0.03, 0.03, 0.006), C.neon, 0, 0.0, 0.6);
  put(tu, BX(1.34, 0.06, 0.5, 0.015), C.au, 0, -0.2, -0.3);
  put(tu, BX(0.16, 0.1, 0.12, 0.02), C.st, 0.4, 0.24, 0.1);
  put(tu, BX(0.12, 0.04, 0.02, 0.005), C.eye, 0.4, 0.25, 0.17);
  m.part(tu, m.anchor(T, 0, 0.56, -0.46, 0, 0, 0, 0.72), [0, 1.78, -0.2], [0, 0, 0], 1, [0.4, 0.9], { arc: 0.8 });
  // propulsores de levitación (suelas y espalda)
  const pad = () => { const g = new THREE.Group(); put(g, CY(0.32, 0.36, 0.12, 20), C.st); put(g, CY(0.26, 0.26, 0.02, 20), C.pad, 0, -0.065, 0); put(g, TOR(0.34, 0.025, 6, 24), C.au, 0, 0.02, 0, HPI, 0, 0); return g; };
  side((s, L) => {
    m.part(pad(), m.anchor(B['ankle' + L], 0, -0.17, 0.08, 0, 0, 0, 0.55), [s * 1.0, 0.36, 1.55], [0, 0, 0], 1, [0.3, 0.8], { arc: 0.5 });
    m.part(pad(), m.anchor(T, s * 0.32, 0.25, -0.38, HPI, 0, 0, 0.45), [s * 1.0, 0.36, -1.6], [0, 0, 0], 1, [0.35, 0.85], { arc: 0.6 });
  });
  // placas laterales → hombreras largas en punta
  side((s, L) => {
    const sp = new THREE.Group();
    put(sp, PL([-2.1, 0.0, 1.7, 0.0, 2.05, 0.28, 1.6, 0.62, -1.9, 0.62, -2.25, 0.3], 0.14, 0.04, 'side'), C.i, 0, -0.31, 0);
    put(sp, BX(0.03, 0.03, 3.6, 0.006), C.neon, s * 0.075, 0.0, 0);
    put(sp, BX(0.05, 0.08, 3.8, 0.015), C.au, s * 0.06, 0.24, 0);
    m.part(sp, m.anchor(B['sh' + L], s * 0.18, 0.2, -0.12, 0.3, 0, s * 0.18, 0.21), [s * 1.32, 1.05, 0], [0, 0, 0], 1, [0.35, 0.85], { arc: 0.6 });
  });
  // toberas traseras → pantorrillas
  side((s, L) => {
    const th = new THREE.Group();
    put(th, CY(0.16, 0.2, 0.36, 16), C.st, 0, 0, 0, HPI, 0, 0);
    put(th, CY(0.13, 0.13, 0.02, 16), C.pad, 0, 0, -0.19, HPI, 0, 0);
    put(th, TOR(0.18, 0.02, 6, 20), C.au, 0, 0, -0.17);
    m.part(th, m.anchor(B['knee' + L], 0, -0.4, -0.28, 0, 0, 0, 0.75), [s * 0.6, 1.0, -2.55], [0, 0, 0], 1, [0.35, 0.85]);
  });
  // núcleo del casco
  {
    const v = vgroup(0, 1.0, 0);
    v.P(PL([-2.45, 0.55, 2.0, 0.55, 2.4, 0.85, 1.9, 1.55, -2.3, 1.55, -2.55, 1.0], 2.3, 0.05, 'side'), C.st, 0, 0, 0);
    v.P(BX(2.2, 0.03, 0.03, 0.006), C.neon, 0, 0.6, 2.05);
    v.P(BX(1.8, 0.04, 3.6, 0.01), C.pad, 0, 0.53, 0);
    side((s) => v.P(BX(0.03, 0.03, 3.8, 0.006), C.neon, s * 1.16, 1.5, -0.2));
    v.P(BX(1.6, 0.04, 1.2, 0.01), MAT.vent, 0, 1.56, -1.6);
    m.part(v.g, m.anchor(T, 0, 0.3, 0, 0, 0, 0, 0.04), [0, 1.0, 0], [0, 0, 0], 1, [0.35, 0.88]);
  }
  // ---- cabeza de caballero sin nariz ----
  const H = B.head;
  put(H, PL(sym([0, 0.4, 0.14, 0.38, 0.21, 0.2, 0.19, 0.02, 0.1, -0.06, 0, -0.07]), 0.38, 0.03), C.i, 0, 0.04, -0.02);
  put(H, PL(sym([0, 0.18, 0.13, 0.16, 0.15, 0.0, 0.08, -0.07, 0, -0.08]), 0.06, 0.015), C.st, 0, 0.06, 0.17);
  put(H, BX(0.26, 0.032, 0.03, 0.006), C.eye, 0, 0.22, 0.2);
  side((s) => put(H, PL([0, 0, -0.1, 0.02, -0.3, 0.2, -0.26, 0.24, -0.02, 0.12], 0.03, 0.01, 'side'), C.au, s * 0.21, 0.22, -0.02, 0, 0, s * 0.15));
  // ---- brazos ----
  side((s, L) => {
    const S = B['sh' + L], E = B['el' + L];
    put(S, BX(0.46, 0.34, 0.5, 0.05), C.i, s * 0.08, 0.06, 0);
    put(S, BX(0.48, 0.04, 0.52, 0.01), C.au, s * 0.08, -0.1, 0);
    put(S, BX(0.26, 0.38, 0.28, 0.04), C.i, 0, -0.26, 0);
    put(E, PL([-0.15, 0.06, 0.15, 0.06, 0.17, -0.44, -0.13, -0.5], 0.32, 0.03), C.st, 0, -0.04, 0.01, 0, 0, 0, s, 1, 1);
    put(E, BX(0.02, 0.36, 0.02, 0.005), C.neon, s * 0.17, -0.22, 0.12);
  });
  // ---- piernas ----
  side((s, L) => {
    const Hp = B['hip' + L], K = B['knee' + L], An = B['ankle' + L];
    put(Hp, PL(sym([0, 0.28, 0.18, 0.26, 0.17, -0.24, 0, -0.3]), 0.36, 0.03), C.i, 0, -0.34, 0.04);
    put(Hp, BX(0.03, 0.44, 0.03, 0.006), C.au, s * 0.19, -0.34, 0.12);
    put(K, PL(sym([0, 0.14, 0.12, 0.06, 0.08, -0.14, 0, -0.2]), 0.14, 0.03), C.st, 0, 0.02, 0.17);
    put(K, PL(sym([0, 0.34, 0.22, 0.3, 0.2, -0.3, 0, -0.36]), 0.38, 0.03), C.i, 0, -0.38, 0.02);
    put(K, BX(0.02, 0.5, 0.02, 0.005), C.neon, s * 0.12, -0.38, 0.22);
    put(An, BX(0.34, 0.18, 0.62, 0.05), C.i, 0, -0.09, 0.1);
    put(An, BX(0.36, 0.04, 0.3, 0.01), C.au, 0, -0.02, 0.24);
  });
  foldStd(m, { pelvis: [0, 1.05, -0.2], compact: 0.72 });
  m.thrusters = [new V3(0.6, 1.0, -2.75), new V3(-0.6, 1.0, -2.75)];
  m.finalize();
  return m;
}

// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — Escena del hangar: iluminacion de estudio y plataforma giratoria
//  src/world/hangar.js
// =====================================================================
import * as THREE from 'three';
import { bake } from '../engine/bake.js';
import { Particles } from '../engine/fx/pools.js';
import { BX, CY, TOR, put } from '../engine/geometry.js';
import { MAT, glow, paint } from '../engine/materials.js';
import { HPI, PI, TAU } from '../engine/math.js';
import { ENV } from '../engine/renderer.js';
import { TEX } from '../engine/textures.js';
import { ERAS } from '../mechs/legends.js';

// ---------------------------------------------------------------------
export const HANGAR = { strips: null };
export function buildHangar() {
  const sc = new THREE.Scene(); HANGAR.scene = sc;
  sc.background = new THREE.Color(0x06080c);
  sc.fog = new THREE.Fog(0x06080c, 18, 46);
  sc.environment = ENV;
  HANGAR.cam = new THREE.PerspectiveCamera(36, innerWidth / innerHeight, 0.1, 150);
  HANGAR.pcam = new THREE.PerspectiveCamera(24, 1, 0.1, 60);
  const ft = TEX.floor.clone(), fe = TEX.floorE.clone(), fb = TEX.floorB.clone();
  for (const t of [ft, fe, fb]) { t.repeat.set(5, 5); t.needsUpdate = true; }
  const fm = new THREE.MeshStandardMaterial({ map: ft, bumpMap: fb, bumpScale: 1, emissiveMap: fe, emissive: 0x2fe4ff, emissiveIntensity: 0.22, metalness: 0.7, roughness: 0.36, envMapIntensity: 0.5 });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(34, 64), fm); floor.rotation.x = -HPI; floor.receiveShadow = true; sc.add(floor);
  const base = new THREE.Group(); sc.add(base);
  put(base, CY(3.6, 3.9, 0.28, 64), MAT.gun, 0, 0.14, 0);
  HANGAR.ringMat = glow(0xff8a2b, 3);
  put(base, TOR(3.52, 0.05, 6, 128), HANGAR.ringMat, 0, 0.29, 0, HPI, 0, 0);
  bake(base);
  const tt = new THREE.Group(); sc.add(tt); HANGAR.tt = tt;
  const plate = new THREE.Group(); tt.add(plate);
  put(plate, CY(3.32, 3.32, 0.06, 64), paint(0x2a3038, { metal: 0.9, rough: 0.25, cc: 0.6 }), 0, 0.31, 0);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; put(plate, BX(0.06, 0.02, 1.0, 0.005), HANGAR.ringMat, Math.cos(a) * 2.7, 0.345, Math.sin(a) * 2.7, 0, -a + HPI, 0); }
  put(plate, TOR(2.2, 0.02, 6, 96), HANGAR.ringMat, 0, 0.345, 0, HPI, 0, 0);
  bake(plate);
  const slot = new THREE.Group(); slot.position.y = 0.34; tt.add(slot); HANGAR.slot = slot;
  // fondo: compuertas del hangar
  HANGAR.stripMat = glow(0xff8a2b, 2.4);
  const wall = new THREE.Group();
  for (let i = 0; i < 11; i++) {
    const a = -PI * 0.78 + i * (PI * 0.56 / 10) - PI * 0.5 + PI * 0.5, r = 15;
    const g = new THREE.Group(); g.position.set(Math.sin(a) * r, 0, -Math.cos(a) * r); g.rotation.y = -a;
    put(g, BX(3.9, 11, 0.6, 0.1), MAT.gun, 0, 5.5, 0);
    put(g, BX(3.2, 9.5, 0.3, 0.06), MAT.dark, 0, 5.4, 0.3);
    put(g, BX(0.1, 8.8, 0.06, 0.02), HANGAR.stripMat, 1.55, 5.4, 0.48);
    put(g, BX(2.6, 0.08, 0.06, 0.02), HANGAR.stripMat, 0, 9.6, 0.48);
    for (let k = 0; k < 4; k++) put(g, BX(2.4, 0.5, 0.12, 0.03), MAT.vent, 0, 1.4 + k * 2.1, 0.42);
    wall.add(g);
  }
  bake(wall); sc.add(wall);
  const truss = new THREE.Group();
  put(truss, TOR(7, 0.18, 6, 64), MAT.gun, 0, 9.5, 0, HPI, 0, 0);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; put(truss, CY(0.35, 0.45, 0.5, 14), MAT.gun, Math.cos(a) * 7, 9.2, Math.sin(a) * 7); put(truss, CY(0.3, 0.3, 0.04, 14), MAT.lamp, Math.cos(a) * 7, 8.94, Math.sin(a) * 7); }
  bake(truss); sc.add(truss);
  sc.add(new THREE.HemisphereLight(0x9fb8ff, 0x0b0b12, 0.45));
  const key = new THREE.DirectionalLight(0xffffff, 1.7); key.position.set(4, 10, 7); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); const kc = key.shadow.camera; kc.left = -6; kc.right = 6; kc.top = 6; kc.bottom = -6; kc.near = 1; kc.far = 30;
  key.shadow.bias = -0.0004; key.shadow.normalBias = 0.03;
  sc.add(key);
  HANGAR.rimA = new THREE.PointLight(0xff8a2b, 28, 30, 2); HANGAR.rimA.position.set(-5, 4, -4); sc.add(HANGAR.rimA);
  HANGAR.rimB = new THREE.PointLight(0x88aaff, 20, 30, 2); HANGAR.rimB.position.set(5.5, 3.2, -5); sc.add(HANGAR.rimB);
  HANGAR.flash = new THREE.PointLight(0xffffff, 0, 16, 2); HANGAR.flash.position.set(0, 2, 2); sc.add(HANGAR.flash);
  HANGAR.fx = new Particles(sc, 500, true);
}
export function setHangarEra(eraId) {
  const e = ERAS.find((x) => x.id === eraId);
  HANGAR.ringMat.emissive.setHex(e.hex);
  HANGAR.stripMat.emissive.setHex(e.hex);
  HANGAR.rimA.color.setHex(e.hex);
}

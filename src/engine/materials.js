// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — Materiales compartidos y cache de pinturas
//  src/engine/materials.js
// =====================================================================
import * as THREE from 'three';
import { TEX } from './textures.js';

// ---------------- materiales compartidos ----------------
export const MAT = {};
const _paintCache = new Map();
export function paint(hex, o = {}) {
  const key = hex + '|' + JSON.stringify(o, (k, v) => (v && v.isTexture ? v.uuid : v));
  if (_paintCache.has(key)) return _paintCache.get(key);
  const m = new THREE.MeshPhysicalMaterial({
    color: hex,
    metalness: o.metal ?? 0.5,
    roughness: o.rough ?? 0.3,
    clearcoat: o.cc ?? 1,
    clearcoatRoughness: o.ccr ?? 0.07,
    map: o.map || null,
    bumpMap: o.bump === false ? null : (o.bumpMap || TEX.panel),
    bumpScale: o.bumpScale ?? 0.6,
    envMapIntensity: o.env ?? 0.75,
    iridescence: o.irid ?? 0,
    iridescenceIOR: 1.35,
  });
  _paintCache.set(key, m);
  return m;
}
export function glow(hex, k = 3) {
  k *= 0.7;
  const m = new THREE.MeshStandardMaterial({ color: 0x050505, emissive: hex, emissiveIntensity: k, roughness: 0.35, metalness: 0 });
  m.userData.noShadow = true;
  m.userData.baseK = k;
  return m;
}
export function additive(hex, opacity = 1, tex = null) {
  return new THREE.MeshBasicMaterial({ color: hex, map: tex, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
}
export function initMaterials() {
  MAT.chrome = new THREE.MeshPhysicalMaterial({ color: 0xf2f5f8, metalness: 1, roughness: 0.07, envMapIntensity: 1.35 });
  MAT.chromeDark = new THREE.MeshPhysicalMaterial({ color: 0x9aa3ad, metalness: 1, roughness: 0.18, envMapIntensity: 1.1 });
  MAT.gun = new THREE.MeshStandardMaterial({ color: 0x2f343b, metalness: 0.85, roughness: 0.42, bumpMap: TEX.panelFine, bumpScale: 0.7, envMapIntensity: 0.85 });
  MAT.dark = new THREE.MeshStandardMaterial({ color: 0x15181c, metalness: 0.7, roughness: 0.5, envMapIntensity: 0.6 });
  MAT.joint = new THREE.MeshStandardMaterial({ color: 0x3d434b, metalness: 0.9, roughness: 0.3, envMapIntensity: 1.0 });
  MAT.rubber = new THREE.MeshStandardMaterial({ color: 0x161616, metalness: 0, roughness: 0.86, bumpMap: TEX.tread, bumpScale: 1.6, envMapIntensity: 0.35 });
  MAT.glass = new THREE.MeshPhysicalMaterial({ color: 0x143a68, metalness: 0.45, roughness: 0.03, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 2.2 });
  MAT.vent = new THREE.MeshStandardMaterial({ color: 0x8c949e, map: TEX.vent, metalness: 0.75, roughness: 0.42, bumpMap: TEX.ventBump, bumpScale: 1.2 });
  MAT.lamp = glow(0xf4f8ff, 4);
  MAT.tail = glow(0xff2030, 3.5);
  MAT.amber = glow(0xffa21e, 3.2);
  MAT.hit = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
}

// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — Utilidades de matematicas, interpolacion y almacenamiento local
//  src/engine/math.js
// =====================================================================
import * as THREE from 'three';

export const V3 = THREE.Vector3, QT = THREE.Quaternion, EU = THREE.Euler, M4 = THREE.Matrix4;
export const TAU = Math.PI * 2, PI = Math.PI, HPI = Math.PI / 2;
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export const rand = (a = 0, b = 1) => a + Math.random() * (b - a);
export const randi = (a, b) => Math.floor(rand(a, b + 1));
export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
export const smooth = (t) => t * t * (3 - 2 * t);
export const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const angWrap = (a) => { a = (a + PI) % TAU; if (a < 0) a += TAU; return a - PI; };
export const angDiff = (a, b) => angWrap(b - a);
export const dampAngle = (a, b, k, dt) => a + angDiff(a, b) * (1 - Math.exp(-k * dt));
export const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* almacenamiento no disponible */ } }
};

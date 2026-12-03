// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — Renderizador WebGL, calidad adaptativa, entorno PBR y post-proceso
//  src/engine/renderer.js
// =====================================================================
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { store } from './math.js';

export const IS_TOUCH = !!(window.matchMedia && matchMedia('(hover: none) and (pointer: coarse)').matches);
export const Q = { bloom: !IS_TOUCH, shadowSize: IS_TOUCH ? 1024 : 2048, enemyShadows: !IS_TOUCH, dpr: Math.min(window.devicePixelRatio || 1, IS_TOUCH ? 1.5 : 2) };
(function loadQuality() {
  const q = store.get('ironshift.quality', null);
  if (q === 'low') { Q.bloom = false; Q.enemyShadows = false; Q.dpr = Math.min(window.devicePixelRatio || 1, 1.25); }
  if (q === 'high') { Q.bloom = true; Q.enemyShadows = true; Q.dpr = Math.min(window.devicePixelRatio || 1, 2); }
  Q.level = q || (IS_TOUCH ? 'low' : 'high');
})();

let FATAL_SHOWN = false;
export function fatal(msg) {
  FATAL_SHOWN = true;
  const ld = document.getElementById('loading');
  if (ld) ld.classList.add('on');
  const e = document.getElementById('ldErr');
  if (e) { e.style.display = 'block'; e.textContent = msg; }
  const t = document.getElementById('ldText');
  if (t) t.textContent = 'Error';
}
window.addEventListener('error', (ev) => { if (!window.__ironReady && !FATAL_SHOWN) fatal('No se pudo iniciar: ' + (ev.message || 'error desconocido')); });
function webglAvailable() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; }
}
if (!webglAvailable()) {
  fatal('Este navegador no tiene WebGL activado, así que no puede mostrar el juego en 3D. Ábrelo en Chrome, Edge o Firefox con la aceleración por hardware activada, o desde tu celular.');
  throw new Error('WebGL no disponible');
}

export const canvas = document.getElementById('gl');
export let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
} catch (err) {
  fatal('Tu navegador no pudo crear un contexto WebGL. Activa la aceleración por hardware o prueba otro navegador.');
  throw err;
}
renderer.setPixelRatio(Q.dpr);
renderer.setSize(innerWidth, innerHeight, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.8;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
export const MAX_ANISO = Math.min(8, renderer.capabilities.getMaxAnisotropy());

export let ENV = null;
export function initEnvironment() {
  const pm = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment(renderer);
  ENV = pm.fromScene(room, 0.04).texture;
  if (room.dispose) room.dispose();
  pm.dispose();
}

// ---------------- post-proceso (bloom) ----------------
let composer = null, rpass = null, bloomPass = null;
function initComposer() {
  if (composer) return;
  const size = new THREE.Vector2();
  renderer.getDrawingBufferSize(size);
  const rt = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples: 4 });
  composer = new EffectComposer(renderer, rt);
  composer.setPixelRatio(renderer.getPixelRatio());
  composer.setSize(innerWidth, innerHeight);
  rpass = new RenderPass(new THREE.Scene(), new THREE.PerspectiveCamera());
  composer.addPass(rpass);
  bloomPass = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.32, 0.35, 1.2);
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());
}
export function draw(scene, cam) {
  if (Q.bloom) {
    initComposer();
    rpass.scene = scene; rpass.camera = cam;
    composer.render();
  } else {
    renderer.render(scene, cam);
  }
}
export function resizeRenderer() {
  renderer.setPixelRatio(Q.dpr);
  renderer.setSize(innerWidth, innerHeight, false);
  if (composer) { composer.setPixelRatio(Q.dpr); composer.setSize(innerWidth, innerHeight); }
}

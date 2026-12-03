// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — Arena orbital de Ferrum: suelo, barreras, estructuras y cielo
//  src/world/arena.js
// =====================================================================
import * as THREE from 'three';
import { bake } from '../engine/bake.js';
import { initFX } from '../engine/fx/effects.js';
import { _d3 } from '../engine/fx/pools.js';
import { BX, CY, SP, TOR, put, side } from '../engine/geometry.js';
import { MAT, additive, glow, paint } from '../engine/materials.js';
import { HPI, PI, TAU, rand } from '../engine/math.js';
import { ENV, Q } from '../engine/renderer.js';
import { TEX, ctex, cv } from '../engine/textures.js';

export const ARENA = { R: 30, pillars: [], gates: [], scene: null, t: 0, holo: [], spires: [] };

export function buildArena() {
  const sc = new THREE.Scene(); ARENA.scene = sc;
  sc.background = new THREE.Color(0x070a10);
  sc.fog = new THREE.Fog(0x0b1019, 62, 240);
  sc.environment = ENV;
  // cielo
  const sky = new THREE.Mesh(new THREE.SphereGeometry(480, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: { cTop: { value: new THREE.Color(0x03050a) }, cMid: { value: new THREE.Color(0x172646) }, cBot: { value: new THREE.Color(0x2c1730) } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 cTop; uniform vec3 cMid; uniform vec3 cBot; varying vec3 vP;
void main(){
  float h = vP.y;
  vec3 c = h > 0.0 ? mix(cMid, cTop, smoothstep(0.0, 0.6, h)) : mix(cMid, cBot, smoothstep(0.0, -0.25, h));
  gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
  }));
  sky.renderOrder = -10; sc.add(sky);
  const sp = [];
  for (let i = 0; i < 700; i++) { const a = rand(0, TAU), y = rand(0.06, 1), r = Math.sqrt(1 - y * y); sp.push(Math.cos(a) * r * 450, y * 450, Math.sin(a) * r * 450); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  sc.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xbfd8ff, size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.85, depthWrite: false })));
  // planeta
  const [pc, pg] = cv(512, 256);
  for (let y = 0; y < 256; y++) {
    const t = y / 256, n = Math.sin(t * 38) * 0.5 + Math.sin(t * 91 + 1.3) * 0.3;
    const r = 70 + 90 * t + n * 30, g = 40 + 40 * t + n * 18, b = 70 + 20 * (1 - t) + n * 12;
    pg.fillStyle = `rgb(${r | 0},${g | 0},${b | 0})`; pg.fillRect(0, y, 512, 1);
  }
  const planet = new THREE.Mesh(new THREE.SphereGeometry(70, 48, 32), new THREE.MeshStandardMaterial({ map: ctex(pc, true), roughness: 1, metalness: 0, emissive: 0x1a0a14, emissiveIntensity: 0.8, envMapIntensity: 0, fog: false }));
  planet.position.set(-190, 92, -330); planet.rotation.z = 0.35; sc.add(planet);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, color: 0x8a5aa8, blending: THREE.AdditiveBlending, transparent: true, opacity: 0.5, fog: false, depthWrite: false }));
  halo.scale.setScalar(240); halo.position.copy(planet.position); sc.add(halo);
  // suelo con rejilla energética
  const floorMat = new THREE.MeshStandardMaterial({ map: TEX.floor, bumpMap: TEX.floorB, bumpScale: 1.2, emissiveMap: TEX.floorE, emissive: 0x4fe6ff, emissiveIntensity: 0.3, metalness: 0.65, roughness: 0.42, envMapIntensity: 0.45 });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(ARENA.R + 4, 96), floorMat);
  floor.rotation.x = -HPI; floor.receiveShadow = true; sc.add(floor);
  ARENA.floorMat = floorMat;
  const emb = new THREE.Mesh(new THREE.PlaneGeometry(15, 15), additive(0x6fe8ff, 0.32, TEX.emblem));
  emb.rotation.x = -HPI; emb.position.y = 0.03; emb.renderOrder = 1; sc.add(emb);
  for (const r of [10, 20]) { const ring = new THREE.Mesh(new THREE.RingGeometry(r - 0.06, r + 0.06, 128), additive(0x4fe6ff, 0.28)); ring.rotation.x = -HPI; ring.position.y = 0.025; sc.add(ring); }
  const rimMat = new THREE.MeshStandardMaterial({ color: 0x161b23, metalness: 0.7, roughness: 0.5, bumpMap: TEX.panel, bumpScale: 0.8, envMapIntensity: 0.4 });
  const rim = new THREE.Mesh(new THREE.RingGeometry(ARENA.R + 3.9, ARENA.R + 18, 96, 1), rimMat);
  rim.rotation.x = -HPI; rim.position.y = -0.03; rim.receiveShadow = true; sc.add(rim);
  const lip = new THREE.Mesh(new THREE.CylinderGeometry(ARENA.R + 18, ARENA.R + 18, 3, 96, 1, true), new THREE.MeshStandardMaterial({ color: 0x0e1218, metalness: 0.6, roughness: 0.6, side: THREE.DoubleSide }));
  lip.position.y = -1.5; sc.add(lip);
  // emisores y barrera de contención de plasma
  const N = 40;
  const postG = BX(0.7, 1.7, 0.7, 0.08), capG = BX(0.5, 0.16, 0.5, 0.03);
  const posts = new THREE.InstancedMesh(postG, MAT.gun, N), caps = new THREE.InstancedMesh(capG, glow(0x4fe6ff, 3), N);
  for (let i = 0; i < N; i++) {
    const a = i / N * TAU; _d3.position.set(Math.cos(a) * (ARENA.R + 0.6), 0.85, Math.sin(a) * (ARENA.R + 0.6)); _d3.rotation.set(0, -a, 0); _d3.scale.setScalar(1); _d3.updateMatrix();
    posts.setMatrixAt(i, _d3.matrix);
    _d3.position.y = 1.78; _d3.updateMatrix(); caps.setMatrixAt(i, _d3.matrix);
  }
  posts.castShadow = true; posts.receiveShadow = true; sc.add(posts); sc.add(caps);
  ARENA.barrierMat = additive(0xffffff, 0.6, TEX.barrier);
  const barrier = new THREE.Mesh(new THREE.CylinderGeometry(ARENA.R + 0.45, ARENA.R + 0.45, 3.2, 128, 1, true), ARENA.barrierMat);
  barrier.position.y = 1.6; barrier.renderOrder = 6; sc.add(barrier);
  // pilares hexagonales de cobertura
  const colMat = paint(0x1d2229, { metal: 0.8, rough: 0.38, bumpScale: 0.9, cc: 0.3 });
  const trim = paint(0xb88a3a, { metal: 1, rough: 0.3, cc: 0.4 });
  const pglow = glow(0x4fe6ff, 3.2);
  for (let i = 0; i < 6; i++) {
    const a = i * TAU / 6 + PI / 6, x = Math.cos(a) * 15, z = Math.sin(a) * 15;
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rand(0, 1);
    put(g, CY(2.6, 2.85, 0.6, 6), MAT.gun, 0, 0.3, 0);
    put(g, CY(1.9, 1.9, 4.2, 6), colMat, 0, 2.7, 0);
    put(g, CY(2.02, 2.02, 0.3, 6), trim, 0, 1.55, 0);
    put(g, CY(2.02, 2.02, 0.3, 6), trim, 0, 3.95, 0);
    put(g, CY(2.25, 1.95, 0.5, 6), MAT.gun, 0, 5.05, 0);
    for (let k = 0; k < 6; k += 2) {
      const f = PI / 6 + k * PI / 3, r = 1.9 * Math.cos(PI / 6) + 0.02;
      put(g, BX(0.14, 1.9, 0.06, 0.01), pglow, Math.sin(f) * r, 2.75, Math.cos(f) * r, 0, f, 0);
      put(g, BX(0.5, 0.5, 0.08, 0.02), MAT.vent, Math.sin(f + PI / 3) * r, 2.75, Math.cos(f + PI / 3) * r, 0, f + PI / 3, 0);
    }
    put(g, TOR(2.05, 0.06, 6, 6), pglow, 0, 5.32, 0, HPI, 0, PI / 6);
    bake(g);
    sc.add(g);
    const holo = new THREE.Mesh(TOR(1.2, 0.03, 4, 40), additive(0x6fe8ff, 0.7));
    holo.position.set(x, 6.4, z); holo.rotation.x = HPI; sc.add(holo); ARENA.holo.push(holo);
    ARENA.pillars.push({ x, z, r: 2.25, h: 5.3 });
  }
  // portales de llegada enemiga
  const gateMat = glow(0xff2a50, 3.2);
  for (let i = 0; i < 4; i++) {
    const a = PI / 4 + i * HPI, cx = Math.cos(a), cz = Math.sin(a);
    const g = new THREE.Group(); g.position.set(cx * (ARENA.R + 2.6), 0, cz * (ARENA.R + 2.6)); g.rotation.y = -a + HPI;
    side((s) => { put(g, BX(1.0, 5.2, 1.0, 0.08), MAT.gun, s * 2.8, 2.6, 0); put(g, BX(0.12, 4.6, 0.12, 0.02), gateMat, s * 2.25, 2.6, 0.45); });
    put(g, BX(6.6, 0.8, 1.1, 0.08), MAT.gun, 0, 5.4, 0);
    put(g, BX(4.6, 0.12, 0.12, 0.02), gateMat, 0, 4.9, 0.45);
    bake(g); sc.add(g);
    ARENA.gates.push({ x: cx * (ARENA.R - 3.2), z: cz * (ARENA.R - 3.2), a });
  }
  // horizonte industrial
  const towerMat = new THREE.MeshStandardMaterial({ map: TEX.win, emissiveMap: TEX.winE, emissive: 0xffffff, emissiveIntensity: 1.25, roughness: 0.7, metalness: 0.4, envMapIntensity: 0.3 });
  const NT = 90, towers = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), towerMat, NT);
  for (let i = 0; i < NT; i++) {
    const a = rand(0, TAU), r = rand(78, 195), h = rand(14, 80), w = rand(6, 15);
    _d3.position.set(Math.cos(a) * r, h / 2 - 2, Math.sin(a) * r); _d3.rotation.set(0, rand(0, PI), 0); _d3.scale.set(w, h, w * rand(0.7, 1.3)); _d3.updateMatrix();
    towers.setMatrixAt(i, _d3.matrix);
  }
  sc.add(towers);
  const coolMat = paint(0x232830, { metal: 0.5, rough: 0.7, cc: 0 });
  const coolG = new THREE.LatheGeometry(Array.from({ length: 12 }, (_, k) => { const y = k / 11 * 46; return new THREE.Vector2(13 - 5.5 * Math.sin(PI * y / 46) + (k === 11 ? 1 : 0), y); }), 32);
  for (let i = 0; i < 4; i++) {
    const a = i * HPI + 0.6, ct = new THREE.Mesh(coolG, coolMat); ct.position.set(Math.cos(a) * 128, -2, Math.sin(a) * 128); sc.add(ct);
    const rr = new THREE.Mesh(TOR(13.6, 0.35, 6, 48), glow(0xff8a3a, 2.5)); rr.rotation.x = HPI; rr.position.set(ct.position.x, 44, ct.position.z); sc.add(rr);
  }
  const spireMat = glow(0xff2030, 4);
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * TAU + 0.3, r = rand(60, 90);
    const s = new THREE.Mesh(CY(0.5, 3.2, 62, 8), MAT.gun); s.position.set(Math.cos(a) * r, 29, Math.sin(a) * r); sc.add(s);
    const l = new THREE.Mesh(SP(1.1, 10, 8), spireMat); l.position.set(s.position.x, 61, s.position.z); sc.add(l);
  }
  ARENA.spireMat = spireMat;
  // luces
  sc.add(new THREE.HemisphereLight(0x8fb4ff, 0x1a1012, 0.6));
  const sun = new THREE.DirectionalLight(0xfff1dc, 2.2);
  sun.position.set(18, 34, 14); sun.castShadow = true;
  sun.shadow.mapSize.set(Q.shadowSize, Q.shadowSize);
  const scam = sun.shadow.camera; scam.left = -27; scam.right = 27; scam.top = 27; scam.bottom = -27; scam.near = 1; scam.far = 95;
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.035;
  sc.add(sun); sc.add(sun.target); ARENA.sun = sun;
  const rimL = new THREE.DirectionalLight(0x58d8ff, 0.9); rimL.position.set(-20, 12, -24); sc.add(rimL);
  ARENA.muzzleLight = new THREE.PointLight(0xffd080, 0, 11, 2); sc.add(ARENA.muzzleLight);
  initFX(sc);
}
export function updateArena(dt) {
  ARENA.t += dt;
  const t = ARENA.t;
  TEX.barrier.offset.x = (t * 0.03) % 1;
  ARENA.barrierMat.opacity = 0.5 + 0.12 * Math.sin(t * 2.3);
  ARENA.floorMat.emissiveIntensity = 0.26 + 0.07 * Math.sin(t * 1.4);
  for (let i = 0; i < ARENA.holo.length; i++) { const h = ARENA.holo[i]; h.rotation.z = t * (0.6 + i * 0.07); h.position.y = 6.4 + Math.sin(t * 1.3 + i) * 0.2; }
  ARENA.spireMat.emissiveIntensity = Math.sin(t * 3) > 0.2 ? 5 : 0.4;
}
export function placeShadowCam(x, z) {
  const s = ARENA.sun;
  s.position.set(x + 18, 34, z + 14); s.target.position.set(x, 0, z);
}

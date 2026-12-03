// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — Explosiones, calcomanias de impacto y estelas de cinta
//  src/engine/fx/impacts.js
// =====================================================================
import * as THREE from 'three';
import { additive } from '../materials.js';
import { HPI, V3, clamp, damp, easeOut } from '../math.js';
import { TEX } from '../textures.js';
import { flashLight } from './lights.js';

export class Booms {
  constructor(scene, n) {
    this.items = [];
    const coreG = new THREE.IcosahedronGeometry(1, 2), ringG = new THREE.RingGeometry(0.82, 1.0, 56);
    for (let i = 0; i < n; i++) {
      const core = new THREE.Mesh(coreG, additive(0xffffff, 1)); core.visible = false; core.renderOrder = 5; scene.add(core);
      const ring = new THREE.Mesh(ringG, additive(0xffffff, 1)); ring.rotation.x = -HPI; ring.visible = false; ring.renderOrder = 5; scene.add(ring);
      this.items.push({ core, ring, t: 0, life: 1, size: 1, ringR: 1, on: false, col: new THREE.Color() });
    }
    this.cur = 0;
  }
  spawn(x, y, z, o = {}) {
    let it = this.items.find((i) => !i.on);
    if (!it) { it = this.items[this.cur]; this.cur = (this.cur + 1) % this.items.length; }
    it.on = true; it.t = 0; it.life = o.life ?? 0.6; it.size = o.size ?? 1.5; it.ringR = o.ring ?? it.size * 2.2;
    it.core.position.set(x, y, z); it.ring.position.set(x, 0.1, z);
    it.col.setHex(o.color ?? 0xff8a3a);
    it.core.material.color.copy(it.col).multiplyScalar(2.4);
    it.ring.material.color.copy(it.col).multiplyScalar(1.8);
    it.core.visible = o.noCore ? false : true; it.ring.visible = true;
    it.core.scale.setScalar(0.01); it.ring.scale.setScalar(0.01);
    if (o.light) flashLight(x, y + 1.2, z, it.col, o.light, o.lightLife ?? 0.3);
  }
  update(dt) {
    for (const it of this.items) {
      if (!it.on) continue;
      it.t += dt;
      const k = it.t / it.life;
      if (k >= 1) { it.on = false; it.core.visible = it.ring.visible = false; continue; }
      const e = easeOut(k);
      it.core.scale.setScalar(it.size * (0.35 + 0.85 * e));
      it.core.material.opacity = (1 - k) * (1 - k);
      it.ring.scale.setScalar(Math.max(0.01, it.ringR * (0.15 + e)));
      it.ring.material.opacity = (1 - k) * 0.9;
    }
  }
  clear() { for (const it of this.items) { it.on = false; it.core.visible = it.ring.visible = false; } }
}

export class Decals {
  constructor(scene, n) {
    const g = new THREE.PlaneGeometry(2, 2); g.rotateX(-HPI);
    this.items = [];
    for (let i = 0; i < n; i++) {
      const ring = new THREE.Mesh(g, additive(0xff2a3c, 0.8, TEX.ring)); ring.visible = false; ring.renderOrder = 2; scene.add(ring);
      const fill = new THREE.Mesh(g, additive(0xff2a3c, 0.4, TEX.glow)); fill.visible = false; fill.renderOrder = 2; scene.add(fill);
      this.items.push({ ring, fill, on: false, t: 0, life: 1, r: 1 });
    }
  }
  spawn(x, z, r, life, color = 0xff2a3c) {
    const it = this.items.find((i) => !i.on) || this.items[0];
    it.on = true; it.t = 0; it.life = life; it.r = r;
    it.ring.position.set(x, 0.06, z); it.fill.position.set(x, 0.07, z);
    it.ring.scale.setScalar(r); it.fill.scale.setScalar(0.01);
    it.ring.material.color.setHex(color); it.fill.material.color.setHex(color);
    it.ring.visible = it.fill.visible = true;
    return it;
  }
  update(dt) {
    for (const it of this.items) {
      if (!it.on) continue;
      it.t += dt;
      const k = clamp(it.t / it.life, 0, 1);
      it.fill.scale.setScalar(Math.max(0.01, it.r * k));
      it.ring.material.opacity = 0.45 + 0.45 * Math.abs(Math.sin(it.t * 10));
      if (it.t >= it.life) this.kill(it);
    }
  }
  kill(it) { it.on = false; it.ring.visible = it.fill.visible = false; }
  clear() { for (const it of this.items) this.kill(it); }
}

export class Ribbon {
  constructor(scene, n = 30, width = 0.45, color = 0x46e0ff) {
    this.n = n; this.w = width; this.pts = []; for (let i = 0; i < n; i++) this.pts.push(new V3());
    const g = new THREE.BufferGeometry();
    this.pos = new Float32Array(n * 6); this.col = new Float32Array(n * 6);
    this.pa = new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage);
    this.ca = new THREE.BufferAttribute(this.col, 3).setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('position', this.pa); g.setAttribute('color', this.ca);
    const idx = []; for (let i = 0; i < n - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    g.setIndex(idx);
    this.mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 3;
    scene.add(this.mesh);
    this.color = new THREE.Color(color); this.k = 0; this.ready = false;
  }
  reset(p) { for (const q of this.pts) q.copy(p); this.ready = true; this.k = 0; }
  update(p, intensity, dt) {
    if (!this.ready) this.reset(p);
    const f = 1 - Math.exp(-dt * 28);
    for (let i = this.n - 1; i > 0; i--) this.pts[i].lerp(this.pts[i - 1], f);
    this.pts[0].copy(p);
    this.k = damp(this.k, intensity, 8, dt);
    for (let i = 0; i < this.n; i++) {
      const a = this.pts[Math.max(0, i - 1)], b = this.pts[Math.min(this.n - 1, i + 1)];
      let dx = a.x - b.x, dz = a.z - b.z; const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L;
      const t = 1 - i / (this.n - 1), w = this.w * (0.25 + 0.75 * t);
      const nx = -dz * w, nz = dx * w, P = this.pts[i], o = i * 6;
      this.pos[o] = P.x + nx; this.pos[o + 1] = P.y; this.pos[o + 2] = P.z + nz;
      this.pos[o + 3] = P.x - nx; this.pos[o + 4] = P.y; this.pos[o + 5] = P.z - nz;
      const c = t * t * this.k;
      this.col[o] = this.col[o + 3] = this.color.r * c;
      this.col[o + 1] = this.col[o + 4] = this.color.g * c;
      this.col[o + 2] = this.col[o + 5] = this.color.b * c;
    }
    this.pa.needsUpdate = true; this.ca.needsUpdate = true;
    this.mesh.visible = this.k > 0.01;
  }
  dispose() { if (this.mesh.parent) this.mesh.parent.remove(this.mesh); this.mesh.geometry.dispose(); this.mesh.material.dispose(); }
}

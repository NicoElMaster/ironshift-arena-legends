// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — Pools de particulas, proyectiles y escombros (instancias reutilizadas, cero asignaciones por fotograma)
//  src/engine/fx/pools.js
// =====================================================================
import * as THREE from 'three';
import { BX } from '../geometry.js';
import { EU, HPI, M4, QT, TAU, V3, clamp, rand } from '../math.js';

export const _d3 = new THREE.Object3D(), _zM = new M4().makeScale(0, 0, 0), _Zax = new V3(0, 0, 1), _fv = new V3(), _fq = new QT(), _fc = new THREE.Color();

export class BoltPool {
  constructor(scene, n, radius) {
    const geo = new THREE.CapsuleGeometry(radius, 1, 3, 6); geo.rotateX(HPI);
    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    this.mesh = new THREE.InstancedMesh(geo, mat, n);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3);
    this.mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 3;
    this.items = []; this.n = n; this.cur = 0;
    for (let i = 0; i < n; i++) { this.items.push({ i, on: false, p: new V3(), v: new V3(), life: 0, dmg: 0, pierce: 0, hits: [], w: 1, len: 1, kind: 0, src: null, tgt: null, turn: 0, age: 0 }); this.mesh.setMatrixAt(i, _zM); }
    scene.add(this.mesh);
  }
  spawn(x, y, z, vx, vy, vz, o) {
    for (let k = 0; k < this.n; k++) {
      const it = this.items[(this.cur + k) % this.n];
      if (it.on) continue;
      this.cur = (it.i + 1) % this.n;
      it.on = true; it.p.set(x, y, z); it.v.set(vx, vy, vz);
      it.life = o.life ?? 1.2; it.dmg = o.dmg ?? 10; it.pierce = o.pierce ?? 0; it.hits.length = 0;
      it.w = o.w ?? 1; it.len = o.len ?? 1; it.kind = o.kind ?? 0; it.src = o.src || null; it.tgt = o.tgt || null; it.turn = o.turn || 0; it.age = 0;
      const c = o.color; this.mesh.instanceColor.setXYZ(it.i, c[0], c[1], c[2]);
      return it;
    }
    return null;
  }
  kill(it) { it.on = false; this.mesh.setMatrixAt(it.i, _zM); }
  clear() { for (const it of this.items) if (it.on) this.kill(it); this.sync(); }
  sync() {
    for (const it of this.items) {
      if (!it.on) continue;
      _d3.position.copy(it.p);
      _fv.copy(it.v).normalize();
      _d3.quaternion.setFromUnitVectors(_Zax, _fv);
      _d3.scale.set(it.w, it.w, it.len);
      _d3.updateMatrix();
      this.mesh.setMatrixAt(it.i, _d3.matrix);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    this.mesh.instanceColor.needsUpdate = true;
  }
}

const PVS = `
attribute vec3 aColor; attribute float aAlpha; attribute float aSize;
uniform float uScale;
varying vec3 vColor; varying float vAlpha;
void main(){
  vColor = aColor; vAlpha = aAlpha;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = aAlpha > 0.001 ? aSize * uScale / max(0.1, -mv.z) : 0.0;
  gl_Position = projectionMatrix * mv;
}`;
const PFS_ADD = `
varying vec3 vColor; varying float vAlpha;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c) * 2.0;
  float a = clamp(1.0 - d, 0.0, 1.0);
  a = a * a * vAlpha;
  if (a < 0.003) discard;
  gl_FragColor = vec4(vColor * a, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
const PFS_SMOKE = `
varying vec3 vColor; varying float vAlpha;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c) * 2.0;
  float a = smoothstep(1.0, 0.2, d) * vAlpha;
  if (a < 0.003) discard;
  gl_FragColor = vec4(vColor, a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export const PARTICLE_SETS = [];
export class Particles {
  constructor(scene, n, additiveMode = true) {
    this.n = n; this.cur = 0;
    this.p = new Float32Array(n * 3); this.c = new Float32Array(n * 3); this.a = new Float32Array(n); this.s = new Float32Array(n);
    this.v = new Float32Array(n * 3); this.life = new Float32Array(n); this.max = new Float32Array(n);
    this.s0 = new Float32Array(n); this.s1 = new Float32Array(n); this.c0 = new Float32Array(n * 3); this.c1 = new Float32Array(n * 3);
    this.drag = new Float32Array(n); this.grav = new Float32Array(n); this.a0 = new Float32Array(n);
    const g = new THREE.BufferGeometry();
    this.pa = new THREE.BufferAttribute(this.p, 3).setUsage(THREE.DynamicDrawUsage);
    this.ca = new THREE.BufferAttribute(this.c, 3).setUsage(THREE.DynamicDrawUsage);
    this.aa = new THREE.BufferAttribute(this.a, 1).setUsage(THREE.DynamicDrawUsage);
    this.sa = new THREE.BufferAttribute(this.s, 1).setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('position', this.pa); g.setAttribute('aColor', this.ca); g.setAttribute('aAlpha', this.aa); g.setAttribute('aSize', this.sa);
    this.mat = new THREE.ShaderMaterial({ uniforms: { uScale: { value: 600 } }, vertexShader: PVS, fragmentShader: additiveMode ? PFS_ADD : PFS_SMOKE, transparent: true, depthWrite: false, blending: additiveMode ? THREE.AdditiveBlending : THREE.NormalBlending });
    this.pts = new THREE.Points(g, this.mat); this.pts.frustumCulled = false; this.pts.renderOrder = additiveMode ? 4 : 1;
    scene.add(this.pts);
    this.dirty = false;
    PARTICLE_SETS.push(this);
  }
  emit(x, y, z, vx, vy, vz, life, s0, s1, r, g, b, o = {}) {
    const i = this.cur; this.cur = (this.cur + 1) % this.n;
    const i3 = i * 3;
    this.p[i3] = x; this.p[i3 + 1] = y; this.p[i3 + 2] = z;
    this.v[i3] = vx; this.v[i3 + 1] = vy; this.v[i3 + 2] = vz;
    this.life[i] = life; this.max[i] = life; this.s0[i] = s0; this.s1[i] = s1; this.s[i] = s0;
    this.c0[i3] = r; this.c0[i3 + 1] = g; this.c0[i3 + 2] = b;
    this.c1[i3] = o.r1 ?? r * 0.6; this.c1[i3 + 1] = o.g1 ?? g * 0.3; this.c1[i3 + 2] = o.b1 ?? b * 0.2;
    this.drag[i] = o.drag ?? 2; this.grav[i] = o.grav ?? 0; this.a0[i] = o.a ?? 1; this.a[i] = this.a0[i];
    this.dirty = true;
  }
  update(dt) {
    if (!this.dirty) return;
    let alive = 0;
    for (let i = 0; i < this.n; i++) {
      if (this.life[i] <= 0) { if (this.a[i] !== 0) this.a[i] = 0; continue; }
      alive++;
      this.life[i] -= dt;
      const t = clamp(1 - this.life[i] / this.max[i], 0, 1), i3 = i * 3;
      const k = Math.exp(-this.drag[i] * dt);
      this.v[i3] *= k; this.v[i3 + 1] = this.v[i3 + 1] * k - this.grav[i] * dt; this.v[i3 + 2] *= k;
      this.p[i3] += this.v[i3] * dt; this.p[i3 + 1] += this.v[i3 + 1] * dt; this.p[i3 + 2] += this.v[i3 + 2] * dt;
      if (this.grav[i] > 0 && this.p[i3 + 1] < 0.05) { this.p[i3 + 1] = 0.05; this.v[i3 + 1] *= -0.35; this.v[i3] *= 0.6; this.v[i3 + 2] *= 0.6; }
      this.s[i] = this.s0[i] + (this.s1[i] - this.s0[i]) * t;
      this.a[i] = this.life[i] > 0 ? this.a0[i] * (1 - t) * Math.min(1, t * 14 + 0.25) : 0;
      this.c[i3] = this.c0[i3] + (this.c1[i3] - this.c0[i3]) * t;
      this.c[i3 + 1] = this.c0[i3 + 1] + (this.c1[i3 + 1] - this.c0[i3 + 1]) * t;
      this.c[i3 + 2] = this.c0[i3 + 2] + (this.c1[i3 + 2] - this.c0[i3 + 2]) * t;
    }
    this.pa.needsUpdate = this.ca.needsUpdate = this.aa.needsUpdate = this.sa.needsUpdate = true;
    if (alive === 0) this.dirty = false;
  }
  clear() { this.life.fill(0); this.a.fill(0); this.aa.needsUpdate = true; this.dirty = false; }
  setScale(v) { this.mat.uniforms.uScale.value = v; }
}

export class Debris {
  constructor(scene, n) {
    const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.7, roughness: 0.4, envMapIntensity: 0.8 });
    this.mesh = new THREE.InstancedMesh(BX(0.24, 0.12, 0.32, 0.03), mat, n);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3);
    this.mesh.frustumCulled = false; this.mesh.castShadow = false;
    this.items = [];
    for (let i = 0; i < n; i++) { this.items.push({ i, on: false, p: new V3(), v: new V3(), q: new QT(), w: new V3(), life: 0, s: 1 }); this.mesh.setMatrixAt(i, _zM); }
    this.cur = 0; this.active = 0;
    scene.add(this.mesh);
  }
  burst(x, y, z, count, hex, speed = 8, size = 1) {
    _fc.setHex(hex);
    for (let k = 0; k < count; k++) {
      const it = this.items[this.cur]; this.cur = (this.cur + 1) % this.items.length;
      it.on = true; it.life = rand(1.6, 2.6); it.s = size * rand(0.6, 1.4);
      it.p.set(x + rand(-0.4, 0.4), y + rand(-0.3, 0.3), z + rand(-0.4, 0.4));
      const a = rand(0, TAU), up = rand(0.4, 1.2);
      it.v.set(Math.cos(a) * speed * rand(0.4, 1), speed * up, Math.sin(a) * speed * rand(0.4, 1));
      it.q.set(Math.random(), Math.random(), Math.random(), Math.random()).normalize();
      it.w.set(rand(-12, 12), rand(-12, 12), rand(-12, 12));
      const sh = rand(0.6, 1.1);
      this.mesh.instanceColor.setXYZ(it.i, _fc.r * sh, _fc.g * sh, _fc.b * sh);
    }
    this.mesh.instanceColor.needsUpdate = true;
    this.active = 1;
  }
  update(dt) {
    if (!this.active) return;
    let any = 0;
    for (const it of this.items) {
      if (!it.on) continue;
      any++;
      it.life -= dt;
      if (it.life <= 0) { it.on = false; this.mesh.setMatrixAt(it.i, _zM); continue; }
      it.v.y -= 22 * dt;
      it.p.addScaledVector(it.v, dt);
      if (it.p.y < 0.08) { it.p.y = 0.08; it.v.y *= -0.35; it.v.x *= 0.65; it.v.z *= 0.65; it.w.multiplyScalar(0.7); }
      _fq.setFromEuler(new EU(it.w.x * dt, it.w.y * dt, it.w.z * dt));
      it.q.multiply(_fq);
      _d3.position.copy(it.p); _d3.quaternion.copy(it.q); _d3.scale.setScalar(it.s * Math.min(1, it.life * 2));
      _d3.updateMatrix(); this.mesh.setMatrixAt(it.i, _d3.matrix);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    if (!any) this.active = 0;
  }
  clear() { for (const it of this.items) { it.on = false; this.mesh.setMatrixAt(it.i, _zM); } this.mesh.instanceMatrix.needsUpdate = true; this.active = 0; }
}

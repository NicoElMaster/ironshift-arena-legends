// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — Clase Mech: esqueleto articulado, plegado robot/vehiculo e interpolacion de la transformacion
//  src/mechs/mech.js
// =====================================================================
import * as THREE from 'three';
import { bake, bakeTree } from '../engine/bake.js';
import { BX, CY, SP, piston, put, side, tube } from '../engine/geometry.js';
import { MAT } from '../engine/materials.js';
import { EU, HPI, M4, PI, QT, TAU, V3, clamp, damp, easeIO, lerp, smooth } from '../engine/math.js';

const _mA = new M4(), _mI = new M4(), _pA = new V3(), _qA = new QT(), _sA = new V3(), _qB = new QT(), _vA = new V3();

export class Mech {
  constructor(id) {
    this.id = id;
    this.root = new THREE.Group(); this.root.name = 'mech-' + id; this.root.rotation.order = 'YXZ';
    this.rig = new THREE.Group(); this.rig.userData.keep = true; this.root.add(this.rig);
    this.bones = {}; this.boneList = []; this.parts = []; this.fold = {};
    this.spinners = []; this.rings = []; this.muzzles = []; this.thrusters = []; this.glows = []; this.paints = [];
    this.T = 0; this.target = 0; this.durV = 1.0; this.durR = 0.85;
    this.compact = 0.75; this.compactWin = [0.35, 0.85]; this.pivot = new V3(0, 1.0, 0);
    this.phase = 0; this.aim = 0; this.rec = [0, 0]; this.jolt = 0; this.time = Math.random() * 10;
    this.gunSide = -1; this.twoHanded = false; this.dual = false;
    this.baseY = 0; this.hoverH = 0; this.lean = 0.1; this.pitchK = 0.015;
    this.wheelSpin = 0; this.ringSpin = 0; this.ringR = 1;
    this.onMid = null; this.midDone = true; this.footstep = null; this._step = 0;
    this.vehLen = 4.6; this.vehWid = 2.2; this.robotH = 3.4; this.stepRate = 7.2;
    this.tfK = 1; this.drillAng = 0; this.drillBoost = 0; this.turretPos = new V3(0, 1.7, 0.4);
  }
  bone(name, parent, x = 0, y = 0, z = 0) {
    const b = new THREE.Group(); b.name = name; b.position.set(x, y, z);
    b.userData.keep = true; b.userData.isBone = true;
    (parent || this.rig).add(b); this.bones[name] = b; this.boneList.push(b);
    return b;
  }
  anchor(parent, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1, order = 'XYZ') {
    const a = new THREE.Group(); a.position.set(x, y, z); a.rotation.set(rx, ry, rz, order); a.scale.setScalar(s);
    a.userData.keep = true; parent.add(a);
    return a;
  }
  part(obj, anchor, vp, vr = [0, 0, 0], vs = 1, win = [0.3, 0.9], o = {}) {
    obj.userData.keep = true; this.root.add(obj);
    const p = {
      obj, anchor, vp: new V3(vp[0], vp[1], vp[2]), vq: new QT().setFromEuler(new EU(vr[0], vr[1], vr[2], o.order || 'XYZ')), vs,
      a: win[0], b: win[1], arc: o.arc ?? 0.45, spinAxis: o.spinAxis ? new V3(o.spinAxis[0], o.spinAxis[1], o.spinAxis[2]).normalize() : null, spin: o.spin ?? 0,
    };
    this.parts.push(p);
    if (obj.userData.spinner) this.spinners.push({ obj: obj.userData.spinner, r: obj.userData.r || 0.5, axis: obj.userData.spinAxis || 'x' });
    return obj;
  }
  setFold(name, o) { this.fold[name] = { p: o.p || null, r: o.r || null, s: o.s ?? null, a: o.a ?? 0.1, b: o.b ?? 0.6 }; }
  finalize() {
    for (const b of this.boneList) {
      b.userData.rest = { p: b.position.clone(), r: b.rotation.clone(), s: b.scale.x };
      b.userData.dr = new V3(); b.userData.dp = new V3();
    }
    for (const b of this.boneList) bake(b);
    for (const p of this.parts) bakeTree(p.obj);
    const g = new Set(), pt = new Set();
    this.root.traverse((o) => {
      if (!o.isMesh) return;
      if (o.material.userData.baseK) g.add(o.material);
      else if (o.material.isMeshPhysicalMaterial && o.material !== MAT.chrome && o.material !== MAT.glass && o.material !== MAT.chromeDark) pt.add(o.material);
    });
    this.glows = [...g]; this.paints = [...pt];
    this.update(0, {});
  }
  setMode(v, instant = false) {
    const t = v ? 1 : 0;
    if (instant) { this.T = t; this.target = t; this.midDone = true; this.ringSpin = 0; this.update(0, {}); return; }
    if (t === this.target) return;
    this.target = t; this.midDone = false;
  }
  get busy() { return this.T !== this.target; }
  setGlow(k) { for (const m of this.glows) m.emissiveIntensity = m.userData.baseK * k; }
  setHurt(k) { for (const m of this.paints) { m.emissive.setRGB(k * 0.9, k * 0.08, k * 0.05); } }

  update(dt, st) {
    this.time += dt;
    if (this.T !== this.target) {
      const dir = this.target > this.T ? 1 : -1;
      this.T = clamp(this.T + dir * dt * this.tfK / (dir > 0 ? this.durV : this.durR), 0, 1);
      if (!this.midDone && ((dir > 0 && this.T >= 0.5) || (dir < 0 && this.T <= 0.5))) { this.midDone = true; if (this.onMid) this.onMid(this, dir); }
    }
    const T = this.T;
    const rn = 1 - smooth(clamp(T * 3, 0, 1));
    const B = this.bones;
    const sp = clamp(st.speedN || 0, 0, 1) * rn;
    this.phase += dt * this.stepRate * sp * (st.moveSign || 1);
    const ph = this.phase, s1 = Math.sin(ph);
    const stepIdx = Math.floor(ph / PI);
    if (stepIdx !== this._step) { this._step = stepIdx; if (sp > 0.3 && this.footstep) this.footstep(this); }
    this.aim = damp(this.aim, st.firing ? 1 : 0, st.firing ? 16 : 3.2, dt);
    this.rec[0] = damp(this.rec[0], 0, 14, dt); this.rec[1] = damp(this.rec[1], 0, 14, dt);
    this.jolt = damp(this.jolt, 0, 7, dt);
    for (const b of this.boneList) { b.userData.dr.set(0, 0, 0); b.userData.dp.set(0, 0, 0); }
    const R = (n, x, y, z) => { const b = B[n]; if (b) { const d = b.userData.dr; d.x += x; d.y += y; d.z += z; } };
    const Pp = (n, x, y, z) => { const b = B[n]; if (b) { const d = b.userData.dp; d.x += x; d.y += y; d.z += z; } };
    const A = 0.6 * sp;
    R('hipL', -s1 * A, 0, 0); R('hipR', s1 * A, 0, 0);
    const kL = Math.max(0, Math.sin(ph + 1.1)), kR = Math.max(0, Math.sin(ph + 1.1 + PI));
    R('kneeL', A * (0.25 + 1.1 * kL), 0, 0); R('kneeR', A * (0.25 + 1.1 * kR), 0, 0);
    R('ankleL', A * (0.35 * s1 - 0.45 * kL), 0, 0); R('ankleR', A * (-0.35 * s1 - 0.45 * kR), 0, 0);
    Pp('pelvis', 0, Math.abs(Math.cos(ph)) * 0.08 * sp - 0.035 * sp, 0);
    R('pelvis', 0, 0, s1 * 0.035 * sp);
    R('torso', 0.08 * sp - this.jolt * 0.4, 0, -s1 * 0.03 * sp);
    Pp('torso', 0, Math.sin(this.time * 2.1) * 0.012, 0);
    const aimRel = clamp(st.aimRel || 0, -1.35, 1.35);
    R('waist', 0, aimRel * 0.7, 0); R('torso', 0, aimRel * 0.3, 0);
    R('head', -this.jolt * 0.3, -aimRel * 0.1, 0);
    const ak = this.aim;
    for (let i = 0; i < 2; i++) {
      const s = i === 0 ? 1 : -1, L = s > 0 ? 'L' : 'R';
      let rx = s * s1 * 0.5 * sp * (1 - ak), ry = 0, rz = 0, ex = -0.12 * sp;
      const gun = this.dual || s === this.gunSide;
      const support = this.twoHanded && !gun;
      if (gun) { const rc = this.rec[i]; rx += -1.5 * ak + rc * 0.45; ex += -0.06 * ak - rc * 0.3; ry += -s * 0.08 * ak; }
      else if (support) { rx += -1.25 * ak; ry += -s * 0.5 * ak; rz += -s * 0.1 * ak; ex += -0.6 * ak; }
      R('sh' + L, rx, ry, rz); R('el' + L, ex, 0, 0);
    }
    for (const b of this.boneList) {
      const u = b.userData, rest = u.rest, f = this.fold[b.name];
      let px = rest.p.x + u.dp.x * rn, py = rest.p.y + u.dp.y * rn, pz = rest.p.z + u.dp.z * rn;
      let rx = rest.r.x + u.dr.x * rn, ry = rest.r.y + u.dr.y * rn, rz = rest.r.z + u.dr.z * rn;
      let sc = rest.s;
      if (f && T > 0) {
        const w = easeIO(clamp((T - f.a) / (f.b - f.a), 0, 1));
        if (f.p) { px = lerp(px, f.p[0], w); py = lerp(py, f.p[1], w); pz = lerp(pz, f.p[2], w); }
        if (f.r) { rx = lerp(rx, f.r[0], w); ry = lerp(ry, f.r[1], w); rz = lerp(rz, f.r[2], w); }
        if (f.s != null) sc = lerp(sc, f.s, w);
      }
      b.position.set(px, py, pz); b.rotation.set(rx, ry, rz); b.scale.setScalar(sc);
    }
    // compactación del chasis alrededor de un pivote
    const cw = easeIO(clamp((T - this.compactWin[0]) / (this.compactWin[1] - this.compactWin[0]), 0, 1));
    const sc = lerp(1, this.compact, cw);
    this.rig.scale.setScalar(sc);
    this.rig.position.set(this.pivot.x * (1 - sc), this.pivot.y * (1 - sc), this.pivot.z * (1 - sc));
    this.rig.visible = T < 0.985;
    // dinámica de vehículo
    const vk = smooth(clamp((T - 0.5) * 2, 0, 1));
    this.root.rotation.z = damp(this.root.rotation.z, -(st.turn || 0) * this.lean * vk, 8, dt || 1);
    this.root.rotation.x = damp(this.root.rotation.x, -(st.accel || 0) * this.pitchK * vk, 6, dt || 1);
    this.root.position.y = this.baseY + this.hoverH * vk + (this.hoverH > 0 ? Math.sin(this.time * 3.1) * 0.07 * vk : 0);
    // piezas que viajan entre el ancla del robot y la pose del vehículo
    this.root.updateMatrixWorld(true);
    _mI.copy(this.root.matrixWorld).invert();
    for (const p of this.parts) {
      const w = easeIO(clamp((T - p.a) / (p.b - p.a), 0, 1));
      const o = p.obj;
      if (w >= 1) { o.position.copy(p.vp); o.quaternion.copy(p.vq); o.scale.setScalar(p.vs); }
      else {
        _mA.multiplyMatrices(_mI, p.anchor.matrixWorld); _mA.decompose(_pA, _qA, _sA);
        if (w <= 0) { o.position.copy(_pA); o.quaternion.copy(_qA); o.scale.copy(_sA); }
        else {
          o.position.lerpVectors(_pA, p.vp, w); o.position.y += p.arc * Math.sin(PI * w);
          o.quaternion.slerpQuaternions(_qA, p.vq, w);
          if (p.spinAxis && p.spin) { _qB.setFromAxisAngle(p.spinAxis, p.spin * Math.sin(PI * w)); o.quaternion.multiply(_qB); }
          o.scale.lerpVectors(_sA, _vA.setScalar(p.vs), w);
        }
      }
      o.visible = o.scale.x > 0.04;
    }
    if (vk > 0) this.wheelSpin += (st.vspeed || 0) * dt;
    this.drillAng += dt * (1.5 + vk * 7 + this.drillBoost);
    for (const s of this.spinners) { if (s.axis === 'z') s.obj.rotation.z = this.drillAng; else if (s.axis === 'y') s.obj.rotation.y = this.drillAng * 2.2; else s.obj.rotation.x = this.wheelSpin / s.r; }
    if (this.rings.length) {
      if (T >= 0.999) this.ringSpin += (st.vspeed || 0) * dt / this.ringR;
      else this.ringSpin = damp(this.ringSpin, Math.round(this.ringSpin / TAU) * TAU, 12, dt || 1);
      for (const r of this.rings) r.rotation.x = this.ringSpin;
    }
  }
}

// esqueleto mecánico interno (acero oscuro, articulaciones y pistones)
export function skeleton(m, d) {
  const F = MAT.gun, J = MAT.joint, D = MAT.dark;
  const wr = d.waistR || 0.15;
  const pelvis = m.bone('pelvis', m.rig, 0, d.hipH, 0);
  const waist = m.bone('waist', pelvis, 0, d.waistY, 0);
  const torso = m.bone('torso', waist, 0, d.torsoY, 0);
  const neck = m.bone('neck', torso, 0, d.neckY, d.neckZ || 0);
  m.bone('head', neck, 0, d.headY, 0);
  put(pelvis, BX(d.pelvisW, 0.3, d.chestD * 0.62, 0.04), F, 0, 0.02, 0);
  put(pelvis, CY(0.09, 0.09, d.hipX * 2 + 0.12, 12), J, 0, -0.03, 0, 0, 0, HPI);
  put(waist, CY(wr, wr * 1.15, d.waistY + d.torsoY + 0.12, 14), F, 0, d.torsoY * 0.4, 0);
  for (let i = 0; i < 3; i++) put(waist, CY(wr * 1.3, wr * 1.3, 0.04, 16), J, 0, 0.02 + i * 0.09, 0);
  side((s) => piston(waist, [s * wr * 1.05, -0.1, 0.05], [s * wr * 1.35, d.torsoY + 0.14, 0.07], 0.026));
  put(torso, BX(d.chestW * 0.78, d.chestH * 0.86, d.chestD * 0.78, 0.04), D, 0, d.chestH * 0.47, 0);
  put(neck, CY(0.075, 0.09, 0.22, 12), F, 0, 0.02, 0);
  side((s) => tube(neck, [s * 0.06, -0.09, -0.04], [s * 0.05, 0.1, -0.06], 0.02, D, 6));
  const hs = d.hand || 1;
  side((s, L) => {
    const sh = m.bone('sh' + L, torso, s * d.shX, d.shY, d.shZ || 0);
    const el = m.bone('el' + L, sh, 0, -d.upper, 0);
    const hand = m.bone('hand' + L, el, 0, -d.fore, 0);
    put(sh, CY(0.16, 0.16, 0.24, 16), J, 0, 0, 0, 0, 0, HPI);
    put(sh, CY(d.limbR, d.limbR * 0.95, d.upper, 12), F, 0, -d.upper / 2, 0);
    put(el, CY(0.12, 0.12, 0.24, 14), J, 0, 0, 0, 0, 0, HPI);
    put(el, CY(d.limbR * 1.02, d.limbR * 0.9, d.fore, 12), F, 0, -d.fore / 2, 0);
    piston(sh, [s * 0.02, -0.06, -d.limbR * 1.15], [s * 0.02, -d.upper + 0.06, -d.limbR * 1.15], 0.022);
    put(hand, BX(0.2 * hs, 0.17 * hs, 0.2 * hs, 0.03), F, 0, -0.08 * hs, 0.01);
    for (let k = 0; k < 4; k++) put(hand, BX(0.042 * hs, 0.11 * hs, 0.07 * hs, 0.012), J, (-0.07 + k * 0.047) * hs, -0.19 * hs, 0.045 * hs, 0.5, 0, 0);
    put(hand, BX(0.05 * hs, 0.1 * hs, 0.06 * hs, 0.012), J, -s * 0.11 * hs, -0.1 * hs, 0.06 * hs, 0.3, 0, s * 0.4);
    const hip = m.bone('hip' + L, pelvis, s * d.hipX, -0.04, 0);
    const knee = m.bone('knee' + L, hip, 0, -d.thigh, 0);
    const ankle = m.bone('ankle' + L, knee, 0, -d.shin, 0);
    put(hip, CY(0.15, 0.15, 0.2, 14), J, 0, 0, 0, 0, 0, HPI);
    put(hip, CY(d.limbR * 1.25, d.limbR * 1.05, d.thigh, 12), F, 0, -d.thigh / 2, 0);
    piston(hip, [s * 0.06, -0.08, d.limbR * 1.25], [s * 0.06, -d.thigh + 0.08, d.limbR * 1.25], 0.028);
    piston(hip, [-s * 0.06, -0.1, -d.limbR * 1.15], [-s * 0.06, -d.thigh + 0.1, -d.limbR * 1.15], 0.024);
    put(knee, CY(0.14, 0.14, 0.26, 14), J, 0, 0, 0, 0, 0, HPI);
    put(knee, CY(d.limbR * 1.15, d.limbR, d.shin, 12), F, 0, -d.shin / 2, 0);
    put(ankle, SP(0.11, 12, 10), J, 0, 0, 0);
    put(ankle, BX(d.footW * 0.8, d.ankleH * 0.8, d.footL * 0.8, 0.03), D, 0, -d.ankleH * 0.45, d.footL * 0.12);
  });
  return m.bones;
}
export function foldStd(m, o = {}) {
  m.setFold('pelvis', { p: o.pelvis, r: [HPI, 0, 0], a: 0.08, b: 0.55 });
  m.setFold('head', { p: [0, -0.12, 0], s: 0.42, a: 0, b: 0.32 });
  side((s, L) => {
    m.setFold('sh' + L, { r: [0.1, 0, s * 0.06], a: 0, b: 0.35 });
    m.setFold('el' + L, { r: [0, 0, 0], a: 0, b: 0.35 });
    m.setFold('hip' + L, { r: [0, 0, 0], a: 0.1, b: 0.4 });
    m.setFold('knee' + L, { r: [0, 0, 0], a: 0.1, b: 0.4 });
    m.setFold('ankle' + L, { r: [1.2, 0, 0], a: 0.15, b: 0.5 });
  });
  m.compact = o.compact ?? 0.75;
  m.pivot.set(0, o.pelvis[1], o.pelvis[2]);
}

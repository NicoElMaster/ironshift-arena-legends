// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — Legion Umbra: definiciones, modelos, clase Enemy y pool de instancias
//  src/world/enemies.js
// =====================================================================
import * as THREE from 'three';
import { bake } from '../engine/bake.js';
import { BX, CY, PL, SP, TOR, put, side, sym, tube } from '../engine/geometry.js';
import { MAT, glow, paint } from '../engine/materials.js';
import { HPI, PI, TAU, V3, rand } from '../engine/math.js';
import { Q } from '../engine/renderer.js';

export const EM = {};
function initEnemyMats() {
  EM.armor = paint(0x2a2531, { metal: 0.65, rough: 0.34 });
  EM.purple = paint(0x5a2a8a, { metal: 0.6, rough: 0.3 });
  EM.steel = MAT.gun;
  EM.eye = glow(0xff2a3c, 6);
  EM.eyeV = glow(0xc23cff, 5);
  EM.obs = paint(0x121016, { metal: 0.75, rough: 0.22 });
  EM.gold = paint(0xc8a040, { metal: 1, rough: 0.25, cc: 0.5 });
  EM.core = glow(0xd02aff, 4.5);
  EM.hot = glow(0xff3060, 4);
}
const EDEF = {
  scout: { name: 'Rastreador', hp: 28, speed: 8.6, r: 0.75, score: 100, ion: 2, heal: 0.04, pw: 0.012, dmg: 6, h: 1.3, light: true, boom: 1.0 },
  gunner: { name: 'Cuervo', hp: 44, speed: 6.4, r: 0.85, score: 150, ion: 3, heal: 0.07, pw: 0.05, dmg: 8, h: 2.0, light: true, boom: 1.2 },
  brute: { name: 'Coloso', hp: 170, speed: 4.2, r: 1.35, score: 320, ion: 6, heal: 0.3, pw: 0.22, dmg: 20, h: 2.2, light: false, boom: 2.0 },
  chispa: { name: 'Chispa', hp: 16, speed: 10.5, r: 0.55, score: 70, ion: 1, heal: 0, pw: 0.02, dmg: 14, h: 0.9, light: true, boom: 0.8 },
  vigia: { name: 'Vigía', hp: 70, speed: 5.2, r: 0.8, score: 220, ion: 4, heal: 0.08, pw: 0.12, dmg: 16, h: 2.4, light: true, boom: 1.3 },
  boss: { name: 'SOBERANO ECLIPSE', hp: 1700, speed: 3.2, r: 2.4, score: 3000, ion: 26, heal: 1, pw: 1, dmg: 24, h: 4.5, light: false, boom: 4.0, boss: true },
};
const ETPL = {};

function tplBuilder() {
  const root = new THREE.Group();
  const bone = (n, p, x, y, z) => { const g = new THREE.Group(); g.name = n; g.position.set(x, y, z); g.userData.keep = true; g.userData.bone = true; p.add(g); return g; };
  const done = () => { root.traverse((o) => { if (o.userData.bone) bake(o); }); return root; };
  return { root, bone, done };
}

function buildScout() {
  const { root, bone, done } = tplBuilder(), A = EM;
  const pel = bone('pelvis', root, 0, 1.0, 0);
  const tor = bone('torso', pel, 0, 0.12, 0);
  const head = bone('head', tor, 0, 0.62, 0.14);
  put(pel, BX(0.36, 0.2, 0.3, 0.03), A.steel);
  put(tor, PL(sym([0, 0.6, 0.3, 0.55, 0.36, 0.3, 0.2, 0.0, 0, -0.04]), 0.34, 0.03), A.armor, 0, 0.02, 0.02);
  put(tor, PL(sym([0, 0.42, 0.12, 0.36, 0.1, 0.12, 0, 0.06]), 0.04, 0.01), A.purple, 0, 0.02, 0.2);
  put(tor, CY(0.06, 0.06, 0.04, 12), A.eyeV, 0, 0.3, 0.21, HPI, 0, 0);
  side((s) => put(tor, PL([0, 0, 0.22, 0.08, 0.3, 0.28, 0.04, 0.2], 0.26, 0.02), A.purple, s * 0.28, 0.5, 0, 0, 0, 0, s, 1, 1));
  put(head, PL([-0.18, -0.06, 0.2, -0.04, 0.26, 0.04, 0.0, 0.14, -0.16, 0.1], 0.2, 0.02, 'side'), A.armor);
  for (const [x, y] of [[0, 0.07], [-0.045, 0.0], [0.045, 0.0]]) put(head, SP(0.03, 8, 6), A.eye, x, y, 0.19);
  side((s) => put(head, PL([0, 0, -0.18, 0.1, -0.22, 0.14, -0.04, 0.06], 0.02, 0.006, 'side'), A.purple, s * 0.08, 0.1, -0.08));
  side((s, L) => {
    const sh = bone('sh' + L, tor, s * 0.36, 0.46, 0);
    const fo = bone('fo' + L, sh, 0, -0.34, 0);
    put(sh, SP(0.08, 10, 8), A.steel);
    put(sh, BX(0.12, 0.34, 0.12, 0.03), A.armor, 0, -0.17, 0);
    put(fo, BX(0.13, 0.36, 0.14, 0.03), A.armor, 0, -0.18, 0.02);
    put(fo, CY(0.03, 0.03, 0.2, 8), MAT.chromeDark, 0, -0.36, 0.05);
    put(fo, PL([0, 0, 0.06, -0.05, 0.02, -0.32, -0.02, -0.3], 0.03, 0.008), A.purple, s * 0.08, -0.06, 0, 0, 0, 0, s, 1, 1);
  });
  side((s, L) => {
    const th = bone('th' + L, pel, s * 0.16, -0.04, 0);
    const sh = bone('shin' + L, th, 0, -0.44, 0.12);
    const ft = bone('ft' + L, sh, 0, -0.46, -0.1);
    put(th, BX(0.15, 0.46, 0.17, 0.03), A.armor, 0, -0.22, 0.06, -0.3, 0, 0);
    put(sh, BX(0.1, 0.48, 0.1, 0.02), A.steel, 0, -0.23, -0.05, 0.22, 0, 0);
    tube(sh, [0, -0.05, 0.06], [0, -0.4, 0.0], 0.02, MAT.chrome, 6);
    put(ft, BX(0.14, 0.07, 0.3, 0.02), A.armor, 0, -0.03, 0.08);
  });
  return done();
}

function buildGunner() {
  const { root, bone, done } = tplBuilder(), A = EM;
  const pel = bone('pelvis', root, 0, 1.25, 0);
  const tor = bone('torso', pel, 0, 0.14, 0);
  const head = bone('head', tor, 0, 0.7, 0.1);
  put(pel, BX(0.4, 0.22, 0.32, 0.03), A.steel);
  put(tor, PL(sym([0, 0.66, 0.34, 0.6, 0.4, 0.3, 0.24, 0.0, 0, -0.06]), 0.4, 0.03), A.armor, 0, 0.02, 0.0);
  put(tor, PL(sym([0, 0.5, 0.18, 0.46, 0.16, 0.2, 0, 0.12]), 0.04, 0.01), A.purple, 0, 0.02, 0.21);
  put(tor, CY(0.07, 0.07, 0.04, 12), A.core, 0, 0.36, 0.22, HPI, 0, 0);
  // cabeza de cuervo
  put(head, PL([-0.16, -0.06, 0.12, -0.06, 0.34, 0.0, 0.12, 0.06, 0.04, 0.14, -0.14, 0.12], 0.2, 0.02, 'side'), A.armor);
  put(head, BX(0.16, 0.03, 0.05, 0.006), A.eye, 0, 0.04, 0.12);
  put(head, PL([0, 0, -0.26, 0.06, -0.3, 0.12, -0.04, 0.12], 0.04, 0.01, 'side'), A.purple, 0, 0.1, -0.08);
  // alas en capas
  side((s, L) => {
    const w = bone('wing' + L, tor, s * 0.18, 0.5, -0.2);
    for (let i = 0; i < 3; i++) {
      put(w, PL([0, 0, 1.0 - i * 0.18, 0.08, 1.05 - i * 0.2, 0.16, 0, 0.14], 0.03, 0.01, 'side'), i === 1 ? A.purple : A.obs, s * (0.05 + i * 0.02), -i * 0.16, 0, 0, s * (2.1 + i * 0.25), s * (0.3 + i * 0.12));
    }
    put(w, BX(0.08, 0.08, 0.3, 0.02), A.steel, 0, 0, 0);
  });
  side((s, L) => {
    const sh = bone('sh' + L, tor, s * 0.4, 0.52, 0);
    const fo = bone('fo' + L, sh, 0, -0.36, 0);
    put(sh, SP(0.09, 10, 8), A.steel);
    put(sh, BX(0.14, 0.36, 0.14, 0.03), A.armor, 0, -0.18, 0);
    put(fo, BX(0.14, 0.36, 0.15, 0.03), A.armor, 0, -0.18, 0.02);
  });
  // fusil largo
  const rifle = new THREE.Group(); root.getObjectByName('foR').add(rifle); rifle.position.set(0, -0.32, 0.12);
  put(rifle, BX(0.1, 0.12, 0.5, 0.02), A.obs, 0, 0, 0.2);
  put(rifle, CY(0.03, 0.03, 0.6, 8), MAT.chromeDark, 0, 0, 0.72, HPI, 0, 0);
  put(rifle, CY(0.04, 0.04, 0.04, 10), A.eyeV, 0, 0, 0.42, HPI, 0, 0);
  side((s, L) => {
    const th = bone('th' + L, pel, s * 0.15, -0.06, 0);
    const sh = bone('shin' + L, th, 0, -0.42, 0.04);
    put(th, BX(0.14, 0.42, 0.15, 0.03), A.armor, 0, -0.2, 0);
    put(sh, BX(0.11, 0.4, 0.12, 0.02), A.steel, 0, -0.2, 0);
    put(sh, CY(0.08, 0.1, 0.1, 10), A.steel, 0, -0.42, 0);
    put(sh, CY(0.07, 0.07, 0.02, 10), A.eyeV, 0, -0.48, 0);
  });
  return done();
}

function buildBrute() {
  const { root, bone, done } = tplBuilder(), A = EM;
  const pel = bone('pelvis', root, 0, 1.2, 0);
  const tor = bone('torso', pel, 0, 0.18, 0);
  const head = bone('head', tor, 0, 0.86, 0.22);
  put(pel, BX(0.7, 0.32, 0.5, 0.05), A.steel);
  put(tor, PL(sym([0, 0.95, 0.62, 0.9, 0.78, 0.5, 0.56, 0.0, 0, -0.05]), 0.8, 0.05), A.armor, 0, 0.02, 0.0);
  put(tor, PL(sym([0, 0.7, 0.34, 0.64, 0.3, 0.2, 0, 0.12]), 0.06, 0.015), A.purple, 0, 0.04, 0.42);
  put(tor, CY(0.15, 0.15, 0.06, 16), A.core, 0, 0.42, 0.44, HPI, 0, 0);
  put(tor, TOR(0.2, 0.04, 8, 20), MAT.chromeDark, 0, 0.42, 0.45);
  put(head, BX(0.32, 0.26, 0.3, 0.05), A.obs, 0, 0.0, 0.0);
  put(head, BX(0.24, 0.04, 0.03, 0.008), A.eye, 0, 0.02, 0.16);
  // mortero a la espalda
  const mort = bone('mortar', tor, -0.34, 0.85, -0.42);
  put(mort, CY(0.2, 0.24, 0.9, 14), A.obs, 0, 0.3, 0, -0.35, 0, 0);
  put(mort, CY(0.14, 0.14, 0.04, 14), A.hot, 0, 0.74, -0.16, -0.35, 0, 0);
  put(mort, BX(0.4, 0.3, 0.4, 0.04), A.steel, 0, -0.08, 0.04);
  side((s, L) => {
    const sh = bone('sh' + L, tor, s * 0.82, 0.72, 0);
    const fo = bone('fo' + L, sh, 0, -0.58, 0);
    put(sh, PL([0, -0.2, 0.52, -0.1, 0.6, 0.3, 0.3, 0.55, -0.2, 0.45, -0.28, 0.1], 0.86, 0.05), A.purple, s * 0.05, 0.06, 0, 0, 0, 0, s, 1, 1);
    for (let i = 0; i < 3; i++) put(sh, CY(0.0, 0.07, 0.24, 6), A.steel, s * (0.12 + i * 0.16), 0.56 - i * 0.07, -0.1 + i * 0.1);
    put(sh, BX(0.36, 0.56, 0.38, 0.05), A.armor, 0, -0.32, 0);
    put(fo, BX(0.44, 0.56, 0.46, 0.06), A.armor, 0, -0.26, 0.02);
    put(fo, BX(0.4, 0.26, 0.4, 0.05), A.steel, 0, -0.62, 0.04);
  });
  side((s, L) => {
    const th = bone('th' + L, pel, s * 0.34, -0.08, 0);
    const sh = bone('shin' + L, th, 0, -0.52, 0.06);
    put(th, BX(0.4, 0.5, 0.44, 0.05), A.armor, 0, -0.24, 0);
    put(sh, BX(0.44, 0.56, 0.5, 0.05), A.armor, 0, -0.26, 0);
    put(sh, BX(0.5, 0.16, 0.7, 0.04), A.steel, 0, -0.58, 0.1);
  });
  return done();
}

function buildBoss() {
  const { root, bone, done } = tplBuilder(), A = EM;
  const pel = bone('pelvis', root, 0, 3.0, 0);
  const tor = bone('torso', pel, 0, 0.3, 0);
  const head = bone('head', tor, 0, 1.95, 0.2);
  put(pel, BX(1.3, 0.5, 0.9, 0.06), A.obs);
  put(pel, PL(sym([0, 0.1, 0.55, 0.1, 0.4, -1.5, 0, -1.8]), 0.08, 0.02), A.purple, 0, -0.1, 0.5);   // tabardo frontal
  put(pel, PL(sym([0, 0.1, 0.7, 0.1, 0.8, -1.9, 0, -2.2]), 0.08, 0.02), A.obs, 0, 0.0, -0.52);     // capa trasera
  put(pel, BX(1.36, 0.08, 0.96, 0.02), A.gold, 0, 0.22, 0);
  put(tor, PL(sym([0, 1.9, 0.9, 1.8, 1.25, 1.1, 0.8, 0.1, 0, -0.08]), 1.2, 0.06), A.obs, 0, 0.0, 0.0);
  put(tor, PL(sym([0, 1.6, 0.5, 1.5, 0.62, 0.9, 0.3, 0.5, 0, 0.42]), 0.06, 0.02), A.gold, 0, 0.02, 0.62);
  // núcleo eclipse
  put(tor, CY(0.5, 0.5, 0.1, 32), MAT.dark, 0, 1.15, 0.66, HPI, 0, 0);
  put(tor, TOR(0.52, 0.06, 10, 40), A.core, 0, 1.15, 0.7);
  put(tor, TOR(0.36, 0.025, 6, 32), A.hot, 0, 1.15, 0.72);
  // cabeza con corona de cuchillas
  put(head, PL(sym([0, 0.5, 0.26, 0.42, 0.3, 0.1, 0.16, -0.12, 0, -0.16]), 0.5, 0.04), A.obs);
  put(head, BX(0.34, 0.05, 0.04, 0.01), A.eye, 0, 0.18, 0.26);
  for (let i = 0; i < 5; i++) {
    const a = (i - 2) * 0.36;
    put(head, PL([0, 0, 0.06, 0, 0.0, 0.7 - Math.abs(i - 2) * 0.14, -0.06, 0], 0.05, 0.01), A.gold, Math.sin(a) * 0.22, 0.44, -0.04, 0, 0, -a);
  }
  // hombros con lanzamisiles
  side((s, L) => {
    const sh = bone('sh' + L, tor, s * 1.45, 1.55, 0);
    const fo = bone('fo' + L, sh, 0, -1.25, 0);
    const pod = bone('pod' + L, sh, s * 0.2, 0.62, -0.1);
    put(pod, BX(0.9, 0.6, 1.0, 0.06), A.obs);
    put(pod, BX(0.92, 0.06, 1.02, 0.015), A.gold, 0, 0.3, 0);
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) put(pod, CY(0.09, 0.09, 0.04, 10), A.hot, -0.25 + c * 0.25, 0.06 + r * 0.2, 0.51, HPI, 0, 0);
    put(sh, PL([0, -0.4, 0.7, -0.3, 0.8, 0.3, 0.4, 0.55, -0.3, 0.45, -0.4, 0.0], 1.1, 0.05), A.purple, s * 0.05, 0, 0, 0, 0, 0, s, 1, 1);
    put(sh, BX(0.5, 1.0, 0.55, 0.06), A.obs, 0, -0.6, 0);
    put(fo, BX(0.6, 1.1, 0.62, 0.07), A.obs, 0, -0.5, 0.04);
    put(fo, BX(0.64, 0.12, 0.66, 0.02), A.gold, 0, -0.08, 0.04);
    for (let k = 0; k < 3; k++) put(fo, PL([0, 0, 0.07, -0.05, 0.02, -0.55, -0.05, -0.5], 0.08, 0.02), A.gold, (k - 1) * 0.18, -1.05, 0.25, 0.5, 0, 0);
  });
  side((s, L) => {
    const th = bone('th' + L, pel, s * 0.58, -0.15, 0);
    const sh = bone('shin' + L, th, 0, -1.4, 0.35);
    put(th, BX(0.6, 1.4, 0.7, 0.06), A.obs, 0, -0.7, 0.15, -0.25, 0, 0);
    put(sh, BX(0.5, 1.4, 0.55, 0.06), A.armor, 0, -0.7, -0.15, 0.22, 0, 0);
    put(sh, BX(0.7, 0.25, 1.1, 0.05), A.obs, 0, -1.42, 0.0);
    put(sh, BX(0.06, 0.8, 0.06, 0.015), A.core, s * 0.26, -0.7, 0.0, 0.22, 0, 0);
  });
  return done();
}

export function initEnemyTemplates() {
  initEnemyMats();
  ETPL.scout = buildScout();
  ETPL.gunner = buildGunner();
  ETPL.brute = buildBrute();
  ETPL.boss = buildBoss();
  ETPL.chispa = buildChispa();
  ETPL.vigia = buildVigia();
}

class Enemy {
  constructor(type) {
    this.type = type; this.def = EDEF[type];
    this.obj = ETPL[type].clone(true);
    this.b = {}; this.meshes = []; this.mats = [];
    this.obj.traverse((o) => {
      if (o.userData.bone) { this.b[o.name] = o; o.userData.rp = o.position.clone(); o.userData.rr = o.rotation.clone(); }
      if (o.isMesh) { this.meshes.push(o); this.mats.push(o.material); o.castShadow = Q.enemyShadows && !o.material.userData.noShadow; o.receiveShadow = false; }
    });
    this.pos = new V3(); this.vel = new V3(); this.knock = new V3();
    this.reset();
  }
  reset() {
    this.alive = false; this.hp = this.def.hp; this.maxHp = this.def.hp; this.flash = 0; this.flashOn = false;
    this.t = 0; this.phase = Math.random() * 10; this.fireCd = rand(1.8, 3.2); this.burst = 0; this.burstT = 0;
    this.state = 0; this.stT = 0; this.ramCd = 0; this.lunge = 0; this.lungeCd = rand(2, 4); this.hitBy = 0;
    this.r = this.def.r; this.y = 0; this.yaw = 0; this.slot = Math.random() * TAU; this.orbit = Math.random() < 0.5 ? 1 : -1;
    this.spawnT = 0.6; this.knock.set(0, 0, 0); this.vel.set(0, 0, 0); this.atk = 0; this.atkT = 0; this.beamHit = 0;
    this.stun = 0; this.decal = null; this.line = null; this.goal = null; this.recoil = 0;
    this.setFlash(false);
  }
  setFlash(on) {
    if (on === this.flashOn) return;
    this.flashOn = on;
    for (let i = 0; i < this.meshes.length; i++) this.meshes[i].material = on ? MAT.hit : this.mats[i];
  }
  pose(n, rx = 0, ry = 0, rz = 0) { const o = this.b[n]; if (!o) return; const r = o.userData.rr; o.rotation.set(r.x + rx, r.y + ry, r.z + rz); }
  offs(n, x = 0, y = 0, z = 0) { const o = this.b[n]; if (!o) return; const p = o.userData.rp; o.position.set(p.x + x, p.y + y, p.z + z); }
}
export const EPOOL = { scout: [], gunner: [], brute: [], chispa: [], vigia: [], boss: [] };
export function takeEnemy(type) { const e = EPOOL[type].pop() || new Enemy(type); e.reset(); return e; }
export function releaseEnemy(e) { if (e.obj.parent) e.obj.parent.remove(e.obj); e.alive = false; e.setFlash(false); EPOOL[e.type].push(e); }
function buildChispa() {
  const { root, bone, done } = tplBuilder(), A = EM;
  const body = bone('body', root, 0, 0.55, 0);
  put(body, SP(0.3, 14, 10), A.obs);
  put(body, TOR(0.31, 0.05, 8, 22), A.hot, 0, 0, 0, HPI, 0, 0);
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; put(body, PL([0, 0, 0.34, 0.08, 0.36, 0.16, 0, 0.12], 0.04, 0.01), A.purple, Math.cos(a) * 0.22, -0.02, Math.sin(a) * 0.22, 0, -a, 0); }
  put(body, SP(0.07, 8, 6), A.eye, 0, 0.06, 0.28);
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; put(body, CY(0.0, 0.05, 0.16, 6), A.steel, Math.cos(a) * 0.33, 0.12, Math.sin(a) * 0.33, Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6); }
  return done();
}
function buildVigia() {
  const { root, bone, done } = tplBuilder(), A = EM;
  const hub = bone('hub', root, 0, 1.7, 0);
  for (let i = 0; i < 3; i++) {
    const a = i / 3 * TAU + PI / 3;
    const leg = bone('leg' + i, hub, Math.sin(a) * 0.2, -0.05, Math.cos(a) * 0.2);
    leg.rotation.y = a;
    put(leg, BX(0.1, 0.1, 1.0, 0.02), A.armor, 0, -0.3, 0.42, 0.62, 0, 0);
    put(leg, BX(0.07, 1.25, 0.07, 0.02), A.steel, 0, -0.95, 0.82, -0.1, 0, 0);
    put(leg, CY(0.08, 0.1, 0.06, 8), A.obs, 0, -1.62, 0.9);
  }
  put(hub, CY(0.24, 0.3, 0.3, 12), A.obs);
  const gun = bone('gun', hub, 0, 0.35, 0);
  put(gun, BX(0.3, 0.26, 0.9, 0.04), A.armor, 0, 0, 0.05);
  put(gun, PL(sym([0, 0.12, 0.16, 0.1, 0.17, -0.1, 0, -0.13]), 0.95, 0.02), A.purple, 0, 0.14, 0.05);
  put(gun, CY(0.045, 0.045, 1.3, 10), MAT.chromeDark, 0, 0, 1.1, HPI, 0, 0);
  put(gun, CY(0.07, 0.07, 0.2, 10), A.obs, 0, 0, 1.72, HPI, 0, 0);
  put(gun, BX(0.18, 0.16, 0.26, 0.03), A.obs, 0, 0.22, -0.05);
  for (const [x, y] of [[0, 0.06], [-0.055, -0.04], [0.055, -0.04]]) put(gun, SP(0.04, 8, 6), A.eye, x, 0.22 + y, 0.09);
  put(gun, BX(0.36, 0.3, 0.3, 0.04), A.steel, 0, 0.0, -0.45);
  return done();
}

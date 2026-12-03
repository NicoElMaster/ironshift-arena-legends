// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — Sintesis de audio con Web Audio API (sin archivos de sonido)
//  src/engine/audio.js
// =====================================================================
import { clamp, rand, store } from './math.js';

export const SND = {
  ctx: null, master: null, bus: null, noiseBuf: null, muted: store.get('ironshift.muted', false), lim: {}, eng: null, amb: null, _vk: 1,
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { this.ctx = new AC(); } catch (e) { this.ctx = null; return; }
    const c = this.ctx;
    this.master = c.createGain(); this.master.gain.value = this.muted ? 0 : 0.8;
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -14; comp.knee.value = 10; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.2;
    this.master.connect(comp); comp.connect(c.destination);
    this.bus = c.createGain(); this.bus.gain.value = 0.9; this.bus.connect(this.master);
    const len = Math.floor(c.sampleRate * 1.2), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.noiseBuf = buf;
    this.initEngine(); this.initAmbience();
  },
  setMuted(m) {
    this.muted = m; store.set('ironshift.muted', m);
    if (this.master) this.master.gain.setTargetAtTime(m ? 0 : 0.8, this.ctx.currentTime, 0.05);
  },
  ok(key, gap) {
    if (!this.ctx || this.muted) return false;
    if (!key) return true;
    const t = this.ctx.currentTime;
    if (this.lim[key] && t - this.lim[key] < gap) return false;
    this.lim[key] = t; return true;
  },
  osc(type, f0, f1, dur, vol, t0 = 0, o = {}) {
    const c = this.ctx, t = c.currentTime + t0, a = o.a ?? 0.004;
    const os = c.createOscillator(); os.type = type;
    os.frequency.setValueAtTime(Math.max(1, f0), t);
    if (f1 !== f0) os.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
    if (o.detune) os.detune.value = o.detune;
    const g = c.createGain();
    vol *= this._vk;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + dur);
    let n = os;
    if (o.lp || o.bp || o.hp) {
      const f = c.createBiquadFilter(); f.type = o.lp ? 'lowpass' : o.bp ? 'bandpass' : 'highpass';
      f.frequency.setValueAtTime(o.lp || o.bp || o.hp, t); f.Q.value = o.q ?? 0.8;
      if (o.f1) f.frequency.exponentialRampToValueAtTime(o.f1, t + dur);
      n.connect(f); n = f;
    }
    n.connect(g);
    if (o.pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = o.pan; g.connect(p); p.connect(this.bus); } else g.connect(this.bus);
    os.start(t); os.stop(t + a + dur + 0.05);
  },
  nz(dur, vol, t0 = 0, o = {}) {
    const c = this.ctx, t = c.currentTime + t0, a = o.a ?? 0.003;
    const src = c.createBufferSource(); src.buffer = this.noiseBuf; src.playbackRate.value = o.rate ?? 1;
    const f = c.createBiquadFilter(); f.type = o.type || 'lowpass'; f.frequency.setValueAtTime(o.f0 ?? 2000, t); f.Q.value = o.q ?? 0.7;
    if (o.f1) f.frequency.exponentialRampToValueAtTime(o.f1, t + dur);
    const g = c.createGain();
    vol *= this._vk;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + dur);
    src.connect(f); f.connect(g); g.connect(this.bus);
    src.start(t, Math.random() * 0.5); src.stop(t + a + dur + 0.05);
  },
  // ---- armas ----
  shot(kind, pan = 0, vk = 1) {
    if (!this.ok(kind === 'turret' ? 'tur' : 'shot', 0.03)) return;
    this._vk = vk;
    switch (kind) {
      case 'pulsar': this.osc('square', 820, 170, 0.12, 0.12, 0, { lp: 3200 }); this.nz(0.05, 0.1, 0, { type: 'highpass', f0: 2600 }); this.osc('sine', 170, 55, 0.14, 0.24); break;
      case 'plasma': this.osc('triangle', 1600, 480, 0.07, 0.11, 0, { pan }); this.osc('sine', 2500, 900, 0.05, 0.04); break;
      case 'barrage': this.nz(0.24, 0.32, 0, { f0: 1600, f1: 260 }); this.osc('sine', 110, 38, 0.26, 0.4); this.osc('sawtooth', 300, 80, 0.12, 0.07, 0, { lp: 900 }); break;
      case 'armcannon': this.osc('sawtooth', 950, 220, 0.1, 0.1, 0, { bp: 1700, q: 1.2 }); this.osc('sine', 230, 90, 0.11, 0.2); break;
      case 'twin': this.osc('square', 700, 240, 0.08, 0.09, 0, { lp: 2600 }); this.osc('sine', 210, 80, 0.1, 0.17); break;
      case 'dual': this.osc('triangle', 2000, 700, 0.05, 0.08, 0, { pan }); this.osc('sine', 600, 300, 0.04, 0.05); break;
      case 'grenade': this.osc('sine', 260, 90, 0.16, 0.22); this.nz(0.12, 0.16, 0, { f0: 900, f1: 200 }); this.osc('square', 140, 70, 0.08, 0.05, 0, { lp: 600 }); break;
      case 'rail': this.osc('sawtooth', 2400, 300, 0.22, 0.09, 0, { bp: 1800, q: 1.4, f1: 400 }); this.nz(0.18, 0.18, 0, { type: 'highpass', f0: 1800, f1: 6000 }); this.osc('sine', 90, 40, 0.3, 0.35); break;
      case 'missile': this.nz(0.2, 0.12, 0, { type: 'bandpass', f0: 2600, f1: 900, q: 1.2 }); this.osc('triangle', 900, 1400, 0.1, 0.05); break;
      case 'turret': this.osc('square', 1300, 500, 0.04, 0.035, 0, { lp: 3000 }); break;
      default: this.osc('square', 800, 300, 0.08, 0.08);
    }
    this._vk = 1;
  },
  eshot(kind = 0) {
    if (!this.ok('esh', 0.05)) return;
    if (kind === 1) { this.osc('sawtooth', 260, 90, 0.2, 0.06, 0, { lp: 700 }); this.osc('sine', 420, 140, 0.2, 0.05); }
    else this.osc('sawtooth', 420, 130, 0.14, 0.05, 0, { lp: 1100, detune: rand(-30, 30) });
  },
  boom(size = 1) {
    if (!this.ok('boom', 0.04)) return;
    const s = clamp(size, 0.5, 4);
    this.nz(0.35 + s * 0.25, 0.32 + s * 0.08, 0, { f0: 2400, f1: 110 });
    this.osc('sine', 95, 28, 0.4 + s * 0.15, 0.35 + s * 0.08);
    if (s > 2) this.nz(0.8, 0.15, 0.05, { type: 'bandpass', f0: 500, f1: 120, q: 0.5 });
  },
  hit() { if (!this.ok('hit', 0.06)) return; this.nz(0.08, 0.22, 0, { type: 'bandpass', f0: 1300, q: 1 }); this.osc('square', 150, 70, 0.1, 0.1, 0, { lp: 1200 }); },
  shieldHit() { if (!this.ok('shh', 0.06)) return; this.osc('sine', 1300, 650, 0.09, 0.07); this.nz(0.05, 0.06, 0, { type: 'highpass', f0: 3500 }); },
  shieldBreak() { if (!this.ok('shb', 0.3)) return; this.osc('triangle', 950, 120, 0.38, 0.16); this.nz(0.3, 0.12, 0, { type: 'highpass', f0: 3000, f1: 800 }); },
  enemyHit() { if (!this.ok('ehit', 0.04)) return; this.nz(0.04, 0.08, 0, { type: 'bandpass', f0: 2200, q: 2 }); },
  pickup(kind) {
    if (!this.ok('pk' + kind, 0.04)) return;
    if (kind === 'heal') { [523, 659, 784, 1046].forEach((f, i) => this.osc('sine', f, f, 0.12, 0.08, i * 0.06)); }
    else { this.osc('sine', 900, 1350, 0.07, 0.08); this.osc('sine', 1350, 1800, 0.08, 0.05, 0.045); }
  },
  // transformación: servos, trinquetes, golpe metálico y acorde de energía (síntesis original)
  transform(toVeh) {
    if (!this.ok('tf', 0.2)) return;
    const up = toVeh;
    this.osc('sawtooth', up ? 170 : 540, up ? 540 : 170, 0.3, 0.08, 0, { bp: 950, q: 2.2, f1: up ? 2200 : 500 });
    for (let i = 0; i < 7; i++) this.nz(0.016, 0.2, 0.05 + i * 0.07 + rand(-0.01, 0.01), { type: 'highpass', f0: 2300 + i * 260, q: 2 });
    this.osc('square', up ? 310 : 150, up ? 150 : 310, 0.24, 0.05, 0.3, { lp: 1300 });
    this.osc('sine', 115, 46, 0.2, 0.45, 0.52);
    this.nz(0.09, 0.28, 0.52, { f0: 700 });
    [740, 1105, 1630, 2270].forEach((f, i) => this.osc('sine', f, f * 0.985, 0.4 - i * 0.05, 0.045, 0.6));
    this.osc('sawtooth', up ? 110 : 147, up ? 110 : 147, 0.42, 0.06, 0.72, { lp: 1900, a: 0.06 });
    this.osc('sawtooth', up ? 165 : 110, up ? 165 : 110, 0.42, 0.05, 0.72, { lp: 1900, a: 0.06, detune: 9 });
  },
  turbo() { if (!this.ok('turbo', 0.2)) return; this.nz(0.65, 0.22, 0, { type: 'bandpass', f0: 380, f1: 2600, q: 0.9 }); this.osc('sawtooth', 110, 380, 0.5, 0.09, 0, { lp: 1600 }); },
  ram() { if (!this.ok('ram', 0.08)) return; this.osc('sine', 140, 45, 0.25, 0.45); this.nz(0.2, 0.3, 0, { f0: 3000, f1: 300 }); [520, 880, 1310].forEach((f) => this.osc('sine', f, f * 0.97, 0.3, 0.04, 0.02)); },
  overdrive() {
    if (!this.ok('od', 0.5)) return;
    this.osc('sawtooth', 70, 900, 0.75, 0.13, 0, { lp: 400, f1: 6000 });
    this.nz(0.9, 0.25, 0.05, { type: 'bandpass', f0: 200, f1: 4000, q: 0.6 });
    this.osc('sine', 70, 26, 1.0, 0.6, 0.62); this.nz(0.6, 0.35, 0.62, { f0: 3000, f1: 100 });
  },
  alarm() { if (!this.ok('alarm', 0.8)) return; for (let k = 0; k < 3; k++) { this.osc('square', 880, 880, 0.13, 0.07, k * 0.34, { lp: 2500 }); this.osc('square', 620, 620, 0.13, 0.07, k * 0.34 + 0.17, { lp: 2500 }); } },
  ui() { if (!this.ok('ui', 0.04)) return; this.osc('sine', 1150, 1500, 0.05, 0.05); },
  select() { if (!this.ok('sel', 0.05)) return; this.osc('triangle', 520, 1040, 0.12, 0.07); this.nz(0.1, 0.05, 0, { type: 'highpass', f0: 4000 }); },
  step(heavy = 1) { if (!this.ok('step', 0.09)) return; this.osc('sine', 85 / Math.sqrt(heavy), 45, 0.09, 0.07 * heavy); this.nz(0.04, 0.04 * heavy, 0, { f0: 500 }); },
  spawn() { if (!this.ok('spawn', 0.12)) return; this.osc('sawtooth', 160, 900, 0.32, 0.04, 0, { bp: 800, q: 3, f1: 3000 }); },
  clear() { if (!this.ok('clear', 0.5)) return; [392, 523, 659, 784].forEach((f, i) => this.osc('triangle', f, f, 0.22, 0.07, i * 0.09)); },
  missile() { if (!this.ok('mis', 0.1)) return; this.nz(0.5, 0.08, 0, { type: 'bandpass', f0: 3000, f1: 400, q: 1.5 }); },
  beam(dur) { if (!this.ctx || this.muted) return; this.osc('sawtooth', 95, 70, dur, 0.1, 0, { lp: 900, a: 0.05 }); this.nz(dur, 0.08, 0, { type: 'bandpass', f0: 600, q: 0.8 }); },
  charge() { if (!this.ok('chg', 0.3)) return; this.osc('sawtooth', 120, 900, 0.9, 0.05, 0, { lp: 1500 }); },
  dash() { if (!this.ok('dash', 0.1)) return; this.nz(0.22, 0.2, 0, { type: 'bandpass', f0: 600, f1: 3200, q: 0.9 }); this.osc('sine', 300, 900, 0.12, 0.05); },
  levelup() { if (!this.ok('lvl', 0.3)) return; [523, 659, 784, 1046, 1318].forEach((f, i) => this.osc('triangle', f, f, 0.18, 0.07, i * 0.06)); this.nz(0.4, 0.06, 0.2, { type: 'highpass', f0: 5000 }); },
  power() { if (!this.ok('pw', 0.2)) return; this.osc('sawtooth', 300, 1200, 0.25, 0.06, 0, { lp: 2600 }); [880, 1320].forEach((f, i) => this.osc('sine', f, f, 0.2, 0.06, 0.12 + i * 0.08)); },
  ally() { if (!this.ok('ally', 0.5)) return; this.osc('sawtooth', 60, 600, 0.6, 0.1, 0, { lp: 300, f1: 4000 }); this.nz(0.7, 0.2, 0.1, { type: 'bandpass', f0: 300, f1: 3000, q: 0.7 }); [392, 587, 784].forEach((f, i) => this.osc('triangle', f, f, 0.5, 0.06, 0.4 + i * 0.05)); },
  beep() { if (!this.ok('beep', 0.12)) return; this.osc('square', 1800, 1800, 0.06, 0.05, 0, { lp: 4000 }); this.osc('square', 1800, 1800, 0.06, 0.05, 0.18, { lp: 4000 }); },
  snipe() { if (!this.ok('snipe', 0.1)) return; this.osc('sawtooth', 1800, 200, 0.18, 0.08, 0, { bp: 1500, q: 1.2 }); this.nz(0.12, 0.14, 0, { type: 'highpass', f0: 2500 }); },
  quake() { if (!this.ok('quake', 0.2)) return; this.osc('sine', 70, 24, 0.7, 0.6); this.nz(0.7, 0.35, 0, { f0: 900, f1: 60 }); },
  meteor() { if (!this.ok('met', 0.3)) return; this.nz(1.0, 0.07, 0, { type: 'bandpass', f0: 400, f1: 1800, q: 0.8 }); },
  drill() { if (!this.ok('drill', 0.09)) return; this.nz(0.1, 0.14, 0, { type: 'bandpass', f0: 1400, q: 3 }); this.osc('sawtooth', 180, 160, 0.09, 0.05, 0, { lp: 900 }); },
  // ---- motor continuo y ambiente ----
  initEngine() {
    const c = this.ctx;
    const o1 = c.createOscillator(); o1.type = 'sawtooth'; o1.frequency.value = 55;
    const o2 = c.createOscillator(); o2.type = 'square'; o2.frequency.value = 27.5;
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 400; f.Q.value = 2;
    const g = c.createGain(); g.gain.value = 0;
    const g2 = c.createGain(); g2.gain.value = 0.5;
    o1.connect(f); o2.connect(g2); g2.connect(f); f.connect(g); g.connect(this.bus);
    o1.start(); o2.start();
    this.eng = { o1, o2, f, g };
  },
  engine(on, speedN, turbo) {
    if (!this.eng) return;
    const t = this.ctx.currentTime, e = this.eng;
    const base = 48 + speedN * 95 + (turbo ? 35 : 0);
    e.o1.frequency.setTargetAtTime(base, t, 0.08);
    e.o2.frequency.setTargetAtTime(base * 0.5, t, 0.08);
    e.f.frequency.setTargetAtTime(280 + speedN * 1500 + (turbo ? 900 : 0), t, 0.1);
    e.g.gain.setTargetAtTime(on ? 0.035 + speedN * 0.05 : 0, t, 0.12);
  },
  initAmbience() {
    const c = this.ctx;
    const g = c.createGain(); g.gain.value = 0.03; g.connect(this.bus);
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 170; f.connect(g);
    for (const fr of [55, 55.7, 82.5]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = fr; o.connect(f); o.start(); }
    const n = c.createBufferSource(); n.buffer = this.noiseBuf; n.loop = true;
    const nf = c.createBiquadFilter(); nf.type = 'lowpass'; nf.frequency.value = 380;
    const ng = c.createGain(); ng.gain.value = 0.02;
    n.connect(nf); nf.connect(ng); ng.connect(this.bus); n.start();
    this.amb = { g, ng };
  },
};

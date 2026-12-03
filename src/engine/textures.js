// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — Texturas procedurales generadas con Canvas 2D (sin archivos de imagen)
//  src/engine/textures.js
// =====================================================================
import * as THREE from 'three';
import { HPI, PI, TAU, pick, rand, randi } from './math.js';
import { MAX_ANISO } from './renderer.js';

// ---------------- texturas procedurales (Canvas 2D) ----------------
/** @returns {[HTMLCanvasElement, CanvasRenderingContext2D]} */
export function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
export function ctex(c, srgb, rx = 1, ry = 1) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = MAX_ANISO;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function genPanel(S = 512, seed = 0) {
  const [c, g] = cv(S, S);
  g.fillStyle = '#808080'; g.fillRect(0, 0, S, S);
  const id = g.getImageData(0, 0, S, S), d = id.data;
  for (let i = 0; i < d.length; i += 4) { const n = 128 + (Math.random() - 0.5) * 12; d[i] = d[i + 1] = d[i + 2] = n; d[i + 3] = 255; }
  g.putImageData(id, 0, 0);
  const rivet = (x, y) => {
    g.fillStyle = '#c4c4c4'; g.beginPath(); g.arc(x, y, 2.6, 0, TAU); g.fill();
    g.fillStyle = '#4a4a4a'; g.beginPath(); g.arc(x + 0.9, y + 0.9, 1.3, 0, TAU); g.fill();
  };
  const split = (x, y, w, h, dep) => {
    const stop = dep >= 4 || w < 70 || h < 70 || (dep > 1 && Math.random() < 0.3);
    if (stop) {
      g.strokeStyle = '#262626'; g.lineWidth = 3.2; g.strokeRect(x + 1.6, y + 1.6, w - 3.2, h - 3.2);
      g.strokeStyle = '#a9a9a9'; g.lineWidth = 1; g.strokeRect(x + 4.5, y + 4.5, w - 9, h - 9);
      if (Math.random() < 0.55) { rivet(x + 10, y + 10); rivet(x + w - 10, y + 10); rivet(x + 10, y + h - 10); rivet(x + w - 10, y + h - 10); }
      if (Math.random() < 0.22 && w > 100 && h > 60) {
        const n = Math.floor((w - 30) / 15); g.fillStyle = '#3a3a3a';
        for (let i = 0; i < n; i++) g.fillRect(x + 15 + i * 15, y + h * 0.32, 7, h * 0.36);
      }
      return;
    }
    if (w > h ? Math.random() < 0.8 : Math.random() < 0.2) { const k = Math.round(w * rand(0.3, 0.7)); split(x, y, k, h, dep + 1); split(x + k, y, w - k, h, dep + 1); }
    else { const k = Math.round(h * rand(0.3, 0.7)); split(x, y, w, k, dep + 1); split(x, y + k, w, h - k, dep + 1); }
  };
  split(0, 0, S, S, 0);
  return c;
}

function genVent(S = 128) {
  const [c, g] = cv(S, S);
  g.fillStyle = '#9a9a9a'; g.fillRect(0, 0, S, S);
  for (let y = 6; y < S; y += 16) {
    g.fillStyle = '#1a1a1a'; g.fillRect(6, y, S - 12, 9);
    g.fillStyle = '#d8d8d8'; g.fillRect(6, y + 9, S - 12, 2);
  }
  return c;
}

function genTread(W = 256, H = 64) {
  // u = alrededor de la llanta, v = a lo ancho
  const [c, g] = cv(W, H);
  g.fillStyle = '#4a4a4a'; g.fillRect(0, 0, W, H);
  for (let x = 0; x < W; x += 16) {
    g.fillStyle = '#d4d4d4';
    g.fillRect(x + 2, 5, 10, H * 0.36);
    g.fillRect(x + 8, H * 0.56, 10, H * 0.36);
  }
  g.fillStyle = '#181818'; g.fillRect(0, H * 0.47, W, 3);
  return c;
}

function genFlames(W = 1024, H = 512) {
  const [c, g] = cv(W, H);
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#343a42'); bg.addColorStop(1, '#262b31');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  const id = g.getImageData(0, 0, W, H), d = id.data;
  for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - 0.5) * 10; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  g.putImageData(id, 0, 0);
  const tongue = (y0, len, th, wav) => {
    const p = new Path2D();
    p.moveTo(-4, y0 - th);
    p.bezierCurveTo(len * 0.32, y0 - th * 1.35 - wav, len * 0.62, y0 - th * 0.25 + wav, len, y0 - th * 0.1);
    p.bezierCurveTo(len * 0.72, y0 + th * 0.35, len * 0.38, y0 + th * 0.95 - wav * 0.5, -4, y0 + th);
    p.closePath();
    return p;
  };
  const flames = [];
  for (let i = 0; i < 7; i++) flames.push({ y: H * (0.08 + i * 0.14) + rand(-12, 12), len: rand(W * 0.5, W * 0.92), th: rand(28, 46), wav: rand(-34, 34) });
  const layers = [['#3c0804', 1.2], ['#b8160d', 1.0], ['#f2491a', 0.76], ['#ff9a2a', 0.5], ['#ffe08a', 0.24]];
  for (const [col, k] of layers) {
    g.fillStyle = col;
    for (const f of flames) g.fill(tongue(f.y, f.len * (0.42 + 0.58 * k), f.th * k, f.wav * k));
  }
  g.strokeStyle = 'rgba(255,214,150,0.7)'; g.lineWidth = 2;
  for (const f of flames) g.stroke(tongue(f.y, f.len * (0.42 + 0.58 * 1.26), f.th * 1.26, f.wav * 1.26));
  return c;
}

function genStripes(W = 1024, H = 128) {
  const [c, g] = cv(W, H);
  g.fillStyle = '#dcdee2'; g.fillRect(0, 0, W, H);
  const stripe = (u0, u1) => {
    const x0 = Math.round(u0 * W), x1 = Math.round(u1 * W);
    g.fillStyle = '#131518'; g.fillRect(x0, 0, x1 - x0, H);
    for (let y = 0; y < H; y += 6) for (let x = x0; x < x1; x += 6) if ((((x - x0) / 6 + y / 6) & 1) === 0) { g.fillStyle = '#23272d'; g.fillRect(x, y, 6, 6); }
    g.fillStyle = '#ff6a1a'; g.fillRect(x0 - 7, 0, 3, H); g.fillRect(x1 + 4, 0, 3, H);
  };
  stripe(0.43, 0.485); stripe(0.515, 0.57);
  return c;
}

function genFloor(S = 1024) {
  const [c, g] = cv(S, S), [e, ge] = cv(S, S), [b, gb] = cv(S, S);
  const T = S / 4;
  ge.fillStyle = '#000'; ge.fillRect(0, 0, S, S);
  gb.fillStyle = '#808080'; gb.fillRect(0, 0, S, S);
  for (let ty = 0; ty < 4; ty++) for (let tx = 0; tx < 4; tx++) {
    const x = tx * T, y = ty * T, v = randi(-6, 6);
    g.fillStyle = `rgb(${27 + v},${32 + v},${40 + v})`; g.fillRect(x, y, T, T);
    g.fillStyle = `rgb(${33 + v},${39 + v},${48 + v})`; g.fillRect(x + 14, y + 14, T - 28, T - 28);
    g.strokeStyle = '#0b0d11'; g.lineWidth = 4; g.strokeRect(x + 2, y + 2, T - 4, T - 4);
    g.strokeStyle = 'rgba(255,255,255,.06)'; g.lineWidth = 1; g.strokeRect(x + 14.5, y + 14.5, T - 29, T - 29);
    gb.strokeStyle = '#222'; gb.lineWidth = 5; gb.strokeRect(x + 2, y + 2, T - 4, T - 4);
    gb.strokeStyle = '#5c5c5c'; gb.lineWidth = 2; gb.strokeRect(x + 14, y + 14, T - 28, T - 28);
    const kind = (tx + ty * 3) % 5;
    if (kind === 1) { // rejilla
      g.fillStyle = '#12151a'; gb.fillStyle = '#3a3a3a';
      for (let i = 0; i < 9; i++) { g.fillRect(x + 30, y + 30 + i * 22, T - 60, 9); gb.fillRect(x + 30, y + 30 + i * 22, T - 60, 9); }
    } else if (kind === 3) { // franjas de peligro
      g.save(); g.beginPath(); g.rect(x + 20, y + T - 56, T - 40, 30); g.clip();
      for (let i = -4; i < 12; i++) { g.fillStyle = i % 2 ? '#d99a1e' : '#15171b'; g.beginPath(); g.moveTo(x + 20 + i * 24, y + T - 26); g.lineTo(x + 44 + i * 24, y + T - 56); g.lineTo(x + 68 + i * 24, y + T - 56); g.lineTo(x + 44 + i * 24, y + T - 26); g.fill(); }
      g.restore();
    }
    for (const [px, py] of [[x + 9, y + 9], [x + T - 9, y + 9], [x + 9, y + T - 9], [x + T - 9, y + T - 9]]) {
      g.fillStyle = '#4a5260'; g.beginPath(); g.arc(px, py, 3.5, 0, TAU); g.fill();
      gb.fillStyle = '#d0d0d0'; gb.beginPath(); gb.arc(px, py, 3.5, 0, TAU); gb.fill();
    }
  }
  ge.strokeStyle = 'rgba(70,220,255,0.95)'; ge.lineWidth = 3; ge.strokeRect(1.5, 1.5, S - 3, S - 3);
  ge.strokeStyle = 'rgba(70,220,255,0.35)'; ge.lineWidth = 2;
  ge.beginPath(); ge.moveTo(S / 2, 0); ge.lineTo(S / 2, S); ge.moveTo(0, S / 2); ge.lineTo(S, S / 2); ge.stroke();
  for (const [px, py] of [[0, 0], [S, 0], [0, S], [S, S], [S / 2, S / 2]]) { ge.fillStyle = 'rgba(140,240,255,1)'; ge.beginPath(); ge.arc(px, py, 7, 0, TAU); ge.fill(); }
  return [c, e, b];
}

function genBarrier(W = 512, H = 128) {
  const [c, g] = cv(W, H);
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  const gr = g.createLinearGradient(0, H, 0, 0);
  gr.addColorStop(0, 'rgba(60,220,255,0.95)'); gr.addColorStop(0.18, 'rgba(60,220,255,0.35)'); gr.addColorStop(1, 'rgba(60,220,255,0.02)');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(150,245,255,0.5)'; g.lineWidth = 1.4;
  const r = 14, hh = r * Math.sqrt(3);
  for (let row = 0; row < H / hh + 1; row++) for (let col = 0; col < W / (r * 3) + 1; col++) {
    const cx = col * r * 3 + (row % 2) * r * 1.5, cy = row * hh * 0.5;
    g.beginPath();
    for (let k = 0; k < 6; k++) { const a = k * TAU / 6; const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r; k ? g.lineTo(px, py) : g.moveTo(px, py); }
    g.closePath(); g.stroke();
  }
  g.fillStyle = 'rgba(200,250,255,0.85)'; g.fillRect(0, H - 3, W, 3);
  return c;
}

function genWindows(W = 256, H = 512) {
  const [c, g] = cv(W, H), [e, ge] = cv(W, H);
  g.fillStyle = '#0c0f14'; g.fillRect(0, 0, W, H);
  ge.fillStyle = '#000'; ge.fillRect(0, 0, W, H);
  const cols = ['#ffcf8a', '#8fd8ff', '#ff9a5a', '#c8e6ff'];
  for (let y = 8; y < H - 8; y += 14) for (let x = 6; x < W - 6; x += 16) {
    g.fillStyle = '#151a22'; g.fillRect(x, y, 10, 7);
    if (Math.random() < 0.3) { ge.globalAlpha = rand(0.35, 1); ge.fillStyle = pick(cols); ge.fillRect(x, y, 10, 7); }
  }
  ge.globalAlpha = 1;
  for (let i = 0; i < 3; i++) { const x = randi(10, W - 14); ge.fillStyle = 'rgba(80,220,255,.8)'; ge.fillRect(x, 0, 3, H); }
  return [c, e];
}

function genRadial(S = 128, stops = [[0, 'rgba(255,255,255,1)'], [0.35, 'rgba(255,255,255,0.45)'], [1, 'rgba(255,255,255,0)']]) {
  const [c, g] = cv(S, S);
  const gr = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  for (const [o, col] of stops) gr.addColorStop(o, col);
  g.fillStyle = gr; g.fillRect(0, 0, S, S);
  return c;
}

function genRing(S = 256) {
  const [c, g] = cv(S, S), m = S / 2;
  g.clearRect(0, 0, S, S);
  g.fillStyle = 'rgba(255,255,255,0.16)'; g.beginPath(); g.arc(m, m, m * 0.95, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(255,255,255,1)'; g.lineWidth = S * 0.045; g.beginPath(); g.arc(m, m, m * 0.93, 0, TAU); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = S * 0.015; g.beginPath(); g.arc(m, m, m * 0.62, 0, TAU); g.stroke();
  g.beginPath(); g.arc(m, m, m * 0.3, 0, TAU); g.stroke();
  return c;
}

function genEmblem(S = 512) {
  const [c, g] = cv(S, S), m = S / 2;
  g.fillStyle = '#000'; g.fillRect(0, 0, S, S);
  g.strokeStyle = 'rgba(80,225,255,1)'; g.lineWidth = 6;
  const hex = (r, rot = 0) => { g.beginPath(); for (let k = 0; k < 6; k++) { const a = rot + k * TAU / 6; const x = m + Math.cos(a) * r, y = m + Math.sin(a) * r; k ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); g.stroke(); };
  hex(m * 0.92, PI / 6); g.lineWidth = 3; hex(m * 0.8, PI / 6);
  g.lineWidth = 10; g.lineJoin = 'miter';
  const chev = (dy, up) => { g.beginPath(); g.moveTo(m - 120, m + dy + (up ? 50 : -50)); g.lineTo(m, m + dy + (up ? -50 : 50)); g.lineTo(m + 120, m + dy + (up ? 50 : -50)); g.stroke(); };
  chev(-46, true); chev(46, false);
  g.lineWidth = 3; g.beginPath(); g.arc(m, m, m * 0.5, 0, TAU); g.stroke();
  return c;
}

export const TEX = {};
export function initTextures() {
  TEX.panel = ctex(genPanel(), false, 0.75, 0.75);
  TEX.panelFine = ctex(genPanel(256), false, 1.8, 1.8);
  TEX.vent = ctex(genVent(), true, 1, 1);
  TEX.ventBump = ctex(genVent(), false, 1, 1);
  TEX.tread = ctex(genTread(), false, 4, 1);
  const fl = genFlames();
  TEX.flames = ctex(fl, true, 0.62, 0.62);
  TEX.flamesTop = ctex(fl, true, 0.62, 0.62);
  TEX.flamesTop.center.set(0.5, 0.5); TEX.flamesTop.rotation = HPI;
  TEX.stripes = ctex(genStripes(), true, 1 / 2.4, 1);
  TEX.stripes.offset.set(0.5, 0);
  const [fc, fe, fb] = genFloor();
  TEX.floor = ctex(fc, true, 11, 11); TEX.floorE = ctex(fe, true, 11, 11); TEX.floorB = ctex(fb, false, 11, 11);
  TEX.barrier = ctex(genBarrier(), true, 22, 1);
  const [wc, we] = genWindows();
  TEX.win = ctex(wc, true, 1, 1); TEX.winE = ctex(we, true, 1, 1);
  TEX.glow = ctex(genRadial(), true); TEX.glow.wrapS = TEX.glow.wrapT = THREE.ClampToEdgeWrapping;
  TEX.ring = ctex(genRing(), true); TEX.ring.wrapS = TEX.ring.wrapT = THREE.ClampToEdgeWrapping;
  TEX.emblem = ctex(genEmblem(), true); TEX.emblem.wrapS = TEX.emblem.wrapT = THREE.ClampToEdgeWrapping;
}

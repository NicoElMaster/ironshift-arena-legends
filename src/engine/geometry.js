// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — Constructores de geometria: perfiles extruidos, primitivas cacheadas y piezas reutilizables
//  src/engine/geometry.js
// =====================================================================
import * as THREE from 'three';
import { MAT } from './materials.js';
import { HPI, TAU, V3, lerp } from './math.js';

const GC = new Map();
function cached(key, fn) { let g = GC.get(key); if (!g) { g = fn(); GC.set(key, g); } return g; }

function shapeFrom(pts) {
  const s = new THREE.Shape();
  s.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) s.lineTo(pts[i], pts[i + 1]);
  s.closePath();
  return s;
}
// contorno simétrico a partir de la mitad derecha (de arriba-centro a abajo-centro)
export function sym(half) {
  const out = half.slice();
  for (let i = half.length - 2; i >= 0; i -= 2) {
    const x = half[i], y = half[i + 1];
    if (Math.abs(x) < 1e-6) continue;
    out.push(-x, y);
  }
  return out;
}
// placa extruida con bisel. orient: 'front' (XY, grosor Z) | 'side' (ZY, grosor X) | 'top' (XZ, grosor Y)
export function PL(pts, depth = 0.1, bevel = 0.03, orient = 'front', seg = 2) {
  const key = 'P' + pts.join(',') + '|' + depth + '|' + bevel + '|' + orient + '|' + seg;
  return cached(key, () => {
    const b = Math.min(bevel, depth * 0.45);
    const core = Math.max(0.002, depth - 2 * b);
    const g = new THREE.ExtrudeGeometry(shapeFrom(pts), { depth: core, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b * 0.85, bevelSegments: seg, curveSegments: 6 });
    g.translate(0, 0, -core / 2);
    if (orient === 'side') g.rotateY(-HPI);
    else if (orient === 'top') g.rotateX(HPI);
    return g;
  });
}
// caja biselada (rectángulo redondeado extruido)
export function BX(w, h, d, b = 0.04, seg = 2) {
  const key = `B${w}|${h}|${d}|${b}|${seg}`;
  return cached(key, () => {
    const bb = Math.max(0.001, Math.min(b, w * 0.3, h * 0.3, d * 0.3));
    const iw = Math.max(0.001, w - 2 * bb), ih = Math.max(0.001, h - 2 * bb), core = Math.max(0.001, d - 2 * bb);
    const s = new THREE.Shape();
    s.moveTo(-iw / 2, -ih / 2); s.lineTo(iw / 2, -ih / 2); s.lineTo(iw / 2, ih / 2); s.lineTo(-iw / 2, ih / 2); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: core, bevelEnabled: true, bevelThickness: bb, bevelSize: bb, bevelSegments: seg, curveSegments: 1 });
    g.translate(0, 0, -core / 2);
    return g;
  });
}
export const CY = (rt, rb, h, seg = 16, open = false) => cached(`C${rt}|${rb}|${h}|${seg}|${open}`, () => new THREE.CylinderGeometry(rt, rb, h, seg, 1, open));
export const SP = (r, ws = 16, hs = 12) => cached(`S${r}|${ws}|${hs}`, () => new THREE.SphereGeometry(r, ws, hs));
export const TOR = (R, r, rs = 8, ts = 24, arc = TAU) => cached(`T${R}|${r}|${rs}|${ts}|${arc}`, () => new THREE.TorusGeometry(R, r, rs, ts, arc));

export function put(parent, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.scale.set(sx, sy, sz);
  m.castShadow = !mat.userData.noShadow;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}
export function side(fn) { fn(1, 'L'); fn(-1, 'R'); }

const _ta = new V3(), _tb = new V3(), _tdir = new V3(), _tup = new V3(0, 1, 0);
export function tube(parent, a, b, r, mat, seg = 10) {
  _ta.set(a[0], a[1], a[2]); _tb.set(b[0], b[1], b[2]);
  const len = _ta.distanceTo(_tb);
  const m = new THREE.Mesh(CY(r, r, 1, seg), mat);
  m.position.copy(_ta).add(_tb).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(_tup, _tdir.subVectors(_tb, _ta).normalize());
  m.scale.set(1, Math.max(0.001, len), 1);
  m.castShadow = true; m.receiveShadow = true;
  parent.add(m);
  return m;
}
export function piston(parent, a, b, r = 0.03) {
  const m1 = [lerp(a[0], b[0], 0.62), lerp(a[1], b[1], 0.62), lerp(a[2], b[2], 0.62)];
  const m2 = [lerp(a[0], b[0], 0.38), lerp(a[1], b[1], 0.38), lerp(a[2], b[2], 0.38)];
  tube(parent, a, m1, r * 1.45, MAT.joint, 10);
  tube(parent, m2, b, r, MAT.chrome, 8);
}

// cara del rin con huecos entre rayos (normal en +X)
function rimFaceGeo(r, n = 5, hub = 0.3, thick = 0.05) {
  return cached(`RIM${r}|${n}|${hub}|${thick}`, () => {
    const s = new THREE.Shape();
    s.absarc(0, 0, r, 0, TAU, false);
    const gap = TAU / n, sp = gap * 0.2, r0 = r * hub, r1 = r * 0.84;
    for (let i = 0; i < n; i++) {
      const a0 = i * gap + sp, a1 = (i + 1) * gap - sp;
      const ai0 = a0 + (a1 - a0) * 0.2, ai1 = a1 - (a1 - a0) * 0.2;
      const h = new THREE.Path();
      const st = 6;
      for (let k = 0; k <= st; k++) { const a = a0 + (a1 - a0) * k / st; k ? h.lineTo(Math.cos(a) * r1, Math.sin(a) * r1) : h.moveTo(Math.cos(a) * r1, Math.sin(a) * r1); }
      for (let k = st; k >= 0; k--) { const a = ai0 + (ai1 - ai0) * k / st; h.lineTo(Math.cos(a) * r0, Math.sin(a) * r0); }
      h.closePath();
      s.holes.push(h);
    }
    const g = new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 1, curveSegments: 28 });
    g.translate(0, 0, -thick / 2);
    g.rotateY(HPI);
    return g;
  });
}
// rueda con llanta, rin cromado de rayos, tuercas y (opcional) caliper. Eje en X.
export function wheel(r = 0.5, w = 0.36, o = {}) {
  const sd = o.side ?? 1;
  const g = new THREE.Group();
  const spin = new THREE.Group(); spin.userData.keep = true; g.add(spin);
  g.userData.spinner = spin; g.userData.r = r;
  const ri = r * 0.66, hw = w / 2;
  const tire = cached(`TIRE${r}|${w}`, () => {
    const p = [[ri, -hw * 0.9], [r * 0.8, -hw], [r * 0.95, -hw * 0.92], [r, -hw * 0.6], [r, hw * 0.6], [r * 0.95, hw * 0.92], [r * 0.8, hw], [ri, hw * 0.9]]
      .map(([a, b]) => new THREE.Vector2(a, b));
    const lg = new THREE.LatheGeometry(p, 30);
    lg.rotateZ(HPI);
    return lg;
  });
  put(spin, tire, MAT.rubber);
  const rimM = o.rimMat || MAT.chrome;
  put(spin, CY(ri, ri, w * 0.84, 26, true), rimM, 0, 0, 0, 0, 0, HPI);
  put(spin, CY(ri * 0.97, ri * 0.97, 0.02, 22), MAT.dark, -sd * w * 0.1, 0, 0, 0, 0, HPI);
  put(spin, rimFaceGeo(ri * 0.97, o.spokes || 5, 0.3), rimM, sd * w * 0.34, 0, 0);
  put(spin, CY(ri * 0.22, ri * 0.27, 0.07, 14), o.hubMat || MAT.chromeDark, sd * w * 0.39, 0, 0, 0, 0, HPI);
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; put(spin, CY(0.02, 0.02, 0.03, 6), MAT.dark, sd * w * 0.43, Math.cos(a) * ri * 0.17, Math.sin(a) * ri * 0.17, 0, 0, HPI); }
  put(g, CY(ri * 0.5, ri * 0.5, w * 0.6, 12), MAT.joint, -sd * w * 0.15, 0, 0, 0, 0, HPI);
  if (o.caliper) put(g, BX(0.07, ri * 0.55, ri * 0.4, 0.015), o.caliper, sd * w * 0.18, ri * 0.48, 0);
  return g;
}
export function lampRound(r, lens = MAT.lamp, bezel = MAT.chrome) {
  const g = new THREE.Group();
  put(g, CY(r * 1.2, r * 1.25, 0.07, 20), bezel, 0, 0, 0, HPI, 0, 0);
  put(g, CY(r, r, 0.03, 20), lens, 0, 0, 0.035, HPI, 0, 0);
  return g;
}
export function lampRect(w, h, lens = MAT.lamp, bezel = MAT.chromeDark) {
  const g = new THREE.Group();
  put(g, BX(w + 0.05, h + 0.05, 0.06, 0.015), bezel, 0, 0, 0);
  put(g, BX(w, h, 0.03, 0.008), lens, 0, 0, 0.03);
  return g;
}
export function grille(w, h, n = 7, frame = MAT.chrome, bar = MAT.chrome, back = MAT.dark) {
  const g = new THREE.Group();
  put(g, BX(w, h, 0.08, 0.02), back, 0, 0, -0.03);
  put(g, BX(w + 0.08, 0.07, 0.1, 0.02), frame, 0, h / 2, 0.01);
  put(g, BX(w + 0.08, 0.07, 0.1, 0.02), frame, 0, -h / 2, 0.01);
  put(g, BX(0.07, h, 0.1, 0.02), frame, w / 2, 0, 0.01);
  put(g, BX(0.07, h, 0.1, 0.02), frame, -w / 2, 0, 0.01);
  for (let i = 0; i < n; i++) put(g, BX(0.035, h * 0.92, 0.06, 0.008), bar, -w / 2 + (i + 0.5) * w / n, 0, 0.02);
  return g;
}
// grupo con pivote propio para piezas de vehículo escritas en coordenadas absolutas
export function vgroup(cx, cy, cz) {
  const g = new THREE.Group();
  return {
    g,
    P: (geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => put(g, geo, mat, x - cx, y - cy, z - cz, rx, ry, rz, sx, sy, sz),
    T: (a, b, r, mat, seg = 10) => tube(g, [a[0] - cx, a[1] - cy, a[2] - cz], [b[0] - cx, b[1] - cy, b[2] - cz], r, mat, seg),
  };
}

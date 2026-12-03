// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — Armas de las leyendas: asistencia de apuntado y patrones de fuego por tipo
//  src/game/weapons.js
// =====================================================================
import { SND } from '../engine/audio.js';
import { FX } from '../engine/fx/effects.js';
import { V3, angDiff, clamp, rand } from '../engine/math.js';
import { Input } from '../ui/input.js';
import { ARENA } from '../world/arena.js';
import { fireShell } from '../world/projectiles.js';
import { d2, losBlocked } from './collision.js';
import { railShot } from './rails.js';
import { G, P } from './state.js';

export const _xv = new V3(), _xw = new V3();
export const PLAYER_KIND = (k) => k !== 'chain' && k !== 'world';

export function nearestEnemy(x, z, maxD, needLos = false, skip = null) {
  let best = null, bd = maxD;
  for (const e of G.enemies) {
    if (!e.alive || e.spawnT > 0.25 || e === skip) continue;
    const d = d2(e.pos.x, e.pos.z, x, z) - e.r;
    if (d < bd && (!needLos || !losBlocked(x, z, e.pos.x, e.pos.z))) { bd = d; best = e; }
  }
  return best;
}

// ---------------- asistencia de puntería (ratón) ----------------
const _as = { x: 0, z: 0 };
function assistDir(ox, oz, dx, dz) {
  _as.x = dx; _as.z = dz;
  const base = Math.atan2(dx, dz);
  let best = null, bs = 0.15;
  for (const e of G.enemies) {
    if (!e.alive || e.spawnT > 0.3) continue;
    const ex = e.pos.x - ox, ez = e.pos.z - oz, d = Math.hypot(ex, ez);
    if (d < 1.2 || d > 38) continue;
    const s = Math.abs(angDiff(base, Math.atan2(ex, ez))) - Math.atan2(e.r * 0.8, d);
    if (s < bs) { bs = s; best = e; }
  }
  if (best) {
    const ex = best.pos.x + best.vel.x * 0.08 - ox, ez = best.pos.z + best.vel.z * 0.08 - oz, L = Math.hypot(ex, ez) || 1;
    _as.x = ex / L; _as.z = ez / L;
  }
  return _as;
}
export function autoFireTarget() {
  if (Input.mode === 'touch') return !!P.autoT;
  for (const e of G.enemies) if (e.alive && e.spawnT <= 0.2 && d2(e.pos.x, e.pos.z, P.pos.x, P.pos.z) < 30) return true;
  return false;
}

// ---------------- disparo genérico (jugador y refuerzo) ----------------
// o = { m, def, px, pz, ax, az, yaw, dmgK, ally, st:{alt}, assist, tgt }
export function fireWeapon(o) {
  const m = o.m, f = o.def.fire;
  let idx = 0;
  if (m.muzzles.length > 1) { o.st.alt = (o.st.alt + 1) % m.muzzles.length; idx = o.st.alt; }
  const mz = m.muzzles[idx];
  mz.updateWorldMatrix(true, false); mz.getWorldPosition(_xv);
  for (const p of ARENA.pillars) if (d2(_xv.x, _xv.z, p.x, p.z) < p.r) { _xv.x = o.px; _xv.z = o.pz; }
  _xv.y = clamp(_xv.y, 1.0, 3.2);
  let ax = o.ax, az = o.az;
  if (f.type === 'grenade' && o.tgt && o.tgt.alive) {
    const fl = 0.32 + clamp(d2(o.tgt.pos.x, o.tgt.pos.z, _xv.x, _xv.z), 2, 22) / 34;
    ax = o.tgt.pos.x + o.tgt.vel.x * fl; az = o.tgt.pos.z + o.tgt.vel.z * fl;
  }
  let dx = ax - _xv.x, dz = az - _xv.z, L = Math.hypot(dx, dz);
  if (L < 2.5) { dx = Math.sin(o.yaw); dz = Math.cos(o.yaw); L = 1; } else { dx /= L; dz /= L; }
  if (o.assist && f.type !== 'grenade') { const a = assistDir(_xv.x, _xv.z, dx, dz); dx = a.x; dz = a.z; }
  const od = !o.ally && P.odT > 0, tri = !o.ally && P.pw.triple > 0;
  const dmg = f.dmg * o.dmgK * (od ? 1.25 : 1);
  const col = od ? [2.8, 2.2, 0.8] : f.color;
  const kind = o.ally ? 'ally' : 'shot';
  const x = _xv.x, y = _xv.y, z = _xv.z;
  if (f.type === 'grenade') {
    const dist = clamp(L, 2, 22), lat = [0];
    if (tri) lat.push(-2.4, 2.4);
    for (const l of lat) {
      let tx = x + dx * dist - dz * l, tz = z + dz * dist + dx * l;
      const R = Math.hypot(tx, tz); if (R > ARENA.R - 1) { tx *= (ARENA.R - 1) / R; tz *= (ARENA.R - 1) / R; }
      fireShell('grenade', x, y, z, tx, tz, { dur: 0.32 + dist / 34, r: f.radius, dmg, color: P.def && !o.ally ? P.def.accent : o.def.accent, arc: 3.2 + dist * 0.2, owner: o.ally ? 'a' : 'p', soft: true });
    }
  } else if (f.type === 'rail') {
    const n = tri ? 3 : 1;
    for (let i = 0; i < n; i++) {
      const sp = (i - (n - 1) / 2) * 0.12, c = Math.cos(sp), s = Math.sin(sp);
      railShot(x, y, z, dx * c + dz * s, -dx * s + dz * c, dmg, f.range, col, kind);
    }
  } else if (f.type === 'missile') {
    const n = (f.count || 4) + (tri ? 2 : 0);
    let tgt = o.tgt && o.tgt.alive ? o.tgt : null;
    if (!tgt) tgt = nearestEnemy(o.ax, o.az, 12) || nearestEnemy(x, z, 26);
    for (let i = 0; i < n; i++) {
      const sp = (n > 1 ? (i / (n - 1) - 0.5) * 2 : 0) * f.spread + rand(-0.08, 0.08), c = Math.cos(sp), s = Math.sin(sp);
      const vx = (dx * c + dz * s) * f.speed, vz = (-dx * s + dz * c) * f.speed;
      FX.pb.spawn(x, y + rand(-0.1, 0.25), z, vx, 0, vz, { dmg, life: 1.6, color: col, w: f.w, len: f.len, kind: 2, tgt, turn: f.homing, src: kind });
    }
  } else {
    const n = f.count || 1, extra = tri ? 2 : 0;
    for (let i = 0; i < n + extra; i++) {
      let sp;
      if (i >= n) sp = (i === n ? -1 : 1) * (0.2 + f.spread);
      else sp = n > 1 ? (i / (n - 1) - 0.5) * f.spread * 2 + rand(-0.03, 0.03) : rand(-1, 1) * f.spread;
      const c = Math.cos(sp), s = Math.sin(sp);
      const vx = (dx * c + dz * s) * f.speed * rand(0.96, 1.04), vz = (-dx * s + dz * c) * f.speed * rand(0.96, 1.04);
      FX.pb.spawn(x, y, z, vx, 0, vz, { dmg, life: n > 1 ? 0.55 : 0.95, color: col, pierce: o.ally ? 0 : P.mods.pierce, w: f.w, len: f.len, src: kind });
    }
  }
  const gi = m.dual ? idx : m.gunSide > 0 ? 0 : 1;
  m.rec[gi] = 1;
  if (o.def.heavy > 1.4) m.jolt = Math.max(m.jolt, 0.25);
  FX.sparks.emit(x, y, z, dx * 2, 0, dz * 2, 0.07, (f.w || 1) * 1.6, (f.w || 1) * 0.6, col[0] * 1.4, col[1] * 1.4, col[2] * 1.4, { drag: 6 });
  for (let i = 0; i < 3; i++) FX.sparks.emit(x, y, z, dx * rand(6, 12) + rand(-2, 2), rand(-1, 2), dz * rand(6, 12) + rand(-2, 2), 0.18, 0.2, 0.05, col[0], col[1], col[2], { drag: 4 });
  if (!o.ally) { const ml = ARENA.muzzleLight; ml.position.set(x, y, z); ml.color.setRGB(col[0] / 3, col[1] / 3, col[2] / 3); ml.intensity = 40; }
  SND.shot(f.type, m.dual ? (idx ? -0.3 : 0.3) : 0, o.ally ? 0.5 : 1);
}

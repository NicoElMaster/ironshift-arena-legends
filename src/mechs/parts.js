// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — Piezas compartidas entre leyendas
//  src/mechs/parts.js
// =====================================================================
import { lerp } from '../engine/math.js';

// arco de placa (perfil lateral) para guardabarros y hombreras curvas
export function arcPts(ri, ro, a0, a1, n) {
  const pts = [];
  for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); pts.push(+(Math.cos(a) * ro).toFixed(4), +(Math.sin(a) * ro).toFixed(4)); }
  for (let i = n; i >= 0; i--) { const a = lerp(a0, a1, i / n); pts.push(+(Math.cos(a) * ri).toFixed(4), +(Math.sin(a) * ri).toFixed(4)); }
  return pts;
}

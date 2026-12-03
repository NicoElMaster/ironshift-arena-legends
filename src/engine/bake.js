// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — Fusion de mallas por material para reducir llamadas de dibujo
//  src/engine/bake.js
// =====================================================================
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { M4 } from './math.js';

// ---------- fusión de mallas por material (menos draw calls) ----------
const _bm = new M4(), _binv = new M4();
function flipWinding(g) {
  for (const name of ['position', 'normal', 'uv']) {
    const at = g.attributes[name]; if (!at) continue;
    const a = at.array, s = at.itemSize;
    for (let i = 0; i < a.length; i += 3 * s) for (let k = 0; k < s; k++) { const t = a[i + s + k]; a[i + s + k] = a[i + 2 * s + k]; a[i + 2 * s + k] = t; }
  }
}
export function bake(node) {
  node.updateMatrixWorld(true);
  _binv.copy(node.matrixWorld).invert();
  const buckets = new Map(), remove = [];
  const visit = (o) => {
    for (const c of o.children) {
      if (c.userData.keep) continue;
      if (c.isMesh && !c.userData.noBake) {
        let g = c.geometry.index ? c.geometry.toNonIndexed() : c.geometry.clone();
        for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'uv') g.deleteAttribute(k);
        if (!g.attributes.normal) g.computeVertexNormals();
        if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
        g.morphAttributes = {};
        g.clearGroups();
        _bm.multiplyMatrices(_binv, c.matrixWorld);
        g.applyMatrix4(_bm);
        if (_bm.determinant() < 0) flipWinding(g);
        let b = buckets.get(c.material);
        if (!b) { b = []; buckets.set(c.material, b); }
        b.push(g);
        remove.push(c);
      }
      visit(c);
    }
  };
  visit(node);
  for (const c of remove) if (c.parent) c.parent.remove(c);
  for (const [mat, geos] of buckets) {
    const merged = geos.length === 1 ? geos[0] : mergeGeometries(geos, false);
    if (geos.length > 1) for (const gg of geos) gg.dispose();
    if (!merged) continue;
    merged.computeBoundingSphere();
    const mesh = new THREE.Mesh(merged, mat);
    mesh.castShadow = !mat.userData.noShadow;
    mesh.receiveShadow = true;
    mesh.userData.keep = true;
    mesh.userData.baked = true;
    node.add(mesh);
  }
}
export function bakeTree(node) {
  bake(node);
  for (const c of node.children) if (c.userData.keep && !c.userData.baked && !c.isMesh) bakeTree(c);
}

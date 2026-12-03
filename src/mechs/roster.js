// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — Registro de constructores de leyendas y cache de modelos ya ensamblados
//  src/mechs/roster.js
// =====================================================================
import { buildAegis } from './legends/aegis.js';
import { buildAtlas } from './legends/atlas.js';
import { buildAura } from './legends/aura.js';
import { buildBastion } from './legends/bastion.js';
import { buildNova } from './legends/nova.js';
import { buildSurco } from './legends/surco.js';
import { buildTaladro } from './legends/taladro.js';
import { buildVega } from './legends/vega.js';
import { buildVolta } from './legends/volta.js';

const HERO_BUILD = {
  atlas: buildAtlas,
  volta: buildVolta,
  surco: buildSurco,
  bastion: buildBastion,
  nova: buildNova,
  taladro: buildTaladro,
  aegis: buildAegis,
  vega: buildVega,
  aura: buildAura,
};
export const HERO_CACHE = {};
export function getHero(id) {
  if (!HERO_CACHE[id]) HERO_CACHE[id] = HERO_BUILD[id]();
  return HERO_CACHE[id];
}

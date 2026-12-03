// =====================================================================
//  IRONSHIFT ARENA: LEGENDS — Datos de las tres eras y las nueve leyendas jugables
//  src/mechs/legends.js
// =====================================================================

export const ERAS = [
  { id: 'retro', name: 'RETRO', sub: 'Era Clásica', color: '#ff8a2b', hex: 0xff8a2b, desc: 'Proporciones heroicas cuadradas, colores primarios saturados y cromo brillante.' },
  { id: 'titan', name: 'TITÁN', sub: 'Era Cinemática', color: '#ff5b3a', hex: 0xff5b3a, desc: 'Armadura multicapa, esqueleto mecánico visible y óptica muy luminosa.' },
  { id: 'neon', name: 'NEÓN', sub: 'Era Prisma', color: '#2fe4ff', hex: 0x2fe4ff, desc: 'Líneas afiladas, placas biseladas sin nariz y neón cian.' },
];
// Las nueve leyendas jugables, en el orden en que aparecen en el hangar.
export const HEROES = {
  atlas: {
    id: 'atlas', era: 'retro', name: 'ATLAS', role: 'Líder de rescate · Equilibrado', vehicle: 'Camión de rescate 6x6', weapon: 'Rifle Pulsar', special: 'Embestida pesada',
    desc: 'Veterano de la era clásica. Pecho de capó, ruedas al hombro y un rifle de alto impacto.',
    hp: 140, shield: 60, rSpeed: 9.2, vSpeed: 23, turn: 3.0, grip: 6, heavy: 1.2, colors: ['#ff5f12', '#efeee8', '#d02a1c'],
    fire: { type: 'pulsar', rate: 0.26, dmg: 24, speed: 64, spread: 0.02, count: 1, color: [2.6, 1.6, 0.5], w: 1.3, len: 1.5 },
    ram: { dmg: 80, cd: 3.4, knock: 1.6, kind: 'heavy' }, stats: { hp: 7, spd: 6, pow: 7 }, accent: 0xffb24a,
  },
  volta: {
    id: 'volta', era: 'retro', name: 'VOLTA', role: 'Explorador · Agilidad', vehicle: 'Buggy de arena', weapon: 'Bláster de Plasma', special: 'Turbo de recarga veloz',
    desc: 'Pequeño y eléctrico. Gafas de piloto, motor a la espalda y un bláster de cadencia altísima.',
    hp: 95, shield: 45, rSpeed: 11, vSpeed: 27, turn: 3.8, grip: 5, heavy: 0.7, colors: ['#12bdb2', '#f2f0e9', '#ffc72a'],
    fire: { type: 'plasma', rate: 0.1, dmg: 8.5, speed: 68, spread: 0.05, count: 1, color: [1.2, 2.6, 0.4], w: 0.8, len: 1.0 },
    ram: { dmg: 48, cd: 1.9, knock: 1.0, kind: 'quick' }, stats: { hp: 4, spd: 9, pow: 5 }, accent: 0xa6ff3d,
  },
  surco: {
    id: 'surco', era: 'retro', name: 'SURCO', role: 'Demolición · Área', vehicle: 'Tractor minero', weapon: 'Lanzagranadas de tambor', special: 'Sacudida sísmica',
    desc: 'Minero de la era clásica. Su pala es un escudo, sus granadas caen en arco y cada turbo agrieta el suelo.',
    hp: 165, shield: 55, rSpeed: 8.4, vSpeed: 20, turn: 2.9, grip: 7.5, heavy: 1.5, colors: ['#2a5bd7', '#e6dfcc', '#c8742a'],
    fire: { type: 'grenade', rate: 0.5, dmg: 30, radius: 2.7, color: [2.6, 1.5, 0.4], w: 1.6, len: 1.0 },
    ram: { dmg: 70, cd: 3.0, knock: 1.8, kind: 'quake' }, stats: { hp: 8, spd: 4, pow: 8 }, accent: 0xffb347,
  },
  bastion: {
    id: 'bastion', era: 'titan', name: 'BASTIÓN', role: 'Asalto pesado · Ofensivo', vehicle: 'Blindado de asalto 8x8', weapon: 'Cañón de Ráfaga', special: 'Embestida térmica',
    desc: 'Una fortaleza andante con llamas forjadas en el blindaje. Su cañón de tres tubos barre la arena.',
    hp: 175, shield: 50, rSpeed: 8, vSpeed: 20, turn: 2.6, grip: 7, heavy: 1.6, colors: ['#2b3036', '#b5602a', '#3dffa0'],
    fire: { type: 'barrage', rate: 0.55, dmg: 11, speed: 58, spread: 0.17, count: 6, color: [2.6, 1.1, 0.3], w: 1.1, len: 1.1 },
    ram: { dmg: 90, cd: 3.8, knock: 1.7, kind: 'thermal' }, stats: { hp: 9, spd: 4, pow: 9 }, accent: 0x3dffa0,
  },
  nova: {
    id: 'nova', era: 'titan', name: 'NOVA', role: 'Velocista · Ofensivo', vehicle: 'Hiperauto de cuña', weapon: 'Cañón de Brazo', special: 'Giro relámpago',
    desc: 'Blanco perla con franjas de carbono. Convierte cada derrape en un torbellino de daño.',
    hp: 105, shield: 50, rSpeed: 10.5, vSpeed: 28, turn: 3.6, grip: 3.6, heavy: 0.9, colors: ['#f1f2f4', '#16181c', '#ff6418'],
    fire: { type: 'armcannon', rate: 0.15, dmg: 13, speed: 72, spread: 0.025, count: 1, color: [2.6, 1.0, 0.25], w: 1.0, len: 1.3 },
    ram: { dmg: 55, cd: 2.7, knock: 1.2, kind: 'spin' }, stats: { hp: 5, spd: 9, pow: 7 }, accent: 0xff7a1a,
  },
  taladro: {
    id: 'taladro', era: 'titan', name: 'TALADRO', role: 'Perforador · Línea', vehicle: 'Perforadora oruga', weapon: 'Riel Perforante', special: 'Barrena imparable',
    desc: 'Coloso de minería profunda. Su riel atraviesa filas enteras y su barrena no se detiene ante nadie.',
    hp: 190, shield: 45, rSpeed: 7.6, vSpeed: 19, turn: 2.5, grip: 8, heavy: 1.7, colors: ['#9e1f2c', '#2b2e33', '#7af0ff'],
    fire: { type: 'rail', rate: 0.66, dmg: 46, range: 44, color: [0.8, 2.4, 2.8], w: 1, len: 1 },
    ram: { dmg: 24, cd: 3.2, knock: 1.2, kind: 'drill' }, stats: { hp: 10, spd: 3, pow: 8 }, accent: 0x7af0ff,
  },
  aegis: {
    id: 'aegis', era: 'neon', name: 'AEGIS', role: 'Tanque táctico · Escudo', vehicle: 'Tanque flotante', weapon: 'Cañón Gemelo', special: 'Embate de escudo',
    desc: 'Paladín de marfil y oro. Su escudo se convierte en el blindaje del tanque flotante.',
    hp: 150, shield: 115, rSpeed: 8.6, vSpeed: 21, turn: 2.9, grip: 4.2, heavy: 1.3, colors: ['#ebe5d6', '#c9a046', '#2fe4ff'],
    fire: { type: 'twin', rate: 0.38, dmg: 15, speed: 66, spread: 0.02, count: 1, burst: 2, burstGap: 0.075, color: [0.5, 2.2, 2.8], w: 1.1, len: 1.4 },
    ram: { dmg: 62, cd: 3.1, knock: 2.1, kind: 'shield' }, stats: { hp: 9, spd: 5, pow: 7 }, accent: 0x2fe4ff,
  },
  vega: {
    id: 'vega', era: 'neon', name: 'VEGA', role: 'Ultra ágil · Evasión', vehicle: 'Monociclo de energía', weapon: 'Doble Bláster', special: 'Fase evasiva',
    desc: 'Dos medias ruedas a la espalda forman su monociclo. Nadie corre más rápido en la arena.',
    hp: 85, shield: 45, rSpeed: 12.2, vSpeed: 32, turn: 4.6, grip: 5.5, heavy: 0.6, colors: ['#1fb486', '#e8eef0', '#5ff7ff'],
    fire: { type: 'dual', rate: 0.085, dmg: 7.5, speed: 74, spread: 0.03, count: 1, color: [0.7, 2.4, 2.8], w: 0.8, len: 1.0 },
    ram: { dmg: 42, cd: 2.3, knock: 1.0, kind: 'phase' }, stats: { hp: 3, spd: 10, pow: 5 }, accent: 0x6ff7ff,
  },
  aura: {
    id: 'aura', era: 'neon', name: 'AURA', role: 'Cazadora aérea · Teledirigido', vehicle: 'Jet VTOL', weapon: 'Enjambre de microcohetes', special: 'Estela de plasma',
    desc: 'Ala de plata y neón magenta. Sus cohetes buscan solos a sus presas y su estela quema el suelo.',
    hp: 100, shield: 60, rSpeed: 10.8, vSpeed: 30, turn: 3.9, grip: 4.2, heavy: 0.8, colors: ['#e4e6ee', '#5b34d6', '#ff4fd8'],
    fire: { type: 'missile', rate: 0.6, dmg: 12, speed: 30, count: 4, spread: 0.55, homing: 7, color: [2.8, 0.8, 2.4], w: 1.0, len: 0.8 },
    ram: { dmg: 40, cd: 2.5, knock: 1.1, kind: 'plasma' }, stats: { hp: 5, spd: 9, pow: 7 }, accent: 0xff5fe0,
  },
};
export const HERO_ORDER = ['atlas', 'volta', 'surco', 'bastion', 'nova', 'taladro', 'aegis', 'vega', 'aura'];

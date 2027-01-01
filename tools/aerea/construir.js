#!/usr/bin/env node
// El dibujo del juego original, para la vista aérea: los mismos archivos de src/js (el lápiz y la acuarela, las
// personas, la cocina de Tejas Verdes, la salita, la escalera), juntos en tools/aerea/dibujo_original.js, con lo poco
// que el resto del juego les daría (game, la hora, las burbujas…) puesto aquí, vacío. Así la escena se ve como el
// juego, y si el juego cambia su dibujo, basta con correr esto otra vez.
//   node tools/aerea/construir.js
const fs = require('fs'), path = require('path');
const RAIZ = path.resolve(__dirname, '../..'), SRC = p => path.join(RAIZ, 'src', p);
const ARCHIVOS = ['00-base.js', '01-dibujo-a-mano.js', '05-personas.js', '06-caras.js', '07-personajes-trazados.js', '09-personaje-por-piezas.js', '11-cocina-tejas-verdes.js', '12-salita-cuesta-del-huerto.js', '15-pieza-de-ana.js'];
const mapas = Object.fromEntries(fs.readdirSync(SRC('mapas')).filter(f => f.endsWith('.tmj')).sort().map(f => [f.replace('.tmj', ''), JSON.parse(fs.readFileSync(SRC('mapas/' + f), 'utf8'))]));
const personajes = JSON.parse(fs.readFileSync(SRC('datos/personajes.json'), 'utf8'));
// (el aspecto de cada una: el de Ana está en src/js/24-personajes.js; el de los demás, en src/datos/personajes.json)
const ana = fs.readFileSync(SRC('js/24-personajes.js'), 'utf8').match(/const ANA = \{ look: (\{[^}]*\})/)[1];
const LOOKS = `{ ana: ${ana}, ${Object.entries(personajes).map(([k, v]) => `${k}: ${JSON.stringify(k === 'matthew' ? { ...v.look, hatDark: undefined } : v.look)}`).join(', ')} }`;
// (sin src/js/08-titeres.js —1 MB de títeres trazados, que el dibujo de siempre, «en código», no usa—: solo sus nombres)
const TITERES = 'const RIG = {}, CKIT = {}, CANIM = {}; function rigDraw(){ return false; }';
// (afuera: el mapa de Avonlea, los campos, el suelo pintado, los árboles y las casas —enteros—; de los animales y del
// bucle, solo sus dibujos: cada función o constante, sacada por su nombre)
const AFUERA = ['02-mapa-avonlea.js', '03-corrales-y-campos.js', '04-suelo-pintado.js', '10-arboles-y-casas.js'];
const SACAR = { '30-animales-vacas.js': ['drawCow', 'cartC8', 'c8Dir', 'cartAxes', 'CART_W', 'cartSeat', 'cartFromDriver', 'HORSE', 'drawCartHorse', 'drawCartBody', 'drawCart', 'pushCart'],
  '57-animales-granjas.js': ['drawSheep', 'drawHorse', 'drawHen', 'drawPig', 'drawDuck', 'drawCat'], '53-bucle.js': ['sueloPintar'] };
function sacar(f, nombre){   // (desde «function nombre(» o «const nombre» al principio de una línea, hasta que cierran sus llaves y termina la línea)
  const t = fs.readFileSync(SRC('js/' + f), 'utf8'), m = new RegExp('^(function ' + nombre + '\\(|const ' + nombre + '\\b)', 'm').exec(t);
  if (!m) throw new Error(f + ': no está ' + nombre);
  let i = m.index, d = 0, abrio = false, q = null;
  for (; i < t.length; i++) { const ch = t[i];
    if (q) { if (ch === '\\') i++; else if (ch === q) q = null; continue; }
    if (ch === "'" || ch === '"' || ch === '`') q = ch; else if (ch === '{') { d++; abrio = true; } else if (ch === '}') d--;
    else if (ch === '\n' && d === 0 && (abrio || !/[,(\[]\s*$/.test(t.slice(m.index, i)))) break; }
  return t.slice(m.index, i); }
let js = (ARCHIVOS.map(f => `// ---- src/js/${f}\n` + fs.readFileSync(SRC('js/' + f), 'utf8') + (f.startsWith('07-') ? '\n' + TITERES : '')).join('\n') + '\n' + AFUERA.map(f => `// ---- src/js/${f}\n` + fs.readFileSync(SRC('js/' + f), 'utf8')).join('\n')
  + '\n' + Object.entries(SACAR).map(([f, ns]) => `// ---- de src/js/${f}: ${ns.join(', ')}\n` + ns.map(n => sacar(f, n)).join('\n')).join('\n')).replace('/*@mapas*/', () => JSON.stringify(mapas));
js += `
// ---- lo que el resto del juego les daría (aquí, vacío o fijo)
var CACHE_ON = false, bubbles = [];
let game = { inv: {}, table: null, scene: 'gg', ground: [], hasCan: false }, TT = 0, PEOPLE = {}, ana = {}, diana = {}, toby = {};
const NAMES = {}, hourNow = () => 15, today = () => 0, conNombres = t => t;
const KX = { aparador: lugar('cocina', 'aparador'), fregadero: lugar('cocina', 'fregadero'), silla: lugar('cocina', 'silla') };
const LOOKS = ${LOOKS};
window.ORIGINAL = { T, KIT, INK, blob, ell, line, hatch, rng, paper, drawPerson, LOOKS, drawKitchen, drawTable, drawAparador, drawFregadero, drawSilla, drawStairsUp, drawParlour, TABLE, STOVE, KDOOR, SEATS, KX, STAIRS,
  // (afuera)
  U, WW, WH, GG, OS, BARN, PUMP, LAKE, HOUSES, AREAS, BEDS, FIELDS, props, trees, bushes, drawProp, drawTree, drawCow, drawHorse, drawHen, drawCat, drawSheep, drawPig, drawDuck,
  sueloPintar, paths, inLake, inBrook, inSea, inHouses, nearFence, treesNear, inAreas, inBeds, cartC8, c8Dir, cartAxes, cartSeat, cartFromDriver, pushCart, drawCart, drawCartHorse, drawCartBody, PUMP_: () => PUMP, otroCuadro: () => { FRAME++; },
  anaEn: (x, y) => { ana.x = x; ana.y = y; },
  hervir: v => { boil = v; }, estacion: v => { S = v; }, afuera: v => { drawingOut = v; }, cocinando: v => { game.cooking = v; } };
})();
`;
// (tiene que ser JavaScript válido)
new (require('vm').Script)(js, { filename: 'dibujo_original.js' });
const salida = path.join(__dirname, 'dibujo_original.js');
fs.writeFileSync(salida, '/* GENERADO por tools/aerea/construir.js desde src/js (el dibujo del juego original): no editar a mano. */\n' + js);
console.log('→ ' + path.relative(RAIZ, salida) + ' (' + Math.round(js.length / 1024) + ' KB)');

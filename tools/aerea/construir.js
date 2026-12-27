#!/usr/bin/env node
// El dibujo del juego original, para la vista aérea: los mismos archivos de src/js (el lápiz y la acuarela, las
// personas, la cocina de Tejas Verdes, la salita, la escalera), juntos en tools/aerea/dibujo_original.js, con lo poco
// que el resto del juego les daría (game, la hora, las burbujas…) puesto aquí, vacío. Así la escena se ve como el
// juego, y si el juego cambia su dibujo, basta con correr esto otra vez.
//   node tools/aerea/construir.js
const fs = require('fs'), path = require('path');
const RAIZ = path.resolve(__dirname, '../..'), SRC = p => path.join(RAIZ, 'src', p);
const ARCHIVOS = ['00-base.js', '01-dibujo-a-mano.js', '05-personas.js', '06-caras.js', '07-personajes-trazados.js', '09-personaje-por-piezas.js', '11-cocina-tejas-verdes.js', '12-salita-cuesta-del-huerto.js', '15-pieza-de-ana.js'];
const mapas = Object.fromEntries(fs.readdirSync(SRC('mapas')).filter(f => f.endsWith('.tmj') && f !== 'avonlea.tmj').sort().map(f => [f.replace('.tmj', ''), JSON.parse(fs.readFileSync(SRC('mapas/' + f), 'utf8'))]));
const personajes = JSON.parse(fs.readFileSync(SRC('datos/personajes.json'), 'utf8'));
// (el aspecto de cada una: el de Ana está en src/js/24-personajes.js; el de los demás, en src/datos/personajes.json)
const ana = fs.readFileSync(SRC('js/24-personajes.js'), 'utf8').match(/const ANA = \{ look: (\{[^}]*\})/)[1];
const LOOKS = `{ ana: ${ana}, ${Object.entries(personajes).map(([k, v]) => `${k}: ${JSON.stringify(v.look)}`).join(', ')} }`;
// (sin src/js/08-titeres.js —1 MB de títeres trazados, que el dibujo de siempre, «en código», no usa—: solo sus nombres)
const TITERES = 'const RIG = {}, CKIT = {}, CANIM = {}; function rigDraw(){ return false; }';
let js = ARCHIVOS.map(f => `// ---- src/js/${f}\n` + fs.readFileSync(SRC('js/' + f), 'utf8') + (f.startsWith('07-') ? '\n' + TITERES : '')).join('\n').replace('/*@mapas*/', () => JSON.stringify(mapas));
js += `
// ---- lo que el resto del juego les daría (aquí, vacío o fijo)
var CACHE_ON = false, bubbles = [];
let game = { inv: {}, table: null, scene: 'gg' }, TT = 0, PEOPLE = {}, ana = {}, diana = {}, toby = {};
const NAMES = {}, hourNow = () => 15, today = () => 0;
const KX = { aparador: lugar('cocina', 'aparador'), fregadero: lugar('cocina', 'fregadero'), silla: lugar('cocina', 'silla') };
const LOOKS = ${LOOKS};
window.ORIGINAL = { T, KIT, INK, blob, ell, line, hatch, rng, paper, drawPerson, LOOKS, drawKitchen, drawTable, drawAparador, drawFregadero, drawSilla, drawStairsUp, drawParlour, TABLE, STOVE, KDOOR, SEATS, KX, STAIRS,
  hervir: v => { boil = v; }, estacion: v => { S = v; }, afuera: v => { drawingOut = v; }, cocinando: v => { game.cooking = v; } };
})();
`;
// (tiene que ser JavaScript válido)
new (require('vm').Script)(js, { filename: 'dibujo_original.js' });
const salida = path.join(__dirname, 'dibujo_original.js');
fs.writeFileSync(salida, '/* GENERADO por tools/aerea/construir.js desde src/js (el dibujo del juego original): no editar a mano. */\n' + js);
console.log('→ ' + path.relative(RAIZ, salida) + ' (' + Math.round(js.length / 1024) + ' KB)');

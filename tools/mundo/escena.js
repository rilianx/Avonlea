// La escena para dibujar: vive unas horas del mundo (las vidas de Tejas Verdes, o una situación de situaciones.json)
// y anota, cada pocos segundos de juego, lo que se ve de cada uno: dónde está (lugar, o de qué cuadrante a cuál va),
// qué hace, su cuadro —postura, mirada, lo que tiene en la mano, el gesto: el se_ve de su verbo— y junto a qué; y lo que
// dicen. Es lo que el traductor (tools/cuerpo/escena.html) convierte en cuerpos que se mueven.
// Uso: node tools/mundo/escena.js [--dia 5] [--desde 6] [--horas 2] [--quienes ana,marilla,matthew] [--situacion el_reto]
//      [--marcas tools/cuerpo/escenas/rachel.js] [--paso 0.1] [--salida tools/cuerpo/escenas/manana.js] [--titulo "…"]
const fs = require('fs'), path = require('path');
const RAIZ = path.resolve(__dirname, '..', '..');
const { datos } = require('../lenguaje/construir.js'), { Mundo } = require('./mundo.js'), { grabar } = require('./grabar.js');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const D = datos(path.join(RAIZ, 'docs', 'lenguaje')), G = Mundo.geografia();
// (--marcas <archivo>: no vuelve a grabar; a la escena que ya está le pone las acotaciones que tiene ahora el guion, a las mismas líneas)
if (arg('marcas')) {
  const A = path.resolve(RAIZ, arg('marcas')), S0 = new Function('ESCENAS', fs.readFileSync(A, 'utf8') + ';return ESCENAS[0]')([]), de = {}; let n = 0;
  (function ve(o){ if (!o || typeof o !== 'object') return; if (o.q && typeof o.t === 'string' && o.marcas) de[o.q + '|' + o.t] = o.marcas; for (const k in o) ve(o[k]); })([D.escenas, D.charlas]);
  for (const p of S0.pasos) if (p.dice) { const m = de[p.q + '|' + p.dice]; if (m) { p.marcas = m; n++; } else delete p.marcas; }
  fs.writeFileSync(A, '// generado por node tools/mundo/escena.js (no se edita)\nESCENAS.push(' + JSON.stringify(S0) + ');\n'); console.log(`${path.relative(RAIZ, A)}: ${n} líneas con acotaciones`); process.exit(0); }
// (la escena: una situación armada, o unas horas de las vidas)
const SIT = arg('situacion') ? JSON.parse(fs.readFileSync(path.join(__dirname, 'situaciones.json'), 'utf8')).situaciones.find(s => s.id === arg('situacion')) : null;
if (arg('situacion') && !SIT) throw new Error('no hay situación ' + arg('situacion'));
const salida = grabar(D, G, { sit: SIT, dia: SIT ? SIT.dia : +arg('dia', 5), hora: SIT ? SIT.hora : +arg('desde', 6), horas: +arg('horas', SIT ? SIT.horas : 2), paso: +arg('paso', .1), quienes: SIT ? SIT.quienes : arg('quienes', 'ana,marilla,matthew').split(','), semilla: +arg('semilla', 1), titulo: arg('titulo') });   // (tools/mundo/grabar.js)
const { pasos, lugares } = salida;
const ARCH = path.resolve(RAIZ, arg('salida', 'tools/cuerpo/escenas/escena.js'));
fs.mkdirSync(path.dirname(ARCH), { recursive: true });
fs.writeFileSync(ARCH, '// generado por node tools/mundo/escena.js (no se edita)\nESCENAS.push(' + JSON.stringify(salida) + ');\n');
const verbos = {}; for (const p of pasos) if (p.que) verbos[p.que] = (verbos[p.que] || 0) + 1;
console.log(`${path.relative(RAIZ, ARCH)}: ${pasos.length} cambios, ${Object.keys(lugares).length} lugares; hacen: ${Object.keys(verbos).join(', ')}`);

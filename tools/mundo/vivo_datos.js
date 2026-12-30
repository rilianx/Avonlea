#!/usr/bin/env node
// Los datos del mundo lógico para los playgrounds (tools/mundo/vivo.js): lo que compila el lenguaje (docs/lenguaje/), la
// geografía y qué motor lo juega. Uso: node tools/mundo/vivo_datos.js [--sin-revisar] → tools/mundo/datos_vivo.js (generado: no se edita)
const fs = require('fs'), path = require('path'), { datos } = require('../lenguaje/construir.js');
const raiz = path.resolve(__dirname, '..', '..'), D = datos(path.join(raiz, 'docs', 'lenguaje'));
const { historias, escenas, voces, ...R } = D, S = { ...R, historias: {}, escenas: {}, voces: Array.isArray(voces) ? [] : {} };   // (sin las historias: las vidas de todos los días)
fs.writeFileSync(path.join(__dirname, 'datos_vivo.js'), '// generado por node tools/mundo/vivo_datos.js (no se edita)\nvar LENGUAJE = ' + JSON.stringify(S) + ';\nvar GEOGRAFIA = ' + JSON.stringify(JSON.parse(fs.readFileSync(path.join(__dirname, 'geografia.json'), 'utf8'))) + ';\n');
console.log('→ tools/mundo/datos_vivo.js · ' + Object.keys(S.verbos).length + ' verbos');
// (y se revisan solas las acciones que cambiaron: tools/lenguaje/al_dia.js)
if (!process.argv.includes('--sin-revisar')) process.exitCode = require('child_process').spawnSync(process.execPath, [path.join(raiz, 'tools', 'lenguaje', 'al_dia.js')], { stdio: 'inherit' }).status || 0;

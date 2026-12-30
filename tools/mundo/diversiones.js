#!/usr/bin/env node
/* LAS CIEN MANERAS DE DIVERTIRSE SOLA: revisa docs/lenguaje/vidas/diversiones.ts y escribe la lista para leer.
     node tools/mundo/diversiones.js [el_libro.txt]
   Revisa que sean cien, que cada gesto, acción, manera de andar y fantasía exista; y, si se le da el texto del libro
   (Project Gutenberg, con «CHAPTER I.»), que cada cita esté, palabra por palabra, en su capítulo. → docs/DIVERSIONES.md */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), raiz = path.join(__dirname, '../..');
const { datos } = require('../lenguaje/construir.js'), D = datos(path.join(raiz, 'docs/lenguaje'));
const C = vm.createContext({ console, Math, JSON }); C.window = C;
for (const f of ['estilos_bn', 'acciones_bn', 'bruscos', 'esqueleto', 'avatares', 'dibujo', 'movimientos', 'gestos', 'gestos_sola']) { const p = path.join(raiz, 'tools/cuerpo', f + '.js'); if (fs.existsSync(p)) try { vm.runInContext(fs.readFileSync(p, 'utf8'), C, { filename: f }); } catch (e) { if (!/_bn|bruscos/.test(f)) throw e; } }
const hay = vm.runInContext('({ gestos: Object.keys(Gestos.GESTOS), andar: Object.keys(Esqueleto.ESTILOS.caminar), acciones: Object.keys(Movimientos) })', C);
const mal = [], G = new Set(hay.gestos), An = new Set(hay.andar), Ac = new Set(hay.acciones), usados = new Set();
const pasos = L => L.flatMap(p => p.uno ? pasos(p.uno) : [p]);
for (const [id, d] of Object.entries(D.diversiones)) {
  for (const p of pasos(d.hace)) { if (p.gesto) { usados.add(p.gesto); if (!G.has(p.gesto)) mal.push(`${id}: no hay gesto «${p.gesto}»`); } for (const a of [p.anda, p.como, p.cerca, p.atras]) if (a && !An.has(a)) mal.push(`${id}: no hay manera de andar «${a}»`); if (p.accion && !Ac.has(p.accion)) mal.push(`${id}: no hay acción «${p.accion}»`); }
  if (d.imagina && !D.fantasias[d.imagina]) mal.push(`${id}: no hay fantasía «${d.imagina}»`);
  if (!(d.dice || d.piensa)) mal.push(`${id}: no dice nada`); if (!!d.libro !== !!d.cita) mal.push(`${id}: capítulo sin cita, o cita sin capítulo`); }
for (const [id, f] of Object.entries(D.fantasias)) for (const a of f.anda) if (!An.has(a)) mal.push(`${id}: no hay manera de andar «${a}»`);
// (los ratos largos: que sus juegos existan, y que no quede ningún juego fuera de todos)
const enRato = new Set(); for (const [id, r] of Object.entries(D.ratos)) { for (const k of [...r.vuelve, ...r.entremedio]) { enRato.add(k); if (!D.diversiones[k]) mal.push(`rato ${id}: no hay juego «${k}»`); } if (r.imagina && !D.fantasias[r.imagina]) mal.push(`rato ${id}: no hay fantasía «${r.imagina}»`); }
for (const id of Object.keys(D.diversiones)) if (!enRato.has(id)) mal.push(`${id}: no está en ningún rato largo`);
const deOcurrencias = [...Object.entries(D.ocurrencias), ...Object.entries(D.diversiones).flatMap(([k, d]) => pasos(d.hace).filter(p => p.sigue).flatMap(p => [[k, p.al_posarse], [k, p.al_volar]]))]; for (const [k, L] of deOcurrencias) for (const x of L) for (const g of x.hace) { usados.add(g); if (!G.has(g) && !An.has(g) && g !== 'salta') mal.push(`ocurrencia de ${k}: no hay «${g}»`); }
for (const k of Object.keys(D.ocurrencias)) if (!G.has(k) && !An.has(k) && !D.diversiones[k] && !/^(de_pie|sentada_suelo|agachada)$/.test(k)) mal.push(`ocurrencias de «${k}»: no es un juego, un gesto ni una manera de andar`);
const n = Object.keys(D.diversiones).length; if (n !== 100) mal.push(`son ${n}, no 100`);
if (process.argv[2]) {
  const t = fs.readFileSync(process.argv[2], 'utf8'), limpio = s => s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/_/g, '').replace(/\s+/g, ' ').toLowerCase(), V = { I: 1, V: 5, X: 10, L: 50 };
  const rom = s => [...s].reduce((a, c, i) => a + (V[s[i + 1]] > V[c] ? -V[c] : V[c]), 0), P = t.split(/\nCHAPTER ([IVXL]+)\.? /), cap = {}; for (let i = 1; i < P.length; i += 2) cap[rom(P[i])] = limpio(P[i + 1]);
  for (const [id, d] of [...Object.entries(D.diversiones), ...Object.entries(D.fantasias)]) if (d.cita && !cap[d.libro]?.includes(limpio(d.cita))) mal.push(`${id}: «${d.cita}» no está en el capítulo ${d.libro}` + (Object.keys(cap).filter(k => cap[k].includes(limpio(d.cita))).map(k => ` (sí en el ${k})`).join(''))); }
if (mal.length) { console.error(mal.join('\n')); process.exit(1); }
const GR = { andar: 'Andar de otra manera', animales: 'Mariposas y animales', agua: 'El agua', flores: 'Flores y árboles', mirar: 'Sentarse a mirar', palabras: 'Leer, escribir, decir', imaginar: 'Imaginarse que es otra', cuerpo: 'Con el cuerpo' };
const dic = d => (d.dice || d.piensa.map(t => `(${t})`))[0]; let k = 0, del = 0;
let S = `# Cien maneras de divertirse sola\n\n<!-- lo escribe tools/mundo/diversiones.js a partir de docs/lenguaje/vidas/diversiones.ts -->\n\nLos primeros días de Ana en Tejas Verdes, cuando todavía no tiene con quién jugar. Se juegan en los dos playgrounds (✨ arriba): una a una, o dejando que Ana las vaya mezclando sola.\n\nLas que tienen capítulo salen del libro, con su frase; las demás son ideas propias.\n`;
for (const [g, t] of Object.entries(GR)) { S += `\n## ${t}\n\n`; for (const d of Object.values(D.diversiones).filter(d => d.grupo === g)) { S += `${++k}. ${d.icono} **${d.titulo}.** «${dic(d).replace(/[«»]/g, '"')}»${d.libro ? ` — cap. ${d.libro}: *${d.cita}*` : ''}\n`; if (d.libro) del++; } }
S += `\n## Lo que se imagina\n\nUna fantasía dura un rato y tiñe lo que hace después: cómo camina y qué dice al pasar cerca de un árbol, del agua o de un animal.\n\n${Object.values(D.fantasias).map(f => `- ${f.icono} **${f.titulo}**${f.libro ? ` (cap. ${f.libro})` : ''}: «${Object.values(f.al_pasar)[0][0]}»`).join('\n')}\n`;
S += `\n## Los ratos largos\n\nDe cinco a diez minutos con lo mismo, sin apuro: vuelve una y otra vez a lo que más le gusta, y entremedio hace otras cosas parecidas, en el orden que se le ocurra.\n\n${Object.values(D.ratos).map(r => `- ${r.icono} **${r.titulo}.** «${r.dice}» Vuelve a: ${r.vuelve.map(k => D.diversiones[k].titulo.toLowerCase()).join('; ')}. Entremedio: ${r.entremedio.map(k => D.diversiones[k].titulo.toLowerCase()).join('; ')}.`).join('\n')}\n`;
fs.writeFileSync(path.join(raiz, 'docs/DIVERSIONES.md'), S);
console.log(`${n} diversiones (${del} del libro, ${n - del} propias), ${Object.keys(D.fantasias).length} fantasías, ${deOcurrencias.reduce((a, [, L]) => a + L.length, 0)} ocurrencias, ${usados.size} gestos${process.argv[2] ? '; citas revisadas' : ''} → docs/DIVERSIONES.md`);

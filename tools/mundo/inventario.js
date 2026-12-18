#!/usr/bin/env node
// EL INVENTARIO: todo lo que sabe hacer el planificador del juego (src/js/58-fichas-y-planificador.js —sus acciones,
// sus metas, sus favores, su estado— y sus cosas, lugares y personas), y cómo está en el lenguaje (docs/lenguaje/).
// La lista del juego se saca del juego mismo (sin navegador: tools/mundo/sin_navegador.js); la clasificación de cada
// cosa está en tools/mundo/equivalencias.js. Se revisa que no falte ninguna, que los verbos del lenguaje que nombra
// existan, y que las piezas que faltan estén declaradas. Y el núcleo: las operaciones del motor sobre las que se
// construye todo lo demás, y en cuáles se apoya cada verbo del lenguaje.
// Escribe docs/INVENTARIO.md. Sale con error si algo del juego no está clasificado o la tabla nombra algo que no existe.
// Uso: node tools/mundo/inventario.js
const fs = require('fs'), path = require('path');
const RAIZ = path.resolve(__dirname, '..', '..'), SALIDA = path.join(RAIZ, 'docs', 'INVENTARIO.md');
const { datos } = require('../lenguaje/construir.js'), EQ = require('./equivalencias.js');

// ---------------------------------------------------------------- el juego (su planificador)
const { cargarJuego } = require('./sin_navegador.js');
const J = cargarJuego();
const juego = JSON.parse(J.ev(`JSON.stringify({
  verbos: [...new Set([...String(verbs).matchAll(/add\\('([a-z_]+)'/g)].map(m => m[1]).concat(Object.values(THINGS).map(t => t.hace).filter(Boolean)).concat(/d\\.hace \\|\\| '(\\w+)'/.exec(String(verbs))?.[1] || []))],
  metas: Object.keys(G), favores: Object.keys(FAVORS), estado: Object.keys(wmNow()),
  cosas: Object.keys(THINGS), lugares: Object.keys(WP), personas: WM_PEOPLE(), nombres: Object.fromEntries(WM_PEOPLE().map(k => [k, wmName(k)]))
})`));

// ---------------------------------------------------------------- el lenguaje
const D = datos(path.join(RAIZ, 'docs', 'lenguaje')), G = JSON.parse(fs.readFileSync(path.join(__dirname, 'geografia.json'), 'utf8'));
const fallas = [];

// (cada sección: que todo lo del juego esté clasificado, y nada de más)
const SECCIONES = [['verbos', 'las acciones'], ['metas', 'las metas'], ['favores', 'los favores'], ['estado', 'el estado']];
for (const [s, t] of SECCIONES) {
  for (const k of juego[s]) if (!EQ[s][k]) fallas.push(`${t}: «${k}» está en el juego y no en equivalencias.js`);
  for (const k of Object.keys(EQ[s])) if (!juego[s].includes(k)) fallas.push(`${t}: «${k}» está en equivalencias.js y ya no en el juego`);
  for (const [k, e] of Object.entries(EQ[s])) {
    const tipos = ['esta', 'arma', 'falta'].filter(x => e[x]); if (tipos.length !== 1) fallas.push(`${t}: «${k}» tiene que ser una de esta, arma o falta`);
    for (const v of s === 'estado' ? [] : e.esta || []) if (/^[a-zñ_]+$/.test(v) && !D.verbos[v])   // (en el estado son partes del estado, no verbos)
      fallas.push(`${t}: «${k}» dice que lo hace «${v}», que no es un verbo del lenguaje`);
    for (const p of e.falta || []) if (!EQ.piezas[p]) fallas.push(`${t}: «${k}» necesita la pieza «${p}», que no está declarada`);
  }
}

// ---------------------------------------------------------------- las cosas, los lugares y las personas (por nombre)
const clases = new Set(Object.values(D.cosas?.tipos || {}).map(t => t.es).filter(Boolean));
const cosas = juego.cosas.map(x => ({ x, hay: !!(D.cosas?.tipos?.[x] || clases.has(x)), alias: EQ.alias.cosas[x] }));
const inv = Object.fromEntries(Object.entries(G.alias).map(([l, w]) => [w, l]));   // (el lugar del mundo → el de las historias)
const lugares = juego.lugares.map(x => { const l = D.lugares[x] ? x : EQ.alias.lugares[x] || inv[x]; return { x, hay: !!(l && D.lugares[l]), como: l && l !== x ? l : null }; });
const personas = juego.personas.map(x => ({ x, hay: !!D.personas[x], nombre: juego.nombres[x] }));

// ---------------------------------------------------------------- el núcleo: las operaciones del motor
// Todo verbo del lenguaje es un primitivo (lo hace el motor), una receta (pasos), una búsqueda (un plan) o uno de
// mapa (un camino). Un primitivo usa estas operaciones; lo demás, se arma con primitivos
const NUCLEO = {
  durar: 'tomar un tiempo haciendo algo (dura)',
  estar_en: 'hacerse en un lugar, junto a un mueble (donde, junto_a): si no está, primero va',
  cambiar: 'cambiar el estado al empezar, al terminar o si lo dejan (empieza, deja, si_se_deja): deja, suma, olvida, si, mueve —una cosa de un sitio a otro—, recado',
  pedir: 'poder hacerse solo si se cumple algo (pide)',
  usar: 'necesitar una cosa a mano (usa), y cuál de una clase',
  ir: 'ir a un lugar por el mapa (mapa: ir_a, correr_a)',
  decir: 'decir una línea, una charla (decir, las escenas, charlar)',
  // (las operaciones con nombre: opera —lo que no es durar ni cambiar el estado—)
  esperar: 'esperar a que se cumpla algo; quieto: sin irse —quedarse— (opera: esperar)',
  hacer_recado: 'hacer lo que está en una lista del estado: un recado (opera: hacer_recado)',
  charlar: 'decirse una charla entre varios, con su guion (opera: charlar)',
}
function usa(v){
  const d = D.verbos[v], L = new Set();
  if (d.tipo === 'mapa') L.add('ir');
  if (d.tipo === 'primitivo') {
    if (d.dura) L.add('durar'); if (d.donde || d.junto_a) L.add('estar_en'); if ((d.deja || []).length || (d.empieza || []).length || (d.si_se_deja || []).length) L.add('cambiar');
    if (d.pide) L.add('pedir'); if ((d.usa || []).some(x => D.cosas?.tipos?.[x] || clases.has(x))) L.add('usar'); if (d.opera) L.add(d.opera); if ((d.deja || []).some(e => e.e === 'mueve' || e.e === 'recado')) L.add('cambiar'); if (d.de_conversar) L.add('decir');
  }
  return [...L];
}
const porTipo = {}; for (const [v, d] of Object.entries(D.verbos)) (porTipo[d.tipo] ||= []).push(v);
const usoNucleo = {}; for (const v of porTipo.primitivo || []) for (const o of usa(v)) (usoNucleo[o] ||= []).push(v);

// ---------------------------------------------------------------- el informe
const n = s => Object.values(EQ[s]).reduce((a, e) => (e.esta ? a.esta++ : e.arma ? a.arma++ : a.falta++, a), { esta: 0, arma: 0, falta: 0 });
const cuenta = Object.fromEntries(SECCIONES.map(([s]) => [s, n(s)]));
const desbloquea = {}; for (const [s] of SECCIONES) for (const [k, e] of Object.entries(EQ[s])) for (const p of e.falta || []) (desbloquea[p] ||= []).push(`${k} (${{ verbos: 'acción', metas: 'meta', favores: 'favor', estado: 'estado' }[s]})`);
const fila = (k, e) => `| \`${k}\` | ${e.esta ? '✅ está: ' + e.esta.map(x => '`' + x + '`').join(', ') : e.arma ? '🧩 se arma: ' + e.arma : '⛔ falta: ' + e.falta.map(p => '**' + p + '**').join(', ')} | ${e.nota || ''} |`;
const L = [];
L.push('# El inventario: el juego y el lenguaje', '',
  '> Generado por `node tools/mundo/inventario.js` (no editar a mano): la lista del juego sale del juego (su planificador,',
  '> `src/js/58-fichas-y-planificador.js`); la clasificación, de `tools/mundo/equivalencias.js`.', '',
  'Para que el juego solo dibuje y el lenguaje decida qué pasa, todo lo que el juego sabe hacer tiene que poder decirse en',
  'el lenguaje. Cada cosa del juego está en una de tres: **✅ está** (un verbo del lenguaje lo hace), **🧩 se arma** (se',
  'escribe con lo que el lenguaje ya tiene: es contenido) o **⛔ falta** (necesita una pieza general que el lenguaje no tiene).', '',
  '## En resumen', '',
  '| | ✅ está | 🧩 se arma | ⛔ falta |', '|---|---|---|---|',
  ...SECCIONES.map(([s, t]) => `| ${t[0].toUpperCase() + t.slice(1)} (${juego[s].length}) | ${cuenta[s].esta} | ${cuenta[s].arma} | ${cuenta[s].falta} |`),
  `| Las cosas (${cosas.length}) | ${cosas.filter(c => c.hay).length} | ${cosas.filter(c => !c.hay).length} (declararlas) | — |`,
  `| Los lugares (${lugares.length}) | ${lugares.filter(c => c.hay).length} | ${lugares.filter(c => !c.hay).length} (declararlos) | — |`,
  `| Las personas (${personas.length}) | ${personas.filter(c => c.hay).length} | ${personas.filter(c => !c.hay).length} (declararlas) | — |`, '',
  '## Las piezas que faltan', '',
  'Lo general: cada pieza, cuando esté, deja escribir varias cosas del juego. En orden: las que más desbloquean primero.', '',
  '| Pieza | Qué es | Desbloquea |', '|---|---|---|',
  ...Object.entries(EQ.piezas).sort((a, b) => (desbloquea[b[0]] || []).length - (desbloquea[a[0]] || []).length).map(([p, t]) => `| **${p}** | ${t} | ${(desbloquea[p] || []).length}: ${(desbloquea[p] || []).join(', ')} |`), '',
  '## El núcleo: sobre qué se construye todo', '',
  `El lenguaje tiene ${Object.keys(D.verbos).length} verbos: ${(porTipo.primitivo || []).length} primitivos (los hace el motor), ${(porTipo.receta || []).length} recetas (pasos de otros verbos), ${(porTipo.busca || []).length} búsquedas (un plan), ${(porTipo.mapa || []).length} de mapa (un camino) y ${(porTipo.acto || []).length} actos de habla. Las recetas, las búsquedas y las vidas se arman con los demás; los primitivos usan estas operaciones del motor (y cuántos usan cada una):`, '',
  '| Operación | Qué hace | Primitivos que la usan |', '|---|---|---|',
  ...Object.entries(NUCLEO).map(([o, t]) => `| \`${o}\` | ${t} | ${(usoNucleo[o] || []).length}${o === 'ir' ? ' (y los de mapa)' : ''} |`), '',
  'Una acción nueva del juego que «se arma» es un primitivo con estas operaciones, o una receta de otros verbos: contenido, no motor.', '');
for (const [s, t] of SECCIONES) {
  L.push(`## ${t[0].toUpperCase() + t.slice(1)} del planificador`, '', '| En el juego | En el lenguaje | Nota |', '|---|---|---|', ...juego[s].filter(k => EQ[s][k]).map(k => fila(k, EQ[s][k])), '');
}
L.push('## Las cosas, los lugares y las personas', '',
  '**Las cosas** del juego que el lenguaje todavía no declara: ' + cosas.filter(c => !c.hay).map(c => '`' + c.x + '`').join(', ') + '.',
  'Ya están: ' + cosas.filter(c => c.hay).map(c => '`' + c.x + '`' + (c.alias ? ` (${c.alias})` : '')).join(', ') + '.', '',
  '**Los lugares** que faltan: ' + lugares.filter(c => !c.hay).map(c => '`' + c.x + '`').join(', ') + '. Ya están: ' + lugares.filter(c => c.hay).map(c => '`' + c.x + '`' + (c.como ? ` (${c.como})` : '')).join(', ') + '.', '',
  '**Las personas** que faltan: ' + personas.filter(c => !c.hay).map(c => `\`${c.x}\` (${c.nombre})`).join(', ') + '. Ya están: ' + personas.filter(c => c.hay).map(c => '`' + c.x + '`').join(', ') + '.', '');
if (fallas.length) L.push('## ✘ Lo que no cuadra', '', ...fallas.map(f => '- ' + f), '');
fs.writeFileSync(SALIDA, L.join('\n'));

// ---------------------------------------------------------------- en la pantalla
const linea = s => `${cuenta[s].esta} están, ${cuenta[s].arma} se arman, ${cuenta[s].falta} faltan`;
process.stdout.write(`→ ${path.relative(RAIZ, SALIDA)}\n` + SECCIONES.map(([s, t]) => `  ${t.padEnd(13)} ${String(juego[s].length).padStart(2)}: ${linea(s)}\n`).join('')
  + `  cosas ${cosas.filter(c => c.hay).length}/${cosas.length}, lugares ${lugares.filter(c => c.hay).length}/${lugares.length}, personas ${personas.filter(c => c.hay).length}/${personas.length}\n`
  + `  piezas que faltan: ${Object.keys(EQ.piezas).length ? '' : 'ninguna'}${Object.keys(EQ.piezas).sort((a, b) => (desbloquea[b] || []).length - (desbloquea[a] || []).length).map(p => `${p} (${(desbloquea[p] || []).length})`).join(', ')}\n`
  + `  núcleo: ${Object.keys(NUCLEO).length} operaciones; ${(porTipo.primitivo || []).length} primitivos, ${Object.keys(D.verbos).length - (porTipo.primitivo || []).length} verbos armados con ellos\n`
  + (fallas.length ? fallas.map(f => '✘ ' + f).join('\n') + '\n' : '✔ todo lo del juego está clasificado\n'));
process.exit(fallas.length ? 1 : 0);

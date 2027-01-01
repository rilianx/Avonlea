#!/usr/bin/env node
// EL REVISOR: mira las escenas y las acciones, y dice qué no calza —falta un implemento, se sirve el té antes de
// que esté listo, alguien conversa con quien no está, sale de la casa para ir de una pieza a otra…—, y qué le quita flujo.
//   node tools/lenguaje/revisar.js [escena…]      las escenas de tools/cuerpo/escenas (todas, si no se dice cuál)
//        --acciones [verbo…]   todas las acciones, simples y compuestas: cada una, vivida en el mundo con lo que pide (banco.js las arma solas)
//        --situaciones         las situaciones armadas de tools/mundo/situaciones.json
//        --todo                todo, y lo escribe en trazas/revision.md
// Lo que se ve al animarla —alguien que salta de un lugar a otro, dos que hablan encima, un rato en que no pasa nada— lo mira
// tools/cuerpo/revisar_animacion.js. Las reglas: tools/lenguaje/reglas.js. Termina con 1 si hay errores.
const fs = require('fs'), path = require('path'), RAIZ = path.resolve(__dirname, '..', '..');
const { datos } = require('./construir.js'), { reglas } = require('./reglas.js'), { Mundo } = require('../mundo/mundo.js'), { grabar } = require('../mundo/grabar.js'), { Banco } = require('./banco.js');
const MUEBLES = [...require('../cuerpo/casa.js').AMUEBLADO || [], ...require('../cuerpo/casa_barry.js').amueblado], DIR = path.join(RAIZ, 'tools', 'cuerpo', 'escenas');
const leer = f => { const E = []; new Function('ESCENAS', fs.readFileSync(f, 'utf8'))(E); return E[0]; };
const hhmm = (ES, s) => { const p = ES.pasos.filter(p => p.s <= s).at(-1), m = ES.hora * 60 + ((p?.m ?? s) / 60); return `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(Math.floor(m % 60)).padStart(2, '0')}`; };

// ---------------------------------------------------------------- las acciones, todas, vividas (el banco: tools/lenguaje/banco.js)
function acciones(D, G, solo = []){
  const B = Banco(D, G, RAIZ, { muebles: MUEBLES }), R = [], no = [];
  for (const n of B.nombres) { if (solo.length && !solo.includes(n)) continue; const r = B.probar(n); if (r.no) { no.push([n, r.no]); continue; } for (const u of r.usos) R.push({ n, tipo: D.verbos[n].tipo, ...u }); }
  return { R, no }; }

// ---------------------------------------------------------------- lo que se escribe
const linea = (ES, h) => `- ${h.nivel === 'error' ? '❌' : '⚠️'} **${h.regla.replace(/_/g, ' ')}** · ${ES ? hhmm(ES, h.s) + ' (' + h.s + ' s) · ' : ''}${h.dice}`;
if (require.main === module) {
  const av = process.argv.slice(2), todo = av.includes('--todo'), nombres = av.filter(a => !a.startsWith('--')), acc = todo || av.includes('--acciones'), sit = todo || av.includes('--situaciones');
  const D = datos(path.join(RAIZ, 'docs', 'lenguaje')), G = Mundo.geografia(), out = []; let err = 0, avi = 0; const cuenta = H => { for (const h of H) h.nivel === 'error' ? err++ : avi++; };
  const opt = { muebles: MUEBLES }, di = t => { out.push(t); console.log(t); };
  if (todo || !(acc || sit)) { di('## Las escenas\n'); for (const f of fs.readdirSync(DIR).filter(f => f.endsWith('.js') && (todo || !nombres.length || nombres.includes(f.slice(0, -3))))) { const ES = leer(path.join(DIR, f)), H = reglas(ES, D, G, opt); cuenta(H); di(`### ${f.slice(0, -3)} — ${ES.titulo}\n`); di(H.length ? H.map(h => linea(ES, h)).join('\n') + '\n' : 'Todo calza.\n'); } }
  if (sit) { di('## Las situaciones\n'); for (const s of JSON.parse(fs.readFileSync(path.join(RAIZ, 'tools/mundo/situaciones.json'), 'utf8')).situaciones) { if (['te_con_diana', 'rachel_se_horroriza'].includes(s.id)) continue; const ES = grabar(D, G, { sit: s, dia: s.dia, hora: s.hora, horas: Math.min(4, s.horas), quienes: [...new Set([...s.quienes, ...Object.keys(s.lugares || {}).filter(q => D.personas[q])])] }), H = reglas(ES, D, G, opt).filter(h => h.regla !== 'al_final' && h.regla !== 'orden'); cuenta(H); di(`### ${s.id}\n`); di(H.length ? H.map(h => linea(ES, h)).join('\n') + '\n' : 'Todo calza.\n'); } }
  if (acc) { const { R, no } = acciones(D, G, todo ? [] : nombres), firma = r => `${r.n}(${r.args.map(a => typeof a === 'object' ? '…' : a).join(', ')})`, mal = R.filter(r => r.H.length), de = t => new Set(R.filter(r => r.tipo === t).map(r => r.n)).size;
    di(`## Las acciones\n\n${de('primitivo')} simples y ${de('receta')} compuestas, vividas de ${R.length} maneras; ${mal.length} con algo que mirar.\n`);
    for (const r of mal) { cuenta(r.H); di(`### ${firma(r)}\n`); di(r.H.map(h => linea(r.ES, h)).join('\n') + '\n'); }
    // (la que no se pudo probar no pasa callada)
    for (const [n, t] of no) { err++; di(`### ${n}\n\n- ❌ **sin probar** · ${t}\n`); }
    const lista = (t, L) => { if (L.length) di(`${t}\n\n${[...new Set(L)].join('\n')}\n`); };
    lista('Suponen que, al empezar, ya está hecho (quien las use tiene que haberlo hecho antes):', R.filter(r => r.supone.length).map(r => `- ${r.n}: ${[...new Set(r.supone)].join(', ')}`));
    lista('Solo salen adentro de otra:', R.filter(r => r.dentro).map(r => `- ${r.n}, en ${r.dentro}`));
    lista('No las usa nadie todavía, ni en las vidas ni en las historias (probadas con lo que dice el tipo de cada parámetro):', R.filter(r => r.deTipo).map(r => `- ${firma(r)}`)); }
  console.log(`${err} errores, ${avi} avisos`);
  if (todo) fs.writeFileSync(path.join(RAIZ, 'trazas', 'revision.md'), `# La revisión de las escenas y las acciones\n\n> Generado por \`node tools/lenguaje/revisar.js --todo\`. ❌ no puede ser; ⚠️ raro: hay que mirarlo. ${err} errores, ${avi} avisos.\n\n${out.join('\n')}`);
  process.exitCode = err ? 1 : 0; }
module.exports = { acciones, leer };

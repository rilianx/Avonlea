#!/usr/bin/env node
// EL REVISOR: mira las escenas y las acciones compuestas, y dice qué no calza —falta un implemento, se sirve el té antes de
// que esté listo, alguien conversa con quien no está, sale de la casa para ir de una pieza a otra…—, y qué le quita flujo.
//   node tools/lenguaje/revisar.js [escena…]      las escenas de tools/cuerpo/escenas (todas, si no se dice cuál)
//        --acciones [verbo…]   las acciones compuestas (las recetas del lenguaje): cada una, vivida en el mundo con lo que pide
//        --situaciones         las situaciones armadas de tools/mundo/situaciones.json
//        --todo                todo, y lo escribe en trazas/revision.md
// Lo que se ve al animarla —alguien que salta de un lugar a otro, dos que hablan encima, un rato en que no pasa nada— lo mira
// tools/cuerpo/revisar_animacion.js. Las reglas: tools/lenguaje/reglas.js. Termina con 1 si hay errores.
const fs = require('fs'), path = require('path'), RAIZ = path.resolve(__dirname, '..', '..');
const { datos } = require('./construir.js'), { reglas } = require('./reglas.js'), { Mundo } = require('../mundo/mundo.js'), { grabar } = require('../mundo/grabar.js');
const MUEBLES = require('../cuerpo/casa.js').AMUEBLADO || [], DIR = path.join(RAIZ, 'tools', 'cuerpo', 'escenas');
const leer = f => { const E = []; new Function('ESCENAS', fs.readFileSync(f, 'utf8'))(E); return E[0]; };
const hhmm = (ES, s) => { const p = ES.pasos.filter(p => p.s <= s).at(-1), m = ES.hora * 60 + ((p?.m ?? s) / 60); return `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(Math.floor(m % 60)).padStart(2, '0')}`; };

// ---------------------------------------------------------------- una acción compuesta, vivida
// (con qué se prueba cada parámetro, por su nombre; si en las vidas o las historias se usa con algo concreto, con eso)
const PARA = { quien: 'ana', q: 'ana', a: 'diana', otra: 'diana', otro: 'diana', con: 'diana', visita: 'diana', de: 'diana', lugar: 'cocina', casa: 'tejas_verdes', l: 'cocina', n: 1, cual: 'dolly', mueble: 'sofa' };
const llamadas = (x, V, S) => { if (!x || typeof x !== 'object') return; if (x.verbo && Array.isArray(x.args) && V[x.verbo]?.tipo === 'receta') { const J = JSON.stringify(x.args); if (!/"param"|"camino":\["mundo"/.test(J.replace(/\{"c":.*?\}(?=,|\])/g, ''))) (S[x.verbo] ||= []).push(x.args); } for (const y of Object.values(x)) llamadas(y, V, S); };
const conParams = (x, args) => x && typeof x === 'object' ? 'param' in x ? args[x.param] : Array.isArray(x) ? x.map(y => conParams(y, args)) : Object.fromEntries(Object.entries(x).map(([k, v]) => [k, conParams(v, args)])) : x;
// (las que no se entienden solas: con qué argumentos, y qué está haciendo la otra persona mientras tanto)
const EJEMPLO = {
  esperar_en: { args: ['ana', 'arbustos', 'H'] }, ir_a_sacar: { args: ['ana', 'cuarto_de_estar', 'botella'] }, llevar_a_la_mesa: { args: ['ana', 'cocina', 'tazas'] }, llevar: { args: ['ana', 'huevos', 2, 'gallinero', 'cocina'] },
  ir_a_cuidar: { args: ['ana', 'diana'], ademas: [['guardar_cama', 'diana', 'cuesta_del_huerto']], lugares: { diana: 'cuesta_del_huerto' } }, correr_a_abrir: { args: ['ana', 'escalera', 'H'], ademas: [['llegar_de_visita', 'diana', 'huerta', 'escalera', 'H']], lugares: { ana: 'cuarto_de_estar', diana: 'huerta' } },
  irse_tambaleando: { ademas: [['acompañar_del_brazo', 'ana', 'diana', 'cocina', 'puente', 'H']] }, acompañar_del_brazo: { ademas: [['irse_tambaleando', 'diana', 'ana', 'cocina', 'puente', 'cuesta_del_huerto', 'H']] },
};
function probar(D, G, v, args, hora){
  const d = D.verbos[v], P = d.params, quien = args[0], ej = EJEMPLO[v] || {}, cosas = {}, hechos = {}, estado = {}, ademas = [...(ej.ademas || [])]; let k = 0;
  const hora_ = () => ({ c: 'cmp', camino: ['tiempo', 'hora'], op: '>=', valor: hora + .12 * ++k }), A = args.map(a => a === 'H' || (a && typeof a === 'object' && a.c) ? hora_() : a), H0 = k ? { c: 'cmp', camino: ['tiempo', 'hora'], op: '>=', valor: hora + .12 } : hora_();
  const otras = [...new Set([...args.slice(1), ...ademas.map(a => a[1])].filter(a => typeof a === 'string' && D.personas[a] && a !== quien))];
  const hay = (l, x, n) => { if (typeof l === 'string' && typeof x === 'string') (cosas[l] ||= {})[x] = Math.max(cosas[l]?.[x] ?? 0, n); };
  // (lo que la acción pide para empezar, dado)
  const asegura = c => { if (!c) return; if (Array.isArray(c.de)) return c.de.forEach(asegura); if (c.c === 'cmp' && c.camino[0] === 'cosas' && typeof c.valor === 'number') { const [, l, x] = c.camino; if (/>/.test(c.op) || /^==?$/.test(c.op)) hay(l, x, c.valor + (c.op === '>' ? 1 : 0)); else if (typeof l === 'string') (cosas[l] ||= {})[x] = Math.max(0, c.valor - 1); }
    else if (c.c === 'cmp' && /^==?$/.test(c.op) && c.camino.every(x => typeof x === 'string') && c.valor != null) estado[c.camino.join('.')] = c.valor; else if (c.c === 'existe' && c.camino.every(x => typeof x === 'string')) hechos[c.camino.join('.')] = '1h'; };
  const pide = conParams(d.pide, A); asegura(pide); for (const p of Object.values(d.pasos || {})) if (D.verbos[p.verbo]?.pide && ademas.length) asegura(conParams(D.verbos[p.verbo].pide, conParams(p.args, A)));
  // (si lleva o da algo, y no dice de dónde: ya lo tiene)
  const icosa = P.indexOf('cosa'), n = +args[P.indexOf('n')] || 1, antes = {}; if (icosa >= 0) { const x = args[icosa], de = args[P.indexOf('de')]; if (D.cosas.tipos[x] && P.includes('n')) hay(typeof de === 'string' && !D.personas[de] ? de : quien, x, n); if (v === 'tomar_tres_vasos') antes.cocina = [x]; }
  const casa = q => q === 'diana' ? 'cuesta_del_huerto' : q === 'lynde' ? 'hondonada_lynde' : 'cocina', junto = JSON.stringify(d.pide || '').includes('"ve"') || /del_brazo|tambaleando|^tomar_a_|^tomar_d|^tomar_t|atender/.test(v), lug = args[P.indexOf('lugar')];
  const lugares = { ...Object.fromEntries([quien, ...otras].map((q, i) => [q, i && !junto ? 'huerta' : junto && typeof lug === 'string' ? lug : i || junto ? 'cocina' : casa(q)])), ...ej.lugares };
  if (/lena$/.test(v)) lugares[quien] = 'granero';
  const ES = grabar(D, G, { sit: { quienes: [quien, ...otras], lugares, hechos, estado, hace: [...ademas.map(a => a.map(x => (x === 'H' ? H0 : x))), [v, ...A]] }, dia: 9, hora, horas: Math.min(3, k ? .12 * k + .6 : 2), quienes: [quien, ...otras], titulo: v, cosas, sinVidas: true });
  // («ya no»: dejó de esperar porque se cumplió lo que esperaba: así termina)
  const notas = ES.registro.map(r => r.t || r.txt || '').filter(t => typeof t === 'string' && t.startsWith('✘') && !/: ya no \(/.test(t));
  return { ES, notas, antes }; }
// (los pasos que se tienen que ver, uno por uno: los de adentro, sin los que se repiten o dependen de algo, ni los de un instante, que la grabación se puede saltar)
const pasosDe = (v, V, S = new Set()) => { for (const p of Object.values(V[v]?.pasos || {})) { if (!p.verbo || p.si || p.mientras) continue; const d = V[p.verbo]; if (d?.tipo === 'receta') pasosDe(p.verbo, V, S); else if (d?.tipo === 'primitivo' && !d.opera && d.dura && !d.mientras && d.se_ve && !['1s', '3s'].includes(d.dura)) S.add(p.verbo); } return S; };
function acciones(D, G, solo){
  const V = D.verbos, S = {}; for (const [n, v] of Object.entries(V)) if (/^dia_de_/.test(n)) llamadas(v, V, S); llamadas(D.historias, V, S); for (const v of Object.values(V)) llamadas(v.pasos, V, S);
  const R = [], no = [];
  for (const [n, d] of Object.entries(V)) { if (d.tipo !== 'receta' || /^dia_de_/.test(n) || (solo.length && !solo.includes(n))) continue;
    if (/^(llevar_a|viajar)$/.test(n)) { no.push([n, 'va en la calesa: la prueban las historias']); continue; }
    const args = EJEMPLO[n]?.args || S[n]?.[0] || d.params.map(p => p === 'cosa' ? 'huevos' : p === 'de' && d.params.includes('cosa') ? 'gallinero' : p === 'a' && d.params.includes('cosa') && d.params.includes('n') && !/regalar|leche/.test(n) ? 'cocina' : p === 'l' && /encontrarse|clases/.test(n) ? 'arbustos' : p === 'hasta' && /encontrarse/.test(n) ? 9 : /^(hasta|quiere|deja|mientras)$/.test(p) ? 'H' : p === 'donde' ? 'cuarto_de_estar' : p === 'por' ? 'puente' : p === 'cerca' ? 'huerta' : p === 'pieza' ? 'pieza' : PARA[p]);
    if (args.some(a => a === undefined)) { no.push([n, 'no sé con qué probar «' + d.params[args.indexOf(undefined)] + '»']); continue; }
    try { const { ES, notas, antes } = probar(D, G, n, args, /clases|encontrarse/.test(n) ? 7.6 : /iglesia/.test(n) ? 9 : 10), supone = [], H = reglas(ES, D, G, { muebles: MUEBLES, supone, antes }).filter(h => !['quieta', 'al_final', 'visita'].includes(h.regla));
      for (const v of pasosDe(n, V)) if (!ES.pasos.some(p => String(p.que || '').split(' ')[0] === v)) H.unshift({ nivel: 'error', regla: 'paso_perdido', s: ES.segundos, quien: args[0], dice: `termina sin haber hecho «${v.replace(/_/g, ' ')}», y no avisa` });
      const hizo = ES.pasos.some(p => p.que || p.va); for (const t of new Set(notas)) H.unshift({ nivel: 'error', regla: 'se_atasca', s: 0, quien: args[0], dice: 'no la puede hacer: ' + t.slice(2) }); if (!hizo && !notas.length) H.unshift({ nivel: 'aviso', regla: 'se_atasca', s: 0, quien: args[0], dice: 'no pasó nada al pedirla' });
      R.push({ n, args, ES, H, supone }); } catch (e) { no.push([n, EJEMPLO[n]?.ademas ? 'se prueba junto con la de la otra persona, ' + EJEMPLO[n].ademas[0][0] : 'no corre suelta: ' + e.message.slice(0, 90)]); } }
  return { R, no }; }

// ---------------------------------------------------------------- lo que se escribe
const linea = (ES, h) => `- ${h.nivel === 'error' ? '❌' : '⚠️'} **${h.regla.replace(/_/g, ' ')}** · ${ES ? hhmm(ES, h.s) + ' (' + h.s + ' s) · ' : ''}${h.dice}`;
if (require.main === module) {
  const av = process.argv.slice(2), todo = av.includes('--todo'), nombres = av.filter(a => !a.startsWith('--')), acc = todo || av.includes('--acciones'), sit = todo || av.includes('--situaciones');
  const D = datos(path.join(RAIZ, 'docs', 'lenguaje')), G = Mundo.geografia(), out = []; let err = 0, avi = 0; const cuenta = H => { for (const h of H) h.nivel === 'error' ? err++ : avi++; };
  const opt = { muebles: MUEBLES }, di = t => { out.push(t); console.log(t); };
  if (todo || !(acc || sit)) { di('## Las escenas\n'); for (const f of fs.readdirSync(DIR).filter(f => f.endsWith('.js') && (todo || !nombres.length || nombres.includes(f.slice(0, -3))))) { const ES = leer(path.join(DIR, f)), H = reglas(ES, D, G, opt); cuenta(H); di(`### ${f.slice(0, -3)} — ${ES.titulo}\n`); di(H.length ? H.map(h => linea(ES, h)).join('\n') + '\n' : 'Todo calza.\n'); } }
  if (sit) { di('## Las situaciones\n'); for (const s of JSON.parse(fs.readFileSync(path.join(RAIZ, 'tools/mundo/situaciones.json'), 'utf8')).situaciones) { if (['te_con_diana', 'rachel_se_horroriza'].includes(s.id)) continue; const ES = grabar(D, G, { sit: s, dia: s.dia, hora: s.hora, horas: Math.min(4, s.horas), quienes: [...new Set([...s.quienes, ...Object.keys(s.lugares || {}).filter(q => D.personas[q])])] }), H = reglas(ES, D, G, opt).filter(h => h.regla !== 'al_final' && h.regla !== 'orden'); cuenta(H); di(`### ${s.id}\n`); di(H.length ? H.map(h => linea(ES, h)).join('\n') + '\n' : 'Todo calza.\n'); } }
  if (acc) { const { R, no } = acciones(D, G, todo ? [] : nombres); const mal = R.filter(r => r.H.length); di(`## Las acciones compuestas\n\n${R.length} probadas; ${mal.length} con algo que mirar.\n`); for (const r of mal) { cuenta(r.H); di(`### ${r.n}(${r.args.map(a => typeof a === 'object' ? '…' : a).join(', ')})\n`); di(r.H.map(h => linea(r.ES, h)).join('\n') + '\n'); } if (R.length > mal.length) di('Calzan: ' + R.filter(r => !r.H.length).map(r => r.n).join(', ') + '.\n'); const su = R.filter(r => r.supone.length); if (su.length) di('Suponen que, al empezar, ya está hecho (quien las use tiene que haberlo hecho antes):\n\n' + su.map(r => `- ${r.n}: ${r.supone.join(', ')}`).join('\n') + '\n'); if (no.length) di('Sin probar: ' + no.map(([n, p]) => `${n} (${p})`).join('; ') + '.\n'); }
  console.log(`${err} errores, ${avi} avisos`);
  if (todo) fs.writeFileSync(path.join(RAIZ, 'trazas', 'revision.md'), `# La revisión de las escenas y las acciones compuestas\n\n> Generado por \`node tools/lenguaje/revisar.js --todo\`. ❌ no puede ser; ⚠️ raro: hay que mirarlo. ${err} errores, ${avi} avisos.\n\n${out.join('\n')}`);
  process.exitCode = err ? 1 : 0; }
module.exports = { acciones, probar, leer };

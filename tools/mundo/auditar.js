#!/usr/bin/env node
// LA AUDITORÍA: el primer filtro de los relatos (trazas/relatos.md), barato y rápido. A cada episodio —lo que debería
// verse y lo que pasó— le pregunta a Jev (TypeSafe: un modelo de decisiones con tipo, no de texto) cuánto calza, qué
// es lo que no calza, y si lo que se especifica alcanza para animarlo. Escribe trazas/auditoria.md, de peor a mejor:
// los de abajo del umbral son los que mira después un juez más fino (un agente) o una persona.
// La clave: la pone el proxy del entorno (un secreto de red para api.typesafe.ai); aquí no se lee ni se guarda.
// Uso: node tools/mundo/auditar.js [--verbo ordeñar] [--max 60] [--sin-jev]
const path = require('path'), fs = require('fs');
const RAIZ = path.resolve(__dirname, '..', '..'), ENTRADA = path.join(RAIZ, 'trazas', process.argv.includes('--relatos') ? process.argv[process.argv.indexOf('--relatos') + 1] : 'relatos.md'), SALIDA = path.join(RAIZ, 'trazas', 'auditoria.md');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const VERBO = arg('verbo', null), MAX = +arg('max', 60), SIN_JEV = process.argv.includes('--sin-jev');
const URL = 'https://api.typesafe.ai/v1/systemone';

// (los episodios: cada uno empieza con «**Quién · verbo(…)**»; el verbo, del título de su sección)
function episodios(md){
  const E = []; let verbo = null, cur = null;
  for (const l of md.split('\n')) {
    if (l.startsWith('## ')) { verbo = l.slice(3).trim(); cur = null; continue; }
    if (l.startsWith('**') && verbo) { cur = { verbo, titulo: l.replace(/\*\*/g, ''), texto: [l] }; E.push(cur); continue; }
    if (cur) cur.texto.push(l);
  }
  return E.map(e => ({ ...e, texto: e.texto.join('\n').trim() }));
}

// LO EXACTO, con código (gratis y sin dudas): «Lo que pasó» lo escribe el mundo, así que compararlo con «Debería verse»
// no necesita un modelo. Revisa, leyendo solo la traza:
// - el tiempo: las horas no retroceden; los cuadros van al empezar → mientras → al terminar, y el primero y el último
//   duran lo que dicen (unos segundos de tolerancia: la traza se mira cada 6);
// - el lugar: quien camina por un tablero pasa de un cuadrante al de al lado, sin saltarse ninguno; y quien hace algo
//   quieta (no caminando) no se mueve entre el primer cuadro y el final;
// - los cuadros: lo que se vio (postura, mirada, mano, gesto) es lo que dice «Debería verse» para ese cuadro;
// - el corte: después de «(se corta …)» no sigue viéndose la acción, y el título no dice «se cumplió»;
// - las cosas: lo que la acción deja cambia justo al terminar (ni antes de empezar, ni antes del cuadro del final).
const seg = h => { const [a, b, c = 0] = h.split(':').map(Number); return a * 3600 + b * 60 + c; };
const CUADROS = { 'al empezar': /^- al empezar \([^)]*\): (.*)$/m, mientras: /^- mientras \([^)]*\): (.*)$/m, 'al terminar': /^- al terminar \([^)]*\): (.*)$/m };
function exacto(e){
  const L = e.texto.split('\n'), P = [], mal = [], TOL = 13;
  const quien = (e.titulo.match(/^(\S+) · /) || [])[1], cumplio = / se cumplió/.test(e.titulo) && !/no se cumplió/.test(e.titulo);
  for (const l of L) { const m = l.match(/^- (\d\d:\d\d(?::\d\d)?) (.*)$/); if (m) P.push({ t: seg(m[1]), h: m[1], x: m[2], n: P.length }); }
  for (let i = 1; i < P.length; i++) if (P[i].t < P[i - 1].t && P[i - 1].t - P[i].t < 12 * 3600) { mal.push(`la hora retrocede: ${P[i - 1].h} → ${P[i].h}`); break; }
  const fin = (e.titulo.match(/–(\d\d:\d\d(?::\d\d)?)/) || [])[1], tFin = fin && seg(fin);
  // (los cuadrantes: cada persona por separado —las que nombra el episodio también caminan—; entrar a una pieza corta la cuenta)
  const ult = {};
  for (const p of P) { const m = p.x.match(/^(.+?) está en (.+)$/); if (!m) continue; const q = m[1], k = m[2].match(/\(cuadrante (\d+),(\d+)\)$/);
    if (!k) { delete ult[q]; continue; }
    const x = +k[1], y = +k[2], a = ult[q];
    if (a && Math.max(Math.abs(x - a.x), Math.abs(y - a.y)) > 1) mal.push(`${q} salta de ${a.x},${a.y} a ${x},${y} (${a.h} → ${p.h})`);
    ult[q] = { x, y, h: p.h }; }
  // (los cuadros: lo que se vio, contra lo que dice «Debería verse»)
  const spec = Object.fromEntries(Object.entries(CUADROS).map(([k, r]) => [k, (e.texto.match(r) || [])[1]]));
  const vistos = P.filter(p => quien && p.x.startsWith(`${quien} se ve (`)).map(p => ({ ...p, k: p.x.match(/se ve \(([^)]*)\)/)[1], v: p.x.replace(/^.*?se ve \([^)]*\): /, '') }));
  for (const c of vistos) if (spec[c.k] && c.v !== spec[c.k]) { mal.push(`a las ${c.h} se ve «${c.v}», no «${spec[c.k]}» (${c.k})`); break; }
  const c = k => vistos.find(p => p.k === k), c0 = c('al empezar'), c1 = c('mientras'), c2 = c('al terminar');
  const vista = /^- al empezar \(los primeros (\d+) s\)/m.exec(e.texto), vistaF = /^- al terminar \(los últimos (\d+) s\)/m.exec(e.texto);
  if (vista || vistaF) {
    if (!c1 && cumplio) mal.push('no se registró el cuadro «mientras»');
    if (c0 && c1 && c1.n < c0.n) mal.push('«mientras» antes de «al empezar»');
    if (c1 && c2 && c2.n < c1.n) mal.push('«al terminar» antes de «mientras»');
    if (c0 && c2 && c2.n < c0.n) mal.push('«al terminar» antes de «al empezar»');
    if (vista && c0 && c1 && Math.abs(c1.t - c0.t - +vista[1]) > TOL) mal.push(`«al empezar» dura ${c1.t - c0.t} s, no ${vista[1]}`);
    if (vistaF && c2 && tFin && cumplio && Math.abs(tFin - c2.t - +vistaF[1]) > TOL) mal.push(`«al terminar» dura ${tFin - c2.t} s, no ${vistaF[1]}`);
  }
  // (quieta: entre el primer cuadro y el final no cambia de lugar —si no camina—)
  const quieta = Object.values(spec).filter(Boolean).every(v => !/^caminando/.test(v)) && (spec.mientras || spec['al empezar']);
  if (quieta && vistos.length && tFin) { const mv = P.find(p => p.n > vistos[0].n && p.t < tFin - TOL && (p.x.startsWith(`${quien} está en `) || p.x.startsWith(`${quien} sale hacia `) || p.x.startsWith('(de pronto)')));
    if (mv) mal.push(`se mueve mientras lo hace (${mv.h}: ${mv.x})`); }
  // (el viaje: si sale hacia un lugar antes de empezar, llega ahí antes del primer cuadro —no se va antes de empezar—)
  // (el viaje: si sale hacia un lugar antes de empezar, llega ahí antes de empezar —no se va antes de empezar—; y no sale
  // hacia dos lugares en el mismo instante. Empezar: la línea «Ana: …» o su primer cuadro)
  const sinC = x => x.replace(/ \(cuadrante \d+,\d+\)$/, '');   // (el lugar, sin el cuadrante: va al corral y llega junto a la cerca)
  const ini = [P.find(p => p.x.startsWith(`${quien}: `) && !/^.+?: «/.test(p.x)), c0, c1].filter(Boolean).sort((a, b) => a.n - b.n)[0];
  if (ini && (spec.mientras || spec["al empezar"])) {
    const S = P.filter(p => p.n < ini.n && p.x.startsWith(`${quien} sale hacia `));
    for (let k = 1; k < S.length; k++) if (S[k].t === S[k - 1].t) { mal.push(`sale hacia dos lugares a la vez (${S[k].h})`); break; }
    const sale = S.at(-1);
    if (sale) { const a = sinC(sale.x.slice(`${quien} sale hacia `.length)); if (!P.some(p => p.n > sale.n && p.n < ini.n && p.x.startsWith(`${quien} está en `) && sinC(p.x.slice(`${quien} está en `.length)) === a) && !(P.find(p => p.n < sale.n && p.x.startsWith(`${quien} está en `)) && sinC(P.findLast(p => p.n < sale.n && p.x.startsWith(`${quien} está en `)).x.slice(`${quien} está en `.length)) === a)) mal.push(`sale hacia ${a} (${sale.h}) y empieza sin haber llegado`); }
    // (lo que entrega o lo que pasa de mano —🤲, ⇄—: después de empezar)
    const suya = p => { const m = p.x.match(/^🤲 [^:]*: (\S+)|^⇄ ([^:]+):/); return m && e.titulo.split(' · ')[1].includes(m[1] || m[2]); };   // (de lo que la acción nombra: el libro que presta, la vaca que guía)
    const x = P.find(p => p.n < ini.n && /^(🤲|⇄)/.test(p.x) && suya(p)); if (x) mal.push(`«${x.x}» antes de empezar (${x.h})`);
  }
  // (el corte)
  const corte = P.find(p => /^\(se corta/.test(p.x));
  if (corte) { if (cumplio) mal.push('dice «se cumplió», pero se cortó'); const d = vistos.find(p => p.t > corte.t + TOL); if (d) mal.push(`sigue viéndose después del corte (${d.h})`); }
  // (las cosas del final: «+2 baldes de leche con Matthew» → una línea «baldes de leche: con Matthew»)
  const fc = (e.texto.match(/^- las cosas, justo al terminar: (.*)$/m) || [])[1];
  for (const x of (fc || '').split(', ').filter(Boolean)) { const m = x.match(/^[+-]?\d+ (.+) (con|en) (.+)$/); if (!m) continue;
    const l = P.findLast(p => p.x.startsWith(`${m[1]}: ${m[2]} ${m[3]}`));
    if (!l) { if (cumplio) mal.push(`no cambió: ${m[1]} ${m[2]} ${m[3]}`); continue; }
    if (c0 && l.n < c0.n) mal.push(`${m[1]} cambia antes de empezar`);
    else if (c2 && l.n < c2.n) mal.push(`${m[1]} cambia antes del cuadro del final`);
    else if (tFin && Math.abs(tFin - l.t) > TOL) mal.push(`${m[1]} cambia ${tFin - l.t} s antes del final`); }
  return mal;
}

// ANIMABLE, con código: ¿«Debería verse» alcanza para animarla sin inventar? Un punto por cada cosa: dónde y alrededor;
// los cuadros (al empezar y mientras); en cada cuadro, postura, mirada, mano y gesto; cada gesto nombrado, descrito.
// (Una receta dice sus pasos en frases: se anima con lo de sus pasos, y aquí da poco.)
function animable(e){
  const t = e.texto.split('\nLo que pasó')[0];
  const cuadros = Object.values(CUADROS).map(r => (t.match(r) || [])[1]).filter(Boolean);
  const gestos = [...t.matchAll(/gesto: ([\wñáéíóú]+)/g)].map(m => m[1]);
  if (!/^- dónde: /m.test(t) && !cuadros.length) return 'receta';   // (sus pasos, en frases: se anima con los de sus pasos)
  return (/^- dónde: /m.test(t) && /^- alrededor: /m.test(t) ? 1 : 0)
    + (cuadros.length >= 2 ? 1 : cuadros.length ? 0.5 : 0)
    + (cuadros.length && cuadros.every(v => /mira: /.test(v) && /mano/.test(v) && /gesto/.test(v)) ? 1 : 0)
    + (gestos.length && gestos.every(g => t.includes(`el gesto «${g}»`)) ? 1 : 0);
}

// LO QUE SOLO SE JUZGA (Jev): si lo que debería verse tiene sentido para esa acción. Eso no lo puede ver el código —que
// mire los patines mientras patina, un leño en la mano mientras revuelve—. Una pregunta, sí o no, con su probabilidad.
const NORMAL = 'Lee solo «Debería verse» y el título. Es normal, y no es falla: que no diga todo (lo que no dice, no se anima); que las manos estén en el gesto; que una receta diga sus pasos en frases.'
const PAUTA = [
  { id: 'sentido', umbral: 0.6, nombre: 'sentido',   // (el umbral: sin falsas alarmas en la calibración —trazas/calibracion.md—, más un margen: Jev varía unos 10 puntos de una vez a otra)
    falla: 'algo de lo que debería verse no tiene sentido para esa acción: la postura, hacia dónde mira, lo que tiene en la mano o el gesto no es lo que haría una persona haciendo eso, en ese cuadro; o el lugar o el alrededor no calzan con la acción' },
];
const U = Object.fromEntries(PAUTA.map(x => [x.id, x.umbral]));
const PREGUNTAS = Object.fromEntries(PAUTA.map(p => [p.id, { type: 'noul', instructions: `¿Hay una falla de ${p.nombre} en lo que debería verse? ${NORMAL}`,
  criteria: { true: 'Sí: ' + p.falla, false: 'No: todo lo que debería verse es lo que haría una persona haciendo esa acción' } }]));

// (con curl: respeta el proxy del entorno —que pone la clave—; el fetch de node no lo usa)
const { execFileSync } = require('child_process');
const especificacion = e => e.texto.split('\nLo que pasó')[0].trim();   // (a Jev, solo el título y «Debería verse»)
async function preguntar(e){
  const body = JSON.stringify({ model: 'jev-latest', state: especificacion(e), questions: PREGUNTAS });
  const out = execFileSync('curl', ['-sS', '-w', '\n%{http_code}', URL, '-H', 'Authorization: Bearer la-pone-el-proxy', '-H', 'Content-Type: application/json', '--data-binary', '@-'], { input: body, encoding: 'utf8', maxBuffer: 1 << 24 });
  const i = out.lastIndexOf('\n'), status = +out.slice(i + 1); let j = {}; try { j = JSON.parse(out.slice(0, i)); } catch {}
  if (status !== 200) throw new Error(`HTTP ${status}: ${out.slice(0, i).slice(0, 300)}`);
  return j;
}

if (require.main === module) (async () => {
  let E = episodios(fs.readFileSync(ENTRADA, 'utf8'));
  if (VERBO) E = E.filter(e => e.verbo === VERBO);
  // (lo exacto, en todos los episodios; lo que se juzga, una vez por verbo —lo que debería verse es el mismo—: el primero
  // que se cumplió —el título de uno que falló, «no se puede», confunde al juez—)
  const X = E.map(e => ({ e, mal: exacto(e) }));
  const V = [...new Set(E.map(e => e.verbo))].map(v => E.find(e => e.verbo === v && /· se cumplió/.test(e.titulo)) || E.find(e => e.verbo === v)).slice(0, MAX), J = [], uso = { input_tokens: 0 };
  if (!SIN_JEV) for (const e of V) {
    try { const j = await preguntar(e); uso.input_tokens += j.usage?.input_tokens || 0; J.push({ e, p: Object.fromEntries(PAUTA.map(x => [x.id, j.answers[x.id].noul])) }); }
    catch (err) { J.push({ e, error: err.message }); if (/HTTP 40[13]/.test(err.message)) break; }   // (sin clave: no sigue)
  }
  const malosX = X.filter(x => x.mal.length), jok = J.filter(x => !x.error).sort((a, b) => b.p.sentido - a.p.sentido), malosJ = jok.filter(x => PAUTA.some(y => x.p[y.id] >= y.umbral));
  const pc = n => Math.round(n * 100) + '%', an = Object.fromEntries(V.map(e => [e.verbo, animable(e)]));
  const L = ['# La auditoría: el primer filtro de los relatos', '',
    `> Generado por \`node tools/mundo/auditar.js\` sobre trazas/relatos.md. Dos partes: **lo exacto**, con código, en todos los episodios (que lo que pasó calce con lo que debería verse: el tiempo, el lugar, los cuadros, el corte, las cosas); y **lo que se juzga**, con Jev (TypeSafe), una vez por verbo: si lo que debería verse tiene sentido para esa acción. «animable», de 0 a 4, con código (una receta se anima con sus pasos).`, '',
    `${X.length} episodios: ${malosX.length} con algo que no calza · ${V.length} verbos: ${malosJ.length} sin sentido${SIN_JEV ? ' (sin Jev)' : ` · ${uso.input_tokens} tokens de entrada`}${J.some(x => x.error) ? ` · ${J.filter(x => x.error).length} con error` : ''}`, '',
    '## Lo exacto (código)', '', ...(malosX.length ? malosX.map(x => `- **${x.e.titulo}**: ${x.mal.join('; ')}`) : ['Todo calza.']), '',
    '## Lo que se juzga (Jev) y lo animable, por verbo', '', `| verbo | sentido (marca desde ${pc(U.sentido)}) | animable | episodio que se juzgó |`, '|---|---|---|---|',
    ...(jok.length ? jok : V.map(e => ({ e, p: null }))).map(x => `| ${x.e.verbo} | ${x.p ? (x.p.sentido >= U.sentido ? '**⚠ ' + pc(x.p.sentido) + '**' : pc(x.p.sentido)) : '—'} | ${an[x.e.verbo]} | ${x.e.titulo} |`), '',
    '## La pauta', '', ...PAUTA.map(x => `- **${x.id}**: falla si ${x.falla}`), '', NORMAL, ''];
  if (J.some(x => x.error)) L.push('## Errores', '', ...J.filter(x => x.error).map(x => `- ${x.e.titulo}: ${x.error}`), '');
  fs.writeFileSync(SALIDA, L.join('\n'));
  // (los marcados, enteros, para que los revise un juez más fino —un agente o una persona—: solo esos)
  const P = ['# Para revisar: lo que marcó la auditoría', '', `> Generado por \`node tools/mundo/auditar.js\`: los episodios donde lo que pasó no calza con lo que debería verse, y los verbos cuya especificación no tiene sentido según Jev. La pauta, en trazas/auditoria.md.`, '',
    ...malosX.flatMap((x, i) => [`## ${i + 1}. ${x.e.titulo}`, '', `No calza: ${x.mal.join('; ')}`, '', x.e.texto, '']),
    ...malosJ.flatMap((x, i) => [`## ${malosX.length + i + 1}. ${x.e.verbo}: ¿tiene sentido?`, '', `Jev: ${pc(x.p.sentido)} de que algo no tenga sentido`, '', especificacion(x.e), ''])];
  fs.writeFileSync(path.join(path.dirname(SALIDA), 'para_revisar.md'), P.join('\n'));
  process.stdout.write(`→ ${path.relative(RAIZ, SALIDA)} · ${X.length} episodios, ${malosX.length} no calzan · ${V.length} verbos, ${malosJ.length} sin sentido${J.some(x => x.error) ? ' · error: ' + J.find(x => x.error).error : ''}\n`);
  process.exit(0);
})();
module.exports = { exacto, animable, episodios, PAUTA, NORMAL, PREGUNTAS, especificacion };

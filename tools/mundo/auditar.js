#!/usr/bin/env node
// LA AUDITORÍA: el primer filtro de los relatos (trazas/relatos.md), barato y rápido. A cada episodio —lo que debería
// verse y lo que pasó— le pregunta a Jev (TypeSafe: un modelo de decisiones con tipo, no de texto) cuánto calza, qué
// es lo que no calza, y si lo que se especifica alcanza para animarlo. Escribe trazas/auditoria.md, de peor a mejor:
// los de abajo del umbral son los que mira después un juez más fino (un agente) o una persona.
// La clave: la pone el proxy del entorno (un secreto de red para api.typesafe.ai); aquí no se lee ni se guarda.
// Uso: node tools/mundo/auditar.js [--verbo ordeñar] [--max 40] [--umbral 2.5]
const path = require('path'), fs = require('fs');
const RAIZ = path.resolve(__dirname, '..', '..'), ENTRADA = path.join(RAIZ, 'trazas', 'relatos.md'), SALIDA = path.join(RAIZ, 'trazas', 'auditoria.md');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const VERBO = arg('verbo', null), MAX = +arg('max', 40), UMBRAL = +arg('umbral', 2.5);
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

// (las preguntas: las mismas para todos los episodios; la clave de cada una es su nombre en la respuesta)
const PREGUNTAS = {
  calza: { type: 'score', instructions: 'Compara «Debería verse» con «Lo que pasó» (lo que el mundo registró, con hora). ¿Cuánto calza lo que pasó con lo que debería verse? Ignora cosas que cambian por otras personas. Si se cortó, juzga solo hasta el corte.',
    criteria: ['No calza: lo que pasó contradice lo que debería verse', 'Calza poco: falta o se contradice un paso importante', 'Calza a medias: un paso dudoso o sin registrar', 'Calza casi todo: detalles menores', 'Calza en todo'] },
  falla: { type: 'choice', instructions: 'Si algo no calza, ¿qué es lo principal?',
    criteria: { ninguna: 'todo calza', lugar: 'dónde está, o un salto de lugar', postura: 'la postura o el gesto', mano: 'lo que tiene en la mano', cosas: 'las cosas que aparecen o se van', tiempo: 'el orden o la duración', otra_persona: 'con quién está, o lo que hace la otra persona', corte: 'se corta cuando no debería, o sigue cuando debería cortarse' } },
  animable: { type: 'score', instructions: '¿Lo que dice «Debería verse» alcanza para animar la acción sin inventar nada (dónde, postura, mirada, mano, gesto, cosas)?',
    criteria: ['No: es una frase general', 'Poco: dice qué hace, no cómo se ve', 'A medias: falta mano, mirada o gesto', 'Casi: faltan detalles menores', 'Sí: alcanza para animarla'] },
};

async function preguntar(e){
  const r = await fetch(URL, { method: 'POST', headers: { Authorization: 'Bearer la-pone-el-proxy', 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: 'jev-latest', state: e.texto, questions: PREGUNTAS }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`HTTP ${r.status}: ${JSON.stringify(j).slice(0, 300)}`);
  return j;
}

(async () => {
  let E = episodios(fs.readFileSync(ENTRADA, 'utf8'));
  if (VERBO) E = E.filter(e => e.verbo === VERBO);
  E = E.slice(0, MAX);
  const R = [], uso = { input_tokens: 0 };
  for (const e of E) {
    try { const j = await preguntar(e), a = j.answers; uso.input_tokens += j.usage?.input_tokens || 0;
      R.push({ e, calza: a.calza.score, conf: a.calza.confidence, falla: a.falla.choice, pf: a.falla.confidence, animable: a.animable.score }); }
    catch (err) { R.push({ e, error: err.message }); if (/HTTP 40[13]/.test(err.message)) break; }   // (sin clave: no sigue)
  }
  const ok = R.filter(x => !x.error).sort((a, b) => a.calza - b.calza), malos = ok.filter(x => x.calza < UMBRAL);
  const f = n => n.toFixed(1);
  const L = ['# La auditoría: el primer filtro de los relatos', '',
    `> Generado por \`node tools/mundo/auditar.js\` con Jev (TypeSafe), sobre trazas/relatos.md. Puntaje de 0 (no calza) a 4 (calza en todo); «animable», de 0 a 4. Bajo ${UMBRAL}: para revisar.`, '',
    `${ok.length} episodios · ${malos.length} bajo el umbral · ${uso.input_tokens} tokens de entrada${R.some(x => x.error) ? ` · ${R.filter(x => x.error).length} con error` : ''}`, '',
    '| calza | falla | animable | episodio |', '|---|---|---|---|',
    ...ok.map(x => `| ${f(x.calza)}${x.calza < UMBRAL ? ' ⚠' : ''} | ${x.falla} (${Math.round(x.pf * 100)}%) | ${f(x.animable)} | ${x.e.titulo} |`), ''];
  if (R.some(x => x.error)) L.push('## Errores', '', ...R.filter(x => x.error).map(x => `- ${x.e.titulo}: ${x.error}`), '');
  fs.writeFileSync(SALIDA, L.join('\n'));
  process.stdout.write(`→ ${path.relative(RAIZ, SALIDA)} · ${ok.length} episodios, ${malos.length} bajo ${UMBRAL}${R.some(x => x.error) ? ' · error: ' + R.find(x => x.error).error : ''}\n`);
  process.exit(0);
})();

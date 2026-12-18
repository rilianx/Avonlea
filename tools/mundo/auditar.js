#!/usr/bin/env node
// LA AUDITORÍA: el primer filtro de los relatos (trazas/relatos.md), barato y rápido. A cada episodio —lo que debería
// verse y lo que pasó— le pregunta a Jev (TypeSafe: un modelo de decisiones con tipo, no de texto) cuánto calza, qué
// es lo que no calza, y si lo que se especifica alcanza para animarlo. Escribe trazas/auditoria.md, de peor a mejor:
// los de abajo del umbral son los que mira después un juez más fino (un agente) o una persona.
// La clave: la pone el proxy del entorno (un secreto de red para api.typesafe.ai); aquí no se lee ni se guarda.
// Uso: node tools/mundo/auditar.js [--verbo ordeñar] [--max 40] [--umbral 0.5]
const path = require('path'), fs = require('fs');
const RAIZ = path.resolve(__dirname, '..', '..'), ENTRADA = path.join(RAIZ, 'trazas', 'relatos.md'), SALIDA = path.join(RAIZ, 'trazas', 'auditoria.md');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const VERBO = arg('verbo', null), MAX = +arg('max', 40), UMBRAL = +arg('umbral', 0.6);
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

// LA PAUTA: una pregunta por tipo de error —sí o no, con su probabilidad—, cada una con lo que cuenta como falla y lo
// que es normal (para que no lo marque). El riesgo de un episodio es su peor probabilidad; se ordena por él
const NORMAL = 'Es normal, y no es falla: que se corte porque la persona pasa a hacer otra cosa (se juzga hasta el corte); caminar hasta el lugar antes de empezar (la hora de fin incluye esa caminata); unos segundos de diferencia en las horas; que otras personas cambien cosas; que algo que el episodio no muestra no esté.'
const PAUTA = [
  { id: 'lugar', calibrado: true, nombre: 'lugar', falla: 'la persona no está donde debería estar, o salta entre lugares que no son vecinos, o se mueve cuando debería quedarse quieta' },
  { id: 'cuerpo', calibrado: true, nombre: 'postura y gesto', falla: 'la postura, la mirada o el gesto registrados contradicen lo que debería verse' },
  { id: 'mano', nombre: 'lo que tiene en la mano', falla: 'tiene en la mano otra cosa que la que debería, o lleva algo sin que se vea' },
  { id: 'cosas', nombre: 'las cosas', falla: 'las cosas que aparecen, se van o se mueven no son las que debería, o en otra cantidad que la que había disponible' },
  { id: 'tiempo', nombre: 'el orden y el tiempo', falla: 'los pasos pasan en otro orden, o una duración está muy lejos de la indicada (minutos, no segundos)' },
  { id: 'otra', nombre: 'la otra persona', falla: 'si la acción es con otra persona: no están juntas cuando deberían, o la otra hace algo que contradice la acción' },
  { id: 'corte', nombre: 'el corte', falla: 'sigue cuando ya no debería (lo que pedía dejó de cumplirse), o termina sin motivo antes de lo debido' },
];
const PREGUNTAS = {
  ...Object.fromEntries(PAUTA.map(p => [p.id, { type: 'noul', instructions: `Compara «Debería verse» con «Lo que pasó» (lo que el mundo registró, con hora). ¿Hay una falla de ${p.nombre}? ${NORMAL}`,
    criteria: { true: 'Sí: ' + p.falla, false: 'No: en ' + p.nombre + ' lo que pasó calza con lo que debería verse, o no aplica' } }])),
  animable: { type: 'score', instructions: '¿Lo que dice «Debería verse» alcanza para animar la acción sin inventar nada (dónde, postura, mirada, mano, gesto, cosas)?',
    criteria: ['No: es una frase general', 'Poco: dice qué hace, no cómo se ve', 'A medias: falta mano, mirada o gesto', 'Casi: faltan detalles menores', 'Sí: alcanza para animarla'] },
};

// (con curl: respeta el proxy del entorno —que pone la clave—; el fetch de node no lo usa)
const { execFileSync } = require('child_process');
async function preguntar(e){
  const body = JSON.stringify({ model: 'jev-latest', state: e.texto, questions: PREGUNTAS });
  const out = execFileSync('curl', ['-sS', '-w', '\n%{http_code}', URL, '-H', 'Authorization: Bearer la-pone-el-proxy', '-H', 'Content-Type: application/json', '--data-binary', '@-'], { input: body, encoding: 'utf8', maxBuffer: 1 << 24 });
  const i = out.lastIndexOf('\n'), status = +out.slice(i + 1); let j = {}; try { j = JSON.parse(out.slice(0, i)); } catch {}
  if (status !== 200) throw new Error(`HTTP ${status}: ${out.slice(0, i).slice(0, 300)}`);
  return j;
}

(async () => {
  let E = episodios(fs.readFileSync(ENTRADA, 'utf8'));
  if (VERBO) E = E.filter(e => e.verbo === VERBO);
  E = E.slice(0, MAX);
  const R = [], uso = { input_tokens: 0 };
  for (const e of E) {
    try { const j = await preguntar(e), a = j.answers; uso.input_tokens += j.usage?.input_tokens || 0;
      const p = Object.fromEntries(PAUTA.map(x => [x.id, a[x.id].noul])), peor = PAUTA.filter(x => x.calibrado).map(x => x.id).sort((i, j) => p[j] - p[i])[0];
      R.push({ e, p, riesgo: p[peor], peor, animable: a.animable.score }); }
    catch (err) { R.push({ e, error: err.message }); if (/HTTP 40[13]/.test(err.message)) break; }   // (sin clave: no sigue)
  }
  const ok = R.filter(x => !x.error).sort((a, b) => b.riesgo - a.riesgo), malos = ok.filter(x => x.riesgo >= UMBRAL);
  const f = n => n.toFixed(1), pc = n => Math.round(n * 100) + '%';
  const L = ['# La auditoría: el primer filtro de los relatos', '',
    `> Generado por \`node tools/mundo/auditar.js\` con Jev (TypeSafe), sobre trazas/relatos.md. Por cada tipo de error de la pauta, la probabilidad de que haya una falla. El riesgo es la mayor entre los criterios calibrados (lugar, cuerpo: se probó que suben cuando se mete ese error a propósito); los demás son una pista, todavía sin calibrar. Desde ${Math.round(UMBRAL * 100)}%: para revisar. «animable», de 0 a 4.`, '',
    `${ok.length} episodios · ${malos.length} para revisar · ${uso.input_tokens} tokens de entrada${R.some(x => x.error) ? ` · ${R.filter(x => x.error).length} con error` : ''}`, '',
    `| riesgo | ${PAUTA.map(x => x.id).join(' | ')} | animable | episodio |`, `|---|${PAUTA.map(() => '---|').join('')}---|---|`,
    ...ok.map(x => `| ${pc(x.riesgo)}${x.riesgo >= UMBRAL ? ' ⚠' : ''} | ${PAUTA.map(y => (y.id === x.peor ? '**' + pc(x.p[y.id]) + '**' : pc(x.p[y.id]))).join(' | ')} | ${f(x.animable)} | ${x.e.titulo} |`), '',
    '## La pauta', '', ...PAUTA.map(x => `- **${x.id}** (${x.nombre})${x.calibrado ? ' · calibrado' : ''}: falla si ${x.falla}`), '', NORMAL, ''];
  if (R.some(x => x.error)) L.push('## Errores', '', ...R.filter(x => x.error).map(x => `- ${x.e.titulo}: ${x.error}`), '');
  fs.writeFileSync(SALIDA, L.join('\n'));
  process.stdout.write(`→ ${path.relative(RAIZ, SALIDA)} · ${ok.length} episodios, ${malos.length} para revisar${R.some(x => x.error) ? ' · error: ' + R.find(x => x.error).error : ''}\n`);
  process.exit(0);
})();

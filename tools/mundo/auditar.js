#!/usr/bin/env node
// LA AUDITORÍA: el primer filtro de los relatos (trazas/relatos.md), barato y rápido. A cada episodio —lo que debería
// verse y lo que pasó— le pregunta a Jev (TypeSafe: un modelo de decisiones con tipo, no de texto) cuánto calza, qué
// es lo que no calza, y si lo que se especifica alcanza para animarlo. Escribe trazas/auditoria.md, de peor a mejor:
// los de abajo del umbral son los que mira después un juez más fino (un agente) o una persona.
// La clave: la pone el proxy del entorno (un secreto de red para api.typesafe.ai); aquí no se lee ni se guarda.
// Uso: node tools/mundo/auditar.js [--verbo ordeñar] [--max 40]
const path = require('path'), fs = require('fs');
const RAIZ = path.resolve(__dirname, '..', '..'), ENTRADA = path.join(RAIZ, 'trazas', 'relatos.md'), SALIDA = path.join(RAIZ, 'trazas', 'auditoria.md');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const VERBO = arg('verbo', null), MAX = +arg('max', 40);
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

// EL ORDEN Y EL TIEMPO, con código (Jev no los sigue bien; esto es gratis y exacto), leyendo solo la traza:
// - las horas de «Lo que pasó» no retroceden;
// - si lo que debería verse son cuadros: van al empezar → mientras → al terminar, el primero y el último duran lo que
//   dicen (unos segundos de tolerancia: la traza se mira cada 6), y lo del final llega justo al terminar —ni antes de
//   empezar la acción, ni antes del cuadro del final—.
const seg = h => { const [a, b, c = 0] = h.split(':').map(Number); return a * 3600 + b * 60 + c; };
function orden(e){
  const L = e.texto.split('\n'), P = [], mal = [], TOL = 13;
  for (const l of L) { const m = l.match(/^- (\d\d:\d\d(?::\d\d)?) (.*)$/); if (m) P.push({ t: seg(m[1]), h: m[1], x: m[2] }); }
  for (let i = 1; i < P.length; i++) if (P[i].t < P[i - 1].t && P[i - 1].t - P[i].t < 12 * 3600) { mal.push(`la hora retrocede: ${P[i - 1].h} → ${P[i].h}`); break; }
  const fin = (e.titulo.match(/–(\d\d:\d\d(?::\d\d)?)/) || [])[1], tFin = fin && seg(fin);
  // (los cuadrantes: quien camina por un tablero pasa de uno al de al lado —también en diagonal—, sin saltarse ninguno;
  // entrar a una pieza corta la cuenta. Cada persona por separado: las que nombra el episodio también caminan)
  const ult = {};
  for (const p of P) { const m = p.x.match(/^(.+?) está en (.+)$/); if (!m) continue; const q = m[1], k = m[2].match(/\(cuadrante (\d+),(\d+)\)$/);
    if (!k) { delete ult[q]; continue; }
    const x = +k[1], y = +k[2], a = ult[q];
    if (a && Math.max(Math.abs(x - a.x), Math.abs(y - a.y)) > 1) mal.push(`${q} salta de ${a.x},${a.y} a ${x},${y} (${a.h} → ${p.h})`);
    ult[q] = { x, y, h: p.h }; }
  const vista = /^- al empezar \(los primeros (\d+) s\)/m.exec(e.texto), vistaF = /^- al terminar \(los últimos (\d+) s\)/m.exec(e.texto);
  const c = k => P.find(p => p.x.includes(`se ve (${k})`));
  const c0 = c('al empezar'), c1 = c('mientras'), c2 = c('al terminar');
  if (vista || vistaF) {
    if (!c1) mal.push('no se registró el cuadro «mientras»');
    if (c0 && c1 && c1.t < c0.t) mal.push('«mientras» antes de «al empezar»');
    if (c1 && c2 && c2.t < c1.t) mal.push('«al terminar» antes de «mientras»');
    if (vista && c0 && c1 && Math.abs(c1.t - c0.t - +vista[1]) > TOL) mal.push(`«al empezar» dura ${c1.t - c0.t} s, no ${vista[1]}`);
    if (vistaF && c2 && tFin && / se cumplió/.test(e.titulo) && !/no se cumplió/.test(e.titulo) && Math.abs(tFin - c2.t - +vistaF[1]) > TOL) mal.push(`«al terminar» dura ${tFin - c2.t} s, no ${vistaF[1]}`);
    // (las cosas del final: «+2 baldes de leche con Matthew» → una línea «baldes de leche: con Matthew»)
    const fc = (e.texto.match(/^- las cosas, justo al terminar: (.*)$/m) || [])[1];
    for (const x of (fc || '').split(', ').filter(Boolean)) { const m = x.match(/^[+-]?\d+ (.+) (con|en) (.+)$/); if (!m) continue;
      const l = P.findLast(p => p.x.startsWith(`${m[1]}: ${m[2]} ${m[3]}`));
      if (!l) { if (/ se cumplió/.test(e.titulo) && !/no se cumplió/.test(e.titulo)) mal.push(`no cambió: ${m[1]} ${m[2]} ${m[3]}`); continue; }
      if (c0 && l.t < c0.t) mal.push(`${m[1]} cambia antes de empezar`);
      else if (c2 && l.t < c2.t) mal.push(`${m[1]} cambia antes del cuadro del final`);
      else if (tFin && Math.abs(tFin - l.t) > TOL) mal.push(`${m[1]} cambia ${tFin - l.t} s antes del final`); }
  }
  return mal;
}

// LA PAUTA: una pregunta por tipo de error —sí o no, con su probabilidad—, cada una con lo que cuenta como falla y lo
// que es normal (para que no lo marque). El riesgo de un episodio es su peor probabilidad; se ordena por él
const U = {};   // (los umbrales, por criterio: abajo, en la pauta)
const NORMAL = 'Es normal, y no es falla: que se corte porque la persona pasa a hacer otra cosa (se juzga hasta el corte); caminar hasta el lugar antes de empezar (la hora de fin incluye esa caminata); unos segundos de diferencia en las horas; que otras personas cambien cosas; que algo que el episodio no muestra no esté.'
const PAUTA = [
  { id: 'lugar', umbral: 0.71, nombre: 'lugar', falla: 'la persona no está donde debería estar, o salta entre lugares que no son vecinos, o se mueve cuando debería quedarse quieta' },
  { id: 'cuerpo', umbral: 0.6, nombre: 'postura y gesto', falla: 'la postura, la mirada o el gesto registrados contradicen lo que debería verse' },
  { id: 'mano', umbral: 0.61, nombre: 'lo que tiene en la mano', falla: 'tiene en la mano otra cosa que la que debería, o lleva algo sin que se vea' },
  { id: 'cosas', umbral: 0.7, nombre: 'las cosas', falla: 'las cosas que aparecen, se van o se mueven no son las que debería, o en otra cantidad que la que había disponible' },
  { id: 'tiempo', nombre: 'el orden y el tiempo', falla: 'lee las líneas en orden: la primera línea con hora ya es el final (sale hacia otro lugar, las cosas del final, el cuadro «al terminar») antes de que la acción empiece; o una duración está muy lejos de la indicada (minutos, no segundos)' },
  { id: 'otra', umbral: 0.7, nombre: 'la otra persona', falla: 'si la acción es con otra persona: no están juntas cuando deberían, o la otra hace algo que contradice la acción' },
  { id: 'corte', umbral: 0.86, nombre: 'el corte', falla: 'hay una línea «(se corta …)» y después siguen apareciendo pasos de la misma acción, o el título dice «se cumplió» aunque hay un «(se corta …)»; o sigue cuando lo que pedía ya dejó de cumplirse' },
];
for (const x of PAUTA) U[x.id] = x.umbral ?? 1;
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
      const p = Object.fromEntries(PAUTA.map(x => [x.id, a[x.id].noul])), cal = PAUTA.filter(x => x.umbral), peor = cal.map(x => x.id).sort((i, j) => (p[j] - U[j]) - (p[i] - U[i]))[0];
      const o = orden(e);
      R.push({ e, p, riesgo: p[peor] - U[peor] + (o.length ? 1 : 0), peor, orden: o, marcado: [...cal.filter(x => p[x.id] >= x.umbral).map(x => x.id), ...(o.length ? ['orden'] : [])], animable: a.animable.score }); }
    catch (err) { R.push({ e, error: err.message }); if (/HTTP 40[13]/.test(err.message)) break; }   // (sin clave: no sigue)
  }
  const ok = R.filter(x => !x.error).sort((a, b) => b.riesgo - a.riesgo), malos = ok.filter(x => x.marcado.length);
  const f = n => n.toFixed(1), pc = n => Math.round(n * 100) + '%';
  const L = ['# La auditoría: el primer filtro de los relatos', '',
    `> Generado por \`node tools/mundo/auditar.js\` con Jev (TypeSafe), sobre trazas/relatos.md. Por cada tipo de error de la pauta, la probabilidad de que haya una falla. Un episodio se marca si un criterio calibrado pasa su umbral (tools/mundo/calibrar_auditoria.js: sube cuando se le mete ese error a propósito; trazas/calibracion.md); los sin calibrar son una pista. «animable», de 0 a 4.`, '',
    `${ok.length} episodios · ${malos.length} para revisar · ${uso.input_tokens} tokens de entrada${R.some(x => x.error) ? ` · ${R.filter(x => x.error).length} con error` : ''}`, '',
    `| para revisar | ${PAUTA.map(x => x.id + (x.umbral ? ' (≥' + pc(x.umbral) + ')' : '')).join(' | ')} | orden (código) | animable | episodio |`, `|---|${PAUTA.map(() => '---|').join('')}---|---|---|`,
    ...ok.map(x => `| ${x.marcado.length ? '⚠ ' + x.marcado.join(', ') : '—'} | ${PAUTA.map(y => (x.marcado.includes(y.id) ? '**' + pc(x.p[y.id]) + '**' : pc(x.p[y.id]))).join(' | ')} | ${x.orden.length ? '**' + x.orden.join('; ') + '**' : 'bien'} | ${f(x.animable)} | ${x.e.titulo} |`), '',
    '## La pauta', '', ...PAUTA.map(x => `- **${x.id}** (${x.nombre})${x.umbral ? ' · calibrado, marca desde ' + pc(x.umbral) : ' · sin calibrar: solo pista'}: falla si ${x.falla}`), '', NORMAL, ''];
  if (R.some(x => x.error)) L.push('## Errores', '', ...R.filter(x => x.error).map(x => `- ${x.e.titulo}: ${x.error}`), '');
  fs.writeFileSync(SALIDA, L.join('\n'));
  // (los marcados, enteros —lo que debería verse y lo que pasó—, para que los revise un juez más fino: solo esos)
  const P = ['# Para revisar: los episodios que marcó la auditoría', '', `> Generado por \`node tools/mundo/auditar.js\`: los ${malos.length} episodios de trazas/relatos.md que la auditoría marcó, con el criterio que los marcó. Lo que cuenta como falla está en trazas/auditoria.md (la pauta).`, '',
    ...malos.flatMap((x, i) => [`## ${i + 1}. ${x.e.titulo}`, '', `Marcado por: ${x.marcado.map(k => k === 'orden' ? 'orden (' + x.orden.join('; ') + ')' : k + ' ' + pc(x.p[k])).join(', ')}`, '', x.e.texto, ''])];
  fs.writeFileSync(path.join(path.dirname(SALIDA), 'para_revisar.md'), P.join('\n'));
  process.stdout.write(`→ ${path.relative(RAIZ, SALIDA)} · ${ok.length} episodios, ${malos.length} para revisar${R.some(x => x.error) ? ' · error: ' + R.find(x => x.error).error : ''}\n`);
  process.exit(0);
})();

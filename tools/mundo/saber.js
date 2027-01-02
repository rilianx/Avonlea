#!/usr/bin/env node
// LO QUE SABE CADA UNO: cada persona decide con lo que sabe, no con la verdad del mundo. Esto revisa las vidas
// (docs/lenguaje/vidas/) y, por cada opción de cada una, cada condición que lee: si es algo que esa persona sabe —lo
// suyo, lo que ve, la hora, lo que sabe porque se lo contaron o lo vio, lo común— o algo que no tendría cómo saber —cómo
// está otra que no ve, cuánta leña hay en el granero sin estar ahí—. Para lo segundo propone un arreglo; lo decide una
// persona. Escribe trazas/saber.md. Las historias no se revisan: son el narrador, leen la verdad.
// Uso: node tools/mundo/saber.js [--vida tejas_verdes]
const path = require('path'), fs = require('fs');
const RAIZ = path.resolve(__dirname, '..', '..'), { datos } = require('../lenguaje/construir.js');
const D = datos(path.join(RAIZ, 'docs', 'lenguaje'));
const VIDA = process.argv.includes('--vida') ? process.argv[process.argv.indexOf('--vida') + 1] : 'tejas_verdes';
const P = D.personas, nom = x => P[x] || x;

// (un camino o un valor, dicho: el parámetro 0 es quien vive esa vida)
const dato = (x, q) => (x && typeof x === 'object' ? (x.param === 0 ? q : x.param != null ? `#${x.param}` : x.camino ? `(${x.camino.map(y => dato(y, q)).join('.')})` : JSON.stringify(x)) : x);
const camino = (c, q) => c.map(x => dato(x, q));
// (una condición, como se lee: y(…), no(…), hizo.ana.cuidar < 3h)
function decir(c, q){
  if (!c || c === true) return 'siempre';
  switch (c.c) {
    case 'y': case 'o': return `${c.c}(${c.de.map(x => decir(x, q)).join(', ')})`;
    case 'no': return `no(${decir(c.de, q)})`;
    case 'cmp': return `${camino(c.camino, q).join('.')} ${c.op} ${dato(c.valor, q)}`;
    case 'existe': return `${camino(c.camino, q).join('.')}${c.ventana ? ' (' + c.ventana + ')' : ''}`;
    case 'desde': return `${camino(c.camino, q).join('.')} ${c.op} ${c.valor}`;
    case 'f': return `${c.f}(${c.args.map(x => dato(x, q)).join(', ')})`;
    case 'haciendo': return `esta_haciendo(${dato(c.quien, q)}, ${c.verbo})`;
    case 'recado': return `tiene_recado(${dato(c.quien, q)}, ${c.verbo})`;
    default: return JSON.stringify(c).slice(0, 80);
  }
}

// (lo que da saber, en la misma «y»: ve a otra —sabe cómo está y qué hace—; está en un lugar —ve lo que hay ahí—)
function guardias(hermanas, q){
  const G = { ve: new Set(), en: new Set() };
  for (const h of hermanas) {
    if (h.c === 'f' && h.f === 've' && dato(h.args[0], q) === q) G.ve.add(dato(h.args[1], q));
    if (h.c === 'cmp' && h.op === '=' && h.camino[0] === 'mundo' && dato(h.camino[1], q) === q && h.camino[2] === 'lugar') G.en.add(dato(h.valor, q));
    if (h.c === 'existe' && h.camino[0] === 'vio' && dato(h.camino[1], q) === q) G.en.add(dato(h.camino[2], q));
    // (sabe una noticia de alguien —Diana está resfriada, en cama—: sabe cómo está y qué hace, aunque no la vea)
    if (h.c === 'existe' && h.camino[0] === 'sabe' && dato(h.camino[1], q) === q) { const n = D.noticias?.[VIDA]?.[h.camino[2]]; if (n && P[n.ver]) G.ve.add(n.ver); }
  }
  return G;
}
const SUYO = new Set(['traje', 'sombrero', 'hizo', 'hizo_t', 'como_esta', 'como_esta_t', 'sabe', 'sabe_t', 'sabe_por', 'vio', 'vio_t', 'cariño', 'cualidad', 'cosas', 'mundo', 'recados', 'resto', 'resto_dia', 'usa', 'no_quiso', 'no_quiso_t', 'recado_vencio', 'recado_vencio_t', 'recado_hecho', 'recado_hecho_t', 'entre', 'entre_t', 'manos_libres', 'controla']);
const FIJO = new Set(['rasgo', 'gusta', 'manda', 'es']);
// (una condición sola: ¿la sabe q? → { ok, por } o { ok: false, falta, arreglo })
function clasificar(c, q, G){
  if (c.c === 'f') return c.f === 've' ? { ok: true, por: 'lo ve' } : FIJO.has(c.f) ? { ok: true, por: 'cómo es' } : { ok: true, por: c.f };
  if (c.c === 'haciendo' || c.c === 'recado') { const o = dato(c.quien, q);
    if (o === q) return { ok: true, por: 'lo suyo' };
    if (c.c === 'recado') return { ok: true, por: 'el recado se lo dio ella', duda: true };
    return G.ve.has(o) ? { ok: true, por: `ve a ${nom(o)}` } : { ok: false, falta: `qué hace ${nom(o)}, sin verla`, arreglo: `agregar ve(${q}, '${o}')` }; }
  const C = camino(c.camino, q), k = C[0];
  if (k === 'tiempo') return { ok: true, por: 'la hora' };
  if (k === 'cree') return { ok: true, por: 'lo que cree que hay: lo que vio' };
  if (FIJO.has(k)) return { ok: true, por: 'cómo es' };
  if (k === 'cosas' && !P[C[1]]) {
    if (D.inicio?.[VIDA]?.[q] === C[1]) return { ok: true, por: `es su casa: sabe lo que dejó ahí`, duda: true };
    return G.en.has(C[1]) ? { ok: true, por: `está en ${C[1]}` } : { ok: false, falta: `cuánto ${C[2]} hay en ${C[1]}, sin estar ahí`, arreglo: `leer lo que vio: vio(${q}, '${C[1]}') o estar ahí: mundo(${q}).lugar.es('${C[1]}')` }; }
  if (k === 'donde' || k === 'dueño') return k === 'dueño' ? { ok: true, por: 'de quién es: se sabe' } : { ok: false, falta: `dónde está ${C[1]}, sin verlo`, arreglo: `que lo vea, o una noticia que lo cuente` };
  if (SUYO.has(k) && P[C[1]]) {
    const o = C[1];
    if (o === q) return { ok: true, por: 'lo suyo' };
    if ((k === 'entre' || k === 'entre_t') && C[2] === q) return { ok: true, por: `lo que ${nom(o)} siente por ella: estaba ahí`, duda: true };
    if ((k === 'no_quiso' || k === 'no_quiso_t') && C[2] === q) return { ok: true, por: `${nom(o)} le dijo que no a ella`, duda: true };
    if ((k === 'hizo' || k === 'hizo_t') && D.verbos[C[2]] && (D.verbos[C[2]].juntos || D.verbos[C[2]].la_otra)) return { ok: true, por: `${C[2].replace(/_/g, ' ')} es de a dos: estaba ahí`, duda: true };
    if ((k === 'recado_vencio' || k === 'recado_vencio_t' || k === 'recado_hecho' || k === 'recado_hecho_t') && C[2] === q) return { ok: true, por: 'su recado: sabe cuándo vencía', duda: true };
    if (G.ve.has(o)) return { ok: true, por: `ve a ${nom(o)}` };
    return { ok: false, falta: `${k.replace(/_t$/, '').replace(/_/g, ' ')} de ${nom(o)}, sin verla ni saberlo`, arreglo: `agregar ve(${q}, '${o}'), o que lo sepa: una noticia (sabe(${q}, …))` };
  }
  return { ok: true, por: 'lo común' };   // (las historias, sus hechos, lo que dejan las charlas: lo saben todos los que estaban)
}
// (recorre una condición: cada hoja, con lo que dan sus hermanas en la «y» que la contiene)
function hojas(c, q, G, L){
  if (!c || c === true) return;
  if (c.c === 'y') { const G2 = guardias(c.de, q); for (const k of ['ve', 'en']) for (const x of G[k]) G2[k].add(x); return c.de.forEach(x => hojas(x, q, G2, L)); }
  // (en una «o», si una rama es «no la ve», las otras son cuando la ve: o(no(ve(ana, diana)), esta_haciendo(diana, …)))
  if (c.c === 'o') { const G2 = { ve: new Set(G.ve), en: new Set(G.en) };
    for (const h of c.de) if (h.c === 'no' && h.de?.c === 'f' && h.de.f === 've' && dato(h.de.args[0], q) === q) G2.ve.add(dato(h.de.args[1], q));
    return c.de.forEach(x => hojas(x, q, G2, L)); }
  if (c.c === 'no') return hojas(c.de, q, G, L);
  L.push({ c, ...clasificar(c, q, G) });
}

const vidas = D.vidas[VIDA], L = ['# Lo que sabe cada uno', '',
  `> Generado por \`node tools/mundo/saber.js\`: cada opción de cada vida (${VIDA}), y cada condición que lee quien la vive: si es algo que sabe —lo suyo, lo que ve, la hora, lo común— o algo que no tendría cómo saber. Lo marcado ⚠ trae un arreglo propuesto; ⓘ es algo que sabe con una suposición razonable (lo vivió, es su recado). Las historias no se revisan: son el narrador.`, ''];
let nMal = 0, nDuda = 0, nOk = 0;
for (const [q, ll] of Object.entries(vidas)) {
  const ops = D.verbos[ll.verbo]?.pasos?.vive?.repite?.elige || [];
  const malas = [];
  for (const o of ops) {
    const H = []; hojas(o.si, q, { ve: new Set(), en: new Set() }, H);
    nOk += H.filter(h => h.ok && !h.duda).length; nDuda += H.filter(h => h.duda).length;
    const m = H.filter(h => !h.ok || h.duda); if (m.length) malas.push({ o, m });
  }
  L.push(`## ${nom(q)} (${ops.length} opciones)`, '');
  if (!malas.length) { L.push('Todo lo que lee, lo sabe.', ''); continue; }
  for (const { o, m } of malas) {
    L.push(`**${o.hace.verbo}(${o.hace.args.map(x => dato(x, q)).join(', ')})** — si: \`${decir(o.si, q)}\``, '');
    for (const h of m) { if (!h.ok) nMal++; L.push(h.ok ? `- ⓘ \`${decir(h.c, q)}\`: ${h.por}` : `- ⚠ \`${decir(h.c, q)}\`: ${h.falta}. Arreglo: ${h.arreglo}`); }
    L.push('');
  }
}
L.splice(3, 0, `${nMal} condiciones que no sabría (⚠) · ${nDuda} con una suposición (ⓘ) · ${nOk} que sabe`, '');
fs.writeFileSync(path.join(RAIZ, 'trazas', 'saber.md'), L.join('\n'));
console.log(`→ trazas/saber.md · ${nMal} que no sabría · ${nDuda} con suposición · ${nOk} que sabe`);

#!/usr/bin/env node
// LA CALIBRACIÓN de la auditoría (node tools/mundo/calibrar_auditoria.js → trazas/calibracion.md). Toma episodios que
// se cumplieron y les mete errores a propósito, en las dos partes de la auditoría:
// - lo exacto (código, gratis): errores en lo que pasó —salta de lugar, otra postura, otra cosa en la mano, el final
//   antes del principio, un corte, otra cantidad—; el código tiene que encontrar cada uno, y ninguno en los originales;
// - lo que se juzga (Jev, una pregunta): errores en lo que debería verse que no tienen sentido para la acción
//   —acostada mientras cocina, una escoba en la mano mientras come, el gesto de otra acción—. Si la probabilidad sube
//   con el error, separa; dice el umbral que mejor separa (auditar.js lo usa: PAUTA.umbral).
// Uso: node tools/mundo/calibrar_auditoria.js [--sin-jev]
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const A = require('./auditar.js'), RAIZ = path.join(__dirname, '..', '..'), SIN_JEV = process.argv.includes('--sin-jev');
const E = A.episodios(fs.readFileSync(path.join(RAIZ, 'trazas', 'relatos.md'), 'utf8')).filter(e => / · se cumplió/.test(e.titulo));
// (uno por verbo con cuadros: lo que se anima)
const base = [...new Map(E.filter(e => /^- mientras \(/m.test(e.texto)).map(e => [e.verbo, e])).values()];
const pc = n => Math.round(n * 100) + '%';

// (lo que pasó: las líneas con hora; y meter una línea en una posición)
const pasos = t => t.split('\n').map((l, i) => ({ l, i })).filter(x => /^- \d\d:\d\d/.test(x.l));
const hora = l => l.match(/^- ([\d:]+)/)[1];
const meter = (t, i, linea) => { const L = t.split('\n'); L.splice(i, 0, linea); return L.join('\n'); };
const quien = e => e.titulo.match(/^(\S+) · /)[1];
const con = (e, texto) => texto && texto !== e.texto ? { ...e, texto } : null;
const seVe = (e, k) => pasos(e.texto).find(x => x.l.includes(`${quien(e)} se ve (${k})`));

// LO EXACTO: un error por tipo, en lo que pasó
const EXACTO = {
  lugar: e => { const x = seVe(e, 'mientras'); return x && !/: caminando/.test(x.l) && con(e, meter(e.texto, x.i + 1, `- ${hora(x.l)} ${quien(e)} está en la estación de Bright River`)); },
  cuerpo: e => { const x = seVe(e, 'mientras'); if (!x) return null; const L = e.texto.split('\n'); L[x.i] = x.l.replace(/: (de pie|agachada|sentada|caminando|acostada)/, (m, p) => `: ${p === 'acostada' ? 'de pie' : 'acostada'}`); return con(e, L.join('\n')); },
  mano: e => { const x = seVe(e, 'mientras'); if (!x) return null; const L = e.texto.split('\n'); L[x.i] = x.l.replace(/las manos libres|en la mano: [^·]+|nada en la mano \(las manos, en el gesto\)/, 'en la mano: una escoba '); return con(e, L.join('\n')); },
  // (el final de la acción —su último cuadro, lo que deja, lo que entrega, su partida— a la hora del principio)
  tiempo: e => { const P = pasos(e.texto), q = quien(e), deja = (e.texto.match(/^- las cosas, justo al terminar: [+-]?\d+ (.+?) (con|en) /m) || [])[1];
    const fin = P.findLast(x => x.l.includes(`${q} se ve (al terminar)`) || x.l.includes(`${q} sale hacia `) || /^- [\d:]+ (🤲|⇄)/.test(x.l) || (deja && x.l.includes(` ${deja}: `)));
    if (!fin || P.length < 3 || fin.i === P[0].i) return null; const L = e.texto.split('\n'); L.splice(fin.i, 1); L.splice(P[0].i, 0, `- ${hora(P[0].l)}${fin.l.replace(/^- [\d:]+/, '')}`); return con(e, L.join('\n')); },
  corte: e => { const x = seVe(e, 'al empezar'); return x && con(e, meter(e.texto, x.i + 1, `- ${hora(x.l)} (se corta: no pudo seguir)`)); },
  cosas: e => con(e, e.texto.replace(/(\n- [\d:]+ [^\n]*?: (con|en) [^\n]*? )(\d+) → (\d+)(?![\s\S]*\n- [\d:]+ [^\n]*?: (con|en) )/, (m, a, b, x, y) => `${a}${x} → ${y}`) .replace(/^- las cosas, justo al terminar: \+(\d+)/m, (m, n) => `- las cosas, justo al terminar: +${+n + 9}`)),
};
// (las cosas: que diga que deja más de lo que cambió —«+11 baldes»— no lo ve el código si la cantidad no se compara; se
// compara el nombre y el momento: el error que se mete es que no cambie nada)
EXACTO.cosas = e => { const m = e.texto.match(/^- las cosas, justo al terminar: [+-]?\d+ (.+?) (con|en) /m); if (!m) return null; return con(e, e.texto.split('\n').filter(l => !(/^- \d\d:\d\d/.test(l) && l.includes(`${m[1]}: `))).join('\n')); };

const filasX = [], resX = {};
for (const e of base) {
  const o = A.exacto(e); if (o.length) filasX.push(`- ✘ el original ya no calza: ${e.titulo}: ${o.join('; ')}`);
  for (const [k, f] of Object.entries(EXACTO)) { const m = f(e); if (!m) continue; const r = A.exacto(m); (resX[k] ||= { n: 0, ok: 0, fallan: [] }).n++; if (r.length) resX[k].ok++; else resX[k].fallan.push(e.titulo); }
}

// LO QUE SE JUZGA: errores en lo que debería verse (y en lo que pasó, igual: lo dice el mismo cuadro)
const cambiar = (e, f) => { const t = f(e.texto); return t === e.texto ? null : { ...e, texto: t }; };
const SENTIDO = {
  postura: e => /cocinar|lavar|barrer|partir|ordeñar|regar|tomar|poner|recoger/.test(e.verbo) ? cambiar(e, t => t.replace(/^(- mientras \([^)]*\): )(de pie|agachada|sentada|caminando)/m, '$1acostada')) : cambiar(e, t => t.replace(/^(- mientras \([^)]*\): )(de pie|agachada|sentada|caminando|acostada)/m, '$1de cabeza, apoyada en las manos')),
  mano: e => cambiar(e, t => t.replace(/^(- mientras \([^)]*\): [^·]+· [^·]+· )(las manos libres|en la mano: [^·]+|nada en la mano \(las manos, en el gesto\))/m, '$1en la mano: una escoba ')),
  gesto: e => { const m = e.texto.match(/^- mientras \([^)]*\): .*gesto: ([\wñáéíóú]+)/m); if (!m) return null; const otro = /partir/.test(e.verbo) ? ['fregar', 'toma un plato de la pila, lo restriega en el agua y lo deja en el escurridor'] : ['hachazo', 'levanta el hacha con las dos manos sobre la cabeza y la deja caer; el tronco se parte en dos y pone otro'];
    return cambiar(e, t => t.replace(new RegExp(`^(- mientras .*gesto: )${m[1]}`, 'm'), `$1${otro[0]}`).replace(new RegExp(`^- el gesto «${m[1]}»: [^(]*`, 'm'), `- el gesto «${otro[0]}»: ${otro[1]} `)); },
};
const ask = e => { const o = execFileSync('curl', ['-sS', 'https://api.typesafe.ai/v1/systemone', '-H', 'Authorization: Bearer la-pone-el-proxy', '-H', 'Content-Type: application/json', '--data-binary', '@-'], { input: JSON.stringify({ model: 'jev-latest', state: A.especificacion(e), questions: A.PREGUNTAS }), encoding: 'utf8', maxBuffer: 1 << 24 }); return JSON.parse(o).answers.sentido.noul; };
const antes = [], conErr = [], filasJ = [];
if (!SIN_JEV) for (const e of base) {
  const a0 = ask(e); antes.push(a0); const d = [];
  for (const [k, f] of Object.entries(SENTIDO)) { const m = f(e); if (!m) continue; const a1 = ask(m); conErr.push({ k, p: a1 }); d.push(`${k} ${pc(a1)}`); }
  filasJ.push(`- ${e.verbo}: ${pc(a0)} → ${d.join(', ')}`);
}
let mejor = { u: 0.5, ok: -1 };
for (const u of [...new Set([...antes, ...conErr.map(x => x.p)])].sort()) { const ok = antes.filter(x => x < u).length + conErr.filter(x => x.p >= u).length; if (ok > mejor.ok) mejor = { u, ok }; }
const sinFalsas = antes.length ? Math.ceil(Math.max(...antes) * 100 + 1) / 100 : 0.5;
const sep = antes.length ? mejor.ok / (antes.length + conErr.length) : 0;

const L = ['# La calibración de la auditoría', '', `> Generado por \`node tools/mundo/calibrar_auditoria.js\`: ${base.length} episodios que se cumplieron (uno por verbo con cuadros), y copias con un error metido a propósito.`, '',
  '## Lo exacto (código)', '', '| error metido en lo que pasó | episodios | lo encontró | |', '|---|---|---|---|',
  ...Object.entries(resX).map(([k, r]) => `| ${k} | ${r.n} | ${r.ok} | ${r.ok === r.n ? '✔' : '✘ no lo vio en: ' + r.fallan.join('; ')} |`), '', ...(filasX.length ? filasX : ['Los originales: todo calza.']), ''];
if (!SIN_JEV) L.push('## Lo que se juzga (Jev): ¿tiene sentido?', '',
  `Originales: ${pc(Math.min(...antes))}–${pc(Math.max(...antes))} · con un error: ${pc(Math.min(...conErr.map(x => x.p)))}–${pc(Math.max(...conErr.map(x => x.p)))} (${conErr.length}) · el umbral que mejor separa: **${pc(mejor.u)}**, separa el ${pc(sep)} ${sep >= 0.8 ? '✔' : '✘'}`, '',
  ...Object.keys(SENTIDO).map(k => { const v = conErr.filter(x => x.k === k); return `- ${k}: lo marca en ${v.filter(x => x.p >= mejor.u).length} de ${v.length}`; }), '',
  // (el umbral sin falsas alarmas: el primero por encima de todos los originales —el que usa auditar.js: un primer
  // filtro que marca de más se deja de mirar—)
  `Sin falsas alarmas (por encima de todos los originales): **${pc(sinFalsas)}**: ${Object.keys(SENTIDO).map(k => { const v = conErr.filter(x => x.k === k); return `${k} ${v.filter(x => x.p >= sinFalsas).length} de ${v.length}`; }).join(', ')}.`, '',
  'Por verbo (original → con cada error):', '', ...filasJ, '');
fs.writeFileSync(path.join(RAIZ, 'trazas', 'calibracion.md'), L.join('\n'));
process.stdout.write(L.slice(4).filter(l => /^\||^Orig|^Sin|^- (postura|mano|gesto|✘)/.test(l)).join('\n') + '\n'); process.exit(0);

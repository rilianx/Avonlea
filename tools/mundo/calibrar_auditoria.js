#!/usr/bin/env node
// LA CALIBRACIÓN de la auditoría (node tools/mundo/calibrar_auditoria.js → trazas/calibracion.md). Toma episodios
// coherentes de los relatos y, de cada uno, copias con un error metido a propósito —uno por criterio de la pauta—: si
// la probabilidad que da Jev a ese criterio sube con su error, el criterio separa. Dice, por criterio: en cuántos subió,
// lo que da en los coherentes y en los con error, y el umbral que mejor los separa. Un criterio está calibrado si
// separa en al menos el 80% (auditar.js marca solo con esos).
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const src = fs.readFileSync(path.join(__dirname, 'auditar.js'), 'utf8');
const { NORMAL, PAUTA } = eval(src.slice(src.indexOf('const NORMAL'), src.indexOf('const PREGUNTAS')) + ';({ NORMAL, PAUTA })');
const PREG = Object.fromEntries(PAUTA.map(p => [p.id, { type: 'noul', instructions: `Compara «Debería verse» con «Lo que pasó» (lo que el mundo registró, con hora). ¿Hay una falla de ${p.nombre}? ${NORMAL}`, criteria: { true: 'Sí: ' + p.falla, false: 'No: en ' + p.nombre + ' lo que pasó calza con lo que debería verse, o no aplica' } }]));
const md = fs.readFileSync(path.join(__dirname, '..', '..', 'trazas', 'relatos.md'), 'utf8');
const eps = md.split(/\n(?=\*\*|## )/).filter(e => e.startsWith('**') && / · se cumplió/.test(e.split('\n')[0]));
const quiero = ['ordeñar', 'tomar(Marilla, huevos', 'lavar_platos', 'recoger_huevos', 'cenar', 'partir_lena(Matthew)', 'jugar_con(Diana, Ana)', 'acompañar(Ana, Diana', 'ir_a_clases_con(Ana'];
const base = quiero.map(q => eps.find(e => e.split('\n')[0].includes(q))).filter(Boolean);

// (lo que pasó: las líneas con hora —sin «al empezar»—; y meter una línea en una posición)
const pasos = e => e.split('\n').map((l, i) => ({ l, i })).filter(x => /^- \d\d:\d\d/.test(x.l));
const hora = l => l.match(/^- ([\d:]+)/)[1];
const meter = (e, i, linea) => { const L = e.split('\n'); L.splice(i, 0, linea); return L.join('\n'); };
const otraDe = e => { const m = e.split('\n')[0].match(/^\*\*(\w+) · \w+\(([^)]*)\)/); if (!m) return null; const o = m[2].split(', ').find(x => /^(Ana|Diana|Marilla|Matthew)$/.test(x) && x !== m[1]); return o || null; };
// (los errores, uno por criterio; null: no se puede meter en este episodio)
const MUT = {
  lugar: e => { const P = pasos(e); return P.length ? meter(e, P[0].i + 1, `- ${hora(P[0].l)} (de pronto) está en la estación de Bright River`) : null; },
  cuerpo: e => { const r = e.replace(/se ve( \([^)]*\))?: (de pie|agachada|sentada)/, (m, c) => `se ve${c || ''}: acostada`); return r === e ? null : r; },
  cosas: e => { const r = e.replace(/(\n- [\d:]+ [^\n]*?: (con|en) [^\n]*? )(\d+) → (\d+)/, (m, a, b, x, y) => `${a}${x} → ${+y + 9}`); return r === e ? null : r; },
  mano: e => { const P = pasos(e).filter(x => /se ve/.test(x.l)); if (!P.length) return null; const L = e.split('\n'), x = P[P.length - 1]; L[x.i] = x.l.replace(/las manos libres|en la mano: [^·]+|nada en la mano \(las manos, en el gesto\)/, 'en la mano: una escoba '); return L.join('\n'); },
  tiempo: e => { const P = pasos(e); if (P.length < 3) return null; const ult = P[P.length - 1], L = e.split('\n'); L.splice(ult.i, 1); L.splice(P[0].i, 0, `- ${hora(P[0].l)}${ult.l.replace(/^- [\d:]+/, '')}`); return L.join('\n'); },
  otra: e => { const o = otraDe(e), P = pasos(e); if (!o || P.length < 3) return null; const x = P[Math.floor(P.length / 2)]; return meter(e, x.i + 1, `- ${hora(x.l)} ${o} sale hacia la estación de Bright River, lejos`); },
  corte: e => { const P = pasos(e); if (P.length < 4) return null; const x = P[Math.floor(P.length / 3)]; return meter(e, x.i + 1, `- ${hora(x.l)} (se corta: no pudo seguir)`); },
};
const ask = s => { const o = execFileSync('curl', ['-sS', 'https://api.typesafe.ai/v1/systemone', '-H', 'Authorization: Bearer la-pone-el-proxy', '-H', 'Content-Type: application/json', '--data-binary', '@-'], { input: JSON.stringify({ model: 'jev-latest', state: s, questions: PREG }), encoding: 'utf8', maxBuffer: 1 << 24 }); return JSON.parse(o).answers; };

const R = Object.fromEntries(PAUTA.map(p => [p.id, { antes: [], con: [], filas: [] }]));
for (const e of base) {
  const t = e.split('\n')[0].replace(/\*\*/g, '').split(' · se')[0], a0 = ask(e);
  for (const p of PAUTA) R[p.id].antes.push(a0[p.id].noul);   // (en un coherente, todos los criterios deberían dar bajo)
  for (const [k, f] of Object.entries(MUT)) { const m = f(e); if (!m) continue; const a1 = ask(m); R[k].con.push(a1[k].noul); R[k].filas.push(`${t}: ${pc(a0[k].noul)} → ${pc(a1[k].noul)}`); }
}
function pc(n){ return Math.round(n * 100) + '%'; }
// (el umbral que mejor separa coherentes de con error; y si sube: con error, por encima de lo que daba sin)
const L = ['# La calibración de la auditoría', '', `> Generado por \`node tools/mundo/calibrar_auditoria.js\`: ${base.length} episodios coherentes, y copias con un error metido a propósito por criterio.`, ''];
const resumen = [];
for (const p of PAUTA) {
  const { antes, con } = R[p.id]; if (!con.length) { resumen.push(`| ${p.id} | — | — | — | — | sin episodios para meter el error |`); continue; }
  let mejor = { u: 0.5, ok: -1 };
  for (const u of [...new Set([...antes, ...con])].sort()) { const ok = antes.filter(x => x < u).length + con.filter(x => x >= u).length; if (ok > mejor.ok) mejor = { u, ok }; }
  const sep = mejor.ok / (antes.length + con.length), vale = sep >= 0.8;
  resumen.push(`| ${p.id} | ${pc(Math.min(...antes))}–${pc(Math.max(...antes))} | ${pc(Math.min(...con))}–${pc(Math.max(...con))} (${con.length}) | ${pc(mejor.u)} | ${pc(sep)} | ${vale ? '✔ calibrado' : '✘ no separa'} |`);
  L.push(`## ${p.id}`, '', ...R[p.id].filas.map(x => '- ' + x), '');
}
L.splice(4, 0, '| criterio | coherentes | con su error | umbral | separa | |', '|---|---|---|---|---|---|', ...resumen, '');
fs.writeFileSync(path.join(__dirname, '..', '..', 'trazas', 'calibracion.md'), L.join('\n'));
process.stdout.write(resumen.join('\n') + '\n'); process.exit(0);

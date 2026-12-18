#!/usr/bin/env node
// LA CALIBRACIÓN de la auditoría (node tools/mundo/calibrar_auditoria.js → trazas/calibracion.txt): calibrar a Jev: episodios coherentes, y copias con un error metido a propósito; ¿sube la probabilidad del criterio?
const fs = require('fs'), { execFileSync } = require('child_process');
const src = fs.readFileSync(require('path').join(__dirname, 'auditar.js'), 'utf8');
const PAUTA = eval(src.slice(src.indexOf('const NORMAL'), src.indexOf('const PREGUNTAS')) + ';({NORMAL, PAUTA})');
const PREG = Object.fromEntries(PAUTA.PAUTA.map(p => [p.id, { type: 'noul', instructions: `Compara «Debería verse» con «Lo que pasó» (lo que el mundo registró, con hora). ¿Hay una falla de ${p.nombre}? ${PAUTA.NORMAL}`, criteria: { true: 'Sí: ' + p.falla, false: 'No: en ' + p.nombre + ' lo que pasó calza con lo que debería verse, o no aplica' } }]));
const md = fs.readFileSync(require('path').join(__dirname, '..', '..', 'trazas', 'relatos.md'), 'utf8');
const eps = md.split(/\n(?=\*\*|## )/).filter(e => e.startsWith('**') && e.includes('se cumplió') && !e.includes('no se cumplió'));
const quiero = ['ordeñar', 'tomar(Marilla, huevos', 'lavar_platos', 'recoger_huevos', 'cenar', 'partir_lena(Matthew)'];
const base = quiero.map(q => eps.find(e => e.split('\n')[0].includes(q))).filter(Boolean);
// (los errores: cada uno en un criterio)
const MUT = {
  lugar: e => e.replace(/(Lo que pasó:\n(?:- .*\n){2})/, '$1- 00:00:01 (de pronto) está en la estación de Bright River\n'),
  cosas: e => e.replace(/: (con|en) ([^\n]*?) (\d+) → (\d+)/, (m, a, b, x, y) => `: ${a} ${b} ${x} → ${+y + 9}`),
  cuerpo: e => e.replace(/se ve( \([^)]*\))?: (de pie|agachada|sentada)/, (m, c, p) => `se ve${c || ''}: ${p === 'acostada' ? 'de pie' : 'acostada'}`),
};
const ask = s => { const o = execFileSync('curl', ['-sS', 'https://api.typesafe.ai/v1/systemone', '-H', 'Authorization: Bearer x', '-H', 'Content-Type: application/json', '--data-binary', '@-'], { input: JSON.stringify({ model: 'jev-latest', state: s, questions: PREG }), encoding: 'utf8' }); return JSON.parse(o).answers; };
const L = [];
for (const e of base) {
  const t = e.split('\n')[0].replace(/\*\*/g, '').slice(0, 50), a0 = ask(e);
  for (const [k, f] of Object.entries(MUT)) { const m = f(e); if (m === e) { L.push(`${t} · ${k}: (no se pudo mutar)`); continue; } const a1 = ask(m); L.push(`${t} · ${k}: ${Math.round(a0[k].noul * 100)}% → ${Math.round(a1[k].noul * 100)}%`); }
}
fs.writeFileSync(require('path').join(__dirname, '..', '..', 'trazas', 'calibracion.txt'), L.join('\n') + '\n'); process.exit(0);

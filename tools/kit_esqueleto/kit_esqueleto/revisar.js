// revisa el esqueleto:  node revisar.js
//   lo que falla (✘) hay que arreglarlo; lo que cambió respecto del original (≈) es solo un aviso: puede ser justo la mejora
const E = require('./esqueleto.js'), D = require('./dibujo.js'), P = require('./personajes.js'), M = require('./movimientos.js'), C = require('./contrato.json');
const mal = [], cambios = [], ok = (b, t) => { if (!b && !mal.includes(t)) mal.push(t); }, dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), JUNTAS = ['hombro', 'codo', 'muneca', 'mano', 'cad', 'rodilla', 'tobillo', 'talon', 'punta'], CENTRO = ['cadera', 'pecho', 'cuello', 'cabeza'];
// 1. el contrato: lo que el juego usa sigue estando, y es del mismo tipo
for (const [n, X] of [['Esqueleto', E], ['Dibujo', D]]) for (const [k, t] of Object.entries(C[n])) ok(typeof X[k] === t, `${n}.${k}: falta, o ya no es ${t}`);
for (const [n, X] of [['POSTURAS', E.POSTURAS], ['TRANSICIONES', E.TRANSICIONES], ['TIPOS', E.TIPOS]]) for (const k of C[n]) ok(X[k], `${n}.${k}: falta`);
// 2. cada cuerpo, en cada postura, movimiento y transición: números de verdad, huesos que no se estiran, y nadie bajo el suelo
const poses = av => [...Object.entries(E.POSTURAS), ...['caminar', 'correr'].flatMap(m => [0, 1, 2, 3, 4, 5, 6, 7].map(i => [`${m} ${i}/8`, E.andar(av, i / 8, m)])),
  ...Object.entries(M).flatMap(([k, m]) => m.cuadros.map((p, i) => [`${k} ${i}`, p])), ...Object.entries(E.TRANSICIONES).flatMap(([k, T]) => [0, .25, .5, .75, 1].map(u => [`${k} ${u}`, E.transicion(av, k, T.dur * u, { dir: 4 }).pose]))];
let n = 0;
for (const [q, av] of Object.entries(P)) { const m = E.medidas(av); for (const [k, p] of poses(av)) { n++; const r = E.armar(av, p, { dir: 4 }), t = `${q}, ${k}`;
  const T = [...CENTRO.map(j => r[j]), ...JUNTAS.flatMap(j => r[j])]; if (!T.every(v => v.every(Number.isFinite))) { ok(false, `${t}: hay un punto sin número`); continue; }
  for (const l of [0, 1]) for (const [a, b, L, h] of [['hombro', 'codo', m.brazo, 'el brazo'], ['codo', 'muneca', m.antebrazo, 'el antebrazo'], ['cad', 'rodilla', m.muslo, 'el muslo'], ['rodilla', 'tobillo', m.pierna, 'la pierna']]) ok(Math.abs(dist(r[a][l], r[b][l]) - L) < .05 * L, `${t}: ${h} se estira`);
  ok(Math.min(...T.map(v => v[2])) > -1.5, `${t}: queda bajo el suelo`); } }
// 3. al andar, el pie apoyado no patina: retrocede respecto del cuerpo lo mismo que el cuerpo avanza
for (const [q, av] of Object.entries(P)) for (const modo of ['caminar', 'correr']) { const N = 60, paso = E.velocidad(av, modo) * E.marcha(av, modo).T / N, alto = E.medidas(av).tobillo + .12, R = [];
  const pies = f => { const r = E.armar(av, E.andar(av, f, modo), { dir: 0 }); return r.tobillo.map(t => [t[1] - r.cadera[1], t[2]]); };
  for (let i = 0; i < N; i++) { const a = pies(i / N), b = pies((i + 1) / N); for (const l of [0, 1]) if (a[l][1] < alto && b[l][1] < alto) R.push((a[l][0] - b[l][0]) / paso); }
  ok(R.length > N / 4, `${q}, ${modo}: los pies casi no tocan el suelo`); const peor = R.reduce((p, x) => Math.abs(x - 1) > Math.abs(p - 1) ? x : p, 1); ok(Math.abs(peor - 1) < .06, `${q}, ${modo}: el pie apoyado patina (va a ${peor.toFixed(2)} veces lo que avanza el cuerpo)`); }
// 4. cuánto se movió cada pose respecto del original
for (const [k, R] of Object.entries(C.referencia)) { const [q, pose] = k.split('|'), av = P[q]; if (!av) continue; const p = E.POSTURAS[pose] || E.andar(av, .2, pose), r = E.armar(av, p, { dir: 4 }), d = Math.max(...['mano', 'codo', 'rodilla', 'tobillo'].flatMap(j => [0, 1].map(l => dist(r[j][l], R[j][l]))), dist(r.cabeza, R.cabeza)); if (d > .5) cambios.push(`${q}, ${pose}: hasta ${d.toFixed(1)}`); }
if (cambios.length) console.log('≈ distinto del original: ' + cambios.join(' · '));
console.log(mal.length ? mal.slice(0, 25).map(t => '✘ ' + t).join('\n') + (mal.length > 25 ? `\n… y ${mal.length - 25} más` : '') : `✔ ${n} poses en ${Object.keys(P).length} cuerpos: todo en orden`);
process.exitCode = mal.length ? 1 : 0;
module.exports = {};

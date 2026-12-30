#!/usr/bin/env node
// ¿EL REVISOR REVISA? Se le rompe a propósito una escena —o una acción— que está bien, de a una cosa, y tiene que decir cuál; y con
// lo que está bien, tiene que callarse.   node tools/lenguaje/probar_revisor.js
const path = require('path'), RAIZ = path.resolve(__dirname, '..', '..');
const { datos } = require('./construir.js'), { reglas } = require('./reglas.js'), { Mundo } = require('../mundo/mundo.js'), { leer, acciones } = require('./revisar.js');
const D = datos(path.join(RAIZ, 'docs', 'lenguaje')), G = Mundo.geografia(), TE = JSON.stringify(leer(path.join(RAIZ, 'tools', 'cuerpo', 'escenas', 'te.js')));
const copia = x => JSON.parse(JSON.stringify(x)), sin = (E, f) => { E.pasos = E.pasos.filter(p => !f(p)); return E; }, es = (...v) => p => !p.dice && v.includes(p.que);
const ordeñar = cosas => ({ quienes: { matthew: 'Matthew' }, lugares: {}, hora: 6, segundos: 600, cosas: { corral: cosas }, cambios: [], pasos: [{ s: 0, q: 'matthew', lugar: 'c:2,0', que: 'ordeñar', junto_a: 'vacas', cuadro: { cual: 'mientras', postura: 'sentada', mano: null } }] });
const CASOS = [
  ['ordeñar sin baldes', () => ordeñar({ banquito: 1 }), 'cosas', /baldes/], ['ordeñar sin el banquito', () => ordeñar({ baldes: 2 }), 'cosas', /banquito/],
  ['tomar el té sin que nadie lo sirva', E => sin(E, es('servir_el_te')), 'orden', /servido/], ['servir el té sin hacerlo', E => sin(E, es('hacer_el_te')), 'orden', /hecho/],
  ['hacer el té con el agua recién puesta', E => { const h = E.pasos.find(es('hacer_el_te')).s; for (const p of E.pasos) if (es('poner_el_te')(p)) p.s = h - 60; return E; }, 'orden', /hierve/],
  ['conversar sin que haya nadie', E => { for (const p of E.pasos) if (p.q === 'diana' && !p.dice) { p.lugar = 'h:os'; delete p.va; } return E; }, 'conversa', /no está ahí|no hay nadie/],
  ['tomar de un vaso que nadie llenó', E => sin(E, es('servir_un_vaso', 'servirse_un_vaso')), 'vaso', /nadie le sirvió/], ['tomar del vaso vacío', E => sin(E, es('servirse_un_vaso')), 'vaso', /vacío/],
  ['la botella aparece sola', E => { sin(E, es('buscar_arriba')); E.cambios = []; for (const p of E.pasos) if (p.cuadro?.mano === 'botella' && p.lugar === 'cuarto_de_estar') p.lugar = 'escalera'; return E; }, 'cosas', /no se sabe de dónde salió/],
  ['llega sin caminar', E => sin(E, p => p.q === 'ana' && p.va && p.s < 1000), 'camino', /de golpe/],
  ['sale de la casa para ir a otra pieza', E => { for (const p of E.pasos) if (p.q === 'ana' && p.va?.a === 'cuarto_de_estar' && p.lugar === 'escalera') p.lugar = 'c:4,2'; return E; }, 'camino', /sale de la casa/],
  ['entra sin que le abran', E => sin(E, es('abrir_la_puerta')), 'visita', /abra la puerta/],
  ['una pregunta que nadie contesta', E => { const i = E.pasos.findIndex(p => p.dice && /\?$/.test(p.dice) && p.q === 'ana'); E.pasos = E.pasos.filter((p, k) => k <= i || !p.dice || p.q === 'ana' || p.q === 'narra'); return E; }, 'pregunta', /contesta/],
];
let mal = 0; const di = (ok, t) => { if (!ok) mal++; console.log(`${ok ? '✔' : '✘'} ${t}`); };
{ const H = reglas(JSON.parse(TE), D, G).filter(h => h.nivel === 'error'); di(!H.length, 'la escena del té, como está: sin errores' + (H.length ? ' — ' + H[0].dice : '')); di(!reglas(ordeñar({ baldes: 2, banquito: 1 }), D, G).length, 'ordeñar con todo: nada que decir'); }
for (const [n, f, regla, re] of CASOS) { const H = reglas(f(JSON.parse(TE)), D, G), h = H.find(h => h.regla === regla && re.test(h.dice)); di(!!h, `${n}${h ? ' → ' + h.dice : ' — no lo vio (dijo: ' + (H.map(h => h.regla).join(', ') || 'nada') + ')'}`); }
// (y una acción compuesta a la que le falta un paso)
const rompe = (v, paso) => { const X = copia(D); delete X.verbos[v].pasos[paso]; return acciones(X, G, [v]).R[0]; };
{ const r = rompe('atender_con_te', 'hace'); di(r.H.some(h => /hecho/.test(h.dice)) || r.supone.some(x => /té hecho/.test(x)), 'atender con té, sin el paso de hacerlo'); }
{ const X = copia(D); X.verbos.recoger_huevos.pasos = { otra: { verbo: 'ordeñar', args: [{ param: 0 }] } }; X.cosas.inicio.corral.baldes = 0; const r = acciones(X, G, ['recoger_huevos']).R[0]; di(r.H.some(h => h.nivel === 'error'), 'una acción que manda a ordeñar sin baldes → ' + (r.H[0]?.dice || 'nada')); }
// (las simples: una nueva, sin que nadie escriba cómo probarla; y las que no se pueden hacer, o no terminan)
const con = (n, d) => { const X = copia(D); X.verbos[n] = { ...X.verbos[n], ...d }; return X; }, dice = (X, n) => { const { R, no } = acciones(X, G, [n]); return [...no.map(x => x[1]), ...R.flatMap(r => r.H.map(h => h.dice))]; };
{ const h = dice(con('barrer', { usa: undefined, pide: { c: 'cmp', camino: ['mundo', { param: 0 }, 'lugar'], op: '=', valor: 'luna' } }), 'barrer'); di(h.length, 'una que pide estar en un lugar que no existe → ' + (h[0] || 'nada')); }
{ const h = dice(con('barrer', { dura: '40h' }), 'barrer'); di(h.some(x => /no termina/.test(x)), 'una que no termina nunca → ' + (h[0] || 'nada')); }
{ const X = copia(D); X.verbos.mirar_el_reloj = { ...X.verbos.barrer }; const h = dice(X, 'mirar_el_reloj'); di(h.some(x => /parámetros/.test(x)), 'una que no se sabe con qué probar no pasa callada → ' + (h[0] || 'nada')); }
{ const { R, no } = acciones(D, G), falta = Object.keys(D.verbos).filter(v => ['primitivo', 'receta'].includes(D.verbos[v].tipo) && !/^dia_de_/.test(v) && !R.some(r => r.n === v)); di(!falta.length && !no.length, `todas se prueban (${new Set(R.map(r => r.n)).size})` + (falta.length ? ' — faltan ' + falta.join(', ') : '')); }
console.log(mal ? `${mal} mal` : 'el revisor revisa'); process.exitCode = mal ? 1 : 0;

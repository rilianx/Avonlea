#!/usr/bin/env node
/* LAS OTRAS CASAS POR DENTRO: las que no están en el tablero de Tejas Verdes (la Cuesta del Huerto). Del plano del lenguaje
   (docs/lenguaje/comun/mundo.ts: planos) salen sus piezas, como lugares del mundo por los que se pasa, con sus puertas en el
   grafo; y la casa misma deja de ser un final de camino: se cruza para entrar. Lo llama exportar.js; y solo, sobre la
   geografía que ya está:  node tools/mundo/otras_casas.js */
const fs = require('fs'), path = require('path');
// (un metro del plano, unos 36 px; un metro del mapa, los del tablero)
function anexar(G, D){ const PX = (G.tablero?.metro || 14.7) / 36, A = G.grafo.aristas;
  for (const [casa, PL] of Object.entries(D.planos || {})) { if (casa === G.tablero?.casa) continue; const nodo = G.alias[casa] || casa, [mx, my] = G.puntos[nodo][0].mapa, K = Object.keys(PL.piezas), c = k => { const [x, y, w, h] = PL.piezas[k].en; return [x + w / 2, y + h / 2]; }, d = (p, q) => Math.round(Math.hypot(p[0] - q[0], p[1] - q[1]) * PX);
    G.grafo.aristas = A.filter(([u, v]) => !K.includes(u) && !K.includes(v)); G.lugares[nodo].paso = true;
    for (const k of K) { G.lugares[k] = { nombre: D.lugares[k]?.nombre || k, plan: nodo, vista: k, paso: true }; G.puntos[k] = [{ mapa: [mx, my], adentro: 1 + PL.piezas[k].piso }]; G.grafo.nodos[k] = [mx, my]; }
    for (const [a, b, en] of PL.puertas) G.grafo.aristas.push([a, b, PL.piezas[a].piso !== PL.piezas[b].piso ? Math.round(5 * (G.tablero?.metro || 14.7)) : d(c(a), en) + d(en, c(b)), { local: 1 }]);
    for (const [k, o] of Object.entries(PL.afuera)) G.grafo.aristas.push([k, nodo, d(c(k), o.en) + 30, { local: 1 }]); }
  // (el huerto de los Barry, pegado a la casa: se llega sin volver al camino)
  G.alias.huerto_barry = 'huerto'; G.grafo.aristas = G.grafo.aristas.filter(([u, v]) => !(u === 'huerto' && v === 'h:os')); G.grafo.aristas.push(['huerto', 'h:os', 255, { local: 1 }]); return G; }
module.exports = { anexar };
if (require.main === module) { const RAIZ = path.resolve(__dirname, '..', '..'), F = path.join(__dirname, 'geografia.json'), D = require('../lenguaje/construir.js').datos(path.join(RAIZ, 'docs', 'lenguaje')), G = anexar(JSON.parse(fs.readFileSync(F, 'utf8')), D); G.huella = require('./huella.js').huella();
  fs.writeFileSync(F, JSON.stringify(G, null, 1) + '\n'); console.log('→ geografia.json · ' + Object.keys(G.lugares).length + ' lugares'); }

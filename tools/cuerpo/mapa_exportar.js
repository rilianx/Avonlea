/* LOS ALREDEDORES, DEL JUEGO ORIGINAL AL 3D: lee el mapa de siempre (en tools/aerea/jugar.html) y escribe mapa_datos.js, en las medidas del
   3D: 1 px del mapa es 1 del 3D, el origen queda en el patio y el norte (arriba en el mapa) es +y.
   Uso: node tools/cuerpo/mapa_exportar.js
   Del patio y de la casa no saca nada (esos son los del 3D). Los árboles que quedan casi pegados se ralean, para que se pueda andar entre ellos. */
'use strict';
const path = require('path'), fs = require('fs'), { chromium } = require('playwright');
const ZONA = { x: [-1760, 3500], y: [-1386, 1750] }, PATIO = [[-290, 340, -290, 175], [-660, -140, 60, 430], [-190, 190, 150, 545], [2860, 3270, 90, 480]], SEPARA = 66;   // (el último: la casa de los Barry)
/* LOS CAMINOS, COMO LISTA DE ADYACENCIA: cada cruce, y con cuáles se une (cada tramo, una sola vez). Los cruces son los del grafo del mundo lógico
   (tools/mundo/geografia.json: r12, r33, h:hh…), así que el mapa se guarda una sola vez; aquí se agregan nada más las vueltas cerca del patio
   y los ramales del corral y del granero */
const a3 = (x, y) => [Math.round(x - 1760), Math.round(5334 - y)], GRAFO = require('../mundo/geografia.json').grafo;
const VUELTAS = { puerta: [20, 175], este: [110, 184], este2: [255, 148], este3: [360, 84], norte: [180, 260], norte2: [212, 360], oeste: [-160, 192], corral: [-168, 278], granero1: [-390, 248], granero2: [-490, 272], granero: [-520, 322], sur1: [-300, 100], sur2: [-480, -186], sur3: [-806, -466], sur4: [-890, -464], os1: [3040, 196], orilla1: [1262, 912], orilla2: [1440, 978], lago: [1655, 990] };   // (al lago se llega por el muelle)
const VECINOS = { puerta: ['este', 'oeste'], este: ['este2', 'norte'], este2: ['este3'], este3: ['r33'], r33: ['r34'], r34: ['r111'], r111: ['r35', 'r38'], r35: ['r36'], r36: ['r37'], r37: ['os1'], r38: ['r39'], r39: ['r42'], r42: ['r41'], r41: ['orilla1', 'r40'], orilla1: ['orilla2'], orilla2: ['lago'], r40: ['r9'], norte: ['norte2'], norte2: ['r12'], r12: ['r11'], r11: ['r112'], r112: ['r10', 'r45'], r45: ['r46'], r46: ['r47'], r10: ['r9'], r9: ['r123'], oeste: ['granero1', 'sur1', 'corral'], granero1: ['granero2'], granero2: ['granero'], sur1: ['sur2'], sur2: ['sur3'], sur3: ['sur4'], sur4: ['h:hh'] };
const nodos = {}; for (const id of new Set(Object.entries(VECINOS).flatMap(([a, L]) => [a, ...L]))) { if (!VUELTAS[id] && !GRAFO.nodos[id]) throw new Error('no está en el grafo: ' + id); nodos[id] = VUELTAS[id] || a3(...GRAFO.nodos[id]); }
for (const [a, L] of Object.entries(VECINOS)) for (const b of L) if (!VUELTAS[a] && !VUELTAS[b] && !GRAFO.aristas.some(([p, q]) => (p === a && q === b) || (p === b && q === a))) throw new Error('el grafo no une ' + a + ' con ' + b);
/* EL AGUA: el lago (una elipse) y los ríos, del mapa de siempre (src/mapas/avonlea.tmj); cada río, sus puntos y por dónde se cruza —en: el puente, o las piedras— */
const TMJ = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'mapas', 'avonlea.tmj'), 'utf8')).layers.find(l => l.name === 'rios').objects, prop = (o, n) => (o.properties || []).find(p => p.name === n)?.value;
const RIOS = TMJ.filter(o => o.type === 'rio').map(o => ({ nombre: o.name, pts: o.polyline.map(p => a3(o.x + p.x, o.y + p.y)), cruces: TMJ.filter(b => b.type === 'puente' && prop(b, 'rio') === o.name).map(b => ({ en: a3(b.x, b.y), ...(prop(b, 'piedras') ? { piedras: true } : {}) })) }));
const TRAMOS = Object.entries(VECINOS).flatMap(([a, L]) => L.map(b => [nodos[a], nodos[b]]));
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); await p.goto('file://' + path.join(__dirname, '..', 'aerea', 'jugar.html')); await p.waitForFunction(() => typeof O !== 'undefined' && O.trees.length > 0);
  const M = await p.evaluate(() => ({ trees: O.trees.map(t => [t.x, t.y, t.kind, t.s || 1]), bushes: O.bushes.map(t => [t.x, t.y]), campos: O.FIELDS.map(f => [f.x, f.y, f.w, f.h, f.crop, f.rows]), av: O.AREAS.avena, lago: O.LAKE, granero: O.BARN, harrison: O.HOUSES.hh.at, lynde: O.HOUSES.rl.at, peg: O.props.find(q => q.b?.name === 'Casa de Peg Bowen') })); await b.close();
  const enZona = ([x, y]) => x > ZONA.x[0] && x < ZONA.x[1] && y > ZONA.y[0] && y < ZONA.y[1];
  const aTramo = (q, a, c) => { const dx = c[0] - a[0], dy = c[1] - a[1], t = Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(q[0] - a[0] - dx * t, q[1] - a[1] - dy * t); };
  // (el gallinero, al lado del granero. El frente, donde está en el mapa; a, medio frente; b, medio fondo: a la escala de Tejas Verdes, no a la del dibujo del 2D)
  const casas = [['granero', 118, 68, 'el granero'], ['harrison', 98, 58, 'la casa del Sr. Harrison'], ['lynde', 110, 60, 'la casa de la Sra. Lynde'], ['peg', 84, 50, 'la casa de Peg Bowen']].map(([id, a, b, nombre]) => { const [x, y] = a3(M[id].x, M[id].y); return { id, en: [x, y + b], a, b, nombre }; }); casas.push({ id: 'gallinero', en: [-590, 250], a: 24, b: 16, nombre: 'el gallinero' });
  const campos = M.campos.map(([x, y, w, h, c, r]) => { const [X, Y] = a3(x, y); return { en: [X, Y - Math.round(h)], w: Math.round(w), h: Math.round(h), siembra: ['pasto', 'heno', 'arado', 'trigo', 'rastrojo'][c], a_lo_largo: r }; }).filter(f => f.en[0] < ZONA.x[1] && f.en[0] + f.w > ZONA.x[0] && f.en[1] < ZONA.y[1] && f.en[1] + f.h > ZONA.y[0]);
  const [ax, ay] = a3(M.av.x, M.av.y), avena = { en: [ax, ay - M.av.h], w: M.av.w, h: M.av.h, siembra: 'trigo', a_lo_largo: false, cercado: 'N' }; campos.push(avena);
  const lago = { en: a3(M.lago.x, M.lago.y), rx: M.lago.rx, ry: M.lago.ry }, rios = RIOS.map(r => ({ ...r, ancho: r.nombre === 'el río' ? 20 : 14 }));
  const libre = (q, m) => enZona(q) && !PATIO.some(([x0, x1, y0, y1]) => q[0] > x0 && q[0] < x1 && q[1] > y0 && q[1] < y1) && !TRAMOS.some(([u, v]) => aTramo(q, u, v) < 24 + m)
    && !casas.some(c => Math.abs(q[0] - c.en[0]) < c.a + 24 && Math.abs(q[1] - c.en[1]) < c.b + 34) && !campos.some(f => q[0] > f.en[0] - 8 && q[0] < f.en[0] + f.w + 8 && q[1] > f.en[1] - 8 && q[1] < f.en[1] + f.h + 8);
  const arboles = []; for (const [x, y, k, s] of M.trees) { const q = a3(x, y); if (k === 'apple' && q[0] > 2800) q[1] -= 130;   // (el huerto de los Barry, más al sur: que no tape la casa)
    if (libre(q, 6) && !arboles.some(o => Math.hypot(o[0] - q[0], o[1] - q[1]) < SEPARA)) arboles.push([...q, { blossom: 'f', apple: 'm', oak: 'r', pine: 'p' }[k], +s.toFixed(2)]); }
  const arbustos = M.bushes.map(([x, y]) => a3(x, y)).filter(q => libre(q, 4));
  fs.writeFileSync(path.join(__dirname, 'mapa_datos.js'), '// generado por node tools/cuerpo/mapa_exportar.js (no se edita). arboles: [x, y, tipo (f: en flor, m: manzano, r: roble, p: abeto), tamaño]; caminos: los cruces y con cuáles se une cada uno\nvar MAPA_DATOS = ' + JSON.stringify({ zona: ZONA, caminos: { nodos, vecinos: VECINOS }, agua: { lago, rios }, campos, casas, arbustos, arboles }) + ';\n');
  const n = {}; arboles.forEach(t => n[t[2]] = (n[t[2]] || 0) + 1); console.log(arboles.length + ' árboles', n, arbustos.length + ' arbustos', campos.length + ' campos', JSON.stringify(casas));
})();

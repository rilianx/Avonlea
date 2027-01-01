/* LOS ALREDEDORES DE TEJAS VERDES, EN 3D (jugar.html): el bosque, el Camino Blanco, los campos, el granero y la granja del Sr. Harrison, donde
   están en el juego original (mapa_datos.js, que sale de mapa_exportar.js).
   Mapa3D.crear(HUELLA) → {
     cosas            todo lo que se para en el suelo, como las del patio (id, cosa, en, giro, huella, dyn)
     cerca(COSAS, x, y, lejos)   deja en COSAS lo del patio y lo que está a menos de lejos (LEJOS, o más, si se ve más) de [x, y]: se carga por partes
     lejano(m, o, L, D, dpr)   un árbol o un arbusto visto de lejos: una copia ya pintada (true si la puso en L)
     pasto(…), matas(…)   el verde del suelo, con sus manchas; las matas y las florcitas
     suelo(g, P, prof, cx, cy, s, t)   los campos, el agua —el lago, el arroyo y el río; t, para que brille— y los caminos, pintados en el suelo (P: del mundo a la pantalla; prof: con el ojo en el mundo)
     helar(si)   en invierno el lago es de hielo: se puede pisar */
'use strict';
const Mapa3D = (() => {
const LEJOS = 760, PASO = 90;   // (hasta dónde se carga; cada cuánto que se avanza se vuelve a mirar)
let COLOR = { pasto: ['#98ba60', 'rgba(70,100,40,.25)'], heno: ['#aabf62', 'rgba(80,100,40,.3)'], arado: ['#9a7a54', 'rgba(70,45,25,.42)'], trigo: ['#e0c872', 'rgba(140,105,40,.36)'], rastrojo: ['#cdb973', 'rgba(120,95,50,.3)'] };
/* EL PASTO, con los colores del juego original: un verde con manchas de acuarela (MANCHAS, que se repiten cada LADO) y, encima, matas y florcitas
   —siempre las mismas en el mismo lugar—. Sin el ojo en el mundo, el suelo se ve siempre inclinado igual: se pinta una vez y se copia ladeado */
let VERDE = '#86b058'; const LADO = 840, azar = n => { let a = n >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const MANCHAS = (() => { const r = azar(4242); return Array.from({ length: 46 }, () => { const c = r(); return { x: r() * LADO, y: r() * LADO, r: 45 + r() * 120, n: c < .42 ? 0 : c < .74 ? 1 : 2, get c(){ return TONO.manchas[this.n]; } }; }); })();
/* EL SUELO DE CADA ESTACIÓN (Mapa3D.vestir; cuál toca, naturaleza.ts): el pasto y sus manchas, las matas —y cuántas asoman—, las florcitas, los campos y los caminos */
const DE_VERANO = COLOR, SUELOS = {
  verde: { pasto: '#86b058', manchas: ['158,198,98', '104,148,62', '188,202,104'], mata: 'rgba(62,100,40,.55)', asoman: 1, flor: ['#fdf8ee', '#f0c4d2', '#f4dc7c'], camino: ['#c39f68', '#ddbd86'], campos: {} },   // (agua: la orilla, el barro, el agua y lo hondo; sin ella, AGUA)
  dorado: { pasto: '#a5ab5c', manchas: ['196,180,92', '128,134,64', '208,196,112'], mata: 'rgba(112,98,40,.55)', asoman: 1, flor: ['#cdb6e0', '#f6f0e2', '#b79bd2'], camino: ['#b8945e', '#d6b57e'], campos: { trigo: ['#cdb973', 'rgba(120,95,50,.3)'], heno: ['#b7ae64', 'rgba(110,95,45,.3)'], pasto: ['#a9ad60', 'rgba(100,95,45,.25)'] } },
  seco: { pasto: '#a59d6c', manchas: ['180,168,116', '134,126,86', '192,182,132'], sombra: 'rgba(70,60,35,.12)', mata: 'rgba(105,88,50,.5)', asoman: .8, flor: null, camino: ['#a98a5c', '#c9ab7a'], campos: { trigo: ['#bfae78', 'rgba(110,90,55,.3)'], heno: ['#b0a56e', 'rgba(105,90,55,.28)'], pasto: ['#a8a06c', 'rgba(100,90,55,.25)'] } },
  nieve: { pasto: '#ecf1f5', manchas: ['255,255,255', '208,221,233', '228,236,243'], sombra: 'rgba(90,110,140,.13)', mata: 'rgba(138,118,84,.5)', asoman: .3, flor: null, camino: ['#c3bdb1', '#dcd7cc'], agua: ['#f7fafc', '#c9d6e0', '#d3e4ee', '#e0edf4'], hielo: true, campos: Object.fromEntries(['pasto', 'heno', 'arado', 'trigo', 'rastrojo'].map(k => [k, ['#e4ebf0', k === 'arado' ? 'rgba(120,105,90,.34)' : 'rgba(150,150,140,.24)']])) } };
const AGUA = ['#c9b184', '#a98c60', '#86b9cf', '#6aa3c0'];
let TONO = SUELOS.verde, VISTE = 0;
function vestir(suelo){ TONO = SUELOS[suelo] || SUELOS.verde; VERDE = TONO.pasto; COLOR = { ...DE_VERANO, ...TONO.campos }; TEJA = null; VISTE++; }
let TEJA = null;
function teja(){ if (TEJA) return TEJA; const cv = document.createElement('canvas'), k = .5; cv.width = cv.height = LADO * k; const c = cv.getContext('2d'); c.scale(k, k); c.fillStyle = VERDE; c.fillRect(0, 0, LADO, LADO);
  for (const m of MANCHAS) for (const dx of [-LADO, 0, LADO]) for (const dy of [-LADO, 0, LADO]) { const x = m.x + dx, y = m.y + dy; if (x + m.r < 0 || y + m.r < 0 || x - m.r > LADO || y - m.r > LADO) continue; const q = c.createRadialGradient(x, y, 0, x, y, m.r); q.addColorStop(0, `rgba(${m.c},.42)`); q.addColorStop(1, `rgba(${m.c},0)`); c.fillStyle = q; c.fillRect(x - m.r, y - m.r, m.r * 2, m.r * 2); }
  return TEJA = cv; }
// (s: la escala; W, H: la pantalla. Con prof —el ojo en el mundo—, más allá del suelo está el cielo)
function pasto(g, P, prof, cx, cy, s, W, H){
  if (!prof) { const o = P([0, 0, 0]), x = P([1, 0, 0]), y = P([0, 1, 0]); g.save(); g.fillStyle = VERDE; g.fillRect(0, 0, W, H); const a = x[0] - o[0], b = x[1] - o[1], c = y[0] - o[0], d = y[1] - o[1], D = a * d - b * c;
    if (Math.abs(D) > .02 * s * s) { g.beginPath(); g.rect(0, 0, W, H); g.clip(); g.transform(a, b, c, d, o[0], o[1]); const Q = [[0, 0], [W, 0], [0, H], [W, H]].map(([X, Y]) => { const u = X - o[0], v = Y - o[1]; return [(u * d - v * c) / D, (v * a - u * b) / D]; }), x0 = Math.min(...Q.map(q => q[0])), x1 = Math.max(...Q.map(q => q[0])), y0 = Math.min(...Q.map(q => q[1])), y1 = Math.max(...Q.map(q => q[1])), t = teja();
      for (let i = Math.floor(x0 / LADO); i <= Math.floor(x1 / LADO); i++) for (let j = Math.floor(y0 / LADO); j <= Math.floor(y1 / LADO); j++) g.drawImage(t, i * LADO - .5, j * LADO - .5, LADO + 1, LADO + 1); }
    g.restore(); }
  else { const v = E.VISTA, l = Math.hypot(v[0], v[1]) || 1, hor = l < .05 ? -1 : P([cx - v[0] / l * 2e5, cy - v[1] / l * 2e5, 0])[1]; g.fillStyle = VERDE; g.fillRect(0, 0, W, H);
    for (let i = Math.floor((cx - 700) / LADO); i <= Math.floor((cx + 700) / LADO); i++) for (let j = Math.floor((cy - 700) / LADO); j <= Math.floor((cy + 700) / LADO); j++) for (const m of MANCHAS) { const x = m.x + i * LADO, y = m.y + j * LADO; if (Math.hypot(x - cx, y - cy) > 700 || prof([x, y, 0]) < m.r + 12) continue;
      for (const [k, al] of [[.95, .1], [.6, .13]]) { const q = Array.from({ length: 14 }, (_, n) => { const w = n / 14 * Math.PI * 2; return P([x + Math.cos(w) * m.r * k, y + Math.sin(w) * m.r * k, 0]); }); if (q.every(p => p[0] < 0) || q.every(p => p[0] > W) || q.every(p => p[1] > H) || q.every(p => p[1] < 0)) break; g.beginPath(); q.forEach((p, n) => n ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fillStyle = `rgba(${m.c},${al})`; g.fill(); } }
    if (hor > 0) { const c = g.createLinearGradient(0, 0, 0, hor); c.addColorStop(0, '#bcd9e4'); c.addColorStop(1, '#edf1df'); g.fillStyle = c; g.fillRect(0, 0, W, hor); } } }
/* las matas y las florcitas, de pie: todas las de un color, de un solo trazo (va: si ahí hay pasto) */
function matas(g, P, prof, cx, cy, s, W, H, rx, va){ const C = 40, F = (TONO.flor || ['', '', '']).map(c => [c, []]); g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; const B = [], CUANTAS = prof || s > 2 ? 3 : s > 1.2 ? 2 : 1;   // (de lejos, menos: son puntitos)
  for (let i = Math.floor((cx - rx) / C); i <= Math.ceil((cx + rx) / C); i++) for (let j = Math.floor((cy - rx) / C); j <= Math.ceil((cy + rx) / C); j++) { if (!prof) { const q = P([(i + .5) * C, (j + .5) * C, 0]), m = 30 * s + 24; if (q[0] < -m || q[0] > W + m || q[1] < -m || q[1] > H + m) continue; } const r = azar((i * 73856093) ^ (j * 19349663)); for (let n = 0; n < CUANTAS; n++) { const x = (i + r()) * C, y = (j + r()) * C, t = r(), p = [x, y, 0]; let k = s / 3; if (prof) { const d = prof(p); if (d < 10) continue; k = Math.min(3, 60 / d); }
    const q = P(p); if (q[0] < -12 || q[0] > W + 12 || q[1] < -12 || q[1] > H + 24 || !va(x, y)) continue; if (t < .78) { if (t < .78 * TONO.asoman) B.push([q[0], q[1], k * (.75 + t * .5)]); } else if (TONO.flor) F[Math.floor((t - .78) / .0734) % 3][1].push([q[0], q[1], 2.1 * k]); } }
  g.beginPath(); for (const [x, y, k] of B) { g.moveTo(x - 3.2 * k, y - 4.4 * k); g.lineTo(x - 1.2 * k, y); g.lineTo(x - .2 * k, y - 6.6 * k); g.moveTo(x + 1 * k, y); g.lineTo(x + 3.2 * k, y - 5 * k); } g.strokeStyle = TONO.mata; g.lineWidth = Math.max(.8, 1.05 * s / 3); g.stroke();
  for (const [col, L] of F) { g.beginPath(); for (const [x, y, r] of L) { g.moveTo(x + r, y - r); g.arc(x, y - r, r, 0, Math.PI * 2); } g.fillStyle = col; g.fill(); } g.restore(); }
const GRANDES = 1.4;   // (los árboles, a la escala de la casa: unos cuatro metros y medio)
const NOMBRE = { f: ['en_flor', 'el árbol en flor', '🌸'], m: ['manzano', 'el manzano', '🌳'], r: ['roble', 'el roble', '🌳'], p: ['abeto', 'el abeto', '🌲'] };
function crear(HUELLA, D = MAPA_DATOS){
  const L = [], pon = m => { const o = { giro: 0, dyn: {}, delMapa: true, ...m, en: [m.en[0], m.en[1], 0] }; if (HUELLA[o.cosa]) o.huella = HUELLA[o.cosa](o); L.push(o); };
  D.arboles.forEach(([x, y, t, k], i) => pon({ id: 'arbol_' + i, cosa: 'arbol', tipo: NOMBRE[t][0], k: +(k * GRANDES).toFixed(2), en: [x, y], giro: i * 3 % 4 * 90, nombre: NOMBRE[t][1], emoji: NOMBRE[t][2] }));
  D.arbustos.forEach(([x, y], i) => pon({ id: 'arbusto_' + i, cosa: 'arbusto', en: [x, y], giro: i * 3 % 4 * 90, nombre: 'el arbusto', emoji: '🌿' }));
  for (const c of D.casas) pon({ ...c, cosa: 'edificio', emoji: c.id === 'granero' ? '🛖' : '🏠' });
  pon({ id: 'letrero_cb', cosa: 'letrero', texto: ['Camino Blanco', 'de las Delicias'], en: [306, 92], nombre: 'el letrero', emoji: '🪧' }); pon({ id: 'letrero_h', cosa: 'letrero', texto: ['Granja del', 'Sr. Harrison'], en: [-770, -480], nombre: 'el letrero', emoji: '🪧' });
  pon({ id: 'letrero_l', cosa: 'letrero', texto: ['La Hondonada', 'de Lynde'], en: [560, 1346], nombre: 'el letrero', emoji: '🪧' }); pon({ id: 'letrero_p', cosa: 'letrero', texto: ['Casa de', 'Peg Bowen'], en: [-1032, 1590], nombre: 'el letrero', emoji: '🪧' }); pon({ id: 'letrero_b', cosa: 'letrero', texto: ['Bosque', 'Encantado'], en: [1280, -90], nombre: 'el letrero', emoji: '🪧' });
  /* EL LAGO DE LAS AGUAS BRILLANTES —el estanque de los Barry— Y EL ARROYO: el agua se pinta en el suelo (suelo); aquí, lo que no se pisa —el lago, menos el
     muelle; los ríos, de a pedazos, menos donde se cruzan— y lo de la orilla */
  const LG = D.agua.lago, [lx, ly] = LG.en, MU = { u: -120, a: 11, v0: 142, v1: 232 }, orilla = (w, d = 0) => [lx + Math.cos(w) * (LG.rx + d), ly + Math.sin(w) * (LG.ry + d)];
  pon({ id: 'lago', cosa: 'lago', agua: 74, en: LG.en, a: LG.rx, b: LG.ry, muelle: MU, nombre: 'el Lago de las Aguas Brillantes', emoji: '🌊' }); const LAGO = L[L.length - 1];
  for (const R of D.agua.rios) R.pts.slice(1).forEach((q, i) => { const p = R.pts[i], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.ceil(l / 46), g = Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI; for (let k = 0; k < n; k++) { const u = (k + .5) / n, en = [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
    if (en[0] > D.zona.x[1] + 200 || en[1] > D.zona.y[1] + 200) continue; const parte = (a, b) => pon({ id: `rio_${R.ancho}_${i}_${k}${a < 0 && b < l / n / 2 ? 'a' : a > -l / n / 2 ? 'b' : ''}`, cosa: 'nada', agua: R.ancho * 1.2, rio: R.nombre, a: (b - a) / 2 + .5, b: R.ancho * .72, en: [en[0] + (q[0] - p[0]) / l * (a + b) / 2, en[1] + (q[1] - p[1]) / l * (a + b) / 2], giro: g, nombre: R.nombre, emoji: '💧' });
    const h = l / n / 2, c = R.cruces.find(c => Math.hypot(c.en[0] - en[0], c.en[1] - en[1]) < h + 24); if (!c) { parte(-h, h); continue; } const d = ((c.en[0] - en[0]) * (q[0] - p[0]) + (c.en[1] - en[1]) * (q[1] - p[1])) / l, hueco = c.piedras ? 9 : 19; if (d - hueco > -h) parte(-h, Math.min(h, d - hueco)); if (d + hueco < h) parte(Math.max(-h, d + hueco), h); } });
  const PU = D.agua.rios.flatMap(r => r.cruces.filter(c => !c.piedras).map(c => c.en)).find(q => q[1] < 400);
  for (const l of [-1, 1]) pon({ id: 'puente_' + (l < 0 ? 'sur' : 'norte'), cosa: 'cerca', a: 27, en: [PU[0], PU[1] + l * 20], giro: -4, nombre: 'la baranda del puente', emoji: '🌉' });
  pon({ id: 'letrero_lago', cosa: 'letrero', texto: ['Lago de las', 'Aguas Brillantes'], en: [1575, 1004], nombre: 'el letrero', emoji: '🪧' }); pon({ id: 'letrero_os', cosa: 'letrero', texto: ['La Cuesta', 'del Huerto'], en: [2950, 122], nombre: 'el letrero', emoji: '🪧' });
  pon({ id: 'banco_lago', cosa: 'banco', en: [1712, 992], giro: 180, nombre: 'el banco', emoji: '🪑' }); pon({ id: 'bote', cosa: 'bote', en: [lx + MU.u + 30, ly + 168], giro: 84, nombre: 'el bote del Sr. Barry', emoji: '🚣' });
  { const r = azar(77); for (let i = 0; i < 46; i++) { const w = (i + r() * .7) / 46 * Math.PI * 2, [x, y] = orilla(w, -3 + r() * 10); if (Math.abs(x - lx - MU.u) < 75 && y > ly) continue; if (Math.abs(x - lx) < 34 && y > ly) continue; pon({ id: 'juncos_l' + i, cosa: 'juncos', en: [x, y], giro: i * 40 }); }
    for (const [i, [x, y]] of [[1480, 1010], [1900, 1000], [1330, 560], [2190, 880], [1830, 480]].entries()) pon({ id: 'flores_l' + i, cosa: 'flores_del_campo', en: [x, y], giro: i * 50, nombre: 'las flores del campo', emoji: '🌼' });
    for (let i = 0; i < 5; i++) pon({ id: 'pato' + i, cosa: 'pato', cria: i > 1, en: orilla(0), k: 1, n: i, nombre: i > 1 ? 'un patito' : 'el pato', emoji: '🦆' }); }
  const PATOS = L.filter(m => m.cosa === 'pato');
  // (las cercas de un campo: tramos a lo largo de cada lado, con un hueco al medio del lado de la entrada)
  for (const f of D.campos) if (f.cercado) { const T = 28, [x, y] = f.en; for (const [l, ax, ay, bx, by, g] of [['S', x, y, x + f.w, y, 0], ['N', x, y + f.h, x + f.w, y + f.h, 0], ['O', x, y, x, y + f.h, 90], ['E', x + f.w, y, x + f.w, y + f.h, 90]]) {
    const n = Math.round(Math.hypot(bx - ax, by - ay) / (T * 2)); for (let i = 0; i < n; i++) { if (l === f.cercado && i === n >> 1) continue; const u = (i + .5) / n; pon({ id: `cerca_${l}${i}`, cosa: 'cerca', a: Math.hypot(bx - ax, by - ay) / n / 2, en: [ax + (bx - ax) * u, ay + (by - ay) * u], giro: g, nombre: 'la cerca', emoji: '🪵' }); } } }
  let ult = null, HASTA = LEJOS;
  function cerca(COSAS, x, y, lejos = LEJOS){ if (ult && Math.hypot(x - ult[0], y - ult[1]) < PASO && Math.abs(lejos - ult[2]) < PASO) return false; ult = [x, y, lejos]; HASTA = lejos;
    COSAS_ = COSAS; const fijas = COSAS.filter(m => !m.delMapa); COSAS.length = 0; COSAS.push(...fijas); for (const m of L) if (Math.hypot(m.en[0] - x, m.en[1] - y) < lejos + (m.a || 0)) COSAS.push(m); return true; }
  // ---- el suelo. Los caminos, en pedazos cortos: [izquierda, derecha]
  const ANCHO = 17, { nodos: ND, vecinos: VEC } = D.caminos, UNE = {}; for (const a in VEC) for (const b of VEC[a]) { (UNE[a] ||= []).push(b); (UNE[b] ||= []).push(a); }   // (la lista de adyacencia, para los dos lados)
  const CRUCES = Object.keys(UNE).filter(n => UNE[n].length !== 2), LARGOS = [];   // (de cruce a cruce, siguiendo las vueltas)
  for (const n of CRUCES) for (const v of UNE[n]) { const L = [n]; let a = n, b = v; while (UNE[b].length === 2) { L.push(b); [a, b] = [b, UNE[b].find(q => q !== a)]; } L.push(b); if (n < b) LARGOS.push({ pts: L.map(q => ND[q]) }); }
  const cinta = (c, ANCHO, suave = 6) => { const p = []; c.pts.forEach((q, i) => { if (!i) return p.push(q); const a = c.pts[i - 1], n = Math.ceil(Math.hypot(q[0] - a[0], q[1] - a[1]) / 26); for (let k = 1; k <= n; k++) p.push([a[0] + (q[0] - a[0]) * k / n, a[1] + (q[1] - a[1]) * k / n]); });
    for (let v = 0; v < suave; v++) for (let i = 1; i < p.length - 1; i++) p[i] = [(p[i - 1][0] + p[i][0] * 2 + p[i + 1][0]) / 4, (p[i - 1][1] + p[i][1] * 2 + p[i + 1][1]) / 4];   // (las curvas, suaves)
    return p.map((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = ANCHO + 1.6 * Math.sin(i * 1.7) + Math.sin(i * .6), u = [-(b[1] - a[1]) / l * w, (b[0] - a[0]) / l * w]; return [[q[0] + u[0], q[1] + u[1], 0], [q[0] - u[0], q[1] - u[1], 0]]; }); }, CINTAS = LARGOS.map(c => cinta(c, ANCHO));
  const RIOS = D.agua.rios.map(r => ({ ...r, cinta: cinta({ pts: r.nombre === 'el río' ? [...r.pts.slice(0, -1), [lx + 8, ly + LG.ry - 20]] : r.pts }, r.ancho) })), ORILLA = Array.from({ length: 84 }, (_, i) => { const w = i / 84 * Math.PI * 2; return [Math.cos(w), Math.sin(w), 1 + .012 * Math.sin(w * 7 + 1) + .01 * Math.sin(w * 11)]; });
  /* (el agua: la orilla, el barro, el agua y lo hondo, del lago y de los ríos a la vez, para que se junten sin costura; y encima, los brillos —de hielo, las rayas de los patines—) */
  function agua(g, P, prof, cx, cy, s, t, R, trazar, corta, trozos){ const A = TONO.agua || AGUA, conLago = Math.abs(cx - lx) < LG.rx + R && Math.abs(cy - ly) < LG.ry + R, rios = RIOS.filter(r => r.cinta.some(([p]) => Math.hypot(p[0] - cx, p[1] - cy) < R)); if (!conLago && !rios.length) return;
    const bor = d => corta(ORILLA.map(([a, b, k]) => [lx + a * (LG.rx * k + d), ly + b * (LG.ry * k + d), 0]), prof), capa = (d, col) => { g.fillStyle = col; for (const r of rios) for (const q of trozos(r.cinta)) { const f = 1 + d / r.ancho, ab = q.map(([a, b]) => { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], e = p => [m[0] + (p[0] - m[0]) * f, m[1] + (p[1] - m[1]) * f, 0]; return [e(a), e(b)]; }); trazar([...ab.map(p => p[0]), ...ab.map(p => p[1]).reverse()], true); g.fill(); } if (conLago) { const q = bor(d); if (q.length > 2) { trazar(q, true); g.fill(); } } };
    capa(7, A[0]); capa(3.5, A[1]); capa(0, A[2]); if (conLago) for (const d of [-26, -70]) { const q = bor(d); if (q.length > 2) { trazar(q, true); g.globalAlpha = .55; g.fillStyle = A[3]; g.fill(); g.globalAlpha = 1; } }
    for (const r of RIOS) for (const c of r.cruces) if (c.piedras && Math.hypot(c.en[0] - cx, c.en[1] - cy) < R) for (let k = -2; k <= 2; k++) { const p = [c.en[0] + k * 10, c.en[1] + (k % 2) * 3, 0]; if (prof && prof(p) < CERCA + 6) continue; trazar(Array.from({ length: 10 }, (_, i) => [p[0] + Math.cos(i * .628) * 5.4, p[1] + Math.sin(i * .628) * 4.2, 0]), true); g.fillStyle = '#b9b3a6'; g.fill(); g.strokeStyle = 'rgba(80,70,60,.5)'; g.lineWidth = Math.max(.6, .3 * s); g.stroke(); }
    if (!conLago) return; const r = azar(31), ve = p => !prof || prof(p) > CERCA;
    if (TONO.hielo) { g.strokeStyle = 'rgba(120,150,175,.35)'; g.lineWidth = Math.max(.6, .35 * s); g.beginPath(); for (let i = 0; i < 60; i++) { const w = r() * 6.283, k = Math.sqrt(r()) * .85, x = lx + Math.cos(w) * k * LG.rx, y = ly + Math.sin(w) * k * LG.ry, a = r() * 6.283, l = 18 + r() * 40, c = (r() - .5) * 20, p = [x, y, 0], q = [x + Math.cos(a) * l, y + Math.sin(a) * l, 0], m = [(p[0] + q[0]) / 2 - Math.sin(a) * c, (p[1] + q[1]) / 2 + Math.cos(a) * c, 0]; if (!ve(p) || !ve(q) || !ve(m)) continue; const [u, v, z] = [P(p), P(m), P(q)]; g.moveTo(u[0], u[1]); g.quadraticCurveTo(v[0], v[1], z[0], z[1]); } g.stroke(); return; }
    // (los brillos: rayitas blancas que aparecen y se apagan, más al medio; son lo que le da el nombre)
    g.lineWidth = Math.max(.8, .5 * s); for (let i = 0; i < 90; i++) { const w = r() * 6.283, k = Math.sqrt(r()) * .9, f = r(), l = 7 + r() * 13, u = (t * (.16 + f * .12) + f * 7) % 1, x = lx + Math.cos(w) * k * LG.rx + u * 9, y = ly + Math.sin(w) * k * LG.ry, p = [x, y, 0], q = [x + l, y, 0], br = Math.sin(Math.PI * u); if (Math.hypot(x - cx, y - cy) > R || !ve(p) || !ve(q)) continue; const a = P(p), b = P(q); g.strokeStyle = `rgba(${i % 3 ? '255,255,255' : '255,236,180'},${(.75 * br).toFixed(2)})`; g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - .9 * s, b[0], b[1]); g.stroke(); }
    // (los nenúfares, cerca de la orilla)
    for (let i = 0; i < 40; i++) { const w = (i % 8) * .8 + .5 + r() * .34, k = .76 + r() * .16, x = lx + Math.cos(w) * k * LG.rx, y = ly + Math.sin(w) * k * LG.ry, q = 4.5 + r() * 3.5; if (Math.abs(x - lx - MU.u) < 60 && y > ly) continue; if (Math.hypot(x - cx, y - cy) > R || !ve([x, y - q, 0]) || !ve([x, y + q, 0])) continue; const a0 = r() * 6.283, L = [[x, y, 0]]; for (let n = 0; n < 15; n++) { const a = a0 + .3 + n / 14 * 5.7; L.push([x + Math.cos(a) * q, y + Math.sin(a) * q, 0]); } trazar(L, true); g.fillStyle = i % 3 ? '#7fae5a' : '#93bf66'; g.fill(); g.strokeStyle = 'rgba(50,80,40,.45)'; g.lineWidth = Math.max(.5, .25 * s); g.stroke();
      if (i % 4 === 0) { const c = P([x, y, 1.5]), z = 1.1 * (prof ? Math.min(3, 60 / prof([x, y, 0])) : s); for (let n = 0; n < 6; n++) { const a = n * 1.047; g.beginPath(); g.ellipse(c[0] + Math.cos(a) * z, c[1] + Math.sin(a) * z * .7, z, z * .7, a, 0, 7); g.fillStyle = '#fdf3f6'; g.fill(); } g.beginPath(); g.arc(c[0], c[1], z * .6, 0, 7); g.fillStyle = '#f4cf45'; g.fill(); } } }
  /* (los tablones: los del puente del arroyo, encima del camino, y los del muelle, encima del agua) */
  function tablones(g, P, prof, cx, cy, s, R, trazar){ const tabla = (q, i) => { if (q.some(p => prof && prof(p) < CERCA)) return; trazar(q, true); g.fillStyle = TONO.hielo ? ['#d9d2c6', '#cfc7ba'][i % 2] : ['#b08a58', '#a8814f'][i % 2]; g.fill(); g.strokeStyle = 'rgba(70,42,26,.55)'; g.lineWidth = Math.max(.6, .25 * s); g.stroke(); };
    if (Math.hypot(PU[0] - cx, PU[1] - cy) < R) for (let i = 0; i < 8; i++) { const x = PU[0] - 28 + i * 7; tabla([[x, PU[1] - 20, 0], [x + 7, PU[1] - 20, 0], [x + 7, PU[1] + 20, 0], [x, PU[1] + 20, 0]], i); }
    if (Math.hypot(lx + MU.u - cx, ly + MU.v1 - cy) < R) { const x = lx + MU.u, q = [[x - MU.a + 3, ly + MU.v0 - 3, 0], [x + MU.a + 4, ly + MU.v0 - 3, 0], [x + MU.a + 4, ly + 210, 0], [x - MU.a + 3, ly + 210, 0]]; if (!prof || q.every(p => prof(p) > CERCA)) { trazar(q, true); g.fillStyle = 'rgba(30,60,80,.25)'; g.fill(); } for (let i = 0, y = ly + MU.v0; y < ly + MU.v1 + 6; i++, y += 7) tabla([[x - MU.a, y, 0], [x + MU.a, y, 0], [x + MU.a, y + 7, 0], [x - MU.a, y + 7, 0]], i); } }
  const CERCA = 10, corta = (pts, prof) => { if (!prof) return pts; const out = []; pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length], da = prof(a) - CERCA, db = prof(b) - CERCA; if (da >= 0) out.push(a); if (da * db < 0) { const t = da / (da - db); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 0]); } }); return out; };   // (lo que queda detrás del ojo, se corta)
  function suelo(g, P, prof, cx, cy, s, t = 0){
    const trazar = (pts, cierra) => { g.beginPath(); pts.forEach((p, i) => { const q = P(p); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); if (cierra) g.closePath(); }, R = Math.max(HASTA, LEJOS) + 60; g.save(); g.lineJoin = g.lineCap = 'round';
    for (const f of D.campos) { const [x, y] = f.en; if (x > cx + R || x + f.w < cx - R || y > cy + R || y + f.h < cy - R) continue; const [col, lin] = COLOR[f.siembra], q = corta([[x, y, 0], [x + f.w, y, 0], [x + f.w, y + f.h, 0], [x, y + f.h, 0]], prof); if (q.length < 3) continue;
      trazar(q, true); g.fillStyle = col; g.fill(); g.strokeStyle = lin; g.lineWidth = Math.max(.6, .7 * s / 3);
      const n = Math.floor((f.a_lo_largo ? f.h : f.w) / 13); for (let i = 1; i < n; i++) { const u = i / n, l = corta(f.a_lo_largo ? [[x, y + f.h * u, 0], [x + f.w, y + f.h * u, 0]] : [[x + f.w * u, y, 0], [x + f.w * u, y + f.h, 0]], prof); if (l.length > 1) { trazar(l); g.stroke(); } } }
    // (los caminos: primero todos los bordes, después toda la tierra: donde se juntan no queda costura)
    const trozos = C => { const L = []; let r = []; const fin = () => { if (r.length > 1) L.push(r); r = []; }; for (const p of C) { const m = p[0]; if (Math.hypot(m[0] - cx, m[1] - cy) > R || (prof && (prof(p[0]) < CERCA || prof(p[1]) < CERCA))) fin(); else r.push(p); } fin(); return L; }, pedazos = CINTAS.flatMap(trozos); agua(g, P, prof, cx, cy, s, t, R, trazar, corta, trozos);
    for (const n of CRUCES) { const [x, y] = ND[n]; if (Math.hypot(x - cx, y - cy) < R && (!prof || prof([x, y, 0]) > CERCA + ANCHO)) { const q = Array.from({ length: 21 }, (_, i) => { const w = i / 20 * Math.PI * 2; return [x + Math.cos(w) * ANCHO, y + Math.sin(w) * ANCHO, 0]; }); pedazos.push(q.slice(0, 11).map((p, i) => [p, q[20 - i]])); } }   // (los cruces y las puntas, redondos)
    for (const [borde, col] of [[true, TONO.camino[0]], [false, TONO.camino[1]]]) for (const r of pedazos) { trazar([...r.map(p => p[0]), ...r.map(p => p[1]).reverse()], true); if (borde) { g.strokeStyle = col; g.lineWidth = Math.max(1.2, 1.5 * s / 3); g.stroke(); } else { g.fillStyle = col; g.fill(); } }
    tablones(g, P, prof, cx, cy, s, R, trazar);
    // (la sombra de los árboles y los arbustos)
    g.beginPath(); for (const m of COSAS_) { if (m.cosa !== 'arbol' && m.cosa !== 'arbusto') continue; const [x, y] = m.en, r = (m.cosa === 'arbusto' ? 15 : m.tipo === 'abeto' ? 25 : 30) * (m.k || 1); if (prof && (prof(m.en) < r + CERCA || Math.hypot(x - cx, y - cy) > 700)) continue;
      const q = Array.from({ length: 28 }, (_, i) => { const w = i / 28 * Math.PI * 2; return P([x + 7 + Math.cos(w) * r, y + 3 + Math.sin(w) * r * .8, 0]); }); q.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); }
    g.fillStyle = TONO.sombra || 'rgba(42,72,38,.26)'; g.fill(); g.restore(); }
  /* DE LEJOS, el árbol es una copia: con la cámara quieta todos los de un tipo y un giro se ven iguales, así que se pinta uno solo —a su tamaño de
     ahora, o apenas más— y se pega donde está cada uno. Al girar la cámara o cambiar el tamaño se vuelven a pintar */
  let COPIAS = new Map(), DE = ''; const DE_LEJOS = 2.2, SALTO = 1.15, CAJA = { x: 48 * GRANDES, arriba: 116 * GRANDES, abajo: 46 * GRANDES };
  function lejano(m, o, L, D, dpr){ if (!m.delMapa || o.s > DE_LEJOS || (m.cosa !== 'arbol' && m.cosa !== 'arbusto')) return false;
    const e = SALTO ** Math.ceil(Math.log(o.s) / Math.log(SALTO)), de = [e.toFixed(3), E.camara.alto, E.camara.giro, dpr, VISTE].join(); if (de !== DE) { DE = de; COPIAS.clear(); }
    const tipo = m.tipo || m.cosa, giro = tipo === 'abeto' ? 0 : m.giro, clave = tipo + giro; let cv = COPIAS.get(clave);
    if (!cv) { cv = document.createElement('canvas'); cv.width = Math.ceil(CAJA.x * 2 * e * dpr); cv.height = Math.ceil((CAJA.arriba + CAJA.abajo) * e * dpr); const c = cv.getContext('2d'), l = []; c.scale(dpr, dpr);
      D.mueble(c, { cosa: m.cosa, tipo: m.tipo, k: GRANDES, giro, en: [0, 0, 0] }, { x: CAJA.x * e, y: CAJA.arriba * e, s: e, t: 0 }, l); l.sort((a, b) => a.d - b.d).forEach(x => x.f()); COPIAS.set(clave, cv); }
    const q = E.pantalla(m.en), x = o.x + q[0] * o.s, y = o.y + q[1] * o.s, k = o.s * (m.cosa === 'arbol' ? m.k / GRANDES : 1);
    L.push({ d: E.hondura(m.en), f: c => { const u = m.cosa === 'arbol' ? D.vaiven(o.t || 0, m.en[0]) / 62 : 0; c.save(); c.transform(1, 0, -u, 1, u * y, 0); c.drawImage(cv, x - CAJA.x * k, y - CAJA.arriba * k, CAJA.x * 2 * k, (CAJA.arriba + CAJA.abajo) * k); c.restore(); } });   // (u: se mece entero, desde el pie)
    return true; }
  // (los patos: la familia, a la ronda por el lago; en invierno no están)
  function patos(t, lejos){ for (const m of PATOS) { m.dyn.oculto = !!TONO.hielo; if (TONO.hielo || lejos) continue; const u = t * .035 - m.n * .055 - (m.n > 1 ? .03 : 0), w = u + .35 * Math.sin(u * 3), k = .62 + .1 * Math.sin(u * 2.3), x = lx + Math.cos(w) * k * LG.rx, y = ly + Math.sin(w) * k * LG.ry; if (m.ant) m.giro = Math.atan2(y - m.ant[1], x - m.ant[0]) * 180 / Math.PI; m.ant = [x, y]; m.en[0] = x; m.en[1] = y; } }
  let helado = false; const H_LAGO = LAGO.huella, CAUCES = L.filter(m => m.rio), helar = si => { helado = si; LAGO.huella = si ? null : H_LAGO; }, enAgua = (x, y, m = 0) => ((x - lx) / (LG.rx + m)) ** 2 + ((y - ly) / (LG.ry + m)) ** 2 < 1;
  // (¿hay pasto?: ni en un camino ni en un campo sembrado, ni en el agua)
  const EJES = [...CINTAS, ...RIOS.map(r => r.cinta)].flatMap(C => C.map(([a, b]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2])), REJA = new Set(); for (const [x, y] of EJES) for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { const u = Math.floor(x / 10) + i, v = Math.floor(y / 10) + j; if (Math.hypot((u + .5) * 10 - x, (v + .5) * 10 - y) < 24) REJA.add(u * 4096 + v); }
  const hayPasto = (x, y) => !enAgua(x, y, 8) && !REJA.has(Math.floor(x / 10) * 4096 + Math.floor(y / 10)) && !D.campos.some(f => f.siembra !== 'pasto' && x > f.en[0] && x < f.en[0] + f.w && y > f.en[1] && y < f.en[1] + f.h);
  let COSAS_ = [];
  /* (la hondura del agua ahí —0: se pisa firme—: en el lago, de a poco desde la orilla; en un río, lo más hondo al medio. De hielo, nada) */
  function hondura(x, y){ if (helado) return 0; const u = x - lx, v = y - ly, e = Math.hypot(u / LG.rx, v / LG.ry); if (e < 1) return Math.abs(u - MU.u) < MU.a && v > MU.v0 ? 0 : Math.min(LAGO.agua, (1 - e) * LG.ry * .62);
    for (const m of CAUCES) { const dx = x - m.en[0], dy = y - m.en[1]; if (dx * dx + dy * dy > 2500) continue; const g = m.giro * Math.PI / 180, a = dx * Math.cos(g) + dy * Math.sin(g), b = dy * Math.cos(g) - dx * Math.sin(g); if (Math.abs(a) <= m.a && Math.abs(b) < m.b) return m.agua * Math.min(1, 1.6 * (1 - Math.abs(b) / m.b)); }
    return 0; }
  const mez = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
  const colorAgua = (x, y) => { const A = TONO.agua || AGUA; return enAgua(x, y, -70) ? mez(A[2], A[3], .8) : enAgua(x, y, -26) ? mez(A[2], A[3], .55) : A[2]; };
  return { hondura, colorAgua, cosas: L, cerca, lejano, suelo, patos, helar, lago: LAGO, enAgua, pasto, matas, hayPasto, zona: D.zona, LEJOS };
}
/* (EL PATIO de Tejas Verdes: lo que tienen a la vez el juego y las escenas —escena.html—) */
const patio = () => [
  // (y donde se trabaja: el corral, la leña, la tina de la ropa, la huerta)
  // (el corral, entre el granero y la casa: la cerca de adelante —de ahí cuelgan los baldes— y las otras; la entrada, en la esquina que da a la casa)
  { id: 'cerca', cosa: 'cerca', en: [-240, 285, 0], giro: 0, a: 45, nombre: 'la cerca', emoji: '🪵' },
  ...[[-299, 285, 0, 14], [-313, 312.5, 90, 27.5], [-313, 367.5, 90, 27.5], [-150, 312.5, 90, 27.5], [-150, 367.5, 90, 27.5], [-272.2, 395, 0, 40.8], [-190.8, 395, 0, 40.8]].map(([x, y, giro, a], i) => ({ id: 'corral' + i, cosa: 'cerca', en: [x, y, 0], giro, a, nombre: 'la cerca', emoji: '🪵' })),
  { id: 'tocon', cosa: 'tocon', en: [-375, 300, 0], giro: 0, nombre: 'la leña', emoji: '🪓' },
  { id: 'tina', cosa: 'tina', en: [-72, 158, 0], giro: 0, nombre: 'la tina de la ropa', emoji: '🫧' },
  { id: 'huerta', cosa: 'cantero', en: [-185, -48, 0], giro: 0, nombre: 'la huerta', emoji: '🥬' }, { id: 'huerta2', cosa: 'cantero', en: [-185, -90, 0], giro: 0, nombre: 'la huerta', emoji: '🥬' },
  // (los manzanos: a su sombra, apoyada en el tronco, se lee)
  // (el pozón, con su arroyo —arroyo: por dónde le llega el agua, desde la vertiente; no se pisa— y las flores del campo)
  { id: 'agua', cosa: 'agua', en: [-55, -226, 0], giro: 0, rx: 50, ry: 19, arroyo: [[228, 6], [196, 1], [160, 7], [124, -1], [90, 5], [58, -2], [36, 0]], fuente: [232, 7], nombre: 'el arroyo', emoji: '💧' },
  { id: 'arroyo', cosa: 'nada', en: [92, -223, 0], giro: 0, nombre: 'el arroyo', emoji: '💧' },
  ...[[-102, -203], [2, -243], [-20, -247], [196, -230]].map(([x, y], i) => ({ id: 'juncos' + i, cosa: 'juncos', en: [x, y, 0], giro: i * 40 })),
  ...[[-20, -112], [-122, -168], [150, -165], [218, -64], [12, -186]].map(([x, y], i) => ({ id: 'flores' + i, cosa: 'flores_del_campo', en: [x, y, 0], giro: i * 50, nombre: 'las flores del campo', emoji: '🌼' })),
  { id: 'arbol', cosa: 'arbol', k: 1.4, en: [62, -150, 0], giro: 0, nombre: 'el manzano', emoji: '🌳' }, { id: 'arbol2', cosa: 'arbol', k: 1.4, en: [246, 28, 0], giro: 70, nombre: 'el manzano', emoji: '🌳' },
];
return { crear, vestir, patio };
})();

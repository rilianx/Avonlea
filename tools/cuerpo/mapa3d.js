/* LOS ALREDEDORES DE TEJAS VERDES, EN 3D (jugar.html): el bosque, el Camino Blanco, los campos, el granero y la granja del Sr. Harrison, donde
   están en el juego original (mapa_datos.js, que sale de mapa_exportar.js).
   Mapa3D.crear(HUELLA) → {
     cosas            todo lo que se para en el suelo, como las del patio (id, cosa, en, giro, huella, dyn)
     cerca(COSAS, x, y, lejos)   deja en COSAS lo del patio y lo que está a menos de lejos (LEJOS, o más, si se ve más) de [x, y]: se carga por partes
     lejano(m, o, L, D, dpr)   un árbol o un arbusto visto de lejos: una copia ya pintada (true si la puso en L)
     pasto(…), matas(…)   el verde del suelo, con sus manchas; las matas y las florcitas
     suelo(g, P, prof, cx, cy, s)   los campos y los caminos, pintados en el suelo (P: del mundo a la pantalla; prof: con el ojo en el mundo) */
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
  verde: { pasto: '#86b058', manchas: ['158,198,98', '104,148,62', '188,202,104'], mata: 'rgba(62,100,40,.55)', asoman: 1, flor: ['#fdf8ee', '#f0c4d2', '#f4dc7c'], camino: ['#c39f68', '#ddbd86'], campos: {} },
  dorado: { pasto: '#a5ab5c', manchas: ['196,180,92', '128,134,64', '208,196,112'], mata: 'rgba(112,98,40,.55)', asoman: 1, flor: ['#cdb6e0', '#f6f0e2', '#b79bd2'], camino: ['#b8945e', '#d6b57e'], campos: { trigo: ['#cdb973', 'rgba(120,95,50,.3)'], heno: ['#b7ae64', 'rgba(110,95,45,.3)'], pasto: ['#a9ad60', 'rgba(100,95,45,.25)'] } },
  seco: { pasto: '#a59d6c', manchas: ['180,168,116', '134,126,86', '192,182,132'], sombra: 'rgba(70,60,35,.12)', mata: 'rgba(105,88,50,.5)', asoman: .8, flor: null, camino: ['#a98a5c', '#c9ab7a'], campos: { trigo: ['#bfae78', 'rgba(110,90,55,.3)'], heno: ['#b0a56e', 'rgba(105,90,55,.28)'], pasto: ['#a8a06c', 'rgba(100,90,55,.25)'] } },
  nieve: { pasto: '#ecf1f5', manchas: ['255,255,255', '208,221,233', '228,236,243'], sombra: 'rgba(90,110,140,.13)', mata: 'rgba(138,118,84,.5)', asoman: .3, flor: null, camino: ['#c3bdb1', '#dcd7cc'], campos: Object.fromEntries(['pasto', 'heno', 'arado', 'trigo', 'rastrojo'].map(k => [k, ['#e4ebf0', k === 'arado' ? 'rgba(120,105,90,.34)' : 'rgba(150,150,140,.24)']])) } };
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
  const CINTAS = LARGOS.map(c => { const p = []; c.pts.forEach((q, i) => { if (!i) return p.push(q); const a = c.pts[i - 1], n = Math.ceil(Math.hypot(q[0] - a[0], q[1] - a[1]) / 26); for (let k = 1; k <= n; k++) p.push([a[0] + (q[0] - a[0]) * k / n, a[1] + (q[1] - a[1]) * k / n]); });
    for (let v = 0; v < 6; v++) for (let i = 1; i < p.length - 1; i++) p[i] = [(p[i - 1][0] + p[i][0] * 2 + p[i + 1][0]) / 4, (p[i - 1][1] + p[i][1] * 2 + p[i + 1][1]) / 4];   // (las curvas, suaves)
    return p.map((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = ANCHO + 1.6 * Math.sin(i * 1.7) + Math.sin(i * .6), u = [-(b[1] - a[1]) / l * w, (b[0] - a[0]) / l * w]; return [[q[0] + u[0], q[1] + u[1], 0], [q[0] - u[0], q[1] - u[1], 0]]; }); });
  const CERCA = 10, corta = (pts, prof) => { if (!prof) return pts; const out = []; pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length], da = prof(a) - CERCA, db = prof(b) - CERCA; if (da >= 0) out.push(a); if (da * db < 0) { const t = da / (da - db); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 0]); } }); return out; };   // (lo que queda detrás del ojo, se corta)
  function suelo(g, P, prof, cx, cy, s){
    const trazar = (pts, cierra) => { g.beginPath(); pts.forEach((p, i) => { const q = P(p); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); if (cierra) g.closePath(); }, R = Math.max(HASTA, LEJOS) + 60; g.save(); g.lineJoin = g.lineCap = 'round';
    for (const f of D.campos) { const [x, y] = f.en; if (x > cx + R || x + f.w < cx - R || y > cy + R || y + f.h < cy - R) continue; const [col, lin] = COLOR[f.siembra], q = corta([[x, y, 0], [x + f.w, y, 0], [x + f.w, y + f.h, 0], [x, y + f.h, 0]], prof); if (q.length < 3) continue;
      trazar(q, true); g.fillStyle = col; g.fill(); g.strokeStyle = lin; g.lineWidth = Math.max(.6, .7 * s / 3);
      const n = Math.floor((f.a_lo_largo ? f.h : f.w) / 13); for (let i = 1; i < n; i++) { const u = i / n, l = corta(f.a_lo_largo ? [[x, y + f.h * u, 0], [x + f.w, y + f.h * u, 0]] : [[x + f.w * u, y, 0], [x + f.w * u, y + f.h, 0]], prof); if (l.length > 1) { trazar(l); g.stroke(); } } }
    // (los caminos: primero todos los bordes, después toda la tierra: donde se juntan no queda costura)
    const pedazos = []; for (const C of CINTAS) { let r = []; const fin = () => { if (r.length > 1) pedazos.push(r); r = []; }; for (const p of C) { const m = p[0]; if (Math.hypot(m[0] - cx, m[1] - cy) > R || (prof && (prof(p[0]) < CERCA || prof(p[1]) < CERCA))) fin(); else r.push(p); } fin(); }
    for (const n of CRUCES) { const [x, y] = ND[n]; if (Math.hypot(x - cx, y - cy) < R && (!prof || prof([x, y, 0]) > CERCA + ANCHO)) { const q = Array.from({ length: 21 }, (_, i) => { const w = i / 20 * Math.PI * 2; return [x + Math.cos(w) * ANCHO, y + Math.sin(w) * ANCHO, 0]; }); pedazos.push(q.slice(0, 11).map((p, i) => [p, q[20 - i]])); } }   // (los cruces y las puntas, redondos)
    for (const [borde, col] of [[true, TONO.camino[0]], [false, TONO.camino[1]]]) for (const r of pedazos) { trazar([...r.map(p => p[0]), ...r.map(p => p[1]).reverse()], true); if (borde) { g.strokeStyle = col; g.lineWidth = Math.max(1.2, 1.5 * s / 3); g.stroke(); } else { g.fillStyle = col; g.fill(); } }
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
    L.push({ d: E.hondura(m.en), f: c => c.drawImage(cv, x - CAJA.x * k, y - CAJA.arriba * k, CAJA.x * 2 * k, (CAJA.arriba + CAJA.abajo) * k) }); return true; }
  // (¿hay pasto?: ni en un camino ni en un campo sembrado)
  const EJES = CINTAS.flatMap(C => C.map(([a, b]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2])), REJA = new Set(); for (const [x, y] of EJES) for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { const u = Math.floor(x / 10) + i, v = Math.floor(y / 10) + j; if (Math.hypot((u + .5) * 10 - x, (v + .5) * 10 - y) < 24) REJA.add(u * 4096 + v); }
  const hayPasto = (x, y) => !REJA.has(Math.floor(x / 10) * 4096 + Math.floor(y / 10)) && !D.campos.some(f => f.siembra !== 'pasto' && x > f.en[0] && x < f.en[0] + f.w && y > f.en[1] && y < f.en[1] + f.h);
  let COSAS_ = [];
  return { cosas: L, cerca, lejano, suelo, pasto, matas, hayPasto, zona: D.zona, LEJOS };
}
return { crear, vestir };
})();

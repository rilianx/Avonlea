// EL GRABADOR: vive unas horas del mundo —una situación armada, o unas horas de las vidas— y anota, cada pocos segundos de
// juego, lo que se ve de cada uno: dónde está, adónde va, qué hace, su cuadro (el se_ve de su verbo), y lo que se dicen.
// Lo usan escena.js (lo guarda para animarlo) y el revisor (tools/lenguaje/revisar.js: lo mira él mismo, para las acciones
// compuestas). Anota también las cosas: las que había al empezar (cosas) y cada una que cambia de sitio (cambios).
//   hasta(M, minuto): cuándo parar antes; sit.luego: { a: '40s', hace } lo que se pide después
//   grabar(D, G, { sit, dia, hora, horas, paso, quienes, semilla, titulo, cosas, sinVidas })
const { Motor } = require('../lenguaje/motor.js'), { MundoMinimo } = require('./mundo_minimo.js'), { Mundo } = require('./mundo.js');
const aMin = x => parseFloat(x) * { s: 1 / 60, m: 1, h: 60, d: 1440 }[x.slice(-1)];
function grabar(D, G, { sit: SIT = null, dia: DIA, hora: HORA, horas: HORAS, paso: PASO = .1, quienes: QUIENES, semilla = 1, titulo = null, cosas = null, sinVidas = false, hasta = null }){
const t0 = (DIA - 1) * 1440 + HORA * 60;
const W = Mundo(G); MundoMinimo.mundo = W; MundoMinimo.viajes = {}; MundoMinimo.cosas_t = {}; W.E.t = t0;
let esc = { dia: DIA, hora: HORA };
if (SIT) { const estado = {}, lugares = Object.fromEntries(Object.keys(D.personas).map(q => [q, null]));
  for (const [c, hace] of Object.entries(SIT.hechos || {})) { const t = t0 - aMin(hace), [a, ...r] = c.split('.'); estado[c] = Math.floor(t / 1440) + 1; estado[[a + '_t', ...r].join('.')] = t; }
  Object.assign(estado, SIT.estado || {});   // (los estados que ya están así: «estado.ana_en_tv»: «decidida»)
  esc = { ...esc, lugares: { ...lugares, ...SIT.lugares }, estado }; }
const vidas = sinVidas ? {} : Object.fromEntries((SIT ? SIT.quienes : Object.keys(D.vidas.tejas_verdes)).filter(q => D.vidas.tejas_verdes[q]).map(q => [q, D.vidas.tejas_verdes[q]]));   // (quien no tiene vida aquí —la Sra. Lynde— hace solo lo que le encarga la historia)
const M = Motor({ ...D, vidas: { ...D.vidas, tejas_verdes: vidas } }, { vidas: 'tejas_verdes', historias: SIT?.historias || [], auto: true, semilla, ...esc }, MundoMinimo);
if (cosas || SIT?.hace) M.alTiempo(t0);
for (const [l, x] of Object.entries(cosas || {})) for (const [k, n] of Object.entries(x)) { W.cosasDe(l)[k] = n; M.vale(['cosas', l, k], n); }   // (lo que hace falta para probar una acción)
let habia = JSON.parse(JSON.stringify(W.E.cosas)), antesC = JSON.stringify(W.E.cosas); const cambios = [];
if (SIT?.hace) { M.alTiempo(t0); for (const [v, ...a] of SIT.hace) M.hacer(v, a); }

// (cada mirada: lo de cada uno; se guarda solo cuando cambia algo, con su hora en segundos desde el comienzo)
const pasos = [], antes = {}, cosaDe = l => G.lugares[l] || {};
let reg = M.registro.length, cortada = false, luego = SIT?.luego, ultimo = HORAS * 3600;
for (let m = t0; m <= t0 + HORAS * 60 + 1e-9; m = Math.round((m + PASO) * 600) / 600) {
  if (SIT?.corta && !cortada && m >= t0 + aMin(SIT.corta.a)) { cortada = true; M.alTiempo(m); for (const [c, h] of Object.entries(SIT.corta.hechos || {})) { const t = m - aMin(h), [a, ...r] = c.split('.'); M.vale(c.split('.'), Math.floor(t / 1440) + 1); M.vale([a + '_t', ...r], t); } if (SIT.corta.hace) { const [v, ...x] = SIT.corta.hace; M.hacer(v, x); } }
  M.alTiempo(m); W.avanzarHasta(m);
  if (luego && m >= t0 + aMin(luego.a)) { for (const [v, ...a] of luego.hace) M.hacer(v, a); luego = null; }
  if (hasta && !luego && hasta(M, m)) { ultimo = Math.round((m - t0) * 60); break; }
  const s = Math.round((m - t0) * 60);
  { const j = JSON.stringify(W.E.cosas); if (antesC === '{}') { habia = JSON.parse(j); antesC = j; } else if (j !== antesC) { const a = JSON.parse(antesC), b = W.E.cosas; for (const l of new Set([...Object.keys(a), ...Object.keys(b)])) for (const x of new Set([...Object.keys(a[l] || {}), ...Object.keys(b[l] || {})])) { const n = (b[l]?.[x] || 0) - (a[l]?.[x] || 0); if (n) cambios.push({ s, l, cosa: x, n }); } antesC = j; } }
  for (const q of QUIENES) {
    const p = W.E.personas[q]; if (!p) continue;
    const v = p.viaje, o = p.ocupado, cu = W.cuadro(q);
    const e = { lugar: p.lugar, va: v ? { pasos: v.pasos, i: v.i || 0, a: v.a, llega: v.llega != null ? Math.round((v.llega - t0) * 60) : null, corre: v.corre } : null,   // (corre: va corriendo)
     
      que: o?.que || null, junto_a: o?.junto_a || null, sigue: p.sigue && p.sigue !== 'nadie' ? p.sigue : null, cuadro: cu };
    { const tr = D.trajes?.[q] && M.get(['traje', q]); if (tr && tr !== 'siempre') e.traje = tr; }   // (qué lleva puesto, si no es lo de siempre)
    if (D.sombreros?.[q]) e.sombrero = M.get(['sombrero', q]);   // (puesto, o en qué perchero)
    const k = JSON.stringify(e); if (k === antes[q]) continue; antes[q] = k;
    pasos.push({ s, q, ...e });
  }
  // (lo que se dijo en este instante, después de los movimientos: la escena empezó porque alguien llegó)
  for (const r of M.registro.slice(reg)) if (r.tipo === 'linea' && (QUIENES.includes(r.q) || r.q === 'narra')) pasos.push({ s, q: r.q, dice: r.t, piensa: r.piensa || undefined, acto: r.acto || undefined, a: r.a || undefined, camara: r.camara || undefined, intencion: r.intencion || undefined, corte: r.corte || undefined, parten: r.parten || undefined, sosten: r.sosten || undefined, cuerpo: r.cuerpo || undefined, marcas: r.marcas || undefined });   // (la narración, como un letrero; el acto, para el cuerpo; la cámara del guion, para el director)
  reg = M.registro.length;
}
// (uno lejos de la casa —el puente—: dónde está en el mapa; adentro: es una casa, no se ve quién está)
const enMapa = l => { const p = G.puntos[l]?.[0]; return p?.mapa && !p.celda && !G.tablero.plano.piezas[l] ? { mapa: p.mapa, ...(p.adentro ? { adentro: true } : {}) } : {}; };
// (los lugares que aparecen: su nombre, su cuadrante —afuera— o su pieza —en la casa—)
const usados = new Set(); for (const p of pasos) { if (p.lugar) usados.add(p.lugar); for (const l of p.va?.pasos || []) usados.add(l?.l || l); if (p.va?.a) usados.add(p.va.a); }
const lugares = Object.fromEntries([...usados].map(l => [l, { nombre: W.nombre(l), celda: cosaDe(l).celda || null, pieza: G.tablero.plano.piezas[l] ? l : null, ...enMapa(l) }]));
const salida = { titulo: titulo || (SIT ? SIT.titulo : `Tejas Verdes, día ${DIA}, desde las ${HORA}`), dia: DIA, hora: HORA, segundos: ultimo, gestos: Object.fromEntries(Object.entries(D.gestos || {}).filter(([, g]) => g.al_hablar).map(([n, g]) => [n, { al_hablar: g.al_hablar }])),   // (lo que la animación necesita de los gestos del lenguaje: cuáles se dejan al hablar)
 
  descuidos: Object.fromEntries(Object.entries(D.descuidos || {}).filter(([, d]) => d.cuando.some(c => c === 'anda' || c === 'corre')).map(([n, d]) => [n, { cuando: d.cuando, cada: d.cada, dura: d.dura }])), torpeza: D.torpeza,   // (los tropiezos al caminar: cuerpo/humano.js)
  quienes: Object.fromEntries(QUIENES.map(q => [q, D.personas[q] || q])), lugares, tablero: { c: G.tablero.c, cols: G.tablero.cols, filas: G.tablero.filas, metro: G.tablero.metro, paso: G.tablero.paso, x0: G.tablero.x0, y0: G.tablero.y0, plano: G.tablero.plano, cosas: G.tablero.cosas, caminos: G.tablero.caminos }, pasos, cosas: habia, cambios };
Object.defineProperty(salida, 'motor', { value: M, enumerable: false }); Object.defineProperty(salida, 'registro', { value: M.registro, enumerable: false }); return salida; }
module.exports = { grabar };

// La escena para dibujar: vive unas horas del mundo (las vidas de Tejas Verdes, o una situación de situaciones.json)
// y anota, cada pocos segundos de juego, lo que se ve de cada uno: dónde está (lugar, o de qué cuadrante a cuál va),
// qué hace, su cuadro —postura, mirada, lo que tiene en la mano, el gesto: el se_ve de su verbo— y junto a qué; y lo que
// dicen. Es lo que el traductor (tools/cuerpo/escena.html) convierte en cuerpos que se mueven.
// Uso: node tools/mundo/escena.js [--dia 5] [--desde 6] [--horas 2] [--quienes ana,marilla,matthew] [--situacion el_reto]
//      [--paso 0.1] [--salida tools/cuerpo/escenas/manana.js] [--titulo "…"]
const fs = require('fs'), path = require('path');
const RAIZ = path.resolve(__dirname, '..', '..');
const { datos } = require('../lenguaje/construir.js'), { Motor } = require('../lenguaje/motor.js'), { MundoMinimo } = require('./mundo_minimo.js'), { Mundo } = require('./mundo.js');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const D = datos(path.join(RAIZ, 'docs', 'lenguaje')), G = Mundo.geografia();
const aMin = x => parseFloat(x) * { s: 1 / 60, m: 1, h: 60, d: 1440 }[x.slice(-1)];

// (la escena: una situación armada, o unas horas de las vidas)
const SIT = arg('situacion') ? JSON.parse(fs.readFileSync(path.join(__dirname, 'situaciones.json'), 'utf8')).situaciones.find(s => s.id === arg('situacion')) : null;
if (arg('situacion') && !SIT) throw new Error('no hay situación ' + arg('situacion'));
const DIA = SIT ? SIT.dia : +arg('dia', 5), HORA = SIT ? SIT.hora : +arg('desde', 6), HORAS = +arg('horas', SIT ? SIT.horas : 2), PASO = +arg('paso', .1);
const QUIENES = SIT ? SIT.quienes : arg('quienes', 'ana,marilla,matthew').split(',');
const t0 = (DIA - 1) * 1440 + HORA * 60;
const W = Mundo(G); MundoMinimo.mundo = W; MundoMinimo.viajes = {}; MundoMinimo.cosas_t = {}; W.E.t = t0;
let esc = { dia: DIA, hora: HORA };
if (SIT) { const estado = {}, lugares = Object.fromEntries(Object.keys(D.personas).map(q => [q, null]));
  for (const [c, hace] of Object.entries(SIT.hechos || {})) { const t = t0 - aMin(hace), [a, ...r] = c.split('.'); estado[c] = Math.floor(t / 1440) + 1; estado[[a + '_t', ...r].join('.')] = t; }
  Object.assign(estado, SIT.estado || {});   // (los estados que ya están así: «estado.ana_en_tv»: «decidida»)
  esc = { ...esc, lugares: { ...lugares, ...SIT.lugares }, estado }; }
const vidas = Object.fromEntries((SIT ? SIT.quienes : Object.keys(D.vidas.tejas_verdes)).filter(q => D.vidas.tejas_verdes[q]).map(q => [q, D.vidas.tejas_verdes[q]]));   // (quien no tiene vida aquí —la Sra. Lynde— hace solo lo que le encarga la historia)
const M = Motor({ ...D, vidas: { ...D.vidas, tejas_verdes: vidas } }, { vidas: 'tejas_verdes', historias: SIT?.historias || [], auto: true, semilla: +arg('semilla', 1), ...esc }, MundoMinimo);
if (SIT?.hace) { M.alTiempo(t0); for (const [v, ...a] of SIT.hace) M.hacer(v, a); }

// (cada mirada: lo de cada uno; se guarda solo cuando cambia algo, con su hora en segundos desde el comienzo)
const pasos = [], antes = {}, cosaDe = l => G.lugares[l] || {};
let reg = M.registro.length, cortada = false;
for (let m = t0; m <= t0 + HORAS * 60 + 1e-9; m = Math.round((m + PASO) * 600) / 600) {
  if (SIT?.corta && !cortada && m >= t0 + aMin(SIT.corta.a)) { cortada = true; M.alTiempo(m); for (const [c, h] of Object.entries(SIT.corta.hechos || {})) { const t = m - aMin(h), [a, ...r] = c.split('.'); M.vale(c.split('.'), Math.floor(t / 1440) + 1); M.vale([a + '_t', ...r], t); } if (SIT.corta.hace) { const [v, ...x] = SIT.corta.hace; M.hacer(v, x); } }
  M.alTiempo(m); W.avanzarHasta(m);
  const s = Math.round((m - t0) * 60);
  for (const q of QUIENES) {
    const p = W.E.personas[q]; if (!p) continue;
    const v = p.viaje, o = p.ocupado, cu = W.cuadro(q);
    const e = { lugar: p.lugar, va: v ? { pasos: v.pasos, i: v.i || 0, a: v.a, llega: v.llega != null ? Math.round((v.llega - t0) * 60) : null, corre: v.corre } : null,   // (corre: va corriendo)
     
      que: o?.que || null, junto_a: o?.junto_a || null, sigue: p.sigue && p.sigue !== 'nadie' ? p.sigue : null, cuadro: cu };
    const k = JSON.stringify(e); if (k === antes[q]) continue; antes[q] = k;
    pasos.push({ s, q, ...e });
  }
  // (lo que se dijo en este instante, después de los movimientos: la escena empezó porque alguien llegó)
  for (const r of M.registro.slice(reg)) if (r.tipo === 'linea' && (QUIENES.includes(r.q) || r.q === 'narra')) pasos.push({ s, q: r.q, dice: r.t, piensa: r.piensa || undefined, acto: r.acto || undefined, a: r.a || undefined, camara: r.camara || undefined, cuerpo: r.cuerpo || undefined });   // (la narración, como un letrero; el acto, para el cuerpo; la cámara del guion, para el director)
  reg = M.registro.length;
}
// (uno lejos de la casa —el puente—: dónde está en el mapa; adentro: es una casa, no se ve quién está)
const enMapa = l => { const p = G.puntos[l]?.[0]; return p?.mapa && !p.celda && !G.tablero.plano.piezas[l] ? { mapa: p.mapa, ...(p.adentro ? { adentro: true } : {}) } : {}; };
// (los lugares que aparecen: su nombre, su cuadrante —afuera— o su pieza —en la casa—)
const usados = new Set(); for (const p of pasos) { if (p.lugar) usados.add(p.lugar); for (const l of p.va?.pasos || []) usados.add(l); if (p.va?.a) usados.add(p.va.a); }
const lugares = Object.fromEntries([...usados].map(l => [l, { nombre: W.nombre(l), celda: cosaDe(l).celda || null, pieza: G.tablero.plano.piezas[l] ? l : null, ...enMapa(l) }]));
const salida = { titulo: arg('titulo', SIT ? SIT.titulo : `Tejas Verdes, día ${DIA}, desde las ${HORA}`), dia: DIA, hora: HORA, segundos: HORAS * 3600, gestos: Object.fromEntries(Object.entries(D.gestos || {}).filter(([, g]) => g.al_hablar).map(([n, g]) => [n, { al_hablar: g.al_hablar }])),   // (lo que la animación necesita de los gestos del lenguaje: cuáles se dejan al hablar)
 
  quienes: Object.fromEntries(QUIENES.map(q => [q, D.personas[q] || q])), lugares, tablero: { c: G.tablero.c, cols: G.tablero.cols, filas: G.tablero.filas, metro: G.tablero.metro, paso: G.tablero.paso, x0: G.tablero.x0, y0: G.tablero.y0, plano: G.tablero.plano, cosas: G.tablero.cosas, caminos: G.tablero.caminos }, pasos };
const ARCH = path.resolve(RAIZ, arg('salida', 'tools/cuerpo/escenas/escena.js'));
fs.mkdirSync(path.dirname(ARCH), { recursive: true });
fs.writeFileSync(ARCH, '// generado por node tools/mundo/escena.js (no se edita)\nESCENAS.push(' + JSON.stringify(salida) + ');\n');
const verbos = {}; for (const p of pasos) if (p.que) verbos[p.que] = (verbos[p.que] || 0) + 1;
console.log(`${path.relative(RAIZ, ARCH)}: ${pasos.length} cambios, ${Object.keys(lugares).length} lugares; hacen: ${Object.keys(verbos).join(', ')}`);

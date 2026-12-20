/* ---------- la casa en el mapa ----------
   Tejas Verdes por dentro y por fuera, en el mismo suelo que el patio. El plano (docs/lenguaje/comun/mundo.ts: planos;
   en la escena, ES.tablero.plano) es la casa del mapa a escala: sus piezas, de un piso y del otro, ocupan el rectángulo
   de la casa en el mapa del juego (ES.tablero.cosas, la «casa»). De ahí una sola escala para todo:
     - el plano, en px del plano: × K7 → el mundo (lo que mide una persona);
     - el mapa, en px del mapa: × KM → el mundo; KM sale de que el ancho de la casa en el mapa sea el del plano.
   Con eso el granero, el corral, los caminos y la puerta de la casa quedan donde están en el mapa.
   Lo que se arma del plano, sin dibujar nada a mano:
     - los muros: los bordes de las piezas de cada piso, unidos (el que separa dos piezas, una vez); los de afuera, más gruesos;
     - las puertas: las de entre piezas (donde caen en un muro) y la de afuera; un hueco de PUERTA px;
     - las ventanas: en los muros de afuera, una o dos por pieza según el largo, lejos de las puertas;
     - la escalera: entre la puerta de la cocina y la del pasillo, un tramo recto de ESC_ANCHO px; quien va por ella sube:
       su altura es la del escalón donde pisa (zEscalera); arriba, el hueco con su baranda;
     - el techo: a dos aguas sobre la casa entera, el lomo a lo largo.
   Uso: const C = Casa.crear(ES.tablero); C.enPlano(piso, px, py) → [x, y]; C.mapa(mx, my) → [x, y]; C.muros[piso]…;
   Casa.dibujar3d(g, C, …) en la escena (escena.html); plano.html dibuja el plano y el sitio, en 2D. */
(function (raiz, f) { const M = f(); if (typeof module === 'object' && module.exports) module.exports = M; else raiz.Casa = M; })(this, function () {
const K7 = 1.4;          // (px del plano → mundo: la cocina, 350×224 —una persona mide unos 60—)
const ALTO = 80;         // (un piso, en el mundo: del suelo al suelo de arriba)
const PUERTA = 24, VENTANA = 22, ESC_ANCHO = 30, ESC_PASOS = 10;   // (en px del plano)

/* Lo de adentro (en px del plano, como las piezas): lo que usa la escena —escena.html lo pasa al mundo con enPlano— y lo
   que dibuja el plano. a×b: lo que ocupa en el suelo, en px del plano (para el plano); lo demás es de la escena. */
const AMUEBLADO = [
  { lugar: 'cocina', id: 'estufa', cosa: 'estufa', piso: 0, en: [30, 165], giro: 180, alto: 21, ab: [26, 20] },
  { lugar: 'cocina', id: 'mesa', cosa: 'mesa', piso: 0, en: [140, 172], giro: 0, alto: 25, ab: [70, 36] },
  { lugar: 'cocina', id: 'fregadero', cosa: 'fregadero', piso: 0, alto: 24, en: [225, 92], giro: 0, frente: 0, ab: [34, 16] },
  { lugar: 'cocina', id: 'alacena', cosa: 'caja', piso: 0, a: 26, b: 8, alto: 44, color: '#9a6e44', tapa: '#b0855a', en: [108, 88], frente: 0, ab: [37, 11] },
  { lugar: 'cocina', id: 'mantequera', cosa: 'mantequera', piso: 0, alto: 17, palo: 6, en: [62, 222], giro: -90, frente: 90, lejos: 13, ab: [13, 13] },
  { lugar: 'pieza', id: 'cama', cosa: 'cama', piso: 1, largo: 52, cabeza: -1, alto: 14, en: [368, 40], giro: 180, frente: 0, ab: [74, 40] },
  { lugar: 'pieza', id: 'ventana', cosa: 'ventana', piso: 1, en: [283, 4], giro: 0, frente: 0, lejos: 16 },
  { lugar: 'pieza_marilla', id: 'cama', cosa: 'cama', piso: 1, largo: 52, cabeza: -1, alto: 14, en: [40, 40], giro: 180, frente: 0, ab: [74, 40] },
  { lugar: 'pieza_matthew', id: 'cama', cosa: 'cama', piso: 1, largo: 52, cabeza: -1, alto: 14, en: [40, 175], giro: 180, frente: 0, ab: [74, 40] },
];

function crear(TB){
  const PL = TB.plano, casa = (TB.cosas || []).find(c => c.que === 'casa');
  const P = Object.entries(PL.piezas).map(([id, p]) => ({ id, ...p }));
  const W = Math.max(...P.filter(p => p.piso === 0).map(p => p.x + p.w)), H = Math.max(...P.filter(p => p.piso === 0).map(p => p.y + p.h));
  const KM = casa ? W * K7 / casa.w : K7, c = TB.c, x0 = TB.x0 ?? 0, y0 = TB.y0 ?? 0;
  const CEL = c * KM;
  // (el mapa: el centro del cuadrante i,j es [i·CEL, −j·CEL]; el y del mapa crece hacia el sur, el del mundo hacia el norte)
  const mapa = (mx, my) => [(mx - x0 - c / 2) * KM, -(my - y0 - c / 2) * KM];
  const O = casa ? mapa(casa.x, casa.y) : [0, 0];
  const enPlano = (piso, px, py) => [O[0] + px * K7, O[1] - py * K7];
  const delPlano = (x, y) => [(x - O[0]) / K7, (O[1] - y) / K7];

  // (los muros: por cada recta —horizontal en y, vertical en x—, los tramos de borde de las piezas; cada pedacito sabe
  // cuántas piezas lo tocan: dos, un muro de adentro; una, uno de afuera)
  const muros = [], ventanas = [], puertas = [];
  for (let piso = 0; piso < PL.pisos.length; piso++) {
    const lineas = {};
    for (const p of P.filter(p => p.piso === piso)) for (const [o, k, a, b, lado] of [['h', p.y, p.x, p.x + p.w, 1], ['h', p.y + p.h, p.x, p.x + p.w, -1], ['v', p.x, p.y, p.y + p.h, 1], ['v', p.x + p.w, p.y, p.y + p.h, -1]])
      (lineas[o + k] ??= { o, k, tramos: [] }).tramos.push({ a, b, pieza: p.id, lado });
    const lista = [];
    for (const L of Object.values(lineas)) {
      const cortes = [...new Set(L.tramos.flatMap(t => [t.a, t.b]))].sort((a, b) => a - b);
      let cur = null;
      for (let i = 0; i < cortes.length - 1; i++) { const m = (cortes[i] + cortes[i + 1]) / 2, n = L.tramos.filter(t => t.a <= m && m <= t.b);
        if (!n.length) { cur = null; continue; }
        const ext = n.length === 1;
        const ps = n.map(t => t.pieza).sort().join();   // (un tramo, de las mismas piezas: así se sabe de qué pieza es cada muro)
        if (cur && cur.ext === ext && cur.b === cortes[i] && cur.piezas.slice().sort().join() === ps) cur.b = cortes[i + 1]; else lista.push(cur = { o: L.o, k: L.k, a: cortes[i], b: cortes[i + 1], ext, piezas: n.map(t => t.pieza) }); }
    }
    const punto = (M, t) => M.o === 'h' ? [t, M.k] : [M.k, t];
    const sobre = (M, q) => Math.abs((M.o === 'h' ? q[1] : q[0]) - M.k) < 1 && (M.o === 'h' ? q[0] : q[1]) > M.a - 1 && (M.o === 'h' ? q[0] : q[1]) < M.b + 1;
    for (const M of lista) M.huecos = [];
    // (las puertas: las de entre piezas de este piso; la de afuera)
    const hueco = (q, tipo, de) => { const M = lista.find(M => sobre(M, q)); if (!M) return false; const t = M.o === 'h' ? q[0] : q[1];
      M.huecos.push({ t0: t - PUERTA / 2, t1: t + PUERTA / 2, tipo }); puertas.push({ piso, en: q, o: M.o, tipo, de }); return true; };
    for (const [a, b, q] of PL.puertas) if (PL.piezas[a]?.piso === piso || PL.piezas[b]?.piso === piso) { if (!hueco(q, 'puerta', [a, b])) puertas.push({ piso, en: q, o: null, tipo: 'paso', de: [a, b] }); }
    for (const [pz, af] of Object.entries(PL.afuera || {})) if (PL.piezas[pz]?.piso === piso) hueco(af.en, 'afuera', [pz, af.celda]);
    // (las ventanas: en lo que da afuera de la casa —el contorno del piso de abajo—, por pieza)
    const contorno = M => M.ext && ((M.o === 'h' && (M.k === 0 || M.k === H)) || (M.o === 'v' && (M.k === 0 || M.k === W)));
    for (const p of P.filter(p => p.piso === piso)) for (const [o, k, a, b] of [['h', p.y, p.x, p.x + p.w], ['h', p.y + p.h, p.x, p.x + p.w], ['v', p.x, p.y, p.y + p.h], ['v', p.x + p.w, p.y, p.y + p.h]]) {
      const M = lista.find(M => M.o === o && M.k === k && M.a <= a + .5 && M.b >= b - .5 && contorno(M)); if (!M) continue;
      const largo = b - a, n = largo >= 140 ? 2 : largo >= 50 ? 1 : 0;
      for (let i = 1; i <= n; i++) { const t = a + largo * i / (n + 1);
        if (M.huecos.some(h => h.t1 + 14 > t - VENTANA / 2 && h.t0 - 14 < t + VENTANA / 2)) continue;
        if (AMUEBLADO.some(m => m.cosa === 'ventana' && m.piso === piso && Math.hypot(m.en[0] - punto(M, t)[0], m.en[1] - punto(M, t)[1]) < 20)) continue;   // (ahí está la ventana de la escena, con sus cortinas)
        M.huecos.push({ t0: t - VENTANA / 2, t1: t + VENTANA / 2, tipo: 'ventana' }); ventanas.push({ piso, en: punto(M, t), o, pieza: p.id }); } }
    for (const M of lista) { M.huecos.sort((x, y) => x.t0 - y.t0); M.pa = punto(M, M.a); M.pb = punto(M, M.b); }
    muros[piso] = lista;
  }
  // (lo macizo de un muro: sin los huecos de las puertas; las ventanas, para el corte, son muro: están más arriba)
  const macizos = (M, conVentanas) => { const r = []; let t = M.a;
    for (const h of M.huecos) { if (h.tipo === 'ventana' && !conVentanas) continue; if (h.t0 > t) r.push([t, h.t0]); t = Math.max(t, h.t1); }
    if (t < M.b) r.push([t, M.b]); return r; };

  // (la escalera: de la puerta de la cocina, derecho hasta la del pasillo; sube de abajo —z 0— a arriba —z ALTO—)
  const pA = PL.puertas.find(([a, b]) => [a, b].includes('escalera') && PL.piezas[a === 'escalera' ? b : a]?.piso === 0);
  const pB = PL.puertas.find(([a, b]) => [a, b].includes('escalera') && PL.piezas[a === 'escalera' ? b : a]?.piso === 1);
  const escalera = pA && pB ? { x: [pB[2][0] - ESC_ANCHO / 2, pB[2][0] + ESC_ANCHO / 2], y: [pB[2][1], pA[2][1] - 4], pasos: ESC_PASOS } : null;
  // (la altura del suelo en un punto del piso de abajo: en la escalera, el escalón; arriba del tramo, ya el piso de arriba)
  const zEscalera = (px, py) => { const e = escalera; if (!e || px < e.x[0] - 6 || px > e.x[1] + 6 || py > e.y[1] + 2) return 0;
    const pz = PL.piezas.escalera; if (!pz || px < pz.x || px > pz.x + pz.w || py < pz.y || py > pz.y + pz.h) return 0;
    const f = Math.max(0, Math.min(1, (e.y[1] - py) / (e.y[1] - e.y[0]))); return Math.round(f * e.pasos) / e.pasos * ALTO; };
  // (la altura del suelo en el mundo, según el área: afuera 0; abajo, 0 o la escalera; arriba, un piso)
  const zSuelo = (area, x, y) => area === 'piso1' ? ALTO : area === 'piso0' ? zEscalera(...delPlano(x, y)) : 0;
  return { K7, KM, CEL, ALTO, W, H, O, casa, mapa, enPlano, delPlano, muros, macizos, ventanas, puertas, escalera, zEscalera, zSuelo, piezas: P, plano: PL };
}

/* ---------- en la escena: la casa en 3D, pieza por pieza en la lista del pintor ----------
   vista: dónde está quien mira la cámara —'afuera', 'piso0', 'piso1'—. Afuera, la casa entera, cerrada: los muros hasta
   el techo, con sus ventanas y su puerta, y el techo verde. Adentro, la casa de muñecas: el techo y el piso de arriba se
   sacan, los muros se cortan a CORTE de alto —se ve por encima—; arriba, el piso de abajo queda debajo del entablado.
   Cada muro va en trozos cortos a la lista (cosas: {d, f}), así una persona queda entre dos trozos, no delante de todo. */
const CORTE = 20, ZOCALO = 5, DINTEL = 70, GRUESO = 2.2, TROZO = 10;
const COL = { muro: '#efe9dc', muroSombra: '#d9d0bd', borde: 'rgba(90,60,40,.55)', corte: '#b49a78', techo: '#5f8f5a', techoSombra: '#4c774a', ventana: '#b9d3dc', marco: '#7a5a3e', puerta: '#8a5a3a',
  suelo: ['#dcc7a2', '#e6d6b8'], entablado: '#cdb48c', escalon: '#c4a57a', baranda: '#7a5a3e' };
function dibujar3d(g, C, o, cosas, vista, E, opc = {}){
  const { x: sx, y: sy, s } = o, Pp = p => { const q = E.pantalla(p); return [sx + q[0] * s, sy + q[1] * s]; };
  // (con perspectiva —el ojo adentro de la pieza—, lo que queda detrás del ojo se recorta: el polígono, en el mundo, contra
  // el plano a CERCA del ojo; una línea, igual)
  const persp = !!E.perspectiva(), CERCA = 4;
  const recorte = pts => { if (!persp) return pts; const out = [], d = pts.map(E.prof);
    for (let i = 0; i < pts.length; i++) { const j = (i + 1) % pts.length, a = pts[i], b = pts[j], da = d[i] - CERCA, db = d[j] - CERCA;
      if (da >= 0) out.push(a); if ((da >= 0) !== (db >= 0)) { const t = da / (da - db); out.push(a.map((v, k) => v + (b[k] - v) * t)); } } return out; };
  const seg = (a, b) => { if (persp) { const da = E.prof(a) - CERCA, db = E.prof(b) - CERCA; if (da < 0 && db < 0) return; if (da < 0) a = a.map((v, k) => v + (b[k] - v) * da / (da - db)); else if (db < 0) b = b.map((v, k) => v + (a[k] - v) * db / (db - da)); }
    g.moveTo(...Pp(a)); g.lineTo(...Pp(b)); };
  const poly = (pts0, fill, stroke, lw = 1) => { const pts = recorte(pts0); if (pts.length < 3) return; g.beginPath(); pts.forEach((p, i) => { const q = Pp(p); i ? g.lineTo(...q) : g.moveTo(...q); }); g.closePath();
    if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } };
  const W3 = (piso, px, py, z) => [...C.enPlano(piso, px, py), z];
  const arriba = vista === 'piso1', afuera = vista === 'afuera';
  // (los suelos: las piezas del piso que se ve; arriba, el entablado sobre todo el piso de abajo)
  const suelos = (piso, R) => { const z = piso ? C.ALTO : 0;
    if (piso && !R) poly([[0, 0], [C.W, 0], [C.W, C.H], [0, C.H]].map(([a, b]) => W3(0, a, b, z)), COL.entablado, COL.borde, 1.5);
    for (const p of C.piezas.filter(p => p.piso === piso && (!R || p === R))) {
      poly([[p.x, p.y], [p.x + p.w, p.y], [p.x + p.w, p.y + p.h], [p.x, p.y + p.h]].map(([a, b]) => W3(piso, a, b, z)), COL.suelo[piso], COL.borde, 1.5);
      // (las tablas del piso, apenas)
      g.strokeStyle = 'rgba(120,90,60,.13)'; g.lineWidth = 1;
      for (let x = p.x + 12; x < p.x + p.w; x += 12) { g.beginPath(); seg(W3(piso, x, p.y, z), W3(piso, x, p.y + p.h, z)); g.stroke(); }
      if (persp) continue;
      const cc = Pp(W3(piso, p.x + 6, p.y + 12, z)); g.fillStyle = 'rgba(90,60,40,.45)'; g.font = `${Math.max(9, s * 2.4)}px Georgia`; g.fillText(p.id.replace('_', ' '), cc[0], cc[1]); } };
  const R = !afuera && opc.pieza ? C.piezas.find(p => p.id === opc.pieza && p.piso === (arriba ? 1 : 0)) : null;
  if (!afuera) { if (arriba && !R) caja(0, C.ALTO); suelos(arriba ? 1 : 0, R); }
  // (la escalera: abajo, los escalones —cada uno, un trozo—; arriba, el hueco y la baranda)
  const e = C.escalera;
  if (e && vista === 'piso0' && (!R || R.id === 'escalera')) for (let i = 0; i < e.pasos; i++) {
    const y1 = e.y[1] - (e.y[1] - e.y[0]) * i / e.pasos, y2 = e.y[1] - (e.y[1] - e.y[0]) * (i + 1) / e.pasos, z = C.ALTO * (i + 1) / e.pasos;
    const pts = (a, b, zz) => [W3(0, e.x[0], a, zz), W3(0, e.x[1], a, zz), W3(0, e.x[1], b, zz), W3(0, e.x[0], b, zz)];
    cosas.push({ d: E.hondura(W3(0, (e.x[0] + e.x[1]) / 2, y1, 0)) - .5, f: () => {
      poly([W3(0, e.x[0], y1, 0), W3(0, e.x[1], y1, 0), W3(0, e.x[1], y1, z), W3(0, e.x[0], y1, z)], COL.muroSombra, COL.borde);   // (la contrahuella)
      for (const x of e.x) poly([W3(0, x, y1, 0), W3(0, x, y2, 0), W3(0, x, y2, z), W3(0, x, y1, z)], COL.muroSombra, COL.borde);
      poly(pts(y1, y2, z), COL.escalon, COL.borde); } });
  }
  if (e && arriba && (!R || R.id === 'pasillo')) { poly([[e.x[0], e.y[0]], [e.x[1], e.y[0]], [e.x[1], e.y[1]], [e.x[0], e.y[1]]].map(([a, b]) => W3(1, a, b, C.ALTO)), '#5a4634', COL.borde, 1.5);
    for (const [a, b] of [[[e.x[0], e.y[0]], [e.x[0], e.y[1]]], [[e.x[0], e.y[1]], [e.x[1], e.y[1]]], [[e.x[1], e.y[1]], [e.x[1], e.y[0]]]])
      trozos(a, b, 1, C.ALTO, C.ALTO + 14, true); }
  // (los muros)
  if (afuera) { fachada(opc.fantasma ?? 1); return; }
  /* (adentro: la cámara está dentro de la pieza donde está quien filma. Se ven sus muros del fondo, enteros —hasta el
     techo, con ventanas, y las puertas como vanos oscuros con su dintel—; los que quedan detrás de la cámara no; lo de
     las otras piezas, tampoco: está del otro lado de los muros) */
  const piso = arriba ? 1 : 0, z0 = piso * C.ALTO;
  if (R && persp) return adentro();
  for (const M of C.muros[piso]) {
    const gr = M.ext ? GRUESO * 1.6 : GRUESO, AB = t => M.o === 'h' ? [t, M.k] : [M.k, t];
    if (!R) { for (const [t0, t1] of C.macizos(M)) trozos(AB(t0), AB(t1), piso, z0, z0 + CORTE, false, gr); continue; }   // (sin pieza: la planta, con muros bajos)
    if (!M.piezas.includes(R.id)) continue;
    const c = [R.x + R.w / 2, R.y + R.h / 2], m = M.o === 'h' ? [(M.a + M.b) / 2, M.k] : [M.k, (M.a + M.b) / 2], n = M.o === 'h' ? [0, Math.sign(M.k - c[1])] : [Math.sign(M.k - c[0]), 0];
    if (E.hondura(W3(piso, m[0] + n[0] * 10, m[1] + n[1] * 10, z0)) >= E.hondura(W3(piso, ...m, z0))) continue;   // (detrás de la cámara)
    for (const [t0, t1] of C.macizos(M)) trozos(AB(t0), AB(t1), piso, z0, z0 + C.ALTO, false, gr, M);
    for (const h of M.huecos) if (h.tipo !== 'ventana') { trozos(AB(h.t0), AB(h.t1), piso, z0 + DINTEL, z0 + C.ALTO, false, gr);
      const a = AB(h.t0), b = AB(h.t1);   // (el vano: oscuro, lo de la otra pieza no se ve)
      cosas.push({ d: E.hondura(W3(piso, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z0)) - .01, f: () => poly([W3(piso, ...a, z0), W3(piso, ...b, z0), W3(piso, ...b, z0 + DINTEL), W3(piso, ...a, z0 + DINTEL)], h.tipo === 'afuera' ? '#cfe0c0' : '#4a3626', COL.marco, 1.2) }); }
  }
  /* (con el ojo adentro: el cielo, y los cuatro muros de la pieza por su cara de adentro —ventanas, puertas oscuras con
     su dintel—, ya, antes que lo de la lista: todo lo de la pieza queda delante de sus muros) */
  function adentro(){
    const c = [R.x + R.w / 2, R.y + R.h / 2], zt = z0 + C.ALTO;
    poly([[R.x, R.y], [R.x + R.w, R.y], [R.x + R.w, R.y + R.h], [R.x, R.y + R.h]].map(([a, b]) => W3(piso, a, b, zt)), '#f4eddf', COL.borde, 1);
    for (const M of C.muros[piso]) { if (!M.piezas.includes(R.id)) continue;
      const gr = (M.ext ? GRUESO * 1.6 : GRUESO) / K7 / 2, sg = M.o === 'h' ? Math.sign(c[1] - M.k) : Math.sign(c[0] - M.k), k = M.k + sg * gr;
      const A = t => M.o === 'h' ? [t, k] : [k, t], ta = Math.max(M.a, M.o === 'h' ? R.x : R.y), tb = Math.min(M.b, M.o === 'h' ? R.x + R.w : R.y + R.h);
      if (tb <= ta) continue;
      const cara = (t0, t1, z1, z2, col) => poly([W3(piso, ...A(t0), z1), W3(piso, ...A(t1), z1), W3(piso, ...A(t1), z2), W3(piso, ...A(t0), z2)], col, COL.borde, .8);
      let t = ta;
      for (const h of M.huecos.filter(h => h.t1 > ta && h.t0 < tb)) {
        if (h.t0 > t) cara(t, h.t0, z0, zt, COL.muro);
        const u0 = Math.max(h.t0, ta), u1 = Math.min(h.t1, tb);
        if (h.tipo === 'ventana') { cara(u0, u1, z0, z0 + 30, COL.muro); cara(u0, u1, z0 + 64, zt, COL.muro); cara(u0, u1, z0 + 30, z0 + 64, COL.ventana);
          g.strokeStyle = COL.marco; g.lineWidth = 1.2; g.beginPath(); seg(W3(piso, ...A((u0 + u1) / 2), z0 + 30), W3(piso, ...A((u0 + u1) / 2), z0 + 64)); seg(W3(piso, ...A(u0), z0 + 47), W3(piso, ...A(u1), z0 + 47)); g.stroke(); }
        else { cara(u0, u1, z0 + DINTEL, zt, COL.muro); cara(u0, u1, z0, z0 + DINTEL, h.tipo === 'afuera' ? '#cfe0c0' : '#4a3626'); }
        t = Math.max(t, h.t1); }
      if (t < tb) cara(t, tb, z0, zt, COL.muro);
      // (el zócalo, una línea de madera abajo)
      g.strokeStyle = 'rgba(122,90,62,.7)'; g.lineWidth = 2; g.beginPath(); seg(W3(piso, ...A(ta), z0 + 3), W3(piso, ...A(tb), z0 + 3)); g.stroke(); }
  }
  // (un muro de a a b —px del plano—, de z1 a z2, en trozos; baranda: un palo fino)
  function trozos(a, b, piso, z1, z2, baranda, gr = GRUESO, M = null){
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]) * K7, n = Math.max(1, Math.ceil(L / TROZO));
    for (let i = 0; i < n; i++) { const p0 = [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n], p1 = [a[0] + (b[0] - a[0]) * (i + 1) / n, a[1] + (b[1] - a[1]) * (i + 1) / n];
      const m = W3(piso, (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, z1);
      cosas.push({ d: E.hondura(m), f: () => { if (baranda) return palo(p0, p1, piso, z1, z2); losa(p0, p1, piso, z1, z2, gr); if (M) vidrios(M, p0, p1, piso, z1, gr); } }); } }
  // (en un trozo de muro entero, el pedazo de ventana que le toca: el vidrio con su cruz, en la cara que mira a la cámara)
  function vidrios(M, p0, p1, piso, z1, gr){ const t = p => M.o === 'h' ? p[0] : p[1], ta = Math.min(t(p0), t(p1)), tb = Math.max(t(p0), t(p1));
    for (const h of M.huecos) { if (h.tipo !== 'ventana' || h.t1 <= ta || h.t0 >= tb) continue;
      const u0 = Math.max(ta, h.t0), u1 = Math.min(tb, h.t1), o = gr / K7 / 2 + .3;
      const lado = E.hondura(W3(piso, ...(M.o === 'h' ? [(u0 + u1) / 2, M.k + o] : [M.k + o, (u0 + u1) / 2]), z1)) > E.hondura(W3(piso, ...(M.o === 'h' ? [(u0 + u1) / 2, M.k - o] : [M.k - o, (u0 + u1) / 2]), z1)) ? o : -o;
      const P = (u, z) => W3(piso, ...(M.o === 'h' ? [u, M.k + lado] : [M.k + lado, u]), z);
      poly([P(u0, z1 + 30), P(u1, z1 + 30), P(u1, z1 + 64), P(u0, z1 + 64)], COL.ventana, COL.marco, 1.2);
      const um = (h.t0 + h.t1) / 2; g.strokeStyle = COL.marco; g.lineWidth = 1; g.beginPath();
      if (um > u0 && um < u1) { g.moveTo(...Pp(P(um, z1 + 30))); g.lineTo(...Pp(P(um, z1 + 64))); }
      g.moveTo(...Pp(P(u0, z1 + 47))); g.lineTo(...Pp(P(u1, z1 + 47))); g.stroke(); } }
  function palo(p0, p1, piso, z1, z2){ g.strokeStyle = COL.baranda; g.lineWidth = Math.max(1, s * .5); g.beginPath(); g.moveTo(...Pp(W3(piso, ...p0, z2))); g.lineTo(...Pp(W3(piso, ...p1, z2))); g.stroke();
    g.lineWidth = Math.max(.8, s * .3); g.beginPath(); g.moveTo(...Pp(W3(piso, ...p0, z1))); g.lineTo(...Pp(W3(piso, ...p0, z2))); g.stroke(); }
  // (un trozo de muro cortado: las dos caras —la de atrás primero— y el corte arriba)
  function losa(p0, p1, piso, z1, z2, gr){ const dx = p1[0] - p0[0], dy = p1[1] - p0[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * gr / K7 / 2, ny = dx / l * gr / K7 / 2;
    const cara = k => [W3(piso, p0[0] + nx * k, p0[1] + ny * k, z1), W3(piso, p1[0] + nx * k, p1[1] + ny * k, z1), W3(piso, p1[0] + nx * k, p1[1] + ny * k, z2), W3(piso, p0[0] + nx * k, p0[1] + ny * k, z2)];
    const A = cara(1), B = cara(-1), cerca = E.hondura(A[0]) > E.hondura(B[0]) ? [B, A] : [A, B];
    poly(cerca[0], COL.muroSombra, null); poly(cerca[1], COL.muro, COL.borde, .8);
    poly([A[3], A[2], B[2], B[3]], COL.corte, COL.borde, .8); }
  // (la caja de la casa por fuera: el contorno del piso de abajo, de z1 a z2; con ventanas y puerta si es la casa entera)
  function caja(z1, z2, adornos){
    const esq = [[0, 0], [C.W, 0], [C.W, C.H], [0, C.H]];
    for (let i = 0; i < 4; i++) { const a = esq[i], b = esq[(i + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]) * K7, n = Math.max(1, Math.ceil(L / TROZO));
      const fuera = [(b[1] - a[1]), (a[0] - b[0])].map(v => v / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1));   // (la normal hacia afuera, en px del plano: las esquinas van al revés del reloj en el plano, que tiene la y hacia el sur)
      // (solo las caras que miran a la cámara: la casa es una caja, las de atrás quedan tapadas)
      const ve = E.hondura(W3(0, (a[0] + b[0]) / 2 + fuera[0] * 10, (a[1] + b[1]) / 2 + fuera[1] * 10, z1)) > E.hondura(W3(0, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z1));
      if (!ve) continue;
      for (let k = 0; k < n; k++) { const t0 = k / n, t1 = (k + 1) / n, p0 = [a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0], p1 = [a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1];
        const f = () => { poly([W3(0, ...p0, z1), W3(0, ...p1, z1), W3(0, ...p1, z2), W3(0, ...p0, z2)], i % 2 ? COL.muroSombra : COL.muro, null);
          g.strokeStyle = COL.borde; g.lineWidth = 1; g.beginPath(); g.moveTo(...Pp(W3(0, ...p0, z1))); g.lineTo(...Pp(W3(0, ...p1, z1))); g.moveTo(...Pp(W3(0, ...p0, z2))); g.lineTo(...Pp(W3(0, ...p1, z2))); g.stroke();
          if (adornos) huecosEn(p0, p1, fuera); };
        if (adornos) cosas.push({ d: E.hondura(W3(0, (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, 0)), f }); else f(); }
      if (!adornos) { g.strokeStyle = COL.borde; g.lineWidth = 1; for (const p of [a, b]) { g.beginPath(); g.moveTo(...Pp(W3(0, ...p, z1))); g.lineTo(...Pp(W3(0, ...p, z2))); g.stroke(); } } }
  }
  // (las ventanas y la puerta de afuera que caen en este trozo de fachada, un poco salidas)
  function huecosEn(p0, p1, fuera){
    const en = q => { const o = Math.abs(p1[0] - p0[0]) > Math.abs(p1[1] - p0[1]) ? 0 : 1, lo = Math.min(p0[o], p1[o]), hi = Math.max(p0[o], p1[o]);
      return Math.abs(q[1 - o] - p0[1 - o]) < 1 && q[o] >= lo - .01 && q[o] < hi - .01; };
    const sal = .6;
    for (const v of C.ventanas) if (en(v.en)) { const z = v.piso * C.ALTO, d = v.o === 'h' ? [1, 0] : [0, 1], h = VENTANA / 2;
      const q = (u, zz) => W3(0, v.en[0] + d[0] * u + fuera[0] * sal, v.en[1] + d[1] * u + fuera[1] * sal, zz);
      poly([q(-h, z + 30), q(h, z + 30), q(h, z + 64), q(-h, z + 64)], COL.ventana, COL.marco, 1.4);
      g.strokeStyle = COL.marco; g.lineWidth = 1; g.beginPath(); g.moveTo(...Pp(q(0, z + 30))); g.lineTo(...Pp(q(0, z + 64))); g.moveTo(...Pp(q(-h, z + 47))); g.lineTo(...Pp(q(h, z + 47))); g.stroke();
      poly([q(-h - 4, z + 28), q(h + 4, z + 28), q(h + 4, z + 30), q(-h - 4, z + 30)], '#fff', COL.marco, .8); }
    for (const p of C.puertas) if (p.tipo === 'afuera' && en(p.en)) { const d = p.o === 'h' ? [1, 0] : [0, 1], h = PUERTA / 2 - 2;
      const q = (u, zz) => W3(0, p.en[0] + d[0] * u + fuera[0] * sal, p.en[1] + d[1] * u + fuera[1] * sal, zz);
      poly([q(-h, 0), q(h, 0), q(h, 70), q(-h, 70)], COL.puerta, COL.marco, 1.4);
      const pm = Pp(q(h - 4, 36)); g.fillStyle = '#d8b060'; g.beginPath(); g.arc(pm[0], pm[1], Math.max(1.2, s * .5), 0, 7); g.fill(); }
  }
  /* (la casa por fuera, cerrada: los cuatro muros hasta el techo —los de las puntas, hasta el lomo: el hastial—, con
     ventanas y puerta, y el techo a dos aguas con su alero. Todo en trozos a la lista, cada uno con la hondura de su pie
     en el suelo —como los muros—: una persona al lado de la casa queda delante o detrás de lo que corresponde, no del
     techo entero. alfa < 1: se ve a través —quien sigue la cámara quedó detrás de la casa—) */
  function fachada(alfa){
    const z = 2 * C.ALTO, ym = C.H / 2, lomo = z + C.H * K7 * .3, al = 9;
    const zr = y => lomo - (lomo - z) * Math.abs(y - ym) / (C.H / 2);   // (la altura del techo sobre una línea y)
    const con = f => () => { g.save(); g.globalAlpha = alfa; f(); g.restore(); };
    const esq = [[0, 0], [C.W, 0], [C.W, C.H], [0, C.H]];
    for (let i = 0; i < 4; i++) { const a = esq[i], b = esq[(i + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L * K7 / TROZO));
      const fuera = [(b[1] - a[1]) / L, (a[0] - b[0]) / L], punta = a[0] === b[0];   // (las puntas: los muros de x fijo, bajo el hastial)
      const ve = E.hondura(W3(0, (a[0] + b[0]) / 2 + fuera[0] * 10, (a[1] + b[1]) / 2 + fuera[1] * 10, 0)) > E.hondura(W3(0, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0));
      if (!ve) continue;
      for (let k = 0; k < n; k++) { const p0 = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n], p1 = [a[0] + (b[0] - a[0]) * (k + 1) / n, a[1] + (b[1] - a[1]) * (k + 1) / n];
        const t0 = punta ? zr(p0[1]) : z, t1 = punta ? zr(p1[1]) : z;
        cosas.push({ d: E.hondura(W3(0, (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, 0)), f: con(() => {
          poly([W3(0, ...p0, 0), W3(0, ...p1, 0), W3(0, ...p1, t1), W3(0, ...p0, t0)], punta ? COL.muroSombra : COL.muro, null);
          g.strokeStyle = COL.borde; g.lineWidth = 1; g.beginPath(); g.moveTo(...Pp(W3(0, ...p0, 0))); g.lineTo(...Pp(W3(0, ...p1, 0)));
          if (!punta) { g.moveTo(...Pp(W3(0, ...p0, C.ALTO))); g.lineTo(...Pp(W3(0, ...p1, C.ALTO))); } g.stroke();   // (la línea del entrepiso, apenas)
          if (k === 0 || k === n - 1) { const q = k === 0 ? p0 : p1; g.beginPath(); g.moveTo(...Pp(W3(0, ...q, 0))); g.lineTo(...Pp(W3(0, ...q, punta ? zr(q[1]) : z))); g.stroke(); }
          huecosEn(p0, p1, fuera); }) }); } }
    // (el techo: cada falda en celdas; la de la cara que mira a la cámara, encima)
    const nu = Math.ceil((C.W + 2 * al) * K7 / 16), nv = 3;
    for (const [ya, yb, col] of [[-al, ym, COL.techoSombra], [C.H + al, ym, COL.techo]]) for (let u = 0; u < nu; u++) for (let v = 0; v < nv; v++) {
      const xa = -al + (C.W + 2 * al) * u / nu, xb = -al + (C.W + 2 * al) * (u + 1) / nu, y0 = ya + (yb - ya) * v / nv, y1 = ya + (yb - ya) * (v + 1) / nv;
      const pts = [[xa, y0], [xb, y0], [xb, y1], [xa, y1]].map(([x, y]) => W3(0, x, y, zr(y)));
      const pie = W3(0, (xa + xb) / 2, Math.max(0, Math.min(C.H, (y0 + y1) / 2)), 0);
      cosas.push({ d: E.hondura(pie) + 1e-3 * (v + 1), f: con(() => { poly(pts, col, null);
        g.strokeStyle = 'rgba(40,70,40,.3)'; g.lineWidth = 1; g.beginPath(); g.moveTo(...Pp(pts[0])); g.lineTo(...Pp(pts[1])); g.stroke();   // (las hileras de tejas)
        g.strokeStyle = COL.borde; g.lineWidth = 1.2; g.beginPath();
        if (v === 0) { g.moveTo(...Pp(pts[0])); g.lineTo(...Pp(pts[1])); }   // (el alero)
        if (v === nv - 1) { g.moveTo(...Pp(pts[3])); g.lineTo(...Pp(pts[2])); }   // (el lomo)
        if (u === 0) { g.moveTo(...Pp(pts[0])); g.lineTo(...Pp(pts[3])); } if (u === nu - 1) { g.moveTo(...Pp(pts[1])); g.lineTo(...Pp(pts[2])); }
        g.stroke(); }) }); }
    // (la chimenea, sobre la cocina: después de las celdas del techo que tiene debajo)
    const ch = [C.W * .2, C.H * .62], h = 10, zc = zr(ch[1] + h) - 2, alto = lomo + 16;
    const dmax = Math.max(...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => E.hondura(W3(0, ch[0] + u * 30, ch[1] + v * 40, 0))));
    cosas.push({ d: dmax + .01, f: con(() => {
      const lados = [[-h, -h], [h, -h], [h, h], [-h, h]].map((q, i, L) => [q, L[(i + 1) % 4]]).sort((A, B) => E.hondura(W3(0, ch[0] + (A[0][0] + A[1][0]) / 2, ch[1] + (A[0][1] + A[1][1]) / 2, zc)) - E.hondura(W3(0, ch[0] + (B[0][0] + B[1][0]) / 2, ch[1] + (B[0][1] + B[1][1]) / 2, zc)));
      for (const [u, v] of lados) poly([W3(0, ch[0] + u[0], ch[1] + u[1], zc), W3(0, ch[0] + v[0], ch[1] + v[1], zc), W3(0, ch[0] + v[0], ch[1] + v[1], alto), W3(0, ch[0] + u[0], ch[1] + u[1], alto)], '#a8503c', COL.borde, 1);
      poly([[-h, -h], [h, -h], [h, h], [-h, h]].map(([u, v]) => W3(0, ch[0] + u, ch[1] + v, alto)), '#6e3a2e', COL.borde, 1); }) });
  }
}
// (¿queda escondido detrás de la casa cerrada? el punto en la pantalla, dentro de la silueta, y más lejos que la casa)
function tapa(C, E, p){
  const z = 2 * C.ALTO + C.H * K7 * .3, pts = [];
  for (const [x, y] of [[0, 0], [C.W, 0], [C.W, C.H], [0, C.H]]) for (const zz of [0, z]) pts.push(E.pantalla([...C.enPlano(0, x, y), zz]));
  const q = E.pantalla(p), xs = pts.map(v => v[0]), ys = pts.map(v => v[1]);
  if (q[0] < Math.min(...xs) || q[0] > Math.max(...xs) || q[1] < Math.min(...ys) || q[1] > Math.max(...ys)) return false;
  // (detrás: más lejos que el punto del contorno de la casa más cercano a él)
  const [px, py] = C.delPlano(p[0], p[1]), cx = Math.max(0, Math.min(C.W, px)), cy = Math.max(0, Math.min(C.H, py));
  return E.hondura(p) < E.hondura([...C.enPlano(0, cx, cy), p[2]]) || (px >= 0 && px <= C.W && py >= 0 && py <= C.H);
}
// (otro amueblado —el del editor, editor.html—, en lugar del de arriba: la misma lista, con lo nuevo adentro)
function usar(lista){ AMUEBLADO.splice(0, AMUEBLADO.length, ...lista.map(m => ({ ...m }))); }
return { crear, dibujar3d, tapa, usar, AMUEBLADO, K7, ALTO, PUERTA, VENTANA, CORTE, COL };
});

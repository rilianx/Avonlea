/* LA ESCENA, COMO EN EL JUEGO: una escena grabada por el motor (tools/mundo/escena.js → tools/cuerpo/escenas/<escena>.js),
   dibujada como el juego original —de arriba y de frente, a lápiz y acuarela—, con su mismo dibujo (src/js, juntado por
   tools/aerea/construir.js en dibujo_original.js): las personas, la cocina de Tejas Verdes con su estufa, su mesa, su
   aparador y su escalera.
   - Una pieza a la vez, como en el juego: la de quien habla (o la de quien acaba de hacer algo). Entre pieza y pieza, por
     sus puertas: la de afuera, la escalera de la cocina, las del vestíbulo. 🏠: las tres piezas juntas.
   - Lo que hace cada una lo dice el motor: adónde va, junto a qué (la estufa, la mesa, el sofá, el armario, la puerta),
     sentada o de pie, qué tiene en la mano, con qué gesto, qué deja en la mesa. Aquí solo se decide dónde se para
     (cada pieza tiene sus sitios: junto a la estufa, las sillas de la mesa…) y por dónde camina (rodeando los muebles).
   - Las líneas van en globos; la narración, arriba.
   ?escena=te; &casa (las tres piezas); &pausa. Para probar: AEREA.irA(segundos), AEREA.estado(). */
'use strict';
const O = ORIGINAL, ES = ESCENAS[0], QS = Object.keys(ES.quienes);
const { T, KIT, blob, ell, line } = O, W = KIT.w, H = KIT.h, MURO = 2.4 * T;
const caja = (x0, y0, x1, y1) => ({ x0, y0, x1, y1 });

// ---------------------------------------------------------------- las piezas
// (dibujar: el fondo; cosas: lo que se dibuja por el pie, con las personas; puertas: hacia cada pieza vecina —en: el
// umbral, adentro; fuera: donde se deja de ver—; sitios: junto a cada cosa; obst: por donde no se camina)
const WIN_SALA = { x: 128 }, ARMARIO = { x: 334, y: 116 }, MESITA = { x: 214, y: 196 }, SOFA_SALA = { x: 92, y: 250 }, SOFA_COC = { x: 86, y: 278 }, MESA_VEST = { x: 64, y: 140 };
const PIEZAS = {
  cocina: {
    nombre: 'la cocina de Tejas Verdes',
    dibujar: (c, t) => { O.drawKitchen(c, t, 0); O.drawStairsUp(c); },
    cosas: c => [{ y: O.KX.aparador.y, d: () => O.drawAparador(c) }, { y: O.KX.fregadero.y, d: () => O.drawFregadero(c) }, { y: O.KX.silla.y - 2, d: () => O.drawSilla(c, O.KX.silla.x, O.KX.silla.y) },
      { y: O.TABLE.y, d: () => { O.drawTable(c); enLaMesa(c, 'cocina'); } }, { y: SOFA_COC.y, d: () => sofa(c, SOFA_COC.x, SOFA_COC.y, 44, '#8a6a9a', '#6a4f7a') }],
    puertas: { afuera: { en: [O.KDOOR.x, H - 20], fuera: [O.KDOOR.x, H + 34] }, escalera: { en: [O.STAIRS.x - 30, O.STAIRS.y + 22], fuera: [O.STAIRS.x - 4, O.STAIRS.y - 6] } },
    sitios: {
      estufa: () => ({ x: O.STOVE.x + 10, y: O.STOVE.y + 22, dir: 0 }),
      mesa: (q, sentada) => sentada ? (q === 'ana' ? { x: O.SEATS.ana[0], y: O.SEATS.ana[1], dir: 2 } : { x: O.SEATS.lynde[0], y: O.SEATS.lynde[1], dir: 2 }) : { x: O.TABLE.x + 80, y: O.TABLE.y - 30, dir: 3 },
      sofa: (q, sentada) => sentada ? { x: SOFA_COC.x, y: SOFA_COC.y - 6, dir: 2 } : { x: SOFA_COC.x + 70, y: SOFA_COC.y - 10, dir: 3 },
      puerta: () => ({ x: O.KDOOR.x, y: H - 34, dir: 2 }),
    },
    libres: [[150, 220], [270, 230], [320, 196], [200, 250]],
    obst: [caja(O.TABLE.x - 64, O.TABLE.y - 32, O.TABLE.x + 64, O.TABLE.y + 8), caja(O.STOVE.x - 36, 0, O.STOVE.x + 36, O.STOVE.y + 8), caja(O.KX.aparador.x - 34, 0, O.KX.aparador.x + 34, O.KX.aparador.y + 6), caja(O.KX.fregadero.x - 32, 0, O.KX.fregadero.x + 32, O.KX.fregadero.y + 6), caja(352, 0, W, O.STAIRS.y - 4), caja(SOFA_COC.x - 50, SOFA_COC.y - 30, SOFA_COC.x + 50, H)],
  },
  escalera: {
    nombre: 'el vestíbulo, al pie de la escalera',
    dibujar: (c, t) => { vestibulo(c, t); O.drawStairsUp(c); },
    cosas: c => [{ y: MESA_VEST.y, d: () => mesita(c, MESA_VEST.x, MESA_VEST.y, true) }],
    puertas: { afuera: { en: [150, MURO + 16], fuera: [150, MURO - 4] }, cocina: { en: [208, H - 20], fuera: [208, H + 34] }, cuarto_de_estar: { en: [W - 28, 232], fuera: [W + 34, 232] } },
    sitios: {},
    libres: [[176, 156], [236, 164], [130, 200], [280, 200]],
    obst: [caja(MESA_VEST.x - 26, MESA_VEST.y - 20, MESA_VEST.x + 26, MESA_VEST.y + 6), caja(352, 0, W, 152)],
  },
  cuarto_de_estar: {
    nombre: 'el cuarto de estar',
    dibujar: (c, t) => cuartoDeEstar(c, t),
    cosas: c => [{ y: ARMARIO.y, d: () => armario(c) }, { y: MESITA.y, d: () => { mesita(c, MESITA.x, MESITA.y, false); enLaMesa(c, 'cuarto_de_estar'); } }, { y: SOFA_SALA.y, d: () => sofa(c, SOFA_SALA.x, SOFA_SALA.y, 50, '#7f9e6e', '#5f7e52') }],
    puertas: { escalera: { en: [28, 214], fuera: [-34, 214] } },
    sitios: {
      ventana: () => ({ x: WIN_SALA.x, y: MURO + 26, dir: 0 }),
      armario: () => ({ x: ARMARIO.x - 4, y: ARMARIO.y + 22, dir: 0 }),
      mesa: (q, sentada) => sentada ? { x: MESITA.x + (q === 'ana' ? -30 : 30), y: MESITA.y - 2, dir: q === 'ana' ? 1 : 3 } : { x: MESITA.x + 44, y: MESITA.y + 10, dir: 3 },
      sofa: (q, sentada) => sentada ? { x: SOFA_SALA.x, y: SOFA_SALA.y - 6, dir: 2 } : { x: SOFA_SALA.x + 76, y: SOFA_SALA.y, dir: 3 },
    },
    libres: [[230, 130], [150, 150], [300, 200], [260, 250]],
    obst: [caja(ARMARIO.x - 36, 0, ARMARIO.x + 36, ARMARIO.y + 6), caja(MESITA.x - 30, MESITA.y - 18, MESITA.x + 30, MESITA.y + 6), caja(SOFA_SALA.x - 58, SOFA_SALA.y - 34, SOFA_SALA.x + 58, H)],
  },
};
const PZ = Object.keys(PIEZAS), ORDEN_CASA = ['cuarto_de_estar', 'escalera', 'cocina'];
const pieza = l => PIEZAS[l] ? l : null;   // (null: afuera —el patio, el camino, la otra casa: no se ven—)
// (de una pieza a otra: las piezas por las que pasa, por sus puertas; 'afuera' cuenta como una más)
function rutaPiezas(de, a){
  const A = a || 'afuera', D = de || 'afuera'; if (A === D) return [D];
  const vecinas = k => k === 'afuera' ? PZ.filter(p => PIEZAS[p].puertas.afuera) : Object.keys(PIEZAS[k].puertas);
  const prev = { [D]: null }, cola = [D];
  while (cola.length) { const k = cola.shift(); if (k === A) break; for (const v of vecinas(k)) if (!(v in prev)) { prev[v] = k; cola.push(v); } }
  const r = [A]; while (prev[r[0]] != null) r.unshift(prev[r[0]]); return r[0] === D ? r : [D, A]; }

// ---------------------------------------------------------------- lo dibujado aquí, con el lápiz del juego
function suelo(c, col, raya){ c.fillStyle = col; c.fillRect(0, 0, W, H); c.strokeStyle = raya; c.lineWidth = 1;
  for (let y = MURO; y < H; y += 14) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); for (let x = (y / 14 % 2) * 40 + 10; x < W; x += 80) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 14); c.stroke(); } } }
function ventana(c, x, w){ blob(c, [[x - w, 12], [x + w, 12], [x + w, 54], [x - w, 54]], '#bfe0ea'); c.strokeStyle = '#7a5536'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, 12); c.lineTo(x, 54); c.moveTo(x - w, 33); c.lineTo(x + w, 33); c.stroke();
  for (const sd of [-1, 1]) blob(c, [[x + sd * (w + 4), 8], [x + sd * (w - 10), 8], [x + sd * (w - 4), 36], [x + sd * (w + 6), 58]], 'rgba(255,252,245,.9)'); }
// (el vestíbulo: papel verde claro, la puerta de entrada en la pared del fondo, una alfombra larga)
function vestibulo(c){
  suelo(c, '#c09466', 'rgba(110,70,40,.33)');
  blob(c, [[0, 0], [W, 0], [W, MURO], [0, MURO]], '#e2e6cc');
  c.fillStyle = 'rgba(120,140,100,.18)'; for (let x = 8; x < W; x += 18) c.fillRect(x, 2, 6, MURO - 4);
  c.fillStyle = '#7a5536'; c.fillRect(0, MURO - 5, W, 5);
  blob(c, [[150 - 22, 6], [150 + 22, 6], [150 + 22, MURO], [150 - 22, MURO]], '#8a5e3c'); blob(c, [[150 - 14, 12], [150 + 14, 12], [150 + 14, 34], [150 - 14, 34]], '#bfe0ea');
  blob(c, [[150 - 16, 40], [150 + 16, 40], [150 + 16, MURO - 4], [150 - 16, MURO - 4]], '#7a4f32', false); ell(c, 150 + 14, 54, 1.8, 1.8, '#d9a441', true);
  blob(c, [[262 - 20, 18], [262 + 20, 18], [262 + 20, 48], [262 - 20, 48]], '#c9a04a'); blob(c, [[262 - 15, 23], [262 + 15, 23], [262 + 15, 43], [262 - 15, 43]], '#9fb8a0');   // (un cuadro)
  ell(c, 196, 196, 92, 34, '#5c7c8a', true); ell(c, 196, 196, 70, 24, '#d9a441'); ell(c, 196, 196, 44, 13, '#b9655a');   // (una alfombra trenzada)
  ell(c, 150, MURO + 22, 30, 9, '#a0613a', true);   // (el felpudo)
  blob(c, [[208 - 18, H], [208 - 18, H - 6], [208 + 18, H - 6], [208 + 18, H]], '#7a4f32');
  blob(c, [[W - 6, 214], [W, 214], [W, 250], [W - 6, 250]], '#7a4f32');
}
// (el cuarto de estar: papel con rositas, la ventana con cortinas de encaje, una alfombra trenzada)
function cuartoDeEstar(c){
  suelo(c, '#b7875a', 'rgba(100,60,35,.35)');
  blob(c, [[0, 0], [W, 0], [W, MURO], [0, MURO]], '#efe2cf');
  for (let x = 10; x < W; x += 20) for (let y = 10 + (x / 20 % 2) * 11; y < MURO - 6; y += 22) ell(c, x, y, 1.8, 1.8, 'rgba(200,120,130,.45)');
  c.fillStyle = '#7a5536'; c.fillRect(0, MURO - 6, W, 6);
  ventana(c, WIN_SALA.x, 32);
  blob(c, [[236 - 16, 16], [236 + 16, 16], [236 + 16, 50], [236 - 16, 50]], '#c9a04a'); ell(c, 236, 33, 9, 12, '#e8cdb2', true);   // (un retrato)
  ell(c, 238, 200, 104, 40, '#7a5a8a', true); ell(c, 238, 200, 80, 29, '#d9a441'); ell(c, 238, 200, 50, 17, '#b9655a');
  blob(c, [[0, 196], [6, 196], [6, 232], [0, 232]], '#7a4f32');
}
function armario(c){
  const { x, y } = ARMARIO; ell(c, x + 4, y + 2, 36, 6, 'rgba(40,25,15,.22)');
  blob(c, [[x - 32, y], [x + 32, y], [x + 32, y - 92], [x - 32, y - 92]], '#7a5536'); blob(c, [[x - 35, y - 92], [x + 35, y - 92], [x + 33, y - 98], [x - 33, y - 98]], '#8a6040');
  blob(c, [[x - 28, y - 88], [x - 1, y - 88], [x - 1, y - 6], [x - 28, y - 6]], '#8a6040'); blob(c, [[x + 1, y - 88], [x + 28, y - 88], [x + 28, y - 6], [x + 1, y - 6]], '#8a6040');
  ell(c, x - 4, y - 46, 1.6, 1.6, '#3a2418'); ell(c, x + 4, y - 46, 1.6, 1.6, '#3a2418');
  if (!botellaFuera()) { blob(c, [[x + 14, y - 98], [x + 19, y - 98], [x + 19, y - 110], [x + 17.5, y - 114], [x + 15.5, y - 114], [x + 14, y - 110]], '#c83a4a'); }   // (la botella de cordial, arriba, mientras no la saquen)
}
function sofa(c, x, y, a, V, VD){
  ell(c, x, y + 4, a + 6, 8, 'rgba(40,25,15,.22)');
  blob(c, [[x - a, y - 22], [x + a, y - 22], [x + a - 4, y - 48], [x - a + 4, y - 48]], V);
  blob(c, [[x - a + 2, y - 2], [x + a - 2, y - 2], [x + a - 2, y - 22], [x - a + 2, y - 22]], VD);
  blob(c, [[x - a + 6, y - 18], [x + a - 6, y - 18], [x + a - 8, y - 28], [x - a + 8, y - 28]], V);
  for (const sd of [-1, 1]) blob(c, [[x + sd * (a - 6), y], [x + sd * (a + 6), y], [x + sd * (a + 6), y - 32], [x + sd * (a - 6), y - 32]], V);
  c.fillStyle = '#5b3a28'; c.fillRect(x - a - 2, y, 4, 4); c.fillRect(x + a - 2, y, 4, 4);
}
function mesita(c, x, y, lampara){
  ell(c, x, y + 2, 26, 6, 'rgba(40,25,15,.22)'); c.fillStyle = '#6a4a30'; c.fillRect(x - 2, y - 22, 4, 22); c.fillRect(x - 12, y - 2, 24, 3);
  ell(c, x, y - 24, 26, 9, '#8a6040', true); ell(c, x, y - 26, 24, 8, '#f6efe0', true);
  if (lampara) { blob(c, [[x - 4, y - 28], [x + 4, y - 28], [x + 3, y - 40], [x - 3, y - 40]], '#d9a441'); ell(c, x, y - 44, 6, 7, 'rgba(255,240,200,.9)', true); }
}
// (lo que quedó en la mesa: lo que el motor dice que se deja —cuadro.queda—)
function enLaMesa(c, pz){
  const M = pz === 'cocina' ? { x: O.TABLE.x, y: O.TABLE.y - 30 } : { x: MESITA.x, y: MESITA.y - 28 };
  MESA[pz]?.forEach((k, i) => cosa(c, k, M.x - 26 + (i % 6) * 11 + (i >= 6 ? 5 : 0), M.y + (i >= 6 ? 5 : 0) + (i % 2) * 2));
}
// (cada cosa, chica, en la mano o en la mesa)
function cosa(c, k, x, y){
  if (k === 'botella') blob(c, [[x - 2.5, y], [x + 2.5, y], [x + 2.5, y - 10], [x + 1, y - 13], [x - 1, y - 13], [x - 2.5, y - 10]], '#c83a4a');
  else if (k === 'vaso') { blob(c, [[x - 2.6, y - 7], [x + 2.6, y - 7], [x + 2, y], [x - 2, y]], 'rgba(235,245,250,.95)'); blob(c, [[x - 2.2, y - 4], [x + 2.2, y - 4], [x + 2, y], [x - 2, y]], 'rgba(200,58,74,.85)', false); }
  else if (k === 'taza') { ell(c, x, y - 2, 3.6, 2.4, '#ffffff', true); line(c, [[x + 3.6, y - 3], [x + 5.6, y - 1]], 'rgba(70,42,26,.7)', 1); }
  else if (k === 'tetera') { ell(c, x, y - 4, 5.5, 4.6, '#9db3bf', true); line(c, [[x + 5, y - 5], [x + 9, y - 8]], 'rgba(70,90,100,.9)', 1.6); }
  else ell(c, x, y - 2, 3, 2.4, '#d9a441', true); }

// ---------------------------------------------------------------- cada persona
const RAPIDO = 54;   // (px por segundo, caminando: en el juego, unos 26 a 40)
const PER = {}, MESA = {};
const botellaFuera = () => QS.some(q => PER[q]?.mano === 'botella') || Object.values(MESA).some(l => l.includes('botella'));
function nueva(q){ return { q, p: { look: q, x: 0, y: 0, dir: 2, walk: 0, moving: false, sit: false, blink: 0 }, pieza: null, visible: false, cola: [], rec: null, mano: null, gesto: null, mira: null, paseo: null, desde: 0, fin: null }; }
// (el camino dentro de una pieza: derecho, o por una esquina del mueble que está en medio)
function cruza(b, a, z){ for (let k = 0; k <= 20; k++) { const x = a[0] + (z[0] - a[0]) * k / 20, y = a[1] + (z[1] - a[1]) * k / 20; if (x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1) return true; } return false; }
function camino(pz, a, z){
  const P = PIEZAS[pz]; if (!P) return [z];
  const b = P.obst.find(b => cruza(b, a, z)); if (!b) return [z];
  const m = 10, esq = [[b.x0 - m, b.y0 - m], [b.x1 + m, b.y0 - m], [b.x0 - m, b.y1 + m], [b.x1 + m, b.y1 + m]].filter(e => e[0] > 6 && e[0] < W - 6 && e[1] > MURO && e[1] < H - 4);
  const ok = esq.filter(e => !P.obst.some(o => cruza(o, a, e) || cruza(o, e, z))).sort((e, f) => Math.hypot(e[0] - a[0], e[1] - a[1]) + Math.hypot(z[0] - e[0], z[1] - e[1]) - Math.hypot(f[0] - a[0], f[1] - a[1]) - Math.hypot(z[0] - f[0], z[1] - f[1]));
  if (ok.length) return [ok[0], z];
  const dos = []; for (const e of esq) for (const f of esq) if (e !== f && !P.obst.some(o => cruza(o, a, e) || cruza(o, e, f) || cruza(o, f, z))) dos.push([e, f]);
  dos.sort((u, v) => largo([a, ...u, z]) - largo([a, ...v, z])); return dos.length ? [...dos[0], z] : [z]; }
const largo = ps => ps.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - ps[i][0], p[1] - ps[i][1]), 0);
// (ir: a una pieza —o afuera—, a un sitio; por las puertas que haga falta; al llegar, sentarse o mirar hacia donde dice)
function ir(P, a, sitio){
  P.cola = []; P.paseo = null;
  if (P.p.sit) { P.p.sit = false; P.p.y += 12; }   // (se levanta: un paso adelante del asiento)
  const ruta = rutaPiezas(P.visible ? P.pieza : null, a);
  let pz = ruta[0], pos = [P.p.x, P.p.y];
  if (!P.visible && ruta.length > 1) {   // (viene de afuera, o de donde no se veía: aparece en la puerta de la primera pieza)
    const sig = ruta[1], d = PIEZAS[sig].puertas[pz === 'afuera' ? 'afuera' : pz] || Object.values(PIEZAS[sig].puertas)[0];
    P.cola.push({ salto: sig, x: d.fuera[0], y: d.fuera[1] }); pos = d.fuera.slice(); pz = sig;
    P.cola.push({ x: d.en[0], y: d.en[1] }); pos = d.en.slice(); ruta.shift(); }
  for (let i = 1; i < ruta.length; i++) {
    const sig = ruta[i], d = PIEZAS[pz]?.puertas[sig];
    if (d) { for (const w of camino(pz, pos, d.en)) P.cola.push({ x: w[0], y: w[1] }); P.cola.push({ x: d.fuera[0], y: d.fuera[1] }); }
    if (sig === 'afuera') { P.cola.push({ salto: null }); pz = 'afuera'; break; }
    const e = PIEZAS[sig].puertas[pz]; P.cola.push({ salto: sig, x: e.fuera[0], y: e.fuera[1] }); P.cola.push({ x: e.en[0], y: e.en[1] }); pos = e.en.slice(); pz = sig; }
  if (pz !== 'afuera' && sitio) { for (const w of camino(pz, pos, [sitio.x, sitio.y])) P.cola.push({ x: w[0], y: w[1] }); }
  P.fin = sitio || null;
  if (!P.cola.length) llegar(P); }
function llegar(P){ const s = P.fin; P.p.moving = false; if (!s) return; if (s.dir != null) P.p.dir = s.dir; if (s.sentada) { P.p.sit = true; P.p.x = s.x; P.p.y = s.y; } if (s.paseo) P.paseo = { a: [s.x, s.y], b: s.paseo, i: 0 }; P.fin = null; }
function caminar(P, dt){
  if (!P.cola.length) { if (P.paseo && !P.p.sit) pasear(P); else P.p.moving = false; return; }
  const w = P.cola[0];
  if ('salto' in w) { P.cola.shift(); if (w.salto == null) { P.visible = false; P.pieza = null; } else { P.pieza = w.salto; P.visible = true; P.p.x = w.x; P.p.y = w.y; } return caminar(P, 0); }
  const dx = w.x - P.p.x, dy = w.y - P.p.y, d = Math.hypot(dx, dy), v = RAPIDO * dt;
  P.p.moving = true;
  if (Math.abs(dx) > Math.abs(dy)) P.p.dir = dx > 0 ? 1 : 3; else P.p.dir = dy > 0 ? 2 : 0;
  if (d <= v) { P.p.x = w.x; P.p.y = w.y; P.cola.shift(); P.p.walk += d / 30; if (!P.cola.length) llegar(P); return; }
  P.p.x += dx / d * v; P.p.y += dy / d * v; P.p.walk += v / 30; }
function pasear(P){ const S = P.paseo; S.i = 1 - S.i; const z = S.i ? S.b : S.a; for (const w of camino(P.pieza, [P.p.x, P.p.y], z)) P.cola.push({ x: w[0], y: w[1] }); P.fin = { dir: S.i ? 2 : 0 }; }
// (dónde se para: el sitio de lo que hace, en esa pieza; si no hace nada en particular, donde está o en un sitio libre)
function sitioDe(P, r){
  const pz = pieza(r.lugar), S = PIEZAS[pz], sentada = r.cuadro?.postura === 'sentada';
  if (!S) return null;
  const f = r.junto_a && S.sitios[r.junto_a];
  if (f) { const s = { ...f(P.q, sentada) }; if (sentada) s.sentada = true; if (r.cuadro?.gesto === 'pasearse_nerviosa') s.paseo = [s.x + 110, s.y + 70]; return s; }
  if (P.visible && P.pieza === pz && !P.cola.length) return { x: P.p.x, y: P.p.y, dir: P.p.dir };
  const otros = QS.filter(o => o !== P.q && PER[o].visible && PER[o].pieza === pz).map(o => PER[o].p);
  const l = S.libres.find(([x, y]) => otros.every(o => Math.hypot(o.x - x, o.y - y) > 40)) || S.libres[0];
  return { x: l[0], y: l[1], dir: 2 }; }
function hacer(P, r, sig){
  const ant = P.rec; P.rec = r; P.desde = R.t;
  if (ant?.cuadro?.queda && !ant.va && !(ant.que === r.que && ant.lugar === r.lugar)) { const pz = pieza(ant.lugar); if (pz && ant.junto_a === 'mesa') (MESA[pz] ||= []).push(...ant.cuadro.queda); }   // (lo que dejó en la mesa, al terminar)
  P.mano = r.cuadro?.mano || null; P.gesto = r.cuadro?.gesto || null; P.mira = r.cuadro?.mira || null;
  if (P.mano && MESA[pieza(r.lugar)]) { const l = MESA[pieza(r.lugar)], i = l.lastIndexOf(P.mano); if (i >= 0 && r.que !== ant?.que && /tomar|servirse|beber/.test(r.que || '')) l.splice(i, 1); }   // (lo toma de la mesa)
  if (r.va) {   // (de camino: adonde va —si es una pieza, a su sitio del registro que sigue—)
    const a = pieza(r.va.a); if (!a && !P.visible) return;
    const s = a && sig && !sig.va && pieza(sig.lugar) === a ? sitioDe({ ...P, visible: false }, sig) : a ? sitioDe({ ...P, visible: false }, { lugar: a }) : null;
    return ir(P, a, s); }
  const pz = pieza(r.lugar); if (!pz) { if (P.visible) ir(P, null, null); return; }
  const s = sitioDe(P, r);
  if (!P.visible) { P.pieza = pz; P.visible = true; P.p.x = s.x; P.p.y = s.y; P.cola = []; P.fin = s; llegar(P); return; }   // (al empezar, ya está ahí)
  ir(P, pz, s); }
const ocupada = P => P.cola.length > 0 && !P.paseo;

// ---------------------------------------------------------------- el tiempo: los pasos del motor, de a grupos
/* (lo de un mismo instante del motor, junto. El siguiente grupo empieza cuando terminaron las líneas que se están
   diciendo, quienes hacen algo en él llegaron adonde iban, y pasó un poco —lo que pasa en el motor entre uno y otro,
   hasta TOPE segundos—. Un salto largo del motor sin nadie que hable es una elipsis: un fundido, y cada una ya donde iba) */
const TOPE = 3, ELIPSIS = 40, PACIENCIA = 25, leer = d => 1.6 + d.length * .055;
const GRUPOS = []; for (const p of ES.pasos) { const u = GRUPOS[GRUPOS.length - 1]; if (u && u.s === p.s) u.pasos.push(p); else GRUPOS.push({ s: p.s, pasos: [p] }); }
const R = { t: 0, i: 0, voz: 0, hold: 0, globos: [], fundido: -9, fin: false, s: 0, elipsis: false, foco: null };
function empezar(k){
  const G = GRUPOS[k], sigG = GRUPOS[k + 1]; R.s = G.s;
  for (const p of G.pasos) {
    if (p.dice) { const desde = Math.max(R.t, R.voz); R.voz = desde + leer(p.dice); R.globos.push({ q: p.q, dice: p.dice, desde, hasta: R.voz }); continue; }
    const P = PER[p.q]; if (!P) continue; R.foco = p.q;
    hacer(P, p, ES.pasos.find(x => x.q === p.q && !x.dice && x.s > p.s)); }
  const gap = sigG ? sigG.s - G.s : 0;
  if (sigG && gap > ELIPSIS && !G.pasos.some(p => p.dice)) R.elipsis = true;
  R.hold = R.t + Math.min(gap, TOPE); }
function puedeSeguir(){
  const G = GRUPOS[R.i]; if (!G || R.t < R.voz || R.t < R.hold) return false;
  if (R.elipsis) { R.elipsis = false; R.fundido = R.t; for (const P of Object.values(PER)) { let n = 0; while (P.cola.length && n++ < 99) caminar(P, 99); } return true; }
  return G.pasos.every(p => !PER[p.q] || !ocupada(PER[p.q]) || R.t - PER[p.q].desde > PACIENCIA); }
function avanzar(dt){
  if (R.fin) return; R.t += dt;
  for (const P of Object.values(PER)) caminar(P, dt);
  while (R.i < GRUPOS.length && (R.i === 0 || puedeSeguir())) empezar(R.i++);
  if (R.i >= GRUPOS.length && R.t > R.voz + 3 && !Object.values(PER).some(ocupada)) R.fin = true;
  R.globos = R.globos.filter(g => g.hasta > R.t); }
function reiniciar(){ Object.assign(R, { t: 0, i: 0, voz: 0, hold: 0, globos: [], fundido: -9, fin: false, s: 0, elipsis: false, foco: null }); for (const k in MESA) delete MESA[k]; for (const q of QS) PER[q] = nueva(q); }
function irA(t){ if (t < R.t) reiniciar(); while (R.t < t && !R.fin) avanzar(Math.min(.05, t - R.t)); }
reiniciar();

// ---------------------------------------------------------------- el dibujo
const cv = document.getElementById('cv'), g = cv.getContext('2d');
const qs = new URLSearchParams(location.search);
let VISTA = qs.has('casa') ? 'casa' : 'una', VEL = 1, PAUSA = qs.has('pausa'), MOSTRADA = null, CAMBIO = -9, ELIPSIS_VISTA = -9;   // (los fundidos van en tiempo de verdad: en pausa no se quedan a oscuras)
const hablando = q => R.globos.some(b => b.q === q && b.desde <= R.t);
// (la pieza que se ve: la de quien habla; si no, la de quien hizo algo último; si no se ve, la que había)
function piezaVista(){
  const b = [...R.globos].reverse().find(b => b.q !== 'narra' && b.desde <= R.t && PER[b.q]?.visible);
  const q = b?.q || (R.foco && PER[R.foco]?.visible ? R.foco : null);
  const pz = q ? PER[q].pieza : null, hay = k => QS.some(q => PER[q].visible && PER[q].pieza === k);
  return pz || (MOSTRADA && hay(MOSTRADA) ? MOSTRADA : null) || QS.map(q => PER[q]).find(P => P.visible)?.pieza || MOSTRADA || 'cocina'; }
function dibujarPersona(c, P, t){
  const p = P.p, ges = P.gesto || '', mareada = /marea|caer/.test(ges);
  const dx = mareada ? Math.sin(t * 2.6) * 2.2 : 0, alto = /buscar/.test(ges) && !p.moving ? Math.abs(Math.sin(t * 2)) * 3 : 0;
  const q = { ...p, x: p.x + dx, y: p.y - alto }, base = p.sit ? 9 : 0;
  // (mira a quien le dice el motor, si está de pie y quieta en la misma pieza)
  if (P.mira && PER[P.mira]?.visible && PER[P.mira].pieza === P.pieza && !p.moving && !p.sit) { const o = PER[P.mira].p, ox = o.x - p.x, oy = o.y - p.y; q.dir = Math.abs(ox) > Math.abs(oy) ? (ox > 0 ? 1 : 3) : (oy > 0 ? 2 : 0); }
  const atras = q.dir === 0, lado = q.dir === 3 ? -1 : 1;
  const enMano = () => { if (!P.mano) return; const bebe = /beb|tomar/.test(ges) && !hablando(P.q) ? Math.max(0, Math.sin(t * 1.7)) : 0;
    const hx = q.x + lado * (atras ? 6 : 8) - lado * bebe * 6, hy = q.y - 10 + base - bebe * 14;
    cosa(c, P.mano, hx, hy);
    if (/servir/.test(ges) && !p.moving) { const k = (Math.sin(t * 2.4) + 1) / 2; line(c, [[hx + lado * 2, hy - 8], [hx + lado * 7, hy + 2 + k * 3]], 'rgba(200,58,74,.75)', 1.4, 9); } };
  if (atras) enMano();
  O.drawPerson(c, q, t); p.blink = q.blink; p._fx = q._fx; p._fy = q._fy; p._fd = q._fd; p.dir8 = q.dir8; p.flick = q.flick; p._bstill = q._bstill; p._bwait = q._bwait; p._bw = q._bw; p.braidBack = q.braidBack;
  if (!atras) enMano();
  if (mareada || P.rec?.cuadro?.cara === 'mareada') { const cx = q.x, cy = q.y - 58 + base; c.strokeStyle = 'rgba(70,42,26,.7)'; c.lineWidth = 1; c.beginPath(); for (let k = 0; k < 26; k++) { const a = k * .5 + t * 4, r = 1 + k * .25; k ? c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r * .55) : c.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r * .55); } c.stroke(); }
}
function dibujarPieza(c, pz, t){
  const S = PIEZAS[pz]; O.cocinando(pz === 'cocina' && QS.some(q => PER[q].pieza === 'cocina' && /tetera|hacer_te|poner/.test(PER[q].gesto || '')));
  S.dibujar(c, t);
  const L = S.cosas(c);
  for (const q of QS) { const P = PER[q]; if (P.visible && P.pieza === pz) L.push({ y: P.p.y + (P.p.sit ? 6 : 0), d: () => dibujarPersona(c, P, t) }); }
  L.sort((a, b) => a.y - b.y).forEach(o => o.d()); }
// (un globo, en pantalla, sobre la cabeza: como en el juego)
function globo(x, y, texto, ancho){
  g.font = '14px Georgia, serif'; const pal = texto.split(' '), ls = []; let l = '';
  for (const w of pal) { const n = l ? l + ' ' + w : w; if (g.measureText(n).width > ancho && l) { ls.push(l); l = w; } else l = n; } if (l) ls.push(l);
  const w = Math.max(...ls.map(s => g.measureText(s).width)) + 16, h = ls.length * 18 + 10;
  let bx = Math.max(6, Math.min(cv.width - w - 6, x - w / 2)); const by = Math.max(56, y - h - 10);
  g.fillStyle = '#fffdf6'; g.strokeStyle = 'rgba(70,42,26,.6)'; g.lineWidth = 1.2;
  g.beginPath(); g.roundRect(bx, by, w, h, 7); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(x - 6, by + h - .5); g.lineTo(x, by + h + 8); g.lineTo(x + 6, by + h - .5); g.fill(); g.beginPath(); g.moveTo(x - 6, by + h); g.lineTo(x, by + h + 8); g.lineTo(x + 6, by + h); g.stroke();
  g.fillStyle = '#3a2414'; g.textAlign = 'center'; g.textBaseline = 'top'; ls.forEach((s, i) => g.fillText(s, bx + w / 2, by + 6 + i * 18)); }
let ultimo = performance.now(), VISTO_FUNDIDO = -9;
function cuadro(ahora){
  const dt = Math.min(.1, (ahora - ultimo) / 1000); ultimo = ahora;
  if (!PAUSA) avanzar(dt * VEL);
  const t = R.t, dpr = window.devicePixelRatio || 1, CW = cv.clientWidth, CH = cv.clientHeight;
  if (cv.width !== Math.round(CW * dpr)) { cv.width = Math.round(CW * dpr); cv.height = Math.round(CH * dpr); }
  O.hervir(Math.floor(t * 4) % 3);
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#2a1d14'; g.fillRect(0, 0, cv.width, cv.height);
  const arriba = 52 * dpr, abajo = 56 * dpr, piezas = VISTA === 'casa' ? ORDEN_CASA : [piezaVista()];
  if (VISTA === 'una' && piezas[0] !== MOSTRADA) { if (MOSTRADA && !PAUSA) CAMBIO = ahora; MOSTRADA = piezas[0]; }
  if (R.fundido !== VISTO_FUNDIDO) { VISTO_FUNDIDO = R.fundido; if (!PAUSA) ELIPSIS_VISTA = ahora; }
  const sep = 14, AW = piezas.length * W + (piezas.length - 1) * sep, k = Math.min(cv.width / (AW + 20), (cv.height - arriba - abajo) / (H + 10));
  const ox = (cv.width - AW * k) / 2, oy = arriba + (cv.height - arriba - abajo - H * k) / 2, donde = {};
  piezas.forEach((pz, i) => {
    const x0 = ox + i * (W + sep) * k; g.setTransform(k, 0, 0, k, x0, oy);
    g.save(); g.beginPath(); g.rect(0, 0, W, H); g.clip(); dibujarPieza(g, pz, t); g.restore();
    g.fillStyle = g.createPattern(O.paper, 'repeat'); g.globalAlpha = .9; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
    for (const q of QS) { const P = PER[q]; if (P.visible && P.pieza === pz) donde[q] = [x0 + P.p.x * k, oy + (P.p.y - (P.p.sit ? 52 : 60)) * k]; }
    if (VISTA === 'casa') { g.setTransform(1, 0, 0, 1, 0, 0); g.font = `${13 * dpr}px Georgia`; g.fillStyle = '#f6efdf'; g.textAlign = 'left'; g.textBaseline = 'bottom'; g.fillText(PIEZAS[pz].nombre, x0, oy - 4 * dpr); } });
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  // (los globos: lo último que dijo cada una que se ve)
  for (const b of R.globos) { if (b.q === 'narra' || b.desde > t || !donde[b.q] || R.globos.some(o => o.q === b.q && o.desde <= t && o.desde > b.desde)) continue; globo(donde[b.q][0] / dpr, donde[b.q][1] / dpr, b.dice, VISTA === 'casa' ? 150 : 230); }
  // (al cambiar de pieza, un fundido corto; en una elipsis, más largo)
  const fu = Math.max(1 - (ahora - CAMBIO) / 350, 1 - (ahora - ELIPSIS_VISTA) / 900); if (fu > 0) { g.fillStyle = `rgba(20,12,8,${Math.min(1, fu)})`; g.fillRect(0, 0, CW, CH); }
  // (la narración, la pieza, la hora, lo que hace cada una)
  const nr = [...R.globos].reverse().find(b => b.q === 'narra' && b.desde <= t), N = document.getElementById('narra');
  N.style.display = nr ? 'block' : 'none'; if (nr) N.textContent = '✨ ' + nr.dice;
  document.getElementById('donde').textContent = VISTA === 'casa' ? 'Tejas Verdes' : 'Tejas Verdes · ' + PIEZAS[MOSTRADA].nombre;
  const [h, m] = String(ES.hora ?? 15).split(':').map(Number), tot = h * 60 + (m || 0) + R.s / 60;
  document.getElementById('reloj').textContent = `${String(Math.floor(tot / 60) % 24).padStart(2, '0')}:${String(Math.floor(tot % 60)).padStart(2, '0')}`;
  const nom = l => ES.lugares?.[l]?.nombre || PIEZAS[l]?.nombre || l;
  document.getElementById('quehacen').innerHTML = QS.map(q => { const P = PER[q], r = P.rec; return `<b>${ES.quienes[q]}</b>: ${!r ? '' : r.va ? 'va a ' + nom(r.va.a) : nom(r.lugar) + (r.que ? ' · ' + r.que.replace(/_/g, ' ') : '') + (P.mano ? ' · con ' + P.mano : '')}${P.visible ? '' : ' <i>(no se ve)</i>'}`; }).join('<br>');
  if (!arrastra) document.getElementById('tiempo').value = Math.round(Math.min(1, R.i / GRUPOS.length) * 1000);
  requestAnimationFrame(cuadro); }

// ---------------------------------------------------------------- los botones
const bP = document.getElementById('bPausa'), bV = document.getElementById('bVel'), bVi = document.getElementById('bVista'), rg = document.getElementById('tiempo');
const ponP = () => { bP.textContent = PAUSA ? '▶' : '⏸'; }, ponVi = () => { bVi.textContent = VISTA === 'casa' ? '🏠 las tres piezas' : '🏠 una pieza'; }; ponP(); ponVi();
bP.onclick = () => { PAUSA = !PAUSA; ponP(); };
bV.onclick = () => { VEL = VEL === 1 ? 2 : VEL === 2 ? 4 : 1; bV.textContent = '×' + VEL; };
bVi.onclick = () => { VISTA = VISTA === 'casa' ? 'una' : 'casa'; ponVi(); };
document.getElementById('bQue').onclick = () => document.getElementById('quehacen').classList.toggle('oculto');
let arrastra = false;
rg.oninput = () => { arrastra = true; const k = Math.floor(rg.value / 1000 * GRUPOS.length); reiniciar(); while (R.i < k && !R.fin) avanzar(.1); };
rg.onchange = () => { arrastra = false; };
window.AEREA = { irA, reiniciar, avanzar, R, PER, MESA, GRUPOS, pausar: v => { PAUSA = v; ponP(); }, vista: v => { VISTA = v; ponVi(); },
  estado: () => QS.map(q => ({ q, pieza: PER[q].pieza, x: Math.round(PER[q].p.x), y: Math.round(PER[q].p.y), visible: PER[q].visible, sentada: PER[q].p.sit, mano: PER[q].mano, que: PER[q].rec?.que })) };
requestAnimationFrame(cuadro);

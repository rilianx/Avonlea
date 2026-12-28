/* LAS PIEZAS DE TEJAS VERDES, como en el juego: la cocina original (dibujo_original.js) y el vestíbulo y el cuarto de
   estar dibujados con el mismo lápiz; sus puertas, sus sitios (junto a la estufa, las sillas de la mesa…), por dónde no
   se camina, y el camino dentro de una pieza (rodeando los muebles). Las usan aerea.html (la escena del motor) y
   jugar.html (el playground). Lo que cambia —qué quedó en la mesa, si la botella ya salió del armario— va en
   ESTADO_PIEZAS, que cada página llena. */
'use strict';
const O = ORIGINAL;
const ESTADO_PIEZAS = { mesa: {}, botellaFuera: () => false };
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
  if (!ESTADO_PIEZAS.botellaFuera()) { blob(c, [[x + 14, y - 98], [x + 19, y - 98], [x + 19, y - 110], [x + 17.5, y - 114], [x + 15.5, y - 114], [x + 14, y - 110]], '#c83a4a'); }   // (la botella de cordial, arriba, mientras no la saquen)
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
  ESTADO_PIEZAS.mesa[pz]?.forEach((k, i) => cosa(c, k, M.x - 26 + (i % 6) * 11 + (i >= 6 ? 5 : 0), M.y + (i >= 6 ? 5 : 0) + (i % 2) * 2));
}
// (cada cosa, chica, en la mano o en la mesa)
function cosa(c, k, x, y){
  if (k === 'botella') blob(c, [[x - 2.5, y], [x + 2.5, y], [x + 2.5, y - 10], [x + 1, y - 13], [x - 1, y - 13], [x - 2.5, y - 10]], '#c83a4a');
  else if (k === 'vaso') { blob(c, [[x - 2.6, y - 7], [x + 2.6, y - 7], [x + 2, y], [x - 2, y]], 'rgba(235,245,250,.95)'); blob(c, [[x - 2.2, y - 4], [x + 2.2, y - 4], [x + 2, y], [x - 2, y]], 'rgba(200,58,74,.85)', false); }
  else if (k === 'taza') { ell(c, x, y - 2, 3.6, 2.4, '#ffffff', true); line(c, [[x + 3.6, y - 3], [x + 5.6, y - 1]], 'rgba(70,42,26,.7)', 1); }
  else if (k === 'tetera') { ell(c, x, y - 4, 5.5, 4.6, '#9db3bf', true); line(c, [[x + 5, y - 5], [x + 9, y - 8]], 'rgba(70,90,100,.9)', 1.6); }
  else ell(c, x, y - 2, 3, 2.4, '#d9a441', true); }


// ---------------------------------------------------------------- el camino dentro de una pieza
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

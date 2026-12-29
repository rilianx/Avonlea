/* LAS PIEZAS DE TEJAS VERDES, en 2D: los mismos muebles del 3D (tools/cuerpo: casa.js, AMUEBLADO, dibujados por dibujo.js),
   vistos por la cámara con que se ven las personas, y con sus medidas: un punto del 3D es un punto de aquí. Cada mueble se
   pinta una vez y queda guardado como una foto (fotoMueble). Las piezas son las del plano, más anchas que en el plano
   —que se pueda caminar entre los muebles—; las paredes, con el papel, el friso y el piso del 3D.
   Cada pieza: sus puertas, sus sitios (junto a la estufa, las sillas de la mesa…), por dónde no se camina, y el camino
   dentro de ella (rodeando los muebles). Las usan aerea.html (la escena del motor) y jugar.html (el playground). Lo que
   cambia —qué quedó en la mesa, si la botella ya salió del armario, lo que un gesto le hace a un mueble— va en
   ESTADO_PIEZAS, que cada página llena. */
'use strict';
const O = ORIGINAL;
const ESTADO_PIEZAS = { mesa: {}, botellaFuera: () => false, armario: { abierto: 0, banquito: 'antes' }, alto: () => 26, escala: () => 1, res: null, gesto: () => null, platos: () => [], cosas: (pz, m) => m.id === 'alacena' ? Agarres.LOZA.map(([c, p]) => [...p, c, 0]) : [], entrada: () => null };
const { blob, ell, line } = O, W = 300, H = 208, MURO = 78;
const caja = (x0, y0, x1, y1) => ({ x0, y0, x1, y1 });

// ---------------------------------------------------------------- los muebles
// (uno del 3D, puesto en una pieza: en: dónde, aquí; giro: hacia dónde mira —si no se dice, como en el 3D—)
const mu = (lugar, id, x, y, cambios = {}) => { const m = Casa.AMUEBLADO.find(m => m.lugar === lugar && m.id === id); return { giro: 0, ...m, ...cambios, x, y }; };
const EN_PARED = new Set(['ventana', 'estante', 'espejo']), PLANO_ = Math.sin(26 * Math.PI / 180);
// (lo que ocupa en el suelo: medio ancho y medio fondo, aquí)
function huella(m){
  const p = { estufa: [6, 8], mesa: [m.ma, m.mb], caja: [m.a / 2, m.b / 2], silla: [6, 6], sofa: [(m.largo || 46) / 2, 9], cama: [12, (m.largo || 50) / 2], fregadero: [12, 6], mantequera: [5, 5], lavatorio: [6, 5] }[m.cosa]; if (!p) return null;
  const [a, b] = Math.abs(m.giro) % 180 === 90 ? [p[1], p[0]] : p; return [a, b * PLANO_]; }
const FOTOS_M = new Map(), CAJA_M = [84, 100, 34];   // (la foto: a cada lado, arriba y abajo de donde está)
function fotoMueble(c, m, clave, ob, t){
  const alto = ESTADO_PIEZAS.alto(), esc = ESTADO_PIEZAS.escala(), res = ESTADO_PIEZAS.res || Math.min(10, Math.max(1, Math.round(c.getTransform().a * 2) / 2)), k = [res, alto, esc, JSON.stringify(ob), t].join('|'), [lx, ar, ab] = CAJA_M;
  let f = FOTOS_M.get(clave); if (!f) FOTOS_M.set(clave, f = document.createElement('canvas'));
  if (f.k !== k) { f.k = k; f.width = Math.ceil(2 * lx * res); f.height = Math.ceil((ar + ab) * res);
    Esqueleto.ponerCamara(alto, 0); Dibujo.mueble(f.getContext('2d'), { ...ob, en: [0, 0, 0] }, { x: lx * res, y: ar * res, s: esc * res, t }); }
  c.drawImage(f, m.x - lx, m.y - ar, 2 * lx, ar + ab); }
// (lo que un gesto le hace a la estufa —la puerta, el fuego— o al armario —las puertas, la botella—: objetos, los del gesto)
function cambioDeGesto(objetos, m){
  if (m.cosa === 'banquito') return objetos?.some(o => o.cosa === 'banquito') ? { oculto: true } : null;   // (el que usa el gesto va con ella)
  if (m.cosa !== 'estufa' && !m.puertas) return null; const o = objetos?.find(o => o.cosa === m.cosa && !!o.puertas === !!m.puertas), r = (v, n) => Math.round((v || 0) * n) / n;
  return !o ? null : m.puertas ? { abierto: r(o.abierto, 10), ...(o.botella === false ? { botella: false } : {}) } : { abierta: r(o.abierta, 10), aviva: r(o.aviva, 5) }; }
const DE_MESA = new Set(['botella', 'vaso', 'taza', 'taza_vacia', 'tetera']);   // (las que el 3D sabe poner sobre una mesa; las otras, dibujadas aquí)
// (el banquito del armario: a un lado, o arrimado, como lo dejó quien lo usó)
const sitioBanquito = () => { const [a, b] = Gestos.SITIOS_BANQUITO[ESTADO_PIEZAS.armario.banquito], A = PIEZAS.cuarto_de_estar.muebles.find(m => m.puertas); return { x: A.x + a, y: A.y - b * PLANO_ }; };
function dibujarMueble(c, pz, m, t){
  if (m.cosa === 'banquito') { if (ESTADO_PIEZAS.gesto(pz, m)) return; m = { ...m, ...sitioBanquito() }; }
  const { x, y, lugar, id, piso, en, frente, lejos, sentar, ...ob } = m, cambia = ESTADO_PIEZAS.gesto(pz, m) || {}, h = huella(m); let vivo = 0, otras = [];
  if (h && !EN_PARED.has(m.cosa) && m.cosa !== 'silla') ell(c, x + 2, y + 2, h[0] + 3, h[1] + 3, 'rgba(40,25,15,.2)');
  if (m.cosa === 'estufa') vivo = Math.floor(t * 6) / 6;   // (el fuego y el vapor)
  if (m.puertas) { ob.botella = !ESTADO_PIEZAS.botellaFuera(); ob.abierto = ESTADO_PIEZAS.armario.abierto; }
  { const L = ESTADO_PIEZAS.cosas(pz, m); ob.cosas = L.filter(q => DE_MESA.has(q[2])); otras = L.filter(q => !DE_MESA.has(q[2])); }   // (lo que hay encima, en las medidas del 3D: a lo largo, hacia el fondo)
  if (m.come) ob.platos = ESTADO_PIEZAS.platos(pz, m);
  fotoMueble(c, m, pz + '|' + (id || m.cosa) + '|' + x, { ...ob, ...cambia }, vivo);
  for (const [a, b, q] of otras) (ESTADO_PIEZAS.cosa || cosa)(c, q, x + a * ESTADO_PIEZAS.escala(), y - b * PLANO_ * ESTADO_PIEZAS.escala() - m.alto * .9); }

// ---------------------------------------------------------------- las piezas
// (dibujar: el fondo; cosas: lo que se dibuja por el pie, con las personas; puertas: hacia cada pieza vecina —en: el
// umbral, adentro; fuera: donde se deja de ver—; sitios: junto a cada cosa; obst: por donde no se camina)
const PUERTA_N = x => ({ en: [x, MURO + 14], fuera: [x, MURO - 4], muro: 'n' }), PUERTA_S = x => ({ en: [x, H - 14], fuera: [x, H + 34], muro: 's' });
const PUERTA_O = y => ({ en: [16, y], fuera: [-34, y], muro: 'o' }), PUERTA_E = y => ({ en: [W - 16, y], fuera: [W + 34, y], muro: 'e' });
const ESC_DX = W - 416, ESCALON = { en: [O.STAIRS.x - 32 + ESC_DX, O.STAIRS.y + 24], fuera: [O.STAIRS.x - 6 + ESC_DX, O.STAIRS.y - 4], muro: null }, OBST_ESC = caja(352 + ESC_DX, 0, W, 150);
// (los asientos: el de una silla o un sofá mira hacia donde mira el mueble —la silla, al revés de su respaldo—)
const sentarse = (x, y, dir, desde, alto) => ({ x, y, dir, desde, alto });   // (alto: el del asiento; si no, el de una silla)
function hacerPieza(nombre, P){
  const S = { nombre, sitios: {}, libres: [[150, 176], [110, 182], [200, 182], [150, 120]], piso: 0, ...P };
  S.obst = [...(P.obst || []), ...S.muebles.map(m => { const h = huella(m); if (!h || m.cosa === 'silla') return null; return m.y - h[1] < MURO + 18 ? caja(m.x - h[0], 0, m.x + h[0], m.y + h[1]) : caja(m.x - h[0], m.y - h[1], m.x + h[0], m.y + h[1]); }).filter(Boolean)];
  S.dibujar = (c, t) => { (S.fondo || fondo)(c, S); if (S.puertas.afuera?.calle) entrada(c, S.puertas.afuera, ESTADO_PIEZAS.entrada(S.id)); if (S.extra) S.extra(c, t); for (const m of S.muebles) if (EN_PARED.has(m.cosa) || m.cosa === 'alfombra') { if (m.cosa === 'ventana') vidrio(c, m.x); dibujarMueble(c, S.id, m, t); } };
  S.cosas = (c, t = 0) => S.muebles.filter(m => !EN_PARED.has(m.cosa) && m.cosa !== 'alfombra').map(m => ({ y: m.cosa === 'banquito' ? sitioBanquito().y : m.y + (m.cosa === 'silla' ? -1 : m.cosa === 'sofa' || m.cosa === 'cama' ? -8 : 0), d: () => dibujarMueble(c, S.id, m, t) }));
  return S; }
const silla = (lugar, id, x, y, giro) => mu(lugar, id, x, y, { giro });
// (junto a una cama: sentarse en el borde, o acostarse —subida: el alto del colchón—)
const cama = (x, y, m) => (q, sentada, post) => post === 'acostada' ? { x, y: y + 1, dir: 2, desde: [x + 24, y + 8], sube: m.alto * .9 } : sentada ? sentarse(x + 8, y + 4, 1, [x + 24, y + 6], m.alto + 1) : { x: x + 22, y: y + 6, dir: 3 };
const PIEZAS = {
  cocina: hacerPieza('la cocina de Tejas Verdes', {
    muebles: [mu('cocina', 'estufa', 112, 87), mu('cocina', 'ventana_este', 163, MURO, { giro: 0 }), mu('cocina', 'alacena', 264, 83), mu('cocina', 'repisas', 264, MURO),
      mu('cocina', 'fregadero', 14, 136), mu('cocina', 'mantequera', 18, 172), mu('cocina', 'mesa', 150, 146, { come: true, ma: 22 }),
      silla('cocina', 'silla_matthew', 139, 160, 90), silla('cocina', 'silla_marilla', 161, 160, 90), silla('cocina', 'silla', 116, 146, 0), silla('cocina', 'silla_ana', 184, 146, 180),
      mu('cocina', 'sofa', 286, 166), mu('cocina', 'alfombra', 150, 188)],
    puertas: { escalera: PUERTA_N(40), despensa: PUERTA_N(216), afuera: PUERTA_S(150) },
    alLado: { x: 163, y: 133.5, dir: 2 },   // (de pie, al lado de la visita: servirle, ponerle su vaso)
    sitios: {
      estufa: () => ({ x: 112, y: 95, dir: 0 }), fregadero: () => ({ x: 28, y: 137, dir: 3 }), alacena: () => ({ x: 264, y: 90, dir: 0 }),
      mesa: (q, sentada) => sentada ? (q === 'ana' ? sentarse(118, 146, 1, [109, 156]) : sentarse(182, 146, 3, [191, 156])) : { x: 150, y: 133.5, dir: 2 },   // (sentadas: en las cabeceras, frente a frente; la de visita, a la izquierda de quien sirve de pie: del lado de la mano con que da el vaso)
      sofa: (q, sentada) => sentada ? sentarse(283, q === 'ana' ? 170 : 163, 3, [262, 168], 12.5) : { x: 260, y: 176, dir: 1 },
      puerta: () => ({ x: 150, y: H - 16, dir: 2 }),
    },
    obst: [caja(131, 154, 169, 164)],   // (las sillas de este lado; del otro no hay: ahí se para quien pone la mesa)
    libres: [[80, 180], [220, 180], [70, 125], [230, 130]] }),
  escalera: hacerPieza('el vestíbulo, al pie de la escalera', {
    muebles: [mu('escalera', 'mesa', 20, 100), mu('cocina', 'alfombra', 110, 104, { a: 20, b: 14 })],
    extra: c => { c.translate(ESC_DX, 0); O.drawStairsUp(c); c.translate(-ESC_DX, 0); cuadroPared(c, 190); },
    puertas: { afuera: { ...PUERTA_N(110), calle: true }, cocina: PUERTA_S(90), cuarto_de_estar: PUERTA_E(182), sala: PUERTA_O(130), pieza_matthew: PUERTA_O(184), pasillo: ESCALON },
    sitios: { puerta: () => ({ x: 147, y: MURO + 14, dir: 3 }), umbral: () => ({ x: 110, y: MURO + 1, dir: 1, umbral: true }) },   // (quien abre, al lado; quien llega, afuera)
    libres: [[130, 156], [180, 170], [90, 180], [200, 184]], obst: [OBST_ESC] }),
  cuarto_de_estar: hacerPieza('el cuarto de estar', {
    muebles: [mu('cuarto_de_estar', 'ventana', 110, MURO), mu('cuarto_de_estar', 'armario', 226, 87, { giro: 0 }), mu('cuarto_de_estar', 'banquito', 242, 99, { giro: 0 }), mu('cuarto_de_estar', 'sillon', 34, 98),
      mu('cuarto_de_estar', 'alfombra', 150, 152, { giro: 0, a: 66, b: 60 }), mu('cuarto_de_estar', 'mesa', 150, 148, { come: true }), silla('cuarto_de_estar', 'silla_ana', 125, 148, 0), silla('cuarto_de_estar', 'silla_visita', 175, 148, 180), mu('cuarto_de_estar', 'sofa', 286, 166)],
    puertas: { escalera: PUERTA_O(172) },
    sitios: {
      ventana: () => ({ x: 110, y: MURO + 14, dir: 0 }), armario: () => ({ x: 226, y: 97, dir: 0 }),
      mesa: (q, sentada) => sentada ? (q === 'ana' ? sentarse(127, 148, 1, [118, 157]) : sentarse(173, 148, 3, [182, 157])) : { x: 150, y: 137, dir: 2 },
      sofa: (q, sentada) => sentada ? sentarse(283, q === 'ana' ? 170 : 163, 3, [262, 168], 12.5) : { x: 260, y: 168, dir: 1 },
    },
    libres: [[80, 130], [220, 130], [90, 185], [215, 185]] }),
  sala: hacerPieza('la sala de las visitas', {
    muebles: [mu('cuarto_de_estar', 'ventana', 60, MURO), mu('cuarto_de_estar', 'ventana', 240, MURO), mu('sala', 'sofa', 150, 88), mu('sala', 'alfombra', 150, 150, { a: 100, b: 80 }), mu('sala', 'mesita', 150, 146, { come: true }), mu('sala', 'sillon', 62, 130)],
    puertas: { escalera: PUERTA_E(170) },
    sitios: { mesa: () => ({ x: 150, y: 136, dir: 2 }), sofa: (q, sentada) => sentada ? sentarse(q === 'ana' ? 140 : 160, 90, 2, [q === 'ana' ? 140 : 160, 104], 12.5) : { x: 150, y: 104, dir: 0 }, ventana: () => ({ x: 60, y: MURO + 14, dir: 0 }) } }),
  despensa: hacerPieza('la despensa', {
    muebles: [mu('despensa', 'repisas', 90, MURO), mu('despensa', 'repisas2', 200, MURO, { giro: 0, a: 44 })],
    puertas: { cocina: PUERTA_S(150) }, sitios: { repisas: () => ({ x: 90, y: MURO + 12, dir: 0 }) } }),
  pieza_matthew: hacerPieza('la pieza de Matthew', {
    muebles: [mu('pieza_matthew', 'cama', 70, 95), mu('cuarto_de_estar', 'ventana', 140, MURO), mu('pieza_matthew', 'comoda', 206, 84), silla('pieza_matthew', 'silla', 106, 92, -90)],
    puertas: { escalera: PUERTA_E(170) }, sitios: { ventana: () => ({ x: 140, y: MURO + 14, dir: 0 }) } }),
  pasillo: hacerPieza('el pasillo de arriba', { piso: 1,
    muebles: [mu('cuarto_de_estar', 'ventana', 60, MURO), mu('cocina', 'alfombra', 130, 170, { a: 60, b: 40 })],
    extra: c => { c.translate(ESC_DX, 0); O.drawStairsUp(c); c.translate(-ESC_DX, 0); },
    puertas: { escalera: ESCALON, pieza: PUERTA_N(150), pieza_marilla: PUERTA_O(126), cuarto_de_huespedes: PUERTA_O(182), cuarto_de_la_cocina: PUERTA_S(150) },
    sitios: { ventana: () => ({ x: 60, y: MURO + 14, dir: 0 }) }, libres: [[150, 150], [110, 170], [190, 185]], obst: [OBST_ESC] }),
  pieza: hacerPieza('la pieza de Ana', { piso: 1,
    muebles: [mu('pieza', 'ventana', 150, MURO, { giro: 0 }), mu('pieza', 'cama', 240, 92, { giro: 180 }), mu('pieza', 'mesita', 64, 84), mu('pieza', 'espejo', 64, MURO, { giro: 0 }), mu('pieza', 'lavatorio', 24, 100, { giro: 0 }), silla('pieza', 'silla', 104, 94, -90), mu('pieza', 'alfombra', 150, 146, { a: 60, b: 60 })],
    puertas: { pasillo: PUERTA_S(90) }, sitios: { ventana: () => ({ x: 150, y: MURO + 14, dir: 0 }), espejo: () => ({ x: 64, y: 95, dir: 0 }), lavatorio: () => ({ x: 24, y: 109, dir: 0 }) } }),
  pieza_marilla: hacerPieza('la pieza de Marilla', { piso: 1,
    muebles: [mu('pieza_marilla', 'cama', 70, 95), mu('cuarto_de_estar', 'ventana', 140, MURO), mu('pieza_marilla', 'comoda', 206, 84), silla('pieza_marilla', 'silla', 246, 94, -90)],
    puertas: { pasillo: PUERTA_E(160) }, sitios: { ventana: () => ({ x: 140, y: MURO + 14, dir: 0 }) } }),
  cuarto_de_huespedes: hacerPieza('el cuarto de huéspedes', { piso: 1,
    muebles: [mu('cuarto_de_huespedes', 'cama', 150, 95), mu('cuarto_de_huespedes', 'comoda', 56, 84), mu('cuarto_de_estar', 'ventana', 230, MURO)],
    puertas: { pasillo: PUERTA_E(160) }, sitios: { ventana: () => ({ x: 230, y: MURO + 14, dir: 0 }) } }),
  cuarto_de_la_cocina: hacerPieza('el cuarto de arriba de la cocina', { piso: 1,
    muebles: [mu('cuarto_de_estar', 'ventana', 150, MURO), mu('cuarto_de_la_cocina', 'cama', 100, 95, { giro: 180 }), mu('cuarto_de_la_cocina', 'baul', 40, 90)],
    puertas: { pasillo: PUERTA_S(90), cuarto_de_costura: PUERTA_N(230) }, sitios: { ventana: () => ({ x: 150, y: MURO + 14, dir: 0 }) } }),
  cuarto_de_costura: hacerPieza('el cuarto de costura', { piso: 1,
    muebles: [mu('cuarto_de_estar', 'ventana', 110, MURO), mu('cuarto_de_costura', 'mesa', 110, 134, { come: true }), silla('cuarto_de_costura', 'silla', 110, 126, -90), mu('cuarto_de_costura', 'baul', 220, 86)],
    puertas: { cuarto_de_la_cocina: PUERTA_S(230) }, sitios: { ventana: () => ({ x: 110, y: MURO + 14, dir: 0 }), mesa: (q, sentada) => sentada ? sentarse(110, 126, 2, [128, 122]) : { x: 110, y: 146, dir: 0 } } }),
};
for (const [k, S] of Object.entries(PIEZAS)) { S.id = k; const m = S.muebles.find(m => m.cosa === 'cama'); if (m) S.sitios.cama = cama(m.x, m.y, m); }
const PZ = Object.keys(PIEZAS), ORDEN_CASA = ['cuarto_de_estar', 'escalera', 'cocina'];
const pieza = l => PIEZAS[l] ? l : null;   // (null: afuera —el patio, el camino, la otra casa: no se ven—)
// (de una pieza a otra: las piezas por las que pasa, por sus puertas; 'afuera' cuenta como una más)
function rutaPiezas(de, a){
  const A = a || 'afuera', D = de || 'afuera'; if (A === D) return [D];
  const vecinas = k => k === 'afuera' ? PZ.filter(p => PIEZAS[p].puertas.afuera) : Object.keys(PIEZAS[k].puertas);
  const prev = { [D]: null }, cola = [D];
  while (cola.length) { const k = cola.shift(); if (k === A) break; for (const v of vecinas(k)) if (!(v in prev)) { prev[v] = k; cola.push(v); } }
  const r = [A]; while (prev[r[0]] != null) r.unshift(prev[r[0]]); return r[0] === D ? r : [D, A]; }

// ---------------------------------------------------------------- las paredes, el piso y las puertas, con los colores del 3D
const COL_PZ = { piso: '#a5654a', raya: 'rgba(80,40,25,.35)', papel: ['#bdb8d8', '#8fb0b2'], dibujo: 'rgba(110,80,130,.42)', friso: ['#a3aecb', '#7d9fa2'], madera: '#8a5a36', maderaO: '#6e4528' };
function fondo(c, S){
  const { piso } = S, zf = MURO - 24;
  c.fillStyle = COL_PZ.piso; c.fillRect(0, 0, W, H); c.strokeStyle = COL_PZ.raya; c.lineWidth = .8;
  for (let y = MURO, j = 0; y < H; y += 11, j++) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); for (let x = (j % 2) * 36 + 12; x < W; x += 72) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 11); c.stroke(); } }
  c.fillStyle = COL_PZ.papel[piso]; c.fillRect(0, 0, W, zf);
  if (!piso) { c.fillStyle = COL_PZ.dibujo; for (let j = 0; j < 4; j++) for (let x = 8 + (j % 2) * 9; x < W; x += 18) { const y = 7 + j * 14; c.beginPath(); c.moveTo(x, y - 3.4); c.lineTo(x + 2.2, y); c.lineTo(x, y + 3.4); c.lineTo(x - 2.2, y); c.fill(); } }
  c.fillStyle = COL_PZ.friso[piso]; c.fillRect(0, zf, W, MURO - zf); c.strokeStyle = 'rgba(60,60,90,.25)'; for (let x = 6; x < W; x += 12) { c.beginPath(); c.moveTo(x, zf + 1); c.lineTo(x, MURO); c.stroke(); }
  line(c, [[0, zf], [W, zf]], '#6a4a3a', 1, 1); c.fillStyle = COL_PZ.madera; c.fillRect(0, MURO - 3.5, W, 3.5); line(c, [[0, MURO], [W, MURO]], '#4a2e1c', 1, 2);
  c.fillStyle = 'rgba(40,20,10,.13)'; c.fillRect(0, MURO, W, 4);
  for (const d of Object.values(S.puertas)) puerta(c, d); }
function puerta(c, d){
  const [x, y] = d.en, M = COL_PZ.madera, MO = COL_PZ.maderaO, a = 13, z = 62;
  if (d.muro === 'n') { blob(c, [[x - a - 3.5, MURO], [x - a - 3.5, MURO - z - 4], [x + a + 3.5, MURO - z - 4], [x + a + 3.5, MURO]], M);
    if (d.calle) { blob(c, [[x - a, MURO], [x - a, MURO - z], [x + a, MURO - z], [x + a, MURO]], '#6f8f4a'); blob(c, [[x - a + 4, MURO - 30], [x - a + 4, MURO - z + 5], [x + a - 4, MURO - z + 5], [x + a - 4, MURO - 30]], '#cfe6ea'); ell(c, x + a - 3.5, MURO - 24, 1.3, 1.3, '#d9a441', true); }
    else { blob(c, [[x - a, MURO], [x - a, MURO - z], [x + a, MURO - z], [x + a, MURO]], '#4a3226'); blob(c, [[x - a, MURO], [x - a, MURO - 9], [x + a, MURO - 9], [x + a, MURO]], '#7a4a36', false); } }   // (abierta: el piso de la otra pieza)
  else if (d.muro === 's') { blob(c, [[x - 17, H], [x - 17, H - 5], [x + 17, H - 5], [x + 17, H]], M); blob(c, [[x - 13, H], [x - 13, H - 4], [x + 13, H - 4], [x + 13, H]], '#4a3226'); }
  else if (d.muro) { const e = d.muro === 'e', u = q => e ? W - q : q; blob(c, [[u(0), y - 15], [u(6), y - 13], [u(6), y + 13], [u(0), y + 15]], MO); blob(c, [[u(0), y - 11], [u(4), y - 10], [u(4), y + 10], [u(0), y + 11]], '#4a3226'); } }
// (la puerta de adelante, si hay alguien en el umbral: abierta, se ve entero, con lo de afuera detrás; cerrada, por el vidrio)
function entrada(c, d, u){
  if (!u) return; const x = d.en[0], a = 17, z = 62, y0 = MURO - z;
  c.save(); c.beginPath();
  if (!u.abierta) { c.rect(x - 9, MURO - z + 5, 18, z - 35); c.clip(); u.persona(c); c.fillStyle = 'rgba(207,230,234,.3)'; c.fillRect(x - 9, y0, 18, z); c.restore(); return; }
  c.restore(); blob(c, [[x - a - 3.5, MURO], [x - a - 3.5, y0 - 4], [x + a + 3.5, y0 - 4], [x + a + 3.5, MURO]], COL_PZ.madera); blob(c, [[x - a, MURO + 1], [x - a, y0], [x + a, y0], [x + a, MURO + 1]], '#cfe6ea');
  c.save(); c.beginPath(); c.rect(x - a, y0, 2 * a, z + 4); c.clip(); c.fillStyle = '#a9c98a'; c.fillRect(x - a, MURO - 24, 2 * a, 25); ell(c, x + 11, MURO - 27, 9, 8, '#6f9f5a'); ell(c, x - 12, MURO - 25, 7, 6, '#7fae66'); c.fillStyle = '#c9b48a'; c.fillRect(x - a, MURO - 7, 2 * a, 9);
  u.persona(c); c.restore();
  blob(c, [[x - a, y0], [x - a - 10, y0 + 6], [x - a - 10, MURO + 9], [x - a, MURO + 1]], '#6f8f4a'); blob(c, [[x - a - 2.5, y0 + 7], [x - a - 8, y0 + 11], [x - a - 8, MURO - 25], [x - a - 2.5, MURO - 30]], '#cfe6ea'); }   // (la hoja, hacia adentro)
// (el vidrio de una ventana, con lo verde afuera; las cortinas son del mueble)
function vidrio(c, x){ const y0 = MURO - 62, y1 = MURO - 27, a = 15; blob(c, [[x - a, y0], [x + a, y0], [x + a, y1], [x - a, y1]], '#cbe2ec'); c.fillStyle = '#a9c98a'; c.fillRect(x - a + .5, y1 - 10, 2 * a - 1, 9.5); ell(c, x + 6, y1 - 12, 7, 6, '#6f9f5a'); ell(c, x - 8, y1 - 10, 5, 4, '#7fae66');
  line(c, [[x, y0], [x, y1]], COL_PZ.madera, 1.6, 3); line(c, [[x - a, (y0 + y1) / 2], [x + a, (y0 + y1) / 2]], COL_PZ.madera, 1.6, 4); }
function cuadroPared(c, x){ blob(c, [[x - 15, 14], [x + 15, 14], [x + 15, 38], [x - 15, 38]], '#c9a04a'); blob(c, [[x - 11.5, 17.5], [x + 11.5, 17.5], [x + 11.5, 34.5], [x - 11.5, 34.5]], '#9fb8a0'); ell(c, x + 3, 30, 6, 3.4, '#6f8f5a'); }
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
  const P = PIEZAS[pz]; if (!P) return [z]; if (P.camino) return P.camino(a, z);
  const b = P.obst.find(b => cruza(b, a, z)); if (!b) return [z];
  const m = 10, esq = [[b.x0 - m, b.y0 - m], [b.x1 + m, b.y0 - m], [b.x0 - m, b.y1 + m], [b.x1 + m, b.y1 + m]].filter(e => e[0] > 6 && e[0] < W - 6 && e[1] > MURO && e[1] < H - 4);
  const ok = esq.filter(e => !P.obst.some(o => cruza(o, a, e) || cruza(o, e, z))).sort((e, f) => Math.hypot(e[0] - a[0], e[1] - a[1]) + Math.hypot(z[0] - e[0], z[1] - e[1]) - Math.hypot(f[0] - a[0], f[1] - a[1]) - Math.hypot(z[0] - f[0], z[1] - f[1]));
  if (ok.length) return [ok[0], z];
  const dos = []; for (const e of esq) for (const f of esq) if (e !== f && !P.obst.some(o => cruza(o, a, e) || cruza(o, e, f) || cruza(o, f, z))) dos.push([e, f]);
  dos.sort((u, v) => largo([a, ...u, z]) - largo([a, ...v, z])); return dos.length ? [...dos[0], z] : [z]; }
const largo = ps => ps.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - ps[i][0], p[1] - ps[i][1]), 0);

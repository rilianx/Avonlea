/* LAS PIEZAS DE TEJAS VERDES, en 2D: los mismos muebles del 3D (tools/cuerpo: casa.js, AMUEBLADO, dibujados por dibujo.js),
   vistos por la cámara con que se ven las personas, y con sus medidas: un punto del 3D es un punto de aquí. Cada mueble se
   pinta una vez y queda guardado como una foto (fotoMueble). Las piezas son las del plano, cada una con su tamaño (w, h),
   apenas más anchas que ahí —que se pueda caminar entre los muebles—; las paredes, con el papel, el friso y el piso del 3D.
   Cada pieza: sus puertas, sus sitios (junto a la estufa, las sillas de la mesa…), por dónde no se camina, y el camino
   dentro de ella (rodeando los muebles). Las usan aerea.html (la escena del motor) y jugar.html (el playground). Lo que
   cambia —qué quedó en la mesa, si la botella ya salió del armario, lo que un gesto le hace a un mueble— va en
   ESTADO_PIEZAS, que cada página llena. */
'use strict';
const O = ORIGINAL;
const ESTADO_PIEZAS = { mesa: {}, botellaFuera: () => false, armario: { abierto: 0, banquito: 'antes' }, alto: () => 26, escala: () => 1, res: null, gesto: () => null, platos: () => [], cosas: (pz, m) => m.id === 'alacena' ? Agarres.LOZA.map(([c, p]) => [...p, c, 0]) : [], entrada: () => null };
const { blob, ell, line } = O, W = 224, H = 208, MURO = 78;   // (W, H: lo más grande que mide una pieza; cada una dice lo suyo)
const caja = (x0, y0, x1, y1) => ({ x0, y0, x1, y1 });

// ---------------------------------------------------------------- los muebles
// (uno del 3D, puesto en una pieza: en: dónde, aquí; giro: hacia dónde mira —si no se dice, como en el 3D—)
const mu = (lugar, id, x, y, cambios = {}) => { const m = Casa.AMUEBLADO.find(m => m.lugar === lugar && m.id === id); return { giro: 0, ...m, ...cambios, x, y }; };
const EN_PARED = new Set(['ventana', 'estante', 'espejo', 'perchero']), PLANO_ = Math.sin(26 * Math.PI / 180);
// (lo que ocupa en el suelo: medio ancho y medio fondo, aquí)
function huella(m){
  const p = { estufa: [6, 8], mesa: [m.ma, m.mb], caja: [m.a / 2, m.b / 2], silla: [6, 6], sofa: [(m.largo || 46) / 2, 9], cama: [12, (m.largo || 50) / 2], fregadero: [12, 6], mantequera: [5, 5], lavatorio: [6, 5] }[m.cosa]; if (!p) return null;
  const [a, b] = Math.abs(m.giro) % 180 === 90 ? [p[1], p[0]] : p; return [a, b * PLANO_]; }
const FOTOS_M = new Map(), CAJA_M = [84, 100, 34], CAJA_U = [34, 52, 22];   // (la foto: a cada lado, arriba y abajo de donde está)
function fotoMueble(c, m, clave, ob, t){
  const alto = ESTADO_PIEZAS.alto(), esc = ESTADO_PIEZAS.escala(), res = ESTADO_PIEZAS.res || Math.min(10, Math.max(1, Math.round(c.getTransform().a * 2) / 2)), k = [res, alto, esc, JSON.stringify(ob), t].join('|'), [lx, ar, ab] = clave.startsWith('util|') ? CAJA_U : CAJA_M;   // (lo chico —un balde, la azada—, en una foto chica)
  let f = FOTOS_M.get(clave); if (!f) FOTOS_M.set(clave, f = document.createElement('canvas'));
  if (f.k !== k) { f.k = k; f.width = Math.ceil(2 * lx * res); f.height = Math.ceil((ar + ab) * res);
    Esqueleto.ponerCamara(alto, 0); Dibujo.mueble(f.getContext('2d'), { ...ob, en: [0, 0, 0] }, { x: lx * res, y: ar * res, s: esc * res, t }); }
  c.drawImage(f, m.x - lx, m.y - ar, 2 * lx, ar + ab); }
// (lo que un gesto le hace a la estufa —la puerta, el fuego— o al armario —las puertas, la botella—: objetos, los del gesto)
function cambioDeGesto(objetos, m){
  if (m.cosa === 'banquito') return objetos?.some(o => o.cosa === 'banquito') ? { oculto: true } : null;   // (el que usa el gesto va con ella)
  if (m.cosa === 'perchero') { const o = objetos?.find(o => o.cosa === 'perchero'); return o ? { hay: o.hay } : null; }   // (colgando o descolgando el sombrero)
  if (m.cosa !== 'estufa' && !m.puertas) return null; const o = objetos?.find(o => o.cosa === m.cosa && !!o.puertas === !!m.puertas), r = (v, n) => Math.round((v || 0) * n) / n;
  return !o ? null : m.puertas ? { abierto: r(o.abierto, 10), ...(o.botella === false ? { botella: false } : {}) } : { abierta: r(o.abierta, 10), aviva: r(o.aviva, 5) }; }
const DE_MESA = new Set(['botella', 'vaso', 'taza', 'taza_vacia', 'tetera']);   // (las que el 3D sabe poner sobre una mesa; las otras, dibujadas aquí)
// (el banquito del armario: a un lado, o arrimado, como lo dejó quien lo usó)
const sitioBanquito = () => { const [a, b] = Gestos.SITIOS_BANQUITO[ESTADO_PIEZAS.armario.banquito], A = PIEZAS.cuarto_de_estar.muebles.find(m => m.puertas); return { x: A.x + a, y: A.y - b * PLANO_ }; };
function dibujarMueble(c, pz, m, t){
  if (m.cosa === 'banquito') { if (ESTADO_PIEZAS.gesto(pz, m)) return; m = { ...m, ...sitioBanquito() }; }
  const { x, y, lugar, id, piso, en, frente, lejos, sentar, ...ob } = m, cambia = ESTADO_PIEZAS.gesto(pz, m) || {}, h = huella(m); let vivo = 0, otras = [];
  if (h && !EN_PARED.has(m.cosa) && m.cosa !== 'silla') ell(c, x + 2, y + 2, h[0] + 3, h[1] + 3, 'rgba(40,25,15,.2)');
  if (m.cosa === 'perchero') { ob.sombrero = m.sombrero ||= Dibujo.sombreroDe(Avatares.ana); ob.hay = ESTADO_PIEZAS.sombrero?.() === lugar; }
  if (m.cosa === 'estufa') vivo = Math.floor(t * 6) / 6;   // (el fuego y el vapor)
  if (m.puertas) { ob.botella = !ESTADO_PIEZAS.botellaFuera(); ob.abierto = ESTADO_PIEZAS.armario.abierto; }
  { const L = ESTADO_PIEZAS.cosas(pz, m); ob.cosas = L.filter(q => DE_MESA.has(q[2])); otras = L.filter(q => !DE_MESA.has(q[2])); }   // (lo que hay encima, en las medidas del 3D: a lo largo, hacia el fondo)
  if (m.come) ob.platos = ESTADO_PIEZAS.platos(pz, m);
  fotoMueble(c, m, pz + '|' + (id || m.cosa) + '|' + x, { ...ob, ...cambia }, vivo);
  for (const [a, b, q] of otras) (ESTADO_PIEZAS.cosa || cosa)(c, q, x + a * ESTADO_PIEZAS.escala(), y - b * PLANO_ * ESTADO_PIEZAS.escala() - m.alto * .9); }

// ---------------------------------------------------------------- las piezas
// (dibujar: el fondo; cosas: lo que se dibuja por el pie, con las personas; puertas: hacia cada pieza vecina —en: el
// umbral, adentro; fuera: donde se deja de ver—; sitios: junto a cada cosa; obst: por donde no se camina)
const PUERTA_N = x => ({ en: [x, MURO + 14], fuera: [x, MURO - 4], muro: 'n' }), PUERTA_S = (x, h) => ({ en: [x, h - 14], fuera: [x, h + 34], muro: 's' });
const PUERTA_O = y => ({ en: [16, y], fuera: [-34, y], muro: 'o' }), PUERTA_E = (y, w) => ({ en: [w - 16, y], fuera: [w + 34, y], muro: 'e' });
const ANCHO_ESC = 200, ESC_DX = ANCHO_ESC - 416, ESCALON = { en: [O.STAIRS.x - 32 + ESC_DX, O.STAIRS.y + 24], fuera: [O.STAIRS.x - 6 + ESC_DX, O.STAIRS.y - 4], muro: null }, OBST_ESC = caja(352 + ESC_DX, 0, ANCHO_ESC, 150);
// (los asientos: el de una silla o un sofá mira hacia donde mira el mueble —la silla, al revés de su respaldo—)
const sentarse = (x, y, dir, desde, alto) => ({ x, y, dir, desde, alto });   // (alto: el del asiento; si no, el de una silla)
function hacerPieza(nombre, P){
  const S = { nombre, sitios: {}, piso: 0, w: W, h: H, ...P }; S.libres ||= [[S.w / 2, S.h - 32], [S.w * .37, S.h - 26], [S.w * .67, S.h - 26], [S.w / 2, 120]];
  S.obst = [...(P.obst || []), ...S.muebles.map(m => { const h = huella(m); if (!h || m.cosa === 'silla') return null; return m.y - h[1] < MURO + 18 ? caja(m.x - h[0], 0, m.x + h[0], m.y + h[1]) : caja(m.x - h[0], m.y - h[1], m.x + h[0], m.y + h[1]); }).filter(Boolean)];
  S.dibujar = (c, t) => { (S.fondo || fondo)(c, S); if (S.puertas.afuera?.calle) entrada(c, S.puertas.afuera, ESTADO_PIEZAS.entrada(S.id)); if (S.extra) S.extra(c, t); for (const m of S.muebles) if (EN_PARED.has(m.cosa) || m.cosa === 'alfombra') { if (m.cosa === 'ventana') vidrio(c, m.x); dibujarMueble(c, S.id, m, t); } };
  S.cosas = (c, t = 0) => S.muebles.filter(m => !EN_PARED.has(m.cosa) && m.cosa !== 'alfombra').map(m => ({ ref: m, y: m.cosa === 'banquito' ? sitioBanquito().y : m.y + (m.cosa === 'silla' ? -1 : m.cosa === 'sofa' || m.cosa === 'cama' ? -8 : 0), d: () => dibujarMueble(c, S.id, m, t) }));
  return S; }
const silla = (lugar, id, x, y, giro) => mu(lugar, id, x, y, { giro });
// (junto a una cama: sentarse en el borde, o acostarse —subida: el alto del colchón—)
const cama = (x, y, m) => (q, sentada, post) => post === 'acostada' ? { x, y: y + 1, dir: 2, desde: [x + 24, y + 8], sube: m.alto * .9 } : sentada ? sentarse(x + 8, y + 4, 1, [x + 24, y + 6], m.alto + 1) : { x: x + 22, y: y + 6, dir: 3 };
const frentePerchero = x => ({ x, y: MURO + 10 * PLANO_ * ESTADO_PIEZAS.escala(), dir: 0 });   // (a la distancia en que el gesto lo alcanza: gestos.js, CLAVIJA)
const PIEZAS = {
  cocina: hacerPieza('la cocina de Tejas Verdes', { w: 224, h: 188,
    muebles: [mu('cocina', 'estufa', 76, 87), mu('cocina', 'ventana_este', 118, MURO, { giro: 0 }), mu('cocina', 'alacena', 202, 83), mu('cocina', 'repisas', 202, MURO),
      mu('cocina', 'fregadero', 14, 128), mu('cocina', 'mantequera', 17, 160), mu('cocina', 'mesa', 112, 138, { come: true, ma: 22 }),
      silla('cocina', 'silla_matthew', 101, 152, 90), silla('cocina', 'silla_marilla', 123, 152, 90), silla('cocina', 'silla', 78, 138, 0), silla('cocina', 'silla_ana', 146, 138, 180),
      mu('cocina', 'sofa', 210, 150), mu('cocina', 'perchero', 53, MURO, { giro: 0 }), mu('cocina', 'alfombra', 112, 173)],
    puertas: { escalera: PUERTA_N(30), despensa: PUERTA_N(162), afuera: PUERTA_S(112, 188) },
    alLado: { x: 125, y: 125.5, dir: 2 },   // (de pie, al lado de la visita: servirle, ponerle su vaso)
    sitios: {
      estufa: () => ({ x: 76, y: 95, dir: 0 }), fregadero: () => ({ x: 28, y: 129, dir: 3 }), alacena: () => ({ x: 202, y: 90, dir: 0 }),
      mesa: (q, sentada) => sentada ? (q === 'medio' ? sentarse(112, 124, 2, [112, 112]) : q === 'ana' ? sentarse(80, 138, 1, [71, 148]) : sentarse(144, 138, 3, [153, 148])) : { x: 112, y: 125.5, dir: 2 },   // (sentadas: en las cabeceras, frente a frente; la de visita, a la izquierda de quien sirve de pie: del lado de la mano con que da el vaso)
      sofa: (q, sentada) => sentada ? sentarse(207, q === 'ana' ? 154 : 147, 3, [186, 152], 12.5) : { x: 184, y: 160, dir: 1 },
      puerta: () => ({ x: 112, y: 172, dir: 2 }), perchero: () => frentePerchero(53),
    },
    obst: [caja(93, 146, 131, 156)],   // (las sillas de este lado; del otro no hay: ahí se para quien pone la mesa)
    libres: [[55, 170], [165, 170], [48, 116], [172, 116]] }),
  escalera: hacerPieza('el vestíbulo, al pie de la escalera', { w: ANCHO_ESC,
    muebles: [mu('escalera', 'mesa', 18, 100), mu('cocina', 'alfombra', 72, 104, { a: 20, b: 14 })],
    extra: c => { c.translate(ESC_DX, 0); O.drawStairsUp(c); c.translate(-ESC_DX, 0); cuadroPared(c, 114); },
    puertas: { afuera: { ...PUERTA_N(72), calle: true }, cocina: PUERTA_S(66, H), cuarto_de_estar: PUERTA_E(182, ANCHO_ESC), sala: PUERTA_O(130), pieza_matthew: PUERTA_O(184), pasillo: ESCALON },
    sitios: { puerta: (_q, _s, r) => r?.que === 'atender_la_puerta' ? { x: 44, y: MURO + 17, dir: 1 } : { x: 72, y: MURO + 20, dir: 0 }, umbral: () => ({ x: 72, y: MURO + 1, dir: 3, umbral: true }) },   // (quien abre, frente a la puerta, y después al lado, que haya paso; quien llega, afuera)
    libres: [[90, 152], [124, 172], [60, 176], [140, 186]], obst: [OBST_ESC] }),
  cuarto_de_estar: hacerPieza('el cuarto de estar', { w: 206, h: 176,
    muebles: [mu('cuarto_de_estar', 'ventana', 80, MURO), mu('cuarto_de_estar', 'armario', 158, 87, { giro: 0 }), mu('cuarto_de_estar', 'banquito', 174, 99, { giro: 0 }), mu('cuarto_de_estar', 'sillon', 26, 98),
      mu('cuarto_de_estar', 'alfombra', 116, 142, { giro: 0, a: 56, b: 50 }), mu('cuarto_de_estar', 'mesa', 116, 138, { come: true }), silla('cuarto_de_estar', 'silla_ana', 91, 138, 0), silla('cuarto_de_estar', 'silla_visita', 141, 138, 180), mu('cuarto_de_estar', 'sofa', 192, 148)],
    puertas: { escalera: PUERTA_O(152) },
    sitios: {
      ventana: () => ({ x: 80, y: MURO + 14, dir: 0 }), armario: () => ({ x: 158, y: 97, dir: 0 }),
      mesa: (q, sentada) => sentada ? (q === 'ana' ? sentarse(93, 138, 1, [84, 147]) : sentarse(139, 138, 3, [148, 147])) : { x: 116, y: 127, dir: 2 },
      sofa: (q, sentada) => sentada ? sentarse(189, q === 'ana' ? 152 : 145, 3, [168, 150], 12.5) : { x: 166, y: 150, dir: 1 },
    },
    libres: [[56, 122], [158, 118], [60, 160], [156, 164]] }),
  sala: hacerPieza('la sala de las visitas', { w: 206, h: 172,
    muebles: [mu('cuarto_de_estar', 'ventana', 36, MURO), mu('cuarto_de_estar', 'ventana', 170, MURO), mu('sala', 'sofa', 103, 88), mu('sala', 'alfombra', 103, 140, { a: 84, b: 62 }), mu('sala', 'mesita', 103, 136, { come: true }), mu('sala', 'sillon', 40, 124)],
    puertas: { escalera: PUERTA_E(150, 206) },
    sitios: { mesa: () => ({ x: 103, y: 126, dir: 2 }), sofa: (q, sentada) => sentada ? sentarse(q === 'ana' ? 93 : 113, 90, 2, [q === 'ana' ? 93 : 113, 104], 12.5) : { x: 103, y: 104, dir: 0 }, ventana: () => ({ x: 36, y: MURO + 14, dir: 0 }) }, libres: [[72, 122], [140, 124], [70, 158], [140, 158]] }),
  despensa: hacerPieza('la despensa', { w: 170, h: 144,
    muebles: [mu('despensa', 'repisas', 50, MURO), mu('despensa', 'repisas2', 122, MURO, { giro: 0, a: 44 })],
    puertas: { cocina: PUERTA_S(86, 144) }, sitios: { repisas: () => ({ x: 50, y: MURO + 12, dir: 0 }) } }),
  pieza_matthew: hacerPieza('la pieza de Matthew', { w: 184, h: 154,
    muebles: [mu('pieza_matthew', 'cama', 36, 95), mu('cuarto_de_estar', 'ventana', 94, MURO), mu('pieza_matthew', 'comoda', 158, 84), silla('pieza_matthew', 'silla', 126, 92, -90)],
    puertas: { escalera: PUERTA_E(134, 184) }, sitios: { ventana: () => ({ x: 94, y: MURO + 14, dir: 0 }) } }),
  pasillo: hacerPieza('el pasillo de arriba', { piso: 1, w: ANCHO_ESC,
    muebles: [mu('cuarto_de_estar', 'ventana', 36, MURO), mu('cocina', 'alfombra', 84, 170, { a: 50, b: 36 })],
    extra: c => { c.translate(ESC_DX, 0); O.drawStairsUp(c); c.translate(-ESC_DX, 0); },
    puertas: { escalera: ESCALON, pieza: PUERTA_N(98), pieza_marilla: PUERTA_O(126), cuarto_de_huespedes: PUERTA_O(182), cuarto_de_la_cocina: PUERTA_S(98, H) },
    sitios: { ventana: () => ({ x: 36, y: MURO + 14, dir: 0 }) }, libres: [[98, 148], [70, 168], [134, 184]], obst: [OBST_ESC] }),
  pieza: hacerPieza('la pieza de Ana', { piso: 1, w: 200, h: 166,
    muebles: [mu('pieza', 'ventana', 110, MURO, { giro: 0 }), mu('pieza', 'cama', 160, 92, { giro: 180 }), mu('pieza', 'mesita', 50, 84), mu('pieza', 'espejo', 50, MURO, { giro: 0 }), mu('pieza', 'lavatorio', 16, 100, { giro: 0 }), mu('pieza', 'perchero', 80, MURO, { giro: 0 }), silla('pieza', 'silla', 188, 98, 180), mu('pieza', 'alfombra', 106, 138, { a: 50, b: 50 })],
    puertas: { pasillo: PUERTA_S(66, 166) }, sitios: { ventana: () => ({ x: 110, y: MURO + 14, dir: 0 }), espejo: () => ({ x: 50, y: 95, dir: 0 }), lavatorio: () => ({ x: 16, y: 109, dir: 0 }), perchero: () => frentePerchero(80) } }),
  pieza_marilla: hacerPieza('la pieza de Marilla', { piso: 1, w: 190, h: 158,
    muebles: [mu('pieza_marilla', 'cama', 36, 95), mu('cuarto_de_estar', 'ventana', 92, MURO), mu('pieza_marilla', 'comoda', 138, 84), silla('pieza_marilla', 'silla', 172, 94, -90)],
    puertas: { pasillo: PUERTA_E(138, 190) }, sitios: { ventana: () => ({ x: 92, y: MURO + 14, dir: 0 }) } }),
  cuarto_de_huespedes: hacerPieza('el cuarto de huéspedes', { piso: 1, w: 196, h: 158,
    muebles: [mu('cuarto_de_huespedes', 'cama', 98, 95), mu('cuarto_de_huespedes', 'comoda', 34, 84), mu('cuarto_de_estar', 'ventana', 160, MURO)],
    puertas: { pasillo: PUERTA_E(138, 196) }, sitios: { ventana: () => ({ x: 160, y: MURO + 14, dir: 0 }) } }),
  cuarto_de_la_cocina: hacerPieza('el cuarto de arriba de la cocina', { piso: 1, w: 206, h: 158,
    muebles: [mu('cuarto_de_estar', 'ventana', 120, MURO), mu('cuarto_de_la_cocina', 'cama', 72, 95, { giro: 180 }), mu('cuarto_de_la_cocina', 'baul', 24, 90)],
    puertas: { pasillo: PUERTA_S(66, 158), cuarto_de_costura: PUERTA_N(174) }, sitios: { ventana: () => ({ x: 120, y: MURO + 14, dir: 0 }) } }),
  cuarto_de_costura: hacerPieza('el cuarto de costura', { piso: 1, w: 180, h: 158,
    muebles: [mu('cuarto_de_estar', 'ventana', 66, MURO), mu('cuarto_de_costura', 'mesa', 66, 130, { come: true }), silla('cuarto_de_costura', 'silla', 66, 122, -90), mu('cuarto_de_costura', 'baul', 146, 86)],
    puertas: { cuarto_de_la_cocina: PUERTA_S(142, 158) }, sitios: { ventana: () => ({ x: 66, y: MURO + 14, dir: 0 }), mesa: (q, sentada) => sentada ? sentarse(66, 122, 2, [84, 118]) : { x: 66, y: 142, dir: 0 } }, libres: [[110, 120], [110, 140], [40, 146]] }),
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
const COL_PZ = { piso: '#a5654a', papel: ['#bdb8d8', '#8fb0b2'], friso: ['#a3aecb', '#7d9fa2'], madera: '#8a5a36', maderaO: '#6e4528' };
function fondo(c, S){
  const { piso, w: W, h: H } = S, zf = MURO - 24;
  /* (con la misma mano que el 3D —casa.js—: el trazo que se curva, la acuarela dispareja, los ramitos del papel; todo sale de una semilla, la misma en cada cuadro) */
  let sem = 7 + S.nombre.length * 977; const az = () => (sem = (sem * 16807) % 2147483647) / 2147483647; az(); az();
  const raya = (x0, y0, x1, y1, col = 'rgba(70,42,26,.78)', w = .9) => { const l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / l, ny = (x1 - x0) / l, m = () => (az() - .5) * Math.min(1.6, l * .02), a = m(), b = m(); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.bezierCurveTo(x0 + (x1 - x0) * .33 + nx * a, y0 + (y1 - y0) * .33 + ny * a, x0 + (x1 - x0) * .67 + nx * b, y0 + (y1 - y0) * .67 + ny * b, x1, y1); c.stroke(); };
  const aguada = (y0, y1, paso, cols) => { c.save(); c.beginPath(); c.rect(0, y0, W, y1 - y0); c.clip(); for (let x = 0; x < W; x += paso) for (let y = y0; y < y1; y += paso) { const px = x + az() * paso, py = y + az() * paso, r = paso * (.6 + .5 * az()), k = cols[Math.floor(az() * cols.length)], G = c.createRadialGradient(px, py, 0, px, py, r); G.addColorStop(0, k); G.addColorStop(1, k.replace(/[\d.]+\)$/, '0)')); c.fillStyle = G; c.fillRect(px - r, py - r, 2 * r, 2 * r); } c.restore(); };
  c.fillStyle = COL_PZ.piso; c.fillRect(0, 0, W, H);
  for (let y = MURO; y < H; y += 11) { let x = 0, n = 20 + az() * 50; while (x < W) { const x1 = Math.min(W, x + n), t = az(); c.fillStyle = t < .5 ? `rgba(255,205,150,${(.14 * (1 - t * 2)).toFixed(3)})` : `rgba(60,25,10,${(.17 * (t - .5) * 2).toFixed(3)})`; c.fillRect(x, y, x1 - x, 11);
      if (x) raya(x, y, x, y + 11, 'rgba(60,30,15,.45)', .7); if (x1 - x > 24) raya(x + 5, y + 3 + t * 5, x + (x1 - x) * (.4 + .3 * t), y + 3.6 + t * 5, 'rgba(60,30,15,.2)', .6); x = x1; n = 45 + az() * 45; } if (y > MURO) raya(0, y, W, y, 'rgba(60,30,15,.5)', .8); }
  aguada(MURO, H, 46, ['rgba(255,215,160,.16)', 'rgba(60,25,10,.13)', 'rgba(150,70,40,.12)']);
  c.fillStyle = COL_PZ.papel[piso]; c.fillRect(0, 0, W, zf);
  aguada(0, zf, 34, piso ? ['rgba(225,245,240,.24)', 'rgba(40,85,95,.12)', 'rgba(200,215,170,.15)'] : ['rgba(255,245,255,.26)', 'rgba(95,70,130,.12)', 'rgba(235,190,205,.17)']);
  if (!piso) for (let j = 0; j < 5; j++) for (let x = 7 + (j % 2) * 7; x < W; x += 14) { const px = x + az() * 2 - 1, y = 5 + j * 11 + az() * 1.6, r = 1.25 * (.85 + az() * .3), w = az() * 6.3, rosa = az() < .3; if (y + r * 2.4 > zf) continue;   // (el papel: ramitos, ninguno igual a otro)
    c.strokeStyle = 'rgba(95,125,95,.6)'; c.lineWidth = .5; c.beginPath(); c.moveTo(px, y); c.quadraticCurveTo(px + r * .3, y + r * 1.4, px - r * .2, y + r * 2.4); c.moveTo(px, y + r * 1.6); c.lineTo(px + r * .9, y + r * 1.1); c.moveTo(px, y + r * 1.9); c.lineTo(px - r * .9, y + r * 1.4); c.stroke();
    c.fillStyle = rosa ? 'rgba(200,110,140,.62)' : 'rgba(120,85,150,.62)'; c.beginPath(); for (let k = 0; k < 4; k++) { const a = w + k * 1.571, qx = px + Math.cos(a) * r * .62, qy = y + Math.sin(a) * r * .62; c.moveTo(qx + r * .46, qy); c.arc(qx, qy, r * .46, 0, 7); } c.fill(); c.fillStyle = 'rgba(250,235,180,.85)'; c.beginPath(); c.arc(px, y, r * .28, 0, 7); c.fill(); }
  else for (let x = 4; x < W; x += 7) { const y = 3 + az() * (zf - 20), l = 5 + az() * 12; if (az() < .6) raya(x, y, x + .8, y + l, az() < .5 ? 'rgba(235,250,245,.4)' : 'rgba(40,80,90,.2)', .8); }
  c.fillStyle = COL_PZ.friso[piso]; c.fillRect(0, zf, W, MURO - zf); aguada(zf, MURO, 26, ['rgba(255,255,255,.2)', 'rgba(50,60,95,.12)']); for (let x = 6; x < W; x += 9) raya(x, zf + 2, x, MURO - 4, 'rgba(50,45,75,.36)', .7);
  for (const [y0, y1, col] of [[zf - 1.5, zf + 1.5, piso ? '#93b2b3' : '#b9c0da'], [MURO - 4, MURO, piso ? '#6d8f93' : '#8f9bbd']]) { c.fillStyle = col; c.fillRect(0, y0, W, y1 - y0); raya(0, y0, W, y0); raya(0, y1, W, y1); }   // (la moldura y el zócalo)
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
  const k = Math.min(1, (u.abierta || 0) / 90);   // (cuánto está abierta la hoja: gira hacia adentro sobre la bisagra de la derecha)
  if (!k) { c.rect(x - 9, MURO - z + 5, 18, z - 35); c.clip(); u.persona(c); c.fillStyle = 'rgba(207,230,234,.3)'; c.fillRect(x - 9, y0, 18, z); c.restore(); return; }
  c.restore(); blob(c, [[x - a - 3.5, MURO], [x - a - 3.5, y0 - 4], [x + a + 3.5, y0 - 4], [x + a + 3.5, MURO]], COL_PZ.madera); blob(c, [[x - a, MURO + 1], [x - a, y0], [x + a, y0], [x + a, MURO + 1]], '#cfe6ea');
  c.save(); c.beginPath(); c.rect(x - a, y0, 2 * a, z + 4); c.clip(); c.fillStyle = '#a9c98a'; c.fillRect(x - a, MURO - 24, 2 * a, 25); ell(c, x + 11, MURO - 27, 9, 8, '#6f9f5a'); ell(c, x - 12, MURO - 25, 7, 6, '#7fae66'); c.fillStyle = '#c9b48a'; c.fillRect(x - a, MURO - 7, 2 * a, 9);
  u.persona(c); c.restore();
  const an = k * Math.PI / 2, Q = (f, z1) => [x + a - f * (2 * a * Math.cos(an) - 9 * Math.sin(an)), MURO + 1 + f * 2 * a * Math.sin(an) * PLANO_ - z1], hoja = (f0, f1, z0, z1, col, borde) => blob(c, [Q(f0, z0), Q(f0, z1), Q(f1, z1), Q(f1, z0)], col, borde);
  hoja(0, 1, 0, z, '#6f8f4a'); hoja(.16, .84, 30, z - 5, 'rgba(207,230,234,.55)'); const [mx, my] = Q(.89, 25); ell(c, mx, my, 1.3, 1.3, '#d9a441', true); }   // (la hoja, hacia adentro)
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
  const m = 10, esq = [[b.x0 - m, b.y0 - m], [b.x1 + m, b.y0 - m], [b.x0 - m, b.y1 + m], [b.x1 + m, b.y1 + m]].filter(e => e[0] > 6 && e[0] < P.w - 6 && e[1] > MURO && e[1] < P.h - 4);
  const ok = esq.filter(e => !P.obst.some(o => cruza(o, a, e) || cruza(o, e, z))).sort((e, f) => Math.hypot(e[0] - a[0], e[1] - a[1]) + Math.hypot(z[0] - e[0], z[1] - e[1]) - Math.hypot(f[0] - a[0], f[1] - a[1]) - Math.hypot(z[0] - f[0], z[1] - f[1]));
  if (ok.length) return [ok[0], z];
  const dos = []; for (const e of esq) for (const f of esq) if (e !== f && !P.obst.some(o => cruza(o, a, e) || cruza(o, e, f) || cruza(o, f, z))) dos.push([e, f]);
  dos.sort((u, v) => largo([a, ...u, z]) - largo([a, ...v, z])); return dos.length ? [...dos[0], z] : [z]; }
const largo = ps => ps.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - ps[i][0], p[1] - ps[i][1]), 0);

// ---------------------------------------------------------------- de una pieza a otra, sin cortes
/* Al cambiar de pieza, la vista se desliza hacia ella, por el lado de la puerta por donde se pasa —la que se deja sale por el
   otro lado—; al salir afuera o al volver, una se disuelve en la otra. cambio: { antes: lo último que se vio, dir, desde } */
const DESLIZA = 650, copiaDe = c => { const q = document.createElement('canvas'); q.width = c.width; q.height = c.height; q.getContext('2d').drawImage(c, 0, 0); return q; };
function haciaPieza(de, a){ if (!PIEZAS[de]?.w || !PIEZAS[a]?.w) return null; const m = PIEZAS[de].puertas[rutaPiezas(de, a)[1]]?.muro; return { n: [0, -1], s: [0, 1], e: [1, 0], o: [-1, 0] }[m] || [0, de === 'pasillo' ? 1 : -1]; }
function deslizar(g, cv, { antes, dir, desde }, ahora){ const f = Math.max(0, (ahora - desde) / DESLIZA); if (f >= 1) return false; const u = f * f * (3 - 2 * f), nueva = dir && copiaDe(cv);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  if (!dir) { g.globalAlpha = 1 - u; g.drawImage(antes, 0, 0, cv.width, cv.height); }
  else { const [dx, dy] = dir; g.fillStyle = '#2a1d14'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(antes, -dx * u * cv.width, -dy * u * cv.height, cv.width, cv.height); g.drawImage(nueva, dx * (1 - u) * cv.width, dy * (1 - u) * cv.height); }
  g.restore(); return true; }

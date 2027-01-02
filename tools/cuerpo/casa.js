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
const K7 = 1.0;          // (px del plano → mundo: la cocina, 250×160 —una persona mide unos 60: unas 4 × 2,7 personas—)
const K_MAPA = 1.4 * 300 / 260;      // (la escala del mapa —el patio, el granero, los caminos—: la de antes; la casa, más chica, se
                         // pone en su rectángulo del mapa con la puerta del patio donde estaba)
const ALTO = 80;         // (un piso, en el mundo: del suelo al suelo de arriba)
const PUERTA = 30, VENTANA = 22, ESC_ANCHO = 26, ESC_PASOS = 12, ESC_PIE = 30, ESC_LARGO = 70;   // (en px del plano)

/* Las buhardillas: piezas de arriba bajo el techo de la casa. El cielo baja hacia los lados —lados: los muros más bajos,
   de «bajo» de alto; el cielo llega a lo alto a «ancho» px de ellos—. La pieza de Ana es la del hastial del este: la
   ventana en el medio del muro del fondo, el cielo inclinado a la izquierda y a la derecha. */
const BUHARDILLAS = { pieza: { lados: ['y0'], bajo: 44, ancho: 38 }, cuarto_de_la_cocina: { lados: ['x0', 'x1'], bajo: 20, ancho: 53 } };

/* El porche: delante de la puerta del patio, en el muro del sur —de «de» a «a», en x; «fondo» px hacia afuera—: el
   entablado, los pilares blancos, la baranda —abierta frente a la puerta, con un escalón— y el techito verde. */
const PORCHE = { de: 100, a: 220, fondo: 34, alto: 64 };

/* Lo de afuera que se ve por las ventanas, en px del plano (y hacia el sur; la casa ocupa de 0 a W y de 0 a H): el granero
   y el corral —con el mapa, de donde los pone el mapa; sin él, donde están en jugar.html— y los
   árboles de la novela: «great patriarchal willows» a un lado del patio de atrás y «prim Lombardies» al otro; el huerto
   de cerezos que se ve por la ventana del este de la cocina; los abedules de la hondonada del arroyo; la Reina de las
   Nieves, el cerezo frente a la ventana de Ana; y los abetos del bosque, detrás. Lejos de las ventanas —a 5 m o más—,
   menos la Reina de las Nieves: de cerca, un tronco tapa toda la ventana. */
const PAISAJE = (() => { let r = 7; const R = () => (r = (r * 16807) % 2147483647) / 2147483647, A = [];
  for (const [x, y] of [[-120, 330], [-150, 420], [-90, 500], [10, 560]]) A.push({ que: 'sauce', x, y, s: 1.1 + R() * .2 });
  for (let x = 120; x <= 340; x += 44) A.push({ que: 'alamo', x: x + R() * 8, y: 610 + R() * 10, s: .95 + R() * .15 });
  for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) A.push({ que: 'cerezo', x: 470 + i * 55 + (j % 2) * 24, y: 140 + j * 55, s: .9 + R() * .2 });
  A.push({ que: 'cerezo', x: 355, y: 22, s: 1.35 });
  for (let k = 0; k < 9; k++) A.push({ que: 'abedul', x: 800 + R() * 140, y: 230 + R() * 220, s: .85 + R() * .3 });
  for (let x = -520; x <= 900; x += 48) for (let f = 0; f < 2; f++) A.push({ que: 'abeto', x: x + R() * 30, y: -300 - f * 55 - R() * 40, s: 1 + R() * .35 });
  for (let x = -420; x <= 800; x += 60) A.push({ que: 'abeto', x: x + R() * 30, y: 1050 + R() * 60, s: 1.1 + R() * .3 });
  return { granero: { x: -508, y: 24, w: 236, h: 136, zA: 92, zL: 150 }, corral: { x: -183, y: 91, w: 163, h: 110 }, arboles: A }; })();

/* Lo de adentro (en px del plano, como las piezas): lo que usa la escena —escena.html lo pasa al mundo con enPlano— y lo
   que dibuja el plano. a×b: lo que ocupa en el suelo, en px del plano (para el plano); lo demás es de la escena. */
const AMUEBLADO = [
  // (la cocina, en el ala: la estufa de hierro contra el muro del vestíbulo, con su tubo a la chimenea; la mesa al medio, con
  // sus sillas —Ana al sur, Marilla y Matthew al norte, a 27 del medio, donde se sientan—; el fregadero con la bomba, bajo
  // la ventana del oeste, la del patio de atrás; el sofá —«the lounge», donde Matthew dormita— bajo la del este, la del
  // huerto, «greened over by a tangle of vines»; la alacena con repisas; la mantequera; la alfombra trenzada a la puerta)
  { lugar: 'cocina', id: 'estufa', cosa: 'estufa', piso: 0, en: [150, 177], giro: 90, alto: 22, tubo: 80, respaldo: true, frente: 0, lejos: 13 },
  { lugar: 'cocina', id: 'mesa', cosa: 'mesa', piso: 0, en: [154, 232], giro: 0, alto: 25, ma: 28, mb: 16, mantel: 'cuadros' },   // (56 × 32: unos 1,55 × 0,9 m)
  { lugar: 'cocina', id: 'silla_ana', cosa: 'silla', piso: 0, en: [154, 259], giro: 90 },
  { lugar: 'cocina', id: 'silla_marilla', cosa: 'silla', piso: 0, en: [170, 207], giro: -90 },
  { lugar: 'cocina', id: 'silla_matthew', cosa: 'silla', piso: 0, en: [138, 207], giro: -90 },
  { lugar: 'cocina', id: 'silla', cosa: 'silla', piso: 0, en: [117, 232], giro: 0 },
  { lugar: 'cocina', id: 'fregadero', cosa: 'fregadero', piso: 0, alto: 24, en: [107, 264], giro: 90, frente: -90, bomba: true },
  { lugar: 'cocina', id: 'alacena', cosa: 'caja', piso: 0, a: 26, b: 8, alto: 44, color: '#9a6e44', tapa: '#b0855a', en: [207, 173], frente: 0 },
  { lugar: 'cocina', id: 'repisas', cosa: 'estante', piso: 0, a: 26, z0: 50, en: [207, 173], giro: 0 },
  { lugar: 'cocina', id: 'mantequera', cosa: 'mantequera', piso: 0, alto: 17, palo: 6, en: [125, 277], giro: -90, frente: 90, lejos: 13 },
  { lugar: 'cocina', id: 'sofa', cosa: 'sofa', piso: 0, largo: 46, en: [211, 260], giro: -90 },
  { lugar: 'cocina', id: 'ventana', cosa: 'ventana', piso: 0, en: [102, 228], giro: 90, frente: -90, lejos: 16 },
  { lugar: 'cocina', id: 'ventana_este', cosa: 'ventana', piso: 0, en: [218, 226], giro: -90, frente: 90, lejos: 16, maceta: true },
  { lugar: 'cocina', id: 'perchero', cosa: 'perchero', piso: 0, a: 24, en: [103, 196], giro: 90 },   // (entre la ventana del oeste y la puerta del vestíbulo: ahí cuelga Ana el sombrero)
  { lugar: 'cocina', id: 'alfombra', cosa: 'alfombra', piso: 0, en: [165, 273], giro: 0, a: 30, b: 18 },
  // (la despensa —«the room pantry»—: repisas; el vestíbulo: la mesa del vestíbulo, donde Ana dejó el sombrero)
  { lugar: 'despensa', id: 'repisas', cosa: 'estante', piso: 0, a: 44, z0: 30, repisas: 4, en: [226, 103], giro: 0 },
  { lugar: 'despensa', id: 'repisas2', cosa: 'estante', piso: 0, a: 30, z0: 30, repisas: 4, en: [255, 138], giro: -90 },
  { lugar: 'escalera', id: 'mesa', cosa: 'mesa', piso: 0, alto: 24, ma: 5, mb: 9, en: [107, 22], giro: 0 },
  // (la sala, la de las visitas: el sofá, una mesita, un sillón, la alfombra; el cuarto de estar, el de todos los días)
  { lugar: 'sala', id: 'sofa', cosa: 'sofa', piso: 0, largo: 46, en: [46, 8], giro: 0 },
  { lugar: 'sala', id: 'mesita', cosa: 'mesa', piso: 0, alto: 22, ma: 9, mb: 9, en: [46, 36], giro: 0, mantel: 'encaje' },
  { lugar: 'sala', id: 'sillon', cosa: 'caja', piso: 0, a: 14, b: 14, alto: 12, color: '#9a5a4a', tapa: '#b06e5c', en: [84, 76], giro: 0 },
  { lugar: 'sala', id: 'alfombra', cosa: 'alfombra', piso: 0, en: [46, 52], giro: 0, a: 50, b: 34, colores: ['#6a3a4a', '#c9a46a', '#7a8a5a', '#a8644a', '#d8c08a'] },
  { lugar: 'cuarto_de_estar', id: 'sofa', cosa: 'sofa', piso: 0, largo: 46, en: [252, 50], giro: -90 },
  // (la mesita del té, con dos sillas: Ana al sur, la visita al norte —donde Diana se toma el cordial, cap. 16—)
  { lugar: 'cuarto_de_estar', id: 'ventana', cosa: 'ventana', piso: 0, en: [178, 2], giro: 0, frente: 0, lejos: 14 },   // (la del frente: por ahí se ve venir a Diana)
  { lugar: 'cuarto_de_estar', id: 'mesa', cosa: 'mesa', piso: 0, alto: 24, ma: 13, mb: 10, en: [208, 48], giro: 0, mantel: 'encaje' },
  { lugar: 'cuarto_de_estar', id: 'silla_ana', cosa: 'silla', piso: 0, en: [208, 70], giro: 90 },
  { lugar: 'cuarto_de_estar', id: 'silla_visita', cosa: 'silla', piso: 0, en: [208, 26], giro: -90 },
  { lugar: 'cuarto_de_estar', id: 'sillon', cosa: 'caja', piso: 0, a: 14, b: 14, alto: 12, color: '#6a7a4a', tapa: '#7e8e5c', en: [246, 14], giro: 0 },
  // (el armario —«the sitting-room closet»—, contra el muro de la despensa: en la repisa de arriba, la botella que Ana creyó de cordial)
  { lugar: 'cuarto_de_estar', id: 'armario', cosa: 'caja', puertas: true, piso: 0, a: 30, b: 12, alto: 56, color: '#7a5236', tapa: '#8e6544', en: [240, 91], giro: 180, frente: 180, lejos: 13 },
  // (el banquito, a la derecha de quien abre el armario: para alcanzar la repisa de arriba —gestos.js: SITIOS_BANQUITO—)
  { lugar: 'cuarto_de_estar', id: 'banquito', cosa: 'banquito', piso: 0, a: 4.5, b: 4.5, alto: 9, en: [224, 64], giro: 90 },
  { lugar: 'cuarto_de_estar', id: 'alfombra', cosa: 'alfombra', piso: 0, en: [212, 54], giro: 90, a: 44, b: 30 },
  // (la pieza de Matthew, abajo y chica, cerca de la estufa)
  { lugar: 'pieza_matthew', id: 'cama', cosa: 'cama', piso: 0, largo: 52, cabeza: -1, alto: 14, en: [28, 134], giro: 180, frente: 0, colcha: ['#4a5a6a', '#e9e0d0'] },
  { lugar: 'pieza_matthew', id: 'silla', cosa: 'silla', piso: 0, en: [80, 158], giro: 90 },
  { lugar: 'pieza_matthew', id: 'comoda', cosa: 'caja', piso: 0, a: 22, b: 10, alto: 30, color: '#7a5236', tapa: '#8e6544', en: [70, 100], giro: 0 },
  /* (arriba: la pieza de Ana, en el hastial del este, como la cuenta la novela: «In one corner was the bed, a high,
     old-fashioned one, with four dark, low-turned posts. In the other corner was the aforesaid three-cornered table... Above
     it hung a little six-by-eight mirror. Midway between table and bed was the window... and opposite it was the
     wash-stand», con la alfombra redonda trenzada al medio y la silla amarilla) */
  { lugar: 'pieza', id: 'ventana', cosa: 'ventana', piso: 1, en: [255, 46], giro: -90, frente: 90, lejos: 16 },
  { lugar: 'pieza', id: 'cama', cosa: 'cama', piso: 1, largo: 52, cabeza: -1, alto: 14, en: [232, 15], giro: -90, frente: 180, colcha: true },
  { lugar: 'pieza', id: 'mesita', cosa: 'mesa', piso: 1, alto: 22, ma: 6, mb: 6, en: [250, 82], giro: 0 },
  { lugar: 'pieza', id: 'espejo', cosa: 'espejo', piso: 1, en: [258, 82], giro: -90 },
  { lugar: 'pieza', id: 'perchero', cosa: 'perchero', piso: 1, a: 24, en: [220, 91], giro: 180 },
  { lugar: 'pieza', id: 'lavatorio', cosa: 'lavatorio', piso: 1, en: [166, 76], giro: 90 },
  { lugar: 'pieza', id: 'silla', cosa: 'silla', piso: 1, en: [192, 84], giro: 90, color: '#c9a640' },
  { lugar: 'pieza', id: 'alfombra', cosa: 'alfombra', piso: 1, en: [208, 50], giro: 0, a: 26, b: 26 },
  { lugar: 'pieza_marilla', id: 'cama', cosa: 'cama', piso: 1, largo: 52, cabeza: -1, alto: 14, en: [28, 36], giro: 180, frente: 0, colcha: ['#6a4a5a', '#e9e0d0'] },
  { lugar: 'pieza_marilla', id: 'silla', cosa: 'silla', piso: 1, en: [82, 14], giro: -90 },
  { lugar: 'pieza_marilla', id: 'comoda', cosa: 'caja', piso: 1, a: 22, b: 10, alto: 30, color: '#7a5236', tapa: '#8e6544', en: [70, 88], giro: 0 },
  { lugar: 'cuarto_de_huespedes', id: 'cama', cosa: 'cama', piso: 1, largo: 52, cabeza: -1, alto: 16, en: [28, 134], giro: 180, frente: 0, colcha: ['#f2eee4', '#ffffff'] },
  { lugar: 'cuarto_de_huespedes', id: 'comoda', cosa: 'caja', piso: 1, a: 22, b: 10, alto: 30, color: '#7a5236', tapa: '#8e6544', en: [70, 162], giro: 0 },
  { lugar: 'cuarto_de_costura', id: 'mesa', cosa: 'mesa', piso: 1, alto: 24, ma: 14, mb: 9, en: [214, 134], giro: 0 },
  { lugar: 'cuarto_de_costura', id: 'silla', cosa: 'silla', piso: 1, en: [214, 150], giro: 90 },
  { lugar: 'cuarto_de_costura', id: 'baul', cosa: 'caja', piso: 1, a: 24, b: 12, alto: 14, color: '#6a4a30', tapa: '#7e5a3c', en: [244, 161], giro: 0 },
  // (el cuarto de arriba de la cocina, bajo el techo del ala: el catre que Marilla le preparó al muchacho que esperaban)
  { lugar: 'cuarto_de_la_cocina', id: 'cama', cosa: 'cama', piso: 1, largo: 50, cabeza: -1, alto: 10, en: [128, 250], giro: 90, frente: -90 },
  { lugar: 'cuarto_de_la_cocina', id: 'baul', cosa: 'caja', piso: 1, a: 24, b: 12, alto: 12, color: '#6a4a30', tapa: '#7e5a3c', en: [198, 272], giro: 0 },
];

/* Las vistas fijas: cámaras puestas en una pieza, como los planos del anime —desde arriba de la cocina, la mesa de frente,
   la puerta del patio, el pasillo hacia la escalera, la pieza de Ana desde la puerta—. En px del plano; z, sobre el
   suelo de ese piso (el ojo de una persona, a unos 55). En jugar.html, 📷 las recorre; en el editor se mueven. */
const VISTAS = [
  { id: 'cocina_arriba', nombre: 'la cocina, desde arriba', piso: 0, pieza: 'cocina', ojo: [216, 173, 76], mira: [139, 250, 8] },
  { id: 'mesa', nombre: 'la mesa, de frente', piso: 0, pieza: 'cocina', ojo: [160, 282, 52], mira: [160, 215, 26] },
  { id: 'mesa_lado', nombre: 'la mesa, de lado, con la ventana del patio', piso: 0, pieza: 'cocina', ojo: [216, 230, 48], mira: [102, 228, 34] },
  { id: 'ventana_huerto', nombre: 'la ventana del huerto, con el sofá', piso: 0, pieza: 'cocina', ojo: [109, 204, 50], mira: [218, 236, 30] },
  { id: 'puerta_patio', nombre: 'la puerta del patio', piso: 0, pieza: 'cocina', ojo: [107, 173, 56], mira: [164, 286, 38] },
  { id: 'desde_el_vestibulo', nombre: 'la cocina, desde la puerta del vestíbulo', piso: 0, pieza: 'cocina', ojo: [115, 172, 60], mira: [190, 259, 30] },
  { id: 'fregadero', nombre: 'el fregadero', piso: 0, pieza: 'cocina', ojo: [173, 250, 56], mira: [104, 259, 30] },
  { id: 'escalera', nombre: 'la escalera, desde la puerta de la cocina', piso: 0, pieza: 'escalera', ojo: [108, 165, 50], mira: [148, 50, 52] },
  { id: 'sala', nombre: 'la sala', piso: 0, pieza: 'sala', ojo: [96, 90, 56], mira: [33, 17, 24] },
  { id: 'pasillo', nombre: 'el pasillo de arriba', piso: 1, pieza: 'pasillo', ojo: [116, 165, 60], mira: [130, 4, 30] },
  { id: 'pieza_ana', nombre: 'la pieza de Ana, desde la puerta', piso: 1, pieza: 'pieza', ojo: [163, 47, 58], mira: [258, 47, 34] },
  { id: 'ventana_ana', nombre: 'la ventana de Ana, entre la cama y la mesita', piso: 1, pieza: 'pieza', ojo: [173, 68, 56], mira: [260, 44, 40] },
  { id: 'cama_ana', nombre: 'la cama de Ana', piso: 1, pieza: 'pieza', ojo: [189, 81, 52], mira: [237, 13, 14] },
];

/* (TB: el plano y, si no es Tejas Verdes, lo suyo: amueblado, buhardillas, porche, estilo —los colores de afuera—, colores —los de adentro—, chimenea, paisaje.
   La escalera y el pasillo son las piezas que se llaman así: «escalera…», «pasillo…») */
function crear(TB){
  const MUEBLES = TB.amueblado || AMUEBLADO, BUHAR = TB.buhardillas || BUHARDILLAS, SUBE = Object.keys(TB.plano.piezas).find(k => /^escalera/.test(k)) || 'escalera';
  const PL = TB.plano, casa = (TB.cosas || []).find(c => c.que === 'casa');
  const P = Object.entries(PL.piezas).map(([id, p]) => ({ id, ...p }));
  const W = Math.max(...P.filter(p => p.piso === 0).map(p => p.x + p.w)), H = Math.max(...P.filter(p => p.piso === 0).map(p => p.y + p.h));
  const KM = casa ? W * K_MAPA / casa.w : K7, c = TB.c, x0 = TB.x0 ?? 0, y0 = TB.y0 ?? 0;
  const CEL = c * KM;
  // (el mapa: el centro del cuadrante i,j es [i·CEL, −j·CEL]; el y del mapa crece hacia el sur, el del mundo hacia el norte)
  const mapa = (mx, my) => [(mx - x0 - c / 2) * KM, -(my - y0 - c / 2) * KM];
  // (dónde va la casa: en su rectángulo del mapa, con la puerta del patio donde la pone el mapa —K_MAPA—; o donde se diga)
  const af0 = Object.values(PL.afuera || {})[0]?.en || [0, 0], O0 = casa ? mapa(casa.x, casa.y) : [0, 0];
  const O = TB.origen || (casa ? [O0[0] + af0[0] * (K_MAPA - K7), O0[1] - af0[1] * (K_MAPA - K7)] : [0, 0]);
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
    // (las ventanas: en lo que da afuera de la casa —el contorno del piso de abajo—, por pieza; primero, las de los muebles
    // —las con cortinas—: el muro se abre donde están; después, solas, donde no estorban)
    const contorno = M => M.ext;   // (un muro con una sola pieza: da afuera —la casa puede ser una L—)
    for (const m of MUEBLES.filter(m => m.cosa === 'ventana' && m.piso === piso)) {
      const M = lista.find(M => contorno(M) && Math.abs((M.o === 'h' ? m.en[1] : m.en[0]) - M.k) < 8 && (M.o === 'h' ? m.en[0] : m.en[1]) > M.a + VENTANA / 2 && (M.o === 'h' ? m.en[0] : m.en[1]) < M.b - VENTANA / 2);
      if (!M) continue; const t = M.o === 'h' ? m.en[0] : m.en[1]; m.cara = Math.abs((M.o === 'h' ? m.en[1] : m.en[0]) - M.k) * K7 - GRUESO * .8;   // (dónde está la cara del muro, desde la ventana: ahí cuelgan las cortinas)
      M.huecos.push({ t0: t - VENTANA / 2, t1: t + VENTANA / 2, tipo: 'ventana' }); ventanas.push({ piso, en: punto(M, t), o: M.o, pieza: m.lugar, cortinas: true }); }
    for (const p of P.filter(p => p.piso === piso)) for (const [o, k, a, b, lado] of [['h', p.y, p.x, p.x + p.w, 'y0'], ['h', p.y + p.h, p.x, p.x + p.w, 'y1'], ['v', p.x, p.y, p.y + p.h, 'x0'], ['v', p.x + p.w, p.y, p.y + p.h, 'x1']]) {
      if (BUHAR[p.id]?.lados.includes(lado)) continue;   // (en el muro bajo de una buhardilla no hay ventana)
      const M = lista.find(M => M.o === o && M.k === k && M.a <= a + .5 && M.b >= b - .5 && contorno(M)); if (!M) continue;
      const largo = b - a, n = largo >= 140 ? 2 : largo >= 50 ? 1 : 0;
      for (let i = 1; i <= n; i++) { const t = a + largo * i / (n + 1);
        if (M.huecos.some(h => h.t1 + 14 > t - VENTANA / 2 && h.t0 - 14 < t + VENTANA / 2)) continue;
        if (MUEBLES.some(m => (m.cosa === 'ventana' || m.cosa === 'chimenea') && m.piso === piso && Math.hypot(m.en[0] - punto(M, t)[0], m.en[1] - punto(M, t)[1]) < (m.cosa === 'chimenea' ? 42 : 20))) continue;   // (ahí está la ventana de la escena, con sus cortinas)
        M.huecos.push({ t0: t - VENTANA / 2, t1: t + VENTANA / 2, tipo: 'ventana' }); ventanas.push({ piso, en: punto(M, t), o, pieza: p.id }); } }
    for (const M of lista) { M.huecos.sort((x, y) => x.t0 - y.t0); M.pa = punto(M, M.a); M.pb = punto(M, M.b); }
    muros[piso] = lista;
  }
  // (lo macizo de un muro: sin los huecos de las puertas; las ventanas, para el corte, son muro: están más arriba)
  const macizos = (M, conVentanas) => { const r = []; let t = M.a;
    for (const h of M.huecos) { if (h.tipo === 'ventana' && !conVentanas) continue; if (h.t0 > t) r.push([t, h.t0]); t = Math.max(t, h.t1); }
    if (t < M.b) r.push([t, M.b]); return r; };

  /* (la escalera, como en las casas de campo de la época —un tramo recto, empinado y corto, pegado a un muro del
     vestíbulo—: su cabeza es la puerta escalera–pasillo —el rombo—; su pie, hacia el muro de enfrente, a un paso (ESC_PIE) de él. Sube de
     z 0 a z ALTO. y: [el menor, el mayor]; pie y cabeza, en y; s, hacia dónde sube) */
  const pB = PL.puertas.find(([a, b]) => [a, b].includes(SUBE) && PL.piezas[a === SUBE ? b : a]?.piso === 1), pzE = PL.piezas[SUBE];
  const escalera = pB && pzE ? (() => { const [cx, cab] = pB[2], arr = Math.abs(cab - pzE.y) > Math.abs(pzE.y + pzE.h - cab), muro = arr ? pzE.y : pzE.y + pzE.h, libre = Math.max(4, Math.min(ESC_PIE, Math.abs(muro - cab) - ESC_LARGO)), pie = muro + (arr ? libre : -libre);   // (delante del primer escalón, piso libre: dónde pararse para subir)
   
    return { x: [cx - ESC_ANCHO / 2, cx + ESC_ANCHO / 2], y: [Math.min(pie, cab), Math.max(pie, cab)], pie, cabeza: cab, s: Math.sign(cab - pie), pasos: ESC_PASOS }; })() : null;
  // (la altura del suelo en un punto del piso de abajo: en la escalera, el escalón; arriba del tramo, ya el piso de arriba)
  const zEscalera = (px, py) => { const e = escalera; if (!e || px < e.x[0] - 6 || px > e.x[1] + 6 || (py - e.pie) * e.s < -2) return 0;
    const pz = PL.piezas[SUBE]; if (!pz || px < pz.x || px > pz.x + pz.w || py < pz.y - 1 || py > pz.y + pz.h + 1) return 0;
    if ((py - e.cabeza) * e.s > 8) return 0;   // (más allá de la cabeza del tramo, abajo, sigue el suelo del vestíbulo: hacia la puerta de adelante)
    const f = Math.max(0, Math.min(1, (py - e.pie) / (e.cabeza - e.pie))); return Math.round(f * e.pasos) / e.pasos * ALTO; };
  // (la altura del suelo en el mundo, según el área: afuera 0; abajo, 0 o la escalera; arriba, un piso)
  const zSuelo = (area, x, y) => area === 'piso1' ? ALTO : area === 'piso0' ? zEscalera(...delPlano(x, y)) : 0;
  // (el alto del cielo, sobre el suelo de su piso, en un punto de una pieza: ALTO, o menos en una buhardilla)
  const techo = (id, px, py) => { const B = BUHAR[id], p = PL.piezas[id]; if (!B || !p) return ALTO;
    const d = Math.min(...B.lados.map(l => ({ y0: py - p.y, y1: p.y + p.h - py, x0: px - p.x, x1: p.x + p.w - px })[l]));
    return B.bajo + (ALTO - B.bajo) * Math.max(0, Math.min(1, d / B.ancho)); };
  // (la baranda del hueco, arriba: sus lados —menos la cabeza, por donde se baja, y los que van pegados a un muro—)
  const baranda = () => { const e = escalera; if (!e) return []; const x0 = e.x[0], x1 = e.x[1];
    const lados = [[[x0, e.y[0]], [x0, e.y[1]]], [[x1, e.y[0]], [x1, e.y[1]]], [[x0, e.pie], [x1, e.pie]]];
    const pegado = ([a, b]) => PL.piezas && Object.values(PL.piezas).some(p => p.piso === 1 && (a[0] === b[0] ? Math.abs(a[0] - p.x) < 5 || Math.abs(a[0] - p.x - p.w) < 5 : Math.abs(a[1] - p.y) < 5 || Math.abs(a[1] - p.y - p.h) < 5) && a[0] >= p.x - 5 && a[0] <= p.x + p.w + 5 && a[1] >= p.y - 5 && a[1] <= p.y + p.h + 5);
    return lados.filter(l => !pegado(l)); };
  /* (las alas: la casa del piso de abajo, en franjas de y con el mismo ancho —una casa en L, como las de la isla: el
     cuerpo y el ala de la cocina—. La más grande, el cuerpo, de dos pisos, con el lomo a lo largo; las otras, más bajas —el
     alero a ALTO + 20: arriba, el cuarto queda bajo el techo— y con el lomo hacia afuera del cuerpo, que llega a su alero) */
  const P0 = P.filter(p => p.piso === 0), ys = [...new Set(P0.flatMap(p => [p.y, p.y + p.h]))].sort((a, b) => a - b), alas = [];
  for (let i = 0; i < ys.length - 1; i++) { const ym = (ys[i] + ys[i + 1]) / 2, cub = P0.filter(p => p.y < ym && p.y + p.h > ym); if (!cub.length) continue;
    const x0 = Math.min(...cub.map(p => p.x)), x1 = Math.max(...cub.map(p => p.x + p.w)), u = alas[alas.length - 1];
    if (u && u.x0 === x0 && u.x1 === x1 && u.y1 === ys[i]) u.y1 = ys[i + 1]; else alas.push({ x0, x1, y0: ys[i], y1: ys[i + 1] }); }
  alas.sort((a, b) => (b.x1 - b.x0) * (b.y1 - b.y0) - (a.x1 - a.x0) * (a.y1 - a.y0));
  alas.forEach((A, i) => { A.cuerpo = i === 0; A.lomo = i === 0 ? (A.x1 - A.x0 >= A.y1 - A.y0 ? 'x' : 'y') : (alas[0].lomo === 'x' ? 'y' : 'x');
    const ancho = A.lomo === 'x' ? A.y1 - A.y0 : A.x1 - A.x0; A.zA = i === 0 || PL.pisos.length < 2 ? PL.pisos.length * ALTO : ALTO + 20;
    A.zL = i === 0 ? A.zA + ancho * K7 * .3 : Math.max(A.zA + 20, alas[0].zA);
    A.zr = (x, y) => { const m = A.lomo === 'x' ? (A.y0 + A.y1) / 2 : (A.x0 + A.x1) / 2, d = Math.abs((A.lomo === 'x' ? y : x) - m); return A.zL - (A.zL - A.zA) * Math.min(1, d / (ancho / 2)); }; });
  const enAla = (x, y, m = 0) => alas.find(A => x >= A.x0 - m && x <= A.x1 + m && y >= A.y0 - m && y <= A.y1 + m);
  const dentro = (x, y) => P0.some(p => x > p.x && x < p.x + p.w && y > p.y && y < p.y + p.h);
  // (los bordes de afuera: los muros de afuera del piso de abajo, juntos los seguidos, con su normal hacia afuera)
  const bordes = [];
  for (const M of (muros[0] || []).filter(M => M.ext)) { const p = P.find(q => q.id === M.piezas[0] && q.piso === 0), n = M.o === 'h' ? [0, Math.sign(M.k - (p.y + p.h / 2))] : [Math.sign(M.k - (p.x + p.w / 2)), 0];
    const u = bordes.find(B => B.o === M.o && B.k === M.k && B.fuera[0] === n[0] && B.fuera[1] === n[1] && (B.b === M.a || B.a === M.b));
    if (u) { u.a = Math.min(u.a, M.a); u.b = Math.max(u.b, M.b); } else bordes.push({ o: M.o, k: M.k, a: M.a, b: M.b, fuera: n }); }
  for (const B of bordes) { B.pa = B.o === 'h' ? [B.a, B.k] : [B.k, B.a]; B.pb = B.o === 'h' ? [B.b, B.k] : [B.k, B.b]; const m = [(B.pa[0] + B.pb[0]) / 2 - B.fuera[0], (B.pa[1] + B.pb[1]) / 2 - B.fuera[1]];
    B.ala = enAla(...m, .5); B.punta = B.ala && (B.ala.lomo === 'x' ? B.o === 'v' : B.o === 'h'); }
  // (lo de afuera: con el mapa, el granero y el corral donde él los pone)
  const deMapa = o => { const a = delPlano(...mapa(o.x, o.y)), b = delPlano(...mapa(o.x + o.w, o.y + o.h)); return { x: Math.min(a[0], b[0]), y: Math.min(a[1], b[1]), w: Math.abs(b[0] - a[0]), h: Math.abs(b[1] - a[1]) }; };
  const grM = (TB.cosas || []).find(c => c.que === 'granero'), coM = (TB.cosas || []).find(c => c.que === 'cerco');
  const paisaje = TB.paisaje === null ? null : { ...PAISAJE, granero: grM && casa ? deMapa(grM) : PAISAJE.granero, corral: coM && casa ? deMapa(coM) : PAISAJE.corral };
  return { buhar: BUHAR, sube: SUBE, galeria: TB.porche || PORCHE, estilo: TB.estilo, colores: TB.colores, muebles: MUEBLES, ...(TB.chimenea !== undefined ? { chimenea: TB.chimenea } : {}), K7, KM, CEL, ALTO, W, H, O, casa, mapa, enPlano, delPlano, techo, alas, enAla, dentro, bordes, paisaje, muros, macizos, ventanas, puertas, escalera, baranda, zEscalera, zSuelo, piezas: P, plano: PL };
}

/* ---------- en la escena: la casa en 3D, pieza por pieza en la lista del pintor ----------
   vista: dónde está quien mira la cámara —'afuera', 'piso0', 'piso1'—. Afuera, la casa entera, cerrada: los muros hasta
   el techo, con sus ventanas y su puerta, y el techo verde. Adentro, la casa de muñecas: el techo y el piso de arriba se
   sacan, los muros se cortan a CORTE de alto —se ve por encima—; arriba, el piso de abajo queda debajo del entablado.
   Cada muro va en trozos cortos a la lista (cosas: {d, f}), así una persona queda entre dos trozos, no delante de todo. */
const CORTE = 20, ZOCALO = 5, DINTEL = 70, GRUESO = 5, TROZO = 10;   // (GRUESO: el de un tabique, unos 14 cm; los de afuera, ×1.6)
const COL = { muro: '#efe9dc', jamba: '#b07c4e', marcoMadera: '#8a5a34', muroSombra: '#d9d0bd', borde: 'rgba(90,60,40,.55)', corte: '#b49a78', techo: '#5f8f5a', techoSombra: '#4c774a', ventana: '#b9d3dc', marco: '#5f7a42', puerta: '#d9dcc0',
  suelo: ['#9a5a3c', '#94583c'], entablado: '#cdb48c', escalon: '#c4925e', costado: '#a3aecb', baranda: '#7a5a3e', postigo: '#6f8f4a',
  // (adentro: abajo, papel mural lila con sus dibujitos y el friso de madera abajo; arriba, las paredes lisas, verde azulado)
  papel: ['#bdb8d8', '#8fb0b2'], dibujito: ['rgba(110,80,130,.55)', null], friso: ['#a3aecb', '#7d9fa2'], cielo: ['#e9e4f0', '#c8dcda'], falda: ['#dcd6e6', '#a9c4c4'], porche: '#b8956a', pilar: '#f2efe6' };
const COL0 = COL;   // (los de Tejas Verdes; cada casa puede tener los suyos: C.colores)
const FRISO = 26;   // (la altura del friso, sobre el suelo)
// (¿el centro del hueco —una lista de puntos del plano— cae en la pieza p?)
const dentroDe = (p, hu) => { if (!hu) return false; const m = [(hu[0][0] + hu[2][0]) / 2, (hu[0][1] + hu[2][1]) / 2]; return m[0] > p.x && m[0] < p.x + p.w && m[1] > p.y && m[1] < p.y + p.h; };
// (una mancha de acuarela de cada color, pintada una vez: después se estampa al tamaño que toque)
const SELLOS = new Map(), sello = col => { let q = SELLOS.get(col); if (q) return q; q = document.createElement('canvas'); q.width = q.height = 48; const c = q.getContext('2d'), G = c.createRadialGradient(24, 24, 0, 24, 24, 24); G.addColorStop(0, col); G.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); c.fillStyle = G; c.fillRect(0, 0, 48, 48); SELLOS.set(col, q); return q; };
function dibujar3d(g, C, o, cosas, vista, E, opc = {}){
  const COL = C.colores ? { ...COL0, ...C.colores } : COL0;
  const { x: sx, y: sy, s } = o, Pp = p => { const q = E.pantalla(p); return [sx + q[0] * s, sy + q[1] * s]; };
  // (con perspectiva —el ojo adentro de la pieza—, lo que queda detrás del ojo se recorta: el polígono, en el mundo, contra
  // el plano a CERCA del ojo; una línea, igual)
  const persp = !!E.perspectiva(), CERCA = 4;
  const recorte = pts => { if (!persp) return pts; const out = [], d = pts.map(E.prof);
    for (let i = 0; i < pts.length; i++) { const j = (i + 1) % pts.length, a = pts[i], b = pts[j], da = d[i] - CERCA, db = d[j] - CERCA;
      if (da >= 0) out.push(a); if ((da >= 0) !== (db >= 0)) { const t = da / (da - db); out.push(a.map((v, k) => v + (b[k] - v) * t)); } } return out; };
  const seg = (a, b) => { if (persp) { const da = E.prof(a) - CERCA, db = E.prof(b) - CERCA; if (da < 0 && db < 0) return; if (da < 0) a = a.map((v, k) => v + (b[k] - v) * da / (da - db)); else if (db < 0) b = b.map((v, k) => v + (a[k] - v) * db / (db - da)); }
    g.moveTo(...Pp(a)); g.lineTo(...Pp(b)); };
  // (lo que se ve: la pantalla o, por un portal, su vano; lo que cae afuera no se pinta)
  const VE = opc.vano || (() => { const T = g.getTransform(), c = g.canvas; return [-T.e / T.a, -T.f / T.d, (c.width - T.e) / T.a, (c.height - T.f) / T.d]; })(), noVe = (x0, y0, x1, y1) => x1 < VE[0] || y1 < VE[1] || x0 > VE[2] || y0 > VE[3];
  const poly = (pts0, fill, stroke, lw = 1) => { const pts = recorte(pts0); if (pts.length < 3) return; const qs = pts.map(Pp); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of qs) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } if (noVe(x0 - lw, y0 - lw, x1 + lw, y1 + lw)) return; g.beginPath(); qs.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.closePath();
    if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } };
  const W3 = (piso, px, py, z) => [...C.enPlano(piso, px, py), z];
  const arriba = vista === 'piso1', afuera = vista === 'afuera';
  /* (los portales: con el ojo adentro, por las puertas abiertas se ve la pieza de al lado, por el hueco de la escalera el
     otro piso, por las ventanas afuera. opc.poblar(pieza, área, lista) —de quien dibuja— pone en la lista los muebles y la
     gente de esa pieza; nivel 1: la de al lado, dibujada a través del portal, sin portales propios) */
  const nivel = opc.nivel || 0, conPortales = persp && !!opc.poblar && !nivel;
  const ojoP = persp ? (() => { const q = E.perspectiva().ojo; return [...C.delPlano(q[0], q[1]), q[2]]; })() : null;
  const hueco = C.escalera ? (() => { const e = C.escalera; return [[e.x[0], e.y[0]], [e.x[1], e.y[0]], [e.x[1], e.y[1]], [e.x[0], e.y[1]]]; })() : null;
  // (un polígono con un agujero —el suelo o el cielo con el hueco de la escalera—: dos caminos, par-impar)
  const polyHueco = (pts0, hu0, fill, stroke, lw = 1) => { const A = recorte(pts0), B = recorte(hu0); if (A.length < 3) return; g.beginPath();
    for (const L of [A, B]) if (L.length >= 3) { L.forEach((p, i) => { const q = Pp(p); i ? g.lineTo(...q) : g.moveTo(...q); }); g.closePath(); }
    if (fill) { g.fillStyle = fill; g.fill('evenodd'); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } };
  /* LA CASA, EN DIBUJO —como la del juego original y con la misma tinta que la gente y los árboles (dibujo.js)—: cada línea a mano,
     de dos pasadas, que se pasa un poco en las esquinas y nunca es del todo recta. Z: sus colores (los de Tejas Verdes, o C.estilo) */
  const Z = { ...AFUERA, ...(C.estilo || {}) }, TINTA = 'rgba(70,42,26,.78)', KT0 = s / 2 <= 1.4 ? s / 2 : 1.4 + (s / 2 - 1.4) * .3, FP = persp ? E.perspectiva().F : 0; let sem = 7, KT = KT0; const az = () => { sem = (sem * 16807) % 2147483647; return sem / 2147483647; };
  const trazoA = (a, b, col = TINTA, w = 1, pasa = .9) => { if (persp) { const da = E.prof(a) - CERCA, db = E.prof(b) - CERCA; if (da < 0 && db < 0) return; if (da < 0) a = a.map((v, k) => v + (b[k] - v) * da / (da - db)); else if (db < 0) b = b.map((v, k) => v + (a[k] - v) * db / (db - da)); }
    const p = Pp(a), q = Pp(b), l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < .5) return; const u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], am = Math.min(l * .012, 1.5 * KT) + .25 * KT; g.strokeStyle = col; g.lineCap = 'round';
    for (let v = 0; v < (w >= .9 ? 2 : 1); v++) { const e = pasa * KT * az(), f = pasa * KT * az(), m1 = (az() - .5) * am * 2, m2 = (az() - .5) * am * 2, j = () => (az() - .5) * .8 * KT; g.lineWidth = w * KT * (v ? .6 : 1.05); g.beginPath(); g.moveTo(p[0] - u[0] * e + j(), p[1] - u[1] * e + j());
      g.bezierCurveTo(p[0] + u[0] * l * .33 - u[1] * m1, p[1] + u[1] * l * .33 + u[0] * m1, p[0] + u[0] * l * .67 - u[1] * m2, p[1] + u[1] * l * .67 + u[0] * m2, q[0] + u[0] * f + j(), q[1] + u[1] * f + j()); g.stroke(); } };
  const tinta = (L, w = 1, col = TINTA) => L.forEach((a, i) => trazoA(a, L[(i + 1) % L.length], col, w)), dib = (L, fill, w = 1) => { poly(L, fill, null); tinta(L, w); };
  /* (adentro la cámara se mueve: el pulso de cada línea sale de dónde está ella en el mundo —así no tiembla de un cuadro a otro—, y su grosor, de
     lo lejos que queda, como el de la gente) */
  const siembra = (a, b) => { sem = Math.abs(Math.round(a[0] * 73 + a[1] * 137 + a[2] * 311 + b[0] * 31 + b[1] * 179 + b[2] * 53)) % 2147483000 + 1; az(); az(); }, escalaEn = p => persp ? s * FP / Math.max(14, E.prof(p)) : s;
  const raya = (a, b, col = TINTA, w = 1, pasa = .5) => { if (!persp || (E.prof(a) > CERCA && E.prof(b) > CERCA)) { const p = Pp(a), q = Pp(b); if (noVe(Math.min(p[0], q[0]) - 4, Math.min(p[1], q[1]) - 4, Math.max(p[0], q[0]) + 4, Math.max(p[1], q[1]) + 4)) return; if (nivel || Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) < 60) w = Math.min(w, .89); } siembra(a, b); const k = escalaEn(a.map((v, i) => (v + b[i]) / 2)) / 2; KT = k <= 1.4 ? Math.max(.55, k) : 1.4 + (k - 1.4) * .3; trazoA(a, b, col, w, pasa); KT = KT0; };
  const marca = (L, w = 1, col = TINTA) => L.forEach((a, i) => raya(a, L[(i + 1) % L.length], col, w)), tabla = (L, col, w = .9) => { poly(L, col, col, .8); marca(L, w); };
  /* (la acuarela, dispareja: manchas suaves en lo que ya está recortado; en: el punto (u, v) de la superficie) */
  const aguada = (en, u0, u1, v0, v1, paso, cols) => { if (nivel) return; for (let u = Math.floor(u0 / paso), n = 0; u * paso < u1; u++) for (let v = Math.floor(v0 / paso); v * paso < v1; v++, n++) { sem = Math.abs(u * 7919 + v * 104729 + 17) % 2147483000 + 1; az(); az(); if (az() < .38) continue; const q = en((u + az()) * paso, (v + az()) * paso); if (persp && E.prof(q) < 12) continue;
    const c = Pp(q), r = paso * (.55 + .5 * az()) * escalaEn(q), k = cols[Math.floor(az() * cols.length)]; if (noVe(c[0] - r, c[1] - r, c[0] + r, c[1] + r)) continue; const cl = Math.min(1, (620 - r) / 300); if (cl <= 0) continue; g.globalAlpha = cl; g.drawImage(sello(k), c[0] - r, c[1] - r, 2 * r, 2 * r); g.globalAlpha = 1; } };
  const senda = L => { const q = recorte(L); if (q.length < 3) return; q.forEach((p, i) => { const c = Pp(p); i ? g.lineTo(...c) : g.moveTo(...c); }); g.closePath(); }, dentroDeEsto = (Ls, f, regla) => { g.save(); g.beginPath(); Ls.forEach(senda); g.clip(regla || 'nonzero'); f(); g.restore(); };
  // (los suelos: las piezas del piso que se ve; arriba, el entablado sobre todo el piso de abajo)
  const suelos = (piso, R) => { const z = piso ? C.ALTO : 0;
    if (piso && !R) for (const A of C.alas) poly([[A.x0, A.y0], [A.x1, A.y0], [A.x1, A.y1], [A.x0, A.y1]].map(([a, b]) => W3(0, a, b, z)), COL.entablado, COL.borde, 1.5);
    for (const p of C.piezas.filter(p => p.piso === piso && (!R || p === R))) {
      if (ojoP && ojoP[2] < z) continue;   // (de abajo —por el hueco de la escalera—, el suelo de arriba no se ve)
      const L = [[p.x, p.y], [p.x + p.w, p.y], [p.x + p.w, p.y + p.h], [p.x, p.y + p.h]].map(([a, b]) => W3(piso, a, b, z)), hu = piso === 1 && R && persp && hueco && (conPortales || nivel) && dentroDe(p, hueco) ? hueco.map(([a, b]) => W3(1, a, b, z)) : null;
      if (hu) polyHueco(L, hu, COL.suelo[piso], null); else poly(L, COL.suelo[piso], null);
      // (las tablas del piso: cada una de su tono, cortada donde toca, con su veta)
      dentroDeEsto(hu ? [L, hu] : [L], () => { for (let x = p.x, n = 0; x < p.x + p.w - .5; x += 12, n++) { const x1 = Math.min(p.x + p.w, x + 12), Q = (u, v) => W3(piso, u, v, z); sem = n * 7919 + Math.round(p.x * 31 + p.y) + 11; az(); az(); const cortes = [p.y]; let y = p.y + 14 + az() * 50; while (y < p.y + p.h - 14) { cortes.push(y); y += 45 + az() * 55; } cortes.push(p.y + p.h);
          const tonos = cortes.map(() => az()); for (let i = 0; i < cortes.length - 1; i++) { const a = cortes[i], b = cortes[i + 1], t = tonos[i]; poly([Q(x, a), Q(x1, a), Q(x1, b), Q(x, b)], t < .5 ? `rgba(255,205,150,${(.13 * (1 - t * 2)).toFixed(3)})` : `rgba(60,25,10,${(.16 * (t - .5) * 2).toFixed(3)})`, null);
            if (i) raya(Q(x, a), Q(x1, a), 'rgba(60,30,15,.45)', .7, 0); if (b - a > 26 && !nivel) { const m = x + 3 + 6 * t; raya(Q(m, a + (b - a) * .2), Q(m + 1.2, a + (b - a) * (.45 + .3 * t)), 'rgba(60,30,15,.2)', .6, 0); } }
          if (n) raya(Q(x, p.y), Q(x, p.y + p.h), 'rgba(60,30,15,.5)', .8, 0); }
        aguada((u, v) => W3(piso, u, v, z), p.x, p.x + p.w, p.y, p.y + p.h, 46, ['rgba(255,215,160,.16)', 'rgba(60,25,10,.13)', 'rgba(150,70,40,.12)']); }, hu ? 'evenodd' : null);
      if (!R || !persp) marca(L, 1); if (hu) marca(hu, 1);
      if (persp) continue;
      const cc = Pp(W3(piso, p.x + 6, p.y + 12, z)); g.fillStyle = 'rgba(90,60,40,.45)'; g.font = `${Math.max(9, s * 2.4)}px Georgia`; g.fillText(p.id.replace('_', ' '), cc[0], cc[1]); } };
  const R = !afuera && opc.pieza ? C.piezas.find(p => p.id === opc.pieza && p.piso === (arriba ? 1 : 0)) : null;
  if (R && conPortales && opc.fondo !== false) portales();   // (fondo: false —quien dibuja ya tiene guardado lo de atrás y las paredes—: solo lo que va a la lista)
  /* (EL TABLERO de una puerta de la casa: el mismo por dentro y por fuera, abierta o cerrada. q(u, z): u, de la bisagra al
     canto; se pinta de u0 a u1. El vidrio arriba con su cruz, los dos paneles abajo y la manilla) */
  function tablero(q, u0, u1, color, vidrio, zt, c0){
    const re = (a0, a1, z1, z2, col) => { const x0 = Math.max(u0, a0), x1 = Math.min(u1, a1); if (x1 <= x0) return; poly([q(x0, z1), q(x1, z1), q(x1, z2), q(x0, z2)], col, null);
      g.strokeStyle = COL.marco; g.lineWidth = 1.2; g.beginPath(); seg(q(x0, z1), q(x1, z1)); seg(q(x0, z2), q(x1, z2)); if (x0 === a0) seg(q(x0, z1), q(x0, z2)); if (x1 === a1) seg(q(x1, z1), q(x1, z2)); g.stroke(); };
    re(0, 1, 0, 36, color); re(0, .16, 36, 62, color); re(.84, 1, 36, 62, color); re(0, 1, 62, zt, color); re(.16, .84, 36, 62, vidrio);
    if (u0 <= .5 && u1 >= .5) { g.strokeStyle = COL.marco; g.lineWidth = 1.4; g.beginPath(); seg(q(.5, 36), q(.5, 62)); g.stroke(); }
    re(.14, .46, 6, 30, 'rgba(70,90,40,.16)'); re(.54, .86, 6, 30, 'rgba(70,90,40,.16)');
    if (u1 === 1 && (!persp || E.prof(c0) > CERCA)) { const p = Pp(c0), r = Math.max(1.4, 1.1 * s * (persp ? 150 / E.prof(c0) * .5 : 1)); g.fillStyle = '#d8b060'; g.strokeStyle = COL.borde; g.lineWidth = 1; g.beginPath(); g.arc(p[0], p[1], Math.min(r, 14), 0, 7); g.fill(); g.stroke(); } }
  /* (la hoja de la puerta de adelante —C.hoja: en qué pieza, dónde y cuántos grados abierta; la pone quien usa la casa—: gira
     hacia adentro sobre la bisagra de la derecha, mirando hacia afuera. En tres tiras, cada una con su hondura: quien está al lado
     queda delante o detrás de lo que corresponde. Verde como la de afuera, con un vidrio arriba y la manilla) */
  for (const H of hojasDe(C)) if (persp && R && R.id === H.pieza) { const { en, ang } = H, m = PUERTA / 2 - 1.5, a = ang * Math.PI / 180, gr = GRUESO * .8, sg = Math.abs(en[1] - R.y) < 1 ? 1 : -1, zt = DINTEL - 1, ge = 1.6;   // (sg: hacia dónde queda la pieza)
    const Q = (u, f, z) => W3(0, en[0] + sg * (m - u * 2 * m * Math.cos(a) - f * Math.sin(a)), en[1] + sg * (gr + u * 2 * m * Math.sin(a) - f * Math.cos(a)), z);   // (u: de la bisagra al canto; f: el grueso)
    const cara = ojoP && (() => { const nx = sg * Math.sin(a), ny = sg * Math.cos(a); return (ojoP[0] - en[0] - sg * m) * nx + (ojoP[1] - en[1] - sg * gr) * ny > 0 ? 0 : ge; })();   // (la cara que se ve)
    for (let i = 0; i < 3; i++) { const u0 = i / 3, u1 = (i + 1) / 3, um = (u0 + u1) / 2;
      cosas.push({ d: E.hondura(Q(um, ge / 2, 0)), f: () => {
        if (i === 2) poly([Q(1, 0, 0), Q(1, ge, 0), Q(1, ge, zt), Q(1, 0, zt)], '#839a64', COL.marco, 1);
        tablero((u, z) => Q(u, cara, z), u0, u1, AFUERA.puerta, 'rgba(214,232,238,.45)', zt, Q(.89, cara ? ge + 1.2 : -1.2, 30)); } }); } }
  if (!afuera) { if (arriba && !R) caja(0, C.ALTO); if (!(R && persp)) suelos(arriba ? 1 : 0, R); }
  // (madera torneada, de las barandas: cada palo, con su grueso según la distancia —el borde de tinta y adentro el color—)
  const listo = (a, b, w, col) => { if (persp && (E.prof(a) < CERCA + 3 || E.prof(b) < CERCA + 3)) return; const k = escalaEn(a.map((v, i) => (v + b[i]) / 2)), an = Math.min(26, Math.max(1.2, w * k)); g.lineCap = 'round'; for (const [c, l] of [[TINTA, an + 1.6], [col, an]]) { g.beginPath(); seg(a, b); g.strokeStyle = c; g.lineWidth = l; g.stroke(); } };
  // (la escalera: abajo, los escalones —cada uno, un trozo—; arriba, el hueco y la baranda)
  const e = C.escalera;
  if (e && vista === 'piso0' && (!R || R.id === C.sube)) for (let i = 0; i < e.pasos; i++) {
    const y1 = e.pie + (e.cabeza - e.pie) * i / e.pasos, y2 = e.pie + (e.cabeza - e.pie) * (i + 1) / e.pasos, z = C.ALTO * (i + 1) / e.pasos;
    const pts = (a, b, zz) => [W3(0, e.x[0], a, zz), W3(0, e.x[1], a, zz), W3(0, e.x[1], b, zz), W3(0, e.x[0], b, zz)];
    cosas.push({ d: E.hondura(W3(0, (e.x[0] + e.x[1]) / 2, y1, 0)) - .5, f: () => {
      const z1 = C.ALTO * i / e.pasos, sube = e.cabeza > e.pie ? 1 : -1, CR = COL.costado, X = (x, y, zz) => W3(0, x, y, zz), T = pts(y1 - sube * 1.2, y2, z), medio = t => e.x[0] + (e.x[1] - e.x[0]) * t;
      if (!ojoP || (ojoP[1] - y1) * sube < 0) { poly([X(e.x[0], y1, z1), X(e.x[1], y1, z1), X(e.x[1], y1, z), X(e.x[0], y1, z)], '#e6dcc6', null); raya(X(e.x[0], y1, z1), X(e.x[1], y1, z1), TINTA, .9, 0); }   // (la contrahuella; de cada cara, solo la que mira al ojo)
      for (const x of e.x) { if (ojoP && (ojoP[0] - x) * (x - medio(.5)) < 0) continue; const L = [X(x, y1, 0), X(x, y2, 0), X(x, y2, z), X(x, y1, z)]; poly(L, CR, CR, .8); raya(X(x, y1, z), X(x, y2, z), TINTA, .9, 0); raya(X(x, y1, z1), X(x, y1, z), TINTA, .9, 0); if (i % 2) raya(X(x, y1, 0), X(x, y1, z1), 'rgba(50,45,75,.36)', .7, 0); }   // (el costado, de tablas, como el friso)
      tabla(T, COL.escalon, .9);
      sem = i * 7919 + 5; az(); az(); const v = .15 + az() * .3, w = y1 + (y2 - y1) * (.35 + az() * .3); raya(X(medio(v), w, z), X(medio(v + .3), w, z), 'rgba(90,50,20,.3)', .6, 0); } });
  }
  // (la espalda del tramo, bajo la cabeza: cerrada con tablas, con la puertita del cuartito de abajo)
  if (e && vista === 'piso0' && (!R || R.id === C.sube)) cosas.push({ d: E.hondura(W3(0, (e.x[0] + e.x[1]) / 2, e.cabeza, 0)) + .5, f: () => { if (ojoP && (ojoP[1] - e.cabeza) * e.s < 0) return;
    const X = (x, z, f = 0) => W3(0, x, e.cabeza + e.s * f, z), [xa, xb] = e.x, re = (x0, x1, z0, z1, f) => [X(x0, z0, f), X(x1, z0, f), X(x1, z1, f), X(x0, z1, f)]; tabla(re(xa, xb, 0, C.ALTO), COL.costado, 1);
    for (let x = xa + 5; x < xb - 1; x += 5) raya(X(x, 1), X(x, C.ALTO - 1), 'rgba(50,45,75,.36)', .7, 0);
    tabla(re(xa + 5, xb - 5, 0, 46, .3), COL.marcoMadera, 1); tabla(re(xa + 7, xb - 7, 1, 44, .4), COL.jamba, .8); raya(X(xa + 8, 23, .5), X(xb - 8, 23, .5), 'rgba(80,45,20,.6)', .8, 0);
    const p = X(xb - 9, 25, .6); if (!persp || E.prof(p) > CERCA) { const q = Pp(p), r = Math.max(1, Math.min(6, .8 * escalaEn(p))); g.fillStyle = '#d8b060'; g.strokeStyle = TINTA; g.lineWidth = 1; g.beginPath(); g.arc(q[0], q[1], r, 0, 7); g.fill(); g.stroke(); } } });
  // (abajo, del lado abierto del tramo —el que no va contra un muro—, la baranda: un balaustre por escalón y el
  // pasamanos, que sube con la escalera; al pie, el pilar)
  const pzE = e && C.plano.piezas[C.sube];
  if (e && pzE && vista === 'piso0' && (!R || R.id === C.sube)) for (const xb of e.x.filter(x => Math.abs(x - pzE.x) > 5 && Math.abs(x - pzE.x - pzE.w) > 5)) {
    const PAS = 26, yA = i => e.pie + (e.cabeza - e.pie) * (i + .5) / e.pasos, zA = i => C.ALTO * (i + 1) / e.pasos;
    for (let i = 0; i < e.pasos; i++) cosas.push({ d: E.hondura(W3(0, xb, yA(i), 0)) - .4, f: () => {
      listo(W3(0, xb, yA(i), zA(i)), W3(0, xb, yA(i), zA(i) + PAS), .9, '#efe6d2');
      if (i < e.pasos - 1) listo(W3(0, xb, yA(i), zA(i) + PAS), W3(0, xb, yA(i + 1), zA(i + 1) + PAS), 1.9, '#8a5a34');
      if (i === 0) { const y0 = e.pie - (e.cabeza - e.pie) * .1 / e.pasos; listo(W3(0, xb, y0, PAS + 9), W3(0, xb, yA(0), zA(0) + PAS), 1.9, '#8a5a34'); listo(W3(0, xb, y0, 0), W3(0, xb, y0, PAS + 11), 3, '#8a5a34'); listo(W3(0, xb, y0, PAS + 12.5), W3(0, xb, y0, PAS + 13), 4.2, '#a06a3e'); } } });
  }
  if (e && arriba && (!R || dentroDe(R, hueco))) { if (!(persp && R && (conPortales || nivel))) poly([[e.x[0], e.y[0]], [e.x[1], e.y[0]], [e.x[1], e.y[1]], [e.x[0], e.y[1]]].map(([a, b]) => W3(1, a, b, C.ALTO)), '#5a4634', COL.borde, 1.5);
    for (const [a, b] of C.baranda()) trozos(a, b, 1, C.ALTO, C.ALTO + 14, true); }
  // (los muros)
  if (afuera) { fachada(opc.fantasma ?? 1); return; }
  /* (adentro: la cámara está dentro de la pieza donde está quien filma. Se ven sus muros del fondo, enteros —hasta el
     techo, con ventanas, y las puertas como vanos oscuros con su dintel—; los que quedan detrás de la cámara no; lo de
     las otras piezas, tampoco: está del otro lado de los muros) */
  const piso = arriba ? 1 : 0, z0 = piso * C.ALTO;
  if (R && persp) { if (opc.fondo === false) return; const pinta = () => { suelos(piso, R); adentro(); }; if (nivel || !conPortales || opc.directo) return pinta();
    /* (el piso y las paredes no se mueven: con la cámara quieta se pintan una vez, en una hoja aparte —con sus vanos, por donde se ve lo de atrás—, y se reusan) */
    const T = g.getTransform(), k = [R.id, piso, g.canvas.width, g.canvas.height, T.a, T.e, T.f, ...[[0, 0, 0], [90, 0, 0], [0, 90, 0], [0, 0, 60]].flatMap(q => { const w = [ojoP[0] + q[0], ojoP[1] + q[1], ojoP[2] + q[2]]; return [E.prof(W3(0, ...w)).toFixed(2)]; }), ...ojoP.map(v => v.toFixed(2)), s.toFixed(3), FP, sx.toFixed(1), sy.toFixed(1), ...E.pantalla(W3(0, R.x + R.w / 2, R.y, z0 + 40)).map(v => v.toFixed(2))].join(), H = C.hojaQuieta ||= {}, g0 = g;
    if (H.k !== k) { H.k = k; H.lista = false; return pinta(); }
    if (!H.lista) { H.cv ||= document.createElement('canvas'); if (H.cv.width !== g.canvas.width || H.cv.height !== g.canvas.height) { H.cv.width = g.canvas.width; H.cv.height = g.canvas.height; } const c = H.cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, H.cv.width, H.cv.height); c.setTransform(T); g = c; try { pinta(); H.lista = true; } finally { g = g0; } }
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(H.cv, 0, 0); g.restore(); return; }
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
    const c = [R.x + R.w / 2, R.y + R.h / 2], zt = z0 + C.ALTO, BU = C.buhar[R.id];
    const deArriba = ojoP && ojoP[2] > zt;   // (mirando de arriba —por el hueco de la escalera—: el cielo de abajo no se ve)
    const cieloL = [[R.x, R.y], [R.x + R.w, R.y], [R.x + R.w, R.y + R.h], [R.x, R.y + R.h]].map(([a, b]) => W3(piso, a, b, zt));
    const enCielo = (u, v) => W3(piso, u, v, zt), tablasCielo = () => { for (let y = R.y + 14; y < R.y + R.h - 4; y += 14) raya(enCielo(R.x, y), enCielo(R.x + R.w, y), 'rgba(80,70,95,.16)', .7, 0); aguada(enCielo, R.x, R.x + R.w, R.y, R.y + R.h, 60, ['rgba(255,255,255,.35)', 'rgba(150,130,160,.12)']); };
    if (!BU && !deArriba) { const hu = piso === 0 && hueco && (conPortales || nivel) && dentroDe(R, hueco) ? hueco.map(([a, b]) => W3(0, a, b, zt)) : null; if (hu) polyHueco(cieloL, hu, COL.cielo[piso], null); else poly(cieloL, COL.cielo[piso], null); dentroDeEsto(hu ? [cieloL, hu] : [cieloL], tablasCielo, hu ? 'evenodd' : null); if (hu) marca(hu, 1); }
    for (const M of C.muros[piso]) { if (!M.piezas.includes(R.id)) continue;
      const gr = (M.ext ? GRUESO * 1.6 : GRUESO) / K7 / 2, sg = M.o === 'h' ? Math.sign(c[1] - M.k) : Math.sign(c[0] - M.k), k = M.k + sg * gr;
      if (ojoP && ((M.o === 'h' ? ojoP[1] : ojoP[0]) - M.k) * sg < 0) continue;   // (el muro que da la espalda al ojo —el del portal— no va)
      const A = t => M.o === 'h' ? [t, k] : [k, t], ta = Math.max(M.a, M.o === 'h' ? R.x : R.y), tb = Math.min(M.b, M.o === 'h' ? R.x + R.w : R.y + R.h);
      if (tb <= ta) continue;
      const Q = (t, z) => W3(piso, ...A(t), z), re = (t0, t1, z1, z2) => [Q(t0, z1), Q(t1, z1), Q(t1, z2), Q(t0, z2)], zf = z0 + FRISO, panos = [], huecos = M.huecos.filter(h => h.t1 > ta && h.t0 < tb).sort((a, b) => a.t0 - b.t0);
      // (los paños de la pared, alrededor de las ventanas y las puertas: [de, a, desde, hasta]. Primero el color, sin bordes: que no se note dónde se juntan)
      { let t = ta; for (const h of huecos) { if (h.t0 > t) panos.push([t, h.t0, z0, zt]); const u0 = Math.max(h.t0, ta), u1 = Math.min(h.t1, tb); if (h.tipo === 'ventana') panos.push([u0, u1, z0, z0 + 30]); panos.push([u0, u1, z0 + (h.tipo === 'ventana' ? 64 : DINTEL), zt]); t = Math.max(t, h.t1); } if (t < tb) panos.push([t, tb, z0, zt]); }
      for (const [t0, t1, z1, z2] of panos) { if (z2 > zf) poly(re(t0, t1, Math.max(z1, zf), z2), COL.papel[piso], COL.papel[piso], 1); if (z1 < zf) poly(re(t0, t1, z1, Math.min(z2, zf)), COL.friso[piso], COL.friso[piso], 1); }
      dentroDeEsto(panos.map(q => re(...q)), () => {
        aguada(Q, ta, tb, zf, zt, 34, piso ? ['rgba(225,245,240,.24)', 'rgba(40,85,95,.12)', 'rgba(200,215,170,.15)'] : ['rgba(255,245,255,.26)', 'rgba(95,70,130,.12)', 'rgba(235,190,205,.17)']);
        aguada(Q, ta, tb, z0, zf, 30, ['rgba(255,255,255,.2)', 'rgba(50,60,95,.12)']);
        for (const [z1, z2, al] of [[zt - 5, zt, .07], [zt - 11, zt, .05], [z0, z0 + 8, .07]]) poly(re(ta, tb, z1, z2), `rgba(60,40,70,${al})`, null);   // (la sombra bajo el cielo y contra el piso)
        /* (el papel mural: impreso en la pared —cada ramito va en el plano del muro, se achata y se inclina con él, todos
           derechos y a la misma distancia, en tonos del mismo papel—, sobre unas franjas apenas más claras; arriba, la
           pared pintada a brochazos) */
        if (COL.dibujito[piso]) { const F = [[], []];
          for (let n = Math.ceil(ta / 9) - 1; n * 9 < tb; n++) { const a = Math.max(ta, n * 9 - 2.2), b = Math.min(tb, n * 9 + 2.2); if (b > a) poly(re(a, b, zf, zt), 'rgba(255,248,255,.13)', null); }
          for (let n = Math.ceil(ta / 9), t = n * 9; t < tb; n++, t += 9) for (let f = 0, z = zf + 8 + (n & 1) * 5.5; z < zt - 2; f++, z += 11) { const q = Q(t, z); if (E.prof(q) < CERCA + 4) continue; const c = Pp(q); if (noVe(c[0] - 25, c[1] - 25, c[0] + 25, c[1] + 25)) continue;
            const u = Pp(Q(t + 1, z)), v = Pp(Q(t, z + 1)); F[(n + f * 2) % 5 === 0 ? 1 : 0].push([c[0], c[1], u[0] - c[0], u[1] - c[1], v[0] - c[0], v[1] - c[1]]); }   // (el centro, y cuánto es en la pantalla un paso a lo largo del muro y uno hacia arriba)
          const T = F[0].concat(F[1]), en = (m, a, b) => [m[0] + m[2] * a + m[4] * b, m[1] + m[3] * a + m[5] * b], linea = (m, L) => L.forEach(([a, b], k) => g[k ? 'lineTo' : 'moveTo'](...en(m, a, b)));
          const hoja = (m, a, b, r) => { for (let k = 0; k < 8; k++) g[k ? 'lineTo' : 'moveTo'](...en(m, a + r * Math.cos(k * .7854), b + r * Math.sin(k * .7854))); g.closePath(); };
          g.lineCap = 'round'; g.lineWidth = Math.max(.5, .24 * (T.length ? Math.max(...T.map(m => Math.min(Math.hypot(m[2], m[3]) + .01, Math.hypot(m[4], m[5])))) : 1)); g.strokeStyle = 'rgba(98,112,120,.42)'; g.beginPath(); for (const m of T) { linea(m, [[0, -.5], [.1, -1.5], [-.1, -2.6]]); linea(m, [[0, -1.7], [.9, -1.1]]); linea(m, [[0, -2], [-.9, -1.4]]); } g.stroke();
          for (const [i, col] of [[0, 'rgba(118,92,150,.42)'], [1, 'rgba(178,104,142,.42)']]) { g.fillStyle = col; g.beginPath(); for (const m of F[i]) { hoja(m, .62, 0, .46); hoja(m, 0, .62, .46); hoja(m, -.62, 0, .46); hoja(m, 0, -.62, .46); } g.fill(); }
          g.fillStyle = 'rgba(240,228,205,.6)'; g.beginPath(); for (const m of T) hoja(m, 0, 0, .28); g.fill(); }
        else for (let t = Math.ceil(ta / 7) * 7, n = Math.ceil(ta / 7); t < tb; t += 7, n++) { sem = Math.abs(n * 7919) + 29; az(); az(); const z = zf + 6 + az() * (zt - zf - 20), l = 5 + az() * 13; if (az() < .6) raya(Q(t, z), Q(t + .8, Math.min(zt - 2, z + l)), az() < .5 ? 'rgba(235,250,245,.4)' : 'rgba(40,80,90,.2)', .8, 0); }
        for (let t = Math.ceil(ta / 9) * 9; t < tb; t += 9) raya(Q(t, z0 + 4), Q(t, zf - 2), 'rgba(50,45,75,.36)', .7, 0);   // (las tablas del friso)
        // (la moldura del friso y el zócalo: dos tablas, con su canto)
        for (const [z1, z2, col] of [[zf - 1.6, zf + 1.6, piso ? '#93b2b3' : '#b9c0da'], [z0, z0 + 4, piso ? '#6d8f93' : '#8f9bbd']]) { poly(re(ta, tb, z1, z2), col, null); raya(Q(ta, z2), Q(tb, z2), TINTA, .85, 0); if (z1 > z0) raya(Q(ta, z1), Q(tb, z1), TINTA, .85, 0); } });
      // (los rincones y el borde del cielo y del piso)
      raya(Q(ta, z0), Q(tb, z0), TINTA, 1.1); if (!BU) raya(Q(ta, zt), Q(tb, zt), TINTA, 1); for (const t of [ta, tb]) raya(Q(t, z0), Q(t, BU ? z0 + BU.bajo : zt), 'rgba(70,42,26,.6)', .9);
      for (const h of huecos) { const u0 = Math.max(h.t0, ta), u1 = Math.min(h.t1, tb), v = h.tipo === 'ventana', za = v ? z0 + 30 : z0, zb = v ? z0 + 64 : z0 + DINTEL;
        if (v) { const um = (u0 + u1) / 2; poly(re(u0, u1, za, zb), conPortales ? 'rgba(225,238,245,.2)' : COL.ventana, null);
          for (const [a, b] of [[Q(um, za), Q(um, zb)], [Q(u0, z0 + 47), Q(u1, z0 + 47)]]) { raya(a, b, TINTA, 2.6, 0); raya(a, b, '#f4ecda', 1.5, 0); }
          for (const f of [0, .16]) raya(Q(u0 + (um - u0) * (.2 + f), z0 + 50), Q(u0 + (um - u0) * (.5 + f), z0 + 59), 'rgba(255,255,255,.75)', .9, 0); }
        else if (!conPortales) poly(re(u0, u1, z0, zb), h.tipo === 'afuera' ? '#cfe0c0' : '#4a3626', null);   // (con portales, el vano abierto: solo su marco)
        // (el grueso del muro en el vano: los dos lados —la jamba— y, arriba, el dintel; en la ventana, también el alféizar)
        const ko = M.k - sg * gr, B = u => M.o === 'h' ? [u, ko] : [ko, u];
        // (solo lo que se alcanza a ver por el vano: mirado de costado, el lado de acá queda detrás de la pared)
        dentroDeEsto([re(u0, u1, za, zb)], () => {
        for (const u of [h.t0, h.t1]) if (u > ta && u < tb) tabla([W3(piso, ...A(u), za), W3(piso, ...B(u), za), W3(piso, ...B(u), zb), W3(piso, ...A(u), zb)], COL.jamba, .8);
        tabla([W3(piso, ...A(u0), zb), W3(piso, ...A(u1), zb), W3(piso, ...B(u1), zb), W3(piso, ...B(u0), zb)], COL.jamba, .8);
        if (v) tabla([W3(piso, ...A(u0), za), W3(piso, ...A(u1), za), W3(piso, ...B(u1), za), W3(piso, ...B(u0), za)], COL.jamba, .8); });
        // (el marco: una moldura de madera alrededor del vano, sobre la cara del muro, apenas delante, con su veta)
        const kf = k + sg * .3, F = u => M.o === 'h' ? [u, kf] : [kf, u], an = 3.2, pl = (a, b, z1, z2) => { const X = (u, z) => W3(piso, ...F(a + (b - a) * u), z1 + (z2 - z1) * z); tabla([X(0, 0), X(1, 0), X(1, 1), X(0, 1)], COL.marcoMadera, 1); if (z2 - z1 > b - a) { raya(X(.4, .12), X(.55, .5), 'rgba(50,25,10,.35)', .6, 0); raya(X(.6, .55), X(.45, .9), 'rgba(235,190,140,.35)', .6, 0); } else raya(X(.1, .5), X(.8, .6), 'rgba(235,190,140,.35)', .6, 0); };
        if (h.t0 > ta) pl(h.t0 - an, h.t0, za - (v ? an : 0), zb);
        if (h.t1 < tb) pl(h.t1, h.t1 + an, za - (v ? an : 0), zb);
        pl(Math.max(ta, h.t0 - an - .8), Math.min(tb, h.t1 + an + .8), zb, zb + an + .4);
        if (v) pl(Math.max(ta, h.t0 - an - 1.2), Math.min(tb, h.t1 + an + 1.2), za - an, za); } }
    /* (la buhardilla: el cielo, después de los muros —lo de los muros que queda por encima del cielo inclinado está fuera
       de la pieza, y el cielo lo tapa—: lo plano del medio, y una falda por cada lado bajo, del muro —a «bajo»— hasta
       donde llega a lo alto) */
    if (BU && !deArriba) { const zb = z0 + BU.bajo, a = BU.ancho, x0 = R.x + (BU.lados.includes('x0') ? a : 0), x1 = R.x + R.w - (BU.lados.includes('x1') ? a : 0), y0 = R.y + (BU.lados.includes('y0') ? a : 0), y1 = R.y + R.h - (BU.lados.includes('y1') ? a : 0);
      poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([u, v]) => W3(piso, u, v, zt)), COL.cielo[piso], COL.cielo[piso], 1); const plano4 = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([u, v]) => W3(piso, u, v, zt)); dentroDeEsto([plano4], tablasCielo); marca(plano4, .9);
      const falda = pts => { poly(pts, COL.falda[piso], COL.falda[piso], 1); dentroDeEsto([pts], () => { aguada((u, v) => { const a = pts[0].map((w, j) => w + (pts[1][j] - w) * u / 100), b = pts[3].map((w, j) => w + (pts[2][j] - w) * u / 100); return a.map((w, j) => w + (b[j] - w) * v / 100); }, 0, 100, 0, 100, 40, ['rgba(255,255,255,.2)', 'rgba(40,80,90,.13)']); });   // (las tablas del cielo)
        for (let i = 1; i < 12; i++) { const f = i / 12; raya(pts[0].map((v, j) => v + (pts[1][j] - v) * f), pts[3].map((v, j) => v + (pts[2][j] - v) * f), 'rgba(40,70,75,.26)', .7, 0); } marca(pts, .9); };
      if (BU.lados.includes('y0')) falda([W3(piso, R.x, R.y, zb), W3(piso, R.x + R.w, R.y, zb), W3(piso, x1, y0, zt), W3(piso, x0, y0, zt)]);
      if (BU.lados.includes('y1')) falda([W3(piso, R.x, R.y + R.h, zb), W3(piso, R.x + R.w, R.y + R.h, zb), W3(piso, x1, y1, zt), W3(piso, x0, y1, zt)]);
      if (BU.lados.includes('x0')) falda([W3(piso, R.x, R.y, zb), W3(piso, R.x, R.y + R.h, zb), W3(piso, x0, y1, zt), W3(piso, x0, y0, zt)]);
      if (BU.lados.includes('x1')) falda([W3(piso, R.x + R.w, R.y, zb), W3(piso, R.x + R.w, R.y + R.h, zb), W3(piso, x1, y1, zt), W3(piso, x1, y0, zt)]); }
  }
  /* (los portales de la pieza R: cada abertura —puerta, ventana, la puerta de afuera, el hueco de la escalera—, puesta en
     la pantalla; ahí adentro, recortado, lo de detrás: la pieza de al lado —su suelo, sus muros, sus muebles y su gente—, o
     afuera —el cielo, el pasto hasta el horizonte y lo que hay en el patio—. Antes que la pieza: ella lo tapa, menos en
     los vanos y los vidrios) */
  function portales(){
    const piso = arriba ? 1 : 0, z0 = piso * C.ALTO, c = [R.x + R.w / 2, R.y + R.h / 2], lista = [];
    for (const M of C.muros[piso]) { if (!M.piezas.includes(R.id)) continue;
      const gr = (M.ext ? GRUESO * 1.6 : GRUESO) / K7 / 2, sg = M.o === 'h' ? Math.sign(c[1] - M.k) : Math.sign(c[0] - M.k), k = M.k + sg * gr;
      const A = t => M.o === 'h' ? [t, k] : [k, t], ta = Math.max(M.a, M.o === 'h' ? R.x : R.y), tb = Math.min(M.b, M.o === 'h' ? R.x + R.w : R.y + R.h);
      for (const h of M.huecos) { const u0 = Math.max(h.t0, ta), u1 = Math.min(h.t1, tb); if (u1 <= u0) continue;
        const q = (z1, z2) => [W3(piso, ...A(u0), z1), W3(piso, ...A(u1), z1), W3(piso, ...A(u1), z2), W3(piso, ...A(u0), z2)];
        const fuera = { o: M.o, k: M.k, sg: -sg };   // (lo de afuera que se ve por ahí: solo lo del otro lado del muro)
        if (h.tipo === 'ventana') lista.push({ pts: q(z0 + 30, z0 + 64), a: null, fuera });
        else if (h.tipo === 'afuera') lista.push({ pts: q(z0, z0 + DINTEL), a: null, fuera });
        else { const otra = M.piezas.find(id => id !== R.id); if (otra) lista.push({ pts: q(z0, z0 + DINTEL), a: otra, piso }); } } }
    if (hueco && dentroDe(R, hueco)) { const otro = 1 - piso, P2 = C.piezas.find(p => p.piso === otro && dentroDe(p, hueco));
      if (P2) lista.push({ pts: hueco.map(([a, b]) => W3(0, a, b, C.ALTO)), a: P2.id, piso: otro }); }
    for (const P of lista) { const pr = recorte(P.pts); if (pr.length < 3) continue;
      g.save(); g.beginPath(); pr.forEach((p, i) => { const q = Pp(p); i ? g.lineTo(...q) : g.moveTo(...q); }); g.closePath(); g.clip(); const xs = pr.map(p => Pp(p)), vano = [0, 1].map(k => Math.max(VE[k], Math.min(...xs.map(q => q[k])))).concat([0, 1].map(k => Math.min(VE[k + 2], Math.max(...xs.map(q => q[k]))))); if (vano[2] <= vano[0] || vano[3] <= vano[1]) { g.restore(); continue; }   // (el vano, fuera de la pantalla)
      const sub = [];
      if (!P.a) { g.fillStyle = '#cfe2ea'; g.fillRect(-1e4, -1e4, 2e4, 2e4);
        const L = 6000; poly([[-L, -L], [L, -L], [L, L], [-L, L]].map(([a, b]) => W3(0, a, b, 0)), (typeof window !== 'undefined' && window.PASTO_FUERA) || '#b4c98c', null);
        paisaje(sub, P.fuera); opc.poblar(null, 'afuera', sub, vano, g); }
      else { const v2 = P.piso ? 'piso1' : 'piso0'; g.fillStyle = '#2a1d14'; g.fillRect(-1e4, -1e4, 2e4, 2e4);
        dibujar3d(g, C, o, sub, v2, E, { pieza: P.a, nivel: 1, vano }); opc.poblar(P.a, v2, sub, vano, g); }
      sub.sort((x, y) => x.d - y.d).forEach(x => x.f()); g.restore(); }
  }
  /* (el paisaje, para verlo por una ventana: los árboles —de frente a la cámara, a la escala de su distancia—, el granero
     —una caja roja con su techo a dos aguas— y el cerco del corral; cada uno con la hondura de su pie) */
  function paisaje(L, F){ const P = C.paisaje; if (!P) return;
    /* (solo lo que está del otro lado del muro de la ventana: un árbol que está al lado del ojo, fuera de la casa pero no
       detrás de la ventana, saldría enorme —a la escala de su poca hondura— y taparía la ventana entera) */
    const pie = (x, y) => W3(0, x, y, 0), ve = q => E.prof(q) > CERCA + 2, afuera = (x, y) => !F || ((F.o === 'h' ? y : x) - F.k) * F.sg > 0;
    const FORMA = { sauce: { h: 240, r: 105, c: 150, col: '#a3c46e', os: '#7f9e54' }, alamo: { h: 290, r: 26, c: 165, col: '#5f8a4a', os: '#4a7038' },
      cerezo: { h: 150, r: 62, c: 100, col: '#f3ecee', os: '#e3c9d2' }, abedul: { h: 210, r: 46, c: 150, col: '#b9d48a', os: '#94b468' }, abeto: { h: 250, r: 58, c: 0, col: '#3f6a4a', os: '#2f5238' } };
    for (const t of P.arboles) { const F = FORMA[t.que], b = pie(t.x, t.y); if (!F || !afuera(t.x, t.y) || !ve(b)) continue;
      L.push({ d: E.hondura(b), f: () => { const pb = Pp(b), pt = Pp(W3(0, t.x, t.y, F.h * t.s)), k0 = (pb[1] - pt[1]) / (F.h * t.s); if (!(k0 > 0)) return;
        /* (la figura plana mira a la pantalla; a un lado del ojo, a la escala de su hondura, saldría enorme: a la de su
           distancia —como si mirara al ojo—) */
        const k = ojoP ? k0 * Math.min(1, E.prof(b) / (Math.hypot(t.x - ojoP[0], t.y - ojoP[1]) * K7 || 1)) : k0;
        const tronco = t.que === 'abedul' ? '#ece8df' : '#6a4a32', w = Math.max(1, (t.que === 'sauce' ? 9 : 5) * t.s * k);
        if (t.que === 'abeto') { g.fillStyle = tronco; g.fillRect(pb[0] - w / 2, pb[1] - 30 * t.s * k, w, 30 * t.s * k);
          for (let i = 0; i < 4; i++) { const y0 = pb[1] - (25 + i * 50) * t.s * k, y1 = pb[1] - (F.h - i * 18) * t.s * k * (i === 3 ? 1 : .55 + i * .15), rr = F.r * t.s * k * (1 - i * .2);
            g.fillStyle = i % 2 ? F.os : F.col; g.beginPath(); g.moveTo(pb[0] - rr, y0); g.lineTo(pb[0] + rr, y0); g.lineTo(pb[0], Math.min(y1, y0 - rr)); g.closePath(); g.fill(); } return; }
        const yc = pb[1] - F.c * t.s * k, rr = F.r * t.s * k;
        g.strokeStyle = tronco; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(pb[0], pb[1]); g.lineTo(pb[0], yc + rr * .3); g.stroke();
        if (t.que === 'abedul') { g.strokeStyle = '#3a3430'; g.lineWidth = Math.max(.6, w * .3); g.beginPath(); for (let i = 1; i < 6; i++) { const y = pb[1] - (pb[1] - yc) * i / 6; g.moveTo(pb[0] - w / 2, y); g.lineTo(pb[0] + w * .1, y); } g.stroke(); }
        const copa = (dx, dy, rx, ry, col) => { g.fillStyle = col; g.beginPath(); g.ellipse(pb[0] + dx * rr, yc + dy * rr, rx * rr, ry * rr, 0, 0, 7); g.fill(); };
        if (t.que === 'alamo') { copa(0, 0, 1, 4.6, F.os); copa(-.15, -.4, .75, 4, F.col); return; }
        if (t.que === 'sauce') { copa(0, .1, 1, .75, F.os); copa(-.1, -.15, .85, .6, F.col);
          g.strokeStyle = F.os; g.lineWidth = Math.max(.6, rr * .03); g.beginPath(); for (let i = -8; i <= 8; i++) { const x = pb[0] + i * rr * .11; g.moveTo(x, yc + rr * .2); g.lineTo(x + rr * .03, yc + rr * (.75 + (i % 3) * .12)); } g.stroke(); return; }
        copa(.3, .15, .7, .55, F.os); copa(-.35, .1, .65, .5, F.os); copa(0, -.15, .8, .65, F.col);
        if (t.que === 'cerezo') { g.fillStyle = '#e8b4c6'; for (let i = 0; i < 9; i++) { const a = i * 2.4; g.beginPath(); g.arc(pb[0] + Math.cos(a) * rr * .55, yc - .1 * rr + Math.sin(a) * rr * .4, Math.max(.6, rr * .06), 0, 7); g.fill(); } } } });
    }
    // (el granero: los muros que miran al ojo, el techo a dos aguas —el lomo de este a oeste— y los hastiales)
    const G = P.granero; if (G && afuera(G.x + G.w / 2, G.y + G.h / 2)) { const zA = G.zA || 120, zL = G.zL || 190, x0 = G.x, x1 = G.x + G.w, y0 = G.y, y1 = G.y + G.h, ym = (y0 + y1) / 2;
      const Q = (x, y, z) => W3(0, x, y, z), cara = (pts, col, m) => { const c = m; if (!ve(Q(...c, 0)) && pts.every(p => E.prof(p) < CERCA)) return; L.push({ d: E.hondura(Q(...c, 0)) - .2, f: () => poly(pts, col, COL.borde, 1) }); };
      const ojo = ojoP || [0, 0, 0];
      if (ojo[1] > y1) cara([Q(x0, y1, 0), Q(x1, y1, 0), Q(x1, y1, zA), Q(x0, y1, zA)], '#a8503c', [(x0 + x1) / 2, y1]);
      if (ojo[1] < y0) cara([Q(x0, y0, 0), Q(x1, y0, 0), Q(x1, y0, zA), Q(x0, y0, zA)], '#a8503c', [(x0 + x1) / 2, y0]);
      if (ojo[0] > x1) cara([Q(x1, y0, 0), Q(x1, y1, 0), Q(x1, y1, zA), Q(x1, ym, zL), Q(x1, y0, zA)], '#943f30', [x1, ym]);
      if (ojo[0] < x0) cara([Q(x0, y0, 0), Q(x0, y1, 0), Q(x0, y1, zA), Q(x0, ym, zL), Q(x0, y0, zA)], '#943f30', [x0, ym]);
      L.push({ d: E.hondura(Q((x0 + x1) / 2, ym, 0)) + .05, f: () => { const al = 8;
        for (const [ya, col] of [[y0 - al, '#6e5a4e'], [y1 + al, '#82685a']]) if ((ojo[1] - ym) * (ya - ym) > 0 || ojo[2] > zL) poly([Q(x0 - al, ya, zA - 4), Q(x1 + al, ya, zA - 4), Q(x1 + al, ym, zL), Q(x0 - al, ym, zL)], col, COL.borde, 1);
        if (ojo[1] > y1) { poly([Q((x0 + x1) / 2 - 22, y1 + .5, 0), Q((x0 + x1) / 2 + 22, y1 + .5, 0), Q((x0 + x1) / 2 + 22, y1 + .5, 80), Q((x0 + x1) / 2 - 22, y1 + .5, 80)], '#6e3a2e', '#f2efe6', 2); } } }); }
    // (el cerco del corral: postes y dos travesaños)
    const K = P.corral; if (K) { const esq = [[K.x, K.y], [K.x + K.w, K.y], [K.x + K.w, K.y + K.h], [K.x, K.y + K.h]];
      for (let i = 0; i < 4; i++) { const a = esq[i], b = esq[(i + 1) % 4], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 30));
        for (let j = 0; j < n; j++) { const p0 = [a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n], p1 = [a[0] + (b[0] - a[0]) * (j + 1) / n, a[1] + (b[1] - a[1]) * (j + 1) / n], m = W3(0, (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, 0);
          if (!ve(m) || !afuera(p0[0], p0[1])) continue;
          L.push({ d: E.hondura(m), f: () => { g.strokeStyle = '#8a6a48'; g.lineCap = 'round'; g.lineWidth = 2; g.beginPath(); seg(W3(0, ...p0, 0), W3(0, ...p0, 34)); for (const z of [14, 30]) seg(W3(0, ...p0, z), W3(0, ...p1, z)); g.stroke(); } }); } } }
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
  function palo(p0, p1, piso, z1, z2){ if (persp) { listo(W3(piso, ...p0, z1), W3(piso, ...p0, z2 + 10), .9, '#efe6d2'); listo(W3(piso, ...p0, z2 + 10), W3(piso, ...p1, z2 + 10), 1.9, '#8a5a34'); return; }
    g.strokeStyle = COL.baranda; g.lineWidth = Math.max(1, s * .5); g.beginPath(); g.moveTo(...Pp(W3(piso, ...p0, z2))); g.lineTo(...Pp(W3(piso, ...p1, z2))); g.stroke();
    g.lineWidth = Math.max(.8, s * .3); g.beginPath(); g.moveTo(...Pp(W3(piso, ...p0, z1))); g.lineTo(...Pp(W3(piso, ...p0, z2))); g.stroke(); }
  // (un trozo de muro cortado: las dos caras —la de atrás primero— y el corte arriba)
  function losa(p0, p1, piso, z1, z2, gr){ const dx = p1[0] - p0[0], dy = p1[1] - p0[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * gr / K7 / 2, ny = dx / l * gr / K7 / 2;
    const cara = k => [W3(piso, p0[0] + nx * k, p0[1] + ny * k, z1), W3(piso, p1[0] + nx * k, p1[1] + ny * k, z1), W3(piso, p1[0] + nx * k, p1[1] + ny * k, z2), W3(piso, p0[0] + nx * k, p0[1] + ny * k, z2)];
    const A = cara(1), B = cara(-1), cerca = E.hondura(A[0]) > E.hondura(B[0]) ? [B, A] : [A, B];
    poly(cerca[0], COL.muroSombra, null); poly(cerca[1], COL.muro, COL.borde, .8);
    poly([A[3], A[2], B[2], B[3]], COL.corte, COL.borde, .8); }
  // (la caja de la casa por fuera: el contorno del piso de abajo, de z1 a z2; con ventanas y puerta si es la casa entera)
  function caja(z1, z2, adornos){
    for (const B of C.bordes) { const a = B.pa, b = B.pb, L = Math.hypot(b[0] - a[0], b[1] - a[1]) * K7, n = Math.max(1, Math.ceil(L / TROZO)), fuera = B.fuera, i = B.o === 'v' ? 1 : 0;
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
  // (las ventanas —con sus cortinas, los postigos y, abajo, una jardinera— y la puerta de este muro, un poco salidas)
  function huecosEn(p0, p1, fuera, altillo){   // (altillo: bajo el hastial del ala, arriba, una ventana más chica y sin postigos: que quepa bajo el techo)
    const en = q => { const o = Math.abs(p1[0] - p0[0]) > Math.abs(p1[1] - p0[1]) ? 0 : 1, lo = Math.min(p0[o], p1[o]), hi = Math.max(p0[o], p1[o]);
      return Math.abs(q[1 - o] - p0[1 - o]) < 1 && q[o] >= lo - .01 && q[o] < hi - .01; };
    const plano = (v, sal) => { const d = v.o === 'h' ? [1, 0] : [0, 1]; return (u, zz, mas = 0) => W3(0, v.en[0] + d[0] * u + fuera[0] * (sal + mas), v.en[1] + d[1] * u + fuera[1] * (sal + mas), zz); }, re = (q, u0, u1, z0, z1, mas = 0) => [q(u0, z0, mas), q(u1, z0, mas), q(u1, z1, mas), q(u0, z1, mas)];
    for (const v of C.ventanas) if (en(v.en)) { const ch = altillo && v.piso, z = v.piso * C.ALTO - (ch ? 5 : 0) + (v.sube || 0), h = VENTANA / 2 * (ch ? .8 : 1), q = plano(v, .6), a = z + 30, b = z + 64;
      poly(re(q, -h - 2.4, h + 2.4, a - 2, b + 2.6), Z.marco, null); poly(re(q, -h, h, a, b), Z.vidrio, null);
      if (!v.sinCortinas) for (const k of [-1, 1]) poly([q(k * h, b), q(k * h * .12, b), q(k * h * .42, z + 50), q(k * h * .72, z + 42), q(k * h, z + 40)], 'rgba(255,250,240,.88)', null);   // (las cortinas, recogidas)
      trazoA(q(-h * .7, z + 36), q(-h * .1, z + 46), 'rgba(255,255,255,.7)', .8); tinta(re(q, -h, h, a, b), .8); trazoA(q(0, a), q(0, b), Z.cruz, 1.1, 0); trazoA(q(-h, z + 47), q(h, z + 47), Z.cruz, 1.1, 0); tinta(re(q, -h - 2.4, h + 2.4, a - 2, b + 2.6), .8);
      if (!ch && Z.postigo) for (const k of [-1, 1]) { const u0 = k * (h + 3), u1 = k * (h + 10.5); dib(re(q, u0, u1, a - 1, b + 1.5), Z.postigo, .9); for (let zz = z + 35; zz < z + 62; zz += 6) trazoA(q(u0 + k * 1.6, zz), q(u1 - k * 1.6, zz), 'rgba(40,55,30,.5)', .6, 0); }
      if (!v.piso && Z.flores) { dib(re(q, -h - 2, h + 2, a - 8, a - 2, 3), '#9a6c44', .8); for (let k = 0; k < 11; k++) { const c = Pp(q(-h - 1 + (2 * h + 2) * (k + .5) / 11, a - 1 + az() * 4, 3)), r = (1.5 + az()) * s; g.fillStyle = k % 2 ? '#5f8f4a' : '#74a555'; g.beginPath(); g.arc(c[0], c[1], r, 0, 7); g.fill(); }
        for (let k = 0; k < 8; k++) { const c = Pp(q(-h + 2 * h * (k + .5) / 8, a + 1 + az() * 4, 3)); g.fillStyle = ['#e2747f', '#f6e7ee', '#f0b8c6'][k % 3]; g.beginPath(); g.arc(c[0], c[1], 1.25 * s, 0, 7); g.fill(); } }
      else dib(re(q, -h - 4, h + 4, a - 4.5, a - 2), Z.marco, .7); }
    for (const p of C.puertas) if (p.tipo === 'afuera' && en(p.en)) { const q = plano(p, .6);
      if (Z.porton) { const h = Z.porton, al = Z.altoPorton || 66; dib(re(q, -h, h, 0, al), Z.puerta); for (const k of [-1, 1]) for (const [a, b] of [[[k * h, 1], [0, al - 1]], [[0, 1], [k * h, al - 1]]]) trazoA(q(...a), q(...b), Z.marco, 3.2, 0); trazoA(q(0, 0), q(0, al)); tinta(re(q, -h, h, 0, al), 1.1); continue; }   // (el portón del granero: dos hojas con su equis)
      /* (la misma hoja que se ve por dentro —C.hoja—, con lo abierta que esté: gira hacia adentro sobre su bisagra, y por el hueco se ve la penumbra de la casa) */
      const h = PUERTA / 2 - 1.5, H = hojasDe(C).find(x => Math.hypot(x.en[0] - p.en[0], x.en[1] - p.en[1]) < 1), a = (H?.ang || 0) * Math.PI / 180, sg = -(fuera[1] || fuera[0]), zt = DINTEL - 1, ho = (u, z) => q(sg * (h - u * 2 * h * Math.cos(a)), z, -u * 2 * h * Math.sin(a));
      poly(re(q, -h - 3, h + 3, 0, 73), Z.marco, null); tinta(re(q, -h - 3, h + 3, 0, 73), .8);
      if (a > .02) { poly(re(q, -h, h, 0, zt), '#6d5a63', null); g.save(); g.beginPath(); recorte(re(q, -h, h, 0, zt)).map(Pp).forEach((v, k) => g[k ? 'lineTo' : 'moveTo'](...v)); g.closePath(); g.clip(); poly([q(-h, 0), q(h, 0), q(h, 0, -40), q(-h, 0, -40)], '#8a5238', null); tablero(ho, 0, 1, Z.puerta, 'rgba(190,212,220,.6)', zt, ho(.89, 30)); g.restore(); tinta(re(q, -h, h, 0, zt), .8); }
      else { tablero(ho, 0, 1, Z.puerta, Z.vidrio, zt, ho(.89, 30)); tinta(re(q, -h, h, 0, zt), 1); } }
  }
  /* (la casa por fuera, cerrada: los cuatro muros hasta el techo —los de las puntas, hasta el lomo: el hastial—, con
     ventanas y puerta, y el techo a dos aguas con su alero. Todo en trozos a la lista, cada uno con la hondura de su pie
     en el suelo —como los muros—: una persona al lado de la casa queda delante o detrás de lo que corresponde, no del
     techo entero. alfa < 1: se ve a través —quien sigue la cámara quedó detrás de la casa—) */
  /* (el porche, afuera, en el muro del sur: el entablado —justo delante del muro: quien se para encima va después—, los
     pilares y la baranda —cada tramo con la hondura de su pie—, el escalón, y el techito —después de quien está debajo—) */
  function porche(con){
    const { de, a, fondo, alto } = C.galeria, y0 = C.H, y1 = C.H + fondo, zp = 3, pu = Object.values(C.plano.afuera || {})[0]?.en, hueco = pu && Math.abs(pu[1] - C.H) < 1 ? [pu[0] - PUERTA / 2 - 2, pu[0] + PUERTA / 2 + 2] : null;
    const Q = (x, y, z) => W3(0, x, y, z), d = (x, y) => E.hondura(Q(x, y, 0));
    // (el entablado, de a dos tablas: cada una justo después del pedazo de muro que tiene al lado)
    const nt0 = Math.round((a - de) / 12), frente = (d(de, y1) - d(de, y0)) / Math.abs(Q(de, y1, 0)[1] - Q(de, y0, 0)[1]);   // (frente: cuánto mira el porche a la cámara; de atrás, negativo)
    for (let k = 0; k < nt0; k++) { const xa = de + (a - de) * k / nt0, xb = de + (a - de) * (k + 1) / nt0, xm = (xa + xb) / 2;
      cosas.push({ d: d(xm, y0 + .5) + (Math.abs(d(xb, y0) - d(xa, y0)) / 2 + 4) * frente, f: con(() => { poly([Q(xa, y1, 0), Q(xb, y1, 0), Q(xb, y1, zp), Q(xa, y1, zp)], '#8a6a48', '#8a6a48', .8); poly([Q(xa, y0, zp), Q(xb, y0, zp), Q(xb, y1, zp), Q(xa, y1, zp)], COL.porche, COL.porche, .8);
        g.strokeStyle = 'rgba(90,60,40,.3)'; g.lineWidth = 1; g.beginPath(); for (const x of [xa, xm]) seg(Q(x, y0, zp), Q(x, y1, zp)); g.stroke();
        g.strokeStyle = TINTA; g.lineWidth = KT; g.beginPath(); seg(Q(xa, y1, zp), Q(xb, y1, zp)); seg(Q(xa, y1, 0), Q(xb, y1, 0)); if (!k) seg(Q(de, y0, zp), Q(de, y1, zp)); if (k === nt0 - 1) seg(Q(a, y0, zp), Q(a, y1, zp)); g.stroke(); }) }); }
    if (hueco) cosas.push({ d: d((hueco[0] + hueco[1]) / 2, y1 + 6), f: con(() => { const [h0, h1] = hueco;   // (el escalón)
      poly([Q(h0, y1 + 8, 0), Q(h1, y1 + 8, 0), Q(h1, y1 + 8, zp / 2), Q(h0, y1 + 8, zp / 2)], '#8a6a48', COL.borde, 1); poly([Q(h0, y1, zp / 2), Q(h1, y1, zp / 2), Q(h1, y1 + 8, zp / 2), Q(h0, y1 + 8, zp / 2)], COL.porche, COL.borde, 1); }) });
    // (los pilares: en las esquinas de afuera, a los lados del hueco de la puerta y cada tanto)
    const xs = [...new Set([de + 2, a - 2, ...(hueco || []), ...Array.from({ length: Math.floor((a - de) / 50) }, (_, k) => de + 50 * (k + 1))].filter(x => x >= de + 2 && x <= a - 2 && !(hueco && x > hueco[0] + 1 && x < hueco[1] - 1)))].sort((u, v) => u - v);
    for (const x of xs) cosas.push({ d: d(x, y1 - 2) + .01, f: con(() => { const b = Pp(Q(x, y1 - 2, zp)), t = Pp(Q(x, y1 - 2, alto)); g.strokeStyle = TINTA; g.lineWidth = s * 3 + 1.7 * KT; g.lineCap = 'butt'; g.beginPath(); g.moveTo(...b); g.lineTo(...t); g.stroke();
      g.strokeStyle = Z.marco; g.lineWidth = s * 3; g.beginPath(); g.moveTo(...b); g.lineTo(...t); g.stroke(); }) });
    // (la baranda: adelante —sin el hueco— y a los lados; el pasamanos, el travesaño de abajo y los barrotes)
    const tramos = [[[de, y0 + 2], [de, y1 - 2]], [[a, y0 + 2], [a, y1 - 2]]];
    const cortes = [de, ...(hueco || []), a]; for (let i = 0; i < cortes.length - 1; i += hueco ? 2 : 1) tramos.push([[cortes[i], y1 - 2], [cortes[i + 1], y1 - 2]]);
    for (const [p0, p1] of tramos) { const L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), n = Math.max(1, Math.ceil(L / 12));
      for (let k = 0; k < n; k++) { const q0 = [p0[0] + (p1[0] - p0[0]) * k / n, p0[1] + (p1[1] - p0[1]) * k / n], q1 = [p0[0] + (p1[0] - p0[0]) * (k + 1) / n, p0[1] + (p1[1] - p0[1]) * (k + 1) / n];
        cosas.push({ d: d((q0[0] + q1[0]) / 2, (q0[1] + q1[1]) / 2), f: con(() => { g.lineCap = 'round'; for (const [z, w] of [[zp + 18, 2], [zp + 4, 1.3]]) for (const t of [1, 0]) { g.strokeStyle = t ? TINTA : Z.marco; g.lineWidth = s * w + t * 1.5 * KT; g.beginPath(); seg(Q(...q0, z), Q(...q1, z)); g.stroke(); } g.strokeStyle = Z.marco;
          g.lineWidth = Math.max(.7, s * .9); g.beginPath(); const m = Math.max(1, Math.round(Math.hypot(q1[0] - q0[0], q1[1] - q0[1]) / 5));
          for (let j = 0; j <= m; j++) { const u = [q0[0] + (q1[0] - q0[0]) * j / m, q0[1] + (q1[1] - q0[1]) * j / m]; seg(Q(...u, zp + 4), Q(...u, zp + 18)); } g.stroke(); }) }); } }
    // (el techito: una falda, del muro —más alto— a los pilares, en celdas, verdes como el techo de la casa)
    const nt = Math.ceil((a - de + 8) / 14);
    for (let k = 0; k < nt; k++) { const xa = de - 4 + (a - de + 8) * k / nt, xb = de - 4 + (a - de + 8) * (k + 1) / nt;
      const pts = [Q(xa, y0, alto + 12), Q(xb, y0, alto + 12), Q(xb, y1 + 5, alto - 2), Q(xa, y1 + 5, alto - 2)];
      const cae = [pts[3], pts[2], Q(xb, y1 + 5, alto - 6), Q(xa, y1 + 5, alto - 6)], en = (f, h) => { const p = pts[0].map((v, j) => v + (pts[3][j] - v) * f), q = pts[1].map((v, j) => v + (pts[2][j] - v) * f); return p.map((v, j) => v + (q[j] - v) * h); };
      cosas.push({ d: d((xa + xb) / 2, y1 + 5) + .02, f: con(() => { sem = 91 + k * 57; poly(pts, Z.techo, Z.techo, .8); poly(cae, Z.marco, Z.marco, .6); for (const f of [.3, .62]) trazoA(en(f, 0), en(f, 1), Z.teja, .8, 0); for (let n = 0; n < 3; n++) { const h = az() * .8, f = [.04, .34, .66][n]; trazoA(en(f, h), en(f + .2, h + .12), Z.teja, .65, 0); }
        trazoA(pts[0], pts[1], TINTA, 1, 0); trazoA(pts[3], pts[2], TINTA, 1, 0); trazoA(cae[3], cae[2], TINTA, 1, 0); if (!k) { trazoA(pts[0], pts[3]); trazoA(cae[0], cae[3]); } if (k === nt - 1) { trazoA(pts[1], pts[2]); trazoA(cae[1], cae[2]); } }) }); }
  }
  function fachada(alfa){
    const con = f => () => { g.save(); g.globalAlpha = alfa; f(); g.restore(); }, al = 9, T = g.getTransform(), W = g.canvas.width, H = g.canvas.height, ojo = persp ? E.perspectiva().ojo : null;
    const mira = (n, p) => (ojo ? (ojo[0] - p[0]) * n[0] + (ojo[1] - p[1]) * n[1] + (ojo[2] - p[2]) * n[2] : E.VISTA[0] * n[0] + E.VISTA[1] * n[1] + E.VISTA[2] * n[2]) > 1e-6;   // (¿esa cara mira a la cámara?)
    const normal = ([a, b, c]) => { const u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; return n[2] < 0 ? n.map(v => -v) : n; };   // (la de una falda: hacia arriba)
    const mez = (a, b, f) => a.map((v, i) => v + (b[i] - v) * f);
    // (la sombra en el suelo, hacia donde caen las de los árboles)
    cosas.push({ d: -1e8, f: con(() => { g.beginPath(); for (const A of C.alas) { const a = W3(0, A.x0, A.y0, 0), b = W3(0, A.x1, A.y1, 0), x0 = Math.min(a[0], b[0]), x1 = Math.max(a[0], b[0]), y0 = Math.min(a[1], b[1]), y1 = Math.max(a[1], b[1]), L = recorte([[x0, y0], [x1, y0], [x1 + 24, y0 + 11], [x1 + 24, y1 + 11], [x0 + 24, y1 + 11], [x0, y1]].map(q => [...q, 0])); L.forEach((q, i) => { const c = Pp(q); i ? g.lineTo(...c) : g.moveTo(...c); }); g.closePath(); } g.fillStyle = 'rgba(42,72,38,.26)'; g.fill(); }) });
    const est = C.muebles?.find(m => m.cosa === 'estufa' && m.piso === 0), ch = C.chimenea !== undefined ? C.chimenea : est ? [est.en[0], est.en[1]] : [C.W * .2, C.H * .62], aCh = ch && (C.enAla(...ch) || C.alas[0]), PINTADAS = C.pintadas || (C.pintadas = []);   // (la chimenea, sobre la cocina)
    C.alas.forEach((A, ia) => { const X = A.lomo === 'x', Z0 = C.alas[0], junto = (x, y) => !A.cuerpo && Z0 && C.enAla(x, y, .5) === Z0;
      const lados = [[[A.x0, A.y0], [A.x1, A.y0], [0, -1]], [[A.x1, A.y0], [A.x1, A.y1], [1, 0]], [[A.x1, A.y1], [A.x0, A.y1], [0, 1]], [[A.x0, A.y1], [A.x0, A.y0], [-1, 0]]].map(([a, b, n]) => { const o = W3(0, ...a, 0), q = W3(0, a[0] + n[0], a[1] + n[1], 0); return { a, b, n, punta: X ? !n[1] : !n[0], ve: mira([q[0] - o[0], q[1] - o[1], 0], o) }; });
      // (el techo, en el sentido del lomo —u— y de través —v—; el alero sale al, menos donde el ala se junta con el cuerpo)
      const u0 = (X ? A.x0 : A.y0) - (junto(...(X ? [A.x0 - 1, (A.y0 + A.y1) / 2] : [(A.x0 + A.x1) / 2, A.y0 - 1])) ? 0 : al), u1 = (X ? A.x1 : A.y1) + (junto(...(X ? [A.x1 + 1, (A.y0 + A.y1) / 2] : [(A.x0 + A.x1) / 2, A.y1 + 1])) ? 0 : al);
      const m = X ? (A.y0 + A.y1) / 2 : (A.x0 + A.x1) / 2, v0 = (X ? A.y0 : A.x0) - al, v1 = (X ? A.y1 : A.x1) + al, ancho = (X ? A.y1 - A.y0 : A.x1 - A.x0) / 2, cae = (A.zL - A.zA) / ancho, zr = v => A.zL - cae * Math.abs(v - m), R3 = (u, v, dz = 0) => W3(0, ...(X ? [u, v] : [v, u]), zr(v) + dz);
      const faldas = [[v0, X ? Z.techoSombra : Z.techo], [v1, X ? Z.techo : Z.techoSombra]].map(([v, col]) => { const L = [R3(u0, v), R3(u1, v), R3(u1, m), R3(u0, m)]; return { v, col, L, ve: mira(normal(L), L[0]) }; });
      const alto = A === aCh ? Math.max(A.zL, ...C.alas.filter(B => ch[0] > B.x0 - 12 && ch[0] < B.x1 + 12 && ch[1] > B.y0 - 12 && ch[1] < B.y1 + 12).map(B => B.zL)) + 16 : A.zL;
      // (dónde cae en la pantalla, en puntos de la pantalla de verdad; lo que se sale no se pinta)
      const caja = [A.x0 - al - 3, A.x1 + al + 3].flatMap(x => [A.y0 - al - 3, A.y1 + al + 3].flatMap(y => [0, alto + 2].map(z => W3(0, x, y, z)))), corta = persp && caja.some(q => E.prof(q) < CERCA), Q = corta ? [] : caja.map(Pp), dx = v => T.a * v + T.e, dy = v => T.d * v + T.f;
      const B0 = corta ? [0, 0, W, H] : [Math.floor(dx(Math.min(...Q.map(q => q[0])))) - 3, Math.floor(dy(Math.min(...Q.map(q => q[1])))) - 3, Math.ceil(dx(Math.max(...Q.map(q => q[0])))) + 3, Math.ceil(dy(Math.max(...Q.map(q => q[1])))) + 3];
      if (B0[2] <= 0 || B0[3] <= 0 || B0[0] >= W || B0[1] >= H) return;
      const entera = !persp && B0[2] - B0[0] <= W * 1.3 && B0[3] - B0[1] <= H * 1.3; if (!entera) { B0[0] = Math.max(0, B0[0]); B0[1] = Math.max(0, B0[1]); B0[2] = Math.min(W, B0[2]); B0[3] = Math.min(H, B0[3]); }
      // (entera y con la cámara quieta, la pintura de antes sirve: solo se corre)
      const ox = Math.round(dx(sx)), oy = Math.round(dy(sy)), clave = entera ? [s, T.a, E.camara.alto, E.camara.giro].join() : null; let P = PINTADAS[ia]; if (!P) P = PINTADAS[ia] = { cv: document.createElement('canvas') };
      if (!clave || P.clave !== clave || P.C !== C) { const w = B0[2] - B0[0], h = B0[3] - B0[1]; if (P.cv.width !== w || P.cv.height !== h) { P.cv.width = w; P.cv.height = h; }
        const g0 = g; g = P.cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.setTransform(T.a, 0, 0, T.d, T.e - B0[0], T.f - B0[1]); g.lineJoin = 'round'; try { pintar(); } finally { g = g0; }
        P.clave = clave; P.C = C; P.dx = B0[0] - ox; P.dy = B0[1] - oy; }
      const X0 = clave ? ox + P.dx : B0[0], Y0 = clave ? oy + P.dy : B0[1], w = P.cv.width, h = P.cv.height, cv = P.cv;
      /* (EN FRANJAS de arriba abajo, cada una con la hondura del muro que se ve ahí: quien pasa por delante queda delante, y quien pasa por
         detrás, detrás; entre las dos alas también, porque una queda entera más acá que la otra) */
      const F = []; for (const l of lados) { if (!l.ve) continue; const n = Math.max(1, Math.ceil(Math.hypot(l.b[0] - l.a[0], l.b[1] - l.a[1]) * K7 / TROZO));
        for (let k = 0; k < n; k++) { const at = f => W3(0, l.a[0] + (l.b[0] - l.a[0]) * f, l.a[1] + (l.b[1] - l.a[1]) * f, 0), p = at(k / n), q = at((k + 1) / n); if (persp && (E.prof(p) < CERCA || E.prof(q) < CERCA)) continue;
          const xa = Math.round(dx(Pp(p)[0])) - X0, xb = Math.round(dx(Pp(q)[0])) - X0; if (xa !== xb) F.push([Math.min(xa, xb), Math.max(xa, xb), E.hondura(at((k + .5) / n))]); } }
      F.sort((a, b) => a[0] - b[0]); if (!F.length) F.push([0, w, E.hondura(W3(0, (A.x0 + A.x1) / 2, (A.y0 + A.y1) / 2, 0))]); F[0][0] = Math.min(0, F[0][0]); F[F.length - 1][1] = Math.max(w, F[F.length - 1][1]);
      F.forEach(([a, b, d], i) => { const xa = Math.max(0, i ? a : 0), xb = Math.min(w, i < F.length - 1 ? F[i + 1][0] : b); if (xb > xa) cosas.push({ d, f: () => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = alfa; g.drawImage(cv, xa, 0, xb - xa, h, X0 + xa, Y0, xb - xa, h); g.restore(); } }); });
      /* (el ala entera, en orden: la falda que da la espalda, los muros con sus ventanas, las faldas que se ven, y la chimenea) */
      function pintar(){ sem = 7 + ia * 131;
        const manchas = (L, n, cols) => { const pts = recorte(L); if (pts.length < 3) return; g.save(); g.beginPath(); pts.forEach((p, i) => { const q = Pp(p); i ? g.lineTo(...q) : g.moveTo(...q); }); g.clip();   // (la acuarela, dispareja)
          for (let k = 0; k < n; k++) { const f = az(), h = az(), a = mez(L[0], L[1], f), b = mez(L[3] || L[0], L[2], f), p = mez(a, b, h); if (persp && E.prof(p) < CERCA) continue; const c = Pp(p), r = (14 + 22 * az()) * s, q = g.createRadialGradient(...c, 0, ...c, r); q.addColorStop(0, cols[k % cols.length]); q.addColorStop(1, cols[k % cols.length].replace(/[\d.]+\)$/, '0)')); g.fillStyle = q; g.fillRect(c[0] - r, c[1] - r, 2 * r, 2 * r); } g.restore(); };
        for (const f of faldas) if (!f.ve) dib(f.L, Z.techoBajo);
        for (const l of lados) { if (!l.ve) continue; const pt = (f, z) => W3(0, l.a[0] + (l.b[0] - l.a[0]) * f, l.a[1] + (l.b[1] - l.a[1]) * f, z), M = [pt(0, 0), pt(1, 0), pt(1, A.zA), ...(l.punta ? [pt(.5, A.zL)] : []), pt(0, A.zA)], largo = Math.hypot(l.b[0] - l.a[0], l.b[1] - l.a[1]);
          poly(M, l.punta ? Z.muroSombra : Z.muro, null); manchas([pt(0, 0), pt(1, 0), pt(1, A.zA), pt(0, A.zA)], 9, Z.paradas ? ['rgba(90,25,15,.13)', 'rgba(230,140,100,.12)'] : ['rgba(190,160,110,.16)', 'rgba(255,255,255,.3)', 'rgba(150,140,120,.12)']);
          const tope = f => l.punta ? A.zA + (A.zL - A.zA) * (1 - Math.abs(f - .5) * 2) : A.zA;
          if (Z.paradas) for (let k = 1, n = Math.round(largo / 11); k < n; k++) trazoA(pt(k / n, 0), pt(k / n, tope(k / n) - 1), Z.tabla, .7, 0);   // (las tablas: acostadas, o paradas en el granero)
          else for (let z = 9; z < (l.punta ? A.zL - 5 : A.zA - 2); z += 9) { const e = z > A.zA ? (z - A.zA) / (A.zL - A.zA) / 2 : 0, w = 1 - e; let f = e; while (f < w - .01) { const h = Math.min(w, f + (50 + 90 * az()) / largo); trazoA(pt(f, z), pt(h - Math.min(.012, (h - f) / 3), z), Z.tabla, .7, 0); f = h; } }
          tinta(M, 1.1);
          for (const B of C.bordes) if ((B.ala || Z0) === A && B.fuera[0] === l.n[0] && B.fuera[1] === l.n[1]) huecosEn(B.pa, B.pb, B.fuera, l.punta && !A.cuerpo);
          // (el pasto al pie, para que no salga del suelo como una caja; en la puerta y en el porche, no)
          const pu = C.puertas.filter(p => p.tipo === 'afuera' && Math.abs((p.en[0] - l.a[0]) * l.n[0] + (p.en[1] - l.a[1]) * l.n[1]) < 1).map(p => Math.hypot(p.en[0] - l.a[0], p.en[1] - l.a[1]));
          if (!(C.porche !== false && l.punta && !A.cuerpo)) for (let d = 2; d < largo - 1; d += 3 + 5 * az()) { if (pu.some(x => Math.abs(x - d) < (Z.porton || PUERTA / 2) + 3)) continue; const f = d / largo, hz = 3 + 6 * az(); for (const k of [-1, 0, 1]) trazoA(pt(f, 0), pt(Math.max(0, Math.min(1, f + k * 1.8 / largo)), hz * (k ? .75 : 1)), k ? '#5f8f45' : '#74a452', 1.3, 0);
            if (Z.flores && az() < .3) { const c = Pp(pt(f, hz + 1)); g.fillStyle = ['#fdf8ee', '#e58fa4', '#f2cf5c'][Math.floor(az() * 3)]; g.beginPath(); g.arc(c[0], c[1], 1.3 * s, 0, 7); g.fill(); } } }
        const canto = (a, b) => dib([a, b, [b[0], b[1], b[2] - 4], [a[0], a[1], a[2] - 4]], Z.marco, .8);   // (la tabla del borde del techo)
        for (const f of faldas) { if (!f.ve) continue; const lv = lados.find(l => !l.punta && (X ? l.n[1] : l.n[0]) === Math.sign(f.v - m)), [a, b, c, d] = f.L;
          if (lv?.ve) canto(a, b); for (const [u, i, j] of [[u0, 0, 3], [u1, 1, 2]]) if (lados.find(l => l.punta && (X ? l.n[0] : l.n[1]) === (u === u0 ? -1 : 1))?.ve) canto(f.L[i], f.L[j]);
          poly(f.L, f.col, null); manchas(f.L, 14, ['rgba(255,255,210,.13)', 'rgba(20,50,30,.12)', 'rgba(190,215,120,.12)']);
          for (let k = 1; k < 7; k++) trazoA(mez(a, d, k / 7), mez(b, c, k / 7), Z.teja, .8, 0);   // (las hileras de tejas, y sus rayitas de lápiz, por manchones)
          const lu = u1 - u0; for (let n = 0; n < lu / 7; n++) { const u = az(), v = az(); for (let k = 0, m2 = 1 + Math.floor(az() * 4); k < m2; k++) { const uu = u + k * 5 / lu, fi = (Math.floor(v * 7) + .15) / 7; if (uu > .97) break; const p = mez(a, b, uu), q = mez(d, c, uu), p2 = mez(a, b, uu + 1.6 / lu), q2 = mez(d, c, uu + 1.6 / lu); trazoA(mez(p, q, fi), mez(p2, q2, fi + .095), Z.teja, .65, 0); } }
          tinta(f.L, 1.15); }
        // (donde el techo del ala entra en el del cuerpo: el alero de él, que pasa por encima, a cada lado del lomo)
        if (!A.cuerpo && Z0.lomo === 'x' && !X) { const sur = Math.abs(A.y0 - Z0.y1) < 1, k = sur ? Z0.y1 : Z0.y0, sg = sur ? 1 : -1; if ((sur || Math.abs(A.y1 - Z0.y0) < 1) && lados.find(l => l.n[1] === sg)?.ve) { const cB = (Z0.zL - Z0.zA) / ((Z0.y1 - Z0.y0) / 2), D = A.zL - Z0.zA, t0 = Math.max(0, D / cae), t1 = Math.max(0, (D + cB * al) / cae), t2 = ancho + al;
          if (t1 < t2) for (const q of [-1, 1]) { const V = (t, e) => W3(0, m + q * t, k + sg * e, Z0.zA - cB * e); poly([V(t0, 0), V(t2, 0), V(t2, al), V(t1, al)], sur ? Z.techo : Z.techoSombra, null); canto(V(t1, al), V(t2, al)); } } }
        if (A === aCh) { const h = 10, zb = (u, v) => { const q = X ? v : u, f = faldas[q < m ? 0 : 1]; return f.ve ? zr(q) : A.zL; }, CH = [[-h, -h], [h, -h], [h, h], [-h, h]].map(([u, v]) => [ch[0] + u, ch[1] + v]);
          CH.forEach((p, i) => { const q = CH[(i + 1) % 4], n = [q[1] - p[1], p[0] - q[0]], a0 = W3(0, ...p, 0), a1 = W3(0, p[0] + n[0], p[1] + n[1], 0); if (!mira([a1[0] - a0[0], a1[1] - a0[1], 0], a0)) return;
            const vp = X ? p[1] : p[0], vq = X ? q[1] : q[0], cruza = (vp - m) * (vq - m) < 0, f = cruza ? (m - vp) / (vq - vp) : 0;
            dib([W3(0, ...p, zb(...p)), ...(cruza ? [W3(0, p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, A.zL)] : []), W3(0, ...q, zb(...q)), W3(0, ...q, alto), W3(0, ...p, alto)], n[0] ? '#96573f' : '#a9684f');
            for (let z = Math.max(zb(...p), zb(...q)) + 4, k = 0; z < alto - 4; z += 6, k++) for (let t = k % 2 ? .1 : .3; t < .9; t += .42) if (az() < .75) trazoA(W3(0, ...mez(p, q, t), z), W3(0, ...mez(p, q, t + .2), z), 'rgba(70,30,20,.4)', .7, 0); });   // (unos ladrillos)
          dib(CH.map(q => W3(0, ...q, alto)), '#6e4032'); } } });
    if (C.porche !== false) porche(con);
    // (el humo de la chimenea: sube, se abre y se borra)
    if (aCh && Z.humo !== false && !persp) { const A = aCh, z0 = Math.max(A.zL, ...C.alas.filter(B => ch[0] > B.x0 - 12 && ch[0] < B.x1 + 12 && ch[1] > B.y0 - 12 && ch[1] < B.y1 + 12).map(B => B.zL)) + 18, t = o.t || 0;
      cosas.push({ d: Math.max(...C.alas.flatMap(B => [[B.x0, B.y0], [B.x1, B.y0], [B.x1, B.y1], [B.x0, B.y1]]).map(q => E.hondura(W3(0, ...q, 0)))), f: con(() => { const c = Pp(W3(0, ...ch, z0)); for (let k = 0; k < 6; k++) { const u = (t * .11 + k / 6) % 1; g.fillStyle = `rgba(250,248,240,${(.55 * Math.min(1, u * 6) * (1 - u)).toFixed(3)})`; g.beginPath(); g.arc(c[0] + (u * 20 + Math.sin(u * 7 + k) * 4) * s, c[1] - u * 58 * s, (4 + u * 9) * s, 0, 7); g.fill(); } }) }); }
  }
}
/* (los colores de afuera, los de la casa del juego original) */
// (las hojas de las puertas de afuera: C.hoja, la de adelante; C.hojas, las demás)
const hojasDe = C => [C.hoja, ...(C.hojas || [])].filter(Boolean);
const AFUERA = { muro: '#f6f1e3', muroSombra: '#e8dfca', techo: '#5f9a58', techoSombra: '#4f8650', techoBajo: '#3f6340', marco: '#fbf8ee', cruz: '#6f8f5a', vidrio: '#aacbd6', postigo: '#5c9452', puerta: '#9ab07a', tabla: 'rgba(110,85,60,.3)', teja: 'rgba(35,65,35,.42)', flores: true };
/* (los vecinos: el granero, las casas del Sr. Harrison, la Sra. Lynde y Peg Bowen —mapa3d.js—: una casa de una sola ala, a medio frente y b medio
   fondo, con el frente al sur, hecha con la misma mano. Lista para dibujar3d) */
const VECINAS = { granero: { zA: 92, zL: 150, puertas: [0], ventanas: [], hastial: true, estilo: { muro: '#b5523c', muroSombra: '#9c4432', techo: '#746e69', techoSombra: '#625d59', techoBajo: '#4a4643', marco: '#f3e7d3', cruz: '#f3e7d3', vidrio: '#5a2a20', postigo: null, puerta: '#8f3d2d', tabla: 'rgba(70,22,14,.4)', teja: 'rgba(40,34,30,.35)', flores: false, paradas: true, porton: 26 } },
  gallinero: { zA: 34, zL: 54, puertas: [0], hastial: false, ciega: true, estilo: { muro: '#c9a878', muroSombra: '#b39265', techo: '#8d7c5b', techoSombra: '#7a6b4e', techoBajo: '#5a4e38', marco: '#efe2c6', postigo: null, puerta: '#6d4a30', tabla: 'rgba(80,50,25,.4)', teja: 'rgba(55,42,24,.42)', flores: false, paradas: true, porton: 7, altoPorton: 20 } },
  harrison: { zA: 80, zL: 128, estilo: { muro: '#e8dec6', muroSombra: '#d8ccb0', techo: '#8d7c5b', techoSombra: '#7a6b4e', techoBajo: '#5a4e38', cruz: '#6a5a3a', postigo: '#8a7350', puerta: '#7d5233', teja: 'rgba(55,42,24,.42)', flores: false } },
  lynde: { zA: 80, zL: 132, estilo: { muro: '#f3ebd8', muroSombra: '#e4d9c1', techo: '#6b8098', techoSombra: '#5b6e85', techoBajo: '#414f61', cruz: '#4f647a', postigo: '#56708a', puerta: '#7d5233', teja: 'rgba(32,44,60,.42)' } },
  peg: { zA: 72, zL: 116, estilo: { muro: '#cfbd9a', muroSombra: '#bba985', techo: '#7c6c56', techoSombra: '#6a5c49', techoBajo: '#4c4234', marco: '#e2d3b2', cruz: '#5a4a34', postigo: null, puerta: '#64492f', teja: 'rgba(45,34,22,.45)', flores: false } } };
function vecina(m){ if (m.casa3d) return m.casa3d; const V = VECINAS[m.id] || VECINAS.harrison, { a, b } = m, A = { x0: -a, x1: a, y0: -b, y1: b, cuerpo: true, lomo: 'x', zA: V.zA, zL: V.zL }; A.zr = (x, y) => V.zL - (V.zL - V.zA) * Math.min(1, Math.abs(y) / b);
  const bordes = [[[-a, b], [a, b], [0, 1]], [[-a, -b], [a, -b], [0, -1]], [[-a, -b], [-a, b], [-1, 0]], [[a, -b], [a, b], [1, 0]]].map(([pa, pb, fuera]) => ({ pa, pb, fuera, ala: A }));
  const ventanas = V.ciega ? [] : V.hastial ? [[-a, 0, 'v'], [a, 0, 'v']].map(([x, y, o]) => ({ piso: 0, en: [x, y], o, sube: 46, sinCortinas: true })) : [[-a * .56, b, 'h'], [a * .56, b, 'h'], [-a * .5, -b, 'h'], [a * .5, -b, 'h'], [-a, 0, 'v'], [a, 0, 'v']].map(([x, y, o]) => ({ piso: 0, en: [x, y], o }));
  const C = { ALTO, alas: [A], bordes, ventanas, puertas: [{ tipo: 'afuera', en: [0, b], o: 'h' }], enPlano: (p, x, y) => [m.en[0] + x, m.en[1] - y], delPlano: (x, y) => [x - m.en[0], m.en[1] - y], enAla: (x, y, k = 0) => Math.abs(x) <= a + k && Math.abs(y) <= b + k ? A : null, estilo: V.estilo, porche: false, chimenea: V.estilo.porton ? null : [a * .55, 0], pintadas: [] };
  Object.defineProperty(m, 'casa3d', { value: C, enumerable: false }); return C; }
// (¿queda escondido detrás de la casa cerrada? el punto en la pantalla, dentro de la silueta, y más lejos que la casa)
function tapa(C, E, p){
  // (cada ala por separado, y también la galería de atrás —su techo tapa a quien pasa detrás—: el punto, dentro de su
  // silueta en la pantalla y más lejos que el punto de esa caja más cercano a él)
  const [px, py] = C.delPlano(p[0], p[1]), q = E.pantalla(p);
  const cajas = [...C.alas, { x0: C.galeria.de, x1: C.galeria.a, y0: C.H, y1: C.H + C.galeria.fondo, zL: C.galeria.alto }];
  for (const A of cajas) {
    const pts = []; for (const [x, y] of [[A.x0, A.y0], [A.x1, A.y0], [A.x1, A.y1], [A.x0, A.y1]]) for (const zz of [0, A.zL]) pts.push(E.pantalla([...C.enPlano(0, x, y), zz]));
    const xs = pts.map(v => v[0]), ys = pts.map(v => v[1]);
    if (q[0] < Math.min(...xs) || q[0] > Math.max(...xs) || q[1] < Math.min(...ys) || q[1] > Math.max(...ys)) continue;
    const cx = Math.max(A.x0, Math.min(A.x1, px)), cy = Math.max(A.y0, Math.min(A.y1, py));
    if (E.hondura(p) < E.hondura([...C.enPlano(0, cx, cy), p[2]])) return true; }
  return C.dentro(px, py);
}
// (otro amueblado —el del editor, editor.html—, en lugar del de arriba: la misma lista, con lo nuevo adentro)
function usar(lista, vistas){ if (lista) AMUEBLADO.splice(0, AMUEBLADO.length, ...lista.map(m => ({ ...m }))); if (vistas) VISTAS.splice(0, VISTAS.length, ...vistas.map(v => ({ ...v }))); }
/* EL PUENTE DEL ARROYO, lejos de la casa —entre Tejas Verdes y la Cuesta del Huerto—: el camino, el agua, los tablones con sus
   barandas y los manzanos en flor de la Avenida, donde están en el mapa del juego (en px del mapa; src/mapas/avonlea.tmj).
   arroyo: lo del suelo; puente: lo que se para —las barandas y los árboles—, a la lista del pintor. P: del mundo a la pantalla */
const ARROYO = { agua: [[3680, 4912], [3760, 5296], [3888, 5920]], camino: [[2120, 5215], [2400, 5296], [3040, 5328], [3760, 5296], [4320, 5248], [4800, 5184]], en: [3760, 5296], a: 44, b: 17,
  arboles: [...Array(9)].flatMap((_, i) => [[3695 - i * 65.5, 5241 + i * 2.9], [3695 - i * 65.5, 5357 + i * 2.9], [3830 + i * 70, 5232 - i * 6], [3830 + i * 70, 5348 - i * 6]]) };
const lejosDe = (C, P, W = 1400) => { const q = P([...C.mapa(...ARROYO.en), 0]); return Math.abs(q[0]) > 2 * W && Math.abs(q[1]) > 2 * W; };
function arroyo(g, C, E, P, s){
  if (lejosDe(C, P)) return; const k = K_MAPA * s, via = (L, a, col) => { g.strokeStyle = col; g.lineWidth = a * k; g.beginPath(); L.forEach((p, i) => { const q = P([...C.mapa(...p), 0]); i ? g.lineTo(...q) : g.moveTo(...q); }); g.stroke(); };
  g.lineJoin = 'round'; g.lineCap = 'round';
  // (el ancho, visto con la cámara inclinada: se dibuja como franja en el suelo, no como línea)
  const franja = (L, a, col) => { const pts = []; for (const sg of [1, -1]) (sg > 0 ? L : [...L].reverse()).forEach(p => { const i = L.indexOf(p), u = L[Math.max(0, i - 1)], v = L[Math.min(L.length - 1, i + 1)], l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1; pts.push(P([...C.mapa(p[0] - (v[1] - u[1]) / l * a / 2 * sg, p[1] + (v[0] - u[0]) / l * a / 2 * sg), 0])); });
    g.fillStyle = col; g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.closePath(); g.fill(); };
  franja(ARROYO.camino, 40, 'rgba(200,170,120,.55)'); franja(ARROYO.agua, 40, 'rgba(120,150,90,.45)'); franja(ARROYO.agua, 27, '#7fb4cc'); via(ARROYO.agua, 1.2, 'rgba(255,255,255,.35)');
  const [x, y] = ARROYO.en, { a, b } = ARROYO, q = (u, v) => P([...C.mapa(x + u, y + v), 0]), tabla = (u0, u1, col) => { g.fillStyle = col; g.strokeStyle = 'rgba(70,42,26,.55)'; g.lineWidth = Math.max(.6, .5 * s); g.beginPath(); [[u0, -b], [u1, -b], [u1, b], [u0, b]].forEach((p, i) => i ? g.lineTo(...q(...p)) : g.moveTo(...q(...p))); g.closePath(); g.fill(); g.stroke(); };
  for (let i = 0; i < 11; i++) tabla(-a + i * 8, -a + i * 8 + 8, i % 2 ? '#a8814f' : '#b08a58'); }
function puente(g, C, E, P, s, L, gente = []){   // (gente: un árbol delante de alguien la deja ver)
  if (lejosDe(C, P)) return; const [x, y] = ARROYO.en, { a, b } = ARROYO, M = (u, v, z = 0) => [...C.mapa(x + u, y + v), z];
  const palo = (p, q, w, col) => L.push({ d: E.hondura([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 0]), f: () => { for (const [c, m] of [['#4a3020', w + 1], [col, w]]) { g.strokeStyle = c; g.lineWidth = m * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(...P(p)); g.lineTo(...P(q)); g.stroke(); } } });
  for (const v of [-b, b]) for (let i = 0; i < 4; i++) { const u = -a + i * 22; palo(M(u, v), M(u, v, 15), 2.4, '#8a6238'); if (i === 3) palo(M(a, v), M(a, v, 15), 2.4, '#8a6238'); palo(M(u, v, 14), M(u + 22, v, 14), 2, '#9a7044'); }
  for (const [i, t] of ARROYO.arboles.entries()) { const b0 = [...C.mapa(...t), 0], h = 88, r = 40; L.push({ d: E.hondura(b0), f: () => { const pb = P(b0), pc = P([b0[0], b0[1], h]), R = r * s; if (pb[0] < -2 * R || pb[0] > g.canvas.width + 2 * R) return;
    const tapa = gente.some(q => { const c = P(q); return E.hondura([q[0], q[1], 0]) < E.hondura(b0) && Math.hypot(c[0] - pc[0], c[1] - pc[1]) < R * 1.7; }); if (tapa && R > 90) return; g.save(); if (tapa) g.globalAlpha = .16;
    g.strokeStyle = '#6a4a32'; g.lineWidth = 7 * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(...pb); g.lineTo(pc[0], pc[1] + R * .3); g.stroke();
    for (const [dx, dy, rx, ry, col] of [[.3, .15, .7, .55, '#e3c9d2'], [-.35, .1, .65, .5, '#e3c9d2'], [0, -.15, .8, .65, '#f3ecee']]) { g.fillStyle = col; g.beginPath(); g.ellipse(pc[0] + dx * R, pc[1] + dy * R, rx * R, ry * R, 0, 0, 7); g.fill(); }
    g.fillStyle = '#e8b4c6'; for (let j = 0; j < 9; j++) { const w = j * 2.4 + i; g.beginPath(); g.arc(pc[0] + Math.cos(w) * R * .55, pc[1] - .1 * R + Math.sin(w) * R * .4, R * .06, 0, 7); g.fill(); } g.restore(); } }); } }
/* VARIAS CASAS EN EL MISMO SUELO —Tejas Verdes y La Cuesta del Huerto—, como si fueran una: comparten el origen del plano (la segunda está lejos, hacia el este, en
   las mismas coordenadas), así que las piezas, las puertas y los muros van en una sola lista. casas: cada una, para dibujarla; cual(px): en cuál cae —o cuál queda más cerca—;
   casaDe(pieza): de cuál es */
function juntar(casas){
  if (casas.length < 2) return Object.assign(casas[0], { casas, cual: () => casas[0], casaDe: () => casas[0] });
  const medio = C => (C.alas[0].x0 + C.alas[0].x1) / 2, cual = px => casas.reduce((m, C) => Math.abs(medio(C) - px) < Math.abs(medio(m) - px) ? C : m), casaDe = id => casas.find(C => C.plano.piezas[id]) || casas[0];
  return { ...casas[0], casas, cual, casaDe, piezas: casas.flatMap(C => C.piezas), puertas: casas.flatMap(C => C.puertas), muros: [0, 1].map(p => casas.flatMap(C => C.muros[p] || [])), ventanas: casas.flatMap(C => C.ventanas),
    dentro: (x, y) => cual(x).dentro(x, y), techo: (id, x, y) => casaDe(id).techo(id, x, y), zEscalera: (x, y) => cual(x).zEscalera(x, y), zSuelo: (a, x, y) => cual(casas[0].delPlano(x, y)[0]).zSuelo(a, x, y),
    get hoja(){ return casas[0].hoja; }, get hojas(){ return casas.flatMap(hojasDe).slice(1); } }; }
return { crear, juntar, hojasDe, dibujar3d, vecina, arroyo, puente, tapa, usar, AMUEBLADO, VISTAS, BUHARDILLAS, PORCHE, K7, K_MAPA, ALTO, PUERTA, VENTANA, CORTE, COL };
});

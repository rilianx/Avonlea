/* ---------- el esqueleto común ----------
   Un solo esqueleto para todos los personajes; lo que cambia de uno a otro es el avatar (medidas, cabeza, pelo,
   ropa, colores: ver avatares.js). Los huesos van en 3D y se miran desde arriba y de frente (la cámara del juego),
   así las ocho direcciones salen de girar el mismo cuerpo, no de dibujar ocho vistas.

   Ejes del mundo: x al este, y al norte (hacia el fondo de la pantalla), z hacia arriba.
   Ejes del cuerpo: x a su derecha, y hacia adelante, z hacia arriba.
   Direcciones (como en el juego): 0 arriba (de espaldas), 1 arriba-derecha, 2 derecha … 4 abajo (de frente) … 7.

   Una pose son ángulos (en grados), nunca coordenadas:
     inclinar     el tronco hacia adelante (negativo: hacia atrás; -90 acostada de espaldas)
     girar        el tronco sobre la cadera (positivo: a su derecha)
     cabeza       [girar, bajar]: positivo mira a su derecha / hacia abajo
     brazos       [izq, der], cada uno [adelante, afuera, codo]
     piernas      [izq, der], cada uno [adelante, afuera, rodilla, tobillo] (tobillo null: el pie plano en el suelo)
     alto         la cadera a esa altura (si no, el cuerpo baja hasta apoyarse en lo más bajo: pies, rodillas, trasero…)
     ancla        'pies' (el punto entre los pies queda donde está la persona) o 'cadera'
     asiento      'silla': se sienta en un taburete (se dibuja)
     vuelta       el cuerpo entero girado, además de su rumbo (un giro al bailar)
     almohada     acostada en la cama: la cabeza se hunde en la almohada
     mano         [izq, der]: lo que lleva en cada mano ('cesta', 'taza', 'libro', 'balde')
   Los movimientos (caminar, correr) y las transiciones (sentarse, levantarse…) producen poses; revisar.js comprueba
   que tengan sentido (los pies en el suelo y sin patinar, las articulaciones en su rango, la mano llega a lo que toma). */
(function (raiz, fabrica) { const E = fabrica(); if (typeof module === 'object' && module.exports) module.exports = E; else raiz.Esqueleto = E; })(this, function () {
const RAD = Math.PI / 180, TAU = Math.PI * 2;
// ---- vectores y giros
const sum = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], res = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const por = (a, k) => [a[0] * k, a[1] * k, a[2] * k], punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const largo = a => Math.hypot(a[0], a[1], a[2]), mezcla = (a, b, t) => a + (b - a) * t;
const mul = (A, B) => { const C = new Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) C[i * 3 + j] = A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j]; return C; };
const ap = (A, v) => [A[0] * v[0] + A[1] * v[1] + A[2] * v[2], A[3] * v[0] + A[4] * v[1] + A[5] * v[2], A[6] * v[0] + A[7] * v[1] + A[8] * v[2]];
const Rx = g => { const c = Math.cos(g * RAD), s = Math.sin(g * RAD); return [1, 0, 0, 0, c, -s, 0, s, c]; };   // (positivo: lo de adelante sube; lo que cuelga va hacia adelante)
const Ry = g => { const c = Math.cos(g * RAD), s = Math.sin(g * RAD); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
const Rz = g => { const c = Math.cos(g * RAD), s = Math.sin(g * RAD); return [c, -s, 0, s, c, 0, 0, 0, 1]; };

// ---- la cámara: desde el sur y un poco desde arriba (como en el juego); se puede mover para mirar: alto (grados sobre
// el horizonte: 90 desde arriba, 0 a la altura del suelo, negativo desde abajo) y giro (alrededor, en grados)
const CAMARA = 30;
const camara = { alto: CAMARA, giro: 0 };
const VISTA = [0, 0, 0];   // (hacia la cámara, en el mundo; se cambia en su lugar para que quien la tenga la vea al día)
let cg = 1, sg = 0, ca = 1, sa = 0;
function ponerCamara(alto = camara.alto, giro = camara.giro){
  camara.alto = Math.max(-40, Math.min(90, alto)); camara.giro = ((giro % 360) + 360) % 360;
  cg = Math.cos(camara.giro * RAD); sg = Math.sin(camara.giro * RAD); ca = Math.cos(camara.alto * RAD); sa = Math.sin(camara.alto * RAD);
  VISTA[0] = -sg * ca; VISTA[1] = -cg * ca; VISTA[2] = sa;   // (girada: la de giro 0, (0, -cos, sen), vuelta hacia atrás)
}
ponerCamara();
const pantalla = p => { if (PERSP) return enPerspectiva(p); const x = cg * p[0] - sg * p[1], y = sg * p[0] + cg * p[1]; return [x, -(p[2] * ca + y * sa)]; };
/* La perspectiva (para mirar desde adentro de una pieza): un ojo en el mundo y F, la distancia a la que la escala es 1
   (la de lo que se mira). Sin ella, la vista de siempre: desde lejos, sin perspectiva. prof: lo que está delante del
   ojo, en la dirección en que mira (lo de detrás, negativo: no se proyecta). */
let PERSP = null;
const perspectiva = o => { const a = PERSP; if (o !== undefined) PERSP = o; return a; };
const prof = p => { const o = PERSP?.ojo || [0, 0, 0], d0 = p[0] - o[0], d1 = p[1] - o[1], d2 = p[2] - o[2], y = sg * d0 + cg * d1; return y * ca - d2 * sa; };
// (lo mismo, con el ojo que se le da —o: { ojo, F }—, sin ponerlo: para dibujar algo suelto en la perspectiva de la pieza.
// Lo que queda al lado del ojo o detrás se va por el borde, no se da vuelta)
const profDe = (o, p) => (sg * (p[0] - o.ojo[0]) + cg * (p[1] - o.ojo[1])) * ca - (p[2] - o.ojo[2]) * sa;
function desdeOjo(o, p){ const d0 = p[0] - o.ojo[0], d1 = p[1] - o.ojo[1], d2 = p[2] - o.ojo[2], y = sg * d0 + cg * d1, k = o.F / Math.max(6, y * ca - d2 * sa); return [(cg * d0 - sg * d1) * k, -(d2 * ca + y * sa) * k]; }
function enPerspectiva(p){ const o = PERSP.ojo, d0 = p[0] - o[0], d1 = p[1] - o[1], d2 = p[2] - o[2];
  const x = cg * d0 - sg * d1, y = sg * d0 + cg * d1, hondo = Math.max(.5, y * ca - d2 * sa), u = d2 * ca + y * sa, k = PERSP.F / hondo;
  return [x * k, -u * k]; }
const hondura = p => punto(p, VISTA);   // (más grande: más cerca de la cámara; se dibuja después)

// ---- las medidas: un tipo de cuerpo, escalado; la cabeza grande es parte del estilo (dibujo para niños)
// (la misma altura total de antes, que los muebles están a esa escala, repartida
// como en las láminas de 1979: la niña y el niño, algo más de cuatro cabezas de alto; los grandes, cinco y media. ¿Más cabezones?: cabezaGrande)
const TIPOS = {
  nina:   { cola: .4, cabeza: 5.2, cuello: 1.7, tronco: 13.9, hombros: 4.2, cadera: 2.5, fondo: 2.7, brazo: 8,    antebrazo: 7.1, mano: 1.75, muslo: 11.6, pierna: 10.9, pie: 4.3, tobillo: 1.15, gBrazo: 1.2,  gPierna: 1.4 },
  nino:   { cola: .3, cabeza: 5.3, cuello: 1.8, tronco: 14.8, hombros: 4.6, cadera: 2.7, fondo: 2.9, brazo: 8.7,  antebrazo: 7.7, mano: 1.85, muslo: 12.3, pierna: 11.7, pie: 4.6, tobillo: 1.2,  gBrazo: 1.3,  gPierna: 1.55 },
  mujer:  { busto: .8, cola: 1, cabeza: 5.4, cuello: 2.2, tronco: 17.6, hombros: 5.5, cadera: 3.8, fondo: 3.4, brazo: 10.4, antebrazo: 9.2, mano: 1.95, muslo: 14.6, pierna: 13.9, pie: 5, tobillo: 1.25, gBrazo: 1.4,  gPierna: 1.9 },
  hombre: { cola: .4, cabeza: 5.7, cuello: 2.6, tronco: 19.4, hombros: 6.7, cadera: 4,   fondo: 3.9, brazo: 11.4, antebrazo: 10.2, mano: 2.2, muslo: 15.4, pierna: 14.7, pie: 5.6, tobillo: 1.35, gBrazo: 1.7,  gPierna: 2.15 },
  // (una niña a la manera del anime: más estilizada, de cinco cabezas y pico; se dibuja vestida, sin volumen)
  nino_anime: { cabeza: 4.8, cuello: 2, tronco: 14, hombros: 4.5, cadera: 2.4, fondo: 2.7, brazo: 8.7, antebrazo: 7.9, mano: 1.7, muslo: 12.9, pierna: 12.4, pie: 4.7, tobillo: 1.2, gBrazo: 1.15, gPierna: 1.4 },
  nina_anime: { cola: .4, cabeza: 4.7, cuello: 1.8, tronco: 13.1, hombros: 3.9, cadera: 2.3, fondo: 2.5, brazo: 8.1, antebrazo: 7.4, mano: 1.55, muslo: 12.5, pierna: 12, pie: 4.2, tobillo: 1.1, gBrazo: 1, gPierna: 1.2 },
  // (el cuerpo de cada personaje —avatar.cuerpo—, medido en una lámina de los seis juntos, de frente y de perfil: las alturas entre sí,
  // los hombros, la cadera, las muñecas y el largo de las manos. Los niños, cuatro cabezas y media; los grandes, cinco)
  ana: { cola: 0.4, cabeza: 5.07, cuello: 2.57, tronco: 12.92, hombros: 3.7, cadera: 2.6, ancas: 1.7, fondo: 3, brazo: 7.61, antebrazo: 6.66, mano: 2, muslo: 12.22, pierna: 12.21, pie: 4.7, tobillo: 1.3, gBrazo: 1.1, gPierna: 1.3 },
  diana: { cola: 0.4, cabeza: 5.29, cuello: 2.33, tronco: 12.98, hombros: 3.8, cadera: 2.7, ancas: 1.75, fondo: 3.05, brazo: 7.64, antebrazo: 6.68, mano: 2, muslo: 12.09, pierna: 12.09, pie: 4.7, tobillo: 1.3, gBrazo: 1.15, gPierna: 1.35 },
  gilbert: { cabeza: 5.14, cuello: 3.27, tronco: 14.35, hombros: 4.6, cadera: 3.2, ancas: 2, fondo: 3.35, brazo: 8.5, antebrazo: 7.44, mano: 2.15, muslo: 13.05, pierna: 13.01, pie: 5.2, tobillo: 1.4, gBrazo: 1.25, gPierna: 1.75 },
  matthew: { cabeza: 5.00, cuello: 3.19, tronco: 19.29, hombros: 7.1, cadera: 4.9, ancas: 3.1, fondo: 5.3, brazo: 10.28, antebrazo: 9.02, mano: 2.65, muslo: 13.96, pierna: 13.88, pie: 6.4, tobillo: 1.65, gBrazo: 1.9, gPierna: 2.85 },
  marilla: { busto: 0.7, cola: 0.9, cabeza: 4.97, cuello: 3.46, tronco: 16.77, hombros: 5.4, cadera: 3.9, ancas: 2.1, fondo: 3.6, brazo: 9.61, antebrazo: 8.43, mano: 2.15, muslo: 13.94, pierna: 13.86, pie: 5.1, tobillo: 1.3, gBrazo: 1.45, gPierna: 1.9 },
  lynde: { busto: 1.1, cola: 1, cabeza: 5.28, cuello: 3.4, tronco: 15.46, hombros: 6.2, cadera: 4.6, ancas: 2.2, fondo: 4.5, brazo: 8.33, antebrazo: 7.29, mano: 2.05, muslo: 12.68, pierna: 12.65, pie: 5, tobillo: 1.35, gBrazo: 2, gPierna: 2.1 },
  // (a la manera del anime, su volumen está en modelo.js: unas seis cabezas y media, piernas largas, manos y pies más chicos; adultos)
  anime_m:  { contorno: 1, busto: .4, cabeza: 4.3, cuello: 2.5, tronco: 16.4, hombros: 4.7, cadera: 2.5, fondo: 2.8, brazo: 10.4, antebrazo: 9.7, mano: 1.9, muslo: 15.6, pierna: 16,   pie: 7.4, tobillo: 2.1, gBrazo: 1.1, gPierna: 1.5 },
  anime_h:  { contorno: 1,            cabeza: 4.3, cuello: 2.9, tronco: 18.4, hombros: 6.5, cadera: 2.7, fondo: 3.2, brazo: 11.8, antebrazo: 10.8, mano: 2.1, muslo: 16.6, pierna: 17,   pie: 8.6, tobillo: 2.3, gBrazo: 1.4, gPierna: 1.8 },
};
TIPOS.ventolina = { ...TIPOS.anime_m, contorno: 0, ancas: 1.9, pie: 5.8, tobillo: 1.6 };   // (Ventolina, la hechicera viajera, adulta: el cuerpo del maniquí anime, con su ropa encima)
// las medidas que se pueden cambiar a mano (avatar.medidas = { cadera: 4.6, … }), con su nombre
const MEDIDAS = { escala: null, cabeza: 'cabeza (radio)', cuello: 'cuello', tronco: 'tronco (alto)', hombros: 'hombros (ancho)', busto: 'busto', cintura: 'cintura',
  cadera: 'caderas', cola: 'cola (glúteos)', fondo: 'fondo del cuerpo', brazo: 'brazo', antebrazo: 'antebrazo', mano: 'mano', muslo: 'muslo', pierna: 'pierna', pie: 'pie', gBrazo: 'grosor de brazos', gPierna: 'grosor de piernas' };
function medidas(av){
  const T = TIPOS[av.cuerpo] || TIPOS[av.tipo] || TIPOS.nina, k = av.escala || 1, m = {};
  for (const [c, v] of Object.entries(T)) m[c] = v * k;
  m.cabeza = T.cabeza * Math.sqrt(k) * (av.cabezaGrande || 1);   // (la cabeza crece menos que el cuerpo)
  const g = av.gordura || 0;   // (0 delgado … 1 gordito: más ancho y más hondo el tronco, más gruesos brazos y piernas)
  m.gordura = g; m.cadera *= 1 + .3 * g; m.fondo *= 1 + .45 * g; m.hombros *= 1 + .12 * g; m.gBrazo *= 1 + .35 * g; m.gPierna *= 1 + .3 * g;
  m.cintura = m.cadera * (.92 + .55 * g); m.busto = (T.busto || 0) * k + .8 * g; m.cola = (T.cola || 0) * k + .9 * g;
  for (const [c, v] of Object.entries(av.medidas || {})) if (c in m && typeof v === 'number') m[c] = v;   // (medidas puestas a mano: valen sobre todo lo demás)
  m.ancas = T.ancas ? T.ancas * k : m.cadera;   // (de dónde nacen las piernas: más adentro que el ancho de la cadera, los pies quedan juntos)
  m.L = m.muslo + m.pierna;
  return m;
}

// ---- las posturas básicas
const POSTURAS = {
  de_pie:        { inclinar: 0,   cabeza: [0, 0],   brazos: [[2, 8, 10], [2, 8, 10]],     piernas: [[0, 3, 0, null], [0, 3, 0, null]] },
  sentada:       { inclinar: 4,   cabeza: [0, 2],   brazos: [[22, 12, 62], [22, 12, 62]], piernas: [[90, 6, 90, null], [90, 6, 90, null]], asiento: 'silla' },
  sentada_suelo: { inclinar: 2,   cabeza: [0, 6],   brazos: [[34, 14, 40], [34, 14, 40]], piernas: [[86, 8, 6, 0], [86, 8, 6, 0]] },
  agachada:      { inclinar: 38,  cabeza: [0, -28], brazos: [[48, 12, 34], [48, 12, 34]], piernas: [[112, 16, 140, null], [112, 16, 140, null]] },
  acostada:      { inclinar: -82, cabeza: [0, -4],  brazos: [[0, 12, 8], [0, 12, 8]],     piernas: [[90, 4, 4, 0], [90, 4, 4, 0]], ancla: 'cadera' },
  boca_abajo:    { inclinar: 66,  cabeza: [0, -34], brazos: [[82, 16, 74], [82, 16, 74]], piernas: [[-84, 5, 4, 34], [-84, 5, 4, 34]], ancla: 'cadera' },   // (de guata, sobre los codos)
  apoyada:       { inclinar: -15, cabeza: [0, 12],  brazos: [[26, 12, 44], [26, 12, 44]], piernas: [[122, 7, 104, null], [90, 9, 10, 0]] },   // (en el suelo, la espalda contra un tronco: una rodilla arriba)
  sosteniendo:   { inclinar: 0,   cabeza: [0, 8],   brazos: [[2, 8, 10], [16, 6, 78]],    piernas: [[0, 3, 0, null], [0, 3, 0, null]], mano: [null, 'cesta'] },
};
// los rangos de cada articulación (los revisa revisar.js)
const RANGOS = { inclinar: [-95, 70], girar: [-40, 40], cabezaGirar: [-80, 80], cabezaBajar: [-40, 50],
  brazoAdelante: [-60, 170], brazoAfuera: [-15, 120], codo: [0, 150], piernaAdelante: [-45, 130], piernaAfuera: [-15, 50], rodilla: [0, 150], tobillo: [-45, 45] };

const copiar = p => JSON.parse(JSON.stringify(p));
// mezclar dos poses (ángulos y alto); lo demás (asiento, mano…) lo pone la más cercana
// (un clip —{ fps, cuadros }— en el tiempo t, entre dos cuadros: los clips vienen a 15 por segundo y se dibujan a 30 o
// 60; tomar el cuadro entero anterior los hace ir a saltitos —el verificador de bruscos lo nota: el salto, las acciones—)
function cuadroEn(C, t, repite = C.repite){
  const n = C.cuadros.length, x = Math.max(0, t * C.fps), i = Math.floor(x), u = x - i;
  const ia = repite ? i % n : Math.min(n - 1, i), ib = repite ? (i + 1) % n : Math.min(n - 1, i + 1), a = C.cuadros[ia], b = C.cuadros[ib];
  if (ia === ib || u < 1e-3) return a;
  const m = mezclar(a, b, u); if (a.subirL || b.subirL) m.subirL = mezcla(a.subirL || 0, b.subirL || 0, u); return m;
}
// (dónde queda la boca de lo que se vierte, desde la mano que lo tiene, en el marco del cuerpo: la botella o la tetera,
// inclinada pose.botella grados hacia pose.vuelca —0: adelante; 90: hacia su izquierda, para el vaso que está al lado—)
const volcada = (g, hacia = 0) => { const t = g * RAD, h = hacia * RAD; return [-Math.sin(h) * Math.sin(t), Math.cos(h) * Math.sin(t), Math.cos(t)]; };
function bocaDe(cosa, pose){ const g = pose.botella || 0, h = (pose.vuelca || 0) * RAD;
  if (cosa === 'tetera') { const i = g / 112 * .6, a = 3.4 + 5.2 * Math.cos(i) + 2.3 * Math.sin(i); return [-Math.sin(h) * a, Math.cos(h) * a, -1 + 2.3 * Math.cos(i) - 5.2 * Math.sin(i)]; }
  return volcada(g, pose.vuelca).map(x => x * 8.2); }
function mezclar(a, b, t){
  const n = x => x ?? 0, r = copiar(t < .5 ? a : b);
  r.inclinar = mezcla(n(a.inclinar), n(b.inclinar), t); r.girar = mezcla(n(a.girar), n(b.girar), t);
  r.cabeza = [0, 1].map(i => mezcla(n(a.cabeza?.[i]), n(b.cabeza?.[i]), t)); if (a.cabeza?.[2] || b.cabeza?.[2]) r.cabeza[2] = mezcla(n(a.cabeza?.[2]), n(b.cabeza?.[2]), t);
  if (a.vuelta || b.vuelta) r.vuelta = n(a.vuelta) + (((n(b.vuelta) - n(a.vuelta) + 540) % 360 + 360) % 360 - 180) * t; else delete r.vuelta;   // (por el lado más corto)
  if (a.corrido || b.corrido) r.corrido = [0, 1].map(i => mezcla(n(a.corrido?.[i]), n(b.corrido?.[i]), t));
  if (a.arquear || b.arquear) r.arquear = mezcla(n(a.arquear), n(b.arquear), t); else delete r.arquear;
  if (a.ladear || b.ladear) r.ladear = mezcla(n(a.ladear), n(b.ladear), t); else delete r.ladear;
  r.brazos = [0, 1].map(l => (a.brazos[l][3] || b.brazos[l][3] ? [0, 1, 2, 3] : [0, 1, 2]).map(i => mezcla(a.brazos[l][i] || 0, b.brazos[l][i] || 0, t)));
  r.piernas = [0, 1].map(l => [0, 1, 2, 3].map(i => i === 3 && (a.piernas[l][3] == null || b.piernas[l][3] == null)
    ? (a.piernas[l][3] == null && b.piernas[l][3] == null ? null : mezcla(a.piernas[l][3] ?? (a.piernas[l][2] - a.piernas[l][0]), b.piernas[l][3] ?? (b.piernas[l][2] - b.piernas[l][0]), t))
    : mezcla(a.piernas[l][i], b.piernas[l][i], t)));
  if (a.alto != null && b.alto != null) r.alto = mezcla(a.alto, b.alto, t); else if (b.salta) r.alto = b.alto; else delete r.alto;   // (salta: en el aire)
 
  if (a.asiento && b.asiento) r.asiento = a.asiento; else if (a.asiento || b.asiento) r.asiento = (a.asiento ? t < .85 : t > .15) ? (a.asiento || b.asiento) : undefined;
  // (lo que se vierte: la inclinación pasa de una a otra; hacia dónde, el chorro y lo lleno del vaso, los de la pose a la que va)
  if (a.botella || b.botella) r.botella = mezcla(n(a.botella), n(b.botella), t); else delete r.botella;
  if (a.bebe || b.bebe) r.bebe = mezcla(n(a.bebe), n(b.bebe), t); else delete r.bebe;
  for (const k of ['vuelca', 'vierte', 'vaso']) { const v = b[k] ?? (k === 'vuelca' ? a[k] : undefined); if (v != null) r[k] = v; else delete r[k]; }
  r.almohada = (a.almohada && b.almohada) || (a.almohada ? t < .5 : b.almohada ? t > .5 : false);
  return r;
}

// ---- cinemática: de los ángulos a los puntos del cuerpo (en el mundo)
// dir: 0..7 (o un ángulo en grados con {rumbo}); x, y: dónde está la persona (su ancla)
function armar(av, pose, { dir = 4, rumbo, x = 0, y = 0 } = {}){
  const m = medidas(av), g = (rumbo ?? dir * 45) + (pose.vuelta || 0);   // (vuelta: girada entera, en grados —bailando—)
  const R0 = Rz(-g);   // (el cuerpo mira al rumbo: 0 norte, 90 este)
  // (ladear: el tronco hacia un lado —+ a su derecha—, como quien se tambalea; la cabeza, con su tercer número, igual)
  const Rs = mul(mul(mul(R0, Ry(pose.ladear || 0)), Rx(-(pose.inclinar || 0))), Rz(-(pose.girar || 0)));
  const Rh = mul(mul(mul(Rs, Rz(-(pose.cabeza?.[0] || 0))), Rx(-(pose.cabeza?.[1] || 0))), Ry(pose.cabeza?.[2] || 0));
  const O = [0, 0, 0];
  // (arquear: la cintura se dobla. La parte de abajo del tronco va tantos grados más inclinada que la de arriba —tendida de guata, la guata
  // en el suelo y el pecho arriba—. giroT(z): hacia dónde está puesto el tronco a esa altura; enT(x, y, z): un punto suyo, desde la cadera)
  const arq = pose.arquear || 0, T_ = m.tronco, BISAGRA = [.12, .5], CORTES = 6, giroT = z => { if (!arq) return Rs; const k = 1 - Math.max(0, Math.min(1, (z / T_ - BISAGRA[0]) / (BISAGRA[1] - BISAGRA[0]))); return k ? mul(mul(mul(R0, Ry(pose.ladear || 0)), Rx(-(pose.inclinar || 0) - arq * k)), Rz(-(pose.girar || 0))) : Rs; };
  const ejeT = z => { if (!arq) return ap(Rs, [0, 0, z]); let p = [0, 0, 0], a = 0; for (let i = 0; i <= CORTES + 1; i++) { const b = i > CORTES ? z : Math.min(z, T_ * (BISAGRA[0] + (BISAGRA[1] - BISAGRA[0]) * i / CORTES)); if (b > a || z < 0) { p = sum(p, ap(giroT((a + b) / 2), [0, 0, b - a])); a = b; } if (z <= b) break; } return p; };
  const enT = (x, y, z) => arq ? sum(ejeT(z), ap(giroT(z), [x, y, 0])) : ap(Rs, [x, y, z]);
  const pecho = enT(0, 0, m.tronco), cuello = sum(pecho, ap(Rs, [0, 0, m.cuello]));
  const cabeza = sum(cuello, ap(Rh, [0, 0, m.cabeza * .82]));
  const B = { hombro: [], codo: [], muneca: [], mano: [], cad: [], rodilla: [], tobillo: [], talon: [], punta: [], Rb: [], Ra: [], Rp: [], Rpie: [], Rt: [] };
  for (const l of [0, 1]) {
    const s = l ? 1 : -1, [ad, af, co, gi] = pose.brazos[l];   // (gi: el brazo girado sobre sí mismo, + el antebrazo hacia adentro; casi ninguna pose lo usa)
    const H = sum(pecho, ap(Rs, [s * m.hombros, 0, -1]));
    const Ra = mul(mul(Rs, Rx(ad)), Ry(-s * af)), C = sum(H, ap(Ra, [0, 0, -m.brazo]));
    const Rb = mul(gi ? mul(Ra, Rz(s * gi)) : Ra, Rx(co)), W = sum(C, ap(Rb, [0, 0, -m.antebrazo]));
    B.hombro.push(H); B.codo.push(C); B.muneca.push(W); B.mano.push(sum(W, ap(Rb, [0, 0, -m.mano * .7]))); B.Ra.push(Ra); B.Rb.push(Rb);
    const [pa, pf, ro, to] = pose.piernas[l];
    const P = ap(R0, [s * m.ancas, 0, 0]);
    const Rt = mul(mul(R0, Rx(pa)), Ry(-s * pf)), K = sum(P, ap(Rt, [0, 0, -m.muslo]));
    const Rk = mul(Rt, Rx(-ro)), A = sum(K, ap(Rk, [0, 0, -m.pierna]));
    const Rf = mul(Rk, Rx(to ?? (ro - pa)));
    B.Rt.push(Rt); B.cad.push(P); B.rodilla.push(K); B.tobillo.push(A); B.Rp.push(Rk); B.Rpie.push(Rf);
    B.talon.push(sum(A, ap(Rf, [0, -m.pie * .22, -m.tobillo]))); B.punta.push(sum(A, ap(Rf, [0, m.pie * .78, -m.tobillo])));
  }
  // lo que toca el suelo: las suelas, y esferas (rodillas, trasero, espalda, cabeza, manos)
  const esferas = [[O, m.fondo * .95, 'trasero'], [enT(0, 0, m.tronco * .6), m.fondo, 'espalda'], ...B.rodilla.map(p => [p, m.gPierna, 'rodilla']), ...B.mano.map(p => [p, m.mano, 'mano']), ...B.codo.map(p => [p, m.gBrazo, 'codo'])];
  if (!pose.almohada) esferas.push([cabeza, m.cabeza, 'cabeza']);
  const bajos = [...B.talon.map(p => [p[2], 'pie']), ...B.punta.map(p => [p[2], 'pie']), ...esferas.map(([c, r, q]) => [c[2] - r, q])];
  const piso = Math.min(...bajos.map(b => b[0]));
  const dz = (pose.alto != null ? pose.alto : -piso) + (pose.subir || 0) + (pose.subirL || 0) * m.L;   // (subir: en el aire, al saltar)
  const anc = (pose.ancla || 'pies') === 'pies' ? por(sum(sum(B.talon[0], B.punta[0]), sum(B.talon[1], B.punta[1])), .25) : O;
  const co = pose.corrido ? ap(Rz((pose.vuelta || 0) - g), [...pose.corrido, 0]) : O;   // (corrido: a un lado y adelante de donde empezó el gesto —unos pasos, subirse a algo—, sin contar la vuelta)
  const d = [x - anc[0] + co[0], y - anc[1] + co[1], dz];
  const mover = p => sum(p, d);
  const r = { av, pose, m, rumbo: g, R0, Rs, Rh, giroT, enT: (x, y, z) => mover(enT(x, y, z)), cadera: mover(O), pecho: mover(pecho), cuello: mover(cuello), cabeza: mover(cabeza), esferas: esferas.map(([c, rr, q]) => [mover(c), rr, q]),
    apoyos: bajos.filter(b => b[0] - piso < .4).map(b => b[1]) };
  for (const k of ['hombro', 'codo', 'muneca', 'mano', 'cad', 'rodilla', 'tobillo', 'talon', 'punta']) r[k] = B[k].map(mover);
  r.Ra = B.Ra; r.Rb = B.Rb; r.Rp = B.Rp; r.Rpie = B.Rpie; r.Rt = B.Rt;
  return r;
}

// ---- andar: los pies se apoyan quietos en el suelo y el que va en el aire hace un arco; las piernas salen de ahí
// (cinemática inversa de dos huesos). Así los pies no patinan, sea cual sea el avatar.
const MARCHA = {
  caminar: { T: .95, apoyo: .6,  zancada: .58, alto: .955, alzar: .09, salto: 0,   brazo: 18, codo: 14, inclinar: 3 },
  correr:  { T: .62, apoyo: .36, zancada: .72, alto: .9,   alzar: .3,  salto: .05, brazo: 38, codo: 86, inclinar: 13 },
};
// ---- las maneras de andar: cada una cambia los números de la marcha y unos detalles de la pose —
//   abre: los brazos separados del cuerpo · aleteo: cuánto se abren y cierran al balancearse (sueltos, como alas) ·
//   patada: el talón que sube atrás, hacia el trasero, al despegar · rodilla: la rodilla que sube adelante ·
//   piernaAbre: la pierna que va en el aire se abre hacia afuera (los pies que se tiran a los lados) ·
//   gira: cuánto se tuerce el tronco con cada paso · mira: la cabeza más gacha (+) o más alta (−) ·
//   rebote: cuánto sube y baja la cabeza (saltitos) · brazoAtras: los brazos más atrás (−) o más adelante (+)
// Cada persona tiene la suya (MANERA); MANERA_FIJA, si la hay, manda sobre todas (para probarlas)
/* LAS MANERAS DE ANDAR DE QUIEN JUEGA SOLA (docs/lenguaje/vidas/diversiones.ts): a los números de arriba se agregan —
     pie(q, S, L, l): por dónde va cada pie, si no es el paso de siempre · alza(fase): cuánto sube el cuerpo, en largos de pierna ·
     entre: a cuánto va un pie del otro (.5, parejo; el galope, menos) · reves: hacia atrás · punta: el talón arriba, en grados ·
     desfase: el braceo, adelantado · cuerpo(p, fase): los últimos retoques a la pose */
const sen = (f, n = 1) => Math.sin(TAU * f * n), arco = (u, a, b) => u > a && u < b ? Math.sin(Math.PI * (u - a) / (b - a)) : 0, blando = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
function JUGANDO(){ return {
  // (a saltitos, como Dorothy por el camino amarillo: paso y saltito con un pie, paso y saltito con el otro; la rodilla bien arriba)
  a_saltitos: { T: 1, apoyo: .5, zancada: .74, alto: .97, brazo: 56, codo: 24, inclinar: 3, abre: 12, gira: 9, mira: 5, desfase: .22, rebote: 2, nombre: 'a saltitos (como en El mago de Oz)',
    pie(q, S, L){ const D = S / .5; if (q < .2) return { y: D * (.17 - q), z: 0, apoyo: true };
      if (q < .34) { const u = (q - .2) / .14; return { y: D * (-.03 + .12 * blando(u)), z: .13 * L * Math.sin(Math.PI * u), apoyo: false, u: 0 }; }
      if (q < .5) return { y: D * (.09 - (q - .34)), z: 0, apoyo: true };
      const u = (q - .5) / .5; return { y: D * (-.07 + .24 * blando(u)), z: .6 * L * Math.pow(Math.sin(Math.PI * u), 1.3), apoyo: false, u }; },
    alza: f => .19 * arco(f % .5, .16, .38), cuerpo(p, f){ p.cara = 'feliz'; p.cabeza[2] = 5 * sen(f + .2); p.ladear = -4 * sen(f + .2); } },
  de_puntillas: { T: 1.15, apoyo: .62, zancada: .42, alto: .985, alzar: .12, brazo: 5, codo: 62, inclinar: 6, abre: 16, gira: 2, mira: -2, punta: 34, nombre: 'de puntillas (para no espantar a nadie)',
    cuerpo(p, f){ for (const l of [0, 1]) p.brazos[l] = [30 + 5 * sen(f + l * .5), 26, 74]; } },
  de_dama: { T: 1.3, apoyo: .62, zancada: .52, alto: .985, alzar: .05, brazo: 4, codo: 14, inclinar: -4, abre: 8, gira: 2, mira: 6, nombre: 'como una dama (Lady Cordelia)',
    cuerpo(p, f){ p.ladear = 2.5 * sen(f); p.brazos[0] = [14 + 3 * sen(f), 30, 26]; p.brazos[1] = [44, 34, 96]; p.cabeza[2] = 3; } },
  marchando: { T: .86, apoyo: .5, zancada: .58, alzar: .1, rodilla: .55, brazo: 52, codo: 6, inclinar: -4, abre: 4, gira: 5, mira: 2, nombre: 'marchando (un, dos)' },
  volando: { T: .8, apoyo: .46, zancada: .8, alzar: .16, salto: .03, inclinar: 13, gira: 0, mira: -3, nombre: 'volando (como una gaviota)',
    cuerpo(p, f){ const w = sen(f); p.ladear = 11 * w; p.cabeza[2] = -6 * w; for (const l of [0, 1]) p.brazos[l] = [4, 84 + 13 * sen(f, 1) * (l ? -1 : 1) + 5 * sen(f, 2), 8]; } },
  en_equilibrio: { T: 1.5, apoyo: .66, zancada: .42, alto: .98, alzar: .1, inclinar: 0, gira: 0, mira: -20, piernaAbre: 5, nombre: 'en equilibrio (por una viga que no está)',
    cuerpo(p, f){ const w = sen(f) + .45 * sen(f, 2); p.ladear = 7 * w; p.cabeza[2] = -6 * w; for (const l of [0, 1]) { p.brazos[l] = [6, 78 + 17 * w * (l ? -1 : 1), 10]; p.piernas[l][1] -= 3.5; } } },
  dando_vueltas: { T: 1.7, apoyo: .56, zancada: .3, alzar: .12, salto: .02, inclinar: 0, gira: 0, mira: 9, nombre: 'dando vueltas',
    cuerpo(p, f){ p.vuelta = 360 * f; p.ladear = 4; for (const l of [0, 1]) p.brazos[l] = [12, 74 + 6 * sen(f, 2), 14]; } },
  a_pasos_de_gigante: { T: 1.45, apoyo: .5, zancada: 1.02, alto: .93, alzar: .24, rodilla: .3, brazo: 58, codo: 18, inclinar: 2, abre: 16, gira: 14, mira: 3, nombre: 'a pasos de gigante' },
  a_la_pata_coja: { T: .56, apoyo: .5, zancada: .3, alto: .95, inclinar: 6, gira: 0, nombre: 'a la pata coja',
    pie(q, S, L, l, f){ const D = S / .5; if (!l) return { y: -.3 * L, z: .62 * L, apoyo: false, u: .5 }; if (f < .5) return { y: D * (.25 - f), z: 0, apoyo: true }; const u = (f - .5) * 2; return { y: D * (-.25 + .5 * blando(u)), z: .16 * L * Math.sin(Math.PI * u), apoyo: false, u: 0 }; },
    alza: f => .17 * arco(f, .44, 1), cuerpo(p, f){ const a = arco(f, .3, 1); p.ladear = 5; for (const l of [0, 1]) p.brazos[l] = [20 + 18 * a, 40 + 24 * a, 34]; } },
  tragica: { T: 1.6, apoyo: .64, zancada: .5, alto: .975, alzar: .04, inclinar: -5, gira: 3, nombre: 'trágica (una heroína desdichada)',
    cuerpo(p, f){ const w = sen(f); p.ladear = 4 * w; p.cabeza = [-10 + 4 * w, -13, -9]; p.brazos[1] = [122, 12, 118]; p.brazos[0] = [-14 + 6 * w, 26, 12]; p.cara = 'triste'; } },
  de_vals: { T: 1.5, apoyo: .56, zancada: .46, alto: .98, alzar: .08, inclinar: -2, gira: 0, mira: 3, punta: 14, nombre: 'bailando un vals con nadie',
    cuerpo(p, f){ const w = sen(f); p.vuelta = 38 * w; p.ladear = 7 * sen(f + .1); p.cabeza[2] = -6 * w; p.brazos[0] = [66, 52, 34]; p.brazos[1] = [58, 34, 82]; } },
  en_las_nubes: { T: 1.35, apoyo: .6, zancada: .5, alto: .98, alzar: .07, inclinar: -3, gira: 4, mira: 14, nombre: 'en las nubes (sin mirar por dónde va)',
    cuerpo(p, f){ p.ladear = 4 * sen(f); p.cabeza = [9 * sen(f), -16, 9]; p.cara = 'feliz'; for (const l of [0, 1]) p.brazos[l] = [52, -9, 112]; } },
  al_galope: { T: .52, apoyo: .3, entre: .3, zancada: .62, alto: .93, alzar: .24, inclinar: 9, gira: 0, mira: -3, nombre: 'al galope',
    alza: f => .1 * arco(f, .5, 1), cuerpo(p, f){ const b = 9 * sen(f); for (const l of [0, 1]) p.brazos[l] = [44 + b, 10, 62 - b]; p.cabeza[1] -= b * .4; } },
  de_espaldas: { T: 1.05, apoyo: .58, zancada: .46, alzar: .1, brazo: 14, codo: 22, inclinar: -3, abre: 14, gira: 4, reves: true, nombre: 'de espaldas',
    cuerpo(p, f){ p.vuelta = 180; p.cabeza[0] += 34 * sen(f / 1) ; } },
  en_puntas_de_espia: { T: 1.4, apoyo: .6, zancada: .62, alto: .74, alzar: .2, inclinar: 27, gira: 5, mira: 4, punta: 20, nombre: 'agazapada (nadie la ve)',
    cuerpo(p, f){ p.cabeza[0] = 24 * sen(f); for (const l of [0, 1]) p.brazos[l] = [50 + 12 * sen(f + l * .5), 10, 92]; } },
  de_hada: { T: .7, apoyo: .5, zancada: .46, alto: .985, alzar: .16, salto: .02, inclinar: 4, gira: 3, mira: 4, punta: 26, nombre: 'como un hada (o una mariposa)',
    cuerpo(p, f){ for (const l of [0, 1]) p.brazos[l] = [18, 62 + 32 * sen(f, 1), 24 - 14 * sen(f, 1)]; p.cabeza[2] = 4 * sen(f, .5 * 2); } },
}; }
const ESTILOS = {
  caminar: {
    normal: { nombre: 'normal' },
    // (de adultos: la pasarela, un pie delante del otro; un paseo sin apuro; y el paso de quien sabe a dónde va)
    pasarela: { T: 1.12, apoyo: .6, zancada: .62, alto: .972, alzar: .08, brazo: 17, codo: 10, inclinar: -3, abre: 7, gira: 9, mira: 2, nombre: 'de pasarela', cuerpo(p, f){ p.ladear = 3 * sen(f + .05); for (const l of [0, 1]) p.piernas[l][1] = -3.5; } },
    de_paseo: { T: 1.35, apoyo: .63, zancada: .48, alto: .97, alzar: .06, brazo: 10, codo: 16, inclinar: 1, abre: 5, gira: 3, mira: -3, nombre: 'de paseo, sin apuro', cuerpo(p, f){ p.cabeza[0] = 9 * sen(f * .5 % 1); } },
    decidida: { T: .84, apoyo: .58, zancada: .7, alto: .945, alzar: .1, brazo: 30, codo: 26, inclinar: 6, gira: 6, mira: 1, nombre: 'decidida, a paso largo' },
    saltarina: { T: .78, apoyo: .55, alzar: .14, salto: .03, brazo: 24, codo: 22, inclinar: 2, rebote: 1, gira: 6, nombre: 'saltarina (a saltitos)' },
    erguida: { T: .9, zancada: .5, alzar: .06, brazo: 9, codo: 10, inclinar: -2, mira: -4, gira: 2, nombre: 'erguida (tiesa, pasos cortos)' },
    timida: { T: 1.05, zancada: .5, alzar: .07, brazo: 8, codo: 18, inclinar: 15, mira: 16, abre: 3, nombre: 'tímida (encorvada, mirando el suelo)' },
    pesada: { T: 1.08, zancada: .48, alzar: .06, brazo: 14, codo: 26, inclinar: -3, abre: 16, piernaAbre: 7, gira: 9, nombre: 'pesada (meneándose)' },
    cansada: { T: 1.2, zancada: .45, alzar: .04, brazo: 6, codo: 8, inclinar: 10, mira: 10, nombre: 'cansada (arrastrando los pies)' },
    apurada: { T: .72, zancada: .6, alzar: .1, brazo: 26, codo: 40, inclinar: 8, gira: 6, nombre: 'apurada' },
    // (mareada: pasos cortos y lentos, los pies abiertos, los brazos separados para no caerse, el tronco y la cabeza que se
    // van de un lado al otro —tambaleo, en grados—, un poco más a un lado que al otro)
    ...Object.fromEntries(Object.entries(JUGANDO()).map(([k, v]) => [k, { ...v, jugando: true }])),
    mareada: { T: 1.25, apoyo: .64, zancada: .5, alzar: .05, brazo: 8, codo: 30, inclinar: 7, mira: 4, abre: 20, piernaAbre: 7, gira: 7, tambaleo: 9, nombre: 'mareada (tambaleándose)' },
  },
  correr: {
    normal: { nombre: 'normal' },
    // (la carrera de una niña apurada, como la de Chihiro: echada adelante, pasos cortos y rápidos, los brazos sueltos
    // que se abren y aletean, los talones que patean atrás y los pies que se tiran hacia afuera)
    atolondrada: { T: .48, apoyo: .34, zancada: .56, alto: .88, alzar: .2, salto: .07, brazo: 58, codo: 55, inclinar: 26, abre: 26, aleteo: 30, patada: .48, piernaAbre: 16, gira: 12, mira: -10, brazoAtras: -10, nombre: 'atolondrada (como Chihiro)' },
    deportiva: { T: .6, apoyo: .32, zancada: .8, alzar: .34, salto: .06, brazo: 48, codo: 92, inclinar: 10, rodilla: .18, gira: 4, nombre: 'deportiva (rodillas altas)' },
    trotecito: { T: .58, apoyo: .42, zancada: .48, alto: .92, alzar: .12, salto: .03, brazo: 20, codo: 80, inclinar: 6, gira: 4, nombre: 'trotecito (de persona mayor)' },
    // (Matthew, apurado: corre, pero lento —pasos cortos y pesados, un pie siempre cerca del suelo, el cuerpo echado adelante y los brazos que apenas ayudan—)
    viejo: { T: .86, apoyo: .47, zancada: .48, alto: .91, alzar: .1, salto: .018, brazo: 17, codo: 72, inclinar: 13, gira: 6, mira: -6, abre: 10, nombre: 'trote lento (de señor mayor)' },
    saltando: { T: .56, apoyo: .3, zancada: .7, alzar: .3, salto: .09, brazo: 44, codo: 70, inclinar: 8, rebote: 1.5, abre: 12, nombre: 'a los saltos (contenta)' },
  },
};
// (las capturas de movimiento de Bandai Namco —estilos_bn.js, si está cargado—: un ciclo de verdad por estilo; se
// agregan como maneras «🎞 …»: caminar, correr y correr a toda velocidad)
let BN_ = undefined;
function bn(){ if (BN_ !== undefined) return BN_;
  BN_ = typeof EstilosBN !== 'undefined' ? EstilosBN : null;
  if (!BN_ && typeof require === 'function') try { BN_ = require('./estilos_bn.js'); } catch (e) { BN_ = null; }
  if (BN_) for (const [k, c] of Object.entries(BN_)) { const [modo, est] = k.split('|'), m = modo === 'dash' ? 'correr' : modo;
    ESTILOS[m]['bn_' + (modo === 'dash' ? 'dash_' : '') + est] = { bn: k, T: c.T, junta: JUNTA[modo], nombre: '🎞 ' + c.nombre + (modo === 'dash' ? ', a toda carrera' : '') }; }
  return BN_; }
// (de cada persona: lo de las capturas donde calza —si no están cargadas, la propia de respaldo—)
const MANERA = { Ana: { caminar: 'bn_normal', correr: 'atolondrada' }, Diana: { caminar: 'bn_happy', correr: 'bn_happy' }, Marilla: { caminar: 'bn_proud', correr: 'trotecito' },
  'la Sra. Lynde': { caminar: 'pesada', correr: 'trotecito' }, Matthew: { caminar: 'bn_not-confident', correr: 'viejo' }, Gilbert: { caminar: 'bn_active', correr: 'bn_active' } };
const JUNTA = { caminar: .4 };   // (de lo que una captura abre los brazos, cuánto queda)
const RESPALDO = { bn_childish: 'saltarina', bn_happy: 'normal', bn_proud: 'erguida', 'bn_not-confident': 'timida', bn_old: 'trotecito', bn_active: 'normal' };
const MANERA_FIJA = {};   // (p. ej. { correr: 'atolondrada' }: todas corren así)
function estiloDe(av, modo){ bn(); const e = MANERA_FIJA[modo] || av?.manera?.[modo] || MANERA[av?.nombre]?.[modo] || 'normal'; return ESTILOS[modo][e] ? e : RESPALDO[e] || 'normal'; }
function marcha(av, modo = 'caminar', estilo){ return { ...MARCHA[modo], ...(ESTILOS[modo][estilo || estiloDe(av, modo)] || {}) }; }
function velocidad(av, modo = 'caminar', estilo){ const P = marcha(av, modo, estilo), L = medidas(av).L; return P.bn ? bn()[P.bn].avanza * L / P.T : P.zancada * L / (P.apoyo * P.T); }
// (un cuadro de la captura, a la fase del ciclo —mezclando los dos de al lado—, con la cadera a su altura)
function andarBN(av, fase, P){
  const C = bn()[P.bn], n = C.cuadros.length, x = (((fase % 1) + 1) % 1) * n, i = Math.floor(x) % n, u = x - Math.floor(x), m = medidas(av);
  const a = C.cuadros[i], b = C.cuadros[(i + 1) % n], p = mezclar({ ...a, alto: a.alto * m.L + m.tobillo }, { ...b, alto: b.alto * m.L + m.tobillo }, u);
  if (P.junta) p.brazos = p.brazos.map(([a, ab, c]) => [a, ab > 8 ? 8 + (ab - 8) * P.junta : ab, c]);   // (los brazos de la captura, menos abiertos: de atrás hacían una V)
  // (la cadera, a la altura justa para que la suela más baja toque el suelo: al andar, siempre; al correr, en lo más bajo del ciclo —lo demás es vuelo—)
  const falta = q => Math.max(...q.piernas.map(([ad, af, ro, to]) => suelaBajo(m, ad, af, ro, to))) - q.alto;
  if (/^caminar/.test(P.bn)) p.alto += falta(p);
  else { const k = [P.bn, m.muslo, m.pierna, m.pie, m.tobillo].join(); if (!PISO_BN.has(k)) PISO_BN.set(k, Math.max(...C.cuadros.map(q => falta({ ...q, alto: q.alto * m.L + m.tobillo })))); p.alto += PISO_BN.get(k); }
  return { ...p, ancla: 'cadera' }; }   // (unidades por segundo)
// (cuánto queda la suela —el talón o la punta, lo más bajo— por debajo de la cadera, con esos ángulos de la pierna)
const PISO_BN = new Map();
function suelaBajo(m, ad, af, ro, to){ const g = (to ?? ro - ad) - (ro - ad), c = Math.cos(af * RAD), s = Math.sin(g * RAD); return c * (m.muslo * Math.cos(ad * RAD) + m.pierna * Math.cos((ad - ro) * RAD)) + m.tobillo * Math.cos(g * RAD) + Math.max(m.pie * .22 * s, -m.pie * .78 * s); }
// una pierna que llega con el tobillo a (y, z) desde la cadera, en el plano de adelante
function piernaHasta(m, y, z){
  const L1 = m.muslo, L2 = m.pierna, d0 = Math.hypot(y, z), d = Math.min(d0, L1 + L2 - 1e-3);
  const rod = 180 - Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2)))) / RAD;
  const ade = Math.atan2(y, -z) / RAD + Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)))) / RAD;
  return { ade, rod, corta: d0 > L1 + L2 - 1e-3 };
}
// ---- arrodillarse: una rodilla en el suelo y el otro pie adelante. No son ángulos fijos: salen de las medidas de cada
// cuerpo, para que la rodilla, la punta de atrás, la planta de adelante y la mano toquen el suelo sea cual sea el largo
// de las piernas o los brazos. u: de 0 (de pie) a 1 (abajo); opc.lado: la rodilla que baja (1, la derecha); opc.mano:
// 'suelo' (la de ese lado, abajo, como para tomar algo) o 'rodilla' (las dos sobre la rodilla de adelante)
function pata(m, s, [pa, pf, ro, to]){   // (una pierna sola, desde la cadera, mirando a y)
  const Rt = mul(Rx(pa), Ry(-s * pf)), K = ap(Rt, [0, 0, -m.muslo]), Rk = mul(Rt, Rx(-ro)), A = sum(K, ap(Rk, [0, 0, -m.pierna])), Rf = mul(Rk, Rx(to ?? ro - pa));
  return { K, A, punta: sum(A, ap(Rf, [0, m.pie * .78, -m.tobillo])), talon: sum(A, ap(Rf, [0, -m.pie * .22, -m.tobillo])) };
}
function piernaA(m, s, pf, y, z, paso){   // (el tobillo en y, z desde la cadera, con la pierna abierta pf; paso: la inclinación del pie, + la punta arriba)
  const k = piernaHasta(m, y, z); let a = k.ade, b = k.rod;
  for (let i = 0; i < 5; i++) { const f = (p, q) => { const A = pata(m, s, [p, pf, q, 0]).A; return [A[1] - y, A[2] - z]; }, e = f(a, b), ea = f(a + .1, b), eb = f(a, b + .1), j = [(ea[0] - e[0]) / .1, (eb[0] - e[0]) / .1, (ea[1] - e[1]) / .1, (eb[1] - e[1]) / .1], D = j[0] * j[3] - j[1] * j[2];
    if (Math.abs(D) < 1e-4) break; const t = v => Math.max(-8, Math.min(8, v)); a -= t((e[0] * j[3] - e[1] * j[1]) / D); b = Math.max(0, b - t((e[1] * j[0] - e[0] * j[2]) / D)); }
  return [a, pf, b, paso - a + b];
}
const biseca = (f, a, b) => { const sa = Math.sign(f(a)); for (let i = 0; i < 26; i++) { const c = (a + b) / 2; if (Math.sign(f(c)) === sa) a = c; else b = c; } return (a + b) / 2; };
const ABAJO = new Map();
const LIBRO = [2.1, 2.9, 1.1];   // (medio ancho, medio largo y alto del libro que se recoge: pose.libro = [x, y, alto] desde la cadera, el alto desde el suelo)
function deRodillas(av, k, mano, libro){
  const m = medidas(av), llave = k + mano + !!libro + Object.values(m).map(v => v.toFixed(2)).join(); if (ABAJO.has(llave)) return ABAJO.get(llave);
  const l = 1 - k, sk = k ? 1 : -1, doblada = 156; let TAL = -70; const atras = pa => [pa, 9, doblada, TAL - pa + doblada];
  // la de atrás: rodilla y punta en el suelo a la vez; de ahí sale la altura de la cadera
  const igual = a => { const q = pata(m, sk, atras(a)); return q.K[2] - m.gPierna - q.punta[2]; }; while (TAL < -20 && igual(15) * igual(88) > 0) TAL += 5;   // (un pie muy largo: más tendido)
  const pa = biseca(igual, 15, 88), Q = pata(m, sk, atras(pa)), h = -Math.min(Q.K[2] - m.gPierna, Q.punta[2]);
  // la de adelante: la planta entera, y la canilla casi a plomo
  const z = m.tobillo - h, mira = y => { const P = piernaA(m, -sk, 7, y, z, 0); return P[0] - P[2] + 5; }; let y1 = biseca(mira, m.L * .12, Math.sqrt(Math.max(1, (m.L * .97) ** 2 - z * z)));
  const P = piernaA(m, -sk, 7, y1, z, 0);
  const pose = { inclinar: 27, girar: 0, cabeza: [sk * 14, 2], brazos: [[30, 10, 30], [30, 10, 30]], piernas: [], alto: h, ancla: 'cadera' }; pose.piernas[k] = atras(pa); pose.piernas[l] = P;
  const brazo = (p, lado, donde) => alcanzar(av, p, lado, donde(armar(av, p, { rumbo: 0 })), { rumbo: 0 }).pose;
  const enRodilla = lado => r => sum(r.rodilla[l], [(lado === l ? 0 : -(l ? 1 : -1)) * m.mano * .8, m.gPierna * .1 - m.mano * .5, m.gPierna * .65 + m.mano * .2]), enSuelo = r => [Math.max(sk * r.rodilla[k][0] + m.gPierna + m.mano * .5, sk * r.hombro[k][0]) * sk, Math.max(r.hombro[k][1] + m.mano, r.rodilla[k][1] - m.gPierna), m.mano * 1.35 + (libro ? LIBRO[2] : 0)];
  let mejor = null;
  for (const inc of mano === 'suelo' ? [24, 30, 36, 42, 48, 54, 60, 66] : [12]) { let p = { ...copiar(pose), inclinar: inc, ...(mano === 'suelo' ? { ladear: sk * Math.min(18, 8 + (inc - 24) * .4), girar: sk * 6 } : {}) }; const ob = mano === 'suelo' ? enSuelo : enRodilla(k); p.brazos[k] = mano === 'suelo' ? [38, 4, 8] : [50, 0, 60];
    p = brazo(p, k, ob); const rr = armar(av, p, { rumbo: 0 }), e = largo(res(rr.mano[k], ob(rr))); if (!mejor || e < mejor.e - .15) mejor = { e, p }; if (e < .35) break; }
  // la otra mano, en la rodilla de adelante: de las maneras de llegar, la del codo caído, junto al cuerpo
  let p = copiar(mejor.p); { let nota = 1e9, b = null; const meta = enRodilla(l);
    const vale = q => { const rr = armar(av, q, { rumbo: 0 }), H = rr.hombro[l], C = rr.codo[l]; return largo(res(rr.mano[l], meta(rr))) * 2 + Math.max(0, C[2] - H[2] + m.brazo * .75) + Math.max(0, Math.abs(C[0] - H[0]) - m.brazo * .35); };
    for (let a = -60; a <= 90; a += 10) for (let f = -10; f <= 50; f += 12) for (let c = 50; c <= 150; c += 10) { p.brazos[l] = [a, f, c]; const v = vale(p); if (v < nota) { nota = v; b = [a, f, c]; } }
    p.brazos[l] = b; for (const d of [5, 2.5, 1, .5]) for (let v = 0; v < 6; v++) for (let i = 0; i < 3; i++) for (const g of [-d, d]) { const q = copiar(p); q.brazos[l][i] = Math.max([-60, -15, 0][i], Math.min([170, 120, 150][i], q.brazos[l][i] + g)); const w = vale(q); if (w < nota) { nota = w; p = q; } } }
  p.cabeza = [sk * 12, mano === 'suelo' ? 6 - (p.inclinar - 24) * .5 : 0];
  p.corrido = [0, -y1]; if (libro && mano === 'suelo') { const q = armar(av, { ...p, corrido: null }, { rumbo: 0 }).mano[k]; p.libro = [q[0], q[1] + LIBRO[1] * .55, 0]; }
  const f = { pose: p, h, y1, punta: Q.punta[1], TAL }; if (ABAJO.size > 60) ABAJO.clear(); ABAJO.set(llave, f); return f;
}
function arrodillarse(av, u = 1, { lado = 1, mano = 'suelo', libro = false } = {}){
  const F = deRodillas(av, lado, mano, libro); if (u >= 1) return copiar(F.pose);
  const m = medidas(av), e = (a, b) => { const v = Math.max(0, Math.min(1, (u - a) / (b - a))); return v * v * (3 - 2 * v); }, l = 1 - lado, sk = lado ? 1 : -1, mix = (a, b, v) => a + (b - a) * v;
  // (el pie de adelante no se mueve; el otro da un paso atrás y queda sobre la punta; el cuerpo baja entre los dos)
  const pas = e(0, .5), baj = e(.12, 1), h = mix(m.L * .992 + m.tobillo, F.h, baj), cy = mix(0, -F.y1, e(.05, .95)), inc = mix(0, F.TAL, e(.05, .8)), pf = [mix(3, 7, baj), mix(3, 9, baj)];
  const pu = mix(m.pie * .78, F.punta - F.y1, pas), a = inc * RAD, ty = pu - (Math.cos(a) * m.pie * .78 + Math.sin(a) * m.tobillo), tz = m.L * .07 * Math.sin(Math.PI * pas) - (Math.sin(a) * m.pie * .78 - Math.cos(a) * m.tobillo);
  const p = mezclar(POSTURAS.de_pie, F.pose, e(.1, 1)); for (const b of [0, 1]) p.brazos[b] = p.brazos[b].map((v, i) => mix(POSTURAS.de_pie.brazos[b][i], F.pose.brazos[b][i], e(b === lado ? .15 : .3, 1)));
  p.piernas = []; p.piernas[l] = piernaA(m, -sk, pf[0], -cy, m.tobillo - h, 0); p.piernas[lado] = piernaA(m, sk, pf[1], ty - cy, tz - h, inc); p.alto = h; p.ancla = 'cadera'; p.corrido = [0, cy]; if (F.pose.libro) p.libro = [F.pose.libro[0], F.pose.libro[1] - F.y1 - cy, 0]; return p;
}
// ---- recoger algo del suelo con las dos manos, los pies quietos y planos: 'cuclillas' (baja el cuerpo entero) o
// 'doblada' (las piernas casi rectas, el tronco cuelga de la cadera). También salen de las medidas; u: de 0 (de pie) a 1
function alRecoger(av, modo, libro){
  const m = medidas(av), llave = modo + !!libro + Object.values(m).map(v => v.toFixed(2)).join(); if (ABAJO.has(llave)) return ABAJO.get(llave);
  const cuc = modo === 'cuclillas', pf = cuc ? 15 : 3, pierna = ro => cuc ? [ro - 27, pf, ro, 27] : [ro * .5 + 5, pf, ro, ro * .5 - 5];
  const intento = (inc, ro) => { const A = pata(m, 1, pierna(ro)).A, h = m.tobillo - A[2], p = { inclinar: inc, girar: 0, cabeza: [0, cuc ? -inc * .30 : -54], brazos: [], piernas: [pierna(ro), pierna(ro)], alto: h, ancla: 'cadera' };
    const r0 = armar(av, { ...p, brazos: [[0, 0, 0], [0, 0, 0]] }, { rumbo: 0 }), yy = cuc ? Math.max(r0.punta[0][1] + LIBRO[1] * 1.15, r0.hombro[0][1] + (m.brazo + m.antebrazo) * .30) : Math.max(r0.punta[0][1] + LIBRO[1] * .88, r0.hombro[0][1] - m.mano), meta = [LIBRO[0] + m.mano * .18, yy, m.mano * 1.2 + (libro ? .5 : .15)];
    let b = [inc, 2, 10], nota = 1e9; const vale = q => { const q2 = armar(av, { ...p, brazos: [q, q] }, { rumbo: 0 }); return largo(res(q2.mano[1], meta)) + .01 * q[2]; };
    for (const a of [-40, -20, 0, 20]) for (const c of [8, 30, 60]) { const q = [inc + a, 0, c], v = vale(q); if (v < nota) { nota = v; b = q; } }
    for (const d of [8, 4, 2, 1, .5]) for (let v = 0; v < 8; v++) for (let i = 0; i < 3; i++) for (const g of [-d, d]) { const q = [...b]; q[i] = Math.max([-60, -15, 0][i], Math.min([170, 60, 150][i], q[i] + g)); const w = vale(q); if (w < nota) { nota = w; b = q; } }
    p.brazos = [b, [...b]]; return { p, h, y1: A[1], nota, yy }; };
  let mejor = null; const prueba = (i, k) => { const t = intento(i, k); if (!mejor || t.nota < mejor.nota - .2) mejor = t; return mejor.nota < .6; };
  if (cuc) [24, 30, 36, 42, 48, 54, 60, 68].some(i => prueba(i, 148)); else [[92, 6], [98, 8], [104, 12], [108, 16], [113, 18], [116, 18], [118, 18], [120, 26], [122, 36], [124, 48], [124, 62], [124, 78], [124, 95]].some(([i, k]) => prueba(i, k));
  const { p, h, y1, yy } = mejor; p.corrido = [0, -y1]; if (libro) p.libro = [0, yy + .7, 0];
  const f = { pose: p, h, y1, pf }; if (ABAJO.size > 60) ABAJO.clear(); ABAJO.set(llave, f); return f;
}
function recoger(av, u = 1, { modo = 'cuclillas', libro = false } = {}){
  const F = alRecoger(av, modo, libro); if (u >= 1) return copiar(F.pose);
  const m = medidas(av), e = (a, b) => { const v = Math.max(0, Math.min(1, (u - a) / (b - a))); return v * v * (3 - 2 * v); }, mix = (a, b, v) => a + (b - a) * v, w = e(0, 1), h = mix(m.L * .992 + m.tobillo, F.h, w), cy = mix(0, -F.y1, w), pf = mix(3, F.pf, w);
  const p = mezclar(POSTURAS.de_pie, F.pose, w); p.piernas = [-1, 1].map(s => piernaA(m, s, pf, -cy, m.tobillo - h, 0)); p.alto = h; p.ancla = 'cadera'; p.corrido = [0, cy];
  if (F.pose.libro) p.libro = [0, F.pose.libro[1] - F.y1 - cy, 0]; else delete p.libro; return p;
}
// (un gesto grabado en otro cuerpo, con una rodilla abajo: la misma pose, con los apoyos en el suelo de éste)
function asentar(av, pose){
  const m = medidas(av), r = armar(av, pose), p = copiar(pose), k = r.rodilla[1][2] < r.rodilla[0][2] ? 1 : 0, l = 1 - k, baja = r.rodilla[k][2] - m.gPierna, abajo = Math.max(0, Math.min(1, (m.L * .30 - baja) / (m.L * .14))), h = r.cadera[2] - baja * abajo;
  if (!abajo) return p;
  const mez = (a, b) => a + (b - a) * abajo, sg = q => q ? 1 : -1, A = pata(m, sg(k), pose.piernas[k]), B = pata(m, sg(l), pose.piernas[l]);
  const pf = pose.piernas[k][1], c = Math.max(-1, Math.min(1, (h - m.gPierna) / (m.muslo * Math.cos(pf * RAD)))), pa = Math.sign(pose.piernas[k][0] || 1) * Math.acos(c) / RAD, f = ro => { const q = pata(m, sg(k), [pa, pf, ro, -68 - pa + ro]); return q.punta[2] + h; }, ro = biseca(f, 20, Math.min(150, pa + 120));
  p.piernas[k] = [pa, pf, ro, -68 - pa + ro].map((v, i) => mez(pose.piernas[k][i] ?? pose.piernas[k][2] - pose.piernas[k][0], v));
  const z = mez(B.A[2], m.tobillo - h), P = piernaA(m, sg(l), pose.piernas[l][1], B.A[1], z, 0); p.piernas[l] = P;
  for (const q of ['subir', 'subirL']) if (p[q]) p[q] *= 1 - abajo; delete p.alto; return p;   // (sin alto: el cuerpo baja hasta apoyarse, y nunca se hunde)
}
function pieEnMarcha(P, S, L, q){
  q = ((q % 1) + 1) % 1;
  if (q < P.apoyo) return { y: S * (.5 - q / P.apoyo), z: 0, apoyo: true };
  const u = (q - P.apoyo) / (1 - P.apoyo), e = u * u * (3 - 2 * u);
  // (la patada: al despegar, el talón sube atrás —el pie se queda atrás y arriba— antes de venir adelante; la rodilla
  // alta: el pie sube más en la segunda mitad, cuando la pierna ya va adelante)
  const pat = (P.patada || 0) * L * Math.sin(Math.PI * Math.min(1, u * 1.6)) * (1 - u), rod = (P.rodilla || 0) * L * Math.sin(Math.PI * u) * u;
  return { y: S * (-.5 + e) - pat * .35, z: P.alzar * L * Math.sin(Math.PI * u) + pat + rod, apoyo: false, u };
}
function andar(av, fase, modo = 'caminar', estilo){
  bn(); const m = medidas(av), P = marcha(av, modo, estilo), L = m.L, S = P.zancada * L, ht = m.tobillo;
  if (P.bn && bn()?.[P.bn]) return andarBN(av, fase, P);
  if (P.reves) fase = 1 - fase;   // (hacia atrás: los mismos pasos, al revés)
  const uno = q => ((q % 1) + 1) % 1, pies = [0, 1].map(l => P.pie ? P.pie(uno(fase + l * .5), S, L, l, uno(fase)) : pieEnMarcha(P, S, L, fase + l * (P.entre || .5)));
  let alto = P.alto * L + ht;
  if (P.salto) alto -= P.salto * L * Math.cos(2 * TAU * (fase - P.apoyo / 2)); if (P.alza) alto += P.alza(uno(fase)) * L; if (P.punta) alto += Math.sin(P.punta * RAD) * (m.pie || 5) * .5;
  for (const f of pies) if (f.apoyo) alto = Math.min(alto, ht + Math.sqrt(Math.max(0, (.995 * L) ** 2 - f.y * f.y)));   // (bajando la cadera lo justo para que el pie llegue)
  const ab = P.piernaAbre || 0;
  const piernas = pies.map(f => { const k = piernaHasta(m, f.y, f.z + ht - alto); return [k.ade, 2 + (f.apoyo ? 0 : ab * Math.sin(Math.PI * f.u)), k.rod, f.apoyo ? (P.punta ? (k.rod - k.ade) + P.punta : null) : (P.punta || 0) * .6 + (k.rod - k.ade) + 8 * Math.sin(Math.PI * Math.min(1, Math.max(0, f.z / (P.alzar * L || 1))))]; });
  const ida = Math.cos(TAU * (fase + (P.desfase || 0)));   // (1: el pie izquierdo adelante)
  const brazo = s => { const a = P.brazo * s * ida + (P.brazoAtras || 0), va = s * ida;   // (va > 0: este brazo va adelante)
    return [a + (modo === 'correr' ? 8 : 0), (P.abre ?? 7) + (P.aleteo || 0) * (.5 + .5 * Math.sin(TAU * fase * 2 + s)) * (1 - .4 * va), P.codo + (modo === 'correr' ? 8 * va : Math.max(0, a) * .6)]; };
  const reb = (P.rebote || 0) * Math.abs(Math.sin(TAU * fase));
  const tb = P.tambaleo ? P.tambaleo * (Math.sin(TAU * fase) + .35 * Math.cos(2 * TAU * fase) + .25) : 0;   // (el tambaleo: un vaivén por cada dos pasos, desparejo)
  const pose = { inclinar: P.inclinar, girar: -(P.gira ?? 5) * ida, cabeza: [5 * ida, -P.inclinar * .7 - (P.mira || 0) + reb * 3, ...(tb ? [tb * .5] : [])], brazos: [brazo(-1), brazo(1)], piernas, alto, ancla: 'cadera',
    ...(tb ? { ladear: tb } : {}), _pies: pies };
  if (P.cuerpo) P.cuerpo(pose, uno(fase)); return pose;
}

// ---- transiciones: poses clave, y el ancla de cada tramo (lo que se queda quieto en el suelo mientras tanto)
/* (echarse de guata, sin que parezca una flexión: una rodilla al suelo, la otra, las manos adelante —de a una—, el pecho baja hasta los
   codos con la cadera todavía en alto, y al final la cadera se desliza hacia adelante. Las rodillas no se despegan del suelo.
   de_rodillas(a): el muslo a `a` grados, la canilla tendida atrás) */
const de_rodillas = a => [a, 7, Math.min(150, 88 + a), 38];
const DOS_RODILLAS = { inclinar: 22, cabeza: [0, -6], brazos: [[34, 8, 20], [34, 8, 20]], piernas: [de_rodillas(14), de_rodillas(14)] };
const A_GATAS = { inclinar: 74, cabeza: [0, -30], brazos: [[78, 6, 14], [78, 6, 14]], piernas: [de_rodillas(12), de_rodillas(12)] };
const PECHO_ABAJO = { inclinar: 100, girar: 5, cabeza: [-6, -46], brazos: [[118, 12, 50], [118, 12, 50]], piernas: [de_rodillas(-36), de_rodillas(-32)] };
const MEDIA = av => arrodillarse(av, 1, { mano: 'rodilla' });
const JUNTA_RODILLAS = (av, v) => { const A = MEDIA(av), P = mezclar(A, DOS_RODILLAS, v); delete P.corrido; delete P.alto; P.piernas[0][2] = Math.min(150, P.piernas[0][2] + 46 * Math.sin(Math.PI * v)); return P; };   // (el pie de adelante pasa atrás, recogido)
const A_LA_SILLA = { inclinar: 36, cabeza: [0, -16], brazos: [[-14, 14, 24], [-14, 14, 24]], piernas: [[62, 6, 78, null], [62, 6, 78, null]], asiento: 'silla' };   // (a medio camino: el tronco adelante, las manos atrás, hacia el asiento)
const SENTADA_ATRAS = { inclinar: -14, cabeza: [0, 4], brazos: [[-34, 16, 16], [-34, 16, 16]], piernas: [[130, 9, 94, null], [130, 9, 94, null]] };   // (ya con el trasero en el suelo, las rodillas arriba, las manos atrás)
/* DE GUATA, descansando: el cuerpo entero en el suelo —los empeines también— y el peso en los brazos. Se calcula para cada cuerpo:
   'menton': los antebrazos tendidos, las manos cruzadas al centro, una sobre otra, y el mentón encima; 'cara': sobre los codos, la cara
   entre las manos; 'libro': sobre los codos, los antebrazos adelante. posturaDe(av, nombre): la postura, a la medida de ese cuerpo */
const DE_GUATA = new Map();
function deGuata(av, modo = 'menton'){
  const m = medidas(av), llave = modo + Object.values(m).map(v => typeof v === 'number' ? v.toFixed(2) : v).join(); if (DE_GUATA.has(llave)) return copiar(DE_GUATA.get(llave));
  const h = m.fondo * .95, pa = -Math.acos(Math.max(-1, Math.min(1, (h - m.gPierna) / m.muslo))) / RAD, pierna = [pa, 5, Math.max(0, 90 + pa), -66], ar = p => armar(av, p, { rumbo: 0 });
  const hace = i => ({ inclinar: i, arquear: 91 - i, cabeza: [0, modo === 'menton' ? 12 - i : 30 - i], brazos: [[100, 30, 60], [100, 30, 60]], piernas: [[...pierna], [...pierna]], alto: h, ancla: 'cadera' });
  const menton = r => sum(r.cabeza, ap(r.Rh, [0, m.cabeza * .5, -m.cabeza * .8])), sobra = i => { const r = ar(hace(i)); return modo === 'menton' ? menton(r)[2] - m.mano * 3 : r.hombro[0][2] - m.gBrazo - m.brazo * (modo === 'cara' ? .97 : .88); };
  let a = 20, b = 91; for (let k = 0; k < 24; k++) { const c = (a + b) / 2; if (sobra(c) > 0) a = c; else b = c; }
  let p = hace((a + b) / 2); const r = ar(p), q = menton(r), codoZ = m.gBrazo * 1.05;
  for (const l of [0, 1]) { const s = l ? 1 : -1, H = r.hombro[l];
    const pt = modo === 'menton' ? [s * -.9 * m.mano, q[1] + m.mano * (l ? 0 : .5), m.mano * (l ? 2.1 : .9)] : modo === 'cara' ? sum(r.cabeza, ap(r.Rh, [s * m.cabeza * .68, m.cabeza * .62, -m.cabeza * .72])) : [s * m.hombros * .8, H[1] + m.antebrazo, m.mano];
    const cuesta = B => { const w = copiar(p); w.brazos[l] = B; const z = ar(w); return largo(res(z.mano[l], pt)) + 1.1 * Math.abs(z.codo[l][2] - codoZ) + (modo === 'menton' ? .6 * Math.hypot(z.codo[l][0] - pt[0] - s * m.antebrazo * .95, z.codo[l][1] - pt[1] + m.antebrazo * .3) : 0); };
    let mejor = null, nota = 1e9; for (const ini of modo === 'menton' ? [[100, 40, 90, 40], [120, 60, 100, 60], [90, 30, 110, 80], [70, 60, 90, 60]] : [[100, 30, 60], [120, 60, 100], [80, 10, 120], [140, 20, 40], [70, 50, 70]]) { let B = [...ini], n = cuesta(B);
      for (const d of [20, 10, 5, 2, 1, .4]) for (let v = 0, va = true; va && v < 30; v++) { va = false; for (let i = 0; i < B.length; i++) for (const g of [-d, d]) { const C = [...B]; C[i] = Math.max([-60, -50, 0, -30][i], Math.min([170, 120, 150, 100][i], C[i] + g)); const e = cuesta(C); if (e < n - 1e-4) { n = e; B = C; va = true; } } }
      if (n < nota) { nota = n; mejor = B; } }
    p.brazos[l] = mejor; }
  p.manos = modo === 'menton' ? ['palma', 'palma'] : modo === 'cara' ? ['puño', 'puño'] : undefined; if (!p.manos) delete p.manos;
  if (DE_GUATA.size > 60) DE_GUATA.clear(); DE_GUATA.set(llave, p); return copiar(p);
}
const posturaDe = (av, n) => n === 'boca_abajo' ? deGuata(av) : POSTURAS[n];
const EN_CUCLILLAS = { inclinar: 30, cabeza: [0, -18], brazos: [[30, 14, 40], [-6, 18, 14]], piernas: [[116, 14, 142, null], [116, 14, 142, null]] };   // (abajo: una mano en la rodilla, la otra busca el suelo)
/* (pararse del suelo: lo fácil es hacerse a un lado. Junta las piernas, se echa sobre la cadera derecha con la mano en el suelo, queda
   con una rodilla en tierra, y de ahí se para, empujando con la otra mano en la rodilla de adelante) */
const A_UN_LADO = { inclinar: 8, girar: 24, ladear: 15, cabeza: [8, 10], vuelta: 16, brazos: [[44, -4, 44], [-10, 24, 12]], piernas: [[132, 4, 102, null], [126, 12, 106, null]] };
const HINCADA = av => { const p = arrodillarse(av, 1); p.vuelta = 38; return p; }, DE_HINCADA = (av, v) => { const p = arrodillarse(av, 1 - v); p.vuelta = 38 * (1 - v); return p; };
const A_HINCADA = (av, v) => { const B = HINCADA(av), P = mezclar(A_UN_LADO, B, v), q = Math.min(1, v * 2.2), r = A_UN_LADO.piernas[1][2]; P.piernas[1][2] = r + (B.piernas[1][2] - r) * suave(q); return P; };   // (la rodilla se dobla antes de bajar: el pie pasa por debajo sin levantar la cadera)
const DE_COSTADO = { inclinar: -54, girar: 37, ladear: 10, cabeza: [24, 16], brazos: [[38, -10, 40], [-14, 40, 70]], piernas: [[112, 2, 62, null], [90, 6, 10, 0]] };   // (tendida, se da vuelta sobre el hombro derecho)
const MEDIO_SENTADA = { inclinar: -34, girar: 38, ladear: 28, cabeza: [12, 14], brazos: [[44, -12, 24], [-30, 30, 24]], piernas: [[108, 2, 50, null], [90, 8, 14, 0]] };
const TRANSICIONES = {
  sentarse:          { dur: 1.4, claves: [[0, 'de_pie'], [.52, A_LA_SILLA], [1, 'sentada']] },
  levantarse:        { dur: 1.3, claves: [[0, 'sentada'], [.42, { ...A_LA_SILLA, inclinar: 40, piernas: [[66, 6, 84, null], [66, 6, 84, null]] }], [1, 'de_pie']] },
  agacharse:         { dur: .8,  claves: [[0, 'de_pie'], [1, 'agachada']] },
  enderezarse:       { dur: .9,  claves: [[0, 'agachada'], [1, 'de_pie']] },
  sentarse_en_el_suelo: { dur: 2.2, claves: [[0, 'de_pie'], [.36, EN_CUCLILLAS], [.64, SENTADA_ATRAS], [1, 'sentada_suelo', 'cadera']] },
  acostarse:         { dur: 1.3, claves: [[0, 'sentada_suelo'], [.5, { inclinar: -45, cabeza: [0, 8], brazos: [[-20, 18, 20], [-20, 18, 20]], piernas: [[88, 6, 5, 0], [88, 6, 5, 0]] }, 'cadera'], [1, 'acostada', 'cadera']] },
  sentarse_apoyada:  { dur: 2.2, claves: [[0, 'de_pie'], [.36, EN_CUCLILLAS], [.66, SENTADA_ATRAS], [1, 'apoyada', 'cadera']] },
  pararse_apoyada:   { dur: 2.4, claves: [[0, 'apoyada'], [.26, A_UN_LADO, 'cadera'], [.54, HINCADA, 'pie0', A_HINCADA], [1, 'de_pie', 'pie0', DE_HINCADA]] },
  echarse_de_guata:  { dur: 3, claves: [[0, 'de_pie'], [.26, MEDIA, 'pie0', (av, v) => arrodillarse(av, v, { mano: 'rodilla' })], [.42, DOS_RODILLAS, 'rodilla1', JUNTA_RODILLAS], [.58, A_GATAS, 'rodilla1'], [.78, PECHO_ABAJO, 'rodilla1'], [1, 'boca_abajo', 'rodilla1']] },
  pararse_de_guata:  { dur: 2.8, claves: [[0, 'boca_abajo'], [.22, PECHO_ABAJO, 'rodilla1'], [.42, A_GATAS, 'rodilla1'], [.58, DOS_RODILLAS, 'rodilla1'], [.74, MEDIA, 'rodilla1', (av, v) => JUNTA_RODILLAS(av, 1 - v)], [1, 'de_pie', 'pie0', (av, v) => arrodillarse(av, 1 - v, { mano: 'rodilla' })]] },
  pararse_del_suelo: { dur: 2.4, claves: [[0, 'sentada_suelo'], [.26, A_UN_LADO, 'cadera'], [.54, HINCADA, 'pie0', A_HINCADA], [1, 'de_pie', 'pie0', DE_HINCADA]] },
  incorporarse:      { dur: 2, claves: [[0, 'acostada'], [.34, DE_COSTADO, 'cadera'], [.68, MEDIO_SENTADA, 'cadera'], [1, 'sentada_suelo', 'cadera']] },
};
/* DÓNDE SE APOYAN LAS MANOS mientras baja o se para: [mano (0 izquierda, 1 derecha), en qué, desde, llega, suelta, hasta] —de 0 a 1 en
   la transición—. 'asiento': el borde del asiento, a cada lado de la cadera; 'rodilla': sobre su rodilla, y empuja; 'suelo': en el suelo, atrás y
   al lado de donde está (o va a estar) el trasero. Lo que está quieto —el asiento, el suelo— no se mueve con el cuerpo: la mano
   se queda ahí mientras el cuerpo baja o sube */
const APOYOS = {
  echarse_de_guata: [[0, 'gatas', .44, .56, .62, .68], [1, 'gatas', .46, .58, .7, .76], [0, 'guata', .62, .7, .84, 1], [1, 'guata', .7, .78, .84, 1]],
  pararse_de_guata: [[0, 'guata', 0, .16, .24, .32], [1, 'guata', 0, .16, .3, .38], [0, 'gatas', .24, .34, .44, .56], [1, 'gatas', .3, .4, .46, .58]],
  incorporarse: [[1, 'codo', .08, .3, .78, .98], [0, 'cruzada', .1, .34, .74, .96]],
  sentarse: [[0, 'asiento', .16, .5, .76, .97], [1, 'asiento', .16, .5, .76, .97]],
  levantarse: [[0, 'asiento', .02, .2, .44, .74], [1, 'asiento', .02, .2, .44, .74]],
  agacharse: [[0, 'rodilla', .1, .4, .66, .98], [1, 'rodilla', .1, .4, .66, .98]],
  enderezarse: [[0, 'rodilla', .02, .28, .6, .9], [1, 'rodilla', .02, .28, .6, .9]],
  sentarse_en_el_suelo: [[0, 'rodilla', .08, .22, .34, .5], [0, 'suelo', .4, .58, .7, .94], [1, 'suelo', .14, .5, .74, .98]],
  sentarse_apoyada: [[0, 'rodilla', .08, .22, .34, .5], [0, 'suelo', .4, .58, .74, .96], [1, 'suelo', .14, .5, .78, 1]],
  pararse_del_suelo: [[1, 'costado', .03, .17, .36, .46], [1, 'al_lado', .36, .48, .6, .76]],
  pararse_apoyada: [[1, 'costado', .03, .17, .36, .46], [1, 'al_lado', .36, .48, .6, .76]],
};
const suave = t => t * t * (3 - 2 * t);
const poseDe = (p, av) => copiar(typeof p === 'string' ? posturaDe(av, p) : typeof p === 'function' ? p(av) : p);
// la pose a los `seg` segundos, y dónde queda el ancla (para que el cuerpo no resbale)
function sinManos(av, nombre, seg, { dir = 4, rumbo, x = 0, y = 0 } = {}){
  const T = TRANSICIONES[nombre], C = T.claves, t = Math.max(0, Math.min(1, seg / T.dur));
  const suelto = (p, anc) => punto2(armar(av, { ...p, ancla: 'cadera' }, { dir, rumbo }), anc);   // (el ancla, con la cadera en el origen)
  const A0 = poseDe(C[0][1], av), p0 = suelto(A0, 'pies');
  let cad = [x - p0[0], y - p0[1]];   // (dónde está la cadera al empezar: los pies en x, y)
  for (let i = 0; i < C.length - 1; i++) {
    const [t0, a] = C[i], [t1, b, anc = 'pies', via] = C[i + 1], A = poseDe(a, av), B = poseDe(b, av);   // (via: el camino, si no es ir derecho de una pose a la otra)
    const r0 = suelto(A, anc), fijo = [cad[0] + r0[0], cad[1] + r0[1]];   // (en este tramo, el ancla se queda en `fijo`)
    if (t <= t1 || i === C.length - 2) {
      const v = suave(Math.max(0, Math.min(1, (t - t0) / (t1 - t0)))), P = via ? via(av, v) : mezclar(A, B, v); if (APOYOS[nombre] && P.alto == null) P.alto = armar(av, { ...P, brazos: /guata/.test(nombre) ? [[170, 0, 0], [170, 0, 0]] : [[90, 0, 70], [90, 0, 70]] }, { rumbo: 0 }).cadera[2];   // (los brazos no levantan el cuerpo: lo sostienen)
      const q = suelto(P, anc);
      P.ancla = 'cadera';
      if (nombre === 'sentarse' || nombre === 'levantarse') {   // (el banquito: quieto en su lugar, de principio a fin —dónde está, desde la cadera, en el marco del cuerpo—)
        const S = nombre === 'sentarse' ? 1 : 0, ca = [fijo[0] - q[0], fijo[1] - q[1]]; let cf = [x - p0[0], y - p0[1]];
        if (S) for (let j = 0; j < C.length - 1; j++) { const e = C[j + 1][2] || 'pies', q0 = suelto(poseDe(C[j][1], av), e), q1 = suelto(poseDe(C[j + 1][1], av), e); cf = [cf[0] + q0[0] - q1[0], cf[1] + q0[1] - q1[1]]; }
        const R0 = armar(av, P, { dir, rumbo }).R0, ex = ap(R0, [1, 0, 0]), ey = ap(R0, [0, 1, 0]), d = [cf[0] - ca[0], cf[1] - ca[1]];
        P.asiento = 'silla'; P.asientoEn = [d[0] * ex[0] + d[1] * ex[1], d[0] * ey[0] + d[1] * ey[1]]; }
      return { pose: P, x: fijo[0] - q[0], y: fijo[1] - q[1], dir, rumbo };
    }
    const r1 = suelto(B, anc); cad = [fijo[0] - r1[0], fijo[1] - r1[1]];
  }
}
// (los brazos de cada transición, ya con las manos en su apoyo: se calculan una vez por cuerpo, en N cuadros, cada uno a partir del anterior —así no saltan—)
const CON_MANOS = new Map(), N_MANOS = 28;
function brazosDe(av, nombre){
  const m = medidas(av), llave = nombre + Object.values(m).map(v => typeof v === 'number' ? v.toFixed(2) : v).join(); if (CON_MANOS.has(llave)) return CON_MANOS.get(llave);
  if (nombre === 'enderezarse') { const T = [...brazosDe(av, 'agacharse')].reverse(); CON_MANOS.set(llave, T); return T; }   // (lo mismo, al revés)
  const A = APOYOS[nombre], o = { rumbo: 0, x: 0, y: 0 }, dur = TRANSICIONES[nombre].dur, S = Array.from({ length: N_MANOS + 1 }, (_, i) => sinManos(av, nombre, i / N_MANOS * dur, o)), en = s => armar(av, s.pose, { rumbo: 0, x: s.x, y: s.y });
  const sienta = en(S[/^sentarse/.test(nombre) ? N_MANOS : 0]).cadera, zA = sienta[2] - m.fondo * .95, falta = Math.max(0, 11.5 - zA), T = S.map(s => ({ b: s.pose.brazos.map(x => [...x]), p: [0, 0] }));   // (falta: lo que la silla queda más alta que la postura —ahí se la sube de a poco—)
  const chico = Math.min(1, (m.brazo + m.antebrazo) / 17);
  const abajo = en(S.find((s, i) => i / N_MANOS >= .64)).cadera, hinc = /^pararse/.test(nombre) ? en(S[Math.round(.54 * N_MANOS)]).mano[1] : null;
  const alSuelo = (h, p) => { const z = Math.min(p[2], m.mano * 1.3), R = (m.brazo + m.antebrazo + m.mano * .6) * .95, d = Math.sqrt(Math.max(0, R * R - (h[2] - z) ** 2)), dx = p[0] - h[0], dy = p[1] - h[1], k = Math.min(1, d / Math.hypot(dx, dy)); return [h[0] + dx * k, h[1] + dy * k, k < 1 ? z : p[2]]; };   // (si todavía no llega, la mano va por el suelo, adelante, hasta donde da el brazo)
  const guata = /guata/.test(nombre) && [nombre === 'echarse_de_guata' ? N_MANOS : 0, Math.round((nombre === 'echarse_de_guata' ? .58 : .42) * N_MANOS)].map(i => en(S[i]).mano);   // (dónde van las manos: tendida, y antes, a gatas)
  for (const [l, que, a, b, c, d] of A) { let antes = null; const g = l ? 1 : -1;
    S.forEach((s, i) => { const u = i / N_MANOS; if (u < a || u > d) return; const w = u < b ? suave((u - a) / (b - a)) : u > c ? suave((d - u) / (d - c)) : 1, r = en(s), sube = /^sentarse$/.test(nombre) ? 1 - u : u;
      const pt = que === 'guata' ? alSuelo(r.hombro[l], guata[0][l]) : que === 'gatas' ? [guata[1][l][0], guata[1][l][1], m.mano * 1.1] : que === 'asiento' ? [sienta[0] + g * (m.cadera + 2.2), sienta[1] + 2.6, zA + 1 + falta * sube] : que === 'suelo' ? [abajo[0] + g * (m.cadera + 3.4), abajo[1] - 4.6, 1.1] : que === 'costado' ? [sienta[0] + m.cadera + 4.5, sienta[1] - 1.5, m.mano * 1.1] : que === 'al_lado' ? [hinc[0], hinc[1], m.mano * 1.2] : que === 'codo' ? [sienta[0] + m.cadera + 6.5 * chico, sienta[1] - 7.5 * chico, 1.2] : que === 'cruzada' ? [sienta[0] + m.cadera, sienta[1] - 4 * chico, 1.2] : sum(r.rodilla[l], [g * .6, -1.6, m.gPierna + 1]);
      const p = copiar(s.pose); const gi = s.pose.brazos[l].slice(3); if (antes) p.brazos[l] = [...antes.slice(0, 3), ...gi]; const q = alcanzar(av, p, l, pt, { rumbo: 0, x: s.x, y: s.y, cruza: que === 'cruzada' || que === 'guata' }); antes = q.pose.brazos[l]; (T.falta ||= []).push([l, que, +u.toFixed(2), +w.toFixed(2), +q.falta.toFixed(1)]);
      T[i].b[l] = T[i].b[l].map((v, j) => v + ((antes[j] || 0) - v) * w); T[i].p[l] = Math.max(T[i].p[l], w); }); }
  CON_MANOS.set(llave, T); return T; }
function transicion(av, nombre, seg, o = {}){
  const s = sinManos(av, nombre, seg, o); if (!APOYOS[nombre]) return s;
  const u = Math.max(0, Math.min(1, seg / TRANSICIONES[nombre].dur)) * N_MANOS, i = Math.min(N_MANOS - 1, Math.floor(u)), f = u - i, T = brazosDe(av, nombre), A = T[i], B = T[i + 1];
  s.pose.brazos = A.b.map((b, l) => (b.length > B.b[l].length ? b : B.b[l]).map((_, j) => { const v = b[j] || 0; return v + ((B.b[l][j] || 0) - v) * f; })); s.pose.manos = [0, 1].map(l => A.p[l] + (B.p[l] - A.p[l]) * f > .5 ? 'palma' : s.pose.manos?.[l] || 'relajada'); return s; }
// el punto de apoyo de un cuerpo armado: entre los pies, o la cadera (en el suelo)
const punto2 = (r, anc) => anc === 'rodilla1' ? r.rodilla[1].slice(0, 2) : anc === 'pie0' ? [0, 1].map(k => (r.talon[0][k] + r.punta[0][k]) / 2) : anc === 'cadera' ? [r.cadera[0], r.cadera[1]] : [(r.talon[0][0] + r.punta[0][0] + r.talon[1][0] + r.punta[1][0]) / 4, (r.talon[0][1] + r.punta[0][1] + r.talon[1][1] + r.punta[1][1]) / 4];

// ---- mirar: la cabeza gira hasta 70°, el tronco ayuda hasta 30° más; más allá hay que darse vuelta
function mirarHacia(pose, angulo, bajar = 0){
  const p = copiar(pose), a = ((angulo + 540) % 360) - 180;
  const cab = Math.max(-70, Math.min(70, a)), tro = Math.max(-30, Math.min(30, a - cab));
  p.cabeza = [cab, bajar]; p.girar = tro;
  return { pose: p, girarCuerpo: Math.abs(a) > 100 ? a : 0 };
}
// hacia dónde mira la cabeza (rumbo en grados, 0 norte, 90 este)
const mirada = r => { const f = ap(r.Rh, [0, 1, 0]); return (Math.atan2(f[0], f[1]) / RAD + 360) % 360; };

// ---- alcanzar con la mano un punto (en el mundo): busca los ángulos del brazo, dentro de sus rangos
function alcanzar(av, pose, lado, objetivo, opc = {}){
  let p = copiar(pose); const R = RANGOS, lim = [R.brazoAdelante, opc.cruza ? [-50, R.brazoAfuera[1]] : R.brazoAfuera, R.codo];   // (cruza: el brazo, por delante del pecho, hacia el otro lado)
  const err = q => { const r = armar(av, q, opc); return largo(res(r.mano[lado], objetivo)); };
  let best = err(p);
  for (const paso of [24, 12, 6, 3, 1.5, .75, .35]) {
    let mejoro = true;
    while (mejoro) {
      mejoro = false;
      for (let i = 0; i < 3; i++) for (const s of [-1, 1]) {
        const q = copiar(p); q.brazos[lado][i] = Math.max(lim[i][0], Math.min(lim[i][1], q.brazos[lado][i] + s * paso));
        const e = err(q); if (e < best - 1e-4) { best = e; p = q; mejoro = true; }
      }
    }
  }
  return { pose: p, falta: best };
}

const HOJA = [.97, .24];   // (la hoja en que se escribe, sobre las rodillas: cuánto va hacia adelante y cuánto hacia arriba)
/* LA VOZ: qué forma tiene la boca a cada momento de una línea. Las letras pasan a sonidos como se dicen en español (la H muda,
   «que» con K, C y Z con S, la V como B, la N antes de B o P con los labios juntos, «Sr.» es «señor»), los sonidos a sílabas, y
   la sílaba con acento —con tilde o por la regla— se abre más y dura más. Cada forma: ap, cuánto se abre —y cuánto baja la
   mandíbula—; an, el ancho; re, redonda; di, se ven los dientes de arriba; le, la lengua arriba (T, D, N, L) o, en negativo, el
   labio de abajo bajo los dientes (la F). Las vocales se distinguen (A bien abierta, E ancha, I estirada, O redonda, U en
   punta); las consonantes toman algo de la vocal que viene —la boca se adelanta: la S de «su» ya es redonda—; y en M, P y B los
   labios se cierran de verdad (la B entre vocales apenas se acerca). */
const VISEMAS = { A: [1, 1, 0, .6, 0], E: [.58, 1.16, 0, .9, 0], I: [.27, 1.3, 0, 1, 0], O: [.74, .66, 1, 0, 0], U: [.34, .4, 1, 0, 0],
  M: [0, .92, 0, 0, 0], B: [.1, .95, 0, 0, 0], F: [.15, .95, 0, 1, -1], S: [.16, 1.1, 0, 1, 0], T: [.27, 1.05, 0, .9, .6], L: [.4, 1, 0, .6, 1], R: [.28, 1, 0, .7, .45], RR: [.2, 1, .1, .9, .4],
  K: [.34, 1, 0, .4, 0], Y: [.21, 1.12, 0, .9, 0], CH: [.23, .7, .55, .9, 0], _: [0, 1, 0, 0, 0] };
const TOMA = { M: .55, B: .55, F: .2, S: .35, T: .45, L: .4, R: .55, RR: .35, K: .8, Y: .25, CH: .1 }, CONS = { M: .1, B: .07, F: .1, S: .09, T: .06, L: .075, R: .05, RR: .1, K: .06, Y: .08, CH: .1 };   // (TOMA: cuánto toma de la vocal; CONS: cuánto dura)
const VOCAL = { a: 'A', á: 'A', e: 'E', é: 'E', i: 'I', í: 'I', y: 'I', o: 'O', ó: 'O', u: 'U', ú: 'U', ü: 'U', w: 'U' }, FUERTE = /[aeoáéíóú]/, FORMAS_VOZ = new Map();
const ABREVIA = { 'sr.': 'señor', 'sra.': 'señora', 'srta.': 'señorita', 'dr.': 'doctor', 'dra.': 'doctora', 'ud.': 'usted', 'uds.': 'ustedes' }, NUM = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve'];
const ATONA = new Set('el la los las un una lo le les me te se nos de del a al en con por sin y e o u que si mi tu su mis tus sus como cuando donde pues ni'.split(' '));
function sonidos(pal){   // (una palabra, en sonidos: [forma, cuánto dura, es la vocal de una sílaba])
  const w = (ABREVIA[pal.toLowerCase().replace(/^[¡¿(«"—]+/, '')] || pal.toLowerCase()).replace(/\d/g, d => NUM[d]).replace(/[^a-záéíóúüñ]/g, ''), S = []; let i = 0;
  while (i < w.length) { const c = w[i], n = w[i + 1] || '', ei = /[eiéí]/; let v = null, k = 1;
    if (c === 'h') { i++; continue; }
    if (VOCAL[c] && !(c === 'y' && VOCAL[n])) { S.push([VOCAL[c], 0, c]); i++; continue; }
    if (/[qg]/.test(c) && n === 'u' && ei.test(w[i + 2] || '')) { v = 'K'; k = 2; } else if (c === 'c' && n === 'h') { v = 'CH'; k = 2; } else if (c === 'l' && n === 'l') { v = 'Y'; k = 2; } else if (c === 'r' && (n === 'r' || i === 0)) { v = 'RR'; k = n === 'r' ? 2 : 1; }
    else if (/[yñ]/.test(c)) v = 'Y'; else if (/[szx]/.test(c) || (c === 'c' && ei.test(n))) v = 'S'; else if (c === 'n' && /[bvpm]/.test(n)) v = 'M'; else if (/[tdn]/.test(c)) v = 'T';
    else if (c === 'l') v = 'L'; else if (c === 'r') v = 'R'; else if (c === 'f') v = 'F'; else if (/[mp]/.test(c)) v = 'M'; else if (/[bv]/.test(c)) v = i === 0 || /[mn]/.test(w[i - 1]) ? 'M' : 'B'; else v = 'K';
    S.push([v, CONS[v], null]); i += k; }
  // (las sílabas: dos vocales juntas son una sola si una es i o u sin tilde; la otra manda)
  const N = []; S.forEach((x, j) => { if (!x[2]) return; const a = S[j - 1], u = N[N.length - 1]; if (a && a[2] && u && !(FUERTE.test(a[2]) && FUERTE.test(x[2])) && !(u.f && FUERTE.test(x[2]))) { if (FUERTE.test(x[2])) { u.j = j; u.f = true; } else if (!u.f) u.j = j; } else N.push({ j, f: FUERTE.test(x[2]) }); });
  const tilde = N.findIndex(n => /[áéíóú]/.test(S[n.j][2])), ton = ATONA.has(w) ? -1 : tilde >= 0 ? tilde : N.length < 2 ? 0 : /[aeiouns]$/.test(w) ? N.length - 2 : N.length - 1;
  S.forEach(x => { if (x[2]) x[1] = .075; }); N.forEach((n, j) => { S[n.j][1] = j === ton ? .185 : .13; S[n.j][3] = j === ton ? 2 : 1; });
  return S; }
// (la línea entera, dicha sin apuro: L, [forma, empieza, termina, sus medidas]; palabras, { a, b: dónde está en el texto; t0, t1: cuándo
// se dice }; T, cuándo cae cada indicación. mandas: las indicaciones —habla.js las saca de las acotaciones del guion—, en orden:
// { i: en qué letra; pausa: segundos; boca: [[medidas, segundos], …], un ruido —una risa, un suspiro—; ritmo; abre; alarga })
function formas(dice, mandas = null){
  const clave = mandas ? dice + JSON.stringify(mandas) : dice; if (FORMAS_VOZ.has(clave)) return FORMAS_VOZ.get(clave);
  const L = [], palabras = [], T = [], M = mandas || []; let t = 0, m = 0, ritmo = 1, abre = 1, alarga = 1, grita = 1;
  const pone = (v, d, x = VISEMAS[v]) => { L.push([v, t, t += d / ritmo, x]); };
  const manda = hasta => { for (; m < M.length && M[m].i <= hasta; m++) { const o = M[m], t0 = t; if (o.ritmo) ritmo = o.ritmo; if (o.abre) abre = o.abre; if (o.alarga) alarga = o.alarga; if (o.pausa) { L.push(['_', t, t += o.pausa, VISEMAS._]); } for (const [x, d] of o.boca || []) L.push(['X', t, t += d, x]); T.push([t0, t]); } };
  for (const p of dice.matchAll(/\S+/g)) { manda(p.index); const w = p[0], S = sonidos(w), fin = /[.,;:…!?—]["»)]*$/.test(w) && !ABREVIA[w.toLowerCase()], t0 = t; if (/¡/.test(w)) grita = 1.12;
    const ult = S.reduce((a, x, j) => x[3] ? j : a, -1);
    S.forEach(([v, d, voc, ac], j) => { const x = VISEMAS[v].slice(); if (voc) x[0] = Math.min(1.1, x[0] * (ac === 2 ? 1.06 : .8) * grita); x[0] *= abre; pone(v, d * (voc && alarga) * (fin && j >= ult ? 1.3 : 1) || d, x); });
    if (S.length) palabras.push({ a: p.index, b: p.index + w.length, t0, t1: t }); if (S.length) alarga = 1;
    if (/!/.test(w)) grita = 1; if (fin || !S.length) pone('_', /…/.test(w) ? .5 : /[.!?;:]/.test(w) ? .34 : .2); }
  while (L.length && L[L.length - 1][0] === '_') t = L.pop()[1];
  // (las consonantes, con algo de la vocal que viene —o de la que pasó—)
  L.forEach((x, j) => { const k = TOMA[x[0]]; if (!k) return; let v = null; for (let n = j + 1; n < L.length && !v && L[n][0] !== '_'; n++) if (!TOMA[L[n][0]]) v = L[n][3]; for (let n = j - 1; n >= 0 && !v && L[n][0] !== '_'; n--) if (!TOMA[L[n][0]]) v = L[n][3]; if (!v) return;
    const c = x[3], kr = Math.min(1, k + (v[2] > .5 ? .2 : 0)), q = (a, b, k) => a + (b - a) * k; x[3] = [x[0] === 'M' || x[0] === 'B' ? c[0] : q(c[0], v[0], k * .6), q(c[1], v[1], kr), q(c[2], v[2], kr), q(c[3], v[3], k * .5), c[4]]; });
  manda(Infinity);
  const R = { L, dura: L.length ? L[L.length - 1][2] : 0, palabras, T }; if (FORMAS_VOZ.size > 600) FORMAS_VOZ.clear(); FORMAS_VOZ.set(clave, R); return R; }
const apuro = (F, hay) => hay ? Math.max(1, F.dura / Math.max(1, hay - .5)) : 1;
// (voz(t, dice, hay): la cara de quien habla —'hablando@abre,ancho,…' o 'callando'— a los t segundos de empezar; hay: lo que dura el
// globo, si hay que apurarse; paso: de cuánto en cuánto cambia la boca —las fotos de 2D, de a más—. De una forma a la otra se
// pasa de a poco, como con la boca de verdad)
function voz(t, dice, hay, mandas = null, paso = .02){
  const F = formas(dice, mandas), k = apuro(F, hay), tk = t * k; if (t < 0 || !F.L.length || tk > F.dura) return 'callando';
  const en = x => { let a = 0, b = F.L.length - 1; while (a < b) { const c = (a + b + 1) >> 1; if (F.L[c][1] <= x) a = c; else b = c - 1; } return F.L[a]; }, red = v => +(Math.round(v / paso) * paso).toFixed(2), ya = en(tk);
  if (ya[0] === '_' && tk - ya[1] > .1 && ya[2] - tk > .06) return 'callando';   // (en una pausa, la cara descansa)
  if (ya[0] === 'M') return 'hablando@0,' + ya[3].slice(1, 3).map(red).join() + ',0,0';   // (los labios, juntos del todo)
  const r = [0, 0, 0, 0, 0]; let n = 0;
  for (const [d, w] of [[-.06, 1], [-.03, 2], [0, 3], [.03, 2], [.06, 1]]) { const x = (t + d) * k, v = x < 0 || x > F.dura ? VISEMAS._ : en(x)[3]; v.forEach((y, i) => { r[i] += y * w; }); n += w; }
  return 'hablando@' + r.map(x => red(x / n)).join(); }
// (cuando no hay palabras escritas —charlar en el juego, cantar, contar un cuento—: algo que suena a hablar, y vuelve a empezar)
const CHARLA = 'bueno mira, me parece muy lindo todo eso, y además la mamá de Ema dijo que sí, ', CANTO = 'laaa leee laaa, miii laaa looo, luuu laaa miii, ';
const balbuceo = (t, que = CHARLA) => { const F = formas(que); return voz(t % (F.dura + .3), que); };
return { voz, balbuceo, CANTO, formas, sonidos, apuro, VISEMAS, HOJA, cuadroEn, volcada, bocaDe, MEDIDAS, RAD, TAU, CAMARA, camara, ponerCamara, VISTA, TIPOS, POSTURAS, RANGOS, MARCHA, ESTILOS, MANERA, MANERA_FIJA, estiloDe, marcha, bn, TRANSICIONES,
  medidas, armar, andar, velocidad, transicion, deGuata, posturaDe, APOYOS, brazosDe, mezclar, mirarHacia, mirada, alcanzar, pantalla, hondura, perspectiva, prof, profDe, desdeOjo, piernaHasta, arrodillarse, recoger, asentar, LIBRO,
  v: { sum, res, por, punto, largo, mul, ap, Rx, Ry, Rz }, copiar };
});

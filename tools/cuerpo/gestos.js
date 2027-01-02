/* ---------- los gestos básicos de las acciones del motor ----------
   Los verbos del motor dicen cómo se ven (docs/lenguaje/comun/verbos.ts: se_ve, con su postura, su mirada, lo que
   tiene en la mano y su gesto, y gestos_comunes: qué se mueve y cuánto dura una vuelta). Aquí cada gesto se arma sobre
   el esqueleto común: una postura de base, la cabeza y el tronco con unas claves, y las manos que van a un punto
   (el suelo delante, la boca, las manos de la otra) con alcanzar. Sale como un clip (cuadros a 20 por segundo), igual
   que los movimientos CC0, para cualquier avatar. */
(function (raiz, fabrica) { const G = fabrica(raiz.Esqueleto || require('./esqueleto.js')); if (typeof module === 'object' && module.exports) module.exports = G; else raiz.Gestos = G; })(this, function (E) {
const { sum, ap, por } = E.v;
const FPS = 20;
const suave = t => t * t * (3 - 2 * t);
// un valor por claves [[t, v], …] (t de 0 a 1), suave entre una y otra
const claves = (K, t) => {
  if (t <= K[0][0]) return K[0][1];
  for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const [t0, a] = K[i - 1], [t1, b] = K[i], u = suave((t - t0) / (t1 - t0 || 1)); return Array.isArray(a) ? a.map((x, j) => x + (b[j] - x) * u) : a + (b - a) * u; }
  return K[K.length - 1][1];
};
const base = p => JSON.parse(JSON.stringify(E.POSTURAS[p]));
// puntos del cuerpo (el cuerpo quieto: x a su derecha, y hacia adelante, z arriba)
const delPecho = (r, x, y, z) => sum(r.pecho, ap(r.R0, [x, y, z]));
const delSuelo = (r, x, y, z = 0) => sum([r.cadera[0], r.cadera[1], 0], ap(r.R0, [x, y, z]));
const boca = r => sum(r.cabeza, ap(r.Rh, [0, r.m.cabeza * 1.35, -r.m.cabeza * .45]));
// llevar una mano (0 izquierda, 1 derecha) a un punto, con peso w (0: se queda como está, 1: llega)
function mano(av, pose, l, punto, w = 1, cruza = false){   // (cruza: el brazo puede pasar por delante del pecho)
  if (w <= .001) return pose;
  const fija = { ...pose, brazos: pose.brazos.map(b => b.slice()) }, a = E.alcanzar(av, fija, l, punto, { cruza }).pose;
  const p = { ...pose, brazos: pose.brazos.map(b => b.slice()) }; p.brazos[l] = pose.brazos[l].map((v, i) => v + (a.brazos[l][i] - v) * w); return p;
}
/* LA BÚSQUEDA en el armario (T, en segundos: 0 a 5.6, mira en las repisas; hasta 11, arrima el banquito y se sube; hasta
   16.2, saca la botella y se baja). Todo se mide desde donde empieza (la cadera; x a su derecha, y hacia el armario, que
   está a 24): por dónde va la cadera y hacia dónde mira, dónde pisa cada pie —quieto mientras está apoyado— y adónde van
   las manos: la botella se toma donde está en la repisa. */
const BANQUITO = { cosa: 'banquito', a: 4.5, b: 4.5, alto: 9 }, LEJOS_ARM = 24, DEL_BANCO = 11;   // (DEL_BANCO: de la cadera al banquito, mientras lo arrima)
const SITIOS_BANQUITO = { antes: [16, -27, -90], despues: [.5, -12, 0] };   // (desde el armario, mirándolo de frente: a la derecha, hacia uno —negativo— y su giro)
const BOTELLA_ARM = [10, LEJOS_ARM - 3.5, 41.1 + 3.4];   // (el medio de la botella en la repisa de arriba: dibujo.js, el armario)
const CADERA_B = [[.1, [0, 0, 0]], [.8, [0, 9, 0]], [5.7, [0, 9, 0]], [6.9, [5, -3, 90]], [7.3, [5, -3, 90]], [8.7, [.5, 1, 0]], [9.2, [.5, 1, 0]], [9.7, [.5, 6, 0]], [10.3, [.5, 10.8, 0]], [13.3, [.5, 10.8, 0]], [14.2, [.5, 3, 0]], [14.4, [.5, 3, 0]], [15, [0, 0, 0]]];
const ALTO_B = [[9.45, 0], [10.4, 9], [13.4, 9], [14.1, 0]];
// (los pasos: qué pie, de cuándo a cuándo; pisa donde va a estar la cadera —o en un lugar dicho: arriba del banquito—)
const PASOS_B = [[1, .1, .4], [0, .35, .65], [1, .6, .85], [1, 5.7, 6], [0, 6, 6.3], [1, 6.3, 6.6], [0, 6.6, 6.9], [1, 6.9, 7.15], [0, 7.4, 7.7], [1, 7.7, 8], [0, 8, 8.3], [1, 8.3, 8.6], [0, 8.6, 8.85], [1, 9.2, 9.7, [2.4, 10.8, 9]], [0, 9.8, 10.35, [-1.4, 10.8, 9]],
  [0, 13.3, 13.8, [-2.1, 3, 0]], [1, 13.75, 14.35, [3.1, 3, 0]], [0, 14.4, 14.7], [1, 14.7, 15]];
// (cómo quedan las puertas y el banquito, a los t segundos de un gesto de la búsqueda: siguen así cuando termina)
const PARTES_B = { buscar_en_las_repisas: 0, subirse_al_banquito: 5.6, buscar_arriba: 11, buscar_la_botella: 0 };
const trasBuscar = (gesto, t) => { if (!(gesto in PARTES_B)) return null; const T = PARTES_B[gesto] + t; return { abierto: tramo(T, 1, 1.6), banquito: T > 8.7 ? 'despues' : 'antes', botella: T < 11.95 }; };
/* LA PUERTA (T, de 0 a ABRE.dura): se arrima, toma la manilla, tira de la hoja dando dos pasos atrás —la mano, donde de verdad
   va la manilla—, la suelta cuando ya pasó y vuelve a su lugar, frente a quien llegó. La hoja gira sobre la bisagra de la derecha
   (mirando hacia afuera), hacia adentro. La puerta, a ABRE.lejos de donde empieza. Cerrarla: lo mismo, al revés */
const ABRE = { dura: 3, lejos: 14, medio: 13, manilla: 22.5, alto: 29, tope: 96 };
const HOJA_AB = [[.75, 0], [1, 5], [1.95, 74], [2.45, ABRE.tope]], CADERA_AB = [[.05, [0, 0, 0]], [.55, [-6, 2, 4]], [.95, [-6, 1, 4]], [1.9, [-8.5, -12, 14]], [2.1, [-8.5, -12, 14]], [2.9, [0, 0, 0]]];
const PASOS_AB = [[0, .02, .3], [1, .28, .55], [1, .95, 1.2], [0, 1.18, 1.45], [1, 1.42, 1.68], [0, 1.65, 1.92], [1, 2.1, 2.38], [0, 2.35, 2.62], [1, 2.6, 2.88]];
// (cuánto está abierta la hoja, a los t segundos del gesto; nada, si no es de la puerta)
const trasPuerta = (gesto, t) => gesto === 'abrir_la_puerta' ? claves(HOJA_AB, t) : gesto === 'cerrar_la_puerta' ? claves(HOJA_AB, Math.max(0, ABRE.dura - t)) : null;
function abriendo(av, T){
  const m = E.medidas(av), at = (x, y, z) => ap(E.v.Rz(-180), [x, y, z]), gira = (h, [x, y]) => { const c = Math.cos(h * E.RAD), s = Math.sin(h * E.RAD); return [x * c + y * s, -x * s + y * c]; }, pie0 = m.tobillo + m.muslo + m.pierna - .1;
  const pisa = (l, t) => { const [x, y, h] = claves(CADERA_AB, t), o = gira(h, [(l ? 1 : -1) * 2.6, 0]); return [x + o[0], y + o[1], 0]; };
  const pies = [0, 1].map(l => { let p = pisa(l, 0); for (const [q, a, b] of PASOS_AB) { if (q !== l || T < a) continue; const d = pisa(l, b + .15); if (T >= b) { p = d; continue; }
    const u = (T - a) / (b - a), v = suave(tramo(u, .1, .95)); p = [p[0] + (d[0] - p[0]) * v, p[1] + (d[1] - p[1]) * v, 2 * Math.sin(Math.PI * u)]; } return p; });
  const [x, y, h] = claves(CADERA_AB, T), p = base('de_pie'), tira = ida_y_vuelta(T, .8, 1.2, 1.7, 2.1), z = pie0 - .6 - .5 * tira;
  p.ancla = 'cadera'; p.corrido = [x, y]; p.vuelta = h; p.alto = z; p.inclinar = 5 * ida_y_vuelta(T, .2, .6, .8, 1.1) - 5 * tira;
  p.piernas = pies.map((q, l) => { const s = l ? 1 : -1, [dx, dy] = gira(-h, [q[0] - x, q[1] - y]), lado = dx - s * m.ancas, baja = z - q[2] - m.tobillo, k = E.piernaHasta(m, dy, -Math.hypot(lado, baja)); return [k.ade, Math.atan2(s * lado, baja) / E.RAD, k.rod, null]; });
  // (la vista: a la manilla; mientras tira, a quien está afuera)
  p.cabeza = claves([[.1, [0, 0]], [.5, [4, 14]], [1, [4, 12]], [1.5, [10, -2]], [2.4, [6, -2]], [2.9, [0, 0]]], T);
  const g = claves(HOJA_AB, T) * E.RAD, mani = at(ABRE.medio - ABRE.manilla * Math.cos(g), ABRE.lejos - 1.6 - ABRE.manilla * Math.sin(g), ABRE.alto), w = suave(ida_y_vuelta(T, .25, .7, 1.75, 2.15));
  const q = mano(av, p, 1, mani, w, true);
  q.mano = [null, null]; q.manos = ['relajada', w > .7 ? 'agarra' : 'relajada']; q.cara = T > 1.3 ? 'feliz' : 'neutra'; return q; }
function busqueda(av, T){
  const m = E.medidas(av), at = (x, y, z) => ap(E.v.Rz(-180), [x, y, z]), giro = (h, [x, y]) => { const c = Math.cos(h * E.RAD), s = Math.sin(h * E.RAD); return [x * c + y * s, -x * s + y * c]; };   // (de «a su derecha, adelante», mirando a h, al marco del comienzo)
  const deVuelta = (h, [x, y]) => giro(-h, [x, y]), pie0 = m.tobillo + m.muslo + m.pierna - .1;
  const pisa = (l, t) => { const [x, y, h] = claves(CADERA_B, t), o = giro(h, [(l ? 1 : -1) * 2.6, 0]); return [x + o[0], y + o[1], 0]; };
  const pies = [0, 1].map(l => { let p = pisa(l, 0); for (const [q, a, b, en] of PASOS_B) { if (q !== l || T < a) continue; const d = en || pisa(l, b + .15); if (T >= b) { p = d; continue; }
    const u = (T - a) / (b - a), v = suave(tramo(u, .15, .9)), alto = Math.max(p[2], d[2]) + 2.2; p = [p[0] + (d[0] - p[0]) * v, p[1] + (d[1] - p[1]) * v, claves([[0, p[2]], [.45, alto], [.7, alto], [1, d[2]]], u)]; } return p; });
  const [x, y, h] = claves(CADERA_B, T), toma = ida_y_vuelta(T, 6.8, 7.25, 8.75, 9.15), pisando = PASOS_B.some(([, a, b]) => T > a && T < b) ? 1 : 0;
  const p = base('de_pie'), revisa = ida_y_vuelta(T, 3.3, 3.7, 4.3, 4.7);
  const z = pie0 - .5 * pisando - 1.2 * toma + claves(ALTO_B, T), arriba = ida_y_vuelta(T, 9.7, 10.4, 13.2, 14);
  p.ancla = 'cadera'; p.corrido = [x, y]; p.vuelta = h; p.alto = z;
  p.piernas = pies.map((q, l) => { const s = l ? 1 : -1, [dx, dy] = deVuelta(h, [q[0] - x, q[1] - y]), lado = dx - s * m.ancas, baja = z - q[2] - m.tobillo, k = E.piernaHasta(m, dy, -Math.hypot(lado, baja)); return [k.ade, Math.atan2(s * lado, baja) / E.RAD, k.rod, null]; });
  // (la cabeza: a la segunda repisa, de un lado a otro; que no; más abajo; que no; hacia arriba. Después, al banquito, a la botella)
  const no = u => Math.sin(u * 13) * 16, busca = suave(ida_y_vuelta(T, 1.55, 2.05, 2.75, 3.3));
  p.cabeza = [claves([[1.6, 0], [1.9, 18], [2.7, -16], [2.9, 0]], T) + no(T - 2.75) * ida_y_vuelta(T, 2.75, 2.85, 3.3, 3.4) + no(T - 4.6) * ida_y_vuelta(T, 4.6, 4.7, 5.1, 5.2) + claves([[10.4, 0], [10.7, 24], [12.3, 26], [12.9, 0]], T),
    claves([[0, 4], [1, 2], [2.8, 0], [3.6, 14], [4.4, 8], [5.1, 0], [5.4, -24], [5.8, -4], [6.6, 14], [7.2, -6], [9, 0], [9.4, 9], [10.2, 2], [10.8, -12], [12.1, -12], [12.7, 16], [13.2, 20], [14.2, 10], [15.4, 4]], T)];
  p.inclinar = 9 * busca + 30 * revisa + 74 * toma + 6 * ida_y_vuelta(T, 9.4, 10, 10.1, 10.8) + 7 * ida_y_vuelta(T, 11, 11.6, 12.1, 12.6) + 8 * ida_y_vuelta(T, 13.2, 13.6, 14, 14.3);
  let q = p; const r = E.armar(av, p), lleva = (l, d, w) => { q = mano(av, q, l, d, w); };
  // (las puertas: cada mano, con el borde de la suya)
  const ab = tramo(T, 1, 1.6), puerta = l => at((l ? 1 : -1) * claves([[1, 1.7], [1.6, 11]], T), claves([[1, 17], [1.3, 13.5], [1.6, 14.5]], T), 29);
  if (T < 2.1) for (const l of [0, 1]) lleva(l, puerta(l), suave(ida_y_vuelta(T, .5, .95, 1.55, 2.05)));
  // (la mano, corriendo los frascos de la segunda repisa; después, en el mentón)
  lleva(1, at(claves([[1.8, 7], [2.8, -2]], T), 18.6, 32.5 + .8 * Math.sin(T * 11)), busca);
  if (T > 3 && T < 4.8) lleva(1, at(claves([[3.4, 5], [4.3, -1]], T), 18, 20), revisa);
  const piensa = suave(ida_y_vuelta(T, 4.4, 4.95, 5.4, 6)); if (piensa > 0) { const B = boca(r); lleva(1, sum(B, ap(r.R0, [1, 1.2, -3.2])), piensa); lleva(0, delPecho(r, 1.5, 5.5, -7.5), piensa); }
  // (las dos manos, en el borde del banquito)
  if (toma > 0) for (const l of [0, 1]) { const o = giro(h, [(l ? 1 : -1) * 3.4, DEL_BANCO - 4.2]); lleva(l, at(x + o[0], y + o[1], BANQUITO.alto + .6), toma); }
  // (arriba: una mano en el canto del armario; la otra, a la botella; la levanta de la repisa, la saca y la baja al pecho)
  const TOMA = 11.95, tiene = T >= TOMA, sujeta = ida_y_vuelta(T, 9.9, 10.5, 12.4, 13); if (sujeta > 0) lleva(0, at(-7, 18, 37), sujeta);
  if (T > 10.9) { const pecho = delPecho(r, 2.6, 6.8, -7), B = at(...BOTELLA_ARM), saca = at(BOTELLA_ARM[0], BOTELLA_ARM[1] + .3, BOTELLA_ARM[2] + 1.2), fuera = at(10, 17.2, BOTELLA_ARM[2] - .5);
    lleva(1, T < TOMA ? B : claves([[TOMA, B], [TOMA + .2, saca], [TOMA + .5, fuera], [TOMA + 1, pecho]], T), T < TOMA ? suave(tramo(T, 11.1, 11.75)) : 1); }
  if (T > 12.5) lleva(0, delPecho(r, -.6, 6.4, -9.5), ida_y_vuelta(T, 12.6, 13, 15.2, 15.7));
  q.mano = [null, tiene ? 'botella' : null]; q.manos = [toma > .8 || sujeta > .8 || (T > .9 && T < 1.6) ? 'agarra' : 'relajada', tiene || toma > .8 || (T > 11.7) || (T > .9 && T < 1.6) ? 'agarra' : busca > .3 || T > 11.1 ? 'abierta' : 'relajada'];
  q.cara = T > 11 ? 'feliz' : 'pensativa';
  // (el armario y el banquito, quietos en su lugar aunque ella se mueva y gire; el banquito, con ella mientras lo arrima)
  const fijo = (o, [X, Y, g]) => ({ ...o, en: [...deVuelta(h, [X - x, Y - y]), 0], giro: g + h }), S = SITIOS_BANQUITO, banco = T < 7.3 ? S.antes : S.despues;
  q.objetos = [{ ...fijo(ARMARIO, [0, LEJOS_ARM, 0]), abierto: ab, botella: !tiene },
    T > 7.3 && T < 8.7 ? { ...BANQUITO, en: [0, DEL_BANCO, 0], giro: 0 } : fijo(BANQUITO, [banco[0], banco[1] + LEJOS_ARM, banco[2]])];
  return q; }
// (dónde sentarse a ordeñar, para cada cuerpo: la cabeza —grande— apoyada contra el costado de la vaca, hundida a lo más
// lo que cede la mejilla, no metida en ella; y las manos que igual llegan a los pezones. Se busca la inclinación, la
// cabeza y qué tan lejos va la vaca —D, adelante—: el cuerpo de la vaca, como unos elipsoides —el barril, la panza, el
// anca y el pecho—, en su marco: a lo largo, a su lado, arriba)
const VACA_CUERPO = [[[0, 0, 33], [24, 11, 10.5]], [[3, 0, 26], [14, 10.5, 6.5]], [[-19, 0, 34.5], [9.5, 9.5, 10]], [[16, 0, 35], [10, 9.5, 10.5]]];
const cacheOrdeñe = new Map();
function sitioOrdeñe(av){
  const k = [av.nombre, av.escala, av.gordura, JSON.stringify(av.medidas || {})].join('|'); if (cacheOrdeñe.has(k)) return cacheOrdeñe.get(k);
  const libre = (h, R) => VACA_CUERPO.every(([c, r]) => ((h[0] - c[0]) / (r[0] + R)) ** 2 + ((h[1] - c[1]) / (r[1] + R)) ** 2 + ((h[2] - c[2]) / (r[2] + R)) ** 2 >= 1);
  let mejor = null;
  for (let inc = 8; inc <= 36; inc += 4) for (const nod of [-10, 0, 10, 20]) {
    let p = { ...base('sentada'), inclinar: inc, cabeza: [0, nod], piernas: [[100, 22, 128, null], [100, 22, 128, null]], asiento: 'silla', ancla: 'pies' };
    const r = E.armar(av, p), ex = ap(r.R0, [1, 0, 0]), ey = ap(r.R0, [0, 1, 0]), d = [r.cabeza[0] - r.cadera[0], r.cabeza[1] - r.cadera[1], r.cabeza[2]];
    const h = [d[0] * ex[0] + d[1] * ex[1] + d[2] * ex[2], d[0] * ey[0] + d[1] * ey[1] + d[2] * ey[2], r.cabeza[2]], R = r.m.cabeza - 2.5;   // (la cabeza, en el marco del cuerpo; la mejilla cede 2,5)
    let D = 12; while (!libre([h[0] - 13, h[1] - D, h[2]], R) && D < 40) D += .25;
    let err = 0;
    for (const l of [0, 1]) { const t = delSuelo(r, (l ? 1 : -1) * 2, D - 1.6, 17.6); p = mano(av, p, l, t); const m = E.armar(av, p).mano[l]; err = Math.max(err, Math.hypot(m[0] - t[0], m[1] - t[1], m[2] - t[2])); }
    const sc = err + Math.abs(inc - 20) * .01;
    if (!mejor || sc < mejor.sc) mejor = { sc, inc, nod, D }; }
  cacheOrdeñe.set(k, mejor); return mejor;
}
const tramo = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));   // (0 antes de a, 1 después de b)
const CERCA = 20.6;   // (el alto de la tabla de arriba de la cerca)
const MESA = 25;   // (el alto de la mesa de la cocina, desde el suelo)
// sentada a la mesa: quien es bajita (Ana, Diana) se sienta en una silla más alta, con los pies colgando, para que el
// pecho le quede sobre la tabla como a una persona grande (unos 5 más arriba); las piernas, un poco hacia atrás
function aLaMesa(av, p){
  const r = E.armar(av, p), sube = MESA + 5 - r.pecho[2];
  if (sube > .5) { p.alto = r.cadera[2] + sube; p.piernas = [[90, 6, 112, null], [90, 6, 104, null]]; }
  return p;
}
// doblada por la cintura: el tronco abajo, las piernas derechas y la cadera un poco atrás, que no se caiga; los brazos
// cuelgan. alSuelo: el punto del suelo adonde llegan así las manos de cada una, juntas
const DOBLADA = { ...base('de_pie'), inclinar: 96, cabeza: [0, -8], piernas: [[12, 4, 0, null], [12, 4, 0, null]], brazos: [[96, 4, 4], [96, 4, 4]] };
const CUCLILLAS = { ...DOBLADA, inclinar: 80, piernas: [[110, 13, 136, null], [110, 13, 136, null]] };   // (para llegar al suelo: las rodillas dobladas, y el tronco encima)
const BAJA = E.mezclar(DOBLADA, CUCLILLAS, .8);   // (recoger y dejar: así la mano llega de verdad a la cosa, y no la cosa a la mano)
const cacheSuelo = new Map();
function alSuelo(av, r, l){
  const k = [av.nombre, av.escala, JSON.stringify(av.medidas || {})].join('|'); if (!cacheSuelo.has(k)) { const q = E.armar(av, BAJA, { rumbo: 0, x: 0, y: 0 }); cacheSuelo.set(k, [q.mano[1][1] - q.cadera[1] + 2.5, Math.max(1.4, Math.min(3, q.mano[1][2]))]); }
  const [y, z] = cacheSuelo.get(k); return delSuelo(r, (l ? 1 : -1) * 1.8, y, z); }
const ida_y_vuelta = (t, a, b, c, d) => Math.min(tramo(t, a, b), 1 - tramo(t, c, d));

// VERTER (la botella o la tetera, en la mano derecha; el vaso o la taza, en la izquierda, en el punto «vaso»): se levanta, se
// inclina hacia el vaso —de costado y un poco hacia adelante—, con la boca siempre encima de él; cae el chorro, sube el
// nivel; se endereza y vuelve a «quieta». La mano va donde haga falta para que la boca quede sobre el vaso.
function verter(av, p, t, vaso, quieta, cosas = ['vaso', 'botella']){
  p = mano(av, p, 0, vaso); const r = E.armar(av, p), taza = cosas[0] === 'taza', inc = ida_y_vuelta(t, .1, .3, .76, .92), va = Math.min(1, inc * 1.6), lleno = cosas[1] === 'tetera' ? 112 : 108;
  p.botella = lleno * tramo(inc, .35, 1); p.vuelca = 72; const f = { botella: lleno, vuelca: 72 };
  const meta = sum(r.mano[0], ap(r.R0, sum([.3, 0, taza ? 3.6 : 4.4], por(E.bocaDe(cosas[1], f), -1)))), alza = [0, 0, 3 * Math.sin(Math.PI * va) * (1 - tramo(inc, .6, 1))];
  p = mano(av, p, 1, sum(sum(quieta, por(sum(meta, por(quieta, -1)), va)), alza));
  p.vierte = ida_y_vuelta(t, .31, .36, .7, .75); p.vaso = .88 * tramo(t, .37, .74); p.mano = cosas; p.manos = ['agarra', 'agarra']; return p; }

// cada gesto: postura de base, cuánto dura una vuelta, si se repite, y la pose a la fracción t (0…1) de la vuelta.
// (desde dónde sale: el verbo del motor que lo usa)
// (beber: el vaso, de la mesa —donde descansa entre trago y trago— a la boca; ahí se inclina —inc, en grados— hasta que el borde toca los labios.
// a: 0 en la mesa, 1 en la boca)
const BORDE = { vaso: [1.75, 2.8], taza: [2.2, 1.8] };
function sorbo(av, p, a, cosa, inc){
  p.bebe = inc * tramo(a, .55, 1); const r = E.armar(av, p), R = r.m.cabeza, t = p.bebe * Math.PI / 180, [ra, al] = BORDE[cosa], f = ap(r.Rh, [0, 1, 0]), n = Math.hypot(f[0], f[1]) || 1, lejos = ra * Math.cos(t) + al * Math.sin(t) + .3;
  const labio = sum(r.cabeza, ap(r.Rh, [0, R * .75, -R * .66])), arriba = sum(labio, [f[0] / n * lejos, f[1] / n * lejos, ra * Math.sin(t) - al * Math.cos(t)]), mesa = delSuelo(r, 1.5, 12, MESA + (cosa === 'taza' ? 1.7 : 2.3));
  p = mano(av, p, 1, sum(mesa, por(sum(arriba, por(mesa, -1)), a)), 1, true); return mano(av, p, 0, delSuelo(r, -5.5, 9.5, MESA + 1.2)); }
const GESTOS = {
  hablar: { postura: 'de_pie', vuelta: 2, repite: true, motor: 'hablar (dar_recado, charlar)', pose(av, t, x){
    let p = base('de_pie'); p.cabeza = [3 * Math.sin(t * 2 * Math.PI), x.mira + 2 + 4 * Math.sin(t * 6 * Math.PI)];
    const r = E.armar(av, p);
    p = mano(av, p, 1, delPecho(r, 4.2 + 1.2 * Math.sin(t * 2 * Math.PI), 7, -8.5 + 1.4 * Math.sin(t * 4 * Math.PI + 1)));
    p.manos = ['relajada', 'abierta']; p.cara = E.balbuceo(t * 2) + ':neutra'; return p; } },
  // (quien escucha: mira a quien habla, de vez en cuando asiente)
  escuchar: { postura: 'de_pie', vuelta: 3, repite: true, motor: 'escuchar (la otra, en hablar)', pose(av, t, x){
    const p = base('de_pie'); p.cabeza = [2 * Math.sin(t * 2 * Math.PI), x.mira + claves([[0, 0], [.55, 0], [.65, 12], [.75, 0], [.82, 9], [.9, 0], [1, 0]], t)]; p.cara = 'neutra'; return p; } },
  asentir: { postura: 'de_pie', vuelta: 1.2, motor: 'asentir (seguir)', pose(av, t){
    const p = base('de_pie'); p.cabeza = [0, claves([[0, 0], [.25, 18], [.5, -2], [.75, 14], [1, 0]], t)]; p.cara = 'neutra'; return p; } },
  negar: { postura: 'de_pie', vuelta: 1.4, motor: 'decir que no', pose(av, t){
    const p = base('de_pie'); p.cabeza = [claves([[0, 0], [.2, -24], [.45, 24], [.7, -18], [1, 0]], t), 4]; p.cara = 'pensativa'; return p; } },
  // (recoger y dejar en el suelo: inclinándose y doblando las rodillas)
  recoger: { postura: 'de_pie', vuelta: 3.2, motor: 'recoger (tomar)', pose(av, t){
    const ag = ida_y_vuelta(t, .05, .35, .62, .95);
    let p = E.mezclar(base('de_pie'), BAJA, ag);
    const r = E.armar(av, p), w = ida_y_vuelta(t, .15, .38, .55, .72), lleva = tramo(t, .55, .85);
    for (const l of [0, 1]) { p = mano(av, p, l, alSuelo(av, r, l), w); }
    if (t > .5) { const r2 = E.armar(av, p); for (const l of [0, 1]) p = mano(av, p, l, delPecho(r2, (l ? 1 : -1) * 1.8, 5.5, -7), lleva); }
    const f = cierra(t); p.mano = [null, t > .5 ? 'manzana' : null]; p.manos = [f, f]; if (t <= .5) p.posada = { cosa: 'manzana', l: 1, pose: enElSuelo(av) }; return p; } },
  dejar: { postura: 'de_pie', vuelta: 3.2, motor: 'dejar (poner)', pose(av, t){
    const ag = ida_y_vuelta(t, .05, .35, .62, .95);
    let p = E.mezclar(base('de_pie'), BAJA, ag);
    const r = E.armar(av, p), lleva = 1 - tramo(t, .05, .3), w = ida_y_vuelta(t, .2, .4, .55, .75);
    for (const l of [0, 1]) { p = mano(av, p, l, delPecho(r, (l ? 1 : -1) * 1.8, 5.5, -7), lleva); p = mano(av, p, l, alSuelo(av, r, l), w); }
    const f = cierra(1 - t); p.mano = [null, t < .5 ? 'manzana' : null]; p.manos = [f, f]; if (t >= .5) p.posada = { cosa: 'manzana', l: 1, pose: enElSuelo(av) };
    return p; } },
  // (entregar y recibir: las manos se juntan a medio camino entre las dos —lejos: de cuerpo a cuerpo; dz: cuánto más
  // alto tiene el pecho la otra—, y la cosa pasa de una a otra a la mitad, .55)
  entregar: { postura: 'de_pie', vuelta: 3, motor: 'entregar (dar)', pose(av, t, x){
    let p = base('de_pie'); p.cabeza = [0, x.mira + 10]; const r = E.armar(av, p), w = ida_y_vuelta(t, .1, .4, .65, .95);
    for (const l of [0, 1]) p = mano(av, p, l, delPecho(r, (l ? 1 : -1) * 1.4, 4 + (x.lejos / 2 - 4) * w, -6 + x.dz / 2 * w), Math.max(w, .6));
    p.mano = [null, t < .55 ? 'manzana' : null]; p.manos = t < .55 ? ['agarra', 'agarra'] : ['abierta', 'abierta']; p.cara = t > .55 ? 'feliz' : 'neutra'; return p; } },
  recibir: { postura: 'de_pie', vuelta: 3, motor: 'recibir', pose(av, t, x){
    let p = base('de_pie'); p.cabeza = [0, x.mira + 10]; const r = E.armar(av, p), w = ida_y_vuelta(t, .1, .4, .65, .95);
    for (const l of [0, 1]) p = mano(av, p, l, delPecho(r, (l ? 1 : -1) * 1.5, 4 + (x.lejos / 2 - 4) * w, -6 + x.dz / 2 * w), Math.max(w, tramo(t, .65, .95) * .6));
    p.mano = [null, t > .55 ? 'manzana' : null]; p.manos = t < .55 ? ['abierta', 'abierta'] : ['agarra', 'agarra']; p.cara = t > .55 ? 'feliz' : 'neutra'; return p; } },
  comer: { postura: 'sentada', vuelta: 2.6, repite: true, motor: 'comer', pose(av, t){
    let p = aLaMesa(av, base('sentada')); const a = ida_y_vuelta(t, .15, .45, .6, .9);
    p.cabeza = [0, 14 - 16 * a]; let r = E.armar(av, p);
    const plato = delSuelo(r, 0, 11, MESA + .2);   // (el plato en la mesa, delante)
    p = mano(av, p, 0, delSuelo(r, -5.5, 9.5, MESA + 1.2));   // (la otra mano, apoyada en la mesa)
    r = E.armar(av, p); const cu = sum(plato, [0, 0, 1.4]);
    p = mano(av, p, 1, sum(cu, por(sum(boca(r), por(cu, -1)), a)));
    p.mano = [null, 'cuchara']; p.manos = ['relajada', 'agarra']; p.cara = a > .9 ? 'hablando' : 'neutra';
    p.objetos = [{ cosa: 'mesa', en: [0, 21, 0], alto: MESA, plato: [0, -10], prof: [0, -13, MESA] }]; return p; } },
  beber: { postura: 'sentada', vuelta: 7, repite: true, motor: 'tomar té (merendar)', pose(av, t){
    let p = aLaMesa(av, base('sentada')); const a = ida_y_vuelta(t, .15, .33, .48, .66); p.cabeza = [0, 6 - 14 * a];
    p = sorbo(av, p, a, 'taza', 38); p.vaso = .85 - .1 * tramo(t, .33, .48); p.mano = [null, 'taza']; p.manos = ['relajada', 'agarra']; p.cara = a > .8 ? 'dormida' : 'neutra';
    p.objetos = [{ cosa: 'mesa', en: [0, 21, 0], alto: MESA, prof: [0, -13, MESA] }]; return p; } },
  leer: { postura: 'sentada', vuelta: 5, repite: true, motor: 'leer (pasar_la_pagina)', pose(av, t){
    let p = base('sentada'); p.cabeza = [0, 34]; p.inclinar = 8; const r = E.armar(av, p), pag = ida_y_vuelta(t, .7, .8, .85, .95);
    p = mano(av, p, 0, delPecho(r, -3, 10, -10.5)); p = mano(av, p, 1, delPecho(r, 3 - 4.4 * pag, 10.3 + 1.2 * Math.sin(pag * Math.PI), -10 + 1.5 * Math.sin(pag * Math.PI)));
    p.mano = [null, 'libro']; p.manos = ['agarra', pag > .1 ? 'abierta' : 'agarra']; p.cara = 'pensativa'; return p; } },
  pedir_perdon: { postura: 'de_pie', vuelta: 4, repite: true, motor: 'pedir_perdon', pose(av, t, x){
    let p = base('de_pie'); p.inclinar = 6; p.cabeza = [0, claves([[0, 22], [.6, 22], [.75, 6 + x.mira], [.9, 6 + x.mira], [1, 22]], t)]; const r = E.armar(av, p);
    for (const l of [0, 1]) p = mano(av, p, l, delPecho(r, (l ? 1 : -1) * .5, 4.5, -11));
    p.manos = ['relajada', 'relajada']; p.cara = t > .6 && t < .9 ? 'triste' : 'avergonzada'; return p; } },
  perdonar: { postura: 'de_pie', vuelta: 4, motor: 'perdonar', pose(av, t, x){
    let p = base('de_pie'); p.cabeza = [0, x.mira + claves([[0, 0], [.15, 18], [.35, 18], [.5, 2], [1, 2]], t)]; const r = E.armar(av, p), w = ida_y_vuelta(t, .55, .75, .9, 1);
    for (const l of [0, 1]) p = mano(av, p, l, delPecho(r, (l ? 1 : -1) * 1.6, Math.min(12, x.lejos / 2), -5 + x.dz / 2), w);
    p.manos = ['abierta', 'abierta']; p.cara = t > .45 ? 'feliz' : 'triste'; return p; } },
  // (en el banquito junto a la vaca, la ubre delante; las manos alternadas, arriba y abajo; el balde entre los pies se
  // va llenando —cuánto, lo dice leche()—, y al lado espera el otro)
  ordeñar: { postura: 'banquito', vuelta: 8, repite: true, motor: 'ordeñar', pose(av, t){
    const S = sitioOrdeñe(av);
    let p = { ...base('sentada'), inclinar: S.inc, cabeza: [0, S.nod], piernas: [[100, 22, 128, null], [100, 22, 128, null]], asiento: 'silla', ancla: 'pies' };
    const r = E.armar(av, p), fase = t * 16 * Math.PI, y = S.D - 1.6, yb = S.D - 3;
    for (const l of [0, 1]) p = mano(av, p, l, delSuelo(r, (l ? 1 : -1) * 2, y, 17.6 - 1.4 * Math.sin(fase + l * Math.PI)));
    p.manos = ['agarra', 'agarra'];
    // (la leche: de cada pezón —bajo la mano— al balde, con fuerza mientras esa mano baja apretando)
    const de = [0, 1].map(l => { const sn = Math.sin(fase + l * Math.PI); return [(l ? 1 : -1) * 2, y, 17.6 - 1.4 * sn - 2.2, Math.max(0, sn)]; });
    p.objetos = [{ cosa: 'vaca', en: [13, S.D, 0], antes: -4, ordeñe: { a: -13, b: -S.D } }, { cosa: 'balde', en: [0, yb, 0], lleno: t }, { cosa: 'balde', en: [9, 5, 0], lleno: 0 },
      { cosa: 'chorros', en: [0, 0, 0], de, balde: [0, yb], lleno: t, prof: [0, yb, 7] }];
    return p; } },
  // (barre andando: sólo los brazos, sobre lo que hagan las piernas; la paja va de un lado a otro en el suelo, delante)
  barrer: { postura: 'de_pie', vuelta: 1.6, repite: true, anda: true, motor: 'barrer', pose(av, t){
    // (el cuerpo acompaña: gira, y las manos llevan el palo de un lado al otro)
    let p = base('de_pie'); const xb = Math.sin(t * 2 * Math.PI); p.girar = 12 * xb; p.cabeza = [-4 * xb, 24]; p.inclinar = 8;
    let r = E.armar(av, p); const alto = Math.max(0, r.pecho[2] - 40); if (alto) { p.inclinar = 8 + Math.min(18, 4 * alto); p.cabeza[1] = 12; r = E.armar(av, p); }   // (quien es alto, se inclina: la escoba es la misma)
    const arriba = sum(r.cadera, ap(r.R0, [alto ? -4 : 0, 8, 0])); arriba[2] = Math.min(37, r.pecho[2] - 1); const abajo = delSuelo(r, 2 + 7 * xb, 14 + (alto ? 0 : 3), 0), u = sum(abajo, por(arriba, -1)), lu = Math.hypot(...u);   // (el palo mide lo que mide: una mano arriba, la otra más abajo, y la paja en el suelo)
    p = mano(av, p, 0, arriba, 1, true); p = mano(av, p, 1, sum(arriba, por(u, 12.5 / lu)), 1, true);
    p.mano = ['escoba', null]; p.manos = ['agarra', 'agarra']; return p; } },
  // (junto a la estufa: la cuchara de palo en círculos dentro de la olla; la otra mano en el asa; de vez en cuando prueba)
  revolver: { postura: 'de_pie', vuelta: 6, repite: true, motor: 'revolver (cocinar)', pose(av, t){
    let p = base('de_pie'); const al = 21, prueba = ida_y_vuelta(t, .74, .82, .9, .97);
    p.cabeza = [0, 26 - 30 * prueba]; p.inclinar = 6 - 4 * prueba;
    let r = E.armar(av, p); const olla = delSuelo(r, 0, 13, al), th = t * 4 * 2 * Math.PI;
    const giro = sum(olla, ap(r.R0, [2.2 * Math.cos(th), 2.2 * Math.sin(th), 11]));
    p = mano(av, p, 0, sum(olla, ap(r.R0, [-5.2, 0, 4.5])));
    r = E.armar(av, p); p = mano(av, p, 1, sum(giro, por(sum(boca(r), por(giro, -1)), prueba)));
    p.mano = [null, 'cucharon']; p.manos = ['agarra', 'agarra'];
    p.apunta = prueba < .3 ? [1.2 * Math.cos(th), 13 + 1.2 * Math.sin(th), al + 1.5] : null;
    p.cara = prueba > .5 ? 'pensativa' : t > .97 || t < .05 ? 'feliz' : 'neutra';
    p.objetos = [{ cosa: 'estufa', en: [0, 13, 0], giro: 90, alto: al, antes: -2 }];
    return p; } },
  // (de pie en el fregadero: el plato en la izquierda, sobre el agua; la derecha lo friega en círculos; cada tanto lo
  // da vuelta y lo enjuaga)
  fregar: { postura: 'de_pie', vuelta: 4, repite: true, motor: 'lavar_platos (fregar)', pose(av, t){
    let p = base('de_pie'); p.cabeza = [0, 26]; p.inclinar = 8; const al = 24;
    const r = E.armar(av, p), vuelta = ida_y_vuelta(t, .7, .78, .88, .96), th = t * 3 * 2 * Math.PI;
    const plato = delSuelo(r, -1.2, 10, al + 3 + 1.5 * vuelta);
    p = mano(av, p, 0, plato);
    p = mano(av, p, 1, delSuelo(r, 2.2 + 1.6 * Math.cos(th) * (1 - vuelta), 10 + 1.2 * Math.sin(th) * (1 - vuelta), al + 3.6 + 2 * vuelta));
    p.mano = ['plato', null]; p.manos = ['agarra', 'abierta']; p.cara = 'neutra';
    p.objetos = [{ cosa: 'fregadero', en: [0, 13, 0], alto: al, prof: [0, -5, al] }];
    return p; } },
  // (de pie a la mesa: las dos manos empujan la masa hacia adelante, la recogen, la doblan; el cuerpo acompaña)
  amasar: { postura: 'de_pie', vuelta: 1.6, repite: true, motor: 'amasar (hacer pan)', pose(av, t){
    const em = .5 - .5 * Math.cos(t * 2 * Math.PI);   // (0: la masa junta, cerca; 1: empujada, lejos)
    let p = base('de_pie'); p.inclinar = 10 + 10 * em; p.cabeza = [0, 22]; const r = E.armar(av, p);
    for (const l of [0, 1]) p = mano(av, p, l, delSuelo(r, (l ? 1 : -1) * (2.2 - .6 * em), 8.5 + 4 * em, MESA + 1.6));
    p.manos = ['abierta', 'abierta']; p.cara = 'neutra';
    p.objetos = [{ cosa: 'mesa', en: [0, 21, 0], alto: MESA, prof: [0, -13, MESA], masa: [0, 8.5 + 4 * em - 21 + .8, 1 + .35 * em] }];
    return p; } },
  // (sentada con la mantequera entre las rodillas: el palo arriba y abajo, con las dos manos)
  batir: { postura: 'sentada', vuelta: 1.2, repite: true, motor: 'batir_mantequilla', pose(av, t){
    let p = base('sentada'); p.inclinar = 8; p.cabeza = [0, 16]; const r = E.armar(av, p);
    const sube = .5 - .5 * Math.cos(t * 2 * Math.PI), alto = 17, palo = 4 + 6 * sube;
    for (const l of [0, 1]) p = mano(av, p, l, delSuelo(r, (l ? 1 : -1) * .9, 13, alto + palo + 2 + l * 1.6));
    p.manos = ['agarra', 'agarra']; p.cara = 'neutra';
    p.objetos = [{ cosa: 'mantequera', en: [0, 13, 0], alto, palo, prof: [0, -4, alto] }];
    return p; } },
  // (acostada en la cama, tapada hasta el pecho: respira —la frazada sube y baja—; de vez en cuando se acomoda; las z)
  dormir: { postura: 'de_pie', vuelta: 8, repite: true, motor: 'dormir (respirar_dormida, acomodarse)', pose(av, t){
    let p = { ...base('acostada'), inclinar: -90, cabeza: [0, -6], brazos: [[3, 3, 12], [3, 3, 12]], almohada: true }; const r0 = E.armar(av, p), CAMA = 14, se = ida_y_vuelta(t, .55, .62, .7, .78);
    p.alto = r0.cadera[2] + CAMA; p.cabeza = [14 * se, -6];
    const r = E.armar(av, p), base0 = [r.cadera[0], r.cadera[1], 0], ex = ap(r.R0, [1, 0, 0]), ey = ap(r.R0, [0, 1, 0]);
    const loc = q => { const d = sum(q, por(base0, -1)); return [d[0] * ex[0] + d[1] * ex[1], d[0] * ey[0] + d[1] * ey[1], q[2]]; };
    const cab = loc(r.cabeza), pecho = loc(r.pecho), pie = loc(r.punta[0]), resp = Math.sin(t * 2 * Math.PI * 3) * .35;
    p.cara = 'dormida';
    p.objetos = [{ cosa: 'cama', en: [0, (cab[1] + pie[1]) / 2, 0], largo: Math.abs(pie[1] - cab[1]) + 16, alto: CAMA, cabeza: Math.sign(cab[1] - pie[1]), prof: [0, 0, -120] },   // (la cama, antes que quien duerme en ella)
                 { cosa: 'frazada', en: [0, 0, 0], desde: pecho[1] + (pie[1] - pecho[1]) * .08, hasta: pie[1] + Math.sign(pie[1] - cab[1]) * 3, z: CAMA + r.m.fondo * 1.1 + resp, ancho: r.m.hombros * 1.25 + 2, prof: [0, 0, CAMA + 40] },
                 { cosa: 'zzz', en: [cab[0], cab[1], cab[2] + 6], t, prof: [0, 0, CAMA + 60] }];
    return p; } },
  // (llorar en la cama, de bruces: la cara hundida en los brazos cruzados, los hombros que se sacuden con cada sollozo; de a ratos, una pausa)
  llorar_en_la_cama: { postura: 'de_pie', vuelta: 6, repite: true, motor: 'llorar en la cama (echarse, sollozar)', pose(av, t){
    let p = E.posturaDe(av, 'boca_abajo'); const CAMA = 14, sol = Math.abs(Math.sin(t * 6 * Math.PI)) ** 2 * (1 - ida_y_vuelta(t, .6, .66, .8, .9));
    p.cabeza = [5, p.cabeza[1] + 26 + 3 * sol]; p.inclinar -= 2.2 * sol; p.alto += CAMA + .4 * sol; p.cara = 'llorando';
    const r = E.armar(av, p), b0 = [r.cadera[0], r.cadera[1], 0], ey = ap(r.R0, [0, 1, 0]), loc = q => { const d = sum(q, por(b0, -1)); return d[0] * ey[0] + d[1] * ey[1]; }, cab = loc(r.cabeza), pie = loc(r.punta[0]);
    p.objetos = [{ cosa: 'cama', en: [0, (cab + pie) / 2, 0], largo: Math.abs(pie - cab) + 16, alto: CAMA, cabeza: Math.sign(cab - pie), prof: [0, 0, -120] }]; return p; } },
  // (sentada junto a la ventana: el codo en el alféizar y el mentón en la mano, mirando afuera, hacia arriba; suspira y
  // ladea la cabeza; una nube de lo que imagina)
  soñar: { postura: 'sentada', vuelta: 6, repite: true, motor: 'sonar_despierta (soñar despierta)', pose(av, t){
    let p = base('sentada'); const la = ida_y_vuelta(t, .4, .5, .75, .85);
    p.inclinar = 12; p.cabeza = [-8 + 14 * la, -14]; const r = E.armar(av, p);
    p = mano(av, p, 1, sum(boca(r), [0, 0, -2.2])); p = mano(av, p, 0, delPecho(r, -1, 7, -12));
    p.manos = ['relajada', 'puño']; p.cara = t > .5 && t < .7 ? 'feliz' : 'pensativa';
    const cab = sum(r.cabeza, [0, 0, 0]), d = sum(cab, por([r.cadera[0], r.cadera[1], 0], -1)), ex = ap(r.R0, [1, 0, 0]), ey = ap(r.R0, [0, 1, 0]);
    p.objetos = [{ cosa: 'ventana', en: [0, 17, 0], prof: [0, 0, 0] },
                 { cosa: 'pensamiento', en: [d[0] * ex[0] + d[1] * ex[1] - 4, d[0] * ey[0] + d[1] * ey[1] + 2, cab[2] + 10], t, prof: [0, 0, 120] }];
    return p; } },
  // (en el corral, con la horqueta: saca heno del montón de al lado, lo levanta y lo tira al pesebre de las vacas, que
  // se va llenando; la izquierda arriba en el mango, la derecha más abajo)
  dar_de_comer: { postura: 'de_pie', vuelta: 3.2, repite: true, motor: 'dar_de_comer (los animales, con heno)', pose(av, t){
    const K = [[0, 0], [.28, 1], [.38, 1], [.55, 2], [.68, 3], [.8, 3], [1, 0]];   // (0 parada · 1 saca · 2 levanta · 3 tira)
    const at = (pos, k) => claves(K.map(([u, i]) => [u, pos[i]]), k);
    let p = base('de_pie'); p.inclinar = at([4, 24, 8, 14], t); p.cabeza = [at([0, -20, -6, 4], t), at([10, 26, 12, 16], t)]; p.girar = at([0, -22, -8, 10], t);
    const r = E.armar(av, p);
    // (la izquierda, atrás en la punta del mango, junto a la cadera; la derecha, adelante: baja para sacar, sube para tirar)
    const atras = at([delPecho(r, -2.5, 0, -14), delPecho(r, -3, 1, -11), delPecho(r, -2, -1, -15), delPecho(r, -1, -1, -16)], t);
    const adelante = at([delPecho(r, 1, 7, -12), delSuelo(r, -5, 8, 12), delPecho(r, -2, 9, -7), delPecho(r, 1.5, 10, -3)], t);
    p = mano(av, p, 0, atras); p = mano(av, p, 1, adelante);
    const cargada = t > .26 && t < .66, cae = t >= .64 && t < .86 ? (t - .64) / .22 : null;
    p.mano = [cargada ? 'horqueta_heno' : 'horqueta', null]; p.manos = ['agarra', 'agarra']; p.cara = 'neutra';
    p.objetos = [{ cosa: 'pesebre', en: [0, 19, 0], lleno: .7, cae, prof: [0, -4, 9] },
                 { cosa: 'heno', en: [-10, 9, 0], prof: [0, 0, 4] }];
    return p; } },
  // (agachada frente a la estufa: saca un tronco de la pila de al lado, la puerta se abre, lo mete y el fuego sube)
  avivar: { postura: 'de_pie', vuelta: 5, motor: 'avivar el fuego (poner un tronco)', pose(av, t){
    const ag = ida_y_vuelta(t, .03, .2, .8, .97), al = 21;
    let p = E.mezclar(base('de_pie'), base('agachada'), ag * .75);
    p.cabeza = [0, p.cabeza[1] + 10 * ag];
    const r = E.armar(av, p), P0 = r.mano[1];
    const pila = delSuelo(r, 9, 7, 3), alza = delSuelo(r, 4.5, 5, 9), puerta = delSuelo(r, 0, 11, al * .42), dentro = delSuelo(r, 0, 14.5, al * .42);
    const va = claves([[.1, P0], [.22, pila], [.3, pila], [.42, alza], [.55, puerta], [.63, dentro], [.7, puerta], [.82, alza]], t);
    p = mano(av, p, 1, va, ida_y_vuelta(t, .08, .2, .72, .86));
    p = mano(av, p, 0, delSuelo(r, -3, 4, al * .3), ida_y_vuelta(t, .1, .25, .75, .88) * .7);
    const lleva = t > .27 && t < .63;
    p.mano = [null, lleva ? 'tronco' : null]; p.manos = ['relajada', lleva ? 'agarra' : 'abierta'];
    p.cara = t > .66 ? 'feliz' : 'neutra';
    p.objetos = [{ cosa: 'estufa', en: [0, 18, 0], giro: 90, alto: al, antes: -2, abierta: ida_y_vuelta(t, .3, .42, .7, .8), aviva: tramo(t, .63, .78) },
                 { cosa: 'leña', en: [9, 7, 0], quedan: t < .27 ? 3 : 2, antes: -1 }];
    return p; } },
  // LOS QUEHACERES DE TODOS LOS DÍAS (los de Marilla y Matthew)
  // (sentada: las dos agujas se cruzan una y otra vez, con el tejido colgando)
  tejer: { postura: 'sentada', vuelta: 1.6, repite: true, motor: 'tejer', pose(av, t){
    let p = base('sentada'); p.inclinar = 6; p.cabeza = [0, 22]; const r = E.armar(av, p), a = Math.sin(t * 2 * Math.PI);
    p = mano(av, p, 0, delPecho(r, -2.5 + .5 * a, 8, -7 + .8 * a)); p = mano(av, p, 1, delPecho(r, 2.5 - .7 * a, 8.2, -7 - 1.1 * a));
    p.mano = ['tejido', null]; p.manos = ['agarra', 'agarra']; p.cara = 'neutra'; return p; } },
  // (sentado: se lleva la pipa a la boca, aspira, la baja a la rodilla y mira lejos)
  fumar_pipa: { postura: 'sentada', vuelta: 7, repite: true, motor: 'fumar_pipa', pose(av, t){
    let p = base('sentada'); const a = ida_y_vuelta(t, .08, .22, .5, .64); p.inclinar = -4; p.cabeza = [10 * tramo(t, .6, .8) * (1 - tramo(t, .88, 1)), 2 - 4 * a]; const r = E.armar(av, p), bj = delPecho(r, 4, 8, -9);
    p = mano(av, p, 1, sum(bj, por(sum(sum(boca(r), ap(r.Rh, [1, 3.6, -1])), por(bj, -1)), a))); p.mano = [null, 'pipa']; p.manos = ['relajada', 'agarra']; p.cara = t > .55 && t < .85 ? 'feliz' : 'neutra'; return p; } },
  // (el azadón: arriba, sobre el hombro; cae delante, y tira la tierra hacia uno)
  azadonar: { postura: 'de_pie', vuelta: 2.4, repite: true, motor: 'trabajar_el_campo', pose(av, t){
    const K = [[0, 0], [.34, 1], [.44, 1], [.6, 2], [.86, 3], [1, 0]], at = pos => claves(K.map(([u, i]) => [u, pos[i]]), t);
    const alta = Math.max(0, Math.min(1, ((av.escala || 1) - .7) / .3)), baja = at([.1, 0, 1, .8]), fl = baja * (14 + 22 * alta); let p = base('de_pie'); p.inclinar = at([20, 0, 40 + 22 * alta, 38 + 20 * alta]); p.cabeza = [0, at([14, 6, 2, 6])]; p.piernas = [[16 + fl, 5, 12 + 1.7 * fl, null], [-10 + fl, 5, 10 + 1.5 * fl, null]]; const r = E.armar(av, p), suelo = (y, x) => [delSuelo(r, -x, y - 7.3, 14), delSuelo(r, x, y, 10.2)], [a2, b2] = suelo(12, 1), [a3, b3] = suelo(8, 1);   // (el golpe y el tirón: la hoja, en la tierra, con cualquier estatura)
    p = mano(av, p, 0, at([delPecho(r, -1.5, 5, -11), delPecho(r, .5, 6, -4), a2, a3])); p = mano(av, p, 1, at([delPecho(r, 1.5, 9, -13), delPecho(r, 2, 8.5, 2), b2, b3]));
    p.mano = ['azada', null]; p.manos = ['agarra', 'agarra']; p.cara = 'neutra'; return p; } },
  // (el hacha arriba de la cabeza con las dos manos, cae, el leño se parte en dos; y otro leño)
  hachar: { postura: 'de_pie', vuelta: 3, repite: true, motor: 'partir_lena (hachazo)', pose(av, t){
    const K = [[0, 0], [.3, 1], [.42, 1], [.52, 2], [.68, 2], [1, 0]], at = pos => claves(K.map(([u, i]) => [u, pos[i]]), t);
    const alta = Math.max(0, Math.min(1, ((av.escala || 1) - .7) / .3)), fl = at([.1, 0, 1]) * (8 + 22 * alta); let p = base('de_pie'); p.inclinar = at([8, -6, 38 + 18 * alta]); p.cabeza = [0, at([22, 4, 4])]; p.piernas = [[8 + fl, 12, 12 + 1.7 * fl, null], [8 + fl, 12, 12 + 1.7 * fl, null]]; const r = E.armar(av, p);   // (el golpe: el filo llega al tronco, con cualquier estatura)
    p = mano(av, p, 0, at([delPecho(r, -1, 6, -11), delPecho(r, -.8, 5, 8), delSuelo(r, -.8, 2.5, 18.4)])); p = mano(av, p, 1, at([delPecho(r, 1.2, 8, -8), delPecho(r, .8, 2, 11.5), delSuelo(r, .8, 8.5, 15.4)]));
    p.mano = ['hacha', null]; p.manos = ['agarra', 'agarra']; p.cara = t > .4 && t < .6 ? 'triste' : 'neutra'; p.objetos = [{ cosa: 'tocon', en: [0, 21, 0], abre: t < .5 ? 0 : Math.min(1, (t - .5) / .12), prof: [0, 0, 4] }]; return p; } },
  // (de pie a la cerca —a 11, la tabla de arriba a CERCA de alto—: una mano sujeta la tabla, la otra martilla el clavo por arriba)
  clavar: { postura: 'de_pie', vuelta: 1.4, repite: true, motor: 'arreglar_cerca (clavar)', pose(av, t){
    let p = E.mezclar(base('de_pie'), base('agachada'), av.escala > .9 ? .3 : .12); const g = ida_y_vuelta(t, 0, .42, .5, .62); p.inclinar = 24 - 5 * g; p.cabeza = [6, 14]; const r = E.armar(av, p);
    p = mano(av, p, 0, delSuelo(r, -5.5, 11, CERCA + .6)); p = mano(av, p, 1, delSuelo(r, 2.6, 8 - 2 * g, CERCA + 2.4 + 11 * g)); p.mano = [null, 'martillo']; p.manos = ['agarra', 'agarra']; p.cara = 'neutra'; return p; } },
  // (acodado en la cerca, mirando los animales: los antebrazos sobre la tabla de arriba; se acomoda de a ratos)
  acodarse: { postura: 'de_pie', vuelta: 8, repite: true, motor: 'mirar_las_vacas', pose(av, t){
    let p = base('de_pie'); const g = Math.sin(t * 2 * Math.PI), alta = Math.max(0, E.armar(av, p).pecho[2] - 30); p.inclinar = Math.min(42, 14 + 2.2 * alta) + g; p.cabeza = [16 * g, -6 - Math.min(20, alta)]; p.piernas = [[2, 3, 4, null], [-12, 3, 16, null]]; const r = E.armar(av, p);
    p = mano(av, p, 0, delSuelo(r, -1.4, 13, CERCA + 1.2)); p = mano(av, p, 1, delSuelo(r, 1.6, 13.6, CERCA + 1.6)); p.manos = ['relajada', 'relajada']; p.cara = 'neutra'; return p; } },
  // (de rodillas junto a la cama, las manos juntas y la cabeza baja)
  rezar: { postura: 'de_pie', vuelta: 7, repite: true, motor: 'rezar', pose(av, t){
    let p = base('de_pie'); const g = Math.sin(t * 2 * Math.PI); p.piernas = [[4, 3, 94, -60], [4, 3, 94, -60]]; p.inclinar = 7 + g; p.cabeza = [0, 24 + 2 * g]; const r = E.armar(av, p);
    for (const l of [0, 1]) p = mano(av, p, l, delPecho(r, (l ? 1 : -1) * .9, 6.6, -2.2)); p.manos = ['palma', 'palma']; p.cara = 'dormida'; return p; } },
  // (sentada, sin hacer nada: las manos en la falda, y mira a un lado y a otro)
  descansar: { postura: 'sentada', vuelta: 9, repite: true, motor: 'descansar', pose(av, t){
    let p = base('sentada'); const g = Math.sin(t * 2 * Math.PI), m = claves([[0, 0], [.2, 0], [.32, 28], [.5, 28], [.62, -18], [.82, -18], [1, 0]], t); p.inclinar = 1 + g; p.cabeza = [m, 4 + 2 * g]; const r = E.armar(av, p);
    p = mano(av, p, 0, delSuelo(r, -1.6, 8, r.cadera[2] + 4.6)); p = mano(av, p, 1, delSuelo(r, 1.4, 8.6, r.cadera[2] + 5.6)); p.manos = ['relajada', 'relajada']; p.cara = 'neutra'; return p; } },
  // (anda por la huerta con la regadera: la inclina y el agua cae)
  regar: { postura: 'de_pie', vuelta: 4, repite: true, motor: 'regar', pose(av, t){
    let p = base('de_pie'); const g = Math.sin(t * 2 * Math.PI); p.girar = 14 * g; p.inclinar = 9; p.cabeza = [8 * g, 22]; const r = E.armar(av, p);
    p = mano(av, p, 1, delPecho(r, 3, 9, -8)); p = mano(av, p, 0, delPecho(r, -3.4, 3, -13)); p.mano = [null, 'regadera']; p.vuelca = 38; p.manos = ['relajada', 'agarra']; p.cara = 'neutra'; return p; } },
  // (de rodillas a la tina: las dos manos restriegan la ropa contra la tabla, arriba y abajo)
  lavar_ropa: { postura: 'de_pie', vuelta: 1.3, repite: true, motor: 'lavar_ropa', pose(av, t){
    let p = E.mezclar(base('de_pie'), base('agachada'), .8); const g = .5 - .5 * Math.cos(t * 2 * Math.PI); p.inclinar = (p.inclinar || 0) + 5 + 7 * g; p.cabeza = [0, 14]; const r = E.armar(av, p);
    for (const l of [0, 1]) p = mano(av, p, l, delSuelo(r, (l ? 1 : -1) * 1.8, 16 + 3 * g, 16.5 - 5 * g)); p.mano = [null, 'tela']; p.manos = ['agarra', 'agarra']; p.cara = 'neutra'; p.objetos = [{ cosa: 'tina', en: [0, 16, 0], giro: 90, prof: [0, 0, 2] }]; return p; } },
  // (de pie a la mesa: la plancha va y viene sobre la ropa; la otra mano la estira)
  planchar: { postura: 'de_pie', vuelta: 2.6, repite: true, motor: 'planchar', pose(av, t){
    let p = base('de_pie'); const g = Math.sin(t * 2 * Math.PI); p.inclinar = 12; p.cabeza = [6 * g, 24]; const r = E.armar(av, p);
    p = mano(av, p, 0, delSuelo(r, -6.5, 9, MESA + 1.4)); p = mano(av, p, 1, delSuelo(r, 2.5 + 3.6 * g, 10.5 + 1.2 * Math.cos(t * 2 * Math.PI), MESA + 4)); p.mano = ['tela', 'plancha']; p.manos = ['abierta', 'agarra']; p.cara = 'neutra';
    p.objetos = [{ cosa: 'mesa', en: [0, 21, 0], alto: MESA, prof: [0, -13, MESA] }]; return p; } },
  // (de pie a la mesa: pasa el paño en redondo, y después alisa el mantel con las dos manos, del medio hacia los lados)
  arreglar_la_mesa: { postura: 'de_pie', vuelta: 6, repite: true, motor: 'arreglar_la_mesa', pose(av, t){
    let p = base('de_pie'); const g = t * 6 * Math.PI, w = ida_y_vuelta(t, .5, .6, .92, 1), a = ida_y_vuelta(t, .62, .86, .92, 1); p.inclinar = 18; p.girar = 5 * Math.sin(g) * (1 - w); p.cabeza = [6 * Math.sin(g) * (1 - w), 22]; const r = E.armar(av, p), z = MESA + 3.2;
    const paño = [3 + 3.4 * Math.cos(g), 14.5 + 2 * Math.sin(g)], quieta = [-6, 12.5], lisa = l => [(l ? 1 : -1) * (2 + 6 * a), 15.5 - 1.5 * a];
    for (const l of [0, 1]) { const b = l ? paño : quieta, c = lisa(l); p = mano(av, p, l, delSuelo(r, b[0] + (c[0] - b[0]) * w, b[1] + (c[1] - b[1]) * w, z)); }
    p.mano = [null, 'tela']; p.manos = ['abierta', 'agarra']; p.cara = 'neutra'; p.objetos = [{ cosa: 'mesa', en: [0, 21, 0], alto: MESA, prof: [0, -13, MESA] }]; return p; } },
  // (de pie a la mesa: colar la leche —la derecha inclina el balde, la izquierda sostiene la jarra, con el paño en la boca—)
  colar: { postura: 'de_pie', vuelta: 5, repite: true, motor: 'colar_la_leche', pose(av, t){
    let p = base('de_pie'); const w = ida_y_vuelta(t, .08, .3, .72, .92); p.inclinar = 10; p.cabeza = [-3, 24]; const r = E.armar(av, p), y = 16;
    p = mano(av, p, 0, delSuelo(r, -3.4, y - 1, MESA + 5)); p = mano(av, p, 1, delSuelo(r, 2.4, 8.4, MESA + 13 + 2.6 * w)); p.vuelca = 62 * w; p.mano = [null, 'balde_leche']; p.manos = ['agarra', 'agarra']; p.cara = 'neutra';
    p.objetos = [{ cosa: 'mesa', en: [0, 21, 0], alto: MESA, prof: [0, -13, MESA] }, { cosa: 'jarra', en: [.6, y, MESA], prof: [0, y - 12, MESA + 6], ...(w > .75 ? { chorro: [1.4, -4.4, 12.5] } : {}) }]; return p; } },
  // (sentada: la tela en la falda, tomada con la izquierda; la aguja sube con el hilo y vuelve a entrar un poco más allá)
  coser: { postura: 'sentada', vuelta: 2.4, repite: true, motor: 'coser (remendar)', pose(av, t){
    let p = base('sentada'); p.cabeza = [0, 26]; p.inclinar = 10;
    let r = E.armar(av, p); const tela = delPecho(r, -1.6, 8.5, -11);
    p = mano(av, p, 0, tela); r = E.armar(av, p);
    const sube = Math.sin(Math.min(1, t / .8) * Math.PI), avance = (t % 1) * 1.2;
    p = mano(av, p, 1, sum(tela, ap(r.R0, [3 + avance + 4.5 * sube, -.5 - 1.5 * sube, .6 + 7 * sube])));
    p.mano = ['tela', 'aguja']; p.manos = ['agarra', 'agarra']; p.cara = 'pensativa';
    return p; } },
  // (servir: de pie, el vaso en la izquierda, apoyado en la mesa; la botella, en la derecha, se inclina de costado hasta que
  // la boca queda justo sobre el vaso; cae el chorro —pose.vierte— y el vaso se llena —pose.vaso, de 0 a 1—)
  servir: { postura: 'de_pie', vuelta: 4, repite: true, motor: 'servir (el cordial, el té)', pose(av, t){
    let p = base('de_pie'); p.cabeza = [0, 16]; p.inclinar = 11; const r = E.armar(av, p);
    p = verter(av, p, t, delSuelo(r, -3.5, 13, MESA + 2.4), delSuelo(r, 7, 10, MESA + 4));
    p.cara = t > .8 ? 'feliz' : 'neutra'; return p; } },
  // (tomar el cordial, sentada a la mesa: tres tragos largos —la cabeza bien atrás—, el vaso que se vacía; al final, lo
  // alarga al medio de la mesa para que se lo vuelvan a llenar)
  tomar_cordial: { postura: 'sentada', vuelta: 14, repite: true, motor: 'tomar el cordial (el vino de grosellas)', pose(av, t){
    let p = aLaMesa(av, base('sentada')); const a = Math.max(ida_y_vuelta(t, .06, .14, .28, .36), ida_y_vuelta(t, .56, .64, .78, .86)); p.cabeza = [0, 6 - 22 * a];
    p = sorbo(av, p, a, 'vaso', 62); p.vaso = .9 - .5 * tramo(t, .14, .28) - .34 * tramo(t, .64, .78); p.mano = [null, 'vaso']; p.manos = ['relajada', 'agarra']; p.cara = a > .6 ? 'dormida' : 'neutra';
    p.objetos = [{ cosa: 'mesa', en: [0, 21, 0], alto: MESA, prof: [0, -13, MESA] }]; return p; } },
  // (marearse: una mano a la frente, el cuerpo y la cabeza que se van de un lado al otro; de pie o sentada a la mesa)
  marearse: { postura: 'de_pie', vuelta: 3, repite: true, motor: 'marearse (sentirse mal)', pose(av, t){ return mareo(av, t, false); } },
  marearse_sentada: { postura: 'sentada', vuelta: 3, repite: true, motor: 'marearse (sentada a la mesa)', pose(av, t){ return mareo(av, t, true); } },
  // (llorar a la mesa: la cabeza gacha, las dos manos a la cara, los hombros que se sacuden con los sollozos)
  llorar_a_la_mesa: { postura: 'sentada', vuelta: 2.4, repite: true, motor: 'llorar (sollozar, a la mesa)', pose(av, t){
    let p = aLaMesa(av, base('sentada')); const sol = Math.abs(Math.sin(t * 3 * Math.PI)) ** 2;
    p.inclinar = 20 + 4 * sol; p.cabeza = [0, 26 + 3 * sol]; const r = E.armar(av, p);
    for (const l of [0, 1]) p = mano(av, p, l, sum(r.cabeza, ap(r.Rh, [(l ? 1 : -1) * r.m.cabeza * .45, r.m.cabeza * 1.15, -r.m.cabeza * .1])));
    p.manos = ['abierta', 'abierta']; p.cara = 'llorando';
    p.objetos = [{ cosa: 'mesa', en: [0, 21, 0], alto: MESA, prof: [0, -13, MESA] }]; return p; } },
  // (esperar nerviosa frente a la ventana: de pie, se retuerce las manos delante, se asoma; cada tanto se da vuelta a
  // mirar la puerta, y vuelve a la ventana)
  esperar_nerviosa: { postura: 'de_pie', vuelta: 5, repite: true, motor: 'esperar (nerviosa, mirando por la ventana)', pose(av, t){
    let p = base('de_pie'); const w = Math.sin(t * 4 * Math.PI), atras = ida_y_vuelta(t, .55, .63, .74, .82), asoma = ida_y_vuelta(t, .05, .2, .4, .5);
    p.inclinar = 3 + 5 * asoma; p.cabeza = [-55 * atras + 5 * Math.sin(t * 2 * Math.PI), 4 - 6 * asoma, 3 * w]; let r = E.armar(av, p);
    p = mano(av, p, 0, delPecho(r, -1.2 + .9 * w, 6.5, -10)); p = mano(av, p, 1, delPecho(r, 1.2 + .9 * w, 6.5, -10.5));   // (las manos juntas, retorciéndose)
    p.manos = ['agarra', 'agarra']; p.cara = 'pensativa';
    p.objetos = [{ cosa: 'ventana', en: [0, 14, 0], prof: [0, 0, 0] }]; return p; } },
  // (lo que hace mientras se pasea esperando: ver PASEO)
  // (algo no está donde debía: mira a un lado, al otro, al suelo; y se queda pensando, la mano en el mentón)
  buscar_con_la_vista: { postura: 'de_pie', vuelta: 3.2, motor: 'buscar con la vista', pose(av, t){
    let p = base('de_pie'); const g = claves([[0, 0], [.14, -46], [.26, -46], [.42, 48], [.54, 48], [.68, 8], [1, 8]], t), w = suave(tramo(t, .55, .72)) * (1 - suave(tramo(t, .93, 1)));
    p.cabeza = [g, claves([[0, 4], [.14, 16], [.42, 14], [.68, -6], [1, -4]], t), 6 * w]; p.girar = g * .28; p.brazos = [[8, 14, 26], [8, 14, 26]]; const r = E.armar(av, p);
    p = mano(av, p, 1, sum(boca(r), [0, 0, -2.4]), w); p.manos = ['relajada', w > .5 ? 'puño' : 'relajada']; p.cara = 'pensativa'; return p; } },
  otear: { postura: 'de_pie', vuelta: 3.2, repite: true, motor: 'otear por la ventana (la mano de visera)', pose(av, t){
    let p = base('de_pie'); const w = Math.sin(t * 2 * Math.PI), sube = .5 + .5 * Math.cos(t * 2 * Math.PI); p.inclinar = 9 + 2 * w; p.cabeza = [20 * w, -5, 5 * w]; const r = E.armar(av, p);
    p = mano(av, p, 1, sum(r.cabeza, ap(r.R0, [3.5, 8.5, 2.5 + .6 * sube]))); p = mano(av, p, 0, delPecho(r, -2, 7, -8)); p.manos = ['agarra', 'abierta']; p.cara = 'pensativa'; return p; } },
  arreglarse: { postura: 'de_pie', vuelta: 3.4, repite: true, motor: 'arreglarse (el vestido, el pelo)', pose(av, t){
    let p = base('de_pie'); const pelo = ida_y_vuelta(t, .5, .62, .86, .97), baja = Math.sin(tramo(t, .04, .5) * 4 * Math.PI - Math.PI / 2) * .5 + .5; p.cabeza = [-14 * pelo, 24 * (1 - pelo) + 4 * pelo, 9 * pelo]; p.inclinar = 6 * (1 - pelo); const r = E.armar(av, p);
    p = mano(av, p, 0, delSuelo(r, -5.5, 5.5, r.cadera[2] + 1 - 5 * baja)); const falda = delSuelo(r, 5.5, 5.5, r.cadera[2] + 1 - 5 * baja), arriba = sum(r.cabeza, ap(r.R0, [8, 2, -1 + 1.5 * Math.sin(t * 12 * Math.PI)]));
    p = mano(av, p, 1, sum(falda, por(sum(arriba, por(falda, -1)), suave(pelo)))); p.manos = ['abierta', 'abierta']; p.cara = 'pensativa'; return p; } },
  suspirar: { postura: 'de_pie', vuelta: 3, repite: true, motor: 'suspirar', pose(av, t){
    let p = base('de_pie'); const toma = suave(ida_y_vuelta(t, .05, .35, .42, .6)), cae = suave(ida_y_vuelta(t, .45, .65, .88, 1)); p.inclinar = -4 * toma + 7 * cae; p.cabeza = [0, -12 * toma + 15 * cae, 4 * cae]; const r = E.armar(av, p);
    p = mano(av, p, 1, delPecho(r, 1, 6.5, -4 - 3 * cae), .9); p.manos = ['relajada', 'abierta']; p.cara = 'pensativa'; return p; } },
  /* (la calesa y la cuerda) */
  subir_a_la_calesa: { postura: 'de_pie', vuelta: 3, motor: 'subir (a la calesa)', pose(av, t){
    const a = ida_y_vuelta(t, .08, .3, .6, .85), s = ida_y_vuelta(t, .25, .5, .6, .85); let p = base('de_pie'); p.inclinar = 14 * a; p.cabeza = [0, 8 * a - 6 * s]; p.piernas[1] = [62 * s, 4, 70 * s, null];
    const r = E.armar(av, p); p = mano(av, p, 0, delPecho(r, -3.6, 9, -1 + 3 * s), a); p = mano(av, p, 1, delPecho(r, 4, 9, 1 + 3 * s), a); p.manos = ['agarra', 'agarra']; p.cara = 'neutra'; return p; } },
  bajar_de_la_calesa: { postura: 'de_pie', vuelta: 3, motor: 'bajar (de la calesa)', pose(av, t){
    const a = 1 - tramo(t, .35, .6), s = 1 - tramo(t, .1, .4), q = ida_y_vuelta(t, .6, .72, .84, .97); let p = base('de_pie'); p.inclinar = 10 * a + 8 * q; p.cabeza = [0, 16 * a + 12 * q]; p.piernas[0] = [48 * s, 4, 56 * s, null];
    const r = E.armar(av, p); p = mano(av, p, 1, delPecho(r, 5.5, 7, 0), a); for (const l of [0, 1]) p = mano(av, p, l, delPecho(r, (l ? 1 : -1) * 3.6, 4.5, -11 - 2 * Math.sin(t * 40)), q); p.manos = ['relajada', a > .5 ? 'agarra' : 'relajada']; p.cara = 'neutra'; return p; } },
  enganchar: { postura: 'de_pie', vuelta: 4, repite: true, motor: 'enganchar (la calesa)', pose(av, t){
    const w = Math.sin(t * 2 * Math.PI), tira = ida_y_vuelta(t, .5, .62, .72, .85); let p = base('de_pie'); p.inclinar = 30 - 12 * tira; p.cabeza = [6 * w, 14]; p.girar = 5 * w;
    const r = E.armar(av, p); p = mano(av, p, 0, delPecho(r, -2.2 - .6 * w, 8, -7.5)); p = mano(av, p, 1, delPecho(r, 1.8 + 1.2 * w, 8 - 3 * tira, -6.5 + 2 * tira)); p.manos = ['agarra', 'agarra']; p.cara = 'pensativa'; return p; } },
  atar_la_cuerda: { postura: 'de_pie', vuelta: 6, motor: 'guiar (atar la cuerda)', pose(av, t){
    const pasa = ida_y_vuelta(t, .06, .22, .36, .48), nudo = tramo(t, .42, .52) * (1 - tramo(t, .9, 1)), w = Math.sin(t * 14 * Math.PI) * nudo; let p = base('de_pie'); p.inclinar = 14 * pasa + 8 * nudo; p.cabeza = [0, 4 + 10 * nudo];
    const r = E.armar(av, p); for (const l of [0, 1]) { const s = l ? 1 : -1; p = mano(av, p, l, delPecho(r, s * 5, 10.5, 1.5), pasa); p = mano(av, p, l, delPecho(r, s * (1.5 + .7 * w), 7.5, -5 + .8 * s * w), nudo); } p.manos = ['agarra', 'agarra']; p.cara = 'pensativa'; return p; } },
  soltar_la_cuerda: { postura: 'de_pie', vuelta: 4, motor: 'soltar la cuerda', pose(av, t){
    const nudo = ida_y_vuelta(t, .05, .2, .55, .65), saca = ida_y_vuelta(t, .55, .68, .75, .95), w = Math.sin(t * 16 * Math.PI) * nudo; let p = base('de_pie'); p.inclinar = 10 * Math.max(nudo, saca); p.cabeza = [0, 12 * nudo];
    const r = E.armar(av, p); for (const l of [0, 1]) { const s = l ? 1 : -1; p = mano(av, p, l, delPecho(r, s * (1.5 + .6 * w), 8, -4 + .8 * s * w), nudo); p = mano(av, p, l, delPecho(r, s * 5, 9.5, 1), saca); } p.manos = ['agarra', saca > .5 ? 'abierta' : 'agarra']; p.cara = 'neutra'; return p; } },
  dar_la_mano: { postura: 'de_pie', vuelta: 2, motor: 'tomar de la mano', pose(av, t){
    const w = tramo(t, .1, .45), b = tramo(t, .6, .95); let p = base('de_pie'); p.cabeza = [10 * w, 4]; p.inclinar = 6 * w * (1 - b); const r = E.armar(av, p); p = mano(av, p, 1, delPecho(r, 5, 9.5 - 4 * b, -9 - 3 * b), w); p.manos = ['relajada', 'agarra']; p.cara = 'feliz'; return p; } },
  soltar_la_mano: { postura: 'de_pie', vuelta: 1.4, motor: 'soltar (de la mano)', pose(av, t){
    const w = 1 - tramo(t, .25, .95); let p = base('de_pie'); p.cabeza = [10 * w, 4]; const r = E.armar(av, p); p = mano(av, p, 1, delPecho(r, 5, 5.5, -12), w); p.manos = ['relajada', 'abierta']; p.cara = 'neutra'; return p; } },
  mirar_la_puerta: { postura: 'de_pie', vuelta: 3, repite: true, motor: 'escuchar si alguien viene (mirando la puerta)', pose(av, t){
    let p = base('de_pie'); const o = suave(ida_y_vuelta(t, .1, .3, .7, .9)); p.inclinar = 3 + 7 * o; p.cabeza = [18 * o, 2, 12 * o]; const r = E.armar(av, p);
    p = mano(av, p, 0, delPecho(r, -1.4, 6.5, -7)); p = mano(av, p, 1, delPecho(r, 1.4, 6.5, -7.5)); p.manos = ['agarra', 'agarra']; p.cara = 'pensativa'; return p; } },
  /* (buscar la botella en el armario, en tres partes seguidas —la escena las dice por separado; «buscar_la_botella», las
     tres de una vez—: revisa las repisas que alcanza a ver, y no está; arrima el banquito y se sube; ahora la ve, la toma
     de la repisa de arriba, se baja y la trae al pecho. Ver BUSQUEDA) */
  buscar_en_las_repisas: { postura: 'de_pie', vuelta: 5.6, motor: 'buscar (en las repisas, y no está)', pose: (av, t) => busqueda(av, t * 5.6) },
  subirse_al_banquito: { postura: 'de_pie', vuelta: 5.4, motor: 'arrimar el banquito y subirse', pose: (av, t) => busqueda(av, 5.6 + t * 5.4) },
  buscar_arriba: { postura: 'de_pie', vuelta: 5.2, motor: 'sacar de la repisa de arriba, y bajarse', pose: (av, t) => busqueda(av, 11 + t * 5.2) },
  // (la puerta de adelante: la abre tirando de la hoja; ver ABRE)
  abrir_la_puerta: { postura: 'de_pie', vuelta: ABRE.dura, motor: 'abrir la puerta', pose: (av, t) => abriendo(av, t * ABRE.dura) },
  cerrar_la_puerta: { postura: 'de_pie', vuelta: ABRE.dura, motor: 'cerrar la puerta', pose: (av, t) => abriendo(av, (1 - t) * ABRE.dura) },
  buscar_la_botella: { postura: 'de_pie', vuelta: 16.2, motor: 'buscar la botella: en las repisas, y con el banquito, arriba', pose: (av, t) => busqueda(av, t * 16.2) },
  // (tomar de a un sorbo: la mano toma el vaso de la mesa, lo lleva a la boca, un sorbo, y lo deja donde estaba. Uno chico; un
  // trago largo, la cabeza atrás; y uno lento, mirando por encima del vaso, con los ojos que se le achican. Ver UN_SORBO)
  un_sorbo: { postura: 'sentada', vuelta: 4.6, motor: 'tomar un sorbo', pose: (av, t) => tomando(av, t, { sube: [.2, .4], baja: [.56, .76], cab: 12, inc: 45, queda: .74, cara: 'dormida', despues: 'feliz' }) },
  un_trago: { postura: 'sentada', vuelta: 5, motor: 'tomar un trago largo', pose: (av, t) => tomando(av, t, { sube: [.18, .34], baja: [.62, .8], cab: 22, inc: 62, queda: .45, cara: 'dormida', despues: 'neutra' }) },
  un_sorbo_lento: { postura: 'sentada', vuelta: 5.6, motor: 'tomar un sorbo, despacio (mareándose)', pose: (av, t) => tomando(av, t, { sube: [.17, .4], baja: [.62, .82], cab: 12, inc: 50, queda: .6, cara: 'neutra', despues: 'mareada', ladea: 3 }) },
  // (servirse, sentada a la mesa: el vaso en la izquierda, sobre la tabla; la botella en la derecha, que se inclina)
  servirse: { postura: 'sentada', vuelta: 5, motor: 'servirse un vaso (sentada)', pose(av, t){
    let p = aLaMesa(av, base('sentada')); p.cabeza = [0, 16]; const r = E.armar(av, p);
    p = verter(av, p, t, delSuelo(r, -3, 12, MESA + 2.4), delSuelo(r, 7, 12, MESA + 4)); p.cara = t > .8 ? 'feliz' : 'neutra';
    p.objetos = [{ cosa: 'mesa', en: [0, 21, 0], alto: MESA, prof: [0, -13, MESA] }]; return p; } },
  // (servir y alcanzar: de pie junto a la mesa, llena el vaso —como servir—, se lo alarga a la otra y deja la botella)
  servir_y_dar: { postura: 'de_pie', vuelta: 7, motor: 'servir un vaso y darlo', pose(av, t){
    if (t < .55) { const p = GESTOS.servir.pose(av, t / .55); p.cara = 'feliz'; return p; }
    let p = base('de_pie'); p.cabeza = [0, 8]; p.inclinar = 6; const r = E.armar(av, p), da = ida_y_vuelta(t, .55, .72, .85, 1);
    p = mano(av, p, 0, sum(delPecho(r, -2, 7, -10), por(sum(delPecho(r, -1, 17, -5), por(delPecho(r, -2, 7, -10), -1)), da)), Math.max(da, .2));
    p = mano(av, p, 1, delSuelo(r, 7, 10, MESA + 4), 1 - tramo(t, .6, .75));
    p.vaso = .88; p.mano = [t < .9 ? 'vaso' : null, t < .65 ? 'botella' : null]; p.manos = ['agarra', 'relajada']; p.cara = 'feliz'; return p; } },
  // (servir el té: como servir, con la tetera y la taza)
  servir_te: { postura: 'de_pie', vuelta: 7, motor: 'servir el té', pose(av, t){
    let p = base('de_pie'); p.cabeza = [0, 16]; p.inclinar = 11; const r = E.armar(av, p);
    t = t * 2 % 1;   // (una taza, y la otra)
    p = verter(av, p, t, delSuelo(r, -5, 13, MESA + 1.8), delSuelo(r, 8, 10, MESA + 4), ['taza', 'tetera']); p.cara = t > .8 ? 'feliz' : 'neutra'; return p; } },
  // (sacar algo de la alacena: las dos manos a la repisa, sobre el mueble; vuelve con el vaso en la derecha —o, si son
  // tazas, una en cada mano—, al pecho. 'manzana' y 'otra': lo que diga el motor, ver enMano)
  sacar_de_la_alacena: { postura: 'de_pie', vuelta: 3.2, motor: 'sacar de la alacena (un vaso, las tazas)', pose(av, t){
    let p = base('de_pie'); const up = ida_y_vuelta(t, .15, .36, .5, .85), tiene = t > .42; p.cabeza = [0, -20 * up + 6 * (1 - up)]; const r = E.armar(av, p), w = tiene ? 1 : tramo(t, .02, .17);
    for (const l of [0, 1]) { const x = l ? 1 : -1, pecho = delPecho(r, 3 * x, 7, -7), repisa = delSuelo(r, 4 * x, 10, r.pecho[2] + 13); p = mano(av, p, l, sum(pecho, por(sum(repisa, por(pecho, -1)), up)), w); }
    p.mano = tiene ? ['otra', 'manzana'] : [null, null]; p.manos = tiene ? ['agarra', 'agarra'] : t > .36 ? ['rodea', 'rodea'] : ['alcanza', 'alcanza']; p.vaso = 0; p.cara = 'neutra'; return p; } },
  // (dejar en la mesa lo que se trae: se inclina, lo apoya y retira las manos)
  poner_en_la_mesa: { postura: 'de_pie', vuelta: 3, motor: 'poner en la mesa (el vaso, las tazas)', pose(av, t){
    let p = base('de_pie'); const k = ida_y_vuelta(t, .1, .45, .65, 1), suelta = t > .55; p.inclinar = 12 * k; p.cabeza = [0, 14 * k]; const r = E.armar(av, p);
    for (const l of [0, 1]) { const x = l ? 1 : -1, pecho = delPecho(r, 3 * x, 7, -7), tabla = delSuelo(r, 3.5 * x, 13, MESA + 2.4); p = mano(av, p, l, sum(pecho, por(sum(tabla, por(pecho, -1)), Math.min(1, k * 1.05))), suelta ? k : 1); }
    p.mano = suelta ? [null, null] : ['otra', 'manzana']; p.manos = suelta ? ['relajada', 'relajada'] : ['agarra', 'agarra']; p.vaso = 0; p.cara = 'neutra'; return p; } },
  // (conversar sentada a la mesa: una mano apoyada, la otra que acompaña lo que dice; la cabeza que asiente)
  conversar_sentada: { postura: 'sentada', vuelta: 4, repite: true, motor: 'conversar (sentada a la mesa)', pose(av, t){
    let p = aLaMesa(av, base('sentada')); const g = ida_y_vuelta(t, .1, .25, .45, .6), n = Math.sin(t * 4 * Math.PI);
    p.cabeza = [6 * Math.sin(t * 2 * Math.PI), 6 + 4 * n]; const r = E.armar(av, p);
    p = mano(av, p, 0, delSuelo(r, -5.5, 9.5, MESA + 1.2)); p = mano(av, p, 1, sum(delSuelo(r, 4, 9, MESA + 1.2), ap(r.R0, [2 * g, 3 * g, 8 * g])));
    p.manos = ['relajada', g > .3 ? 'abierta' : 'relajada']; p.cara = t > .5 && t < .7 ? 'feliz' : 'neutra';
    p.objetos = [{ cosa: 'mesa', en: [0, 21, 0], alto: MESA, prof: [0, -13, MESA] }]; return p; } },
  // (mareada en el sofá: sentada, sin mesa, la mano en la frente, se balancea)
  // (no hace siempre lo mismo: la mano en la frente; la baja a la falda y echa la cabeza atrás, con los ojos cerrados; mira a quien la cuida; se lleva
  // la mano a la guata; y otra vez a la frente)
  mareada_en_el_sofa: { postura: 'sentada', vuelta: 19, repite: true, motor: 'descansar en el sofá (mareada)', pose(av, t){
    let p = base('sentada'); const u = t * 2 * Math.PI, c = L => claves(L, t); p.ladear = 4 * Math.sin(u * 2) + 2 * Math.sin(u * 5 + 1); p.inclinar = c([[0, 3], [.24, 4], [.33, -5], [.5, -5], [.6, 2], [.72, 8], [.84, 7], [1, 3]]);
    p.cabeza = c([[0, [0, 10, 5]], [.12, [4, 14, -4]], [.24, [-2, 9, 5]], [.34, [-6, -12, 9]], [.5, [-4, -10, 7]], [.58, [10, 4, -3]], [.68, [14, 6, 3]], [.76, [2, 18, -4]], [.86, [0, 15, 3]], [1, [0, 10, 5]]]);
    const r = E.armar(av, p), frente = sum(r.cabeza, ap(r.Rh, SIEN(r))), falda = delSuelo(r, 3, 6.5, r.cadera[2] + 3.4), guata = delPecho(r, 1, 4.6, -6.5), L3 = [[0, frente], [.24, frente], [.33, falda], [.64, falda], [.72, guata], [.86, guata], [.95, frente], [1, frente]];
    p = mano(av, p, 1, claves(L3, t), 1, true); p = mano(av, p, 0, delSuelo(r, -8, 2, r.cadera[2] - 2));
    p.manos = ['relajada', t < .27 || t > .9 ? 'abierta' : 'relajada']; p.cara = t > .33 && t < .52 ? 'dormida' : 'mareada'; return p; } },
  // (acudir: inclinada sobre la otra —sentada—, una mano hacia su hombro, la otra abierta, preocupada)
  acudir_preocupada: { postura: 'de_pie', vuelta: 4, repite: true, motor: 'acudir (preocupada)', pose(av, t){
    let p = base('de_pie'); const w = Math.sin(t * 2 * Math.PI); p.inclinar = 16 + 2 * w; p.cabeza = [0, 18]; const r = E.armar(av, p);
    p = mano(av, p, 1, delPecho(r, 3, 15, -12 + w)); p = mano(av, p, 0, delPecho(r, -6, 10, -8), .6);
    p.manos = ['abierta', 'abierta']; p.cara = 'preocupada'; return p; } },
  // (cuidarla: de rodillas ante ella —sentada—, sin meterse en sus piernas: una mano en su rodilla, que de a ratos le da unas palmaditas; la otra, en la
  // falda propia; se arrima a mirarle la cara; se lleva la mano al pecho, preocupada; y vuelve)
  cuidar_de_rodillas: { postura: 'de_pie', vuelta: 16, repite: true, motor: 'cuidar (de rodillas, junto a quien está sentada)', pose(av, t){
    let p = base('de_pie'); const u = t * 2 * Math.PI, c = L => claves(L, t); p.piernas = [[4, 3, 94, -60], [4, 3, 94, -60]]; p.corrido = [0, -8];
    p.inclinar = 5 + c([[0, 0], [.2, 0], [.32, 9], [.5, 9], [.6, 0], [1, 0]]) + .6 * Math.sin(u * 3); p.cabeza = sum(c([[0, [0, -2, 3]], [.2, [0, -2, -3]], [.32, [3, -8, -7]], [.5, [3, -8, -5]], [.62, [-8, 8, 4]], [.74, [-6, 10, 5]], [.84, [0, -2, 0]], [1, [0, -2, 3]]]), [1.2 * Math.sin(u * 2), 0, 0]);
    const r = E.armar(av, p), palma = t > .06 && t < .22 || t > .88 && t < .97 ? 1.3 * Math.abs(Math.sin(t * 50)) : 0;
    p = mano(av, p, 0, delSuelo(r, -3, 10.5, 17.3 + palma), 1, true);
    const falda = delSuelo(r, 2.6, 4.6, r.cadera[2] - 1.5), pecho = delPecho(r, .6, 4.4, -2.5); p = mano(av, p, 1, claves([[0, falda], [.54, falda], [.63, pecho], [.78, pecho], [.86, falda], [1, falda]], t), 1, true);
    p.manos = ['relajada', t > .58 && t < .82 ? 'abierta' : 'relajada']; p.cara = 'preocupada'; return p; } },
  // (llevarla del brazo: a la izquierda de la otra, un brazo por su espalda, la otra mano en la suya; caminan juntas, despacio.
  // Y la otra parte: la que se deja llevar, la mano en la frente, apoyada en ella. Paradas, se balancean; andando: delBrazo)
  llevar_del_brazo: { postura: 'de_pie', vuelta: 3, repite: true, anda: true, motor: 'llevar del brazo (a quien está mareada)', pose(av, t){ return delBrazo(av, av, 'lleva', null, t); } },
  dejarse_llevar: { postura: 'de_pie', vuelta: 3, repite: true, anda: true, motor: 'dejarse llevar del brazo (mareada)', pose(av, t){ return delBrazo(av, av, 'va', null, t); } },
  // (ayudarla a sentarse: las dos a la vez, ver SENTARLA)
  ayudar_a_sentarse: { postura: 'de_pie', vuelta: 3.4, motor: 'ayudar a sentarse (a quien está mareada)', pose: (av, t) => sentarla(av, av, 'ayuda', t).pose },
  sentarse_ayudada: { postura: 'sentada', vuelta: 3.4, motor: 'sentarse, con ayuda (mareada)', pose: (av, t) => sentarla(av, av, 'sienta', t).pose },
  // (mirar desde la puerta: en el umbral, una mano en el marco; cada tanto levanta la otra, despidiéndose)
  mirar_desde_la_puerta: { postura: 'de_pie', vuelta: 6, repite: true, motor: 'mirar desde la puerta (a alguien que se va)', pose(av, t){
    let p = base('de_pie'); p.cabeza = [0, 2]; const r = E.armar(av, p), sube = ida_y_vuelta(t, .45, .55, .8, .9);
    p = mano(av, p, 0, delPecho(r, -12, 2, -1)); p = mano(av, p, 1, sum(delPecho(r, 6, 6, 10), ap(r.R0, [2 * Math.sin(t * 6 * Math.PI) * sube, 0, 0])), sube);
    p.manos = ['abierta', 'abierta']; p.cara = 'triste'; return p; } },
  // (mirar irse a alguien: una mano en el pecho; cada tanto levanta la otra, despidiéndose)
  // (cambiarse de vestido: lo toma de la cama y se lo mide, colgando de las dos manos, por delante del que lleva puesto)
  medirse_el_vestido: { postura: 'de_pie', vuelta: 4, motor: 'medirse_el_vestido', pose(av, t){
    let p = base('de_pie'); const baja = ida_y_vuelta(t, .02, .16, .22, .4), sube = suave(tramo(t, .22, .42)), w = Math.sin(tramo(t, .45, 1) * 3 * Math.PI) * ida_y_vuelta(t, .45, .55, .9, 1);
    p.inclinar = 34 * baja; p.girar = 7 * w; p.cabeza = [6 * w, 10 + 20 * sube - 6 * baja, 5 * w]; const r = E.armar(av, p);
    for (const l of [0, 1]) { const s = l ? 1 : -1, a = delSuelo(r, 3 * s, 15, 17), b = delPecho(r, 4.6 * s, 5.6, 1.5); p = mano(av, p, l, sum(por(a, 1 - sube), por(b, sube)), Math.max(baja, sube)); }
    p.mano = [null, t > .18 ? 'vestido' : null]; p.manos = ['agarra', 'agarra']; p.cara = t > .5 ? 'feliz' : 'neutra'; return p; } },
  // (el sombrero: lo toma del ala, lo levanta, lo baja delante del pecho y lo cuelga en la clavija; ponérselo es lo mismo, al revés)
  sacarse_el_sombrero: { postura: 'de_pie', vuelta: 3.4, motor: 'sacarse_el_sombrero', pose: (av, t) => conSombrero(av, t, false) },
  ponerse_el_sombrero: { postura: 'de_pie', vuelta: 3.4, motor: 'ponerse_el_sombrero', pose: (av, t) => conSombrero(av, 1 - t, true) },
  // (ya con él puesto: una vuelta entera, los brazos un poco abiertos; y se mira la falda)
  lucir_el_vestido: { postura: 'de_pie', vuelta: 4, motor: 'lucir_el_vestido', pose(av, t){
    let p = base('de_pie'); const u = tramo(t, .06, .62), w = ida_y_vuelta(t, .02, .14, .56, .68), m = ida_y_vuelta(t, .68, .78, .92, 1), q = Math.sin(u * 8 * Math.PI) * w;
    p.vuelta = 360 * suave(u); p.brazos = [[8, 12 + 24 * w, 16], [8, 12 + 24 * w, 16]]; p.piernas = [[7 * q, 4, 8 + 7 * Math.abs(q), null], [-7 * q, 4, 8 + 7 * Math.abs(q), null]]; p.cabeza = [14 * m, 26 * m - 5 * w, 4 * w]; p.girar = 9 * m; p.cara = 'feliz'; return p; } },
  mirar_irse: { postura: 'de_pie', vuelta: 6, repite: true, motor: 'mirar irse (a alguien, desde donde se separaron)', pose(av, t){
    let p = base('de_pie'); p.cabeza = [0, 2]; const r = E.armar(av, p), sube = ida_y_vuelta(t, .45, .55, .8, .9);
    p = mano(av, p, 0, delPecho(r, -1, 6.5, -2)); p = mano(av, p, 1, sum(delPecho(r, 6, 6, 10), ap(r.R0, [2 * Math.sin(t * 6 * Math.PI) * sube, 0, 0])), sube);
    p.manos = ['abierta', 'abierta']; p.cara = 'triste'; return p; } },
};
/* PASEARSE ESPERANDO: no es ir y volver por la misma raya. Un recorrido: adónde va —en: [hacia adentro de la pieza, al costado], desde la
   ventana—, a qué paso, y qué hace ahí y cuánto; sin nada que hacer, apenas se detiene o sigue de largo. manos: se las
   retuerce mientras camina; ojo: se va, pero sigue mirando la ventana. Lo usan la escena 3D y la 2D.
   paseo({ donde: [u, v] → punto, camino: (a, b) → puntos hasta b, v: px por segundo }) → f(t) = { p, d: hacia dónde va, anda, gesto, mira, manos, ojo } */
const PASEO = [{ en: [0, 0], hace: 'esperar_nerviosa', mira: 'ventana', dura: 3.3 }, { en: [.46, .1], paso: 1, ojo: true, dura: .35 }, { en: [.3, -.32], paso: .8, manos: true, hace: 'arreglarse', dura: 3.2 },
  { en: [.03, .14], paso: 1.3, hace: 'otear', mira: 'ventana', dura: 2.5 }, { en: [.4, .13], paso: .85, manos: true, dura: 0 }, { en: [.6, 0], paso: .75, manos: true, hace: 'suspirar', dura: 2.6 },
  { en: [.42, -.24], paso: .9, hace: 'mirar_la_puerta', mira: 'puerta', dura: 2 }, { en: [.24, .05], paso: .9, dura: .6 }, { en: [0, 0], paso: 1.35, hace: 'otear', mira: 'ventana', dura: 1.7 },
  { en: [.2, -.08], paso: .8, ojo: true, dura: .25 }, { en: [0, -.05], paso: 1.4, hace: 'esperar_nerviosa', mira: 'ventana', dura: 4.2 }, { en: [.4, -.3], paso: 1, manos: true, dura: 0 },
  { en: [.58, .1], paso: .9, manos: true, dura: .8 }, { en: [.35, .14], paso: .75, ojo: true, hace: 'suspirar', dura: 1.9 }];
const GIRO = .32, ARRANCA = .3;   // (lo que tarda en darse vuelta antes de partir; en tomar el paso, y en frenar)
function paseo({ donde, camino, v }){
  const T = []; let t = 0;
  PASEO.forEach((x, i) => { const s = PASEO[(i + 1) % PASEO.length], a = donde(x.en), b = donde(s.en), L = [a, ...camino(a, b)], ds = L.slice(1).map((q, k) => Math.hypot(q[0] - L[k][0], q[1] - L[k][1])), largo = ds.reduce((m, d) => m + d, 0);
    if (x.dura) { T.push({ t0: t, t1: t += x.dura, p: a, x }); T.push({ t0: t, t1: t += GIRO, p: a, x: {}, d: [L[1][0] - a[0], L[1][1] - a[1]] }); }
    const vel = v * (s.paso || 1), r = Math.min(ARRANCA, largo / vel / 2), r0 = x.dura ? r : 0, r1 = s.dura ? r : 0, dt = largo / vel + (r0 + r1) / 2; T.push({ t0: t, t1: t += dt, L, ds, vel, r0, r1, largo, x: s }); });
  return s => { s = Math.max(0, s) % t; const q = T.find(q => s < q.t1) || T[T.length - 1], u = s - q.t0; if (!q.L) return { p: q.p, d: q.d || null, anda: false, gesto: q.x.hace || null, mira: q.x.mira || null };
    const D = q.t1 - q.t0, z = D - u; let m = u < q.r0 ? q.vel * u * u / (2 * q.r0) : z < q.r1 ? q.largo - q.vel * z * z / (2 * q.r1) : q.vel * (u - q.r0 / 2), k = 0; m = Math.max(0, Math.min(q.largo, m)); while (k < q.ds.length - 1 && m > q.ds[k]) m -= q.ds[k++];
    const [a, b] = [q.L[k], q.L[k + 1]], f = Math.min(1, m / (q.ds[k] || 1)); return { p: [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], d: [b[0] - a[0], b[1] - a[1]], anda: true, manos: !!q.x.manos, ojo: !!q.x.ojo, k: u }; }; }
// (cómo camina: las manos juntas, retorciéndoselas; la cabeza, vuelta hacia la ventana —giro: cuánto le queda a un lado, en grados—)
function dePaseo(av, p, { manos, ojo }, t, giro){
  if (manos) { const r = E.armar(av, p), w = Math.sin(t * 5); p = mano(av, p, 0, delPecho(r, -1.2 + .8 * w, 6.5, -9.5)); p = mano(av, p, 1, delPecho(r, 1.2 + .8 * w, 6.5, -10)); p.manos = ['agarra', 'agarra']; p.cabeza = [(p.cabeza?.[0] || 0) + 5 * Math.sin(t * .9), (p.cabeza?.[1] || 0) + 9, p.cabeza?.[2] || 0]; }
  if (ojo) p.cabeza = [Math.max(-62, Math.min(62, giro)), 2, 0]; return p; }
// (el armario del cuarto de estar —«the sitting-room closet»—, como lo trae el gesto de buscar)
const ARMARIO = { cosa: 'caja', puertas: true, a: 30, b: 12, alto: 56, color: '#7a5236', tapa: '#8e6544' };
/* DEL BRAZO: dos que caminan juntas, la que lleva a la izquierda de la mareada, a JUNTAS de cuerpo a cuerpo, las dos con el
   mismo rumbo y el mismo paso. papel: 'lleva' o 'va'; o: la otra; fase: la del paso, o null si están paradas (t: el
   vaivén). Las manos van a donde está de verdad la otra: su espalda, su mano. */
const SIEN = r => [r.m.cabeza * .74, r.m.cabeza * .72, r.m.cabeza * .8];   // (la mano de quien está mareada: a la sien, que no le tape la cara)
const JUNTAS = 13.5, hechasDB = new Map();
function delBrazo(av, o, papel, fase, t = 0){
  const q = fase == null ? null : Math.round(fase * 24) % 24 / 24, k = [av.nombre, av.escala, JSON.stringify(av.medidas || 0), o.nombre, o.escala, JSON.stringify(o.medidas || 0), papel, q, q == null ? t.toFixed(3) : ''].join('|');
  if (hechasDB.has(k)) return JSON.parse(JSON.stringify(hechasDB.get(k)));
  const lleva = papel === 'lleva' ? av : o, va = papel === 'lleva' ? o : av, w = q == null ? Math.sin(t * 2 * Math.PI) : Math.sin(q * 2 * Math.PI);
  let p = q == null ? base('de_pie') : E.andar(va, q, 'caminar', 'mareada'); p.ladear = 1 + 3 * w; p.cabeza = [-6, 14, 3 + 4 * w]; p.inclinar = 5;
  let r = E.armar(va, p); const mia = delPecho(r, -6.5, 9, -8);
  if (papel === 'va') { p = mano(va, p, 0, mia); p = mano(va, p, 1, sum(r.cabeza, ap(r.Rh, SIEN(r)))); p.manos = ['agarra', 'abierta']; p.cara = 'mareada'; }
  else { const pasa = x => { const d = ap(r.R0, [1, 0, 0]); return sum(x, por(d, JUNTAS)); }, cintura = pasa(delPecho(r, 1.5, -r.m.fondo - 1.2, -6)), brazo = pasa(sum(mia, ap(r.R0, [-1.5, 0, 1.6])));   // (la otra está a su derecha)
    p = q == null ? base('de_pie') : E.andar(lleva, q, 'caminar', 'mareada'); p.ladear = 0; p.inclinar = 5; p.cabeza = [22, 7, 0]; p = mano(lleva, p, 1, cintura); p = mano(lleva, p, 0, brazo, 1, true); p.manos = ['agarra', 'abierta']; p.cara = 'preocupada'; }
  hechasDB.set(k, p); return JSON.parse(JSON.stringify(p)); }
/* SENTARLA: ayudar a sentarse a quien está mareada, las dos a la vez (k: de 0 a 1; al revés, ayudarla a pararse). Empiezan
   del brazo, de espaldas al asiento. La mareada retrocede hasta tocarlo, se apoya con las rodillas y baja despacio, los pies quietos;
   la otra no se mueve de donde está: se gira hacia ella, le toma las dos manos y se va inclinando hasta que queda sentada.
   Devuelve la pose y en: dónde va la cadera, desde el asiento —la cadera de la sentada—: [a su derecha, adelante], las dos con el
   rumbo de la que se sienta. desde: dónde está la mareada al empezar. AYUDANTE: dónde queda la que ayuda */
const DE_PIE_ANTE = 10.1, DESDE = [0, 21], AYUDANTE = [-7, 26], hechasS = new Map();
function sentarla(av, o, papel, k, desde = DESDE){
  k = Math.round(Math.max(0, Math.min(1, k)) * 60) / 60; desde = desde.map(v => Math.round(v * 2) / 2); const id = [av.nombre, av.escala, JSON.stringify(av.medidas || 0), o.nombre, o.escala, JSON.stringify(o.medidas || 0), papel, k, desde].join('|');
  if (hechasS.has(id)) return JSON.parse(JSON.stringify(hechasS.get(id)));
  const va = papel === 'sienta' ? av : o, ay = papel === 'sienta' ? o : av, R0 = E.armar(va, base('de_pie')).R0, F = q => ap(R0, q), aF = q => [0, 1, 2].map(i => { const e = F([+(i === 0), +(i === 1), +(i === 2)]); return q[0] * e[0] + q[1] * e[1] + q[2] * e[2]; });
  // (la mareada: hacia atrás en dos pasos cortos; después, sentarse, con los pies donde están)
  const atras = suave(tramo(k, 0, .3)), baja = tramo(k, .3, .86), q0 = delBrazo(va, ay, 'va', null, 0), dur = E.TRANSICIONES.sentarse.dur;
  const T = E.transicion(va, 'sentarse', baja * dur, { dir: 4 }), y0 = aF([T.x, T.y, 0]); let p = baja > 0 ? T.pose : base('de_pie'), en;
  if (baja > 0) en = [y0[0], DE_PIE_ANTE + y0[1]];
  else { en = [desde[0] * (1 - atras), desde[1] + (DE_PIE_ANTE - desde[1]) * atras]; const paso = E.andar(va, (1 - k / .3 * .999) % 1, 'caminar', 'mareada'), w = Math.sin(Math.min(1, k / .3) * Math.PI) * .55; p = E.mezclar(p, paso, w); p.ancla = 'pies'; if (k > .15) { p.ancla = 'cadera'; en[1] -= 1.2; } }
  delete p.asiento; delete p.asientoEn; const mia = [0, 1].map(l => p.brazos[l].slice()); p.cabeza = [q0.cabeza[0] * (1 - tramo(k, .1, .3)), 14 + 4 * Math.sin(k * 6), 3 * (1 - k)]; p.ladear = 1 - k;
  const r = E.armar(va, p), manosV = [delPecho(r, -5, 10.5, -8 + 1.5 * baja), delPecho(r, 5, 10.5, -8 + 1.5 * baja)];   // (sus dos manos, por delante, en las de la otra)
  const toma = suave(tramo(k, .1, .28)), suelta = suave(tramo(k, .88, 1)), frente = sum(r.cabeza, ap(r.Rh, SIEN(r))), falda = [delSuelo(r, -8, 2, r.cadera[2] - 2), frente], mia0 = delPecho(r, -6.5, 9, -8), entre = (a, b, w) => sum(a, por(sum(b, por(a, -1)), w));
  const mv = [entre(entre(mia0, manosV[0], toma), falda[0], suelta), entre(entre(frente, manosV[1], toma), falda[1], suelta)];
  if (papel === 'sienta') { for (const l of [0, 1]) p = mano(va, p, l, mv[l]); p.manos = ['agarra', k < .1 || k > .92 ? 'abierta' : 'agarra']; p.cara = 'mareada'; const S = { pose: p, en }; hechasS.set(id, S); return JSON.parse(JSON.stringify(S)); }
  // (la que ayuda: donde estaba, a su lado; gira hacia ella, sin soltarla, y se inclina con ella)
  const gira = suave(tramo(k, .02, .32)), ini = [desde[0] - JUNTAS, desde[1]], enA = [ini[0] + (AYUDANTE[0] - ini[0]) * gira, ini[1] + (AYUDANTE[1] - ini[1]) * gira], rel = q => sum(q, F([en[0] - enA[0], en[1] - enA[1], 0]));
  let a = base('de_pie'); const pisa = Math.sin(tramo(k, .02, .32) * Math.PI); if (pisa > 0) a = E.mezclar(a, E.andar(ay, tramo(k, .02, .32), 'caminar', 'mareada'), pisa * .5); a.ladear = 0; a.ancla = 'pies';
  const acompana = suave(tramo(k, .3, .86)), hacia = Math.atan2(en[0] - AYUDANTE[0], en[1] - AYUDANTE[1]) / E.RAD; a.vuelta = ((hacia + 360) % 360) * gira;
  a.inclinar = 5 + 30 * acompana - 12 * suelta; a.cabeza = [22 * (1 - gira), 7 + 3 * acompana, 0]; const f = 14 * acompana; for (const l of [0, 1]) a.piernas[l] = [a.piernas[l][0] + f, a.piernas[l][1], a.piernas[l][2] + 2 * f, null];
  const e0 = E.armar(ay, a), espalda = rel(delPecho(r, 1.5, -r.m.fondo - 1.2, -6)), de0 = rel(sum(mia0, F([-1.5, 0, 1.6]))), ma = [rel(sum(mv[1], F([0, 1, .8]))), rel(sum(mv[0], F([0, 1, .8])))];   // (frente a frente: su izquierda, la derecha de la otra)
  const suelto = [delPecho(e0, -4, 10, -9), delPecho(e0, 4, 12, -10)], cede = suave(tramo(k, .86, .96));
  a = mano(ay, a, 0, entre(entre(de0, ma[0], toma), suelto[0], cede), 1, true); a = mano(ay, a, 1, entre(entre(espalda, ma[1], toma), suelto[1], cede));
  a.manos = [k > .92 ? 'abierta' : 'agarra', k < .12 || k > .92 ? 'abierta' : 'agarra']; a.cara = 'preocupada'; const S = { pose: a, en: enA }; hechasS.set(id, S); return JSON.parse(JSON.stringify(S)); }
/* UN SORBO, sentada a la mesa: sube y baja —en fracciones de la vuelta—, cuánto echa la cabeza atrás y cuánto se inclina el vaso,
   cuánto queda de lo que había, la cara mientras toma y después */
function tomando(av, t, { sube, baja, cab, inc, queda, cara, despues, ladea = 0 }){
  let p = aLaMesa(av, base('sentada')); const a = ida_y_vuelta(t, ...sube, ...baja); p.cabeza = [0, 6 - cab * a]; p.ladear = ladea * Math.sin(t * 2 * Math.PI);
  p = sorbo(av, p, a, 'vaso', inc); p.vaso = .85 * (1 - (1 - queda) * tramo(t, sube[1], baja[0])); const tiene = t > .13 && t < .86; p.mano = [null, tiene ? 'vaso' : null]; p.manos = ['relajada', tiene ? 'agarra' : 'relajada']; p.cara = a > .8 ? cara : t > baja[1] ? despues : 'neutra';
  p.objetos = [{ cosa: 'mesa', en: [0, 21, 0], alto: MESA, prof: [0, -13, MESA] }]; return p; }
function mareo(av, t, sent, sofa){
  let p = sent && !sofa ? aLaMesa(av, base('sentada')) : sent ? base('sentada') : base('de_pie'); const w = Math.sin(t * 2 * Math.PI);
  p.ladear = 6 * w; p.cabeza = [3 * w, 10, 9 * Math.sin(t * 2 * Math.PI + .7)]; if (!sent) p.brazos[0][1] += 14;
  const r = E.armar(av, p); p = mano(av, p, 1, sum(r.cabeza, ap(r.Rh, SIEN(r))));
  if (sent) p = mano(av, p, 0, sofa ? delSuelo(r, -8, 2, r.cadera[2] - 2) : delSuelo(r, -5.5, 9.5, MESA + 1.2));
  p.manos = ['relajada', 'abierta']; p.cara = 'mareada';
  if (sent && !sofa) p.objetos = [{ cosa: 'mesa', en: [0, 21, 0], alto: MESA, prof: [0, -13, MESA] }];
  return p;
}

// LOS GESTOS DE LAS LÍNEAS: el lenguaje corporal mientras se dice algo (#cuerpo:<quién>:<gesto> en el .yarn), sobre lo
// que esté haciendo: «linea_<gesto>» de pie y «linea_<gesto>_sentada» a la mesa. w: cuánto (sube, se queda, baja)
const seno = (t, n = 1, f = 0) => Math.sin((t * n + f) * 2 * Math.PI), salta = t => Math.abs(Math.sin(t * 4 * Math.PI));
const alaCara = (r, x, y, z) => sum(r.cabeza, ap(r.Rh, [r.m.cabeza * x, r.m.cabeza * y, r.m.cabeza * z]));   // (un punto de la cabeza: a su derecha, adelante, arriba; en radios)
/* (la mano en un punto y el codo hacia otro —en jarras, los brazos cruzados—: también gira el brazo sobre sí mismo. Se busca una vez, y queda) */
const codos = new Map();
function conCodo(av, p, l, punto, codo){
  const k = [av.nombre, JSON.stringify(av.medidas || 0), av.escala, l, p.inclinar, p.ladear, ...punto, ...codo].map(v => typeof v === 'number' ? Math.round(v * 4) / 4 : v).join('|'), q = { ...p, brazos: p.brazos.map(b => b.slice()) }; if (codos.has(k)) { q.brazos[l] = codos.get(k).slice(); return q; }
  const lim = [[-60, 170], [-50, 120], [0, 150], [-95, 95]], err = b => { q.brazos[l] = b; const r = E.armar(av, q); return Math.hypot(...r.mano[l].map((v, i) => v - punto[i])) + .3 * Math.hypot(...r.codo[l].map((v, i) => v - codo[i])); }; let mejor = null, e0 = 1e9;
  for (const a of [[0, 30, 80, 60], [40, 10, 90, 40], [20, -20, 100, 70]]) { let b = a, e = err(b); for (const d of [20, 10, 5, 2, 1]) for (let va = true; va;) { va = false; for (let i = 0; i < 4; i++) for (const g of [-d, d]) { const z = b.slice(); z[i] = Math.max(lim[i][0], Math.min(lim[i][1], z[i] + g)); const x = err(z); if (x < e - 1e-3) { e = x; b = z; va = true; } } } if (e < e0) { e0 = e; mejor = b; } }
  codos.set(k, mejor); q.brazos[l] = mejor.slice(); return q; }
const rod = d => [d * .5, 4, d, null];   // (una rodilla que cede: el pie queda debajo)
const LINEA = {
  indicar: { vuelta: 2.5, f(av, p, r, t, w){ p.cabeza = [30 * w, 0]; return mano(av, p, 1, delPecho(r, 15, 9, -1), w); }, manos: ['relajada', 'abierta'] },
  ofrecer_asiento: { vuelta: 2.5, f(av, p, r, t, w){ p.inclinar = (p.inclinar || 0) + 6 * w; p.cabeza = [16 * w, 8]; return mano(av, p, 1, delPecho(r, 12, 9, -7), w); }, manos: ['relajada', 'abierta'] },
  encogerse_de_hombros: { vuelta: 1.8, f(av, p, r, t, w){ p.cabeza = [0, 2 * w, 11 * w]; for (const l of [0, 1]) p = mano(av, p, l, delPecho(r, (l ? 1 : -1) * 11, 8, -4), w); return p; }, manos: ['abierta', 'abierta'] },
  reverencia: { vuelta: 2.5, f(av, p, r, t, w){ p.inclinar = (p.inclinar || 0) + 18 * w; p.cabeza = [0, 14 * w]; for (const l of [0, 1]) p = mano(av, p, l, delPecho(r, (l ? 1 : -1) * 1, 5, -12)); return p; }, manos: ['relajada', 'relajada'] },
  asentir: { vuelta: 1.6, f(av, p, r, t){ p.cabeza = [0, claves([[0, 0], [.2, 16], [.4, -2], [.6, 13], [.8, 0]], t)]; return p; } },
  negar: { vuelta: 1.6, f(av, p, r, t){ p.cabeza = [claves([[0, 0], [.2, -22], [.45, 22], [.7, -16], [.9, 0]], t), 4]; return p; } },
  manos_juntas: { vuelta: 3, repite: true, f(av, p, r, t){ const w = Math.sin(t * 2 * Math.PI); p.cabeza = [3 * w, 6]; for (const l of [0, 1]) p = mano(av, p, l, delPecho(r, (l ? 1 : -1) * 1.1 + .6 * w, 6.5, -9)); return p; }, manos: ['agarra', 'agarra'] },
  inclinarse: { vuelta: 2.5, f(av, p, r, t, w){ p.inclinar = (p.inclinar || 0) + 14 * w; p.cabeza = [0, 10 * w]; return p; } },
  cabeza_gacha: { vuelta: 2.5, f(av, p, r, t, w){ p.inclinar = (p.inclinar || 0) + 5 * w; p.cabeza = [0, 30 * w]; return p; } },
  mano_en_la_boca: { vuelta: 2.5, f(av, p, r, t, w){ p.cabeza = [0, -4 * w]; return mano(av, p, 1, sum(r.cabeza, ap(r.Rh, [r.m.cabeza * .1, r.m.cabeza * 1.02, -r.m.cabeza * .5])), w); }, manos: ['relajada', 'abierta'] },
  mano_en_la_frente: { vuelta: 3, repite: true, f(av, p, r, t){ const w = Math.sin(t * 2 * Math.PI); p.ladear = 5 * w; p.cabeza = [3 * w, 12]; return mano(av, p, 1, sum(r.cabeza, ap(r.Rh, SIEN(r)))); }, manos: ['relajada', 'abierta'] },
  asomarse: { vuelta: 2.5, f(av, p, r, t, w){ p.inclinar = (p.inclinar || 0) + 10 * w; p.cabeza = [0, -6 * w]; for (const l of [0, 1]) p = mano(av, p, l, delPecho(r, (l ? 1 : -1) * 7, 9, -12), w); return p; }, manos: ['abierta', 'abierta'] },
  alzar_la_voz: { vuelta: 2.5, f(av, p, r, t, w){ p.cabeza = [-20 * w, -10 * w]; return mano(av, p, 1, sum(r.cabeza, ap(r.Rh, [r.m.cabeza * .55, r.m.cabeza * 1.05, -r.m.cabeza * .45])), w); }, manos: ['relajada', 'abierta'] },
  contar: { vuelta: 3, repite: true, f(av, p, r, t){ const a = Math.sin(t * 2 * Math.PI), b = Math.sin(t * 4 * Math.PI + 1); p.cabeza = [6 * a, 4 + 3 * b];
    p = mano(av, p, 1, delPecho(r, 5 + 2 * a, 11, -5 + 3 * b)); return mano(av, p, 0, delPecho(r, -5 + 1.5 * b, 10, -7 + 2 * a), .7); }, manos: ['abierta', 'abierta'] },
  // las maneras de hablarle a alguien (CHARLAS, más abajo) y cómo escucha la otra. habla: la boca se mueve; cara: la que
  // tiene; pie: solo si está de pie (sentada, las piernas quedan como están)
  preguntar: { vuelta: 2.4, repite: true, habla: true, cara: 'pensativa', manos: ['abierta', 'abierta'], f(av, p, r, t){ const a = seno(t), k = ida_y_vuelta(t, .1, .35, .7, .95); p.cabeza = [5 * a, 2, 11 * k]; p.brazos = [[26 + 8 * k, 14 + 22 * k, 62 + 16 * k], [26 + 8 * k, 14 + 22 * k, 62 + 16 * k]]; return p; } },
  entusiasmarse: { vuelta: 2, repite: true, habla: true, cara: 'feliz', manos: ['abierta', 'abierta'], pie: t => [rod(6 + 12 * salta(t)), rod(6 + 12 * salta(t))], f(av, p, r, t){ const a = seno(t), b = salta(t); p.cabeza = [8 * a, -5, 5 * a]; p.brazos = [[58 + 26 * b, 24 + 14 * a, 66], [58 + 26 * (1 - b), 24 - 14 * a, 66]]; return p; } },
  secretear: { vuelta: 2.6, repite: true, habla: true, cara: 'neutra', manos: ['relajada', 'abierta'], f(av, p, r, t){ const a = seno(t), m = ida_y_vuelta(t, .72, .78, .9, .96); p.inclinar = (p.inclinar || 0) + 11 + 2 * a; p.cabeza = [-7 - 34 * m, 3, -5]; const q = E.armar(av, p); return mano(av, p, 1, sum(q.cabeza, ap(q.Rh, [q.m.cabeza * .62, q.m.cabeza * 1.02, -q.m.cabeza * .4]))); } },
  secretear_izq: { vuelta: 2.6, repite: true, habla: true, cara: 'neutra', manos: ['abierta', 'relajada'], f(av, p, r, t){ const a = seno(t), m = ida_y_vuelta(t, .72, .78, .9, .96); p.inclinar = (p.inclinar || 0) + 11 + 2 * a; p.cabeza = [7 + 34 * m, 3, 5]; const q = E.armar(av, p); return mano(av, p, 0, sum(q.cabeza, ap(q.Rh, [-q.m.cabeza * .62, q.m.cabeza * 1.02, -q.m.cabeza * .4]))); } },   // (con la otra mano: la que no tape la cara, según desde dónde se mire)
  reirse: { vuelta: 1.8, repite: true, cara: 'feliz', manos: ['abierta', 'relajada'], f(av, p, r, t){ const b = Math.abs(seno(t, 3)), a = seno(t); p.inclinar = (p.inclinar || 0) + 7 + 7 * a; p.cabeza = [4 * a, -9 + 5 * b, 6 * a]; p.brazos = [[30, -8, 88 + 5 * b], [34 + 5 * b, -4, 104]]; return p; } },
  reprender: { vuelta: 1.8, repite: true, habla: true, cara: 'enojada', manos: ['puño', 'señala'], f(av, p, r, t){ const b = Math.abs(seno(t, 1.5)), a = seno(t); p.inclinar = (p.inclinar || 0) + 5 + 2 * b; p.cabeza = [5 * a, 5 + 4 * b]; p.brazos = [[-22, 42, 96], [70 + 18 * b, 12, 92 - 40 * b]]; return p; } },
  consolar: { vuelta: 2.8, repite: true, habla: true, cara: 'preocupada', manos: ['relajada', 'abierta'], f(av, p, r, t){ const b = Math.abs(seno(t, 1)), a = seno(t); p.inclinar = (p.inclinar || 0) + 7; p.cabeza = [3 * a, 5, 9]; p.brazos = [[16, 10, 48], [62 + 7 * b, 8, 18]]; return p; } },
  quejarse: { vuelta: 2.4, repite: true, habla: true, cara: 'preocupada', manos: ['abierta', 'abierta'], f(av, p, r, t){ const k = Math.max(0, seno(t, 2)), a = seno(t); p.cabeza = [15 * a, -6 * k]; p.brazos = [[30 + 34 * k, 20 + 26 * k, 74 - 40 * k], [30 + 34 * k, 20 + 26 * k, 74 - 40 * k]]; return p; } },
  mostrar: { vuelta: 3, repite: true, habla: true, cara: 'feliz', manos: ['relajada', 'señala'], f: (av, p, r, t) => senalar(p, t, 1) },
  mostrar_izq: { vuelta: 3, repite: true, habla: true, cara: 'feliz', manos: ['señala', 'relajada'], f: (av, p, r, t) => senalar(p, t, 0) },
  timidez: { vuelta: 3.2, repite: true, habla: true, cara: 'avergonzada', manos: ['agarra', 'agarra'], f(av, p, r, t){ const a = seno(t); p.girar = 7 * a; p.cabeza = [-9 * a, 13 + 4 * seno(t, 2), 4 * a]; for (const l of [0, 1]) p = mano(av, p, l, delPecho(r, (l ? 1 : -1) * 1.1, 6, -11)); return p; } },
  atender: { vuelta: 3, repite: true, cara: 'neutra', f(av, p, r, t){ p.cabeza = [3 * seno(t), claves([[0, 0], [.3, 0], [.38, 12], [.46, 0], [.52, 9], [.6, 0], [1, 0]], t), 3]; return p; } },
  dudar: { vuelta: 3, repite: true, cara: 'pensativa', manos: ['relajada', 'puño'], f(av, p, r, t){ const a = seno(t); p.cabeza = [7 + 4 * a, 1, 8]; p.brazos[0] = [12, 4, 26]; const q = E.armar(av, p); return mano(av, p, 1, sum(q.cabeza, ap(q.Rh, [q.m.cabeza * .2, q.m.cabeza * .95, -q.m.cabeza * .85]))); } },
  contagiarse: { vuelta: 2, repite: true, cara: 'feliz', manos: ['agarra', 'agarra'], pie: t => [rod(5 + 9 * salta(t)), rod(5 + 9 * salta(t))], f(av, p, r, t){ p.cabeza = [6 * seno(t), -4, -6 * seno(t)]; for (const l of [0, 1]) p = mano(av, p, l, delPecho(r, (l ? 1 : -1) * 1.1, 7, -2.5)); return p; } },
  arrimarse: { vuelta: 2.6, repite: true, cara: 'sorprendida', f(av, p, r, t){ const k = ida_y_vuelta(t, .5, .6, .85, .97); p.inclinar = (p.inclinar || 0) + 8; p.cabeza = [26 - 20 * k, 2, 6]; const q = E.armar(av, p); return mano(av, p, 1, sum(q.cabeza, ap(q.Rh, [q.m.cabeza * .1, q.m.cabeza * 1.02, -q.m.cabeza * .5])), k); }, manos: ['relajada', 'abierta'] },
  aguantar: { vuelta: 3.2, repite: true, cara: 'avergonzada', manos: ['agarra', 'agarra'], f(av, p, r, t){ p.inclinar = (p.inclinar || 0) + 4; p.cabeza = [6 * seno(t), 22 - 7 * Math.max(0, seno(t, 1, .2))]; for (const l of [0, 1]) p = mano(av, p, l, delPecho(r, (l ? 1 : -1) * 1.1, 5.5, -11.5)); return p; } },
  apenarse: { vuelta: 3, repite: true, cara: 'triste', f(av, p, r, t){ p.inclinar = (p.inclinar || 0) + 5; p.cabeza = [-3, 15 + claves([[0, 0], [.4, 0], [.5, 8], [.6, 0], [.7, 7], [.8, 0], [1, 0]], t), -5]; return p; } },
  compadecer: { vuelta: 2.8, repite: true, cara: 'preocupada', manos: ['relajada', 'abierta'], f(av, p, r, t){ p.cabeza = [claves([[0, 0], [.2, -13], [.45, 13], [.7, -9], [.9, 0], [1, 0]], t), 4, 5]; return mano(av, p, 1, delPecho(r, 2, 5.5, -3)); } },
  mirar_alla: { vuelta: 3, repite: true, cara: 'sorprendida', f(av, p, r, t){ const k = ida_y_vuelta(t, .12, .28, .75, .92); p.cabeza = [58 * k, -2]; p.girar = 14 * k; return p; } },
  mirar_alla_izq: { vuelta: 3, repite: true, cara: 'sorprendida', f(av, p, r, t){ const k = ida_y_vuelta(t, .12, .28, .75, .92); p.cabeza = [-58 * k, -2]; p.girar = -14 * k; return p; } },
  enternecerse: { vuelta: 3, repite: true, cara: 'feliz', manos: ['relajada', 'abierta'], f(av, p, r, t){ p.cabeza = [3 * seno(t), 5, 9 + 2 * seno(t)]; return mano(av, p, 1, delPecho(r, 1, 5.5, -2.5)); } },
  // los demás movimientos que se pueden pedir en el guion, entre corchetes: [se cruza de brazos], [pisa fuerte] (sent: está sentada)
  cruzar_los_brazos: { vuelta: 3, repite: true, f(av, p, r, t){ const a = seno(t); p.cabeza = [4 * a, 2, 3]; p = conCodo(av, p, 0, delPecho(r, 4.6, 5, -5), delPecho(r, -7.5, 4, -7)); return conCodo(av, p, 1, delPecho(r, -4.8, 6.4, -4.2), delPecho(r, 7.5, 4.5, -6.5)); }, manos: ['agarra', 'agarra'] },
  en_jarras: { vuelta: 3, repite: true, f(av, p, r, t){ p.cabeza = [3 * seno(t), 3]; for (const l of [0, 1]) p = conCodo(av, p, l, delPecho(r, (l ? 1 : -1) * 5.4, 3.2, -11), delPecho(r, (l ? 1 : -1) * 15, -1, -6)); return p; }, manos: ['puño', 'puño'] },
  mano_al_pecho: { vuelta: 2.8, f(av, p, r, t, w){ p.cabeza = [0, 5 * w, 4 * w]; return mano(av, p, 1, delPecho(r, -1, 5.4, -2.5), w); }, manos: ['relajada', 'abierta'] },
  manos_al_corazon: { vuelta: 3, f(av, p, r, t, w){ p.cabeza = [0, -3 * w, 7 * w]; for (const l of [0, 1]) p = mano(av, p, l, delPecho(r, l ? -.4 : .2, l ? 6.6 : 5.6, -2.8), w); return p; }, manos: ['abierta', 'abierta'] },
  rascarse_la_cabeza: { vuelta: 2.4, f(av, p, r, t, w){ p.cabeza = [5 * w, 4 * w, 7 * w]; const k = .1 * seno(t, 6); return mano(av, p, 1, alaCara(r, .82, .25 + k, .78 + k), w); }, manos: ['relajada', 'rodea'] },
  rascarse_la_nuca: { vuelta: 2.6, f(av, p, r, t, w){ p.cabeza = [-7 * w, 12 * w, -5 * w]; const k = .1 * seno(t, 6); const q = conCodo(av, p, 1, alaCara(r, .55, -.9, -.25), delPecho(r, 13, 5, 9)); p.brazos[1] = [0, 1, 2, 3].map(i => (p.brazos[1][i] || 0) * (1 - w) + q.brazos[1][i] * w); p.brazos[1][2] += 40 * k * w; return p; }, manos: ['relajada', 'rodea'] },
  aplaudir: { vuelta: 2, f(av, p, r, t, w){ const k = Math.abs(seno(t, 3)); p.cabeza = [0, -3, 4 * seno(t, 1.5)]; for (const l of [0, 1]) p = mano(av, p, l, delPecho(r, (l ? 1 : -1) * (.7 + 4.2 * k), 9.5, -2.5), w); return p; }, manos: ['abierta', 'abierta'] },
  pisar_fuerte: { vuelta: 1.5, f(av, p, r, t, w, sent){ const k = ida_y_vuelta(t, .08, .25, .3, .38) + ida_y_vuelta(t, .5, .67, .72, .8); p.inclinar = (p.inclinar || 0) + 6 * w; p.cabeza = [0, 7 * w]; for (const l of [0, 1]) p.brazos[l] = [-10 * w, 12 + 6 * w, 14]; if (!sent) p.piernas = [rod(4 * k), [46 * k, 4, 62 * k, null]]; return p; }, manos: ['puño', 'puño'] },
  dar_un_salto: { vuelta: 1.3, f(av, p, r, t, w, sent){ const baja = ida_y_vuelta(t, .02, .2, .24, .34) + .8 * ida_y_vuelta(t, .66, .74, .78, .96), u = tramo(t, .3, .68), alza = Math.sin(Math.PI * u); p.cabeza = [0, -7 * alza]; for (const l of [0, 1]) p.brazos[l] = [18 * alza - 26 * baja, 10 + 66 * alza, 16];
    if (sent) return p; p.piernas = [rod(44 * baja + 26 * alza), rod(44 * baja + 44 * alza)]; p.inclinar = 12 * baja; if (alza > 0) { const q = E.armar(av, p); p.alto = q.cadera[2] + 9 * alza; p.salta = true; } return p; }, manos: ['abierta', 'abierta'] },
  taparse_la_cara: { vuelta: 3, f(av, p, r, t, w){ p.inclinar = (p.inclinar || 0) + 7 * w; p.cabeza = [0, 17 * w]; const q = E.armar(av, p); for (const l of [0, 1]) p = mano(av, p, l, alaCara(q, l ? .4 : -.4, 1.2, .5), w); return p; }, manos: ['abierta', 'abierta'] },
  taparse_los_oidos: { vuelta: 2.8, f(av, p, r, t, w){ p.cabeza = [0, 9 * w, 0]; const q = E.armar(av, p); for (const l of [0, 1]) p = mano(av, p, l, alaCara(q, l ? 1.08 : -1.08, .1, -.2), w); return p; }, manos: ['abierta', 'abierta'] },
  secarse_las_lagrimas: { vuelta: 2.6, f(av, p, r, t, w){ p.cabeza = [6 * w, 11 * w]; const q = E.armar(av, p), k = seno(t, 2); return mano(av, p, 1, alaCara(q, .42 + .22 * k, 1.02, -.12), w); }, manos: ['relajada', 'puño'] },
  saludar_con_la_mano: { vuelta: 2.2, f(av, p, r, t, w){ p.cabeza = [0, -3 * w, 5 * w]; return mano(av, p, 1, delPecho(r, 9 + 3 * seno(t, 3), 6, 9), w); }, manos: ['relajada', 'abierta'] },
  llamar_con_la_mano: { vuelta: 2.2, f(av, p, r, t, w){ const k = .5 + .5 * seno(t, 3); p.cabeza = [0, 4 * w]; return mano(av, p, 1, delPecho(r, 4, 12 - 5 * k, -1 + 3 * k), w); }, manos: ['relajada', 'abierta'] },
  senalar_arriba: { vuelta: 2.8, f(av, p, r, t, w){ p.cabeza = [8 * w, -20 * w]; return mano(av, p, 1, delPecho(r, 7, 10, 16), w); }, manos: ['relajada', 'señala'] },
  levantar_un_dedo: { vuelta: 2.4, f(av, p, r, t, w){ p.cabeza = [0, 2 * w, 4 * w]; return mano(av, p, 1, delPecho(r, 6.5, 8.5, 3 + 1.2 * seno(t, 3)), w); }, manos: ['relajada', 'señala'] },
  negar_con_el_dedo: { vuelta: 2, f(av, p, r, t, w){ p.cabeza = [5 * seno(t, 2.5) * w, 4 * w]; return mano(av, p, 1, delPecho(r, 5.5 + 2.6 * seno(t, 3), 10, 2), w); }, manos: ['relajada', 'señala'] },
  dedo_en_los_labios: { vuelta: 2.4, f(av, p, r, t, w){ p.inclinar = (p.inclinar || 0) + 4 * w; p.cabeza = [0, 4 * w, 3 * w]; const q = E.armar(av, p); return mano(av, p, 1, alaCara(q, .12, 1.2, -1.05), w); }, manos: ['relajada', 'señala'] },
  mano_en_la_barbilla: { vuelta: 3, f(av, p, r, t, w){ p.cabeza = [7 * w, 3 * w, 7 * w]; const q = E.armar(av, p); p = mano(av, p, 0, delPecho(r, 3, 6.5, -7.5), w); return mano(av, p, 1, alaCara(q, .25, .98, -1.12), w); }, manos: ['relajada', 'puño'] },
  abrir_los_brazos: { vuelta: 2.6, f(av, p, r, t, w){ p.cabeza = [0, -7 * w]; for (const l of [0, 1]) p = mano(av, p, l, delPecho(r, (l ? 1 : -1) * 16, 7, 1), w); return p; }, manos: ['abierta', 'abierta'] },
  levantar_los_brazos: { vuelta: 2.4, f(av, p, r, t, w){ p.cabeza = [0, -11 * w]; for (const l of [0, 1]) p = mano(av, p, l, delPecho(r, (l ? 1 : -1) * (9 + seno(t, 3)), 3, 20), w); return p; }, manos: ['abierta', 'abierta'] },
  apretar_los_puños: { vuelta: 2.4, repite: true, f(av, p, r, t){ const k = seno(t, 9); p.inclinar = (p.inclinar || 0) + 5; p.cabeza = [.7 * k, 8]; for (const l of [0, 1]) p.brazos[l] = [-6 + .8 * k, 13, 12 - k]; return p; }, manos: ['puño', 'puño'] },
  temblar: { vuelta: 2, repite: true, f(av, p, r, t){ const k = seno(t, 14); p.inclinar = (p.inclinar || 0) + 6; p.cabeza = [1.1 * k, 11]; p = conCodo(av, p, 0, delPecho(r, 5, 4.6, -2.4), delPecho(r, -6.5, 5, -7)); p = conCodo(av, p, 1, delPecho(r, -5, 6, -3.6), delPecho(r, 6.5, 5.5, -7)); for (const l of [0, 1]) p.brazos[l][0] += .9 * k; return p; }, manos: ['agarra', 'agarra'] },
  abrazarse: { vuelta: 3.2, repite: true, f(av, p, r, t){ const a = seno(t); p.ladear = 3 * a; p.cabeza = [0, 10, 8]; const c = E.armar(av, { ...p, ladear: 0 }); p.ladear = 0; p = conCodo(av, p, 0, delPecho(c, 6, 3.6, -1), delPecho(c, -6, 6, -6)); p = conCodo(av, p, 1, delPecho(c, -6, 5, -2), delPecho(c, 6, 6.5, -6.5)); p.ladear = 3 * a; return p; }, manos: ['agarra', 'agarra'] },
  frotarse_las_manos: { vuelta: 1.8, repite: true, f(av, p, r, t){ const a = seno(t, 2); p.inclinar = (p.inclinar || 0) + 4; p.cabeza = [0, 6]; p = mano(av, p, 0, delPecho(r, -.9, 9 - 1.3 * a, -6)); return mano(av, p, 1, delPecho(r, .9, 9 + 1.3 * a, -5.4)); }, manos: ['abierta', 'abierta'] },
  acomodarse_el_pelo: { vuelta: 2.4, f(av, p, r, t, w){ const k = tramo(t, .25, .7); p.cabeza = [-5 * w, 3 * w, -8 * w]; const q = E.armar(av, p); return mano(av, p, 1, alaCara(q, .95 + .1 * k, .5 - .75 * k, .3 - .5 * k), w); }, manos: ['relajada', 'relajada'] },
  alisarse_la_falda: { vuelta: 2.2, f(av, p, r, t, w){ const k = ida_y_vuelta(t, .2, .4, .45, .5) + ida_y_vuelta(t, .5, .72, .8, .9); p.inclinar = (p.inclinar || 0) + 9 * w; p.cabeza = [0, 17 * w]; for (const l of [0, 1]) p = mano(av, p, l, delPecho(r, (l ? 1 : -1) * (4.6 + k), 6.8, -12 - 6 * k), w); return p; }, manos: ['abierta', 'abierta'] },
  suplicar: { vuelta: 2.8, repite: true, f(av, p, r, t){ const k = Math.abs(seno(t, 2)); p.inclinar = (p.inclinar || 0) + 9; p.cabeza = [0, -8, 4]; for (const l of [0, 1]) p = mano(av, p, l, delPecho(r, (l ? 1 : -1) * .9, 8.6, -1.5 + 1.2 * k)); return p; }, manos: ['abierta', 'abierta'] },
  golpear_con_el_puño: { vuelta: 1.5, f(av, p, r, t, w){ const k = ida_y_vuelta(t, .1, .35, .4, .48); p.inclinar = (p.inclinar || 0) + 9 * w * (1 - k); p.cabeza = [0, 5 * w]; return mano(av, p, 1, delPecho(r, 4, 10.5, -8 + 10 * k), w); }, manos: ['puño', 'puño'] },
  estirarse: { vuelta: 3, f(av, p, r, t, w){ p.inclinar = (p.inclinar || 0) - 6 * w; p.cabeza = [0, -14 * w, 5 * seno(t) * w]; for (const l of [0, 1]) p = mano(av, p, l, delPecho(r, (l ? 1 : -1) * 6, -1, 22), w); return p; }, manos: ['puño', 'puño'] },
  agacharse: { vuelta: 3, f(av, p, r, t, w, sent){ if (sent) { p.inclinar = (p.inclinar || 0) + 22 * w; return p; } const q = E.mezclar(p, base('agachada'), w); delete q.ancla; return q; } },
  echarse_atras: { vuelta: 1.8, f(av, p, r, t, w){ const k = ida_y_vuelta(t, 0, .1, .6, 1); p.inclinar = (p.inclinar || 0) - 9 * k; p.cabeza = [0, -7 * k]; for (const l of [0, 1]) p = mano(av, p, l, delPecho(r, (l ? 1 : -1) * 6.5, 8.5, 1), k); return p; }, manos: ['abierta', 'abierta'] },
  agarrarse_la_barriga: { vuelta: 2.8, repite: true, f(av, p, r, t){ p.inclinar = (p.inclinar || 0) + 12 + 2 * seno(t); p.cabeza = [0, 12, 4 * seno(t)]; p = mano(av, p, 0, delPecho(r, 1.8, 4.8, -7.6), 1, true); return mano(av, p, 1, delPecho(r, -1.8, 6, -7), 1, true); }, manos: ['abierta', 'abierta'] },
  dar_una_vuelta: { vuelta: 1.9, f(av, p, r, t, w, sent){ const q = seno(t, 2); if (!sent) { p.vuelta = 360 * suave(tramo(t, .04, .96)); p.piernas = [[7 * q * w, 4, 8 + 7 * Math.abs(q) * w, null], [-7 * q * w, 4, 8 + 7 * Math.abs(q) * w, null]]; } for (const l of [0, 1]) p.brazos[l] = [8, 12 + 48 * w, 16]; return p; }, manos: ['abierta', 'abierta'] },
  dar_la_espalda: { vuelta: 3.4, f(av, p, r, t, w, sent){ const k = suave(ida_y_vuelta(t, 0, .2, .82, 1)); if (sent) { p.girar = 30 * k; p.cabeza = [40 * k, -4 * k]; return p; } p.vuelta = 165 * k; const q = Math.sin(Math.PI * 2 * k); p.piernas = [rod(4 + 12 * Math.max(0, q)), rod(4 + 12 * Math.max(0, -q))]; p.cabeza = [0, -5 * k]; return p; } },
};
// (señalar hacia un lado —l: 1 a su derecha, 0 a su izquierda—: el brazo quieto, y la cabeza va y vuelve a quien escucha)
function senalar(p, t, l){ const k = ida_y_vuelta(t, .05, .2, .55, .7), s = l ? 1 : -1; p.cabeza = [50 * s * k, -2]; p.girar = 10 * s; p.brazos[l] = [58, 62, 6 + 5 * Math.abs(seno(t, 2))]; p.brazos[1 - l] = [12, 10, 34]; return p; }
for (const [n, L] of Object.entries(LINEA)) for (const sent of [false, true]) GESTOS['linea_' + n + (sent ? '_sentada' : '')] = { postura: sent ? 'sentada' : 'de_pie', vuelta: L.vuelta, repite: !!L.repite, motor: '(línea) ' + n, pose(av, t, x){
  let p = sent ? aLaMesa(av, base('sentada')) : base('de_pie'); const w = L.repite ? 1 : ida_y_vuelta(t, 0, .2, .8, 1);
  p = L.f(av, p, E.armar(av, p), t, w, sent); if (L.manos) p.manos = L.manos;
  if (L.pie && !sent) p.piernas = L.pie(t); if (x?.mira && p.cabeza) p.cabeza[1] += x.mira * .8;   // (mira: a alguien más alto o más bajo)
  if (L.cara) p.cara = L.habla ? E.balbuceo(t * L.vuelta) + ':' + L.cara : L.cara; return p; } };

// (la mano que va a tomar algo: se acerca abierta, lo rodea y se cierra; t: a la mitad ya lo tiene. Al soltar, al revés)
const cierra = t => t < .12 ? 'relajada' : t < .4 ? 'alcanza' : t < .46 ? 'rodea' : 'agarra';
// (la pose de recoger, en el momento en que lo toma: donde está la cosa hasta entonces)
const suelos = new Map();
function enElSuelo(av){ const k = (av.nombre || '') + JSON.stringify(av.medidas || {}) + (av.escala || 1); if (!suelos.has(k)) { let p = BAJA; const r = E.armar(av, p); for (const l of [0, 1]) p = mano(av, p, l, alSuelo(av, r, l)); suelos.set(k, { ...p, cara: undefined }); } return suelos.get(k); }
/* TOMAR ALGO DE DONDE ESTÁ —la escoba apoyada en la pared, la botella en la mesa, el balde en el suelo— y dejarlo ahí. El punto: adónde va la
   mano, desde los pies —a su derecha, hacia adelante, desde el suelo—. Se inclina lo justo para llegar; la mano se acerca abierta, lo rodea,
   se cierra, y lo levanta como lo va a llevar. ASA: cuánto más arriba que la base se toma cada cosa; las de dos manos, de los lados */
const ASA = { botella: 5.1, libro: 2.2, banquito: 11, regadera: 9.3, baldes: 9.4, leche: 9.4, maiz: 9.4, cesta: 6.5, ropa_sucia: 8, ropa_limpia: 8, cesta_huevos: 6.5, escoba: 17, azada: 17, horqueta: 17, hacha: 10.5, martillo: 1.4, tronco: 2.2, flores: 2, plato: 1, vaso: 2.2, taza: 1.6, tetera: 4.2 };
const tomados = new Map();
function tomarDe(av, punto, cosa = 'manzana', deja = false){
  const q = punto.map(v => Math.round(v * 2) / 2), clave = [av.nombre, JSON.stringify(av.medidas || {}), av.escala, q, cosa, deja].join('|'); if (tomados.has(clave)) return tomados.get(clave);
  const fin = { ...DEL_MOTOR.llevar(av, base('de_pie'), cosa) }, ini = base('de_pie'), dos = /^(ropa_|leche)/.test(cosa) ? [0, 1] : [1], tira = /^ropa_/.test(cosa) ? 5.4 : 4; fin.mano ||= [null, cosa];
  const llega = (pt, desde = 0) => { let m = null; for (let i = desde; i <= 190; i += 5) { let p = i <= 100 ? E.mezclar(ini, DOBLADA, i / 100) : E.mezclar(DOBLADA, CUCLILLAS, (i - 100) / 100), falta = 0; p.cabeza = [0, Math.max(-8, 16 - i * .24)];   // (se inclina; y si con eso no alcanza, dobla las rodillas)
    for (const l of dos) { const a = E.alcanzar(av, p, l, dos.length > 1 ? sum(pt, [l ? tira : -tira, 0, 0]) : pt, { cruza: true, rumbo: 0, x: 0, y: 0 }); falta = Math.max(falta, a.falta); p = { ...p, brazos: p.brazos.map((b, j) => j === l ? a.pose.brazos[l] : b) }; }
    if (!m || falta < m.falta - .3) m = { p, falta, i }; if (falta < .7) break; } return m; };
  const K = llega(q), C = llega(sum(q, [0, -1.5, 2.2]), Math.max(0, K.i - 10)), M = q[2] > 22 ? llega([q[0] + 1, 7, q[2] + 5]) : null, n = Math.round(2.4 * FPS), cuadros = [];   // (K: lo agarra; C: un poco antes, encima; M: de una mesa, la mano pasa por encima del borde)
  for (let j = 0; j < n; j++) { const t0 = j / n, t = deja ? 1 - t0 : t0; let p = t < .3 ? M ? t < .17 ? E.mezclar(ini, M.p, tramo(t, .02, .17)) : E.mezclar(M.p, C.p, tramo(t, .17, .3)) : E.mezclar(ini, C.p, tramo(t, .03, .3)) : t < .56 ? E.mezclar(C.p, K.p, tramo(t, .3, .42)) : M ? t < .74 ? E.mezclar(K.p, M.p, tramo(t, .56, .74)) : E.mezclar(M.p, fin, tramo(t, .74, .97)) : E.mezclar(K.p, fin, tramo(t, .56, .95)); const tiene = t > .5, f = cierra(t);
    p.mano = tiene ? [...fin.mano] : [null, null]; p.manos = [0, 1].map(l => dos.includes(l) || (tiene && fin.mano[l]) ? f : 'relajada'); p.cara = 'neutra'; cuadros.push(p); }
  const c = { fps: FPS, cuadros, postura: 'de_pie', repite: false, anda: false, fuente: 'gestos', falta: K.falta }; tomados.set(clave, c); return c; }
/* EL SOMBRERO EN LAS MANOS (u: 0, puesto; 1, colgado y los brazos abajo). Las dos manos van en el ala, a los lados, y lo siguen todo
   el camino; pose.paja dice dónde está: 'puesto', 'colgado', o en el aire —c, th: dibujo.js—. CLAVIJA: el perchero, delante */
const CLAVIJA = 10, TOMA_S = .2, CUELGA_S = .78, CAMINO_S = [[.2], [.36, [0, 4.5, 50.2], 24], [.5, [0, 10.6, 38], 34], [.66, [0, 12.6, 43.5], 72], [.78, [0, CLAVIJA + 4.1, 47.5], 90]];
function conSombrero(av, u, pone){
  let p = base('de_pie'); const sube = ida_y_vuelta(u, .1, .2, .34, .48), va = tramo(u, .6, .78) * (1 - tramo(u, .8, .95)); p.inclinar = 5 * va; p.cabeza = [0, 3 + 8 * sube + (pone ? 0 : 8) * ida_y_vuelta(u, .4, .52, .6, .7) - 4 * va, 0];
  const r = E.armar(av, p), R = r.m.cabeza, L = ap([r.R0[0], r.R0[3], r.R0[6], r.R0[1], r.R0[4], r.R0[7], r.R0[2], r.R0[5], r.R0[8]], sum(r.cabeza, [-r.cadera[0], -r.cadera[1], 0])), K = CAMINO_S.map((k, i) => i ? k : [k[0], [L[0], L[1] - .15 * R, L[2] + .22 * R], 30 - p.cabeza[1]]);
  // (por los puntos del camino, sin detenerse en cada uno)
  const q = Math.max(TOMA_S, Math.min(CUELGA_S, TOMA_S + (CUELGA_S - TOMA_S) * suave(tramo(u, TOMA_S, CUELGA_S)))); let i = 0; while (i < K.length - 2 && q > K[i + 1][0]) i++;
  const f = (q - K[i][0]) / (K[i + 1][0] - K[i][0]), v = j => { const k = K[Math.max(0, Math.min(K.length - 1, j))]; return [...k[1], k[2]]; }, [A, B, C, D] = [-1, 0, 1, 2].map(d => v(i + d)), M = B.map((b, n) => .5 * (2 * b + (C[n] - A[n]) * f + (2 * A[n] - 5 * b + 4 * C[n] - D[n]) * f * f + (3 * b - A[n] - 3 * C[n] + D[n]) * f ** 3));
  const c = M.slice(0, 3), th = M[3] * Math.PI / 180, w = ida_y_vuelta(u, .01, .18, .8, .98);
  const arriba = { ...p, brazos: [[118, 22, 70], [118, 22, 70]] }, suelto = p.brazos;   // (los codos hacia adelante y arriba: de ahí busca el ala)
  for (const l of [0, 1]) { const b = E.alcanzar(av, arriba, l, delSuelo(r, c[0] + (l ? 1 : -1) * 1.5 * R, c[1] - Math.sin(th) * .46 * R, c[2] + Math.cos(th) * .46 * R), { cruza: true }).pose.brazos[l]; p = { ...p, brazos: p.brazos.map((x, j) => j === l ? suelto[l].map((v, i) => v + (b[i] - v) * w) : x) }; }
  p.manos = w > .6 ? ['agarra', 'agarra'] : ['relajada', 'relajada']; p.cara = pone && u < .3 ? 'feliz' : 'neutra';
  p.paja = u <= TOMA_S ? { en: 'puesto' } : u >= CUELGA_S ? { en: 'colgado' } : { c, th: M[3], alta: c[2] > L[2] + 1 };
  p.objetos = [{ cosa: 'perchero', en: [0, CLAVIJA, 0], giro: 0, hay: u >= CUELGA_S, sombrero: av.look?.hatCinta ? { cinta: av.look.hatCinta, rad: R } : null }]; return p; }
// el clip de un gesto para un avatar (cuadros a FPS; se guarda, porque alcanzar hace muchas cuentas)
const hechos = new Map();
// x: con quién (lejos: de cuerpo a cuerpo; dz: cuánto más alto tiene el pecho la otra; mira: cuánto baja la cabeza
// para mirarle la cara —negativo: la levanta—); sin nadie, delante, a la misma altura
/* LO MISMO, SEGÚN DÓNDE ESTÉ: lo que se hace de una manera, en otra postura —de pie, sentada sin mesa delante, en el suelo—. El
   tronco, los brazos y la cabeza, los del gesto; las piernas, las de la postura; la mesa y la ventana que el gesto trae, no.
   enPostura(gesto, postura): el que corresponde a como está (nada, si así no se hace) */
const NOMBRE_POST = { de_pie: '_de_pie', sentada: '_sentada', sentada_suelo: '_en_el_suelo', boca_abajo: '_de_guata', apoyada: '_apoyada' };
const EN_POSTURA = { tejer: ['sentada_suelo'], fumar_pipa: ['sentada_suelo'], leer: ['de_pie', 'sentada_suelo', 'boca_abajo', 'apoyada'], coser: ['sentada_suelo'], soñar: ['sentada', 'sentada_suelo', 'apoyada'], beber: ['de_pie', 'sentada', 'sentada_suelo'], comer: ['sentada', 'sentada_suelo'],
  hablar: ['sentada', 'sentada_suelo'], asentir: ['sentada', 'sentada_suelo'], negar: ['sentada', 'sentada_suelo'], marearse: ['sentada_suelo'] };
// (de guata en el pasto, sobre los codos, con el libro delante; las piernas arriba, una y otra, sin apuro —y a ratos cruzadas—)
function leerDeGuata(av, t){
  const p = E.deGuata(av, 'libro'), f = t * 4 * Math.PI, pag = ida_y_vuelta(t, .7, .8, .85, .95), cruza = ida_y_vuelta(t, .3, .38, .52, .6);
  p.piernas = [0, 1].map(l => { const v = 68 + 36 * Math.sin(f + l * Math.PI), a = 88 + 5 * Math.sin(f); return [p.piernas[l][0], 5 - 9 * cruza, v + (a - v) * cruza, 30]; });
  p.cabeza = [4 * Math.sin(f / 2), p.cabeza[1] + 18]; const r = E.armar(av, p), en = (a, b, z) => { const c = sum(sum(r.pecho, por(ap(r.R0, [1, 0, 0]), a)), por(ap(r.R0, [0, 1, 0]), b)); return [c[0], c[1], z]; };
  let q = mano(av, p, 0, en(-3.2, 11, 2.2)); q = mano(av, q, 1, en(3.2 - 4.6 * pag, 11.2, 2.2 + 2.4 * Math.sin(pag * Math.PI)));
  q.mano = [null, 'libro']; q.manos = ['agarra', pag > .1 ? 'abierta' : 'agarra']; q.cara = 'pensativa'; return q; }
for (const [n, posts] of Object.entries(EN_POSTURA)) for (const post of posts) { const G = GESTOS[n];
  GESTOS[n + NOMBRE_POST[post]] = { ...G, postura: post, motor: G.motor + { de_pie: ', de pie', sentada: ', sentada', sentada_suelo: ', en el suelo', boca_abajo: ', de guata', apoyada: ', apoyada en un árbol' }[post], pose(av, t, x){
    if (post === 'boca_abajo') return leerDeGuata(av, t);
    let p = G.pose(av, t, x); const b = base(post); p.piernas = b.piernas; if (b.asiento) p.asiento = b.asiento; else delete p.asiento;   // (sin el banquito, si no es sentada)
    if (G.postura === 'de_pie') p.inclinar = (p.inclinar || 0) + (b.inclinar || 0);
    if (G.postura === 'sentada' && post === 'de_pie') { p.inclinar = 2; p.cabeza = [p.cabeza[0], p.cabeza[1] * .8, p.cabeza[2] || 0]; }
    if (p.objetos) { p.objetos = p.objetos.filter(o => o.cosa !== 'mesa' && o.cosa !== 'ventana'); if (!p.objetos.length) delete p.objetos; }
    if (n === 'beber') p.brazos[0] = b.brazos[0].slice();
    if (post === 'apoyada') { p.inclinar = b.inclinar; if (n === 'leer') p.cabeza = [0, 30]; }   // (la espalda en el tronco)
    if (post === 'sentada_suelo' && ['hablar', 'asentir', 'negar', 'marearse'].includes(n)) { p.brazos[0] = b.brazos[0].slice(); if (n === 'asentir' || n === 'negar') p.brazos[1] = b.brazos[1].slice(); }
    if (post === 'sentada' && ['hablar', 'asentir', 'negar'].includes(n)) { p.brazos[0] = b.brazos[0].slice(); if (n !== 'hablar') p.brazos[1] = b.brazos[1].slice(); }
    if (n === 'comer') { const a = ida_y_vuelta(t, .15, .45, .6, .9); p.inclinar = 6; p.cabeza = [0, 20 - 18 * a];   // (sin mesa: el plato en una mano, a la altura del pecho)
      let r = E.armar(av, p); const plato = delPecho(r, -1.2, 8, -8); p = mano(av, p, 0, sum(plato, ap(r.R0, [-2.4, 0, -.6]))); r = E.armar(av, p); const cu = sum(plato, [0, 0, 1.6]);
      p = mano(av, p, 1, sum(cu, por(sum(boca(r), por(cu, -1)), a))); p.mano = ['plato', 'cuchara']; p.manos = ['agarra', 'agarra']; }
    return p; } }; }
const deQue = n => { for (const s of Object.values(NOMBRE_POST)) if (n?.endsWith(s) && EN_POSTURA[n.slice(0, -s.length)]) return n.slice(0, -s.length); return n; };   // (leer_en_el_suelo → leer)
const enPostura = (n, post) => { n = deQue(n); if (n === 'marearse' && post === 'sentada') return 'mareada_en_el_sofa'; const v = n + NOMBRE_POST[post]; return GESTOS[v] ? v : (GESTOS[n]?.postura === post ? n : null); };
// (lo que se hace sentada donde haya; y lo que se hace con un mueble —o con la vaca—: hay que ir hasta él)
const SE_SIENTA = new Set(['descansar', 'leer', 'coser', 'soñar', 'comer', 'beber', 'tejer', 'fumar_pipa']), CON_QUE = { comer: 'mesa', beber: 'mesa', amasar: 'mesa', arreglar_la_mesa: 'mesa', planchar: 'mesa', colar: 'mesa', revolver: 'estufa', avivar: 'estufa', fregar: 'fregadero', batir: 'mantequera', dormir: 'cama', ordeñar: 'vaca', sacarse_el_sombrero: 'perchero', ponerse_el_sombrero: 'perchero' };
function clip(av, nombre, x = {}){
  x = { lejos: 26, dz: 0, mira: 0, ...x }; for (const q of ['lejos', 'dz', 'mira']) x[q] = Math.round(x[q]);
  const k = (av.nombre || '') + '|' + JSON.stringify(av.medidas || {}) + (av.escala || 1) + (av.gordura || 0) + '|' + nombre + '|' + JSON.stringify(x);
  if (hechos.has(k)) return hechos.get(k);
  const G = GESTOS[nombre], n = Math.round(G.vuelta * FPS), cuadros = [];
  for (let i = 0; i < n; i++) { const p = G.pose(av, i / n, x); if (G.postura === 'sentada') p.ancla = 'cadera'; cuadros.push(p); }
  const c = { fps: FPS, cuadros, postura: G.postura, repite: !!G.repite, anda: !!G.anda, fuente: 'gestos' };
  hechos.set(k, c); return c;
}
// RETOQUES a los movimientos grabados (movimientos.js, que no se edita a mano): lo que en estos cuerpos no se veía bien.
// Lo de brazos y cabeza (saludar, sí, no, pulgar), de pie derecha y con el otro brazo suelto —el robot de donde vienen
// tiene las rodillas dobladas—; el «no», más marcado; «lanzar» —que solo era el brazo estirado—, con impulso y todo;
// y quien se cae, después de un momento se levanta (antes aparecía de pie de golpe)
function retocar(M){
  if (!M || M.retocado) return M; Object.defineProperty(M, 'retocado', { value: true });
  const pie = base('de_pie'), n360 = b => [b[0] < -90 ? b[0] + 360 : b[0], b[1], b[2]];
  for (const [n, los] of [['saludar', [0]], ['pulgar arriba', [0]], ['decir que sí', [0, 1]], ['decir que no', [0, 1]]]) if (M[n]) for (const c of M[n].cuadros) {
    c.inclinar = 0; c.piernas = base('de_pie').piernas; for (const l of los) c.brazos[l] = pie.brazos[l].slice(); if (n === 'decir que no') c.cabeza = [c.cabeza[0] * 1.9, 3]; }
  const porClaves = (K, seg, fps = 15) => Array.from({ length: Math.round(seg * fps) }, (_, i) => { const t = i / (Math.round(seg * fps) - 1); let j = 0; while (j < K.length - 2 && t > K[j + 1][0]) j++;
    return E.mezclar(K[j][1], K[j + 1][1], suave(tramo(t, K[j][0], K[j + 1][0]))); });
  const P = o => ({ ...base('de_pie'), ...o });
  // (por arriba: el brazo atrás y alto, el paso adelante, suelta; y echar: de abajo, un puñado que se desparrama)
  M.lanzar = { fps: 15, fuente: 'a mano', cuadros: porClaves([[0, P({})],
    [.38, P({ inclinar: -8, girar: -26, cabeza: [16, 0], brazos: [[62, 10, 25], [118, 52, 105]], piernas: [[12, 4, 14, null], [-8, 4, 6, null]] })], [.46, P({ inclinar: -8, girar: -28, cabeza: [18, 0], brazos: [[66, 10, 20], [120, 54, 108]], piernas: [[14, 4, 16, null], [-9, 4, 6, null]] })],
    [.6, P({ inclinar: 14, girar: 16, cabeza: [-10, -4], brazos: [[-10, 14, 25], [112, 8, 8]], piernas: [[22, 4, 12, null], [-18, 4, 10, null]] })],
    [.74, P({ inclinar: 20, girar: 26, cabeza: [-16, -8], brazos: [[-22, 16, 25], [34, 0, 14]], piernas: [[22, 4, 14, null], [-20, 4, 14, null]] })], [1, P({})]], 1.5) };
  M.echar = { fps: 15, fuente: 'a mano', cuadros: porClaves([[0, P({})], [.3, P({ inclinar: 6, girar: -14, cabeza: [6, 12], brazos: [[30, 6, 80], [-24, 14, 20]] })],
    [.5, P({ inclinar: 10, girar: 14, cabeza: [-4, 14], brazos: [[30, 6, 80], [72, 22, 6]] })], [.65, P({ inclinar: 9, girar: 18, cabeza: [-8, 14], brazos: [[30, 6, 80], [78, 40, 6]] })], [1, P({})]], 1.4) };
  for (const c of M.echar.cuadros) { c.mano = [null, 'maiz']; c.brazos.reverse(); c.piernas.reverse(); c.girar *= -1; c.cabeza[0] *= -1; }   // (el balde en la derecha, con que lo trajo; con la izquierda, el puñado)
  if (M.caerse) { const u = M.caerse.cuadros, z = JSON.parse(JSON.stringify(u[u.length - 1])), fps = M.caerse.fps; z.brazos = z.brazos.map(n360); z.piernas = z.piernas.map(q => [...q.slice(0, 3), null]);
    u.push(...Array.from({ length: Math.round(fps * .7) }, () => JSON.parse(JSON.stringify(u[u.length - 1]))),
      ...porClaves([[0, z], [.35, { ...base('sentada_suelo'), inclinar: -14 }], [.5, base('sentada_suelo')], [.78, base('agachada')], [1, base('de_pie')]], 2.6, fps)); }
  return M; }
retocar(typeof window !== 'undefined' ? window.Movimientos : null);
// LO QUE SIGUE: las acciones que no tienen un final —bailar, conversar, empujar, arreglar— siguen hasta que se haga otra
// cosa. Cada una es una lista de pedazos, elegidos al azar (nunca el mismo dos veces seguidas), que se funden uno en otro.
// Los pasos de baile: u, de 0 a 1 en cada vuelta del paso (4 tiempos, de .5 s)
const ola = (u, n = 1, f = 0) => Math.sin((u * n + f) * 2 * Math.PI), bote = u => Math.abs(Math.sin(u * 4 * Math.PI));   // (bote: uno por tiempo)
const PASOS = {
  mecerse: u => { const s = ola(u), b = bote(u); return { ladear: 9 * s, cabeza: [6 * s, 0, -8 * s], brazos: [[28 + 26 * s, 26, 70], [28 - 26 * s, 26, 70]], piernas: [rod(10 + 16 * Math.max(0, s) + 6 * b), rod(10 + 16 * Math.max(0, -s) + 6 * b)], cara: 'feliz' }; },
  palmas: u => { const b = bote(u), a = Math.cos(u * 8 * Math.PI) * .5 + .5, s = ola(u); return { ladear: 5 * s, inclinar: 3, cabeza: [10 * s, -4], brazos: [[72, 24 * a - 12, 52], [72, 24 * a - 12, 52]], piernas: [rod(8 + 18 * b), rod(8 + 18 * b)], manos: ['abierta', 'abierta'], cara: 'feliz' }; },
  giro: u => { const w = ida_y_vuelta(u, 0, .15, .85, 1), b = bote(u); return { vuelta: 360 * suave(u), cabeza: [0, -8 * w], brazos: [[20, 12 + 70 * w, 18], [20, 12 + 70 * w, 18]], piernas: [[6 * ola(u, 4), 5, 8 + 8 * b, null], [-6 * ola(u, 4), 5, 8 + 8 * b, null]], cara: 'feliz' }; },
  patadas: u => { const k = l => Math.max(0, ola(u, 2, l ? .5 : 0)), b = bote(u); return { inclinar: -5, cabeza: [0, 4], brazos: [[-22, 42, 96], [-22, 42, 96]], piernas: [0, 1].map(l => [66 * k(l) + 4, 4, 8 + 22 * k(l) * (1 - k(l)) + 6 * b, null]), subirL: .03 * b, cara: 'feliz' }; },
  brazos_arriba: u => { const s = ola(u, 2), b = bote(u); return { ladear: 8 * s, cabeza: [0, -10, -6 * s], brazos: [[158, 22 + 12 * s, 24], [158, 22 - 12 * s, 24]], piernas: [rod(8 + 14 * b), rod(8 + 14 * b)], manos: ['abierta', 'abierta'], cara: 'feliz' }; },
  saltitos: u => { const l = Math.floor(u * 4) % 2, f = (u * 4) % 1, h = Math.sin(f * Math.PI), P = [rod(12), rod(12)]; P[l] = [34 * h + 4, 4, 70 * h + 10, null]; return { ladear: l ? 5 * h : -5 * h, cabeza: [0, -3], brazos: l ? [[42 * h, 14, 40], [-26 * h, 14, 30]] : [[-26 * h, 14, 30], [42 * h, 14, 40]], piernas: P, subirL: .11 * h, cara: 'feliz' }; },
  twist: u => { const s = ola(u, 2), b = ida_y_vuelta(u, .1, .45, .55, .9); return { girar: 24 * s, vuelta: -14 * s, inclinar: 6 + 6 * b, cabeza: [-14 * s, 0], brazos: [[40 + 18 * s, 16, 88], [40 - 18 * s, 16, 88]], piernas: [rod(22 + 34 * b), rod(22 + 34 * b)], manos: ['puño', 'puño'], cara: 'feliz' }; },
};
const deClip = (n, C, de = 0, a = 1, vuelve) => { const L = (C.cuadros.length / C.fps) * (a - de), t0 = (C.cuadros.length / C.fps) * de; return { n, dur: vuelve ? 2 * L : L, pose: t => E.cuadroEn(C, t0 + (vuelve ? L - Math.abs(L - t % (2 * L)) : t), de === 0 && a === 1) }; };
const paso = n => ({ n, dur: 2, pose: t => ({ ...base('de_pie'), ...PASOS[n]((t / 2) % 1) }) });
function pedazos(nombre, av, M){
  const m = (de, a, v) => deClip(nombre, M[nombre], de, a, v), g = (n, x) => deClip(n, clip(av, n, x));
  if (nombre === 'bailar') return [[m(), 2, 4], ...Object.keys(PASOS).map(n => [paso(n), 1, n === 'giro' ? 1 : 2])];   // ([el pedazo, cuántas vueltas: de, a])
  if (nombre === 'conversar') return [[m(), 1, 2], [m(), 1, 1], [g('hablar'), 1, 2], [g('linea_contar'), 1, 2], [g('asentir'), 1, 1], [g('linea_ofrecer_asiento'), 1, 1]];
  if (nombre === 'empujar') return [[m(), 1, 1]];
  if (nombre === 'arreglar de rodillas') return [[m(.2, .8, true), 1, 1]];
  return null; }
// (seguir: null si la acción tiene final. cuadro(t): la pose a los t segundos, y una clave —para guardar su foto—)
function seguir(nombre, av, M = typeof window !== 'undefined' ? window.Movimientos : null){
  const L = M?.[nombre] && pedazos(nombre, av, M); if (!L) return null;
  const T = []; let fin = 0;
  const otro = () => { const antes = T[T.length - 1]?.p, ops = L.filter(x => x[0] !== antes || L.length === 1), [p, a, b] = ops[Math.floor(Math.random() * ops.length)], n = a + Math.floor(Math.random() * (b - a + 1)); T.push({ p, t0: fin, dur: p.dur * n }); fin += p.dur * n; if (T.length > 3) T.shift(); };
  return { cuadro(t){
    while (t >= fin) otro();
    let i = T.length - 1; while (i > 0 && t < T[i].t0) i--;
    return funde(T[i], T[i - 1], t); } }; }
// (la pose a los t segundos dentro del pedazo x; si recién empieza, fundida con la última del anterior)
const FUNDE = .3;
const dePedazo = (x, t) => { const f = Math.max(0, t - x.t0) % x.p.dur, q = Math.round(f * 12) / 12 % x.p.dur; return [x.p.pose(f), x.p.n + q.toFixed(2)]; };
function funde(x, antes, t){
  const [p, k] = dePedazo(x, t), w = (t - x.t0) / FUNDE; if (w >= 1 || !antes || antes.p === x.p) return { pose: p, clave: k };
  const [p0, k0] = dePedazo(antes, x.t0 - 1e-3), m = E.mezclar(p0, p, suave(Math.max(0, w))); m.subirL = (p.subirL || 0) * w;
  return { pose: { ...m, manos: p.manos, cara: p.cara, mano: p.mano, objetos: p.objetos }, clave: `${k0}>${k}~${w.toFixed(1)}` }; }

// HABLAR CON ALGUIEN: hay muchas maneras, cada una con su manera de escuchar. Cuál, según el contexto —lo que acaba de pasar,
// lo que tienen en la mano, lo que hay cerca—, que lo sabe quien llama; sin contexto, una al azar de las que van con
// quienes hablan (dos niñas, una grande con una niña…), sin repetir la de recién. Se turnan: a veces contesta la otra
const CHARLAS = {
  contar:        { oye: 'atender',      dice: (a, b) => `${a} le cuenta algo a ${b}` },
  preguntar:     { oye: 'dudar',        dice: (a, b) => `${a} le pregunta algo a ${b}` },
  entusiasmarse: { oye: 'contagiarse',  dice: (a, b) => `${a} le habla con entusiasmo a ${b}` },
  secretear:     { oye: 'arrimarse',    dice: (a, b) => `${a} le cuenta un secreto a ${b}` },
  reirse:        { oye: 'reirse',       dice: (a, b) => `${a} y ${b} se ríen` },
  reprender:     { oye: 'aguantar',     dice: (a, b) => `${a} reta a ${b}` },
  consolar:      { oye: 'apenarse',     dice: (a, b) => `${a} consuela a ${b}` },
  quejarse:      { oye: 'compadecer',   dice: (a, b) => `${a} se queja con ${b}` },
  mostrar:       { oye: 'mirar_alla_izq', dice: (a, b) => `${a} le muestra algo a ${b}` },   // (de frente: la derecha de una es la izquierda de la otra)
  mostrar_izq:   { oye: 'mirar_alla',   dice: (a, b) => `${a} le muestra algo a ${b}` },
  timidez:       { oye: 'enternecerse', dice: (a, b) => `${a} le habla con timidez a ${b}` },
};
const grande = av => av.tipo === 'mujer' || av.tipo === 'hombre';
function charlasDe(a, b){   // (las que van con quien habla y quien escucha, sin contexto)
  if (a.nombre === 'Matthew') return ['timidez', 'contar', 'preguntar', 'reirse'];
  if (grande(a) && !grande(b)) return ['contar', 'preguntar', 'reprender', 'reirse'];
  if (!grande(a) && grande(b)) return ['contar', 'preguntar', 'entusiasmarse', 'timidez', 'quejarse'];
  return ['contar', 'preguntar', 'secretear', 'reirse', 'quejarse', ...(grande(a) ? [] : ['entusiasmarse', 'timidez'])]; }
// el contexto, dicho en general (lo arma cada playground): de quien habla y de la otra, lo último que hicieron (el nombre de la
// acción o del gesto) y lo que llevan; y hacia qué lado de quien habla hay algo que mostrar (1 derecha, -1 izquierda)
const TRISTE = /llorar|preocupada|nerviosa|caerse|marea|golpe|cabeza_gacha/, ALEGRE = /bailar|hurra|saltar|saltitos/;
// (pasó: lo que acaba de pasar manda —con eso empiezan—; hay: lo que llevan o tienen cerca, solo a veces; triste: después de
// un mal rato no se ríen ni se retan)
function contexto({ hizo = '', hizoOtra = '', lleva, llevaOtra, lado } = {}){
  let paso = [], triste = false;
  if (TRISTE.test(hizoOtra)) { paso = ['consolar']; triste = true; } else if (TRISTE.test(hizo)) { paso = ['quejarse']; triste = true; }
  else if (hizo === 'pedir_perdon' || hizoOtra === 'perdonar') paso = ['timidez']; else if (hizoOtra === 'pedir_perdon') paso = ['consolar'];
  else if (ALEGRE.test(hizoOtra + ' ' + hizo)) paso = ['reirse', 'entusiasmarse']; else if (/entregar|recibir/.test(hizo + hizoOtra)) paso = ['entusiasmarse'];
  else if (deQue(hizo) === 'leer') paso = ['contar', 'entusiasmarse']; else if (deQue(hizoOtra) === 'leer') paso = ['preguntar']; else if (hizo === 'soñar') paso = ['secretear', 'contar'];
  const hay = []; if (lleva === 'botella') hay.push('secretear'); else if (lleva) hay.push('contar'); if (llevaOtra) hay.push('preguntar'); if (lado) hay.push(lado > 0 ? 'mostrar' : 'mostrar_izq');
  return { paso, hay, triste }; }
let ultimaCharla = null;
// avs: las dos (0 empieza hablando); con: [conQuien de la 0, de la 1]; ctx(quién): su contexto ahora
function charla(avs, con, ctx = () => ({})){
  const T = [], ya = [false, false]; let fin = 0, seguidas = 0, triste = false;
  const otra = () => { const u = T[T.length - 1], l = !u ? 0 : seguidas >= 2 || Math.random() < .4 ? 1 - u.l : u.l; seguidas = u && u.l === l ? seguidas + 1 : 1;
    const c = contexto(ctx(l)), va = L => L.filter(n => n !== ultimaCharla && !(triste && /reirse|entusiasmarse|reprender/.test(n))); triste ||= c.triste;
    // (lo que acaba de pasar, una vez cada una, y lo primero; lo que hay cerca, una de cada tres; si no, cualquiera)
    let ops = !ya[l] ? c.paso : []; ya[l] = true; if (!ops.length && Math.random() < .35) ops = va(c.hay); if (!ops.length) ops = va(charlasDe(avs[l], avs[1 - l]));
    const tipo = ops[Math.floor(Math.random() * ops.length)]; ultimaCharla = tipo;
    const dur = 3.2 + 2.2 * Math.random(), ped = n => { const C = clip(avs[n], 'linea_' + (n === l ? tipo : CHARLAS[tipo].oye), con?.[n]); return deClip((n === l ? 'h_' : 'o_') + (n === l ? tipo : CHARLAS[tipo].oye), C); };
    T.push({ tipo, l, t0: fin, dur, de: [0, 1].map(n => ({ p: ped(n), t0: fin })) }); fin += dur; if (T.length > 3) T.shift(); };
  const en = t => { while (t >= fin) otra(); let i = T.length - 1; while (i > 0 && t < T[i].t0) i--; return i; };
  return { ahora(t){ const x = T[en(t)]; return { tipo: x.tipo, l: x.l, dice: CHARLAS[x.tipo].dice(avs[x.l].nombre, avs[1 - x.l].nombre) }; },
    lado: n => ({ cuadro(t){ const i = en(t); return funde(T[i].de[n], T[i - 1]?.de[n], t); } }) }; }   // (lo que hace una de las dos)
// el tono de una línea escrita, por lo que dice (en las escenas, cuando el guion no pone #cuerpo)
const TONOS = [[/secreto|no le digas|no se lo digas|chist|shh/i, 'secretear'], [/perd[oó]n|disculp|lo siento/i, 'timidez'], [/no llores|no te preocupes|pobrecita|tranquil/i, 'consolar'], [/\bja,? ?ja|qué risa|gracios[oa]/i, 'reirse'],
  [/cómo te atreves|qué vergüenza|ana shirley|te prohíb|deberías|no debes/i, 'reprender'], [/\bay\b|qué desgracia|qué horror|me siento mal|estoy harta/i, 'quejarse'], [/\?/, 'preguntar'], [/!/, 'entusiasmarse']];
const DE_ACOTACION = { enojada: 'reprender', furiosa: 'reprender', molesta: 'reprender', triste: 'quejarse', llorando: 'quejarse', solloza: 'quejarse', lagrimea: 'quejarse', preocupada: 'quejarse', dolorida: 'quejarse', avergonzada: 'timidez', se_rie: 'reirse', emocionada: 'entusiasmarse', feliz: 'entusiasmarse', seria: 'contar', soñadora: 'contar' };
const tono = (texto, marcas) => { const m = marcas?.find(m => DE_ACOTACION[m[1]]); return m ? DE_ACOTACION[m[1]] : (TONOS.find(([re]) => re.test(texto || '')) || [0, 'contar'])[1]; };   // (si el guion dice cómo lo dice, eso manda)
// ---------------------------------------------------------------- del motor al gesto
// (lo que dice el cuadro del motor —su gesto, o lo que está haciendo; lo que tiene en la mano— → el gesto y la cosa de aquí.
// Lo usan las dos escenas: la del 3D, escena.html, y la del juego, tools/aerea/aerea.html)
const GESTO = { echarse_en_la_cama: 'llorar_en_la_cama', sollozar: 'llorar_en_la_cama', secarse_al_fuego: 'secarse_al_fuego', meterse_al_lago: 'chapotear', revisar_los_manzanos: 'revisar_la_rama', mecer_la_muneca: 'mecer_la_muneca', ...Object.fromEntries(['subir_a_la_calesa', 'bajar_de_la_calesa', 'enganchar', 'atar_la_cuerda', 'soltar_la_cuerda', 'dar_la_mano', 'soltar_la_mano'].map(x => [x, x])), atender: 'escuchar', retar: 'linea_reprender', alzar_la_voz: 'linea_alzar_la_voz', bajar_la_cabeza: 'linea_cabeza_gacha', asentir_callada: 'linea_asentir', tocar_la_frente: 'acudir_preocupada',
  revolver: 'revolver', echar_al_fuego: 'avivar', ordeñar: 'ordeñar', comer: 'comer', pasar_la_pagina: 'leer', abrir_el_libro: 'leer',
  sacarse_el_sombrero: 'sacarse_el_sombrero', ponerse_el_sombrero: 'ponerse_el_sombrero', medirse_el_vestido: 'medirse_el_vestido', lucir_el_vestido: 'lucir_el_vestido', dejar: 'dejar', recoger: 'recoger', hablar: 'hablar', asentir: 'asentir', negar: 'negar', barrer: 'barrer', coser: 'coser', entregar: 'entregar',
  recibir: 'recibir', pedir_perdon: 'pedir_perdon', perdonar: 'perdonar', hachazo: 'hachar', clavar: 'clavar', fregar: 'fregar', arreglar_la_mesa: 'arreglar_la_mesa', amasar: 'amasar', batir: 'batir', colar: 'colar', rezar: 'rezar', descansar: 'descansar', respirar_dormida: 'dormir', acomodarse: 'dormir',
  sacar_de_la_alacena: 'sacar_de_la_alacena', poner_en_la_mesa: 'poner_en_la_mesa',
  servir: 'servir', tomar_cordial: 'tomar_cordial', marearse: 'marearse', marearse_sentada: 'marearse_sentada', llorar_a_la_mesa: 'llorar_a_la_mesa', buscar_arriba: 'buscar_arriba', buscar_en_las_repisas: 'buscar_en_las_repisas', subirse_al_banquito: 'subirse_al_banquito', abrir_la_puerta: 'abrir_la_puerta', cerrar_la_puerta: 'cerrar_la_puerta', tomar_te: 'beber', esperar_nerviosa: 'esperar_nerviosa', esperar_en_la_ventana: 'esperar_nerviosa',
  pasearse_nerviosa: 'esperar_nerviosa', poner_tetera: 'avivar', servir_y_dar: 'servir_y_dar', conversar_sentada: 'conversar_sentada', un_sorbo: 'un_sorbo',
  un_trago: 'un_trago', un_sorbo_lento: 'un_sorbo_lento', servirse: 'servirse', hacer_te: 'revolver', servir_te: 'servir_te', levantarse_mareada: 'marearse',
  descansar_mareada: 'mareada_en_el_sofa', sentarse_ayudada: 'mareada_en_el_sofa', ayudar_a_sentarse: 'acudir_preocupada', /* (cómo quedan; mientras la sienta, ver sentarla) */ acudir_preocupada: 'acudir_preocupada', cuidar_de_rodillas: 'cuidar_de_rodillas', sostener_del_brazo: 'llevar_del_brazo', llevar_del_brazo: 'llevar_del_brazo', dejarse_llevar: 'dejarse_llevar', mirar_desde_la_puerta: 'mirar_desde_la_puerta', mirar_irse: 'mirar_irse', detenerse_mareada: 'marearse' };
for (const [n, posts] of Object.entries(EN_POSTURA)) for (const p of posts) GESTO[n + NOMBRE_POST[p]] = n + NOMBRE_POST[p];   // (y en el lenguaje: gesto: 'leer_en_el_suelo')
const POR_VERBO = { rezar: 'rezar', descansar: 'descansar', barrer: 'barrer', coser: 'coser', remendar: 'coser', cocinar: 'revolver', leer: 'leer', desayunar: 'comer', comer: 'comer', cenar: 'comer', ordeñar: 'ordeñar', tomar_te: 'beber', amasar: 'amasar', batir_mantequilla: 'batir', lavar_platos: 'fregar', dar_de_comer: 'dar_de_comer', dormir: 'dormir', sonar_despierta: 'soñar',
  tejer: 'tejer', fumar_pipa: 'fumar_pipa', trabajar_el_campo: 'azadonar', partir_lena: 'hachar', arreglar_cerca: 'clavar', mirar_las_vacas: 'acodarse', mirar_por_la_ventana: 'acodarse', regar: 'regar', lavar_ropa: 'lavar_ropa', planchar: 'planchar', hacer_conservas: 'revolver' };
const MANO = { 'vestido': 'vestido', 'leño': 'tronco', 'lena': 'tronco', 'cuchara': 'cuchara', 'libro': 'libro', 'leche': 'leche', 'baldes': 'baldes', 'dos baldes vacíos': 'baldes', 'ropa_sucia': 'ropa_sucia', 'ropa_limpia': 'ropa_limpia', 'plato': 'plato', 'taza': 'taza', 'huevos': 'cesta_huevos', 'escoba': 'escoba', 'flores': 'flores', 'tela': 'tela', 'botella': 'botella', 'vaso': 'vaso', 'tazas': 'tazas', 'cordial': 'vaso', 'tetera': 'tetera' };
const MAREA = new Set(['marearse', 'marearse_sentada', 'mareada_en_el_sofa', 'dejarse_llevar', 'sentarse_ayudada']);   // (después de estos gestos, se camina mareada)
// (lo que un gesto deja en blanco en las manos —'manzana', lo que diga el motor; 'otra', en la otra mano, si son dos—)
// (LO QUE VA DE A DOS, o de una manera cuando se camina: los baldes, uno en cada mano; lo de palo, parado como un bastón)
// (EN UNA SOLA MANO, los dos baldes juntos: la otra queda libre para el banquito, o para tomar algo)
const DE_UNA = { baldes: 'dos_baldes', leche: 'dos_baldes_leche' }, enUna = k => DE_UNA[k] || PAREJA[k]?.[1] || k;
const PAREJA = { baldes: [null, 'dos_baldes'], leche: ['balde_leche', 'balde_leche'], ...Object.fromEntries(['escoba', 'hacha', 'azada', 'horqueta'].map(k => [k, [null, 'palo_' + k]])) };
// (LOS UTENSILIOS de cada gesto: están en su lugar; quien los necesita los va a buscar primero, y después los devuelve)
const UTILES = { ordeñar: ['baldes', 'banquito'], barrer: ['escoba'], regar: ['regadera'], hachar: ['hacha'], azadonar: ['azada'], dar_de_comer: ['horqueta'], clavar: ['martillo'], echar: ['maiz'] };
const NOMBRE_UTIL = { baldes: 'los baldes', banquito: 'el banquito', escoba: 'la escoba', regadera: 'la regadera', hacha: 'el hacha', azada: 'la azada', horqueta: 'la horqueta', martillo: 'el martillo', maiz: 'el balde del maíz' };
// (las manos de un gesto, con la cosa de verdad: si va de a dos, las dos)
const conCosa = (manos, cosa) => { const M = manos.map(x => enMano(x, cosa)), D2 = PAREJA[cosa]; if (D2?.[0] && manos.includes('manzana')) for (const l of [0, 1]) M[l] ||= D2[l]; return M; };
const enMano = (x, cosa) => x === 'manzana' ? (cosa === 'tazas' ? 'taza_vacia' : PAREJA[cosa]?.[1] || cosa) : x === 'otra' ? (cosa === 'tazas' ? 'taza_vacia' : null) : x;
// (lo que lleva quien no está haciendo un gesto con eso: lo de la mesa, con el antebrazo por delante; lo demás, colgando)
function llevar(av, p, cosa){
  if (Array.isArray(cosa)) { if (cosa.length < 2) return llevar(av, p, cosa[0]); p.mano = [cosa[1], cosa[0]].map(enUna); p.manos = ['agarra', 'agarra']; return p; }   // (dos cosas: una en cada mano)
  if (PAREJA[cosa]) { p.mano = [...PAREJA[cosa]]; p.manos = p.mano.map(k => k ? 'agarra' : 'relajada'); if (/^palo_(escoba|azada|horqueta)/.test(p.mano[1] || '')) { const r = E.armar(av, p); p = mano(av, p, 1, delPecho(r, 6.5, 5, -9)); } return p; }
  if (/^ropa_/.test(cosa)) { p.mano = [null, cosa]; p.manos = ['agarra', 'agarra']; const r = E.armar(av, p); for (const l of [0, 1]) p = mano(av, p, l, delPecho(r, 5.4 * (l ? 1 : -1), 10, -11)); return p; }   // (el canasto, con los dos brazos por delante)
  const dos = cosa === 'tazas'; p.mano = dos ? ['taza_vacia', 'taza_vacia'] : [null, cosa]; if (!/^(vaso|taza|tazas|botella|tetera)$/.test(cosa)) return p;
  const r = E.armar(av, p); for (const l of dos ? [0, 1] : [1]) p = mano(av, p, l, delPecho(r, 3.4 * (l ? 1 : -1), 6.5, -8)); if (cosa === 'vaso') p.vaso = 0; return p; }
const enLaMesa = queda => queda.flatMap(q => q === 'tazas' ? ['taza_vacia', 'taza_vacia'] : [q]);   // (lo que el motor dice que queda en la mesa, cosa por cosa)
// (se agrega a lo que ya hay: servir el té llena las tazas que estaban puestas)
function dejarEn(L, queda, cosaDe = x => x){ for (const q of enLaMesa(queda)) { const i = q === 'taza' ? L.findIndex(x => cosaDe(x) === 'taza_vacia') : -1; if (i >= 0) L[i] = 'taza'; else L.push(q); } return L; }
// (en el cuadro i de un gesto que no se repite: ¿lo que dice el motor que tiene en la mano, todavía no lo toma, o ya lo dejó?)
function soltado(C, i, cosa){
  if (!C || C.repite || !cosa) return null; const una = enMano('manzana', cosa), tiene = f => f.mano?.some(x => x && enMano(x, cosa) === una); if (tiene(C.cuadros[i])) return null;
  return C.cuadros.slice(0, i).some(tiene) ? 'dejo' : C.cuadros.slice(i).some(tiene) ? 'todavia_no' : null; }
// (lo que se hace al lado de la otra, no en el puesto propio: servirle, y ponerle su vaso)
const ALADO = r => r?.que === 'servir_un_vaso' || (r?.que === 'poner_en_la_mesa' && r.cuadro?.mano === 'vaso');
// (una que ayuda a otra: 'sostener' —llega a su lado y la toma del brazo— y 'llevar' —va pegada a ella, a su paso—)
const AYUDA = { sostener_del_brazo: 'sostener', llevar_del_brazo: 'llevar' };
/* (DEL BRAZO, POR EL CAMINO: en el motor, quien lleva a otra del brazo la sigue; si la otra camina hasta otro lugar, los dos registros
   dicen solo que van. Aquí se les pone lo que hacen —la lleva, y se deja llevar—, y la que va del brazo, antes: la otra se acomoda a ella) */
function delCamino(pasos){
  const ult = {}; for (const p of pasos) { if (p.dice) continue; const a = ult[p.q];
    if (p.va && p.sigue && AYUDA[a?.que] === 'llevar' && a.cuadro?.mira === p.sigue) { p.que = 'llevar_del_brazo'; p.cuadro = { ...p.cuadro, mira: p.sigue, cara: 'preocupada' };
      const o = pasos.find(x => !x.dice && x.q === p.sigue && x.s === p.s && x.va); if (o) { o.que = 'dejarse_llevar'; o.cuadro = { ...o.cuadro, mira: null, cara: 'mareada' }; } }
    ult[p.q] = p; }
  const con = (p, i) => { for (let j = i - 1; j >= 0; j--) if (!pasos[j].dice && pasos[j].q === p.q) return AYUDA[pasos[j].que] === 'llevar' && pasos[j].va; return false; };   // (quien venía llevándola)
  const luego = new Set(pasos.filter((p, i) => !p.dice && (con(p, i) || (p.va && AYUDA[p.que] === 'llevar'))));
  return pasos.map((p, i) => [p, i]).sort(([a, i], [b, j]) => a.s - b.s || (!!a.dice - !!b.dice && (luego.has(a) || luego.has(b)) ? !!a.dice - !!b.dice : 0) || luego.has(a) - luego.has(b) || i - j).map(x => x[0]); }
/* EL SALTO CORRIENDO: sin parar la carrera, se impulsa con el pie que está atrás, vuela con las piernas abiertas —una adelante,
   la otra atrás; los brazos, al revés— y cae en el pie de adelante, justo en el paso en que sigue corriendo.
   anda(f): su pose andando, a la fase f; fase: la de ahora; k: qué tan grande (1: a toda carrera). → { dur, vuela: [desde, hasta],
   fase: en cuál sigue, pose(t) } */
function brinco(av, anda, fase, k = 1){
  const m = E.medidas(av), T1 = .15, T2 = .66, DUR = .88, muslo = (f, l) => anda(f).piernas[l][0];
  const tope = l => { let mejor = 0; for (let i = 1; i < 32; i++) if (muslo(i / 32, l) > muslo(mejor, l)) mejor = i / 32; return mejor; };   // (cuándo tiene esa pierna más adelante)
  const T = [tope(0), tope(1)], falta = l => ((T[l] - fase) % 1 + 1) % 1, a = falta(0) < falta(1) ? 0 : 1, sigue = (T[a] + .05) % 1;   // (a: la que va adelante)
  const vec = p => [p.inclinar || 0, p.girar || 0, p.cabeza?.[0] || 0, p.cabeza?.[1] || 0, ...p.brazos.flat(), ...p.piernas.flatMap(q => [q[0], q[1], q[2], q[3] ?? q[2] - q[0]])];
  const cl = (inc, gir, cab, bA, bB, pA, pB) => vec({ inclinar: inc, girar: a ? gir : -gir, cabeza: [0, cab], brazos: a ? [bB, bA] : [bA, bB], piernas: a ? [pB, pA] : [pA, pB] });   // (A: el lado de la pierna de adelante)
  const V0 = vec(anda(fase)), V1 = vec(anda(sigue)), x = .55 + .45 * k, hacia = v => v.map((b, i) => { const p = V0[i] + (V1[i] - V0[i]) * .5; return p + (b - p) * x; });
  const K = [[-.06, vec(anda(fase - .1))], [0, V0], [T1, hacia(cl(12, 8, -8, [-28, 16, 45], [88, 14, 60], [66, 5, 82, 4], [-24, 4, 8, -14]))], [.38, hacia(cl(7, 12, -10, [-46, 38, 24], [116, 30, 28], [80, 5, 30, -28], [-40, 6, 44, -8]))],
    [T2, hacia(cl(12, 4, -6, [-6, 34, 36], [58, 28, 42], [38, 4, 16, -10], [-22, 6, 66, 10]))], [.75, hacia(cl(20, 0, -10, [6, 24, 48], [28, 22, 50], [36, 4, 48, 12], [-4, 5, 84, 20]))], [DUR, V1], [DUR + .06, vec(anda(sigue + .1))]];
  const cadera = p => E.armar(av, p).cad[0][2], h0 = cadera(anda(fase)), h1 = cadera(anda(sigue));
  return { dur: DUR, vuela: [T1, T2], fase: sigue, adelante: a, pose(t){
    t = Math.max(0, Math.min(DUR, t)); let j = 1; while (j < K.length - 3 && t > K[j + 1][0]) j++;
    const [[ta, A], [tb, B], [tc, C], [td, D]] = K.slice(j - 1, j + 3), d = tc - tb, u = (t - tb) / d, u2 = u * u, u3 = u2 * u;   // (una curva que pasa por las claves sin detenerse en ellas)
    const v = B.map((b, i) => (2 * u3 - 3 * u2 + 1) * b + (u3 - 2 * u2 + u) * d * (C[i] - A[i]) / (tc - ta) + (3 * u2 - 2 * u3) * C[i] + (u3 - u2) * d * (D[i] - b) / (td - tb));
    const p = { inclinar: v[0], girar: v[1], cabeza: [v[2], v[3]], brazos: [v.slice(4, 7), v.slice(7, 10)], piernas: [v.slice(10, 14), v.slice(14, 18)], ancla: 'cadera' }, s = (t - T1) / (T2 - T1);
    for (const q of p.piernas) q[2] = Math.max(0, q[2]);
    const alto = h0 + (h1 - h0) * suave(t / DUR) + (s > 0 && s < 1 ? 4 * s * (1 - s) * .5 * k * m.L : 0);
    p.alto = Math.max(alto, cadera(p)); return p; } }; }   // (cadera(p): con el pie más bajo en el suelo; menos que eso, lo atravesaría)
/* ACOSTARSE, DE VERDAD. Una curva que pasa por las claves sin detenerse en ellas (como la del brinco): cada clave, [cuándo, pose,
   y lo demás que cambia: números] */
const vecDe = p => [p.inclinar || 0, p.girar || 0, p.cabeza?.[0] || 0, p.cabeza?.[1] || 0, ...p.brazos.flat(), ...p.piernas.flatMap(q => [q[0], q[1], q[2], q[3] ?? q[2] - q[0]]), p.arquear || 0, p.ladear || 0];
function curva(K, t){
  t = Math.max(K[0][0], Math.min(K[K.length - 1][0], t)); let j = 0; while (j < K.length - 2 && t > K[j + 1][0]) j++;
  const v = k => [...vecDe(k[1]), ...(k[2] || [])], B = v(K[j]), C = v(K[j + 1]), tb = K[j][0], tc = K[j + 1][0], d = tc - tb, u = (t - tb) / d, u2 = u * u, u3 = u2 * u;
  const A = j ? v(K[j - 1]) : null, D = j < K.length - 2 ? v(K[j + 2]) : null;   // (en las puntas, parte y llega quieta)
  const x = B.map((b, i) => { const a = A ? (C[i] - A[i]) / (tc - K[j - 1][0]) : 0, e = D ? (D[i] - b) / (K[j + 2][0] - tb) : 0, lim = (m, p, q) => p * q <= 0 ? 0 : Math.sign(m) * Math.min(Math.abs(m), 3 * Math.abs(p), 3 * Math.abs(q));   // (sin pasarse de las claves)
    const de = (C[i] - b) / d, an = A ? (b - A[i]) / (tb - K[j - 1][0]) : de, si = D ? (D[i] - C[i]) / (K[j + 2][0] - tc) : de;
    return (2 * u3 - 3 * u2 + 1) * b + (u3 - 2 * u2 + u) * d * lim(a, an, de) + (3 * u2 - 2 * u3) * C[i] + (u3 - u2) * d * lim(e, de, si); });
  return { pose: { inclinar: x[0], girar: x[1], cabeza: [x[2], x[3]], brazos: [x.slice(4, 7), x.slice(7, 10)], piernas: [x.slice(10, 14), x.slice(14, 18)], arquear: x[18], ladear: x[19], ancla: 'cadera' }, mas: x.slice(20) }; }
/* LAS MANOS QUE SOSTIENEN, a lo largo de un movimiento. en(t) → { pose, x, y, rumbo }; A: [mano, punto (x, y, z en el mundo), desde, llega, suelta, hasta];
   piso: la altura de lo que sostiene —el suelo, el colchón—: el codo se dobla hacia atrás y llega a apoyarse, pero nunca se hunde.
   Se calcula una vez, en cuadros seguidos, cada uno a partir del anterior (así el brazo no salta). → t => los brazos */
function sostener(av, en, dur, A, piso){
  const m = E.medidas(av), N = Math.ceil(dur / .1), F = Array.from({ length: N + 1 }, (_, i) => { const s = en(i / N * dur); return { s, b: s.pose.brazos.map(b => [...b]), w: [0, 0] }; }), LIM = [[-62, 170], [-20, 120], [0, 150]];
  for (const [l, pt, a, b, c, d] of A) { let B = null;
    F.forEach((f, i) => { const u = i / N * dur; if (u <= a || u >= d) return; const w = u < b ? suave((u - a) / (b - a)) : u > c ? suave((d - u) / (d - c)) : 1, p = { ...f.s.pose, brazos: f.s.pose.brazos.map(x => [...x]) }, o = { rumbo: f.s.rumbo, x: f.s.x, y: f.s.y };
      const cuesta = (Q, de) => { p.brazos[l] = Q; const r = E.armar(av, p, o), q = r.mano[l], z = r.codo[l][2] - piso - m.gBrazo * 1.05; return Math.hypot(q[0] - pt[0], q[1] - pt[1], q[2] - pt[2]) + (z < 0 ? -4 * z : .05 * z) + 4 * Math.max(0, piso + .8 - r.muneca[l][2]) + (de ? .006 * Q.reduce((v, x, j) => v + Math.abs(x - de[j]), 0) : 0); };
      let mejor = null, nota = 1e9; for (const ini of B ? [B] : [[-40, 24, 20], [-50, 30, 60], [-10, 20, 30]]) { let Q = [...ini], n = cuesta(Q, B); for (const g of [12, 5, 2, .7]) for (let k = 0, va = true; va && k < 24; k++) { va = false; for (let j = 0; j < 3; j++) for (const e of [-g, g]) { const C = [...Q]; C[j] = Math.max(LIM[j][0], Math.min(LIM[j][1], C[j] + e)); const v = cuesta(C, B); if (v < n - 1e-4) { n = v; Q = C; va = true; } } } if (n < nota) { nota = n; mejor = Q; } }
      B = mejor; f.b[l] = f.b[l].map((v, j) => v + (B[j] - v) * w); f.w[l] = Math.max(f.w[l], w); }); }
  return t => { const u = Math.max(0, Math.min(1, t / dur)) * N, i = Math.min(N - 1, Math.floor(u)), k = u - i, P = F[i], Q = F[i + 1]; return { brazos: P.b.map((b, l) => b.map((v, j) => v + (Q.b[l][j] - v) * k)), w: P.w.map((v, l) => v + (Q.w[l] - v) * k) }; }; }
const conSosten = (pose, h) => { pose.brazos = h.brazos; if (Math.max(...h.w) > .5) pose.manos = h.w.map(w => w > .5 ? 'palma' : 'relajada'); return pose; };
/* en el suelo: planta las manos atrás con una rodilla arriba, baja hasta los codos, redondea la espalda —toca primero la cintura, después
   los hombros—, y al final la cabeza; estira la pierna y suelta los brazos */
const AL_SUELO = [[0, () => base('sentada_suelo')],
  [.6, () => ({ inclinar: -16, cabeza: [0, 10], brazos: [[-36, 24, 24], [-36, 24, 24]], piernas: [[90, 7, 4, 0], [114, 8, 50, null]] })],
  [1.25, () => ({ inclinar: -34, arquear: -10, girar: 3, cabeza: [0, 18], brazos: [[-46, 24, 60], [-46, 24, 60]], piernas: [[90, 7, 4, 0], [122, 8, 72, null]] })],
  [1.95, () => ({ inclinar: -58, arquear: -20, girar: 2, cabeza: [0, 26], brazos: [[-36, 24, 76], [-36, 24, 76]], piernas: [[90, 6, 4, 0], [122, 8, 74, null]] })],
  [2.55, () => ({ inclinar: -80, arquear: -5, cabeza: [0, 14], brazos: [[-8, 20, 40], [-8, 20, 40]], piernas: [[90, 5, 4, 0], [112, 7, 48, null]] })],
  [3.2, () => base('acostada')]], DEL_SUELO_DUR = 2;
E.TRANSICIONES.acostarse.dur = 3.2;
const SUELO_DE = new Map();
function alSuelo(av){ const m = E.medidas(av), k = Object.values(m).map(v => typeof v === 'number' ? v.toFixed(2) : v).join(); if (SUELO_DE.has(k)) return SUELO_DE.get(k);
  const K = AL_SUELO.map(([a, f]) => { const p = f(); return [a, p]; }), z = ['sentada_suelo', 'acostada'].map(n => E.armar(av, base(n), { rumbo: 0 }).cadera[2]); for (const q of K) q[2] = [q[0] < .1 ? z[0] : z[1]];
  const en = t => { const { pose, mas } = curva(K, t); pose.alto = mas[0]; return { pose, x: 0, y: 0, rumbo: 0 }; }, c = E.armar(av, { ...base('acostada') }, { rumbo: 0 }).cadera;
  const h = sostener(av, en, 3.2, [0, 1].map(l => [l, [c[0] + (l ? 1 : -1) * (m.hombros + 2.4), c[1] - m.tronco * .34, m.mano * .6], .08 + .1 * l, .55 + .1 * l, 2.15, 2.9]), 0), q = t => conSosten(en(t).pose, h(t)); if (SUELO_DE.size > 40) SUELO_DE.clear(); SUELO_DE.set(k, q); return q; }
{ const antes = E.transicion; E.transicion = (av, nombre, seg, o = {}) => { if (nombre !== 'acostarse') return antes(av, nombre, seg, o);
  const s = antes(av, nombre, 0, o); return { ...s, pose: alSuelo(av)(Math.max(0, Math.min(3.2, seg * 3.2 / E.TRANSICIONES[nombre].dur))) }; }; }   // (la cadera, donde estaba)
/* en la cama: de espaldas a ella, se sienta en el borde, planta una mano hacia la almohada, sube una pierna y después la otra —dobladas—,
   se corre al centro con las manos, se estira a buscar la colcha y baja de a poco sobre un codo: la cintura, los hombros y al final la cabeza.
   S: { p: dónde queda la cadera acostada, rumbo: el de acostada, lado: [ux, uy] hacia dónde se baja, alto: del colchón }
   → { dur, pie: dónde se para, rumbo: hacia dónde mira ahí, en(t): { pose, x, y, rumbo } }. Para levantarse, al revés: en(dur − t) */
function aLaCama(av, S){
  const CAMA = S.alto ?? 14, rumbo = (Math.atan2(S.lado[0], S.lado[1]) * 180 / Math.PI + 360) % 360, giro = ((S.rumbo - rumbo + 540) % 360) - 180, T0 = E.TRANSICIONES.sentarse.dur;
  const fin = clip(av, 'dormir').cuadros[0], m = E.medidas(av), borde = 12, fuera = Math.min(9.5, borde + 1.2 - m.muslo * .45), h0 = CAMA + .35 + m.fondo * .95, h1 = E.armar(av, fin, { rumbo: S.rumbo }).cadera[2] + CAMA - 14;
  const sit = E.transicion(av, 'sentarse', T0, { rumbo, x: 0, y: 0 }), pie = [S.p[0] + S.lado[0] * fuera - sit.x, S.p[1] + S.lado[1] * fuera - sit.y], sube = h0 - E.armar(av, sit.pose, { rumbo }).cadera[2];
  const d = giro > 0 ? 1 : 0, a = 1 - d, sg = a ? 1 : -1, dos = (lejos, cerca) => d ? [cerca, lejos] : [lejos, cerca];   // (d: el lado de los pies de la cama —esa pierna sube primero—; a: la mano de la almohada, que después queda del lado libre)
  const br = (x, y) => [0, 1].map(l => l === a ? x : y);
  const K = [[0, base('sentada'), [h0, fuera, 0]],
    [.5, { inclinar: 6, ladear: sg * 6, cabeza: [0, 6], brazos: br([-10, 24, 14], [34, 6, 40]), piernas: dos([92, 6, 84, null], [90, 6, 86, null]) }, [h0, fuera, .02]],
    [1.15, { inclinar: -8, ladear: sg * 15, cabeza: [0, 8], brazos: br([-20, 34, 14], [44, 8, 40]), piernas: dos([116, 16, 70, null], [91, 4, 84, null]) }, [h0, fuera, .16]],
    [1.75, { inclinar: -13, ladear: sg * 17, cabeza: [0, 10], brazos: br([-26, 34, 14], [30, 12, 30]), piernas: dos([119, 22, 60, null], [106, 2, 74, null]) }, [h0, fuera * .95, .48]],
    [2.35, { inclinar: -16, ladear: sg * 11, cabeza: [0, 12], brazos: br([-34, 28, 20], [-20, 24, 20]), piernas: dos([114, 9, 50, null], [120, 5, 64, null]) }, [h0, fuera * .72, .86]],
    [2.95, { inclinar: -14, ladear: sg * 4, cabeza: [0, 10], brazos: br([-36, 24, 22], [-36, 24, 22]), piernas: dos([104, 7, 30, null], [114, 6, 50, null]) }, [h0, fuera * .3, 1]],
    [3.5, { inclinar: -4, cabeza: [0, 4], brazos: br([-10, 20, 24], [-10, 20, 24]), piernas: dos([92, 5, 6, 0], [102, 5, 26, null]) }, [h0, 0, 1]],
    [4.15, { inclinar: 33, cabeza: [0, 2], brazos: [[78, 8, 14], [78, 8, 14]], piernas: [[92, 4, 6, 0], [92, 4, 6, 0]] }, [h0, 0, 1]],   // (se estira hacia los pies: la colcha está allá)
    [4.5, { inclinar: 34, cabeza: [0, 4], brazos: [[78, 8, 14], [78, 8, 14]], piernas: [[92, 4, 6, 0], [92, 4, 6, 0]] }, [h0, 0, 1]],
    [5.3, { inclinar: -18, arquear: -12, ladear: sg * 4, cabeza: [0, 14], brazos: br([-30, 24, 40], [50, 8, 50]), piernas: [[90, 4, 4, 0], [90, 4, 4, 0]] }, [h0, 0, 1]],
    [6.1, { inclinar: -52, arquear: -22, ladear: sg * 3, cabeza: [0, 26], brazos: br([-36, 24, 70], [44, 8, 74]), piernas: [[90, 4, 4, 0], [90, 4, 4, 0]] }, [(h0 * 2 + h1) / 3, 0, 1]],
    [6.9, { ...fin, inclinar: -84, arquear: -4, cabeza: [0, 10], brazos: br([20, 12, 80], [34, 8, 92]) }, [h1, 0, 1]],
    [7.5, { ...fin, brazos: [[34, 8, 96], [34, 8, 96]] }, [h1, 0, 1]],
    [8.1, fin, [h1, 0, 1]]], T1 = 8.1, f = [Math.sin(S.rumbo * E.RAD), Math.cos(S.rumbo * E.RAD)];
  const suelta = t => { const { pose, mas: [alto, l, g] } = curva(K, t); pose.alto = alto; return { pose, x: S.p[0] + S.lado[0] * l, y: S.p[1] + S.lado[1] * l, rumbo: (rumbo + giro * g + 360) % 360 }; };
  const en_ = (u, v) => [S.p[0] + S.lado[0] * u + f[0] * v, S.p[1] + S.lado[1] * u + f[1] * v, CAMA + .35 + m.mano * .6]; let manos = null;   // (un punto del colchón: u hacia el borde, v hacia los pies)
  const MANOS = [[a, en_(Math.min(10, fuera), -(m.cadera + 5 + m.tronco * .12)), .12, .6, 2.9, 3.5], [d, en_(-(m.cadera + 4), -m.tronco * .42), 1.95, 2.5, 3.15, 3.7], [a, en_(m.hombros + 2.2, -m.tronco * .3), 4.55, 5.2, 6.3, 7]];
  return { dur: T0 + T1, pie, rumbo, a, en(t){
    if (t < T0) { const s = E.transicion(av, 'sentarse', Math.max(0, t), { rumbo, x: pie[0], y: pie[1] }), k = suave(Math.max(0, Math.min(1, t / T0))); s.pose.asiento = null; s.pose.subir = sube * k; return { pose: s.pose, x: s.x, y: s.y, rumbo }; }
    const s = suelta(t - T0); if (t > T0) conSosten(s.pose, (manos ||= sostener(av, suelta, T1, MANOS, CAMA + .35))(t - T0)); return s; } }; }
const DEL_MOTOR = { enUna, aLaCama, brinco, paseo, dePaseo, delCamino, AYUDA, JUNTAS, delBrazo, sentarla, AYUDANTE, ALADO, soltado, enMano, conCosa, PAREJA, UTILES, NOMBRE_UTIL, llevar, dejarEn, GESTO, POR_VERBO, MANO, MAREA };

// (los gestos que se agregan desde otro archivo —gestos_sola.js: lo que hace quien juega sola—, y con qué se arman)
// LA LECHE: cuánto lleva ordeñado (k, de 0 a 1), puesto en la pose de «ordeñar». Se llena el primer balde; lleno, lo corre a su
// izquierda y acerca el otro, vacío, que esperaba a su derecha; y con los dos llenos se termina. LECHE_MIN: lo que dura, en
// minutos del reloj, cuando no lo manda el lenguaje (ahí, lo mismo); seg: lo que dura todo, en segundos (el cambio de balde toma siempre algo menos de dos)
const LECHE_MIN = 15;
function leche(av, pose, k, seg = 150){
  const CAMBIO = [.5 - Math.min(.06, .9 / seg), .5 + Math.min(.06, .9 / seg)];
  const ch = pose.objetos?.find(o => o.cosa === 'chorros'); if (!ch) return pose;
  const yb = ch.balde[1], c = Math.max(0, Math.min(1, (k - CAMBIO[0]) / (CAMBIO[1] - CAMBIO[0]))), a = tramo(c, .12, .5), b = tramo(c, .55, .88), l1 = Math.min(1, k / CAMBIO[0]), l2 = Math.max(0, Math.min(1, (k - CAMBIO[1]) / (1 - CAMBIO[1])));
  const uno = [-9 * a, yb + (5 - yb) * a, 2 * Math.sin(a * Math.PI)], dos = [9 * (1 - b), 5 + (yb - 5) * b, 2 * Math.sin(b * Math.PI)];
  let p = { ...pose, objetos: [...pose.objetos.filter(o => o.cosa !== 'balde' && o !== ch), { cosa: 'balde', en: uno, lleno: l1 }, { cosa: 'balde', en: dos, lleno: l2 }, ...(c === 0 || (c === 1 && k < 1) ? [{ ...ch, lleno: c ? l2 : l1 }] : [])] };
  if (c > 0 && c < 1) { const r = E.armar(av, p), asa = q => delSuelo(r, q[0], q[1], q[2] + 10.5); p = mano(av, p, 0, asa(uno), ida_y_vuelta(c, 0, .12, .5, .7)); p = mano(av, p, 1, asa(dos), ida_y_vuelta(c, .4, .55, .88, 1)); }
  return p; }
// (cuánta lleva alguien: lo que dice el lenguaje —V: el mundo en vivo—; si lo cortó una charla, sigue donde iba; y si nadie lo manda, a su paso)
function cuantaLeche(P, dt, ahora, V, q){
  const manda = !!(V && q && V.orden(q)?.verbo === 'ordeñar'), L = P.leche && ahora - P.leche.t < 40 && P.leche.k < 1 ? P.leche : { k: 0 }, seg = LECHE_MIN / (V?.vel || .1), k = manda ? V.avance(q, 'ordeñar') ?? L.k : Math.min(1, L.k + dt / seg);
  P.leche = { k, t: ahora, manda, seg }; return k; }
/* LA MISMA COSA, siempre con el mismo dibujo: el banquito y los baldes son los mismos en el suelo, en la mano y mientras se usan (si no,
   al tomarlos cambiaban de forma). El banquito es la cosa suelta de dibujo.js, puesta donde va la mano. EL BALDE se dibuja aquí: la pared
   de adelante tapa lo de adentro, así que la leche sólo se ve por la boca, y va subiendo; el asa llega hasta la mano que lo lleva */
const TABURETE = { cosa: 'banquito', a: 3.6, b: 3.6, alto: 5.2 }, LARGO_ASA = 9.4;
const BALDES = { balde: { n: 1 }, balde_leche: { n: 1, lleno: .9 }, maiz: { n: 1, lleno: .9, maiz: true }, dos_baldes: { n: 2 }, dos_baldes_leche: { n: 2, lleno: .9 } };   // (cuántos cuelgan de esa mano)
// L(a, b, z): un punto del balde (z desde su base); asa: dónde se toma, si no está parada en su sitio; de: los chorros que le caen
function balde(D, c, P, L, s, ob, t){ L = D.forma('balde', L);
  const al = 6, anillo = (z, R, n = 22) => Array.from({ length: n }, (_, k) => P(L(Math.cos(k / n * 2 * Math.PI) * R, Math.sin(k / n * 2 * Math.PI) * R, z)));
  const boca = anillo(al, 3.4), pie = anillo(0, 2.8), ll = Math.max(0, Math.min(1, ob.lleno || 0)), zl = .5 + (al - 1.1) * ll, traza = Q => { c.beginPath(); Q.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](q[0], q[1])); c.closePath(); };
  D.blob(c, D.casco([...boca, ...pie]), '#9db3bf'); const aro = anillo(al * .62, 3.18), med = (boca[0][0] + boca[11][0]) / 2, ab = pie[0][1] + pie[11][1] > boca[0][1] + boca[11][1];
  if (ab) D.linea(c, aro.filter(q => q[1] >= (aro[0][1] + aro[11][1]) / 2).sort((a, b) => a[0] - b[0]), 'rgba(80,95,108,.55)', .8, 5);
  D.blob(c, boca, '#6f828c');
  c.save(); traza(boca); c.clip(); traza(anillo(0, 2.8)); c.fillStyle = '#586a74'; c.fill();   // (el fondo)
  if (ll > .015) { const R = 2.8 + .6 * zl / al; traza(anillo(zl, R)); c.fillStyle = ob.maiz ? '#f2bc2c' : '#fbf8f0'; c.fill(); c.strokeStyle = 'rgba(70,42,26,.35)'; c.lineWidth = Math.max(.6, .16 * s); c.stroke(); }
  c.restore();
  if (ob.de) { const yb = (boca[0][1] + boca[11][1]) / 2; c.save(); c.beginPath(); boca.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](q[0], q[1])); c.closePath(); c.moveTo(-1e4, -1e4); c.lineTo(1e4, -1e4); c.lineTo(1e4, yb); let u = [...boca].sort((a, b) => b[0] - a[0]); for (const q of u.filter(q => q[1] <= yb)) c.lineTo(q[0], q[1]); c.lineTo(-1e4, yb); c.closePath(); c.clip();   // (los chorros: por el aire, y adentro sólo por la boca)
    ob.de.forEach(([a, b, z, f], k) => { if (f < .15) return; const fa = a * .2, fb = b * .2, pts = [0, .25, .5, .75, 1].map(u => P(L(a + (fa - a) * u + .25 * Math.sin(t * 40 + u * 9 + k), b + (fb - b) * u, z + (zl - z) * (u * u * .6 + u * .4)))); D.linea(c, pts, 'rgba(255,255,250,.95)', Math.max(1, .55 * s * f), k + 7);
      const q = P(L(fa, fb, zl)); c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.ellipse(q[0], q[1], 1.1 * s * f, .45 * s * f, 0, 0, 7); c.fill();
      for (let j = 0; j < 3; j++) { const ph = (t * 5 + j / 3 + k * .5) % 1, an = j * 2.1 + k, g = P(L(fa + Math.cos(an) * 1.4 * ph, fb + Math.sin(an) * 1.4 * ph, zl + 1.6 * Math.sin(ph * Math.PI))); c.beginPath(); c.arc(g[0], g[1], .22 * s, 0, 7); c.fill(); } }); c.restore(); }
  const m = ob.asa || [0, 0, al + 3.6], A = (x, f, h) => P(L(x * (1 - f) + m[0] * f, m[1] * f, al + (m[2] - al) * h)); D.linea(c, [A(-3.4, 0, 0), A(-3.4, .3, .62), A(-3.4, .72, .95), A(0, 1, 1), A(3.4, .72, .95), A(3.4, .3, .62), A(3.4, 0, 0)], 'rgba(70,80,90,.9)', .9, 3); }
// (LA REGADERA, colgando de la mano —el origen, el asa—: y hacia adelante; v: lo que se inclina. Entera, con su pico hasta la flor)
function regadera(D, c, P, L0, s, v, t){ L0 = D.forma('regadera', L0);
  const i = v * E.RAD, C = Math.cos(i), S = Math.sin(i), L = (x, y, z) => L0(x, y * C + z * S, z * C - y * S), an = (z, R) => Array.from({ length: 16 }, (_, k) => P(L(Math.cos(k / 8 * Math.PI) * R, Math.sin(k / 8 * Math.PI) * R, z)));
  const tubo = () => { for (const [col, w] of [['#3b2417', 1.75], ['#7fa08a', 1.05]]) D.linea(c, [P(L(0, 2, -6.6)), P(L(0, 5.4, -4.6)), P(L(0, 8.2, -.9))], col, w * 1.35 * s / 1, 2); const q = P(L(0, 8.6, -.5)); D.ell(c, q[0], q[1], 1.5 * s, 1.15 * s, '#4f6f5a', true); };
  const cuerpo = () => { D.blob(c, D.casco([...an(-2.8, 2.5), ...an(-9, 3.1)]), '#7fa08a'); D.blob(c, an(-2.8, 2.5), '#5f7f6b'); };
  const atras = E.hondura(L(0, 8, -1)) < E.hondura(L(0, 0, -6)); if (atras) tubo(); cuerpo(); if (!atras) tubo();
  D.linea(c, [P(L(0, -2.4, -3)), P(L(0, -2, -.4)), P(L(0, 0, .3)), P(L(0, 1.8, -.4)), P(L(0, 2.3, -3))], '#4f6f5a', 1.4, 4);
  if (i > .3) { const p0 = L(0, 8.6, -.5), f = sum(L0(0, 1, 0), por(L0(0, 0, 0), -1)), x = sum(L0(1, 0, 0), por(L0(0, 0, 0), -1)); for (let k = 0; k < 9; k++) { const u = (t * 1.7 + k * .29) % 1, l = (k % 3 - 1) * 1.1, en = w => { const e = sum(por(x, l * (1 + w)), por(f, .6 + 5 * Math.sqrt(w))); return P([p0[0] + e[0], p0[1] + e[1], p0[2] * (1 - w * w)]); }; D.linea(c, [en(u), en(Math.min(1, u + .16))], 'rgba(120,175,215,.95)', 1.1, k); } } }
// (lo de la pose que va con estos dibujos, aparte: los baldes —sueltos o en la mano—, y el banquito)
function mismaCosa(av, pose){
  const lleva = [0, 1].filter(l => BALDES[pose.mano?.[l]] || pose.mano?.[l] === 'banquito' || pose.mano?.[l] === 'regadera'), ordeña = pose.asiento === 'silla' && pose.objetos?.some(o => o.cosa === 'vaca'), hay = pose.objetos?.some(o => o.cosa === 'balde'); if (!lleva.length && !ordeña && !hay) return null;
  const ch = pose.objetos?.find(o => o.cosa === 'chorros'), p = { ...pose, objetos: (pose.objetos || []).filter(o => o.cosa !== 'balde' && o !== ch) }, B = [];
  for (const o of pose.objetos || []) if (o.cosa === 'balde') B.push({ ...o, de: ch && Math.hypot(o.en[0] - ch.balde[0], o.en[1] - ch.balde[1]) < 1.5 ? ch.de.map(([a, b, z, f]) => [a - o.en[0], b - o.en[1], z - (o.en[2] || 0), f]) : null, prof: ch && o.en[1] === ch.balde[1] ? ch.prof : null });
  if (ordeña) { p.asiento = null; p.objetos.push({ ...TABURETE, en: [0, 0, 0], antes: -1.5 }); }
  if (lleva.length) { const r = E.armar(av, pose), ejes = [[1, 0, 0], [0, 1, 0]].map(e => ap(r.R0, e)); p.mano = [...pose.mano]; p.manos = [...(pose.manos || ['relajada', 'relajada'])];
    for (const l of lleva) { const k = pose.mano[l], d = [r.mano[l][0] - r.cadera[0], r.mano[l][1] - r.cadera[1]], [x, y] = ejes.map(e => e[0] * d[0] + e[1] * d[1]), z = r.mano[l][2], x1 = l ? 1 : -1; p.mano[l] = null; p.manos[l] = 'agarra';
      if (k === 'banquito') { p.objetos.push({ ...TABURETE, en: [x + x1 * 2.4, y, z - 5.4], giro: 90, prof: [0, 0, 5.4], antes: .8, enMano: l }); continue; }
      if (k === 'regadera') { B.push({ regadera: pose.vuelca || 0, en: [x, y, z], mas: .8, l, modo: k }); continue; }
      const { n, ...q } = BALDES[k], v = pose.vuelca && n === 1 ? pose.vuelca : 0, sube = Math.max(0, LARGO_ASA + .4 - z);   // (nunca bajo el suelo: el asa se acorta)
      for (const e of n === 2 ? [-1, 1] : [0]) { const X = n === 2 ? x1 * (1.9 + e * 1.9) : 0, Y = e * 2.5, gi = n === 2 ? x1 * 50 : v ? 0 : 90, C = Math.cos(gi * E.RAD), S = Math.sin(gi * E.RAD);   // (los dos juntos: uno adelante y afuera, el otro atrás y adentro, las asas en la misma mano)
        B.push({ ...q, en: [x + X, y + Y, z - LARGO_ASA + sube], giro: gi, asa: [-X * C - Y * S, X * S - Y * C, LARGO_ASA - sube], prof: [x, y, z], mas: .8, vuelca: v, l, modo: k, cual: e > 0 ? 1 : 0 }); } } }
  return { p, B }; }
if (typeof window !== 'undefined' && window.Dibujo) { const D = window.Dibujo, { dibujar, mueble } = D;
  // (el lápiz del dibujo, al tamaño que toca: lo deja puesto una cosa que no pinta nada)
  const lapiz = (c, o, en) => { const L = []; mueble(c, { cosa: 'lápiz', en }, o, L); return L[0]?.f || (() => {}); };
  D.dibujar = (c, av, pose, o = {}) => { const m = mismaCosa(av, pose); if (!m) return dibujar(c, av, pose, o); if (!m.B.length) return dibujar(c, av, m.p, o);
    const L = o.partes || [], r = dibujar(c, av, m.p, { ...o, partes: L }), s = o.s || 2, P = D.proyeccion(o, s), pie = [r.cadera[0], r.cadera[1], 0], en3 = q => sum(pie, ap(r.R0, q)), H = q => E.hondura([q[0], q[1], q[2] + (o.dz || 0)]);
    for (const b of m.B) { const g = (b.giro || 0) * E.RAD, C = Math.cos(g), S = Math.sin(g), i = (b.vuelca || 0) * E.RAD, Ci = Math.cos(i), Si = Math.sin(i), eje = b.asa?.[2] || 0, w = en3([b.en[0], b.en[1], b.en[2] || 0]);
      const Lb = (x, y, z) => { if (i) { const h = z - eje; [y, z] = [y * Ci - h * Si, eje + h * Ci + y * Si]; if (h < 0) y = -y + 0; } return en3([b.en[0] + x * C - y * S, b.en[1] + x * S + y * C, (b.en[2] || 0) + z]); };
      const pone = lapiz(c, o, w); L.push({ d: Math.max(H(w), b.prof ? H(en3(b.prof)) : -1e9) + (b.mas || 0), f: () => { const di = () => b.regadera != null ? regadera(D, c, P, (x, y, z) => en3([b.en[0] + x, b.en[1] + y, b.en[2] + z]), s, b.regadera, o.t || 0) : balde(D, c, P, Lb, s, b, o.t || 0); pone(); if (b.modo) D.enMano(o.cuelga, b.l + (b.cual ? 'b' : ''), r.mano[b.l], b.modo, di); else di(); } }); }
    if (!o.partes) L.sort((a, b) => a.d - b.d).forEach(p => p.f()); return r; };
  D.mueble = (c, ob, o = {}, partes, d) => {
    if (ob.cosa === 'mesa' && ob.florero) { const n0 = partes?.length, g = (ob.giro || 0) * E.RAD, [a, b] = ob.florero, f = { cosa: 'flores', florero: true, z: ob.alto || 25, en: [ob.en[0] + a * Math.cos(g) - b * Math.sin(g), ob.en[1] + a * Math.sin(g) + b * Math.cos(g), ob.en[2] || 0] }; mueble(c, ob, o, partes, d);   // (el florero, sobre la mesa: después de toda la tabla)
      return mueble(c, f, o, partes, partes ? Math.max(...partes.slice(n0).map(p => p.d)) + .05 : d); }
    if (ob.cosa === 'regadera' || ob.cosa === 'huevos') { const s = o.s || 2, P = D.proyeccion(o, s), g = (ob.giro ?? 35) * E.RAD, C = Math.cos(g), S = Math.sin(g), w = ob.en, z0 = ob.cosa === 'regadera' ? 9 : 0, pone = lapiz(c, o, w), L = (x, y, z) => [w[0] + x * C - y * S, w[1] + x * S + y * C, (w[2] || 0) + z0 + z], f = () => { pone(); if (z0) regadera(D, c, P, L, s, 0, o.t || 0); else D.cesta(c, L, P, s, true); }; if (partes) partes.push({ d: d ?? E.hondura(w), f }); else f(); return; }
    const uno = { balde: 1, baldes: 1, leche: 1 }[ob.cosa], maiz = ob.cosa === 'maiz' && ob.con !== false; if (!uno && !maiz) return mueble(c, ob, o, partes, d);
    if (maiz) mueble(c, { ...ob, con: false }, o, partes, d);
    const s = o.s || 2, P = D.proyeccion(o, s), g = (ob.giro || 0) * E.RAD, C = Math.cos(g), S = Math.sin(g), w = ob.en, pone = lapiz(c, o, w), At = (a, b) => (x, y, z) => { x += a; y += b; return [w[0] + x * C - y * S, w[1] + x * S + y * C, (w[2] || 0) + z]; };
    const f = () => { pone(); const L = (maiz ? [[-3.4, -3]] : ob.cosa === 'balde' ? [[0, 0]] : [[-4.4, 0], [4.4, 0]]).map(q => At(...q)).sort((a, b) => E.hondura(a(0, 0, 0)) - E.hondura(b(0, 0, 0))); for (const l of L) balde(D, c, P, l, s, maiz ? BALDES.maiz : ob.cosa === 'leche' ? BALDES.balde_leche : ob, o.t || 0); };
    if (partes) partes.push({ d: (d ?? E.hondura(w)) + (maiz ? .01 : 0), f }); else f(); }; }
// (echarse la trenza atrás: la mano de ese lado la toma por delante del hombro, la levanta y la suelta a la espalda; u de 0 a 1. pose.trenza: para el pelo —dibujo.js—)
function echarTrenza(av, pose, l, u){ const r = E.armar(av, pose), sd = l ? 1 : -1, h = r.m.hombros, f = r.m.fondo, L = [[.28, [sd * h * .62, f * 1.9, -3.5]], [.5, [sd * h * 1.3, f * 1.5, 4.5]], [.68, [sd * h * 1.1, -f * .5, 6.5]], [1, [sd * h * 1.3, f * .2, 3]]];
  let i = L.findIndex(x => u < x[0]); if (i < 0) i = L.length - 1; const a = L[Math.max(0, i - 1)], b = L[i], k = i ? suave((u - a[0]) / (b[0] - a[0])) : 0, q = i ? a[1].map((v, j) => v + (b[1][j] - v) * k) : L[0][1], w = u < .28 ? suave(u / .28) : u < .74 ? 1 : suave((1 - u) / .26), g = Math.sin(Math.PI * Math.min(1, u * 1.15));
  const p = mano(av, { ...pose, cabeza: [(pose.cabeza?.[0] || 0) - sd * 9 * g, pose.cabeza?.[1] || 0, (pose.cabeza?.[2] || 0) - sd * 7 * g] }, l, delPecho(r, ...q), w, true); p.manos = [...(pose.manos || [null, null])]; p.manos[l] = u > .2 && u < .68 ? 'agarra' : 'relajada'; p.trenza = { l, u }; return p; }
// (de pie, sin decir de dónde: de algo apoyado a su altura; y de una mesa, que se ve, con una manzana encima)
const delSitio = deja => (av, t) => { const C = tomarDe(av, [2.5, 12, 17], 'manzana', deja); return { ...C.cuadros[Math.min(C.cuadros.length - 1, Math.floor(t * C.cuadros.length))] }; };
Object.assign(GESTOS, { tomar_de_su_lugar: { postura: 'de_pie', vuelta: 2.4, motor: 'tomar algo de su lugar', pose: delSitio(false) }, dejar_en_su_lugar: { postura: 'de_pie', vuelta: 2.4, motor: 'dejar algo en su lugar', pose: delSitio(true) },
  tomar_de_la_mesa: { postura: 'de_pie', vuelta: 2.4, motor: 'tomar algo de la mesa', pose(av, t){ const C = tomarDe(av, [2.5, 13, MESA + 2.4]), N = C.cuadros.length, p = { ...C.cuadros[Math.min(N - 1, Math.floor(t * N))] }; if (t <= .5) p.posada = { cosa: 'manzana', l: 1, pose: C.cuadros[Math.floor(N * .5)] }; p.objetos = [{ cosa: 'mesa', en: [0, 21, 0], alto: MESA, prof: [0, -13, MESA] }]; return p; } } });
// (lo que recoge quien va a hacer otra cosa con eso: las flores para oler el ramo, el palito para escribir en la tierra. Lo que tiene en la mano en lo que sigue)
const DEL_SUELO = { piedrita: 'piedrita', flores: 'flores', margarita: 'margarita', corona: 'flores', diente_de_leon: 'diente_de_leon', palito: 'palito', palito_abajo: 'palito', hoja: 'hoja', pimpollo: 'flores', manzana: 'manzana' };
const paraEso = (av, ...L) => { for (const n of L) { if (!GESTOS[n] || /^(recoger|dejar)$/.test(n)) continue; for (const f of clip(av, n).cuadros) for (const x of f.mano || []) if (DEL_SUELO[x]) return DEL_SUELO[x]; } return null; };
const agregar = G => Object.assign(GESTOS, G), PARTES = { sum, ap, por, base, mano, delPecho, delSuelo, boca, claves, ida_y_vuelta, tramo, suave };
return { agregar, paraEso, tomarDe, ASA, echarTrenza, TABURETE, leche, cuantaLeche, LECHE_MIN, PARTES, DEL_MOTOR, GESTOS, clip, FPS, ARMARIO, BANQUITO, SITIOS_BANQUITO, trasBuscar, ABRE, trasPuerta, enPostura, deQue, SE_SIENTA, CON_QUE, LINEA, retocar, PASOS, seguir, CHARLAS, charla, contexto, tono };
});

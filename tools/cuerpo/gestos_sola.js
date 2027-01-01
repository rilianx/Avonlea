/* LO QUE HACE QUIEN JUEGA SOLA: los gestos de las diversiones (docs/lenguaje/vidas/diversiones.ts), sobre el mismo esqueleto y
   con las mismas partes que los del motor (gestos.js). Cada uno: { postura, vuelta: segundos, repite, pose(av, t de 0 a 1) }.
   Lo que se ve además del cuerpo va en pose.objetos (las ondas en el agua, los vilanos) o en la mano (una margarita, un palito).
   posa: dónde se le para la mariposa (la mano: 0 o 1) */
(function (raiz, fabrica) { const nodo = typeof module === 'object' && module.exports, G = fabrica(raiz.Esqueleto || require('./esqueleto.js'), raiz.Gestos || require('./gestos.js')); if (nodo) module.exports = G; else raiz.GestosSola = G; })(this, function (E, GE) {
const { sum, ap, por, base, mano, delPecho, delSuelo, boca, claves, ida_y_vuelta, tramo, suave } = GE.PARTES;
const sen = (t, n = 1, f = 0) => Math.sin((t * n + f) * 2 * Math.PI), bote = (t, n = 1) => Math.abs(Math.sin(t * n * Math.PI)), rod = k => [k * .5, 3, k, null];
const cara = (r, x, y, z) => sum(r.cabeza, ap(r.Rh, [r.m.cabeza * x, r.m.cabeza * y, r.m.cabeza * z]));   // (un punto de la cara, en radios de cabeza: a su derecha, adelante, arriba)
const con = (post, o) => ({ ...base(post), ...o });
const manos = (p, a, b = a) => { p.manos = [a, b]; return p; };
const arcoDe = (t, a, b) => t > a && t < b ? Math.sin(Math.PI * (t - a) / (b - a)) : 0;
const G = {};
const pone = (n, postura, vuelta, motor, pose, o = {}) => { G[n] = { postura, vuelta, repite: true, sola: true, motor, pose, ...o }; };

// ---------------------------------------------------------------- el agua
pone('pies_en_el_agua', 'sentada_suelo', 4, 'los pies en el agua: patalea despacio', (av, t) => {
  const p = con('sentada_suelo', { inclinar: -9 + 3 * sen(t), cabeza: [9 * sen(t, 1, .1), 12, 4 * sen(t)], brazos: [[-30, 20, 6], [-30, 20, 6]], cara: 'feliz' });
  const pata = l => 26 * sen(t, 3, l * .5); p.piernas = [0, 1].map(l => [80, 7, 40 - pata(l) , 14]);
  p.objetos = [0, 1].map(l => ({ cosa: 'ondas', pie: l, fuerza: Math.max(0, sen(t, 3, l * .5 + .25)), t }));
  return manos(p, 'abierta'); });
pone('salpicar', 'sentada_suelo', 1.6, 'patear el agua', (av, t) => {
  const p = con('sentada_suelo', { inclinar: -16 + 3 * bote(t, 4), cabeza: [8 * sen(t), -4, 5 * sen(t)], brazos: [[-34, 22, 6], [-34, 22, 6]], cara: 'feliz' });
  p.piernas = [0, 1].map(l => [82 + 5 * Math.max(0, sen(t, 2, l * .5)), 8, 36 - 20 * sen(t, 2, l * .5), 12]);
  p.objetos = [0, 1].map(l => ({ cosa: 'ondas', pie: l, fuerza: 1, salpica: Math.max(0, sen(t, 2, l * .5)), t: t + l * .37 })); return manos(p, 'abierta'); });
pone('mirarse_en_el_agua', 'agachada', 5, 'mirarse en el agua', (av, t) => {
  const s = ida_y_vuelta(t, .45, .55, .75, .85), p = con('agachada', { inclinar: 44, cabeza: [14 * sen(t), 8 - 3 * s, 12 * sen(t, 1, .1)], cara: s > .5 ? 'feliz' : 'pensativa' });
  let q = mano(av, p, 0, sum(E.armar(av, p).rodilla[0], [0, 0, 2.5])); const r = E.armar(av, q);
  q = mano(av, q, 1, cara(r, 1.05, .55, .1 + .2 * sen(t, 3)), s); return manos(q, 'relajada', 'abierta'); });
pone('beber_del_manantial', 'agachada', 4, 'beber con las manos', (av, t) => {
  const s = ida_y_vuelta(t, .3, .5, .72, .85), p = con('agachada', { inclinar: 46 - 14 * s, cabeza: [0, 10 - 22 * s], cara: s > .8 ? 'feliz' : 'neutra' }), r = E.armar(av, p); let q = p;
  for (const l of [0, 1]) { const x = l ? 1 : -1, abajo = delSuelo(r, x * 1.8, 17, 1), arriba = sum(boca(r), ap(r.R0, [x * 1.3, 1, -1.2])); q = mano(av, q, l, sum(por(abajo, 1 - s), por(arriba, s))); }
  return manos(q, 'agarra'); });
pone('botar_un_barquito', 'agachada', 5, 'echar un barquito de hoja', (av, t) => {
  const s = ida_y_vuelta(t, .02, .3, .4, .6), p = con('agachada', { inclinar: 38 + 10 * s, cabeza: [10 * tramo(t, .5, .9), -12 + 14 * s], cara: t > .45 ? 'feliz' : 'pensativa' }), r = E.armar(av, p);
  let q = mano(av, p, 1, delSuelo(r, 3, 19, 1), s); if (t < .38) q.mano = [null, 'hoja']; return manos(q, 'relajada', t < .38 ? 'agarra' : 'abierta'); });
pone('tirar_una_piedrita', 'de_pie', 2.6, 'tirar una piedrita al agua', (av, t) => { const K = [[0, base('de_pie')],
    [.3, con('de_pie', { inclinar: 4, girar: 24, cabeza: [-18, 2], ladear: 9, brazos: [[34, 26, 22], [-30, 42, 58]], piernas: [[10, 4, 14, null], [-8, 4, 10, null]] })],
    [.45, con('de_pie', { inclinar: 12, girar: -24, cabeza: [16, 0], ladear: 10, brazos: [[-10, 20, 30], [62, 30, 6]], piernas: [[20, 4, 18, null], [-14, 4, 12, null]] })], [.62, con('de_pie', { inclinar: 8, girar: -10, cabeza: [6, -6], brazos: [[20, 14, 60], [88, 14, 30]] })], [1, con('de_pie', { cabeza: [0, -4], brazos: [[10, 10, 30], [30, 14, 60]] })]];
  let j = 0; while (j < K.length - 2 && t > K[j + 1][0]) j++; const p = E.mezclar(K[j][1], K[j + 1][1], suave(tramo(t, K[j][0], K[j + 1][0]))); p.cara = t > .5 ? 'feliz' : 'pensativa'; p.mano = [null, t < .42 ? 'piedrita' : null]; return manos(p, 'relajada', t < .42 ? 'agarra' : 'abierta'); });

pone('revisar_la_rama', 'de_pie', 6, 'levantar una rama y mirarla de cerca', (av, t) => {   // (sube una mano a la rama, la baja un poco y la mira; la suelta)
  const k = suave(ida_y_vuelta(t, .08, .3, .72, .92)), p = con('de_pie', { inclinar: -5 * k, girar: 8 * sen(t), cabeza: [10 * sen(t, 1, .1), -16 * k, 5], cara: 'pensativa' }), r = E.armar(av, p); let q = mano(av, p, 1, cara(r, .5, 7 - 1.5 * bote(t, 4) * k, 2.6), k); return manos(q, 'relajada'); });
pone('mecer_la_muneca', 'sentada_suelo', 4, 'mecer a la muñeca, en el suelo', (av, t) => {   // (la tiene contra el pecho, con los dos brazos, y la mece mirándola)
  const s = sen(t), p = con('sentada_suelo', { inclinar: 7, ladear: 6 * s, cabeza: [8 * s, 15, 7 * s], cara: 'feliz' }), r = E.armar(av, p), c = delPecho(r, 1.5 * s, 5.6, -5); let q = mano(av, p, 0, sum(c, [-1.6, .5, -1.6])); q = mano(av, q, 1, sum(c, [1.6, .5, .6])); q.objetos = [{ cosa: 'muneca', en: c, giro: 0, ladeo: 62 + 8 * s }]; return manos(q, 'relajada'); });
pone('chapotear', 'de_pie', 2.4, 'chapotear con el agua al cuello', (av, t) => {   // (donde no toca el fondo, patalea; los brazos, a flor de agua)
  const p = con('de_pie', { inclinar: 6, cabeza: [10 * sen(t, 1, .1), -10 + 3 * sen(t, 2), 4 * sen(t)], brazos: [[66 + 24 * sen(t, 2), 38 - 10 * sen(t, 2), 34], [66 - 24 * sen(t, 2), 38 + 10 * sen(t, 2), 34]], cara: 'feliz' });
  p.piernas = [0, 1].map(l => [10 + 16 * sen(t, 2, l * .5), 5, 22 + 12 * sen(t, 2, l * .5), null]); p.objetos = [0, 1].map(l => ({ cosa: 'ondas', pie: l, fuerza: .8, t: t + l * .4 })); return manos(p, 'abierta'); });
pone('secarse_al_fuego', 'de_pie', 3.2, 'secarse junto a la estufa, tiritando', (av, t) => {
  const s = ida_y_vuelta(t, .05, .25, .5, .7), ti = .8 * sen(t, 14), p = con('de_pie', { inclinar: 8 + ti * .4, cabeza: [ti, 10 - 6 * s], cara: s > .5 ? 'feliz' : 'neutra' }), r = E.armar(av, p), f = 1.1 * sen(t, 5) * (1 - s); let q = p;
  for (const l of [0, 1]) { const x = l ? 1 : -1; q = mano(av, q, l, sum(por(delPecho(r, x * 1.1, 8, -4 + x * f), 1 - s), por(delPecho(r, x * 4, 13, -7 + ti * .3), s))); } return manos(q, 'abierta'); });

// ---------------------------------------------------------------- flores y árboles
pone('oler_una_flor', 'agachada', 4, 'oler una flor', (av, t) => {
  const s = ida_y_vuelta(t, .1, .35, .65, .9), p = con('agachada', { inclinar: 32 - 4 * s, cabeza: [0, 2 + 6 * s, 5], cara: s > .6 ? 'feliz' : 'neutra' }), r = E.armar(av, p);
  let q = mano(av, p, 1, sum(por(delPecho(r, 2, 10, -6), 1 - s), por(sum(boca(r), ap(r.R0, [.5, 3, -4])), s))); q.mano = [null, 'margarita']; return manos(q, 'relajada', 'agarra'); });
pone('oler_un_ramo', 'de_pie', 4, 'hundir la cara en el ramo', (av, t) => {
  const s = ida_y_vuelta(t, .1, .35, .65, .9), p = con('de_pie', { inclinar: 4 + 5 * s, cabeza: [6 * sen(t) * s, 4 + 16 * s, 5 * s], cara: 'feliz' }), r = E.armar(av, p); let q = p;
  for (const l of [0, 1]) q = mano(av, q, l, delPecho(r, (l ? 1 : -1) * 1, 6.5, -4 + 3.4 * s)); q.mano = [null, 'flores']; return manos(q, 'agarra'); });
pone('besar_un_brote', 'de_pie', 4, 'besar un pimpollo', (av, t) => {
  const s = ida_y_vuelta(t, .2, .42, .52, .7), p = con('de_pie', { inclinar: 5 + 7 * s, cabeza: [0, -8 + 6 * s, 6], cara: 'feliz' }), r = E.armar(av, p);
  let q = mano(av, p, 1, sum(boca(r), ap(r.R0, [0, 5 - 3.6 * s, -.4]))); q = mano(av, q, 0, delPecho(r, -1, 6, -7)); q.mano = [null, 'pimpollo']; return manos(q, 'relajada', 'agarra'); });
pone('trenzar_una_corona', 'sentada_suelo', 3, 'trenzar una corona de flores', (av, t) => {
  const a = sen(t), b = sen(t, 2), p = con('sentada_suelo', { inclinar: 12, cabeza: [4 * a, 30], cara: 'pensativa' }), r = E.armar(av, p);
  let q = mano(av, p, 0, delPecho(r, -2.4 + .5 * b, 9, -9 + .6 * a)); q = mano(av, q, 1, delPecho(r, 2 - 1.6 * bote(t, 2), 9.5 + b, -8.6 + 1.6 * bote(t, 2))); q.mano = ['corona', null]; return manos(q, 'agarra'); });
pone('ponerse_la_corona', 'sentada_suelo', 3.4, 'ponerse la corona', (av, t) => {
  const s = suave(ida_y_vuelta(t, .08, .42, .62, .92)), p = con('sentada_suelo', { inclinar: 6 - 4 * s, cabeza: [0, 14 - 12 * s], cara: t > .45 ? 'feliz' : 'neutra' }), r = E.armar(av, p); let q = p;
  for (const l of [0, 1]) { const x = l ? 1 : -1; q = mano(av, q, l, sum(por(delPecho(r, x * 3, 9, -8), 1 - s), por(cara(r, x * 1.15, .25, .95), s))); } if (t < .5) q.mano = ['corona', null]; else q.corona = true; return manos(q, t < .5 ? 'agarra' : 'abierta'); }, { repite: false });
pone('deshojar_una_margarita', 'sentada_suelo', 2.4, 'me quiere, no me quiere', (av, t) => {
  const s = ida_y_vuelta(t, .1, .3, .36, .6), p = con('sentada_suelo', { inclinar: 8, cabeza: [6 * s, 24 - 10 * s, 5], cara: t < .5 ? 'pensativa' : 'feliz' }), r = E.armar(av, p), flor = delPecho(r, -1.5, 9.5, -5);
  let q = mano(av, p, 0, flor); q = mano(av, q, 1, sum(por(sum(flor, ap(r.R0, [2, 0, 3.6])), 1 - s), por(delPecho(r, 11, 9, -1), s))); q.mano = ['margarita', null]; return manos(q, 'agarra', s > .7 ? 'abierta' : 'agarra'); });
pone('soplar_un_diente_de_leon', 'sentada_suelo', 4.5, 'soplar un diente de león y pedir un deseo', (av, t) => {
  const s = ida_y_vuelta(t, .2, .36, .5, .7), p = con('sentada_suelo', { inclinar: 2 - 8 * ida_y_vuelta(t, .14, .26, .3, .38) + 8 * s, cabeza: [0, 6 - 6 * tramo(t, .5, .8)], cara: t > .3 && t < .52 ? 'sorprendida' : t > .55 ? 'feliz' : 'pensativa' }), r = E.armar(av, p);
  let q = mano(av, p, 1, sum(boca(r), ap(r.R0, [.4, 5, -4.2]))); q.mano = [null, t < .4 ? 'diente_de_leon' : 'diente_pelado']; if (t > .36) q.objetos = [{ cosa: 'vilanos', k: (t - .36) / .64, desde: 1 }]; return manos(q, 'relajada', 'agarra'); });
pone('abrazar_el_arbol', 'de_pie', 5, 'abrazar un árbol', (av, t) => {
  const s = sen(t), p = con('de_pie', { inclinar: 7 + s, cabeza: [46, 2 + 2 * s, 10], brazos: [[82, 24, 34], [82, 24, 34]], cara: 'feliz', piernas: [[4, 5, 6, null], [4, 5, 6, null]] }); return manos(p, 'abierta'); });
pone('hablarle_al_arbol', 'de_pie', 3.2, 'conversarle a un árbol', (av, t) => {
  const s = sen(t), b = bote(t, 3), p = con('de_pie', { inclinar: 2, cabeza: [10 * s, -20 + 5 * b, 7 * s], brazos: [[34 + 12 * s, 16, 84], [96, 12 + 4 * s, 10]], cara: E.balbuceo(t * 3.2) + ':feliz' }); return manos(p, 'abierta'); });
pone('escuchar_el_bosque', 'de_pie', 5, 'escuchar con la mano en la oreja', (av, t) => {
  const s = ida_y_vuelta(t, .1, .25, .85, .97), p = con('de_pie', { inclinar: 7 * s, girar: 8 * s, cabeza: [22 * s, 2, 14 * s], cara: t > .3 && t < .8 ? 'dormida' : 'pensativa' }), r = E.armar(av, p);
  let q = mano(av, p, 1, cara(r, 1.22, .3, .05), s); q = mano(av, q, 0, delPecho(r, -1, 6.5, -6), s * .8); return manos(q, 'relajada', 'abierta'); });
pone('recibir_petalos', 'de_pie', 4, 'dejar que le lluevan pétalos', (av, t) => {
  const s = sen(t), p = con('de_pie', { inclinar: -7, cabeza: [12 * s, -22, 8 * s], brazos: [[46, 38 + 6 * s, 42], [46, 38 - 6 * s, 42]], ladear: 3 * s, cara: 'feliz', objetos: [{ cosa: 'petalos', t }] }); return manos(p, 'abierta'); });
pone('admirar', 'de_pie', 4, 'las manos juntas, mirando hacia arriba (el «estremecimiento»)', (av, t) => {
  const s = sen(t), b = ida_y_vuelta(t, .3, .45, .5, .7), p = con('de_pie', { inclinar: -6 - 2 * b, cabeza: [5 * s, -20, 6 * s], cara: t > .3 && t < .75 ? 'feliz' : 'sorprendida', piernas: [rod(3 + 9 * b), rod(3 + 9 * b)] }), r = E.armar(av, p); let q = p;
  for (const l of [0, 1]) q = mano(av, q, l, delPecho(r, (l ? 1 : -1) * 1, 5.6, -1.2)); return manos(q, 'agarra'); });
pone('dar_las_gracias', 'de_pie', 4, 'dar las gracias por las cosas hermosas', (av, t) => {
  const s = suave(ida_y_vuelta(t, .25, .5, .7, .95)), p = con('de_pie', { inclinar: 6 - 10 * s, cabeza: [0, 16 - 34 * s], cara: s > .4 ? 'feliz' : 'dormida' }), r = E.armar(av, p); let q = p;
  for (const l of [0, 1]) { const x = l ? 1 : -1; q = mano(av, q, l, delPecho(r, x * 1, 5.6, -2.5), 1 - s); } q.brazos = q.brazos.map(b => [b[0] + (120 - b[0]) * s, b[1] + (34 - b[1]) * s, b[2] + (16 - b[2]) * s]); return manos(q, 'abierta'); });

// ---------------------------------------------------------------- bichos
pone('mariposa_en_el_dedo', 'de_pie', 5, 'quedarse quieta con una mariposa en el dedo', (av, t) => {
  const s = sen(t), p = con('de_pie', { inclinar: 3, cabeza: [-10, 5 + 2 * s, 5], brazos: [[4, 10, 14], [72 + 1.5 * s, 8, 42]], cara: t > .55 ? 'feliz' : 'sorprendida' }); return manos(p, 'relajada', 'señala'); }, { posa: 1 });
pone('mirar_hormigas', 'agachada', 5, 'mirar las hormigas', (av, t) => {
  const s = sen(t), p = con('agachada', { inclinar: 48, cabeza: [16 * s, 14, 5 * s], cara: t > .6 && t < .8 ? 'sorprendida' : 'pensativa' }), r = E.armar(av, p); let q = mano(av, p, 0, sum(r.rodilla[0], [0, 0, 2.5]));
  q = mano(av, q, 1, delSuelo(r, 2 + 4 * s, 16, 1.4)); q.objetos = [{ cosa: 'hormigas', en: [0, 19, 0], t }]; return manos(q, 'relajada', 'señala'); });
pone('imitar_a_la_gallina', 'de_pie', 1.8, 'imitar a una gallina', (av, t) => {
  const b = bote(t, 3), k = ida_y_vuelta(t, .55, .65, .72, .85), p = con('de_pie', { inclinar: 20 + 24 * k, cabeza: [18 * sen(t), -14 + 9 * b + 16 * k], brazos: [[-14, 42 + 22 * b, 118], [-14, 42 + 22 * b, 118]], piernas: [[26, 7, 44, null], [26 + 14 * b, 7, 44 + 18 * b, null]], cara: 'feliz' }); return manos(p, 'puño'); });
pone('dirigir_la_orquesta', 'de_pie', 2.4, 'dirigir a los pájaros', (av, t) => {
  const a = sen(t), b = sen(t, 2), p = con('de_pie', { inclinar: 4 + 3 * b, girar: 6 * a, cabeza: [16 * a, -8 + 3 * b, 4 * a], brazos: [[70 + 22 * b, 34 + 16 * a, 48], [84 + 24 * b, 26 - 18 * a, 44]], cara: 'feliz' }); p.mano = [null, 'palito']; return manos(p, 'abierta', 'agarra'); });
pone('llamar_al_gatito', 'agachada', 3, 'llamar bajito, con la mano en el suelo', (av, t) => {
  const s = sen(t, 2), p = con('agachada', { inclinar: 42, cabeza: [0, -20, 8], cara: 'feliz' }), r = E.armar(av, p); let q = mano(av, p, 1, delSuelo(r, 3 + s, 17, 3 + 1.2 * s)); return manos(q, 'relajada', 'abierta'); });

// ---------------------------------------------------------------- mirar, estar
pone('mirar_las_nubes', 'acostada', 6, 'mirar las nubes y decir qué son', (av, t) => {
  const s = sen(t), k = ida_y_vuelta(t, .15, .3, .75, .9), p = con('acostada', { cabeza: [6 * s, 4], cara: k > .5 ? 'feliz' : 'pensativa' });
  p.brazos = [[150, 34, 128], [14 + 78 * k, 14 + 16 * s * k, 8]]; p.piernas = [[118, 6, 86, null], [90, 6, 4, 0]]; return manos(p, 'relajada', k > .5 ? 'señala' : 'relajada'); });
pone('barbilla_en_las_manos', 'sentada_suelo', 6, 'la barbilla en las manos, soñando', (av, t) => {
  const s = sen(t), p = con('sentada_suelo', { inclinar: 18, cabeza: [7 * s, 2, 5 * s], cara: t > .55 && t < .85 ? 'feliz' : 'pensativa', piernas: [[116, 9, 104, null], [116, 9, 104, null]] }), r = E.armar(av, p); let q = p;
  for (const l of [0, 1]) q = mano(av, q, l, cara(r, (l ? 1 : -1) * .62, .75, -.62)); return manos(q, 'puño'); });
pone('mirar_de_guata', 'boca_abajo', 5, 'de guata en el pasto, la cara en las manos', (av, t) => {
  const g = E.deGuata(av, 'cara'), p = Object.assign(g, { cabeza: [14 * sen(t), g.cabeza[1], 5 * sen(t)], cara: t > .5 ? 'feliz' : 'pensativa', piernas: [0, 1].map(l => [g.piernas[l][0], 5, 66 + 38 * sen(t, 2, l * .5), 30]) }), r = E.armar(av, p); let q = p;
  for (const l of [0, 1]) q = mano(av, q, l, cara(r, (l ? 1 : -1) * .6, .7, -.7)); return manos(q, 'puño'); });
pone('sentir_el_viento', 'de_pie', 5, 'los ojos cerrados, los brazos al viento', (av, t) => {
  const s = sen(t), p = con('de_pie', { inclinar: -6 + 3 * s, ladear: 4 * sen(t, 1, .25), cabeza: [6 * s, -14, 6 * s], brazos: [[-14, 58 + 7 * s, 8], [-14, 58 - 7 * s, 8]], cara: 'dormida' }); return manos(p, 'abierta'); });
pone('contar_con_los_dedos', 'sentada_suelo', 3, 'contar cosas lindas con los dedos', (av, t) => {
  const b = bote(t, 4), p = con('sentada_suelo', { inclinar: 5, cabeza: [8 * sen(t), 12 - 8 * b, 5 * sen(t)], cara: E.balbuceo(t * 3) + ':feliz' }), r = E.armar(av, p), m = delPecho(r, -2, 9, -5); let q = mano(av, p, 0, m); q = mano(av, q, 1, sum(m, ap(r.R0, [2.4, 1, 1 + 1.6 * b]))); return manos(q, 'abierta', 'señala'); });
pone('quedarse_callada', 'sentada_suelo', 5, 'las manos en la boca: a ver cuánto aguanta callada', (av, t) => {
  const k = t > .7 ? sen(t, 8) : 0, p = con('sentada_suelo', { inclinar: 3, cabeza: [22 * sen(t), 2 + 3 * k, 3 * k], cara: t > .7 ? 'avergonzada' : 'neutra', piernas: [[112, 14, 116, null], [112, 14, 116, null]] }), r = E.armar(av, p); let q = p; for (const l of [0, 1]) q = mano(av, q, l, sum(boca(r), ap(r.Rh, [(l ? 1 : -1) * 1, .6, .6]))); return manos(q, 'abierta'); });

// ---------------------------------------------------------------- decir, escribir, cantar
pone('recitar', 'de_pie', 5, 'recitar un poema a las colinas', (av, t) => {
  const a = sen(t), k = ida_y_vuelta(t, .05, .25, .4, .52), j = ida_y_vuelta(t, .5, .68, .84, .97), p = con('de_pie', { inclinar: -3 + 4 * j, cabeza: [14 * (k - j), -12 + 4 * bote(t, 6)], cara: E.balbuceo(t * 5) + ':neutra' }), r = E.armar(av, p);
  let q = mano(av, p, 1, delPecho(r, 1, 5.6, -2.5), 1 - k); q = mano(av, q, 0, delPecho(r, -1, 5.6, -3.5), 1 - j); const va = (b, w) => [b[0] + (104 - b[0]) * w, b[1] + (46 - b[1]) * w, b[2] + (12 - b[2]) * w]; q.brazos = [va(q.brazos[0], j), va(q.brazos[1], k)]; return manos(q, 'abierta'); });
pone('cantar', 'de_pie', 2.6, 'cantar', (av, t) => {
  const s = sen(t), p = con('de_pie', { inclinar: -4, ladear: 6 * s, cabeza: [5 * s, -14, 9 * s], cara: E.balbuceo(t * 4, E.CANTO) + ':feliz', piernas: [rod(6 + 9 * Math.max(0, s)), rod(6 + 9 * Math.max(0, -s))] }), r = E.armar(av, p); let q = p; for (const l of [0, 1]) q = mano(av, q, l, delPecho(r, (l ? 1 : -1) * 1, 6.4, -4.5)); return manos(q, 'agarra'); });
pone('contar_un_cuento', 'sentada_suelo', 4, 'contarse un cuento, con las manos', (av, t) => {
  const a = sen(t), b = sen(t, 2, .2), p = con('sentada_suelo', { inclinar: 7 + 4 * b, cabeza: [15 * a, 2 + 4 * b, 5 * a], brazos: [[58 + 24 * b, 26 + 18 * a, 60], [66 - 24 * b, 26 - 18 * a, 60]], piernas: [[112, 14, 116, null], [112, 14, 116, null]], cara: E.balbuceo(t * 4) + ':' + (t < .5 ? 'asustada' : 'feliz') }); return manos(p, 'abierta'); });
pone('escribir_en_la_tierra', 'agachada', 4, 'escribir su nombre en la tierra con un palito', (av, t) => {
  const p = con('agachada', { inclinar: 47, cabeza: [6 * sen(t), 10, 6], cara: 'pensativa' }), r = E.armar(av, p); let q = mano(av, p, 0, sum(r.rodilla[0], [0, 0, 2.5])); q = mano(av, q, 1, delSuelo(r, 5 * (t * 2 - 1) * -1 + 1.5 * sen(t, 6), 15 + 1.8 * sen(t, 5, .2), 4.4)); q.mano = [null, 'palito_abajo']; q.objetos = [{ cosa: 'letras', en: [0, 20, 0], giro: 180 }]; return manos(q, 'relajada', 'agarra'); });
// (apoyada en el árbol: las rodillas arriba y, encima, la hoja sobre una tablita apenas inclinada, que se vea de todos lados; la izquierda la afirma por el
// borde, la derecha escribe renglón por renglón; a ratos levanta la vista, y piensa)
pone('escribir_una_carta', 'apoyada', 4, 'escribir una carta que nadie va a leer', (av, t) => {
  const mira = ida_y_vuelta(t, .7, .76, .9, .96), p = con('apoyada', { inclinar: -11, cabeza: [16 * mira, 30 - 34 * mira, 7 * mira], cara: 'pensativa', piernas: [[124, 6, 112, null], [124, 6, 112, null]] }), r = E.armar(av, p);
  const X = ap(r.R0, [1, 0, 0]), U = E.HOJA;   // (U: cuánto va hacia adelante y cuánto hacia arriba, por su alto)
  const f = ap(r.R0, [0, 1, 0]), l = Math.hypot(f[0], f[1]) || 1, F = [f[0] / l, f[1] / l, 0], de = (a, b, z) => [0, 1, 2].map(i => X[i] * a + F[i] * (U[0] * b - U[1] * z) + (i === 2 ? U[1] * b + U[0] * z : 0));   // (en la hoja: a lo ancho, hacia arriba, y lo que sobresale)
  const pie = sum(por(sum(r.rodilla[0], r.rodilla[1]), .5), [-F[0] * 4.6, -F[1] * 4.6, 1.5]);   // (el medio de la hoja, a lo ancho; se apoya en las rodillas)
  const ren = Math.floor(t * 4) % 4, va = (t * 4) % 1;
  let q = mano(av, p, 0, sum(pie, de(-4.4, 2.2, .2))); q = mano(av, q, 1, sum(sum(pie, de(-1.6 + 4 * va, 4.4 - ren * .9 + .25 * sen(t, 18), 1.5)), por(de(1.2, -.6, 1.4), 1 + 1.4 * mira)));
  q.mano = ['papel', 'lapiz']; return manos(q, 'agarra'); });

// ---------------------------------------------------------------- imaginarse otra
pone('reverencia_de_dama', 'de_pie', 3.6, 'una reverencia, con las puntas del vestido', (av, t) => {
  const s = suave(ida_y_vuelta(t, .12, .38, .6, .88)), p = con('de_pie', { inclinar: 9 * s, cabeza: [0, 18 * s - 4, 4 * s], cara: s > .6 ? 'neutra' : 'feliz', brazos: [[-2 - 6 * s, 26 + 18 * s, 34], [-2 - 6 * s, 26 + 18 * s, 34]], piernas: [[34 * s, 4, 56 * s, null], [-4 * s, 4 - 5 * s, 62 * s, 30 * s]] }); return manos(p, 'agarra'); });
pone('desmayo_tragico', 'de_pie', 5, 'el dorso de la mano en la frente: ¡ay de mí!', (av, t) => {
  const s = suave(ida_y_vuelta(t, .05, .25, .8, .97)), w = sen(t), p = con('de_pie', { inclinar: -13 * s, ladear: -7 * s + 2 * w, cabeza: [-16 * s, -14 * s, -10 * s], cara: s > .5 ? 'triste' : 'neutra', piernas: [[3, 3, 8 * s, null], [14 * s, 3, 24 * s, null]] }), r = E.armar(av, p);
  let q = mano(av, p, 1, cara(r, .35, 1.02, .55), s); q.brazos[0] = [q.brazos[0][0] - 28 * s, 34 * s + 8, 14]; return manos(q, 'abierta'); });
pone('doncella_de_los_lirios', 'acostada', 6, 'la doncella de los lirios: tendida, las manos cruzadas', (av, t) => {
  const s = sen(t), p = con('acostada', { cabeza: [0, 0], cara: t > .8 && t < .87 ? 'pensativa' : 'dormida' }), r = E.armar(av, { ...p, ancla: 'cadera' }); let q = p; for (const l of [0, 1]) q = mano(av, q, l, sum(r.pecho, ap(r.Rs, [(l ? 1 : -1) * 1.1, 5.4 + .3 * s, -9]))); q.mano = [null, 'margarita']; return manos(q, 'relajada', 'agarra'); });
pone('mano_al_beso', 'de_pie', 3.4, 'dar la mano a besar', (av, t) => {
  const s = suave(ida_y_vuelta(t, .1, .35, .75, .95)), p = con('de_pie', { inclinar: -5, cabeza: [-14 * s, -6, -4 * s], brazos: [[-6, 24, 34], [2 + 66 * s, 8 + 14 * s, 10 + 10 * s]], cara: 'neutra' }); return manos(p, 'agarra', 'relajada'); });
pone('abanicarse', 'sentada_suelo', 1.6, 'abanicarse, con una hoja', (av, t) => {
  const s = sen(t, 2), p = con('sentada_suelo', { inclinar: -4, cabeza: [-12, -5, -4], cara: 'neutra' }), r = E.armar(av, p); let q = mano(av, p, 1, delPecho(r, 5 + 1.6 * s, 8, 0)); q = mano(av, q, 0, delPecho(r, -1, 8, -12)); q.mano = [null, 'hoja']; return manos(q, 'relajada', 'agarra'); });
pone('te_imaginario', 'sentada_suelo', 5, 'tomar el té en una taza que no está', (av, t) => {
  const s = ida_y_vuelta(t, .15, .32, .48, .62), p = con('sentada_suelo', { inclinar: -2, cabeza: [20 * tramo(t, .62, .75) * (1 - tramo(t, .9, 1)), 6 - 12 * s, 3], cara: t > .65 ? 'hablando:feliz' : 'feliz', piernas: [[112, 14, 116, null], [112, 14, 116, null]] }), r = E.armar(av, p), pl = delPecho(r, -2.4, 8.5, -6);
  let q = mano(av, p, 0, pl); q = mano(av, q, 1, sum(por(sum(pl, ap(r.R0, [2.4, .5, 2])), 1 - s), por(sum(boca(r), ap(r.R0, [.8, 1, -.4])), s))); return manos(q, 'abierta', 'agarra'); });
pone('lanzar_besos', 'de_pie', 2.6, 'tirar besos', (av, t) => {
  const s = ida_y_vuelta(t, .02, .22, .32, .45), v = ida_y_vuelta(t, .34, .52, .74, .98), p = con('de_pie', { inclinar: 4 * v, cabeza: [0, 2 - 10 * v, 5 * sen(t)], cara: 'feliz' }), r = E.armar(av, p); let q = mano(av, p, 1, boca(r), s); q.brazos[1] = [q.brazos[1][0] + (100 - q.brazos[1][0]) * v, q.brazos[1][1] + (30 - q.brazos[1][1]) * v, q.brazos[1][2] + (12 - q.brazos[1][2]) * v]; return manos(q, 'relajada', 'abierta'); });
pone('mirarse_el_vestido', 'de_pie', 4, 'mirarse un vestido que no tiene', (av, t) => {
  const s = sen(t), p = con('de_pie', { vuelta: 26 * s, girar: 10 * s, inclinar: 4, cabeza: [24 * s, 18, 7 * s], brazos: [[4, 40 + 6 * s, 36], [4, 40 - 6 * s, 36]], cara: 'feliz', piernas: [rod(5), rod(5)] }); return manos(p, 'agarra'); });
pone('peinar_el_pelo_negro', 'de_pie', 4, 'pasarse las manos por un pelo que se imagina negro', (av, t) => {
  const k = ida_y_vuelta(t, .02, .15, .8, .97), b = (t * 2) % 1, p = con('de_pie', { cabeza: [-16 * k, 4, -12 * k], cara: t > .3 ? 'dormida' : 'pensativa' }), r = E.armar(av, p); let q = p; for (const l of [0, 1]) { const x = l ? 1 : -1; q = mano(av, q, l, cara(r, x * 1.2, .35, .3 - 1.7 * b), k); } return manos(q, 'abierta'); });
pone('mandar', 'de_pie', 3, 'dar órdenes desde el puente de mando', (av, t) => {
  const k = ida_y_vuelta(t, .1, .22, .7, .9), p = con('de_pie', { inclinar: -4, cabeza: [22 * k, -4], brazos: [[-22, 42, 96], [18 + 76 * k, 24 * k + 8, 90 - 84 * k]], cara: t * 9 % 1 < .5 ? 'hablando:enojada' : 'callando:enojada', piernas: [[0, 9, 0, null], [0, 9, 0, null]] }); return manos(p, 'puño', 'señala'); });
pone('rezar_de_monja', 'de_pie', 5, 'los ojos bajos, las manos en las mangas', (av, t) => {
  const s = sen(t), p = con('de_pie', { inclinar: 4, cabeza: [0, 20 + 2 * s], cara: 'dormida' }), r = E.armar(av, p); let q = p; for (const l of [0, 1]) q = mano(av, q, l, delPecho(r, (l ? -1 : 1) * 1.4, 5.2, -7), 1, true); return manos(q, 'relajada'); });
pone('asustarse_de_un_fantasma', 'de_pie', 3, 'creerse su propio cuento de fantasmas', (av, t) => {
  const k = sen(t, 9), m = claves([[0, 0], [.2, 48], [.4, 48], [.6, -48], [.85, -48], [1, 0]], t), p = con('de_pie', { inclinar: 12 + k * .6, cabeza: [m, 2], girar: m * .25, cara: 'asustada', piernas: [[14 + k, 1, 30, null], [14 - k, 1, 30, null]] }), r = E.armar(av, p); let q = p; for (const l of [0, 1]) q = mano(av, q, l, delPecho(r, (l ? 1 : -1) * 1.6, 5.4, .4)); return manos(q, 'puño'); });
pone('aletear_como_abeja', 'de_pie', 1.2, 'zumbar', (av, t) => {
  const b = sen(t, 6), s = sen(t), p = con('de_pie', { inclinar: 22, ladear: 6 * s, cabeza: [10 * s, -16], brazos: [[-20, 46 + 11 * b, 116], [-20, 46 - 11 * b * -1, 116]], piernas: [[12, 3, 26 + 6 * s, null], [12, 3, 26 - 6 * s, null]], cara: 'feliz' }); return manos(p, 'puño'); });

// ---------------------------------------------------------------- jugar con el cuerpo
pone('girar_y_girar', 'de_pie', 1.5, 'girar con los brazos abiertos', (av, t) => {
  const p = con('de_pie', { vuelta: 360 * t, inclinar: -3, cabeza: [0, -14, 6], brazos: [[8, 78 + 5 * sen(t, 2), 8], [8, 78 - 5 * sen(t, 2), 8]], piernas: [[8 * sen(t, 3), 4, 10 + 8 * bote(t, 3), null], [-8 * sen(t, 3), 4, 10 + 8 * bote(t, 3), null]], cara: 'feliz' }); return manos(p, 'abierta'); });
pone('en_un_pie', 'de_pie', 4, 'sostenerse en un pie', (av, t) => {
  const w = sen(t) + .5 * sen(t, 3), k = ida_y_vuelta(t, .02, .15, .85, .97), p = con('de_pie', { ladear: 5 * w * k, cabeza: [0, -4, -5 * w * k], brazos: [[6, 10 + (68 + 12 * w) * k, 8], [6, 10 + (68 - 12 * w) * k, 8]], piernas: [[62 * k, 5, 88 * k, null], [0, 1, 3 + 3 * bote(t, 3), null]], cara: 'pensativa' }); return manos(p, 'abierta'); });
pone('rayuela', 'de_pie', 2.4, 'saltar la rayuela: uno, dos, uno', (av, t) => {
  const f = (t * 4) % 1, i = Math.floor(t * 4), dos = i % 2, h = Math.sin(Math.PI * f), p = con('de_pie', { subirL: .2 * h, inclinar: 6, cabeza: [0, 12], brazos: [[16, 34 + 26 * h, 26], [16, 34 + 26 * h, 26]], cara: 'feliz' }); p.piernas = dos ? [[14 * (1 - h), 13, 26 * (1 - h) + 6, null], [14 * (1 - h), 13, 26 * (1 - h) + 6, null]] : [[-8, 3, 92, 30], [12 * (1 - h), 1, 24 * (1 - h) + 6, null]]; if (i === 2) p.piernas.reverse(); return manos(p, 'abierta'); });
pone('saltar_la_cuerda', 'de_pie', 1.3, 'saltar una cuerda que no está', (av, t) => {
  const f = (t * 2) % 1, h = Math.max(0, Math.sin(2 * Math.PI * (f - .2))), g = f * 2 * Math.PI, p = con('de_pie', { subirL: .17 * h, inclinar: 3, cabeza: [0, 2], brazos: [[30 + 9 * Math.cos(g), 30 + 9 * Math.sin(g), 62], [30 + 9 * Math.cos(g), 30 + 9 * Math.sin(g), 62]], piernas: [rod(26 * (1 - h) * .7 + 4), rod(26 * (1 - h) * .7 + 4)], cara: 'feliz' }); return manos(p, 'puño'); });
pone('esconderse', 'agachada', 4, 'esconderse y espiar', (av, t) => {
  const k = ida_y_vuelta(t, .3, .42, .7, .82), p = con('agachada', { inclinar: 42 - 16 * k, cabeza: [26 * sen(t) * k, -8 - 14 * k], cara: k > .5 ? 'sorprendida' : 'feliz' }), r = E.armar(av, p); let q = mano(av, p, 0, sum(boca(r), ap(r.R0, [0, .8, -.5])), 1 - k); return manos(q, 'abierta'); });
pone('mirar_por_la_ventana', 'de_pie', 5, 'los codos en el alféizar, la barbilla en las manos', (av, t) => {
  const s = sen(t), p = con('de_pie', { inclinar: 19, cabeza: [16 * s, -14, 6 * s], cara: t > .5 ? 'feliz' : 'pensativa' }), r = E.armar(av, p); let q = p; for (const l of [0, 1]) q = mano(av, q, l, cara(r, (l ? 1 : -1) * .5, .95, -.7)); return manos(q, 'puño'); });
pone('saludarse_en_el_vidrio', 'de_pie', 4, 'conversar con la del espejo', (av, t) => {
  const s = sen(t), k = ida_y_vuelta(t, .1, .3, .7, .9), p = con('de_pie', { inclinar: 7, cabeza: [6 * s, 2, 10 * s], brazos: [[10, 12, 40], [30 + 48 * k, 8, 60 - 24 * k]], cara: t * 11 % 1 < .5 ? 'hablando:feliz' : 'callando:feliz' }); return manos(p, 'relajada', 'abierta'); });
// ---------------------------------------------------------------- los momentos: lo que pasa en medio de un juego
pone('acechar', 'agachada', 5, 'agachada y quietísima, mirando algo de cerca', (av, t) => {
  const s = sen(t), k = ida_y_vuelta(t, .35, .48, .7, .82), p = con('agachada', { inclinar: 40 + 7 * s, girar: 5 * s, cabeza: [13 * s, -24 - 3 * s, 9 * sen(t, 1, .2)], cara: t > .45 && t < .85 ? 'feliz' : 'sorprendida' }), r = E.armar(av, p);
  let q = mano(av, p, 0, sum(r.rodilla[0], [0, 0, 2.2])); q = mano(av, q, 1, sum(r.rodilla[1], [0, 0, 2.2]), 1 - k); q = mano(av, q, 1, sum(boca(r), ap(r.R0, [.2, 1.2, -.2])), k); return manos(q, 'relajada', k > .5 ? 'señala' : 'relajada'); });
pone('estirar_el_dedo', 'agachada', 5, 'estirar el dedo despacito, a ver si viene', (av, t) => {
  const k = suave(ida_y_vuelta(t, .05, .5, .8, .95)), tiembla = k > .9 ? .35 * sen(t, 16) : 0, p = con('agachada', { inclinar: 34 + 18 * k, cabeza: [-4, -26, 6 * k], cara: k > .8 ? 'sorprendida' : 'pensativa' }), r = E.armar(av, p);
  let q = mano(av, p, 0, sum(r.rodilla[0], [0, 0, 2.2])); q = mano(av, q, 1, delSuelo(r, 2 + tiembla, 10 + 14 * k, 5 + 6 * k)); return manos(q, 'relajada', 'señala'); });
pone('seguir_con_la_mirada', 'de_pie', 5, 'mirar algo que vuela, con la mano de visera', (av, t) => {
  const m = claves([[0, -26], [.35, 6], [.6, 30], [.8, 12], [1, -26]], t), a = sen(t, 2), k = 8 * Math.max(0, sen(t, 1, .1)), p = con('de_pie', { girar: m * .3, ladear: m * .08, inclinar: -4, cabeza: [m, -17 + 5 * a, 4], cara: t > .5 ? 'feliz' : 'sorprendida', piernas: [rod(k), rod(k)] }), r = E.armar(av, p);
  const q = mano(av, p, 1, cara(r, .5, 1.05, .62)); return manos(q, 'relajada', 'abierta'); });
pone('sobresaltarse', 'de_pie', 3.4, 'un sobresalto, y la risa', (av, t) => {
  const h = arcoDe(t, .04, .24), c = 1 - tramo(t, .3, .55), risa = t > .5 ? bote(t, 10) : 0, p = con('de_pie', { subirL: .13 * h, inclinar: -9 * c + 7 * (1 - c), cabeza: [0, -8 * c + 6 * (1 - c) + 3 * risa, 4], brazos: [[36 + 20 * c, 20 + 42 * c, 74 - 30 * c], [36 + 20 * c, 20 + 42 * c, 74 - 30 * c]], cara: c > .4 ? 'sorprendida' : 'feliz', piernas: [[8, 6, 10 + 30 * h, null], [2, 6, 10 + 44 * h, null]] }), r = E.armar(av, p);
  const q = c < .3 ? mano(av, p, 1, sum(boca(r), ap(r.R0, [.3, 1, -.4])), 1 - c / .3) : p; return manos(q, 'abierta'); });
pone('reirse', 'de_pie', 2.4, 'reírse sola', (av, t) => {
  const b = bote(t, 7), s = sen(t), p = con('de_pie', { inclinar: 9 + 6 * s + 2 * b, ladear: 3 * s, cabeza: [9 * s, 4 - 14 * Math.max(0, s) + 3 * b, 6 * s], cara: 'feliz', piernas: [rod(6 + 5 * b), rod(6 + 5 * b)] }), r = E.armar(av, p);
  let q = mano(av, p, 1, sum(boca(r), ap(r.R0, [.4, 1.2, -.6]))); q = mano(av, q, 0, delPecho(r, 0, 5.4, -8)); return manos(q, 'abierta'); });
pone('reirse_en_el_suelo', 'sentada_suelo', 2.4, 'reírse sola, sentada', (av, t) => {
  const b = bote(t, 7), s = sen(t), p = con('sentada_suelo', { inclinar: 4 - 10 * s, cabeza: [8 * s, -4 - 12 * s + 3 * b, 7 * s], cara: 'feliz', piernas: [[112, 14, 116 - 10 * b, null], [112, 14, 116, null]] }), r = E.armar(av, p);
  let q = mano(av, p, 1, sum(boca(r), ap(r.R0, [.4, 1.2, -.6]))); q = mano(av, q, 0, sum(r.rodilla[0], [0, 0, 2])); return manos(q, 'abierta'); });
pone('abrazarse_las_rodillas', 'sentada_suelo', 5, 'abrazada a sus rodillas, meciéndose', (av, t) => {
  const s = sen(t), p = con('sentada_suelo', { inclinar: 15 + 5 * s, ladear: 3 * sen(t, 1, .25), cabeza: [12 * sen(t, 1, .1), 6, 9], cara: t > .5 ? 'feliz' : 'pensativa', piernas: [[118, 5, 108, null], [118, 5, 108, null]] }), r = E.armar(av, p); let q = p;
  for (const l of [0, 1]) q = mano(av, q, l, sum(por(sum(r.rodilla[0], r.rodilla[1]), .5), ap(r.R0, [(l ? 1 : -1) * 1.6, 2.4, -3.4]))); return manos(q, 'relajada'); });
pone('echarse_la_trenza', 'de_pie', 1.6, 'echarse la trenza atrás', (av, t) => GE.echarTrenza(av, con('de_pie', {}), 1, t), { repite: false });
pone('estirarse', 'de_pie', 4.5, 'estirarse entera, con bostezo', (av, t) => {
  const k = suave(ida_y_vuelta(t, .08, .38, .62, .9)), s = sen(t, 2), p = con('de_pie', { inclinar: -9 * k, ladear: 6 * s * k, cabeza: [0, -16 * k, 5 * s * k], brazos: [[10 + 150 * k, 10 + 16 * k, 30 - 16 * k], [10 + 150 * k, 10 + 16 * k, 30 - 16 * k]], cara: k > .5 ? 'dormida' : 'feliz' }); return manos(p, k > .5 ? 'puño' : 'relajada'); });
pone('pensar', 'de_pie', 4.5, 'pensar, con el dedo en la barbilla', (av, t) => {
  const s = sen(t), idea = t > .78, p = con('de_pie', { inclinar: 2, ladear: 3, cabeza: [idea ? 0 : 14 * s, idea ? -10 : -6, idea ? 0 : 10], cara: idea ? 'feliz' : 'pensativa', piernas: [[2, 4, 4, null], [10, 6, 16, 8 * bote(t, 6)]] }), r = E.armar(av, p);
  let q = mano(av, p, 0, delPecho(r, 1.5, 5.4, -6.5)); q = mano(av, q, 1, idea ? cara(r, 1.5, .8, 1.1) : cara(r, .3, 1, -.75)); return manos(q, 'relajada', 'señala'); });
pone('mostrar_a_lo_lejos', 'de_pie', 4, 'señalar algo a lo lejos', (av, t) => {
  const k = suave(ida_y_vuelta(t, .06, .22, .78, .95)), b = bote(t, 5), p = con('de_pie', { inclinar: 6 * k, girar: -8 * k, cabeza: [6 * k, -6 * k], brazos: [[4, 12, 20], [8 + 82 * k + 3 * b * k, 8 + 8 * k, 14 - 8 * k]], cara: 'sorprendida', piernas: [rod(3 + 10 * b * k), rod(3 + 10 * b * k)] }); return manos(p, 'relajada', 'señala'); });
pone('aplaudir', 'de_pie', 1.6, 'aplaudir a saltitos', (av, t) => {
  const b = bote(t, 4), h = bote(t, 2), p = con('de_pie', { subirL: .05 * h, inclinar: 2, cabeza: [0, -6 + 4 * b, 6 * sen(t)], cara: 'feliz', piernas: [rod(16 * (1 - h)), rod(16 * (1 - h))] }), r = E.armar(av, p); let q = p; for (const l of [0, 1]) q = mano(av, q, l, delPecho(r, (l ? 1 : -1) * (.8 + 2.4 * b), 7, -1.5)); return manos(q, 'abierta'); });
pone('abrazar_el_libro', 'apoyada', 5, 'el libro contra el pecho, imaginándose lo que leyó', (av, t) => {
  const s = sen(t), p = con('apoyada', { cabeza: [14 * s, -16 + 3 * s, 8 * sen(t, 1, .2)], cara: t > .5 ? 'feliz' : 'dormida' }), r = E.armar(av, p); let q = p; for (const l of [0, 1]) q = mano(av, q, l, delPecho(r, (l ? 1 : -1) * 1.5, 5.6, -2.5 - 2.4 * l)); return manos(q, 'agarra'); });
GE.agregar(G);
return { NOMBRES: Object.keys(G) }; });

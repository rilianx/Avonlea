/* QUE NADIE SEA UN RELOJ: lo desparejo de cualquier acción, para los dos playgrounds. Tres cosas:
     Humano.ritmo(P, G, t)      a qué velocidad va ahora lo que hace (1: la justa): se apura, se demora, se detiene un instante
     Humano.descuido(P, …)      de vez en cuando, algo sale mal: tropieza, resbala, pierde el paso, se tambalea, se equivoca, se
                                distrae. Cada cuánto, a quién y qué dice está escrito en el lenguaje (docs/lenguaje/vidas/descuidos.ts)
     Humano.retoca(P, pose, …)  la pose, con el descuido encima, y un poco distinta en cada vuelta
     Humano.rayuela(av, cancha) la rayuela de verdad: tira la piedra, avanza saltando casilla por casilla, vuelve; a veces pierde
   En el 2D cada pose es una foto que se guarda: allá todo esto va por escalones (paso: 8 por descuido), y retoca dice su clave */
(function (raiz, fabrica) { const nodo = typeof module === 'object' && module.exports, H = fabrica(raiz.Esqueleto || require('./esqueleto.js'), raiz.Gestos || require('./gestos.js'), () => raiz.LENGUAJE); if (nodo) module.exports = H; else raiz.Humano = H; })(typeof window !== 'undefined' ? window : globalThis, function (E, GE, lenguaje) {
// (el azar: el de siempre; o, si P.azar, el suyo, con semilla: en una escena, los tropiezos son siempre los mismos)
let AZAR = Math.random; const con = (P, f) => { const a = AZAR; AZAR = P.azar || Math.random; try { return f(); } finally { AZAR = a; } };
const semilla = txt => { let a = 2166136261; for (const c of txt) a = Math.imul(a ^ c.charCodeAt(0), 16777619) >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const al = (a, b) => a + AZAR() * (b - a), uno = L => L[Math.floor(AZAR() * L.length)], arco = u => Math.sin(Math.PI * Math.max(0, Math.min(1, u))), suave = u => u * u * (3 - 2 * u), tope = u => Math.max(0, Math.min(1, u));
const DS = () => lenguaje()?.descuidos || {}, torpeza = q => lenguaje()?.torpeza?.[q] ?? .4;

// ---------------------------------------------------------------- el ritmo
function ritmo(P, G, t){
  const h = G.hum ||= { k: al(.9, 1.1), a: al(1.1, 1.9), b: al(2.6, 4.1), fa: al(0, 6), fb: al(0, 6) }, d = P.desc;
  let r = h.k * (1 + .15 * Math.sin(t * h.a + h.fa) + .1 * Math.sin(t * h.b + h.fb));
  if (d && (d.n === 'equivocarse' || d.n === 'distraerse' || d.n === 'tambalearse')) r *= 1 - .92 * meseta(d.t / d.dura);
  return r; }
const meseta = u => tope(Math.min(u, 1 - u) * 5);   // (entra, se queda, sale)
// (cuánto cambia la velocidad al caminar: nunca justo la misma, y con el tropiezo)
function andar(P, t){ const d = P.desc, h = P.humA ||= con(P, () => ({ fa: al(0, 6), fb: al(0, 6) })); let k = 1 + .07 * Math.sin(t * 1.3 + h.fa) + .05 * Math.sin(t * 3.1 + h.fb); if (d) { const u = d.t / d.dura;
    if (d.n === 'tropezar') k *= u < .22 ? 1.3 : 1.3 - .95 * arco((u - .22) / .78); else if (d.n === 'resbalar') k *= u < .3 ? 1.25 : 1.25 - .9 * arco((u - .3) / .7); else if (d.n === 'perder_el_paso') k *= 1 - .6 * arco(u); }
  return k; }
// (los pies al tropezar: unos pasitos apurados para no caerse)
const pasitos = P => P.desc?.n === 'tropezar' ? .9 * arco(P.desc.t / P.desc.dura) : 0;

// ---------------------------------------------------------------- los descuidos
// que: 'anda', 'corre', 'juega' (un gesto con todo el cuerpo, de pie, sin nada en las manos), 'hace' (cualquier otro) o null
function descuido(P, q, que, dt){ return con(P, () => descuido_(P, q, que, dt)); }
function descuido_(P, q, que, dt){
  if (P.desc) { P.desc.t += dt; const d = DS()[P.desc.n]; if (P.desc.t >= P.desc.dura || !que || !d?.cuando.includes(que)) P.desc = null; return null; }
  if (!que || !lenguaje()) return null; const T = torpeza(q); if (!T) return null; const pr = P.descProx ||= {};
  // (el guion se lo pidió: ahora que camina)
  if (P.pide && DS()[P.pide.n]?.cuando.includes(que)) { const n = P.pide.n; P.pide = null; pr[n] = al(...DS()[n].cada) / T; for (const k in pr) pr[k] = Math.max(pr[k], 5); P.desc = { n, t: 0, dura: al(...DS()[n].dura), lado: uno([-1, 1]), k: 1, paso: 2 }; return { n, dice: null }; }
  for (const [n, d] of Object.entries(DS())) { if (!d.cuando.includes(que)) continue; if (pr[n] == null) pr[n] = al(d.cada[0] * .3, d.cada[1]) / T; if ((pr[n] -= dt) > 0) continue;
    pr[n] = al(...d.cada) / T; for (const k in pr) if (k !== n) pr[k] = Math.max(pr[k], 5); P.desc = { n, t: 0, dura: al(...d.dura), lado: uno([-1, 1]), k: al(.65, 1.1), paso: al(1, 3) }; return { n, dice: d.dice?.length && Math.random() < (d.habla ?? .4) ? uno(d.dice) : null }; }
  return null; }
const suma = (p, o) => { for (const k of ['inclinar', 'ladear', 'girar']) if (o[k]) p[k] = (p[k] || 0) + o[k]; if (o.cabeza) p.cabeza = [0, 1, 2].map(i => (p.cabeza?.[i] || 0) + (o.cabeza[i] || 0)); if (o.brazos) p.brazos = p.brazos.map((b, l) => b.map((x, i) => x + (o.brazos[l][i] || 0))); return p; };
const LIBRES = { ade: [-60, 170], afu: [-15, 120], codo: [0, 150] }, entre = (x, [a, b]) => Math.max(a, Math.min(b, x));
// manosLibres: si los brazos pueden irse (no lleva nada, ni toca nada)
function conDescuido(p, d, manosLibres, u = d.t / d.dura){
  const k = d.k, l = d.lado, b = manosLibres ? 1 : 0; let o, cara;
  if (d.n === 'tropezar') { const a = arco(tope(u * 1.15)) , z = arco(tope(u * 1.8)); o = { inclinar: 27 * k * a, ladear: 6 * l * a, cabeza: [6 * l * a, -20 * k * a, 0], brazos: [[(52 + 14 * l) * a * b, 26 * a * b, 10 * z * b], [(52 - 14 * l) * a * b, 26 * a * b, 10 * z * b]] }; cara = u < .75 ? 'sorprendida' : null; }
  else if (d.n === 'resbalar') { const a = arco(tope(u * 1.2)); o = { inclinar: -17 * k * a, ladear: 10 * l * a, cabeza: [0, 9 * a, -7 * l * a], brazos: [[(30 + 40 * l) * a * b, (48 + 14 * l) * a * b, -12 * a * b], [(30 - 40 * l) * a * b, (48 - 14 * l) * a * b, -12 * a * b]] }; cara = u < .8 ? 'sorprendida' : null; }
  else if (d.n === 'perder_el_paso') { const a = arco(u); o = { inclinar: 7 * k * a, ladear: 7 * l * k * a, cabeza: [0, 9 * a, 0], brazos: [[8 * a * b, 16 * a * b, 0], [8 * a * b, 16 * a * b, 0]] }; }
  else if (d.n === 'tambalearse') { const m = meseta(u), v = Math.sin(u * Math.PI * 4) * (1 - u * .6); if (manosLibres) p = E.mezclar(p, { ...E.POSTURAS.de_pie, cara: p.cara, manos: p.manos }, .72 * m);
    o = { inclinar: 5 * v * m, ladear: 14 * v * l * k * m, cabeza: [0, 6 * m, -8 * v * l * m], brazos: [[6 * m * b, (50 + 24 * v * l) * m * b, 6 * m * b], [6 * m * b, (50 - 24 * v * l) * m * b, 6 * m * b]] }; cara = u < .7 ? 'sorprendida' : 'feliz'; }
  else if (d.n === 'equivocarse') { const m = meseta(u); o = { inclinar: 4 * m, cabeza: [7 * Math.sin(u * 14) * m, 9 * m, 7 * l * m] }; cara = u < .7 ? 'pensativa' : null; }
  else if (d.n === 'distraerse') { const m = suave(meseta(u)); o = { girar: 7 * l * m, cabeza: [36 * l * m, -9 * m, 5 * l * m] }; }
  if (!o) return p; p = suma({ ...p }, o); if (cara && !/^(hablando|callando|dormida|mareada)/.test(p.cara || '')) p.cara = cara;
  p.brazos = p.brazos.map(q => [entre(q[0], LIBRES.ade), entre(q[1], LIBRES.afu), entre(q[2], LIBRES.codo)]); return p; }
// (sin nada en las manos ni delante: los brazos se pueden mover)
const suelta = p => !p.mano?.some(Boolean) && !p.objetos?.length && !p.asiento;
/* LA TRENZA QUE SE LE VINO ADELANTE (al agacharse, al frenar de golpe: dibujo.js, peloConPeso): la deja un momento y se la echa atrás con la mano de
   ese lado —la toma, la levanta por encima del hombro y la suelta—. libre: si puede ahora (no está en otra cosa). En el lenguaje, el gesto
   echarse_la_trenza (gestos_sola.js) hace lo mismo cuando se pide */
function trenza(P, pose, dt, libre = true){ const del = P.cuelga?.pelo?.del, T = P.trz ||= { esp: 0, l: -1, t: 0 };
  if (T.l < 0) { const l = del ? del.findIndex((x, i) => x && !pose.mano?.[i]) : -1; if (l < 0 || !libre || !suelta({ ...pose, asiento: null }) || Math.abs(pose.inclinar || 0) > 25) { T.esp = l < 0 ? 0 : Math.max(0, T.esp - dt); return pose; }
    if ((T.esp += dt) < (T.cuando ??= al(.7, 2.2))) return pose; Object.assign(T, { l, t: 0, esp: 0, cuando: null }); }
  T.t += dt; const u = T.t / 1.5, l = T.l; if (u >= 1 || !libre || pose.mano?.[l]) { T.l = -1; if (del) del[l] = false; return pose; }   // (si la interrumpen, no insiste: la trenza vuelve sola)
  return GE.echarTrenza(P.av, pose, l, u); }
// fijo: para las fotos, por escalones → [pose, clave]; si no, sigue el tiempo de corrido
function retoca(P, p, { gesto = null, t = 0, vuelta = 2, fijo = false, libres = true } = {}){
  const d = P.desc, L = libres && suelta(p); let k = '';
  if (gesto && L) { const h = P.humG?.g === gesto ? P.humG : (P.humG = { g: gesto, f: al(0, 50) });   // (cada vuelta, un poco distinta)
    let v = [0, 0, 0, 0]; if (fijo) { const j = Math.floor(t / vuelta + h.f) * 7 % 4; k += '%' + j; v = [[0, 0, 0, 0], [6, -4, 3, 2], [-7, 3, -4, -2], [3, 5, 5, 1]][j]; } else { const s = (w, f) => Math.sin(t * w + f + h.f); v = [6 * s(.83, 0), 4 * s(1.27, 2), 5 * s(.61, 4), 2.4 * s(.97, 1)]; }
    p = suma({ ...p }, { cabeza: [v[0], v[1], v[2]], inclinar: v[3], ladear: v[2] * .4 }); }
  if (d) { let u = d.t / d.dura, e = d; if (fijo) { u = (Math.min(7, Math.floor(u * 8)) + .5) / 8; e = { ...d, k: 1 }; k += '~' + d.n + d.lado + u + (L ? 'l' : ''); } p = conDescuido(p, e, L, u); }
  return fijo ? [p, k] : p; }

/* ---------------------------------------------------------------- LOS TROPIEZOS DE UNA ESCENA
   En una escena grabada todo tiene su hora, y se ve siempre igual: los descuidos al caminar también, con semilla. Cuáles y a
   quién, los del lenguaje (vienen en la escena: ES.descuidos, ES.torpeza); y los que pide el guion, con #cuerpo:ana:tropezar en una
   línea: la próxima vez que camine, si es en los PIDE segundos que siguen. guion(ES) los saca de cuerpo y los deja en p.tropieza */
const EN_ESCENA = 2.5;   // (en una escena se camina poco, de a ratos cortos: más seguido que en un día entero)
const PIDE = 9, AL_CAMINAR = ['tropezar', 'resbalar', 'perder_el_paso'];
function guion(ES){ for (const p of ES.pasos) if (p.cuerpo) { p.tropieza = p.cuerpo.filter(c => AL_CAMINAR.includes(c[1])); p.cuerpo = p.cuerpo.filter(c => !AL_CAMINAR.includes(c[1])); }
  if (ES.descuidos && !lenguaje()) (typeof window !== 'undefined' ? window : globalThis).LENGUAJE = { descuidos: ES.descuidos, torpeza: Object.fromEntries(Object.entries(ES.torpeza || {}).map(([q, t]) => [q, t * EN_ESCENA])) }; return !!lenguaje(); }
// (el plan de una persona, con la escena ya montada: que(s) dice si a esa hora 'anda', 'corre' o nada; pide: [[s, n]]) → [{ n, s, dura, … }]
function plan(q, que, fin, pide = []){ const P = { azar: semilla('tropiezos ' + q) }, L = [], D0 = .05; let desde = null;
  for (let s = 0; s < fin; s += D0) { if (P.pide && (P.pide.t -= D0) <= 0) P.pide = null; for (const [t, n] of pide) if (t >= s && t < s + D0) P.pide = { n, t: PIDE }; const a = que(s); if (!a) desde = null; else desde ??= s;
    // (empieza ya lanzada, y con camino por delante para recuperarse; si no, se deja para otra vez)
    if (!P.desc && !(a && (P.pide ? s - desde > .2 && que(s + .8) : s - desde > .45 && que(s + .6) && que(s + 1.25)))) continue;   // (lo que pide el guion, con menos: una carrera corta alcanza)
    const pd = P.pide; if (pd && a === 'pasea') P.pide = null; const d = descuido(P, q, P.desc ? 'anda' : a === 'pasea' ? 'anda' : a, D0); if (pd && a === 'pasea' && !d) P.pide = pd; if (d) L.push({ s, ...P.desc }); }   // (paseándose no: espera a que vaya a alguna parte)
  return L; }
// (cuánto se atrasa, en segundos de camino, mientras le pasa: un tirón hacia adelante, casi se detiene, y lo recupera)
const COLA = 1.1, ATRASO = { tropezar: .24, resbalar: .2, perder_el_paso: .1 };
const enPlan = (L, s) => { const d = L?.find(d => s >= d.s && s < d.s + d.dura + COLA); return d ? { ...d, t: s - d.s } : null; };
function atraso(d){ if (!d) return 0; const m = ATRASO[d.n] || 0, u = d.t / d.dura, v = (d.t - d.dura * .75) / (d.dura * .25 + COLA); return m * (u < .18 ? -.2 * arco(u / .18) : v <= 0 ? suave(tope((u - .18) / .57)) : 1 - suave(tope(v))); }

/* ---------------------------------------------------------------- LA RAYUELA
   Todo es imaginado —en el suelo no se ve nada, ni cancha ni piedra—: se ve en cómo salta y qué mira.
   La cancha: siete filas a lo largo —1, 2, 3, 4-5, 6, 7-8, el cielo—, cada una de PASO unidades; el cero es la raya de salida, el
   lugar donde ella espera. Una ronda: tira la piedra a su casilla, va saltando (en un pie; en los dos donde hay dos casillas), se
   salta la de la piedra, en el cielo descansa y se da vuelta, y al volver la recoge. Los saltos no son iguales: el apuro es de cada
   ronda, y entre uno y otro a veces no hay pausa y a veces lo piensa. Y falla: queda bamboleándose, da un saltito de más, pisa la
   raya, apoya el otro pie, se cae; si pierde, vuelve caminando a empezar.
   → { lugar(t): [a lo largo, de lado, cuánto ha girado], cuadro(t, fijo): { pose, clave }, sucesos: [...], enMedio(t) } */
const PASO = 9.5, FILAS = [[0], [0], [0], [-1, 1], [0], [-1, 1], null], ANCHO = 5, CASILLAS = [[0, 0], [1, 0], [2, 0], [3, -1], [3, 1], [4, 0], [5, -1], [5, 1]], LARGO = 7 * PASO + 5;
const fila = i => 6 + PASO * (i + .5);
function pierna(l, flex){ const q = [[12 * flex, 1, 26 * flex + 5, null], [-8 + 10 * flex, 4, 94 - 8 * flex, 30]]; return l ? [q[1], q[0]] : q; }   // (en el pie l; la otra, recogida)
// (parada en l —0, 1, o 2: los dos—; flex: cuánto dobla; v: de las cuatro maneras de llevar los brazos)
const MAN = [[34, 0, 0], [52, 14, 5], [22, -10, -5], [44, -18, 3]];
function parada(l, flex, v = 0){ const [ab, asi, lad] = MAN[v], p = { ...JSON.parse(JSON.stringify(E.POSTURAS.de_pie)), inclinar: 5 + 8 * flex, ladear: l === 2 ? lad * .5 : lad + (l ? 2 : -2), cabeza: [lad * .8, 13, -lad], brazos: [[14 + asi, ab + 10, 26], [14 - asi, ab + (l === 2 ? 10 : 4), 26]], cara: 'feliz', manos: ['abierta', 'abierta'] };
  p.piernas = l === 2 ? [[14 * flex, 12, 26 * flex + 6, null], [14 * flex, 12, 26 * flex + 6, null]] : pierna(l, flex); return p; }
function rayuela(av, cancha = {}){
  const T = [], suc = []; let fin = 0, n = cancha.n || 0, pos = [0, 0, 0], pie = 1, tempo = 1, ronda = 0, fuera = true;
  const pone = (dur, clave, pose, o = {}) => { const a = pos, b = o.a || pos; T.push({ t0: fin, dur, clave, pose, de: a, a: b, ev: o.ev, mov: o.mov || suave, medio: !fuera }); fin += dur; pos = b; if (T.length > 60) T.splice(0, 20); };
  const quieta = (dur, o = {}) => { const v = uno([0, 1, 2]); pone(dur, 'espera' + v, u => ({ ...JSON.parse(JSON.stringify(E.POSTURAS.de_pie)), cabeza: [[0, 14, -10][v] * arco(u), 16, [0, 6, -7][v] * arco(u)], ladear: [0, 3, -3][v] * arco(u), cara: o.cara || 'pensativa', manos: ['relajada', 'relajada'] }), o); };
  const enPie = (dur, l, o = {}) => { const v = uno([0, 1, 3]); pone(dur, 'pie' + l + v, u => parada(l, .55 + .45 * arco(u), v), o); };
  // un salto a (a, lado), cayendo en l2: se recoge, vuela, cae
  function salta(a, lado, l2, alto = 1, gira = pos[2]){ const l1 = pie, v = uno([0, 1, 3]), lejos = Math.abs(a - pos[0]) / PASO, d = (.3 + .1 * lejos) * tempo * al(.88, 1.14); 
    pone(d, `salto${l1}${l2}${v}${lejos > 1.5 ? 'L' : ''}`, u => { const h = arco(u), p = E.mezclar(parada(l1, u < .5 ? .9 - 1.6 * u : .1, v), parada(l2, u < .5 ? .1 : (u - .5) * 1.9, v), suave(tope(u * 1.3 - .1))); p.subirL = (.13 + .06 * Math.min(2, lejos)) * alto * h; p.brazos = p.brazos.map(b => [b[0] + 14 * h, b[1] + 24 * h, b[2]]); return p; }, { a: [a, lado, gira], mov: u => u }); pie = l2; }
  // al caer: casi siempre sigue; a veces no. → true si perdió la ronda
  function cae(){ const x = Math.random(), T0 = tempo;
    if (x < .15) { const l = pie, s = uno([-1, 1]); pone(al(.7, 1.5), 'tambaleo' + l + s, u => { const w = Math.sin(u * Math.PI * 5) * (1 - .6 * u) * s, p = parada(l, .35, 0); p.ladear = 15 * w; p.inclinar += 6 * Math.sin(u * 9); p.cabeza = [0, 8, -10 * w]; p.brazos = [[10, 66 + 26 * w, 12], [10, 66 - 26 * w, 12]]; p.cara = u < .7 ? 'sorprendida' : 'feliz'; return p; }, { ev: Math.random() < .4 ? 'casi' : null }); return false; }
    if (x < .25) { salta(pos[0] + al(-1.2, 1.2), pos[1] + al(-1, 1), pie, .45); return false; }   // (un saltito de más, para no caerse)
    if (x < .30) { pone(al(.5, .8), 'apoya' + pie, u => E.mezclar(parada(pie, .4, 1), parada(2, .3, 1), suave(tope(u * 3)))); pone(al(.7, 1.1), 'mira', u => ({ ...parada(2, .1, 0), cabeza: [0, 30, 0], cara: 'sorprendida' }), { ev: 'pierde' }); return true; }
    if (x < .325) { const s = uno([-1, 1]), suelo = { ...JSON.parse(JSON.stringify(E.POSTURAS.agachada)), inclinar: 58, cabeza: [0, -14, 6 * s], brazos: [[74, 14, 8], [74, 14, 8]], cara: 'sorprendida', manos: ['abierta', 'abierta'] }, l = pie;
      pone(.42, 'cae' + l, u => { const p = E.mezclar(parada(l, .5, 1), suelo, suave(u)); p.cara = 'sorprendida'; return p; }, { a: [pos[0] + 2.5 * Math.cos(pos[2] * Math.PI / 180), pos[1], pos[2]] }); pone(al(.8, 1.6), 'suelo', u => ({ ...suelo, cabeza: [10 * Math.sin(u * 6), -16, 0], cara: u > .5 ? 'feliz' : 'sorprendida' }), { ev: 'cae' });
      pone(.8, 'parase', u => E.mezclar(suelo, parada(2, .05, 0), suave(u))); return true; }
    enPie(Math.random() < .16 ? al(.45, 1.1) : al(.05, .2) * T0, pie); return false; }
  function pasos(dest, gira1){   // (caminando hasta la salida, y ahí se da vuelta)
    const ida = Math.atan2(dest[1] - pos[1], dest[0] - pos[0]) * 180 / Math.PI, d = Math.hypot(dest[0] - pos[0], dest[1] - pos[1]), V = E.velocidad(av, 'caminar'), M = E.marcha(av, 'caminar').T;
    if (d > 3) { voltea(ida); const dur = d / V * al(.95, 1.15); pone(dur, 'anda', u => { const p = E.andar(av, u * dur / M % 1, 'caminar'); p.cara = 'feliz'; return p; }, { a: [dest[0], dest[1], ida], mov: u => u }); }
    voltea(gira1); }
  function voltea(g){ let d = ((g - pos[2] + 540) % 360) - 180; if (Math.abs(d) < 3) return; const de = pos[2] + d; pone(.25 + Math.abs(d) / 400, 'voltea', u => { const p = E.andar(av, u * .9 % 1, 'caminar'); return E.mezclar(p, E.POSTURAS.de_pie, .55); }, { a: [pos[0], pos[1], de] }); }
  function tira(){ const mal = Math.random() < .16, G = GE.GESTOS.tirar_una_piedrita;
    pone(al(1.9, 2.7), 'tira', u => G.pose(av, u), { ev: mal ? 'mala' : null }); quieta(al(.3, .8), { cara: mal ? 'sorprendida' : 'feliz' }); return !mal; }
  function otra(){ ronda++; tempo = al(.82, 1.25); fuera = true; pos = [0, 0, 0]; pie = 1; quieta(al(.4, 1.3)); if (!tira()) { quieta(al(.6, 1.2)); if (!tira()) return quieta(al(.8, 1.6)); }
    fuera = false; const P0 = CASILLAS[n], firme = Math.random() < .5 ? 1 : 0; let perdio = false;
    const va = (i, v) => { const F = FILAS[i]; if (!F) { salta(fila(i), 0, 2); return cae(); } if (i === P0[0] && F.length === 1) return null; if (i === P0[0]) { salta(fila(i), -P0[1] * ANCHO, firme); return cae(); }
      const corta = Math.random() < .07; salta(fila(i) + al(-1.3, 1.3) - (corta ? v * PASO * .5 : 0), al(-1, 1), F.length === 2 ? 2 : firme); if (corta) { pone(al(.7, 1.1), 'raya' + pie, u => { const p = parada(pie, .3 * (1 - u), 1); if (u > .4) p.piernas = E.mezclar(p, parada(2, .1, 1), tope(u * 3 - 1.2)).piernas; p.cabeza = [0, 32, 0]; p.cara = 'sorprendida'; return p; }, { ev: 'raya' }); return true; } return cae(); };
    for (let i = 0; i < 7 && !perdio; i++) perdio = va(i, 1);
    if (!perdio) { if (Math.random() < .6) pone(al(.9, 1.6), 'cielo', u => { const p = parada(2, .15, 0), h = suave(arco(u)); p.brazos = [[20 + 120 * h, 24, 20], [20 + 120 * h, 24, 20]]; p.cabeza = [0, 10 - 26 * h, 0]; return p; }, { ev: 'cielo' }); else quieta(al(.4, 1), { ev: 'cielo', cara: 'feliz' });
      if (Math.random() < .5) { salta(pos[0], 0, 2, .7, 90); enPie(al(.1, .4), 2); salta(pos[0], 0, 2, .7, 180); } else { salta(pos[0], 0, 2, 1.1, 180); } enPie(al(.2, .9), 2);
      for (let i = 5; i >= 0 && !perdio; i--) { perdio = va(i, -1); const sig = i - 1 === P0[0];
        if (!perdio && ((sig && FILAS[P0[0]].length === 1) || (i === P0[0] && FILAS[i].length === 2))) { const l = pie; pone(al(1.2, 1.9), 'recoge' + l, u => { const h = suave(arco(u)), p = parada(l, .3 + .5 * h, 1), w = Math.sin(u * 11); p.inclinar = 5 + 62 * h; p.ladear = 5 * w; p.cabeza = [0, 10 - 14 * h, 0]; p.brazos = [[-10, 50 + 14 * w, 20], [30 + 50 * h, 10, 10]]; p.cara = 'pensativa'; return p; }); } }
      if (!perdio) { salta(0, 0, 2, 1.05); enPie(al(.2, .5), 2); fuera = true; const v = Math.random() < .5; pone(al(.9, 1.5), 'logra' + (v ? 1 : 0), u => { const h = Math.abs(Math.sin(u * Math.PI * 2)) * v, p = parada(2, .3 * (1 - h), 1); p.subirL = .08 * h; p.brazos = [[30 + 90 * arco(u), 30, 30], [30 + 90 * arco(u), 30, 30]]; p.cabeza[1] = -4; return p; }, { ev: 'logra' }); n = (n + 1) % CASILLAS.length; cancha.n = n; } }
    if (perdio) quieta(al(.3, .9), { cara: Math.random() < .5 ? 'feliz' : 'pensativa' }); pasos([0, 0], 0); fuera = true; if (perdio) quieta(al(.2, .6)); }
  const en = t => { while (t >= fin) otra(); let i = T.length - 1; while (i > 0 && t < T[i].t0) i--; return T[i]; };
  return { propio: true, sucesos: suc,
    lugar(t){ const x = en(t), u = tope((t - x.t0) / x.dur), k = x.mov(u); if (!x.visto) { x.visto = true; if (x.ev) suc.push(x.ev); } return [0, 1, 2].map(i => x.de[i] + (x.a[i] - x.de[i]) * k); },
    enMedio: t => en(t).medio,
    cuadro(t, fijo){ const x = en(t); let u = tope((t - x.t0) / x.dur); const n = x.clave === 'anda' ? 0 : /^salto/.test(x.clave) ? 6 : /^(pie|espera|suelo|apoya)/.test(x.clave) ? 4 : 8; if (fijo && n) u = Math.min(n - 1, Math.floor(u * n)) / (n - 1); if (fijo && !n) { const M = E.marcha(av, 'caminar').T, f = Math.floor((t - x.t0) / M * 8) % 8; return { pose: { ...E.andar(av, f / 8, 'caminar'), cara: 'feliz' }, clave: 'ray_anda' + f }; }
      return { pose: x.pose(u), clave: `ray_${x.clave}_${n}_${u.toFixed(2)}` }; } }; }
// (los gestos con todo el cuerpo: los de jugar sola, de pie)
const JUEGA = new Set(Object.keys(GE.GESTOS).filter(n => GE.GESTOS[n].sola && GE.GESTOS[n].postura === 'de_pie' && GE.GESTOS[n].repite));
return { guion, plan, enPlan, atraso, semilla, ritmo, andar, pasitos, descuido, retoca, conDescuido, trenza, rayuela, RAYUELA: { PASO, FILAS, ANCHO, LARGO, fila }, JUEGA }; });

/* CADA COSA EN SU LUGAR (el playground en 3D: jugar.html, antes de vivos3d.js).
   - Las cosas de trabajo tienen un sitio, y ahí se ven: los baldes en su clavo de la cerca, el banquito al lado del
     poste, la escoba en el rincón de la cocina, la leña junto a la estufa… Cuántas hay lo dice el mundo lógico (V.cosas);
     aquí, dónde quedan y cómo se dibujan.
   - Quien las necesita, las va a buscar primero (conUtiles3; qué usa cada gesto: UTILES, en gestos.js), trabaja, y las
     devuelve antes de ponerse a otra cosa. Vale igual para Ana, para Marilla y para Matthew.
   - Lo que alguien lleva —la leche, la leña, la ropa— se ve en sus manos mientras lo lleva (V.carga). */
'use strict';
const DM3 = GE.DEL_MOTOR, UTIL3 = k => !!DM3.NOMBRE_UTIL[k];
// (k: qué; l: el lugar del lógico; en: dónde se ve; pie: dónde se para quien lo toma; alto: hasta dónde se toca; util: su
// lugar de siempre; sin `dib`, no se dibuja aparte: la pila del granero es la del tronco)
const SITIOS3 = [
  { k: 'baldes', l: 'corral', en: [-215, 281.5, 7.5], pie: [-215, 270], rumbo: 0, alto: 14, ancho: 9, util: 1 },
  { k: 'banquito', l: 'corral', en: [-191, 280, 0], pie: [-191, 268], rumbo: 0, dib: { a: 3.6, b: 3.6, alto: 5.2 }, alto: 11, ancho: 6, util: 1 },
  { k: 'horqueta', en: [-279, 278, 0], pie: [-277, 267], rumbo: 0, dib: { giro: 0, apoya: 5, ladea: 2 }, alto: 30, ancho: 5, util: 1 },
  { k: 'martillo', en: [-254.5, 285, 20.2], pie: [-254.5, 273], rumbo: 0, alto: 5, ancho: 5, util: 1 },
  { k: 'regadera', l: 'huerta', en: [-152, -30, 0], pie: [-141, -32], rumbo: 270, alto: 12, ancho: 7, util: 1 },
  { k: 'azada', en: [-152, -104, 0], pie: [-141, -104], rumbo: 270, dib: { giro: 0, apoya: 2, ladea: 1.5 }, alto: 30, ancho: 5, util: 1 },
  { k: 'azada', id: 'azada@campo', en: [262, -106, 0], pie: [252, -112], rumbo: 60, dib: { giro: 0, apoya: 2, ladea: 1.5 }, alto: 30, ancho: 5, util: 1 },   // (la del campo: cada quien usa la que tiene más cerca)
  { k: 'hacha', en: [-384, 289, 0], pie: [-393, 283], rumbo: 55, dib: { giro: 0, apoya: 5, ladea: 6 }, alto: 25, ancho: 7, util: 1 },
  { k: 'lena', l: 'granero', en: [-375, 314, 0], pie: [-389, 316], rumbo: 95, sin: 1 },
  { k: 'maiz', en: [-458, 318, 0], pie: [-462, 303], rumbo: 15, alto: 14, ancho: 10, util: 1, queda: 1 },   // (el saco se queda; el balde va y vuelve)
  { k: 'huevos', l: 'gallinero', en: [-590, 233, 0], pie: [-590, 221], rumbo: 0, sin: 1 },
  { k: 'ropa_sucia', l: 'tejas_verdes', en: [-52, 150, 0], pie: [-46, 139], rumbo: 330, alto: 12, ancho: 9 },
  { k: 'ropa_limpia', l: 'tejas_verdes', en: [-92, 150, 0], pie: [-98, 139], rumbo: 30, alto: 12, ancho: 9 },
  // (en la cocina, en el plano de la casa)
  { k: 'escoba', l: 'cocina', pl: [108, 181], de: [117, 190], dib: { giro: 0, apoya: 3, ladea: -2 }, alto: 39, ancho: 6, util: 1 },
  { k: 'baldes', l: 'cocina', pl: [106, 246], de: [119, 249], dib: { giro: 90 }, alto: 11, ancho: 9 },
  { k: 'leche', l: 'cocina', pl: [186, 173], de: [186, 186], alto: 11, ancho: 9 },
  { k: 'lena', l: 'cocina', pl: [129, 175], de: [129, 188], dib: { cosa: 'leña' }, alto: 9, ancho: 8 },
  { k: 'huevos', l: 'cocina', pl: [197, 187], de: [186, 193], alto: 8, ancho: 7 },
  { k: 'flores', l: 'cocina', pl: [174, 232], de: [193, 234], sin: 1, mesa: [20, 0] },   // (en su florero, sobre la mesa)
  { k: 'ropa_sucia', l: 'cocina', pl: [208, 198], de: [196, 198], alto: 12, ancho: 9 },
  { k: 'ropa_limpia', l: 'cocina', pl: [208, 213], de: [195, 211], alto: 12, ancho: 9 },
];
for (const s of SITIOS3) { s.id ||= s.k + '@' + (s.l || 'afuera'); s.area = s.pl ? 'piso0' : 'afuera'; s.cosa = 'util'; if (s.pl) { const q = CASA.enPlano(0, ...s.pl); s.pie = CASA.enPlano(0, ...s.de); s.en = [q[0], q[1], 0]; s.rumbo = rumboA({ x: s.pie[0], y: s.pie[1] }, { x: q[0], y: q[1] }); } }
const nombreMano3 = x => x === 'huevos' ? 'cesta_huevos' : DM3.MANO[x] || (UTIL3(x) ? x : 'cesta');
const zonaDe3 = l => GEOGRAFIA.lugares[l]?.zona || l;
const sitioDe3 = (k, l) => SITIOS3.find(s => s.k === k && s.l === zonaDe3(l));
// (a mitad de tomar o de dejar algo, la cosa ya cambió de manos; el lógico lo anota al terminar)
const pasa3 = (P, v, k) => P.mitad && P.orden?.tipo === 'hace' && P.orden.verbo === v && (!k || P.orden.cosa === k);
// (lo que quedó tirado por ahí, fuera de su lugar: un sitio más, donde esté)
const SUELTAS3 = [], suelta3 = k => SUELTAS3.find(s => s.k === k);
// (hay una sola cesta para los huevos, un canasto para cada ropa y un par de baldes: si alguien los trae, no hay otros iguales esperando)
const DE_A_UNA = new Set(['huevos', 'leche', 'ropa_sucia', 'ropa_limpia']);
const cuantas3 = s => { if (s.suelta) return 1; if (!s.l) return s.tomada ? 0 : 1; if (s.util && (suelta3(s.k) || CUERPOS.some(P => P.utiles?.includes(s.k)))) return 0;
  if (DE_A_UNA.has(s.k) && CUERPOS.some(P => pasa3(P, 'tomar', s.k) || (qQ(P) && !pasa3(P, 'poner', s.k) && V.carga(qQ(P)).some(x => x[0] === s.k)))) return 0;
  let n = V.cosas(s.l)[s.k] || 0; for (const P of CUERPOS) if (P.orden && zonaDe3(P.orden.lugar) === s.l) { if (pasa3(P, 'tomar', s.k)) n = 0; if (pasa3(P, 'poner', s.k)) n = Math.max(n, 1); } return n; };
// (lo que alguien lleva: los utensilios, y su carga)
function carga3(P){ const q = P === JUG || qDe(P) !== qQ(JUG) ? qQ(P) : null; let L = q ? V.carga(q).map(x => x[0]) : []; const o = P.orden;
  if (P.mitad && o?.tipo === 'hace') { if (o.verbo === 'tomar' && o.cosa && !L.includes(o.cosa)) L.push(o.cosa); if (/^(poner|entregar|regalar)$/.test(o.verbo)) L = L.filter(x => x !== o.cosa); if (o.verbo === 'recibir' && P.recibe && !L.includes(P.recibe)) L.push(P.recibe); }
  return [...(P.utiles || []), ...L].map(nombreMano3); }
const POR_MITADES = /^(tomar|poner|entregar|regalar|recibir)$/;
const limpia3 = P => { if (P.utiles?.includes('baldes') && (V.cosas('corral').baldes || 0) < 1) P.utiles = P.utiles.filter(k => k !== 'baldes'); };   // (los que ordeñó llenos ya son la leche)
function llevan3(){ const ib = SUELTAS3.findIndex(s => s.k === 'baldes'); if (ib >= 0 && (V.cosas('corral').baldes || 0) < 1) SUELTAS3.splice(ib, 1);
  for (const s of SITIOS3) if (s.tomada && !suelta3(s.k) && !CUERPOS.some(P => P.utiles?.includes(s.k))) s.tomada = false;
  for (const P of CUERPOS) { const o = P.orden;
    if (o?.tipo === 'hace' && P.hace && !P.mitad && POR_MITADES.test(o.verbo)) { if (P.modo === 'gesto' && /^(recoger|dejar|tomar_de_su_lugar|dejar_en_su_lugar|entregar|recibir|poner_en_la_mesa)$/.test(P.g.nombre)) { P.gesticula = true; if (P.g.t >= P.g.C.cuadros.length / P.g.C.fps * (o.verbo === 'tomar' ? .52 : .48)) P.mitad = true; } else if (P.gesticula || (quieta3(P) && reloj - P.t0 > 3)) P.mitad = true; }
    limpia3(P);
    P.carga = carga3(P);
    if (P.sigue && P.modo === 'libre' && !P.ir && !P.medio) { const f = P.sigue; P.sigue = null; comoSi(P, f); }
    ronda3(P); }
  { const s = SITIOS3.find(s => s.mesa), m = MUEBLES_CASA.find(m => m.id === 'mesa' && m.lugar === s.l); if (cuantas3(s) > 0) m.dyn.florero = s.mesa; } }
/* LO QUE SE HACE ANDANDO (postura: 'caminando', en el lenguaje): nadie barre siempre el mismo rincón, ni riega siempre el mismo
   repollo. Cada tanto (seg), unos pasos hasta otro sitio de por ahí, y sigue. Sin gesto propio, en cada parada hace alguna cosa de `para` */
const HUERTA3 = [[-153, -66, 270], [-153, -92, 270], [-172, -26, 180], [-198, -26, 180], [-205, -112, 0], [-178, -112, 0]], unoDe = L => L[Math.floor(Math.random() * L.length)];
const RONDAS3 = {
  barrer: { seg: 12, a: P => { const pz = piezaEn(P); return pz && CASA.enPlano(0, ...sitioLibre(pz, true)); } },
  regar: { seg: 10, a: () => unoDe(HUERTA3) },
  trabajar_el_campo: { seg: 14, a: P => { const [x, y, r] = AFUERA3.campo; return [x + Math.random() * 70 - 35, y - Math.random() * 60, r]; } },
  jugar_en_la_huerta: { seg: 2.5, a: () => unoDe(HUERTA3), para: ['oler_una_flor', 'mirar_hormigas', 'besar_un_brote', 'admirar', 'cantar', 'girar_y_girar', 'seguir_con_la_mirada'] },
  pasear: { seg: 3, a: P => { const [x, y] = P.paseo ||= [P.x, P.y], g = Math.random() * 6.28; return [x + Math.cos(g) * (35 + Math.random() * 45), y + Math.sin(g) * (25 + Math.random() * 35)]; }, para: [null, null, 'pensar', 'estirarse'], nina: [null, 'escuchar_el_bosque', 'sentir_el_viento', 'admirar'] },
  // (jugar con otra: corretean alrededor de donde se juntaron, una detrás de la otra; se paran a reírse, dan vueltas y vuelven a empezar)
  jugar_con: { seg: .8, corre: true, juega: true, a: P => { const pz = piezaEn(P); if (pz) { for (let i = 0; i < 14; i++) { const p = CASA.enPlano(0, ...sitioLibre(pz, true)); if (CUERPOS.every(X => X === P || X.area !== P.area || Math.hypot(X.x - p[0], X.y - p[1]) > 30)) return p; } return null; } const Q = cuerpo(P.orden.cosa) || P, [x, y] = P.paseo ||= Q.paseo || (Math.hypot(P.x - 3040, P.y - 170) < 120 ? [3098, 152] : [(P.x + Q.x) / 2, (P.y + Q.y) / 2]);   // (en lo de los Barry, del lado despejado del patio)
    for (let i = 0; i < 12; i++) { const g = (P.vuelta3 = (P.vuelta3 || 0) + .9 + Math.random() * .9), q = [x + Math.cos(g) * (34 + Math.random() * 26), y + Math.sin(g) * (22 + Math.random() * 18)]; if (!CASA.dentro(...CASA.delPlano(...q)) && !COSAS.some(m => m.huella && enHuella(m, ...q, RADIO + 2))) return q; } return null; },
    para: [null, null, null, 'reirse', 'girar_y_girar', 'cantar'] },
};
RONDAS3.jugar_de_visita = RONDAS3.jugar_con;
// (ya llegó, y el reloj está esperando a otro que viene lejos: que no se quede tieso —mira por ahí, se estira; con las manos ocupadas, unos pasos—)
const MIENTRAS = ['seguir_con_la_mirada', 'pensar', 'estirarse', 'seguir_con_la_mirada'];
function mientras3(P){ const o = P.orden, q = qQ(P); if (o?.tipo !== 'va' || !P.hace || P.lejos || !q || (P === JUG && !P.vive) || V.preso(q) || P.g || P.modo !== 'libre' || !quieta3(P)) { if (!P.g) P.quietaDesde = reloj; return; }
  if (reloj - (P.quietaDesde ??= reloj) < 1.5) return; P.quietaDesde = reloj + 3;
  if (!P.carga?.length) return comoSi(P, () => hacerGesto(unoDe(MIENTRAS)));
  const g = Math.random() * 6.28, x = P.x + Math.cos(g) * 22, y = P.y + Math.sin(g) * 22, pz = piezaEn(P); if (pz ? cabeEn(pz, ...CASA.delPlano(x, y)) : !CASA.dentro(...CASA.delPlano(x, y))) comoSi(P, () => irAfuera(x, y, null, () => {})); }
function ronda3(P){ mientras3(P); const o = P.orden, R0 = o?.tipo === 'hace' && P.hace && !P.lejos && RONDAS3[o.verbo], R = R0 && (P !== JUG || P.vive || (R0.juega && V.mandada(qQ(P)))) ? R0 : null, q = R && qQ(P);
  if (!R || !q || V.preso(q)) { if (!R) P.paseo = P.ronda = null; return; }
  if (P.ronda?.n !== P.nOrden) { P.ronda = { n: P.nOrden, t: reloj }; P.paseo = null; }
  if (P.ir || P.sigue || P.modo === 'trans' || P.espera || P.luego || P.despues) { P.ronda.t = reloj; return; }
  if (reloj - P.ronda.t < (R.para && P.g ? Math.max(4, Math.min(8, P.g.C.cuadros.length / P.g.C.fps)) : R.seg)) return;
  const a = R.a(P); if (!a) return; const n = P.nOrden, sigue = f => () => { if (P.nOrden === n) f(); };
  comoSi(P, () => dePie(sigue(() => { yo.apura = !!R.corre; irAfuera(a[0], a[1], a[2] ?? null, sigue(() => { P.ronda.t = reloj; const g = R.para ? unoDe(R.nina && P.av.escala < .9 ? R.nina : R.para) : o.gesto; if (g && GE.GESTOS[g]) hacerGesto(g); })); }))); }
// ---------------------------------------------------------------- ir a buscar, y devolver (en comoSi: «yo» es quien lo hace)
function irSitio3(s, luego){ const pa = s.pie, d = Math.hypot(pa[0] - yo.x, pa[1] - yo.y); if (yo.area === s.area && d < 3) { yo.rumbo = s.rumbo; return luego(); }
  if (s.area !== 'afuera') irPorLaCasa(s.area === 'piso1' ? 1 : 0, CASA.delPlano(...pa), s.rumbo, luego); else irAfuera(pa[0], pa[1], s.rumbo, luego); if (!yo.ir) luego(); }
// (si hay dos: la que está más cerca de donde va a trabajar)
const util3 = (k, toma) => { const [x, y] = toma && yo.orden?.tipo === 'hace' && !PIEZA3(yo.orden.lugar) ? punto3(yo.orden) : [yo.x, yo.y], d = s => Math.hypot(s.en[0] - x, s.en[1] - y), L = SITIOS3.filter(s => s.util && s.k === k).sort((a, b) => d(a) - d(b)); return L.length < 2 ? L[0] : L.find(s => !!s.tomada !== !!toma) || L[0]; }, enSuLugar3 = k => { const s = util3(k, true); return !!s && cuantas3(s) > 0; };
function moverUtil3(k, toma, luego){
  const P = yo, s = util3(k, toma), pasa = () => { s.tomada = toma; P.utiles = toma ? [...(P.utiles || []), k] : P.utiles.filter(x => x !== k); };
  irSitio3(s, () => { if (toma && !enSuLugar3(k)) return luego();   // (alguien se adelantó)
    tomarAhi(s.en, k, !toma, pasa);
    P.sigue = luego; }); }
/* BUSCAR ALGO: va adonde se supone que está. Si está, lo toma; si no, pero anda cerca —o lo tiene ahí mismo, a los pies—, va y lo
   recoge sola; y si no se ve, se pregunta dónde estará, y a buscarlo: quien la maneja. Lo que iba a hacer queda pendiente (P.buscaba),
   y al encontrarlo puede seguir. (Marilla y Matthew saben dónde dejaron sus cosas) */
const CERCA3 = 75, aMano3 = (x, P) => x && x.area === P.area && piezaEn(P)?.id === x.pieza && Math.hypot(x.en[0] - P.x, x.en[1] - P.y) < 45;
const PLURAL = /^(los|las) /, loLa = n => /^(los|las|la) /.exec(n)?.[1] || 'lo', dondeEstara = n => `¿Dónde estar${PLURAL.test(n) ? 'án' : 'á'} ${n}?`;
function buscar3(k, luego){
  const P = yo, s = util3(k, true), x = suelta3(k), n = DM3.NOMBRE_UTIL[k];
  if (P !== JUG) return x ? alzarla3(x, luego) : moverUtil3(k, true, luego);
  if (aMano3(x, P)) return alzarla3(x, luego); if (enSuLugar3(k) && s) return moverUtil3(k, true, luego);
  irSitio3(s, () => { const x = suelta3(k); if (enSuLugar3(k)) return moverUtil3(k, true, luego);
    if (x && x.area === s.area && x.pieza === piezaEn(P)?.id && Math.hypot(x.en[0] - s.en[0], x.en[1] - s.en[1]) < CERCA3) { ui.decir('yo', '¡Ah, ahí está' + (PLURAL.test(n) ? 'n' : '') + '!'); return alzarla3(x, luego); }
    seFue3(k, n, luego, s); }); }
// (no está: mira a un lado y a otro, y se pregunta)
function seFue3(k, n, luego = null, s = null){
  const Q = CUERPOS.find(Q => Q !== JUG && !Q.lejos && Q.utiles?.includes(k) && mismaPieza(Q, JUG) && dista(Q, JUG) < 160); JUG.buscaba = luego && !Q ? { k, luego } : null;
  hacerGesto('buscar_con_la_vista'); ui.decir('yo', Q ? `Ah, ${loLa(n)} tiene ${Q.av.nombre}.` : dondeEstara(n), !Q); }
function alzarla3(x, luego = () => {}){ const P = yo; irSitio3(x, () => { if (!SUELTAS3.includes(x)) return luego(); if (P === JUG && P.buscaba?.k === x.k) P.buscaba = null;
  tomarAhi(x.en, x.k, false, () => { const i = SUELTAS3.indexOf(x); if (i < 0) return; SUELTAS3.splice(i, 1); P.utiles = [...(P.utiles || []), x.k]; }, asa3(x.k)); P.sigue = luego; }); }
// (dejar algo ahí mismo, en el suelo: se queda donde lo dejó. Las de palo quedan tendidas: la mano baja hasta el suelo)
const asa3 = k => D.LARGO_UTIL[k] ? 1.4 : undefined;
function soltar3(P, k){ const a = P.rumbo * Math.PI / 180, s = util3(k, false), pie = [P.x, P.y]; P.utiles = P.utiles.filter(x => x !== k);
  SUELTAS3.push({ k, id: 'suelta@' + k, suelta: true, util: 1, cosa: 'util', area: P.area, pieza: piezaEn(P)?.id, en: [P.x + Math.sin(a) * 12, P.y + Math.cos(a) * 12, 0], pie, rumbo: P.rumbo, dib: { ...s.dib, tirada: true, giro: 90 - P.rumbo + 65 }, alto: Math.min(12, s.alto), ancho: 10 }); }
function dejarAqui3(k){ aDondeCabe(); const P = yo, a = P.rumbo * Math.PI / 180; tomarAhi([P.x + Math.sin(a) * 12, P.y + Math.cos(a) * 12, 0], k, true, () => soltar3(P, k), asa3(k)); }
// (el libro: si lo tiene a la vista lo toma, y sigue)
const conLibro3 = f => { const L = cosa('libro'); if (yo.lleva || L.donde === 'yo' || L.donde === 'otra') return f(); recogerLibro(); yo.sigue = () => yo.lleva === 'libro' && f(); };
// (antes de un gesto: devolver lo que no hace falta, buscar lo que sí —lo que está en su lugar—; sin gesto, devolver todo)
function conUtiles3(ge, f){ limpia3(yo);
  const P = yo, need = (ge && DM3.UTILES[GE.deQue(ge)]) || [], U = P.utiles ||= [], sobra = U.find(k => !need.includes(k)), falta = need.find(k => !U.includes(k) && (P === JUG || enSuLugar3(k) || suelta3(k)));
  if (need.length && P === JUG && P.lleva) return aSuLugar3(() => conUtiles3(ge, f));
  if (sobra) return moverUtil3(sobra, false, () => conUtiles3(ge, f));
  if (falta) return buscar3(falta, () => conUtiles3(ge, f));
  f(); }
// (el libro, al pie del manzano; la botella, a su armario)
function aSuLugar3(luego = () => {}){
  const P = yo, k = P.lleva; if (k === 'libro') { const L = cosa('libro'); return irAfuera(46, -144, 180, () => { P.cosaGesto = 'libro'; alMedio('dejar', .5, () => { Object.assign(L, { en: [46, -158, 0], giro: 18, donde: 'suelo' }); P.lleva = null; }); hacerGesto('dejar'); P.sigue = luego; }); }
  const m = MUEBLES_CASA.find(m => m.puertas), s = junto3(m); irPorLaCasa(m.piso, s.q, s.rumbo, () => { const n = GE.GESTOS.sacar_de_la_alacena ? 'sacar_de_la_alacena' : 'dejar'; yo.cosaGesto = 'botella'; alMedio(n, .55, () => { Object.assign(BOTELLA, { donde: 'armario', m: null, area: null }); delete m.botella; P.lleva = null; }); hacerGesto(n); P.sigue = luego; }); }
const NOMBRE_LUGAR3 = { libro: 'al pie del manzano', botella: 'en el armario', baldes: 'en su clavo', banquito: 'junto al poste', escoba: 'en su rincón', regadera: 'en la huerta', hacha: 'junto al tronco', azada: 'en la huerta', horqueta: 'en la cerca', martillo: 'en el poste' };
// (pasarle algo a alguien que lo recibe: los dos, de frente, y la cosa cambia de manos a la mitad)
function darse3(P, o, vale){
  const Q = CUERPOS.find(X => X !== P && qQ(X) && V.estado(qQ(X))?.verbo === 'recibir'); if (!Q) { P.hace = true; return; } Q.recibe = o.cosa;
  const va = vale(() => { if (P.modo === 'trans' || Q.modo === 'trans' || Q.sigue) { P.espera = va; return; } P.cosaGesto = nombreMano3(o.cosa); P.hace = Q.hace = true; caraACara(P, Q, 'entregar', () => { P.mitad = Q.mitad = true; }); }); alLado(P, Q, va); }

// ---------------------------------------------------------------- dibujarlas, y tocarlas
GANCHO.cosas3 = () => [...SITIOS3, ...SUELTAS3].filter(s => !s.sin && s.area === yo.area && (s.suelta ? piezaEn(yo)?.id === s.pieza : !s.pl || piezaEn(yo)?.id === 'cocina') && ((s.n = cuantas3(s)) > 0 || s.queda)).map(s => { s.ob = { cosa: s.k, en: s.en, ...s.dib, ...(s.queda ? { con: s.n > 0 } : {}), ...(s.k === 'lena' ? { quedan: Math.min(3, s.n) } : {}) }; return s; });
const EMOJI_U = { baldes: '🪣', banquito: '🪑', escoba: '🧹', regadera: '🚿', hacha: '🪓', azada: '⛏', horqueta: '🌾', martillo: '🔨', maiz: '🌽', leche: '🥛', lena: '🪵', ropa_sucia: '🧺', ropa_limpia: '🧺' };
const TITULO_U = { baldes: 'Los baldes', leche: 'La leche', lena: 'La leña', ropa_sucia: 'La ropa sucia', ropa_limpia: 'La ropa limpia' };
const mayus = t => t[0].toUpperCase() + t.slice(1), tituloUtil = k => `${EMOJI_U[k] || '📦'} ${TITULO_U[k] || mayus(DM3.NOMBRE_UTIL[k] || V.titulo(k))}`;
const trabajar3 = (id, n) => sola3(() => conUtiles3(n, () => id ? conCosa(cosa(id), n) : hacerGesto(n)));
// (ahí —donde está quien elige; o, desde el menú de una cosa, a su lado—: va si no está, y vuelve si tuvo que ir por algo)
const aqui3 = (n, r) => { const x = yo.x, y = yo.y, a = yo.area, ru = r ?? yo.rumbo; return sola3(() => { conUtiles3(n, () => Math.hypot(yo.x - x, yo.y - y) < 6 && yo.area === a ? (yo.rumbo = ru, hacerGesto(n)) : a === 'afuera' ? irAfuera(x, y, ru, () => hacerGesto(n)) : irPorLaCasa(a === 'piso1' ? 1 : 0, CASA.delPlano(x, y), ru, () => hacerGesto(n))); }); };
const llevarla3 = k => [`✋ tomar ${DM3.NOMBRE_UTIL[k]}`, alzada(() => buscar3(k, () => {}))];
function opsUtil3(s){
  const k = s.k, casa = s.l === 'cocina';
  if (s.suelta) { const B = JUG.buscaba?.k === k && JUG.buscaba.luego; return [...(B ? [['✋ tomar' + loLa(DM3.NOMBRE_UTIL[k]) + ', y seguir con lo que iba a hacer', alzada(() => alzarla3(s, B))]] : []), [`✋ tomar ${DM3.NOMBRE_UTIL[k]}`, alzada(() => alzarla3(s))], ['📦 guardar en su lugar', alzada(() => alzarla3(s, () => conUtiles3(null, () => {})))]]; }
  if (k === 'baldes') return casa ? quehacer3('colgar_los_baldes') : [...opsVaca3(), llevarla3(k)];
  if (k === 'banquito') return [...opsVaca3(), llevarla3(k)];
  if (k === 'escoba') return [['🧹 barrer la cocina', alzada(() => conUtiles3('barrer', () => irPorLaCasa(0, sitioLibre(PIEZA3('cocina')), null, () => hacerGesto('barrer'))))], llevarla3(k)];
  if (k === 'regadera') return [['🚿 regar los canteros', alzada(() => conUtiles3('regar', () => irAfuera(...AFUERA3.huerta, () => hacerGesto('regar'))))], ...quehacer3('regar_huerta'), llevarla3(k)];
  if (k === 'azada') return [['⛏ trabajar la tierra', alzada(() => conUtiles3('azadonar', () => irAfuera(...AFUERA3.huerta, () => hacerGesto('azadonar'))))], llevarla3(k)];
  if (k === 'hacha') return [['🪓 partir leña', trabajar3('tocon', 'hachar')], llevarla3(k)];
  if (k === 'horqueta') return [['🌾 darle heno a la vaca', alzada(() => conUtiles3('dar_de_comer', () => irAfuera(...AFUERA3.heno, () => hacerGesto('dar_de_comer'))))], llevarla3(k)];
  if (k === 'maiz') return [['🌽 echarles maíz a las gallinas', () => echarMaiz3()], ...(s.n > 0 ? [llevarla3(k)] : [])];
  if (k === 'martillo') return [['🔨 clavar una tabla', alzada(() => conUtiles3('clavar', () => irAfuera(...AFUERA3.cerca, () => hacerGesto('clavar'))))], llevarla3(k)];
  if (k === 'leche') return quehacer3('colar_la_leche'); if (k === 'lena') return [...quehacer3('avivar_el_fuego'), ...quehacer3('entrar_lena')];
  if (k === 'ropa_sucia') return casa ? quehacer3('lavar_la_ropa') : quehacer3('lavar_ropa'); return casa ? quehacer3('planchar') : quehacer3('entrar_la_ropa'); }
// (ordeñar: el lenguaje lo hace de verdad —con los baldes, y queda la leche—; si no se puede, por qué, y cómo se arregla)
function opsVaca3(){ const L = quehacer3('ordeñar'), q = qQ(JUG); if (L.length) return L; const c = new Set(V.carga(q).map(x => x[0]));
  return c.has('leche') ? quehacer3('dejar_la_leche') : c.has('baldes') ? opsCarga3().slice(0, 1) : (V.cosas('corral').baldes || 0) < 1 ? [['🥛 Ordeñar la vaca', alzada(() => sinBaldes3())], ...quehacer3('colgar_los_baldes')] : []; }
// (los baldes no están: va a su clavo, y se lo pregunta; hay que encontrarlos —en la cocina, casi siempre— y colgarlos)
const sinBaldes3 = () => { const s = util3('baldes', true); irSitio3(s, () => seFue3('baldes', DM3.NOMBRE_UTIL.baldes)); };
// (lo que lleva: a su lugar)
function opsCarga3(){ const q = qQ(JUG), L = V.carga(q).flatMap(([k, n]) => k === 'leche' ? quehacer3('dejar_la_leche') : [[`📦 guardar ${V.titulo(k)} en su lugar`, () => pedir3('guardar', [q, k, n, V.casaDe(k)])]]);
  if (JUG.utiles?.length) L.push([`📦 devolver ${JUG.utiles.map(k => DM3.NOMBRE_UTIL[k]).join(' y ')} a su lugar`, alzada(() => conUtiles3(null, () => {}))], ...JUG.utiles.map(k => [`⬇ dejar ${DM3.NOMBRE_UTIL[k]} aquí`, alzada(() => dejarAqui3(k))]));
  if (JUG.lleva) L.push([`📦 guardar ${NOMBRES[JUG.lleva]} ${NOMBRE_LUGAR3[JUG.lleva]}`, alzada(() => aSuLugar3())]); return L; }

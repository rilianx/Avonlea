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
  { k: 'baldes', l: 'corral', en: [-100, .5, 7.5], pie: [-100, -11], rumbo: 0, alto: 14, ancho: 9, util: 1 },
  { k: 'banquito', l: 'corral', en: [-76, -1, 0], pie: [-76, -13], rumbo: 0, dib: { a: 3.6, b: 3.6, alto: 8 }, alto: 11, ancho: 6, util: 1 },
  { k: 'horqueta', en: [-164, -3, 0], pie: [-162, -14], rumbo: 0, dib: { giro: 0, apoya: 5, ladea: 2 }, alto: 30, ancho: 5, util: 1 },
  { k: 'martillo', en: [-139.5, 4, 20.2], pie: [-139.5, -8], rumbo: 0, alto: 5, ancho: 5, util: 1 },
  { k: 'regadera', l: 'huerta', en: [-152, -30, 0], pie: [-141, -32], rumbo: 270, alto: 12, ancho: 7, util: 1 },
  { k: 'azada', en: [-152, -104, 0], pie: [-141, -104], rumbo: 270, dib: { giro: 0, apoya: 2, ladea: 1.5 }, alto: 30, ancho: 5, util: 1 },
  { k: 'azada', id: 'azada@campo', en: [262, -106, 0], pie: [252, -112], rumbo: 60, dib: { giro: 0, apoya: 2, ladea: 1.5 }, alto: 30, ancho: 5, util: 1 },   // (la del campo: cada quien usa la que tiene más cerca)
  { k: 'hacha', en: [181, 114, 0], pie: [172, 108], rumbo: 55, dib: { giro: 0, apoya: 5, ladea: 6 }, alto: 18, ancho: 7, util: 1 },
  { k: 'lena', l: 'granero', en: [190, 139, 0], pie: [176, 143], rumbo: 95, sin: 1 },
  { k: 'huevos', l: 'gallinero', en: [-195, 105, 0], pie: [-190, 98], rumbo: 320, sin: 1 },
  { k: 'ropa_sucia', l: 'tejas_verdes', en: [-52, 150, 0], pie: [-46, 139], rumbo: 330, alto: 12, ancho: 9 },
  { k: 'ropa_limpia', l: 'tejas_verdes', en: [-92, 150, 0], pie: [-98, 139], rumbo: 30, alto: 12, ancho: 9 },
  // (en la cocina, en el plano de la casa)
  { k: 'escoba', l: 'cocina', pl: [108, 181], de: [117, 190], dib: { giro: 0, apoya: 3, ladea: -2 }, alto: 30, ancho: 6, util: 1 },
  { k: 'baldes', l: 'cocina', pl: [106, 246], de: [119, 249], dib: { giro: 90 }, alto: 11, ancho: 9 },
  { k: 'leche', l: 'cocina', pl: [186, 173], de: [186, 186], alto: 11, ancho: 9 },
  { k: 'lena', l: 'cocina', pl: [129, 175], de: [129, 188], dib: { cosa: 'leña' }, alto: 9, ancho: 8 },
  { k: 'ropa_sucia', l: 'cocina', pl: [208, 198], de: [196, 198], alto: 12, ancho: 9 },
  { k: 'ropa_limpia', l: 'cocina', pl: [208, 213], de: [195, 211], alto: 12, ancho: 9 },
];
for (const s of SITIOS3) { s.id ||= s.k + '@' + (s.l || 'afuera'); s.area = s.pl ? 'piso0' : 'afuera'; s.cosa = 'util'; if (s.pl) { const q = CASA.enPlano(0, ...s.pl); s.pie = CASA.enPlano(0, ...s.de); s.en = [q[0], q[1], 0]; s.rumbo = rumboA({ x: s.pie[0], y: s.pie[1] }, { x: q[0], y: q[1] }); } }
const nombreMano3 = x => x === 'huevos' ? 'cesta' : DM3.MANO[x] || (UTIL3(x) ? x : 'cesta');
const zonaDe3 = l => GEOGRAFIA.lugares[l]?.zona || l;
const sitioDe3 = (k, l) => SITIOS3.find(s => s.k === k && s.l === zonaDe3(l));
// (a mitad de tomar o de dejar algo, la cosa ya cambió de manos; el lógico lo anota al terminar)
const pasa3 = (P, v, k) => P.mitad && P.orden?.tipo === 'hace' && P.orden.verbo === v && (!k || P.orden.cosa === k);
const cuantas3 = s => { if (!s.l) return s.tomada ? 0 : 1; if (s.util && CUERPOS.some(P => P.utiles?.includes(s.k))) return 0;
  let n = V.cosas(s.l)[s.k] || 0; for (const P of CUERPOS) if (P.orden && zonaDe3(P.orden.lugar) === s.l) { if (pasa3(P, 'tomar', s.k)) n = 0; if (pasa3(P, 'poner', s.k)) n = Math.max(n, 1); } return n; };
// (lo que alguien lleva: los utensilios, y su carga)
function carga3(P){ const q = P === JUG || qDe(P) !== qQ(JUG) ? qQ(P) : null; let L = q ? V.carga(q).map(x => x[0]) : []; const o = P.orden;
  if (P.mitad && o?.tipo === 'hace') { if (o.verbo === 'tomar' && o.cosa && !L.includes(o.cosa)) L.push(o.cosa); if (/^(poner|entregar|regalar)$/.test(o.verbo)) L = L.filter(x => x !== o.cosa); if (o.verbo === 'recibir' && P.recibe && !L.includes(P.recibe)) L.push(P.recibe); }
  return [...(P.utiles || []), ...L].map(nombreMano3); }
const POR_MITADES = /^(tomar|poner|entregar|regalar|recibir)$/;
const limpia3 = P => { if (P.utiles?.includes('baldes') && (V.cosas('corral').baldes || 0) < 1) P.utiles = P.utiles.filter(k => k !== 'baldes'); };   // (los que ordeñó llenos ya son la leche)
function llevan3(){ for (const s of SITIOS3) if (s.tomada && !CUERPOS.some(P => P.utiles?.includes(s.k))) s.tomada = false;
  for (const P of CUERPOS) { const o = P.orden;
    if (o?.tipo === 'hace' && P.hace && !P.mitad && POR_MITADES.test(o.verbo)) { if (P.modo === 'gesto' && /^(recoger|dejar|entregar|recibir)$/.test(P.g.nombre)) { P.gesticula = true; if (P.g.t >= P.g.C.cuadros.length / P.g.C.fps * .52) P.mitad = true; } else if (P.gesticula || (quieta3(P) && reloj - P.t0 > 3)) P.mitad = true; }
    limpia3(P);
    P.carga = carga3(P);
    if (P.sigue && P.modo === 'libre' && !P.ir && !P.medio) { const f = P.sigue; P.sigue = null; comoSi(P, f); } } }
// ---------------------------------------------------------------- ir a buscar, y devolver (en comoSi: «yo» es quien lo hace)
function irSitio3(s, luego){ const pa = s.pie, d = Math.hypot(pa[0] - yo.x, pa[1] - yo.y); if (yo.area === s.area && d < 3) { yo.rumbo = s.rumbo; return luego(); }
  if (s.pl) irPorLaCasa(0, CASA.delPlano(...pa), s.rumbo, luego); else irAfuera(pa[0], pa[1], s.rumbo, luego); if (!yo.ir) luego(); }
// (si hay dos: la que está más cerca de donde va a trabajar)
const util3 = (k, toma) => { const [x, y] = toma && yo.orden?.tipo === 'hace' && !PIEZA3(yo.orden.lugar) ? punto3(yo.orden) : [yo.x, yo.y], d = s => Math.hypot(s.en[0] - x, s.en[1] - y), L = SITIOS3.filter(s => s.util && s.k === k).sort((a, b) => d(a) - d(b)); return L.length < 2 ? L[0] : L.find(s => !!s.tomada !== !!toma) || L[0]; }, enSuLugar3 = k => { const s = util3(k, true); return !!s && cuantas3(s) > 0; };
const BAJOS3 = new Set(['banquito', 'regadera']);
function moverUtil3(k, toma, luego){
  const P = yo, s = util3(k, toma), pasa = () => { s.tomada = toma; P.utiles = toma ? [...(P.utiles || []), k] : P.utiles.filter(x => x !== k); };
  irSitio3(s, () => { if (toma && !enSuLugar3(k)) return luego();   // (alguien se adelantó)
    if (BAJOS3.has(k)) { const g = toma ? 'recoger' : 'dejar'; yo.cosaGesto = k; alMedio(g, .5, pasa); hacerGesto(g); } else { alMedio('tomar de la mesa', .55, pasa); accion('tomar de la mesa'); }
    P.sigue = luego; }); }
// (antes de un gesto: devolver lo que no hace falta, buscar lo que sí —lo que está en su lugar—; sin gesto, devolver todo)
function conUtiles3(ge, f){ limpia3(yo);
  const P = yo, need = (ge && DM3.UTILES[GE.deQue(ge)]) || [], U = P.utiles ||= [], sobra = U.find(k => !need.includes(k)), falta = need.find(k => !U.includes(k) && enSuLugar3(k));
  if (need.length && P === JUG && P.lleva) return aSuLugar3(() => conUtiles3(ge, f));
  if (sobra) return moverUtil3(sobra, false, () => conUtiles3(ge, f));
  if (falta) return moverUtil3(falta, true, () => conUtiles3(ge, f));
  f(); }
// (el libro, a la mesa del patio; la botella, a su armario)
function aSuLugar3(luego = () => {}){
  const P = yo, k = P.lleva; if (k === 'libro') { const me = cosa('mesa'), L = cosa('libro'), s = delanteDe(me, 9, 75); return irAfuera(s.p[0], s.p[1], s.rumbo, () => { alMedio('tomar de la mesa', .6, () => { Object.assign(L, { en: [9, 75, 25.2], giro: 18, donde: 'mesa' }); P.lleva = null; }); accion('tomar de la mesa'); P.sigue = luego; }, me); }
  const m = MUEBLES_CASA.find(m => m.puertas), s = junto3(m); irPorLaCasa(m.piso, s.q, s.rumbo, () => { const n = GE.GESTOS.sacar_de_la_alacena ? 'sacar_de_la_alacena' : 'dejar'; yo.cosaGesto = 'botella'; alMedio(n, .55, () => { Object.assign(BOTELLA, { donde: 'armario', m: null, area: null }); delete m.botella; P.lleva = null; }); hacerGesto(n); P.sigue = luego; }); }
const NOMBRE_LUGAR3 = { libro: 'en la mesa del patio', botella: 'en el armario', baldes: 'en su clavo', banquito: 'junto al poste', escoba: 'en su rincón', regadera: 'en la huerta', hacha: 'junto al tronco', azada: 'en la huerta', horqueta: 'en la cerca', martillo: 'en el poste' };
// (pasarle algo a alguien que lo recibe: los dos, de frente, y la cosa cambia de manos a la mitad)
function darse3(P, o, vale){
  const Q = CUERPOS.find(X => X !== P && qQ(X) && V.estado(qQ(X))?.verbo === 'recibir'); if (!Q) { P.hace = true; return; } Q.recibe = o.cosa;
  const va = vale(() => { if (P.modo === 'trans' || Q.modo === 'trans' || Q.sigue) { P.espera = va; return; } P.cosaGesto = nombreMano3(o.cosa); P.hace = Q.hace = true; caraACara(P, Q, 'entregar'); }); alLado(P, Q, va); }

// ---------------------------------------------------------------- dibujarlas, y tocarlas
GANCHO.cosas3 = () => SITIOS3.filter(s => !s.sin && s.area === yo.area && (!s.pl || piezaEn(yo)?.id === 'cocina') && (s.n = cuantas3(s)) > 0).map(s => { s.ob = { cosa: s.k, en: s.en, ...s.dib, ...(s.k === 'lena' ? { quedan: Math.min(3, s.n) } : {}) }; return s; });
const EMOJI_U = { baldes: '🪣', banquito: '🪑', escoba: '🧹', regadera: '🚿', hacha: '🪓', azada: '⛏', horqueta: '🌾', martillo: '🔨', leche: '🥛', lena: '🪵', ropa_sucia: '🧺', ropa_limpia: '🧺' };
const TITULO_U = { baldes: 'Los baldes', leche: 'La leche', lena: 'La leña', ropa_sucia: 'La ropa sucia', ropa_limpia: 'La ropa limpia' };
const mayus = t => t[0].toUpperCase() + t.slice(1), tituloUtil = k => `${EMOJI_U[k] || '📦'} ${TITULO_U[k] || mayus(DM3.NOMBRE_UTIL[k] || V.titulo(k))}`;
const trabajar3 = (id, n) => alzada(() => conUtiles3(n, () => id ? conCosa(cosa(id), n) : hacerGesto(n)));
// (y volver adonde estaba, si tuvo que ir por algo)
const aqui3 = (n, r) => alzada(() => { const x = yo.x, y = yo.y, a = yo.area, ru = r ?? yo.rumbo; conUtiles3(n, () => Math.hypot(yo.x - x, yo.y - y) < 6 && yo.area === a ? (yo.rumbo = ru, hacerGesto(n)) : a === 'afuera' ? irAfuera(x, y, ru, () => hacerGesto(n)) : irPorLaCasa(a === 'piso1' ? 1 : 0, CASA.delPlano(x, y), ru, () => hacerGesto(n))); });
const llevarla3 = k => [`✋ tomar ${DM3.NOMBRE_UTIL[k]}`, alzada(() => moverUtil3(k, true, () => {}))];
function opsUtil3(s){
  const k = s.k, casa = s.l === 'cocina';
  if (k === 'baldes') return casa ? quehacer3('colgar_los_baldes') : [...opsVaca3(), llevarla3(k)];
  if (k === 'banquito') return [...opsVaca3(), llevarla3(k)];
  if (k === 'escoba') return [['🧹 barrer la cocina', alzada(() => conUtiles3('barrer', () => irPorLaCasa(0, sitioLibre(PIEZA3('cocina')), null, () => hacerGesto('barrer'))))], llevarla3(k)];
  if (k === 'regadera') return [['🚿 regar los canteros', alzada(() => conUtiles3('regar', () => irAfuera(...AFUERA3.huerta, () => hacerGesto('regar'))))], ...quehacer3('regar_huerta'), llevarla3(k)];
  if (k === 'azada') return [['⛏ trabajar la tierra', alzada(() => conUtiles3('azadonar', () => irAfuera(...AFUERA3.huerta, () => hacerGesto('azadonar'))))], llevarla3(k)];
  if (k === 'hacha') return [['🪓 partir leña', trabajar3('tocon', 'hachar')], llevarla3(k)];
  if (k === 'horqueta') return [['🌾 darle heno a la vaca', alzada(() => conUtiles3('dar_de_comer', () => irAfuera(-182, 40, 60, () => hacerGesto('dar_de_comer'))))], llevarla3(k)];
  if (k === 'martillo') return [['🔨 clavar una tabla', alzada(() => conUtiles3('clavar', () => irAfuera(...AFUERA3.cerca, () => hacerGesto('clavar'))))], llevarla3(k)];
  if (k === 'leche') return quehacer3('colar_la_leche'); if (k === 'lena') return [...quehacer3('avivar_el_fuego'), ...quehacer3('entrar_lena')];
  if (k === 'ropa_sucia') return casa ? quehacer3('lavar_la_ropa') : quehacer3('lavar_ropa'); return casa ? quehacer3('planchar') : quehacer3('entrar_la_ropa'); }
// (ordeñar: el lenguaje lo hace de verdad —con los baldes, y queda la leche—; si no se puede, por qué, y cómo se arregla)
function opsVaca3(){ const L = quehacer3('ordeñar'), q = qQ(JUG); if (L.length) return L; const c = new Set(V.carga(q).map(x => x[0]));
  return c.has('leche') ? quehacer3('dejar_la_leche') : c.has('baldes') ? opsCarga3().slice(0, 1) : quehacer3('colgar_los_baldes').map(([t, f]) => [t + ' (sin ellos no se ordeña)', f]); }
// (lo que lleva: a su lugar)
function opsCarga3(){ const q = qQ(JUG), L = V.carga(q).flatMap(([k, n]) => k === 'leche' ? quehacer3('dejar_la_leche') : [[`📦 guardar ${V.titulo(k)} en su lugar`, () => pedir3('guardar', [q, k, n, V.casaDe(k)])]]);
  if (JUG.utiles?.length) L.push([`📦 devolver ${JUG.utiles.map(k => DM3.NOMBRE_UTIL[k]).join(' y ')} a su lugar`, alzada(() => conUtiles3(null, () => {}))]);
  if (JUG.lleva) L.push([`📦 guardar ${NOMBRES[JUG.lleva]} ${NOMBRE_LUGAR3[JUG.lleva]}`, alzada(() => aSuLugar3())]); return L; }

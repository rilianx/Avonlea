/* CADA COSA EN SU LUGAR (el playground en la vista del juego: jugar.html, antes de vivos.js; en el 3D, lo mismo está en
   tools/cuerpo/lugares3d.js).
   - Las cosas de trabajo tienen un sitio, y ahí se ven: los baldes en el clavo de la cerca, el banquito al lado del
     poste, la escoba en el rincón de la cocina… Cuántas hay lo dice el mundo lógico (V.cosas); aquí, dónde quedan.
   - Quien las necesita, las va a buscar primero (conUtiles2; qué usa cada gesto: UTILES, en gestos.js), trabaja, y las
     devuelve antes de ponerse a otra cosa. Vale igual para Ana, para Marilla y para Matthew.
   - Lo que alguien lleva —la leche, la leña, la ropa— se ve en sus manos mientras lo lleva (V.carga). */
'use strict';
const DM2 = GE.DEL_MOTOR, KC = CORRAL.y + CORRAL.h, B0 = O.BEDS[0], BN = O.BEDS[O.BEDS.length - 1];
// (k: qué; l: el lugar del lógico; x, y: dónde está en el suelo —sube: cuánto más arriba cuelga—; pie: dónde se para quien lo toma, y hacia dónde mira; util: su lugar de siempre)
const SITIOS2 = [
  { k: 'baldes', l: 'corral', x: CORRAL.x + CORRAL.w * .76, y: KC + 2, sube: 7, pie: [0, 13, 0], alto: 20, ancho: 13, util: 1 },
  { k: 'banquito', l: 'corral', x: CORRAL.x + CORRAL.w * .92, y: KC + 5, pie: [0, 12, 0], dib: { a: 3.6, b: 3.6, alto: 5.2 }, alto: 12, ancho: 9, util: 1 },
  { k: 'horqueta', x: CORRAL.x + CORRAL.w * .08, y: KC + 4, pie: [4, 12, 0], dib: { giro: 0, apoya: 3, ladea: 2 }, alto: 34, ancho: 7, util: 1 },
  { k: 'martillo', x: CORRAL.x + CORRAL.w * .24, y: KC + 2, sube: 11, pie: [0, 13, 0], alto: 20, ancho: 7, util: 1 },
  { k: 'regadera', l: 'huerta', x: B0.x - 30, y: B0.y + 14, pie: [0, 10, 0], alto: 14, ancho: 9, util: 1 },
  { k: 'azada', x: BN.x + 30, y: BN.y + 12, pie: [3, 10, 0], dib: { giro: 0, apoya: 2, ladea: 2 }, alto: 34, ancho: 7, util: 1 },
  { k: 'hacha', x: BARN.x + 142, y: BARN.y + 48, pie: [-6, 11, 20], dib: { giro: 0, apoya: 5, ladea: 6 }, alto: 20, ancho: 9, util: 1 },
  { k: 'maiz', x: BARN.x + 62, y: BARN.y + 7, pie: [-5, 14, 0], alto: 18, ancho: 14, util: 1, queda: 1 },   // (su saco se queda; el balde va y vuelve)
  { k: 'lena', l: 'granero', x: BARN.x + 118, y: BARN.y + 48, pie: [0, 12, 0], sin: 1 },
  { k: 'huevos', l: 'gallinero', x: GALLINAS[2].x, y: GALLINAS[2].y - 34, pie: [0, 10, 0], sin: 1 },
  { k: 'ropa_sucia', l: 'tejas_verdes', x: GG.x + 124, y: GG.y + 46, pie: [0, 11, 0], alto: 14, ancho: 10 },
  { k: 'ropa_limpia', l: 'tejas_verdes', x: GG.x + 146, y: GG.y + 46, pie: [0, 11, 0], alto: 14, ancho: 10 },
  { k: 'escoba', l: 'cocina', x: 57, y: 86, pie: [-4, 12, 10], dib: { giro: 0, apoya: 3, ladea: 2 }, alto: 34, ancho: 7, util: 1 },
  { k: 'baldes', l: 'cocina', x: 17, y: 145, pie: [15, 2, 275], alto: 13, ancho: 12 },
  { k: 'leche', l: 'cocina', x: 177, y: 88, pie: [0, 12, 0], alto: 13, ancho: 12 },
  { k: 'huevos', l: 'cocina', x: 193, y: 98, pie: [-8, 9, 30], alto: 9, ancho: 9 },
  { k: 'lena', l: 'cocina', x: 103, y: 87, pie: [0, 12, 0], dib: { cosa: 'leña' }, alto: 11, ancho: 10 },
  { k: 'ropa_sucia', l: 'cocina', x: 205, y: 116, pie: [-14, 5, 80], alto: 14, ancho: 10 },
  { k: 'ropa_limpia', l: 'cocina', x: 16, y: 184, pie: [15, 1, 275], alto: 14, ancho: 10 },
];
for (const s of SITIOS2) { s.id = s.k + '@' + (s.l || 'afuera'); s.pz = PIEZAS[s.l] && s.l !== 'afuera' ? s.l : 'afuera'; }
const NOMBRE_UTIL2 = DM2.NOMBRE_UTIL, nombreMano2 = x => x === 'huevos' ? 'cesta_huevos' : DM2.MANO[x] || (NOMBRE_UTIL2[x] ? x : 'cesta');
const DEL_LENGUAJE = new Set(['ana', 'diana', 'marilla', 'matthew']);
// (quien no es de Tejas Verdes hace los quehaceres en el lugar de Ana, si ella no está)
const qQ = P => DEL_LENGUAJE.has(P.q) ? P.q : P === YO && !GENTE.some(o => o.q === 'ana') ? 'ana' : null;
const zonaDe2 = l => GEOGRAFIA.lugares[l]?.zona || l, sitioDe2 = (k, l) => SITIOS2.find(s => s.k === k && s.l === zonaDe2(l));
const pasa2 = (P, v, k) => P.mitad && P.orden?.tipo === 'hace' && P.orden.verbo === v && P.orden.cosa === k;   // (a mitad de tomar o de dejar algo, ya cambió de manos; el lógico lo anota al terminar)
// (lo que quedó tirado por ahí, fuera de su lugar: un sitio más, donde esté)
const SUELTAS2 = [], suelta2 = k => SUELTAS2.find(s => s.k === k);
// (hay una sola cesta para los huevos, un canasto para cada ropa y un par de baldes: si alguien los trae, no hay otros iguales esperando)
const DE_A_UNA = new Set(['huevos', 'leche', 'ropa_sucia', 'ropa_limpia']);
const cuantas2 = s => { if (s.suelta) return 1; if (s.util && suelta2(s.k)) return 0; if (s.util && GENTE.some(P => P.utiles?.includes(s.k))) return 0; if (!s.l) return 1;
  if (DE_A_UNA.has(s.k) && GENTE.some(P => pasa2(P, 'tomar', s.k) || (qQ(P) && !pasa2(P, 'poner', s.k) && V.carga(qQ(P)).some(x => x[0] === s.k)))) return 0;
  let n = V.cosas(s.l)[s.k] || 0; for (const P of GENTE) if (P.orden && zonaDe2(P.orden.lugar) === s.l) { if (pasa2(P, 'tomar', s.k)) n = 0; if (pasa2(P, 'poner', s.k)) n = Math.max(n, 1); } return n; };
function carga2(P){ const q = qQ(P); let L = q ? V.carga(q).map(x => x[0]) : []; const o = P.orden;
  if (P.mitad && o?.tipo === 'hace') { if (o.verbo === 'tomar' && o.cosa && !L.includes(o.cosa)) L.push(o.cosa); if (/^(poner|entregar|regalar)$/.test(o.verbo)) L = L.filter(x => x !== o.cosa); if (o.verbo === 'recibir' && P.recibe && !L.includes(P.recibe)) L.push(P.recibe); }
  return [...(P.utiles || []), ...L].map(nombreMano2); }
const POR_MITADES = /^(tomar|poner|entregar|regalar|recibir)$/;
const limpia2 = P => { if (P.utiles?.includes('baldes') && (V.cosas('corral').baldes || 0) < 1) P.utiles = P.utiles.filter(k => k !== 'baldes'); };   // (los que ordeñó llenos ya son la leche)
const llevan2 = () => { const ib = SUELTAS2.findIndex(s => s.k === 'baldes'); if (ib >= 0 && (V.cosas('corral').baldes || 0) < 1) SUELTAS2.splice(ib, 1); for (const P of GENTE) { limpia2(P); P.carga = carga2(P); ronda2(P); }
  const M = ESTADO_PIEZAS.mesa.cocina ||= [], i = M.findIndex(c => c.mundo), hay = (V.cosas('cocina').flores || 0) > 0 || GENTE.some(P => P.mitad && P.orden?.verbo === 'poner' && P.orden.cosa === 'flores'); if (hay && i < 0) M.push({ k: 'flores', p: [15, 4], mundo: true }); else if (!hay && i >= 0) M.splice(i, 1); };   // (el florero, en la mesa)
/* LO QUE SE HACE ANDANDO (postura: 'caminando', en el lenguaje), como en 3D: cada tanto (seg), unos pasos hasta otro sitio de por
   ahí, y sigue con lo mismo; sin gesto propio, en cada parada hace alguna cosa de `para` */
const unoDe = L => L[Math.floor(Math.random() * L.length)], cantero2 = () => { const b = unoDe(O.BEDS); return [b.x, b.y + 23, 0]; };
const RONDAS2 = {
  barrer: { seg: 12, a: P => unoDe(PIEZAS[P.pieza].libres) }, regar: { seg: 10, a: cantero2 },
  trabajar_el_campo: { seg: 14, a: P => [P.paseo[0] + Math.random() * 90 - 45, P.paseo[1] + Math.random() * 50 - 25, 90] },
  jugar_en_la_huerta: { seg: 2.5, a: cantero2, para: ['oler_una_flor', 'mirar_hormigas', 'besar_un_brote', 'admirar', 'cantar', 'girar_y_girar', 'seguir_con_la_mirada'] },
  pasear: { seg: 3, a: P => [P.paseo[0] + Math.random() * 130 - 65, P.paseo[1] + Math.random() * 90 - 45], para: [null, null, 'pensar', 'estirarse'], nina: [null, 'escuchar_el_bosque', 'sentir_el_viento', 'admirar'] },
};
// (ya llegó, y el reloj está esperando a otro que viene lejos: que no se quede tieso —mira por ahí, se estira; con las manos ocupadas, unos pasos—)
const MIENTRAS = ['seguir_con_la_mirada', 'pensar', 'estirarse', 'seguir_con_la_mirada'];
function mientras2(P){ const o = P.orden, q = qQ(P); if (o?.tipo !== 'va' || P.lejos || !q || (P === YO && !P.vive) || V.preso(q) || P.g || P.clip || P.post || !quietaV(P)) { if (!P.g) P.quietaDesde = reloj; return; }
  if (reloj - (P.quietaDesde ??= reloj) < 1.5) return; P.quietaDesde = reloj + 3;
  if (!P.carga?.length) return hacer(P, unoDe(MIENTRAS)); const [x, y] = libreCerca(P.pieza, P.x + rnd(-26, 26), P.y + rnd(-18, 18)); ir(P, x, y); }
function ronda2(P){ mientras2(P); const o = P.orden, R = o?.tipo === 'hace' && P.hace && !P.lejos && (P !== YO || P.vive) && RONDAS2[o.verbo], q = R && qQ(P);
  if (!R || !q || V.preso(q)) { if (!R) P.paseo = P.ronda = null; return; }
  if (P.ronda?.n !== P.nOrden) { P.ronda = { n: P.nOrden, t: reloj }; P.paseo = [P.x, P.y]; }
  if (!quietaV(P)) { P.ronda.t = reloj; return; }
  if (reloj - P.ronda.t < (R.para && P.g ? Math.max(4, Math.min(8, P.g.C.cuadros.length / P.g.C.fps)) : R.seg)) return;
  const [x, y, r] = R.a(P), [u, v] = libreCerca(P.pieza, x, y), n = P.nOrden, sigue = () => { if (P.nOrden !== n) return; P.ronda.t = reloj; if (r != null) P.ang = r; const g = R.para ? unoDe(R.nina && NINAS.has(P.q) ? R.nina : R.para) : o.gesto; if (!g || !GE.GESTOS[g]) return; if (GE.GESTOS[g].postura === 'agachada') ponerPostura(P, 'agachada', () => gesto(P, g)); else hacer(P, g); };
  cortar(P); P.ronda.t = reloj; const va = () => { if (P.nOrden === n) ir(P, u, v, sigue); }; if (P.post) ponerPostura(P, null, va); else va(); }
// ---------------------------------------------------------------- ir a buscar, y devolver
function irSitio2(P, s, luego){ irAPieza(P, s.pz, () => { const x = s.x + s.pie[0], y = s.y + s.pie[1], q = libreCerca(s.pz, x, y), va = () => { P.ang = s.pie[2]; luego(); }; if (Math.hypot(P.x - q[0], P.y - q[1]) < 3 && !P.post && !P.trans) { cortar(P); P.cola = []; return va(); } ir(P, ...q, va); }); }
const util2 = k => SITIOS2.find(s => s.util && s.k === k), enSuLugar2 = k => { const s = util2(k); return !!s && cuantas2(s) > 0; };
const BAJOS2 = new Set(['banquito', 'regadera', 'maiz']);
function moverUtil2(P, k, toma, luego){
  irSitio2(P, util2(k), () => { if (toma && !enSuLugar2(k)) return luego();   // (alguien se adelantó)
    const pasa = () => { P.utiles = toma ? [...(P.utiles || []), k] : P.utiles.filter(x => x !== k); };
    if (BAJOS2.has(k)) hacer(P, toma ? 'recoger' : 'dejar', null, { cosa: k, medio: [.5, pasa], fin: luego }); else hacer(P, toma ? 'tomar_de_su_lugar' : 'dejar_en_su_lugar', null, { cosa: k, medio: [.5, pasa], fin: luego }); }); }
/* BUSCAR ALGO: va adonde se supone que está. Si está, lo toma; si no, pero anda cerca —o lo tiene a los pies—, va y lo recoge sola; y si
   no se ve, se pregunta dónde estará, y a buscarlo: quien la maneja. Lo que iba a hacer queda pendiente (P.buscaba), y al encontrarlo
   puede seguir. (Marilla y Matthew saben dónde dejaron sus cosas) */
const CERCA2 = 90, PLURAL = /^(los|las) /, loLa = n => /^(los|las|la) /.exec(n)?.[1] || 'lo', dondeEstara = n => `¿Dónde estar${PLURAL.test(n) ? 'án' : 'á'} ${n}?`;
function buscar2(P, k, luego = () => {}){
  const s = util2(k), x = suelta2(k), n = NOMBRE_UTIL2[k]; P.enUtil = true;
  if (P !== YO) return x ? alzar2(P, x, luego) : moverUtil2(P, k, true, luego);
  if (x && x.pz === P.pieza && Math.hypot(x.x - P.x, x.y - P.y) < 50) return alzar2(P, x, luego); if (enSuLugar2(k)) return moverUtil2(P, k, true, luego);
  irSitio2(P, s, () => { const x = suelta2(k); if (enSuLugar2(k)) return moverUtil2(P, k, true, luego);
    if (x && x.pz === s.pz && Math.hypot(x.x - s.x, x.y - s.y) < CERCA2) { ui.decir(P.q, '¡Ah, ahí está' + (PLURAL.test(n) ? 'n' : '') + '!'); return alzar2(P, x, luego); }
    seFue2(P, k, n, luego); }); }
// (no está: mira a un lado y a otro, y se pregunta)
function seFue2(P, k, n, luego = null){
  const Q = GENTE.find(Q => Q !== P && Q.pieza === P.pieza && !Q.lejos && Q.utiles?.includes(k) && Math.hypot(Q.x - P.x, Q.y - P.y) < 200); P.buscaba = luego && !Q ? { k, luego } : null; P.enUtil = false;
  hacer(P, 'buscar_con_la_vista'); ui.decir(P.q, Q ? `Ah, ${loLa(n)} tiene ${Q.av.nombre}.` : dondeEstara(n), !Q); }
function alzar2(P, x, luego = () => {}){ P.enUtil = true; irSitio2(P, x, () => { if (!SUELTAS2.includes(x)) return luego(); if (P.buscaba?.k === x.k) P.buscaba = null;
  hacer(P, 'recoger', null, { cosa: x.k, medio: [.5, () => { const i = SUELTAS2.indexOf(x); if (i < 0) return; SUELTAS2.splice(i, 1); P.utiles = [...(P.utiles || []), x.k]; }], fin: luego }); }); }
// (dejar algo ahí mismo, en el suelo: se queda donde lo dejó)
function soltar2(P, k){ const a = P.ang * Math.PI / 180, s = util2(k); if (!P.utiles.includes(k)) return; P.utiles = P.utiles.filter(x => x !== k); const x = P.x + Math.sin(a) * 13, y = P.y - Math.cos(a) * 8 + 1;
  SUELTAS2.push({ k, id: 'suelta@' + k, suelta: true, util: 1, pz: P.pieza, x, y, pie: [P.x - x, P.y - y, P.ang], dib: { ...s.dib, tirada: true, giro: 25 }, alto: 12, ancho: 14 }); }
const dejarAqui2 = (P, k) => hacer(P, 'dejar', null, { cosa: k, medio: [.5, () => soltar2(P, k)] });
// (los baldes no están: va a su clavo, y se lo pregunta; hay que encontrarlos —en la cocina, casi siempre— y colgarlos)
const sinBaldes2 = P => irSitio2(P, util2('baldes'), () => seFue2(P, 'baldes', NOMBRE_UTIL2.baldes));
// (antes de un gesto: devolver lo que no hace falta, buscar lo que sí —lo que está en su lugar—; sin gesto, devolver todo. P.enUtil: mientras tanto)
function conUtiles2(P, ge, f){ limpia2(P);
  const need = (ge && DM2.UTILES[GE.deQue(ge)]) || [], U = P.utiles ||= [], sobra = U.find(k => !need.includes(k)), falta = need.find(k => !U.includes(k) && (P === YO || enSuLugar2(k) || suelta2(k))), otra = () => conUtiles2(P, ge, f);
  if (need.length && P === YO && P.mano && LUGAR_MANO[P.mano]) { P.enUtil = true; return aSuLugar2(P, otra); }
  if (sobra || falta) { P.enUtil = true; return sobra ? moverUtil2(P, sobra, false, otra) : buscar2(P, falta, otra); }
  P.enUtil = false; f(); }
// (y volver adonde estaba, si tuvo que ir por algo)
function aqui2(P, ge, f){ const { x, y, pieza, ang } = P; conUtiles2(P, ge, () => { if (P.pieza === pieza && Math.hypot(P.x - x, P.y - y) < 5) return f(); irAPieza(P, pieza, () => ir(P, x, y, () => { P.ang = ang; f(); })); }); }
GANCHO.conUtiles = (P, ge, f, junto) => (DM2.UTILES[GE.deQue(ge)] || P.utiles?.length) ? (junto ? conUtiles2(P, ge, f) : aqui2(P, ge, f)) : f();
// (lo demás que se lleva en la mano: la botella al armario, la loza a la alacena, el libro a la repisa, el balde a la bomba, el leño al fuego)
const LUGAR_MANO = { botella: 'en el armario', vaso: 'en la alacena', taza: 'en la alacena', tetera: 'en la alacena', plato: 'en la alacena', libro: 'en la repisa', flores: 'en la mesa de la cocina', balde: 'junto a la bomba', tronco: 'en la estufa' };
function aSuLugar2(P, luego = () => {}){
  const k = P.mano, fuera = () => { if (P.mano === k) P.mano = null; }, en = (pz, g, j) => irAPieza(P, pz, () => hacer(P, g, j, { cosa: k, medio: [.55, fuera], fin: luego }));
  if (k === 'balde') return irAPieza(P, 'afuera', () => ir(P, PUMP.x - 16, PUMP.y + 8, () => { P.ang = 90; hacer(P, 'dejar', null, { cosa: k, medio: [.5, fuera], fin: luego }); }));
  if (k === 'flores') return en2mesa(P, k, luego);
  if (k === 'tronco') return en('cocina', 'avivar', 'estufa');
  en(k === 'botella' ? 'cuarto_de_estar' : 'cocina', 'sacar_de_la_alacena', k === 'botella' ? 'armario' : 'alacena'); }
const en2mesa = (P, k, luego) => irAPieza(P, 'cocina', () => hacer(P, 'poner_en_la_mesa', 'mesa', { medio: [.55, () => { if (P.mano !== k) return; (ESTADO_PIEZAS.mesa.cocina ||= []).push({ k, p: delante(P, 'cocina') }); P.mano = null; }], fin: luego }));
// (pasarle algo a alguien que lo recibe: los dos, de frente, y la cosa cambia de manos a la mitad)
function darse2(P, o){ const Q = GENTE.find(X => X !== P && qQ(X) && V.estado(qQ(X))?.verbo === 'recibir'); if (!Q || Q.pieza !== P.pieza) return; Q.recibe = o.cosa; conOtra(P, 'entregar', () => { P.mitad = Q.mitad = true; }, Q, nombreMano2(o.cosa)); }

// ---------------------------------------------------------------- dibujarlas, y tocarlas
GANCHO.cosas = (g, L, pz, enVista) => { for (const s of [...SITIOS2, ...SUELTAS2]) if (!s.sin && s.pz === pz && (!enVista || enVista(s.x, s.y)) && ((s.n = cuantas2(s)) > 0 || s.queda))
  L.push({ y: s.y, ref: s, d: () => fotoMueble(g, { x: s.x, y: s.y - (s.sube || 0) }, 'util|' + s.id, { cosa: s.k, ...s.dib, ...(s.queda ? { con: s.n > 0 } : {}), ...(s.k === 'lena' ? { quedan: Math.min(3, s.n) } : {}) }, 0) }); };
const EMOJI_U = { baldes: '🪣', banquito: '🪑', maiz: '🌽', escoba: '🧹', regadera: '🚿', hacha: '🪓', azada: '⛏', horqueta: '🌾', martillo: '🔨', leche: '🥛', lena: '🪵', ropa_sucia: '🧺', ropa_limpia: '🧺' };
const TITULO_U = { baldes: 'Los baldes', leche: 'La leche', lena: 'La leña', ropa_sucia: 'La ropa sucia', ropa_limpia: 'La ropa limpia' };
const tituloUtil = k => { const t = TITULO_U[k] || NOMBRE_UTIL2[k] || V.titulo(k); return `${EMOJI_U[k] || '📦'} ${t[0].toUpperCase() + t.slice(1)}`; };
// (un quehacer del lenguaje, hecho por quien se maneja: el motor da los pasos —ir, tomar, llevar, dejar—. Solo si ahora se puede)
function pedir2(verbo, args){ const q = qQ(YO), P = YO, hace = () => { P.enUtil = false; V.esta(q, lugarLogico(P) || 'tejas_verdes'); V.pedir(q, verbo, args || [q]); }; if (P.mano && LUGAR_MANO[P.mano]) return aSuLugar2(P, hace); hace(); }
const quehacer = verbo => { const v = LENGUAJE.verbos[verbo], q = qQ(YO); return q && v && V.puede(verbo, [q]) ? [[`${v.icono || '🧺'} ${v.opcion || verbo.replace(/_/g, ' ')}`, () => pedir2(verbo)]] : []; };
const enElSitio = (P, n, x, y, ang) => () => conUtiles2(P, n, () => irAPieza(P, 'afuera', () => ir(P, ...libreCerca('afuera', x, y), () => { P.ang = ang; hacer(P, n); })));
const TRABAJO2 = { echar: ['🌽 echarles maíz', P => () => conUtiles2(P, 'echar', () => irAPieza(P, 'afuera', () => echarMaiz(P)))], regar: ['🚿 regar los canteros', P => { const b = O.BEDS[Math.floor(Math.random() * O.BEDS.length)]; return enElSitio(P, 'regar', b.x, b.y + 24, 0); }], azadonar: ['⛏ trabajar la tierra', P => enElSitio(P, 'azadonar', BN.x, BN.y + 24, 0)],
  hachar: ['🪓 partir leña', P => enElSitio(P, 'hachar', BARN.x + 118, BARN.y + 62, 90)], clavar: ['🔨 clavar una tabla', P => enElSitio(P, 'clavar', CORRAL.x + CORRAL.w * .3, KC + 15, 0)],
  dar_de_comer: ['🌾 darle heno a la vaca', P => () => conUtiles2(P, 'dar_de_comer', () => darHeno(P, VACA))], barrer: ['🧹 barrer la cocina', P => () => conUtiles2(P, 'barrer', () => irAPieza(P, 'cocina', () => hacerOrden(P, { gesto: 'barrer' })))] };
const trabajo2 = (P, n) => [TRABAJO2[n][0], TRABAJO2[n][1](P)], USA2 = { maiz: 'echar', regadera: 'regar', azada: 'azadonar', hacha: 'hachar', martillo: 'clavar', horqueta: 'dar_de_comer', escoba: 'barrer' };
function opsUtil2(P, s){
  const k = s.k, casa = s.l === 'cocina', tomar = [`✋ tomar ${NOMBRE_UTIL2[k]}`, () => buscar2(P, k, () => { P.enUtil = false; })];
  if (s.suelta) { const n = NOMBRE_UTIL2[k], B = P.buscaba?.k === k && P.buscaba.luego; return [...(B ? [['✋ tomar' + loLa(n) + ', y seguir con lo que iba a hacer', () => alzar2(P, s, B)]] : []), [`✋ tomar ${n}`, () => alzar2(P, s, () => { P.enUtil = false; })], ['📦 guardar en su lugar', () => alzar2(P, s, () => conUtiles2(P, null, () => {}))]]; }
  if (k === 'baldes') return casa ? quehacer('colgar_los_baldes') : [...opsVaca2(P), tomar]; if (k === 'banquito') return [...opsVaca2(P), tomar];
  if (USA2[k]) return [trabajo2(P, USA2[k]), ...(k === 'regadera' ? quehacer('regar_huerta') : []), tomar];
  if (k === 'leche') return quehacer('colar_la_leche'); if (k === 'lena') return [...quehacer('avivar_el_fuego'), ...quehacer('entrar_lena')];
  if (k === 'ropa_sucia') return casa ? quehacer('lavar_la_ropa') : quehacer('lavar_ropa'); return casa ? quehacer('planchar') : quehacer('entrar_la_ropa'); }
// (ordeñar: el lenguaje lo hace de verdad —con los baldes, y queda la leche—; si no se puede, por qué, y cómo se arregla)
function opsVaca2(P){ const q = qQ(P); if (!q) return []; const L = quehacer('ordeñar'); if (L.length) return L; const c = new Set(V.carga(q).map(x => x[0]));
  return c.has('leche') ? quehacer('dejar_la_leche') : c.has('baldes') ? opsCarga2(P).slice(0, 1) : (V.cosas('corral').baldes || 0) < 1 ? [['🥛 Ordeñar la vaca', () => sinBaldes2(P)], ...quehacer('colgar_los_baldes')] : []; }
// (lo que lleva: a su lugar)
function opsCarga2(P){ const q = qQ(P), L = (q ? V.carga(q) : []).flatMap(([k, n]) => k === 'leche' ? quehacer('dejar_la_leche') : [[`📦 guardar ${V.titulo(k)} en su lugar`, () => pedir2('guardar', [q, k, n, V.casaDe(k)])]]);
  if (P.utiles?.length) L.push([`📦 devolver ${P.utiles.map(k => NOMBRE_UTIL2[k]).join(' y ')} a su lugar`, () => conUtiles2(P, null, () => {})], ...P.utiles.map(k => [`⬇ dejar ${NOMBRE_UTIL2[k]} aquí`, () => dejarAqui2(P, k)]));
  if (LUGAR_MANO[P.mano]) L.push([P.mano === 'tronco' ? '🔥 echar el leño a la estufa' : `📦 guardar ${NOMBRE_COSA[P.mano] || P.mano} ${LUGAR_MANO[P.mano]}`, () => aSuLugar2(P)]); return L; }
GANCHO.ordeñar = P => { const o = opsVaca2(P)[0]; if (o) o[1](); };

/* MARILLA Y MATTHEW, CON SU DÍA, Y EL MENÚ AL TOCAR ALGO (el playground en la vista del juego: jugar.html, después de
   jugar.js).
   - Lo que hacen lo decide el mundo lógico (tools/mundo/vivo.js: el motor del lenguaje con las vidas de
     docs/lenguaje/vidas/); aquí, cada orden se vuelve caminar —por las piezas y el patio de verdad— y un gesto del 3D
     junto al mueble que corresponde. Y de vuelta: cuándo llegó, dónde está Ana, qué contesta, con quién habla. Es una
     aproximación: el cuadrante del lógico es un punto del mapa; lo que queda lejos —la iglesia, lo de la Sra. Lynde—,
     perderse por el camino.
   - Tocar una cosa, un animal o a alguien: la persona se acerca y sale un menú con lo que puede hacer con eso. */
'use strict';
const TBV = GEOGRAFIA.tablero, LEJOS_V = 1000;
// ---------------------------------------------------------------- los lugares del lógico, en el mapa
const mapaDe = l => (GEOGRAFIA.puntos[l] || GEOGRAFIA.puntos[GEOGRAFIA.alias[l]] || GEOGRAFIA.puntos.tejas_verdes)?.[0]?.mapa || [GG.x, GG.y + 70];
function libreCerca(pz, x, y, r1 = 120){ if (libre(pz, x, y)) return [x, y]; for (let r = 5; r < r1; r += 5) for (let a = 0; a < 16; a++) { const q = [x + Math.cos(a / 16 * 6.283) * r, y + Math.sin(a / 16 * 6.283) * r]; if (libre(pz, ...q)) return q; } return [x, y]; }
// (que no lo tape un árbol)
function alaVista(x, y, ang){ for (let r = 0; r < 110; r += 8) for (let a = 0; a < 12; a++) { const q = [x + Math.cos(a / 12 * 6.283) * r, y + Math.sin(a / 12 * 6.283) * r]; if (libre('afuera', ...q) && !Afuera.tapada({ x: q[0], y: q[1] })) return [...q, ang]; } return [x, y, ang]; }
// (junto a qué, afuera: [x, y, hacia dónde mira] —la cerca, desde el lado de afuera; el tronco de la leña, al lado del granero; el cantero que toca—)
const AFUERA_V = {
  cerca: () => [CORRAL.x + CORRAL.w * .3, CORRAL.y + CORRAL.h + 7, 0], tronco: () => [BARN.x + 118, BARN.y + 62, 90], tina: () => alaVista(GG.x + 104, GG.y + 40, 90), porche: () => alaVista(GG.x + 40, GG.y + 14, 180),
  huerta: () => { const b = O.BEDS[Math.floor(reloj / 9) % O.BEDS.length]; return [b.x - 24, b.y + 8, 90]; }, gallinero: () => [GALLINAS[2].x, GALLINAS[2].y - 26, 180] };
const JUNTO_V = { 'leñera': 'estufa', repisa: 'alacena', canasto: 'alacena', estante: 'ventana', armario: 'armario', tapete: 'mesa', olla: 'estufa' };   // (lo que aquí no está: al lado de qué)
function puntoV(o){ const l = o.lugar, z = GEOGRAFIA.lugares[l]?.zona; const f = AFUERA_V[o.junto_a] || (o.tipo !== 'va' && AFUERA_V[z]); if (f) return f(); if (l === 'corral' || l === GEOGRAFIA.alias.corral) return [CORRAL.x + CORRAL.w * .24, CORRAL.y + CORRAL.h + 14, 0]; const [x, y] = mapaDe(l);   // (al corral: a la tranquera)
  return [x, y, null]; }
const lugarLogico = P => { if (P.pieza !== 'afuera') return P.pieza; const i = Math.floor((P.x - TBV.x0) / TBV.c), j = Math.floor((P.y - TBV.y0) / TBV.c), c = `c:${i},${j}`; return GEOGRAFIA.lugares[c] ? c : null; };

// ---------------------------------------------------------------- los cuerpos cumplen las órdenes
const cuerpo = q => GENTE.find(P => P.q === q) || (qQ(YO) === q ? YO : undefined);
// (hasta una pieza, o afuera, por las puertas; al llegar, luego)
function irAPieza(P, a, luego){
  if (P.pieza === a) return luego();
  const sig = rutaPiezas(P.pieza, a)[1]; if (!PIEZAS[P.pieza].puertas[sig]) { cruzar(P, sig); return irAPieza(P, a, luego); }
  irPuerta(P, sig, () => irAPieza(P, a, luego)); }
function volverDeLejos(P){ if (P.lejos) { P.lejos = false; } }
function irALugar(P, o, luego){
  volverDeLejos(P); const n = P.nOrden, sigue = f => () => { if (P.nOrden === n) f(); };
  if (PIEZAS[o.lugar] && o.lugar !== 'afuera') return irAPieza(P, o.lugar, sigue(luego));
  irAPieza(P, 'afuera', sigue(() => { let [x, y] = (VACA.guia?.P === P && VACA.adonde?.(o.lugar)) || puntoV(o); const d = Math.hypot(x - GG.x, y - GG.y);   // (con la vaca: adonde hay pasto)
   
    if (d > LEJOS_V) { const k = 620 / d, [u, v] = libreCerca('afuera', GG.x + (x - GG.x) * k, GG.y + (y - GG.y) * k); return ir(P, u, v, sigue(() => { P.lejos = true; luego(); })); }   // (se va por el camino, hasta que se pierde de vista)
    [x, y] = libreCerca('afuera', x, y); if (distA(P, { x, y }) < 4) return luego(); ir(P, x, y, sigue(luego)); })); }
const sueltaSitio = P => { P.cola = []; P.luego = null; };
// (sentarse en lo que haya libre en la pieza: el sofá, la mesa; afuera, así como está)
function sentarseV(P, gestoN){
  const S = PIEZAS[P.pieza].sitios, j = ['sofa', 'mesa'].find(j => S[j] && (s => s?.desde && !GENTE.some(o => o !== P && o.pieza === P.pieza && o.sentadaEn && distA(o.sentadaEn, s) < 10))(sitioPara(P, j, true)));
  if (j) return hacer(P, 'p:sentada', j); ponerPostura(P, 'sentada'); }
function hacerOrden(P, o){
  const ge = o.gesto, pz = P.pieza, S = PIEZAS[pz].sitios, j = S[o.junto_a] ? o.junto_a : S[JUNTO_V[o.junto_a]] ? JUNTO_V[o.junto_a] : null, G = GE.GESTOS[ge];
  if (o.verbo === 'entregar' || o.verbo === 'regalar') return darse2(P, o); if (o.verbo === 'recibir') return;
  if (POR_MITADES.test(o.verbo) && o.cosa && ge) { if (o.cosa === 'flores' && o.verbo === 'poner' && S.mesa) return hacer(P, 'poner_en_la_mesa', 'mesa', { cosa: 'flores', medio: [.55, () => { P.mitad = true; }] });
    const s = sitioDe2(o.cosa, o.lugar), h = () => hacer(P, ge, null, { cosa: nombreMano2(o.cosa), medio: [.5, () => { P.mitad = true; }] }); return s ? irSitio2(P, s, h) : h(); }
  if (pz === 'afuera') { const p = puntoV(o); if (p[2] != null) P.ang = p[2];
    if (o.verbo === 'ordeñar') return ordeñar(P); if (o.verbo === 'dar_de_comer') return darHeno(P, VACA);
    if (o.verbo === 'mirar_las_vacas' || o.verbo === 'arreglar_cerca') P.ang = 0;
    if (/pasear/.test(o.verbo)) { const [x, y] = libreCerca('afuera', P.x + rnd(-90, 90), P.y + rnd(-60, 60)); return ir(P, x, y); }
    if (ge) return G.postura === 'sentada' ? ponerPostura(P, 'sentada', () => gesto(P, ge)) : hacer(P, ge);
    return ponerPostura(P, o.postura === 'sentada' ? 'sentada' : o.postura === 'agachada' ? 'agachada' : null); }
  if (o.verbo === 'dormir') return S.cama ? hacer(P, 'p:acostada', 'cama') : ponerPostura(P, 'acostada');
  if (ge === 'batir') { const m = PIEZAS[pz].muebles.find(m => m.cosa === 'mantequera'); if (m) return ir(P, ...libreCerca(pz, m.x + 17, m.y + 2), () => { P.x = m.x + 14 * escalaBase(); P.y = m.y + 1; P.ang = 270; hacer(P, ge); }); }   // (en su banquito, frente a la mantequera)
  if (ge && G.postura === 'sentada') return GE.CON_QUE[GE.deQue(ge)] === 'mesa' && S.mesa ? hacer(P, ge, 'mesa') : hacerAqui(P, ge);
  if (ge === 'barrer') { const L = PIEZAS[pz].libres, q = L[Math.floor(Math.random() * L.length)]; return ir(P, q[0], q[1], () => hacer(P, ge)); }
  if (ge) return hacer(P, ge, j);
  if (o.postura === 'sentada') return sentarseV(P);
  if (j) return hacer(P, 'p:de_pie', j);
  ponerPostura(P, o.postura === 'agachada' ? 'agachada' : null); }
const DE_LA_CASA = new Set(['botella', 'vaso', 'taza', 'tetera', 'plato', 'libro', 'flores', 'cuchara', 'tela']);
function cumplir(q, o){
  const P = cuerpo(q); if (!P) return; P.nOrden = (P.nOrden || 0) + 1; P.orden = o; P.abrio = !o?.abre; P.t0 = reloj; P.hace = P.mitad = P.enUtil = false;
  if (!o) { sueltaSitio(P); cortar(P); return conUtiles2(P, null, () => {}); }   // (terminó: lo que usó, a su lugar)
  P.apura = !!o.corre; if (o.tipo !== 'charla') P.mano = DE_LA_CASA.has(o.mano) ? o.mano : null;   // (lo que lleva de verdad: lugares.js)
  if (o.tipo === 'va') return conUtiles2(P, null, () => { P.t0 = reloj; irALugar(P, o, () => {}); });
  if (o.tipo === 'charla') return conversan(P, o);
  const n = P.nOrden, seguir = () => { if (P.nOrden !== n) return; if (o.verbo === 'recibir') { if (P.g?.nombre !== 'recibir') { sueltaSitio(P); cortar(P); } P.hace = true; return; } conUtiles2(P, o.gesto, () => { if (P.nOrden !== n) return; hacerOrden(P, P.abrio ? o : { ...o, gesto: o.abre }); P.hace = true; }); };
  // (lo mismo que hacía, en la misma silla: solo cambia el gesto; si no, va)
  if (P.pieza === o.lugar) return seguir(); irALugar(P, o, seguir); }
// (una charla del lenguaje: quien la empieza se acerca y se hablan; sentadas, así como están. Si es con la jugadora, van a ella)
function conversan(P, o){
  P.hace = true; const Q = cuerpo(o.con[0]); if (!Q || Q.pieza !== P.pieza) return; P.mudo = true;
  const jug = Q === YO && !Q.vive; if (!o.primera && Q.vive) return; if (jug && (Q.cola.length || Q.trans)) sueltaSitio(Q);
  if (P.post || Q.post) { for (const [X, n] of [[P, 'hablar'], [Q, 'asentir']]) { const v = GE.enPostura(n, X.post || 'de_pie'); if (!X.post) { sueltaSitio(X); X.ang = angA(X, X === P ? Q : P); } if (v && X.post !== 'acostada') { cortar(X); gesto(X, v); } } return; }
  conOtra(P, 'hablar', null, Q); const T = YO.tras; if (Q === YO && T) { YO.tras = null; if (T.m === P && reloj < T.hasta) T.abre(); } }
function terminarCharla(P){ const Q = P.g?.par; P.mudo = false; if (P.g?.nombre === 'hablar' || P.g?.nombre === 'escuchar' || /hablar|asentir/.test(P.g?.nombre || '')) cortar(P); if (Q && /escuchar|hablar/.test(Q.g?.nombre || '')) cortar(Q); }
const quietaV = P => !P.cola.length && !P.trans && !P.tfin && !P.enUtil;

// ---------------------------------------------------------------- el mundo lógico, y los dos sentidos
const ui = VivosUI({ barra: arriba, onCambio: () => setTimeout(opciones, 50) });
// (lo que dice el globo, con la boca —jugar.js, poseDe—; de a décimas: cada forma es una foto)
window.BOCA = (P, p) => { const b = ui.boca(P.q || qQ(P)); if (!b) return ''; const t = Math.floor(b.t * 10) / 10; p.cara = Habla.cara(p.cara, b.p, t, b.hay, .1); if (Habla.conCabeza(p, b.p, t, b.hay)) p.cabeza = p.cabeza.map(x => Math.round(x / 2) * 2); return '🗣' + p.cara + (p.cabeza || ''); };
let MIRA_A = null, tEsta = 0, ultimaCh = null;
const seVe = q => { const P = cuerpo(q); return !!P && !P.lejos && P.pieza === VISTA_PZ && (P.pieza !== 'afuera' || (Math.abs(P.x * ESC + OX - innerWidth / 2) < innerWidth * .6 && Math.abs(P.y * ESC + OY - innerHeight / 2) < innerHeight * .6)); };
const V = Vivo({ D: LENGUAJE, geo: GEOGRAFIA, mapas: GE.DEL_MOTOR, hora: 7, pasado: { 'sombrero.ana': 'puesto', ...Object.fromEntries(Object.keys(LENGUAJE.trajes).map(q => ['traje.' + q, Avatares[q]?.traje || 'siempre'])) },   // (con qué traje empieza: el que tenía puesto, o ?traje=)
  ...(+(/[?&]dia=(\d+)/.exec(location.search) || [])[1] ? { dia: +/[?&]dia=(\d+)/.exec(location.search)[1] } : {}), mando: {
  orden(q, o){ const P = cuerpo(q); if (P && P.orden?.tipo === 'charla' && o?.tipo !== 'charla') terminarCharla(P); cumplir(q, o); },
  dice(q, t, piensa, marcas){ if (/"grita"/.test(JSON.stringify(marcas || ''))) GANCHO.oyen?.(cuerpo(q), 'grita'); if (seVe(q)) ui.decir(q, t, piensa, marcas); },
  seVe, lejos: q => !!cuerpo(q)?.lejos, cambio: () => ui.pintar(),
  salta(q, o){ const P = cuerpo(q); if (!P || !o) return; sueltaSitio(P); terminarTrans(P); P.post = null; P.sentadaEn = null; P.lejos = false; cortar(P); P.abrio = !o.abre; P.nOrden = (P.nOrden || 0) + 1;   // (no llegó: se lo pone ahí)
    if (PIEZAS[o.lugar] && o.lugar !== 'afuera') { P.pieza = o.lugar; [P.x, P.y] = PIEZAS[o.lugar].libres[0]; } else { P.pieza = 'afuera'; const [x, y] = puntoV(o); if (Math.hypot(x - GG.x, y - GG.y) > LEJOS_V) P.lejos = true; else [P.x, P.y] = libreCerca('afuera', x, y); }
    if (o.tipo === 'hace') { hacerOrden(P, P.abrio ? o : { ...o, gesto: o.abre }); P.hace = true; } },
  pregunta(p){
    if (!p) return ui.preguntar(null);
    if (YO.q !== 'ana') return setTimeout(() => V.decideSola(), 600);
    if (p.tipo === 'charla') ui.preguntar('¿Qué dice Ana?', p.ops.map((t, i) => ['💬 ' + t, () => V.elegir(i)]));
    else ui.preguntar(`${p.de} le pide a Ana: ${p.recado || p.si}`, [['✔ ' + p.si, () => { V.responder(true); opciones(); }], ['✖ ' + p.no, () => V.responder(false)]]); } } });
for (const q of ['marilla', 'matthew']) { const P = nueva(q, 'cocina', 112, 172); P.vive = true; GENTE.push(P); }
window.VIVO = V;

// (lo que se le dice a alguien: una charla del lenguaje, si hay una para ahora; si no, conversan un rato de lo que está haciendo)
function hablarle(P, Q){
  if (!Q.vive) return conOtra(P, 'hablar', null, Q);
  V.soltar(P.q); const lado = P.x < Q.x ? -1 : 1, cerca = [[Q.x + lado * 26, Q.y], [Q.x - lado * 26, Q.y], [Q.x, Q.y + 22], [Q.x + lado * 30, Q.y + 18]].find(([x, y]) => libre(P.pieza, x, y)) || libreCerca(P.pieza, Q.x + lado * 26, Q.y + 8);
  const habla = () => { P.ang = angA(P, Q); if (Q.pieza !== P.pieza) return;
    V.esta(P.q, V.lugarDe(Q.q)); if (V.hablar(P.q, Q.q)) return;
    if (V.preso(Q.q)) return; V.retener(Q.q); Q.mudo = P.mudo = true; const hace = V.que(Q.q).split(',')[0];
    ui.decir(P.q, P.q === 'ana' ? `¿Qué hace, ${Q.q === 'marilla' ? 'Srta.' : 'Sr.'} Cuthbert?` : '¿Qué hace?'); setTimeout(() => ui.decir(Q.q, /descansa|^va /.test(hace) ? 'Descanso un momento.' : Q.q === 'matthew' ? `Bueno... ya ves: ${hace}.` : `¿No lo ves? Ahora toca ${hace}.`), 2600);
    if (Q.post || P.post) { for (const [X, n] of [[P, 'hablar'], [Q, 'hablar']]) { const v = GE.enPostura(n, X.post || 'de_pie'); if (v) gesto(X, v); } } else conOtra(P, 'hablar', null, Q);
    P.hablaHasta = reloj + 7; P.hablaCon = Q; };
  if (distA(P, Q) < 34 && P.cola.length === 0) return habla(); ir(P, cerca[0], cerca[1], habla); }
function finDeHabla(P){ const Q = P.hablaCon; P.hablaCon = null; P.mudo = Q.mudo = false; if (/hablar|escuchar/.test(P.g?.nombre || '')) cortar(P); if (/hablar|escuchar/.test(Q.g?.nombre || '')) cortar(Q); V.retener(Q.q, false); }

GANCHO.foco = () => MIRA_A && !MIRA_A.lejos ? MIRA_A : YO;
GANCHO.luz = () => { const l = ui.luz(V.hora()); return l && VISTA_PZ !== 'afuera' ? l.replace(/[\d.]+\)$/, x => (parseFloat(x) * .5).toFixed(3) + ')') : l; };
let botonSalto = null;
GANCHO.cuadro = dt => { botonSalto?.(); if (V.deTrajes.pone(V, Avatares, Dibujo.vestir)) { FOTOS = new Map(); barraArriba(); }
  llevan2(); for (const P of GENTE) { const q = qQ(P); if (q && (P.vive || V.mandada(q))) { if (P.orden && (P.hace || P.orden.tipo === 'va') && quietaV(P)) V.llego(q);
      if (P.orden?.abre && !P.abrio && P.hace && !P.g && !P.clip && quietaV(P) && !V.preso(P.q)) { P.abrio = true; P.t0 = reloj; hacerOrden(P, P.orden); continue; }   // (ya llamó: ahora, lo que hace mientras los espera)
      // (los que terminan pronto lo suyo —clavar una vez, servir— y siguen con eso: otra vez)
      if (P.orden?.tipo === 'hace' && P.hace && P.orden.gesto && !P.g && !P.clip && quietaV(P) && reloj - P.t0 > 4 && !V.preso(P.q) && !/dormir|dejar|recoger|entregar|recibir|sombrero/.test(P.orden.verbo + P.orden.gesto)) { P.t0 = reloj; hacerOrden(P, P.orden); } }
  }
  for (const P of GENTE) if (P.vive && duerme(P) && !P.trans && Math.floor(reloj / 5) !== Math.floor((reloj - dt) / 5) && seVe(P.q)) ui.decir(P.q, '💤');
  barraDelCarro(); tEsta += dt; const ch = V.M.charlas().find(c => c.quienes.includes(YO.q));
  if (tEsta > .4) { tEsta = 0; for (const P of GENTE) if (!P.vive && !V.mandada(P.q)) { const l = lugarLogico(P), c = V.M.charlas().find(c => c.quienes.includes(P.q)), Q = c && cuerpo(c.quienes.find(q => q !== P.q));
      if (Q && Q.pieza === P.pieza && distA(P, Q) < 130 && !P.cola.length) continue;   // (conversando: sigue ahí, aunque pise el borde del cuadrante)
      V.esta(P.q, l || 'tejas_verdes'); } }
  if (ultimaCh && !ch) { YO.mudo = false; if (/hablar|escuchar|asentir/.test(YO.g?.nombre || '')) cortar(YO); }
  ultimaCh = ch || null;
  for (const P of GENTE) if (P.hablaCon && (reloj > P.hablaHasta || P.cola.length || P.pieza !== P.hablaCon.pieza)) finDeHabla(P);
  V.tick(dt); ui.pintar();
  ui.colocar(dt, q => { const P = cuerpo(q); return P && seVe(q) ? [P.x * ESC + OX, (P.y - (P.post === 'acostada' || P.post === 'boca_abajo' || P.post === 'sentada_suelo' || P.post === 'apoyada' ? 40 : 64) + bajaDe(P)) * ESC + OY] : null; }); };
// (la jugadora se pone a otra cosa: deja el recado, y la conversación)
GANCHO.manual = () => { MIRA_A = null; YO.tras = null; YO.enUtil = false; ui.cerrar(); const q = qQ(YO); if (q && V.mandada(q)) V.soltar(q); if (YO.hablaCon) finDeHabla(YO); };
GANCHO.quien = () => { for (const P of GENTE) if (P.q === 'marilla' || P.q === 'matthew') { const suya = P !== YO; if (P.vive !== suya) { P.vive = suya; P.orden = null; V.manejar(P.q, !suya); } } };
botonSalto = ui.salto(() => { if (!YO.post) saltar(YO); }, () => !YO.post && YO.carro == null);
ui.reloj(V, { quienes: ['marilla', 'matthew'], nombres: { marilla: 'Marilla', matthew: 'Matthew' }, mirando: () => MIRA_A?.q || null, ver: q => { MIRA_A = q ? cuerpo(q) : null; if (MIRA_A?.lejos) avisar(`${MIRA_A.av.nombre} ${V.que(q)}: queda lejos.`); } });

// ---------------------------------------------------------------- tocar algo: acercarse, y el menú
const EMOJI_V = { ana: '👧', diana: '👧', marilla: '👩', matthew: '👨' };
const JUNTO_DE = { mesa: 'mesa', sofa: 'sofa', estufa: 'estufa', fregadero: 'fregadero', cama: 'cama', ventana: 'ventana', espejo: 'espejo', perchero: 'perchero', lavatorio: 'lavatorio', silla: 'mesa' };
const TITULO_V = { mesa: 'La mesa', sofa: 'El sofá', estufa: 'La estufa', fregadero: 'El fregadero', cama: 'La cama', ventana: 'La ventana', espejo: 'El espejo', perchero: 'El perchero', alacena: 'La alacena', armario: 'El armario', repisas: 'Las repisas', mantequera: 'La mantequera', lavatorio: 'El lavatorio', puerta: 'La puerta' };
const enPantalla = (x, y) => [x * ESC + OX, y * ESC + OY];
function sitioDeMueble(pz, m){ const S = PIEZAS[pz].sitios; const j = m.puertas ? 'armario' : m.cosa === 'caja' && S.alacena ? 'alacena' : m.cosa === 'estante' ? (S.repisas ? 'repisas' : 'alacena') : m.cosa === 'mantequera' ? 'mantequera' : JUNTO_DE[m.cosa]; return j && (S[j] || j === 'mantequera') ? j : m.cosa === 'silla' ? 'silla' : null; }
const EXTRA_V = { mesa: [['🍞 amasar', 'amasar'], ['👕 planchar', 'planchar']], estufa: [['🥄 revolver la olla', 'revolver']], sofa: [['🧶 tejer', 'tejer'], ['☕ tomar té', 'beber']], ventana: [['💭 soñar despierta', 'soñar']] };
function opsMueble(P, pz, j){
  if (j === 'mantequera') return [['🧈 batir la mantequilla', () => hacerOrden(P, { gesto: 'batir', postura: 'de_pie' })]];
  if (j === 'silla') return [['🪑 sentarse', () => sentarseV(P)]];
  const ops = (QUE[pz] || []).filter(([, g, k]) => k === j && existe(g)).map(([t, g]) => [t, () => GANCHO.conUtiles(P, g, () => hacer(P, g, j, g === 'sacar_de_la_alacena' ? { medio: [.5, () => { P.mano ||= 'vaso'; }] } : {}), true)]);
  for (const [t, g] of EXTRA_V[j] || []) if (existe(g) && (j !== 'mesa' || pz === 'cocina') && !ops.some(o => o[0] === t)) ops.push([t, () => GE.GESTOS[g].postura === 'sentada' ? hacerAqui(P, g) : hacer(P, g, j)]);
  if (j === 'mesa') { const l = ESTADO_PIEZAS.mesa[pz] || [];
    if (P.mano) ops.unshift([`⬇ dejar ${NOMBRE_COSA[P.mano] || P.mano}`, () => pulsar('⬇ dejar', 'en la mesa')]); else for (const k of new Set(l.map(c => c.k))) ops.unshift([`✋ tomar ${NOMBRE_COSA[k] || k}`, () => pulsar('✋ tomar', NOMBRE_COSA[k] || k)]); }
  if (j === 'perchero' && P.q === 'ana') { const s = elSombrero(P); if (s === 'puesto') ops.push(['👒 colgar el sombrero', () => conSombrero2(P, 'sacarse_el_sombrero')]); else if (s === pz) ops.push(['👒 ponerse el sombrero', () => conSombrero2(P, 'ponerse_el_sombrero')]); }
  if (j === 'cama' && pz === 'pieza' && qQ(P)) for (const [t, args] of V.deTrajes.ops(V, qQ(P))) ops.push([t, () => pedir2('cambiarse', args)]);
  return ops; }
// (lo que ya sabe hacer la barra de abajo: su mismo botón)
const pulsar = (a, b = '') => { opciones(); [...barraCerca.querySelectorAll('button')].find(x => x.textContent.startsWith(a) && x.textContent.includes(b))?.click(); };
const deBarra = re => { opciones(); return [...barraCerca.querySelectorAll('button')].filter(b => re.test(b.textContent)).map(b => [b.textContent, () => b.onclick()]); };
function opsPersona(P, Q){
  const n = Q.av.nombre, q = qQ(P); if (duerme(Q)) return [['🤫 dejarla dormir'.replace('dejarla', Q.q === 'matthew' ? 'dejarlo' : 'dejarla'), () => {}]];
  const ops = [[`🗣 conversar con ${n}`, () => hablarle(P, Q)]], con = (g, f) => () => { V.retener(Q.q, !!Q.vive); conOtra(P, g, f, Q); if (Q.vive) { P.hablaCon = Q; P.hablaHasta = reloj + 7; } };
  if (q === 'ana' || q === 'diana') for (const [k] of V.carga(q)) ops.push(k === 'leche' ? ['🥛 darle la leche', () => pedir2('llevarle_la_leche', [q, Q.q])] : [`🤲 darle ${V.titulo(k)}`, () => hablarle(P, Q)]);
  if (P.mano) ops.push([`🤲 darle ${NOMBRE_COSA[P.mano] || P.mano}`, con('entregar', Q => { if (!Q.mano) { Q.mano = P.mano; P.mano = null; } })]);
  if (NOMBRE_COSA[Q.mano] && !P.mano) ops.push([`🙌 pedirle ${NOMBRE_COSA[Q.mano]}`, con('recibir', Q => { if (!P.mano) { P.mano = Q.mano; Q.mano = null; } })]);
  ops.push(['👋 saludar', () => { P.ang = angA(P, Q); accion(P, 'saludar'); if (!Q.vive && !Q.post) { Q.ang = angA(Q, P); accion(Q, 'saludar'); } else ui.decir(Q.q, Q.q === 'matthew' ? 'Hola... sí.' : `Hola, ${P.av.nombre}.`); }], ['🙏 pedirle perdón', con('pedir_perdon')], [`🤝 perdonar a ${n}`, con('perdonar')]);
  if (!Q.vive) { ops.push([P.con ? '✋ soltarla' : `🤝 llevar del brazo a ${n}`, () => P.con ? soltarla(P) : llevarla(P, Q)]); if (PIEZAS[P.pieza].sitios.sofa) ops.push(['🛋 llevarla al sofá', () => llevarlaAlSofa(P, Q)]); ops.push([`🔁 manejar a ${n}`, () => { YO = Q; VISTA_PZ = null; barraArriba(); }]); }
  if (P.q === 'ana') for (const r of V.recados('ana')) if (r.de === Q.q) ops.push([`🧺 ${r.titulo} (se lo prometió)`, () => V.pedir('ana', r.verbo, r.args)]);
  return ops; }
// (tocarse a sí misma: lo que lleva en la mano, los recados, y lo que no necesita ninguna cosa)
function opsYo(P){
  const pz = P.pieza, ops = [...opsCarga2(P), ...deBarra(/^(🧺|⬇ dejar|📖 leer|✋ soltarla)/)]; for (const [t, g, j] of QUE[pz] || []) if (!j && existe(g)) ops.push([t, () => GANCHO.conUtiles(P, g, () => hacer(P, g))]);
  if (P.post) ops.push(['🧍 pararse', () => ponerPostura(P, null)]); if (pz !== 'afuera' && P.post !== 'sentada') ops.push(['🪑 sentarse', () => sentarseV(P)]);
  for (const [t, post] of POSTURAS_B) if (P.post !== post && (post !== 'boca_abajo' || NINAS.has(P.q))) ops.push([t, () => ponerPostura(P, post)]);
  if (!P.post) ops.push(['⤴ saltar', () => saltar(P)], ['💃 bailar', () => accion(P, 'bailar')], ['👋 saludar', () => accion(P, 'saludar')], ['📣 gritar', () => GANCHO.grita()], ['🤕 caerse', () => GANCHO.cae()]);
  return ops; }
// ¿qué hay en ese punto? { titulo, sub, en: dónde ir, ops }
function tocado(x, y){
  const P = YO, pz = P.pieza, c = [];
  if (P.carro == null && Math.abs(x - P.x) < 13 && y > P.y - 58 + bajaDe(P) && y < P.y + 4) c.push({ p: 14, titulo: `${EMOJI_V[P.q] || '🧑'} ${P.av.nombre}`, quien: P, ops: () => opsYo(P) });
  for (const Q of GENTE) if (Q !== P && Q.pieza === pz && !Q.lejos && Q.carro == null && Math.abs(x - Q.x) < (Q.post === 'acostada' || Q.post === 'boca_abajo' ? 26 : 14) && y > Q.y - 60 + bajaDe(Q) && y < Q.y + 6)
    c.push({ p: Math.abs(x - Q.x), titulo: `${EMOJI_V[Q.q] || '🧑'} ${Q.av.nombre}`, sub: () => Q.vive ? V.que(Q.q) : null, quien: Q, ops: () => opsPersona(P, Q) });
  for (const it of SUELO) if (it.pieza === pz && Math.hypot(x - it.x, y - it.y) < 14) c.push({ p: 2, titulo: NOMBRE_COSA[it.k] || it.k, a: [it.x, it.y + 12], mira: it, ops: () => P.mano ? [['✋ tiene las manos ocupadas', () => {}]] : [[`✋ recoger ${NOMBRE_COSA[it.k] || it.k}`, () => recogerDelSuelo(P, it)], ...(LUGAR_MANO[it.k] ? [[`📦 guardarlo ${LUGAR_MANO[it.k]}`, () => recogerDelSuelo(P, it, () => aSuLugar2(P))]] : [])] });
  for (const s of [...SITIOS2, ...SUELTAS2]) if (!s.sin && s.pz === pz && Math.abs(x - s.x) < s.ancho && y > s.y - s.alto - 2 && y < s.y + 6 && cuantas2(s) > 0) c.push({ p: 1 + Math.abs(x - s.x) / 5, titulo: tituloUtil(s.k), util: s, a: [s.x + s.pie[0], s.y + s.pie[1]], mira: s, ops: () => opsUtil2(P, s) });
  if (pz === 'afuera') {
    const bicho = (a, t, w, h, ops, m) => { if (a && Math.abs(x - a.x) < w && y > a.y - h && y < a.y + 10) c.push({ p: 5 + Math.abs(x - a.x) / 4, titulo: t, bicho: a, a: m, ops }); };
    bicho(VACA, '🐄 La vaca', 42, 50, () => [...opsVaca2(P), ['✋ acariciarla', () => acariciar(P, VACA)], ['🌾 darle heno', trabajo2(P, 'dar_de_comer')[1]], ...quehacer('llevar_a_pastear'), ...quehacer('traer_la_vaca')]);
    if (!CARRO.enganchado) bicho(CABALLO, '🐴 El caballo', 36, 60, () => CABALLO.guia ? deBarra(/soltar el caballo/) : [['✋ acariciarlo', () => acariciar(P, CABALLO)], ['🌾 darle heno', () => conUtiles2(P, 'dar_de_comer', () => darHeno(P, CABALLO))], ['🔗 engancharlo al carrito', () => engancharCaballo(P)]]);
    bicho(CARRO, '🛞 El carrito', 40, 44, () => deBarra(/carrito|manejar|subirse|enganchar|traer el caballo|que suba|bajarse/));
    for (const h of GALLINAS) bicho(h, '🐔 Las gallinas', 11, 20, () => [trabajo2(P, 'echar'), ...quehacer('recoger_huevos')]);
    bicho(GATA, '🐈 Pelusa', 18, 24, () => [['✋ acariciarla', () => junto(P, GATA, 16, 6, null, () => ponerPostura(P, 'agachada', () => accion(P, 'tocar algo')))]]);
    for (const b of O.BEDS) if (Math.abs(x - b.x) < 22 && Math.abs(y - b.y) < 17) c.push({ p: 12, titulo: '🥬 La huerta', a: [b.x, b.y + 24], mira: b, ops: () => [...(P.mano ? [] : [['🌸 cortar flores', () => { P.ang = 0; hacer(P, 'recoger', null, { suelta: 'flores', medio: [.5, () => { if (!P.mano) P.mano = 'flores'; }] }); }]]), ['🚿 regar', () => aqui2(P, 'regar', () => { P.ang = 0; hacer(P, 'regar'); })], ['⛏ trabajar la tierra', () => aqui2(P, 'azadonar', () => { P.ang = 0; hacer(P, 'azadonar'); })], ...quehacer('regar_huerta')] });
    if (Math.abs(x - PUMP.x) < 16 && y > PUMP.y - 44 && y < PUMP.y + 8) c.push({ p: 6, titulo: '💧 La bomba', a: [PUMP.x - 16, PUMP.y + 8], mira: PUMP, ops: () => [...(P.mano ? [] : [['💧 sacar agua', () => { P.ang = 90; accion(P, 'empujar', { fin: () => { if (!P.mano) { P.mano = 'balde'; avisar('Un balde de agua.'); } } }); }]]), ...(L => L.length ? L : [['👕 lavar un paño', () => { P.ang = 90; hacer(P, 'lavar_ropa'); }]])([...quehacer('lavar_la_ropa'), ...quehacer('lavar_ropa')]), ...quehacer('entrar_la_ropa')] });
    if (x > BARN.x && x < BARN.x + 160 && y > BARN.y - 100 && y < BARN.y + 4) { const [bx, by] = libreCerca('afuera', BARN.x + 118, BARN.y + 62); c.push({ p: 30, titulo: '🌾 El granero', a: [bx, by], mira: { x: BARN.x + 80, y: BARN.y }, ops: () => [trabajo2(P, 'hachar'), ...(P.mano ? [] : [['🪵 tomar un leño', () => { hacer(P, 'recoger', null, { suelta: 'flores', medio: [.5, () => { P.mano ||= 'tronco'; }] }); }]]), ...quehacer('entrar_lena')] }); }
    if (NINAS.has(P.q)) GANCHO.tocaCampo?.(x, y, c);   // (el arroyo, las flores, una mariposa: diversiones2d.js)
    for (const t of O.treesNear(x, y)) if (Math.abs(x - t.x) < 15 * t.s && y > t.y - 46 * t.s && y < t.y + 5) c.push({ p: 26 + Math.abs(x - t.x) / 4, titulo: '🌳 El árbol', a: libreCerca('afuera', t.x, t.y + 16), mira: t, ops: () => [...(NINAS.has(P.q) ? GANCHO.juegos?.('arbol', 4, t) || [] : []), ['📖 leer a la sombra', () => conLibro2(P, () => apoyarse2(P, t, 'leer_apoyada'))], ['💭 soñar despierta, apoyada', () => apoyarse2(P, t, 'soñar_apoyada')], ['🌿 sentarse a la sombra', () => apoyarse2(P, t)]] });
    const K = CORRAL; if (Math.min(Math.abs(x - K.x), Math.abs(x - K.x - K.w)) < 8 && y > K.y - 14 && y < K.y + K.h + 6 || Math.abs(y - K.y - K.h) < 10 && x > K.x - 6 && x < K.x + K.w + 6) c.push({ p: 20, titulo: '🪵 La cerca del corral', a: libreCerca('afuera', Math.max(K.x + 8, Math.min(K.x + K.w - 8, x)), K.y + K.h + 15), mira: null, ops: () => [['🐄 mirar las vacas', () => { P.ang = 0; hacer(P, 'acodarse'); }], ['🔨 clavar una tabla', () => aqui2(P, 'clavar', () => { P.ang = 0; hacer(P, 'clavar'); })]] });
  } else for (const m of PIEZAS[pz].muebles) { const j = sitioDeMueble(pz, m); if (!j) continue; const e = escalaBase(), pared = EN_PARED.has(m.cosa), w = (m.ma || (m.cosa === 'cama' ? 14 : m.cosa === 'sofa' ? 22 : m.cosa === 'silla' ? 7 : 12)) * e + 2, fondo = (m.mb || (m.cosa === 'cama' ? 25 : 8)) * PLANO_ * e + 3, alto = pared ? 40 : (m.alto || 20) * .9 * e;
    if (Math.abs(x - m.x) < w && y > m.y - fondo - alto && y < m.y + (pared ? 4 : fondo)) c.push({ p: 8 + Math.hypot(x - m.x, y - m.y + alto / 2) / 3, titulo: TITULO_V[j] || 'La silla', mueble: j, m, ops: () => opsMueble(P, pz, j) }); }
  return c.sort((a, b) => a.p - b.p)[0] || null; }
function mostrar(h){ const ops = h.ops(); if (!ops.length) return ui.cerrar(); const A = aroDe(h); ui.abrir({ titulo: h.titulo, sub: h.sub?.(), ops, donde: () => { const [x, y] = A.en(); return enPantalla(x, y - A.sube); } }); }
/* (lo que se aprieta: qué cosa, dónde tiene el pie y qué tan ancha es, para el aro y para el menú; lo que no se dibuja
   aparte —la cerca, el granero, un cantero—, solo el aro) */
function aroDe(h){ const o = h.quien || h.bicho, m = h.m;
  if (o) { const g = o === VACA || o === CABALLO || o === CARRO; return { ref: o, en: () => [o.x, o.y + (h.quien ? bajaDe(o) * .3 : 0)], r: g ? 40 : h.quien ? 17 : 13, sube: h.quien ? 28 : g ? 24 : 8 }; }
  if (m) { const pared = EN_PARED.has(m.cosa); return { ref: m, en: () => [m.x, m.y - (pared ? 18 : 0)], r: pared ? 20 : ({ mesa: (m.ma || 24) + 6, sofa: 26, cama: 22, silla: 11 }[m.cosa] || 17) * escalaBase(), chato: pared ? 1 : .45, sube: pared ? 0 : 14 }; }
  const q = h.puerta || h.mira || { x: h.toque[0], y: h.toque[1] }; return { ref: q, en: () => [q.x, q.y], r: h.puerta ? 17 : h.mira && O.BEDS.includes(q) ? 27 : 18, sube: h.puerta ? 0 : 12 }; }
let ARO = null;
GANCHO.apretar = (g, L) => { const ap = ui.ap; for (const o of L) if (o.ref && ap.de(o.ref)) { const d = o.d, r = o.ref; o.d = () => ap.con(g, r, r.x, r.y, d); }
  for (const r of ap.refs()) { const A = r.aro; if (A && A.pieza === VISTA_PZ) { const [x, y] = A.en(); L.push({ y: y - 10, d: () => ap.aro(g, r, x, y, A.r, A.chato) }); } } };
// (qué hay bajo el dedo: una puerta —se pasa por ella— o algo con su menú)
function bajoElDedo(e){ const x = (e.clientX - OX) / ESC, y = (e.clientY - OY) / ESC; if (ayudando(YO) || YO.carro === 0 || (MIRA_A && MIRA_A.pieza !== YO.pieza)) return null; let h = null;
  if (YO.pieza !== 'afuera') { for (const [a, d] of Object.entries(PIEZAS[YO.pieza].puertas)) if (Math.hypot(x - d.en[0], y - d.en[1]) < 16) h = { puerta: PUERTAS_V[YO.pieza + a] ||= { x: d.en[0], y: d.en[1] } }; }
  else if (Math.hypot(x - GG.x, y - (GG.y - 20)) < 26) h = { puerta: PUERTAS_V.casa ||= { x: GG.x, y: GG.y - 6 } };
  h ||= tocado(x, y); if (!h || (!h.puerta && !h.quien && !h.ops().length)) return null; h.toque = [x, y]; const A = aroDe(h); Object.defineProperty(A.ref, 'aro', { value: { ...A, pieza: YO.pieza }, writable: true, configurable: true, enumerable: false }); h.ref = A.ref; return h; }
const PUERTAS_V = {};
GANCHO.baja = e => { const h = bajoElDedo(e); ui.ap.baja(h?.ref || null); };
GANCHO.suelta = () => ui.ap.suelta();
function acercarse(h, x, y){
  const P = YO, abre = () => { P.tras = null; mostrar(h); }, pz = P.pieza;
  if (P.carro != null || h.quien === P) return abre();
  P.tras = h.quien ? { m: h.quien, abre, hasta: reloj + 15 } : null;   // (si justo le habla antes de llegar, el menú se abre igual)
  if (h.quien) { const Q = h.quien; if (distA(P, Q) < 46) { if (!P.post && !P.g) P.ang = angA(P, Q); return abre(); } const l = P.x < Q.x ? -1 : 1, q = [[l * 27, 2], [-l * 27, 2], [l * 20, 20], [0, 24]].map(([a, b]) => [Q.x + a, Q.y + b]).find(p => libre(pz, ...p)) || libreCerca(pz, Q.x + l * 27, Q.y + 6); return ir(P, ...q, () => { if (distA(P, Q) > 70 && Q.pieza === P.pieza && !h.otra) { h.otra = true; return acercarse(h, x, y); } P.ang = angA(P, Q); abre(); }); }   // (si mientras tanto se movió: una vez más)
  if (h.bicho) { const a = h.bicho, d = a === VACA || a === CABALLO || a === CARRO ? 62 : 36; if (a.quieta < 1e8) a.quieta = Math.max(a.quieta || 0, 12); a.moving = false; if (distA(P, a) < d + 8) return abre(); const l = P.x < a.x ? -1 : 1, q = libreCerca('afuera', a.x + l * d * .9, a.y + 14); return ir(P, ...q, () => { P.ang = angA(P, a); abre(); }); }
  if (h.mueble) { const j = h.mueble, m = h.m; if (P.sentadaEn && Math.hypot(P.x - m.x, P.y - m.y) < 40) return abre();   // (ya está ahí, sentada: no se para)
    const s = j !== 'mantequera' && j !== 'silla' && sitioPara(P, j, false), q = s && !s.desde ? [s.x, s.y] : s?.desde || libreCerca(pz, m.x, m.y + 18); if (Math.hypot(P.x - q[0], P.y - q[1]) < 12 && !P.post) return abre(); return ir(P, ...libreCerca(pz, ...q), () => { P.ang = s?.dir != null ? angDir(s.dir) : angA(P, m); abre(); }); }
  if (Math.hypot(P.x - h.a[0], P.y - h.a[1]) < 14) return abre();
  ir(P, ...libreCerca(pz, ...h.a), () => { if (h.mira) P.ang = angA(P, h.mira); else P.ang = 0; abre(); }); }
GANCHO.tocar = e => { const h = bajoElDedo(e); if (!h) return false; if (h.puerta) return false;   // (una puerta: por ahí se pasa)
  GANCHO.manual(); ui.ap.elige(h.ref); YO.apura = false; acercarse(h, ...h.toque); return true; };
// (la barra de lo que hay cerca ya no se ve: cada cosa tiene su menú; queda para el carrito, que se maneja desde ahí)
const barraDelCarro = () => { const v = YO.carro != null || CABALLO.guia || ayudando(YO) ? '' : 'none'; if (barraCerca.style.display !== v) barraCerca.style.display = v; };
// (los recados que tiene Ana, también en la barra)
GANCHO.recados = () => YO.q === 'ana' && !V.mandada('ana') ? V.recados('ana').map(r => [`🧺 ${r.titulo}`, () => V.pedir('ana', r.verbo, r.args)]) : [];

// ---------------------------------------------------------------- 🌳 todas las acciones, en un árbol (cuerpo/arbol.js)
// (las hace quien se maneja, desde lo que esté haciendo. Las maneras de andar quedan puestas, y da unos pasos para que se vean)
function unosPasos2(P, corre){ const d = corre ? 190 : 100, c = [90, 270, 180, 0, 135, 225, 45, 315].map(g => [P.x + Math.sin(g * Math.PI / 180) * d, P.y - Math.cos(g * Math.PI / 180) * d * .6]), p = c.find(q => libre(P.pieza, ...q)) || libreCerca(P.pieza, ...c[P.x > 200 ? 1 : 0]); P.apura = corre; ir(P, ...p); P.corre = corre && P.cola.length > 0; }
const aMano2 = f => (...x) => { YO.apura = null; GANCHO.manual(); f(YO, ...x); setTimeout(opciones, 50); };
Arbol.panel({ barra: abajo, E, GE, M: MOV, medida: () => { cv.style.height = innerHeight - Arbol.tapa + 'px'; },
  gesto: aMano2((P, n, asi) => { if (P.g?.nombre === n) return cortar(P); const po = GE.GESTOS[n].postura, sienta = GE.SE_SIENTA.has(GE.deQue(n));
    if (po !== 'de_pie' && po !== 'sentada' && ENTRAR[po] && (asi || !sienta) && !(GE.CON_QUE[n])) return P.post === po ? hacer(P, n) : ponerPostura(P, po, () => hacer(P, n));
    if (asi && po === 'de_pie' && P.post) return ponerPostura(P, null, () => hacer(P, n)); GANCHO.conUtiles(P, n, () => asi && po === 'de_pie' ? hacer(P, n) : hacerAqui(P, GE.deQue(n))); }),
  postura: aMano2((P, p) => ponerPostura(P, p === P.post ? null : p)), graba: aMano2((P, n) => accion(P, n)), capturada: aMano2((P, n) => accionBN(P, n)), salta: aMano2(P => saltar(P)),
  manera: aMano2((P, m, e) => { P.av.manera = { ...P.av.manera, [m]: e }; unosPasos2(P, m === 'correr'); }),
  cosa: (k, deja) => { const P = YO, U = { escoba: 'escoba', regadera: 'regadera' }[k]; if (!U || (deja && !P.utiles?.includes(U))) return false; aMano2(() => conUtiles2(P, deja ? null : U === 'escoba' ? 'barrer' : 'regar', () => {}))(); return true; } });

// ---------------------------------------------------------------- a vivir (cada uno, donde está a esta hora)
V.empezar(); for (const q of ['marilla', 'matthew']) { const o = V.orden(q); if (o) { const P = cuerpo(q); P.orden = o; P.t0 = reloj; const f = P.nOrden; sueltaSitio(P); P.post = null; P.trans = null;
  if (PIEZAS[o.lugar] && o.lugar !== 'afuera') { P.pieza = o.lugar; [P.x, P.y] = PIEZAS[o.lugar].libres[q === 'marilla' ? 0 : 1] || PIEZAS[o.lugar].libres[0]; } else { P.pieza = 'afuera'; [P.x, P.y] = libreCerca('afuera', ...puntoV(o)); } cumplir(q, o); } }
barraArriba(); opciones(); ui.pintar();

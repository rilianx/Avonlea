/* MARILLA Y MATTHEW, CON SU DÍA, Y EL MENÚ AL TOCAR ALGO (el playground en 3D: jugar.html, después de su guion).
   - Lo que hacen lo decide el mundo lógico (tools/mundo/vivo.js: el motor del lenguaje con las vidas de
     docs/lenguaje/vidas/); aquí, cada orden mueve un cuerpo con el mismo código que mueve a la jugadora (comoSi: por
     un momento «yo» es Marilla). Y de vuelta: cuándo llegó, dónde está Ana, qué contesta, con quién habla.
   - Es una aproximación: el patio de aquí es chico —el corral, la leña, la tina, la huerta—; el campo queda al borde; lo
     que está lejos —la iglesia, lo de la Sra. Lynde—, se va caminando hasta que se pierde de vista.
   - Un toque (sin arrastrar) en una cosa, un animal o alguien: sale al tiro un menú con lo que puede hacer, y
     al elegir, va y lo hace (dos toques: además se acerca corriendo). En el suelo: camina hasta ahí; dos toques, corre
   - LA CASA DE MUÑECAS: son los primeros días (Diana todavía no aparece, ni hay escuela). Ana también vive su día; cuando
     se le pide algo, lo hace, y al rato de no pedirle nada sigue sola (muneca3). Con ?todos, el playground de antes:
     todos los personajes, y Ana quieta hasta que se la mueva (así lo usan las pruebas; con ?casa, como lo ve quien juega)
   - Para conversar con alguien, lo llama: se detiene, contesta, y recién entonces se acerca y conversan (llamar). */
'use strict';
const SIN_OTRA = { on: false, x: 1e6, y: 1e6 };
const comoSi = (P, f) => { if (P === JUG) { const a = yo, b = otra; yo = JUG; otra = OTRA; try { return f(); } finally { yo = a; otra = b; } } const a = yo, b = otra; yo = P; otra = SIN_OTRA; try { return f(); } finally { yo = a; otra = b; } };
const CASITA = /[?&]casa\b/.test(location.search) || !(navigator.webdriver || /[?&]todos\b/.test(location.search));
// (quiénes viven su día: los de Tejas Verdes, y los de la Cuesta del Huerto —en el playground de antes, solo Marilla y Matthew—)
const BARRY3 = new Set(['diana', 'sra_barry', 'sr_barry', 'minnie_may']), TODOS3 = ['marilla', 'matthew', ...BARRY3], VIVEN3 = CASITA ? TODOS3 : TODOS3.slice(0, 2);
const OTRA = otra, qDe = P => P === JUG ? (k => k === 'ana' || TODOS3.includes(k) ? k : null)(claveDe(JUG.av)) : P.q;
const AGENTES = VIVEN3.map((q, i) => ({ q, av: A[q], x: 0, y: 260, rumbo: 180, v: 0, fase: i * .4, corre: 0, quieto: 1, modo: 'libre', postura: null, cola: [], trans: null, clip: null, area: 'piso0', lift: 0, desfase: 3 + i * 2, vive: true }));
CUERPOS.push(...AGENTES);
// (quien no es de Tejas Verdes hace los quehaceres en el lugar de Ana: ordeñar, llevar la leche)
const qQ = P => qDe(P) || (P === JUG ? 'ana' : null);
const cuerpo = q => qQ(JUG) === q ? JUG : AGENTES.find(P => P.q === q && P.vive) || null;
const dista = (P, Q) => Math.hypot(P.x - Q.x, P.y - Q.y), pisoDe = P => P.area === 'piso1' ? 1 : 0, mismaPieza = (P, Q) => P.area === Q.area && piezaEn(P)?.id === piezaEn(Q)?.id;
const acostada = P => P.postura === 'acostada' || (P.modo === 'gesto' && GE.deQue(P.g.nombre) === 'dormir'), quieta3 = P => !P.ir && !P.acercarse && P.modo !== 'trans' && !P.luego && !P.despues && !P.espera && !P.sigue;

// ---------------------------------------------------------------- los lugares del lógico, aquí
const PIEZA3 = id => CASA.piezas.find(p => p.id === id), GG3 = GEOGRAFIA.puntos.cocina[0].mapa;
const enHuella = (m, x, y, R) => pisa(m, ...enCosa(m, x, y), R);
const cabeEn = (pz, px, py) => { const M = RADIO + 3; if (px < pz.x + M || px > pz.x + pz.w - M || py < pz.y + M || py > pz.y + pz.h - M) return false; const [x, y] = CASA.enPlano(0, px, py), e = CASA.cual(px).escalera;
  if (e && px > e.x[0] - M && px < e.x[1] + M && py > e.y[0] - M && py < e.y[1] + M) return false;
  return !MUEBLES_CASA.some(m => m.lugar === pz.id && m.piso === pz.piso && m.huella && enHuella(m, x, y, RADIO + 1.5)); };
function sitioLibre(pz, azar){   // (un lugar desocupado de la pieza: el más al medio, o cualquiera)
  const L = []; for (let x = pz.x + 9; x < pz.x + pz.w - 8; x += 6) for (let y = pz.y + 9; y < pz.y + pz.h - 8; y += 6) if (cabeEn(pz, x, y) && !CUERPOS.some(Q => Q !== yo && !Q.lejos && Q.area === 'piso' + pz.piso && Math.hypot(CASA.delPlano(Q.x, Q.y)[0] - x, CASA.delPlano(Q.x, Q.y)[1] - y) < 16)) L.push([x, y]);
  if (!L.length) return [pz.x + pz.w / 2, pz.y + pz.h / 2]; if (azar) return L[Math.floor(Math.random() * L.length)];
  const cx = pz.x + pz.w / 2, cy = pz.y + pz.h / 2; return L.sort((a, b) => Math.hypot(a[0] - cx, a[1] - cy) - Math.hypot(b[0] - cx, b[1] - cy))[0]; }
const AFUERA3 = { cerca: [-255, 274, 0], corral: [-172, 321, 270], vaca: [-172, 321, 270], heno: [-172, 330, 290], tronco: [-393, 300, 90], granero: [-393, 283, 60], tina: [-72, 142, 0], porche: [108, 160, 180], huerta: [-153, -66, 270], gallinero: [-545, 198, 200], arbustos: [-90, 110, 0], tejas_verdes: [20, 130, 180], campo: [245, -120, 90] };
const LEJOS3 = 1000, REAL3 = { lago: [1712, 975, 180], 'h:os': [3040, 170, 0], huerto: [2990, 470, 90] };   // (adonde Ana de verdad va; a los demás se los pierde de vista)
// (un cuadrante del lógico: [x, y, hacia dónde mira]; nulo: demasiado lejos)
function punto3(o){
  const l = o.lugar, z = GEOGRAFIA.lugares[l]?.zona, f = (o.tipo !== 'va' && AFUERA3[o.junto_a]) || AFUERA3[l] || AFUERA3[z]; if (f) return f; const re = (yo === JUG || BARRY3.has(yo.q)) && REAL3[GEOGRAFIA.alias[l] || l]; if (re) return o.verbo === 'meterse_al_agua' ? [1714, 866, 20] : o.verbo === 'regar_las_flores' ? [2965, 180, 0] : /pasear|jugar|cuidar_el_huerto/.test(o.verbo) ? [re[0] + Math.random() * 110 - 55, re[1] - Math.random() * 35, re[2]] : re;
  const p = GEOGRAFIA.puntos[l] || GEOGRAFIA.puntos[GEOGRAFIA.alias[l]], [mx, my] = p?.[0]?.mapa || [GG3[0] + 2000, GG3[1] + 900], dx = mx - GG3[0], dy = GG3[1] - my, d = Math.hypot(dx, dy) || 1;
  if (d < LEJOS3) { const k = Math.min(1, 240 / d); return [dx * k, Math.min(120, dy * k), null]; }
  return [dx / d * 420, Math.min(60, dy / d * 420) - 60, null, true]; }
const irAfuera = (x, y, rumbo, luego, m) => irPorLaCasa(0, CASA.delPlano(x, y), rumbo ?? undefined, luego, m);
const MUEBLE_DE = { 'leñera': 'estufa', repisa: 'alacena', canasto: 'alacena', estante: 'ventana', armario: 'alacena', tapete: 'mesa', olla: 'estufa', 'sillón': 'sillon' };
const muebleDe = (pz, j) => { const L = MUEBLES_CASA.filter(m => m.lugar === pz.id && m.piso === pz.piso), k = MUEBLE_DE[j] || j; return L.find(m => m.id === k) || L.find(m => m.cosa === k) || null; };
// (de pie junto a un mueble, mirándolo: del lado que quede libre y más cerca; lo que cuelga del muro, de frente)
function junto3(m, P = yo){
  const pz = CASA.piezas.find(p => p.id === m.lugar && p.piso === m.piso), [a, b] = CASA.delPlano(P.x, P.y), h = m.huella ? m.huella.h : [4, 4], R = RADIO + 2.5, L = [];
  const g = (m.giro || 0) * Math.PI / 180, pon = (u, v) => { const x = m.en[0] + u * Math.cos(g) - v * Math.sin(g), y = m.en[1] + u * Math.sin(g) + v * Math.cos(g), q = CASA.delPlano(x, y); if (cabeEn(pz, ...q)) L.push(q); };
  for (const k of [0, -.5, .5, -.85, .85]) for (const l of [-1, 1]) { pon(k * h[0], l * (h[1] + R)); pon(l * (h[0] + R), k * h[1]); }
  for (let r = 14; !L.length && r < 60; r += 6) for (let i = 0; i < 16; i++) { const q = [m.pl[0] + Math.cos(i / 16 * 6.283) * r, m.pl[1] + Math.sin(i / 16 * 6.283) * r]; if (cabeEn(pz, ...q)) L.push(q); }
  const q = L.sort((s, t) => Math.hypot(s[0] - a, s[1] - b) - Math.hypot(t[0] - a, t[1] - b))[0] || sitioLibre(pz), w = CASA.enPlano(0, ...q); return { q, rumbo: rumboA({ x: w[0], y: w[1] }, { x: m.en[0], y: m.en[1] }) }; }
const lugarLogico = P => P.area === 'afuera' ? (MAPA.enAgua(P.x, P.y, 170) ? 'estanque_barry' : P.x > 2780 ? 'cuesta_del_huerto' : 'tejas_verdes') : piezaEn(P)?.id || null;

// ---------------------------------------------------------------- los cuerpos cumplen las órdenes («yo» es quien la cumple)
// (deja lo que hacía y queda de pie; después, f)
function deja3(){ yo.sigue = null; yo.ir = null; yo.acercarse = null; yo.luego = null; yo.despues = null; yo.medio = null; yo.espera = null; yo.alFin = null;
  if (yo.modo === 'gesto') { yo.sale = yo.g.postura === 'de_pie' && yo.dibujo ? { p: yo.dibujo.pose, t: 0 } : null; yo.modo = yo.g.postura === 'de_pie' ? 'libre' : 'postura'; yo.g = null; yo.usa = null; }
  if (yo.modo === 'clip') { yo.sale = yo.dibujo ? { p: yo.dibujo.pose, t: 0 } : null; yo.clip = null; yo.modo = 'libre'; } }
function dePie(f){ deja3(); if (yo.modo === 'trans') { yo.espera = () => dePie(f); return; } if (yo.modo === 'postura') { yo.luego = f; hacia(null); return; } f(); }
const ocupado3 = m => CUERPOS.some(Q => Q !== yo && !Q.lejos && (Q.silla === m || Q.ir?.m === m || (Q.postura === 'sentada' && Math.hypot(Q.x - m.en[0], Q.y - m.en[1]) < 14)));
const asiento3 = pz => MUEBLES_CASA.filter(m => m.lugar === pz.id && m.piso === pz.piso && (m.cosa === 'silla' || m.cosa === 'sofa') && !ocupado3(m)).sort((a, b) => (a.cosa === 'sofa' ? 0 : 1) - (b.cosa === 'sofa' ? 0 : 1) || Math.hypot(a.en[0] - yo.x, a.en[1] - yo.y) - Math.hypot(b.en[0] - yo.x, b.en[1] - yo.y))[0];
const ACOSTADA3 = /^(dormir|guardar_cama)$/;   // (dormir, o enferma en la cama)
function hacer3(o, listo){   // (la orden de hacer algo: hasta su sitio, y ahí. listo: ya lo está haciendo)
  const ge = GE.GESTOS[o.gesto] ? o.gesto : null, G = ge && GE.GESTOS[ge], pz = PIEZA3(o.lugar), luego = f => () => { f?.(); listo(); };
  if (o.verbo === 'jugar_sola' && yo === JUG && GANCHO.juega) return irAfuera(20, 60, null, luego(() => GANCHO.juega(true)));   // (a lo que se le ocurra: diversiones3d.js)
  if (POR_MITADES.test(o.verbo) && o.cosa) { const s = sitioDe3(o.cosa, o.lugar), gh = s?.mesa && o.verbo === 'poner' ? 'poner_en_la_mesa' : ge, h = () => { const k = nombreMano3(o.cosa); if (/^(tomar|poner)$/.test(o.verbo) && gh !== 'poner_en_la_mesa') return tomarAhi([s.en[0], s.en[1], s.mesa ? 25 : s.en[2]], k, o.verbo === 'poner'); yo.cosaGesto = k; hacerGesto(gh); }; if (s) return irSitio3(s, luego(h)); }
  if (!pz) { const c = { 'ordeñar': 'vaca', lavar_ropa: 'tina', hachar: 'tocon' }[ge];   // (afuera)
    if (c && sitioGesto(cosa(c), ge)) { const m = cosa(c), S = sitioGesto(m, ge); return irAfuera(S.pie[0], S.pie[1], S.rumbo, luego(() => { yo.usa = { m, nombre: ge, S }; hacerGesto(ge); }), m); }
    let [x, y, r] = punto3(o); if (/pasear/.test(o.verbo)) { x += Math.random() * 120 - 60; y -= Math.random() * 60; r = null; }
    if (ge === 'acodarse' || ge === 'clavar') [x, y, r] = AFUERA3.cerca; if (ge === 'regar' && o.lugar !== 'campo') [x, y, r] = AFUERA3.huerta; if (ge === 'dar_de_comer') [x, y, r] = AFUERA3.heno;
    return irAfuera(x, y, r, luego(() => ge ? hacerGesto(ge) : /^(sentada|agachada)$/.test(o.postura) && hacia(o.postura))); }
  const que = ge && GE.CON_QUE[GE.deQue(ge)], m = (ACOSTADA3.test(o.verbo) && muebleDe(pz, 'cama_' + qDe(yo))) || que && MUEBLES_CASA.find(q => q.cosa === que && q.lugar === pz.id && q.piso === pz.piso) || (ACOSTADA3.test(o.verbo) && (muebleDe(pz, 'cama_' + qDe(yo)) || muebleDe(pz, 'cama')));
  if (ACOSTADA3.test(o.verbo) && m && sitioGesto(m, 'dormir')) { const S = sitioGesto(m, 'dormir'); return irPorLaCasa(m.piso, CASA.delPlano(...S.pie), S.llega ?? S.rumbo, luego(() => { yo.usa = { m, nombre: 'dormir', S }; hacerGesto('dormir'); }), m); }
  if (m && sitioGesto(m, ge)) { const S = sitioGesto(m, ge); yo.vaA = S.p; yo.vaSilla = S.silla; return irPorLaCasa(m.piso, CASA.delPlano(...S.pie), S.llega ?? S.rumbo, luego(() => { yo.usa = { m, nombre: ge, S }; hacerGesto(ge); }), m); }
  const mc = !ge && o.postura === 'sentada' && o.junto_a === 'mesa' && MESA_DE_COMER.has(pz.id) && muebleDe(pz, 'mesa'), Sc = mc && sitioGesto(mc, 'comer');   // (a esperar en la mesa: donde va a comer)
  if (Sc?.silla) { yo.vaA = Sc.p; yo.vaSilla = Sc.silla; return irPorLaCasa(mc.piso, CASA.delPlano(...Sc.pie), Sc.rumbo, luego(() => { yo.silla = Sc.silla; hacia('sentada'); }), mc); }
  if ((ge && (GE.SE_SIENTA.has(GE.deQue(ge)) || G.postura === 'sentada')) || (!ge && o.postura === 'sentada')) { const s = (o.junto_a === 'mesa' && MUEBLES_CASA.find(q => q.lugar === pz.id && q.piso === pz.piso && q.id === 'silla_' + qDe(yo) && !ocupado3(q))) || asiento3(pz), v = ge && GE.enPostura(ge, 'sentada'); if (s) { sentarseEn(s, v || undefined); if (yo.ir) { const f = yo.ir.luego; yo.ir.luego = luego(f); } return; }
    return irPorLaCasa(pz.piso, sitioLibre(pz), null, luego(() => v ? hacerGesto(v) : hacia('sentada'))); }
  const j = o.junto_a && muebleDe(pz, o.junto_a), ya = piezaEn(yo) === pz;
  const [q, r] = j ? (s => [s.q, s.rumbo])(junto3(j)) : ge === 'barrer' ? [sitioLibre(pz, true), null] : ya ? [CASA.delPlano(yo.x, yo.y), yo.rumbo] : [sitioLibre(pz), null];
  const hace = luego(() => ge ? (POR_MITADES.test(o.verbo) && o.cosa && (yo.cosaGesto = nombreMano3(o.cosa)), hacerGesto(ge)) : o.postura === 'agachada' && hacia('agachada')); if (ya && !j && ge !== 'barrer') return hace(); irPorLaCasa(pz.piso, q, r, hace); }
function cumplir(q, o){
  const P = cuerpo(q); if (!P) return; P.nOrden = (P.nOrden || 0) + 1; P.orden = o; P.t0 = reloj; P.hace = false; P.abrio = !o?.abre; P.mitad = P.gesticula = false; P.sigue = null; const n = P.nOrden, vale = f => () => { if (P.nOrden === n) f(); };
  comoSi(P, () => {
    if (!o) return dePie(vale(() => conUtiles3(null, () => {})));   // (terminó: lo que usó, a su lugar)
    if (o.tipo === 'charla') return conversan(P, o);
    P.apura = !!o.corre; if (P !== JUG) P.lleva = null;
    const pone = () => { if (P !== JUG && o.tipo === 'hace' && !GE.GESTOS[o.gesto]) P.lleva = LLEVA3[o.mano] || null; };
    if (o.tipo === 'va') { const listo = vale(() => { P.hace = true; P.llego = true; }); if (P !== JUG) P.lleva = LLEVA3[o.mano] || null;
      return dePie(vale(() => conUtiles3(null, vale(() => { P.lejos = false; const pz = PIEZA3(o.lugar); if (pz) return piezaEn(yo) === pz ? listo() : irPorLaCasa(pz.piso, sitioLibre(pz), null, listo); const [x, y, r, lejos] = punto3(o); irAfuera(x, y, r, () => { if (lejos && P !== JUG) P.lejos = true; listo(); }); })))); }
    if (o.verbo === 'recibir') return dePie(() => {}); if (o.verbo === 'entregar' || o.verbo === 'regalar') return darse3(P, o, vale);
    if (P.lejos && !PIEZA3(o.lugar) && punto3(o)[3]) { P.hace = true; return; }
    // (en la misma silla y sin otra cosa que un mueble: solo cambia el gesto)
    // (ya sentado a la mesa, en su silla, y ahora a comer: ahí mismo)
    const me = P.silla && P.modo === 'postura' && P.postura === 'sentada' && piezaEn(P)?.id === o.lugar && GE.CON_QUE[GE.deQue(o.gesto || '')] === 'mesa' && muebleDe(piezaEn(P), 'mesa'), Sm = me && sitioGesto(me, o.gesto); if (Sm?.silla && Sm.silla === P.silla && Math.hypot(Sm.p[0] - P.x, Sm.p[1] - P.y) < 14) { P.hace = true; Object.assign(P, { x: Sm.p[0], y: Sm.p[1], rumbo: Sm.rumbo, usa: { m: me, nombre: o.gesto, S: Sm } }); hacerGesto(o.gesto); return; }
    const v = P.silla && (P.modo === 'postura' || P.modo === 'gesto') && piezaEn(P)?.id === o.lugar && !GE.CON_QUE[GE.deQue(o.gesto || '')] && (o.gesto ? GE.enPostura(o.gesto, 'sentada') : o.postura === 'sentada' && 'nada');
    if (v) { deja3(); P.hace = true; if (v !== 'nada') hacerGesto(v); return; }
    dePie(vale(() => { P.lejos = false; pone(); conUtiles3(o.gesto, vale(() => hacer3(P.abrio ? o : { ...o, gesto: o.abre }, vale(() => { P.hace = true; })))); })); }); }
const LLEVA3 = { vaso: 'vaso', taza: 'taza', libro: 'libro', plato: 'plato', flores: 'flores', pan: 'pan', manzana: 'manzana' };
// (cara a cara: los dos con lo suyo —hablar y escuchar, entregar y recibir—; sentadas, así como están)
function caraACara(P, Q, nombre, medio){
  for (const X of [P, Q]) comoSi(X, () => { if (X.modo === 'gesto' || X.modo === 'clip') deja3(); else { X.ir = null; X.luego = null; } X.v = 0; });
  const sent = [P, Q].map(X => X.modo === 'postura'); if (P.modo === 'trans' || Q.modo === 'trans') return false;
  for (const [X, Y, s] of [[P, Q, sent[0]], [Q, P, sent[1]]]) if (!s) X.rumbo = rumboA(X, Y);
  if (sent[0] || sent[1]) { for (const [X, n, s] of [[P, nombre, sent[0]], [Q, PAR[nombre] === 'escuchar' ? 'asentir' : PAR[nombre], sent[1]]]) comoSi(X, () => { const v = s ? GE.enPostura(n, X.postura) : n; if (!v || (s && acostada(X))) return; if (s) hacerGesto(v); else { X.g = { nombre: v, C: GE.clip(X.av, v), t: 0, postura: 'de_pie', cosa: X.cosaGesto }; X.modo = 'gesto'; } }); }
  else { for (const [X, Y, n] of [[P, Q, nombre], [Q, P, PAR[nombre]]]) { X.g = { nombre: n, C: GE.clip(X.av, n, conQuien(X.av, Y.av)), t: 0, postura: 'de_pie', cosa: P.cosaGesto || P.lleva || Q.lleva }; X.modo = 'gesto'; X.usa = null; }
    if (nombre === 'hablar') { const Ch = GE.charla([P.av, Q.av], [conQuien(P.av, Q.av), conQuien(Q.av, P.av)], l => ({ hizo: '', hizoOtra: '', lleva: (l ? Q : P).lleva, llevaOtra: (l ? P : Q).lleva, lado: 0 })); P.g.S = Ch.lado(0); Q.g.S = Ch.lado(1); }
    if (medio) P.medio = { nombre, f: .55, hacer: medio }; }
  return true; }
// (hasta el lado de alguien —a la distancia de conversar, donde quepa—, y ahí, f)
function alLado(P, Q, f){
  comoSi(P, () => dePie(() => { if (dista(P, Q) < 34 && P.area === Q.area) return f(); const pz = piezaEn(Q), L = [];
    const base = rumboA(Q, P); for (const da of [0, 40, -40, 80, -80, 120, -120, 180]) for (const r of [LEJOS, LEJOS + 7]) { const a = (base + da) * Math.PI / 180, x = Q.x + Math.sin(a) * r, y = Q.y + Math.cos(a) * r, q = CASA.delPlano(x, y); if (pz ? cabeEn(pz, ...q) : !CASA.dentro(...q) && !COSAS.some(m => m.huella && enHuella(m, x, y, RADIO + 1))) L.push(q); }
    irPorLaCasa(pz ? pz.piso : 0, L[0] || CASA.delPlano(Q.x + 26, Q.y), null, () => { P.rumbo = rumboA(P, Q); f(); }); })); }
function conversan(P, o){
  P.hace = true; const Q = cuerpo(o.con[0]), pz = PIEZA3(o.lugar);
  // (en el mundo ya están juntos, y su cuerpo todavía viene: primero llega; quien ya está, lo espera)
  const viene = X => X.vive || V.mandada(qQ(X)); if (Q && viene(P) && viene(Q) && !P.lejos && (pz ? piezaEn(P) !== pz : piezaEn(P) && !Q.lejos && !mismaPieza(P, Q))) { P.hace = false; const ya = () => { if (P.orden !== o) return; conversan(P, o); if (!o.primera && Q.orden?.tipo === 'charla' && Q.hace) comoSi(Q, () => conversan(Q, Q.orden)); };
    return dePie(() => { if (P.orden !== o) return; if (pz) return irPorLaCasa(pz.piso, sitioLibre(pz), null, ya); const [x, y, r] = punto3(o); irAfuera(x, y, r, ya); }); }
  if (!Q || Q.lejos || !mismaPieza(P, Q)) return; if (!o.primera && Q.vive) return;   // (la empieza la otra: la espera)
  if (Q === JUG && (JUG.modo === 'carro' || CA.guia)) return; P.hace = false; const va = () => { if (P.orden === o) { P.hace = true; caraACara(P, Q, 'hablar');  } };   // (el mundo espera a que llegue a su lado)
  if (dista(P, Q) < 44 || P.modo === 'postura') { if (P.modo === 'gesto') comoSi(P, deja3); return va(); } alLado(P, Q, va); }
const HABLAN = /hablar|escuchar|asentir/, callar = P => { if (P?.modo === 'gesto' && HABLAN.test(P.g.nombre)) comoSi(P, deja3); };

// ---------------------------------------------------------------- el mundo lógico, y los dos sentidos
const ui = VivosUI({ barra: arriba });
// (lo que dicen: si es una charla y alguno todavía viene, cuando llegue)
const porDecir = [], vienen3 = q => V.M.charlas().some(c => c.quienes.includes(q) && c.quienes.some(k => { const P = cuerpo(k); return P?.vive && !P.lejos && P.orden?.tipo === 'charla' && !P.hace; }));
const conFoco3 = q => { const f = GANCHO.foco() || JUG, k = f === JUG ? qDe(JUG) : f.q; return cuerpo(q) && q !== k && V.M.charlas().some(c => c.quienes.includes(q) && c.quienes.includes(k)); };
function digan3(){ while (porDecir.length && (reloj - porDecir[0].t0 > 45 || !vienen3(porDecir[0].q))) { const { q, t, piensa, marcas } = porDecir.shift(); if (/"grita"/.test(JSON.stringify(marcas || ''))) GANCHO.oyen?.(cuerpo(q), 'grita'); if (seVe(q)) ui.decir(q, t, piensa, marcas); else if (!piensa && conFoco3(q)) ui.decir('lejos', `${cuerpo(q).av.nombre || q}: ${t}`); } }   // (le habla a quien se mira, desde fuera del cuadro: se oye igual)
let MIRA_A = null, tEsta3 = 0, ultimaCh = null;
const seVe = q => { const P = cuerpo(q); return !!P && !P.lejos && (P.visto || P === (GANCHO.foco() || JUG)) && !!P.tope && P.tope[0] > -30 && P.tope[0] < W + 30 && P.tope[1] > -40 && P.tope[1] < H; };
GANCHO.foco = () => MIRA_A && MIRA_A.vive && !MIRA_A.lejos && MIRA_A.dibujo ? MIRA_A : null;
const TRAJES0 = Object.fromEntries(Object.keys(LENGUAJE.trajes).map(q => ['traje.' + q, A[q]?.traje || 'siempre']));   // (con qué traje empieza: el que tenía puesto, o ?traje=)
TRAJES0['sombrero.ana'] = 'puesto';   // (y con el sombrero puesto)
const DIA_URL = +(/[?&]dia=(\d+)/.exec(location.search) || [])[1] || 0, PRIMEROS = { dia: 4, quienes: VIVEN3, jugadoras: ['ana'], pasado: { 'tejas_verdes.hechos.primeros_dias': 1, ...TRAJES0 }, semilla: 1 + Math.floor(Math.random() * 1e6) };
const V = Vivo({ D: LENGUAJE, geo: GEOGRAFIA, mapas: GE.DEL_MOTOR, hora: 7, pasado: TRAJES0, ...(CASITA ? PRIMEROS : {}), ...(DIA_URL ? { dia: DIA_URL } : {}), mando: {
  orden(q, o){ const P = cuerpo(q); if (P && P.orden?.tipo === 'charla' && o?.tipo !== 'charla') { for (const x of P.orden.con) callar(cuerpo(x)); callar(P); } if (P === JUG) GANCHO.juega?.(false); if (o?.verbo === 'llamar_a_la_mesa' && (!P?.lejano)) aLaMesa3(q); if (P && P !== JUG && lejano3(P, o)) return; cumplir(q, o); if (P && P !== JUG && P.venia) acortar3(P); },
  dice(q, t, piensa, marcas){ porDecir.push({ q, t, piensa, marcas, t0: reloj }); }, seVe, lejos: q => !!cuerpo(q)?.lejos, cambio: () => ui.pintar(),
  ocupa(q){ const P = cuerpo(q); return P?.modo === 'trans' && !!P.trans?.C; },
  salta(q, o){ const P = cuerpo(q); if (!P || !o || (P === JUG && !JUG.vive)) return; if (o.tipo === 'charla') { P.hace = true; return; } if (P !== JUG && lejano3(P, o)) return; ponerEn(P, o); cumplir(q, o); },
  pregunta(p){ if (!p) return ui.preguntar(null); if (qDe(JUG) !== 'ana' || JUG.vive) return setTimeout(() => V.decideSola(), 600);
    if (p.tipo === 'charla') ui.preguntar('¿Qué dice Ana?', p.ops.map((t, i) => ['💬 ' + t, () => V.elegir(i)]));
    else ui.preguntar(`${p.de} le pide a Ana: ${p.recado || p.si}`, [['✔ ' + p.si, () => V.responder(true)], ['✖ ' + p.no, () => V.responder(false)]]); } } });
window.VIVO = V;
// (Marilla llama a comer: se oye en toda la casa y en el patio)
let llamo3 = -1e9; function aLaMesa3(q){ const L = LENGUAJE.logica.llamados.a_la_mesa[q]; if (!L) return; llamo3 = reloj; GANCHO.oyen?.(cuerpo(q), 'llama'); const t = L[Math.floor(Math.random() * L.length)]; setTimeout(() => seVe(q) ? ui.decir(q, t) : ui.decir('lejos', `📣 ${cuerpo(q)?.av.nombre || q}, desde la cocina: ${t}`), 900); }
// (ponerlo ahí, sin caminar: al empezar el día, o si algo no lo dejó llegar)
function ponerEn(P, o){ Object.assign(P, { ir: null, luego: null, despues: null, espera: null, medio: null, g: null, clip: null, trans: null, cola: [], postura: null, usa: null, enCama: null, silla: null, modo: 'libre', v: 0, utiles: [], sigue: null, lejos: false, r: null, ajuste: null });
  comoSi(P, () => { const pz = PIEZA3(o.lugar); if (pz) { P.area = 'piso' + pz.piso; P.lift = pz.piso ? CASA.ALTO : 0; [P.x, P.y] = CASA.enPlano(0, ...sitioLibre(pz)); } else { const [x, y, , l] = punto3(o); P.area = 'afuera'; P.lift = 0; P.x = x; P.y = y; P.lejos = !!l; } }); }
/* LO QUE PASA LEJOS: a más de LEJOS_Y de quien se mira —los Barry, desde Tejas Verdes; Marilla, desde lo de los Barry—, nadie camina:
   están donde el lógico dice, sin dibujarse ni hacer esperar al reloj. Al acercarse, siguen con su cuerpo lo que estaban haciendo;
   y quien viene de allá hasta acá, aparece por el camino, a la distancia en que se lo empieza a ver */
const LEJOS_Y = 1500, VEN_Y = 900, ojo3 = () => GANCHO.foco() || JUG;
function lejano3(P, o){ const F = ojo3(); if (!o) { if (P.lejano) P.orden = null; return !!P.lejano; } let d; comoSi(P, () => { const pz = PIEZA3(o.lugar); d = pz ? CASA.enPlano(0, pz.x + pz.w / 2, pz.y + pz.h / 2) : punto3(o); });
  if (Math.hypot(P.x - F.x, P.y - F.y) < LEJOS_Y && !P.lejano && P.orden) return false; if (Math.hypot(d[0] - F.x, d[1] - F.y) < LEJOS_Y) { P.venia = !!P.lejano; P.lejano = false; return false; }
  P.nOrden = (P.nOrden || 0) + 1; ponerEn(P, o); P.orden = o; P.t0 = reloj; P.hace = P.abrio = true; P.lejano = P.lejos = true; P.visto = false; return true; }
function acortar3(P){ P.venia = false; const I = P.ir, F = ojo3(); P.lejos = false; if (!I) return; while (I.pts.length > 1 && Math.hypot(P.x - F.x, P.y - F.y) > VEN_Y) { const [x, y] = I.pts[0], d = Math.hypot(x - P.x, y - P.y); if (Math.hypot(x - F.x, y - F.y) > VEN_Y) { P.x = x; P.y = y; I.pts.shift(); } else { let k = 0; for (; k < d && Math.hypot(P.x - F.x, P.y - F.y) > VEN_Y; k += 10) { P.x += (x - P.x) / d * 10; P.y += (y - P.y) / d * 10; } break; } } P.area = 'afuera'; P.lift = 0; }
function cercanos3(){ const F = ojo3(); for (const P of AGENTES) if (P.vive && P.orden) { const d = Math.hypot(P.x - F.x, P.y - F.y); if (P.lejano && d < LEJOS_Y - 100) { P.lejano = P.lejos = false; cumplir(P.q, P.orden); if (P.orden.tipo === 'hace' && !P.hace) P.llegando = reloj; } else if (!P.lejano && d > LEJOS_Y + 200 && !V.preso(P.q)) lejano3(P, P.orden); } }
// (hablarle a alguien: una charla del lenguaje, si hay una para ahora; si no, de lo que está haciendo)
function hablarle(Q){
  const q = qDe(JUG), habla = () => { if (!mismaPieza(JUG, Q) || acostada(Q)) return; if (q && V.M.charlas().some(c => c.quienes.includes(q) && c.quienes.includes(Q.q))) { V.retener(Q.q); V.retener(Q.q, false); return; }   // (ya iban a conversar)
    if (q) { V.esta(q, V.lugarDe(Q.q)); if (V.hablar(q, Q.q)) return; }
    if (V.preso(Q.q) || Q.modo === 'trans') return; const hace = V.que(Q.q).split(',')[0]; V.retener(Q.q); if (!caraACara(JUG, Q, 'hablar')) return V.retener(Q.q, false);
    ui.decir('yo', q === 'ana' ? ({ marilla: '¿Qué hace, Srta. Cuthbert?', matthew: '¿Qué hace, Sr. Cuthbert?', sra_barry: '¿Qué hace, Sra. Barry?', sr_barry: '¿Qué hace, Sr. Barry?' }[Q.q] || '¿Qué haces?') : '¿Qué hace?'); setTimeout(() => ui.decir(Q.q, /descansa|^va /.test(hace) ? 'Descanso un momento.' : /matthew|sr_barry/.test(Q.q) ? `Bueno... ya ves: ${hace}.` : /diana|minnie/.test(Q.q) ? `¡Mira! Ahora toca ${hace}.` : `¿No lo ves? Ahora toca ${hace}.`), 2600);
    JUG.hablaCon = Q; JUG.hablaHasta = reloj + 7; };
  if (q) V.soltar(q); llamar(Q, habla); }
function finDeHabla(){ const Q = JUG.hablaCon; JUG.hablaCon = null; callar(JUG); callar(Q); V.retener(Q.q, false); }
/* LLAMARLO: por su nombre —si está lejos, además con la mano—; a quien llama lo oye, deja lo que hacía, se da vuelta y
   contesta (V.retener: el mundo lo espera); recién entonces se acerca, y f. Si se va a otra cosa, o no llega, lo suelta */
const LLAMADOS = LENGUAJE.logica.llamados, comoLoLlama = Q => (LLAMADOS.dice[qDe(JUG)] || {})[Q === OTRA ? claveDe(Q.av) : Q.q] || `¡${Q.av.nombre}!`;
const responde3 = Q => { const L = LLAMADOS.responde[Q === OTRA ? claveDe(Q.av) : Q.q] || ['¿Sí?']; return L[Math.floor(Math.random() * L.length)].replace('{q}', JUG.av.nombre); };
function llamar(Q, f){
  noLlama(); if (dista(JUG, Q) < 46 && mismaPieza(JUG, Q) && !Q.ir && !(Q.v >= 3)) return alLado(JUG, Q, f);
  comoSi(JUG, () => dePie(() => { const L = JUG.llama = { Q, f, t0: reloj, hasta: reloj + 60, paso: 0 }; ui.decir('yo', comoLoLlama(Q)); GANCHO.oyen?.(JUG, 'llama');
    JUG.ir = { pts: [], rumbo: rumboA(JUG, Q), luego: () => { if (JUG.llama === L && dista(JUG, Q) > 90 && MOV.saludar && !JUG.lleva) accion('saludar'); } }; })); }
const noLlama = () => { const L = JUG.llama; if (!L) return; JUG.llama = null; if (L.paso && L.Q !== OTRA) V.retener(L.Q.q, false); };
const mira3 = (Q, dt) => { if (Q.modo ? Q.modo === 'libre' && !Q.ir : !Q.carro) Q.rumbo = suaveA(Q.rumbo, rumboA(Q, JUG), Math.min(1, dt * 6)); };
function llamando(dt){ const L = JUG.llama; if (!L) return; const Q = L.Q, t = reloj - L.t0, viva = Q !== OTRA;
  if (reloj > L.hasta || (viva ? Q.lejos || !Q.vive || acostada(Q) : !Q.on)) return noLlama();
  if (!L.paso && t > .6 && Q.modo !== 'trans') { L.paso = 1; L.t = reloj; if (viva) { V.retener(Q.q); comoSi(Q, deja3); } }
  if (L.paso) { if (viva && Q.ir) comoSi(Q, deja3); mira3(Q, dt); }
  if (L.paso === 1 && reloj - L.t > .5) { L.paso = 2; ui.decir(viva ? Q.q : 'otra', responde3(Q)); }
  if (L.paso === 2 && reloj - L.t > 1 && JUG.modo === 'libre') { L.paso = 3; JUG.apura = JUG.area === 'afuera' && dista(JUG, Q) > 110; const va = () => { if (JUG.llama !== L) return; JUG.llama = null; if (viva) V.retener(Q.q, false, true); f3(L.f); };
    if (viva) alLado(JUG, Q, va); else acercarse3({ que: 'otra', ref: Q }, va); }
  if (L.paso === 3 && !JUG.ir && JUG.modo === 'libre' && (L.quieta = (L.quieta || 0) + dt) > 1.5) noLlama(); else if (JUG.ir) L.quieta = 0; }   // (no hay por dónde llegar: que siga con lo suyo)
const f3 = f => comoSi(JUG, f);
const conViva = (Q, nombre, medio) => () => llamar(Q, () => { if (V.preso(Q.q) || Q.modo === 'trans') return; V.retener(Q.q); if (!caraACara(JUG, Q, nombre, medio)) return V.retener(Q.q, false); JUG.hablaCon = Q; JUG.hablaHasta = reloj + 5; });

GANCHO.luz = () => { const l = ui.luz(V.hora()); return l && yo.area !== 'afuera' ? l.replace(/[\d.]+\)$/, x => (parseFloat(x) * .5).toFixed(3) + ')') : l; };
GANCHO.manual = () => { quieta3s = 0; if (JUG.vive) muneca3(false); ui.cerrar(); noLlama(); JUG.apura = false; JUG.toque = null; CA.meta = null; if (MIRA_A) { MIRA_A = null; ui.pintar(true); } JUG.espera = JUG.sigue = null; const q = qQ(JUG); if (q && V.mandada(q)) { V.soltar(q); JUG.orden = null; } if (JUG.hablaCon) finDeHabla(); };
/* LA MUÑECA: suelta (JUG.vive), hace su día como los demás —las órdenes del lógico van a su cuerpo—; tomada, espera. Se la toma
   al pedirle algo o moverla; y cuando terminó lo que se le pidió y pasa un rato sin otra cosa, se suelta: poco, si quedó de pie;
   más, si quedó haciendo algo —leyendo, sentada—; al tiro, si llaman a comer. Mientras se elige en un menú, espera */
let quieta3s = 0, tomada3 = false; const RATO3 = { libre: 7, ocupada: 45, a_comer: 2.5 };
function muneca3(si){
  if (qDe(JUG) !== 'ana' || !!JUG.vive === si) return; quieta3s = 0; if (si) { if (V.mandada('ana')) V.soltar('ana'); } else { GANCHO.juega?.(false); callar(JUG); }
  JUG.vive = si; JUG.orden = null; if (!si) V.esta('ana', lugarLogico(JUG) || 'tejas_verdes'); V.manejar('ana', !si); pintaMuneca(); }
function sola3s(dt){
  if (!CASITA || JUG.vive || tomada3 || qDe(JUG) !== 'ana') return; const JU = GANCHO.juega;
  if (ui.abierto() || JUG.modo === 'carro' || CA.guia || JUG.con || JUG.llama || JUG.hablaCon || V.mandada('ana') || V.pendiente() || JU?.jugando() || JUG.alFin || /_el_sombrero$/.test(JUG.g?.nombre || '') || dedo || teclas.size || V.M.charlas().some(c => c.quienes.includes('ana')) || JUG.ir || JUG.modo === 'trans' || JUG.modo === 'clip' || JUG.g?.nombre === 'ordeñar') { quieta3s = 0; return; }
  quieta3s += dt; if (quieta3s > (reloj - llamo3 < 60 ? RATO3.a_comer : JUG.modo === 'libre' ? RATO3.libre : RATO3.ocupada)) muneca3(true); }
const bMuneca = document.createElement('button'); let txM = ''; bMuneca.title = 'Ana: que viva sola, o que se quede quieta hasta que le pidas algo';
function pintaMuneca(){ const t = JUG.vive ? `🪆 Ana: ${V.que('ana')}` : tomada3 ? '🪆 quieta' : '🪆 contigo'; if (t !== txM) bMuneca.textContent = txM = t; bMuneca.classList.toggle('si', !!JUG.vive); }
bMuneca.onclick = () => { if (JUG.vive) { GANCHO.manual(); tomada3 = true; comoSi(JUG, () => dePie(() => {})); } else { tomada3 = false; muneca3(true); } pintaMuneca(); };
if (CASITA) { arriba.prepend(bMuneca); Object.assign(bMuneca.style, { maxWidth: '46vw', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }); for (const k of Object.keys(botonesAv)) botonesAv[k].style.display = 'none'; for (const b of [bOtra, bRestr, bRopa, bMed, bCara, bSol]) b.style.display = 'none'; for (const e of arriba.querySelectorAll('select, .prueba')) e.style.display = 'none'; }   // (se maneja a Ana; los demás viven. Lo de probar el dibujo, con ?todos)
let quienEra = qDe(JUG);
let botonSalto = null;
/* (mojada, de los dos lados: si el cuerpo se mojó o se secó, lo sabe el lógico; si el lógico dice otra cosa —se secó junto a la estufa, o se metió al lago cuando nadie miraba—, el cuerpo) */
let moj3 = null, tMoj3 = 0; function mojar3(){ const q = qDe(JUG); if (q !== 'ana' && q !== 'diana') return;
  if (moj3 && q === 'ana' && reloj > tMoj3) { tMoj3 = reloj + 1.5; const Ma = cuerpo('marilla'); if (Ma?.vive && mismaPieza(Ma, JUG) && !acostada(Ma) && V.hablar('marilla', 'ana', 'empapada')) tMoj3 = reloj + 200; }   // (Marilla la ve chorreando: no espera a terminar lo suyo)
  const cu = (JUG.mojada?.n || 0) > .12, lo = V.mojada(q); if (moj3 === null) moj3 = lo; if (cu === lo) { moj3 = lo; return; }
  if (cu !== moj3) V.mojada(q, cu); else if (lo) Agua3d.moja(JUG); else JUG.mojada = null; moj3 = V.mojada(q); }
GANCHO.cuadro = dt => { mojar3(); botonSalto?.(); if (V.deTrajes.pone(V, A, D.vestir)) botonTraje(); llamando(dt); if (JUG.toque && !JUG.ir && !JUG.luego && JUG.modo !== 'trans') JUG.toque = null;
  llevan3(); const qj = qDe(JUG); if (qj !== quienEra) { for (const k of JUG.utiles || []) soltar3(JUG, k); JUG.buscaba = null; if (JUG.hablaCon) finDeHabla(); if (quienEra) V.soltar(quienEra); quienEra = qj; JUG.orden = null;
    for (const P of AGENTES) { const suya = P.q !== qj; if (P.vive === suya) continue; P.vive = suya; const i = CUERPOS.indexOf(P); if (!suya) { CUERPOS.splice(i, 1); if (MIRA_A === P) MIRA_A = null; } else CUERPOS.push(P); P.orden = null; V.manejar(P.q, !suya); if (suya && V.orden(P.q)) ponerEn(P, V.orden(P.q)); } }
  cercanos3(); for (const P of CUERPOS) { if (P !== JUG && !P.lejos) comoSi(P, () => { if (!P.visto) P.r = null; pasoCuerpo(dt); });
    if (P.espera && P.modo !== 'trans') { const f = P.espera; P.espera = null; comoSi(P, f); }
    const q = qQ(P), o = P.orden; if (P.lejano) { V.llego(q); continue; } if (!q || !o || !(P.vive || V.mandada(q))) continue; if (P === JUG && GANCHO.juega?.jugando()) { if (P.vive && P.hace) V.llego(q); continue; }
    if (P.hace && quieta3(P)) V.llego(q);
    // (ya llamó: ahora, lo que hace mientras los espera)
    if (o.abre && !P.abrio && P.hace && !P.g && P.modo === 'libre' && quieta3(P) && !V.preso(q)) { P.abrio = true; comoSi(P, () => hacer3(o, () => {})); continue; }
    // (los que terminan pronto lo suyo —clavar una vez, servir— y siguen con eso: otra vez)
    if (o.tipo === 'hace' && P.hace && !P.lejos && GE.GESTOS[o.gesto] && !P.g && P.modo !== 'clip' && quieta3(P) && reloj - P.t0 > 4 && !V.preso(q) && !/dormir|dejar|recoger|entregar|recibir|sombrero/.test(o.verbo + o.gesto)) { P.t0 = reloj; const v = P.modo === 'postura' ? GE.enPostura(o.gesto, P.postura) : o.gesto; if (v) comoSi(P, () => hacerGesto(v)); }
    if (P.vive && acostada(P) && Math.floor(reloj / 5) !== Math.floor((reloj - dt) / 5) && seVe(q)) ui.decir(q, '💤'); }
  const ch = qj && V.M.charlas().find(c => c.quienes.includes(qj)); tEsta3 += dt;
  if (tEsta3 > .4) { tEsta3 = 0; if (qj && !JUG.vive && !V.mandada(qj)) { const Q = ch && cuerpo(ch.quienes.find(q => q !== qj)), cerca = AGENTES.find(P => P.vive && !P.lejos && JUG.area === 'afuera' && P.area === 'afuera' && dista(P, JUG) < 60);
      if (!(Q && mismaPieza(Q, JUG) && dista(Q, JUG) < 110 && !JUG.ir)) V.esta(qj, cerca && !V.preso(cerca.q) ? V.lugarDe(cerca.q) : lugarLogico(JUG) || 'tejas_verdes'); } }
  if (ultimaCh && !ch) callar(JUG); ultimaCh = ch || null;
  if (JUG.hablaCon && (reloj > JUG.hablaHasta || JUG.ir || !mismaPieza(JUG, JUG.hablaCon))) finDeHabla();
  sola3s(dt); V.tick(dt); digan3(); ui.pintar(); if (CASITA) pintaMuneca();
  ui.colocar(dt, q => { if (q === 'lejos') return [W / 2, 130]; if (q === 'otra') { const T = TOCABLES.find(T => T.que === 'otra'); return T ? [T.t[0], T.t[1] - 8] : null; } const P = q === 'yo' ? JUG : cuerpo(q); return P && P.tope && (q === 'yo' ? P.visto || !GANCHO.foco() : seVe(q)) ? [P.tope[0], P.tope[1] - 8] : null; }); };
// (lo que dice el globo, con la boca; y lo que pide el guion, con la cara y la cabeza)
GANCHO.boca = (P, pose) => { const b = ui.boca(P === JUG ? 'yo' : P.q) || (P === JUG && qQ(JUG) ? ui.boca(qQ(JUG)) : null) || (P === OTRA ? ui.boca('otra') : null); if (!b || !pose) return pose; const p = { ...pose, cara: Habla.cara(pose.cara, b.p, b.t, b.hay) }; Habla.conCabeza(p, b.p, b.t, b.hay); return p; };
GANCHO.conUtiles = (n, f) => qQ(JUG) && DM3.UTILES[GE.deQue(n)] ? conUtiles3(n, f) : f();
// (siempre a la vista: andando, el brinco; sentada, o haciendo algo, primero se para)
const salta3 = () => { if (JUG.clip?.nombre === 'saltar' || JUG.modo === 'trans' || JUG.modo === 'carro' || CA.guia) return; if (JUG.modo === 'libre') return saltar(); GANCHO.manual(); alzada(saltar)(); };
GANCHO.salta = salta3; botonSalto = ui.salto(salta3, () => JUG.modo !== 'carro' && !CA.guia && !GANCHO.foco());
ui.reloj(V, { quienes: VIVEN3, nombres: { marilla: 'Marilla', matthew: 'Matthew', diana: 'Diana', sra_barry: 'Sra. Barry', sr_barry: 'Sr. Barry', minnie_may: 'Minnie May' }, mirando: () => MIRA_A?.q || null, ver: q => { MIRA_A = q ? AGENTES.find(P => P.q === q) : null; if (MIRA_A?.lejos) ui.decir('yo', `${MIRA_A.av.nombre} ${V.que(q)}: queda lejos.`); } });

// ---------------------------------------------------------------- tocar algo: el menú; y al elegir, va y lo hace
const EMOJI3 = { marilla: '👩', matthew: '👨', diana: '👧', sra_barry: '👩', sr_barry: '👨', minnie_may: '👧' }, TITULO3 = { mesa: '🪵 La mesa', sofa: '🛋 El sofá', silla: '🪑 La silla', estufa: '🔥 La estufa', fregadero: '🧽 El fregadero', cama: '🛏 La cama', ventana: '🪟 La ventana', espejo: '🪞 El espejo', perchero: '👒 El perchero', estante: '🫙 Las repisas', mantequera: '🧈 La mantequera', lavatorio: '💧 El lavatorio', banquito: '🪑 El banquito' };
// (hacer algo del menú: de pie, si hace falta; lo que se hace sentada, así como está)
// (sola3: lo que sabe llegar solo, desde donde esté. Lo demás se hace al lado de la cosa: el menú primero la acerca)
const alzada = f => () => { dejaClip(); dePie(f); }, sola = f => Object.assign(f, { sola: true }), sola3 = f => sola(alzada(f)), gestoSuelto = (n, r) => aqui3(n, r);
const existe3 = n => !!GE.GESTOS[n];
function opsMueble3(m){
  const pz = piezaEn(yo), ops = [], pone = (t, f) => ops.push([t, f]), aqui = CON_MUEBLE[m.cosa] || [], cocina = MESA_DE_COMER.has(m.lugar);
  if (m.cosa === 'silla' || m.cosa === 'sofa') { pone('🪑 sentarse', alzada(() => sentarseEn(m))); for (const [n, t] of [['leer', '📖 leer'], ['coser', '🧵 coser'], ['tejer', '🧶 tejer'], ['beber', '☕ tomar té']]) { const v = GE.enPostura(n, 'sentada'); if (v && (n !== 'beber' || m.cosa === 'sofa')) pone(t, alzada(() => sentarseEn(m, v))); } return ops; }
  for (const [n, t] of aqui) if (m.cosa !== 'mesa' || cocina || ['beber', 'tomar_cordial', 'un_sorbo', 'marearse_sentada', 'llorar_a_la_mesa'].includes(n)) if (comoSi(yo, () => sitioGesto(m, n))) pone(t, alzada(() => conUtiles3(n, () => conMueble(m, n))));
  if (m.cosa === 'mesa') { if (cocina && sitioGesto(m, 'planchar')) pone('👕 planchar', alzada(() => conUtiles3('planchar', () => conMueble(m, 'planchar')))); if (sitioGesto(m, 'servir')) pone('🍷 servir un vaso', alzada(() => conUtiles3('servir', () => conMueble(m, 'servir'))));
    if (yo.lleva === 'botella') ops.unshift(['⬇ dejar la botella', alzada(() => dejarBotella(m))]); else if (BOTELLA.donde === 'mesa' && BOTELLA.m === m && !yo.lleva) ops.unshift(['🍾 tomar la botella', alzada(recogerBotella)]); }
  if (m.cosa === 'ventana') pone('👀 mirar por la ventana', alzada(() => mirarVentana(m)));
  if (m.cosa === 'cama') pone('🛏 sentarse en el borde', alzada(() => sentarseEn(m)));
  if (m.cosa === 'cama' && m.lugar === 'pieza' && qQ(yo)) for (const [t, args] of V.deTrajes.ops(V, qQ(yo))) pone(t, sola(() => pedir3('cambiarse', args)));
  if (m.puertas && yo.lleva !== 'botella') pone('🍾 buscar la botella en el armario', alzada(() => BOTELLA.donde !== 'armario' ? seFue3('botella', 'la botella') : conUtiles3('buscar_la_botella', () => conMueble(m, 'buscar_la_botella'))));
  if (m.cosa === 'perchero') { const s = qDe(yo) === 'ana' && elSombrero(yo); if (s === 'puesto') pone('👒 colgar el sombrero', sola3(() => conSombrero3(m, 'sacarse_el_sombrero'))); else if (s === m.lugar) pone('👒 ponerse el sombrero', sola3(() => conSombrero3(m, 'ponerse_el_sombrero'))); }
  const mirando = r => gestoSuelto(...r); if (m.cosa === 'espejo') { pone('🪞 mirarse', alzada(() => hacerGesto(existe3('mirarse') ? 'mirarse' : 'asentir'))); }
  if (m.cosa === 'lavatorio') pone('💧 lavarse las manos', gestoSuelto('fregar'));
  if (m.cosa === 'caja' || m.cosa === 'estante') { if (existe3('sacar_de_la_alacena')) pone('🫙 buscar algo', gestoSuelto('sacar_de_la_alacena')); else pone('✋ buscar algo', alzada(() => accion('tomar de la mesa'))); }
  return ops; }
const deBarra3 = re => opciones().filter(([t]) => re.test(t)).map(([t, f]) => [t, alzada(f)]);
// (un quehacer del lenguaje, hecho por quien se maneja: el motor da los pasos —ir, tomar, llevar, dejar—. Solo si ahora se puede)
function pedir3(verbo, args){ const q = qQ(JUG), hace = () => { V.esta(q, lugarLogico(JUG) || 'tejas_verdes'); V.pedir(q, verbo, args || [q]); }; if (JUG.lleva) return dePie(() => aSuLugar3(hace)); hace(); }
function quehacer3(verbo){ const v = LENGUAJE.verbos[verbo], q = qQ(JUG); return v && V.puede(verbo, [q]) ? [[`${v.icono || '🧺'} ${v.opcion || verbo.replace(/_/g, ' ')}`, sola(() => pedir3(verbo))]] : []; }
function opsCosa3(m){
  const G = (n, t) => [t, trabajar3(m.id, n)];
  if (m.cosa === 'gallina') return [['🌽 echarles maíz', sola(() => echarMaiz3())], ['👀 mirarlas', gestoSuelto('buscar_con_la_vista')]];
  if (m.id === 'vaca') return [...opsVaca3(), ['✋ acariciarla', alzada(acariciarVaca)], ['🌾 darle heno', gestoSuelto('dar_de_comer')], ...quehacer3('llevar_a_pastear'), ...quehacer3('traer_la_vaca')];
  if (m.id === 'caballo' || m.id === 'carro') return [...deBarra3(/carrito|enganchar|suba|baje/), ...(m.id === 'caballo' ? [['✋ acariciarlo', alzada(() => accion('tocar algo'))], ['🌾 darle heno', gestoSuelto('dar_de_comer')]] : [])];
  if (m.id === 'libro') return deBarra3(/libro/);
  if (m.cosa === 'cerca') return [['🐄 mirar las vacas', gestoSuelto('acodarse', 0)], ['🔨 clavar una tabla', gestoSuelto('clavar', 0)]];
  const juega = (s, k) => qDe(JUG) === 'ana' || qDe(JUG) === 'diana' ? (GANCHO.juegos?.(s, k, m) || []).map(([t, f]) => [t, sola(f)]) : [];
  if (m.cosa === 'agua' || m.cosa === 'nada') return [...juega('agua', 6), ...juega('vertiente', 2)]; if (m.cosa === 'flores_del_campo') return juega('flores', 7);
  if (m.cosa === 'arbol') return [...juega('arbol', 4), [NINAS() || yo.lleva === 'libro' ? '📖 leer a la sombra' : '📖 leer bajo el árbol', alzada(() => conLibro3(() => apoyarse(m, 'leer_apoyada')))], ['💭 soñar despierta, apoyada', alzada(() => apoyarse(m, 'soñar_apoyada'))], ['🌿 sentarse a la sombra', alzada(() => apoyarse(m))]];
  if (m.id === 'tocon') return [['🪓 partir leña', trabajar3('tocon', 'hachar')], ...quehacer3('entrar_lena')];
  if (m.id === 'tina') return [...(L => L.length ? L : [G('lavar_ropa', '👕 lavar un paño')])([...quehacer3('lavar_la_ropa'), ...quehacer3('lavar_ropa')]), ...quehacer3('entrar_la_ropa')];
  if (m.cosa === 'cantero') return [['🚿 regar', gestoSuelto('regar')], ['⛏ trabajar la tierra', gestoSuelto('azadonar')], ['🌸 cosechar', () => { const f = gestoSuelto('recoger'); yo.sueltaGesto = 'flores'; f(); yo.sueltaGesto ||= yo.g ? null : 'flores'; }], ...quehacer3('regar_huerta')];
  if (m.cosa === 'lago' || m.cosa === 'bote') return quehacer3('meterse_al_agua');
  return []; }
function opsViva3(Q){
  const n = Q.av.nombre, q = qDe(JUG); if (acostada(Q)) return [[Q.q === 'matthew' ? '🤫 dejarlo dormir' : '🤫 dejarla dormir', () => {}]];
  const ops = [[`🗣 conversar con ${n}`, () => hablarle(Q)]];
  if (yo.lleva && !Q.lleva) ops.push([`🤲 darle ${NOMBRES[yo.lleva]}`, conViva(Q, 'entregar', () => { const k = JUG.lleva; if (!k) return; Q.lleva = Q.guarda = k; JUG.lleva = null; pasaA(k, 'otra'); })]);
  if (q === 'ana' || q === 'diana') for (const [k] of V.carga(q)) ops.push(k === 'leche' ? ['🥛 darle la leche', () => pedir3('llevarle_la_leche', [q, Q.q])] : [`🤲 darle ${V.titulo(k)}`, () => hablarle(Q)]);
  if (Q.guarda && Q.lleva === Q.guarda && !yo.lleva) ops.push([`🙌 pedirle ${NOMBRES[Q.guarda]}`, conViva(Q, 'recibir', () => { const k = Q.guarda; JUG.lleva = k; Q.lleva = Q.guarda = null; pasaA(k, 'yo'); })]);
  ops.push(['👋 saludar', () => { dejaClip(); if (yo.modo === 'libre') { yo.rumbo = rumboA(yo, Q); accion('saludar'); } ui.decir(Q.q, Q.q === 'matthew' ? 'Hola... sí.' : `Hola, ${yo.av.nombre}.`); }], ['🙏 pedirle perdón', conViva(Q, 'pedir_perdon')], [`🤝 perdonar a ${n}`, conViva(Q, 'perdonar')]);
  if (q === 'ana') for (const r of V.recados('ana')) if (r.de === Q.q) ops.push([`🧺 ${r.titulo} (se lo prometió)`, () => V.pedir('ana', r.verbo, r.args)]);
  return ops; }
const opsOtra3 = () => [['🗣 conversar con ' + otra.av.nombre, sola(() => llamar(otra, () => conOtra('hablar')))], ...deBarra3(/dárselo|darle|pedirle|del brazo|soltarla|suba|baje/), ['👋 saludar', sola3(() => { yo.rumbo = rumboA(yo, otra); accion('saludar'); })], ['🙏 pedirle perdón', alzada(() => conOtra('pedir_perdon'))], ['🤝 perdonar', alzada(() => conOtra('perdonar'))]];
// (¿qué hay bajo el dedo? lo más al centro; una persona gana a un mueble)
function tocado3(x, y){
  const L = TOCABLES.filter(T => Math.abs(x - T.x) < Math.max(T.w, 16) && y > T.y0 - 6 && y < T.y1 + 8).map(T => ({ T, p: Math.abs(x - T.x) / Math.max(T.w, 16) + Math.abs(y - (T.y0 + T.y1) / 2) / (T.y1 - T.y0 + 12) + ({ cuerpo: -1, otra: -1, botella: -.6, util: -.45, mariposa: -.5, ave: -.55 }[T.que] || 0) + (T.ref.id === 'libro' ? -.6 : 0) + (T.ref === yo ? 1.3 : 0) + (T.que === 'puerta' || T.que === 'escalera' ? .3 : 0) }));
  return L.sort((a, b) => a.p - b.p)[0]?.T || null; }
/* (el sitio al lado de la cosa, donde se hace lo que se hace con ella: { x, y, area, rumbo, m }; null, si no hay que ir) */
function sitio3(T){
  const m = T.ref, w = (x, y, rumbo, area = yo.area, sin) => ({ x, y, rumbo, area, sin }), aqui = w(yo.x, yo.y, yo.rumbo);
  if (T.que === 'util') return w(m.pie[0], m.pie[1], m.rumbo, m.area);
  if (T.que === 'otra' || T.que === 'cuerpo') { if (dista(yo, m) < 46) return { ...aqui, rumbo: rumboA(yo, m) }; const a = rumboA(m, yo) * Math.PI / 180; return w(m.x + Math.sin(a) * 27, m.y + Math.cos(a) * 27, (a * 180 / Math.PI + 180) % 360); }
  if (T.que === 'mueble') { if ((yo.silla === m || yo.usa?.m === m) && yo.modo !== 'libre') return aqui; const s = junto3(m), [x, y] = CASA.enPlano(0, ...s.q); return w(x, y, s.rumbo); }
  if (T.que === 'cosa' && m.huella) { if (aCosa(m, yo.x, yo.y) < 14) return aqui; const s = delanteDe(m, yo.x, m.id === 'cerca' ? Math.min(yo.y, m.en[1] - 5) : yo.y); return w(s.p[0], s.p[1], s.rumbo); }
  const e = m.en; if (!e) return aqui; if (Math.hypot(e[0] - yo.x, e[1] - yo.y) < 40) return { ...aqui, rumbo: rumboA(yo, { x: e[0], y: e[1] }) };
  const a = rumboA({ x: e[0], y: e[1] }, yo) * Math.PI / 180; return w(e[0] + Math.sin(a) * 30, e[1] + Math.cos(a) * 30, (a * 180 / Math.PI + 180) % 360); }
// (como si ya estuviera ahí: qué podría hacer)
function comoAhi(T, f){ const s = T.ref === JUG || T.que === 'cuerpo' || T.que === 'mariposa' || T.que === 'ave' || T.que === 'puerta' ? null : sitio3(T); if (!s) return f(); const a = { x: yo.x, y: yo.y, area: yo.area, rumbo: yo.rumbo };
  Object.assign(yo, { x: s.x, y: s.y, area: s.area, rumbo: s.rumbo }); try { return f(); } finally { Object.assign(yo, a); } }
const LEJOS_CORRE3 = 260;   // (lo que se elige del menú: si queda lejos, va corriendo)
// (el menú, al tiro, desde donde esté; dice si hay algo que hacer. Al elegir, lo que no sabe llegar solo se hace al lado)
function menu3(T){
  const m = T.ref, t = TOCABLES.find(o => o.ref === m) || T, [titulo, sub, ops] = comoAhi(T, () => T.que === 'ave' ? [NATURAL3.tituloAve(m), null, NATURAL3.opsAve(m)] : m === JUG ? [`${EMOJI3[qDe(JUG)] || '🧑'} ${JUG.av.nombre}`, null, opsYo3()] : T.que === 'puerta' ? ['🚪 La puerta', null, opsPuerta3()] : T.que === 'cuerpo' ? [`${EMOJI3[m.q] || '🧑'} ${m.av.nombre}`, V.que(m.q), opsViva3(m)] : T.que === 'otra' ? ['🧑 ' + otra.av.nombre, null, opsOtra3()] : T.que === 'mariposa' ? ['🦋 Una mariposa', null, GANCHO.juegos?.('mariposa', 5) || []] : T.que === 'botella' ? ['🍾 La botella', null, deBarra3(/botella/)] : T.que === 'util' ? [tituloUtil(m.k), null, opsUtil3(m)]
    : T.que === 'cosa' ? [`${m.emoji} ${m.nombre[0].toUpperCase()}${m.nombre.slice(1)}`, null, opsCosa3(m)] : [m.puertas ? '🗄 El armario' : TITULO3[m.cosa] || (m.id === 'sillon' ? '🛋 El sillón' : m.id === 'comoda' ? '🗄 La cómoda' : m.id === 'baul' ? '🧳 El baúl' : '🗄 La alacena'), null, opsMueble3(m)]);
  let en = [t.x, (t.y0 + t.y1) / 2]; if (!ops.length) return ui.cerrar(), false;
  const solas = m === JUG || T.que === 'cuerpo' || T.que === 'mariposa' || T.que === 'ave' || T.que === 'util' || T.que === 'puerta', hace = f => () => comoSi(JUG, () => { const e = m.en || [m.x, m.y]; JUG.toque = null; JUG.apura = e[0] != null && Math.hypot(e[0] - JUG.x, e[1] - JUG.y) > LEJOS_CORRE3; if (solas || f.sola) f(); else acercarse3(T, f); });
  ui.abrir({ titulo, sub, ops: ops.map(([t, f]) => [t, hace(f)]), donde: () => { const q = TOCABLES.find(o => o.ref === m); return en = q ? [q.x, (q.y0 + q.y1) / 2] : en; } }); return true; }
// (tocarse a sí misma: lo que lleva, los recados, a dónde ir, y lo que no necesita ninguna cosa)
// (el sombrero, tocándose a sí misma: va al perchero más a mano, o adonde lo dejó)
function opsSombrero3(){ if (qDe(JUG) !== 'ana' || lugarLogico(JUG) === 'cuesta_del_huerto') return []; const s = elSombrero(JUG), m = percheroDe(s === 'puesto' ? pisoDe(JUG) && JUG.area !== 'afuera' ? 'pieza' : 'cocina' : s); if (!m) return [];
  return [s === 'puesto' ? ['👒 sacarse el sombrero', alzada(() => conSombrero3(m, 'sacarse_el_sombrero'))] : ['👒 ponerse el sombrero', alzada(() => conSombrero3(m, 'ponerse_el_sombrero'))]]; }
const opsYo3 = () => [...opsCarga3(), ...opsSombrero3(), ...deBarra3(/^(🧺|⬇ dejar|📖 leer|✋ soltarla)/), ...(yo.postura ? [['🧍 pararse', () => dePie(() => {})]] : []),
  ...[['🌿 sentarse en el suelo', 'sentada_suelo'], ['⬇ agacharse', 'agachada'], ['🛏 acostarse', 'acostada'], ...(NINAS() ? [['🐛 echarse de guata', 'boca_abajo']] : [])].filter(([, p]) => p !== yo.postura).map(([t, p]) => [t, alzada(() => hacia(p))]),
  ['⤴ saltar', alzada(saltar)], ...(GANCHO.grita ? [['📣 gritar', alzada(() => GANCHO.grita())], ['🤕 caerse', alzada(() => GANCHO.cae())]] : []), ...['bailar', 'saludar'].filter(n => MOV[n]).map(n => [n === 'bailar' ? '💃 bailar' : '👋 saludar', alzada(() => accion(n))]), ...deBarra3(/^(🏠|🪜 subir a la pieza|⬇ bajar a|🍳 ir|🛋 ir|🕰 ir|🌳)/)];
// (la puerta de adelante, desde adentro; por las otras, se pasa)
const opsPuerta3 = () => deBarra3(/^(🌳|🚪)/);
function pasar3(T){
  const pu = T.ref, piso = pisoDe(yo), aca = piezaEn(yo); if (T.que === 'escalera') return dePie(() => piso ? irPorLaCasa(0, sitioLibre(PIEZA3(CASA.casaDe(aca.id).sube))) : irPorLaCasa(1, sitioLibre(PIEZA3(CASA.casaDe(aca.id).sube.replace('escalera', 'pasillo')))));
  if (yo.area === 'afuera') return dePie(() => irPorLaCasa(0, sitioLibre(PIEZA3(pu.de[0]))));
  const pz = PIEZA3(pu.de.find(q => q !== aca?.id)); if (!pz) return;
  // (al otro lado, a un par de pasos de la puerta: el sitio libre más cercano)
  const L = []; for (let x = pz.x + 9; x < pz.x + pz.w - 8; x += 6) for (let y = pz.y + 9; y < pz.y + pz.h - 8; y += 6) if (cabeEn(pz, x, y)) L.push([Math.abs(Math.hypot(x - pu.en[0], y - pu.en[1]) - 28), [x, y]]);
  const q = L.sort((a, b) => a[0] - b[0])[0]?.[1] || sitioLibre(pz); dePie(() => irPorLaCasa(pz.piso, q)); }
// (hasta su lado, y ahí f; por la puerta o la escalera, se pasa)
function acercarse3(T, f = () => {}){
  const m = T.ref; if (m === JUG) return f(); if (seCruza3(T)) return pasar3(T); if (T.que === 'cuerpo') return alLado(JUG, m, f);
  if (T.que === 'puerta' || T.que === 'mariposa' || T.que === 'ave') return f(); const s0 = sitio3(T); if (Math.hypot(s0.x - yo.x, s0.y - yo.y) < 1 && s0.area === yo.area) { if (yo.modo === 'libre') yo.rumbo = s0.rumbo; return f(); }
  dejaClip(); dePie(() => { const s = sitio3(T); if (Math.hypot(s.x - yo.x, s.y - yo.y) < 8) { yo.rumbo = s.rumbo; return f(); }
    irPorLaCasa(s.area === 'piso1' ? 1 : 0, CASA.delPlano(s.x, s.y), s.rumbo, f); }); }
const seCruza3 = T => T.que === 'escalera' || (T.que === 'puerta' && (T.ref.tipo !== 'afuera' || yo.area === 'afuera'));
const bajo3 = (x, y) => GANCHO.foco() || JUG.modo === 'carro' || CA.guia ? null : tocado3(x, y);
/* (un toque —doble: el segundo de dos seguidos—. En algo: su menú, al tiro; dos toques, además se acerca corriendo. En una
   puerta o la escalera, pasa. En el suelo —o en lo que no tiene nada que hacer—, camina hasta ahí; dos toques, corre) */
GANCHO.tocar = (x, y, doble) => {
  if (GANCHO.foco()) { GANCHO.manual(); return; } if (CA.guia) return;   // (mirando a otro: vuelve a quien se maneja)
  if (doble && JUG.toque) { ui.cerrar(); JUG.apura = true; if (CA.meta) CA.meta.corre = true; return; }
  const T = bajo3(x, y); GANCHO.manual(); JUG.apura = !!doble;
  if (T && seCruza3(T)) { JUG.toque = { x, y }; return pasar3(T); }
  if (T) { ui.ap.elige(T.ref); if (menu3(T)) { if (doble) acercarse3(T); return; } }
  alSuelo3(x, y); };
/* EL SUELO BAJO EL DEDO. Del punto de la pantalla sale una recta hacia el mundo (rayo3: por dónde pasa a cada altura): si
   antes de llegar al suelo choca con el muro de la pieza —o, afuera, con la casa o el granero—, va hasta su pie; si pasa
   por una puerta, al otro lado. Y de ahí, al sitio libre más cercano */
function destino3(x, y){
  const piso = pisoDe(yo), z = piso ? CASA.ALTO : 0, P = rayo3(x, y, z); if (!P) return null; const pz = piezaEn(yo), plan = h => { const q = rayo3(x, y, z + h); return q && CASA.delPlano(q[0], q[1]); };
  if (yo.area === 'afuera') { const casas = COSAS.filter(m => m.cosa === 'edificio' && m.huella), solido = p => CASA.dentro(...CASA.delPlano(p[0], p[1])) || casas.some(m => enHuella(m, p[0], p[1], RADIO + 2));
    let q = P; for (let h = 120; h >= 0; h -= 3) { const p = rayo3(x, y, h); if (p && solido(p)) { q = rayo3(x, y, h + 3) || p; for (let k = 6; k < 60 && solido(q); k += 3) q = rayo3(x, y, h + k) || q; break; } }
    const d = Math.hypot(q[0] - yo.x, q[1] - yo.y), k = Math.min(1, 1500 / (d || 1)); q = [yo.x + (q[0] - yo.x) * k, yo.y + (q[1] - yo.y) * k]; for (let i = 0; i < 3; i++) for (const m of COSAS) if (m.huella && !m.agua) q = fuera(m, q, RADIO + 2 + (m.huella.blando || 0)); return { piso: 0, q: CASA.delPlano(...q) }; }
  const en = ([a, b], p) => a > p.x && a < p.x + p.w && b > p.y && b < p.y + p.h, piezas = CASA.piezas.filter(p => p.piso === piso), puertas = CASA.puertas.filter(p => p.piso === piso && p.de?.includes(pz?.id));
  let q = plan(0), va = piezas.find(p => en(q, p)) || pz; if (!pz) return null;
  if (!en(q, pz)) for (let h = 2; h < CASA.ALTO * .9; h += 2) { const p = plan(h); if (p && en(p, pz)) { if (h < 44 && puertas.some(d => Math.hypot(d.en[0] - p[0], d.en[1] - p[1]) < 13)) break; q = p; va = pz; break; } }
  let mejor = null; for (let a = va.x + 8; a <= va.x + va.w - 8; a += 3) for (let b = va.y + 8; b <= va.y + va.h - 8; b += 3) { const d = Math.hypot(a - q[0], b - q[1]); if (d < (mejor?.d ?? 1e9) && cabeEn(va, a, b)) mejor = { d, q: [a, b] }; }
  return mejor && { piso, q: cabeEn(va, ...q) ? q : mejor.q }; }
function alSuelo3(x, y){
  if (JUG.modo === 'carro') { const p = rayo3(x, y, 0); if (p) { CA.meta = { x: p[0], y: p[1], corre: JUG.apura, t: reloj }; JUG.toque = { x, y }; } return; }
  const D = destino3(x, y); if (!D) return; JUG.toque = { x, y }; const va = () => { irPorLaCasa(D.piso, D.q); if (!JUG.ir) JUG.toque = null; }; if (JUG.clip?.anda) va(); else alzada(va)(); }
// (la cosa bajo el dedo se hunde, y el aro: en el suelo, a sus pies —detrás de ella—; en lo de la pared, a su alrededor)
GANCHO.baja = (x, y) => ui.ap.baja(bajo3(x, y)?.ref || null); GANCHO.suelta = () => ui.ap.suelta();
const FONDO3 = new Map();
GANCHO.apretada = (g, ref, o) => { if (!ui.ap.de(ref)) return; FONDO3.set(ref, Math.min(FONDO3.get(ref) ?? 1e9, o.d)); const T = TOCABLES.find(t => t.ref === ref), f = o.f; o.fijo = null; if (T) o.f = () => ui.ap.con(g, ref, T.x, T.y1, f); };
GANCHO.aros = (g, cosas) => { for (const r of ui.ap.refs()) { const T = TOCABLES.find(t => t.ref === r); if (!T) continue; const pared = D.EN_LA_PARED.has(r.cosa);
    cosas.push({ d: (FONDO3.get(r) ?? E.hondura(T.en3)) - .01, f: () => ui.ap.aro(g, r, T.x, pared ? (T.y0 + T.y1) / 2 : T.y1, Math.max(14, T.w * (T.w > 60 ? 1 : 1.2)), pared ? 1 : Math.max(.22, Math.sin(E.camara.alto * Math.PI / 180))) }); } FONDO3.clear(); };
// (en la barra de abajo: hablarle a quien esté cerca, y los recados de Ana)
GANCHO.opciones = () => [...AGENTES.filter(P => P.vive && !P.lejos && !acostada(P) && mismaPieza(P, JUG) && dista(P, JUG) < 60).map(P => [`🗣 conversar con ${P.av.nombre}`, () => hablarle(P)]),
  ...(qDe(JUG) === 'ana' && !V.mandada('ana') ? V.recados('ana').map(r => [`🧺 ${r.titulo}`, () => V.pedir('ana', r.verbo, r.args)]) : [])];

// ---------------------------------------------------------------- 🌳 todas las acciones, en un árbol (arbol.js)
// (las hace quien se maneja, desde lo que esté haciendo. Las maneras de andar quedan puestas, y da unos pasos para que se vean)
const PASEO3 = [0, 180, 90, -90, 45, -45, 135, -135];
function unosPasos3(corre){ const d = corre ? 260 : 130; JUG.apura = corre; const pz = piezaEn(yo);
  if (pz) { let m = null; for (let a = pz.x + 10; a < pz.x + pz.w - 8; a += 6) for (let b = pz.y + 10; b < pz.y + pz.h - 8; b += 6) { const w = CASA.enPlano(pz.piso, a, b), l = Math.hypot(w[0] - yo.x, w[1] - yo.y); if (l > (m?.l || 20) && cabeEn(pz, a, b)) m = { l, q: [a, b] }; } return m && irPorLaCasa(pz.piso, m.q); }
  const va = g => { const a = (yo.rumbo + g) * Math.PI / 180; return [yo.x + Math.sin(a) * d, yo.y + Math.cos(a) * d]; }, sirve = p => !CASA.dentro(...CASA.delPlano(...p)) && !MAPA.enAgua(p[0], p[1], 20) && COSAS.every(m => !m.huella || aCosa(m, ...p) > RADIO + 6), p = PASEO3.map(va).find(sirve); if (p) irAfuera(...p); }
Arbol.panel({ barra: abajo, E, GE, M: MOV, medida: tam,
  gesto: (n, asi) => { GANCHO.manual(); if (JUG.g?.nombre === n && JUG.modo === 'gesto') return hacerGesto(n); if (!asi) { if (JUG.modo === 'gesto' || JUG.modo === 'clip') deja3(); return hacerAqui(n); } const f = () => hacerGesto(n); if (JUG.postura && JUG.postura === GE.GESTOS[n].postura) { deja3(); return f(); } alzada(f)(); },
  postura: p => { GANCHO.manual(); if (JUG.modo === 'gesto' || JUG.modo === 'clip') deja3(); hacia(p); },
  graba: n => { GANCHO.manual(); alzada(() => accion(n))(); }, capturada: n => { GANCHO.manual(); alzada(() => accionBN(n))(); }, salta: () => salta3(),
  manera: (m, e) => { GANCHO.manual(); delete E.MANERA_FIJA[m]; const av = yo.av; av.manera0 ??= av.manera || null; av.manera = { ...av.manera, [m]: e }; alzada(() => unosPasos3(m === 'correr'))(); },
  cosa: (k, deja) => { const u = k === 'escoba' || k === 'regadera' ? k : null; GANCHO.manual();
    if (k === 'libro') { const L = cosa('libro'); if (deja) return yo.lleva === 'libro' && (alzada(dejarLibro)(), true); return L.donde === 'suelo' && yo.area === 'afuera' && Math.hypot(L.en[0] - yo.x, L.en[1] - yo.y) < 420 && (alzada(recogerLibro)(), true); }
    if (!u) return false; const tiene = JUG.utiles?.includes(u); if (deja) return tiene && (alzada(() => conUtiles3(null, () => {}))(), true); if (!tiene) alzada(() => buscar3(u, () => {}))(); return true; } });

// ---------------------------------------------------------------- a vivir (cada uno, donde está a esta hora)
V.empezar(); for (const P of AGENTES) { const o = V.orden(P.q); if (o && !lejano3(P, o)) { ponerEn(P, o); cumplir(P.q, o); } }
if (CASITA) { muneca3(true); const o = V.orden('ana'); if (o) { ponerEn(JUG, o); JUG.rumbo = 180; cumplir('ana', o); } }   // (y Ana, en lo suyo)
ui.pintar();

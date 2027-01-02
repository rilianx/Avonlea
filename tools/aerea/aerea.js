/* LA ESCENA, EN 2D: una escena grabada por el motor (tools/mundo/escena.js → tools/cuerpo/escenas/<escena>.js), vista de
   arriba y de frente, como el juego: las personas del 3D —fotos del esqueleto (personas.js), con los mismos gestos que la
   escena 3D (gestos.js: DEL_MOTOR)— en las piezas de Tejas Verdes, con los muebles del 3D (piezas.js).
   - Una pieza a la vez, como en el juego: la de quien habla (o la de quien acaba de hacer algo). Entre pieza y pieza, por
     sus puertas: la de afuera, la escalera de la cocina, las del vestíbulo. 🏠: las tres piezas juntas.
   - Lo que hace cada una lo dice el motor: adónde va, junto a qué (la estufa, la mesa, el sofá, el armario, la puerta),
     sentada o de pie, qué tiene en la mano, con qué gesto, qué deja en la mesa. Aquí solo se decide dónde se para
     (cada pieza tiene sus sitios: junto a la estufa, las sillas de la mesa…) y por dónde camina (rodeando los muebles).
   - Las líneas van en globos; la narración, arriba.
   - 🎥: la vista se acerca y se aleja sola, según las intenciones de cámara del guion (cuerpo/intencion.js); con dos dedos
     —o la rueda— manda quien mira, hasta el doble toque.
   ?escena=te; &casa (las tres piezas); &pausa. Para probar: AEREA.irA(segundos), AEREA.estado(). */
'use strict';
const E = Esqueleto, D = Dibujo, GE = Gestos, { GESTO, POR_VERBO, MANO, MAREA } = GE.DEL_MOTOR;
const ES = ESCENAS[0], QS = Object.keys(ES.quienes), HAY_TROPIEZOS = Humano.guion(ES);   // (los tropiezos al caminar: cuerpo/humano.js)
// ---------------------------------------------------------------- afuera: el mapa del juego
// (quien sale por la puerta de la cocina sale al campo del juego —afuera.js—, delante de la casa; los lugares que están en el
// mapa —el puente—, donde están: en px del mapa)
ES.pasos = GE.DEL_MOTOR.delCamino(ES.pasos);
const enMapa = l => { const x = ES.lugares?.[l]; return x?.mapa && !x.adentro ? x.mapa : null; }, PUERTA_C = Afuera.PUERTA;
PIEZAS.campo = { id: 'campo', nombre: 'afuera', campo: true, muebles: [], obst: [], libres: [[PUERTA_C[0], PUERTA_C[1] + 30]], camino: (a, z) => Afuera.porCamino(a, z),
  puertas: { cocina: { en: [PUERTA_C[0], PUERTA_C[1] + 4], fuera: [PUERTA_C[0], PUERTA_C[1] - 8] } }, sitios: { umbral: () => ({ x: PUERTA_C[0], y: PUERTA_C[1] + 26, dir: 2 }) } };
PZ.push('campo'); PIEZAS.cocina.puertas.campo = PIEZAS.cocina.puertas.afuera;
const piezaR = r => (r.junto_a === 'umbral' && r.lugar === 'cocina') || enMapa(r.lugar) ? 'campo' : pieza(r.lugar);

// ---------------------------------------------------------------- cada persona
const CORRE = 96, RAPIDO = 54, DESPACIO = 18, DEL_BRAZO = 40;   // (px por segundo, caminando: en el juego, unos 26 a 40)
const PER = {}; let AG = null;   // (lo que se toma y se deja en la cocina: cuerpo/agarres.js)
ESTADO_PIEZAS.botellaFuera = () => QS.some(q => PER[q]?.mano === 'botella') || AG.tiene('botella');
ESTADO_PIEZAS.gesto = (pz, m) => { for (const q of QS) if (PER[q].visible && PER[q].pieza === pz) { const c = cambioDeGesto(PER[q].pose?.objetos, m); if (c) return c; } return null; };
/* (EL SOMBRERO: lo que dice el motor —puesto, o en qué perchero—; mientras se lo pone o se lo saca, lo que dice el gesto; y hasta que
   pase a otra cosa, como quedó) */
function elSombrero(P, p){ const e = P.rec, s = e?.sombrero, es = /_el_sombrero$/; if (!s) return P.pieza === 'campo' ? 'puesto' : 'guardado';
  if (es.test(P.g?.nombre || '')) { const d = p?.paja?.en; if (d) P.somb = d === 'puesto' ? d : P.pieza; } else if (!P.somb || !es.test(e.que || '')) P.somb = s; return P.somb; }
ESTADO_PIEZAS.sombrero = () => PER.ana?.somb;
ESTADO_PIEZAS.cosas = (pz, m) => pz === 'cocina' && MUEBLES_A[m.id] ? AG.en(m.id, R.t) : [];
let ESCALA3 = null; const escala3 = () => ESCALA3 ||= medirEscala(); ESTADO_PIEZAS.escala = escala3;
// (de la pantalla a las medidas del 3D: a lo ancho y hacia el fondo)
const aMundo = (x, y) => [x / escala3(), -y / (escala3() * PLANO_)];
const MUEBLES_A = Object.fromEntries(['mesa', 'alacena'].map(id => [id, PIEZAS.cocina.muebles.find(m => m.id === id)]));
const enMundo = (P, s) => { const [x, y] = aMundo(s.x, s.y), C = P.g?.C, r = s.sentada && E.armar(P.av, C ? C.cuadros[0] : E.transicion(P.av, 'sentarse', 99, { dir: 4 }).pose);
  return { q: P.q, av: P.av, x, y, z: r ? Math.max(0, (s.alto || D.ASIENTO_SILLA) - (r.cadera[2] - r.m.fondo * .95)) : 0, rumbo: s.dir * 90, pose: E.POSTURAS[s.sentada ? 'sentada' : 'de_pie'] }; };
function agarresNuevos(){
  const A = Agarres.nuevo({ muebles: Object.fromEntries(Object.entries(MUEBLES_A).map(([k, m]) => [k, { en: aMundo(m.x, m.y), alto: m.alto, ma: m.ma || m.a / 2, mb: m.mb || m.b / 2 }])),
    puesto: (q, otra) => { const o = QS.find(o => (o !== q) === !!otra); return o ? enMundo({ q: o, av: PER[o].av }, { ...PIEZAS.cocina.sitios.mesa(o, true), sentada: true }) : null; } });
  for (const [c, p] of Agarres.LOZA) A.pon(c, 'alacena', p); return A; }
// (cada vez que alguien empieza un gesto, deja de hacerlo o se va: qué toma y qué deja)
function agarrar(P){
  const anda = P.p.moving || !!P.trans, r = P.rec, k = anda ? 'anda' + P.mano : P.g ? 'g' + P.g.nombre + P.g.t0 : 'r' + r?.s + r?.que; if (k === P.agarre) return; P.agarre = k;
  const mu = !anda && P.pieza === 'cocina' && MUEBLES_A[r?.junto_a] ? r.junto_a : null, dir = Math.round(P.p.ang / 45) / 2;
  AG.empieza(P.q, { gesto: P.g?.nombre || null, motor: MANO[P.mano], mueble: mu, anda: !mu, yo: mu ? enMundo(P, { x: P.p.x, y: P.p.y, dir, sentada: P.p.sit, alto: P.asiento?.alto }) : null }, R.t); }
// (quien espera afuera, en el umbral; la puerta se abre con el gesto de quien la abre —GE.trasPuerta—, y queda como la dejó)
const enUmbral = P => P.visible && P.pieza === 'escalera' && P.p.y <= PIEZAS.escalera.sitios.umbral().y + .5;
let PUERTA_AB = 0;
ESTADO_PIEZAS.entrada = pz => { if (pz !== 'escalera') return null; const P = QS.map(q => PER[q]).find(enUmbral); if (!P && !PUERTA_AB) return null; return { abierta: PUERTA_AB, persona: c => P && dibujarPersona(c, P) }; };
// (p: dónde está, hacia dónde mira —ang: 0 al fondo, 90 a la derecha—, si camina o está sentada; g: el gesto que hace, desde cuándo;
// trans: sentándose o levantándose)
function nueva(q){ return { q, azar: Humano.semilla('tropiezos ' + q), av: Avatares[q] || Avatares.ana, p: { x: 0, y: 0, ang: 180, moving: false, sit: false }, fase: 0, g: null, trans: null, asiento: null, mareada: false, pose: null, pieza: null, visible: false, cola: [], rec: null, mano: null, gesto: null, mira: null, paseo: null, desde: 0, fin: null }; }
// (ir: a una pieza —o afuera—, a un sitio; por las puertas que haga falta; al llegar, sentarse o mirar hacia donde dice)
function ir(P, a, sitio){
  // (ya está sentada ahí: sigue sentada, no se levanta para volver a sentarse)
  if (P.p.sit && P.trans?.n !== 'levantarse' && sitio?.sentada && P.pieza === a && P.asiento && Math.hypot(P.asiento.x - sitio.x, P.asiento.y - sitio.y) < 3) { P.cola = []; P.paseo = null; P.fin = null; return; }
  if (P.tendida) { if (sitio?.tendida && P.pieza === a) return; P.baja = { de: [P.p.x, P.p.y], a: P.tendida, k: 0 }; P.tendida = P.echa = null; }   // (se levanta por donde se echó; y si ya está tendida ahí, ahí sigue)
  P.cola = []; P.paseo = null;
  const ruta = rutaPiezas(P.visible ? P.pieza : null, a);
  let pz = ruta[0], pos = P.baja ? P.baja.a.slice() : [P.p.x, P.p.y];
  if (P.p.sit) { const s = P.asiento, de = s?.desde || [P.p.x, P.p.y + 12]; P.cola.push({ levantarse: E.TRANSICIONES.levantarse.dur, x: de[0], y: de[1] }); pos = de.slice(); }   // (primero se levanta, y sale por el lado de la silla)
  if (!P.visible && ruta.length > 1) {   // (viene de afuera, o de donde no se veía: aparece en la puerta de la primera pieza)
    const sig = ruta[1], d = PIEZAS[sig].puertas[pz === 'afuera' ? 'afuera' : pz] || Object.values(PIEZAS[sig].puertas)[0];
    P.cola.push({ salto: sig, x: d.fuera[0], y: d.fuera[1] }); pos = d.fuera.slice(); pz = sig; ruta.shift();
    if (sitio?.umbral && ruta.length === 1) { P.cola.push({ x: sitio.x, y: sitio.y }); P.fin = sitio; return; }   // (se queda afuera, en el umbral)
    P.cola.push({ x: d.en[0], y: d.en[1] }); pos = d.en.slice(); }
  for (let i = 1; i < ruta.length; i++) {
    const sig = ruta[i], d = PIEZAS[pz]?.puertas[sig];
    if (d) { for (const w of camino(pz, pos, d.en)) P.cola.push({ x: w[0], y: w[1] }); P.cola.push({ x: d.fuera[0], y: d.fuera[1] }); }
    if (sig === 'afuera') { P.cola.push({ salto: null }); pz = 'afuera'; break; }
    const e = PIEZAS[sig].puertas[pz]; P.cola.push({ salto: sig, x: e.fuera[0], y: e.fuera[1] }); P.cola.push({ x: e.en[0], y: e.en[1] }); pos = e.en.slice(); pz = sig; }
  if (pz !== 'afuera' && sitio) { for (const w of camino(pz, pos, sitio.desde || [sitio.x, sitio.y])) P.cola.push({ x: w[0], y: w[1] }); }
  P.fin = sitio || null;
  if (!P.cola.length) llegar(P); }
function llegar(P){ const s = P.fin; P.p.moving = false; if (!s) return; if (s.dir != null) P.p.ang = s.dir * 90; if (s.tendida) { P.tendida = [P.p.x, P.p.y]; P.echa = { a: s.tendida, t0: R.t }; } if (s.sentada) { P.p.sit = true; P.p.x = s.x; P.p.y = s.y; P.asiento = s; P.trans = { n: 'sentarse', t0: R.t }; } if (s.paseo) P.paseo = paseoDe(P, s); P.fin = null; }
// (la mareada, despacio; por el camino, del brazo, un poco menos)
const velCampo = P => P.corre ? CORRE : P.mareada ? P.pieza === 'campo' ? DEL_BRAZO : DESPACIO : RAPIDO;
// (van juntas al mismo lugar: la que va detrás no se le monta encima; afloja el paso hasta que haya lugar)
const falta = P => largo([[P.p.x, P.p.y], ...P.cola.filter(w => w.x != null).map(w => [w.x, w.y])]);
const pisando = P => P.pieza !== 'campo' && P.rec?.va && !llevaA(P) && !laLleva(P) && QS.some(q => { const O = PER[q]; return O !== P && O.visible && O.pieza === P.pieza && O.cola.length && O.rec?.va?.a === P.rec.va.a && Math.hypot(O.p.x - P.p.x, O.p.y - P.p.y) < 34 && (falta(O) < falta(P) - 2 || (falta(O) < falta(P) + 2 && QS.indexOf(q) < QS.indexOf(P.q))); });
// (tropieza, pierde el paso: si camina sola, en sus cabales, y con camino por delante para recuperarse; o si lo pide el guion → a qué velocidad va, 1: la suya)
function tropieza(P, dt){ if (!HAY_TROPIEZOS) return 1; if (P.mareada || AYUDA[P.rec?.que] || laLleva(P)) { P.desc = null; return 1; }
  if (P.desc || P.paseo || falta(P) > velCampo(P) * 1.2) { const pd = P.pide; if (P.paseo) P.pide = null; Humano.descuido(P, P.q, P.corre ? 'corre' : 'anda', dt); if (P.paseo) P.pide = pd; } return Humano.andar(P, R.t); }
function caminar(P, dt){
  if (P.baja) { const b = P.baja; b.k = Math.min(1, b.k + dt / .5); P.p.x = b.de[0] + (b.a[0] - b.de[0]) * b.k; P.p.y = b.de[1] + (b.a[1] - b.de[1]) * b.k; P.p.moving = true; if (b.k === 1) P.baja = null; return; }   // (se baja de la cama, al lado)
  if (P.pide && (P.pide.t -= dt) <= 0) P.pide = null; if (!P.cola.length && !P.paseo) P.desc = null;
  if (!P.cola.length) { if (P.paseo && !P.p.sit) pasear(P, dt); else P.p.moving = !!P.echa; return; }
  const w = P.cola[0];
  if (w.levantarse) { if (!P.trans || P.trans.n !== 'levantarse') P.trans = { n: 'levantarse', t0: R.t }; P.p.moving = false; w.levantarse -= dt; if (w.levantarse <= 0) { P.cola.shift(); P.trans = null; P.asiento = null; P.p.sit = false; P.p.x = w.x; P.p.y = w.y; } return; }
  if (w.espera) { P.p.moving = false; P.p.ang = w.ang; w.espera -= dt; if (w.espera <= 0) P.cola.shift(); return; }
  if ('salto' in w) { P.cola.shift(); if (w.salto == null) { P.visible = false; P.pieza = null; } else { P.pieza = w.salto; P.visible = true; P.p.x = w.x; P.p.y = w.y; } return caminar(P, 0); }
  const dx = w.x - P.p.x, dy = w.y - P.p.y, d = Math.hypot(dx, dy), lento = pisando(P) ? .35 : 1, tz = tropieza(P, dt), rap = velCampo(P) * lento * tz, v = rap * dt;
  P.p.moving = true;
  if (d > .5) P.p.ang = (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360;
  const est = P.mareada ? 'mareada' : undefined; P.fase = (P.fase + Math.min(dt, d / rap) * lento * (tz + Humano.pasitos(P)) / E.marcha(P.av, P.corre ? 'correr' : 'caminar', est).T) % 1;
  if (d <= v) { P.p.x = w.x; P.p.y = w.y; P.cola.shift(); if (!P.cola.length) llegar(P); return; }
  P.p.x += dx / d * v; P.p.y += dy / d * v; }
// (pasearse esperando: el recorrido de GE.DEL_MOTOR.paseo, desde la ventana hacia adentro de la pieza y a los costados)
const PASO_PASEO = 42, vuelta = (de, a) => ((a - de) % 360 + 540) % 360 - 180;
function paseoDe(P, s){ const pz = P.pieza, pu = Object.values(PIEZAS[pz].puertas)[0]?.en, obst = PIEZAS[pz].obst, silla = Math.min(...PIEZAS[pz].muebles.filter(m => m.cosa === 'silla').map(m => m.x));   // (sin meterse entre las sillas)
  const donde = ([u, v]) => { const p = [s.x + v * (v > 0 ? 24 : 110), s.y + u * 92]; if (p[1] > 112) p[0] = Math.min(p[0], silla - 15); for (const b of obst) if (p[0] > b.x0 - 4 && p[0] < b.x1 + 4 && p[1] > b.y0 - 4 && p[1] < b.y1 + 4) p[0] = b.x0 - 6; return p; };
  return { t0: R.t, casa: s, pu, f: GE.DEL_MOTOR.paseo({ donde, camino: (a, b) => camino(pz, a, b), v: PASO_PASEO }), va: null }; }
function pasear(P, dt){ const S = P.paseo, kz = S.va?.anda ? tropieza(P, dt) : 1, w = S.va = S.f(S.u = (S.u || 0) + dt * kz), d = Math.hypot(w.p[0] - P.p.x, w.p[1] - P.p.y); P.p.x = w.p[0]; P.p.y = w.p[1]; P.p.moving = w.anda; if (w.anda) P.fase = (P.fase + d / RAPIDO / E.marcha(P.av, 'caminar').T) % 1;
  const a = w.d || (w.mira === 'puerta' && S.pu ? [S.pu[0] - P.p.x, S.pu[1] - P.p.y] : null), ang = w.mira === 'ventana' ? 0 : a ? Math.atan2(a[0], -a[1]) / RAD : P.p.ang; P.p.ang = (P.p.ang + vuelta(P.p.ang, ang) * Math.min(1, dt * 9) + 360) % 360; }
// (dónde se para: el sitio de lo que hace, en esa pieza; si no hace nada en particular, donde está o en un sitio libre)
// (a la mesa hay una cabecera para Ana y otra para quien está con ella; si Ana no se sienta con ellas, la suya es de quien recibe: la primera)
const A_LA_MESA = {};
function cabecera(q, r){ const L = A_LA_MESA[r.lugar] ||= QS.filter(o => ES.pasos.some(x => x.q === o && !x.va && x.lugar === r.lugar && x.junto_a === 'mesa' && x.cuadro?.postura === 'sentada')); return !L.includes('ana') ? L.length > 1 && L[0] === q ? 'ana' : q : L.length > 2 && L.find(o => o !== 'ana') === q ? 'medio' : q; }   // (tres: una en cada cabecera, y quien sirve, al medio, del lado de la estufa)
function sitioDe(P, r){
  const pz = piezaR(r), S = PIEZAS[pz], sentada = r.cuadro?.postura === 'sentada';
  if (!S) return null;
  if (r.que === 'acudir' && r.junto_a === 'sofa' && PER[r.cuadro?.mira]?.asiento) { const s = PER[r.cuadro.mira].asiento, [x, y] = desdeAsiento(s, AYUDANTE); return { x, y, dir: (s.dir + 2) % 4 }; }   // (la cuida donde quedó al sentarla)
  const ay = AYUDA[r.que] && PER[r.cuadro?.mira];   // (a ayudar a otra: a su lado —el lado izquierdo de ella, mirando hacia donde la va a llevar—)
  if (ay) { const o = parada(ay), [x, y] = alLadoDe(o, haciaDonde(ay, o)); return { x, y, dir: haciaDonde(ay, o) / 90 }; }
  const f = r.junto_a && S.sitios[r.junto_a];
  if (f && pz === 'campo') return f(P.q, false, r);
  if (pz === 'campo' && enMapa(r.lugar)) { const [x, y] = enMapa(r.lugar), O = PER[r.cuadro?.mira]; return r.que === 'mirar_irse' ? { x: P.p.x, y: P.p.y, dir: 1 } : r.que === 'soltar_del_brazo' && O ? { x: x - 22, y: y - 3, dir: 1 } : { x: x + (QS.some(o => o !== P.q && PER[o].visible && PER[o].pieza === pz && Math.hypot(PER[o].p.x - x, PER[o].p.y - y) < 12) ? 22 : 0), y, dir: 3 }; }   // (en el puente: frente a frente)
  if (f && r.que === 'dejarse_llevar') { const s = f(P.q, true); return { x: s.desde[0], y: s.desde[1], dir: s.dir }; }   // (hasta delante de donde se va a sentar)
  if (f && r.junto_a === 'cama' && r.cuadro?.postura === 'acostada') { const s = f(P.q, false, 'acostada'), b = /^(echarse_en_la_cama|sollozar)$/.test(r.cuadro.gesto); return { x: s.desde[0], y: s.desde[1], dir: b ? 0 : 2, tendida: [s.x, s.y + (b ? 4 : 0)] }; }   // (tendida: al lado de la cama y, ahí, encima; de bruces, la cabeza también a la almohada)
  if (f) { const s = { ...f(r.junto_a === 'mesa' && sentada ? cabecera(P.q, r) : P.q, sentada, r) }; if (sentada) s.sentada = true; if (r.junto_a === 'mesa' && S.alLado && GE.DEL_MOTOR.ALADO(r)) Object.assign(s, S.alLado); if (r.cuadro?.gesto === 'pasearse_nerviosa') s.paseo = true; return s; }
  if (P.paseo && P.pieza === pz && !r.va) return { x: P.paseo.casa.x, y: P.paseo.casa.y, dir: 0 };   // (se estaba paseando: vuelve a la ventana)
  if (P.tendida && P.visible && P.pieza === pz) return { x: P.tendida[0], y: P.tendida[1], dir: 2 };   // (terminó de estar tendida: de pie, al lado de la cama)
  if (P.visible && P.pieza === pz && !P.cola.length) return P.p.sit && r.cuadro?.postura !== 'sentada' ? { x: P.asiento?.desde?.[0] ?? P.p.x, y: P.asiento?.desde?.[1] ?? P.p.y + 12, dir: 2 } : { x: P.p.x, y: P.p.y, dir: P.p.ang / 90 };
  const otros = QS.filter(o => o !== P.q && PER[o].visible && PER[o].pieza === pz).map(o => PER[o].p);
  const l = S.libres.find(([x, y]) => otros.every(o => Math.hypot(o.x - x, o.y - y) > 40)) || S.libres[0];
  return { x: l[0], y: l[1], dir: 2 }; }
/* DEL BRAZO (GE.DEL_MOTOR.AYUDA): quien ayuda va hasta el lado de la mareada y, desde que la toma del brazo, va pegada a
   ella —a su paso, con su rumbo—; las poses de las dos, con las manos donde de verdad está la otra, son de delBrazo */
const { AYUDA, JUNTAS, delBrazo, sentarla, AYUDANTE } = GE.DEL_MOTOR;
/* SENTARLA, Y PARARLA (GE.DEL_MOTOR.sentarla): las dos a la vez. V.ay, en la mareada: el asiento, desde dónde —a su derecha, adelante—,
   la otra, cuándo empezó, si es al revés (pararla). Mientras dura, el lugar de cada una lo dice sentarla */
const DURA_AY = 3.4, desdeAsiento = (s, [x, y]) => { const a = s.dir * 90 * RAD, e = escala3(); return [s.x + (x * Math.cos(a) + y * Math.sin(a)) * e, s.y + (x * Math.sin(a) - y * Math.cos(a)) * e * PLANO_]; };
const haciaAsiento = (s, x, y) => { const a = s.dir * 90 * RAD, e = escala3(), u = (x - s.x) / e, v = (y - s.y) / (e * PLANO_); return [u * Math.cos(a) + v * Math.sin(a), u * Math.sin(a) - v * Math.cos(a)]; };
const ayudando = P => { if (P.ay) return { V: P, O: PER[P.ay.o], papel: 'sienta' }; const V = QS.map(q => PER[q]).find(v => v.ay?.o === P.q); return V ? { V, O: P, papel: 'ayuda' } : null; };
const vaEn = V => { const k = Math.min(1, (R.t - V.ay.t0) / DURA_AY); return V.ay.sube ? 1 - k : k; };
const quienAyuda = (P, r, que) => ES.pasos.find(x => !x.dice && x.s === r.s && que(x) && x.cuadro?.mira === P.q)?.q;
function acomodar(V){ if (!V.ay) return; const { s, desde, o, sube } = V.ay, O = PER[o], k = vaEn(V), fin = R.t - V.ay.t0 >= DURA_AY;
  for (const [P, papel, otra] of [[V, 'sienta', O], [O, 'ayuda', V]]) { const S = sentarla(P.av, otra.av, papel, k, desde); [P.p.x, P.p.y] = desdeAsiento(s, S.en); P.p.ang = s.dir * 90; P.p.moving = false; P.quieta = R.t; }
  if (!fin) return; V.ay = null; if (sube) { V.p.sit = false; V.asiento = null; } else { V.p.sit = true; V.asiento = s; V.p.x = s.x; V.p.y = s.y; } }
const parada = P => P.p.sit && P.asiento?.desde ? { x: P.asiento.desde[0], y: P.asiento.desde[1] } : P.cola[0]?.levantarse != null ? { x: P.cola[0].x, y: P.cola[0].y } : { x: P.p.x, y: P.p.y };   // (dónde está, o va a quedar, de pie)
const haciaDonde = (P, o) => { if (P.ay) return P.ay.s.dir * 90; const r = P.rec?.que === 'dejarse_llevar' ? null : ES.pasos.find(x => x.q === P.q && x.que === 'dejarse_llevar' && !x.va && x.s >= (P.rec?.s ?? 0)); if (!r) return P.p.ang; const s = sitioDe(P, r); return Math.hypot(s.x - o.x, s.y - o.y) < 3 ? P.p.ang : (Math.atan2(s.x - o.x, -(s.y - o.y)) / RAD + 360) % 360; };
const alLadoDe = (o, ang) => { const a = ang * RAD; return [o.x - Math.cos(a) * JUNTAS, o.y - Math.sin(a) * JUNTAS * PLANO_]; };
const llevaA = P => { const m = AYUDA[P.rec?.que], O = m && PER[P.rec.cuadro?.mira]; return O && O.visible && !O.ay && !O.p.sit && !P.p.sit && !P.cola.length && !O.cola[0]?.levantarse ? O : null; };   // (a quién tiene del brazo)
const laLleva = P => QS.map(q => PER[q]).find(o => o !== P && llevaA(o) === P) || null;
function pegarse(P, dt){ const O = llevaA(P); if (!O) return; if (P.pieza !== O.pieza) { P.pieza = O.pieza; P.visible = true; [P.p.x, P.p.y] = alLadoDe(O.p, O.p.ang); }   // (pasan juntas por la puerta)
  if (!O.p.moving) O.p.ang = haciaDonde(O, O.p);
  const [x, y] = alLadoDe(O.p, O.p.ang), dx = x - P.p.x, dy = y - P.p.y, d = Math.hypot(dx, dy), v = Math.min(d, RAPIDO * dt); if (d > .01) { P.p.x += dx / d * v; P.p.y += dy / d * v; } P.p.ang = O.p.ang; P.fase = O.fase; }
function hacer(P, r, sig){
  if (P.av.trajes && (P.av.traje || null) !== (r.traje || null)) { Dibujo.vestir(P.av, r.traje); FOTOS = new Map(); }   // (lo que lleva puesto, según el motor)
 
  const ant = P.rec; P.rec = r; P.desde = R.t;
  if (r.va && ant?.va?.a === r.va.a && P.cola.length) return;   // (sigue en camino al mismo lugar)
  P.corre = !!r.va?.corre || (!r.va && P.corre && ocupada(P));   // (si todavía viene corriendo, llega corriendo)
  // (sentarla, o pararla del sofá: las dos a la vez; ver SENTARLA)
  { const o = P.visible && (r.que === 'sentarse_ayudada' ? quienAyuda(P, r, x => x.que === 'ayudar_a_sentarse') : r.que === 'levantarse_mareada' && P.p.sit && P.rec0sofa ? quienAyuda(P, r, x => AYUDA[x.que] === 'sostener') : null);
    P.rec0sofa = r.junto_a === 'sofa' && r.cuadro?.postura === 'sentada';
    if (o && PER[o].visible) { const sube = P.p.sit, s = sube ? P.asiento : { ...PIEZAS[P.pieza].sitios.sofa(P.q, true), sentada: true }; P.mareada = true; P.mano = null; P.gesto = r.cuadro?.gesto || null; P.mira = null; P.cola = []; P.fin = null; P.trans = null; P.g = null; if (sube) P.p.sit = false;
      P.ay = { s, o, sube, t0: R.t, desde: sube ? [0, 21] : haciaAsiento(s, P.p.x, P.p.y) }; const O = PER[o]; O.cola = []; O.fin = null; O.g = null; return; }
    if (r.que === 'ayudar_a_sentarse' || (AYUDA[r.que] === 'sostener' && (PER[r.cuadro?.mira]?.ay || PER[r.cuadro?.mira]?.rec0sofa))) { P.mano = null; P.gesto = r.cuadro?.gesto || null; P.mira = r.cuadro?.mira || null; P.cola = []; P.fin = null; return; } }
  P.mano = r.cuadro?.mano || null; P.gesto = r.cuadro?.gesto || null; P.mira = r.cuadro?.mira || null;
  if (MAREA.has(gestoDe(r))) P.mareada = true;
  if (r.va && P.visible && AYUDA[r.que] === 'llevar' && PER[r.cuadro?.mira]?.visible) { P.cola = []; P.fin = null; return; }
  if (r.va && P.pieza === 'campo' && P.visible) {   // (afuera: por el mapa, hasta donde está ese lugar; la que va del brazo, con ella)
    if (P.cola.length && P.hacia === r.va.a) return; P.hacia = r.va.a;   // (ya va para allá)
    const m = ES.lugares[r.va.a]?.mapa; if (m) { P.cola = camino('campo', [P.p.x, P.p.y], m).map(([x, y]) => ({ x, y })); P.fin = null; P.paseo = null; P.salio = R.t; return; } }
  if (r.va) {   // (de camino: adonde va —si es una pieza, a su sitio del registro que sigue—)
    const a = pieza(r.va.a); if (!a && !P.visible) return;
    const s = a && sig && !sig.va && pieza(sig.lugar) === a ? sitioDe({ ...P, visible: false }, sig) : a ? sitioDe({ ...P, visible: false }, { lugar: a }) : null;
    return ir(P, a, s); }
  const pz = piezaR(r); if (!pz) { if (P.visible) ir(P, null, null); return; }
  if (AYUDA[r.que] === 'llevar' && P.visible) { P.cola = []; P.fin = null; return; }   // (va con ella: pegarse)
  const s = sitioDe(P, r);
  if (!P.visible) { P.pieza = pz; P.visible = true; P.p.x = s.x; P.p.y = s.y; P.cola = []; P.fin = s; llegar(P); return; }   // (al empezar, ya está ahí)
  ir(P, pz, s); }
// (el gesto del registro: el que dice su cuadro o, si no dice, el de lo que hace; empieza al llegar, y el que no se repite
// termina antes de pasar a otro)
const gestoDe = r => { if (!r || r.va) return null; const cu = r.cuadro || {}; return GESTO[cu.gesto] || (cu.gesto ? null : POR_VERBO[r.que]) || null; };
const enCurso = P => P.g && !P.g.C.repite && R.t - P.g.t0 < P.g.C.cuadros.length / P.g.C.fps;
function gesticular(P){
  if (P.trans && R.t - P.trans.t0 >= E.TRANSICIONES[P.trans.n].dur && P.trans.n === 'sentarse') P.trans = null;
  if (P.p.moving || P.trans || ayudando(P)) { P.g = null; return; }
  const n = P.paseo ? P.paseo.va?.gesto || null : P.cola.length ? null : gestoDe(P.rec); if (n === (P.g?.nombre ?? null) || enCurso(P)) return;
  P.g = n && GE.GESTOS[n] ? { nombre: n, C: GE.clip(P.av, n), t0: R.t } : null; }
// (lo que tenía en la mano y el gesto ya dejó —servir: la botella, en la mesa—, aunque el motor todavía lo dé por en la mano)
function solto(P){
  const cosa = MANO[P.mano]; if (!cosa) return null;
  if (!P.g) { const n = gestoDe(P.rec), usa = Agarres.HACE[n]?.(cosa).find(s => s.cosa === cosa); if (usa?.toma != null && AG.tiene(cosa) && !AG.asas.some(a => a.q === P.q && a.deja == null && a.cosa.cosa.replace('_vacia', '') === cosa)) return cosa;   // (está en la mesa: la toma cuando llegue)
    return n && GE.GESTOS[n] ? GE.DEL_MOTOR.soltado(GE.clip(P.av, n), 0, cosa) : null; }   // (todavía va hacia allá: el vaso que va a sacar no lo tiene)
  const C = P.g.C, i = Math.min(C.cuadros.length - 1, Math.floor((R.t - P.g.t0) * C.fps)); return GE.DEL_MOTOR.soltado(C, i, cosa); }
const ocupada = P => (P.cola.length > 0 && !P.paseo) || !!ayudando(P);

// ---------------------------------------------------------------- el tiempo: los pasos del motor, de a grupos
/* (lo de un mismo instante del motor, junto. El siguiente grupo empieza cuando quienes hacen algo en él llegaron adonde
   iban e hicieron lo suyo: el gesto que termina, hasta que termina; el que se repite, un rato —hasta TOPE segundos—. Después, de corrido. Los mensajes no detienen: ver puedeSeguir. Un salto largo del
   motor sin nadie que hable es una elipsis: pasa el tiempo, pero sin cortes; nadie salta de un lugar a otro ni se va a negro) */
const LUEGO = 12, TOPE = 2.5, ELIPSIS = 40, PACIENCIA = 25, leer = p => { const n = 1.2 + p.dice.length * .05; return p.q === 'narra' || p.piensa ? n : Habla.leer(p, n); };
const GRUPOS = []; for (const p of ES.pasos) { const u = GRUPOS[GRUPOS.length - 1]; if (u && u.s === p.s) u.pasos.push(p); else GRUPOS.push({ s: p.s, pasos: [p] }); }
const R = { vozN: 0, narro: -9, ultima: -9, sVoz: 0, t: 0, i: 0, voz: 0, hold: 0, globos: [], fin: false, s: 0, elipsis: false, foco: null, cam: null, toma: null };
const haceAlgo = p => !!p.que && !p.va && p.cuadro?.cual !== 'termina';
function empezar(k){
  const G = GRUPOS[k], sigG = GRUPOS[k + 1], corta = corteDe(G); R.s = G.s; if (corta) cortar(G);
  for (const p of G.pasos) {
    if (p.dice) {   // (la narración va arriba, por su cuenta: no hace esperar a las voces más que un momento)
      const nar = p.q === 'narra', desde = Math.max(R.t, nar ? R.vozN : R.voz, nar ? 0 : R.narro + 1.2), hasta = desde + leer(p); if (nar) { R.vozN = hasta + (p.sosten || 0); R.narro = desde; } else { R.voz = hasta + (p.sosten || 0); R.quien = p.q; }   // (#sosten: el plano se queda)
      R.ultima = desde; R.sVoz = G.s; for (const [q, n] of p.tropieza || []) if (PER[q]) PER[q].pide = { n, t: 9 }; R.globos.push({ q: p.q, p, dice: p.dice, cuerpo: p.cuerpo || [], desde, hasta, cam: GUION_CAM.find(x => x.p === p) }); continue; }
    const P = PER[p.q]; if (!P) continue; if (!(p.va && P.rec?.va?.a === p.va.a) && !G.pasos.some(x => x.va?.corre && x.q !== p.q)) R.foco = p.q;   // (la vista, con quien empieza algo; si alguien corre, con ella)
    { const s = ES.pasos.find(x => x.q === p.q && !x.dice && x.s > p.s); P.rato = haceAlgo(p) && s ? Math.min(s.s - p.s, TOPE) : 0; P.quieta = R.t; }   // (lo que hace se ve un rato, desde que llega)
    hacer(P, p, ES.pasos.find(x => x.q === p.q && !x.dice && x.s > p.s && !(p.va && x.va?.a === p.va.a))); }
  if (corta) ponerEnSitio(G, corta);
  const gap = sigG ? sigG.s - G.s : 0;
  if (sigG && gap > ELIPSIS && (!G.pasos.some(p => p.dice) || QS.some(q => PER[q].pieza === 'campo' && PER[q].rec?.va && PER[q].cola.length)) && !QS.some(q => casiLlega(PER[q]))) R.elipsis = true;   // (o si van conversando por el camino)
  R.hold = R.t + (G.pasos.some(p => haceAlgo(p) && PER[p.q]) ? Math.min(gap, .1) : 0); }   // (lo que se hace, se ve un rato; decir algo o echar a andar no detiene lo que sigue)
// (va por el camino, y ya le falta poco)
const casiLlega = P => P.visible && P.pieza === 'campo' && P.cola.length > 0 && largo([[P.p.x, P.p.y], ...P.cola.map(w => [w.x, w.y])]) < 150;
// (cuánto falta ver de lo que hace: nada, si no hace nada o es un gesto que termina solo —a ese se lo espera con enCurso—)
const suRato = P => { const n = P.rec?.va ? null : gestoDe(P.rec), G = n && GE.GESTOS[n]; return G?.repite ? P.rato || 0 : G ? Math.min(P.rato || 0, .1) : 0; };
// (todavía viene caminando a lo que le toca: que la otra, ya lista, no la espere)
const yaViene = (p, G) => { const P = PER[p.q]; return !p.dice && !p.va && !!P.rec?.va && !P.trans && !ayudando(P) && P.cola.length > 0 && !P.cola[0].levantarse && P.pieza === piezaR(p) && G.pasos.some(o => o.q !== p.q && !o.dice && !o.va && PER[o.q] && !ocupada(PER[o.q]) && !AYUDA[o.que]); };
/* LOS CORTES DEL GUION (#corte, #corte:fundido; ver escena.html): cuando ya se dijo lo de antes —y terminó el gesto que se
   estaba haciendo—, la toma nueva parte con cada quien en su sitio; #parte dice si alguien arranca desde otro lado */
const corteDe = G => G.pasos.find(p => p.dice && p.corte);
const hastaElFinal = P => { let n = 0; while (P.cola.length && n++ < 400) caminar(P, 99); P.trans = null; };
function cortar(G){ R.elipsis = false; R.cortes++; R.globos = []; R.cam = null; CORTADO = true;
  for (const P of Object.values(PER)) { if (P.ay) P.ay.t0 = -99; acomodar(P); }
  // (quien va por el camino y sigue: le queda lo que falta por decir)
  let habla = 2; for (let i = R.i; i < GRUPOS.length && GRUPOS[i].pasos.every(p => p.dice || p.va); i++) for (const p of GRUPOS[i].pasos) if (p.dice) habla += leer(p);
  for (const P of Object.values(PER)) { if (P.pieza === 'campo' && P.rec?.va && !G.pasos.some(p => p.q === P.q && !p.dice)) { let n = 0; while (P.cola.length && falta(P) > habla * velCampo(P) && n++ < 9999) caminar(P, .1); } else if (!P.rec?.va || !G.pasos.some(p => p.q === P.q && !p.dice && !p.va)) hastaElFinal(P); }
  for (const P of Object.values(PER)) { pegarse(P, 99); if (P.baja) { [P.p.x, P.p.y] = P.baja.a; P.baja = null; P.p.moving = false; } if (P.echa) { [P.p.x, P.p.y] = P.echa.a; P.echa = null; P.p.moving = false; } } }
function ponerEnSitio(G, l){
  for (const p of G.pasos) { const P = PER[p.q]; if (p.dice || p.va || !P) continue; hastaElFinal(P); P.corre = false; P.quieta = R.t; P.g = null;
    const d = l.parten?.find(x => x[0] === p.q)?.[1], Z = PIEZAS[P.pieza]; if (!d || !Z?.puertas) continue;
    const s = d === 'puerta' ? Object.values(Z.puertas)[0].en : Z.sitios[d] ? (s => s.desde || [s.x, s.y])(Z.sitios[d](P.q, false, p)) : Z.libres[0], fin = P.asiento && P.p.sit ? P.asiento : { x: P.p.x, y: P.p.y, dir: Math.round(P.p.ang / 90) };
    P.p.sit = false; P.asiento = null; [P.p.x, P.p.y] = s; ir(P, P.pieza, fin); } }
let CORTADO = false;   // (la cámara, que corte también)
function puedeSeguir(){
  const G = GRUPOS[R.i]; if (!G || R.t < R.hold) return false;
  { const c = corteDe(G); if (c) { if (R.t < Math.max(R.voz, R.vozN) + .3 || QS.some(q => enCurso(PER[q]))) { R.cierra = null; return false; } if (c.corte !== 'fundido') return true; R.cierra ??= R.t; if (R.t < R.cierra + .45) return false; R.cierra = null; R.abre = R.t; return true; } }
  // (los mensajes no detienen la acción: una línea espera a la anterior; lo que se hace, solo a que la última empiece a decirse
  // —salvo que en el motor pase bastante después: ahí, a que termine—)
  const dice = G.pasos.filter(p => p.dice), voces = Math.max(R.voz, R.vozN);
  if (dice.some(p => p.q !== 'narra') ? R.t < R.voz : dice.length ? R.t < R.vozN || R.t < R.ultima + .8 : R.t < R.ultima + .8) return false;
  if (G.s - R.sVoz > LUEGO && R.t < voces) return false;
  // (quien estaba esperando que le contesten parte cuando la otra termina de decirlo, no antes)
  if (R.t < R.voz && G.pasos.some(p => !p.dice && p.q !== R.quien && PER[p.q]?.rec && !PER[p.q].rec.que && !PER[p.q].rec.va)) return false;
  // (pasó el tiempo: quien se ve sigue en lo suyo; quien no se ve ya llegó. Y por el camino se siguen hablando, repartido en lo que falta)
  if (R.elipsis) { const V = Object.values(PER).filter(P => P.visible && P.cola.length); if (V.some(P => P.pieza !== 'campo')) return false;
    if (V.length) { const falta = Math.min(...V.map(P => largo([[P.p.x, P.p.y], ...P.cola.map(w => [w.x, w.y])]) / velCampo(P))); let habla = 2; for (let i = R.i; i < GRUPOS.length && GRUPOS[i].pasos.every(p => p.dice || p.va); i++) for (const p of GRUPOS[i].pasos) if (p.dice) habla += leer(p);
      if (falta > habla) return false; }
    R.elipsis = false; for (const P of Object.values(PER)) { let n = 0; while (!P.visible && P.cola.length && n++ < 99) caminar(P, 99); } if (!V.length) return true; }
  if (G.pasos.some(p => !p.dice && PER[p.q] && enCurso(PER[p.q]))) return false;   // (que termine lo que está haciendo: servir, buscar)
  return G.pasos.every(p => !PER[p.q] || (p.va && PER[p.q].rec?.va?.a === p.va.a && PER[p.q].cola.length > 0) || yaViene(p, G) || (p.dice && G.pasos.some(o => o.q === p.q && !o.dice)) || (p.dice && PER[p.q].pieza === 'campo' && PER[p.q].rec?.va) || (p.va && PER[p.q].pieza === 'campo' && ES.pasos.some(x => x.q === p.q && x.s !== p.s && x.va?.a === p.va.a)) || (!ocupada(PER[p.q]) && R.t - (PER[p.q].quieta ?? -9) >= suRato(PER[p.q])) || R.t - PER[p.q].desde > PACIENCIA); }
function avanzar(dt){
  if (R.fin) return; R.t += dt;
  for (const q of QS) { const P = PER[q], h = P.echa; if (h && P.tendida) { const k = Math.min(1, (R.t - h.t0) / .5); P.p.x = P.tendida[0] + (h.a[0] - P.tendida[0]) * k; P.p.y = P.tendida[1] + (h.a[1] - P.tendida[1]) * k; if (k === 1) P.echa = null; } }   // (se tira a la cama)
  for (const P of Object.values(PER)) { caminar(P, dt); acomodar(P); pegarse(P, dt); gesticular(P); if (P.rec?.que === 'mirar_irse' && !P.p.moving && PER[P.mira]?.visible && PER[P.mira].pieza === P.pieza) P.p.ang = anguloA(P, PER[P.mira]); agarrar(P); { const x = P.g && GE.trasBuscar(P.g.nombre, R.t - P.g.t0); if (x) ESTADO_PIEZAS.armario = x; const u = P.g && GE.trasPuerta(P.g.nombre, R.t - P.g.t0); if (u != null) PUERTA_AB = u; } if (ocupada(P) || P.trans) P.quieta = R.t; }
  while (R.i < GRUPOS.length && (R.i === 0 || puedeSeguir())) empezar(R.i++);
  if (R.i >= GRUPOS.length && R.t > Math.max(R.voz, R.vozN) + 3) { const van = Object.values(PER).filter(ocupada); if (!van.length || (van.every(P => P.pieza === 'campo' && P.rec?.va) && R.t > Math.max(R.voz, R.vozN) + 10)) R.fin = true; }   // (quien se va caminando lejos: un rato más, y termina)
  R.globos = R.globos.filter(g => g.hasta > R.t); }
function reiniciar(){ PUERTA_AB = 0; R.cierra = R.abre = null; R.cortes = 0; Object.assign(R, { vozN: 0, narro: -9, ultima: -9, sVoz: 0, t: 0, i: 0, voz: 0, hold: 0, globos: [], fin: false, s: 0, elipsis: false, foco: null, cam: null, toma: null }); for (const q of QS) PER[q] = nueva(q); AG = agarresNuevos(); ESTADO_PIEZAS.armario = { abierto: 0, banquito: 'antes' }; }
function irA(t){ if (t < R.t) reiniciar(); while (R.t < t && !R.fin) avanzar(Math.min(.05, t - R.t)); }
reiniciar();

// ---------------------------------------------------------------- el dibujo
const cv = document.getElementById('cv'), g = cv.getContext('2d');
const qs = new URLSearchParams(location.search);
let VISTA = qs.has('casa') ? 'casa' : 'una', VEL = 1, PAUSA = qs.has('pausa'), MOSTRADA = null, CAMBIO = null;
const hablando = q => R.globos.some(b => b.q === q && b.desde <= R.t);
// (la pieza que se ve: la de quien habla; si no, la de quien hizo algo último; si no se ve, la que había)
function piezaVista(){
  const b = [...R.globos].reverse().find(b => b.q !== 'narra' && b.desde <= R.t && PER[b.q]?.visible);
  const q = b?.q || (R.foco && PER[R.foco]?.visible ? R.foco : null);
  const pz = q ? PER[q].pieza : null, hay = k => QS.some(q => PER[q].visible && PER[q].pieza === k);
  return pz || (MOSTRADA && hay(MOSTRADA) ? MOSTRADA : null) || QS.map(q => PER[q]).find(P => P.visible)?.pieza || MOSTRADA || 'cocina'; }
// (la pose de ahora y su nombre, para guardar la foto: caminando, sentándose, el gesto —a la mitad de sus cuadros— o quieta; encima, el
// lenguaje corporal de la línea que se dice —o de quien escucha—, como en la escena 3D; de una cosa a otra, en .24 s)
const copia = p => JSON.parse(JSON.stringify(p)), RAD = Math.PI / 180;
const anguloA = (P, O) => (Math.atan2(O.p.x - P.p.x, -(O.p.y - P.p.y)) / RAD + 360) % 360;
function linea(P){   // (qué gesto le toca por lo que se está diciendo: lo que marca el guion o, si no dice, el tono)
  const b = R.globos.filter(b => b.desde <= R.t && b.q !== 'narra'), cu = b.flatMap(b => b.cuerpo.filter(c => c[0] === P.q).map(c => ({ que: c[1], desde: b.desde }))), cara = cu.find(c => !GE.LINEA[c.que])?.que;
  if (enCurso(P)) return { l: null, cara };   // (lo que está haciendo —servir, buscar— no se corta por hablar)
  const dg = b.filter(b => b.q === P.q).pop(), gd = dg && Habla.gesto(dg.p, R.t - dg.desde, dg.hasta - dg.desde);   // (el gesto de una acotación, desde su palabra)
  let l = gd && GE.LINEA[gd.que] ? { que: gd.que, desde: dg.desde + gd.desde } : cu.find(c => GE.LINEA[c.que]); const libre = (P.g && !P.g.C.repite) || (hablando(P.q) && ES.gestos?.[P.rec?.cuadro?.gesto]?.al_hablar === 'para') || [null, 'hablar', 'escuchar', 'conversar_sentada'].includes(P.g?.nombre ?? null);
  if (!l && libre) { const yo = b.find(b => b.q === P.q), o = b.find(b => b.q !== P.q && PER[b.q]?.visible && PER[b.q].pieza === P.pieza);
    if (yo) l = { que: GE.tono(yo.dice, yo.p?.marcas), desde: yo.desde }; else if (o) l = { que: GE.CHARLAS[GE.tono(o.dice, o.p?.marcas)].oye, desde: o.desde }; }
  if (l?.que === 'secretear' && Math.sin(P.p.ang * RAD) > .3) l = { ...l, que: 'secretear_izq' };   // (mirando a la derecha, su mano derecha queda del lado de acá: con la otra, que no le tape la cara)
  return { l: l && GE.LINEA[l.que] ? l : null, cara }; }
function poseDe(P){
  let p, k, de; const cu = P.rec?.cuadro || {}, cosa = solto(P) ? null : MANO[P.mano], est = P.mareada ? 'mareada' : undefined, habla = hablando(P.q), T = P.trans, L = linea(P);
  const SA = ayudando(P), LA = !SA && !T && llevaA(P), VA = !SA && !T && !LA && laLleva(P), O2 = LA || VA;
  if (SA) { const otra = SA.papel === 'sienta' ? SA.O : SA.V, q = Math.round(vaEn(SA.V) * 30) / 30; p = sentarla(P.av, otra.av, SA.papel, q, SA.V.ay.desde).pose; k = 'sentarla' + SA.papel + q + SA.V.ay.desde.map(v => v.toFixed(0)); de = 'delbrazo'; }
  else if (O2) { const lead = LA || P, an = lead.p.moving, i = an ? Math.floor(lead.fase * 12) % 12 / 12 : Math.floor(R.t / 3 % 1 * 30) / 30; p = delBrazo(P.av, O2.av, LA ? 'lleva' : 'va', an ? i : null, i); k = de = 'delbrazo'; k += (LA ? 'L' : 'V') + (an ? 'a' : 'q') + i.toFixed(2); }
  else if (T) { const dur = E.TRANSICIONES[T.n].dur, q = Math.max(0, Math.min(10, Math.floor((R.t - T.t0) / dur * 10))); p = copia(E.transicion(P.av, T.n, q / 10 * dur, { dir: 4 }).pose); k = T.n + q; de = 'trans'; }
  else if (P.p.moving) { const i = Math.floor(P.fase * 8) % 8; p = copia(E.andar(P.av, i / 8, P.corre ? 'correr' : 'caminar', est)); k = (P.corre ? 'corre' : 'anda') + (est || '') + i; de = 'anda';
    const w = P.paseo?.va; if (w && (w.manos || w.ojo)) { const j = Math.floor(R.t * 5 / 6.2832 % 1 * 8), gi = Math.round(vuelta(P.p.ang, 0) / 15) * 15; p = GE.DEL_MOTOR.dePaseo(P.av, p, w, j / 8 * 6.2832 / 5, gi); k += w.ojo ? 'ojo' + gi : 'manos' + j; }
    if (P.desc && !est) { const [p1, k1] = Humano.retoca(P, p, { fijo: true, libres: !cosa && !(w && (w.manos || w.ojo)) }); p = p1; k += k1; } }
  else if (P.g) { const { C, t0, nombre } = P.g, n = C.cuadros.length, deja = habla && C.repite && ES.gestos?.[cu.gesto]?.al_hablar === 'para', j = deja ? 0 : C.repite ? Math.floor((R.t - t0) * C.fps) % n : Math.min(n - 1, Math.floor((R.t - t0) * C.fps)), q = j - j % 2; p = copia(C.cuadros[q]); k = nombre + q; de = nombre; }
  else if (P.p.sit) { p = copia(E.transicion(P.av, 'sentarse', 99, { dir: 4 }).pose); k = de = 'sentada'; }
  else { p = copia(E.POSTURAS.de_pie); k = de = 'de_pie'; }
  if (L.l && !P.p.moving && !T && !O2 && !SA && P.rec?.junto_a !== 'sofa' && !(P.g && !P.g.C.repite && p.mano?.some(Boolean))) { const n0 = 'linea_' + L.l.que + (P.p.sit ? '_sentada' : ''), C = GE.clip(P.av, n0), n = C.cuadros.length, i = Math.floor((R.t - L.l.desde) * C.fps), q0 = C.repite ? i % n : Math.min(n - 1, i), q = q0 - q0 % 2, f = copia(C.cuadros[q]);
    if (p.mano?.some(x => /^(vaso|taza)/.test(x))) p.cabeza = f.cabeza; else p = { ...f, objetos: p.objetos, mano: p.mano?.some(Boolean) ? p.mano : f.mano, vaso: p.vaso, ancla: p.ancla || f.ancla }; k += n0 + q; de += n0; }
  if (P.de !== de) { P.pasa = P.ultima && !/trans/.test(de + P.de) ? { p: P.ultima, k: P.de, t: R.t } : null; P.de = de; }
  if (P.pasa) { const w = Math.floor((R.t - P.pasa.t) / .06) / 4 + .25; if (w >= 1 || w < 0) P.pasa = null; else { const { mano, manos, cara, objetos, apunta, ancla, posada, paja } = p; p = { ...E.mezclar(P.pasa.p, p, w), mano, manos, cara, objetos, apunta, ancla, posada, paja }; k = P.pasa.k + '>' + k + w; } }
  P.ultima = copia(p); P.pose = p;   // (con sus muebles: lo que el gesto les cambia)
  p = copia(p); if (p.objetos) p.objetos = p.objetos.filter(o => !MUEBLE.has(o.cosa));
  p.asiento = null; p.adentro = P.pieza !== 'campo'; p.sinSombrero = elSombrero(P, p) !== 'puesto'; k += (p.adentro ? '' : '~') + (p.sinSombrero ? '' : '^');
  if (p.mano) p.mano = p.mano.map(x => GE.DEL_MOTOR.enMano(x, cosa || MANO[P.mano])); if (p.posada) p.posada.cosa = GE.DEL_MOTOR.enMano('manzana', cosa || MANO[P.mano] || MANO[cu.mano] || 'manzana'); if (cosa && !p.mano?.some(Boolean)) { p = GE.DEL_MOTOR.llevar(P.av, p, cosa); P.ultima.brazos = copia(p.brazos); }   // (al cambiar de pose, parte de los brazos que la llevan)
  if (!P.p.moving && !T) { const A = AG.manos(p, P.q, R.t, .2); p = A.pose; k += A.clave; }   // (las manos, a lo que toman y a donde lo dejan)
  // (sentadas lado a lado: la cabeza, hacia quien habla con ella)
  if (P.p.sit && !T && p.cabeza) { const O = QS.map(q => PER[q]).find(o => o !== P && o.visible && o.pieza === P.pieza && (hablando(o.q) || habla || P.mira === o.q)); if (O) { const s = Math.sin((anguloA(P, O) - P.p.ang) * RAD); if (Math.abs(s) > .3) { p.cabeza = [p.cabeza[0] + Math.sign(s) * GIRA, ...p.cabeza.slice(1)]; k += 'mira' + Math.sign(s); } } }
  const cara = L.cara || cu.cara || (MAREA.has(P.g?.nombre) || (P.mareada && P.p.moving) ? 'mareada' : null), dicho = habla && R.globos.filter(g => g.q === P.q && g.desde <= R.t).pop();
  if (dicho) { const t = Math.floor((R.t - dicho.desde) * 10) / 10, hay = dicho.hasta - dicho.desde; p.cara = Habla.cara(cara || p.cara, dicho.p, t, hay, .1); if (Habla.conCabeza(p, dicho.p, t, hay)) { p.cabeza = p.cabeza.map(x => Math.round(x / 2) * 2); k += 'c' + p.cabeza; } } else if (cara) p.cara = cara;
  return [p, k + '|' + (cosa || '') + '|' + (habla ? p.cara : cara || '')]; }
const GIRA = 34;   // (cuánto gira la cabeza hacia la de al lado)

// (de pie, sin nada entre manos: de frente a quien habla con ella; en la puerta, a quien abre o a quien llega)
function deFrente(P){
  if (P.p.moving || P.p.sit || P.paseo || P.trans || ayudando(P) || llevaA(P) || laLleva(P) || P.g?.C.repite || enCurso(P)) return null; const puerta = /^(puerta|umbral)$/.test(P.rec?.junto_a);
  return QS.map(q => PER[q]).find(o => o !== P && o.visible && o.pieza === P.pieza && (hablando(o.q) || hablando(P.q) || (puerta && /^(puerta|umbral)$/.test(o.rec?.junto_a)))); }
function dibujarPersona(c, P, brazos = false){
  const p = P.p, [pose, k] = P.foto, T = P.trans; let ang = p.ang;
  if (P.mira && !p.moving && !p.sit && !P.paseo && !ayudando(P) && !llevaA(P) && PER[P.mira]?.visible && PER[P.mira].pieza === P.pieza) ang = anguloA(P, PER[P.mira]);   // (mira a quien le dice el motor)
  else { const O = deFrente(P); if (O) ang = anguloA(P, O); }
  const ka = c.getTransform().a, cerca = ka > 8, res = cerca ? 2 : Math.max(1, Math.round(ka * 2) / 2), f = fotoDe(P.av, pose, P.q + '|' + k, dir3D(ang), res, { escala: escala3(), brazos, ancha: !!P.tendida });
  const s = P.ay ? Math.min(1, Math.max(0, (vaEn(P) - .3) / .56)) : !P.asiento ? 0 : T ? (q => T.n === 'sentarse' ? q : 1 - q)(Math.max(0, Math.min(1, (R.t - T.t0) / E.TRANSICIONES[T.n].dur))) : p.sit ? 1 : 0;
  P.sube = s * Math.max(0, ((P.ay?.s || P.asiento)?.alto || D.ASIENTO_SILLA) - f.trasero) * escala3() * Math.cos(26 * RAD);   // (sentada: el trasero, a la altura del asiento)
  // (de cerca, sin foto: dibujada en la pantalla misma, nítida; una foto de ese tamaño, por pose, sería enorme)
  if (cerca) { deCerca(c, P.av, pose, dir3D(ang), p.x, p.y - P.sube, { escala: escala3(), brazos }); return; }
  c.drawImage(f, p.x - f.ancho / 2, p.y - PIE - P.sube, f.ancho, f.alto); }
function dibujarPieza(c, pz, t){
  const S = PIEZAS[pz]; for (const q of QS) if (PER[q].visible && PER[q].pieza === pz) PER[q].foto = poseDe(PER[q]);
  S.dibujar(c, t);
  const L = S.cosas(c, t);
  for (const q of QS) { const P = PER[q]; if (P.visible && P.pieza === pz && !enUmbral(P)) fondoBorroso(c, P, L), L.push({ y: P.p.y + (P.p.sit ? 6 : 0), d: () => dibujarPersona(c, P) });
    // (de pie detrás de la mesa, haciendo algo en ella: los brazos, las manos y lo que tienen van sobre la tabla, no detrás)
    const m = P.visible && P.pieza === pz && !P.p.sit && P.rec?.junto_a === 'mesa' && S.muebles.find(m => m.id === 'mesa'); if (m && P.p.y < m.y && (!P.p.moving || (P.mano && !solto(P) && Math.abs(P.p.x - m.x) < 40 && m.y - P.p.y < 24))) L.push({ y: m.y + .1, d: () => dibujarPersona(c, P, true) }); }
  L.sort((a, b) => a.y - b.y).forEach(o => o.d()); }
// (el campo: la vista del juego, siguiendo a quienes están; si una se va, se queda con la que mira)
function dibujarCampo(dpr, dt){
  const Vs = QS.map(q => PER[q]).filter(P => P.visible && P.pieza === 'campo'), CW = cv.width / dpr, CH = cv.height / dpr, Z0 = Math.max(1.1, Math.min(3.2, Math.min(CW / (12 * O.T), (CH - 108) / (9 * O.T)))), m0 = R.cam || Vs[0]?.p || { x: 0, y: 0 };
  if (!LUPA.mia) { const A = camaraSola(Z0, m0.x * 2, m0.y * 2, PAUSA ? 0 : dt); LUPA.z = A.z; LUPA.x = (m0.x - A.x) * Z0 * A.z; LUPA.y = (m0.y - A.y) * Z0 * A.z; }
  const Z = Z0 * LUPA.z, vw = CW / Z, vh = CH / Z;
  let F = Vs; if (F.length > 1 && Math.max(...F.map(P => P.p.x)) - Math.min(...F.map(P => P.p.x)) > CW / Z * LUPA.z * .55) F = F.filter(P => !P.rec?.va).slice(0, 1); if (!F.length) F = Vs.slice(0, 1);
  const m = { x: F.reduce((s, P) => s + P.p.x, 0) / F.length, y: F.reduce((s, P) => s + P.p.y, 0) / F.length - 20 }, C = R.cam ||= { ...m }, w = Math.min(1, dt * 1.8), lejos = Math.hypot(m.x - C.x, m.y - C.y) > 400; C.x += (m.x - C.x) * (lejos ? 1 : w); C.y += (m.y - C.y) * (lejos ? 1 : w);
  const ox = Math.max(0, Math.min(O.WW - vw, C.x - vw / 2 - LUPA.x / Z)), oy = Math.max(0, Math.min(O.WH - vh, C.y - vh / 2 - LUPA.y / Z)), k = Z * dpr;
  for (const P of Vs) P.foto = poseDe(P);
  g.setTransform(k, 0, 0, k, -ox * k, -oy * k);
  Afuera.pintar(g, { ox, oy, vw, vh, t: performance.now() / 1000, foco: Vs[0]?.p || C, estacion: 1 }, L => { for (const P of Vs) fondoBorroso(g, P, L), L.push({ y: P.p.y, d: () => dibujarPersona(g, P) }); });
  const hay = l => enMapa(l) && Math.hypot(enMapa(l)[0] - C.x, enMapa(l)[1] - C.y) < 260, l = Object.keys(ES.lugares).find(hay); PIEZAS.campo.nombre = l ? ES.lugares[l].nombre : 'afuera';
  return Object.fromEntries(Vs.map(P => [P.q, [(P.p.x - ox) * k, (P.p.y - 56 - oy) * k]])); }
// (un globo, en pantalla, sobre la cabeza: como en el juego)
let TECHO = 56;   // (debajo de la narración, si la hay)
function globo(x, y, b, ancho){
  const F = '14px Georgia, serif', ls = Habla.renglones(g, b.p, ancho, F), w = Math.max(...ls.map(L => L.w)) + 16, h = ls.length * 18 + 10;
  let bx = Math.max(6, Math.min(cv.width - w - 6, x - w / 2)); const by = Math.max(TECHO, y - h - 10), ancha = cv.width / (window.devicePixelRatio || 1);
  const lado = by + h > y + 6 ? (x + 34 + w < ancha - 6 ? 1 : x - 34 - w > 6 ? -1 : 0) : 0; if (lado) bx = lado > 0 ? x + 34 : x - 34 - w;   // (sin sitio encima de la cabeza: a un costado, que no le tape la cara)
 
  g.fillStyle = '#fffdf6'; g.strokeStyle = 'rgba(70,42,26,.6)'; g.lineWidth = 1.2;
  g.beginPath(); g.roundRect(bx, by, w, h, 7); g.fill(); g.stroke();
  if (lado) { const b = lado > 0 ? bx : bx + w, m = Math.min(by + h - 12, Math.max(by + 12, y + 20)); g.beginPath(); g.moveTo(b + lado * .5, m - 6); g.lineTo(b - lado * 9, m); g.lineTo(b + lado * .5, m + 6); g.fill(); g.beginPath(); g.moveTo(b, m - 6); g.lineTo(b - lado * 9, m); g.lineTo(b, m + 6); g.stroke(); }
  else { g.beginPath(); g.moveTo(x - 6, by + h - .5); g.lineTo(x, by + h + 8); g.lineTo(x + 6, by + h - .5); g.fill(); g.beginPath(); g.moveTo(x - 6, by + h); g.lineTo(x, by + h + 8); g.lineTo(x + 6, by + h); g.stroke(); }
  Habla.pinta(g, ls, bx, by + 18, 18, { ancho: w, fuente: F, tinta: '#3a2414', falta: 'rgba(58,36,20,.5)', ahora: b.p.piensa ? undefined : Habla.va(b.p, R.t - b.desde, b.hasta - b.desde) }); }   // (la palabra que se está diciendo, marcada)
/* LA CÁMARA DEL GUION: lo que se quiere contar en cada línea (#intencion:, o un plano dicho, #cam:) lo decide
   cuerpo/intencion.js, igual que en 3D; aquí el plano es cuánto se acerca la vista y a quién. De un plano a otro de la misma
   persona, se acerca; a otra, corta. Mientras nadie manda, la pieza entera. */
const GUION_CAM = Intencion.guion(ES.pasos, p => leer(p));
const ALTO2 = { entero: 92, dos: 92, hombro: 66, medio: 54, primer_plano: 36, primerisimo: 25, angular: 40, detalle: 34, calma: 128 };   // (cuánto del mundo entra a lo alto, en px del juego: una persona mide 56)
const juntas2 = (a, b) => !!(PER[a]?.visible && PER[b]?.visible && PER[a].pieza === PER[b].pieza && Math.hypot(PER[a].p.x - PER[b].p.x, PER[a].p.y - PER[b].p.y) < 150);
const MUNDO2 = { acostada: () => false, anda: q => !!PER[q]?.p.moving && !PER[q].paseo, manos: q => !!(PER[q]?.mano || PER[q]?.pose?.mano?.some(Boolean)), afuera: q => PER[q]?.pieza === 'campo', juntas: juntas2 };
// (el plano de ahora: el de la última línea que lo pide; se olvida un rato después de dicha)
function tomaAhora(){
  for (const b of R.globos) if (b.cam && b.desde <= R.t && (!R.toma || b.desde >= R.toma.desde) && R.toma?.g !== b.cam) R.toma = { g: b.cam, desde: b.desde, hasta: b.hasta, L: null };
  const T = R.toma; if (T?.g.c?.[0] === 'director') return null;
  // (nadie manda: bajo techo, con sitio, quien hace algo —y la otra, si está cerca—; afuera, el campo)
  if (!T || (R.t > T.hasta + 1.6 && !T.g.c?.includes('fija'))) { const A = PER[R.foco]; if (!T || !A?.visible || A.pieza === 'campo') return null; const B = QS.find(q => q !== A.q && juntas2(q, A.q)); return { plano: 'calma', A, B: PER[B], k: [0, 'calma', A.q] }; }
  T.L ??= T.g.int ? Intencion.planos(T.g, MUNDO2) : [[0, ...T.g.c]]; const t = R.t - T.desde; let k = T.L[0]; for (const x of T.L) if (x[0] <= t) k = x;
  if (T.g.int) { const a = Intencion.abre(T.g, k, t, MUNDO2); if (a) T.L.push(k = a); }
  const qs = k.slice(2).filter(q => PER[q]); return qs.length ? { plano: k[1], A: PER[qs[0]], B: PER[qs[1]], k } : null; }
// (adónde mira: el centro, en px de la pieza, y cuánto entra; null: la pieza entera)
function miraDe(T){
  const { A } = T; if (!A.visible || A.pieza !== MOSTRADA || !ALTO2[T.plano]) return null; const B = T.B && juntas2(A.q, T.B.q) ? T.B : null, alto = P => P.p.y - P.sube2;
  for (const P of [A, B]) if (P) P.sube2 = P.p.sit ? 33 : 43;   // (la cara, sobre los pies)
  let quiero = ALTO2[T.plano], ancho = quiero * .8, x = A.p.x, y = A.p.y - A.sube2;
  if (T.plano === 'dos' && B) { x = (A.p.x + B.p.x) / 2; y = (A.p.y + B.p.y) / 2 - 28; quiero = Math.max(quiero, Math.abs(A.p.y - B.p.y) + 84); ancho = Math.abs(A.p.x - B.p.x) + 60; }
  else if (T.plano === 'calma') { y = A.p.y - 28; if (B) { x = (A.p.x + B.p.x) / 2; y = (A.p.y + B.p.y) / 2 - 28; ancho = Math.abs(A.p.x - B.p.x) + 70; } }
  else if (T.plano === 'entero' || T.plano === 'dos') { y = A.p.y - 28; if (A.p.moving) quiero *= 1.25; }
  else if (T.plano === 'hombro' && B) { x += (B.p.x - A.p.x) * .25; y = alto(A) + 10; ancho = 70; }
  else if (T.plano === 'medio') y += 12; else if (T.plano === 'detalle') y += A.p.sit ? 14 : 20; else y += 3;
  return { x, y, quiero, ancho }; }
// (la cámara: en AUTO, cuánto se acerca —z, sobre la pieza entera— y el centro; kb: los puntos de pantalla por px, sin acercar)
const fondoBorroso = (c, P, L) => { if (AUTO.b > .02 && AUTO.q === P.q && !LUPA.mia) L.push({ y: P.p.y - 26, d: () => Desenfoque.pon(c, AUTO.b) }); };   // (de cerca, el suelo y lo de más atrás, fuera de foco; la mesa a la que está sentada, no)
const AUTO = { b: 0, n: 0, si: true, x: 0, y: 0, z: 1, q: null, k: null };
function camaraSola(kb, w, h, dt){
  const CW = cv.clientWidth, CH = cv.clientHeight - 108, T = AUTO.si && !LUPA.mia && VISTA === 'una' ? tomaAhora() : null, m = T && miraDe(T);
  const z = m ? Math.max(1, Math.min(18, CH / m.quiero, CW / m.ancho) / kb) : 1, a = m && z > 1.02 ? { x: m.x, y: m.y, z, b: Desenfoque.CUANTO[T.plano] || 0, n: T.plano === 'angular' ? 1 : 0 } : { x: w / 2, y: h / 2, z: 1, b: 0, n: 0 }, quien = a.z > 1 ? T.A.q : null;
  // (a otra persona, a otra pieza: corta; a la misma, o a la pieza entera: se acerca o se aleja en un momento)
  if (CORTADO || AUTO.pz !== MOSTRADA || (quien && AUTO.q && quien !== AUTO.q && T.plano !== 'dos' && T.plano !== 'calma')) Object.assign(AUTO, a); else { const u = 1 - Math.exp(-dt * VEL * 5); AUTO.z *= (a.z / AUTO.z) ** u; AUTO.x += (a.x - AUTO.x) * u; AUTO.y += (a.y - AUTO.y) * u; AUTO.b += (a.b - AUTO.b) * u; AUTO.n += (a.n - AUTO.n) * u; if (Math.abs(AUTO.z / a.z - 1) < .004) AUTO.z = a.z; }
  CORTADO = false; AUTO.q = quien; AUTO.pz = MOSTRADA; return AUTO; }
// (dos dedos —o la rueda—: acercar y alejar; de cerca, un dedo corre la vista; doble toque, entera otra vez)
const LUPA = { z: 1, x: 0, y: 0, mia: false }, dedos = new Map(); let pinza = null, toqueAntes = 0;
const juntos = () => { const v = [...dedos.values()], n = v.length; return { x: v.reduce((s, q) => s + q[0], 0) / n, y: v.reduce((s, q) => s + q[1], 0) / n, d: n > 1 ? Math.max(20, Math.hypot(v[0][0] - v[1][0], v[0][1] - v[1][1])) : 1 }; };
// (x, y: cuánto se corre el centro, en puntos de la pantalla; el punto de debajo de los dedos se queda ahí)
function lupa(z, cx, cy, dx = 0, dy = 0){ LUPA.mia = true; z = Math.max(1, Math.min(4, z)); const CW = cv.clientWidth, CH = cv.clientHeight, mx = cx - CW / 2, my = cy - CH / 2, f = z / LUPA.z, lx = CW * (z - 1) / 2, ly = CH * (z - 1) / 2;
  LUPA.x = Math.max(-lx, Math.min(lx, mx - (mx - LUPA.x) * f + dx)); LUPA.y = Math.max(-ly, Math.min(ly, my - (my - LUPA.y) * f + dy)); LUPA.z = z; }
cv.addEventListener('pointerdown', e => { try { cv.setPointerCapture(e.pointerId); } catch (x) {} dedos.set(e.pointerId, [e.clientX, e.clientY]); pinza = juntos();
  if (dedos.size === 1) { const a = performance.now(); if (a - toqueAntes < 300) Object.assign(LUPA, { z: 1, x: 0, y: 0, mia: false }); toqueAntes = a; } });
cv.addEventListener('pointermove', e => { if (!dedos.has(e.pointerId) || (dedos.size === 1 && !LUPA.mia)) return; dedos.set(e.pointerId, [e.clientX, e.clientY]); const j = juntos(); lupa(LUPA.z * j.d / pinza.d, j.x, j.y, j.x - pinza.x, j.y - pinza.y); pinza = j; });
const soltar = e => { dedos.delete(e.pointerId); pinza = dedos.size ? juntos() : null; };
cv.addEventListener('pointerup', soltar); cv.addEventListener('pointercancel', soltar);
cv.addEventListener('wheel', e => { e.preventDefault(); lupa(LUPA.z * Math.exp(-e.deltaY * .0015), e.clientX, e.clientY); }, { passive: false });
let ultimo = performance.now();
function cuadro(ahora){
  const dt = Math.min(.1, (ahora - ultimo) / 1000); ultimo = ahora;
  if (!PAUSA) avanzar(dt * VEL);
  const t = R.t, dpr = window.devicePixelRatio || 1, CW = cv.clientWidth, CH = cv.clientHeight;
  if (cv.width !== Math.round(CW * dpr)) { cv.width = Math.round(CW * dpr); cv.height = Math.round(CH * dpr); }
  O.hervir(0);
  { const v = piezaVista(); if ((VISTA === 'una' || v === 'campo' || MOSTRADA === 'campo') && v !== MOSTRADA) { CAMBIO = MOSTRADA && !PAUSA && !CORTADO ? { antes: copiaDe(cv), dir: VISTA === 'una' ? haciaPieza(MOSTRADA, v) : null, desde: ahora } : null; MOSTRADA = v; } }
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#2a1d14'; g.fillRect(0, 0, cv.width, cv.height);
  const arriba = 52 * dpr, abajo = 56 * dpr, fuera = piezaVista() === 'campo', piezas = VISTA === 'casa' && !fuera ? ORDEN_CASA : [piezaVista()];
  const sep = 14, AW = piezas.reduce((m, p) => m + (PIEZAS[p].w || W) + sep, -sep), k0 = Math.min(cv.width / ((piezas.length > 1 ? AW : W) + 14), (cv.height - arriba - abajo) / (H + 10)); let k = k0 * LUPA.z;
  if (!LUPA.mia && !fuera && piezas.length === 1) { const { w, h } = PIEZAS[piezas[0]], kb = k0 / dpr, C = camaraSola(kb, w, h, PAUSA ? 0 : dt), K = kb * C.z, tope = (v, lim) => Math.max(-Math.max(0, lim), Math.min(Math.max(0, lim), v));
    LUPA.z = C.z; LUPA.x = tope((AW / 2 - C.x) * K, (w * K - CW) / 2); LUPA.y = (52 - 56) / 2 * (1 - C.z) + tope((h / 2 - C.y) * K, (h * K - (CH - 108)) / 2); k = k0 * LUPA.z; }
  const ox = (cv.width - AW * k) / 2 + LUPA.x * dpr, oy0 = cv.height / 2 + (arriba - abajo) / 2 * LUPA.z - H * k / 2 + LUPA.y * dpr, donde = {};
  if (fuera) Object.assign(donde, dibujarCampo(dpr, dt)); else O.afuera(false);
  if (!fuera) piezas.forEach((pz, i) => {
    const { w, h } = PIEZAS[pz], x0 = ox + (piezas.slice(0, i).reduce((m, p) => m + PIEZAS[p].w + sep, 0)) * k, oy = oy0 + (H - h) / 2 * k; g.setTransform(k, 0, 0, k, x0, oy);
    g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip(); dibujarPieza(g, pz, t); g.restore();
    g.fillStyle = g.createPattern(O.paper, 'repeat'); g.globalAlpha = .9; g.fillRect(0, 0, w, h); g.globalAlpha = 1;
    for (const q of QS) { const P = PER[q]; if (P.visible && P.pieza === pz) donde[q] = [x0 + P.p.x * k, oy + (P.p.y - (P.p.sit ? 44 : 56)) * k]; }
    if (VISTA === 'casa') { g.setTransform(1, 0, 0, 1, 0, 0); g.font = `${13 * dpr}px Georgia`; g.fillStyle = '#f6efdf'; g.textAlign = 'left'; g.textBaseline = 'bottom'; g.fillText(PIEZAS[pz].nombre, x0, oy - 4 * dpr); } });
  { const n = R.cierra != null ? (t - R.cierra) / .45 : R.abre != null ? 1.1 - (t - R.abre) / .55 : 0; if (n > 0) { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = `rgba(18,12,8,${Math.min(1, n)})`; g.fillRect(0, 0, cv.width, cv.height); } }   // (el fundido a negro de un corte)
  if (!LUPA.mia) Angular.pon(g, t, AUTO.n);   // (el gran angular: la pieza se comba y se mece)
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  // (los globos: lo último que dijo cada una que se ve)
  for (const b of R.globos) { if (b.q === 'narra' || b.desde > t || !donde[b.q] || R.globos.some(o => o.q === b.q && o.desde <= t && o.desde > b.desde)) continue; globo(donde[b.q][0] / dpr, donde[b.q][1] / dpr, b, VISTA === 'casa' ? 150 : 230); }
  if (CAMBIO && !deslizar(g, cv, CAMBIO, ahora)) CAMBIO = null;
  // (la narración, la pieza, la hora, lo que hace cada una)
  const nr = [...R.globos].reverse().find(b => b.q === 'narra' && b.desde <= t), N = document.getElementById('narra');
  N.style.display = nr ? 'block' : 'none'; if (nr) N.textContent = '✨ ' + nr.dice; TECHO = nr ? N.offsetTop + N.offsetHeight + 6 : 56;
  document.getElementById('donde').textContent = VISTA === 'casa' && !fuera ? 'Tejas Verdes' : fuera && PIEZAS.campo.nombre !== 'afuera' ? PIEZAS.campo.nombre : 'Tejas Verdes · ' + PIEZAS[MOSTRADA].nombre;
  const [h, m] = String(ES.hora ?? 15).split(':').map(Number), tot = h * 60 + (m || 0) + R.s / 60;
  document.getElementById('reloj').textContent = `${String(Math.floor(tot / 60) % 24).padStart(2, '0')}:${String(Math.floor(tot % 60)).padStart(2, '0')}`;
  const nom = l => ES.lugares?.[l]?.nombre || PIEZAS[l]?.nombre || l;
  document.getElementById('quehacen').innerHTML = QS.map(q => { const P = PER[q], r = P.rec; return `<b>${ES.quienes[q]}</b>: ${!r ? '' : r.va ? ('va a ' + nom(r.va.a)).replace(/^va a el /, 'va al ') : nom(r.lugar) + (r.que ? ' · ' + r.que.replace(/_/g, ' ') : '') + (P.mano ? ' · con ' + P.mano : '')}${P.visible ? '' : ' <i>(no se ve)</i>'}`; }).join('<br>');
  if (!arrastra) document.getElementById('tiempo').value = Math.round(Math.min(1, R.i / GRUPOS.length) * 1000);
  requestAnimationFrame(cuadro); }

// ---------------------------------------------------------------- los botones
const bP = document.getElementById('bPausa'), bV = document.getElementById('bVel'), bVi = document.getElementById('bVista'), rg = document.getElementById('tiempo');
const ponP = () => { bP.textContent = PAUSA ? '▶' : '⏸'; }, ponVi = () => { bVi.textContent = VISTA === 'casa' ? '🏠 las tres piezas' : '🏠 una pieza'; }; ponP(); ponVi();
bP.onclick = () => { PAUSA = !PAUSA; ponP(); };
bV.onclick = () => { VEL = VEL === 1 ? 2 : VEL === 2 ? 4 : 1; bV.textContent = '×' + VEL; };
bVi.onclick = () => { VISTA = VISTA === 'casa' ? 'una' : 'casa'; ponVi(); };
const bC = document.getElementById('bCam'); bC.onclick = () => { AUTO.si = !AUTO.si; bC.classList.toggle('no', !AUTO.si); Object.assign(LUPA, { z: 1, x: 0, y: 0, mia: false }); };
document.getElementById('bQue').onclick = () => document.getElementById('quehacen').classList.toggle('oculto');
let arrastra = false;
rg.oninput = () => { arrastra = true; const k = Math.floor(rg.value / 1000 * GRUPOS.length); reiniciar(); while (R.i < k && !R.fin) avanzar(.1); };
rg.onchange = () => { arrastra = false; };
window.AEREA = { LUPA, AUTO, toma: tomaAhora, irA, reiniciar, avanzar, R, PER, get AG(){ return AG; }, GRUPOS, pausar: v => { PAUSA = v; ponP(); }, vista: v => { VISTA = v; ponVi(); },
  estado: () => QS.map(q => ({ q, pieza: PER[q].pieza, x: Math.round(PER[q].p.x), y: Math.round(PER[q].p.y), visible: PER[q].visible, sentada: PER[q].p.sit, mano: PER[q].mano, que: PER[q].rec?.que })) };
requestAnimationFrame(cuadro);
if (+qs.get('t') > 0) irA(+qs.get('t'));   // (?t=segundos: desde ahí)
// (las fotos de los errores: cuerpo/foto.js)
const ERRADAS = Foto.poner({ barra: document.getElementById('controles'), lienzo: cv, titulo: ES.id || qs.get('escena') || 'te', pausado: () => PAUSA, pausar: v => { PAUSA = v; ponP(); },
  datos: () => { const r = x => +x.toFixed(1), esc = qs.get('escena') || 'te', gente = QS.map(q => PER[q]).filter(P => P.visible).map(P => ({ q: P.q, lugar: P.pieza, hace: P.rec?.va ? 'va a ' + P.rec.va.a : P.rec?.que || null, gesto: P.g?.nombre || null, gt: P.g ? r(R.t - P.g.t0) : null, x: r(P.p.x), y: r(P.p.y), rumbo: r(P.p.ang), mano: P.mano || null, sombrero: P.somb || null }));
    const dicen = R.globos.filter(b => b.desde <= R.t).map(b => b.q + ': ' + b.dice), narra = dicen.findLast(x => x.startsWith('narra: '));
    return { escena: esc, vista: '2D', version: Foto.version(), t: R.t, hora: document.getElementById('reloj').textContent, camara: { vista: VISTA, pieza: MOSTRADA, zoom: +LUPA.z.toFixed(2), x: r(LUPA.x), y: r(LUPA.y) }, gente, dicen, enlace: location.href.split('?')[0] + `?escena=${esc}&t=${R.t.toFixed(2)}&pausa`,
      lineas: [`2D · versión ${Foto.version()} · ${MOSTRADA}, zoom ${LUPA.z.toFixed(2)}`, gente.map(P => `${ES.quienes[P.q]}: ${(P.hace || 'nada').replace(/_/g, ' ')}${P.gesto ? ` [${P.gesto} ${P.gt} s]` : ''} en ${P.lugar}`).join(' · '), ...(narra ? [narra] : [])] }; } });
setInterval(() => { if (R.fin && !PAUSA) ERRADAS.fin(); }, 500);   // (terminó: se descargan)

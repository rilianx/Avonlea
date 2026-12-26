/* LA VISTA AÉREA: una escena grabada por el motor (tools/mundo/escena.js → tools/cuerpo/escenas/<escena>.js), vista
   desde arriba, en casillas, con formas simples. Es la misma escena que escena.html, pero mucho más simple de mover:
     - el piso de abajo de Tejas Verdes, del plano (casa.js), en casillas de CEL px del plano; un poco de patio alrededor;
     - en cada casilla, una sola cosa: un mueble, o una persona (la silla o el sofá, con quien se sienta en ellos);
     - los muros van entre casillas, con el hueco de cada puerta del plano;
     - caminar es ir de casilla en casilla: Grid Engine (tools/vendor/GridEngine.min.js) busca el camino, rodea los
       muebles y no deja a dos en la misma casilla;
     - lo que hace cada una, lo dice el motor: adónde va, junto a qué, sentada o de pie, qué tiene en la mano, con qué
       gesto, qué deja en la mesa; las líneas, en globos; la narración, abajo.
   El reloj es de esta página (Grid Engine sin Phaser —GridEngineHeadless—, avanzado a mano): se puede pausar,
   adelantar, saltar a un momento y avanzar de a poco para la hoja de revisión. Phaser solo dibuja.
   ?escena=te (la del té, por ahora la que se prueba). */
'use strict';
const ES = ESCENAS[0], CASA = Casa.crear(ES.tablero), PLANO = ES.tablero.plano;
const GI = window.GridEngineImports;
const QS = Object.keys(ES.quienes);

// ---------------------------------------------------------------- las casillas
const CEL = 10;   // (px del plano por casilla: lo que ocupa una persona)
const MO = 3, MN = 6, ME = 9, MS = 6;   // (casillas de patio al oeste, al norte, al este y al sur de la casa)
const PIEZAS = Object.entries(PLANO.piezas).filter(([, p]) => p.piso === 0);
const CASA_X = Math.max(...PIEZAS.map(([, p]) => p.x + p.w)), CASA_Y = Math.max(...PIEZAS.map(([, p]) => p.y + p.h));
const COLS = MO + Math.ceil(CASA_X / CEL) + ME, FILAS = MN + Math.ceil(CASA_Y / CEL) + MS;
const centro = (i, j) => [(i - MO) * CEL + CEL / 2, (j - MN) * CEL + CEL / 2];   // (de la casilla, en px del plano)
const celdaDe = (x, y) => ({ x: Math.floor(x / CEL) + MO, y: Math.floor(y / CEL) + MN });
const dentro = c => c.x >= 0 && c.y >= 0 && c.x < COLS && c.y < FILAS;
const clave = c => c.x + ',' + c.y;
const PZ = [...Array(FILAS)].map((_, j) => [...Array(COLS)].map((_, i) => { const [x, y] = centro(i, j), e = PIEZAS.find(([, p]) => x >= p.x && x < p.x + p.w && y >= p.y && y < p.y + p.h); return e ? e[0] : null; }));
const piezaEn = c => dentro(c) ? PZ[c.y][c.x] : null;   // (null: el patio)
// (las puertas: entre piezas, y las de afuera; un muro entre dos casillas de distinta pieza, salvo donde cae una puerta)
const PUERTAS = CASA.puertas.filter(d => d.piso === 0 && (d.tipo === 'puerta' || d.tipo === 'afuera'));
const MEDIA_PUERTA = Casa.PUERTA / 2;
function muro(a, b){
  if (piezaEn(a) === piezaEn(b)) return false;
  if (a.y === b.y) { const xe = (Math.max(a.x, b.x) - MO) * CEL, ym = centro(a.x, a.y)[1]; return !PUERTAS.some(d => d.o === 'v' && Math.abs(d.en[0] - xe) < 1 && Math.abs(d.en[1] - ym) < MEDIA_PUERTA); }
  const ye = (Math.max(a.y, b.y) - MN) * CEL, xm = centro(a.x, a.y)[0]; return !PUERTAS.some(d => d.o === 'h' && Math.abs(d.en[1] - ye) < 1 && Math.abs(d.en[0] - xm) < MEDIA_PUERTA); }

// ---------------------------------------------------------------- los muebles: cada uno, en sus casillas
// (la huella, en px del plano: la mesa, ma × mb de cada lado; la caja, a × b; el sofá, su largo; girado, de lado)
function huella(m){
  let w, h; const [x, y] = m.en;
  switch (m.cosa) {
    case 'mesa': w = 2 * (m.ma || 10); h = 2 * (m.mb || 8); break;
    case 'silla': case 'mantequera': w = h = 8; break;
    case 'sofa': w = m.largo || 40; h = 14; break;
    case 'caja': w = m.a || 14; h = m.b || 14; break;
    case 'estufa': w = 20; h = 16; break;
    case 'fregadero': w = 24; h = 12; break;
    case 'cama': w = m.largo || 50; h = 26; break;
    case 'alfombra': w = m.a || 30; h = m.b || 20; break;
    default: return null; }
  if ((((m.giro || 0) % 180) + 180) % 180 === 90) [w, h] = [h, w];
  return { x0: x - w / 2, y0: y - h / 2, x1: x + w / 2, y1: y + h / 2 }; }
const MUEBLES = Casa.AMUEBLADO.filter(m => m.piso === 0).map(m => ({ ...m, r: huella(m), cosas: [] }));
const BLOQ = [...Array(FILAS)].map(() => Array(COLS).fill(null));   // (qué mueble hay en cada casilla)
for (const m of MUEBLES) { if (!m.r || m.cosa === 'alfombra') { m.celdas = []; continue; }
  const cs = []; for (let j = 0; j < FILAS; j++) for (let i = 0; i < COLS; i++) { const [x, y] = centro(i, j); if (x > m.r.x0 && x < m.r.x1 && y > m.r.y0 && y < m.r.y1) cs.push({ x: i, y: j }); }
  if (!cs.length) cs.push(celdaDe(...m.en));
  m.celdas = cs.filter(c => !BLOQ[c.y][c.x]); for (const c of m.celdas) BLOQ[c.y][c.x] = m; }
const ESCALON = { cosa: 'escalera' };   // (la escalera: sus casillas no se pisan —aquí nadie sube—)
for (let j = 0; j < FILAS; j++) for (let i = 0; i < COLS; i++) { const [x, y] = centro(i, j), e = CASA.escalera; if (e && x > e.x[0] && x < e.x[1] && y > e.y[0] && y < e.y[1]) BLOQ[j][i] = ESCALON; }
const ASIENTO = m => m && (m.cosa === 'silla' || m.cosa === 'sofa');
const mueble = (lugar, id) => MUEBLES.find(m => m.lugar === lugar && (m.id === id || m.cosa === id));

// ---------------------------------------------------------------- Grid Engine (sin Phaser: el reloj es nuestro)
const DIRS = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };
const GE = new GI.GridEngineHeadless(false);
GE.create(new GI.ArrayTilemap({ piso: { data: [...Array(FILAS)].map(() => Array(COLS).fill(0)) } }), {
  characters: QS.map((q, k) => ({ id: q, speed: 3.6, startPosition: { x: COLS - 1, y: k } })),
  numberOfDirections: 4,
  // (bloquea: un mueble; o el muro entre la casilla de donde viene y esta —direction: el lado por donde entra—)
  isTileBlocking: (pos, _capa, dir) => { if (!dentro(pos)) return true; if (BLOQ[pos.y][pos.x]) return true; const d = dir && DIRS[dir]; if (!d) return false; const de = { x: pos.x + d[0], y: pos.y + d[1] }; return dentro(de) && muro(de, pos); },
});

// ---------------------------------------------------------------- dónde va cada una
const libreDe = (c, q) => dentro(c) && !BLOQ[c.y][c.x] && !QS.some(o => o !== q && PER[o].visible && (clave(PER[o].celda()) === clave(c) || (PER[o].meta && clave(PER[o].meta.c) === clave(c)) || (PER[o].asiento && clave(PER[o].asiento) === clave(c))));
// (la casilla libre más cerca de c, de la misma pieza —o del patio—: a lo ancho)
function cerca(c, q, misma = true){
  const pz = piezaEn(c), vistos = new Set([clave(c)]), cola = [c];
  while (cola.length) { const a = cola.shift(); if (libreDe(a, q) && (!misma || piezaEn(a) === pz)) return a;
    for (const [dx, dy] of Object.values(DIRS)) { const b = { x: a.x + dx, y: a.y + dy }; if (dentro(b) && !vistos.has(clave(b))) { vistos.add(clave(b)); cola.push(b); } } }
  return c; }
// (un asiento está libre si nadie más está sentado en él ni va a sentarse ahí)
const asientoLibre = (c, q) => !QS.some(o => o !== q && ((PER[o].asiento && clave(PER[o].asiento) === clave(c)) || (PER[o].meta?.asiento && clave(PER[o].meta.asiento) === clave(c))));
const dist = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
const centroDe = pz => { const p = PLANO.piezas[pz]; return celdaDe(p.x + p.w / 2, p.y + p.h / 2); };
// (junto a un mueble: una casilla libre al lado de las suyas, la más cerca de donde está ella)
function alLado(m, q, desde){
  const op = []; for (const c of m.celdas.length ? m.celdas : [celdaDe(...m.en)]) for (const [dx, dy] of Object.values(DIRS)) { const b = { x: c.x + dx, y: c.y + dy }; if (libreDe(b, q) && piezaEn(b) === m.lugar && !muro(c, b)) op.push(b); }
  return op.sort((a, b) => dist(a, desde) - dist(b, desde))[0] || cerca(celdaDe(...m.en), q); }
// (sentarse: la silla que es suya —silla_ana—; si no, la libre más cerca de la mesa —o del mueble—, que no sea la de otra que está en la escena)
function asientoPara(q, lugar, m){
  if (ASIENTO(m)) return m.celdas.find(c => asientoLibre(c, q)) || m.celdas[0];
  const suya = mueble(lugar, 'silla_' + q); if (suya && suya.celdas[0] && asientoLibre(suya.celdas[0], q)) return suya.celdas[0];
  const ref = m ? celdaDe(...m.en) : centroDe(lugar);
  const sillas = MUEBLES.filter(s => s.lugar === lugar && s.cosa === 'silla' && !QS.some(o => o !== q && s.id === 'silla_' + o)).flatMap(s => s.celdas).filter(c => asientoLibre(c, q));
  return sillas.sort((a, b) => dist(a, ref) - dist(b, ref))[0] || null; }
// (afuera: la casa está en su cuadrante del mapa —el patio—; los de al lado, en el borde; los demás, no se ven)
const CELDA_CASA = (PLANO.afuera.cocina?.celda || 'c:4,2').match(/c:(\d+),(\d+)/).slice(1).map(Number);
function afuera(l){ const k = ES.lugares[l]?.celda || (/^c:(\d+),(\d+)$/.exec(l) || []).slice(1).map(Number); if (!k || k.length < 2) return 'lejos';
  const dx = k[0] - CELDA_CASA[0], dy = k[1] - CELDA_CASA[1]; if (!dx && !dy) return 'patio'; if (Math.abs(dx) + Math.abs(dy) === 1) return dx > 0 ? 'este' : dx < 0 ? 'oeste' : dy > 0 ? 'sur' : 'norte'; return 'lejos'; }
const borde = (lado, fila) => lado === 'este' ? { x: COLS - 1, y: fila } : lado === 'oeste' ? { x: 0, y: fila } : lado === 'norte' ? { x: Math.floor(COLS / 2), y: 0 } : { x: Math.floor(COLS / 2), y: FILAS - 1 };
// (la puerta de afuera de una pieza: la casilla de adentro y la de afuera)
function puertaAfuera(pz){ const d = PUERTAS.find(d => d.tipo === 'afuera' && d.de.includes(pz)) || PUERTAS.find(d => d.tipo === 'afuera'); const a = celdaDe(d.en[0], d.en[1] - (d.o === 'h' ? .1 : 0)), b = celdaDe(d.en[0], d.en[1] + (d.o === 'h' ? .1 : 0));
  return piezaEn(a) ? { adentro: a, afuera: b } : { adentro: b, afuera: a }; }

// ---------------------------------------------------------------- cada persona
const PER = {};
class Persona {
  constructor(q){ this.q = q; this.visible = false; this.rec = null; this.meta = null; this.asiento = null; this.desde = 0; this.mira = null; this.paseo = null; this.cara = null; }
  celda(){ return GE.getPosition(this.q); }
  ocupada(){ return !!this.meta || GE.isMoving(this.q); }
  // (ir a una casilla; sentarse: hasta al lado del asiento, y ahí se sienta —salta a él—; ocultarse: al llegar al borde, se va)
  ir(c, { asiento = null, ocultar = false } = {}){
    if (this.asiento && (!asiento || clave(asiento) !== clave(this.asiento))) { const s = this.asiento; this.asiento = null; GE.setPosition(this.q, cerca(s, this.q)); }   // (se levanta: a la casilla libre de al lado)
    if (asiento && this.asiento && clave(asiento) === clave(this.asiento)) { this.meta = null; return; }
    this.meta = { c, asiento, ocultar, desde: T.t, quieta: 0 };
    if (clave(this.celda()) !== clave(c)) GE.moveTo(this.q, c, { noPathFoundStrategy: 'CLOSEST', pathBlockedStrategy: 'WAIT', pathBlockedWaitTimeoutMs: 1500 }); }
  paso(dt){
    const M = this.meta; if (!M) return this.pasear(dt);
    if (GE.isMoving(this.q)) { M.quieta = 0; return; }
    const aqui = this.celda(), llego = clave(aqui) === clave(M.c);
    M.quieta += dt;
    if (M.asiento && (llego || dist(aqui, M.asiento) <= 1 || M.quieta > 1.5)) { GE.setPosition(this.q, M.asiento); this.asiento = M.asiento; this.meta = null; return; }
    if (llego || M.quieta > 2.5) { if (M.ocultar) this.visible = false; this.meta = null; return; }
    if (M.quieta > .8 && !M.reintento) { M.reintento = true; GE.moveTo(this.q, M.c, { noPathFoundStrategy: 'CLOSEST' }); } }
  // (pasearse —el gesto que va y viene—: de su sitio al medio de la pieza y de vuelta)
  pasear(){ const P = this.paseo; if (!P || GE.isMoving(this.q)) return; P.i = 1 - P.i; GE.moveTo(this.q, P.i ? P.b : P.a, { noPathFoundStrategy: 'CLOSEST' }); }
  aparecer(c){ GE.setPosition(this.q, c); this.visible = true; }
  // (lo que dice el motor que hace ahora)
  hacer(r, sig){
    const ant = this.rec; this.rec = r; this.desde = T.t; this.paseo = null; this.cara = r.cuadro?.cara || null;
    if (ant?.cuadro?.queda && !ant.va && !(ant.que === r.que && ant.lugar === r.lugar)) {   // (lo mismo, seguido —servir el vaso, en dos registros—: lo deja una vez, al terminar)
      const m = mueble(ant.lugar, ant.junto_a); if (m) for (const c of ant.cuadro.queda) m.cosas.push(c); }   // (lo que dejó: la botella en la mesa)
    this.mira = r.cuadro?.mira && PER[r.cuadro.mira] ? r.cuadro.mira : null;
    const enCasa = l => !!PLANO.piezas[l] && PLANO.piezas[l].piso === 0;
    if (r.va) {   // (de camino: adonde va, si se ve —en la casa o en el patio—; si sale, hasta el borde)
      const a = r.va.a, aqui = r.lugar, ladoA = enCasa(a) ? null : afuera(a), ladoAqui = enCasa(aqui) ? null : afuera(aqui);
      if (!this.visible) { if (ladoAqui === 'lejos' && !enCasa(a) && ladoA === 'lejos') return; const lado = ladoAqui && ladoAqui !== 'patio' && ladoAqui !== 'lejos' ? ladoAqui : (ladoA && ladoA !== 'patio' && ladoA !== 'lejos' ? ladoA : 'este'); if (ladoAqui === 'lejos' && sig && afuera(sig.lugar) === 'lejos') return; this.aparecer(borde(lado, MN - 2)); }
      if (enCasa(a)) { const s = sig && !sig.va && sig.lugar === a ? this.sitio(sig) : null; return this.ir(s?.c || cerca(centroDe(a), this.q), s || {}); }
      if (ladoA === 'patio') return this.ir(cerca(puertaAfuera(piezaEn(this.celda()) || 'cocina').afuera, this.q, false));
      const lado = ladoA === 'lejos' ? (ladoAqui && !['patio', 'lejos'].includes(ladoAqui) ? ladoAqui : 'este') : ladoA;
      return this.ir(borde(lado, this.celda().y), { ocultar: ladoA === 'lejos' }); }
    if (!enCasa(r.lugar)) { const l = afuera(r.lugar); if (l === 'lejos') { this.visible = false; return; } if (!this.visible) this.aparecer(borde(l === 'patio' ? 'este' : l, MN - 2)); return; }
    if (!this.visible) this.aparecer(cerca(centroDe(r.lugar), this.q));
    const s = this.sitio(r); if (s) this.ir(s.c, s);
    if (r.cuadro?.gesto === 'pasearse_nerviosa' && s) { const b = cerca(centroDe(r.lugar), this.q); this.paseo = { a: s.c, b, i: 0 }; }
  }
  // (dónde: el sitio de lo que hace, en su pieza)
  sitio(r){
    const aqui = this.celda(), pz = r.lugar, m = r.junto_a && r.junto_a !== 'puerta' ? mueble(pz, r.junto_a) : null;
    if (r.junto_a === 'puerta') { const p = puertaAfuera(pz); return { c: cerca(p.adentro, this.q) }; }
    if (r.cuadro?.postura === 'sentada') { const a = asientoPara(this.q, pz, m); if (a) return { c: cerca(a, this.q), asiento: a }; }
    if (m) return { c: alLado(m, this.q, aqui) };
    if (piezaEn(aqui) === pz && this.visible) return { c: aqui };   // (sin nada que hacer, o algo sin mueble: se queda donde está)
    return { c: cerca(centroDe(pz), this.q) }; }
}
for (const q of QS) PER[q] = new Persona(q);

// ---------------------------------------------------------------- el tiempo: los pasos del motor, de a grupos
/* (lo de un mismo instante del motor, junto. El siguiente grupo empieza cuando: terminaron las líneas que se están
   diciendo; quienes hacen algo en él llegaron adonde iban; y pasó un poco —lo que pasa en el motor entre uno y otro,
   hasta TOPE segundos—. Un salto largo del motor sin nadie que hable —los minutos entre vaso y vaso— es una elipsis:
   fundido, y cada una, ya donde iba) */
const TOPE = 3, ELIPSIS = 40, PACIENCIA = 25;
const leer = d => 1.6 + d.length * .055;
const GRUPOS = []; for (const p of ES.pasos) { const u = GRUPOS[GRUPOS.length - 1]; if (u && u.s === p.s) u.pasos.push(p); else GRUPOS.push({ s: p.s, pasos: [p] }); }
const T = { t: 0, i: 0, voz: 0, hold: 0, globos: [], fundido: -9, fin: false, s: 0 };
function empezarGrupo(k){
  const G = GRUPOS[k], sigG = GRUPOS[k + 1]; T.s = G.s;
  for (const p of G.pasos) {
    if (p.dice) { const desde = Math.max(T.t, T.voz); T.voz = desde + leer(p.dice); T.globos.push({ q: p.q, dice: p.dice, desde, hasta: T.voz, cuerpo: p.cuerpo || [] }); continue; }
    const P = PER[p.q]; if (!P) continue;
    const sig = ES.pasos.find(x => x.q === p.q && !x.dice && x.s > p.s); P.hacer(p, sig);
  }
  const gap = sigG ? sigG.s - G.s : 0, habla = G.pasos.some(p => p.dice);
  if (sigG && gap > ELIPSIS && !habla) T.elipsis = true;
  T.hold = T.t + Math.min(gap, TOPE);
}
function puedeSeguir(){
  const G = GRUPOS[T.i]; if (!G) return false;
  if (T.t < T.voz || T.t < T.hold) return false;
  if (T.elipsis) { T.elipsis = false; T.fundido = T.t; for (const P of Object.values(PER)) if (P.meta) { GE.stopMovement(P.q); GE.setPosition(P.q, P.meta.asiento || P.meta.c); if (P.meta.asiento) P.asiento = P.meta.asiento; if (P.meta.ocultar) P.visible = false; P.meta = null; } return true; }
  for (const p of G.pasos) { const P = PER[p.q]; if (P && P.ocupada() && T.t - P.desde < PACIENCIA) return false; }
  return true; }
function avanzar(dt){
  if (T.fin) return;
  T.t += dt; GE.update(T.t * 1000, dt * 1000);
  for (const P of Object.values(PER)) P.paso(dt);
  while (T.i < GRUPOS.length && (T.i === 0 || puedeSeguir())) { empezarGrupo(T.i); T.i++; }
  if (T.i >= GRUPOS.length && T.t > T.voz + 3 && !Object.values(PER).some(P => P.ocupada() && !P.paseo)) T.fin = true;
  T.globos = T.globos.filter(g => g.hasta > T.t);
}
// (volver a empezar, y llegar hasta t: para saltar con la barra, y para la hoja de revisión)
function reiniciar(){
  Object.assign(T, { t: 0, i: 0, voz: 0, hold: 0, globos: [], fundido: -9, fin: false, s: 0, elipsis: false });
  for (const m of MUEBLES) m.cosas = [];
  QS.forEach((q, k) => { const P = PER[q] = new Persona(q); GE.stopMovement(q); GE.setPosition(q, { x: COLS - 1, y: k }); void P; }); }
function irA(t){ if (t < T.t) reiniciar(); while (T.t < t && !T.fin) avanzar(Math.min(.05, t - T.t)); }

// ---------------------------------------------------------------- el dibujo (Phaser)
const TS = 24;   // (px de pantalla —sin zoom— por casilla)
const aMundo = (x, y) => [(x / CEL + MO) * TS, (y / CEL + MN) * TS];   // (px del plano → px del dibujo)
const hx = s => parseInt(s.replace('#', ''), 16);
const SUELO = { cocina: '#dcb27a', cuarto_de_estar: '#c99a63', escalera: '#b98d5c', sala: '#c99a63', pieza_matthew: '#c4a070', despensa: '#b0905e' };
const MUEBLE_COLOR = { mesa: '#efe4c8', silla: '#8a6040', sofa: '#6b8f5a', caja: '#9a6e44', estufa: '#3a3436', fregadero: '#9a9aa2', mantequera: '#b08a5a', cama: '#f2ede2', alfombra: '#b9655a' };
const ASPECTO = { ana: { vestido: '#5f8f5a', pelo: '#c8552d' }, diana: { vestido: '#d98aa0', pelo: '#2a1d1a' }, matthew: { vestido: '#5a6a7a', pelo: '#9a9a9a' }, marilla: { vestido: '#6a5a7a', pelo: '#6a5a4a' } };
const COSA = { botella: '#a0303a', vaso: '#e8f0f4', taza: '#ffffff', tetera: '#9db3bf', manzana: '#c0392b' };
const CARA = { feliz: '🙂', triste: '😢', llorando: '😭', enojada: '😠', sorprendida: '😮', asustada: '😨', pensativa: '🤔', avergonzada: '😳', preocupada: '😟', mareada: '😵' };
let VISTA = new URLSearchParams(location.search).get('casa') != null ? 'casa' : 'pieza', NOMBRES = true, VEL = 1, PAUSA = new URLSearchParams(location.search).has('pausa');
let escena = null;

function dibujarFijo(g, txt){
  // (el patio; los suelos; las alfombras; la escalera; los muebles; los muros, con sus puertas; las ventanas)
  g.fillStyle(hx('#9cbf7a')).fillRect(0, 0, COLS * TS, FILAS * TS);
  for (const [id, p] of PIEZAS) { const [x0, y0] = aMundo(p.x, p.y), [x1, y1] = aMundo(p.x + p.w, p.y + p.h); g.fillStyle(hx(SUELO[id] || '#c99a63')).fillRect(x0, y0, x1 - x0, y1 - y0);
    g.lineStyle(1, hx('#7a5536'), .18); for (let y = y0 + 8; y < y1; y += 8) g.lineBetween(x0, y, x1, y);
    if (NOMBRES) txt.push(escena.add.text(x0 + 4, y0 + 3, ES.lugares[id]?.nombre || id.replace(/_/g, ' '), { fontFamily: 'Georgia', fontSize: '11px', color: '#5a3a24', fontStyle: 'italic' }).setAlpha(.7)); }
  for (const m of MUEBLES.filter(m => m.cosa === 'alfombra' && m.r)) { const [x0, y0] = aMundo(m.r.x0, m.r.y0), [x1, y1] = aMundo(m.r.x1, m.r.y1); g.fillStyle(hx('#b9655a'), .55).fillEllipse((x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, y1 - y0); g.fillStyle(hx('#d9a441'), .5).fillEllipse((x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) * .6, (y1 - y0) * .6); }
  for (let j = 0; j < FILAS; j++) for (let i = 0; i < COLS; i++) if (BLOQ[j][i] === ESCALON) { g.fillStyle(hx('#8a6040')).fillRect(i * TS, j * TS, TS, TS); g.lineStyle(2, hx('#5a3a24')).lineBetween(i * TS, j * TS + TS - 1, i * TS + TS, j * TS + TS - 1); }
  for (const m of MUEBLES) { if (!m.r || m.cosa === 'alfombra') continue;
    for (const c of m.celdas) { const col = hx(m.color || MUEBLE_COLOR[m.cosa] || '#9a6e44'), pad = m.cosa === 'silla' ? 5 : 1; g.fillStyle(col).fillRect(c.x * TS + pad, c.y * TS + pad, TS - 2 * pad, TS - 2 * pad); }
    if (m.celdas.length) { const xs = m.celdas.map(c => c.x), ys = m.celdas.map(c => c.y), x0 = Math.min(...xs) * TS, y0 = Math.min(...ys) * TS, x1 = (Math.max(...xs) + 1) * TS, y1 = (Math.max(...ys) + 1) * TS;
      g.lineStyle(2, hx('#5a3a24'), .8).strokeRect(x0 + 1, y0 + 1, x1 - x0 - 2, y1 - y0 - 2);
      if (m.cosa === 'mesa') { g.lineStyle(1, hx('#c85046'), .35); for (let x = x0 + 6; x < x1; x += 8) g.lineBetween(x, y0 + 3, x, y1 - 3); }
      if (m.cosa === 'estufa') g.fillStyle(hx('#e8803a')).fillCircle((x0 + x1) / 2, (y0 + y1) / 2, 4);
      if (m.cosa === 'fregadero') g.fillStyle(hx('#bfe0ea')).fillEllipse((x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) * .6, (y1 - y0) * .5);
      if (NOMBRES && m.cosa !== 'silla') txt.push(escena.add.text(x0 + 2, y0 + 1, (m.id || m.cosa).replace(/_/g, ' '), { fontFamily: 'Georgia', fontSize: '8px', color: m.cosa === 'estufa' ? '#f6efdf' : '#3a2414' }).setAlpha(.75)); } }
  // (los muros: entre dos casillas de distinta pieza —o de la casa y el patio—, salvo en las puertas)
  g.lineStyle(4, hx('#4a2e1c'));
  for (let j = 0; j < FILAS; j++) for (let i = 0; i < COLS; i++) { const a = { x: i, y: j };
    if (i + 1 < COLS && muro(a, { x: i + 1, y: j })) g.lineBetween((i + 1) * TS, j * TS - 2, (i + 1) * TS, (j + 1) * TS + 2);
    if (j + 1 < FILAS && muro(a, { x: i, y: j + 1 })) g.lineBetween(i * TS - 2, (j + 1) * TS, (i + 1) * TS + 2, (j + 1) * TS); }
  g.lineStyle(4, hx('#bfe0ea'));
  for (const v of CASA.ventanas.filter(v => v.piso === 0)) { const [x, y] = aMundo(...v.en), L = Casa.VENTANA / CEL * TS / 2; if (v.o === 'h') g.lineBetween(x - L, y, x + L, y); else g.lineBetween(x, y - L, x, y + L); }
}
// (cada una: la sombra, el vestido, la cabeza con el pelo, hacia dónde mira; sentada, más chica sobre su asiento; lo que tiene en la mano; el gesto)
function dibujarPersona(g, P, t){
  const pos = GE.getPosition(P.q), mov = GE.isMoving(P.q), dir = GE.getFacingDirection(P.q), d = DIRS[(dir || 'down').replace(/-.*/, '')] || [0, 1];
  let px = pos.x, py = pos.y;
  if (mov) { const k = GE.getMovementProgress(P.q) / 1000, md = DIRS[GE.getMovementDirection(P.q)] || [0, 0]; px = pos.x - md[0] * (1 - k); py = pos.y - md[1] * (1 - k); }
  let x = (px + .5) * TS, y = (py + .5) * TS, f = d;
  const otro = P.mira && PER[P.mira]?.visible ? GE.getPosition(P.mira) : null;
  if (otro && !mov) { const dx = otro.x - pos.x, dy = otro.y - pos.y; f = Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy) || 1]; }
  const r = P.rec?.cuadro || {}, gesto = mov ? null : r.gesto, sent = !!P.asiento, A = ASPECTO[P.q] || { vestido: '#8a7a6a', pelo: '#4a3a2a' };
  const ga = gesto || '', habla = T.globos.some(g => g.q === P.q && g.desde <= T.t);
  let dx = 0, dy = 0;
  if (/marea|caer/.test(ga) || r.cara === 'mareada') { dx = Math.sin(t * 3) * 2.5; dy = Math.cos(t * 2.3) * 1.5; }
  if (mov) dy += Math.abs(Math.sin(t * 12)) * -1.5;
  x += dx; y += dy;
  const R = sent ? TS * .36 : TS * .42;
  g.fillStyle(0x281a10, .22).fillEllipse(x + 2, y + 4, R * 2.1, R * 1.4);
  g.fillStyle(hx(A.vestido)).fillCircle(x, y, R); g.lineStyle(1.5, hx('#3a2414'), .7).strokeCircle(x, y, R);
  const hxy = [x + f[0] * R * .15, y + f[1] * R * .15 - (sent ? 0 : 2)], RH = R * .62;
  g.fillStyle(hx('#f2d2b6')).fillCircle(hxy[0], hxy[1], RH);
  g.fillStyle(hx(A.pelo)).fillCircle(hxy[0] - f[0] * RH * .35, hxy[1] - f[1] * RH * .35, RH * .82);   // (el pelo, hacia atrás: la cara mira hacia f)
  if (P.q === 'ana') for (const s of [-1, 1]) g.fillStyle(hx(A.pelo)).fillCircle(hxy[0] - f[0] * RH * .9 + f[1] * s * RH * .8, hxy[1] - f[1] * RH * .9 - f[0] * s * RH * .8, RH * .3);   // (las trenzas)
  g.fillStyle(hx('#3a2414')).fillCircle(hxy[0] + f[0] * RH * .55 + f[1] * RH * .3, hxy[1] + f[1] * RH * .55 + f[0] * RH * .3, 1.4).fillCircle(hxy[0] + f[0] * RH * .55 - f[1] * RH * .3, hxy[1] + f[1] * RH * .55 - f[0] * RH * .3, 1.4);   // (los ojos)
  // (en la mano: al lado, hacia donde mira; bebiendo, sube a la boca —salvo mientras habla—; buscando, arriba)
  const mano = r.mano && !mov ? r.mano : (mov ? r.mano : null);
  if (mano) { let k = 0; if (/beber|tomar/.test(ga) && !habla) k = Math.max(0, Math.sin(t * 1.6)); const lado = [-f[1], f[0]];
    const ox = x + lado[0] * R * (1 - k * .6) + f[0] * R * (.4 + k * .3), oy = y + lado[1] * R * (1 - k * .6) + f[1] * R * (.4 + k * .3) - k * 4;
    g.fillStyle(hx(COSA[mano] || '#d9a441')).fillCircle(ox, oy, mano === 'botella' ? 3.6 : 3); g.lineStyle(1, hx('#3a2414'), .8).strokeCircle(ox, oy, mano === 'botella' ? 3.6 : 3); }
  if (/servir/.test(ga)) { const k = (Math.sin(t * 2) + 1) / 2; g.lineStyle(2, hx('#a0303a'), .6 * k).lineBetween(x + f[0] * R, y + f[1] * R, x + f[0] * R * 1.6, y + f[1] * R * 1.6); }
  if (/buscar/.test(ga)) { g.lineStyle(2, hx('#3a2414'), .8).lineBetween(x, y, x + f[0] * R * 1.4, y + f[1] * R * 1.4 - 3); }
  return { x, y, R };
}
function dibujarCosas(g){ for (const m of MUEBLES) { if (!m.cosas.length || !m.celdas.length) continue; const xs = m.celdas.map(c => c.x), ys = m.celdas.map(c => c.y), cx = (Math.min(...xs) + Math.max(...xs) + 1) / 2 * TS, cy = (Math.min(...ys) + Math.max(...ys) + 1) / 2 * TS;
  m.cosas.forEach((c, k) => { const ox = cx + [-10, 10, -4, 6, 0, -14, 14][k % 7], oy = cy + [-3, 3, 6, -6, 0, 4, -4][k % 7]; g.fillStyle(hx(COSA[c] || '#d9a441')).fillCircle(ox, oy, c === 'botella' ? 3.6 : c === 'tetera' ? 4.5 : 3); g.lineStyle(1, hx('#3a2414'), .8).strokeCircle(ox, oy, c === 'botella' ? 3.6 : c === 'tetera' ? 4.5 : 3); }); } }

function crear(){
  escena = this;
  const fijo = this.add.graphics(), txtFijo = []; this.fijo = fijo; this.txtFijo = txtFijo; dibujarFijo(fijo, txtFijo);
  this.vivo = this.add.graphics(); this.textos = []; this.ui = this.add.graphics().setScrollFactor(0);
  this.narra = this.add.text(0, 0, '', { fontFamily: 'Georgia', fontSize: '15px', fontStyle: 'italic', color: '#f6efdf', backgroundColor: 'rgba(40,26,16,.8)', padding: { x: 10, y: 6 }, wordWrap: { width: 600 }, align: 'center' }).setScrollFactor(0).setOrigin(.5, 1).setDepth(10);
}
function encuadrar(cam, W, H){
  // (la pieza de quien habla —o de quien hizo algo último—; afuera, alrededor de ella; o la casa entera)
  const arriba = 44, abajo = document.getElementById('abajo').offsetHeight + 6, alto = H - arriba - abajo;
  let x0 = 0, y0 = 0, x1 = COLS * TS, y1 = FILAS * TS;
  if (VISTA === 'pieza') { const habla = [...T.globos].reverse().find(g => g.q !== 'narra' && g.desde <= T.t && PER[g.q]?.visible);
    const q = habla?.q || (T.foco && PER[T.foco]?.visible ? T.foco : QS.find(q => PER[q].visible)); T.foco = q;
    if (q) { const c = GE.getPosition(q), pz = piezaEn(c), p = pz && PLANO.piezas[pz];
      if (p) { const [a, b] = aMundo(p.x, p.y), [cc, dd] = aMundo(p.x + p.w, p.y + p.h); x0 = a - TS; y0 = b - TS; x1 = cc + TS; y1 = dd + TS; }
      else { x0 = (c.x - 9) * TS; x1 = (c.x + 10) * TS; y0 = (c.y - 6) * TS; y1 = (c.y + 7) * TS; } } }
  const z = Math.min(W / (x1 - x0), alto / (y1 - y0)), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  T.cam = T.cam || { z, cx, cy }; const salto = Math.abs(T.cam.z - z) > .01 && (T.camPieza !== (VISTA + (T.foco || '') + (T.foco ? piezaEn(GE.getPosition(T.foco)) : '')));
  if (salto) Object.assign(T.cam, { z, cx, cy }); else { T.cam.cx += (cx - T.cam.cx) * .15; T.cam.cy += (cy - T.cam.cy) * .15; T.cam.z = z; }
  T.camPieza = VISTA + (T.foco || '') + (T.foco ? piezaEn(GE.getPosition(T.foco)) : '');
  cam.setZoom(T.cam.z); cam.centerOn(T.cam.cx, T.cam.cy + (abajo - arriba) / 2 / T.cam.z);
}
function actualizar(_time, delta){
  const dt = Math.min(.1, delta / 1000);
  if (!PAUSA) avanzar(dt * VEL);
  const W = this.scale.width, H = this.scale.height, cam = this.cameras.main;
  encuadrar(cam, W, H);
  const g = this.vivo; g.clear(); for (const t of this.textos) t.destroy(); this.textos = [];
  dibujarCosas(g);
  const pos = {};
  for (const q of QS) { const P = PER[q]; if (!P.visible) continue; pos[q] = dibujarPersona(g, P, T.t);
    if (NOMBRES) this.textos.push(this.add.text(pos[q].x, pos[q].y + pos[q].R + 1, ES.quienes[q], { fontFamily: 'Georgia', fontSize: '9px', color: '#3a2414' }).setOrigin(.5, 0));
    const cara = (T.globos.find(gl => gl.q === q && gl.desde <= T.t)?.cuerpo || []).map(c => c[0] === q && CARA[c[1]]).find(Boolean) || CARA[P.cara];
    if (cara) this.textos.push(this.add.text(pos[q].x + pos[q].R * .7, pos[q].y - pos[q].R * 1.6, cara, { fontSize: '12px' }).setOrigin(.5)); }
  // (los globos: lo último que dijo cada una, sobre su cabeza)
  for (const gl of T.globos) { if (gl.q === 'narra' || gl.desde > T.t || !pos[gl.q] || T.globos.some(o => o.q === gl.q && o.desde <= T.t && o.desde > gl.desde)) continue;
    const p = pos[gl.q], t = this.add.text(p.x, p.y - p.R - 6, gl.dice, { fontFamily: 'Georgia', fontSize: '11px', color: '#3a2414', backgroundColor: '#fffdf6', padding: { x: 6, y: 4 }, wordWrap: { width: 190 } }).setOrigin(.5, 1).setDepth(5);
    this.textos.push(t); }
  const nr = [...T.globos].reverse().find(gl => gl.q === 'narra' && gl.desde <= T.t);
  this.narra.setText(nr ? nr.dice : '').setVisible(!!nr).setPosition(W / 2, H - document.getElementById('abajo').offsetHeight - 10).setWordWrapWidth(Math.min(620, W - 40));
  // (el fundido de una elipsis)
  const ui = this.ui; ui.clear(); const fu = 1 - (T.t - T.fundido) / .8; if (fu > 0) ui.fillStyle(0x120c08, Math.min(1, fu * 1.2)).fillRect(0, 0, W, H);
  // (arriba, la hora; abajo, lo que hace cada una)
  const hh = (() => { const [h, m] = String(ES.hora ?? 15).split(':').map(Number), tot = h * 60 + (m || 0) + T.s / 60; return `${String(Math.floor(tot / 60) % 24).padStart(2, '0')}:${String(Math.floor(tot % 60)).padStart(2, '0')}`; })();
  document.getElementById('reloj').textContent = `${hh} · ${Math.floor(T.t / 60)}:${String(Math.floor(T.t % 60)).padStart(2, '0')}`;
  document.getElementById('quehacen').innerHTML = QS.map(q => { const P = PER[q], r = P.rec; return `<div><b>${ES.quienes[q]}</b>: ${!P.visible ? '(no se ve)' : !r ? '' : r.va ? 'va a ' + (ES.lugares[r.va.a]?.nombre || r.va.a) : (ES.lugares[r.lugar]?.nombre || r.lugar) + (r.que ? ' · ' + r.que.replace(/_/g, ' ') : '') + (r.cuadro?.mano ? ' · con ' + r.cuadro.mano : '') + (P.asiento ? ' · sentada' : '')}</div>`; }).join('');
  if (!arrastra) document.getElementById('tiempo').value = Math.round(Math.min(1, T.i / GRUPOS.length) * 1000);
}

// ---------------------------------------------------------------- los botones
document.getElementById('titulo').textContent = ES.titulo + ' — vista aérea';
const bP = document.getElementById('bPausa'), bV = document.getElementById('bVel'), bVi = document.getElementById('bVista'), bN = document.getElementById('bNombres');
const ponP = () => { bP.textContent = PAUSA ? '▶' : '⏸'; }; ponP();
bP.onclick = () => { PAUSA = !PAUSA; ponP(); };
bV.onclick = () => { VEL = VEL === 1 ? 2 : VEL === 2 ? 4 : 1; bV.textContent = '×' + VEL; };
const ponVi = () => { bVi.textContent = VISTA === 'pieza' ? '🏠 pieza' : '🏠 casa'; T.cam = null; }; ponVi();
bVi.onclick = () => { VISTA = VISTA === 'pieza' ? 'casa' : 'pieza'; ponVi(); };
bN.onclick = () => { NOMBRES = !NOMBRES; bN.classList.toggle('si', NOMBRES); if (escena) { escena.fijo.clear(); for (const t of escena.txtFijo) t.destroy(); escena.txtFijo.length = 0; dibujarFijo(escena.fijo, escena.txtFijo); } }; bN.classList.toggle('si', NOMBRES);
let arrastra = false; const rg = document.getElementById('tiempo');
rg.oninput = () => { arrastra = true; const k = Math.floor(rg.value / 1000 * GRUPOS.length); reiniciar(); while (T.i < k && !T.fin) avanzar(.1); };
rg.onchange = () => { arrastra = false; };

// (para probar y para la hoja de revisión: AEREA.irA(segundos), AEREA.estado())
window.AEREA = { irA, reiniciar, avanzar, T, PER, GE, GRUPOS, estado: () => QS.map(q => ({ q, ...GE.getPosition(q), visible: PER[q].visible, sentada: !!PER[q].asiento, rec: PER[q].rec && { lugar: PER[q].rec.lugar, que: PER[q].rec.que, va: PER[q].rec.va?.a } })), pausar: v => { PAUSA = v; ponP(); } };

new Phaser.Game({ type: Phaser.AUTO, parent: 'juego', backgroundColor: '#2a1d14', scale: { mode: Phaser.Scale.RESIZE, width: '100%', height: '100%' }, scene: { create: crear, update: actualizar }, banner: false });

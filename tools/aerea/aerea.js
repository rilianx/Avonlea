/* LA ESCENA, COMO EN EL JUEGO: una escena grabada por el motor (tools/mundo/escena.js → tools/cuerpo/escenas/<escena>.js),
   dibujada como el juego original —de arriba y de frente, a lápiz y acuarela—, con su mismo dibujo (src/js, juntado por
   tools/aerea/construir.js en dibujo_original.js): las personas, la cocina de Tejas Verdes con su estufa, su mesa, su
   aparador y su escalera.
   - Una pieza a la vez, como en el juego: la de quien habla (o la de quien acaba de hacer algo). Entre pieza y pieza, por
     sus puertas: la de afuera, la escalera de la cocina, las del vestíbulo. 🏠: las tres piezas juntas.
   - Lo que hace cada una lo dice el motor: adónde va, junto a qué (la estufa, la mesa, el sofá, el armario, la puerta),
     sentada o de pie, qué tiene en la mano, con qué gesto, qué deja en la mesa. Aquí solo se decide dónde se para
     (cada pieza tiene sus sitios: junto a la estufa, las sillas de la mesa…) y por dónde camina (rodeando los muebles).
   - Las líneas van en globos; la narración, arriba.
   ?escena=te; &casa (las tres piezas); &pausa. Para probar: AEREA.irA(segundos), AEREA.estado(). */
'use strict';
const ES = ESCENAS[0], QS = Object.keys(ES.quienes);
// ---------------------------------------------------------------- cada persona
const RAPIDO = 54;   // (px por segundo, caminando: en el juego, unos 26 a 40)
const PER = {}, MESA = ESTADO_PIEZAS.mesa;
ESTADO_PIEZAS.botellaFuera = () => QS.some(q => PER[q]?.mano === 'botella') || Object.values(MESA).some(l => l.includes('botella'));
function nueva(q){ return { q, p: { look: q, x: 0, y: 0, dir: 2, walk: 0, moving: false, sit: false, blink: 0 }, pieza: null, visible: false, cola: [], rec: null, mano: null, gesto: null, mira: null, paseo: null, desde: 0, fin: null }; }
// (ir: a una pieza —o afuera—, a un sitio; por las puertas que haga falta; al llegar, sentarse o mirar hacia donde dice)
function ir(P, a, sitio){
  P.cola = []; P.paseo = null;
  if (P.p.sit) { P.p.sit = false; P.p.y += 12; }   // (se levanta: un paso adelante del asiento)
  const ruta = rutaPiezas(P.visible ? P.pieza : null, a);
  let pz = ruta[0], pos = [P.p.x, P.p.y];
  if (!P.visible && ruta.length > 1) {   // (viene de afuera, o de donde no se veía: aparece en la puerta de la primera pieza)
    const sig = ruta[1], d = PIEZAS[sig].puertas[pz === 'afuera' ? 'afuera' : pz] || Object.values(PIEZAS[sig].puertas)[0];
    P.cola.push({ salto: sig, x: d.fuera[0], y: d.fuera[1] }); pos = d.fuera.slice(); pz = sig;
    P.cola.push({ x: d.en[0], y: d.en[1] }); pos = d.en.slice(); ruta.shift(); }
  for (let i = 1; i < ruta.length; i++) {
    const sig = ruta[i], d = PIEZAS[pz]?.puertas[sig];
    if (d) { for (const w of camino(pz, pos, d.en)) P.cola.push({ x: w[0], y: w[1] }); P.cola.push({ x: d.fuera[0], y: d.fuera[1] }); }
    if (sig === 'afuera') { P.cola.push({ salto: null }); pz = 'afuera'; break; }
    const e = PIEZAS[sig].puertas[pz]; P.cola.push({ salto: sig, x: e.fuera[0], y: e.fuera[1] }); P.cola.push({ x: e.en[0], y: e.en[1] }); pos = e.en.slice(); pz = sig; }
  if (pz !== 'afuera' && sitio) { for (const w of camino(pz, pos, [sitio.x, sitio.y])) P.cola.push({ x: w[0], y: w[1] }); }
  P.fin = sitio || null;
  if (!P.cola.length) llegar(P); }
function llegar(P){ const s = P.fin; P.p.moving = false; if (!s) return; if (s.dir != null) P.p.dir = s.dir; if (s.sentada) { P.p.sit = true; P.p.x = s.x; P.p.y = s.y; } if (s.paseo) P.paseo = { a: [s.x, s.y], b: s.paseo, i: 0 }; P.fin = null; }
function caminar(P, dt){
  if (!P.cola.length) { if (P.paseo && !P.p.sit) pasear(P); else P.p.moving = false; return; }
  const w = P.cola[0];
  if ('salto' in w) { P.cola.shift(); if (w.salto == null) { P.visible = false; P.pieza = null; } else { P.pieza = w.salto; P.visible = true; P.p.x = w.x; P.p.y = w.y; } return caminar(P, 0); }
  const dx = w.x - P.p.x, dy = w.y - P.p.y, d = Math.hypot(dx, dy), v = RAPIDO * dt;
  P.p.moving = true;
  if (Math.abs(dx) > Math.abs(dy)) P.p.dir = dx > 0 ? 1 : 3; else P.p.dir = dy > 0 ? 2 : 0;
  if (d <= v) { P.p.x = w.x; P.p.y = w.y; P.cola.shift(); P.p.walk += d / 30; if (!P.cola.length) llegar(P); return; }
  P.p.x += dx / d * v; P.p.y += dy / d * v; P.p.walk += v / 30; }
function pasear(P){ const S = P.paseo; S.i = 1 - S.i; const z = S.i ? S.b : S.a; for (const w of camino(P.pieza, [P.p.x, P.p.y], z)) P.cola.push({ x: w[0], y: w[1] }); P.fin = { dir: S.i ? 2 : 0 }; }
// (dónde se para: el sitio de lo que hace, en esa pieza; si no hace nada en particular, donde está o en un sitio libre)
function sitioDe(P, r){
  const pz = pieza(r.lugar), S = PIEZAS[pz], sentada = r.cuadro?.postura === 'sentada';
  if (!S) return null;
  const f = r.junto_a && S.sitios[r.junto_a];
  if (f) { const s = { ...f(P.q, sentada) }; if (sentada) s.sentada = true; if (r.cuadro?.gesto === 'pasearse_nerviosa') s.paseo = [s.x + 90, s.y + 45]; return s; }
  if (P.visible && P.pieza === pz && !P.cola.length) return { x: P.p.x, y: P.p.y, dir: P.p.dir };
  const otros = QS.filter(o => o !== P.q && PER[o].visible && PER[o].pieza === pz).map(o => PER[o].p);
  const l = S.libres.find(([x, y]) => otros.every(o => Math.hypot(o.x - x, o.y - y) > 40)) || S.libres[0];
  return { x: l[0], y: l[1], dir: 2 }; }
function hacer(P, r, sig){
  const ant = P.rec; P.rec = r; P.desde = R.t;
  if (ant?.cuadro?.queda && !ant.va && !(ant.que === r.que && ant.lugar === r.lugar)) { const pz = pieza(ant.lugar); if (pz && ant.junto_a === 'mesa') (MESA[pz] ||= []).push(...ant.cuadro.queda); }   // (lo que dejó en la mesa, al terminar)
  P.mano = r.cuadro?.mano || null; P.gesto = r.cuadro?.gesto || null; P.mira = r.cuadro?.mira || null;
  if (P.mano && MESA[pieza(r.lugar)]) { const l = MESA[pieza(r.lugar)], i = l.lastIndexOf(P.mano); if (i >= 0 && r.que !== ant?.que && /tomar|servirse|beber/.test(r.que || '')) l.splice(i, 1); }   // (lo toma de la mesa)
  if (r.va) {   // (de camino: adonde va —si es una pieza, a su sitio del registro que sigue—)
    const a = pieza(r.va.a); if (!a && !P.visible) return;
    const s = a && sig && !sig.va && pieza(sig.lugar) === a ? sitioDe({ ...P, visible: false }, sig) : a ? sitioDe({ ...P, visible: false }, { lugar: a }) : null;
    return ir(P, a, s); }
  const pz = pieza(r.lugar); if (!pz) { if (P.visible) ir(P, null, null); return; }
  const s = sitioDe(P, r);
  if (!P.visible) { P.pieza = pz; P.visible = true; P.p.x = s.x; P.p.y = s.y; P.cola = []; P.fin = s; llegar(P); return; }   // (al empezar, ya está ahí)
  ir(P, pz, s); }
const ocupada = P => P.cola.length > 0 && !P.paseo;

// ---------------------------------------------------------------- el tiempo: los pasos del motor, de a grupos
/* (lo de un mismo instante del motor, junto. El siguiente grupo empieza cuando terminaron las líneas que se están
   diciendo, quienes hacen algo en él llegaron adonde iban, y pasó un poco —lo que pasa en el motor entre uno y otro,
   hasta TOPE segundos—. Un salto largo del motor sin nadie que hable es una elipsis: un fundido, y cada una ya donde iba) */
const TOPE = 3, ELIPSIS = 40, PACIENCIA = 25, leer = d => 1.6 + d.length * .055;
const GRUPOS = []; for (const p of ES.pasos) { const u = GRUPOS[GRUPOS.length - 1]; if (u && u.s === p.s) u.pasos.push(p); else GRUPOS.push({ s: p.s, pasos: [p] }); }
const R = { t: 0, i: 0, voz: 0, hold: 0, globos: [], fundido: -9, fin: false, s: 0, elipsis: false, foco: null };
function empezar(k){
  const G = GRUPOS[k], sigG = GRUPOS[k + 1]; R.s = G.s;
  for (const p of G.pasos) {
    if (p.dice) { const desde = Math.max(R.t, R.voz); R.voz = desde + leer(p.dice); R.globos.push({ q: p.q, dice: p.dice, desde, hasta: R.voz }); continue; }
    const P = PER[p.q]; if (!P) continue; R.foco = p.q;
    hacer(P, p, ES.pasos.find(x => x.q === p.q && !x.dice && x.s > p.s)); }
  const gap = sigG ? sigG.s - G.s : 0;
  if (sigG && gap > ELIPSIS && !G.pasos.some(p => p.dice)) R.elipsis = true;
  R.hold = R.t + Math.min(gap, TOPE); }
function puedeSeguir(){
  const G = GRUPOS[R.i]; if (!G || R.t < R.voz || R.t < R.hold) return false;
  if (R.elipsis) { R.elipsis = false; R.fundido = R.t; for (const P of Object.values(PER)) { let n = 0; while (P.cola.length && n++ < 99) caminar(P, 99); } return true; }
  return G.pasos.every(p => !PER[p.q] || !ocupada(PER[p.q]) || R.t - PER[p.q].desde > PACIENCIA); }
function avanzar(dt){
  if (R.fin) return; R.t += dt;
  for (const P of Object.values(PER)) caminar(P, dt);
  while (R.i < GRUPOS.length && (R.i === 0 || puedeSeguir())) empezar(R.i++);
  if (R.i >= GRUPOS.length && R.t > R.voz + 3 && !Object.values(PER).some(ocupada)) R.fin = true;
  R.globos = R.globos.filter(g => g.hasta > R.t); }
function reiniciar(){ Object.assign(R, { t: 0, i: 0, voz: 0, hold: 0, globos: [], fundido: -9, fin: false, s: 0, elipsis: false, foco: null }); for (const k in MESA) delete MESA[k]; for (const q of QS) PER[q] = nueva(q); }
function irA(t){ if (t < R.t) reiniciar(); while (R.t < t && !R.fin) avanzar(Math.min(.05, t - R.t)); }
reiniciar();

// ---------------------------------------------------------------- el dibujo
const cv = document.getElementById('cv'), g = cv.getContext('2d');
const qs = new URLSearchParams(location.search);
let VISTA = qs.has('casa') ? 'casa' : 'una', VEL = 1, PAUSA = qs.has('pausa'), MOSTRADA = null, CAMBIO = -9, ELIPSIS_VISTA = -9;   // (los fundidos van en tiempo de verdad: en pausa no se quedan a oscuras)
const hablando = q => R.globos.some(b => b.q === q && b.desde <= R.t);
// (la pieza que se ve: la de quien habla; si no, la de quien hizo algo último; si no se ve, la que había)
function piezaVista(){
  const b = [...R.globos].reverse().find(b => b.q !== 'narra' && b.desde <= R.t && PER[b.q]?.visible);
  const q = b?.q || (R.foco && PER[R.foco]?.visible ? R.foco : null);
  const pz = q ? PER[q].pieza : null, hay = k => QS.some(q => PER[q].visible && PER[q].pieza === k);
  return pz || (MOSTRADA && hay(MOSTRADA) ? MOSTRADA : null) || QS.map(q => PER[q]).find(P => P.visible)?.pieza || MOSTRADA || 'cocina'; }
function dibujarPersona(c, P, t){
  const p = P.p, ges = P.gesto || '', mareada = /marea|caer/.test(ges);
  const dx = mareada ? Math.sin(t * 2.6) * 2.2 : 0, alto = /buscar/.test(ges) && !p.moving ? Math.abs(Math.sin(t * 2)) * 3 : 0;
  const q = { ...p, x: p.x + dx, y: p.y - alto - (p.sit ? 7 : 0) }, base = p.sit ? 9 : 0;
  // (mira a quien le dice el motor, si está de pie y quieta en la misma pieza)
  if (P.mira && PER[P.mira]?.visible && PER[P.mira].pieza === P.pieza && !p.moving && !p.sit) { const o = PER[P.mira].p, ox = o.x - p.x, oy = o.y - p.y; q.dir = Math.abs(ox) > Math.abs(oy) ? (ox > 0 ? 1 : 3) : (oy > 0 ? 2 : 0); }
  const atras = q.dir === 0, lado = q.dir === 3 ? -1 : 1;
  const enMano = () => { if (!P.mano) return; const bebe = /beb|tomar/.test(ges) && !hablando(P.q) ? Math.max(0, Math.sin(t * 1.7)) : 0;
    const hx = q.x + lado * (atras ? 6 : 8) - lado * bebe * 6, hy = q.y - 10 + base - bebe * 14;
    cosa(c, P.mano, hx, hy);
    if (/servir/.test(ges) && !p.moving) { const k = (Math.sin(t * 2.4) + 1) / 2; line(c, [[hx + lado * 2, hy - 8], [hx + lado * 7, hy + 2 + k * 3]], 'rgba(200,58,74,.75)', 1.4, 9); } };
  if (atras) enMano();
  O.drawPerson(c, q, t); p.blink = q.blink; p._fx = q._fx; p._fy = q._fy; p._fd = q._fd; p.dir8 = q.dir8; p.flick = q.flick; p._bstill = q._bstill; p._bwait = q._bwait; p._bw = q._bw; p.braidBack = q.braidBack;
  if (!atras) enMano();
  if (mareada || P.rec?.cuadro?.cara === 'mareada') { const cx = q.x, cy = q.y - 58 + base; c.strokeStyle = 'rgba(70,42,26,.7)'; c.lineWidth = 1; c.beginPath(); for (let k = 0; k < 26; k++) { const a = k * .5 + t * 4, r = 1 + k * .25; k ? c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r * .55) : c.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r * .55); } c.stroke(); }
}
function dibujarPieza(c, pz, t){
  const S = PIEZAS[pz]; O.cocinando(pz === 'cocina' && QS.some(q => PER[q].pieza === 'cocina' && /tetera|hacer_te|poner/.test(PER[q].gesto || '')));
  S.dibujar(c, t);
  const L = S.cosas(c, t);
  for (const q of QS) { const P = PER[q]; if (P.visible && P.pieza === pz) L.push({ y: P.p.y + (P.p.sit ? 6 : 0), d: () => dibujarPersona(c, P, t) }); }
  L.sort((a, b) => a.y - b.y).forEach(o => o.d()); }
// (un globo, en pantalla, sobre la cabeza: como en el juego)
function globo(x, y, texto, ancho){
  g.font = '14px Georgia, serif'; const pal = texto.split(' '), ls = []; let l = '';
  for (const w of pal) { const n = l ? l + ' ' + w : w; if (g.measureText(n).width > ancho && l) { ls.push(l); l = w; } else l = n; } if (l) ls.push(l);
  const w = Math.max(...ls.map(s => g.measureText(s).width)) + 16, h = ls.length * 18 + 10;
  let bx = Math.max(6, Math.min(cv.width - w - 6, x - w / 2)); const by = Math.max(56, y - h - 10);
  g.fillStyle = '#fffdf6'; g.strokeStyle = 'rgba(70,42,26,.6)'; g.lineWidth = 1.2;
  g.beginPath(); g.roundRect(bx, by, w, h, 7); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(x - 6, by + h - .5); g.lineTo(x, by + h + 8); g.lineTo(x + 6, by + h - .5); g.fill(); g.beginPath(); g.moveTo(x - 6, by + h); g.lineTo(x, by + h + 8); g.lineTo(x + 6, by + h); g.stroke();
  g.fillStyle = '#3a2414'; g.textAlign = 'center'; g.textBaseline = 'top'; ls.forEach((s, i) => g.fillText(s, bx + w / 2, by + 6 + i * 18)); }
// (dos dedos —o la rueda—: acercar y alejar; de cerca, un dedo corre la vista; doble toque, entera otra vez)
const LUPA = { z: 1, x: 0, y: 0 }, dedos = new Map(); let pinza = null, toqueAntes = 0;
const juntos = () => { const v = [...dedos.values()], n = v.length; return { x: v.reduce((s, q) => s + q[0], 0) / n, y: v.reduce((s, q) => s + q[1], 0) / n, d: n > 1 ? Math.max(20, Math.hypot(v[0][0] - v[1][0], v[0][1] - v[1][1])) : 1 }; };
// (x, y: cuánto se corre el centro, en puntos de la pantalla; el punto de debajo de los dedos se queda ahí)
function lupa(z, cx, cy, dx = 0, dy = 0){ z = Math.max(1, Math.min(4, z)); const CW = cv.clientWidth, CH = cv.clientHeight, mx = cx - CW / 2, my = cy - CH / 2, f = z / LUPA.z, lx = CW * (z - 1) / 2, ly = CH * (z - 1) / 2;
  LUPA.x = Math.max(-lx, Math.min(lx, mx - (mx - LUPA.x) * f + dx)); LUPA.y = Math.max(-ly, Math.min(ly, my - (my - LUPA.y) * f + dy)); LUPA.z = z; }
cv.addEventListener('pointerdown', e => { try { cv.setPointerCapture(e.pointerId); } catch (x) {} dedos.set(e.pointerId, [e.clientX, e.clientY]); pinza = juntos();
  if (dedos.size === 1) { const a = performance.now(); if (a - toqueAntes < 300) Object.assign(LUPA, { z: 1, x: 0, y: 0 }); toqueAntes = a; } });
cv.addEventListener('pointermove', e => { if (!dedos.has(e.pointerId)) return; dedos.set(e.pointerId, [e.clientX, e.clientY]); const j = juntos(); lupa(LUPA.z * j.d / pinza.d, j.x, j.y, j.x - pinza.x, j.y - pinza.y); pinza = j; });
const soltar = e => { dedos.delete(e.pointerId); pinza = dedos.size ? juntos() : null; };
cv.addEventListener('pointerup', soltar); cv.addEventListener('pointercancel', soltar);
cv.addEventListener('wheel', e => { e.preventDefault(); lupa(LUPA.z * Math.exp(-e.deltaY * .0015), e.clientX, e.clientY); }, { passive: false });
let ultimo = performance.now(), VISTO_FUNDIDO = -9;
function cuadro(ahora){
  const dt = Math.min(.1, (ahora - ultimo) / 1000); ultimo = ahora;
  if (!PAUSA) avanzar(dt * VEL);
  const t = R.t, dpr = window.devicePixelRatio || 1, CW = cv.clientWidth, CH = cv.clientHeight;
  if (cv.width !== Math.round(CW * dpr)) { cv.width = Math.round(CW * dpr); cv.height = Math.round(CH * dpr); }
  O.hervir(Math.floor(t * 4) % 3);
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#2a1d14'; g.fillRect(0, 0, cv.width, cv.height);
  const arriba = 52 * dpr, abajo = 56 * dpr, piezas = VISTA === 'casa' ? ORDEN_CASA : [piezaVista()];
  if (VISTA === 'una' && piezas[0] !== MOSTRADA) { if (MOSTRADA && !PAUSA) CAMBIO = ahora; MOSTRADA = piezas[0]; }
  if (R.fundido !== VISTO_FUNDIDO) { VISTO_FUNDIDO = R.fundido; if (!PAUSA) ELIPSIS_VISTA = ahora; }
  const sep = 14, AW = piezas.length * W + (piezas.length - 1) * sep, k0 = Math.min(cv.width / (AW + 20), (cv.height - arriba - abajo) / (H + 10)), k = k0 * LUPA.z;
  const ox = (cv.width - AW * k) / 2 + LUPA.x * dpr, oy = cv.height / 2 + (arriba - abajo) / 2 * LUPA.z - H * k / 2 + LUPA.y * dpr, donde = {};
  piezas.forEach((pz, i) => {
    const x0 = ox + i * (W + sep) * k; g.setTransform(k, 0, 0, k, x0, oy);
    g.save(); g.beginPath(); g.rect(0, 0, W, H); g.clip(); dibujarPieza(g, pz, t); g.restore();
    g.fillStyle = g.createPattern(O.paper, 'repeat'); g.globalAlpha = .9; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
    for (const q of QS) { const P = PER[q]; if (P.visible && P.pieza === pz) donde[q] = [x0 + P.p.x * k, oy + (P.p.y - (P.p.sit ? 52 : 60)) * k]; }
    if (VISTA === 'casa') { g.setTransform(1, 0, 0, 1, 0, 0); g.font = `${13 * dpr}px Georgia`; g.fillStyle = '#f6efdf'; g.textAlign = 'left'; g.textBaseline = 'bottom'; g.fillText(PIEZAS[pz].nombre, x0, oy - 4 * dpr); } });
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  // (los globos: lo último que dijo cada una que se ve)
  for (const b of R.globos) { if (b.q === 'narra' || b.desde > t || !donde[b.q] || R.globos.some(o => o.q === b.q && o.desde <= t && o.desde > b.desde)) continue; globo(donde[b.q][0] / dpr, donde[b.q][1] / dpr, b.dice, VISTA === 'casa' ? 150 : 230); }
  // (al cambiar de pieza, un fundido corto; en una elipsis, más largo)
  const fu = Math.max(1 - (ahora - CAMBIO) / 350, 1 - (ahora - ELIPSIS_VISTA) / 900); if (fu > 0) { g.fillStyle = `rgba(20,12,8,${Math.min(1, fu)})`; g.fillRect(0, 0, CW, CH); }
  // (la narración, la pieza, la hora, lo que hace cada una)
  const nr = [...R.globos].reverse().find(b => b.q === 'narra' && b.desde <= t), N = document.getElementById('narra');
  N.style.display = nr ? 'block' : 'none'; if (nr) N.textContent = '✨ ' + nr.dice;
  document.getElementById('donde').textContent = VISTA === 'casa' ? 'Tejas Verdes' : 'Tejas Verdes · ' + PIEZAS[MOSTRADA].nombre;
  const [h, m] = String(ES.hora ?? 15).split(':').map(Number), tot = h * 60 + (m || 0) + R.s / 60;
  document.getElementById('reloj').textContent = `${String(Math.floor(tot / 60) % 24).padStart(2, '0')}:${String(Math.floor(tot % 60)).padStart(2, '0')}`;
  const nom = l => ES.lugares?.[l]?.nombre || PIEZAS[l]?.nombre || l;
  document.getElementById('quehacen').innerHTML = QS.map(q => { const P = PER[q], r = P.rec; return `<b>${ES.quienes[q]}</b>: ${!r ? '' : r.va ? 'va a ' + nom(r.va.a) : nom(r.lugar) + (r.que ? ' · ' + r.que.replace(/_/g, ' ') : '') + (P.mano ? ' · con ' + P.mano : '')}${P.visible ? '' : ' <i>(no se ve)</i>'}`; }).join('<br>');
  if (!arrastra) document.getElementById('tiempo').value = Math.round(Math.min(1, R.i / GRUPOS.length) * 1000);
  requestAnimationFrame(cuadro); }

// ---------------------------------------------------------------- los botones
const bP = document.getElementById('bPausa'), bV = document.getElementById('bVel'), bVi = document.getElementById('bVista'), rg = document.getElementById('tiempo');
const ponP = () => { bP.textContent = PAUSA ? '▶' : '⏸'; }, ponVi = () => { bVi.textContent = VISTA === 'casa' ? '🏠 las tres piezas' : '🏠 una pieza'; }; ponP(); ponVi();
bP.onclick = () => { PAUSA = !PAUSA; ponP(); };
bV.onclick = () => { VEL = VEL === 1 ? 2 : VEL === 2 ? 4 : 1; bV.textContent = '×' + VEL; };
bVi.onclick = () => { VISTA = VISTA === 'casa' ? 'una' : 'casa'; ponVi(); };
document.getElementById('bQue').onclick = () => document.getElementById('quehacen').classList.toggle('oculto');
let arrastra = false;
rg.oninput = () => { arrastra = true; const k = Math.floor(rg.value / 1000 * GRUPOS.length); reiniciar(); while (R.i < k && !R.fin) avanzar(.1); };
rg.onchange = () => { arrastra = false; };
window.AEREA = { irA, reiniciar, avanzar, R, PER, MESA, GRUPOS, pausar: v => { PAUSA = v; ponP(); }, vista: v => { VISTA = v; ponVi(); },
  estado: () => QS.map(q => ({ q, pieza: PER[q].pieza, x: Math.round(PER[q].p.x), y: Math.round(PER[q].p.y), visible: PER[q].visible, sentada: PER[q].p.sit, mano: PER[q].mano, que: PER[q].rec?.que })) };
requestAnimationFrame(cuadro);

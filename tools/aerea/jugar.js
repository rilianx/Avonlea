/* PROBAR EN LA VISTA DEL JUEGO (playground): como tools/cuerpo/jugar.html, pero en las piezas de Tejas Verdes como
   en el juego (piezas.js: la cocina original, el vestíbulo, el cuarto de estar), con las personas hechas de fotos
   del 3D —el mismo esqueleto, los mismos avatares y los mismos gestos de las acciones del motor—, sacadas al momento
   con la cámara del juego y guardadas (cada pose, dirección y cuadro, una vez).
   - Caminar: tocar el suelo (va por el camino, rodeando los muebles), o las flechas / WASD. Por las puertas se pasa
     a la pieza de al lado (la escalera de la cocina baja al vestíbulo).
   - Abajo, lo que se puede hacer en la pieza: sentarse a la mesa o en el sofá, tomar té o cordial, servir, buscar la
     botella en el armario, avivar la estufa, lavar la loza, marearse…: va hasta el mueble y hace el gesto. Lo que se
     tiene en la mano se puede dejar en la mesa y volver a tomar.
   - Arriba: quién (Ana, Diana…), cambiar a la otra (las dos quedan en la casa), 🎨 el dibujo del juego en vez de las
     fotos (para comparar), ⚙ la cámara y la nitidez. */
'use strict';
const E = Esqueleto, D = Dibujo, A = Avatares, GE = Gestos;
const $ = id => document.getElementById(id);
const VEL = 52;   // (px del cuarto por segundo, caminando)

// ---------------------------------------------------------------- los sitios que faltan (además de los de piezas.js)
Object.assign(PIEZAS.cocina.sitios, { fregadero: () => ({ x: O.KX.fregadero.x, y: O.KX.fregadero.y + 20, dir: 0 }) });
Object.assign(PIEZAS.escalera.sitios, { puerta: () => ({ x: 150, y: MURO + 34, dir: 2 }) });
// (qué se hace en cada pieza: [botón, gesto, junto a qué]; solo los gestos que existen)
const QUE = {
  cocina: [['🪑 sentarse a la mesa', 'p:sentada', 'mesa'], ['☕ tomar té', 'beber', 'mesa'], ['🍷 tomar cordial', 'tomar_cordial', 'mesa'], ['🥣 comer', 'comer', 'mesa'], ['🥴 marearse a la mesa', 'marearse_sentada', 'mesa'], ['😭 llorar a la mesa', 'llorar_a_la_mesa', 'mesa'],
    ['🍷 servir un vaso', 'servir', 'mesa'], ['🫖 servir el té', 'servir_te', 'mesa'], ['🔥 avivar la estufa', 'avivar', 'estufa'], ['🥄 revolver la olla', 'revolver', 'estufa'], ['🧽 lavar la loza', 'fregar', 'fregadero'],
    ['🛋 sentarse en el sofá', 'p:sentada', 'sofa'], ['😵 mareada en el sofá', 'mareada_en_el_sofa', 'sofa'], ['🚪 mirar desde la puerta', 'mirar_desde_la_puerta', 'puerta'], ['🧹 barrer', 'barrer', null]],
  escalera: [['🚪 esperar en la puerta', 'esperar_nerviosa', 'puerta']],
  cuarto_de_estar: [['🍾 buscar la botella en el armario', 'buscar_arriba', 'armario'], ['🪟 esperar junto a la ventana', 'esperar_nerviosa', 'ventana'], ['🪑 sentarse a la mesita', 'p:sentada', 'mesa'], ['🍷 tomar cordial', 'tomar_cordial', 'mesa'], ['☕ tomar té', 'beber', 'mesa'],
    ['🛋 sentarse en el sofá', 'p:sentada', 'sofa'], ['📖 leer en el sofá', 'leer', 'sofa'], ['🧵 coser en el sofá', 'coser', 'sofa']],
};
const SIEMPRE = [['💬 hablar', 'hablar'], ['🙂 sí', 'asentir'], ['🙁 no', 'negar'], ['🥴 marearse', 'marearse'], ['😟 preocupada', 'acudir_preocupada']];
const existe = g => g.startsWith('p:') || !!GE.GESTOS[g];

// ---------------------------------------------------------------- las personas
const QUIENES = Object.keys(A).filter(k => O.LOOKS[k] || ['ana', 'diana'].includes(k));
function nueva(q, pz, x, y){ return { q, av: A[q], pieza: pz, x, y, ang: 180, fase: 0, mov: false, cola: [], sit: false, sentadaEn: null, g: null, mano: null, luego: null, p: { look: q, x, y, dir: 2, walk: 0, moving: false, sit: false, blink: 0 } }; }
const GENTE = [nueva('ana', 'cocina', 150, 220), nueva('diana', 'cocina', 290, 230)].filter(P => P.av);
let YO = GENTE[0];
ESTADO_PIEZAS.botellaFuera = () => GENTE.some(o => o.mano === 'botella') || Object.values(ESTADO_PIEZAS.mesa).some(l => l.includes('botella'));   // (la botella del armario: hasta que alguien la saca)
// (hacia dónde mira: un ángulo de pantalla, 0 arriba —de espaldas—, 90 a la derecha, 180 de frente, 270 a la izquierda)
const angDir = d => [0, 90, 180, 270][d] ?? 180;
// (la dirección del 3D para un ángulo de pantalla —según hacia qué lado gira el esqueleto—, y la del dibujo del juego)
const DIR_X = (() => { E.ponerCamara(26, 0); const r = E.armar(A.ana, E.POSTURAS.de_pie, { dir: 2 }), fw = E.v.ap(r.R0, [0, 1, 0]), a = E.pantalla(fw), b = E.pantalla([0, 0, 0]); return Math.sign(a[0] - b[0]) || 1; })();
const dir3D = ang => ((Math.round((DIR_X > 0 ? ang : 360 - ang) / 45) % 8) + 8) % 8;
const dirJuego = ang => ((Math.round(ang / 90) % 4) + 4) % 4;

// ---------------------------------------------------------------- caminar
const dentroDe = (b, x, y, m = 5) => x > b.x0 - m && x < b.x1 + m && y > b.y0 - m && y < b.y1 + m;
const libre = (pz, x, y) => x > 8 && x < W - 8 && y > MURO + 6 && y < H - 6 && !PIEZAS[pz].obst.some(b => dentroDe(b, x, y));
function levantarse(P){ if (P.sit) { P.sit = false; if (P.sentadaEn) { const s = P.sentadaEn; P.y = s.y + 14; if (!libre(P.pieza, P.x, P.y)) P.y = s.y - 16; } P.sentadaEn = null; } P.g = null; }
// (ir a un punto de la pieza; o, si es la puerta, pasar a la otra)
function ir(P, x, y, luego = null){
  levantarse(P); P.luego = luego; P.cola = [];
  for (const w of camino(P.pieza, [P.x, P.y], [x, y])) P.cola.push({ x: w[0], y: w[1] }); }
function irPuerta(P, a, luego){ const d = PIEZAS[P.pieza].puertas[a]; if (!d) return; ir(P, d.en[0], d.en[1], () => cruzar(P, a, luego)); }
function cruzar(P, a, luego){
  if (a === 'afuera' || !PIEZAS[a]) { avisar('Afuera todavía no está: la casa, por ahora, son estas tres piezas.'); return; }
  const de = P.pieza, e = PIEZAS[a].puertas[de]; P.pieza = a; P.x = e.en[0]; P.y = e.en[1]; P.cola = [];
  if (luego) luego(); }
function paso(P, dt){
  if (!P.cola.length) { P.mov = false; return; }
  const w = P.cola[0], dx = w.x - P.x, dy = w.y - P.y, d = Math.hypot(dx, dy), v = VEL * dt;
  P.mov = true; P.ang = (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360;
  if (d <= v) { P.x = w.x; P.y = w.y; P.cola.shift(); if (!P.cola.length) { P.mov = false; const f = P.luego; P.luego = null; if (f) f(); } }
  else { P.x += dx / d * v; P.y += dy / d * v; }
  P.fase = (P.fase + dt / E.marcha(P.av, 'caminar').T) % 1; }
// (las flechas: camina derecho, sin atravesar muebles; en una puerta, pasa)
const teclas = new Set();
addEventListener('keydown', e => { const k = e.key.toLowerCase(); if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(k)) { teclas.add(k); e.preventDefault(); } });
addEventListener('keyup', e => teclas.delete(e.key.toLowerCase()));
function flechas(dt){
  let dx = 0, dy = 0; for (const k of teclas) { if (k === 'arrowleft' || k === 'a') dx--; if (k === 'arrowright' || k === 'd') dx++; if (k === 'arrowup' || k === 'w') dy--; if (k === 'arrowdown' || k === 's') dy++; }
  if (!dx && !dy) return false;
  const P = YO; levantarse(P); P.cola = []; P.luego = null;
  const l = Math.hypot(dx, dy), v = VEL * dt, nx = P.x + dx / l * v, ny = P.y + dy / l * v;
  P.ang = (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360; P.mov = true; P.fase = (P.fase + dt / E.marcha(P.av, 'caminar').T) % 1;
  for (const [a, d] of Object.entries(PIEZAS[P.pieza].puertas)) if (Math.hypot(nx - d.en[0], ny - d.en[1]) < 12 && Math.hypot(nx - d.fuera[0], ny - d.fuera[1]) < Math.hypot(d.en[0] - d.fuera[0], d.en[1] - d.fuera[1]) + 2) { cruzar(P, a); return true; }
  if (libre(P.pieza, nx, ny)) { P.x = nx; P.y = ny; } else if (libre(P.pieza, nx, P.y)) P.x = nx; else if (libre(P.pieza, P.x, ny)) P.y = ny;
  return true; }

// ---------------------------------------------------------------- hacer algo
function sitioPara(P, junto, sentada){
  const f = PIEZAS[P.pieza].sitios[junto]; if (!f) return null;
  let s = f(P.q, sentada);
  // (la silla de la mesa: la suya —Ana, la de Ana—; si está ocupada, la otra)
  if (sentada && junto === 'mesa') { const ocupa = s2 => GENTE.some(o => o !== P && o.pieza === P.pieza && o.sit && Math.hypot(o.x - s2.x, o.y - s2.y) < 6); if (ocupa(s)) s = f(P.q === 'ana' ? 'diana' : 'ana', true); }
  if (!sentada) { const ocupa = GENTE.some(o => o !== P && o.pieza === P.pieza && Math.hypot(o.x - s.x, o.y - s.y) < 14); if (ocupa) s = { ...s, x: s.x + 22 }; }
  return s; }
function hacer(P, gesto, junto){
  const sentada = gesto === 'p:sentada' || GE.GESTOS[gesto]?.postura === 'sentada';
  const empezar = s => { if (s) { P.ang = angDir(s.dir); if (sentada) { P.sit = true; P.sentadaEn = s; P.x = s.x; P.y = s.y; } }
    P.g = gesto.startsWith('p:') ? null : { nombre: gesto, C: GE.clip(P.av, gesto), t: 0 }; };
  if (!junto) { levantarse(P); empezar(null); return; }
  const s = sitioPara(P, junto, sentada); if (!s) return;
  if (P.sit && P.sentadaEn && Math.hypot(P.sentadaEn.x - s.x, P.sentadaEn.y - s.y) < 4) { P.g = null; empezar(s); return; }   // (ya está sentada ahí: solo cambia el gesto)
  ir(P, s.x, s.y + (sentada ? 12 : 0), () => empezar(s)); }
function terminarGesto(P){
  const n = P.g?.nombre; P.g = null;
  if (n === 'buscar_arriba') { P.mano = 'botella'; avisar('Encontró la botella de cordial.'); }
  if (n === 'servir' && P.mano === 'botella') (ESTADO_PIEZAS.mesa[P.pieza] ||= []).push('vaso'); }
function gestoAvanza(P, dt){
  if (!P.g) return; P.g.t += dt; const C = P.g.C;
  if (!C.repite && P.g.t >= C.cuadros.length / C.fps) terminarGesto(P); }

// ---------------------------------------------------------------- las fotos (del 3D, al momento, guardadas)
const FW = 48, FH = 72, PIE = 64, ALTO_ANA = 50, MUEBLE = new Set(['mesa', 'silla', 'sofa', 'estufa', 'fregadero', 'ventana', 'cama', 'caja', 'pesebre', 'mantequera', 'vaca', 'heno']);
const MANO = { botella: 'botella', vaso: 'vaso', taza: 'taza', tetera: 'tetera', libro: 'libro' };
let ALTO = 26, NIT = 1, FOTOS = new Map(), ESCALA = null;
function escalaBase(){
  if (ESCALA) return ESCALA;
  const c = document.createElement('canvas'); c.width = c.height = 300; const g = c.getContext('2d');
  D.dibujar(g, A.ana, E.POSTURAS.de_pie, { x: 150, y: 260, s: 2, dir: 4, t: 0, sombras: false, sombra: false });
  const d = g.getImageData(0, 0, 300, 300).data; let y0 = 300, y1 = 0;
  for (let y = 0; y < 300; y++) for (let x = 0; x < 300; x++) if (d[(y * 300 + x) * 4 + 3] > 40) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return ESCALA = 2 * ALTO_ANA / Math.max(10, y1 - y0); }
// (la pose: caminando —8 cuadros por paso—, el gesto —a 10 cuadros por segundo—, o quieta, de pie o sentada)
function poseDe(P){
  let p, k;
  if (P.mov) { const i = Math.floor(P.fase * 8) % 8; p = E.andar(P.av, i / 8, 'caminar'); k = 'andar' + i; }
  else if (P.g) { const C = P.g.C, n = C.cuadros.length, j = C.repite ? Math.floor(P.g.t * C.fps) % n : Math.min(n - 1, Math.floor(P.g.t * C.fps)), q = j - j % 2; p = JSON.parse(JSON.stringify(C.cuadros[q])); k = P.g.nombre + q; }
  else { p = JSON.parse(JSON.stringify(E.POSTURAS[P.sit ? 'sentada' : 'de_pie'])); if (P.sit) p.ancla = 'cadera'; k = P.sit ? 'sentada' : 'de_pie'; }
  if (p.objetos) p.objetos = p.objetos.filter(o => !MUEBLE.has(o.cosa)); if (p.asiento === 'silla' || p.asiento === 'sofa') p.asiento = null;
  const ob = MANO[P.mano]; if (p.mano) p.mano = p.mano.map(x => x === 'manzana' ? (ob || 'manzana') : x); if (ob && !p.mano?.some(Boolean)) p.mano = [null, ob];
  if (/marea/.test(P.g?.nombre || '')) p.cara = 'mareada';
  return [p, k + '|' + (P.mano || '')]; }
function foto(P, res){
  const [pose, k] = poseDe(P), d = dir3D(P.ang), clave = `${P.q}|${k}|${d}|${res}`;
  let f = FOTOS.get(clave); if (f) return f;
  if (FOTOS.size > 2500) FOTOS = new Map();
  E.ponerCamara(ALTO, 0);
  f = document.createElement('canvas'); f.width = Math.ceil(FW * res); f.height = Math.ceil(FH * res);
  try { D.dibujar(f.getContext('2d'), P.av, pose, { x: f.width / 2, y: PIE * res, s: escalaBase() * res, dir: d, t: 0, sombras: false, sombra: true }); } catch (e) { console.warn(e); }
  FOTOS.set(clave, f); return f; }

// ---------------------------------------------------------------- el dibujo
const cv = $('c'), g = cv.getContext('2d');
let ORIGINAL_ON = false, VISTA_PZ = YO.pieza, CAMBIO = -9, MSG = null, reloj = 0, ultimo = performance.now(), ESC = 1, OX = 0, OY = 0;
function avisar(t){ MSG = { t, hasta: performance.now() + 3500 }; }
function dibujarPersona(c, P, res){
  if (ORIGINAL_ON && O.LOOKS[P.q]) { Object.assign(P.p, { x: P.x, y: P.y, dir: dirJuego(P.ang), moving: P.mov, sit: P.sit, walk: P.fase * 2 }); O.drawPerson(c, P.p, reloj);
    if (P.mano) { const l = P.p.dir === 3 ? -1 : 1; cosa(c, P.mano, P.x + l * 8, P.y - 10 + (P.sit ? 9 : 0)); } return; }
  const f = foto(P, res); c.drawImage(f, P.x - FW / 2, P.y - PIE + (P.sit ? BAJA_SENTADA : 0), FW, FH); }
const BAJA_SENTADA = 14;   // (sentada, la foto baja: la cadera en el asiento, y la mesa de adelante le tapa las piernas)
function cuadro(ahora){
  const dt = Math.min(.1, (ahora - ultimo) / 1000); ultimo = ahora; reloj += dt;
  if (!flechas(dt)) paso(YO, dt);
  for (const P of GENTE) { if (P !== YO) paso(P, dt); gestoAvanza(P, dt); }
  if (YO.pieza !== VISTA_PZ) { VISTA_PZ = YO.pieza; CAMBIO = ahora; opciones(); }
  const dpr = window.devicePixelRatio || 1, CW = innerWidth, CH = innerHeight;
  if (cv.width !== Math.round(CW * dpr) || cv.height !== Math.round(CH * dpr)) { cv.width = Math.round(CW * dpr); cv.height = Math.round(CH * dpr); }
  const arriba = 66, abajo = 90; ESC = Math.min(CW / (W + 10), (CH - arriba - abajo) / (H + 6)); OX = (CW - W * ESC) / 2; OY = arriba + (CH - arriba - abajo - H * ESC) / 2;
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#2a1d14'; g.fillRect(0, 0, cv.width, cv.height);
  g.setTransform(ESC * dpr, 0, 0, ESC * dpr, OX * dpr, OY * dpr);
  g.save(); g.beginPath(); g.rect(0, 0, W, H); g.clip();
  const pz = VISTA_PZ, S = PIEZAS[pz]; O.hervir(Math.floor(reloj * 4) % 3); O.cocinando(pz === 'cocina' && GENTE.some(P => P.pieza === 'cocina' && /avivar|revolver/.test(P.g?.nombre || '')));
  S.dibujar(g, reloj);
  const res = Math.max(1, Math.round(ESC * dpr * NIT * 2) / 2), L = S.cosas(g);
  for (const P of GENTE) if (P.pieza === pz) L.push({ y: P.y + (P.sit ? 6 : 0), d: () => dibujarPersona(g, P, res) });
  L.sort((a, b) => a.y - b.y).forEach(o => o.d());
  if (YO.cola.length) { const w = YO.cola[YO.cola.length - 1]; g.strokeStyle = 'rgba(255,250,235,.7)'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(w.x, w.y, 7, 3, 0, 0, Math.PI * 2); g.stroke(); }
  g.restore();
  g.globalAlpha = .9; g.fillStyle = g.createPattern(O.paper, 'repeat'); g.fillRect(0, 0, W, H); g.globalAlpha = 1;
  // (quién es quien juega: una flechita sobre la cabeza)
  { const y = YO.y - (YO.sit ? 66 - BAJA_SENTADA : 66); g.fillStyle = 'rgba(255,240,200,.9)'; g.beginPath(); g.moveTo(YO.x - 4, y - 6); g.lineTo(YO.x + 4, y - 6); g.lineTo(YO.x, y); g.fill(); }
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const fu = 1 - (ahora - CAMBIO) / 300; if (fu > 0) { g.fillStyle = `rgba(20,12,8,${fu})`; g.fillRect(0, 0, CW, CH); }
  g.font = '14px Georgia'; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillStyle = '#f6efdf'; g.fillText('Tejas Verdes · ' + S.nombre, OX + 4, OY - 20);
  if (MSG && ahora < MSG.hasta) { g.font = 'italic 15px Georgia'; const w = g.measureText(MSG.t).width + 24; g.fillStyle = 'rgba(255,250,240,.95)'; g.beginPath(); g.roundRect(CW / 2 - w / 2, OY + 14, w, 28, 12); g.fill(); g.fillStyle = '#3a2414'; g.textAlign = 'center'; g.fillText(MSG.t, CW / 2, OY + 21); }
  $('cache').textContent = `Fotos guardadas: ${FOTOS.size}.`;
  if (reloj > 6) $('ayuda').style.opacity = 0;
  requestAnimationFrame(cuadro); }

// ---------------------------------------------------------------- tocar: caminar hasta ahí (o por la puerta)
cv.addEventListener('pointerdown', e => {
  const x = (e.clientX - OX) / ESC, y = (e.clientY - OY) / ESC; if (x < -20 || y < -20 || x > W + 20 || y > H + 20) return;
  const P = YO, S = PIEZAS[P.pieza];
  for (const [a, d] of Object.entries(S.puertas)) { const fx = d.fuera[0], fy = d.fuera[1]; if (Math.hypot(x - d.en[0], y - d.en[1]) < 22 || Math.hypot(x - (d.en[0] + fx) / 2, y - (d.en[1] + fy) / 2) < 22) return irPuerta(P, a); }
  // (la escalera de la cocina —tocarla: bajar al vestíbulo—)
  if (P.pieza === 'cocina' && x > 352 && y < O.STAIRS.y) return irPuerta(P, 'escalera');
  let tx = Math.max(10, Math.min(W - 10, x)), ty = Math.max(MURO + 8, Math.min(H - 8, y));
  if (!libre(P.pieza, tx, ty)) { let mejor = null; for (let r = 4; r < 80 && !mejor; r += 4) for (let a = 0; a < 16; a++) { const qx = tx + Math.cos(a / 16 * 6.283) * r, qy = ty + Math.sin(a / 16 * 6.283) * r; if (libre(P.pieza, qx, qy)) { mejor = [qx, qy]; break; } } if (mejor) [tx, ty] = mejor; }
  ir(P, tx, ty); });

// ---------------------------------------------------------------- las barras
const arriba = $('arriba'), abajo = $('abajo'), barraCerca = $('cerca');
const boton = (barra, txt, f, cls) => { const b = document.createElement('button'); b.textContent = txt; b.onclick = f; if (cls) b.className = cls; barra.appendChild(b); return b; };
function opciones(){
  barraCerca.innerHTML = ''; abajo.innerHTML = '';
  for (const [txt, ge, junto] of QUE[YO.pieza] || []) if (existe(ge)) boton(barraCerca, txt, () => hacer(YO, ge, junto));
  const mesa = ESTADO_PIEZAS.mesa[YO.pieza] || [];
  if (YO.mano && PIEZAS[YO.pieza].sitios.mesa) boton(barraCerca, `⬇ dejar ${YO.mano === 'botella' ? 'la botella' : 'el ' + YO.mano} en la mesa`, () => { const s = sitioPara(YO, 'mesa', false); const dejar = () => { (ESTADO_PIEZAS.mesa[YO.pieza] ||= []).push(YO.mano); YO.mano = null; opciones(); }; if (YO.sit) dejar(); else ir(YO, s.x, s.y, dejar); });
  if (!YO.mano) for (const k of new Set(mesa)) boton(barraCerca, `✋ tomar ${k === 'botella' ? 'la botella' : 'el ' + k}`, () => { const tomar = () => { const l = ESTADO_PIEZAS.mesa[YO.pieza], i = l.indexOf(k); if (i >= 0) l.splice(i, 1); YO.mano = k; opciones(); }; if (YO.sit) tomar(); else { const s = sitioPara(YO, 'mesa', false); ir(YO, s.x, s.y, tomar); } });
  for (const [a] of Object.entries(PIEZAS[YO.pieza].puertas)) if (PIEZAS[a]) boton(barraCerca, `🚶 a ${PIEZAS[a].nombre.replace(/ de Tejas Verdes|, al pie de la escalera/, '')}`, () => irPuerta(YO, a));
  const sep = document.createElement('span'); sep.className = 'sep'; sep.textContent = 'gestos:'; abajo.appendChild(sep);
  for (const [txt, ge] of SIEMPRE) if (existe(ge)) boton(abajo, txt, () => hacer(YO, ge, null));
  boton(abajo, '⏹ quieta', () => { levantarse(YO); YO.cola = []; });
  const sel = document.createElement('select'); sel.title = 'en la mano'; for (const [v, n] of [['', '✋ nada en la mano'], ['botella', '🍾 botella'], ['vaso', '🥛 vaso'], ['taza', '☕ taza'], ['tetera', '🫖 tetera'], ['libro', '📖 libro']]) sel.add(new Option(n, v)); sel.value = YO.mano || ''; sel.onchange = () => { YO.mano = sel.value || null; opciones(); }; abajo.appendChild(sel); }
function barraArriba(){
  arriba.innerHTML = '';
  const sel = document.createElement('select'); for (const q of QUIENES) sel.add(new Option('👤 ' + A[q].nombre, q)); sel.value = YO.q;
  sel.onchange = () => { const q = sel.value, P = GENTE.find(P => P.q === q); if (P) YO = P; else { const N = nueva(q, YO.pieza, YO.x + 24, YO.y); if (!libre(N.pieza, N.x, N.y)) N.x -= 48; GENTE.push(N); YO = N; } opciones(); barraArriba(); };
  arriba.appendChild(sel);
  const otra = GENTE.find(P => P !== YO); if (otra) boton(arriba, `🔁 ahora ${A[otra.q].nombre}`, () => { YO = otra; VISTA_PZ = null; opciones(); barraArriba(); });
  const bO = boton(arriba, '🎨 dibujo del juego', () => { ORIGINAL_ON = !ORIGINAL_ON; bO.classList.toggle('si', ORIGINAL_ON); }); bO.classList.toggle('si', ORIGINAL_ON); bO.title = 'las personas con el dibujo del juego original en vez de las fotos del 3D (para comparar)';
  boton(arriba, '⚙', () => $('ajustes').classList.toggle('abierto')); }
$('alto').oninput = () => { ALTO = +$('alto').value; $('vAlto').textContent = ALTO; FOTOS = new Map(); ESCALA = null; };
$('nit').oninput = () => { NIT = +$('nit').value; $('vNit').textContent = NIT; };
$('vAlto').textContent = ALTO; $('vNit').textContent = NIT;
barraArriba(); opciones();
setInterval(() => { const k = (YO.mano || '') + '|' + JSON.stringify(ESTADO_PIEZAS.mesa[YO.pieza] || []); if (k !== opciones.k) { opciones.k = k; opciones(); } }, 400);   // (lo que se puede hacer cambia con lo que tiene en la mano y lo que hay en la mesa)
window.JUGAR = { GENTE, yo: () => YO, hacer: (g, j) => hacer(YO, g, j), ir: (x, y) => ir(YO, x, y), irPuerta: a => irPuerta(YO, a), fotos: () => FOTOS.size };
requestAnimationFrame(cuadro);

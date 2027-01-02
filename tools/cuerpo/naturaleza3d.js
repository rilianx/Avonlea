/* LA NATURALEZA EN EL PLAYGROUND 3D (jugar.html, después de gallinas3d.js): viste el campo del mes que es (naturaleza.js: las copas, lo que cae,
   la nieve, los pájaros; mapa3d.js: el pasto) y le da cuerpo a Dolly: dónde está lo dice el mundo lógico —en el corral, en la huerta, pastando en
   el campo, o de la cuerda con alguien—, y aquí camina hasta ahí o sigue a quien la lleva. */
'use strict';
const NATURAL3 = (() => {
const LETRA = { en_flor: 1, manzano: 1, roble: 1 }, ARB = [...COSAS.filter(m => m.cosa === 'arbol' && !m.delMapa), ...MAPA.cosas.filter(m => m.cosa === 'arbol')].map((m, id) => ({ id, m, x: m.en[0], y: m.en[1], tipo: m.tipo || 'manzano', k: m.k || 1, giro: m.giro || 0 })), CAEN = ARB.filter(a => LETRA[a.tipo]);
const CUMBRE = { en_flor: 82, roble: 93, manzano: 88, abeto: 96 }, PELADO = /desnuda|rala|brotes/, AG3 = cosa('agua');
const hayPasto = (x, y) => MAPA.hayPasto(x, y) && !enLaCasa(x, y) && !(Math.abs(y - AG3.en[1]) < 26 && x > AG3.en[0] - 58 && x < AG3.en[0] + 247) && !COSAS.some(m => m.huella && m.cosa !== 'gallina' && Math.abs(m.en[0] - x) < 90 && Math.abs(m.en[1] - y) < 60 && aCosa(m, x, y) < 5);
const posaderos = (x, y, r) => { const L = [], va = (a, b, z) => { if (Math.hypot(a - x, b - y) < r) L.push({ x: a, y: b, z, ancla: [a, b] }); };
  for (const m of COSAS) { if (m.cosa === 'cerca') { const g = (m.giro || 0) * Math.PI / 180; for (const u of [-.6, 0, .6]) va(m.en[0] + Math.cos(g) * m.a * u, m.en[1] + Math.sin(g) * m.a * u, ALTO_CERCA); } else if (m.cosa === 'letrero') va(m.en[0], m.en[1], 37); }
  for (const a of ARB) if (Math.hypot(a.x - x, a.y - y) < r) { const c = NA.copa(a.tipo), g = a.giro * Math.PI / 180, [u, v] = a.tipo === 'roble' ? [-3, 2] : a.tipo === 'manzano' ? [-2, 2] : [0, a.tipo === 'abeto' ? 0 : 2], x0 = a.x + (u * Math.cos(g) - v * Math.sin(g)) * a.k, y0 = a.y + (u * Math.sin(g) + v * Math.cos(g)) * a.k; L.push({ x: x0, y: y0, z: (c && PELADO.test(c) ? CUMBRE[a.tipo] - 9 : CUMBRE[a.tipo]) * a.k, ancla: [a.x, a.y] }); }
  return L; }, ALTO_CERCA = 19.4;
const gente = () => CUERPOS.filter(P => !P.lejos && P.area === 'afuera').map(P => ({ q: P === JUG ? 'yo' : P.q, x: P.x, y: P.y, ruido: P.ruido > reloj, v: P.manera === 'de_puntillas' ? Math.min(3, P.v) : P.v, alto: (P.r ? P.r.cabeza[2] : 45) + 5, quieta: P.v < 14 && P.modo === 'libre' && !!P.r,
  en: () => ({ x: P.r.cabeza[0], y: P.r.cabeza[1], z: P.r.cabeza[2] + 6.4 }), va: () => !P.r || P.lejos || P.area !== 'afuera' || P.v > 60 || P.modo === 'trans' }));
const NA = Naturaleza.crear({ N: LENGUAJE.naturaleza, hora: () => V.hora(), arboles: () => CAEN, posaderos, gente, libre: hayPasto });

// ---------------------------------------------------------------- vestir el campo: al empezar, y cuando cambia el mes
let flores = null; const quien = () => GANCHO.foco?.() || JUG;
function vestir(){ const f = V.fecha(); if (NA.mes === f.mes && vestir.d === f.n) return; vestir.d = f.n; const P = quien(); NA.cuadro(0, P); if (!NA.vestir(f.mes, f.n)) return; const M = NA.M; MAPA.helar(M.suelo === 'nieve');
  Naturaleza.ropa = { copa: M.copa, suelo: M.suelo }; Mapa3D.vestir(M.suelo); window.PASTO_FUERA = { dorado: '#b9b578', seco: '#b3a97c', nieve: '#eaf0f3' }[M.suelo];
  const m = GANCHO.mariposas?.(); if (m) { flores ||= m.slice(); m.length = 0; if (M.mariposas) m.push(...flores); } }
const SIN_FLOR = new Set(['flores_del_campo']);
let tDice = 25; const dice = (de, seguro) => { if (tDice > 0 || quien() !== JUG || qDe(JUG) !== 'ana' || JUG.area !== 'afuera' || JUG.hablaCon || (!seguro && Math.random() > .5)) return; tDice = 70 + Math.random() * 60; const L = LENGUAJE.naturaleza.dice[de]; if (L) ui.decir('yo', L[Math.floor(Math.random() * L.length)]); };

// ---------------------------------------------------------------- DOLLY
const VC = cosa('vaca'), HUELLA_VC = VC.huella, CHICA = { c: [0, 0], h: [.1, .1], blando: 0 }, SU_LUGAR = { corral: { en: [...VC.en], giro: VC.giro }, huerta: { en: [-228, -69, 0], giro: 0 }, campo: { en: [306, -168, 0], giro: 200 } };
const CUERDA = 40, CAB = {}, DO = { donde: 'corral', plan: null, rastro: [], v: 0, t: null };   // (CAB.en: dónde tiene la argolla del cabestro —lo dice su dibujo—; cuerda: cuánto mide)
const lugarDolly = () => V.M.get(['donde', 'dolly']) || 'corral', persona = q => LENGUAJE.personas?.[q] ? cuerpo(q) : null;
const donde3 = d => SU_LUGAR[d] || (() => { const [x, y] = punto3({ tipo: 'va', lugar: d }); return { en: [x + 14, y - 30, 0], giro: 0 }; })();
function caminaA(x, y, v, dt){ const dx = x - VC.en[0], dy = y - VC.en[1], d = Math.hypot(dx, dy), q = Math.atan2(dy, dx) / RADg, err = Math.abs(((q - VC.giro + 540) % 360) - 180); VC.giro = giroA(VC.giro, q, (45 + v * 1.8) * dt); const w = v * (err > 60 ? .25 : err > 25 ? .7 : 1), a = VC.giro * RADg; VC.en = [VC.en[0] + Math.cos(a) * w * dt, VC.en[1] + Math.sin(a) * w * dt, 0]; return [d, w]; }
function dolly(dt){
  const d = lugarDolly(), P = persona(d), t = V.ahora(), salto = DO.t == null || t - DO.t > 6; DO.t = t; let v = 0; VC.dyn.cabestro = CAB; VC.oculta = false;
  if (LENGUAJE.personas?.[d] && !P) return void (DO.v = 0);
  if (P) {   // (de la cuerda: sigue por donde pasó quien la lleva; si la cuerda se estira, quien la lleva afloja el paso y la espera)
    if (DO.lleva !== P) { DO.lleva = P; DO.rastro = []; DO.plan = null; } if (P.lejos) { VC.dyn.oculto = true; VC.en = [P.x, P.y, 0]; return; }
    if (P.area !== 'afuera') return; if (salto && Math.hypot(P.x - VC.en[0], P.y - VC.en[1]) > 90) { VC.en = [P.x - 58, P.y, 0]; VC.giro = 0; DO.rastro = []; }
    const R = DO.rastro, u = R[R.length - 1]; if (!u || Math.hypot(P.x - u[0], P.y - u[1]) > 5) R.push([P.x, P.y]); const ca = enMarco(VC, 34, 0), l = Math.hypot(P.x - ca[0], P.y - ca[1]), cu = Math.hypot(P.x - VC.en[0], P.y - VC.en[1]);
    while (R.length > 1 && Math.hypot(R[0][0] - VC.en[0], R[0][1] - VC.en[1]) < 16) R.shift();
    if (cu > 62 && l > 28) { v = Math.min(36, (Math.min(l, cu - 34) - 24) * 2.6); [, v] = caminaA(...(R.length > 1 ? R[0] : [P.x, P.y]), Math.max(0, v), dt); }
    if (P.v > 6) P.v = Math.min(P.v, l > CUERDA + 9 ? 7 : l > CUERDA ? 15 : 27); DO.tira = l > CUERDA + 3; DO.plan = null; }
  else { const S = donde3(d), lejos = Math.hypot(S.en[0] - VC.en[0], S.en[1] - VC.en[1]); if (DO.lleva) { DO.lleva = null; DO.espera = 1.6; } if (d !== DO.donde) { DO.plan = null; DO.donde = d; }
    const libre = !CUERPOS.some(Q => Q.usa?.m === VC); if (salto && lejos > 4) { VC.en = [...S.en]; VC.giro = S.giro; DO.plan = null; }
    else if ((DO.espera = (DO.espera || 0) - dt) < 0 && libre) {
      if (lejos > 9 && !DO.plan) DO.plan = camino([VC.en[0], VC.en[1]], [S.en[0], S.en[1]], obstaculos().filter(m => m !== VC && m.cosa !== 'gallina')) || [[S.en[0], S.en[1]]];
      if (DO.plan) { const p = DO.plan[0]; if (!p) { const e = ((S.giro - VC.giro + 540) % 360) - 180; VC.giro = giroA(VC.giro, S.giro, 40 * dt); v = Math.abs(e) > 2 ? 5 : 0; if (!v) DO.plan = null; } else { let l; [l, v] = caminaA(p[0], p[1], Math.min(17, 5 + 1.4 * Math.hypot(p[0] - VC.en[0], p[1] - VC.en[1])), dt); if (l < (DO.plan.length > 1 ? 9 : 6)) DO.plan.shift(); } } } }
  DO.v += (v - DO.v) * Math.min(1, dt * 6); const an = Math.min(1, DO.v / 9); VC.paso = ((VC.paso || 0) + DO.v * dt / 14) % 1; Object.assign(VC.dyn, { paso: VC.paso, anda: an, sd: .37, pasta: !P && an < .1 && d !== 'corral' && NA.M?.suelo !== 'nieve' && !VC.caricia });
  VC.huella = P || DO.v > 1 ? CHICA : HUELLA_VC; }
// (la mano que lleva la cuerda: hacia atrás, a donde viene ella)
function manoCuerda(){ const P = DO.lleva; if (!P || P.lejos || !P.dibujo || P.modo !== 'libre' || P.area !== 'afuera') return; const p = P.dibujo.pose, e = ((rumboA(P, { x: VC.en[0], y: VC.en[1] }) - P.rumbo + 540) % 360) - 180, a = Math.abs(e) / 180;
  P.dibujo = { ...P.dibujo, pose: { ...p, brazos: [p.brazos[0], [34 - 58 * a + (DO.tira ? -8 : 0), 16, 42 - 26 * a]], manos: [p.manos?.[0] || null, 'agarra'], cabeza: DO.tira && a > .6 ? [Math.sign(e || 1) * 38, 6] : p.cabeza } }; }
const cuerda = () => { const P = DO.lleva; if (!P || P.lejos || !P.r || !CAB.en || P.area !== 'afuera') return null; const h = P.r.mano[1]; if (Math.hypot(h[0] - P.x, h[1] - P.y) > 30 || Math.hypot(CAB.en[0] - VC.en[0], CAB.en[1] - VC.en[1]) > 60) return null; return { en: [(h[0] + CAB.en[0]) / 2, (h[1] + CAB.en[1]) / 2, 0], ob: { cosa: 'soga', de: [...h], a: [...CAB.en], larga: CUERDA + 8 } }; };

// ---------------------------------------------------------------- los enganches con el juego
const antes = GANCHO.cuadro; GANCHO.cuadro = dt => { antes(dt); vestir(); dolly(dt); manoCuerda(); const P = quien(); if (NA.M?.suelo !== 'verde') for (const m of COSAS) if (SIN_FLOR.has(m.cosa)) m.dyn.oculto = true;
  if (JUG.manera === 'de_puntillas' && JUG.alAve && !JUG.ir) { JUG.manera = null; JUG.alAve = false; }
  tDice -= dt; if (P.area === 'afuera' && !P.lejos) { if (typeof alcance === 'function') NA.caja(1.6 * alcance()); NA.cuadro(dt, P); for (const [que, x, q] of NA.sucesos()) { if (que === 'pelo' && q === 'yo') dice(x, true); else if (que === 'racha' && x) dice(x); } if (NA.nieva) dice('nieve'); } };
GANCHO.sueltas = () => { const s = cuerda(), L = NA.sueltas(); for (const u of L) if (u.ancla) u.d = E.hondura([...u.ancla, u.ancla ? u.en[2] : 0]) + 7; else if (u.enPelo) u.d = E.hondura(u.en) + 5; return s ? [s, ...L] : L; };
GANCHO.aves = () => NA.aves();
// (lo que quedó en el suelo: debajo de todo)
GANCHO.enElSuelo = (g, P, prof, cx, cy, s, W, H) => { if (!NA.M || s < .55) return; const cols = new Map(); for (const a of CAEN) { if (!NA.M.cae[a.tipo] || Math.hypot(a.x - cx, a.y - cy) > 620) continue; const [q0, q1] = P([a.x, a.y, 0]), m = 80 * s; if (!prof && (q0 < -m || q0 > W + m || q1 < -m || q1 > H + m)) continue;
    for (const [x, y, gi, col, k] of NA.enElSuelo(a)) { if (prof && prof([x, y, 0]) < 10) continue; const p = P([x, y, 0]); if (p[0] < -9 || p[0] > W + 9 || p[1] < -9 || p[1] > H + 9) continue; const z = prof ? Math.min(4, 78 / prof([x, y, 0]) * 3) : s; if (!cols.has(col)) cols.set(col, []); cols.get(col).push([p[0], p[1], gi * Math.PI / 180, k * z]); } }
  const e = Math.max(.35, Math.abs(Math.sin(E.camara.alto * Math.PI / 180))); for (const [col, L] of cols) { g.fillStyle = col; g.beginPath(); for (const [x, y, w, r] of L) { const c = Math.cos(w), S = Math.sin(w); [[1.5, 0], [.7, .75], [-.6, .7], [-1.2, 0], [-.6, -.7], [.7, -.75]].forEach(([a, b], i) => { const u = (a * c - b * S) * r, v = (a * S + b * c) * r * e; g[i ? 'lineTo' : 'moveTo'](x + u, y + v); }); g.closePath(); } g.fill(); } };
GANCHO.nieve = (g, P, persp, s) => { const L = NA.copos(); if (!L.length || quien().area !== 'afuera') return; g.fillStyle = 'rgba(255,255,255,.95)'; g.strokeStyle = 'rgba(140,160,185,.35)'; g.lineWidth = .8; g.beginPath(); for (const [x, y, z, r] of L) { const d = persp ? E.prof([x, y, z]) : 0; if (persp && d < 12) continue; const [a, b] = P([x, y, z]), R = Math.max(1, Math.min(5, r * (persp ? 210 / d : s) * .95)); g.moveTo(a + R, b); g.arc(a, b, R, 0, 6.3); } g.fill(); g.stroke(); };
// (lo que se puede hacer con un pájaro: mirarlo, o acercarse de a poco, a ver si se deja)
const opsAve = b => [['👀 mirarlo', () => { const e = [b.x, b.y]; alzada(() => { yo.ir = { pts: [], rumbo: rumboA(yo, { x: e[0], y: e[1] }), luego: () => { hacerGesto('buscar_con_la_vista'); } }; })(); }], ['🤫 acercarse de puntillas', () => alzada(() => { const r = rumboA(b, yo) * Math.PI / 180, x = b.x + Math.sin(r) * 21, y = b.y + Math.cos(r) * 21; yo.apura = false; irAfuera(x, y, (r * 180 / Math.PI + 180) % 360, () => { tDice = 0; dice('ave', true); }); JUG.manera = 'de_puntillas'; JUG.alAve = true; })()]];
return { NA, DO, VC, CAB, opsAve, tituloAve: b => '🐦 ' + NA.ave(b).titulo[0].toUpperCase() + NA.ave(b).titulo.slice(1), vestir }; })();

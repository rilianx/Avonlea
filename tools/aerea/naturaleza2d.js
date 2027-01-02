/* LA NATURALEZA EN LA VISTA DEL JUEGO (jugar.html, después de diversiones2d.js): lo mismo que naturaleza3d.js, en el mapa del juego original.
   Lo que cae, la nieve y los pájaros son de ../cuerpo/naturaleza.js; los árboles y el suelo, los del juego en su estación —y, en los meses que el
   juego no tiene (noviembre, marzo, abril), las copas ralas, desnudas o con brotes—. Y Dolly, de la cuerda, detrás de quien la lleva. */
'use strict';
const NATURAL2 = (() => {
const U = escalaBase(), KS = Math.sin(ALTO * RADg), KC = Math.cos(ALTO * RADg), TIPO = { blossom: 'en_flor', manzano: 'manzano', apple: 'manzano', oak: 'roble', tree: 'roble', pine: 'abeto' };
const ARB = O.trees.map((o, id) => ({ id, o, x: o.x, y: o.y, tipo: TIPO[o.kind] || 'roble', k: 56 * o.s / (60 * U * KC), giro: Math.floor((o.ph || 0) / 6.2832 * 4) % 4 * 90 })), CAEN = ARB.filter(a => a.tipo !== 'abeto'), DE = new Map(ARB.map(a => [a.o, a]));
const alZ = px => px / (U * KC), afuera = P => P.pieza === 'afuera' && !P.lejos && P.carro == null;
const hayPasto = (x, y) => !Afuera.bloqueado(x, y) && !GANCHO.agua(x, y, 8) && !O.inBeds(x, y) && Math.hypot(x - VACA.x, (y - VACA.y) * 1.6) > 34;
const posaderos = (x, y, r) => { const L = []; for (const a of ARB) if (Math.hypot(a.x - x, a.y - y) < r) L.push({ x: a.x, y: a.y, z: alZ((a.tipo === 'abeto' ? 71 : /desnuda|rala|brotes/.test(NA.copa(a.tipo)) ? 76 : 89) * a.o.s), ancla: [a.x, a.y] });
  for (let i = 1; i < 7; i++) { const q = [CORRAL.x + CORRAL.w * i / 7, CORRAL.y + CORRAL.h]; if (Math.hypot(q[0] - x, q[1] - y) < r) L.push({ x: q[0], y: q[1], z: alZ(15), ancla: q }); } return L; };
const gente = () => GENTE.filter(afuera).map(P => ({ ruido: P.ruido > reloj, q: P === YO ? 'yo' : P.q, x: P.x, y: P.y, v: P.mov ? (P.manera === 'de_puntillas' ? 3 : vPaso(P) / U) : 0, alto: 50, quieta: !P.mov && !P.post && !P.g, en: () => ({ x: P.x, y: P.y, z: alto(P) }), va: () => !afuera(P) || P.mov && P.corre || !!P.post })), alto = P => 46 * (P.av.alto || 1);
const NA = Naturaleza.crear({ N: LENGUAJE.naturaleza, u: U, norte: -1, hora: () => V.hora(), arboles: () => CAEN, posaderos, gente, libre: hayPasto });

// ---------------------------------------------------------------- el mes: el del calendario, o el que se elija en ⚙
const EST = { abril: 0, mayo: 0, junio: 0, julio: 1, agosto: 1, septiembre: 1, octubre: 2, noviembre: 2, diciembre: 3, enero: 3, febrero: 3, marzo: 2 }, SUYO = ['mayo', 'julio', 'octubre', 'enero']; let elegido = null, flores = null, dia = 0;
function vestir(){ const f = V.fecha(), mes = elegido || f.mes; if (NA.mes === mes && dia === f.n) return; dia = f.n; NA.cuadro(0, GANCHO.foco()); if (!NA.vestir(mes, elegido === 'enero' ? 2 : f.n)) return; Naturaleza.ropa = { copa: NA.M.copa, suelo: NA.M.suelo }; ESTACION = EST[mes]; $('estacion').value = ESTACION; LITER.clear();
  const L = DIV.mariposas.L; flores ||= L.slice(); L.length = 0; if (NA.M.mariposas) L.push(...flores); }
$('estacion').onchange = () => { elegido = SUYO[+$('estacion').value]; vestir(); };
let tDice = 25; const dice = (de, seguro) => { if (tDice > 0 || YO.q !== 'ana' || !afuera(YO) || YO.hablaCon || (!seguro && Math.random() > .5)) return; tDice = 70 + Math.random() * 60; const L = LENGUAJE.naturaleza.dice[de]; if (L) ui.decir('ana', L[Math.floor(Math.random() * L.length)]); };

// (los árboles que el juego no tiene: cada uno en su lienzo, una vez)
const FOTO = new Map(); const pintaA = (g, ob, x, y, z, res, k = 1) => { E.ponerCamara(ALTO, 0); g.save(); g.translate(x, y - z * U * KC); g.scale(1 / res, 1 / res); const L = []; D.mueble(g, { ...ob, en: [0, 0, 0] }, { x: 0, y: 0, s: U * res * k, t: reloj }, L); L.forEach(o => o.f()); g.restore(); };
Afuera.arbol = (c, o) => { const a = DE.get(o), copa = a && a.tipo !== 'abeto' && NA.M && NA.copa(a.tipo); if (!copa || !/desnuda|rala|brotes/.test(copa) || NA.M.suelo === 'nieve') return false; const R = Math.min(4, Math.max(1, Math.round(RES || 2))), s = Math.round(a.k * 8) / 8, k = [a.tipo, copa, a.giro, s, R].join();
  let f = FOTO.get(k); if (!f) { if (FOTO.size > 160) FOTO.clear(); f = document.createElement('canvas'); f.w = 62 * s * U; f.h = 118 * s * U; f.width = 2 * f.w * R; f.height = f.h * R; const G = f.getContext('2d'); G.scale(R, R); pintaA(G, { cosa: 'arbol', tipo: a.tipo, k: s, giro: a.giro }, f.w, f.h - 8, 0, R); FOTO.set(k, f); }
  c.fillStyle = 'rgba(40,36,20,.13)'; c.beginPath(); c.ellipse(o.x + 10 * o.s, o.y + 2, 28 * o.s, 9 * o.s, 0, 0, 7); c.fill(); c.drawImage(f, o.x - f.w, o.y - f.h + 8, 2 * f.w, f.h); return true; };

// ---------------------------------------------------------------- DOLLY
const [CX, CY] = (() => { const [x, y] = mapaDe('campo'), F = O.FIELDS.find(f => x > f.x && x < f.x + f.w && y > f.y && y < f.y + f.h); return F ? [x, F.y + F.h + 46] : [x, y]; })(), B0 = O.BEDS[0], LUGAR = { corral: { ...VACA.area }, huerta: { x: B0.x - 70, y: B0.y + 34, w: 40, h: 14 }, campo: { x: CX - 70, y: CY - 34, w: 110, h: 40 } }, CAB = {}, DO = { donde: 'corral', rastro: [], v: 0, t: null, lleva: null };
const TRANQUERA = [CORRAL.x + CORRAL.w * .5, CORRAL.y + CORRAL.h + 6], dentro = o => o.x > CORRAL.x && o.x < CORRAL.x + CORRAL.w && o.y > CORRAL.y && o.y < CORRAL.y + CORRAL.h;   // (por la tranquera, no a través de la cerca)
const area = d => LUGAR[d] || (() => { const [x, y] = mapaDe(d); return { x: x - 30, y: y - 14, w: 60, h: 28 }; })(), centro = A => [A.x + A.w / 2, A.y + A.h / 2];
VACA.adonde = l => l === 'campo' || l === GEOGRAFIA.alias.campo ? alaVista(...libreCerca('afuera', CX + 30, CY + 6), 90) : null;
function dolly(dt){ if (VACA.con) return; const d = V.M.get(['donde', 'dolly']) || 'corral', P = LENGUAJE.personas?.[d] ? cuerpo(d) : null, t = V.ahora(), salto = DO.t == null || t - DO.t > 6; DO.t = t; VACA.cabestro = CAB; if (LENGUAJE.personas?.[d] && !P) return;
  if (P) { if (DO.lleva !== P) { DO.lleva = P; DO.rastro = dentro(VACA) && !dentro(P) ? [TRANQUERA] : []; VACA.plan = []; VACA.alLlegar = null; } VACA.quieta = 1e9; if (P.lejos) { VACA.x = P.x; VACA.y = P.y; VACA.oculta = true; return; } VACA.oculta = false; if (P.pieza !== 'afuera') return;
    if (salto && Math.hypot(P.x - VACA.x, P.y - VACA.y) > 110) { VACA.x = P.x - 62; VACA.y = P.y; VACA.ang = 90; DO.rastro = []; } VACA.guia ||= { P, va: 0 }; VACA.guia.P = P;
    // (por donde pasó quien la lleva; para cuando la cuerda va floja)
    const R = DO.rastro, u = R[R.length - 1]; if (!u || Math.hypot(P.x - u[0], P.y - u[1]) > 6) R.push([P.x, P.y]); while (R.length > 1 && Math.hypot(R[0][0] - VACA.x, (R[0][1] - VACA.y) * 1.3) < 18) R.shift();
    const cu = Math.hypot(P.x - VACA.x, (P.y - VACA.y) * 1.25), q = R.length > 1 ? R[0] : [P.x, P.y], hacia = { x: q[0], y: q[1] }; let v = 0; const G = VACA.guia; if (cu < 74 * U) G.anda = true; else if (cu > 130 * U) G.anda = false; G.va = G.anda ? cu > 84 * U ? 12 : 34 : .01; if (!G.anda && P.mov) { P.mov = false; P.ang = giroA(P.ang, angA(P, VACA), 200 * dt); }   // (la espera: no la arrastra)
    if (cu > 60 * U) { v = Math.min(44, (cu - 56 * U) * 2.6); VACA.ang = giroA(VACA.ang, angA(VACA, hacia), 110 * dt); const e = difA(angA(VACA, hacia), VACA.ang); v *= Math.abs(e) > 60 ? .3 : 1; const l = Math.hypot(q[0] - VACA.x, q[1] - VACA.y) || 1; VACA.x += (q[0] - VACA.x) / l * Math.min(l, v * dt); VACA.y += (q[1] - VACA.y) / l * Math.min(l, v * dt); }
    DO.v += (v - DO.v) * Math.min(1, dt * 6); VACA.anda = Math.min(1, DO.v / 9); VACA.paso = (VACA.paso + DO.v / U / 17 * dt) % 1; VACA.moving = true; return; }
  VACA.oculta = false; const suelta = !!DO.lleva; if (suelta) { DO.lleva = null; VACA.guia = null; VACA.quieta = 1.5; VACA.moving = false; }
  if (d !== DO.donde || suelta) { DO.donde = d; VACA.area = area(d); } const A = VACA.area, [x, y] = centro(A), lejos = VACA.x < A.x - 16 || VACA.x > A.x + A.w + 16 || VACA.y < A.y - 16 || VACA.y > A.y + A.h + 16;
  if (lejos && salto) { VACA.x = x; VACA.y = y; VACA.plan = []; VACA.moving = false; } else if (lejos && !VACA.plan.length && !(VACA.quieta > 0)) { const de = [VACA.x, VACA.y], T = d === 'corral' || dentro(VACA) ? [TRANQUERA] : []; VACA.plan = [...(T.length ? Afuera.porCamino(de, T[0]) : []), ...(T.length && d === 'corral' ? [[x, y]] : Afuera.porCamino(T[0] || de, [x, y]))].map(p => ({ t: 'ir', p })); } }
// (la cuerda: de la mano a la argolla del cabestro)
function soga(g, res){ const G = VACA.guia; if (!G?.mano || !CAB.en || VACA.oculta || ORIGINAL_ON) return; const P = G.P, pone = (x, y, [a, b, z]) => [x + a * U, y - b * U * KS - z * U * KC], a = pone(P.x, P.y, G.mano), b = pone(VACA.x, VACA.y, CAB.en), l = Math.hypot(a[0] - b[0], a[1] - b[1]); if (l > 90) return; const m = [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + Math.max(2, 26 - l * .5)];
  g.lineCap = 'round'; for (const [w, c] of [[1.7, 'rgba(70,42,26,.8)'], [.9, '#cfa66a']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(...m, ...b); g.stroke(); } }

// ---------------------------------------------------------------- los enganches con el juego
const LITER = new Map(), enTierra = a => { let L = LITER.get(a.id); if (!L) LITER.set(a.id, L = NA.enElSuelo(a).filter(q => !GANCHO.agua(q[0], q[1], 1) && !O.inBrook(q[0], q[1], 0) && !O.inLake(q[0], q[1], 0) && !O.inHouses(q[0], q[1], 0))); return L; };
const cuadro0 = GANCHO.cuadro, campo0 = GANCHO.campo, toca0 = GANCHO.tocaCampo;
GANCHO.cuadro = dt => { cuadro0(dt); vestir(); dolly(dt); const P = GANCHO.foco(); tDice -= dt; if (YO.alAve && !YO.cola.length) { YO.alAve = false; YO.manera = null; }
  if (P.pieza === 'afuera' && !P.lejos) { NA.caja(innerWidth / ESC / U * 1.15, innerHeight / ESC / U * 1.3); NA.cuadro(dt, P); for (const [que, x, q] of NA.sucesos()) { if (que === 'pelo' && q === 'yo') dice(x, true); else if (que === 'racha' && x) dice(x); } if (NA.nieva) dice('nieve'); } };
GANCHO.campo = (g, L, enVista) => { campo0(g, L, enVista); const res = Math.min(6, RES || 2);
  if (NA.M && Object.keys(NA.M.cae).length) L.push({ y: -9e8, d: () => { const C = new Map(); for (const a of CAEN) if (NA.M.cae[a.tipo] && enVista(a.x, a.y, 60)) for (const q of enTierra(a)) { if (!C.has(q[3])) C.set(q[3], []); C.get(q[3]).push(q); }
    for (const [col, T] of C) { g.fillStyle = col; g.beginPath(); for (const [x, y, w, , k] of T) { const c = Math.cos(w), s = Math.sin(w), r = k * U * 1.25; [[1.5, 0], [.7, .75], [-.6, .7], [-1.2, 0], [-.6, -.7], [.7, -.75]].forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](x + (a * c - b * s) * r, y + (a * s + b * c) * r * KS)); g.closePath(); } g.fill(); } } });
  for (const u of NA.sueltas()) { const [x, y, z] = u.en, av = u.ob.cosa === 'ave'; if (!enVista(x, y - z * U * KC, 60)) continue; L.push({ y: u.ancla ? u.ancla[1] + 1 : z > 90 ? 1e8 : u.enPelo ? y + 7 : y, d: () => pintaA(g, u.ob, x, y, z, res, av ? 1.25 : u.ob.cosa === 'caida' ? 1.2 : 1.1) }); }
  if (VACA.guia) L.push({ y: Math.max(VACA.y, VACA.guia.P.y) + .5, d: () => soga(g, res) }); };
GANCHO.encima = g => { const L = NA.copos(); if (!L.length) return; g.fillStyle = 'rgba(255,255,255,.95)'; g.strokeStyle = 'rgba(130,150,180,.4)'; g.lineWidth = .35; g.beginPath(); for (const [x, y, z, r] of L) { const b = y - z * U * KC, R = r * .85; g.moveTo(x + R, b); g.arc(x, b, R, 0, 6.3); } g.fill(); g.stroke(); };
const opsAve = b => { const P = YO, mira = [['👀 mirarlo', () => { GANCHO.manual(); P.ang = angA(P, b); hacer(P, 'buscar_con_la_vista'); }]]; return [...mira, ['🤫 acercarse de puntillas', () => { GANCHO.manual(); const l = Math.hypot(P.x - b.x, P.y - b.y) || 1, x = b.x + (P.x - b.x) / l * 22, y = b.y + (P.y - b.y) / l * 16; P.apura = false; ir(P, x, y, () => { P.ang = angA(P, b); tDice = 0; dice('ave', true); }); P.corre = false; P.manera = 'de_puntillas'; P.alAve = true; }]]; };
GANCHO.tocaCampo = (x, y, c) => { toca0(x, y, c); for (const b of NA.aves()) if (Math.hypot(x - b.x, y - (b.y - (b.z + 5) * U * KC)) < 12) { const t = NA.ave(b).titulo; c.push({ p: 1.5, titulo: '🐦 ' + t[0].toUpperCase() + t.slice(1), a: [YO.x, YO.y], mira: b, ops: () => opsAve(b) }); } };
return { NA, DO, CAB, vestir }; })();
window.NATURAL2 = NATURAL2;

/* DIVERTIRSE SOLA EN LA VISTA DEL JUEGO: el arroyo chico y las flores del campo de más abajo de la casa, las mariposas, y el
   adaptador de tools/cuerpo/diversiones.js (dónde está cada cosa y cómo se hace) */
'use strict';
const DIV = (() => {
const U = escalaBase(), KS = Math.sin(ALTO * RADg), KC_ = Math.cos(ALTO * RADg), aDe = L => L[Math.floor(Math.random() * L.length)];
// (en el dibujo del 3D —en unidades del cuerpo, con y hacia el norte—: el pozón, y el arroyo que le llega desde la vertiente)
const AG = { cosa: 'agua', x: 1392, y: 5432, rx: 58, ry: 40, giro: 0, arroyo: [[176, 118], [158, 92], [130, 78], [104, 50], [78, 36], [50, 18], [30, 6]], fuente: [178, 124] };
const enMapa = (o, a, b) => [o.x + a * U, o.y - b * U * KS], ARR = AG.arroyo.map(p => enMapa(AG, ...p)), VER = enMapa(AG, ...AG.fuente);
const tramoD = (x, y, [a, b], [c, d]) => { const u = c - a, v = d - b, f = Math.max(0, Math.min(1, ((x - a) * u + (y - b) * v) / (u * u + v * v || 1))); return Math.hypot(x - a - u * f, (y - b - v * f) * 1.6); };
GANCHO.agua = (x, y, m = 0) => { if (x < 1310 || x > 1600 || y < 5330 || y > 5480) return false; if (((x - AG.x) / (AG.rx * U + m)) ** 2 + ((y - AG.y) / (AG.ry * U * KS + m)) ** 2 < .92) return true; if (Math.hypot(x - VER[0], (y - VER[1]) * 1.6) < 13 * U + m) return true; for (let i = 1; i < ARR.length; i++) if (tramoD(x, y, ARR[i - 1], ARR[i]) < 6 * U + m) return true; return false; };
const FLO = [[1470, 5452], [1330, 5375], [1618, 5322], [1790, 5345], [1650, 5430], [1500, 5330]].map(([x, y], i) => ({ cosa: 'flores_del_campo', x, y, giro: i * 50, n: 13, r: 14, k: 1.7 })), JUN = [[-52, 24], [44, -28], [58, 34]].map((p, i) => { const [x, y] = enMapa(AG, ...p); return { cosa: 'juncos', x, y, giro: i * 40 }; });
const LADO = [1290, 5060, 2150, 5560];   // (por dónde juega: el campo de la casa)
// (adónde se llega caminando desde la puerta: una sola vez, con lo que no se mueve)
let ALC = null; const CE = 8, cel = (x, y) => Math.floor((x - LADO[0]) / CE) + ',' + Math.floor((y - LADO[1]) / CE);
function alcanza(x, y){ if (!ALC) { ALC = new Set(); const q0 = libreCerca('afuera', GG.x - 64, GG.y + 64), pila = [q0.map((v, i) => Math.floor((v - LADO[i]) / CE))]; while (pila.length) { const [i, j] = pila.pop(), k = i + ',' + j, X = LADO[0] + (i + .5) * CE, Y = LADO[1] + (j + .5) * CE; if (ALC.has(k) || X < LADO[0] || Y < LADO[1] || X > LADO[2] || Y > LADO[3] || bloqueadoMapa(X, Y)) continue; ALC.add(k); pila.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]); } }
  return ALC.has(cel(x, y)); }
const libre2 = (x, y) => YO.pieza === 'afuera' ? alcanza(x, y) && libreA(x, y) && !GENTE.some(P => P !== YO && P.pieza === 'afuera' && Math.hypot(P.x - x, P.y - y) < 18) : libre(YO.pieza, x, y);
const ok = (x, y) => alcanza(x, y) && libreA(x, y), cercaDe = (x, y) => { for (let r = 0; r < 60; r += 5) for (let k = 0; k < 14; k++) { const q = [x + Math.cos(k / 14 * 6.283) * r, y + Math.sin(k / 14 * 6.283) * r]; if (ok(...q)) return q; } return null; };
const d = o => Math.hypot(o.x - YO.x, o.y - YO.y), conPeso = L => { const w = L.map(o => 1 / (30 + d(o)) ** 1.5); let r = Math.random() * w.reduce((a, b) => a + b, 0), k = 0; while (k < L.length - 1 && (r -= w[k]) > 0) k++; return L[k]; };
let ARBOLES = null; const arboles = () => ARBOLES ||= O.trees.filter(t => t.x > LADO[0] && t.x < LADO[2] && t.y > LADO[1] && t.y < LADO[3] && alcanza(...sombra(t).map((v, i) => i ? v + 6 : v)) && [-1, 1].some(l => alcanza(t.x + l * 17, t.y + 2)));
const en = (x, y, ang, ref) => { const q = cercaDe(x, y); return q && Math.hypot(q[0] - x, q[1] - y) < 40 ? { x: q[0], y: q[1], rumbo: ang, ref } : null; }, junto = (a, l0) => { const l = YO.x < a.x ? -1 : 1; return [[l * l0, 12], [-l * l0, 12], [l * l0, -8], [0, 34], [0, -30], [l * l0 * 1.5, 30], [-l * l0 * 1.5, 30]].map(([u, v]) => en(a.x + u, a.y + v, 0, a)).find(Boolean) || null; }, bicho = (a, l0) => { if (a.quieta < 1e8 || a.quieta == null) a.quieta = Math.max(a.quieta || 0, 14); a.moving = false; const s = junto(a, l0); if (s) s.rumbo = angA(s, a); return s; };
const pz = (j) => { const S = PIEZAS.pieza?.sitios?.[j]; if (!S) return null; const s = S('ana', false); return s && { x: s.x, y: s.y, rumbo: angDir(s.dir), ref: s, adentro: 'pieza' }; };
const SITIO = {
  aqui: () => ({ x: YO.x, y: YO.y, rumbo: null }),
  agua: (o, p, ge) => { if (/pies|salpicar|leer_en/.test(ge || '')) { const [x, y] = enMapa(AG, -AG.rx - 1, 6); return { x, y, rumbo: 90, ref: AG }; } const l = aDe([-1, 1]), [x, y] = enMapa(AG, l * (4 + Math.random() * 18), AG.ry + 6); return en(x, y, l < 0 ? 135 : 225, AG); },
  vertiente: () => en(VER[0] - 22 * U, VER[1] - 3, 90, AG),
  arbol: (otro, pref) => { const T = arboles(), V0 = T.filter(t => t !== otro && [-1, 1].every(l => !Afuera.tapada({ x: t.x + l * 17, y: t.y + 2 }))), L = V0.length ? V0 : T, t = L.includes(pref) || pref?.kind ? pref : conPeso(L.filter(q => q !== otro)); if (!t) return null; const l = YO.x < t.x ? -1 : 1, q = [l, -l].map(s => [t.x + s * (9 + 8 * t.s), t.y + 2]).find(q => ok(...q)) || cercaDe(t.x, t.y + 14); return q && { x: q[0], y: q[1], rumbo: angA({ x: q[0], y: q[1] }, t), ref: t }; },
  flores: (otro, pref) => { const m = FLO.includes(pref) ? pref : conPeso(FLO.filter(q => q !== otro)), l = aDe([-1, 1]); return en(m.x + l * 12, m.y - 5, 180 - l * 45, m); },
  cerca: () => { const [x, y] = AFUERA_V.cerca(); return en(x, y + 4, 0, CORRAL); }, vaca: () => bicho(VACA, 54), caballo: () => CARRO.enganchado || CABALLO.guia || CABALLO.plan.length ? null : bicho(CABALLO, 50), gata: () => bicho(GATA, 22), gallinas: () => bicho(GALLINAS[2], 26),
  // (la rayuela, imaginada: donde haya una franja despejada, cerca, a lo ancho)
  rayuela: () => { const L = Humano.RAYUELA.LARGO * U, o = YO.pieza === 'afuera' ? YO : { x: GG.x - 64, y: GG.y + 90 }, cabe = (x, y, d) => { for (let a = -4; a <= L + 6; a += 6) for (const v of [-6, 0, 6]) if (!ok(x + a * d, y + v)) return false; return !O.treesNear(x + L / 2 * d, y + 40).some(t => t.y > y && t.y - y < 90 && Math.abs(t.x - x - L / 2 * d) < L / 2 + 26); };
    for (let i = 0; i < 120; i++) { const R = 40 + i * 4, x = o.x + (Math.random() - .5) * R, y = o.y + (Math.random() - .5) * R * .7, d = aDe([-1, 1]); if (cabe(x, y, d)) return { x, y, rumbo: d > 0 ? 90 : 270, ref: { x, y } }; } return { x: 1746, y: 5392, rumbo: 90, ref: { x: 1746, y: 5392 } }; },
  huerta: () => { const b = O.BEDS[0]; return en(b.x - 26, b.y + 8, 90, b); },
  claro: () => { const o = YO.pieza === 'afuera' ? YO : { x: GG.x - 64, y: GG.y + 90 }; for (let k = 0; k < 60; k++) { const x = o.x + (Math.random() - .5) * 320, y = o.y + 20 + (Math.random() - .4) * 240; if (ok(x, y) && [[0, 24], [34, 0], [-34, 0], [0, -20]].every(([u, v]) => ok(x + u, y + v)) && !O.treesNear(x, y + 40).some(t => t.y > y && Math.abs(t.x - x) < 34 && t.y - y < 90)) return { x, y, rumbo: aDe([135, 180, 225]) }; } return null; },
  ventana: () => pz('ventana'), espejo: () => pz('espejo') };
const P0 = () => YO, m = {
  u: U, nombre: () => YO.av.nombre, quien: () => YO.q, pos: () => ({ x: YO.x, y: YO.y }), v: () => YO.mov ? vPaso(YO) / U : 0, afuera: () => YO.pieza === 'afuera',
  puede: () => YO.carro == null && !CABALLO.guia && !ayudando(YO) && !YO.con && !YO.la && NINAS.has(YO.q), pausa: () => !!YO.hablaCon || YO.mudo || V.mandada(YO.q),
  cargada: () => (YO.mano && YO.mano !== 'libro') || YO.carga?.length > (YO.utiles?.length || 0) ? 'mano' : YO.utiles?.length ? 'utiles' : null, ordena: f => conUtiles2(YO, null, f), preparar: () => { GANCHO.manual(true); YO.apura = false; },
  hay: s => { const q = SITIO[s]; if (!q) return false; if (/vaca|gata|gallinas/.test(s)) return !!(s === 'vaca' ? junto(VACA, 54) : s === 'gata' ? junto(GATA, 22) : junto(GALLINAS[2], 26));   // (a veces está donde no se llega)
    if (s === 'caballo') return !CARRO.enganchado && !CABALLO.plan.length; return s === 'arbol' ? arboles().length > 0 : !!q(); }, sitio: (s, otro, pref, ge) => SITIO[s]?.(otro, pref, ge) || null, libre: libre2,
  entorno: () => { if (YO.pieza !== 'afuera') return []; const L = [], c = (o, r) => Math.hypot(o.x - YO.x, (o.y - YO.y) * 1.3) < r; if (c(VACA, 60)) L.push(['vaca', VACA]); if (c(CABALLO, 60)) L.push(['caballo', CABALLO]); if (c(GATA, 34)) L.push(['gata', GATA]); if (GANCHO.agua(YO.x, YO.y, 22)) L.push(['agua', AG]); if (FLO.some(f => c(f, 32))) L.push(['flores', FLO]); if (O.treesNear(YO.x, YO.y).some(t => c(t, 32))) L.push(['arbol']); return L; },
  ir: (s, f) => { const P = YO, llega = () => { if (s.rumbo != null) P.ang = s.rumbo; f(); }; P.apura = false; if (s.adentro) return irAPieza(P, s.adentro, () => ir(P, ...libreCerca(s.adentro, s.x, s.y), llega));
    irAPieza(P, 'afuera', () => { if (Math.hypot(s.x - P.x, s.y - P.y) < 4) return llega(); ir(P, s.x, s.y, llega); }); },
  irA: (x, y, f) => { YO.apura = false; ir(YO, x, y, f); }, manera: k => { YO.manera = k || null; }, maneras: () => Object.entries(E.ESTILOS.caminar).filter(([, v]) => v.jugando).map(([k, v]) => [k, v.nombre]),
  corta: () => { cortar(YO); sueltaSitio(YO); }, quieta: () => quietaV(YO), haciendo: () => YO.g?.nombre || YO.clip?.nombre || (YO.salto ? 'saltar' : null), postura: () => YO.post, ponerPostura: p => ponerPostura(YO, p),
  gesto: (n, s, sigue = []) => { const P = YO, G = GE.GESTOS[n], op = n === 'recoger' ? { suelta: GE.paraEso(P.av, ...sigue) || 'flores' } : {}; if (G.postura === 'apoyada') return apoyarse2(P, s?.ref?.kind ? s.ref : arboles().slice().sort((a, b) => d(a) - d(b))[0], n);
    if (G.postura === 'boca_abajo' || G.postura === 'acostada') P.ang = aDe([120, 240]); else if (!P.post && (!s || !s.ref || Math.hypot(s.x - P.x, s.y - P.y) > 14)) P.ang = n === 'escribir_en_la_tierra' ? 180 : aDe([135, 180, 225]);
    const post = G.postura === 'de_pie' || G.postura === 'banquito' ? null : G.postura; if ((P.post || null) !== post) return ponerPostura(P, post, () => hacer(P, n, null, op)); hacer(P, n, null, op); },
  accion: n => accion(YO, n), salta: () => saltar(YO), lleva: () => YO.mano === 'libro',
  trae: f => { const P = YO, it = SUELO.find(s => s.k === 'libro'); P.apura = false; if (it) return irAPieza(P, it.pieza, () => recogerDelSuelo(P, it, f)); if (GENTE.some(o => o !== P && o.mano === 'libro')) return;
    irAPieza(P, 'cocina', () => hacer(P, 'sacar_de_la_alacena', 'alacena', { cosa: 'libro', medio: [.55, () => { P.mano ||= 'libro'; }], fin: f })); },   // (guardado en la repisa)
  suelta: f => { const P = YO; hacer(P, 'dejar', null, { cosa: P.mano, fin: f, medio: [.5, () => { if (P.mano !== 'libro') return; const r = P.ang * RADg; SUELO.push({ k: 'libro', pieza: P.pieza, x: P.x + Math.sin(r) * 11, y: P.y - Math.cos(r) * 6 + 1 }); P.mano = null; }] }); },
  ocupada: () => !!YO.g?.S?.enMedio?.(YO.g.t), sucesos: () => { const L = YO.g?.S?.sucesos?.splice(0) || [], f = YO.falla; YO.falla = null; return [L, f]; },
  corona: si => { YO.corona = si; }, decir: (t, p) => ui.decir(YO.q, t, p),
  mano: l => { const P = YO; if (!P.g || !P.ultima) return null; const h = E.armar(P.av, P.ultima, { rumbo: dir3D(P.ang) * 45 }).mano[l]; return [P.x + h[0] * U, P.y - h[1] * U * KS, h[2]]; } };
const mariposas = Diversiones.Mariposas({ n: 9, rincones: [0, 0, 6], guia: 40, u: U, norte: -1, flores: () => [...FLO.map(f => [f.x + (Math.random() - .5) * 18, f.y + (Math.random() - .5) * 8, 7]), [O.BEDS[0].x, O.BEDS[0].y, 9]] });
const DV = Diversiones.crear({ D: LENGUAJE, m, mariposas, barra: arriba });

// ---------------------------------------------------------------- lo que se dibuja, y lo que se toca
const pinta3 = (g, ob, x, y, z = 0, k = 1) => { E.ponerCamara(ALTO, 0); const L = []; D.mueble(g, { ...ob, en: [0, 0, 0] }, { x, y: y - z * U * KC_, s: U * k, t: reloj }, L); L.sort((a, b) => a.d - b.d).forEach(o => o.f()); };
// (el agua y las flores se mueven poco: su dibujo se rehace unas pocas veces por segundo, en su lienzo)
const TELAS = new Map(); function tela(g, ob, clave, [lx, ar, ab], fps, res){ let c = TELAS.get(clave); if (!c) TELAS.set(clave, c = document.createElement('canvas')); const k = Math.floor(reloj * fps) + '|' + res; if (c.k !== k) { c.k = k; c.width = Math.ceil(2 * lx * res); c.height = Math.ceil((ar + ab) * res); const G = c.getContext('2d'); G.scale(res, res); pinta3(G, ob, lx, ar, 0, ob.k || 1); } g.drawImage(c, ob.x - lx, ob.y - ar, 2 * lx, ar + ab); }
GANCHO.campo = (g, L, enVista) => { const res = Math.min(4, ESTADO_PIEZAS.res || RES || 2);
  if (enVista(AG.x + 60, AG.y - 40, 190)) { L.push({ y: -1e9, ref: AG, d: () => tela(g, AG, 'agua', [230, 100, 40], 8, res) }); JUN.forEach((j, i) => L.push({ y: j.y, d: () => tela(g, j, 'junco' + i, [16, 26, 6], 5, res) })); }
  if (!window.Naturaleza?.ropa || Naturaleza.ropa.suelo === 'verde') FLO.forEach((f, i) => { if (enVista(f.x, f.y)) L.push({ y: f.y + 3, ref: f, d: () => tela(g, f, 'flor' + i, [34, 30, 16], 5, res) }); });
  for (const b of mariposas.L) if (enVista(b.x, b.y)) L.push({ y: b.y + (b.enMano ? 8 : 0), ref: b, d: () => pinta3(g, { cosa: 'mariposa', va: b.va, abre: b.abre, color: b.color, k: 1.35 }, b.x, b.y, b.z, 1.7) }); };
GANCHO.juegos = (s, k, ref) => DV.ops(s, k, ref);
const deMariposa = () => ['seguir_mariposa', 'mariposa_en_el_dedo', 'volar_con_ella'].map(id => [`${LENGUAJE.diversiones[id].icono} ${LENGUAJE.diversiones[id].titulo.toLowerCase()}`, () => { m.preparar(); DV.una(id); }]);
GANCHO.tocaCampo = (x, y, c) => {
  for (const b of mariposas.L) if (Math.hypot(x - b.x, y - (b.y - b.z * U * KC_)) < 13) c.push({ p: 1, titulo: '🦋 Una mariposa', a: [YO.x, YO.y], mira: b, ops: deMariposa });
  for (const f of FLO) if (Math.hypot(x - f.x, (y - f.y + 5) * 1.5) < 20) c.push({ p: 9, titulo: '🌼 Las flores del campo', a: cercaDe(f.x - 12, f.y - 5) || [YO.x, YO.y], mira: f, ops: () => DV.ops('flores', 7, f) });
  if (GANCHO.agua(x, y, 4)) { const o = Math.hypot(x - VER[0], y - VER[1]) < 30 ? VER : [AG.x, AG.y]; c.push({ p: 10, titulo: '💧 El arroyo', a: cercaDe(o[0] - 10, o[1] - 24) || [YO.x, YO.y], mira: { x: o[0], y: o[1] }, ops: () => [...DV.ops('agua', 6), ...DV.ops('vertiente', 2)] }); } };
const antes = GANCHO.manual, cuadro0 = GANCHO.cuadro; GANCHO.manual = solo => { if (solo !== true) DV.para(); antes(); }; GANCHO.flecha = () => DV.para(); GANCHO.sola = () => !!DV.modo; GANCHO.cuadro = dt => { cuadro0(dt); DV.cuadro(dt); };
return Object.assign(DV, { m, mariposas, libre2, alcanza, arboles }); })();
window.DIV = DIV;

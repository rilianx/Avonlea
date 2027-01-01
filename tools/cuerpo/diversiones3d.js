/* DIVERTIRSE SOLA EN EL PLAYGROUND 3D: dónde está cada cosa y cómo se hace (el adaptador de diversiones.js) */
'use strict';
const DIV = (() => {
const giroV = r => (r + E.camara.giro + 360) % 360, aDe = L => L[Math.floor(Math.random() * L.length)], AG = cosa('agua'), ARR = cosa('arroyo'), FLO = COSAS.filter(m => m.cosa === 'flores_del_campo'), ARB = COSAS.filter(m => m.cosa === 'arbol');
const enPatio = (x, y) => x > -205 && x < 262 && y > -196 && y < 172, deViaje = () => JUG.area === 'afuera' && (JUG.x < -290 || JUG.x > 340 || JUG.y < -290 || JUG.y > 540);
// (se juega en el patio; o, si anda por el campo, ahí donde anda)
const patio = (x, y) => enPatio(x, y) || (deViaje() && !(Math.abs(x) < 150 && y > 150 && y < 500));
const arboles3 = () => { const L = deViaje() ? COSAS.filter(m => m.cosa === 'arbol' && a(m) < 320) : ARB; return L.length ? L : ARB; }, tope = y => deViaje() ? JUG.y : Math.min(y, JUG.y);
const libre3 = (x, y) => patio(x, y) && COSAS.every(m => !m.huella || !enHuella(m, x, y, RADIO + 2)) && AGENTES.every(P => P.lejos || P.area !== 'afuera' || Math.hypot(P.x - x, P.y - y) > 16);
const ventana3 = () => MUEBLES_CASA.find(m => m.cosa === 'ventana' && m.lugar === 'pieza'), espejo3 = () => MUEBLES_CASA.find(m => m.cosa === 'espejo' && m.lugar === 'pieza');
// (delante de un mueble de la casa, mirándolo)
const adentro = m => { const s = junto3(m, JUG), w = CASA.enPlano(0, ...s.q); return { x: w[0], y: w[1], rumbo: s.rumbo, ref: m, adentro: true, q: s.q, piso: m.piso }; };
const junto = (c, L) => { const q = L.filter(([x, y]) => libre3(x, y)); return q.length ? q.sort((a, b) => Math.hypot(a[0] - JUG.x, a[1] - JUG.y) - Math.hypot(b[0] - JUG.x, b[1] - JUG.y))[0] : null; };
const conPeso = (L, d) => { const w = L.map(o => 1 / (25 + d(o))), r = Math.random() * w.reduce((a, b) => a + b, 0); let k = 0, s = w[0]; while (s < r && k < L.length - 1) s += w[++k]; return L[k]; };
const a = m => Math.hypot(m.en[0] - JUG.x, m.en[1] - JUG.y);
const SITIO = {
  aqui: () => ({ x: JUG.x, y: JUG.y, rumbo: null }),
  agua: (otro, pref, ge) => { if (/pies|salpicar|leer_en/.test(ge || '')) return { x: AG.en[0] - AG.rx - 1, y: AG.en[1] + 4, rumbo: 100, ref: AG };   // (sentada, en la punta: de lado, que se vean los pies en el agua)
    const l = Math.random() < .5 ? -1 : 1, k = (Math.random() * .5 + .05) * l; return { x: AG.en[0] + k * AG.rx, y: AG.en[1] + AG.ry * .9 + RADIO + 1, rumbo: 180 + (k < 0 ? -32 : 32), ref: AG }; },
  vertiente: () => ({ x: AG.en[0] + 214, y: AG.en[1] + 33, rumbo: 150, ref: AG }),
  arbol: (otro, pref) => { const T = arboles3(), m = pref?.cosa === 'arbol' ? pref : conPeso(T.length > 1 ? T.filter(q => q !== otro) : T, a), r = 8.4 + 4.6 * (m.k || 1), q = junto(m, [[m.en[0] - r, m.en[1] - 3], [m.en[0] + r, m.en[1] - 3]]) || [m.en[0], m.en[1] - r - 1];   // (r: al lado del tronco, según lo grueso)
    return { x: q[0], y: q[1], rumbo: rumboA({ x: q[0], y: q[1] }, { x: m.en[0], y: m.en[1] }), ref: m }; },
  flores: (otro, pref) => { const m = FLO.includes(pref) ? pref : conPeso(FLO.filter(q => q !== otro), a), l = Math.random() < .5 ? -1 : 1; return { x: m.en[0] + l * 11, y: m.en[1] + 9, rumbo: 180 - l * 25, ref: m }; },
  cerca: () => ({ x: AFUERA3.cerca[0], y: AFUERA3.cerca[1], rumbo: AFUERA3.cerca[2], ref: cosa('cerca') }),
  vaca: () => { const m = cosa('vaca'), s = delanteDe(m, JUG.x, Math.min(JUG.y, m.en[1] - 20)); return { x: s.p[0], y: s.p[1], rumbo: s.rumbo, ref: m }; },
  caballo: () => { const m = cosa('caballo'); if (CA.estado === 'enganchado' || CA.guia) return null; const s = delanteDe(m, JUG.x, JUG.y); return { x: s.p[0], y: s.p[1], rumbo: s.rumbo, ref: m }; },
  // (la rayuela, imaginada: donde haya una franja despejada, cerca; de lado a la cámara, para que se la vea avanzar)
  rayuela: () => { const L = Humano.RAYUELA.LARGO, cabe = (x, y, r) => { const s = Math.sin(r * Math.PI / 180), k = Math.cos(r * Math.PI / 180); for (let a = -4; a <= L + 6; a += 8) for (const l of [-11, 0, 11]) if (!libre3(x + a * s + l * k, y + a * k - l * s)) return false; return !arboles3().some(t => { const u = (t.en[0] - x) * s + (t.en[1] - y) * k; return u > -22 && u < L + 22 && t.en[1] < y && y - t.en[1] < 75 * (t.k || 1); }); };
    for (let i = 0; i < 90; i++) { const R = 30 + i * 2, x = JUG.x + (Math.random() - .5) * R, y = tope(70) + (Math.random() - .5) * R, r = giroV(aDe([92, 268]) + (Math.random() - .5) * 24); if (cabe(x, y, r)) return { x, y, rumbo: r, ref: { x, y } }; } return { x: -52, y: -5, rumbo: 100, ref: { x: -52, y: -5 } }; },
  huerta: () => ({ x: AFUERA3.huerta[0], y: AFUERA3.huerta[1], rumbo: AFUERA3.huerta[2], ref: cosa('huerta') }),
  gallinas: () => SITIO.claro(),
  claro: () => { for (let k = 0; k < 40; k++) { const x = JUG.x + (Math.random() - .5) * 220, y = tope(20) + (Math.random() - .5) * 160; if (libre3(x, y) && (y < 60 || deViaje()) && [[0, 24], [0, -24], [24, 0], [-24, 0]].every(([u, v]) => libre3(x + u, y + v))) return { x, y, rumbo: giroV(aDe([140, 165, 195, 220])), ref: null }; } return { x: -30, y: -70, rumbo: 190, ref: null }; },
  ventana: () => ventana3() && adentro(ventana3()), espejo: () => espejo3() && adentro(espejo3()) };
const como = f => comoSi(JUG, f), alza = (f) => como(() => dePie(f));
const m = {
  u: 1, nombre: () => JUG.av.nombre, quien: () => qDe(JUG), pos: () => ({ x: JUG.x, y: JUG.y }), v: () => JUG.v, afuera: () => JUG.area === 'afuera',
  puede: () => JUG.modo !== 'carro' && !CA.guia && !JUG.con && (qDe(JUG) === 'ana' || qDe(JUG) === 'diana'), sola: () => !JUG.vive && !CASITA, pausa: () => !!JUG.hablaCon || (V.mandada(qDe(JUG)) && !!JUG.orden),
  cargada: () => (JUG.lleva && JUG.lleva !== 'libro') || JUG.carga?.length > (JUG.utiles?.length || 0) ? 'mano' : JUG.utiles?.length ? 'utiles' : null, ordena: f => alza(() => conUtiles3(null, f)), preparar: () => GANCHO.manual(true),
  hay: s => s !== 'gata' && (s === 'ventana' || s === 'espejo' ? !!CASA && !!SITIO[s]() : !!SITIO[s] && !!SITIO[s]()), sitio: (s, otro, pref, ge) => como(() => SITIO[s]?.(otro, pref, ge) || null), libre: libre3,
  entorno: () => JUG.area !== 'afuera' ? [] : COSAS.filter(m => ['vaca', 'caballo', 'arbol', 'agua', 'nada', 'flores_del_campo'].includes(m.cosa) && aCosa(m, JUG.x, JUG.y) < 26).map(m => [{ nada: 'agua', flores_del_campo: 'flores' }[m.cosa] || m.cosa, m]),
  ir: (s, f) => alza(() => { yo.apura = false; if (s.adentro) return irPorLaCasa(s.piso, s.q, s.rumbo, f); if (Math.hypot(s.x - yo.x, s.y - yo.y) < 3) { yo.ir = { pts: [], rumbo: s.rumbo ?? yo.rumbo, luego: f }; return; } irAfuera(s.x, s.y, s.rumbo ?? undefined, f); }),
  irA: (x, y, f) => { if (JUG.modo !== 'libre') return alza(() => irAfuera(x, y, undefined, f)); como(() => { yo.apura = false; irAfuera(x, y, undefined, f); }); },
  manera: k => { JUG.manera = k || null; }, maneras: () => Object.entries(E.ESTILOS.caminar).filter(([, v]) => v.jugando).map(([k, v]) => [k, v.nombre]),
  corta: () => como(deja3), quieta: () => quieta3(JUG), haciendo: () => JUG.modo === 'gesto' ? JUG.g.nombre : JUG.modo === 'clip' ? JUG.clip.nombre : null, postura: () => JUG.modo === 'postura' || JUG.modo === 'gesto' ? JUG.postura || null : null,
  ponerPostura: p => como(() => { deja3(); if (p) hacia(p); else dePie(() => {}); }),
  gesto: (n, s, sigue = []) => como(() => { deja3(); const suelta = n === 'recoger' ? GE.paraEso(JUG.av, ...sigue) || 'flores' : null;   // (lo que recoge: lo que necesita para lo que sigue)
    const G = GE.GESTOS[n]; if (G.postura === 'apoyada') return dePie(() => apoyarse(s?.ref?.cosa === 'arbol' ? s.ref : arboles3().slice().sort((p, q) => a(p) - a(q))[0], n));
    const hace = () => { if (n === 'mirar_de_guata' || n === 'leer_de_guata') yo.rumbo = giroV(Math.random() < .5 ? 118 : 242); yo.sueltaGesto = suelta; hacerGesto(n); };
    if (yo.modo === 'libre' && (!s || !s.ref || Math.hypot(s.x - yo.x, s.y - yo.y) > 14) && G.postura !== 'boca_abajo') { yo.ir = { pts: [], rumbo: giroV(n === 'escribir_en_la_tierra' ? 180 : 150 + Math.random() * 60), luego: hace }; return; }   // (sin nada que mirar: hacia acá)
    if (yo.modo === 'postura' && yo.postura !== G.postura && G.postura !== 'de_pie') return dePie(hace); hace(); }),
  accion: n => alza(() => accion(n)), salta: () => { if (JUG.modo === 'libre') como(saltar); else if (JUG.modo === 'postura') alza(saltar); },
  lleva: () => JUG.lleva === 'libro', trae: f => alza(() => { const va = () => conLibro3(f); if (cosa('libro').donde === 'otra') return; if (yo.area !== 'afuera') return irAfuera(20, 125, 180, va); va(); }), suelta: f => alza(() => { dejarLibro(); yo.sigue = f; }),
  ocupada: () => !!JUG.g?.S?.enMedio?.(JUG.g.t), sucesos: () => { const L = JUG.g?.S?.sucesos?.splice(0) || []; const f = JUG.falla; JUG.falla = null; return [L, f]; },
  corona: si => { JUG.corona = si; }, mano: l => { const r = JUG.r; if (!r || JUG.modo !== 'gesto') return null; return r.mano[l]; }, decir: (t, p) => ui.decir('yo', t, p) };
const mariposas = Diversiones.Mariposas({ n: 8, rincones: [0, 0, 5], u: 1, norte: 1, flores: () => [...FLO.map(m => [m.en[0] + (Math.random() - .5) * 18, m.en[1] + (Math.random() - .5) * 10, 7]), [-185 + Math.random() * 20, -66, 9]] });
const DV = Diversiones.crear({ D: LENGUAJE, m, mariposas, barra: arriba });
const antes = GANCHO.manual, cuadro = GANCHO.cuadro; GANCHO.manual = solo => { if (solo !== true) DV.para(); antes(); }; GANCHO.cuadro = dt => { cuadro(dt); DV.cuadro(dt); };
GANCHO.mariposas = () => mariposas.L;
// (en su día, a jugar a su aire: vivos3d.js)
GANCHO.juega = si => { if (si) DV.aSuAire(); else if (DV.modo) { m.corta(); DV.para(); } }; GANCHO.juega.jugando = () => !!DV.modo;
GANCHO.juegos = (s, k, ref) => s === 'mariposa' ? ['seguir_mariposa', 'mariposa_en_el_dedo', 'volar_con_ella'].map(id => [`${LENGUAJE.diversiones[id].icono} ${LENGUAJE.diversiones[id].titulo.toLowerCase()}`, () => { m.preparar(); DV.una(id); }]) : DV.ops(s, k, ref);
// (los botones de abajo también la devuelven a quien juega)
abajo.addEventListener('click', e => { if (e.target.closest('button') && e.target.id !== 'bBuscar') DV.para(); }, true);
return Object.assign(DV, { m, libre3 }); })();
window.DIV = DIV;

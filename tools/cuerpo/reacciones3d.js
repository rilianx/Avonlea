/* LAS REACCIONES EN EL PLAYGROUND 3D: los cuerpos de jugar.html y vivos3d.js, para el motor (reacciones.js) */
'use strict';
const REA = (() => {
const enMano = P => P === JUG && !JUG.vive, mitad = P => POR_MITADES.test(P.orden?.verbo || '') || /recoger|dejar|tomar|poner|entregar|recibir|sombrero|dormir|servir|subir|bajar/.test(P.g?.nombre || '');
const ocioso = P => P.modo === 'libre' && !P.ir && !P.acercarse && !P.luego && !P.espera && !P.sigue && !P.medio && !P.con;
// (cae hacia atrás: ¿cabe, tendida?)
const cabe3 = (P, r) => [12, 24, 36].every(d => m.libre(P, P.x - Math.sin(r * Math.PI / 180) * d, P.y - Math.cos(r * Math.PI / 180) * d));
const m = {
  gente: () => CUERPOS.filter(P => !P.lejos && P.dibujo && (P === JUG || P.vive)), q: P => qQ(P) || '', nombre: P => P.av.nombre, mandada: enMano,
  puede: P => !acostada(P) && P.modo !== 'carro' && P.postura !== 'boca_abajo' && !(P === JUG && CA.guia), hablando: P => !!ui.boca(P === JUG ? 'yo' : P.q),
  suelta: P => !enMano(P) && P.modo !== 'trans' && !V.preso(qQ(P)) && !P.con && P.orden?.tipo !== 'charla' && !mitad(P) && JUG.llama?.Q !== P && !(P === JUG && GANCHO.juega?.jugando()),
  parada: P => ocioso(P) && P.v < 3 && P.orden?.tipo !== 'charla' && !(P === JUG && (dedo || teclas.size || ui.abierto() || JUG.llama || JUG.hablaCon || JUG.toque)), ocupada: P => P.modo !== 'libre',
  rumbo: P => P.rumbo, hacia: rumboA, rumboDe: (a, b) => rumboA({ x: a[0], y: a[1] }, { x: b[0], y: b[1] }), dista, pos: P => [P.x, P.y], alto: P => P.r ? P.r.cabeza[2] : 40,
  juntos: (P, Q) => mismaPieza(P, Q), pieza: P => P.area === 'afuera' ? 'afuera' : piezaEn(P)?.id || P.area, haciendo: P => P.modo === 'gesto' ? P.g.nombre : P.modo === 'clip' ? P.clip.nombre : null,
  va: P => P.v > 6 && (P.modo === 'libre' || P.clip?.anda) ? { x: P.x, y: P.y, rumbo: P.rumbo, v: P.v, corre: P.corre > .5, dest: P.ir?.pts.length ? P.ir.pts[P.ir.pts.length - 1] : null } : null,
  libre: (P, x, y) => { if (CUERPOS.some(Q => Q !== P && !Q.lejos && Q.area === P.area && Math.hypot(Q.x - x, Q.y - y) < 12)) return false; const pz = piezaEn(P); if (pz) return cabeEn(pz, ...CASA.delPlano(x, y));
    return P.area === 'afuera' && !CASA.dentro(...CASA.delPlano(x, y)) && !MAPA.enAgua(x, y, 12) && !COSAS.some(c => c.huella && Math.hypot(c.en[0] - x, c.en[1] - y) < 260 && enHuella(c, x, y, RADIO + 1)); },
  camina: (P, x, y, rumbo) => { P.apura = false; P.ir = { pts: [[x, y]], rumbo, luego(){} }; }, corre: (P, dx, dy) => { P.x += dx; P.y += dy; }, vuelve: (P, r, dt) => { P.rumbo = suaveA(P.rumbo, r, Math.min(1, dt * 6)); },
  retiene: P => V.retener(qQ(P)), libera: (P, sigue) => V.retener(qQ(P), false, !!sigue), deja: P => comoSi(P, deja3),
  alLado: (P, Q, f) => { P.apura = dista(P, Q) > 60; alLado(P, Q, f); }, gesto: (P, n) => { if (P.modo === 'libre' && !P.ir) comoSi(P, () => hacerGesto(n)); },
  caer: P => { if (P.modo !== 'libre' || P.con || !cabe3(P, P.rumbo)) return; const I = P.ir; P.ir = null; P.tras = I ? { I, o: P.orden } : null; P.desc = null; comoSi(P, () => accion('caerse')); }, caida: P => P.modo === 'clip' && /^caerse/.test(P.clip.nombre),
  // (se levantó: por donde iba, si nadie le pidió otra cosa)
  sigue: P => { const T = P.tras; P.tras = null; const igual = !!T && P.orden === T.o && (enMano(P) || V.orden(qQ(P)) === T.o) && ocioso(P); if (igual) { T.I.at = 0; T.I.dAnt = null; P.ir = T.I; } if (!enMano(P)) m.libera(P, igual); },
  decir: (P, t) => { if (P === JUG) ui.decir('yo', t); else if (seVe(P.q)) ui.decir(P.q, t); } };
const R = Reacciones.crear({ D: LENGUAJE, m }), cuadro = GANCHO.cuadro, boca = GANCHO.boca;
GANCHO.cuadro = dt => { cuadro(dt); R.cuadro(dt); };
GANCHO.boca = (P, p) => boca(P, p ? R.pose(P, p) : p);   // (al dibujar: la cabeza vuelta, encima de lo que esté haciendo)
GANCHO.oyen = (P, como) => { if (!P) return; if (como === 'grita') P.ruido = reloj + .6; R.dijo(P, como); };
// (caerse, pedido: hacia donde haya sitio; si no hay ninguno, no)
GANCHO.cae = () => { const r = [0, 30, -30, 60, -60, 90, -90, 120, -120, 150, -150, 180].map(d => (yo.rumbo + d + 360) % 360).find(r => cabe3(yo, r)); if (r == null) return ui.decir('yo', 'Aquí no hay sitio para caerse.'); yo.rumbo = r; accion('caerse'); };
// (gritar, pedido: la voz, el gesto, y los que están cerca lo oyen)
GANCHO.grita = () => { const L = LENGUAJE.sucesos.grita.dice; ui.decir('yo', L[Math.floor(Math.random() * L.length)], false, [[0, 'grita']]); if (GE.GESTOS.linea_alzar_la_voz) hacerGesto('linea_alzar_la_voz'); GANCHO.oyen(JUG, 'grita'); };
return Object.assign(R, { m }); })();
window.REA = REA;

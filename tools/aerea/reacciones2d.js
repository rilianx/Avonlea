/* LAS REACCIONES EN EL PLAYGROUND 2D: los cuerpos de jugar.js y vivos.js, para el mismo motor del 3D (../cuerpo/reacciones.js).
   (el motor cuenta la «y» hacia el fondo; aquí, hacia abajo: por eso va y vuelve con el signo cambiado) */
'use strict';
const REA = (() => {
const mia = P => P === YO, mitad = P => POR_MITADES.test(P.orden?.verbo || '') || /recoger|dejar|tomar|poner|entregar|recibir|sombrero|dormir|servir|subir|bajar/.test(P.g?.nombre || '');
const atada = P => P.con || P.la || ayudando(P) || guiaDe(P) || P.enUtil || P.g?.par, ociosa = P => !P.post && !P.trans && !P.g && !P.clip && !P.cola.length && !P.luego && !atada(P);
// (cae hacia atrás: ¿cabe, tendida?)
const cabe2 = (P, r) => [12, 24, 34].every(d => m.libre(P, P.x - Math.sin(r * RADg) * d, -P.y - Math.cos(r * RADg) * d));
const m = {
  gente: () => GENTE.filter(P => !P.lejos && P.carro == null), q: P => qQ(P) || P.q, nombre: P => P.av.nombre, mandada: mia, puede: P => !duerme(P) && !/acostada|boca_abajo/.test(P.post || '') && !ayudando(P), hablando: P => !!ui.boca(P.q || qQ(P)),
  suelta: P => !mia(P) && !P.trans && !(P.vive && V.preso(P.q)) && P.orden?.tipo !== 'charla' && !mitad(P) && !atada(P), parada: P => ociosa(P) && P.orden?.tipo !== 'charla' && !(mia(P) && (teclas.size || ui.abierto() || P.hablaCon)), ocupada: P => !!(P.g || P.clip || P.post || P.trans),
  rumbo: P => P.ang, hacia: angA, rumboDe: (a, b) => (Math.atan2(b[0] - a[0], b[1] - a[1]) * 180 / Math.PI + 360) % 360, dista: distA, pos: P => [P.x, -P.y], alto: P => m.caida(P) ? 8 : P.post === 'sentada_suelo' ? 24 : P.av.alto || 44,
  juntos: (P, Q) => P.pieza === Q.pieza, pieza: P => P.pieza, haciendo: P => P.clip?.nombre || P.g?.nombre || null,
  va: P => { if (!P.mov || P.g || P.clip || atada(P)) return null; const w = P.cola[P.cola.length - 1]; return { x: P.x, y: -P.y, rumbo: P.ang, v: P.corre ? 60 : 30, corre: P.corre, dest: w ? [w.x, -w.y] : null }; },
  libre: (P, x, y) => libre(P.pieza, x, -y) && !(P.pieza === 'afuera' && enAgua(x, -y, 8)) && !GENTE.some(Q => Q !== P && !Q.lejos && Q.pieza === P.pieza && Math.hypot(Q.x - x, Q.y + y) < 12),
  camina: (P, x, y, r) => { P.apura = false; ir(P, x, -y, () => { P.ang = r; }); }, corre: (P, dx, dy) => { if (libre(P.pieza, P.x + dx, P.y - dy)) { P.x += dx; P.y -= dy; } }, vuelve: (P, r, dt) => { P.ang = giroA(P.ang, r, 320 * dt); },
  retiene: P => { if (P.vive) V.retener(P.q); }, libera: (P, sigue) => { if (P.vive) V.retener(P.q, false, !!sigue); }, deja: P => { sueltaSitio(P); cortar(P); },
  alLado: (P, Q, f) => { const l = P.x < Q.x ? -1 : 1, s = [[26, 0], [-26, 0], [0, 20], [22, 14], [-22, 14]].map(([a, b]) => [Q.x + l * a, Q.y + b]).find(s => libre(P.pieza, ...s)) || libreCerca(Q.pieza, Q.x + l * 26, Q.y + 6), va = () => { P.apura = distA(P, Q) > 60; ir(P, s[0], s[1], () => { P.ang = angA(P, Q); f(); }); }; P.pieza === Q.pieza ? va() : irAPieza(P, Q.pieza, va); },
  gesto: (P, n) => { if (!P.post && !P.cola.length) gesto(P, n); }, caida: P => !!P.clip && /^caerse/.test(P.clip.nombre),
  caer: P => { if (P.post || P.trans || P.g || atada(P) || !cabe2(P, P.ang)) return; P.tras = P.cola.length ? { cola: P.cola, luego: P.luego, corre: P.corre, o: P.orden } : null; P.luego = null; P.desc = null; P.mov = false; accion(P, 'caerse'); },
  // (se levantó: por donde iba, si nadie le pidió otra cosa)
  sigue: P => { const T = P.tras; P.tras = null; const igual = !!T && P.orden === T.o && (!P.vive || V.orden(P.q) === T.o) && ociosa(P); if (igual) { P.cola = T.cola; P.luego = T.luego; P.corre = T.corre; } if (!mia(P)) m.libera(P, igual); },
  decir: (P, t) => { const q = P.q || qQ(P); if (seVe(q)) ui.decir(q, t); } };
const R = Reacciones.crear({ D: LENGUAJE, m }), cuadro = GANCHO.cuadro, boca = window.BOCA, PASO_F = 10;
GANCHO.cuadro = dt => { cuadro(dt); R.cuadro(dt); };
// (cada pose es una foto que se guarda: la mirada, de a diez grados, y su clave)
window.BOCA = (P, p) => { const r = R.pose(P, p, PASO_F); let k = ''; if (r !== p) { Object.assign(p, r); k = `👀${p.cabeza}/${p.girar || 0}/${p.inclinar || 0}/${p.cara || ''}/${P.rea.salto != null ? p.brazos : ''}`; } return k + boca(P, p); };
GANCHO.oyen = (P, como) => { if (!P) return; if (como === 'grita') P.ruido = reloj + .6; R.dijo(P, como); };
GANCHO.cae = () => { const r = [0, 45, -45, 90, -90, 135, -135, 180].map(d => (YO.ang + d + 360) % 360).find(r => cabe2(YO, r)); if (r == null) return ui.decir(YO.q, 'Aquí no hay sitio para caerse.'); YO.ang = r; accion(YO, 'caerse'); };
GANCHO.grita = () => { const L = LENGUAJE.sucesos.grita.dice; ui.decir(YO.q, L[Math.floor(Math.random() * L.length)], false, [[0, 'grita']]); gesto(YO, 'linea_alzar_la_voz'); GANCHO.oyen(YO, 'grita'); };
return Object.assign(R, { m }); })();
window.REA = REA;

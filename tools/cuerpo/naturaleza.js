/* LA NATURALEZA (los dos playgrounds): lo que cae de los árboles, la nieve, los pájaros, y cómo están las copas según el mes. Qué pasa en
   cada mes lo dice el lenguaje (docs/lenguaje/vidas/naturaleza.ts → LENGUAJE.naturaleza); aquí, cómo se mueve y cómo se dibuja.
   Naturaleza.crear({ N, u, norte, hora, arboles, posaderos, gente, libre }) → {
     vestir(mes, dia)   qué mes es: las copas, el suelo, lo que cae, si hoy nieva
     cuadro(dt, foco)   todo se mueve, cerca de foco ({ x, y })
     sueltas()          lo que está en el aire o parado: [{ en, ob }], para D.mueble
     enElSuelo(arbol)   lo que ya cayó debajo de un árbol: [x, y, giro, color, tamaño]
     copos()            los copos de nieve: [x, y, z, tamaño] }
   u: cuántos px del mapa mide una unidad del 3D; norte: hacia dónde crece y (1, o -1 en el 2D). Las alturas, siempre en unidades del 3D.
   Y enseña a D.mueble las cosas nuevas: 'ave', 'caida' (un pétalo, una hoja), 'nota' (la que canta), 'soga', y el árbol y el arbusto de cada estación */
'use strict';
const Naturaleza = (() => {
const TAU = Math.PI * 2, RAD = Math.PI / 180, hyp = Math.hypot, lim = (a, v, b) => Math.max(a, Math.min(b, v)), giroDe = (a, b) => ((b - a + 540) % 360) - 180;
const azarDe = n => { let a = n >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const PETALOS = { en_flor: ['#fbe9ec', '#f4c9d3', '#fff6f4'], manzano: ['#fffaf4', '#fbe4e6', '#ffffff'] };
const OTOÑO = [['#c96a2c', '#e39a45', '#f2c078'], ['#b8482e', '#d8703f', '#eea06a'], ['#c99a2c', '#e2bd4b', '#f2da85'], ['#a8582a', '#cf8a3c', '#ecb866']], VERDES = [['#4f8545', '#6ea353', '#a5cb7d']];
const deOtoño = giro => OTOÑO[Math.floor(((giro || 0) % 360 + 360) % 360 / 90) % 4];   // (cada árbol, de su color: según su giro, que es fijo)
/* LAS AVES: L, el largo; ala, cuánto abre (en largos); los colores del lomo, el pecho, la cabeza, la cola y el pico */
const AVES = {
  petirrojo: { L: 9, ala: .72, lomo: '#6a5a4c', pecho: '#d9683a', cabeza: '#40362f', cola: '#453a32', pico: '#e8b548', aletea: 26, v: 135 },
  gorrion: { L: 6.6, ala: .68, lomo: '#98714a', pecho: '#eadfca', cabeza: '#85593a', cola: '#6f5036', pico: '#5b5048', raya: '#5d4128', aletea: 32, v: 125 },
  azulejo: { L: 10.5, ala: .75, lomo: '#4d86c4', pecho: '#eceef0', cabeza: '#4a80bd', cola: '#3d70ad', pico: '#2e2f36', cresta: true, collar: '#26303f', raya: '#f4f7fa', aletea: 20, v: 130 },
  carbonero: { L: 5.8, ala: .66, lomo: '#8f8f8c', pecho: '#f1e7d3', cabeza: '#2b2a2b', cola: '#5f6164', pico: '#2b2a2b', mejilla: '#fbfaf6', aletea: 34, v: 115 },
  cuervo: { L: 14, ala: .95, lomo: '#33343f', pecho: '#2a2b34', cabeza: '#2a2b34', cola: '#23242c', pico: '#1d1d22', aletea: 11, v: 120 },
  golondrina: { L: 7, ala: 1.05, lomo: '#2f5288', pecho: '#efcfa6', cabeza: '#2a4a7c', cola: '#223c66', pico: '#2a2a30', horquilla: true, aletea: 22, v: 150 },
  gaviota: { L: 17, ala: 1.35, lomo: '#c3ccd3', pecho: '#fdfdfb', cabeza: '#fdfdfb', cola: '#f4f5f4', pico: '#e8b13c', puntas: '#3a3d44', aletea: 5, v: 62 },
  ganso: { L: 23, ala: 1.05, lomo: '#84705a', pecho: '#d9cdb8', cabeza: '#2b2a2b', cola: '#3a342e', pico: '#26241f', mejilla: '#fbfaf6', cuello: true, aletea: 8, v: 118 } };

function crear({ N, u = 1, norte = 1, hora = () => 12, arboles, posaderos = () => [], gente = () => [], libre = () => true }){
  const R = azarDe(71993), rnd = (a, b) => a + R() * (b - a), uno = L => L[Math.floor(R() * L.length)];
  let M = null, mes = null, dia = 1, hoyNieva = false, t = 0, cerca = [], foco = { x: 0, y: 0 }, tMira = 0;
  const viento = { v: .2, racha: 0, sigue: 9, va: 70 }, CAIDAS = [], NOTAS = [], COPOS = [], BANDADAS = [], SUELO = new Map(); let AIRE = [], sucesos = [];
  const TOPE = 110, ALREDEDOR = 300;
  function vestir(m, d){ if (m === mes && d === dia) return false; const cambia = m !== mes; mes = m; dia = d; M = N.meses[m]; hoyNieva = !!M.nieva && azarDe(d * 7919 + 13)() < M.nieva;
    if (cambia) { SUELO.clear(); CAIDAS.length = 0; AIRE = []; BANDADAS.length = 0; poblar(); for (let i = 0; i < 60; i++) { mirar(); soltar(.1, 1, true); } } return cambia; }
  const dist = (a, b) => hyp(a.x - b.x, a.y - b.y) / u;
  const mirar = () => { cerca = arboles().filter(a => M.cae[a.tipo] && dist(a, foco) < ALREDEDOR); };

  // ---------------------------------------------------------------- lo que cae: con el viento de siempre, de a uno; con una racha, muchos juntos
  function soltar(dt, fuerza, yaCayendo){
    for (const a of cerca) { const C = M.cae[a.tipo]; if (CAIDAS.length >= TOPE) return; if (R() > C.por_minuto / 60 * a.k / 1.4 * fuerza * dt) continue;
      const w = rnd(0, TAU), r = Math.sqrt(R()) * 25 * a.k, z = rnd(44, 74) * a.k, hoja = C.que === 'hoja', col = hoja ? (M.copa[a.tipo] === 'verde' || M.copa[a.tipo] === 'fruta' ? R() < .6 ? VERDES[0] : OTOÑO[2] : deOtoño(a.giro)) : PETALOS[a.tipo] || PETALOS.en_flor;
      CAIDAS.push({ que: C.que, x: a.x + Math.cos(w) * r * u, y: a.y + Math.sin(w) * r * u, z: yaCayendo ? rnd(2, z) : z, col: uno(col), f: rnd(0, 9), w: rnd(.7, 1.3), giro: rnd(0, 360), t: 0, cae: hoja ? rnd(15, 23) : rnd(11, 16), k: hoja ? rnd(.85, 1.35) : rnd(.8, 1.15), en: false, queda: rnd(14, 34) }); } }
  function caen(dt){
    const g = viento.va * RAD, [vx, vy] = [Math.sin(g), Math.cos(g) * norte], G = gente();
    for (let i = CAIDAS.length - 1; i >= 0; i--) { const q = CAIDAS[i]; q.t += dt;
      if (q.pelo) { const P = q.pelo; if ((q.queda -= dt) < 0 || P.va()) { q.pelo = null; q.z = Math.max(1, q.z); q.queda = 10; } else { const c = P.en(); q.x = c.x + q.dx; q.y = c.y + q.dy; q.z = c.z; continue; } }   // (le quedó en el pelo: la lleva puesta un rato)
      if (q.en) { if ((q.queda -= dt) < 0) CAIDAS.splice(i, 1); continue; }
      // (una hoja se mece de lado a lado: baja frenando en cada vaivén; un pétalo revolotea)
      const hoja = q.que === 'hoja', s = Math.sin(q.t * (hoja ? 2.1 : 3.3) * q.w + q.f), c = Math.cos(q.t * (hoja ? 2.1 : 3.3) * q.w + q.f), l = (hoja ? 15 : 8) * c, v = 34 * viento.v * (.5 + Math.min(1, q.z / 40));
      q.x += (vx * v + vy * norte * l) * u * dt; q.y += (vy * v - vx * norte * l) * u * dt; q.z -= q.cae * (hoja ? .45 + .9 * (1 - Math.abs(s)) : .75 + .4 * (1 - Math.abs(s))) * dt; q.giro += (hoja ? 70 * c : 160 * s) * dt; q.ladea = s;
      for (const P of G) if (!q.probo && P.quieta && q.z < P.alto + 1 && q.z > P.alto - 5 && dist(P, q) < 7) { q.probo = true; if (R() < .6 && !CAIDAS.some(o => o.pelo?.q === P.q)) { q.pelo = P; q.dx = (q.x - P.x) * .3; q.dy = (q.y - P.y) * .3; q.queda = rnd(7, 14); sucesos.push(['pelo', q.que, P.q]); } }
      if (q.z <= 0) { q.z = 0; q.en = true; q.ladea = 0; } } }
  const sopla = () => M.viento ?? .4;   // (cuánto viento trae el mes: docs/lenguaje/vidas/naturaleza.ts)
  function vientos(dt){ viento.sigue -= dt; if (viento.racha > 0) { viento.racha -= dt; viento.v += (.7 + .75 * sopla() - viento.v) * Math.min(1, dt * 1.5); } else viento.v += (.4 * sopla() + .1 * Math.sin(t * .3) - viento.v) * Math.min(1, dt * .8); if (norte === 1 && typeof Dibujo !== 'undefined') Object.assign(Dibujo.viento, { v: Math.max(0, viento.v), va: viento.va });   // (y con él, las copas, el pelo y las faldas: dibujo.js)
   
    if (viento.sigue < 0) { viento.racha = rnd(2.2, 4.5); viento.sigue = rnd(16, 34) * 1.4 / (1 + sopla()); viento.va += rnd(-35, 35); if (cerca.some(a => dist(a, foco) < 130)) sucesos.push(['racha', cerca.length && M.cae[cerca[0].tipo].que]); } }
  // (lo que ya cayó, debajo de cada árbol: siempre lo mismo, más junto hacia el tronco)
  function enElSuelo(a){ let L = SUELO.get(a.id); if (L) return L; const C = M?.cae[a.tipo]; L = []; if (C) { const r = azarDe(Math.imul(a.id + 1, 2654435761)), hoja = C.que === 'hoja', cols = hoja ? (M.copa[a.tipo] === 'verde' || M.copa[a.tipo] === 'fruta' ? OTOÑO[2] : deOtoño(a.giro)) : PETALOS[a.tipo] || PETALOS.en_flor;
      for (let i = 0, n = Math.round(C.en_el_suelo * a.k); i < n; i++) { const w = r() * TAU, d = (5 + Math.sqrt(r()) * 38) * a.k; L.push([a.x + Math.cos(w) * d * u, a.y + Math.sin(w) * d * u, r() * 180, cols[Math.floor(r() * cols.length)], (hoja ? 1.5 : 1) * (.8 + r() * .5)]); } }
    SUELO.set(a.id, L); return L; }
  // ---------------------------------------------------------------- la nieve: los copos de alrededor de quien se mira (el que se sale por un lado entra por el otro)
  const ALTO = 190; let ANCHO = 420, LARGO = 420;   // (caja: lo que se ve)
  const caja = (a, l = a) => { ANCHO = lim(420, a, 1500); LARGO = lim(420, l, 1500); };
  function nevar(dt){ if (!hoyNieva) { COPOS.length = 0; return; } const n = Math.min(900, Math.round(260 * ANCHO * LARGO / 176400)); if (COPOS.length > n) COPOS.length = n; while (COPOS.length < n) COPOS.push([foco.x + rnd(-.5, .5) * ANCHO * u, foco.y + rnd(-.5, .5) * LARGO * u, rnd(0, ALTO), rnd(.8, 1.7), rnd(0, 9)]);
    const g = viento.va * RAD, W = ANCHO * u, H = LARGO * u; for (const c of COPOS) { c[4] += dt; c[0] += (Math.sin(g) * 26 * viento.v + 5 * Math.sin(c[4] * 1.3)) * u * dt; c[1] += (Math.cos(g) * norte * 26 * viento.v + 4 * Math.cos(c[4])) * u * dt; c[2] -= (15 + 6 * c[3]) * dt; if (c[2] < 0) c[2] += ALTO;
      c[0] = foco.x + ((c[0] - foco.x + W / 2) % W + W) % W - W / 2; c[1] = foco.y + ((c[1] - foco.y + H / 2) % H + H) % H - H / 2; } }

  // ---------------------------------------------------------------- los pájaros
  const hayAve = e => { const A = N.aves[e]; return A.meses === 'todos' || A.meses.includes(mes); }, despierta = e => { const [a, b] = N.aves[e].horas, h = hora(); return h >= a && h < b; };
  function poblar(){ for (const e of Object.keys(N.aves)) if (hayAve(e) && N.aves[e].anda !== 'de_paso') for (let i = 0; i < N.aves[e].cuantos; i++) AIRE.push({ e, i, anda: N.aves[e].anda, x: foco.x, y: foco.y, z: 0, va: rnd(0, 360), est: null, t: 0, ala: 0, pico: 0, f: rnd(0, 9), cabeza: 0, oculto: true }); }
  const RUMBO = (dx, dy) => (Math.atan2(dx, dy * norte) / RAD + 360) % 360, alLado = (b, g, d) => [b.x + Math.sin(g * RAD) * d * u, b.y + Math.cos(g * RAD) * d * norte * u];
  // (un lugar en el pasto, cerca de quien se mira pero no encima; o dónde posarse: la cerca, la copa de un árbol, el techo)
  const enElPasto = (b, lejosDe) => { for (let i = 0; i < 14; i++) { const w = R() * TAU, d = rnd(45, 165) * u, x = foco.x + Math.cos(w) * d, y = foco.y + Math.sin(w) * d; if (!libre(x, y) || lejosDe.some(P => dist(P, { x, y }) < 60)) continue; return { x, y, z: 0 }; } return null; };
  const enLoAlto = (b, lejosDe) => { const L = posaderos(foco.x, foco.y, 260 * u).filter(p => !lejosDe.some(P => dist(P, p) < 55) && !AIRE.some(o => o !== b && (o.meta || o).x === p.x && (o.meta || o).y === p.y)); if (!L.length) return null; const c = L.filter(p => dist(p, b) < 170); return { ...uno(c.length ? c : L) }; };
  function vuela(b, meta){ if (!meta) return; const d = hyp(meta.x - b.x, meta.y - b.y) / u; b.de = { x: b.x, y: b.y, z: b.z }; b.meta = meta; b.est = 'vuela'; b.t = 0; b.dura = Math.max(.7, hyp(d, meta.z - b.z) / AVES[b.e].v + .35); b.arco = 7 + Math.min(40, d * .22); b.pico = 0; b.salto = null; b.ancla = null; }
  function llega(b){ Object.assign(b, { x: b.meta.x, y: b.meta.y, z: b.meta.z, ancla: b.meta.ancla || null, est: b.meta.z > 2 ? 'posada' : 'suelo', meta: null, ala: 0, t: 0, dura: 0 }); b.dura = b.est === 'posada' ? rnd(5, 15) : rnd(7, 20); b.hace = rnd(.4, 1.2); }
  function pajarito(b, dt, G){ b.f += dt;
    const lejos = dist(b, foco); if (!despierta(b.e)) { if (b.oculto) return; if (b.duerme && b.est !== 'vuela') { b.oculto = true; return; } if (b.est !== 'vuela') { b.duerme = true; const m = enLoAlto(b, []); if (m) vuela(b, m); else b.oculto = true; } } else b.duerme = false;
    if (b.oculto || lejos > 420) { if (!despierta(b.e)) { b.oculto = true; return; }   // (entra volando, desde donde no se ve)
      const w = R() * 360, [x, y] = alLado(foco, w, 300), m = (R() < .5 ? enElPasto(b, G) : null) || enLoAlto(b, G) || enElPasto(b, G); if (!m) return; Object.assign(b, { x, y, z: 60, oculto: false }); vuela(b, m); if (!b.nació) { b.nació = true; if (R() < .7) { b.x = m.x; b.y = m.y; b.z = m.z; llega(b); b.t = rnd(0, 6); } } return; }
    if (b.est === 'vuela') { b.t += dt; const k = lim(0, b.t / b.dura, 1), e = k * k * (3 - 2 * k) * .55 + k * .45, m = b.meta, x = b.de.x + (m.x - b.de.x) * e, y = b.de.y + (m.y - b.de.y) * e; if (hyp(x - b.x, y - b.y) > 1e-4) b.va += giroDe(b.va, RUMBO(x - b.x, y - b.y)) * Math.min(1, dt * 14); b.x = x; b.y = y; b.z = b.de.z + (m.z - b.de.z) * e + b.arco * Math.sin(Math.PI * k);
      const A = AVES[b.e], plana = b.e !== 'cuervo' && Math.sin(b.f * 7) > .55 && k > .15 && k < .8; b.ala = plana ? -.15 : Math.sin(b.f * A.aletea); b.vuela = Math.min(1, k * 8, (1 - k) * 6 + .15); if (k >= 1) llega(b); return; }
    // (alguien se acerca: se van; más lejos si viene rápido, y el que se asusta se lleva a los que están cerca)
    if (b.z < 60) for (const P of G) { const r = P.ruido ? 170 : P.v > 30 ? 62 : P.v > 4 ? 36 : 17; if (dist(P, b) < r) { const m = enLoAlto(b, G) || enElPasto(b, G); if (m) { vuela(b, m); b.dura *= .8; for (const o of AIRE) if (o !== b && o.anda === 'a_saltos' && !o.oculto && o.est !== 'vuela' && dist(o, b) < 34) { const n = enLoAlto(o, G); if (n) { vuela(o, n); o.dura *= rnd(.85, 1); } } return; } } }
    b.t += dt; b.hace -= dt; b.cabeza += ((b.mira || 0) - b.cabeza) * Math.min(1, dt * 18);   // (la cabeza se mueve de golpe, como los pájaros)
    if (b.salto) { const S = b.salto; S.t += dt; const k = Math.min(1, S.t / .2); b.x = S.x + (S.a[0] - S.x) * k; b.y = S.y + (S.a[1] - S.y) * k; b.z = 1.9 * Math.sin(Math.PI * k) * (b.e === 'cuervo' ? .5 : 1); if (k >= 1) { b.z = 0; b.salto = null; b.hace = --b.brincos > 0 ? .08 : rnd(.3, 1.3); } return; }
    if (b.picotea > 0) { b.picotea -= dt; b.pico = Math.max(0, Math.sin(b.picotea * 13)); if (b.picotea <= 0) { b.pico = 0; b.hace = rnd(.2, .9); } return; }
    if (b.t > b.dura) return vuela(b, (b.est === 'suelo' ? R() < .75 : R() < .3) ? enLoAlto(b, G) : enElPasto(b, G) || enLoAlto(b, G));
    if (b.hace > 0) return; const q = R();
    if (b.est === 'posada') { b.mira = rnd(-70, 70); if (q < .25) b.va = (b.va + rnd(-80, 80) + 360) % 360; if (N.aves[b.e].canta && q > (hora() < 9 ? .45 : .72)) { b.canta = 1.6; b.mira = 0; for (let i = 0; i < 3; i++) NOTAS.push({ x: b.x, y: b.y, z: b.z + AVES[b.e].L * .8, t: -i * .42, l: rnd(-3, 3), i }); } b.hace = rnd(.5, 2); return; }
    if (q < .45) { b.va = (b.va + rnd(-55, 55) + 360) % 360; b.brincos = 1 + Math.floor(R() * 4); const a = alLado(b, b.va, AVES[b.e].L * .75); if (!libre(...a)) { b.va = (b.va + 150) % 360; b.hace = .2; return; } b.mira = 0; b.salto = { t: 0, x: b.x, y: b.y, a }; }
    else if (q < .8) { b.picotea = rnd(.5, 1.4); b.mira = 0; } else { b.mira = rnd(-75, 75); b.hace = rnd(.4, 1.5); } }
  // (las golondrinas, a ras del campo y arriba de golpe; la gaviota, muy alto, casi sin mover las alas)
  function volador(b, dt){ b.f += dt; if (!despierta(b.e)) { b.oculto = true; return; } const A = AVES[b.e], alta = b.e === 'gaviota', lejos = dist(b, foco); if (b.oculto || lejos > 480) { [b.x, b.y] = alLado(foco, R() * 360, 240); b.z = alta ? 150 : 40; b.va = RUMBO(foco.x - b.x, foco.y - b.y); b.oculto = false; }
    const vuelve = lejos > (alta ? 190 : 150) ? lim(-1, giroDe(b.va, RUMBO(foco.x - b.x, foco.y - b.y)) / 60, 1) : 0, gira = alta ? 14 + 10 * Math.sin(b.f * .21 + b.i) + vuelve * 30 : 75 * Math.sin(b.f * .8 + b.i * 2.1) + 60 * Math.sin(b.f * 2.3 + b.i) + vuelve * 150;
    b.va = (b.va + gira * dt + 360) % 360; b.ladea = lim(-1, gira / (alta ? 40 : 130), 1); [b.x, b.y] = alLado(b, b.va, A.v * dt); const z = alta ? 150 + 16 * Math.sin(b.f * .3) : 34 + 25 * Math.sin(b.f * .55 + b.i * 2) + 9 * Math.sin(b.f * 1.7); b.z += (z - b.z) * Math.min(1, dt * 2);
    b.vuela = 1; b.est = 'aire'; b.ala = Math.sin(b.f * (alta ? .35 : .9) + b.i) > (alta ? .75 : -.1) ? Math.sin(b.f * A.aletea) : .12; }
  // (los gansos: una V que cruza el cielo; en otoño hacia el sur, en primavera hacia el norte)
  let pasan = 14;
  function dePaso(dt){ for (const e of Object.keys(N.aves)) if (N.aves[e].anda === 'de_paso' && hayAve(e) && despierta(e) && !BANDADAS.length && (pasan -= dt) < 0) { pasan = rnd(45, 90); const va = (mes === 'abril' ? 0 : 180) + rnd(-28, 28), [x, y] = alLado(foco, va + 180, 520), [x1, y1] = alLado({ x, y }, va + 90, rnd(-60, 60)); BANDADAS.push({ e, va, x: x1, y: y1, t: 0, n: N.aves[e].cuantos }); sucesos.push(['gansos']); }
    for (let i = BANDADAS.length - 1; i >= 0; i--) { const B = BANDADAS[i]; B.t += dt; [B.x, B.y] = alLado(B, B.va, AVES[B.e].v * dt); if (B.t * AVES[B.e].v > 1080) BANDADAS.splice(i, 1); } }
  const gansos = () => BANDADAS.flatMap(B => Array.from({ length: B.n }, (_, i) => { const f = Math.ceil(i / 2), l = i % 2 ? 1 : -1, [x, y] = alLado(B, B.va + 180, f * 24), [a, b] = alLado({ x, y }, B.va + 90, l * f * 21); return { e: B.e, x: a, y: b, z: 118 + 3 * Math.sin(B.t * 1.3 + i), va: B.va, vuela: 1, ala: Math.sin(B.t * AVES[B.e].aletea * .8 - f * .7), cabeza: 0, pico: 0, est: 'aire' }; }));

  function cuadro(dt, f){ if (!M || !f) return; foco = { x: f.x, y: f.y }; t += dt; if ((tMira -= dt) < 0) { tMira = .8; mirar(); } vientos(dt); soltar(dt, .7 + 6 * Math.max(0, viento.v - .3)); caen(dt); nevar(dt);
    const G = gente(); for (const b of AIRE) if (b.anda === 'a_saltos') pajarito(b, dt, G); else volador(b, dt); dePaso(dt); for (let i = NOTAS.length - 1; i >= 0; i--) if ((NOTAS[i].t += dt) > 1.5) NOTAS.splice(i, 1); }
  const visibles = () => [...AIRE.filter(b => !b.oculto), ...gansos()];
  function sueltas(){ const L = []; for (const q of CAIDAS) L.push({ en: [q.x, q.y, q.z], enPelo: !!q.pelo, ob: { cosa: 'caida', que: q.que, col: q.col, giro: q.giro, ladea: q.ladea || 0, k: q.k, ve: q.pelo ? 1 : q.en ? Math.min(1, q.queda / 3) : Math.min(1, q.t * 3) } });
    for (const b of visibles()) L.push({ en: [b.x, b.y, b.z], ref: b, ancla: b.ancla, ob: { cosa: 'ave', e: b.e, va: b.va, ala: b.ala, vuela: b.est === 'vuela' || b.est === 'aire' ? b.vuela : 0, pico: b.pico, mira: b.cabeza, ladea: b.ladea || 0, alto: b.z, canta: b.canta > 0 } });
    for (const n of NOTAS) if (n.t > 0) L.push({ en: [n.x, n.y, n.z + n.t * 9], ob: { cosa: 'nota', t: n.t, l: n.l, i: n.i } }); return L; }
  return { vestir, caja, cuadro, sueltas, enElSuelo, copos: () => COPOS, aves: () => AIRE.filter(b => !b.oculto && b.anda === 'a_saltos'), todas: visibles, caidas: CAIDAS, viento, sucesos: () => { const s = sucesos; sucesos = []; return s; }, copa: a => M?.copa[a] || null, get mes(){ return mes; }, get M(){ return M; }, get nieva(){ return hoyNieva; }, ave: b => N.aves[b.e] }; }

// ================================================================ cómo se dibuja
/* LA ESTACIÓN PUESTA (Naturaleza.ropa = { copa: { en_flor, manzano, roble }, suelo }): los árboles y los arbustos se dibujan así; sin ella, como siempre */
let ROPA = null;
const casco = P => { const p = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), m = L => { const h = []; for (const q of L) { while (h.length > 1 && cr(h[h.length - 2], h[h.length - 1], q) <= 0) h.pop(); h.push(q); } h.pop(); return h; }; return [...m(p), ...m(p.reverse())]; };
if (typeof window !== 'undefined' && window.Dibujo) { const D = window.Dibujo, mueble = D.mueble, { blob, ell, linea } = D;
  const pluma = (c, o, en) => { const L = []; mueble(c, { cosa: 'lápiz', en }, o, L); return L[0]?.f || (() => {}); };   // (el lápiz, al grueso que toca)
  const redondo = (P, q, r, n = 9) => { const [x, y] = P(q); return Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * TAU) * r, y + Math.sin(i / n * TAU) * r]); };

  function ave(c, ob, w, P, s){
    const A = AVES[ob.e], L = A.L, g = ob.va * RAD, f = [Math.sin(g), Math.cos(g)], d = [Math.cos(g), -Math.sin(g)], vu = ob.vuela || 0, H = q => E.hondura(q), n = L * s;
    const inc = (vu * -34 + (1 - vu) * ob.pico * -62) * RAD, C = Math.cos(inc), S = Math.sin(inc), LA = (ob.ladea || 0) * .5;
    const pt = (a, b, z) => { const z0 = .3, h = z - z0, x = a * C - h * S, y = z0 + a * S + h * C; return [w[0] + (f[0] * x + d[0] * b) * L, w[1] + (f[1] * x + d[1] * b) * L, w[2] + (y - b * LA + (vu ? -.3 * vu : 0)) * L]; };
    const Q = (a, b, z) => P(pt(a, b, z)), mi = (ob.mira || 0) * RAD * (1 - vu), cu = A.cuello ? .34 * (.4 + .6 * vu) : 0, hc = [.27 + cu, 0, .67 + (A.cuello ? .3 * (1 - vu) - .02 * vu : -.06 * vu)], cab = (a, b, z) => [hc[0] + a * Math.cos(mi) - b * Math.sin(mi), a * Math.sin(mi) + b * Math.cos(mi), hc[2] + z];
    const chico = n < 9, dF = (H(pt(1, 0, .4)) - H(pt(-1, 0, .4))) / (2 * L), deFrente = dF > -.12, delLado = dF > -.5, cerca = H(pt(0, 1, .4)) > H(pt(0, -1, .4)) ? 1 : -1, bl = (pts, col) => blob(c, casco(pts), col, !chico);
    if ((ob.alto ?? w[2]) > 2 && vu && w[2] < 100) { const q = P([w[0], w[1], 0]); ell(c, q[0], q[1], .42 * n, .2 * n, `rgba(40,50,25,${(.2 * (1 - w[2] / 110)).toFixed(3)})`); }
    const patas = () => { if (vu > .6) return; for (const b of [-.08, .08]) linea(c, [Q(-.02, b, .16), P([pt(.02, b, 0)[0], pt(.02, b, 0)[1], w[2]])], '#6b4a30', chico ? .7 : 1, 3); };
    const cola = () => { const q = A.horquilla ? [[-.28, .07, .34], [-.95, .17, .2], [-.6, 0, .25], [-.95, -.17, .2], [-.28, -.07, .34]] : [[-.26, .08, .34], [-.72, .12, .1 + .1 * vu], [-.72, -.12, .1 + .1 * vu], [-.26, -.08, .34]]; blob(c, q.map(x => Q(...x)), A.cola, !chico); };
    const lomo = () => bl([...redondo(P, pt(-.24, 0, .32), .1 * n), ...redondo(P, pt(-.02, 0, .37), .2 * n), ...redondo(P, pt(.15, 0, .47), .17 * n)], A.lomo);
    const pecho = () => blob(c, casco([...redondo(P, pt(-.08, 0, .25), .11 * n), ...redondo(P, pt(.12, 0, .33), .14 * n), ...redondo(P, pt(.21, 0, .47), .11 * n)]), A.pecho, false);
    const cabeza = () => { if (A.cuello) bl([...redondo(P, pt(.2, 0, .5), .09 * n), ...redondo(P, pt(...hc), .075 * n)], A.cabeza); const r = (A.cuello ? .095 : .15) * n, o = P(pt(...hc)), pic = (a, z) => P(pt(...cab(a, 0, z)));
      const pp = () => blob(c, [pic(.09, .05), pic(ob.canta ? .3 : .28, ob.canta ? .06 : -.02), pic(.09, -.05)], A.pico, !chico); if (!deFrente) pp();
      if (A.cresta) blob(c, [P(pt(...cab(.08, 0, .1))), P(pt(...cab(-.2, 0, .26))), P(pt(...cab(-.13, 0, .02)))], A.cabeza, !chico); ell(c, o[0], o[1], r, r * .96, A.cabeza, !chico);
      for (const b of [-1, 1]) if (H(pt(...cab(0, b, 0))) > H(pt(...cab(0, 0, 0))) - .12) { if (A.mejilla && dF > -.6) { const m = P(pt(...cab(.01, b * .1, -.045))); ell(c, m[0], m[1], .075 * n, .055 * n, A.mejilla); } const e = P(pt(...cab(.06, b * .1, .035))); ell(c, e[0], e[1], Math.max(.5, .026 * n), Math.max(.5, .026 * n), A.cabeza === '#2b2a2b' || A.cabeza === '#2a2b34' ? '#f3f0ea' : '#1b1613'); if (!chico) ell(c, e[0], e[1], .016 * n, .016 * n, '#15110f'); }
      if (A.collar) linea(c, [P(pt(...cab(.05, .11 * cerca, -.08))), P(pt(.24, 0, .52)), P(pt(...cab(.05, -.11 * cerca, -.08)))], A.collar, .9, 4); if (deFrente) pp(); };
    const plegada = () => { const b = cerca * .16; blob(c, [Q(.13, b, .5), Q(.02, b * 1.25, .33), Q(-.2, b * 1.1, .24), Q(-.46, b * .5, .2), Q(-.22, b * .95, .42)], mezcla(A.lomo, '#000000', .1), !chico); if (A.raya && !chico) for (const k of [0, 1]) linea(c, [Q(-.02 - k * .1, b * 1.25, .4 - k * .04), Q(-.12 - k * .1, b * 1.2, .29 - k * .02)], A.raya, .9, k); };
    const abierta = l => { const a = ob.ala * vu, z = .42, al = A.ala, e = [.1, l * al * .48, z + .3 * a], p = [-.06, l * al * (1 - .12 * Math.abs(a)), z + .62 * a], q = [-.24, l * al * .55, z + .26 * a]; blob(c, [Q(.16, l * .1, z), Q(...e), Q(...p), Q(...q), Q(-.18, l * .1, z - .04)], mezcla(A.lomo, '#ffffff', a < 0 ? .1 : 0), !chico);
      if (A.puntas) blob(c, [Q(.02, l * al * .8, z + .5 * a), Q(...p), Q(-.13, l * al * .82, z + .48 * a)], A.puntas, false); };
    const alas = [-1, 1].sort((a, b) => H(pt(0, a, .4)) - H(pt(0, b, .4)));
    if (vu > .12) { abierta(alas[0]); if (deFrente) { cola(); lomo(); pecho(); cabeza(); } else { cabeza(); if (delLado) { lomo(); pecho(); } else { pecho(); lomo(); } cola(); } abierta(alas[1]); } else { patas(); if (deFrente) { cola(); lomo(); pecho(); plegada(); cabeza(); } else { cabeza(); if (delLado) { lomo(); pecho(); } else { pecho(); lomo(); } plegada(); cola(); } } }
  const mezcla = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');

  // (un pétalo, una hoja: plana en el suelo; en el aire, ladeada)
  function caida(c, ob, w, P, s){ const hoja = ob.que === 'hoja', r = (hoja ? 2.1 : 1.25) * ob.k, g = ob.giro * RAD, l = ob.ladea * 1.1, C = Math.cos(l), S = Math.sin(l), en = (a, b) => P([w[0] + (Math.sin(g) * a + Math.cos(g) * b * C) * r, w[1] + (Math.cos(g) * a - Math.sin(g) * b * C) * r, w[2] + .15 + b * S * r]);
    c.globalAlpha = ob.ve; c.beginPath(); const p = hoja ? [[1.25, 0], [.35, .62], [-.55, .5], [-.95, 0], [-.55, -.5], [.35, -.62]] : [[.9, 0], [.55, .62], [-.35, .6], [-.8, 0], [-.35, -.6], [.55, -.62]]; const q = p.map(x => en(...x)), n = q.length; c.moveTo((q[n - 1][0] + q[0][0]) / 2, (q[n - 1][1] + q[0][1]) / 2); q.forEach((a, i) => { const b = q[(i + 1) % n]; c.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }); c.closePath();
    c.fillStyle = ob.col; c.fill(); if (s > 1) { c.lineWidth = Math.min(1, .22 * s); c.strokeStyle = hoja ? 'rgba(95,48,20,.6)' : 'rgba(190,120,135,.5)'; c.stroke(); if (hoja) { const a = en(-1.5, 0), b = en(.8, 0); c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); } } c.globalAlpha = 1; }
  function nota(c, ob, w, P, s){ const [x0, y] = P(w), x = x0 + (ob.l + 2.4 * Math.sin(ob.t * 5 + ob.i)) * s, r = Math.max(1.2, .95 * s); c.globalAlpha = Math.max(0, Math.min(1, ob.t * 5, (1.5 - ob.t) * 2)); c.strokeStyle = c.fillStyle = '#4a3526'; c.lineWidth = Math.max(.8, .36 * s); c.beginPath(); c.ellipse(x, y, r, r * .75, -.4, 0, TAU); c.fill(); c.beginPath(); c.moveTo(x + r * .85, y); c.lineTo(x + r * .85, y - r * 3.6); c.quadraticCurveTo(x + r * 2.1, y - r * 3, x + r * 1.7, y - r * 1.9); c.stroke(); c.globalAlpha = 1; }

  /* LOS ÁRBOLES DE CADA ESTACIÓN: las ramas siempre son las mismas; cambia lo que llevan */
  const COPA = { en_flor: [[0, 0, 58, 20], [-15, 3, 52, 14], [15, -2, 53, 15], [-7, -8, 48, 13], [9, 7, 48, 13], [0, 2, 70, 14]], roble: [[0, 0, 62, 23], [-18, 3, 53, 16], [18, -2, 54, 17], [-8, -9, 48, 15], [9, 8, 48, 15], [-3, 2, 78, 16], [11, -6, 71, 13]], manzano: [[0, 0, 62, 21], [-16, 3, 54, 15], [16, -2, 55, 16], [-8, -9, 50, 14], [9, 8, 50, 14], [-2, 2, 74, 15], [10, -8, 68, 12]] };
  const TRONCO = { en_flor: '#7a5a44', roble: '#6f4c30', manzano: '#7a5434' }, COMO_SIEMPRE = { en_flor: 'flor', roble: 'verde', manzano: 'fruta' };
  function arbol(c, ob, w, P, s, t, tipo, copa){
    const k = ob.k || 1, g = (ob.giro || 0) * RAD, Cg = Math.cos(g), Sg = Math.sin(g), Q = (x, y, z) => P([w[0] + (x * Cg - y * Sg) * k, w[1] + (x * Sg + y * Cg) * k, (w[2] || 0) + z * k]), S = s * k, vai = D.vaiven(t, w[0]) * S, B = COPA[tipo], col = TRONCO[tipo], r = azarDe(37 + Math.round(((ob.giro || 0) % 360) + 360) * 7 + tipo.length), nieve = ROPA?.suelo === 'nieve', pelado = /desnuda|rala|brotes/.test(copa);
    const aro = (z, R, n = 10) => Array.from({ length: n }, (_, i) => Q(Math.cos(i / n * TAU) * R, Math.sin(i / n * TAU) * R, z));
    if (nieve) { const q = Q(0, 0, 0); ell(c, q[0], q[1] + 1.2 * S, 11 * S, 4.6 * S, '#fbfdff'); ell(c, q[0] + 2 * S, q[1] + 2.4 * S, 9 * S, 2.6 * S, 'rgba(170,190,210,.35)'); }
    const tronco = () => blob(c, casco([...aro(0, 5), ...aro(14, 3.6), ...aro(pelado ? 36 : 46, pelado ? 2 : 3)]), col); if (!pelado) tronco();
    const puntas = []; if (pelado) for (const [x, y, z, R] of B) { const m = [x * .35, y * .35, 40 + (z - 40) * .45], a = Q(0, 0, 32), b = Q(...m), e = Q(x, y, z + R * .3); for (const [p, q, w] of [[a, b, 3.4], [b, [(b[0] + e[0]) / 2 + vai * .5, (b[1] + e[1]) / 2], 2.4], [[(b[0] + e[0]) / 2 + vai * .5, (b[1] + e[1]) / 2], [e[0] + vai, e[1]], 1.3]]) { c.beginPath(); c.moveTo(...p); c.lineTo(...q); c.lineCap = 'round'; c.lineWidth = w * S; c.strokeStyle = D.INK; c.stroke(); c.lineWidth = Math.max(.5, w * S - 1.6); c.strokeStyle = col; c.stroke(); }
      for (let i = 0; i < 6; i++) { const u = .28 + i * .14, o = [m[0] + (x - m[0]) * u, m[1] + (y - m[1]) * u, m[2] + (z + R * .3 - m[2]) * u], v = r() * TAU, l = R * (.55 + r() * .45), q = [o[0] + Math.cos(v) * l, o[1] + Math.sin(v) * l * .7, o[2] + l * (.25 + r() * .7)], q0 = Q(...o), q1 = Q(...q); q1[0] += vai; linea(c, [[q0[0] + vai * u, q0[1]], [(q0[0] + q1[0]) / 2 + (i % 2 ? 1.6 : -1.6) * S, (q0[1] + q1[1]) / 2], q1], col, Math.max(.7, .8 * S), i + x); puntas.push(q1, [(q0[0] + q1[0]) / 2, (q0[1] + q1[1]) / 2]); }
      if (nieve) { const n = [[b[0], b[1]], [(b[0] + e[0]) / 2, (b[1] + e[1]) / 2], [e[0] + vai, e[1]]].map(p => [p[0], p[1] - .9 * S]); linea(c, n, '#ffffff', Math.max(.7, .7 * S), x + 5); } }
    if (pelado) tronco();
    if (nieve && copa === 'desnuda') for (const [x, y] of puntas) ell(c, x, y - .4 * S, 1.25 * S, .6 * S, '#ffffff');
    if (copa === 'brotes') { puntas.forEach(([x, y], i) => ell(c, x, y, (1.25 + i % 3 * .35) * S, 1.1 * S, ['#a9cf74', '#8fbd5c', '#c6df97'][i % 3])); return; }
    if (copa === 'desnuda') return;
    if (copa === 'rala') { const C = deOtoño(ob.giro); puntas.forEach(([x, y], i) => { if (i % 3 !== 1) { ell(c, x, y, (1.5 + i % 4 * .45) * S, 1.35 * S, C[i % 3]); ell(c, x + 2.4 * S, y + 1.5 * S, 1.2 * S, 1 * S, C[(i + 1) % 3]); } }); return; }
    const en = B.map(([x, y, z, R], i) => { const q = Q(x, y, z); return [q[0] + vai * (z / 60 - 1) + D.hojea(t, i, w[0]) * S, q[1] + D.hojea(t, i + 2, w[0]) * .4 * S, R * S]; }), dorada = copa === 'dorada', flor = copa === 'flor', C = dorada ? deOtoño(ob.giro) : flor ? ['#c9788a', '#f6e6e4', '#ffffff'] : tipo === 'manzano' ? ['', '#5f9a4c', 'rgba(150,200,110,.38)'] : ['', '#639a50', 'rgba(150,200,110,.38)'], disco = (x, y, R, f) => { c.beginPath(); c.arc(x + vai, y, R, 0, TAU); c.fillStyle = f; c.fill(); };
    for (const [x, y, R] of en) disco(x, y, R + .55 * Math.max(.7, s / 2), D.INK); for (const [x, y, R] of en) disco(x, y, R, C[1]); for (const [x, y, R] of en) ell(c, x + vai - R * .22, y - R * .3, R * .52, R * .42, dorada ? mezcla(C[1], C[2], .7) : flor ? 'rgba(255,255,255,.75)' : C[2]);
    const moteado = (n, cols, a, b) => { for (let i = 0; i < n; i++) { const [x, y, R] = en[i % en.length], v = i * 2.4 + r(), d = .3 + .55 * r(); ell(c, x + vai + Math.cos(v) * R * d, y + Math.sin(v) * R * d * .9, a * S, b * S, cols[i % cols.length]); } };
    if (dorada) moteado(40, [C[0], C[2], mezcla(C[0], C[1], .5)], 1.9, 1.4); else if (flor) moteado(44, ['#ffffff', '#f3c3cd', '#fff4f2', '#a3c976'], 1.8, 1.5); else if (copa === 'florece') moteado(30, ['#ffffff', '#fbe0e4', '#fff6f2'], 1.7, 1.45); }
  function arbusto(c, ob, w, P, s){ const T = [[-7, 1, 6, 7], [7, 2, 6, 7.5], [0, 4, 9, 8.5], [1, -4, 5.5, 7]], g = (ob.giro || 0) * RAD, q = T.map(([a, b, z, r]) => [...P([w[0] + a * Math.cos(g) - b * Math.sin(g), w[1] + a * Math.sin(g) + b * Math.cos(g), (w[2] || 0) + z]), r]), nieve = ROPA.suelo === 'nieve', C = nieve ? ['#5a6a58', '#76876f', '#fbfdff'] : ROPA.suelo === 'dorado' ? deOtoño((ob.giro || 0) + 90) : ['#5f5a38', '#8f8a56', '#b8b27a'];
    for (const [x, y, r] of q) ell(c, x, y, (r + .5) * s, (r * .88 + .5) * s, mezcla(C[0], '#2a2016', .35)); for (const [x, y, r] of q) { ell(c, x, y, r * s, r * .88 * s, C[1]); ell(c, x - r * .12 * s, y - r * (nieve ? .52 : .25) * s, r * (nieve ? .78 : .5) * s, r * .36 * s, C[2]); } }
  // (el abeto, con la nieve en cada piso)
  function nevado(c, ob, w, P, s, t){ const k = ob.k || 1, Q = (x, y, z) => P([w[0] + x * k, w[1] + y * k, (w[2] || 0) + z * k]), vai = D.vaiven(t, w[0]) * s * k; const q = Q(0, 0, 0); ell(c, q[0], q[1] + 1.5 * s, 13 * s * k, 5 * s * k, '#fbfdff');
    blob(c, casco([...[0, 16].flatMap(z => Array.from({ length: 8 }, (_, i) => Q(Math.cos(i / 8 * TAU) * 3, Math.sin(i / 8 * TAU) * 3, z)))]), '#6b4a2e');
    [[12, 24, 50, '#3b6450'], [32, 19, 72, '#437059'], [53, 13.5, 96, '#4c7d62']].forEach(([z0, r, z1, col], i) => { const p = Q(0, 0, z1), v = vai * (i + 1) * .4, aro = (z, R) => Array.from({ length: 14 }, (_, j) => Q(Math.cos(j / 14 * TAU) * R, Math.sin(j / 14 * TAU) * R, z)); blob(c, casco([...aro(z0, r), [p[0] + v, p[1]]]), col);
      const m = z0 + (z1 - z0) * .42, a = casco(aro(m, r * .6)), x0 = Math.min(...a.map(e => e[0])), x1 = Math.max(...a.map(e => e[0])), y = Math.max(...a.map(e => e[1])), n = 6; blob(c, [[p[0] + v, p[1]], [x1, y - 2 * s * k], ...Array.from({ length: n + 1 }, (_, j) => [x1 + (x0 - x1) * j / n, y + (j % 2 ? 3.4 : -.6) * s * k]), [x0, y - 2 * s * k]], '#fbfdff', false); }); }
  // (la cuerda: de una mano a otra parte, con lo que le sobra colgando)
  function soga(o, c, ob, P, s, partes, pone){ const [a, b] = [ob.de, ob.a], d = hyp(a[0] - b[0], a[1] - b[1], a[2] - b[2]), cae = Math.min(Math.min(a[2], b[2]) - .6, Math.max(1, ob.larga > d ? Math.sqrt(ob.larga * ob.larga - d * d) * .52 : 1)), n = 10, q = Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, Math.max(.4, a[2] + (b[2] - a[2]) * u - cae * 4 * u * (1 - u))]; });
    for (let i = 0; i < n; i += 2) { const L = [q[i], q[i + 1], q[i + 2]], f = () => { pone(); const T = L.map(p => P(p)); c.lineCap = 'round'; for (const [w, col] of [[Math.max(1.6, .85 * s), 'rgba(70,42,26,.75)'], [Math.max(.9, .5 * s), '#cfa66a']]) { c.beginPath(); T.forEach((p, j) => j ? c.lineTo(...p) : c.moveTo(...p)); c.lineWidth = w; c.strokeStyle = col; c.stroke(); } }; if (partes) partes.push({ d: E.hondura(L[1]) + (i ? 0 : 1.5), f }); else f(); } }

  D.mueble = (c, ob, o = {}, partes, d) => { const k = ob.cosa;
    const mio = k === 'ave' || k === 'caida' || k === 'nota' || k === 'soga', tipo = k === 'arbol' ? ob.tipo || 'manzano' : null, copa = ROPA && tipo && tipo !== 'abeto' ? ROPA.copa[tipo] : null;
    const otra = tipo === 'abeto' ? ROPA?.suelo === 'nieve' : tipo ? copa && copa !== COMO_SIEMPRE[tipo] : k === 'arbusto' && ROPA && ROPA.suelo !== 'verde'; if (!mio && !otra) return mueble(c, ob, o, partes, d);
    const s = o.s || 2, P = D.proyeccion(o, s), w = ob.en || ob.de, pone = pluma(c, o, w); if (k === 'soga') return soga(o, c, ob, P, s, partes, pone);
    const f = () => { pone(); if (k === 'ave') ave(c, ob, w, P, s); else if (k === 'caida') caida(c, ob, w, P, s); else if (k === 'nota') nota(c, ob, w, P, s); else if (tipo === 'abeto') nevado(c, ob, w, P, s, o.t || 0); else if (tipo) arbol(c, ob, w, P, s, o.t || 0, tipo, copa); else arbusto(c, ob, w, P, s); };
    if (partes) partes.push({ d: d ?? E.hondura(w), f }); else f(); }; }
return { crear, AVES, OTOÑO, set ropa(r){ ROPA = r; }, get ropa(){ return ROPA; } };
})();
if (typeof window !== 'undefined') window.Naturaleza = Naturaleza;

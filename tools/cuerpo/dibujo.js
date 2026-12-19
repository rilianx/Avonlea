/* ---------- el dibujo a mano de un cuerpo ----------
   El mismo estilo de antes (src/js/01-dibujo-a-mano.js): contornos de lápiz pasados dos veces y temblando un poco,
   rellenos de acuarela corridos un pelo de la línea, caras simples (ojos de punto, mejillas, pecas). Sobre el
   esqueleto común: cada parte se dibuja desde los puntos del esqueleto proyectados, de atrás hacia adelante.
   Lo que es de cada uno (colores, pelo, ropa) viene del avatar (avatares.js). */
(function (raiz, fabrica) { const D = fabrica(raiz.Esqueleto || require('./esqueleto.js')); if (typeof module === 'object' && module.exports) module.exports = D; else raiz.Dibujo = D; })(this, function (E) {
const { sum, res, por, punto, largo, ap } = E.v, TAU = Math.PI * 2, RAD = Math.PI / 180;
const INK = 'rgba(70,42,26,.78)';
const rng = seed => { let a = seed >>> 0 || 1; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
let K = 1, boil = 0;   // (el grosor del lápiz, según la escala; y el temblor, que cambia unas veces por segundo)
function sketch(c, pts, closed, seed, col = INK, w = 1){
  for (let pass = 0; pass < 2; pass++) {
    const r = rng(seed * 31 + pass * 977 + boil * 7919), amp = (.45 + pass * .2) * K;
    c.beginPath();
    pts.forEach(([x, y], i) => { const nx = x + (r() - .5) * amp * 2, ny = y + (r() - .5) * amp * 2; i ? c.lineTo(nx, ny) : c.moveTo(nx, ny); });
    if (closed) c.closePath();
    c.strokeStyle = col; c.lineWidth = w * K * (pass ? .6 : 1); c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke();
  }
}
const semilla = (...v) => v.reduce((h, x) => Math.imul(h ^ Math.round(x * 4), 0x9E3779B1) >>> 0, 7);
function blob(c, pts, fill, line = true, seed){
  if (pts.length < 2) return;
  c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x + .6 * K, y + .4 * K) : c.moveTo(x + .6 * K, y + .4 * K)); c.closePath(); c.fillStyle = fill; c.fill();
  if (line) sketch(c, pts, true, seed ?? semilla(pts.length, pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]), line === true ? INK : line);
}
const elipse = (x, y, rx, ry, n = 18) => Array.from({ length: n }, (_, k) => [x + Math.cos(k / n * TAU) * rx, y + Math.sin(k / n * TAU) * ry]);
function ell(c, x, y, rx, ry, fill, line = false){ if (rx <= 0 || ry <= 0) return; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fillStyle = fill; c.fill(); if (line) sketch(c, elipse(x, y, rx, ry, rx > 6 ? 16 : 10), true, semilla(rx, ry), line === true ? INK : line); }
function linea(c, pts, col, w, seed = 3){ sketch(c, pts, false, semilla(seed, pts.length, pts[0][0] - pts[pts.length - 1][0]), col, w); }
// la envoltura convexa (para el tronco, la falda, la cara: anillos de puntos)
function envoltura(P){
  const p = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); if (p.length < 3) return p;
  const x = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], hi = [];
  for (const q of p) { while (lo.length >= 2 && x(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.reverse()) { while (hi.length >= 2 && x(hi[hi.length - 2], hi[hi.length - 1], q) <= 0) hi.pop(); hi.push(q); }
  return lo.slice(0, -1).concat(hi.slice(0, -1));
}
// una cápsula (brazo, pierna) entre dos puntos de la pantalla
function capsula(a, b, ra, rb){
  const dx = b[0] - a[0], dy = b[1] - a[1], th = Math.atan2(dy, dx), pts = [];
  for (let k = 0; k <= 6; k++) { const g = th + Math.PI / 2 + k / 6 * Math.PI; pts.push([a[0] + Math.cos(g) * ra, a[1] + Math.sin(g) * ra]); }
  for (let k = 0; k <= 6; k++) { const g = th - Math.PI / 2 + k / 6 * Math.PI; pts.push([b[0] + Math.cos(g) * rb, b[1] + Math.sin(g) * rb]); }
  return pts;
}
const anillo = (centro, R, rx, ry, n = 14) => Array.from({ length: n }, (_, k) => sum(centro, ap(R, [Math.cos(k / n * TAU) * rx, Math.sin(k / n * TAU) * ry, 0])));
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = a => por(a, 1 / (largo(a) || 1));

// dibujar a alguien: c, el avatar, la pose; o: { x, y (dónde queda en la pantalla el origen del mundo), s (escala),
// dir o rumbo, mundo: [x, y] (dónde está en el mundo), t (segundos: el temblor del lápiz), sombra }
function dibujar(c, av, pose, o = {}){
  const s = o.s || 2; K = s / 2; boil = Math.floor((o.t || 0) * 6);
  const r = E.armar(av, pose, { dir: o.dir ?? 4, rumbo: o.rumbo, x: o.mundo?.[0] || 0, y: o.mundo?.[1] || 0 });
  const L = o.sinRopa ? MANIQUI : av.look, m = r.m, V = E.VISTA;
  const P = p => { const q = E.pantalla(p); return [(o.x || 0) + q[0] * s, (o.y || 0) + q[1] * s]; };
  const H = p => E.hondura(p);
  const partes = [], meter = (d, f) => partes.push({ d, f });
  const fw = ap(r.R0, [0, 1, 0]), de_frente = punto(fw, V);   // (>0: mira hacia la cámara)
  // la sombra, el taburete, la almohada: antes que todo
  if (o.sombra !== false) { const g = P([r.cadera[0], r.cadera[1], 0]); if (E.camara.alto > 2) ell(c, g[0], g[1], (m.hombros + 3) * s, (m.hombros + 3) * s * Math.sin(E.camara.alto * RAD) * .76, 'rgba(30,40,20,.22)'); }   // (la sombra, aplastada según de cuán arriba se mira)
  if (pose.asiento === 'silla') {
    const zt = r.cadera[2] - m.fondo * .95, cen = [r.cadera[0], r.cadera[1], zt], Rh = E.v.Rz(0);
    const tapa = anillo(cen, Rh, m.cadera + 2.4, m.cadera + 2.4, 16).map(P);
    for (const a of [30, 150, 270]) { const q = sum(cen, [Math.cos(a * RAD) * (m.cadera + 1.4), Math.sin(a * RAD) * (m.cadera + 1.4), 0]); linea(c, [P(q), P([q[0], q[1], 0])], '#8a5a34', 2.2, a); }
    blob(c, tapa, '#c08a52');
  }
  if (pose.almohada) { const h = r.cabeza, cen = [h[0], h[1], 1.6]; blob(c, anillo(cen, r.R0, m.cabeza * 1.7, m.cabeza * 1.15, 16).map(P), '#f7f3ea'); }
  // ---- piernas y zapatos
  const pierna = l => () => {
    const col = L.falda ? (L.medias || L.skin) : (L.pantalon || L.dressD);
    blob(c, capsula(P(r.cad[l]), P(r.rodilla[l]), m.gPierna * 1.2 * s, m.gPierna * s), col);
    blob(c, capsula(P(r.rodilla[l]), P(r.tobillo[l]), m.gPierna * s, m.gPierna * .8 * s), col);
  };
  const zapato = l => () => blob(c, capsula(P(r.talon[l]), P(r.punta[l]), m.tobillo * 1.15 * s, m.tobillo * 1.05 * s), L.zapatos || '#5b3a28');
  for (const l of [0, 1]) meter(H(r.punta[l]) - .2, zapato(l));
  // ---- el tronco (y la falda, o el abrigo)
  const cint = sum(r.cadera, ap(r.Rs, [0, 0, m.tronco * .3]));
  const hombros = anillo(sum(r.pecho, ap(r.Rs, [0, 0, -1.2])), r.Rs, m.hombros + m.gBrazo * .5, m.fondo * .9);
  const cintura = anillo(cint, r.Rs, L.falda ? m.cintura : Math.max(m.cintura, m.cadera * 1.1), m.fondo * .85);
  const busto = m.busto > .05 ? anillo(sum(r.cadera, ap(r.Rs, [0, m.busto, m.tronco * .74])), r.Rs, m.hombros * .78, m.fondo * .8) : [];   // (el busto: el pecho hacia adelante)
  const cola = m.cola > .05 ? [...anillo(sum(r.cadera, ap(r.R0, [0, -m.cola, -.3])), r.R0, m.cadera * .9, m.fondo * .8), ...anillo(sum(r.cadera, ap(r.R0, [0, -m.cola * .85, -2.6])), r.R0, m.cadera * .85, m.fondo * .75)] : [];   // (la cola: los glúteos, hacia atrás)
  const panza = m.gordura ? anillo(sum(r.cadera, ap(r.Rs, [0, m.gordura * 1.4, m.tronco * .48])), r.Rs, m.hombros * (1 + .1 * m.gordura) + .6, m.fondo * 1.08) : [];   // (gordita: el vientre y el pecho)
  if (L.falda) {
    const ro = r.rodilla, to = [0, 1].map(l => r.tobillo[l]);
    const lar = L.largo ?? .3, h0 = por(sum(ro[0], ro[1]), .5), h1 = por(sum(to[0], to[1]), .5), sigue = sum(h0, por(res(h1, h0), lar));
    // una falda larga cuelga: si los muslos van hacia abajo (de pie, andando), el ruedo queda bajo la cadera y cubre
    // las dos piernas aunque vayan abiertas; sentada, sigue a las rodillas
    const abajo = Math.max(0, Math.min(1, ((r.cadera[2] - h0[2]) / m.muslo - .45) / .35)), cuelga = lar > .6 ? abajo : 0;
    const zr = Math.min(to[0][2], to[1][2]) + (1 - lar) * m.pierna + m.tobillo * .4;
    const cen = cuelga ? sum(por(sigue, 1 - cuelga), por([r.cadera[0] * .6 + h1[0] * .4, r.cadera[1] * .6 + h1[1] * .4, zr], cuelga)) : sigue;
    const eje = unit(res(cen, cint)), dx = ap(r.R0, [1, 0, 0]), e1 = unit(res(dx, por(eje, punto(dx, eje)))), e2 = cruz(eje, e1);
    const abierto = Math.max(largo(res(r.rodilla[0], r.rodilla[1])), cuelga ? Math.hypot(to[0][0] - to[1][0], to[0][1] - to[1][1]) : 0) / 2;
    const ab = Math.max(m.cadera * 1.75, abierto + m.gPierna + 1.6) * (L.vuelo || 1);
    const ruedoP = Array.from({ length: 16 }, (_, k) => sum(cen, sum(por(e1, Math.cos(k / 16 * TAU) * ab), por(e2, Math.sin(k / 16 * TAU) * ab * .85))));
    const cin2 = anillo(sum(r.cadera, ap(r.R0, [0, 0, 1.5])), r.R0, m.cadera * 1.05, m.fondo * .9);
    meter(H(sum(cint, por(res(cen, cint), .5))), () => {
      if (cuelga < .5) for (const l of (punto(res(r.rodilla[0], r.rodilla[1]), V) > 0 ? [1, 0] : [0, 1])) pierna(l)();   // (las piernas, debajo de la falda; si es larga y cuelga, no se ven)
      blob(c, envoltura([...cin2, ...cola, ...ruedoP].map(P)), L.dress);
      if (L.apron && de_frente > -.25) {   // (el delantal: por delante)
        const ruedoD = Array.from({ length: 16 }, (_, k) => sum(sum(cen, por(eje, -1.2)), sum(por(e1, Math.cos(k / 16 * TAU) * ab * .62), por(e2, Math.sin(k / 16 * TAU) * ab * .85 + .4))));
        const del = envoltura([...anillo(sum(cint, por(fw, m.fondo * .7)), r.Rs, m.cadera * .7, .2, 8), ...ruedoD.filter(p => punto(res(p, cen), fw) > ab * .2)].map(P));
        blob(c, del, L.apron);
      }
    });
  } else {
    for (const l of [0, 1]) meter(H(r.rodilla[l]) - .1, pierna(l));
    const faldon = anillo(sum(r.cadera, ap(r.R0, [0, 0, -m.muslo * .4])), r.R0, m.cadera + 1.9, m.fondo + .7);   // (los faldones del abrigo)
    if (L.pantalon) {   // (pantalones: la parte de la cadera, ajustada)
      const tiro = anillo(sum(r.cadera, ap(r.Rs, [0, 0, m.tronco * .16])), r.Rs, m.cintura * 1.04, m.fondo * .9), ingle = anillo(sum(r.cadera, ap(r.R0, [0, 0, -1.2])), r.R0, m.cadera + m.gPierna * .9, m.fondo * .95);
      meter(H(r.cadera) + .05, () => { blob(c, envoltura([...tiro, ...ingle, ...cola].map(P)), L.pantalon); linea(c, tiro.filter(p => punto(res(p, r.cadera), V) > 0).map(P), 'rgba(40,50,80,.5)', .8, 5); });
    } else if (o.sinRopa) {   // (el maniquí: la pelvis, con su cola)
      const ingle = anillo(sum(r.cadera, ap(r.R0, [0, 0, -1.2])), r.R0, m.cadera + m.gPierna * .8, m.fondo * .9);
      meter(H(r.cadera) + .05, () => blob(c, envoltura([...cintura, ...ingle, ...cola].map(P)), L.dress));
    } else meter(H(r.cadera) + .05, () => blob(c, envoltura([...cintura, ...faldon, ...cola].map(P)), L.dress));
  }
  meter(H(sum(r.pecho, por(res(r.cadera, r.pecho), .4))) + .1, () => {
    if (L.corta) {   // (polera corta: el vientre se ve entre la polera y el pantalón)
      blob(c, envoltura([...hombros, ...panza, ...busto, ...cintura].map(P)), L.skin);
      const ruedo = anillo(sum(r.cadera, ap(r.Rs, [0, m.gordura * .8 + m.busto * .3, m.tronco * .56])), r.Rs, m.hombros * .9 + m.busto * .15, m.fondo * .95 + m.busto * .25);
      blob(c, envoltura([...hombros, ...busto, ...ruedo].map(P)), L.dress);
      if (de_frente > .3) { const om = P(sum(sum(r.cadera, ap(r.Rs, [0, 0, m.tronco * .34])), por(ap(r.Rs, [0, 1, 0]), m.fondo * .9))); ell(c, om[0], om[1], .5 * K, .7 * K, 'rgba(150,90,70,.6)'); }   // (el ombligo)
    } else blob(c, envoltura([...hombros, ...panza, ...busto, ...cintura].map(P)), L.dress);
    if (L.apron && L.falda && de_frente > 0) blob(c, envoltura([...anillo(sum(sum(r.pecho, ap(r.Rs, [0, 0, -4])), por(fw, m.fondo * .8)), r.Rs, m.hombros * .55, .2, 8), ...anillo(sum(cint, por(fw, m.fondo * .8)), r.Rs, m.cadera * .7, .2, 8)].map(P)), L.apron);
    if (L.brooch && de_frente > .2) { const b = P(sum(sum(r.pecho, ap(r.Rs, [0, 0, -1.6])), por(ap(r.Rs, [0, 1, 0]), m.fondo))); ell(c, b[0], b[1], 1.1 * s, 1.1 * s, '#d9a441', true); }
  });
  // ---- el cuello y el cuello de la ropa
  meter(H(r.pecho) + .2, () => {
    blob(c, capsula(P(r.pecho), P(sum(r.cuello, ap(r.Rh, [0, 0, 1]))), 1.4 * s * m.cabeza / 8, 1.3 * s * m.cabeza / 8), L.skin, false);
    if (L.collar) blob(c, anillo(sum(r.pecho, ap(r.Rs, [0, 0, .3])), r.Rs, 2.8 * m.hombros / 5, 2.2 * m.fondo / 3.1, 12).map(P), L.collar);
  });
  // ---- los brazos
  for (const l of [0, 1]) {
    const manga = L.dress, ante = L.mangas === 'cortas' ? L.skin : L.dress;
    meter(H(por(sum(r.hombro[l], r.codo[l]), .5)) + .6, () => blob(c, capsula(P(r.hombro[l]), P(r.codo[l]), m.gBrazo * (L.globo ? 1.7 : 1.15) * s, m.gBrazo * s), manga));
    meter(H(por(sum(r.codo[l], r.muneca[l]), .5)) + .7, () => {
      blob(c, capsula(P(r.codo[l]), P(r.muneca[l]), m.gBrazo * s, m.gBrazo * .85 * s), ante);
      const h = P(r.mano[l]); ell(c, h[0], h[1], m.mano * s, m.mano * s, L.skin, true);
    });
    const cosa = pose.mano?.[l];
    if (cosa) meter(H(r.mano[l]) + .8, () => objeto(c, cosa, r, l, P, s));
  }
  // ---- la cabeza
  const rad = m.cabeza, hc = r.cabeza, Hf = ap(r.Rh, [0, 1, 0]), Hu = ap(r.Rh, [0, 0, 1]), Hr = ap(r.Rh, [1, 0, 0]);
  const dirEsf = (az, el) => { const a = az * RAD, e = el * RAD; return sum(por(sum(por(Hr, Math.sin(a)), por(Hf, Math.cos(a))), Math.cos(e)), por(Hu, Math.sin(e))); };
  const esf = (az, el, k = 1) => sum(hc, por(dirEsf(az, el), rad * k));
  const ve = (az, el) => punto(dirEsf(az, el), V);
  const nina = L.estilo === 'trenzas' || L.estilo === 'rizos';
  const frente = L.frente ?? (nina ? 18 : 30);
  const linPelo = az => frente - Math.min(1, Math.abs(az) / 80) * (L.estilo === 'viejo' ? -10 : 26);
  meter(H(hc) + .3, () => {
    const cc = P(hc), R = rad * s;
    ell(c, cc[0], cc[1], R, R, L.hair);
    const cara = [];
    for (let az = -84; az <= 84; az += 7) for (let el = -90; el <= linPelo(az); el += 6) if (ve(az, el) > -.02) cara.push(P(esf(az, el)));
    if (cara.length > 2) blob(c, envoltura(cara), L.skin, false);
    sketch(c, elipse(cc[0], cc[1], R, R, 22), true, semilla(R, 3));
    if (L.estilo === 'moño' || L.estilo === 'viejo') for (const sd of [-1, 1]) if (ve(sd * 92, -8) > .05) { const e = P(esf(sd * 94, -8)); ell(c, e[0], e[1], 1.3 * s, 1.8 * s, L.skin, true); }
    if (nina) for (let az = -66; az <= 66; az += 22) if (ve(az, linPelo(az)) > .1) { const f = P(esf(az, linPelo(az) + 6)); ell(c, f[0], f[1], rad * .26 * s, rad * .2 * s, L.hair); }   // (el flequillo)
    else if (L.estilo !== 'calvo') { const raya = []; for (let az = -70; az <= 70; az += 10) if (ve(az, linPelo(az) + 4) > 0) raya.push(P(esf(az, linPelo(az) + 4))); if (raya.length > 1) linea(c, raya, L.hairD, .8, 4); }
    // la cara: ojos, mejillas, pecas, nariz, boca
    const k = rad / 8;
    for (const sd of [-1, 1]) {
      const v = ve(sd * 27, -6); if (v < .12) continue;
      const e = P(esf(sd * 27, -6)), w = Math.max(.35, v);
      ell(c, e[0], e[1], 1.1 * k * s * w, 1.55 * k * s, '#3a2418'); ell(c, e[0] + .35 * k * s * w, e[1] - .6 * k * s, .42 * k * s * w, .5 * k * s, '#fff');
      if (L.cejas) { const b0 = P(esf(sd * 16, 12)), b1 = P(esf(sd * 38, 10)); if (ve(sd * 27, 11) > .15) linea(c, [b0, b1], L.hairD, 1, sd + 7); }
      const ch = P(esf(sd * 44, -24)); if (ve(sd * 44, -24) > .15) ell(c, ch[0], ch[1], 1.9 * k * s * Math.max(.4, ve(sd * 44, -24)), 1.1 * k * s, 'rgba(240,120,110,.35)');
      if (L.freckles) for (const [a, b] of [[22, -20], [32, -18], [27, -25], [38, -22]]) if (ve(sd * a, b) > .2) { const f = P(esf(sd * a, b)); ell(c, f[0], f[1], .32 * s, .32 * s, 'rgba(150,80,50,.6)'); }
    }
    if (ve(0, -18) > .25) { const n = P(esf(0, -18, 1.02)); ell(c, n[0], n[1], .55 * s, .45 * s, 'rgba(200,130,100,.8)'); }
    if (L.beard) {
      const bb = []; for (let az = -80; az <= 80; az += 8) for (let el = -90; el <= -22; el += 8) if (ve(az, el) > -.02) bb.push(P(esf(az, el, 1.04)));
      if (bb.length > 2) blob(c, envoltura(bb), L.hair);
    } else if (ve(0, -40) > .2) linea(c, [-12, 0, 12].map((az, i) => P(esf(az, i === 1 ? -44 : -39))), '#b5604c', .9, 6);
  });
  // ---- el pelo que sobresale: trenzas, moño, rizos, lazo
  if (L.estilo === 'trenzas') for (const sd of [-1, 1]) {
    const raizT = esf(sd * 112, -22, .96), cad = [raizT];
    let p = raizT; const caida = unit(sum(sum([0, 0, -1], por(Hf, -.25)), por(Hr, sd * .18)));
    for (let i = 0; i < 3; i++) { p = sum(p, por(caida, rad * .5)); cad.push(p); }
    meter(H(cad[1]), () => {
      const Q = cad.map(P);
      for (let i = 0; i < 3; i++) blob(c, capsula(Q[i], Q[i + 1], rad * .23 * s, rad * .2 * s), L.hair);
      for (let i = 1; i < 4; i++) linea(c, [[Q[i][0] - 1.4 * K, Q[i][1] - 1.2 * K], [Q[i][0] + 1.4 * K, Q[i][1] + .5 * K]], L.hairD, .8, i);
      ell(c, Q[3][0], Q[3][1] + 1.2 * K, 2.2 * K, 1.5 * K, L.scarf || '#d9433b', true);
    });
  }
  if (L.estilo === 'moño') { const b = esf(180, 32, 1.02); meter(H(b), () => { const q = P(b); ell(c, q[0], q[1], rad * .42 * s, rad * .36 * s, L.hairD, true); }); }
  if (L.estilo === 'rizos') for (const az of [-150, -125, -100, 100, 125, 150]) for (const el of [-20, -45]) { const b = esf(az, el, 1.02); meter(H(b) - .01, () => { const q = P(b); ell(c, q[0], q[1], rad * .26 * s, rad * .24 * s, L.hair, true); }); }
  if (L.bow) { const b = esf(-40, 58, 1.04); meter(H(hc) + .4, () => { if (ve(-40, 58) < -.3) return; const q = P(b); ell(c, q[0] - 1.6 * K, q[1], 2.4 * K, 1.7 * K, L.bow, true); ell(c, q[0] + 1.6 * K, q[1], 2.4 * K, 1.7 * K, L.bow, true); }); }
  // ---- el sombrero
  if (L.hat && !pose.almohada) meter(H(hc) + rad, () => {
    if (L.hat === 'oscuro') {
      blob(c, anillo(sum(hc, por(Hu, rad * .92)), r.Rh, rad * 1.08, rad * 1.08, 18).map(P), '#2f2b30');
      blob(c, envoltura([...anillo(sum(hc, por(Hu, rad * .94)), r.Rh, rad * .68, rad * .68), ...anillo(sum(hc, por(Hu, rad * 1.5)), r.Rh, rad * .6, rad * .6)].map(P)), '#3a353c');
    } else {
      blob(c, anillo(sum(hc, por(Hu, rad * .9)), r.Rh, rad * 1.2, rad * 1.2, 20).map(P), '#ecd08a');
      blob(c, envoltura([...anillo(sum(hc, por(Hu, rad * .92)), r.Rh, rad * .66, rad * .66), ...anillo(sum(hc, por(Hu, rad * 1.28)), r.Rh, rad * .54, rad * .54)].map(P)), '#ecd08a');
      const cinta = anillo(sum(hc, por(Hu, rad * 1)), r.Rh, rad * .65, rad * .65, 20).filter(p => punto(res(p, hc), V) > 0).map(P);
      if (cinta.length > 1) linea(c, cinta, '#d9433b', 1.8, 9);
    }
  });
  partes.sort((a, b) => a.d - b.d).forEach(p => p.f());
  if (o.sinRopa || o.huesos) {   // (para mirar: los huesos y las articulaciones encima)
    const hu = (pts, w = 1.4) => { c.strokeStyle = 'rgba(190,50,40,.75)'; c.lineWidth = w * K; c.lineCap = 'round'; c.beginPath(); pts.map(P).forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
    hu([r.cadera, r.pecho, r.cuello, r.cabeza]);
    for (const l of [0, 1]) { hu([r.pecho, r.hombro[l], r.codo[l], r.muneca[l]]); hu([r.cadera, r.cad[l], r.rodilla[l], r.tobillo[l], r.punta[l]]); hu([r.tobillo[l], r.talon[l]], 1); }
    for (const p of [r.cadera, r.pecho, r.cuello, ...r.hombro, ...r.codo, ...r.muneca, ...r.cad, ...r.rodilla, ...r.tobillo]) { const [x, y] = P(p); ell(c, x, y, 1.5 * K, 1.5 * K, '#fbf6ea', 'rgba(190,50,40,.9)'); }
    const mira = P(sum(r.cabeza, por(ap(r.Rh, [0, 1, 0]), m.cabeza * 1.5))), cc = P(r.cabeza);   // (hacia dónde mira)
    c.strokeStyle = 'rgba(40,90,160,.8)'; c.lineWidth = 1.4 * K; c.beginPath(); c.moveTo(cc[0], cc[1]); c.lineTo(mira[0], mira[1]); c.stroke();
    for (const l of [0, 1]) for (const p of [r.talon[l], r.punta[l]]) if (p[2] < .3) { const [x, y] = P(p); ell(c, x, y, 2 * K, 1 * K, 'rgba(40,140,60,.8)'); }   // (lo que se apoya en el suelo)
  }
  return r;
}
// sin ropa, para mirar el cuerpo: un maniquí de un color, sin pelo ni sombrero
const MANIQUI = { skin: '#efdfca', hair: '#e2ceb4', hairD: '#c8b294', dress: '#e2ceb4', dressD: '#d4bea2', estilo: 'calvo', zapatos: '#c8b294', mangas: 'largas', medias: '#e2ceb4' };
// lo que lleva en la mano
function objeto(c, cosa, r, l, P, s){
  const h = r.mano[l];
  if (cosa === 'cesta') {
    const top = sum(h, [0, 0, -1.8]), bot = sum(h, [0, 0, -6.5]);
    blob(c, envoltura([...anillo(top, E.v.Rz(r.rumbo), 4, 3, 12), ...anillo(bot, E.v.Rz(r.rumbo), 3, 2.3, 12)].map(P)), '#c4945a');
    linea(c, anillo(top, E.v.Rz(r.rumbo), 4, 3, 12).map(P), 'rgba(120,80,40,.9)', .8, 2);
  } else if (cosa === 'taza') { const q = P(h); blob(c, [[q[0] - 2 * K, q[1] - 2.4 * K], [q[0] + 2 * K, q[1] - 2.4 * K], [q[0] + 1.6 * K, q[1] + 1.4 * K], [q[0] - 1.6 * K, q[1] + 1.4 * K]], '#f4efe4'); }
  else if (cosa === 'libro') { const q = P(h); blob(c, [[q[0] - 3 * K, q[1] - 4 * K], [q[0] + 3 * K, q[1] - 4 * K], [q[0] + 3 * K, q[1] + 3 * K], [q[0] - 3 * K, q[1] + 3 * K]], '#7a3a3a'); }
  else if (cosa === 'balde') { const top = sum(h, [0, 0, -2]), bot = sum(h, [0, 0, -7]); blob(c, envoltura([...anillo(top, E.v.Rz(0), 3.4, 3.4, 12), ...anillo(bot, E.v.Rz(0), 2.8, 2.8, 12)].map(P)), '#9db3bf'); }
}
// el papel (granos), para el fondo
function papel(c, w, h){
  c.fillStyle = '#f6efdf'; c.fillRect(0, 0, w, h); const r = rng(5);
  for (let n = 0; n < w * h / 60; n++) { c.fillStyle = r() < .5 ? `rgba(90,60,30,${r() * .08})` : `rgba(255,250,235,${r() * .12})`; c.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); }
}
return { dibujar, papel, sketch, blob, ell, linea, INK };
});

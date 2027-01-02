/* ---------- el dibujo a mano de un cuerpo ----------
   El mismo estilo de antes (src/js/01-dibujo-a-mano.js): contornos de lápiz pasados dos veces y temblando un poco,
   rellenos de acuarela corridos un pelo de la línea, caras simples (ojos de punto, mejillas, pecas). Sobre el
   esqueleto común: cada parte se dibuja desde los puntos del esqueleto proyectados, de atrás hacia adelante.
   Lo que es de cada uno (colores, pelo, ropa) viene del avatar (avatares.js). */
(function (raiz, fabrica) { const D = fabrica(raiz.Esqueleto || require('./esqueleto.js')); if (typeof module === 'object' && module.exports) module.exports = D; else raiz.Dibujo = D; })(this, function (E) {
const { sum, res, por, punto, largo, ap } = E.v, TAU = Math.PI * 2, RAD = Math.PI / 180;
const INK = 'rgba(70,42,26,.78)';
const rng = seed => { let a = seed >>> 0 || 1; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
let K = 1, KL = 1, boil = 0;   // (el grosor del lápiz, según la escala; y el temblor, que cambia unas veces por segundo)
// el trazo redondeado: curvas que pasan por el medio de cada lado (así los contornos de puntos salen redondos)
function traza(c, q, dx = 0, dy = 0, cerrado = true){
  const n = q.length; if (!n) return;
  if (n < 3) { q.forEach(([x, y], i) => i ? c.lineTo(x + dx, y + dy) : c.moveTo(x + dx, y + dy)); return; }
  const md = (a, b) => [(a[0] + b[0]) / 2 + dx, (a[1] + b[1]) / 2 + dy];
  if (!cerrado) { c.moveTo(q[0][0] + dx, q[0][1] + dy); for (let i = 1; i < n - 1; i++) { const m = md(q[i], q[i + 1]); c.quadraticCurveTo(q[i][0] + dx, q[i][1] + dy, m[0], m[1]); } c.lineTo(q[n - 1][0] + dx, q[n - 1][1] + dy); return; }
  const m0 = md(q[n - 1], q[0]); c.moveTo(m0[0], m0[1]);
  for (let i = 0; i < n; i++) { const m = md(q[i], q[(i + 1) % n]); c.quadraticCurveTo(q[i][0] + dx, q[i][1] + dy, m[0], m[1]); }
}
function sketch(c, pts, closed, seed, col = INK, w = 1){
  {   // (una sola línea limpia, como la de la cara, con apenas un temblor)
    const r = rng(seed * 31 + boil * 7919), amp = .16 * KL;
    c.beginPath();
    traza(c, pts.map(([x, y]) => [x + (r() - .5) * amp * 2, y + (r() - .5) * amp * 2]), 0, 0, closed);
    if (closed) c.closePath();
    c.strokeStyle = col; c.lineWidth = w * KL; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke();
  }
}
// (el grosor del lápiz: crece con la escala, pero de cerca mucho menos —en un primer plano, una línea fina, no un trapo—)
const trazo = k => k <= 1.4 ? k : 1.4 + (k - 1.4) * .3;
// (lo que se deja en una lista, para pintarlo después, mezclado con lo de otros: cada pieza con su propio grosor de lápiz —si
// no, sale con el de lo último que se preparó: una cabeza en primer plano le ponía contornos gruesos y corridos a todo—)
const conLapiz = (l, desde) => { const k = K, kl = KL, b = boil; for (let i = desde; i < l.length; i++) { const f = l[i].f; l[i].f = () => { K = k; KL = kl; boil = b; return f(); }; } return l; };
const semilla = (...v) => v.reduce((h, x) => Math.imul(h ^ Math.round(x * 4), 0x9E3779B1) >>> 0, 7);
let SOMBREAR = true, LP = [-.78, -.62];   // (hacia dónde queda la luz en la pantalla)
// el lado que no da a la luz (la luz viene de arriba a la izquierda), con una mano de acuarela más oscura: lo que queda
// de la mancha fuera de su copia corrida hacia la luz
function sombra(c, pts, k = .22){
  if (!SOMBREAR || pts.length < 3) return;
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const d = Math.min(2.6 * K, Math.min(x1 - x0, y1 - y0) * k); if (d < .4) return;
  c.save(); c.beginPath(); traza(c, pts); c.closePath(); c.clip();
  c.beginPath(); c.rect(x0 - 50, y0 - 50, x1 - x0 + 100, y1 - y0 + 100); traza(c, pts, LP[0] * d, LP[1] * d); c.closePath();
  c.fillStyle = 'rgba(70,40,40,.16)'; c.fill('evenodd'); c.restore();
}
// una media luna de sombra bajo una esfera (pecho, glúteo), difusa: tres pasadas cada vez más corridas
function lunaSuave(c, p, rp, up){
  for (const k of [.55, 1, 1.5]) {
    c.save(); c.beginPath(); c.rect(p[0] - rp * 3, p[1] - rp * 3, rp * 6, rp * 6); c.ellipse(p[0], p[1] - up * k, rp * 1.06, rp * 1.03, 0, 0, TAU); c.clip('evenodd');
    c.beginPath(); c.ellipse(p[0], p[1], rp, rp, 0, 0, TAU); c.fillStyle = 'rgba(70,40,40,.055)'; c.fill(); c.restore();
  }
}
// la misma sombra para varias piezas que son una (tronco y pelvis): lo que queda de la unión fuera de la unión corrida
function sombraUnion(c, polys){
  if (!SOMBREAR) return;
  const d = 2.6 * K, camino = (q, dx = 0, dy = 0) => traza(c, q, dx, dy);
  c.save(); c.beginPath(); polys.forEach(q => { camino(q); c.closePath(); }); c.clip();
  for (const q of polys) { c.beginPath(); c.rect(-1e4, -1e4, 2e4, 2e4); camino(q, LP[0] * d, LP[1] * d); c.closePath(); c.clip('evenodd'); }
  c.fillStyle = 'rgba(70,40,40,.16)'; c.fillRect(-1e4, -1e4, 2e4, 2e4); c.restore();
}
function blob(c, pts, fill, line = true, seed){
  if (pts.length < 2) return;
  c.beginPath(); traza(c, pts); c.closePath(); c.fillStyle = fill; c.fill();
  sombra(c, pts);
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
// (la ropa vista justo de canto: el contorno queda con unas pocas esquinas y la traza lo volvía un huevo, con la cintura estrangulada)
const deTela = P => { const q = envoltura(P); return q.length < 13 ? recta(q) : q; };
// un polígono de lados rectos: con puntos junto a cada esquina, para que la traza a mano no la redondee
function recta(P){ const out = []; P.forEach((u, i) => { const v = P[(i + 1) % P.length]; for (const f of [0, .04, .96]) out.push([u[0] + (v[0] - u[0]) * f, u[1] + (v[1] - u[1]) * f]); }); return out; }
// una cápsula (brazo, pierna) entre dos puntos de la pantalla
function capsula(a, b, ra, rb){
  const dx = b[0] - a[0], dy = b[1] - a[1], th = Math.atan2(dy, dx), pts = [];
  for (let k = 0; k <= 6; k++) { const g = th + Math.PI / 2 + k / 6 * Math.PI; pts.push([a[0] + Math.cos(g) * ra, a[1] + Math.sin(g) * ra]); }
  for (let k = 0; k <= 6; k++) { const g = th - Math.PI / 2 + k / 6 * Math.PI; pts.push([b[0] + Math.cos(g) * rb, b[1] + Math.sin(g) * rb]); }
  return pts;
}
// un tubo de una pieza (pierna entera, brazo entero) por varios puntos de la pantalla: sin costura en la rodilla ni
// en el codo; el lado de afuera del doblez, redondo, el de adentro, en ángulo
function tubo(Q, R){
  const n = Q.length, d = [], nr = [];
  for (let k = 0; k < n - 1; k++) { const dx = Q[k + 1][0] - Q[k][0], dy = Q[k + 1][1] - Q[k][1], l = Math.hypot(dx, dy) || 1e-6; d.push([dx / l, dy / l]); nr.push([-dy / l, dx / l]); }
  const mas = (p, v, w) => [p[0] + v[0] * w, p[1] + v[1] * w], arco = (p, a, b, w) => { const a0 = Math.atan2(a[1], a[0]); let da = Math.atan2(b[1], b[0]) - a0; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU; const nk = Math.round(Math.abs(da) / .35); if (!nk) return [[p[0] + Math.cos(a0 + da / 2) * w, p[1] + Math.sin(a0 + da / 2) * w]]; return Array.from({ length: nk + 1 }, (_, k) => [p[0] + Math.cos(a0 + da * k / nk) * w, p[1] + Math.sin(a0 + da * k / nk) * w]); };
  const izq = [mas(Q[0], nr[0], R[0])], der = [mas(Q[0], nr[0], -R[0])];
  for (let j = 1; j < n - 1; j++) {
    const a = nr[j - 1], b = nr[j], cr = d[j - 1][0] * d[j][1] - d[j - 1][1] * d[j][0], bi = [a[0] + b[0], a[1] + b[1]], bl = Math.hypot(...bi);
    const w = bl < 1e-3 ? R[j] : R[j] / Math.max(.55, (bi[0] * a[0] + bi[1] * a[1]) / bl), u = bl < 1e-3 ? a : [bi[0] / bl, bi[1] / bl];
    if (Math.abs(cr) < .05) { izq.push(mas(Q[j], u, w)); der.push(mas(Q[j], u, -w)); }
    else if (cr > 0) { izq.push(mas(Q[j], u, w)); der.push(...arco(Q[j], [-a[0], -a[1]], [-b[0], -b[1]], R[j])); }
    else { der.push(mas(Q[j], u, -w)); izq.push(...arco(Q[j], a, b, R[j])); }
  }
  const th1 = Math.atan2(d[n - 2][1], d[n - 2][0]), th0 = Math.atan2(d[0][1], d[0][0]);
  const fin = Array.from({ length: 7 }, (_, k) => { const g = th1 + Math.PI / 2 - k / 6 * Math.PI; return [Q[n - 1][0] + Math.cos(g) * R[n - 1], Q[n - 1][1] + Math.sin(g) * R[n - 1]]; });
  const ini = Array.from({ length: 7 }, (_, k) => { const g = th0 - Math.PI / 2 - k / 6 * Math.PI; return [Q[0][0] + Math.cos(g) * R[0], Q[0][1] + Math.sin(g) * R[0]]; });
  return [...izq, ...fin, ...der.reverse(), ...ini];
}
// un tubo de ancho variable entre dos puntos, con la boca derecha (una manga, un puño): perfil = [[t, radio], …]
function manguito(a, b, perfil, combo = .28){
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1e-6, d = [dx / l, dy / l], n = [-d[1], d[0]], en = (t, w, e = 0) => [a[0] + dx * t + n[0] * w + d[0] * e, a[1] + dy * t + n[1] * w + d[1] * e];
  const r0 = perfil[0][1], fin = perfil[perfil.length - 1], out = [];
  for (let k = 0; k <= 6; k++) { const g = -Math.PI / 2 + k / 6 * Math.PI; out.push(en(perfil[0][0], Math.sin(g) * r0, -Math.cos(g) * r0)); }
  for (const [t, w] of perfil.slice(1)) out.push(en(t, w));
  const boca = [-1, -.96, -.5, 0, .5, .96, 1].map(k => en(fin[0], -k * fin[1], (1 - k * k) * fin[1] * combo));
  out.push(...boca.slice(1, 6)); for (const [t, w] of perfil.slice(1).reverse()) out.push(en(t, -w));
  out.boca = boca; return out;
}
// el contorno de una pieza, salvo donde queda a la vez dentro de otra y cerca de un punto (el hombro, que se funde con el tronco)
function contornoSalvo(c, q, otra, cen, rr, w = 1){
  c.save(); c.beginPath(); c.rect(-1e4, -1e4, 2e4, 2e4); traza(c, otra); c.closePath(); c.clip('evenodd'); sketch(c, q, true, 91, INK, w); c.restore();
  if (!cen) return;
  c.save(); c.beginPath(); c.rect(-1e4, -1e4, 2e4, 2e4); c.ellipse(cen[0], cen[1], rr, rr, 0, 0, TAU); c.clip('evenodd'); c.beginPath(); traza(c, otra); c.closePath(); c.clip(); sketch(c, q, true, 91, INK, w); c.restore();
}
const suaveK = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
const anillo = (centro, R, rx, ry, n = 14) => Array.from({ length: n }, (_, k) => sum(centro, ap(R, [Math.cos(k / n * TAU) * rx, Math.sin(k / n * TAU) * ry, 0])));
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = a => por(a, 1 / (largo(a) || 1));

// dibujar a alguien: c, el avatar, la pose; o: { x, y (dónde queda en la pantalla el origen del mundo), s (escala),
// dir o rumbo, mundo: [x, y] (dónde está en el mundo), t (segundos: el temblor del lápiz), sombra }
/* (dónde cae cada punto: sin perspectiva, todo parejo a la escala s; con ella —o.pers: { ojo, F, x, y, s, z }—, cada punto
   donde de verdad cae, igual que el piso y los muros de la pieza: así, al girar la cámara, nada se corre ni cambia de forma) */
const proyeccion = (o, s) => { const e = o.pers; return e ? p => { const q = E.desdeOjo(e, e.z ? [p[0], p[1], p[2] + e.z] : p); return [e.x + q[0] * e.s, e.y + q[1] * e.s]; } : p => { const q = E.pantalla(p); return [(o.x || 0) + q[0] * s, (o.y || 0) + q[1] * s]; }; };
const haciaElOjo = (o, p) => { const e = o.pers; if (!e) return E.VISTA; const d = [e.ojo[0] - p[0], e.ojo[1] - p[1], e.ojo[2] - p[2] - (e.z || 0)], l = Math.hypot(...d) || 1; return d.map(v => v / l); };   // (desde dónde se lo mira)
/* EL VIENTO Y LO QUE CUELGA. viento: cuánto sopla ahora (v: 0 a 1 y algo) y hacia dónde (va, en grados, como un rumbo); lo pone la naturaleza del mes
   (naturaleza.js) o, en las escenas, soplar(t). Mueve las copas —vaiven— y, afuera (o.aire), el pelo y las faldas.
   Lo que cuelga tiene memoria (o.cuelga = {}, el mismo objeto cuadro a cuadro; el tiempo sale de o.t): el pelo —peloConPeso— y la falda
   —faldaConPeso—, que se atrasa al partir, sigue de largo al frenar y se abre y se enrosca al girar. Sin memoria, cuelgan quietos */
const viento = { v: .2, va: 70 };
function soplar(t){ const f = Math.sin(t * .31 + .6) * .6 + Math.sin(t * .83 + 2) * .4, r = Math.max(0, f - .45) / .55; viento.v = .2 + .08 * Math.sin(t * .37) + .75 * r * r * (3 - 2 * r); viento.va = 70 + 25 * Math.sin(t * .07); }   // (siempre igual a la misma hora: una brisa, y cada tanto una racha)
const soplo = () => [Math.sin(viento.va * RAD), Math.cos(viento.va * RAD)];
function vaiven(t, x){ const [a, b] = soplo(), p = E.pantalla([a, b, 0]), q = E.pantalla([0, 0, 0]), v = viento.v; return .5 * Math.sin(t * .8 + x) + v * ((p[0] - q[0]) * (2.6 + .9 * Math.sin(t * 1.7 + x)) + .8 * Math.sin(t * 2.7 + x * 1.3)); }   // (cuánto se corre la copa de un árbol, para el lado del viento)
const hojea = (t, i, x) => viento.v * .9 * Math.sin(t * 3.1 + i * 1.9 + x);   // (y cada parte de la copa, a su aire)
function pulso(M, t = 0){ const dt = t - (M.t ?? -99); M.t = t; if (dt < 0 || dt > .4) { M.pelo = {}; M.melena = {}; M.tela = null; M.aros = null; return 0; } return dt; }
// (los aros de Diana, colgando de sus lazos: un péndulo de largo l debajo de cada uno; da cuánto se corre del plomo)
function aroConPeso(M, i, p, l, dt, aire){ const A = M.aros ||= [], e = A[i]; if (!e || Math.hypot(p[0] - e.p[0], p[1] - e.p[1]) > 20) return (A[i] = { p: [...p], q: [p[0], p[1]], v: [0, 0], d: [0, 0] }).d;
  if (dt <= 0) return e.d; const n = Math.ceil(dt / .017), h = dt / n, s = soplo(), W = aire ? 170 * viento.v * (.7 + .5 * Math.sin(M.t * 3.3 + i * 2)) : 0;
  for (let k = 1; k <= n; k++) for (const j of [0, 1]) { const c = e.p[j] + (p[j] - e.p[j]) * k / n; e.v[j] += (380 / l * (c - e.q[j]) - 3 * (e.v[j] - .6 * (p[j] - e.p[j]) / dt) + W * s[j]) * h; e.q[j] += e.v[j] * h; }
  e.p = [...p]; e.d = [e.q[0] - p[0], e.q[1] - p[1]]; const g = Math.hypot(...e.d), m = l * .5; if (g > m) { e.d = e.d.map(x => x * m / g); e.q = [p[0] + e.d[0], p[1] + e.d[1]]; } return e.d; }
function faldaConPeso(M, cen, rumbo, L, dt, aire){ let e = M.tela; if (!e || Math.hypot(cen[0] - e.c[0], cen[1] - e.c[1]) > 20) return M.tela = { q: [cen[0], cen[1]], v: [0, 0], c: [cen[0], cen[1]], r: rumbo, g: 0, gv: 0, w: 0, d: [0, 0], f: 0 };
  if (dt <= 0) return e; const n = Math.ceil(dt / .017), h = dt / n, vc = [0, 1].map(j => (cen[j] - e.c[j]) / dt), w = (((rumbo - e.r) % 360 + 540) % 360 - 180) / dt, tope = L * .2, W = aire ? 300 * viento.v * (.75 + .35 * Math.sin(M.t * 2.3)) : 0, s = soplo();
  for (let i = 1; i <= n; i++) { for (const j of [0, 1]) { const c = e.c[j] + (cen[j] - e.c[j]) * i / n; e.v[j] += (72 * (c - e.q[j]) - 7 * (e.v[j] - .68 * vc[j]) + W * s[j]) * h; e.q[j] += e.v[j] * h; } e.gv += (-60 * e.g - 6 * e.gv - .9 * w) * h; e.g += e.gv * h; }
  e.w += (Math.min(400, Math.abs(w)) - e.w) * Math.min(1, dt * 7); e.c = [cen[0], cen[1]]; e.r = rumbo; e.g = Math.max(-22, Math.min(22, e.g)); e.d = [e.q[0] - cen[0], e.q[1] - cen[1]]; const l = Math.hypot(...e.d); if (l > tope) { e.d = e.d.map(x => x * tope / l); e.q = [cen[0] + e.d[0], cen[1] + e.d[1]]; }
  e.f += ((aire ? .075 * viento.v : 0) + Math.min(.03, Math.hypot(...vc) * .0005) - e.f) * Math.min(1, dt * 5); return e; }
// EL SOMBRERO DE PAJA, suelto: en la cabeza, en las manos o colgado (hc: el medio de la cabeza que lo llevaría; Rh: hacia dónde está puesto)
const inclinado = (Rh, gr) => { const a = gr * RAD, cs = Math.cos(a), sn = Math.sin(a); return [0, 1, 2].flatMap(i => [Rh[i * 3], Rh[i * 3 + 1] * cs + Rh[i * 3 + 2] * sn, Rh[i * 3 + 2] * cs - Rh[i * 3 + 1] * sn]); };
function paja(c, L, rad, P, V, s, hc, Rh, parte){
    const Hu = ap(Rh, [0, 0, 1]), hn = punto(Hu, V), N = 40, en = (i, q, z) => { const a = i / N * TAU; return sum(hc, ap(Rh, [Math.cos(a) * q * rad, Math.sin(a) * q * rad, z * rad])); }, aro = (q, z) => Array.from({ length: N }, (_, i) => en(i, q, z));
    const Z = .52, COPA = '#e6bd6c', REVES = '#d6a957', ala = i => 1.62 + .03 * Math.sin(i * 1.9) + .02 * Math.sin(i * 4.3), zAla = i => Z - .10 + .06 * Math.sin(i / N * TAU), borde = Array.from({ length: N }, (_, i) => P(en(i, ala(i), zAla(i))));
    const hebras = () => { if (s < 3) return; for (const i of [3, 4, 17, 18, 27]) { const a = P(en(i, ala(i) - .08, zAla(i))), b = P(en(i + (i % 2 ? .5 : -.4), ala(i) + .17, zAla(i) + (i % 2 ? .07 : -.04))); linea(c, [a, b], '#8f6a34', .8, i); } };
    const pinta = (z, qs, d) => { if (s < 3) return; for (let i = 0; i < N; i += 3) for (const q of qs) { const p = en(i + q * 7, q, z(i)); if (d && !d(p)) continue; linea(c, [P(p), P(en(i + q * 7 + 1.1, q, z(i)))], 'rgba(140,98,40,.55)', .6, i); } };
    if (parte === 'atras') { if (hn < 0) { blob(c, borde, REVES); pinta(() => Z - .05, [1.25, 1.45]); hebras(); } return; }
    // (el medio aro que mira a la cámara, de punta a punta)
    const cerca = Array.from({ length: N }, (_, i) => punto(ap(Rh, [Math.cos(i / N * TAU), Math.sin(i / N * TAU), 0]), V) > 0), i0 = cerca.findIndex((x, i) => x && !cerca[(i + N - 1) % N]), I = []; if (i0 >= 0) for (let k = -1; k <= N; k++) { I.push(i0 + k); if (k >= 0 && !cerca[(i0 + k) % N]) break; }
    if (hn >= 0 || I.length < 3) { blob(c, borde, COPA); pinta(() => Z - .03, [1.28, 1.48]); hebras(); }
    const copa = [[1.02, Z], [1.0, Z + .3], [.90, Z + .58], [.66, Z + .78], [.34, Z + .87]], alto = copa.slice(1).flatMap(([q, z]) => aro(q, z).map(P)); let Q;
    if (hn >= 0 || I.length < 3) Q = envoltura([...aro(...copa[0]).map(P), ...alto]);
    else { const arco = I.map(i => P(en(i, ...copa[0]))), a = arco[0], b = arco[arco.length - 1], up = [P(sum(hc, Hu))[0] - P(hc)[0], P(sum(hc, Hu))[1] - P(hc)[1]], h = envoltura([...alto, a, b]), ia = h.indexOf(a), ib = h.indexOf(b);
      if (ia < 0 || ib < 0) Q = envoltura([...arco, ...alto]); else { const ch = (i, j) => { const o = []; for (let k = i; ; k = (k + 1) % h.length) { o.push(h[k]); if (k === j) break; } return o; }, m_ = o => o.reduce((t, p) => t + p[0] * up[0] + p[1] * up[1], 0) / o.length, u = ch(ib, ia), v = ch(ia, ib).reverse(); Q = [...arco, ...(m_(u) > m_(v) ? u : v).slice(1, -1)]; } }
    blob(c, Q, COPA); c.save(); c.beginPath(); traza(c, Q); c.closePath(); c.clip();
    if (I.length > 2) { const ci = (q, z) => I.map(i => P(en(i, q, z))); blob(c, [...ci(1.04, Z + .02), ...ci(1.02, Z + .25).reverse()], L.hatCinta, 'rgba(40,22,18,.8)', 93); }
    for (const [q, z] of copa.slice(2)) pinta(() => z, [q * .97], p => punto(res(p, sum(hc, por(Hu, rad * (Z + .1)))), V) > .1 * rad); c.restore();
    if (hn < 0 && I.length > 2) { const de = I.map(i => P(en(i, 1.03, Z))), fu = I.map(i => P(en(i, ala(i), zAla(i)))); blob(c, recta([...de, ...[...fu].reverse()]), REVES, false); linea(c, de, INK, 1, 94); linea(c, fu, INK, 1, 95); hebras(); }
}
function dibujar(c, av, pose, o = {}){
  const s = o.s || 2; K = s / 2; KL = trazo(K); boil = Math.floor((o.t || 0) * 6);
  const r = E.armar(av, pose, { dir: o.dir ?? 4, rumbo: o.rumbo, x: o.mundo?.[0] || 0, y: o.mundo?.[1] || 0 });
  const L = o.sinRopa ? MANIQUI : av.look, m = r.m, liso = o.sinRopa || L.malla, V = haciaElOjo(o, r.pecho);
  r.apunta = pose.apunta ? sum([r.cadera[0], r.cadera[1], 0], ap(r.R0, pose.apunta)) : null;   // (hacia dónde apunta lo que tiene en la mano: la cuchara, adentro de la olla)
  const cu = o.cuelga, dtC = cu ? pulso(cu, o.t) : 0; if (cu) for (const k of ['pelo', 'melena']) (cu[k] ||= {}).aire = o.aire;   // (pelo: las trenzas; melena: el pelo suelto y los mechones de las sienes —cada uno con su memoria—)
 
  if (cu) cu.pelo.saca = pose.trenza || null;   // (se la echa atrás con la mano: Humano.trenza)
  const P = proyeccion(o, s);
  const dz = o.dz || 0, H = p => E.hondura(dz ? [p[0], p[1], p[2] + dz] : p);   // (dz: alzada —arriba del carrito—; para el orden con lo demás)
  let deBrazo = false, deMano = null; const partes = [], meter = (d, f) => partes.push({ d, f, brazo: deBrazo, mano: deMano && deMano[0], codo: deMano && deMano[1], c });   // (o.soloBrazos: nada más los brazos con la mano a más de esa altura, y lo que tienen —para pintarlos sobre una mesa que tapa el resto—)
  const fw = ap(r.R0, [0, 1, 0]), cara_a = punto(fw, V) /* (para el pelo: hacia dónde va, aunque esté tendida) */, de_frente = punto((r.pose.inclinar || 0) + (r.pose.arquear || 0) > 50 ? ap(r.giroT(m.tronco * .5), [0, 1, 0]) : fw, V);   // (echada hacia adelante, el frente es el del tronco: mira al suelo)   // (>0: mira hacia la cámara)
  // la sombra, el taburete, la almohada: antes que todo
  SOMBREAR = o.sombras !== false;
  { const a = E.pantalla(LUZ), b = E.pantalla([0, 0, 0]), dx = a[0] - b[0], dy = a[1] - b[1], l = Math.hypot(dx, dy); LP = l < .05 ? [0, -1] : [dx / l, dy / l]; }
  // el pliegue: en un doblez (rodilla, codo) el lado de adentro queda en sombra, más cuanto más se dobla
  // (recto: nada; doblado en ángulo recto o más: bien marcado); recortado a la pieza
  const pliegue = (A, B, C, rr, pieza) => {
    if (!SOMBREAR) return;
    const u = unit(res(A, B)), w = unit(res(C, B));
    const ang = Math.acos(Math.max(-1, Math.min(1, punto(u, w)))) * 180 / Math.PI, o2 = Math.max(0, Math.min(1, (165 - ang) / 85));
    if (o2 < .05) return;
    const a = P(A), b = P(B), cc = P(C), ua = unit([a[0] - b[0], a[1] - b[1], 0]), uc = unit([cc[0] - b[0], cc[1] - b[1], 0]), adentro = unit(sum(ua, uc));
    const cen = [b[0] + adentro[0] * rr * .9, b[1] + adentro[1] * rr * .9], R = rr * (1.2 + o2);
    c.save(); c.beginPath(); traza(c, pieza); c.closePath(); c.clip();
    const g = c.createRadialGradient(cen[0], cen[1], 0, cen[0], cen[1], R); g.addColorStop(0, `rgba(60,30,30,${.32 * o2})`); g.addColorStop(1, 'rgba(60,30,30,0)');
    c.fillStyle = g; c.fillRect(cen[0] - R, cen[1] - R, R * 2, R * 2); c.restore();
  };
  if (o.soloCabeza) ; else if (o.sombras !== false && E.camara.alto > 2 && typeof document !== 'undefined') { if (o.suelo) { c.save(); c.beginPath(); o.suelo.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.clip(); } sombraProyectada(c, r, P, s); if (o.suelo) c.restore(); }   // (o.suelo: el piso de la pieza, en la pantalla: la sombra no sube por la pared)
  else if (o.sombra !== false) { const g = P([r.cadera[0], r.cadera[1], 0]); if (E.camara.alto > 2) ell(c, g[0], g[1], (m.hombros + 3) * s, (m.hombros + 3) * s * Math.sin(E.camara.alto * RAD) * .76, 'rgba(30,40,20,.22)'); }   // (la sombra, aplastada según de cuán arriba se mira)
  if (pose.asiento === 'silla') {   // (la silla: una pieza más, ordenada con las otras; antes que las piernas que se le apoyan)
    const aE = pose.asientoEn ? ap(r.R0, [...pose.asientoEn, 0]) : [0, 0, 0];   // (sentándose o parándose: el banquito, en su lugar y de su alto)
    const zt = (pose.asientoEn ? E.armar(av, E.POSTURAS.sentada).cadera[2] : r.cadera[2]) - m.fondo * .95, cen = [r.cadera[0] + aE[0], r.cadera[1] + aE[1], zt], Rh = E.v.Rz(0);
    meter(Math.min(H([cen[0], cen[1], 0]), H(r.cadera) - .3), () => {
      const tapa = anillo(cen, Rh, m.cadera + 2.4, m.cadera + 2.4, 16).map(P);
      for (const a of [30, 150, 270]) { const q = sum(cen, [Math.cos(a * RAD) * (m.cadera + 1.4), Math.sin(a * RAD) * (m.cadera + 1.4), 0]); linea(c, [P(q), P([q[0], q[1], 0])], '#8a5a34', 2.2, a); }
      blob(c, tapa, '#c08a52'); });
  }
  if (pose.almohada) { const h = r.cabeza, cen = [h[0], h[1], Math.max(1.6, h[2] - m.cabeza * .8)]; meter(H(cen) - 3, () => blob(c, anillo(cen, r.R0, m.cabeza * 1.7, m.cabeza * 1.15, 16).map(P), '#f7f3ea')); }
  // ---- la ropa de las láminas (look: botas, bombacho, ancha, recogida, chaleco, suspensores, delantal, peto, faja…)
  const TR = !liso, TINTA = 'rgba(58,34,30,.5)';
  // (un punto sobre la ropa del tronco: x a su derecha, z desde la cadera; d 1: adelante, -1: atrás)
  const sobre = (x, z, d = 1, k = .92) => P(r.enT(x, d * m.fondo * k * Math.sqrt(Math.max(.1, 1 - (x / (m.hombros * 1.15)) ** 2)), z));
  // (una banda alrededor del cuerpo: la media vuelta que mira a la cámara, entre dos alturas)
  const banda = (cen, z0, a0, b0, z1, a1, b1) => { const ex = ap(r.Rs, [1, 0, 0]), ey = ap(r.Rs, [0, 1, 0]), az = Math.atan2(punto(ey, V), punto(ex, V)), aro = (z, a, b) => Array.from({ length: 13 }, (_, i) => { const t = az + (i / 12 - .5) * Math.PI * 1.04; return P(sum(sum(cen, ap(r.Rs, [0, 0, z])), sum(por(ex, Math.cos(t) * a), por(ey, Math.sin(t) * b)))); }); return [...aro(z0, a0, b0), ...aro(z1, a1, b1).reverse()]; };
  // (la caña de la bota, sobre la pierna, con sus cordones)
  const cana = l => { if (!L.botas || !TR) return; const A = r.tobillo[l], B = sum(A, por(res(r.rodilla[l], A), .29)), g = m.gPierna * s, a = P(sum(A, ap(r.Rpie[l], [0, .15, -m.tobillo * .2]))), b = P(B);
    const q0 = tubo([a, P(sum(A, por(res(B, A), .5))), b], [g * .98, g * 1.02, g * 1.14]); blob(c, q0, L.botas, false);
    c.save(); c.beginPath(); c.rect(-1e4, -1e4, 2e4, 2e4); c.ellipse(a[0], a[1], g * 1.25, g * 1.25, 0, 0, TAU); c.clip('evenodd'); sketch(c, q0, true, 44 + l, INK); c.restore();
    const ade = ap(r.Rp[l], [0, 1, 0]), vf = punto(ade, V); if (s > 3 && vf > -.1) for (const t of [.1, .36, .62]) { const q = sum(sum(A, por(res(B, A), t)), por(ade, m.gPierna * .95)), ex = por(ap(r.Rp[l], [1, 0, 0]), .42); linea(c, [P(sum(q, ex)), P(sum(q, [0, 0, -.25])), P(res(q, ex))], 'rgba(40,22,18,.7)', .7, l + 41); } };
  // ---- piernas y zapatos
  const pierna = l => () => {
    const col = L.falda ? (L.medias || L.skin) : (L.pantalon || L.dressD);
    const pant = sum(r.rodilla[l], por(res(r.tobillo[l], r.rodilla[l]), .32)), fina = L.falda, ini = sum(r.cad[l], por(res(r.rodilla[l], r.cad[l]), fina ? .55 : .3));   // (la pantorrilla; y el muslo, desde bajo la ropa)
    const t = tubo([ini, r.rodilla[l], pant, r.tobillo[l]].map(P), [m.gPierna * (fina ? 1.0 : 1.1) * s, m.gPierna * .95 * s, m.gPierna * (fina ? .98 : .97) * s, m.gPierna * (fina ? .66 : .85) * s]);
    blob(c, t, col); pliegue(r.cad[l], r.rodilla[l], r.tobillo[l], m.gPierna * s, t); cana(l);
  };
  const zapato = l => () => {   // (la caña, el empeine que baja a la punta, y la suela)
    const a = P(r.talon[l]), b = P(r.punta[l]), k = P(r.tobillo[l]), g = m.tobillo * s, col = (TR && L.botas) || L.zapatos || '#5b3a28';
    const md = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], ux = k[0] - md[0], uy = k[1] - md[1], ul = Math.hypot(ux, uy) || 1, up = [ux / ul, uy / ul];
    const cuerpo = envoltura([...elipse(a[0], a[1], g * 1.08, g * 1.05, 12), ...elipse(b[0], b[1], g * 1.08, g * .88, 12), ...elipse(k[0], k[1], g * 1.05, g * .9, 12)]);
    blob(c, cuerpo, col);
    c.save(); c.beginPath(); traza(c, cuerpo); c.closePath(); c.clip(); c.beginPath(); c.rect(-1e4, -1e4, 2e4, 2e4); traza(c, cuerpo, up[0] * g * .42, up[1] * g * .42); c.closePath(); c.fillStyle = 'rgba(40,22,18,.38)'; c.fill('evenodd'); c.restore();
    if (s > 3) { const q = [-1, 0, 1].map(x => [k[0] - up[1] * x * g * 1.0 - up[0] * g * (.15 + .25 * (1 - x * x)), k[1] + up[0] * x * g * 1.0 - up[1] * g * (.15 + .25 * (1 - x * x))]); linea(c, q, 'rgba(50,28,20,.6)', .6, l + 31); } };
  for (const l of [0, 1]) meter(H(r.punta[l]) - .2, zapato(l));
  // ---- el tronco (y la falda, o el abrigo)
  const talle = L.falda ? .46 : m.contorno ? .47 : .3, cint = r.enT(0, 0, m.tronco * talle);
  const hombros = anillo(sum(r.pecho, ap(r.Rs, [0, 0, -1.2])), r.Rs, m.hombros + m.gBrazo * .5, m.fondo * .9);
  const Rc = r.giroT(m.tronco * talle), cintura = anillo(cint, Rc, L.falda ? m.cintura * 1.12 : Math.max(m.cintura, m.cadera * (m.contorno ? 1.12 : 1.1)), m.fondo * .85);
  // el busto y la cola (los glúteos): dos esferas cada uno, para que el contorno salga redondo
  const esfera = (cen, R, rr, n = 14) => { const out = []; for (const el of [-70, -40, -10, 20, 50]) for (let k = 0; k < n; k++) { const az = k / n * TAU, ce = Math.cos(el * RAD); out.push(sum(cen, ap(R, [Math.cos(az) * ce * rr, Math.sin(az) * ce * rr, Math.sin(el * RAD) * rr]))); } return out; };
  const pechoC = sd => r.enT(sd * m.hombros * .37, m.fondo * .6 + m.busto, m.tronco * .7), pechoR = m.hombros * (.2 + .12 * m.busto);
  const busto = m.busto > .05 ? [-1, 1].flatMap(sd => esfera(pechoC(sd), r.Rs, pechoR)) : [];
  // cada glúteo, una gota: abajo redondo y lleno (la curva que se mete en el muslo), arriba se alarga y se aplana
  // para fundirse con la espalda; alto, bajo la cintura
  // son parte de la pierna: cada uno va colgado de su cadera y gira a medias con el muslo (al andar, al sentarse,
  // al subir la pierna se van con ella)
  const X0 = [ap(r.R0, [1, 0, 0]), ap(r.R0, [0, 1, 0]), ap(r.R0, [0, 0, 1])], CON = .55;
  const enPierna = (sd, loc) => {   // (loc: en el cuerpo quieto, desde la cadera del medio)
    const l = sd > 0 ? 1 : 0, h = res(r.cad[l], r.cadera), q = res(loc, X0.map(e => punto(h, e)));
    return sum(r.cad[l], sum(por(ap(r.R0, q), 1 - CON), por(ap(r.Rt[l], q), CON)));
  };
  const colaL = sd => [sd * m.cadera * .43, -(m.fondo * .45 + m.cola * .55), -.7], colaR = m.cadera * (.44 + .08 * m.cola);
  const colaC = sd => enPierna(sd, colaL(sd));
  const gota = sd => { const out = [], c0 = colaL(sd), rr = colaR; for (const el of [-80, -55, -30, -5, 20, 45, 70]) for (let k = 0; k < 14; k++) {
      const az = k / 14 * TAU, ce = Math.cos(el * RAD), arriba = el > 0 ? Math.sin(el * RAD) : 0;
      out.push(enPierna(sd, sum(c0, [Math.cos(az) * ce * rr * (.95 - .12 * arriba), Math.sin(az) * ce * rr * (1 - .45 * arriba), Math.sin(el * RAD) * rr * (el > 0 ? 1.5 : .95)])));
    } return out; };
  const cola = m.cola > .05 ? [-1, 1].flatMap(gota) : [];
  const panza = m.gordura ? anillo(r.enT(0, m.gordura * 1.4, m.tronco * .48), r.Rs, m.hombros * (1 + .1 * m.gordura) + .6, m.fondo * 1.08) : [];   // (gordita: el vientre y el pecho)
  // la cadera y las dos piernas, de una pieza (sin la costura de la ingle): primero todas las líneas, encima todos los
  // rellenos; sólo la pierna de adelante, donde tapa a la otra, vuelve a marcar su borde
  const ejePierna = l => {   // (el muslo lleno arriba, la rodilla, la pantorrilla hacia atrás, el tobillo fino)
    const A = r.cad[l], B = r.rodilla[l], C = r.tobillo[l], g = m.gPierna * s, en = (p, q, t, d, k) => sum(sum(p, por(res(q, p), t)), por(d, k * m.gPierna)), ade = ap(r.Rt[l], [0, 1, 0]), atr = ap(r.Rp[l], [0, -1, 0]);
    return tubo([A, en(A, B, .3, ade, .22), en(A, B, .72, ade, .2), en(B, B, 0, ade, .1), en(B, C, .16, atr, .30), en(B, C, .32, atr, .44), en(B, C, .50, atr, .32), en(B, C, .74, atr, .10), C].map(P), [1.62, 1.52, 1.10, .92, 1.08, 1.15, 1.02, .70, .50].map(k => k * g)); };
  let pelvisM = null, faldonM = null, piernasM = [];   // (sin ropa: la pelvis, para que el tronco se pegue a ella sin costura)
  const cuerpoBajo = (pelvis, colP) => {
    const col = L.malla || (o.sinRopa && m.contorno) ? L.dress : L.falda ? (L.medias || L.skin) : (L.pantalon || L.dressD), orden = H(r.rodilla[0]) < H(r.rodilla[1]) ? [0, 1] : [1, 0];
    const pi = orden.map(l => m.contorno ? ejePierna(l) : TR && L.bombacho ? tubo([sum(r.cad[l], por(res(r.rodilla[l], r.cad[l]), .14)), sum(r.cad[l], por(res(r.rodilla[l], r.cad[l]), .7)), r.rodilla[l], sum(r.rodilla[l], por(res(r.tobillo[l], r.rodilla[l]), .1)), sum(r.rodilla[l], por(res(r.tobillo[l], r.rodilla[l]), .17))].map(P), [1.25, 1.34, 1.36, 1.3, 1.02].map(k => k * m.gPierna * s)) : tubo([sum(r.cad[l], por(res(r.rodilla[l], r.cad[l]), liso ? 0 : .14)), r.rodilla[l], r.tobillo[l]].map(P), [m.gPierna * (liso ? 1.2 : 1.14) * s, m.gPierna * s, m.gPierna * .8 * s]));
    if (TR && L.bombacho) for (const l of orden) { const pa = (t, k = 0) => P(sum(sum(r.rodilla[l], por(res(r.tobillo[l], r.rodilla[l]), t)), por(ap(r.Rp[l], [0, -1, 0]), k))); blob(c, tubo([pa(.04), pa(.32, .25), pa(1)], [1, 1, .74].map(k => k * m.gPierna * .92 * s)), L.medias || L.skin); cana(l); }
    piernasM = pi; const camino = q => { c.beginPath(); traza(c, q); c.closePath(); };
    [pi[0], pelvis, pi[1]].forEach((q, i) => sketch(c, q, true, 61 + i, INK, m.contorno ? 1.6 : 1));
    [[pi[0], col, orden[0]], [pelvis, colP], [pi[1], col, orden[1]]].forEach(([q, f, l]) => { camino(q); c.fillStyle = f; c.fill(); if (!(liso && (m.contorno || q === pelvis))) sombra(c, q); if (l != null) pliegue(r.cad[l], r.rodilla[l], r.tobillo[l], m.gPierna * s, q); });
    c.save(); camino(pi[0]); c.clip(); c.beginPath(); c.rect(-1e4, -1e4, 2e4, 2e4); traza(c, pelvis); c.closePath(); c.clip('evenodd'); c.beginPath(); sketch(c, pi[1], true, 63); c.restore();
    if (m.cola > .05 && de_frente < .2) {   // (la cola, de atrás: sombra bajo cada glúteo y la raya del medio)
      const rp = colaR * s;
      // cada glúteo, una pieza propia: su redondel encima de la cadera, con línea sólo en la curva de abajo (arriba se
      // funde con la espalda); primero el de más lejos, así el de cerca tapa su curva
      for (const sd of [-1, 1].sort((a, b) => H(colaC(a)) - H(colaC(b)))) {
        const p = P(colaC(sd)), con = envoltura(gota(sd).map(P));
        camino(con); c.fillStyle = colP; c.fill();
        // la línea, sólo en la curva de abajo: los puntos del contorno bajo el centro, en orden (empezando arriba)
        let x0 = Infinity, x1 = -Infinity, y1 = -Infinity; for (const [x, y] of con) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
        const ex = (x0 + x1) / 2, rx = (x1 - x0) / 2 * .97, ry = Math.max(rp * .3, y1 - p[1]) * .97, arco = [];   // (una media elipse que calza con la parte de abajo)
        for (let g = 25; g <= 155; g += 26) arco.push([ex + Math.cos(g * RAD) * rx, p[1] + Math.sin(g * RAD) * ry]);
        sketch(c, arco, false, 81 + sd, 'rgba(70,42,26,.55)', .75);
      }
      c.save(); camino(pelvis); c.clip();
      if (SOMBREAR) for (const sd of [-1, 1]) {
        const p = P(colaC(sd)), up = rp * .35;
        lunaSuave(c, p, rp, up);
      }
      const mid = por(sum(colaC(-1), colaC(1)), .5), atras = ap(r.R0, [0, -1, 0]);
      const a = sum(sum(mid, por(atras, colaR * .55)), [0, 0, colaR * .55]), b = sum(sum(mid, por(atras, colaR * .75)), [0, 0, -colaR * .7]);
      if (SOMBREAR) {   // (la raya del medio: sólo sombra, una mancha angosta y difusa a lo largo)
        const pa = P(a), pb = P(b), cx = (pa[0] + pb[0]) / 2, cy = (pa[1] + pb[1]) / 2, lg = Math.hypot(pb[0] - pa[0], pb[1] - pa[1]) / 2, ang = Math.atan2(pb[1] - pa[1], pb[0] - pa[0]), an = colaR * s * .3;
        for (const [k, al] of [[1, .05], [.65, .06], [.35, .07], [.15, .07]]) { c.beginPath(); c.ellipse(cx, cy, lg * (.8 + .2 * k), an * k, ang, 0, TAU); c.fillStyle = `rgba(60,30,40,${al})`; c.fill(); }
      }
      c.restore();
    }
  };
  if (L.falda) {
    const ro = r.rodilla, to = [0, 1].map(l => r.tobillo[l]);
    const lar = L.largo ?? .3, h0 = por(sum(ro[0], ro[1]), .5), h1 = por(sum(to[0], to[1]), .5), sigue = sum(h0, por(res(h1, h0), lar));
    // una falda larga cuelga: si los muslos van hacia abajo (de pie, andando), el ruedo queda bajo la cadera y cubre
    // las dos piernas aunque vayan abiertas; sentada, sigue a las rodillas
    const abajo = Math.max(0, Math.min(1, ((r.cadera[2] - h0[2]) / m.muslo - .45) / .35)), cuelga = lar > .6 ? abajo : 0;
    const zr = Math.min(to[0][2], to[1][2]) + (1 - lar) * m.pierna + m.tobillo * .4;
    const quieto = cuelga ? sum(por(sigue, 1 - cuelga), por([r.cadera[0] * .6 + h1[0] * .4, r.cadera[1] * .6 + h1[1] * .4, zr], cuelga)) : sigue;
    const tl = cu && faldaConPeso(cu, quieto, Math.atan2(fw[0], fw[1]) / RAD, largo(res(quieto, cint)), dtC, o.aire), [tx, ty] = tl ? tl.d.map(v => v * abajo) : [0, 0], cen = [quieto[0] + tx, quieto[1] + ty, quieto[2] + (tx * tx + ty * ty) / 14];   // (lo que se atrasa, o la lleva el viento; sentada, no)
    const eje = unit(res(cen, cint)), dx = ap(r.R0, [1, 0, 0]), e1 = unit(res(dx, por(eje, punto(dx, eje)))), e2 = cruz(eje, e1);
    const abierto = Math.max(largo(res(r.rodilla[0], r.rodilla[1])), cuelga ? Math.hypot(to[0][0] - to[1][0], to[0][1] - to[1][1]) : 0) / 2;
    const ab = Math.max(m.cadera * 1.75, abierto + m.gPierna + 1.6, m.L * .29 * abajo) * (L.vuelo || 1) * (1 + (tl ? Math.min(.15, tl.w * .0006) * abajo : 0)), gi = tl ? tl.g * RAD * abajo : 0, on = tl ? tl.f * abajo : 0, abr = a => ab * (1 + (on ? on * (Math.sin(3 * a + o.t * 5.2) + .5 * Math.sin(5 * a - o.t * 3.7)) : 0));   // (gi: lo que se enrosca al girar; on: lo que ondea el ruedo)
    const ruedoP = Array.from({ length: 16 }, (_, k) => { const a = k / 16 * TAU, b = abr(a); return sum(cen, sum(por(e1, Math.cos(a) * b), por(e2, Math.sin(a) * b * .85))); });
    const cin2 = [...anillo(sum(r.cadera, ap(r.R0, [0, 0, -.6])), r.R0, m.cadera * 1.0, m.fondo * .9), ...anillo(r.enT(0, 0, m.tronco * (talle - .01)), Rc, m.cintura * 1.09, m.fondo * .82)];   // (sube hasta la cintura: sin hueco con el tronco)
    meter(H(sum(cint, por(res(cen, cint), .5))), () => {
      if (cuelga < .5) for (const l of (punto(res(r.rodilla[0], r.rodilla[1]), V) > 0 ? [1, 0] : [0, 1])) pierna(l)();   // (las piernas, debajo de la falda; si es larga y cuelga, no se ven)
      const fal = deTela([...cin2, ...cola, ...ruedoP, ...(cuelga > .9 ? [] : [0, 1].flatMap(l => esfera(r.rodilla[l], r.R0, m.gPierna * 1.15, 8)))].map(P));   // (las rodillas, siempre adentro)
      blob(c, fal, L.dress);
      {   // (los pliegues: unos nacen fruncidos en la cintura, otros suben desde el ruedo; y la bastilla)
        const arr = a => sum(cint, sum(por(e1, Math.cos(a) * m.cintura * .95), por(e2, Math.sin(a) * m.fondo * .82))), aba = a0 => { const a = a0 + gi, b = abr(a); return sum(cen, sum(por(e1, Math.cos(a) * b), por(e2, Math.sin(a) * b * .85))); };
        const nor = a => punto(unit(sum(por(e1, Math.cos(a)), por(e2, Math.sin(a)))), V), en = (a, t, j = 0) => { const p = P(sum(por(arr(a), 1 - t), por(aba(a + j), t))); return p; };
        const tinta = 'rgba(58,34,30,.5)', w = s > 3 ? .75 : .6; c.save(); c.beginPath(); traza(c, fal); c.closePath(); c.clip();
        for (let k = 0; k < 12; k++) { const a = (k + .5) / 12 * TAU, v = nor(a); if (v < .22) continue;
          if (k % 2) linea(c, [en(a, .10), en(a, .24, .02), en(a, .40 + .08 * (k % 3), .05)], tinta, w, k + 5);
          else if (s > 1.4 && (s > 3 || k % 4)) linea(c, [en(a, .97), en(a, .78, -.03), en(a, .56 - .07 * (k % 3), -.05)], tinta, w, k + 5); }
        if (s > 3) { const b = []; for (let k = 0; k <= 32; k++) { const a = k / 32 * TAU; b.push([a, nor(a)]); } let i0 = b.findIndex(([, v], i) => v > 0 && b[(i + 32) % 33][1] <= 0); if (i0 < 0) i0 = 0;
          const run = []; for (let i = 0; i < 33; i++) { const [a, v] = b[(i0 + i) % 33]; if (v > 0) run.push(en(a, .925)); else break; } if (run.length > 3) linea(c, run, 'rgba(58,34,30,.32)', .6, 77); }
        c.restore(); }
      if (TR && L.delantal) {   // (el delantal de las láminas: da la vuelta casi entero y se abre atrás, con el lazo)
        const D_ = L.delantal, sg = -1, N = 72, al = D_.largo || .87, en = (a, t) => { const u = por(e1, Math.cos(a)), w = por(e2, Math.sin(a)); return P(sum(por(sum(cint, sum(por(u, m.cintura * 1.1), por(w, m.fondo * .9))), 1 - t), por(sum(cen, sum(por(e1, Math.cos(a + gi) * abr(a + gi) * 1.01), por(e2, Math.sin(a + gi) * abr(a + gi) * .86))), t))); };
        const ok = Array.from({ length: N }, (_, k) => { const a = (k + .5) / N * TAU, f = Math.sin(a) * sg, n = punto(unit(sum(por(e1, Math.cos(a)), por(e2, Math.sin(a)))), V); return n > -.12 && f > -Math.cos((D_.abre || 30) * RAD); });
        c.save(); c.beginPath(); traza(c, fal); c.closePath(); c.clip();
        if (ok.some(x => x)) { const i0 = ok.every(x => x) ? 0 : ok.findIndex((x, i) => x && !ok[(i + N - 1) % N]); let run = [];
          const cierra = () => { if (run.length > 1) { const bajo = run.map(a => en(a, al)), alto = run.map(a => en(a, .0)).reverse(); blob(c, recta([...bajo, ...alto]), D_.col, true, 47);
              for (let i = 3; i < run.length - 2; i += 7) { const a = run[i]; linea(c, i % 2 ? [en(a, .03), en(a, .16), en(a, .3)] : [en(a, al - .02), en(a, .62), en(a, .42)], 'rgba(58,34,30,.38)', .65, i); } } run = []; };
          for (let k = 0; k < N; k++) { const i = (i0 + k) % N; if (ok[i]) run.push((i + .5) / N * TAU); else cierra(); } cierra(); }
        c.restore(); sketch(c, fal, true, semilla(fal.length, 3, 5), INK); }
      const fwF = cruz(por(eje, -1), e1);   // (el frente de la falda: de pie, adelante; sentada, arriba; de guata, contra el suelo)
      if (L.apron && punto(fwF, V) > -.25) {   // (el delantal: por delante)
        const ruedoD = Array.from({ length: 16 }, (_, k) => sum(sum(cen, por(eje, -1.2)), sum(por(e1, Math.cos(k / 16 * TAU) * ab * .62), por(e2, Math.sin(k / 16 * TAU) * ab * .85 + .4))));
        const del = deTela([...anillo(sum(cint, por(fwF, m.fondo * .7)), Rc, m.cadera * .7, .2, 8), ...ruedoD.filter(p => punto(res(p, cen), fwF) > ab * .2)].map(P));
        blob(c, del, L.apron);
      }
    });
  } else {
    const unidas = L.pantalon || liso;
    if (!unidas) for (const l of [0, 1]) meter(H(r.rodilla[l]) - .1, pierna(l));
    const faldon = anillo(sum(r.cadera, ap(r.R0, [0, 0, -m.muslo * .4])), r.R0, m.cadera + 1.9, m.fondo + .7);   // (los faldones del abrigo)
    if (L.pantalon) {   // (pantalones: la parte de la cadera, ajustada)
      const tiro = anillo(r.enT(0, 0, m.tronco * .27), r.Rs, m.cintura * 1.02, m.fondo * .88)   /* (hasta la cintura: que no quede hueco con el tronco) */, ingle = anillo(sum(r.cadera, ap(r.R0, [0, 0, -m.muslo * .16])), r.R0, m.cadera + m.gPierna * .82, m.fondo * .95);
      meter(H(r.cadera) + .05, () => { cuerpoBajo(envoltura([...tiro, ...ingle, ...cola].map(P)), L.pantalon); { const pr = tiro.filter(p => punto(res(p, r.cadera), V) > 0); if (pr.length > 3) linea(c, pr.map(P), TR && L.camisa ? TINTA : 'rgba(40,50,80,.5)', .8, 5); } });
    } else if (liso) {   // (el maniquí, o una malla: la pelvis, con su cola)
      const ingle = anillo(sum(r.cadera, ap(r.R0, [0, 0, -1.2])), r.R0, m.cadera + m.gPierna * (m.contorno ? 1.50 : .8), m.fondo * .9);
      meter(H(r.cadera) + .05, () => { pelvisM = envoltura([...cintura, ...ingle, ...cola].map(P)); cuerpoBajo(pelvisM, L.dress); });
    } else meter(H(r.cadera) + .05, () => { faldonM = deTela([...cintura, ...faldon, ...cola].map(P)); blob(c, faldonM, L.dress); });
  }
  // (el tronco, con la caída del cuello a los hombros)
  const trapecio = anillo(sum(r.pecho, ap(r.Rs, [0, 0, m.gBrazo * .95])), r.Rs, m.hombros * .60, m.fondo * .5, 10);
  let troncoQ = null; const troncoP = () => troncoQ || (troncoQ = deTela([...hombros, ...trapecio, ...panza, ...busto, ...cintura].map(P)));   // (una vez por dibujo: lo usan también los dos hombros)
  // el busto: con la luz de arriba, una media luna de sombra bajo cada pecho, dentro del tronco
  const pechos = () => {
    if (!SOMBREAR) return;
    const tr = envoltura([...hombros, ...panza, ...busto, ...cintura].map(P)), rp = pechoR * s;
    c.save(); c.beginPath(); traza(c, tr); c.closePath(); c.clip();
    for (const sd of [-1, 1]) {
      const q = pechoC(sd);
      if (punto(res(q, r.pecho), V) < -m.fondo * .3) continue;
      const p = P(q), up = Math.max(.25, Math.sin(Math.max(0, E.camara.alto) * RAD) * .3 + .25) * rp;
      lunaSuave(c, p, rp, up);
    }
    c.restore();
  };
  // (lo que va encima del tronco: el peto con sus tirantes, los botones, la faja, los suspensores, el chaleco)
  const traje = () => {
    const T = m.tronco, zc = T * talle, h = m.hombros, clip = f => { c.save(); c.beginPath(); traza(c, troncoP()); c.closePath(); c.clip(); f(); c.restore(); }, cinta = (q, w, col, sd = 9) => { const iz = [], de = []; q.forEach((p, i) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(q.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * w * s, ny = (b[0] - a[0]) / l * w * s; iz.push([p[0] + nx, p[1] + ny]); de.push([p[0] - nx, p[1] - ny]); }); blob(c, [...iz, ...de.reverse()], col, 'rgba(58,34,30,.75)', sd); };
    const caras = [1, -1].filter(d => d * de_frente > -.12);
    if (L.camisa) clip(() => { if (de_frente > .05) { linea(c, [sobre(0, T * .98), sobre(0, T * .6), sobre(0, 0)], TINTA, .7, 15); if (s > 3 && !L.chaleco) for (const t of [.84, .7, .56, .42]) { const b = sobre(.45, T * t); ell(c, b[0], b[1], .28 * s, .28 * s, '#fffaf0', true); } } });
    if (L.suspensores) clip(() => { for (const d of caras) for (const x of [-1, 1]) { const q = [1.02, .9, .7, .5, .34].map((t, i) => sobre(x * h * (.56 - .03 * i) * (d < 0 ? 1 - i * .16 : 1), T * t, d, 1)); cinta(q, .5, L.suspensores, 21 + x); if (d > 0 && s > 3) { const b = q[4]; blob(c, recta([[-.55, -.9], [.55, -.9], [.4, .9], [-.4, .9]].map(([a, e]) => [b[0] + a * s, b[1] + e * s])), '#d9a441', 'rgba(58,34,30,.75)', 25); } } });
    if (L.botones && de_frente > .15 && s > 2) for (const t of [.84, .74, .64]) { const b = sobre(0, T * t, 1, 1 + .1 * m.gordura); ell(c, b[0], b[1], .3 * s, .3 * s, L.botones, true); }
    const Dl = L.delantal; if (Dl?.peto) clip(() => { for (const d of caras) { const w = h * (d > 0 ? .7 : .5), z1 = T * .8;
        if (d > 0) blob(c, recta([sobre(-w, zc - .6, d, 1), sobre(-w, z1, d, 1), sobre(0, z1, d, 1), sobre(w, z1, d, 1), sobre(w, zc - .6, d, 1)]), Dl.col, 'rgba(58,34,30,.75)', 31);
        for (const x of [-1, 1]) { const q = (d > 0 ? [.74, .88, 1.03] : [zc / T - .03, .7, .88, 1.03]).map(t => sobre(x * (w + (h * .78 - w) * Math.max(0, (t - .6) / .43)), T * t, d, 1)); cinta(q, .55, Dl.col, 33 + x); if (d > 0) { const a = q[0]; ell(c, a[0] - x * .25 * s, a[1] + .3 * s, .55 * s, .6 * s, Dl.col); } } } });
    if (L.faja && L.falda) blob(c, banda(cint, -.62, m.cintura * 1.2, m.fondo * .98, .62, m.cintura * 1.15, m.fondo * .95), L.faja, 'rgba(58,34,30,.85)', 35);
    if (L.chaleco) { // (abierto adelante: se ve la camisa hasta el pantalón)
      const ruedo = anillo(r.enT(0, 0, T * .04), r.Rs, Math.max(m.cadera * 1.22, h * .86), m.fondo * 1.02), cu = deTela([...hombros, ...trapecio, ...cintura, ...ruedo].map(P)); blob(c, cu, L.chaleco);
      if (de_frente > -.1) { c.save(); c.beginPath(); traza(c, cu); c.closePath(); c.clip(); const zb = -T * .04, bo = t => h * (t > .5 ? .3 + .1 * (t - .5) / .5 : .3 + .16 * (.5 - t) / .5), ts = [1.12, .9, .7, .5, .36, .2, 0], ab = d => ts.map(t => sobre(d * bo(t), t * T + (t ? 0 : zb), 1, 1.04)), iz = ab(-1), de = ab(1), cam = [...iz.slice(0, 5), ...de.slice(0, 5).reverse()], pan = [...iz.slice(4), ...de.slice(4).reverse()];
        for (const [q, col] of [[cam, L.camisa], [pan, L.pantalon]]) { c.beginPath(); traza(c, recta(q)); c.closePath(); c.fillStyle = col; c.fill(); }
        linea(c, iz, 'rgba(58,34,30,.85)', .9, 51); linea(c, de, 'rgba(58,34,30,.85)', .9, 52); linea(c, [iz[4], de[4]], TINTA, .8, 53); linea(c, [sobre(0, T), sobre(0, T * .7), sobre(0, T * .38)], TINTA, .7, 54);
        if (s > 3) { for (const t of [.84, .66, .48]) { const b = sobre(.4, T * t, 1, 1.04); ell(c, b[0], b[1], .26 * s, .26 * s, '#a9bfdc', true); } for (const x of [-1, 1]) linea(c, [sobre(x * h * .82, T * .25, 1, 1), sobre(x * h * .52, T * .23, 1, 1)], 'rgba(20,10,8,.6)', .9, 55 + x); }
        c.restore(); } }
  };
  // (el lazo del delantal, atrás de la cintura: el nudo, dos orejas y dos puntas que caen)
  if (TR && L.delantal && de_frente < .3 && Math.abs((pose.inclinar || 0) + (pose.arquear || 0)) < 50) { const at = sum(cint, por(fw, -m.fondo * 1.02)), ex = ap(r.R0, [1, 0, 0]), sw = cu?.tela && Math.abs(pose.inclinar || 0) < 30 ? por([...cu.tela.d, 0], .6) : [0, 0, 0], sx = punto(sw, ex), sy = Math.max(0, -punto(sw, fw)), en = (x, y, z) => { const k = Math.max(0, -z) / 6.5; return P(sum(at, sum(sum(por(ex, x + sx * k), por(fw, -y - sy * k)), [0, 0, z]))); };   // (las puntas del lazo van con la falda)
    meter(H(at) + 1.2, () => { const col = L.delantal.col, li = 'rgba(58,34,30,.8)';
      for (const d of [-1, 1]) blob(c, [en(d * .2, .2, 0), en(d * .8, .7, -2.6), en(d * .9, .8, -6), en(d * 1.7, 2, -6.5), en(d * 2.5, 3, -5.9), en(d * 2, 2.2, -2.4), en(d * .6, .8, .1)], col, li, 61 + d);
      for (const d of [-1, 1]) blob(c, [en(0, .3, .1), en(d * 1.1, .9, 1.4), en(d * 2.3, 2.4, 1.3), en(d * 3, 2.7, -.4), en(d * 1.9, 1.7, -1.1), en(0, .3, -.3)], col, li, 64 + d);
      const k = en(0, .6, 0); ell(c, k[0], k[1], .62 * s, .7 * s, col, true); }); }
  meter(H(sum(r.pecho, por(res(r.cadera, r.pecho), .4))) + .1, () => {
    if (L.corta) {   // (polera corta: el vientre se ve entre la polera y el pantalón)
      blob(c, envoltura([...hombros, ...panza, ...busto, ...cintura].map(P)), L.skin);
      const ruedo = anillo(r.enT(0, m.gordura * .8 + m.busto * .3, m.tronco * .56), r.Rs, m.hombros * .9 + m.busto * .15, m.fondo * .95 + m.busto * .25);
      blob(c, envoltura([...hombros, ...busto, ...ruedo].map(P)), L.dress);
      if (de_frente > .3) { const om = P(sum(r.enT(0, 0, m.tronco * .34), por(ap(r.Rs, [0, 1, 0]), m.fondo * .9))); ell(c, om[0], om[1], .5 * K, .7 * K, 'rgba(150,90,70,.6)'); }   // (el ombligo)
    } else if (pelvisM) {   // (sin ropa: el contorno del tronco, salvo donde cae sobre la pelvis; así son una pieza)
      const tr = m.contorno ? troncoP() : envoltura([...hombros, ...panza, ...busto, ...cintura].map(P));
      c.save(); c.beginPath(); c.rect(-1e4, -1e4, 2e4, 2e4); traza(c, pelvisM); c.closePath(); c.clip('evenodd');
      sketch(c, tr, true, 71, INK, m.contorno ? 1.6 : 1); c.restore();
      c.beginPath(); traza(c, tr); c.closePath(); c.fillStyle = L.dress; c.fill(); sombraUnion(c, m.contorno ? [tr, pelvisM, ...piernasM] : [tr, pelvisM]);
    } else if (faldonM) {   // (abrigo o camisa: sin costura en la cintura; la abertura de adelante, con botones)
      const tr = troncoP(); contornoSalvo(c, tr, faldonM); c.beginPath(); traza(c, tr); c.closePath(); c.fillStyle = L.dress; c.fill(); sombraUnion(c, [tr, faldonM]);
      if (de_frente > .2) { const ad = ap(r.Rs, [0, 1, 0]), pu = z => P(sum(r.enT(.35, 0, z), por(ad, m.fondo * .88))), z0 = -m.muslo * .36, z1 = m.tronco * .86;
        linea(c, [pu(z1), pu((z0 + z1) / 2), pu(z0)], 'rgba(40,26,26,.6)', .75, 15);
        if (s > 3) for (const t of [.12, .38, .64, .88]) { const b = P(sum(r.enT(-.45, 0, z1 + (z0 - z1) * t), por(ad, m.fondo * .88))); ell(c, b[0], b[1], .3 * s, .3 * s, 'rgba(40,26,26,.75)'); } }
    } else blob(c, troncoP(), (TR && L.camisa) || L.dress);
    if (m.busto > .05 && !m.contorno) pechos();
    if (L.apron && L.falda && de_frente > 0) blob(c, deTela([...anillo(sum(sum(r.pecho, ap(r.Rs, [0, 0, -4])), por(fw, m.fondo * .8)), r.Rs, m.hombros * .55, .2, 8), ...anillo(sum(cint, por(fw, m.fondo * .8)), r.Rs, m.cadera * .7, .2, 8)].map(P)), L.apron);
    if (TR) traje();
    if (L.brooch && de_frente > .2 && !(TR && L.encaje)) { const b = P(sum(sum(r.pecho, ap(r.Rs, [0, 0, -1.6])), por(ap(r.Rs, [0, 1, 0]), m.fondo))); ell(c, b[0], b[1], 1.1 * s, 1.1 * s, '#d9a441', true); }
  });
  // ---- el cuello y el cuello de la ropa. Nace del pecho (m0: las medidas de partida del cuerpo): al alargarlo o acortarlo, lo que cambia es lo que asoma;
  // su grosor sigue a la cabeza a medias (kc), y el escote, al cuello —no a los hombros—
  const m0 = av.medidas ? E.medidas({ ...av, medidas: null }) : m, kc = Math.sqrt(m0.cabeza / m.cabeza), base = r.pecho && sum(r.pecho, ap(r.Rs, [0, 0, m0.cuello - m0.cabeza * .42]));
  meter(Math.min(H(r.pecho) + .2, H(r.cabeza) + .1), () => {   // (nunca sobre la cara: al mirar hacia arriba le tapaba el mentón)
    blob(c, capsula(P(sum(r.pecho, ap(r.Rs, [0, 0, Math.min(m.cuello, m0.cuello) * .5 + m0.cabeza * .1]))), P(sum(r.cuello, ap(r.Rh, [0, 0, 1]))), 1.1 * s * m.cabeza * kc / 8 * (FORMAS[av.rostro || av.tipo]?.cuello ?? 1) * (1 + .8 * (m.gordura || 0)), 1 * s * m.cabeza * kc / 8 * (FORMAS[av.rostro || av.tipo]?.cuello ?? 1) * (1 + .8 * (m.gordura || 0))), L.skin, false); });
  const h_ = m.hombros; meter(H(r.pecho) + .2, () => {
    if (TR && L.cuelloAlto) { const R = m.cabeza * kc * .36, z1 = Math.min(1.9, m.cuello * .66); blob(c, banda(r.pecho, -.2, R * 1.35, R * 1.3, z1, R * 1.08, R * 1.05), L.cuelloAlto, 'rgba(58,34,30,.85)', 71); }
    if (TR && L.cuelloCamisa) { const R = m.cabeza * kc * .37, z1 = Math.min(1.2, m.cuello * .45), pc = (x, y, z) => P(sum(r.pecho, ap(r.Rs, [x, y, z]))); if (de_frente < .15) blob(c, banda(r.pecho, -.3, R * 1.5, R * 1.4, z1, R * 1.1, R * 1.1), L.cuelloCamisa, 'rgba(58,34,30,.85)', 72);
      if (de_frente > -.3) for (const d of (punto(ap(r.Rs, [1, 0, 0]), V) > 0 ? [-1, 1] : [1, -1])) blob(c, recta([pc(d * .12, R * 1.25, -.15), pc(d * R * 1.02, R * .3, z1), pc(d * R * 1.75, R * .2, -.1), pc(d * R * 1.15, R * 1.7, -1.9)]), L.cuelloCamisa, 'rgba(58,34,30,.85)', 73 + d); }
    if (TR && L.encaje) { const R = m.cabeza * kc * .5, a1 = Math.min(h_ * .78, R * 2), n = 28, q = anillo(sum(r.pecho, ap(r.Rs, [0, .1, -.9])), r.Rs, a1, m.fondo * 1.02, n).map((p, k) => P(k % 2 ? p : sum(p, ap(r.Rs, [0, 0, -.45])))); blob(c, [...q], L.encaje, 'rgba(58,34,30,.8)', 75); blob(c, banda(r.pecho, -.3, R * 1.15, R * 1.05, .9, R * .92, R * .88), L.encaje, 'rgba(58,34,30,.5)', 76);
      if (L.brooch && de_frente > .1) { const b = P(sum(r.pecho, ap(r.Rs, [0, m.fondo * 1.02, -1.2]))); ell(c, b[0], b[1], .95 * s, 1.15 * s, '#d9a441', true); ell(c, b[0], b[1], .55 * s, .72 * s, '#7a2440'); } }
    else if (L.collar) blob(c, anillo(sum(r.pecho, ap(r.Rs, [0, 0, .3])), r.Rs, 2.8 * Math.min(m0.hombros / kc, m.hombros * 1.15) / 5, 2.2 * Math.min(m0.fondo / kc, m.fondo * 1.25) / 3.1, 12).map(P), L.collar);
  });
  const hcC = sum(r.pecho, [0, 0, 0]);
  if (L.malla && !o.sinRopa) partes.cuello = partes.length, meter(FORMAS[av.rostro || av.tipo]?.anime ? H(hcC) + .01 : H(r.pecho) + .25, () => {   // (el cuello alto)
    const a = P(sum(r.pecho, ap(r.Rs, [0, 0, .1]))), b = P(sum(r.cuello, ap(r.Rs, [0, .1, -m.cuello * .12]))), w = m.cabeza * .3 * s;
    if (FORMAS[av.rostro || av.tipo]?.anime) {   // (una banda: la media vuelta que mira a la cámara, entre el borde de abajo y el de arriba)
      const ex = ap(r.Rs, [1, 0, 0]), ey = ap(r.Rs, [0, 1, 0]), az = Math.atan2(punto(ey, V), punto(ex, V)), R = m.cabeza * kc * .36, H_ = Math.min(m0.cabeza * .34, m0.cabeza * .34 * (.35 + .65 * m.cuello / m0.cuello)), aro = (z, q) => Array.from({ length: 11 }, (_, i) => { const t = az + (i / 10 - .5) * Math.PI; return P(sum(sum(r.pecho, ap(r.Rs, [0, -.25, z])), sum(por(ex, Math.cos(t) * q), por(ey, Math.sin(t) * q * .92)))); });
      return blob(c, [...aro(-.15, R * 1.14), ...aro(H_, R).reverse()], L.ribete || L.dressD); }
    blob(c, manguito(a, b, [[0, w * .9], [.1, w * 1.12], [1, w * 1.02]], -.25), L.ribete || L.dressD); });
  // ---- los brazos
  for (const l of [0, 1]) { deMano = [r.mano[l], r.codo[l]]; deBrazo = o.soloBrazos != null && r.mano[l][2] > o.soloBrazos - (pose.mano?.[l] ? 5 : 0);
    const reco = TR && L.recogida, anc = (TR && L.ancha) || 0, manga = (TR && L.camisa) || L.dress, ante = L.mangas === 'cortas' || reco ? L.skin : manga;
    // (el brazo entero, de una pieza; la manga corta o abullonada, encima. De espaldas, lo que va por delante del cuerpo
    // —el antebrazo de quien junta las manos o sirve; el brazo entero, si está estirado hacia adelante— queda detrás de él)
    const delante = (A, B) => { if (de_frente >= -.25) return false; const M = sum(por(A, .3), por(B, .7)), q = Math.max(0, Math.min(1, (r.pecho[2] - M[2]) / (r.pecho[2] - r.cadera[2] || 1))), d = res(M, sum(r.pecho, por(res(r.cadera, r.pecho), q))), va = punto(d, fw), lado = Math.abs(punto(d, ap(r.R0, [1, 0, 0])));
      return va > m.fondo * .75 || (va > m.fondo * .3 && lado < m.cadera * .8); };
    const D_ = [r.hombro[l], r.codo[l], r.muneca[l]];
    const tras = Math.min(H(r.pecho), H(r.cadera), L.falda ? H([r.cadera[0], r.cadera[1], r.cadera[2] * .5]) - 1 : 99, H(sum(r.pecho, por(res(r.cadera, r.pecho), .4)))) - .3, dA = H(por(sum(D_[0], D_[1]), .5)) + .6, dB = H(por(sum(D_[1], D_[2]), .5)) + .7, fB = delante(D_[1], r.mano[l]), fA = delante(D_[0], D_[1]) || (fB && (punto(res(D_[1], D_[0]), fw) > m.brazo * .12 || (l ? 1 : -1) * punto(res(D_[1], D_[0]), ap(r.R0, [1, 0, 0])) < .8));   // (si las manos están adelante y el codo también, o el codo va hacia adentro, el brazo entero queda detrás de la espalda: si no, las mangas hacían una V encima)
    const dAb = fB ? Math.min(dB, tras) : null;   // (el antebrazo, aparte)
    const larga = ante === manga, gb = m.gBrazo * s, funde = (q, col, w = 1) => { c.beginPath(); traza(c, q); c.closePath(); c.fillStyle = col; c.fill(); sombra(c, q); if (TR && (L.chaleco || L.delantal?.peto)) return sketch(c, q, true, 91, INK, w); const h = P(r.hombro[l]); contornoSalvo(c, q, troncoP(), h, gb * 1.75, w); };
    const ante_ = t => sum(D_[1], por(res(D_[2], D_[1]), t)), braz = t => sum(D_[0], por(res(D_[1], D_[0]), t));
    // (el volante del peto, sobre el hombro)
    const volante = () => { if (!TR || !L.delantal?.volantes) return; const sd = l ? 1 : -1, en = (x, y, z) => P(r.enT(sd * x, y * m.fondo, z * m.tronco)), de = [[.62, .98, .6], [.72, .95, .82], [.82, .5, 1.02], [.84, 0, 1.06], [.82, -.5, 1.02], [.72, -.95, .82], [.62, -.98, .6]], fu = [[.72, .99, .62], [1.1, .95, .78], [1.42, .6, .96], [1.5, 0, 1.02], [1.42, -.6, .96], [1.1, -.95, .78], [.72, -.99, .62]], q = (T, i) => en(T[i][0] * m.hombros, T[i][1], T[i][2]);
      const A = de_frente > .25 ? [0, 1, 2, 3] : de_frente < -.25 ? [3, 4, 5, 6] : [0, 1, 2, 3, 4, 5, 6], ext = []; A.forEach((i, k) => { const p = q(fu, i); ext.push(p); if (k < A.length - 1) { const n = q(fu, A[k + 1]), b = q(de, i), b2 = q(de, A[k + 1]), mx = (p[0] + n[0]) / 2, my = (p[1] + n[1]) / 2; ext.push([mx + ((b[0] + b2[0]) / 2 - mx) * .2, my + ((b[1] + b2[1]) / 2 - my) * .2]); } });
      blob(c, [...A.map(i => q(de, i)), ...ext.reverse()], L.delantal.col, 'rgba(58,34,30,.8)', 81 + l); if (s > 3) for (const i of A.slice(1, -1)) { const a = q(de, i), b = q(fu, i); linea(c, [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], [a[0] + (b[0] - a[0]) * .7, a[1] + (b[1] - a[1]) * .7]], TINTA, .6, 83 + i); } };
    const manga_ = () => { if (reco) {   // (arremangada, con su vuelta bajo el codo)
        const q = tubo([braz(.07), D_[1], ante_(.2), ante_(.3)].map(P), [gb * 1.22, gb * 1.2, gb * 1.2, gb * 1.12]); funde(q, manga); pliegue(D_[0], D_[1], D_[2], gb, q); blob(c, manguito(P(ante_(.2)), P(ante_(.46)), [[0, gb * 1.2], [.05, gb * 1.28], [1, gb * 1.22]], .2), manga, true, 26); }
      else if (anc && larga) { const A = P(ante_(.8)), B = P(ante_(1)); blob(c, manguito(A, B, [[0, gb * .8], [.05, gb * .98], [1, gb * .96]], .2), manga, true, 27);
        if (s > 3) { const C = P(ante_(.58)), nx = (A[1] - C[1]), ny = -(A[0] - C[0]), ln = Math.hypot(nx, ny) || 1; for (const d of [-.5, .1, .6]) linea(c, [[A[0] + nx / ln * d * gb, A[1] + ny / ln * d * gb], [(A[0] + C[0]) / 2 + nx / ln * d * gb * 1.2, (A[1] + C[1]) / 2 + ny / ln * d * gb * 1.2], [C[0] + nx / ln * d * gb * 1.3, C[1] + ny / ln * d * gb * 1.3]], TINTA, .6, 28); } }
      else if (!larga || L.globo) {   // (corta: con vuelo en el hombro y fruncida en el puño)
        const A = P(r.hombro[l]), B = P(sum(r.hombro[l], por(res(r.codo[l], r.hombro[l]), L.globo ? .74 : .62))), g = L.globo ? 1.25 : 1, q = manguito(A, B, [[.08, gb * 1.06 * g], [.38, gb * 1.42 * g], [.74, gb * 1.40 * g], [.97, gb * 1.16]]);
        funde(q, manga); if (s > 3 && !liso) { const d = [(A[0] - B[0]) * .13, (A[1] - B[1]) * .13]; linea(c, q.boca.slice(1, 6).map(([x, y]) => [x + d[0], y + d[1]]), 'rgba(58,34,30,.45)', .65, 23); } }
      else if (!liso && s > 1.4) {   // (larga: el puño)
        const A = P(sum(r.muneca[l], por(res(r.codo[l], r.muneca[l]), .17))), B = P(r.muneca[l]), q = manguito(A, B, [[0, gb * .5], [.02, gb * .86], [1, gb * .84]], .22), x = q.length;
        linea(c, [q[7], [(q[7][0] + q[x - 1][0]) / 2 + (B[0] - A[0]) * .12, (q[7][1] + q[x - 1][1]) / 2 + (B[1] - A[1]) * .12], q[x - 1]], 'rgba(58,34,30,.6)', .7, 24); } };
    const mano_ = () => { if (o.dedos === false || m.mano * s < 8) { const W = r.muneca[l], h = sum(W, por(ap(r.Rb[l], [0, 0, -1]), m.mano * 1.45)); blob(c, capsula(P(W), P(h), m.mano * .66 * s, m.mano * .74 * s), L.guantes || L.skin); }
      else mano(c, r, l, pose.manos?.[l] || (pose.mano?.[l] ? 'agarra' : 'relajada'), P, s, L.guantes || L.skin); if (!larga && !(o.dedos === false || m.mano * s < 8)) { const w = P(r.muneca[l]); ell(c, w[0], w[1], gb * .56, gb * .56, L.skin); } };
    const entero = () => { const eb = (p, q, t) => sum(p, por(res(q, p), t)), ab_ = sum(D_[1], por(res(D_[2], D_[1]), .34)), tb = m.contorno && (liso || !larga) ? tubo([eb(D_[0], D_[1], .07), eb(D_[0], D_[1], .35), eb(D_[0], D_[1], .8), D_[1], eb(D_[1], D_[2], .3), eb(D_[1], D_[2], .75), D_[2]].map(P), [1.12, 1.1, .92, .88, .98, .74, .6].map(k => k * gb)) : tubo([sum(D_[0], por(res(D_[1], D_[0]), .07)), D_[1], ab_, D_[2]].map(P), larga && !liso ? [gb * 1.08, gb * 1.03, gb * 1.05, gb * .84] : [gb * 1.02, gb * .90, gb * .92, Math.min(gb * .64, m.mano * .74 * s)]), an = k => 1.05 + (k - 1.05) * anc;
      if (anc && larga) { const t2 = tubo([braz(.05), braz(.45), D_[1], ante_(.4), ante_(.68), ante_(.84)].map(P), [1.2, 1.5, 1.42, 1.62, 1.55, .95].map(k => an(k) * gb)); funde(t2, manga); pliegue(D_[0], D_[1], D_[2], gb, t2); return; }
      if (TR && L.hombrera && larga) { const t2 = tubo([braz(.04), braz(.25), braz(.6), D_[1], ante_(.34), D_[2]].map(P), [1.35, 1.5, 1.12, 1.03, 1.05, .84].map(k => k * gb)); funde(t2, manga); pliegue(D_[0], D_[1], D_[2], gb, t2); return; }
      if (larga) funde(tb, ante); else blob(c, tb, ante); pliegue(D_[0], D_[1], D_[2], gb, tb); };
    if (fB && !fA) { meter(dAb, () => { entero(); if (reco || anc) manga_(); mano_(); });
      meter(dA, () => { if (anc || reco) { const k = reco ? 1.2 : 1.05 + .4 * anc; blob(c, tubo([braz(.05), braz(.5), D_[1]].map(P), [gb * 1.2, gb * k, gb * k]), manga); } else { blob(c, capsula(P(D_[0]), P(D_[1]), m.gBrazo * 1.15 * s, m.gBrazo * s), ante); manga_(); } volante(); }); }
    else meter(fB ? dAb : Math.max(dA, dB), () => { entero(); manga_(); volante(); mano_(); });
    const cosa = pose.mano?.[l];
    if (cosa) meter(fB ? Math.min(H(r.mano[l]) + .8, dAb + .05) : H(r.mano[l]) + .8, () => { enMano(o.cuelga, l, r.mano[l], cosa, () => objeto(c, cosa, r, l, P, s, av));
      // (agarrado: si se ve el dorso, la mano va por delante de la cosa; si se ve la palma, la cosa delante y los dedos cerrados encima)
      if (!(o.dedos === false || m.mano * s < 8) && AGARRADAS.test(cosa) && (pose.manos?.[l] || 'agarra') === 'agarra') { const n = punto(ap(r.Rb[l], [l ? -1 : 1, 0, 0]), V); if (n < -.1) mano_(); else mano(c, r, l, 'agarra', P, s, L.guantes || L.skin, true); } });
    if (pose.vierte > 0 && /^(botella|tetera)$/.test(cosa) && /^(vaso|taza)/.test(pose.mano[1 - l] || '')) meter(Math.max(H(r.mano[0]), H(r.mano[1])) * (fB ? 0 : 1) + (fB ? dAb + .1 : .85), () => chorro(c, r, l, P, s));   // (lo que cae)
  }
  deMano = null;
  // (el maletín del viaje: en la mano que cuelga; si necesita las dos, o se sienta, lo deja al lado, en el suelo. Adentro de la casa, no —como el sombrero—)
  if (TR && L.maletin && !(pose.adentro ?? pose.sinSombrero) && !pose.almohada && o.soloBrazos == null && !o.soloCabeza) { const libre = !(pose.mano || []).some(Boolean) && !pose.objetos?.length && !pose.asiento && r.cadera[2] > m.L * .8, l = [1, 0].find(l => r.muneca[l][2] < r.hombro[l][2] - m.brazo * .55);
    if (libre && l != null) { deBrazo = false; const q = sum(r.mano[l], ap(r.R0, [(l ? 1 : -1) * .5, 0, -.5])); meter(H(r.mano[l]) + .7, () => maletin(c, q, r.R0, P, s, V)); }
    else if (!o.pers || !pose.enBrazos) { const q = sum([r.cadera[0], r.cadera[1], Math.min(r.tobillo[0][2], r.tobillo[1][2]) - m.tobillo + 8.1], ap(r.R0, [m.cadera + 8, -1, 0])); meter(H([q[0], q[1], 2]), () => maletin(c, q, r.R0, P, s, V, true)); } }
  deBrazo = false; if (o.soloBrazos != null) { partes.filter(p => p.brazo).sort((a, b) => a.d - b.d).forEach(p => p.f()); return r; }
  // ---- las cosas que no van en la mano: en el suelo, junto a quien (pose.objetos: { cosa, en: [x, y, z] desde el
  // suelo bajo la cadera —x a su derecha, y adelante—, giro: hacia dónde mira la cosa, y lo suyo: lleno, alto…)
  /* (lo que todavía no toma, o ya dejó: está donde la mano lo toma —pose.posada: { cosa, l, pose: la del momento en que lo agarra }—) */
  if (pose.posada && !/^(baldes|leche|banquito|regadera|maiz)$/.test(pose.posada.cosa)) { const q = pose.posada, ra = E.armar(av, q.pose, { rumbo: o.rumbo || 0, x: o.mundo?.[0] || 0, y: o.mundo?.[1] || 0, dir: o.dir }); meter(ra.mano[q.l][2] > 10 ? H(ra.mano[q.l]) + 2.5 : H([ra.mano[q.l][0], ra.mano[q.l][1], 1]) - .5, () => objeto(c, q.cosa, ra, q.l, P, s, av)); }
  for (const ob of pose.objetos || []) {
    const g = (ob.giro || 0) * RAD, ex = ap(r.R0, [Math.cos(g), Math.sin(g), 0]), ey = ap(r.R0, [-Math.sin(g), Math.cos(g), 0]);
    if (ob.pie != null) { const p = r.tobillo[ob.pie]; meter(H([p[0], p[1], 0]) + 2.2, () => suelta(c, ob, (a, b, z) => [a, b, z], P, s, o.t || 0, V)); ob.en = [p[0], p[1], 0]; continue; }   // (alrededor de un pie)
    const w = sum([r.cadera[0], r.cadera[1], 0], ap(r.R0, ob.en || [0, 0, 0])), L = (a, b, z) => sum(w, sum(sum(por(ex, a), por(ey, b)), [0, 0, z]));
    // (las cosas grandes —la mesa, la vaca—, en piezas: cada una con su propia profundidad, entre las del cuerpo)
    const pz = piezas(ob);
    const capa = {};   // (una capa por cosa y por cuadro: la comparten sus piezas)
    if (pz) for (const [q, parte] of pz) {
      let d = H(L(...q));
      // (el cuerpo de la vaca y quien la ordeña, con la cabeza bajo la panza: si la cámara está de su lado, el cuerpo
      // queda detrás de ella —se ordena por su lado de más lejos—; si está del otro, delante —por el lado de la cámara—)
      if (ob.cosa === 'vaca' && parte.startsWith('cuerpo')) { const lado = Math.sign(punto(res([r.cadera[0], r.cadera[1], 0], w), ey)) || 1, cam = Math.sign(punto(ey, V)) || 1;
        d = cam === lado ? H(L(q[0], -cam * 11, 22)) - 3 : H(L(q[0], cam * 11, 30)) + 3; }
      meter(d, () => suelta(c, { ...ob, parte, capa }, L, P, s, o.t || 0, V)); }
    else meter((ob.prof ? H(L(...ob.prof)) : H(w)) + (ob.antes ?? 0), () => ob.enMano != null ? enMano(o.cuelga, ob.enMano, r.mano[ob.enMano], ob.cosa, () => suelta(c, ob, L, P, s, o.t || 0, V)) : suelta(c, ob, L, P, s, o.t || 0, V));   // (prof: el punto de la cosa por el que se ordena)
  }
  // ---- la cabeza
  if (pose.libro && !o.soloCabeza) { const q = sum([r.cadera[0], r.cadera[1], .5], ap(r.R0, [pose.libro[0], pose.libro[1], 0])), ms = [0, 1].map(l => H(r.mano[l])); meter(Math.min(H(q), ...ms.filter(h => h > H(q) - 2).map(h => h - .4)), () => libro(c, r, P, s)); }
  const nCuerpo = partes.length;   // (de aquí en adelante, la cabeza y el pelo)
  const rad0 = m.cabeza;
  const rad = m.cabeza, hc = sum(r.cabeza, [0, 0, rad0 * (FORMAS[av.rostro || av.tipo]?.subir ?? .2)]), Hr = ap(r.Rh, [1, 0, 0]), f0 = ap(r.Rh, [0, 1, 0]), u0 = ap(r.Rh, [0, 0, 1]);
  const alza = .9 * E.camara.alto * Math.max(0, f0[0] * V[0] + f0[1] * V[1]) / (Math.hypot(V[0], V[1]) || 1) * RAD;
  const Hf = sum(por(f0, Math.cos(alza)), por(u0, Math.sin(alza))), Hu = res(por(u0, Math.cos(alza)), por(f0, Math.sin(alza)));
  const dirEsf = (az, el) => { const a = az * RAD, e = el * RAD; return sum(por(sum(por(Hr, Math.sin(a)), por(Hf, Math.cos(a))), Math.cos(e)), por(Hu, Math.sin(e))); };
  const nina = L.estilo === 'trenzas' || L.estilo === 'rizos', joven = nina || /^nin[ao]/.test(av.tipo);
  const F = FORMAS[av.rostro || av.tipo] || (joven ? FORMAS.nina : FORMAS.mujer);
  // la superficie de la cabeza, a la manera de Takahata: un cráneo redondo arriba y, abajo, pómulo, mandíbula y mentón
  const esf = (az, el, k = 1) => {
    const a = az * RAD, e = el * RAD; let x = Math.sin(a) * Math.cos(e), y = Math.cos(a) * Math.cos(e), z = Math.sin(e);
    if (z < 0 && F.rx) {   // (la mitad de abajo por tabla: el medio ancho —rx— y el fondo hacia adelante —ry— a cada altura, de la sien al mentón)
      const t = -z, n = F.rx.length - 1, i = Math.min(n - 1, Math.floor(t * n)), u = t * n - i, ca = Math.cos(a);
      x = Math.sin(a) * (F.rx[i] + (F.rx[i + 1] - F.rx[i]) * u); y = ca > 0 ? ca * (F.ry[i] + (F.ry[i + 1] - F.ry[i]) * u) : y * (1 - .34 * Math.pow(t, 1.5)); z *= F.largo * (1 - F.sube * t * (1 - ca) / 2);   // (sube: la mandíbula sube hacia la nuca)
    } else if (z < 0) {
      const t = -z, mejilla = F.pomulo * campana(Math.abs(az), 52, 26) * campana(el, F.pomuloEl, 16);
      x *= (1 - F.afina * Math.pow(t, F.exp)) * (1 + mejilla + F.mandibula * campana(Math.abs(az), 62, 30) * campana(el, -50, 16)); z *= F.largo * (1 + F.punta * t * t * t * t);
      y *= y > 0 ? 1 - .06 * t + mejilla + F.menton * campana(az, 0, F.mentonAncho) * campana(el, F.mentonEl, 17) : 1 - .34 * Math.pow(t, 1.5);
    }
    return sum(hc, por(sum(sum(por(Hr, x * F.ancho), por(Hf, y * F.fondo)), por(Hu, z * F.alto)), rad * k));
  };
  const ve = (az, el) => punto(dirEsf(az, el), V);
  const frente = L.frente ?? (L.estilo === 'trenzas' ? 38 : joven ? 30 : 36);   // (con trenzas: la frente alta y despejada)
  // hasta dónde baja el pelo: en la frente arriba, por las sienes a las patillas, en la nuca hasta el cuello
  const linPelo = az => { const a = Math.abs(az), pat = L.estilo === 'corto' ? -6 : L.estilo === 'calvo' ? 40 : L.estilo === 'viejo' || L.estilo === 'moño' ? -12 : -30;
    const t = Math.max(0, Math.min(1, (a - 18) / 72));
    return a < 125 ? frente - (frente - pat) * Math.pow(t, 2.1) : pat + (-38 - pat) * Math.min(1, (a - 125) / 20); };
  const conSombrero = !!L.hat && !pose.almohada && (pose.paja ? pose.paja.en === 'puesto' : !pose.sinSombrero);   // (puesto: lo dice el gesto de ponérselo o sacárselo —pose.paja—; si no, pose.sinSombrero)
  const casco = L.estilo === 'calvo' ? 1 : F.casco, kp = casco / 1.07;   // (el volumen del pelo sobre el cráneo)
  meter(H(hc) + .3, () => {
    const cc = P(hc), R = rad * s, k = rad / 8, todo = [];
    if (F.claves) {   // (la cabeza dibujada por claves; si no, la de bulto que sigue)
      const aros = cu && L.lamina && CLAVE[L.lamina]?.lazos ? [-1, 1].map((d, i) => { const Hr = ap(r.Rh, [d, 0, 0]), q = sum(hc, por(Hr, rad)), e = aroConPeso(cu, i, q, rad * .9, dtC, o.aire), a = P(q), b = P(sum(q, [e[0], e[1], 0])); return { cerca: punto(Hr, V), dx: b[0] - a[0] }; }).sort((a, b) => b.cerca - a.cerca).map(x => x.dx) : null;   // (el de acá y el de allá: cuánto se corre cada uno, en la pantalla)
      const X = caraDe(pose.cara || o.cara), parpadea = o.t != null && X.ojos !== 'cerrados' && X.ojos !== 'arco' && ((o.t + (av.nombre.length * .37)) % 3.7) < .13;
      cabezaDibujada(c, { tapada: !!pose.almohada || (conSombrero && !L.hatCinta), escote: !o.sinRopa, cuello: P(base), kc, cc, U: R * .885, Hf: f0, Hu: u0, quita: .9 * E.camara.alto * RAD * Math.max(0, u0[2]), V, P, hc, L, F, X, ojos: parpadea ? 'cerrados' : X.ojos, s, sien: o.sien, aros });  return; }
    const fino = s > 6 ? .5 : 1;
    for (let az = -180; az < 180; az += 18 * fino) for (let el = -90; el <= 90; el += 15 * fino) todo.push(P(esf(az, el, el >= linPelo(az) ? casco : 1)));
    const contorno = envoltura(todo), camino = () => { c.beginPath(); traza(c, contorno, .6 * K, .4 * K); c.closePath(); };
    { const w = .19 * F.cuello * R, a = P(sum(r.cuello, ap(r.Rh, [0, 0, .8]))), b = P(sum(hc, por(Hu, -rad * .45)));
      if (Math.hypot(a[0] - b[0], a[1] - b[1]) > w * .3) { blob(c, capsula(a, b, w * 1.05, w), L.skin, false); for (const d of [-1, 1]) curva(c, [a[0] + d * w * 1.05, a[1]], [(a[0] + b[0]) / 2 + d * w, (a[1] + b[1]) / 2], [b[0] + d * w, b[1]], INK, .8); } }
    blob(c, contorno, L.hair, false);
    // la cara: la región de la cabeza bajo la línea del pelo, de patilla a patilla (así la nuca no cierra cara), en
    // parches chicos: se pintan los que se ven, todos de una vez (un parche a medias llega hasta el contorno)
    {
      const col = []; for (let az = -105; az <= 105; az += 10.5) {
        const tope = linPelo(az), v = [];
        for (let j = 0; j <= 7; j++) { const el = -90 + (tope + 90) * j / 7, n = dirEsf(az, el), d = punto(n, V);
          const e = esf(az, el); v.push({ d, e, pe: P(e), p: d >= 0 ? P(e) : P(sum(hc, por(unit(res(n, por(V, d))), rad * 1.12))) }); }
        col.push({ az, tope, v });
      }
      c.save(); camino(); c.clip(); c.beginPath();
      for (let i = 1; i < col.length; i++) for (let j = 1; j <= 7; j++) {
        const q = [col[i - 1].v[j - 1], col[i].v[j - 1], col[i].v[j], col[i - 1].v[j]];
        if (F.rx) {   // (con la quijada por tabla la cara no es redonda: también va todo parche que de verdad mira hacia acá)
          const a = res(q[1].e, q[0].e), b = res(q[3].e, q[0].e), n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
          if (punto(n, V) * punto(n, res(q[0].e, hc)) > 0 && q.some(u => u.d > -.5)) { const R4 = q.map(u => u.pe); let ar = 0; R4.forEach(([x, y], k) => { const [X, Y] = R4[(k + 1) % 4]; ar += x * Y - X * y; });
            if (ar < 0) R4.reverse(); R4.forEach(([x, y], k) => k ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); } }
        if (!q.some(u => u.d > 0)) continue;
        const L4 = q.map(u => u.p); let area = 0; L4.forEach(([x, y], k) => { const [X, Y] = L4[(k + 1) % 4]; area += x * Y - X * y; });
        if (area < 0) L4.reverse();   // (todos para el mismo lado: donde se montan, se suman)
        L4.forEach(([x, y], k) => k ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath();
      }
      if (F.rx) {   // (la quijada llega hasta el contorno: sin filo de pelo bajo el mentón)
        const q = []; for (let az = -105; az <= 105; az += 15) for (let el = -90; el <= -45; el += 15) if (ve(az, el) > -.15) q.push(P(esf(az, el, casco * 1.03)));
        if (q.length > 2) { const h = envoltura(q); let ar = 0; h.forEach(([x, y], k) => { const [X, Y] = h[(k + 1) % h.length]; ar += x * Y - X * y; });
          if (ar < 0) h.reverse(); h.forEach(([x, y], k) => k ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); } }
      c.fillStyle = L.skin; c.fill(); c.clip(); sombra(c, contorno, .09); c.restore();
      c.save(); camino(); c.clip();   // (la raya de lápiz, sólo donde la línea del pelo se ve)
      for (let i = 0, run = []; i <= col.length; i++) { const u = col[i]; if (u && u.v[7].d > 0) run.push(u.v[7].p); else { if (run.length > 1) linea(c, run, INK, .7, 21); run = []; } }
      c.restore();
    }

    // el contorno: un solo trazo de lápiz (dos, de cerca, se veían dobles)
    c.beginPath(); traza(c, contorno, .3 * K, .2 * K); c.closePath(); c.strokeStyle = INK; c.lineWidth = 1.15 * KL; c.lineJoin = 'round'; c.stroke();
    // la oreja, donde el pelo no la tapa
    if (L.estilo !== 'rizos') for (const sd of [-1, 1]) if (ve(sd * 96, -10) > .08) {
      const o = (a, e) => P(esf(sd * (96 + (a - 96) * F.orejaTam + F.orejaAz), -10 + (e + 10) * F.orejaTam + F.orejaEl, a > 93 ? 1.14 : 1.03)), v = Math.max(.35, ve(sd * 96, -10));
      blob(c, [o(88, 3), o(96 + 9 * v, 1), o(99 + 8 * v, -10), o(95 + 4 * v, -23), o(88, -20)], L.skin);
      linea(c, [o(92, -3), o(96 + 4 * v, -8), o(92, -15)], 'rgba(150,80,55,.55)', .7, sd + 5);
    }
    // ---- la cara: ojos, cejas, mejillas, pecas, nariz, boca (según la expresión)
    const X = caraDe(pose.cara || o.cara);   // (la del gesto manda: al hablar, la boca)
    const parpadea = o.t != null && X.ojos !== 'cerrados' && X.ojos !== 'arco' && ((o.t + (av.nombre.length * .37)) % 3.7) < .13;   // (pestañea de vez en cuando)
    const ojos = parpadea ? 'cerrados' : X.ojos, tinta = '#3a2418';
    const dentro = () => { c.save(); c.beginPath(); traza(c, contorno, .6 * K, .4 * K); c.closePath(); c.clip(); };
    dentro(); const cerca = ve(F.ojoAz, 0) >= ve(-F.ojoAz, 0) ? 1 : -1;
    for (const sd of [-1, 1]) {
      const de = Math.max(0, punto(Hr, V) * sd), v = ve(sd * (F.ojoAz + 12 * de), F.ojoEl); if (v < .14) continue;   // (de perfil, el ojo se corre un poco hacia atrás, como se dibuja)
      const q = (az, el) => P(esf(sd * (az + F.ojoAz - 27 + 12 * de), el + F.ojoEl + 5, 1.01));
      const parp = Math.max(X.parp || 0, sd === cerca ? X.guiño || 0 : 0);
      if (ojos === 'cerrados' || (parp > .8 && ojos !== 'arco')) curva(c, q(17, -5), q(27, -9), q(38, -4), tinta, 1.1);
      else if (ojos === 'arco') curva(c, q(17, -8), q(27, -2), q(38, -7), tinta, 1.2);   // (^ ^: riéndose)
      else ojo(c, q(27, -5), { k: k * s, v: Math.max(.38, v), g: ojos === 'grandes' ? 1.18 : X.ojosK || 1, alto: F.ojo * (1 - .7 * parp), ancho: F.ojoAncho, sd: punto(Hr, derechaPantalla()) * sd < 0 ? -1 : 1,
        mira: X.mira ? [sd * X.mira[0] * .04, -X.mira[1] * .06] : [0, 0], iris: L.ojos || '#6b4630', piel: L.skin, seed: sd + 9, pestana: F.pestana });
      if (ve(sd * 27, 10) > .15) { const inc = X.cejas[1], al = X.cejas[0] + (sd === cerca ? 8 : -1.5) * (X.ceja || 0), b0 = q(15, 16 + F.cejaEl + al + inc * .32), bm = q(27, 19 + F.cejaEl + al + inc * .05), b1 = q(40, 17 + F.cejaEl + al - inc * .14); curva(c, b0, bm, b1, L.hairD, F.ceja * (L.cejas ? 1.25 : 1)); }
      const rubor = X.rubor ?? F.rubor, ch = P(esf(sd * 44, -23)); if (rubor && ve(sd * 44, -23) > .15) ell(c, ch[0], ch[1], 1.8 * k * s * Math.max(.4, ve(sd * 44, -23)), .95 * k * s, `rgba(235,115,100,${rubor * .85})`);
      if (L.freckles) for (const [a, b] of [[9, -18], [20, -21], [29, -20], [24, -26], [38, -23], [14, -24]]) if (ve(sd * a, b) > .2) { const f = P(esf(sd * a, b)); ell(c, f[0], f[1], .17 * s, .17 * s, 'rgba(175,80,40,.8)'); }
      if (X.lagrimas && ve(sd * 30, -20) > .15) { const t0 = q(31, -13), t1 = q(33, -30); linea(c, [t0, t1], 'rgba(110,170,230,.85)', 1.1, sd + 11); ell(c, t1[0], t1[1] + .8 * K, 1 * K, 1.4 * K, 'rgba(110,170,230,.85)'); }
    }
    if (L.arrugas || L.estilo === 'viejo') for (const sd of [-1, 1]) if (ve(sd * 30, -28) > .25) linea(c, [P(esf(sd * 15, -24)), P(esf(sd * 22, -31)), P(esf(sd * 23, -39))], 'rgba(150,85,60,.45)', .6, sd + 15);
    c.restore();
    if (ve(0, -20) > -.12) {   // (la nariz: de frente apenas un trazo; de tres cuartos y de perfil, sobresale)
      const punta = esf(0, -19 + F.narizEl, 1 + F.nariz), puente = esf(0, -10 + F.narizEl), bajo = esf(0, -26 + F.narizEl), col = 'rgba(140,75,50,.8)';
      if (punto(Hf, V) > .9) { curva(c, P(esf(1, -11 + F.narizEl, 1.05)), P(esf(5, -20 + F.narizEl, 1.1)), P(esf(1, -22 + F.narizEl, 1.06)), col, .75);
        if (s > 6) for (const a of [-3.5, 3.5]) { const [x, y] = P(esf(a, -25 + F.narizEl, 1.03)); ell(c, x, y, .09 * s, .06 * s, col); } }
      else { const n = [P(puente), P(punta), P(bajo)]; c.beginPath(); n.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fillStyle = L.skin; c.fill(); linea(c, n, INK, .85, 2); }
    }
    if (L.beard) {
      const bb = []; for (let az = -80; az <= 80; az += 8) for (let el = -90; el <= -28; el += 8) if (ve(az, el) > -.02) bb.push(P(esf(az, el, 1.06)));
      if (bb.length > 2) blob(c, envoltura(bb), L.hair);
      if (ve(0, -30) > .2) linea(c, [P(esf(-20, -34, 1.1)), P(esf(0, -29, 1.14)), P(esf(20, -34, 1.1))], L.hairD, 1.4, 8);
    } else if (ve(0, -40) > -.06) { dentro(); boca(c, X, (az, el) => P(esf(az * F.bocaAncho, el + F.bocaEl, 1.01)), k, s); c.restore(); }
    // ---- el pelo sobre la frente: mechones en punta (niños), dos bandas desde la raya (mujeres), o la sola línea
    const mechon = (az0, az1, puntaAz, puntaEl, seed) => { const am = (az0 + az1) / 2; if (ve(am, frente) < .08) return;
      const q = (a, e) => P(esf(a, e, 1.075 * kp));
      const borde = [q(az0, linPelo(az0) + 12), q((az0 + puntaAz) / 2 - 2, (linPelo(az0) + puntaEl) / 2), q(puntaAz, puntaEl), q((az1 + puntaAz) / 2 + 3, (linPelo(az1) + puntaEl) / 2 + 3), q(az1, linPelo(az1) + 12)];
      c.beginPath(); borde.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.lineTo(...q(am, frente + 22)); c.closePath(); c.fillStyle = L.hair; c.fill();
      sketch(c, borde, false, semilla(seed, az0), INK, .85); };
    if (L.estilo === 'trenzas') { mechon(-50, -28, -47, 17, 5); mechon(-32, -8, -26, 24, 6); mechon(-12, 14, -7, 21, 7); mechon(10, 34, 15, 26, 8); mechon(30, 52, 46, 19, 9); }   // (flequillo en puntas)
    else if (L.estilo === 'rizos') { mechon(-52, -24, -50, 9, 1); mechon(-30, 4, -20, 13, 2); mechon(-2, 30, 3, 16, 3); mechon(26, 54, 49, 9, 4); }
    else if (L.estilo === 'corto' && joven) { mechon(-50, -20, -42, 16, 1); mechon(-24, 8, -20, 19, 2); mechon(4, 32, 6, 18, 3); mechon(28, 52, 30, 17, 4); }
    else if (L.estilo === 'corto') { mechon(-48, 0, -40, 27, 1); mechon(-8, 50, -2, 31, 2); }
    else if (L.estilo === 'moño' || L.estilo === 'viejo') for (const sd of [-1, 1]) { const l = [[0, 58], [6, 42], [24, 34], [46, 24], [66, 6]].filter(([a, e]) => ve(sd * a, e) > .1).map(([a, e]) => P(esf(sd * a, e, 1.08 * kp))); if (l.length > 1) linea(c, l, L.hairD, .9, sd + 4); }
    // (unas pocas hebras, para que no sea un casco)
    if (L.estilo !== 'calvo') for (const [a, e0, a1, e1] of [[-20, 76, -55, 44], [25, 72, 58, 40], [150, 55, 160, 5], [-140, 50, -150, 0], [100, 55, 112, 18], [-95, 58, -108, 20]]) if (ve(a, e0) > .25 && ve(a1, e1) > .25) linea(c, [P(esf(a, e0, 1.07 * kp)), P(esf((a + a1) / 2 + 6, (e0 + e1) / 2, 1.08 * kp)), P(esf(a1, e1, 1.07 * kp))], L.hairD, .75, Math.round(a));
  });
  // ---- la corona de flores que se trenzó: sobre el pelo (con sombrero, alrededor de la copa)
  if (pose.corona) { const con = conSombrero, cen = sum(hc, por(Hu, rad * (con ? 1.06 : .52) + rad * Math.max(0, F.casco * F.alto - 1.07) * .85)), rr = rad * (con ? .74 : .93); meter(H(hc) + rad * 1.05, () => corona(c, cen, r.Rh, rr, rr, P, s, p => punto(res(p, cen), V) > -.1 * rad)); }
  // ---- el pelo que sobresale: trenzas, moño, rizos, lazo
  const tz = L.estilo === 'trenzas' && peloConPeso(r, m, { hc, rad, Hf, Hr, Hu, trenzas: [-1, 1].map(sd => esf(sd * 138, -30, Math.max(1, casco * .9))), casco: Math.max(1, casco * .9) }, cu?.pelo, dtC, cu && !dtC);   // (con peso: caen, chocan con el cuerpo y se mecen)
  if (tz) for (const sd of [-1, 1]) {
    const cad = tz.nudos[sd > 0 ? 1 : 0].map(p => [...p]);
    { const lb = sd > 0 ? 1 : 0; const br = l => H(por(sum(r.hombro[l], r.codo[l]), .5)), aca = punto(ap(r.Rs, [sd, 0, 0]), V) > .35, tras = cara_a * (tz.del?.[lb] ? -1 : 1) > (aca ? .45 : -.15);   // (aca: la del lado que se ve; del: se le vino adelante)
      meter(tras ? Math.min(H(r.pecho), H(r.cadera), H(hc), br(0), br(1)) - m.fondo : Math.max(H(cad[1]) + rad * .2, br(lb) + .75), () => {   // (si cae por la espalda: de frente, detrás del cuerpo; de espaldas, encima; de lado, la de acá por encima de la manga)
      const Q = cad.map(P), N = 10, en = u => { const i = Math.min(4, Math.floor(u * 5)), t = u * 5 - i; return [Q[i][0] + (Q[i + 1][0] - Q[i][0]) * t, Q[i][1] + (Q[i + 1][1] - Q[i][1]) * t]; };
      for (let i = N - 1; i >= 0; i--) {   // (de abajo hacia arriba: cada gajo monta sobre el que sigue)
        const a = en(i / N), b = en((i + 1) / N), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = rad * s * (.29 - i * .011), lado = i % 2 ? 1 : -1, nx = -dy / l * w * lado, ny = dx / l * w * lado;
        const pt = (u, v) => [a[0] + dx * u + nx * v, a[1] + dy * u + ny * v];
c.beginPath(); c.moveTo(...pt(-.30, -.55)); c.bezierCurveTo(...pt(-.45, .35), ...pt(-.05, 1.02), ...pt(.48, 1.0)); c.bezierCurveTo(...pt(1.0, .98), ...pt(1.38, .42), ...pt(1.50, -.22)); c.bezierCurveTo(...pt(1.05, -.30), ...pt(.35, -.75), ...pt(-.30, -.55)); c.closePath();
        c.fillStyle = L.hair; c.fill(); c.strokeStyle = INK; c.lineWidth = .8 * KL; c.lineJoin = 'round'; c.stroke();
      }
      const f = Q[5], w = rad * .22 * s;   // (la punta suelta y el lazo)
      const cl = L.lamina ? 1.75 : 1; blob(c, [[f[0] - w * .6, f[1]], [f[0] + w * .6, f[1]], [f[0] + w * .9, f[1] + w * 1.6 * cl], [f[0] + w * .25, f[1] + w * 1.3 * cl], [f[0] - w * .1, f[1] + w * 1.65 * cl], [f[0] - w * .85, f[1] + w * 1.5 * cl]], L.hair);
      for (const d of [-1, 1]) { const q = (x, y) => [f[0] + d * x * w, f[1] + y * w]; c.beginPath(); c.moveTo(...q(0, 0)); c.bezierCurveTo(...q(.45, -.75), ...q(1.35, -.95), ...q(1.42, -.35)); c.bezierCurveTo(...q(1.48, .15), ...q(1.35, .75), ...q(1.05, .62)); c.bezierCurveTo(...q(.6, .5), ...q(.3, .3), ...q(0, 0)); c.closePath(); c.fillStyle = L.scarf || '#d9433b'; c.fill(); c.strokeStyle = INK; c.lineWidth = .8 * KL; c.stroke(); }
      ell(c, f[0], f[1], w * .28, w * .34, L.scarf || '#d9433b', true);
    }); }
  }
  if (F.anime) {   // (con peso)
    const est = peloConPeso(r, m, { hc, rad, Hf, Hr, Hu, melena: L.melena || 4.3 }, cu?.melena || o.pelo, dtC, o.soloCabeza === 'delante' || (cu && !dtC));
    if (L.estilo === 'suelto') {
      const n = PELO.nudos, T = est.nudos.slice(0, PELO.mechones).map(M => [0, .2, .46, .74, 1].map(t => { const u = t * (n - 1), k = Math.min(n - 2, Math.floor(u)); return sum(M[k], por(res(M[k + 1], M[k]), u - k)); }));
      const eje = res(r.cadera, r.pecho), alFrente = q => { const p = q[3], t = Math.max(0, Math.min(1, punto(res(p, r.pecho), eje) / punto(eje, eje))); return H(p) > H(sum(r.pecho, por(eje, t))) + .2; }, nuca = punto(Hf, V) < -.35;
      for (const ad of [false, true]) { const I = T.map((q, i) => i).filter(i => alFrente(T[i]) === ad); if (!I.length) continue;
        meter(ad ? nuca ? H(hc) + .75 : Math.min(H(hc) - .05, H(r.pecho) - .01) : Math.min(H(r.pecho), H(r.cadera), H(r.rodilla[0]), H(r.rodilla[1])) - 5, () => {
          const cc = P(hc), g = rad * s, M = I.map(i => tubo(T[i].map(P), [.14 * g, .24 * g, .28 * g, .21 * g, .02 * g])), fuera = () => { c.save(); if (ad && !nuca) return; c.beginPath(); c.rect(-1e4, -1e4, 2e4, 2e4); c.ellipse(cc[0], cc[1], g * .97, g * .97, 0, 0, TAU); c.clip('evenodd'); };
          const junta = () => { c.beginPath(); M.forEach(q => { q.forEach((p, j) => j ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); }); };
          fuera(); c.lineJoin = 'round'; M.forEach(q => { c.beginPath(); q.forEach((p, j) => j ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.strokeStyle = INK; c.lineWidth = Math.max(1, .05 * g); c.stroke(); }); c.restore();
          c.fillStyle = L.hair; M.forEach(q => { c.beginPath(); traza(c, q); c.closePath(); c.fill(); });
          I.forEach((i, j) => { if (i % 3 !== 1) return; c.beginPath(); traza(c, tubo(T[i].slice(1).map(P), [.02 * g, .11 * g, .12 * g, .01 * g])); c.closePath(); c.fillStyle = L.hairD; c.globalAlpha *= .55; c.fill(); c.globalAlpha /= .55; });
          if (s > 1.4) { fuera(); c.strokeStyle = L.hairD; c.lineWidth = Math.max(.6, .03 * g); I.forEach(i => { if (i % 2) return; c.beginPath(); suave(c, T[i].slice(1).map(P)); c.stroke(); }); c.restore(); }
        }); partes[partes.length - 1].atras = !ad && !(nuca && false); }
    }
    o.sien = est; }
  else if (L.estilo === 'suelto') {   // (mechones que nacen detrás de las orejas y caen por la espalda, cada uno hasta su largo)
    const abj = unit(sum(por([0, 0, -1], .75), por(ap(r.Rs, [0, 0, -1]), .6))), atr = ap(r.Rs, [0, -1, 0]), lado = por(ap(r.Rs, [1, 0, 0]), FORMAS[av.rostro || av.tipo]?.anime ? .62 : 1), lgo = rad * (L.melena || 4.3), LG = [.80, .93, .86, 1.02, .95, 1.06, .92, 1.0, .84, .95, .78];
    const T = LG.map((k, i) => { const x = (i - 5) / 5, az = (180 + x * 66) * RAD, ra = sum(por(Hf, Math.cos(az) * rad * .74), por(Hr, Math.sin(az) * rad * .70)), q0 = sum(hc, sum(ra, por(Hu, rad * .42)));
      const pto = (t, ab, fo) => { const p = sum(q0, sum(por(abj, lgo * k * t), sum(por(lado, x * -rad * ab), por(atr, rad * fo)))); if (p[2] < .5) p[2] = .5; return p; };
      return [q0, pto(.20, .34, .20), pto(.46, .62, .34), pto(.74, .80, .36), pto(1, .78 + (i % 2 ? .12 : -.06), .24)]; });
    const dp = cara_a > .25 ? Math.min(H(r.pecho), H(r.cadera), H(r.rodilla[0]), H(r.rodilla[1])) - 5 : cara_a > -.35 ? H(sum(r.pecho, por(res(r.cadera, r.pecho), .4))) + .16 : H(hc) + .75;
    meter(dp, () => {
      const cc = P(hc), g = rad * s, M = T.map(q => tubo(q.map(P), [.22 * g, .32 * g, .34 * g, .25 * g, .03 * g])), fuera = () => { c.save(); c.beginPath(); c.rect(-1e4, -1e4, 2e4, 2e4); c.ellipse(cc[0], cc[1], g * .99, g * 1.0, 0, 0, TAU); c.clip('evenodd'); };
      fuera(); M.forEach((q, i) => sketch(c, q, true, 120 + i, INK, 1.7)); c.restore();
      c.fillStyle = L.hair; M.forEach(q => { c.beginPath(); traza(c, q); c.closePath(); c.fill(); });
      if (SOMBREAR) { c.save(); M.forEach((q, i) => { if (i % 2) return; c.beginPath(); traza(c, tubo(T[i].slice(1).map(P), [.02 * g, .10 * g, .12 * g, .02 * g])); c.closePath(); c.fillStyle = 'rgba(70,30,20,.17)'; c.fill(); }); c.restore(); }
      if (s > 1.4) { fuera(); T.forEach((q, i) => { if (i % 2) linea(c, [q[1], por(sum(q[1], q[2]), .5), q[2], q[3], por(sum(q[3], q[4]), .5)].map(P), L.hairD, .75, 140 + i); }); c.restore(); }
    }); }
  if (L.estilo === 'moño' && !L.lamina) { const b = esf(180, 32, 1.02); meter(H(b), () => { const q = P(b); ell(c, q[0], q[1], rad * .42 * s, rad * .36 * s, L.hairD, true); }); }
  if (L.estilo === 'rizos') for (const az of [-150, -125, -100, 100, 125, 150]) for (const el of [-20, -45]) { const b = esf(az, el, 1.02); meter(H(b) - .01, () => { const q = P(b); ell(c, q[0], q[1], rad * .26 * s, rad * .24 * s, L.hair, true); }); }
  if (L.bow) { const b = esf(-40, 58, 1.04); meter(H(hc) + .4, () => { if (ve(-40, 58) < -.3) return; const f = P(b), w = rad * .30 * s;   // (un lazo: dos lóbulos y el nudo)
    for (const d of [-1, 1]) { const q = (x, y) => [f[0] + d * x * w, f[1] + y * w]; c.beginPath(); c.moveTo(...q(0, 0)); c.bezierCurveTo(...q(.45, -.75), ...q(1.35, -.95), ...q(1.42, -.35)); c.bezierCurveTo(...q(1.48, .15), ...q(1.35, .75), ...q(1.05, .62)); c.bezierCurveTo(...q(.6, .5), ...q(.3, .3), ...q(0, 0)); c.closePath(); c.fillStyle = L.bow; c.fill(); c.strokeStyle = INK; c.lineWidth = .8 * KL; c.lineJoin = 'round'; c.stroke(); }
    ell(c, f[0], f[1], w * .28, w * .34, L.bow, true); }); }
  // ---- el sombrero
  const sube = por(Hu, rad * Math.max(0, F.casco * F.alto - 1.07) * .85), hc0 = sum(hc, sube), saca = suaveK(((-(pose.inclinar || 0)) - 38) / 36), junto = sum(hc0, por(ap(r.R0, [1, 0, 0]), rad * 2.35));
  // (el de paja de la lámina: copa redonda con su cinta, ala ancha y deshilachada, echado hacia atrás; de frente, el ala pasa por detrás de la cabeza y se le ve el revés)
  const dePaja = (hc, Rh, parte) => paja(c, L, rad, P, V, s, hc, Rh, parte);
  if (conSombrero && L.hatCinta && saca <= 0) meter(H(hc) - .2, () => dePaja(hc, inclinado(r.Rh, L.hatAtras || 0), 'atras'));
  // (en las manos: pose.paja { c: desde el suelo bajo la cadera —x a su derecha, y adelante—, th: cuánto echado hacia atrás —90: la copa hacia ella— })
  if (L.hatCinta && pose.paja?.c) { const q = sum([r.cadera[0], r.cadera[1], 0], ap(r.R0, pose.paja.c)), R = inclinado(r.R0, pose.paja.th); meter(Math.max(H(q), pose.paja.alta ? H(hc) + rad : -1e9), () => { dePaja(q, R, 'atras'); dePaja(q, R, 'adelante'); }); }
  if (conSombrero) meter(saca > .5 ? H([junto[0], junto[1], 1]) : H(hc) + rad, () => {   // (adentro de una casa, sin sombrero: pose.sinSombrero)
    // (pose.sombrero { eje, ang }: si choca con algo, se ladea —gira sobre la cabeza—; ver Colisiones.sombrero)
    let Hu = ap(r.Rh, [0, 0, 1]), Rh = r.Rh;
    if (pose.sombrero?.ang > .5) { const [x, y, z] = pose.sombrero.eje, a = pose.sombrero.ang * RAD, cs = Math.cos(a), sn = Math.sin(a), t1 = 1 - cs;
      const M = [t1 * x * x + cs, t1 * x * y - sn * z, t1 * x * z + sn * y, t1 * x * y + sn * z, t1 * y * y + cs, t1 * y * z - sn * x, t1 * x * z - sn * y, t1 * y * z + sn * x, t1 * z * z + cs];
      Rh = [0, 1, 2].flatMap(i => [0, 1, 2].map(j => M[i * 3] * r.Rh[j] + M[i * 3 + 1] * r.Rh[3 + j] + M[i * 3 + 2] * r.Rh[6 + j])); Hu = ap(Rh, [0, 0, 1]); }
    if (L.hatAtras) { const a = L.hatAtras * RAD, cs = Math.cos(a), sn = Math.sin(a), R = Rh; Rh = [0, 1, 2].flatMap(i => [R[i * 3], R[i * 3 + 1] * cs + R[i * 3 + 2] * sn, R[i * 3 + 2] * cs - R[i * 3 + 1] * sn]); Hu = ap(Rh, [0, 0, 1]); }   // (echado hacia atrás: no le tapa los ojos)
    // (acostada de espaldas en el suelo: se lo saca y lo deja al lado de la cabeza; de a poco, según cuánto se recuesta)
    let hc = hc0; if (saca > 0) { const [zx, zy] = [ap(r.R0, [1, 0, 0]), [0, 0, 1]], Hz = unit(sum(por(Hu, 1 - saca), por(zy, saca))), x0 = sum(por([Rh[0], Rh[3], Rh[6]], 1 - saca), por(zx, saca)), Hx = unit(sum(x0, por(Hz, -punto(x0, Hz)))), Hy = cruz(Hz, Hx);
      Rh = [0, 1, 2].flatMap(i => [Hx[i], Hy[i], Hz[i]]); Hu = Hz; const al = sum(hc0, por(zx, rad * 2.35)); hc = sum(por(hc0, 1 - saca), por([al[0], al[1], .5 - rad * .9], saca)); hc = sum(hc, [0, 0, Math.sin(saca * Math.PI) * rad * .5]); }
    if (L.hatCinta) dePaja(hc, Rh, 'adelante');
    else if (L.hat === 'punta') {   // (de hechicera: ala ancha y ondulada, cono alto con la punta quebrada hacia atrás y al lado, y su cinta)
      const en = (x, y, z) => P(sum(hc, ap(Rh, [x * rad, y * rad, z * rad]))), aro = (q, z, x = 0, y = 0, N = 24) => Array.from({ length: N }, (_, i) => { const a = i / N * TAU; return en(x + Math.cos(a) * q, y + Math.sin(a) * q, z + (q > 1.3 ? .07 * Math.sin(a * 2 + .6) : 0)); });
      const C = L.hatCol || '#2f5a4c', T = [[.93, .80, 0, 0], [.74, 1.18, 0, -.03], [.52, 1.56, .02, -.10], [.33, 1.86, .07, -.24]];
      blob(c, aro(1.72, .76), C);
      blob(c, envoltura([...aro(.33, 1.84, .07, -.22), ...aro(.19, 1.98, .24, -.52), en(.46, -.86, 1.84)]), C);
      const cono = envoltura(T.flatMap(([q, z, x, y]) => aro(q, z, x, y))); blob(c, cono, C);
      const cin = (q, z) => Array.from({ length: 24 }, (_, i) => [Math.cos(i / 24 * TAU) * q, Math.sin(i / 24 * TAU) * q, z]); c.save(); c.beginPath(); traza(c, cono); c.closePath(); c.clip();
      const ve_ = [...cin(.94, .84)].map((p, i) => [p, cin(.86, 1.05)[i]]), k0 = ve_.findIndex((_, i) => { const f = j => punto(ap(Rh, [Math.cos(j / 24 * TAU), Math.sin(j / 24 * TAU), 0]), V) > -.05; return f(i) && !f((i + 23) % 24); });
      if (k0 >= 0) { const I = []; for (let j = 0; j < 24; j++) { const a = (k0 + j) % 24; if (punto(ap(Rh, [Math.cos(a / 24 * TAU), Math.sin(a / 24 * TAU), 0]), V) <= -.05) break; I.push(a); } if (I.length > 2) blob(c, [...I.map(i => en(...ve_[i][0])), ...I.map(i => en(...ve_[i][1])).reverse()], L.hatBanda || '#d9a93f'); }
      c.restore();
    } else if (L.hat === 'oscuro') {
      blob(c, anillo(sum(hc, por(Hu, rad * .92)), Rh, rad * 1.08, rad * 1.08, 18).map(P), '#2f2b30');
      blob(c, envoltura([...anillo(sum(hc, por(Hu, rad * .94)), Rh, rad * .68, rad * .68), ...anillo(sum(hc, por(Hu, rad * 1.5)), Rh, rad * .6, rad * .6)].map(P)), '#3a353c');
    } else {
      blob(c, anillo(sum(hc, por(Hu, rad * .9)), Rh, rad * 1.2, rad * 1.2, 20).map(P), '#ecd08a');
      blob(c, envoltura([...anillo(sum(hc, por(Hu, rad * .92)), Rh, rad * .66, rad * .66), ...anillo(sum(hc, por(Hu, rad * 1.28)), Rh, rad * .54, rad * .54)].map(P)), '#ecd08a');
      const cinta = anillo(sum(hc, por(Hu, rad * 1)), Rh, rad * .65, rad * .65, 20).filter(p => punto(res(p, hc), V) > 0).map(P);
      if (cinta.length > 1) linea(c, cinta, '#d9433b', 1.8, 9);
    }
  });
  if (o.soloCabeza) { const lim = H(r.cadera) - 1, at = o.soloCabeza === 'atras'; partes.filter((p, i) => (i >= nCuerpo || i === partes.cuello) && (p.atras ?? p.d < lim) === at).sort((a, b) => a.d - b.d).forEach(p => p.f()); return r; }
  if (o.partes) { o.partes.push(...conLapiz(partes, 0)); return r; }   // (las piezas, para ordenarlas junto con las de otros: la escena)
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
// el libro que se recoge (pose.libro): una caja con tapas y hojas; devuelve su contorno en la pantalla
function libro(c, r, P, s, gris){
  const [hx, hy, al] = E.LIBRO, [x, y, z] = r.pose.libro, V = E.VISTA, pt = (a, b, h) => { const q = sum([r.cadera[0], r.cadera[1], 0], ap(r.R0, [x + a, y + b, 0])); return P([q[0], q[1], z + h]); }, col = gris ? { tapa: '#a79c92', hoja: '#f5efe4' } : { tapa: '#8c3b32', hoja: '#f6ecd2' };
  const cara = (q, f) => { c.beginPath(); q.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fillStyle = f; c.fill(); c.strokeStyle = INK; c.lineWidth = Math.max(.8, .12 * s); c.lineJoin = 'round'; c.stroke(); };
  for (const [n, a, b] of [[[1, 0, 0], [hx, -hy], [hx, hy]], [[-1, 0, 0], [-hx, hy], [-hx, -hy]], [[0, 1, 0], [hx, hy], [-hx, hy]], [[0, -1, 0], [-hx, -hy], [hx, -hy]]]) if (punto(ap(r.R0, n), V) > 0) cara([pt(...a, 0), pt(...b, 0), pt(...b, al), pt(...a, al)], n[0] < 0 ? col.tapa : col.hoja);   // (el lomo, a su izquierda)
  cara([pt(-hx, -hy, al), pt(hx, -hy, al), pt(hx, hy, al), pt(-hx, hy, al)], col.tapa);
  c.beginPath(); [[-.7, -.78], [.7, -.78], [.7, .78], [-.7, .78]].forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](...pt(a * hx, b * hy, al))); c.closePath(); c.strokeStyle = gris ? '#e9e2d6' : '#d9a441'; c.lineWidth = Math.max(.6, .1 * s); c.stroke();
  return [-1, 1].flatMap(a => [-1, 1].flatMap(b => [0, al].map(h => pt(a * hx, b * hy, h))));
}
// ---- EL PELO CON PESO: cada mechón es una cadena de nudos que cuelga de la nuca, cae, y choca con la cabeza, el tronco,
// los brazos, los muslos y el suelo. Con memoria (o.cuelga, ver EL VIENTO Y LO QUE CUELGA) además
// se mece: se atrasa al girar o correr. Sin memoria, cae hasta quedar quieto: el mismo dibujo siempre para la misma pose.
const PELO = { mechones: 11, nudos: 7, peso: 300, aire: 2, largos: [.80, .93, .86, 1.02, .95, 1.06, .92, 1.0, .84, .95, .78] };
const CADA_TRENZA = 120;   // (segundos, al menos, entre una vez que se le viene una trenza adelante y la otra: las demás veces vuelven solas a la espalda)
function peloConPeso(r, m, { hc, rad, Hf, Hr, Hu, melena, trenzas, casco = 1 }, est = {}, dt = 0, quieto = false){
  if (quieto && est.nudos) return est;
  const n = trenzas ? 6 : PELO.nudos, lgo = trenzas ? rad * 2.7 : rad * melena, raiz = [], tam = [], sigue = [], grueso = trenzas ? .25 : .10, suave_ = trenzas ? 26 : 46;
  if (trenzas) trenzas.forEach((p, i) => { const sd = i ? 1 : -1; raiz.push(p); tam.push(rad * .54); sigue.push(sum(p, por(unit(sum(sum(por(Hu, -.8), [0, 0, -.2]), sum(por(Hf, -.16), por(Hr, sd * .14)))), rad * .54))); });
  else for (let i = 0; i < PELO.mechones; i++) { const x = (i - 5) / 5, az = (180 + x * 66) * RAD, d = sum(por(Hf, Math.cos(az)), por(Hr, Math.sin(az))); raiz.push(sum(hc, sum(por(d, rad * .74), por(Hu, rad * .42)))); sigue.push(sum(hc, sum(por(d, rad * .90), por(Hu, -rad * .05)))); tam.push(lgo * PELO.largos[i] / (n - 1)); }
  if (!trenzas) for (const x of [-1, 1]) { const d = sum(por(Hr, x * .93), por(Hf, .36)); raiz.push(sum(hc, sum(por(d, rad * .9), por(Hu, rad * .2)))); sigue.push(sum(hc, sum(por(d, rad * .96), por(Hu, -rad * .1)))); tam.push(rad * .3); }   // (los dos mechones de las sienes)
  // con qué choca: [desde, hasta, radio]
  const g = m.gordura || 0, ex = ap(r.Rs, [1, 0, 0]), ey = ap(r.Rs, [0, 1, 0]), hm = m.hombros, baja = res(r.cadera, r.pecho), caps = [[hc, hc, rad * (trenzas ? .88 * casco : 1)]], R5 = trenzas ? 0 : 5;
  for (const x of [-1, 1]) caps.push([sum(r.pecho, sum(por(ex, x * hm * .42), por(baja, .16))), sum(r.cadera, por(ex, x * m.cadera * .6)), m.fondo * .98 + g]);
  caps.push([r.cuello, r.pecho, rad * .38]);
  for (const l of [0, 1]) caps.push([r.pecho, r.hombro[l], m.gBrazo * (trenzas ? .7 : 1.25)], [r.hombro[l], r.codo[l], m.gBrazo * (trenzas ? .6 : 1.3)], [r.cad[l], r.rodilla[l], m.gPierna * 1.3]);
  const firma = lgo + Object.values(m).join(), nuevo = !est.nudos || est.firma !== firma ||   // (otras medidas: se vuelve a asentar, no se sacude)
    Math.hypot(...res(raiz[R5], est.raiz)) > rad * 2.5;
  if (nuevo) { est.nudos = raiz.map((p, i) => Array.from({ length: n }, (_, k) => k < 1 ? p : sum(sigue[i], sum([0, 0, -tam[i] * (k - 1)], por(ey, trenzas ? -tam[i] * .2 * (k - 1) : 0))))); est.antes = est.nudos.map(M => M.map(p => [...p])); est.firma = firma; }
  const ai = est.aire && !nuevo && dt ? (([a, b], w) => [a - b * w, b + a * w].map(v => v * viento.v * (trenzas ? 130 : 260)))(soplo(), .9 * Math.sin((est.at || 0) * 2.1)) : null, at = est.at = (est.at || 0) + dt;   // (el viento, a soplos: cada mechón a su tiempo)
  const r0 = est.raiz && !nuevo ? est.raices : raiz, s0 = est.sigue && !nuevo ? est.sigue : sigue;
  /* (las trenzas van a la espalda; pero si se inclina, o si frena de golpe, el peso y el impulso se las traen por encima del hombro, y ahí se
     quedan —del— hasta que se las echa atrás con la mano —saca: { l, u }, de quién es la mano y cuánto lleva: la toma, la levanta y la suelta—) */
  const del = est.del ||= [false, false], pasa = est.pasa ||= [0, 0], sc = trenzas && !nuevo ? est.saca : null, toma = sc && sc.u > .28 && sc.u < .7 ? sc.l : -1; if (nuevo) { del.fill(false); pasa.fill(0); } if (sc && sc.u >= .7) { del[sc.l] = false; pasa[sc.l] = 0; }
  const atras = trenzas && Hu[2] > .5 && ap(r.Rs, [0, 0, 1])[2] > .82, pesa = trenzas && Hu[2] > .5 && !nuevo && dt;
  const asienta = nuevo || !dt, pasos = asienta ? suave_ : Math.max(1, Math.min(5, Math.round(Math.min(dt, .06) * 90))), h = asienta ? 1 / 45 : Math.min(dt, .06) / pasos, fr = asienta ? .80 : Math.exp(-(trenzas ? 13 : 3) * h), va = asienta ? [0, 0, 0] : res(raiz[R5], r0[R5]).map(v => v / pasos * (trenzas ? .9 : .35) * (1 - fr));   // (va: el cuerpo lo arrastra; la trenza, apretada, sigue más a la cabeza)
  for (let paso = 1; paso <= pasos; paso++) { const u = asienta ? 1 : paso / pasos, mez = (a, b) => [0, 1, 2].map(j => a[j] + (b[j] - a[j]) * u);
    est.nudos.forEach((M, i) => { const A = est.antes[i]; M[0] = mez(r0[i], raiz[i]); M[1] = mez(s0[i], sigue[i]);
      const so = ai ? (.75 + .55 * Math.sin(at * 3.1 + i * .8)) * h * h : 0;
      for (let k = 2; k < n; k++) { const p = M[k], a = A[k], q = [p[0] + (p[0] - a[0]) * fr + va[0] + (ai ? ai[0] * so : 0), p[1] + (p[1] - a[1]) * fr + va[1] + (ai ? ai[1] * so : 0), p[2] + (p[2] - a[2]) * fr + va[2] - PELO.peso * h * h]; A[k] = p; M[k] = q; } });
    for (let v = 0; v < 2; v++) {
      if (!trenzas) for (let i = 0; i < 10; i++) for (let k = 2; k < n; k++) {   // (los vecinos no se enciman ni se separan de más)
        const a = est.nudos[i][k], b = est.nudos[i + 1][k], d = res(b, a), l = Math.hypot(...d) || 1e-6, mi = rad * .13, ma = rad * .36, f = l < mi ? mi : l > ma ? ma : 0; if (f) { const c = (l - f) / l * .25; for (let j = 0; j < 3; j++) { a[j] += d[j] * c; b[j] -= d[j] * c; } } }
      est.nudos.forEach((M, i) => { const sien = trenzas || i >= PELO.mechones; for (let k = 2; k < n; k++) { const p = M[k];
        if (pasa[i] > 0 && k >= 3 && i !== toma) { const sd = i ? 1 : -1, al_ = pasa[i] > .2, q = sum(r.pecho, ap(r.Rs, [sd * hm * .75, al_ ? -m.fondo * .2 : m.fondo * 2, al_ ? rad * .9 : 0])); for (let j = 0; j < 3; j++) p[j] += (q[j] - p[j]) * .09; }   // (por encima del hombro)
        if (i === toma) { const w = k >= 3 ? .5 : .2; for (let j = 0; j < 3; j++) p[j] += (r.mano[i][j] - p[j]) * w; }
        for (let q = sien ? 1 : 0; q < (i === toma || pasa[i] > 0 ? 3 : caps.length); q++) { const [a, b, R0] = caps[q], ab = res(b, a), ap_ = res(p, a), t = Math.max(0, Math.min(1, punto(ap_, ab) / (punto(ab, ab) || 1))), d = [ap_[0] - ab[0] * t, ap_[1] - ab[1] * t, ap_[2] - ab[2] * t], l2 = punto(d, d), R = R0 + rad * grueso; if (l2 < R * R) { const c = R / (Math.sqrt(l2) || 1e-6) - 1; p[0] += d[0] * c; p[1] += d[1] * c; p[2] += d[2] * c; } }
        if (atras && del[i] && !(pasa[i] > 0) && i !== toma && k >= 3) { const f = m.fondo * 1.15 + rad * grueso - punto(res(p, r.pecho), ey); if (f > 0) for (let j = 0; j < 3; j++) p[j] += ey[j] * f * .4; }   // (la que quedó adelante, ahí se queda)
        if (atras && !del[i] && !(pasa[i] > 0) && i !== toma) { const f = punto(res(p, r.pecho), ey) + m.fondo * .55 + rad * grueso; if (f > 0) for (let j = 0; j < 3; j++) p[j] -= ey[j] * f * (f > m.fondo * 1.5 ? .15 : .6); }
        if (p[2] < .5) p[2] = .5;
        const e = M[k - 1], d = res(p, e); if (pesa && i !== toma) { const l = Math.hypot(...d) || 1e-6, ho = Math.hypot(d[0], d[1]); if (d[2] > -.68 * l && ho > 1e-6) { d[0] *= .733 * l / ho; d[1] *= .733 * l / ho; d[2] = -.68 * l; } }   // (la trenza pesa: vuela hasta unos 47°, no más)
        const c = tam[i] / (Math.hypot(...d) || 1e-6); M[k] = [e[0] + d[0] * c, e[1] + d[1] * c, e[2] + d[2] * c]; } }); } }
  if (trenzas) { const f = est.nudos.map(M => punto(res(M[n - 1], r.pecho), ey)); if (dt && est.f && !nuevo) f.forEach((x, i) => { pasa[i] = Math.max(0, pasa[i] - dt); if (i === toma || (sc && sc.l === i)) return;
      if (!atras) { if (x > m.fondo * .5 && !del[i] && !est.baja) { est.baja = true; if (est.hace > 0) return; est.hace = CADA_TRENZA; est.vez = (est.vez || 0) + 1; const v = est.vez % 5; for (const j of [0, 1]) if (v === 0 || v === j + 1) del[j] = true; } }   // (al agacharse: una, la otra, las dos, o ninguna)
      else if (est.v0 > 60 && est.v1 < 15 && !del[i] && !(est.hace > 0)) { est.hace = CADA_TRENZA; est.vez = (est.vez || 0) + 1; const j = est.vez % 2; if (!del[j]) { pasa[j] = .4; del[j] = true; } } });   // (al frenar de golpe viniendo corriendo: una)
    if (atras) est.baja = false; est.f = f; est.hace = Math.max(0, (est.hace || 0) - dt); if (dt && !nuevo) { const V = Math.hypot(raiz[0][0] - r0[0][0], raiz[0][1] - r0[0][1]) / dt; est.v1 = V; est.v0 = Math.max(V, (est.v0 || 0) - 110 * dt); } }
  if (asienta) est.antes = est.nudos.map(M => M.map(p => [...p]));
  est.raiz = raiz[R5]; est.raices = raiz; est.sigue = sigue; if (!trenzas) est.quieta = [0, 1].map(j => { const i = PELO.mechones + j; return sum(sigue[i], por(Hu, -tam[i] * (n - 2))); });
  return est;
}
// las cabezas: cuánto se afina hacia abajo, cuánto baja la mandíbula, el mentón, el pómulo, la nariz; el ojo y la ceja
const FORMAS = {   // (a la manera de 1979: frente ancha, pómulo lleno, mentón chico y en punta, ojos redondos)
  nina:   { largo: 1.146, nariz: 0.142, ojo: 0.78, ojoAncho: 0.722, ancho: 0.82, fondo: 0.935, casco: 1.066, ojoAz: 29.144, ojoEl: -12.375, cejaEl: -10.604, narizEl: -5.511, bocaEl: -0.516, orejaAz: -3.502, orejaEl: -13.974, bocaAncho: 1.363, orejaTam: 1.362, sube: 0.229,
            rx: [1, 0.919, 0.851, 0.779, 0.711, 0.633, 0.487, 0.262, 0], ry: [1, 0.974, 0.948, 0.915, 0.879, 0.842, 0.813, 0.794, 0.79],
            joven: true, cuello: 1.35, subir: .34, ceja: .62, rubor: .1, pestana: true },   // (ajustada por siluetas completas, con CMA-ES, a una lámina de seis vistas)
  nino:   { joven: true, kMenton: .94, kQuijada: 1.06, kCeja: 1.15, pestana: false, subir: .30, afina: .27, largo: 1.05, menton: .11, pomulo: .07, nariz: .18, ojo: 1.05, ceja: .8,  rubor: .2 },
  mujer:  { kMenton: 1.05, kQuijada: 1.02, kOjo: .84, kCeja: .95, subir: .22, afina: .36, largo: 1.16, menton: .14, pomulo: .06, nariz: .24, ojo: .86,  ceja: .7,  rubor: .14, pestana: true },
  hombre: { kMenton: 1.10, kQuijada: 1.22, kOjo: .70, kCeja: 1.7, kCuello: 1.3, subir: .22, afina: .2,  largo: 1.21, menton: .14, pomulo: .05, nariz: .28, ojo: .7,   ceja: 1.1, rubor: 0 },
};
const BASE = { ancho: 1, alto: 1, fondo: 1, exp: 1.7, mentonAncho: 34, mentonEl: -56, pomuloEl: -24,
  ojoAz: 31, ojoEl: -7, ojoAncho: 1, cejaEl: 0, narizEl: 0, bocaEl: 0, bocaAncho: 1, orejaAz: 0, orejaEl: 0, orejaTam: 1, cuello: 1, mandibula: 0, punta: 0, casco: 1.07, sube: 0, subir: .15, claves: true, joven: false, kCuello: 1, kAncho: 1, kMenton: 1, kQuijada: 1, kOjo: 1, kCeja: .9 };
FORMAS.anime_m = { ...FORMAS.mujer, anime: true, joven: true, kMenton: 1, kQuijada: 1, kOjo: 1.24, kCeja: .9, kCuello: .74, subir: .26, rubor: .05, casco: 1.07 };
FORMAS.nina_anime = { ...FORMAS.anime_m, kMenton: .93, kQuijada: 1.05, kOjo: 1.32, kCeja: .85, kCuello: .8, rubor: .13 };
FORMAS.nino_anime = { ...FORMAS.nina_anime, kMenton: .97, kQuijada: 1.09, kOjo: 1.14, kCeja: 1.35, kCuello: .95, rubor: .08, pestana: false };
FORMAS.anime_h = { ...FORMAS.anime_m, kMenton: 1.07, kQuijada: 1.05, kOjo: 1.02, kCeja: 1.7, kCuello: 1.25, rubor: 0, pestana: false };
for (const k of Object.keys(FORMAS)) FORMAS[k] = { ...BASE, ...FORMAS[k] };
const campana = (x, m, a) => Math.exp(-(((x - m) / a) ** 2));
const derechaPantalla = () => { const g = E.camara.giro * RAD; return [Math.cos(g), -Math.sin(g), 0]; };
// el ojo: el blanco, el iris grande con su pupila y su brillo, y el párpado de arriba en una línea firme
// ---- LA CABEZA DIBUJADA: como en animación, no es una bola con rasgos encima, sino dibujos clave (de frente, de tres
// cuartos, de perfil, de tres cuartos por atrás y de espaldas) hechos con curvas, y entre uno y otro se pasa punto a punto.
// Unidad: el medio ancho de la cabeza de frente. x: hacia donde mira; y: hacia arriba; z: hacia quien mira (para cabecear).
// CARA: del pelo de la frente, por el lado de allá, al mentón (el 10), y por el de acá —la quijada, la oreja— otra vez al pelo
const CLAVE = {
  cara: [
    [[.40, .93], [.80, .50], [.865, .05], [.835, -.30], [.785, -.50], [.735, -.63], [.67, -.75], [.59, -.86], [.47, -.985], [.25, -1.155], [0, -1.235], [-.25, -1.155], [-.59, -.86], [-.785, -.50], [-.835, -.30], [-.865, .05], [-.80, .50], [-.40, .93]],
    [[.72, .86], [.955, .48], [.965, .08], [.885, -.17], [.905, -.40], [.895, -.55], [.865, -.68], [.825, -.80], [.765, -.93], [.655, -1.10], [.47, -1.20], [.20, -1.09], [-.20, -.88], [-.49, -.66], [-.61, -.42], [-.64, .02], [-.46, .52], [.02, .90]],
    [[.70, .88], [.93, .52], [.955, .10], [.895, -.17], [1.085, -.475], [.965, -.575], [.975, -.68], [.915, -.755], [.935, -.86], [.875, -1.08], [.72, -1.185], [.42, -1.07], [.10, -.90], [-.10, -.72], [-.13, -.45], [.02, .02], [.22, .46], [.46, .80]],
    [[.80, .62], [.90, .42], [.925, .08], [.885, -.16], [.905, -.34], [.90, -.46], [.885, -.57], [.855, -.68], [.81, -.79], [.72, -.92], [.62, -.97], [.54, -.93], [.47, -.82], [.44, -.68], [.45, -.42], [.60, .02], [.71, .34], [.76, .54]],
    [[.86, .30], [.90, .20], [.92, .02], [.91, -.12], [.90, -.22], [.89, -.28], [.88, -.32], [.87, -.36], [.86, -.40], [.85, -.44], [.84, -.46], [.84, -.44], [.84, -.40], [.85, -.32], [.86, -.22], [.88, .02], [.87, .16], [.86, .26]],
  ],
  // (la de anime: el mentón en punta, la nariz chica, la boca y la barbilla más adentro)
  caraAnime: [
    [[.40, .93], [.80, .50], [.865, .05], [.845, -.28], [.795, -.50], [.72, -.645], [.63, -.775], [.52, -.895], [.37, -1.03], [.15, -1.175], [0, -1.215], [-.15, -1.175], [-.52, -.895], [-.795, -.50], [-.845, -.28], [-.865, .05], [-.80, .50], [-.40, .93]],
    [[.72, .86], [.955, .48], [.965, .08], [.90, -.15], [.93, -.37], [.895, -.55], [.83, -.70], [.76, -.83], [.675, -.96], [.56, -1.11], [.44, -1.165], [.24, -1.08], [-.16, -.86], [-.49, -.64], [-.61, -.40], [-.64, .02], [-.46, .52], [.02, .90]],
    [[.70, .88], [.93, .52], [.945, .10], [.875, -.15], [1.02, -.455], [.915, -.555], [.915, -.66], [.868, -.73], [.872, -.82], [.80, -1.02], [.67, -1.115], [.42, -1.02], [.10, -.86], [-.10, -.70], [-.13, -.45], [.02, .02], [.22, .46], [.46, .80]],
    [[.80, .62], [.90, .42], [.925, .08], [.885, -.16], [.90, -.34], [.885, -.46], [.86, -.57], [.82, -.68], [.77, -.78], [.68, -.90], [.60, -.94], [.54, -.90], [.47, -.80], [.44, -.66], [.45, -.42], [.60, .02], [.71, .34], [.76, .54]],
    [[.86, .30], [.90, .20], [.92, .02], [.91, -.12], [.90, -.22], [.89, -.28], [.88, -.32], [.87, -.36], [.86, -.40], [.85, -.44], [.84, -.46], [.84, -.44], [.84, -.40], [.85, -.32], [.86, -.22], [.88, .02], [.87, .16], [.86, .26]],
  ],
  caraZ: [[.75, .45, .30, .35, .42, .45, .48, .50, .55, .68, .74, .68, .50, .42, .35, .30, .45, .75]],   // (hacia adelante, de frente)
  pelo: [
    [[0, 1.2], [.52, 1.055], [.88, .65], [1, .15], [.93, -.32], [.58, -.72], [0, -.85], [-.58, -.72], [-.93, -.32], [-1, .15], [-.88, .65], [-.52, 1.055]],
    [[-.05, 1.2], [.50, 1.07], [.90, .70], [1.0, .28], [.80, -.15], [.35, -.55], [-.10, -.76], [-.55, -.70], [-.90, -.32], [-1.09, .20], [-.98, .72], [-.58, 1.075]],
    [[-.06, 1.2], [.44, 1.08], [.83, .76], [.955, .42], [.60, 0], [.15, -.45], [-.14, -.78], [-.52, -.74], [-.92, -.32], [-1.13, .20], [-1.01, .73], [-.60, 1.08]],
    [[0, 1.2], [.50, 1.07], [.87, .70], [.955, .28], [.74, -.20], [.42, -.68], [-.02, -.92], [-.52, -.80], [-.90, -.35], [-1.07, .20], [-.95, .72], [-.55, 1.07]],
    [[0, 1.2], [.52, 1.055], [.88, .65], [1, .15], [.94, -.34], [.56, -.82], [0, -.96], [-.56, -.82], [-.94, -.34], [-1, .15], [-.88, .65], [-.52, 1.055]],
  ],
  // [x, y, medio ancho]: el ojo de acá, el de allá, la oreja de acá, la nariz (x de la punta), la boca
  ojoAca: [[-.43, -.21, .165], [.16, -.20, .16], [.745, -.20, .085], [1.05, -.2, .02], [1.1, -.2, .01]],
  ojoAlla: [[.43, -.21, .165], [.815, -.20, .088], [1.05, -.2, .02], [1.1, -.2, .01], [1.1, -.2, .01]],
  oreja: [[-.915, -.36, .085], [-.70, -.32, .165], [-.17, -.32, .19], [.40, -.34, .15], [.955, -.36, .06]],
  boca: [[0, -.80, .165], [.545, -.80, .145], [.865, -.775, .10], [1, -.7, .02], [1, -.7, .01]],
};
// la cabeza de Matthew, calcada de una lámina de seis vistas: frente amplia, bigotazo, barba de collar, nariz grande y la melena
// despeinada en la nuca. Las mismas cinco claves de giro. cara: piel y barba juntas; piel: lo que queda sin pelo.
CLAVE.bigote = (() => {
  const esp = L => L.map(([x, y]) => [-x, y]);
  const nuca = [[-.87, .24], [-.97, -.12], [-1.10, -.34], [-.99, -.34], [-1.08, -.55], [-.97, -.52], [-1.02, -.73], [-.91, -.66], [-.90, -.86], [-.81, -.76], [-.77, -.94], [-.68, -.82], [-.60, -.60], [-.60, -.2]];
  const atr = [[-.90, .27], [-.97, -.10], [-1.08, -.30], [-.98, -.33], [-1.05, -.55], [-.90, -.55], [-.92, -.78], [-.76, -.74], [-.72, -.98], [-.54, -.86], [-.42, -1.06], [-.22, -.90], [-.04, -1.06], [.04, -.4]];
  const junto = (n, x, y) => Array.from({ length: n }, () => [x, y]);
  return {
    cara: [
      [[.22, 1.05], [.57, .73], [.68, .27], [.715, -.20], [.735, -.54], [.715, -.80], [.65, -.99], [.53, -1.16], [.37, -1.29], [.19, -1.37], [0, -1.40], [-.25, -1.35], [-.53, -1.16], [-.715, -.80], [-.735, -.50], [-.69, .22], [-.57, .73], [-.22, 1.05]],
      [[.42, 1.07], [.76, .88], [.90, .56], [.94, .36], [.90, .09], [.94, -.12], [.955, -.45], [.90, -.80], [.90, -1.02], [.78, -1.24], [.38, -1.40], [-.06, -1.30], [-.35, -.98], [-.44, -.60], [-.45, -.43], [-.37, .27], [-.29, .79], [0, 1.02]],
      [[.44, 1.05], [.73, .85], [.89, .50], [.91, .27], [.89, .10], [.95, -.20], [1.05, -.72], [.99, -.96], [1.03, -1.10], [.96, -1.31], [.73, -1.40], [.32, -1.29], [.06, -1.01], [-.02, -.60], [0, -.43], [.04, .21], [.08, .73], [.23, 1.0]],
      [[.78, .62], [.87, .45], [.89, .25], [.88, .10], [.87, -.05], [.90, -.25], [.92, -.55], [.90, -.80], [.88, -.95], [.80, -1.12], [.66, -1.18], [.52, -1.08], [.45, -.86], [.43, -.60], [.44, -.43], [.58, .05], [.70, .34], [.74, .54]],
      [[.80, .30], [.84, .20], [.85, .02], [.85, -.12], [.85, -.22], [.84, -.28], [.84, -.32], [.83, -.36], [.82, -.40], [.81, -.44], [.80, -.46], [.80, -.44], [.80, -.40], [.81, -.32], [.82, -.22], [.83, .02], [.82, .16], [.81, .26]],
    ],
    piel: [
      [[-.69, .24], [-.63, -.04], [-.65, -.43], [-.60, -.72], [-.47, -.93], [-.27, -1.07], [0, -1.05], [.27, -1.07], [.47, -.93], [.60, -.72], [.65, -.43], [.63, -.04], [.69, .24], [.57, .73], [.24, 1.03], [0, .97], [-.24, 1.03], [-.57, .73]],
      [[-.35, .27], [-.26, -.08], [-.30, -.43], [-.22, -.72], [.03, -.92], [.32, -1.06], [.58, -1.09], [.76, -1.02], [.84, -.90], [.90, -.78], [.955, -.45], [.94, -.12], [.90, .09], [.94, .36], [.76, .88], [.42, 1.07], [0, 1.02], [-.29, .79]],
      [[.23, .24], [.30, -.11], [.23, -.43], [.32, -.72], [.52, -.95], [.81, -1.12], [.94, -1.06], [1.0, -1.02], [.99, -.95], [1.05, -.72], [.98, -.40], [.93, -.20], [.89, .10], [.91, .27], [.73, .85], [.44, 1.05], [.23, 1.0], [.08, .73]],
      [[.70, .22], [.75, -.02], [.72, -.25], [.74, -.44], [.78, -.60], [.83, -.72], [.87, -.74], [.89, -.72], [.90, -.66], [.91, -.58], [.91, -.45], [.90, -.25], [.87, -.05], [.88, .10], [.87, .45], [.78, .62], [.74, .54], [.70, .36]],
      junto(18, .83, 0),
    ],
    pelo: [
      [[0, 1.2], [.45, 1.09], [.75, .74], [.87, .24], [.90, -.30], [.62, -.72], [0, -.85], [-.62, -.72], [-.90, -.30], [-.87, .24], [-.75, .74], [-.45, 1.09]],
      [[.02, 1.2], [.42, 1.10], [.66, .80], [.70, .28], [.60, -.15], [.30, -.5], [-.10, -.66], [-.50, -.66], [-.86, -.30], [-.96, .18], [-.84, .68], [-.44, 1.08]],
      [[.10, 1.2], [.42, 1.11], [.60, .80], [.62, .42], [.50, 0], [.10, -.40], [-.14, -.62], [-.50, -.68], [-.84, -.32], [-.95, .18], [-.82, .70], [-.38, 1.09]],
      [[0, 1.2], [.46, 1.07], [.80, .70], [.88, .28], [.70, -.20], [.42, -.60], [-.02, -.80], [-.50, -.76], [-.86, -.35], [-1.0, .20], [-.88, .72], [-.50, 1.07]],
      [[0, 1.2], [.48, 1.07], [.80, .70], [.91, .22], [.88, -.34], [.54, -.74], [0, -.84], [-.54, -.74], [-.88, -.34], [-.91, .22], [-.80, .70], [-.48, 1.07]],
    ],
    nucaAca: [nuca,
      [[-.90, .30], [-.99, -.08], [-1.17, -.21], [-1.02, -.24], [-1.16, -.43], [-1.02, -.43], [-1.09, -.66], [-.93, -.57], [-.94, -.78], [-.83, -.69], [-.84, -.88], [-.70, -.87], [-.55, -.62], [-.50, -.2]],
      [[-.90, .27], [-.96, -.08], [-1.19, -.21], [-1.05, -.25], [-1.19, -.52], [-1.02, -.46], [-1.10, -.72], [-.95, -.66], [-.96, -.92], [-.83, -.81], [-.80, -1.0], [-.61, -.92], [-.36, -.78], [-.20, -.3]],
      [[-.96, .27], [-1.03, -.10], [-1.18, -.28], [-1.04, -.32], [-1.12, -.55], [-.96, -.55], [-.98, -.80], [-.80, -.76], [-.76, -1.0], [-.55, -.88], [-.38, -1.06], [-.20, -.92], [-.02, -1.06], [.04, -.4]], atr],
    nucaAlla: [esp(nuca), junto(14, .45, -.1), junto(14, .05, -.35),
      [[.60, .1], [.62, -.10], [.64, -.3], [.60, -.33], [.62, -.55], [.55, -.55], [.56, -.78], [.46, -.74], [.44, -.98], [.33, -.88], [.26, -1.06], [.13, -.92], [0, -1.06], [-.04, -.4]], esp(atr)],
    bigote: [
      [[0, -.24], [.28, -.21], [.54, -.34], [.66, -.57], [.60, -.78], [.34, -.73], [0, -.68], [-.34, -.73], [-.60, -.78], [-.66, -.57], [-.54, -.34], [-.28, -.21]],
      [[.70, -.24], [.96, -.20], [1.10, -.34], [1.13, -.57], [1.02, -.79], [.87, -.72], [.64, -.68], [.29, -.73], [-.03, -.82], [-.12, -.60], [.09, -.31], [.38, -.18]],
      [[1.02, -.24], [1.20, -.27], [1.30, -.40], [1.30, -.57], [1.16, -.69], [1.02, -.72], [.90, -.75], [.70, -.83], [.48, -.80], [.44, -.55], [.58, -.31], [.81, -.22]],
      [[.88, -.25], [1.0, -.28], [1.05, -.38], [1.05, -.52], [.98, -.64], [.92, -.68], [.88, -.70], [.80, -.70], [.75, -.65], [.75, -.50], [.78, -.35], [.82, -.25]],
      junto(12, .6, -.4)],
    nariz: [
      [[-.13, .10], [-.23, -.10], [-.17, -.22], [0, -.25], [.17, -.22], [.23, -.10], [.13, .10]],
      [[.50, .03], [.41, -.08], [.45, -.20], [.68, -.25], [.92, -.24], [.96, -.11], [.65, .20]],
      [[.87, -.02], [.85, -.12], [.88, -.22], [1.06, -.26], [1.20, -.28], [1.23, -.17], [.90, .18]],
      [[.84, -.02], [.84, -.10], [.86, -.18], [.92, -.22], [.99, -.24], [1.0, -.16], [.86, .10]],
      junto(7, .6, -.2)],
    ojoAca: [[-.32, .15, .165], [.26, .17, .155], [.77, .16, .085], [1.05, .2, .02], [1.1, .2, .01]],
    ojoAlla: [[.32, .15, .165], [.79, .17, .095], [1.0, .16, .02], [1.1, .2, .01], [1.1, .2, .01]],
    oreja: [[-.765, -.18, .09], [-.57, -.20, .145], [-.13, -.17, .17], [.40, -.20, .13], [.86, -.20, .06]],
    boca: [[0, -.84, .15], [.60, -.84, .13], [.92, -.86, .07], [1, -.8, .02], [1, -.8, .01]],
  };
})();
// Marilla, de su lámina: cara larga, la raya al medio, los pliegues junto a la boca, la nariz aguileña y el moño bajo. (La cara,
// en 20 puntos: del pico del pelo en la frente, por el lado de allá, al mentón —el 10— y por el de acá otra vez arriba.)
CLAVE.marilla = {
  sinFlequillo: true, seria: true, forma: { rubor: .03, kCeja: .85 }, blanco: '#fbe3cc', altoOjo: .80, orejaAlto: 1.22, orejaAlla: [.68, -.34],
  cara: (() => { const v4 = [[.72, .64], [.78, .60], [.85, .42], [.875, .20], [.87, 0], [.90, -.22], [.895, -.42], [.87, -.62], [.83, -.80], [.77, -.98], [.66, -1.05], [.55, -1.0], [.48, -.88], [.43, -.72], [.40, -.50], [.44, -.25], [.56, .10], [.64, .34], [.68, .50], [.70, .60]]; return [
    [[0, .87], [.21, .92], [.50, .77], [.64, .49], [.65, .15], [.62, -.22], [.59, -.56], [.57, -.82], [.43, -1.06], [.24, -1.235], [0, -1.30], [-.24, -1.235], [-.43, -1.06], [-.57, -.82], [-.59, -.56], [-.62, -.22], [-.65, .15], [-.64, .49], [-.50, .77], [-.21, .92]],
    [[.47, .885], [.62, .91], [.81, .71], [.90, .43], [.89, .12], [.865, -.13], [.865, -.42], [.79, -.81], [.71, -1.01], [.63, -1.18], [.42, -1.27], [.20, -1.21], [.02, -1.10], [-.20, -.90], [-.31, -.60], [-.325, -.28], [-.33, .15], [-.27, .49], [-.02, .83], [.29, .94]],
    [[.59, .905], [.735, .855], [.86, .71], [.96, .375], [.94, .065], [1.165, -.39], [1.03, -.52], [.99, -.85], [.965, -.97], [.96, -1.16], [.82, -1.245], [.54, -1.165], [.34, -1.04], [.23, -.90], [.16, -.64], [.20, -.33], [.26, .09], [.225, .49], [.34, .77], [.48, .895]],
    v4, v4.map(([x, y]) => [.80 + (x - .65) * .12, y * .35 - .06])]; })(),
  pelo: [
    [[0, 1.21], [.43, 1.09], [.75, .78], [.87, .35], [.80, -.20], [.55, -.55], [0, -.70], [-.55, -.55], [-.80, -.20], [-.87, .35], [-.75, .78], [-.43, 1.09]],
    [[.05, 1.2], [.51, 1.12], [.82, .86], [.92, .47], [.78, 0], [.30, -.42], [-.10, -.58], [-.45, -.52], [-.79, -.19], [-.93, .32], [-.79, .80], [-.42, 1.11]],
    [[.06, 1.2], [.48, 1.10], [.72, .92], [.66, .60], [.45, .05], [.12, -.40], [-.22, -.76], [-.60, -.46], [-.87, -.05], [-.94, .32], [-.75, .83], [-.40, 1.11]],
    [[0, 1.2], [.46, 1.08], [.78, .74], [.87, .30], [.68, -.20], [.40, -.60], [-.02, -.78], [-.48, -.68], [-.80, -.28], [-.94, .27], [-.82, .78], [-.46, 1.1]],
    [[0, 1.21], [.44, 1.09], [.76, .78], [.89, .30], [.83, -.24], [.50, -.66], [0, -.80], [-.50, -.66], [-.83, -.24], [-.89, .30], [-.76, .78], [-.44, 1.09]],
  ],
  raya: [[[0, .88], [.01, 1.02], [.03, 1.16]], [[.47, .89], [.43, 1.02], [.33, 1.15]], [[.60, .91], [.62, .96], [.60, 1.03]], [[.6, .8], [.6, .8], [.6, .8]], [[.6, .8], [.6, .8], [.6, .8]]],
  nariz: [[[-.08, -.06], [-.10, -.25], [-.11, -.40], [-.09, -.45], [-.03, -.465]], [[.60, -.05], [.67, -.21], [.725, -.36], [.70, -.44], [.60, -.485]], [[.94, .06], [1.06, -.16], [1.165, -.39], [1.11, -.48], [1.02, -.52]], [[.87, 0], [.88, -.1], [.90, -.22], [.90, -.3], [.89, -.4]], [[.8, 0], [.8, 0], [.8, 0], [.8, 0], [.8, 0]]],
  aleta: [[[.17, -.35], [.20, -.42], [.17, -.47]], [[.50, -.40], [.47, -.45], [.51, -.475]], [[.90, -.40], [.87, -.46], [.92, -.49]]],
  pliegueAca: [[[-.24, -.54], [-.31, -.68], [-.30, -.83]], [[.33, -.51], [.24, -.68], [.19, -.86]], [[.85, -.52], [.77, -.68], [.72, -.90]]],
  pliegueAlla: [[[.24, -.54], [.31, -.68], [.30, -.83]], [[.75, -.56], [.765, -.66], [.75, -.77]], [[.99, -.62], [.99, -.66], [.99, -.70]]],
  ojoAca: [[-.325, .03, .155], [.20, .04, .15], [.80, .03, .085], [1.05, .0, .02], [1.1, 0, .01]],
  ojoAlla: [[.325, .03, .155], [.745, .035, .095], [1.05, .03, .02], [1.1, 0, .01], [1.1, 0, .01]],
  oreja: [[-.68, -.34, .085], [-.46, -.30, .15], [-.01, -.30, .17], [.42, -.32, .13], [.84, -.34, .06]],
  boca: [[0, -.76, .165], [.50, -.76, .14], [.93, -.77, .075], [1, -.7, .02], [1, -.7, .01]],
  mono: [[0, -.50], [-.64, -.53], [-.69, -.56], [-.45, -.52], [0, -.46]],
};
// la Sra. Lynde, de la lámina de los cuerpos: el peinado alto y ondeado con rodetes, las mejillas llenas y la papada
CLAVE.lynde = {
  sinFlequillo: true, sinOreja: true, blanco: '#fff3e2', altoOjo: .95, orejaAlla: [.6, -.3], forma: { rubor: .12, kCeja: .9, kOjo: .84 }, monoTam: 1.35,
  cara: [
    [[0, .72], [.27, .74], [.50, .53], [.61, .18], [.64, -.15], [.74, -.47], [.78, -.78], [.69, -1.05], [.48, -1.24], [.25, -1.32], [0, -1.34], [-.25, -1.32], [-.50, -1.23], [-.70, -1.03], [-.78, -.76], [-.73, -.44], [-.63, -.05], [-.60, .28], [-.47, .58], [-.25, .75]],
    [[.45, .72], [.66, .76], [.84, .60], [.93, .30], [.92, .02], [.96, -.25], [1.0, -.55], [.96, -.86], [.84, -1.12], [.66, -1.29], [.42, -1.35], [.14, -1.30], [-.14, -1.16], [-.32, -.92], [-.38, -.64], [-.33, -.34], [-.27, .05], [-.22, .35], [-.06, .62], [.18, .76]],
    [[.70, .78], [.83, .73], [.93, .55], [.985, .30], [.96, .06], [1.18, -.33], [1.06, -.47], [1.09, -.72], [1.01, -.83], [1.03, -1.03], [.84, -1.34], [.50, -1.33], [.20, -1.22], [.06, -1.02], [.08, -.72], [.22, -.44], [.28, -.05], [.32, .25], [.44, .55], [.57, .72]],
    CLAVE.marilla.cara[3].map(([x, y]) => [x * (y < -.3 ? 1.05 : 1), y]), CLAVE.marilla.cara[4]],
  pelo: [
    [[0, 1.2], [.46, 1.12], [.86, .76], [1.12, .24], [1.12, -.28], [.78, -.70], [0, -.85], [-.78, -.70], [-1.12, -.28], [-1.12, .24], [-.86, .76], [-.46, 1.12]],
    [[.05, 1.22], [.56, 1.14], [.94, .84], [1.10, .42], [1.02, -.05], [.40, -.55], [-.10, -.72], [-.62, -.74], [-1.02, -.30], [-1.12, .26], [-.90, .78], [-.46, 1.12]],
    [[.06, 1.21], [.60, 1.12], [1.0, .86], [.92, .55], [.55, .05], [.20, -.50], [-.25, -.84], [-.72, -.64], [-.98, -.15], [-1.02, .32], [-.82, .82], [-.40, 1.11]],
    [[0, 1.2], [.50, 1.10], [.92, .74], [1.08, .28], [.92, -.25], [.48, -.68], [-.02, -.86], [-.55, -.78], [-.98, -.32], [-1.08, .25], [-.92, .76], [-.50, 1.10]],
    [[0, 1.2], [.50, 1.10], [.92, .72], [1.12, .24], [1.06, -.30], [.60, -.76], [0, -.90], [-.60, -.76], [-1.06, -.30], [-1.12, .24], [-.92, .72], [-.50, 1.10]],
  ],
  ondas: [   // (las ondas del peinado, de la raya a los lados)
    [[[.10, .82], [.52, .84], [.86, .50]], [[.62, .36], [.90, .26], [1.0, -.12]], [[-.10, .82], [-.52, .84], [-.86, .50]], [[-.62, .36], [-.90, .26], [-1.0, -.12]], [[0, .74], [-.05, .95], [.06, 1.16]]],
    [[[.55, .80], [.84, .82], [1.0, .55]], [[.96, .30], [1.02, .22], [1.03, .0]], [[.30, .86], [-.20, .86], [-.58, .45]], [[-.28, .42], [-.66, .30], [-.84, -.18]], [[.45, .76], [.38, .96], [.34, 1.14]]],
    [[[.9, .82], [.9, .82], [.9, .82]], [[.9, .6], [.9, .6], [.9, .6]], [[.56, .84], [.05, .90], [-.45, .48]], [[.24, .36], [-.26, .36], [-.60, -.10]], [[.28, -.10], [-.12, -.14], [-.38, -.48]]],
    [[[.8, .8], [.8, .8], [.8, .8]], [[.8, .5], [.8, .5], [.8, .5]], [[.40, .95], [.02, .78], [-.30, .30]], [[.70, .40], [.40, .20], [.16, -.10]], [[-.5, .9], [-.72, .5], [-.78, .1]]],
    [[[.35, 1.0], [.50, .55], [.40, .05]], [[.80, .60], [.86, .2], [.66, -.25]], [[-.35, 1.0], [-.50, .55], [-.40, .05]], [[-.80, .60], [-.86, .2], [-.66, -.25]], [[0, 1.0], [0, .6], [0, .2]]],
  ],
  nariz: [[[.02, -.12], [.07, -.24], [.09, -.32], [.05, -.37], [-.02, -.36]], [[.68, -.10], [.76, -.22], [.84, -.34], [.80, -.42], [.70, -.43]], [[.965, .03], [1.08, -.16], [1.18, -.33], [1.14, -.43], [1.05, -.47]], [[.87, 0], [.88, -.1], [.90, -.22], [.90, -.3], [.89, -.4]], [[.8, 0], [.8, 0], [.8, 0], [.8, 0], [.8, 0]]],
  aleta: [[[-.12, -.30], [-.15, -.36], [-.10, -.40]], [[.54, -.32], [.51, -.38], [.56, -.42]], [[.94, -.32], [.91, -.38], [.96, -.43]]],
  pliegueAca: [[[-.27, -.44], [-.35, -.57], [-.34, -.72]], [[.32, -.44], [.24, -.60], [.25, -.76]], [[.84, -.46], [.76, -.60], [.78, -.76]]],
  pliegueAlla: [[[.27, -.44], [.35, -.57], [.34, -.72]], [[.86, -.48], [.89, -.58], [.87, -.70]], [[1.0, -.6], [1.0, -.63], [1.0, -.66]]],
  papada: [[[-.30, -1.02], [0, -1.12], [.30, -1.02]], [[.30, -1.06], [.60, -1.13], [.84, -1.0]], [[.60, -1.0], [.84, -1.12], [1.0, -1.06]]],
  ojoAca: [[-.30, -.03, .15], [.20, -.02, .145], [.82, -.03, .08], [1.05, .0, .02], [1.1, 0, .01]],
  ojoAlla: [[.30, -.03, .15], [.77, -.02, .09], [1.05, .03, .02], [1.1, 0, .01], [1.1, 0, .01]],
  oreja: CLAVE.marilla.oreja,
  boca: [[0, -.74, .13], [.56, -.74, .12], [1.0, -.77, .065], [1, -.7, .02], [1, -.7, .01]],
  mono: [[0, -.45], [-.66, -.48], [-.82, -.46], [-.50, -.36], [0, -.28]],
};
// Diana, de la suya: el flequillo en mechones que caen hacia un lado, los dos lazos rojos y las trenzas dobladas en aro
CLAVE.diana = {
  menton: .82,
  forma: { kOjo: .92, kCeja: .8, kQuijada: 1, pestana: true, rubor: .12 }, orejaAlto: .85, orejaAlla: [.69, -.52], lazos: true, corre: a => a < -12 ? -16 : 0,
  cara: [
    [[.40, .93], [.66, .50], [.70, .05], [.69, -.20], [.655, -.42], [.61, -.60], [.55, -.76], [.46, -.89], [.33, -1.02], [.16, -1.12], [0, -1.155], [-.16, -1.12], [-.46, -.89], [-.61, -.60], [-.67, -.35], [-.70, .05], [-.66, .50], [-.40, .93]],
    [[.72, .86], [.90, .48], [.87, .10], [.82, -.10], [.845, -.33], [.82, -.52], [.78, -.67], [.73, -.81], [.66, -.94], [.51, -1.11], [.34, -1.19], [.14, -1.14], [-.19, -.91], [-.40, -.69], [-.45, -.45], [-.47, .02], [-.36, .52], [.05, .90]],
    [[.70, .90], [.95, .55], [.985, .25], [.90, -.09], [1.06, -.45], [1.0, -.56], [.995, -.69], [.93, -.765], [.925, -.88], [.87, -1.08], [.72, -1.22], [.40, -1.12], [.12, -.93], [-.04, -.74], [-.08, -.45], [.05, .02], [.22, .46], [.46, .80]],
    CLAVE.caraAnime[3], CLAVE.caraAnime[4]],
  pelo: [
    [[0, 1.22], [.49, 1.08], [.83, .72], [.97, .22], [.90, -.25], [.56, -.62], [0, -.75], [-.56, -.62], [-.90, -.25], [-.97, .22], [-.83, .72], [-.49, 1.08]],
    [[-.02, 1.21], [.53, 1.12], [.90, .84], [1.03, .45], [.86, -.02], [.35, -.50], [-.10, -.70], [-.50, -.70], [-.90, -.27], [-1.07, .22], [-.92, .76], [-.52, 1.12]],
    [[.04, 1.21], [.56, 1.10], [.92, .88], [1.05, .50], [.70, .02], [.15, -.45], [-.14, -.74], [-.50, -.84], [-.94, -.34], [-1.08, .18], [-.90, .74], [-.47, 1.10]],
    [[0, 1.2], [.50, 1.08], [.86, .72], [.96, .28], [.76, -.20], [.42, -.66], [-.02, -.88], [-.52, -.78], [-.92, -.34], [-1.07, .20], [-.93, .73], [-.53, 1.09]],
    [[0, 1.19], [.52, 1.08], [.87, .69], [.99, .18], [.93, -.32], [.55, -.76], [0, -.90], [-.55, -.76], [-.93, -.32], [-.99, .18], [-.87, .69], [-.52, 1.08]],
  ],
  flequillo: [[-50, -.20], [-46, .02], [-39, .17], '/', [-27, .36], [-9, .54], '/', [-15, .38], [-19, .20], '/', [-7, .38], [14, .66], '/', [9, .44], [6, .19], '/', [21, .40], [39, .70], '/', [45, .44], [49, .10], [52, -.22]],   // ([ángulo, altura], de izquierda a derecha de la pantalla, mirando de frente)
  nariz: [[[.10, -.36], [.14, -.44], [.10, -.49]], [[.61, -.32], [.66, -.41], [.59, -.475]], [[.97, -.28], [1.06, -.45], [1.0, -.56]], [[.9, -.2], [.9, -.34], [.89, -.46]], [[.8, -.2], [.8, -.2], [.8, -.2]]],
  ojoAca: [[-.38, -.17, .165], [.10, -.16, .16], [.755, -.18, .085], [1.05, -.2, .02], [1.1, -.2, .01]],
  ojoAlla: [[.38, -.17, .165], [.715, -.155, .105], [1.05, -.2, .02], [1.1, -.2, .01], [1.1, -.2, .01]],
  oreja: [[-.69, -.52, .07], [-.49, -.56, .13], [-.02, -.60, .15], [.40, -.50, .13], [.84, -.50, .05]],
  boca: [[0, -.76, .15], [.46, -.775, .135], [.90, -.79, .075], [1, -.7, .02], [1, -.7, .01]],
  // [x, y, ancho del lóbulo de adelante, del de atrás]: el lazo de cada lado
  lazoAca: [[-.97, -.08, .36, .30], [-.83, -.12, .50, .43], [-.34, -.15, .58, .48], [.42, -.13, .46, .46], [.94, -.08, .30, .36]],
  lazoAlla: [[.97, -.08, .36, .30], [1.0, -.08, .24, .30], [.30, -.10, .2, .2], [-.86, -.10, .26, .32], [-.94, -.08, .30, .36]],
};
// Gilbert, de la suya: el copete ondeado, dos puntas sobre la frente, las cejas con carácter y el mentón en punta
CLAVE.gilbert = {
  menton: .9,
  forma: { kOjo: .90, rubor: 0, pestana: false }, orejaAlto: 1.05, orejaAlla: [.67, -.42], cejaGruesa: true, sinNeutra: true,
  cara: [
    [[.40, .93], [.60, .60], [.68, .22], [.64, -.10], [.61, -.45], [.585, -.62], [.555, -.76], [.47, -.90], [.33, -1.03], [.15, -1.165], [0, -1.20], [-.15, -1.165], [-.47, -.90], [-.585, -.62], [-.62, -.40], [-.66, .08], [-.62, .60], [-.40, .93]],
    [[.72, .88], [.88, .50], [.87, .20], [.82, -.03], [.755, -.25], [.71, -.42], [.685, -.56], [.64, -.70], [.51, -.885], [.32, -1.11], [.16, -1.195], [-.03, -1.12], [-.26, -.94], [-.42, -.76], [-.50, -.48], [-.47, .05], [-.36, .52], [.05, .90]],
    [[.70, .90], [.92, .55], [.93, .28], [.845, -.09], [1.02, -.40], [.935, -.54], [.94, -.645], [.865, -.73], [.87, -.87], [.77, -1.08], [.65, -1.175], [.40, -1.09], [.13, -.97], [-.06, -.78], [-.08, -.45], [.05, .05], [.22, .46], [.46, .80]],
    CLAVE.caraAnime[3], CLAVE.caraAnime[4]],
  pelo: [
    [[-.05, 1.21], [.44, 1.16], [.80, .84], [.97, .26], [.91, -.10], [.62, -.50], [0, -.72], [-.62, -.58], [-.91, -.10], [-.97, .25], [-.84, .68], [-.50, 1.07]],
    [[.03, 1.21], [.60, 1.13], [.93, .90], [1.07, .52], [.90, .05], [.30, -.50], [-.10, -.74], [-.62, -.76], [-.96, -.20], [-1.04, .19], [-.87, .69], [-.50, 1.05]],
    [[-.03, 1.2], [.68, 1.13], [1.05, .86], [1.0, .42], [.62, 0], [.05, -.50], [-.25, -.88], [-.58, -.80], [-.88, -.30], [-1.02, .20], [-.85, .74], [-.42, 1.11]],
    [[0, 1.2], [.52, 1.10], [.88, .73], [.97, .28], [.74, -.20], [.38, -.72], [-.04, -.95], [-.52, -.86], [-.90, -.32], [-1.03, .20], [-.90, .73], [-.52, 1.09]],
    [[0, 1.2], [.52, 1.07], [.87, .67], [.98, .18], [.92, -.32], [.52, -.84], [0, -.97], [-.52, -.84], [-.92, -.32], [-.98, .18], [-.87, .67], [-.52, 1.07]],
  ],
  flequillo: [[-43, -.40], [-45, 0], [-43, .34], [-34, .51], '/', [-33, .38], [-32, .24], '/', [-21, .46], [-4, .60], '/', [-7, .45], [-9, .30], '/', [2, .40], [15, .45], [36, .66], '/', [43, .36], [45, 0], [43, -.38]],
  corre: a => a < -12 ? -28 : 0,
  nariz: [[[.02, -.23], [.045, -.32], [.01, -.39]], [[.47, -.19], [.53, -.29], [.46, -.47]], [[.86, -.12], [1.02, -.40], [.935, -.54]], [[.9, -.2], [.9, -.34], [.89, -.46]], [[.8, -.2], [.8, -.2], [.8, -.2]]],
  ojoAca: [[-.33, -.12, .165], [.03, -.08, .16], [.71, -.12, .085], [1.05, -.2, .02], [1.1, -.2, .01]],
  ojoAlla: [[.33, -.12, .165], [.63, -.11, .11], [1.0, -.2, .02], [1.1, -.2, .01], [1.1, -.2, .01]],
  oreja: [[-.67, -.42, .085], [-.60, -.32, .14], [-.08, -.33, .15], [.40, -.36, .13], [.90, -.38, .06]],
  boca: [[0, -.69, .165], [.27, -.67, .15], [.80, -.69, .075], [1, -.7, .02], [1, -.7, .01]],
};
// Ana, de la suya: la frente ancha, el flequillo en puntas, el mechón que se le vuela y los ojos celestes
CLAVE.ana = {
  menton: .8,
  forma: { kOjo: 1.06, kCeja: .8, rubor: .10, pestana: false }, orejaAlto: .98, orejaAlla: [.73, -.47], cejaAlta: .05,
  cara: [
    [[.42, .90], [.70, .60], [.79, .15], [.76, -.20], [.69, -.42], [.635, -.60], [.575, -.75], [.47, -.90], [.33, -1.04], [.15, -1.16], [0, -1.195], [-.15, -1.16], [-.47, -.90], [-.635, -.60], [-.70, -.38], [-.80, .15], [-.70, .60], [-.42, .90]],
    [[.74, .86], [.97, .48], [1.0, .12], [.915, -.17], [.89, -.36], [.88, -.54], [.865, -.69], [.82, -.85], [.75, -1.0], [.65, -1.13], [.50, -1.195], [.25, -1.14], [-.08, -.97], [-.33, -.74], [-.46, -.48], [-.52, .02], [-.40, .52], [.05, .90]],
    [[.74, .90], [1.0, .58], [1.03, .25], [.935, -.16], [1.08, -.44], [.995, -.56], [.99, -.68], [.92, -.765], [.915, -.88], [.85, -1.10], [.69, -1.19], [.44, -1.13], [.20, -1.0], [-.01, -.75], [-.06, -.45], [.05, .02], [.22, .46], [.48, .82]],
    CLAVE.caraAnime[3], CLAVE.caraAnime[4]],
  pelo: [
    [[0, 1.21], [.50, 1.08], [.86, .70], [1.0, .17], [.93, -.28], [.62, -.62], [0, -.78], [-.62, -.62], [-.93, -.28], [-1.0, .17], [-.86, .70], [-.50, 1.08]],
    [[0, 1.21], [.53, 1.09], [.88, .88], [1.08, .55], [1.02, .10], [.40, -.50], [-.10, -.74], [-.58, -.72], [-.93, -.28], [-1.08, .18], [-.90, .70], [-.50, 1.08]],
    [[.03, 1.21], [.60, 1.08], [.98, .80], [1.05, .48], [.70, .05], [.10, -.50], [-.25, -.80], [-.58, -.78], [-.93, -.33], [-1.06, .12], [-.88, .69], [-.48, 1.07]],
    [[0, 1.2], [.50, 1.08], [.87, .72], [.97, .28], [.76, -.20], [.42, -.68], [-.02, -.92], [-.52, -.80], [-.92, -.34], [-1.07, .20], [-.94, .73], [-.54, 1.08]],
    [[0, 1.2], [.52, 1.07], [.88, .67], [1.0, .16], [.94, -.33], [.56, -.80], [0, -.94], [-.56, -.80], [-.94, -.33], [-1.0, .16], [-.88, .67], [-.52, 1.07]],
  ],
  flequillo: [[-50, -.30], [-57, .10], [-57, .42], [-49, .62], '/', [-47, .42], [-42, .24], '/', [-34, .48], [-20, .66], '/', [-21, .54], [-19, .41], '/', [-10, .60], [5, .77], '/', [8, .62], [15, .45], '/', [19, .62], [21, .80], '/', [28, .55], [37, .30], '/', [43, .47], [46, .64], '/', [53, .35], [53, 0], [47, -.30]],
  corre: (a, y) => a < -45 ? -44 * Math.max(0, .65 - y) : 0,
  nariz: [[[-.01, -.30], [.015, -.38], [-.02, -.43]], [[.64, -.28], [.70, -.43], [.65, -.51]], [[.95, -.20], [1.08, -.44], [.995, -.56]], [[.9, -.2], [.9, -.34], [.89, -.46]], [[.8, -.2], [.8, -.2], [.8, -.2]]],
  ojoAca: [[-.40, -.24, .165], [.195, -.25, .16], [.80, -.22, .09], [1.05, -.2, .02], [1.1, -.2, .01]],
  ojoAlla: [[.40, -.24, .165], [.815, -.22, .10], [1.07, -.2, .02], [1.1, -.2, .01], [1.1, -.2, .01]],
  oreja: [[-.73, -.47, .09], [-.54, -.47, .14], [-.15, -.46, .15], [.38, -.47, .13], [.88, -.47, .05]],
  boca: [[0, -.74, .165], [.52, -.76, .14], [.90, -.775, .075], [1, -.7, .02], [1, -.7, .01]],
  // (el mechón al viento, a su derecha: girando hacia ese lado, y hacia el otro)
  mechonAca: [
    [[-.78, .44], [-1.27, .64], [-.93, .76], [-1.05, .96], [-.77, .91], [-.80, 1.12], [-.42, 1.0]],
    [[-.15, .50], [-.47, .53], [-.19, .66], [-.43, .77], [-.10, .86], [-.24, 1.04], [.18, .93]],
    [[.97, .42], [1.07, .36], [1.03, .55], [1.21, .62], [1.02, .72], [1.0, .84], [.72, .88]],
    [[.8, .3], [.8, .3], [.8, .4], [.8, .4], [.8, .5], [.8, .5], [.7, .5]], [[0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0]]],
  mechonAlla: [
    [[.78, .44], [1.27, .64], [.93, .76], [1.05, .96], [.77, .91], [.80, 1.12], [.42, 1.0]],
    [[.94, .48], [1.25, .74], [.92, .78], [.98, 1.02], [.74, .90], [.76, 1.14], [.42, 1.03]],
    [[.5, .5], [.5, .5], [.5, .6], [.5, .6], [.4, .7], [.4, .7], [.3, .7]], [[0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0]], [[0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0]]],
};
const entreClaves = (T, g) => { const u = Math.max(0, Math.min(3.9999, g / 45)), i = Math.floor(u), t = u - i, A = T[i], B = T[i + 1];
  return Array.isArray(A[0]) ? A.map((p, k) => p.map((v, j) => v + (B[k][j] - v) * t)) : A.map((v, j) => v + (B[j] - v) * t); };
// una curva suave por todos los puntos (Catmull-Rom); sigue el camino que ya haya
function suave(c, p, cerrada = false, sigue = false){
  const n = p.length, en = i => cerrada ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))];
  if (sigue) c.lineTo(...p[0]); else c.moveTo(...p[0]);
  for (let i = 0; i < (cerrada ? n : n - 1); i++) { const a = en(i - 1), b = en(i), d = en(i + 1), e = en(i + 2);
    c.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, d[0], d[1]); }
  if (cerrada) c.closePath();
}
const abreB = X => X.boca === 'o' || X.boca === 'abierta' || (X.boca === 'voz' && X.ap > .07);
// (la risa y el «¡oh!» se dibujan con la misma boca que habla, así el mentón también baja)
const deVoz = X => (X.boca === 'dientes' || X.dientes) && X.boca !== 'voz' ? { ...X, boca: 'voz', ap: .3, an: 1.2, re: 0, di: 1, le: 0, dientes: 1 } : X.boca === 'abierta' && X.curva > 0 ? { ...X, boca: 'voz', ap: .72, an: 1.3, re: 0, di: 1, le: 0, rie: 1 } : X.boca === 'o' ? { ...X, boca: 'voz', ap: X.chica ? .5 : .8, an: X.chica ? .42 : .55, re: 1, di: 0, le: 0 } : X;
function cabezaDibujada(c, { tapada, escote, quita, cuello, kc = 1, cc, U, Hf, Hu, V, P, hc, L, F, X, ojos, s, sien, aros }){
  X = deVoz(X);
  // los ejes de la cabeza en la pantalla: de ahí salen el giro (0 de frente, 180 de espaldas), el cabeceo y la inclinación
  const O = P(hc), en = v => { const q = P(sum(hc, v)); return [(q[0] - O[0]) / s, -(q[1] - O[1]) / s, punto(v, V)]; };
  const u = en(Hu), f = en(Hf), sv = Math.max(-1, Math.min(1, u[2])), cv = Math.sqrt(1 - sv * sv), rol = Math.hypot(u[0], u[1]) > .05 ? Math.atan2(u[0], u[1]) : 0;
  const cr = Math.cos(rol), sr = Math.sin(rol), fx = f[0] * cr - f[1] * sr, fy = f[0] * sr + f[1] * cr, fz = f[2] * cv - fy * sv;
  // (la cámara mira desde arriba; la cara se dibuja casi a su altura, derecha, como la dibujaría un animador)
  const pt = Math.asin(sv) - quita, sp = Math.sin(pt), cp = Math.cos(pt);
  const B = L.lamina && CLAVE[L.lamina], K_ = B || CLAVE, anime = F.anime && !B, joven = F.joven; if (B?.forma) F = { ...F, ...B.forma };   // (B: las claves propias de un personaje, de su lámina)
  const m = fx < 0 ? -1 : 1, g = Math.atan2(Math.abs(fx), fz) / RAD, cg = Math.cos(g * RAD), sg = Math.sin(g * RAD);
  const p2 = (x, y, z = 0) => { const Y = y * cp - z * sp, X0 = x * m; return [cc[0] + U * (X0 * cr + Y * sr), cc[1] - U * (Y * cr - X0 * sr)]; };
  // un punto de la piel por su ángulo (az: hacia el lado de allá): para flequillos y pecas
  const piel = (az, y, r = .93) => { const a = (g + az) * RAD; return { p: p2(r * Math.sin(a), y, r * Math.cos(a)), z: Math.cos(a) }; };
  const trazo = (w, col = INK) => { c.strokeStyle = col; c.lineWidth = w * KL; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); };
  const pelo = entreClaves(K_.pelo, g).map(([x, y], i) => {   // (el cráneo es redondo: al cabecear casi no cambia; sólo la nuca baja o sube un poco)
    const Y = i >= 4 && i <= 8 ? y + Math.max(cg > 0 ? -.02 : -.22, Math.min(.10, .5 * cg * sp)) : y, X0 = x * F.kAncho * m; return [cc[0] + U * (X0 * cr + Y * sr), cc[1] - U * (Y * cr - X0 * sr)]; });
  const atras = Math.max(0, Math.min(1, (g - 90) / 45));   // (vista por atrás, la cara apenas asoma: no se corre)
  // (la mandíbula: al abrir la boca baja lo que está de los labios para abajo, más el mentón que la quijada, que es la bisagra)
  const baja = X.boca === 'voz' ? .11 * X.ap : 0, kP = suaveK((g - 58) / 26) * (g < 112 ? 1 : 0);   // (kP: qué tan de perfil está; ahí la boca corta la silueta: el labio de abajo baja entero y se va un poco hacia atrás)
  // (el mentón: K_.menton, qué parte de lo que va de la boca a la punta se deja —el de las láminas quedaba largo, sobre todo al hablar—; de perfil, además, un poco hacia atrás)
  const kM = B ? B.menton || 1 : anime ? .86 : 1, yB = entreClaves(K_.boca, g)[1] - .05, menton = T => kM === 1 ? T : T.map(([x, y]) => y > yB ? [x, y] : [x - (x > .5 ? .22 * (yB - y) * (1 - kM) / .16 * kP : 0), yB - (yB - y) * kM]);
  const mandibula = T0 => { const T = menton(T0); if (!baja) return T; const yb = entreClaves(K_.boca, g)[1], xm = T.reduce((a, b) => b[1] < a[1] ? b : a)[0], rampa = .24 - .13 * kP; return T.map(([x, y]) => { const u = Math.max(0, Math.min(1, (yb - .02 - y) / rampa)), w = u * u * (3 - 2 * u) * (1 - .6 * Math.min(1, Math.abs(x - xm) / .7) * (1 - (x > xm ? kP : 0))); return [x - (x - xm) * .05 * w * X.ap * (1 - kP) - kP * X.ap * (x > xm ? .05 * w + .055 * Math.exp(-(((y - yb - .01) / .05) ** 2)) : 0), y - baja * w * (1 + .1 * kP)]; }); };
  const cz = CLAVE.caraZ[0], cara0 = mandibula(entreClaves(anime ? CLAVE.caraAnime : K_.cara, g)), cara = cara0.map(([x, y], i) => { if (cara0.length > 18 && i > 10) i = Math.round(10 + (i - 10) * 7 / (cara0.length - 11));
    const largo = y < -.5 && !B ? -.5 + (y + .5) * F.kMenton : y; let z = cz[i] * cg + (i >= 11 && i <= 14 ? .55 : i > 14 ? .75 : .1) * sg;
    if (sp < 0) { if (i >= 8 && i <= 11) z *= .4; else if (i === 7 || i === 12) z *= .7; else if (i < 2 || i > 15) z *= .65; }   // (con la cara en alto, bajo el mentón se ve la papada, no el vacío)
    z *= 1 - .85 * atras;
    return p2(x * (y < -.4 && !B ? 1 + (F.kQuijada - 1) * Math.min(1, (-.4 - y) / .3) : 1), largo, z); });
  const hayCara = g < 168, calvo = L.estilo === 'calvo';
  const pintaOreja = (x, y, w, z) => { const lado = g > 100 ? -1 : 1, q = (a, b) => p2(x + a * w * lado, y + b * (B ? B.orejaAlto || 1.14 : 1), z);
    c.beginPath(); suave(c, [q(.75, .13), q(.1, .245), q(-.75, .19), q(-1, .02), q(-.62, -.13), q(-.1, -.25), q(.6, -.21)]); c.fillStyle = L.skin; c.fill(); trazo(.95);
    if (w > .1) { c.beginPath(); suave(c, [q(.35, .13), q(-.3, .13), q(-.5, 0), q(-.1, -.06)]); trazo(.6, 'rgba(120,64,44,.8)'); } };
  const caminoCara = () => { c.beginPath(); suave(c, cara, true); }, caminoPelo = () => { c.beginPath(); suave(c, pelo, true); };
  // el cuello, con la sombra del mentón
  { const a = cuello, b = p2(-.22 * sg, -.45, 0), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    if (l > U * .12) { const nx = -dy / l, ny = dx / l, w0 = U * kc * .31 * F.kCuello, w1 = U * Math.min(1, kc) * .27 * F.kCuello, e = (t, d, w) => [a[0] + dx * t + nx * d * w, a[1] + dy * t + ny * d * w], B = -.10 * U * kc / l;
      c.save(); c.beginPath(); c.moveTo(...e(1, 1, w1)); c.lineTo(...e(.12, 1, w0)); c.quadraticCurveTo(...e(B * 2.4, 0, 0), ...e(.12, -1, w0)); c.lineTo(...e(1, -1, w1)); c.closePath(); c.fillStyle = L.skin; c.fill();
      if (hayCara) { c.clip(); c.translate(0, U * .16); caminoCara(); c.fillStyle = 'rgba(150,84,60,.28)'; c.fill(); }
      c.restore(); if (escote) { c.beginPath(); c.moveTo(...e(.12, 1, w0)); c.quadraticCurveTo(...e(B * 2.4, 0, 0), ...e(.12, -1, w0)); trazo(.8); }
      for (const d of [-1, 1]) { c.beginPath(); c.moveTo(...e(.12, d, w0)); c.lineTo(...e(1, d, w1)); trazo(.95); } } }
  // el pelo de atrás
  if (B?.lazos) for (const de of [1, -1]) if (!lazoAdelante(de)) lazo(de);
  if (B?.mechonAca && !tapada && g < 135 && (m < 0 ? g > 30 : g > 70)) mechon();
  if (B?.mono && g < 100) mono();
  if (B?.bigote && g > 95 && hayCara) { bigote(); nariz(); }
  if (B?.nucaAca) { const N = [B.nucaAlla, B.nucaAca].map(T => entreClaves(T, g).map(([x, y]) => p2(x, y, 0))), en_ = q => { c.beginPath(); mechas(q); c.closePath(); }; caminoPelo(); trazo(1.9); N.forEach(q => { en_(q); trazo(1.9); }); c.fillStyle = L.hair; caminoPelo(); c.fill(); N.forEach(q => { en_(q); c.fill(); }); }
  else { caminoPelo(); c.fillStyle = calvo ? L.skin : L.hair; c.fill(); trazo(1.05); }
  const o = entreClaves(K_.oreja, g), conOreja = L.estilo !== 'rizos' && !B?.sinOreja;
  const oA = B ? B.orejaAlla || [.765, -.18] : [.915, -.36];
  if (conOreja && g < 24) pintaOrejaAlla(1 - g / 24);
  function pintaOrejaAlla(k){ const w = .085 * k; if (w > .015) { const q = (a, b) => p2((oA[0] + .02 * (1 - k)) + a * w, oA[1] + b * (B ? B.orejaAlto || 1.14 : 1), 0); c.beginPath(); suave(c, [q(-.75, .13), q(-.1, .245), q(.75, .19), q(1, .02), q(.62, -.13), q(.1, -.25), q(-.6, -.21)]); c.fillStyle = L.skin; c.fill(); trazo(.95); } }
  if (hayCara && B?.bigote) caraConBigote();
  else if (hayCara) {
    caminoCara(); c.fillStyle = L.skin; c.fill();
    c.save(); caminoCara(); c.clip();
    dibujaRasgos();
    c.restore();
    // el borde de la cara: la mejilla de allá, el mentón y la quijada; y la línea del pelo, más fina
    c.beginPath(); if (B?.sinFlequillo) suave(c, cara, true); else suave(c, cara.slice(1, 15)); trazo(1.05);
    if (B && g <= 95) narizFina();
    if (!anime && !B && g > 22 && g < 74) {   // la nariz de tres cuartos: el puente y la punta
      const k = Math.max(0, Math.min(1, (g - 22) / 23)), x = .10 + .57 * k + (g > 45 ? (g - 45) / 29 * .24 : 0), q = (a, b) => p2(x + a, b, .98 * cg);
      c.beginPath(); suave(c, [q(-.035, -.25), q(-.02, -.36), q(.055, -.475), q(.035, -.52), q(-.035, -.53)]); trazo(.8, 'rgba(90,48,34,.9)');
    }
    if (L.beard) { const b = cara.slice(5, 15), [bx, by, bw] = entreClaves(K_.boca, g), q = (x, y) => p2(bx + x * bw, by + y, .86 * Math.max(.1, cg));
      const arr = [cara[14], q(-2.3, .02), q(-1.2, .13), q(0, .17), q(1.1, .13), cara[5]], hueco = abreB(X);
      c.save(); caminoCara(); c.lineWidth = U * .10; c.beginPath(); suave(c, b); suave(c, arr, false, true); c.closePath(); c.fillStyle = L.hair; c.fill(); c.restore();
      c.beginPath(); suave(c, b); trazo(1.05); c.beginPath(); suave(c, arr); trazo(.8);
      if (g < 100) { if (hueco) boca(c, X, (az, el) => p2(bx + az / 12 * bw, by + (el + 40) * .021, .86 * Math.max(.1, cg)), .95 * U / s / 7, s); else { c.beginPath(); suave(c, [q(-.7, .02), q(0, -.015), q(.7, .02)]); trazo(.9, L.hairD); } } }
    if (!B?.sinFlequillo) flequillo();
  }
  if (conOreja && g < 176) pintaOreja(o[0], o[1], o[2], g < 90 ? .1 * sg : 0);
  if (conOreja && g > 156) { const k = (g - 156) / 24; c.save(); const q = (a, b) => p2((B ? -K_.oreja[4][0] : -.955) - a * .06 * k, (B ? K_.oreja[4][1] : -.36) + b); c.beginPath(); suave(c, [q(-.7, .13), q(.1, .245), q(1, .17), q(.9, 0), q(.2, -.25), q(-.6, -.21)]); c.fillStyle = L.skin; c.fill(); trazo(.95); c.restore(); }
  if (anime) deAnime(); if (!B) hebras();
  if (B?.raya && g < 80) { c.beginPath(); suave(c, entreClaves(B.raya, g).map(([x, y]) => p2(x, y, .3 * cg))); trazo(.8); }
  if (B?.ondas) { c.save(); caminoPelo(); c.clip(); entreClaves(B.ondas.map(o => o.flat()), g).forEach((_, i, T) => { if (i % 3) return; const q = T.slice(i, i + 3); if (Math.hypot(q[2][0] - q[0][0], q[2][1] - q[0][1]) < .12) return; c.beginPath(); suave(c, q.map(([x, y]) => p2(x, y, .2 * cg))); trazo(.75, L.hairD); }); c.restore(); }
  if (B?.mechonAca && !tapada && g <= (m < 0 ? 30 : 70)) mechon();
  if (B?.mono && g >= 100) mono();
  if (B?.lazos) for (const de of [1, -1]) if (lazoAdelante(de)) lazo(de);

  function mechon(){ const q = entreClaves(m < 0 ? B.mechonAlla : B.mechonAca, g).map(([x, y]) => p2(x, y, .5 * cg)), lado = m < 0 ? 1 : -1, camino = () => { c.beginPath(); q.forEach((p, i) => { if (!i) return c.moveTo(...p); const a = q[i - 1], dx = p[0] - a[0], dy = p[1] - a[1], k = (i % 2 ? .16 : -.16) * lado * m; c.quadraticCurveTo((a[0] + p[0]) / 2 + dy * k, (a[1] + p[1]) / 2 - dx * k, ...p); }); };
    camino(); c.closePath(); c.fillStyle = L.hair; c.fill(); camino(); trazo(.95); }
  function mono(){ const [x, y] = entreClaves(B.mono, g), mt = B.monoTam || 1, q = (a, b) => p2(x + a * .36 * mt, y + b * .38 * mt, -.6 * cg);
    c.beginPath(); suave(c, [q(-.1, 1), q(.72, .72), q(1, 0), q(.72, -.72), q(0, -1), q(-.74, -.72), q(-1, -.02), q(-.76, .70)], true); c.fillStyle = L.hair; c.fill(); trazo(1.05);
    for (const l of [[q(-.45, .55), q(-.62, 0), q(-.30, -.62)], [q(.1, .72), q(-.14, .05), q(.18, -.70)], [q(.55, .5), q(.44, 0), q(.58, -.42)]]) { c.beginPath(); suave(c, l); trazo(.65, L.hairD); } }
  function lazoAdelante(de){ return de < 0 || g < 15 || g > 150; }   // (el de allá, detrás de la cabeza)
  // un lazo —dos lóbulos y el nudo— y, colgando de él, la trenza doblada en aro
  function lazo(de){ const [x, y, wa, wt] = entreClaves(de < 0 ? B.lazoAca : B.lazoAlla, g), haciaCara = g > 90 ? 1 : -de, z = (de < 0 ? .2 : -.2), rojo = L.scarf || '#a8312b';
    const a0 = p2(x, y, z), caida = Math.max(-.5, Math.min(.5, rol)) * m + (aros ? Math.atan(aros[de < 0 ? 0 : 1] * m / (.8 * U)) : 0), cs = Math.cos(caida), sn = Math.sin(caida), cu = (a, b) => p2(x + a * cs - b * sn, y + a * sn + b * cs, z);   // (el aro cuelga a plomo aunque ladee la cabeza)
    const n = 11, R = Array.from({ length: n }, (_, i) => { const t = (i + .5) / n * TAU; return cu(haciaCara * .06 + .225 * Math.sin(t), -.78 + .37 * Math.cos(t)); }), gr = U * .118, bola = (p, k) => { c.beginPath(); c.arc(p[0], p[1], gr * k, 0, TAU); };
    R.forEach(p => { bola(p, 1); trazo(1.9); }); c.fillStyle = L.hair; R.forEach(p => { bola(p, 1); c.fill(); });
    R.forEach((p, i) => { const b = R[(i + 1) % n], cx = (p[0] + b[0]) / 2, cy = (p[1] + b[1]) / 2, dx = (b[0] - p[0]) * .32, dy = (b[1] - p[1]) * .32; c.beginPath(); c.moveTo(cx - dy * 1.5 - dx, cy + dx * 1.5 - dy); c.quadraticCurveTo(cx - dx * .4, cy - dy * .4, cx + dy * 1.5 + dx, cy - dx * 1.5 + dy); trazo(.6, 'rgba(255,255,255,.10)'); });
    for (const [d, w, h] of [[-haciaCara, wt, .88], [haciaCara, wa, 1]]) { const q = (a, b) => p2(x + d * a * w, y + b * h, z);
      c.beginPath(); suave(c, [q(.10, .08), q(.42, .30), q(.74, .46), q(.96, .36), q(1.0, .02), q(1.03, -.34), q(.88, -.45), q(.45, -.24), q(.10, -.09)], true); c.fillStyle = rojo; c.fill(); trazo(1);
      c.beginPath(); suave(c, [q(.20, .03), q(.34, .09), q(.46, .12)]); trazo(.7, 'rgba(60,10,10,.7)'); c.beginPath(); suave(c, [q(.20, -.05), q(.32, -.09), q(.40, -.13)]); trazo(.6, 'rgba(60,10,10,.55)'); }
    c.beginPath(); c.ellipse(a0[0], a0[1], U * .085, U * .145, rol, 0, TAU); c.fillStyle = rojo; c.fill(); trazo(1); }
  // (la nariz en una línea: de frente apenas se insinúa, y al girar se junta con el perfil)
  function narizFina(){ const q = entreClaves(B.nariz, g).map(([x, y]) => p2(x, y, 1.0 * cg)); if (g > 15) { c.beginPath(); suave(c, q); c.closePath(); c.fillStyle = L.skin; c.fill(); } c.beginPath(); suave(c, q); trazo(.85);
    if (g >= 90) return; const tr = (K, w) => { c.beginPath(); suave(c, entreClaves([...K, K[2], K[2]], g).map(([x, y]) => p2(x, y, .9 * cg))); trazo(w, 'rgba(80,44,34,.9)'); };
    if (B.aleta) tr(B.aleta, .7); if (B.papada) tr(B.papada, .7); if (B.pliegueAca) { tr(B.pliegueAca, .75); if (g < 60) tr(B.pliegueAlla, .7); } }

  // (una orilla de pelo en mechones: de punta a punta, con la panza hacia afuera)
  function mechas(q){ q.forEach((p, i) => { if (!i) return c.moveTo(...p); const a = q[i - 1], dx = p[0] - a[0], dy = p[1] - a[1]; c.quadraticCurveTo((a[0] + p[0]) / 2 + dy * .10 * m, (a[1] + p[1]) / 2 - dx * .10 * m, ...p); }); }
  // (una orilla peluda: dientecitos parejos a lo largo de una curva)
  function peluda(q, d, sigue){ const n = q.length, R = []; for (let i = 0; i < n - 1; i++) { const a = q[Math.max(0, i - 1)], b = q[i], e = q[i + 1], f_ = q[Math.min(n - 1, i + 2)], k = Math.max(1, Math.round(Math.hypot(e[0] - b[0], e[1] - b[1]) / (U * .115)));
      for (let j = 0; j < k; j++) { const t = j / k, h = l => .5 * (2 * b[l] + (e[l] - a[l]) * t + (2 * a[l] - 5 * b[l] + 4 * e[l] - f_[l]) * t * t + (3 * b[l] - a[l] - 3 * e[l] + f_[l]) * t * t * t); R.push([h(0), h(1)]); } } R.push(q[n - 1]);
    R.forEach((p, i) => { if (!i) return sigue ? c.lineTo(...p) : c.moveTo(...p); const a = R[i - 1], dx = p[0] - a[0], dy = p[1] - a[1], e = d * (.55 + .75 * ((i * 7) % 5) / 4) * m; c.quadraticCurveTo(a[0] + dx * .35 + dy * e, a[1] + dy * .35 - dx * e, a[0] + dx * .86 + dy * e, a[1] + dy * .86 - dx * e); c.lineTo(...p); }); }
  function bigote(){ const habla = X.boca === 'voz' ? .02 * X.ap : abreB(X) ? .03 : 0, q = entreClaves(B.bigote, g).map(([x, y]) => p2(x, y + habla, 1.0 * cg)), de = s > 2.5 ? .30 : 0;
    c.beginPath(); suave(c, [...q.slice(8), ...q.slice(0, 5)]); peluda(q.slice(4, 9), de, true); c.closePath(); c.fillStyle = L.hair; c.fill(); trazo(1.05);
    if (s > 4 && g < 95) for (const [i, j, t] of [[11, 7, .45], [10, 8, .5], [1, 5, .45], [2, 4, .5]]) { const a = q[i], b = q[j], e = f => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; c.beginPath(); c.moveTo(...e(t)); c.lineTo(...e(t + .28)); trazo(.55, L.hairD); } }
  function nariz(){ const q = entreClaves(B.nariz, g).map(([x, y], i) => p2(x, y, (i > 1 && i < 6 ? 1.15 : .95) * cg)); c.beginPath(); suave(c, q); c.closePath(); c.fillStyle = L.skin; c.fill(); c.beginPath(); suave(c, g < 25 ? q.slice(0) : q); trazo(1);
    if (sp < -.12 && g < 60) for (const d of [-.09, .09]) { const a = entreClaves(B.nariz, g)[3], h = p2(a[0] + d * cg, a[1] + .035, 1.15 * cg); ell(c, h[0], h[1], .035 * U, .018 * U, 'rgba(60,32,24,.9)'); } }
  function caraConBigote(){
    const piel_ = mandibula(entreClaves(B.piel, g)).map(([x, y], i) => p2(x, y, (i > 12 ? .55 : .75) * cg * (sp < 0 ? .8 : 1))), de = s > 2.5 ? .22 : 0;
    // la barba de collar y las patillas, del color del pelo; encima la piel, de la frente al mentón
    c.beginPath(); suave(c, [...cara.slice(13), ...cara.slice(0, 6)]); peluda(cara.slice(5, 14), de, true); c.closePath(); c.fillStyle = L.hair; c.fill();
    c.beginPath(); peluda(cara.slice(5, 14), de); trazo(1.05);
    if (g > 20) { c.beginPath(); suave(c, cara.slice(1, 6)); trazo(1.05); }
    c.beginPath(); suave(c, piel_, true); c.fillStyle = L.skin; c.fill(); trazo(1);
    c.save(); c.beginPath(); suave(c, piel_, true); c.clip();
    if (g < 100) {
      for (const [y, a0, a1] of [[.76, -17, 13], [.66, -13, 17]]) { const q = [a0, (a0 + a1) / 2, a1].map((a, i) => piel(a, y + (i === 1 ? .025 : 0), .8)); if (q.every(v => v.z > .05)) { c.beginPath(); suave(c, q.map(v => v.p)); trazo(.6, 'rgba(110,60,42,.8)'); } }
      const [bx, by, bw] = entreClaves(B.boca, g); if (abreB(X)) boca(c, X, (az, el) => p2(bx + az / 12 * bw, by + (el + 40) * .021, .86 * Math.max(.1, cg)), .95 * U / s / 7, s);
      dibujaRasgos(); }
    c.restore();
    if (g <= 95) { nariz(); bigote(); } }

  function dibujaRasgos(){
    if (g > 112) return;
    const chico = s < 4 ? 1.22 : 1, tinta = '#33211a';
    for (let [[ex, ey, ew], de] of [[entreClaves(K_.ojoAca, g), -1], [entreClaves(K_.ojoAlla, g), 1]]) {
      const w = ew * F.kOjo * chico, v = ew / .165, a = Math.max(0, Math.min(1, (v - .22) / .2)); if (a <= 0) continue;
      if (anime) ey -= .05; const alto0 = (anime ? .212 : B?.bigote ? .138 : .158 * (B?.altoOjo || 1)) * F.kOjo * chico * (ojos === 'grandes' ? 1.16 : X.ojosK || 1), z = .88 * Math.max(.1, Math.cos((g + de * 27) * RAD));
      const parp = Math.min(1, Math.max(X.parp || 0, de < 0 ? X.guiño || 0 : 0)), oj = parp > .8 && ojos !== 'arco' ? 'cerrados' : ojos, baja = oj === 'cerrados' || oj === 'arco' ? 0 : parp, alto = alto0 * (1 - .72 * baja);   // (el párpado, a medio cerrar)
      const perfil = Math.max(0, Math.min(1, (g - 60) / 30)), q = (x, y) => p2(ex + x * w * de, ey - alto0 * .3 * baja + y * alto, z);   // (x: + hacia la sien)
      const lado = de;   // de perfil el ojo de acá: la pupila adelante, el párpado hacia atrás
      if (oj === 'cerrados') { c.beginPath(); suave(c, [q(-1, -.05), q(-.3, -.42), q(.4, -.42), q(1.1, 0)]); trazo(1.15, tinta); }
      else if (oj === 'arco') { c.beginPath(); suave(c, [q(-1, -.35), q(-.45, .22), q(.35, .25), q(1.05, -.3)]); trazo(1.25, tinta); }
      else {
        const borde = () => suave(c, [q(-1 + .35 * perfil, -.18), q(-.72 + .3 * perfil, .55), q(0, .98), q(.72, .68), q(1.08, -.02)]);
        c.save(); c.beginPath(); borde(); suave(c, [q(1.08, -.02), q(.78, -.62), q(.1, -.98), q(-.62 + .2 * perfil, -.72), q(-1 + .35 * perfil, -.18)], false, true); c.closePath(); c.fillStyle = B?.bigote ? '#fbe6c8' : B?.blanco || '#fffaf1'; c.fill(); c.clip();
        const mx = X.mira ? X.mira[0] * .035 * de : 0, my = X.mira ? X.mira[1] * .05 : 0, I = q(-.10 - .28 * perfil + mx, my - .02), A = q(-.10 - .28 * perfil + mx, my + .8), ang = Math.atan2(A[1] - I[1], A[0] - I[0]) + Math.PI / 2;
        const rabia = B?.bigote ? 0 : Math.max(0, Math.min(1, (-X.cejas[1] - 5) / 13)), ir = U * w * (anime ? .62 : .66) * (1 - .2 * rabia), iv = U * alto0 * .84 * (1 - .24 * rabia) * (1 - .25 * baja) * Math.max(.55, cp), iris = L.ojos || '#6b4630';
        c.translate(I[0], I[1]); c.rotate(ang);
        c.beginPath(); c.ellipse(0, 0, ir, iv, 0, 0, TAU); c.fillStyle = iris; c.fill(); c.save(); c.clip();
        c.beginPath(); c.ellipse(0, -iv * .85, ir * 1.5, iv * .95, 0, 0, TAU); c.fillStyle = 'rgba(25,18,30,.42)'; c.fill(); c.restore();
        c.beginPath(); c.ellipse(0, 0, ir, iv, 0, 0, TAU); trazo(.6, 'rgba(45,28,22,.9)');
        c.beginPath(); c.ellipse(0, -iv * .04, ir * .48, iv * .5, 0, 0, TAU); c.fillStyle = '#1d1512'; c.fill();
        if (anime) { c.save(); c.beginPath(); c.ellipse(0, 0, ir * .93, iv * .93, 0, 0, TAU); c.clip(); c.beginPath(); c.ellipse(0, iv * 1.05, ir * .95, iv * .62, 0, 0, TAU); c.fillStyle = 'rgba(255,255,255,.34)'; c.fill(); c.restore(); c.beginPath(); c.ellipse(ir * .36, iv * .46, ir * .17, iv * .13, 0, 0, TAU); c.fillStyle = 'rgba(255,255,255,.9)'; c.fill(); }
        c.beginPath(); c.ellipse(-ir * .34, -iv * .42, ir * (anime ? .36 : .3), iv * .24, 0, 0, TAU); c.fillStyle = '#fff'; c.fill();
        c.restore();
        if (anime) { c.beginPath(); suave(c, [q(1.06, -.12), q(.80, -.66), q(.30, -.98)]); trazo(.85, tinta); if (F.pestana) { c.beginPath(); c.moveTo(...q(.55, .86)); c.quadraticCurveTo(...q(1.0, .62), ...q(1.44, .60)); c.quadraticCurveTo(...q(1.20, .30), ...q(1.10, -.10)); c.closePath(); c.fillStyle = tinta; c.fill(); } }
        // el párpado de arriba: grueso al medio y hacia la sien
        c.beginPath(); borde(); suave(c, [q(1.12, .04), q(.74, .90), q(0, 1.20), q(-.75 + .3 * perfil, .68), q(-1 + .35 * perfil, -.18)], false, true); c.closePath(); c.fillStyle = tinta; c.fill(); trazo(.5, tinta);
        if (F.pestana && !anime && s > 3) { c.beginPath(); suave(c, [q(.88, .52), q(1.12, .56), q(1.30, .70)]); trazo(.6, tinta); }
        if (!anime) { c.beginPath(); suave(c, [q(-.35, -1.08), q(.15, -1.16), q(.62, -.92)]); trazo(.5, B?.flequillo ? 'rgba(110,64,44,.32)' : 'rgba(110,64,44,.75)'); } else { c.beginPath(); suave(c, [q(-.55, 1.22), q(.1, 1.48), q(.85, 1.16)]); trazo(.45, 'rgba(90,50,40,.7)'); }
      }
      const ira = oj === 'punto' || oj === 'grandes' ? Math.max(0, Math.min(1, (-X.cejas[1] - 5) / 13)) : 0, fiera = ira > 0 && !B?.bigote;
      // (enojo: la ceja baja hasta el ojo, en diagonal hacia la nariz, y lo recorta; lo que queda encima es piel)
      const H = (x, d = 0) => q(x, (x < .3 ? .98 + (x - .3) * (.62 * ira + .04) : .98 + (x - .3) * .26) + (1 - ira) * .34 + d);
      if (fiera) { const L1 = [H(-1.3 + .35 * perfil), H(-.5 + .1 * perfil), H(.3), H(1.25)]; c.beginPath(); suave(c, L1); c.lineTo(...q(1.3, 1.75)); c.lineTo(...q(0, 1.8)); c.lineTo(...q(-1.35 + .35 * perfil, 1.5)); c.closePath(); c.fillStyle = L.skin; c.fill(); }
      // la ceja: un arco fino y tranquilo
      const inc = X.cejas[1], al = X.cejas[0] + (de < 0 ? 8 * (X.ceja || 0) : -1.5 * (X.ceja || 0)), by = (anime ? .375 : .30 + (B?.cejaAlta || 0)) + al * .013, qb = (x, y) => p2(ex + x * Math.max(ew, .07) * de, ey + y, z);
      if (B?.cejaGruesa && !fiera) { const y0 = al * .013, b = (x, y, k) => qb(x, y0 + y + inc * .008 * -k);
        c.beginPath(); suave(c, [b(-1.1 + .35 * perfil, .185, -1), b(-.35, .255, -.4), b(.45, .285, .1), b(1.4, .185, .5)]); suave(c, [b(1.4, .185, .5), b(.5, .232, .1), b(-.3, .205, -.4), b(-1.1 + .35 * perfil, .185, -1)], false, true); c.closePath(); c.fillStyle = L.hairD; c.fill(); trazo(.5, L.hairD); }
      if (B?.pliegueAca) { c.beginPath(); suave(c, [p2(ex - .75 * ew * de, ey - .17, z), p2(ex + .1 * ew * de, ey - .225, z), p2(ex + 1.0 * ew * de, ey - .16, z)]); trazo(.6, 'rgba(110,60,42,.75)'); }
      if (B?.bigote) {   // (cejas gruesas, caídas hacia la sien; y la bolsa del ojo)
        const y0 = .205 + al * .013; c.beginPath(); suave(c, [qb(-.95 + .25 * perfil, y0 - .015 + inc * .005), qb(-.1, y0 + .045 + inc * .003), qb(.85, y0 + .01 - inc * .002), qb(1.6, y0 - .12 - inc * .005)]); const g_ = U * .060; c.strokeStyle = INK; c.lineCap = c.lineJoin = 'round'; c.lineWidth = g_ + 1.7 * KL; c.stroke(); c.strokeStyle = L.hair; c.lineWidth = g_; c.stroke();
        c.beginPath(); suave(c, [p2(ex - .55 * ew * de, ey - .18, z), p2(ex + .2 * ew * de, ey - .225, z), p2(ex + 1.0 * ew * de, ey - .17, z)]); trazo(.6, 'rgba(110,60,42,.75)');
        if (X.lagrimas) { const t1 = p2(ex + .4 * ew * de, ey - .4, z); ell(c, t1[0], t1[1], K * .95, 1.35 * K, 'rgba(110,170,230,.9)'); } continue; }
      if (fiera) {   // (enojada: gruesa junto a la nariz, se afina hacia la sien; y entre las cejas, las arruguitas)
        const g_ = (B?.cejaGruesa ? .30 : .19) * (.75 + .25 * ira), x0 = -1.38 + .4 * perfil, ab = [H(x0, -.02), H(-.55 + .1 * perfil), H(.3, .03), H(1.5, -.02)], ar = [H(1.5, .02), H(.3, .03 + g_ * .75), H(-.55 + .1 * perfil, g_), H(x0 + .06, g_ * .95)];
        c.beginPath(); suave(c, ab); suave(c, ar, false, true); c.closePath(); c.fillStyle = L.hairD; c.fill(); trazo(.55, '#3a1a12');
        if (ira > .4 && g < 62 && cg > .3) { c.beginPath(); suave(c, [H(-1.72, .42), H(-1.62, .12), H(-1.78, -.16)]); trazo(.6, 'rgba(110,50,38,.8)'); } }
      else if (!B?.cejaGruesa) c.beginPath(), suave(c, [qb(-1.0 + .2 * perfil, by - .01 + inc * .011), qb(-.35, by + .022 + inc * .005), qb(.4, by + .026 - inc * .001), qb(1.2, by - .022 - inc * .006)]), trazo(F.kCeja, L.hairD);
      const ch = p2(ex + .55 * ew * de, ey - .31, z), rubor = X.rubor ?? F.rubor;
      if (rubor) { c.beginPath(); c.ellipse(ch[0], ch[1], U * .20 * Math.max(.45, v), U * .11, rol, 0, TAU); c.fillStyle = `rgba(235,115,100,${rubor * (rubor > .3 ? .7 : .5)})`; c.fill();
        if (ira > .3 && v > .3) for (let i = -2; i <= 2; i++) { const x = i * .052 * U * Math.max(.45, v), y = U * .062 * (1 - Math.abs(i) * .12); c.beginPath(); c.moveTo(ch[0] + x + y * .55, ch[1] - y); c.lineTo(ch[0] + x - y * .55, ch[1] + y); trazo(.6, `rgba(205,85,68,${.6 * ira})`); } }   // (el rubor de la rabia, con rayitas)
      if (L.freckles) for (const [a1, b1] of [[-1.0, -.285], [-.35, -.33], [.15, -.27], [.6, -.335], [1.05, -.28]]) { const h = p2(ex + a1 * ew * de, ey + b1, z); c.beginPath(); c.arc(h[0], h[1], Math.max(.35, .017 * U), 0, TAU); c.fillStyle = 'rgba(176,82,44,.85)'; c.fill(); }
      if (X.lagrimas) { const t0 = q(.35, -1.05), t1 = p2(ex + .4 * ew * de, ey - .5, z); c.beginPath(); suave(c, [t0, t1]); trazo(1.1, 'rgba(110,170,230,.85)'); ell(c, t1[0], t1[1], K * .95, 1.35 * K, 'rgba(110,170,230,.9)'); }
      if (L.arrugas || L.estilo === 'viejo') { c.beginPath(); suave(c, [p2(ex - .7 * ew * de, ey - .33, z), p2(ex - .1 * ew * de, ey - .47, z), p2(ex, ey - .6, z)]); trazo(.6, 'rgba(150,85,60,.5)'); }
    }
    if (B?.bigote) return;
    if (B) { if (B.seria && X.boca === 'sonrisa' && X.curva > 0 && X.curva < .5) X = { ...X, curva: .04 }; }
    else if (anime) { if (g < 74) { const k = g / 45, x = .03 + .62 * k + (g > 45 ? (g - 45) / 29 * .16 : 0), q = (a, b) => p2(x + a, b, .96 * cg); c.beginPath(); suave(c, [q(-.012, -.44), q(.022, -.505), q(-.02, -.525)]); trazo(.7, 'rgba(110,60,50,.9)'); } }
    else if (g <= 22) { const x = .06 * (.4 + g / 22 * .6), q = (a, b) => p2(x + a, b, .95 * cg);   // la nariz de frente: casi nada
      c.beginPath(); suave(c, [q(-.02, -.27), q(.025, -.37), q(.02, -.45)]); trazo(.7, 'rgba(110,60,42,.85)');
      if (s > 5) for (const d of [-.055, .03]) { const h = q(d - .02, -.525); ell(c, h[0], h[1], .012 * U, .008 * U, 'rgba(110,60,42,.85)'); } }
    const [bx, by, bw] = entreClaves(K_.boca, g), qm = (az, el) => p2(bx + az / 12 * bw * (anime ? .72 : 1), by + (anime ? .01 : 0) + (el + 40) * .021 * (anime ? .85 : 1), .86 * Math.max(.1, cg));
    // (de perfil: la boca, medida desde el borde de la cara —u: hacia atrás; v: desde la línea de los labios—)
    const xF = kP && cara0.slice(4, 10).reduce((a, b) => Math.abs(b[1] - by) < Math.abs(a[1] - by) ? b : a)[0], perfil = kP > 0 && X.boca === 'voz' ? { k: kP, p: (u, v) => p2(xF - u, by + v, .5 * cg) } : null;
    boca(c, perfil ? { ...X, perfil } : X, qm, (anime ? .78 : .95) * U / s / 7, s);
  }
  function deAnime(){   // (los mechones junto a la oreja, y la luz del pelo: una cinta quebrada que da vuelta a la cabeza)
    const larga = L.estilo !== 'corto';
    if (hayCara && g < 150) for (const de of g < 60 ? [1, -1] : [-1]) { const az = de * 74, a0 = (g + az) * RAD; if (Math.cos(a0) < -.72 || (de > 0 && g > 24)) continue;
      const q = (d, y, k = .97) => { const a = (g + az + d * de) * RAD; return p2(k * Math.sin(a), y, .8 * Math.cos(a)); }, y1 = larga ? -1.18 : -.44, k_ = (larga ? 1 : .5), W = sien && (() => { const j = de > 0 === fx < 0 ? 0 : 1, M = sien.nudos[PELO.mechones + j], a = P(sien.quieta[j]), b = P(M[PELO.nudos - 1]); const w = [(b[0] - a[0]) * k_, (b[1] - a[1]) * k_], f = Math.min(1, U * .42 / (Math.hypot(...w) || 1)); return [w[0] * f, w[1] * f]; })() || [0, 0], m_ = (p, f) => [p[0] + W[0] * f, p[1] + W[1] * f];
      c.beginPath(); c.moveTo(...q(-17, .26)); c.bezierCurveTo(...m_(q(-20, -.2, .99), .12), ...m_(q(-13, y1 * .6, .98), .5), ...m_(q(-3, y1, .84), 1)); c.bezierCurveTo(...m_(q(7, y1 * .6, .99), .5), ...m_(q(15, -.3, 1.0), .12), ...q(17, .22)); c.fillStyle = L.hair; c.fill(); trazo(.9); }
    c.save(); caminoPelo(); c.clip(); const P_ = (az, y) => { const a = (g + az) * RAD; return Math.cos(a) < .06 ? null : p2(.99 * Math.sin(a) * Math.sqrt(1 - (y / 1.25) ** 2), y, .5 * Math.cos(a)); }, arr = [], ab = [];
    for (let az = -180; az <= 180; az += 7.5) { const k = Math.round(az / 7.5), A = P_(az, .70 + (k % 2 ? .035 : 0)), B = P_(az, .60 - (k % 2 ? .075 : -.015)); if (A && B) { arr.push([(g + az + 540) % 360, A]); ab.push([(g + az + 540) % 360, B]); } }
    const or = l => l.sort((a, b) => a[0] - b[0]).map(v => v[1]), a_ = or(arr), b_ = or(ab); if (a_.length > 2) { c.beginPath(); a_.forEach((v, i) => i ? c.lineTo(...v) : c.moveTo(...v)); b_.reverse().forEach(v => c.lineTo(...v)); c.closePath(); c.fillStyle = 'rgba(255,255,255,.26)'; c.fill(); }
    c.restore(); }
  function flequillo(){
    if (calvo) return;
    // la orilla del pelo sobre la frente, de la sien de acá a la de allá: [ángulo, altura] ('/': ahí termina en punta)
    const O_ = B?.flequillo ? (m > 0 ? B.flequillo : [...B.flequillo].reverse().map(q => q === '/' ? q : [-q[0], q[1]])).map(q => q === '/' ? q : [q[0] + B.corre(q[0], q[1]) * sg, q[1]])   // (corre: al girar, la orilla de acá se va hacia la oreja)
     
      : anime && L.estilo === 'corto' ? [[-66, -.10], [-58, .22], [-49, .12], '/', [-44, .40], [-34, .42], [-22, .16], '/', [-17, .44], [-6, .46], [8, .17], '/', [12, .46], [24, .56], '/', [30, .40], [44, .34], [57, .02], '/', [64, .14], [76, -.10]]   // (de niño: corto, peinado al lado y con la frente a la vista)
      : anime ? [[-66, -.16], [-60, .12], [-51, -.02], '/', [-46, .24], [-38, .25], [-28, -.03], '/', [-23, .24], [-15, .30], [-5, .03], '/', [-2, .34], [8, .36], [21, -.04], '/', [23, .22], [30, .24], [39, .01], '/', [44, .22], [52, .14], [61, -.14], '/', [66, .06], [78, -.16]]
      : L.estilo === 'trenzas' ? [[-50, .60], '/', [-46, .44], [-36, .50], [-22, .63], [-8, .74], [2, .86], '/', [12, .74], [27, .62], [40, .50], [49, .43], '/', [54, .58], [62, .42], [70, .22], [76, .10]]   // (raya al medio y dos ondas que caen a los lados)
      : L.estilo === 'suelto' ? [[-62, -.02], [-54, .22], [-38, .32], '/', [-34, .40], [-16, .34], [2, .48], [14, .80], '/', [24, .56], [40, .34], [54, .16], [66, -.05]]
      : L.estilo === 'rizos' || (L.estilo === 'corto' && joven) ? [[-60, .34], '/', [-52, .24], [-40, .32], [-30, .48], '/', [-26, .30], [-12, .32], [0, .50], '/', [6, .33], [20, .36], [31, .52], '/', [38, .32], [52, .30], [61, .42], '/', [68, .26], [76, .12]]
      : L.estilo === 'corto' ? [[-46, .60], [-30, .62], [-10, .56], [8, .56], [24, .66], '/', [36, .62], [52, .52], [66, .30], [76, .06]]
      : [[-50, .50], [-36, .62], [-16, .73], [0, .80], '/', [16, .73], [36, .62], [54, .46], [68, .24], [76, .02]];
    const ptos = q => { const a = Math.max(-91, Math.min(91, g + q[0])) * RAD, r = .985 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(q[1]) / 1.2, 2.6))); return p2(r * Math.sin(a) + .02 * sg, q[1], r * Math.cos(a) * (sp < 0 ? .65 : 1)); };
    const tramos = [[]]; for (const q of O_) { if (q === '/') tramos.push([tramos[tramos.length - 1].slice(-1)[0]]); else tramos[tramos.length - 1].push(q); }
    const T = tramos.map(t => t.map(ptos)); T[0] = [cara[14], cara[15], ...T[0]];   // (de la oreja sube por la sien, y de ahí la orilla)
    c.save(); caminoPelo(); c.clip();
    c.beginPath(); T.forEach((t, i) => suave(c, t, false, i > 0));
    for (const q of [[1.4, .1], [1.4, 1.7], [-1.4, 1.7], [-1.4, cara0[14][1]]]) c.lineTo(...p2(q[0], q[1])); c.closePath(); c.fillStyle = L.hair; c.fill();
    c.restore();
    c.save(); caminoPelo(); c.clip();
    tramos.forEach((t, i) => { const v = (i ? t : t).filter(q => g + q[0] < 89).map(ptos), w = i ? v : [cara[14], cara[15], ...v]; if (w.length > 1) { c.beginPath(); suave(c, w); trazo(.85); } });
    // (la raya, y unas hebras que siguen la caída)
    const H = L.estilo === 'suelto' ? [[[-34, .42], [-22, .66], [4, .98]], [[-52, .30], [-44, .60], [-20, .96]], [[36, .50], [32, .74], [22, .96]]] : L.estilo === 'trenzas' ? [[[2, .86], [1, 1.0], [0, 1.16]], [[-14, 1.0], [-34, .82], [-47, .60]], [[18, 1.0], [38, .82], [51, .62]]]
      : L.estilo === 'moño' || L.estilo === 'viejo' ? [[[0, .80], [0, 1.0], [0, 1.16]], [[-18, .98], [-44, .76], [-62, .50]], [[18, .98], [44, .76], [62, .50]]]
      : [[[-30, .50], [-27, .72], [-18, .92]], [[31, .56], [28, .74], [18, .94]]];
    if (!B) for (const h of H) if (h.every(q => Math.abs(g + q[0]) < 86)) { c.beginPath(); suave(c, h.map(ptos)); trazo(.65, L.hairD); }
    c.restore();
  }
  function hebras(){
    if (calvo || g < 30) return;
    const H = g < 100 ? [[[-.62, .82], [-.80, .45], [-.80, .1]]] : [[[-.3, .95], [-.5, .4], [-.42, -.3]], [[.3, .95], [.42, .45], [.36, -.2]]];
    for (const h of H) { c.beginPath(); suave(c, h.map(([x, y]) => p2(x * (g < 100 ? .85 + .25 * sg : 1), y))); trazo(.65, L.hairD); }
  }
}
function ojo(c, [x, y], { k, v, g, alto, ancho = 1, sd, mira, iris, piel, seed, pestana }){
  const rx = 1.6 * k * v * Math.sqrt(alto) * ancho, ry = 1.6 * k * g * alto;
  c.save(); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fillStyle = '#fffdf6'; c.fill(); c.clip();
  const ix = x + mira[0] * rx - sd * rx * .06, iy = y + mira[1] * ry + ry * .06, ir = rx * .7, iv = Math.min(ry * .74, ir / v);
  ell(c, ix, iy, ir, iv, iris); c.save(); c.beginPath(); c.ellipse(ix, iy, ir, iv, 0, 0, TAU); c.clip(); ell(c, ix, iy - iv * .75, ir * 1.3, iv * .8, 'rgba(20,20,45,.38)'); c.restore(); ell(c, ix, iy, ir * .46, iv * .46, '#24160f'); ell(c, ix + ir * .4, iy - iv * .42, ir * .3, iv * .26, '#fff');
  c.strokeStyle = 'rgba(58,36,24,.8)'; c.lineWidth = .5 * KL; c.beginPath(); c.ellipse(ix, iy, ir, iv, 0, 0, TAU); c.stroke();
  c.restore();
  c.beginPath(); c.moveTo(x - sd * rx * 1.08, y - ry * .2);
  c.bezierCurveTo(x - sd * rx * .7, y - ry * 1.38, x + sd * rx * .6, y - ry * 1.4, x + sd * rx * 1.18, y - ry * .2);
  c.bezierCurveTo(x + sd * rx * .55, y - ry * 1.05, x - sd * rx * .55, y - ry * 1.02, x - sd * rx * 1.08, y - ry * .2);
  c.closePath(); c.fillStyle = '#33221a'; c.fill(); c.strokeStyle = '#33221a'; c.lineWidth = .45 * KL; c.lineJoin = 'round'; c.stroke();
  if (pestana) curva(c, [x + sd * rx * 1.0, y - ry * .55], [x + sd * rx * 1.18, y - ry * .7], [x + sd * rx * 1.34, y - ry * .74], '#33221a', .6);
  curva(c, [x - sd * rx * .4, y + ry * 1.02], [x + sd * rx * .12, y + ry * 1.13], [x + sd * rx * .66, y + ry * .9], 'rgba(120,70,48,.65)', .5);
}
// (hablar mueve solo la boca: 'hablando:triste' —la boca abierta— y 'callando:triste' —entre sílaba y sílaba— tienen los
// mismos ojos y cejas, los de triste; con los ojos en arco no se habla: abiertos todo el rato)
const alHablar = (cara, abre) => (typeof abre === 'string' ? abre : abre ? 'hablando' : 'callando') + ':' + ((cara || '').replace(/^(hablando|callando)(@[^:+]*)?:?/, '') || 'neutra');   // (abre: la forma de la boca, de Esqueleto.voz)
// (y las acotaciones, encima de cualquiera: 'triste+guiño*1+cejas*.5' —habla.js—; cada una mueve algo de la cara, cuánto de 0 a 1)
function caraDe(n){
  const [n0, ...mas] = (n || '').split('+'), pon = X => mas.reduce((X, m) => { const [q, k] = m.split('*'); return CARAS[q] ? entreCaras(X, CARAS[q], +k) : RASGOS[q] ? { ...X, ...RASGOS[q](X, +k) } : X; }, X); n = n0;
  const [m, modo, con, de] = /^(hablando|callando)((?:@[^:]*)?)(?::(.*))?$/.exec(n || '') || []; if (!m) return pon(CARAS[n] || CARAS.neutra);
  const X = pon(CARAS[de] || CARAS.neutra), Y = { ...X, ojos: X.ojos === 'arco' ? 'punto' : X.ojos }; if (modo !== 'hablando') return Y;
  const [ap, an, re, di, le] = con ? con.slice(1).split(',').map(Number) : [.55, .9, .5, 0, 0]; return { ...Y, boca: 'voz', ap, an, re, di, le }; }
// las expresiones: ojos (punto, grandes, arco, cerrados), cejas [alto, inclinación: + el lado de adentro sube (pena),
// - baja (enojo)], boca (sonrisa / curva con su curvatura, abierta, o, plana), rubor, lágrimas, hacia dónde mira
const CARAS = {
  neutra:      { emoji: '🙂', ojos: 'punto', cejas: [0, 0], boca: 'sonrisa', curva: .35 },
  feliz:       { emoji: '😄', ojos: 'arco', cejas: [3, 0], boca: 'abierta', curva: 1, rubor: .5 },
  triste:      { emoji: '😢', ojos: 'punto', ojosK: .85, cejas: [1, 16], boca: 'sonrisa', curva: -.8, mira: [0, -4] },
  llorando:    { emoji: '😭', ojos: 'cerrados', cejas: [2, 18], boca: 'abierta', curva: -1, lagrimas: true, rubor: .5 },
  molesta:     { emoji: '😒', ojos: 'punto', cejas: [-1, -11], boca: 'sonrisa', curva: -.25, rubor: .35 },
  enojada:     { emoji: '😠', ojos: 'punto', cejas: [-2, -18], boca: 'sonrisa', curva: -.55, rubor: .5 },
  furiosa:     { emoji: '😡', ojos: 'punto', ojosK: 1.04, cejas: [-3, -23], boca: 'dientes', curva: -.4, rubor: .7 },   // (los dientes apretados; si grita, la boca entera)
  sorprendida: { emoji: '😮', ojos: 'grandes', cejas: [6, 2], boca: 'o' },
  asustada:    { emoji: '😨', ojos: 'grandes', cejas: [4, 14], boca: 'o', chica: true },
  pensativa:   { emoji: '🤔', ojos: 'punto', cejas: [2, -6], boca: 'plana', mira: [10, 6] },
  avergonzada: { emoji: '😳', ojos: 'punto', cejas: [2, 10], boca: 'plana', rubor: .75, mira: [-6, -5] },
  dormida:     { emoji: '😴', ojos: 'cerrados', cejas: [0, 0], boca: 'plana' },
  preocupada:  { emoji: '😟', ojos: 'punto', cejas: [2, 13], boca: 'sonrisa', curva: -.45, mira: [0, -2] },
  mareada:     { emoji: '🥴', ojos: 'punto', ojosK: .7, cejas: [1, 10], boca: 'sonrisa', curva: .15, rubor: .9, mira: [8, 4] },
  sonriente:   { emoji: '😊', ojos: 'punto', cejas: [1.5, 2], boca: 'sonrisa', curva: 1, rubor: .3 },
  picara:      { emoji: '😏', ojos: 'punto', parp: .25, cejas: [0, -5], ceja: .8, boca: 'ladeada', curva: .7, mira: [8, 0] },
  seria:       { emoji: '😐', ojos: 'punto', cejas: [-1, -4], boca: 'plana' },
  emocionada:  { emoji: '🤩', ojos: 'grandes', cejas: [5, 5], boca: 'abierta', curva: 1, rubor: .5 },
  aburrida:    { emoji: '🥱', ojos: 'punto', parp: .5, cejas: [-1, 3], boca: 'plana', mira: [6, -3] },
  desconfiada: { emoji: '🤨', ojos: 'punto', parp: .4, cejas: [-2, -10], ceja: .8, boca: 'plana', mira: [9, 0] },
  dolorida:    { emoji: '😣', ojos: 'cerrados', cejas: [-1, 12], boca: 'sonrisa', curva: -.7 },
  tierna:      { emoji: '🥰', ojos: 'punto', parp: .2, cejas: [1, 8], boca: 'sonrisa', curva: .7, rubor: .45 },
  decidida:    { emoji: '😤', ojos: 'punto', cejas: [-1, -6], boca: 'sonrisa', curva: .12 },
  confundida:  { emoji: '😕', ojos: 'punto', cejas: [1, 8], ceja: .7, boca: 'mueca', mira: [5, 4] },
  asqueada:    { emoji: '🤢', ojos: 'punto', parp: .45, cejas: [-2, -9], boca: 'puchero', curva: -.6 },
  soñadora:    { emoji: '😌', ojos: 'punto', parp: .2, cejas: [2, 7], boca: 'sonrisa', curva: .45, mira: [5, 8], rubor: .2 },
  satisfecha:  { emoji: '😊', ojos: 'arco', cejas: [2, 0], boca: 'sonrisa', curva: .9, rubor: .3 },
  curiosa:     { emoji: '🧐', ojos: 'punto', ojosK: 1.08, cejas: [4, 4], ceja: .4, boca: 'sonrisa', curva: .4 },
  hablando:    { emoji: '🗣', ojos: 'punto', cejas: [0, 0], boca: 'o', chica: true, gesto: true },
};
// (de una cara a otra: lo que se mide, de a poco; lo que no —la forma de la boca y de los ojos—, a la mitad. De una sonrisa a otra, la curva)
function entreCaras(X, Y, k){
  k = Math.min(1, k); const q = (a = 0, b = 0) => a + (b - a) * k, leve = k >= .5 || (X.boca === Y.boca), Z = { ...(k >= .5 ? Y : X) }; if (k >= 1) return Y;
  Z.cejas = [q(X.cejas[0], Y.cejas[0]), q(X.cejas[1], Y.cejas[1])]; Z.ojosK = q(X.ojosK || 1, Y.ojosK || 1); Z.parp = q(X.parp, Y.parp); Z.ceja = q(X.ceja, Y.ceja); Z.mira = [0, 1].map(i => q(X.mira?.[i], Y.mira?.[i])); if (X.rubor || Y.rubor) Z.rubor = q(X.rubor, Y.rubor);
  if (leve && (Z.boca === 'sonrisa' || Z.boca === 'ladeada')) Z.curva = q(X.curva ?? .35, Y.curva ?? .35); return Z; }
const mirando = (x, y) => (X, k) => ({ mira: [0, 1].map(i => (X.mira?.[i] || 0) * (1 - k) + [x, y][i] * k) }), conBoca = B => (X, k) => k > .35 ? B : {};
const RASGOS = {   // (lo que mueve cada acotación. guiño y ceja: los del lado que se ve mejor)
  guiño: (X, k) => ({ guiño: k, ojos: X.ojos === 'arco' && k > .3 ? 'punto' : X.ojos }), parpado: (X, k) => ({ parp: Math.max(X.parp || 0, k) }), ojazos: (X, k) => ({ ojos: 'punto', parp: 0, ojosK: (X.ojosK || 1) + .2 * k, cejas: [X.cejas[0] + 3 * k, X.cejas[1]] }),
  cejas: (X, k) => ({ cejas: [X.cejas[0] + 9 * k, X.cejas[1]] }), ceja: (X, k) => ({ ceja: k }), ceño: (X, k) => ({ cejas: [X.cejas[0] - 3 * k, X.cejas[1] - 17 * k] }), pena: (X, k) => ({ cejas: [X.cejas[0] + k, X.cejas[1] + 14 * k] }),
  mira_arriba: mirando(0, 11), mira_abajo: mirando(0, -9), mira_lado: mirando(13, 0), mira_al_otro_lado: mirando(-13, 0), ojos_blanco: mirando(3, 17),
  rubor: (X, k) => ({ rubor: Math.max(X.rubor || 0, .85 * k) }), lagrimas: (X, k) => ({ lagrimas: X.lagrimas || k > .5 }),
  mordida: conBoca({ boca: 'mordida' }), apretada: conBoca({ boca: 'apretada' }), puchero: conBoca({ boca: 'puchero' }), mueca: conBoca({ boca: 'mueca' }), lengua: conBoca({ boca: 'lengua' }), dientes: (X, k) => k > .35 ? { dientes: 1 } : {},
};
function curva(c, a, m, b, col, w){   // (un solo trazo limpio que pasa por los tres puntos)
  c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(2 * m[0] - (a[0] + b[0]) / 2, 2 * m[1] - (a[1] + b[1]) / 2, b[0], b[1]);
  c.strokeStyle = col; c.lineWidth = w * KL; c.lineCap = 'round'; c.stroke();
}
/* (la boca que habla: la forma sale de la letra —Esqueleto.VISEMAS—. Un contorno fino, adentro rosado parejo, los dientes de arriba en una sola
   franja y la lengua abajo. De perfil se abre en cuña: la comisura atrás y el frente hasta el borde de la cara, que la recorta) */
function bocaVoz(c, X, q, k, s){
  let { ap, an, re, di, le, perfil: R } = X; const dientes = X.dientes && ap < .62; if (dientes) { ap = .3 + .25 * ap; an = Math.max(1.2, an); re = 0; di = 1; le = 0; } else if (X.cejas?.[1] < -12 && ap > .3) di = Math.max(di, .8);   // (con rabia, los dientes)
  const w = 12.4 * an * (1 - .1 * re), rabia = X.cejas?.[1] < -12 && !X.rie ? Math.min(1, (-X.cejas[1] - 12) / 8) : 0, cv = X.rie ? 2.2 : rabia ? -(1.4 + (dientes ? .5 : 3.4 * ap)) * rabia : (X.curva || 0) * 1.1 * (1 - re), kp = R ? R.k : 0, mez = (a, b) => [a[0] + (b[0] - a[0]) * kp, a[1] + (b[1] - a[1]) * kp];
  const lw = (.1 + .025 * an + .035 * ap) * (1 - .3 * re), h = 1 + 12 * ap, hp = .025 + .195 * ap;   // (lw, hp: lo ancho y lo alto de perfil)
  if (ap < .07) { const a = [-w, -39.3 + cv], m = [0, -40.1], b = [w, -39.3 + cv], f = R && [R.p(.095, .008), R.p(.05, .003), R.p(-.02, 0)], t = [a, m, b].map((v, i) => f ? mez(q(...v), f[i]) : q(...v)); curva(c, ...t, '#7d352b', 1.1); return; }   // (m, b, p: los labios apretados)
  // (t: alrededor de la boca, de 0 a 1 —de la comisura de allá por abajo a la de acá, y vuelta por arriba—)
  const top = -37.2 + .8 * ap, panza = .1 + .34 * re, cy = top - h * panza, borde = (x, abajo) => { const e = Math.sqrt(Math.max(0, 1 - Math.abs(x) ** (abajo ? 2.3 - .3 * re : 2))), v = q(x * w, (abajo ? cy - (h - h * panza) * e : cy + h * panza * e) + cv * x * x * (1 - re));
    if (!R) return v; const u = lw * (.5 - x * .5) - .03 * x - .01, f = (1 - x) / 2, ab = Math.max(0, 1 - f), ar = re > .5 ? .5 : .16; return mez(v, R.p(u, abajo ? .012 - hp * (1 - ar * .5) * Math.sqrt(ab) * (1 - .12 * ab) : .012 + hp * ar * .5 * Math.sin(Math.PI * Math.min(1, ab)) + .012 * ab)); };
  const n = 11, xs = Array.from({ length: n }, (_, i) => Math.cos(i / (n - 1) * Math.PI)), arriba = xs.map(x => borde(x, false)).reverse(), abajo = xs.map(x => borde(x, true));
  const camino = () => { c.beginPath(); if (re > .3 && !kp) suave(c, [...arriba, ...abajo.slice(1, -1)], true); else { suave(c, arriba); suave(c, abajo, false, true); c.closePath(); } };
  const entre = (f, x0 = 0, x1 = n) => arriba.map((a, i) => { const b = abajo[n - 1 - i]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; }).slice(x0, x1);
  camino(); c.fillStyle = re > .5 ? '#b5514a' : '#a9443f'; c.fill(); c.save(); c.clip();
  if (ap > .3 || le > .3) { const t0 = entre(le > .3 ? .42 : .62 - .08 * ap), t1 = entre(le > .3 ? .8 : 1.15); c.beginPath(); suave(c, t0.map((p, i) => { const k = ((i - 5) / 5) ** 2 * .45, b = t1[i]; return [p[0] + (b[0] - p[0]) * k, p[1] + (b[1] - p[1]) * k]; })); suave(c, t1.reverse(), false, true); c.closePath(); c.fillStyle = '#dd7a72'; c.fill(); }   // (la lengua)
  if (dientes) { const a = entre(-.2), b = entre(1.2), m = entre(.52); c.beginPath(); suave(c, a); suave(c, b.reverse(), false, true); c.closePath(); c.fillStyle = '#fffaf2'; c.fill(); c.beginPath(); suave(c, m); for (const i of [2, 8]) { c.moveTo(...entre(.1)[i]); c.lineTo(...entre(.9)[i]); } c.strokeStyle = 'rgba(90,40,34,.7)'; c.lineWidth = .5 * KL; c.stroke(); }   // (apretados: los de arriba y los de abajo)
  else if (di > .25) { const a = entre(-.2), b = entre(le < -.4 ? .8 : Math.min(.62, 3.4 / h) * di); c.beginPath(); suave(c, a); suave(c, b.reverse(), false, true); c.closePath(); c.fillStyle = '#fffaf2'; c.fill(); c.beginPath(); suave(c, b); c.strokeStyle = 'rgba(90,40,34,.55)'; c.lineWidth = .45 * KL; c.stroke(); }   // (los dientes)
  c.restore(); camino(); c.strokeStyle = '#3d1c14'; c.lineWidth = .85 * KL; c.lineJoin = 'round'; c.stroke();
}
function boca(c, X, q, k, s){
  const ink = '#9c4a3a'; if (X.boca === 'voz') return bocaVoz(c, X, q, k, s);
  if (X.boca === 'o') { const p = q(0, -42); ell(c, p[0], p[1], (X.chica ? .8 : 1.15) * k * s, (X.chica ? 1 : 1.5) * k * s, '#8a3a30', true); return; }
  if (X.boca === 'mordida') {   // (los dientes de arriba sobre el labio de abajo, metido hacia adentro)
    const d = [[-5.4, -40], [-5, -42.8], [-3, -43.5], [0, -43.3], [3, -43.5], [5, -42.8], [5.4, -40]].map(v => q(...v)); curva(c, q(-8, -44.6), q(0, -47.2), q(8, -44.6), ink, .8);
    c.beginPath(); d.forEach((v, i) => i ? c.lineTo(...v) : c.moveTo(...v)); c.closePath(); c.fillStyle = '#fffaf2'; c.fill(); c.strokeStyle = '#6a342a'; c.lineWidth = .55 * KL; c.lineJoin = 'round'; c.stroke(); linea(c, [q(0, -40.2), q(0, -43.2)], '#a07468', .45, 6);
    c.beginPath(); suave(c, [q(-12, -41.4), q(-6, -39.9), q(0, -39.7), q(6, -39.9), q(12, -40.6)]); c.strokeStyle = '#5a2a22'; c.lineWidth = 1.05 * KL; c.lineCap = 'round'; c.stroke(); return; }
  if (X.boca === 'apretada') { curva(c, q(-8, -40.2), q(0, -39.8), q(8, -40.2), ink, 1.7); return; }
  if (X.boca === 'ladeada') { curva(c, q(-10, -40.5), q(3, -43), q(13, -35.5), ink, 1); return; }
  if (X.boca === 'mueca') { c.beginPath(); suave(c, [q(-10, -42), q(-4, -39), q(3, -42), q(11, -38)]); c.strokeStyle = ink; c.lineWidth = KL; c.lineCap = 'round'; c.stroke(); return; }
  if (X.boca === 'puchero') { curva(c, q(-8, -43.5), q(0, -39.5), q(8, -43.5), ink, 1); curva(c, q(-4.5, -46), q(0, -47.5), q(4.5, -46), ink, .8); return; }
  if (X.boca === 'lengua') { const L = [[-4.5, -41.5], [-4.2, -47], [0, -50], [4.2, -47], [4.5, -41.5]].map(v => q(...v)); c.beginPath(); suave(c, L); c.closePath(); c.fillStyle = '#e58a84'; c.fill(); c.strokeStyle = ink; c.lineWidth = .7 * KL; c.stroke(); curva(c, q(-12, -38.5), q(0, -42.5), q(12, -38.5), ink, 1); return; }
  if (X.boca === 'plana') { linea(c, [q(-9, -40), q(9, -40)], ink, .9, 6); return; }
  if (X.boca === 'abierta') {
    const cv = X.curva, arriba = [-13, -6, 0, 6, 13].map(az => q(az, -37 - (cv < 0 ? 3 * (1 - Math.abs(az) / 13) : 0))), abajo = [13, 6, 0, -6, -13].map(az => q(az, -37 - (cv > 0 ? 10.5 : 5) * (1 - (az / 13) ** 2) * (cv > 0 ? 1 : .6)));
    const camino = () => { c.beginPath(); suave(c, arriba); suave(c, abajo.slice(cv > 0 ? 1 : 0, cv > 0 ? 4 : 5), false, true); c.closePath(); };
    c.save(); camino(); c.fillStyle = '#9a3a32'; c.fill(); c.clip(); const l = q(0, cv > 0 ? -47.5 : -42.5), w = q(9, -40), w0 = q(-9, -40), rx = Math.hypot(w[0] - w0[0], w[1] - w0[1]) * .56, h0 = q(0, -40), h1 = q(0, -46); ell(c, l[0], l[1], rx, Math.hypot(h1[0] - h0[0], h1[1] - h0[1]) * (cv > 0 ? .95 : .3), '#e58a84'); c.restore(); camino(); c.strokeStyle = INK; c.lineWidth = .8 * KL; c.lineJoin = 'round'; c.stroke(); return;
  }
  const cv = X.curva ?? .35; if (cv > .5) { const w = 11.5 + 2.5 * cv, h = 5.2 * cv; c.beginPath(); suave(c, [-1, -.62, 0, .62, 1].map(u => q(u * w, -38 - h * (1 - Math.abs(u) ** 2.4)))); c.strokeStyle = ink; c.lineWidth = KL; c.lineCap = 'round'; c.stroke(); }   // (la sonrisa amplia: una curva pareja, no una punta)
  else if (cv < -.5) { const h = -3.6 * cv; c.beginPath(); suave(c, [-1, -.6, 0, .6, 1].map(u => q(u * 10, -42.6 + h * (1 - Math.abs(u) ** 2.6)))); c.strokeStyle = ink; c.lineWidth = KL; c.lineCap = 'round'; c.stroke(); }   // (y hacia abajo, lo mismo: apretada, no en pico)
  else curva(c, q(-12, -39 + cv * 3), q(0, -39 - 4.5 * cv), q(12, -39 + cv * 3), ink, .9);
  if (s > 6 && cv > 0 && k * s > 6) curva(c, q(-2.5, -48), q(0, -48.6), q(2.5, -48), ink, .6);
}
// la mano, con dedos: abierta, relajada, puño, señala, agarra (la palma hacia el cuerpo; el pulgar adelante)
const CURVA = { abierta: [0, 0, 0, 0, 0], alcanza: [.12, .15, .2, .25, 0], rodea: [.45, .48, .5, .55, .3], relajada: [.3, .35, .4, .45, .2], puño: [1, 1, 1, 1, .7], agarra: [.75, .78, .8, .82, .55], señala: [0, 1, 1, 1, .7], pulgar: [1, 1, 1, 1, -.15] };
function mano(c, r, l, forma, P, s, piel, solo = false){   // (solo: los dedos y el pulgar, sin la palma: los que pasan por delante de lo que agarra)
  const sd = l ? 1 : -1, Rb = r.Rb[l], W = r.muneca[l], mm = r.m.mano;
  const d = ap(Rb, [0, 0, -1]), cu = CURVA[forma] || CURVA.relajada;
  let at = ap(Rb, [0, 1, 0]), n = ap(Rb, [-sd, 0, 0]);
  // la mano abierta y en alto (saludando): la palma hacia adelante, el pulgar hacia el medio del cuerpo
  const alto = forma === 'abierta' && W[2] > r.hombro[l][2] - r.m.brazo * .15;
  if (alto) {
    const fw = ap(r.R0, [0, 1, 0]), med = por(ap(r.R0, [1, 0, 0]), -sd), pn = res(fw, por(d, punto(fw, d)));
    if (largo(pn) > .2) { n = unit(pn); const x = cruz(n, d); at = punto(x, med) >= 0 ? x : por(x, -1); }
  }
  const abre = forma === 'abierta' ? .75 : 0;   // (abierta: los dedos se separan en abanico)
  const pt = (a, b, cc = 0) => sum(sum(W, por(d, a * mm)), sum(por(at, b * mm), por(n, cc * mm)));
  const piezas = [envoltura([pt(0, -.5), pt(0, .5), pt(1.1, -.55), pt(1.1, .6), pt(.55, -.62), pt(.55, .66)].map(P))], gr = mm * .215 * s, medios = [];   // (la palma)
  [[.65, -.45], [.85, -.15], [.95, .15], [.85, .45]].forEach(([lf, b], i) => {   // (meñique, anular, medio, índice)
    const cv = cu[3 - i], lg = lf * mm * (1 - cv * .3), base = pt(1.05, b), mid = sum(base, sum(sum(por(d, lg * .8 * (1 - cv * .4)), por(n, lg * .35 * cv)), por(at, b * abre * lg * .5)));   // (los dedos, casi tan largos como la palma)
    const tip = sum(mid, por(sum(sum(por(d, 1 - cv), por(n, cv * .9)), por(at, b * abre * 1.6)), lg * .7));
    piezas.push(tubo([base, mid, tip].map(P), [gr * 1.05, gr * .92, gr * .66])); medios.push([pt(.95, b), mid, tip]);
  });
  const ab = abre ? [.3, .95, .35, .6] : [.55, .5, .7, .2];   // (abierta: el pulgar hacia el lado)
  const tb = pt(.35, .55), tm = sum(tb, por(sum(sum(por(d, ab[0]), por(at, ab[1])), por(n, cu[4] * .5)), mm * .5)), tt = sum(tm, por(sum(sum(por(d, ab[2]), por(at, ab[3])), por(n, cu[4] * .7)), mm * .45));
  piezas.push(tubo([tb, tm, tt].map(P), [gr * 1.15, gr, gr * .7]));   // (el pulgar)
  if (solo) { piezas.length = 0; medios.forEach(([, a, b]) => piezas.push(tubo([por(sum(a, b), .5), b, sum(b, por(at, .12 * mm))].map(P), [gr * .9, gr * .85, gr * .6]))); piezas.push(tubo([tm, tt].map(P), [gr, gr * .75])); }
  // una sola mano: las líneas de todas las piezas, y encima los rellenos, así queda sólo el contorno de afuera
  piezas.forEach((q, i) => sketch(c, q, true, 41 + i, INK, 1.7));
  const camino = q => { c.beginPath(); traza(c, q); c.closePath(); };
  c.fillStyle = piel; piezas.forEach(q => { camino(q); c.fill(); }); if (solo) return;
  const ca = P(pt(1, -.45)), cb = P(pt(1, .45)); if (s > 3 && Math.hypot(ca[0] - cb[0], ca[1] - cb[1]) > mm * s * .5) for (let i = 0; i < 3; i++) { const a = medios[i], b = medios[i + 1], h = k => P(por(sum(a[k], b[k]), .5)), t = P(sum(por(sum(a[1], b[1]), .35), por(sum(a[2], b[2]), .15))); linea(c, [h(0), h(1), t], 'rgba(120,64,44,.6)', .55, 47 + i); }
  if (SOMBREAR) sombra(c, piezas[0], .2);
}
// la sombra que el cuerpo echa en el suelo: cada parte, llevada al suelo en la dirección de la luz, en una sola mancha
const LUZ = (() => { const v = [-.5, .4, 1], l = Math.hypot(...v); return v.map(x => x / l); })();
let lienzo = null;
// dibujar algo aparte y ponerlo encima con transparencia (para lo que tapa a la persona)
let velo = null;
function translucida(c, f, alfa){
  const cv = c.canvas; if (!velo) velo = document.createElement('canvas');
  if (velo.width !== cv.width || velo.height !== cv.height) { velo.width = cv.width; velo.height = cv.height; }
  const g = velo.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, velo.width, velo.height); g.setTransform(c.getTransform());
  f(g);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = alfa; c.drawImage(velo, 0, 0); c.restore();
}
function sombraProyectada(c, r, P, s){
  const cv = c.canvas; if (!lienzo) lienzo = document.createElement('canvas');
  if (lienzo.width !== cv.width || lienzo.height !== cv.height) { lienzo.width = cv.width; lienzo.height = cv.height; }
  const g = lienzo.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0);
  const suelo = p => P([p[0] - LUZ[0] * p[2] / LUZ[2], p[1] - LUZ[1] * p[2] / LUZ[2], 0]), m = r.m, T = c.getTransform();
  // (solo el pedazo de pantalla que ocupa: borrar y copiar la capa entera, por cada persona, era de lo más lento en una pantalla grande)
  const Q = [r.cabeza, r.pecho, r.cadera, ...r.hombro, ...r.codo, ...r.mano, ...r.rodilla, ...r.tobillo, ...r.talon, ...r.punta].map(suelo).map(q => [T.a * q[0] + T.c * q[1] + T.e, T.b * q[0] + T.d * q[1] + T.f]), mg = Math.hypot(T.a, T.b) * s * (m.cabeza * 1.3 + 4) + 4;
  const x0 = Math.max(0, Math.floor(Math.min(...Q.map(q => q[0])) - mg)), y0 = Math.max(0, Math.floor(Math.min(...Q.map(q => q[1])) - mg)), w = Math.min(cv.width, Math.ceil(Math.max(...Q.map(q => q[0])) + mg)) - x0, h = Math.min(cv.height, Math.ceil(Math.max(...Q.map(q => q[1])) + mg)) - y0;
  if (w <= 0 || h <= 0) return; g.clearRect(x0, y0, w, h); g.setTransform(T);
  g.fillStyle = '#000'; const llenar = pts => { g.beginPath(); traza(g, pts); g.closePath(); g.fill(); };
  const tramo = (a, b, ra, rb) => llenar(capsula(suelo(a), suelo(b), ra * s, rb * s));
  for (const l of [0, 1]) {
    tramo(r.hombro[l], r.codo[l], m.gBrazo, m.gBrazo); tramo(r.codo[l], r.mano[l], m.gBrazo, m.mano);
    tramo(r.cad[l], r.rodilla[l], m.gPierna * 1.2, m.gPierna); tramo(r.rodilla[l], r.tobillo[l], m.gPierna, m.gPierna * .8); tramo(r.talon[l], r.punta[l], m.tobillo, m.tobillo);
  }
  tramo(r.pecho, r.cabeza, m.cabeza * .4, m.cabeza * .4);   // (el cuello)
  const anilloS = (cen, R, rx, ry) => anillo(cen, R, rx, ry, 10).map(suelo);
  llenar(envoltura([...anilloS(r.pecho, r.Rs, m.hombros + 1, m.fondo), ...anilloS(r.cadera, r.R0, m.cadera + 1.5, m.fondo)]));
  if (r.av.look.falda) llenar(envoltura([...anilloS(r.cadera, r.R0, m.cadera + 1.5, m.fondo), ...r.rodilla.map(suelo), ...r.tobillo.map(p => suelo(sum(p, [0, 0, 2])))]));
  const hc = suelo(r.cabeza); g.beginPath(); g.ellipse(hc[0], hc[1], m.cabeza * s, m.cabeza * s * Math.max(.3, Math.sin(E.camara.alto * RAD)) * 1.1, 0, 0, TAU); g.fill();
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = .2; c.drawImage(lienzo, x0, y0, w, h, x0, y0, w, h); c.restore();
}
// sin ropa, para mirar el cuerpo: un maniquí de un color, sin pelo ni sombrero
const MANIQUI = { skin: '#efdfca', hair: '#e2ceb4', hairD: '#c8b294', dress: '#e2ceb4', dressD: '#d4bea2', estilo: 'calvo', zapatos: '#c8b294', mangas: 'largas', medias: '#e2ceb4' };
// lo que lleva en la mano
// (una cosa apoyada en un mueble, parada: la botella, el vaso, la taza, la tetera)
function encima(c, cosa, b, P, s, lleno, pico){
  const at = z => sum(b, [0, 0, z]);
  if (cosa === 'botella') botella(c, (x, y, z) => sum(b, [x, y, z]), P, s);
  else if (/^(vaso|taza)/.test(cosa)) recipiente(c, cosa.replace('_vacia', ''), b, lleno ?? (cosa === 'taza' ? .85 : 0), P, s);   // (el vaso que queda en la mesa: ya se lo tomaron, o todavía no se sirve)
  else if (cosa === 'tetera') tetera(c, at(3.2), P, s, pico);
}
// EL VASO Y LA TAZA (b: el centro de la base; lleno: de 0 a 1): el vidrio, lo que hay adentro hasta su nivel —con su
// superficie, que se ve desde arriba— y el borde
const VASO = { alto: 5, r0: 1.2, r1: 1.75 }, TAZA = { alto: 3.4, r0: 1.2, r1: 2.2 }, PLANA = [1, 0, 0, 0, 1, 0, 0, 0, 1];
const radioDe = (V, z) => V.r0 + (V.r1 - V.r0) * Math.max(0, Math.min(1, z / V.alto)), nivelDe = (V, lleno) => .35 + (V.alto - .9) * Math.max(0, Math.min(1, lleno));
function recipiente(c, cosa, b, lleno, P, s){
  const taza = cosa === 'taza', V = taza ? TAZA : VASO, aro = (z, k = 1) => anillo(sum(b, [0, 0, z]), PLANA, radioDe(V, z) * k, radioDe(V, z) * k, 14).map(P), z1 = nivelDe(V, lleno), liq = taza ? '#9a5a2a' : '#b3243a', luz = taza ? '#b97a45' : '#d2485c';
  if (taza) { const q = [sum(b, [V.r1 * .8, 0, 2.7]), sum(b, [V.r1 + 1.3, 0, 2.5]), sum(b, [V.r1 + .9, 0, 1.2]), sum(b, [1.5, 0, .9])].map(P); linea(c, q, '#4a3426', 1 * s, 4); linea(c, q, '#f4efe4', .55 * s, 4); }
  blob(c, envoltura([...aro(0), ...aro(V.alto)]), taza ? '#f4efe4' : 'rgba(225,238,240,.6)');
  if (taza) { blob(c, aro(V.alto, .9), '#d9d0c0', false); if (lleno > .04) blob(c, anillo(sum(b, [0, 0, V.alto - .3 - .9 * (1 - lleno)]), PLANA, V.r1 * (.6 + .24 * lleno), V.r1 * (.6 + .24 * lleno), 14).map(P), liq, false); }
  else { if (lleno > .04) { blob(c, envoltura([...aro(.3, .86), ...aro(z1, .88)]), liq, false); blob(c, aro(z1, .88), luz, false); } linea(c, [...aro(V.alto), aro(V.alto)[0]], 'rgba(90,110,120,.75)', .7, 2); linea(c, [sum(b, [-.7, .4, 1]), sum(b, [-.95, .4, 4])].map(P), 'rgba(255,255,255,.8)', .8, 3); }
}
// (la mano toma el vaso o la taza por el medio: cuánto más abajo queda la base)
const BASE_MANO = { vaso: 2.2, taza: 1.6 };
// EL CHORRO: de la boca de lo que se vierte a la superficie de lo que se llena, donde salpica
function chorro(c, r, l, P, s){
  const de = r.pose.mano[l], en = r.pose.mano[1 - l]?.replace('_vacia', ''), V = en === 'taza' ? TAZA : VASO, h = r.mano[1 - l], b = sum(h, [0, 0, -BASE_MANO[en]]), col = de === 'tetera' ? '#9a5a2a' : '#b3243a';
  const boca = sum(r.mano[l], ap(r.R0, E.bocaDe(de, r.pose))), z = b[2] + (en === 'taza' ? V.alto - .3 - .9 * (1 - (r.pose.vaso || 0)) : nivelDe(V, r.pose.vaso || 0)), k = r.pose.vierte;
  const Q = [0, .25, .5, .75, 1].map(t => [boca[0] + (b[0] - boca[0]) * Math.sqrt(t), boca[1] + (b[1] - boca[1]) * Math.sqrt(t), boca[2] + (z - boca[2]) * t]).map(P);
  linea(c, Q, 'rgba(70,20,20,.5)', (.5 * k + .25) * s / KL, 4); linea(c, Q, col, .5 * k * s / KL, 4);   // (un hilo: lo que sale del pico de una botella)
 
  const q = Q[4]; for (const [x, y] of [[-.5, -.35], [.5, -.45]]) ell(c, q[0] + x * s, q[1] + y * s * k, .14 * s, .14 * s, col); }
function tetera(c, h, P, s, pico = [1, 0], inc = 0){   // (la tetera de loza: el cuerpo redondo, la tapa y el pico)
  // (pico: hacia dónde sale el pico —en la mano, adelante; en la mesa, a la derecha—; inc: cuánto se inclina al servir)
  const cI = Math.cos(inc), sI = Math.sin(inc), at = (a, z) => P(sum(h, [pico[0] * (a * cI + z * sI), pico[1] * (a * cI + z * sI), z * cI - a * sI])), q = at(0, 0);
  blob(c, capsula(at(2, .2), at(4.7, 2), .85 * s, .55 * s), '#e8e2d4');
  const asa = [at(-2, 1.5), at(-4.4, 1.7), at(-4.6, -.6), at(-2.2, -1.2)]; linea(c, asa, '#4a3426', 1.1 * s, 4); linea(c, asa, '#c9b99a', .6 * s, 4);
  blob(c, capsula(at(0, -.4), at(0, .2), 2.7 * s, 2.5 * s), '#e8e2d4'); blob(c, capsula(at(-.9, 2.3), at(.9, 2.3), .5 * s, .5 * s), '#c9b99a'); blob(c, capsula(at(0, 3.1), at(0, 3.2), .5 * s, .5 * s), '#c9b99a');
}
/* (las herramientas de los quehaceres. El azadón y el hacha: el mango de una mano —la de atrás— a la otra y más allá, con el hierro en la
   punta; el martillo, la plancha, la regadera, el tejido y la pipa, en una mano) */
const HIERRO = '#8b9095', PALO = '#9a6a3c';
// LAS FORMAS: cada cosa que se toma tiene UN solo dibujo y UNAS solas medidas, esté en su lugar, en el suelo, en la mesa o en una
// mano. q(a, b, z) da un punto del mundo desde uno de la cosa: quien la dibuja sólo dice dónde está y cómo está girada, nunca
// su tamaño. Para una cosa nueva: su dibujo aquí, y las dos maneras de verla —objeto y suelta— lo llaman. (testigo.ver: lo usa
// revisar_formas.js, que mira que nadie las estire)
const testigo = { ver: null }, forma = (cosa, q) => { if (COSAS.n) q = pegada(cosa, q); testigo.ver?.(cosa, q, COSAS.quien); return q; };
/* UNA SOLA COSA: la que estaba en la mesa, en el suelo o colgada es la misma que queda en la mano, y la misma que queda después donde se
   la deja. Cada cosa, al dibujarse, anota dónde está y cómo está puesta. Cuando aparece en una mano, se busca de dónde salió —su lugar, o la
   mano de quien la da—: en ese instante está exactamente ahí, con su misma inclinación; se pega a esa mano, y mientras la levanta se acomoda a como
   se lleva. Cuando aparece en un lugar, al revés: viene de la mano que la tenía, y se asienta. Nadie tiene que avisar nada: basta con que
   quien dibuja el cuadro diga la hora (cuadro), y quien dibuja lo que hay en una mano, de quién es (enMano). Sin eso —el taller—, cada
   cosa se ve sin más donde se la pone */
const COSAS = { n: 0, t: 0, quien: null, manos: new Set(), puestas: new Map(), tomas: 0, asienta: -9 }, ACOMODA = .5, ASIENTA = .25, ALCANCE_COSA = 16;
const cuadro = t => { const C = COSAS; if (t < C.t - .5) { C.manos.clear(); C.puestas.clear(); } C.n++; C.t = t; for (const s of C.manos) if (s.n < C.n - 2) C.manos.delete(s); if (C.puestas.size > 600) for (const [k, p] of C.puestas) if (p.n < C.n - 200) C.puestas.delete(k); };
const enMano = (cu, l, h, modo, f) => { const a = COSAS.quien; COSAS.quien = { cu, l, h, modo, i: 0 }; try { return f(); } finally { COSAS.quien = a; } };
const marcoDe = q => { const o = q(0, 0, 0); return { o, e: [res(q(1, 0, 0), o), res(q(0, 1, 0), o), res(q(0, 0, 1), o)] }; }, enMarco = (F, p) => sum(F.o, sum(por(F.e[0], p[0]), sum(por(F.e[1], p[1]), por(F.e[2], p[2]))));
const girar = (v, e, a) => { const C = Math.cos(a), S = Math.sin(a), x = cruz(e, v), d = punto(e, v) * (1 - C); return [0, 1, 2].map(i => v[i] * C + x[i] * S + e[i] * d); };
// (de cómo estaba —A— a cómo va —F—, en las medidas de la cosa: cuánto se corre y cuánto gira, alrededor de g: donde está la mano)
function desvio(F, A, g){
  const [x, y, z] = F.e, N = [cruz(y, z), cruz(z, x), cruz(x, y)], det = punto(x, N[0]), loc = v => N.map(n => punto(v, n) / det), a = unit(loc(A.e[0])), b0 = loc(A.e[1]), b = unit(res(b0, por(a, punto(a, b0)))), R = [a, b, cruz(a, b)];
  const tr = R[0][0] + R[1][1] + R[2][2], ang = Math.acos(Math.max(-1, Math.min(1, (tr - 1) / 2))); let eje = [R[1][2] - R[2][1], R[2][0] - R[0][2], R[0][1] - R[1][0]];
  if (largo(eje) < 1e-3) { const i = [0, 1, 2].sort((p, q) => R[q][q] - R[p][p])[0]; eje = [0, 1, 2].map(j => R[i][j] + (i === j ? 1 : 0)); }
  return { g, eje: unit(eje), ang, corre: res(loc(res(enMarco(A, g), F.o)), g) }; }
const desviada = (q, D, k) => (a, b, z) => q(...sum(girar(res([a, b, z || 0], D.g), D.eje, D.ang * k), sum(D.g, por(D.corre, k))));
const queda = (t0, dura) => { const u = Math.max(0, Math.min(1, (COSAS.t - t0) / dura)); return 1 - u * u * (3 - 2 * u); };   // (de 1 —como estaba— a 0 —como va—)
function pegada(cosa, q){
  const C = COSAS, F = marcoDe(q), Q = C.quien; if (Math.abs(punto(F.e[0], cruz(F.e[1], F.e[2]))) < .2) return q;
  if (Q) { const cu = Q.cu, k = cosa + Q.l + Q.i++; if (!cu) return q; const st = cu.cosas ||= {}; let s = st[k];
    if (s?.n !== C.n) { let de = null; const [x, y, z] = F.e, N = [cruz(y, z), cruz(z, x), cruz(x, y)], v = res(Q.h, F.o), g = N.map(n => punto(v, n) / punto(x, N[0]));
      if (s && s.n >= C.n - 1 && C.manos.has(s)) { if (s.modo !== Q.modo) de = s.F; }   // (la toma de otra manera: del hombro a las dos manos)
      else { let mejor = ALCANCE_COSA, cual = null; const mira = (A, que) => { const d = largo(res(enMarco(A, g), Q.h)); if (d < mejor) { mejor = d; de = A; cual = que; } };
        for (const [id, p] of C.puestas) if (p.cosa === cosa) mira(p.F, id); for (const o of C.manos) if (o.cosa === cosa && o.n >= C.n - 1 && (o.cu !== cu || LARGO_UTIL[cosa])) mira(o.F, null);
        if (cual) { C.puestas.delete(cual); C.tomas++; } s = st[k] = { cosa, cu }; }
      if (de) { s.D = desvio(F, de, g); s.t0 = C.t; } s.n = C.n; s.modo = Q.modo; C.manos.add(s); }
    const f = s.D ? queda(s.t0, ACOMODA) : 0; if (f > 0) q = desviada(q, s.D, f); else s.D = null; s.F = marcoDe(q); return q; }
  const k = cosa + F.o.map(v => Math.round(v)); let p = C.puestas.get(k);
  if (!p) { C.puestas.set(k, p = { cosa, t0: C.t }); let mejor = ALCANCE_COSA, de = null; for (const o of C.manos) if (o.cosa === cosa && o.n >= C.n - 1 && o.puesta !== C.n) { const d = largo(res(o.F.o, F.o)); if (d < mejor) { mejor = d; de = o; } }
    if (de) { de.puesta = C.n; p.D = desvio(F, de.F, [0, 0, 0]); } }   // (cada mano deja una sola)
  p.n = C.n; const f = p.D ? queda(p.t0, ASIENTA) : 0; if (f > 0) { q = desviada(q, p.D, f); C.asienta = C.t; } else p.D = null; p.F = marcoDe(q); return q; }
const asentando = () => COSAS.t - COSAS.asienta < .1, tomas = () => COSAS.tomas;   // (para quien guarda dibujos hechos —hojas.js—: lo que se está asentando no se guarda)
const LARGO_UTIL = { escoba: 42, hacha: 24, azada: 29, horqueta: 34 }, AGARRE = { escoba: 17, azada: 17, horqueta: 17, hacha: 10.5 };   // (AGARRE: a qué altura del palo lo toma una mano)
function botella(c, q, P, s){ q = forma('botella', q); blob(c, capsula(P(q(0, 0, 1.7)), P(q(0, 0, 9.3)), 1.7 * s, 1.7 * s), '#6e1a26'); blob(c, capsula(P(q(0, 0, 9.3)), P(q(0, 0, 12.7)), .75 * s, .7 * s), '#6e1a26');
  blob(c, capsula(P(q(0, 0, 3.6)), P(q(0, 0, 7.1)), 1.15 * s, 1.15 * s), '#e9d9b0'); linea(c, [P(q(.9, 0, 2.5)), P(q(.9, 0, 8.7))], 'rgba(255,235,235,.45)', .8, 3); }   // (la etiqueta, y un brillo)
// (el libro cerrado: a, del lomo —−A— al canto de las hojas; b, de abajo arriba de la tapa; k, el grueso. Abierto, sus dos hojas miden lo mismo)
const TOMO = { A: 2.5, B: 3.7, K: .8 };
function libroCerrado(c, q, P){ q = forma('libro', q); const { A, B, K } = TOMO, o = q(0, 0, 0), eje = (...v) => res(q(...v), o), ea = eje(1, 0, 0), eb = eje(0, 1, 0), ek = eje(0, 0, 1);
  blob(c, recta(envoltura([-A, A].flatMap(a => [-B, B].flatMap(b => [-K, K].map(k => P(q(a, b, k))))))), '#7a3a3a');   // (la caja entera; y encima, las caras que miran a la cámara)
  const cara = (n, pts, col) => { if (punto(n, E.VISTA) > .05) { blob(c, recta(pts.map(p => P(q(...p)))), col, false); return true; } };
  for (const g of [-1, 1]) { if (cara(por(ek, g), [[-A, -B, K * g], [A, -B, K * g], [A, B, K * g], [-A, B, K * g]], '#8a4444')) { blob(c, recta([[-A, -B, K * g], [-A + .8, -B, K * g], [-A + .8, B, K * g], [-A, B, K * g]].map(p => P(q(...p)))), '#5e2a2a', false); if (g > 0) linea(c, [P(q(-.6, B * .45, K)), P(q(1.7, B * .45, K))], 'rgba(230,200,120,.8)', .8, 3); }
    cara(por(eb, g), [[-A + .5, B * g, -K + .2], [A - .2, B * g, -K + .2], [A - .2, B * g, K - .2], [-A + .5, B * g, K - .2]], '#eee6d0'); }
  cara(ea, [[A, -B + .3, -K + .2], [A, B - .3, -K + .2], [A, B - .3, K - .2], [A, -B + .3, K - .2]], '#eee6d0'); cara(por(ea, -1), [[-A, -B, -K], [-A, B, -K], [-A, B, K], [-A, -B, K]], '#5e2a2a'); }
// (el martillo: a, a lo largo del mango desde donde se lo toma; b, a lo largo del hierro)
function martillo(c, q, P, s){ q = forma('martillo', q); linea(c, [P(q(-1.6, 0, 0)), P(q(5.2, 0, 0))], PALO, 1.9, 5); blob(c, capsula(P(q(5.2, -1.6, 0)), P(q(5.2, 2, 0)), .8 * s, .95 * s), HIERRO); }
// (la cesta, con su asa; con huevos o vacía: la base en z = 0, el asa a 6.5)
function cesta(c, q, P, s, huevos){ q = forma('cesta', q); const an = (z, R) => Array.from({ length: 16 }, (_, k) => P(q(Math.cos(k / 8 * Math.PI) * R, Math.sin(k / 8 * Math.PI) * R * .78, z))), asa = [-1, 1].map(g => [[3.9 * g, 0, 4.5], [3.3 * g, 0, 5.8], [1.6 * g, 0, 6.5], [0, 0, 6.6]].map(p => P(q(...p))));
  blob(c, envoltura([...an(4.7, 4), ...an(0, 3)]), '#c4945a'); blob(c, an(4.7, 4), '#8f6638');
  if (huevos) for (const [a, b] of [[-1.5, 1], [1.4, 1], [0, -.2], [-1.9, -1], [1.8, -1.1]].sort((u, v) => E.hondura(q(...u, 0)) - E.hondura(q(...v, 0)))) { const e = P(q(a, b, 4.9)); ell(c, e[0], e[1], 1.15 * s, .95 * s, a > 1 ? '#e9c9a4' : '#fbf3e4', true); }
  for (const l of asa) { linea(c, l, '#5d3c1e', 1.5, 4); linea(c, l, '#c4945a', .8, 4); } }
function plato(c, cen, P0, comida){ const q = forma('plato', (a, b, z) => sum(cen, [a, b, z])), P = v => P0(q(...res(v, cen))); blob(c, anillo(cen, PLANA, 3.6, 3.6, 16).map(P), '#f7f4ec'); if (comida) blob(c, anillo(cen, PLANA, 2.3, 2.3, 12).map(P), '#d9b77a', false); else linea(c, anillo(cen, PLANA, 2.4, 2.4, 12).map(P).concat([P(sum(cen, [2.4, 0, 0]))]), 'rgba(150,170,190,.7)', .7, 3); }
// (un palo entre las dos manos —l, la de atrás; la otra, la de adelante—: la punta queda a «sale» de la de adelante, o donde alcance el palo —que mide
// siempre lo mismo—; la escoba, apoyada en el suelo. d: de la punta hacia arriba; x: hacia donde corta, o de través)
const SALE = { azada: 17, hacha: 14, horqueta: 20 };
function enDosManos(c, k, r, l, P, heno){ const a = r.mano[l], b = r.mano[1 - l], u = res(b, a), lu = largo(u) || 1, d = por(u, 1 / lu), L = LARGO_UTIL[k]; let pie, x;
  if (k === 'escoba') { if (d[2] > -.15) return enUnaMano(c, k, r, l, P); pie = sum(a, por(d, Math.min(a[2] / -d[2], L - 1))); }
  else pie = sum(b, por(d, Math.min(SALE[k], L - 1.5 - lu)));
  if (k === 'escoba' || k === 'horqueta') x = unit(cruz(d, [0, 0, 1])); else { const f = ap(r.R0, [0, 1, 0]), kd = punto(f, d); x = unit(sum([f[0], f[1], f[2] - .55], por(d, -(kd - .55 * d[2])))); }   // (x: adelante y abajo, de través al mango)
  util(c, k, pie, por(d, -1), x, P, heno); }
// (en una mano, al caminar: parado, como un bastón. Con la mano más abajo que su agarre —lo está dejando en el suelo, o lo levanta—, se va acostando: la
// punta apoyada, el palo hacia el otro lado; en el suelo queda tendido como lo pinta «tirada»)
const enUnaMano = (c, k, r, l, P) => { const h = r.mano[l], f = ap(r.R0, [0, 1, 0]), e = ap(r.R0, [1, 0, 0]), G = AGARRE[k], z = Math.max(0, Math.min(.96, (h[2] - .5) / G)), w = Math.max(0, Math.min(1, (z - .5) / .45)), u = unit(sum(por([f[0], f[1], 0], w + .42 * (1 - w)), por([e[0], e[1], 0], -.906 * (1 - w)))), d = sum(por(u, Math.sqrt(1 - z * z)), [0, 0, z]), x0 = k === 'hacha' ? f : e;
  util(c, k, sum(h, por(d, -G)), d, unit(res(x0, por(d, punto(x0, d)))), P); };
const HERRAMIENTA = {
  martillo(c, r, l, P, s){ const h = r.mano[l], f = ap(r.R0, [0, 1, 0]), at = unit(sum(por(f, .8), [0, 0, .55])), n = unit(sum(por(f, .55), [0, 0, -.8])); const w = cruz(at, n); martillo(c, (a, b, z) => sum(h, sum(sum(por(at, a), por(n, b)), por(w, z))), P, s); },
  plancha(c, r, l, P, s){ const h = r.mano[l], R = E.v.Rz(r.rumbo), z = h[2] - 3.4, q = (x, y, k) => P([h[0] + ap(R, [x, y, 0])[0], h[1] + ap(R, [x, y, 0])[1], z + k]), pie = k => [q(-1.7, -2.6, k), q(1.7, -2.6, k), q(1.7, .6, k), q(0, 3.6, k), q(-1.7, .6, k)];
    blob(c, envoltura([...pie(0), ...pie(1.5)]), '#4a4c52'); blob(c, recta(pie(1.5)), '#6a6d74', false); linea(c, [q(0, -2, 1.6), q(0, -2, 3.4), q(0, 1.4, 3.4), q(0, 1.4, 1.6)], '#5a3a24', 1.3, 4); },
  regadera(c, r, l, P, s){ const h = r.mano[l], f = ap(r.R0, [0, 1, 0]), i = (r.pose?.vuelca || 0) * RAD, C = Math.cos(i), S = Math.sin(i), at = (a, z) => sum(h, [f[0] * (a * C + z * S), f[1] * (a * C + z * S), z * C - a * S]);
    blob(c, capsula(P(at(-.6, -6)), P(at(-.4, -3)), 2.7 * s, 2.5 * s), '#7fa08a'); linea(c, [P(at(-2.4, -2)), P(at(-1, .3)), P(at(1.4, .2)), P(at(1.8, -2))], '#4f6f5a', 1.2, 4); const pico = at(7.4, -1.2); linea(c, [P(at(1.6, -5.4)), P(pico)], '#7fa08a', 1.9, 5); ell(c, ...P(pico), 1.3 * s, 1 * s, '#4f6f5a', true);
    if (i > .3) for (let k = 0; k < 7; k++) { const x = (k % 3 - 1) * 1.1, t = ((boil * .37 + k * .29) % 1), y0 = pico[2]; const e = ap(r.R0, [x * (1 + t), 1.5 + 5 * Math.sqrt(t), 0]); linea(c, [P([pico[0] + e[0], pico[1] + e[1], y0 * (1 - t)]), P([pico[0] + e[0] * 1.05, pico[1] + e[1] * 1.05, Math.max(0, y0 * (1 - t) - 2.2)])], 'rgba(120,175,215,.9)', .9, k); } },
  tejido(c, r, l, P, s){ const h = r.mano[l], ot = r.mano[1 - l], ex = ap(r.R0, [1, 0, 0]), ey = ap(r.R0, [0, 1, 0]), m = por(sum(h, ot), .5), q = (a, b, z) => P(sum(m, sum(sum(por(ex, a), por(ey, b)), [0, 0, z])));
    blob(c, [q(-2.8, .6, .6), q(2.8, .6, .6), q(3, 1.6, -4.5), q(1, 2, -6.8), q(-2.8, 1.8, -6)], '#b8565a'); for (let k = 1; k < 5; k++) linea(c, [q(-2.6, 1 + k * .15, .6 - k * 1.3), q(2.6, 1 + k * .15, .6 - k * 1.3)], 'rgba(90,25,30,.45)', .7, k);
    for (const [a, b] of [[h, ot], [ot, h]]) { const u = E.v.res(b, a), d = por(u, 1 / (largo(u) || 1)); linea(c, [P(sum(a, por(d, -2.2))), P(sum(sum(a, por(d, 5)), [0, 0, 2.2]))], '#e2d3b0', 1.1, 5); } },
  pipa(c, r, l, P, s){ const h = r.mano[l], b = sum(r.cabeza, ap(r.Rh, [0, r.m.cabeza * 1.2, -r.m.cabeza * .45])), u = E.v.res(b, h), n = largo(u) || 1, cerca = n < 6, d = cerca ? por(u, 1 / n) : unit(sum(ap(r.R0, [-.3, -.6, 0]), [0, 0, .5])), taza = sum(h, [0, 0, .4]);
    linea(c, [P(taza), P(sum(taza, por(d, 4)))], '#2e2018', 1.1, 4); blob(c, capsula(P(sum(taza, [0, 0, -.6])), P(sum(taza, [0, 0, 1.4])), .95 * s, 1.15 * s), '#6b3a20');
    for (let k = 0; k < 4; k++) { const t = (boil * .06 + k * .25) % 1, q = P(sum(taza, [Math.sin(boil * .3 + k * 2) * 1.2 * t, 0, 2.5 + 15 * t])); ell(c, q[0], q[1], (.7 + 2.2 * t) * s, (.6 + 1.7 * t) * s, `rgba(235,232,225,${(.55 * (1 - t)).toFixed(2)})`); } },
};
// LOS UTENSILIOS DE PALO, enteros (en su lugar, apoyados; o en una mano, al caminar): pie, la punta de abajo —donde está
// lo que trabaja—; d, hacia dónde sube el palo; x, de lado
function util(c, k, pie, d, x, P, heno){
  const w = unit(cruz(d, x)), q3 = forma(k, (a, e, b) => sum(sum(pie, por(x, a)), sum(por(d, b), por(w, e)))), q = (a, b, e = 0) => P(q3(a, e, b)); linea(c, [q(0, k === 'horqueta' ? 5 : 1), q(0, LARGO_UTIL[k])], PALO, 2.4, 8);
  if (k === 'escoba') { blob(c, [q(-1.2, 6), q(1.2, 6), q(3.6, 0), q(-3.6, 0)], '#d9b860'); for (const v of [-2, -.7, .7, 2]) linea(c, [q(v * .5, 5), q(v, .4)], 'rgba(150,110,40,.6)', .6, v * 9); linea(c, [q(-1.8, 4.2), q(1.8, 4.2)], '#9a3a2c', .9, 4); }
  else if (k === 'hacha') { blob(c, [q(-1.4, 2.8), q(-1.4, -.2), q(3, -.4), q(6.6, -1.9), q(6.6, 4.7), q(3, 3)], HIERRO); linea(c, [q(6.6, -1.8), q(6.6, 4.6)], '#dfe5e8', 1.3, 3); }
  else if (k === 'azada') { linea(c, [q(0, 1), q(2, 1)], HIERRO, 2, 3); blob(c, [q(1.6, 1.2, -2.4), q(1.6, 1.2, 2.4), q(7.5, 0, 3.2), q(7.5, 0, -3.2)], HIERRO); }
  else { linea(c, [q(-2.4, 5), q(2.4, 5)], '#6e6a66', 1.3, 3); for (const v of [-2.4, -.8, .8, 2.4]) linea(c, [q(v, 5), q(v, 0)], '#6e6a66', 1, v * 7);
    if (heno) { const cen = sum(q3(0, 0, 1.8), [0, 0, 1.6]); blob(c, Array.from({ length: 12 }, (_, i) => P(sum(cen, sum(por(x, Math.cos(i / 12 * TAU) * 3.4), por(d, Math.sin(i / 12 * TAU) * 2.4 + (i % 3 - 1) * .5))))), '#d9bf6a');
      for (let i = 0; i < 5; i++) linea(c, [P(sum(cen, por(x, i - 2))), P(sum(sum(cen, por(x, (i - 2) * 1.5)), [0, 0, 1.6 + (i % 2)]))], 'rgba(150,120,40,.7)', .6, i); } } }
// (el canasto de la ropa: cen, el centro de la base; la sucia, revuelta; la limpia, doblada)
function canastoRopa(c, cen, limpia, P0){ const q = forma(limpia ? 'ropa_limpia' : 'ropa_sucia', (a, b, z) => sum(cen, [a, b, z])), P = v => P0(q(...res(v, cen)));
  const an = (z, R) => anillo(sum(cen, [0, 0, z]), PLANA, R, R * .8, 16).map(P); blob(c, envoltura([...an(0, 5), ...an(6, 7)]), '#c4945a'); linea(c, [...an(3, 6), an(3, 6)[0]], 'rgba(120,80,40,.6)', .8, 3); blob(c, an(6, 6.4), '#8a6238', false);
  (limpia ? [[-2, 0, 7, 4, '#f7f3ea'], [2, .6, 7.4, 3.8, '#cfdcea'], [0, -.6, 9, 3.6, '#fbf8f0']] : [[-2.4, .6, 6.8, 3.4, '#b9a98a'], [2.2, 0, 7, 3.6, '#8f9db0'], [0, -.8, 8.2, 3.2, '#c9a08a']]).forEach(([a, b, z, R, col], i) => blob(c, anillo(sum(cen, [a, b, z]), PLANA, R, R * (limpia ? .6 : .75), limpia ? 8 : 7).map((p, k) => { const v = P(p); return limpia ? v : [v[0], v[1] - (k * 5 + i) % 3 * .8]; }), col)); }
// (una margarita: el tallo hasta en, los pétalos y el botón)
function margarita(c, pie, en, P, s, k = 1, col = '#fbf8f0', centro = '#e8b03a'){ const a = P(en), R = 1.25 * s * k; if (pie) linea(c, [P(pie), a], '#5e8a4a', .8, 4);
  for (let i = 0; i < 6; i++) { const w = i / 6 * TAU; ell(c, a[0] + Math.cos(w) * R * .72, a[1] + Math.sin(w) * R * .6, R * .5, R * .42, col, 'rgba(90,70,60,.45)'); } ell(c, a[0], a[1], R * .42, R * .36, centro); }
// (la corona de flores: un aro de hojas con flores, en cen, sobre el plano R)
function corona(c, cen, R, rx, ry, P, s, cerca){ const n = 11, pts = anillo(cen, R, rx, ry, n * 2); if (cerca) { const a = pts.filter(cerca).map(P); if (a.length > 1) linea(c, a, '#5e8a4a', 2, 3); } else linea(c, [...pts, pts[0]].map(P), '#5e8a4a', 1.8, 3);
  pts.forEach((p, i) => { if (i % 2 || (cerca && !cerca(p))) return; const q = P(p), col = ['#f4c430', '#e98aa6', '#fbf8f0'][(i / 2) % 3]; ell(c, q[0], q[1], .95 * s, .9 * s, col, 'rgba(90,60,40,.6)'); ell(c, q[0], q[1], .34 * s, .32 * s, '#c98a2a'); }); }
// (UNA MARIPOSA: en, dónde; va, hacia dónde mira, en grados del mundo; abre, de 0 —las alas juntas arriba— a 1 —extendidas—)
const ALAS = { naranja: ['#ee9a3c', '#f7c46a'], celeste: ['#7fb0e0', '#bcd8f2'], amarilla: ['#f3d95a', '#fbefa6'], blanca: ['#fbfaf4', '#e9e6da'], rosada: ['#e58fb0', '#f6cbdb'] };
function mariposa(c, en, va, abre, color, P, s, k = 1){ const g = va * RAD, f = [Math.sin(g), Math.cos(g), 0], d = [Math.cos(g), -Math.sin(g), 0], [A, B] = ALAS[color] || ALAS.naranja, w = (1 - abre) * 82 * RAD, ls = [-1, 1].map(x => ({ x, h: E.hondura(sum(en, por(d, x))) })).sort((a, b) => a.h - b.h);
  for (const { x } of ls) { const u = sum(por(d, x * Math.cos(w)), [0, 0, Math.sin(w)]), q = (a, b) => P(sum(en, por(sum(por(u, a), por(f, b)), k)));
    blob(c, [q(.1, -.2), q(1.5, -.4), q(2.1, -1.6), q(1.2, -2.3), q(.2, -1.1)], B); blob(c, [q(.1, .1), q(1.1, 1.9), q(2.7, 2.2), q(2.7, .7), q(1.3, -.3)], A); const m = q(2, 1.4); ell(c, m[0], m[1], .3 * s * k, .28 * s * k, 'rgba(70,40,30,.6)'); }
  const q = (b, z = 0) => P(sum(en, por(sum(por(f, b), [0, 0, z]), k))); linea(c, [q(-1.4), q(1.1)], '#3a2c24', 1.1, 2); linea(c, [q(1.1), q(2, .9)], '#3a2c24', .5, 5); }
// (el maletín de cuero, gastado en las puntas: q, dónde se lo toma; cuelga derecho, a lo largo de quien lo lleva)
function maletin(c, q, R0, P, s, V, suelto){
  const ex = ap(R0, [1, 0, 0]), ey = ap(R0, [0, 1, 0]), L = (x, y, z) => P(sum(q, sum(sum(por(ex, x), por(ey, y)), [0, 0, z]))), cara = (x, k = 1, d = 0) => { const o = []; for (const [a, b, g0] of [[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]]) for (let i = 0; i <= 3; i++) { const g = (g0 + i * 30) * RAD; o.push(L(x, a * (3.9 * k - .9) + Math.cos(g) * (.9 - d), -4.9 + b * (2.95 * k - .9) + Math.sin(g) * (.9 - d))); } return o; };
  const canto = Math.abs(punto(ex, V)), sx = punto(ex, V) > 0 ? 1 : -1; if (suelto) { const p = L(0, 0, -7.9); ell(c, p[0] + .5 * s, p[1], 4.2 * s, 1.7 * s, 'rgba(30,40,20,.2)'); }
  const CU = '#713a2f', OR = '#c58a44', asa = [[-1.9, -2.1], [-1.75, -.7], [-.9, .1], [.9, .1], [1.75, -.7], [1.9, -2.1]].map(([y, z]) => L(0, y, z));
  c.lineCap = 'round'; c.lineJoin = 'round'; for (const [col, w] of [[INK, 1.0], ['#5d3027', .68]]) { c.beginPath(); suave(c, asa); c.strokeStyle = col; c.lineWidth = w * s; c.stroke(); }
  blob(c, deTela([...cara(-1.25), ...cara(1.25)]), '#5f2f27'); if (canto < .12 && s > 2.4) linea(c, [L(0, 3.9 * punto(ey, V), -2.2), L(0, 3.9 * punto(ey, V), -7.5)], OR, .6, 3);
  if (canto > .12) blob(c, cara(sx * 1.27), CU);
  if (s > 2.4 && canto > .12) { linea(c, [...cara(sx * 1.28, .91), cara(sx * 1.28, .91)[0]], OR, .7, 7); for (const [y, z] of [[-1.9, -2.05], [1.9, -2.05]]) { const p = L(0, y, z); ell(c, p[0], p[1], .42 * s, .36 * s, '#d9a441', true); }
    for (const [y, z, a, b] of [[.2, -5.2, .7, .9], [.9, -5.5, .5, .7], [-3.2, -7.3, .8, .2], [2.6, -7.35, .7, .15]]) linea(c, [L(sx * 1.29, y, z), L(sx * 1.29, y + a, z + b)], OR, .6, y * 3); }
  const b = recta([[-.75, -1.75], [.75, -1.75], [.75, -2.35], [-.75, -2.35]].map(([y, z]) => L(sx * .7, y, z))); blob(c, b, '#d9a441');
}
// (cambiarse de traje: av.trajes[nombre], encima del de siempre; null: el de siempre)
function vestir(av, nombre){ const T = av.trajes?.[nombre]; av.look0 ||= av.look; av.look = T ? { ...av.look0, ...T } : av.look0; av.traje = T ? nombre : null; return av; }
const AGARRADAS = /^(vaso|taza|botella|tetera|manzana|piedrita|flores|margarita|pimpollo|diente|palito|tronco|palo_|escoba|horqueta|cuchar|lapiz|cesta|azada|hacha|martillo)/;
function objeto(c, cosa, r, l, P, s, av){
  const h = r.mano[l], arriba = (k, a = 0) => sum(h, sum(por(ap(r.R0, [0, 1, 0]), a), [0, 0, k]));
  if (cosa === 'margarita') margarita(c, arriba(-3), arriba(4.6, .4), P, s, 1.2);
  else if (cosa === 'pimpollo') { linea(c, [P(arriba(-4)), P(arriba(1.6))], '#5e8a4a', .9, 4); const q = P(arriba(2.8)); ell(c, q[0], q[1], .95 * s, 1.35 * s, '#e58fa6', true); linea(c, [[q[0] - .3 * s, q[1] + .8 * s], [q[0] + .2 * s, q[1] - .9 * s]], '#c9607e', .7, 3); }
  else if (cosa === 'diente_de_leon' || cosa === 'diente_pelado') { const p = arriba(4.4, .3), q = P(p); linea(c, [P(arriba(-2)), q], '#8aa860', .9, 4); if (cosa === 'diente_pelado') ell(c, q[0], q[1], .5 * s, .45 * s, '#c9b98a', true);
    else { ell(c, q[0], q[1], 1.7 * s, 1.6 * s, 'rgba(252,251,245,.8)', 'rgba(150,145,130,.5)'); for (let i = 0; i < 9; i++) { const w = i / 9 * TAU; linea(c, [q, [q[0] + Math.cos(w) * 1.6 * s, q[1] + Math.sin(w) * 1.5 * s]], 'rgba(150,145,130,.55)', .4, i); } } }
  else if (cosa === 'corona') { const o = r.mano[1 - l], jun = largo(res(o, h)) < 9, cen = jun ? por(sum(h, o), .5) : sum(h, ap(r.R0, [l ? -3 : 3, .6, .4])); corona(c, sum(cen, [0, 0, .8]), PLANA, 3.7, 3.3, P, s); }
  else if (cosa === 'hoja') { const f = ap(r.R0, [0, 1, 0]), x = ap(r.R0, [1, 0, 0]), q = (a, b, z = 0) => P(sum(h, sum(sum(por(x, a), por(f, b)), [0, 0, z]))); blob(c, [q(0, 0, .4), q(1.6, 1.4, 2), q(1.4, 1.8, 4), q(0, 2, 5.8), q(-1.4, 1.8, 4), q(-1.6, 1.4, 2)], '#7fae5a'); linea(c, [q(0, -.4, -.8), q(0, 1.9, 5)], '#4f7a3a', .7, 3); }
  else if (cosa === 'palito') { const f = ap(r.R0, [0, 1, 0]); linea(c, [P(sum(h, por(f, -1.5))), P(sum(h, sum(por(f, 5.5), [0, 0, 4.5])))], '#7a5632', 1.2, 5); }
  else if (cosa === 'palito_abajo') { const f = ap(r.R0, [0, 1, 0]); linea(c, [P(sum(h, sum(por(f, -1.4), [0, 0, 3.5]))), P([h[0] + f[0] * 1.2, h[1] + f[1] * 1.2, .3])], '#7a5632', 1.2, 5); }
  else if (cosa === 'papel') {   // (la hoja sobre una tablita, apenas inclinada —E.HOJA—; la mano la afirma por el borde izquierdo. Por delante se ve lo escrito; por atrás, la tabla)
    const x = ap(r.R0, [1, 0, 0]), f0 = ap(r.R0, [0, 1, 0]), lf = Math.hypot(f0[0], f0[1]) || 1, f = [f0[0] / lf, f0[1] / lf, 0], [ua, uz] = E.HOJA, nv = [-f[0] * uz, -f[1] * uz, ua], ve = punto(nv, E.VISTA) > 0;
    const q = (a, b, z = 0) => P(sum(h, sum(sum(por(x, a), [f[0] * ua * b, f[1] * ua * b, uz * b]), por(nv, z)))), hoja = (a0, b0, a1, b1, z) => recta([q(a0, b0, z), q(a1, b0, z), q(a1, b1, z), q(a0, b1, z)]);
    const papel = () => { blob(c, hoja(.7, -1.6, 8.3, 4.7, .35), '#fbf7ec'); for (let i = 0; i < 4; i++) linea(c, [q(1.7, 3.6 - i * 1.3, .4), q(i === 3 ? 4.6 : 7.3, 3.6 - i * 1.3, .4)], 'rgba(70,60,80,.55)', .5, i); };
    if (!ve) papel(); blob(c, hoja(-.1, -2.3, 9, 5.2, 0), '#b98a55'); if (ve) papel(); }
  else if (cosa === 'lapiz') { const x = ap(r.R0, [1, 0, 0]), f = ap(r.R0, [0, 1, 0]), e = sum(sum(por(x, .62), por(f, -.45)), [0, 0, .65]); linea(c, [P(sum(h, por(e, -2))), P(sum(h, por(e, 3.6)))], '#d9a23a', 1.1, 4); linea(c, [P(sum(h, por(e, -2.5))), P(sum(h, por(e, -2)))], '#3b2a2a', .8, 5); }
  if (/^cesta/.test(cosa)) { const R = E.v.Rz(r.rumbo); cesta(c, (x, y, z) => sum(h, ap(R, [x, y, z - 6.5])), P, s, cosa === 'cesta_huevos');
  } else if (cosa === 'botella') {   // (la botella de vidrio oscuro —se inclina con pose.botella, en grados, hacia pose.vuelca: servir—)
    const up = ap(r.R0, E.volcada(r.pose?.botella || 0, r.pose?.vuelca)), ex = [1, 0, 0], ey = [0, 1, 0], a = unit(Math.abs(up[0]) < .7 ? res(ex, por(up, up[0])) : cruz(ey, up)), b = cruz(up, a);
    botella(c, (x, y, z) => sum(h, sum(por(up, z - 5.1), sum(por(a, x), por(b, y)))), P, s);
  } else if (/^(vaso|taza)/.test(cosa)) { const k = cosa.replace('_vacia', ''); const f = ap(r.Rh, [0, 1, 0]), n = Math.hypot(f[0], f[1]) || 1, d = [-f[0] / n, -f[1] / n], t = (r.pose?.bebe || 0) * RAD, C = Math.cos(t), S = Math.sin(t);
    // (al beber se inclina hacia la cara —pose.bebe, en grados—, girando en la mano)
    const Pi = !t ? P : v => { const x = v[0] - h[0], y = v[1] - h[1], z = v[2] - h[2], a = x * d[0] + y * d[1], e = a * C + z * S - a; return P([v[0] + d[0] * e, v[1] + d[1] * e, h[2] + z * C - a * S]); };
    recipiente(c, k, sum(h, [0, 0, -BASE_MANO[k]]), cosa === 'taza_vacia' ? 0 : r.pose?.vaso ?? .8, Pi, s);   // (lleno hasta pose.vaso)
  } else if (cosa === 'tetera') { const hv = (r.pose?.vuelca || 0) * RAD, f = ap(r.R0, [-Math.sin(hv), Math.cos(hv), 0]), i = (r.pose?.botella || 0) / 112 * .6; tetera(c, sum(r.mano[l], [f[0] * 3.4, f[1] * 3.4, -1]), P, s, f, i); }   // (la mano, en el asa)
  else if (cosa === 'libro') {
    // (abierto entre las dos manos: la izquierda sostiene el borde, las hojas se abren en V desde el lomo hacia los ojos;
    // cuando la derecha se va hacia la izquierda, da vuelta una hoja. Lejos de la otra mano: cerrado, de canto)
    const otra = r.mano[1 - l], d = Math.hypot(otra[0] - h[0], otra[1] - h[1], otra[2] - h[2]);
    const ex = ap(r.R0, [1, 0, 0]), ey = sum(por(ap(r.R0, [0, 0, 1]), .2), por(ap(r.R0, [0, 1, 0]), .98));   // (lo alto de la hoja, hacia adelante y un poco arriba: las hojas miran a los ojos, y desde arriba se ven)
    const nr = [ex[1] * ey[2] - ex[2] * ey[1], ex[2] * ey[0] - ex[0] * ey[2], ex[0] * ey[1] - ex[1] * ey[0]];
    const nv = punto(nr, [0, 0, 1]) < 0 ? por(nr, -1) : nr, ve = punto(nv, E.VISTA) > 0;   // (nv: hacia donde miran las hojas; ve: la cámara ve las hojas, no la tapa)
    const fw = ap(r.R0, [0, 1, 0]), delante = p => punto(sum(p, por(r.pecho, -1)), fw) > 4;   // (abierto sólo con las dos manos delante, como al leer: al caminar se acercan, y no se abre)
    if (d < r.m.hombros * 1.6 && delante(h) && delante(otra)) {
      const W = 4.6, Hh = 3.3, rel = punto(sum(h, por(otra, -1)), ex), f = Math.max(0, Math.min(1, (6 - rel) / 4.4));
      const lo = sum(sum(otra, por(ex, W - .6)), por(nv, .5)), V = a => .9 * Math.abs(a) / W;   // (las hojas suben hacia los bordes)
      const q = (a, b, k = 0) => P(sum(sum(lo, por(ex, a)), sum(por(ey, b), por(nv, k + V(a)))));
      const hoja = (a0, a1, k, col, linea_ = true) => blob(c, recta([q(a0, -Hh, k), q(a1, -Hh, k), q(a1, Hh, k), q(a0, Hh, k)]), col, linea_);
      const tapa = () => { blob(c, recta([q(-W - .4, -Hh - .4, -.7), q(0, -Hh - .4, -.9), q(W + .4, -Hh - .4, -.7), q(W + .4, Hh + .4, -.7), q(0, Hh + .4, -.9), q(-W - .4, Hh + .4, -.7)]), '#7a3a3a');
        linea(c, [q(0, -Hh - .4, -.9), q(0, Hh + .4, -.9)], 'rgba(60,25,20,.8)', 1, 4); };
      tapa();
      if (ve) for (const sg of [-1, 1]) {   // (el canto de las hojas, y la hoja)
        hoja(sg * W, sg * W * 1.0, -.5, '#e9e0c8', false); hoja(0, sg * W, 0, '#fbf7ec');
        blob(c, recta([q(0, -Hh, .02), q(sg * .9, -Hh, .02), q(sg * .9, Hh, .02), q(0, Hh, .02)]), 'rgba(150,130,100,.22)', false);   // (la sombra del lomo)
        for (let k = 0; k < 6; k++) { const b = Hh * .72 - k * Hh * .27, l0 = sg * W * .16, l1 = sg * W * (k === 5 ? .55 : .86);
          linea(c, [q(l0, b, .05), q(l1, b, .05)], 'rgba(70,60,50,.45)', .55, k * 7 + sg); }
      }
      if (ve && f > .04 && f < .96) { const th = f * Math.PI, ca = Math.cos(th), sa = Math.sin(th);   // (la hoja que se da vuelta, girando sobre el lomo)
        const qa = b => P(sum(sum(lo, por(ex, W * ca)), sum(por(ey, b), por(nv, W * sa * .9 + .9 * Math.abs(ca) + .1))));
        blob(c, recta([q(0, -Hh, .1), qa(-Hh), qa(Hh), q(0, Hh, .1)]), f < .5 ? '#f6f0e0' : '#fbf7ec'); }
    } else {   // (cerrado, en una mano: la tapa, el lomo y el canto de las hojas)
      const lo = sum(h, por(ap(r.R0, [0, 0, 1]), 1.2)), ax = ap(r.R0, [0, 1, 0]); libroCerrado(c, (a, b, k) => sum(sum(lo, por(ax, a)), sum([0, 0, b], por(ex, k))), P);
    }
  }
  else if (cosa === 'manzana') { const q = P(sum(h, sum(por(ap(r.Rb[l], [l ? -1 : 1, 0, 0]), .7), sum(por(ap(r.R0, [0, 1, 0]), .7), [0, 0, .5])))), rr = 1.5 * s; ell(c, q[0], q[1], rr, rr, '#d2483c', true); linea(c, [[q[0], q[1] - rr * .8], [q[0] + rr * .3, q[1] - rr * 1.5]], '#6b4a2a', 1, 4); ell(c, q[0] + rr * .55, q[1] - rr * 1.3, rr * .45, rr * .22, '#6f9a4a'); }
  else if (cosa === 'piedrita') { const q = P(sum(h, sum(por(ap(r.Rb[l], [l ? -1 : 1, 0, 0]), .6), por(ap(r.R0, [0, 1, 0]), .5)))); ell(c, q[0], q[1], 1.15 * s, .8 * s, '#9a958c', true); ell(c, q[0] - .3 * s, q[1] - .25 * s, .4 * s, .2 * s, '#c4c0b6'); }
  else if (cosa === 'cuchara') { const d = ap(r.Rb[l], [0, 0, -1]), a = P(h), b = P(sum(h, sum(por(d, 2.6), [0, 0, .8]))); linea(c, [a, b], '#9aa3a8', 1.6, 6); ell(c, b[0], b[1], 1 * s * .7, .7 * s * .7, '#c3cacd', true); }
  else if (cosa === 'plato') plato(c, sum(h, ap(E.v.Rz(r.rumbo), [l ? -2.2 : 2.2, 0, .5])), P);
  else if (cosa === 'cucharon') {   // (la cuchara de palo: hacia donde apunta, o hacia arriba)
    const fin = r.apunta || sum(h, sum(por(ap(r.Rb[l], [0, 0, -1]), 4), [0, 0, 2])), a = P(h), b = P(fin), u = [b[0] - a[0], b[1] - a[1]], lu = Math.hypot(...u) || 1;
    linea(c, [[a[0] - u[0] / lu * 2 * K, a[1] - u[1] / lu * 2 * K], b], '#9a6a3c', 2.2, 7); ell(c, b[0], b[1], 1.1 * s * .8, .8 * s * .8, '#b48452', true);
  }
  else if (cosa === 'flores') {   // (un ramo: los tallos en la mano, las flores arriba)
    const up = sum(h, [0, 0, 4]), fl = ['#e8a33a', '#d9586a', '#f3e6f0', '#b77ad0'];
    for (let k = 0; k < 5; k++) { const e = sum(up, [Math.cos(k * 2.4) * 1.4, Math.sin(k * 2.4) * 1.4, (k % 2) * .8]); linea(c, [P(h), P(e)], '#5e8a4a', .7, k); ell(c, ...P(e), .8 * s, .8 * s, fl[k % 4], true); }
  }
  else if (cosa === 'tronco') { const d = ap(r.R0, [0, 1, 0]); tronco(c, sum(h, por(d, -1.5)), sum(h, por(d, 6.5)), P, s); }
  else if (cosa === 'vestido') {   // (el otro vestido, tomado de los hombros con las dos manos, colgando por delante: del color del que no lleva puesto)
    const T = Object.values(av.trajes || {}), L0 = av.look0 || av.look, otro = av.traje ? L0 : { ...L0, ...T[0] }, a = r.mano[0], b = r.mano[1], med = por(sum(a, b), .5), ex = unit([b[0] - a[0], b[1] - a[1], 0]), ey = ap(r.R0, [0, 1, 0]);
    const q = (x, z, y = 0) => P(sum(sum(med, por(ex, x)), sum(por(ey, .9 + y), [0, 0, z]))), ins = .45, largoV = Math.min(21, med[2] - 1.5), fal = -largoV;
    for (const sg of [-1, 1]) blob(c, recta([q(4.2 * sg, 1), q(5.6 * sg, -.6), q(6.4 * sg, -9), q(4.5 * sg, -9.2), q(3.4 * sg, -2.6)]), otro.dressD);
    blob(c, recta([q(-4.4, .8), q(-1.6, 1.4), q(-1.2, .5), q(1.2, .5), q(1.6, 1.4), q(4.4, .8), q(3.5, -7.5), q(6.8, fal, 1), q(-6.8, fal, 1), q(-3.5, -7.5)]), otro.dress);
    if (otro.delantal) blob(c, recta([q(-2.6, -7.4, .2), q(2.6, -7.4, .2), q(4.2, fal + 3, .9), q(-4.2, fal + 3, .9)]), otro.delantal.col || '#fbf7ec');
    linea(c, [q(-3.5, -7.5, .1), q(3.5, -7.5, .1)], 'rgba(50,30,25,.6)', 1, 4); for (const x of [-2.2, .3, 2.5]) linea(c, [q(x * .7, -9.4, .2), q(x * 1.5, fal + 2, .95)], 'rgba(50,30,25,.35)', .7, x * 7); }
  else if (cosa === 'tela') {   // (un pano en la falda, tomado de una punta; con su costura a medio hacer)
    const ex = ap(r.R0, [1, 0, 0]), ey = ap(r.R0, [0, 1, 0]), o = sum(h, sum(por(ex, 3), [0, 0, -.4])), q = (a, b, z = 0) => P(sum(o, sum(sum(por(ex, a), por(ey, b)), [0, 0, z])));
    blob(c, [q(-3.5, -2.6, -.6), q(4, -2.8, -1), q(4.4, 2.4, -.3), q(-3, 2.6, 0)], '#e6dcc4');
    linea(c, [q(-2, .2, .05), q(1.5, .2, .05)], 'rgba(150,60,60,.8)', .7, 3);
  }
  else if (cosa === 'aguja') {   // (la aguja entre los dedos, y el hilo hasta la tela que tiene la otra mano)
    const ot = sum(r.mano[1 - l], sum(por(ap(r.R0, [1, 0, 0]), 4.5), [0, 0, -.3])), a = P(h), b = P(ot), mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 1.2 * K];
    linea(c, [a, mid, b], 'rgba(150,60,60,.85)', .6, 4);
    const pu = P(sum(h, [0, 0, 1.6])); linea(c, [a, pu], '#b8b8c0', .9, 5);
  }
  else if (LARGO_UTIL[cosa] || cosa === 'horqueta_heno') enDosManos(c, cosa.replace('_heno', ''), r, l, P, cosa === 'horqueta_heno');
  else if (HERRAMIENTA[cosa]) HERRAMIENTA[cosa](c, r, l, P, s);
  else if (/^palo_/.test(cosa)) enUnaMano(c, cosa.slice(5), r, l, P);
  else if (cosa === 'ropa_sucia' || cosa === 'ropa_limpia') canastoRopa(c, sum(por(sum(h, r.mano[1 - l]), .5), [0, 0, -3]), cosa === 'ropa_limpia', P);
  else if (cosa === 'banquito') { const o = z => anillo(sum(h, [0, 0, z]), PLANA, 4, 4, 12).map(P); for (const [a, b] of [[-2.6, -2.6], [2.6, -2.6], [0, 3]]) linea(c, [P(sum(h, [a, b, -2])), P(sum(h, [a * 1.15, b * 1.15, -8]))], '#7a5030', 1.5, a); blob(c, envoltura([...o(-2.2), ...o(-.8)]), '#7a5030'); blob(c, o(-.8), '#c08a52'); }
  else if (cosa === 'balde_leche') {   // (lleno; con pose.vuelca, se inclina hacia adelante: colar la leche)
    const f = ap(r.R0, [0, 1, 0]), i = (r.pose?.vuelca || 0) * RAD, C = Math.cos(i), S = Math.sin(i), gi = v => { const z = v[2] - h[2], a = (v[0] - h[0]) * f[0] + (v[1] - h[1]) * f[1], e = a * C - z * S - a; return P([v[0] + f[0] * e, v[1] + f[1] * e, h[2] + z * C + a * -S]); };
    const top = anillo(sum(h, [0, 0, -2]), PLANA, 3.4, 3.4, 12).map(gi), bot = anillo(sum(h, [0, 0, -7.4]), PLANA, 2.8, 2.8, 12).map(gi); blob(c, envoltura([...top, ...bot]), '#9db3bf'); blob(c, top, '#6f828c'); blob(c, anillo(sum(h, [0, 0, -2.3]), PLANA, 3, 3, 12).map(gi), '#fbf8f0', false); }
  else if (cosa === 'balde' || cosa === 'maiz') { const top = sum(h, [0, 0, -2]), bot = sum(h, [0, 0, -7]); blob(c, envoltura([...anillo(top, E.v.Rz(0), 3.4, 3.4, 12), ...anillo(bot, E.v.Rz(0), 2.8, 2.8, 12)].map(P)), '#9db3bf');
    if (cosa === 'maiz') blob(c, anillo(sum(top, [0, 0, .3]), E.v.Rz(0), 2.9, 2.9, 12).map(P), '#f2bc2c'); }   // (el tarro del maíz, lleno)
}
// las cosas sueltas: L(a, b, z) da un punto de la cosa (a: hacia donde mira, b: a su izquierda, z: arriba del suelo)
// las piezas de una cosa grande: [punto (en la cosa) por el que se ordena, nombre de la pieza]; null si va entera
// (piezas finas: la tabla de la mesa en baldosas —TABLA: cuántas a lo largo y a lo ancho— y el cuerpo de la vaca en
// tramos a lo largo —TRAMOS—. Cada una se ordena por su centro, así lo que se cruza con la mesa o con la vaca queda
// tapado sólo por la parte que de verdad está delante; las piezas se dibujan recortando el todo —sin costuras—)
const TABLA = [4, 2], TRAMOS = [-60, -18, 0, 18, 60];
function baldosa(ob, k, ov = .5){   // (ov: cuánto se monta en la vecina —un pixel basta: que no se vea la juntura—)
  const ma = ob.ma || 24, mb = ob.mb || 12, i = k % TABLA[0], j = Math.floor(k / TABLA[0]), du = 2 * ma / TABLA[0], dv = 2 * mb / TABLA[1];
  const u0 = -ma + i * du, v0 = -mb + j * dv, e = 3;   // (las del borde, un poco más allá: el canto y el trazo)
  return [i ? u0 - ov : u0 - e, i < TABLA[0] - 1 ? u0 + du + ov : u0 + du + e, j ? v0 - ov : v0 - e, j < TABLA[1] - 1 ? v0 + dv + ov : v0 + dv + e, u0 + du / 2, v0 + dv / 2]; }
// (los árboles del bosque —k: su tamaño—: el roble, el que está en flor, el abeto)
function arbolDe(c, ob, L0, P, s, t){ const e = ob.k || 1, L = (x, y, z) => L0(x * e, y * e, z * e), S = s * e, ring = (z, r, n = 12) => Array.from({ length: n }, (_, k) => L(Math.cos(k / n * TAU) * r, Math.sin(k / n * TAU) * r, z)), vai = vaiven(t, ob.en[0]) * S;
  if (ob.tipo === 'abeto') { blob(c, envoltura([...ring(0, 3.4), ...ring(16, 2.8)].map(P)), '#6b4a2e');
    [[12, 24, 50, '#3f7048'], [32, 19, 72, '#477c50'], [53, 13.5, 96, '#51895a']].forEach(([z0, r, z1, col], i) => { const p = P(L(0, 0, z1)); blob(c, envoltura([...ring(z0, r, 14).map(P), [p[0] + vai * (i + 1) * .4, p[1]]]), col); }); return; }
  const flor = ob.tipo === 'en_flor', B = flor ? [[0, 0, 58, 20], [-15, 3, 52, 14], [15, -2, 53, 15], [-7, -8, 48, 13], [9, 7, 48, 13], [0, 2, 70, 14]] : [[0, 0, 62, 23], [-18, 3, 53, 16], [18, -2, 54, 17], [-8, -9, 48, 15], [9, 8, 48, 15], [-3, 2, 78, 16], [11, -6, 71, 13]];
  blob(c, envoltura([...ring(0, 5), ...ring(14, 3.6), ...ring(46, 3)].map(P)), flor ? '#7a5a44' : '#6f4c30'); const en = B.map(([x, y, z, r], i) => { const p = P(L(x, y, z)); return [p[0] + vai * (z / 60 - 1) + hojea(t, i, ob.en[0]) * S, p[1] + hojea(t, i + 2, ob.en[0]) * .4 * S, r * S]; }), disco = (x, y, r, col) => { c.beginPath(); c.arc(x + vai, y, r, 0, TAU); c.fillStyle = col; c.fill(); };
  for (const [x, y, r] of en) disco(x, y, r + .55 * K, INK); for (const [x, y, r] of en) disco(x, y, r, flor ? '#f3dcdf' : '#558b48'); for (const [x, y, r] of en) ell(c, x + vai - r * .22, y - r * .3, r * .52, r * .42, flor ? 'rgba(255,250,248,.7)' : 'rgba(140,190,105,.36)');
  if (flor) for (let k = 0; k < 14; k++) { const [x, y, r] = en[k % en.length], w = k * 2.4; ell(c, x + vai + Math.cos(w) * r * .62, y + Math.sin(w) * r * .55, 1.5 * S, 1.3 * S, k % 3 ? '#fffaf6' : '#e9b9c4'); } }
/* (EL MANTEL que cuelga —ob.mantel: 'cuadros', el de la cocina; 'encaje', el de las visitas—: cae por los cuatro lados con
   sus pliegues, más largo en las esquinas; arriba, el dibujo tejido, en el plano de la tabla. Se ven los lados que dan al ojo) */
const CAE = 6.4, TELA = { cuadros: ['#f6f1e6', '#e6dfd2', 'rgba(86,120,172,.3)'], encaje: ['#f8f1e2', '#e9dec9', 'rgba(150,118,90,.4)'] };
function mantel(c, ob, L, P, s, al, ma, mb){
  const [tela, lado, hilo] = TELA[ob.mantel] || TELA.cuadros, A = ma + .5, B = mb + .5, Q = [[-A, -B], [A, -B], [A, B], [-A, B]], z = al + .15, paso = 4;
  Q.forEach((u, i) => { const v = Q[(i + 1) % 4], l = Math.hypot(v[0] - u[0], v[1] - u[1]), nx = (v[1] - u[1]) / l, ny = -(v[0] - u[0]) / l, a = P(L(...u, z)), b = P(L(...v, z)), h = P(L(...u, z - CAE));
    if ((b[0] - a[0]) * (h[1] - a[1]) - (b[1] - a[1]) * (h[0] - a[0]) <= 0) return;   // (este lado no se ve)
    const n = Math.max(6, Math.round(l / 2.2)), en = (f, w) => { const o = (.35 + .55 * Math.sin(f * l * .95 + i * 2)) * w, e = Math.pow(Math.abs(2 * f - 1), 7), x = u[0] + (v[0] - u[0]) * f, y = u[1] + (v[1] - u[1]) * f; return P(L(x + nx * o, y + ny * o, z - w * (CAE + 1.7 * e + .3 * Math.sin(f * l * .95 + i * 2)))); };
    const F = Array.from({ length: n + 1 }, (_, k) => k / n), borde = w => F.map(f => en(f, w));
    blob(c, recta([...borde(0), ...borde(1).reverse()]), i % 2 ? lado : mixto(tela, lado));
    c.strokeStyle = hilo; c.lineCap = 'butt';
    const traza = L2 => { c.beginPath(); L2.forEach((p, k) => c[k ? 'lineTo' : 'moveTo'](p[0], p[1])); c.stroke(); };
    if (ob.mantel === 'cuadros') { c.lineWidth = 1.5 * s; for (const w of [.3, .78]) traza(borde(w)); const m = Math.round(l / paso); for (let k = 0; k <= m; k += 1) { const f = Math.min(1, Math.max(0, .5 + (k - m / 2) * paso / l)); if (f > 0 && f < 1) traza([en(f, 0), en(f, .5), en(f, 1)]); } }
    else { c.lineWidth = .35 * s; for (const w of [.72, .86]) traza(borde(w)); c.fillStyle = hilo; for (const f of F.slice(1, -1)) { const p = en(f, .79); c.beginPath(); c.arc(p[0], p[1], .3 * s, 0, TAU); c.fill(); } } });
  blob(c, recta(Q.flatMap((u, i) => { const v = Q[(i + 1) % 4]; return [0, .04, .96].map(f => P(L(u[0] + (v[0] - u[0]) * f, u[1] + (v[1] - u[1]) * f, z))); })), tela, false);
  const seg = (a, b) => { const p = P(L(...a, z)), q = P(L(...b, z)); c.beginPath(); c.moveTo(...p); c.lineTo(...q); c.stroke(); }; c.strokeStyle = hilo; c.lineCap = 'butt';
  if (ob.mantel === 'cuadros') { c.lineWidth = 1.5 * s; for (let a = -Math.floor(A / paso) * paso + (Math.round(2 * A / paso) % 2 ? paso / 2 : 0); a < A; a += paso) if (a > -A) seg([a, -B], [a, B]); for (let b = -Math.floor(B / paso) * paso; b < B; b += paso) if (b > -B) seg([-A, b], [A, b]); }
  else { c.lineWidth = .35 * s; for (const e of [2, 2.8]) for (const [a, b] of [[[-A + e, -B + e], [A - e, -B + e]], [[A - e, -B + e], [A - e, B - e]], [[A - e, B - e], [-A + e, B - e]], [[-A + e, B - e], [-A + e, -B + e]]]) seg(a, b); }
  c.strokeStyle = 'rgba(95,70,50,.45)'; c.lineWidth = .3 * s; for (let i = 0; i < 4; i++) seg(Q[i], Q[(i + 1) % 4]); }   // (el doblez, en el canto)
const mixto = (a, b) => '#' + [1, 3, 5].map(i => Math.round((parseInt(a.slice(i, i + 2), 16) + parseInt(b.slice(i, i + 2), 16)) / 2).toString(16).padStart(2, '0')).join('');
function piezas(ob){
  if (ob.puertas && ob.abierto > .05) return [[[0, 0, ob.alto / 2], 'cuerpo'], ...[-1, 1].map(sg => [[sg * (ob.a / 2 + 1), -ob.b / 2 - ob.a / 4, ob.alto / 2], 'hoja' + sg])];   // (el armario abierto: cada puerta, aparte)
  if (ob.cosa === 'mesa') { const al = ob.alto || 25, ma = ob.ma || 24, mb = ob.mb || 12;
    return [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([a, b], k) => [[a * (ma - 1.2), b * (mb - 1.2), al * .4], 'pata' + k])
      .concat(Array.from({ length: TABLA[0] * TABLA[1] }, (_, k) => { const q = baldosa(ob, k); return [[q[4], q[5], al], 'tabla' + k]; })); }
  if (ob.cosa === 'silla' && ob.metida) return [[[0, 0, 5], 'asiento'], [[-6, 0, 22], 'respaldo']];   // (guardada: el asiento va debajo de la mesa, y el respaldo, afuera)
  if (ob.cosa === 'vaca') return [[17, 6, 8], [17, -6, 8], [-18, 6, 8], [-18, -6, 8]].map((q, k) => [q, 'pata' + k])
    .concat(TRAMOS.slice(1).map((a1, k) => [[Math.max(-30, Math.min(28, (TRAMOS[k] + a1) / 2)), 0, 30], 'cuerpo' + k]), [[[33, 0, 33], 'cabeza'], [[-29, 0, 28], 'cola']]);
  if (ob.cosa === 'caballo') return [[14, 5, 9], [14, -5, 9], [-17, 5, 9], [-17, -5, 9]].map((q, k) => [q, 'pata' + k])
    .concat(TRAMOS.slice(1).map((a1, k) => [[Math.max(-26, Math.min(22, (TRAMOS[k] + a1) / 2)), 0, 40], 'cuerpo' + k]), [[[30, 0, 58], 'cabeza'], [[-28, 0, 34], 'cola'], [[0, 0, -25], 'sombra']]);
  if (ob.cosa === 'carrito') { const { ruedas: RB, asientos: AS, caja: [, , B] } = CARRO;   // (los tramos del banco, bajos: siempre debajo de quien se sienta)
    return [[[0, -RB, 13], 'rueda0'], [[0, RB, 13], 'rueda1'], [[-1, -B, 17], 'lado0'], [[-1, B, 17], 'lado1'], [[30, -11.5, 22], 'vara0'], [[30, 11.5, 22], 'vara1'],
      [[-1, 0, -25], 'piso'], [[-12, 0, 17], 'atras'], [[10, 0, 17], 'frente'], ...AS.map((b, k) => [[-3, b, 13], 'asiento' + k]), ...AS.map((b, k) => [[-8.5, b, 28], 'respaldo' + k])]; }
  return null;
}
// (lo grande que se parte —la tabla, el cuerpo de la vaca— se pinta una vez por cuadro en una capa aparte, y cada pieza
// pega su recorte de esa capa: así los bordes de los recortes no dejan costura —pintar capa sobre capa en el borde
// suavizado de un recorte deja una raya—. capa: la de esta cosa en este cuadro; rect: dónde cae, en la pantalla)
const CAPAS = new Map();
function caja(M, P, a0, a1, b0, b1, z0, z1){ const q = [a0, a1].flatMap(a => [b0, b1].flatMap(b => [z0, z1].map(z => P(M(a, b, z)))));
  return [Math.min(...q.map(v => v[0])) - 6, Math.min(...q.map(v => v[1])) - 6, Math.max(...q.map(v => v[0])) + 6, Math.max(...q.map(v => v[1])) + 6]; }
/* (rect: lo que ocupa la cosa entera; trozo: lo que se va a ver de ella. Lo que queda fuera de la pantalla ni se pinta ni se copia:
   de cerca, una mesa entera es mucho más grande que la pantalla, y copiarla por cada baldosa era lo más lento de la escena) */
function enCapa(c, capa, clave, rect, pintar, trozo = rect){
  if (!capa || typeof document === 'undefined') return pintar(c);
  const T = c.getTransform(), en = r => [Math.max(0, Math.floor(T.a * r[0] + T.e)), Math.max(0, Math.floor(T.d * r[1] + T.f)), Math.min(c.canvas.width, Math.ceil(T.a * r[2] + T.e) + 2), Math.min(c.canvas.height, Math.ceil(T.d * r[3] + T.f) + 2)];
  const R = en(rect), [X0, Y0] = R, w = R[2] - X0, h = R[3] - Y0, q = en(trozo), x0 = Math.max(X0, q[0]), y0 = Math.max(Y0, q[1]), tw = Math.min(R[2], q[2]) - x0, th = Math.min(R[3], q[3]) - y0; if (w <= 0 || h <= 0 || tw <= 0 || th <= 0) return;
  let e = CAPAS.get(clave); if (!e) { e = { cv: document.createElement('canvas') }; CAPAS.set(clave, e); }
  if (e.capa !== capa) { e.capa = capa; if (e.cv.width < w || e.cv.height < h) { e.cv.width = Math.max(e.cv.width, w); e.cv.height = Math.max(e.cv.height, h); }
    const g2 = e.cv.getContext('2d'); g2.setTransform(1, 0, 0, 1, 0, 0); g2.clearRect(0, 0, e.cv.width, e.cv.height); g2.setTransform(T.a, 0, 0, T.d, T.e - X0, T.f - Y0); pintar(g2); e.X0 = X0; e.Y0 = Y0; }
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(e.cv, x0 - e.X0, y0 - e.Y0, tw, th, x0, y0, tw, th); c.restore();
}
// (la profundidad de algo apoyado en una mesa —en: dónde, en el mundo; r: qué tan ancho—: después de las baldosas que
// tiene debajo, para que ninguna lo tape)
function sobreMesa(me, en, r = 4){
  const g = (me.giro || 0) * RAD, dx = en[0] - me.en[0], dy = en[1] - me.en[1], u = dx * Math.cos(g) + dy * Math.sin(g), v = -dx * Math.sin(g) + dy * Math.cos(g), al = me.alto || 25;
  const L = (a, b, z) => [me.en[0] + a * Math.cos(g) - b * Math.sin(g), me.en[1] + a * Math.sin(g) + b * Math.cos(g), z];
  let d = E.hondura(en);
  for (let k = 0; k < TABLA[0] * TABLA[1]; k++) { const [u0, u1, v0, v1, uc, vc] = baldosa(me, k); if (u + r > u0 && u - r < u1 && v + r > v0 && v - r < v1) d = Math.max(d, E.hondura(L(uc, vc, al))); }
  return d + .02;
}
// (recortar el dibujo a lo que proyecta una caja del mundo —en el marco M de la cosa—: una pieza de algo más grande)
function recortar(c, M, P, a0, a1, b0, b1, z0, z1){
  const q = envoltura([a0, a1].flatMap(a => [b0, b1].flatMap(b => [z0, z1].map(z => P(M(a, b, z))))));
  c.save(); c.beginPath(); q.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.clip();
  const X = q.map(v => v[0]), Y = q.map(v => v[1]); return [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)];   // (lo que ocupa)
}
function suelta(c, ob, L, P, s, t, V){
  if (/^(botella|vaso|taza|tetera)$/.test(ob.cosa)) return encima(c, ob.cosa, L(0, 0, 0), P, s);   // (dejada en el suelo)
  const ring = (a, b, z, rx, ry = rx, n = 14) => Array.from({ length: n }, (_, k) => L(a + Math.cos(k / n * TAU) * rx, b + Math.sin(k / n * TAU) * ry, z));
  // (un rectángulo de medias A×B, centrado en a0, b0, a la altura z —con puntos junto a las esquinas: rectas—; un bloque: de z0 a z1)
  const rq = (A, B, z, a0 = 0, b0 = 0) => { const e = [[-A, -B], [A, -B], [A, B], [-A, B]], out = []; e.forEach((u, i) => { const v = e[(i + 1) % 4]; for (const f of [0, .04, .96]) out.push(L(a0 + u[0] + (v[0] - u[0]) * f, b0 + u[1] + (v[1] - u[1]) * f, z)); }); return out; };
  const bloque = (A, B, z0, z1, a0, b0, col, tapa) => { blob(c, recta(envoltura([...rq(A, B, z0, a0, b0), ...rq(A, B, z1, a0, b0)].map(P))), col); blob(c, rq(A, B, z1, a0, b0).map(P), tapa || col); };
  const H = p => punto(p, V);   // (más grande: más cerca de la cámara)
  // ---- lo de jugar sola: el agua, los vilanos, los pétalos, las hormigas, lo que se escribe en la tierra
  if (ob.cosa === 'ondas') { const e = ob.en, f = ob.fuerza || 0, q = (R, z = 0) => ring(e[0], e[1], z, R, R * .8, 14).map(P);   // (alrededor de un pie que está en el agua)
    blob(c, q(3.6), 'rgba(134,185,207,.72)', false);
    for (let k = 0; k < 2; k++) { const u = ((ob.t * 2.4 + k * .5) % 1), a = (1 - u) * (.35 + .5 * f); const p = q(2 + 5.5 * u); c.strokeStyle = `rgba(250,253,255,${a.toFixed(2)})`; c.lineWidth = 1.1 * K; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.stroke(); }
    if (ob.salpica > .25) for (let k = 0; k < 7; k++) { const w = k * 2.4 + Math.floor(ob.t * 4), u = (ob.salpica * .8 + k * .13) % 1, p = P(L(e[0] + Math.cos(w) * 6 * u, e[1] + 2 + Math.sin(w) * 5 * u, 1 + 11 * u * (1.25 - u) * 1.6)); ell(c, p[0], p[1], .55 * s, .7 * s, '#dff0f8', 'rgba(90,130,160,.6)'); } return; }
  if (ob.cosa === 'vilanos') { for (let k = 0; k < 12; k++) { const u = Math.max(0, Math.min(1, ob.k * 1.25 - k * .02)), w = k * 2.4, p = P(L(Math.cos(w) * (1 + 9 * u) + 3 * Math.sin(u * 5 + k), 7 + 24 * u + Math.sin(w) * 4 * u, 17 + 13 * u + 3 * Math.sin(k * 3 + u * 4))), a = (1 - u * .85).toFixed(2); linea(c, [p, [p[0], p[1] + 1.8 * s]], `rgba(120,110,90,${a})`, .5, k); ell(c, p[0], p[1], .85 * s, .55 * s, `rgba(255,254,248,${a})`, `rgba(140,135,120,${a})`); } return; }
  if (ob.cosa === 'petalos') { for (let k = 0; k < 13; k++) { const u = (ob.t + k * .3819) % 1, p = P(L(-15 + (k * 7.3) % 30 + 3 * Math.sin(u * 9 + k), -7 + (k * 5.1) % 17, 50 * (1 - u))); ell(c, p[0], p[1], .9 * s, .55 * s, k % 3 ? '#fbeef2' : '#f3bfd0', 'rgba(170,120,135,.5)'); } return; }
  if (ob.cosa === 'hormigas') { for (let k = 0; k < 8; k++) { const u = (ob.t + k / 8) % 1, p = P(L(-9 + 18 * u, 1.6 * Math.sin(u * 7), .2)); ell(c, p[0], p[1], .55 * s, .3 * s, '#3a2a20'); if (k % 3 === 0) ell(c, p[0], p[1] - .5 * s, .5 * s, .3 * s, '#9cc06a'); } return; }
  if (ob.cosa === 'letras') { const T = [[0, 0, 1.2, 4, 2.4, 0], [.6, 1.6, 1.8, 1.6], [3.4, 0, 3.4, 4, 5.8, 0, 5.8, 4], [6.8, 0, 6.8, 4, 9.2, 0, 9.2, 4], [12.2, 0, 10.2, 0, 10.2, 4, 12.2, 4], [10.2, 2, 11.8, 2]];   // (ANNE, con e al final)
    for (const t of T) { const p = []; for (let i = 0; i < t.length; i += 2) p.push(P(L(t[i] - 6, t[i + 1] - 2, .1))); linea(c, p, 'rgba(110,72,40,.85)', 1.3, 3); } return; }
  if (ob.cosa === 'mariposa') return mariposa(c, L(0, 0, 0), ob.va || 0, ob.abre ?? .5, ob.color, P, s, ob.k || 1);
  // EL AGUA QUIETA: un pozón de orilla despareja (rx × ry), con su arroyo —arroyo: los puntos por donde llega— y juncos
  if (ob.cosa === 'agua') { const { rx = 46, ry = 17, arroyo = [], w0 = 6 } = ob, R = (k, d = 0) => (1 + .06 * Math.sin(k * 3 + 1) + .05 * Math.sin(k * 5)) , bor = (g, z = 0) => Array.from({ length: 34 }, (_, i) => { const w = i / 34 * TAU; return P(L(Math.cos(w) * (rx * R(w) + g), Math.sin(w) * (ry * R(w) + g * .8), z)); });
    const cinta = g => { const iz = [], de = []; arroyo.forEach((p, i) => { const a = arroyo[Math.max(0, i - 1)], b = arroyo[Math.min(arroyo.length - 1, i + 1)], n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [-(b[1] - a[1]) / n, (b[0] - a[0]) / n], h = (w0 * (.85 + .2 * Math.sin(i * 2.1))) + g; iz.push(P(L(p[0] + u[0] * h, p[1] + u[1] * h * .8, 0))); de.unshift(P(L(p[0] - u[0] * h, p[1] - u[1] * h * .8, 0))); }); return [...iz, ...de]; };
    const capa = (g, col, lin) => { if (arroyo.length) blob(c, cinta(g), col, lin); blob(c, bor(g), col, lin); };
    capa(3.4, '#c9b184', false); capa(1.6, '#a98c60', false); capa(0, '#86b9cf', false); blob(c, bor(-5), '#74abc6', false);
    if (ob.fuente) { const [fx, fy] = ob.fuente; blob(c, ring(fx, fy, 0, 10, 7).map(P), '#86b9cf', false); for (const [a, b, z] of [[-11, 3, 3.4], [-6, 8, 4.4], [2, 9.5, 5], [9, 7, 4], [12, 1, 3]]) { const q = P(L(fx + a, fy + b, z * .4)); ell(c, q[0], q[1], 4.2 * s, 3 * s, '#b9b3a6', true); } const u = (t * .7) % 1; blob(c, ring(fx, fy, 0, 2 + 6 * u, 1.4 + 4 * u).map(P), `rgba(255,255,255,${(.3 * (1 - u)).toFixed(2)})`, false); }
    for (let k = 0; k < 7; k++) { const u = (t * .1 + k * .37) % 1, a = -rx * .7 + (k * 31 % 100) / 100 * rx * 1.3 + 5 * u, b = -ry * .62 + (k * 47 % 100) / 100 * ry * 1.25; if ((a / rx) ** 2 + (b / ry) ** 2 < .62) { c.strokeStyle = `rgba(255,255,255,${(.6 * Math.sin(Math.PI * u)).toFixed(2)})`; c.lineWidth = 1.1 * K; c.beginPath(); const p = P(L(a, b, 0)), q = P(L(a + 8, b, 0)); c.moveTo(...p); c.quadraticCurveTo((p[0] + q[0]) / 2, p[1] - 1.4 * K, ...q); c.stroke(); } }
    arroyo.forEach((p, i) => { if (!i) return; const o = arroyo[i - 1], u = (t * .5 + i * .3) % 1, e = P(L(o[0] + (p[0] - o[0]) * (1 - u), o[1] + (p[1] - o[1]) * (1 - u), 0)); ell(c, e[0], e[1], 2.2 * s, .5 * s, `rgba(255,255,255,${(.55 * Math.sin(Math.PI * u)).toFixed(2)})`); });
    for (const [a, b] of [[-.55, .35], [.6, -.1], [.2, .5]]) { const p = P(L(a * rx, b * ry, 0)); ell(c, p[0], p[1], 3.2 * s, 1.9 * s, '#7fae5a', true); } margarita(c, null, L(.6 * rx, -.1 * ry, 1.2), P, s, 1.5, '#fbeef2'); return; }
  if (ob.cosa === 'arbusto') { for (const [a, b, z, r] of [[-7, 1, 6, 7], [7, 2, 6, 7.5], [0, 4, 9, 8.5], [1, -4, 5.5, 7]]) { const q = P(L(a, b, z)); ell(c, q[0], q[1], (r + .5) * s, (r * .88 + .5) * s, '#3f6b38'); }
    for (const [a, b, z, r] of [[-7, 1, 6, 7], [7, 2, 6, 7.5], [0, 4, 9, 8.5], [1, -4, 5.5, 7]]) { const q = P(L(a, b, z)); ell(c, q[0], q[1], r * s, r * .88 * s, '#6d9f55'); ell(c, q[0] - r * .2 * s, q[1] - r * .25 * s, r * .5 * s, r * .36 * s, 'rgba(165,205,125,.45)'); } return; }
  if (ob.cosa === 'letrero') { blob(c, capsula(P(L(0, 0, 0)), P(L(0, 0, 32)), 1.4 * s, 1.2 * s), '#7e5836'); const q = P(L(0, 0, 30)), w = 23 * s, h = 7.5 * s; blob(c, recta([[q[0] - w, q[1] - h], [q[0] + w, q[1] - h], [q[0] + w, q[1] + h], [q[0] - w, q[1] + h]]), '#e6cfa0');   // (la tabla, siempre de cara: que se lea)
    c.fillStyle = '#4a2e1c'; c.font = `${5.6 * s}px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; ob.texto.forEach((l, i) => c.fillText(l, q[0], q[1] + (i - (ob.texto.length - 1) / 2) * 6.2 * s)); return; }
  // (lo del lago: el banco de tablas, el bote del Sr. Barry —los remos adentro— y los patos)
  if (ob.cosa === 'banco') { const tab = (x0, x1, y0, y1, z, col) => blob(c, [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]].map(q => P(L(...q))), col); for (const x of [-14, 14]) for (const y of [-3.4, 3.4]) blob(c, capsula(P(L(x, y, 0)), P(L(x, y, 11)), 1 * s, 1 * s), '#7e5836'); for (const x of [-14, 14]) blob(c, capsula(P(L(x, 4, 11)), P(L(x, 5.5, 23)), 1 * s, .9 * s), '#7e5836'); for (const y of [-4.6, -1.4, 1.8]) tab(-17, 17, y, y + 2.8, 11.5, '#a8814f'); for (const z of [16, 21]) blob(c, capsula(P(L(-17, 5.2, z)), P(L(17, 5.2, z)), 1.5 * s, 1.5 * s), '#b08a58'); return; }
  if (ob.cosa === 'bote') { const b = .5 * Math.sin(t * 1.1), N = 18, bor = (k, z, l = 1) => Array.from({ length: N * 2 }, (_, i) => { const u = i < N ? i / (N - 1) : 1 - (i - N) / (N - 1), y = (i < N ? 1 : -1) * 9 * Math.sin(Math.PI * Math.min(1, u * .82 + .18)) ** .7; return P(L((-25 + 51 * u) * l, y * k, z + b + 2.2 * (u - .5) ** 2 * 4 * (z > 3 ? 1 : 0))); });
    if (!ob.seco) blob(c, ring(0, 0, 0, 30, 12, 24).map(P), 'rgba(30,60,85,.2)', false); blob(c, envoltura([...bor(.66, 0, .9), ...bor(1, 9)]), '#8fa9a0'); blob(c, bor(1, 9), '#e9dfc8'); blob(c, bor(.84, 8.4, .93), '#a8814f'); blob(c, bor(.62, 3.5, .84), '#8a6238', false);
    for (const x of ob.sin || [-12, 9]) { const w = 8.6; blob(c, [[x - 2.6, -w * .9, 7.4], [x + 2.6, -w * .9, 7.4], [x + 2.6, w * .9, 7.4], [x - 2.6, w * .9, 7.4]].map(q => P(L(q[0], q[1], q[2] + b))), '#c9a878'); }
    if (!ob.remando) for (const y of [-3.5, 3.5]) { blob(c, capsula(P(L(-19, y, 9 + b)), P(L(16, y, 9.6 + b)), .7 * s, .7 * s), '#d9bd8c'); ell(c, ...P(L(19, y, 9.8 + b)), 3.4 * s, 1.3 * s, '#d9bd8c', true); } return; }
  if (ob.cosa === 'pato') { const k = ob.cria ? .5 : 1, b = .25 * Math.sin(t * 2.2 + (ob.n || 0)), V = (x, y, z) => P(L(x * k, y * k, z * k + b)), cu = ob.cria ? '#f4d774' : ob.n ? '#b08a62' : '#d8d2c6', ca = ob.cria ? '#f7df8c' : ob.n ? '#9c7752' : '#3f7a5c'; for (const u of [0, .5]) { const w = (t * .5 + u) % 1, q = ring(-3 * k, 0, 0, (5 + 7 * w) * k, (3 + 5 * w) * k).map(P); c.strokeStyle = `rgba(255,255,255,${(.5 * (1 - w)).toFixed(2)})`; c.lineWidth = .8 * K; c.beginPath(); q.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.stroke(); }
    const cab = () => { ell(c, ...V(6.5, 0, 8.4), 2.7 * k * s, 2.5 * k * s, ca, true); blob(c, capsula(V(8.3, 0, 8), V(10.8, 0, 7.6), .9 * k * s, .6 * k * s), '#e59a3c'); ell(c, ...V(7.4, E.hondura(L(0, 1, 0)) > E.hondura(L(0, -1, 0)) ? 1.6 : -1.6, 9), .45 * k * s, .5 * k * s, '#2a1d14', false); }, atras = E.hondura(L(6, 0, 0)) < E.hondura(L(0, 0, 0)); if (atras) cab();
    blob(c, capsula(V(4.8, 0, 3.4), V(6.2, 0, 7), 2 * k * s, 1.6 * k * s), ca); blob(c, envoltura([...ring(0, 0, 1.2, 7 * k, 4.2 * k).map(q => P([q[0], q[1], q[2] * k + b])), ...ring(-.6 * k, 0, 4.6 * k, 5.4 * k, 3.2 * k).map(P), V(-9, 0, 6)]), cu); ell(c, ...V(-1.5, 0, 4.6), 4 * k * s, 1.9 * k * s, ob.cria ? '#eccb5e' : ob.n ? '#96714d' : '#b9b1a2', false); if (!atras) cab(); return; }
  if (ob.cosa === 'juncos') { for (let k = 0; k < 9; k++) { const a = (k * 37 % 16) - 8, b = (k * 23 % 7) - 3, z = 9 + (k * 13 % 7), m = 1.2 * Math.sin(t * 1.3 + k); linea(c, [P(L(a, b, 0)), P(L(a + m * .4, b, z * .6)), P(L(a + m, b, z))], k % 2 ? '#6d9a4c' : '#86ad5a', 1.4, k); if (k % 3 === 0) blob(c, capsula(P(L(a + m, b, z - .5)), P(L(a + m, b, z + 2.4)), .75 * s, .7 * s), '#7a4e2c'); } return; }
  // (un manchón de flores del campo: margaritas, botones de oro, campanitas)
  if (ob.cosa === 'flores_del_campo') { const n = ob.n || 17, m = []; for (let k = 0; k < n; k++) { const w = k * 2.4, R = Math.sqrt(k / n) * (ob.r || 17); m.push([Math.cos(w) * R, Math.sin(w) * R * .62, 4 + (k * 7 % 5), k]); } m.sort((a, b) => E.hondura(L(a[0], a[1], 0)) - E.hondura(L(b[0], b[1], 0)));
    for (const [a, b, z, k] of m) { const v = .7 * Math.sin(t * 1.4 + a * .2); linea(c, [P(L(a - 1.4, b, 0)), P(L(a - 1.8 + v * .4, b, z * .6))], '#7da45a', 1, k); const pie = L(a, b, 0), en = L(a + v, b, z); if (k % 3 === 0) margarita(c, pie, en, P, s, 1.05); else if (k % 3 === 1) margarita(c, pie, en, P, s, .9, '#f4cf45', '#d99a2a'); else { linea(c, [P(pie), P(en)], '#5e8a4a', .8, k); ell(c, ...P(en), 1 * s, 1.2 * s, ['#b38ad8', '#e58fb0'][k % 2], true); } } return; }
  if (ob.cosa === 'balde') {
    const al = 6, top = ring(0, 0, al, 3.4), bot = ring(0, 0, 0, 2.8);
    blob(c, envoltura([...top, ...bot].map(P)), '#9db3bf'); blob(c, top.map(P), '#6f828c');
    const ll = Math.max(0, Math.min(1, ob.lleno ?? 0)); if (ll > .03) blob(c, ring(0, 0, .6 + (al - 1) * ll, 2.8 + .55 * ll).map(P), ob.maiz ? '#f2bc2c' : '#fbf8f0', false);
    linea(c, [L(-3.4, 0, al), L(-2, 0, al + 3), L(0, 0, al + 3.8), L(2, 0, al + 3), L(3.4, 0, al)].map(P), 'rgba(80,90,100,.8)', .7, 3);
  } else if (ob.cosa === 'maiz') {   // (el saco del maíz, abierto; y delante, su balde —si no lo lleva nadie: con—)
    blob(c, envoltura([...ring(4, 4, 0, 4.6), ...ring(4, 4, 5, 5.4), ...ring(4, 4, 11, 4)].map(P)), '#d8be8c'); blob(c, ring(4, 4, 11, 4).map(P), '#c4a56c'); blob(c, ring(4, 4, 11.2, 3).map(P), '#f2bc2c', false);
    if (ob.con !== false) suelta(c, { cosa: 'balde', lleno: .95, maiz: true }, (u, v, z) => L(u - 3.4, v - 3, z), P, s, t, V);
  } else if (ob.cosa === 'baldes' || ob.cosa === 'leche') {   // (los dos, juntos: colgados del clavo, o en el suelo; con leche, llenos)
    for (const a of (H(L(-4.4, 0, 0)) < H(L(4.4, 0, 0)) ? [-4.4, 4.4] : [4.4, -4.4])) suelta(c, { cosa: 'balde', lleno: ob.cosa === 'leche' ? .95 : 0 }, (u, v, z) => L(u + a, v, z), P, s, t, V);
  } else if (ob.cosa === 'gallina') {   // (pica: de 0 a 1, la cabeza en el suelo; anda: la vuelta de las patas; gallo: con la cola y la cresta grandes)
    const col = ob.gallo ? '#8a3f24' : ob.blanca ? '#f6f1e6' : '#c0713c', os = ob.gallo ? '#2a4a3a' : ob.blanca ? '#e4dccb' : '#a45c2e', pk = ob.pica || 0, an = ob.anda == null ? 0 : ob.anda * TAU, k = ob.gallo ? 1.15 : 1, R = (a, b, z, rx, ry) => ring(a * k, b * k, z * k, rx * k, ry * k, 10), Q = (a, b, z) => P(L(a * k, b * k, z * k)), H = p => punto(p, V), lado = H(L(0, 1, 0)) > H(L(0, 0, 0)) ? 1 : -1, sal = ob.anda == null ? 0 : Math.abs(Math.sin(an)) * .5;
    ell(c, ...P(L(.6, .4, 0)), 5.4 * k * s, 5.4 * k * s * Math.abs(Math.sin(E.camara.alto * RAD)), 'rgba(30,40,20,.22)');
    for (const b of [-1, 1]) { const u = ob.anda == null ? 0 : Math.sin(an + (b > 0 ? Math.PI : 0)) * 1.8; linea(c, [Q(-.2, b * 1.3, 4), Q(u, b * 1.3, .2), Q(u + 1.6, b * 1.3, 0)], '#d8962f', 1, 3 + b); }
    const cola = () => blob(c, ob.gallo ? [Q(-3, 0, 6.5), Q(-6, 0, 13.5), Q(-9.6, 0, 12.6), Q(-10.6, 0, 7.6), Q(-7.4, 0, 8), Q(-4, 0, 4.6)] : [Q(-3, .8, 8.6), Q(-7.6, .8, 11.4), Q(-7.8, -.8, 9), Q(-4, -.8, 5.4)], os);
    const cabeza = () => { const a = 4.4 + pk * 2.4, z = 12.4 - pk * 9.6 + sal; blob(c, envoltura([...R(2.6, 0, 7.4, 1.9, 1.9), ...R(a - .4, 0, z - .6, 1.4, 1.4)].map(P)), col); ell(c, ...Q(a, 0, z + 2.1), 1.3 * k * s, (ob.gallo ? 1.7 : 1.1) * k * s, '#cf3a30', true);
      ell(c, ...Q(a, 0, z), 2 * k * s, 1.9 * k * s, col, true); blob(c, [Q(a + 1.7, 0, z + .7), Q(a + 4, 0, z - .2 - pk), Q(a + 1.7, 0, z - .7)], '#e0a040'); ell(c, ...Q(a + 1.7, 0, z - 1.6), .7 * k * s, 1 * k * s, '#cf3a30');
      if (H(L(1, lado, 0)) > H(L(0, 0, 0)) - .2) ell(c, ...Q(a + .7, lado * 1.4, z + .5), .5 * k * s, .5 * k * s, '#1a1a1a'); };
    const cuerpo = () => { blob(c, envoltura([...R(0, 0, 3.4 + sal, 2.6, 1.8), ...R(-.4, 0, 6 + sal, 5, 3.1), ...R(-.6, 0, 8.6 + sal, 3.8, 2.3)].map(P)), col); blob(c, [Q(1.8, lado * 3, 7.8 + sal), Q(-1, lado * 3.2, 8.4 + sal), Q(-4.4, lado * 2.6, 6.8 + sal), Q(-1, lado * 3.2, 4.6 + sal)], os); };
    for (const f of H(L(1, 0, 0)) > H(L(0, 0, 0)) ? [cola, cuerpo, cabeza] : [cabeza, cuerpo, cola]) f();
  } else if (ob.cosa === 'grano') { ell(c, ...P(L(0, 0, .2)), 1.05 * s, .8 * s, '#8a5a14'); ell(c, ...P(L(0, 0, .3)), .75 * s, .55 * s, '#ffcf3a');
  } else if (ob.cosa === 'arbol') {   // (un manzano: el tronco, la copa y las manzanas)
    if (ob.tipo && ob.tipo !== 'manzano') return arbolDe(c, ob, L, P, s, t);
    blob(c, envoltura([...ring(0, 0, 0, 4.6), ...ring(0, 0, 14, 3.2), ...ring(1, 0, 46, 2.8)].map(P)), '#7a5434'); for (const a of [-1, 1]) linea(c, [L(a * 1.4, -3, 4), L(a * 1.1, -2.6, 20), L(a, -2.4, 36)].map(P), 'rgba(70,45,25,.55)', .8, 5 + a);
    c.save(); const B = [[0, 0, 62, 21], [-16, 3, 54, 15], [16, -2, 55, 16], [-8, -9, 50, 14], [9, 8, 50, 14], [-2, 2, 74, 15], [10, -8, 68, 12]], vai = vaiven(t, ob.en[0]) * s, en = B.map(([x, y, z, R], i) => { const p = P(L(x, y, z)); return [p[0] + vai * (z / 60 - 1) + hojea(t, i, ob.en[0]) * s, p[1] + hojea(t, i + 2, ob.en[0]) * .4 * s, R * s]; });
    for (const [x, y, R] of en) { c.beginPath(); c.arc(x + vai, y, R + .55 * K, 0, TAU); c.fillStyle = INK; c.fill(); } for (const [x, y, R] of en) { c.beginPath(); c.arc(x + vai, y, R, 0, TAU); c.fillStyle = '#5f9a4c'; c.fill(); }
    for (const [x, y, R] of en) ell(c, x + vai - R * .22, y - R * .3, R * .52, R * .42, 'rgba(150,200,110,.38)');
    for (const [x, y, z] of [[-15, -9, 50], [2, -16, 57], [14, -12, 52], [-5, -12, 70], [18, -8, 62], [-2, -13, 49]]) { const q = P(L(x, y, z)); ell(c, q[0] + vai, q[1], 1.5 * s, 1.5 * s, '#d2483c', true); } c.restore();
  } else if (LARGO_UTIL[ob.cosa] && ob.tirada) {   // (dejado en el suelo, tendido)
    util(c, ob.cosa, L(-AGARRE[ob.cosa], 0, 1), unit(res(L(1, 0, 0), L(0, 0, 0))), unit(res(L(0, -1, 0), L(0, 0, 0))), P);   // (en el medio, por donde se lo toma)
  } else if (LARGO_UTIL[ob.cosa]) {   // (apoyado: en b, hacia la pared o el poste)
    const o = L(0, 0, 0), res = (u, v) => sum(u, por(v, -1)); util(c, ob.cosa, o, unit(res(L(ob.ladea ?? 1.5, ob.apoya ?? 5, 30), o)), unit(res(L(1, 0, 0), o)), P);
  } else if (ob.cosa === 'regadera') HERRAMIENTA.regadera(c, { mano: [L(0, 0, 8.7)], R0: [Math.cos(.6), Math.sin(.6), 0, -Math.sin(.6), Math.cos(.6), 0, 0, 0, 1], pose: {} }, 0, P, s);
  else if (ob.cosa === 'martillo') martillo(c, (a, b, z) => L(a - 1.8, b, 1 + z), P, s);
  else if (ob.cosa === 'ropa_sucia' || ob.cosa === 'ropa_limpia') canastoRopa(c, L(0, 0, 0), ob.cosa === 'ropa_limpia', P);
  else if (ob.cosa === 'jarra') {   // (la jarra de colar la leche, con el pano en la boca; chorro: desde dónde le cae)
    if (ob.chorro) { const q = [P(L(...ob.chorro)), P(L(ob.chorro[0] * .5, ob.chorro[1] * .4, (ob.chorro[2] + 11) / 2 + 1.5)), P(L(0, 0, 10))]; linea(c, q, 'rgba(120,110,90,.5)', 2.6 * s / 3, 4); linea(c, q, '#fdfaf2', 1.7 * s / 3, 4); }
    const j = [ring(0, 0, 0, 2.6), ring(0, 0, 4, 3.4), ring(0, 0, 9, 2.4)]; blob(c, capsula(P(L(3, 0, 7)), P(L(5, 0, 4.6)), .55 * s, .55 * s), '#d8cdb6'); blob(c, envoltura([...j[0], ...j[1]].map(P)), '#efe8d8'); blob(c, envoltura([...j[1], ...j[2]].map(P)), '#efe8d8'); blob(c, ring(0, 0, 9.3, 3).map(P), '#fbf8f0');
  } else if (ob.cosa === 'chorros') {   // (la leche: de cada pezón al balde, mientras esa mano aprieta; salpica donde cae)
    const ll = Math.max(0, Math.min(1, ob.lleno ?? 0)), [ba, bb] = ob.balde, zc = .6 + 5 * ll;
    ob.de.forEach(([a, b, z, f], k) => { if (f < .15) return;
      const fin = [ba + (a - ba) * .2, bb + (b - bb) * .2], pts = [0, .25, .5, .75, 1].map(u => L(a + (fin[0] - a) * u + .25 * Math.sin(t * 40 + u * 9 + k), b + (fin[1] - b) * u, z + (zc - z) * u * u * .6 + (zc - z) * u * .4));
      linea(c, pts.map(P), 'rgba(255,255,250,.95)', Math.max(1, .55 * s * f), k + 7);
      const q = P(L(fin[0], fin[1], zc)); ell(c, q[0], q[1], 1.1 * s * f, .45 * s * f, 'rgba(255,255,255,.9)');
      for (let j = 0; j < 3; j++) { const ph = (t * 5 + j / 3 + k * .5) % 1, an = j * 2.1 + k; ell(c, ...P(L(fin[0] + Math.cos(an) * 1.4 * ph, fin[1] + Math.sin(an) * 1.4 * ph, zc + 1.6 * Math.sin(ph * Math.PI))), .22 * s, .22 * s, 'rgba(255,255,255,.85)'); } });
  } else if (ob.cosa === 'libro') {   // (un libro cerrado, apoyado: la tapa de abajo, el canto de las hojas, la tapa de arriba)
    libroCerrado(c, (a, b, k) => L(b, -a, k + TOMO.K), P);
  } else if (ob.cosa === 'estufa') {   // (la estufa de hierro, con la olla encima y el fuego por la puerta)
    const al = ob.alto || 18, ca = [[-8, -5], [8, -5], [8, 5], [-8, 5]];
    blob(c, recta(envoltura(ca.flatMap(([a, b]) => [L(b, a, 0), L(b, a, al)]).map(P))), '#3d3c42');
    blob(c, recta(ca.map(([a, b]) => P(L(b, a, al)))), '#5d5c64');
    for (const [a, b] of ca) { const pa = P(L(b, a, 0)), pb = P(L(b, a, al)); linea(c, [pa, pb], 'rgba(150,150,160,.5)', 1, a + b); }
    const pf = [L(-5, -4, al * .25), L(-5, 4, al * .25), L(-5, 4, al * .6), L(-5, -4, al * .6)];   // (la puerta, del lado de quien cocina: a = -5)
    const ab = ob.abierta || 0, av = ob.aviva || 0, fl = 130 + 40 * Math.sin(t * 7);
    if (ab > .05) {   // (abierta: el hueco con las llamas, y la puerta girada en su bisagra, b = -4)
      blob(c, pf.map(P), '#1c1416');
      for (let k = -2; k <= 2; k++) { const h = al * (.1 + .07 * (1 + av) + .03 * Math.sin(t * 9 + k * 2)); blob(c, [L(-5.05, k * 1.5 - 1, al * .27), L(-5.05, k * 1.5 + 1, al * .27), L(-5.05, k * 1.5 + .3 * Math.sin(t * 6 + k), al * .27 + h)].map(P), `rgba(245,${fl + k * 8},40,.9)`, false); }
      const f = ab * 100 * RAD, pu = (w, z) => L(-5 - Math.sin(f) * w, -4 + Math.cos(f) * w, z);
      blob(c, [pu(0, al * .25), pu(8, al * .25), pu(8, al * .6), pu(0, al * .6)].map(P), '#2a292e');
    } else {
      blob(c, pf.map(P), '#2a292e');
      const g = 1 + .5 * av; blob(c, [L(-5.05, -2.6, al * .3), L(-5.05, 2.6, al * .3), L(-5.05, 2.6, al * (.3 + .2 * g)), L(-5.05, -2.6, al * (.3 + .2 * g))].map(P), `rgba(240,${fl + 30 * av},50,.85)`, false);
    }
    if (ob.respaldo) bloque(.8, 8, al, al + 9, 4.2, 0, '#35343a', '#4a4950');   // (atrás, el respaldo con el calientaplatos)
    if (ob.tubo) blob(c, capsula(P(L(3.2, 4, al)), P(L(3.2, 4, ob.tubo)), 1.4 * s, 1.4 * s), '#2f2e33');   // (el tubo, hasta el cielo)
    const z0 = al, o0 = ring(0, 0, z0, 4.4), o1 = ring(0, 0, z0 + 5, 4.6);
    blob(c, envoltura([...o0, ...o1].map(P)), '#6d6f75'); blob(c, o1.map(P), '#4a4b50'); blob(c, ring(0, 0, z0 + 4, 3.9).map(P), '#c98a4c', false);
    for (const k of [-1.5, 1.2]) { const ph = t * 1.3 + k; linea(c, [0, 1, 2, 3].map(i => L(k * .8, Math.sin(ph * 3 + i) * .8, z0 + 7 + i * 2.2 + (ph % 1) * 2)).map(P), 'rgba(255,255,255,.55)', 1, k * 5); }
  } else if (ob.cosa === 'mesa') {   // (la mesa de la cocina: la tabla, con su mantel, y cuatro patas; si tiene, el plato servido)
    const al = ob.alto || 25, ma = ob.ma || 24, mb = ob.mb || 12, madera = '#a8794a', H = p => punto(p, V);
    const PATAS = [[-1, 1], [1, 1], [-1, -1], [1, -1]], pt = ob.parte;
    for (const [a, b] of PATAS.filter((u, k) => !pt || pt === 'pata' + k).sort((u, v) => H(L(u[0] * ma, u[1] * mb, 0)) - H(L(v[0] * ma, v[1] * mb, 0))))
      blob(c, capsula(P(L(a * (ma - 1.2), b * (mb - 1.2), 0)), P(L(a * (ma - 1.2), b * (mb - 1.2), al)), .9 * s, .9 * s), '#8a6038');
    if (pt && !pt.startsWith('tabla')) return;
    const todo = () => {
    const tab = (z, e = 0) => { const A = ma + e, B = mb + e, q = [[-A, -B], [A, -B], [A, B], [-A, B]], out = [];   // (con puntos junto a las esquinas: que queden rectas)
      q.forEach((u, i) => { const v = q[(i + 1) % 4]; for (const f of [0, .04, .96]) out.push(L(u[0] + (v[0] - u[0]) * f, u[1] + (v[1] - u[1]) * f, z)); }); return out; };
    blob(c, recta(envoltura([...tab(al - 1.4), ...tab(al)].map(P))), madera); blob(c, tab(al).map(P), '#b98a58');
    if (ob.mantel) mantel(c, ob, L, P, s, al, ma, mb); else blob(c, tab(al + .05, -1.5).map(P), '#efe6d6', false);   // (el mantel; sin uno que cuelgue, una carpeta)
    if (ob.masa) { const [a, b, f] = ob.masa, cen = L(a, b, al + .7); blob(c, Array.from({ length: 14 }, (_, k) => P(sum(cen, [Math.cos(k / 14 * TAU) * 3.6 * f, Math.sin(k / 14 * TAU) * 3 / Math.sqrt(f), Math.max(0, Math.sin(k / 14 * TAU)) * .6]))), '#f0d9a8');
      for (let k = 0; k < 6; k++) ell(c, ...P(L(a + Math.cos(k * 2.1) * 6, b + Math.sin(k * 3.3) * 4, al + .1)), .5 * s, .4 * s, 'rgba(255,255,255,.8)'); }   // (la harina)
    for (const pl of ob.platos || []) suelta(c, { cosa: 'plato', en: pl }, L, P, s, t, V);
    if (!pt) for (const [a, b, cosa, n, pico] of ob.cosas || []) encima(c, cosa, L(a, b, al + .1), P, s, n, pico);   // (lo que quedó en la mesa: la botella, el vaso, la tetera; por piezas, va aparte: mueble())
    if (ob.plato) { const [a, b] = ob.plato, cen = L(a, b, al + .2), ani = (R, n) => Array.from({ length: n }, (_, k) => sum(cen, [Math.cos(k / n * TAU) * R, Math.sin(k / n * TAU) * R, 0]));
      blob(c, ani(3.6, 16).map(P), '#f7f4ec'); blob(c, ani(2.3, 12).map(P), '#d9b77a', false); }
    };
    if (!pt) todo();
    else { const [u0, u1, v0, v1] = baldosa(ob, +pt.slice(5), 1.2 / s), c0 = c, tr = recortar(c0, L, P, u0, u1, v0, v1, al - (ob.mantel ? CAE + 3 : 2.2), al + (ob.masa ? 1.8 : .5));   // (una baldosa: su recorte de la tabla entera)
      enCapa(c0, ob.capa, 'mesa', caja(L, P, -ma - 4, ma + 4, -mb - 4, mb + 4, al - (ob.mantel ? CAE + 4 : 3), al + 8), g2 => { c = g2; todo(); c = c0; }, tr); c0.restore(); }
  } else if (ob.cosa === 'plato') { plato(c, L(...ob.en), P, true);
  } else if (ob.cosa === 'muneca') {   // (la muñeca de trapo de Minnie May: el vestido azul, las trenzas de lana)
    const a = (ob.ladeo || 0) * Math.PI / 180, M = (u, v) => P(L(-v * Math.sin(a) + u * Math.cos(a), 0, v * Math.cos(a) + u * Math.sin(a)));
    for (const l of [-1, 1]) { blob(c, capsula(M(l * .5, -1.6), M(l * .7, -3.3), .42 * s, .36 * s), '#f0d9bd'); blob(c, capsula(M(l * .8, 1), M(l * 1.9, -.3), .4 * s, .34 * s), '#f0d9bd'); }
    blob(c, [M(-.7, 1.5), M(.7, 1.5), M(1.6, -1.9), M(-1.6, -1.9)], '#7f9fc4'); ell(c, ...M(0, 2.6), 1.35 * s, 1.35 * s, '#f6e0c6', true); for (const l of [-1, 1]) blob(c, capsula(M(l * 1.1, 3), M(l * 1.6, 1.2), .42 * s, .3 * s), '#b0662e'); blob(c, capsula(M(-1, 3.4), M(1, 3.4), .6 * s, .6 * s), '#b0662e');
    for (const l of [-1, 1]) ell(c, ...M(l * .45, 2.6), .17 * s, .17 * s, '#2a2224');
  } else if (ob.cosa === 'flores') {   // (unas matas con flores, en el suelo; o, con «florero», en un jarro)
    const z0 = ob.florero ? (ob.z || 0) + 4 : 0; if (ob.florero) blob(c, capsula(P(L(0, 0, z0 - 4)), P(L(0, 0, z0)), 1.6 * s, 1.3 * s), '#7d9cb8');
    const fl = ['#e8a33a', '#d9586a', '#f3e6f0', '#b77ad0'];
    for (let k = 0; k < 7; k++) { const a = Math.cos(k * 2.4) * (ob.florero ? 1.5 : 4), b = Math.sin(k * 2.4) * (ob.florero ? 1.2 : 3), z = z0 + 3 + (k % 3) * 1.4;
      linea(c, [P(L(a * .5, b * .5, z0)), P(L(a, b, z))], '#5e8a4a', .8, k); ell(c, ...P(L(a, b, z)), .9 * s, .9 * s, fl[k % 4], true); }
  } else if (ob.cosa === 'fregadero') {   // (el mueble del fregadero: la batea con agua, y al lado, la loza ya lavada)
    const al = ob.alto || 24, A = 12, B = 5.5, q = (z, a = A, b = B) => { const e = [[-a, -b], [a, -b], [a, b], [-a, b]], out = []; e.forEach((u, i) => { const v = e[(i + 1) % 4]; for (const f of [0, .04, .96]) out.push(L(u[0] + (v[0] - u[0]) * f, u[1] + (v[1] - u[1]) * f, z)); }); return out; };
    blob(c, recta(envoltura([...q(0), ...q(al)].map(P))), '#8a8f96'); blob(c, q(al).map(P), '#c9ced4');
    blob(c, q(al + .05, 6, 3.6).map(e => P(sum(e, [-3, 0, 0]))), '#6f8796', false); blob(c, q(al + .1, 5, 2.8).map(e => P(sum(e, [-3, 0, 0]))), '#a9c4d2', false);   // (la batea, con agua)
    if (ob.bomba) { const a = -A + 2, b = -1.5;   // (la bomba de agua: la columna, el pico sobre la batea y la manivela)
      blob(c, capsula(P(L(a, b, al)), P(L(a, b, al + 15)), 1.4 * s, 1.2 * s), '#4e6e68'); blob(c, capsula(P(L(a, b, al + 11)), P(L(a + 4, b, al + 10)), .7 * s, .6 * s), '#4e6e68');
      linea(c, [P(L(a, b, al + 15)), P(L(a - 5, b, al + 19.5))], '#2e3e3a', 1.4, 5); ell(c, ...P(L(a, b, al + 15.5)), 1.5 * s, 1 * s, '#5f807a', true); }
    for (let k = 0; k < 3; k++) { const cen = L(7 + k * 1.3, 0, al + 3.4); blob(c, Array.from({ length: 12 }, (_, i) => P(sum(cen, [0, Math.cos(i / 12 * TAU) * 3.2, Math.sin(i / 12 * TAU) * 3.2]))), '#f7f4ec'); }   // (los platos lavados, parados)
  } else if (ob.cosa === 'mantequera') {   // (la mantequera de palo: un barril angosto, con sus zunchos, la tapa y el palo)
    const al = ob.alto || 17, pa = ob.palo ?? 6, ri = (z, R) => Array.from({ length: 14 }, (_, k) => L(Math.cos(k / 14 * TAU) * R, Math.sin(k / 14 * TAU) * R, z));
    blob(c, envoltura([...ri(0, 4.2), ...ri(al, 3.3)].map(P)), '#b88a56');
    for (const z of [3, al - 3]) linea(c, ri(z, 4.2 - .9 * z / al).concat([ri(z, 4.2 - .9 * z / al)[0]]).map(P), '#6e5a44', 1.1, z);
    blob(c, ri(al, 3.4).map(P), '#9a7048');
    linea(c, [P(L(0, 0, al - 1)), P(L(0, 0, al + 4 + pa))], '#8a6038', 1.6, 6);
  } else if (ob.cosa === 'pesebre') {   // (el pesebre de tablas, con el heno que tiene; si «cae», las briznas que van cayendo)
    const A = 13, B = 3.6, al = 9, e = [[-A, -B], [A, -B], [A, B], [-A, B]], q = (z, k = 1) => { const out = []; e.forEach((u, i) => { const v = e[(i + 1) % 4]; for (const f of [0, .04, .96]) out.push(L((u[0] + (v[0] - u[0]) * f) * k, (u[1] + (v[1] - u[1]) * f) * k, z)); }); return out; };
    for (const a of [-A + 1, A - 1]) for (const b of [-B + .6, B - .6]) blob(c, capsula(P(L(a, b, 0)), P(L(a, b, al - 2)), .8 * s, .8 * s), '#7a5232');
    blob(c, recta(envoltura([...q(al - 5), ...q(al)].map(P))), '#9a6e44'); blob(c, q(al, .9).map(P), '#5a3e28');
    const ll = ob.lleno ?? .6; if (ll > .02) blob(c, q(al - 1 + 2 * ll, .85).map(P), '#d9bf6a', false);
    if (ob.cae != null) for (let k = 0; k < 7; k++) { const a = (k - 3) * 2.2, z = al + 14 * (1 - ob.cae) + (k % 3) * 1.5, b = Math.sin(k * 1.7) * 2; linea(c, [P(L(a, b, z)), P(L(a + 1.2, b + .4, z + .8))], '#c9a84a', .8, k); }
  } else if (ob.cosa === 'tocon') {   // (el tronco de partir la leña, con el leño encima: entero o ya partido en dos; y los que ya partió, al lado)
    const cil = (a, b, z0, z1, R, col, tapa) => { const an = z => Array.from({ length: 14 }, (_, k) => P(L(a + Math.cos(k / 14 * TAU) * R, b + Math.sin(k / 14 * TAU) * R, z))); blob(c, envoltura([...an(z0), ...an(z1)]), col); blob(c, an(z1), tapa); };
    cil(0, 0, 0, 8, 6, '#7a5434', '#d1a873'); const ab = ob.abre || 0; if (!ab) cil(0, 0, 8.2, 16.5, 2.6, '#8a5f3a', '#dcb884'); else for (const l of [-1, 1]) tronco(c, L(-3, l * (2 + 7 * ab), 8.4 - 7 * ab), L(3.5, l * (2.6 + 8 * ab), 9 - 7.4 * ab), P, s);
    for (let k = 0; k < 4; k++) tronco(c, L(-4 + (k % 2), 12 + (k % 3) * 2.4, 1.2 + (k > 2 ? 2 : 0)), L(4 + (k % 2), 12.4 + (k % 3) * 2.4, 1.2 + (k > 2 ? 2 : 0)), P, s);
  } else if (ob.cosa === 'tina') {   // (la tina de lavar: de tablas, con agua y espuma, y la tabla de fregar apoyada)
    const an = (z, R) => Array.from({ length: 20 }, (_, k) => P(L(Math.cos(k / 20 * TAU) * R, Math.sin(k / 20 * TAU) * R, z))); blob(c, envoltura([...an(0, 9), ...an(9, 11)]), '#a87a4c'); linea(c, [...an(3, 9.6), an(3, 9.6)[0]].slice(0, 21), 'rgba(80,60,45,.6)', 1, 3);
    blob(c, an(9, 11), '#8a6238'); blob(c, an(8.4, 9.8), '#a9cfdd', false); blob(c, [L(3, -4, 6), L(3, 4, 6), L(9.5, 4, 17), L(9.5, -4, 17)].map(P), '#d8c49a'); for (let k = 1; k < 6; k++) linea(c, [P(L(3 + k * 1.08, -3.2, 6 + k * 1.83)), P(L(3 + k * 1.08, 3.2, 6 + k * 1.83))], 'rgba(110,85,50,.6)', .8, k);
    for (let k = 0; k < 9; k++) { const q = P(L(-5 + (k * 3.7 % 9) - 2, -6 + (k * 5.3 % 12), 8.8)); ell(c, q[0], q[1], (1 + k % 3 * .4) * s, (.7 + k % 2 * .3) * s, 'rgba(255,255,255,.9)'); }
  } else if (ob.cosa === 'cerca') {   // (un tramo de cerca de tablas: a lo largo de a)
    const A = ob.a || 45, n = Math.round(A / 15); for (const z of [9, 17]) blob(c, [L(-A - 2, 0, z), L(A + 2, 0, z + .4), L(A + 2, 0, z + 3.4), L(-A - 2, 0, z + 3)].map(P), z > 10 ? '#a87c50' : '#9a6e44');
    for (let k = -n; k <= n; k++) blob(c, capsula(P(L(k * A / n, 0, 0)), P(L(k * A / n, 0, 22)), 1.5 * s, 1.3 * s), '#7e5836');
  } else if (ob.cosa === 'cantero') {   // (un cantero de la huerta: la tierra y tres hileras de repollitos)
    const A = 22, B = 13; blob(c, Array.from({ length: 24 }, (_, k) => { const a = k / 24 * TAU, f = v => Math.sign(v) * Math.pow(Math.abs(v), .45); return P(L(f(Math.cos(a)) * A, f(Math.sin(a)) * B, .3)); }), '#8a6242');
    const m = []; for (let i = -2; i <= 2; i++) for (let j = -1; j <= 1; j++) m.push([i * 8, j * 8]); m.sort((u, v) => E.hondura(L(...u, 0)) - E.hondura(L(...v, 0)));
    for (const [a, b] of m) for (const [x, y, z, r] of [[-1.8, 0, 1.6, 2.1], [1.8, 0, 1.6, 2.1], [0, -1.2, 2.2, 2.2], [0, 0, 3.4, 1.7]]) { const q = P(L(a + x, b + y, z)); ell(c, q[0], q[1], r * s, r * .8 * s, z > 3 ? '#9cc06a' : '#6f9e4c'); }
  } else if (ob.cosa === 'heno') {   // (un montón de heno en el suelo)
    const cen = L(0, 0, 0); blob(c, Array.from({ length: 16 }, (_, k) => { const a = k / 16 * TAU; return P(sum(cen, [Math.cos(a) * 6, Math.sin(a) * 4.5, Math.max(0, Math.sin(a)) * 6 + 1.2])); }), '#d9bf6a');
    for (let k = 0; k < 8; k++) linea(c, [P(L(Math.cos(k) * 4, Math.sin(k * 2) * 3, 2 + k % 3)), P(L(Math.cos(k) * 5.5, Math.sin(k * 2) * 3.4, 3.5 + k % 3))], 'rgba(150,120,40,.7)', .6, k);
  } else if (ob.cosa === 'cama') {   // (la cama: patas, el colchón con la sábana, y la cabecera del lado de la cabeza —cabeza: +1 o −1, hacia b—)
    const A = 12, B = (ob.largo || 50) / 2, al = ob.alto || 14, hc = ob.cabeza || -1, e = [[-A, -B], [A, -B], [A, B], [-A, B]];
    const q = (z, k = 1) => { const out = []; e.forEach((u, i) => { const v = e[(i + 1) % 4]; for (const f of [0, .04, .96]) out.push(L((u[0] + (v[0] - u[0]) * f) * k, (u[1] + (v[1] - u[1]) * f) * k, z)); }); return out; };
    for (const a of [-A + 1.2, A - 1.2]) for (const b of [-B + 1.2, B - 1.2]) blob(c, capsula(P(L(a, b, 0)), P(L(a, b, al - 4)), .9 * s, .9 * s), '#7a5232');
    blob(c, recta(envoltura([...q(al - 5), ...q(al - 3)].map(P))), '#9a6e44'); blob(c, recta(envoltura([...q(al - 3, .97), ...q(al, .97)].map(P))), '#efe6d6'); blob(c, q(al, .97).map(P), '#f7f3ea');
    if (ob.colcha) {   // (la colcha de cuadros: de los pies hasta cerca de la almohada; cae por los lados)
      const [osc, cla] = Array.isArray(ob.colcha) ? ob.colcha : ['#2f2b2b', '#f1ece2'], z = al + .35, b0 = -hc * B, b1 = hc * (B - 11), na = 4, nb = 7;
      for (const sg of [-1, 1]) blob(c, [L(sg * A, b0, z), L(sg * A, b1, z), L(sg * (A + .6), b1, z - 6), L(sg * (A + .6), b0, z - 6)].map(P), osc, true);
      blob(c, [L(-A, b0, z), L(A, b0, z), L(A, b1, z), L(-A, b1, z)].map(P), cla, true);
      for (let i = 0; i < na; i++) for (let j = 0; j < nb; j++) if ((i + j) % 2) { const a0 = -A + 2 * A * i / na, a1 = -A + 2 * A * (i + 1) / na, c0 = b0 + (b1 - b0) * j / nb, c1 = b0 + (b1 - b0) * (j + 1) / nb;
        blob(c, [L(a0, c0, z + .05), L(a1, c0, z + .05), L(a1, c1, z + .05), L(a0, c1, z + .05)].map(P), osc, false); } }
    const cb = hc * B;   // (la cabecera: dos pilares torneados y la tabla entre ellos)
    blob(c, recta([L(-A + 1, cb, al - 3), L(A - 1, cb, al - 3), L(A - 1, cb, al + 13), L(-A + 1, cb, al + 13)].map(P)), '#7a4e30');
    for (const a of [-A, A]) { blob(c, capsula(P(L(a, cb, 0)), P(L(a, cb, al + 17)), 1.1 * s, 1.1 * s), '#6a4228'); ell(c, ...P(L(a, cb, al + 17.5)), 1.4 * s, 1.4 * s, '#7a4e30', true); }
    blob(c, Array.from({ length: 16 }, (_, k) => { const g = k / 16 * TAU; return P(L(Math.cos(g) * 8, hc * (B - 6) + Math.sin(g) * 4, al + 1.4 + Math.max(0, Math.sin(g)) * 1.2)); }), '#fbf8f0');   // (la almohada)
  } else if (ob.cosa === 'frazada') {   // (la frazada de retazos: de «desde» a «hasta» en b, a la altura z, cae por los lados)
    const w = ob.ancho / 2, z = ob.z, a0 = ob.desde, a1 = ob.hasta, n = 10, arriba = [], lado = [];
    for (let k = 0; k <= n; k++) { const b = a0 + (a1 - a0) * k / n; arriba.push(L(w, b, z - (k === 0 ? 1 : 0))); lado.push(L(-w, b, z - (k === 0 ? 1 : 0))); }
    const caidaD = arriba.map(p => sum(p, [0, 0, 0])).map((p, k) => L(w + 1.5, a0 + (a1 - a0) * k / n, z - 6)), caidaI = lado.map((p, k) => L(-w - 1.5, a0 + (a1 - a0) * k / n, z - 6));
    blob(c, envoltura([...arriba, ...lado, ...caidaD, ...caidaI].map(P)), '#c46a5a');
    for (let k = 1; k < 4; k++) { const b = a0 + (a1 - a0) * k / 4; linea(c, [P(L(-w, b, z + .1)), P(L(w, b, z + .1))], 'rgba(250,235,210,.75)', .8, k); }   // (las costuras de los retazos)
    linea(c, [P(L(0, a0, z + .1)), P(L(0, a1, z + .1))], 'rgba(250,235,210,.6)', .8, 9);
  } else if (ob.cosa === 'zzz') {   // (las z que suben, cada vez más grandes y más claras)
    for (let k = 0; k < 3; k++) { const f = ((ob.t || 0) * 2 + k / 3) % 1, q = P(L(2 + 4 * f, 0, 4 + 10 * f)); c.save(); c.globalAlpha = Math.sin(f * Math.PI) * .8; c.fillStyle = '#5a6a8a'; c.font = `italic ${Math.round((2.2 + 2.5 * f) * s)}px Georgia`; c.fillText('z', q[0], q[1]); c.restore(); }
  } else if (ob.cosa === 'ventana') {   // (las cortinas de la ventana —el vidrio es del muro: casa.js lo abre ahí—: el alféizar, dos panos recogidos, la cenefa y, si tiene, la maceta con el geranio)
    /* (todo cuelga de la cara del muro —b = f: casa.js la deja en ob.cara—, apenas delante del marco, que llega a ±14,2: así calza desde cualquier ángulo.
       Lo que pasa detrás del ojo se recorta: que no desaparezca de golpe ni se proyecte al revés) */
    const f = ob.cara ?? -2, A = 14.6, z0 = 30, z1 = 64, cor = ob.cortinas || '#e6c96a', osc = 'rgba(150,110,40,.55)', TOPE = 5;
    const corte = Q => { if (!E.perspectiva()) return Q; const out = [], d = Q.map(q => E.prof(q) - TOPE); Q.forEach((p, i) => { const k = (i + 1) % Q.length; if (d[i] >= 0) out.push(p); if ((d[i] >= 0) !== (d[k] >= 0)) { const u = d[i] / (d[i] - d[k]); out.push(p.map((v, m) => v + (Q[k][m] - v) * u)); } }); return out; };
    const pano = (Q, col, borde = true) => { const q = corte(Q.map(v => L(...v))); if (q.length > 2) blob(c, recta(q.map(P)), col, borde); }, raya = (Q, col, w, sem) => { const q = Q.map(v => L(...v)); if (!E.perspectiva() || q.every(v => E.prof(v) > TOPE)) linea(c, q.map(P), col, w, sem); };
    pano([[-A - 1.4, f, z0], [A + 1.4, f, z0], [A + 1.4, f - 3, z0], [-A - 1.4, f - 3, z0]], '#ece5d4'); pano([[-A - 1.4, f - 3, z0], [A + 1.4, f - 3, z0], [A + 1.4, f - 3, z0 - 1.6], [-A - 1.4, f - 3, z0 - 1.6]], '#d8cfba');   // (el alféizar: la tabla y su canto)
    for (const sg of [-1, 1]) { const xo = sg * A, b = f - 1, zl = z0 + 13;
      pano([[xo, f, z1 + 3], [xo, b, z1 + 3], [xo, b, z0 + .4], [xo, f, z0 + .4]], cor);   // (el canto: del pano al muro)
      pano([[xo, b, z1 + 3], [sg * 4.6, b, z1 + 3], [sg * 5.4, b, z1 - 7], [sg * 7.4, b, z0 + 20], [sg * 10.4, b, zl], [sg * 9.6, b, z0 + 7], [sg * 9, b, z0 + .4], [xo, b, z0 + .4]], cor);
      for (const [u, v, w] of [[13, 13.2, 13], [10.6, 12.4, 11.6], [7.6, 11.5, 10.3]]) raya([[sg * u, b - .1, z1 + 2], [sg * v, b - .1, zl], [sg * w, b - .1, z0 + 1]], osc, .8, sg + 3);   // (los pliegues)
      pano([[xo, b - .3, zl + 1], [sg * 10.2, b - .3, zl + .8], [sg * 10.2, b - .3, zl - .8], [xo, b - .3, zl - .6]], '#c49a44'); }   // (el lazo)
    for (const sg of [-1, 1]) pano([[sg * (A + .6), f, z1 + 2], [sg * (A + .6), f - 2, z1 + 2], [sg * (A + .6), f - 2, z1 + 7], [sg * (A + .6), f, z1 + 7]], cor);
    pano([[-A - .6, f - 2, z1 + 1.6], [A + .6, f - 2, z1 + 1.6], [A + .6, f - 2, z1 + 7], [-A - .6, f - 2, z1 + 7]], cor); for (let k = -5; k <= 5; k++) raya([[k * 2.6, f - 2.1, z1 + 6.4], [k * 2.6 + .3, f - 2.1, z1 + 2.2]], osc, .7, k + 9);   // (la cenefa)
    if (ob.maceta && (!E.perspectiva() || E.prof(L(0, .4, z0)) > 8)) { const vano = corte([[-A, f, z0 - 2], [A, f, z0 - 2], [A, f, z1], [-A, f, z1]].map(v => L(...v))).map(P); c.save(); if (vano.length > 2) { c.beginPath(); vano.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.clip(); }   // (está en el hueco del muro: de costado, la pared la tapa)
      const a0 = ob.maceta === true ? 0 : ob.maceta;   // (la maceta de greda, las hojas y las flores del geranio; maceta: true o dónde, en a)
      blob(c, envoltura([...ring(a0, .4, z0 - 1, 1.7, 1.5, 10), ...ring(a0, .4, z0 + 4, 2.4, 2.1, 10)].map(P)), '#b5603a'); blob(c, ring(a0, .4, z0 + 4, 2.1, 1.8, 10).map(P), '#6a3a24', false);
      for (let k = 0; k < 7; k++) { const a = a0 + Math.cos(k * 2.3) * 3, bb = .4 + Math.sin(k * 2.3) * 1.6, z = z0 + 6 + (k % 3) * 1.6; linea(c, [P(L(a0, .4, z0 + 4)), P(L(a * .9 + a0 * .1, bb, z))], '#4f7a3e', .8, k); ell(c, ...P(L(a, bb, z)), 1.5 * s, 1 * s, k % 2 ? '#5f8f4a' : '#6f9f56', true); }
      for (let k = 0; k < 6; k++) ell(c, ...P(L(a0 + Math.cos(k * 1.9) * 1.6, .4 + Math.sin(k * 1.9) * 1, z0 + 12 + (k % 2) * 1.4)), .95 * s, .95 * s, k % 3 ? '#e0607a' : '#f08aa0', true); c.restore(); }
  } else if (ob.cosa === 'pensamiento') {   // (la nube de lo que imagina: tres burbujas que suben y, en la nube, una flor y una estrella)
    const f = ((ob.t || 0) * 1) % 1, al = .5 + .5 * Math.sin(f * Math.PI * 2);
    c.save(); c.globalAlpha = .55 + .35 * al;
    [[0, 0, 0, .8], [-1.5, 0, 3, 1.2], [-3, 0, 6.5, 1.7]].forEach(([a, b, z, R]) => { const q = P(L(a, b, z)); ell(c, q[0], q[1], R * s * .5, R * s * .5, '#fffdf6', true); });
    const n = P(L(-7, 0, 13)); for (const [dx, dy, R] of [[-3, 0, 3], [0, -1.5, 3.4], [3.2, 0, 3], [0, 1.2, 3.2]]) ell(c, n[0] + dx * s, n[1] + dy * s, R * s, R * s * .8, '#fffdf6', true);
    for (const [dx, dy, R] of [[-3, 0, 3], [0, -1.5, 3.4], [3.2, 0, 3], [0, 1.2, 3.2]]) ell(c, n[0] + dx * s, n[1] + dy * s, R * s * .97, R * s * .77, '#fffdf6');
    ell(c, n[0] - 1.6 * s, n[1], 1 * s, 1 * s, '#d9586a'); ell(c, n[0] - 1.6 * s, n[1], .4 * s, .4 * s, '#f6d860');   // (una flor)
    c.fillStyle = '#e8b83a'; c.font = `${Math.round(3.2 * s)}px Georgia`; c.fillText('✦', n[0] + .6 * s, n[1] + 1.2 * s); c.restore();
  } else if (ob.cosa === 'caja') {   // (un mueble cualquiera: una caja de a × b × alto, con su color; la tapa, de otro)
    const A = ob.a / 2, B = ob.b / 2, al = ob.alto, q = z => { const e = [[-A, -B], [A, -B], [A, B], [-A, B]], out = []; e.forEach((u, i) => { const v = e[(i + 1) % 4]; for (const f of [0, .04, .96]) out.push(L(u[0] + (v[0] - u[0]) * f, u[1] + (v[1] - u[1]) * f, z)); }); return out; };   // (con puntos junto a las esquinas: rectas)
    const hoja = ob.parte?.startsWith('hoja'); if (!hoja) { blob(c, recta(envoltura([...q(0), ...q(al)].map(P))), ob.color || '#a8794a'); blob(c, q(al).map(P), ob.tapa || ob.color || '#b98a58'); }
    // (las aristas que se ven, de arriba abajo: que se note que es una caja)
    const V0 = [[-A, -B], [A, -B], [A, B], [-A, B]], HQ = ([a, b]) => punto(L(a, b, 0), V);
    const lej = V0.reduce((m, u) => HQ(u) < HQ(m) ? u : m, V0[0]);
    if (!hoja) for (const u of V0) if (u !== lej) { const pa = P(L(u[0], u[1], 0)), pb = P(L(u[0], u[1], al)); if (pa[1] > pb[1] + 1) linea(c, [pa, pb], 'rgba(60,40,25,.55)', 1.1, u[0] + u[1]); }
    if (ob.puertas) {   // (el armario: dos puertas en el frente —b = −B, del lado contrario al muro—; abierto —ob.abierto, de 0 a 1—: adentro, las repisas con sus frascos y, en la de arriba, la botella del cordial —salvo ob.botella === false—)
      const fr = H(L(0, -B - 1, al / 2)) > H(L(0, 0, al / 2)), z0 = 3, z1 = al - 3, ab = Math.max(0, Math.min(1, +ob.abierto || 0)), th = 105 * RAD * ab, FR = ['#c98a4c', '#6f8f6a', '#d9c9a0', '#5a7a9a'];
      const boca = [L(-A + 1.4, -B - .05, z0), L(A - 1.4, -B - .05, z0), L(A - 1.4, -B - .05, z1), L(-A + 1.4, -B - .05, z1)].map(P);
      if (fr && ab > .05 && (!ob.parte || ob.parte === 'cuerpo')) { c.save(); c.beginPath(); boca.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.clip();   // (lo de adentro se ve por el hueco: mirado de lado, el costado lo tapa)
        blob(c, recta([L(-A + 1.4, -B - .05, z0), L(A - 1.4, -B - .05, z0), L(A - 1.4, -B - .05, z1), L(-A + 1.4, -B - .05, z1)].map(P)), '#3b2718', false);
        for (let k = 0; k < 4; k++) { const z = z0 + (z1 - z0) * k / 4 + .6; linea(c, [P(L(-A + 1.4, -B, z)), P(L(A - 1.4, -B, z))], '#a8794a', 1.4, k);
          for (let j = 0; j < 4; j++) { if ((j + k) % 3 === 2) continue; const a = -A + 4 + j * (2 * A - 8) / 3; if (k === 3 && j === 3) continue;
            blob(c, capsula(P(L(a, -B + 2.5, z)), P(L(a, -B + 2.5, z + 3 + (j + k) % 2 * 1.5)), (.9 + (j % 2) * .3) * s * .8, .8 * s * .8), FR[(j + k) % 4], 'rgba(60,40,25,.35)'); }
          if (k === 3 && ob.botella !== false) { const a = A - 5; blob(c, capsula(P(L(a, -B + 2.5, z)), P(L(a, -B + 2.5, z + 7.6)), 1.7 * s, 1.7 * s), '#6e1a26'); blob(c, capsula(P(L(a, -B + 2.5, z + 7.6)), P(L(a, -B + 2.5, z + 11)), .75 * s, .7 * s), '#6e1a26');
            blob(c, capsula(P(L(a, -B + 2.5, z + 1.9)), P(L(a, -B + 2.5, z + 5.4)), 1.15 * s, 1.15 * s), '#e9d9b0'); } } c.restore(); }
      for (const sg of [-1, 1]) { if (ob.parte && ob.parte !== 'hoja' + sg) continue;   // (cada puerta, de su bisagra —en la esquina— hacia el medio; abierta, gira hacia afuera)
        const hx = sg * (A - .3), dx = -sg * Math.cos(th), dy = -Math.sin(th), W = A - .5, q = [L(hx, -B - .1, z0), L(hx + dx * W, -B - .1 + dy * W, z0), L(hx + dx * W, -B - .1 + dy * W, z1), L(hx, -B - .1, z1)];
        if (!fr && ab < .05) continue;
        blob(c, recta(q.map(P)), ab > .05 ? '#6a4630' : ob.color || '#7a5236'); linea(c, [...q, q[0]].map(P), 'rgba(50,30,18,.7)', .9, sg + 3);
        const pm = L(hx + dx * W * .88, -B - .4 + dy * W * .88, al * .52); ell(c, ...P(pm), .7 * s, .7 * s, '#d9b45a', true); }
    }
    if (!ob.puertas) for (const [a, b, cosa, n, pico] of [...(ob.cosas || [])].sort((u, v) => H(L(u[0], u[1], al)) - H(L(v[0], v[1], al)))) encima(c, cosa, L(a, b, al + .1), P, s, n, pico);   // (la loza, sobre la tapa)
    if (ob.encima) blob(c, [L(-A + 1, -B + 1, al + .1), L(A * .2, -B + 1, al + .1), L(A * .2, B - 1, al + .1), L(-A + 1, B - 1, al + .1)].map(P), ob.encima, false);
  } else if (ob.cosa === 'silla') {   // (la silla de palo: cuatro patas, el asiento y el respaldo de travesaños, atrás —a = −A—; quien se sienta mira hacia +a)
    const A = 6.5, B = 6.5, as = ob.asiento || ASIENTO_SILLA, al = ob.alto || as + 21, mad = ob.color || '#5a3a26', cl = ob.tapa || '#7a5236';   // (unos 36 × 36 cm, el asiento a 32 cm: a la medida de esta gente)
    const tras = () => { for (const b of [-B + .6, B - .6]) blob(c, capsula(P(L(-A + .6, b, as)), P(L(-A + .6, b, al)), .55 * s, .5 * s), mad);
      for (const z of [as + 7, as + 12.5, al - 1]) blob(c, capsula(P(L(-A + .6, -B + .6, z)), P(L(-A + .6, B - .6, z)), .55 * s, .55 * s), mad); };
    const atrasLejos = H(L(-A, 0, 0)) < H(L(A, 0, 0));
    if (ob.parte === 'respaldo') return tras();
    if (atrasLejos && !ob.parte) tras();
    for (const [a, b] of [[-A, -B], [A, -B], [A, B], [-A, B]].sort((u, v) => H(L(u[0], u[1], 0)) - H(L(v[0], v[1], 0)))) blob(c, capsula(P(L(a * .85, b * .85, 0)), P(L(a * .85, b * .85, as)), .55 * s, .55 * s), mad);
    bloque(A, B, as - 1.2, as, 0, 0, mad, cl);
    if (!atrasLejos && !ob.parte) tras();
  } else if (/^banquito_?$/.test(ob.cosa)) {   // (el banquito de tres tablas, para alcanzar lo de arriba: cuatro patas y la tapa)
    const A = ob.a || 4.5, B = ob.b || 4.5, al = ob.alto || 9, mad = '#7a5030'; if (al < 8 && ob.cosa === 'banquito') { const q = forma('banquito', L); if (q !== L) return suelta(c, { ...ob, cosa: 'banquito_' }, q, P, s, t, V); }   // (el de ordeñar se lleva y se trae; el de la casa, sólo se arrima)
    for (const [a, b] of [[-A, -B], [A, -B], [A, B], [-A, B]].sort((u, v) => H(L(u[0], u[1], 0)) - H(L(v[0], v[1], 0)))) blob(c, capsula(P(L(a * .86, b * .86, 0)), P(L(a * .74, b * .74, al - 1)), .7 * s, .7 * s), mad);
    bloque(A, B, al - 1.4, al, 0, 0, mad, '#c08a52');
  } else if (ob.cosa === 'sofa') {   // (el sofá de cuero: la base, el cojín, el respaldo contra la pared —b = +B—, más alto en una punta, y el brazo enrollado)
    const A = (ob.largo || 46) / 2, B = 8, col = ob.color || '#6e3e2c', cl = ob.tapa || '#8a5238';
    const curva = Array.from({ length: 9 }, (_, k) => { const a = A - 2 * A * k / 8; return [a, 20 + 9 * Math.pow(1 - (a + A) / (2 * A), 1.6)]; });
    const resp = () => { blob(c, [L(-A, B - 3, 10), L(A, B - 3, 10), ...curva.map(([a, z]) => L(a, B - 3, z))].map(P), col); linea(c, curva.map(([a, z]) => P(L(a, B - 2, z + .3))), 'rgba(255,220,180,.25)', 1, 4); };
    const brazo = () => blob(c, capsula(P(L(-A + 2.5, -B + 1, 15)), P(L(-A + 2.5, B - 2, 16)), 3.6 * s, 3.6 * s), col);
    const respLejos = H(L(0, B, 0)) < H(L(0, -B, 0)), brazoLejos = H(L(-A, 0, 0)) < H(L(A, 0, 0));
    if (respLejos) resp(); if (brazoLejos) brazo();
    bloque(A, B, 0, 10, 0, 0, col, cl); bloque(A - 1.5, B - 3.5, 10, 12.5, .5, -1.5, cl, '#9a6244');
    if (!respLejos) resp(); if (!brazoLejos) brazo();
  } else if (/^(estante|espejo|cuadro|perchero)$/.test(ob.cosa) && (([p, q, u]) => (q[0] - p[0]) * (u[1] - p[1]) > (q[1] - p[1]) * (u[0] - p[0]))([[-5, 45], [5, 45], [5, 55]].map(([x, z]) => P(L(x, 3, z))))) {   // (lo colgado, visto desde detrás del muro —el de adelante, recortado—: no se ve)
  } else if (ob.cosa === 'estante') {   // (las repisas en la pared —contra el muro, hacia +b—, con frascos y botellas)
    const A = (ob.a || 30) / 2, z0 = ob.z0 ?? 44, n = ob.repisas || 3, col = ob.color || '#8a6038', FR = ['#c98a4c', '#6f8f6a', '#d9c9a0', '#9a5a4a', '#5a7a9a', '#e0d2b0'];
    const m = Math.max(2, Math.floor(2 * A / 3.4));
    for (let r = 0; r < n; r++) { const z = z0 + r * 11; bloque(A, 2, z - .9, z, 0, 1.4, col, '#a8794a');
      for (let k = 0; k < m; k++) { if ((k * 7 + r * 3) % 5 === 4) continue; const a = -A + 2 + k * (2 * A - 4) / (m - 1), h = 3 + ((k * 5 + r) % 3) * 1.3, rr = .9 + ((k + r) % 2) * .4;
        blob(c, capsula(P(L(a, 1.4, z)), P(L(a, 1.4, z + h)), rr * s * .8, rr * s * .7), FR[(k + r * 2) % FR.length], 'rgba(60,40,25,.35)'); } }
  } else if (ob.cosa === 'alfombra') {   // (la alfombra trenzada: óvalos de colores, en el suelo —debajo de todo—)
    const RA = (ob.a || 34) / 2, RB = (ob.b || 22) / 2, COLS = ob.colores || ['#7a3a2e', '#c9a46a', '#5a6a8a', '#a8644a', '#d8c08a', '#7a3a2e'], n = 6;
    for (let k = 0; k < n; k++) { const f = 1 - k / n; blob(c, ring(0, 0, .15, RA * f, RB * f, 28).map(P), COLS[k % COLS.length], k === 0); }
  } else if (ob.cosa === 'lavatorio') {   // (el lavatorio: una mesita de palo con la palangana y el jarro)
    const A = 6, B = 5, al = ob.alto || 22, mad = ob.color || '#5a3a26';
    for (const [a, b] of [[-A, -B], [A, -B], [A, B], [-A, B]].sort((u, v) => H(L(u[0], u[1], 0)) - H(L(v[0], v[1], 0)))) blob(c, capsula(P(L(a * .85, b * .85, 0)), P(L(a * .85, b * .85, al)), .55 * s, .55 * s), mad);
    bloque(A, B, al - 1.2, al, 0, 0, mad, '#7a5236');
    blob(c, envoltura([...ring(-1, 0, al, 2.6, 2.6, 14), ...ring(-1, 0, al + 3, 4.4, 4.4, 14)].map(P)), '#f3f0ea'); blob(c, ring(-1, 0, al + 3, 3.9, 3.9, 14).map(P), '#b9cdd6', false);
    blob(c, capsula(P(L(A - 1.6, B - 1.6, al)), P(L(A - 1.6, B - 1.6, al + 6.5)), 1.4 * s, 1.1 * s), '#f3f0ea');
  } else if (ob.cosa === 'cuadro') {   // (un cuadro en la pared: el marco dorado y un paisajito —el cielo, la loma y una casa—)
    const A = (ob.a || 18) / 2, z0 = ob.z0 ?? 40, h = ob.h || 14, b = 3.3, R = (x0, x1, a, e, d = 0) => [L(x0, b - d, a), L(x1, b - d, a), L(x1, b - d, e), L(x0, b - d, e)].map(P).flatMap((q, i, T) => { const v = T[(i + 1) % 4]; return [0, .04, .96].map(f => [q[0] + (v[0] - q[0]) * f, q[1] + (v[1] - q[1]) * f]); });
    linea(c, [P(L(-A * .7, b, z0 + h)), P(L(0, b, z0 + h + 6)), P(L(A * .7, b, z0 + h))], '#5a4030', .8, 2); blob(c, R(-A - 1.3, A + 1.3, z0 - 1.3, z0 + h + 1.3), '#c9a04a'); blob(c, R(-A, A, z0, z0 + h, .1), '#bcd8e0', false);
    blob(c, [[-A, 0], [-A, .42], [-A * .4, .58], [A * .2, .44], [A, .6], [A, 0]].map(([a, k]) => P(L(a, b - .15, z0 + h * k))), '#8fb46e', false); blob(c, R(-A * .1, A * .35, z0 + h * .34, z0 + h * .58, .2), '#f3e6cf', false); blob(c, [[-A * .18, .58], [A * .12, .78], [A * .43, .58]].map(([a, k]) => P(L(a, b - .25, z0 + h * k))), '#a4623f', false);
  } else if (ob.cosa === 'chimenea') {   // (la chimenea de ladrillo, contra el muro —hacia +b—: la boca con el fuego, el hogar, y la repisa con su reloj y dos velas)
    const A = (ob.a || 44) / 2, B = 6, al = 36, F = (x0, x1, a, e, d = 0) => [L(x0, -B - d, a), L(x1, -B - d, a), L(x1, -B - d, e), L(x0, -B - d, e)].map(P), fr = H(L(0, -B - 1, 10)) > H(L(0, 0, 10));
    blob(c, recta(envoltura([[-A, -B], [A, -B], [A, B], [-A, B]].flatMap(([a, b]) => [L(a, b, 0), L(a, b, al)]).map(P))), '#a8553e');
    if (fr) { c.save(); for (let k = 1; k < 9; k++) { const z = al * k / 9; linea(c, [P(L(-A, -B - .05, z)), P(L(A, -B - .05, z))], 'rgba(80,30,20,.35)', .7, k); for (let a = -A + (k % 2 ? 4 : 8); a < A; a += 8) linea(c, [P(L(a, -B - .05, z)), P(L(a, -B - .05, z - al / 9))], 'rgba(80,30,20,.3)', .6, a); } c.restore();
      const w = A * .52, boca = [L(-w, -B - .1, 0), L(w, -B - .1, 0), L(w, -B - .1, al * .46), L(w * .6, -B - .1, al * .6), L(0, -B - .1, al * .66), L(-w * .6, -B - .1, al * .6), L(-w, -B - .1, al * .46)].map(P); blob(c, boca, '#2a2224');
      for (const [b, z] of [[-.3, 1.4], [.3, 1.4], [0, 3.4]]) blob(c, capsula(P(L(-w * .62 + b * 3, -B - .2, z)), P(L(w * .62 + b * 3, -B - .2, z)), 1.3 * s, 1.3 * s), '#6a4630');
      for (const [col, k0, hh] of [['rgba(238,110,48,.95)', 1, 15], ['rgba(255,186,70,.95)', .66, 10.5], ['rgba(255,240,170,.9)', .34, 6]]) { const pts = [L(-w * .6 * k0, -B - .3, 3)]; for (let i = 0; i <= 6; i++) { const u = i / 6; pts.push(L((-.6 + 1.2 * u) * w * k0, -B - .3, 3 + hh * (i % 2 ? 1 : .55) * (.8 + .25 * Math.sin(t * 7 + i * 2.3 + k0 * 5)) * (1 - Math.abs(u - .5) * .7))); } pts.push(L(w * .6 * k0, -B - .3, 3)); blob(c, pts.map(P), col, false); } }
    bloque(A + 2, 2.5, 0, 1.5, 0, -B - 2, '#8f4a36', '#b76a50'); bloque(A + 3.5, B + 1.5, al, al + 2.4, 0, -.5, '#6e432c', '#8a5a3c');
    const zr = al + 2.4; for (const a of [-A + 4, A - 4]) { blob(c, capsula(P(L(a, 0, zr)), P(L(a, 0, zr + 7)), .8 * s, .7 * s), '#f6efdc'); ell(c, ...P(L(a, 0, zr + 9 + .3 * Math.sin(t * 6 + a))), .7 * s, 1.3 * s, '#ffcf6a'); }
    bloque(4, 2, zr, zr + 9, 0, 0, '#7a5030', '#8e6544'); if (fr) { ell(c, ...P(L(0, -2.1, zr + 5)), 2.7 * s, 2.7 * s, '#fffaf0', true); const h = L(0, -2.15, zr + 5); linea(c, [P(h), P(L(1.4, -2.15, zr + 5.8))], '#3a2a20', .8, 1); linea(c, [P(h), P(L(0, -2.15, zr + 7))], '#3a2a20', .8, 2); }
  } else if (ob.cosa === 'espejo') {   // (el espejo colgado en la pared —contra el muro, en +b—: el marco, el vidrio con un brillo y el cordel)
    const A = (ob.a || 10) / 2, z0 = ob.z0 ?? 40, z1 = z0 + (ob.h || 16), b = 3.3;
    linea(c, [P(L(-A * .6, b, z1 + 1)), P(L(0, b, z1 + 6)), P(L(A * .6, b, z1 + 1))], '#2e221a', .8, 2);
    blob(c, [L(-A - 1, b, z0 - 1), L(A + 1, b, z0 - 1), L(A + 1, b, z1 + 1), L(-A - 1, b, z1 + 1)].map(P), '#2e221a');
    blob(c, [L(-A, b - .1, z0), L(A, b - .1, z0), L(A, b - .1, z1), L(-A, b - .1, z1)].map(P), '#a9c0c8', false);
    linea(c, [P(L(-A * .5, b - .2, z1 - 2)), P(L(A * .1, b - .2, z0 + 4))], 'rgba(255,255,255,.65)', 1, 3);
  } else if (ob.cosa === 'perchero') {   // (el perchero: una tabla en la pared con tres clavijas; de la del medio cuelga el sombrero —hay: si está ahí; sombrero: cómo es, D.sombreroDe(av)—)
    const A = (ob.a || 24) / 2, z = 51, b = 3.3; blob(c, [L(-A, b, z - 2), L(A, b, z - 2), L(A, b, z + 2), L(-A, b, z + 2)].map(P), '#8e6544');
    for (const a of [-A * .68, 0, A * .68]) { linea(c, [P(L(a, b, z)), P(L(a, b - 2.6, z + .9))], '#5a3a24', 1.7 * s / 2, a + 30); ell(c, ...P(L(a, b - 2.8, z + .95)), .75 * s, .75 * s, '#b98a5c'); }
    if (ob.hay && ob.sombrero) { const o0 = L(0, 0, 0), x = res(L(1, 0, 0), o0), y = res(L(0, 1, 0), o0), R = inclinado([0, 1, 2].flatMap(i => [x[i], y[i], i === 2 ? 1 : 0]), 90), q = L(0, CUELGA.b, CUELGA.z); for (const p of ['atras', 'adelante']) paja(c, { hatCinta: ob.sombrero.cinta }, ob.sombrero.rad, P, V, s, q, R, p); }
  } else if (ob.cosa === 'cerca') {   // (una cerca de palos: de a = 0 a a = largo)
    const n = Math.max(2, Math.round(ob.largo / 12)), pa = k => k / n * ob.largo;
    for (let k = 0; k <= n; k++) blob(c, capsula(P(L(pa(k), 0, 0)), P(L(pa(k), 0, 16)), 1 * s, .9 * s), '#9a7a58');
    for (const z of [7, 13]) linea(c, [P(L(0, 0, z)), P(L(ob.largo, 0, z))], '#8a6a48', 1.8, z);
  } else if (ob.cosa === 'leña') {   // (la pila de troncos, acostados uno sobre otro)
    const pos = [[-2.2, 0, 1.3], [2.2, 0, 1.3], [0, 0, 3.6]].slice(0, ob.quedan ?? 3);
    for (const [b, _, z] of pos) tronco(c, L(-4, b, z), L(4, b, z), P, s);
  } else if (ob.cosa === 'vaca') vaca(c, L, P, s, t, V, ob);
  else if (ob.cosa === 'caballo') caballo(c, L, P, s, t, V, ob);
  else if (ob.cosa === 'carrito') carrito(c, L, P, s, t, V, ob);
}
// un tronco de a a b (acostado): la corteza y el corte claro con sus anillos en la punta que se ve
function tronco(c, a, b, P, s, ra = 1.25){ const u = res(b, a), lt = largo(u) || 1, x = por(u, 1 / lt), y = unit(Math.abs(x[2]) > .95 ? cruz([0, 1, 0], x) : cruz([0, 0, 1], x)), w = cruz(x, y), q = forma('tronco', (i, j, k) => sum(a, sum(por(x, i), sum(por(y, j), por(w, k)))));
  const pa = P(q(0, 0, 0)), pb = P(q(lt, 0, 0)); blob(c, capsula(pa, pb, ra * s, ra * s), '#7a5232');
  const cerca = pb; ell(c, cerca[0], cerca[1], ra * s * .8, ra * s * .8, '#d9b07a', true); ell(c, cerca[0], cerca[1], ra * s * .35, ra * s * .35, 'rgba(140,95,55,.8)', false);
}
// la vaca: blanca con manchas café, de lado; la cabeza hacia a = +, la ubre atrás, abajo (donde siempre: ahí ordeñan).
// El cuerpo es un barril con la cruz y las caderas marcadas y la panza caída; patas finas, las de atrás con el corvejón
// hacia atrás; el cuello largo baja a una cabeza alargada, con hocico rosado, cuernos chicos y orejas de lado.
// Se mueve sola, sin ritmo fijo y cada vaca distinto (una semilla: dónde está): respira; rumia a ratos, la mandíbula de
// lado a lado; gira y alza la cabeza, mira, o (pasta) baja a comer pasto y cada tanto levanta la cabeza; sacude las
// orejas; la cola se mece y a veces da un coletazo contra el lomo; parpadea; y de vez en cuando cambia una pata de
// lugar, cargando el peso en las otras.
function vaca(c, L0, P, s, t, V, ob = {}){
  const H = p => punto(p, V), blanco = '#f3eee2', mancha = '#5a3a28', piel = '#e9a99c';
  const o0 = L0(0, 0, 0), sd = ob.sd ?? ((o0[0] * 12.9898 + o0[1] * 78.233) % 97 + 97) % 97 / 97;   // (ob.sd: si camina, siempre la misma)
  const hs = n => { const v = Math.sin(n * 127.1 + sd * 311.7) * 43758.5453; return v - Math.floor(v); };
  const ru = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return hs(i) * (1 - u) + hs(i + 1) * u; };   // (ruido suave, 0..1)
  const tt = t + sd * 50;
  // --- lo que hace ahora
  const br = Math.sin(tt * 1.5) * .35;                                                     // (respira)
  const rumia = ru(tt * .13) > .4 ? Math.sin(tt * 6.5) : 0;                                 // (rumia a ratos)
  const pv = Math.max(0, Math.min(1, (.84 - ru(tt * .08 + 3)) / .1)), pasta = ob.pasta ? pv * pv * (3 - 2 * pv) : 0;   // (pasta: la cabeza abajo; de a ratos, la levanta despacio)
  // (lo que le hacen: ob.caricia —{a, b, t0}: quien la acaricia, en su marco, y desde cuándo— o ob.ordeñe —{a, b}: quien
  // la ordeña—. Acariciada, gira la cabeza hacia quien, alza las orejas, entrecierra los ojos a gusto y dice «muu»;
  // ordeñada, cada tanto mira hacia atrás a quien la ordeña, da más coletazos y a veces muge)
  const quien = ob.caricia || ob.ordeñe, ec = ob.caricia ? Math.max(0, t - (ob.caricia.t0 ?? t)) : 0;
  let mira = 0, muu = 0, gusto = 0;
  if (ob.caricia) { mira = Math.min(1, ec / .7); gusto = Math.max(0, Math.min(1, (ec - 1.6) / .5)); muu = ec > .5 && ec < 2.6 ? Math.min(1, (ec - .5) / .3, (2.6 - ec) / .5) : 0; }
  else if (ob.ordeñe) { const cv = tt * .12, n = Math.floor(cv), f = cv - n; if (hs(n * 5.1) > .45 && f < .3) { mira = Math.sin(f / .3 * Math.PI); if (hs(n * 9.7) > .55) muu = mira; } }
  const yawQ = quien ? Math.max(-80, Math.min(80, Math.atan2(quien.b, quien.a - 21) * 180 / Math.PI)) : 0;
  const yaw = ((ru(tt * .11) - .5) * (56 - 36 * (ob.pasta ? 1 : 0)) + (ob.mira || 0)) * (1 - mira) + yawQ * mira;
  const pitch = (pasta * (-72 + (ru(tt * .4) - .5) * 8) + (1 - pasta) * ((ru(tt * .09 + 7) - .5) * 16 + 4)) * (1 - mira) + 8 * mira;
  const cuelloZ = -11 * pasta * (1 - mira);
  const parpado = gusto > .5 || (tt * .31 % 1) < .035 ? 1 : 0;
  const oreja = b => { if (ob.caricia && ec < 1.4) return Math.sin(ec * 9 + b) * (1 - ec / 1.4); const ph = (tt * (.29 + .07 * b) + b * .4) % 1; return ph < .07 && hs(Math.floor(tt * (.29 + .07 * b)) + b) > .45 ? Math.sin(ph / .07 * Math.PI * 3) : 0; };
  const ciclo = tt * (ob.ordeñe ? .34 : .21), cn = Math.floor(ciclo), cf = ciclo - cn, golpe = hs(cn * 1.7) > (ob.ordeñe ? .3 : .5) && cf < .14 ? Math.sin(cf / .14 * Math.PI) : 0;
  const mece = Math.sin(tt * (ob.caricia ? .7 : 1.2)) * 1.6 * (.4 + ru(tt * .2)) * (1 + gusto * .8);
  const pc = tt * .19, pn = Math.floor(pc), pf = pc - pn, cual = hs(pn * 3.3) > .45 ? Math.floor(hs(pn * 7.7) * 4) : -1;
  const alza = pf < .22 ? Math.sin(pf / .22 * Math.PI) : 0, carga = cual < 0 ? 0 : alza * .4;
  // (el peso se corre a las otras patas: el cuerpo se ladea apenas; la ubre, casi quieta)
  const L = (a, b, z) => L0(a, b + (cual < 0 ? 0 : (cual % 2 ? 1 : -1) * carga * .5 * Math.max(0, z - 20) / 20), z);
  const elip = (a, b, z, ra, rb, rz, n = 12, M = L) => { const out = []; for (const el of [-70, -35, 0, 35, 70]) for (let k = 0; k < n; k++) { const az = k / n * TAU, ce = Math.cos(el * RAD); out.push(M(a + Math.cos(az) * ce * ra, b + Math.sin(az) * ce * rb, z + Math.sin(el * RAD) * rz)); } return out; };
  // --- la cabeza: girada (yaw) y alzada o bajada (pitch) desde la base del cuello, en la cruz
  const N = [21, 0, 38], cy = Math.cos(yaw * RAD), sy = Math.sin(yaw * RAD), cp = Math.cos(pitch * RAD), sp = Math.sin(pitch * RAD);
  const Hd = (a, b, z) => { let x = a - N[0], y = b, w = z - N[2]; [x, w] = [x * cp - w * sp, x * sp + w * cp]; [x, y] = [x * cy - y * sy, x * sy + y * cy]; return L(N[0] + x, y, N[2] + w + cuelloZ); };
  // --- las patas: [a, b, delantera]
  const patas = [[17, 6, 1], [17, -6, 1], [-18, 6, 0], [-18, -6, 0]];
  // (si camina —ob.anda, ob.paso, como el caballo—: las cuatro, en el orden del paso)
  const an = Math.max(0, Math.min(1, ob.anda || 0));
  const pata = (q, k) => () => { const [a, b, del] = q; let up = k === cual ? alza : 0, fw = up * 2.5;
    if (an > .02) { const ph = (((ob.paso || 0) + [.25, .75, 0, .5][k]) % 1 + 1) % 1, A = 5 * an, vuela = ph < .35, u = vuela ? ph / .35 : (ph - .35) / .65;
      up = up * (1 - an) + (vuela ? Math.sin(u * Math.PI) * .9 * an : 0); fw = fw * (1 - an) + (vuela ? -A + 2 * A * (u * u * (3 - 2 * u)) : A - 2 * A * u); }
    const pts = del ? [L(a, b, 31), L(a - 1.2, b, 21), L(a + .6 + fw * .6, b, 11 + up * 3), L(a + fw, b, 2.2 + up * 4)]
                    : [L(a, b, 33), L(a + 2.2, b, 22), L(a - 2.6 + fw * .5, b, 12.5 + up * 3.5), L(a - 1 + fw, b, 2.2 + up * 4)];
    blob(c, tubo(pts.map(P), del ? [3.6 * s, 2.4 * s, 1.9 * s, 1.7 * s] : [4.6 * s, 2.8 * s, 1.9 * s, 1.7 * s]), blanco);
    const pi = pts[3]; blob(c, capsula(P(pi), P(sum(pi, sum(por(sum(L(1, 0, 0), por(L(0, 0, 0), -1)), .9), [0, 0, -1.7]))), 2 * s, 1.9 * s), '#3a2a22');
    linea(c, [P(sum(pi, [0, 0, -1.2])), P(sum(pi, [0, 0, -2.2]))], '#1e1410', .8, k); };   // (la pezuña partida)
  const cerca = H(L(0, 1, 0)) > H(L(0, -1, 0)) ? 1 : -1, lado = b => (Math.sign(b) === cerca ? 1 : 0);
  // --- el cuerpo
  const cuerpo = envoltura([...elip(0, 0, 33, 24, 11 + br * .4, 10.5 + br), ...elip(3, 0, 26 + br * .5, 14, 10.5 + br * .5, 6.5),   // (el barril y la panza, caída)
    ...elip(-19, 0, 34.5, 9.5, 9.5, 10), ...elip(-21, 0, 41, 4.5, 8.5, 3.2),   // (el anca y las caderas)
    ...elip(16, 0, 35, 10, 9.5, 10.5), ...elip(17, 0, 42.5, 5, 6, 3)].map(P));   // (el pecho y la cruz)
  const cola = () => { const g = golpe * 7, sw = mece + g;
    const q = [L(-27, 0, 41), L(-29.5, sw * .25, 35 + g * .3), L(-30, sw * .65, 27 + g * .8), L(-29.5 + g * .4, sw, 19.5 + g * 1.4)];
    linea(c, q.map(P), '#6a4a34', 1.7, 2); const e = P(q[3]), e2 = P(L(-29.5 + g * .4, sw * 1.12, 16.5 + g * 1.6)); blob(c, capsula(e, e2, 1.3 * s, 1.7 * s), mancha); };
  const cabeza = () => {
    // (el cuello: de la cruz y el pecho a la nuca y la quijada; la papada cuelga abajo)
    blob(c, envoltura([...elip(18, 0, 35, 6, 6.5, 7.5), ...elip(29, 0, 37.5, 4.5, 4.5, 5.2, 12, Hd)].map(P)), blanco);
    blob(c, envoltura([...elip(22, 0, 29, 4, 2.2, 3), ...elip(28, 0, 32.5, 2.5, 1.8, 2, 10, Hd)].map(P)), '#ece5d6', false);
    const ch = rumia * .5;
    for (const b of [-1, 1]) { const fl = oreja(b), a = P(Hd(33, b * 4.2, 39.5)), e = P(Hd(33 + fl * 1.2, b * (8.6 - fl * .6), 39 + fl * 1.6)); blob(c, capsula(a, e, 1.1 * s, 1.7 * s), '#e9dccb'); ell(c, ...P(Hd(33.2 + fl, b * 7.3, 39.1 + fl)), .7 * s, .5 * s, piel); }
    for (const b of [-1, 1]) linea(c, [Hd(34, b * 2.4, 40.5), Hd(34.4, b * 3.8, 42.2), Hd(35.6, b * 4.2, 43.6)].map(P), '#e7ddc0', 1.7, b + 9);   // (los cuernos)
    blob(c, envoltura([...elip(34.5, 0, 36, 4.8, 4.4, 4.4, 12, Hd), ...elip(39.5, 0, 33, 3.6, 3.6, 3.4, 12, Hd)].map(P)), blanco);   // (el cráneo y la cara, larga)
    blob(c, envoltura(elip(42.6, ch * .6, 31.2, 2.8, 3.6, 2.7, 12, Hd).map(P)), '#e4b3a3');   // (el hocico, que rumia de lado)
    blob(c, envoltura(elip(41.5, ch, 29.2, 2.2, 2.6, 1.1, 10, Hd).map(P)), '#d9a092', false);   // (la quijada)
    for (const b of [-1, 1]) { const n = P(Hd(45.2, b * 1.3 + ch * .4, 31.6)); ell(c, n[0], n[1], .45 * s, .3 * s, '#7a4a40'); }
    blob(c, envoltura(elip(34.5, 0, 39.4, 3, 3.2, 2.2, 10, Hd).map(P)), mancha, false);   // (la mancha de la frente)
    for (const b of [-1, 1]) if (H(Hd(0, b, 0)) - H(Hd(0, 0, 0)) > -.3) { const e = P(Hd(37.8, b * 3.9, 36.8));
      if (parpado && gusto > .5) linea(c, [[e[0] - .8 * s, e[1] - .2 * s], [e[0], e[1] + .3 * s], [e[0] + .8 * s, e[1] - .2 * s]], '#2a1a12', 1.2, b);   // (a gusto: los ojos cerrados, curvos)
      else if (parpado) linea(c, [[e[0] - .7 * s, e[1]], [e[0] + .7 * s, e[1]]], '#2a1a12', 1.2, b);
      else { ell(c, e[0], e[1], .7 * s, .85 * s, '#2a1a12'); ell(c, e[0] + .25 * s, e[1] - .3 * s, .22 * s, .22 * s, '#fff'); } }
    if (ob.cabestro) { ob.cabestro.en = Hd(37.4, 0, 30.2); for (const [q, w] of [[[Hd(38.6, -4.1, 35.2), Hd(39, -2.6, 37), Hd(39, 2.6, 37), Hd(38.6, 4.1, 35.2)], 1.3], ...[-1, 1].filter(b => H(Hd(0, b, 0)) - H(Hd(0, 0, 0)) > -.3).flatMap(b => [[[Hd(38.6, b * 4.1, 35.2), Hd(38.2, b * 3.5, 31.6), Hd(37.4, 0, 30.2)], 1.3], [[Hd(38.6, b * 4.1, 34.8), Hd(33.6, b * 4.5, 37.6), Hd(31.8, b * 3.2, 41)], 1.3]])]) linea(c, q.map(P), '#8a5a34', w, 6); }   // (el cabestro: ob.cabestro.en queda en su argolla, para la cuerda)
    if (muu > .02) { const m = P(Hd(48, 0, 39)); c.save(); c.globalAlpha = Math.min(1, muu); c.font = `italic ${Math.max(10, 3.4 * s)}px Georgia`; c.fillStyle = '#5a3a28';
      c.fillText('muu…', m[0] + (P(Hd(49, 0, 39))[0] < m[0] ? -4.2 * s : .6 * s), m[1] - 1.2 * s); c.restore(); }   // (muge: delante del hocico)
  };
  // la ubre y sus pezones (quietos: ahí ordeñan). Debajo de la panza: antes que el cuerpo, que la tapa por arriba y
  // por los lados; sólo asoma por abajo. Los pezones de más lejos, primero
  const ubre = () => { blob(c, envoltura([...elip(-13, 0, 20.8, 5, 4.6, 3.4), ...elip(-13.5, 0, 25, 6, 5.2, 1.6)].map(P)), '#eab0a4');
    [[-15, -1.8], [-15, 1.8], [-11, -1.8], [-11, 1.8]].sort((u, v) => H(L0(u[0], u[1], 0)) - H(L0(v[0], v[1], 0)))
      .forEach(([a, b]) => blob(c, capsula(P(L0(a, b, 18.6)), P(L0(a, b, 15.8)), .75 * s, .58 * s), '#e09c90')); };
  // las manchas, sólo las del lado que se ve, dentro del cuerpo
  const manchas = () => { c.save(); traza(c, cuerpo); c.closePath(); c.clip();
    for (const [a, b, z, ra, rz] of [[-12, 1, 37, 9, 6], [6, 1, 31, 7, 5], [16, 1, 38, 5, 4], [-20, -1, 30, 6, 5], [2, -1, 37, 10, 6], [-3, 1, 42, 5, 2.5]]) {
      const bb = b * 10.5; if (H(L(0, b, 0)) < H(L(0, 0, 0)) && Math.abs(H(L(0, 1, 0)) - H(L(0, 0, 0))) > .15) continue;
      blob(c, envoltura(elip(a, bb, z, ra, 1.5, rz, 10).map(P)), mancha, false);
    }
    c.restore(); };
  // (en piezas —la escena o quien ordeña las ordena con lo demás—: sólo la que piden)
  if (ob.parte) { const pt = ob.parte;
    if (pt.startsWith('pata')) pata(patas[+pt.slice(4)], +pt.slice(4))(); else if (pt === 'cabeza') cabeza(); else if (pt === 'cola') cola();
    else { const k = +pt.slice(6) || 0, c0 = c, tr = recortar(c0, L, P, TRAMOS[k] - .6 / s, TRAMOS[k + 1] + .6 / s, -18, 18, 10, 52);   // (un tramo del cuerpo: su recorte del cuerpo entero)
      enCapa(c0, ob.capa, 'vaca', caja(L, P, -40, 40, -16, 16, 12, 50), g2 => { c = g2; ubre(); blob(c, cuerpo, blanco); manchas(); c = c0; }, tr); c0.restore(); }
    return; }
  const delante = H(L(1, 0, 0)) > H(L(0, 0, 0));   // (la cabeza más cerca de la cámara que la cola)
  if (!delante) cabeza(); else cola();
  patas.map((q, k) => [q, k]).filter(([q]) => !lado(q[1])).forEach(([q, k]) => pata(q, k)());
  ubre(); blob(c, cuerpo, blanco); manchas();
  patas.map((q, k) => [q, k]).filter(([q]) => lado(q[1])).forEach(([q, k]) => pata(q, k)());
  if (delante) cabeza(); else cola();
}
// el caballo: castaño, de crin y cola oscuras, con una lista blanca en la cara; la cabeza hacia a = +. Camina (ob.paso:
// la fase del paso; ob.anda: cuánto —0 quieto, 1 al paso—; hacia atrás si la fase retrocede): las cuatro patas en el
// orden del paso —atrás izquierda, adelante izquierda, atrás derecha, adelante derecha—, la cabeza que cabecea al ritmo.
// Quieto, respira, mueve las orejas, sacude la cola y a ratos baja la cabeza. ob.arnes: la collera, la silleta y la
// brida, con el bocado (de ahí salen las riendas)
const CABALLO_BOCA = [38.6, 0, 53.2];
function caballo(c, L0, P, s, t, V, ob = {}){
  const H = p => punto(p, V), pelo = '#8a5634', oscuro = '#2e2018', claro = '#a86d45', cuero = '#4a2c1a';
  const o0 = L0(0, 0, 0), sd = ((o0[0] * 7.31 + o0[1] * 3.17) % 89 + 89) % 89 / 89;
  const hs = n => { const v = Math.sin(n * 127.1 + sd * 311.7) * 43758.5453; return v - Math.floor(v); };
  const ru = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return hs(i) * (1 - u) + hs(i + 1) * u; };
  const tt = t + sd * 40, an = Math.max(0, Math.min(1, ob.anda || 0)), fase = ob.paso || 0;
  const br = Math.sin(tt * 1.3) * .3, bob = Math.sin(fase * TAU * 2) * 1.1 * an;   // (respira; al paso, sube y baja dos veces por ciclo)
  const L = (a, b, z) => L0(a, b, z + (z > 20 ? bob * .35 : 0));
  const elip = (a, b, z, ra, rb, rz, n = 12, M = L) => { const out = []; for (const el of [-70, -35, 0, 35, 70]) for (let k = 0; k < n; k++) { const az = k / n * TAU, ce = Math.cos(el * RAD); out.push(M(a + Math.cos(az) * ce * ra, b + Math.sin(az) * ce * rb, z + Math.sin(el * RAD) * rz)); } return out; };
  // (la cabeza: baja a ratos —quieto— y cabecea al paso; gira un poco a los lados)
  // (atento —de la brida o enganchado—: la cabeza al frente, sin bajar a pastar; sólo cabecea al paso)
  const baja = an > .2 || ob.atento ? 0 : Math.max(0, (ru(tt * .07 + 2) - .62) / .2), pitch = ob.atento ? Math.sin(fase * TAU * 2 + 1) * 5 * an : -(Math.min(1, baja) * 38) + (an ? Math.sin(fase * TAU * 2 + 1) * 5 * an : (ru(tt * .2) - .5) * 8);
  const yaw = ob.atento ? 0 : (ru(tt * .09 + 5) - .5) * 30 * (1 - an * .7) + (ob.mira || 0);
  const N = [18, 0, 47], cy = Math.cos(yaw * RAD), sy = Math.sin(yaw * RAD), cp = Math.cos(pitch * RAD), sp = Math.sin(pitch * RAD);
  const Hd = (a, b, z) => { let x = a - N[0], y = b, w = z - N[2]; [x, w] = [x * cp - w * sp, x * sp + w * cp]; [x, y] = [x * cy - y * sy, x * sy + y * cy]; return L(N[0] + x, y, N[2] + w); };
  // (las patas: [a, b, delantera, desfase del paso])
  const patas = [[14, 5, 1, .25], [14, -5, 1, .75], [-17, 5, 0, 0], [-17, -5, 0, .5]];
  const pata = (q, k) => () => { const [a, b, del, off] = q, ph = ((fase + off) % 1 + 1) % 1, A = 5.5 * an;
    const vuela = ph < .35, u = vuela ? ph / .35 : (ph - .35) / .65, fw = vuela ? -A + 2 * A * (u * u * (3 - 2 * u)) : A - 2 * A * u, up = vuela ? Math.sin(u * Math.PI) * 4.5 * an : 0;
    const pts = del ? [L(a, b, 36), L(a - .5 + fw * .35, b, 21 + up * .8), L(a + fw * .85 + up * .5, b, 8 + up * 1.1), L(a + fw, b, 1.8 + up)]
                    : [L(a, b, 39), L(a + 3 + fw * .2, b, 27), L(a - 3.2 + fw * .45, b, 16 + up * .6), L(a - 1 + fw * .9, b, 6 + up), L(a + fw, b, 1.8 + up)];
    blob(c, tubo(pts.map(P), del ? [4.6 * s, 2.5 * s, 1.7 * s, 1.6 * s] : [6.2 * s, 3.6 * s, 2.1 * s, 1.7 * s, 1.6 * s]), pelo);
    const pi = pts[pts.length - 1]; blob(c, capsula(P(pi), P(sum(pi, [0, 0, -1.8])), 1.9 * s, 2.1 * s), oscuro); };
  const cerca = H(L(0, 1, 0)) > H(L(0, -1, 0)) ? 1 : -1, lado = b => (Math.sign(b) === cerca ? 1 : 0);
  const cuerpo = envoltura([...elip(-1, 0, 39, 21, 8.6 + br * .3, 9 + br), ...elip(15, 0, 41, 8.5, 8, 9.5), ...elip(-17, 0, 42, 9, 8.6, 9.5),
    ...elip(-19, 0, 48.5, 5, 7, 2.5), ...elip(12, 0, 49, 5, 4.2, 3)].map(P));
  const cola = () => { const sw = Math.sin(tt * 1.6) * 1.5 * (.5 + ru(tt * .3)) + (hs(Math.floor(tt * .4)) > .6 && (tt * .4 % 1) < .15 ? Math.sin((tt * .4 % 1) / .15 * Math.PI) * 5 : 0);
    const q = [L(-25, 0, 47), L(-28.5, sw * .3, 41), L(-30, sw * .7, 32), L(-29.5, sw, 22)];
    blob(c, tubo(q.map(P), [2.2 * s, 2.8 * s, 2.6 * s, 1.4 * s]), oscuro); };
  const cabeza = () => {
    blob(c, envoltura([...elip(16, 0, 45, 7, 6, 8), ...elip(27, 0, 60, 3.6, 3.2, 4.5, 12, Hd)].map(P)), pelo);   // (el cuello, alto y arqueado)
    linea(c, [L(12, 0, 51.5), Hd(17, 0, 54.5), Hd(22, 0, 59.5), Hd(26.5, 0, 64.2)].map(P), oscuro, 3.2, 4);   // (la crin)
    for (const b of [-1, 1]) { const fl = (tt * (.3 + .05 * b) + b) % 1 < .06 ? Math.sin((tt * (.3 + .05 * b) % 1) / .06 * Math.PI * 2) : 0;
      blob(c, capsula(P(Hd(28.5, b * 1.9, 65)), P(Hd(27.6 - fl, b * (2.6 + fl), 69.5)), 1.1 * s, .5 * s), pelo); }   // (las orejas, paradas)
    blob(c, envoltura([...elip(29.5, 0, 61.5, 4.3, 3.4, 4, 12, Hd), ...elip(36.5, 0, 55, 3, 2.7, 2.9, 12, Hd)].map(P)), pelo);   // (la cabeza, larga)
    blob(c, envoltura([...elip(32, 0, 60.4, 1.2, 3.45, 2.4, 10, Hd), ...elip(36.2, 0, 56, 1, 2.75, 1.5, 10, Hd)].map(P)), '#f1ebe0', false);   // (la lista blanca)
    blob(c, envoltura(elip(38, 0, 53.8, 2.2, 2.4, 1.6, 10, Hd).map(P)), '#6e4a38', false);   // (el belfo)
    linea(c, [Hd(27.5, 0, 65.2), Hd(29.5, 0, 63.2)].map(P), oscuro, 2.2, 6);   // (el copete)
    for (const b of [-1, 1]) if (H(Hd(0, b, 0)) - H(Hd(0, 0, 0)) > -.3) { const e = P(Hd(31.2, b * 3.2, 61.3)), parp = (tt * .27 % 1) < .03;
      if (parp) linea(c, [[e[0] - .7 * s, e[1]], [e[0] + .7 * s, e[1]]], '#1a100a', 1.2, b); else { ell(c, e[0], e[1], .75 * s, .8 * s, '#1a100a'); ell(c, e[0] + .25 * s, e[1] - .3 * s, .2 * s, .2 * s, '#fff'); }
      const n = P(Hd(39.2, b * 1.4, 54.6)); ell(c, n[0], n[1], .5 * s, .35 * s, '#2a1810'); }
    if (ob.arnes) {   // (la brida: la muserola, la carrillera y el bocado)
      for (const b of [-1, 1]) linea(c, [Hd(29, b * 3.3, 64), Hd(33, b * 3, 58.5), Hd(37.5, b * 2.6, 54)].map(P), cuero, 1.4, b + 3);
      linea(c, [-1, -.5, 0, .5, 1].map(u => Hd(35, u * 2.9, 56.3 + (1 - u * u) * .4)).map(P), cuero, 1.4, 7);
      for (const b of [-1, 1]) { const q = P(Hd(CABALLO_BOCA[0], b * 2.5, CABALLO_BOCA[2])); ell(c, q[0], q[1], .6 * s, .6 * s, '#c9c2b0', true); } }
  };
  const arnes = () => { if (!ob.arnes) return;   // (la collera alrededor del pecho; la silleta y su cincha)
    const col = [-1, -.6, -.2, .2, .6, 1].map(u => L(20 - Math.abs(u) * 1.5, u * 7.4, 46 - (1 - Math.abs(u)) * 0 - u * u * 9));
    linea(c, col.map(P), '#5e3a22', 3.4, 11); linea(c, col.map(P), '#c9a24a', .9, 12);
    linea(c, [-1, -.5, 0, .5, 1].map(u => L(5, u * 8.8, 48.5 - u * u * 18)).map(P), cuero, 2.6, 13);
    blob(c, envoltura(elip(5, 0, 49, 3.5, 4.5, 1.2, 8).map(P)), '#3a2416', false);
    for (const b of [-1, 1]) if (lado(b)) linea(c, [L(19, b * 7.6, 41), L(5, b * 8.8, 38), L(-14, b * 8.8, 37)].map(P), cuero, 1.6, b + 15); };
  const delante = H(L(1, 0, 0)) > H(L(0, 0, 0)), sombraSuelo = () => blob(c, envoltura(elip(1, 2, 0, 28, 10, 0, 16, L0).map(P)), 'rgba(60,45,35,.16)', false);   // (su sombra en el suelo)
  const lomo = () => { c.save(); traza(c, cuerpo); c.closePath(); c.clip(); blob(c, envoltura(elip(-2, 0, 46, 18, 7, 3, 10).map(P)), claro, false); c.restore(); };   // (el lomo, al sol)
  // (en piezas —para que quien pasa cerca quede tapado sólo por lo que de verdad está delante—: sólo la que piden)
  if (ob.parte) { const pt = ob.parte;
    if (pt.startsWith('pata')) pata(patas[+pt.slice(4)], +pt.slice(4))(); else if (pt === 'cabeza') cabeza(); else if (pt === 'cola') cola(); else if (pt === 'sombra') sombraSuelo();
    else { const k = +pt.slice(6) || 0, c0 = c, tr = recortar(c0, L0, P, TRAMOS[k] - .6 / s, TRAMOS[k + 1] + .6 / s, -18, 18, 8, 75);
      enCapa(c0, ob.capa, 'caballo', caja(L0, P, -40, 40, -16, 16, 8, 62), g2 => { c = g2; blob(c, cuerpo, pelo); lomo(); arnes(); c = c0; }, tr); c0.restore(); }
    return; }
  sombraSuelo();
  if (!delante) cabeza(); else cola();
  patas.map((q, k) => [q, k]).filter(([q]) => !lado(q[1])).forEach(([q, k]) => pata(q, k)());
  blob(c, cuerpo, pelo); lomo(); arnes();
  patas.map((q, k) => [q, k]).filter(([q]) => lado(q[1])).forEach(([q, k]) => pata(q, k)());
  if (delante) cabeza(); else cola();
}
// el carrito: una caja de tablas sobre dos ruedas altas de rayos, con un banco y su respaldo, y dos varas adelante —donde
// va el caballo—. ob.rueda: cuánto giraron las ruedas (radianes); ob.varas: 1 alzadas (enganchado: a la altura de los
// flancos del caballo) … 0 apoyadas en el suelo. En piezas: cada rueda, cada lado, cada vara y la caja con el banco
// (el banco es para tres: «asientos», dónde va cada una a lo ancho; «ruedas», a qué distancia del medio)
const CARRO = { R: 13, piso: 14, banco: 24, caja: [-12, 10, 13.5], ruedas: 16.5, asientos: [-8.5, 0, 8.5] };
function carrito(c, L, P, s, t, V, ob = {}){
  const H = p => punto(p, V), madera = '#9a6a3e', oscura = '#6e4626', clara = '#b8875a', fierro = '#3c3530';
  const { R, piso: PISO, banco, ruedas: RB, asientos: AS } = CARRO, [a0, a1, B] = CARRO.caja, alto = PISO + 7, giro = ob.rueda || 0, va = ob.varas ?? 1;
  const pl = pts => recta(pts.map(P));
  const rueda = b => { const n = 28, z0 = R, ring = (r, d = 0) => Array.from({ length: n }, (_, k) => L(Math.cos(k / n * TAU) * r, b + d, z0 + Math.sin(k / n * TAU) * r));
    const fuera = ring(R), dentro = ring(R - 1.6);
    for (let k = 0; k < n; k++) blob(c, capsula(P(fuera[k]), P(fuera[(k + 1) % n]), 1 * s, 1 * s), fierro, false);
    for (let k = 0; k < n; k++) blob(c, capsula(P(dentro[k]), P(dentro[(k + 1) % n]), .8 * s, .8 * s), oscura, false);
    for (let k = 0; k < 10; k++) { const a = giro + k / 10 * TAU; blob(c, capsula(P(L(Math.cos(a) * 2, b, z0 + Math.sin(a) * 2)), P(L(Math.cos(a) * (R - 1.6), b, z0 + Math.sin(a) * (R - 1.6))), .55 * s, .45 * s), madera, false); }
    const h = P(L(0, b, z0)); ell(c, h[0], h[1], 2.3 * s, 2.3 * s, oscura, true); ell(c, h[0], h[1], .9 * s, .9 * s, fierro); };
  const lado = b => { blob(c, pl([L(a0, b, PISO), L(a1, b, PISO), L(a1 + 1, b, alto), L(a0 - .5, b, alto + 1.5)]), madera);
    for (const z of [PISO + 2.4, PISO + 4.8]) linea(c, [L(a0, b, z), L(a1, b, z)].map(P), 'rgba(70,42,26,.45)', .8, z);
    linea(c, [L(a0 - .5, b, alto + 1.5), L(a1 + 1, b, alto)].map(P), oscura, 1.6, b); };
  const piso = () => {   // (la sombra en el suelo, el eje y el piso: debajo de todo)
    blob(c, envoltura([[-15, -B - 5], [12, -B - 5], [12, B + 5], [-15, B + 5]].map(([a, b]) => P(L(a + 3, b + 2, 0)))), 'rgba(60,45,35,.16)', false);
    linea(c, [L(0, -RB, R), L(0, RB, R)].map(P), fierro, 2, 3);
    blob(c, pl([L(a0, -B, PISO), L(a1, -B, PISO), L(a1, B, PISO), L(a0, B, PISO)]), oscura); };
  const tabla = a => blob(c, pl([L(a, -B, PISO), L(a, B, PISO), L(a, B, a === a0 ? alto + 1.5 : alto), L(a, -B, a === a0 ? alto + 1.5 : alto)]), a === a0 ? madera : clara);   // (atrás o adelante)
  // (el banco, en tres tramos —uno por asiento—, y su respaldo, también en tres: cada tramo va en la lista con su
  // profundidad, para que quien va sentada quede encima de su tabla y delante —o detrás— de su respaldo)
  const bz = banco + (ob.banco || 0), tramo = k => [Math.max(-B + .5, AS[k] - 4.6), Math.min(B - .5, AS[k] + 4.6)];
  const asiento = k => { const [b0, b1] = tramo(k);
    if (k === 0 || k === AS.length - 1) { const b = k ? B - 1.5 : -B + 1.5; linea(c, [L(-3, b, PISO), L(-3, b, bz)].map(P), oscura, 1.6, b); }
    blob(c, pl([L(-7, b0, bz), L(.5, b0, bz), L(.5, b1, bz), L(-7, b1, bz)]), clara); };
  const respaldo = k => { const [b0, b1] = tramo(k);
    blob(c, pl([L(-7.5, b0, bz), L(-7.5, b1, bz), L(-8.5, b1, bz + 8), L(-8.5, b0, bz + 8)]), madera);
    linea(c, [L(-8.5, b0, bz + 8), L(-8.5, b1, bz + 8)].map(P), oscura, 1.6, 5 + k); };
  const vara = b => { const z1 = 2 + (35 - 2) * va, tip = L(52, b, z1), mid = L(32, b, 25 + (z1 - 25) * .55);
    linea(c, [L(a1 - 4, b * .92, PISO + 2), L(a1 + 6, b, PISO + 5 + 3 * va), mid, tip].map(P), oscura, 2.4, b + 20); };
  const pt = ob.parte;
  if (pt) { if (pt === 'rueda0') rueda(-RB); else if (pt === 'rueda1') rueda(RB); else if (pt === 'lado0') lado(-B); else if (pt === 'lado1') lado(B);
    else if (pt === 'vara0') vara(-11.5); else if (pt === 'vara1') vara(11.5); else if (pt === 'piso') piso(); else if (pt === 'atras') tabla(a0); else if (pt === 'frente') tabla(a1);
    else if (pt.startsWith('asiento')) asiento(+pt.slice(7)); else if (pt.startsWith('respaldo')) respaldo(+pt.slice(8)); return; }
  const cer = H(L(0, 1, 0)) > H(L(0, -1, 0)) ? 1 : -1, fr = H(L(1, 0, 0)) > H(L(0, 0, 0));
  piso(); rueda(-cer * RB); vara(-cer * 11.5); lado(-cer * B); tabla(fr ? a0 : a1); AS.forEach((_, k) => asiento(k)); AS.forEach((_, k) => respaldo(k)); tabla(fr ? a1 : a0); lado(cer * B); vara(cer * 11.5); rueda(cer * R);
}
// el papel (granos), para el fondo
// (una vez por tamaño: son miles de granos; después, se copia)
let PAPEL = null;
function papel(c, w, h){
  const T = c.getTransform?.(); if (typeof document === 'undefined' || !T || T.b || T.c || T.e || T.f) return granos(c, w, h);
  const k = [w, h, T.a, T.d].join(); if (PAPEL?.k !== k) { const l = document.createElement('canvas'); l.width = Math.max(1, Math.ceil(w * T.a)); l.height = Math.max(1, Math.ceil(h * T.d)); const G = l.getContext('2d'); G.setTransform(T.a, 0, 0, T.d, 0, 0); granos(G, w, h); PAPEL = { k, l }; }
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(PAPEL.l, 0, 0); c.restore(); }
function granos(c, w, h){
  c.fillStyle = '#f6efdf'; c.fillRect(0, 0, w, h); const r = rng(5);
  for (let n = 0; n < w * h / 60; n++) { c.fillStyle = r() < .5 ? `rgba(90,60,30,${r() * .08})` : `rgba(255,250,235,${r() * .12})`; c.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); }
}
// una cosa suelta en el mundo, sin nadie (los muebles de una escena): ob { cosa, en: [x, y, z] en el mundo, giro: en
// grados, hacia dónde va su eje a, y lo suyo }; o: { x, y, s, t } como al dibujar a alguien
// (con «partes»: no la dibuja, deja sus piezas —o ella entera, con profundidad d— en la lista, para ordenarlas con las
// de las personas)
function mueble(c, ob, o = {}, partes, d){
  const s = o.s || 2; K = s / 2; KL = trazo(K); boil = Math.floor((o.t || 0) * 6);
  const P = proyeccion(o, s);
  const g = (ob.giro || 0) * RAD, ex = [Math.cos(g), Math.sin(g), 0], ey = [-Math.sin(g), Math.cos(g), 0], w = ob.en;
  const L = (a, b, z) => sum(w, sum(sum(por(ex, a), por(ey, b)), [0, 0, z]));
  const V = haciaElOjo(o, L(0, 0, (ob.alto || 20) / 2)), sEn = q => o.pers ? s * Math.max(6, E.profDe(o.pers, w)) / Math.max(6, E.profDe(o.pers, q)) : s;   // (sEn: el grueso de cada pieza, a la distancia de esa pieza)
  if (!partes) return suelta(c, ob, L, P, s, o.t || 0, V);
  if (ob.cosa === 'alfombra' || ob.cosa === 'agua') d = -1e9;   // (en el suelo: antes que todo lo que se para encima)
  const pz = piezas(ob), n0 = partes.length;
  const capa = {};   // (una capa por cosa y por cuadro: la comparten sus piezas)
  // (cada pedazo de la tabla de la mesa sabe qué parte ocupa: quien está entre la mesa y otro sentado a ella queda delante de uno y detrás de la otra)
  const ocupa = parte => { if (ob.cosa !== 'mesa' || !parte.startsWith('tabla')) return undefined; const q = baldosa(ob, +parte.slice(5)), al = ob.alto || 25, z0 = al - (ob.mantel ? 8 : 2); return [[0, 2], [1, 2], [1, 3], [0, 3]].flatMap(([i, j]) => [L(q[i], q[j], z0), L(q[i], q[j], al)]); };
  if (pz) for (const [q, parte] of pz) partes.push({ ocupa: ocupa(parte), hoja: parte.startsWith('hoja') ? +parte.slice(4) : 0, d: E.hondura(L(...q)), f: () => suelta(c, { ...ob, parte, capa }, L, P, /^tabla|^cuerpo/.test(parte) ? s : sEn(L(...q)), o.t || 0, V) });
  /* (lo que hay sobre la mesa: cada cosa entera y una sola vez —si la dibujara cada baldosa, saldría cortada o doble—, después de las baldosas
     que toca en la pantalla; no de toda la tabla: la botella quedaría sobre la cara de quien está sentado más acá) */
  if (pz && ob.cosa === 'mesa' && ob.cosas?.length) { const al = ob.alto || 25, ve = p => !o.pers || E.profDe(o.pers, p) > 6, hull = Q => Q.every(ve) ? casco(Q.map(P)) : null, T = partes.slice(n0).filter(x => x.ocupa).map(x => ({ d: x.d, h: hull(x.ocupa) })), antes = [];
    for (const [a, b, cosa, n, pico] of [...ob.cosas].sort((p, q) => E.hondura(L(p[0], p[1], al)) - E.hondura(L(q[0], q[1], al)))) { const en = L(a, b, al + .1), R = 3.2, caja = [0, 14].flatMap(z => [[-R, -R], [R, -R], [R, R], [-R, R]].map(([u, v]) => L(a + u, b + v, al + z))), h = hull(caja);
      let m = E.hondura(en); for (const q of T) if (!h || !q.h || seTapan(h, q.h) > 0) m = Math.max(m, q.d + .02); for (const q of antes) if (!h || !q.h || seTapan(h, q.h) > 0) m = Math.max(m, q.d + 1e-3); antes.push({ d: m, h });
      partes.push({ d: m, ocupa: caja, sobre: E.hondura(en), f: () => encima(c, cosa, en, P, sEn(en), n, pico) }); } }
  if (!pz) partes.push({ d: d ?? E.hondura(w), f: () => suelta(c, ob, L, P, s, o.t || 0, V) });
  conLapiz(partes, n0);
}
/* QUIÉN TAPA A QUIÉN. Cada pieza va por la distancia de su centro, y con cosas grandes eso falla: el centro de una mesa larga
   queda más cerca que una silla que está delante de ella. Entre dos cosas que no se tocan hay siempre una recta en el piso
   que las separa: la que queda del lado del ojo va delante, entera. Lo que se toca —quien está sentado, su silla y la mesa—
   se mueve junto y sigue pieza por pieza.
   grupos: [{ es: sus cuatro esquinas en el piso, z, alto, items: sus piezas de la lista }]; ojo: [x, y] (muy lejos, si no hay
   perspectiva); Pt: del mundo a la pantalla; ve: si un punto está delante del ojo. Cambia la «d» de las piezas */
// (el piso de una pieza —sus esquinas, en el mundo—, en la pantalla, sin lo que queda detrás del ojo)
const piso = (Q, Pt) => { const out = [], d = Q.map(q => E.perspectiva() ? E.prof(q) - 5 : 1); Q.forEach((p, i) => { const k = (i + 1) % Q.length; if (d[i] >= 0) out.push(p); if ((d[i] >= 0) !== (d[k] >= 0)) { const u = d[i] / (d[i] - d[k]); out.push(p.map((v, m) => v + (Q[k][m] - v) * u)); } }); return out.length > 2 ? out.map(Pt) : null; };
const casco = P => { P = [...P].sort((a, b) => a[0] - b[0] || a[1] - b[1]); const m = L => { const o = []; for (const p of L) { while (o.length > 1 && (o[o.length - 1][0] - o[o.length - 2][0]) * (p[1] - o[o.length - 2][1]) - (o[o.length - 1][1] - o[o.length - 2][1]) * (p[0] - o[o.length - 2][0]) <= 0) o.pop(); o.push(p); } o.pop(); return o; }; return [...m(P), ...m(P.reverse())]; };
const seTapan = (A, B) => { let m = 1e9; for (const Q of [A, B]) for (let i = 0; i < Q.length; i++) { const a = Q[i], b = Q[(i + 1) % Q.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / l, ny = (a[0] - b[0]) / l; let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
  for (const q of A) { const v = q[0] * nx + q[1] * ny; if (v < a0) a0 = v; if (v > a1) a1 = v; } for (const q of B) { const v = q[0] * nx + q[1] * ny; if (v < b0) b0 = v; if (v > b1) b1 = v; } m = Math.min(m, Math.min(a1, b1) - Math.max(a0, b0)); if (m <= 0) return m; } return m; };   // (cuántos píxeles se tapan)
function delante(A, B, ojo){ for (const [X, Y, si] of [[A, B, 1], [B, A, -1]]) for (let i = 0; i < 4; i++) { const a = X[i], b = X[(i + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, f = q => ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0])) / l; if (Y.every(q => f(q) <= .3)) return f(ojo) >= 0 ? si : -si; } return 0; }   // (1: A delante; −1: B; 0: se tocan)
const esquinas = (en, giro, c, h) => { const g = (giro || 0) * RAD, C = Math.cos(g), S = Math.sin(g); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const u = c[0] + a * h[0], v = c[1] + b * h[1]; return [en[0] + u * C - v * S, en[1] + u * S + v * C]; }); };
const ALTOS = { silla: 25, sofa: 20, cama: 20, mantequera: 18, fregadero: 26, estufa: 30, banquito: 9 };
/* LAS SILLAS, GUARDADAS: mientras nadie las usa, metidas bajo su mesa, con el respaldo asomado; cuando alguien viene a
   sentarse, sale. acomoda(muebles, quien, dt): quien(m) dice adónde sale —[x, y], y a qué altura se sienta— o null */
const huellaDe = m => m.metida ? { c: [-6.2, 0], h: [.6, 6.5] } : m.huella;   // (guardada, lo que estorba es el respaldo)
function guardada(m, muebles){
  if (m.mete) return m.mete; const [x, y] = m.casa, g = (m.giro || 0) * RAD, u = [Math.cos(g), Math.sin(g)]; let mejor = null;
  for (const n of muebles) { if (n.cosa !== 'mesa' || n.lugar !== m.lugar || (n.piso ?? n.area) !== (m.piso ?? m.area)) continue; const d = [n.en[0] - x, n.en[1] - y], a = d[0] * u[0] + d[1] * u[1], l = Math.abs(d[0] * u[1] - d[1] * u[0]), q = ((n.giro || 0) * RAD) - g, C = Math.abs(Math.cos(q)), S = Math.abs(Math.sin(q)), A = n.ma || 24, B = n.mb || 12, h = A * C + B * S, w = A * S + B * C;
    if (a > 0 && a < h + 22 && l < w && (!mejor || a < mejor.a)) mejor = { a, mueve: Math.max(0, a - h + Math.min(4.5, h - 7)) }; }
  return m.mete = mejor ? [x + u[0] * mejor.mueve, y + u[1] * mejor.mueve] : [x, y]; }
function acomoda(muebles, quien, dt){
  for (const m of muebles) { if (m.cosa !== 'silla') continue; m.casa ||= [m.en[0], m.en[1]]; const s = guardada(m, muebles), q = quien(m), a = q?.en || (q ? m.casa : s), k = dt == null ? 1 : Math.min(1, dt * (q ? 9 : 5));
    m.en = [m.en[0] + (a[0] - m.en[0]) * k, m.en[1] + (a[1] - m.en[1]) * k, m.en[2] || 0];
    m.metida = !q && (s[0] !== m.casa[0] || s[1] !== m.casa[1]) && Math.hypot(m.en[0] - s[0], m.en[1] - s[1]) < 5;
    const h = Math.max(ASIENTO_SILLA, q?.alto || 0); m.asiento = (m.asiento || ASIENTO_SILLA) + (h - (m.asiento || ASIENTO_SILLA)) * k; m.alto = ASIENTO_SILLA + 21 + (m.asiento - ASIENTO_SILLA) * .6; } }
// (en la lista de lo que se dibuja: el respaldo de una silla guardada es una cosa aparte; el asiento, justo antes que su mesa)
// (las puertas abiertas del armario, cada una una cosa aparte: quien está entre las dos queda detrás de la de acá y delante de la de allá)
const hojasDe = (m, ab = +(m.dyn?.abierto ?? m.abierto) || 0) => { if (!m.puertas || ab < .05) return []; const A = m.a / 2, B = m.b / 2, th = 105 * RAD * Math.min(1, ab), W = A - .5; return [-1, 1].map(sg => { const hx = sg * (A - .3), x1 = hx - sg * Math.cos(th) * W, y1 = -B - .1 - Math.sin(th) * W, l = Math.hypot(x1 - hx, y1 + B + .1) || 1, n = [-(y1 + B + .1) / l * .2, (x1 - hx) / l * .2];
  return { sg, es: [[hx - n[0], -B - .1 - n[1]], [x1 - n[0], y1 - n[1]], [x1 + n[0], y1 + n[1]], [hx + n[0], -B - .1 + n[1]]].map(([u, v]) => esquinas(m.en, m.giro, [u, v], [0, 0])[0]) }; }); };
function gruposDe(m, z, items){ const H = hojasDe(m), G = [grupoDe(m, z, H.length ? items.filter(x => !x.hoja) : items)]; for (const h of H) { const L = items.filter(x => x.hoja === h.sg); if (L.length) G.push({ es: h.es, z, alto: m.alto, items: L, puerta: m }); } return G; }
function grupoDe(m, z, items){ const h = huellaDe(m); return { es: esquinas(m.en, m.giro, h.c, h.h), z, alto: m.alto || ALTOS[m.cosa] || 20, m, items: m.metida ? items.slice(1) : items, bajo: m.metida ? items[0] : null }; }
function ordenar(grupos, ojo, Pt, ve){
  // (el sofá es una sola pieza: mirado por delante, quien está sentada en él va entera después, no con el respaldo entre el pecho y los brazos)
  for (const o of grupos) if (o.m?.cosa === 'sofa' && o.items.length) { const g = (o.m.giro || 0) * RAD, b = (ojo[1] - o.m.en[1]) * Math.cos(g) - (ojo[0] - o.m.en[0]) * Math.sin(g); if (b > 5) continue; const h = Math.max(...o.items.map(x => x.d));
    for (const p of grupos) { if (p.m || p.z !== o.z || !p.items.length || delante(p.es, o.es, ojo)) continue; const falta = h + .01 - Math.min(...p.items.map(x => x.d)); if (falta > 0) for (const x of p.items) x.d += falta; } }
  ordena(grupos, ojo, Pt, ve);
  const sobre = sobreLaTabla(grupos, Pt, ve);
  for (const o of grupos) if (o.bajo) { const M = grupos.filter(n => n.m?.cosa === 'mesa' && n.m.lugar === o.m.lugar && n.z === o.z && n.items.length).sort((a, b) => Math.hypot(a.m.en[0] - o.m.en[0], a.m.en[1] - o.m.en[1]) - Math.hypot(b.m.en[0] - o.m.en[0], b.m.en[1] - o.m.en[1]))[0]; if (M) o.bajo.d = Math.min(...M.items.map(x => x.d)) - .005; }
  return sobre; }
/* (quien está al otro lado de la mesa —de pie o sentado— va entero detrás de ella; pero la mano que pone la taza, o sirve, o levanta el vaso, está encima
   de la tabla: ese brazo, desde donde pasa el borde, y lo que tiene, se pintan otra vez después de la tabla —y antes de lo que hay más acá sobre ella—;
   el codo, que queda detrás y más abajo, sigue tapado. Devuelve esos trozos, para la lista) */
function sobreLaTabla(grupos, Pt, ve){ const sale = [];
  for (const M of grupos) { if (M.m?.cosa !== 'mesa' || !M.items.length) continue; const m = M.m, al = m.alto || 25, g = (m.giro || 0) * RAD;
    const encimaDe = (p, e = .6) => { const dx = p[0] - m.en[0], dy = p[1] - m.en[1]; return Math.abs(dx * Math.cos(g) + dy * Math.sin(g)) < (m.ma || 24) + e && Math.abs(dy * Math.cos(g) - dx * Math.sin(g)) < (m.mb || 12) + e && p[2] > al - .5; };
    for (const o of grupos) { if (o.m || o.z !== M.z) continue; for (const x of o.items) { if (!x.mano || !encimaDe(x.mano, 1)) continue;
      const h = E.hondura([x.mano[0], x.mano[1], al + M.z]), d = Math.max(...M.items.filter(y => !y.sobre || y.sobre < h).map(y => y.d)); if (x.d > d) continue;
      let t = 1; while (t > 0 && encimaDe(x.codo.map((v, i) => v + (x.mano[i] - v) * (t - .05)))) t -= .05;
      const at = t => { const p = x.codo.map((v, i) => v + (x.mano[i] - v) * t); return [p[0], p[1], p[2] + M.z]; }, d1 = d + .004 + (x.d - o.d0) * 1e-5; if (t <= .01) { x.d = d1; continue; }
      if (ve && !(ve(at(t)) && ve(at(1)))) continue; const a = Pt(at(t)), b = Pt(at(1)), l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 1) { x.d = d1; continue; }
      const u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], R = 4000, c = x.c, f = x.f; sale.push({ ...x, d: d1, f: () => { c.save(); c.beginPath(); [[0, -R], [R, -R], [R, R], [0, R]].forEach(([p, q], i) => { const X = [a[0] + u[0] * p - u[1] * q, a[1] + u[1] * p + u[0] * q]; i ? c.lineTo(...X) : c.moveTo(...X); }); c.closePath(); c.clip(); f(); c.restore(); } }); } } }
  return sale; }
function ordena(grupos, ojo, Pt, ve){
  const G = grupos.filter(o => o.items.length); for (const o of G) { const T = o.es.flatMap(([x, y]) => [[x, y, o.z], [x, y, o.z + o.alto]]); o.casco = ve && !T.every(ve) ? null : casco(T.map(Pt)); o.junto = o; o.d0 = Math.min(...o.items.map(x => x.d)); o.d1 = Math.max(...o.items.map(x => x.d)); o.mas = 0; }
  const raiz = o => { while (o.junto !== o) o = o.junto; return o; }, R = [], pasa = (X, Y) => R.some(([x, y]) => raiz(x) === X && raiz(y) === Y);
  for (let i = 0; i < G.length; i++) for (let j = 0; j < i; j++) { const A = G[i], B = G[j]; if (A.z !== B.z || !A.casco || !B.casco || seTapan(A.casco, B.casco) < 1) continue; const f = delante(A.es, B.es, ojo); if (!f) raiz(A).junto = raiz(B); else R.push(f > 0 ? [A, B] : [B, A]); }
  /* (entre dos que se tocan: quien pasa por detrás de la mesa va delante de quien está sentado al otro lado, y detrás de la mesa. Los dos juntos
     se ordenan como uno solo, y no hay cómo: entonces va metido entre medio —después del último de atrás—, y lo que lo tapa, después de él) */
  for (let n = 0; n < 6; n++) { const c = R.find(([x, y]) => raiz(x) !== raiz(y) && pasa(raiz(y), raiz(x))); if (!c) break;
    const de = r => G.filter(o => raiz(o) === r), lista = L => L.flatMap(o => o.items.map(x => ({ x, o }))).sort((a, b) => a.x.d - b.x.d); let X = de(raiz(c[0])), U = de(raiz(c[1])); if (X.reduce((a, o) => a + o.items.length, 0) > U.reduce((a, o) => a + o.items.length, 0)) [X, U] = [U, X];
    const LX = lista(X), LU = lista(U), atras = q => R.some(([x, y]) => X.includes(x) && y === q.o), tapa = q => R.some(([z, x]) => z === q.o && X.includes(x) && (!q.x.ocupa || !ve || !q.x.ocupa.every(ve) || seTapan(casco(q.x.ocupa.map(Pt)), x.casco) > 0));
    let p = -1; LU.forEach((q, i) => { if (atras(q)) p = i; }); const antes = LU.slice(0, p + 1), sube = antes.map(q => !atras(q) && tapa(q)); let d = -1e18;
    for (const q of [...antes.filter((q, i) => !sube[i]), ...LX, ...antes.filter((q, i) => sube[i]), ...LU.slice(p + 1)]) d = q.x.d = Math.max(q.x.d, d + 1e-4);
    raiz(X[0]).junto = raiz(U[0]); for (const o of [...X, ...U]) { o.d0 = Math.min(...o.items.map(x => x.d)); o.d1 = Math.max(...o.items.map(x => x.d)); } }
  for (let n = 0, cambia = true; cambia && n < 12; n++) { cambia = false; for (const [X, Y] of R) { const x = raiz(X), y = raiz(Y); if (x === y) continue; const falta = Y.d1 + y.mas - X.d0 - x.mas; if (falta >= 0) { x.mas += falta + .02; cambia = true; } } }
  for (const o of G) { const m = raiz(o).mas; if (m) for (const x of o.items) x.d += m; } }
// (el sombrero que cuelga de una clavija, a z de alto: la copa hacia la pieza, el ala contra la pared)
const CUELGA = { b: 4.1, z: 47.5 }, sombreroDe = av => av?.look.hatCinta ? { cinta: av.look.hatCinta, rad: E.armar(av, E.POSTURAS.de_pie).m.cabeza } : null;
const ASIENTO_SILLA = 11.5, ASIENTO_SOFA = 12.5;   // (la altura de lo que se sienta: quien se sienta en una silla o el sofá queda con el trasero ahí)
const EN_LA_PARED = new Set(['ventana', 'espejo', 'estante', 'cuadro', 'perchero']);   // (lo que cuelga de un muro: con el ojo adentro, va con la perspectiva del muro)
return { sombreroDe, testigo, piso, cuadro, enMano, forma, asentando, tomas, LARGO_UTIL, AGARRE, cesta, vestir, libro, FORMAS, CARAS, caraDe, alHablar, CABALLO_BOCA, CARRO, EN_LA_PARED, ASIENTO_SILLA, ASIENTO_SOFA, dibujar, mueble, proyeccion, ordenar, esquinas, acomoda, huellaDe, grupoDe, gruposDe, hojasDe, ALTOS, casco, seTapan, delante, mariposa, ALAS: Object.keys(ALAS), sobreMesa, papel, sketch, blob, ell, linea, INK, viento, soplar, vaiven, hojea };
});

/* LO DE AFUERA, EN LAS ESCENAS (escena.html): el mismo del juego —mapa3d.js: el pasto, el Camino, el arroyo y su puente, los árboles, el granero, el
   patio—, corrido hasta la casa de la escena, que es la misma (mismo plano, misma escala).
   Alrededores.crear(CASA) → {
     delMapa(mx, my)     de px del mapa original al mundo de la escena
     celdas              dónde queda, sobre el Camino, cada cuadrante por el que se pasa al ir y venir
     porElCamino(a, b)   de a hasta b: los recodos del Camino que hay en el medio, y b
     suelo(…), cosas(…)  lo pintado en el suelo, y lo que se para en él —a la lista del pintor—
     tapa(p)             ¿lo tapa un árbol?
     porElVano(…)        lo que se ve por una puerta o una ventana } */
'use strict';
const Alrededores = (() => {
function crear(CASA){
  const E = Esqueleto, D = Dibujo, o0 = CASA.enPlano(0, 0, 0), DX = o0[0] + 130, DY = o0[1] - 486, aca = ([x, y]) => [x + DX, y + DY];   // (en el juego, el plano empieza en [-130, 486])
  const MAPA = Mapa3D.crear({}), copia = m => m.aca ||= { ...m, en: [...aca(m.en), 0], dyn: {} }, CERCA = [];
  const PATIO = [...Mapa3D.patio(), { id: 'vaca', cosa: 'vaca', en: [-240, 336, 0], giro: 15 }].filter(m => m.cosa !== 'nada').map(copia), LEJOS = m => m.cosa === 'lago' || m.cosa === 'nada' || m.cosa === 'pato';
  CASA.paisaje = null; if (typeof window !== 'undefined') window.PASTO_FUERA = '#86b058';   // (por las ventanas, lo mismo que se ve al salir)
  const CAMINO = [[110, 184], [255, 148], [360, 84], [640, 38], [1280, 6], [1440, 13], [2000, 38], [2560, 86], [3040, 150]];   // (de la puerta de la cocina hasta lo de los Barry)
  const porElCamino = (a, b) => { const A = [a[0] - DX, a[1] - DY], B = [b[0] - DX, b[1] - DY], s = Math.sign(B[0] - A[0]); if (Math.hypot(B[0] - A[0], B[1] - A[1]) < 90 || A[1] > 300 || B[1] > 300) return [b];
    const L = CAMINO.filter(p => (p[0] - A[0]) * s > 25 && (B[0] - p[0]) * s > 25); if (s < 0) L.reverse(); return [...L.map(aca), b]; };
  const alcance = (s, W, H) => Math.max(MAPA.LEJOS, Math.min(1500, Math.hypot(W / 2 / s, H * .62 / s / Math.max(.3, Math.abs(Math.sin(E.camara.alto * Math.PI / 180)))) + 110)), cerca = (x, y, r) => { MAPA.cerca(CERCA, x - DX, y - DY, r); return [...PATIO, ...CERCA.filter(m => !LEJOS(m)).map(copia)]; };
  let VEO = [];
  function suelo(g, P, cx, cy, s, W, H, t){ const Q = p => P([p[0] + DX, p[1] + DY, p[2] || 0]), x = cx - DX, y = cy - DY, r = alcance(s, W, H); VEO = cerca(cx, cy, r);
    MAPA.pasto(g, Q, null, x, y, s, W, H); MAPA.suelo(g, Q, null, x, y, s, t); MAPA.matas(g, Q, null, x, y, s, W, H, r, (u, v) => MAPA.hayPasto(u, v) && !CASA.dentro(...CASA.delPlano(u + DX, v + DY))); }
  function cosas(g, { o, s, W, H, Ppt, dpr }, L){ for (const m of VEO) { const q = Ppt(m.en), k = m.cosa === 'edificio' ? 3 : m.k > 1 ? m.k : 1; if (q[0] < -75 * s * k || q[0] > W + 75 * s * k || q[1] < -45 * s * k || q[1] > H + 95 * s * k) continue;
    if (m.cosa === 'edificio') { Casa.dibujar3d(g, Casa.vecina(m), o, L, 'afuera', E); continue; }
    const n = L.length; if (MAPA.lejano(m, o, L, D, dpr)) { const c = L[n], f = c.f; c.f = () => f(g); continue; } D.mueble(g, m, o, L); } }
  /* (¿un árbol entre el ojo y ese punto? la copa, en la pantalla: una bola a media altura) */
  const tapa = p => { const q = E.pantalla(p), d = E.hondura(p); return VEO.some(m => { if (m.cosa === 'letrero') { const c = E.pantalla([m.en[0], m.en[1], 34]); return E.hondura(m.en) > d && Math.abs(c[0] - q[0]) < 26 && Math.abs(c[1] - q[1]) < 30; } if (m.cosa !== 'arbol' || Math.hypot(m.en[0] - p[0], m.en[1] - p[1]) > 260 || E.hondura(m.en) <= d) return false; const k = m.k || 1, c = E.pantalla([m.en[0], m.en[1], 62 * k]), t = E.pantalla(m.en); return Math.hypot(c[0] - q[0], c[1] - q[1]) < 42 * k || (Math.abs(t[0] - q[0]) < 9 * k && q[1] < t[1] && q[1] > c[1]); }); };
  function porElVano(g, { o, s, Ppt, marco, sinP, vano, dist }, L){ const c = CASA.enPlano(0, 130, 143); for (const m of cerca(c[0], c[1], 1100)) { const p = E.prof(m.en); if (p < 12) continue; const q = Ppt(m.en), k = m.cosa === 'edificio' ? 3 : m.k > 1 ? m.k : 1, r = 80 * s * dist / p * k;
    if (vano && (q[0] < vano[0] - r || q[0] > vano[2] + r || q[1] < vano[1] - r * .3 || q[1] > vano[3] + 2 * r)) continue; if (m.cosa === 'edificio') { Casa.dibujar3d(g, Casa.vecina(m), o, L, 'afuera', E); continue; }
    const fr = marco(m.en, m.en); if (!fr) continue; const n = L.length; sinP(() => D.mueble(g, m, { ...o, x: fr.x, y: fr.y, s: fr.s, pers: fr.pers }, L, E.hondura(m.en))); for (let i = n; i < L.length; i++) { const f = L[i].f; L[i].f = () => sinP(f); } } }
  return { delMapa: (mx, my) => aca([mx - 1760, 5334 - my]), celdas: { 'c:4,2': aca([165, 505]), 'c:5,2': aca([255, 148]), 'c:6,2': aca([360, 84]), 'c:7,2': aca([640, 38]) }, porElCamino, suelo, cosas, porElVano, tapa };
}
return { crear };
})();

/* DIVERTIRSE SOLA, en los dos playgrounds: juega las diversiones de docs/lenguaje/vidas/diversiones.ts —una, o todas mezcladas,
   «a su aire»— y mueve las mariposas. No sabe de cuerpos ni de mapas: se los da quien lo usa (m, más abajo).
   Nada está pauteado: qué sigue depende de lo que tiene cerca, de lo que hizo recién, de si viene cansada o con ganas de
   correr, de lo que se está imaginando y del azar; a mitad de algo puede cruzarse una mariposa (y después, quizás, vuelve);
   la manera de andar se le pega de una cosa a la otra; y lo que se imagina tiñe lo que hace mientras le dura.
   m: { u: px por unidad del cuerpo, pos(): {x, y}, afuera(), puede(): ¿se la maneja a pie?, quien(): 'ana'…,
        hay(sitio), sitio(sitio, otro): { x, y, rumbo, ref } —otro: distinto del de antes—, ir(sitio, luego), irA(x, y, luego),
        libre(x, y), entorno(): qué tiene cerca —[tipo, ref]—, manera(estilo), corta(), quieta(), haciendo(): el gesto o la acción,
        postura(): la de ahora, ponerPostura(p), gesto(n), accion(n), salta(), lleva(): ¿el libro?, trae(luego), suelta(luego),
        corona(si), mano(l): [x, y, z] o null, decir(t, piensa) } */
(function (raiz) {
const azar = L => L[Math.floor(Math.random() * L.length)], entre = ([a, b]) => a + Math.random() * (b - a), hyp = Math.hypot;

// ---------------------------------------------------------------- las mariposas
/* flores(): los sitios donde se posan [[x, y, alto]]; u: px por unidad; norte: hacia dónde crece y (1 en el 3D, −1 en el mapa).
   Vuelan de flor en flor, a saltos; si alguien se les acerca rápido, se van; de puntillas, la dejan acercarse */
function Mariposas({ n = 5, flores, rincones = [0], guia = 19, u, norte = 1 }){   // (rincones: qué sitios de flores() son los suyos —ahí casi siempre hay varias—; guia: a qué velocidad va la que alguien sigue)
  const col = ['naranja', 'celeste', 'amarilla', 'blanca', 'rosada'], L = [];
  for (let i = 0; i < n; i++) { const f = flores()[rincones[i % rincones.length]]; L.push({ i, casa: rincones[i % rincones.length], color: col[i % 5], x: f[0] + (Math.random() - .5) * 30 * u, y: f[1] + (Math.random() - .5) * 20 * u, z: 12, va: Math.random() * 360, abre: .5, meta: null, posada: 0, fase: Math.random() * 9 }); }
  const lejos = (b, d) => { const o = flores().filter(f => hyp(f[0] - b.x, f[1] - b.y) > d * u); return Math.random() < .75 ? flores()[b.casa] : azar(o.length ? o : flores()); };
  /* siempre hay mariposas en el campo, sobre todo en sus rincones; no siempre cerca de quien juega: cada tanto, si quien juega está sola hace rato, pasa una */
  let tPasa = 12; const CERCA = 100, LEJOS = 230; const dist = (b, q) => hyp(b.x - q.x, b.y - q.y) / u;
  const bordea = (b, q, r) => { const a = Math.random() * 6.283; b.x = q.x + Math.cos(a) * r * u; b.y = q.y + Math.sin(a) * r * u; b.z = 24; b.va = Math.atan2(q.x - b.x, (q.y - b.y) * norte) * 180 / Math.PI; b.posada = 0; };
  function pasa(q){ const b = L.filter(b => !b.mano && !b.guia).sort((a, b) => dist(a, q) - dist(b, q))[0]; if (!b || dist(b, q) < CERCA) return; if (dist(b, q) > LEJOS) bordea(b, q, 200); b.posada = 0; b.huye = false; b.meta = cercaDe(q); }
  function cercaDe(q){ const F = flores().filter(f => hyp(f[0] - q.x, f[1] - q.y) < 90 * u); if (F.length && Math.random() < .6) return azar(F); const a = Math.random() * 6.283, r = (25 + Math.random() * 45) * u; return [q.x + Math.cos(a) * r, q.y + Math.sin(a) * r, 16 + Math.random() * 14, true]; }   // (true: en el aire, no se posa)
  function cuadro(dt, quien){ if (quien && (tPasa -= dt) <= 0) { tPasa = 20 + Math.random() * 30; pasa(quien); }
    for (const b of L) { b.fase += dt;
      if (b.mano) { const h = b.mano(); if (h) { const k = Math.min(1, dt * (b.enMano ? 30 : 3.2)); b.x += (h[0] - b.x) * k; b.y += (h[1] - b.y) * k; b.z += (h[2] + 1 - b.z) * k; const d = hyp(h[0] - b.x, h[1] - b.y) / u + Math.abs(h[2] + 1 - b.z); if (d < 2) b.enMano = true; b.abre = b.enMano ? .5 + .45 * Math.sin(b.fase * 2.2) : .5 + .5 * Math.sin(b.fase * 24); continue; } b.mano = null; b.enMano = false; }
      const d = quien ? hyp(quien.x - b.x, quien.y - b.y) / u : 1e9, susto = quien && d < (quien.suave ? 5 : 15) && quien.v > (quien.suave ? 24 : 9);
      if (b.posada > 0) { b.posada -= dt; b.abre = .5 + .48 * Math.sin(b.fase * 1.7); if (!susto && b.posada > 0) continue; b.posada = 0; b.meta = null; }
      if (!b.meta || susto && !b.huye) { const f = b.guia ? b.guia() : quien && !susto && d < CERCA && Math.random() < .4 ? cercaDe(quien) : lejos(b, 25); b.meta = f.slice(); b.huye = susto; }
      const dx = b.meta[0] - b.x, dy = b.meta[1] - b.y, l = hyp(dx, dy) / u, cerca = l < 9; if (b.meta[3] && l < 9) { b.meta = null; b.huye = false; continue; } if (l < 1.5 && Math.abs(b.meta[2] - b.z) < 1.5) { b.posada = b.guia ? 1.5 + Math.random() * 3 : 3 + Math.random() * 9; b.z = b.meta[2]; b.meta = null; b.huye = false; continue; }
      const quiere = Math.atan2(dx, dy * norte) * 180 / Math.PI + (cerca ? 0 : 55 * Math.sin(b.fase * 1.9 + b.i) + 25 * Math.sin(b.fase * 4.3)), g = ((quiere - b.va + 540) % 360) - 180; b.va += g * Math.min(1, dt * 4);
      const v = (cerca ? Math.max(4, l * 2.2) : b.huye ? 34 : b.guia ? guia : 15) * u * dt, r = b.va * Math.PI / 180; if (cerca) { b.x += dx / (l * u || 1) * v; b.y += dy / (l * u || 1) * v; } else { b.x += Math.sin(r) * v; b.y += Math.cos(r) * norte * v; }
      const alto = cerca ? b.meta[2] + l * .6 : 20 + 9 * Math.sin(b.fase * 1.3 + b.i * 2) + 3 * Math.sin(b.fase * 7); b.z += (alto - b.z) * Math.min(1, dt * 2.5); b.abre = .5 + .5 * Math.sin(b.fase * 22); } }
  return { L, cuadro, flores, rumbo: (x, y, b) => (Math.atan2(b.x - x, (b.y - y) * norte) * 180 / Math.PI + 360) % 360, cerca: (x, y) => { const q = { x, y }, b = L.slice().sort((a, b) => dist(a, q) - dist(b, q))[0]; if (dist(b, q) > 150) { bordea(b, q, 130); b.meta = null; } return b; } }; }

const GRUPOS = { andar: '🚶 Andar de otra manera', animales: '🦋 Mariposas y animales', agua: '💧 El agua', flores: '🌸 Flores y árboles', mirar: '☁ Sentarse a mirar', palabras: '📖 Leer, escribir, decir', imaginar: '👑 Imaginarse que es otra', cuerpo: '🤸 Con el cuerpo' };
const LEE = /^leer/, ESPERA_IR = 9;   // (los segundos que se queda trabada en un camino antes de dejarlo: mientras avance, que siga, por lejos que quede)

function Diversiones({ D, m, mariposas, barra }){
  const DV = D.diversiones, F = D.fantasias, RT = D.ratos, OC = D.ocurrencias, ids = Object.keys(DV), hechas = new Set(); try { for (const k of JSON.parse(sessionStorage.getItem('avonlea-diversiones') || '[]')) if (DV[k]) hechas.add(k); } catch (e) {}
  let S = null, modo = null, ganas = .6, fant = null, tFant = 0, pegada = null, tPeg = 0, fija = null, ultimas = [], ultGrupo = null, pendiente = null, prefiere = null, tDicho = 0, tBicho = 0, t = 0, quieta = 0, tocoAlgo = false, sola = true, tCorona = 0, tPausa = 0, ficha = 0, rato = null, ratosHechos = [];
  // (qué manera de andar: la del paso; si no, la de lo que se imagina; si no, la que se le pegó de antes; si no, la suya)
  const estilo = como => como || (fant && Math.random() < .8 ? azar(F[fant].anda) : pegada && t < tPeg ? pegada : null) || fija;
  const primero = d => { for (const p of d.hace) if (p.va) return p.va; return null; };
  const puede = id => { const d = DV[id]; if (id === 'corona' && t < tCorona) return false; return d.hace.every(p => !p.va || m.hay(p.va)) && d.hace.every(p => !p.sigue || mariposas.L.length) && (m.afuera() || !!primero(d)); };
  /* UN RATO LARGO (docs/lenguaje/vidas/diversiones.ts): de cinco a diez minutos con lo mismo. Vuelve una y otra vez a sus juegos
     preferidos, entremedio hace otros parecidos —sin orden—, cada uno dura lo suyo, y entre uno y otro se toma un respiro */
  const sePuede = L => L.filter(puede);
  function eligeRato(){ const L = Object.keys(RT).filter(k => !ratosHechos.includes(k) && RT[k].vuelve.some(puede) && sePuede(RT[k].entremedio).length > 2).map(k => { const r = RT[k], s = primero(DV[r.vuelve[0]]); return [k, (s === 'ventana' ? (m.afuera() ? .35 : 3) : 1) * (r.imagina && r.imagina === fant ? 2 : 1)]; });
    let x = Math.random() * L.reduce((a, q) => a + q[1], 0); for (const [k, w] of L) if ((x -= w) <= 0) return k; return L[0]?.[0] || null; }
  // (preferido: el que se tocó en la lista; es el que más hace)
  function empiezaRato(k, preferido){ const r = RT[k]; rato = { k, r, t: 0, dura: entre(r.dura), vuelve: preferido ? [preferido] : r.vuelve.slice(), entremedio: [...r.vuelve, ...r.entremedio].filter(id => id !== preferido), hizo: [], sin: 0, dicho: new Set(), tPiensa: 24 + Math.random() * 16, empezo: false };
    ratosHechos = [...ratosHechos.filter(q => q !== k), k].slice(-5); if (r.imagina) { fant = r.imagina; tFant = t + rato.dura; } pinta(); }
  function eligeEnRato(){ const R = rato, V = sePuede(R.vuelve), ult = R.hizo.at(-1); let E_ = sePuede(R.entremedio).filter(id => !R.vuelve.includes(id) && !R.hizo.slice(-6).includes(id));
    if (V.length && (!R.hizo.length || !E_.length || (!R.vuelve.includes(ult) && (R.sin >= 2 || Math.random() < .55)))) { R.sin = 0; const o = V.filter(id => id !== ult); return azar(o.length ? o : V); }
    R.sin++; const nuevos = E_.filter(id => !R.hizo.includes(id)); if (nuevos.length) E_ = nuevos; if (!E_.length) return V[0] || null;
    const { x, y } = m.pos(), W = E_.map(id => { const s = primero(DV[id]), q = s && m.sitio(s); return [id, 1 / (1 + (q ? hyp(q.x - x, q.y - y) / (90 * m.u) : .4))]; }); let z = Math.random() * W.reduce((a, q) => a + q[1], 0); for (const [id, w] of W) if ((z -= w) <= 0) return id; return W[0][0]; }
  // (cuánto dura cada paso: lo principal del juego, lo que el rato manda —lo movido, algo menos—; lo de paso, el doble)
  function largo(p, s){ const L = s.hace.filter(q => q.dura), may = L.reduce((a, q) => q.dura[1] > a ? q.dura[1] : a, 0), n = L.filter(q => q.dura[1] >= may * .8).length || 1; if (p.dura[1] < may * .8) return entre(p.dura) * 1.8; return Math.min(Math.max(28, rato.dura - rato.t + 15), Math.max(entre(p.dura), entre(rato.r.cada) * (s.d.ganas === 'activa' ? .65 : 1) * (R_PREF(s.id) ? 1.25 : .85) / n)); }
  const R_PREF = id => rato.vuelve.includes(id);
  function elige(){
    const { x, y } = m.pos(), L = ids.filter(id => !ultimas.includes(id) && puede(id)).map(id => { const d = DV[id], s = primero(d); let w = d.ganas === 'activa' ? .15 + 1.6 * ganas : .15 + 1.6 * (1 - ganas);
      if (d.grupo === ultGrupo) w *= .4; if (!hechas.has(id)) w *= 1.5; if (d.imagina) w *= d.imagina === fant ? 2.6 : fant ? .15 : 1;
      if (m.lleva()) w *= d.hace.some(p => p.trae) ? 5 : 1; else if (d.hace.some(p => p.trae)) w *= .8;
      if (s === 'ventana' || s === 'espejo') w *= m.afuera() ? .3 : 4; else if (!m.afuera()) w *= .5;
      if (s && s !== 'ventana' && s !== 'espejo') { const q = m.sitio(s); if (q) w /= 1 + hyp(q.x - x, q.y - y) / (130 * m.u); }
      if (s === 'agua' || d.hace.some(p => p.sigue)) w *= 1.4; return [id, w]; });
    let r = Math.random() * L.reduce((a, q) => a + q[1], 0); for (const [id, w] of L) if ((r -= w) <= 0) return id; return L[0]?.[0]; }

  function empieza(id, { i = 0, sigue = false } = {}){
    const d = DV[id]; if (!d) return; S = { id, d, hace: d.hace.map(p => p.uno ? azar(p.uno) : p), i: i - 1, p: null, t: 0, dijo: !!sigue, sitio: null };
    if (d.imagina && d.imagina !== fant) { fant = d.imagina; tFant = t + entre(F[fant].dura); }
    ultimas = [...ultimas.filter(k => k !== id), id].slice(-24); pinta(); siguiente(); }
  function termina(){ if (!S) return; const d = S.d; hechas.add(S.id); try { sessionStorage.setItem('avonlea-diversiones', JSON.stringify([...hechas])); } catch (e) {} ultGrupo = d.grupo; ganas = Math.max(0, Math.min(1, ganas + (d.ganas === 'activa' ? -.22 : .2)));
    const an = d.hace.findLast?.(p => p.anda || p.como); if (an && Math.random() < .55) { pegada = an.anda || an.como; tPeg = t + 14 + Math.random() * 20; }
    const una = modo === 'una' && !rato; soltarMariposa(); S = null; if (rato) { tPausa = 1.5 + Math.random() * 5; } else if (una) { modo = null; m.corta(); m.manera(fija); } else { tPausa = Math.random() < .25 ? .8 + Math.random() * 2 : 0; } pinta(); }
  const soltarMariposa = () => { for (const b of mariposas.L) { b.guia = false; if (b.mano) { b.mano = null; b.enMano = false; b.posada = 0; b.meta = null; } } };
  function siguiente(){
    if (!S) return; const s = S; s.i++; s.t = 0; s.fase = null; s.n = 0; const p = s.p = s.hace[s.i]; if (!p) return termina();
    const vale = f => () => { if (S === s && s.p === p) f(); };
    if (m.lleva() && (p.gesto || p.accion || p.salta) && !LEE.test(p.gesto || '')) { s.fase = 'suelta'; return m.suelta(vale(() => { s.t = 0; hacer(p, s, vale); })); }   // (con el libro en la mano no se trenza una corona)
    hacer(p, s, vale); }
  function hacer(p, s, vale){
    s.fase = null; s.t = 0; s.dura = p.dura ? (rato ? largo(p, s) : entre(p.dura)) : 0; s.mo = null; s.tRes = 7 + Math.random() * 7; s.n0 = null;
    if (p.va) { const q = m.sitio(p.va, s.sitio?.ref, prefiere, s.hace[s.i + 1]?.gesto); prefiere = null; if (!q) return termina(); s.sitio = q; const { x, y } = m.pos(); s.fase = 'va';
      if (p.va === 'aqui') return siguiente(); m.manera(estilo(p.como)); return m.ir(q, vale(siguiente)); }
    if (p.anda || p.sigue) { m.manera(p.anda || p.como); s.fase = 'pasea'; s.manera = p.anda || p.como; s.ang = Math.random() * 6.28; if (p.sigue) { const { x, y } = m.pos(); empiezaAcecho(s); } else if (!p.alrededor) pasea(s); else rodea(s); return; }
    if (p.trae) { s.fase = 'va'; m.manera(estilo()); return m.lleva() ? siguiente() : m.trae(vale(siguiente)); }
    if (p.salta) { s.fase = 'salta'; s.n = 0; return; }
    if (p.postura !== undefined) { s.fase = 'gesto'; s.post = p.postura; if (m.postura() !== p.postura) m.ponerPostura(p.postura); return; }
    s.fase = 'gesto'; s.n0 = p.gesto || p.accion; m.manera(fija); if (p.gesto) m.gesto(p.gesto, s.sitio, s.hace.slice(s.i + 1).map(q => q.gesto)); else m.accion(p.accion);
    if (p.gesto === 'mariposa_en_el_dedo') { const { x, y } = m.pos(), b = s.m || mariposas.cerca(x, y); s.m = b; b.guia = false; b.posada = 0; b.enMano = false; b.mano = () => S === s && s.p === p ? m.mano(1) : null; } }
  // (pasear: a un punto cualquiera, más o menos hacia donde iba; dentro de lo que se puede pisar)
  function pasea(s){ const { x, y } = m.pos(), u = m.u; for (let k = 0; k < 26; k++) { const a = s.ang + (Math.random() - .5) * (1.6 + k * .25), r = (45 + Math.random() * 55) * u, q = [x + Math.cos(a) * r, y + Math.sin(a) * r]; if (m.libre(...q)) { s.ang = a; return m.irA(...q, () => {}); } } const c = m.sitio('claro'); if (c) m.irA(c.x, c.y, () => {}); }
  function rodea(s){ const c = s.sitio?.ref?.en ? [s.sitio.ref.en[0], s.sitio.ref.en[1]] : s.sitio?.ref ? [s.sitio.ref.x, s.sitio.ref.y] : null; if (!c) return pasea(s); if (!s.n) { const { x, y } = m.pos(); s.ang = Math.atan2(y - c[1], x - c[0]); } s.n++;
    for (let k = 0; k < 8; k++) { s.ang += .7; const q = [c[0] + Math.cos(s.ang) * 24 * m.u, c[1] + Math.sin(s.ang) * 24 * m.u]; if (m.libre(...q)) return m.irA(...q, () => {}); } }
  /* SEGUIR UNA MARIPOSA: va tras ella sin ruido; si se le va lejos, la alcanza como pueda; cuando se posa en una planta, se arrima
     agazapada, se agacha y la mira de cerca (al_posarse); y al rato la mariposa se vuela, y ella reacciona (al_volar). A veces
     la mariposa la siente antes de tiempo. Mientras vuela cerca, se queda quieta mirándola pasar */
  const VISERA = 'seguir_con_la_mirada';
  function dondeSePosa(b){ const u = m.u, L = mariposas.flores().filter(f => { const l = hyp(f[0] - b.x, f[1] - b.y) / u; return l > 30 && l < 130 && [[14, 0], [-14, 0], [0, 14], [0, -14]].some(([a, c]) => m.libre(f[0] + a * u, f[1] + c * u)); }); if (L.length && Math.random() < .6) return azar(L);
    for (let k = 0; k < 20; k++) { const a = Math.random() * 6.283, r = (40 + Math.random() * 45) * u, q = [b.x + Math.cos(a) * r, b.y + Math.sin(a) * r]; if (m.libre(...q)) return [...q, 3]; } return azar(mariposas.flores()); }
  function empiezaAcecho(s){ const { x, y } = m.pos(); s.m = mariposas.cerca(x, y); s.m.guia = () => dondeSePosa(s.m); s.m.meta = s.m.posada > 0 ? null : dondeSePosa(s.m); s.pide = 0; s.ac = 'va'; s.veces = 0; s.vuelo = 0; }
  function sigueA(s, dt){ const b = s.m, p = s.p, { x, y } = m.pos(), u = m.u, d = hyp(b.x - x, b.y - y) / u, posada = b.posada > 0, mirando = m.haciendo() === VISERA; s.pide -= dt;
    if (s.mo) { if (s.ac === 'mira') b.posada = Math.max(b.posada, 2); if (corre(s, dt)) return; if (s.ac !== 'mira') { s.ac = 'va'; return; }
      s.veces++; if (p.posa && (s.veces > 1 || s.t > s.dura * .6)) return siguiente();   // (tanto la miró, que se le para en el dedo)
      return seVuela(s); }
    if (s.t > s.dura + (p.posa ? 14 : 0) && s.ac === 'va') { m.corta(); if (!p.posa) b.guia = false; return siguiente(); }
    if (s.ac === 'llega') { b.posada = Math.max(b.posada, 2); s.tl += dt; if (!s.lista && s.tl < 4) return; s.ac = 'mira'; ocurre(s, azar(p.al_posarse), s.cara); return; }
    if (posada) { b.posada = Math.max(b.posada, 2); if (mirando) return m.corta();
      s.parada = m.quieta() ? (s.parada || 0) + dt : 0;
      if (d < 17 || (s.parada > 2.2 && d < 45)) { m.corta(); if (Math.random() < .18 && s.t > 8) return seVuela(s); s.ac = 'llega'; s.tl = 0; s.lista = false; s.cara = { x, y, ref: b, rumbo: mariposas.rumbo(x, y, b) }; const c = s.cara; m.ir(c, () => { if (s.cara === c) s.lista = true; }); return; }
      if (s.parada > 6) { b.posada = 0; b.meta = null; s.parada = 0; return; } }   // (donde no se llega: que siga vuelo)
    else { s.vuelo += dt; if (d < 30 && m.quieta() && !m.haciendo() && s.vuelo > .4) { s.vuelo = -6; return m.gesto(VISERA, { x, y, ref: b }); } if (mirando) { if (d > 34) m.corta(); return; } if (d < 24) return; }
    if (s.pide > 0) return; s.pide = posada ? 1.4 : 1; const a = Math.atan2(y - b.y, x - b.x), cerca = posada && d < 40;
    for (const [g, r] of [[0, 12], [.7, 13], [-.7, 13], [1.5, 15], [-1.5, 15], [2.6, 15], [0, 24], [.7, 28], [-.7, 28]]) { const q = [b.x + Math.cos(a + g) * r * u, b.y + Math.sin(a + g) * r * u]; if (hyp(q[0] - x, q[1] - y) > 3 * u && m.libre(...q)) {
      const como = cerca ? p.cerca : d > 60 && p.atras ? p.atras : p.como; if (s.va && hyp(q[0] - s.va[0], q[1] - s.va[1]) < 5 * u && s.vaComo === como && !m.quieta()) return; s.va = q; s.vaComo = como; m.manera(como); m.irA(...q, () => {}); return; } } }
  function seVuela(s){ s.m.posada = 0; s.m.meta = dondeSePosa(s.m); s.ac = 'vuela'; s.vuelo = -3; ocurre(s, azar(s.p.al_volar), { ...m.pos(), ref: s.m }); }

  /* LAS OCURRENCIAS (docs/lenguaje/vidas/diversiones.ts): en medio de un juego pasa algo —se ríe, se levanta a mirar, da unos
     pasos de otra manera—, y el juego sigue donde iba. Se buscan por juego, por gesto o manera de andar, o por postura */
  const andares = new Set(m.maneras().map(([k]) => k)), usadas = [];
  function ocurre(s, M, sitio){ s.mo = { M, i: -1, sitio, lejos: false }; if ((M.dice || M.piensa) && !(rato && rato.dicho.has(M.dice || M.piensa)) && tDicho < 5) { rato?.dicho.add(M.dice || M.piensa); m.decir(M.dice || M.piensa, !M.dice); tDicho = 6; s.dijo = true; } paso(s); }
  function paso(s){ const o = s.mo, n = o.n = o.M.hace[++o.i]; o.t = 0; o.vio = null; o.dura = 3.2 + Math.random() * 3.2; if (!n) return false;
    if (n === 'salta') m.salta(); else if (andares.has(n)) { o.lejos = true; o.dura += 1.5; m.manera(n); vueltecita(o); } else m.gesto(n, o.sitio ?? (o.lejos ? null : s.sitio), [...o.M.hace.slice(o.i + 1), s.n0]); return true; }
  function vueltecita(o){ const { x, y } = m.pos(), u = m.u, a0 = Math.random() * 6.283; for (let k = 0; k < 14; k++) { const a = a0 + k * 2.4, r = (22 + Math.random() * 22) * u, q = [x + Math.cos(a) * r, y + Math.sin(a) * r]; if (m.libre(...q)) return m.irA(...q, () => {}); } o.dura = 0; }
  // (true mientras dura; al terminar, vuelve a lo que estaba haciendo)
  function corre(s, dt){ const o = s.mo, h = m.haciendo(); o.t += dt;
    if (o.fase === 'vuelve') { if (o.llego || o.t > 25) { o.fase = 'retoma'; o.t = 0; retoma(s); } return true; }
    if (o.fase === 'retoma') { if (h === s.n0 || o.t > 9) { s.mo = null; s.tRes = s.t + 8 + Math.random() * 11; return h === s.n0; } return true; }
    const n = o.n; let fin; if (n === 'salta') fin = o.t > .4 && m.quieta() && !h || o.t > 4; else if (andares.has(n)) fin = o.t > o.dura || o.t > .8 && m.quieta(); else { if (h === n) o.vio ??= o.t; fin = o.vio != null ? h !== n || o.t - o.vio > o.dura : o.t > 8; }
    if (!fin) return true; if (paso(s)) return true;
    if (s.fase !== 'gesto') { s.mo = null; s.tRes = s.t + 8 + Math.random() * 10; m.corta(); if (s.manera) m.manera(s.manera); return false; }
    if (o.lejos && s.sitio?.x != null) { o.fase = 'vuelve'; o.t = 0; m.manera(estilo()); m.ir(s.sitio, () => { o.llego = true; }); return true; }
    o.fase = 'retoma'; o.t = 0; m.manera(fija); retoma(s); return true; }
  const retoma = s => s.p.accion ? m.accion(s.p.accion) : m.gesto(s.n0, s.sitio);
  function algoPasa(s, n, quedan){ if (!rato || m.ocupada?.() || s.t < s.tRes || quedan < 10 || n === 'mariposa_en_el_dedo') return false; const suyas = OC[s.id] || OC[n] || [], post = m.lleva() ? [] : OC[m.postura() || 'de_pie'] || [];
    let L = suyas.length && (post === suyas || Math.random() < .8 || !post.length) ? suyas : post; if (m.lleva()) L = L.filter(M => M.hace.every(g => LEE.test(g) || g === 'abrazar_el_libro' || andares.has(g)));
    const o = L.filter(M => !usadas.includes(M) && !M.hace.every(g => g === n)); L = o.length ? o : L; if (!L.length) { s.tRes = s.t + 20; return false; } const M = azar(L); usadas.push(M); if (usadas.length > 14) usadas.shift(); if (s.fase === 'pasea') m.corta(); ocurre(s, M); return true; }

  // (lo que dice al pasar cerca de algo, según quién se está imaginando que es)
  function alPasar(dt){ tDicho -= dt; if (tDicho > 0 || !fant) return; const A = F[fant].al_pasar, c = m.entorno().map(([k]) => k === 'vaca' || k === 'caballo' || k === 'gata' ? 'animal' : k).find(k => A[k]); if (!c && Math.random() > dt * .06) return; const L = A[c] || A.nada; if (!L) return; m.decir(azar(L)); tDicho = 11 + Math.random() * 8; }
  function digo(s, dt){ if (s.dijo || s.t < 1.1 + (s.p.va ? 2 : 0) || tDicho > 9) return; const ult = s.i >= s.hace.length - 1 || s.p.gesto || s.p.anda || s.p.sigue; if (!ult) return; const L = [...(s.d.dice || []).map(x => [x]), ...(s.d.piensa || []).map(x => [x, true])]; if (!L.length) return; const [x, pi] = azar(L); m.decir(x, pi); s.dijo = true; tDicho = 8; }
  // (en un rato largo se le van ocurriendo cosas, cada una una vez)
  function piensaAlgo(dt){ if (!rato || (rato.tPiensa -= dt) > 0 || tDicho > 0 || S.fase === 'va' && S.t < 3) return; const L = [...rato.r.piensa.map(x => [x, true]), ...(S.d.dice || []).map(x => [x]), ...(S.d.piensa || []).map(x => [x, true])].filter(([x]) => !rato.dicho.has(x)); rato.tPiensa = 26 + Math.random() * 30; if (!L.length) return; const [x, pi] = azar(L); rato.dicho.add(x); m.decir(x, pi); tDicho = 8; }
  // (a mitad de un paseo o mirando algo, una mariposa le pasa por delante)
  function seCruza(dt){ tBicho -= dt; if (modo !== 'aire' || tBicho > 0 || !S || S.mo || rato && S.t < 18 || !m.afuera() || m.lleva() || S.hace.some(p => p.sigue) || ultimas.slice(-3).some(k => DV[k].hace.some(p => p.sigue))) return; if (!(S.fase === 'pasea' || S.fase === 'gesto' && S.t > 3 && S.p.dura)) return;
    const { x, y } = m.pos(), b = mariposas.L.find(b => !b.mano && hyp(b.x - x, b.y - y) < 32 * m.u); if (!b) return; tBicho = rato ? 110 : 25; if (Math.random() > .5) return;
    const vuelve = S.p.gesto && (rato || Math.random() < .5) ? { id: S.id, i: Math.max(0, S.hace.findLastIndex((p, i) => i <= S.i && p.va)) } : null; m.corta(); m.decir(azar(['¡Oh! ¡Una mariposa!', '¡Mira esa! ¡Espérame!', '¿Y tú quién eres?'])); tDicho = 6; empieza(azar(['seguir_mariposa', 'volar_con_ella', 'mariposa_en_el_dedo'])); S.dijo = true; pendiente = vuelve; }

  // (lo que le va pasando: en el gesto —pisó la raya, llegó al cielo—, y los descuidos —se tropezó—: lo que se le escapa decir.
  // Si iba tras una mariposa posada, el tropezón la espanta)
  function sucede(s){ const [L, f] = m.sucesos?.() || [[]], e = L.at(-1), que = e && s.p?.al?.[e]; if (que && tDicho < 5.5) { m.decir(azar(que)); s.dijo = true; tDicho = 6; }
    else if (f?.dice && tDicho < 4) { m.decir(f.dice); s.dijo = true; tDicho = 6; }
    if (f && s.p?.sigue && s.m?.posada > 0 && !s.mo && s.t > 3) { const { x, y } = m.pos(); if (hyp(s.m.x - x, s.m.y - y) < 50 * m.u) { m.corta(); seVuela(s); } } }

  function cuadro(dt){
    t += dt; const { x, y } = m.pos(), en = m.puede(); mariposas.cuadro(dt, m.afuera() && m.quien() ? { x, y, v: m.v?.() ?? 0, suave: !!S?.p?.sigue || S?.p?.gesto === 'mariposa_en_el_dedo' } : null);
    if (tCorona && t > tCorona) { tCorona = 0; m.corona(false); }
    if (fant && t > tFant) { fant = null; pinta(); } if (ficha > 0 && (ficha -= dt) <= 0) pinta();
    if (!modo) { quieta = tocoAlgo && en && m.quieta() && !m.haciendo() && !m.postura() ? quieta + dt : 0; if (sola && m.sola?.() !== false && quieta > 25 && m.quien() === 'ana' && !document.hidden && !navigator.webdriver) { quieta = 0; aSuAire(); } return; }
    if (!en) return para(); if (m.pausa?.()) { if (modo === 'una' && !rato) return para(); S = null; soltarMariposa(); return; }   // (le están hablando: después sigue)
    if (rato) { rato.t += dt; if (!S && rato.t > rato.dura && !pendiente) { rato = null; if (modo === 'una') { m.corta(); return para(); } tPausa = 3; } }
    if (!S) { if ((tPausa -= dt) > 0) return; const v = pendiente; pendiente = null; if (!rato && modo === 'aire') { const k = eligeRato(); if (k) empiezaRato(k); }
      const id = v?.id || (rato ? eligeEnRato() : elige()); if (rato && id && !v) rato.hizo.push(id); if (rato && !rato.empezo) { rato.empezo = true; m.decir(rato.r.dice); tDicho = 7; } if (!id) return para(); return empieza(id, v ? { i: v.i, sigue: true } : {}); }
    sucede(S); const s = S, p = s.p; s.t += dt; digo(s, dt); piensaAlgo(dt); if (S !== s) return; if (s.fase === 'va' || s.fase === 'pasea') alPasar(dt); else tDicho -= dt; seCruza(dt); if (S !== s || s.p !== p) return;
    if (s.fase === 'suelta') { if (s.t > 12) { s.fase = null; hacer(p, s, f => () => { if (S === s && s.p === p) f(); }); } }
    else if (s.fase === 'va') { if (!s.pp || s.t < s.tp || hyp(x - s.pp[0], y - s.pp[1]) > 14 * m.u) { s.pp = [x, y]; s.tp = s.t; } if (s.t - s.tp > ESPERA_IR || s.t > 150) { m.corta(); termina(); } else if (s.t > 1.5 && m.quieta() && !m.haciendo()) { s.nada = (s.nada || 0) + dt; if (s.nada > 1.5) { s.nada = 0; if (p.va && s.otra !== s.i) { s.otra = s.i; m.ir(s.sitio, () => { if (S === s && s.p === p) siguiente(); }); }   // (la distrajeron en el camino —le hablaron—: lo retoma)
        else if (p.trae) { m.corta(); termina(); } else siguiente(); } } else s.nada = 0; }
    else if (s.fase === 'pasea') { if (p.sigue) return sigueA(s, dt); if (s.mo ? corre(s, dt) : algoPasa(s, s.manera, s.dura - s.t)) return; if (s.t > s.dura) { m.corta(); return siguiente(); }
      if (m.quieta()) p.alrededor ? rodea(s) : pasea(s);
      if (!s.cambio && modo === 'aire' && s.t > 5 && s.dura - s.t > 4 && Math.random() < dt * .09) { s.cambio = true; if (Math.random() < .3 && m.quieta() === false) m.salta(); else m.manera(azar(fant ? F[fant].anda : ['a_saltitos', 'dando_vueltas', 'en_las_nubes', 'volando', 'en_equilibrio'])); } }   // (de repente, de otra manera)
    else if (s.fase === 'salta') { if (s.t < .3 || !m.quieta() || m.haciendo()) return; if (s.n >= p.salta) return siguiente(); s.n++; s.t = 0; m.salta(); }
    else if (s.fase === 'gesto') { const h = m.haciendo();
      if (s.post !== undefined && p.postura !== undefined) { if (s.t > (s.dura || 1) + 2) { s.post = undefined; siguiente(); } return; }
      if (h === s.n0) s.empezo ??= s.t; if (s.empezo == null) { if (s.t > 9) { s.empezo = null; m.corta(); siguiente(); } return; }
      if (s.mo ? corre(s, dt) : h === s.n0 && algoPasa(s, s.n0, s.dura - (s.t - s.empezo))) return;
      if (s.dura ? s.t - s.empezo > s.dura && !(m.ocupada?.() && s.t - s.empezo < s.dura + 30) || h !== s.n0 : h !== s.n0 || s.t - s.empezo > 12) { const n = s.n0; s.empezo = null; if (n === 'ponerse_la_corona') { m.corona(true); tCorona = t + 420; } if (n === 'mariposa_en_el_dedo') soltarMariposa(); if (h === n) m.corta(); siguiente(); } } }

  function para(){ quieta = 0; if (!modo && !S) return; modo = null; pendiente = null; rato = null; soltarMariposa(); S = null; m.manera(fija); pinta(); }
  // (con algo en las manos no se juega: las herramientas las devuelve; lo demás, que lo deje quien la maneja)
  function cargada(f){ const c = m.cargada?.(); if (!c) return false; if (c === 'utiles') { m.decir('Primero devuelvo esto a su lugar.'); m.ordena(() => { if (!modo && !m.cargada()) f(); }); } else m.decir('Tengo las manos ocupadas. Primero dejo esto.', true); return true; }
  function aSuAire(){ if (cargada(aSuAire)) return; if (S) m.corta(); modo = 'aire'; S = null; rato = null; tPausa = 0; quieta = 0; pinta(); }
  // (un juego de la lista: es el preferido de un rato largo; con solo —para las pruebas—, una vez y ya)
  function una(id, ref, { solo = false } = {}){ if (!DV[id] || cargada(() => una(id, ref, { solo }))) return; m.corta(); prefiere = ref || null; modo = 'una'; pendiente = null; rato = null; soltarMariposa();
    if (!solo) { const L = Object.keys(RT).filter(k => RT[k].vuelve.includes(id)), k = azar(L.length ? L : Object.keys(RT).filter(k => RT[k].entremedio.includes(id))); if (k) { empiezaRato(k, id); rato.empezo = true; rato.hizo.push(id); } }
    empieza(id); }
  function unRato(k){ if (!RT[k] || cargada(() => unRato(k))) return; m.corta(); prefiere = null; modo = 'una'; pendiente = null; S = null; tPausa = 0; soltarMariposa(); empiezaRato(k); }

  // ---------------------------------------------------------------- lo que se ve: ✨ arriba, la hoja con las cien, y la ficha de ahora
  let hoja, chip, bot; const el = (tag, txt, cls, f) => { const e = document.createElement(tag); if (txt != null) e.textContent = txt; if (cls) e.className = cls; if (f) e.onclick = f; return e; };
  function armar(){
    const st = el('style', `
  .d-hoja { position: fixed; z-index: 30; inset: auto 0 0 0; margin: 0 auto; width: min(560px, 100vw); max-height: 74vh; box-sizing: border-box; display: none; flex-direction: column; font: 14px/1.25 Georgia, serif; color: #3a2414; background: #fffaf0; border: 1px solid #8f6a3a; border-bottom: 0; border-radius: 16px 16px 0 0; box-shadow: 0 -6px 24px rgba(50,30,15,.35); }
  .d-hoja.abierta { display: flex; } .d-hoja header { padding: 12px 14px 8px; border-bottom: 1px solid rgba(90,60,35,.22); } .d-hoja h2 { margin: 0 44px 2px 0; font-size: 18px; } .d-hoja p { margin: 0 52px 8px 0; font-size: 12.5px; color: #6d5138; }
  .d-hoja .lista { overflow: auto; padding: 0 12px 22px; -webkit-overflow-scrolling: touch; } .d-hoja h3 { margin: 14px 2px 5px; font-size: 14.5px; } .d-hoja h3 small { font-weight: normal; color: #7d6247; }
  .d-hoja button { font: inherit; color: inherit; background: #fbf3e0; border: 1px solid rgba(90,60,35,.3); border-radius: 10px; min-height: 40px; padding: 6px 10px; text-align: left; touch-action: manipulation; } .d-hoja button:active { background: #e8d39c; }
  .d-hoja .una { display: grid; grid-template-columns: 26px 1fr auto; gap: 6px; align-items: center; width: 100%; margin-top: 4px; } .d-hoja .una i { font-style: normal; font-size: 12px; color: #5f7d43; } .d-hoja .una:disabled { opacity: .45; } .d-hoja .una.si { background: #e8d39c; border-color: #8f6a3a; }
  .d-hoja .aire { font-weight: bold; background: #5c8c63; color: #fff; border-color: #3f6a47; } .d-hoja .aire:active { background: #477250; } .d-hoja .cierra { position: absolute; right: 8px; top: 8px; width: 40px; text-align: center; padding: 0; }
  .d-hoja .fila { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; } .d-hoja label { display: flex; gap: 6px; align-items: center; font-size: 12.5px; min-height: 40px; } .d-hoja select { font: inherit; font-size: 13px; min-height: 40px; border-radius: 10px; border: 1px solid rgba(90,60,35,.3); background: #fbf3e0; color: inherit; max-width: 100%; }
  .d-chip { position: fixed; z-index: 7; left: 50%; transform: translateX(-50%); top: 52px; width: max-content; max-width: 84vw; display: none; align-items: center; gap: 8px; font: 13px/1.2 Georgia, serif; color: #3a2414; background: rgba(255,250,238,.93); border: 1px solid rgba(143,106,58,.7); border-radius: 18px; padding: 3px 4px 3px 12px; box-shadow: 0 2px 8px rgba(50,30,15,.25); }
  .d-chip.ve { display: flex; } .d-chip button { font: inherit; border: 0; border-radius: 14px; background: #ecd9ab; color: inherit; min-width: 34px; min-height: 30px; }`); document.head.appendChild(st);
    hoja = el('div', null, 'd-hoja'); chip = el('div', null, 'd-chip'); document.body.append(hoja, chip); chip.append(el('span'), el('button', '⏹', null, () => { m.corta(); para(); })); chip.lastChild.title = 'dejar de jugar'; chip.lastChild.setAttribute('aria-label', 'dejar de jugar');
    bot = el('button', '✨ jugar', null, abre); bot.title = 'cien maneras de divertirse sola';
    addEventListener('pointerdown', e => { if (hoja.classList.contains('abierta') && !hoja.contains(e.target) && e.target !== bot) hoja.classList.remove('abierta'); if (e.isTrusted) tocoAlgo = true; quieta = 0; }, true);
    addEventListener('keydown', e => { quieta = 0; tocoAlgo = true; if (e.key === 'Escape') hoja.classList.remove('abierta'); }); hoja.addEventListener('wheel', e => e.stopPropagation()); }
  function abre(){ if (hoja.classList.toggle('abierta')) lista(); }
  function lista(){
    hoja.innerHTML = ''; const h = el('header'), nom = m.nombre(), f = el('div', null, 'fila'), cierra = () => hoja.classList.remove('abierta'); h.append(el('h2', '✨ Divertirse sola'), el('p', `Cada rato dura de 5 a 10 minutos. Que ${nom} elija a su aire, o toca un rato, o un juego para que sea el principal. Van ${hechas.size} de ${ids.length}. Al moverla, vuelve a ser tuya.`), el('button', '✕', 'cierra', cierra));
    h.lastChild.setAttribute('aria-label', 'cerrar'); f.append(modo === 'aire' ? el('button', '⏹ parar', 'aire', () => { m.corta(); para(); cierra(); }) : el('button', '▶ a su aire', 'aire', () => { cierra(); m.preparar?.(); aSuAire(); }));
    const sel = el('select'); sel.title = 'cómo camina'; sel.append(new Option('🚶 camina como siempre', '')); for (const [k, v] of m.maneras()) sel.append(new Option('🚶 ' + v, k)); sel.value = fija || ''; sel.onchange = () => { fija = sel.value || null; if (!modo) m.manera(fija); }; sel.onkeydown = e => e.stopPropagation(); f.append(sel);
    const la = el('label'), ch = el('input'); ch.type = 'checkbox'; ch.checked = sola; ch.onchange = () => { sola = ch.checked; quieta = 0; }; la.append(ch, 'si la dejo quieta, juega sola'); f.append(la); h.append(f);
    const L = el('div', null, 'lista'); L.append(el('h3', '🕰 Ratos largos')); for (const [k, r] of Object.entries(RT)) { const hay = r.vuelve.some(id => DV[id].hace.every(p => !p.va || m.hay(p.va))), b = el('button', null, 'una' + (rato?.k === k ? ' si' : ''), () => { cierra(); m.preparar?.(); unRato(k); }); b.dataset.rato = k; b.append(el('span', r.icono), el('span', r.titulo), el('i', hay ? '' : 'aquí no hay')); b.disabled = !hay; L.append(b); }
    for (const [g, tit] of Object.entries(GRUPOS)) { const de = ids.filter(id => DV[id].grupo === g), t3 = el('h3', tit + ' '); t3.append(el('small', `${de.filter(id => hechas.has(id)).length} de ${de.length}`)); L.append(t3);
      for (const id of de) { const d = DV[id], hay = d.hace.every(p => !p.va || m.hay(p.va)), b = el('button', null, 'una' + (S?.id === id ? ' si' : ''), () => { cierra(); m.preparar?.(); una(id); }); b.dataset.id = id; b.append(el('span', d.icono), el('span', d.titulo), el('i', hechas.has(id) ? '✓' : hay ? '' : 'aquí no hay')); b.disabled = !hay; L.append(b); } }
    hoja.append(h, L); }
  function pinta(){ if (!chip) return; const f = fant && F[fant], txt = rato && !S ? `${rato.r.icono} ${rato.r.titulo}` : rato ? `${S.d.icono} ${S.d.titulo}` : S ? `${S.d.icono} ${S.d.titulo}${f && modo ? `  ·  ${f.icono} ${f.titulo}` : ''}` : modo ? '✨ a su aire…' : ''; chip.firstChild.textContent = txt; chip.title = rato ? rato.r.titulo : ''; chip.classList.toggle('ve', !!modo); }
  // (la barra de arriba se vuelve a armar a veces: que el botón siga ahí)
  armar(); const poner = () => { if (!bot.isConnected) barra.insertBefore(bot, barra.children[1] || null); }; poner();
  return { cuadro: dt => { poner(); cuadro(dt); }, para, una, unRato, aSuAire, get rato(){ return rato; }, abre, elige, mariposas, puede, ids, hechas, get S(){ return S; }, get modo(){ return modo; }, get fantasia(){ return fant; }, get fija(){ return fija; }, imagina: k => { fant = k; tFant = t + 90; }, sitioDe: id => primero(DV[id]), ops: (sitio, k = 4, ref = null) => ids.filter(id => primero(DV[id]) === sitio && puede(id)).sort((a, b) => hechas.has(a) - hechas.has(b) || Math.random() - .5).slice(0, k).map(id => [`${DV[id].icono} ${DV[id].titulo[0].toLowerCase() + DV[id].titulo.slice(1)}`, () => { m.preparar?.(); una(id, ref); }]) }; }
raiz.Diversiones = { crear: Diversiones, Mariposas };
})(this);

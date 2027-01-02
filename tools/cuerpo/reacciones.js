/* LO QUE LE PASA A UNO, LO NOTAN LOS DEMÁS, para los dos playgrounds: se hacen a un lado, acuden, se dan vuelta, se sobresaltan.
   Qué cuenta como cada suceso, quién lo nota, qué hace y qué dice está escrito en el lenguaje (docs/lenguaje/vidas/reacciones.ts).
     Reacciones.crear({ D, m }) → { pasa(suceso, quién), dijo(quién, cómo), cuadro(dt), pose(P, pose), girar(P) }
   m es quien sabe de cuerpos (reacciones3d.js; en el 2D, tools/aerea/reacciones2d.js):
     gente(), q(P), nombre(P), mandada(P) —la maneja alguien: solo mira—, puede(P) —está para notar algo—, suelta(P) —puede dejar lo que hace—,
     parada(P) —de pie y sin nada que hacer—, rumbo(P), hacia(P, Q), dista(P, Q), juntos(P, Q) —en la misma pieza—, pieza(P), haciendo(P), alto(P),
     va(P) —si camina: { x, y, rumbo, v, corre, dest }—, libre(P, x, y), camina(P, x, y, rumbo), corre(P, dx, dy), vuelve(P, rumbo, dt),
     retiene(P) / libera(P, sigue), deja(P), alLado(P, Q, f), gesto(P, nombre), caer(P), caida(P), sigue(P), decir(P, t) */
(function (raiz, fabrica) { if (typeof module === 'object' && module.exports) module.exports = fabrica(); else raiz.Reacciones = fabrica(); })(typeof window !== 'undefined' ? window : globalThis, function () {
const PASO = 10, al = ([a, b]) => a + Math.random() * (b - a), uno = L => L[Math.floor(Math.random() * L.length)], tope = (x, a, b) => Math.max(a, Math.min(b, x)), dif = (a, b) => ((a - b + 540) % 360 + 360) % 360 - 180, arco = u => Math.sin(Math.PI * tope(u, 0, 1)), RAD = Math.PI / 180;
const CUELLO = 62, TRONCO = 20, SALTO = .5, CAIDA = /^caerse/;   // (hasta dónde gira la cabeza, cuánto más el tronco; lo que dura el sobresalto)
function crear({ D, m }){
  const SU = D.sucesos || {}, AT = D.atencion || {}, DE = {}, POR = {};
  for (const [id, r] of Object.entries(D.reacciones || {})) (POR[r.ante] ||= []).push({ id, hace: [], ...r });
  const indice = k => { const L = {}; for (const [s, d] of Object.entries(SU)) for (const a of d[k] || []) (L[a] ||= []).push(s); return L; };
  DE.acciones = indice('acciones'); DE.descuidos = indice('descuidos'); DE.lineas = indice('lineas'); DE.entra = Object.keys(SU).filter(s => SU[s].entra); DE.estorba = Object.keys(SU).filter(s => SU[s].estorba);
  const est = P => P.rea ||= { k: 0, yaw: 0, pit: 0, ult: {} }; let hora = 0;
  const dice = (P, L, de) => { const T = L && (L[m.q(P)] || L['*']); if (T && !m.mandada(P)) m.decir(P, uno(T).replace('{q}', m.nombre(de))); };
  const con = (r, h) => r.hace.includes(h);

  // ---------------------------------------------------------------- ¿lo nota?
  function nota(P, r, de){
    const d = m.dista(P, de) / PASO, junto = m.juntos(P, de); if (d > r.alcance * (junto ? 1 : .5)) return false;
    return r.se_nota === 'oyendo' ? true : junto && (d < 4 || Math.abs(dif(m.hacia(P, de), m.rumbo(P))) < 105); }
  // (algo pasó: cada uno, según lo que le importa, lo que está haciendo y lo atento que es)
  function pasa(s, de){
    for (const r of POR[s] || []) { const L = [];
      for (const P of m.gente()) { const E = est(P); if (P === de || !m.puede(P) || E.caida || (E.r && E.r.r.importa >= r.importa) || hora - (E.ult[r.id] ?? -1e9) < r.cada || !nota(P, r, de)) continue;
        if (r.importa < 2 && Math.random() > (AT[m.q(P)] ?? .8)) continue; L.push(P); }
      L.sort((a, b) => m.dista(a, de) - m.dista(b, de)); let va = con(r, 'acude') ? L.find(P => !m.mandada(P) && m.suelta(P)) : null; if (va && m.gente().some(X => X.rea?.r?.acude && X.rea.r.de === de)) va = null;   // (acude uno; los demás miran)
      for (const P of L) empieza(P, r, de, P === va, -al(r.demora) - m.dista(P, de) / 900); } }
  function empieza(P, r, de, acude, t){ const E = est(P); if (E.r) termina(P); E.ult[r.id] = hora; E.r = { r, de, acude, t, dura: al(r.mira), fase: 'mira' }; if (acude) { const C = est(de).caida; if (C) C.por = P; } }
  function termina(P){ const E = est(P), R = E.r; if (!R) return; E.r = null; if (R.preso) m.libera(P, false); const C = est(R.de).caida; if (C?.por === P) C.por = null; if (est(R.de).mira === P) est(R.de).mira = null; }

  // ---------------------------------------------------------------- lo que hace
  function avanza(P, dt){
    const E = est(P), R = E.r; if (!R) return; const { r, de } = R, t0 = R.t; R.t += dt; if (R.t < 0) return;
    if (!m.puede(P) || (R.acude && m.mandada(P)) || !m.gente().includes(de)) return termina(P);
    if (t0 < 0) { if (con(r, 'se_sobresalta')) E.salto = 0;
      if (!m.mandada(P) && (con(r, 'se_detiene') || R.acude) && m.suelta(P)) { m.retiene(P); m.deja(P); R.preso = true; }
      else R.acude = false; }
    if (!R.dijo && R.t > .35) { R.dijo = true; if (Math.random() < (r.habla ?? 0) && hora - (E.hablo ?? -9) > 3) { E.hablo = hora; dice(P, r.dice, de); } }
    if (!R.acude) { if (r.importa > 2 && m.caida(de)) R.dura = Math.max(R.dura, R.t + .9); if (R.t > R.dura) termina(P); return; }   // (mientras siga en el suelo, no le saca los ojos de encima)
    R.tf = (R.tf || 0) + dt; const fase = f => { R.fase = f; R.tf = 0; };
    if (R.fase === 'mira') { if (R.t > .7) { fase('va'); m.alLado(P, de, () => { if (E.r === R && R.fase === 'va') fase('ahi'); }); } return; }
    if (R.fase === 'va') { if (R.tf > 14) termina(P); return; }
    est(de).mira = P; if (m.dista(P, de) > 75) return termina(P);   // (se fue: sigue con lo suyo)
    if (R.fase === 'ahi') { fase('pregunta'); dice(P, r.pregunta, de); if (r.gesto) m.gesto(P, r.gesto); }
    else if (R.fase === 'pregunta') { if (R.tf > 2.6 && !m.caida(de)) { fase('contesta'); if (r.contesta && !m.hablando(de)) m.decir(de, uno(r.contesta[m.q(de)] || r.contesta['*'] || ['…'])); } else if (R.tf > 9) termina(P); }
    else if (R.fase === 'contesta') { if (R.tf > 1.2 && R.gesto !== false) { R.gesto = false; m.deja(P); } if (R.tf > (r.contesta ? 3.4 : .6)) { fase('cierra'); dice(P, r.cierra, de); } }
    else if (R.tf > (r.cierra ? 2 : .5)) termina(P); }

  // ---------------------------------------------------------------- tropezar, caerse
  function tropiezos(P, dt){
    const E = est(P), d = P.desc; if (d && d !== E.desc) { for (const s of DE.descuidos[d.n] || []) pasa(s, P); const c = D.descuidos?.[d.n]?.cae; E.cae = !!c && !!m.va(P)?.corre && Math.random() < c; }
    E.desc = d; if (E.cae && (!d || d.t / d.dura > .3)) { E.cae = false; if (d) m.caer(P); }
    const C = E.caida; if (!C) return; C.t += dt; if (m.caida(P)) return; if (C.por && C.t < 22 && !m.mandada(P)) return;   // (espera a quien viene a ver)
    E.caida = null; m.sigue(P); }

  // ---------------------------------------------------------------- pasar: uno se corre, el otro lo rodea
  function pasos(P, dt){
    const V = m.va(P); if (!V) return; const s = Math.sin(V.rumbo * RAD), c = Math.cos(V.rumbo * RAD);
    for (const Q of m.gente()) { if (Q === P || !m.juntos(P, Q) || m.caida(Q)) continue; const p = m.pos(Q), dx = p[0] - V.x, dy = p[1] - V.y, a = dx * s + dy * c, l = dx * c - dy * s; if (a < 2 || a > 36 || Math.abs(l) > 11) continue;
      const dd = V.dest ? Math.hypot(V.dest[0] - p[0], V.dest[1] - p[1]) : 99; if (V.dest && dd > 16 && dd < 46 && Math.hypot(V.dest[0] - V.x, V.dest[1] - V.y) < 60) continue;   // (viene a hablarle: que no se corra)
      const E = est(Q); if (m.parada(Q) && !E.ap && !E.r?.acude && !E.caida && (a < 30 || V.corre)) { const L = DE.estorba.flatMap(s => POR[s] || []), r = L.find(r => hora - (E.ult[r.id] ?? -1e9) >= r.cada); if (r && aparta(Q, P, V, l, s, c, r)) continue; }
      if (!m.mandada(P) && !E.ap) { const k = (l >= 0 ? -1 : 1) * 30 * (1 - a / 44) * dt; m.corre(P, c * k, -s * k); } } }   // (no se corrió: lo rodea)
  function aparta(Q, P, V, l, s, c, r){ const [x0, y0] = m.pos(Q), E = est(Q);
    for (const d of [15, 19, 12, 24]) for (const lado of l >= 0 ? [1, -1] : [-1, 1]) { const k = lado * d - l, x = x0 + c * k, y = y0 - s * k; if (!m.libre(Q, x, y)) continue;
      E.ap = { x0, y0, r0: m.rumbo(Q), P, t: 0 }; empieza(Q, r, P, false, -al(r.demora)); m.camina(Q, x, y, m.rumboDe([x, y], [V.x + s * 20, V.y + c * 20])); return true; }
    return false; }
  // (ya pasó: vuelve a su lugar)
  function vuelveAlSitio(Q, dt){ const E = est(Q), A = E.ap; if (!A) return; A.t += dt; if (A.t < 1.2) return; if (!m.parada(Q)) { if (A.t > 8 || m.ocupada(Q)) E.ap = null; return; }
    const V = m.va(A.P), [x, y] = m.pos(A.P), d = Math.hypot(x - A.x0, y - A.y0); if (A.t < 9 && d < 30 && m.juntos(A.P, Q)) return; E.ap = null; if (d >= 16 && m.libre(Q, A.x0, A.y0) && !m.mandada(Q)) m.camina(Q, A.x0, A.y0, A.r0); }

  // ---------------------------------------------------------------- la cabeza
  function mira(P, dt){ const E = est(P), R = E.r, T = R && R.t >= 0 && (R.acude || R.t < R.dura) ? R.de : E.mira && !m.caida(P) ? E.mira : null; let quiere = 0;
    if (T && m.puede(P)) { const w = m.hacia(P, T); if (R?.preso || E.mira === T || (!m.mandada(P) && m.parada(P) && R?.r.importa > 0 && !E.ap)) { if (Math.abs(dif(w, m.rumbo(P))) > 12 && m.parada(P)) m.vuelve(P, w, dt); }
      const a = dif(w, m.rumbo(P)); if (Math.abs(a) < 140) { quiere = 1; E.ang = a; const yaw = tope(a, -CUELLO, CUELLO), d = Math.max(14, m.dista(P, T)), pit = tope(Math.atan2(m.alto(P) - m.alto(T), d) / RAD, -16, 30), j = E.k < .05 ? 1 : Math.min(1, dt * 8); E.yaw += (yaw - E.yaw) * j; E.pit += (pit - E.pit) * j; } E.cara = R?.r.cara || null; }
    E.k += tope(quiere - E.k, -dt * 2.6, dt * 4.2); if (E.salto != null && (E.salto += dt) > SALTO) E.salto = null; }
  // (la pose, con la cabeza vuelta y el sobresalto encima; paso: en el 2D, cada pose es una foto: de a tantos grados)
  function pose(P, p, paso = 0){ const E = P.rea; if (!E || (E.k < .03 && E.salto == null)) return p; const red = x => paso ? Math.round(x / paso) * paso : x, k = E.k * E.k * (3 - 2 * E.k), c = p.cabeza || [0, 0, 0]; p = { ...p };
    p.cabeza = [red(c[0] + (E.yaw - c[0]) * k), red((c[1] || 0) + (E.pit - (c[1] || 0)) * k * .8), red((c[2] || 0) * (1 - k * .5))];
    const manos = p.mano?.some(Boolean) || p.objetos?.length || p.apunta; if (!manos) p.girar = red((p.girar || 0) + tope((E.ang || 0) - E.yaw, -TRONCO, TRONCO) * k);
    if (E.cara && k > .4 && !/^(hablando|callando|dormida|llorando)/.test(p.cara || '')) p.cara = E.cara;
    if (E.salto != null) { const h = arco(E.salto / SALTO); p.inclinar = red((p.inclinar || 0) - 7 * h); p.cabeza[1] = red(p.cabeza[1] - 7 * h); if (!manos && p.brazos) p.brazos = p.brazos.map(b => [red(b[0] + 22 * h), red(b[1] + 12 * h), red(Math.min(140, b[2] + 45 * h)), ...b.slice(3)]); }
    return p; }

  function cuadro(dt){ if (!(dt > 0)) return; hora += dt; const G = m.gente();
    for (const P of G) { const E = est(P), h = m.haciendo(P), z = m.pieza(P);
      if (h !== E.hace) { if (E.hace !== undefined && h) { if (CAIDA.test(h)) { if (E.r) termina(P); E.caida = { t: 0, por: null }; if (!m.mandada(P)) m.retiene(P); } for (const s of DE.acciones[h] || []) pasa(s, P); } E.hace = h; }
      if (z !== E.pieza) { if (E.pieza !== undefined && z) for (const s of DE.entra) pasa(s, P); E.pieza = z; }
      tropiezos(P, dt); avanza(P, dt); pasos(P, dt); vuelveAlSitio(P, dt); mira(P, dt); } }
  // (alguien dijo algo: cómo —'grita', 'llama'—)
  const dijo = (P, como) => { for (const s of DE.lineas[como] || []) pasa(s, P); };
  return { pasa, dijo, cuadro, pose, est, termina }; }
return { crear, PASO }; });

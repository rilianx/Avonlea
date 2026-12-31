/* ---------- ir a dormir: el biombo, el camisón y la cama que se abre ----------
   Todo es una sola línea de tiempo, sin memoria: rutina(av, S).en(t) dice, a los t segundos, dónde está y en qué pose, cuánto está
   abierto el biombo, si el vestido cuelga, si anda en camisón, las botas en el suelo y hasta dónde llega la colcha. Levantarse es la misma
   línea al revés (en(dur − t)): pasoCama, en jugar.html.
   Se cambia detrás del biombo y agachada: quien la mira nunca la ve sin ropa (del vestido se pasa, de una vez, al camisón).
   Aquí también se dibujan la colcha (con el bulto de quien duerme), el biombo y las botas. */
var Cama3d = (() => {
  const RAD = Math.PI / 180, D = Dibujo, E = Esqueleto, ale = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }, tr = (t, a, b) => ale((t - a) / (b - a));
  const LAT = 24, B0 = 13.5, B1 = 35.5, ANCHO = 13, altoDe = m => (m.largo || 50) > 52 ? 42 : 33;   // (desde el eje de la cama hacia el lado libre: dónde se cambia; de dónde a dónde va el biombo; la mitad de su frente; su alto, según de quién sea la cama)
  /* (detrás del biombo: se desabotona, se agacha a tomar el ruedo, el vestido sale por arriba y va a dar encima del biombo; toma el camisón,
     colgado del otro lado, y se lo pasa por la cabeza. De afuera se ven los brazos y la ropa que asoman) */
  const PRE = { abre: [0, .8], botones: [.7, 1.5], baja: [1.4, 1.8], cambia: 1.8, saca: [1.85, 2.4], tira: [2.5, 2.9], toma: [2.95, 3.3], alza: [3.35, 3.75], pone: [3.75, 4.3], cierra: [4.2, 5], paso: [4.5, 5.1], destapa: [5.2, 6.2], gira: [6.3, 6.9], fin: 6.9 };
  const AGARRA = [1.7, 2.15], SUBE = [2.15, 4.1], SUELTA = [4.1, 4.5];   // (ya con las piernas arriba: toma la colcha, se la sube mientras se recuesta, y mete los brazos)
  // (la ropa de dormir: un camisón largo, hasta los tobillos)
  const cache = new Map();
  function vestida(P){ const st = P.enCama?.st; if (!st?.camison) return P.av; const k = P.av.nombre + !!st.botas; if (!cache.has(k)) { const L = P.av.look;
      cache.set(k, { ...P.av, look: { hair: L.hair, hairD: L.hairD, estilo: L.estilo, skin: L.skin, freckles: L.freckles, beard: L.beard, cejas: L.cejas, scarf: L.scarf, bow: L.bow, dress: '#f3eee2', dressD: '#d9d1c0', collar: '#ffffff', falda: true, largo: .9, mangas: 'largas', medias: st.botas ? L.skin : L.medias || L.dressD, zapatos: st.botas ? L.skin : L.zapatos } }); } return cache.get(k); }
  function rutina(av, S){
    const ALTO = altoDe(S.m), C = Gestos.DEL_MOTOR.aLaCama(av, S), u = S.lado, Q = [S.p[0] + u[0] * LAT, S.p[1] + u[1] * LAT], mira = (C.rumbo + 180) % 360, dur = PRE.fin + C.dur, m = E.medidas(av), pie = POSTURA('de_pie');
    const T0 = E.TRANSICIONES.sentarse.dur, s0 = C.en(T0), r0 = E.armar(av, s0.pose, { rumbo: s0.rumbo, x: s0.x, y: s0.y }), botas = [0, 1].map(l => [r0.talon[l].slice(0, 2), r0.punta[l].slice(0, 2)]);
    const f = [Math.sin(S.rumbo * RAD), Math.cos(S.rumbo * RAD)], der = [Math.cos(mira * RAD), -Math.sin(mira * RAD)], sg = Math.sign(der[0] * f[0] + der[1] * f[1]) || 1;   // (sg: si los pies de la cama le quedan a la derecha)
    let falta = 0; const pies = [f[0] * ANCHO, f[1] * ANCHO];
    return { dur, pie: Q, rumbo: mira, en(t){
      const c = t - PRE.fin, abre = tr(t, ...PRE.destapa), tapa = tr(c, T0 + SUBE[0], T0 + SUBE[1]);
      const st = { biombo: tr(t, ...PRE.abre) * (1 - tr(t, ...PRE.cierra)), camison: t > PRE.cambia, vestido: t > PRE.tira[1] ? av.look.dress : null, cuelga: t > .75 && t < PRE.toma[1], botas: c > T0 + .25 ? botas : null, zapatos: av.look.zapatos || '#5b3a28',
        abre: abre * (1 - tapa), bulto: tr(c, T0 + 1, T0 + 1.9), m: { h: m.hombros + 2.6, f: m.fondo * 2 }, ocupa: c > T0 * .8 };
      if (c >= 0) { const s = C.en(Math.min(c, C.dur)), w = tr(c, T0 + AGARRA[0], T0 + AGARRA[1]) * (1 - tr(c, T0 + SUELTA[0], T0 + SUELTA[1]));
        if (w > 0) { const o = { rumbo: s.rumbo, x: s.x, y: s.y }, B = borde(S.m, st); for (const l of [0, 1]) { const h = E.armar(av, s.pose, o).hombro[l], q = B(l ? 1 : -1, h), a = E.alcanzar(av, s.pose, l, q, o); falta = a.falta; s.pose.brazos[l] = s.pose.brazos[l].map((v, i) => v + (a.pose.brazos[l][i] - v) * w); } s.pose.manos = w > .6 ? ['agarra', 'agarra'] : undefined; }
        return { ...s, st, falta }; }
      const k = tr(t, ...PRE.paso), x = Q[0] + (C.pie[0] - Q[0]) * k, y = Q[1] + (C.pie[1] - Q[1]) * k; let p = pie, rumbo = mira;
      if (t < PRE.pone[1]) {
        const mez = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), en = [tr(t, ...PRE.botones) * (1 - tr(t, 1.4, 1.6)), tr(t, ...PRE.baja), tr(t, ...PRE.saca), tr(t, ...PRE.tira), tr(t, ...PRE.toma), tr(t, ...PRE.alza), tr(t, ...PRE.pone)], me = Math.sin(t * 14) * 5;
        const ag = en[1] * (1 - en[2]), toma = en[4] * (1 - en[5]), tira = en[3] * (1 - tr(t, PRE.tira[1], PRE.toma[0] + .1)); p = E.mezclar(pie, POSTURA('agachada'), ag * .75);
        for (const l of [0, 1]) { const d = l ? 1 : -1; let b = pie.brazos[l].slice(); b = mez(b, [38 + me * d, 2, 112], tr(t, PRE.botones[0], PRE.botones[0] + .25)); b = mez(b, [20, 14, 20], en[1]); b = mez(b, [158, 12, 26], en[2]); b = mez(b, [100, 8, 14], en[3]);   // (los botones · el ruedo · por arriba · lo tira)
          b = mez(b, [84, 8, 24], en[4]); b = mez(b, [160, 12, 24], en[5]); b = mez(b, pie.brazos[l], en[6]); p.brazos[l] = b; }
        p.girar = (p.girar || 0) + sg * 42 * tira - sg * 42 * toma; p.cabeza = [p.cabeza[0], p.cabeza[1] + 16 * en[0] - 10 * en[5] * (1 - en[6])]; p.inclinar += 8 * tira + 8 * toma; p.manos = t > PRE.baja[1] ? ['agarra', 'agarra'] : undefined;
        // (la ropa en las manos: el vestido, del cuerpo hacia arriba y después al biombo; el camisón, de su gancho a las manos, y baja por la cabeza)
        const r = E.armar(av, p, { rumbo, x, y }), M = [0, 1].map(l => r.mano[l]), cae = (L, k, z) => L.map(q => [q[0], q[1], q[2] + (z - q[2]) * k]);
        if (t > PRE.cambia && t < PRE.tira[1]) { const k = en[3] ** 2, al = [.5, -.5].map(h => [Q[0] + pies[0] + u[0] * h * 9, Q[1] + pies[1] + u[1] * h * 9, ALTO + 1]); st.trapo = { L: M.map((q, i) => mez(q, al[i], k)), c: av.look.dress, l: 12 }; }
        else if (t > PRE.toma[1] && t < PRE.pone[1] - .05) st.trapo = { L: cae(M, en[6], r.hombro[0][2]), c: '#f3eee2', l: 14 }; }
      else if (t < PRE.paso[1]) p = E.mezclar(E.andar(av, k, 'caminar'), pie, 1 - Math.sin(k * Math.PI));
      else if (t < PRE.gira[0]) { const i = tr(t, PRE.paso[1], PRE.destapa[0] + .15) * (1 - tr(t, PRE.destapa[1] - .1, PRE.gira[0] + .05)), g = sg * (-30 + 62 * abre);   // (se inclina, toma la colcha y la lleva hacia los pies)
        p = E.mezclar(pie, { ...pie, inclinar: 40, girar: g, cabeza: [0, -4], brazos: [[68, 6, 16], [68, 6, 16]], piernas: [[12, 5, 16, null], [12, 5, 16, null]] }, i); p.manos = i > .5 ? ['agarra', 'agarra'] : undefined; }
      else { const g = tr(t, ...PRE.gira); rumbo = (mira + 180 * g) % 360; p = E.mezclar(E.andar(av, g, 'caminar'), pie, 1 - .6 * Math.sin(g * Math.PI)); }
      return { pose: p, x, y, rumbo, st }; } }; }
  const POSTURA = n => ({ ...E.POSTURAS[n] });
  // ---- los muebles: el lado libre de cada cama, y su biombo, plegado a los pies
  function preparar(L){
    for (const m of L.filter(m => m.cosa === 'cama')) { const pz = CASA.piezas.find(p => p.id === m.lugar && p.piso === m.piso), g = (m.giro || 0) * RAD, ex = [Math.cos(g), Math.sin(g)], ey = [-Math.sin(g), Math.cos(g)];
      if (!/^(pieza|cuarto_de_la_cocina)$/.test(m.lugar)) { const c = m.cabeza || -1; m.largo += 9; m.en = [m.en[0] - ey[0] * c * 4.5, m.en[1] - ey[1] * c * 4.5, m.en[2] || 0]; m.pl = CASA.delPlano(m.en[0], m.en[1]); if (m.casa) m.casa = m.en.slice(); m.huella.h = [12, m.largo / 2]; }   // (las de los grandes, más largas hacia los pies: que no se les salgan)
      const libre = l => { const q = CASA.delPlano(m.en[0] + ex[0] * l * LAT, m.en[1] + ex[1] * l * LAT); return Math.min(q[0] - pz.x, pz.x + pz.w - q[0], q[1] - pz.y, pz.y + pz.h - q[1]); }, l = libre(1) > libre(-1) ? 1 : -1;
      if (libre(l) < 10) continue; m.colcha ||= ['#7a5a4a', '#e9dcc4']; m.lado = [ex[0] * l, ex[1] * l];
      const hc = m.cabeza || -1, a = (B0 + B1) / 2, en = [m.en[0] + m.lado[0] * a - ey[0] * hc * ANCHO, m.en[1] + m.lado[1] * a - ey[1] * hc * ANCHO, m.en[2] || 0];
      L.push({ id: 'biombo_' + m.lugar, cosa: 'biombo', lugar: m.lugar, piso: m.piso, area: m.area, en, casa: en.slice(), pl: CASA.delPlano(en[0], en[1]), giro: m.giro || 0, dyn: {}, de: m, u: m.lado, v: [ey[0] * hc, ey[1] * hc], huella: { c: [0, 0], h: [(B1 - B0) / 2, 1.2], blando: .3 } }); } }
  // (cada cuadro: cómo está cada cama, según quién se está acostando, durmiendo o levantando)
  function alDia(L, gente){ for (const m of L) if (m.cosa === 'cama') { const P = gente.find(P => P.enCama?.m === m && P.enCama.st); m.st = P ? P.enCama.st : null; } }
  const clave = m => { const s = (m.de || m).st; return s ? JSON.stringify([s.biombo, s.vestido, s.cuelga, s.trapo, s.botas, s.abre, s.bulto, s.ocupa]) : ''; };
  // (hasta dónde llega la colcha, desde los pies; y su borde, en el mundo: donde se la agarra)
  const hastaDe = (m, st) => { const lleno = (m.largo || 50) - 11, pecho = lleno - 5.5 * (st?.bulto || 0); return pecho + (ABIERTA - pecho) * (st?.abre || 0); }, ABIERTA = 9;
  function borde(m, st){ const G = (m.giro || 0) * RAD, ex = [Math.cos(G), Math.sin(G)], ey = [-Math.sin(G), Math.cos(G)], hc = m.cabeza || -1, b = -hc * (m.largo || 50) / 2 + hc * (hastaDe(m, st) + .8);
    return (_, h) => { const a = Math.max(-7, Math.min(7, (h[0] - m.en[0]) * ex[0] + (h[1] - m.en[1]) * ex[1])); return [m.en[0] + ex[0] * a + ey[0] * b, m.en[1] + ex[1] * a + ey[1] * b, (m.alto || 14) + 2 + st.bulto * st.m.f * .8]; }; }
  /* ---- el dibujo. P: del mundo a la pantalla; prof: de más lejos a más cerca (E.hondura); z0: la altura del piso; ojo(p): qué tan cerca */
  function colcha(g, m, P, z0, s){
    const st = m.st, G = (m.giro || 0) * RAD, W = (a, b, z) => P([m.en[0] + a * Math.cos(G) - b * Math.sin(G), m.en[1] + a * Math.sin(G) + b * Math.cos(G), z0 + z]);
    const A = 12.4, B = (m.largo || 50) / 2, al = (m.alto || 14) + .4, hc = m.cabeza || -1, [osc, cla] = Array.isArray(m.colcha) ? m.colcha : ['#2f2b2b', '#f1ece2'], bu = st?.bulto || 0, lleno = 2 * B - 11, pecho = lleno - 5.5 * bu;
    const hasta = hastaDe(m, st), na = 8, paso = lleno / 7, esc = hasta / Math.max(1, pecho);   // (b desde los pies)
    const alto = (a, b) => { if (!bu) return 0; const w = st.m.h * (.62 + .38 * Math.min(1, b / 22)), k = Math.max(0, 1 - (a / (w + 2.6)) ** 2); return bu * Math.sqrt(k) * (st.m.f * (.8 + .3 * Math.min(1, b / 24) + .6 * Math.exp(-((b - 2) ** 2) / 18)) + .8); };
    const q = (a, b, dz = 0) => W(a, -hc * B + hc * b, al + alto(a, b) + dz), pol = (L, c) => { g.beginPath(); L.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fillStyle = c; g.fill(); };
    const arr = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n)), aa = k => -A + 2 * A * k;
    for (const l of [-1, 1]) D.blob(g, [...arr(6, k => q(l * A, hasta * k)), ...arr(6, k => W(l * (A + .8), -hc * B + hc * hasta * (1 - k), al - 6.5))], osc);   // (lo que cae por los lados)
    D.blob(g, [...arr(4, k => q(aa(k), 0)), ...arr(4, k => W(aa(1 - k), -hc * (B + .5), al - 6.5))], osc);
    const cel = []; for (let i = 0; i < na; i++) for (let b = 0; b < hasta - .01; b += paso) { const b1 = Math.min(hasta, b + paso), a0 = aa(i / na), a1 = aa((i + 1) / na); cel.push({ L: [q(a0, b), q(a1, b), q(a1, b1), q(a0, b1)], c: ((i >> 1) + Math.round(b / paso)) % 2 ? osc : cla }); }
    const luz = Math.sign(q(A, 5)[1] - q(-A, 5)[1]) || 1; cel.sort((x, y) => x.L.reduce((v, p) => v + p[1], 0) - y.L.reduce((v, p) => v + p[1], 0));
    for (const x of cel) { pol(x.L, x.c); g.strokeStyle = x.c; g.lineWidth = .8; g.stroke(); }
    if (bu > .05) for (const k of [.36, .64]) D.linea(g, arr(8, i => q(aa(k), hasta * (.04 + .92 * i))), 'rgba(60,40,40,.22)', 1.2, 7);
    const v = 3.4 + 4.6 * (1 - esc);   // (la sábana doblada sobre la colcha; más, mientras está abierta)
    D.blob(g, [...arr(8, k => q(aa(k), hasta, .5)), ...arr(8, k => q(aa(1 - k), hasta - v, .9 + 1.6 * (1 - esc)))], '#fbf8f0');
    D.linea(g, arr(6, k => q(-A, hasta * k)), D.INK, 1, 3); D.linea(g, arr(6, k => q(A, hasta * k)), D.INK, 1, 5); D.linea(g, arr(6, k => q(aa(k), 0)), D.INK, 1, 9); }
  function panel(g, a, b, z0, P, ALTO){ const W = (k, z) => P([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, z0 + z]), rect = (k0, k1, z1, z2) => [W(k0, z1), W((k0 + k1) / 2, z1), W(k1, z1), W(k1, (z1 + z2) / 2), W(k1, z2), W((k0 + k1) / 2, z2), W(k0, z2), W(k0, (z1 + z2) / 2)], R = L => L.flatMap((p, i) => { const q = L[(i + 1) % L.length]; return [0, .06, .94].map(f => [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]); });
    for (const k of [.03, .97]) D.blob(g, R([W(k - .03, 0), W(k + .03, 0), W(k + .03, 5), W(k - .03, 5)]), '#7a5232');
    D.blob(g, R(rect(0, 1, 3, ALTO)), '#8e6544'); D.blob(g, R(rect(.09, .91, 5.5, ALTO - 2.5)), '#efe4cf');
    for (const [k, z] of [[.3, 11], [.68, 15], [.34, 21], [.7, 26]]) { const p = W(k, z), t = W(k, z - 3.2), r = Math.max(.6, Math.hypot(W(k, z + 1)[0] - p[0], W(k, z + 1)[1] - p[1])); D.linea(g, [p, t], '#7f9a6a', 1, 4); D.ell(g, p[0], p[1], r * 1.15, r * 1.15, '#d08a8f'); D.ell(g, p[0], p[1], r * .45, r * .45, '#f3dc9a'); } }
  function biombo(g, m, P, z0, L, H){
    const ALTO = altoDe(m.de), st = m.de.st, k = st?.biombo || 0, { u, v } = m, c = m.de.en, W = (a, b) => [c[0] + u[0] * a + v[0] * b, c[1] + u[1] * a + v[1] * b], gira = (p, l, h) => [p[0] + l * (u[0] * Math.cos(h) + v[0] * Math.sin(h)), p[1] + l * (u[1] * Math.cos(h) + v[1] * Math.sin(h))];
    const p0 = W(B0, -ANCHO), p1 = W(B1, -ANCHO), k1 = ale(Math.min(1, k * 1.6)), k2 = ale(Math.max(0, k * 1.6 - .6)), h1 = (-184 + 274 * k1) * RAD, p2 = gira(p1, 2 * ANCHO - 1, h1), h2 = h1 + (-184 + 274 * k2) * RAD, p3 = gira(p2, B1 - B0, h2);   // (el frente gira por afuera hasta cerrar; después, el otro costado)
    const dq = W(LAT, 0), dQ = H([dq[0], dq[1], z0 + 16]), pon = (a, b, mas = 0, f) => { const d = H([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z0 + 16]); L.push({ d: (k > .05 && st ? dQ + (d > dQ ? 42 : -42) + (d - dQ) * .05 : d) + mas, f: f || (() => panel(g, a, b, z0, P, ALTO)) }); };
    if (k2 > .5) { const kc = (k2 - .5) * 2, p4 = W(B0, -ANCHO + 2 * ANCHO * kc);   // (el lado de la cama: una cortina, corrida de punta a punta; así no se ve hacia adentro desde ninguna parte)
      pon(p0, p4, -.03, () => { const T = (l, z) => P([p0[0] + (p4[0] - p0[0]) * l, p0[1] + (p4[1] - p0[1]) * l, z0 + z]), n = 8, ii = Array.from({ length: n + 1 }, (_, i) => i / n);
        D.blob(g, [...ii.map(l => T(l, ALTO - .3)), ...ii.slice().reverse().map((l, i) => T(l, 2 + (i % 2) * 1.2))], '#e7d5bd'); for (const l of ii.slice(1, -1)) D.linea(g, [T(l, ALTO - 1), T(l + .012, 3)], 'rgba(120,85,60,.35)', 1, l * 9); D.linea(g, [T(0, ALTO), T(1, ALTO)], '#8e6544', 2, 4); }); }
    pon(p2, p3, -.02); pon(p1, p2, -.01); pon(p0, p1);
    const colgado = (a, b, col, c1) => () => {   // (una prenda, colgada encima de un panel)
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [-w[1], w[0]], T = (k, z, sd) => P([a[0] + w[0] * k + n[0] * sd, a[1] + w[1] * k + n[1] * sd, z0 + z]), cerca = H([a[0] + n[0] * 5, a[1] + n[1] * 5, z0]) > H([a[0] - n[0] * 5, a[1] - n[1] * 5, z0]) ? 1 : -1;
      D.blob(g, [T(6, ALTO + .8, 0), T(11, ALTO + 1, 0), T(16, ALTO + .8, 0), T(16.4, ALTO - 6, cerca), T(18.5, ALTO - 15, cerca * 1.6), T(11, ALTO - 16, cerca * 1.6), T(3.5, ALTO - 15, cerca * 1.6), T(5.6, ALTO - 6, cerca)], col);
      if (c1) D.linea(g, [T(5.6, ALTO - 6, cerca), T(11, ALTO - 6.6, cerca), T(16.4, ALTO - 6, cerca)], 'rgba(50,30,30,.5)', 1, 3); for (const l of [8.5, 13]) D.linea(g, [T(l, ALTO - 7.5, cerca), T(l + (l - 11) * .3, ALTO - 14, cerca * 1.6)], 'rgba(50,30,30,.3)', 1, l); };
    if (st?.vestido) pon(p0, p1, .02, colgado(p0, p1, st.vestido, true));
    if (st?.cuelga) pon(p2, p3, 0, colgado(p2, p3, '#f3eee2'));
    if (st?.trapo) { const { L: [a, b], c: col, l } = st.trapo, dx = b[0] - a[0], dy = b[1] - a[1], ll = Math.hypot(dx, dy) || 1, W2 = (k, z, e = 0) => P([a[0] + dx * k - dy / ll * e, a[1] + dy * k + dx / ll * e, z0 + a[2] + (b[2] - a[2]) * k + z]);   // (la que tiene en las manos: con su grueso, para que de canto no sea una raya)
      L.push({ d: dQ + 14, f: () => { D.blob(g, casco([-1, 1].flatMap(e => [W2(-.1, 1, e), W2(.5, .4, e * 2), W2(1.1, 1, e), W2(1.25, -l * .5, e * 3), W2(1.35, -l, e * 3.4), W2(.5, -l - 1.2, e * 4), W2(-.35, -l, e * 3.4), W2(-.25, -l * .5, e * 3)])), col); for (const e of [-1, 1]) for (const k of [.2, .8]) D.linea(g, [W2(k, -2, e * 2), W2(k + (k - .5) * .25, -l + 1, e * 3)], 'rgba(50,30,30,.25)', 1, k * 9 + e); } }); } }
  // (la envoltura convexa de unos puntos de la pantalla)
  function casco(L){ const p = L.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), x = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), m = q => { const h = []; for (const v of q) { while (h.length > 1 && x(h[h.length - 2], h[h.length - 1], v) <= 0) h.pop(); h.push(v); } return h.slice(0, -1); }; return [...m(p), ...m(p.reverse())]; }
  function botas(g, m, P, z0, L, H, s){ const st = m.st; if (!st?.botas) return;
    for (const [a, b] of st.botas) L.push({ d: H([a[0], a[1], z0]), f: () => { const p = P([a[0], a[1], z0 + 1.2]), q = P([b[0], b[1], z0 + 1]), t = P([a[0] * .85 + b[0] * .15, a[1] * .85 + b[1] * .15, z0 + 6]), r = Math.hypot(t[0] - p[0], t[1] - p[1]) * .33, dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1;
      const an = Math.atan2(dy, dx), arco = (c, r, d, n = 6) => Array.from({ length: n + 1 }, (_, i) => { const w = an + d + i / n * Math.PI; return [c[0] + Math.cos(w) * r, c[1] + Math.sin(w) * r]; }); D.blob(g, [...arco(p, r, Math.PI / 2), ...arco(q, r * .9, -Math.PI / 2)], st.zapatos);
      D.blob(g, [[p[0] - r, p[1]], [p[0] - r * 1.05, (p[1] + t[1]) / 2], [t[0] - r, t[1]], [t[0], t[1] - r * .35], [t[0] + r, t[1]], [p[0] + r * 1.05, (p[1] + t[1]) / 2], [p[0] + r, p[1]]], st.zapatos); D.ell(g, t[0], t[1], r * .75, r * .32, '#2e1c14'); } }); }
  // (lo que se agrega a la lista del pintor por cada cama y cada biombo)
  function pintar(g, m, P, z0, L, H, s, dCama){ if (m.cosa === 'biombo') return biombo(g, m, P, z0, L, H);
    const st = m.st; botas(g, m, P, z0, L, H, s); L.push({ d: st?.ocupa ? H([m.en[0], m.en[1], z0 + 14]) + 34 : dCama + .01, f: () => colcha(g, m, P, z0, s) }); }
  // (con el biombo abierto: si la cama queda más cerca que él, va delante de todo eso; si no, detrás)
  const corre = (m, H) => !(m.st?.biombo > .02) ? null : H([m.en[0], m.en[1], 0]) > H([m.en[0] + m.lado[0] * LAT, m.en[1] + m.lado[1] * LAT, 0]) ? -70 : 70;
  return { corre, rutina, vestida, preparar, alDia, clave, pintar };
})();

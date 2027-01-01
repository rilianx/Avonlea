/* ---------- ir a dormir: el camisón y la cama que se abre ----------
   Todo es una sola línea de tiempo, sin memoria: rutina(av, S).en(t) dice, a los t segundos, dónde está y en qué pose, si anda en camisón,
   las botas en el suelo y hasta dónde llega la colcha. Levantarse es la misma línea al revés (en(dur − t)): pasoCama, en jugar.html.
   El camisón va por encima de la ropa: nadie se desviste.
   Aquí también se dibujan la colcha (con el bulto de quien duerme) y las botas. */
var Cama3d = (() => {
  const RAD = Math.PI / 180, D = Dibujo, E = Esqueleto, ale = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }, tr = (t, a, b) => ale((t - a) / (b - a));
  const LAT = 24;   // (desde el eje de la cama hacia su lado libre: hasta dónde se llega)
  // (toma el camisón de debajo de la almohada, se lo pasa por la cabeza y le cae hasta los tobillos; después abre la cama y se da vuelta)
  const PRE = { paso: [0, .6], toma: [.5, 1.2], alza: [1.3, 1.95], pone: [1.95, 2.9], cambia: 2.72, destapa: [3.05, 4.25], gira: [4.4, 5.3], fin: 5.3 };
  // (ya con las piernas arriba: las dos manos toman la colcha; una se la sube mientras baja sobre el otro codo; tendida, tira con las dos y mete los brazos. [desde, llega, suelta, hasta])
  const SUBE = [4.5, 7.35], TIRA = { apoya: [[3.75, 4.15, 4.5, 4.8], [6.7, 7.1, 7.4, 7.9]], otra: [[3.75, 4.15, 7.4, 7.9]] };
  // (la ropa de dormir: un camisón largo, hasta los tobillos)
  const cache = new Map();
  function vestida(P){ const st = P.enCama?.st; if (!st?.camison) return P.av; const k = P.av.nombre + !!st.botas; if (!cache.has(k)) { const L = P.av.look;
      cache.set(k, { ...P.av, look: { hair: L.hair, hairD: L.hairD, estilo: L.estilo, skin: L.skin, lamina: L.lamina, ojos: L.ojos, freckles: L.freckles, beard: L.beard, cejas: L.cejas, scarf: L.scarf, bow: L.bow, dress: '#f3eee2', dressD: '#d9d1c0', collar: '#ffffff', falda: true, largo: .9, mangas: 'largas', medias: st.botas ? L.skin : L.medias || L.dressD, zapatos: st.botas ? L.skin : L.zapatos, botas: st.botas ? null : L.botas } }); } return cache.get(k); }
  function rutina(av, S){
    const C = Gestos.DEL_MOTOR.aLaCama(av, S), u = S.lado, Q = [S.p[0] + u[0] * LAT, S.p[1] + u[1] * LAT], mira = (C.rumbo + 180) % 360, dur = PRE.fin + C.dur, m = E.medidas(av), pie = POSTURA('de_pie');
    const T0 = E.TRANSICIONES.sentarse.dur, s0 = C.en(T0), r0 = E.armar(av, s0.pose, { rumbo: s0.rumbo, x: s0.x, y: s0.y }), botas = [0, 1].map(l => [r0.talon[l].slice(0, 2), r0.punta[l].slice(0, 2)]);
    const f = [Math.sin(S.rumbo * RAD), Math.cos(S.rumbo * RAD)], der = [Math.cos(mira * RAD), -Math.sin(mira * RAD)], sg = Math.sign(der[0] * f[0] + der[1] * f[1]) || 1;   // (sg: si los pies de la cama le quedan a la derecha)
    let falta = 0;
    return { dur, pie: Q, rumbo: mira, en(t){
      const c = t - PRE.fin, abre = tr(t, ...PRE.destapa), tapa = tr(c, T0 + SUBE[0], T0 + SUBE[1]);
      const st = { camison: t > PRE.cambia, botas: c > T0 + .6 ? botas : null, zapatos: av.look.botas || av.look.zapatos || '#5b3a28',
        abre: abre * (1 - tapa), bulto: tr(c, T0 + 2.4, T0 + 3.5), m: { h: m.hombros + 2.6, f: m.fondo * 2 }, ocupa: c > T0 * .8 };
      if (c >= 0) { const s = C.en(Math.min(c, C.dur)), ww = [0, 1].map(l => Math.max(...TIRA[l === C.a ? 'apoya' : 'otra'].map(q => tr(c, T0 + q[0], T0 + q[1]) * (1 - tr(c, T0 + q[2], T0 + q[3])))));
        if (Math.max(...ww) > 0) { const o = { rumbo: s.rumbo, x: s.x, y: s.y }, B = borde(S.m, st); for (const l of [0, 1]) { const w = ww[l]; if (!w) continue; const h = E.armar(av, s.pose, o).hombro[l], q = B(l ? 1 : -1, h), a = E.alcanzar(av, s.pose, l, q, o); falta = a.falta; s.pose.brazos[l] = s.pose.brazos[l].map((v, i) => v + (a.pose.brazos[l][i] - v) * w); } if (Math.max(...ww) > .6) s.pose.manos = ww.map((w, l) => w > .6 ? 'agarra' : s.pose.manos?.[l] || 'relajada'); }
        return { ...s, st, falta }; }
      const k = tr(t, ...PRE.paso), x = Q[0] + (C.pie[0] - Q[0]) * k, y = Q[1] + (C.pie[1] - Q[1]) * k; let p = pie, rumbo = mira;
      if (t < PRE.pone[1]) {
        const mez = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), to = tr(t, ...PRE.toma), al = tr(t, ...PRE.alza), po = tr(t, ...PRE.pone), incl = to * (1 - al);
        p = E.mezclar(E.andar(av, k, 'caminar'), pie, 1 - Math.sin(k * Math.PI)); p.inclinar += 38 * incl; p.girar = (p.girar || 0) - sg * 36 * incl; p.cabeza = [p.cabeza[0], p.cabeza[1] - 8 * al * (1 - po)]; p.manos = to > .8 ? ['agarra', 'agarra'] : undefined;
        for (const l of [0, 1]) p.brazos[l] = mez(mez(mez(p.brazos[l], [70, 6, 14], to), [160, 12, 24], al), pie.brazos[l], po);
        const r = E.armar(av, p, { rumbo, x, y }), hz = r.hombro[0][2], M = [0, 1].map(l => { const h = r.hombro[l], a = [h[0], h[1], h[2] + (r.mano[l][2] - h[2]) * (1 - po)]; return mez(r.mano[l], a, Math.max(al, po)); }); if (t > PRE.toma[1] - .05 && t < PRE.pone[1] - .02) st.trapo = { L: M, l: 12 + (hz - 15) * po, e: 1 + po * 1.3 }; }   // (en las manos, y baja por el cuerpo)
      else if (t < PRE.gira[0]) { const i = tr(t, PRE.paso[1], PRE.destapa[0] + .15) * (1 - tr(t, PRE.destapa[1] - .1, PRE.gira[0] + .05)), g = sg * (-30 + 62 * abre);   // (se inclina, toma la colcha y la lleva hacia los pies)
        p = E.mezclar(pie, { ...pie, inclinar: 40, girar: g, cabeza: [0, -4], brazos: [[68, 6, 16], [68, 6, 16]], piernas: [[12, 5, 16, null], [12, 5, 16, null]] }, i); p.manos = i > .5 ? ['agarra', 'agarra'] : undefined; }
      else { const g = tr(t, ...PRE.gira); rumbo = (mira + 180 * g) % 360; p = E.mezclar(E.andar(av, g, 'caminar'), pie, 1 - .6 * Math.sin(g * Math.PI)); }
      return { pose: p, x, y, rumbo, st }; } }; }
  const POSTURA = n => ({ ...E.POSTURAS[n] });
  // ---- los muebles: el lado libre de cada cama
  function preparar(L){
    for (const m of L.filter(m => m.cosa === 'cama')) { const pz = CASA.piezas.find(p => p.id === m.lugar && p.piso === m.piso), g = (m.giro || 0) * RAD, ex = [Math.cos(g), Math.sin(g)], ey = [-Math.sin(g), Math.cos(g)];
      if (!/^(pieza|cuarto_de_la_cocina)$/.test(m.lugar)) { const c = m.cabeza || -1; m.largo += 9; m.en = [m.en[0] - ey[0] * c * 4.5, m.en[1] - ey[1] * c * 4.5, m.en[2] || 0]; m.pl = CASA.delPlano(m.en[0], m.en[1]); if (m.casa) m.casa = m.en.slice(); m.huella.h = [12, m.largo / 2]; }   // (las de los grandes, más largas hacia los pies: que no se les salgan)
      const libre = l => { const q = CASA.delPlano(m.en[0] + ex[0] * l * LAT, m.en[1] + ex[1] * l * LAT); return Math.min(q[0] - pz.x, pz.x + pz.w - q[0], q[1] - pz.y, pz.y + pz.h - q[1]); }, l = libre(1) > libre(-1) ? 1 : -1;
      if (libre(l) < 10) continue; m.colcha ||= ['#7a5a4a', '#e9dcc4']; m.lado = [ex[0] * l, ex[1] * l];
    } }
  // (cada cuadro: cómo está cada cama, según quién se está acostando, durmiendo o levantando)
  function alDia(L, gente){ for (const m of L) if (m.cosa === 'cama') { const P = gente.find(P => P.enCama?.m === m && P.enCama.st); m.st = P ? P.enCama.st : null; } }
  const clave = m => { const s = m.st; return s ? JSON.stringify([s.trapo, s.botas, s.abre, s.bulto, s.ocupa]) : ''; };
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
  function camison(g, m, P, z0, L, H){ const { L: [a, b], l, e: gr } = m.st.trapo, dx = b[0] - a[0], dy = b[1] - a[1], ll = Math.hypot(dx, dy) || 1, W2 = (k, z, e = 0) => P([a[0] + dx * k - dy / ll * e * gr, a[1] + dy * k + dx / ll * e * gr, z0 + a[2] + (b[2] - a[2]) * k + z]);   // (el camisón, en las manos: con su grueso, para que de canto no sea una raya)
    L.push({ ropa: m.st, d: H([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z0 + 16]) + 70, f: () => { D.blob(g, casco([-1, 1].flatMap(e => [W2(-.1, 1, e), W2(.5, .4, e * 2), W2(1.1, 1, e), W2(1.25, -l * .5, e * 3), W2(1.35, -l, e * 3.4), W2(.5, -l - 1.2, e * 4), W2(-.35, -l, e * 3.4), W2(-.25, -l * .5, e * 3)])), '#f3eee2'); for (const e of [-1, 1]) for (const k of [.2, .8]) D.linea(g, [W2(k, -2, e * 2), W2(k + (k - .5) * .25, -l + 1, e * 3)], 'rgba(50,30,30,.25)', 1, k * 9 + e); } }); }
  // (la envoltura convexa de unos puntos de la pantalla)
  function casco(L){ const p = L.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), x = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), m = q => { const h = []; for (const v of q) { while (h.length > 1 && x(h[h.length - 2], h[h.length - 1], v) <= 0) h.pop(); h.push(v); } return h.slice(0, -1); }; return [...m(p), ...m(p.reverse())]; }
  function botas(g, m, P, z0, L, H, s){ const st = m.st; if (!st?.botas) return;
    for (const [a, b] of st.botas) L.push({ d: H([a[0], a[1], z0]), f: () => { const p = P([a[0], a[1], z0 + 1.2]), q = P([b[0], b[1], z0 + 1]), t = P([a[0] * .85 + b[0] * .15, a[1] * .85 + b[1] * .15, z0 + 6]), r = Math.hypot(t[0] - p[0], t[1] - p[1]) * .33, dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1;
      const an = Math.atan2(dy, dx), arco = (c, r, d, n = 6) => Array.from({ length: n + 1 }, (_, i) => { const w = an + d + i / n * Math.PI; return [c[0] + Math.cos(w) * r, c[1] + Math.sin(w) * r]; }); D.blob(g, [...arco(p, r, Math.PI / 2), ...arco(q, r * .9, -Math.PI / 2)], st.zapatos);
      D.blob(g, [[p[0] - r, p[1]], [p[0] - r * 1.05, (p[1] + t[1]) / 2], [t[0] - r, t[1]], [t[0], t[1] - r * .35], [t[0] + r, t[1]], [p[0] + r * 1.05, (p[1] + t[1]) / 2], [p[0] + r, p[1]]], st.zapatos); D.ell(g, t[0], t[1], r * .75, r * .32, '#2e1c14'); } }); }
  // (lo que se agrega a la lista del pintor por cada cama)
  function pintar(g, m, P, z0, L, H, s, dCama){ 
    const st = m.st; if (st?.trapo) camison(g, m, P, z0, L, H); botas(g, m, P, z0, L, H, s); L.push({ d: st?.ocupa ? H([m.en[0], m.en[1], z0 + 14]) + 34 : dCama + .01, f: () => colcha(g, m, P, z0, s) }); }
  return { rutina, vestida, preparar, alDia, clave, pintar };
})();

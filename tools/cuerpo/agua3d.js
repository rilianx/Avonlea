/* ---------- meterse al agua: se hunde, se moja, chorrea y se seca ----------
   El lago y los ríos tienen hondura (MAPA.hondura: 0, tierra firme; en la orilla, poco a poco más). Quien juega puede entrar:
     Agua3d.paso(P, dt)      cuánto queda hundida ahora (se resta a su altura); de paso, moja, salpica y seca
     Agua3d.freno(P)         cuánto le cuesta andar (1: nada)
     Agua3d.pose(P, pose)    los brazos afuera para no perder pie; donde no toca el fondo, patalea
     Agua3d.vestida(P, av)   la misma ropa, más oscura de mojada (y el pelo, si metió la cabeza)
     Agua3d.dibujar(…)       el agua que tapa lo hundido, los anillos, las gotas y las burbujas
   Donde no toca el fondo se va abajo un momento —burbujas— y vuelve a salir, con el agua al cuello; de ahí, chapoteando, a la orilla.
   Mojada, gotea hasta secarse: sola, en unos minutos; junto a la estufa, mucho antes. P.mojada: { n: de 0 a 1, cabeza } */
var Agua3d = (() => {
  const CUELLO = 9, BAJO = 2.3, gotas = [], anillos = [], mezcla = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
  const de = P => P.agua ??= { hund: 0, cab: 46, sig: 0, t: 0 }, nueva = (x, y, z, v, tipo = 'gota') => { if (gotas.length < 160) gotas.push({ x, y, z, vx: (Math.random() - .5) * v, vy: (Math.random() - .5) * v, vz: tipo === 'gota' ? v * (.7 + Math.random() * .7) : 0, t: 0, tipo }); };
  const anillo = (x, y, r = 4) => { if (anillos.length < 24) anillos.push({ x, y, r, t: 0 }); };
  function paso(P, dt){
    const A = de(P), h = P.area === 'afuera' && !P.lejos ? MAPA.hondura(P.x, P.y) : 0; A.t += dt;
    if (!A.hund && h <= 0) { seca(P, dt); return 0; }
    if (P.r && !A.hund && P.modo === 'libre') A.cab = P.r.cabeza[2];
    const flota = A.cab - CUELLO, hondo = h > flota + 4; let meta = Math.min(h, flota + 1.2 * Math.sin(A.t * 2.6));
    if (!hondo) { A.bajo = null; A.sig = 0; }
    else { if (A.bajo == null && A.t > A.sig) A.bajo = 0;   // (no toca: se va abajo… y vuelve)
      if (A.bajo != null) { A.bajo += dt; meta = flota + Math.sin(Math.min(1, A.bajo / BAJO) * Math.PI) * Math.min(h - flota, CUELLO + 20); if (Math.random() < dt * 14) nueva(P.x + (Math.random() - .5) * 9, P.y + (Math.random() - .5) * 9, .3, 3, 'burbuja');
        if (A.bajo > BAJO) { A.bajo = null; A.sig = A.t + 9 + Math.random() * 6; for (let i = 0; i < 16; i++) nueva(P.x, P.y, 3, 26); anillo(P.x, P.y, 9); } } }
    const ant = A.hund; A.hund += Math.max(-46 * dt, Math.min(95 * dt, meta - A.hund)); if (h <= 0 && A.hund < .6) A.hund = 0;
    if (A.hund - ant > 1.6 && A.hund > 12 && A.t > (A.plaf || 0)) { A.plaf = A.t + 1.5; for (let i = 0; i < 34; i++) nueva(P.x + (Math.random() - .5) * 10, P.y + (Math.random() - .5) * 10, 2, 46); anillo(P.x, P.y, 12); anillo(P.x, P.y, 5); }   // (¡plaf!: cayó desde el muelle)
    A.onda = (A.onda || 0) - dt * (1 + P.v / 9); if (A.onda < 0 && A.hund > 1) { A.onda = .9; anillo(P.x, P.y, 5); if (P.v > 6) for (let i = 0; i < 4; i++) nueva(P.x, P.y, 1, 9 + P.v * .25); }
    const M = P.mojada ??= { n: 0, cabeza: false }; M.n = Math.max(M.n, Math.min(1, A.hund / 26)); if (A.hund > A.cab - 2) M.cabeza = true;
    return A.hund; }
  function seca(P, dt){ const M = P.mojada; if (!M) return; const alFuego = P.area !== 'afuera' && MUEBLES_CASA.some(m => (m.cosa === 'estufa' || m.cosa === 'chimenea') && m.area === P.area && Math.hypot(m.en[0] - P.x, m.en[1] - P.y) < 60);
    M.n -= dt / (alFuego ? 80 : 240); if (M.n <= 0) { P.mojada = null; return; }
    if (P.r && !P.lejos && Math.random() < dt * 12 * M.n * M.n) { const a = Math.random() * 7, z = (P.lift || 0) + (M.cabeza && Math.random() < .3 ? P.r.cabeza[2] - 6 : 13); const q = { x: P.x + Math.cos(a) * 6, y: P.y + Math.sin(a) * 6, z, vx: 0, vy: 0, vz: 0, t: 0, tipo: 'gota', piso: P.lift || 0 }; if (gotas.length < 160) gotas.push(q); } }
  function cuadro(dt){
    for (const q of gotas) { q.t += dt; if (q.tipo === 'burbuja') continue; q.vz -= 130 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.z < (q.piso || 0)) { q.t = 9; if (q.vz < -30 && MAPA.hondura(q.x, q.y) > 0 && Math.random() < .25) anillo(q.x, q.y, 1); } }
    for (const a of anillos) a.t += dt;
    for (const [L, v] of [[gotas, 2.5], [anillos, 1.8]]) for (let i = L.length - 1; i >= 0; i--) if (L[i].t > (L[i].tipo === 'burbuja' ? .8 : v)) L.splice(i, 1); }
  const freno = P => 1 - .62 * Math.min(1, (P.agua?.hund || 0) / 30);
  function pose(P, p){ const A = P.agua; if (!A?.hund || A.hund < 9 || P.modo !== 'libre') return p;
    const flota = A.hund > A.cab - CUELLO - 3, k = Math.min(1, (A.hund - 9) / 12), t = A.t, s = Math.sin(t * 6), mix = (a, b) => a.map((v, i) => v == null || b[i] == null ? b[i] : v + (b[i] - v) * k);
    const br = A.bajo != null ? [[128 + 12 * s, 34, 24], [128 - 12 * s, 34, 24]] : flota ? [[66 + 24 * s, 38 - 10 * s, 34], [66 - 24 * s, 38 + 10 * s, 34]] : [[14 + 5 * s, 52, 30], [14 - 5 * s, 52, 30]];
    return { ...p, brazos: p.brazos.map((b, i) => mix(b, br[i])), ...(flota ? { piernas: [[14 + 24 * s, 5, 34, 0], [14 - 24 * s, 5, 34, 0]], cabeza: [0, A.bajo != null ? -18 : -10] } : {}) }; }
  // (mojada: lo mismo, más oscuro; la cara y las manos, no)
  const cache = new Map(), SECO = new Set(['skin', 'ojos', 'freckles', 'zapatos', 'botas', 'brooch', 'lamina', 'estilo']), PELO = new Set(['hair', 'hairD', 'beard', 'scarf', 'bow', 'hat']);
  const moja = (L, n, cab) => Object.fromEntries(Object.entries(L).map(([k, v]) => [k, SECO.has(k) || (PELO.has(k) && !cab) ? v : typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? mezcla(v, '#2f4354', .42 * n) : v && typeof v === 'object' && !Array.isArray(v) ? moja(v, n, cab) : v]));
  function vestida(P, av){ const M = P.mojada; if (!M || P.enCama?.st?.camison) return av; const n = Math.ceil(M.n * 4) / 4, k = `${av.nombre}|${n}|${M.cabeza}`; let c = cache.get(k); if (c?.de !== av.look) cache.set(k, c = { de: av.look, av: { ...av, look: moja(av.look, n, M.cabeza) } }); return c.av; }
  /* (después del cuerpo: el agua por encima de lo que quedó abajo —del corte del agua, un óvalo alrededor del cuerpo, hacia los pies—) */
  function dibujar(g, P, cosas, a, b, Ppt, esc){
    const A = P.agua, aro = (x, y, r, z = 0) => Array.from({ length: 21 }, (_, i) => Ppt([x + Math.cos(i * Math.PI / 10) * r, y + Math.sin(i * Math.PI / 10) * r, z]));
    const d = cosas.slice(a, b).reduce((m, q) => Math.max(m, q.d), -Infinity), k = esc([P.x, P.y, 0]); if (!k) return;
    for (const o of anillos) { const f = o.t / 1.8, q = aro(o.x, o.y, o.r + 20 * f); cosas.push({ d: E.hondura([o.x, o.y, 0]) - 12, f: () => { g.beginPath(); q.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); g.lineWidth = Math.max(.7, .35 * k); g.strokeStyle = `rgba(255,255,255,${(.75 * (1 - f)).toFixed(2)})`; g.stroke(); } }); }
    if (A?.hund > .5 && d > -Infinity) { const [x, y] = P.dibujo?.mundo || [P.x, P.y], c = Ppt([x, y, 0]), pie = Ppt([x, y, -A.hund]), R = aro(x, y, A.hund > A.cab - 4 ? 1 : A.hund > 26 ? 7.5 : 8.5).sort((p, q) => p[0] - q[0]), iz = R[0], de = R[R.length - 1], bajo = R.filter(p => p[1] >= (iz[1] + de[1]) / 2 - .01);
      const an = Math.max(15, Math.min(30, 12 + A.hund * .7)) * k * (MAPA.enAgua(x, y) ? 1 : .68), al = Math.max(0, pie[1] - c[1]) + 7 * k, col = MAPA.colorAgua(x, y), cab = A.hund > A.cab - 4;
      cosas.push({ d: d + .01, f: () => { g.save(); g.beginPath(); g.moveTo(c[0] - an, iz[1]); g.lineTo(iz[0], iz[1]); for (const p of bajo) g.lineTo(p[0], p[1]); g.lineTo(de[0], de[1]); g.lineTo(c[0] + an, de[1]); g.lineTo(c[0] + an, c[1] + al); g.lineTo(c[0] - an, c[1] + al); g.closePath(); g.clip();
        g.translate(c[0], c[1]); g.scale(an, al); const G = g.createRadialGradient(0, .1, .1, 0, .1, 1), f = Math.min(.93, .5 + A.hund / 60), h = o => col + Math.round(o * 255).toString(16).padStart(2, '0'); G.addColorStop(0, h(f)); G.addColorStop(.72, h(f)); G.addColorStop(1, h(0)); g.fillStyle = G; g.fillRect(-1, -1, 2, 2); g.restore();
        if (!cab) { g.beginPath(); bajo.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); g.lineWidth = Math.max(.9, .55 * k); g.strokeStyle = 'rgba(255,255,255,.8)'; g.stroke(); } } }); }
    for (const q of gotas) { const p = Ppt([q.x, q.y, q.z]), r = (q.tipo === 'burbuja' ? .6 + q.t * 1.6 : .55) * k; cosas.push({ d: d + .02, f: () => { g.beginPath(); g.ellipse(p[0], p[1], r, q.tipo === 'burbuja' ? r : r * 1.35, 0, 0, 7); g.fillStyle = q.tipo === 'burbuja' ? 'rgba(255,255,255,.28)' : 'rgba(214,236,246,.92)'; g.fill(); g.lineWidth = Math.max(.5, .2 * k); g.strokeStyle = q.tipo === 'burbuja' ? 'rgba(255,255,255,.95)' : 'rgba(90,140,165,.7)'; g.stroke(); } }); } }
  const moja_ = (P, n = 1, cabeza = true) => { P.mojada = { n, cabeza }; };
  return { paso, cuadro, freno, pose, vestida, dibujar, moja: moja_, gotas, anillos };
})();

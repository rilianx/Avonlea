/* CUÁNTO MAPA AGUANTA EL 3D: pone en jugar.html el mapa del juego original (los árboles, los arbustos y las cercas, donde están y a la
   escala de las personas) y toma el tiempo de cada cuadro —pensar (paso) y dibujar, con los puntos ya pintados— en varios lugares
   y con cada cámara; y el de buscar un camino. No cambia el juego: todo pasa adentro de la página de la prueba.
   Uso: node tools/cuerpo/medir_mapa.js [pc|telefono] [--lento 4] [--cerca 900] [--foto] [--imagen carpeta]
     --lento n: el procesador, n veces más lento · --cerca r: solo lo que está a menos de r (como si el mundo se cargara por partes)
     --foto: cada árbol se dibuja una vez y se copia (probar si conviene) */
'use strict';
const path = require('path'), { chromium } = require('playwright');
const A = process.argv.slice(2), val = (k, d) => A.includes(k) ? +A[A.indexOf(k) + 1] : d, tel = A.includes('telefono'), lento = val('--lento', 1), cerca = val('--cerca', 0), foto = A.includes('--foto'), img = A.includes('--imagen') ? A[A.indexOf('--imagen') + 1] : null;
const url = p => 'file://' + path.join(__dirname, '..', p, 'jugar.html');
(async () => {
  const b = await chromium.launch(), er = [];
  const q = await b.newPage(); await q.goto(url('aerea')); await q.waitForFunction(() => typeof escalaBase === 'function' && O.trees.length > 0);
  const M = await q.evaluate(() => ({ k: 1 / escalaBase() / (ALTO / 26 || 1), yo: [YO.x, YO.y], arbol: O.trees.map(t => [t.x, t.y, t.kind]), flores_del_campo: O.bushes.map(t => [t.x, t.y]), cerca: O.props.filter(t => t.kind === 'rail').map(t => [t.x, t.y]), casas: O.props.filter(t => t.kind === 'edificio' || t.kind === 'house').map(t => [t.x, t.y]) })); await q.close();
  const p = await b.newPage(tel ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 } : { viewport: { width: 1366, height: 768 } }); p.on('pageerror', e => er.push(e.message));
  await p.goto(url('cuerpo')); await p.waitForTimeout(1500);
  if (lento > 1) await (await p.context().newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate: lento });
  await p.evaluate(({ M, foto }) => {
    window.requestAnimationFrame = () => 0; const HOY = [...COSAS], TODO = [], K = M.k;
    for (const cosa of ['arbol', 'flores_del_campo', 'cerca']) M[cosa].forEach(([x, y, tipo], i) => { const en = [(x - M.yo[0]) * K, (y - M.yo[1]) * K, 0]; if (Math.abs(en[0]) < 330 && Math.abs(en[1]) < 330) return;   // (el patio, como está)
      const m = { id: 'm_' + cosa + i, cosa, en, giro: cosa === 'cerca' ? 0 : i * 37 % 360, a: 30, tipo, dyn: {} }; if (HUELLA[cosa]) m.huella = HUELLA[cosa](m); TODO.push(m); });
    const mide = f => { const t = performance.now(); f(); return performance.now() - t; }, medio = L => L.sort((a, b) => a - b)[L.length >> 1];
    if (foto) { const antes = D.mueble, F = new Map(); D.mueble = (c, m, o, L, d) => { if (m.cosa !== 'arbol') return antes(c, m, o, L, d);   // (el árbol, una vez por tamaño, altura de cámara y giro; después, copiado)
      const e = c.getTransform().a, S = Math.round(o.s * e * 20) / 20, k = [S, Math.round(E.camara.alto), Math.round((E.camara.giro - m.giro) / 15)].join(), P0 = E.pantalla([m.en[0], m.en[1], 0]); let f = F.get(k);
      if (!f) { f = document.createElement('canvas'); f.width = Math.ceil(110 * S); f.height = Math.ceil(150 * S); const G = f.getContext('2d'), l = []; antes(G, { ...m, en: [0, 0, 0] }, { ...o, x: 55 * S, y: 115 * S, s: S }, l); l.sort((a, b) => a.d - b.d).forEach(x => x.f()); F.set(k, f); }
      const w = 110 * o.s, h = 150 * o.s, x = o.x + P0[0] * o.s, y = o.y + P0[1] * o.s; L.push({ d: d ?? E.hondura([m.en[0], m.en[1], 0]), f: () => c.drawImage(f, x - 55 * o.s, y - 115 * o.s, w, h) }); }; }
    // (el buscador de prueba: la misma cuadrícula, pero cada cosa marca solo sus casillas, los abiertos van en un montón y se ve por las casillas)
    const ligero = (a, b, obs) => { const R = RADIO + 1, C = 4, Mg = 70, x0 = Math.min(a[0], b[0]) - Mg, y0 = Math.min(a[1], b[1]) - Mg, nx = Math.ceil((Math.max(a[0], b[0]) + Mg - x0) / C), ny = Math.ceil((Math.max(a[1], b[1]) + Mg - y0) / C), oc = new Uint8Array(nx * ny);
      const pt = k => [x0 + (k % nx + .5) * C, y0 + (Math.floor(k / nx) + .5) * C], cel = ([x, y]) => Math.max(0, Math.min(ny - 1, Math.floor((y - y0) / C))) * nx + Math.max(0, Math.min(nx - 1, Math.floor((x - x0) / C))), junto = (x, y) => Math.hypot(x - a[0], y - a[1]) < 6 || Math.hypot(x - b[0], y - b[1]) < 6;
      for (const m of obs) { const L = Math.hypot(m.huella.h[0], m.huella.h[1]) + Math.hypot(...(m.huella.c || [0, 0])) + R * 1.5, i0 = Math.max(0, Math.floor((m.en[0] - L - x0) / C)), i1 = Math.min(nx - 1, Math.ceil((m.en[0] + L - x0) / C)), j0 = Math.max(0, Math.floor((m.en[1] - L - y0) / C)), j1 = Math.min(ny - 1, Math.ceil((m.en[1] + L - y0) / C));
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const [x, y] = pt(j * nx + i), [u, v] = enCosa(m, x, y); if (Math.abs(u) < m.huella.h[0] + R && Math.abs(v) < m.huella.h[1] + R && !junto(x, y)) oc[j * nx + i] = 1; } }
      const ve = (p, q) => { const n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 2); for (let k = 1; k < n; k++) if (oc[cel([p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n])]) return false; return true; }; if (ve(a, b)) return [b];
      const ia = cel(a), ib = cel(b), bxy = pt(ib), gg = new Float32Array(nx * ny).fill(Infinity), prev = new Int32Array(nx * ny).fill(-1), ce = new Uint8Array(nx * ny), H = []; gg[ia] = 0;
      const h = k => { const [x, y] = pt(k), dx = Math.abs(x - bxy[0]), dy = Math.abs(y - bxy[1]); return Math.max(dx, dy) + .414 * Math.min(dx, dy); };
      const mete = e => { let i = H.push(e) - 1; while (i) { const p = (i - 1) >> 1; if (H[p][0] <= e[0]) break; H[i] = H[p]; i = p; } H[i] = e; }, saca = () => { const r = H[0], e = H.pop(); if (H.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= H.length) break; if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++; if (H[c][0] >= e[0]) break; H[i] = H[c]; i = c; } H[i] = e; } return r; };
      mete([h(ia), ia]); while (H.length) { const k = saca()[1]; if (ce[k]) continue; ce[k] = 1; if (k === ib) break; const cx = k % nx, cy = Math.floor(k / nx);
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const X = cx + dx, Y = cy + dy; if (X < 0 || Y < 0 || X >= nx || Y >= ny) continue; const v = Y * nx + X; if (oc[v] || ce[v] || (dx && dy && (oc[cy * nx + X] || oc[Y * nx + cx]))) continue;
          const n = gg[k] + (dx && dy ? 1.414 : 1) * C; if (n < gg[v]) { gg[v] = n; prev[v] = k; mete([n + h(v), v]); } } }
      if (!ce[ib]) return [b]; const ps = []; for (let k = ib; k !== -1 && k !== ia; k = prev[k]) ps.unshift(pt(k)); ps[ps.length - 1] = b; const out = []; let p = a, i = 0;
      while (i < ps.length) { let j = i; while (j + 1 < ps.length && ve(p, ps[j + 1])) j++; out.push(ps[j]); p = ps[j]; i = j + 1; } return out; };
    window.PRUEBA = {
      n: TODO.length, K,
      poner(x, y, cam, z, todo, radio){ COSAS.splice(0, COSAS.length, ...HOY, ...(todo ? radio ? TODO.filter(m => Math.hypot(m.en[0] - x, m.en[1] - y) < radio) : TODO : [])); yo.area = 'afuera'; yo.x = x; yo.y = y; yo.modo = 'libre'; yo.ir = null; yo.rumbo = 180; CAM.x = x; CAM.y = y; ponerCam(cam); zoom = z; },
      cuadros(n){ const T = [], J = [], R = []; let v = 0; const mu = D.mueble; D.mueble = (...a) => { v++; return mu(...a); };
        for (let i = 0; i < n + 3; i++) { v = 0; const a = mide(() => { reloj += .016; ultDt = .016; paso(.016); }), j = mide(dibujar), r = mide(() => g.getImageData(0, 0, 1, 1)); if (i > 2) { T.push(a); J.push(j); R.push(r); } } D.mueble = mu;
        return { paso: medio(T), dib: medio(J), pinta: medio(R), v }; },
      camino(x, y, d){ let a = 0, b = 0, la = 0, lb = 0; const choca = [0, 0], cual = new Set(); const largo = (p, L) => L.reduce(([q, n], r) => [r, n + Math.hypot(r[0] - q[0], r[1] - q[1])], [p, 0])[1], obs = COSAS.filter(m => m.huella);
        for (const g of [0, 90, 180, 270]) { const r = g * Math.PI / 180, de = [x, y], a0 = [x + Math.cos(r) * d, y + Math.sin(r) * d]; let L, N; a = Math.max(a, mide(() => { L = camino(de, a0); })); b = Math.max(b, mide(() => { N = ligero(de, a0, obs); })); la += largo(de, L); lb += largo(de, N);
          [L, N].forEach((C, w) => { let p = de; for (const q of C) { const n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1])); for (let k = 1; k < n; k++) { const X = p[0] + (q[0] - p[0]) * k / n, Y = p[1] + (q[1] - p[1]) * k / n; if (Math.hypot(X - de[0], Y - de[1]) < 9 || Math.hypot(X - a0[0], Y - a0[1]) < 9) continue;
            const m = obs.find(m => { const [u, v] = enCosa(m, X, Y); return Math.abs(u) < m.huella.h[0] + RADIO - 1 && Math.abs(v) < m.huella.h[1] + RADIO - 1; }); if (m) { choca[w]++; cual.add(m.id + ' en ' + [X, Y].map(Math.round) + ' rumbo ' + g); } } p = q; } }); }
        return [a, b, Math.round(la), Math.round(lb), choca, [...cual].slice(0, 2)]; },
      bosque(){ let m = null, n = 0; for (const t of TODO) if (t.cosa === 'arbol') { let c = 0; for (const u of TODO) if (Math.abs(u.en[0] - t.en[0]) < 250 && Math.abs(u.en[1] - t.en[1]) < 250) c++; if (c > n) { n = c; m = t; } } return [m.en[0] + 12, m.en[1] + 12, n]; } };
  }, { M, foto });
  const f = x => x.toFixed(1).padStart(6), info = await p.evaluate(() => [PRUEBA.n, PRUEBA.K, ...PRUEBA.bosque()]), [n, K, bx, by] = info;
  console.log(`${tel ? 'teléfono 390×844@2' : 'pc 1366×768'}${lento > 1 ? `, procesador ${lento}× más lento` : ''}${cerca ? `, solo lo que está a menos de ${cerca}` : ''}${foto ? ', árboles copiados' : ''} · el mapa: ${n} cosas y ${M.casas.length} casas; 1 px del 2D = ${K.toFixed(2)} del 3D`);
  console.log('lugar'.padEnd(34) + '  piensa  dibuja   pinta  = ms   cosas dibujadas');
  for (const [nom, x, y, cam, z, todo] of [['patio, como hoy', 0, 130, 'cerca', 1, 0], ['patio, con todo el mapa', 0, 130, 'cerca', 1, 1], ['bosque', bx, by, 'cerca', 1, 1], ['bosque, alejada (zoom ,5)', bx, by, 'cerca', .5, 1], ['patio, detrás de ella, hoy', 0, 130, 'detras', 1, 0], ['patio, detrás de ella, con todo', 0, 130, 'detras', 1, 1], ['bosque, detrás de ella', bx, by, 'detras', 1, 1]]) {
    const r = await p.evaluate(([x, y, cam, z, todo, r]) => { PRUEBA.poner(x, y, cam, z, todo, r); return PRUEBA.cuadros(cam === 'detras' && todo && !r ? 7 : 15); }, [x, y, cam, z, todo, cerca]);
    console.log(nom.padEnd(34) + f(r.paso) + '  ' + f(r.dib) + '  ' + f(r.pinta) + f(r.paso + r.dib + r.pinta) + '   ' + r.v);
    if (img) await p.screenshot({ path: path.join(img, `mapa_${nom.replace(/[^a-z]+/gi, '_')}${foto ? '_foto' : ''}.png`) }); }
  for (const [nom, x, y, todo] of [['patio, hoy', 0, 130, 0], ['bosque', bx, by, 1]]) for (const d of [200, 600, 1200]) {
    const t = await p.evaluate(([x, y, d, todo, r]) => { PRUEBA.poner(x, y, 'cerca', 1, todo, r); return PRUEBA.camino(x, y, d); }, [x, y, d, todo, cerca]); console.log(`buscar un camino de ${String(d).padEnd(4)} (${nom}): ${t[0].toFixed(0)} ms; con el buscador de prueba, ${t[1].toFixed(0)} ms (largo ${t[2]} y ${t[3]}${t[4][0] + t[4][1] ? `; pasos que chocan: ${t[4].join(' y ')}, ${t[5].join(' · ')}` : ''})`); }
  if (er.length) console.log('errores:', [...new Set(er)].slice(0, 5)); await b.close();
})();

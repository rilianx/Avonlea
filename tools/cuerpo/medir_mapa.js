/* CUÁNTO CUESTA EL MUNDO DEL 3D: abre jugar.html y toma el tiempo de cada cuadro —pensar (paso) y dibujar, con los puntos ya pintados— en
   varios lugares y con cada cámara; y prueba los caminos: cuánto tardan, si llegan y si atraviesan algo.
   Uso: node tools/cuerpo/medir_mapa.js [telefono] [--lento 4]     (--lento n: el procesador, n veces más lento)
   Sale con error si un camino choca con algo o tarda más de 150 ms. */
'use strict';
const path = require('path'), { chromium } = require('playwright'), A = process.argv.slice(2), tel = A.includes('telefono'), lento = A.includes('--lento') ? +A[A.indexOf('--lento') + 1] : 1;
const LUGARES = [['el patio', 0, 130, 'cerca', 1, 180], ['el patio, detrás de ella', 0, 130, 'detras', 1, 180], ['el Camino Blanco', 480, 30, 'cerca', 1, 180], ['el Camino Blanco, detrás de ella', 380, 75, 'detras', 1, 95], ['el bosque', 700, -500, 'cerca', 1, 180], ['el bosque, alejada', 700, -500, 'cerca', .5, 180], ['el bosque, lo más lejos', 700, -500, 'cerca', 0, 180], ['el patio, lo más lejos', 0, 130, 'cerca', 0, 180], ['el bosque, detrás de ella', 600, -400, 'detras', 1, 140], ['el granero', -440, 250, 'cerca', 1, 180]];
const VIAJES = [['al otro lado del arroyo', [60, -190], [60, -262]], ['del patio al granero', [0, 40], [-520, 300]], ['del patio a la granja', [0, 40], [-840, -470]], ['del granero al bosque', [-520, 300], [800, -520]], ['de atrás de la casa al Camino Blanco', [0, 620], [700, 30]], ['de la granja a la cocina', [-840, -470], 'cocina'], ['de la cocina al bosque', 'cocina', [700, -480]]];
(async () => {
  const b = await chromium.launch(), er = []; let mal = 0;
  const p = await b.newPage(tel ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 } : { viewport: { width: 1366, height: 768 } }); p.on('pageerror', e => er.push(e.message));
  await p.goto('file://' + path.join(__dirname, 'jugar.html')); await p.waitForTimeout(1500); if (lento > 1) await (await p.context().newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate: lento });
  console.log(`${tel ? 'teléfono 390×844@2' : 'pc 1366×768'}${lento > 1 ? `, procesador ${lento}× más lento` : ''}\n${'lugar'.padEnd(36)}  piensa  dibuja   pinta  = ms   cosas dibujadas`);
  await p.evaluate(() => { window.requestAnimationFrame = () => 0; window.mide = f => { const t = performance.now(); f(); return performance.now() - t; }; });
  const f = x => x.toFixed(1).padStart(6);
  for (const [nom, ...v] of LUGARES) { const r = await p.evaluate(([x, y, cam, z, rumbo]) => { yo.area = 'afuera'; yo.x = CAM.x = x; yo.y = CAM.y = y; yo.modo = 'libre'; yo.ir = null; yo.rumbo = rumbo; ponerCam(cam); ponerZoom(z); MAPA.cerca(COSAS, x, y, alcance());
      const L = [[], [], []], mu = D.mueble, medio = L => L.sort((a, b) => a - b)[L.length >> 1]; let n = 0; D.mueble = (...a) => { n++; return mu(...a); };
      for (let i = 0; i < 18; i++) { n = 0; const t = [mide(() => { reloj += .016; ultDt = .016; paso(.016); }), mide(dibujar), mide(() => g.getImageData(0, 0, 1, 1))]; if (i > 2) t.forEach((v, k) => L[k].push(v)); } D.mueble = mu; return [...L.map(medio), n]; }, v);
    console.log(nom.padEnd(36) + f(r[0]) + '  ' + f(r[1]) + '  ' + f(r[2]) + f(r[0] + r[1] + r[2]) + '   ' + r[3]); }
  for (const [nom, de, a] of VIAJES) { const r = await p.evaluate(([de, a]) => { const c = CASA.piezas.find(q => q.id === 'cocina'), C = [c.x + c.w / 2, c.y + c.h / 2 + 20], dentro = de === 'cocina', q = dentro ? CASA.enPlano(0, ...C) : de; yo.area = dentro ? 'piso0' : 'afuera'; [yo.x, yo.y] = q; MAPA.cerca(COSAS, ...q);
      const fin = a === 'cocina' ? C : CASA.delPlano(...a), W = CASA.enPlano(0, ...fin); let L; const t = mide(() => { L = viaje(0, fin, null); }); if (!L) return { t }; let o = q, largo = 0; const toca = new Set(), obs = obstaculos();
      for (const s of L) { const d = Math.hypot(s[0] - o[0], s[1] - o[1]); largo += d; for (let k = 1; k < d; k++) { const x = o[0] + (s[0] - o[0]) * k / d, y = o[1] + (s[1] - o[1]) * k / d; if (CASA.dentro(...CASA.delPlano(x, y)) || [q, W].some(e => Math.hypot(x - e[0], y - e[1]) < 9)) continue; for (const m of obs) { const [u, v] = enCosa(m, x, y); if (Math.abs(u) < m.huella.h[0] + 3 && Math.abs(v) < m.huella.h[1] + 3) toca.add(m.id); } } o = s; }
      return { t, largo, toca: [...toca], falta: Math.hypot(o[0] - W[0], o[1] - W[1]) }; }, [de, a]);
    const ok = r.largo && !r.toca.length && r.falta < 1 && r.t < 150 * lento; if (!ok) mal++; console.log(`${ok ? '✔' : '✘'} ${nom}: ${r.t.toFixed(0)} ms${r.largo ? `, ${r.largo.toFixed(0)} de largo${r.toca.length ? ', ATRAVIESA ' + r.toca.join(' y ') : ''}` : ', NO HAY CAMINO'}`); }
  if (er.length) { mal++; console.log('errores:', [...new Set(er)].slice(0, 5)); } await b.close(); process.exitCode = mal ? 1 : 0;
})();

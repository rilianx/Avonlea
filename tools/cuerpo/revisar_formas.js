/* LAS FORMAS: que cada cosa que se toma mida lo mismo en su lugar y en la mano. Pasa todos los gestos, con Ana, Matthew
   y Marilla, y las cosas en su lugar; mira cada dibujo que se hace (D.testigo): los ejes de la cosa no se estiran, y el palo llega
   a la mano de atrás.    node tools/cuerpo/revisar_formas.js [lámina.png] */
'use strict';
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1600, height: 900 } }), er = []; p.on('pageerror', e => er.push(e.message));
  await p.addInitScript(() => { window.requestAnimationFrame = () => 0; }); await p.goto('file://' + path.join(__dirname, 'jugar.html')); await p.waitForTimeout(1200);
  const R = await p.evaluate(() => {
    const cv = document.createElement('canvas'); cv.width = cv.height = 300; const g = cv.getContext('2d'), mal = {}, visto = {}; let donde = '';
    const largo = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), nota = (k, t) => { (mal[k + ': ' + t] ||= new Set()).add(donde); };
    D.testigo.ver = (k, q) => { (visto[k] ||= new Set()).add(donde.split(' ')[0]); const o = q(0, 0, 0); [[1, 0, 0], [0, 1, 0], [0, 0, 1]].forEach((e, i) => { const v = largo(q(...e), o); if (v > 1e-6 && Math.abs(v - 1) > .01) nota(k, 'el eje ' + 'abz'[i] + ' mide ' + v.toFixed(2)); }); };
    const avs = [A.ana, A.matthew, A.marilla];
    for (const av of avs) for (const n of Object.keys(GE.GESTOS)) { let C; try { C = GE.clip(av, n); } catch { continue; } const N = C.cuadros.length; donde = 'mano ' + n + ' (' + av.nombre + ')';
      for (let i = 0; i < N; i += Math.max(1, Math.floor(N / 10))) { const q = C.cuadros[i]; if (!q.mano?.some(Boolean)) continue; D.dibujar(g, av, q, { rumbo: 40, mundo: [0, 0], s: 2, x: 150, y: 250, t: 1 });
        q.mano.forEach((k, l) => { if (!D.LARGO_UTIL[k]) return; const r = E.armar(av, q), a = r.mano[l], c = r.mano[1 - l], lu = largo(a, c), hasta = k === 'escoba' ? a[2] / ((a[2] - c[2]) / lu) : lu; if (hasta > D.LARGO_UTIL[k] - .6) nota(k, 'el palo no llega (' + hasta.toFixed(0) + ' de ' + D.LARGO_UTIL[k] + ')'); }); } }
    const COSAS_ = ['botella', 'libro', 'martillo', 'huevos', 'escoba', 'azada', 'hacha', 'horqueta', 'regadera', 'baldes', 'leña']; donde = 'lugar';
    for (const k of COSAS_) D.mueble(g, k === 'botella' ? { cosa: 'mesa', en: [0, 0, 0], cosas: [[0, 0, k]] } : { cosa: k, en: [0, 0, 0] }, { x: 150, y: 250, s: 2, t: 1 });
    donde = 'mano'; for (const k of ['libro', 'martillo', 'cesta_huevos', 'botella', ...['escoba', 'azada', 'hacha', 'horqueta'].map(x => 'palo_' + x)]) D.dibujar(g, JUG.av, GE.DEL_MOTOR.llevar(JUG.av, { ...E.POSTURAS.de_pie }, k), { rumbo: 40, mundo: [0, 0], s: 2, x: 150, y: 250, t: 1 });
    D.testigo.ver = null; for (const [k, s] of Object.entries(visto)) if (!s.has('mano') || (!s.has('lugar') && k !== 'plato')) nota(k, 'sólo la vi en ' + [...s]);
    return { n: Object.keys(visto), mal: Object.entries(mal).map(([k, s]) => k + ' — ' + [...s].slice(0, 4).join(', ')) }; });
  if (process.argv[2]) { await p.evaluate(() => {
    const cv = document.createElement('canvas'); cv.width = 1600; cv.height = 900; cv.style = 'position:fixed;inset:0;z-index:99999'; document.body.append(cv); const g = cv.getContext('2d'); g.fillStyle = '#dfe8cf'; g.fillRect(0, 0, 1600, 900); E.ponerCamara(22, 0);
    const K = [['botella', 'botella'], ['libro', 'libro'], ['martillo', 'martillo'], ['huevos', 'cesta_huevos'], ['plato', 'plato'], ['escoba', 'palo_escoba', 'barrer', .2], ['azada', 'palo_azada', 'azadonar', .4], ['hacha', 'palo_hacha', 'hachar', .35], ['horqueta', 'palo_horqueta', 'dar_de_comer', .5]];
    K.forEach(([k, m, ge, u], i) => { const x = 20 + (i % 3) * 530, y = 260 + Math.floor(i / 3) * 295, s = 4.2, o = { s, t: 1 }, L = [];
      D.mueble(g, k === 'plato' || k === 'botella' ? { cosa: 'mesa', en: [0, 0, 0], alto: 6, ma: 12, mb: 7, ...(k === 'plato' ? { platos: [[0, 0, 6.1]] } : { cosas: [[0, 0, k]] }) } : { cosa: k, en: [0, 0, 0], giro: 0, apoya: 1, ladea: 2 }, { ...o, x: x + 70, y });
      D.dibujar(g, JUG.av, GE.DEL_MOTOR.llevar(JUG.av, { ...E.POSTURAS.de_pie, sinSombrero: true }, m), { ...o, rumbo: 130, mundo: [0, 0], x: x + 230, y });
      if (ge) { const C = GE.clip(JUG.av, ge).cuadros; D.dibujar(g, JUG.av, { ...C[Math.floor(C.length * u)], objetos: null, sinSombrero: true }, { ...o, rumbo: 100, mundo: [0, 0], x: x + 390, y }); } g.fillStyle = '#333'; g.font = '16px sans-serif'; g.fillText(k, x + 10, y + 22); }); });
    await p.screenshot({ path: process.argv[2] }); }
  console.log(R.n.length + ' formas: ' + R.n.join(', ')); for (const m of [...er, ...R.mal]) console.log('✗ ' + m); console.log(er.length + R.mal.length ? '' : 'Todas miden lo mismo en todas partes.'); await b.close(); process.exitCode = er.length + R.mal.length ? 1 : 0;
})();

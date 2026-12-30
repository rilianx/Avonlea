/* LOS ALREDEDORES, DEL JUEGO ORIGINAL AL 3D: lee el mapa de siempre (en tools/aerea/jugar.html) y escribe mapa_datos.js, en las medidas del
   3D: 1 px del mapa es 1 del 3D, el origen queda en el patio y el norte (arriba en el mapa) es +y.
   Uso: node tools/cuerpo/mapa_exportar.js
   Del patio y de la casa no saca nada (esos son los del 3D). Los árboles que quedan casi pegados se ralean, para que se pueda andar entre ellos. */
'use strict';
const path = require('path'), fs = require('fs'), { chromium } = require('playwright');
const ZONA = { x: [-1250, 1300], y: [-1000, 1150] }, PATIO = [[-290, 340, -290, 175], [-190, 190, 150, 545]], SEPARA = 66;
/* los caminos, por dónde pasan en el 3D (cerca del patio se corren un poco, para no pasar por encima de la vaca, la leña y la mesa; lejos, los del mapa) */
const CAMINOS = [
  { id: 'aldea', pts: [[90, 178], [120, 188], [165, 230], [200, 330], [320, 774], [470, 1010], [560, 1180]] },
  { id: 'camino_blanco', pts: [[-20, 175], [60, 175], [140, 180], [255, 148], [360, 84], [640, 38], [960, 12], [1320, 6]] },
  { id: 'granero', pts: [[110, 177], [40, 175], [-40, 178], [-160, 192], [-270, 210], [-390, 248], [-490, 272], [-520, 322]] },
  { id: 'harrison', pts: [[-160, 192], [-300, 100], [-480, -186], [-640, -326], [-806, -466], [-900, -462], [-920, -428]] }];
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); await p.goto('file://' + path.join(__dirname, '..', 'aerea', 'jugar.html')); await p.waitForFunction(() => typeof O !== 'undefined' && O.trees.length > 0);
  const M = await p.evaluate(() => ({ trees: O.trees.map(t => [t.x, t.y, t.kind, t.s || 1]), bushes: O.bushes.map(t => [t.x, t.y]), campos: O.FIELDS.map(f => [f.x, f.y, f.w, f.h, f.crop, f.rows]), av: O.AREAS.avena, granero: O.BARN, harrison: O.HOUSES.hh.at })); await b.close();
  const a3 = (x, y) => [Math.round(x - 1760), Math.round(5334 - y)], enZona = ([x, y]) => x > ZONA.x[0] && x < ZONA.x[1] && y > ZONA.y[0] && y < ZONA.y[1];
  const aTramo = (q, a, c) => { const dx = c[0] - a[0], dy = c[1] - a[1], t = Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(q[0] - a[0] - dx * t, q[1] - a[1] - dy * t); };
  const casas = [{ id: 'granero', en: a3(M.granero.x, M.granero.y - 45), a: 80, b: 45, nombre: 'el granero' }, { id: 'harrison', en: a3(M.harrison.x, M.harrison.y - 45), a: 80, b: 45, nombre: 'la casa del Sr. Harrison' }];
  const campos = M.campos.map(([x, y, w, h, c, r]) => { const [X, Y] = a3(x, y); return { en: [X, Y - Math.round(h)], w: Math.round(w), h: Math.round(h), siembra: ['pasto', 'heno', 'arado', 'trigo', 'rastrojo'][c], a_lo_largo: r }; }).filter(f => f.en[0] < ZONA.x[1] && f.en[0] + f.w > ZONA.x[0] && f.en[1] < ZONA.y[1] && f.en[1] + f.h > ZONA.y[0]);
  const [ax, ay] = a3(M.av.x, M.av.y), avena = { en: [ax, ay - M.av.h], w: M.av.w, h: M.av.h, siembra: 'trigo', a_lo_largo: false, cercado: 'N' }; campos.push(avena);
  const libre = (q, m) => enZona(q) && !PATIO.some(([x0, x1, y0, y1]) => q[0] > x0 && q[0] < x1 && q[1] > y0 && q[1] < y1) && !CAMINOS.some(c => c.pts.some((u, i) => i && aTramo(q, c.pts[i - 1], u) < 24 + m))
    && !casas.some(c => Math.abs(q[0] - c.en[0]) < c.a + 24 && Math.abs(q[1] - c.en[1]) < c.b + 34) && !campos.some(f => q[0] > f.en[0] - 8 && q[0] < f.en[0] + f.w + 8 && q[1] > f.en[1] - 8 && q[1] < f.en[1] + f.h + 8);
  const arboles = []; for (const [x, y, k, s] of M.trees) { const q = a3(x, y); if (libre(q, 6) && !arboles.some(o => Math.hypot(o[0] - q[0], o[1] - q[1]) < SEPARA)) arboles.push([...q, { blossom: 'f', apple: 'm', oak: 'r', pine: 'p' }[k], +s.toFixed(2)]); }
  const arbustos = M.bushes.map(([x, y]) => a3(x, y)).filter(q => libre(q, 4));
  fs.writeFileSync(path.join(__dirname, 'mapa_datos.js'), '// generado por node tools/cuerpo/mapa_exportar.js (no se edita). arboles: [x, y, tipo (f: en flor, m: manzano, r: roble, p: abeto), tamaño]\nvar MAPA_DATOS = ' + JSON.stringify({ zona: ZONA, caminos: CAMINOS, campos, casas, arbustos, arboles }) + ';\n');
  const n = {}; arboles.forEach(t => n[t[2]] = (n[t[2]] || 0) + 1); console.log(arboles.length + ' árboles', n, arbustos.length + ' arbustos', campos.length + ' campos', JSON.stringify(casas));
})();

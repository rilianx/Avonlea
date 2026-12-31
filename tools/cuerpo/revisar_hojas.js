// revisa que lo guardado (FONDO, HOJAS: jugar.html) se vea igual que pintado de nuevo: con la cámara quieta, después de moverla, y con gente pasando
//   node tools/cuerpo/revisar_hojas.js [pieza,pieza…]
const { chromium } = require('playwright'), P = require('path');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 390, height: 640 } }), err = []; let mal = 0; p.on('pageerror', e => err.push(e.message));
  await p.addInitScript(() => { window.requestAnimationFrame = () => 0; let x = 7; Math.random = () => { x = (x * 16807) % 2147483647; return x / 2147483647; }; });
  await p.goto('file://' + P.join(__dirname, 'jugar.html') + '?casa'); await p.waitForTimeout(400);
  for (const id of (process.argv[2] || 'cocina,cuarto_de_estar,pieza,sala,escalera,pasillo').split(',')) {
    const r = await p.evaluate(id => { const o = [], pz = PIEZA3(id), va = n => { for (let i = 0; i < n; i++) { quieta3s = 0; reloj += .033; ultDt = .033; paso(.033); dibujar(); } }, foto = () => g.getImageData(0, 0, c.width, c.height).data;
      GANCHO.manual(); const e = CASA.enPlano(pz.piso, ...sitioLibre(pz)); Object.assign(JUG, { ir: null, modo: 'libre', g: null, silla: null, x: e[0], y: e[1], area: 'piso' + pz.piso, lift: pz.piso * CASA.ALTO });
      // (con el tiempo detenido —ultDt 0: que la cámara no avance entre las dos—) (cuántos puntos quedan muy distintos si, en el mismo instante, se pinta todo de nuevo)
      const mira = t => { ultDt = 0; dibujar(); const A = foto(), n = HOJAS.L.length, pl = pintarLista; pintarLista = L => pl(L, false); FONDO.t = -1e9; dibujar(); pintarLista = pl; const B = foto(); let m = 0; for (let i = 0; i < A.length; i += 4) if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 90) m++; o.push([t, m / A.length * 400, n]); };
      va(25); mira('quieta');
      for (const d of [25, 60, -40]) { E.ponerCamara(E.camara.alto, E.camara.giro + d); va(4); mira('girada ' + d); va(12); mira('girada ' + d + ', al rato'); }
      for (let k = 0; k < 4; k++) { JUG.toque = null; comoSi(JUG, () => irPorLaCasa(pz.piso, sitioLibre(pz, true), null, () => {})); for (let i = 0; i < 6; i++) { va(9); if (piezaEn(JUG)?.id === id) mira('andando ' + k + '.' + i); } }
      return o; }, id);
    const m = r.filter(x => x[1] > 1.2); mal += m.length; const peor = r.reduce((a, x) => x[1] > a[1] ? x : a);
    console.log(`${m.length ? '✘' : '✔'} ${id}: ${r.length} vistas · la peor, ${peor[0]}: ${peor[1].toFixed(2)}% distinto${m.length ? ` · ${m.length} mal` : ''}`); }
  if (err.length) console.log('errores: ' + [...new Set(err)].slice(0, 3).join(' · ')); await b.close(); process.exitCode = mal || err.length ? 1 : 0; })();

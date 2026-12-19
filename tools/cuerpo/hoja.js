// la hoja de contactos del esqueleto común: abre ver.html?hoja en el navegador y la guarda en trazas/cuerpo.png
// (node tools/cuerpo/hoja.js [ver|anime] [salida.png]; anime: el mismo esqueleto moviendo un modelo VRM, en trazas/cuerpo_anime.png)
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ deviceScaleFactor: 1 });
  const errores = []; p.on('pageerror', e => errores.push(e.message)); p.on('console', m => m.type() === 'error' && errores.push(m.text()));
  const pag = process.argv[2] === 'anime' ? 'anime' : 'ver';
  await p.goto('file://' + path.join(__dirname, pag + '.html') + '?hoja');
  await p.waitForFunction(() => document.title === 'listo', null, { timeout: 120000 }).catch(() => {});
  const salida = process.argv[3] || path.join(__dirname, '../../trazas/' + (pag === 'anime' ? 'cuerpo_anime' : 'cuerpo') + '.png');
  await p.locator('canvas').screenshot({ path: salida });
  console.log(errores.length ? '✘ ' + errores.join('\n') : '✔ ' + salida);
  await b.close();
})();

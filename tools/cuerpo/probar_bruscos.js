// El probador de movimientos bruscos: cada persona corre un guion —arranca, camina, corre derecho, dobla en ángulo
// recto, se da vuelta corriendo, frena, vuelve a arrancar, salta corriendo, pasa de correr a caminar— con el teclado,
// cuadro por cuadro (30 por segundo, sin esperar al reloj), y el verificador (bruscos.js) anota lo que se pasa: qué
// parte, cuánto (en largos de pierna/s²; el giro, en °/s) y haciendo qué. Cada persona con su manera de andar, y Ana
// además con todas las de correr.
// Escribe trazas/bruscos.json y .md (en la raíz del repo).   (node tools/cuerpo/probar_bruscos.js)
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const PAGINA = 'file://' + path.join(__dirname, 'jugar.html'), SALIDA = path.join(__dirname, '..', '..', 'trazas');
const GUION = [['arranca', [], .4], ['arranca', ['arrowup'], 1.2], ['corre derecho', ['arrowup', 'shift'], 2], ['dobla 90°', ['arrowright', 'shift'], 1], ['se da vuelta corriendo', ['arrowleft', 'shift'], 1.2],
  ['frena', [], 1], ['arranca corriendo', ['arrowdown', 'shift'], 1.2], ['salta corriendo', ['arrowdown', 'shift', ' '], .1], ['corre', ['arrowdown', 'shift'], 1], ['de correr a caminar', ['arrowdown'], 1.2],
  ['se da vuelta caminando', ['arrowup'], 1], ['frena', [], 1]];
async function correr(b, persona, estilo){
  const p = await b.newPage({ viewport: { width: 600, height: 420 } }), err = []; p.on('pageerror', e => err.push(e.message));
  await p.goto(PAGINA); await p.waitForTimeout(250);
  const r = await p.evaluate(async ([persona, estilo, GUION]) => {
    window.requestAnimationFrame = () => 0; await new Promise(r => setTimeout(r, 50));
    [...document.querySelectorAll('button')].find(x => x.textContent.trim() === persona)?.click();
    if (estilo) E.MANERA_FIJA.correr = estilo;
    const est = E.estiloDe(yo.av, 'correr'); yo.x = -40; yo.y = -150; REGB.borrar(); VIGIA.limpiar();
    const dt = 1 / 30, hits = [];
    for (const [que, ks, d] of GUION) { teclas.clear(); ks.forEach(k => teclas.add(k)); if (ks.includes(' ')) saltar();
      for (let s = 0; s < d; s += dt) { reloj += dt; ultDt = dt; paso(dt); dibujar();
        for (const h of VIGIA.cuadro(yo.r, { dt, rumbo: yo.modo === 'libre' || yo.modo === 'clip' ? yo.rumbo : null, v: yo.v, estado: que })) hits.push(h); } }
    return { est, hits };
  }, [persona, estilo, GUION]);
  await p.close(); return { ...r, err };
}
(async () => {
  const b = await chromium.launch(), casos = [['Ana'], ['Diana'], ['Marilla'], ['Sra. Lynde'], ['Matthew'], ['Gilbert']];
  const E = require('./esqueleto.js'); globalThis.EstilosBN = require('./estilos_bn.js'); E.bn();
  for (const e of Object.keys(E.ESTILOS.correr)) casos.push(['Ana', e]);
  const filas = [];
  const PAR = Math.max(1, Math.min(4, require('os').cpus().length)), res = [];
  for (let i = 0; i < casos.length; i += PAR) res.push(...await Promise.all(casos.slice(i, i + PAR).map(([p, e]) => correr(b, p, e))));   // (de a varias a la vez)
  for (let i = 0; i < casos.length; i++) {
    const [persona] = casos[i], r = res[i], grupos = {};
    for (const h of r.hits) { const k = h.estado + '|' + h.parte, g = grupos[k] ??= { que: h.estado, parte: h.parte, veces: 0, max: 0 }; g.veces++; g.max = Math.max(g.max, h.cuanto); }
    const lista = Object.values(grupos).sort((a, b) => b.max - a.max);
    filas.push({ persona, estilo: r.est, bruscos: r.hits.length, lista, err: r.err });
    console.log(persona.padEnd(11), (r.est || '').padEnd(20), String(r.hits.length).padStart(4), 'bruscos', lista.slice(0, 4).map(g => `${g.que}: ${g.parte} ${g.max}${g.veces > 1 ? ' ×' + g.veces : ''}`).join(' · '), r.err.join(' | '));
  }
  await b.close();
  fs.mkdirSync(SALIDA, { recursive: true }); fs.writeFileSync(path.join(SALIDA, 'bruscos.json'), JSON.stringify(filas, null, 1));
  const md = ['# Movimientos bruscos', '', `Umbrales: tronco y cabeza 250, brazos y piernas 500 (largos de pierna/s²); giro del cuerpo andando, 420°/s.`, '',
    '| persona | manera de correr | bruscos | los peores (haciendo qué: parte, cuánto ×veces) |', '|---|---|---|---|',
    ...filas.map(f => `| ${f.persona} | ${f.estilo} | ${f.bruscos} | ${f.lista.slice(0, 5).map(g => `${g.que}: ${g.parte} ${g.max}${g.veces > 1 ? ' ×' + g.veces : ''}`).join(' · ')} |`)];
  fs.writeFileSync(path.join(SALIDA, 'bruscos.md'), md.join('\n') + '\n'); console.log('total', filas.reduce((t, f) => t + f.bruscos, 0));
})();

// El probador de acciones: ¿se puede hacer cada acción junto a cada cosa, sin meterse en ella?
// Para cada persona y cada cosa del juego (la mesa, la vaca, el carrito, el caballo): la pone pegada a la cosa,
// mirándola, y prueba (a) lo que el juego ofrece ahí (comer, ordeñar, enganchar, subirse…) y (b) las acciones sueltas
// (reverencia, ¡hurra!, saludar, tocar, empujar…). Corre el juego cuadro por cuadro —sin esperar al reloj— hasta que
// la acción termina, y anota lo más hondo que se metió alguna parte de arriba en algo, antes del ajuste de las
// colisiones-restricciones y después, y cuánto tuvo que cambiar la pose:
//   ✔ libre: nada se mete · 🔧 se corrige: se metía y el ajuste lo saca · ⚠ a la fuerza: lo saca, pero moviendo más de
//   40° algo —el tronco, un brazo—: ya es otra acción · ✘ no se puede: aun ajustada, se mete
// Escribe trazas/acciones_probadas.json y .md (en la raíz del repo).   (node tools/cuerpo/probar_acciones.js [personas])
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const PAGINA = 'file://' + path.join(__dirname, 'jugar.html'), SALIDA = path.join(__dirname, '..', '..', 'trazas');
const PERSONAS = (process.argv[2] || 'Ana,Matthew,Sra. Lynde').split(',');
const COSAS = ['mesa', 'vaca', 'carro', 'caballo'];
const SUELTAS = ['🙇 reverencia', '👋 adiós', '🙌 adiós (dos manos)', '👉 por ahí', '📣 llamar', '🙋 ¡yo!', '🖐 hola', '🎉 ¡hurra!', '👋 saludar', '✋ tocar', '📦 empujar', '🔧 arreglar', '⤴ saltar'];
const PAR = Math.max(1, Math.min(6, require('os').cpus().length - 1));
const NO = /hablarle|perdón|perdonar|pedirle|dárselo|desenganchar|bajarse|que se baje/;   // (con la otra, o lo que deshace algo)

async function prueba(b, persona, id, accion, deBarra){
  const p = await b.newPage({ viewport: { width: 700, height: 500 } }), err = [];
  p.on('pageerror', e => err.push(e.message)); p.on('console', m => { if (m.type() === 'error') err.push(m.text()); });
  await p.goto(PAGINA); await p.waitForTimeout(250);
  const r = await p.evaluate(async ([persona, id, accion, deBarra]) => {
    window.requestAnimationFrame = () => 0; await new Promise(r => setTimeout(r, 60));   // (el juego, a mano: cuadro por cuadro)
    document.getElementById('ayuda').style.display = 'none';
    [...document.querySelectorAll('button')].find(x => x.textContent.trim() === persona)?.click();
    const m = cosa(id), cam = (E.camara.giro + 180) * Math.PI / 180, dir = [Math.sin(cam), Math.cos(cam)];
    // (pegada a la cosa, del lado de la cámara, mirándola: se acerca hasta casi tocarla)
    let d = 120; const en = () => [m.en[0] + dir[0] * d, m.en[1] + dir[1] * d];
    while (d > 0 && aCosa(m, ...en()) > 3) d -= .5;
    [yo.x, yo.y] = en(); yo.rumbo = rumboA(yo, { x: m.en[0], y: m.en[1] }); yo.v = 0;
    const dt = 1 / 15, cuadro = () => { reloj += dt; paso(dt); dibujar(); ofrecer(); };
    for (let i = 0; i < 6; i++) cuadro();
    let f;
    if (deBarra) f = () => [...document.querySelectorAll('#abajo button')].find(x => x.textContent === accion)?.click();
    else { const o = opciones().find(x => x[0] === accion); f = o && o[1]; }
    if (!f) return { nada: true };
    const reg = { antes: 0, despues: 0, quien: null, quienD: null, cambio: 0, cuadros: 0 };
    const mirar = () => { const R = yo.restr; if (!R) return;
      if (R.antes.peor > reg.antes) { reg.antes = R.antes.peor; reg.quien = R.antes.quien; }
      if (R.despues.peor > reg.despues) { reg.despues = R.despues.peor; reg.quienD = R.despues.quien; }
      reg.cambio = Math.max(reg.cambio, ...R.d.map(Math.abs)); };
    f(); let quieta = 0, t = 0;
    for (; t < 30 && quieta < 8; t += dt) { cuadro(); mirar(); reg.cuadros++;
      const ocupada = yo.ir || yo.acercarse || yo.modo === 'clip' || yo.modo === 'gesto' || yo.modo === 'trans' || CA.plan.length || CA.atar || CA.guia || (yo.modo === 'carro' && CA.arriba?.fase !== 'sentada');
      quieta = ocupada ? 0 : quieta + 1; }
    return { ...reg, seg: +t.toFixed(1), modo: yo.modo };
  }, [persona, id, accion, deBarra]);
  await p.close(); return { ...r, err: [...new Set(err)] };
}
(async () => {
  const b = await chromium.launch(), filas = [];
  for (const persona of PERSONAS) for (const id of COSAS) {
    // (lo que ofrece el juego ahí: se pregunta una vez, en una página aparte)
    const p = await b.newPage(); await p.goto(PAGINA); await p.waitForTimeout(250);
    const ofrece = await p.evaluate(([persona, id]) => { [...document.querySelectorAll('button')].find(x => x.textContent.trim() === persona)?.click();
      const m = cosa(id), cam = (E.camara.giro + 180) * Math.PI / 180; let d = 120; const en = () => [m.en[0] + Math.sin(cam) * d, m.en[1] + Math.cos(cam) * d];
      while (d > 0 && aCosa(m, ...en()) > 3) d -= .5; [yo.x, yo.y] = en(); return opciones().map(o => o[0]); }, [persona, id]);
    await p.close();
    const lista = [...ofrece.filter(a => !NO.test(a)).map(a => [a, false]), ...SUELTAS.map(a => [a, true])], res = [];
    for (let i = 0; i < lista.length; i += PAR) res.push(...await Promise.all(lista.slice(i, i + PAR).map(([a, db]) => prueba(b, persona, id, a, db))));   // (de a varias a la vez)
    for (let k = 0; k < lista.length; k++) { const [accion] = lista[k], r = res[k]; if (r.nada) continue;
      const v = r.err.length ? '💥 error' : r.despues > .3 ? '✘ no se puede' : r.antes > .3 ? (r.cambio > 40 ? '⚠ a la fuerza' : '🔧 se corrige') : '✔ libre';   // (a la fuerza: sale, pero cambiando tanto la pose que ya es otra acción —mejor hacerla más lejos—)
      const fila = { persona, cosa: id, accion, veredicto: v, antes: r.antes, despues: r.despues, parte: r.despues > .3 ? r.quienD : r.quien, cambio: Math.round(r.cambio), seg: r.seg, err: r.err };
      filas.push(fila); console.log(v.padEnd(14), persona.padEnd(11), id.padEnd(8), accion.padEnd(26), 'antes', r.antes.toFixed(2), 'después', r.despues.toFixed(2), fila.parte || '', fila.cambio ? '(cambia ' + fila.cambio + '°)' : '', r.err.join(' | '));
    }
  }
  await b.close();
  fs.mkdirSync(SALIDA, { recursive: true });
  fs.writeFileSync(path.join(SALIDA, 'acciones_probadas.json'), JSON.stringify(filas, null, 1));
  const cuenta = v => filas.filter(f => f.veredicto === v).length;
  const md = ['# Acciones probadas', '', `${filas.length} pruebas: ✔ ${cuenta('✔ libre')} libres · 🔧 ${cuenta('🔧 se corrige')} se corrigen · ⚠ ${cuenta('⚠ a la fuerza')} a la fuerza · ✘ ${cuenta('✘ no se puede')} no se pueden · 💥 ${cuenta('💥 error')} con error`, '',
    'Hondura: cuánto se mete la parte, más allá de lo que cede (en las unidades del mundo; la cabeza de Ana mide ~7). Cambio: el ángulo más grande que movió el ajuste.', '',
    '| persona | cosa | acción | veredicto | antes | después | parte | cambio |', '|---|---|---|---|---|---|---|---|',
    ...filas.map(f => `| ${f.persona} | ${f.cosa} | ${f.accion} | ${f.veredicto} | ${f.antes.toFixed(2)} | ${f.despues.toFixed(2)} | ${f.parte || ''} | ${f.cambio ? f.cambio + '°' : ''} |`)];
  fs.writeFileSync(path.join(SALIDA, 'acciones_probadas.md'), md.join('\n') + '\n');
  console.log(md[2]);
})();

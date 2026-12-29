// La hoja de revisión de una escena: la animación en la vista fija (escena.html?vista=fija), un cuadro cada pocos
// segundos, en una sola imagen, con lo que hace cada una debajo de cada cuadro. Sirve para revisar las acciones —quién
// está dónde, qué hace, qué tiene en la mano, qué hay en la mesa— y las pausas: el cuadro en que nada cambió desde el
// anterior (nadie se movió, nadie habló, nadie empezó otra cosa) va marcado «nada nuevo»; donde hubo una elipsis, «✂».
//
//   node tools/cuerpo/hoja_revision.js <escena> [--cada 4] [--columnas 4] [--salida trazas/<escena>_revision.webp]
//
// (usa el Chromium de Playwright; la imagen se arma y se codifica —webp— en la misma página)
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const RAIZ = path.resolve(__dirname, '../..');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const ESC = args.find(a => !a.startsWith('--') && args[args.indexOf(a) - 1]?.startsWith('--') !== true) || 'te';
const CADA = +arg('cada', 4), COLS = +arg('columnas', 4), SALIDA = path.resolve(RAIZ, arg('salida', `trazas/${ESC}_revision.webp`));
const W = 480, H = 300, PIE = 74;   // (cada cuadro, y lo escrito debajo)

(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } });
  const errores = []; p.on('pageerror', e => errores.push(e.message));
  await p.goto('file://' + path.join(__dirname, 'escena.html') + `?escena=${ESC}&vista=fija&t=0&pausa`);
  await p.waitForFunction(() => typeof paso === 'function' && typeof PER === 'object');
  await p.addStyleTag({ content: '.barra { display: none !important }' });   // (sin las barras: lo de cada cuadro va escrito debajo)
  const FIN = await p.evaluate(() => FIN);
  const cuadros = [];
  let ant = null;
  for (let t = 0; t <= FIN; t += CADA) {
    const info = await p.evaluate(([t, primero]) => {
      if (primero) { S = Math.max(0, t - 3); S0 = S; for (const P of Object.values(PER)) { P.x = null; P.g = null; } globos.length = 0; }
      const s0 = S; pausa = false; vel = 1; const n = Math.round((t - S) / .05); for (let i = 0; i < n; i++) paso(.05); pausa = true; dibujar();
      const nom = l => ES.lugares[l]?.nombre || l;
      const gente = QS.map(q => { const P = PER[q], e = estadoEn(P, S); return { q, quien: ES.quienes[q], x: P.x, y: P.y, visible: !!P.visible,
        hace: !e ? '' : e.va ? `va a ${nom(e.va.a)}` : `${nom(e.lugar)}${e.que ? ' · ' + e.que.replace(/_/g, ' ') : ''}${e.cuadro?.mano ? ' · con ' + e.cuadro.mano : ''}` }; });
      const dice = globos.filter(g => g.p.s > s0 - 1e-6 || g.hasta > reloj).map(g => `${g.p.q === 'narra' ? '' : ES.quienes[g.p.q] + ': '}«${g.p.dice}»`);
      return { t, hora: hhmm(S), gente, dice, corte: APUROS.some(([a, b]) => b > s0 && a <= S) };
    }, [t, ant == null]);
    // (nada nuevo: nadie se movió más de un paso, nadie dice nada y cada una sigue en lo mismo)
    info.nada = !!ant && !info.dice.length && info.gente.every((g, i) => { const a = ant.gente[i]; return g.hace === a.hace && g.visible === a.visible && (!g.visible || Math.hypot(g.x - a.x, g.y - a.y) < 3); });
    info.img = (await p.screenshot({ type: 'jpeg', quality: 85 })).toString('base64');
    cuadros.push(info); ant = info;
  }
  // (la hoja: en una página aparte, sobre un lienzo)
  const filas = Math.ceil(cuadros.length / COLS), AN = COLS * W, AL = filas * (H + PIE) + 40;
  const q = await b.newPage({ viewport: { width: 800, height: 600 } });
  const datos = await q.evaluate(async ([cuadros, COLS, W, H, PIE, AN, AL, titulo]) => {
    const c = document.createElement('canvas'); c.width = AN; c.height = AL; const g = c.getContext('2d');
    g.fillStyle = '#fbf6ea'; g.fillRect(0, 0, AN, AL);
    g.fillStyle = '#3a2414'; g.font = 'italic 22px Georgia'; g.fillText(titulo, 12, 28);
    const corta = (t, w) => { if (g.measureText(t).width <= w) return t; while (t.length > 1 && g.measureText(t + '…').width > w) t = t.slice(0, -1); return t + '…'; };
    for (const [i, k] of cuadros.entries()) {
      const x = (i % COLS) * W, y = 40 + Math.floor(i / COLS) * (H + PIE), im = new Image();
      await new Promise(r => { im.onload = r; im.src = 'data:image/jpeg;base64,' + k.img; });
      g.drawImage(im, x, y);
      if (k.nada) { g.fillStyle = 'rgba(251,246,234,.55)'; g.fillRect(x, y, W, H); }
      g.strokeStyle = k.nada ? '#c8a878' : '#7a5a3e'; g.lineWidth = 1; g.strokeRect(x + .5, y + .5, W - 1, H + PIE - 1);
      const et = `${Math.floor(k.t / 60)}:${String(Math.round(k.t % 60)).padStart(2, '0')}  (${k.hora})${k.corte ? '  ✂' : ''}`;
      g.font = 'bold 14px Georgia'; g.fillStyle = 'rgba(40,26,16,.8)'; g.fillRect(x + 4, y + 4, g.measureText(et).width + 12, 22);
      g.fillStyle = '#f6efdf'; g.fillText(et, x + 10, y + 20);
      if (k.nada) { g.fillStyle = '#8a6a4a'; g.font = 'italic 15px Georgia'; g.fillText('nada nuevo', x + W - 100, y + 20); }
      g.font = '12px Georgia'; let ly = y + H + 15;
      for (const p of k.gente) { g.fillStyle = '#4a2e1c'; g.fillText(corta(`${p.quien}: ${p.visible ? p.hace : '(no se ve)'}`, W - 12), x + 6, ly); ly += 15; }
      g.fillStyle = '#7a4a2a'; g.font = 'italic 12px Georgia';
      for (const d of k.dice.slice(0, Math.max(0, 4 - k.gente.length))) { g.fillText(corta(d, W - 12), x + 6, ly); ly += 15; }
    }
    return c.toDataURL('image/webp', .82);
  }, [cuadros, COLS, W, H, PIE, AN, AL, await p.evaluate(() => ES.titulo + ' — revisión, vista fija')]);
  fs.mkdirSync(path.dirname(SALIDA), { recursive: true });
  fs.writeFileSync(SALIDA, Buffer.from(datos.split(',')[1], 'base64'));
  const nada = cuadros.filter(k => k.nada).length;
  console.log(`${path.relative(RAIZ, SALIDA)}: ${cuadros.length} cuadros, uno cada ${CADA} s; ${nada} sin nada nuevo${errores.length ? '\nerrores: ' + [...new Set(errores)].slice(0, 5).join('; ') : ''}`);
  await b.close();
})();

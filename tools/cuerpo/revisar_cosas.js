/* UNA SOLA COSA: que lo que se toma no salte. En el juego, toma cada cosa de su lugar, la deja en el suelo, la recoge y la devuelve, cuadro a
   cuadro, y mira dónde se dibuja (D.testigo): al pasar de su lugar a la mano, de la mano al suelo o de una mano a otra, tiene que estar donde
   estaba en el cuadro anterior, y con su misma inclinación.    node tools/cuerpo/revisar_cosas.js [cosas,con,comas] [--antes]
   (--antes: sin pegarlas, como eran: para comparar) */
'use strict';
const { chromium } = require('playwright'), path = require('path'), arg = process.argv.slice(2), ANTES = arg.includes('--antes'), TOPE = 2.2;
const lista = arg.find(a => !a.startsWith('--'))?.split(',') || ['escoba', 'baldes', 'banquito', 'regadera', 'azada', 'horqueta', 'hacha', 'martillo', 'maiz', 'libro', 'botella', 'dar'];
const FORMA = { baldes: 'balde', maiz: 'balde', dar: 'botella' };   // (dar: la botella, de una mano a la de otra persona)
(async () => {
  const b = await chromium.launch(); let mal = 0;
  const una = async k => { const p = await b.newPage({ viewport: { width: 760, height: 520 } }), er = []; p.on('pageerror', e => er.push(e.message));
    await p.addInitScript(() => { window.requestAnimationFrame = () => 0; }); await p.goto('file://' + path.join(__dirname, 'jugar.html')); await p.waitForTimeout(900);
    await p.evaluate(({ k, forma, ANTES }) => {
      if (ANTES) D.cuadro = () => {}; const V = window.REV = { antes: [], ahora: [], saltos: [], n: 0, rapido: 0, falta: 0 };
      for (const P of CUERPOS) if (P !== JUG) P.lejos = true;
      D.testigo.ver = (c, q, Q) => { if (c !== forma) return; V.ahora.push({ id: Q ? 'mano' + CUERPOS.findIndex(P => P.cuelga === Q.cu) + Q.l + '/' + Q.i : 'lugar' + q(0, 0, 0).map(v => v.toFixed(0)), mano: !!Q, p: [[0, 0, 0], [0, 0, 8], [4, 0, 0]].map(v => q(...v)) }); };
      const dist = (a, b) => Math.max(...a.p.map((u, i) => Math.hypot(...u.map((v, j) => v - b.p[i][j]))));
      V.paso = () => { reloj += .04; ultDt = .04; paso(.04); V.ahora = []; dibujar(); V.n++;
        if (V.antes.length) for (const x of V.ahora) { const y = V.antes.find(y => y.id === x.id); if (y) { if (x.mano) V.rapido = Math.max(V.rapido, dist(x, y)); continue; }
          const c = V.antes.map(y => [dist(x, y), y]).sort((a, b) => a[0] - b[0])[0]; if (c && c[0] < 60 && (x.mano || c[1].mano || c[0] > 4)) V.saltos.push({ que: c[1].id.replace(/-?\d+(,|$)/g, '') + ' → ' + x.id.replace(/-?\d+(,|$)/g, ''), d: +c[0].toFixed(1), n: V.n }); }
        if (!V.ahora.length && V.antes.length) { const u = yo.g ? yo.g.t / (yo.g.C.cuadros.length / yo.g.C.fps) : 0; if (u > (forma === 'libro' ? .45 : 0) && u < (forma === 'libro' ? .58 : 9)) V.falta++; }   // (el libro, al levantarlo, se abre: abierto es otro dibujo)
        else V.antes = V.ahora; };
      V.hasta = f => { for (let i = 0; i < 400; i++) { V.paso(); if (f()) return true; } return false; }; V.quieta = () => yo.modo === 'libre' && !yo.ir && !yo.sigue && !yo.g && !yo.medio && !yo.luego; }, { k, forma: FORMA[k] || k, ANTES });
    const R = []; const hace = async (que, f) => { const ok = await p.evaluate(({ f, k }) => { const V = REV; V.saltos = []; V.falta = 0; const k0 = k; eval(f); return { ok: V.hasta(V.quieta), saltos: V.saltos, falta: V.falta }; }, { f, k }); R.push({ que, ...ok }); };
    // (se para al lado de su lugar: el camino no es lo que se mira)
    const va = k === 'libro' || k === 'botella' || k === 'dar' ? null : await p.evaluate(k => { const s = SITIOS3.find(s => s.k === k && s.util); yo.x = s.pie[0]; yo.y = s.pie[1]; yo.area = s.area; yo.rumbo = s.rumbo; REV.hasta(() => REV.n > 12); return true; }, k);
    if (va) { await hace('tomar de su lugar', 'moverUtil3(k, true, () => {})'); await hace('dejar en el suelo', 'dejarAqui3(k)'); await hace('recoger del suelo', 'alzarla3(suelta3(k))'); await hace('devolver a su lugar', 'moverUtil3(k, false, () => {})'); }
    else if (k === 'dar') { await p.evaluate(() => { const Q = CUERPOS.find(P => P !== JUG && P.av === A.marilla) || CUERPOS.find(P => P !== JUG); window.QUIEN = Q; Q.lejos = false; yo.area = Q.area = 'afuera'; yo.x = 0; yo.y = -60; Q.x = 0; Q.y = -60 + 26; yo.rumbo = 0; Q.rumbo = 180; Q.orden = null; Q.modo = 'libre'; Q.g = Q.ir = null; BOTELLA.donde = 'yo'; yo.lleva = 'botella'; for (let i = 0; i < 12; i++) REV.paso(); });
      await hace('dársela a otra persona', "yo.cosaGesto = 'botella'; caraACara(yo, QUIEN, 'entregar', () => { QUIEN.lleva = 'botella'; yo.lleva = null; BOTELLA.donde = 'otra'; })"); }
    else { await p.evaluate(k => { if (k === 'libro') { const L = cosa('libro'); yo.x = L.en[0]; yo.y = L.en[1] + 14; yo.rumbo = 180; } else { const m = MUEBLES_CASA.find(m => m.puertas), s = junto3(m), q = CASA.enPlano(0, ...s.q); yo.area = 'piso0'; yo.x = q[0]; yo.y = q[1]; yo.rumbo = s.rumbo; } REV.hasta(() => REV.n > 12); }, k);
      if (k === 'libro') { await hace('tomar del suelo', 'recogerLibro()'); await hace('dejar en el suelo', 'dejarLibro()'); }
      else { await p.evaluate(() => { BOTELLA.donde = 'yo'; yo.lleva = 'botella'; REV.paso(); REV.paso(); }); await hace('dejar la botella', 'dejarBotella()'); await hace('recoger la botella', 'recogerBotella()'); } }
    const L = []; for (const r of R) { const m = Math.max(0, ...r.saltos.map(s => s.d)), t = `${k}: ${r.que} — ` + (r.ok ? '' : 'NO TERMINA ') + (r.saltos.length ? r.saltos.map(s => `${s.que} ${s.d}`).join(', ') : 'no la vi cambiar de lugar') + (r.falta ? `; ${r.falta} cuadros sin verla` : ''); const x = !r.ok || !r.saltos.length || m > TOPE || r.falta; if (x) mal++; L.push((x ? '✗ ' : '  ') + t); }
    for (const e of er) { mal++; L.push('✗ ' + k + ': ' + e); } await p.close(); return L; };
  for (let i = 0; i < lista.length; i += 4) for (const L of await Promise.all(lista.slice(i, i + 4).map(una))) console.log(L.join('\n'));
  console.log(mal ? mal + ' para mirar' : 'Nada salta: es una sola cosa.'); await b.close(); process.exitCode = mal ? 1 : 0;
})();

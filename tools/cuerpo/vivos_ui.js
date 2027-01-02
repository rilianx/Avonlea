/* LO QUE SE VE DEL MUNDO VIVO, en los dos playgrounds (tools/cuerpo/jugar.html y tools/aerea/jugar.html): el menú que
   sale al tocar algo, los globos de lo que dicen, el reloj del mundo lógico con lo que hace cada uno, y las preguntas
   que le hacen a la jugadora. No sabe de cuerpos ni de lugares: se lo dice quien lo usa. */
(function (raiz) {
  const css = `
  .v-salto { position: fixed; z-index: 8; right: 14px; bottom: 104px; width: 60px; height: 60px; border-radius: 50%; border: 2px solid #8f6a3a; background: radial-gradient(circle at 38% 30%, rgba(255,251,240,.96), rgba(236,215,164,.93)); box-shadow: 0 4px 0 rgba(120,82,40,.75), 0 7px 12px rgba(50,30,15,.28); font: 27px/1 Georgia, serif; color: #6a4322; touch-action: none; user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent; padding: 0; }
  .v-salto { opacity: 0; scale: .4; pointer-events: none; transition: opacity .18s, scale .22s cubic-bezier(.3, 1.6, .5, 1); }
  .v-salto.ve { opacity: 1; scale: 1; pointer-events: auto; }
  .v-salto.abajo { transform: translateY(4px); box-shadow: 0 0 0 rgba(120,82,40,.75), 0 2px 4px rgba(50,30,15,.3); }
  .v-rueda { position: fixed; z-index: 20; left: 0; top: 0; width: 0; height: 0; display: none; pointer-events: none; font: 13px/1.12 Georgia, serif; color: #3a2414; -webkit-user-select: none; user-select: none; }
  .v-rueda .tit { position: absolute; transform: translate(-50%, -100%); text-align: center; background: rgba(58,36,20,.9); color: #fdf3dc; border-radius: 14px; padding: 5px 13px; white-space: nowrap; font-size: 15px; animation: v-asoma .18s ease-out both; }
  .v-rueda .tit i { display: block; font-size: 11.5px; color: #e8d3a8; max-width: 230px; white-space: normal; }
  .v-ficha { position: absolute; width: 88px; margin-left: -44px; margin-top: -27px; padding: 0; border: 0; background: none; font: inherit; color: inherit; text-align: center; pointer-events: auto; touch-action: manipulation; -webkit-tap-highlight-color: transparent; animation: v-salta .32s cubic-bezier(.3,1.6,.5,1) both; }
  .v-ficha b { display: flex; align-items: center; justify-content: center; width: 54px; height: 54px; margin: 0 auto; box-sizing: border-box; border-radius: 50%; font-size: 26px; font-weight: normal; background: radial-gradient(circle at 35% 28%, #fffdf4, #f6e3b4 62%, #e2bf7c); border: 2px solid #8f6a3a; box-shadow: 0 5px 0 #7a5630, 0 8px 12px rgba(40,24,10,.45); transition: transform .07s, box-shadow .07s; }
  .v-ficha:active b { transform: translateY(5px); box-shadow: 0 0 0 #7a5630, 0 2px 5px rgba(40,24,10,.5); }
  .v-ficha span { display: inline-block; margin-top: 8px; padding: 2px 6px; border-radius: 8px; background: rgba(255,250,238,.94); box-shadow: 0 1px 3px rgba(40,24,10,.35); max-width: 76px; }
  @keyframes v-salta { from { transform: translate(var(--dx), var(--dy)) scale(.2); opacity: 0; } to { transform: none; opacity: 1; } }
  @keyframes v-asoma { from { opacity: 0; } to { opacity: 1; } }
  .v-reloj, .v-pide { font: 14px Georgia, serif; color: #3a2414; background: rgba(255,250,240,.97); border: 1px solid #8f6a3a; border-radius: 12px; box-shadow: 0 3px 12px rgba(50,30,15,.3); }
  .v-pide h3 { margin: 0 3px 2px; font-size: 14px; }
  .v-pide button, .v-reloj button { display: block; width: 100%; text-align: left; font: inherit; color: inherit; background: #fbf3e0; border: 1px solid rgba(90,60,35,.3); border-radius: 9px; padding: 7px 10px; margin-top: 4px; min-height: 36px; }
  .v-pide button:active, .v-reloj button:active { background: #e8d39c; }
  .v-pide { position: fixed; z-index: 21; left: 50%; transform: translateX(-50%); bottom: 104px; width: min(400px, 90vw); box-sizing: border-box; padding: 9px; display: none; }
  .v-reloj { position: fixed; z-index: 19; top: 46px; left: 6px; width: min(270px, 84vw); padding: 8px; display: none; font-size: 13px; }
  .v-reloj .fila { display: flex; gap: 5px; } .v-reloj .fila button { width: auto; flex: 1; text-align: center; padding: 3px 4px; min-height: 32px; } .v-reloj button.si { background: #e8d39c; border-color: #8f6a3a; }
  .v-reloj .uno { display: flex; align-items: center; gap: 6px; margin-top: 7px; } .v-reloj .uno span { flex: 1; } .v-reloj .uno button { width: auto; margin: 0; }
  .v-globo { position: fixed; z-index: 10; pointer-events: none; font: 13px/1.25 Georgia, serif; color: #3a2414; background: rgba(255,252,244,.96); border: 1px solid rgba(90,60,35,.5); border-radius: 11px; padding: 5px 9px; max-width: 190px; width: max-content; transform: translate(-50%, -100%); display: none; }
  .v-globo i { font-style: inherit; opacity: .55; border-radius: 4px; } .v-globo i.ya { opacity: 1; } .v-globo i.va { opacity: 1; background: rgba(247,205,96,.75); box-shadow: 0 0 0 2px rgba(247,205,96,.75); }   /* (la palabra que se está diciendo) */
  .v-globo.piensa { font-style: italic; opacity: .93; } .v-globo:after { content: ''; position: absolute; left: 50%; bottom: -6px; margin-left: -5px; border: 5px solid transparent; border-bottom: 0; border-top-color: rgba(255,252,244,.96); }`;
  /* LAS COSAS SE APRIETAN: con el dedo encima, la cosa se hunde y se enciende un aro a su alrededor; al soltar, rebota, y
     queda marcada mientras se va hasta ella y su menú está abierto. ref: la cosa misma */
  function Apretar(){
    const M = new Map(); let abajo = null, sel = null;
    const de = ref => M.get(ref) || null, marcar = ref => { if (ref && !M.has(ref)) M.set(ref, { s: 0, v: 0, h: 0, t: 0 }); return ref; };
    return { de, refs: () => M.keys(), get abajo(){ return abajo; }, get elegida(){ return sel; },
      baja(ref){ abajo = marcar(ref); if (ref) navigator.vibrate?.(6); }, suelta(){ if (abajo) { const e = de(abajo); if (e) e.v += 1.1; } abajo = null; }, elige(ref){ sel = marcar(ref); }, deja(){ sel = null; },
      paso(dt){ for (const [ref, e] of M) { const si = ref === abajo || ref === sel, a = ref === abajo ? -.13 : ref === sel ? .03 : 0; e.t += dt;
        for (let k = 0; k < 4; k++) { e.v += ((a - e.s) * 480 - e.v * 15) * dt / 4; e.s += e.v * dt / 4; } e.s = Math.max(-.2, Math.min(.2, e.s)); e.h += ((si ? 1 : 0) - e.h) * Math.min(1, dt * (si ? 18 : 7)); if (!si && e.h < .02 && Math.abs(e.s) < .003) M.delete(ref); } },
      // (dibujar f apretada: más baja y un poco más ancha, desde el pie [x, y])
      con(g, ref, x, y, f){ const e = de(ref); if (!e || Math.abs(e.s) < .002) return f(); g.save(); g.translate(x, y); g.scale(1 - e.s * .6, 1 + e.s); g.translate(-x, -y); try { f(); } finally { g.restore(); } },
      // (el aro: en el suelo, alrededor del pie; en una pared, redondo)
      aro(g, ref, x, y, r, chato = .4){ const e = de(ref); if (!e) return; const p = r * (1.08 + .05 * Math.sin(e.t * 5) - e.s * .8); g.save(); g.globalAlpha *= e.h; g.translate(x, y); g.scale(1, chato);
        const G = g.createRadialGradient(0, 0, p * .3, 0, 0, p * 1.35); G.addColorStop(0, 'rgba(255,214,90,.55)'); G.addColorStop(.7, 'rgba(255,205,80,.4)'); G.addColorStop(1, 'rgba(255,205,80,0)'); g.fillStyle = G; g.beginPath(); g.arc(0, 0, p * 1.35, 0, 7); g.fill();
        g.lineWidth = Math.max(1.2, r * .09); g.strokeStyle = '#fff3c4'; g.beginPath(); g.arc(0, 0, p, 0, 7); g.stroke(); g.restore(); } }; }
  function UI({ barra, onCambio }){
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    const div = c => { const d = document.createElement('div'); d.className = c; document.body.appendChild(d); return d; };
    const menu = div('v-rueda'), ap = Apretar(), pide = div('v-pide'), panel = div('v-reloj'), globos = {};
    const pon = (d, h) => { d.innerHTML = ''; for (const x of h) if (x) d.appendChild(x); }, el = (t, txt, f) => { const e = document.createElement(t); e.textContent = txt; if (f) e.onclick = f; return e; };
    /* (el menú de lo que se tocó: una rueda de fichas alrededor de la cosa, que salen de ella; cada una, un botón que se
       hunde. donde: dónde está la cosa en la pantalla, en cada cuadro —la cámara todavía se mueve—) */
    let RUEDA = null, quietaRueda = false; const FICHAS = 8;   // (con el dedo en una ficha, la rueda no se mueve)
    menu.addEventListener('pointerdown', () => { quietaRueda = true; }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { quietaRueda = false; }, true);
    function abrir({ titulo, sub, ops, x, y, donde }){
      if (!ops.length) return cerrar();
      if (ops.length > FICHAS + 1) { const mas = ops.slice(FICHAS), o = { titulo, sub, x, y, donde }; ops = [...ops.slice(0, FICHAS), ['⋯ más', () => abrir({ ...o, ops: mas }), true]]; }
      const n = ops.length, W = innerWidth, H = innerHeight, rx = Math.min(n < 5 ? 96 : 128, (W - 100) / 2), ry = n < 5 ? 96 : n < 7 ? 118 : 142;
      // (pocas: un arco por encima; muchas: toda la vuelta)
      const ang = k => n < 5 ? -90 + (k - (n - 1) / 2) * (n === 2 ? 66 : 58) : -90 + (n % 2 ? 0 : 180 / n) + k * 360 / n, at = ops.map((_, k) => { const a = ang(k) * Math.PI / 180; return [Math.cos(a) * rx, Math.sin(a) * ry]; });
      const t = document.createElement('div'); t.className = 'tit'; t.textContent = titulo; if (sub) { const i = document.createElement('i'); i.textContent = sub; t.appendChild(i); }
      const arriba = Math.min(...at.map(p => p[1])) - 38, abajo = Math.max(0, ...at.map(p => p[1])) + 72; t.style.left = '0'; t.style.top = arriba + 'px';
      pon(menu, [t, ...ops.map(([txt, f, sigue], k) => { const m = /^([^\p{L}\p{N}\s]+)\s+(.*)$/u.exec(txt) || [0, '•', txt], b = document.createElement('button'), i = document.createElement('b'), s = document.createElement('span'); b.className = 'v-ficha'; i.textContent = m[1]; s.textContent = m[2]; b.append(i, s);
        b.style.left = at[k][0] + 'px'; b.style.top = at[k][1] + 'px'; b.style.setProperty('--dx', -at[k][0] + 'px'); b.style.setProperty('--dy', -at[k][1] + 'px'); b.style.animationDelay = k * 22 + 'ms';
        b.onclick = e => { if (e.isTrusted && performance.now() - RUEDA?.t < 330) return; navigator.vibrate?.(8); if (!sigue) cerrar(); f(); onCambio?.(); }; return b; })]);
      menu.style.display = 'block'; const tw = t.offsetWidth / 2;
      RUEDA = { x, y, donde, t: performance.now(), lado: Math.max(tw + 6, ...at.map(p => Math.abs(p[0]) + 48)), arriba: arriba - t.offsetHeight - 50, abajo: abajo + 54 }; ubicar(1); }
    function ubicar(k){ const R = RUEDA; if (!R || quietaRueda) return; const p = R.donde?.() || [R.x, R.y], W = innerWidth, H = innerHeight, entre = (a, v, b) => a > b ? (a + b) / 2 : Math.max(a, Math.min(b, v));
      const x = entre(R.lado, p[0], W - R.lado), y = entre(-R.arriba, p[1], H - R.abajo); R.px = R.px == null ? x : R.px + (x - R.px) * k; R.py = R.py == null ? y : R.py + (y - R.py) * k; menu.style.transform = `translate(${R.px.toFixed(1)}px, ${R.py.toFixed(1)}px)`; }
    const cerrar = () => { menu.style.display = 'none'; RUEDA = null; ap.deja(); }, abierto = () => menu.style.display === 'block';
    // (lo que le piden, o lo que puede contestar)
    function preguntar(titulo, ops){ if (!titulo) { pide.style.display = 'none'; return; } cerrar(); pon(pide, [el('h3', titulo), ...ops.map(([t, f]) => el('button', t, () => { pide.style.display = 'none'; f(); }))]); pide.style.display = 'block'; }
    // (los globos: cuánto dura cada uno, lo que se tarda en decirlo —el del motor: 2 s y casi medio por palabra—)
    // (y mientras lo dice, las palabras se van marcando y la boca las dice —cuerpo/habla.js—: boca(q), lo que está diciendo, y por dónde va)
    const Hb = raiz.Habla;
    function decir(q, t, piensa, marcas){ const g = globos[q] ||= { d: div('v-globo') }, n = 2 + .42 * t.split(/\s+/).length, p = Hb && !piensa && q !== 'lejos' ? { dice: t, marcas } : null; g.p = p && Hb.plan(p).F.palabras.length ? p : null; g.va = -2; g.d.classList.toggle('piensa', !!piensa);
      if (g.p) { const P = Hb.plan(p).F.palabras; let a = 0; const L = []; for (const w of P) { if (w.a > a) L.push(t.slice(a, w.a)); const i = document.createElement('i'); i.textContent = t.slice(w.a, w.b); L.push(i); a = w.b; } if (a < t.length) L.push(t.slice(a)); g.d.replaceChildren(...L); g.pal = L.filter(x => x.nodeType); } else g.d.textContent = t;
      g.hay = g.t = g.p ? Hb.leer(p, n) : n; }
    const boca = q => { const g = globos[q]; return g?.p && g.t > 0 ? { p: g.p, t: g.hay - g.t, hay: g.hay } : null; };
    function marcar(g){ const v = Hb.va(g.p, g.hay - g.t, g.hay); if (v !== g.va) { g.va = v; g.pal.forEach((x, i) => { x.className = i === v ? 'va' : i < v ? 'ya' : ''; }); } }
    function colocar(dt, donde){ ubicar(Math.min(1, dt * 12)); ap.paso(dt); for (const [q, g] of Object.entries(globos)) { g.t -= dt; const p = g.t > 0 ? donde(q) : null; g.d.style.display = p ? 'block' : 'none'; if (p && g.p) marcar(g); if (p) { const m = g.d.offsetWidth / 2 + 4; g.d.style.left = Math.max(m, Math.min(innerWidth - m, p[0])) + 'px'; g.d.style.top = Math.max(g.d.offsetHeight + 46, p[1]) + 'px'; } } }
    // (el reloj: la hora del mundo lógico, a qué velocidad va, y qué hace cada uno)
    let V = null, ver = null, quienes = [], nombres = {}, mirando = () => null; const bR = el('button', '🕰', () => { panel.style.display = panel.style.display === 'block' ? 'none' : 'block'; cerrar(); pintar(true); });
    // (otra estación: el mundo empieza de nuevo, ese día —?dia=, contado desde el 1 de junio—)
    const ESTACIONES = [[354, '🌸 mayo', 'primavera'], [8, '☀ junio', 'verano'], [132, '🍂 octubre', 'otoño'], [229, '❄ enero', 'invierno']], irAlDia = d => { const u = new URL(location.href); u.searchParams.set('dia', d); location.href = u.href; };
    let clave = '';
    function reloj(v, o){ V = v; ({ ver, quienes, nombres, mirando } = o); }
    function pintar(ya){ if (!V) return; const t = `🕰 ${V.dia().slice(0, 3)} ${V.reloj()}`; if (bR.textContent !== t) bR.textContent = t; if (!bR.isConnected) barra.prepend(bR);
      if (panel.style.display !== 'block') return; const k = [V.corre, V.vel, mirando(), ...quienes.map(q => V.que(q))].join('|'); if (k === clave && !ya) return; clave = k;
      const fila = L => { const f = document.createElement('div'); f.className = 'fila'; for (const [t, g, si] of L) { const b = el('button', t, () => { g(); pintar(true); }); if (si) b.className = 'si'; f.appendChild(b); } return f; };
      pon(panel, [fila([[V.corre ? '⏸' : '▶', () => { V.corre = !V.corre; }], ...[[V.REAL, 'real'], [V.NORMAL, '×1'], [V.NORMAL * 10, '×10'], [V.NORMAL * 60, '×60']].map(([n, t]) => [t, () => { V.vel = n; V.corre = true; }, V.corre && V.vel === n])]),
        fila([[6, '🌅 6:00'], [12, '☀ 12:00'], [18, '🌇 18:00'], [22, '🌙 22:00']].map(([h, t]) => [t, () => V.hastaLas(h)])),
        fila(ESTACIONES.map(([d, t, e]) => [t, () => irAlDia(d), V.fecha().estacion === e])),
        ...quienes.map(q => { const d = document.createElement('div'); d.className = 'uno'; d.append(el('span', `${V.icono(q)} ${nombres[q]}: ${V.que(q)}`), el('button', mirando() === q ? '↩ volver' : '👀 ver', () => { ver(mirando() === q ? null : q); pintar(true); })); return d; })]); }
    addEventListener('pointerdown', e => { if (!menu.contains(e.target)) cerrar(); if (!panel.contains(e.target) && e.target !== bR) panel.style.display = 'none'; }, true);
    // (la luz de la hora: de noche, azul; al amanecer y al atardecer, apenas)
    const luz = h => { const n = h < 4.5 || h > 21.5 ? 1 : h < 6.5 ? (6.5 - h) / 2 : h > 19 ? (h - 19) / 2.5 : 0; return n > .02 ? `rgba(24,28,70,${(.42 * n).toFixed(3)})` : null; };
    // EL BOTÓN DE SALTAR: siempre a la vista mientras se pueda saltar (puede(): sí o no); salta al apretar, también corriendo
    function salto(f, puede){ const b = document.createElement('button'); b.className = 'v-salto'; b.textContent = '⤴'; b.title = 'saltar (espacio)'; b.setAttribute('aria-label', 'saltar'); document.body.appendChild(b);
      const suelta = () => b.classList.remove('abajo'); b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); b.classList.add('abajo'); navigator.vibrate?.(8); f(); });
      for (const n of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(n, suelta); b.addEventListener('contextmenu', e => e.preventDefault());
      return () => { b.classList.toggle('ve', !!puede()); }; }
    return { ap, salto, abrir, cerrar, abierto, preguntar, decir, boca, colocar, reloj, pintar, luz, panel }; }
  raiz.VivosUI = UI;
})(this);

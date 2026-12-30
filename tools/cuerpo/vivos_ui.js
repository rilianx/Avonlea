/* LO QUE SE VE DEL MUNDO VIVO, en los dos playgrounds (tools/cuerpo/jugar.html y tools/aerea/jugar.html): el menú que
   sale al tocar algo, los globos de lo que dicen, el reloj del mundo lógico con lo que hace cada uno, y las preguntas
   que le hacen a la jugadora. No sabe de cuerpos ni de lugares: se lo dice quien lo usa. */
(function (raiz) {
  const css = `
  .v-menu, .v-reloj, .v-pide { font: 14px Georgia, serif; color: #3a2414; background: rgba(255,250,240,.97); border: 1px solid #8f6a3a; border-radius: 12px; box-shadow: 0 3px 12px rgba(50,30,15,.3); }
  .v-menu { position: fixed; z-index: 20; min-width: 170px; max-width: min(270px, 80vw); max-height: 52vh; overflow-y: auto; padding: 7px; display: none; }
  .v-menu h3, .v-pide h3 { margin: 0 3px 2px; font-size: 14px; } .v-menu p { margin: 0 3px 6px; font-size: 12px; font-style: italic; color: #7a5a40; }
  .v-menu button, .v-pide button, .v-reloj button { display: block; width: 100%; text-align: left; font: inherit; color: inherit; background: #fbf3e0; border: 1px solid rgba(90,60,35,.3); border-radius: 9px; padding: 7px 10px; margin-top: 4px; min-height: 36px; }
  .v-menu button:active, .v-pide button:active, .v-reloj button:active { background: #e8d39c; }
  .v-pide { position: fixed; z-index: 21; left: 50%; transform: translateX(-50%); bottom: 104px; width: min(400px, 90vw); box-sizing: border-box; padding: 9px; display: none; }
  .v-reloj { position: fixed; z-index: 19; top: 46px; left: 6px; width: min(270px, 84vw); padding: 8px; display: none; font-size: 13px; }
  .v-reloj .fila { display: flex; gap: 5px; } .v-reloj .fila button { width: auto; flex: 1; text-align: center; padding: 3px 4px; min-height: 32px; } .v-reloj button.si { background: #e8d39c; border-color: #8f6a3a; }
  .v-reloj .uno { display: flex; align-items: center; gap: 6px; margin-top: 7px; } .v-reloj .uno span { flex: 1; } .v-reloj .uno button { width: auto; margin: 0; }
  .v-globo { position: fixed; z-index: 10; pointer-events: none; font: 13px/1.25 Georgia, serif; color: #3a2414; background: rgba(255,252,244,.96); border: 1px solid rgba(90,60,35,.5); border-radius: 11px; padding: 5px 9px; max-width: 190px; width: max-content; transform: translate(-50%, -100%); display: none; }
  .v-globo.piensa { font-style: italic; opacity: .93; } .v-globo:after { content: ''; position: absolute; left: 50%; bottom: -6px; margin-left: -5px; border: 5px solid transparent; border-bottom: 0; border-top-color: rgba(255,252,244,.96); }`;
  function UI({ barra, onCambio }){
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    const div = c => { const d = document.createElement('div'); d.className = c; document.body.appendChild(d); return d; };
    const menu = div('v-menu'), pide = div('v-pide'), panel = div('v-reloj'), globos = {};
    const pon = (d, h) => { d.innerHTML = ''; for (const x of h) if (x) d.appendChild(x); }, el = (t, txt, f) => { const e = document.createElement(t); e.textContent = txt; if (f) e.onclick = f; return e; };
    // (el menú: título, qué está haciendo, y lo que se puede hacer; junto a lo que se tocó, sin salirse de la pantalla)
    function abrir({ titulo, sub, ops, x, y }){
      if (!ops.length) return cerrar();
      pon(menu, [el('h3', titulo), sub && el('p', sub), ...ops.map(([t, f]) => el('button', t, () => { cerrar(); f(); onCambio?.(); }))]);
      menu.style.display = 'block'; const w = menu.offsetWidth, h = menu.offsetHeight;
      menu.style.left = Math.max(6, Math.min(innerWidth - w - 6, x + 22 + w > innerWidth ? x - w - 22 : x + 22)) + 'px'; menu.style.top = Math.max(48, Math.min(innerHeight - h - 100, y - h / 2)) + 'px'; }
    const cerrar = () => { menu.style.display = 'none'; }, abierto = () => menu.style.display === 'block';
    // (lo que le piden, o lo que puede contestar)
    function preguntar(titulo, ops){ if (!titulo) { pide.style.display = 'none'; return; } cerrar(); pon(pide, [el('h3', titulo), ...ops.map(([t, f]) => el('button', t, () => { pide.style.display = 'none'; f(); }))]); pide.style.display = 'block'; }
    // (los globos: cuánto dura cada uno, lo que se tarda en decirlo —el del motor: 2 s y casi medio por palabra—)
    function decir(q, t, piensa){ const g = globos[q] ||= { d: div('v-globo') }; g.d.textContent = t; g.d.classList.toggle('piensa', !!piensa); g.t = 2 + .42 * t.split(/\s+/).length; }
    function colocar(dt, donde){ for (const [q, g] of Object.entries(globos)) { g.t -= dt; const p = g.t > 0 ? donde(q) : null; g.d.style.display = p ? 'block' : 'none'; if (p) { const m = g.d.offsetWidth / 2 + 4; g.d.style.left = Math.max(m, Math.min(innerWidth - m, p[0])) + 'px'; g.d.style.top = Math.max(g.d.offsetHeight + 46, p[1]) + 'px'; } } }
    // (el reloj: la hora del mundo lógico, a qué velocidad va, y qué hace cada uno)
    let V = null, ver = null, quienes = [], nombres = {}, mirando = () => null; const bR = el('button', '🕰', () => { panel.style.display = panel.style.display === 'block' ? 'none' : 'block'; cerrar(); pintar(true); });
    let clave = '';
    function reloj(v, o){ V = v; ({ ver, quienes, nombres, mirando } = o); }
    function pintar(ya){ if (!V) return; const t = `🕰 ${V.dia().slice(0, 3)} ${V.reloj()}`; if (bR.textContent !== t) bR.textContent = t; if (!bR.isConnected) barra.prepend(bR);
      if (panel.style.display !== 'block') return; const k = [V.corre, V.vel, mirando(), ...quienes.map(q => V.que(q))].join('|'); if (k === clave && !ya) return; clave = k;
      const fila = L => { const f = document.createElement('div'); f.className = 'fila'; for (const [t, g, si] of L) { const b = el('button', t, () => { g(); pintar(true); }); if (si) b.className = 'si'; f.appendChild(b); } return f; };
      pon(panel, [fila([[V.corre ? '⏸' : '▶', () => { V.corre = !V.corre; }], ...[[1, '×1'], [4, '×4'], [15, '×15']].map(([n, t]) => [t, () => { V.vel = n; V.corre = true; }, V.corre && V.vel === n])]),
        fila([[6, '🌅 6:00'], [12, '☀ 12:00'], [18, '🌇 18:00'], [22, '🌙 22:00']].map(([h, t]) => [t, () => V.hastaLas(h)])),
        ...quienes.map(q => { const d = document.createElement('div'); d.className = 'uno'; d.append(el('span', `${V.icono(q)} ${nombres[q]}: ${V.que(q)}`), el('button', mirando() === q ? '↩ volver' : '👀 ver', () => { ver(mirando() === q ? null : q); pintar(true); })); return d; })]); }
    addEventListener('pointerdown', e => { if (!menu.contains(e.target)) cerrar(); if (!panel.contains(e.target) && e.target !== bR) panel.style.display = 'none'; }, true);
    // (la luz de la hora: de noche, azul; al amanecer y al atardecer, apenas)
    const luz = h => { const n = h < 4.5 || h > 21.5 ? 1 : h < 6.5 ? (6.5 - h) / 2 : h > 19 ? (h - 19) / 2.5 : 0; return n > .02 ? `rgba(24,28,70,${(.42 * n).toFixed(3)})` : null; };
    return { abrir, cerrar, abierto, preguntar, decir, colocar, reloj, pintar, luz, panel }; }
  raiz.VivosUI = UI;
})(this);

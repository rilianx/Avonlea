/* ---------- EL ÁRBOL DE ACCIONES, EN LOS JUEGOS ----------
   El botón 🌳 abre un panel con todas las acciones clasificadas (acciones.js, el mismo árbol del taller): ramas que se abren
   de a una, un campo para buscar (sin importar tildes) y, si la acción se hace de varias maneras, una fila con ellas. Al tocar
   una hoja, quien se maneja la hace; el panel sigue abierto, para probar otra.
   Lo usan jugar.html (3D) y aerea/jugar.js (2D). Cada juego dice cómo hace cada clase de cosa:
     Arbol.panel({ barra, E, GE, M, av, gesto(nombre, así), postura(p), graba(nombre), capturada(nombre), manera(modo, estilo), salta(), cosa(k, deja) })
   gesto: «así», con esa manera justa (sentada, de guata…); si no, según dónde esté. cosa: true si el juego tiene esa cosa y la trae
   o la devuelve de verdad; si no, se hace como si estuviera ahí.
   En una pantalla angosta el panel va abajo y el juego se achica (Arbol.tapa: cuántos píxeles le quita); en una ancha, a la izquierda. */
(function (raiz) {
const Arbol = raiz.Arbol = { tapa: 0 };
const sinTilde = x => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), mayus = x => x[0].toUpperCase() + x.slice(1);
const elem = (q, x = {}, ...H) => { const e = Object.assign(document.createElement(q), x); e.append(...H); return e; };
// lo que aquí no va: andar sin moverse del lugar y sentarse en el aire (grabados de un robot), o estar de pie, que es no hacer nada
const SOBRA = /^(m\/(quieta|caminar|caminar formal|caminar agachada|trotar|correr|correr \(robot\)|con un farol|sentarse|sentada|levantarse|agachada|conversar sentada|nadar)|p\/(de_pie|sosteniendo)|a\/\w+\/mareada)$/;
const POSTURA = { sentarse: 'sentada', sentarse_en_el_suelo: 'sentada_suelo', sentarse_apoyada: 'apoyada', acostarse: 'acostada', echarse_de_guata: 'boca_abajo', agacharse: 'agachada', incorporarse: 'sentada_suelo' };   // (las demás transiciones: pararse)
const MANERA = /_(de_pie|sentada|en_el_suelo|de_guata|apoyada)$/;
// ---- recoger, tomar de su lugar y los pasos de baile, como gestos (se agregan a los de gestos.js, con «arbol_» delante)
function agrega(E, GE){
  const baja = u => u < .3 ? u / .3 : u < .62 ? 1 : 1 - (u - .62) / .38, L = { libro: true }, pon = (k, vuelta, pose, repite = false) => { GE.agregar({ ['arbol_' + k]: { postura: 'de_pie', vuelta, repite, motor: '', pose } }); };
  const R = { bajar: [4, (av, u) => E.recoger(av, baja(u), L)], doblarse: [4, (av, u) => E.recoger(av, baja(u), { modo: 'doblada', ...L })], arrodillarse: [4, (av, u) => E.arrodillarse(av, baja(u), L)],
    cuclillas: [8, (av, u) => E.recoger(av, Math.min(1, baja(u) * 2), L)], doblada: [8, (av, u) => E.recoger(av, Math.min(1, baja(u) * 2), { modo: 'doblada', ...L })], arrodillada: [8, (av, u) => E.arrodillarse(av, Math.min(1, baja(u) * 2), L)], rodilla: [8, (av, u) => E.arrodillarse(av, Math.min(1, baja(u) * 2), { mano: 'rodilla' })] };
  for (const [k, [v, f]] of Object.entries(R)) pon('r_' + k, v, f);
  for (const k of ['libro', 'cesta', 'leche', 'escoba', 'botella', 'regadera']) for (const deja of [false, true]) pon((deja ? 'deja_' : 'toma_') + k, 2.4, (av, u) => { const C = GE.tomarDe(av, k === 'escoba' ? [1, 12, GE.ASA.escoba] : k === 'botella' ? [3, 13, 30] : [0, 12, GE.ASA[k]], k, deja), p = C.cuadros[Math.min(C.cuadros.length - 1, Math.floor(u * C.cuadros.length))]; return { ...p, mano: GE.DEL_MOTOR.conCosa(p.mano, k) }; });
  for (const k of Object.keys(GE.PASOS)) pon('baile_' + k, 2, (av, u) => ({ ...E.POSTURAS.de_pie, ...GE.PASOS[k](u) }), true);
}
Arbol.panel = function (J) {
  const { E, GE, M } = J; E.bn?.(); agrega(E, GE);
  const hace = (k, asi) => { const i = k.indexOf('/'), t = k.slice(0, i), c = k.slice(i + 1);
    if (t === 'g') return J.gesto(c, asi || MANERA.test(c));
    if (t === 'p') return J.postura(c);
    if (t === 't') return J.postura(POSTURA[c] || null);
    if (t === 'm') return J.graba(c);
    if (t === 'n') return J.capturada(c);
    if (t === 's') return J.salta();
    if (t === 'a') { const [m, e] = c.split('/'); return J.manera(m, e); }
    if (t === 'b') return J.gesto('arbol_baile_' + c, true);
    if (t === 'r') return J.gesto('arbol_r_' + c, true);
    if (t === 'x') { const deja = c.startsWith('dejar/'), q = deja ? c.slice(6) : c; return J.cosa?.(q, deja) || J.gesto('arbol_' + (deja ? 'deja_' : 'toma_') + q, true); } };
  const HOJAS = []; let hoja = null, cual = null, halladas = [];
  const dRamas = elem('div', { className: 'ramas' }), dHalla = elem('div', { className: 'ramas', hidden: true }), busca = elem('input', { type: 'search', placeholder: 'buscar una acción…', autocomplete: 'off' }), dice = elem('span', { className: 'que' });
  busca.setAttribute('aria-label', 'buscar una acción');
  const cierra = elem('button', { textContent: '✕', title: 'cerrar' }), caja = elem('section', { id: 'arbol', hidden: true }, elem('div', { className: 'cab' }, busca, cierra), dice, dRamas, dHalla);
  function rama(nombre, hijos, camino, nivel){
    const yo = [...camino, nombre], n0 = HOJAS.length, d = elem('details', { name: 'rama' + nivel + (camino[0] || '') }, elem('summary', {}, nombre));
    for (const h of hijos) {
      if (Array.isArray(h)) { const r = rama(h[0], h[1], yo, nivel + 1); if (r) d.append(r); continue; }
      const i = h.indexOf('='), n = mayus(h.slice(0, i)), v = h.slice(i + 1).split('|').map(x => { const c = x.indexOf(':'); return c < 0 ? ['', x] : [x.slice(0, c), x.slice(c + 1)]; }).filter(([, k]) => !SOBRA.test(k)); if (!v.length) continue;
      const H = { n, v, camino: yo, dice: sinTilde([n, ...yo, ...v.map(([m, k]) => m + ' ' + (GE.GESTOS[k.slice(2)]?.motor || ''))].join(' ')) }; HOJAS.push(H); d.append(H.b = elem('button', { className: 'hoja', textContent: n, onclick: () => elige(H) })); }
    if (HOJAS.length === n0) return null;
    d.firstChild.append(elem('i', { textContent: HOJAS.length - n0 })); return d; }
  // (elegir una hoja la hace; con varias maneras, la primera —lo que toque según dónde esté—, y las otras en una fila debajo)
  function elige(H, k){ hoja = H; cual = k; marca(); hace(k || H.v[0][1], !!k); dice.textContent = H.camino.join(' › ') + ' › ' + H.n; }
  function marca(){
    for (const x of caja.querySelectorAll('.si, .maneras')) x.classList.contains('maneras') ? x.remove() : x.classList.remove('si'); if (!hoja) return;
    const b = dHalla.hidden ? hoja.b : halladas.includes(hoja) ? hoja.h : null; hoja.b.classList.add('si'); b?.classList.add('si');
    if (b && hoja.v.length > 1) b.after(elem('div', { className: 'maneras' }, ...hoja.v.map(([n, c]) => elem('button', { textContent: n, className: c === cual ? 'si' : '', onclick: () => elige(hoja, c) })))); }
  const saluda = [['Saltar y saludar', ['saltar=s/saltar', 'saludar=m/saludar', ...['saludar con la mano', 'despedirse', 'adiós con las dos manos', 'reverencia', 'llamar', 'responder', 'indicar el camino', '¡hurra!'].filter(n => J.capturada && Object.keys(raiz.AccionesBN || {}).some(k => k.startsWith(n + '|'))).map(n => `${n}=n/${n}`)]]];
  for (const [n, L] of [...saluda, ...raiz.ArbolDeAcciones(E, GE, M)]) { const r = rama(n, L, [], 0); if (r) dRamas.append(r); }
  busca.oninput = () => { const P = sinTilde(busca.value).split(/\s+/).filter(Boolean); dRamas.hidden = !!P.length; dHalla.hidden = !P.length; if (!P.length) { halladas = []; marca(); return; }
    const pri = H => P.every(p => sinTilde(H.n).includes(p)) ? 0 : 1; halladas = HOJAS.filter(H => P.every(p => H.dice.includes(p))).sort((a, b) => pri(a) - pri(b));
    dHalla.replaceChildren(...halladas.map(H => H.h = elem('button', { className: 'hoja', onclick: () => elige(H) }, H.n, elem('small', { textContent: H.camino.join(' › ') })))); if (!halladas.length) dHalla.textContent = 'Ninguna acción con ese nombre.'; else marca(); };
  for (const t of ['keydown', 'keyup', 'pointerdown', 'wheel']) caja.addEventListener(t, e => e.stopPropagation());   // (escribir o deslizar aquí no mueve a nadie)
  const boton = elem('button', { id: 'bArbol', textContent: '🌳', title: 'todas las acciones, en un árbol' });
  const mide = () => { const t = !caja.hidden && innerWidth < 760 ? caja.offsetHeight : 0; document.body.classList.toggle('arbolado', t > 0); if (t !== Arbol.tapa) { Arbol.tapa = t; J.medida?.(); } };
  const abre = si => { caja.hidden = !si; boton.classList.toggle('si', si); mide(); };
  boton.onclick = () => abre(caja.hidden); cierra.onclick = () => abre(false); addEventListener('resize', mide);
  document.head.append(elem('style', { textContent: CSS })); document.body.append(caja); J.barra.prepend(boton);
  return Object.assign(Arbol, { HOJAS, hace, elige, abre, boton });
};
const CSS = `#arbol{position:fixed;z-index:6;left:0;right:0;bottom:0;height:44vh;display:flex;flex-direction:column;background:#fbf6ea;color:#46301e;border-top:1px solid #b99f74;font-size:15px}
#arbol[hidden],#arbol [hidden]{display:none} @media(min-width:760px){#arbol{right:auto;width:300px;top:44px;bottom:50px;height:auto;border:1px solid #b99f74;border-left:0;border-radius:0 10px 10px 0}}
#arbol .cab{display:flex;gap:6px;padding:6px 8px 4px} #arbol input{flex:1;min-width:0;font:inherit;font-size:16px;padding:6px 10px;border:1px solid #b99f74;border-radius:10px;background:#fffdf6;color:inherit}
#arbol button{font:inherit;color:inherit;cursor:pointer} #arbol .cab button{width:44px;min-height:40px;border:1px solid #b99f74;border-radius:10px;background:#fffdf6}
#arbol .que{padding:0 12px;font-size:12px;color:#7a6348;min-height:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis} #arbol .ramas{overflow-y:auto;flex:1;padding:0 8px max(8px,env(safe-area-inset-bottom));overscroll-behavior:contain}
#arbol summary{cursor:pointer;min-height:40px;display:flex;align-items:center;gap:8px;list-style:none;border-radius:8px;padding:0 6px} #arbol summary::-webkit-details-marker{display:none} #arbol summary::before{content:'▸';width:12px;color:#8a5a34;flex:none} #arbol details[open]>summary::before{content:'▾'}
#arbol summary i{margin-left:auto;font-style:normal;font-size:13px;color:#7a6348} #arbol .ramas>details{border-bottom:1px solid #e6d8ba} #arbol .ramas>details>summary{font-weight:bold;min-height:44px} #arbol details details{margin-left:14px}
#arbol .hoja{display:block;width:100%;text-align:left;border:0;background:none;min-height:40px;padding:5px 8px 5px 26px;border-radius:8px} #arbol .hoja small{display:block;color:#7a6348;font-size:13px} #arbol .hoja:hover,#arbol summary:hover{background:#f3e8cf} #arbol .hoja.si{background:#e8d29c}
#arbol .maneras{display:flex;flex-wrap:wrap;gap:6px;padding:4px 0 8px 26px} #arbol .maneras button{min-height:38px;padding:4px 12px;border:1px solid #b99f74;border-radius:16px;background:#fffdf6} #arbol .maneras button.si{background:#e8d29c;border-color:#8f6a3a}
#arbol button:focus-visible,#arbol summary:focus-visible,#arbol input:focus-visible{outline:2px solid #8a5a34;outline-offset:1px} #bArbol{position:sticky;left:0;z-index:1} .arbolado .v-salto{bottom:calc(44vh + 12px)!important}`;
})(typeof window !== 'undefined' ? window : globalThis);

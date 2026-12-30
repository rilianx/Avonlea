/* LA NITIDEZ, SEGÚN LO QUE AGUANTE LA MÁQUINA (los dos playgrounds: tools/cuerpo/jugar.html y tools/aerea/jugar.html).
   En una pantalla grande hay muchos más puntos que pintar que en un teléfono. Nitidez.dpr(W, H): cuántos puntos del lienzo por
   punto de la página —los de la pantalla, sin pasar de TOPE en total—; y si aun así va lento, Nitidez.medir(ahora) —en cada cuadro—
   la va bajando de a poco. Si bajarla no ayuda (lo lento era otra cosa), la vuelve a subir y ya no insiste. */
'use strict';
const Nitidez = (() => {
  const TOPE = 3.2e6, LENTO = 25, CUADROS = 24, MINIMO = .6; let f = 1, antes = null, previo = null, L = [], fijo = false, nace = null;   // (LENTO: ms por cuadro; f: la parte que se usa)
  const dpr = (W, H, max = 3) => { const d = Math.min(max, window.devicePixelRatio || 1); return Math.round(Math.max(.5, Math.min(d, Math.sqrt(TOPE / Math.max(1, W * H))) * f) * 100) / 100; };
  // (→ true: cambió)
  function medir(ahora){ nace ??= ahora; if (ahora - nace < 1500) { previo = ahora; return false; }   // (al empezar, y recién cambiada, mientras saca las fotos de nuevo, no cuenta)
    const d = previo == null ? 0 : ahora - previo; previo = ahora; if (fijo || d <= 0 || d > 600) return false;   // (d > 600: estaba en otra pestaña)
    L.push(d); if (L.length < CUADROS) return false; const Q = L.sort((a, b) => a - b).slice(2, -4), m = Q.reduce((a, b) => a + b, 0) / Q.length; L = [];   // (el promedio, sin los más raros)
    if (antes && m > antes.m * .97) { f = antes.f; antes = null; fijo = true; nace = null; return true; }
    if (m < LENTO || f <= MINIMO) { antes = null; return false; }
    antes = { m, f }; f = Math.max(MINIMO, f * .78); nace = null; return true; }
  return { dpr, medir, get f(){ return f; } };
})();
if (typeof module !== 'undefined') module.exports = Nitidez;

/* EL FONDO FUERA DE FOCO: en un primer plano, lo que queda detrás de la cara se ve borroso —como con un teleobjetivo muy
   abierto—, y más en un primerísimo. Se llama en medio del pintado: lo ya pintado (lo de más atrás) se difumina, y lo que
   viene después —la persona, lo de adelante— va nítido encima, sin halo.
   Desenfoque.pon(g, cuanto): cuanto, 0 a 1, del alto de la pantalla. Achica la imagen de a mitades y la vuelve a agrandar
   (sin ctx.filter, que en Safari no está). */
(function (raiz, f) { raiz.Desenfoque = f(); })(typeof self !== 'undefined' ? self : this, function () {
const CUANTO = { primer_plano: .55, primerisimo: 1 }, CV = [];
const lienzo = (i, w, h) => { const c = CV[i] ||= document.createElement('canvas'); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const a = c.getContext('2d'); a.imageSmoothingEnabled = true; a.globalCompositeOperation = 'copy'; return a; };
function pon(g, cuanto){
  if (!(cuanto > .02)) return; const c = g.canvas, r = Math.min(c.width, c.height) * .016 * cuanto, n = Math.max(1, Math.min(5, Math.ceil(Math.log2(Math.max(2, r)))));
  // (el último paso, entre una mitad y la otra: así crece parejo y no a saltos)
  const T = [[c.width, c.height]]; for (let i = 1; i <= n; i++) { const k = i < n ? 2 ** -i : 1 / Math.min(2 ** n, Math.max(2 ** (n - 1) * 1.2, r)); T.push([Math.max(4, Math.round(c.width * k)), Math.max(4, Math.round(c.height * k))]); }
  let de = c; for (let i = 1; i <= n; i++) { const a = lienzo(i, ...T[i]); a.drawImage(de, 0, 0, ...T[i]); de = a.canvas; }
  for (let i = n - 1; i >= 1; i--) { const a = lienzo(8 + i, ...T[i]); a.drawImage(de, 0, 0, ...T[i]); de = a.canvas; }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = true; g.drawImage(de, 0, 0, c.width, c.height); g.restore(); }
return { pon, CUANTO }; });

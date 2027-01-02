/* LAS PERSONAS EN 2D: fotos del esqueleto 3D (tools/cuerpo), en la pose y la dirección que se pida, con la cámara del
   juego; cada foto se hace una vez y queda guardada. Las usan jugar.html (el playground) y aerea.html (la escena). */
'use strict';
const FW = 72, FH = 96, PIE = 82, ALTO_ANA = 50;
// (los muebles que traen los gestos: aquí no se dibujan, están en la pieza)
const MUEBLE = new Set(['mesa', 'silla', 'sofa', 'estufa', 'fregadero', 'ventana', 'cama', 'caja', 'pesebre', 'mantequera', 'vaca', 'heno', 'perchero']);
// (la dirección del 3D para un ángulo de pantalla —0: hacia el fondo, 90: a la derecha—, según hacia qué lado gira el esqueleto)
const DIR_X = (() => { const E = Esqueleto; E.ponerCamara(26, 0); const r = E.armar(Avatares.ana, E.POSTURAS.de_pie, { dir: 2 }), fw = E.v.ap(r.R0, [0, 1, 0]), a = E.pantalla(fw), b = E.pantalla([0, 0, 0]); return Math.sign(a[0] - b[0]) || 1; })();
const dir3D = ang => ((Math.round((DIR_X > 0 ? ang : 360 - ang) / 45) % 8) + 8) % 8;
// (la escala: que Ana, de pie, mida ALTO_ANA)
function medirEscala(){
  const c = document.createElement('canvas'); c.width = c.height = 300; const g = c.getContext('2d');
  Dibujo.dibujar(g, Avatares.ana, Esqueleto.POSTURAS.de_pie, { x: 150, y: 260, s: 2, dir: 4, t: 0, sombras: false, sombra: false });
  const d = g.getImageData(0, 0, 300, 300).data; let y0 = 300, y1 = 0;
  for (let y = 0; y < 300; y++) for (let x = 0; x < 300; x++) if (d[(y * 300 + x) * 4 + 3] > 40) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return 2 * ALTO_ANA / Math.max(10, y1 - y0); }
// (la foto: ancha, para quien está tendida; trasero: a qué altura le queda, para sentarla en su asiento)
let FOTOS = new Map(); const PESO_F = { de: null, px: 0 };   // (cuántos puntos suman las fotos guardadas)
// (la misma persona, sin foto: directo en el lienzo, con los pies en x, y; si no cae en la pantalla, nada)
function deCerca(c, av, pose, dir, x, y, { alto = 26, escala = 1, brazos = false } = {}){
  const m = c.getTransform(), k = m.a, X = m.e + x * k, Y = m.f + y * k; if (X + FW * k / 2 < 0 || X - FW * k / 2 > c.canvas.width || Y + (FH - PIE) * k < 0 || Y - PIE * k > c.canvas.height) return;
  Esqueleto.ponerCamara(alto, 0); c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  try { Dibujo.dibujar(c, av, pose, { x: X, y: Y, s: escala * k, dir, t: 0, sombras: false, sombra: !brazos, soloBrazos: brazos ? 20 : null }); } catch (e) { console.warn(e); }
  c.restore(); }
function fotoDe(av, pose, clave, dir, res, { alto = 26, escala = 1, ancha = false, sombra = true, brazos = false } = {}){   // (brazos: nada más los brazos y lo que tienen)
  if (brazos) clave += '|brazos'; clave += `|${dir}|${res}`; let f = FOTOS.get(clave); if (f) { FOTOS.delete(clave); FOTOS.set(clave, f); return f; }
  // (muchas, o muy grandes —las de cerca—: se van las que hace más tiempo no se usan)
  if (FOTOS.size > 1600 || PESO_F.de !== FOTOS || PESO_F.px > 6e7) { if (PESO_F.de !== FOTOS) { PESO_F.de = FOTOS; PESO_F.px = 0; for (const x of FOTOS.values()) PESO_F.px += x.width * x.height; }
    let n = FOTOS.size > 1600 ? 200 : 0; for (const [k, x] of FOTOS) { if (n-- <= 0 && PESO_F.px < 5e7) break; PESO_F.px -= x.width * x.height; x.width = x.height = 0; FOTOS.delete(k); } }
  Esqueleto.ponerCamara(alto, 0);
  f = document.createElement('canvas'); f.ancho = ancha ? 150 : FW; f.width = Math.ceil(f.ancho * res); f.alto = ancha ? FH + 34 : FH; f.height = Math.ceil(f.alto * res);
  try { const r = Dibujo.dibujar(f.getContext('2d'), av, pose, { x: f.width / 2, y: PIE * res, s: escala * res, dir, t: 0, sombras: false, sombra: sombra && !brazos, soloBrazos: brazos ? 20 : null }); f.trasero = r.cadera[2] - r.m.fondo * .95; } catch (e) { console.warn(e); }
  FOTOS.set(clave, f); PESO_F.px += f.width * f.height; return f; }

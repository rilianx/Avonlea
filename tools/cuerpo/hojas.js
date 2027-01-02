/* LAS HOJAS: lo que no cambia se pinta una vez y se guarda (el juego, jugar.html, y las escenas, escena.html: usa su lienzo —c, g—, su reloj y sus W, H, DPR;
   V: la cámara —la pieza, el ojo, a dónde mira y la escala—). Con la cámara quieta adentro de una pieza:
   - el fondo —el piso, las paredes y lo que se ve por las puertas y ventanas— queda en FONDO; lo de afuera se repasa de vez en
     cuando (REPASO: más seguido, si hay alguien a la vista)
   - los muebles seguidos en la lista del pintor —sin nadie entremedio— quedan juntos en una hoja (x.fijo: qué es y cómo está)
   Con la cámara en movimiento, el fondo se pinta con la mitad de los puntos: mientras se mueve, no se nota */
const FONDO = { cv: null, k: '', lista: false, t: 0, gente: [] }, REPASO = { gente: .045, nadie: .25 }, HOJAS = { L: [], antes: new Set(), aux: null }, MAX_HOJAS = 5;
const lienzo = (H, w, h) => { H.cv ||= document.createElement('canvas'); if (H.cv.width !== w || H.cv.height !== h) { H.cv.width = w; H.cv.height = h; H.k = ''; } return H.cv.getContext('2d'); };
const calca = (a, cv, w = c.width, h = c.height) => { a.save(); a.setTransform(1, 0, 0, 1, 0, 0); a.globalAlpha = 1; a.drawImage(cv, 0, 0, w, h); a.restore(); };
const limpia = a => { a.save(); a.setTransform(1, 0, 0, 1, 0, 0); a.clearRect(0, 0, a.canvas.width, a.canvas.height); a.restore(); };
const claveCam = V => [V.pz.id, V.pz.piso, c.width, c.height, DPR, V.s, (CASA.hojas || []).length, JSON.stringify(CASA.hoja || 0), ...V.ojo.map(v => v.toFixed(2)), ...V.mira.map(v => v.toFixed(2))].join();
function conFondo(V, pinta){   // (pinta(g, opc): la casa; opc.fondo false: solo lo que va a la lista)
  const F = FONDO, k = claveCam(V), igual = F.k === k; F.quieta = igual;
  if (igual && F.lista && reloj - F.t < (F.gente.length ? REPASO.gente : F.vanos ? REPASO.nadie : 1e9) && reloj >= F.t) { calca(g, F.cv); pinta(g, { fondo: false }); for (const P of F.gente) P.visto = true; return; }
  F.gente = []; F.vanos = 0; F.lista = false;
  if (igual) { pinta(g, {}); calca(lienzo(F, c.width, c.height), c); F.k = k; F.lista = true; F.t = reloj; return; }
  const m = Math.max(.5, Math.min(1, 1 / DPR)), a = m < 1 ? lienzo(F.mitad ||= {}, Math.round(c.width * m), Math.round(c.height * m)) : null; F.k = k;
  if (!a) return pinta(g, { directo: true }); a.setTransform(DPR * m, 0, 0, DPR * m, 0, 0); a.fillStyle = '#2a1d14'; a.fillRect(0, 0, W, H); pinta(a, { directo: true, sinLista: true }); calca(g, a.canvas); pinta(g, { fondo: false }); }   // (lo de la lista —la escalera, la hoja de la puerta— se pinta después, en el lienzo de siempre: en el de la mitad se perdería)
function pintarLista(L, quieta){
  if (!quieta) { HOJAS.antes.clear(); for (const h of HOJAS.L) h.k = '';   // (se movió la cámara: lo guardado ya no calza)
    for (const x of L) x.f(); return; }
  const usadas = new Set(), ahora = new Set(); let n = 0;
  for (let i = 0; i < L.length;) { if (!L[i].fijo) { L[i++].f(); continue; }
    let j = i, k = ''; while (j < L.length && L[j].fijo) k += L[j++].fijo + '|'; const tramo = L.slice(i, j); i = j; k += D.tomas(); ahora.add(k);   // (si alguien tomó o dejó algo, de nuevo)
    let h = HOJAS.L.find(h => h.k === k); if (h) { usadas.add(h); calca(g, h.cv); continue; }
    if (!HOJAS.antes.has(k) || D.asentando() || ++n > 1 || tramo.length < 2) { for (const x of tramo) x.f(); continue; }   // (recién armado: si sigue igual en el cuadro que viene, a una hoja; de a una por cuadro)
    h = HOJAS.L.length < MAX_HOJAS ? HOJAS.L[HOJAS.L.push({ k: '' }) - 1] : HOJAS.L.filter(h => !usadas.has(h)).sort((a, b) => a.t - b.t)[0]; if (!h) { for (const x of tramo) x.f(); continue; }
    // (cada pieza dibuja en el lienzo de siempre: se aparta lo que va pintado, se pinta el tramo solo, se copia y se junta)
    const aux = lienzo(HOJAS.aux ||= {}, c.width, c.height), a = lienzo(h, c.width, c.height); limpia(aux); calca(aux, c); limpia(g); for (const x of tramo) x.f(); limpia(a); calca(a, c); limpia(g); calca(g, aux.canvas); calca(g, h.cv); h.k = k; usadas.add(h); }
  for (const h of usadas) h.t = reloj; HOJAS.antes = ahora; }
const SE_MUEVE = new Set(['estufa', 'gallina', 'mariposa', 'vaca', 'caballo']), marcaFijo = (L, a, k) => { for (let i = a; i < L.length; i++) L[i].fijo = k + ':' + (i - a); };

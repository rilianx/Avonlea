/* FOTOS DEL 3D (playground): cada persona de la animación 3D (tools/cuerpo: el esqueleto, los avatares, los gestos de
   las acciones del motor), «fotografiada» con la cámara del juego —de arriba y de frente—, al tamaño del juego, en
   cada dirección y en cada cuadro de su pose; para ver si así se puede tener, en la vista del juego (aerea.html), a las
   personas con todos sus gestos y en ocho direcciones, sin dibujar cada gesto a mano.
   - Arriba: la cocina original (dibujo_original.js) con la foto —una que hace la pose elegida y otra que camina
     alrededor de la alfombra— y, a la derecha, el dibujo del juego, para comparar.
   - Abajo: la hoja de fotos (una fila por dirección, una columna por cuadro), lo que se guardaría en un PNG; dice
     cuánto pesa. */
'use strict';
const E = Esqueleto, D = Dibujo, A = Avatares, GE = Gestos, O = ORIGINAL;
const $ = id => document.getElementById(id);
const MANO = { libro: 'libro', taza: 'taza', botella: 'botella', vaso: 'vaso', tetera: 'tetera', balde: 'balde', flores: 'flores' };
// (la foto, en px del cuarto del juego: 48 de ancho, 72 de alto, los pies a 64)
const FW = 48, FH = 72, PIE = 64, ALTO_ANA = 50;   // (Ana mide unos 50 px en el juego)

// ---------------------------------------------------------------- los controles
const TE = ['pasearse_nerviosa', 'esperar_nerviosa', 'abrir_la_puerta', 'cerrar_la_puerta', 'buscar_en_las_repisas', 'subirse_al_banquito', 'buscar_arriba', 'servir_y_dar', 'servirse', 'un_sorbo', 'un_trago', 'un_sorbo_lento', 'conversar_sentada', 'servir_te', 'marearse_sentada', 'levantarse_mareada', 'ayudar_a_sentarse', 'sentarse_ayudada', 'mareada_en_el_sofa', 'llevar_del_brazo', 'dejarse_llevar', 'acudir_preocupada', 'mirar_irse'];
const selAv = $('av'), selPose = $('pose'), selCara = $('cara');
for (const [k, v] of Object.entries(A)) selAv.add(new Option(v.nombre, k));
selAv.value = A.ana ? 'ana' : Object.keys(A)[0];
const grupo = (t, ops) => { const g = document.createElement('optgroup'); g.label = t; for (const [v, n] of ops) g.appendChild(new Option(n, v)); selPose.appendChild(g); };
grupo('Andar y quedarse', [['andar', 'caminar'], ...Object.keys(E.POSTURAS).map(k => ['p:' + k, k.replace(/_/g, ' ')])]);
const gs = Object.keys(GE.GESTOS).filter(k => GE.GESTOS[k].postura);
grupo('Gestos de la escena del té', TE.filter(k => GE.GESTOS[k]).map(k => ['g:' + k, k.replace(/_/g, ' ')]));
grupo('Otros gestos', gs.filter(k => !TE.includes(k)).map(k => ['g:' + k, k.replace(/_/g, ' ')]));
selPose.value = 'andar';
for (const k of Object.keys(D.CARAS)) selCara.add(new Option(D.CARAS[k].emoji + ' ' + k, k));
selCara.value = 'neutra';
const ajustes = () => ({ av: selAv.value, pose: selPose.value, mano: $('mano').value, cara: selCara.value, alto: +$('alto').value, res: +$('res').value, n: +$('cuadros').value, dirs: +$('dirs').value, sombras: $('sombras').checked, muebles: $('muebles').checked });
for (const id of ['alto', 'res', 'cuadros']) $(id).oninput = () => mostrarValores();
function mostrarValores(){ $('vAlto').textContent = $('alto').value + '°'; $('vRes').textContent = '×' + $('res').value; $('vCuadros').textContent = $('cuadros').value; }
mostrarValores();

// ---------------------------------------------------------------- la pose a una fracción u (0..1) de su vuelta
function vueltaDe(av, sel){ if (sel === 'andar') return E.marcha(av, 'caminar').T; if (sel.startsWith('g:')) { const C = GE.clip(av, sel.slice(2)); return C.cuadros.length / C.fps; } return 2; }
function poseDe(av, sel, u, aj){
  let p;
  if (sel === 'andar') p = E.andar(av, u % 1, 'caminar');
  else if (sel.startsWith('p:')) { p = JSON.parse(JSON.stringify(E.posturaDe(av, sel.slice(2)))); if (/sentada/.test(sel)) p.ancla = 'cadera'; }
  else { const C = GE.clip(av, sel.slice(2)); p = JSON.parse(JSON.stringify(C.cuadros[Math.floor((u % 1) * C.cuadros.length)])); }
  const ob = MANO[aj.mano];
  if (p.mano) p.mano = p.mano.map(x => Gestos.DEL_MOTOR.enMano(x, ob || (/alacena|en_la_mesa/.test(sel) ? 'vaso' : 'manzana')));
  if (ob && !p.mano?.some(Boolean)) p = Gestos.DEL_MOTOR.llevar(av, p, ob);
  if (!aj.muebles) { if (p.objetos) p.objetos = p.objetos.filter(o => !MUEBLE.has(o.cosa)); if (p.asiento === 'silla' || p.asiento === 'sofa') p.asiento = null; }   // (los muebles del gesto —la mesa, la silla, la estufa—, fuera: la pieza ya tiene los suyos)
  p.cara = aj.cara; return p; }
const MUEBLE = new Set(['mesa', 'silla', 'sofa', 'estufa', 'fregadero', 'ventana', 'cama', 'caja', 'pesebre', 'mantequera', 'vaca', 'heno', 'perchero']);

// ---------------------------------------------------------------- la foto
// (la escala del 3D que deja a Ana de ALTO_ANA px: se mide una vez, con la cámara de cada momento)
const medida = {};
function escalaBase(alto){
  if (medida[alto]) return medida[alto];
  const c = document.createElement('canvas'); c.width = 300; c.height = 300; const g = c.getContext('2d');
  D.dibujar(g, A.ana || Object.values(A)[0], E.POSTURAS.de_pie, { x: 150, y: 260, s: 2, dir: 4, t: 0, sombras: false, sombra: false });
  const d = g.getImageData(0, 0, 300, 300).data; let y0 = 300, y1 = 0;
  for (let y = 0; y < 300; y++) for (let x = 0; x < 300; x++) if (d[(y * 300 + x) * 4 + 3] > 40) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return medida[alto] = 2 * ALTO_ANA / Math.max(10, y1 - y0); }
// (la hoja: una fila por dirección, una columna por cuadro; se guarda mientras no cambie nada)
const DIRS8 = [4, 5, 6, 7, 0, 1, 2, 3], NOMBRE_DIR = { 4: 'de frente', 0: 'de espaldas' };
let HOJA = null;
function hoja(aj, sel = aj.pose){
  const k = JSON.stringify({ ...aj, sel });
  if (HOJA?.k === k) return HOJA;
  if (sel === 'andar' && CAMINA?.k === k) return CAMINA;
  E.ponerCamara(aj.alto, 0);
  const av = A[aj.av], s = escalaBase(aj.alto) * aj.res, dirs = aj.dirs === 8 ? DIRS8 : [4, 6, 0, 2], n = aj.n, fw = Math.round(FW * aj.res), fh = Math.round(FH * aj.res);
  const c = document.createElement('canvas'); c.width = fw * n; c.height = fh * dirs.length; const g = c.getContext('2d');
  const T = vueltaDe(av, sel);
  dirs.forEach((d, fi) => { for (let i = 0; i < n; i++) {
    const u = i / n, pose = poseDe(av, sel, u, aj);
    g.save(); g.beginPath(); g.rect(i * fw, fi * fh, fw, fh); g.clip();
    try { D.dibujar(g, av, pose, { x: i * fw + fw / 2, y: fi * fh + PIE * aj.res, s, dir: d, t: u * T, sombras: false, sombra: aj.sombras }); } catch (e) { console.warn(e); }
    g.restore(); } });
  return { k, c, fw, fh, n, dirs, T }; }
// (hacia dónde queda la derecha de la pantalla para cada dirección del 3D: para elegir la foto de quien camina)
const DIR_X = (() => { E.ponerCamara(40, 0); const r = E.armar(A.ana || Object.values(A)[0], E.POSTURAS.de_pie, { dir: 2 }), fw = E.v.ap(r.R0, [0, 1, 0]), a = E.pantalla(fw), b = E.pantalla([0, 0, 0]); return Math.sign(a[0] - b[0]) || 1; })();
function dirHacia(dx, dy){ const ang = Math.atan2(dx * DIR_X, -dy) * 180 / Math.PI; return ((Math.round(ang / 45) % 8) + 8) % 8; }

// ---------------------------------------------------------------- la cocina, con las fotos y el dibujo de siempre
const cc = $('cocina'), gc = cc.getContext('2d'), hc = $('hoja'), gh = hc.getContext('2d');
let CAMINA = null, ultimo = performance.now(), reloj = 0, hojaDibujada = null;
const SITIO = { x: 150, y: 200 }, ORIG = { x: 300, y: 204 }, RUEDO = { x: 7 * O.T, y: 6.8 * O.T, rx: 128, ry: 50 };
function foto(g, H, d, i, x, y){ const fi = H.dirs.indexOf(d); if (fi < 0) return; g.drawImage(H.c, i * H.fw, fi * H.fh, H.fw, H.fh, x - FW / 2, y - PIE, FW, FH); }
const circ = (a, b) => Math.min((a - b + 8) % 8, (b - a + 8) % 8), cerca = (H, d) => H.dirs.reduce((a, b) => circ(a, d) <= circ(b, d) ? a : b);   // (la dirección de la hoja más parecida)
function cuadro(ahora){
  const dt = Math.min(.1, (ahora - ultimo) / 1000) * +$('vel').value; ultimo = ahora; reloj += dt;
  mostrarValores(); const aj = ajustes(), H = hoja(aj); HOJA = H;
  if ($('anda').checked) { CAMINA = hoja(aj, 'andar'); } else CAMINA = null;
  // (la cocina, al doble)
  const W = Math.min($('main').clientWidth - 4, 960), k = W / O.KIT.w, dpr = window.devicePixelRatio || 1;
  if (cc.width !== Math.round(W * dpr)) { cc.width = Math.round(W * dpr); cc.height = Math.round(O.KIT.h * k * dpr); cc.style.width = W + 'px'; cc.style.height = O.KIT.h * k + 'px'; }
  gc.setTransform(k * dpr, 0, 0, k * dpr, 0, 0); gc.imageSmoothingEnabled = !$('pixel').checked;
  O.hervir(Math.floor(reloj * 4) % 3); O.drawKitchen(gc, reloj, 0); O.drawStairsUp(gc);
  const L = [{ y: O.KX.aparador.y, d: () => O.drawAparador(gc) }, { y: O.KX.fregadero.y, d: () => O.drawFregadero(gc) }, { y: O.KX.silla.y - 2, d: () => O.drawSilla(gc, O.KX.silla.x, O.KX.silla.y) }, { y: O.TABLE.y, d: () => O.drawTable(gc) }];
  const sentada = /sentada|sofa|^g:(beber|servirse|conversar|marearse_sentada|mareada)/.test(aj.pose) || (aj.pose.startsWith('g:') && GE.GESTOS[aj.pose.slice(2)]?.postura === 'sentada');
  // (la que hace la pose: en su sitio, mirando hacia donde dice «en la cocina»; sentada, en una silla)
  const iP = Math.floor((reloj / H.T % 1) * H.n), dP = cerca(H, +($('dirCoc')?.value ?? 4));
  if (sentada) L.push({ y: SITIO.y - 1, d: () => O.drawSilla(gc, SITIO.x, SITIO.y + 2) });
  L.push({ y: SITIO.y, d: () => foto(gc, H, dP, iP, SITIO.x, SITIO.y + (sentada ? -2 : 0)) });
  // (la que camina alrededor de la alfombra)
  if (CAMINA) { const C = CAMINA, a = reloj * 52 / ((RUEDO.rx + RUEDO.ry) / 2), x = RUEDO.x + Math.cos(a) * RUEDO.rx, y = RUEDO.y + Math.sin(a) * RUEDO.ry, d = cerca(C, dirHacia(-Math.sin(a) * RUEDO.rx, Math.cos(a) * RUEDO.ry)), i = Math.floor((reloj / C.T % 1) * C.n);
    L.push({ y, d: () => foto(gc, C, d, i, x, y) }); }
  // (el dibujo del juego original, la misma persona —si el juego la tiene—, para comparar)
  if (O.LOOKS[aj.av]) L.push({ y: ORIG.y, d: () => { if (sentada) O.drawSilla(gc, ORIG.x, ORIG.y + 2); O.drawPerson(gc, Object.assign(PO, { look: aj.av, x: ORIG.x, y: ORIG.y, dir: 2, sit: sentada, moving: false }), reloj); } });
  L.sort((a, b) => a.y - b.y).forEach(o => o.d());
  gc.globalAlpha = .9; gc.fillStyle = gc.createPattern(O.paper, 'repeat'); gc.fillRect(0, 0, O.KIT.w, O.KIT.h); gc.globalAlpha = 1;
  gc.font = '9px Georgia'; gc.fillStyle = 'rgba(58,36,20,.8)'; gc.textAlign = 'center'; gc.fillText('foto del 3D', SITIO.x, SITIO.y + 14); if (O.LOOKS[aj.av]) gc.fillText('dibujo del juego', ORIG.x, ORIG.y + 14);
  // (la hoja: se vuelve a dibujar cuando cambia)
  if (hojaDibujada !== H.k) { hojaDibujada = H.k; dibujarHoja(H, aj); }
  requestAnimationFrame(cuadro); }
const PO = { walk: 0, blink: 0 };
function dibujarHoja(H, aj){
  const esc = Math.max(1, Math.min(3, Math.floor(900 / H.c.width) || 1)), lab = 74;
  hc.width = H.c.width * esc + lab; hc.height = H.c.height * esc; gh.imageSmoothingEnabled = !$('pixel').checked;
  gh.drawImage(H.c, lab, 0, H.c.width * esc, H.c.height * esc);
  gh.font = '12px Georgia'; gh.fillStyle = '#4a2e1c'; gh.textBaseline = 'middle';
  H.dirs.forEach((d, i) => gh.fillText(NOMBRE_DIR[d] || `${d * 45}°`, 6, (i + .5) * H.fh * esc));
  H.c.toBlob(b => { const kb = Math.round(b.size / 1024), n = H.n * H.dirs.length;
    $('hojaInfo').textContent = `— ${H.dirs.length} direcciones × ${H.n} cuadros = ${n} fotos de ${H.fw}×${H.fh} px; el PNG pesa ${kb} KB (vista ×${esc})`;
    $('info').textContent = `Esta pose: ${kb} KB. Las ${TE.length + 3} poses de la escena del té, para una persona: unos ${Math.round(kb * (TE.length + 3) / 10) * 10} KB.`; }, 'image/png'); }
$('bajar').onclick = () => { const aj = ajustes(); HOJA.c.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `fotos_${aj.av}_${aj.pose.replace(/^[gp]:/, '')}.png`; a.click(); }, 'image/png'); };
// (la dirección de la que hace la pose, en la cocina)
{ const l = document.createElement('label'); l.textContent = 'Hacia dónde mira, en la cocina'; const s = document.createElement('select'); s.id = 'dirCoc';
  for (const d of DIRS8) s.add(new Option(NOMBRE_DIR[d] || `${d * 45}°`, d)); s.value = '4'; $('cara').after(l, s); }
window.FOTOS = { ajustes, hoja: () => HOJA, reloj: () => reloj };
requestAnimationFrame(cuadro);

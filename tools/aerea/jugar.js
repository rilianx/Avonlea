/* PROBAR EN LA VISTA DEL JUEGO (playground): como tools/cuerpo/jugar.html, pero visto como el juego —afuera, el campo
   de Avonlea del juego original alrededor de Tejas Verdes (la casa, el granero, el corral, la huerta, la bomba); adentro,
   las piezas de piezas.js (la cocina original, el vestíbulo, el cuarto de estar)—, con las personas hechas de fotos del
   3D —el mismo esqueleto, los mismos avatares, las mismas posturas, acciones y gestos de las acciones del motor—,
   sacadas al momento con la cámara del juego y guardadas (cada pose, dirección y cuadro, una vez).
   - Caminar: tocar el suelo (va por el camino, rodeando lo que haya; dos toques seguidos: corre), o las flechas / WASD. Por la puerta
     de Tejas Verdes se entra a la cocina; por las puertas de adentro, a la pieza de al lado.
   - Encima de la barra de abajo, lo que se puede hacer ahí: con la vaca (ordeñar, acariciarla, darle heno), con el
     caballo y el carrito (engancharlo, subirse a manejar —y entonces tocar el suelo lleva el carrito—, que la otra suba
     al lado, bajarse, desengancharlo), con las gallinas (echarles maíz: los
     granos caen y se los comen), con Pelusa, en la huerta (flores), en la bomba (agua), con lo
     que hay en el suelo (recogerlo), con lo que se tiene en la mano (dejarlo, dárselo a la otra), con la otra (hablarle,
     pedirle perdón, perdonarla), y en cada pieza con sus muebles (sentarse a la mesa, tomar té, buscar la botella…).
   - Abajo, siempre: las posturas (sentarse en el suelo, agacharse, acostarse —con sus transiciones—), saltar, las
     acciones del 3D (saludar, sí, no, tocar, arreglar, empujar, conversar, bailar, caerse…; 🎞 las de Bandai Namco) y
     los gestos del motor; qué tiene en la mano.
   - La vaca, el caballo y el carrito son también los del 3D (dibujo.js), vistos con la misma cámara.
   - Arriba: quién (Ana, Diana…; las que entran se quedan), 🔁 cambiar a la otra, 🎨 el dibujo del juego en vez de lo
     del 3D (para comparar), ⚙ la cámara, la nitidez, el acercamiento y la estación. */
'use strict';
const E = Esqueleto, D = Dibujo, A = Avatares, GE = Gestos, MOV = Movimientos;
const $ = id => document.getElementById(id);
const VEL = 52, CORRE = 96, LEJOS_CORRE = 230;   // (px por segundo: caminando, corriendo —si va lejos—)

// ---------------------------------------------------------------- afuera (el mapa del juego original) y los sitios
const { GG, BARN } = O, PUMP = O.PUMP_(), PUERTA_GG = Afuera.PUERTA;   // (afuera.js: el mapa, y por dónde se camina)
PIEZAS.afuera = { nombre: 'afuera', afuera: true, puertas: { cocina: { en: PUERTA_GG, fuera: [GG.x, GG.y - 6] }, escalera: { en: PUERTA_GG, fuera: [GG.x, GG.y - 6] } }, sitios: {}, obst: [], cosas: () => [] };
// (qué se hace en cada pieza: [botón, gesto, junto a qué]; solo los gestos que existen)
const QUE = {
  cocina: [['🪑 sentarse a la mesa', 'p:sentada', 'mesa'], ['☕ tomar té', 'beber', 'mesa'], ['🍷 tomar cordial', 'tomar_cordial', 'mesa'], ['🥛 tomar un sorbo', 'un_sorbo', 'mesa'], ['🥣 comer', 'comer', 'mesa'], ['🥴 marearse a la mesa', 'marearse_sentada', 'mesa'], ['😭 llorar a la mesa', 'llorar_a_la_mesa', 'mesa'],
    ['🥛 sacar un vaso de la alacena', 'sacar_de_la_alacena', 'alacena'], ['🍷 servir un vaso', 'servir', 'mesa'], ['🫖 servir el té', 'servir_te', 'mesa'], ['🔥 avivar la estufa', 'avivar', 'estufa'], ['🥄 revolver la olla', 'revolver', 'estufa'], ['🧽 lavar la loza', 'fregar', 'fregadero'],
    ['🛋 sentarse en el sofá', 'p:sentada', 'sofa'], ['😵 mareada en el sofá', 'mareada_en_el_sofa', 'sofa'], ['🚪 mirar desde la puerta', 'mirar_desde_la_puerta', 'puerta'], ['🧹 barrer', 'barrer', null]],
  escalera: [['🚪 abrir la puerta', 'abrir_la_puerta', 'puerta'], ['🚪 cerrar la puerta', 'cerrar_la_puerta', 'puerta'], ['🚪 esperar en la puerta', 'esperar_nerviosa', 'puerta']],
  cuarto_de_estar: [['🍾 buscar la botella en el armario', 'buscar_la_botella', 'armario'], ['🪟 esperar junto a la ventana', 'esperar_nerviosa', 'ventana'], ['🪑 sentarse a la mesita', 'p:sentada', 'mesa'], ['🍷 tomar cordial', 'tomar_cordial', 'mesa'], ['🥛 tomar un sorbo', 'un_sorbo', 'mesa'], ['☕ tomar té', 'beber', 'mesa'],
    ['🛋 sentarse en el sofá', 'p:sentada', 'sofa'], ['📖 leer en el sofá', 'leer', 'sofa'], ['🧵 coser en el sofá', 'coser', 'sofa']],
  sala: [['🛋 sentarse en el sofá', 'p:sentada', 'sofa'], ['📖 leer en el sofá', 'leer', 'sofa'], ['🪟 mirar por la ventana', 'esperar_nerviosa', 'ventana']],
  despensa: [['🫙 buscar en las repisas', 'buscar_en_las_repisas', 'repisas']],
  pasillo: [['🪟 mirar por la ventana', 'esperar_nerviosa', 'ventana']],
  cuarto_de_costura: [['🧵 coser a la mesa', 'coser', 'mesa'], ['🪑 sentarse a la mesa', 'p:sentada', 'mesa']],
  pieza: [['🪞 arreglarse frente al espejo', 'arreglarse', 'espejo']],
};
for (const k of ['pieza', 'pieza_matthew', 'pieza_marilla', 'cuarto_de_huespedes', 'cuarto_de_la_cocina']) (QUE[k] ||= []).unshift(['🛏 acostarse en la cama', 'p:acostada', 'cama'], ['🛏 sentarse en la cama', 'p:sentada', 'cama'], ['🪟 mirar por la ventana', 'esperar_nerviosa', 'ventana']);
// (abajo, siempre: las posturas, las acciones del 3D —movimientos.js; 🎞 las de Bandai Namco— y los gestos del motor)
const POSTURAS_B = [['🌿 sentarse en el suelo', 'sentada_suelo'], ['⬇ agacharse', 'agachada'], ['🛏 acostarse', 'acostada'], ['🐛 echarse de guata', 'boca_abajo']], NINAS = new Set(['ana', 'diana']);
const ACC = [['👋 saludar', 'saludar'], ['🙂 sí', 'decir que sí'], ['🙅 no', 'decir que no'], ['👍', 'pulgar arriba'], ['✋ tocar', 'tocar algo'], ['🔧 arreglar', 'arreglar de rodillas'], ['📦 empujar', 'empujar'], ['💬 conversar', 'conversar'], ['💃 bailar', 'bailar'], ['💫 caerse', 'caerse'], ['🤾 lanzar', 'lanzar']];
const ACC_BN = [['🙇 reverencia', 'reverencia'], ['👋 adiós', 'despedirse'], ['🙌 adiós (dos manos)', 'adiós con las dos manos'], ['👉 por ahí', 'indicar el camino'], ['📣 llamar', 'llamar'], ['🙋 ¡yo!', 'responder'], ['🖐 hola', 'saludar con la mano'], ['🎉 ¡hurra!', '¡hurra!']];
const MOTOR = [['🗣 hablar', 'hablar'], ['🙂 asentir', 'asentir'], ['🙅 negar', 'negar'], ['🍎 recoger', 'recoger'], ['📖 leer', 'leer'], ['📖 leer de pie', 'leer_de_pie'], ['🥣 comer', 'comer'], ['☕ tomar té', 'beber'], ['🧵 coser', 'coser'], ['🧹 barrer', 'barrer'], ['🥴 marearse', 'marearse'], ['😟 preocupada', 'acudir_preocupada'], ['😬 esperar nerviosa', 'esperar_nerviosa'], ['💭 soñar despierta', 'soñar']];
const DE_A_DOS = new Set(['entregar', 'recibir', 'hablar', 'escuchar', 'pedir_perdon', 'perdonar', 'asentir', 'negar']);   // (van a la par de otra persona: sin desparejos)
const PAR = { entregar: 'recibir', recibir: 'entregar', hablar: 'escuchar', pedir_perdon: 'perdonar', perdonar: 'pedir_perdon' };
const existe = g => g.startsWith('p:') || !!GE.GESTOS[g];
const NOMBRE_COSA = { botella: 'la botella', vaso: 'el vaso', taza: 'la taza', tetera: 'la tetera', libro: 'el libro', flores: 'las flores', balde: 'el balde' };

// ---------------------------------------------------------------- las personas
const QUIENES = Object.keys(A);
function nueva(q, pz, x, y){ return { q, av: A[q], pieza: pz, x, y, ang: 180, fase: 0, mov: false, corre: false, cola: [], luego: null, post: null, sentadaEn: null, trans: null, tcola: [], g: null, clip: null, mano: null, utiles: [], carga: [], salto: null, carro: null, p: { look: q, x, y, dir: 2, walk: 0, moving: false, sit: false, blink: 0 } }; }
const GENTE = [nueva('ana', 'afuera', GG.x - 64, GG.y + 64), nueva('diana', 'afuera', GG.x - 14, GG.y + 70)].filter(P => P.av);
let YO = GENTE[0]; GENTE[1].ang = 270;
{ const q = new URLSearchParams(location.search).get('quien'); if (A[q] && !GENTE.some(P => P.q === q)) GENTE.push(nueva(q, 'afuera', GG.x - 40, GG.y + 92)); YO = GENTE.find(P => P.q === q) || YO; }   // (?quien=ventolina: se juega con ella)
// (la otra: quien esté más cerca, despierta; o la que se tocó —P.elige—)
const distA = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), duerme = P => P.g?.nombre === 'dormir' || (P.post === 'acostada' && P.vive);
const otraDe = P => GENTE.filter(o => o !== P && o.pieza === P.pieza && !o.lejos && distA(o, P) < 130 && o.carro == null && !duerme(o)).sort((a, b) => distA(a, P) - distA(b, P))[0];
// (lo que agrega vivos.js: Marilla y Matthew con su vida, y el menú al tocar algo)
const GANCHO = { foco: () => YO, cuadro(){}, tocar: () => false, opciones(){}, manual(){}, quien(){}, cosas(){}, conUtiles: (P, ge, f) => f() };
Object.assign(ESTADO_PIEZAS, { alto: () => ALTO, escala: () => escalaBase() });
// (lo que el gesto de alguien le hace a un mueble de la pieza —abrir la estufa o el armario—, y el plato de quien come)
const cuadroGesto = P => { const C = P.g?.C; if (!C) return null; const n = C.cuadros.length, j = Math.floor(P.g.t * C.fps); return C.cuadros[C.repite ? j % n : Math.min(n - 1, j)]; };
ESTADO_PIEZAS.gesto = (pz, m) => { if (m.cosa !== 'estufa' && !m.puertas && m.cosa !== 'banquito' && m.cosa !== 'perchero') return null;
  for (const P of GENTE) if (P.pieza === pz) { const c = cambioDeGesto(cuadroGesto(P)?.objetos, m); if (c) return c; }
  return null; };
/* EL SOMBRERO: puesto, o en un perchero ('pieza', 'cocina'); lo sabe el lógico, y solo cambia cuando Ana se lo pone o se lo saca */
function elSombrero(P, pon){ const V = window.VIVO; if (!V || P.q !== 'ana') return P.pieza === 'afuera' ? 'puesto' : 'guardado'; if (pon && V.sombrero('ana') !== pon) V.sombrero('ana', pon); return V.sombrero('ana'); }
ESTADO_PIEZAS.sombrero = () => window.VIVO?.sombrero('ana');
// (hasta el perchero de esta pieza, y ahí se lo saca o se lo pone; después, f)
const conSombrero2 = (P, nombre, f) => hacer(P, nombre, 'perchero', { fin: f });
ESTADO_PIEZAS.platos = (pz, m) => GENTE.filter(P => P.pieza === pz && P.sentadaEn && P.g && cuadroGesto(P)?.objetos?.some(o => o.cosa === 'mesa' && o.plato)).map(P => { const dx = P.sentadaEn.x - m.x, lado = Math.abs(dx) > m.ma; return lado ? [Math.sign(dx) * (m.ma - 6), 0, m.alto + .2] : [dx, m.mb - 5, m.alto + .2]; });
ESTADO_PIEZAS.cosa = (c, k, x, y) => cosaSuelo(c, k, x, y);
// (lo que se dejó en la mesa: delante de quien lo dejó)
ESTADO_PIEZAS.cosas = ((antes) => (pz, m) => m.come ? (ESTADO_PIEZAS.mesa[pz] || []).map(c => [...c.p, c.k]) : antes(pz, m))(ESTADO_PIEZAS.cosas);
function delante(P, pz){
  const m = PIEZAS[pz].muebles.find(m => m.come) || { x: P.x, y: P.y, ma: 20, mb: 10 }, e = escalaBase(), a = P.ang * Math.PI / 180, lim = (v, l) => Math.max(-l + 3, Math.min(l - 3, v));
  const b = lim((m.y - P.y) / (e * PLANO_) + 14 * Math.cos(a), m.mb), otras = ESTADO_PIEZAS.mesa[pz] || []; let x = lim((P.x - m.x) / e + 14 * Math.sin(a) + 3.5 * Math.cos(a), m.ma);
  for (let i = 0; i < 8 && otras.some(c => Math.hypot(c.p[0] - x, c.p[1] - b) < 4.8); i++) x = lim(x + (i % 2 ? -1 : 1) * 5 * (i + 1), m.ma); return [x, b]; }
ESTADO_PIEZAS.botellaFuera = () => GENTE.some(o => o.mano === 'botella') || Object.values(ESTADO_PIEZAS.mesa).some(l => l.some(c => c.k === 'botella')) || SUELO.some(s => s.k === 'botella');   // (la botella del armario: hasta que alguien la saca)
const angDir = d => [0, 90, 180, 270][d] ?? 180;
const angA = (a, b) => (Math.atan2(b.x - a.x, -(b.y - a.y)) * 180 / Math.PI + 360) % 360;
// (la dirección del 3D para un ángulo de pantalla —según hacia qué lado gira el esqueleto—, y la del dibujo del juego)
const dirJuego = ang => ((Math.round(ang / 90) % 4) + 4) % 4;

// ---------------------------------------------------------------- los animales, el carrito y lo que hay en el suelo
const rnd = (a, b) => a + Math.random() * (b - a), CORRAL = O.AREAS.corral;
const VACA = { x: CORRAL.x + CORRAL.w / 2, y: CORRAL.y + CORRAL.h / 2 + 10, dir: 1, ang: 90, paso: 0, anda: 0, plan: [], walk: 0, moving: false, munch: 0, ph: 0, tx: 0, ty: 0, espera: 2, quieta: 0, area: { x: CORRAL.x + 22, y: CORRAL.y + 26, w: CORRAL.w - 44, h: CORRAL.h - 40 } };
const PATIO = { x: BARN.x + 70, y: BARN.y + 96, w: 150, h: 70 };   // (delante del granero: el carrito, el caballo suelto, las gallinas)
const CARRO = { x: BARN.x + 96, y: BARN.y + 128, c8: 2, ang: 90, v: 0, varas: 0, rueda: 0, walk: 0, moving: false, enganchado: false, meta: null, ruta: null };
const CABALLO = { x: BARN.x + 196, y: BARN.y + 150, dir: 3, ang: 270, paso: 0, anda: 0, plan: [], walk: 0, moving: false, munch: 0, coat: '#7a4a2a', tx: 0, ty: 0, espera: 3, quieta: 0, area: { x: BARN.x + 170, y: BARN.y + 120, w: 90, h: 60 }, alLlegar: null };
const GALLINAS = Array.from({ length: 6 }, (_, k) => ({ x: BARN.x + 40 + k * 26, y: BARN.y + 178 + (k % 2) * 16, dir: k % 2 ? 1 : 3, walk: 0, moving: false, ph: rnd(0, 6), tx: 0, ty: 0, espera: rnd(0, 3), quieta: 0, rooster: k === 0, white: k % 3 === 1, area: { x: BARN.x + 20, y: BARN.y + 170, w: 180, h: 50 } }));
const GATA = { x: GG.x - 100, y: GG.y + 46, dir: 1, walk: 0, moving: false, ph: 0, c: '#e09a4c', tx: 0, ty: 0, espera: 4, quieta: 0, area: { x: GG.x - 160, y: GG.y + 30, w: 120, h: 60 } };
const SUELO = [{ k: 'libro', pieza: 'afuera', x: GG.x + 92, y: GG.y + 150 }];
function vagar(a, dt, vel){   // (los animales: de a ratos van a otro punto de su lugar, despacio; si alguien los atiende, quietos)
  a.ph += dt;
  if (a.quieta > 0) { a.quieta -= dt; a.moving = false; return; }
  if (!a.moving) { a.espera -= dt; a.munch = (Math.sin(a.ph * .9) + 1) / 2; if (a.espera <= 0) { a.tx = rnd(a.area.x, a.area.x + a.area.w); a.ty = rnd(a.area.y, a.area.y + a.area.h); a.moving = true; } return; }
  const dx = a.tx - a.x, dy = a.ty - a.y, d = Math.hypot(dx, dy), v = vel * dt; a.dir = dx < 0 ? 3 : 1; a.walk = (a.walk + dt * vel / 18) % 1;
  if (d <= v) { a.moving = false; a.espera = rnd(2, 7); } else { a.x += dx / d * v; a.y += dy / d * v; } }
// (la vaca y el caballo: caminan hacia donde miran, doblando de a poco, sin pasar por encima de nadie; plan: lo que se le
// pide al caballo —ir, girar en el lugar, retroceder—)
function andaBicho(a, h, dt, vel){
  a.ph += dt; let v = 0, an = 0; const k = escalaBase(), st = a.plan[0];
  const hacia = (x, y, rapido) => { const dx = x - a.x, dy = y - a.y, d = Math.hypot(dx, dy), q = (Math.atan2(dx, -dy) / RADg + 360) % 360; if (d < 1.2) return true;
    const err = difA(q, a.ang); a.ang = giroA(a.ang, q, 100 * dt); v = err > 50 ? 0 : Math.min(rapido, d * 3); an = v ? 1 : .55; if (!v) a.paso += dt * .6;
    const nx = a.x + dx / d * Math.min(d, v * dt), ny = a.y + dy / d * Math.min(d, v * dt);
    if (!st && GENTE.some(P => P.pieza === 'afuera' && P.carro == null && pisa({ ...a, x: nx, y: ny }, h, P.x, P.y) && !pisa(a, h, P.x, P.y))) { v = an = 0; return true; }
    a.x = nx; a.y = ny; return false; };
  if (st) { a.moving = true;
    if (st.t === 'ir') { if (hacia(...st.p, 30)) a.plan.shift(); }
    else if (st.t === 'girar') { a.ang = giroA(a.ang, st.ang, 80 * dt); an = .55; a.paso += dt * .6; if (difA(a.ang, st.ang) < .5) a.plan.shift(); }
    else { const dx = st.p[0] - a.x, dy = st.p[1] - a.y, d = Math.hypot(dx, dy), p = Math.min(d, 20 * dt); an = .8; a.paso -= p / k / 14; if (d < .6) { [a.x, a.y] = st.p; a.plan.shift(); } else { a.x += dx / d * p; a.y += dy / d * p; } }
    if (!a.plan.length) { a.moving = false; const f = a.alLlegar; a.alLlegar = null; if (f) f(); } }
  else if (a.quieta > 0) { a.quieta -= dt; a.moving = false; }
  else if (!a.moving) { a.espera -= dt; a.munch = (Math.sin(a.ph * .9) + 1) / 2; if (a.espera <= 0) { a.tx = rnd(a.area.x, a.area.x + a.area.w); a.ty = rnd(a.area.y, a.area.y + a.area.h); a.moving = true; } }
  else if (hacia(a.tx, a.ty, vel)) { a.moving = false; a.espera = rnd(2, 7); }
  if (v) a.paso += Math.min(v / k / 17, 1.9) * dt;
  a.anda += (an - a.anda) * Math.min(1, dt * 5); a.paso = (a.paso % 1 + 1) % 1; a.walk = a.paso; a.dir = a.ang > 180 ? 3 : 1; }
// (la vaca, el caballo y el carrito, en 3D: cada uno tiene su marco —a: hacia adelante, b: hacia su izquierda, z: arriba,
// en las medidas del 3D—; de ahí a los puntos del mapa como los ve la cámara, y de vuelta)
const RADg = Math.PI / 180, giroA = (g, quiere, max) => { const d = ((quiere - g + 540) % 360) - 180; return (g + Math.max(-max, Math.min(max, d)) + 360) % 360; };
const difA = (a, b) => Math.abs(((a - b + 540) % 360) - 180), suave = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
const rotar = (ang, a, b) => { const g = (90 - ang) * RADg; return [a * Math.cos(g) - b * Math.sin(g), a * Math.sin(g) + b * Math.cos(g)]; };
const puntoDe = (m, a, b, z = 0) => { const [u, v] = rotar(m.ang, a, b), k = escalaBase(); return [m.x + u * k, m.y - v * k * Math.sin(ALTO * RADg) - z * k * Math.cos(ALTO * RADg)]; };
const marcoDe = (m, x, y) => { const k = escalaBase(), u = (x - m.x) / k, v = -(y - m.y) / (k * Math.sin(ALTO * RADg)), g = (90 - m.ang) * RADg; return [u * Math.cos(g) + v * Math.sin(g), -u * Math.sin(g) + v * Math.cos(g)]; };
// (lo que ocupan en el suelo —[de, hasta, a cada lado], con el ancho de quien camina—)
const HUELLA = { vaca: [-35, 48, 15], caballo: [-34, 34, 12], carro: [-18, 16, 23], tirando: [-18, 76, 12] };
const pisa = (m, h, x, y) => { const [a, b] = marcoDe(m, x, y); return a > h[0] && a < h[1] && Math.abs(b) < h[2]; };
const ENGANCHE = 40;   // (dónde va el caballo enganchado: en el marco del carrito)
const enganche = () => puntoDe(CARRO, ENGANCHE, 0);
const asiento = k => O.cartSeat(CARRO.x, CARRO.y, CARRO.c8, k);   // (solo para el dibujo del juego)
const ASIENTO_A = -3.5, AFUERA = D.CARRO.ruedas + 10.5, ladoDe = k => k ? -1 : 1;
const subida = k => { for (const l of [ladoDe(k), -ladoDe(k)]) { const p = puntoDe(CARRO, ASIENTO_A, l * AFUERA); if (libreA(p[0], p[1])) return p; } return puntoDe(CARRO, -34, 0); };
const quienVaEn = k => GENTE.find(P => P.carro === k);

// ---------------------------------------------------------------- por dónde se camina
const dentroDe = (b, x, y, m = 5) => x > b.x0 - m && x < b.x1 + m && y > b.y0 - m && y < b.y1 + m;
// (afuera, como en el juego —blockedOut: el agua, las casas, las cercas, los troncos, la bomba—, y además el carrito y los animales grandes)
const enAgua = (x, y, m = 0) => !!GANCHO.agua?.(x, y, m), bloqueadoMapa = (x, y) => Afuera.bloqueado(x, y) || enAgua(x, y);   // (y el arroyo chico de más abajo: diversiones2d.js)
function libreA(x, y, sinCarro){
  if (bloqueadoMapa(x, y)) return false;
  if (!sinCarro && (pisa(CARRO, HUELLA.carro, x, y) || (CARRO.enganchado && pisa(CARRO, HUELLA.tirando, x, y)))) return false;
  if (!CARRO.enganchado && pisa(CABALLO, HUELLA.caballo, x, y)) return false;
  return !pisa(VACA, HUELLA.vaca, x, y); }
const libre = (pz, x, y) => pz === 'afuera' ? libreA(x, y) : x > 8 && x < PIEZAS[pz].w - 8 && y > MURO + 6 && y < PIEZAS[pz].h - 6 && !PIEZAS[pz].obst.some(b => dentroDe(b, x, y));
const ve = (pz, a, b, lib = (x, y) => libre(pz, x, y)) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4); for (let k = 1; k < n; k++) if (!lib(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n)) return false; return true; };
// (afuera, el camino: A* en una grilla —de 8 px, o 16 si es lejos— alrededor de las dos puntas; luego, recto donde se ve)
const caminoAfuera = (a, z, lib = libreA) => Afuera.camino(a, z, lib);

// ---------------------------------------------------------------- caminar, y las posturas con sus transiciones
const SALIR = { sentada: ['levantarse'], agachada: ['enderezarse'], sentada_suelo: ['pararse_del_suelo'], acostada: ['incorporarse', 'pararse_del_suelo'], apoyada: ['pararse_apoyada'], boca_abajo: ['pararse_de_guata'] };
const ENTRAR = { sentada: ['sentarse'], agachada: ['agacharse'], sentada_suelo: ['sentarse_en_el_suelo'], acostada: ['sentarse_en_el_suelo', 'acostarse'], apoyada: ['sentarse_apoyada'], boca_abajo: ['echarse_de_guata'] };
// (lo último que hizo, para el contexto de lo que conversan; hablar no cuenta)
function anotar(P, n){ if (!/^(hablar|escuchar)$/.test(n)) P.hizo = { n, t: reloj }; }
function cortar(P){
  if (CABALLO.guia?.P === P) { CABALLO.guia = null; CABALLO.plan = []; CABALLO.alLlegar = null; CABALLO.moving = false; CABALLO.quieta = 3; }   // (lo venía llevando: lo suelta)   // (deja lo que estaba haciendo —el gesto, la acción; y la otra, su parte—; la postura queda)
  if (P.g || P.clip) anotar(P, P.clip?.nombre || P.g.nombre);
  if (P.g?.alCortar) P.g.alCortar(P.g.t); const Q = P.g?.par; if (Q && Q.g?.nombre === PAR[P.g.nombre]) Q.g = null; P.g = null; P.clip = null; }
function terminarTrans(P){   // (la transición de ahora, de una vez hasta el final)
  if (!P.trans) return; P.tcola = []; P.trans.t = 1e9; const f = P.tfin; P.tfin = null; transAvanza(P, 0); return f; }
function ponerPostura(P, post, luego){
  if (ayudando(P)) return;
  terminarTrans(P);
  cortar(P);
  const de = P.post, cola = de ? SALIR[de].slice() : [];
  if (post && post !== de) cola.push(...ENTRAR[post]); else if (post === de) cola.length = 0;
  if (!cola.length) { if (luego) luego(); return; }
  P.tcola = cola; P.tdest = post || null; P.tfin = luego || null; P.post = null; P.trans = { n: P.tcola.shift(), t: 0, de }; P.cola = []; P.mov = false; }
function transAvanza(P, dt){
  const T = P.trans; if (!T) return; T.t += dt;
  if (T.t < E.TRANSICIONES[T.n].dur) return;
  if (P.tcola.length) { P.trans = { n: P.tcola.shift(), t: 0, de: T.de }; return; }
  P.trans = null; P.post = P.tdest;
  if (!P.post && P.sentadaEn) { const s = P.sentadaEn; P.sentadaEn = null; const pz = P.pieza; for (const dy of [16, -16, 24]) if (libre(pz, s.x, s.y + dy)) { P.y = s.y + dy; break; } }
  const f = P.tfin; P.tfin = null;
  if (T.de === 'acostada' && !P.post && P === YO && !P.vive && elSombrero(P) === P.pieza && PIEZAS[P.pieza].sitios.perchero) return conSombrero2(P, 'ponerse_el_sombrero', f);   // (recién levantada, se lo pone; después, lo que iba a hacer)
  if (f) f(); }
// (P.apura: corre o no, según cómo se tocó el suelo —una vez, camina; dos, corre—; si lo manda un botón, corre si va lejos)
// (ir a un punto: de pie primero; si va en el carrito, bajarse; por el camino; al llegar, «luego»)
function ir(P, x, y, luego = null){
  if (ayudando(P)) return;
  if (P.carro != null) return bajarse(P, () => ir(P, x, y, luego));
  if (P.post || P.trans) return ponerPostura(P, null, () => ir(P, x, y, luego));
  cortar(P); P.luego = luego; P.cola = [];
  const pts = caminoAfuera([P.x, P.y], [x, y], P.pieza !== 'afuera' ? (a, b) => libre(P.pieza, a, b) : (a, b) => libreA(a, b) && (!enAgua(a, b, 5) || Math.hypot(a - x, b - y) < 14 || Math.hypot(a - P.x, b - P.y) < 14));   // (el agua, con un poco de orilla: que no la pise al doblar)
  for (const w of pts) P.cola.push({ x: w[0], y: w[1] });
  let L = 0, a = [P.x, P.y]; for (const w of pts) { L += Math.hypot(w[0] - a[0], w[1] - a[1]); a = w; } P.corre = P.apura ?? L > LEJOS_CORRE;
  if (!P.cola.length && luego) { P.luego = null; luego(); } }
function irPuerta(P, a, luego){ const d = PIEZAS[P.pieza].puertas[a]; if (!d) return; ir(P, d.en[0], d.en[1], () => cruzar(P, a, luego)); }
// (la puerta de adelante: cuánto está abierta; quien entra o sale la deja abierta)
let PUERTA_AB = 0; ESTADO_PIEZAS.entrada = pz => pz === 'escalera' && PUERTA_AB ? { abierta: PUERTA_AB, persona: () => {} } : null;
function cruzar(P, a, luego){
  if (!PIEZAS[a]) return;
  if ((a === 'afuera' && P.pieza === 'escalera') || (a === 'escalera' && P.pieza === 'afuera')) PUERTA_AB = GE.ABRE.tope;
  const de = P.pieza, e = PIEZAS[a].puertas[de] || PIEZAS[a].puertas.cocina; P.pieza = a; P.x = e.en[0]; P.y = e.en[1]; P.cola = [];
  P.ang = a === 'afuera' ? 180 : P.ang;
  if (luego) luego(); }
// (recién mareada, o del brazo de otra —P.con: a quién lleva; Q.la: quién la lleva—: despacio, sin correr)
const DESPACIO = 18, mareadita = P => reloj < (P.mareo || 0) || P.con || P.la, mareada = P => mareadita(P) ? 'mareada' : !P.corre && P.manera || undefined;   // (P.manera: jugando, a saltitos, de puntillas…)
const desparejo = P => !P.con && !P.la && !P.ay && P.carro == null && !mareadita(P);   // (nadie es un reloj: tools/cuerpo/humano.js)
const vPaso = P => (desparejo(P) ? Humano.andar(P, reloj) : 1) * vJusta(P), vJusta = P => { if (VACA.guia?.P === P) return VACA.guia.va; const st = mareada(P); return st === 'mareada' ? DESPACIO : P.corre ? CORRE : st ? Math.max(16, Math.min(80, VEL * E.velocidad(P.av, 'caminar', st) / E.velocidad(P.av, 'caminar'))) : VEL; };
function soltarla(P){ const Q = P.con || null; if (Q) { P.con = null; Q.la = null; Q.mareo = reloj + 20; } if (P.la) soltarla(P.la); }
const alLadoDe = (P, l) => { const a = P.ang * Math.PI / 180, J = GE.DEL_MOTOR.JUNTAS * escalaBase(); return [P.x + l * Math.cos(a) * J, P.y + l * Math.sin(a) * J * Math.sin(ALTO * Math.PI / 180)]; };   // (l: 1 a su derecha, −1 a su izquierda)
function pegadas(){ for (const P of GENTE) { const Q = P.con; if (!Q) continue; if (Q.pieza !== P.pieza || P.g || P.clip || P.post || P.trans || P.carro != null || Q.g || Q.post || Q.trans || Q.cola.length) { soltarla(P); continue; } [Q.x, Q.y] = alLadoDe(P, 1); Q.ang = P.ang; Q.mov = P.mov; Q.fase = P.fase; } }
function llevarla(P, Q, luego){
  const va = () => { if (Q.post || Q.trans) return ponerPostura(Q, null, va); cortar(Q); Q.cola = []; const s = alLadoDe(Q, -1); ir(P, s[0], s[1], () => { P.ang = Q.ang; P.con = Q; Q.la = P; if (luego) luego(); opciones(); }); }; va(); }
/* (sentarla —GE.DEL_MOTOR.sentarla, como en la escena del té—: las dos a la vez. Q.ay, en la mareada: el asiento, quién la ayuda, cuándo empezó,
   desde dónde —a la derecha del asiento, adelante—. Mientras dura, no hacen otra cosa) */
const DURA_AY = 3.4, ayudando = P => { if (P.ay) return { V: P, O: P.ay.o, papel: 'sienta' }; const V = GENTE.find(v => v.ay?.o === P); return V ? { V, O: P, papel: 'ayuda' } : null; }, vaEn = V => Math.min(1, (reloj - V.ay.t0) / DURA_AY);
function acomodar(V){ if (!V.ay) return; const { s, o, desde, t0 } = V.ay, a = angDir(s.dir) * Math.PI / 180, e = escalaBase(), k = Math.sin(ALTO * Math.PI / 180), q = vaEn(V);
  for (const [P, papel, otra] of [[V, 'sienta', o], [o, 'ayuda', V]]) { const [x, y] = GE.DEL_MOTOR.sentarla(P.av, otra.av, papel, q, desde).en; P.x = s.x + (x * Math.cos(a) + y * Math.sin(a)) * e; P.y = s.y + (x * Math.sin(a) - y * Math.cos(a)) * e * k; P.ang = angDir(s.dir); P.mov = false; }
  if (reloj - t0 < DURA_AY) return; V.ay = null; V.x = s.x; V.y = s.y; V.post = 'sentada'; V.sentadaEn = s; V.mareo = reloj + 20; gesto(V, 'mareada_en_el_sofa'); o.ang = angA(o, V); gesto(o, 'acudir_preocupada'); opciones(); }
function sentarAyudada(V, o, s){ const a = angDir(s.dir) * Math.PI / 180, e = escalaBase(), u = (V.x - s.x) / e, v = (V.y - s.y) / (e * Math.sin(ALTO * Math.PI / 180)); soltarla(o); for (const P of [V, o]) { cortar(P); P.cola = []; P.luego = null; }
  V.ay = { s, o, t0: reloj, desde: [u * Math.cos(a) + v * Math.sin(a), u * Math.sin(a) - v * Math.cos(a)] }; }
// (hasta el sofá de la pieza, y ahí la sienta)
function llevarlaAlSofa(P, Q){ const s = PIEZAS[P.pieza].sitios.sofa(Q.q, true); if (P.con !== Q) return llevarla(P, Q, () => llevarlaAlSofa(P, Q));
  ir(P, s.desde[0], s.desde[1], () => sentarAyudada(Q, P, s)); }
function paso(P, dt){
  if (!P.cola.length) { P.mov = false; return; }
  const w = P.cola[0], dx = w.x - P.x, dy = w.y - P.y, d = Math.hypot(dx, dy), v = vPaso(P) * dt;
  P.mov = true; P.ang = (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360;
  if (d <= v) { P.x = w.x; P.y = w.y; P.cola.shift(); if (!P.cola.length) { P.mov = false; P.corre = false; const f = P.luego; P.luego = null; if (f) f(); } }
  else { P.x += dx / d * v; P.y += dy / d * v; }
  P.fase = (P.fase + (VACA.guia?.P === P ? .2 + VACA.guia.va / 75 : 1) * (desparejo(P) ? Humano.andar(P, reloj) : 1) * dt / E.marcha(P.av, P.corre && !mareada(P) ? 'correr' : 'caminar', mareada(P)).T + Humano.pasitos(P) * dt) % 1; }
// (las flechas: camina derecho, sin atravesar nada; en una puerta, pasa; en el carrito, lo lleva)
const teclas = new Set();
addEventListener('keydown', e => { const k = e.key.toLowerCase(); if (k === 'shift') teclas.add(k); if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(k)) { teclas.add(k); e.preventDefault(); } if (k === ' ') { saltar(YO); e.preventDefault(); } });
addEventListener('keyup', e => teclas.delete(e.key.toLowerCase()));
function flechas(dt){
  let dx = 0, dy = 0; for (const k of teclas) { if (k === 'arrowleft' || k === 'a') dx--; if (k === 'arrowright' || k === 'd') dx++; if (k === 'arrowup' || k === 'w') dy--; if (k === 'arrowdown' || k === 's') dy++; }
  if (!dx && !dy) return false;
  const P = YO, l = Math.hypot(dx, dy); if (ayudando(P)) return true;
  if (P.carro === 0) { const q = [CARRO.x + dx / l * 30, CARRO.y + dy / l * 30]; if (libreCarro(...q)) { CARRO.meta = q; CARRO.ruta = [q]; } return true; }
  if (P.carro != null) return false;
  if (P.post || P.trans) { if (!P.trans) ponerPostura(P, null); return true; }
  cortar(P); P.cola = []; P.luego = null;
  GANCHO.flecha?.(); const co = teclas.has('shift') && !mareadita(P); P.corre = co; const v = vPaso(P) * dt, nx = P.x + dx / l * v, ny = P.y + dy / l * v;
  P.ang = (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360; P.mov = true; P.corre = co; P.fase = (P.fase + dt / E.marcha(P.av, co ? 'correr' : 'caminar', mareada(P)).T) % 1;   // (con Mayús, corre)
  for (const [a, d] of Object.entries(PIEZAS[P.pieza].puertas)) if (Math.hypot(nx - d.en[0], ny - d.en[1]) < 12 && Math.hypot(nx - d.fuera[0], ny - d.fuera[1]) < Math.hypot(d.en[0] - d.fuera[0], d.en[1] - d.fuera[1]) + 2) { cruzar(P, P.pieza === 'afuera' ? 'cocina' : a); return true; }
  if (libre(P.pieza, nx, ny) || (P.pieza === 'afuera' ? !libreA(P.x, P.y) && !bloqueadoMapa(nx, ny) : !libre(P.pieza, P.x, P.y) && nx > 8 && nx < PIEZAS[P.pieza].w - 8 && ny > MURO + 6 && ny < PIEZAS[P.pieza].h - 6)) { P.x = nx; P.y = ny; } else if (libre(P.pieza, nx, P.y)) P.x = nx; else if (libre(P.pieza, P.x, ny)) P.y = ny;
  return true; }

// ---------------------------------------------------------------- hacer algo: gestos del motor, acciones del 3D, saltar
function sitioPara(P, junto, sentada, tendida){
  const f = PIEZAS[P.pieza].sitios[junto]; if (!f) return null;
  let s = f(P.q, sentada, tendida && 'acostada');
  // (la silla de la mesa: la suya —Ana, la de Ana—; si está ocupada, la otra)
  if (sentada && junto === 'mesa') { const ocupa = s2 => GENTE.some(o => o !== P && o.pieza === P.pieza && o.sentadaEn && Math.hypot(o.x - s2.x, o.y - s2.y) < 6); if (ocupa(s)) s = f(P.q === 'ana' ? 'diana' : 'ana', true); }
  if (!sentada && !tendida) { const ocupa = GENTE.some(o => o !== P && o.pieza === P.pieza && Math.hypot(o.x - s.x, o.y - s.y) < 14); if (ocupa) s = { ...s, x: s.x + 22 }; }
  return s; }
function gesto(P, nombre, op = {}){ anotar(P, nombre);   // (el gesto mismo, aquí y ahora: con quién, y qué pasa al terminar o al cortarlo)
  P.g = { nombre, C: GE.clip(P.av, nombre, op.con), t: 0, fin: op.fin, alCortar: op.alCortar, medio: op.medio, dur: op.dur, par: op.par, cosa: op.cosa, suelta: op.suelta }; P.clip = null; }
function hacer(P, nombre, junto, op = {}){
  if (ayudando(P)) return;
  const G = GE.GESTOS[nombre], sentada = nombre === 'p:sentada' || G?.postura === 'sentada';
  if (P.carro != null) return bajarse(P, () => hacer(P, nombre, junto, op));
  const empezar = () => { if (!nombre.startsWith('p:')) gesto(P, nombre, op); };
  if (nombre === 'p:acostada' && junto === 'cama' && elSombrero(P) === 'puesto' && PIEZAS[P.pieza].sitios.perchero) return conSombrero2(P, 'sacarse_el_sombrero', () => hacer(P, nombre, junto, op));   // (antes de acostarse, lo cuelga)
  if (nombre === 'buscar_la_botella' && P === YO && P.mano !== 'botella' && ESTADO_PIEZAS.botellaFuera()) { const s = sitioPara(P, 'armario'); return s && ir(P, s.x, s.y, () => { P.ang = angDir(s.dir); seFue2(P, 'botella', 'la botella'); }); }   // (no está en el armario: ¿dónde estará?)
  if (junto) {   // (con un mueble de la pieza: ir hasta él; sentada, sentarse —con su transición— y luego el gesto)
    const tendida = nombre === 'p:acostada', s = sitioPara(P, junto, sentada, tendida); if (!s) return;
    if (P.post === 'sentada' && P.sentadaEn && Math.hypot(P.sentadaEn.x - s.x, P.sentadaEn.y - s.y) < 4) { cortar(P); empezar(); return; }   // (ya está sentada ahí: solo cambia el gesto)
    const [dx, dy] = s.desde || [s.x, s.y + (sentada ? 12 : 0)];
    return ir(P, dx, dy, () => { if (tendida) { P.ang = angDir(s.dir); P.x = s.x; P.y = s.y; P.sentadaEn = s; return ponerPostura(P, 'acostada'); } P.ang = angDir(s.dir); if (sentada) { P.x = s.x; P.y = s.y; P.sentadaEn = s; ponerPostura(P, 'sentada', empezar); } else empezar(); }); }
  // (sin mueble: de pie —o sentada en un banquito, si el gesto lo trae—)
  if (P.post && !(P.post === 'sentada' && sentada) && P.post !== G?.postura) return ponerPostura(P, null, () => hacer(P, nombre, null, op));
  cortar(P); empezar(); }
/* (según dónde esté: si ya está sentada —en la silla, en el suelo—, así como está; lo que se hace sentada, en lo que haya en la pieza
   para sentarse —para comer, la mesa— y, si no hay nada libre, en el suelo; ver enPostura, en gestos.js) */
function hacerAqui(P, nombre){
  if (ayudando(P)) return; if (P.carro != null) return bajarse(P, () => hacerAqui(P, nombre));
  const S = PIEZAS[P.pieza].sitios, sienta = GE.SE_SIENTA.has(nombre), come = GE.CON_QUE[nombre] === 'mesa', hayMesa = !!S.mesa && !!S.mesa(P.q, true)?.desde, enLaMesa = P.sentadaEn && S.mesa && ['ana', 'diana'].some(q => { const s = S.mesa(q, true); return Math.hypot(s.x - P.sentadaEn.x, s.y - P.sentadaEn.y) < 4; });
  if (P.post && !(come && hayMesa && !enLaMesa)) { const v = come && enLaMesa ? nombre : GE.enPostura(nombre, P.post); if (v) return hacer(P, v); }
  if (!sienta) return hacer(P, nombre);
  const libreS = s => !GENTE.some(o => o !== P && o.pieza === P.pieza && o.sentadaEn && Math.hypot(o.x - s.x, o.y - s.y) < 10);
  const l = (come && hayMesa ? ['mesa'] : ['sofa', 'mesa', 'cama']).filter(j => S[j]).map(j => [j, sitioPara(P, j, true)]).filter(([, s]) => s && s.desde && libreS(s)).sort((a, b) => Math.hypot(a[1].x - P.x, a[1].y - P.y) - Math.hypot(b[1].x - P.x, b[1].y - P.y));
  if (l.length) return hacer(P, come && l[0][0] === 'mesa' ? nombre : GE.enPostura(nombre, 'sentada'), l[0][0]);
  // (sin nada en qué sentarse: afuera, si hay un árbol cerca, a su sombra, apoyada en el tronco; las niñas, si no, leen de guata; lo demás, en el suelo)
  const ap = GE.enPostura(nombre, 'apoyada'), t = ap && P.pieza === 'afuera' && O.trees.map(t => [Math.hypot(t.x - P.x, t.y - P.y), t]).filter(([d, t]) => d < 45 && libreA(...sombra(t))).sort((a, b) => a[0] - b[0])[0]; if (t) return apoyarse2(P, t[1], ap);
  const po = NINAS.has(P.q) && GE.enPostura(nombre, 'boca_abajo') ? 'boca_abajo' : 'sentada_suelo', v = GE.enPostura(nombre, po); if (po === 'boca_abajo') { const s = Math.sin(P.ang * Math.PI / 180) < 0 ? -1 : 1, cabe = s => [14, 26, 36].every(d => libre(P.pieza, P.x + s * d, P.y + d * .4)); P.ang = (cabe(s) || !cabe(-s) ? s : -s) < 0 ? 240 : 120; }   // (hacia el lado que esté despejado)
  ponerPostura(P, po, () => hacer(P, v)); }
// (apoyarse en un árbol: delante del tronco, de cara a quien mira)
const sombra = t => [t.x, t.y + 8 * t.s + 1.5];
function apoyarse2(P, t, gesto){ const [x, y] = sombra(t); ir(P, ...libreCerca('afuera', x, y), () => { P.x = x; P.y = y; P.ang = 180; ponerPostura(P, 'apoyada', () => { if (gesto) hacer(P, gesto); }); }); }
// (el libro: si quedó por ahí cerca, primero lo recoge)
function conLibro2(P, f){ const it = SUELO.find(s => s.k === 'libro' && s.pieza === P.pieza && Math.hypot(s.x - P.x, s.y - P.y) < 420); if (P.mano || !it) return f(); recogerDelSuelo(P, it, f); }
function accion(P, nombre, op = {}){   // (una acción del 3D —movimientos.js—: de pie)
  if (ayudando(P)) return;
  if (P.carro != null) return bajarse(P, () => accion(P, nombre, op));
  if (P.post || P.trans) return ponerPostura(P, null, () => accion(P, nombre, op));
  const M = MOV[nombre]; if (!M) return; cortar(P); anotar(P, nombre); P.cola = []; P.clip = { M, t: 0, nombre, fin: op.fin, medio: op.medio, S: op.fin ? null : GE.seguir(nombre, P.av, MOV) }; }   // (S: bailar, conversar… siguen hasta que haga otra cosa)
const BN_PARECIDO = { happy: 'childish', 'not-confident': 'old', proud: 'normal', tired: 'old' };
function accionBN(P, nombre){   // (las de Bandai Namco, en el estilo de quien las hace —o el más parecido, o el normal—)
  const AB = window.AccionesBN; if (!AB) return;
  let e = (E.estiloDe(P.av, 'caminar') || '').replace(/^bn_/, ''); e = [e, BN_PARECIDO[e], 'normal'].find(x => x && AB[nombre + '|' + x]); if (!e) return;
  const clave = nombre + ' 🎞 ' + e; MOV[clave] ||= { ...AB[nombre + '|' + e] }; accion(P, clave); }
// (saltar: por encima de lo que hace con los pies —si va caminando o corriendo, sigue su camino por el aire—)
function saltar(P){ if (ayudando(P) || P.post || P.trans || P.carro != null || P.salto || P.con || P.la || !MOV.saltar) return; if (P.g || P.clip) { if (P.orden?.tipo === 'hace' || P.enUtil) return; cortar(P); } anotar(P, 'saltar');
  if (!P.mov || mareada(P)) return void (P.salto = { t: 0 }); const m = P.corre ? 'correr' : 'caminar', f = Math.floor(P.fase * 8) % 8 / 8;   // (andando: el brinco, desde la foto en que va)
  const B = GE.DEL_MOTOR.brinco(P.av, x => E.andar(P.av, x, m), f, P.corre ? 1 : .6); P.salto = { t: 0, B, k: 'brinco' + m + f }; }
function avanzaHacer(P, dt){
  if (P.salto?.B) { P.salto.t += dt; if (P.salto.t >= P.salto.B.dur || P.trans || P.carro != null) { P.fase = P.salto.B.fase; P.salto = null; } }
  else if (P.salto) { P.salto.t += dt; if (P.salto.t >= MOV.saltar.cuadros.length / MOV.saltar.fps || P.trans || P.carro != null) P.salto = null; }
  if (P.g?.par && P.g.par.g?.nombre !== PAR[P.g.nombre] && P.g.C.repite) P.g = null;   // (la otra se puso a hacer otra cosa: no sigue hablando sola)
  if (GE.DEL_MOTOR.MAREA.has(P.g?.nombre)) P.mareo = reloj + 20;
  if (P.g?.charla && !P.mudo && !P.g.par?.mudo) { const h = P.g.charla.ahora(P.g.t); if (h.dice !== P.g.dice) { P.g.dice = h.dice; avisar(h.dice + '.'); } }
  { const G = P.g && !DE_A_DOS.has(P.g.nombre) && !P.g.S && !P.g.par ? P.g : null, que = !desparejo(P) || P.trans || P.salto || P.clip ? null : G ? (Humano.JUEGA.has(G.nombre) ? 'juega' : G.C.repite && G.t > 1 ? 'hace' : null) : P.mov && !P.g ? (P.corre ? 'corre' : 'anda') : null;
    const d = Humano.descuido(P, P.q, que, dt); if (d && P === YO) P.falla = d; }
  if (P.g?.nombre === 'rayuela' && !P.g.S) { P.g.S = Humano.rayuela(P.av, P.cancha ||= {}); P.g.en0 = [P.x, P.y, P.ang]; }
  if (P.g) { P.g.t += dt * (desparejo(P) && !DE_A_DOS.has(P.g.nombre) && !P.g.S && !P.g.par ? Humano.ritmo(P, P.g, P.g.t) : 1); if (P.g.S?.lugar) { const [a, l, gi] = P.g.S.lugar(P.g.t), [x0, y0, r0] = P.g.en0, c = r0 * Math.PI / 180, e = escalaBase(); P.x = x0 + (a * Math.sin(c) + l * Math.cos(c)) * e; P.y = y0 - (a * Math.cos(c) - l * Math.sin(c)) * e * Math.sin(ALTO * Math.PI / 180); P.ang = (r0 + gi + 720) % 360; } const C = P.g.C, ar = P.pieza === 'cuarto_de_estar' && GE.trasBuscar(P.g.nombre, P.g.t); const pu = P.pieza === 'escalera' ? GE.trasPuerta(P.g.nombre, P.g.t) : null; if (pu != null) PUERTA_AB = pu; if (ar) ESTADO_PIEZAS.armario = ar;   // (las puertas y el banquito quedan como los deja)
     if (P.g.medio && P.g.t >= P.g.medio[0] * C.cuadros.length / C.fps) { const f = P.g.medio[1]; P.g.medio = null; f(); }   // (a mitad del gesto: la cosa pasa de un lado al otro)
    if ((!C.repite && P.g.t >= C.cuadros.length / C.fps) || (P.g.dur && P.g.t >= P.g.dur)) { const f = P.g.fin; if (P.g.nombre === 'buscar_la_botella') P.mano = 'botella'; P.g = null; if (f) f(); } }
  { const s = P.g && /_el_sombrero$/.test(P.g.nombre) && PIEZAS[P.pieza]?.sitios.perchero && cuadroGesto(P)?.paja?.en; if (s) elSombrero(P, s === 'puesto' ? s : P.pieza); }
  if (P.g?.nombre === 'ordeñar') { GE.cuantaLeche(P, dt, reloj, window.VIVO, P.q); if (P.leche.k >= 1 && !P.leche.manda) { P.g.alCortar?.(P.g.t); P.g = null; } }   // (los dos baldes llenos: se termina)
  if (P.clip) { P.clip.t += dt * (desparejo(P) ? Humano.ritmo(P, P.clip, P.clip.t) : 1); const M = P.clip.M; if (P.clip.medio && P.clip.t >= P.clip.medio[0] * M.cuadros.length / M.fps) { const f = P.clip.medio[1]; P.clip.medio = null; f(); } if (P.clip.nombre === 'echar' && !P.clip.echado && P.clip.t > .72) { P.clip.echado = true; puñado(P); } if (!P.clip.S && P.clip.t >= M.cuadros.length / M.fps) { const f = P.clip.fin; P.clip = null; if (f) f(); } } }
// (con la otra: ir a su lado, mirarse, y cada una su parte —hablar / escuchar, entregar / recibir, pedir perdón / perdonar—)
function conQuien(av, av2){ const a = E.armar(av, E.POSTURAS.de_pie), b = E.armar(av2, E.POSTURAS.de_pie); return { lejos: 25, dz: b.pecho[2] - a.pecho[2], mira: Math.atan2(a.cabeza[2] - b.cabeza[2], 25) * 180 / Math.PI }; }
// (el contexto de lo que P le dice a Q: lo que hicieron hace poco, lo que llevan, y afuera, algún animal cerca que mostrar)
function contextoDe(P, Q){
  let lado = 0;
  if (P.pieza === 'afuera') { const c = [VACA, CABALLO, GATA, ...GALLINAS].filter(Boolean).map(a => [Math.hypot(a.x - P.x, a.y - P.y), a]).filter(q => q[0] < 150).sort((a, b) => a[0] - b[0])[0];
    if (c) { const s = Math.sin((angA(P, c[1]) - P.ang) * Math.PI / 180); lado = Math.abs(s) > .4 ? Math.sign(s) : 0; } }   // (de lado; si está justo adelante o atrás, no lo señala)
  return { lleva: P.mano, llevaOtra: Q.mano, lado }; }
function conOtra(P, nombre, fin, Q = otraDe(P), cosa){
  if (!Q || ayudando(P)) return;
  const lado = P.x < Q.x ? -1 : 1, cand = [[Q.x + lado * 24, Q.y], [Q.x - lado * 24, Q.y], [Q.x, Q.y + 18]].find(([x, y]) => libre(P.pieza, x, y)) || [P.x, P.y];
  const empezar = () => { if (Q.post || Q.trans) return ponerPostura(Q, null, empezar); cortar(Q); Q.cola = [];
    P.ang = angA(P, Q); Q.ang = angA(Q, P);
    gesto(P, nombre, { con: conQuien(P.av, Q.av), dur: nombre === 'hablar' ? 0 : 5, par: Q, cosa, medio: fin && [.55, () => fin(Q)], fin: () => { if (Q.g?.nombre === PAR[nombre]) Q.g = null; } }); if (PAR[nombre]) gesto(Q, PAR[nombre], { con: conQuien(Q.av, P.av), cosa });
    if (nombre === 'hablar') { const hace = X => X.hizo && reloj - X.hizo.t < 15 ? X.hizo.n : '', a = hace(P), b = hace(Q); P.hizo = Q.hizo = null;   // (de eso ya hablan ahora: la próxima vez, no)
      const Ch = GE.charla([P.av, Q.av], [conQuien(P.av, Q.av), conQuien(Q.av, P.av)], l => l ? { hizo: b, hizoOtra: a, ...contextoDe(Q, P) } : { hizo: a, hizoOtra: b, ...contextoDe(P, Q) }); P.g.S = Ch.lado(0); Q.g.S = Ch.lado(1); P.g.charla = Ch; } };   // (de qué manera se hablan, y cómo escucha la otra)
  ir(P, cand[0], cand[1], empezar); }
// (dejar en el suelo lo que tiene en la mano, recoger algo del suelo)
function dejar(P){ const k = P.mano; if (!k) return; hacer(P, 'dejar', null, { cosa: k, medio: [.5, () => { if (P.mano === k) { const a = P.ang * Math.PI / 180; SUELO.push({ k, pieza: P.pieza, x: P.x + Math.sin(a) * 11, y: P.y - Math.cos(a) * 6 + 1 }); P.mano = null; } }] }); }
function recogerDelSuelo(P, it, fin){ ir(P, it.x, it.y + 8, () => { P.ang = 0; hacer(P, 'recoger', null, { fin, cosa: it.k, medio: [.5, () => { const i = SUELO.indexOf(it); if (i >= 0 && !P.mano) { SUELO.splice(i, 1); P.mano = it.k; } }] }); }); }

// ---------------------------------------------------------------- afuera: la vaca, el caballo y el carrito, las gallinas, Pelusa
function junto(P, a, dx, dy, mira, luego){   // (ir al lado de un animal —que se quede quieto un rato— y mirarlo)
  a.quieta = 6; a.moving = false; let x = a.x + dx, y = a.y + dy; if (!libreA(x, y)) { x = a.x - dx; }
  ir(P, x, y, () => { P.ang = mira ?? angA(P, a); a.quieta = 4; luego(); }); }
// (al lado de un animal grande: en el punto [a, lado] de su marco, del lado en que ya está; y lo mira)
function alLado(P, m, a, b, luego){
  m.quieta = 25; m.moving = false; const l0 = Math.sign(marcoDe(m, P.x, P.y)[1]) || -1;
  const l = [l0, -l0].find(l => libreA(...puntoDe(m, a, l * b))) || l0, p = puntoDe(m, a, l * b);
  ir(P, p[0], p[1], () => { P.ang = (m.ang + (l > 0 ? 90 : -90) + 360) % 360; m.quieta = 5; luego(l); }); }
// (ordeñar: la vaca se pone de costado y ella en el banquito de este lado, donde dice el gesto; se dibujan juntas)
function ordeñar(P){
  const V = GE.clip(P.av, 'ordeñar').cuadros[0].objetos.find(o => o.cosa === 'vaca').en;
  VACA.plan = [{ t: 'girar', ang: 90 }]; VACA.quieta = 1e9; VACA.moving = false;
  VACA.alLlegar = () => { const p = puntoDe(VACA, -V[0], -V[1]); VACA.quieta = 1e9; ir(P, p[0], p[1], () => { P.ang = 0; VACA.quieta = 1e9;
    hacer(P, 'ordeñar', null, { alCortar: t => { VACA.quieta = 1; VACA.con = null; } }); VACA.con = P; }); }; }
function acariciar(P, a){ alLado(P, a, a === VACA ? 14 : 20, a === VACA ? 23 : 19, l => { a.caricia = { a: a === VACA ? 14 : 20, b: l * 23, t0: reloj }; accion(P, 'tocar algo', { fin: () => { a.caricia = null; a.quieta = 1; } }); }); }
function darHeno(P, a){ alLado(P, a, a === VACA ? 30 : 28, 24, () => { a.quieta = 1e9; a.munch = 1; a.come = true; hacer(P, 'dar_de_comer', null, { alCortar: () => { a.quieta = 3; a.come = false; } }); }); }
// (el caballo no va solo: ella lo toma del cabestro y lo lleva a su lado —delante del carrito, rodeándolo si está detrás—,
// lo da vuelta, lo hace retroceder entre las varas, y ahí lo ata, mientras las varas suben. Si se pone a otra cosa, lo suelta)
function engancharCaballo(P){
  alLado(P, CABALLO, 28, 17, lado => accion(P, 'tomar de la mesa', { fin: () => {
    avisar(`${P.av.nombre} lleva el caballo hasta el carrito…`); CABALLO.guia = { P, l: lado, v: 0 }; const [a, b] = marcoDe(CARRO, CABALLO.x, CABALLO.y), l = Math.sign(b) || 1;
    CABALLO.plan = [...(a < 30 ? [{ t: 'ir', p: puntoDe(CARRO, Math.min(a, -10), l * 48) }, { t: 'ir', p: puntoDe(CARRO, 50, l * 48) }] : []), { t: 'ir', p: puntoDe(CARRO, ENGANCHE + 42, 0) }, { t: 'girar', ang: CARRO.ang }, { t: 'atras', p: enganche() }];
    CABALLO.alLlegar = () => { CABALLO.ang = CARRO.ang; CABALLO.quieta = 15; CABALLO.guia = null; const de = l => puntoDe(CARRO, ENGANCHE + 8, l * 20), cerca = de(1)[1] >= de(-1)[1] ? 1 : -1, l = libreA(...de(cerca)) ? cerca : -cerca;   // (del lado que se ve, no detrás del caballo)
      ir(P, ...de(l), () => { P.ang = (CARRO.ang + (l > 0 ? 90 : -90) + 360) % 360; avisar('Lo ata a las varas…');
        accion(P, 'tocar algo', { fin: () => { CARRO.atando = null; CARRO.enganchado = true; CABALLO.quieta = 0; avisar('Enganchado.'); } }); CARRO.atando = P; }); }; } })); }
// (cada cuadro: quien lo lleva va junto a su cabeza; al andar mira hacia donde va, y al darlo vuelta o hacerlo retroceder, a él)
function guiar(dt){
  const G = CABALLO.guia; if (!G || dt <= 0) return; const P = G.P, [x, y] = puntoDe(CABALLO, 30, G.l * 17), dx = x - P.x, dy = y - P.y, d = Math.hypot(dx, dy), p = Math.min(d, CORRE * dt);
  if (d > .01) { P.x += dx / d * p; P.y += dy / d * p; } G.v += (p / dt - G.v) * Math.min(1, dt * 6);
  const mira = CABALLO.plan[0]?.t === 'ir' && G.v > 6 ? CABALLO.ang : (CABALLO.ang + (G.l > 0 ? 90 : -90) + 360) % 360; P.ang = giroA(P.ang, mira, 260 * dt);
  P.mov = G.v > 6; P.corre = false; if (P.mov) P.fase = (P.fase + dt / E.marcha(P.av, 'caminar').T * Math.max(.5, Math.min(1.5, G.v / VEL))) % 1; }
const guiaDe = P => [CABALLO, VACA].find(a => a.guia?.P === P), manoDeGuia = P => { const a = guiaDe(P); if (!a) return null; return Math.sin((angA(P, { x: a.x, y: a.y }) - P.ang) * RADg) >= 0 ? 1 : 0; };
function cabestro(c){   // (la cuerda: de su mano al bocado, un poco floja)
  const G = CABALLO.guia; if (!G || !G.mano) return; const P = G.P, k = escalaBase(), [mx, my, mz] = G.mano, B = D.CABALLO_BOCA;
  const a = [P.x + mx * k, P.y - my * k * Math.sin(ALTO * RADg) - mz * k * Math.cos(ALTO * RADg)], b = puntoDe(CABALLO, B[0], 0, B[2]), m = [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + 2];
  c.strokeStyle = '#4a2e1a'; c.lineWidth = 1; c.lineCap = 'round'; c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(...m, ...b); c.stroke(); }

// ---------------------------------------------------------------- el maíz: cada puñado son granos que vuelan, caen, y las gallinas se los comen
const GRANOS = [];
function puñado(P){ for (let i = 0; i < 16; i++) { const a = (P.ang + rnd(-38, 38)) * RADg, v = rnd(26, 62); GRANOS.push({ x: P.x + Math.sin(a) * 6, y: P.y - Math.cos(a) * 4, z: rnd(13, 17), vx: Math.sin(a) * v, vy: -Math.cos(a) * v * .6, vz: rnd(12, 42), t: 0, en: false }); } }
function maiz(dt){
  for (let i = GRANOS.length - 1; i >= 0; i--) { const q = GRANOS[i]; q.t += dt; if (q.t > 60) { GRANOS.splice(i, 1); continue; } if (q.en) continue;
    q.vz -= 170 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.z <= 0) { q.z = 0; if (q.vz < -30) { q.vz *= -.25; q.vx *= .3; q.vy *= .3; } else q.en = true; } }
  // (cada gallina va corriendo al grano libre que tiene más cerca, lo picotea y sigue con otro)
  for (const h of GALLINAS) { let q = h.grano; if (q && !GRANOS.includes(q)) q = h.grano = null;
    if (!q) { let m = 150; for (const o of GRANOS) if (o.en && !GALLINAS.some(z => z.grano === o)) { const d = Math.hypot(o.x - h.x, o.y - h.y); if (d < m) { m = d; q = o; } } if (!q) continue; h.grano = q; h.pica = 0; }
    h.quieta = 0; const l = Math.abs(q.x - h.x) > 1 ? Math.sign(q.x - h.x) : 1, tx = q.x - l * 6, ty = q.y + 1, d = Math.hypot(tx - h.x, ty - h.y);
    if (d > 2.5 && !h.pica) { const v = Math.min(d, 34 * dt); h.x += (tx - h.x) / d * v; h.y += (ty - h.y) / d * v; h.dir = tx < h.x - .5 ? 3 : tx > h.x + .5 ? 1 : h.dir; h.walk = (h.walk + dt * 2) % 1; h.moving = true; h.va = true; }
    else { h.moving = false; h.espera = 2; h.dir = l < 0 ? 3 : 1; h.pica += dt; h.ph = .1 * Math.PI + Math.sin(h.pica * 14) * .2; if (h.pica > .55) { GRANOS.splice(GRANOS.indexOf(q), 1); h.grano = null; h.pica = 0; } } } }
function dibujarGrano(c, q){ const y = q.y - q.z; if (q.z > 0) { c.fillStyle = 'rgba(30,40,20,.25)'; c.beginPath(); c.ellipse(q.x, q.y, 1, .5, 0, 0, 7); c.fill(); }
  c.fillStyle = '#7a4e12'; c.beginPath(); c.ellipse(q.x, y, 1.75, 1.4, 0, 0, 7); c.fill(); c.fillStyle = '#ffcf3a'; c.beginPath(); c.ellipse(q.x, y - .1, 1.25, .95, 0, 0, 7); c.fill(); }
function echarMaiz(P){
  const h = GALLINAS.reduce((a, b) => Math.hypot(a.x - P.x, a.y - P.y) < Math.hypot(b.x - P.x, b.y - P.y) ? a : b);
  ir(P, h.x, libreA(h.x, h.y - 34) ? h.y - 34 : h.y + 34, () =>   // (de frente, que se vea el puñado)
    { P.ang = angA(P, h); const uno = n => accion(P, 'echar', { fin: n > 1 ? () => uno(n - 1) : () => GANCHO.conUtiles(P, null, () => {}, true) }); uno(3);   // (y el balde, a su lugar)
    }); }
function desengancharCaballo(P){
  const l = Math.sign(marcoDe(CARRO, P.x, P.y)[1]) || -1, p = puntoDe(CARRO, ENGANCHE + 8, l * 20);
  ir(P, p[0], p[1], () => { P.ang = (CARRO.ang + (l > 0 ? 90 : -90) + 360) % 360; accion(P, 'tocar algo', { fin: () => {
    if (quienVaEn(0) || quienVaEn(1)) return; const h = enganche(), q = puntoDe(CARRO, ENGANCHE + 50, 0); CARRO.enganchado = false; Object.assign(CABALLO, { x: h[0], y: h[1], ang: CARRO.ang, espera: 3, quieta: 0, moving: false });
    CABALLO.plan = bloqueadoMapa(...q) ? [] : [{ t: 'ir', p: q }];
    CABALLO.area = { x: q[0] - 40, y: q[1] - 20, w: 80, h: 40 }; } }); }); }
// (subirse: un pie arriba, al piso del carrito, y a sentarse en el banco; bajarse, al revés. P.U: en qué va; todo en el
// marco del carrito, así que da lo mismo hacia dónde apunte)
function subirse(P, k){
  const s = subida(k); ir(P, s[0], s[1], () => { if (quienVaEn(k)) return; cortar(P); P.cola = []; P.carro = k;
    P.U = { fase: 'sube', t: 0, de: marcoDe(CARRO, P.x, P.y), r0: (P.ang - CARRO.ang + 450) % 360 }; }); }
function bajarse(P, luego){
  if (P.carro == null) return luego?.();
  if (P.carro === 0) { CARRO.meta = null; CARRO.ruta = null; }
  P.U.luego = luego || null; if (P.U.fase === 'sentada') { P.U.fase = 'para'; P.U.t = 0; } }
const SUBE = .9;
function enCarro(P, dt){   // (cada cuadro: pasa de una cosa a la otra)
  const U = P.U; U.t += dt;
  const dur = { sube: SUBE, sienta: E.TRANSICIONES.sentarse.dur, sentada: 1e9, para: E.TRANSICIONES.levantarse.dur, baja: SUBE }[U.fase]; if (U.fase === 'sentada' && U.luego !== undefined) { U.fase = 'para'; U.t = 0; return; }
  if (U.t < dur) return; U.t = 0;
  if (U.fase === 'sube') U.fase = 'sienta'; else if (U.fase === 'sienta') U.fase = 'sentada';
  else if (U.fase === 'para') { U.fase = 'baja'; U.a = marcoDe(CARRO, ...subida(P.carro)); }
  else { const p = puntoDe(CARRO, ...U.a), f = U.luego; P.ang = (CARRO.ang + (U.a[1] > 0 ? -90 : 90) + 360) % 360; P.x = p[0]; P.y = p[1]; P.carro = null; P.U = null; P.post = null; if (f) f(); } }
const traseroSentada = av => { const r = E.armar(av, { ...E.POSTURAS.sentada, ancla: 'cadera' }), t = r.esferas.find(e => e[2] === 'trasero'); return t[0][2] - t[1]; };
const ALTO_CARRO = new Map(), altoCarro = P => { if (!ALTO_CARRO.has(P.q)) ALTO_CARRO.set(P.q, D.CARRO.banco + .3 - traseroSentada(P.av)); return ALTO_CARRO.get(P.q); };
// (la pose de quien va en el carrito, dónde —a, b, y a qué altura— y hacia dónde mira —90: adelante—)
function poseCarro(P){
  const U = P.U, PISO = D.CARRO.piso, fin = altoCarro(P), as = [ASIENTO_A, ladoDe(P.carro) * D.CARRO.asientos[2]], T = E.TRANSICIONES;
  const de = (n, t) => { const s = E.transicion(P.av, n, Math.min(t, T[n].dur), { rumbo: 90, x: 0, y: 0 }); return s; }, tr = de('sentarse', 99), pie = [as[0] - tr.x, as[1] - tr.y];
  const paso = (k, p, q, r0, r1) => { const w = Math.sin(Math.PI * Math.min(1, k * 1.25)), m = E.mezclar(E.POSTURAS.de_pie, E.POSTURAS.sentada, w * .8), f = suave((k - .1) / .7);
    return { pose: { ...E.POSTURAS.de_pie, piernas: [m.piernas[0], E.POSTURAS.de_pie.piernas[1]], inclinar: 8 * w, brazos: [[20 + 30 * w, 14, 40], [10, 10, 20]] }, en: [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f], rumbo: giroA(r0, r1, 180 * suave((k - .3) / .7)) }; };
  if (U.fase === 'sube') { const k = U.t / SUBE; return { ...paso(k, U.de, pie, U.r0, 90), lift: PISO * suave((k - .15) / .5) }; }
  if (U.fase === 'sienta') { const s = de('sentarse', U.t); return { pose: s.pose, en: [pie[0] + s.x, pie[1] + s.y], rumbo: 90, lift: PISO + (fin - PISO) * suave(U.t / T.sentarse.dur) }; }
  if (U.fase === 'para') { const s = de('levantarse', U.t); return { pose: s.pose, en: [pie[0] + s.x, pie[1] + s.y], rumbo: 90, lift: fin + (PISO - fin) * suave(U.t / T.levantarse.dur) }; }
  if (U.fase === 'baja') { const k = U.t / SUBE; return { ...paso(k, pie, U.a, 90, U.a[1] > 0 ? 0 : 180), lift: PISO * (1 - suave((k - .3) / .5)) }; }
  const lift = fin + (CARRO.moving ? Math.abs(Math.sin(CARRO.rueda * 3 + as[1])) * .5 : 0);
  if (P.carro === 0) { const f = E.cuadroEn(MOV['llevar las riendas'], reloj, true); return { pose: { ...E.POSTURAS.sentada, ancla: 'cadera', brazos: f.brazos, cabeza: [f.cabeza?.[0] || 0, (f.cabeza?.[1] || 0) - 4], manos: ['puño', 'puño'] }, en: as, rumbo: 90, lift, riendas: true }; }
  return { pose: { ...E.POSTURAS.sentada, ancla: 'cadera', cabeza: [Math.sin(reloj * .4 + 1) * 18, -2] }, en: as, rumbo: 90, lift }; }
// (por dónde pasa el carrito: más ancho que una persona —el cajón, las ruedas—)
const libreCarro = (x, y) => !bloqueadoMapa(x, y) && !bloqueadoMapa(x - 16, y) && !bloqueadoMapa(x + 16, y) && !bloqueadoMapa(x, y - 10) && !bloqueadoMapa(x, y + 10) && Math.hypot(x - VACA.x, (y - VACA.y) * 2) > 30;
function llevarCarro(x, y){ CARRO.meta = [x, y]; CARRO.ruta = caminoAfuera([CARRO.x, CARRO.y], [x, y], libreCarro); }
function manejar(dt){   // (quien maneja lleva el carrito hasta donde tocó, por un camino por donde quepa; el caballo, adelante)
  CARRO.varas += Math.max(-dt / 1.2, Math.min(dt / 1.2, (CARRO.enganchado || CARRO.atando ? 1 : 0) - CARRO.varas)); if (CARRO.atando && !CARRO.atando.clip) { CARRO.atando = null; if (!CARRO.enganchado) CABALLO.quieta = 3; } CARRO.moving = false;
  const quieto = () => { CARRO.meta = null; CARRO.ruta = null; CARRO.v = 0; };
  if (CARRO.enganchado) { const h = enganche(); CABALLO.x = h[0]; CABALLO.y = h[1]; CABALLO.ang = CARRO.ang; CABALLO.anda += ((CARRO.meta ? 1 : 0) - CABALLO.anda) * Math.min(1, dt * 5); }
  if (!CARRO.meta || !CARRO.enganchado || quienVaEn(0)?.U.fase !== 'sentada') { if (quienVaEn(0)?.U.fase !== 'sienta' && quienVaEn(0)?.U.fase !== 'sube') quieto(); return; }
  if (!CARRO.ruta) llevarCarro(...CARRO.meta);
  const w = CARRO.ruta[0]; if (!w) return quieto();
  const dx = w[0] - CARRO.x, dy = w[1] - CARRO.y, d = Math.hypot(dx, dy), q = (Math.atan2(dx, -dy) / RADg + 360) % 360, err = d > .5 ? difA(q, CARRO.ang) : 0;
  CARRO.v += ((err > 70 ? 8 : err > 30 ? 30 : 62) - CARRO.v) * Math.min(1, dt * 4); const v = CARRO.v * dt;
  if (d > .5) { CARRO.ang = giroA(CARRO.ang, q, 130 * dt); CARRO.c8 = Math.round(CARRO.ang / 45) % 8; }
  if (d <= v) { CARRO.x = w[0]; CARRO.y = w[1]; CARRO.ruta.shift(); } else { CARRO.x += dx / d * v; CARRO.y += dy / d * v; }
  const u = v / escalaBase(); CARRO.moving = true; CARRO.walk = (CARRO.walk + dt * 1.4) % 1; CARRO.rueda = (CARRO.rueda + u / D.CARRO.R) % (Math.PI * 2);
  CABALLO.paso = (CABALLO.paso + Math.min(u / 17, 1.9 * dt)) % 1; }

// ---------------------------------------------------------------- las fotos (del 3D, al momento, guardadas)
// (el tamaño de las fotos, y los muebles que no traen: personas.js)
const MANO = { botella: 'botella', vaso: 'vaso', taza: 'taza', tetera: 'tetera', libro: 'libro', flores: 'flores', balde: 'balde', tronco: 'tronco', cesta: 'cesta', cesta_huevos: 'cesta_huevos', plato: 'plato', cuchara: 'cuchara', escoba: 'escoba', tela: 'tela' };
let ALTO = 26, NIT = 1, ACERCAR = 1, ESCALA = null;
const escalaBase = () => ESCALA ||= medirEscala();
const copia = p => JSON.parse(JSON.stringify(p));
// (la pose de ahora, y su nombre para guardar la foto: el paso —8 cuadros—; la transición, la acción, el gesto —a 10
// cuadros por segundo—; el carrito —manejando, con las riendas—; o quieta, en su postura)
function poseDe(P){
  let p, k; const SA = ayudando(P);
  if (SA) { const q = Math.round(vaEn(SA.V) * 30) / 30, otra = SA.papel === 'sienta' ? SA.O : SA.V; p = GE.DEL_MOTOR.sentarla(P.av, otra.av, SA.papel, q, SA.V.ay.desde).pose; k = 'sentarla' + SA.papel + q + SA.V.ay.desde.map(v => v.toFixed(0)); }
  else if (P.trans) { const T = P.trans, dur = E.TRANSICIONES[T.n].dur, q = Math.min(10, Math.floor(T.t / dur * 10)); p = copia(E.transicion(P.av, T.n, q / 10 * dur, { dir: 4 }).pose); k = T.n + q; }
  else if (P.carro != null) { p = copia(E.POSTURAS.sentada); p.ancla = 'cadera'; k = 'carro';
    if (P.carro === 0 && MOV['llevar las riendas']) { const M = MOV['llevar las riendas'], q = Math.floor(reloj * 5) % 4, f = E.cuadroEn(M, q / 5, true); p.brazos = copia(f.brazos); if (f.cabeza) p.cabeza = copia(f.cabeza); k = 'riendas' + q; } }
  else if (P.salto?.B) { const q = Math.floor(P.salto.t * 20); p = P.salto.B.pose(q / 20); k = P.salto.k + '_' + q; }
  else if (P.salto) { const q = Math.floor(P.salto.t * 12); p = copia(E.cuadroEn(MOV.saltar, q / 12, false)); k = 'saltar' + q; }
  else if (P.clip?.S) { const c = P.clip.S.cuadro(Math.floor(P.clip.t * 12) / 12); p = copia(c.pose); k = P.clip.nombre + c.clave; }
  else if (P.clip) { const M = P.clip.M, q = Math.floor(P.clip.t * 10); p = copia(E.cuadroEn(M, q / 10, false)); k = P.clip.nombre + q; }
  else if (P.g?.S) { const c = P.g.S.cuadro(Math.floor(P.g.t * 12) / 12, true); p = copia(c.pose); k = c.clave; }
  else if (P.g) { const C = P.g.C, n = C.cuadros.length, j = C.repite ? Math.floor(P.g.t * C.fps) % n : Math.min(n - 1, Math.floor(P.g.t * C.fps)), q = j - j % 2; p = copia(C.cuadros[q]); k = P.g.nombre + q; if (desparejo(P) && !P.g.par && !DE_A_DOS.has(P.g.nombre)) { const [p2, k2] = Humano.retoca(P, p, { gesto: Humano.JUEGA.has(P.g.nombre) ? P.g.nombre : null, t: P.g.t, vuelta: n / C.fps, fijo: true, libres: !P.mano && !P.carga?.length }); p = p2; k += k2; } }
  else if (P.con || P.la) { const i = P.mov ? Math.floor(P.fase * 12) % 12 / 12 : Math.floor(reloj / 3 % 1 * 30) / 30; p = GE.DEL_MOTOR.delBrazo(P.av, (P.con || P.la).av, P.con ? 'lleva' : 'va', P.mov ? i : null, i); k = 'delbrazo' + (P.con ? 'L' : 'V') + (P.mov ? 'a' : 'q') + i.toFixed(2); }
  else if (P.mov) { const st = mareada(P), nF = P.manera && st ? 12 : 8, i = Math.floor(P.fase * nF) % nF, m = P.corre && !st ? 'correr' : 'caminar'; p = E.andar(P.av, i / nF, m, st); k = m + (st || P.av.manera?.[m] || '') + i; if (P.desc && desparejo(P)) { const [p2, k2] = Humano.retoca(P, copia(p), { fijo: true, libres: !P.mano && !P.carga?.length }); p = p2; k += k2; } }
  else { const post = P.post; p = post ? copia(E.transicion(P.av, ENTRAR[post].at(-1), 99, { dir: 4 }).pose) : copia(E.POSTURAS.de_pie); k = post || 'de_pie'; }   // (quieta en su postura: como queda al final de su transición)
  { const m = manoDeGuia(P); if (m != null && !P.g && !P.clip && !P.trans) { const va = guiaDe(P) === VACA; p.brazos[m] = va ? [-14, 16, 22] : [44, 12, 40]; p.manos = m ? ['relajada', 'puño'] : ['puño', 'relajada']; k += (va ? 'cuerda' : 'guia') + m; guiaDe(P).guia.mano = E.armar(P.av, p, { rumbo: dir3D(P.ang) * 45 }).mano[m]; } }   // (llevando al caballo del cabestro)
  // (de una cosa a otra —de quieta a saludar, de un gesto a caminar— no salta: en .24 s pasa de la pose que tenía a la nueva)
  const de = (P.trans || SA ? 'trans' : P.carro != null ? 'carro' : P.salto ? (P.salto.B ? 'brinco' : 'saltar') : P.clip?.nombre || P.g?.nombre || (P.mov ? 'anda' : P.post || 'de_pie'));
  if (P.poseDe !== de) { P.pasa = P.ultima && !(de === 'brinco' || (P.poseDe === 'brinco' && P.mov)) && !/trans|carro/.test(de + P.poseDe) ? { p: P.ultima, k: P.poseDe, t: reloj } : null; P.poseDe = de; }
  if (P.pasa) { const w = Math.floor((reloj - P.pasa.t) / .06) / 4 + .25; if (w >= 1 || w < 0) P.pasa = null; else { const { mano: m0, manos, cara, objetos, apunta, ancla, paja } = p; const posada = p.posada; p = { ...E.mezclar(P.pasa.p, p, w), mano: m0, manos, cara, objetos, apunta, ancla, posada, paja }; k = P.pasa.k + '>' + k + w; } }
  P.ultima = p;
  if (p.objetos) p.objetos = p.objetos.filter(o => !MUEBLE.has(o.cosa) && (o.cosa !== 'banquito' || P.pieza === 'cuarto_de_estar'));
  if (P.sentadaEn || P.carro != null) p.asiento = null;   // (en la silla, el sofá o el carrito de verdad: sin el banquito del 3D)
  if (P.corona) { p.corona = true; k += 'corona'; }
  { const s = elSombrero(P) === 'puesto'; p.adentro = P.pieza !== 'afuera'; p.sinSombrero = !s; k += (p.adentro ? 'adentro' : '') + (s ? '^' : ''); }   // (el sombrero, si lo tiene puesto)
  // (lo que tiene en las manos: la cosa del gesto, lo suyo —P.mano— y lo que lleva —P.carga: los baldes, la leña, la escoba; lugares.js—)
  const DM = GE.DEL_MOTOR, ob = MANO[P.mano], cg = P.g?.cosa && (MANO[P.g.cosa] || P.g.cosa), lleva = [...(ob ? [ob] : []), ...(P.carga || [])];
  if (p.mano) { p.mano = DM.conCosa(p.mano, cg || ob || (P.g?.nombre === 'sacar_de_la_alacena' ? 'vaso' : P.g?.suelta || 'manzana')); if (p.posada) { if (cg || ob || (P.g?.medio && P.g.nombre === 'recoger' && !P.g.suelta)) delete p.posada; else p.posada.cosa = P.g?.suelta || 'manzana'; k += P.g?.suelta || ''; } const o = P.carga?.find(k => k !== cg); if (o && !p.mano[0] && /^(recoger|dejar|tomar_de_su_lugar|dejar_en_su_lugar)$/.test(P.g?.nombre)) p.mano[0] = DM.enUna(o); }
  if (lleva.length && !p.mano?.some(Boolean) && !/acostada|boca_abajo/.test(P.post || '') && !P.trans && !DM.UTILES[GE.deQue(P.g?.nombre || '')]) p = DM.llevar(P.av, { ...p, brazos: p.brazos.map(b => [...b]) }, lleva.length > 1 ? lleva.slice(0, 2) : lleva[0]);
  if (/marea/.test(P.g?.nombre || '')) p.cara = 'mareada';
  if (P.vive && P.post === 'acostada') { p.cara = 'dormida'; k += 'dormida'; } else if (window.BOCA) { const p1 = { ...p }, h = BOCA(P, p1); if (h) { p = p1; k += h; } }
  return [p, k + '|' + lleva.join('+') + (cg ? '·' + cg : '')]; }
const ANCHAS = new Set(window.GestosSola?.NOMBRES || []);   // (las de jugar sola: los brazos abiertos, las ondas del agua, los pétalos)
function foto(P, res){
  const [pose, k] = poseDe(P), d = dir3D(P.carro != null ? CARRO.c8 * 45 : P.ang);
  return fotoDe(P.av, pose, P.q + '|' + k, d, res, { alto: ALTO, escala: escalaBase(), ancha: ANCHAS.has(P.g?.nombre) || /brinco|caerse|acost|incorpor|rodar|hachar|lavar_ropa|azadonar|dormir|guata|boca_abajo|🎞/.test(k), sombra: P.carro == null }); }

// ---------------------------------------------------------------- los animales y el carrito, en 3D
// (cada uno en su lienzo, que se vuelve a pintar unas 15 veces por segundo mientras se ve: así la vaca mueve la cabeza y la
// cola, y el caballo camina, como en el 3D. El carrito, el caballo enganchado y quienes van arriba, juntos en una sola
// lista de piezas, de lo más lejos a lo más cerca: nadie queda pintada encima de quien va adelante)
const LIENZOS = {}, CAJA = { vaca: [82, 74, 40], caballo: [66, 78, 40], carro: [112, 116, 74] };   // ([a cada lado, arriba, abajo] del punto donde está, en px del mapa)
function lienzo(id, clave, res, pintar){
  const [lx, ar, ab] = CAJA[id], c = LIENZOS[id] ||= document.createElement('canvas'), w = Math.ceil(2 * lx * res), h = Math.ceil((ar + ab) * res), k = [clave, res, ALTO, Math.floor(reloj * 15)].join('|');
  if (c.k !== k) { c.k = k; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const G = c.getContext('2d'); G.setTransform(1, 0, 0, 1, 0, 0); G.clearRect(0, 0, w, h);
    E.ponerCamara(ALTO, 0); const cosas = [], o = { x: lx * res, y: ar * res, s: escalaBase() * res, t: reloj };
    try { pintar(G, o, cosas); cosas.sort((a, b) => a.d - b.d).forEach(x => x.f()); } catch (e) { console.warn(e); } }
  return c; }
const pegar = (c, id, x, y, f) => { const [lx, ar, ab] = CAJA[id]; c.drawImage(f, x - lx, y - ar, 2 * lx, ar + ab); };
const sombraDe = (G, o, m, partes) => { const k = Math.sin(ALTO * RADg); for (const [a, b, ra, rb] of partes) { const [u, v] = rotar(m.ang, a, b); G.save(); G.translate(o.x + u * o.s, o.y - v * o.s * k); G.scale(1, k); G.rotate((m.ang - 90) * RADg); G.fillStyle = 'rgba(30,40,20,.2)'; G.beginPath(); G.ellipse(0, 0, ra * o.s, rb * o.s, 0, 0, 7); G.fill(); G.restore(); } };
function dibujarVaca(c, res){
  const P = VACA.con;
  if (P) { const V = GE.clip(P.av, 'ordeñar').cuadros[0].objetos.find(o => o.cosa === 'vaca').en;   // (ordeñándola: el gesto trae a la vaca, el banquito y los baldes)
    const f = lienzo('vaca', P.q, res, (G, o) => { const [u, v] = rotar(90, -V[0], -V[1]), y = o.y - v * o.s * Math.sin(ALTO * RADg); sombraDe(G, o, { ang: 90 }, [[0, 0, 28, 13]]);
      D.dibujar(G, P.av, GE.leche(P.av, { ...copia(E.cuadroEn(P.g.C, P.g.t, true)), objetos: copia(P.g.C.cuadros[Math.floor(P.g.t * P.g.C.fps) % P.g.C.cuadros.length].objetos) }, P.leche?.k || 0, P.leche?.seg), { x: o.x + u * o.s, y, s: o.s, dir: 0, t: reloj, sombras: false }); });
    return pegar(c, 'vaca', VACA.x, VACA.y, f); }
  pegar(c, 'vaca', VACA.x, VACA.y, lienzo('vaca', '', res, (G, o, cosas) => { sombraDe(G, o, VACA, [[0, 0, 28, 13]]);
    D.mueble(G, { cosa: 'vaca', en: [0, 0, 0], giro: 90 - VACA.ang, paso: VACA.paso, anda: VACA.anda, pasta: !VACA.moving && !VACA.caricia, caricia: VACA.caricia, cabestro: VACA.cabestro }, o, cosas); })); }
const caballo3D = (G, o, cosas, en) => D.mueble(G, { cosa: 'caballo', en, giro: 90 - CABALLO.ang, paso: CABALLO.paso, anda: CABALLO.anda, arnes: true, atento: CARRO.enganchado || CABALLO.plan.length > 0 || !!CABALLO.caricia }, o, cosas);
function dibujarCaballo(c, res){ pegar(c, 'caballo', CABALLO.x, CABALLO.y, lienzo('caballo', '', res, (G, o, cosas) => { sombraDe(G, o, CABALLO, [[-1, 0, 26, 10]]); caballo3D(G, o, cosas, [0, 0, 0]); })); }
// (las riendas: de cada mano al bocado, de su lado, un poco flojas)
function riendas(G, o, cosas, r, lift, en){
  const B = D.CABALLO_BOCA, C = CABALLO, bob = Math.sin(C.paso * Math.PI * 4) * 1.1 * C.anda * .35, pitch = Math.sin(C.paso * Math.PI * 4 + 1) * 5 * C.anda * RADg, P = p => { const q = E.pantalla(p); return [o.x + q[0] * o.s, o.y + q[1] * o.s]; };
  for (const l of [0, 1]) { const x = B[0] - 18, w = B[2] - 47, [u, v] = rotar(C.ang, 18 + x * Math.cos(pitch) - w * Math.sin(pitch), (l ? -1 : 1) * 2.5), boca = [en[0] + u, en[1] + v, 47 + x * Math.sin(pitch) + w * Math.cos(pitch) + bob], m = r.mano[l];
    const pa = P([m[0], m[1], m[2] + lift]), pb = P(boca), mid = [(pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2 + 2.5 * o.s];
    cosas.push({ d: E.hondura(boca) + 2, f: () => D.linea(G, [pa, [(pa[0] + mid[0]) / 2, (pa[1] + mid[1]) / 2 + .8 * o.s], mid, pb], '#3a2416', 1.3, l + 30) }); } }
function dibujarCarro(c, res){
  const van = GENTE.filter(P => P.carro != null && P.pieza === 'afuera');
  pegar(c, 'carro', CARRO.x, CARRO.y, lienzo('carro', van.map(P => P.q + P.carro).join() + CARRO.enganchado, res, (G, o, cosas) => {
    const h = [...rotar(CARRO.ang, ENGANCHE, 0), 0]; sombraDe(G, o, CARRO, [[0, 0, 17, 19], ...(CARRO.enganchado ? [[ENGANCHE - 1, 0, 26, 10]] : [])]);
    D.mueble(G, { cosa: 'carrito', en: [0, 0, 0], giro: 90 - CARRO.ang, varas: suave(CARRO.varas), rueda: CARRO.rueda }, o, cosas);
    if (CARRO.enganchado) caballo3D(G, o, cosas, h);
    for (const P of van) { const p = poseCarro(P), pose = copia(p.pose); pose.asiento = null; if (P.mano && !p.riendas) pose.mano = [null, MANO[P.mano]];
      const r = D.dibujar(G, P.av, pose, { x: o.x, y: o.y - p.lift * o.s * Math.cos(ALTO * RADg), dz: p.lift, s: o.s, rumbo: (p.rumbo - 90 + CARRO.ang + 720) % 360, mundo: rotar(CARRO.ang, ...p.en), t: reloj, sombras: false, sombra: false, partes: cosas });
      if (p.riendas && CARRO.enganchado) riendas(G, o, cosas, r, p.lift, h); } })); }

// ---------------------------------------------------------------- el dibujo
const cv = $('c'), g = cv.getContext('2d');
let ORIGINAL_ON = false, VISTA_PZ = YO.pieza, CAMBIO = null, MSG = null, reloj = 0, ultimo = performance.now(), ESC = 1, OX = 0, OY = 0, ESTACION = 1;
function avisar(t){ MSG = { t, hasta: performance.now() + 3500 }; }
const BAJA_CARRO = 12;   // (en el carrito, la foto baja: la cadera en el banco)
function bajaDe(P){
  if (P.carro != null) return BAJA_CARRO;
  if (P.ay) return -Math.min(1, Math.max(0, (vaEn(P) - .3) / .56)) * Math.max(0, (P.ay.s.alto || D.ASIENTO_SILLA) - (P.trasero ?? 0)) * escalaBase() * Math.cos(ALTO * RADg);
  if (!P.sentadaEn) return 0;
  const T = P.trans, s = P.sentadaEn;
  if (s.sube) return T ? -s.sube * (T.n === 'acostarse' || T.n === 'incorporarse' ? 1 : .6) : -s.sube;   // (en la cama: arriba del colchón)
  const k = T ? (q => T.n === 'sentarse' ? q : T.n === 'levantarse' ? 1 - q : 1)(Math.min(1, T.t / E.TRANSICIONES[T.n].dur)) : P.post === 'sentada' ? 1 : 0;
  return -k * Math.max(0, (s.alto || D.ASIENTO_SILLA) - (P.trasero ?? 0)) * escalaBase() * Math.cos(ALTO * RADg); }   // (sentada: el trasero, a la altura de ese asiento —a quien tiene las piernas cortas le quedan colgando—)
function cosaSuelo(c, k, x, y){
  if (k === 'libro' || k === 'balde') { E.ponerCamara(ALTO, 0); const L = []; D.mueble(c, { cosa: k, giro: 20, en: [0, 0, 0] }, { x, y, s: escalaBase(), t: reloj }, L); L.sort((a, b) => a.d - b.d).forEach(o => o.f()); }   // (las mismas formas del 3D)
  else if (k === 'flores') { for (let j = 0; j < 5; j++) { O.line(c, [[x - 4 + j * 2, y], [x - 5 + j * 2.4, y - 6]], '#5e9a3e', 1); O.ell(c, x - 5 + j * 2.4, y - 7, 1.8, 1.6, ['#f08aa0', '#f2c94c', '#a58ad8', '#f08a3a', '#ffd7e8'][j], true); } }
  else cosa(c, k, x, y); }
function dibujarPersona(c, P, res){
  const x = P.carro != null ? asiento(P.carro)[0] : P.x, y = P.carro != null ? asiento(P.carro)[1] : P.y;
  if (ORIGINAL_ON && O.LOOKS[P.q]) { Object.assign(P.p, { x, y, dir: P.carro != null ? O.c8Dir(CARRO.c8) : dirJuego(P.ang), moving: P.mov, sit: P.post === 'sentada' || P.carro != null || (P.g && GE.GESTOS[P.g.nombre]?.postura === 'sentada'), walk: P.fase * 2 });
    O.drawPerson(c, P.p, reloj); if (P.mano) { const l = P.p.dir === 3 ? -1 : 1; cosaSuelo(c, P.mano, x + l * 8, y - 10 + (P.p.sit ? 9 : 0)); } return; }
  const f = foto(P, res); P.trasero = f.trasero; c.drawImage(f, x - f.ancho / 2, y - PIE + bajaDe(P), f.ancho, f.alto); }   // (tendida en el suelo: la foto es más ancha)
function flechita(c, P){ if (P.carro != null && !ORIGINAL_ON) { const p = poseCarro(P), [x, y] = puntoDe(CARRO, ...p.en, p.lift + 64); c.fillStyle = 'rgba(255,240,200,.95)'; c.beginPath(); c.moveTo(x - 4, y - 6); c.lineTo(x + 4, y - 6); c.lineTo(x, y); c.fill(); return; } const x = P.carro != null ? asiento(P.carro)[0] : P.x, y = (P.carro != null ? asiento(P.carro)[1] : P.y) - 66 + bajaDe(P) + (P.post === 'acostada' || P.post === 'boca_abajo' ? 44 : P.post ? 20 : 0); c.fillStyle = 'rgba(255,240,200,.95)'; c.beginPath(); c.moveTo(x - 4, y - 6); c.lineTo(x + 4, y - 6); c.lineTo(x, y); c.fill(); }
function personas(L, pz, res){ for (const P of GENTE) if (P.pieza === pz && !P.lejos && (ORIGINAL_ON || (P.carro == null && VACA.con !== P))) L.push({ y: P.carro != null ? asiento(P.carro)[1] + 2 : P.y + (P.post === 'sentada' ? 6 : 0), ref: P, d: () => dibujarPersona(g, P, res) }); }
// (la resolución de las fotos: con los dedos puestos no cambia —se rehacen al soltar—, y de muy cerca no crece más)
let RES = 0;
function resolucion(x){ if (!pinza || !RES) RES = Math.min(10, Math.max(1, Math.round(x * 2) / 2)); return RES; }
const CW_ = () => innerWidth, ARRIBA = 66, ABAJO = 92;
function cuadroAfuera(dpr, CW, CH){
  const Z = Math.max(1.1, Math.min(3.2, Math.min(CW / (12 * O.T), (CH - ARRIBA - ABAJO) / (9 * O.T)))) * ACERCAR, vw = CW / Z, vh = CH / Z;
  const F0 = GANCHO.foco(), foco = F0.carro != null ? CARRO : F0, cy = (ARRIBA + (CH - ABAJO)) / 2 / Z;
  const ox = Math.max(0, Math.min(O.WW - vw, foco.x - vw / 2)), oy = Math.max(0, Math.min(O.WH - vh, foco.y - 20 - cy));
  ESC = Z; OX = -ox * Z; OY = -oy * Z;
  g.setTransform(Z * dpr, 0, 0, Z * dpr, -ox * Z * dpr, -oy * Z * dpr);
  const res = resolucion(Z * dpr * NIT);
  Afuera.pintar(g, { ox, oy, vw, vh, t: reloj, foco: F0, estacion: ESTACION }, (L, enVista) => {
  if (!VACA.oculta && enVista(VACA.x, VACA.y, 90)) L.push({ y: VACA.y, ref: VACA, d: () => ORIGINAL_ON ? O.drawCow(g, VACA, reloj) : dibujarVaca(g, res) });
  for (const h of GALLINAS) if (enVista(h.x, h.y)) L.push({ y: h.y, ref: h, d: () => O.drawHen(g, h, reloj) });
  if (enVista(GATA.x, GATA.y)) L.push({ y: GATA.y, ref: GATA, d: () => { g.save(); g.translate(GATA.x, GATA.y); g.scale(1.6, 1.6); O.drawCat(g, { ...GATA, x: 0, y: 0 }, reloj); g.restore(); } });
  if (!CARRO.enganchado && enVista(CABALLO.x, CABALLO.y)) L.push({ y: CABALLO.y, ref: CABALLO, d: () => ORIGINAL_ON ? O.drawHorse(g, CABALLO, reloj) : dibujarCaballo(g, res) });
  if (!ORIGINAL_ON && enVista(CARRO.x, CARRO.y, 140)) L.push({ y: CARRO.y, ref: CARRO, d: () => dibujarCarro(g, res) });
  if (ORIGINAL_ON && enVista(CARRO.x, CARRO.y, 140)) { const p = { x: CARRO.x, y: CARRO.y, c8: CARRO.c8, walk: CARRO.walk, moving: CARRO.moving }, { A: Ax } = O.cartAxes(CARRO.c8);
    L.push({ y: CARRO.y - 40, d: () => O.drawCartBody(g, p, reloj, 'fondo') }, { y: CARRO.y + 1, d: () => O.drawCartBody(g, p, reloj, 'frente') });
    if (CARRO.enganchado) L.push({ y: CARRO.y + Ax[1] * 46 * 1.8 + 1, d: () => O.drawCartHorse(g, p, reloj) }); }
  if (CABALLO.guia && !ORIGINAL_ON) L.push({ y: Math.max(CABALLO.guia.P.y, CABALLO.y) + .5, d: () => cabestro(g) });
  GANCHO.campo?.(g, L, enVista);
  for (const q of GRANOS) if (enVista(q.x, q.y)) L.push({ y: q.en ? q.y - 3 : q.y, d: () => dibujarGrano(g, q) });
  for (const s of SUELO) if (s.pieza === 'afuera' && enVista(s.x, s.y)) L.push({ y: s.y - 1, ref: s, d: () => cosaSuelo(g, s.k, s.x, s.y) });
  if (!ORIGINAL_ON) { ESTADO_PIEZAS.res = res; GANCHO.cosas(g, L, 'afuera', enVista); }
  personas(L, 'afuera', res); GANCHO.apretar?.(g, L); }, () => { GANCHO.encima?.(g);
  // (lo que está detrás de un árbol, detrás queda: la flechita dice dónde va)
  marca(); if (F0 === YO || YO.pieza === 'afuera') flechita(g, YO); });
  return 'Avonlea · ' + (Math.hypot(F0.x - GG.x, F0.y - GG.y) < 600 ? 'Tejas Verdes' : 'el campo'); }
function marca(){ if (GANCHO.sola?.()) return; const w = YO.carro === 0 && CARRO.meta ? { x: CARRO.meta[0], y: CARRO.meta[1] } : YO.cola[YO.cola.length - 1]; if (!w) return; g.strokeStyle = 'rgba(255,250,235,.8)'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(w.x, w.y, 7, 3, 0, 0, Math.PI * 2); g.stroke(); }
function cuadroPieza(dpr, CW, CH, pz){
  O.afuera(false); const { w, h } = PIEZAS[pz];
  ESC = Math.min(CW / (W + 10), (CH - ARRIBA - ABAJO) / (H + 6)) * Math.max(1, ACERCAR);
  // (de cerca, la pieza no cabe: la sigue a ella, sin pasarse de los bordes)
  const cabe = (largo, vista, en) => largo <= vista ? (vista - largo) / 2 : Math.min(0, Math.max(vista - largo, vista / 2 - en));
  const F0 = GANCHO.foco(); OX = cabe(w * ESC, CW, F0.x * ESC); OY = ARRIBA + cabe(h * ESC, CH - ARRIBA - ABAJO, (F0.y - 25) * ESC);
  g.setTransform(ESC * dpr, 0, 0, ESC * dpr, OX * dpr, OY * dpr);
  g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip();
  const S = PIEZAS[pz]; O.hervir(Math.floor(reloj * 4) % 3); O.cocinando(pz === 'cocina' && GENTE.some(P => P.pieza === 'cocina' && /avivar|revolver/.test(P.g?.nombre || '')));
  const res = ESTADO_PIEZAS.res = resolucion(ESC * dpr * NIT); S.dibujar(g, reloj);
  const L = S.cosas(g, reloj);
  for (const s of SUELO) if (s.pieza === pz) L.push({ y: s.y - 1, ref: s, d: () => cosaSuelo(g, s.k, s.x, s.y) });
  GANCHO.cosas(g, L, pz); personas(L, pz, res); GANCHO.apretar?.(g, L);
  L.sort((a, b) => a.y - b.y).forEach(o => o.d());
  if (YO.pieza === pz) marca(); g.restore();
  g.globalAlpha = .9; g.fillStyle = g.createPattern(O.paper, 'repeat'); g.fillRect(0, 0, w, h); g.globalAlpha = 1;
  if (YO.pieza === pz) flechita(g, YO);
  return 'Tejas Verdes · ' + S.nombre; }
function cuadro(ahora){
  const dt = Math.max(0, Math.min(.1, (ahora - ultimo) / 1000)); ultimo = ahora; reloj += dt;
  if (!flechas(dt)) paso(YO, dt);
  for (const P of GENTE) { if (P !== YO) paso(P, dt); transAvanza(P, dt); if (P.carro != null) enCarro(P, dt); avanzaHacer(P, dt); }
  GENTE.forEach(acomodar); pegadas();
  andaBicho(VACA, HUELLA.vaca, dt, 9); GALLINAS.forEach(h => { if (!h.grano) vagar(h, dt, 14); }); maiz(dt); vagar(GATA, dt, 16); if (!CARRO.enganchado) andaBicho(CABALLO, HUELLA.caballo, dt, 12);
  guiar(dt); manejar(dt); for (const P of GENTE) if (P.carro != null) { P.x = CARRO.x; P.y = CARRO.y + 2; }   // (en el carrito, va donde va el carrito)
  GANCHO.cuadro(dt); const pzV = GANCHO.foco().pieza;
  if (pzV !== VISTA_PZ) { CAMBIO = { antes: copiaDe(cv), dir: haciaPieza(VISTA_PZ, pzV), desde: ahora }; VISTA_PZ = pzV; opciones(); }
  Nitidez.medir(ahora); const CW = innerWidth, CH = innerHeight - (window.Arbol?.tapa || 0), dpr = Nitidez.dpr(CW, CH);
  if (cv.width !== Math.round(CW * dpr) || cv.height !== Math.round(CH * dpr)) { cv.width = Math.round(CW * dpr); cv.height = Math.round(CH * dpr); }
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#2a1d14'; g.fillRect(0, 0, cv.width, cv.height);
  const titulo = VISTA_PZ === 'afuera' ? cuadroAfuera(dpr, CW, CH) : cuadroPieza(dpr, CW, CH, VISTA_PZ);
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (CAMBIO && !deslizar(g, cv, CAMBIO, ahora)) CAMBIO = null;
  if (GANCHO.luz) { const l = GANCHO.luz(); if (l) { g.fillStyle = l; g.fillRect(0, 0, CW, CH); } }
  g.font = '14px Georgia'; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillStyle = '#f6efdf'; g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 3;
  g.fillText(titulo, VISTA_PZ === 'afuera' ? 10 : Math.max(10, OX + 4), VISTA_PZ === 'afuera' ? ARRIBA - 22 : Math.max(ARRIBA, OY) - 20); g.shadowBlur = 0;
  if (MSG && ahora < MSG.hasta) { g.font = 'italic 15px Georgia'; const w = g.measureText(MSG.t).width + 24; g.fillStyle = 'rgba(255,250,240,.95)'; g.beginPath(); g.roundRect(CW / 2 - w / 2, ARRIBA + 8, w, 28, 12); g.fill(); g.fillStyle = '#3a2414'; g.textAlign = 'center'; g.fillText(MSG.t, CW / 2, ARRIBA + 15); }
  if (cuadro.fotos !== FOTOS.size) $('cache').textContent = `Fotos guardadas: ${cuadro.fotos = FOTOS.size}.`;
  if (reloj > 8) $('ayuda').style.opacity = 0;
  requestAnimationFrame(cuadro); }

// ---------------------------------------------------------------- tocar: caminar hasta ahí (o por la puerta; en el carrito, llevarlo)
// (un toque: al soltar, si no se movió; dos dedos —o la rueda—: acercar y alejar)
const dedos = new Map(); let toque = null, pinza = null, ultimoToque = { t: -1e9, x: 0, y: 0 };
const entre = () => { const [a, b] = [...dedos.values()]; return Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1])); };
function acercar(z){ ACERCAR = Math.max(VISTA_PZ === 'afuera' ? .5 : 1, Math.min(3, z)); $('acercar').value = ACERCAR; $('vAcercar').textContent = ACERCAR.toFixed(1); }
cv.addEventListener('pointerdown', e => { try { cv.setPointerCapture(e.pointerId); } catch (x) {} dedos.set(e.pointerId, [e.clientX, e.clientY]);
  if (dedos.size === 1) { toque = [e.clientX, e.clientY]; GANCHO.baja?.(e); } else { toque = null; GANCHO.suelta?.(); if (dedos.size === 2) pinza = { d: entre(), z: ACERCAR }; } });
cv.addEventListener('pointermove', e => { if (!dedos.has(e.pointerId)) return; dedos.set(e.pointerId, [e.clientX, e.clientY]);
  if (pinza && dedos.size === 2) acercar(pinza.z * entre() / pinza.d); else if (toque && Math.hypot(e.clientX - toque[0], e.clientY - toque[1]) > 14) { toque = null; GANCHO.suelta?.(); } });
const soltar = e => { dedos.delete(e.pointerId); if (dedos.size < 2) pinza = null; const va = toque && e.type === 'pointerup'; toque = null; GANCHO.suelta?.(); if (!va) return;
  const a = performance.now(), doble = a - ultimoToque.t < 380 && Math.hypot(e.clientX - ultimoToque.x, e.clientY - ultimoToque.y) < 40; ultimoToque = { t: a, x: e.clientX, y: e.clientY };
  YO.apura = doble; if (doble && (YO.cola.length || YO.trans)) YO.corre = YO.cola.length > 0; else tocarSuelo(e); };   // (el segundo toque: al mismo lugar, pero corriendo)
cv.addEventListener('pointerup', soltar); cv.addEventListener('pointercancel', soltar);
cv.addEventListener('wheel', e => { e.preventDefault(); acercar(ACERCAR * Math.exp(-e.deltaY * .0015)); }, { passive: false });
function tocarSuelo(e){
  if (GANCHO.tocar(e)) return; GANCHO.manual();
  const x = (e.clientX - OX) / ESC, y = (e.clientY - OY) / ESC, P = YO, S = PIEZAS[P.pieza];
  if (P.pieza === 'afuera') {
    if (P.carro === 0) { llevarCarro(x, y); return; }
    if (Math.hypot(x - GG.x, y - (GG.y - 20)) < 26) return irPuerta(P, 'cocina');
    let t = [x, y]; if (!libreA(x, y)) { let m = null; for (let r = 4; r < 90 && !m; r += 4) for (let a = 0; a < 16; a++) { const q = [x + Math.cos(a / 16 * 6.283) * r, y + Math.sin(a / 16 * 6.283) * r]; if (libreA(...q)) { m = q; break; } } if (m) t = m; }
    return ir(P, t[0], t[1]); }
  if (x < -20 || y < -20 || x > S.w + 20 || y > S.h + 20) return;
  for (const [a, d] of Object.entries(S.puertas)) { const fx = d.fuera[0], fy = d.fuera[1]; if (Math.hypot(x - d.en[0], y - d.en[1]) < 22 || Math.hypot(x - (d.en[0] + fx) / 2, y - (d.en[1] + fy) / 2) < 22) return irPuerta(P, a); }
  if (P.pieza === 'cocina' && x > 352 && y < O.STAIRS.y) return irPuerta(P, 'escalera');   // (la escalera de la cocina —tocarla: bajar al vestíbulo—)
  let tx = Math.max(10, Math.min(S.w - 10, x)), ty = Math.max(MURO + 8, Math.min(S.h - 8, y));
  if (!libre(P.pieza, tx, ty)) { let mejor = null; for (let r = 4; r < 80 && !mejor; r += 4) for (let a = 0; a < 16; a++) { const qx = tx + Math.cos(a / 16 * 6.283) * r, qy = ty + Math.sin(a / 16 * 6.283) * r; if (libre(P.pieza, qx, qy)) { mejor = [qx, qy]; break; } } if (mejor) [tx, ty] = mejor; }
  ir(P, tx, ty); }

// ---------------------------------------------------------------- las barras: lo de aquí (arriba de la de abajo), y lo de siempre
const arriba = $('arriba'), abajo = $('abajo'), barraCerca = $('cerca');
const boton = (barra, txt, f, cls) => { const b = document.createElement('button'); b.textContent = txt; b.onclick = () => { YO.apura = null; if (barra !== arriba) GANCHO.manual(); f(); setTimeout(opciones, 50); }; if (cls) b.className = cls; barra.appendChild(b); return b; };
const sep = (barra, t) => { const s = document.createElement('span'); s.className = 'sep'; s.textContent = t; barra.appendChild(s); };
function opsAfuera(P){
  const ops = [], cerca = (a, r) => Math.hypot(a.x - P.x, a.y - P.y) < r;
  if (P.carro != null) {
    ops.push(['⬇ bajarse del carrito', () => bajarse(P)]);
    const Q = GENTE.find(o => o !== P && o.pieza === 'afuera' && o.carro == null);
    if (Q && quienVaEn(1 - P.carro) == null) ops.push([`🙋 que suba ${A[Q.q].nombre}`, () => subirse(Q, 1 - P.carro)]);
    if (P.carro === 0) ops.push(['🏠 a la puerta de Tejas Verdes', () => llevarCarro(GG.x - 30, GG.y + 70)], ['🌾 al granero', () => llevarCarro(BARN.x + 96, BARN.y + 128)], ['🍎 a La Cuesta del Huerto (los Barry)', () => llevarCarro(O.OS.x - 40, O.OS.y + 80)]);
    return ops; }
  if (Math.hypot(P.x - PUERTA_GG[0], P.y - PUERTA_GG[1]) < 170) ops.push(['🏠 entrar a la cocina', () => irPuerta(P, 'cocina')]);
  if (cerca(VACA, 130)) { ops.push(['🐄 ordeñar', () => GANCHO.ordeñar(P)], ['✋ acariciar a la vaca', () => acariciar(P, VACA)], ['🌾 darle heno a la vaca', () => darHeno(P, VACA)]); }
  if (CABALLO.guia?.P === P) return [['✋ soltar el caballo', () => cortar(P)]];
  if (CARRO.atando === P) return [];
  if (!CARRO.enganchado && !CABALLO.plan.length && cerca(CABALLO, 120)) { ops.push(['🐴 enganchar el caballo al carrito', () => engancharCaballo(P)], ['✋ acariciar al caballo', () => acariciar(P, CABALLO)], ['🌾 darle heno al caballo', () => darHeno(P, CABALLO)]); }
  if (cerca(CARRO, CARRO.enganchado ? 220 : 120)) {
    if (CARRO.enganchado) { if (!quienVaEn(0)) ops.push(['🪜 subirse a manejar', () => subirse(P, 0)]); else if (!quienVaEn(1)) ops.push(['🪜 subirse al lado', () => subirse(P, 1)]);
      if (!quienVaEn(0) && !quienVaEn(1)) ops.push(['🔓 desenganchar el caballo', () => desengancharCaballo(P)]); }
    else if (!CABALLO.plan.length && !cerca(CABALLO, 120)) ops.push(['🐴 traer el caballo', () => engancharCaballo(P)]); }
  if (GALLINAS.some(h => cerca(h, 110))) ops.push(['🌾 echarles maíz a las gallinas', () => GANCHO.conUtiles(P, 'echar', () => echarMaiz(P), true)]);
  if (cerca(GATA, 90)) ops.push(['🐈 acariciar a Pelusa', () => junto(P, GATA, 16, 6, null, () => ponerPostura(P, 'agachada', () => accion(P, 'tocar algo')))]);
  const cantero = O.BEDS.find(b => Math.hypot(b.x - P.x, b.y - P.y) < 70);
  if (cantero && !P.mano) ops.push(['🌸 cortar flores', () => ir(P, cantero.x, cantero.y + 22, () => { P.ang = 0; hacer(P, 'recoger', null, { suelta: 'flores', medio: [.5, () => { if (!P.mano) P.mano = 'flores'; }] }); })]);
  if (Math.hypot(P.x - PUMP.x, P.y - PUMP.y) < 70 && !P.mano) ops.push(['💧 sacar agua de la bomba', () => ir(P, PUMP.x - 16, PUMP.y + 8, () => { P.ang = 90; accion(P, 'empujar', { fin: () => { if (!P.mano) { P.mano = 'balde'; avisar('Un balde de agua.'); } } }); })]);
  return ops; }
function opciones(){
  GANCHO.opciones(); barraCerca.innerHTML = ''; abajo.innerHTML = ''; if (window.Arbol?.boton) abajo.append(Arbol.boton);
  const P = YO, pz = P.pieza, ops = pz === 'afuera' ? opsAfuera(P) : [];
  if (pz !== 'afuera') for (const [txt, ge, j] of QUE[pz] || []) if (existe(ge)) ops.push([txt, () => GANCHO.conUtiles(P, ge, () => hacer(P, ge, j, ge === 'sacar_de_la_alacena' ? { medio: [.5, () => { P.mano ||= 'vaso'; }] } : {}), !!j)]);
  if (P.carro == null) {
    for (const it of SUELO) if (it.pieza === pz && Math.hypot(it.x - P.x, it.y - P.y) < 90 && !P.mano) ops.push([`✋ recoger ${NOMBRE_COSA[it.k] || it.k}`, () => recogerDelSuelo(P, it)]);
    if (P.mano === 'libro') ops.push(['📖 leer', () => hacerAqui(P, 'leer')]);
    if (P.mano) { ops.push([`⬇ dejar ${NOMBRE_COSA[P.mano] || P.mano} en el suelo`, () => dejar(P)]);
      if (pz !== 'afuera' && PIEZAS[pz].sitios.mesa) ops.push([`⬇ dejar ${NOMBRE_COSA[P.mano] || P.mano} en la mesa`, () => { const s = sitioPara(P, 'mesa', false), k = P.mano, poner = () => { if (P.mano !== k) return; (ESTADO_PIEZAS.mesa[pz] ||= []).push({ k, p: delante(P, pz) }); P.mano = null; opciones(); }; if (P.post === 'sentada') poner(); else hacer(P, 'poner_en_la_mesa', 'mesa', { medio: [.55, poner] }); }]); }
    if (!P.mano && pz !== 'afuera') for (const k of new Set((ESTADO_PIEZAS.mesa[pz] || []).map(c => c.k))) ops.push([`✋ tomar ${NOMBRE_COSA[k] || k} de la mesa`, () => { const tomar = () => { const l = ESTADO_PIEZAS.mesa[pz], i = l.findIndex(c => c.k === k); if (i >= 0) l.splice(i, 1); P.mano = k; opciones(); }; if (P.post === 'sentada') tomar(); else { const s = sitioPara(P, 'mesa', false); ir(P, s.x, s.y, tomar); } }]);
    const Q = otraDe(P);
    if (Q) { const n = A[Q.q].nombre;
      ops.push([`🗣 hablarle a ${n}`, () => conOtra(P, 'hablar')]);
      if (P.mano) ops.push([`🤲 darle ${NOMBRE_COSA[P.mano] || P.mano} a ${n}`, () => conOtra(P, 'entregar', Q => { if (!Q.mano) { Q.mano = P.mano; P.mano = null; } })]);
      if (NOMBRE_COSA[Q.mano] && !P.mano) ops.push([`🙌 pedirle ${NOMBRE_COSA[Q.mano] || Q.mano}`, () => conOtra(P, 'recibir', Q => { if (!P.mano) { P.mano = Q.mano; Q.mano = null; } })]);
      if (P.con) ops.push(['✋ soltarla', () => { soltarla(P); opciones(); }]); else ops.push([`🤝 llevar del brazo a ${n} (mareada)`, () => llevarla(P, Q)]);
      if (pz !== 'afuera' && PIEZAS[pz].sitios.sofa) ops.push([`🛋 llevar a ${n} al sofá, del brazo`, () => llevarlaAlSofa(P, Q)]);
      ops.push(['🙏 pedirle perdón', () => conOtra(P, 'pedir_perdon')], [`🤝 perdonar a ${n}`, () => conOtra(P, 'perdonar')]); }
    for (const [a] of Object.entries(PIEZAS[pz].puertas)) if (PIEZAS[a] && pz !== 'afuera') ops.push([a === 'afuera' ? '🌳 salir afuera' : `🚶 a ${PIEZAS[a].nombre.replace(/ de Tejas Verdes|, al pie de la escalera/, '')}`, () => irPuerta(P, a)]); }
  if (GANCHO.recados) for (const [t, f] of GANCHO.recados()) boton(barraCerca, t, f, 'si');
  for (const [t, f] of ops) boton(barraCerca, t, f);
  // (abajo: las posturas —marcada la de ahora—, saltar, las acciones, los gestos del motor, la mano)
  sep(abajo, 'postura:');
  for (const [t, post] of POSTURAS_B) boton(abajo, t, () => ponerPostura(YO, YO.post === post ? null : post), YO.post === post ? 'si' : '');
  boton(abajo, '⤴ saltar', () => saltar(YO));
  sep(abajo, 'acciones:'); for (const [t, n] of ACC) if (MOV[n]) boton(abajo, t, () => accion(YO, n));
  if (window.AccionesBN) { sep(abajo, '🎞'); for (const [t, n] of ACC_BN) boton(abajo, t, () => accionBN(YO, n)); }
  sep(abajo, 'motor:'); for (const [t, n] of MOTOR) if (existe(n)) boton(abajo, t, () => { const P = YO; GANCHO.conUtiles(P, n, () => hacerAqui(P, n)); });
  boton(abajo, '⏹ quieta', () => { cortar(YO); YO.cola = []; });
  const sel = document.createElement('select'); sel.title = 'en la mano'; for (const [v, n] of [['', '✋ nada en la mano'], ['botella', '🍾 botella'], ['vaso', '🥛 vaso'], ['taza', '☕ taza'], ['tetera', '🫖 tetera'], ['libro', '📖 libro'], ['flores', '💐 flores'], ['balde', '🪣 balde']]) sel.add(new Option(n, v)); sel.value = YO.mano || ''; sel.onchange = () => { YO.mano = sel.value || null; opciones(); }; abajo.appendChild(sel); }
function barraArriba(){
  arriba.innerHTML = '';
  const sel = document.createElement('select'); for (const q of QUIENES) sel.add(new Option('👤 ' + A[q].nombre, q)); sel.value = YO.q;
  sel.onchange = () => { const q = sel.value, P = GENTE.find(P => P.q === q); if (P) YO = P; else { const N = nueva(q, YO.pieza, YO.x + 24, YO.y); if (!libre(N.pieza, N.x, N.y)) N.x -= 48; GENTE.push(N); YO = N; } VISTA_PZ = null; opciones(); barraArriba(); };
  arriba.appendChild(sel);
  GANCHO.quien(); const suyas = GENTE.filter(P => !P.vive), otra = suyas[(suyas.indexOf(YO) + 1) % suyas.length]; if (otra && otra !== YO) boton(arriba, `🔁 ahora ${A[otra.q].nombre}`, () => { YO = otra; VISTA_PZ = null; barraArriba(); });
  const bO = boton(arriba, '🎨 dibujo del juego', () => { ORIGINAL_ON = !ORIGINAL_ON; bO.classList.toggle('si', ORIGINAL_ON); }); bO.classList.toggle('si', ORIGINAL_ON); bO.title = 'las personas, la vaca, el caballo y el carrito con el dibujo del juego original en vez del 3D (para comparar)';
  if (YO.av.trajes) { const av = YO.av, bT = boton(arriba, '👗', () => { const q = Object.keys(A).find(k => A[k] === av), K = ['siempre', ...Object.keys(av.trajes || {})], n = K[(K.indexOf(av.traje || 'siempre') + 1) % K.length]; window.VIVO?.vestir(q, n); D.vestir(av, n); try { localStorage.setItem('avonlea-traje', av.traje || ''); } catch {} FOTOS = new Map(); barraArriba(); }); bT.classList.toggle('si', !!av.traje); bT.title = 'el traje: ' + (av.trajes[av.traje]?.titulo || 'el de siempre'); }   // (se cambia de traje; las fotos se hacen de nuevo)
  boton(arriba, '⚙', () => $('ajustes').classList.toggle('abierto')); }
$('alto').oninput = () => { ALTO = +$('alto').value; $('vAlto').textContent = ALTO; FOTOS = new Map(); ESCALA = null; };
$('nit').oninput = () => { NIT = +$('nit').value; $('vNit').textContent = NIT; };
$('acercar').oninput = () => acercar(+$('acercar').value);
$('estacion').onchange = () => { ESTACION = +$('estacion').value; };
{ let t = new URLSearchParams(location.search).get('traje'); if (t == null) try { t = localStorage.getItem('avonlea-traje'); } catch {} if (t) D.vestir(A.ana, t); }
$('vAlto').textContent = ALTO; $('vNit').textContent = NIT; $('vAcercar').textContent = ACERCAR;
barraArriba(); opciones();
// (lo que se puede hacer cambia con dónde está, lo que tiene en la mano, lo que hay cerca: se revisa a cada rato)
setInterval(() => { const P = YO, k = [P.q, P.pieza, P.mano, P.post, P.carro, CARRO.enganchado, CABALLO.plan.length > 0, Math.round(P.x / 30), Math.round(P.y / 30), JSON.stringify(ESTADO_PIEZAS.mesa[P.pieza] || []), SUELO.length, GENTE.map(o => o.pieza + Math.round(o.x / 40) + Math.round(o.y / 40) + o.mano).join()].join('|'); if (k !== opciones.k) { opciones.k = k; opciones(); } }, 300);
window.JUGAR = { GENTE, yo: () => YO, ponerYo: q => { YO = GENTE.find(P => P.q === q) || YO; barraArriba(); opciones(); }, hacer: (g, j) => hacer(YO, g, j), ir: (x, y) => ir(YO, x, y), irPuerta: a => irPuerta(YO, a), fotos: () => FOTOS.size,
  ops: () => [...barraCerca.querySelectorAll('button')].map(b => b.textContent), tocar: txt => [...document.querySelectorAll('button')].find(b => b.textContent.startsWith(txt))?.click(),
  VACA, CABALLO, CARRO, SUELO, GG, BARN, accion: n => accion(YO, n), postura: p => ponerPostura(YO, p) };
if (document.readyState === 'loading') addEventListener('DOMContentLoaded', () => requestAnimationFrame(cuadro)); else requestAnimationFrame(cuadro);   // (cuando ya está todo cargado: con una conexión lenta, un cuadro antes de tiempo fallaba y se quedaba pegada)

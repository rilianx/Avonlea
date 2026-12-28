/* PROBAR EN LA VISTA DEL JUEGO (playground): como tools/cuerpo/jugar.html, pero visto como el juego —afuera, el campo
   de Avonlea del juego original alrededor de Tejas Verdes (la casa, el granero, el corral, la huerta, la bomba); adentro,
   las piezas de piezas.js (la cocina original, el vestíbulo, el cuarto de estar)—, con las personas hechas de fotos del
   3D —el mismo esqueleto, los mismos avatares, las mismas posturas, acciones y gestos de las acciones del motor—,
   sacadas al momento con la cámara del juego y guardadas (cada pose, dirección y cuadro, una vez).
   - Caminar: tocar el suelo (va por el camino, rodeando lo que haya; lejos, corre), o las flechas / WASD. Por la puerta
     de Tejas Verdes se entra a la cocina; por las puertas de adentro, a la pieza de al lado.
   - Encima de la barra de abajo, lo que se puede hacer ahí: con la vaca (ordeñar, acariciarla, darle heno), con el
     caballo y el carrito (engancharlo, subirse a manejar —y entonces tocar el suelo lleva el carrito—, que la otra suba
     al lado, bajarse, desengancharlo), con las gallinas, con Pelusa, en la huerta (flores), en la bomba (agua), con lo
     que hay en el suelo (recogerlo), con lo que se tiene en la mano (dejarlo, dárselo a la otra), con la otra (hablarle,
     pedirle perdón, perdonarla), y en cada pieza con sus muebles (sentarse a la mesa, tomar té, buscar la botella…).
   - Abajo, siempre: las posturas (sentarse en el suelo, agacharse, acostarse —con sus transiciones—), saltar, las
     acciones del 3D (saludar, sí, no, tocar, arreglar, empujar, conversar, bailar, caerse…; 🎞 las de Bandai Namco) y
     los gestos del motor; qué tiene en la mano.
   - Arriba: quién (Ana, Diana…; las que entran se quedan), 🔁 cambiar a la otra, 🎨 el dibujo del juego en vez de las
     fotos (para comparar), ⚙ la cámara, la nitidez, el acercamiento y la estación. */
'use strict';
const E = Esqueleto, D = Dibujo, A = Avatares, GE = Gestos, MOV = Movimientos;
const $ = id => document.getElementById(id);
const VEL = 52, CORRE = 96, LEJOS_CORRE = 230;   // (px por segundo: caminando, corriendo —si va lejos—)

// ---------------------------------------------------------------- afuera (el mapa del juego original) y los sitios
const { GG, BARN } = O, PUMP = O.PUMP_(), PUERTA_GG = [GG.x, GG.y + 14];
PIEZAS.afuera = { nombre: 'afuera', afuera: true, puertas: { cocina: { en: PUERTA_GG, fuera: [GG.x, GG.y - 6] }, escalera: { en: PUERTA_GG, fuera: [GG.x, GG.y - 6] } }, sitios: {}, obst: [], cosas: () => [] };
Object.assign(PIEZAS.cocina.sitios, { fregadero: () => ({ x: O.KX.fregadero.x, y: O.KX.fregadero.y + 20, dir: 0 }) });
Object.assign(PIEZAS.escalera.sitios, { puerta: () => ({ x: 150, y: MURO + 34, dir: 2 }) });
// (qué se hace en cada pieza: [botón, gesto, junto a qué]; solo los gestos que existen)
const QUE = {
  cocina: [['🪑 sentarse a la mesa', 'p:sentada', 'mesa'], ['☕ tomar té', 'beber', 'mesa'], ['🍷 tomar cordial', 'tomar_cordial', 'mesa'], ['🥣 comer', 'comer', 'mesa'], ['🥴 marearse a la mesa', 'marearse_sentada', 'mesa'], ['😭 llorar a la mesa', 'llorar_a_la_mesa', 'mesa'],
    ['🍷 servir un vaso', 'servir', 'mesa'], ['🫖 servir el té', 'servir_te', 'mesa'], ['🔥 avivar la estufa', 'avivar', 'estufa'], ['🥄 revolver la olla', 'revolver', 'estufa'], ['🧽 lavar la loza', 'fregar', 'fregadero'],
    ['🛋 sentarse en el sofá', 'p:sentada', 'sofa'], ['😵 mareada en el sofá', 'mareada_en_el_sofa', 'sofa'], ['🚪 mirar desde la puerta', 'mirar_desde_la_puerta', 'puerta'], ['🧹 barrer', 'barrer', null]],
  escalera: [['🚪 esperar en la puerta', 'esperar_nerviosa', 'puerta']],
  cuarto_de_estar: [['🍾 buscar la botella en el armario', 'buscar_arriba', 'armario'], ['🪟 esperar junto a la ventana', 'esperar_nerviosa', 'ventana'], ['🪑 sentarse a la mesita', 'p:sentada', 'mesa'], ['🍷 tomar cordial', 'tomar_cordial', 'mesa'], ['☕ tomar té', 'beber', 'mesa'],
    ['🛋 sentarse en el sofá', 'p:sentada', 'sofa'], ['📖 leer en el sofá', 'leer', 'sofa'], ['🧵 coser en el sofá', 'coser', 'sofa']],
};
// (abajo, siempre: las posturas, las acciones del 3D —movimientos.js; 🎞 las de Bandai Namco— y los gestos del motor)
const POSTURAS_B = [['🌿 sentarse en el suelo', 'sentada_suelo'], ['⬇ agacharse', 'agachada'], ['🛏 acostarse', 'acostada']];
const ACC = [['👋 saludar', 'saludar'], ['🙂 sí', 'decir que sí'], ['🙅 no', 'decir que no'], ['👍', 'pulgar arriba'], ['✋ tocar', 'tocar algo'], ['🔧 arreglar', 'arreglar de rodillas'], ['📦 empujar', 'empujar'], ['💬 conversar', 'conversar'], ['💃 bailar', 'bailar'], ['💫 caerse', 'caerse'], ['🤾 lanzar', 'lanzar']];
const ACC_BN = [['🙇 reverencia', 'reverencia'], ['👋 adiós', 'despedirse'], ['🙌 adiós (dos manos)', 'adiós con las dos manos'], ['👉 por ahí', 'indicar el camino'], ['📣 llamar', 'llamar'], ['🙋 ¡yo!', 'responder'], ['🖐 hola', 'saludar con la mano'], ['🎉 ¡hurra!', '¡hurra!']];
const MOTOR = [['🗣 hablar', 'hablar'], ['🙂 asentir', 'asentir'], ['🙅 negar', 'negar'], ['🍎 recoger', 'recoger'], ['📖 leer', 'leer'], ['🧵 coser', 'coser'], ['🧹 barrer', 'barrer'], ['🥴 marearse', 'marearse'], ['😟 preocupada', 'acudir_preocupada'], ['😬 esperar nerviosa', 'esperar_nerviosa'], ['💭 soñar despierta', 'soñar']];
const PAR = { entregar: 'recibir', recibir: 'entregar', hablar: 'escuchar', pedir_perdon: 'perdonar', perdonar: 'pedir_perdon' };
const existe = g => g.startsWith('p:') || !!GE.GESTOS[g];
const NOMBRE_COSA = { botella: 'la botella', vaso: 'el vaso', taza: 'la taza', tetera: 'la tetera', libro: 'el libro', flores: 'las flores', balde: 'el balde' };

// ---------------------------------------------------------------- las personas
const QUIENES = Object.keys(A).filter(k => k !== 'prueba');
function nueva(q, pz, x, y){ return { q, av: A[q], pieza: pz, x, y, ang: 180, fase: 0, mov: false, corre: false, cola: [], luego: null, post: null, sentadaEn: null, trans: null, tcola: [], g: null, clip: null, mano: null, carro: null, p: { look: q, x, y, dir: 2, walk: 0, moving: false, sit: false, blink: 0 } }; }
const GENTE = [nueva('ana', 'afuera', GG.x - 64, GG.y + 64), nueva('diana', 'afuera', GG.x - 14, GG.y + 70)].filter(P => P.av);
let YO = GENTE[0]; GENTE[1].ang = 270;
const otraDe = P => GENTE.find(o => o !== P && o.pieza === P.pieza && Math.hypot(o.x - P.x, o.y - P.y) < 130 && o.carro == null);
ESTADO_PIEZAS.botellaFuera = () => GENTE.some(o => o.mano === 'botella') || Object.values(ESTADO_PIEZAS.mesa).some(l => l.includes('botella')) || SUELO.some(s => s.k === 'botella');   // (la botella del armario: hasta que alguien la saca)
const angDir = d => [0, 90, 180, 270][d] ?? 180;
const angA = (a, b) => (Math.atan2(b.x - a.x, -(b.y - a.y)) * 180 / Math.PI + 360) % 360;
// (la dirección del 3D para un ángulo de pantalla —según hacia qué lado gira el esqueleto—, y la del dibujo del juego)
const DIR_X = (() => { E.ponerCamara(26, 0); const r = E.armar(A.ana, E.POSTURAS.de_pie, { dir: 2 }), fw = E.v.ap(r.R0, [0, 1, 0]), a = E.pantalla(fw), b = E.pantalla([0, 0, 0]); return Math.sign(a[0] - b[0]) || 1; })();
const dir3D = ang => ((Math.round((DIR_X > 0 ? ang : 360 - ang) / 45) % 8) + 8) % 8;
const dirJuego = ang => ((Math.round(ang / 90) % 4) + 4) % 4;

// ---------------------------------------------------------------- los animales, el carrito y lo que hay en el suelo
const rnd = (a, b) => a + Math.random() * (b - a), CORRAL = O.AREAS.corral;
const VACA = { x: CORRAL.x + CORRAL.w / 2, y: CORRAL.y + CORRAL.h / 2 + 10, dir: 1, walk: 0, moving: false, munch: 0, ph: 0, tx: 0, ty: 0, espera: 2, quieta: 0, area: { x: CORRAL.x + 22, y: CORRAL.y + 26, w: CORRAL.w - 44, h: CORRAL.h - 40 } };
const PATIO = { x: BARN.x + 70, y: BARN.y + 96, w: 150, h: 70 };   // (delante del granero: el carrito, el caballo suelto, las gallinas)
const CARRO = { x: BARN.x + 96, y: BARN.y + 128, c8: 2, walk: 0, moving: false, enganchado: false, meta: null, ruta: null };
const CABALLO = { x: BARN.x + 196, y: BARN.y + 150, dir: 3, walk: 0, moving: false, munch: 0, coat: '#7a4a2a', tx: 0, ty: 0, espera: 3, quieta: 0, area: { x: BARN.x + 170, y: BARN.y + 120, w: 90, h: 60 }, meta: null, alLlegar: null };
const GALLINAS = Array.from({ length: 6 }, (_, k) => ({ x: BARN.x + 40 + k * 26, y: BARN.y + 178 + (k % 2) * 16, dir: k % 2 ? 1 : 3, walk: 0, moving: false, ph: rnd(0, 6), tx: 0, ty: 0, espera: rnd(0, 3), quieta: 0, rooster: k === 0, white: k % 3 === 1, area: { x: BARN.x + 20, y: BARN.y + 170, w: 180, h: 50 } }));
const GATA = { x: GG.x - 100, y: GG.y + 46, dir: 1, walk: 0, moving: false, ph: 0, c: '#e09a4c', tx: 0, ty: 0, espera: 4, quieta: 0, area: { x: GG.x - 160, y: GG.y + 30, w: 120, h: 60 } };
const SUELO = [{ k: 'libro', pieza: 'afuera', x: GG.x + 92, y: GG.y + 150 }];
function vagar(a, dt, vel){   // (los animales: de a ratos van a otro punto de su lugar, despacio; si alguien los atiende, quietos)
  a.ph += dt;
  if (a.quieta > 0) { a.quieta -= dt; a.moving = false; return; }
  if (a.meta) { const dx = a.meta[0] - a.x, dy = a.meta[1] - a.y, d = Math.hypot(dx, dy), v = 28 * dt; a.moving = true; a.dir = dx < 0 ? 3 : 1; a.walk = (a.walk + dt * 1.2) % 1;
    if (d <= v) { a.x = a.meta[0]; a.y = a.meta[1]; a.meta = null; a.moving = false; const f = a.alLlegar; a.alLlegar = null; if (f) f(); } else { a.x += dx / d * v; a.y += dy / d * v; } return; }
  if (!a.moving) { a.espera -= dt; a.munch = (Math.sin(a.ph * .9) + 1) / 2; if (a.espera <= 0) { a.tx = rnd(a.area.x, a.area.x + a.area.w); a.ty = rnd(a.area.y, a.area.y + a.area.h); a.moving = true; } return; }
  const dx = a.tx - a.x, dy = a.ty - a.y, d = Math.hypot(dx, dy), v = vel * dt; a.dir = dx < 0 ? 3 : 1; a.walk = (a.walk + dt * vel / 18) % 1;
  if (d <= v) { a.moving = false; a.espera = rnd(2, 7); } else { a.x += dx / d * v; a.y += dy / d * v; } }
// (el carrito: dónde se engancha el caballo —delante—, los asientos, y por dónde se sube)
const enganche = () => { const { A: Ax } = O.cartAxes(CARRO.c8); return [CARRO.x + Ax[0] * 46, CARRO.y + Ax[1] * 46 * 1.8]; };
const asiento = k => O.cartSeat(CARRO.x, CARRO.y, CARRO.c8, k);
const subida = k => { const { B } = O.cartAxes(CARRO.c8), s = k ? 1 : -1; let p = [CARRO.x + B[0] * 34 * s, CARRO.y + B[1] * 34 * s + 6]; if (!libreA(p[0], p[1])) p = [CARRO.x - B[0] * 34 * s, CARRO.y - B[1] * 34 * s + 6]; if (!libreA(p[0], p[1])) p = [CARRO.x, CARRO.y + 24]; return p; };
const quienVaEn = k => GENTE.find(P => P.carro === k);

// ---------------------------------------------------------------- por dónde se camina
const dentroDe = (b, x, y, m = 5) => x > b.x0 - m && x < b.x1 + m && y > b.y0 - m && y < b.y1 + m;
// (afuera, como en el juego —blockedOut: el agua, las casas, las cercas, los troncos, la bomba—, y además el carrito y los animales grandes)
function bloqueadoMapa(x, y){ return x < 16 || y < 40 || x > O.WW - 16 || y > O.WH - 8 || O.inLake(x, y, 6) || O.inBrook(x, y, 2) || O.inSea(x, y, 4) || O.inHouses(x, y, 2) || O.nearFence(x, y) || O.treesNear(x, y).some(t => Math.hypot(t.x - x, (t.y - y) * 1.6) < 11 * t.s) || Math.hypot(x - PUMP.x, y - PUMP.y) < 9; }
function libreA(x, y, sinCarro){
  if (bloqueadoMapa(x, y)) return false;
  if (!sinCarro && Math.hypot(x - CARRO.x, (y - CARRO.y) * 1.4) < 26) return false;
  if (!sinCarro && CARRO.enganchado) { const [hx, hy] = enganche(); if (Math.hypot(x - hx, (y - hy) * 1.6) < 16) return false; }
  if (!CARRO.enganchado && Math.hypot(x - CABALLO.x, (y - CABALLO.y) * 2) < 18) return false;
  return Math.hypot(x - VACA.x, (y - VACA.y) * 2) >= 18; }
const libre = (pz, x, y) => pz === 'afuera' ? libreA(x, y) : x > 8 && x < W - 8 && y > MURO + 6 && y < H - 6 && !PIEZAS[pz].obst.some(b => dentroDe(b, x, y));
const ve = (pz, a, b, lib = (x, y) => libre(pz, x, y)) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4); for (let k = 1; k < n; k++) if (!lib(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n)) return false; return true; };
// (afuera, el camino: A* en una grilla —de 8 px, o 16 si es lejos— alrededor de las dos puntas; luego, recto donde se ve)
function caminoAfuera(a, z, lib = libreA){
  if (!lib(...z)) { let m = null; for (let r = 6; r < 120 && !m; r += 6) for (let k = 0; k < 16; k++) { const q = [z[0] + Math.cos(k / 16 * 6.283) * r, z[1] + Math.sin(k / 16 * 6.283) * r]; if (lib(...q)) { m = q; break; } } if (m) z = m; }   // (si allá no se puede, lo más cerca que se pueda)
  if (ve('afuera', a, z, lib)) return [z];
  const M = 220, x0 = Math.min(a[0], z[0]) - M, y0 = Math.min(a[1], z[1]) - M, x1 = Math.max(a[0], z[0]) + M, y1 = Math.max(a[1], z[1]) + M;
  const st = (x1 - x0) * (y1 - y0) / 64 > 90000 ? 16 : 8, nx = Math.ceil((x1 - x0) / st), ny = Math.ceil((y1 - y0) / st), N = nx * ny;
  const cel = (x, y) => Math.max(0, Math.min(nx - 1, Math.round((x - x0) / st))) + nx * Math.max(0, Math.min(ny - 1, Math.round((y - y0) / st)));
  const pt = k => [x0 + (k % nx) * st, y0 + Math.floor(k / nx) * st];
  const ocup = new Int8Array(N).fill(-1), esLibre = k => { if (ocup[k] < 0) { const [x, y] = pt(k); ocup[k] = lib(x, y) ? 1 : 0; } return ocup[k] === 1; };
  const s = cel(...a), f = cel(...z); ocup[s] = 1; ocup[f] = 1;
  const gC = new Float32Array(N).fill(1e9), de = new Int32Array(N).fill(-1), cerr = new Uint8Array(N), h = k => { const [x, y] = pt(k); return Math.hypot(x - z[0], y - z[1]) / st; };
  const heap = [[h(s), s]]; gC[s] = 0;
  const push = it => { heap.push(it); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const r = heap[0], u = heap.pop(); if (heap.length) { heap[0] = u; let i = 0; for (;;) { const l = 2 * i + 1, r2 = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r2 < heap.length && heap[r2][0] < heap[m][0]) m = r2; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return r; };
  let n = 0;
  while (heap.length && n++ < 60000) { const [, k] = pop(); if (cerr[k]) continue; cerr[k] = 1; if (k === f) break;
    const cx = k % nx, cy = Math.floor(k / nx);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const x = cx + dx, y = cy + dy; if (x < 0 || y < 0 || x >= nx || y >= ny) continue; const q = x + nx * y;
      if (cerr[q] || !esLibre(q) || (dx && dy && (!esLibre(cx + dx + nx * cy) || !esLibre(cx + nx * (cy + dy))))) continue;
      const c = gC[k] + (dx && dy ? 1.414 : 1); if (c < gC[q]) { gC[q] = c; de[q] = k; push([c + h(q), q]); } } }
  if (de[f] < 0) return [z];
  const ps = []; for (let k = f; k !== s && k >= 0; k = de[k]) ps.unshift(pt(k)); ps[ps.length - 1] = z;
  const out = []; let cur = a, i = 0;   // (de cada punto, al más lejano que se ve)
  while (i < ps.length) { let j = ps.length - 1; while (j > i && !ve('afuera', cur, ps[j], lib)) j--; out.push(ps[j]); cur = ps[j]; i = j + 1; }
  return out; }

// ---------------------------------------------------------------- caminar, y las posturas con sus transiciones
const SALIR = { sentada: ['levantarse'], agachada: ['enderezarse'], sentada_suelo: ['pararse_del_suelo'], acostada: ['incorporarse', 'pararse_del_suelo'] };
const ENTRAR = { sentada: ['sentarse'], agachada: ['agacharse'], sentada_suelo: ['sentarse_en_el_suelo'], acostada: ['sentarse_en_el_suelo', 'acostarse'] };
function cortar(P){   // (deja lo que estaba haciendo —el gesto, la acción; y la otra, su parte—; la postura queda)
  if (P.g?.alCortar) P.g.alCortar(P.g.t); const Q = P.g?.par; if (Q && Q.g?.nombre === PAR[P.g.nombre]) Q.g = null; P.g = null; P.clip = null; }
function terminarTrans(P){   // (la transición de ahora, de una vez hasta el final)
  if (!P.trans) return; P.tcola = []; P.trans.t = 1e9; const f = P.tfin; P.tfin = null; transAvanza(P, 0); return f; }
function ponerPostura(P, post, luego){
  terminarTrans(P);
  cortar(P);
  const de = P.post, cola = de ? SALIR[de].slice() : [];
  if (post && post !== de) cola.push(...ENTRAR[post]); else if (post === de) cola.length = 0;
  if (!cola.length) { if (luego) luego(); return; }
  P.tcola = cola; P.tdest = post || null; P.tfin = luego || null; P.post = null; P.trans = { n: P.tcola.shift(), t: 0, de }; P.cola = []; P.mov = false; }
function transAvanza(P, dt){
  const T = P.trans; if (!T) return; T.t += dt;
  if (P.carro != null) { if (T.t >= E.TRANSICIONES[T.n].dur) P.trans = null; return; }
  if (T.t < E.TRANSICIONES[T.n].dur) return;
  if (P.tcola.length) { P.trans = { n: P.tcola.shift(), t: 0, de: T.de }; return; }
  P.trans = null; P.post = P.tdest;
  if (!P.post && P.sentadaEn) { const s = P.sentadaEn; P.sentadaEn = null; const pz = P.pieza; for (const dy of [16, -16, 24]) if (libre(pz, s.x, s.y + dy)) { P.y = s.y + dy; break; } }
  const f = P.tfin; P.tfin = null; if (f) f(); }
// (ir a un punto: de pie primero; si va en el carrito, bajarse; por el camino; al llegar, «luego»)
function ir(P, x, y, luego = null){
  if (P.carro != null) return bajarse(P, () => ir(P, x, y, luego));
  if (P.post || P.trans) return ponerPostura(P, null, () => ir(P, x, y, luego));
  cortar(P); P.luego = luego; P.cola = [];
  const pts = P.pieza === 'afuera' ? caminoAfuera([P.x, P.y], [x, y]) : camino(P.pieza, [P.x, P.y], [x, y]);
  for (const w of pts) P.cola.push({ x: w[0], y: w[1] });
  let L = 0, a = [P.x, P.y]; for (const w of pts) { L += Math.hypot(w[0] - a[0], w[1] - a[1]); a = w; } P.corre = L > LEJOS_CORRE;
  if (!P.cola.length && luego) { P.luego = null; luego(); } }
function irPuerta(P, a, luego){ const d = PIEZAS[P.pieza].puertas[a]; if (!d) return; ir(P, d.en[0], d.en[1], () => cruzar(P, a, luego)); }
function cruzar(P, a, luego){
  if (!PIEZAS[a]) return;
  const de = P.pieza, e = PIEZAS[a].puertas[de] || PIEZAS[a].puertas.cocina; P.pieza = a; P.x = e.en[0]; P.y = e.en[1]; P.cola = [];
  P.ang = a === 'afuera' ? 180 : P.ang;
  if (luego) luego(); }
function paso(P, dt){
  if (!P.cola.length) { P.mov = false; return; }
  const w = P.cola[0], dx = w.x - P.x, dy = w.y - P.y, d = Math.hypot(dx, dy), v = (P.corre ? CORRE : VEL) * dt;
  P.mov = true; P.ang = (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360;
  if (d <= v) { P.x = w.x; P.y = w.y; P.cola.shift(); if (!P.cola.length) { P.mov = false; P.corre = false; const f = P.luego; P.luego = null; if (f) f(); } }
  else { P.x += dx / d * v; P.y += dy / d * v; }
  P.fase = (P.fase + dt / E.marcha(P.av, P.corre ? 'correr' : 'caminar').T) % 1; }
// (las flechas: camina derecho, sin atravesar nada; en una puerta, pasa; en el carrito, lo lleva)
const teclas = new Set();
addEventListener('keydown', e => { const k = e.key.toLowerCase(); if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(k)) { teclas.add(k); e.preventDefault(); } if (k === ' ') { saltar(YO); e.preventDefault(); } });
addEventListener('keyup', e => teclas.delete(e.key.toLowerCase()));
function flechas(dt){
  let dx = 0, dy = 0; for (const k of teclas) { if (k === 'arrowleft' || k === 'a') dx--; if (k === 'arrowright' || k === 'd') dx++; if (k === 'arrowup' || k === 'w') dy--; if (k === 'arrowdown' || k === 's') dy++; }
  if (!dx && !dy) return false;
  const P = YO, l = Math.hypot(dx, dy);
  if (P.carro === 0) { const q = [CARRO.x + dx / l * 30, CARRO.y + dy / l * 30]; if (libreCarro(...q)) { CARRO.meta = q; CARRO.ruta = [q]; } return true; }
  if (P.carro != null) return false;
  if (P.post || P.trans) { if (!P.trans) ponerPostura(P, null); return true; }
  cortar(P); P.cola = []; P.luego = null;
  const v = VEL * dt, nx = P.x + dx / l * v, ny = P.y + dy / l * v;
  P.ang = (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360; P.mov = true; P.corre = false; P.fase = (P.fase + dt / E.marcha(P.av, 'caminar').T) % 1;
  for (const [a, d] of Object.entries(PIEZAS[P.pieza].puertas)) if (Math.hypot(nx - d.en[0], ny - d.en[1]) < 12 && Math.hypot(nx - d.fuera[0], ny - d.fuera[1]) < Math.hypot(d.en[0] - d.fuera[0], d.en[1] - d.fuera[1]) + 2) { cruzar(P, P.pieza === 'afuera' ? 'cocina' : a); return true; }
  if (libre(P.pieza, nx, ny)) { P.x = nx; P.y = ny; } else if (libre(P.pieza, nx, P.y)) P.x = nx; else if (libre(P.pieza, P.x, ny)) P.y = ny;
  return true; }

// ---------------------------------------------------------------- hacer algo: gestos del motor, acciones del 3D, saltar
function sitioPara(P, junto, sentada){
  const f = PIEZAS[P.pieza].sitios[junto]; if (!f) return null;
  let s = f(P.q, sentada);
  // (la silla de la mesa: la suya —Ana, la de Ana—; si está ocupada, la otra)
  if (sentada && junto === 'mesa') { const ocupa = s2 => GENTE.some(o => o !== P && o.pieza === P.pieza && o.sentadaEn && Math.hypot(o.x - s2.x, o.y - s2.y) < 6); if (ocupa(s)) s = f(P.q === 'ana' ? 'diana' : 'ana', true); }
  if (!sentada) { const ocupa = GENTE.some(o => o !== P && o.pieza === P.pieza && Math.hypot(o.x - s.x, o.y - s.y) < 14); if (ocupa) s = { ...s, x: s.x + 22 }; }
  return s; }
function gesto(P, nombre, op = {}){   // (el gesto mismo, aquí y ahora: con quién, y qué pasa al terminar o al cortarlo)
  P.g = { nombre, C: GE.clip(P.av, nombre, op.con), t: 0, fin: op.fin, alCortar: op.alCortar, dur: op.dur, par: op.par }; P.clip = null; }
function hacer(P, nombre, junto, op = {}){
  const G = GE.GESTOS[nombre], sentada = nombre === 'p:sentada' || G?.postura === 'sentada';
  if (P.carro != null) return bajarse(P, () => hacer(P, nombre, junto, op));
  const empezar = () => { if (!nombre.startsWith('p:')) gesto(P, nombre, op); };
  if (junto) {   // (con un mueble de la pieza: ir hasta él; sentada, sentarse —con su transición— y luego el gesto)
    const s = sitioPara(P, junto, sentada); if (!s) return;
    if (P.post === 'sentada' && P.sentadaEn && Math.hypot(P.sentadaEn.x - s.x, P.sentadaEn.y - s.y) < 4) { cortar(P); empezar(); return; }   // (ya está sentada ahí: solo cambia el gesto)
    return ir(P, s.x, s.y + (sentada ? 12 : 0), () => { P.ang = angDir(s.dir); if (sentada) { P.x = s.x; P.y = s.y; P.sentadaEn = s; ponerPostura(P, 'sentada', empezar); } else empezar(); }); }
  // (sin mueble: de pie —o sentada en un banquito, si el gesto lo trae—)
  if (P.post && !(P.post === 'sentada' && sentada)) return ponerPostura(P, null, () => hacer(P, nombre, null, op));
  cortar(P); empezar(); }
function accion(P, nombre, op = {}){   // (una acción del 3D —movimientos.js—: de pie)
  if (P.carro != null) return bajarse(P, () => accion(P, nombre, op));
  if (P.post || P.trans) return ponerPostura(P, null, () => accion(P, nombre, op));
  const M = MOV[nombre]; if (!M) return; cortar(P); P.cola = []; P.clip = { M, t: 0, nombre, fin: op.fin }; }
const BN_PARECIDO = { happy: 'childish', 'not-confident': 'old', proud: 'normal', tired: 'old' };
function accionBN(P, nombre){   // (las de Bandai Namco, en el estilo de quien las hace —o el más parecido, o el normal—)
  const AB = window.AccionesBN; if (!AB) return;
  let e = (E.estiloDe(P.av, 'caminar') || '').replace(/^bn_/, ''); e = [e, BN_PARECIDO[e], 'normal'].find(x => x && AB[nombre + '|' + x]); if (!e) return;
  const clave = nombre + ' 🎞 ' + e; MOV[clave] ||= { ...AB[nombre + '|' + e] }; accion(P, clave); }
function saltar(P){ if (!P.post && !P.trans && P.carro == null && MOV.saltar) { cortar(P); P.clip = { M: MOV.saltar, t: 0, nombre: 'saltar' }; } }
function avanzaHacer(P, dt){
  if (P.g) { P.g.t += dt; const C = P.g.C; if ((!C.repite && P.g.t >= C.cuadros.length / C.fps) || (P.g.dur && P.g.t >= P.g.dur)) { const f = P.g.fin; P.g = null; if (f) f(); } }
  if (P.clip) { P.clip.t += dt; const M = P.clip.M; if (P.clip.t >= M.cuadros.length / M.fps) { const f = P.clip.fin; P.clip = null; if (f) f(); } } }
// (con la otra: ir a su lado, mirarse, y cada una su parte —hablar / escuchar, entregar / recibir, pedir perdón / perdonar—)
function conQuien(av, av2){ const a = E.armar(av, E.POSTURAS.de_pie), b = E.armar(av2, E.POSTURAS.de_pie); return { lejos: 25, dz: b.pecho[2] - a.pecho[2], mira: Math.atan2(a.cabeza[2] - b.cabeza[2], 25) * 180 / Math.PI }; }
function conOtra(P, nombre, fin){
  const Q = otraDe(P); if (!Q) return;
  const lado = P.x < Q.x ? -1 : 1, cand = [[Q.x + lado * 24, Q.y], [Q.x - lado * 24, Q.y], [Q.x, Q.y + 18]].find(([x, y]) => libre(P.pieza, x, y)) || [P.x, P.y];
  const empezar = () => { if (Q.post || Q.trans) return ponerPostura(Q, null, empezar); cortar(Q); Q.cola = [];
    P.ang = angA(P, Q); Q.ang = angA(Q, P);
    gesto(P, nombre, { con: conQuien(P.av, Q.av), dur: 5, par: Q, fin: () => { if (Q.g?.nombre === PAR[nombre]) Q.g = null; fin?.(Q); } }); if (PAR[nombre]) gesto(Q, PAR[nombre], { con: conQuien(Q.av, P.av) }); };
  ir(P, cand[0], cand[1], empezar); }
// (dejar en el suelo lo que tiene en la mano, recoger algo del suelo)
function dejar(P){ const k = P.mano; if (!k) return; hacer(P, 'dejar', null, { fin: () => { if (P.mano === k) { SUELO.push({ k, pieza: P.pieza, x: P.x + (Math.sin(P.ang * Math.PI / 180) * 10), y: P.y + 4 }); P.mano = null; } } }); }
function recogerDelSuelo(P, it){ ir(P, it.x, it.y + 8, () => { P.ang = 0; hacer(P, 'recoger', null, { fin: () => { const i = SUELO.indexOf(it); if (i >= 0 && !P.mano) { SUELO.splice(i, 1); P.mano = it.k; } } }); }); }

// ---------------------------------------------------------------- afuera: la vaca, el caballo y el carrito, las gallinas, Pelusa
function junto(P, a, dx, dy, mira, luego){   // (ir al lado de un animal —que se quede quieto un rato— y mirarlo)
  a.quieta = 6; a.moving = false; let x = a.x + dx, y = a.y + dy; if (!libreA(x, y)) { x = a.x - dx; }
  ir(P, x, y, () => { P.ang = mira ?? angA(P, a); a.quieta = 4; luego(); }); }
function ordeñar(P){ const d = VACA.dir === 3 ? -1 : 1; junto(P, VACA, -2 * d, 16, 0, () => { VACA.quieta = 1e9; hacer(P, 'ordeñar', null, { alCortar: t => { VACA.quieta = 1; if (t > 4 && !P.mano) { P.mano = 'balde'; avisar('El balde quedó lleno de leche.'); } } }); }); }
function acariciar(P, a, dx){ junto(P, a, dx, 8, null, () => accion(P, 'tocar algo')); }
function darHeno(P, a, dx){ junto(P, a, dx, 12, null, () => { a.quieta = 1e9; a.munch = 1; hacer(P, 'dar_de_comer', null, { alCortar: () => { a.quieta = 3; } }); }); }
function engancharCaballo(P){
  junto(P, CABALLO, (CABALLO.dir === 3 ? -1 : 1) * 22, 10, null, () => accion(P, 'tocar algo', { fin: () => {
    avisar('El caballo va hasta el carrito…'); CABALLO.quieta = 0; CABALLO.meta = enganche(); CABALLO.alLlegar = () => { CARRO.enganchado = true; avisar('Enganchado.'); }; } })); }
function desengancharCaballo(P){
  const [hx, hy] = enganche(); ir(P, hx, hy + 18, () => { P.ang = 0; accion(P, 'tocar algo', { fin: () => {
    const { B } = O.cartAxes(CARRO.c8); CARRO.enganchado = false; CABALLO.x = hx + B[0] * 36; CABALLO.y = hy + Math.abs(B[1]) * 0 + 22; CABALLO.dir = hx > CARRO.x ? 1 : 3; CABALLO.espera = 3; CABALLO.quieta = 2;
    CABALLO.area = { x: CABALLO.x - 40, y: CABALLO.y - 20, w: 80, h: 40 }; } }); }); }
function subirse(P, k){
  const s = subida(k); ir(P, s[0], s[1], () => { if (quienVaEn(k)) return; P.carro = k; P.cola = []; cortar(P);
    P.trans = { n: 'sentarse', t: 0 }; P.tcola = []; P.tdest = null; P.tfin = null; }); }
function bajarse(P, luego){
  if (P.carro == null) return luego?.();
  const k = P.carro, s = subida(k); if (k === 0) CARRO.meta = null;
  P.carro = null; P.trans = null; P.x = s[0]; P.y = s[1]; P.post = null; if (luego) luego(); }
// (por dónde pasa el carrito: más ancho que una persona —el cajón, las ruedas—)
const libreCarro = (x, y) => !bloqueadoMapa(x, y) && !bloqueadoMapa(x - 16, y) && !bloqueadoMapa(x + 16, y) && !bloqueadoMapa(x, y - 10) && !bloqueadoMapa(x, y + 10) && Math.hypot(x - VACA.x, (y - VACA.y) * 2) > 30;
function llevarCarro(x, y){ CARRO.meta = [x, y]; CARRO.ruta = caminoAfuera([CARRO.x, CARRO.y], [x, y], libreCarro); }
function manejar(dt){   // (quien maneja lleva el carrito hasta donde tocó, por un camino por donde quepa; el caballo, adelante)
  CARRO.moving = false; if (!CARRO.meta || !CARRO.enganchado || !quienVaEn(0)) { CARRO.meta = null; CARRO.ruta = null; return; }
  if (!CARRO.ruta) llevarCarro(...CARRO.meta);
  const w = CARRO.ruta[0]; if (!w) { CARRO.meta = null; CARRO.ruta = null; return; }
  const dx = w[0] - CARRO.x, dy = w[1] - CARRO.y, d = Math.hypot(dx, dy), v = 62 * dt;
  if (d > .5) CARRO.c8 = Math.round(((Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360) / 45) % 8;
  if (d <= v) { CARRO.x = w[0]; CARRO.y = w[1]; CARRO.ruta.shift(); } else { CARRO.x += dx / d * v; CARRO.y += dy / d * v; }
  CARRO.moving = true; CARRO.walk = (CARRO.walk + dt * 1.4) % 1; }

// ---------------------------------------------------------------- las fotos (del 3D, al momento, guardadas)
const FW = 72, FH = 96, PIE = 82, ALTO_ANA = 50, MUEBLE = new Set(['mesa', 'silla', 'sofa', 'estufa', 'fregadero', 'ventana', 'cama', 'caja', 'pesebre', 'mantequera', 'vaca', 'heno']);
const MANO = { botella: 'botella', vaso: 'vaso', taza: 'taza', tetera: 'tetera', libro: 'libro', flores: 'flores', balde: 'balde' };
let ALTO = 26, NIT = 1, ACERCAR = 1, FOTOS = new Map(), ESCALA = null;
function escalaBase(){
  if (ESCALA) return ESCALA;
  const c = document.createElement('canvas'); c.width = c.height = 300; const g = c.getContext('2d');
  D.dibujar(g, A.ana, E.POSTURAS.de_pie, { x: 150, y: 260, s: 2, dir: 4, t: 0, sombras: false, sombra: false });
  const d = g.getImageData(0, 0, 300, 300).data; let y0 = 300, y1 = 0;
  for (let y = 0; y < 300; y++) for (let x = 0; x < 300; x++) if (d[(y * 300 + x) * 4 + 3] > 40) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return ESCALA = 2 * ALTO_ANA / Math.max(10, y1 - y0); }
const copia = p => JSON.parse(JSON.stringify(p));
// (la pose de ahora, y su nombre para guardar la foto: el paso —8 cuadros—; la transición, la acción, el gesto —a 10
// cuadros por segundo—; el carrito —manejando, con las riendas—; o quieta, en su postura)
function poseDe(P){
  let p, k;
  if (P.trans) { const T = P.trans, dur = E.TRANSICIONES[T.n].dur, q = Math.min(10, Math.floor(T.t / dur * 10)); p = copia(E.transicion(P.av, T.n, q / 10 * dur, { dir: 4 }).pose); k = T.n + q; }
  else if (P.carro != null) { p = copia(E.POSTURAS.sentada); p.ancla = 'cadera'; k = 'carro';
    if (P.carro === 0 && MOV['llevar las riendas']) { const M = MOV['llevar las riendas'], q = Math.floor(reloj * 5) % 4, f = E.cuadroEn(M, q / 5, true); p.brazos = copia(f.brazos); if (f.cabeza) p.cabeza = copia(f.cabeza); k = 'riendas' + q; } }
  else if (P.clip) { const M = P.clip.M, q = Math.floor(P.clip.t * 10); p = copia(E.cuadroEn(M, q / 10, false)); k = P.clip.nombre + q; }
  else if (P.g) { const C = P.g.C, n = C.cuadros.length, j = C.repite ? Math.floor(P.g.t * C.fps) % n : Math.min(n - 1, Math.floor(P.g.t * C.fps)), q = j - j % 2; p = copia(C.cuadros[q]); k = P.g.nombre + q; }
  else if (P.mov) { const i = Math.floor(P.fase * 8) % 8, m = P.corre ? 'correr' : 'caminar'; p = E.andar(P.av, i / 8, m); k = m + i; }
  else { const post = P.post; p = post ? copia(E.transicion(P.av, ENTRAR[post].at(-1), 99, { dir: 4 }).pose) : copia(E.POSTURAS.de_pie); k = post || 'de_pie'; }   // (quieta en su postura: como queda al final de su transición)
  if (p.objetos) p.objetos = p.objetos.filter(o => !MUEBLE.has(o.cosa));
  if (P.sentadaEn || P.carro != null) p.asiento = null;   // (en la silla, el sofá o el carrito de verdad: sin el banquito del 3D)
  const ob = MANO[P.mano]; if (p.mano) p.mano = p.mano.map(x => x === 'manzana' ? (ob || 'manzana') : x); if (ob && !p.mano?.some(Boolean)) p.mano = [null, ob];
  if (/marea/.test(P.g?.nombre || '')) p.cara = 'mareada';
  return [p, k + '|' + (P.mano || '')]; }
function foto(P, res){
  const [pose, k] = poseDe(P), d = dir3D(P.carro != null ? CARRO.c8 * 45 : P.ang), clave = `${P.q}|${k}|${d}|${res}`;
  let f = FOTOS.get(clave); if (f) return f;
  if (FOTOS.size > 3000) FOTOS = new Map();
  E.ponerCamara(ALTO, 0);
  f = document.createElement('canvas'); f.width = Math.ceil(FW * res); f.height = Math.ceil(FH * res);
  try { D.dibujar(f.getContext('2d'), P.av, pose, { x: f.width / 2, y: PIE * res, s: escalaBase() * res, dir: d, t: 0, sombras: false, sombra: P.carro == null }); } catch (e) { console.warn(e); }
  FOTOS.set(clave, f); return f; }

// ---------------------------------------------------------------- el dibujo
const cv = $('c'), g = cv.getContext('2d');
let ORIGINAL_ON = false, VISTA_PZ = YO.pieza, CAMBIO = -9, MSG = null, reloj = 0, ultimo = performance.now(), ESC = 1, OX = 0, OY = 0, ESTACION = 1;
function avisar(t){ MSG = { t, hasta: performance.now() + 3500 }; }
const BAJA_SENTADA = 14, BAJA_CARRO = 12;   // (sentada en una silla, la foto baja: la cadera en el asiento; en el carrito, en el banco)
function bajaDe(P){
  if (P.carro != null) return BAJA_CARRO;
  if (!P.sentadaEn) return 0;
  const T = P.trans; if (!T) return P.post === 'sentada' ? BAJA_SENTADA : 0;
  const k = Math.min(1, T.t / E.TRANSICIONES[T.n].dur); return BAJA_SENTADA * (T.n === 'sentarse' ? k : T.n === 'levantarse' ? 1 - k : 1); }
function cosaSuelo(c, k, x, y){
  if (k === 'libro') { O.blob(c, [[x - 6, y - 1], [x + 6, y - 2], [x + 7, y - 5], [x - 5, y - 4]], '#8a3a3a'); O.line(c, [[x - 5, y - 2.5], [x + 6, y - 3.5]], '#f4ecd8', 1); }
  else if (k === 'flores') { for (let j = 0; j < 5; j++) { O.line(c, [[x - 4 + j * 2, y], [x - 5 + j * 2.4, y - 6]], '#5e9a3e', 1); O.ell(c, x - 5 + j * 2.4, y - 7, 1.8, 1.6, ['#f08aa0', '#f2c94c', '#a58ad8', '#f08a3a', '#ffd7e8'][j], true); } }
  else if (k === 'balde') { O.blob(c, [[x - 5, y - 9], [x + 5, y - 9], [x + 4, y], [x - 4, y]], '#9db3bf'); O.ell(c, x, y - 9, 5, 1.6, '#f6f2ea', true); }
  else cosa(c, k, x, y); }
function dibujarPersona(c, P, res){
  const x = P.carro != null ? asiento(P.carro)[0] : P.x, y = P.carro != null ? asiento(P.carro)[1] : P.y;
  if (ORIGINAL_ON && O.LOOKS[P.q]) { Object.assign(P.p, { x, y, dir: P.carro != null ? O.c8Dir(CARRO.c8) : dirJuego(P.ang), moving: P.mov, sit: P.post === 'sentada' || P.carro != null || (P.g && GE.GESTOS[P.g.nombre]?.postura === 'sentada'), walk: P.fase * 2 });
    O.drawPerson(c, P.p, reloj); if (P.mano) { const l = P.p.dir === 3 ? -1 : 1; cosaSuelo(c, P.mano, x + l * 8, y - 10 + (P.p.sit ? 9 : 0)); } return; }
  const f = foto(P, res); c.drawImage(f, x - FW / 2, y - PIE + bajaDe(P), FW, FH); }
function flechita(c, P){ const x = P.carro != null ? asiento(P.carro)[0] : P.x, y = (P.carro != null ? asiento(P.carro)[1] : P.y) - 66 + bajaDe(P) + (P.post === 'acostada' ? 44 : P.post ? 20 : 0); c.fillStyle = 'rgba(255,240,200,.95)'; c.beginPath(); c.moveTo(x - 4, y - 6); c.lineTo(x + 4, y - 6); c.lineTo(x, y); c.fill(); }
function personas(L, pz, res){ for (const P of GENTE) if (P.pieza === pz) L.push({ y: P.carro != null ? asiento(P.carro)[1] + 2 : P.y + (P.post === 'sentada' ? 6 : 0), d: () => dibujarPersona(g, P, res) }); }
const CW_ = () => innerWidth, ARRIBA = 66, ABAJO = 92;
function cuadroAfuera(dpr, CW, CH){
  O.otroCuadro(); O.estacion(ESTACION); O.afuera(true);
  const Z = Math.max(1.1, Math.min(3.2, Math.min(CW / (12 * O.T), (CH - ARRIBA - ABAJO) / (9 * O.T)))) * ACERCAR, vw = CW / Z, vh = CH / Z;
  const foco = YO.carro != null ? CARRO : YO, cy = (ARRIBA + (CH - ABAJO)) / 2 / Z;
  const ox = Math.max(0, Math.min(O.WW - vw, foco.x - vw / 2)), oy = Math.max(0, Math.min(O.WH - vh, foco.y - 20 - cy));
  ESC = Z; OX = -ox * Z; OY = -oy * Z;
  g.setTransform(Z * dpr, 0, 0, Z * dpr, -ox * Z * dpr, -oy * Z * dpr);
  O.anaEn(YO.x, YO.y);
  O.sueloPintar(g, ox, oy, vw, vh, reloj, { baldosas: true, fijo: true, vivo: true });
  const enVista = (x, y, m = 80) => x > ox - m && x < ox + vw + m && y > oy - m && y < oy + vh + m * 2, L = [];
  for (const o of [...O.props, ...O.trees, ...O.bushes]) if (enVista(o.x, o.y, 170)) L.push({ y: o.y, d: () => O.drawProp(g, o, reloj, 0) });
  if (enVista(VACA.x, VACA.y)) L.push({ y: VACA.y, d: () => O.drawCow(g, VACA, reloj) });
  for (const h of GALLINAS) if (enVista(h.x, h.y)) L.push({ y: h.y, d: () => O.drawHen(g, h, reloj) });
  if (enVista(GATA.x, GATA.y)) L.push({ y: GATA.y, d: () => { g.save(); g.translate(GATA.x, GATA.y); g.scale(1.6, 1.6); O.drawCat(g, { ...GATA, x: 0, y: 0 }, reloj); g.restore(); } });
  if (!CARRO.enganchado && enVista(CABALLO.x, CABALLO.y)) L.push({ y: CABALLO.y, d: () => O.drawHorse(g, CABALLO, reloj) });
  if (enVista(CARRO.x, CARRO.y, 140)) { const p = { x: CARRO.x, y: CARRO.y, c8: CARRO.c8, walk: CARRO.walk, moving: CARRO.moving }, { A: Ax } = O.cartAxes(CARRO.c8);
    L.push({ y: CARRO.y - 40, d: () => O.drawCartBody(g, p, reloj, 'fondo') }, { y: CARRO.y + 1, d: () => O.drawCartBody(g, p, reloj, 'frente') });
    if (CARRO.enganchado) L.push({ y: CARRO.y + Ax[1] * 46 * 1.8 + 1, d: () => O.drawCartHorse(g, p, reloj) }); }
  for (const s of SUELO) if (s.pieza === 'afuera' && enVista(s.x, s.y)) L.push({ y: s.y - 1, d: () => cosaSuelo(g, s.k, s.x, s.y) });
  const res = Math.max(1, Math.round(Z * dpr * NIT * 2) / 2);
  personas(L, 'afuera', res);
  L.sort((a, b) => a.y - b.y).forEach(o => o.d());
  // (un árbol delante deja verla un poco)
  for (const P of GENTE) if (P.pieza === 'afuera' && O.treesNear(P.x, P.y + 60).some(tr => tr.y > P.y + 4 && Math.abs(tr.x - P.x) < 34 * tr.s && tr.y - P.y < 90 * tr.s)) { g.save(); g.globalAlpha = .5; dibujarPersona(g, P, res); g.restore(); }
  marca(); flechita(g, YO);
  g.globalAlpha = .55; g.fillStyle = g.createPattern(O.paper, 'repeat'); g.fillRect(ox, oy, vw, vh); g.globalAlpha = 1;
  return 'Avonlea · ' + (Math.hypot(YO.x - GG.x, YO.y - GG.y) < 600 ? 'Tejas Verdes' : 'el campo'); }
function marca(){ const w = YO.carro === 0 && CARRO.meta ? { x: CARRO.meta[0], y: CARRO.meta[1] } : YO.cola[YO.cola.length - 1]; if (!w) return; g.strokeStyle = 'rgba(255,250,235,.8)'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(w.x, w.y, 7, 3, 0, 0, Math.PI * 2); g.stroke(); }
function cuadroPieza(dpr, CW, CH, pz){
  O.afuera(false);
  ESC = Math.min(CW / (W + 10), (CH - ARRIBA - ABAJO) / (H + 6)); OX = (CW - W * ESC) / 2; OY = ARRIBA + (CH - ARRIBA - ABAJO - H * ESC) / 2;
  g.setTransform(ESC * dpr, 0, 0, ESC * dpr, OX * dpr, OY * dpr);
  g.save(); g.beginPath(); g.rect(0, 0, W, H); g.clip();
  const S = PIEZAS[pz]; O.hervir(Math.floor(reloj * 4) % 3); O.cocinando(pz === 'cocina' && GENTE.some(P => P.pieza === 'cocina' && /avivar|revolver/.test(P.g?.nombre || '')));
  S.dibujar(g, reloj);
  const res = Math.max(1, Math.round(ESC * dpr * NIT * 2) / 2), L = S.cosas(g);
  for (const s of SUELO) if (s.pieza === pz) L.push({ y: s.y - 1, d: () => cosaSuelo(g, s.k, s.x, s.y) });
  personas(L, pz, res);
  L.sort((a, b) => a.y - b.y).forEach(o => o.d());
  marca(); g.restore();
  g.globalAlpha = .9; g.fillStyle = g.createPattern(O.paper, 'repeat'); g.fillRect(0, 0, W, H); g.globalAlpha = 1;
  flechita(g, YO);
  return 'Tejas Verdes · ' + S.nombre; }
function cuadro(ahora){
  const dt = Math.max(0, Math.min(.1, (ahora - ultimo) / 1000)); ultimo = ahora; reloj += dt;
  if (!flechas(dt)) paso(YO, dt);
  for (const P of GENTE) { if (P !== YO) paso(P, dt); transAvanza(P, dt); avanzaHacer(P, dt); }
  vagar(VACA, dt, 7); GALLINAS.forEach(h => vagar(h, dt, 14)); vagar(GATA, dt, 16); if (!CARRO.enganchado) vagar(CABALLO, dt, 9);
  manejar(dt); for (const P of GENTE) if (P.carro != null) { P.x = CARRO.x; P.y = CARRO.y + 2; }   // (en el carrito, va donde va el carrito)
  if (YO.pieza !== VISTA_PZ) { VISTA_PZ = YO.pieza; CAMBIO = ahora; opciones(); }
  const dpr = window.devicePixelRatio || 1, CW = innerWidth, CH = innerHeight;
  if (cv.width !== Math.round(CW * dpr) || cv.height !== Math.round(CH * dpr)) { cv.width = Math.round(CW * dpr); cv.height = Math.round(CH * dpr); }
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#2a1d14'; g.fillRect(0, 0, cv.width, cv.height);
  const titulo = VISTA_PZ === 'afuera' ? cuadroAfuera(dpr, CW, CH) : cuadroPieza(dpr, CW, CH, VISTA_PZ);
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const fu = 1 - (ahora - CAMBIO) / 300; if (fu > 0) { g.fillStyle = `rgba(20,12,8,${fu})`; g.fillRect(0, 0, CW, CH); }
  g.font = '14px Georgia'; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillStyle = '#f6efdf'; g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 3;
  g.fillText(titulo, VISTA_PZ === 'afuera' ? 10 : OX + 4, VISTA_PZ === 'afuera' ? ARRIBA - 22 : OY - 20); g.shadowBlur = 0;
  if (MSG && ahora < MSG.hasta) { g.font = 'italic 15px Georgia'; const w = g.measureText(MSG.t).width + 24; g.fillStyle = 'rgba(255,250,240,.95)'; g.beginPath(); g.roundRect(CW / 2 - w / 2, ARRIBA + 8, w, 28, 12); g.fill(); g.fillStyle = '#3a2414'; g.textAlign = 'center'; g.fillText(MSG.t, CW / 2, ARRIBA + 15); }
  $('cache').textContent = `Fotos guardadas: ${FOTOS.size}.`;
  if (reloj > 8) $('ayuda').style.opacity = 0;
  requestAnimationFrame(cuadro); }

// ---------------------------------------------------------------- tocar: caminar hasta ahí (o por la puerta; en el carrito, llevarlo)
cv.addEventListener('pointerdown', e => {
  const x = (e.clientX - OX) / ESC, y = (e.clientY - OY) / ESC, P = YO, S = PIEZAS[P.pieza];
  if (P.pieza === 'afuera') {
    if (P.carro === 0) { llevarCarro(x, y); return; }
    if (Math.hypot(x - GG.x, y - (GG.y - 20)) < 26) return irPuerta(P, 'cocina');
    let t = [x, y]; if (!libreA(x, y)) { let m = null; for (let r = 4; r < 90 && !m; r += 4) for (let a = 0; a < 16; a++) { const q = [x + Math.cos(a / 16 * 6.283) * r, y + Math.sin(a / 16 * 6.283) * r]; if (libreA(...q)) { m = q; break; } } if (m) t = m; }
    return ir(P, t[0], t[1]); }
  if (x < -20 || y < -20 || x > W + 20 || y > H + 20) return;
  for (const [a, d] of Object.entries(S.puertas)) { const fx = d.fuera[0], fy = d.fuera[1]; if (Math.hypot(x - d.en[0], y - d.en[1]) < 22 || Math.hypot(x - (d.en[0] + fx) / 2, y - (d.en[1] + fy) / 2) < 22) return irPuerta(P, a); }
  if (P.pieza === 'cocina' && x > 352 && y < O.STAIRS.y) return irPuerta(P, 'escalera');   // (la escalera de la cocina —tocarla: bajar al vestíbulo—)
  let tx = Math.max(10, Math.min(W - 10, x)), ty = Math.max(MURO + 8, Math.min(H - 8, y));
  if (!libre(P.pieza, tx, ty)) { let mejor = null; for (let r = 4; r < 80 && !mejor; r += 4) for (let a = 0; a < 16; a++) { const qx = tx + Math.cos(a / 16 * 6.283) * r, qy = ty + Math.sin(a / 16 * 6.283) * r; if (libre(P.pieza, qx, qy)) { mejor = [qx, qy]; break; } } if (mejor) [tx, ty] = mejor; }
  ir(P, tx, ty); });

// ---------------------------------------------------------------- las barras: lo de aquí (arriba de la de abajo), y lo de siempre
const arriba = $('arriba'), abajo = $('abajo'), barraCerca = $('cerca');
const boton = (barra, txt, f, cls) => { const b = document.createElement('button'); b.textContent = txt; b.onclick = () => { f(); setTimeout(opciones, 50); }; if (cls) b.className = cls; barra.appendChild(b); return b; };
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
  if (cerca(VACA, 130)) { const d = VACA.dir === 3 ? -1 : 1; ops.push(['🐄 ordeñar', () => ordeñar(P)], ['✋ acariciar a la vaca', () => acariciar(P, VACA, 26 * d)], ['🌾 darle heno a la vaca', () => darHeno(P, VACA, 30 * d)]); }
  if (!CARRO.enganchado && cerca(CABALLO, 120)) { const d = CABALLO.dir === 3 ? -1 : 1; ops.push(['🐴 enganchar el caballo al carrito', () => engancharCaballo(P)], ['✋ acariciar al caballo', () => acariciar(P, CABALLO, 26 * d)], ['🌾 darle heno al caballo', () => darHeno(P, CABALLO, 30 * d)]); }
  if (cerca(CARRO, CARRO.enganchado ? 220 : 120)) {
    if (CARRO.enganchado) { if (!quienVaEn(0)) ops.push(['🪜 subirse a manejar', () => subirse(P, 0)]); else if (!quienVaEn(1)) ops.push(['🪜 subirse al lado', () => subirse(P, 1)]);
      if (!quienVaEn(0) && !quienVaEn(1)) ops.push(['🔓 desenganchar el caballo', () => desengancharCaballo(P)]); }
    else if (!cerca(CABALLO, 120)) ops.push(['🐴 traer el caballo', () => engancharCaballo(P)]); }
  if (GALLINAS.some(h => cerca(h, 110))) ops.push(['🌾 echarles maíz a las gallinas', () => { const h = GALLINAS.reduce((a, b) => Math.hypot(a.x - P.x, a.y - P.y) < Math.hypot(b.x - P.x, b.y - P.y) ? a : b); ir(P, h.x, h.y - 26 > P.y ? h.y - 26 : h.y + 26, () => { P.ang = angA(P, h); accion(P, 'lanzar'); }); }]);
  if (cerca(GATA, 90)) ops.push(['🐈 acariciar a Pelusa', () => junto(P, GATA, 16, 6, null, () => ponerPostura(P, 'agachada', () => accion(P, 'tocar algo')))]);
  const cantero = O.BEDS.find(b => Math.hypot(b.x - P.x, b.y - P.y) < 70);
  if (cantero && !P.mano) ops.push(['🌸 cortar flores', () => ir(P, cantero.x, cantero.y + 22, () => { P.ang = 0; hacer(P, 'recoger', null, { fin: () => { if (!P.mano) P.mano = 'flores'; } }); })]);
  if (Math.hypot(P.x - PUMP.x, P.y - PUMP.y) < 70 && !P.mano) ops.push(['💧 sacar agua de la bomba', () => ir(P, PUMP.x - 16, PUMP.y + 8, () => { P.ang = 90; accion(P, 'empujar', { fin: () => { if (!P.mano) { P.mano = 'balde'; avisar('Un balde de agua.'); } } }); })]);
  return ops; }
function opciones(){
  barraCerca.innerHTML = ''; abajo.innerHTML = '';
  const P = YO, pz = P.pieza, ops = pz === 'afuera' ? opsAfuera(P) : [];
  if (pz !== 'afuera') for (const [txt, ge, j] of QUE[pz] || []) if (existe(ge)) ops.push([txt, () => hacer(P, ge, j)]);
  if (P.carro == null) {
    for (const it of SUELO) if (it.pieza === pz && Math.hypot(it.x - P.x, it.y - P.y) < 90 && !P.mano) ops.push([`✋ recoger ${NOMBRE_COSA[it.k] || it.k}`, () => recogerDelSuelo(P, it)]);
    if (P.mano === 'libro') ops.push(['📖 leer', () => hacer(P, 'leer')]);
    if (P.mano) { ops.push([`⬇ dejar ${NOMBRE_COSA[P.mano] || P.mano} en el suelo`, () => dejar(P)]);
      if (pz !== 'afuera' && PIEZAS[pz].sitios.mesa) ops.push([`⬇ dejar ${NOMBRE_COSA[P.mano] || P.mano} en la mesa`, () => { const s = sitioPara(P, 'mesa', false), k = P.mano, poner = () => { (ESTADO_PIEZAS.mesa[pz] ||= []).push(k); P.mano = null; opciones(); }; if (P.post === 'sentada') poner(); else ir(P, s.x, s.y, poner); }]); }
    if (!P.mano && pz !== 'afuera') for (const k of new Set(ESTADO_PIEZAS.mesa[pz] || [])) ops.push([`✋ tomar ${NOMBRE_COSA[k] || k} de la mesa`, () => { const tomar = () => { const l = ESTADO_PIEZAS.mesa[pz], i = l.indexOf(k); if (i >= 0) l.splice(i, 1); P.mano = k; opciones(); }; if (P.post === 'sentada') tomar(); else { const s = sitioPara(P, 'mesa', false); ir(P, s.x, s.y, tomar); } }]);
    const Q = otraDe(P);
    if (Q) { const n = A[Q.q].nombre;
      ops.push([`🗣 hablarle a ${n}`, () => conOtra(P, 'hablar')]);
      if (P.mano) ops.push([`🤲 darle ${NOMBRE_COSA[P.mano] || P.mano} a ${n}`, () => conOtra(P, 'entregar', Q => { if (!Q.mano) { Q.mano = P.mano; P.mano = null; } })]);
      if (Q.mano && !P.mano) ops.push([`🙌 pedirle ${NOMBRE_COSA[Q.mano] || Q.mano}`, () => conOtra(P, 'recibir', Q => { if (!P.mano) { P.mano = Q.mano; Q.mano = null; } })]);
      ops.push(['🙏 pedirle perdón', () => conOtra(P, 'pedir_perdon')], [`🤝 perdonar a ${n}`, () => conOtra(P, 'perdonar')]); }
    for (const [a] of Object.entries(PIEZAS[pz].puertas)) if (PIEZAS[a] && pz !== 'afuera') ops.push([a === 'afuera' ? '🌳 salir afuera' : `🚶 a ${PIEZAS[a].nombre.replace(/ de Tejas Verdes|, al pie de la escalera/, '')}`, () => irPuerta(P, a)]); }
  for (const [t, f] of ops) boton(barraCerca, t, f);
  // (abajo: las posturas —marcada la de ahora—, saltar, las acciones, los gestos del motor, la mano)
  sep(abajo, 'postura:');
  for (const [t, post] of POSTURAS_B) boton(abajo, t, () => ponerPostura(YO, YO.post === post ? null : post), YO.post === post ? 'si' : '');
  boton(abajo, '⤴ saltar', () => saltar(YO));
  sep(abajo, 'acciones:'); for (const [t, n] of ACC) if (MOV[n]) boton(abajo, t, () => accion(YO, n));
  if (window.AccionesBN) { sep(abajo, '🎞'); for (const [t, n] of ACC_BN) boton(abajo, t, () => accionBN(YO, n)); }
  sep(abajo, 'motor:'); for (const [t, n] of MOTOR) if (existe(n)) boton(abajo, t, () => hacer(YO, n));
  boton(abajo, '⏹ quieta', () => { cortar(YO); YO.cola = []; });
  const sel = document.createElement('select'); sel.title = 'en la mano'; for (const [v, n] of [['', '✋ nada en la mano'], ['botella', '🍾 botella'], ['vaso', '🥛 vaso'], ['taza', '☕ taza'], ['tetera', '🫖 tetera'], ['libro', '📖 libro'], ['flores', '💐 flores'], ['balde', '🪣 balde']]) sel.add(new Option(n, v)); sel.value = YO.mano || ''; sel.onchange = () => { YO.mano = sel.value || null; opciones(); }; abajo.appendChild(sel); }
function barraArriba(){
  arriba.innerHTML = '';
  const sel = document.createElement('select'); for (const q of QUIENES) sel.add(new Option('👤 ' + A[q].nombre, q)); sel.value = YO.q;
  sel.onchange = () => { const q = sel.value, P = GENTE.find(P => P.q === q); if (P) YO = P; else { const N = nueva(q, YO.pieza, YO.x + 24, YO.y); if (!libre(N.pieza, N.x, N.y)) N.x -= 48; GENTE.push(N); YO = N; } VISTA_PZ = null; opciones(); barraArriba(); };
  arriba.appendChild(sel);
  const otra = GENTE[(GENTE.indexOf(YO) + 1) % GENTE.length]; if (otra !== YO) boton(arriba, `🔁 ahora ${A[otra.q].nombre}`, () => { YO = otra; VISTA_PZ = null; barraArriba(); });
  const bO = boton(arriba, '🎨 dibujo del juego', () => { ORIGINAL_ON = !ORIGINAL_ON; bO.classList.toggle('si', ORIGINAL_ON); }); bO.classList.toggle('si', ORIGINAL_ON); bO.title = 'las personas con el dibujo del juego original en vez de las fotos del 3D (para comparar)';
  boton(arriba, '⚙', () => $('ajustes').classList.toggle('abierto')); }
$('alto').oninput = () => { ALTO = +$('alto').value; $('vAlto').textContent = ALTO; FOTOS = new Map(); ESCALA = null; };
$('nit').oninput = () => { NIT = +$('nit').value; $('vNit').textContent = NIT; };
$('acercar').oninput = () => { ACERCAR = +$('acercar').value; $('vAcercar').textContent = ACERCAR; };
$('estacion').onchange = () => { ESTACION = +$('estacion').value; };
$('vAlto').textContent = ALTO; $('vNit').textContent = NIT; $('vAcercar').textContent = ACERCAR;
barraArriba(); opciones();
// (lo que se puede hacer cambia con dónde está, lo que tiene en la mano, lo que hay cerca: se revisa a cada rato)
setInterval(() => { const P = YO, k = [P.q, P.pieza, P.mano, P.post, P.carro, CARRO.enganchado, Math.round(P.x / 30), Math.round(P.y / 30), JSON.stringify(ESTADO_PIEZAS.mesa[P.pieza] || []), SUELO.length, GENTE.map(o => o.pieza + Math.round(o.x / 40) + Math.round(o.y / 40) + o.mano).join()].join('|'); if (k !== opciones.k) { opciones.k = k; opciones(); } }, 300);
window.JUGAR = { GENTE, yo: () => YO, ponerYo: q => { YO = GENTE.find(P => P.q === q) || YO; barraArriba(); opciones(); }, hacer: (g, j) => hacer(YO, g, j), ir: (x, y) => ir(YO, x, y), irPuerta: a => irPuerta(YO, a), fotos: () => FOTOS.size,
  ops: () => [...barraCerca.querySelectorAll('button')].map(b => b.textContent), tocar: txt => [...document.querySelectorAll('button')].find(b => b.textContent.startsWith(txt))?.click(),
  VACA, CABALLO, CARRO, SUELO, GG, BARN, accion: n => accion(YO, n), postura: p => ponerPostura(YO, p) };
requestAnimationFrame(cuadro);

#!/usr/bin/env node
/* EL VERIFICADOR DE VISTAS: al girar la cámara, ¿cada mueble se queda en su sitio, con su forma, y tapa a lo que debe?
   En cada pieza de la casa, con quien juega en varios lugares, gira la cámara alrededor (dos alturas) y en cada vista mira:
     sitio   dónde se dibujan las esquinas de cada mueble —abajo y arriba— contra dónde caen de verdad, con la perspectiva
             del piso y los muros. Si se separan más de 2 px, el mueble «se mueve» al girar o pierde sus proporciones
     orden   de cada dos muebles (y cada mueble y la persona) que se tapan en la pantalla: hay una recta en el piso que los separa, y el que está del
             lado del ojo va delante. Si se dibujó al revés, uno sale sobrepuesto al otro
   Uso: node tools/cuerpo/revisar_vistas.js [pieza,pieza…]   (sale con error si hay algo que arreglar) */
const { chromium } = require('playwright'), path = require('path');
const PIEZAS = process.argv[2]?.split(',') || ['cocina', 'sala', 'cuarto_de_estar', 'pieza_matthew', 'escalera', 'despensa', 'pieza', 'pieza_marilla', 'cuarto_de_huespedes', 'pasillo', 'cuarto_de_costura', 'cuarto_de_la_cocina'];
async function mira(b, id){
  const p = await b.newPage({ viewport: { width: 700, height: 500 } }), err = []; p.on('pageerror', e => err.push(e.message));
  await p.addInitScript(() => { window.requestAnimationFrame = () => 0; }); await p.goto('file://' + path.join(__dirname, 'jugar.html')); await p.waitForTimeout(300);
  const r = await p.evaluate(id => {
    const pz = CASA.piezas.find(q => q.id === id); if (!pz) return { vistas: 0, sitio: [], orden: [] };
    VIVO.corre = false; for (const P of AGENTES) P.lejos = true; JUG.area = 'piso' + pz.piso; JUG.lift = pz.piso ? CASA.ALTO : 0; const zA = JUG.lift;
    let anota = null;
    const m0 = D.mueble; D.mueble = (g, ob, o, L, d) => { const n = L?.length; m0(g, ob, o, L, d); if (anota && L && ob.huella && ob.lugar === id) anota.push({ ob, o, items: L.slice(ob.metida ? n + 1 : n) }); };
    const dib = D.dibujar; let yoD = null; D.dibujar = (g, av, pose, o) => { const n = o.partes?.length, r = dib(g, av, pose, o); if (anota && o.partes) yoD = o.partes.slice(n); return r; };
    const { casco, seTapan, delante } = D, esq = ob => (h => D.esquinas(ob.en, ob.giro, h.c, h.h))(D.huellaDe(ob));   // (la silla guardada bajo la mesa: su respaldo)
    const sitio = {}, orden = {}; let vistas = 0;
    const L = []; for (let x = pz.x + 10; x < pz.x + pz.w - 8; x += 14) for (let y = pz.y + 10; y < pz.y + pz.h - 8; y += 14) if (cabeEn(pz, x, y)) L.push([x, y]);
    const sitios = L.length ? [0, .3, .6, .99].map(k => L[Math.floor(k * L.length)]) : [];
    for (const q of new Set(sitios)) for (const alto of [22, 42]) for (let giro = 0; giro < 360; giro += 30) {
      [JUG.x, JUG.y] = CASA.enPlano(0, ...q); JUG.rumbo = 180; JUG.modo = 'libre'; JUG.ir = null; moverCamara(alto, giro); reloj += .05; ultDt = .05; paso(.02); anota = []; dibujar(); const T = anota; anota = null; vistas++;
      const v = VISTA_TOQUE; if (!v.ojo) continue; const G = { ...E.camara }; E.ponerCamara(v.alto * 180 / Math.PI, v.giro * 180 / Math.PI);
      const real = p => { const q = E.desdeOjo(v, p); return [v.sx + q[0] * v.s, v.sy + q[1] * v.s]; }, ve = p => E.profDe(v, p) > 12;
      for (const t of T) { t.alto = t.ob.alto || D.ALTOS[t.ob.cosa] || 20; t.es = esq(t.ob); const P = D.proyeccion(t.o, t.o.s); t.todo = t.es.flatMap(([x, y]) => [0, t.alto].map(z => [x, y, z + zA])); t.ve = t.todo.every(ve); if (!t.ve) continue; t.casco = casco(t.todo.map(real));
        const e = Math.max(...t.todo.map(p => { const a = real(p), b = P([p[0], p[1], p[2] - zA]); return a[0] < 0 || a[0] > W || a[1] < 0 || a[1] > H ? 0 : Math.hypot(a[0] - b[0], a[1] - b[1]); })); if (e > 2) { const s = sitio[t.ob.id] ||= { n: 0, px: 0 }; s.n++; s.px = Math.max(s.px, Math.round(e)); } }
      const yoT = { ob: { id: 'quien juega' }, es: D.esquinas([JUG.x, JUG.y], 0, [0, 0], [3.5, 3.5]), items: yoD, ve: true }; yoT.casco = casco(yoT.es.flatMap(([x, y]) => [0, 40].map(z => real([x, y, z + zA]))));
      const U = [...T.filter(t => t.ve), yoT];
      for (let i = 0; i < U.length; i++) for (let j = 0; j < i; j++) { const A = U[i], B = U[j], px = seTapan(A.casco, B.casco); if (px < 6) continue; const f = delante(A.es, B.es, v.ojo); if (!f) continue;
        const [X, Y] = f > 0 ? [A, B] : [B, A]; const med = t => t.items.reduce((a, b) => a + b.d, 0) / t.items.length; if (med(X) < med(Y)) { const k = X.ob.id + ' debía ir delante de ' + Y.ob.id, s = orden[k] ||= { n: 0, px: 0, giro, alto, q }; s.n++; if (px > s.px) Object.assign(s, { px: Math.round(px), giro, alto, q: q.map(Math.round) }); } }
      E.ponerCamara(G.alto, G.giro); }
    return { vistas, sitio, orden }; }, id);
  await p.close(); return { id, err, ...r }; }
(async () => { const b = await chromium.launch(); let mal = 0; const cola = [...PIEZAS];
  await Promise.all([0, 1, 2, 3].map(async () => { for (let id; (id = cola.shift());) { const r = await mira(b, id); const S = Object.entries(r.sitio), O = Object.entries(r.orden).sort((a, b) => b[1].n * b[1].px - a[1].n * a[1].px); mal += S.length + O.length + r.err.length;
    console.log(`${S.length + O.length + r.err.length ? '✘' : '✔'} ${id}: ${r.vistas} vistas`); for (const e of r.err) console.log('   error: ' + e); for (const [k, v] of S) console.log(`   sitio  ${k}: corrido hasta ${v.px} px, en ${v.n} vistas`); for (const [k, v] of O) console.log(`   orden  ${k}: en ${v.n} vistas (se tapan ${v.px} px; giro ${v.giro}, alto ${v.alto}, desde ${v.q})`); } }));
  await b.close(); console.log(mal ? `${mal} cosas que arreglar` : 'Cada cosa en su sitio, y nada sobrepuesto.'); process.exitCode = mal ? 1 : 0; })();

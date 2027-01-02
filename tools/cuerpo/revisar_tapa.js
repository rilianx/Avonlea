#!/usr/bin/env node
/* QUÉ TAPA A QUÉ: que no se vea lo que está detrás. Hace correr una escena y, en cada cuadro que mira, tira una recta del ojo de la
   cámara a la cabeza, el pecho, las manos, los codos, las rodillas y los pies de cada persona, y compara lo que de verdad hay en el camino
   con lo que quedó pintado encima en ese punto de la pantalla:
     encima    algo que está detrás —un mueble, otra persona, un muro— quedó pintado sobre ella
     a través  algo macizo que está delante no la tapa: se ve a través
   (revisar_vistas.js mira los muebles quietos, desde todos los ángulos; este, la gente, moviéndose, con la cámara que de verdad se usa)
     node tools/cuerpo/revisar_tapa.js te|rachel|manana [--cada .5] [--partes 4] [--foto carpeta]
     node tools/cuerpo/revisar_tapa.js juego [--partes 4] [--foto carpeta]     la casa viviendo sola, a cuatro horas del día: va a donde
       está cada uno, y lo mira —a él y a quien esté con él— desde ocho lados */
'use strict';
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), a = process.argv.slice(2), op = (k, d) => a.includes('--' + k) ? a[a.indexOf('--' + k) + 1] : d;
const ESC = a[0] && !a[0].startsWith('--') ? a[0] : 'te', CADA = +op('cada', .5), PARTES = +op('partes', 4), FOTO = op('foto', null);
// (corre en la página) cada pieza que se pinta sabe de quién es; después de pintar el cuadro, se pregunta en cada punto
const vigia = () => {
  const R = window.TAPA = { on: false, mal: [], puntos: 0 }, m0 = D.mueble, d0 = D.dibujar, sinP = f => { const q = E.perspectiva(null); try { return f(); } finally { E.perspectiva(q); } }; let gente = [];
  const marca = (L, n, k) => { for (let i = n; i < L.length; i++) L[i].de_ = k; };
  D.mueble = (g, ob, o, L, d) => { const n = L?.length; m0(g, ob, o, L, d); if (L) marca(L, n, { m: ob }); };
  D.dibujar = (g, av, pose, o) => { const n = o.partes?.length, r = d0(g, av, pose, o); if (o.partes && R.on) { const P = { av, r, o: { ...o }, pose }; gente.push(P); marca(o.partes, n, { p: P }); } return r; };
  const pl = pintarLista;
  const roza = (A, u, Q, infla, z0, z1) => { let a = 0, b = 1; const pon = (p, d, lo, hi) => { if (Math.abs(d) < 1e-6) { if (p < lo || p > hi) b = -1; return; } let t0 = (lo - p) / d, t1 = (hi - p) / d; if (t0 > t1) [t0, t1] = [t1, t0]; a = Math.max(a, t0); b = Math.min(b, t1); };   // (una recta contra una caja girada)
    const C = Math.cos(Q.g), S = Math.sin(Q.g), dx = A[0] - Q.en[0], dy = A[1] - Q.en[1]; pon(dx * C + dy * S - Q.c[0], u[0] * C + u[1] * S, -Q.h[0] - infla, Q.h[0] + infla); pon(dy * C - dx * S - Q.c[1], u[1] * C - u[0] * S, -Q.h[1] - infla, Q.h[1] + infla); pon(A[2], u[2], z0 - infla, z1 + infla); return b > a ? [a, b] : null; };
  const MACIZO = { caja: m => [0, m.alto], estufa: m => [4, 20], cama: m => [9, m.alto || 14], fregadero: m => [6, 20], mesa: m => [(m.alto || 25) - 1.6, m.alto || 25] };
  pintarLista = (L, x) => { pl(L, x); if (!R.on) { gente = []; return; }
    const per = E.perspectiva(), g1 = g.getTransform(), nom = Object.fromEntries(Object.entries(A).map(([k, v]) => [v.nombre, k]));
    const borde = typeof franja === 'function' ? franja() : 4;   // (bajo las franjas negras no se ve)
    for (const P of gente) { const { r, o } = P, z = o.dz || 0, pts = { cabeza: r.cabeza, pecho: r.pecho }; for (const l of [0, 1]) { const s = l ? ' der.' : ' izq.'; for (const [k, n] of [['mano', 'mano'], ['codo', 'codo'], ['rodilla', 'rodilla'], ['talon', 'pie']]) if (r[k]?.[l]) pts[n + s] = r[k][l]; }
      const suyos = L.map((q, i) => q.de_?.p === P ? i : -1).filter(i => i >= 0); if (!suyos.length) continue;
      for (const [parte, p] of Object.entries(pts)) { const q = sinP(() => E.pantalla(p)), X = o.x + q[0] * o.s, Y = o.y + q[1] * o.s; if (X < 4 || Y < borde || X > W - 4 || Y > H - borde) continue; R.puntos++;
        const B = [p[0], p[1], p[2] + z], ojo = per ? per.ojo : [B[0] + E.VISTA[0] * 2000, B[1] + E.VISTA[1] * 2000, B[2] + E.VISTA[2] * 2000], u = B.map((v, i) => v - ojo[i]), lar = Math.hypot(...u);
        const toca = it => { g.save(); g.beginPath(); g.rect(X - 1.5, Y - 1.5, 3, 3); g.clip(); g.clearRect(X - 2, Y - 2, 4, 4); g.globalAlpha = 1; try { it.f(); } catch {} g.restore(); g.setTransform(g1); return g.getImageData(Math.round(X * g1.a), Math.round(Y * g1.d), 1, 1).data[3] > 200; };
        let yo_ = -1; for (let k = suyos.length - 1; k >= 0; k--) if (toca(L[suyos[k]])) { yo_ = suyos[k]; break; } if (yo_ < 0) continue;
        const enc = new Map(); for (let i = yo_ + 1; i < L.length; i++) { const k = L[i].de_; if (k?.p === P) continue; const id = k?.m || k?.p || 'casa'; if (!k && String(L[i].f).includes('Desenfoque')) continue; if (!enc.has(id) && toca(L[i])) enc.set(id, k || null); }   // (el fondo desenfocado es una capa: la gente de atrás va adentro)
        const pz = typeof piezaDe === 'function' ? CASA.piezas.find(z => { const [a, b] = CASA.delPlano(B[0], B[1]); return z.piso * CASA.ALTO === z && a > z.x && a < z.x + z.w; }) : null;
        const dig = (tipo, que, det) => R.mal.push({ s: typeof S !== 'undefined' ? +S.toFixed(2) : 0, q: nom[P.av.nombre] || P.av.nombre, parte, tipo, que, det, x: Math.round(X), y: Math.round(Y) });
        const caja = m => { const h = D.huellaDe(m); return h && { en: m.en, g: (m.giro || 0) * Math.PI / 180, c: h.c, h: h.h }; }, zm = m => m.en[2] || 0;
        for (const [id, k] of enc) { if (id === 'casa') { const cu = R.cuarto?.(ojo, B); if (cu) dig('encima', 'la casa', ''); continue; }
          if (k.m) { const Q = caja(k.m); if (!Q || (k.m.lugar && R.otra?.(k.m, B))) continue; if (k.m.cosa === 'estufa' && roza(ojo, u, Q, 2, 0, 200)) continue; if (!roza(ojo, u, Q, 2, zm(k.m), zm(k.m) + Math.max(k.m.cosa === 'cama' ? 34 : 0, k.m.alto || 0, D.ALTOS[k.m.cosa] || 20) + (k.m.cosa === 'mesa' ? 14 : 4))) dig('encima', k.m.id || k.m.cosa); }
          else { const c = k.p.r.cadera, t = Math.max(0, Math.min(1, ((c[0] - ojo[0]) * u[0] + (c[1] - ojo[1]) * u[1]) / (u[0] * u[0] + u[1] * u[1]))), d = Math.hypot(ojo[0] + u[0] * t - c[0], ojo[1] + u[1] * t - c[1]); if (t > .999 && Math.hypot(B[0] - c[0], B[1] - c[1]) > 14 || d > 20) dig('encima', nom[k.p.av.nombre] || k.p.av.nombre); } }
        for (const Z of gente) if (Z !== P && Z.o.dz === o.dz && !enc.has(Z)) { const c = Z.r.cadera, h = Z.r.pecho, c1 = [c[0], c[1], c[2] + (Z.o.dz || 0)], t = ((c[0] - ojo[0]) * u[0] + (c[1] - ojo[1]) * u[1]) / (u[0] * u[0] + u[1] * u[1]), d = Math.hypot(ojo[0] + u[0] * t - (c[0] + h[0]) / 2, ojo[1] + u[1] * t - (c[1] + h[1]) / 2), zz = ojo[2] + u[2] * t; if (t > 0 && (1 - t) * lar > 9 && d < 2 && zz > c1[2] && zz < h[2] + (Z.o.dz || 0)) dig('a través', nom[Z.av.nombre] || Z.av.nombre); }
        for (const m of new Set(L.map(q => q.de_?.m).filter(m => m && MACIZO[m.cosa] && !enc.has(m)))) { const Q = caja(m); if (!Q || R.otra?.(m, B)) continue; const [z0, z1] = MACIZO[m.cosa](m), e = roza(ojo, u, Q, -2.5, zm(m) + z0 - 2, zm(m) + z1 + 2); if (e && (1 - e[1]) * lar > 2.5) dig('a través', m.id || m.cosa); } } }
    gente = []; }; };
(async () => {
  const b = await chromium.launch(), t0 = Date.now();
  const juega = async k => { const p = await b.newPage({ viewport: { width: 640, height: 420 } }), er = []; p.on('pageerror', e => er.push(e.message));
    await p.addInitScript(() => { window.requestAnimationFrame = () => 0; }); await p.goto('file://' + path.join(__dirname, 'jugar.html')); await p.waitForTimeout(600); await p.evaluate(vigia);
    const r = await p.evaluate(({ k, PARTES, FOTO }) => { const R = TAPA, t0 = performance.now(), fotos = []; GANCHO.manual(); let n = 0; const hora = 7 + 13 * k / PARTES; if (hora > 7.1) VIVO.hastaLas(hora);
      const zona = B => CASA.piezas.find(z => { const [x, y] = CASA.delPlano(B[0], B[1]); return Math.abs((B[2] >= CASA.ALTO ? 1 : 0) - z.piso) < .5 && x > z.x + 1 && x < z.x + z.w - 1 && y > z.y + 1 && y < z.y + z.h - 1; }); R.cuarto = (o, B) => { const z = zona(B); return z && z === zona([o[0], o[1], B[2]]); }; R.otra = (m, B) => m.lugar !== zona(B)?.id;
      const va = s => { for (let i = 0; i < s * 10; i++) { reloj += .1; ultDt = .1; paso(.1); } };
      while (performance.now() - t0 < 42000) { va(25); const con = AGENTES.filter(P => !P.lejos && piezaEn(P)); if (!con.length) continue;
        const P = con[n % con.length], pz = piezaEn(P); if (JUG.modo === 'libre') { const e = CASA.enPlano(pz.piso, ...sitioLibre(pz, true)); Object.assign(JUG, { ir: null, x: e[0], y: e[1], area: 'piso' + pz.piso, lift: pz.piso * CASA.ALTO }); }
        for (let i = 0; i < 8; i++) { moverCamara(i % 2 ? 24 : 40, E.camara.giro + 45); for (let j = 0; j < 5; j++) { reloj += .05; ultDt = .05; paso(.05); dibujar(); } const antes = R.mal.length; R.on = true; dibujar(); R.on = false; n++; const ot = R.mal.slice(antes); for (const m of ot) { m.s = +reloj.toFixed(1) + k * 10000; m.que += ` [${pz.id}]`; }
          if (ot.length && FOTO && fotos.length < 8) { dibujar(); g.strokeStyle = '#f0f'; g.lineWidth = 2; for (const q of ot) { g.beginPath(); g.arc(q.x, q.y, 7, 0, 7); g.stroke(); } fotos.push([ot[0].s, g.canvas.toDataURL('image/jpeg', .8)]); } } }
      return { n, mal: R.mal, puntos: R.puntos, fotos }; }, { k, PARTES, FOTO });
    for (const [s, u] of r.fotos) fs.writeFileSync(path.join(FOTO, `juego_${s}.jpg`), Buffer.from(u.split(',')[1], 'base64')); await p.close(); return { ...r, er }; };
  const parte = async k => { if (ESC === 'juego') return juega(k); const p = await b.newPage({ viewport: { width: 800, height: 450 } }), er = []; p.on('pageerror', e => er.push(e.message));
    await p.addInitScript(() => { window.requestAnimationFrame = () => 0; }); await p.goto('file://' + path.join(__dirname, 'escena.html') + '?escena=' + ESC); await p.waitForTimeout(600); await p.evaluate(vigia);
    const r = await p.evaluate(({ k, PARTES, CADA, FOTO }) => { const R = TAPA, de = FIN * k / PARTES, a = FIN * (k + 1) / PARTES; if (k) { S = S0 = de; rT.value = de / FIN * 1000; rT.oninput(); S = S0 = de; for (let i = 0; i < 20; i++) { paso(.05); dibujar(); } }
      const zona = B => CASA.piezas.find(z => { const [x, y] = CASA.delPlano(B[0], B[1]); return Math.abs((B[2] > CASA.ALTO ? 1 : 0) - z.piso) < .5 && x > z.x + 1 && x < z.x + z.w - 1 && y > z.y + 1 && y < z.y + z.h - 1; }); R.cuarto = (o, B) => { const z = zona(B); return z && z === zona([o[0], o[1], B[2]]); }; R.otra = (m, B) => m.lugar !== zona(B)?.id;
      let n = 0, t = S, c = 0; const fotos = []; while (S < a - .01) { paso(.05); if (S - t >= CADA) { t = S; const antes = R.mal.length; R.on = true; dibujar(); R.on = false; n++; if (FOTO && R.mal.length > antes && fotos.length < 14) { const q = R.mal[antes]; dibujar(); g.strokeStyle = '#f0f'; g.lineWidth = 2; for (const q of R.mal.slice(antes)) { g.beginPath(); g.arc(q.x, q.y, 7, 0, 7); g.stroke(); } const cv = g.canvas; fotos.push([q.s, cv.toDataURL('image/jpeg', .8)]); } } else if (++c % 3 === 0) dibujar(); }
      return { n, mal: R.mal, puntos: R.puntos, fotos }; }, { k, PARTES, CADA, FOTO });
    for (const [s, u] of r.fotos) fs.writeFileSync(path.join(FOTO, `${ESC}_${s}.jpg`), Buffer.from(u.split(',')[1], 'base64')); await p.close(); return { ...r, er }; };
  const L = await Promise.all(Array.from({ length: PARTES }, (_, k) => parte(k))), mal = L.flatMap(r => r.mal), n = L.reduce((a, r) => a + r.n, 0), er = [...new Set(L.flatMap(r => r.er))], G = {};
  for (const m of mal) { const k = `${m.tipo.padEnd(8)} ${m.q} / ${m.que}`; (G[k] ||= { s: new Set(), p: new Set() }).s.add(m.s); G[k].p.add(m.parte); }
  console.log(`${ESC}: ${n} cuadros, ${L.reduce((a, r) => a + r.puntos, 0)} puntos · ${new Set(mal.map(m => m.s)).size} cuadros con algo mal (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  for (const [k, v] of Object.entries(G).sort((a, b) => b[1].s.size - a[1].s.size)) console.log(`   ${k}: ${v.s.size} cuadros (${[...v.s].slice(0, 7).join(', ')}…) ${[...v.p].join(', ')}`);
  if (er.length) console.log('errores: ' + er.join(' · ')); await b.close(); process.exitCode = mal.length || er.length ? 1 : 0; })();

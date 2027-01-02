#!/usr/bin/env node
// EL REVISOR DE LA ANIMACIÓN: hace correr una escena, sin nadie mirando, y anota lo que se ve mal o le quita flujo. Lo lógico —que haya
// baldes, que el té esté hecho— lo mira tools/lenguaje/revisar.js; esto mira los cuerpos, la cámara y los globos.
//   node tools/cuerpo/revisar_animacion.js [escena] [--solo 3d|2d]
//     salta     de un cuadro al otro aparece en otra parte
//     patina    se corre sin dar pasos
//     marcha    da pasos y no avanza
//     encimadas dos personas, una dentro de la otra
//     muerto    pasa un rato en que nadie habla, ni camina, ni hace nada nuevo (más de MUERTO segundos)
//     globos    dos hablan encima, o la línea se va antes de que se alcance a leer
//     no se nota (las acciones) la hace de pie, sin ningún gesto: parece que no hace nada
//     cuadro    quien habla no se ve; (3D) o habla dándole la espalda a la otra, estando de pie y sin hacer nada
// (usa el Chromium de Playwright; la escena 3D se reparte en tres partes, que corren a la vez con la 2D)
const path = require('path'), { chromium } = require('playwright');
const MUERTO = 7, LETRAS = 24;   // (segundos; letras por segundo que se alcanzan a leer)
const args = process.argv.slice(2), ESC = args.includes('--acciones') ? 'te' : args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--solo') || 'te', SOLO = args.includes('--solo') ? args[args.indexOf('--solo') + 1] : null;

// (corre en la página: la misma vigilancia para las dos vistas; ver(s) da, de cada una: dónde está, si camina, qué hace)
const vigila = ({ MUERTO, LETRAS }) => { const H = [], U = {}, G = new Map(); let vivo = null, tpo = 0;
  const digo = (regla, t, quien, dice) => { const u = H.findLast(h => h.regla === regla && h.quien === quien); if (u && t - u.hasta < 2) { u.hasta = t; return; } H.push({ regla, t, hasta: t, quien, dice }); };
  // (un plano sostenido a propósito —#sosten— no está muerto)
  const sostiene = () => window.AEREA ? ES.pasos.some(p => p.sosten) && R.t < Math.max(R.voz, R.vozN) + .5 : ES.pasos.some(p => p.sosten && S >= p.s && S < p.s + leer(p) + p.sosten + .5);
  window.VIGILA = { H, mira(t, dt, gente, globos, U1, apurado){ tpo = t; if (vivo == null) vivo = t; let algo = apurado || globos.length > 0 || sostiene();
    for (const p of gente) { const u = U[p.q] ||= { h: [] }; if (!p.ve) { u.h = []; u.x = null; continue; }
      if (u.sent !== p.sent || u.post !== p.post) { u.h = []; u.x = null; u.cambio = t; }   // (se sienta, se acuesta o se para: el cuerpo se corre a la silla)
      if (u.x != null && u.donde === p.donde && !apurado) { const d = Math.hypot(p.x - u.x, p.y - u.y) / U1; if (d > (window.AEREA ? 16 : 9) && !p.junto && t > VIGILA.desde + .3 && t - (u.cambio ?? -9) > .5) digo('salta', t, p.q, `${p.nom} aparece de golpe ${Math.round(d)} más allá (${p.hace})`); }
      if (u.donde !== p.donde || apurado || p.junto || t - (u.cambio ?? -9) < .8) u.h = []; u.h.push([t, p.x, p.y, p.anda]); while (u.h[0][0] < t - 1.2) u.h.shift();
      const a = u.h[0], lleno = t - a[0] > 1.1, d = Math.hypot(p.x - a[1], p.y - a[2]) / U1; let largo = 0; for (let i = 1; i < u.h.length; i++) largo += Math.hypot(u.h[i][1] - u.h[i - 1][1], u.h[i][2] - u.h[i - 1][2]) / U1;
      if (lleno && d > 9 && u.h.every(h => !h[3])) digo('patina', t, p.q, `${p.nom} se corre sin dar pasos (${p.hace})`);
      if (lleno && largo < 2.2 && u.h.every(h => h[3])) digo('marcha', t, p.q, `${p.nom} camina en el lugar (${p.hace})`);
      if (p.hace !== u.hace || p.anda || p.nuevo) algo = true; Object.assign(u, { x: p.x, y: p.y, donde: p.donde, hace: p.hace, sent: p.sent, post: p.post }); }
    for (let i = 0; i < gente.length; i++) for (let j = i + 1; j < gente.length; j++) { const a = gente[i], b = gente[j]; if (a.ve && b.ve && a.donde === b.donde && !a.junto && !b.junto && !a.sent && !b.sent && !a.abraza && !b.abraza && Math.hypot(a.x - b.x, a.y - b.y) / U1 < 8) digo('encimadas', t, a.q, `${a.nom} y ${b.nom}, una encima de la otra`); }
    if (algo) { if (t - vivo > MUERTO) digo('muerto', vivo, '', `${(t - vivo).toFixed(0)} s en que no pasa nada nuevo`); vivo = t; }
    for (const g of globos) { let v = G.get(g.id); if (!v) { G.set(g.id, v = { ...g, t, n: 0, fuera: 0, esp: 0 }); } v.fin = t + dt; v.n++; if (!g.narra) { if (g.fuera) v.fuera++; if (g.espalda) v.esp++; } }
    const V = globos.filter(g => !g.narra); if (V.length > 1 && new Set(V.map(g => g.q)).size > 1) { const k = V.map(g => g.id).sort().join('|'); const c = U['+' + k] ||= { n: 0 }; c.n += dt; if (c.n > 1 && !c.ya) { c.ya = true; digo('globos', t, k, `hablan encima: ${V.map(g => `«${g.dice}»`).join(' y ')}`); } } },
    fin(){ for (const v of G.values()) { const dur = v.fin - v.t, corte = v.t < VIGILA.desde + .3 || v.fin > tpo - .3; if (corte) continue; if (v.dice.length / dur > LETRAS) digo('globos', v.t, v.id, `se va muy rápido (${dur.toFixed(1)} s): «${v.dice}»`);
      if (!v.narra && v.fuera > v.n * .5) digo('cuadro', v.t, v.id, `quien habla no se ve: «${v.dice}»`); else if (!v.narra && v.esp > v.n * .7) digo('cuadro', v.t, v.id, `habla dándole la espalda: «${v.dice}»`); } return H.filter(h => h.regla !== 'encimadas' || h.hasta - h.t > .4); } }; };   // (un roce de paso no cuenta)

// (una escena que no está en un archivo —la de una acción, recién vivida—: se le da a la página en vez de la que pide)
const nueva = async (b, texto, como) => { const p = await b.newPage(como); p.setDefaultTimeout(texto ? 6000 : 30000); if (texto) await p.addInitScript(() => { window.SIN_DIBUJO = true; window.requestAnimationFrame = () => 0; });   // (sin dibujar: una acción sola no tiene cámara que mirar, y así va rápido)
  if (texto) await p.route('**/escenas/*.js', r => r.fulfill({ contentType: 'text/javascript; charset=utf-8', body: 'ESCENAS.push(' + texto + ');' })); return p; };

const lista = async (p, errores, f) => { try { await p.waitForFunction(f, null, { polling: 15 }); } catch (e) { await p.close(); throw new Error(errores[0] || 'la página no carga'); } };
async function en3D(b, k, n, texto, verbos){ const p = await nueva(b, texto,{ viewport: { width: 420, height: 300 } }), errores = []; p.on('pageerror', e => errores.push(e.message));
  await p.goto('file://' + path.join(__dirname, 'escena.html') + `?escena=${ESC}&t=0&pausa`); await lista(p, errores, () => typeof paso === 'function' && typeof PER === 'object'); await p.evaluate(vigila, { MUERTO: texto ? Infinity : MUERTO, LETRAS });   // (una acción sola dura lo suyo)
  const [T0, T1] = await p.evaluate(([k, n]) => { const a = FIN * k / n, z = Math.min(FIN, FIN * (k + 1) / n + (k + 1 < n ? 8 : 0)); S = S0 = Math.max(0, a - 3); pausa = false; vel = 1; while (S < a) paso(.05); VIGILA.desde = a; window.requestAnimationFrame = () => 0; window.N3 = 0; return [a, z]; }, [k, n]);
  for (let t = T0; t < T1; t += 10) await p.evaluate(hasta => { const DT = .05;
    while (S < hasta && S < FIN - .01) { pausa = false; paso(DT); pausa = true; if (!window.SIN_DIBUJO && N3++ % 4 === 0) dibujar();   // (se dibuja una de cada cuatro: basta para saber qué se ve)
      const F = PER[foco], KL = ESTILO === 'fija' && TOMA?.clavada, persp = !!((KL ? KL.pz : F && F.area !== 'afuera' && piezaDe(F)) && CAM.dist > 0), s = Math.min(W, H) / 150 * zoom;
      E.perspectiva(persp ? { ojo: [CAM.x + E.VISTA[0] * CAM.dist, CAM.y + E.VISTA[1] * CAM.dist, CAM.z + E.VISTA[2] * CAM.dist], F: CAM.dist } : null); const c0 = E.pantalla([CAM.x, CAM.y, CAM.z]);
      const seVe = P => { if (!P?.visible || P.x == null || !P.r) return false; const c = P.r.cabeza, q = E.pantalla([c[0], c[1], c[2] + (P.zDib || 0)]), x = W / 2 + (q[0] - c0[0]) * s, y = H * .55 + (q[1] - c0[1]) * s + (P.lift || 0), f = sigue === 'director' ? franja() : 0; return x > 0 && x < W && y > f && y < H - f; };   // (la cara, dentro del cuadro: en un primer plano el cuerpo queda afuera)
      for (const q of QS) { const P = PER[q], e = estadoEn(P, S), v = e?.que?.split(' ')[0]; if (!v || !P.visible || S < e.s) continue; const N = (window.NOTA ||= {})[v] ||= { n: 0, si: false, t: S, q }; N.n++; if (P.g || P.paseo || P.mueve > .5 || llevaA(P) || laLleva(P) || sentando(P) || !['de_pie', undefined].includes(e.cuadro?.postura)) N.si = true; }
      const gente = QS.map(q => { const P = PER[q], e = estadoEn(P, S), g = P.g; const nuevo = !!g && !g.C.repite && g.t < g.C.cuadros.length / g.C.fps; return { q, nom: ES.quienes[q], ve: !!P.visible && P.x != null, x: P.x, y: P.y, donde: P.area + '|' + CORTES.filter(c => c.s <= S).length, anda: P.mueve > .5, junto: !!(llevaA(P) || laLleva(P) || sentando(P)), abraza: /perdon/.test(e?.que || ''), post: e?.cuadro?.postura, sent: e?.cuadro?.postura === 'sentada', nuevo, hace: e?.va ? 'va a ' + (ES.lugares[e.va.a]?.nombre || e.va.a) : (e?.que || 'nada').replace(/_/g, ' ') }; });
      const gl = globos.map(x => { const P = PER[x.p.q], narra = x.p.q === 'narra' || !!x.p.piensa, O = !narra && Object.values(PER).filter(o => o !== P && o.visible && o.area === P?.area && Math.hypot(o.x - P.x, o.y - P.y) < 60)[0], e = P && estadoEn(P, S);
        const libre = P && !P.g && P.mueve < .3 && e?.cuadro?.postura !== 'sentada', giro = O && P ? Math.abs(((Math.atan2(O.x - P.x, O.y - P.y) * 180 / Math.PI - P.rumbo) % 360 + 540) % 360 - 180) : 0; return { id: x.p.s + x.p.q + x.p.dice, q: x.p.q, dice: x.p.dice, narra, fuera: !narra && !window.SIN_DIBUJO && !seVe(P) && !(x.p.cuerpo || []).some(c => c[1] === 'alzar_la_voz'), espalda: !!O && libre && giro > 110 }; });
      E.perspectiva(null); VIGILA.mira(S, DT, gente, gl, 1, APUROS.some(([a, b]) => S > a - .3 && S < b + .3)); } }, Math.min(T1, t + 10));
  const H = await p.evaluate(() => VIGILA.fin());
  // (y que se note: alguien que hace algo por más de dos segundos, de pie y sin un gesto, parece que no hace nada)
  if (verbos) for (const v of verbos) { const n = await p.evaluate(v => window.NOTA?.[v], v); if (n && n.n > 40 && !n.si) H.push({ regla: 'no se nota', t: n.t, quien: n.q, dice: `${v.replace(/_/g, ' ')}: está de pie, sin ningún gesto` }); }
  await p.close(); return { H, errores }; }

async function en2D(b, texto){ const p = await nueva(b, texto,{ viewport: { width: 420, height: 420 } }), errores = []; p.on('pageerror', e => errores.push(e.message));
  await p.goto('file://' + path.join(__dirname, '..', 'aerea', 'aerea.html') + `?escena=${ESC}&pausa`); await lista(p, errores, () => window.AEREA); await p.evaluate(vigila, { MUERTO: texto ? Infinity : MUERTO, LETRAS });
  const H = await p.evaluate(() => { reiniciar(); VIGILA.desde = 0; const DT = .05, u = escala3(); while (!R.fin && R.t < 1500) { avanzar(DT); const v = piezaVista();
    const gente = QS.map(q => { const P = PER[q]; return { q, nom: ES.quienes[q], ve: P.visible, x: P.p.x, y: P.p.y / PLANO_, donde: P.pieza + '|' + R.cortes, anda: P.p.moving, junto: !!(ayudando(P) || llevaA(P) || laLleva(P)), sent: P.p.sit || !!P.trans, nuevo: enCurso(P) || !!P.trans, hace: P.rec?.va ? 'va a ' + (ES.lugares[P.rec.va.a]?.nombre || P.rec.va.a) : (P.rec?.que || 'nada').replace(/_/g, ' ') }; });
    VIGILA.mira(R.t, DT, gente, R.globos.filter(x => x.desde <= R.t).map(x => ({ id: x.desde + x.q + x.dice, q: x.q, dice: x.dice, narra: x.q === 'narra', fuera: x.q !== 'narra' && !window.SIN_DIBUJO && (!PER[x.q]?.visible || PER[x.q].pieza !== v) })), u, false); } return VIGILA.fin(); });
  await p.close(); return { H, errores }; }

// ---------------------------------------------------------------- las acciones: cada una, como quedó en el banco, en las dos vistas
//   --acciones [verbo…] [--parte 1/4]
async function deAcciones(){ const { acciones } = require('../lenguaje/revisar.js'), { datos } = require('../lenguaje/construir.js'), { Mundo } = require('../mundo/mundo.js');
  const nombres = args.filter((a, i) => !a.startsWith('--') && !/^--(solo|parte)$/.test(args[i - 1])), [k, n] = (args.includes('--parte') ? args[args.indexOf('--parte') + 1] : '1/1').split('/').map(Number), D = datos(path.join(__dirname, '..', '..', 'docs', 'lenguaje')); if (nombres.some(v => !D.verbos[v])) throw new Error('no hay ' + nombres.find(v => !D.verbos[v]));
  const { R } = acciones(D, Mundo.geografia(), nombres), vistas = new Set(), L = R.filter(r => { if (!r.ES || (r.dentro && !nombres.length)) return false; const x = JSON.stringify(r.ES.pasos); return vistas.has(x) ? false : !!vistas.add(x); }).filter((r, i) => i % n === k - 1), b = await chromium.launch(), mal = {}; let hechas = 0;
  for (const r of L) { const texto = JSON.stringify(r.ES), nom = `${r.n}(${r.args.map(a => typeof a === 'object' ? '…' : a).join(', ')})`; for (const [v, f] of [['3D', () => en3D(b, 0, 1, texto, [...new Set(r.ES.pasos.map(p => String(p.que || '').split(' ')[0]).filter(Boolean))])], ['2D', () => en2D(b, texto)]]) { if (SOLO && SOLO.toUpperCase() !== v) continue; const t0 = Date.now(); let x; try { x = await f(); } catch (e) { x = { H: [], errores: [e.message.split('\n')[0]] }; }
      if (process.env.TIEMPO) console.error(nom, v, Date.now() - t0, r.ES.segundos); const ya = new Set(); for (const h of [...x.errores.map(e => ({ regla: 'se cae', t: 0, dice: e })), ...x.H]) { if (ya.has(h.regla + h.quien)) continue; ya.add(h.regla + h.quien); (mal[nom] ||= []).push(`- ❌ **${h.regla}** · ${v} · ${h.t.toFixed(1)} s · ${h.dice}`); } hechas++; } }
  await b.close(); console.log(`### Las acciones, animadas${n > 1 ? ` (parte ${k} de ${n})` : ''}: ${L.length}, en ${SOLO ? 'una vista' : 'las dos vistas'}\n`); for (const [v, H] of Object.entries(mal)) console.log(`#### ${v}\n\n${H.join('\n')}\n`); if (!Object.keys(mal).length) console.log('Todo fluye.'); process.exitCode = Object.keys(mal).length ? 1 : 0; }

if (args.includes('--acciones')) deAcciones(); else (async () => { const b = await chromium.launch(), T = []; if (SOLO !== '2d') for (let k = 0; k < 3; k++) T.push(en3D(b, k, 3)); if (SOLO !== '3d') T.push(en2D(b)); const R = await Promise.all(T); await b.close();
  const d3 = SOLO !== '2d' ? R.splice(0, 3) : [], di = (n, L) => { const ya = new Set(), H = L.flatMap(r => r.H).sort((a, z) => a.t - z.t).filter(h => { const k = h.regla + h.dice + Math.round(h.t / 6); return ya.has(k) ? false : ya.add(k); }); console.log(`### ${ESC}, en ${n}\n`); for (const e of new Set(L.flatMap(r => r.errores))) console.log(`- ❌ error de la página: ${e}`); for (const h of H) console.log(`- ⚠️ **${h.regla}** · ${h.t.toFixed(1)}${h.hasta - h.t > .5 ? '–' + h.hasta.toFixed(1) : ''} s · ${h.dice}`); if (!H.length) console.log('Todo fluye.'); console.log(''); return H.length; };
  let n = 0; if (d3.length) n += di('3D', d3); if (R.length) n += di('2D', R); process.exitCode = n ? 1 : 0; })();

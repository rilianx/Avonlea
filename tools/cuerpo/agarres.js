/* LO QUE SE TOMA Y SE DEJA. Cada cosa —el vaso, las tazas, la botella, la tetera— está en un punto de un mueble (la mesa,
   la alacena) o en una mano. Para tomarla, la mano va hasta donde está; al dejarla, queda donde la mano la suelta. Lo usan
   la escena 3D (que arma todo de una vez, con los tiempos de los registros) y la 2D (que lo va armando).
   Las medidas, las del 3D; el tiempo, en segundos.

   A = Agarres.nuevo({ muebles: { mesa: { en, alto, ma, mb } … }, puesto: (q, otra) => dónde se sienta ella, o la otra })
   A.pon(cosa, mueble, [a, b])                  algo que ya estaba ahí
   A.empieza(q, { gesto, motor, mueble, yo, anda }, t)   q empieza un gesto (o a caminar) en t
   A.apoyada(cosa, t) → si a esa hora está sobre un mueble (todas las de esa clase): entonces no está en ninguna mano
   A.en(mueble, t) → [[a, b, cosa, lleno, pico]]          lo que se ve sobre el mueble
   A.manos(pose, q, t) → la pose, con las manos adonde van y lo que tienen */
'use strict';
const Agarres = (() => {
const E = Esqueleto, { ap, sum, por, res } = E.v, RAD = Math.PI / 180;
const VA = .4, PARA = .2, VUELVE = .4, ANTES = VA + PARA;   // (la mano va, se detiene, vuelve)
const BASE = { vaso: 2.2, taza: 1.6, botella: 5.1, tetera: 4.2 };   // (la mano que la tiene, cuánto más arriba que la tabla)
const INCLINA = 52;   // (lo más que se inclina para alcanzar algo)
const clase = c => c?.replace('_vacia', '');
/* qué toma y qué deja cada gesto: l: con qué mano (0 izquierda, 1 derecha); toma: cuándo lo toma del mueble (sin toma, ya lo
   trae); deja: cuándo lo deja (sin deja, sigue con eso); en: 'visita' —hacia el puesto de la otra—, 'suyo', un punto [a la
   derecha, adelante] o, si no dice, donde cae la mano; llena, bebe: qué le pasa a lo de adentro (bebe: lo que baje pose.vaso en el gesto) */
const HACE = {
  sacar_de_la_alacena: m => m === 'tazas' ? [{ cosa: 'taza_vacia', l: 0, toma: 1.3 }, { cosa: 'taza_vacia', l: 1, toma: 1.3 }] : [{ cosa: m, l: 1, toma: 1.3 }],
  poner_en_la_mesa: m => m === 'tazas' ? [{ cosa: 'taza_vacia', l: 0, deja: 1.6, en: [-6, 13] }, { cosa: 'taza_vacia', l: 1, deja: 1.6, en: [0, 13] }] : [{ cosa: m, l: 1, deja: 1.6, en: [0, 13] }],
  servir_y_dar: () => [{ cosa: 'botella', l: 1, deja: 4.7, en: 'visita' }, { cosa: 'vaso', l: 0, toma: ANTES, deja: 6.1, en: 'visita', llena: true }],
  servirse: () => [{ cosa: 'vaso', l: 0, toma: ANTES, llena: true }, { cosa: 'botella', l: 1, toma: 1.4, deja: 4.5, en: 'suyo' }],
  servir_te: () => [{ cosa: 'tetera', l: 1, deja: 6.8, en: [-1, 22] }, { cosa: 'taza', l: 0, toma: ANTES, deja: 3.2, en: 'visita', llena: true }, { cosa: 'taza', l: 0, toma: 4.1, llena: true, nueva: true }],
  beber: () => [{ cosa: 'taza', l: 1, toma: ANTES, bebe: true }], un_sorbo: () => [{ cosa: 'vaso', l: 1, toma: ANTES, deja: 4, en: 'suyo', bebe: true }],
  un_trago: () => [{ cosa: 'vaso', l: 1, toma: ANTES, deja: 4.4, en: 'suyo', bebe: true }], un_sorbo_lento: () => [{ cosa: 'vaso', l: 1, toma: ANTES, deja: 5, en: 'suyo', bebe: true }],
  tomar_cordial: () => [{ cosa: 'vaso', l: 1, toma: ANTES, bebe: true }] };
// (el puesto de cada una: dónde le queda cada cosa, a su derecha y hacia adelante; lo que se toma ya con una mano ya con
// la otra, al medio: un brazo no cruza al otro lado)
const PUESTO = { vaso: [0, 13], taza: [0, 13], botella: [9, 13], tetera: [9, 13] }, VISITA = { vaso: [0, 13], taza: [-4, 12], botella: [9, 13] };
function nuevo({ muebles, puesto }){
  const cosas = [], asas = [], manda = {};
  const libre = (c, t) => { const u = c.pasos[c.pasos.length - 1]; return u && u.hasta == null ? u : null; };
  const pon = (cosa, mueble, [a, b], lleno = 0) => { const m = muebles[mueble]; cosas.push({ cosa, pasos: [{ mueble, desde: -1e9, hasta: null, p: [m.en[0] + a, m.en[1] + b], cosa, lleno }] }); };
  const marco = yo => ({ rumbo: yo.rumbo, x: yo.x, y: yo.y }), punto = (yo, [x, y]) => { const R = E.armar(yo.av, E.POSTURAS.de_pie, marco(yo)).R0, d = ap(R, [x, y, 0]); return [yo.x + d[0], yo.y + d[1]]; };
  const pico = yo => { const f = punto(yo, [0, 1]); return [f[0] - yo.x, f[1] - yo.y]; };
  // (cuánto inclinarse y cómo poner los brazos para llegar a esos puntos —el punto donde va la mano—: lo menos que alcance)
  function llegar(yo, base, metas, tope = INCLINA){
    let mejor = null;
    for (let i = 0; i <= tope; i += 8) { let p = JSON.parse(JSON.stringify(base)), falta = 0; p.inclinar = Math.max(p.inclinar || 0, i); p.cabeza = [p.cabeza?.[0] || 0, (p.cabeza?.[1] || 0) - Math.max(0, p.inclinar - (base.inclinar || 0)) * .5, ...(p.cabeza || []).slice(2)];
      for (const [l, m] of metas) { const a = E.alcanzar(yo.av, p, l, m, { ...marco(yo), cruza: true }); p.brazos[l] = a.pose.brazos[l]; falta = Math.max(falta, a.falta); }
      if (!mejor || falta < mejor.falta - .3) mejor = { p, falta }; if (falta < .8) break; }
    return mejor; }
  const altura = (cosa, mueble, yo) => muebles[mueble].alto + .1 + BASE[clase(cosa)] - (yo.z || 0);
  const mano3 = (cosa, p, mueble, yo) => { const f = clase(cosa) === 'tetera' ? pico(yo) : [0, 0]; return [p[0] - f[0] * 3.4, p[1] - f[1] * 3.4, altura(cosa, mueble, yo)]; };
  const cuadro = (yo, gesto, s) => { if (!gesto) return yo.pose || E.POSTURAS.de_pie; const C = Gestos.clip(yo.av, gesto), n = C.cuadros.length, i = Math.floor(Math.max(0, s) * C.fps); return C.cuadros[C.repite ? i % n : Math.min(n - 1, i)]; };
  // (lo lleno: al servir, sube desde lo que tenía; al beber, baja)
  function lleno(a, t){ const s = t - a.t; if (a.llena) return Math.max(a.l0, Math.min(.88, (cuadro(a.yo, a.gesto, s).vaso || 0))); if (!a.bebe || t < a.toma) return a.l0;
    const C = Gestos.clip(a.yo.av, a.gesto), n = C.cuadros.length, v = i => C.cuadros[i].vaso || .85, f = Math.floor(s * C.fps); return Math.max(.05, C.repite ? a.l0 * (v(n - 1) / v(0)) ** Math.floor(f / n) * v(f % n) / v(0) : a.l0 * v(Math.min(f, n - 1)) / v(0)); }   // (baja cuando bebe, no antes)
  // (que no quede encima de otra cosa, ni fuera de la tabla)
  function hueco(p, mueble, t, no){ const m = muebles[mueble], ot = cosas.filter(c => c !== no).map(c => c.pasos[c.pasos.length - 1]).filter(u => u?.mueble === mueble && u.hasta == null).map(u => u.p);
    const cabe = q => [Math.max(m.en[0] - m.ma + 3, Math.min(m.en[0] + m.ma - 3, q[0])), Math.max(m.en[1] - m.mb + 2.5, Math.min(m.en[1] + m.mb - 2.5, q[1]))], bien = q => ot.every(o => Math.hypot(o[0] - q[0], o[1] - q[1]) > 4.8);
    p = cabe(p); if (bien(p)) return p;
    for (const d of [2, 3.5, 5, 7, 9]) for (let k = 0; k < 12; k++) { const q = cabe([p[0] + d * Math.cos(k * Math.PI / 6), p[1] + d * Math.sin(k * Math.PI / 6)]); if (bien(q)) return q; } return p; }
  function soltar(a, t1, mueble, en, yo, gesto){   // (dejarla: adónde, con la mano que llegue; si no llega, hasta donde llegue)
    const k = clase(a.cosa.cosa), tope = gesto === 'servir_te' || (en === 'visita' && k !== 'taza') ? k === 'vaso' ? 40 : 24 : INCLINA, base = cuadro(yo, gesto, t1 - a.t), f = k === 'tetera' ? pico(yo) : [0, 0]; let p;
    if (Array.isArray(en)) p = punto(yo, en); else if (en === 'suyo') p = punto(puesto(yo.q) || yo, PUESTO[k]); else if (en === 'visita') { const v = puesto(yo.q, true); if (v) a.cosa.de = v.q; p = v ? punto(v, VISITA[k] || PUESTO[k]) : punto(yo, PUESTO[k]); }
    else { const h = E.armar(yo.av, base, marco(yo)).mano[a.l]; p = [h[0] + f[0] * 3.4, h[1] + f[1] * 3.4]; }
    p = hueco(p, mueble, t1, a.cosa); let K = llegar(yo, base, [[a.l, mano3(k, p, mueble, yo)]], tope);
    if (K.falta > .8) { const z = p, h = E.armar(yo.av, K.p, marco(yo)).mano[a.l], o = punto(yo, [0, 0]), d = punto(yo, [1, 0]); let va = 1e9;   // (de los lugares libres adonde llega, el más cercano al que quería)
      for (const x of [0, -4, 4, -7, 7]) { const q = hueco([h[0] + f[0] * 3.4 + (d[0] - o[0]) * x, h[1] + f[1] * 3.4 + (d[1] - o[1]) * x], mueble, t1, a.cosa), J = llegar(yo, base, [[a.l, mano3(k, q, mueble, yo)]], tope), c = J.falta * 4 + Math.hypot(q[0] - z[0], q[1] - z[1]); if (c < va) { va = c; K = J; p = q; } } }
    a.deja = t1; a.KD = K.p; a.falta = K.falta; const n = lleno(a, t1), c = k === 'taza' ? (n > .04 ? 'taza' : 'taza_vacia') : k;
    a.cosa.cosa = c; a.cosa.pasos.push({ mueble, desde: t1, hasta: null, p, cosa: c, lleno: n, pico: k === 'tetera' ? f : undefined }); }
  function empieza(q, d, t){
    const yo = { ...d.yo, q }, mias = asas.filter(a => a.q === q && a.deja == null), motor = clase(d.motor) === 'tazas' ? 'taza' : clase(d.motor);
    let S = d.anda || !d.mueble ? [] : HACE[d.gesto]?.(d.motor) || []; const usa = new Map(), elegidas = new Set();
    // (cada cosa del gesto: la que ya tiene en la mano, o la que está en el mueble, la que le queda más a mano)
    for (const s of S) { const a = !s.nueva && mias.find(a => clase(a.cosa.cosa) === clase(s.cosa) && ![...usa.values()].includes(a) && (s.toma == null ? a.l === s.l || mias.filter(b => clase(b.cosa.cosa) === clase(s.cosa)).length < 2 : true)); if (a) { usa.set(s, a); continue; }
      if (s.toma == null) continue; const h = punto(yo, [s.l ? 4 : -4, 13]), ajena = c => +(!!c.de && c.de !== q);   // (la que le sirvieron a la otra, no)
      const c = cosas.filter(c => clase(c.cosa) === clase(s.cosa) && !elegidas.has(c) && libre(c)?.mueble === d.mueble).sort((x, y) => ajena(x) - ajena(y) || (s.llena && motor === 'tetera' ? (x.cosa === 'taza') - (y.cosa === 'taza') : 0) || Math.hypot(...res([...libre(x).p, 0], [...h, 0])) - Math.hypot(...res([...libre(y).p, 0], [...h, 0])))[0];
      if (!c) { S = []; usa.clear(); break; } elegidas.add(c); usa.set(s, c); }
    // (lo que tenía y ya no usa: lo deja en su puesto; si se va, ahí mismo)
    const cierra = {}; for (const a of mias) if (![...usa.values()].includes(a)) { if (motor && motor === clase(a.cosa.cosa)) continue;
      const m = d.mueble && !d.anda ? d.mueble : a.mueble; if (!m) { a.deja = t; continue; }
      soltar(a, d.anda ? Math.max(t, a.toma) : Math.max(t + ANTES, a.toma + ANTES), m, 'suyo', d.anda ? a.yo : yo, d.anda ? a.gesto : d.gesto); cierra[a.l] = a.deja; }
    (manda[q] ||= []).push({ t, si: S.length > 0 });
    const nuevas = []; for (const s of S) { let a = usa.get(s); const era = a?.q ? a : null;
      if (era) { era.pasa = t; era.deja = t; era.KD = null; }
      const cosa = era ? era.cosa : a || { cosa: s.cosa, pasos: [] }; if (!era && !a) cosas.push(cosa);
      const n = { q, l: s.l, cosa, yo, gesto: d.gesto, t, mueble: d.mueble, llena: s.llena, bebe: s.bebe, l0: era ? lleno(era, t) : a ? libre(a).lleno || 0 : 0, toma: t, s };
      if (a && !era) { const u = libre(a); n.toma = Math.max(t + s.toma, u.desde + .2, (cierra[s.l] ?? -1e9) + ANTES + .1); n.de = u; u.hasta = n.toma; }
      asas.push(n); nuevas.push(n); }
    // (las que se toman a la vez, con una sola inclinación)
    for (const n of nuevas) if (n.de && !n.KT) { const j = nuevas.filter(o => o.de && o.toma === n.toma), K = llegar(yo, cuadro(yo, d.gesto, n.toma - t), j.map(o => [o.l, mano3(o.cosa.cosa, o.de.p, o.de.mueble, yo)])); const r = E.armar(yo.av, K.p, marco(yo));
      for (const o of j) { o.KT = K.p; o.falta0 = K.falta; const m = mano3(o.cosa.cosa, o.de.p, o.de.mueble, yo), h = r.mano[o.l]; o.de.tira = [h[0] - m[0], h[1] - m[1]]; } }   // (tira: si no llega del todo, la arrastra hacia sí antes de levantarla)
    for (const n of nuevas) if (n.s.deja != null) soltar(n, Math.max(t + n.s.deja, n.toma + ANTES), d.mueble, n.s.en, yo, d.gesto); }
  function en(mueble, t){ const m = muebles[mueble], L = []; if (!m) return L; for (const c of cosas) { const u = c.pasos.find(u => u.mueble === mueble && u.desde <= t && (u.hasta == null || t < u.hasta)); if (u) { const w = u.tira && u.hasta != null ? suave((t - u.hasta + PARA) / PARA) : 0; L.push([u.p[0] - m.en[0] + (w ? u.tira[0] * w : 0), u.p[1] - m.en[1] + (w ? u.tira[1] * w : 0), u.cosa, u.lleno, u.pico]); } } return L; }
  const suave = w => { w = Math.max(0, Math.min(1, w)); return w * w * (3 - 2 * w); };
  // (paso: para la vista 2D, que guarda fotos: de a cuántos se cuenta; clave: cómo se llama esta pose)
  function manos(pose, q, t, paso = 0){
    const M = (manda[q] || []).filter(m => m.t <= t).pop(), vivas = asas.filter(a => a.q === q && t >= Math.min(a.t, a.toma - ANTES) && (a.deja == null || (a.KD ? t < a.deja + VUELVE : t < a.deja)));
    if (!M || (!M.si && !vivas.some(a => a.deja != null))) return { pose, clave: '' };
    const p = JSON.parse(JSON.stringify(pose)), tiene = M.si ? [null, null] : [...(p.mano || [null, null])]; let clave = 'A'; p.manos = [...(p.manos || ['relajada', 'relajada'])]; const n0 = v => paso ? Math.round(v / paso) * paso : v;
    for (const a of vivas) {
      const suya = t >= a.toma && (a.deja == null || t < a.deja); if (suya) { tiene[a.l] = a.llena && clase(a.cosa.cosa) === 'taza' ? 'taza' : a.s.cosa; p.manos[a.l] = 'agarra'; if (/vaso|taza/.test(a.s.cosa)) { p.vaso = n0(lleno(a, t)); clave += 'n' + Math.round(p.vaso * 40); } }
      else if (a.deja != null && t >= a.deja && tiene[a.l] === a.s.cosa) tiene[a.l] = null;
      { const f = a.KT && t < a.toma && t > a.toma - ANTES ? (t > a.toma - PARA * .7 ? 'rodea' : 'alcanza') : a.KD && a.deja != null && t >= a.deja && t < a.deja + VUELVE ? (t < a.deja + .12 ? 'rodea' : 'alcanza') : null; if (f && !tiene[a.l]) { p.manos[a.l] = f; clave += f[0]; } }   // (se acerca abierta, lo rodea, y se cierra; al dejarlo, se abre)
      for (const [K, w] of [[a.KT, t < a.toma ? suave((t - a.toma + ANTES) / VA) : 1 - suave((t - a.toma) / VUELVE)], [a.KD, a.deja == null ? 0 : t < a.deja ? suave((t - a.deja + ANTES) / VA) : 1 - suave((t - a.deja) / VUELVE)]]) { const v = n0(w); if (!K || v <= 0) continue;
        p.brazos[a.l] = p.brazos[a.l].map((x, i) => x + (K.brazos[a.l][i] - x) * v); p.inclinar = (p.inclinar || 0) + (Math.max(K.inclinar || 0, p.inclinar || 0) - (p.inclinar || 0)) * v; p.cabeza = p.cabeza.map((x, i) => i === 1 ? x + (K.cabeza[1] - x) * v : x); clave += asas.indexOf(a) + (K === a.KT ? 't' : 'd') + v.toFixed(2); } }
    p.mano = tiene; if (p.vierte && !(tiene[0] && tiene[1])) p.vierte = 0; return { pose: p, clave: clave + tiene.join() }; }
  const apoyada = (k, t) => { const L = cosas.filter(c => clase(c.cosa) === k); return L.length > 0 && L.every(c => c.pasos.some(u => u.mueble && u.desde <= t && (u.hasta == null || t < u.hasta))); };
  return { pon, empieza, en, manos, apoyada, cosas, asas, tiene: k => cosas.some(c => clase(c.cosa) === k) }; }
// (la loza de la alacena, sobre la tapa: dos vasos y tres tazas)
const LOZA = [['vaso', [4.5, -2.5]], ['vaso', [10, -2]], ['taza_vacia', [-10, -2]], ['taza_vacia', [-5, -2.5]], ['taza_vacia', [-.2, -2.3]]];
return { nuevo, LOZA, HACE };
})();

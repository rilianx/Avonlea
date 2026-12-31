/* ---------- el verificador de colisiones ----------
   En cada cuadro revisa si alguna parte de un cuerpo se mete en algo sólido —un mueble, la vaca— o en otra persona,
   más de lo que se permite (lo que cede: la mejilla contra la vaca, la mano que se apoya en la mesa, la ropa que roza).
   Cada choque se anota con el estado completo que lo provocó (quién, dónde, qué hacía, la pose entera, la hora, la
   cámara), uno por clase —quién, qué parte, con qué, haciendo qué—, quedándose con el más hondo. El registro se guarda
   en el navegador (localStorage) y se descarga como JSON, para arreglarlos después: desde la lista se puede volver al
   momento de cada uno.

   Los cuerpos son esferas (cabeza, pecho, trasero, espalda, manos, codos, rodillas) y tramos de esferas (brazos,
   antebrazos, muslos, piernas). Las cosas, cajas y elipsoides en su propio marco (a: a lo largo, según giro; b: a su
   lado; z: arriba). */
(function (raiz, fabrica) { const C = fabrica(); if (typeof module === 'object' && module.exports) module.exports = C; else raiz.Colisiones = C; })(this, function () {
// (el cuerpo de la vaca —el barril, la panza, el anca, el pecho—: el mismo de sitioOrdeñe en gestos.js)
const VACA = [[[0, 0, 33], [24, 11, 10.5]], [[3, 0, 26], [14, 10.5, 6.5]], [[-19, 0, 34.5], [9.5, 9.5, 10]], [[16, 0, 35], [10, 9.5, 10.5]]];
// (lo demás de la vaca —el cuello, la cabeza, las patas—: no se puede pasar a través)
const VACA_RESTO = [[[26, 0, 36], [6, 5, 6]], [[38, 0, 34], [6, 4.5, 4.5]], [[17, 6, 15], [2.5, 2.5, 15]], [[17, -6, 15], [2.5, 2.5, 15]], [[-18, 6, 17], [3.5, 3, 17]], [[-18, -6, 17], [3.5, 3, 17]]];
// (el caballo —caballo() en dibujo.js—: el barril, el pecho, el anca, el cuello, la cabeza y las cuatro patas)
const CABALLO = [[[-1, 0, 39], [21, 8.6, 9]], [[15, 0, 41], [8.5, 8, 9.5]], [[-17, 0, 42], [9, 8.6, 9.5]], [[22, 0, 52], [6.5, 5, 8.5]], [[31, 0, 59], [6.5, 3.6, 5]],
  [[14, 5, 18], [2.6, 2.6, 18]], [[14, -5, 18], [2.6, 2.6, 18]], [[-17, 5, 20], [3.6, 3.2, 20]], [[-17, -5, 20], [3.6, 3.2, 20]]];
const cajaEn = (c, h) => ({ tipo: 'caja', c, h });
const caja = (ha, hb, z0, z1) => ({ tipo: 'caja', c: [0, 0, (z0 + z1) / 2], h: [ha, hb, (z1 - z0) / 2] });
const FORMAS = {
  mesa: o => [caja(o.ma || 24, o.mb || 12, (o.alto || 25) - 1.6, o.alto || 25)],
  estufa: o => [caja(5, 8, 0, o.alto || 21)],
  fregadero: o => [caja(12, 5.5, 0, o.alto || 24)],
  caja: o => [caja(o.a / 2, o.b / 2, 0, o.alto)],
  mantequera: o => [caja(4.5, 4.5, 0, o.alto || 17)],
  cama: o => [caja(12, (o.largo || 50) / 2, 0, o.alto || 14)],
  pesebre: () => [caja(13, 3.6, 0, 9)],
  vaca: () => [...VACA, ...VACA_RESTO].map(([c, r]) => ({ tipo: 'eli', c, r })),
  caballo: () => CABALLO.map(([c, r]) => ({ tipo: 'eli', c, r })),
  carrito: () => [cajaEn([-1, 0, 17.5], [11, 13.5, 3.5]), cajaEn([-3.25, 0, 22.5], [3.75, 13, 1.5]), cajaEn([-8, 0, 28], [.6, 13, 4]), cajaEn([0, 16.5, 13], [13, .8, 13]), cajaEn([0, -16.5, 13], [13, .8, 13])],   // (el piso, el banco —la tabla—, el respaldo, las ruedas)
};
// (cuánto se deja hundir cada cosa, y cada parte: la mano se apoya; la cabeza contra la vaca, la mejilla; en la cama, la almohada)
const BLANDO = { cama: 2.5, vaca: 1.2, mesa: .4, '*': .3 }, EXTRA = { mano: .8, 'cabeza|vaca': 2.5, 'cabeza|cama': 2.5 }, HOLGURA = .5;
// (y lo que cede cada parte del cuerpo —la carne y la ropa—: el busto y el trasero bastante, el muslo algo, el pelo y las
// mangas poco. Contra una cosa se suma a lo que cede la cosa; entre dos personas, lo de las dos partes)
const CEDE = { pecho: 1.5, trasero: 1.3, muslo: .8, espalda: .6, brazo: .4, antebrazo: .3, codo: .2, rodilla: .2, cabeza: .4, pierna: .3, mano: 0 };
const cede = q => CEDE[q.replace(/\d+$/, '')] ?? .2;
const sum = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
// las partes de un cuerpo armado (r: lo que devuelve Esqueleto.armar o Dibujo.dibujar), subidas dz (en la cama)
function partes(r, dz = 0){
  const m = r.m, up = p => [p[0], p[1], p[2] + dz], out = [[up(r.cabeza), m.cabeza, 'cabeza'], [up(r.pecho), m.hombros * .8, 'pecho']];
  for (const [p, rr, q] of r.esferas || []) if (q !== 'cabeza') out.push([up(p), rr, q]);
  const tramo = (a, b, rr, q) => { for (const k of [.33, .66]) out.push([up(lerp(a, b, k)), rr, q]); };
  for (const l of [0, 1]) { tramo(r.hombro[l], r.codo[l], m.gBrazo, 'brazo'); tramo(r.codo[l], r.mano[l], m.gBrazo, 'antebrazo');
    tramo(r.cad[l], r.rodilla[l], m.gPierna * 1.2, 'muslo'); tramo(r.rodilla[l], r.tobillo[l], m.gPierna, 'pierna'); }
  return out;
}
// (cuánto se mete una esfera —centro p en el mundo, radio rr— en una cosa: >0 es que se mete)
function hondura(ob, p, rr){
  const g = (ob.giro || 0) * Math.PI / 180, dx = p[0] - ob.en[0], dy = p[1] - ob.en[1], q = [dx * Math.cos(g) + dy * Math.sin(g), -dx * Math.sin(g) + dy * Math.cos(g), p[2] - (ob.en[2] || 0)];
  let peor = -Infinity;
  for (const f of (FORMAS[ob.cosa] || (() => []))(ob)) {
    const d = [q[0] - f.c[0], q[1] - f.c[1], q[2] - f.c[2]];
    if (f.tipo === 'caja') { const fuera = d.map((v, i) => Math.max(0, Math.abs(v) - f.h[i])), dist = Math.hypot(...fuera);
      peor = Math.max(peor, dist > 0 ? rr - dist : rr + Math.min(...d.map((v, i) => f.h[i] - Math.abs(v)))); }
    else { const v = d.reduce((s, x, i) => s + (x / (f.r[i] + rr)) ** 2, 0); if (v < 1) peor = Math.max(peor, (1 - Math.sqrt(v)) * (Math.min(...f.r) + rr)); }
  }
  return peor;
}
// revisar: personas [{ id, r, dz }], cosas [{ id, cosa, en, giro, … }]; opc.toca: quienes se tocan a propósito (dar, perdonar)
function revisar(personas, cosas, opc = {}){
  const hits = [];
  for (const P of personas) { if (!P.r) continue; const pz = partes(P.r, P.dz || 0), cad = P.r.cadera;
    for (const ob of cosas) { if (!FORMAS[ob.cosa] || Math.hypot(ob.en[0] - cad[0], ob.en[1] - cad[1]) > 90) continue;
      let peor = null;
      for (const [p, rr, q] of pz) { const t = (BLANDO[ob.cosa] ?? BLANDO['*']) + HOLGURA + cede(q) + (EXTRA[q] || 0) + (EXTRA[q + '|' + ob.cosa] || 0), h = hondura(ob, p, rr) - t;
        if (h > 0 && (!peor || h > peor.hondo)) peor = { quien: P.id, parte: q, con: ob.id || ob.cosa, hondo: +h.toFixed(2) }; }
      if (peor) hits.push(peor); }
  }
  for (let i = 0; i < personas.length; i++) for (let j = i + 1; j < personas.length; j++) { const A = personas[i], B = personas[j]; if (!A.r || !B.r) continue;
    if (Math.hypot(A.r.cadera[0] - B.r.cadera[0], A.r.cadera[1] - B.r.cadera[1]) > 40) continue;
    const tol = opc.toca?.has(A.id) || opc.toca?.has(B.id) ? 4 : .5, pa = partes(A.r, A.dz || 0).filter(x => /cabeza|pecho|trasero|espalda/.test(x[2])), pb = partes(B.r, B.dz || 0).filter(x => /cabeza|pecho|trasero|espalda/.test(x[2]));
    let peor = null;
    for (const [p, r1, q1] of pa) for (const [s, r2, q2] of pb) { const h = r1 + r2 - Math.hypot(p[0] - s[0], p[1] - s[1], p[2] - s[2]) - tol - cede(q1) - cede(q2);
      if (h > 0 && (!peor || h > peor.hondo)) peor = { quien: A.id, parte: q1, con: B.id + ' (' + q2 + ')', hondo: +h.toFixed(2) }; }
    if (peor) hits.push(peor);
  }
  return hits;
}
// (lo que el gesto trae —la vaca de quien ordeña—, pasado al mundo: dónde queda y hacia dónde mira)
function delGesto(r, ob){
  const R = r.R0, ap = v => [R[0] * v[0] + R[1] * v[1] + R[2] * v[2], R[3] * v[0] + R[4] * v[1] + R[5] * v[2], R[6] * v[0] + R[7] * v[1] + R[8] * v[2]];   // (R0: la matriz de 3 × 3, por filas, como en esqueleto.js)
  const g = (ob.giro || 0) * Math.PI / 180, en = sum([r.cadera[0], r.cadera[1], 0], ap(ob.en)), ax = ap([Math.cos(g), Math.sin(g), 0]);
  return { ...ob, en, giro: Math.atan2(ax[1], ax[0]) * 180 / Math.PI };
}
// ---- el empuje: si alguna parte del cuerpo se mete en algo sólido —más de lo que ceden la cosa y esa parte—, cuánto
// correr a la persona en el suelo para que salga. Vale para todo lo que tenga forma (la mesa, la vaca con su cabeza y
// sus patas, el caballo, el carrito), sin reglas por cosa ni por acción: lo que se mete de arriba (la mano apoyada en
// la mesa) no empuja de lado. r: el cuerpo como se dibujó; opc.dx, dy: lo que se movió desde entonces
function empuje(r, cosas, dz = 0, opc = {}){
  const off = [opc.dx || 0, opc.dy || 0, 0], pz = partes(r, dz).map(([p, rr, q]) => [sum(p, off), rr, q]), cad = sum(r.cadera, off);
  const cerca = cosas.filter(ob => FORMAS[ob.cosa] && Math.hypot(ob.en[0] - cad[0], ob.en[1] - cad[1]) < 90);
  let tot = [0, 0];
  for (let it = 0; it < 4; it++) { let mx = null;
    for (const ob of cerca) { const b = BLANDO[ob.cosa] ?? BLANDO['*'];
      for (const [p0, rr, q] of pz) { const p = [p0[0] + tot[0], p0[1] + tot[1], p0[2]], t = b + cede(q) + (EXTRA[q] || 0) + (EXTRA[q + '|' + ob.cosa] || 0), h = hondura(ob, p, rr) - t;
        if (h <= 0) continue;
        const e = .25, gx = hondura(ob, [p[0] + e, p[1], p[2]], rr) - hondura(ob, [p[0] - e, p[1], p[2]], rr), gy = hondura(ob, [p[0], p[1] + e, p[2]], rr) - hondura(ob, [p[0], p[1] - e, p[2]], rr), l = Math.hypot(gx, gy);
        if (l < 1e-4) continue;
        if (!mx || h > mx.h) mx = { h, d: [-gx / l, -gy / l] }; } }
    if (!mx) break; tot = [tot[0] + mx.d[0] * (mx.h + .1), tot[1] + mx.d[1] * (mx.h + .1)]; }
  const l = Math.hypot(...tot), max = opc.max ?? 8; return l > max ? tot.map(v => v * max / l) : tot;
}
// ---- las colisiones como restricciones: después de armar la pose, si alguna parte de arriba (la cabeza, el pecho, la
// espalda, los brazos, las manos) se mete en algo sólido más de lo que cede, se busca el cambio más chico de la pose —el
// tronco que se inclina o gira, la cabeza, cada brazo en sus tres ángulos— que la saca: se minimiza lo que se mete (al
// cuadrado, pesa mucho) más lo que se aparta de la pose pedida (pesa poco), bajando de a un ángulo, con pasos de 16°,
// 8°, 4° y 2°. Las piernas y el trasero no: los ponen el suelo, la silla o el carrito, y no hay qué cambiar arriba.
// armar: pose → el cuerpo (Esqueleto.armar con su rumbo y su lugar). opc.prev: el ajuste del cuadro anterior —se parte
// de él, un poco aflojado, para que no salte de un cuadro al otro y vuelva solo a la pose pedida cuando ya no choca—.
// Devuelve { pose, d (el ajuste), antes y despues: { peor, quien, total } }
const AJUSTA = [['inclinar'], ['girar'], ['cabeza', 0], ['cabeza', 1], ['brazos', 0, 0], ['brazos', 0, 1], ['brazos', 0, 2], ['brazos', 1, 0], ['brazos', 1, 1], ['brazos', 1, 2]];
const PESO_AJ = { inclinar: 3, girar: 2, cabeza: 1, brazos: .5 }, ARRIBA = /^(cabeza|pecho|espalda|brazo|antebrazo|codo|mano)$/;
function meterse(r, cosas, dz = 0){
  let total = 0, peor = 0, quien = null;
  for (const [p, rr, q] of partes(r, dz)) { if (!ARRIBA.test(q)) continue;
    for (const ob of cosas) { const h = hondura(ob, p, rr) - ((BLANDO[ob.cosa] ?? BLANDO['*']) + HOLGURA + cede(q) + (EXTRA[q] || 0) + (EXTRA[q + '|' + ob.cosa] || 0));
      if (h > 0) { total += h * h; if (h > peor) { peor = h; quien = q + ' en ' + (ob.id || ob.cosa); } } } }
  return { total, peor: +peor.toFixed(2), quien };
}
function ajustar(armar, pose, cosas, opc = {}){
  const dz = opc.dz || 0, r0 = armar(pose), cad = r0.cadera, cerca = cosas.filter(ob => FORMAS[ob.cosa] && Math.hypot(ob.en[0] - cad[0], ob.en[1] - cad[1]) < 90);
  const antes = meterse(r0, cerca, dz), n = AJUSTA.length;
  const tiene = AJUSTA.map(v => { let x = pose; for (const k of v) x = x?.[k]; return typeof x === 'number' || (v.length === 1 && x == null); });
  const con = d => { if (d.every(x => !x)) return pose; const p = JSON.parse(JSON.stringify(pose));
    AJUSTA.forEach((v, i) => { if (!d[i] || !tiene[i]) return; let o = p; for (const k of v.slice(0, -1)) o = o[k]; const k = v[v.length - 1]; o[k] = (o[k] || 0) + d[i]; }); return p; };
  let d = (opc.prev && opc.prev.length === n ? opc.prev : Array(n).fill(0)).map(x => Math.abs(x) < .5 ? 0 : x * .85);
  if (!cerca.length) return { pose, d: Array(n).fill(0), antes, despues: antes };
  let evals = 0; const costo = d => { evals++; const m = meterse(armar(con(d)), cerca, dz); return { c: m.total * 100 + d.reduce((t, x, i) => t + PESO_AJ[AJUSTA[i][0]] * x * x, 0) / 100, m }; };
  let cur = costo(d);
  if (cur.m.peor > 0) for (const paso of [16, 8, 4, 2]) { let mejoro = true;
    while (mejoro && evals < (opc.max || 160)) { mejoro = false;
      for (let i = 0; i < n; i++) { if (!tiene[i]) continue;
        for (const sg of [1, -1]) { const e = d.slice(); e[i] = Math.max(-70, Math.min(70, e[i] + sg * paso)); if (e[i] === d[i]) continue;
          const c = costo(e); if (c.c < cur.c - 1e-6) { d = e; cur = c; mejoro = true; break; } } } }
  }   // (aunque ya salga con el paso grande, se sigue con los chicos: así queda el cambio más chico que la saca)
  return { pose: con(d), d, antes, despues: cur.m, evals };
}
// ---- el sombrero que choca: si el ala o la copa se meten en algo (la panza de la vaca al ordeñar, la mesa), se ladea
// hacia el otro lado, como empujado. Se prueban giros alrededor de ejes horizontales —de a 8°, hasta 48°— y se queda
// con el menor que lo saca (o, si ninguno, con el que menos se mete). Devuelve { eje, ang } (en el mundo; ang en
// grados), para pose.sombrero; quien llama lo suaviza de un cuadro al otro
const rot = (e, a) => { const [x, y, z] = e, c = Math.cos(a), s = Math.sin(a), t = 1 - c;
  return [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c]; };
const apM = (A, v) => [A[0] * v[0] + A[1] * v[1] + A[2] * v[2], A[3] * v[0] + A[4] * v[1] + A[5] * v[2], A[6] * v[0] + A[7] * v[1] + A[8] * v[2]];
function sombrero(r, cosas, dz = 0){
  const rad = r.m.cabeza, hc = [r.cabeza[0], r.cabeza[1], r.cabeza[2] + dz], Rh = r.Rh;
  const cerca = cosas.filter(ob => FORMAS[ob.cosa] && Math.hypot(ob.en[0] - hc[0], ob.en[1] - hc[1]) < 70);
  if (!cerca.length) return null;
  // (los puntos del sombrero, desde el centro de la cabeza: el ala —un anillo— y la copa)
  const loc = [];
  for (let k = 0; k < 14; k++) { const a = k / 14 * 2 * Math.PI; loc.push([Math.cos(a) * rad * 1.2, Math.sin(a) * rad * 1.2, rad * .9]); }
  for (let k = 0; k < 6; k++) { const a = k / 6 * 2 * Math.PI; loc.push([Math.cos(a) * rad * .55, Math.sin(a) * rad * .55, rad * 1.28]); }
  const base = loc.map(v => apM(Rh, v));
  const cuanto = M => { let t = 0; for (const v of base) { const w = M ? apM(M, v) : v, p = sum(hc, w);
    for (const ob of cerca) { const h = hondura(ob, p, .3) - ((BLANDO[ob.cosa] ?? BLANDO['*']) + .2); if (h > 0) t += h; } } return t; };
  if (cuanto(null) <= 0) return null;
  let mejor = { eje: [1, 0, 0], ang: 0, t: cuanto(null) };
  for (let ang = 8; ang <= 48; ang += 8) { let hay = false;
    for (let k = 0; k < 8; k++) { const a = k / 8 * 2 * Math.PI, eje = [Math.cos(a), Math.sin(a), 0], t = cuanto(rot(eje, ang * Math.PI / 180));
      if (t < mejor.t - 1e-6) { mejor = { eje, ang, t }; if (t <= 0) hay = true; } }
    if (hay) break; }
  return { eje: mejor.eje, ang: mejor.ang };
}
// ---- el registro: uno por clase, el más hondo, con su estado; en localStorage
function Registro(clave, max = 400){
  let items = {}; try { items = JSON.parse(localStorage.getItem(clave) || '{}'); } catch (e) {}
  let sucio = false, ultimo = 0, encendido = true;
  const guardar = (ya) => { const t = Date.now(); if (!sucio || (!ya && t - ultimo < 2000)) return; ultimo = t; sucio = false; try { localStorage.setItem(clave, JSON.stringify(items)); } catch (e) {} };
  return {
    get encendido(){ return encendido; }, set encendido(v){ encendido = v; },
    anotar(hits, estado, que = ''){
      if (!encendido) return 0; let nuevos = 0;
      for (const h of hits) { const k = [h.quien, h.parte, h.con, que].join('|'), v = items[k];
        if (!v) { if (Object.keys(items).length >= max) continue; items[k] = { ...h, que, veces: 1, cuando: new Date().toISOString(), estado: estado(h) }; nuevos++; sucio = true; }
        else { v.veces++; sucio = true; if (h.hondo > v.hondo + .05) { Object.assign(v, h); v.estado = estado(h); } } }
      guardar(); return nuevos;
    },
    lista: () => Object.values(items).sort((a, b) => b.hondo - a.hondo),
    borrar(){ items = {}; sucio = true; guardar(true); },
    json: () => JSON.stringify(Object.values(items).sort((a, b) => b.hondo - a.hondo), null, 1),
    guardar: () => guardar(true),
  };
}
// ---- el botón ⚠ (cuántos hay) y su lista: volver a cada uno (alIr), descargar el JSON, borrar, pausar el registro
function panel(barra, reg, alIr, nombre = 'colisiones', opc = {}){   // (opc: icono, titulo, en —«mano derecha en la mesa» / «… al correr»—; el de los movimientos bruscos usa el mismo)
  const icono = opc.icono || '⚠', titulo = opc.titulo || 'colisiones', en = opc.en ?? 'en';
  const b = document.createElement('button'); b.title = titulo + ' registradas'; b.className = 'prueba'; barra.appendChild(b);
  const pn = document.createElement('div'); pn.style.cssText = 'position:fixed;right:8px;top:52px;max-width:min(440px,94vw);max-height:62vh;overflow:auto;background:rgba(251,246,234,.97);border:1px solid #b9a27e;border-radius:10px;padding:8px 10px;font:13px Georgia,serif;color:#3a2414;display:none;z-index:20;box-shadow:0 4px 18px rgba(0,0,0,.18)';
  document.body.appendChild(pn);
  const contar = () => { const n = reg.lista().length; b.textContent = icono + ' ' + n; b.classList.toggle('si', pn.style.display !== 'none'); };
  const armar = () => { pn.innerHTML = ''; const L = reg.lista();
    const cab = document.createElement('div'); cab.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px;align-items:center';
    cab.innerHTML = `<b style="flex:1">${L.length} ${titulo}</b>`;
    const bt = (t, f) => { const x = document.createElement('button'); x.textContent = t; x.style.cssText = 'font:inherit;padding:2px 8px;border-radius:9px;border:1px solid #b9a27e;background:#fbf6ea'; x.onclick = f; cab.appendChild(x); return x; };
    bt('⬇ JSON', () => { reg.guardar(); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([reg.json()], { type: 'application/json' })); a.download = nombre + '.json'; a.click(); });
    bt(reg.encendido ? '⏸ pausar' : '▶ seguir', () => { reg.encendido = !reg.encendido; armar(); });
    bt('🗑 borrar', () => { if (confirm(`¿Borrar las ${titulo} registradas?`)) { reg.borrar(); armar(); contar(); } });
    pn.appendChild(cab);
    for (const h of L.slice(0, 80)) { const f = document.createElement('div'); f.style.cssText = 'padding:3px 0;border-top:1px solid #e6d9bf;display:flex;gap:6px;align-items:baseline';
      f.innerHTML = `<span style="flex:1"><b>${h.quien}</b> · ${h.parte} ${en} <b>${h.con}</b>${h.que ? ' · ' + h.que : ''} <span style="color:#8a6a48">(${h.hondo} · ×${h.veces})</span></span>`;
      if (alIr) { const x = document.createElement('button'); x.textContent = 'ir'; x.style.cssText = 'font:inherit;padding:1px 7px;border-radius:8px;border:1px solid #b9a27e;background:#fbf6ea'; x.onclick = () => alIr(h); f.appendChild(x); }
      pn.appendChild(f); } };
  b.onclick = () => { const ab = pn.style.display === 'none'; pn.style.display = ab ? 'block' : 'none'; if (ab) armar(); contar(); };
  contar(); return { contar, armar };
}
return { FORMAS, BLANDO, CEDE, partes, hondura, revisar, empuje, meterse, ajustar, delGesto, sombrero, rot, Registro, panel };
});

#!/usr/bin/env node
// LOS RELATOS: para validar que lo que hace cada verbo se ve como debería. Cada verbo dice, en su «se_ve», cómo debería
// verse paso a paso (docs/lenguaje). Esto vive unos días de Tejas Verdes en el mundo, minuto a minuto, y por cada vez que
// alguien hace un verbo con «se_ve» cuenta lo que pasó de verdad: dónde estaba y qué había ahí al empezar; cada lugar o
// cuadrante que pisa, su postura y junto a qué, las cosas que cambian de sitio cerca, a quién sigue, dónde están los
// otros que nombra, lo que se dicen; y si se cumplió o se cortó. Lo escribe en trazas/relatos.md: lo que debería verse
// junto a lo que pasó, para que un juez (una persona, o un agente) diga si es coherente y, si no, en qué paso.
// Uso: node tools/mundo/relatos.js [--dias 7] [--desde 5] [--semilla 1] [--por 2] [--foco ana,diana] [--salida relatos.md] [--cubrir 40]
//   (el invierno: --desde 200 --salida relatos_invierno.md)
//   (por: episodios por verbo; foco: a quiénes se evalúa —sus episodios—; las demás salen solo si se cruzan con ellas)
const path = require('path'), fs = require('fs');
const RAIZ = path.resolve(__dirname, '..', '..'), SALIDA = path.join(RAIZ, 'trazas', process.argv.includes('--salida') ? process.argv[process.argv.indexOf('--salida') + 1] : 'relatos.md');
const { datos } = require('../lenguaje/construir.js'), { Motor } = require('../lenguaje/motor.js'), { MundoMinimo } = require('./mundo_minimo.js'), { Mundo } = require('./mundo.js');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? +process.argv[i + 1] : d; };
const CUBRIR = arg('cubrir', 0), PASO = arg('paso', .1), DIAS = arg('dias', 7), DESDE = arg('desde', 5), SEMILLA = arg('semilla', 1), POR = arg('por', 2);
const D = datos(path.join(RAIZ, 'docs', 'lenguaje')), G = Mundo.geografia();
const W = Mundo(G); MundoMinimo.mundo = W; MundoMinimo.viajes = {}; W.E.t = (DESDE - 1) * 1440;
const M = Motor(D, { dia: DESDE, hora: 0, vidas: 'tejas_verdes', historias: [], semilla: SEMILLA }, MundoMinimo);
const FOCO = (process.argv.includes('--foco') ? process.argv[process.argv.indexOf('--foco') + 1].split(',') : null);
const QUIENES = Object.keys(D.vidas.tejas_verdes).filter(q => !FOCO || FOCO.includes(q));

// (cómo se dice cada cosa: una persona, un lugar —un cuadrante, con su zona—, una cosa, una hora)
const hhmm = m0 => { const m = Math.round(m0 * 60) / 60, s = Math.round((m % 1) * 60) % 60; return `${String(Math.floor((m % 1440) / 60)).padStart(2, '0')}:${String(Math.floor(m % 60)).padStart(2, '0')}${s ? ':' + String(s).padStart(2, '0') : ''}`; };
const hhmm0 = m => hhmm(Math.floor(m));
const nom = q => D.personas[q] || q;
const zona = l => G.lugares[l]?.zona || G.lugares[l]?.vista || l;
const lugar = l => { if (l == null) return '—'; const x = G.lugares[l]; return x?.celda ? `${W.nombre(l)} (cuadrante ${x.celda.join(',')})` : W.nombre(l); };
const cosa = (x, n) => (D.cosas?.tipos?.[x]?.titulo || x).replace(/^(los|las|la|el|un|una) /, '');
const verCuadro = c => [c.postura?.replace('_', ' '), c.mira ? 'mira: ' + mostrar(c.mira) : 'no mira nada en particular', c.mano ? 'en la mano: ' + cosa(c.mano) : c.gesto ? 'nada en la mano (las manos, en el gesto)' : 'las manos libres', c.gesto ? 'gesto: ' + c.gesto : 'sin gesto'].filter(Boolean).join(' · ');
const mostrar = v => (typeof v === 'object' && v ? '(una condición)' : D.personas[v] || D.lugares[v]?.nombre || (D.cosas?.tipos?.[v]?.titulo) || D.individuos?.tejas_verdes?.[v]?.titulo || String(v));
// («{guarda}»: el mueble donde se guarda la cosa —la del parámetro «cosa»—, en el lugar donde empezó)
const guardaDe = (ll, l) => { const i = (D.verbos[ll.verbo].params || []).indexOf('cosa'); return i >= 0 && l ? D.cosas?.tipos?.[ll.args[i]]?.guarda?.[zona(l)] : undefined; };
// (en la prosa, con artículo —junto a la alacena—; en la mirada, el mueble solo, como los otros —mira: estufa—)
const sePuede = (txt, ll, l, prosa = true) => { const ps = D.verbos[ll.verbo].params || []; return txt.replace(/\{(\w+)\}/g, (_, p) => { if (p === 'guarda') { const g = guardaDe(ll, l); return g ? (prosa ? (/a$/.test(g) ? 'la ' : 'el ') : '') + g : 'su sitio'; } const i = ps.indexOf(p); return i >= 0 && ll.args[i] !== undefined ? mostrar(ll.args[i]) : '—'; }); };

// ---------------------------------------------------------------- vivir, minuto a minuto, y anotar
const abiertos = {}, hechos = {}, cosasAntes = JSON.stringify(W.E.cosas);
let antesC = JSON.parse(cosasAntes), regVisto = 0;
const estado = q => { const p = W.E.personas[q] || {}; return { pasos: p.viaje?.pasos, i: p.viaje?.i || 0, lugar: p.lugar, viaje: p.viaje ? p.viaje.a : null, llega: p.viaje?.llega, que: p.ocupado?.que || null, desde: p.ocupado?.desde ?? null, postura: p.ocupado?.postura || null, junto_a: p.ocupado?.junto_a || null, sigue: p.sigue || 'nadie', cuadro: W.E.personas[q] ? JSON.stringify(W.cuadro(q)) : null }; };
const antes = Object.fromEntries(QUIENES.map(q => [q, estado(q)]));
const ocAntes = {};   // (lo que hacía cada uno en la mirada anterior: sus cuadros, por si termina entre dos)
const fin = (DESDE - 1 + DIAS) * 1440;
// (--cubrir N: después de los días pedidos, sigue viviendo —hasta N días más— solo por los verbos que todavía no tienen
// episodio —lo que pasa poco: un resfriado, un reto—; para cuando los tiene todos, o cuando pasan quince días sin uno nuevo)
const conVista = Object.keys(D.verbos).filter(v => D.verbos[v].se_ve), extra = [];
let ultimoNuevo = fin;
const falta = v => !(hechos[v] || []).some(A => A.ok) && !extra.includes(v);
// (cada 6 segundos de juego: un paso de cuadrante dura menos de un minuto, y así el orden de lo que pasa es el real)
// (los días de más, mientras no hay ningún episodio abierto, se mira cada minuto —no hay nada que anotar al segundo—: así
// cubrir cuesta poco; «paso» es lo que pasó desde la mirada anterior)
let paso = PASO, sig = PASO;
for (let m = (DESDE - 1) * 1440; m <= fin + CUBRIR * 1440; paso = sig, m = Math.round((m + sig) * 10) / 10) {
  if (m > fin && (!conVista.some(falta) || m - ultimoNuevo > 15 * 1440) && !Object.keys(abiertos).length) break;
  M.alTiempo(m); W.avanzarHasta(m);
  // (las cosas que cambiaron de sitio este minuto)
  const ahoraC = W.E.cosas, cambios = [];
  for (const sitio of new Set([...Object.keys(antesC), ...Object.keys(ahoraC)])) for (const x of new Set([...Object.keys(antesC[sitio] || {}), ...Object.keys(ahoraC[sitio] || {})])) {
    const a = antesC[sitio]?.[x] || 0, b = ahoraC[sitio]?.[x] || 0; if (a !== b) cambios.push({ sitio, x, a, b }); }
  const previoC = antesC; antesC = JSON.parse(JSON.stringify(ahoraC));
  const lineas = M.registro.slice(regVisto).filter(r => r.tipo === 'linea' || /^(💬|✉|✋|🤝|⚖|🤲|🩺|📰|⇄|✔ .* recado|⚑|👀)/.test(r.t)); regVisto = M.registro.length;
  for (const q of QUIENES) {
    const e = estado(q), pila = M.haciendoVez(q), claves = new Set();   // (sin su vida: lo que eligió, y adentro)
    // (lo que cambió de esta persona, este minuto)
    const ev = [];
    // (cuándo empezó lo de ahora, al segundo: su primer cuadro; lo de antes terminó ahí)
    const ocq = W.E.personas[q]?.ocupado, ini = e.que !== antes[q].que || e.desde !== antes[q].desde ? Math.min(m, ...(ocq?.cuadros || []).map(c => c.desde).filter(t => t > m - paso - 1e-6)) : m;
    // (los lugares que pisó, a la hora en que los pisó —la del mundo—: nunca después de empezar lo de ahora)
    for (const x of pasados(q, antes[q], e)) ev.push({ t: Math.max(m - paso, Math.min(x.t ?? m, ini, m)), x: `${nom(q)} está en ${lugar(x.l)}` });
    if (e.viaje && e.viaje !== antes[q].viaje) ev.push(`${nom(q)} sale hacia ${lugar(e.viaje)}`);
    if ((e.que !== antes[q].que || e.desde !== antes[q].desde) && e.que) ev.push({ t: ini, x: `${nom(q)}: ${e.que.replace(/_/g, ' ')}${e.postura && !W.E.personas[q]?.ocupado?.cuadros ? ', ' + e.postura.replace('_', ' ') : ''}${e.junto_a ? ', junto a ' + e.junto_a : ''}` });
    // (los cuadros, con su hora exacta —la del mundo—: también los que empiezan y terminan entre dos miradas, de unos
    // segundos —al empezar, 5 s—, que mirando cada 6 se perderían)
    if (e.sigue !== antes[q].sigue) ev.push({ t: Math.max(m - paso, Math.min(ini, m, ...(ocAntes[q] && ocAntes[q] !== W.E.personas[q]?.ocupado && ocAntes[q].hasta > m - paso ? [ocAntes[q].hasta] : []))), x: e.sigue === 'nadie' ? `${nom(q)} deja de seguir a ${nom(antes[q].sigue)}` : `${nom(q)} sigue a ${nom(e.sigue)}` });   // (a la hora en que terminó lo que lo cambió —dejar de seguir—, no a la de la mirada)
    { const oc = W.E.personas[q]?.ocupado, prev = m - paso, ahora = e.cuadro && JSON.parse(e.cuadro), dc = c => `${nom(q)} se ve${c.cual ? ' (' + { empieza: 'al empezar', mientras: 'mientras', termina: 'al terminar' }[c.cual] + ')' : ''}: ${verCuadro(c)}`;
      // (lo que terminó entre dos miradas: sus cuadros que quedaban —dejar de seguir dura tres segundos—, a su hora)
      const viejo = ocAntes[q]; if (viejo && viejo !== oc) { const ya = antes[q].cuadro && JSON.parse(antes[q].cuadro).cual;
        for (const c of viejo.cuadros || []) if (c.desde > prev - 1e-6 && c.desde <= m + 1e-6 && c.hasta > c.desde && c.cual !== ya && c.desde < (oc?.desde ?? Infinity)) ev.push({ t: c.desde, x: dc(c) }); }
      ocAntes[q] = oc;
      for (const c of oc?.cuadros || []) if (c.desde > prev - 1e-6 && c.hasta <= m + 1e-6 && c.hasta > c.desde && c.cual !== ahora?.cual && !(antes[q].que === e.que && antes[q].desde === e.desde && antes[q].cuadro && JSON.parse(antes[q].cuadro).cual === c.cual)) ev.push({ t: c.desde, x: dc(c) });
      if (e.cuadro && e.cuadro !== antes[q].cuadro) { const k = oc?.cuadros?.find(x => x.cual === ahora.cual); ev.push({ t: k && k.desde > prev - 1e-6 && k.desde <= m ? k.desde : m, x: dc(ahora) }); } }
    pila.forEach(({ ll, vez }) => {
      if (!D.verbos[ll.verbo]?.se_ve) return;
      const clave = q + '|' + vez; claves.add(clave);
      if (!abiertos[clave] && m > fin && !falta(ll.verbo)) return;   // (los días de más: solo lo que falta)
      if (!abiertos[clave]) {
        const z = zona(e.lugar), hay = Object.entries(previoC[z] || {}).filter(([, n]) => n).map(([x, n]) => `${cosa(x)} ${n}`).join(', '), lleva = Object.entries(previoC[q] || {}).filter(([, n]) => n).map(([x, n]) => `${cosa(x)} ${n}`).join(', ');
        const otros = ll.args.filter(a => typeof a === 'string' && D.personas[a] && a !== q);
        abiertos[clave] = { q, ll, lugar0: e.lugar, t0: m, desde: ini, otros, sitios: sitiosDe(ll.verbo), suyas: cosasDel(ll), alEmpezar: cosasAlEmpezar(ll.verbo), ev: [`al empezar: ${nom(q)} en ${lugar(e.lugar)}${antes[q].sigue && antes[q].sigue !== 'nadie' ? '; sigue a ' + nom(antes[q].sigue) : ''}${hay ? '; ahí hay: ' + hay : ''}${lleva ? '; lleva: ' + lleva : ''}${otros.map(o => `; ${nom(o)} en ${lugar(W.E.personas[o]?.lugar)}`).join('')}`] };
      }
      anotar(abiertos[clave], m, e, abiertos[clave].t0 === m ? ev.filter(x => typeof x === 'string' || x.t >= ini) : ev, cambios, lineas, q);
    });
    // (lo que terminó: se cumplió si lo anotó como hecho después de empezar; lo de este minuto, también es suyo)
    for (const [clave, A] of Object.entries(abiertos)) if (A.q === q && !claves.has(clave)) {
      anotar(A, m, e, ev.filter(x => typeof x === 'string' || x.t < ini), cambios, lineas, q, ini);
      const t = M.get(['hizo_t', q, A.ll.verbo]); A.t1 = ini; A.ok = t != null && t >= A.t0;
      if (!A.ok) { const ahora = M.haciendo(q).slice(1); A.ev.push(`${hhmm(m)} (se corta: ${ahora.length ? 'ahora ' + nom(q) + ' hace ' + ahora.join(' › ').replace(/_/g, ' ') : 'no pudo seguir'})`); }
      if (m > fin && A.ok && !(hechos[A.ll.verbo] || []).some(x => x.ok)) { ultimoNuevo = m; extra.push(A.ll.verbo); A.extra = true; }
      ((hechos[A.ll.verbo] ||= [])).push(A); delete abiertos[clave];
    }
    antes[q] = e;
  }
  sig = m >= fin && !Object.keys(abiertos).length && !(falta('dejar_de_seguir') && QUIENES.some(q => (W.E.personas[q]?.sigue || 'nadie') !== 'nadie')) ? 1 : PASO;   // (mientras alguien sigue a otro y falta dejar de seguir, al segundo: dura un instante)
}
// (las cosas que toca una acción: las que nombra su definición —y las de los verbos que usa, hasta tres niveles— y las
// que recibe como argumento: tomar huevos, los huevos)
function cosasDel(ll){ const S = new Set(), T = D.cosas?.tipos || {}, vistos = new Set();
  const ver = (x, n) => { if (typeof x === 'string') { if (T[x]) S.add(x); else if (n < 3 && D.verbos[x] && !vistos.has(x)) { vistos.add(x); ver(D.verbos[x], n + 1); } return; }
    if (Array.isArray(x)) return x.forEach(y => ver(y, n)); if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) { if (k === 'se_ve') continue; if (k === 'verbo' && D.verbos[v] && n < 3 && !vistos.has(v)) { vistos.add(v); ver(D.verbos[v], n + 1); } else ver(v, n); } };
  ver(D.verbos[ll.verbo], 0); ver(ll.args, 0); return S; }
// (las cosas que cambia al empezar —cocinar: un leño a la estufa—, la suya o la de sus pasos: en el primer instante de un
// episodio, solo esas son suyas; lo demás que cambia ese instante es de lo que terminó justo antes, o del comienzo)
function cosasAlEmpezar(v, n = 0){ const S = new Set(), T = D.cosas?.tipos || {}, d = D.verbos[v] || {};
  const ver = x => { if (typeof x === 'string') { if (T[x]) S.add(x); return; } if (Array.isArray(x)) return x.forEach(ver); if (x && typeof x === 'object') Object.values(x).forEach(ver); };
  ver(d.empieza); if (n < 3) for (const p of Object.values(d.pasos || {})) if (p && p.verbo) for (const x of cosasAlEmpezar(p.verbo, n + 1)) S.add(x);
  return S; }
// (los sitios que nombran los efectos del verbo —arrear la vaca: la huerta y el corral—: lo que cambia ahí, es suyo)
function sitiosDe(v){ const S = new Set(), ver = x => { if (Array.isArray(x)) return x.forEach(ver); if (!x || typeof x !== 'object') return; if (Array.isArray(x.camino) && x.camino[0] === 'cosas' && typeof x.camino[1] === 'string') S.add(x.camino[1]); Object.values(x).forEach(ver); };
  const d = D.verbos[v]; ver([d.deja, d.empieza]); return [...S]; }
// (los lugares que pisó desde el minuto anterior: todos los pasos de su viaje que pasó —en un minuto pueden ser dos
// cuadrantes—, y adonde llegó)
function pasados(q, a, e){
  const L = [];
  if (e.pasos && e.pasos === a.pasos) for (let k = a.i; k < e.i; k++) L.push(e.pasos[k]);
  else {   // (el viaje de antes terminó: lo que le quedaba por pisar, y el nuevo desde el principio)
    if (a.pasos && e.lugar === a.viaje) for (let k = a.i; k < a.pasos.length; k++) L.push(a.pasos[k]);   // (solo si llegó: un viaje que se detuvo, no pisó lo que le faltaba)
    if (e.pasos) for (let k = 0; k < e.i; k++) L.push(e.pasos[k]);
  }
  if (e.lugar !== a.lugar && L.at(-1)?.l !== e.lugar) L.push({ l: e.lugar, t: e.lugar === a.viaje ? a.llega : undefined });   // (llegó: a la hora de llegada del viaje)
  return L.filter((x, k) => x.l !== (k ? L[k - 1].l : a.lugar));
}
// (lo que pasó este minuto, en el relato de un episodio: lo de quien lo hace, las cosas que cambian cerca, los otros que
// nombra, lo que se dice)
// (cuándo cambió una cosa, al segundo —lo anota el mundo—; si no lo sabe, la hora de esta mirada)
function tCosa(c, m){ const t = MundoMinimo.cosas_t?.[c.sitio + '.' + c.x]; return t != null && t > m - paso - 1e-6 && t <= m + 1e-6 ? t : m; }
function anotar(A, m, e, ev, cambios, lineas, q, hasta = Infinity){
      // (las cosas que cambian cerca: de quien lo hace, o del lugar donde está —o donde estaba—)
      // (en el lugar: solo las cosas que su acción toca —lo que cambia otro ahí, no es suyo—)
      const lote = [];
      for (const c of cambios) if ((m !== A.t0 || A.alEmpezar.has(c.x)) && (c.sitio === q || A.otros.includes(c.sitio) || ((c.sitio === zona(e.lugar) || c.sitio === zona(A.lugarAntes ?? e.lugar) || A.sitios.includes(c.sitio)) && A.suyas.has(c.x)))) lote.push({ t: tCosa(c, m), x: `${cosa(c.x)}: ${c.sitio === q || A.otros.includes(c.sitio) ? 'con ' + nom(c.sitio) : 'en ' + (D.lugares[c.sitio]?.nombre || W.nombre(c.sitio))} ${c.a} → ${c.b}` });
      // (después de las cosas —lo que se deja, se deja antes de irse—; lo que tiene su hora exacta, en su orden)
      for (const x of ev) lote.push(typeof x === 'string' ? { t: m, x } : x);
      // (los otros que nombra: cómo se ven —jugar con otra: que la otra juegue también—, a su hora exacta)
      for (const o of A.otros) { const cu = W.E.personas[o] ? JSON.stringify(W.cuadro(o)) : null; if (cu && cu !== A['c_' + o]) { const c = JSON.parse(cu), k = W.E.personas[o].ocupado?.cuadros?.find(x => x.cual && x.cual === c.cual);
        const t = k && k.desde > m - paso - 1e-6 && k.desde <= m ? k.desde : m; if (t >= hasta) continue;
        lote.push({ t, x: `${nom(o)} se ve${c.cual ? ' (' + { empieza: 'al empezar', mientras: 'mientras', termina: 'al terminar' }[c.cual] + ')' : ''}: ${verCuadro(c)}` }); A['c_' + o] = cu; } }
      for (const x of lote.sort((p, r) => p.t - r.t)) A.ev.push(`${hhmm(x.t)} ${x.x}`);   // (en el orden en que pasó: sort es estable, y a la misma hora las cosas van primero)
      // (los otros que nombra: dónde van; y lo que se dice)
      A.lugarAntes = e.lugar;
      for (const o of A.otros) { const eo = W.E.personas[o]; if (eo && eo.lugar !== A['l_' + o]) { if (A['l_' + o] !== undefined) A.ev.push(`${hhmm(m)} ${nom(o)} está en ${lugar(eo.lugar)}`); A['l_' + o] = eo.lugar; } }
      if (hasta < m) return;   // (terminó antes de esta mirada: lo que se dijo ahora, es de lo que sigue)
      for (const r of lineas) if ((r.tipo === 'linea' && (r.q === q || A.otros.includes(r.q))) || (r.tipo !== 'linea' && (r.t.includes(nom(q))))) A.ev.push(`${hhmm(m)} ${r.tipo === 'linea' ? nom(r.q) + ': «' + r.t + '»' : r.t}`);
}

// (una Vista —los cuadros de lo que se ve—, dicha para el juez: cada cuadro con lo que hereda, y las cosas del final)
function verVista(d, ll, l){
  const V = d.se_ve, arg = x => (typeof x === 'string' ? sePuede(x, ll, l, false) : x), sin = ({ seg, ...c }) => c;
  const c0 = { postura: d.postura || 'de_pie', mira: d.junto_a || null, mano: null, gesto: null, ...sin(V.empieza || {}) }, c1 = { ...c0, ...sin(V.mientras || {}) }, c2 = { ...c1, ...sin(V.termina || {}) };
  const fmt = c => verCuadro({ ...c, mira: arg(c.mira), mano: arg(c.mano) });
  const L = [];
  if (V.donde) L.push(`- dónde: ${sePuede(V.donde, ll, l)}`);
  if (V.alrededor) L.push(`- alrededor: ${sePuede(V.alrededor, ll, l)}`);
  if (d.dura) L.push(`- dura: ${d.dura.replace(/m$/, ' min').replace(/h$/, ' h')} en total (si lo retoma, lo que le faltaba)`);
  if (V.empieza) L.push(`- al empezar (los primeros ${V.empieza.seg || 0} s): ${fmt(c0)}`);
  L.push(`- mientras (el resto): ${fmt(c1)}`);
  if (V.termina) L.push(`- al terminar (los últimos ${V.termina.seg || 0} s): ${fmt(c2)}`);
  const cs = (d.deja || []).filter(e => e.e === 'suma' && e.camino?.[0] === 'cosas').map(e => `${e.n > 0 ? '+' : ''}${e.n} ${cosa(e.camino[2])} ${typeof e.camino[1] === 'object' ? (D.personas[ll.args[e.camino[1].param]] ? 'con ' : 'en ') + mostrar(ll.args[e.camino[1].param]) : 'en ' + mostrar(e.camino[1])}`);
  if (cs.length) L.push(`- las cosas, justo al terminar: ${cs.join(', ')}`);
  const vis = (d.deja || []).filter(e => e.e === 'suma' && e.n > 0 && typeof e.camino?.[1] === 'object' && D.cosas?.tipos?.[e.camino[2]]?.en_la_mano).map(e => cosa(e.camino[2]));
  if (vis.length) L.push(`- después, al irse: camina con ${vis.join(' y ')} en la mano (se llevan a la vista)`);
  const gs = [...new Set([c0.gesto, c1.gesto, c2.gesto].filter(Boolean))];
  for (const g of gs) { const x = D.gestos?.[g]; L.push(x ? `- el gesto «${g}»: ${x.mueve} (${x.una_vez ? 'una vez, ' + x.vuelta + ' s' : 'se repite, una vuelta cada ' + x.vuelta + ' s, todo el cuadro'})` : `- el gesto «${g}»: (sin definir)`); }
  return L;
}

// ---------------------------------------------------------------- el informe: por verbo, unos episodios
const L = ['# Los relatos: lo que debería verse, y lo que pasó', '',
  `> Generado por \`node tools/mundo/relatos.js\` (${DIAS} días de Tejas Verdes desde el ${DESDE}, semilla ${SEMILLA}${CUBRIR ? `; y hasta ${CUBRIR} días más, solo por los verbos que faltaban: ${extra.length ? extra.join(', ') : 'ninguno apareció'}` : ''}). Para cada verbo con «se_ve», hasta ${POR} episodios`,
  '> que se cumplieron y uno que no: lo que el verbo dice que debería verse, y lo que el mundo registró de verdad, minuto a minuto.', ''];
const sinEp = [];
for (const [v, d] of Object.entries(D.verbos)) {
  if (!d.se_ve) continue; const E = hechos[v] || [];
  if (!E.length) { sinEp.push(v); continue; }
  const elegidos = [...E.filter(x => x.ok).slice(0, POR), ...E.filter(x => !x.ok).slice(0, 1)];
  L.push(`## ${v}`, '');
  for (const A of elegidos) {
    L.push(`**${nom(A.q)} · ${A.ll.verbo}(${A.ll.args.map(mostrar).join(', ')})**, día ${Math.floor(A.t0 / 1440) + 1}, ${hhmm(A.desde ?? A.t0)}–${hhmm(A.t1)} · ${A.ok ? 'se cumplió' : 'no se cumplió (se cortó o falló)'}${A.extra ? ' · (de los días de más)' : ''}`, '',
      'Debería verse:', ...(Array.isArray(d.se_ve) ? d.se_ve.map((p, i) => `${i + 1}. ${sePuede(p, A.ll)}`) : verVista(d, A.ll, A.lugar0)), '',
      'Lo que pasó:', ...A.ev.slice(0, 90).map(x => '- ' + x), ...(A.ev.length > 90 ? [`- … (${A.ev.length - 90} más)`] : []), '');
  }
}
if (sinEp.length) L.push('## Sin episodios en estos días', '', sinEp.map(v => '`' + v + '`').join(', '), '', '(Ninguna vida los hizo en estos días: o pasan muy poco, o nadie los hace —están en el lenguaje, para las historias o la jugadora—.)', '');
fs.writeFileSync(SALIDA, L.join('\n'));
const n = Object.values(hechos).reduce((a, E) => a + E.length, 0);
process.stdout.write(`→ ${path.relative(RAIZ, SALIDA)} · ${n} episodios de ${Object.keys(hechos).length} verbos con «se_ve»${sinEp.length ? ` · sin episodios: ${sinEp.join(', ')}` : ''}\n`);

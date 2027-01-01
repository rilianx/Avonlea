/* EL BANCO DE PRUEBAS: arma solo, para cualquier acción del lenguaje —simple o compuesta—, un rato del mundo donde hacerla, y la vive.
   Nadie escribe ejemplos: una acción nueva se prueba apenas existe.
     con quién y dónde  como se usa de verdad en las vidas y las historias (se siguen las recetas hasta el fondo, con sus
                        argumentos); si nadie la usa todavía, por el tipo de cada parámetro (Persona, Lugar, Cond…)
     lo que pide        se da por cierto —las cosas, los estados, dónde está cada uno—; si es algo que deja otra acción (ir de la mano,
                        estar en la calesa), se hace esa antes; si es que la otra esté haciendo algo, lo hace
     la otra persona    si en la historia las dos parten a la vez (se tambalea una, la sostiene la otra), se viven juntas
   Se intenta de varias maneras —juntas, cada una en su lado, a otra hora— y queda la que mejor sale; las que no, se anotan.
     Banco(D, G, raiz) → { nombres, probar(verbo) → { verbo, usos: [{ args, ES, estado, notas, supone, H, fallan }] } | { verbo, no } } */
const fs = require('fs'), path = require('path'), { reglas } = require('./reglas.js'), { grabar } = require('../mundo/grabar.js');
const J = JSON.stringify, esObj = x => x && typeof x === 'object';
const pon = (x, A) => !esObj(x) ? x : 'param' in x ? A[x.param] : Array.isArray(x) ? x.map(y => pon(y, A)) : Object.fromEntries(Object.entries(x).map(([k, v]) => [k, pon(v, A)]));
const instante = d => /^\d+s$/.test(d.dura) && parseInt(d.dura) <= 6;   // (la grabación mira cada 6 segundos)
const HORAS_PRUEBA = [10, 7.5, 15];
function Banco(D, G, raiz, opt = {}){
  const V = D.verbos, QS = Object.keys(D.personas), C = D.cosas.inicio;
  // ---------------------------------------------------------------- los tipos de los parámetros (del .ts) y los usos de verdad
  const TIPO = {}; (function lee(dir){ for (const f of fs.readdirSync(dir, { withFileTypes: true })) { const p = path.join(dir, f.name); if (f.isDirectory()) lee(p); else if (/\.ts$/.test(f.name)) for (const m of fs.readFileSync(p, 'utf8').matchAll(/(?:primitivo|receta)\('([^']+)',\s*\(([^)]*)\)/g)) TIPO[m[1]] = m[2].split(',').map(x => x.split(':')[1]?.trim().replace(/\W.*/, '') || 'string'); } })(path.join(raiz, 'docs', 'lenguaje'));
  const USOS = {}, vistas = new Set();
  function sigue(x, ctx, padre, tope){ if (!esObj(x)) return; if (typeof x.verbo === 'string' && Array.isArray(x.args) && V[x.verbo]) { const k = x.verbo + J(x.args); if (!vistas.has(k)) { vistas.add(k); (USOS[x.verbo] ||= []).push({ args: x.args, ctx, padre, tope }); const d = V[x.verbo]; if (d.pasos) sigue(pon(d.pasos, x.args), null, { verbo: x.verbo, args: x.args }, tope || { verbo: x.verbo, args: x.args, ctx }); } return; } for (const y of Object.values(x)) sigue(y, ctx, padre, tope); }
  for (const [h, H] of Object.entries(D.historias)) for (const [e, E] of Object.entries(H.encarga || {})) sigue(E.hace, { h, e });
  sigue(D.vidas, null);
  const sinResolver = a => /"param"/.test(J(a) || '');
  // ---------------------------------------------------------------- los argumentos
  const donde = (d, A) => { const l = pon(d.donde, A); return typeof l === 'string' && D.lugares[l] ? l : null; }, conMueble = id => Object.keys(D.muebles).find(l => D.muebles[l][id]);
  const cosaDe = () => Object.keys(D.cosas.tipos).find(x => D.cosas.tipos[x].en_la_mano && Object.values(C).some(c => c[x] > 0));
  function porTipo(v){ const d = V[v], T = TIPO[v]; if (!T) return null; let q = 0, l = 0; const cosa = cosaDe(), de = Object.keys(C).find(x => C[x][cosa] > 0), LUG = [conMueble(d.junto_a) || 'cocina', 'cuarto_de_estar', 'puente'];
    return T.map((t, i) => { const n = d.params[i]; switch (t) {
      case 'Persona': return ['ana', 'diana', 'marilla'][q++]; case 'Destino': case 'Lugar': return n === 'de' && d.params.includes('cosa') ? de : n === 'pieza' || n === 'cama' ? 'pieza' : LUG[l++];
      case 'number': return 1; case 'Cond': return { c: 'hora' }; case 'Duracion': return '1d'; case 'Medio': return Object.keys(D.medios)[0]; case 'Llamada': return { verbo: 'barrer', args: ['diana'] };
      case 'string': return n === 'cual' ? Object.keys(D.individuos?.tejas_verdes || {})[0] : n === 'mueble' ? 'sofa' : cosa; default: return undefined; } }); }
  // (lo que se espera, sea lo que sea: se cumple a los pocos minutos —una condición después de la otra—)
  function conHoras(args, hora, deVerdad){ let k = 0; const f = a => esObj(a) && a.c && !(deVerdad && /"haciendo"|\["mundo"/.test(J(a))) ? { c: 'cmp', camino: ['tiempo', 'hora'], op: '>=', valor: hora + .12 * ++k } : a; return { A: args.map(f), k }; }
  // (cuenta con que otra persona esté haciendo algo —«mientras Diana va a clases por aquí»—: ella lo hace; lo dice la acción, o la que la usa)
  const haciendo = (x, L = []) => { if (esObj(x)) { if (x.c === 'haciendo' && typeof x.quien === 'string') L.push(x); for (const y of Object.values(x)) haciendo(y, L); } return L; };
  const conElla = u => { const L = [u.args, pon(V[u.verbo].pasos || null, u.args), u.padre && pon(V[u.padre.verbo].pasos, u.padre.args)].flatMap(x => haciendo(x)), h = L.find(h => h.quien !== u.args[0]); if (!h) return []; const w = USOS[h.verbo]?.find(w => w.args[0] === h.quien && !sinResolver(w.args)); return w ? [[h.verbo, ...w.args]] : []; };
  // (la que solo contesta —recibir, perdonar, escuchar el reto—: la otra hace lo suyo —entregar, pedir perdón, retar—)
  const laOtraMitad = (v, args) => { const w = Object.keys(V).find(w => V[w].la_otra === v && V[w].params.every(p => /^_?(quien|q|a|otra|de)$/.test(p) || V[v].params.includes(p))); if (!w) return null; const ps = args.filter(a => D.personas[a]); let k = 0; const per = [ps[1], ps[0]]; return [w, ...V[w].params.map((p, i) => (TIPO[w]?.[i] === 'Persona' ? per[k++] : args[V[v].params.indexOf(p)]))]; };
  const compas = u => { if (!u.ctx) return []; const E = D.historias[u.ctx.h].encarga, yo = E[u.ctx.e]; if (!yo.tras?.length) return []; return Object.entries(E).filter(([e, x]) => e !== u.ctx.e && x.quien !== yo.quien && J(x.tras) === J(yo.tras) && J(x.hace.args).includes(`"${yo.quien}"`) && J(yo.hace.args).includes(`"${x.quien}"`)).map(([, x]) => [x.hace.verbo, ...x.hace.args]); };

  // ---------------------------------------------------------------- lo que pide, dado
  // (qué acción deja cierto eso: camino = valor)
  function quienDeja(cam, val){ for (const [n, d] of Object.entries(V)) if (d.tipo === 'primitivo') for (const e of d.deja || []) { if (!['deja', 'suma'].includes(e.e) || e.menos || e.camino?.length !== cam.length) continue; const A = {}; const casa = (p, x) => esObj(p) && 'param' in p ? (A[p.param] ??= x) === x : p === x;
        if (!e.camino.every((p, i) => casa(p, cam[i])) || (e.e === 'deja' && val != null && !casa(e.valor, val))) continue; const T = porTipo(n); if (T) return [n, ...T.map((t, i) => A[i] ?? t)]; } return null; }
  function prepara(v, A, lugares, base){ const P = { cosas: {}, hechos: {}, estado: {}, antes: [], a_la_vez: [], lugares: { ...lugares } }, hay = (l, x, n) => { if (typeof l === 'string' && typeof x === 'string') (P.cosas[l] ||= {})[x] = Math.max(P.cosas[l]?.[x] ?? 0, n); };
    let suponiendo = false; P.supone = []; const val = x => esObj(x) && (x.ref || x.camino) ? val2(x.ref || x.camino) : x, val2 = c => c[0] === 'mundo' && c[2] === 'lugar' ? P.lugares[c[1]] ?? D.medios[c[1]]?.se_guarda_en : null;
    const da = c => { if (!c) return; if (c.c === 'o') return da(c.de[0]); if (Array.isArray(c.de)) return c.de.forEach(da);
      if (c.c === 'f' && c.f === 've') { P.lugares[c.args[1]] = P.lugares[c.args[0]]; return; }
      if (c.c === 'haciendo') { const u = USOS[c.verbo]?.find(u => !sinResolver(u.args)), T = u?.args || porTipo(c.verbo); if (T) { const B = [...T]; B[0] = c.quien; P.a_la_vez.push([c.verbo, ...B]); const l = donde(V[c.verbo], B); if (l) for (const q in P.lugares) P.lugares[q] = l; } return; }
      if (c.c === 'existe') { if (c.camino.every(x => typeof x === 'string')) P.hechos[c.camino.join('.')] = '1h'; return; } if (c.c !== 'cmp') return;
      const cam = c.camino.map(val), x = val(c.valor); if (cam.some(p => typeof p !== 'string')) return;
      if (cam[0] === 'cosas' && typeof x === 'number') { if (/>|^==?$/.test(c.op)) { if (suponiendo && !(C[cam[1]]?.[cam[2]] >= x + (c.op === '>' ? 1 : 0))) P.supone.push(`que haya ${cam[2].replace(/_/g, ' ')} (${cam[1].replace(/_/g, ' ')})`); hay(cam[1], cam[2], x + (c.op === '>' ? 1 : 0)); } else (P.cosas[cam[1]] ||= {})[cam[2]] = Math.max(0, x - 1); return; }
      if (cam[0] === 'traje' && c.op === '!=') { P.estado[cam.join('.')] = Object.keys(D.trajes[cam[1]].tiene).find(k => k !== x); return; }   // (cambiarse: con otro puesto)
      if (cam[0] === 'tiempo') return; if (cam[0] === 'mundo' && cam[2] === 'lugar') { if (/^==?$/.test(c.op) && D.lugares[x]) P.lugares[cam[1]] = x; return; }
      const no = ['nada', 'nadie'].includes(x); if (cam[0] === 'mundo' || cam[0] === 'prestado') { if (no ? c.op === '!=' : true) { const w = quienDeja(cam, no ? null : x); if (w) P.antes.push(w); } return; }
      if (/^(==?|>=)$/.test(c.op) && x != null) P.estado[cam.join('.')] = x; };
    for (const [w, ...B] of [...base, [v, ...A]]) da(pon(V[w].pide, B));
    // (y si lo que deja ya está cierto, el motor no la hace —soltar a quien no se lleva—: antes, lo contrario)
    if (!P.antes.length) for (const e of V[v].tipo === 'primitivo' ? V[v].deja || [] : []) if (e.e === 'deja' && ['nadie', 'nada'].includes(e.valor)) da(pon({ c: 'cmp', camino: e.camino, op: '!=', valor: e.valor }, A));
    // (y lo que hay que tener antes de esa otra: prestar un libro que se tiene; y si da o deja algo sin decir de dónde lo saca, ya lo tiene)
    for (const [w, ...B] of [...P.antes]) { const n = P.antes.length; da(pon(V[w].pide, B)); P.antes.splice(n); }
    { const d = V[v], x = A[d.params.indexOf('cosa')], n = A[d.params.indexOf('n')], de = A[d.params.indexOf('de')]; if (D.cosas.tipos[x] && typeof n === 'number') hay(typeof de === 'string' && !D.personas[de] ? de : v === 'tomar' ? P.lugares[A[0]] : /^(ir_por|recibir)$/.test(v) ? de : A[0], x, n);
      // (una compuesta: lo que pide su primer paso de verdad, después de ir; lo de los demás lo tienen que dejar los de antes)
      if (d.pide == null) { const p = Object.values(d.pasos || {}).filter(p => p.verbo && !/^(ir_a|correr_a)$/.test(p.verbo))[0]; if (p && V[p.verbo]?.pide && !V[p.verbo].opera && p.verbo !== 'tomar') { const L = { ...P.lugares }, w = P.a_la_vez.length; suponiendo = true; da(pon(V[p.verbo].pide, pon(p.args, A))); suponiendo = false; if (P.a_la_vez.length === w && Object.values(d.pasos).some(o => /^(ir_a|correr_a)$/.test(o.verbo))) P.lugares = L; } }
      if (d.opera === 'hacer_recado') P.antes.push(['dar_recado', A[0] === 'marilla' ? 'ana' : 'marilla', A[0], { verbo: 'barrer', args: [A[0]] }, '1d']); }
    // (quien hace algo antes, al lado de quien lo recibe)
    for (const [w, ...B] of P.antes) if (V[w].pide || V[w].juntos) for (const q of B) if (D.personas[q]) P.lugares[q] = P.lugares[A[0]] ||= 'cocina';
    return P; }

  // ---------------------------------------------------------------- vivirla
  function vive(v, args, base, hora, junto){
    const d = V[v], { A, k } = conHoras(args, hora, base.length > 0), B = base.map(([w, ...a]) => [w, ...conHoras(a, hora).A]), quien = A[0], gente = [...new Set([...A, ...B.flatMap(b => b.slice(1)), ...(J(d.pasos || {}).match(new RegExp(`"(?:${QS.join('|')})"`, 'g')) || []).map(x => x.slice(1, -1))].filter(a => typeof a === 'string' && D.personas[a]))];
    const hijos = Object.values(d.pasos || {}).filter(p => p.verbo), primero = hijos.map(p => /^(ir_a|correr_a)$/.test(p.verbo) ? null : V[p.verbo] && donde(V[p.verbo], pon(p.args, A))).find(Boolean), va = hijos[0] && /^(ir_a|correr_a)$/.test(hijos[0].verbo), deEso = A.map(a => Object.values(D.individuos || {}).map(g => g[a]?.en).find(Boolean) || D.medios[a]?.se_guarda_en).find(Boolean),   // (la vaca, la calesa: donde está)
      aqui = donde(d, A) || deEso || (!va && primero) || 'cocina', casaDe = q => D.inicio.tejas_verdes?.[q] || (q === 'lynde' ? 'hondonada_lynde' : 'cocina');
    const lugares = Object.fromEntries(gente.map(q => [q, junto === 'juntas' ? aqui : q === quien ? (casaDe(q) === 'cuesta_del_huerto' && !va ? aqui : casaDe(q) === casaDe(gente[1]) ? 'cocina' : casaDe(q)) : junto === 'huerta' ? 'huerta' : casaDe(q)])), P = prepara(v, A, lugares, B);
    for (let i = 0; i < A.length; i++) if (esObj(A[i]) && !A[i].c && A[i].camino?.[0] === 'mundo') A[i] = P.lugares[A[i].camino[1]] || 'cocina';
    const quienes = [...new Set([quien, ...gente, ...P.a_la_vez.map(a => a[1]), ...P.antes.map(a => a[1])])].filter(q => D.personas[q]); for (const q of quienes) P.lugares[q] ||= aqui;
    const minu = x => parseFloat(x) * { s: 1 / 60, m: 1, h: 60 }[String(x).slice(-1)] || 0, pre = P.antes.length || P.a_la_vez.length ? Math.round((.7 + P.antes.reduce((n, [w]) => n + minu(V[w].dura), 0)) * 10) / 10 : 0; let fin = null; const t0 = 8 * 1440 + hora * 60 + pre;
    const ES = grabar(D, G, { sit: { quienes, lugares: P.lugares, hechos: P.hechos, estado: P.estado, hace: [...P.antes, ...P.a_la_vez, ...(pre ? [] : [...B, [v, ...A]])], luego: pre ? { a: pre + 'm', hace: [...B, [v, ...A]] } : null }, dia: 9, hora, horas: opt.horas || 9, quienes, titulo: v.replace(/_/g, ' '), cosas: P.cosas, sinVidas: true, semilla: 1,
      hasta: (M, m) => { if (m <= t0) return false; if (M.pedido(quien) || B.some(b => M.pedido(b[1]))) { fin = null; return false; } fin ??= m; return m - fin > .5; } });
    const M = ES.motor, corte = ES.registro.some(r => / ya no \(/.test(r.t || '')), hizo = M.get(['hizo_t', quien, v]) >= t0 - 1 || (corte && !M.pedido(quien)), sigue_ = M.pedido(quien) === v;
    // («ya no»: dejó de esperar porque se cumplió lo que esperaba: así termina)
    const notas = ES.registro.map(r => r.t || '').filter(t => typeof t === 'string' && t.startsWith('✘') && !/: ya no \(/.test(t));
    return { args: A, da: P.supone, ES, estado: hizo ? 'hecha' : sigue_ ? 'sigue' : 'fallida', notas: [...new Set(notas)], k, junto, hora }; }
  // (los pasos que se tienen que ver, uno por uno: los de adentro, sin los que se repiten o dependen de algo, ni los de un instante, ni los que deshacen algo —bajarse, si iba en la calesa—)
  const pasosDe = (v, S = new Set()) => { for (const p of Object.values(V[v]?.pasos || {})) { if (!p.verbo || p.si || p.mientras) continue; const d = V[p.verbo]; if (d?.tipo === 'receta') pasosDe(p.verbo, S); else if (d?.tipo === 'primitivo' && !d.opera && d.dura && !d.mientras && d.se_ve && !instante(d) && !(d.deja || []).some(e => ['nada', 'nadie'].includes(e.valor))) S.add(p.verbo); } return S; };
  const VE = new Set(['quieta', 'al_final', 'visita']);
  function juzga(v, r){ const ES = r.ES, supone = [...(r.da || [])], quien = r.args[0], d = V[v], antes = {}; { const x = r.args[d.params.indexOf('cosa')], l = donde(d, r.args) || r.args[d.params.indexOf('lugar')]; if (typeof x === 'string' && D.lugares[l] && !d.params.includes('n')) antes[l] = [x]; }
    const H = reglas(ES, D, G, { muebles: opt.muebles || [], supone, antes }).filter(h => !VE.has(h.regla)), di = (nivel, regla, dice, s = 0) => H.unshift({ nivel, regla, s, quien, que: v, dice });
    for (const p of pasosDe(v)) if (r.estado === 'hecha' && !ES.pasos.some(x => String(x.que || '').split(' ')[0] === p)) di('error', 'paso_perdido', `termina sin haber hecho «${p.replace(/_/g, ' ')}», y no avisa`, ES.segundos);
    if (r.estado === 'sigue') di('error', 'no_termina', `pasan ${opt.horas || 9} horas y no termina`); if (r.estado === 'fallida') di('error', 'se_atasca', r.notas.length ? 'no la puede hacer: ' + r.notas.map(t => t.slice(2)).join('; ') : 'la deja sin hacer, y no dice por qué');
    // (se tiene que ver: si dura y no se nota en nadie, no hay cómo dibujarla)
    if (r.estado === 'hecha' && d.tipo === 'primitivo' && !d.opera && d.se_ve && d.dura && !instante(d) && !ES.pasos.some(x => String(x.que || '').split(' ')[0] === v)) di('error', 'no_se_ve', 'se hace, pero no se ve en nadie');
    // (cómo queda: sin nada en la mano que no tenga de verdad)
    { const u = ES.pasos.filter(p => p.q === quien && !p.dice).at(-1), m = u?.cuadro?.mano; if (r.estado === 'hecha' && u && !u.que && !u.va && m && !Object.keys(ES.motor.ficha ? {} : {}).length && !(ES.motor.get(['cosas', quien, m]) > 0)) di('aviso', 'al_final', `termina y le queda en la mano: ${m}`, u.s); }
    return { ...r, H, supone, peso: H.reduce((n, h) => n + (h.nivel === 'error' ? 100 : 1), 0) }; }
  function probar(v){ const d = V[v]; if (!d || !['primitivo', 'receta'].includes(d.tipo)) return null;
    let U = (USOS[v] || []).filter(u => !sinResolver(u.args)); const ya = new Set(); U = U.filter(u => { const k = J(u.args.map(a => (esObj(a) ? 0 : a))); return ya.has(k) ? false : ya.add(k); }).slice(0, 3);
    if (!U.length) { const a = porTipo(v); if (!a || a.some(x => x === undefined)) return { verbo: v, no: a ? `no sé con qué probar «${d.params[a.indexOf(undefined)]}» (${TIPO[v][a.indexOf(undefined)]})` : 'no encuentro sus parámetros en el .ts' }; U = [{ args: a, deTipo: true }]; }
    return { verbo: v, usos: U.map(u => { const R = [];
      // (la mitad de algo de a dos —una la lleva del brazo, la otra se deja llevar—: no tiene sentido sola; se viven las dos mitades, como en la historia)
      { const T = u.tope, b = T && !sinResolver(T.args) ? compas(T) : []; if (b.length) for (const junto of ['juntas', 'casa']) { let r; try { r = vive(T.verbo, T.args, b, 10, junto); } catch { continue; } if (r.estado !== 'hecha' || r.ES.motor.get(['hizo_t', u.args[0], v]) == null) continue; const j = juzga(T.verbo, r); if (j.peso < 100) return { ...j, dentro: T.verbo, fallan: [] }; } } let mejor = null;
      const ella = conElla({ ...u, verbo: v }), da_ = laOtraMitad(v, u.args), bases = [...(da_ ? [[...compas(u), da_]] : []), compas(u), ...(ella.length ? [ella] : [])];   // (sola; y si no sale, con la otra haciendo lo suyo)
      for (const base of bases) { if (mejor && mejor.peso < 100) break; for (const hora of HORAS_PRUEBA) { for (const junto of ['juntas', 'casa', 'huerta']) { let r; try { r = juzga(v, vive(v, u.args, base, hora, junto)); } catch (e) { r = { args: u.args, H: [{ nivel: 'error', regla: 'se_cae', s: 0, quien: u.args[0], dice: 'el motor no puede: ' + e.message.slice(0, 100) }], peso: 1000, junto, hora, supone: [] }; } R.push(r); if (!mejor || r.peso < mejor.peso) mejor = r; if (u.args.filter(a => typeof a === 'string' && D.personas[a]).length + base.length < 2 && junto === 'juntas' && !r.peso) break; } if (mejor.peso < 100) break; } }
      // (la que solo tiene sentido adentro de otra —acompañar a quien va a clases—: se vive esa, y se mira si la hizo)
      if (mejor.peso >= 100 && u.padre && !sinResolver(u.padre.args)) { const w = u.padre, bs = [[], conElla({ ...w, verbo: w.verbo })]; otra: for (const hora of HORAS_PRUEBA) for (const b of bs) for (const junto of ['casa', 'juntas']) { let r; try { r = vive(w.verbo, w.args, b, hora, junto); } catch { continue; } if (r.ES.motor.get(['hizo_t', u.args[0], v]) == null || r.estado !== 'hecha') continue; const j = juzga(w.verbo, r); if (j.peso < 100) { mejor = { ...j, dentro: w.verbo }; break otra; } } }
      return { ...mejor, deTipo: !!u.deTipo, fallan: R.filter(r => r.hora === mejor.hora && r.peso >= 100 && r !== mejor).map(r => ({ junto: r.junto, dice: r.H.find(h => h.nivel === 'error').dice })) }; }) }; }
  return { nombres: Object.keys(V).filter(v => ['primitivo', 'receta'].includes(V[v].tipo) && !/^dia_de_/.test(v)), probar, USOS, TIPO }; }
module.exports = { Banco };

/* LAS REGLAS DEL REVISOR. Miran una lista de pasos —quién está dónde, qué hace, con qué en la mano, qué dice, y cuándo: lo que
   graba tools/mundo/grabar.js— y dicen qué no calza. No saben de ninguna escena en particular: lo que cada acción necesita está
   en el lenguaje (los verbos: donde, junto_a, juntos, usa; y docs/lenguaje/comun/logica.ts). Cada hallazgo:
     { nivel: 'error' (no puede ser) | 'aviso' (raro: hay que mirarlo), regla, s, quien, que, dice }
   supone (una lista, para una acción compuesta suelta): lo que ya tenía que estar cuando empieza —el té servido, el vaso lleno—
   se da por cierto la primera vez, y se anota ahí. antes: { lugar: [cosas] }, lo que ya hay a mano.
   Reglas: cosas · orden · vaso · lugar · mueble · camino · visita · de_a_dos · conversa · pregunta · quieta · al_final */
const quita = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const aSeg = d => parseFloat(d) * { s: 1, m: 60, h: 3600, d: 86400 }[String(d).slice(-1)];
function reglas(ES, D, G, { muebles = [], suelta = false, supone = null, antes = {} } = {}){
  const H = [], L = D.logica, V = D.verbos, QS = Object.keys(ES.quienes), nom = q => ES.quienes[q] || D.personas?.[q] || q, PL = ES.tablero?.plano || G.tablero.plano;
  const digo = (nivel, regla, p, dice) => { dice = dice.replace(/ (de|a) el (?=[a-zñ])/g, (_, x) => x === 'a' ? ' al ' : ' del '); if (!H.some(h => h.regla === regla && h.quien === p.q && h.dice === dice)) H.push({ nivel, regla, s: p.s, quien: p.q, que: p.que || null, dice }); };   // (dice: con «del» y «al»)
  const zona = l => G.lugares[l]?.zona || (PL.piezas[l] ? l : G.lugares[l]?.vista) || l, lugar = l => { const n = ES.lugares?.[l]?.nombre; return (typeof n === 'string' && n) || G.lugares[l]?.nombre || D.lugares[l]?.nombre || l; }, esPieza = l => !!PL.piezas[l], celda = l => { const m = /^c:(\d+),(\d+)$/.exec(l); return m && [+m[1], +m[2]]; };
  const verbo = p => String(p.que || '').split(' ')[0], txt = v => v.replace(/_/g, ' ').replace(/\b(el|tomar|un) te\b/, '$1 té'), can = x => x == null ? null : L.nombres[x] || (D.cosas.tipos[x]?.es === 'libro' ? 'libro' : x);
  const titulo = x => L.hechos[x] || D.cosas.tipos[x]?.titulo || Object.entries({ vaso: 'el vaso', tazas: 'las tazas', tetera: 'la tetera', botella: 'la botella', cuchara: 'la cuchara', plato: 'el plato', libro: 'el libro', cuerda: 'la cuerda' }).find(([k]) => k === x)?.[1] || x;
  // (pasos en orden; y, por persona, los de moverse o hacer —mov— y los de hablar)
  const P = ES.pasos.map((p, n) => ({ ...p, n })).filter(p => p.dice || p.lugar != null).sort((a, b) => a.s - b.s || a.n - b.n), mov = Object.fromEntries(QS.map(q => [q, P.filter(p => p.q === q && !p.dice)])), habla = P.filter(p => p.dice), FIN = ES.segundos;
  const en = (q, s) => { let e = null; for (const p of mov[q] || []) { if (p.s > s) break; e = p; } return e; };
  // (juntas: en la misma pieza, o afuera en el mismo cuadrante o el de al lado; o caminando una con la otra)
  const cerca = (a, b, s) => { const A = en(a, s), B = en(b, s); if (!A || !B) return false; if (A.lugar === B.lugar || zona(A.lugar) === zona(B.lugar)) return true; const x = celda(A.lugar), y = celda(B.lugar); if (x && y) return Math.max(Math.abs(x[0] - y[0]), Math.abs(x[1] - y[1])) <= 1;
    const PU = l => PL.afuera[l]?.celda; return PU(A.lugar) === B.lugar || PU(B.lugar) === A.lugar; };   // (una en el umbral)
  const misma_casa = (a, b, s) => { const A = en(a, s), B = en(b, s); return !!A && !!B && (esPieza(A.lugar) || PL.afuera && Object.values(PL.afuera).some(x => x.celda === A.lugar)) && (esPieza(B.lugar) || Object.values(PL.afuera).some(x => x.celda === B.lugar)); };
  const cargo = (l, x, s) => { if (!ES.cosas) return D.cosas.inicio[l]?.[x] || 0; let n = ES.cosas[l]?.[x] || 0; for (const c of ES.cambios || []) if (c.s <= s && c.l === l && c.cosa === x) n += c.n; return n; };
  const tiene = (l, x, s) => { const ks = new Set([...Object.keys(ES.cosas?.[l] || D.cosas.inicio[l] || {}), ...(ES.cambios || []).filter(c => c.l === l).map(c => c.cosa)]); for (const k of ks) if (can(k) === x && (cargo(l, k, s) > 0 || cargo(l, k, s - 8) > 0)) return true; return false; };

  // (los que llegan de un viaje largo: en el camino no están en ninguna parte)
  const viajo = new Set(); { const u = {}; ES.pasos.forEach((p, n) => { if (p.dice) return; if (p.lugar != null && p.q in u && u[p.q] == null) viajo.add(p.q + n); u[p.q] = p.lugar; }); }
  // ---------------------------------------------------------------- las cosas, el orden, lo que se toma (en el tiempo, todos a la vez)
  const hechos = {}, dejadas = Object.fromEntries(Object.entries(antes).map(([l, x]) => [l, new Set(x.map(can))])), mano = {}, vaso = {}, seg = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
  const pon = (h, s) => { hechos[h] ??= s; }, haySiempre = (z, x) => (L.hay[z] || []).some(k => can(k) === x) || L.hay['*'].some(k => can(k) === x);
  const hay = (z, x, s) => haySiempre(z, x) || dejadas[z]?.has(x) || tiene(z, x, s);
  for (const p of P) { if (p.dice || !QS.includes(p.q)) continue; const v = verbo(p), d = V[v], l = L.acciones[v] || {}, z = zona(p.lugar), an = mov[p.q][mov[p.q].indexOf(p) - 1], nueva = !p.va && v && !(an && !an.va && verbo(an) === v), m = can(p.cuadro?.mano), m0 = mano[p.q] || null;
    if (m && m !== m0?.x) { const trae = (l.trae || []).map(can).includes(m), otra = QS.some(o => o !== p.q && (mano[o]?.x === m || can(en(o, p.s - 1)?.cuadro?.mano) === m) && cerca(o, p.q, p.s));
      if (!trae && !otra && !hay(z, m, p.s) && !tiene(p.q, m, p.s)) digo('error', 'cosas', p, `${nom(p.q)} tiene en la mano ${titulo(m)} y no se sabe de dónde salió: ahí (${lugar(p.lugar)}) no había, y no fue a buscarlo`); }
    if (m0?.x && m0.x !== m && !viajo.has(p.q + p.n)) { const suelta = zona(m0.p.lugar) === z || (m0.p.cuadro?.queda || []).map(can).includes(m0.x) || !tiene(p.q, m0.x, p.s) && (ES.cambios || []).some(c => can(c.cosa) === m0.x && Math.abs(c.s - p.s) < 20);
      if (!suelta && !tiene(p.q, m0.x, p.s)) digo('error', 'cosas', p, `${nom(p.q)} llevaba ${titulo(m0.x)} y al llegar a ${lugar(p.lugar)} ya no está: no se ve que lo deje`); (dejadas[zona(m0.p.lugar)] ||= new Set()).add(m0.x); }
    mano[p.q] = m ? { x: m, p } : null; for (const x of p.cuadro?.queda || []) (dejadas[z] ||= new Set()).add(can(x));
    if (!nueva) continue;
    for (const x of [...(d?.usa || []), ...(l.cosas || [])].map(can)) if (!hay(z, x, p.s) && !tiene(p.q, x, p.s) && mano[p.q]?.x !== x && !(l.trae || []).map(can).includes(x)) digo('error', 'cosas', p, `para ${txt(v)} hace falta ${titulo(x)}, y en ${lugar(p.lugar)} no hay`);
    if (!suelta) for (const c of l.pide || []) { const t = hechos[c.hecho]; if (t == null && supone && !P.some(x => x.s < p.s && (L.acciones[verbo(x)]?.quita || []).includes(c.hecho))) { hechos[c.hecho] = -1e6; if (!supone.includes(L.hechos[c.hecho])) supone.push(L.hechos[c.hecho]); } else if (t == null) digo('error', 'orden', p, `${nom(p.q)} se pone a ${txt(v)} y ${c.si_no}`); else if (c.hace && p.s - t < aSeg(c.hace)) digo('error', 'orden', p, `${nom(p.q)} se pone a ${txt(v)} y ${c.si_no}: van ${seg(p.s - t)} y hacen falta ${c.hace.replace('m', ' min')}`); }
    if (l.gasta && !suelta) { if (supone && vaso[p.q] == null) { vaso[p.q] = 4; if (!supone.includes('el vaso lleno')) supone.push('el vaso lleno'); } if (!((vaso[p.q] || 0) >= l.gasta)) digo('error', 'vaso', p, `${nom(p.q)} se pone a ${txt(v)} y ${vaso[p.q] == null ? 'nadie le sirvió' : 'el vaso ya está vacío'}`); vaso[p.q] = Math.max(0, (vaso[p.q] || 0) - l.gasta); }
    if (l.llena) for (const q of l.llena.para === 'quien' ? [p.q] : l.llena.para === 'mira' && QS.includes(p.cuadro?.mira) ? [p.cuadro.mira] : QS.filter(o => o !== p.q && cerca(o, p.q, p.s))) vaso[q] = l.llena.tragos;
    for (const h of l.quita || []) delete hechos[h]; for (const h of l.pone || []) pon(h, p.s);
    if (l.llena?.para === 'todas' && !QS.some(o => o !== p.q && cerca(o, p.q, p.s))) digo('error', 'de_a_dos', p, `${nom(p.q)} se pone a ${txt(v)} y no hay nadie a quien darle`); }

  // ---------------------------------------------------------------- dónde: el lugar, el mueble, el camino, la visita
  const vecinos = (a, b) => { const x = celda(a), y = celda(b); if (x && y) return Math.max(Math.abs(x[0] - y[0]), Math.abs(x[1] - y[1])) <= 1; return PL.puertas.some(([u, v]) => (u === a && v === b) || (u === b && v === a)) || PL.afuera[a]?.celda === b || PL.afuera[b]?.celda === a; };
  const lejos = (a, b) => { const Q = [[a, 0]], ya = new Set([a]), T = [...Object.keys(PL.piezas), ...Object.values(PL.afuera).map(x => x.celda)]; while (Q.length) { const [x, n] = Q.shift(); if (x === b) return n; for (const y of T) if (!ya.has(y) && vecinos(x, y)) { ya.add(y); Q.push([y, n + 1]); } } return 99; };
  for (const q of QS) { let viaje = null; const M = mov[q];
    M.forEach((p, i) => { const an = M[i - 1], v = verbo(p), d = V[v], z = zona(p.lugar);
      if (!p.va && d && typeof d.donde === 'string' && zona(d.donde) !== z && G.alias[d.donde] !== p.lugar && D.lugares[z]?.dentro !== d.donde) digo('error', 'lugar', p, `${nom(q)} se pone a ${txt(v)} en ${lugar(p.lugar)}: eso se hace en ${lugar(d.donde)}`);
      if (!p.va && p.junto_a && !(an && !an.va && an.junto_a === p.junto_a && an.lugar === p.lugar)) { const id = p.junto_a, son = [...Object.keys(D.muebles[z] || {}), ...muebles.filter(m => m.lugar === p.lugar || m.lugar === z).map(m => m.id), ...(PL.afuera[p.lugar] ? ['puerta', 'umbral'] : []), ...Object.values(D.cosas.tipos).map(c => c.guarda?.[z])];
        if (son.filter(Boolean).length && !son.includes(id)) digo('aviso', 'mueble', p, `${nom(q)} va a ${txt(v)} junto a «${id}», y en ${lugar(p.lugar)} no hay`);
        const mu = D.muebles[z]?.[id], caben = typeof mu === 'number' ? mu : mu?.caben, estan = QS.filter(o => { const e = en(o, p.s); return e && !e.va && e.junto_a === id && zona(e.lugar) === z && !(o !== q && L.acciones[verbo(e)]?.cosas); }); if (caben && estan.length > caben) digo('aviso', 'mueble', p, `${estan.map(nom).join(' y ')} usan a la vez «${id}» en ${lugar(p.lugar)}: ${caben === 1 ? 'cabe una sola persona' : 'caben ' + caben}`); }
      // (de un lugar a otro sin caminar)
      if (an && an.lugar !== p.lugar) { if (!an.va && !p.va && !viajo.has(p.q + p.n) && !(p.junto_a && vecinos(an.lugar, p.lugar) && zona(an.lugar) === zona(p.lugar))) digo(vecinos(an.lugar, p.lugar) && zona(an.lugar) === zona(p.lugar) ? 'aviso' : 'error', 'camino', p, `${nom(q)} está en ${lugar(an.lugar)} y de golpe en ${lugar(p.lugar)}: no se ve que vaya`); else if ((esPieza(an.lugar) || celda(an.lugar)) && (esPieza(p.lugar) || celda(p.lugar)) && !vecinos(an.lugar, p.lugar) && !(celda(an.lugar) && celda(p.lugar)) && lejos(an.lugar, p.lugar) > 3) digo('aviso', 'camino', p, `${nom(q)} pasa de ${lugar(an.lugar)} a ${lugar(p.lugar)} sin que se vea por dónde`); }
      // (sale de la casa para ir de una pieza a otra)
      if (p.va) { if (!viaje || viaje.a !== p.va.a) viaje = { a: p.va.a, de: an?.lugar ?? p.lugar, p, afuera: false }; if (celda(p.lugar)) viaje.afuera = true; } else { if (viaje && viaje.afuera && esPieza(viaje.de) && esPieza(p.lugar) && viaje.a === p.lugar) digo('error', 'camino', viaje.p, `${nom(q)} sale de la casa para ir de ${lugar(viaje.de)} a ${lugar(p.lugar)}: las dos están adentro`); viaje = null; }
      // (camina y sigue haciendo lo de antes)
      if (p.va && v && an && verbo(an) === v && !d?.anda && !['llevar_del_brazo', 'dejarse_llevar'].includes(v)) { const sig = M.slice(i).find(x => verbo(x) !== v), hasta = sig?.s ?? FIN; if (hasta - p.s > 6) digo('aviso', 'camino', p, `${nom(q)} ya va caminando y sigue en «${txt(v)}» ${Math.round(hasta - p.s)} s más`); }
      // (la visita: alguien tiene que abrirle)
      if (!suelta && an && !L.casa.de.includes(q) && celda(an.lugar) && esPieza(p.lugar)) { const ab = M.length && P.some(x => x.que === 'abrir_la_puerta' && x.s <= p.s + 6 && (zona(x.lugar) === zona(p.lugar))); if (!ab) digo('aviso', 'visita', p, `${nom(q)} entra a ${lugar(p.lugar)} sin que nadie le abra la puerta`); } }); }

  // ---------------------------------------------------------------- entre dos: que estén, que hagan su parte, que se hablen
  for (const q of QS) mov[q].forEach((p, i) => { const v = verbo(p), d = V[v], o = p.cuadro?.mira, an = mov[q][i - 1]; if (p.va || !v) return;
    if (QS.includes(o) && o !== q && v !== 'mirar_irse' && !cerca(q, o, p.s) && !cerca(q, o, p.s + 4)) digo('error', 'de_a_dos', p, `${nom(q)} se pone a ${txt(v)} con ${nom(o)}, y ${nom(o)} no está ahí: está en ${lugar(en(o, p.s)?.lugar)}`);
    if (d?.juntos && !(an && verbo(an) === v)) { const con = QS.filter(x => x !== q && cerca(q, x, p.s)); if (!con.length) digo('error', 'de_a_dos', p, `${nom(q)} se pone a ${txt(v)}, que es de a dos, y no hay nadie con ella o él`);
      else if (d.la_otra) { const fin = mov[q].slice(i).find(x => verbo(x) !== v)?.s ?? FIN; if (!con.some(x => mov[x].some(y => verbo(y) === d.la_otra && y.s <= fin && y.s >= p.s - 30))) digo('aviso', 'de_a_dos', p, `${nom(q)} se pone a ${txt(v)} y nadie hace la otra parte (${txt(d.la_otra)})`); } } });
  const nombra = t => QS.filter(q => new RegExp('(^|[^a-z])' + quita(nom(q).split(' ').pop()) + '([^a-z]|$)').test(quita(t)));
  habla.forEach((p, i) => { if (p.q === 'narra' || p.piensa || /^\(/.test(p.dice) || !QS.includes(p.q)) return; const e = en(p.q, p.s), t = p.dice, lejitos = (p.cuerpo || []).some(c => c[0] === p.q && L.de_lejos.includes(c[1]));
    if (e && verbo(e) === 'dormir' && e.cuadro?.cual === 'mientras') digo('error', 'conversa', p, `${nom(p.q)} habla dormida: «${t}»`);
    const con = QS.filter(o => o !== p.q && cerca(o, p.q, p.s)), oye = con.length ? con : lejitos ? QS.filter(o => o !== p.q && misma_casa(o, p.q, p.s)) : [];
    const a = p.a && QS.includes(p.a) ? p.a : null, pregunta = /\?\s*$/.test(t);
    if (a && !oye.includes(a)) digo('error', 'conversa', p, `${nom(p.q)} le habla a ${nom(a)}, que no está ahí (está en ${lugar(en(a, p.s)?.lugar)}): «${t}»`);
    else if (!oye.length && (pregunta || nombra(t).some(o => o !== p.q))) digo('error', 'conversa', p, `${nom(p.q)} conversa y no hay nadie que la oiga: «${t}»`);
    else if (!oye.length && !/^¡/.test(t)) digo('aviso', 'conversa', p, `${nom(p.q)} lo dice en voz alta y está sola o solo: «${t}»`);
    if (oye.length && oye.every(o => verbo(en(o, p.s) || {}) === 'dormir')) digo('aviso', 'conversa', p, `${nom(p.q)} le habla a alguien que duerme: «${t}»`);
    if (pregunta && oye.length) { const sig = habla.slice(i + 1).find(x => x.q !== 'narra' && x.q !== p.q); if (!sig || sig.s - p.s > 45) digo('aviso', 'pregunta', p, `nadie contesta: «${t}»`); } });
  // (la narración dice que alguien trae algo, y no se ve)
  for (const p of habla.filter(p => p.q === 'narra')) { const m = /\bcon (?:un|una|el|la|su|unas|unos) (?:ramo de |balde de )?(flores|libro|botella|vaso|taza|canasta|leche)\b/.exec(quita(p.dice)); if (!m) continue; const x = can(m[1]); if (!QS.some(q => [0, 3, 8].some(k => can(en(q, p.s + k)?.cuadro?.mano) === x))) digo('aviso', 'cosas', p, `la narración dice «${m[0]}», y nadie lo tiene en la mano`); }

  // ---------------------------------------------------------------- el ritmo, y cómo queda todo
  if (!suelta) for (const q of QS) mov[q].forEach((p, i) => { if (p.va || p.que) return; const hasta = mov[q][i + 1]?.s ?? FIN, voz = habla.filter(x => x.s >= p.s - 4 && x.s < hasta).map(x => x.s); let t = p.s, peor = 0, cuando = 0; for (const s of [...voz, hasta]) { if (s - t > peor) { peor = s - t; cuando = t; } t = s; }
    if (peor > 25 && peor < 900 && QS.some(o => o !== q && cerca(o, q, cuando + 5))) digo('aviso', 'quieta', { ...p, s: cuando }, `${nom(q)} se queda ${Math.round(peor)} s de pie, sin hacer ni decir nada, delante de otra persona`); });
  if (!suelta) for (const [h, c] of Object.entries(L.pendientes)) if (hechos[h] != null) digo('aviso', 'al_final', { s: FIN, q: null }, `queda ${L.hechos[h]}: falta ${txt(c)}`);
  return H.sort((a, b) => (a.nivel === b.nivel ? 0 : a.nivel === 'error' ? -1 : 1) || a.s - b.s); }
module.exports = { reglas };

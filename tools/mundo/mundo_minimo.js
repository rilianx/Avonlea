// Las historias en el mundo: el motor del lenguaje (tools/lenguaje/motor.js) juega sobre el mundo (tools/mundo/mundo.js),
// como en el juego juega sobre el juego. Esto es lo que los une: la interfaz del mundo para el motor (la misma que la
// del mundo simulado, tools/lenguaje/mundo_simulado.js, donde está documentada), hecha con el mundo.
// - El estado es el del mundo. El motor lleva una copia de lo que lee (dónde está cada uno, en qué va, a quién sigue,
//   la calesa): se la dice el mundo cada vez que cambia (contar).
// - Lo que el motor hace (ir a un lugar, subir, seguir, un hecho, la paciencia de Marilla) lo hace el mundo (efecto).
// - Los lugares de las historias son lugares del mundo (la estación, el lago… con su nombre del planificador: alias).
// - Como en el juego, la gente del pueblo (la Sra. Pye, la Sra. Spencer…) no camina: aparece donde la pone una historia.
// Cada motor juega en un mundo (MundoMinimo.mundo; si no hay, uno nuevo, desde donde el motor dice que está cada uno).
// Lo de un viaje en curso va también en la acción del motor (de, a, sale, fin): se guarda con la partida.
(function (raiz) {
  const enNode = typeof module !== 'undefined' && !!module.exports;
  const { Mundo } = enNode ? require('./mundo.js') : raiz;

  function MundoMinimo(api){
    const { D, get, set } = api, G = Mundo.geografia();
    const W = MundoMinimo.mundo || (MundoMinimo.mundo = Mundo(G));
    const L = D.lugares, dentro = Object.fromEntries(Object.entries(L).filter(([, l]) => l.dentro).map(([k, l]) => [k, l.dentro]));
    const quienes = () => [...Object.keys(D.personas), ...Object.keys(D.medios)];
    // dónde está alguien, como lo dicen las historias: su lugar, si es de las historias; el de las historias que es ese
    // (el lago es el estanque de los Barry); si no, el que dice la geografía (el granero queda en Tejas Verdes)
    const inv = Object.fromEntries(Object.entries(G.alias).map(([l, w]) => [w, l]));
    const vista = q => { const l = (W.E.personas[q] || W.E.medios[q])?.lugar; return l == null ? null : D.lugares[l] ? l : D.lugares[inv[l]] ? inv[l] : G.lugares[l]?.vista ?? l; };
    const juntos = (a, b) => W.juntos(a, b, dentro);   // (afuera, en el tablero de Tejas Verdes: el mismo cuadrante)
    // (los cuadros de una acción que dice cómo se ve —empieza, mientras, termina—: cada uno hereda lo que no dice; con su
    // hora, desde ahora hasta que termina. '{param}' en mira, mano o queda: el valor de ese parámetro —a quién mira—)
    // (dónde se guarda la cosa de una acción —poner huevos—, en el lugar donde está quien la hace: el mueble —«{guarda}»—)
    function guardaDe(acc){ const d = D.verbos[acc.verbo], i = d?.params?.indexOf('cosa'); if (i == null || i < 0) return null; return D.cosas?.tipos?.[acc.args[i]]?.guarda?.[vista(acc.quien)] ?? null; }
    function cuadros(acc){
      const d = D.verbos[acc.verbo], V = d?.se_ve; if (!V || Array.isArray(V) || !acc.dura) return undefined;
      const t0 = api.ahora(), t1 = t0 + acc.dura, arg = x => (Array.isArray(x) ? x.map(y => arg(y)) : typeof x === 'string' ? x.replace(/\{(\w+)\}/g, (_, p) => p === 'guarda' ? guardaDe(acc) ?? 'su sitio' : acc.args[d.params.indexOf(p)] ?? p) : x);
      const sin = ({ seg, ...c }) => Object.fromEntries(Object.entries(c).map(([k, v]) => [k, arg(v)]));
      let e = Math.min((V.empieza?.seg || 0) / 60, acc.dura / 3), f = Math.min((V.termina?.seg || 0) / 60, acc.dura / 3);
      const c0 = { postura: acc.postura || 'de_pie', mira: acc.junto_a || null, mano: null, gesto: null, ...sin(V.empieza || {}) }, c1 = { ...c0, ...sin(V.mientras || {}) }, c2 = { ...c1, ...sin(V.termina || {}) };
      return [{ cual: 'empieza', desde: t0, hasta: t0 + e, ...c0 }, { cual: 'mientras', desde: t0 + e, hasta: t1 - f, ...c1 }, { cual: 'termina', desde: t1 - f, hasta: t1, ...c2 }].filter(c => c.hasta > c.desde);
    }
    // el mundo le dice al motor cómo está: dónde está cada uno (si se movió, llega: es un momento; si el motor no sabía
    // dónde estaba, no), en qué va, a quién sigue, si la calesa está enganchada
    // (va de viaje: el suyo, o en la calesa de quien viaja, o siguiéndolo)
    const deViaje = q => { const p = W.E.personas[q]; if (MundoMinimo.viajes[q]) return true; if (!p) return false;
      return (p.en && p.en !== 'nada' && Object.keys(MundoMinimo.viajes).some(o => W.E.personas[o]?.en === p.en)) || (!!p.sigue && p.sigue !== 'nadie' && !!MundoMinimo.viajes[p.sigue]); };
    function contar(alDespertar = false){
      iniciar(); W.avanzarHasta(api.ahora());
      for (const q of quienes()) { const l = vista(q), antes = get(['mundo', q, 'lugar']); if (alDespertar && antes != null && deViaje(q)) continue;   // (quien va de viaje: dónde va lo cuenta el tramo al terminar —como si no hubiera dormido—)
        if (l != null && l !== antes) { if (antes == null) set(['mundo', q, 'lugar'], l); else api.llega(q, l); } }
      for (const q of Object.keys(D.personas)) { const p = W.E.personas[q]; if (!p) continue; for (const c of ['en', 'sigue']) if (get(['mundo', q, c]) !== p[c]) set(['mundo', q, c], p[c]); }
      for (const [m, x] of Object.entries(W.E.medios)) if (D.medios[m] && get(['mundo', m, 'listo']) !== x.listo) set(['mundo', m, 'listo'], x.listo);
      for (const [d, c] of Object.entries(W.E.cosas)) for (const [x, n] of Object.entries(c)) if (get(['cosas', d, x]) !== n) set(['cosas', d, x], n);
      for (const [par, n] of Object.entries(W.E.cariño)) { const [a, b] = par.split('>'); if (D.personas[a] && D.personas[b] && get(['cariño', a, b]) !== n) set(['cariño', a, b], n); }   // (las cosas que movió otro: el planificador, la consola)
    }
    // (al empezar —la primera vez que el motor le pide algo: cuando se crea, todavía no sabe dónde empieza cada uno—, el
    // mundo toma del motor lo que no sabe: dónde está cada uno, en qué va, la calesa)
    let iniciado = false;
    function iniciar(){
    if (iniciado) return; iniciado = true;
    W.avanzarHasta(api.ahora());
    for (const q of quienes()) { const l = get(['mundo', q, 'lugar']), x = W.E.personas[q] || W.E.medios[q]; if (l != null && x?.lugar == null) W.poner(q, l); }
    for (const q of Object.keys(D.personas)) { const p = W.E.personas[q]; if (!p) continue; for (const c of ['en', 'sigue']) { const v = get(['mundo', q, c]); if (v !== 'nada' && v !== 'nadie' && v != null) p[c] = v; } }
    for (const m of Object.keys(D.medios)) if (get(['mundo', m, 'listo']) === 'si') W.E.medios[m].listo = 'si';
    if (!Object.keys(W.E.cosas).length) for (const [d, c] of Object.entries(D.cosas?.inicio || {})) Object.assign(W.cosasDe(d), c);   // (las cosas: dónde hay al empezar)
    contar(true);
    }
    const corre = acc => D.verbos[acc.verbo]?.paso === 'rapido' || undefined;   // (correr_a)
    const y = f => (...a) => { iniciar(); return f(...a); };   // (cada cosa que pide el motor: primero, iniciar)
    return {
      minutos: y((a, b) => W.minutos(a, b)),
      tramo(por, desde, hasta){
        const r = D.rutas[por], en = x => (r.includes(x) ? x : L[x]?.dentro || L[x]?.cerca);
        const i = r.indexOf(en(desde)), j = r.indexOf(hasta);
        return i <= j ? r.slice(i + 1, j + 1) : r.slice(j, i).reverse();
      },
      funciones: { ve: y(juntos), oye: y(juntos), de_camino: y(q => !!(W.E.personas[q] || W.E.medios[q])?.viaje), sola: y(p => Object.keys(D.personas).every(q => q === p || !juntos(p, q))) },
      empezar(acc){   // (los cuadros de lo que se ve —se_ve, una Vista—: con su hora, para dibujarlos y contarlos)
        iniciar(); W.avanzarHasta(api.ahora());
        if (acc.mapa) {   // (la gente del pueblo aparece: sale ahora y llega ya)
          acc.de = vista(acc.quien); acc.deW = W.persona(acc.quien).lugar; acc.aW = W.lugarId(acc.a); acc.sale = api.ahora();
          { const o = acc.hacia && (W.E.personas[acc.hacia] || W.E.medios[acc.hacia]), l = o && !o.viaje && o.lugar; if (l && G.lugares[l]?.celda && G.lugares[l].vista === acc.a) acc.aW = l; }   // (adonde está alguien, en el tablero: a su cuadrante, no al de su zona)
          acc.fin = W.ir(acc.quien, acc.aW, acc.ya || G.del_pueblo.includes(acc.quien) ? { minutos: 0 } : { corre: corre(acc) });   // (lo dicho en una escena —correr al mar— es ya, como en el juego, para el motor) acc.como = W.persona(acc.quien).viaje?.como || 'pie';
          { const v = W.persona(acc.quien).viaje, T = D.cosas?.tipos || {}, xs = Object.entries(W.E.cosas[acc.quien] || {}).filter(([c, n]) => n > 0 && T[c]?.en_la_mano).map(([c]) => c);
            const x = xs.find(c => T[c].es !== 'libro') || xs.find(c => c === get(['usa', acc.quien, 'libro'])) || xs[0]; if (v && x) v.mano = x; }   // (lo de trabajo primero —la leche—; de los libros, el que está leyendo)   // (lo que lleva a la vista: se ve en la mano mientras camina)
          MundoMinimo.viajes[acc.quien] = acc;
        } else {
          acc.fin = api.ahora() + (acc.ya ? 0 : acc.decir ? (acc.decir.en_marcha ? 1 : MundoMinimo.decirDura(acc.decir.t)) : acc.dura || 0);   // (una línea dura lo que se tarda en decirla)
          // (junto a un mueble que tiene su cuadrante —la cerca del corral—: unos pasos, hasta ahí)
          { const c = acc.junto_a && acc.donde && G.tablero?.muebles[acc.donde + '.' + acc.junto_a], p = W.E.personas[acc.quien];
            if (c && p && p.lugar !== c && G.lugares[p.lugar]?.zona === G.lugares[c].zona && !acc.ya) W.poner(acc.quien, c); }
          if (acc.verbo && acc.dura && !acc.ya && W.E.personas[acc.quien]) W.ocupar(acc.quien, (x => (x ? `${acc.verbo} ${acc.args[x.cosa?.param ?? 1]}` : acc.verbo))((D.verbos[acc.verbo]?.deja || []).find(e => e.e === 'mueve')), acc.dura, { junto_a: acc.junto_a ?? (JSON.stringify(D.verbos[acc.verbo]?.se_ve || '').includes('{guarda}') ? guardaDe(acc) : undefined), postura: acc.postura, usa: acc.usa, cuadros: cuadros(acc) });   // (tomar leña: qué cosa)   // (lo que hace, para mirarlo: la lupa)
        }
        if (acc.nombrar) acc.nombre = D.nombrables[acc.nombrar].libro;
      },
      // (un viaje: cuando el mundo dice que llegó; si el mundo no lo tiene en camino —una partida cargada—, se le vuelve a dar)
      listo(acc){
        iniciar(); if (!acc.mapa) return api.ahora() >= acc.fin;
        { const o = acc.hacia && W.E.personas[acc.hacia]; if (o && !o.viaje && W.persona(acc.quien).viaje && juntos(acc.quien, acc.hacia)) { W.parar(acc.quien); acc.encontro = true; } }
        if (acc.encontro) return true;   // (iba adonde está alguien y se la encontró antes: ahí llegó)
        const p = W.persona(acc.quien); if (!p.viaje && p.lugar !== acc.aW && api.ahora() < acc.fin) W.ir(acc.quien, acc.aW, { minutos: acc.fin - api.ahora(), corre: corre(acc) });
        W.avanzarHasta(api.ahora()); return !W.persona(acc.quien).viaje;
      },
      terminar(acc){ if (acc.mapa) { contar(); if (MundoMinimo.viajes[acc.quien] === acc) delete MundoMinimo.viajes[acc.quien]; } },
      cancelar(acc){ if (acc.mapa) { W.parar(acc.quien); if (MundoMinimo.viajes[acc.quien] === acc) delete MundoMinimo.viajes[acc.quien]; } else { const o = acc.verbo && W.E.personas[acc.quien]?.ocupado; if (o && (o.que === acc.verbo || o.que.startsWith(acc.verbo + ' '))) W.dejar(acc.quien, o.que); } },   // (deja lo que se cancela, no lo que ya hace después)
      // (un viaje se mira de a un minuto: si algo se rompe en el camino, se nota enseguida)
      cuando: acc => (acc.mapa ? Math.min(acc.fin, api.ahora() + 1) : acc.fin),
      parar(acc){ acc.resta = acc.mapa ? W.parar(acc.quien) : acc.fin - api.ahora(); },
      seguir(acc){ if (acc.mapa) { W.avanzarHasta(api.ahora()); acc.fin = W.ir(acc.quien, acc.a, { minutos: acc.resta, corre: corre(acc) }); acc.sale = api.ahora(); MundoMinimo.viajes[acc.quien] = acc; } else acc.fin = api.ahora() + acc.resta; delete acc.resta; },
      // lo que el motor hace en su estado, el mundo lo hace en el suyo (subir, bajar, seguir, la calesa, los hechos, las
      // cualidades, los estados)
      efecto(e){
        iniciar();
        const c = e.camino || [], v = e.valor;
        if (e.e === 'deja' && c[0] === 'mundo') {
          if (c[2] === 'en') v === 'nada' ? W.bajar(c[1]) : W.subir(c[1], v);
          else if (c[2] === 'sigue') { if (v !== 'nadie') W.seguir(c[1], v); else { const p = W.E.personas[c[1]], iba = p?.sigue; W.dejarDeSeguir(c[1]);   // (si iba con la otra, se detiene: el viaje era de la otra)
            if (iba && iba !== 'nadie' && p.viaje && !MundoMinimo.viajes[c[1]]) W.parar(c[1]); } }
          else if (c[2] === 'listo' && W.E.medios[c[1]]) W.E.medios[c[1]].listo = v;
          else if (c[2] === 'lugar') W.poner(c[1], v);
        }
        else if ((e.e === 'deja' || e.e === 'suma') && c[0] === 'cosas') { W.cosasDe(c[1])[c[2]] = get(c); (MundoMinimo.cosas_t ||= {})[c[1] + '.' + c[2]] = api.ahora(); }   // (y cuándo, al segundo: para contarlo en orden)
        else if (e.e === 'suma' && c[0] === 'cariño') W.E.cariño[c[1] + '>' + c[2]] = get(c);   // (cuánto se quieren: el mismo del planificador)   // (una cosa que se gastó, se hizo o se movió)
        else if (e.e === 'deja' && c[0] === 'estado') W.E.estados[c[1]] = v;
        else if (e.e === 'deja') W.E.hechos[c.join('.')] = v ?? 1;
        else if (e.e === 'olvida') delete W.E.hechos[c.join('.')];
        else if (e.e === 'suma' && c[0] === 'cualidad') W.E.cualidades[c.slice(1).join('.')] = get(c);
      },
      contar,
    };
  }
  // (quién va de camino ahora, para mirarlo —la consola, la página—: la acción de cada uno; no se guarda, es solo para ver)
  MundoMinimo.viajes = {};
  MundoMinimo.cosas_t = {};
  // (cuánto dura decir una línea, en minutos de juego: dos segundos para empezar y casi medio segundo por palabra —unas
  // 140 por minuto, sin apuro—; lo que va entre paréntesis es narración, no se dice. De viaje —una escena en_marcha— se habla
  // con pausas: un minuto por línea, para que la charla dure el camino)
  MundoMinimo.decirDura = t => { const n = String(t || '').replace(/\([^)]*\)/g, ' ').split(/\s+/).filter(Boolean).length; return (2 + .42 * n) / 60; };
  MundoMinimo.mundo = null;
  MundoMinimo.inicio = (enNode ? require('../lenguaje/mundo_simulado.js').MundoSimulado : raiz.MundoSimulado).inicio;
  MundoMinimo.geografia = () => Mundo.geografia();
  if (enNode) module.exports = { MundoMinimo };
  else raiz.MundoMinimo = MundoMinimo;
})(this);

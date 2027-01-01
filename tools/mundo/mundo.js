// EL MUNDO: lo que hay y cómo está, sin dibujarlo. Un solo estado para todo (tools/mundo/LEEME.md):
//   lugares    la lista de tools/mundo/geografia.json (los del planificador del juego y los de las historias, juntos).
//              Alrededor de Tejas Verdes, el tablero: cuadrantes del tamaño de una conversación (c:2,0), cada uno de una
//              zona (el corral); el nombre de la zona es su cuadrante principal
//   personas   cada una: dónde está (un lugar de la lista), en qué va, a quién sigue, qué sabe, si va de
//              camino (de dónde, adónde, a qué hora llega), y si está ocupada en algo (qué, hasta qué hora)
//   medios     la calesa: dónde está y si está enganchada
//   cosas      dónde está cada cosa, y cuántas: en un lugar (la leña, en el granero) o con alguien (el libro, con Ana):
//              { granero: { lena: 10 }, ana: { libro: 1 } }. Un solo inventario, el de las vidas y el del planificador
//   cariño     cuánto quiere cada uno a cada otro ('ana>marilla': -2..5, como en el juego)
//   hechos, ofensas, vacas, existencias (lo que hay para recoger), enfermos, estados (ana_en_tv…), cualidades
//   (la paciencia de Marilla…), y el reloj: minutos desde el comienzo del día 1
// Quienes lo usan, lo leen y lo cambian por aquí: las historias (el motor del lenguaje, por tools/mundo/mundo_minimo.js),
// las reglas del juego (lo que se puede hacer y qué cambia: tools/mundo/reglas_juego.js), la consola y la página.
// Es datos: se guarda y se carga entero (guardar / Mundo.cargar).
(function (raiz) {
  const enNode = typeof module !== 'undefined' && !!module.exports;
  // cómo va alguien: en calesa (si va en un medio), a su paso (si la geografía tiene el suyo: Ana, más ligera), o a pie

  // (el grafo, una vez por geografía: las aristas de la geografía, y las del tablero y el plano. Cada arista: px —se
  // camina a la velocidad de cada uno—, minutos por modo —un camino largo—, y minutos fijos —entrar a una casa—)
  function armarGrafo(G){
    if (G._grafo) return G._grafo;
    const adj = new Map(), coord = new Map(Object.entries(G.grafo?.nodos || {}));
    const une = (u, v, c) => { for (const [x, y] of [[u, v], [v, u]]) { if (!adj.has(x)) adj.set(x, []); adj.get(x).push([y, c]); } };
    for (const [u, v, c, extra] of G.grafo?.aristas || []) une(u, v, typeof c === 'number' ? { px: c, m: extra?.m || 0, ...(extra?.local ? { local: true } : {}) } : c && Object.keys(c).length === 1 && 'm' in c ? { m: c.m } : { min: c });
    const TB = G.tablero, cen = l => G.puntos[l]?.[0]?.mapa;
    if (TB) {
      for (const [l, x] of Object.entries(G.lugares)) if (x.celda) { coord.set(l, cen(l)); const [i, j] = x.celda;
        for (const [di, dj] of [[1, 0], [0, 1], [1, 1], [1, -1]]) { const v = 'c:' + (i + di) + ',' + (j + dj); if (G.lugares[v]?.celda) une(l, v, { px: Math.hypot(di, dj) * TB.c, local: true }); } }
      const PL = TB.plano;
      if (PL) {
        // (el plano es la casa del mapa a escala: sus px, pasados a px del mapa; la escalera, unos 5 m)
        const casa = (TB.cosas || []).find(c => c.que === 'casa'), anchoPL = Math.max(...Object.values(PL.piezas).map(x => x.x + x.w)), f = casa ? casa.w / anchoPL : 1;
        const mitad = l => { const x = PL.piezas[l]; return [x.x + x.w / 2, x.y + x.h / 2]; };
        for (const [a, b] of PL.puertas) une(a, b, { px: PL.piezas[a].piso !== PL.piezas[b].piso ? 5 * (TB.metro || 15) : Math.hypot(mitad(a)[0] - mitad(b)[0], mitad(a)[1] - mitad(b)[1]) * f, local: true });
        for (const [k, o] of Object.entries(PL.afuera)) { une(k, o.celda, { px: Math.hypot(mitad(k)[0] - o.en[0], mitad(k)[1] - o.en[1]) * f + 30, local: true });   // (salir: lo que se camina hasta la puerta, y un poco más; así de una pieza a otra no conviene dar la vuelta por afuera)
        for (const l of Object.keys(PL.piezas)) coord.set(l, cen(o.celda)); }
      }
    }
    // (un lugar se empieza o se termina, no se cruza —uno con dos puntos, la orilla, no es un atajo entre ellos—; los
    // cuadrantes y las piezas sí: se pasa por ellos)
    const terminal = l => !!G.lugares[l] && !G.lugares[l].celda && !G.lugares[l].paso && !G.tablero?.plano?.piezas[l];
    return (G._grafo = { adj, coord, edificio: l => !!G.lugares[l]?.edificio, terminal });
  }
  // (el camino más corto de a a b: A* —la distancia en línea recta, a la velocidad más rápida, como guía—; no se pasa
  // por debajo de un edificio, salvo que sea adonde va, ni a través de un lugar. Devuelve lo que cuesta y los nodos del camino, con su minuto)
  function buscar(R, a, b, costo, vmax){
    if (!R.adj.has(a) || !R.adj.has(b)) return null;
    const cb = R.coord.get(b), h = n => { const c = R.coord.get(n); return c && cb ? Math.hypot(c[0] - cb[0], c[1] - cb[1]) / vmax : 0; };
    const g = new Map([[a, 0]]), prev = new Map(), abiertos = [[h(a), a]], cerrado = new Set();
    const sacar = () => { let k = 0; for (let i = 1; i < abiertos.length; i++) if (abiertos[i][0] < abiertos[k][0]) k = i; return abiertos.splice(k, 1)[0][1]; };
    while (abiertos.length) {
      const u = sacar(); if (cerrado.has(u)) continue; cerrado.add(u); if (u === b) break;
      if (u !== a && R.terminal(u)) continue;   // (un lugar no se cruza)
      for (const [v, c] of R.adj.get(u) || []) { if (cerrado.has(v) || (R.edificio(v) && v !== b)) continue;
        const n = g.get(u) + costo(c); if (n < (g.get(v) ?? Infinity)) { g.set(v, n); prev.set(v, u); abiertos.push([n + h(v), v]); } }
    }
    if (!g.has(b) || !cerrado.has(b)) return null;
    const camino = []; for (let x = b; x != null; x = prev.get(x)) camino.unshift({ n: x, t: g.get(x) });
    return { costo: g.get(b), camino };
  }

  function Mundo(G, E = null){
    const modo = (q, en) => (en && en !== 'nada' ? 'calesa' : G.velocidades[q] ? q : 'pie');
    E = E || { t: 0, personas: {}, medios: { calesa: { lugar: null, listo: 'no' } }, cosas: {}, cariño: {}, ofensas: {}, hechos: {}, vacas: {}, existencias: {}, enfermos: [], estados: {}, cualidades: {}, registro: [] };
    const nota = t => { E.registro.push({ t: E.t, txt: t }); if (E.registro.length > 400) E.registro.splice(0, 100); };
    const lugarId = l => (l == null ? l : G.lugares[l] ? l : G.alias[l] || l);   // (un lugar de las historias, como lo llama el mundo)
    const nombre = l => G.lugares[l]?.nombre || l;
    const a = l => ('a ' + nombre(l)).replace(/^a el /, 'al '), de = l => ('de ' + nombre(l)).replace(/^de el /, 'del ');   // (al granero, del granero)
    const persona = k => (E.personas[k] ||= { lugar: null, en: 'nada', sigue: 'nadie', sabe: [], viaje: null });
    // (las cosas de un lugar o de alguien: cuántas hay)
    const cosasDe = d => (E.cosas[d] ||= {});
    // EL CAMINO, PASO A PASO: el grafo de la geografía (geografia.json «grafo»: la red de caminos del juego, los lugares
    // enganchados a ella, los caminos largos), y encima el tablero —los cuadrantes— y el plano de la casa —sus piezas y
    // sus puertas—. Un solo camino más corto (A*, con caché) da los minutos de un viaje y los lugares que pisa: quien va
    // de un cuadrante a otro pasa por los de en medio, y mientras pasa está ahí (ve y lo ven); de la casa se sale por la
    // puerta; al tablero se entra por donde llega el camino
    const R = armarGrafo(G), cache = new Map();
    const vel = como => (G.velocidades[como] || G.velocidades.pie) * G.minuto_de_juego_s;   // (px por minuto de juego)
    // (en el tablero, a paso de verdad: sus metros por minuto, en px; quien va más ligera —Ana—, en proporción)
    const velLocal = como => (G.tablero?.paso || 78) * (G.tablero?.metro || 14.7) * (G.velocidades[como] || G.velocidades.pie) / G.velocidades.pie;
    const costo = (c, como) => (c.min ? c.min[como] ?? c.min.pie : (c.px || 0) / (c.local ? velLocal(como) : vel(como))) + (c.m || 0);
    function ruta(a, b, como){
      const clave = a + '|' + b + '|' + como; if (cache.has(clave)) return cache.get(clave);
      const r = buscar(R, a, b, c => costo(c, como), Math.max(...Object.values(G.velocidades)) * Math.max(G.minuto_de_juego_s, (G.tablero?.paso || 78) * (G.tablero?.metro || 14.7) / G.velocidades.pie));   // (la cota: lo más rápido que se puede ir, también en el tablero)
      cache.set(clave, r); return r;
    }
    // (los minutos entre dos lugares, como se va; uno al que no se llega: 10, y se avisa)
    function minutos(a, b, como = 'pie'){
      a = lugarId(a); b = lugarId(b); if (a === b || a == null || b == null) return 0;
      const r = ruta(a, b, como); if (r) return Math.max(1, Math.round(r.costo));
      if (!minutos.avisado?.[a + '>' + b]) { (minutos.avisado ||= {})[a + '>' + b] = 1; console.warn(`[mundo] no sé cómo ir de «${a}» a «${b}»: 10 min`); }
      return 10;
    }
    // (los pasos de un viaje: los cuadrantes y las piezas que pisa, a qué minuto del viaje; y lo que dura todo. Lo que
    // queda fuera del tablero —el camino a la escuela— no es un lugar: ahí sigue en el último que pisó)
    const pisable = l => !!(G.lugares[l]?.celda || G.lugares[l]?.paso || G.tablero?.plano?.piezas[l]);
    function pasosDe(de, a, como){
      if (de == null || a == null || de === a) return null;
      const r = ruta(de, a, como); if (!r) return null;
      const pasos = r.camino.slice(1).filter(x => pisable(x.n) && x.n !== a).map(x => ({ l: x.n, t: x.t }));
      return { pasos, total: Math.max(r.costo, .3) };
    }
    // quiénes van con alguien: los que van en su medio (y el medio), y los que lo siguen a pie
    const CORRE = 1.8;   // (cuánto más rápido se va corriendo —correr_a— que caminando)
    const conEl = k => { const p = persona(k), L = []; if (p.en !== 'nada') { L.push(p.en); for (const [q, o] of Object.entries(E.personas)) if (q !== k && o.en === p.en) L.push(q); }
      for (const [q, o] of Object.entries(E.personas)) if (q !== k && o.sigue === k && o.en === 'nada') L.push(q); return L; };
    const quien = k => E.personas[k] || E.medios[k];
    // ir a un lugar: llega cuando le toca (y los que van con él, con él). minutos: lo que dura, si se sabe (lo que le
    // quedaba a un viaje detenido)
    function ir(k, a, o = {}){
      const p = persona(k), de = p.lugar, de_ = l => (l == null ? '' : ('de ' + nombre(l)).replace(/^de el /, 'del ')), a_ = l => ('a ' + nombre(l)).replace(/^a el /, 'al '); a = lugarId(a);
      const como = modo(k, p.en), P = o.minutos === 0 ? null : pasosDe(de, a, como);   // (el camino: los minutos, y los lugares que pisa)
      const r = o.corre && o.minutos == null ? CORRE : 1;   // (corriendo: el mismo camino, en menos tiempo)
      const m = (o.minutos === 0 ? 0 : P ? P.total : minutos(de, a, como)) / r, v = { de, a, sale: E.t, llega: E.t + m, como, ...(o.corre ? { corre: true } : {}), ...(P && P.pasos.length ? { pasos: P.pasos.map(x => ({ l: x.l, t: E.t + x.t / r })), i: 0 } : {}) };
      for (const q of [k, ...conEl(k)]) { const x = quien(q); x.viaje = { ...v }; }
      if (m > 0) nota(`${k} va ${de_(de)} ${a_(a)} (${como}, ${Math.round(m)} min)`);
      else avanzarHasta(E.t);
      return v.llega;
    }
    // detenerse a mitad de camino: se queda donde salió, o, en el tablero, en el cuadrante que iba pisando (el mundo no
    // tiene «medio camino»: está en un lugar o va a otro)
    function parar(k){ const v = persona(k).viaje; if (!v) return 0; const resta = v.llega - E.t; for (const q of [k, ...conEl(k)]) { const x = quien(q); if (x.viaje) x.viaje = null; } nota(`${k} se detiene`); return resta; }
    // el reloj: lo que pasa hasta esa hora (los que llegan, llegan)
    function avanzarHasta(t){
      for (;;) {   // (en orden: quien llega, quien termina lo que hacía)
        let prox = null; const ver = (k, x, cuando, que) => { if (cuando <= t && (!prox || cuando < prox.cuando)) prox = { k, x, cuando, que }; };
        for (const L of [E.personas, E.medios]) for (const [k, x] of Object.entries(L)) { if (x.viaje) { const ps = x.viaje.pasos?.[x.viaje.i]; if (ps) ver(k, x, ps.t, 'pasa'); else ver(k, x, x.viaje.llega, 'llega'); } if (x.ocupado) ver(k, x, x.ocupado.hasta, 'termina'); }
        if (!prox) break;
        const { k, x, cuando, que } = prox; E.t = Math.max(E.t, cuando);
        if (que === 'pasa') { x.lugar = x.viaje.pasos[x.viaje.i].l; x.viaje.i++; continue; }   // (un cuadrante más del camino)
        if (que === 'llega') { x.lugar = x.viaje.a; x.viaje = null; nota(`${k} llega ${a(x.lugar)}`); } else { nota(`${k} termina: ${x.ocupado.que}`); x.ocupado = null; }
      }
      E.t = Math.max(E.t, t);
    }
    // (lo próximo que pasa: alguien que llega, o que termina lo que hacía)
    const proximo = () => { let m = Infinity; for (const L of [E.personas, E.medios]) for (const x of Object.values(L)) { if (x.viaje) m = Math.min(m, x.viaje.pasos?.[x.viaje.i]?.t ?? x.viaje.llega); if (x.ocupado) m = Math.min(m, x.ocupado.hasta); } return m; };
    return {
      E, G, nombre, al: a, del: de, lugarId, cosasDe, pasosDe, persona, minutos, ir, parar, avanzarHasta, proximo, nota,
      ahora: () => E.t,
      poner(k, l){ const x = quien(k) || persona(k); x.lugar = lugarId(l); x.viaje = null; },
      // dónde está, como lo dicen las historias (el granero queda en Tejas Verdes; quien va de camino, todavía donde salió)
      vista(k){ const x = quien(k); const l = x?.lugar; return l == null ? null : G.lugares[l]?.vista || l; },
      // los verbos de un paso, que hacen todos
      subir(k, m){ const p = persona(k); p.en = m; p.sigue = 'nadie'; nota(`${k} sube a ${m}`); },
      bajar(k){ const p = persona(k); if (p.en === 'nada') return; nota(`${k} baja de ${p.en}`); p.en = 'nada'; },
      seguir(k, otro){ persona(k).sigue = otro; nota(`${k} sigue a ${otro}`); },
      dejarDeSeguir(k){ persona(k).sigue = 'nadie'; },
      enganchar(m){ E.medios[m].listo = 'si'; },
      // (hacer algo que dura: hasta que termina, no hace otra cosa)
      ocupar(k, que, min, como = {}){ persona(k).ocupado = { que, desde: E.t, hasta: E.t + min, ...Object.fromEntries(Object.entries(como).filter(([, v]) => v != null)) }; nota(`${k}: ${que} (${Math.round(min)} min)`); },
      // (dejarlo a medias: lo cortó algo más importante)
      // (cómo se ve alguien ahora —lo que se dibuja—: caminando si va de viaje; si hace algo con cuadros —se_ve—, el de
      // esta hora; si no, su postura y su mueble; si no hace nada, de pie)
      cuadro(k){ const p = persona(k); if (p.viaje) return { postura: 'caminando', mira: 'adelante', mano: p.viaje.mano || null, gesto: null };
        const o = p.ocupado; if (!o) return { postura: 'de_pie', mira: null, mano: null, gesto: null };
        const c = o.cuadros && (o.cuadros.find(c => E.t >= c.desde && E.t < c.hasta) || o.cuadros[o.cuadros.length - 1]);
        return c ? { cual: c.cual, postura: c.postura, mira: c.mira, mano: c.mano, gesto: c.gesto, ...(c.cara ? { cara: c.cara } : {}), ...(c.queda ? { queda: c.queda } : {}) } : { postura: o.postura || 'de_pie', mira: o.junto_a || null, mano: null, gesto: null }; },
      dejar(k, que){ const p = persona(k); if (p.ocupado && p.ocupado.que === que) { nota(`${k} deja: ${que}`); p.ocupado = null; } },
      // dos en el mismo lugar (o uno dentro del otro, para las historias: la cocina es de Tejas Verdes). Afuera, en el
      // tablero de Tejas Verdes: en el mismo cuadrante —el tamaño en que dos se ponen a conversar—; la casa, por dentro, es aparte
      juntos(a, b, dentro = {}){ const la = quien(a)?.lugar, lb = quien(b)?.lugar; if ([la, lb].some(l => G.lugares[l]?.celda || G.lugares[l]?.paso)) return la === lb;
        const x = this.vista(a), y = this.vista(b); return x != null && (x === y || dentro[x] === y || dentro[y] === x); },
      guardar: () => JSON.stringify(E),
    };
  }
  Mundo.cargar = (G, json) => Mundo(G, JSON.parse(json));
  // (la geografía: en node, de tools/mundo/geografia.json; en una página, viene en GEOGRAFIA)
  let GEO = null;
  Mundo.geografia = function (){
    if (GEO) return GEO;
    if (!enNode) return (GEO = raiz.GEOGRAFIA);
    const fs = require('fs'), path = require('path'), ARCHIVO = path.join(__dirname, 'geografia.json');
    if (!fs.existsSync(ARCHIVO)) throw new Error('falta tools/mundo/geografia.json: node tools/mundo/exportar.js');
    GEO = JSON.parse(fs.readFileSync(ARCHIVO, 'utf8'));
    // (si el mapa o los caminos cambiaron desde que se exportó, las distancias pueden estar viejas: se avisa, una vez)
    try { if (require('./huella.js').huella() !== GEO.huella) console.warn('[mundo] el mapa o los caminos cambiaron desde que se exportó la geografía: node tools/build.js && node tools/mundo/exportar.js'); } catch (e) {}
    return GEO;
  };
  if (enNode) module.exports = { Mundo };
  else raiz.Mundo = Mundo;
})(this);

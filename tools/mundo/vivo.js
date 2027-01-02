/* EL MUNDO LÓGICO, EN VIVO (para los playgrounds: tools/cuerpo/jugar.html y tools/aerea/jugar.html). El motor del
   lenguaje (tools/lenguaje/motor.js) juega las vidas de todos los días (docs/lenguaje/vidas/) sobre el mundo
   (tools/mundo/mundo.js), y los cuerpos lo ejecutan. La comunicación va en los dos sentidos:
   - DEL LÓGICO AL REAL: por cada persona que vive sola, una orden cada vez que cambia lo que hace —va a un lugar; hace
     algo, junto a qué mueble, con qué gesto y qué en la mano; conversa con alguien—, y lo que dice cada una.
   - DEL REAL AL LÓGICO: que el cuerpo llegó (llego: el reloj lógico lo espera —no avanza mientras alguien va todavía
     de camino a lo que ya debería estar haciendo—), que alguien está ocupado con la jugadora (retener), dónde está la
     jugadora (esta: así Marilla le habla cuando entra a la cocina), qué contestó (responder, elegir), qué empieza a
     conversar (hablar) y qué tareas toma (pedir: el motor hace los pasos, y su cuerpo los ejecuta).
   Es una aproximación: el lógico cuenta en minutos y cuadrantes; el real, en segundos y pasos. Un minuto lógico son
   diez segundos (vel, en minutos por segundo: .1; con REAL, un minuto es un minuto); mientras se conversa a la vista, el reloj
   va como el de verdad; de noche, cuando todos duermen, rápido (salvo con REAL).
   mando: { orden(q, o), dice(q, texto, piensa, marcas), salta(q, o)?, ocupa(q)? (levantándose de la cama: ese rato no es atraso), seVe(q)?, cambio()? } */
(function (raiz) {
  const enNode = typeof module !== 'undefined' && !!module.exports;
  const { Motor } = enNode ? require('../lenguaje/motor.js') : raiz, { Mundo } = enNode ? require('./mundo.js') : raiz, { MundoMinimo } = enNode ? require('./mundo_minimo.js') : raiz;
  // LOS TRAJES: qué lleva puesto cada uno lo sabe el lógico; aquí se le pone al dibujo (true: alguien cambió). Lo que se puede poner, para el menú
  const deTrajes = { pone(V, A, vestir){ let si = false; for (const q of Object.keys(V.trajes)) { const t = V.traje(q), n = t === 'siempre' ? null : t; if (A[q] && (A[q].traje || null) !== n) { vestir(A[q], n); si = true; if (q === 'ana') try { localStorage.setItem('avonlea-traje', n || ''); } catch {} } } return si; },
    ops: (V, q) => Object.entries(V.trajes[q]?.tiene || {}).filter(([k]) => V.puede('cambiarse', [q, k])).map(([k, t]) => ['👗 ponerse ' + t.split(',')[0], [q, k]]) };
  const MIRA = .1, MUESTRA = 2.6, TARDE = 60, REAL = 1 / 60, NORMAL = .1;   // (cada cuánto se mira, en segundos; cuánto se ve cada cosa, por lo menos; y cuánto se espera a un cuerpo que no llega)
  function Vivo({ D, geo, mapas, quienes = ['marilla', 'matthew'], jugadoras = ['ana', 'diana'], dia = 8, hora = 7, semilla = 1, sin = [], pasado = {}, mando }){
    const { GESTO, POR_VERBO, MANO } = mapas;
    const W = Mundo(geo); MundoMinimo.mundo = W; MundoMinimo.viajes = {}; MundoMinimo.cosas_t = {};
    let t = (dia - 1) * 1440 + 5 * 60; W.E.t = t;
    // (la madrugada, de una vez: así, a la hora en que se empieza, ya hicieron lo de antes)
    const M = Motor(D, { dia, hora: 5, vidas: 'tejas_verdes', historias: [], semilla, sin, estado: pasado }, MundoMinimo);
    const decide = () => { for (let k = 0; k < 20; k++) { const e = M.estado(); if (!e.pregunta && !e.charla) return; M.decideSola(); if (M.estado().charla) M.elegirCharla(0); } };
    M.alTiempo(t); for (const q of jugadoras) M.controlar(q);   // (la hora primero: si no, el motor correría solo hasta el final)
    const fin = (dia - 1) * 1440 + hora * 60; for (; t < fin; t = Math.min(fin, t + 1)) { M.alTiempo(t); decide(); W.avanzarHasta(t); }
    M.alTiempo(t); decide(); W.avanzarHasta(t);
    let vel = NORMAL, corre = true, junta = 0, reg = M.registro.length, mandadas = new Set(), pedia = null;
    const C = {};   // (por persona: la orden de ahora, si el cuerpo llegó, hace cuánto, quién lo retiene)
    const de = q => (C[q] ||= { orden: null, clave: null, llego: true, t: 0, preso: false });
    const lugarDe = q => W.E.personas[q]?.lugar;
    // (el motor lleva una copia de dónde está cada uno: antes de pedirle algo, la de verdad —si no, cree que sigue en la pieza donde empezó, y no va—)
    const INV = Object.fromEntries(Object.entries(geo.alias || {}).map(([l, w]) => [w, l])), alDia = q => { const l = lugarDe(q), v = l && (D.lugares[l] ? l : D.lugares[INV[l]] ? INV[l] : geo.lugares[l]?.vista ?? l); if (v && !W.E.personas[q].viaje && M.get(['mundo', q, 'lugar']) !== v) M.vale(['mundo', q, 'lugar'], v); };
    const nombre = l => (geo.lugares[l]?.nombre || l).replace(/ de Tejas Verdes$/, '').replace(/ \(.*$/, '');
    // (lo que hace alguien ahora, según el lógico: la orden para su cuerpo)
    function estado(q){
      const p = W.E.personas[q]; if (!p) return null;
      const ch = M.charlas().find(c => c.quienes.includes(q));
      if (ch && !p.viaje) return { tipo: 'charla', lugar: p.lugar, con: ch.quienes.filter(o => o !== q), primera: ch.quienes[0] === q, clave: 'charla' + ch.id + ch.quienes };
      if (p.viaje) return { tipo: 'va', lugar: p.viaje.a, corre: !!p.viaje.corre, mano: MANO[p.viaje.mano] || null, clave: 'va' + p.viaje.a };
      const o = p.ocupado, antes = C[q]?.hacia; if (!o) return antes && antes.lugar === p.lugar && M.haciendo(q).includes(antes.verbo) ? antes : null;   // (lo cortó una charla y sigue con lo mismo: el mundo ya no lo anota)
      const [verbo, cosa] = o.que.split(' '), cu = o.cuadros?.find(c => c.cual === 'mientras') || o.cuadros?.[0] || W.cuadro(q);
      if (verbo === 'charlar') return null;
      return { tipo: 'hace', lugar: p.lugar, verbo, cosa, junto_a: o.junto_a || null, postura: cu.postura || 'de_pie', gesto: GESTO[cu.gesto] || POR_VERBO[verbo] || null, motor: cu.gesto || null, abre: o.cuadros?.some(c => c.cual === 'empieza' && c.gesto === 'alzar_la_voz') ? GESTO.alzar_la_voz : null,   // (abre: primero llama en voz alta; después, lo de «mientras»)
        mano: MANO[cu.mano] || null, cara: cu.cara || null, clave: ['hace', p.lugar, o.que, o.junto_a].join('|') }; }
    // (la jugadora maneja a uno de ellos —o lo suelta—: su vida espera, o sigue)
    function manejar(q, si){ if (si === !quienes.includes(q)) return; if (si) { quienes = quienes.filter(o => o !== q); jugadoras = [...jugadoras, q]; } else { quienes = [...quienes, q]; jugadoras = jugadoras.filter(o => o !== q); } C[q] = null; M.controlar(q, si); mirar(); }
    const carga = q => Object.entries(W.E.cosas[q] || {}).filter(([x, n]) => n > 0 && D.cosas.tipos[x]?.en_la_mano && D.cosas.tipos[x].es !== 'libro');
    // (un recado para ahora mismo —«Dame, yo la cuelo»: vence en diez minutos—: apenas terminan de hablar, lo hace)
    const YA = 10, hechos = new Set();
    function alTiro(){ for (const q of jugadoras) { if (mandadas.has(q) || M.charlas().some(c => c.quienes.includes(q))) continue;
      const r = M.recados(q).find(r => r.hasta - r.desde <= YA && !hechos.has(q + r.desde + r.hace.verbo)); if (r) { hechos.add(q + r.desde + r.hace.verbo); mando.alTiro?.(q); V.pedir(q, r.hace.verbo, r.hace.args); } } }
    const viven = () => [...quienes, ...mandadas];
    function mirar(){   // (¿cambió algo? la orden nueva, a su cuerpo)
      let cambia = false;
      for (const r of M.registro.slice(reg)) if (r.tipo === 'linea') { const par = /^\(.*\)$/.test(r.t); mando.dice(r.q, String(r.t).replace(/^\((.*)\)$/, '$1'), r.piensa || /^\(/.test(r.t), r.marcas?.map(([i, ...m]) => [Math.max(0, i - par), ...m])); }
      if (M.registro.length !== reg) reg = M.registro.length;
      for (const q of viven()) { const e = estado(q), c = de(q); if (!e || e.clave === c.clave) continue;
        if (e.tipo === 'hace') c.hacia = e; Object.assign(c, { orden: e, clave: e.clave, llego: false, t: 0 }); cambia = true; if (!c.preso) mando.orden(q, e); }
      for (const q of mandadas) if (!M.pedido(q)) { mandadas.delete(q); C[q] = null; mando.orden(q, null); cambia = true; }
      if (cambia) mando.cambio?.();
      return cambia; }
    // (alguien no llega todavía, o recién empieza: el reloj lo espera)
    // (si la jugadora está con un quehacer, a los demás se los espera poco: que no se le quede la leche a medias porque Matthew viene lejos)
    const PACIENCIA = 8, paciente = q => !mandadas.size || mandadas.has(q) || C[q]?.preso || C[q]?.t < PACIENCIA, prisa = () => mandadas.size && [...mandadas].every(q => C[q]?.llego && C[q].orden?.tipo === 'hace' && C[q].orden.verbo !== 'ordeñar') ? 2 : 1;
    const espera = c => c && (c.preso || (c.orden && (c.orden.tipo === 'va' ? false : !c.llego || c.t < (c.orden.tipo === 'charla' ? .3 : MUESTRA))));
    const oyen = () => M.charlas().some(c => c.quienes.some(q => jugadoras.includes(q) || mando.seVe?.(q)));
    const pendiente = () => { const e = M.estado(); return e.pregunta ? { tipo: 'pregunta', de: e.pregunta.de, si: e.pregunta.si, no: e.pregunta.no, recado: e.pregunta.recado } : e.charla ? { tipo: 'charla', quienes: e.charla.quienes, ops: e.charla.ops } : null; };
    const duermen = () => quienes.every(q => estado(q)?.verbo === 'dormir');
    // (lo cortito —tomar algo, dejarlo, cruzar la casa— ya se vio entero: el resto de su minuto pasa volando, que nadie se quede parado esperando)
    const yaEsta = q => { const c = C[q], p = W.E.personas[q]; if (!c?.llego || c.preso || !p) return false; return p.viaje ? c.orden?.tipo === 'va' && (p.viaje.llega - t <= 1 || !!mando.seVe?.(q)) : !!p.ocupado && c.orden?.tipo === 'hace' && !c.orden.abre && p.ocupado.hasta - p.ocupado.desde <= 2 && c.t >= MUESTRA; };
    function avanza(m){ t += m; M.alTiempo(t); W.avanzarHasta(t); return mirar(); }
    function tick(dt){
      for (const q of viven()) { const c = de(q); if (!mando.ocupa?.(q)) c.t += dt; if (!c.llego && !c.preso && c.t > TARDE && c.orden?.tipo !== 'va') { mando.salta?.(q, c.orden); c.llego = true; c.t = 0; } }
      junta += dt; if (junta < MIRA) return; alTiro(); const d = Math.min(junta, .5); junta = 0;
      const p = pendiente(), k = p && JSON.stringify(p); if (k !== pedia) { pedia = k; mando.pregunta?.(p); }
      if (!corre || p || viven().some(q => espera(C[q]) && paciente(q))) return;
      let queda = d * (oyen() ? REAL : duermen() ? (vel > REAL ? Math.max(1, vel) * 25 : vel) : viven().some(yaEsta) ? Math.max(1, vel) : vel * prisa());   // (su quehacer largo —barrer, lavar—, al doble; ordeñar no: que se vea subir la leche)
      while (queda > 1e-9) { const m = Math.min(queda, mandadas.size ? .05 : .5); queda -= m;   // (con un quehacer de la jugadora, de a tres segundos: lo cortito —ponerse un vestido— no se salta)
        if (avanza(m) || pendiente()) break; } }
    const V = {
      REAL, NORMAL, M, W, tick, estado, pendiente, nombre, lugarDe,
      get corre(){ return corre; }, set corre(v){ corre = v; }, get vel(){ return vel; }, set vel(v){ vel = v; },
      ahora: () => t, fecha: () => ({ mes: M.get(['tiempo', 'mes']), estacion: M.get(['tiempo', 'estacion']), n: Math.floor(t / 1440) + 1 }), dia: () => geo && ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'][(Math.floor(t / 1440) + 1) % 7],
      reloj: () => `${String(Math.floor(t % 1440 / 60)).padStart(2, '0')}:${String(Math.floor(t % 60)).padStart(2, '0')}`, hora: () => t % 1440 / 60,
      // (al empezar, o al volver: qué hace cada uno ahora)
      empezar(){ reg = M.registro.length; mirar(); },
      orden: q => C[q]?.orden || null,
      // (cuánto lleva de lo que hace, de 0 a 1: así se llenan los baldes. null: no lo está haciendo ahora —va llegando, o lo cortó una charla—)
      avance(q, verbo){ const o = W.E.personas[q]?.ocupado; return o && o.que.split(' ')[0] === verbo && o.hasta > o.desde ? Math.max(0, Math.min(1, (t - o.desde) / (o.hasta - o.desde))) : null; },
      // ---- del real al lógico
      llego(q){ const c = C[q]; if (!c || c.llego) return; c.llego = true; c.t = 0;
        // (el cuerpo ya está donde iba y al reloj le faltaba camino: llegó, y sigue con lo suyo —que no se quede parado ahí—. Quien va con otro, o en la calesa, no)
        const p = W.E.personas[q], v = p?.viaje; if (c.orden?.tipo === 'va' && v && v.llega > t && (!p.en || p.en === 'nada') && (!p.sigue || p.sigue === 'nadie') && !Object.values(W.E.personas).some(x => x.sigue === q) && !mando.lejos?.(q)) Object.assign(v, { llega: t, pasos: null }); },
      trajes: D.trajes || {}, deTrajes,
      // (qué lleva puesto —'siempre', 'llegada'…—, y ponérselo de una vez: el botón 👗)
      traje: q => D.trajes?.[q] ? M.get(['traje', q]) : null, vestir(q, cual){ if (D.trajes?.[q]?.tiene[cual]) M.vale(['traje', q], cual); },
      // (el sombrero: 'puesto', o el perchero donde cuelga; con cual: el cuerpo ya se lo puso, o lo colgó)
      sombrero(q, cual){ if (!D.sombreros?.[q]) return null; if (cual) M.vale(['sombrero', q], cual); return M.get(['sombrero', q]); },
      // (mojada: el cuerpo entró al agua —o se secó—, y el lógico lo sabe; sin si: ¿lo está?)
      mojada(q, si){ const c = ['como_esta', q, 'mojada'], ya = M.get(c) != null; if (si !== undefined && si !== ya) { M.vale(c, si ? Math.floor(t / 1440) + 1 : null); if (si) M.vale(['como_esta_t', q, 'mojada'], t); } return M.get(c) != null; },
      retener(q, si = true, callada = false){ const c = de(q); if (c.preso === si) return; c.preso = si; if (callada) { c.llego = false; c.t = 0; } else if (!si && c.orden) { c.llego = false; c.t = 0; mando.orden(q, c.orden); } },
      preso: q => !!C[q]?.preso,
      esta(q, l){ if (l && !mandadas.has(q) && lugarDe(q) !== l) { W.poner(q, l); M.alTiempo(t); mirar(); } },
      responder(si){ M.responder(si); pedia = null; mirar(); }, elegir(i){ M.elegirCharla(i); pedia = null; mirar(); }, decideSola(){ decide(); pedia = null; mirar(); },
      // (hablarle a alguien: una charla del lenguaje, si hay alguna que corresponda ahora; dice si empezó)
      hablar(q, con, cual){ if (cual) { const si = M.conversar(q, con, cual); if (si) mirar(); return si; } if (M.charlas().some(c => c.quienes.includes(q) || c.quienes.includes(con))) return false; M.hacer('charlar', [q, con]); const si = M.charlas().some(c => c.quienes.includes(q)); if (!si) M.soltar(q); mirar(); return si; },
      pedir(q, verbo, args = [q]){ alDia(q); M.hacer(verbo, args); if (!M.pedido(q)) return false; mandadas.add(q); de(q).clave = null; mirar(); return true; },
      // (la jugadora se pone a otra cosa a medio camino: lo que llevaba no se le cae al suelo, sigue en sus manos)
      soltar(q){ if (!mandadas.has(q)) return; const antes = carga(q), l = lugarDe(q); mandadas.delete(q); C[q] = null; M.soltar(q);
        for (const [x, n] of antes) { const k = n - (M.get(['cosas', q, x]) || 0), h = M.get(['cosas', l, x]) || 0; if (k > 0 && h >= k) { M.vale(['cosas', l, x], h - k); M.vale(['cosas', q, x], n); } }
        W.E.cosas[l] = { ...W.E.cosas[l] }; for (const [x] of antes) { W.cosasDe(q)[x] = M.get(['cosas', q, x]) || 0; W.cosasDe(l)[x] = M.get(['cosas', l, x]) || 0; } mirar(); },
      // (lo que lleva alguien en las manos: [cosa, cuántas]; y cómo se llama una cosa)
      carga, casaDe: x => Object.keys(D.cosas.tipos[x]?.guarda || {})[0] || 'cocina', titulo: x => D.cosas.tipos[x]?.titulo || x, puede: (verbo, args) => !!D.verbos[verbo] && M.sePuede(verbo, args),
      manejar, vive: q => quienes.includes(q),
      mandada: q => mandadas.has(q),
      recados: q => M.recados(q).map(r => ({ de: r.de, verbo: r.hace.verbo, args: r.hace.args, titulo: D.verbos[r.hace.verbo]?.opcion || r.hace.verbo.replace(/_/g, ' ') })),
      cosas: l => W.E.cosas[l] || {},
      hastaLas(h){ const a = Math.floor(t / 1440) * 1440 + h * 60, z = a > t ? a : a + 1440; let n = 0; while (t < z && n++ < 4000) { t = Math.min(z, t + 1); M.alTiempo(t); decide(); W.avanzarHasta(t); } reg = M.registro.length; for (const q of quienes) { de(q).clave = null; } mirar(); for (const q of quienes) if (C[q].orden) mando.salta?.(q, C[q].orden); },
      icono: q => { const e = estado(q); return !e ? '•' : e.tipo === 'va' ? '🚶' : e.tipo === 'charla' ? '💬' : D.verbos[e.verbo]?.icono || '•'; },
      que(q){ const e = estado(q) || C[q]?.orden; if (!e) return 'descansa'; if (e.tipo === 'va') return ('va a ' + nombre(e.lugar)).replace(/ a el /, ' al '); if (e.tipo === 'charla') return 'conversa con ' + e.con.map(x => D.personas[x] || x).join(' y ');
        const x = e.cosa && D.cosas.tipos[e.cosa]?.titulo; return (e.verbo.replace(/_/g, ' ') + (x ? ' ' + x : '') + ', en ' + nombre(e.lugar)).replace(/ de el /, ' del '); },
    };
    return V; }
  if (enNode) module.exports = { Vivo }; else raiz.Vivo = Vivo;
})(this);

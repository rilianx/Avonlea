#!/usr/bin/env node
// Un día en un minuto: Tejas Verdes (docs/lenguaje/vidas/tejas_verdes.ts) vivido en el mundo (tools/mundo/), sin
// historias, unos días seguidos. Sale el diario de cada uno —lo que hizo, dónde, cuánto— y se revisan las reglas de
// lo natural; si una no se cumple, la prueba falla.
// Las reglas (lo que se ve raro si no se cumple):
//   duerme       de noche duerme (a las 3:00), y de día no (a las 10:00)
//   come         desayuna y cena todos los días
//   escuela      los días de clases, Ana y Diana van, y están en la escuela a mediodía (salvo si están resfriadas)
//   sin_aburrir  nadie pasa más de una hora seguida «descansando» (es lo que hace cuando no tiene nada)
//   variado      dos días seguidos de Ana no son iguales
//   la_casa      la casa no se descuida: nunca más de 6 platos sucios, y nunca falta leña para cocinar
//   dos_manos    nadie lleva más de lo que le cabe en dos manos (un libro, una; una brazada de leña, las dos)
//   sin_trabas   nadie se queda trabado: algo que no se puede hacer («✘» del motor) pasa a veces —Diana llega y Ana ya
//                se fue—, pero más de 6 veces en un día es que algo no tiene salida
// Uso: node tools/mundo/dia.js [--dias 3] [--desde 5] [--semilla 1] [--foco ana,diana] [--ver ana] [--diario archivo.txt] [--diarios carpeta] [--recados] [--charlas]
//   --foco ana,diana a quiénes se evalúa: sus reglas y sus diarios (las demás viven igual, sin revisarlas)
//   --recados        cada recado: quién lo pidió, a quién, y qué pasó con él
//   --charlas        cada charla, con lo que se dijeron
//   --ver ana        el diario de Ana, en la pantalla
//   --diario f.txt   los diarios de todos, en un archivo
//   --diarios dir    el de cada uno en su archivo: dir/ana.txt, dir/marilla.txt…
const path = require('path'), fs = require('fs');
const { datos } = require('../lenguaje/construir.js'), { Motor } = require('../lenguaje/motor.js'), { MundoMinimo } = require('./mundo_minimo.js'), { Mundo } = require('./mundo.js');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const DIAS = +arg('dias', 3), DESDE = +arg('desde', 5), SEMILLA = +arg('semilla', 1), VER = arg('ver', null), DIARIO = arg('diario', null), DIARIOS = arg('diarios', null);
const D = datos(path.resolve(__dirname, '..', '..', 'docs', 'lenguaje')), G = Mundo.geografia();
const QUIENES = Object.keys(D.vidas.tejas_verdes), FOCO = arg('foco', null)?.split(',') || QUIENES;
// (antes de vivirlas: las cosas y los muebles tienen sentido —tools/mundo/verificar_vidas.js—)
{ const { fallas } = require('./verificar_vidas.js').verificar(D); if (fallas.length) { for (const f of fallas) console.log('✘ ' + f); process.exit(1); } }
const hhmm = m => `${String(Math.floor((m % 1440) / 60)).padStart(2, '0')}:${String(Math.round(m % 60)).padStart(2, '0')}`;
const SEMANA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

const t0 = Date.now();
const W = Mundo(G); MundoMinimo.mundo = W; MundoMinimo.viajes = {};
W.E.t = (DESDE - 1) * 1440;
const M = Motor(D, { dia: DESDE, hora: 0, vidas: 'tejas_verdes', historias: [], semilla: SEMILLA }, MundoMinimo);   // (dónde empieza cada uno: inicioDe, en las vidas)
// (cada 5 minutos: qué está haciendo cada uno —su acción, o su viaje— y dónde, para el diario y las reglas)
const enferma = new Set(), juntasDias = new Set(), PASO = 5, foto = {}, casa = []; for (const q of QUIENES) foto[q] = [];
const fin = (DESDE - 1 + DIAS) * 1440;
for (let m = (DESDE - 1) * 1440; m <= fin; m += PASO) {
  M.alTiempo(m); W.avanzarHasta(m);
  for (const q of QUIENES) if (M.get(['como_esta', q, 'resfriada']) != null) enferma.add(q + '|' + (Math.floor(m / 1440) + 1));   // (los días que estuvo resfriada: no va a la escuela)
  if (M.get(['hizo', 'ana', 'ir_a_clases_con']) === Math.floor(m / 1440) + 1) juntasDias.add(Math.floor(m / 1440));   // (los días que fue a la escuela con Diana)
  casa.push({ m, ...Object.fromEntries(Object.keys(D.cosas.tipos).map(x => [x, W.cosasDe('cocina')[x] || 0])), lena_granero: W.cosasDe('granero').lena || 0, huevos_gallinero: W.cosasDe('gallinero').huevos || 0 });
  for (const q of QUIENES) { const p = W.E.personas[q] || {}, h = M.haciendo(q), quieta = h.length > 1 && /^(quedarse|esperar)$/.test(h[h.length - 1]) ? h[h.length - 2] : '·';   // (quedarse en clase: «ir a clases»)
    foto[q].push({ m, manos: Object.entries(W.cosasDe(q)).filter(([x, n]) => n > 0 && D.cosas.tipos[x]?.en_la_mano).reduce((s, [x]) => s + (D.cosas.tipos[x].manos ?? 1), 0), lleva: Object.keys(W.cosasDe(q)).filter(x => W.cosasDe(q)[x] > 0 && D.cosas.tipos[x]?.en_la_mano).join(', '), lugar: p.lugar, que: p.viaje ? `→ ${p.viaje.a}` : p.ocupado?.que || quieta, hace: h }); }
}
const ms = Date.now() - t0;

// el diario: cada cambio de lo que hace (o de adónde va), con su hora, lo que duró y dónde
function diario(q){
  const F = foto[q], L = [];
  for (let i = 0; i < F.length; i++) {
    const f = F[i]; if (i && F[i - 1].que === f.que && F[i - 1].lugar === f.lugar) continue;
    let j = i; while (j + 1 < F.length && F[j + 1].que === f.que && F[j + 1].lugar === f.lugar) j++;
    L.push({ desde: f.m, hasta: F[j].m + PASO, que: f.que, lugar: f.lugar, cadena: f.hace });
  }
  return L;
}
const fallas = [], dia = m => Math.floor(m / 1440) + 1;
const regla = (id, ok, txt) => { if (!ok) fallas.push(`${id}: ${txt}`); };
{ const p = casa.find(c => c.platos_sucios > 6); if (p) regla('la_casa', false, `${p.platos_sucios} platos sucios a las ${hhmm(p.m)} del día ${dia(p.m)}`); }
for (const q of FOCO) { const f = foto[q].find(f => f.manos > 2); if (f) regla('dos_manos', false, `${q} lleva más de lo que cabe en dos manos (${f.lleva}) a las ${hhmm(f.m)} del día ${dia(f.m)}`); }
for (const r of M.registro) if (/^✘ cocinar: no se puede/.test(r.t)) { regla('la_casa', false, `${r.hora}: no hay leña para cocinar`); break; }
for (const q of FOCO) {
  const F = foto[q], en = (d, h) => F.find(f => f.m === (d - 1) * 1440 + h * 60);
  for (let d = DESDE; d < DESDE + DIAS; d++) {
    const n3 = en(d, 3), n10 = en(d, 10), n12 = en(d, 12);
    regla('duerme', n3?.que === 'dormir', `${q}, día ${d} a las 3:00: ${n3?.que}`);
    regla('duerme', n10 && n10.que !== 'dormir', `${q}, día ${d} a las 10:00 todavía duerme`);
    const delDia = F.filter(f => dia(f.m) === d), hizo = v => delDia.some(f => f.que === v);
    regla('come', hizo('desayunar'), `${q} no desayunó el día ${d}`);
    regla('come', hizo('cenar'), `${q} no cenó el día ${d}`);
    if ((q === 'ana' || q === 'diana') && d % 7 !== 0 && !enferma.has(q + '|' + d)) regla('escuela', n12?.lugar === 'escuela', `${q}, día ${d} (${SEMANA[d % 7]}) a mediodía: en ${n12?.lugar}, no en la escuela`);
  }
  let seguido = 0; for (const f of F) { seguido = f.que === 'descansar' ? seguido + PASO : 0; if (seguido > 60) { regla('sin_aburrir', false, `${q} lleva más de una hora descansando, a las ${hhmm(f.m)} del día ${dia(f.m)}`); break; } }
}
{ const A = d => diario('ana').filter(x => dia(x.desde) === d && x.que !== '·').map(x => x.que).join(','); for (let d = DESDE; d + 1 < DESDE + DIAS; d++) if (d % 7 !== 0 && (d + 1) % 7 !== 0) regla('variado', A(d) !== A(d + 1), `los días ${d} y ${d + 1} de Ana son iguales`); }
{ const n = {}; for (const r of M.registro) if (/^✘/.test(r.t)) { const k = r.hora.split(',')[0] + ' ' + (r.t.match(/\(([^)]+)\)$/)?.[1] || ''); n[k] = (n[k] || 0) + 1; }
  for (const [k, c] of Object.entries(n)) regla('sin_trabas', c <= 6, `${k}: ${c} veces algo que no se podía`); }

// lo que sale: el diario de cada uno, por separado
// (un lugar, con su nombre: el de las historias si lo es —La Cuesta del Huerto, no «h:os»—, si no el del mundo)
const inv = Object.fromEntries(Object.entries(G.alias).map(([l, w]) => [w, l]));
const lugarNombre = l => (D.lugares[l] || D.lugares[inv[l]])?.nombre || W.nombre(l);
function diarioDe(q){
  const L = [`${M.nombre(q)} — diario (semilla ${SEMILLA})`];
  let d0 = null;
  for (const x of diario(q)) {
    if (dia(x.desde) !== d0) { d0 = dia(x.desde); L.push(`\n  día ${d0}, ${SEMANA[d0 % 7]}`); }
    const min = Math.round(x.hasta - x.desde);
    if (x.que === 'dormir' && min > 60) { L.push(`    ${hhmm(x.desde)}–${hhmm(x.hasta)}  duerme · ${lugarNombre(x.lugar)}`); continue; }
    if (x.que.startsWith('→ ')) { L.push(`    ${hhmm(x.desde)}  va ${('a ' + lugarNombre(x.que.slice(2))).replace(/^a el /, 'al ')} (${min} min)`); continue; }
    L.push(`    ${hhmm(x.desde)}  ${x.que.replace(/_/g, ' ').padEnd(22)} ${String(min).padStart(3)} min · ${lugarNombre(x.lugar)}`);
  }
  return L.join('\n') + '\n';
}
const interrupciones = M.registro.filter(r => /^⤳/.test(r.t)).length, retomas = M.registro.filter(r => /^↩/.test(r.t)).length;
// (las charlas: cuántas, cuáles, y quiénes nunca se hablan —docs/lenguaje/charlas/—)
const charlasDichas = M.registro.filter(r => /^💬 /.test(r.t)).map(r => r.t.slice(2).split(':')[0].trim());
// (lo que pasó solo y se notó: los procesos con condición —una vaca que se sale—, y quién lo vio)
const paso = M.registro.filter(r => /^(⚑|👀)/.test(r.t));
const recados = { dados: M.registro.filter(r => /^✉/.test(r.t)), hechos: M.registro.filter(r => /^✔ .* hizo el recado/.test(r.t)), vencidos: M.registro.filter(r => /^· .*venció$/.test(r.t)), sobran: M.registro.filter(r => /^· .*ya no hace falta$/.test(r.t)), no: M.registro.filter(r => /^✋/.test(r.t)) };
if (DIARIO) fs.writeFileSync(DIARIO, FOCO.map(diarioDe).join('\n'));
if (DIARIOS) { fs.mkdirSync(DIARIOS, { recursive: true }); for (const q of QUIENES) fs.writeFileSync(path.join(DIARIOS, q + '.txt'), diarioDe(q)); console.log(`→ ${QUIENES.map(q => path.join(DIARIOS, q + '.txt')).join(', ')}`); }
if (VER) console.log('\n' + diarioDe(VER));
console.log(`\n${DIAS} días de Tejas Verdes (desde el ${DESDE}, semilla ${SEMILLA}) en ${ms} ms · ${interrupciones} interrupciones, ${retomas} retomadas`);
console.log(`  juntas: Ana y Diana se encontraron en el sendero y fueron juntas a la escuela ${juntasDias.size} mañanas`);
{ const n = {}; for (const c of charlasDichas) n[c] = (n[c] || 0) + 1;
  const todas = Object.keys(D.charlas).map(k => k.split('.')[1]), nunca = todas.filter(c => !n[c]);
  const pares = new Set(Object.values(D.charlas).filter(c => charlasDichas.includes(c.charla.split('.')[1])).map(c => [...c.entre].sort().join('·')));
  const callados = QUIENES.flatMap((a, i) => QUIENES.slice(i + 1).map(b => [a, b].sort().join('·'))).filter(p => !pares.has(p));
  console.log(`  charlas: ${charlasDichas.length} (${(charlasDichas.length / DIAS).toFixed(1)} al día) · ${Object.entries(n).sort((x, y) => y[1] - x[1]).map(([c, k]) => c + ' ' + k).join(' · ')}${nunca.length ? ' · nunca: ' + nunca.join(', ') : ''}${callados.length ? ' · no se hablan: ' + callados.join(', ') : ''}`); }
if (process.argv.includes('--charlas')) for (const r of M.registro) if (r.charla || /^💬/.test(r.t)) console.log(`    ${r.hora}  ${r.tipo === 'linea' ? D.personas[r.q] + ': ' + r.t : r.tipo === 'eleccion' ? '  (Ana elige) ' + r.t : r.t}`);
if (paso.length) console.log(`  pasó: ${paso.map(r => r.hora.replace(/^día /, '') + ' ' + r.t.slice(2).trim()).join(' · ')}`);
console.log(`  recados: ${recados.dados.length} pedidos, ${recados.hechos.length} hechos, ${recados.vencidos.length} vencidos, ${recados.sobran.length} que ya no hacían falta, ${recados.no.length} que no quisieron hacer`);
if (process.argv.includes('--recados')) for (const r of M.registro) if (/^(✉|✋|✔ .* hizo el recado|· .*(venció|hace falta)$)/.test(r.t)) console.log(`    ${r.hora}  ${r.t}`);
{ const u = casa[casa.length - 1], max = x => Math.max(...casa.map(c => c[x])), min = x => Math.min(...casa.map(c => c[x])); console.log(`  la casa: pan ${min('pan')}–${max('pan')} · leña ${min('lena')}–${max('lena')} · leche hasta ${max('leche')} · mantequilla ${u.mantequilla} al final · platos sucios hasta ${max('platos_sucios')} · huevos hasta ${max('huevos')} · leña del granero ${min('lena_granero')}–${max('lena_granero')}`); }
for (const q of FOCO) { const cuenta = {}; for (const x of diario(q)) if (!x.que.startsWith('→') && x.que !== '·') cuenta[x.que] = (cuenta[x.que] || 0) + 1; console.log(`  ${M.nombre(q).padEnd(8)} ${Object.entries(cuenta).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k.replace(/_/g, ' ')} ${n}`).join(' · ')}`); }
console.log(fallas.length ? `\n✘ ${fallas.length} reglas no se cumplen:\n  ` + fallas.slice(0, 30).join('\n  ') : '\n✔ todas las reglas de lo natural');
process.exit(fallas.length ? 1 : 0);

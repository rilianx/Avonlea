#!/usr/bin/env node
// Las escenas y las voces en Yarn (docs/LENGUAJE.md §8 y §9), revisadas por TypeScript: lee los .yarn de una historia
// (o los comunes), revisa que cada expresión tenga la forma permitida (nombres, llamadas, textos y números: nada más),
// y escribe dos archivos que tsc revisa junto con lo demás:
//   escenas.ids.ts      los nombres de las escenas de la historia (lo que usan historia.ts y las otras escenas)
//   *.datos.ts          cada escena y cada voz traducida a datos del lenguaje: sus activaciones, sus condiciones, su
//                       guion entero (líneas, actos, opciones, comandos, <<if>>). Un nombre mal escrito en un .yarn es un
//                       error de tsc; y compilados, son los datos que lee el motor (tools/lenguaje/motor.js).
// Uso: node tools/lenguaje/yarn.js docs/lenguaje            (todas: comun/ y cada historias/<nombre>/)
const fs = require('fs'), path = require('path'), Habla = require('../cuerpo/habla.js');   // (las acotaciones: [guiño], [pausa]…)

// ---------------------------------------------------------------- Yarn: nodos (cabecera, ---, cuerpo, ===)
function nodos(txt, archivo){
  const out = []; let n = null, cuerpo = false, i = 0;
  for (const raw of txt.split('\n')) {
    i++; const s = raw.replace(/\s+$/, ''), t = s.trim();
    if (!cuerpo && (!t || t.startsWith('//'))) continue;
    if (!n) n = { cab: {}, lineas: [], archivo, desde: i };
    if (!cuerpo) {
      if (t === '---') { cuerpo = true; continue; }
      const m = t.match(/^(\w+):\s*(.*)$/); if (!m) throw error(archivo, i, 'cabecera: «' + t + '»');
      n.cab[m[1]] = m[2]; continue;
    }
    if (t === '===') { out.push(n); n = null; cuerpo = false; continue; }
    if (t && !t.startsWith('//')) n.lineas.push({ s, i });
  }
  if (n) throw error(archivo, i, 'un nodo sin «===» al final');
  return out;
}
const error = (archivo, i, t) => new Error(`${archivo}:${i}: ${t}`);

// ---------------------------------------------------------------- las expresiones: solo la forma permitida
// nombres (con puntos), llamadas, textos entre comillas simples, números, comas, paréntesis, corchetes y «_»
const PERMITIDO = /^(?:\s+|[A-Za-z_ñáéíóú][\w]*|\.|,|\(|\)|\[|\]|'[^'\\\n]*'|-?\d+(?:\.\d+)?)+$/u;
function expr(e, donde){
  const t = e.trim(); if (!t) throw new Error(donde + ': una expresión vacía');
  if (!PERMITIDO.test(t)) throw new Error(donde + ': «' + t + '» no es una expresión permitida (solo nombres, llamadas, textos y números)');
  let p = 0; for (const c of t) { if (c === '(' || c === '[') p++; if (c === ')' || c === ']') p--; if (p < 0) break; }
  if (p) throw new Error(donde + ': paréntesis sin cerrar en «' + t + '»');
  return t;
}
// una lista separada por comas, solo en el primer nivel
function partes(t){ const out = []; let p = 0, q = false, a = ''; for (const c of t) { if (c === "'") q = !q; if (!q && (c === '(' || c === '[')) p++; if (!q && (c === ')' || c === ']')) p--; if (c === ',' && !p && !q) { out.push(a); a = ''; } else a += c; } if (a.trim()) out.push(a); return out.map(x => x.trim()); }
const ident = t => [...t.replace(/"(?:[^"\\]|\\.)*"/g, '').replace(/'[^']*'/g, '').matchAll(/(?<![\w.])([A-Za-z_]\w*)(?!\w)(?!\s*:)/gu)].map(m => m[1]);   // (no las claves de un objeto: «si:»)

// ---------------------------------------------------------------- una escena
const MOMENTOS = ['empieza', 'cumplido', 'fallido', 'sigue'];
function activacion(a, historia, donde){
  const w = a.trim().split(/\s+/);
  if (w[0] === 'tras' && w.length === 2) return `tras(escena.${expr(w[1], donde)})`;
  if (w.length === 3 && w[1] === 'pasa') return `pasa('${expr(w[0], donde)}', '${expr(w[2], donde)}')`;   // alguien pasa por un lugar
  if ((w.length === 3 || w.length === 4) && (w[1] === 'acepta' || w[1] === 'rechaza'))   // la respuesta a un pedido (y a qué: «ana rechaza pedir subir»)
    return `responde('${expr(w[0], donde)}', '${w[1]}', ${expr(w[2], donde)}${w[3] ? ', ' + expr(w[3], donde) : ''})`;
  const m = w.at(-1); if (!MOMENTOS.includes(m)) throw new Error(donde + ': «' + a + '»: el momento es uno de ' + MOMENTOS.join(', '));
  const camino = w.at(-2).split('.'), pasos = `'${camino.slice(1).map(x => expr(x, donde)).join('.')}'`;
  if (w.length === 3) return `hace('${expr(w[0], donde)}', ${expr(camino[0], donde)}, ${pasos}, '${m}')`;   // un verbo de alguien
  if (w.length === 2) return `momento(${historia}.encargo.${expr(camino[0], donde)}, ${pasos}, '${m}')`;     // un encargo de la historia
  throw new Error(donde + ': «' + a + '» no es una activación');
}
// el guion: líneas, actos (#ofender:ana), opciones (-> con su cuerpo, con sangría), comandos (<<…>>) y <<if>>
function guion(n){
  const L = n.lineas, hablan = new Set(); let k = 0;
  const sang = s => s.match(/^\s*/)[0].length;
  function bloque(ind){
    const out = [];
    while (k < L.length) {
      const { s, i } = L[k], t = s.trim(), d = `${n.archivo}:${i}`; let m;
      if (sang(s) < ind) break;
      if (sang(s) > ind) throw error(n.archivo, i, 'sangría de más (el cuerpo de una opción va con sangría, debajo de ella)');
      if (/^<<(else|endif)>>$/.test(t)) break;
      k++;
      if ((m = t.match(/^<<if\s+(.*)>>$/))) {
        const si = expr(m[1], d), cuerpo = bloque(ind); let sino = [];
        if (k < L.length && L[k].s.trim() === '<<else>>') { k++; sino = bloque(ind); }
        if (!(k < L.length && L[k].s.trim() === '<<endif>>')) throw error(n.archivo, i, '<<if>> sin <<endif>>');
        k++; out.push(`{ si: ${si}, cuerpo: [${cuerpo.join(', ')}], sino: [${sino.join(', ')}] }`); continue;
      }
      if ((m = t.match(/^<<(.*)>>$/))) { out.push(`{ hace: ${expr(m[1], d)} }`); continue; }
      if ((m = t.match(/^->\s*(.*?)((?:\s+#\S+)*)$/))) {
        const tags = m[2].trim().split(/\s+/).filter(Boolean), sub = k < L.length && sang(L[k].s) > ind ? bloque(sang(L[k].s)) : [];
        out.push(`{ op: ${JSON.stringify(m[1])}${tags.includes('#propia') ? ', propia: true' : ''}, cuerpo: [${sub.join(', ')}] }`); continue;
      }
      if ((m = t.match(/^(\w+):\s*(.*?)((?:\s+#\S+)*)$/))) {
        hablan.add(m[1]); const extra = [], cuerpos = [], partes0 = [];
        for (const tag of m[3].trim().split(/\s+/).filter(Boolean).map(x => x.slice(1))) {
          if (tag === 'piensa') { extra.push('piensa: true'); continue; }
          if (tag.startsWith('cuerpo:')) { cuerpos.push(`cuerpo(${tag.slice(7).split(':').map(x => `'${expr(x, d)}'`).join(', ')})`); continue; }   // (#cuerpo:ana:indicar → lo que hace el cuerpo mientras dice)
          if (tag.startsWith('cam:')) { extra.push(`camara: camara(${tag.slice(4).split(':').map(x => `'${expr(x, d)}'`).join(', ')})`); continue; }   // (#cam:primer_plano:diana:frente → el plano desde esta línea)
          if (tag.startsWith('intencion:')) { extra.push(`intencion: intencion(${tag.slice(10).split(':').map(x => `'${expr(x, d)}'`).join(', ')})`); continue; }   // (#intencion:conversar:ana:diana → qué contar con la cámara; el plano lo elige la escena)
          if (/^sosten:/.test(tag)) { const seg = +tag.slice(7); if (!(seg > 0 && seg <= 20)) throw error(n.archivo, i, `#${tag}: se espera un número de segundos, hasta 20`); extra.push(`sosten: ${seg}`); continue; }   // (#sosten:6 → dicha la línea, el plano se queda seis segundos más, en silencio)
          if (/^corte(:|$)/.test(tag)) { extra.push(`corte: corte('${expr(tag.slice(6) || 'seco', d)}')`); continue; }   // (#corte, #corte:fundido → aquí empieza otra toma, con cada quien ya en su sitio)
          if (tag.startsWith('parte:')) { partes0.push(`parte(${tag.slice(6).split(':').map(x => `'${expr(x, d)}'`).join(', ')})`); continue; }   // (#parte:diana:puerta → en esa toma, desde dónde parte)
          const [acto, ...args] = tag.split(':');                          // #ofender:ana → ofender('srapye', 'ana')
          extra.push(`acto: ${expr(acto, d)}('${m[1]}'${args.map(x => `, '${expr(x, d)}'`).join('')})`);
        }
        if (cuerpos.length) extra.push(`cuerpo: [${cuerpos.join(', ')}]`);
        if (partes0.length) { if (!extra.some(x => x.startsWith('corte:'))) throw error(n.archivo, i, '#parte: sin #corte (dice dónde está cada quien al empezar una toma)'); extra.push(`parten: [${partes0.join(', ')}]`); }
        // (lo que va entre llaves en el texto: un valor del mundo —{usando('ana', 'libro')}—, revisado como cualquier expresión)
        const vars = [], conVars = m[2].replace(/\{([^{}]+)\}/g, (_, e) => { vars.push(expr(e, d)); return '{' + (vars.length - 1) + '}'; });
        // (las acotaciones, entre corchetes —[guiño], [sonríe levemente], [pausa: 2]—: fuera del texto, cada una en su letra)
        // (lo que hace con el mundo —[hace: correr_a orilla]—: el verbo, de quien habla; antes de la línea si va al principio, y si no, después)
        const antes = [], luego = [], sinVerbos = conVars.replace(/\[hace: ?(\w+)((?:[ ,]+[\wñ]+)*)\]/g, (_, v, a, en, todo) => { (todo.slice(0, en).replace(/\[[^\]]*\]/g, '').trim() ? luego : antes).push(`{ hace: ${expr(v, d)}(${[m[1], ...a.split(/[ ,]+/).filter(Boolean)].map(x => `'${expr(x, d)}'`).join(', ')}) }`); return ''; });
        const { dice: limpio, marcas, malas } = Habla.separa(sinVerbos);
        if (malas.length) throw error(n.archivo, i, `no entiendo la acotación ${malas[0]}. Hay: ${Object.keys(Habla.MARCAS).join(', ')}. Del cuerpo: ${Object.keys(Habla.CUERPO).join(', ')}`);
        if (!limpio && marcas.length) throw error(n.archivo, i, 'una línea de puras acotaciones: falta lo que dice (aunque sea «Mm…»)');
        if (marcas.length) extra.push(`marcas: [${marcas.map(([en, que, ...a]) => que === 'gesto' ? `acotaGesto(${en}, '${a[0]}')` : `acota(${[en, `'${que}'`, ...a.map(v => JSON.stringify(v))].join(', ')})`).join(', ')}]`);
        out.push(...antes, `{ q: '${m[1]}', t: ${JSON.stringify(limpio)}${vars.length ? `, vars: [${vars.join(', ')}]` : ''}${extra.map(x => ', ' + x).join('')} }`, ...luego); continue;
      }
      throw error(n.archivo, i, '«' + t + '» no es una línea de Yarn (quien: texto, -> opción, <<comando>>)');
    }
    return out;
  }
  const cuerpo = bloque(0);
  if (k < L.length) throw error(n.archivo, L[k].i, '«' + L[k].s.trim() + '» fuera de lugar');
  return { cuerpo, hablan };
}
function escena(n, historia){
  const donde = `${n.archivo}:${n.desde} (${n.cab.title})`;
  if (!n.cab.title || !n.cab.resumen) throw new Error(donde + ': falta title o resumen');
  if (!n.cab.se_activa) throw new Error(donde + ': falta se_activa');
  const { cuerpo, hablan } = guion(n), si = n.cab.si ? partes(n.cab.si).map(c => expr(c, donde)) : [];
  return `  ${n.cab.title}: defEscena(escena.${n.cab.title}, {
    resumen: ${JSON.stringify(n.cab.resumen)},
    se_activa: [${n.cab.se_activa.split('|').map(a => activacion(a, historia, donde)).join(', ')}],
    si: y(${si.join(', ')}),${n.cab.en_marcha === 'si' ? '\n    en_marcha: true,' : ''}${n.cab.sin_parar === 'si' ? '\n    sin_parar: true,' : ''}${n.cab.detiene === 'si' ? '\n    detiene: true,' : ''}${n.cab.interrumpe === 'si' ? '\n    interrumpe: true,' : ''}${n.cab.repetir ? `\n    repetir: '${expr(n.cab.repetir, donde)}',` : ''}${n.cab.punto ? `\n    punto: ${JSON.stringify(n.cab.punto)},` : ''}
    hablan: [${[...hablan].map(q => `'${q}'`).join(', ')}],
    cuerpo: [
      ${cuerpo.join(',\n      ')},
    ],
  }),`;
}

// ---------------------------------------------------------------- una charla (docs/lenguaje/charlas/*.yarn)
// cabecera: title, resumen, entre (quiénes: «marilla ana»), si, repetir, peso; el guion, como el de una escena
function charla(n){
  const donde = `${n.archivo}:${n.desde} (${n.cab.title})`;
  if (!n.cab.title || !n.cab.resumen) throw new Error(donde + ': falta title o resumen');
  if (!n.cab.entre) throw new Error(donde + ': falta entre (quiénes: «marilla ana»)');
  const { cuerpo, hablan } = guion(n), si = n.cab.si ? partes(n.cab.si).map(c => expr(c, donde)) : [];
  // (entre: personas, o roles —alguien, otro—; un rol puede decir de quiénes: alguien(marilla,matthew))
  const entre = n.cab.entre.trim().split(/\s+/).map(q => { const m = q.match(/^(alguien|otro)(?:\((.*)\))?$/); return m ? { rol: m[1], de: m[2] ? m[2].split(',').map(x => expr(x, donde)) : null } : { q: expr(q, donde) }; });
  const nombres = entre.map(e => e.rol || e.q);
  for (const q of hablan) if (q !== 'narra' && !nombres.includes(q)) throw new Error(donde + ': habla «' + q + '», que no está en «entre»');
  return `  ${n.cab.title}: defCharla(charla.${n.cab.title}, {
    resumen: ${JSON.stringify(n.cab.resumen)},
    entre: [${entre.map(e => e.rol ? (e.de ? `rol('${e.rol}', [${e.de.map(x => `'${x}'`).join(', ')}])` : e.rol) : `'${e.q}'`).join(', ')}],
    si: y(${si.join(', ')}),${n.cab.repetir ? `\n    repetir: '${expr(n.cab.repetir, donde)}',` : ''}${n.cab.peso ? `\n    peso: ${+expr(n.cab.peso, donde)},` : ''}
    hablan: [${[...hablan].map(q => `'${q}'`).join(', ')}],
    cuerpo: [
      ${cuerpo.join(',\n      ')},
    ],
  }),`;
}

// ---------------------------------------------------------------- una voz
function voz(n){
  const donde = `${n.archivo}:${n.desde} (${n.cab.title})`, lineas = [];
  if (!n.cab.voz) throw new Error(donde + ': falta voz');
  for (const { s, i } of n.lineas) {
    const m = s.trim().match(/^=>\s*(.*?)(?:\s*<<if\s+(.*)>>)?$/);
    if (!m) throw error(n.archivo, i, 'una voz es un grupo de variantes: «=> texto» o «=> texto <<if condición>>»');
    lineas.push(`{ t: ${JSON.stringify(m[1])}, si: ${m[2] ? expr(m[2], `${n.archivo}:${i}`) : 'true'} }`);
  }
  return `  voz(${expr(n.cab.voz, donde)}, { ${n.cab.paso ? `paso: '${expr(n.cab.paso, donde)}', ` : ''}lineas: [${lineas.join(', ')}] }),`;
}

// ---------------------------------------------------------------- los imports: solo lo que se usa, de donde está
// (lo local primero —historia.ts, escenas.ids.ts—: tapa a lo común con el mismo nombre)
function exportsDe(archivo){
  const t = fs.readFileSync(archivo, 'utf8'), out = new Set();
  for (const m of t.matchAll(/^export\s+(?:const|function|class|let)\s+(\w+)/gm)) out.add(m[1]);
  for (const m of t.matchAll(/^export\s+const\s+\{([^}]*)\}/gm)) m[1].split(',').forEach(x => out.add(x.trim()));
  for (const m of t.matchAll(/^export\s+\{([^}]*)\}/gm)) m[1].split(',').forEach(x => out.add(x.trim().split(/\s+as\s+/).at(-1)));
  return out;
}
function imports(cuerpo, modulos, base){
  const usados = new Set(ident(cuerpo)), dados = new Set(), lineas = [];
  for (const [archivo, nombres] of modulos) {
    const de = [...nombres].filter(x => usados.has(x) && !dados.has(x)).sort(); de.forEach(x => dados.add(x));
    if (de.length) lineas.push(`import { ${de.join(', ')} } from '${path.relative(base, archivo).replace(/\\/g, '/').replace(/\.ts$/, '').replace(/^(?!\.)/, './')}'`);
  }
  const falta = [...usados].filter(x => !dados.has(x) && !['true'].includes(x));
  if (falta.length) throw new Error(base + ': nombres que no están declarados en ninguna parte: ' + falta.join(', '));
  return lineas.join('\n');
}
const CABEZA = f => `// GENERADO por tools/lenguaje/yarn.js desde ${f}: no editar a mano.\n`;

// ---------------------------------------------------------------- todo
function construir(raiz){
  const comun = path.join(raiz, 'comun'), mods = ['lenguaje', 'mundo', 'estado', 'verbos', 'actos', 'ana'].map(m => path.join(comun, m + '.ts'));
  const modulosComunes = mods.map(f => [f, exportsDe(f)]);
  const escritos = [];
  // las voces comunes
  if (fs.existsSync(path.join(comun, 'voces.yarn'))) {
    const vs = nodos(fs.readFileSync(path.join(comun, 'voces.yarn'), 'utf8'), 'comun/voces.yarn').map(voz);
    const cuerpo = vs.join('\n');
    fs.writeFileSync(path.join(comun, 'voces.datos.ts'), CABEZA('comun/voces.yarn') + imports(cuerpo + ' voz', modulosComunes, comun)
      + '\n\nexport const voces = [\n' + vs.join('\n') + '\n]\n');
    escritos.push('comun/voces.datos.ts (' + vs.length + ' voces)');
  }
  // cada historia
  for (const h of fs.readdirSync(path.join(raiz, 'historias'))) {
    const dir = path.join(raiz, 'historias', h), f = path.join(dir, 'escenas.yarn'); if (!fs.existsSync(f)) continue;
    const ns = nodos(fs.readFileSync(f, 'utf8'), `historias/${h}/escenas.yarn`), ids = ns.map(n => n.cab.title);
    const rep = ids.find((x, i) => ids.indexOf(x) !== i); if (rep) throw new Error(`historias/${h}/escenas.yarn: dos escenas «${rep}»`);
    fs.writeFileSync(path.join(dir, 'escenas.ids.ts'), CABEZA(`historias/${h}/escenas.yarn`)
      + `import { escenasDe } from '../../comun/lenguaje'\n\nexport const { escena, dichas } = escenasDe('${h}', [\n${ids.map(x => `  '${x}',\n`).join('')}] as const)\n`);
    const es = ns.map(n => escena(n, h));
    const vf = path.join(dir, 'voces.yarn'), vs = fs.existsSync(vf) ? nodos(fs.readFileSync(vf, 'utf8'), `historias/${h}/voces.yarn`).map(voz) : [];
    const cuerpo = [...es, ...vs].join('\n');
    const locales = [[path.join(dir, 'historia.ts'), exportsDe(path.join(dir, 'historia.ts'))], [path.join(dir, 'escenas.ids.ts'), new Set(['escena', 'dichas'])]];
    fs.writeFileSync(path.join(dir, 'escenas.datos.ts'), CABEZA(`historias/${h}/escenas.yarn y voces.yarn`)
      + imports(cuerpo + ' defEscena y' + (vs.length ? ' voz' : ''), [...locales, ...modulosComunes], dir)
      + '\n\nexport const escenas = {\n' + es.join('\n') + '\n}\n\nexport const voces = [\n' + vs.join('\n') + '\n]\n');
    escritos.push(`historias/${h}: ${es.length} escenas, ${vs.length} voces`);
  }
  // las charlas: cada archivo, un ámbito (charlas/tejas_verdes.yarn: los de Tejas Verdes; sus nombres, los de sus vidas)
  const dc = path.join(raiz, 'charlas');
  if (fs.existsSync(dc)) for (const f of fs.readdirSync(dc).filter(f => f.endsWith('.yarn'))) {
    const a = f.replace(/\.yarn$/, ''), ns = nodos(fs.readFileSync(path.join(dc, f), 'utf8'), `charlas/${f}`), ids = ns.map(n => n.cab.title);
    const rep = ids.find((x, i) => ids.indexOf(x) !== i); if (rep) throw new Error(`charlas/${f}: dos charlas «${rep}»`);
    fs.writeFileSync(path.join(dc, a + '.ids.ts'), CABEZA(`charlas/${f}`) + `import { charlasDe } from '../comun/lenguaje'\n\nexport const { charla, dichas } = charlasDe('${a}', [\n${ids.map(x => `  '${x}',\n`).join('')}] as const)\n`);
    const cs = ns.map(charla), cuerpo = cs.join('\n'), vida = path.join(raiz, 'vidas', a + '.ts');
    const locales = [[path.join(dc, a + '.ids.ts'), new Set(['charla', 'dichas'])], ...(fs.existsSync(vida) ? [[vida, exportsDe(vida)]] : [])];
    fs.writeFileSync(path.join(dc, a + '.datos.ts'), CABEZA(`charlas/${f}`) + imports(cuerpo + ' defCharla y', [...locales, ...modulosComunes], dc)
      + '\n\nexport const charlas = {\n' + cs.join('\n') + '\n}\n');
    escritos.push(`charlas/${f}: ${cs.length} charlas`);
  }
  return escritos;
}
if (require.main === module) {
  try { for (const e of construir(path.resolve(process.argv[2] || 'docs/lenguaje'))) console.log('→ ' + e); }
  catch (e) { console.error('✘ ' + e.message); process.exit(1); }
}
module.exports = { construir };

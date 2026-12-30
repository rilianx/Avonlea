#!/usr/bin/env node
// LAS ACCIONES, AL DÍA: revisa solas las que cambiaron. Lo corre tools/mundo/vivo_datos.js —cada vez que cambia el lenguaje—; y, en
// GitHub, .github/workflows/revision.yml las revisa todas.
//   node tools/lenguaje/al_dia.js            todas en el mundo lógico (unos segundos); animadas (3D y 2D), las que cambiaron
//        --todas                            animadas, todas (un minuto o dos)
//        --logica                           sin animar
// Una acción cambió si cambió su definición o la de una de adentro, o si cambió cómo se dibuja (tools/cuerpo, tools/aerea). Lo que ya se
// miró y está bien queda anotado en trazas/acciones_al_dia.json; lo que falla no se anota: se vuelve a mirar hasta que se arregle.
const fs = require('fs'), path = require('path'), os = require('os'), { createHash } = require('crypto'), { spawn } = require('child_process');
const RAIZ = path.resolve(__dirname, '..', '..'), { datos } = require('./construir.js'), { acciones } = require('./revisar.js'), { Mundo } = require('../mundo/mundo.js');
const NOTA = path.join(RAIZ, 'trazas', 'acciones_al_dia.json'), av = process.argv.slice(2), hash = x => createHash('sha1').update(x).digest('hex').slice(0, 12);
const lee = f => fs.readFileSync(path.join(RAIZ, f), 'utf8');
// (con qué se dibuja)
const DIBUJO = ['tools/cuerpo/escena.html', 'tools/aerea/aerea.html', ...['tools/cuerpo', 'tools/aerea'].flatMap(d => fs.readdirSync(path.join(RAIZ, d)).filter(f => /\.js$/.test(f) && !/^(jugar|probar_|revisar_|hoja|fotos|diversiones|vivos|construir|nitidez|anime)/.test(f)).map(f => d + '/' + f))];
const deQue = (V, n, S = new Set()) => { if (S.has(n) || !V[n]) return S; S.add(n); for (const m of JSON.stringify(V[n]).matchAll(/"verbo":"([^"]+)"/g)) deQue(V, m[1], S); return S; };
(async () => {
  const D = datos(path.join(RAIZ, 'docs', 'lenguaje')), V = D.verbos, dibujo = hash(DIBUJO.map(lee).join('')), antes = fs.existsSync(NOTA) ? JSON.parse(fs.readFileSync(NOTA, 'utf8')) : { acciones: {} };
  const { R, no } = acciones(D, Mundo.geografia()), nombres = [...new Set([...R.map(r => r.n), ...no.map(x => x[0])])], huella = Object.fromEntries(nombres.map(n => [n, hash(dibujo + [...deQue(V, n)].sort().map(v => JSON.stringify(V[v])).join(''))]));
  const mal = new Set(no.map(x => x[0])); let err = no.length, avi = 0;
  for (const [n, t] of no) console.log(`❌ ${n}: sin probar, ${t}`);
  for (const r of R) for (const h of r.H) { if (h.nivel === 'error') { err++; mal.add(r.n); } else avi++; console.log(`${h.nivel === 'error' ? '❌' : '⚠️'} ${r.n}: ${h.dice}`); }
  console.log(`${nombres.length} acciones en el mundo lógico: ${err} errores, ${avi} avisos`);
  const mirar = av.includes('--logica') ? [] : nombres.filter(n => !mal.has(n) && (av.includes('--todas') || antes.acciones[n] !== huella[n]));
  let animo = true; try { require('playwright'); } catch { animo = false; if (mirar.length) console.log(`(sin Playwright: ${mirar.length} quedan sin mirar animadas)`); }
  const bien = Object.fromEntries(nombres.filter(n => !mal.has(n) && !mirar.includes(n) && antes.acciones[n] === huella[n]).map(n => [n, huella[n]]));
  if (mirar.length && animo) { const N = Math.min(4, os.cpus().length, Math.ceil(mirar.length / 3)); console.log(`Animadas, las que cambiaron (${mirar.length}), en 3D y en 2D…`);
    const S = await Promise.all(Array.from({ length: N }, (_, k) => new Promise(ok => { let t = ''; const p = spawn(process.execPath, [path.join(__dirname, '..', 'cuerpo', 'revisar_animacion.js'), '--acciones', ...mirar, '--parte', `${k + 1}/${N}`], { stdio: ['ignore', 'pipe', 'inherit'] }); p.stdout.on('data', x => t += x); p.on('close', c => ok({ t, c })); })));
    const falla = new Set(); let u = null, roto = false; for (const { t, c } of S) { if (c > 1 || c == null || !/### Las acciones, animadas/.test(t)) roto = true; for (const l of t.split('\n')) { const m = l.match(/^#### (.+)$/); if (m) u = m[1]; else if (/^- ❌/.test(l)) { falla.add(u.split('(')[0]); err++; console.log(`❌ ${u}: ${l.slice(4).trim()}`); } } }
    if (roto) { err++; console.log('❌ la revisión de la animación no terminó: no se anota nada de esta vez'); } else for (const n of mirar) if (!falla.has(n)) bien[n] = huella[n];
    if (!falla.size && !roto) console.log('Todo fluye.'); }
  if (!av.includes('--logica') && animo) fs.writeFileSync(NOTA, JSON.stringify({ nota: 'generado por tools/lenguaje/al_dia.js: las acciones ya revisadas, y cómo eran', acciones: Object.fromEntries(Object.entries(bien).sort()) }, null, 1) + '\n');
  process.exitCode = err ? 1 : 0; })();

// arma el kit del esqueleto (kit_esqueleto/): lo de fuente/, las copias al día de tools/cuerpo, el contrato, y el .zip
//   node tools/kit_esqueleto/armar.js
const fs = require('fs'), P = require('path'), { execFileSync } = require('child_process'), K = P.join(__dirname, 'kit_esqueleto'), F = P.join(__dirname, 'fuente'), C = P.join(__dirname, '../cuerpo');
fs.mkdirSync(K, { recursive: true });
for (const f of fs.readdirSync(F)) fs.copyFileSync(P.join(F, f), P.join(K, f));
for (const f of ['esqueleto.js', 'dibujo.js', 'movimientos.js']) fs.copyFileSync(P.join(C, f), P.join(K, f));
// (el contrato: lo que exportan hoy, y dónde queda cada articulación en unas poses de referencia)
const E = require(P.join(K, 'esqueleto.js')), D = require(P.join(K, 'dibujo.js')), A = require(P.join(K, 'personajes.js')), tipos = X => Object.fromEntries(Object.entries(X).map(([k, v]) => [k, typeof v])), r2 = v => v.map(x => typeof x === 'number' ? +x.toFixed(2) : r2(x));
const referencia = {}; for (const [q, av] of Object.entries(A)) for (const k of [...Object.keys(E.POSTURAS), 'caminar', 'correr']) { const r = E.armar(av, E.POSTURAS[k] || E.andar(av, .2, k), { dir: 4 }); referencia[q + '|' + k] = Object.fromEntries(['mano', 'codo', 'rodilla', 'tobillo', 'cabeza'].map(j => [j, r2(r[j])])); }
fs.writeFileSync(P.join(K, 'contrato.json'), JSON.stringify({ Esqueleto: tipos(E), Dibujo: tipos(D), POSTURAS: Object.keys(E.POSTURAS), TRANSICIONES: Object.keys(E.TRANSICIONES), TIPOS: Object.keys(E.TIPOS), referencia }));
execFileSync(process.execPath, ['revisar.js'], { cwd: K, stdio: 'inherit' });
fs.rmSync(P.join(__dirname, 'kit_esqueleto.zip'), { force: true }); execFileSync('zip', ['-qr', 'kit_esqueleto.zip', 'kit_esqueleto'], { cwd: __dirname });
console.log('→ tools/kit_esqueleto/kit_esqueleto.zip · ' + fs.readdirSync(K).join(' '));

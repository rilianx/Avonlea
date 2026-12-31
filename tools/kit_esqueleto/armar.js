// arma el kit del esqueleto (kit_esqueleto/): lo de fuente/, más las copias al día de tools/cuerpo, y el .zip
//   node tools/kit_esqueleto/armar.js
const fs = require('fs'), P = require('path'), { execFileSync } = require('child_process'), K = P.join(__dirname, 'kit_esqueleto'), F = P.join(__dirname, 'fuente'), C = P.join(__dirname, '../cuerpo');
fs.mkdirSync(K, { recursive: true });
for (const f of fs.readdirSync(F)) fs.copyFileSync(P.join(F, f), P.join(K, f));
for (const f of ['esqueleto.js', 'dibujo.js', 'movimientos.js']) fs.copyFileSync(P.join(C, f), P.join(K, f));
execFileSync('zip', ['-qrFS', 'kit_esqueleto.zip', 'kit_esqueleto'], { cwd: __dirname });
console.log('→ tools/kit_esqueleto/kit_esqueleto · ' + fs.readdirSync(K).join(' '));

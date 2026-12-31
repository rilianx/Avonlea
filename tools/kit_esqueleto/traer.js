// trae de vuelta un esqueleto mejorado en otra sesión:  node tools/kit_esqueleto/traer.js <carpeta o .zip> [--igual]
//   lo revisa con el revisor y el contrato de acá —no con los que vengan—; si algo falla no copia nada. --igual: aunque el juego haya cambiado esos archivos desde que se armó el kit
const fs = require('fs'), P = require('path'), os = require('os'), { execFileSync, spawnSync } = require('child_process'), K = P.join(__dirname, 'kit_esqueleto'), C = P.join(__dirname, '../cuerpo'), QUE = ['esqueleto.js', 'dibujo.js'];
let de = process.argv[2]; if (!de) { console.log('falta la carpeta o el .zip'); process.exit(1); }
const T = fs.mkdtempSync(P.join(os.tmpdir(), 'esqueleto-')), fin = (t, n) => { console.log(t); fs.rmSync(T, { recursive: true, force: true }); process.exit(n); };
if (/\.zip$/i.test(de)) { const z = P.join(T, 'zip'); execFileSync('unzip', ['-q', de, '-d', z]); de = z; }
const busca = d => fs.existsSync(P.join(d, 'esqueleto.js')) ? d : fs.readdirSync(d, { withFileTypes: true }).filter(x => x.isDirectory() && x.name !== 'node_modules').map(x => busca(P.join(d, x.name))).find(Boolean); de = busca(de); if (!de) fin('ahí no hay un esqueleto.js', 1);
const lee = (d, f) => fs.readFileSync(P.join(d, f), 'utf8');
const movidos = QUE.filter(f => lee(C, f) !== lee(K, f)); if (movidos.length && !process.argv.includes('--igual')) fin(`el juego cambió ${movidos.join(' y ')} desde que se armó el kit: hay que juntar los dos cambios a mano (o --igual, para pisar)`, 1);
const R = P.join(T, 'prueba'); fs.cpSync(K, R, { recursive: true }); for (const f of QUE) fs.copyFileSync(P.join(de, f), P.join(R, f));
if (spawnSync(process.execPath, ['revisar.js'], { cwd: R, stdio: 'inherit' }).status) fin('no se copió nada', 1);
const van = QUE.filter(f => lee(de, f) !== lee(C, f)); for (const f of van) fs.copyFileSync(P.join(de, f), P.join(C, f));
fin(van.length ? `→ tools/cuerpo: ${van.join(' ')} · falta mirar el juego, y rehacer el kit (armar.js)` : 'es igual al que ya está', 0);

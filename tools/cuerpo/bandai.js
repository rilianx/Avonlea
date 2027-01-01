// Caminar y correr con estilo, del Bandai Namco Research Motion Dataset (dataset 1, y la carrera normal del 2; CC BY-NC 4.0: uso no comercial,
// citando la fuente — https://github.com/BandaiNamcoResearchInc/Bandai-Namco-Research-Motiondataset).
// Para cada estilo (infantil, femenino, cansado, viejo…) se toma la caminata, la carrera y la carrera a toda velocidad
// (dash): se lee el BVH, se calcula dónde queda cada hueso en cada cuadro, se busca un ciclo de paso limpio —de un
// apoyo del pie izquierdo adelante al siguiente, donde la velocidad ya es pareja— y se pasa al esqueleto común con el
// mismo ajuste que cc0.js (la dirección de cada hueso → los ángulos que más se le parecen). Se guarda también lo que
// avanza en un ciclo y la altura de la cadera, en largos de pierna, para que los pies no patinen en ningún avatar.
// Escribe tools/cuerpo/estilos_bn.js.   (node tools/cuerpo/bandai.js)
// Con «acciones»: escribe tools/cuerpo/acciones_bn.js —ver más abajo—.   (node tools/cuerpo/bandai.js acciones)
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const { aPose } = require('./cc0.js'), PIE = 40;   // (PIE: en estas capturas, el tobillo queda 40° más arriba que los dedos con el pie plano)
const REPO = 'https://github.com/BandaiNamcoResearchInc/Bandai-Namco-Research-Motiondataset.git', DATA = 'dataset/Bandai-Namco-Research-Motiondataset-1/data/';
const ESTILOS = ['normal', 'happy', 'sad', 'angry', 'proud', 'not-confident', 'masculinity', 'feminine', 'childish', 'old', 'tired', 'active', 'musical', 'giant', 'chimpira'];
const NOMBRE = { normal: 'normal', happy: 'alegre', sad: 'triste', angry: 'enojada', proud: 'orgullosa', 'not-confident': 'insegura', masculinity: 'masculina', feminine: 'femenina',
  childish: 'infantil', old: 'vieja', tired: 'cansada', active: 'enérgica', musical: 'musical (bailando)', giant: 'gigante (pesada)', chimpira: 'matona (chimpira)' };
const MODOS = { walk: 'caminar', run: 'correr', dash: 'dash' };
const N = 24;
// (la carrera normal del dataset 1 es muy corta —menos de un ciclo—: se toma la del dataset 2, misma captura y esqueleto)
const DATA2 = 'dataset/Bandai-Namco-Research-Motiondataset-2/data/', OTRO = { 'run|normal': DATA2 + 'dataset-2_run_normal_001.bvh' };   // (cuadros por ciclo)
function bajar(){
  const dir = path.join(os.tmpdir(), 'bandai-namco-motion');
  if (!fs.existsSync(path.join(dir, '.git'))) execFileSync('git', ['clone', '-q', '--depth', '1', '--filter=blob:none', '--sparse', REPO, dir]);
  execFileSync('git', ['-C', dir, 'sparse-checkout', 'set', '--no-cone', ...Object.keys(MODOS).flatMap(m => ESTILOS.map(e => '/' + DATA + `dataset-1_${m}_${e}_001.bvh`)), ...Object.values(OTRO).map(f => '/' + f),
    ...Object.keys(ACCIONES).flatMap(a => (SOLO_NORMAL.has(a) ? ['normal'] : ESTILOS_ACC).map(e => '/' + archivoAccion(a, e)))]);
  return dir;
}
// ---- el BVH: la jerarquía, los canales y los cuadros; la cinemática directa
const R3 = { X: a => [1, 0, 0, 0, Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a)], Y: a => [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)], Z: a => [Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0, 1] };
const mm = (A, B) => { const C = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) C.push(A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j]); return C; };
const mv = (A, v) => [A[0] * v[0] + A[1] * v[1] + A[2] * v[2], A[3] * v[0] + A[4] * v[1] + A[5] * v[2], A[6] * v[0] + A[7] * v[1] + A[8] * v[2]];
function leerBVH(txt){
  const tk = txt.split(/\s+/).filter(Boolean); let i = 0; const J = [], pila = [];
  while (tk[i] !== 'MOTION') { const t = tk[i++];
    if (t === 'ROOT' || t === 'JOINT') { J.push({ nombre: tk[i++], padre: pila.length ? pila[pila.length - 1] : -1, off: null, ch: [] }); }
    else if (t === 'End') { i++; J.push({ nombre: J[pila[pila.length - 1]].nombre + '_end', padre: pila[pila.length - 1], off: null, ch: [], fin: true }); }
    else if (t === '{') pila.push(J.length - 1); else if (t === '}') pila.pop();
    else if (t === 'OFFSET') { J[J.length - 1].off = [+tk[i], +tk[i + 1], +tk[i + 2]]; i += 3; }
    else if (t === 'CHANNELS') { const n = +tk[i++]; J[J.length - 1].ch = tk.slice(i, i + n); i += n; } }
  i++; const nf = +tk[i + 1]; i += 2; const dt = +tk[i + 2]; i += 3;
  const nc = J.reduce((s, j) => s + j.ch.length, 0), cuadros = [];
  for (let f = 0; f < nf; f++) { cuadros.push(tk.slice(i, i + nc).map(Number)); i += nc; }
  return { J, cuadros, dt };
}
function fk({ J }, fila){
  const W = []; let k = 0;
  for (const j of J) { let t = j.off.slice(), R = [1, 0, 0, 0, 1, 0, 0, 0, 1];
    for (const c of j.ch) { const v = fila[k++]; if (c.endsWith('position')) t['XYZ'.indexOf(c[0])] = v; else R = mm(R, R3[c[0]](v * Math.PI / 180)); }
    if (j.padre < 0) W.push({ p: t, R }); else { const P = W[j.padre], q = mv(P.R, t); W.push({ p: [P.p[0] + q[0], P.p[1] + q[1], P.p[2] + q[2]], R: mm(P.R, R) }); } }
  return Object.fromEntries(J.map((j, n) => [j.nombre, W[n]]));
}
const MAPA = { Hips: 'Hips', Neck: 'Neck', Head: 'Head', 'UpperArm.L': 'UpperArm_L', 'LowerArm.L': 'LowerArm_L', 'Palm2.L': 'Hand_L', 'UpperArm.R': 'UpperArm_R', 'LowerArm.R': 'LowerArm_R', 'Palm2.R': 'Hand_R',
  'UpperLeg.L': 'UpperLeg_L', 'LowerLeg.L': 'LowerLeg_L', 'LowerLeg.L_end': 'Foot_L', 'Foot.L_end': 'Toes_L', 'UpperLeg.R': 'UpperLeg_R', 'LowerLeg.R': 'LowerLeg_R', 'LowerLeg.R_end': 'Foot_R', 'Foot.R_end': 'Toes_R' };
const res = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], lerp = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };
function convertir(archivo){
  const B = leerBVH(fs.readFileSync(archivo, 'utf8')), F = B.cuadros.map(c => fk(B, c));
  // (hacia dónde mira la cabeza: el eje del hueso de la cabeza que, al comienzo, mejor apunta adelante del cuerpo)
  const adelanteDe = w => norm(cruz([0, 1, 0], res(w.UpperLeg_R.p, w.UpperLeg_L.p)));
  const ejes = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], f0 = F[0], fw0 = adelanteDe(f0);
  const eje = ejes.reduce((m, e) => dot(mv(f0.Head.R, e), fw0) > dot(mv(f0.Head.R, m), fw0) ? e : m);
  // (la velocidad de la cadera, en el suelo; y la señal del paso: cuánto va el pie izquierdo delante del derecho)
  const hz = F.map(w => [w.Hips.p[0], w.Hips.p[2]]), n = F.length, v = hz.map((p, i) => { const a = hz[Math.max(0, i - 3)], b = hz[Math.min(n - 1, i + 3)]; return Math.hypot(b[0] - a[0], b[1] - a[1]) / ((Math.min(n - 1, i + 3) - Math.max(0, i - 3)) * B.dt); });
  const vmax = Math.max(...v), dir = norm([hz[n - 1][0] - hz[0][0], 0, hz[n - 1][1] - hz[0][1]]);
  const s = F.map(w => dot(res(w.Foot_L.p, w.Foot_R.p), dir));
  const picos = []; for (let i = 2; i < n - 2; i++) if (s[i] > s[i - 1] && s[i] >= s[i + 1] && s[i] > s[i - 2] && s[i] >= s[i + 2] && s[i] > 0) picos.push(i);
  let mejor = null;
  for (let k = 0; k < picos.length - 1; k++) { const a = picos[k], b = picos[k + 1]; let vm = Infinity; for (let i = a; i <= b; i++) vm = Math.min(vm, v[i]);
    const nota = vm / vmax - Math.abs((a + b) / 2 / n - .55) * .3; if (b - a >= 8 && (!mejor || nota > mejor.nota)) mejor = { a, b, nota }; }
  if (!mejor) throw new Error('sin ciclo: ' + archivo);
  // (el pico, con medio cuadro de precisión: la parábola por los tres de alrededor)
  const fino = i => { const d = s[i - 1] - 2 * s[i] + s[i + 1]; return i + (d ? .5 * (s[i - 1] - s[i + 1]) / d : 0); };
  const ta = fino(mejor.a), tb = fino(mejor.b), en = t => { const i = Math.min(n - 2, Math.floor(t)), u = t - i, A = F[i], C = F[i + 1];
    return Object.fromEntries(Object.keys(A).map(k => [k, { p: lerp(A[k].p, C[k].p, u), R: u < .5 ? A[k].R : C[k].R }])); };
  const pierna = w => Math.hypot(...res(w.UpperLeg_L.p, w.LowerLeg_L.p)) + Math.hypot(...res(w.LowerLeg_L.p, w.Foot_L.p));
  const L = pierna(F[mejor.a]), cic = Array.from({ length: N }, (_, k) => en(ta + (tb - ta) * k / N));
  const suelo = Math.min(...cic.flatMap(w => [w.Foot_L.p[1], w.Foot_R.p[1]]));   // (el tobillo apoyado, lo más bajo del ciclo)
  const reposo = { bajo: Math.min(...cic.flatMap(w => [w.Foot_L.p[1], w.Foot_R.p[1], w.Toes_L.p[1], w.Toes_R.p[1]])), pierna: L };
  const cuadros = cic.map(w => { const f = Object.fromEntries(Object.entries(MAPA).map(([k, h]) => [k, w[h].p])); f.mira = mv(w.Head.R, eje);
    const p = aPose(f, { bajo: Infinity, pierna: L, pie: PIE }); delete p.subirL; p.alto = Math.round((w.Hips.p[1] - suelo) / L * 1000) / 1000; return p; });
  // (al ir derecho, la cabeza y el tronco miran adelante en promedio: lo que sobre es del calibrado, se quita)
  for (const j of [['cabeza', 0], ['girar']]) { const g = q => j[1] != null ? q[j[0]][j[1]] : q[j[0]], med = cuadros.reduce((t, q) => t + g(q), 0) / cuadros.length;
    for (const q of cuadros) { const v = Math.round((g(q) - med) * 10) / 10; if (j[1] != null) q[j[0]][j[1]] = v; else q[j[0]] = v; } }
  // (la cabeza de la captura tiembla —el verificador de bruscos lo marcaba—: se suaviza en el ciclo, que da la vuelta, con
  // dos pasadas de 1-2-1)
  for (let pasada = 0; pasada < 2; pasada++) { const c0 = cuadros.map(q => q.cabeza.slice()), n = c0.length;
    cuadros.forEach((q, i) => { q.cabeza = [0, 1].map(k => Math.round((c0[(i + n - 1) % n][k] + 2 * c0[i][k] + c0[(i + 1) % n][k]) / 4 * 10) / 10); }); }
  const p0 = cic[0].Hips.p, pf = en(tb).Hips.p, avanza = Math.hypot(pf[0] - p0[0], pf[2] - p0[2]) / L;
  return { T: +((tb - ta) * B.dt).toFixed(3), avanza: +avanza.toFixed(3), cuadros };
}
// ---- las acciones (no el andar): una reverencia, despedirse, indicar el camino, llamar, responder; y del dataset
// 2, saludar con la mano y levantar los brazos (¡hurra!). Cada una entera, a 15 cuadros por segundo, sin lo quieto del
// comienzo y del final; en el lugar (sin lo que se corre la cadera) y vuelta hacia adelante (cada cuadro, respecto a la
// cadera). Por estilo: los que usan los avatares (MANERA en esqueleto.js), y el normal.
const ACCIONES = { bow: 'reverencia', bye: 'despedirse', byebye: 'adiós con las dos manos', guide: 'indicar el camino', call: 'llamar', respond: 'responder',
  'wave-right-hand': 'saludar con la mano', 'raise-up-both-hands': '¡hurra!' };
const DE2 = new Set(['wave-right-hand', 'raise-up-both-hands']), SOLO_NORMAL = new Set(['call', 'respond']);   // (el baile: gira tanto que no queda bien)
const ESTILOS_ACC = ['normal', 'childish', 'happy', 'proud', 'old', 'not-confident', 'active', 'feminine', 'tired'];
// (los estilos del dataset 2 tienen otros nombres: el más parecido)
const EN_2 = { normal: 'normal', childish: 'youthful', happy: 'youthful', proud: 'masculine', old: 'elderly', 'not-confident': 'elderly', active: 'active', feminine: 'feminine', tired: 'exhausted' };
const archivoAccion = (a, e) => DE2.has(a) ? DATA2 + `dataset-2_${a}_${EN_2[e]}_001.bvh` : DATA + `dataset-1_${a}_${e}_001.bvh`;
function convertirAccion(archivo, max = 7){
  const B = leerBVH(fs.readFileSync(archivo, 'utf8')), F = B.cuadros.map(c => fk(B, c)), n = F.length;
  const adelanteDe = w => norm(cruz([0, 1, 0], res(w.UpperLeg_R.p, w.UpperLeg_L.p)));
  const ejes = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], f0 = F[0], fw0 = adelanteDe(f0);
  const eje = ejes.reduce((m, e) => dot(mv(f0.Head.R, e), fw0) > dot(mv(f0.Head.R, m), fw0) ? e : m);
  // (cuánto se mueve el cuerpo en cada cuadro, respecto a la cadera: para cortar lo quieto del comienzo y del final)
  const rel = w => Object.values(MAPA).flatMap(h => res(w[h].p, w.Hips.p)), R0 = F.map(rel), mov = R0.map((r, i) => i ? Math.hypot(...r.map((x, k) => x - R0[i - 1][k])) : 0);
  const umbral = Math.max(...mov) * .12; let a = mov.findIndex(x => x > umbral), b = n - 1 - [...mov].reverse().findIndex(x => x > umbral);
  const margen = Math.round(.3 / B.dt); a = Math.max(0, a - margen); b = Math.min(n - 1, b + margen, a + Math.round(max / B.dt));   // (y no más de max segundos)
  const L = Math.hypot(...res(f0.UpperLeg_L.p, f0.LowerLeg_L.p)) + Math.hypot(...res(f0.LowerLeg_L.p, f0.Foot_L.p));
  const bajo = Math.min(...F.slice(a, b + 1).flatMap(w => [w.Foot_L.p[1], w.Foot_R.p[1], w.Toes_L.p[1], w.Toes_R.p[1]]));
  const paso = Math.max(1, Math.round(1 / 15 / B.dt)), cuadros = [];
  for (let i = a; i <= b; i += paso) { const w = F[i], f = Object.fromEntries(Object.entries(MAPA).map(([k, h]) => [k, w[h].p])); f.mira = mv(w.Head.R, eje);
    cuadros.push(aPose(f, { bajo, pierna: L, pie: PIE })); }
  // (vuelta hacia adelante: el giro del tronco y de la cabeza del primer cuadro —de pie, quieta— es del calibrado)
  const g0 = cuadros[0].girar, c0 = cuadros[0].cabeza[0];
  for (const q of cuadros) { q.girar = Math.round((q.girar - g0) * 10) / 10; q.cabeza = [Math.max(-35, Math.min(35, q.cabeza[0] - c0)), Math.max(-25, Math.min(35, q.cabeza[1]))]; }   // (la cabeza, sin pasarse: es grande, y se nota)
  const ent = v => Array.isArray(v) ? v.map(ent) : typeof v === 'number' ? Math.round(v) : v;   // (en grados enteros: basta, y pesa la mitad)
  return { fps: 15, cuadros: cuadros.map(q => Object.fromEntries(Object.entries(q).map(([k, v]) => [k, k === 'subirL' ? v : ent(v)]))) };
}
function acciones(dir){
  const out = {};
  for (const [a, nombre] of Object.entries(ACCIONES)) for (const e of SOLO_NORMAL.has(a) ? ['normal'] : DE2.has(a) ? ESTILOS_ACC.filter(e => !['happy', 'not-confident'].includes(e)) : ESTILOS_ACC) {   // (en el 2, esos dos serían repetidos)
    const arch = path.join(dir, archivoAccion(a, e)); if (!fs.existsSync(arch)) { console.log('falta', arch); continue; }
    try { const c = convertirAccion(arch, 7); out[nombre + '|' + e] = { ...c, fuente: 'bandai', estilo: NOMBRE[e] }; console.log(nombre.padEnd(26), e.padEnd(14), (c.cuadros.length / 15).toFixed(1) + ' s'); }
    catch (x) { console.log('✘', a, e, x.message); } }
  const txt = `// generado por tools/cuerpo/bandai.js: acciones (reverencia, despedirse, indicar el camino, llamar, responder, bailar,
// saludar con la mano, ¡hurra!) en varios estilos, del Bandai Namco Research Motion Dataset (datasets 1 y 2),
// © BANDAI NAMCO Research Inc., CC BY-NC 4.0 (uso no comercial): https://github.com/BandaiNamcoResearchInc/Bandai-Namco-Research-Motiondataset
// — pasadas a ángulos del esqueleto común, a 15 cuadros por segundo. Clave: «acción|estilo». No editar a mano.
(function (raiz, M) { if (typeof module === 'object' && module.exports) module.exports = M; else raiz.AccionesBN = M; })(this, ${JSON.stringify(out)});
`;
  fs.writeFileSync(path.join(__dirname, 'acciones_bn.js'), txt); console.log(Object.keys(out).length, 'acciones;', (txt.length / 1024).toFixed(0), 'KB');
}
if (require.main === module && process.argv[2] === 'acciones') acciones(bajar());
else if (require.main === module) {
  const dir = bajar(), out = {};
  for (const [m, modo] of Object.entries(MODOS)) for (const e of ESTILOS) {
    const arch = path.join(dir, OTRO[m + '|' + e] || DATA + `dataset-1_${m}_${e}_001.bvh`); if (!fs.existsSync(arch)) { console.log('falta', arch); continue; }
    try { const c = convertir(arch); out[modo + '|' + e] = { nombre: NOMBRE[e], ...c }; console.log(modo.padEnd(8), e.padEnd(14), 'T', c.T, 'avanza', c.avanza); }
    catch (x) { console.log('✘', modo, e, x.message); } }
  const txt = `// generado por tools/cuerpo/bandai.js: un ciclo de caminar, correr y correr a toda velocidad (dash) en cada estilo, del\n// Bandai Namco Research Motion Dataset (dataset 1), © BANDAI NAMCO Research Inc., CC BY-NC 4.0 (uso no comercial):\n// https://github.com/BandaiNamcoResearchInc/Bandai-Namco-Research-Motiondataset — pasado a ángulos del esqueleto común.\n// T: lo que dura el ciclo (s); avanza: lo que avanza en un ciclo y alto: la cadera, en largos de pierna. No editar a mano.\n(function (raiz, M) { if (typeof module === 'object' && module.exports) module.exports = M; else raiz.EstilosBN = M; })(this, ${JSON.stringify(out)});\n`;
  fs.writeFileSync(path.join(__dirname, 'estilos_bn.js'), txt); console.log(Object.keys(out).length, 'ciclos;', (txt.length / 1024).toFixed(0), 'KB');
}

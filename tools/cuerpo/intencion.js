/* ---------- LAS INTENCIONES DE CÁMARA ----------
   El guion no tiene por qué decir el plano: puede decir qué se quiere contar —#intencion:conversar:ana:diana,
   #intencion:reaccion:diana:fuerte— y la cámara decide cómo, según lo que esté pasando: quién habla y quién escucha, cuánto
   dura la línea, cuántas van, si camina, si está sentada, si tiene algo en la mano, si están juntas. Aquí está esa decisión,
   igual para la escena en 3D y en 2D; cada una pone después la cámara a su manera (escena.html, aerea/aerea.js).
   Los nombres, en docs/lenguaje/comun/lenguaje.ts (Intencion); qué quiere decir cada una, en docs/LENGUAJE.md, §9.3.

   Intencion.guion(pasos): de los pasos grabados, qué manda en cada momento: [{ s, p, c }] —un plano dicho, #cam:— o
     [{ s, p, int: { que, quienes, fuerza }, n, habla, dura }] —una intención—. Las que son de una conversación siguen en las
     líneas que vienen, sin repetirlas, hasta otra intención o un plano dicho.
   Intencion.planos(g, mundo): los planos de esa línea, [[desde qué segundo, plano, persona, otra, …], …]. mundo:
     { anda(q), manos(q), afuera(q), acostada(q), juntas(a, b) } (juntas: a la vista las dos, y cerca). */
(function (raiz, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else raiz.Intencion = f(); })(this, function () {
const SIGUE = new Set(['conversar', 'confidencia', 'tension', 'cuidar', 'acompanar']);   // (las que siguen en las líneas de después)
const FUERZA = new Set(['suave', 'fuerte']), MIN = 1.5;   // (MIN: lo menos que dura un plano, en segundos)
const lee = c => ({ que: c[0], quienes: c.slice(1).filter(x => !FUERZA.has(x)), fuerza: c.find(x => FUERZA.has(x)) || null });
function guion(pasos, dura = () => 3){
  const G = []; let va = null, n = 0;
  for (const p of pasos) { if (!p.dice) continue;
    if (p.camara) { va = null; G.push({ s: p.s, p, c: p.camara }); continue; }
    if (p.intencion) { const i = lee(p.intencion); n = va && va.que === i.que && va.quienes.slice().sort().join() === i.quienes.slice().sort().join() ? n + 1 : 0; va = i; }
    else if (va && SIGUE.has(va.que) && (p.q === 'narra' || va.quienes.includes(p.q))) n++; else { if (va && !SIGUE.has(va.que) && p.q !== 'narra') va = null; continue; }
    G.push({ s: p.s, p, int: va, n, habla: p.q, dura: dura(p) }); }
  return G; }
/* Cada intención, sus planos. A: de quién se trata (en una conversación, quien habla); B: la otra; f: 1 suave, 2 lo de siempre,
   3 fuerte; d: cuánto dura la línea; n: cuántas líneas van con esta intención */
const HACE = {
  // dónde estamos: la pieza entera; si la línea es larga, después ella
  situar: ({ A, d }) => [[0, 'general', A], ...(d > 5 ? [[3, 'entero', A, 'tres_cuartos']] : [])],
  // quién es: de pies a cabeza, y después la cara
  presentar: ({ A, d, f }) => [[0, 'entero', A, 'frente'], ...(d > 3.2 || f > 2 ? [[1.9, f > 2 ? 'primer_plano' : 'medio', A, 'tres_cuartos']] : [])],
  // lo que hace: con sitio para moverse; si trabaja con las manos, también las manos
  accion: ({ A, d, m }) => m.anda(A) ? [[0, 'entero', A]] : [[0, m.manos(A) ? 'medio' : 'entero', A, 'tres_cuartos'], ...(m.manos(A) && d > 3.5 ? [[1.8, 'detalle', A]] : [])],
  // una cosa: las manos que la tienen y, después, la cara de quien la mira
  mostrar: ({ A, d, m }) => m.anda(A) ? [[0, 'entero', A]] : [[0, 'detalle', A], ...(d > 3 ? [[Math.max(MIN, d * .5), 'primer_plano', A, 'tres_cuartos']] : [])],
  // se hablan: las dos juntas al empezar —y cada tanto, para no perderse—, después una y otra por sobre el hombro, y cada vez
  // más cerca; en una línea larga, un momento, la cara de quien escucha
  conversar: ({ A, B, d, n, f, m, narra }) => {
    if (!B) return [[0, n || f > 2 ? 'primer_plano' : 'medio', A, 'tres_cuartos']];
    if (f < 2 || narra || m.anda(A) || m.anda(B)) return [[0, 'dos', A, B]];   // (suave: las dos, todo el rato, sin ir de una a otra)
    const cerca = n + (f - 2) * 3, suyo = cerca >= 3 ? 'primer_plano' : cerca >= 1 ? 'hombro' : 'medio', L = n % 6 === 0 && f < 3 ? [[0, 'dos', A, B], ...(d > 3.4 ? [[1.7, suyo, A, B]] : [])] : [[0, suyo, A, B]];
    if (d > 5) { const oye = Math.max(L[L.length - 1][0] + MIN, d * .56); L.push([oye, 'primer_plano', B, A]); if (d - oye > 3.4) L.push([oye + 1.7, suyo, A, B]); }
    return L; },
  // algo que se dice bajito: las caras, desde el principio
  confidencia: ({ A, B, d, f }) => [[0, f > 2 ? 'primerisimo' : 'primer_plano', A, B], ...(B && d > 4 ? [[d * .6, 'primer_plano', B, A]] : [])],
  // lo que le hizo lo que oyó o vio
  reaccion: ({ A, B, d, f }) => f > 2 && d > 2.6 ? [[0, 'primer_plano', A, B], [1.3, 'primerisimo', A, B]] : [[0, f > 2 ? 'primerisimo' : f < 2 ? 'medio' : 'primer_plano', A, B]],
  // lo que siente: la cara, y más cerca; con sitio antes, si recién se la ve
  emocion: ({ A, B, d, f }) => [[0, f < 2 ? 'medio' : 'primer_plano', A, B, 'frente'], ...(f > 2 && d > 2.8 ? [[Math.max(MIN, d * .45), 'primerisimo', A, B, 'frente']] : [])],
  // se ponen difíciles: cara contra cara, sin las dos juntas
  tension: ({ A, B, d, n, f }) => [[0, n > 1 || f > 2 ? 'primerisimo' : 'primer_plano', A, B], ...(B && d > 3.4 ? [[Math.max(MIN, d * .6), 'primer_plano', B, A]] : [])],
  // se siente mal: los ojos, que se le van; y la pieza, que le da vueltas (el gran angular); suave, solo la cara
  malestar: ({ A, B, d, f }) => f < 2 ? [[0, 'primer_plano', A, B]] : [[0, 'primerisimo', A, B], ...(d > 3 ? [[1.6, 'angular', A, B]] : [])],
  // una se ocupa de la otra: quien cuida, la cara; a quien cuidan, también; y las dos, para que se vea que están juntas
  cuidar: ({ A, B, d, n, f, m, narra }) => {
    if (!B) return [[0, 'primer_plano', A]]; if (f < 2 || narra || m.anda(A)) return [[0, 'dos', A, B]];
    const L = [[0, n % 5 === 0 && f < 3 ? 'dos' : 'primer_plano', A, B]]; if (d > 3.6) L.push([Math.max(1.8, d * .6), f > 2 ? 'primerisimo' : 'primer_plano', L[0][1] === 'dos' || f > 2 ? A : B, L[0][1] === 'dos' || f > 2 ? B : A]); return L; },
  // van juntas, caminando: las dos, con sitio por delante
  acompanar: ({ A, B }) => B ? [[0, 'dos', A, B]] : [[0, 'entero', A]],
  // ve algo: ella de espaldas, con lo que ve delante; y la cara que pone
  descubrir: ({ A, d, f }) => [[0, d > 2.4 ? 'entero' : f > 2 ? 'primerisimo' : 'primer_plano', A, d > 2.4 ? 'espalda' : 'tres_cuartos'], ...(d > 2.4 ? [[1.5, f > 2 ? 'primerisimo' : 'primer_plano', A, 'tres_cuartos']] : [])],
  // se queda sola: la cara, y después chiquita en lo que la rodea
  soledad: ({ A, d, m }) => [[0, 'primer_plano', A, 'frente'], ...(d > 2.6 ? [[Math.max(1.8, d * .6), m.afuera(A) ? 'entero' : 'general', A]] : [])],   // (afuera, el plano general es el campo entero: no se la vería)
  // una se va y la otra la mira irse: las dos, y la cara de la que se queda
  despedida: ({ A, B, d, f }) => [[0, 'dos', A, B], ...(B && d > 4 ? [[d * .62, f > 2 ? 'primerisimo' : 'primer_plano', B, 'tres_cuartos']] : [])],
};
function planos(g, mundo){
  const { que, quienes, fuerza } = g.int, narra = g.habla === 'narra' || !quienes.includes(g.habla), cara = SIGUE.has(que) && !narra;
  const A = cara ? g.habla : quienes[0], B = quienes.find(q => q !== A) || null, m = { anda: () => false, manos: () => false, afuera: () => false, juntas: () => true, acostada: () => false, ...mundo };
  const L = HACE[que]({ A, B: B && m.juntas(A, B) ? B : null, n: g.n, d: g.dura, f: fuerza === 'fuerte' ? 3 : fuerza === 'suave' ? 1 : 2, m, narra }).map(x => x.filter(y => y != null)).map(x => m.acostada(x[2]) ? [x[0], 'general', x[2]] : x);   // (acostada, de cerca y a su altura la cámara queda metida en la cama: la pieza, con ella)
  // (un plano que queda con menos de lo mínimo no se hace; y el mismo dos veces seguidas es uno solo)
  // (si quien habla hace algo con la cara —una acotación, [guiño]—, a esa altura de la línea la cámara está con él, no con quien escucha)
  const gestos = A === g.habla && g.p?.marcas ? g.p.marcas.filter(([, que]) => !/^(pausa|rapido|lento|normal|arrastra|susurra|grita|gesto|fin)$/.test(que)).map(([i]) => i / g.p.dice.length * (g.dura - .5)) : [];
  const seLoPierde = (x, k) => x[1] !== 'dos' && x[2] !== A && gestos.some(t => t > x[0] - 1.3 && t < (L[k + 1]?.[0] ?? Infinity));
  const R = []; for (const x of L.filter((x, k) => !seLoPierde(x, k))) { const a = R[R.length - 1]; if (a && (x[0] - a[0] < 1.2 || (a[1] === x[1] && a[2] === x[2]))) continue; if (R.length && g.dura - x[0] < .9) continue; R.push(x); }
  return R; }
// (se calló y se puso a caminar: un plano de cerca ya no sirve; se abre)
const CERCA = new Set(['primer_plano', 'primerisimo', 'angular', 'detalle', 'hombro']);
function abre(g, plano, t, mundo){ return CERCA.has(plano[1]) && t > g.dura + .6 && mundo.anda(plano[2]) ? [t, 'entero', plano[2]] : null; }
return { guion, planos, abre, SIGUE, QUE: Object.keys(HACE) }; });

/* ---------- CÓMO SE DICE UNA LÍNEA ----------
   Las acotaciones del guion, escritas entre corchetes dentro de lo que se dice, justo donde pasan:
     ana: ¿Quieres un poco? [guiño] Marilla dijo que podía.
     diana: [sonríe levemente] Bueno… [pausa larga] [levanta las cejas] ¿y eso qué es?
   No se ven en el globo: mueven la cara, los ojos, la cabeza, el cuerpo y la voz. Los nombres están en MARCAS, más abajo; también
   se entienden dichos de otra manera («dice sonriendo apenas», «baja la voz», «pausa de 2 segundos»): lee(). Si una no se
   entiende, tools/lenguaje/yarn.js para y lo dice. La lista, con lo que hace cada una: docs/LENGUAJE.md, §9.3.

   Aquí está lo que usan la escena en 3D, la de 2D y el juego, igual para todos. p: { dice, marcas: [[letra, cuál, cuánto], …] }; t:
   segundos desde que empezó a decirla; hay: lo que dura el globo.
     separa(texto) → { dice, marcas, malas }: la línea del guion, sin sus corchetes
     lee(texto) → [cuál, cuánto] | null             dura(p) → lo que se tarda en decirla
     cara(base, p, t, hay, paso) → la cara, para Dibujo.caraDe: la base, lo que le hacen las acotaciones, y la boca
     cabeza(p, t, hay) → [gira, agacha, ladea], para sumar       gesto(p, t, hay) → { que, desde } | null, el del cuerpo desde ahí
     va(p, t, hay) → la palabra que se está diciendo             renglones(…), pinta(…): el globo, con las palabras marcándose */
(function (raiz, f) { if (typeof module === 'object' && module.exports) module.exports = f(require('./esqueleto.js')); else raiz.Habla = f(raiz.Esqueleto); })(this, function (E) {
/* Cada acotación: tipo —«pausa»; «ritmo» y «voz», hasta otra o hasta el final; «cara», igual; «gestito», un momento, mientras se
   sigue hablando; «ruido», que se toma su tiempo—; dura, en segundos; cara: lo que le hace [qué, cuánto]; cabeza(u), de 0 a 1;
   boca, para los ruidos; es: con qué palabras se reconoce, si no viene con su nombre */
const A = [1, 1.1, 0, 1, 0], U = [.12, .36, 1, 0, 0], M = [0, .85, 0, 0, 0], ve = (u, ...k) => { for (let i = 1; i < k.length; i++) if (u <= k[i][0]) { const a = k[i - 1], b = k[i], x = (u - a[0]) / (b[0] - a[0] || 1), y = x * x * (3 - 2 * x); return a[1] + (b[1] - a[1]) * y; } return k[k.length - 1][1]; };
const queda = u => ve(u, [0, 0], [.2, 1], [.75, 1], [1, 0]), ja = (n, a = .8) => Array.from({ length: n }, (_, i) => [[[a * (1 - i * .07), 1.15, 0, 1, 0], .1], [[a * .35, 1.1, 0, 1, 0], .09]]).flat();
const mira = (que, es, giro) => ({ tipo: 'gestito', dura: 1.2, cara: [[que, 1]], cabeza: u => giro.map(x => x * queda(u)), es });
const cara = (es, n) => ({ tipo: 'cara', n, es });
const MARCAS = {
  // --- el tiempo
  pausa: { tipo: 'pausa', dura: .7, es: /^(hace )?(pausa|silencio|espera|calla|se calla|se detiene)/ },
  titubea: { tipo: 'pausa', dura: .8, cara: [['cejas', .5], ['mira_lado', .7]], boca: [[[.2, .8, 0, .3, 0], .16], [M, .22], [[.25, .9, 0, .3, 0], .2], [M, .2]], es: /titube|duda(ndo)?$|vacila/ },
  rapido: { tipo: 'ritmo', ritmo: 1.35, es: /rapid|apurad|de corrido|atropell/ },
  lento: { tipo: 'ritmo', ritmo: .7, es: /lent|despacio|pausad/ },
  normal: { tipo: 'ritmo', ritmo: 1, abre: 1, es: /(voz|ritmo|tono) normal/ },
  arrastra: { tipo: 'palabra', alarga: 2, es: /arrastra|alarga/ },   // (la palabra que viene)
  enfatiza: { tipo: 'palabra', alarga: 1.3, cara: [['cejas', .7]], dura: .6, cabeza: u => [0, 7 * Math.sin(Math.PI * u)], es: /enfati|recalca|subraya|marca la palabra/ },
  // --- la voz
  susurra: { tipo: 'voz', abre: .5, es: /susurr|en voz baja|baja la voz|bajito|murmur/ },
  grita: { tipo: 'voz', abre: 1.3, es: /grit|en voz alta|alza la voz|a todo pulmon|exclama/ },
  entre_dientes: { tipo: 'voz', abre: .35, cara_larga: [['ceño', .5], ['dientes', 1]], es: /entre dientes|mascull|refunfuñ/ },
  // --- los ojos
  guiño: { tipo: 'gestito', dura: .6, cara: [['guiño', 1]], cabeza: u => [0, 0, 5 * queda(u)], es: /guiñ/ },
  parpadea: { tipo: 'gestito', dura: .7, parpadeos: 2, cara: [['parpado', 1]], es: /parpade|pestañe/ },
  cierra_los_ojos: { tipo: 'gestito', dura: 1.3, cara: [['parpado', 1]], es: /(cierra|cerrando|con) los ojos cerrados|(cierra|cerrando) los ojos/ },
  entrecierra_los_ojos: { tipo: 'gestito', dura: 1.4, cara: [['parpado', .5], ['ceño', .3]], es: /(entrecierr|entrecerr|achic|entorn).*ojos/ },
  abre_los_ojos: { tipo: 'gestito', dura: 1.1, cara: [['ojazos', 1]], es: /(abre|abriendo).*ojos|ojos (muy )?abiertos|ojos como platos/ },
  ojos_en_blanco: { tipo: 'gestito', dura: 1.2, cara: [['ojos_blanco', 1], ['parpado', .2]], cabeza: u => [0, -6 * queda(u), 3 * queda(u)], es: /ojos en blanco|revolea los ojos|rueda los ojos/ },
  mira_arriba: mira('mira_arriba', /mira(ndo)? (hacia |para )?(arriba|al cielo|al techo)/, [0, -7, 0]),
  mira_abajo: mira('mira_abajo', /mira(ndo)? (hacia |para )?(abajo|al suelo|el suelo)|baja la (vista|mirada)/, [0, 9, 0]),
  mira_lado: mira('mira_lado', /mira(ndo)? (hacia |para |de )?(a un lado|al lado|al costado|reojo|a la derecha)|desvia la (vista|mirada)|aparta la (vista|mirada)/, [10, 0, 0]),
  mira_al_otro_lado: mira('mira_al_otro_lado', /mira(ndo)? .*(otro lado|izquierda)/, [-10, 0, 0]),
  // --- las cejas
  levanta_una_ceja: { tipo: 'gestito', dura: 1.2, cara: [['ceja', 1]], cabeza: u => [0, 0, 4 * queda(u)], es: /(levant|alz|arque|enarc|sub).* una ceja/ },
  levanta_las_cejas: { tipo: 'gestito', dura: 1, cara: [['cejas', 1]], es: /(levant|alz|arque|enarc|sub).* cejas?/ },
  frunce_el_ceño: { tipo: 'gestito', dura: 1.4, cara: [['ceño', 1]], es: /frunc|ceño/ },
  cejas_de_pena: { tipo: 'gestito', dura: 1.4, cara: [['pena', 1]], es: /cejas.*pena/ },
  // --- la boca
  se_muerde_el_labio: { tipo: 'ruido', dura: 1.5, cara: [['mordida', 1], ['pena', .6], ['mira_lado', .5]], cabeza: u => [0, 5 * queda(u), 4 * queda(u)], es: /muerd|mordiend/ },
  aprieta_los_labios: { tipo: 'ruido', dura: .6, cara: [['apretada', 1]], es: /apr(ie|e)t.*(labios|boca)/ },
  hace_un_puchero: { tipo: 'ruido', dura: .9, cara: [['puchero', 1], ['pena', .8]], es: /puchero/ },
  hace_una_mueca: { tipo: 'ruido', dura: .8, cara: [['mueca', 1], ['ceja', .6]], es: /mueca|tuerce la boca/ },
  saca_la_lengua: { tipo: 'ruido', dura: .8, cara: [['lengua', 1], ['cejas', .4]], es: /lengua/ },
  queda_con_la_boca_abierta: { tipo: 'ruido', dura: 1, boca: [[[.75, .7, .6, 0, 0], 1]], cara: [['ojazos', 1], ['cejas', .8]], es: /boca abierta|boquiabiert/ },
  tira_un_beso: { tipo: 'ruido', dura: .7, boca: [[U, .5], [[.3, .6, .6, 0, 0], .2]], cara: [['parpado', .9]], es: /beso/ },
  // --- los ruidos
  suspira: { tipo: 'ruido', dura: 1.1, boca: [[[.2, .8, .2, 0, 0], .4], [[.3, .55, .8, 0, 0], .45], [M, .25]], cara: [['parpado', .45], ['pena', .5]], cabeza: u => [0, ve(u, [0, 0], [.35, -7], [.8, 8], [1, 0]), 0], es: /suspir/ },
  se_rie: { tipo: 'ruido', dura: 1.1, boca: ja(5, .85), cara: [['feliz', 1]], cabeza: u => [0, -6 * queda(u) + 3 * Math.sin(u * 30) * queda(u), 4 * queda(u)], es: /carcajad|(^|con |se )(rie|riendo|risa)|^ri(e|endo)/ },
  risita: { tipo: 'ruido', dura: .7, boca: ja(3, .35), cara: [['sonriente', 1], ['parpado', .4]], cabeza: u => [0, 4 * queda(u), 3 * queda(u)], es: /risita|risilla|se sonrie para si/ },
  solloza: { tipo: 'ruido', dura: 1.1, boca: [[[.35, 1.1, 0, .6, 0], .2], [M, .12], [[.5, 1.1, 0, .6, 0], .25], [M, .15], [[.3, 1, 0, .5, 0], .2], [M, .18]], cara: [['llorando', 1]], cabeza: u => [0, 9 * queda(u) + 3 * Math.sin(u * 22) * queda(u), 0], es: /solloz|hipa/ },
  bosteza: { tipo: 'ruido', dura: 1.7, boca: [[[.3, .8, .4, 0, 0], .25], [[.9, .75, .6, 0, 0], .9], [[.4, .8, .4, 0, 0], .25], [M, .3]], cara: [['parpado', .95]], cabeza: u => [0, -10 * queda(u), 0], es: /bostez/ },
  tose: { tipo: 'ruido', dura: .9, boca: [[M, .12], [[.4, .7, .5, 0, 0], .16], [M, .16], [[.45, .7, .5, 0, 0], .18], [M, .28]], cara: [['parpado', .8]], cabeza: u => [0, 12 * Math.abs(Math.sin(u * Math.PI * 2)), 0], es: /^tos|tose|tosiendo/ },
  carraspea: { tipo: 'ruido', dura: .7, boca: [[M, .2], [[.15, .8, 0, 0, 0], .18], [M, .32]], cara: [['cejas', .4]], cabeza: u => [0, 7 * queda(u), 0], es: /carraspe|aclara la (voz|garganta)/ },
  traga_saliva: { tipo: 'ruido', dura: .7, cara: [['apretada', 1], ['ojazos', .5]], cabeza: u => [0, ve(u, [0, 0], [.4, -4], [.7, 6], [1, 0]), 0], es: /trag/ },
  resopla: { tipo: 'ruido', dura: .7, boca: [[M, .15], [U, .55]], cara: [['ceño', .6]], cabeza: u => [0, -5 * queda(u), 0], es: /resopl|bufa/ },
  respira_hondo: { tipo: 'ruido', dura: 1.5, boca: [[[.18, .7, .3, 0, 0], .7], [[.16, .5, .8, 0, 0], .6], [M, .2]], cara: [['parpado', .9]], cabeza: u => [0, ve(u, [0, 0], [.45, -9], [1, 0]), 0], es: /respir|toma aire/ },
  silba: { tipo: 'ruido', dura: 1, boca: [[U, 1]], cara: [['cejas', .6]], es: /silb/ },
  tararea: { tipo: 'ruido', dura: 1.4, cara: [['sonriente', 1], ['parpado', .6]], cabeza: u => [0, 0, 7 * Math.sin(u * Math.PI * 4)], es: /tarare/ },
  // --- la cabeza
  asiente: { tipo: 'gestito', dura: 1, cabeza: u => [0, ve(u, [0, 0], [.22, 14], [.45, -2], [.68, 11], [1, 0]), 0], es: /^asient|asiente|dice que si/ },
  niega: { tipo: 'gestito', dura: 1.1, cabeza: u => [ve(u, [0, 0], [.2, -17], [.45, 17], [.7, -11], [1, 0]), 2, 0], es: /^niega|negando|niega|dice que no|diciendo que no|sacude la cabeza/ },
  ladea_la_cabeza: { tipo: 'gestito', dura: 1.6, cabeza: u => [0, 0, 13 * queda(u)], es: /(ladea|inclina).*cabeza/ },
  agacha_la_cabeza: { tipo: 'gestito', dura: 1.6, cara: [['mira_abajo', .6]], cabeza: u => [0, 20 * queda(u), 0], es: /(agach|baj).*cabeza|cabizbaj/ },
  levanta_la_cabeza: { tipo: 'gestito', dura: 1.4, cabeza: u => [0, -12 * queda(u), 0], es: /(levant|alz).*(cabeza|menton|barbilla)/ },
  // --- la cara, hasta que cambie (o hasta [/])
  sonrie: cara(/sonri|sonris/, 'sonriente'), feliz: cara(/feliz|alegre|contenta?$|radiante/, 'feliz'), triste: cara(/trist|apenad|con pena/, 'triste'), llorando: cara(/llor/, 'llorando'),
  furiosa: cara(/furios|con (mucha )?(rabia|furia)|indignad|muy enojad/, 'furiosa'), molesta: cara(/molest|un poco enojad|fastidiad|irritad/, 'molesta'), enojada: cara(/enojad|enfad/, 'enojada'), sorprendida: cara(/sorpr|asombr/, 'sorprendida'), asustada: cara(/asustad|con miedo|aterr/, 'asustada'), pensativa: cara(/pensativ|pensando/, 'pensativa'),
  avergonzada: cara(/avergonz|con vergüenza|timid/, 'avergonzada'), preocupada: cara(/preocup/, 'preocupada'), mareada: cara(/maread/, 'mareada'), seria: cara(/^seri|con seriedad|muy seri/, 'seria'),
  picara: cara(/picar|travies|malicios/, 'picara'), emocionada: cara(/emocion|entusias|ilusion/, 'emocionada'), aburrida: cara(/aburrid|con desgano/, 'aburrida'), desconfiada: cara(/desconfi|sospech|recelos/, 'desconfiada'),
  dolorida: cara(/dolor|adolorid/, 'dolorida'), tierna: cara(/tiern|ternura|cariñ|dulce/, 'tierna'), decidida: cara(/decidid|determin|firme/, 'decidida'), confundida: cara(/confund|perplej|sin entender/, 'confundida'),
  asqueada: cara(/asc|asque/, 'asqueada'), soñadora: cara(/soñad|nostalg|ensoñ/, 'soñadora'), curiosa: cara(/curios|intrigad/, 'curiosa'), satisfecha: cara(/satisf|orgullos/, 'satisfecha'), neutra: cara(/neutra|(cara|expresion) normal/, 'neutra'),
  se_sonroja: { tipo: 'cara_mas', cara_larga: [['rubor', 1]], es: /sonroj|ruboriz|se pone roja/ },
  lagrimea: { tipo: 'cara_mas', cara_larga: [['lagrimas', 1], ['pena', .6]], es: /lagrim/ },
  fin: { tipo: 'fin', es: /^\/$/ },   // ([/]: la cara, la voz y el ritmo, como al principio)
  gesto: { tipo: 'cuerpo' },   // ([gesto:indicar]: el del cuerpo, desde esa palabra)
};
/* EL CUERPO ENTERO: los movimientos que se piden como salga —[se cruza de brazos], [da un salto]—: con qué palabras se reconoce cada
   uno → el gesto (Gestos.LINEA). Siguen hasta el próximo, hasta [/], o hasta que termina la línea */
const CUERPO = {
  encogerse_de_hombros: /encog.*hombros|alza los hombros/, cruzar_los_brazos: /cruz.*brazos/, en_jarras: /jarra|manos? en (la|las) (cintura|cadera)/, manos_al_corazon: /manos? (al|en el) corazon/, mano_al_pecho: /mano (al|en el|sobre el) pecho/,
  rascarse_la_nuca: /rasc.*nuca/, rascarse_la_cabeza: /rasc/, aplaudir: /aplau|palmas|palmotea/, pisar_fuerte: /pis(a|ando|ar|oton).*(fuerte|suelo)|pisoton|patalea|zapate|patada en el suelo/, dar_un_salto: /salto|salta|saltando|brinc/,
  mano_en_la_boca: /(se )?tap.*boca|manos? (a|en) la boca/, taparse_la_cara: /(tap|cubr|escond).*(cara|rostro|ojos)/, taparse_los_oidos: /(tap|cubr).*(oidos|orejas)/, secarse_las_lagrimas: /(sec|limpi|enjug).*(lagrima|ojos|cara)/, mano_en_la_frente: /mano (a|en) la frente/,
  llamar_con_la_mano: /(llama|hace señas|haciendo señas).*|ven aca/, saludar_con_la_mano: /salud|levanta la mano|hace (adios|hola)|adios con la mano|se despide|agita la mano/, negar_con_el_dedo: /(niega|que no|nieg).*dedo/, dedo_en_los_labios: /dedo.*(labios|boca)|pide silencio|hace callar/, senalar_arriba: /(señal|apunt|indic).*(arriba|cielo|techo|lo alto)/,
  levantar_un_dedo: /(levant|alz).*dedo/, indicar: /^(señal|apunt|indic)/, mano_en_la_barbilla: /mano.*(barbilla|menton)|toca.*(barbilla|menton)/, abrir_los_brazos: /abr(e|iendo) los brazos/, levantar_los_brazos: /(levant|alz).*(brazos|manos)|brazos (arriba|en alto)/,
  apretar_los_puños: /puños/, golpear_con_el_puño: /golpe|puñetazo/, temblar: /t(ie|e)mbl|tirit|escalofrio/, abrazarse: /se abraza|abrazandose|abrazad/, frotarse_las_manos: /(frot|restrieg).*manos/, acomodarse_el_pelo: /(acomod|arregl|toca|ech).*(pelo|trenza|cabello)/, alisarse_la_falda: /(alis|arregl|sacud).*(falda|delantal|vestido|ropa)/,
  manos_juntas: /(junta|junt).*manos|manos juntas|entrelaza/, suplicar: /suplic|ruega|implor/, estirarse: /estir|despereza/, agacharse: /se agach|se acuclill|agachandose|en cuclillas/, echarse_atras: /(ech|salt).*atras|retroced|sobresalt/, agarrarse_la_barriga: /(barriga|guata|estomago|panza)/,
  dar_una_vuelta: /(da|dando) una vuelta|gira sobre|dando vueltas/, dar_la_espalda: /(da|dando) la espalda|se da vuelta|media vuelta|se voltea/, reverencia: /reverencia/, inclinarse: /se inclina$|se inclina hacia adelante/, asomarse: /asom/, ofrecer_asiento: /ofrec.*asiento|invita a sentarse/, mirar_alla_izq: /mira.*alla.*izquierda/, mirar_alla: /mira.*(alla|lejos|hacia atras|por la ventana)/,
};
// (orden en que se prueban las maneras de decirlo: las caras y los ritmos, al final —«se ríe despacio» es una risa—)
const ORDEN = Object.keys(MARCAS).filter(k => MARCAS[k].es).sort((a, b) => peso(a) - peso(b)); function peso(k){ const t = MARCAS[k].tipo; return t === 'cara' ? 2 : t === 'ritmo' || t === 'voz' ? 1 : 0; }
const llano = s => s.toLowerCase().replace(/[áéíóú]/g, c => 'aeiou'['áéíóú'.indexOf(c)]).replace(/_/g, ' ').replace(/\s+/g, ' ').trim();
const NUMERO = { medio: .5, un: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5 };
function lee(texto){   // (lo que va entre corchetes → [cuál, cuánto]: 'leve', 'fuerte', segundos o nada; un gesto del cuerpo, ['gesto', cuál])
  let s = llano(texto); const g = /^gesto ?: ?([\wñ ]+)$/.exec(s); if (g) return ['gesto', g[1].trim().replace(/ /g, '_')];
  const [solo, arg] = s.split(/ ?: ?/), id = solo.replace(/ /g, '_'); const num = /(\d+(?:[.,]\d+)?)/.exec(s), dicho = /\b(medio|un|uno|dos|tres|cuatro|cinco) segundo/.exec(s);
  let n = num ? +num[1].replace(',', '.') : dicho ? NUMERO[dicho[1]] : /levemente|\bleve|apenas|un poco|un poquito|suave|liger|\bcorta|chiquit|breve|media sonrisa/.test(s) ? 'leve' : /mucho|fuerte|\bmuy\b|ampli|de oreja a oreja|\blarga|enorme|profund/.test(s) ? 'fuerte' : undefined; if (arg && n === undefined) return null;
  if (Object.hasOwn(MARCAS, id) && id !== 'gesto') return n === undefined ? [id] : [id, n];
  for (const k in CUERPO) if (llano(k).replace(/ /g, '_') === id || CUERPO[k].test(s)) return ['gesto', k];
  s = s.replace(/^(lo )?(?!dice que)(dice|diciendo|habla|hablando|contesta|responde|pregunta) /, '').replace(/^con (una |un |cara )?(de )?/, 'con ');
  const k = ORDEN.find(k => MARCAS[k].es.test(s) || MARCAS[k].es.test(s.replace(/^con /, ''))); return k ? n === undefined ? [k] : [k, n] : null; }
// (una línea como se escribe en el guion → lo que se lee, las acotaciones con su letra, y las que no se entienden)
function separa(texto){
  const marcas = [], malas = []; let dice = ''; for (const x of texto.split(/(\[[^\]]*\])/)) { if (!/^\[.*\]$/.test(x)) { dice += /(^|\s)$/.test(dice) ? x.replace(/^\s+/, '') : x; continue; } const a = lee(x.slice(1, -1)); if (a) marcas.push([dice.length, ...a]); else malas.push(x); }
  dice = dice.trimEnd(); return { dice, marcas: marcas.map(([i, ...a]) => [Math.min(i, dice.length), ...a]), malas }; }
const cuanto = a => a === 'leve' ? .55 : a === 'fuerte' ? 1.2 : 1, tiempo = (D, a) => typeof a === 'number' ? a : D.dura * (a === 'leve' ? .5 : a === 'fuerte' ? 1.9 : 1);

// (de las acotaciones, lo que le toca a la boca —Esqueleto.formas— y, con sus tiempos, lo que le toca a lo demás)
const HECHAS = new WeakMap();
function plan(p){
  let H = HECHAS.get(p); if (H) return H; const ms = p.marcas || [];
  const mandas = ms.map(([i, que, a]) => { const D = MARCAS[que], o = { i }; if (!D) return o; if (D.ritmo) o.ritmo = D.tipo === 'ritmo' && a === 'leve' ? (1 + D.ritmo) / 2 : D.ritmo; if (D.abre) o.abre = D.abre; if (D.alarga) o.alarga = D.alarga; if (D.tipo === 'fin') o.ritmo = o.abre = 1; if (que === 'gesto' && i >= p.dice.trimEnd().length) o.pausa = 1.5;   // (un movimiento al final de la línea: que alcance a verse)
   
    if (D.boca) { const k = typeof a === 'number' ? a / D.dura : a === 'fuerte' ? 1.3 : 1; o.boca = D.boca.map(([x, d]) => [x, d * k]); } else if (D.tipo === 'pausa' || D.tipo === 'ruido') o.pausa = tiempo(D, a); return o; });
  const F = E.formas(p.dice, mandas.length ? mandas : null), V = ms.map(([i, que, a], j) => { const D = MARCAS[que] || {}, [t0, t1] = F.T[j] || [0, 0]; return { que, a, D, k: cuanto(a), t0, t1: t1 > t0 + .05 ? t1 : t0 + (D.dura || 0) }; });
  H = { F, V, mandas: mandas.length ? mandas : null }; HECHAS.set(p, H); return H; }
const dura = p => plan(p).F.dura;
const PRISA = 1.12, lee_ = (p, base) => Math.max(base, dura(p) / PRISA + .5);   // (lo que se queda el globo: lo de siempre, o lo que se tarda en decirla, apenas más rápido)
const sube = (V, t, r = 1) => Math.max(0, Math.min(1, (t - V.t0) / .16, (V.t1 - t) / .18)) * r;
function mods(p, t, hay){   // (lo que le hacen a la cara las acotaciones, ahora: 'guiño*1+sonriente*.55')
  const { F, V } = plan(p); if (!V.length) return ''; const tk = t * E.apuro(F, hay), M = [], red = x => Math.round(x * 10) / 10, pon = (n, k) => { k = red(Math.min(1.2, k)); if (k > 0) M.push(n + '*' + k); };
  let largas = [], base = null; for (const v of V) { if (v.t0 > tk) break; const T = v.D.tipo; if (T === 'fin') { largas = []; base = base && { v: { ...v, D: { n: null } }, de: base.v }; } else if (T === 'cara') base = { v, de: base?.v }; else if (v.D.cara_larga) largas.push(v); else if (T === 'voz' || v.que === 'normal') largas = largas.filter(x => x.D.tipo !== 'voz'); }
  if (base) { const k = Math.min(1, (tk - base.v.t0) / .25); if (base.de?.D.n && k < 1) pon(base.de.D.n, base.de.k > 1 ? 1 : base.de.k); if (base.v.D.n) pon(base.v.D.n, k * Math.min(1, base.v.k)); else if (base.de?.D.n && k < 1) { M.length = 0; pon(base.de.D.n, 1 - k); } }
  for (const v of largas) for (const [n, k] of v.D.cara_larga) pon(n, k * Math.min(1, (tk - v.t0) / .6) * v.k);
  for (const v of V) if (v.D.cara && tk >= v.t0 && tk < v.t1) { const s = v.D.parpadeos ? Math.abs(Math.sin((tk - v.t0) / (v.t1 - v.t0) * Math.PI * v.D.parpadeos)) ** .5 : sube(v, tk); for (const [n, k] of v.D.cara) pon(n, k * s * (n === 'parpado' || n === 'guiño' ? 1 : v.k)); }
  return M.join('+'); }
function caraDe(base, p, t, hay, paso){
  const H = plan(p), m = mods(p, t, hay), b = ((base || '').replace(/^(hablando|callando)(@[^:+]*)?:?/, '') || 'neutra') + (m ? '+' + m : ''); if (p.piensa) return b;   // (lo que se piensa no se dice: la boca, quieta)
  return E.voz(t, p.dice, hay, H.mandas, paso) + ':' + b; }
function cabeza(p, t, hay){ const { F, V } = plan(p), r = [0, 0, 0]; if (!V.length) return r; const tk = t * E.apuro(F, hay); for (const v of V) if (v.D.cabeza && tk >= v.t0 && tk < v.t1) v.D.cabeza((tk - v.t0) / (v.t1 - v.t0)).forEach((x, i) => { r[i] += (x || 0) * v.k; }); return r; }
function conCabeza(pose, p, t, hay){ const r = cabeza(p, t, hay); if (r.some(x => Math.abs(x) > .3)) { const c = pose.cabeza || [0, 0]; pose.cabeza = [c[0] + r[0], c[1] + r[1], (c[2] || 0) + r[2]]; return true; } return false; }
function gesto(p, t, hay){ const { F, V } = plan(p), k = E.apuro(F, hay); let g = null; for (const v of V) if (v.t0 <= t * k) { if (v.que === 'gesto') g = { que: v.a, desde: v.t0 / k }; else if (v.que === 'susurra') g = { que: 'secretear', desde: v.t0 / k, voz: true }; else if (g?.voz && /^(grita|entre_dientes|normal)$/.test(v.que)) g = null; else if (v.que === 'fin') g = null; } return g; }   // (un susurro: se arrima, con la mano junto a la boca)
function va(p, t, hay){ const { F } = plan(p), tk = t * E.apuro(F, hay); if (tk >= F.dura) return F.palabras.length; let n = -1; F.palabras.forEach((w, i) => { if (w.t0 <= tk) n = i; }); return n; }

/* EL GLOBO: las palabras ya dichas, en tinta; la que se está diciendo, con una marca de color detrás; las que faltan, más claras.
   Lo que se susurra va en cursiva, y lo que se grita, en negrita. */
function estilo(p, i){ let e = ''; for (const [a, que] of p.marcas || []) { if (a > i) break; if (que === 'susurra') e = 'italic '; else if (que === 'grita') e = 'bold '; else if (que === 'fin' || que === 'normal' || que === 'entre_dientes') e = ''; } return e; }
function renglones(g, p, ancho, fuente){   // → [{ w, pal: [{ t, w, n, e }] }] (n: cuál de las palabras es)
  const R = []; let L = { w: 0, pal: [] }, n = -1; g.font = fuente; const sp = g.measureText(' ').width, Pl = plan(p).F.palabras;
  for (const m of p.dice.matchAll(/\S+/g)) { const e = estilo(p, m.index); g.font = e + fuente; const w = g.measureText(m[0]).width; if (Pl.some(x => x.a === m.index)) n++; if (L.pal.length && L.w + sp + w > ancho) { R.push(L); L = { w: 0, pal: [] }; } L.w += (L.pal.length ? sp : 0) + w; L.pal.push({ t: m[0], w, n, e }); }
  R.push(L); R.sp = sp; g.font = fuente; return R; }
function pinta(g, R, x, y, alto, { ancho = 0, tinta = '#4a2e1c', falta = 'rgba(74,46,28,.58)', marca = 'rgba(247,205,96,.75)', fuente, ahora = Infinity, base = 0 } = {}){   // (y: el renglón de arriba, en la línea base; ancho: si va centrado; ahora: la palabra que va)
  const al = g.textAlign, bl = g.textBaseline; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  R.forEach((L, i) => { let x1 = x + (ancho ? (ancho - L.w) / 2 : 0); const y1 = y + i * alto + base; for (const P of L.pal) { g.font = P.e + fuente; if (P.n === ahora) { g.fillStyle = marca; g.beginPath(); g.roundRect(x1 - 2.5, y1 - 12.5, P.w + 5, 17, 4); g.fill(); } g.fillStyle = P.n <= ahora ? tinta : falta; g.fillText(P.t, x1, y1); x1 += P.w + R.sp; } });
  g.font = fuente; g.textAlign = al; g.textBaseline = bl; }
return { MARCAS, CUERPO, lee, separa, plan, dura, leer: lee_, mods, cara: caraDe, cabeza, conCabeza, gesto, va, renglones, pinta };
});

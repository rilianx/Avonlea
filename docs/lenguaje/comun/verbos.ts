// Los verbos comunes (docs/LENGUAJE.md §6): lo que cualquiera puede hacer. Primitivos (los hace el mundo), por receta
// (fijos), por búsqueda (A* sobre el estado) y por mapa (A* sobre el mapa). El primer parámetro es siempre quien lo hace.
// Las etiquetas de los pasos son los momentos a los que se engancha una escena: el paso «playa» del paso «camino» del
// encargo «ida» es momento(white_sands.encargo.ida, 'camino.playa', 'cumplido').
import { busca, donde, dueño, entre, gestosDe, hay, le_gusta, ofendida_con, prestado, quiere, si, mapa, mueve, no, o, por_cada, por_cada_uno, primitivo, recado, receta, repetir, se_puede, y, type Campo, type Cond, type Duracion, type Llamada } from './lenguaje'
import { medio, mundo, tramo, ve, type Lugar, type Medio, type Persona, type Ruta } from './mundo'
import { ordenar, pedir } from './actos'

// ---------------------------------------------------------------- primitivos

// (si se lo piden a Ana, la jugadora ve «Subir a la calesa»)
export const subir = primitivo('subir', (quien: Persona, m: Medio) => ({
  pide: y(mundo(quien).en.es('nada'), mundo(quien).lugar.es(medio(m).lugar)),
  deja: [mundo(quien).en.vale(m)],
  se_ve: { donde: 'junto a {m}', alrededor: '{m}, detenida', mientras: { postura: 'de_pie', mira: '{m}', mano: null, gesto: 'subir_a_la_calesa' } },
  dura: '10s',
  opcion: 'Subir a {m}',
}))

export const bajar = primitivo('bajar', (quien: Persona) => ({
  pide: mundo(quien).en.no_es('nada'),
  deja: [mundo(quien).en.vale('nada')],
  se_ve: { donde: 'donde se detuvo', alrededor: 'la calesa, detenida', mientras: { postura: 'de_pie', mira: 'adelante', mano: null, gesto: 'bajar_de_la_calesa' } },
  dura: '10s',
}))

export const enganchar = primitivo('enganchar', (quien: Persona, m: Medio) => ({
  pide: mundo(quien).lugar.es(medio(m).lugar),
  deja: [medio(m).listo.vale('si')],
  se_ve: { donde: 'donde se guarda {m}', alrededor: '{m}, y la yegua entre las varas', mientras: { postura: 'de_pie', mira: '{m}', mano: null, gesto: 'enganchar' } },
  dura: '5m',
}))

// (un verbo de quien decide: Ana sigue a alguien porque quiere, o porque se lo pidieron y aceptó; puede dejar de
// hacerlo cuando quiera —bajarse de la calesa, salir corriendo—)
// LOS GESTOS de los verbos comunes (los de cada casa, en su vida): cómo se mueve, y cuánto dura una vuelta
export const gestos_comunes = gestosDe({
  subir_a_la_calesa: { mueve: 'se toma del asiento, pone un pie en el estribo y se alza', vuelta: 3, una_vez: true },
  bajar_de_la_calesa: { mueve: 'se afirma del asiento, baja un pie y después el otro, y se arregla la ropa', vuelta: 3, una_vez: true },
  enganchar: { mueve: 'agachada junto a las varas, pasa los tirantes y los aprieta', vuelta: 4 },
  dar_la_mano: { mueve: 'estira la mano hacia la otra, le toma la suya y la baja', vuelta: 2, una_vez: true },
  soltar_la_mano: { mueve: 'abre la mano y deja caer el brazo', vuelta: 1, una_vez: true },
  atender: { mueve: 'mira a la otra persona; de vez en cuando asiente', vuelta: 3 },
  atar_la_cuerda: { mueve: 'se acerca despacio, le pasa la cuerda por el cuello y hace un nudo', vuelta: 6, una_vez: true },
  soltar_la_cuerda: { mueve: 'deshace el nudo, le saca la cuerda por la cabeza y le da una palmada en el anca', vuelta: 4, una_vez: true },
  asentir: { mueve: 'mira a quien va a seguir y mueve la cabeza que sí, una vez', vuelta: 1, una_vez: true },
  detenerse: { mueve: 'se para en seco y deja caer los brazos; quien seguía se aleja', vuelta: 1, una_vez: true },
  recoger: { mueve: 'se agacha doblando las rodillas, junta lo que hay con las dos manos y se lo acerca al cuerpo', vuelta: 3 },
  dejar: { mueve: 'se agacha con lo que lleva, lo deja con cuidado en su sitio y suelta las manos', vuelta: 3 },
  hablar: { mueve: 'de frente a quien le habla, mueve la boca y acompaña con una mano abierta, a la altura del pecho', vuelta: 2 },
  recibir: { mueve: 'estira las manos abiertas, toma lo que le pasan y lo acerca al cuerpo', vuelta: 3, una_vez: true },
  entregar: { mueve: 'estira los brazos con lo que lleva y lo pone en las manos de la otra, que lo recibe', vuelta: 3, una_vez: true },
  perdonar: { mueve: 'baja la mirada un momento, después la mira, sonríe y le toma las manos', vuelta: 4, una_vez: true },
  pedir_perdon: { mueve: 'las manos juntas por delante, la cabeza un poco gacha; habla bajito y levanta la vista para mirarla', vuelta: 4 },
  tomar_te: { mueve: 'sentada a la mesa, levanta la taza con las dos manos, toma un sorbo y la deja en el platillo; conversa', vuelta: 6, al_hablar: 'para' },
  echarse_en_la_cama: { mueve: 'se tira de bruces sobre la cama, la cara hundida en la almohada', vuelta: 2, una_vez: true },
  sollozar: { mueve: 'boca abajo, la cara en la almohada; los hombros le tiemblan con cada sollozo', vuelta: 3 },
  buscar_en_las_repisas: { mueve: 'abre las dos puertas, mira y corre los frascos de una repisa, se agacha a mirar más abajo, niega con la cabeza y se queda pensando, con la mano en el mentón y nada en las manos', vuelta: 5.6, una_vez: true },
  abrir_la_puerta: { mueve: 'se arrima a la puerta, toma la manilla, la gira y tira de la hoja hacia adentro dando unos pasos atrás para que pase; la suelta, abierta, y se adelanta a recibir a quien llegó', vuelta: 3, una_vez: true },
  cerrar_la_puerta: { mueve: 'toma la hoja abierta por la manilla y la empuja, acompañándola con unos pasos, hasta que cierra', vuelta: 3, una_vez: true },
  leer_en_el_suelo: { mueve: 'sentada en el suelo, las piernas estiradas, el libro abierto delante; cada tanto pasa la página', vuelta: 5 },
  leer_de_pie: { mueve: 'de pie, el libro abierto delante del pecho; cada tanto pasa la página', vuelta: 5 },
  subirse_al_banquito: { mueve: 'toma el banquito que está al lado, lo arrima al armario, se sube y mira la repisa de arriba', vuelta: 5.4, una_vez: true },
  buscar_arriba: { mueve: 'arriba del banquito: estira la mano, toma lo que busca de la repisa de arriba, lo baja al pecho y se baja', vuelta: 5.2, una_vez: true },
  servir: { mueve: 'de pie junto a la mesa, el vaso en una mano; inclina la botella sobre el vaso hasta llenarlo', vuelta: 4 },
  tomar_cordial: { mueve: 'sentada a la mesa, toma el vaso de tres tragos largos, la cabeza atrás; al final lo alarga para que se lo llenen', vuelta: 7 },
  esperar_nerviosa: { mueve: 'de pie frente a la ventana, se retuerce las manos, se asoma y de vez en cuando mira hacia la puerta', vuelta: 5 },
  marearse_sentada: { mueve: 'sentada a la mesa, una mano en la frente; el cuerpo y la cabeza se le van de un lado al otro', vuelta: 3 },
  llorar_a_la_mesa: { mueve: 'sentada a la mesa, la cabeza gacha y las dos manos en la cara; los hombros le tiemblan con cada sollozo', vuelta: 2.4 },
  pasearse_nerviosa: { mueve: 'se pasea sin rumbo fijo: se retuerce las manos en la ventana, se aleja unos pasos y se arregla el vestido y el pelo, vuelve a otear con la mano de visera, va hasta el fondo y suspira, escucha hacia la puerta, amaga con irse y vuelve', vuelta: 50 },
  poner_tetera: { mueve: 'frente a la estufa: abre la puertita, aviva el fuego y pone la tetera encima', vuelta: 6, una_vez: true },
  sacar_de_la_alacena: { mueve: 'frente a la alacena: mira las repisas, estira las dos manos, saca lo que busca —un vaso, o dos tazas, una en cada mano— y lo baja al pecho', vuelta: 3.2, una_vez: true },
  poner_en_la_mesa: { mueve: 'de pie junto a la mesa: se inclina, apoya en la tabla lo que trae y retira las manos', vuelta: 3, una_vez: true },
  servir_y_dar: { mueve: 'de pie junto a la mesa: toma el vaso, inclina la botella encima hasta llenarlo, se lo alcanza a la otra y deja la botella en la mesa', vuelta: 7, una_vez: true },
  conversar_sentada: { mueve: 'sentada a la mesa, conversa: mueve las manos, se ríe, apoya un codo', vuelta: 4 },
  un_sorbo: { mueve: 'sentada a la mesa, el vaso sube a la boca, se inclina, un sorbo chico, y vuelve a la mesa', vuelta: 4.6, una_vez: true },
  un_trago: { mueve: 'sentada a la mesa, un trago largo, la cabeza atrás; baja el vaso', vuelta: 5, una_vez: true },
  un_sorbo_lento: { mueve: 'sentada a la mesa, toma despacio, mirando a la otra por encima del vaso; los ojos se le achican', vuelta: 5.6, una_vez: true },
  servirse: { mueve: 'sentada a la mesa, toma la botella, se llena el vaso y la vuelve a dejar', vuelta: 5, una_vez: true },
  hacer_te: { mueve: 'en la estufa: echa el agua hirviendo de la tetera en la tetera de loza y la tapa', vuelta: 8, una_vez: true },
  servir_te: { mueve: 'de pie junto a la mesa: toma cada taza y le echa el té de la tetera, una y otra', vuelta: 7, una_vez: true },
  levantarse_mareada: { mueve: 'se para apoyándose en la mesa; el cuerpo se le va para un lado, y se agarra', vuelta: 3, una_vez: true },
  sentarse_ayudada: { mueve: 'de espaldas al sofá, da un paso atrás y baja despacio, apoyada en el brazo de la otra', vuelta: 3, una_vez: true },
  ayudar_a_sentarse: { mueve: 'un brazo por su espalda y la otra mano en la suya; se va inclinando con ella hasta dejarla sentada', vuelta: 3, una_vez: true },
  descansar_mareada: { mueve: 'sentada en el sofá, la mano en la frente; se balancea', vuelta: 3 },
  cuidar_de_rodillas: { mueve: 'de rodillas junto a la otra, sentada; las manos en su falda, la cara a la altura de la suya', vuelta: 7 },
  acudir_preocupada: { mueve: 'inclinada sobre la otra, una mano en su hombro, la otra abierta', vuelta: 4 },
  sostener_del_brazo: { mueve: 'llega al lado de la otra, le pasa un brazo por la espalda y le toma la mano', vuelta: 3 },
  llevar_del_brazo: { mueve: 'la lleva: un brazo por su espalda, la otra mano en la suya; caminan juntas, despacio, al paso de la otra', vuelta: 3 },
  dejarse_llevar: { mueve: 'apoyada en la otra, la mano en la frente, pasos cortos; se tambalea', vuelta: 3 },
  detenerse_mareada: { mueve: 'de pie, la mano en la frente; se balancea', vuelta: 3 },
  mirar_irse: { mueve: 'las manos juntas en el pecho; mira a quien se va, de vez en cuando levanta la mano', vuelta: 6 },
})
export const seguir = primitivo('seguir', (quien: Persona, otro: Persona) => ({ se_ve: { donde: 'donde está {otro}', alrededor: '{otro}, a unos pasos', mientras: { postura: 'de_pie', mira: '{otro}', mano: null, gesto: 'asentir' } },
  deja: [mundo(quien).sigue.vale(otro)],
  dura: '1s',
  opcion: 'Ir con {otro}',
}))

export const dejar_de_seguir = primitivo('dejar_de_seguir', (quien: Persona) => ({ se_ve: { donde: 'donde está', alrededor: 'quien seguía, que sigue su camino', empieza: { postura: 'caminando', mira: 'adelante', mano: null, gesto: 'detenerse', seg: 1 }, mientras: { postura: 'de_pie', gesto: null } },
  pide: mundo(quien).sigue.no_es('nadie'),
  deja: [mundo(quien).sigue.vale('nadie')],
  dura: '3s',
}))

// (llevarla de la mano: también la sigue; ella puede soltarse —dejar_de_seguir—)
export const tomar_de_la_mano = primitivo('tomar_de_la_mano', (quien: Persona, otro: Persona) => ({
  deja: [mundo(otro).sigue.vale(quien)],
  se_ve: { donde: 'donde está {otro}', alrededor: '{otro}, a su lado', mientras: { postura: 'de_pie', mira: '{otro}', mano: null, gesto: 'dar_la_mano' } },
  dura: '5s',
}))

export const soltar = primitivo('soltar', (quien: Persona, otro: Persona) => ({
  pide: mundo(otro).sigue.es(quien),
  deja: [mundo(otro).sigue.vale('nadie')],
  se_ve: { donde: 'donde está {otro}', alrededor: '{otro}, a su lado', mientras: { postura: 'de_pie', mira: '{otro}', mano: null, gesto: 'soltar_la_mano' } },
  dura: '1s',
}))

// (no deja nada: se cumple cuando se cumple «hasta»)
export const esperar = primitivo('esperar', (_quien: Persona, hasta: Cond) => ({ se_ve: ['{quien} no empieza nada nuevo hasta que se cumple lo que espera', 'si va siguiendo a alguien, se sigue moviendo con esa persona (quedarse quieta es «quedarse»)'], opera: 'esperar', icono: '⏳', pide: hasta }))

// (tomar cosas de donde está, y ponerlas donde está: las que haya, hasta «n» —la cosa va del lugar a quien, o de quien
// al lugar: un efecto, mueve—)
export const tomar = primitivo('tomar', (quien: Persona, cosa: string, n: number) => ({ se_ve: { donde: 'donde hay {cosa}', alrededor: '{cosa}, en el suelo o en su sitio', empieza: { postura: 'de_pie', mira: '{cosa}', mano: null, gesto: null, seg: 5 }, mientras: { postura: 'agachada', gesto: 'recoger' }, termina: { postura: 'de_pie', mano: '{cosa}', gesto: null, seg: 5 } }, icono: '✋', postura: 'agachada', dura: '1m',
  pide: hay(mundo(quien).lugar, cosa).gte(1), deja: [mueve(cosa, n, mundo(quien).lugar, quien)] }))
export const poner = primitivo('poner', (quien: Persona, cosa: string, n: number) => ({ se_ve: { donde: 'en su sitio, junto a {guarda}', alrededor: '{guarda}, con lo que ya hay guardado ahí', empieza: { postura: 'de_pie', mira: '{guarda}', mano: '{cosa}', gesto: null, seg: 5 }, mientras: { postura: 'agachada', gesto: 'dejar' }, termina: { postura: 'de_pie', mano: null, gesto: null, seg: 5 } }, icono: '📦', postura: 'agachada', dura: '1m',
  pide: hay(quien, cosa).gte(1), deja: [mueve(cosa, n, quien, mundo(quien).lugar)] }))

// (quedarse donde está hasta que se cumpla «hasta»: si se va antes —lo corta algo más importante, la jugadora se la
// lleva—, no se cumple: la clase hasta las tres y media)
export const quedarse = primitivo('quedarse', (_quien: Persona, hasta: Cond) => ({ se_ve: ['{quien} se queda en el mismo lugar', 'no se mueve de ahí hasta que se cumple lo que espera'], opera: 'esperar', quieto: true, icono: '⏳', pide: hasta }))

// LOS RECADOS: alguien le pide a otro que haga algo, cuando pueda, hasta una hora («vence»). No espera la respuesta:
// queda en la lista del otro, que lo hace cuando su día se lo permite (hacer_recado, una opción de su vida) o cuando la
// jugadora quiere, si es Ana. Si vence, o ya no hace falta (alguien trajo los huevos), se borra, sin más.
// (se lo dice en persona —tienen que verse—, y no se pide lo que no se puede hacer ahora)
export const dar_recado = primitivo('dar_recado', (quien: Persona, a: Persona, hace: Llamada, vence: Duracion) => ({ se_ve: { donde: 'donde está {a}', alrededor: '{a}, de frente, escuchando', empieza: { postura: 'de_pie', mira: '{a}', mano: null, gesto: null, seg: 3 }, mientras: { gesto: 'hablar' }, termina: { gesto: null, seg: 3 } }, icono: '✉️', pide: y(ve(quien, a), se_puede(hace)), postura: 'de_pie', dura: '1m',
  deja: [recado(quien, a, hace, vence)] }))
// CHARLAR: decirse una charla (docs/lenguaje/charlas/) con alguien que está ahí —o, sin «con», con quien esté—. Es una
// acción como cualquier otra: la vida la elige con su prioridad, y la corta lo que importe más. Se puede si hay una
// charla para ellos que se pueda ahora, y los otros están disponibles (no en algo que importe más: no se le habla a
// quien duerme). Lo que se dicen, lo elige el motor entre las charlas que corresponden
export const charlar = primitivo('charlar', (_quien: Persona, _con?: Persona) => ({ se_ve: ['{quien} está en el mismo lugar que con quien habla', 'se dicen las líneas de una charla (cada uno lo suyo; alguien puede decir dos seguidas)', 'mientras hablan, ninguno se va'], opera: 'charlar', icono: '💬', postura: 'de_pie' }))
// (hacer el primero de sus recados que se pueda ahora: si no hay ninguno, no se puede)
export const hacer_recado = primitivo('hacer_recado', (_quien: Persona) => ({ opera: 'hacer_recado' }))

// ---------------------------------------------------------------- por mapa

// (un lugar, o donde está alguien ahora: mundo(otro).lugar)
type Destino = Lugar | Campo<Lugar>

// (si quien va en un medio, el medio va con él y con todos los que lleva; quien lo sigue, también)
export const ir_a = mapa('ir_a', (_quien: Persona, _a: Destino) => ({ se_ve: ['{quien} camina desde donde está hasta {a}', 'si va por el tablero de Tejas Verdes, pasa de cuadrante en cuadrante, sin saltarse ninguno', 'al final está en {a}'], opcion: 'Ir hasta {a}' }))

// (deja el medio en que iba: si va en la calesa, primero salta)
export const correr_a = mapa('correr_a', (_quien: Persona, _a: Destino) => ({ paso: 'rapido', a_pie: true }))

// ---------------------------------------------------------------- por receta

// (va donde está el otro —a pie: si iba en un medio, se baja—, lo toma de la mano —él puede soltarse— y lo trae; lo
// más firme: cuesta más que pedírselo)
export const traer = receta('traer', (quien: Persona, otro: Persona, a: Destino) => ({
  cuesta: 5,
  pasos: {
    a_pie: bajar(quien),
    va: ir_a(quien, mundo(otro).lugar),
    toma: tomar_de_la_mano(quien, otro),
    vuelve: ir_a(quien, a),
    suelta: soltar(quien, otro),
  },
}))

// (llevar cosas de un lugar a otro: ir, tomarlas, ir, ponerlas —los huevos al canasto de la cocina, la leña a la estufa—)
export const llevar = receta('llevar', (quien: Persona, cosa: string, n: number, de: Lugar, a: Lugar) => ({
  pasos: { va: ir_a(quien, de), toma: tomar(quien, cosa, n), lleva: ir_a(quien, a), pone: poner(quien, cosa, n) },
  // (si la cortan a medio camino —la hora de cenar—, deja la carga donde está: no anda con los leños a cuestas)
  si_se_deja: [mueve(cosa, n, quien, mundo(quien).lugar)],
}))

// (ir a buscar algo a donde está guardado —el libro a su pieza—, y volver a dejarlo: lo de cada uno se guarda en su lugar,
// y encima se lleva solo lo que cabe en las manos)
export const ir_por = receta('ir_por', (quien: Persona, cosa: string, n: number, de: Lugar) => ({
  pasos: { va: ir_a(quien, de), toma: tomar(quien, cosa, n) },
}))
export const guardar = receta('guardar', (quien: Persona, cosa: string, n: number, a: Lugar) => ({
  pasos: { va: ir_a(quien, a), pone: poner(quien, cosa, n) },
}))

export const esperar_en = receta('esperar_en', (quien: Persona, lugar: Lugar, hasta: Cond) => ({
  pasos: {
    va: ir_a(quien, lugar),
    espera: esperar(quien, hasta),
  },
}))

// (cada parada es un paso, con su nombre: en llevar_a, 'camino.hondonada_lynde', 'camino.escuela'…)
export const viajar = por_cada_uno('viajar', (quien: Persona, m: Medio, por: Ruta, a: Lugar) => ({
  pide: mundo(quien).en.es(m),
  pasos: por_cada(tramo(por, mundo(quien).lugar, a), (parada: Lugar) => ir_a(quien, parada)),
}))

// ---------------------------------------------------------------- por búsqueda

// (que el otro decida venir con quien se lo pide: pedírselo, y si no, ordenárselo; estando juntos)
export const que_la_siga = busca('que_la_siga', (quien: Persona, otro: Persona) => ({
  objetivo: mundo(otro).sigue.es(quien),
  con: [pedir, ordenar],
  intentos: 2,
}))

// (va donde está el otro, le pide que venga con él, y vuelven juntos —el otro, detrás—: para que alguien venga, se le
// va a buscar, no se le grita desde lejos)
export const ir_a_buscar = receta('ir_a_buscar', (quien: Persona, otro: Persona, a: Destino) => ({
  cuesta: 2,
  pasos: {
    a_pie: bajar(quien),
    va: ir_a(quien, mundo(otro).lugar),
    pide: que_la_siga(quien, otro),
    vuelve: ir_a(quien, a),
    llegan: dejar_de_seguir(otro),
  },
}))

// (el A* elige el plan más barato: pedírselo si están juntos; si no, ir a buscarla; ordenárselo si ya se lo pidió;
// traerla de la mano si no obedece. Lo que depende de Ana es un pedido: el A* supone que acepta; si rechaza, el intento
// falla y vuelve a planificar —más firme—; al cuarto, la búsqueda falla)
export const conseguir_que = busca('conseguir_que', (_quien: Persona, _otro: Persona, c: Cond) => ({
  objetivo: c,
  con: [pedir, ordenar, ir_a_buscar, traer, esperar],
  intentos: 4,
}))

// ---------------------------------------------------------------- lo que encadena todo

// (dos cosas que decide el otro, una después de la otra, cada una con su búsqueda: que venga donde está el medio —por
// el mapa: pedírselo, o ir a buscarla y traerla—, y que suba. Si Ana se baja en el camino, se rompe lo que mantiene:
// vuelve a «cerca», y el camino continúa desde la parada en que iban)
export const llevar_a = receta('llevar_a', (quien: Persona, otro: Persona, a: Lugar, m: Medio, por: Ruta) => ({
  pasos: {
    va: ir_a(quien, medio(m).lugar),
    engancha: enganchar(quien, m),
    cerca: conseguir_que(quien, otro, mundo(otro).lugar.es(medio(m).lugar)),
    sube: conseguir_que(quien, otro, mundo(otro).en.es(m)),
    arriba: subir(quien, m),
    camino: viajar(quien, m, por, a),
    baja: [bajar(otro), bajar(quien)],
  },
  mantiene: { si: mundo(otro).en.es(m), desde: 'arriba', hasta: 'camino', si_se_rompe: 'cerca' },
  cumplido: mundo(otro).lugar.es(a),
}))

// LA VISITA: tomar té, sentadas a la mesa, conversando (quien visita y quien la recibe)
// (de a dos —juntos—: si la otra se va, lo deja)
export const tomar_te = primitivo('tomar_te', (_quien: Persona, con: Persona, casa: Lugar) => ({ se_ve: { donde: 'en {casa}, sentada a la mesa', alrededor: 'la tetera y dos tazas; la otra, al frente', empieza: { postura: 'sentada', mira: 'mesa', mano: null, gesto: null, seg: 10 }, mientras: { mano: 'taza', gesto: 'tomar_te' } }, de_conversar: true, icono: '🫖', juntos: con, donde: casa, junto_a: 'mesa', postura: 'sentada', usa: ['taza'], dura: '30m' }))
// (juntar flores en un lugar, hasta que pase algo)
export const juntar_flores = primitivo('juntar_flores', (_quien: Persona, lugar: Lugar, hasta: Cond) => ({ se_ve: { donde: 'en {lugar}, entre las flores', alrededor: 'las flores, el cerco de la huerta', empieza: { postura: 'de_pie', mira: 'flores', mano: null, gesto: null, seg: 5 }, mientras: { postura: 'agachada', mano: 'flores', gesto: 'recoger' } }, icono: '💐', donde: lugar, mientras: no(hasta), postura: 'agachada', dura: '1h' }))
// (llorar en la cama, boca abajo: lo que hace Ana cuando la hieren)
export const llorar_en_la_cama = primitivo('llorar_en_la_cama', (_quien: Persona, pieza: Lugar) => ({ se_ve: { donde: 'en {pieza}, en la cama', alrededor: 'la pieza, la puerta abierta', empieza: { postura: 'acostada', mira: 'almohada', mano: null, gesto: 'echarse_en_la_cama', seg: 5 }, mientras: { gesto: 'sollozar' } }, icono: '😭', donde: pieza, junto_a: 'cama', postura: 'acostada', dura: '1h' }))
// (incorporarse y quedarse sentada en el borde de la cama, hasta que pase algo: la están retando, o consolando)
export const sentarse_en_la_cama = primitivo('sentarse_en_la_cama', (_quien: Persona, pieza: Lugar, hasta: Cond) => ({ se_ve: { donde: 'en {pieza}, sentada en el borde de la cama', alrededor: 'la pieza, la colcha', mientras: { postura: 'sentada', mira: null, mano: null, gesto: null } }, icono: '🛏️', donde: pieza, junto_a: 'cama', mientras: no(hasta), postura: 'sentada', dura: '1h' }))
// (ir de visita: ir hasta la casa, y tomar té con quien vive ahí)
// (lo del té con Diana, cap. 16: esperar sentada a la mesa, buscar algo en la repisa de arriba del armario, servir, tomar
// el cordial, marearse, llorar a la mesa; quien se mareó camina después tambaleándose —eso lo pone la animación—)
export const esperar_sentada = primitivo('esperar_sentada', (_quien: Persona, lugar: Lugar, hasta: Cond) => ({ se_ve: { donde: 'en {lugar}, sentada a la mesa', alrededor: 'la mesa, la pieza', mientras: { postura: 'sentada', mira: 'mesa', mano: null, gesto: null } }, icono: '🪑', donde: lugar, junto_a: 'mesa', mientras: no(hasta), postura: 'sentada', dura: '1h' }))
export const buscar_en_las_repisas = primitivo('buscar_en_las_repisas', (_quien: Persona, lugar: Lugar, _cosa: string) => ({ se_ve: { donde: 'en {lugar}, frente al armario abierto', alrededor: 'las repisas, con frascos; {cosa} no está en las que mira', mientras: { postura: 'de_pie', mira: 'armario', mano: null, gesto: 'buscar_en_las_repisas' } }, icono: '🔎', donde: lugar, junto_a: 'armario', postura: 'de_pie', dura: '6s' }))   // (y no la encuentra)
export const subirse_al_banquito = primitivo('subirse_al_banquito', (_quien: Persona, lugar: Lugar) => ({ se_ve: { donde: 'en {lugar}, frente al armario abierto', alrededor: 'el banquito, arrimado al armario', mientras: { postura: 'de_pie', mira: 'armario', mano: null, gesto: 'subirse_al_banquito' } }, icono: '🪜', donde: lugar, junto_a: 'armario', postura: 'de_pie', dura: '6s' }))
export const buscar_arriba = primitivo('buscar_arriba', (_quien: Persona, lugar: Lugar, _cosa: string) => ({ se_ve: { donde: 'en {lugar}, frente al armario abierto, arriba del banquito', alrededor: 'las repisas, con frascos; {cosa}, en la de arriba', mientras: { postura: 'de_pie', mira: 'armario', mano: null, gesto: 'buscar_arriba' }, termina: { mano: '{cosa}', gesto: null, seg: 1 } }, icono: '🍾', deja: [hay(_quien, _cosa).suma(1)], donde: lugar, junto_a: 'armario', postura: 'de_pie', dura: '6s' }))   // (desde arriba del banquito)
export const servir = primitivo('servir', (_quien: Persona, _a: Persona, lugar: Lugar, _cosa: string, hasta: Cond) => ({ se_ve: { donde: 'en {lugar}, de pie junto a la mesa', alrededor: '{a}, sentada al otro lado', empieza: { postura: 'de_pie', mira: 'mesa', mano: '{cosa}', gesto: null, seg: 2 }, mientras: { mano: '{cosa}', gesto: 'servir' }, termina: { mano: null, gesto: null, seg: 2 } }, icono: '🍷', donde: lugar, junto_a: 'mesa', mientras: no(hasta), postura: 'de_pie', dura: '5m' }))
export const conversar_de_pie = primitivo('conversar_de_pie', (_quien: Persona, con: Persona, lugar: Lugar, hasta: Cond) => ({ se_ve: { donde: 'en {lugar}, de pie junto a la mesa', alrededor: '{con}, sentada', mientras: { postura: 'de_pie', mira: '{con}', mano: null, gesto: 'atender' } }, icono: '💬', donde: lugar, junto_a: 'mesa', mientras: no(hasta), postura: 'de_pie', dura: '1h' }))
export const tomar_cordial = primitivo('tomar_cordial', (_quien: Persona, lugar: Lugar, hasta: Cond) => ({ se_ve: { donde: 'en {lugar}, sentada a la mesa', alrededor: 'la botella y el vaso; quien le sirve, al frente', mientras: { postura: 'sentada', mira: 'mesa', mano: 'vaso', gesto: 'tomar_cordial' } }, icono: '🍷', donde: lugar, junto_a: 'mesa', mientras: no(hasta), postura: 'sentada', dura: '15m' }))
export const marearse = primitivo('marearse', (_quien: Persona, lugar: Lugar, hasta: Cond) => ({ se_ve: { donde: 'en {lugar}, sentada a la mesa', alrededor: 'la mesa; el vaso vacío', empieza: { postura: 'sentada', mira: 'mesa', mano: null, gesto: null, seg: 2 }, mientras: { gesto: 'marearse_sentada' } }, icono: '🥴', donde: lugar, junto_a: 'mesa', mientras: no(hasta), postura: 'sentada', dura: '10m' }))
// LA VISITA DEL TÉ, COMO LA CUENTA EL GUION NUEVO (historias/te_con_diana/GUION.md): la espera paseándose, la tetera al
// fuego, el cordial servido en la mesa, tres vasos —uno a sorbos, uno de unos tragos, uno despacio— con dos minutos
// de conversación entre uno y otro, el té, y la ida tambaleándose
export const esperar_paseandose = primitivo('esperar_paseandose', (_quien: Persona, lugar: Lugar, hasta: Cond) => ({ se_ve: { donde: 'en {lugar}, de la ventana al medio de la pieza y de vuelta', alrededor: 'la ventana; afuera, el camino', mientras: { postura: 'de_pie', mira: 'ventana', mano: null, gesto: 'pasearse_nerviosa', cara: 'pensativa' } }, icono: '🪟', donde: lugar, junto_a: 'ventana', mientras: no(hasta), postura: 'de_pie', dura: '1h' }))
// (la visita, afuera, en el umbral, hasta que la hacen pasar; quien abre, adentro, frente a ella)
export const esperar_en_el_umbral = primitivo('esperar_en_el_umbral', (_quien: Persona, lugar: Lugar, hasta: Cond) => ({ se_ve: { donde: 'afuera de {lugar}, en el umbral de la puerta de adelante', alrededor: 'la puerta; quien le abre, adentro', mientras: { postura: 'de_pie', mira: 'puerta', mano: null, gesto: 'atender' } }, icono: '🚪', donde: lugar, junto_a: 'umbral', mientras: no(hasta), postura: 'de_pie', dura: '1h' }))
export const abrir_la_puerta = primitivo('abrir_la_puerta', (_quien: Persona, lugar: Lugar) => ({ se_ve: { donde: 'en {lugar}, junto a la puerta de adelante', alrededor: 'la puerta, que se abre hacia adentro; quien llegó, en el umbral', mientras: { postura: 'de_pie', mira: 'puerta', mano: null, gesto: 'abrir_la_puerta' } }, icono: '🚪', donde: lugar, junto_a: 'puerta', postura: 'de_pie', dura: '3s' }))
export const cerrar_la_puerta = primitivo('cerrar_la_puerta', (_quien: Persona, lugar: Lugar) => ({ se_ve: { donde: 'en {lugar}, junto a la puerta de adelante', alrededor: 'la puerta, que se cierra', mientras: { postura: 'de_pie', mira: 'puerta', mano: null, gesto: 'cerrar_la_puerta' } }, icono: '🚪', donde: lugar, junto_a: 'puerta', postura: 'de_pie', dura: '3s' }))
export const atender_la_puerta = primitivo('atender_la_puerta', (_quien: Persona, lugar: Lugar, hasta: Cond) => ({ se_ve: { donde: 'en {lugar}, junto a la puerta de adelante, abierta', alrededor: 'quien llegó, en el umbral', mientras: { postura: 'de_pie', mira: 'puerta', mano: null, gesto: 'atender' } }, icono: '🚪', donde: lugar, junto_a: 'puerta', mientras: no(hasta), postura: 'de_pie', dura: '1h' }))
export const poner_el_te = primitivo('poner_el_te', (_quien: Persona, lugar: Lugar) => ({ se_ve: { donde: 'en {lugar}, frente a la estufa', alrededor: 'la estufa encendida; la tetera', mientras: { postura: 'de_pie', mira: 'estufa', mano: null, gesto: 'poner_tetera' } }, icono: '🫖', donde: lugar, junto_a: 'estufa', postura: 'de_pie' }))
// (sacar un vaso, o las tazas, de la alacena, y ponerlos en la mesa)
export const sacar_de_la_alacena = primitivo('sacar_de_la_alacena', (_quien: Persona, lugar: Lugar, _cosa: string) => ({ se_ve: { donde: 'en {lugar}, frente a la alacena', alrededor: 'las repisas con la loza; {cosa}', mientras: { postura: 'de_pie', mira: 'alacena', mano: '{cosa}', gesto: 'sacar_de_la_alacena' } }, icono: '🥛', donde: lugar, junto_a: 'alacena', postura: 'de_pie' }))
export const poner_en_la_mesa = primitivo('poner_en_la_mesa', (_quien: Persona, lugar: Lugar, _cosa: string) => ({ se_ve: { donde: 'en {lugar}, de pie junto a la mesa', alrededor: 'la mesa', mientras: { postura: 'de_pie', mira: 'mesa', mano: '{cosa}', gesto: 'poner_en_la_mesa', queda: ['{cosa}'] } }, icono: '🥛', donde: lugar, junto_a: 'mesa', postura: 'de_pie' }))
export const servir_un_vaso = primitivo('servir_un_vaso', (_quien: Persona, _a: Persona, lugar: Lugar, _cosa: string) => ({ se_ve: { donde: 'en {lugar}, de pie en la punta de la mesa, al lado de {a}', alrededor: '{a}, sentada', empieza: { postura: 'de_pie', mira: 'mesa', mano: '{cosa}', gesto: null, seg: 1 }, mientras: { gesto: 'servir_y_dar', queda: ['{cosa}'] }, termina: { mano: null, gesto: null, seg: 1 } }, icono: '🍷', deja: [hay(_quien, _cosa).resta(1)], donde: lugar, junto_a: 'mesa', postura: 'de_pie' }))
export const conversar_sentada = primitivo('conversar_sentada', (_quien: Persona, _con: Persona, lugar: Lugar) => ({ se_ve: { donde: 'en {lugar}, sentada a la mesa', alrededor: '{con}, al frente', mientras: { postura: 'sentada', mira: '{con}', mano: null, gesto: 'conversar_sentada' } }, icono: '💬', donde: lugar, junto_a: 'mesa', postura: 'sentada', dura: '2m' }))
export const esperar_el_te = primitivo('esperar_el_te', (_quien: Persona, _con: Persona, lugar: Lugar) => ({ se_ve: { donde: 'en {lugar}, sentada a la mesa', alrededor: '{con}, al frente; la tetera en la estufa', mientras: { postura: 'sentada', mira: '{con}', mano: null, gesto: 'conversar_sentada' } }, icono: '💬', donde: lugar, junto_a: 'mesa', postura: 'sentada', dura: '4m' }))
// (tomar: de a un sorbo —una acción cada uno—; entre uno y otro, saborear: deja el vaso, mira a la otra, conversa)
export const tomar_un_sorbo = primitivo('tomar_un_sorbo', (_quien: Persona, lugar: Lugar) => ({ se_ve: { donde: 'en {lugar}, sentada a la mesa', alrededor: 'la botella en la mesa', mientras: { postura: 'sentada', mira: 'mesa', mano: 'vaso', gesto: 'un_sorbo' } }, icono: '🍷', donde: lugar, junto_a: 'mesa', postura: 'sentada', dura: '6s' }))
export const tomar_un_trago = primitivo('tomar_un_trago', (_quien: Persona, lugar: Lugar) => ({ se_ve: { donde: 'en {lugar}, sentada a la mesa', alrededor: 'la botella en la mesa', mientras: { postura: 'sentada', mira: 'mesa', mano: 'vaso', gesto: 'un_trago' } }, icono: '🍷', donde: lugar, junto_a: 'mesa', postura: 'sentada', dura: '6s' }))
export const tomar_un_sorbo_lento = primitivo('tomar_un_sorbo_lento', (_quien: Persona, lugar: Lugar) => ({ se_ve: { donde: 'en {lugar}, sentada a la mesa', alrededor: 'la botella en la mesa', mientras: { postura: 'sentada', mira: 'mesa', mano: 'vaso', gesto: 'un_sorbo_lento' } }, icono: '🍷', donde: lugar, junto_a: 'mesa', postura: 'sentada', dura: '6s' }))
export const saborear = primitivo('saborear', (_quien: Persona, _con: Persona, lugar: Lugar) => ({ se_ve: { donde: 'en {lugar}, sentada a la mesa', alrededor: '{con}, al frente; el vaso, en la mesa', mientras: { postura: 'sentada', mira: '{con}', mano: null, gesto: 'conversar_sentada' } }, icono: '😋', donde: lugar, junto_a: 'mesa', postura: 'sentada', dura: '5s' }))
export const servirse_un_vaso = primitivo('servirse_un_vaso', (_quien: Persona, lugar: Lugar, _cosa: string) => ({ se_ve: { donde: 'en {lugar}, sentada a la mesa', alrededor: '{cosa}, en la mesa', mientras: { postura: 'sentada', mira: 'mesa', mano: 'vaso', gesto: 'servirse' } }, icono: '🍷', donde: lugar, junto_a: 'mesa', postura: 'sentada' }))
export const hacer_el_te = primitivo('hacer_el_te', (_quien: Persona, lugar: Lugar) => ({ se_ve: { donde: 'en {lugar}, frente a la estufa', alrededor: 'la tetera hirviendo', mientras: { postura: 'de_pie', mira: 'estufa', mano: null, gesto: 'hacer_te' }, termina: { mano: 'tetera', gesto: null, seg: 1 } }, icono: '🫖', donde: lugar, junto_a: 'estufa', postura: 'de_pie' }))
// (le sirve a la visita y se sirve ella; su taza se la lleva en la mano, a su silla)
export const servir_el_te = primitivo('servir_el_te', (_quien: Persona, lugar: Lugar) => ({ se_ve: { donde: 'en {lugar}, de pie junto a la mesa', alrededor: 'las dos tazas, en la mesa', empieza: { postura: 'de_pie', mira: 'mesa', mano: 'tetera', gesto: null, seg: 1 }, mientras: { gesto: 'servir_te', queda: ['tetera', 'taza'] }, termina: { mano: 'taza', gesto: null, seg: 1 } }, icono: '🫖', donde: lugar, junto_a: 'mesa', postura: 'de_pie' }))
export const tomar_te_sentada = primitivo('tomar_te_sentada', (_quien: Persona, lugar: Lugar, hasta: Cond) => ({ se_ve: { donde: 'en {lugar}, sentada a la mesa', alrededor: 'la tetera y las tazas', mientras: { postura: 'sentada', mira: 'mesa', mano: 'taza', gesto: 'tomar_te' } }, icono: '🫖', donde: lugar, junto_a: 'mesa', mientras: no(hasta), postura: 'sentada', dura: '30m' }))
// (ayudar a quien se marea: se pone a su lado y la toma del brazo —sostener_del_brazo—; después la lleva hasta un mueble
// —llevar_del_brazo—, y la otra, a la vez, se deja llevar —dejarse_llevar—: las dos al paso de la mareada)
// (del brazo, va con ella —la sigue—: si la otra camina hasta otro lugar, quien la lleva también, hasta que la suelta)
export const sostener_del_brazo = primitivo('sostener_del_brazo', (quien: Persona, a: Persona, lugar: Lugar) => ({ se_ve: { donde: 'en {lugar}, al lado de {a}', alrededor: '{a}, mareada, de pie', mientras: { postura: 'de_pie', mira: '{a}', mano: null, gesto: 'sostener_del_brazo', cara: 'preocupada' } }, icono: '🤝', donde: lugar, postura: 'de_pie', dura: '6s', deja: [mundo(quien).sigue.vale(a)] }))
export const llevar_del_brazo = primitivo('llevar_del_brazo', (_quien: Persona, _a: Persona, lugar: Lugar, mueble: string) => ({ se_ve: { donde: 'en {lugar}, al lado de {a}, hacia el mueble', alrededor: '{a}, que se apoya en ella', mientras: { postura: 'de_pie', mira: '{a}', mano: null, gesto: 'llevar_del_brazo', cara: 'preocupada' } }, icono: '🤝', donde: lugar, junto_a: mueble, postura: 'de_pie', dura: '6s' }))
export const dejarse_llevar = primitivo('dejarse_llevar', (_quien: Persona, _con: Persona, lugar: Lugar, mueble: string) => ({ se_ve: { donde: 'en {lugar}, del brazo de {con}, hacia el mueble', alrededor: '{con}, que la sostiene', mientras: { postura: 'de_pie', mira: null, mano: null, gesto: 'dejarse_llevar', cara: 'mareada' } }, icono: '🥴', donde: lugar, junto_a: mueble, postura: 'de_pie', dura: '6s' }))
export const levantarse_mareada = primitivo('levantarse_mareada', (_quien: Persona, lugar: Lugar) => ({ se_ve: { donde: 'en {lugar}, junto a la mesa', alrededor: 'la silla', mientras: { postura: 'de_pie', mira: null, mano: null, gesto: 'levantarse_mareada', cara: 'mareada' } }, icono: '🥴', donde: lugar, postura: 'de_pie', dura: '6s' }))
// (sentarla: las dos a la vez, de espaldas al mueble —sentarse_ayudada, la mareada; ayudar_a_sentarse, quien la sostiene hasta que queda sentada—)
export const sentarse_ayudada = primitivo('sentarse_ayudada', (_quien: Persona, _con: Persona, lugar: Lugar, mueble: string) => ({ se_ve: { donde: 'en {lugar}, en el mueble', alrededor: '{con}, que la sostiene', mientras: { postura: 'sentada', mira: null, mano: null, gesto: 'sentarse_ayudada', cara: 'mareada' } }, icono: '🥴', donde: lugar, junto_a: mueble, postura: 'sentada', dura: '6s' }))
export const ayudar_a_sentarse = primitivo('ayudar_a_sentarse', (quien: Persona, _a: Persona, lugar: Lugar, mueble: string) => ({ se_ve: { donde: 'en {lugar}, al lado de {a}, junto al mueble', alrededor: '{a}, que se sienta apoyada en ella', mientras: { postura: 'de_pie', mira: '{a}', mano: null, gesto: 'ayudar_a_sentarse', cara: 'preocupada' } }, icono: '🤝', donde: lugar, junto_a: mueble, postura: 'de_pie', dura: '6s', deja: [mundo(quien).sigue.vale('nadie')] }))
export const descansar_mareada = primitivo('descansar_mareada', (_quien: Persona, lugar: Lugar) => ({ se_ve: { donde: 'en {lugar}, en el sofá', alrededor: 'el sofá', mientras: { postura: 'sentada', mira: null, mano: null, gesto: 'descansar_mareada', cara: 'mareada' } }, icono: '🥴', donde: lugar, junto_a: 'sofa', postura: 'sentada', dura: '3s' }))
export const acudir = primitivo('acudir', (_quien: Persona, _a: Persona, lugar: Lugar) => ({ se_ve: { donde: 'en {lugar}, junto a {a}', alrededor: '{a}, mareada', mientras: { postura: 'agachada', mira: '{a}', mano: null, gesto: 'cuidar_de_rodillas', cara: 'preocupada' } }, icono: '😟', donde: lugar, junto_a: 'sofa', postura: 'agachada', dura: '3s' }))
// (separarse a medio camino: quien la llevaba la suelta —soltar_del_brazo—, la mareada se detiene un momento —detenerse_mareada—, y
// quien se queda la mira irse —mirar_irse—)
export const soltar_del_brazo = primitivo('soltar_del_brazo', (quien: Persona, _a: Persona, lugar: Lugar) => ({ se_ve: { donde: 'en {lugar}, frente a {a}', alrededor: '{a}, mareada, de pie', mientras: { postura: 'de_pie', mira: '{a}', mano: null, gesto: 'acudir_preocupada', cara: 'preocupada' } }, icono: '🤝', donde: lugar, postura: 'de_pie', dura: '9s', deja: [mundo(quien).sigue.vale('nadie')] }))
export const detenerse_mareada = primitivo('detenerse_mareada', (_quien: Persona, _con: Persona, lugar: Lugar) => ({ se_ve: { donde: 'en {lugar}, frente a {con}', alrededor: '{con}, que la suelta', mientras: { postura: 'de_pie', mira: '{con}', mano: null, gesto: 'detenerse_mareada', cara: 'mareada' } }, icono: '🥴', donde: lugar, postura: 'de_pie', dura: '12s' }))
export const mirar_irse = primitivo('mirar_irse', (_quien: Persona, _a: Persona, lugar: Lugar) => ({ se_ve: { donde: 'en {lugar}, donde se separaron', alrededor: 'el camino; {a}, que se va', mientras: { postura: 'de_pie', mira: '{a}', mano: null, gesto: 'mirar_irse', cara: 'triste' } }, icono: '👋', donde: lugar, postura: 'de_pie', dura: '3m' }))
// (tres vasos, un cuarto de hora; después, el mareo: hasta que se va)
export const tomar_hasta_marearse = receta('tomar_hasta_marearse', (quien: Persona, lugar: Lugar, deja: Cond, hasta: Cond) => ({ icono: '🍷', pasos: { toma: tomar_cordial(quien, lugar, deja), marea: marearse(quien, lugar, hasta) } }))
export const llorar_a_la_mesa = primitivo('llorar_a_la_mesa', (_quien: Persona, lugar: Lugar) => ({ se_ve: { donde: 'en {lugar}, sentada a la mesa', alrededor: 'la mesa, la pieza vacía', empieza: { postura: 'sentada', mira: 'mesa', mano: null, gesto: null, seg: 2 }, mientras: { gesto: 'llorar_a_la_mesa' } }, icono: '😭', donde: lugar, junto_a: 'mesa', postura: 'sentada', dura: '30m' }))
export const sentarse_a_esperar = receta('sentarse_a_esperar', (quien: Persona, lugar: Lugar, hasta: Cond) => ({ icono: '🪑', pasos: { va: ir_a(quien, lugar), espera: esperar_sentada(quien, lugar, hasta) } }))
export const esperar_en_la_ventana = primitivo('esperar_en_la_ventana', (_quien: Persona, lugar: Lugar, hasta: Cond) => ({ se_ve: { donde: 'en {lugar}, de pie frente a la ventana', alrededor: 'el camino, afuera', mientras: { postura: 'de_pie', mira: 'ventana', mano: null, gesto: 'esperar_nerviosa' } }, icono: '🪟', donde: lugar, junto_a: 'ventana', mientras: no(hasta), postura: 'de_pie', dura: '1h' }))
export const ir_a_esperar_en_la_ventana = receta('ir_a_esperar_en_la_ventana', (quien: Persona, lugar: Lugar, hasta: Cond) => ({ icono: '🪟', pasos: { va: ir_a(quien, lugar), espera: esperar_en_la_ventana(quien, lugar, hasta) } }))
// (no está donde creía: la busca, no la encuentra, arrima el banquito, se sube, y ahí la ve y la saca)
export const ir_a_sacar = receta('ir_a_sacar', (quien: Persona, lugar: Lugar, cosa: string) => ({ icono: '🍾', pasos: { va: ir_a(quien, lugar), busca: buscar_en_las_repisas(quien, lugar, cosa), sube: subirse_al_banquito(quien, lugar), saca: buscar_arriba(quien, lugar, cosa) } }))
export const volver_a_llorar = receta('volver_a_llorar', (quien: Persona, lugar: Lugar) => ({ icono: '😭', pasos: { va: ir_a(quien, lugar), llora: llorar_a_la_mesa(quien, lugar) } }))
export const ir_de_visita = receta('ir_de_visita', (quien: Persona, a: Persona, casa: Lugar) => ({ icono: '🫖', pasos: { va: ir_a(quien, casa), toma: tomar_te(quien, a, casa) } }))
// (salir corriendo a la pieza, y echarse a llorar)
export const huir_a_llorar = receta('huir_a_llorar', (quien: Persona, pieza: Lugar) => ({ icono: '😭', pasos: { va: correr_a(quien, pieza), llora: llorar_en_la_cama(quien, pieza) } }))

// (ir a contarle algo a alguien: ir adonde está, y charlar con él)
export const ir_a_hablar_con = receta('ir_a_hablar_con', (quien: Persona, otro: Persona) => ({ se_ve: ['{quien} va hasta donde está {otro}', 'llega a su mismo lugar', 'conversan'], icono: '💬', pasos: { va: ir_a(quien, mundo(otro).lugar), habla: charlar(quien, otro) } }))

// ACOMPAÑAR: ir con otra, adonde vaya —la sigue: el mundo la lleva con ella—, mientras ella siga en lo suyo («mientras»:
// esta_haciendo('diana', ir_a_clases_por)), hasta que se cumpla «hasta» (llegaron a la escuela: se cumplió). Termina
// también si se separan o quien acompaña se suelta; y, como cualquier cosa, si le aparece algo más importante (la cena):
// entonces se suelta (si_se_deja). Una receta: seguir, esperar, dejar de seguir
export const acompañar = receta('acompañar', (quien: Persona, otra: Persona, hasta: Cond, mientras: Cond) => ({ se_ve: ['{quien} está en el mismo lugar que {otra}', '{quien} se pone a seguir a {otra}', 'van juntas: cada vez que {otra} cambia de lugar, {quien} también, al mismo', 'al final, {quien} deja de seguirla'],
  icono: '👣',
  pide: ve(quien, otra),
  pasos: {
    va: seguir(quien, otra),
    con: esperar(quien, o(hasta, no(mientras), no(ve(quien, otra)), mundo(quien).sigue.no_es(otra))),
    suelta: dejar_de_seguir(quien),
  },
  cumplido: hasta,
  si_se_deja: [mundo(quien).sigue.vale('nadie')],
}))

// ---------------------------------------------------------------- entre dos

// PRESTAR y DEVOLVER: la cosa pasa de una a otra, y queda anotado cuánto le debe (prestado): Diana le presta un libro
// a Ana; Ana se lo devuelve. Estando juntas, hasta que pasa de mano: si la otra se va antes, no se entrega
export const prestar = primitivo('prestar', (quien: Persona, a: Persona, cosa: string, n: number) => ({ se_ve: { donde: 'donde están las dos', alrededor: '{a}, de frente', empieza: { postura: 'de_pie', mira: '{a}', mano: '{cosa}', gesto: null, seg: 5 }, mientras: { gesto: 'entregar' } }, icono: '🤲', postura: 'de_pie', juntos: a, la_otra: 'recibir',
  pide: y(ve(quien, a), hay(quien, cosa).gte(n)), deja: [mueve(cosa, n, quien, a), prestado(quien, a, cosa).suma(n)] }))
// LLEVAR DE LA CUERDA a un individuo —una vaca—: se le pone la cuerda (guiar: va con quien la lleva), se la lleva, y
// se la suelta donde va. Si se deja a medias, queda donde está (no se va con ella a otra parte)
export const guiar = primitivo('guiar', (quien: Persona, cual: string) => ({ se_ve: { donde: 'donde está {cual}', alrededor: '{cual}, quieta', empieza: { postura: 'de_pie', mira: '{cual}', mano: 'cuerda', gesto: null, seg: 5 }, mientras: { gesto: 'atar_la_cuerda' } },
  icono: '🪢', postura: 'de_pie', dura: '1m', pide: donde(cual).es(mundo(quien).lugar), deja: [donde(cual).vale(quien)] }))
export const soltar_la_cuerda = primitivo('soltar_la_cuerda', (quien: Persona, cual: string) => ({ se_ve: { donde: 'donde la deja', alrededor: '{cual}, con la cuerda puesta', mientras: { postura: 'de_pie', mira: '{cual}', mano: 'cuerda', gesto: 'soltar_la_cuerda' }, termina: { mano: null, gesto: null, seg: 5 } },
  icono: '🪢', postura: 'de_pie', dura: '30s', pide: donde(cual).es(quien), deja: [donde(cual).vale(mundo(quien).lugar)] }))
export const llevar_de_la_cuerda = receta('llevar_de_la_cuerda', (quien: Persona, cual: string, a: Lugar) => ({
  pasos: { va: ir_a(quien, donde(cual)), ata: guiar(quien, cual), lleva: ir_a(quien, a), suelta: soltar_la_cuerda(quien, cual) },
  si_se_deja: [si(donde(cual).es(quien), donde(cual).vale(mundo(quien).lugar))],
}))
// VENDER un individuo: lo miran juntos, acuerdan el precio y le pasa la cuerda; pasa a ser de otro, que se lo lleva
export const vender = primitivo('vender', (quien: Persona, cual: string, a: Persona) => ({ se_ve: { donde: 'donde están los dos, con {cual}', alrededor: '{a}, de frente; {cual}, al lado, atada de la cuerda', empieza: { postura: 'de_pie', mira: '{cual}', mano: 'cuerda', gesto: null, seg: 10 }, mientras: { mira: '{a}', gesto: 'hablar' }, termina: { gesto: 'entregar', seg: 5 } },
  icono: '🤝', postura: 'de_pie', dura: '2m', pide: y(ve(quien, a), dueño(cual).es(quien), o(donde(cual).es(quien), donde(cual).es(mundo(quien).lugar))), deja: [dueño(cual).vale(a), donde(cual).vale(a)] }))
// REGALAR: le da algo, para que se lo quede; si le gusta —sus gustos: gustosDe—, la quiere un poco más. La otra lo recibe
export const regalar = primitivo('regalar', (quien: Persona, a: Persona, cosa: string, n: number) => ({ se_ve: { donde: 'donde están las dos', alrededor: '{a}, de frente', empieza: { postura: 'de_pie', mira: '{a}', mano: '{cosa}', gesto: null, seg: 5 }, mientras: { gesto: 'entregar' } }, icono: '🎁', postura: 'de_pie', juntos: a, la_otra: 'recibir',
  pide: y(ve(quien, a), hay(quien, cosa).gte(n)), deja: [mueve(cosa, n, quien, a), si(le_gusta(a, cosa), quiere(a, quien).suma(1)), si(no(le_gusta(a, cosa)), entre(quien, a, 'no_le_gusto_el_regalo').deja)] }))
// (y si no le gustó, quien regaló se da cuenta: entre(quien, a, 'no_le_gusto_el_regalo'))
// (ir a regalarle algo a alguien: va a buscarla donde esté)
export const ir_a_regalar = receta('ir_a_regalar', (quien: Persona, a: Persona, cosa: string, n: number) => ({ pasos: { va: ir_a(quien, mundo(a).lugar), da: regalar(quien, a, cosa, n) } }))
// ENTREGAR: pasarle algo que lleva, sin más —el balde de leche, la leña—: no es un regalo. La otra lo recibe
export const entregar = primitivo('entregar', (quien: Persona, a: Persona, cosa: string, n: number) => ({ se_ve: { donde: 'donde están las dos', alrededor: '{a}, de frente', empieza: { postura: 'de_pie', mira: '{a}', mano: '{cosa}', gesto: null, seg: 5 }, mientras: { gesto: 'entregar' } }, icono: '🤲', postura: 'de_pie', juntos: a, la_otra: 'recibir',
  pide: y(ve(quien, a), hay(quien, cosa).gt(0)), deja: [mueve(cosa, n, quien, a)] }))
export const devolver = primitivo('devolver', (quien: Persona, a: Persona, cosa: string, n: number) => ({ se_ve: { donde: 'donde están las dos', alrededor: '{a}, de frente', empieza: { postura: 'de_pie', mira: '{a}', mano: '{cosa}', gesto: null, seg: 5 }, mientras: { gesto: 'entregar' } }, icono: '🤲', postura: 'de_pie', juntos: a, la_otra: 'recibir',
  pide: y(ve(quien, a), prestado(a, quien, cosa).gte(n), hay(quien, cosa).gte(n)), deja: [mueve(cosa, n, quien, a), prestado(a, quien, cosa).resta(n)] }))
// RECIBIR: la otra mitad de prestar y devolver —de a dos—: quien recibe se queda, de frente, con las manos estiradas, hasta
// que la cosa le pasa a las manos (la mueve quien la da, al terminar), y queda con ella en la mano (dura unos segundos
// más que dar: lo último, ya con la cosa)
export const recibir = primitivo('recibir', (quien: Persona, de: Persona, _cosa: string, _n: number) => ({ se_ve: { donde: 'donde están las dos', alrededor: '{de}, de frente, con {cosa} en la mano', mientras: { postura: 'de_pie', mira: '{de}', mano: null, gesto: 'recibir' }, termina: { mano: '{cosa}', gesto: null, seg: 5 } }, icono: '🤲', postura: 'de_pie', juntos: de, opcion: 'Recibir lo que trae {de}',
  pide: ve(quien, de) }))
// PERDONAR: quien estaba ofendida con otra, ya no (molesta: cuesta; quien se lo pide, lo pide —pedir_perdon—). Es la otra
// mitad de pedir perdón: las dos, de frente, a la vez (juntos)
export const perdonar = primitivo('perdonar', (quien: Persona, otra: Persona) => ({ se_ve: { donde: 'donde están las dos', alrededor: '{otra}, de frente, esperando', empieza: { postura: 'de_pie', mira: '{otra}', mano: null, gesto: null, seg: 20 }, mientras: { gesto: 'perdonar' } }, icono: '🕊', molesta: 1, molesta_segun: { generoso: -1, rencoroso: 3, orgulloso: 1 }, opcion: 'Perdonar a {otra}', postura: 'de_pie', dura: '1m',
  juntos: otra, pide: y(ve(quien, otra), ofendida_con(quien, otra)), deja: [ofendida_con(quien, otra).olvida] }))
// PEDIR PERDÓN: pedirle perdón a quien está ofendida con ella, de frente; la otra decide si la perdona —su mitad,
// perdonar: su regla, cuánto la quiere y cuánto le cuesta perdonar; Ana, la jugadora—. Si no, queda sabiendo que no quiso
export const pedir_perdon = primitivo('pedir_perdon', (quien: Persona, otra: Persona) => ({ se_ve: { donde: 'donde están las dos', alrededor: '{otra}, de frente, escuchándola', empieza: { postura: 'de_pie', mira: '{otra}', mano: null, gesto: null, seg: 5 }, mientras: { gesto: 'pedir_perdon' } }, icono: '🙇',
  pide: y(ve(quien, otra), ofendida_con(otra, quien)), juntos: otra, la_otra: 'perdonar', postura: 'de_pie', dura: '1m' }))

// (las recetas: la visita llega —aparece cerca, va a la puerta y espera que le abran—; quien la atiende pone el té, va por
// el cordial cuando le dicen que sí, lo sirve, conversa mientras se hace el té, lo hace y lo sirve; la visita toma tres
// vasos y se marea; se va tambaleándose —se levanta, la otra la toma del brazo y la sienta en el sofá, se levanta otra vez,
// salen juntas, del brazo, hasta el puente—; la otra se queda en el puente, mirándola irse)
export const llegar_de_visita = receta('llegar_de_visita', (quien: Persona, cerca: Destino, a: Lugar, hasta: Cond) => ({ icono: '🚶', pasos: { acerca: ir_a(quien, cerca), llega: ir_a(quien, a), espera: esperar_en_el_umbral(quien, a, hasta) } }))
// (abrirle a quien llega: corre a la puerta y la atiende hasta que la hace pasar)
export const correr_a_abrir = receta('correr_a_abrir', (quien: Persona, lugar: Lugar, hasta: Cond) => ({ icono: '🏃', pasos: { va: correr_a(quien, lugar), abre: abrir_la_puerta(quien, lugar), atiende: atender_la_puerta(quien, lugar, hasta) } }))
export const llevar_a_la_mesa = receta('llevar_a_la_mesa', (quien: Persona, lugar: Lugar, cosa: string) => ({ icono: '🥛', pasos: { saca: sacar_de_la_alacena(quien, lugar, cosa), pone: poner_en_la_mesa(quien, lugar, cosa) } }))
export const atender_con_te = receta('atender_con_te', (quien: Persona, visita: Persona, lugar: Lugar, donde: Lugar, cosa: string, quiere: Cond, hasta: Cond) => ({ icono: '🫖', pasos: {
  va: ir_a(quien, lugar), pone: poner_el_te(quien, lugar), pregunta: quedarse(quien, quiere), vaso: llevar_a_la_mesa(quien, lugar, 'vaso'), busca: ir_a_sacar(quien, donde, cosa), vuelve: ir_a(quien, lugar),
  sirve: servir_un_vaso(quien, visita, lugar, cosa), charla: esperar_el_te(quien, visita, lugar), tazas: llevar_a_la_mesa(quien, lugar, 'tazas'), hace: hacer_el_te(quien, lugar), sirve_te: servir_el_te(quien, lugar), toma: tomar_te_sentada(quien, lugar, hasta) } }))
// (un vaso: un sorbo, y otro, y otro; el primero, para probarlo)
export const tomar_a_sorbos = receta('tomar_a_sorbos', (quien: Persona, con: Persona, lugar: Lugar) => ({ icono: '🍷', pasos: { prueba: tomar_un_sorbo(quien, lugar), saborea: saborear(quien, con, lugar), otro: tomar_un_sorbo(quien, lugar), comenta: saborear(quien, con, lugar), ultimo: tomar_un_sorbo(quien, lugar) } }))
export const tomar_a_tragos = receta('tomar_a_tragos', (quien: Persona, con: Persona, lugar: Lugar) => ({ icono: '🍷', pasos: { uno: tomar_un_trago(quien, lugar), escucha: saborear(quien, con, lugar), otro: tomar_un_trago(quien, lugar) } }))
export const tomar_despacio = receta('tomar_despacio', (quien: Persona, con: Persona, lugar: Lugar) => ({ icono: '🍷', pasos: { uno: tomar_un_sorbo_lento(quien, lugar), mira: saborear(quien, con, lugar), otro: tomar_un_sorbo_lento(quien, lugar) } }))
export const tomar_tres_vasos = receta('tomar_tres_vasos', (quien: Persona, con: Persona, lugar: Lugar, cosa: string, hasta: Cond) => ({ icono: '🍷', pasos: {
  uno: tomar_a_sorbos(quien, con, lugar), pausa: conversar_sentada(quien, con, lugar), sirve: servirse_un_vaso(quien, lugar, cosa), dos: tomar_a_tragos(quien, con, lugar),
  pausa2: conversar_sentada(quien, con, lugar), sirve2: servirse_un_vaso(quien, lugar, cosa), tres: tomar_despacio(quien, con, lugar), marea: marearse(quien, lugar, hasta) } }))
export const irse_tambaleando = receta('irse_tambaleando', (quien: Persona, con: Persona, lugar: Lugar, por: Lugar, a: Destino, hasta: Cond) => ({ icono: '🥴', pasos: { levanta: levantarse_mareada(quien, lugar), del_brazo: dejarse_llevar(quien, con, lugar, 'sofa'), se_sienta: sentarse_ayudada(quien, con, lugar, 'sofa'), descansa: repetir(descansar_mareada(quien, lugar), no(hasta)), otra_vez: levantarse_mareada(quien, lugar), sale: dejarse_llevar(quien, con, lugar, 'umbral'), camina: ir_a(quien, por), se_detiene: detenerse_mareada(quien, con, por), va: ir_a(quien, a) } }))
export const acompañar_del_brazo = receta('acompañar_del_brazo', (quien: Persona, a: Persona, lugar: Lugar, por: Lugar, hasta: Cond) => ({ icono: '🤝', pasos: { sostiene: sostener_del_brazo(quien, a, lugar), lleva: llevar_del_brazo(quien, a, lugar, 'sofa'), sienta: ayudar_a_sentarse(quien, a, lugar, 'sofa'), acude: repetir(acudir(quien, a, lugar), no(hasta)), la_para: sostener_del_brazo(quien, a, lugar), sale: llevar_del_brazo(quien, a, lugar, 'umbral'), camina: esperar(quien, mundo(a).lugar.es(por)), suelta: soltar_del_brazo(quien, a, por), mira: mirar_irse(quien, a, por) }, si_se_deja: [mundo(quien).sigue.vale('nadie')] }))

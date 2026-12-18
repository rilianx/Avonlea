// LAS EQUIVALENCIAS: cada cosa que el planificador del juego sabe hacer (src/js/58-fichas-y-planificador.js: sus
// acciones, sus metas, sus favores y su estado), y cómo está en el lenguaje (docs/lenguaje/). Lo lee y lo revisa
// tools/mundo/inventario.js, que saca del juego la lista de verdad: si el juego gana algo que no está aquí, avisa.
// Cada entrada es una de tres:
//   esta: [...]     ya está en el lenguaje: los verbos (o lo que lo hace) que lo hacen
//   arma: '…'       se escribe con lo que el lenguaje ya tiene (contenido: un primitivo, una receta, una charla…)
//   falta: [...]    necesita una pieza que el lenguaje todavía no tiene (las piezas, abajo)
// y, si hace falta, nota: '…'.

// LAS PIEZAS QUE FALTAN: lo general, no una acción en particular. Cada una, cuando esté, deja escribir varias cosas.
const piezas = {
  rasgos: 'el carácter y los gustos de cada uno (generoso, sensible, severo; le gustan las flores, lo hecho a mano) y las etiquetas de las cosas (comida, adorno, lectura): para que un regalo guste, una disculpa pese más, un pedido se acepte',
  saber: 'lo que cada uno sabe —noticias: que se vendió la vaca—, y que conversar lo pase de uno a otro (hoy está «vio», para las cosas que se notan)',
  estado_de_persona: 'estados de cada persona que no son números: enfermo, castigado, con el pelo teñido, sabe la lección',
  individuos: 'cosas con nombre propio, que se siguen de una en una: la vaca Dolly, que alguien lleva de la cuerda, que se vende a alguien (hoy las cosas son cantidades: tres vacas)',
  estaciones: 'las estaciones del año: patinar en invierno, el picnic en verano (hoy el tiempo es el día, la hora y el día de la semana)',
}

// LAS ACCIONES del planificador (verbs())
const verbos = {
  ir: { esta: ['ir_a'] },
  tomar: { esta: ['tomar'] },
  recoger: { esta: ['tomar', 'recoger_huevos'], nota: 'lo que queda para recoger, cosas en el lugar que repone un proceso (los huevos)' },
  dar: { falta: ['rasgos'], nota: 'pasar una cosa de uno a otro ya se escribe (con(q).x.suma(-1), con(otro).x.suma(1)); que el regalo guste —y suba el cariño— necesita los gustos' },
  vender: { falta: ['individuos'], nota: 'vender la vaca: es una vaca en particular, y quien la compra' },
  cambiar: { arma: 'un primitivo en la tienda, abierta (tiempo.hora), que da una cosa y recibe otra; los precios, contenido' },
  comprar: { arma: 'un primitivo en la tienda, abierta, que suma la cosa y la anota en la libreta (una cosa: lo que se debe)' },
  conversar: { falta: ['saber'], nota: 'las charlas ya existen; lo que falta es que pasen noticias de uno a otro' },
  disculparse: { falta: ['rasgos'], nota: 'pedir_perdon ya está (pedir + perdonar: la otra decide); falta que pese más si el otro es sensible o generoso' },
  interceder: { arma: 'una charla con alguien que sube cuánto quiere a un tercero (quiere(otro, por).suma(1))' },
  visitar: { esta: ['visitar', 'visitar_a_la_sra_lynde'] },
  devolver: { esta: ['devolver'], nota: 'devuelve lo prestado: baja prestado(de, a, cosa)' },
  jurar: { arma: 'una charla entre Ana y Diana, con cariño alto, que deja un hecho para siempre y el cariño en 5' },
  perdonar: { esta: ['perdonar', 'pedir_perdon'], nota: 'borra la ofensa (ofendida_con); pedir_perdon se lo pide, y la otra decide' },
  cuidar: { falta: ['estado_de_persona'], nota: 'cuidar a un enfermo: estar enfermo, y mejorarse' },
  subir_calesa: { esta: ['subir'] },
  leer_cuento: { arma: 'una charla (o un primitivo de conversar) de Ana y Diana: el club de cuentos' },
  felicitar: { arma: 'una charla' },
  consolar: { arma: 'una charla' },
  merendar: { arma: 'un primitivo de conversar, al aire libre, que gasta la canasta' },
  pedir: { esta: ['dar_recado'], nota: 'quien recibe decide (aceptaDe: cuánto quiere a quien pide, si le manda, cuánto le molesta, qué está haciendo); si no, quien pidió se entera (no_quiso)' },
  quehacer: { esta: ['lavar_platos', 'barrer'], nota: 'poner la mesa: contenido' },
  alimentar: { esta: ['dar_de_comer'] },
  estudiar: { esta: ['estudiar'] },
  recitar: { arma: 'un primitivo en la escuela, si sabe la lección (un hecho), que deja un hecho' },
  rezar: { esta: ['rezar'] },
  adornar: { arma: 'un primitivo que gasta un ramo y deja un hecho (el sombrero adornado)' },
  remar: { arma: 'un primitivo en el estanque de los Barry' },
  nombrar: { esta: ['nombrar (en las escenas: <<nombrar(…)>>)'], nota: 'como acción de Ana fuera de una escena: un primitivo que nombra' },
  escribir_carta: { arma: 'un primitivo en casa que hace una carta (una cosa)' },
  enviar_carta: { arma: 'un primitivo en la tienda (el correo) que gasta la carta y deja un hecho' },
  leer: { esta: ['leer'] },
  escribir_cuento: { arma: 'un primitivo en casa que hace un cuento (una cosa)' },
  ensayar: { arma: 'un primitivo (el concierto)' },
  actuar: { arma: 'un primitivo (el concierto), que deja un hecho' },
  decorar_sala: { arma: 'un primitivo en la sala, que deja un hecho' },
  hacer_heno: { arma: 'un primitivo en el campo de heno, que hace heno (una cosa)' },
  sembrar: { arma: 'un primitivo en la huerta (las lechugas: ya crecen con un proceso)' },
  regar: { esta: ['regar'] },
  patinar: { falta: ['estaciones'], nota: 'en el estanque helado, en invierno' },
  trineo: { falta: ['estaciones'], nota: 'en la colina, con nieve' },
  pedir_permiso: { arma: 'dar_recado(ana, marilla, dar_permiso(…)): Marilla decide con su regla (aceptaDe); dar_permiso deja el permiso como un hecho' },
  cortar_pelo: { falta: ['estado_de_persona'], nota: 'el pelo de Ana: teñido, corto' },
  trepar: { arma: 'un primitivo (el tejado, el desafío)' },
  guiar: { falta: ['individuos'], nota: 'llevar una vaca de la cuerda' },
  soltar: { falta: ['individuos'], nota: 'dejar la vaca en el corral o el potrero' },
  // (las que salen de las recetas de las cosas: hace)
  coser: { esta: ['coser'], nota: 'que haga un vestido con un corte de tela: deja con(q).vestido +1 (contenido)' },
  batir: { esta: ['batir_mantequilla'] },
  preparar: { arma: 'un primitivo en la cocina que hace la canasta (una cosa)' },
  cocinar: { esta: ['cocinar'], nota: 'con receta —tarta, compota—: un primitivo que gasta los ingredientes y hace el plato (contenido)' },
}

// LAS METAS del planificador (G): una condición sobre el estado. En el lenguaje, una búsqueda (busca: objetivo y con
// qué verbos) o una condición en la vida de alguien; están si el estado que preguntan está
const metas = {
  tener: { arma: "con(q).x.gte(n)" },
  dinero: { arma: "con(q).dolares.gte(n) (el dinero, una cosa)" },
  regalo_gusto: { falta: ['rasgos'] },
  reconciliar: { arma: 'y(no(ofendida_con(a, b)), no(ofendida_con(b, a)))' },
  intercede: { arma: 'un hecho que deja la charla de interceder' },
  rel_min: { esta: ["quiere(a, b).gte(n)"] },
  estar_en: { esta: ['mundo(q).lugar.es(l)', 'quedarse'] },
  vaca_en: { falta: ['individuos'] },
  vaca_vendida: { falta: ['individuos'] },
  conoce: { falta: ['saber'] },
  paseo: { esta: ['acompañar', 'pasear'] },
  quehaceres: { esta: ["hizo(q, lavar_platos)"] },
  alimentados: { esta: ["hizo(q, dar_de_comer)"] },
  visitar: { esta: ["hizo(q, visitar)"] },
  devuelto: { esta: ['prestado(de, a, cosa).lte(0)'] },
  amigas: { arma: 'un hecho para siempre (lo deja la charla de jurar)' },
  paces: { arma: 'y(no(ofendida_con(a, b)), no(ofendida_con(b, a)))' },
  sano: { falta: ['estado_de_persona'] },
  recito: { arma: 'hizo(q, recitar)' },
  rezo: { esta: ["hizo(q, rezar)"] },
  adornado: { arma: 'un hecho' },
  remo: { arma: 'hizo(q, remar)' },
  nombres: { esta: ['los nombres que pone Ana (nombrar, nombrables)'] },
  regañado: { arma: 'un hecho que deja una charla de regañar' },
  carta: { arma: 'un hecho (la carta enviada)' },
  leido: { esta: ["hizo(q, leer)"] },
  club: { arma: 'hizo(q, leer_cuento)' },
  concierto: { arma: 'un hecho' },
  sala: { arma: 'un hecho (la sala decorada)' },
  felicitar: { arma: 'dichas.<charla>' },
  consolado: { arma: 'dichas.<charla>' },
  huerta: { arma: 'cosas en la huerta (lo sembrado)' },
  patinar: { falta: ['estaciones'] },
  trineo: { falta: ['estaciones'] },
  picnic: { arma: 'un hecho (la merienda)' },
  teñido: { falta: ['estado_de_persona'] },
  pelo_corto: { falta: ['estado_de_persona'] },
  desafio: { arma: 'un hecho' },
  llevar: { esta: ['acompañar', 'subir'] },
  acompana: { esta: ['acompañar'] },
  te_con: { arma: 'dar_recado con vence, de un verbo que pide la hora (tiempo.hora): el invitado acepta o no (aceptaDe)' },
  regalar_cosa: { arma: 'un hecho que deja dar' },
}

// LOS FAVORES (lo que se le puede pedir a otro): todos son un recado (dar_recado) que el otro acepta o no
const favores = {
  pasear: { arma: 'dar_recado(q, otra, acompañar(otra, q, …)): ir con quien pide, si acepta' },
  venir: { arma: 'dar_recado de ir_a + esperar a una hora (el té en la casa parroquial), si acepta' },
  prestar: { esta: ['prestar'], nota: 'la cosa pasa a la otra y queda anotado: prestado(de, a, cosa); pedirlo: dar_recado + aceptaDe' },
  curar: { falta: ['estado_de_persona'], nota: 'el médico: pedírselo ya se escribe (dar_recado + aceptaDe)' },
  quehaceres: { esta: ['dar_recado', 'barrer'], nota: 'Marilla se lo pide a Ana; si Ana está leyendo, no quiere, y Marilla barre ella' },
  llevar: { esta: ['dar_recado', 'llevar'] },
  traer: { esta: ['dar_recado', 'recoger_huevos', 'entrar_lena'] },
  vender_vaca: { falta: ['individuos'] },
  encerrar_vaca: { falta: ['individuos'] },
  interceder: { arma: 'dar_recado(q, a, lo que pide para otro): a decide con su regla (aceptaDe), que puede mirar cuánto quiere a quien pide' },
}

// EL ESTADO del planificador (wmNow()): cada parte, dónde está en el lenguaje
const estado = {
  t: { esta: ['tiempo (día, hora, semana)'] },
  pos: { esta: ['mundo(q).lugar'], nota: '«p:quien» del planificador —afuera, donde está alguien— es mundo(otro).lugar' },
  invs: { esta: ['cosas: con(q)'] },
  cows: { falta: ['individuos'] },
  rel: { esta: ['quiere(a, b)'] },
  ofensa: { esta: ['ofendida_con(a, b)'], nota: 'entre(a, b, que): un hecho entre dos; ofender lo deja, perdonar lo borra; motivo(…): por qué' },
  know: { falta: ['saber'] },
  follow: { esta: ['mundo(q).sigue'] },
  facts: { esta: ['hechos', 'hizo', 'dichas'] },
  stock: { arma: 'cosas en el lugar, que repone un proceso' },
  sick: { falta: ['estado_de_persona'] },
}

// (los nombres que el juego y el lenguaje llaman distinto)
const alias = {
  cosas: { libro: 'libro (una clase: «La dama de Shalott», «Ben-Hur»…)', lena: 'lena' },
  lugares: { lago: 'estanque_barry', hotel_ws: 'hotel_white_sands', playa_ws: 'playa' },
}

module.exports = { piezas, verbos, metas, favores, estado, alias }

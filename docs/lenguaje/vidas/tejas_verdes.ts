// Tejas Verdes, todos los días: lo que hacen Ana, Marilla, Matthew y Diana cuando nada los ocupa (el juego chico del
// tablero: tools/mundo/). Cada uno tiene su vida: elegir, una y otra vez, lo que corresponde a esa hora.
// - Las acciones dicen dónde se hacen (si no está ahí, primero va), junto a qué, en qué postura y con qué: lo que el
//   dibujo necesita. Lo que dura, dura.
// - En cada momento se elige lo de más prioridad que se pueda; entre lo de igual prioridad, al azar, por peso: así no
//   todos los días son iguales. Si mientras hace algo se vuelve posible algo más importante (la hora de comer, que
//   llegó Diana), deja lo que hacía y hace eso. Dejar algo a medias no es grave: elige otra cosa.
// - Las prioridades: 9 dormir · 8 comer · 7 la escuela · 6 lo que no puede esperar (ordeñar, cocinar) · 5 estar con
//   alguien que llegó · 4 lo que falta en la casa (leña) · 3 los quehaceres · 1 lo libre · 0 descansar (siempre se
//   puede: nadie se queda sin nada que hacer)
// - Las cosas existen, en un lugar o con alguien: el pan y los platos en la cocina, la leña en el granero (y la que
//   entraron, junto a la estufa), los huevos en el gallinero hasta que alguien los trae, la leche con Matthew hasta que
//   la deja en la cocina, los libros de Ana en su pieza. Las acciones las piden, las gastan y las dejan; lo que usan
//   —el libro para leer— tiene que estar a mano. Las manos son dos: con un libro en la mano no se carga leña. Se hace lo que hace falta: no se lava si no hay platos sucios, no se amasa si queda
//   pan, alguien entra leña cuando se acaba. Junto a cada mueble caben tantos (el fregadero, uno; la mesa, cuatro).
//   Algunas cosas pasan solas: las gallinas ponen a las seis, y se junta ropa sucia.
// - Lo que se deja a medias, se retoma: le falta lo que le faltaba (el motor lo recuerda ese día).
// - Los recados: Marilla le pide a Ana que traiga los huevos (o, el sábado, que barra), y a Matthew que entre leña.
//   No espera: queda en la lista del otro, que lo hace cuando puede —Ana, después de la escuela—, o vence y no pasa
//   nada. Si la jugadora maneja a Ana, lo ve como un recado que puede hacer o no.
// - Juntas: las mañanas de clases, Ana y Diana quedan de encontrarse en el Sendero de los Abedules, como en el libro,
//   y siguen juntas (Ana acompaña a Diana), si lo quedaron la tarde anterior (una charla). Si una no llega —Diana,
//   algunas mañanas, va directo—, la otra la espera
//   hasta casi las ocho y va sola; si Diana cambia de planes en el camino, Ana sigue sola.
import { aceptaDe, como_esta, manos_libres, individuosDe, noticiasDe, entre, es, gustosDe, no_cumplio, ofendida_con, rasgosDe, cosasDe, gestosDe, prestado, elegir, esta_haciendo, hechosDe, hizo, inicioDe, le_manda, mandaDe, mueblesDe, no_quiso, quiere, quiereDe, no, primitivo, procesos, receta, repetir, si, tiempo, tiene_recado, vida, y, o, type Cond } from '../comun/lenguaje'
import { mundo, ve, type Lugar, type Persona } from '../comun/mundo'
import { charlar, acompañar, entregar, llevar_de_la_cuerda, dar_recado, devolver, esperar, guardar, ir_a_regalar, regalar, hacer_recado, ir_a, ir_a_hablar_con, ir_por, llevar, pedir_perdon, poner, prestar, quedarse } from '../comun/verbos'
import { sombrero, traje, type ConSombrero, type ConTrajes, type Perchero, type Traje } from '../comun/estado'
import { dichas } from '../charlas/tejas_verdes.ids'

// ---------------------------------------------------------------- cuándo

const de_noche = (despierta: number, se_acuesta: number) => tiempo.hora.entre(se_acuesta, despierta)
const domingo = tiempo.semana.es('domingo'), lunes = tiempo.semana.es('lunes'), martes = tiempo.semana.es('martes'), sabado = tiempo.semana.es('sabado')
const dia_de_semana = no(domingo)
const manana = tiempo.hora.entre(6, 12), tarde = tiempo.hora.entre(13, 18), atardecer = tiempo.hora.entre(18, 21.5)
// (las estaciones: el día 1 es el 1 de junio, cuando Ana llega; el invierno empieza en diciembre, el día 184)
const verano = tiempo.estacion.es('verano'), invierno = tiempo.estacion.es('invierno')
const crece = o(verano, tiempo.estacion.es('primavera'))

// ---------------------------------------------------------------- las cosas, los muebles, lo que pasa solo

export const cosas = cosasDe({
  // (guarda: dónde se guarda cada cosa en cada lugar —el mueble—: quien la deja ahí, va junto a él y lo mira)
  pan: { titulo: 'hogazas de pan', guarda: { cocina: 'alacena', cocina_barry: 'alacena', cuesta_del_huerto: 'alacena' } },
  lena: { titulo: 'leños', en_la_mano: true, manos: 2, guarda: { cocina: 'leñera', granero: 'pila' } },   // (una brazada: las dos manos)   // (en la cocina, el cajón de la leña junto a la estufa)
  leche: { titulo: 'baldes de leche', en_la_mano: true, manos: 2, guarda: { cocina: 'alacena' } },   // (un balde en cada mano)
  // (LOS BALDES: su lugar es el clavo de la cerca del corral. Quien ordeña los descuelga; llenos, son la leche; cuando se
  // cuela, quedan lavados en la cocina, y alguien los vuelve a colgar. El banquito de ordeñar vive al lado, y no sale de ahí)
  baldes: { titulo: 'baldes vacíos', en_la_mano: true, guarda: { corral: 'clavo', cocina: 'fregadero' } },
  banquito: { titulo: 'el banquito de ordeñar', en_la_mano: true, guarda: { corral: 'poste' } },
  crema: { titulo: 'jarras de crema', guarda: { cocina: 'alacena' } },   // (la leche colada, descansando: lo de arriba, para la mantequilla)
  escoba: { titulo: 'la escoba', en_la_mano: true, manos: 2, guarda: { cocina: 'rincón', cocina_barry: 'alacena' } },
  regadera: { titulo: 'la regadera', en_la_mano: true, guarda: { huerta: 'borde', cuesta_del_huerto: 'borde' } },
  mantequilla: { titulo: 'panes de mantequilla', guarda: { cocina: 'alacena', cocina_barry: 'alacena', cuesta_del_huerto: 'alacena' } },
  huevos: { titulo: 'huevos', en_la_mano: true, guarda: { cocina: 'alacena' } },
  botella: { titulo: 'la botella de cordial', en_la_mano: true, guarda: { cuarto_de_estar: 'armario' } },   // (la de la repisa de arriba: quien la saca, la lleva en la mano)
  platos_sucios: { titulo: 'platos sucios', guarda: { cocina: 'fregadero', cocina_barry: 'fregadero', cuesta_del_huerto: 'fregadero' } },
  ropa_sucia: { titulo: 'prendas de ropa sucia', en_la_mano: true, manos: 2, guarda: { cocina: 'canasto', tejas_verdes: 'tina' } },   // (en el canasto: se lleva a la tina, con las dos manos)
  ropa_limpia: { titulo: 'prendas de ropa limpia', en_la_mano: true, manos: 2, guarda: { cocina: 'canasto', tejas_verdes: 'tina' } },
  polvo: { titulo: 'el polvo y la tierra del piso' },   // (se ve: barrer es porque hay)
  // (los libros: cada uno, el suyo —«usa: ['libro']» es cualquiera de ellos; el que venía leyendo—)
  // (los libros de Ana y Diana se guardan en su pieza y su casa; si los sacan, van en la mano —una—. La Biblia y el
  // periódico se guardan en la cocina, donde se leen; cada uno lee el suyo —de—)
  la_dama_de_shalott: { titulo: '«La dama de Shalott»', es: 'libro', en_la_mano: true, guarda: { pieza: 'estante' } },
  ben_hur: { titulo: '«Ben-Hur»', es: 'libro', en_la_mano: true, guarda: { pieza: 'estante' } },
  biblia: { titulo: 'la Biblia', es: 'libro', de: 'marilla', guarda: { cocina: 'repisa' } },
  periodico: { titulo: 'el periódico de Charlottetown', es: 'libro', de: 'matthew', guarda: { cocina: 'repisa' } },
  cuentos: { titulo: 'un libro de cuentos', es: 'libro', en_la_mano: true, guarda: { pieza: 'estante', pieza_diana: 'estante', cuesta_del_huerto: 'estante' } },
  ivanhoe: { titulo: '«Ivanhoe»', es: 'libro', en_la_mano: true, guarda: { pieza_diana: 'estante', cuesta_del_huerto: 'estante' } },
  // (las flores del borde de la huerta: Ana las junta y las regala; en un florero de la cocina, duran un día)
  flores: { titulo: 'un ramo de flores', en_la_mano: true, etiquetas: ['flores', 'adorno'], guarda: { cocina: 'mesa', cocina_barry: 'mesa' } },   // (en el florero, sobre la mesa)
  vestido: { titulo: 'el otro vestido de Ana', guarda: { pieza: 'cama' } },   // (el que no lleva puesto, sobre la cama: siempre hay uno; cuál, lo dice traje('ana'))
  gallinas: { titulo: 'gallinas', icono: '🐔' },
  // (la vaca que se escapa: la cerca se va soltando; con tres tablas sueltas, una vaca puede salirse a la huerta)
  tablas_sueltas: { titulo: 'tablas sueltas en la cerca' },
  lechugas: { titulo: 'lechugas' },
}, {
  cocina: { pan: 3, lena: 4, mantequilla: 2, ropa_sucia: 6, biblia: 1, periodico: 1, polvo: 1, escoba: 1, crema: 1 },
  granero: { lena: 10 },
  gallinero: { gallinas: 8 },
  corral: { tablas_sueltas: 1, baldes: 2, banquito: 1 },
  huerta: { lechugas: 12, flores: 3, regadera: 1 },
  cuesta_del_huerto: { pan: 6, mantequilla: 3, cuentos: 1, ivanhoe: 1, regadera: 1 },   // (los libros, aquí para las historias; los de todos los días, en la pieza de Diana)
  cocina_barry: { pan: 5, mantequilla: 3, escoba: 1 }, pieza_diana: { cuentos: 1, ivanhoe: 1 },
  pieza: { la_dama_de_shalott: 1, ben_hur: 1, vestido: 1 },
})
const { en, con, cree } = cosas
// (las vacas, cada una con su nombre: Dolly es la que se escapa —la cerca floja—; las tres, de Matthew)
export const vacas = individuosDe({
  dolly: { titulo: 'Dolly', es: 'vaca', icono: '🐄', en: 'corral', su_lugar: 'corral', de: 'matthew' },
  la_pinta: { titulo: 'la Pinta', es: 'vaca', icono: '🐄', en: 'corral', su_lugar: 'corral', de: 'matthew' },
  la_negra: { titulo: 'la Negra', es: 'vaca', icono: '🐄', en: 'corral', su_lugar: 'corral', de: 'matthew' },
})
// (los gestos: cómo se mueve el cuerpo en cada uno; los verbos los nombran en lo que se ve)
export const gestos = gestosDe({
  toser: { mueve: 'se lleva la mano a la boca y tose, encogida bajo la frazada', vuelta: 6 },
  tocar_la_frente: { mueve: 'se inclina sobre la cama, le pone la palma en la frente y le arregla la frazada', vuelta: 5, una_vez: true },
  patinar: { mueve: 'se desliza sobre el hielo, un pie y después el otro, los brazos abiertos; a veces da una vuelta', vuelta: 6 },
  meterse_al_lago: { mueve: 'entra de a poco, los brazos abiertos; el agua le sube por el vestido hasta el cuello, se hunde un momento, sale chapoteando y se ríe', vuelta: 8 },
  secarse_al_fuego: { mueve: 'de pie junto a la estufa, tirita, acerca las manos al calor y se las frota; el vestido gotea en el suelo', vuelta: 5 },
  revisar_los_manzanos: { mueve: 'camina entre los manzanos, levanta una rama, la mira de cerca y sigue con la otra', vuelta: 6 },
  mecer_la_muneca: { mueve: 'sentada en el suelo, mece la muñeca en los brazos y le habla bajito', vuelta: 4 },
  atarse_los_patines: { mueve: 'sentada en un tronco de la orilla, se ata los patines a las botas, apretando las correas', vuelta: 6, una_vez: true },
  subir_el_trineo: { mueve: 'sube la cuesta tirando el trineo de la cuerda, hundiéndose en la nieve', vuelta: 8 },
  bajar_en_trineo: { mueve: 'sentada en el trineo, se toma de los bordes y baja la cuesta; abajo, se levanta sacudiéndose la nieve', vuelta: 5 },
  extender_el_mantel: { mueve: 'sacude el mantel, lo extiende sobre el pasto y pone encima la canasta', vuelta: 5, una_vez: true },
  merendar: { mueve: 'saca algo de la canasta, come sentada en el pasto y conversa; de vez en cuando espanta una abeja', vuelta: 5 },
  dar_el_te: { mueve: 'le acerca una taza humeante, la ayuda a sentarse y espera a que tome', vuelta: 6 },
  retar: { mueve: 'los brazos cruzados, la cabeza un poco hacia adelante; al final, un dedo que apunta', vuelta: 4 },
  asentir_callada: { mueve: 'levanta la vista un momento y asiente, sin decir nada', vuelta: 2, una_vez: true },
  bajar_la_cabeza: { mueve: 'baja la cabeza, las manos juntas por delante, y mira el suelo', vuelta: 3, una_vez: true },
  descolgar: { mueve: 'estira un brazo hacia el clavo, toma lo que cuelga, y lo baja a la altura de la cintura', vuelta: 3, una_vez: true },
  ordeñar: { mueve: 'agachada en un banquito junto a la vaca, las dos manos alternadas, arriba y abajo; el balde entre los pies se va llenando; cuando uno se llena, lo deja al lado y sigue con el otro', vuelta: 2 },
  levantarse_con_carga: { mueve: 'se endereza despacio con lo que lleva, una cosa en cada mano, los brazos estirados por el peso', vuelta: 3, una_vez: true },
  medirse_el_vestido: { mueve: 'toma el vestido de encima de la cama, lo levanta de los hombros y se lo mide por delante, sobre lo que lleva puesto', vuelta: 4, una_vez: true },
  lucir_el_vestido: { mueve: 'con el vestido puesto, da una vuelta entera tomándose la falda, y se la alisa', vuelta: 4, una_vez: true },
  sacarse_el_sombrero: { mueve: 'frente al perchero: toma el ala con las dos manos, lo levanta, lo baja delante del pecho y lo cuelga', vuelta: 3.2, una_vez: true },
  ponerse_el_sombrero: { mueve: 'frente al perchero: lo descuelga con las dos manos, lo sube por encima de la cabeza y se lo acomoda', vuelta: 3.2, una_vez: true },
  acomodarse: { mueve: 'acostada, se da vuelta de lado y se tapa hasta el cuello', vuelta: 4, una_vez: true },
  respirar_dormida: { mueve: 'quieta, con los ojos cerrados; el pecho sube y baja despacio bajo la frazada', vuelta: 4 },
  sentarse: { mueve: 'corre la silla, se sienta y la acerca a la mesa', vuelta: 3, una_vez: true },
  comer: { mueve: 'lleva lo que tiene en la mano del plato a la boca, mastica, y vuelve a bajarla', vuelta: 4 },
  apartar_el_plato: { mueve: 'empuja el plato vacío un poco hacia el centro de la mesa y deja las manos sobre el mantel', vuelta: 2, una_vez: true },
  echar_al_fuego: { mueve: 'abre la puertecita de la estufa, mete el leño y la cierra', vuelta: 4, una_vez: true },
  revolver: { mueve: 'con la cuchara de palo, revuelve la olla en círculos; de vez en cuando prueba', vuelta: 3 },
  tapar_la_olla: { mueve: 'deja la cuchara en el borde y le pone la tapa a la olla', vuelta: 2, una_vez: true },
  arremangarse: { mueve: 'se sube las mangas, primero una y después la otra', vuelta: 3, una_vez: true },
  fregar: { mueve: 'toma un plato de la pila, lo restriega en el agua y lo deja en el escurridor', vuelta: 6 },
  secarse_las_manos: { mueve: 'se seca las manos en el delantal', vuelta: 2, una_vez: true },
  poner_un_tronco: { mueve: 'levanta un tronco y lo para derecho sobre el tronco de partir', vuelta: 4, una_vez: true },
  hachazo: { mueve: 'levanta el hacha con las dos manos sobre la cabeza y la deja caer; el tronco se parte en dos y pone otro', vuelta: 4 },
  apilar: { mueve: 'deja el hacha apoyada, junta los trozos partidos en los brazos y los apila contra la pared', vuelta: 5, una_vez: true },
  arrear: { mueve: 'camina detrás de la vaca agitando los brazos; la vaca avanza unos pasos y se detiene a comer', vuelta: 4 },
  revisar_tablas: { mueve: 'empuja con una mano las tablas de la cerca, una por una, buscando las sueltas', vuelta: 3, una_vez: true },
  rezar: { mueve: 'de rodillas junto a la cama, las manos juntas y la cabeza baja', vuelta: 7 },
  descansar: { mueve: 'sentada, las manos en la falda; mira a un lado y a otro', vuelta: 9 },
  clavar: { mueve: 'sujeta la tabla con una mano y le da martillazos al clavo con la otra', vuelta: 2 },
  empujar_la_tabla: { mueve: 'empuja la tabla arreglada para ver que no se mueve, y se endereza', vuelta: 2, una_vez: true },
  abrir_el_libro: { mueve: 'se sienta, abre el libro sobre las rodillas y busca la página', vuelta: 3, una_vez: true },
  pasar_la_pagina: { mueve: 'los ojos van por las líneas; cada tanto pasa la página con una mano', vuelta: 20 },
  cerrar_el_libro: { mueve: 'cierra el libro y lo deja en la falda', vuelta: 2, una_vez: true },
  llamar: { mueve: 'mira a la otra y la llama con la mano', vuelta: 2, una_vez: true },
  corretear: { mueve: 'corren y dan vueltas, una detrás de la otra, riéndose; se detienen y vuelven a empezar', vuelta: 6 },
})
export const muebles = mueblesDe({
  cocina: { estufa: 1, fregadero: 1, mesa: 4, ventana: 2, mantequera: 1, alacena: 1, leñera: 1, canasto: 1, repisa: 1, perchero: 1 },
  pieza: { cama: 1, ventana: 1, estante: 1, perchero: 1 }, pieza_marilla: { cama: 1 }, pieza_matthew: { cama: 1 },
  granero: { tronco: 1, pila: 1 }, corral: { vacas: 1, cerca: { caben: 3, en: [0, 1] } }, tejas_verdes: { porche: 3, tina: { caben: 1, en: [1, 0] } },   // (la cerca, un cuadrante más abajo que las vacas; la tina, al lado del patio)
  cocina_barry: { estufa: 1, fregadero: 1, mesa: 5, ventana: 2, alacena: 1, repisa: 1 }, salita_barry: { chimenea: 2, sofa: 2, mesa: 2, ventana: 1 },
  pieza_diana: { cama: 2, ventana: 2, estante: 1, baul: 1 }, pieza_barry: { cama: 2, ventana: 1 },
  cuesta_del_huerto: { cama: 1, mesa: 6, ventana: 2, alacena: 1, fregadero: 1, estante: 1 },
})
// (lo que pasó, de los de Tejas Verdes: lo dejan las charlas —docs/lenguaje/charlas/tejas_verdes.yarn—)
export const hechos = hechosDe('tejas_verdes', {
  quedamos_en_el_sendero: 'Ana y Diana quedaron de juntarse en el Sendero de los Abedules, a la mañana siguiente, para ir a la escuela',
  la_gallina_pinta: 'Ana le preguntó a Marilla si podía ponerle nombre a la gallina pinta',
  la_vaca_se_salio: 'una vaca se salió del corral por la cerca floja',
  la_vaca_se_comio_la_huerta: 'la vaca suelta se comió las lechugas de la huerta',
  ana_aviso_la_vaca: 'Ana le avisó a Matthew que la vaca estaba suelta',
  primeros_dias: 'son los primeros días de Ana en Tejas Verdes: todavía no va a la escuela, ni conoce a Diana',   // (lo pone quien arma la partida: el playground)
  se_conocieron: 'Ana y Diana se conocieron en la Cuesta del Huerto, y se juraron amistad para siempre',
  permiso_para_visitar: 'Marilla le dio permiso a Ana para ir a ver a Diana, con la condición de volver antes de la cena',
})
// (a la escuela se va los días de semana; los primeros días, recién llegada, todavía no)
const dia_de_clases = y(dia_de_semana, no(hechos.primeros_dias))
// (los primeros días, Diana no va a Tejas Verdes —ni juegan— hasta que se conocen)
const se_conocen = o(no(hechos.primeros_dias), hechos.se_conocieron)
// (si quedaron —ayer, o antes de ayer si fue sábado—: hoy se juntan)
const quedaron = y(hechos.quedamos_en_el_sendero.desde('<', '3d'), no(hechos.quedamos_en_el_sendero.hoy))
// (cuánto se quieren al empezar —de −2 a 5, como en el juego—: Matthew y Ana, desde el primer día; Marilla, todavía no
// lo sabe; Diana y Ana, amigas del alma)
export const se_quieren = quiereDe({
  'matthew>ana': 4, 'ana>matthew': 4, 'marilla>ana': 1, 'ana>marilla': 1, 'ana>diana': 5, 'diana>ana': 5,
  'marilla>matthew': 3, 'matthew>marilla': 3, 'diana>marilla': 1, 'marilla>diana': 2, 'diana>matthew': 1, 'matthew>diana': 1,
  'diana>minnie_may': 3, 'minnie_may>diana': 4, 'sra_barry>diana': 4, 'diana>sra_barry': 3, 'sra_barry>ana': 1, 'ana>sra_barry': 1, 'sr_barry>ana': 2, 'ana>sr_barry': 2, 'minnie_may>ana': 3, 'ana>minnie_may': 2, 'sra_barry>sr_barry': 3, 'sr_barry>sra_barry': 3, 'sra_barry>minnie_may': 4, 'minnie_may>sra_barry': 4, 'sr_barry>minnie_may': 4, 'sr_barry>diana': 4,
})
// (quién manda a quién: en la casa, Marilla manda a Ana)
export const manda = mandaDe({ 'marilla>ana': true, 'sra_barry>diana': true, 'sra_barry>minnie_may': true })
// (cómo es cada uno: Ana, sensible —un reto le duele, y pide perdón enseguida—; Marilla, severa —reta si no se hizo lo
// que pidió—; Matthew, tímido y generoso; Diana, generosa y leal —perdona fácil—)
// (lo que le gusta a cada uno: a Matthew, las flores —y lo que haga Ana—; a Marilla, lo útil, no los adornos)
export const gustos = gustosDe({ ana: ['flores', 'libro'], matthew: ['flores'], marilla: ['util'], diana: ['flores', 'libro'], sra_barry: ['flores'] })
export const rasgos = rasgosDe({ ana: ['sensible', 'imaginativo'], marilla: ['severo'], matthew: ['timido', 'generoso'], diana: ['generoso', 'leal'], sra_barry: ['severo'], sr_barry: ['timido'] })
// (dónde empieza cada uno: donde duerme; la calesa, en el corral)
export const inicio = inicioDe({ ana: 'pieza', marilla: 'pieza_marilla', matthew: 'pieza_matthew', diana: 'pieza_diana', minnie_may: 'pieza_diana', sra_barry: 'pieza_barry', sr_barry: 'pieza_barry', calesa: 'corral' })
// ENFERMA: quien amanece resfriada guarda cama —en su pieza, acostada, tosiendo— hasta que se mejora; y la cuidan: le
// toman la fiebre y le llevan té. Con cuidados, se mejora antes
export const guardar_cama = primitivo('guardar_cama', (_q: Persona, l: Lugar) => ({ se_ve: { donde: 'en {l}, en la cama', alrededor: 'la pieza en penumbra; en el velador, una taza', empieza: { postura: 'acostada', mira: 'cama', mano: null, gesto: 'acomodarse', seg: 10 }, mientras: { mira: 'ventana', gesto: 'toser' } }, icono: '🤒', donde: l, junto_a: 'cama', postura: 'acostada', dura: '1h' }))
export const cuidar = primitivo('cuidar', (q: Persona, otra: Persona) => ({ se_ve: { donde: 'donde está {otra}, junto a la cama', alrededor: '{otra}, acostada y tapada', empieza: { postura: 'de_pie', mira: '{otra}', mano: null, gesto: 'tocar_la_frente', seg: 5 }, mientras: { postura: 'sentada', mano: 'taza', gesto: 'dar_el_te' }, termina: { postura: 'de_pie', mano: null, gesto: null, seg: 5 } },
  icono: '🫖', pide: y(ve(q, otra), como_esta(otra, 'resfriada'), esta_haciendo(otra, guardar_cama)), mientras: ve(q, otra), postura: 'sentada', dura: '10m' }))
export const ir_a_cuidar = receta('ir_a_cuidar', (q: Persona, otra: Persona) => ({ pasos: { va: ir_a(q, mundo(otra).lugar), cuida: cuidar(q, otra) } }))
// (lo que se sabe: la vaca suelta, quien la ve; que una de las niñas está resfriada, quien la ve —o, Diana, en la escuela
// se nota que faltó—. Y se cuenta conversando: Ana le avisa a Matthew)
export const noticias = noticiasDe({
  vaca_suelta: { titulo: 'Dolly se escapó a la huerta', si: vacas.donde('dolly').es('huerta'), ver: 'dolly' },
  ana_resfriada: { titulo: 'Ana está resfriada, en cama', si: como_esta('ana', 'resfriada'), ver: 'ana' },
  diana_resfriada: { titulo: 'Diana está resfriada, en cama', si: como_esta('diana', 'resfriada'), ver: 'diana', en: 'escuela' },
})
const sabe = noticias.sabe
// (alguien la cuidó desde ayer)
const hizo_cuidar = (q: 'ana' | 'diana') => q === 'ana' ? o(hizo('marilla', cuidar).desde('<', '1d'), hizo('diana', cuidar).desde('<', '1d')) : hizo('ana', cuidar).desde('<', '1d')
// (alguien la lleva de la cuerda)
const la_llevan = o(vacas.donde('dolly').es('ana'), vacas.donde('dolly').es('marilla'), vacas.donde('dolly').es('matthew'), vacas.donde('dolly').es('diana'))
export const pasa_solo = procesos(
  // (la vaca que se escapa —la primera misión: nadie obliga a nadie; si nadie hace nada, vuelve sola al atardecer—)
  { hora: 22, titulo: 'la cerca del corral se suelta un poco más', deja: [si(en('corral').tablas_sueltas.lt(4), en('corral').tablas_sueltas.suma(1))] },
  { hora: 5, titulo: 'una vaca se sale del corral por la cerca floja, de madrugada', se_nota: true, si: y(no(invierno), en('corral').tablas_sueltas.gte(3), vacas.donde('dolly').es('corral'), no(hechos.la_vaca_se_salio.desde('<', '3d'))), probabilidad: .6,
    deja: [vacas.donde('dolly').vale('huerta'), hechos.la_vaca_se_salio.deja] },
  { hora: 16, titulo: 'la vaca suelta se come las lechugas de la huerta', se_nota: true, si: vacas.donde('dolly').es('huerta'), deja: [en('huerta').lechugas.suma(-6), hechos.la_vaca_se_comio_la_huerta.deja] },
  { hora: 19.5, titulo: 'la vaca vuelve sola al corral, al atardecer', se_nota: true, si: y(no(vacas.donde('dolly').es('corral')), no(la_llevan)), deja: [vacas.donde('dolly').vale('corral')] },
  { hora: 6, titulo: 'florecen las flores del borde de la huerta', si: y(crece, en('huerta').flores.lt(3)), deja: [en('huerta').flores.suma(1)] },
  { hora: 5, titulo: 'se marchitan las flores del florero', si: en('cocina').flores.gt(0), deja: [en('cocina').flores.vale(0)] },
  // (a veces una de las niñas amanece resfriada —no más de una vez cada dos semanas—; se mejora a los dos días, o al
  // otro, si la cuidaron)
  ...(['ana', 'diana'] as const).flatMap(q => [
    { hora: 5, titulo: `${q === 'ana' ? 'Ana' : 'Diana'} amanece resfriada`, probabilidad: 0.06, si: y(no(hechos.primeros_dias), no(como_esta(q, 'resfriada')), no(como_esta(q, 'resfriada').desde('<', '14d'))), deja: [como_esta(q, 'resfriada').deja] },
    { hora: 6.5, titulo: `${q === 'ana' ? 'Ana' : 'Diana'} se mejora`, si: y(como_esta(q, 'resfriada'), o(como_esta(q, 'resfriada').desde('>', '2d'), y(como_esta(q, 'resfriada').desde('>', '1d'), hizo_cuidar(q)))), deja: [como_esta(q, 'resfriada').olvida] },
  ]),
  // (en invierno, la helada: se acaban las flores y las lechugas)
  { hora: 5, titulo: 'la helada quema la huerta', se_nota: true, si: y(invierno, o(en('huerta').flores.gt(0), en('huerta').lechugas.gt(0))), deja: [en('huerta').flores.vale(0), en('huerta').lechugas.vale(0)] },
  { hora: 6, titulo: 'crecen las lechugas', si: y(crece, en('huerta').lechugas.lt(12)), deja: [en('huerta').lechugas.suma(2)] },
  { hora: 6, titulo: 'las gallinas ponen', deja: [si(en('gallinero').huevos.lt(12), en('gallinero').huevos.suma(6))] },
  { hora: 21, titulo: 'se junta la ropa sucia del día', deja: [en('cocina').ropa_sucia.suma(3)] },
  { hora: 21, titulo: 'se junta polvo en la cocina', deja: [si(en('cocina').polvo.lt(3), en('cocina').polvo.suma(1))] },
)

// ---------------------------------------------------------------- las acciones (las hace el mundo)

export const dormir = primitivo('dormir', (_q: Persona, cama: Lugar) => ({ se_ve: { donde: 'en {cama}, en la cama', alrededor: 'la pieza a oscuras o con poca luz; la ropa del día doblada en una silla', empieza: { postura: 'acostada', mira: 'cama', mano: null, gesto: 'acomodarse', seg: 10 }, mientras: { gesto: 'respirar_dormida' } }, callado: true, icono: '💤', donde: cama, junto_a: 'cama', postura: 'acostada', dura: '1h' }))
export const descansar = primitivo('descansar', (_q: Persona) => ({ se_ve: { mientras: { postura: 'sentada', gesto: 'descansar' } }, de_conversar: true, icono: '🪑', postura: 'sentada', dura: '15m' }))
// (en la mesa, cada uno en su casa: comer ensucia un plato; el desayuno es pan con mantequilla, si hay)
export const desayunar = primitivo('desayunar', (_q: Persona, casa: Lugar) => ({ se_ve: { donde: 'en {casa}, sentada a la mesa', alrededor: 'en la mesa, un plato de avena, una taza y el pan', empieza: { postura: 'sentada', mira: 'mesa', mano: null, gesto: 'sentarse', seg: 10 }, mientras: { mano: 'cuchara', gesto: 'comer' }, termina: { mano: null, gesto: 'apartar_el_plato', seg: 10 } }, de_conversar: true, icono: '🍽', donde: casa, junto_a: 'mesa', postura: 'sentada', usa: ['taza'], dura: '25m',
  deja: [en(casa).platos_sucios.suma(1), si(en(casa).pan.gt(0), en(casa).pan.suma(-1)), si(en(casa).mantequilla.gt(0), en(casa).mantequilla.suma(-1))] }))
export const comer = primitivo('comer', (_q: Persona, casa: Lugar) => ({ se_ve: { donde: 'en {casa}, sentada a la mesa', alrededor: 'en la mesa, un plato servido', empieza: { postura: 'sentada', mira: 'mesa', mano: null, gesto: 'sentarse', seg: 10 }, mientras: { mano: 'cuchara', gesto: 'comer' }, termina: { mano: null, gesto: 'apartar_el_plato', seg: 10 } }, de_conversar: true, icono: '🍽', donde: casa, junto_a: 'mesa', postura: 'sentada', usa: ['plato'], dura: '30m', deja: [en(casa).platos_sucios.suma(1)] }))
export const cenar = primitivo('cenar', (_q: Persona, casa: Lugar) => ({ se_ve: { donde: 'en {casa}, sentada a la mesa', alrededor: 'en la mesa, un plato servido y una vela', empieza: { postura: 'sentada', mira: 'mesa', mano: null, gesto: 'sentarse', seg: 10 }, mientras: { mano: 'cuchara', gesto: 'comer' }, termina: { mano: null, gesto: 'apartar_el_plato', seg: 10 } }, de_conversar: true, icono: '🍽', donde: casa, junto_a: 'mesa', postura: 'sentada', usa: ['plato'], dura: '30m', deja: [en(casa).platos_sucios.suma(1)] }))
// COMER JUNTOS: cuando la comida está, Marilla los llama; cada uno deja lo que hacía, viene y se sienta; y empiezan cuando
// están todos (al que no llega en un cuarto de hora, no lo esperan más). Si nadie llamó, a la media hora comen igual
export const llamar_a_la_mesa = primitivo('llamar_a_la_mesa', (_q: Persona) => ({ se_ve: { donde: 'en la cocina, de pie junto a la mesa', alrededor: 'la mesa puesta, con los platos servidos', empieza: { postura: 'de_pie', mira: 'puerta', mano: null, gesto: 'alzar_la_voz', seg: 10 }, mientras: { mano: 'tela', gesto: 'arreglar_la_mesa' } }, icono: '📣', donde: 'cocina', junto_a: 'mesa', postura: 'de_pie', dura: '2m' }))
export const sentarse_a_la_mesa = primitivo('sentarse_a_la_mesa', (_q: Persona, casa: Lugar) => ({ se_ve: { donde: 'en {casa}, sentada a la mesa', alrededor: 'en la mesa, los platos servidos', empieza: { postura: 'sentada', mira: 'mesa', mano: null, gesto: 'sentarse', seg: 10 }, mientras: { mira: 'puerta' } }, de_conversar: true, icono: '🪑', donde: casa, junto_a: 'mesa', postura: 'sentada', dura: '5m' }))
const llamo = hizo('marilla', llamar_a_la_mesa), llamaron = llamo.desde('<', '80m')
// (a quién hay que esperar: al que todavía no está en la cocina, salvo que esté en la escuela o en cama)
const esta_en_la_mesa = (q: Persona) => o(mundo(q).lugar.es('cocina'), como_esta(q, 'resfriada'))
const estan_todos = y(esta_en_la_mesa('marilla'), esta_en_la_mesa('matthew'), o(esta_en_la_mesa('ana'), y(dia_de_clases, tiempo.hora.entre(8, 15.5))))
const a_comer = (desde: number, hasta: number) => y(tiempo.hora.entre(desde, hasta), o(y(llamaron, o(estan_todos, llamo.desde('>', '15m'))), y(no(llamaron), tiempo.hora.entre(desde + .5, hasta))))
const a_sentarse = (desde: number, hasta: number) => y(tiempo.hora.entre(desde, hasta), llamaron)
// la casa
// (cocinar: un leño a la estufa al empezar —sin leña junto a la estufa, no se puede—; los huevos, si hay)
export const cocinar = primitivo('cocinar', (_q: Persona) => ({ se_ve: { donde: 'en la cocina, de pie junto a la estufa', alrededor: 'la estufa con la olla encima; al lado, la leña apilada', empieza: { postura: 'de_pie', mira: 'estufa', mano: 'leño', gesto: 'echar_al_fuego', seg: 15 }, mientras: { mano: 'cuchara', gesto: 'revolver' }, termina: { mano: null, gesto: 'tapar_la_olla', seg: 10 } }, icono: '🍲', donde: 'cocina', junto_a: 'estufa', postura: 'de_pie', usa: ['olla'], dura: '35m',
  pide: en('cocina').lena.gt(0), empieza: [en('cocina').lena.suma(-1)], deja: [si(en('cocina').huevos.gt(1), en('cocina').huevos.suma(-2))] }))
export const lavar_platos = primitivo('lavar_platos', (_q: Persona) => ({ se_ve: { donde: 'en la cocina, de pie junto al fregadero', alrededor: 'los platos sucios apilados junto al fregadero; al lado, el escurridor', empieza: { postura: 'de_pie', mira: 'fregadero', mano: null, gesto: 'arremangarse', seg: 10 }, mientras: { mano: 'plato', gesto: 'fregar' }, termina: { mano: null, gesto: 'secarse_las_manos', seg: 10 } }, icono: '🧽', donde: 'cocina', junto_a: 'fregadero', postura: 'de_pie', usa: ['platos'], dura: '20m',
  pide: en('cocina').platos_sucios.gt(0), deja: [en('cocina').platos_sucios.vale(0)] }))
export const barrer = primitivo('barrer', (_q: Persona) => ({ molesta: 2, opcion: 'Barrer la cocina', icono: '🧹', donde: 'cocina', postura: 'caminando', usa: ['escoba'], dura: '15m', deja: [en('cocina').polvo.vale(0)] }))
export const amasar = primitivo('amasar', (_q: Persona) => ({ icono: '🍞', donde: 'cocina', junto_a: 'mesa', postura: 'de_pie', usa: ['harina'], dura: '40m',
  pide: en('cocina').pan.lt(3), deja: [en('cocina').pan.suma(6)] }))
export const coser = primitivo('coser', (_q: Persona) => ({ de_conversar: true, icono: '🧵', donde: 'cocina', junto_a: 'ventana', postura: 'sentada', usa: ['aguja', 'tela'], dura: '45m' }))
export const lavar_ropa = primitivo('lavar_ropa', (_q: Persona) => ({ icono: '🧺', donde: 'tejas_verdes', junto_a: 'tina', postura: 'agachada', usa: ['tabla', 'jabon'], dura: '1h', opcion: 'Lavar la ropa',
  pide: en('tejas_verdes').ropa_sucia.gt(0), deja: [en('tejas_verdes').ropa_sucia.vale(0), en('tejas_verdes').ropa_limpia.suma(6)] }))
// (COLAR LA LECHE: por un paño, a las jarras; la crema sube sola. Los baldes quedan lavados junto al fregadero)
export const colar_la_leche = primitivo('colar_la_leche', (_q: Persona) => ({ se_ve: { donde: 'en la cocina, de pie junto a la mesa', alrededor: 'los dos baldes de leche; en la mesa, una jarra con un paño encima', mientras: { postura: 'de_pie', mira: 'mesa', mano: 'leche', gesto: 'colar' }, termina: { mano: null, gesto: null, seg: 10 } },
  icono: '🥛', opcion: 'Colar la leche', donde: 'cocina', junto_a: 'mesa', postura: 'de_pie', dura: '10m',
  pide: en('cocina').leche.gte(2), deja: [en('cocina').leche.suma(-2), en('cocina').crema.suma(1), en('cocina').baldes.suma(2)] }))
export const avivar_el_fuego = primitivo('avivar_el_fuego', (_q: Persona) => ({ se_ve: { donde: 'en la cocina, junto a la estufa', alrededor: 'la estufa; al lado, el cajón de la leña', mientras: { postura: 'de_pie', mira: 'estufa', mano: 'leño', gesto: 'echar_al_fuego' } },
  icono: '🔥', opcion: 'Echarle un leño a la estufa', donde: 'cocina', junto_a: 'estufa', postura: 'de_pie', dura: '4m', pide: en('cocina').lena.gt(0), empieza: [en('cocina').lena.suma(-1)] }))
// (la crema de dos baldes de leche, un pan de mantequilla)
export const batir_mantequilla = primitivo('batir_mantequilla', (_q: Persona) => ({ de_conversar: true, icono: '🧈', donde: 'cocina', junto_a: 'mantequera', postura: 'sentada', usa: ['mantequera'], dura: '40m',
  pide: en('cocina').crema.gte(1), empieza: [en('cocina').crema.suma(-1)], deja: [en('cocina').mantequilla.suma(1)] }))
export const tejer = primitivo('tejer', (_q: Persona) => ({ de_conversar: true, icono: '🧶', donde: 'cocina', junto_a: 'ventana', postura: 'sentada', usa: ['agujas', 'lana'], dura: '30m' }))
export const planchar = primitivo('planchar', (_q: Persona) => ({ de_conversar: true, icono: '👕', donde: 'cocina', junto_a: 'mesa', postura: 'de_pie', usa: ['plancha'], dura: '45m',
  pide: en('cocina').ropa_limpia.gt(0), deja: [en('cocina').ropa_limpia.vale(0)] }))   // (planchada, se reparte a las piezas)
export const hacer_conservas = primitivo('hacer_conservas', (_q: Persona) => ({ icono: '🫙', donde: 'cocina', junto_a: 'estufa', postura: 'de_pie', usa: ['frascos', 'ciruelas'], dura: '1h',
  pide: en('cocina').lena.gt(0), empieza: [en('cocina').lena.suma(-1)] }))
// (conversar con alguien que está ahí: la Sra. Lynde, en su casa —está siempre, mirando el camino por la ventana—)
export const conversar = primitivo('conversar', (_q: Persona, l: Lugar) => ({ de_conversar: true, icono: '☕', donde: l, postura: 'sentada', usa: ['taza'], dura: '45m' }))
export const pasear = primitivo('pasear', (_q: Persona, l: Lugar) => ({ icono: '🚶', donde: l, postura: 'caminando', dura: '30m' }))
export const regar = primitivo('regar', (_q: Persona) => ({ icono: '🌱', donde: 'huerta', postura: 'caminando', usa: ['regadera'], dura: '15m' }))
// el campo y los animales
// (ordeñar: usa los baldes y el banquito, que están en su lugar en el corral —los va a buscar primero—. La leche queda con
// quien ordeña, en los baldes, hasta que la lleva a la cocina; el banquito vuelve al lado del poste)
export const ordeñar = primitivo('ordeñar', (q: Persona) => ({ se_ve: { donde: 'en el corral, junto a las vacas',
    alrededor: 'las vacas, quietas, comiendo del pesebre; los dos baldes vacíos cuelgan de un clavo de la cerca',
    empieza: { postura: 'de_pie', mira: 'vacas', mano: 'dos baldes vacíos', gesto: 'descolgar', seg: 20 },
    mientras: { postura: 'agachada', mano: null, gesto: 'ordeñar' },
    termina: { postura: 'de_pie', mano: 'leche', gesto: 'levantarse_con_carga', seg: 20 } }, icono: '🥛', donde: 'corral', junto_a: 'vacas', postura: 'agachada', usa: ['baldes', 'banquito'], dura: '15m', opcion: 'Ordeñar la vaca',
  pide: en('corral').baldes.gte(2), deja: [en('corral').baldes.suma(-2), con(q).leche.suma(2)] }))
export const dar_de_comer = primitivo('dar_de_comer', (_q: Persona) => ({ icono: '🌾', donde: 'corral', postura: 'caminando', usa: ['heno'], dura: '15m' }))
export const trabajar_el_campo = primitivo('trabajar_el_campo', (_q: Persona) => ({ icono: '🌾', donde: 'campo', postura: 'caminando', usa: ['horqueta'], dura: '1h' }))
export const partir_lena = primitivo('partir_lena', (_q: Persona) => ({ molesta: 2, se_ve: { donde: 'en el granero, junto al tronco de partir', alrededor: 'troncos sin partir a un lado; la leña partida, apilada contra la pared', empieza: { postura: 'de_pie', mira: 'tronco', mano: 'hacha', gesto: 'poner_un_tronco', seg: 10 }, mientras: { gesto: 'hachazo' }, termina: { mano: null, gesto: 'apilar', seg: 20 } }, icono: '🪓', donde: 'granero', junto_a: 'tronco', postura: 'de_pie', usa: ['hacha'], dura: '30m',
  pide: en('granero').lena.lt(15), deja: [en('granero').lena.suma(5)] }))
// (traer a Dolly de vuelta al corral: le pone la cuerda donde esté, y la lleva; si otro ya la trajo, nada)
export const arrear_la_vaca = receta('arrear_la_vaca', (q: Persona) => ({ se_ve: ['{q} va hasta Dolly, en la huerta', 'le pone la cuerda', 'la lleva al corral y la suelta'], icono: '🐄',
  pide: vacas.donde('dolly').es('huerta'), pasos: { trae: llevar_de_la_cuerda(q, 'dolly', 'corral') } }))
// (sacarla a pastear al campo, de la cuerda; y traerla de donde esté. Si nadie la trae, vuelve sola al atardecer)
export const llevar_a_pastear = receta('llevar_a_pastear', (q: Persona) => ({ se_ve: ['{q} va al corral', 'le pone la cuerda a Dolly', 'la lleva al campo y la suelta'], icono: '🪢', opcion: 'Llevarla a pastear',
  pide: vacas.donde('dolly').es('corral'), pasos: { lleva: llevar_de_la_cuerda(q, 'dolly', 'campo') } }))
export const traer_la_vaca = receta('traer_la_vaca', (q: Persona) => ({ se_ve: ['{q} va hasta Dolly', 'le pone la cuerda', 'la lleva al corral y la suelta'], icono: '🪢', opcion: 'Llevarla al corral',
  pide: o(vacas.donde('dolly').es('campo'), y(no(vacas.donde('dolly').es('corral')), no(la_llevan))), pasos: { trae: llevar_de_la_cuerda(q, 'dolly', 'corral') } }))
// (arreglar la cerca: las tablas sueltas, firmes otra vez)
export const arreglar_cerca = primitivo('arreglar_cerca', (_q: Persona) => ({ se_ve: { donde: 'en el corral, junto a la cerca', alrededor: 'unas tablas sueltas, colgando de la cerca', empieza: { postura: 'de_pie', mira: 'cerca', mano: 'martillo', gesto: 'revisar_tablas', seg: 15 }, mientras: { postura: 'agachada', gesto: 'clavar' }, termina: { postura: 'de_pie', mano: null, gesto: 'empujar_la_tabla', seg: 10 } }, pide: en('corral').tablas_sueltas.gt(0), deja: [en('corral').tablas_sueltas.vale(0)], icono: '🔨', donde: 'corral', junto_a: 'cerca', postura: 'agachada', usa: ['martillo'], dura: '40m' }))
export const fumar_pipa = primitivo('fumar_pipa', (_q: Persona) => ({ de_conversar: true, icono: '🪈', donde: 'tejas_verdes', junto_a: 'porche', postura: 'sentada', usa: ['pipa'], dura: '30m' }))
// lo de Ana (y de Diana)
export const leer = primitivo('leer', (_q: Persona, l: Lugar) => ({ se_ve: { donde: 'en {l}, sentada junto a la ventana', alrededor: 'la luz de la ventana sobre el libro', empieza: { postura: 'sentada', mira: 'ventana', mano: 'libro', gesto: 'abrir_el_libro', seg: 5 }, mientras: { mira: 'libro', gesto: 'pasar_la_pagina' }, termina: { gesto: 'cerrar_el_libro', seg: 5 } }, icono: '📖', donde: l, junto_a: 'ventana', postura: 'sentada', usa: ['libro'], dura: '30m' }))
export const jugar_en_la_huerta = primitivo('jugar_en_la_huerta', (_q: Persona) => ({ icono: '🎈', donde: 'huerta', postura: 'caminando', dura: '25m' }))
// (en el patio, a lo que se le ocurra: el cuerpo elige un rato de juego de docs/lenguaje/vidas/diversiones.ts)
export const jugar_sola = primitivo('jugar_sola', (_q: Persona) => ({ opcion: 'Jugar sola', icono: '✨', donde: 'tejas_verdes', postura: 'caminando', dura: '2h' }))
export const sonar_despierta = primitivo('sonar_despierta', (_q: Persona) => ({ icono: '☁️', donde: 'pieza', junto_a: 'ventana', postura: 'sentada', dura: '20m' }))
export const mirar_las_vacas = primitivo('mirar_las_vacas', (_q: Persona) => ({ icono: '🐄', donde: 'corral', junto_a: 'cerca', postura: 'de_pie', dura: '15m' }))
export const rezar = primitivo('rezar', (_q: Persona) => ({ se_ve: { donde: 'en la pieza, junto a la cama', alrededor: 'la colcha, la ventana ya oscura', empieza: { postura: 'de_pie', mira: 'cama', seg: 3 }, mientras: { postura: 'agachada', gesto: 'rezar' }, termina: { postura: 'de_pie', seg: 3 } }, callado: true, icono: '🙏', donde: 'pieza', junto_a: 'cama', postura: 'agachada', dura: '5m' }))
// (CAMBIARSE: toma el otro vestido de la cama y se lo mide por delante, encima del que lleva; lo siguiente que se ve es que
// ya lo tiene puesto, y da una vuelta. Cambiarse no se ve nunca: está vestida en todos los cuadros)
export const ponerse = primitivo('ponerse', (q: ConTrajes, cual: Traje) => ({ se_ve: { donde: 'en la pieza, junto a la cama', alrededor: 'el vestido, extendido sobre la colcha', mientras: { postura: 'de_pie', mira: 'cama', mano: 'vestido', gesto: 'medirse_el_vestido' } }, callado: true, icono: '👗', donde: 'pieza', junto_a: 'cama', postura: 'de_pie',
  pide: traje(q).no_es(cual), deja: [traje(q).vale(cual)] }))
export const lucir = primitivo('lucir', (_q: ConTrajes) => ({ se_ve: { donde: 'en la pieza, junto a la cama', alrededor: 'el otro vestido, ya guardado', mientras: { postura: 'de_pie', mira: null, mano: null, gesto: 'lucir_el_vestido' } }, icono: '👗', donde: 'pieza', junto_a: 'cama', postura: 'de_pie' }))
export const cambiarse = receta('cambiarse', (q: ConTrajes, cual: Traje) => ({ se_ve: ['{q} va a su pieza', 'toma el vestido de la cama y se lo mide por delante', 'ya con él puesto, da una vuelta'], icono: '👗', opcion: 'Cambiarse de vestido',
  pide: traje(q).no_es(cual), pasos: { se_lo_pone: ponerse(q, cual), se_mira: lucir(q) } }))
// (EL SOMBRERO: lo cuelga en el perchero, el de su pieza o el de la cocina, y de ahí se lo vuelve a poner)
export const sacarse_el_sombrero = primitivo('sacarse_el_sombrero', (q: ConSombrero, donde: Perchero) => ({ se_ve: { donde: 'en {donde}, de pie frente al perchero', alrededor: 'el perchero, con sus clavijas', mientras: { postura: 'de_pie', mira: 'perchero', mano: null, gesto: 'sacarse_el_sombrero' } }, callado: true, icono: '👒', opcion: 'Sacarse el sombrero', donde, junto_a: 'perchero', postura: 'de_pie',
  pide: sombrero(q).es('puesto'), deja: [sombrero(q).vale(donde)] }))
export const ponerse_el_sombrero = primitivo('ponerse_el_sombrero', (q: ConSombrero, donde: Perchero) => ({ se_ve: { donde: 'en {donde}, de pie frente al perchero', alrededor: 'el sombrero de paja, colgado', mientras: { postura: 'de_pie', mira: 'perchero', mano: null, gesto: 'ponerse_el_sombrero' } }, callado: true, icono: '👒', opcion: 'Ponerse el sombrero', donde, junto_a: 'perchero', postura: 'de_pie',
  pide: sombrero(q).es(donde), deja: [sombrero(q).vale('puesto')] }))
export const estudiar = primitivo('estudiar', (_q: Persona, l: Lugar) => ({ callado: true, icono: '✏️', donde: l, junto_a: 'mesa', postura: 'sentada', usa: ['pizarra'], dura: '30m' }))
// (con otra: si se ven; si una se va, la otra deja)
// LAS ESTACIONES: en invierno se patina en el estanque helado de los Barry y se anda en trineo por la cuesta; en
// verano, los sábados, un picnic en el Sendero de los Abedules
export const patinar = primitivo('patinar', (_q: Persona) => ({ se_ve: { donde: 'en el estanque helado, sobre el hielo', alrededor: 'el estanque blanco, la orilla nevada y los abetos', empieza: { postura: 'sentada', mira: 'patines', mano: 'patines', gesto: 'atarse_los_patines', seg: 30 }, mientras: { postura: 'de_pie', mira: 'hielo', mano: null, gesto: 'patinar' } }, icono: '⛸', donde: 'estanque_barry', postura: 'de_pie', dura: '40m' }))
// MOJARSE: en verano, al lago con ropa y todo. Queda empapada hasta que se seca —junto a la estufa, rato largo— y Marilla la ve (charlas: empapada).
// También la moja el cuerpo, si la jugadora la mete al agua (tools/cuerpo/agua3d.js); y solo al aire, se seca igual, más lento
export const meterse_al_agua = primitivo('meterse_al_agua', (q: Persona) => ({ se_ve: { donde: 'en el lago de los Barry, con el agua al cuello', alrededor: 'el muelle, el bote y los nenúfares', mientras: { postura: 'de_pie', mira: null, mano: null, gesto: 'meterse_al_lago' } },
  icono: '🌊', opcion: 'Meterse al agua', donde: 'estanque_barry', postura: 'de_pie', dura: '6m', pide: y(no(invierno), no(como_esta(q, 'resfriada'))), deja: [como_esta(q, 'mojada').deja] }))
export const secarse = primitivo('secarse', (q: Persona) => ({ se_ve: { donde: 'en la cocina, de pie junto a la estufa', alrededor: 'la estufa encendida; a sus pies, un charco', mientras: { postura: 'de_pie', mira: 'estufa', mano: null, gesto: 'secarse_al_fuego' } },
  icono: '🔥', opcion: 'Secarse junto a la estufa', donde: 'cocina', junto_a: 'estufa', postura: 'de_pie', dura: '12m', pide: como_esta(q, 'mojada'), deja: [como_esta(q, 'mojada').olvida] }))
export const andar_en_trineo = primitivo('andar_en_trineo', (_q: Persona) => ({ se_ve: { donde: 'en la cuesta nevada de la Cuesta del Huerto', alrededor: 'la nieve, las huellas del trineo cuesta abajo', empieza: { postura: 'caminando', mira: 'cuesta', mano: 'cuerda', gesto: 'subir_el_trineo', seg: 30 }, mientras: { postura: 'sentada', mira: 'cuesta abajo', mano: null, gesto: 'bajar_en_trineo' } }, icono: '🛷', donde: 'cuesta_del_huerto', postura: 'sentada', dura: '30m' }))
export const hacer_un_picnic = primitivo('hacer_un_picnic', (q: Persona, otra: Persona) => ({ se_ve: { donde: 'en el Sendero de los Abedules, sentadas en el pasto', alrededor: '{otra}, el mantel y la canasta; la sombra de los abedules', empieza: { postura: 'sentada', mira: 'pasto', mano: 'canasta', gesto: 'extender_el_mantel', seg: 15 }, mientras: { mira: '{otra}', mano: null, gesto: 'merendar' } }, de_conversar: true, icono: '🧺', pide: ve(q, otra), juntos: otra, opcion: 'Hacer un picnic con {otra}', donde: 'arbustos', postura: 'sentada', dura: '45m' }))
export const jugar_con = primitivo('jugar_con', (q: Persona, otra: Persona) => ({ se_ve: { donde: 'donde está {otra}', alrededor: '{otra}, jugando también', empieza: { postura: 'caminando', mira: '{otra}', mano: null, gesto: 'llamar', seg: 5 }, mientras: { gesto: 'corretear' } }, de_conversar: true, icono: '🎈', pide: ve(q, otra), juntos: otra, opcion: 'Jugar con {otra}', postura: 'caminando', dura: '30m' }))
// RETAR: si Ana no hizo lo que le pidió, Marilla —severa— se lo dice, y queda enojada con ella hasta que le pida perdón
export const retar = primitivo('retar', (q: Persona, otra: Persona) => ({ se_ve: { donde: 'donde está {otra}', alrededor: '{otra}, de frente, escuchando con la cabeza baja', empieza: { postura: 'de_pie', mira: '{otra}', mano: null, gesto: null, seg: 5 }, mientras: { gesto: 'retar' }, termina: { gesto: null, seg: 5 } },
  icono: '😤', pide: ve(q, otra), juntos: otra, la_otra: 'escuchar_reto', postura: 'de_pie', dura: '2m', deja: [ofendida_con(q, otra).deja] }))
// (la otra mitad: quien recibe el reto deja lo que hacía y escucha, con la cabeza baja)
export const escuchar_reto = primitivo('escuchar_reto', (q: Persona, de: Persona) => ({ se_ve: { donde: 'donde está {de}', alrededor: '{de}, de frente, retándola', empieza: { postura: 'de_pie', mira: '{de}', mano: null, gesto: null, seg: 5 }, mientras: { mira: 'suelo', gesto: 'bajar_la_cabeza' }, termina: { mira: '{de}', gesto: 'asentir_callada', seg: 5 } },
  icono: '😔', pide: ve(q, de), juntos: de, opcion: 'Escuchar a {de}', postura: 'de_pie', dura: '2m' }))
// (y para retarla, va a buscarla donde esté)
export const ir_a_retar = receta('ir_a_retar', (q: Persona, otra: Persona) => ({ pasos: { va: ir_a(q, mundo(otra).lugar), reta: retar(q, otra) } }))

// ---------------------------------------------------------------- las actividades (varios pasos)

// (ir a clases: ir, quedarse hasta las tres y media, y volver; si se va antes —se escapa, la jugadora se la lleva—,
// la deja: nada más)
export const ir_a_clases = receta('ir_a_clases', (q: Persona, casa: Lugar) => ({ se_ve: ['{q} camina a la escuela', 'se queda ahí hasta las tres y media', 'vuelve a {casa}'], icono: '🏫',
  pasos: {
    va: ir_a(q, 'escuela'),
    clase: quedarse(q, tiempo.hora.desde(15.5)),
    vuelve: ir_a(q, casa),
  },
}))
// QUEDAR DE ENCONTRARSE, como en el libro: cada mañana de clases, Ana y Diana se juntan en el Sendero de los Abedules
// y siguen juntas. Cada una va, y espera a la otra hasta una hora; si la otra no llega, no se encontraron (y va sola).
export const encontrarse_en = receta('encontrarse_en', (q: Persona, otra: Persona, l: Lugar, hasta: number) => ({ se_ve: ['{q} va a {l}', 'espera ahí hasta que llega {otra} (o hasta la hora)', 'si llega, las dos están en el mismo lugar'], icono: '⏳',
  pasos: {
    va: ir_a(q, l),
    espera: esperar(q, o(ve(q, otra), tiempo.hora.desde(hasta))),
  },
  cumplido: ve(q, otra),
}))
// (Diana: se encuentran, espera a que Ana vaya con ella —que la siga—, y van. Si Ana no llegó, va sola igual)
export const ir_a_clases_por = receta('ir_a_clases_por', (q: Persona, otra: Persona, l: Lugar, casa: Lugar) => ({ se_ve: ['{q} va a {l}', 'espera a que {otra} la siga (o hasta casi las ocho)', 'camina a la escuela, con {otra} detrás si vino', 'se queda en la escuela hasta las tres y media', 'vuelve a {casa}'], icono: '🏫',
  pasos: {
    va: ir_a(q, l),
    espera: esperar(q, o(mundo(otra).sigue.es(q), tiempo.hora.desde(7.95))),
    sigue: ir_a(q, 'escuela'),
    clase: quedarse(q, tiempo.hora.desde(15.5)),
    vuelve: ir_a(q, casa),
  },
}))
// (Ana: se encuentran, y la acompaña hasta la escuela. Si Diana no llega, o cambia de planes en el camino, esto no se
// cumplió: su día elige otra vez, e irá sola)
export const ir_a_clases_con = receta('ir_a_clases_con', (q: Persona, otra: Persona, l: Lugar, casa: Lugar) => ({ se_ve: ['{q} va a {l} y espera a {otra}', 'cuando se ven, camina con {otra} hasta la escuela, por los mismos lugares', 'se queda en la escuela hasta las tres y media', 'vuelve a {casa}'], icono: '🏫',
  pasos: {
    encuentro: encontrarse_en(q, otra, l, 7.95),
    van: acompañar(q, otra, mundo(q).lugar.es('escuela'), esta_haciendo(otra, ir_a_clases_por)),   // (mientras Diana vaya a la escuela por el sendero)
    clase: quedarse(q, tiempo.hora.desde(15.5)),
    vuelve: ir_a(q, casa),
  },
}))
// (ir a ver a Ana: donde esté ella; jugar, si la encuentra; y volver a casa)
export const visitar = receta('visitar', (q: Persona, otra: Persona, casa: Lugar) => ({ se_ve: ['{q} va adonde está {otra}', 'juegan juntas', 'vuelve a {casa}'],
  pasos: {
    va: ir_a(q, mundo(otra).lugar),
    juegan: jugar_con(q, otra),
    vuelve: ir_a(q, casa),
  },
}))
// (el domingo, a la iglesia: ir, quedarse hasta el mediodía, y volver)
export const ir_a_la_iglesia = receta('ir_a_la_iglesia', (q: Persona, casa: Lugar) => ({ icono: '⛪',
  pasos: {
    va: ir_a(q, 'iglesia'),
    misa: quedarse(q, tiempo.hora.desde(12)),
    vuelve: ir_a(q, casa),
  },
}))
// (una visita a la Sra. Lynde: ir a la Hondonada, conversar, volver)
export const visitar_a_la_sra_lynde = receta('visitar_a_la_sra_lynde', (q: Persona, casa: Lugar) => ({ icono: '☕',
  pasos: { va: ir_a(q, 'hondonada_lynde'), conversan: conversar(q, 'hondonada_lynde'), vuelve: ir_a(q, casa) },
}))
// (traer los huevos del gallinero al canasto de la cocina: si hay)
export const recoger_huevos = receta('recoger_huevos', (q: Persona) => ({ molesta: 1, opcion: 'Ir por los huevos', se_ve: ['{q} va al gallinero', 'toma los huevos', 'los lleva a la cocina y los deja ahí'], pide: en('gallinero').huevos.gt(0), pasos: { trae: llevar(q, 'huevos', 12, 'gallinero', 'cocina') } }))
// (entrar leña del granero a la estufa: cuando queda poca, si hay partida)
export const entrar_lena = receta('entrar_lena', (q: Persona) => ({ molesta: 1, opcion: 'Entrar la leña', se_ve: ['{q} va al granero', 'toma leña', 'la lleva a la cocina y la deja ahí'], pide: y(en('cocina').lena.lt(3), en('granero').lena.gt(0)), pasos: { trae: llevar(q, 'lena', 4, 'granero', 'cocina') } }))
// (la ropa: el canasto a la tina, lavarla, y de vuelta a la cocina, limpia)
export const lavar_la_ropa = receta('lavar_la_ropa', (q: Persona) => ({ icono: '🧺', opcion: 'Llevar la ropa a la tina y lavarla', pide: en('cocina').ropa_sucia.gt(0),
  pasos: { lleva: llevar(q, 'ropa_sucia', 30, 'cocina', 'tejas_verdes'), lava: lavar_ropa(q), guarda: llevar(q, 'ropa_limpia', 30, 'tejas_verdes', 'cocina') } }))
export const entrar_la_ropa = receta('entrar_la_ropa', (q: Persona) => ({ icono: '🧺', opcion: 'Entrar la ropa limpia', pide: en('tejas_verdes').ropa_limpia.gt(0), pasos: { trae: llevar(q, 'ropa_limpia', 30, 'tejas_verdes', 'cocina') } }))
// (los baldes, lavados, de vuelta a su clavo)
export const colgar_los_baldes = receta('colgar_los_baldes', (q: Persona) => ({ molesta: 1, icono: '🪣', opcion: 'Colgar los baldes en el corral', se_ve: ['{q} toma los baldes de la cocina', 'los lleva al corral', 'los cuelga en su clavo'], pide: en('cocina').baldes.gt(0), pasos: { lleva: llevar(q, 'baldes', 4, 'cocina', 'corral') } }))
// (darle la leche a alguien: hasta donde esté, y en la mano; qué hace con ella, lo decide su vida)
export const llevarle_la_leche = receta('llevarle_la_leche', (q: Persona, a: Persona) => ({ molesta: 0, icono: '🥛', opcion: 'Darle la leche a {a}', pide: con(q).leche.gt(0), pasos: { va: ir_a(q, mundo(a).lugar), da: entregar(q, a, 'leche', 4) } }))
// (dejar la leche del balde en la cocina)
export const dejar_la_leche = receta('dejar_la_leche', (q: Persona) => ({ molesta: 0, opcion: 'Dejar la leche en la cocina', se_ve: ['{q} va a la cocina con la leche', 'la deja ahí'], pide: con(q).leche.gt(0), pasos: { va: ir_a(q, 'cocina'), deja: poner(q, 'leche', 4) } }))
// ---------------------------------------------------------------- LA CUESTA DEL HUERTO
// (los quehaceres de los Barry, en la pieza que se diga: así sirven en cualquier casa)
// (sin apuro: la ventana, lo que se ve, y nada más)
export const mirar_por_la_ventana = primitivo('mirar_por_la_ventana', (_q: Persona, l: Lugar, hasta: Cond) => ({ se_ve: { donde: 'en {l}, de pie frente a la ventana', alrededor: 'lo de afuera, por la ventana', mientras: { postura: 'de_pie', mira: 'ventana', mano: null } }, icono: '🪟', donde: l, junto_a: 'ventana', mientras: no(hasta), postura: 'de_pie', dura: '10m' }))
export const ordeñar_y_traer = receta('ordeñar_y_traer', (q: Persona) => ({ icono: '🥛', se_ve: ['{q} ordeña', 'lleva la leche a la cocina', 'la deja ahí'], pasos: { ordena: ordeñar(q), trae: ir_a(q, 'cocina'), deja: poner(q, 'leche', 2) } }))
// (el desayuno, hasta que se dijeron lo que se iban a decir; después, cada uno a lo suyo)
export const desayunar_juntos = primitivo('desayunar_juntos', (_q: Persona, casa: Lugar, hasta: Cond) => ({ se_ve: { donde: 'en {casa}, sentada a la mesa', alrededor: 'en la mesa, un plato de avena, una taza y el pan', empieza: { postura: 'sentada', mira: 'mesa', mano: null, gesto: 'sentarse', seg: 10 }, mientras: { mano: 'cuchara', gesto: 'comer' } }, de_conversar: true, icono: '🍽', donde: casa, junto_a: 'mesa', mientras: no(hasta), postura: 'sentada', usa: ['taza'], dura: '25m', empieza: [en(casa).platos_sucios.suma(1)] }))
export const bajar_a_desayunar = receta('bajar_a_desayunar', (q: Persona, casa: Lugar, hasta: Cond) => ({ icono: '🍽', se_ve: ['{q} va a {casa}', 'se sienta a la mesa', 'desayuna'], pasos: { va: ir_a(q, casa), come: desayunar_juntos(q, casa, hasta) } }))
// (Ana, con su sombrero: se lo pone al salir de la pieza, lo cuelga en la cocina para comer, y se lo pone para ir afuera)
export const bajar_con_el_sombrero = receta('bajar_con_el_sombrero', (q: ConSombrero, hasta: Cond) => ({ icono: '🍽', se_ve: ['{q} se pone el sombrero', 'baja a la cocina', 'lo cuelga en el perchero', 'desayuna'],
  pasos: { se_lo_pone: ponerse_el_sombrero(q, 'pieza'), baja: ir_a(q, 'cocina'), lo_cuelga: sacarse_el_sombrero(q, 'cocina'), come: desayunar_juntos(q, 'cocina', hasta) } }))
export const salir_por_los_huevos = receta('salir_por_los_huevos', (q: ConSombrero) => ({ icono: '🥚', se_ve: ['{q} se pone el sombrero', 'va al gallinero', 'trae los huevos a la cocina'],
  pasos: { se_lo_pone: ponerse_el_sombrero(q, 'cocina'), trae: llevar(q, 'huevos', 12, 'gallinero', 'cocina') } }))
export const preparar_la_comida = primitivo('preparar_la_comida', (_q: Persona, casa: Lugar) => ({ se_ve: { donde: 'en {casa}, de pie junto a la estufa', alrededor: 'la estufa con la olla encima', mientras: { postura: 'de_pie', mira: 'estufa', mano: 'cuchara', gesto: 'revolver' } }, icono: '🍲', donde: casa, junto_a: 'estufa', postura: 'de_pie', usa: ['olla'], dura: '35m' }))
export const hacer_el_desayuno = receta('hacer_el_desayuno', (q: Persona, cuando: Cond) => ({ icono: '🍲', se_ve: ['{q} prende la estufa', 'pone la olla y revuelve la avena'], pasos: { espera: quedarse(q, cuando), fuego: avivar_el_fuego(q), avena: preparar_la_comida(q, 'cocina') } }))
export const fregar_los_platos = primitivo('fregar_los_platos', (_q: Persona, casa: Lugar) => ({ se_ve: { donde: 'en {casa}, de pie junto al fregadero', alrededor: 'los platos sucios apilados', mientras: { postura: 'de_pie', mira: 'fregadero', mano: 'plato', gesto: 'fregar' } }, icono: '🧽', opcion: 'Ayudar con los platos', donde: casa, junto_a: 'fregadero', postura: 'de_pie', usa: ['platos'], dura: '20m',
  pide: en(casa).platos_sucios.gt(0), deja: [en(casa).platos_sucios.vale(0)] }))
export const pasar_la_escoba = primitivo('pasar_la_escoba', (_q: Persona, l: Lugar) => ({ se_ve: { donde: 'en {l}, de un lado a otro', alrededor: 'el suelo de tablas', mientras: { postura: 'caminando', mano: 'escoba', gesto: 'barrer' } }, icono: '🧹', donde: l, postura: 'caminando', usa: ['escoba'], dura: '15m' }))
export const bordar = primitivo('bordar', (_q: Persona, l: Lugar) => ({ se_ve: { donde: 'en {l}, sentada', alrededor: 'la luz de la ventana y el fuego de la chimenea', mientras: { postura: 'sentada', mira: 'tela', mano: 'tela', gesto: 'coser' } }, de_conversar: true, icono: '🪡', donde: l, postura: 'sentada', usa: ['aguja', 'tela'], dura: '40m' }))
export const descansar_en = primitivo('descansar_en', (_q: Persona, l: Lugar) => ({ se_ve: { donde: 'en {l}, sentado junto al fuego', alrededor: 'la chimenea encendida', mientras: { postura: 'sentada', gesto: 'descansar' } }, de_conversar: true, icono: '🪑', donde: l, postura: 'sentada', dura: '40m' }))
export const regar_las_flores = primitivo('regar_las_flores', (_q: Persona) => ({ se_ve: { donde: 'delante de la Cuesta del Huerto, junto a las flores', alrededor: 'las flores a lo largo de la casa', mientras: { postura: 'caminando', mano: 'regadera', gesto: 'regar' } }, icono: '🌷', donde: 'cuesta_del_huerto', postura: 'caminando', usa: ['regadera'], dura: '20m' }))
export const cuidar_el_huerto = primitivo('cuidar_el_huerto', (_q: Persona) => ({ se_ve: { donde: 'en el huerto de los Barry, entre los manzanos', alrededor: 'los manzanos en hileras', mientras: { postura: 'caminando', mira: 'manzanos', mano: null, gesto: 'revisar_los_manzanos' } }, icono: '🍎', donde: 'huerto_barry', postura: 'caminando', dura: '1h' }))
export const jugar_a_las_munecas = primitivo('jugar_a_las_munecas', (_q: Persona, l: Lugar) => ({ se_ve: { donde: 'en {l}, en el suelo', alrededor: 'la alfombra y la muñeca de trapo', mientras: { postura: 'sentada', mira: 'muñeca', mano: null, gesto: 'mecer_la_muneca' } }, icono: '🪆', donde: l, postura: 'sentada', dura: '25m' }))
/* LA VISITA: Ana va a ver a Diana, con permiso y con un pan de Marilla —una visita no llega con las manos vacías—; se lo da a
   la Sra. Barry, juegan, y vuelve antes de la cena. Si la cortan —la jugadora se la lleva—, el pan sigue con ella */
export const jugar_de_visita = primitivo('jugar_de_visita', (q: Persona, otra: Persona) => ({ se_ve: { donde: 'donde está {otra}', alrededor: '{otra}, jugando también', empieza: { postura: 'caminando', mira: '{otra}', mano: null, gesto: 'llamar', seg: 5 }, mientras: { gesto: 'corretear' } }, de_conversar: true, icono: '🎈', pide: ve(q, otra), juntos: otra, opcion: 'Jugar con {otra}', postura: 'caminando', dura: '40m' }))
export const llevarle_un_pan = receta('llevarle_un_pan', (q: Persona, a: Persona) => ({ icono: '🍞', opcion: 'Darle el pan a {a}', pide: con(q).pan.gt(0), pasos: { va: ir_a(q, mundo(a).lugar), da: entregar(q, a, 'pan', 1) } }))
export const visitar_en_su_casa = receta('visitar_en_su_casa', (q: Persona, otra: Persona, duena: Persona, casa: Lugar) => ({ icono: '🏡', opcion: 'Ir a ver a {otra}', se_ve: ['{q} toma un pan de la cocina', 'va a la Cuesta del Huerto y se lo da a {duena}', 'juega con {otra}', 'vuelve a {casa} antes de la cena'],
  pide: y(tiempo.hora.entre(8.5, 16.75), no(invierno)),
  pasos: { lleva: elegir({ hace: ir_por(q, 'pan', 1, 'cocina'), si: y(con(q).pan.lte(0), en('cocina').pan.gt(0)), prioridad: 1 }, { hace: ir_a(q, 'cuesta_del_huerto'), prioridad: 0 }), saluda: elegir({ hace: llevarle_un_pan(q, duena), si: con(q).pan.gt(0), prioridad: 1 }, { hace: ir_a(q, mundo(duena).lugar), prioridad: 0 }), busca: ir_a(q, mundo(otra).lugar), juegan: jugar_de_visita(q, otra), vuelve: ir_a(q, casa) },
}))
// (volver a casa, si está afuera cuando ya es tarde)
export const volver_a_casa = receta('volver_a_casa', (q: Persona, casa: Lugar) => ({ pasos: { vuelve: ir_a(q, casa) } }))

// ---------------------------------------------------------------- las vidas

export const dia_de_marilla = receta('dia_de_marilla', (q: Persona) => ({
  pasos: {
    vive: repetir(elegir(
      { hace: dormir(q, 'pieza_marilla'), si: de_noche(6, 21.5), prioridad: 9 },
      { hace: cocinar(q), si: y(tiempo.hora.entre(6, 7), no(hizo(q, cocinar).hoy)), prioridad: 6 },
      // (Ana entra chorreando: deja lo que hace y se lo dice —la charla empapada—)
      { hace: charlar(q, 'ana'), si: y(ve(q, 'ana'), como_esta('ana', 'mojada'), no(hizo(q, charlar).desde('<', '30m'))), prioridad: 8.6 },
      // (Ana resfriada: le lleva té y le toma la fiebre, cada tanto)
      { hace: ir_a_cuidar(q, 'ana'), si: y(sabe(q, 'ana_resfriada'), esta_haciendo('ana', guardar_cama), tiempo.hora.entre(7, 20.5), no(hizo(q, cuidar).desde('<', '3h'))), prioridad: 5 },
      // (si Ana no hizo el recado, cuando la ve se lo dice: una vez; si fuera blanda, no)
      { hace: ir_a_retar(q, 'ana'), si: y(es(q, 'severo'), no_cumplio('ana', q).hoy, tiempo.hora.entre(6, 21), no(hizo(q, retar).hoy), no(hizo(q, ir_a_retar).desde('<', '30m'))), prioridad: 5 },
      // (la comida está: los llama a todos)
      { hace: llamar_a_la_mesa(q), si: y(tiempo.hora.entre(7, 7.75), no(llamaron), no(hizo(q, desayunar).hoy)), prioridad: 8.2 },
      { hace: llamar_a_la_mesa(q), si: y(tiempo.hora.entre(12, 12.75), no(llamaron), no(hizo(q, comer).hoy)), prioridad: 8.2 },
      { hace: llamar_a_la_mesa(q), si: y(tiempo.hora.entre(18, 18.75), no(llamaron), no(hizo(q, cenar).hoy)), prioridad: 8.2 },
      { hace: desayunar(q, 'cocina'), si: y(a_comer(7, 8), no(hizo(q, desayunar).hoy)), prioridad: 8 },
      { hace: sentarse_a_la_mesa(q, 'cocina'), si: y(a_sentarse(7, 8), no(hizo(q, desayunar).hoy)), prioridad: 7.9 },
      { hace: cocinar(q), si: y(tiempo.hora.entre(11.25, 12)), prioridad: 6 },
      { hace: comer(q, 'cocina'), si: y(a_comer(12, 13), no(hizo(q, comer).hoy)), prioridad: 8 },
      { hace: sentarse_a_la_mesa(q, 'cocina'), si: y(a_sentarse(12, 13), no(hizo(q, comer).hoy)), prioridad: 7.9 },
      { hace: cocinar(q), si: y(tiempo.hora.entre(17.25, 18)), prioridad: 6 },
      { hace: cenar(q, 'cocina'), si: y(a_comer(18, 19), no(hizo(q, cenar).hoy)), prioridad: 8 },
      { hace: sentarse_a_la_mesa(q, 'cocina'), si: y(a_sentarse(18, 19), no(hizo(q, cenar).hoy)), prioridad: 7.9 },
      { hace: lavar_platos(q), si: tiempo.hora.entre(6, 21.5), prioridad: 3, peso: 3 },   // (si hay platos sucios: lo pide lavar)
      { hace: barrer(q), si: y(manana, cree(q, 'cocina').polvo.gt(0)), prioridad: 3 },   // (si ve polvo: lo barrió Ana, o nadie)
      { hace: barrer(q), si: y(no_quiso('ana', q).hoy, cree(q, 'cocina').polvo.gt(0), tiempo.hora.entre(7, 18)), prioridad: 4 },   // (si Ana no quiso, barre ella)
      { hace: amasar(q), si: y(manana, no(domingo)), prioridad: 3 },   // (si queda poco pan)
      { hace: lavar_la_ropa(q), si: y(lunes, manana), prioridad: 3, peso: 2 },
      { hace: lavar_ropa(q), si: o(manana, tarde), prioridad: 3, peso: 2 },   // (si quedó ropa en la tina: la cortaron)
      { hace: entrar_la_ropa(q), si: tiempo.hora.entre(7, 21), prioridad: 3, peso: 2 },   // (si quedó limpia, afuera)
      { hace: dejar_la_leche(q), prioridad: 7.5 },   // (se la pasaron: a su sitio, antes de seguir con la olla)
      { hace: colar_la_leche(q), si: tiempo.hora.entre(6, 21.5), prioridad: 4 },   // (antes de que se entibie)
      { hace: batir_mantequilla(q), si: y(o(manana, tarde), no(domingo)), prioridad: 3 },   // (si hay crema)
      { hace: ir_a_la_iglesia(q, 'cocina'), si: y(domingo, tiempo.hora.entre(10, 10.5), no(hizo(q, ir_a_la_iglesia).hoy)), prioridad: 7 },
      { hace: recoger_huevos(q), si: y(o(manana, tarde), no(ve(q, 'ana')), no(tiene_recado('ana', recoger_huevos)), no(hizo(q, dar_recado).desde('<', '6h'))), prioridad: 3 },   // (si Ana está, se lo pide a ella; si se lo pidió, espera; si a Ana se le pasó, los trae ella)
      // (los recados: uno cada tanto, al que está ahí; ella no espera. Los huevos y la leña los pide conversando: charlas)
      { hace: dar_recado(q, 'ana', barrer('ana'), '12h'), si: y(sabado, manana, no(hizo(q, barrer).hoy), no(hizo(q, dar_recado).desde('<', '2h'))), prioridad: 4 },
      { hace: dar_recado(q, 'matthew', partir_lena('matthew'), '4h'), si: y(cree(q, 'granero').lena.lt(2), cree(q, 'cocina').lena.lt(3), no(hizo(q, dar_recado).desde('<', '1h'))), prioridad: 4 },
      { hace: ir_a_hablar_con(q, 'matthew'), si: y(sabe(q, 'vaca_suelta'), no(hizo(q, ir_a_hablar_con).desde('<', '2h')), tiempo.hora.entre(7, 20)), prioridad: 4 },   // (si ve la vaca suelta, va a decírselo a Matthew: no sabe si ya se enteró)
      { hace: coser(q), si: y(o(manana, tarde, atardecer), no(domingo), no(hizo(q, coser).desde('<', '40m'))), prioridad: 1, peso: 3 },   // (cose un rato, y hace otra cosa)
      { hace: leer(q, 'cocina'), si: domingo, prioridad: 1 },   // (el domingo, la Biblia)
      { hace: regar(q), si: y(crece, tarde, no(hizo(q, regar).hoy)), prioridad: 1 },   // (en primavera y verano: lo que crece)
      { hace: tejer(q), si: y(o(tarde, atardecer), no(hizo(q, tejer).desde('<', '1h'))), prioridad: 1, peso: 2 },
      { hace: planchar(q), si: y(martes, o(manana, tarde), no(hizo(q, planchar).hoy)), prioridad: 3 },
      { hace: hacer_conservas(q), si: y(no(invierno), tarde, no(domingo), no(hizo(q, hacer_conservas).desde('<', '3d'))), prioridad: 1, peso: 2 },
      { hace: visitar_a_la_sra_lynde(q, 'cocina'), si: y(tiempo.hora.entre(14, 16), no(domingo), no(hizo(q, visitar_a_la_sra_lynde).desde('<', '2d'))), prioridad: 1, peso: 3 },
      { hace: guardar(q, 'flores', 1, 'cocina'), si: con(q).flores.gt(0), prioridad: 4 },   // (las flores que le regalaron: al florero de la cocina)
      { hace: descansar(q), prioridad: 0 },
    )),
  },
}))

export const dia_de_matthew = receta('dia_de_matthew', (q: Persona) => ({
  pasos: {
    vive: repetir(elegir(
      { hace: dormir(q, 'pieza_matthew'), si: de_noche(5.5, 21), prioridad: 9 },
      { hace: colgar_los_baldes(q), si: o(tiempo.hora.entre(5.5, 7), tiempo.hora.entre(16.75, 18)), prioridad: 6.5 },   // (si quedaron en la cocina: sin baldes, no se ordeña)
      { hace: ordeñar(q), si: y(tiempo.hora.entre(5.5, 7), no(hizo(q, ordeñar).hoy)), prioridad: 6 },
      { hace: desayunar(q, 'cocina'), si: y(a_comer(7, 8), no(hizo(q, desayunar).hoy)), prioridad: 8 },
      { hace: sentarse_a_la_mesa(q, 'cocina'), si: y(a_sentarse(7, 8), no(hizo(q, desayunar).hoy)), prioridad: 7.9 },
      { hace: comer(q, 'cocina'), si: y(a_comer(12, 13), no(hizo(q, comer).hoy)), prioridad: 8 },
      { hace: sentarse_a_la_mesa(q, 'cocina'), si: y(a_sentarse(12, 13), no(hizo(q, comer).hoy)), prioridad: 7.9 },
      { hace: cenar(q, 'cocina'), si: y(a_comer(18, 19), no(hizo(q, cenar).hoy)), prioridad: 8 },
      { hace: sentarse_a_la_mesa(q, 'cocina'), si: y(a_sentarse(18, 19), no(hizo(q, cenar).hoy)), prioridad: 7.9 },
      { hace: ordeñar(q), si: y(tiempo.hora.entre(17, 18), no(hizo(q, ordeñar).desde('<', '6h'))), prioridad: 6 },
      { hace: dejar_la_leche(q), prioridad: 6 },   // (si trae leche en el balde)
      { hace: hacer_recado(q), si: tiempo.hora.entre(6, 20), prioridad: 4 },   // (lo que le pidió Marilla: deja lo que hace)
      { hace: dar_de_comer(q), si: y(o(tiempo.hora.entre(7.5, 9), tiempo.hora.entre(16, 17)), no(hizo(q, dar_de_comer).desde('<', '4h'))), prioridad: 3 },
      { hace: trabajar_el_campo(q), si: y(no(invierno), o(tiempo.hora.entre(8, 11.5), tiempo.hora.entre(13, 16.5)), no(domingo)), prioridad: 3, peso: 4 },   // (en invierno, la tierra está helada: parte leña y cuida los animales)
      { hace: entrar_lena(q), si: y(tiempo.hora.entre(6, 20), manos_libres(q).gte(2)), prioridad: 4 },   // (cuando queda poca junto a la estufa, deja lo que hace)
      { hace: partir_lena(q), si: y(cree(q, 'granero').lena.lt(6), o(manana, tarde), no(domingo)), prioridad: 3 },
      { hace: arreglar_cerca(q), si: y(o(manana, tarde), no(domingo), cree(q, 'corral').tablas_sueltas.gte(3)), prioridad: 3 },
      { hace: arreglar_cerca(q), si: y(tiempo.hora.entre(6, 20), hechos.la_vaca_se_salio.desde('<', '2d')), prioridad: 5 },   // (después de que se le escapó la vaca: ahora sí, aunque sea domingo)   // (la posterga hasta que está bien floja: a veces la vaca se le adelanta)
      { hace: arrear_la_vaca(q), si: y(sabe(q, 'vaca_suelta'), tiempo.hora.entre(6, 20)), prioridad: 6 },   // (si la vio, o se lo dijeron)
      { hace: fumar_pipa(q), si: y(o(atardecer, domingo), no(hizo(q, fumar_pipa).desde('<', '1h'))), prioridad: 1, peso: 2 },
      { hace: leer(q, 'cocina'), si: atardecer, prioridad: 1 },   // (el periódico, en la cocina)
      { hace: pasear(q, 'campo'), si: y(domingo, o(manana, tarde)), prioridad: 1 },
      { hace: mirar_las_vacas(q), si: o(manana, tarde), prioridad: 1 },
      { hace: ir_a_la_iglesia(q, 'tejas_verdes'), si: y(domingo, tiempo.hora.entre(10, 10.5), no(hizo(q, ir_a_la_iglesia).hoy)), prioridad: 7 },
      { hace: guardar(q, 'flores', 1, 'cocina'), si: con(q).flores.gt(0), prioridad: 4 },   // (las flores que le regalaron: al florero de la cocina)
      { hace: descansar(q), prioridad: 0 },
    )),
  },
}))

// (el libro de cuentos: Diana se lo presta si no se lo debe ya, no más de una vez cada tres días; Ana se lo devuelve
// pasados un par de días —ya lo leyó—)
const prestarlo = y(prestado('diana', 'ana', 'cuentos').lte(0), no(hizo('diana', prestar).desde('<', '3d')), no(hizo('ana', devolver).desde('<', '1d')))
const devolverlo = y(prestado('diana', 'ana', 'cuentos').gt(0), hizo('diana', prestar).desde('>', '2d'))

export const dia_de_ana = receta('dia_de_ana', (q: ConTrajes & ConSombrero) => ({
  pasos: {
    vive: repetir(elegir(
      { hace: dormir(q, 'pieza'), si: de_noche(6.5, 21), prioridad: 9 },
      // (el sombrero: al acostarse lo cuelga en su pieza, y al levantarse se lo pone; para comer, al perchero de la cocina)
      { hace: sacarse_el_sombrero(q, 'pieza'), si: y(sombrero(q).es('puesto'), o(de_noche(6.5, 21), como_esta(q, 'resfriada'))), prioridad: 9.1 },
      { hace: ponerse_el_sombrero(q, 'pieza'), si: y(sombrero(q).es('pieza'), tiempo.hora.entre(6.5, 20.5), no(como_esta(q, 'resfriada'))), prioridad: 8.45 },
      { hace: sacarse_el_sombrero(q, 'cocina'), si: y(sombrero(q).es('puesto'), o(y(a_sentarse(7, 7.75), no(hizo(q, desayunar).hoy)), y(o(domingo, hechos.primeros_dias), a_sentarse(12, 13.5), no(hizo(q, comer).hoy)), y(a_sentarse(18, 19), no(hizo(q, cenar).hoy)))), prioridad: 8.1 },
      { hace: ponerse_el_sombrero(q, 'cocina'), si: y(sombrero(q).es('cocina'), tiempo.hora.entre(6.5, 20.5), no(como_esta(q, 'resfriada'))), prioridad: 7.5 },
      // (llegó con el vestido café; a la mañana siguiente, el de todos los días)
      { hace: cambiarse(q, 'siempre'), si: y(traje(q).es('llegada'), tiempo.dia.gte(2), tiempo.hora.entre(6.5, 20)), prioridad: 8.5 },
      // (resfriada: guarda cama —no va a la escuela—; se levanta solo a comer)
      { hace: guardar_cama(q, 'pieza'), si: como_esta(q, 'resfriada'), prioridad: 7.5 },
      { hace: secarse(q), si: como_esta(q, 'mojada'), prioridad: 7.2 },
      // (con permiso, a ver a Diana; y antes de la cena, de vuelta)
      { hace: visitar_en_su_casa(q, 'diana', 'sra_barry', 'cocina'), si: y(hechos.permiso_para_visitar.hoy, tiempo.hora.entre(8.5, 15.5), no(como_esta(q, 'resfriada')), no(hizo(q, visitar_en_su_casa).hoy)), prioridad: 4.5 },
      { hace: volver_a_casa(q, 'cocina'), si: y(tiempo.hora.entre(17, 21), mundo(q).lugar.es('cuesta_del_huerto')), prioridad: 8.4 },
      // (si Diana está resfriada, la va a ver en la tarde)
      { hace: ir_a_cuidar(q, 'diana'), si: y(sabe(q, 'diana_resfriada'), esta_haciendo('diana', guardar_cama), no(como_esta(q, 'resfriada')), tiempo.hora.entre(15.75, 17), no(hizo(q, cuidar).hoy)), prioridad: 3 },
      { hace: rezar(q), si: y(tiempo.hora.entre(20.5, 21), no(hizo(q, rezar).hoy)), prioridad: 8 },
      { hace: desayunar(q, 'cocina'), si: y(a_comer(7, 7.75), no(hizo(q, desayunar).hoy)), prioridad: 8 },
      { hace: sentarse_a_la_mesa(q, 'cocina'), si: y(a_sentarse(7, 7.75), no(hizo(q, desayunar).hoy)), prioridad: 7.9 },
      { hace: ir_a_clases(q, 'tejas_verdes'), si: y(dia_de_clases, tiempo.hora.entre(7.85, 8.25), no(hizo(q, ir_a_clases).hoy), no(hizo(q, ir_a_clases_con).hoy)), prioridad: 7 },   // (sola: si no se encontraron)
      { hace: ir_a_clases_con(q, 'diana', 'arbustos', 'tejas_verdes'), si: y(dia_de_clases, quedaron, tiempo.hora.entre(7.6, 7.85), no(hizo(q, ir_a_clases).hoy), no(hizo(q, ir_a_clases_con).hoy), o(no(ve(q, 'diana')), esta_haciendo('diana', ir_a_clases_por))), prioridad: 7 },   // (con Diana: se encuentran en el sendero; no si Diana, ahí, está en otra cosa)
      { hace: comer(q, 'cocina'), si: y(o(domingo, hechos.primeros_dias), a_comer(12, 13.5), no(hizo(q, comer).hoy)), prioridad: 8 },
      { hace: sentarse_a_la_mesa(q, 'cocina'), si: y(o(domingo, hechos.primeros_dias), a_sentarse(12, 13.5), no(hizo(q, comer).hoy)), prioridad: 7.9 },
      { hace: ir_a_la_iglesia(q, 'tejas_verdes'), si: y(domingo, tiempo.hora.entre(10, 10.5), no(hizo(q, ir_a_la_iglesia).hoy)), prioridad: 7 },
      { hace: cenar(q, 'cocina'), si: y(a_comer(18, 19), no(hizo(q, cenar).hoy)), prioridad: 8 },
      { hace: sentarse_a_la_mesa(q, 'cocina'), si: y(a_sentarse(18, 19), no(hizo(q, cenar).hoy)), prioridad: 7.9 },
      // (a una resfriada, en cama, no se la invita a jugar: se la cuida; y a la que patina o anda en trineo, tampoco: cada
      // una sigue en lo suyo, en el mismo hielo o la misma cuesta; ni ella la deja a medias para ir a jugar)
      { hace: jugar_con(q, 'diana'), si: y(ve(q, 'diana'), se_conocen, no(como_esta('diana', 'resfriada')), no(como_esta(q, 'resfriada')), no(esta_haciendo('diana', patinar)), no(esta_haciendo('diana', andar_en_trineo)), no(esta_haciendo('diana', hacer_un_picnic)), no(esta_haciendo(q, patinar)), no(esta_haciendo(q, andar_en_trineo)), no(hizo(q, jugar_con).desde('<', '2h'))), prioridad: 5 },
      // (lo que Diana le prestó, se lo devuelve la próxima vez que la ve, pasados un par de días: ya lo leyó)
      { hace: devolver(q, 'diana', 'cuentos', 1), si: y(ve(q, 'diana'), prestado('diana', q, 'cuentos').gt(0), con(q).cuentos.gt(0), hizo('diana', prestar).desde('>', '2d')), prioridad: 4 },
      // (el libro: si lo trae en la mano, lo deja en su pieza; cuando ya toca devolverlo, lo va a buscar para la tarde)
      { hace: ir_por(q, 'cuentos', 1, 'pieza'), si: y(devolverlo, con(q).cuentos.lte(0), en('pieza').cuentos.gt(0), tiempo.hora.entre(15, 17)), prioridad: 2 },
      { hace: guardar(q, 'cuentos', 1, 'pieza'), si: y(con(q).cuentos.gt(0), no(devolverlo)), prioridad: 2 },
      { hace: lavar_platos(q), si: tiempo.hora.entre(18.5, 20), prioridad: 3 },   // (si hay platos sucios y nadie los está lavando)
      // (si alguien está enojada con ella, le pide perdón cuando la ve —sensible: no lo deja para mañana, pero no en el
      // instante: un rato después, cuando se le pasó—; si no se lo aceptan, vuelve a intentar más tarde)
      { hace: pedir_perdon(q, 'marilla'), si: y(ofendida_con('marilla', q), ve(q, 'marilla'), o(y(es(q, 'sensible'), ofendida_con('marilla', q).desde('>', '20m')), ofendida_con('marilla', q).desde('>', '1d')), no(hizo(q, pedir_perdon).desde('<', '1h'))), prioridad: 5 },
      { hace: pedir_perdon(q, 'diana'), si: y(ofendida_con('diana', q), ve(q, 'diana'), o(y(es(q, 'sensible'), ofendida_con('diana', q).desde('>', '20m')), ofendida_con('diana', q).desde('>', '1d')), no(hizo(q, pedir_perdon).desde('<', '1h'))), prioridad: 5 },
      { hace: estudiar(q, 'cocina'), si: y(dia_de_clases, tiempo.hora.entre(16, 18), no(hizo(q, estudiar).hoy)), prioridad: 3 },
      { hace: recoger_huevos(q), si: o(tarde, manana), prioridad: 1 },   // (si hay huevos en el gallinero)
      { hace: hacer_recado(q), si: tiempo.hora.entre(6.5, 20.5), prioridad: 1, peso: 4 },   // (lo que le pidió Marilla: entre lo libre, lo más probable; a veces sueña despierta antes, o se le pasa)
      { hace: entrar_lena(q), si: y(o(tarde, atardecer), manos_libres(q).gte(2)), prioridad: 3 },   // (si queda poca leña junto a la estufa; la leña va en los brazos: con el libro de Diana en la mano, no)
      { hace: leer(q, 'pieza'), si: o(tarde, atardecer, manana), prioridad: 1, peso: 3 },
      { hace: jugar_en_la_huerta(q), si: y(o(tarde, manana), no(invierno)), prioridad: 1, peso: 2 },
      { hace: jugar_sola(q), si: y(o(tarde, manana), no(invierno), hechos.primeros_dias), prioridad: 1, peso: 6 },   // (todo el día para ella: lo que se le ocurra, docs/lenguaje/vidas/diversiones.ts)
      { hace: patinar(q), si: y(invierno, tarde, no(hizo(q, patinar).hoy)), prioridad: 1, peso: 3 },
      { hace: meterse_al_agua(q), si: y(verano, tarde, no(hizo(q, meterse_al_agua).desde('<', '3d'))), prioridad: 1, peso: 1 },
      { hace: andar_en_trineo(q), si: y(invierno, tarde, no(hizo(q, andar_en_trineo).hoy)), prioridad: 1, peso: 2 },
      { hace: hacer_un_picnic(q, 'diana'), si: y(verano, sabado, tarde, ve(q, 'diana'), no(como_esta('diana', 'resfriada')), no(como_esta(q, 'resfriada')), no(hizo(q, hacer_un_picnic).hoy)), prioridad: 5 },
      { hace: sonar_despierta(q), prioridad: 1, peso: 2 },
      { hace: mirar_las_vacas(q), si: o(tarde, manana), prioridad: 1 },
      // (junta flores para regalar —una vez al día—, y se las da al primero que ve de la casa; si a alguien no le
      // gustaron —a Marilla no le importan los adornos—, se da cuenta, y las lleva a Matthew, que sí las quiere)
      { hace: ir_por(q, 'flores', 1, 'huerta'), si: y(o(tarde, manana), con(q).flores.lte(0), cree(q, 'huerta').flores.gt(0), no(hizo(q, regalar).hoy)), prioridad: 1 },
      { hace: regalar(q, 'matthew', 'flores', 1), si: y(ve(q, 'matthew'), con(q).flores.gt(0)), prioridad: 4 },
      { hace: regalar(q, 'marilla', 'flores', 1), si: y(ve(q, 'marilla'), con(q).flores.gt(0), no(entre(q, 'marilla', 'no_le_gusto_el_regalo'))), prioridad: 4 },
      { hace: ir_a_regalar(q, 'matthew', 'flores', 1), si: y(con(q).flores.gt(0), tiempo.hora.entre(7, 20)), prioridad: 2 },
      // (al volver de la escuela, va a buscar a Matthew para contarle cómo le fue: si él está en algo que importa más, no)
      // (si ve la vaca suelta: va a avisarle a Matthew, o la trae ella; o nada —a veces se le pasa—)
      { hace: ir_a_hablar_con(q, 'matthew'), si: y(sabe(q, 'vaca_suelta'), no(hizo(q, ir_a_hablar_con).desde('<', '2h')), tiempo.hora.entre(7, 20)), prioridad: 4, peso: 2 },
      { hace: arrear_la_vaca(q), si: y(sabe(q, 'vaca_suelta'), tiempo.hora.entre(7, 20)), prioridad: 4 },
      { hace: ir_a_hablar_con(q, 'matthew'), si: y(dia_de_clases, tiempo.hora.entre(15.5, 18), no(dichas.como_te_fue.hoy), no(hizo(q, ir_a_hablar_con).desde('<', '1h'))), prioridad: 2 },
      { hace: descansar(q), prioridad: 0 },
    )),
  },
}))

export const dia_de_diana = receta('dia_de_diana', (q: Persona) => ({
  pasos: {
    vive: repetir(elegir(
      { hace: dormir(q, 'pieza_diana'), si: de_noche(6.5, 20.5), prioridad: 9 },
      { hace: guardar_cama(q, 'pieza_diana'), si: como_esta(q, 'resfriada'), prioridad: 7.5 },
      { hace: ir_a_cuidar(q, 'ana'), si: y(sabe(q, 'ana_resfriada'), esta_haciendo('ana', guardar_cama), no(como_esta(q, 'resfriada')), tiempo.hora.entre(15.75, 17), no(hizo(q, cuidar).hoy)), prioridad: 3 },
      { hace: volver_a_casa(q, 'cuesta_del_huerto'), si: y(tiempo.hora.entre(18, 7), no(mundo(q).lugar.es('cuesta_del_huerto'))), prioridad: 9 },
      { hace: desayunar(q, 'cocina_barry'), si: y(tiempo.hora.entre(7, 7.75), no(hizo(q, desayunar).hoy)), prioridad: 8 },
      { hace: ir_a_clases(q, 'cuesta_del_huerto'), si: y(dia_de_clases, tiempo.hora.entre(7.4, 8.25), no(hizo(q, ir_a_clases).hoy), no(hizo(q, ir_a_clases_por).hoy)), prioridad: 7 },   // (directo: algunas mañanas)
      { hace: ir_a_clases_por(q, 'ana', 'arbustos', 'cuesta_del_huerto'), si: y(dia_de_clases, quedaron, tiempo.hora.entre(7.4, 7.9), no(hizo(q, ir_a_clases_por).hoy), no(hizo(q, ir_a_clases).hoy)), prioridad: 7, peso: 3 },   // (por el sendero, a encontrarse con Ana)
      { hace: cenar(q, 'cocina_barry'), si: y(tiempo.hora.entre(18, 19), no(hizo(q, cenar).hoy)), prioridad: 8 },
      { hace: comer(q, 'cocina_barry'), si: y(o(domingo, hechos.primeros_dias), tiempo.hora.entre(12, 13.5), no(hizo(q, comer).hoy)), prioridad: 8 },
      { hace: ir_a_la_iglesia(q, 'cuesta_del_huerto'), si: y(domingo, tiempo.hora.entre(10, 10.5), no(hizo(q, ir_a_la_iglesia).hoy)), prioridad: 7 },
      { hace: pasear(q, 'cuesta_del_huerto'), si: y(o(tarde, manana), no(mundo(q).lugar.es('escuela'))), prioridad: 1 },
      // (cuando ve a Ana, le presta su libro de cuentos —si no se lo debe ya—; no más de una vez cada tres días)
      { hace: prestar(q, 'ana', 'cuentos', 1), si: y(ve(q, 'ana'), con(q).cuentos.gt(0), prestarlo), prioridad: 4 },
      // (para prestárselo, antes de salir lo saca de la casa; si vuelve con él —o se lo devolvieron—, lo guarda)
      { hace: ir_por(q, 'cuentos', 1, 'pieza_diana'), si: y(se_conocen, prestarlo, con(q).cuentos.lte(0), en('pieza_diana').cuentos.gt(0), no(hizo(q, visitar).hoy), tiempo.hora.entre(15.5, 17)), prioridad: 3, peso: 6 },
      { hace: guardar(q, 'cuentos', 1, 'pieza_diana'), si: y(con(q).cuentos.gt(0), o(no(prestarlo), tiempo.hora.entre(17.5, 24))), prioridad: 2 },
      { hace: visitar(q, 'ana', 'cuesta_del_huerto'), si: y(se_conocen, no(sabe(q, 'ana_resfriada')), no(como_esta(q, 'resfriada')), tiempo.hora.entre(15.75, 17), no(hizo(q, visitar).hoy), no(hizo(q, jugar_con).hoy)), prioridad: 3, peso: 2 },
      { hace: leer(q, 'pieza_diana'), si: o(tarde, atardecer, manana), prioridad: 1, peso: 2 },
      { hace: jugar_con(q, 'minnie_may'), si: y(ve(q, 'minnie_may'), o(tarde, manana), no(ve(q, 'ana')), no(hizo(q, jugar_con).desde('<', '3h'))), prioridad: 1, peso: 2 },
      { hace: bordar(q, 'salita_barry'), si: y(o(tarde, atardecer), no(domingo), no(hizo(q, bordar).desde('<', '4h'))), prioridad: 1 },
      { hace: jugar_con(q, 'ana'), si: y(ve(q, 'ana'), hechos.primeros_dias, hechos.se_conocieron, tiempo.hora.entre(8.5, 17), no(hizo(q, jugar_con).desde('<', '1h'))), prioridad: 4 },
      { hace: patinar(q), si: y(invierno, tarde, no(hizo(q, patinar).hoy)), prioridad: 1, peso: 2 },
      { hace: andar_en_trineo(q), si: y(invierno, tarde, no(hizo(q, andar_en_trineo).hoy)), prioridad: 1, peso: 3 },
      { hace: hacer_un_picnic(q, 'ana'), si: y(verano, sabado, tarde, ve(q, 'ana'), no(como_esta('ana', 'resfriada')), no(como_esta(q, 'resfriada')), no(hizo(q, hacer_un_picnic).hoy)), prioridad: 5 },
      { hace: descansar(q), prioridad: 0 },
    )),
  },
}))

// LOS BARRY, en la Cuesta del Huerto: la Sra. Barry, severa y de sus flores; el Sr. Barry, callado, en el huerto todo el día;
// Minnie May, de tres años, detrás de Diana
const come_barry = (q: Persona, desde: number, v: typeof desayunar) => ({ hace: v(q, 'cocina_barry'), si: y(tiempo.hora.entre(desde, desde + 1), no(hizo(q, v).hoy)), prioridad: 8 })
export const dia_de_la_sra_barry = receta('dia_de_la_sra_barry', (q: Persona) => ({
  pasos: {
    vive: repetir(elegir(
      { hace: dormir(q, 'pieza_barry'), si: de_noche(6, 21.5), prioridad: 9 },
      { hace: preparar_la_comida(q, 'cocina_barry'), si: o(tiempo.hora.entre(6, 7), tiempo.hora.entre(11.25, 12), tiempo.hora.entre(17, 18)), prioridad: 6 },
      come_barry(q, 7, desayunar), come_barry(q, 12, comer), come_barry(q, 18, cenar),
      { hace: guardar(q, 'pan', 1, 'cocina_barry'), si: con(q).pan.gt(0), prioridad: 5 },   // (lo que le trajeron de visita)
      { hace: guardar(q, 'flores', 1, 'cocina_barry'), si: con(q).flores.gt(0), prioridad: 5 },
      { hace: ir_a_la_iglesia(q, 'cuesta_del_huerto'), si: y(domingo, tiempo.hora.entre(10, 10.5), no(hizo(q, ir_a_la_iglesia).hoy)), prioridad: 7 },
      { hace: fregar_los_platos(q, 'cocina_barry'), si: tiempo.hora.entre(7, 21), prioridad: 3 },
      { hace: pasar_la_escoba(q, 'cocina_barry'), si: y(manana, no(hizo(q, pasar_la_escoba).hoy)), prioridad: 3 },
      { hace: regar_las_flores(q), si: y(crece, o(manana, tarde), no(hizo(q, regar_las_flores).desde('<', '5h'))), prioridad: 2 },
      { hace: bordar(q, 'salita_barry'), si: o(manana, tarde, atardecer), prioridad: 1, peso: 3 },
      { hace: bordar(q, 'salita_barry'), si: domingo, prioridad: 1 },
      { hace: descansar(q), prioridad: 0 },
    )),
  },
}))
export const dia_de_sr_barry = receta('dia_de_sr_barry', (q: Persona) => ({
  pasos: {
    vive: repetir(elegir(
      { hace: dormir(q, 'pieza_barry'), si: de_noche(5.5, 21), prioridad: 9 },
      come_barry(q, 7, desayunar), come_barry(q, 12, comer), come_barry(q, 18, cenar),
      { hace: ir_a_la_iglesia(q, 'cuesta_del_huerto'), si: y(domingo, tiempo.hora.entre(10, 10.5), no(hizo(q, ir_a_la_iglesia).hoy)), prioridad: 7 },
      { hace: cuidar_el_huerto(q), si: y(no(domingo), tiempo.hora.entre(5.5, 17.75)), prioridad: 3 },
      { hace: descansar_en(q, 'salita_barry'), si: o(atardecer, domingo), prioridad: 1 },
      { hace: descansar(q), prioridad: 0 },
    )),
  },
}))
export const dia_de_minnie_may = receta('dia_de_minnie_may', (q: Persona) => ({
  pasos: {
    vive: repetir(elegir(
      { hace: dormir(q, 'pieza_diana'), si: de_noche(7, 19.5), prioridad: 9 },
      come_barry(q, 7, desayunar), come_barry(q, 12, comer), come_barry(q, 18, cenar),
      { hace: jugar_a_las_munecas(q, 'salita_barry'), si: o(manana, tarde, atardecer), prioridad: 1, peso: 3 },
      { hace: jugar_a_las_munecas(q, 'pieza_diana'), si: o(manana, tarde), prioridad: 1, peso: 2 },
      { hace: pasear(q, 'cuesta_del_huerto'), si: y(tarde, no(invierno)), prioridad: 1 },
      { hace: descansar(q), prioridad: 0 },
    )),
  },
}))

export const vidas = [
  vida('ana', dia_de_ana('ana')),
  vida('marilla', dia_de_marilla('marilla')),
  vida('matthew', dia_de_matthew('matthew')),
  vida('diana', dia_de_diana('diana')),
  vida('sra_barry', dia_de_la_sra_barry('sra_barry')),
  vida('sr_barry', dia_de_sr_barry('sr_barry')),
  vida('minnie_may', dia_de_minnie_may('minnie_may')),
]

// ---------------------------------------------------------------- aceptar
// (cómo decide cada uno si hace lo que le piden: Ana le hace caso a Marilla, salvo cuando está metida en un libro —y a
// los demás, si los quiere lo bastante—; Matthew, Marilla y Diana, si quieren a quien pide más de lo que les molesta)
export const aceptan = aceptaDe({
  ana: (de, molesta) => o(y(le_manda(de, 'ana'), no(esta_haciendo('ana', leer))), quiere('ana', de).gte(molesta)),
  matthew: (de, molesta) => quiere('matthew', de).gte(molesta),
  marilla: (de, molesta) => quiere('marilla', de).gte(molesta),
  diana: (de, molesta) => quiere('diana', de).gte(molesta),
  sra_barry: (de, molesta) => quiere('sra_barry', de).gte(molesta),
  sr_barry: (de, molesta) => quiere('sr_barry', de).gte(molesta),
  minnie_may: (de, molesta) => quiere('minnie_may', de).gte(molesta),
})

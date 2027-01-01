// El mundo: quiénes, dónde, por dónde y en qué (docs/LENGUAJE.md §3). Común a todas las historias.
// (Solo lo que usa el ejemplo de White Sands; el juego entero declara aquí a toda Avonlea.)
import { Campo, funcion } from './lenguaje'

export const personas = {
  ana: 'Ana',
  marilla: 'Marilla',
  matthew: 'Matthew',
  spencer: 'la Sra. Spencer',
  blewett: 'la Sra. Peter Blewett',
  srapye: 'la Sra. Pye',
  diana: 'Diana',
  lynde: 'la Sra. Rachel Lynde',
  sra_barry: 'la Sra. Barry',
  sr_barry: 'el Sr. Barry',
  minnie_may: 'Minnie May',
} as const
export type Persona = keyof typeof personas
// cómo se ve cada uno en un dibujo (el tablero): su color
export const aspecto = {
  ana: { color: '#b8442f' }, marilla: { color: '#4f5d7a' }, matthew: { color: '#557a43' }, diana: { color: '#7a4f86' }, lynde: { color: '#6a5a3c' }, sra_barry: { color: '#6b4a6e' }, sr_barry: { color: '#5b6b4a' }, minnie_may: { color: '#c77f8d' },
} as const satisfies { readonly [P in Persona]?: { readonly color: string } }

export const lugares = {
  tejas_verdes: { nombre: 'Tejas Verdes' },
  cocina: { nombre: 'la cocina de Tejas Verdes', dentro: 'tejas_verdes' },
  corral: { nombre: 'el corral de Tejas Verdes', dentro: 'tejas_verdes' },
  // (Tejas Verdes por dentro y por fuera: las vidas de todos los días, docs/lenguaje/vidas/)
  pieza: { nombre: 'la pieza de Ana, arriba', dentro: 'tejas_verdes' },
  pieza_marilla: { nombre: 'la pieza de Marilla', dentro: 'tejas_verdes' },
  pieza_matthew: { nombre: 'la pieza de Matthew', dentro: 'tejas_verdes' },
  sala: { nombre: 'la sala de Tejas Verdes', dentro: 'tejas_verdes' },
  cuarto_de_estar: { nombre: 'el cuarto de estar', dentro: 'tejas_verdes' },
  cuarto_de_huespedes: { nombre: 'el cuarto de huéspedes', dentro: 'tejas_verdes' },
  cuarto_de_costura: { nombre: 'el cuarto de costura', dentro: 'tejas_verdes' },
  cuarto_de_la_cocina: { nombre: 'el cuarto de arriba de la cocina', dentro: 'tejas_verdes' },
  despensa: { nombre: 'la despensa', dentro: 'tejas_verdes' },
  escalera: { nombre: 'la escalera', dentro: 'tejas_verdes' },
  pasillo: { nombre: 'el pasillo de arriba', dentro: 'tejas_verdes' },
  granero: { nombre: 'el granero', dentro: 'tejas_verdes' },
  gallinero: { nombre: 'el gallinero', dentro: 'tejas_verdes', icono: '🛖' },
  huerta: { nombre: 'la huerta', dentro: 'tejas_verdes', icono: '🥬' },
  campo: { nombre: 'el campo de heno' },
  cuesta_del_huerto: { nombre: 'La Cuesta del Huerto, la casa de los Barry' },
  // (la Cuesta del Huerto por dentro, y su huerto)
  salita_barry: { nombre: 'la salita de los Barry', dentro: 'cuesta_del_huerto' },
  escalera_barry: { nombre: 'la entrada de los Barry', dentro: 'cuesta_del_huerto' },
  cocina_barry: { nombre: 'la cocina de los Barry', dentro: 'cuesta_del_huerto' },
  pieza_diana: { nombre: 'la pieza de Diana', dentro: 'cuesta_del_huerto' },
  pasillo_barry: { nombre: 'el pasillo de los Barry', dentro: 'cuesta_del_huerto' },
  pieza_barry: { nombre: 'la pieza de los Barry', dentro: 'cuesta_del_huerto' },
  huerto_barry: { nombre: 'el huerto de los Barry', dentro: 'cuesta_del_huerto', icono: '🍎' },
  iglesia: { nombre: 'la iglesia de Avonlea' },
  hondonada_lynde: { nombre: 'la Hondonada de Lynde' },
  escuela: { nombre: 'la escuela' },
  arbustos: { nombre: 'el Sendero de los Abedules (camino a la escuela, junto a Tejas Verdes)', icono: '🌳' },
  aldea: { nombre: 'la aldea de Avonlea' },
  camino_costa: { nombre: 'el camino de la costa, a White Sands (millas junto al mar)' },
  playa: { nombre: 'la playa de White Sands, junto al hotel' },
  orilla: { nombre: 'la orilla del mar', cerca: 'playa' },
  hotel_white_sands: { nombre: 'el hotel White Sands' },
  estacion_bright_river: { nombre: 'la estación de Bright River' },
  camino_blanco: { nombre: 'la Avenida (el Camino Blanco de las Delicias)' },
  newbridge: { nombre: 'Newbridge' },
  puente: { nombre: 'el puente del arroyo (entre Tejas Verdes y la Cuesta del Huerto)' },
  estanque_barry: { nombre: 'el estanque de los Barry (el Lago de las Aguas Brillantes)' },
} as const
export type Lugar = keyof typeof lugares

// LOS TABLEROS: alrededor de una casa, afuera, el mundo en cuadrantes del tamaño en que dos se ponen a conversar (en el
// juego, a menos de 120 px: están juntos). Cada cuadrante es de una zona —un lugar—: la que tiene un cerco en el juego
// (el corral), lo que cubre; los demás, la zona más cerca. El nombre de la zona es su cuadrante principal. Lo mide
// tools/mundo/exportar.js sobre el mapa del juego. «origen»: la esquina de arriba a la izquierda, en px del mapa
// «metro»: cuántos px del mapa mide un metro aquí (la casa del mapa, 224 px, mide unos 15 m); «paso»: los metros por
// minuto a pie, a paso de verdad. Adentro del tablero —los cuadrantes y las piezas— se va a ese paso, no al del mapa de
// Avonlea (que está apretado: el pueblo se cruza en minutos)
export type Tablero = { readonly origen: readonly [number, number]; readonly cols: number; readonly filas: number; readonly zonas: readonly Lugar[]; readonly metro: number; readonly paso: number }
export const tableros = {
  tejas_verdes: { origen: [1220, 4900], cols: 8, filas: 4, metro: 14.7, paso: 78, zonas: ['granero', 'gallinero', 'corral', 'arbustos', 'tejas_verdes', 'huerta'] },
} as const satisfies Record<string, Tablero>

// LOS PLANOS: una casa por dentro, sus piezas (en px, como el mapa: una pieza es del tamaño de una conversación, o poco
// más; cada una en su piso) y sus puertas (entre qué piezas, y dónde —para dibujarla—); y por dónde se sale, a qué zona
// de su tablero. Quien va de una pieza a otra pasa por las de en medio, como afuera por los cuadrantes
export type Plano = {
  readonly pisos: readonly string[]
  readonly piezas: { readonly [L in Lugar]?: { readonly piso: number; readonly en: readonly [number, number, number, number] } }
  readonly puertas: readonly (readonly [Lugar, Lugar, readonly [number, number]])[]
  readonly afuera: { readonly [L in Lugar]?: { readonly a: Lugar; readonly en: readonly [number, number] } }
}
export const planos = {
  /* Tejas Verdes, como las casas de campo de la isla (el «Island ell») y como la cuenta la novela: una L. El cuerpo, de
     dos pisos, con el frente al norte y el lomo de este a oeste —sus hastiales miran al este y al oeste: la pieza de Ana es
     la del hastial del este—; el ala de la cocina sale al sur, al patio de atrás, y por eso la cocina tiene ventanas al
     este (el huerto) y al oeste (el patio). Abajo: el vestíbulo con la puerta de adelante y la escalera —un tramo recto,
     empinado y corto, contra el muro del este, que sube hacia el frente—; a un lado, la sala de las visitas y la pieza
     chica de Matthew («the little bedroom off the hall»: no sube escaleras); al otro, el cuarto de estar («across the
     hall») y la despensa, que da a la cocina. Arriba: el pasillo, la pieza de Marilla, la de Ana, el cuarto de
     huéspedes, el de costura y, bajo el techo del ala, el cuarto de arriba de la cocina («the kitchen chamber», el que
     era para el muchacho). En px del plano: un metro, unos 36; una persona, 60 */
  tejas_verdes: {
    pisos: ['abajo', 'arriba'],
    piezas: {
      sala: { piso: 0, en: [0, 0, 100, 94] }, pieza_matthew: { piso: 0, en: [0, 94, 100, 74] },
      escalera: { piso: 0, en: [100, 0, 60, 168] },   // (el vestíbulo: de la puerta de adelante a la de la cocina)
      cuarto_de_estar: { piso: 0, en: [160, 0, 100, 98] }, despensa: { piso: 0, en: [160, 98, 100, 70] },
      cocina: { piso: 0, en: [100, 168, 120, 118] },   // (el ala: la pieza más grande de abajo, la más tibia)
      pieza_marilla: { piso: 1, en: [0, 0, 100, 94] }, cuarto_de_huespedes: { piso: 1, en: [0, 94, 100, 74] },
      pasillo: { piso: 1, en: [100, 0, 60, 168] },
      pieza: { piso: 1, en: [160, 0, 100, 94] }, cuarto_de_costura: { piso: 1, en: [160, 94, 100, 74] },
      cuarto_de_la_cocina: { piso: 1, en: [100, 168, 120, 118] },
    },
    puertas: [['escalera', 'sala', [100, 46]], ['escalera', 'pieza_matthew', [100, 130]], ['escalera', 'cuarto_de_estar', [160, 46]],
      ['escalera', 'cocina', [117, 168]], ['cocina', 'despensa', [183, 168]],
      ['escalera', 'pasillo', [145, 64]],   // (el rombo: arriba del último escalón)
      ['pasillo', 'pieza_marilla', [100, 46]], ['pasillo', 'pieza', [160, 46]], ['pasillo', 'cuarto_de_huespedes', [100, 130]],
      ['pasillo', 'cuarto_de_la_cocina', [117, 168]], ['cuarto_de_la_cocina', 'cuarto_de_costura', [183, 168]]],
    // (la puerta de la cocina, al patio —la primera: la del mapa; el plano es la casa del mapa, a escala— y la de adelante)
    afuera: { cocina: { a: 'tejas_verdes', en: [165, 286] }, escalera: { a: 'tejas_verdes', en: [130, 0] } },
  },
  // La Cuesta del Huerto: la salita de las visitas, la entrada con la escalera, y la cocina; arriba, la pieza de Diana —con
  // la camita de Minnie May— y la de los Barry (el dibujo, en las mismas medidas: tools/cuerpo/casa_barry.js)
  cuesta_del_huerto: {
    pisos: ['abajo', 'arriba'],
    piezas: {
      salita_barry: { piso: 0, en: [0, 0, 110, 150] }, escalera_barry: { piso: 0, en: [110, 0, 60, 150] }, cocina_barry: { piso: 0, en: [170, 0, 120, 150] },
      pieza_diana: { piso: 1, en: [0, 0, 110, 150] }, pasillo_barry: { piso: 1, en: [110, 0, 60, 150] }, pieza_barry: { piso: 1, en: [170, 0, 120, 150] },
    },
    puertas: [['escalera_barry', 'salita_barry', [110, 46]], ['escalera_barry', 'cocina_barry', [170, 118]], ['escalera_barry', 'pasillo_barry', [155, 64]], ['pasillo_barry', 'pieza_diana', [110, 46]], ['pasillo_barry', 'pieza_barry', [170, 46]]],
    afuera: { escalera_barry: { a: 'cuesta_del_huerto', en: [128, 150] }, cocina_barry: { a: 'cuesta_del_huerto', en: [246, 0] } },
  },
} as const satisfies Record<string, Plano>

// (en orden: así pasa la calesa, medido sobre el mapa; de vuelta, al revés)
export const rutas = {
  costa: ['tejas_verdes', 'hondonada_lynde', 'escuela', 'aldea', 'camino_costa', 'playa', 'hotel_white_sands'],
  bright_river: ['estacion_bright_river', 'camino_blanco', 'newbridge', 'estanque_barry', 'tejas_verdes'],
} as const satisfies Record<string, readonly Lugar[]>
export type Ruta = keyof typeof rutas

export const medios = {
  calesa: { nombre: 'la calesa', es: 'la calesa de Marilla, con la yegua alazana', lleva: 2, se_guarda_en: 'corral' },
} as const satisfies Record<string, { nombre: string; es: string; lleva: number; se_guarda_en: Lugar }>
export type Medio = keyof typeof medios

// lo que Ana bautiza: el nombre del libro (la jugadora puede escribir otro; desde entonces se llama así en todas partes)
export const nombrables = {
  avenida: { libro: 'el Camino Blanco de las Delicias', que: 'la Avenida, el túnel de manzanos en flor' },
  lago: { libro: 'el Lago de las Aguas Brillantes', que: 'la laguna de Barry' },
} as const
export type Nombrable = keyof typeof nombrables

// dónde está cada uno, en qué va, a quién sigue, cómo anda vestida
export const mundo = (quien: Persona) => ({
  lugar: new Campo<Lugar>(['mundo', quien, 'lugar']),
  en: new Campo<Medio | 'nada'>(['mundo', quien, 'en']),
  sigue: new Campo<Persona | 'nadie'>(['mundo', quien, 'sigue']),
  ropa: new Campo<'vestida' | 'camison'>(['mundo', quien, 'ropa']),
})
export const medio = (m: Medio) => ({
  lugar: new Campo<Lugar>(['mundo', m, 'lugar']),
  listo: new Campo<'si' | 'no'>(['mundo', m, 'listo']),
})
// las paradas de una ruta entre dos lugares, en el sentido que corresponda
export const tramo = (por: Ruta, desde: Campo<Lugar> | Lugar, hasta: Lugar): { readonly lista: string; readonly _de?: Lugar } => ({ lista: 'tramo', por, desde, hasta } as never)

// lo que el mundo calcula y el estado no guarda: la única salida a código, a la vista
export const ve = funcion<[quien: Persona, otro: Persona]>('ve')     // quien ve a otro (la misma pieza, o cerca afuera)
export const oye = funcion<[quien: Persona, otro: Persona]>('oye')   // quien oye a otro (la misma pieza, o a unos pasos)
export const sola = funcion<[quien: Persona]>('sola')                // no hay nadie más donde está

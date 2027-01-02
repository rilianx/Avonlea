// El estado común a todas las historias (docs/LENGUAJE.md §4): lo que una historia deja para otras.
// Los hechos que solo le importan a una historia no van aquí: son locales a ella (historias/<nombre>/historia.ts).
import { accesoCualidad, accesoEstado, Campo, hechosDe } from './lenguaje'
import type { Persona } from './mundo'

export const estados = {
  ana_en_tv: {
    titulo: 'Ana en Tejas Verdes',
    orden: ['llegando', 'en_prueba', 'decidida', 'se_queda'],   // una escala: se compara con lt, gte…
    otros: ['devuelta'],                                        // fuera de la escala: solo es / no_es
    inicial: 'llegando',
  },
  viaje: {
    titulo: 'El viaje en curso (las escenas del camino son de ese viaje, y solo mientras dura)',
    valores: ['ninguno', 'primer_viaje', 'white_sands', 'vuelta_white_sands'],
    inicial: 'ninguno',
  },
} as const
export const estado = accesoEstado(estados)

export const cualidades = {
  paciencia: { titulo: 'la paciencia de Marilla con Ana', de: 'marilla', hacia: 'ana', rango: [0, 5], inicial: 3 },
  afecto: { titulo: 'cuánto quiere uno a otro', de: 'todos', hacia: 'todos', rango: [0, 5], inicial: 0 },
} as const
export const cualidad = accesoCualidad<Persona>()(cualidades)

// LOS TRAJES: lo que cada uno tiene para ponerse. Lo que lleva puesto es un campo: traje('ana').es('llegada'); lo cambia
// cambiarse('ana', 'siempre') (verbos.ts). «siempre» es el de todos los días; «al_empezar», con el que empieza el día 1
// (quien arma una partida más adelante la empieza con el de siempre). Cómo se ve cada uno: tools/cuerpo/avatares.js
export const trajes = {
  ana: { al_empezar: 'llegada', tiene: { siempre: 'el vestido lila, con el delantal blanco', llegada: 'el vestido café de la llegada, feo y apretado' } },
} as const
export type ConTrajes = keyof typeof trajes
export type Traje = { [Q in ConTrajes]: keyof (typeof trajes)[Q]['tiene'] }[ConTrajes]
export const traje = (q: ConTrajes) => new Campo<Traje>(['traje', q])

// EL SOMBRERO: está puesto, o colgado en un perchero —el de su pieza o el de la cocina—: sombrero('ana').es('puesto'). Nunca
// aparece ni desaparece solo: se lo pone y se lo saca ella (ponerse_el_sombrero, sacarse_el_sombrero: vidas/tejas_verdes.ts)
export const sombreros = { ana: 'el sombrero de paja' } as const
export type ConSombrero = keyof typeof sombreros
export type Perchero = 'pieza' | 'cocina'
export const sombrero = (q: ConSombrero) => new Campo<'puesto' | Perchero>(['sombrero', q])

export const hechos = hechosDe('comun', {
  encontro_a_ana: 'Matthew encontró a Ana en la estación de Bright River (en el juego, la escena de la estación)',
  llego: 'Ana llegó a Tejas Verdes con Matthew (lo deja la historia de la llegada)',
  primera_noche: 'Ana pasó su primera noche en Tejas Verdes',
  conoce_blewett: 'Ana conoce a la Sra. Blewett',
  marilla_en_carmody: 'Marilla se fue a Carmody por el día: Ana tiene permiso para invitar a Diana a tomar el té',
})

export const noticias = {
  equivocacion: 'los Cuthbert pidieron un niño, y les mandaron una niña',
} as const
export type Noticia = keyof typeof noticias

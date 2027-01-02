// Una mañana en Tejas Verdes, en el lenguaje de docs/LENGUAJE.md (§10): no pasa nada extraordinario. Ana duerme, Matthew
// ordeña, Marilla prende la estufa; desayunan los tres; cada uno se va a lo suyo. Se cuenta con pocos planos, generales y
// quietos (#cam:general:…:normal:fija): la cámara se pone, y la gente entra, hace sus cosas y se va.
import { hechosDe, historia, tiempo } from '../../comun/lenguaje'
import { ir_a, quedarse } from '../../comun/verbos'
import { bajar_a_desayunar, bajar_con_el_sombrero, dormir, fregar_los_platos, hacer_el_desayuno, mirar_por_la_ventana, ordeñar_y_traer, salir_por_los_huevos, sentarse_a_la_mesa } from '../../vidas/tejas_verdes'
import { dichas, escena } from './escenas.ids'

export const hechos = hechosDe('manana', {
  mn_amanece: 'Empezó la mañana en la cocina de Tejas Verdes',
  mn_desayunaron: 'Terminaron de desayunar',
  mn_saludo: 'Ana le dio los buenos días a la Reina de las Nieves',
})

export const manana = historia('manana', {
  titulo: 'Una mañana en Tejas Verdes',
  empieza: tiempo.hora.entre(5.5, 7),

  encarga: {
    duerme: { quien: 'ana', hace: dormir('ana', 'pieza') },
    leche: { quien: 'matthew', hace: ordeñar_y_traer('matthew') },
    // (Marilla prende la estufa, y después revuelve la avena hasta que están todos)
    espera: { quien: 'marilla', hace: quedarse('marilla', hechos.mn_amanece) },
    cocina: { quien: 'marilla', tras: [escena.mn_corral], hace: hacer_el_desayuno('marilla', tiempo.hora.entre(5.95, 9)) },
    a_la_mesa: { quien: 'matthew', tras: [escena.mn_leche], hace: sentarse_a_la_mesa('matthew', 'cocina') },
    despierta: { quien: 'ana', tras: [escena.mn_llama], hace: mirar_por_la_ventana('ana', 'pieza', hechos.mn_saludo) },
    baja: { quien: 'ana', tras: [escena.mn_ventana], hace: bajar_con_el_sombrero('ana', hechos.mn_desayunaron) },
    se_sienta: { quien: 'matthew', tras: [escena.mn_ventana], hace: bajar_a_desayunar('matthew', 'cocina', dichas.mn_patio) },
    sirve: { quien: 'marilla', tras: [escena.mn_ventana], hace: bajar_a_desayunar('marilla', 'cocina', hechos.mn_desayunaron) },
    // (y cada uno a lo suyo; Matthew, sin apuro, se queda un rato más a la mesa)
    huevos: { quien: 'ana', tras: [escena.mn_mesa], hace: salir_por_los_huevos('ana') },
    al_corral: { quien: 'matthew', tras: [escena.mn_patio], hace: ir_a('matthew', 'corral') },
    platos: { quien: 'marilla', tras: [escena.mn_mesa], hace: fregar_los_platos('marilla', 'cocina') },
  },

  orden: [escena.mn_final, escena.mn_patio, escena.mn_mesa, escena.mn_ventana, escena.mn_llama, escena.mn_leche, escena.mn_fuego, escena.mn_corral, escena.mn_duerme],

  // (sin «termina»: se acaba con la cocina quieta, Marilla en los platos y Ana de vuelta —la situación dura lo justo—)
  deja: [],
  punto: 'manana | Una mañana cualquiera',
})

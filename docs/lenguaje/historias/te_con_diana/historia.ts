// Diana viene a tomar el té, con resultados trágicos (capítulo 16), en el lenguaje de docs/LENGUAJE.md (§10): un grafo
// de escenas (escenas.yarn, traducidas de GUION.md, con sus planos de cámara y su lenguaje corporal) y encargos. Marilla
// se fue a Carmody y Ana invita a Diana a tomar el té. Ana la espera paseándose en el cuarto de estar; la ve venir por la
// ventana y le abre; se saludan en el vestíbulo y pasan a la cocina. Ana pone el té al fuego, va por el cordial al cuarto
// de estar y se lo sirve; mientras se hace el té, Diana se toma tres vasos. Se marea y se va tambaleándose; Ana la acompaña
// del brazo hasta el puente, y desde ahí la mira irse. (Era vino de grosellas: eso lo descubre Marilla en otra historia.)
import { hechosDe, historia, tiempo, y } from '../../comun/lenguaje'
import { hechos as comun } from '../../comun/estado'
import { acompañar_del_brazo, atender_con_te, correr_a_abrir, esperar_paseandose, irse_tambaleando, llegar_de_visita, sentarse_a_esperar, tomar_tres_vasos } from '../../comun/verbos'
import { dichas, escena } from './escenas.ids'

// Diana viene en la tarde, después del almuerzo, el día que Marilla se fue a Carmody
export const hora_del_te = tiempo.hora.entre(14, 17)

export const hechos = hechosDe('te_con_diana', {
  td_pase: 'Ana hizo pasar a Diana',
  td_quiere: 'Diana dijo que sí al cordial',
  td_no_se_queda: 'Diana, en el sofá, dijo que se quería ir igual',
})

export const te_con_diana = historia('te_con_diana', {
  titulo: 'Diana viene a tomar el té, con resultados trágicos (cap. 16)',
  empieza: y(comun.marilla_en_carmody.hoy, hora_del_te),

  encarga: {
    // (Ana espera paseándose entre la ventana del cuarto de estar y el medio de la pieza; Diana viene de su casa, aparece
    // en la huerta —Ana la ve— y llega a la puerta de adelante, donde espera, afuera, en el umbral; Ana corre a abrirle)
    espera: { quien: 'ana', hace: esperar_paseandose('ana', 'cuarto_de_estar', dichas.td_ve) },
    visita: { quien: 'diana', hace: llegar_de_visita('diana', 'huerta', 'escalera', hechos.td_pase) },
    abre: { quien: 'ana', tras: [escena.td_ve], hace: correr_a_abrir('ana', 'escalera', hechos.td_pase) },
    // (en la cocina: Diana se sienta a esperar; Ana pone el té, le ofrece cordial, va a buscarlo al cuarto de estar —no lo
    // encuentra hasta que se sube al banquito—, se
    // lo sirve, conversa mientras se hace el té, lo hace, lo sirve y se lo toma hasta que Diana se marea)
    sienta: { quien: 'diana', tras: [escena.td_saludos], hace: sentarse_a_esperar('diana', 'cocina', dichas.td_sorbo) },
    te: { quien: 'ana', tras: [escena.td_saludos], hace: atender_con_te('ana', 'diana', 'cocina', 'cuarto_de_estar', 'botella', hechos.td_quiere, dichas.td_cae) },
    // (Diana se toma tres vasos —uno a sorbos, uno de unos tragos, uno despacio— con dos minutos de conversación entre
    // uno y otro; al terminar, se marea)
    bebe: { quien: 'diana', tras: [escena.td_sirve], hace: tomar_tres_vasos('diana', 'ana', 'cocina', 'botella', dichas.td_cae) },
    // (Diana se va tambaleándose —se levanta, Ana la lleva del brazo y la sienta en el sofá, descansa un rato mientras Ana le
    // pregunta cómo se siente, se vuelve a levantar—; Ana sale
    // con ella y la lleva del brazo hasta el puente del arroyo; ahí se separan, y Ana se queda en el puente, mirándola irse)
    se_va: { quien: 'diana', tras: [escena.td_mareo], hace: irse_tambaleando('diana', 'ana', 'cocina', 'puente', 'cuesta_del_huerto', hechos.td_no_se_queda) },
    acompaña: { quien: 'ana', tras: [escena.td_mareo], hace: acompañar_del_brazo('ana', 'diana', 'cocina', 'puente', hechos.td_no_se_queda) },
  },

  orden: [escena.td_final, escena.td_puente, escena.td_camino, escena.td_sale, escena.td_sofa, escena.td_sienta, escena.td_cae, escena.td_mareo, escena.td_tercero, escena.td_sirve_te, escena.td_tazas, escena.td_te, escena.td_segundo, escena.td_raton, escena.td_prueba, escena.td_sorbo, escena.td_sirve,
    escena.td_armario, escena.td_banquito, escena.td_repisa, escena.td_pone_vaso, escena.td_vaso, escena.td_acepta, escena.td_ofrece, escena.td_cocina, escena.td_saludos, escena.td_ve, escena.td_espera],

  // (sin «termina»: la escena se acaba con Ana en el puente —la situación dura lo justo—)
  deja: [],
  punto: 'te_con_diana | Diana viene a tomar el té',
})

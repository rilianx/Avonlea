// Diana viene a tomar el té, con resultados trágicos (capítulo 16), en el lenguaje de docs/LENGUAJE.md (§10): un grafo
// de escenas (escenas.yarn, traducidas de GUION.md, con sus planos de cámara) y encargos. Marilla se fue a Carmody y Ana
// invita a Diana a tomar el té. Se saludan en el vestíbulo; en el cuarto de estar, Ana busca el cordial en el armario y
// le sirve a Diana, que se toma tres vasos mientras Ana habla; Diana se marea y se va a su casa tambaleándose; Ana la
// acompaña hasta el cerco y vuelve llorando a la cocina. (Era vino de grosellas: eso lo descubre Marilla en otra historia.)
import { historia, tiempo, y } from '../../comun/lenguaje'
import { hechos as comun } from '../../comun/estado'
import { ir_a, ir_a_esperar_en_la_ventana, ir_a_sacar, marearse, quedarse, sentarse_a_esperar, servir, conversar_de_pie, tomar_cordial, volver_a_llorar } from '../../comun/verbos'
import { dichas, escena } from './escenas.ids'

// Diana viene en la tarde, después del almuerzo, el día que Marilla se fue a Carmody
export const hora_del_te = tiempo.hora.entre(14, 17)

export const te_con_diana = historia('te_con_diana', {
  titulo: 'Diana viene a tomar el té, con resultados trágicos (cap. 16)',
  empieza: y(comun.marilla_en_carmody.hoy, hora_del_te),

  encarga: {
    // (Ana espera nerviosa en la ventana del cuarto de estar; Diana viene de su casa y llega a la puerta de adelante; Ana
    // corre a abrirle)
    espera: { quien: 'ana', hace: ir_a_esperar_en_la_ventana('ana', 'cuarto_de_estar', dichas.td_llama) },
    visita: { quien: 'diana', hace: ir_a('diana', 'escalera') },
    abre: { quien: 'ana', tras: [escena.td_llama], hace: ir_a('ana', 'escalera') },
    golpea: { quien: 'diana', tras: [escena.td_llama], hace: quedarse('diana', dichas.td_saludos) },   // (Diana espera en la puerta a que le abran)
    // (en el cuarto de estar: Diana se sienta a esperar; Ana saca el cordial del armario y le sirve. Cada cosa dura hasta
    // que empieza la escena de la siguiente, para que no queden huecos: quien no hace nada, se para o se va)
    sienta: { quien: 'diana', tras: [escena.td_saludos], hace: sentarse_a_esperar('diana', 'cuarto_de_estar', dichas.td_prueba) },
    busca: { quien: 'ana', tras: [escena.td_saludos], hace: ir_a_sacar('ana', 'cuarto_de_estar', 'botella') },
    sirve: { quien: 'ana', tras: [escena.td_armario], hace: servir('ana', 'diana', 'cuarto_de_estar', 'botella', dichas.td_raton) },
    // (Diana se toma tres vasos mientras Ana habla de pie junto a la mesa; después se marea)
    bebe: { quien: 'diana', tras: [escena.td_sirve], hace: tomar_cordial('diana', 'cuarto_de_estar', dichas.td_mareo) },
    habla: { quien: 'ana', tras: [escena.td_prueba], hace: conversar_de_pie('ana', 'diana', 'cuarto_de_estar', dichas.td_salen) },
    marea: { quien: 'diana', tras: [escena.td_raton], hace: marearse('diana', 'cuarto_de_estar', dichas.td_salen) },
    // (Diana se va a su casa; Ana la acompaña hasta el cerco del huerto y vuelve llorando a la cocina)
    vuelve: { quien: 'diana', tras: [escena.td_mareo], hace: ir_a('diana', 'cuesta_del_huerto') },
    despide: { quien: 'ana', tras: [escena.td_mareo], hace: ir_a('ana', 'huerta') },
    llora: { quien: 'ana', tras: [escena.td_cerco], hace: volver_a_llorar('ana', 'cocina') },
  },

  orden: [escena.td_llanto, escena.td_cerco, escena.td_salen, escena.td_mareo, escena.td_raton, escena.td_prueba, escena.td_sirve, escena.td_armario, escena.td_cuarto, escena.td_saludos, escena.td_llama, escena.td_espera],

  // (sin «termina»: la escena se acaba con Ana llorando a la mesa —la situación dura lo justo—)
  deja: [],
  punto: 'te_con_diana | Diana viene a tomar el té',
})
